// 車内・外装は実車の担当が作成した原本を使用。ここで会場の時刻と運行状態に結ぶ。
import {buildExterior, paintSigns} from './mover-exterior.js'

// WebGPU の準備で WebGL のコールバックを通らない場合も、同じ窓、反射、夜の値を参照する。
// 車内の材質本体、照明の焼き込み、座席・視点の位置はそのまま使う。
export function linkCabin(cabin){
  if(!cabin)return
  const handled=new Set()
  for(const o of cabin.group.children){
    const m=o.material
    if(!m?.isMeshBasicMaterial||handled.has(m)||!m.defines?.CAB_WINDOWS)continue
    handled.add(m)
    const params={vertexShader:'',fragmentShader:'',uniforms:{}}
    m.onBeforeCompile(params)
    const u=params.uniforms
    if(!u.cabNight||!u.cabWin||!u.cabSurf)throw Error('e Mover 車内と窓の明暗')
    m.uniforms=u
    // 布だけでなく、黄色い床、穴あき板、案内にも独立の画像がある。
    m.customProgramCacheKey=m.map?()=>'eMover-cabin-v2-map':()=>'eMover-cabin-v2-color'
  }
}

// 両描画方式で同じ車体図柄とガラス、部品の塗装、照明の配列を使う。
// 車体だけを表示する確認用の照明は会場に置かず、会場の太陽の向きと夜間の明るさに追従。
const vertex=`
varying vec3 busNormal,busRay;
varying vec2 busUV;
#ifdef BUS_PARTS
attribute vec3 surf;
varying vec3 busFinish,busColor;
#endif
void main(){
  vec4 point=modelMatrix*vec4(position,1.);
  busNormal=mat3(modelMatrix)*normal;
  busRay=point.xyz-cameraPosition;
  busUV=uv;
#ifdef BUS_PARTS
  busFinish=surf;
  busColor=color;
#endif
  gl_Position=projectionMatrix*viewMatrix*point;
}
`
const fragment=`
varying vec3 busNormal,busRay;
varying vec2 busUV;
uniform sampler2D busSky;
uniform vec3 sun;
uniform float night;
#ifdef BUS_PARTS
uniform float lampLevel[12];
varying vec3 busFinish,busColor;
#else
uniform sampler2D artwork;
#endif
void main(){
  vec3 normal=normalize(busNormal);
  vec3 ray=normalize(busRay);
  vec3 direction=reflect(ray,normal);
  vec2 skyCoord=vec2(atan(direction.z,direction.x)*.1591549431+.5,asin(clamp(direction.y,-1.,1.))*.318309886+.5);
  vec3 sky=texture2D(busSky,skyCoord).rgb*mix(1.,.10,night);
  vec3 lamp=vec3(0.);
  float gloss=.06,metal=0.;
#ifdef BUS_PARTS
  vec4 base=vec4(busColor,1.);
  gloss=busFinish.x;
  metal=busFinish.y;
  lamp=(base.rgb*.85+.15)*base.rgb*lampLevel[int(busFinish.z+.5)];
#else
  vec4 base=texture2D(artwork,busUV);
#endif
#ifdef BUS_SIGNS
  gl_FragColor=vec4(base.rgb*mix(.95,.75,night),1.);
#else
  float face=clamp(-dot(normal,ray),0.,1.);
  float slope=.5+.5*normal.y;
  vec3 light=mix(vec3(.18,.17,.16),vec3(.65,.73,.86),slope);
  light+=vec3(.64,.59,.51)*max(0.,dot(normal,sun));
  light=mix(light,vec3(.075,.089,.125)*(.7+.6*slope),night);
  float rim=pow(1.-face,5.);
  vec3 fresnel=mix(vec3(.04),base.rgb,metal);
  fresnel=mix(fresnel,vec3(1.),rim);
  vec3 specular=sky*(1.-gloss)*(1.-gloss)*fresnel;
  vec3 diffuse=base.rgb*light*(1.-metal)*(1.-fresnel);
#ifdef BUS_GLASS
  float shine=max(specular.r,max(specular.g,specular.b));
  float a=clamp(base.a+(1.-base.a)*clamp(shine,0.,1.),0.,1.);
  gl_FragColor=vec4((diffuse*base.a+specular)/max(a,.001),a);
#else
  gl_FragColor=vec4(diffuse+specular+lamp,1.);
#endif
#endif
}
`
function coachPaint(T,coach,light){
  const {materials}=coach
  const params={uniforms:{},vertexShader:'',fragmentShader:''}
  materials.parts.onBeforeCompile(params)
  const {lampLevel}=params.uniforms
  const shared={busSky:{value:materials.parts.envMap},sun:light.uniforms.sun??{value:new T.Vector3(0,1,0)},night:light.uniforms.night}
  const replacement=new Map()
  for(const name of ['parts','side','ends','glass','signs']){
    const m=materials[name],parts=name==='parts',glass=name==='glass',signs=name==='signs'
    const shader=new T.ShaderMaterial({
      name:m.name,side:m.side,transparent:m.transparent,depthWrite:m.depthWrite,vertexColors:parts,
      vertexShader:vertex,fragmentShader:fragment,
      defines:parts?{BUS_PARTS:1}:glass?{BUS_GLASS:1}:signs?{BUS_SIGNS:1}:{},
      uniforms:{...shared,...(parts?{lampLevel}:{artwork:{value:signs?m.emissiveMap:m.map}})}
    })
    replacement.set(m,shader)
  }
  coach.group.traverse(o=>{if(replacement.has(o.material))o.material=replacement.get(o.material)})
}

// 車体の進行方向は +X。カーブの符号は走路の方位なので、前輪の操舵に合わせて逆にする。
export function linkCoach(T,root,light,layout,cabin){
  const coach=buildExterior({T,light:light.uniforms.night.value,layout,options:{
    number:'7530',backdrop:!cabin,detail:typeof window!=='undefined'&&Math.min(innerWidth,innerHeight)<600 ? .5 : 1
  }})
  coachPaint(T,coach,light)
  root.add(coach.group)
  root.userData.cabin=cabin
  const wheels=coach.wheels
  let distance=0,curvature=0,velocity=0,lastName=''
  root.userData.motion=(s,turn=0)=>{distance=s;curvature=turn}
  root.userData.doors=(front=0,middle=0,speed=0,station=null,hold=false)=>{
    if(speed>0){front=middle=0;hold=false}
    const night=light.uniforms.night.value
    coach.update({front,middle,speed,night,doorLamps:hold||Math.max(front,middle)>.02,
      wheelAngle:distance/.365,brake:velocity>speed+.001||station!==null})
    velocity=speed
    for(const w of wheels){
      if(w.steer.position.x<0)continue
      const z=w.steer.position.z
      w.steer.rotation.y=-Math.atan2((layout.axles[0]-layout.axles[1])*curvature,1-z*curvature)
    }
    cabin?.update?.({front,middle,speed,station,night})
  }
  root.userData.destination=(jp,en)=>{
    if(!jp||jp===lastName)return
    const tex=coach.materials.signs.emissiveMap,c=tex?.image
    if(c?.getContext){
      paintSigns(c.getContext('2d'),c.width,c.height,{destination:[jp,en]})
      tex.needsUpdate=true
    }
    lastName=jp
  }
  root.userData.doors()
}
