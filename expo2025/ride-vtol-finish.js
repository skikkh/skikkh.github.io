import * as T from './lib/three.module.min.js'

// 会場の展開版では three の標準照明を使わない。両方式で同じ時刻、面色、法線、粗さ、金属度、
// 透明度、印刷、計器発光を読み、会場の測光前の色空間に戻す。可動物は広域の固定影から除外する。
const vertexShader=`
varying vec3 vPoint,vNormal,vPaint;
varying vec2 vLabel;
void main(){
  vec4 pos=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING
    pos=instanceMatrix*pos;
    n=mat3(instanceMatrix)*n;
  #endif
  vec4 p=modelMatrix*pos;
  vPoint=p.xyz;
  vNormal=normalize(vec3(vec4(normalMatrix*n,0.)*viewMatrix));
  vLabel=uv;
  vPaint=vec3(1.);
  #ifdef USE_COLOR
    vPaint=color.rgb;
  #endif
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragmentShader=`
uniform vec3 sun,baseColor,emission;
uniform float night,after,coating,metallic,rough,cut,coverage,glazing;
uniform sampler2D surfaceInk,dialLight;
varying vec3 vPoint,vNormal,vPaint;
varying vec2 vLabel;
void main(){
  vec4 ink=texture2D(surfaceInk,vLabel);
  vec3 lit=texture2D(dialLight,vLabel).rgb;
  float alpha=coverage*ink.a;
  if(alpha<max(.001,cut))discard;
  vec3 v=normalize(cameraPosition-vPoint);
  vec3 n=normalize(vNormal);
  if(dot(v,n)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float eye=clamp(dot(n,v),0.,1.);
  float rim=pow(1.-eye,5.);
  float f=1.-max(night,.88*after);
  float direct=max(0.,dot(n,sun))*smoothstep(-.01,.17,sun.y);
  vec3 horizon=mix(vec3(.29,.29,.266),vec3(.72,.79,.90),smoothstep(-.24,.06,r.y));
  vec3 sky=mix(horizon,vec3(.20,.36,.63),smoothstep(.06,.94,r.y));
  vec3 env=mix(sky,vec3(.32,.37,.46),rough*rough)*mix(vec3(.043,.056,.10),vec3(1.),f);
  float gloss=pow(max(0.,dot(r,sun)),mix(228.,6.,rough))*(1.-.94*rough)*smoothstep(-.05,.12,sun.y);
  vec3 albedo=baseColor*vPaint*ink.rgb*ink.rgb;
  vec3 hemi=mix(vec3(.19,.177,.165),vec3(.445,.49,.575),n.y*.5+.5);
  vec3 ambient=mix(vec3(.057,.075,.12)*(.83+n.y*.17),hemi,f);
  vec3 beam=mix(vec3(1.,.58,.25),vec3(1.,.966,.885),f);
  vec3 diffuse=albedo*(ambient+f*beam*(.635*direct));
  vec3 f0=mix(vec3(.033+.012*coating),albedo,metallic);
  vec3 spec=mix(f0,vec3(1.),rim*(1.-.81*rough));
  vec3 finalLight=diffuse*(1.-metallic*.85)+spec*(env+beam*f*gloss*(2.4+coating));
  if(glazing>.5){
    float inside=1.-smoothstep(.86,2.,distance(cameraPosition,vPoint));
    alpha=mix(alpha,.055,inside)+rim*(.35-.20*inside);
    finalLight=mix(finalLight,env,.24+.52*rim)+beam*f*gloss*.34;
  }
  finalLight+=lit*lit*emission;
  gl_FragColor=vec4(sqrt(max(finalLight,vec3(0.))),min(alpha,1.));
}`

export function aircraftFinish(root,light){
  const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
  white.needsUpdate=true
  const value=value=>({value})
  const materials=new Map(),original=[],changing=[]
  function texture(t){
    if(!t)return white
    t.colorSpace=T.NoColorSpace
    return t
  }
  function make(m){
    if(materials.has(m))return materials.get(m)
    const u=light.uniforms
    const uniforms={sun:u.sun,night:u.night,after:u.after,
      baseColor:value(m.color),surfaceInk:value(texture(m.map)),dialLight:value(texture(m.emissiveMap)),
      coverage:value(m.opacity),cut:value(m.alphaTest),rough:value(m.roughness??1),
      coating:value(m.clearcoat??0),metallic:value(m.metalness??0),
      glazing:value(+!!(m.transparent&&m.opacity<1&&m.opacity>0&&m.roughness<.06&&!m.map)),
      emission:value(m.emissive?.clone().multiplyScalar(m.emissiveIntensity)||new T.Color(0))}
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,vertexColors:m.vertexColors,
      transparent:m.transparent,depthTest:m.depthTest,depthWrite:m.depthWrite,side:m.side,
      polygonOffset:m.polygonOffset,polygonOffsetUnits:m.polygonOffsetUnits,polygonOffsetFactor:m.polygonOffsetFactor,
      forceSinglePass:true})
    mat.name='飛行機体の塗装と計器'
    if(m.transparent||m.emissive?.getHex())changing.push([m,uniforms])
    materials.set(m,mat)
    return mat
  }
  root.traverse(obj=>{
    if(!obj.isMesh)return
    original.push([obj,obj.material])
    obj.material=Array.isArray(obj.material)?obj.material.map(make):make(obj.material)
  })
  return {
    update(){
      for(const [m,u] of changing){
        u.coverage.value=m.opacity
        if(m.emissive)u.emission.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity)
      }
    },
    dispose(){
      // 返却原本が元のマップ類を片付けられるよう、差し替えた材質を戻す。
      for(const [m,old] of original)m.material=old
      for(const mat of materials.values())mat.dispose()
      white.dispose()
    }
  }
}
