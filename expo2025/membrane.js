import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'

// 2・4・8 mの単位と鏡面膜は GBRC No.3。膜の圧力変化は周期の異なる緩やかな変形で近似。
export function mirrorPavilion(renderer,scene,light,mobile,film){
  const probe=new T.Vector3(-14.14,5.48,151.3)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const cube=new T.WebGLCubeRenderTarget(mobile?256:film?768:512,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const camera=new T.CubeCamera(.19,6580,cube)
  camera.position.copy(probe)
  const mirror=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...light.uniforms,localScene:wrap(cube.texture),origin:wrap(probe)},
    vertexShader:vert,fragmentShader:varying+air+`
    uniform highp samplerCube localScene;
    uniform vec3 origin;
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 face=normalize(cross(dFdx(P),dFdy(P)));
      vec2 along=vec2(.9304,.3666);
      vec2 f=vec2(-along.y,along.x);
      vec2 xy=P.xz-vec2(4.01,142.45);
      vec2 local=vec2(dot(xy,along),dot(xy,f));
      vec2 dir=abs(dot(face.xz,along))<.707?along:f;
      float side=dot(dir,xy);
      float h=P.y-.375;
      float scale=abs(local.x)>16.2||local.y>16.2?4.:8.;
      if(local.y>23.6&&local.x> -12.)scale=2.;
      vec2 cell=vec2(side,h)/scale;
      vec2 coord=fract(cell)*2.-1.;
      vec2 uv=abs(coord);
      vec2 box=floor(cell);
      float phase=dot(box,vec2(9.91,5.39));
      float rim=1.-smoothstep(.85,.994,max(uv.x,uv.y));
      float flex=.091+.051*sin(.823*time+phase)+.044*cos(.327*time-phase);
      float tilt=smoothstep(.08,.96,length(coord))*(.53+.47*rim);
      float twist=.016*sin(h*6.+side*4.+phase+time*1.2);
      vec2 d=coord*flex*2.6*tilt*(1.-uv.yx*uv.yx)+vec2(twist,.063*cos(.83*side+time*.611))*rim;
      d+=coord*.223*exp(-12.*(vec2(1.)-uv));
      vec3 n=normalize(face+vec3(dir.x*d.x,d.y,dir.y*d.x)*(.97-abs(face.y)*.78));
      vec3 view=normalize(cameraPosition-P);
      vec3 ray=reflect(-view,n);
      vec3 delta=P-origin;
      // 近距離の地面と隣棟のずれを、反射線と局所境界箱の交点で抑える
      vec3 r=sign(ray)*max(abs(ray),vec3(.0001));
      vec3 edge=vec3(62.,43.,61.);
      vec3 reach=(step(vec3(.0),ray)*edge-(1.-step(vec3(.0),ray))*vec3(61.,5.35,58.)-delta)/r;
      float dist=max(.031,min(reach.x,min(reach.y,reach.z)));
      vec3 dir3=normalize(delta+dist*ray);
      vec3 sceneColor=textureLod(localScene,dir3,.13+.39*(1.-rim)).rgb;
      vec3 metal=sceneColor*.98+vec3(.017,.021,.027);
      float silvery=.13*night*(.48+.51*cos(4.7*P.y+phase));
      metal+=vec3(.242,.326,.549)*silvery;
      metal+=vec3(.189,.243,.362)*night*exp(-abs(length(coord)-.591+.07*sin(time+phase))*11.2);
      float flare=pow(sat(dot(ray,sun)),606.)*(1.-night)*(1.-after);
      metal+=vec3(2.8,2.33,1.67)*flare;
      vec2 w=max(vec2(.0004),fwidth(cell)*2.);
      vec2 seam=1.-smoothstep(vec2(.004),w+.006,1.-uv);
      metal*=1.-max(seam.x,seam.y)*.68;
      if(P.y<.421)metal*=.32;
      metal+=vec3(1.,.74,.428)*exp(-abs(h)*3.23)*.175*night;
      gl_FragColor=vec4(haze(metal,P),1.);
    }`
  })
  let last='',frame=-1,active=false
  function split(meshes){
    for(const m of meshes){
      const geo=m.geometry,a=geo.attributes.venue.array,b=geo.attributes.position.array,index=geo.index.array
      const keep=[],metal=[]
      for(let i=0;i<index.length;i+=3){
        const j=index[i],k=index[i+1],l=index[i+2]
        const target=a[j]===79&&b[j*3+2]+b[k*3+2]+b[l*3+2]>400.1
        ;(target?metal:keep).push(j,k,l)
      }
      if(!metal.length)continue
      geo.setIndex(keep.concat(metal));geo.clearGroups()
      geo.addGroup(0,keep.length,0);geo.addGroup(keep.length,metal.length,1)
      m.material=[m.material,mirror]
    }
    last=''
  }
  function update(view,sec,loaded){
    active=loaded&&view.position.distanceTo(probe)<(mobile?90:142)
    if(!active)return
    const u=light.uniforms
    const k=[u.night.value,u.dream.value,u.rain.value,Math.round(u.after.value*9),Math.round(u.dusk.value*7),Math.round(u.sun.value.x*10)].join('.')
    const due=film?8:5
    if(k===last&&Math.abs(sec-frame)<due)return
    last=k;frame=sec
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    mirror.visible=false
    try{camera.update(renderer,scene)}
    finally{mirror.visible=true;u.wetMirror.value=old;u.wetLevel.value=level}
  }
  return {split,update}
}
