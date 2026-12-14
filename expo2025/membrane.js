import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {unpack} from './data.js'
const V=(...a)=>new T.Vector3(...a)
const origin=V(-16.434,0,150.559)
const drive=`
attribute vec3 mechanical;
varying vec3 shiny,profile;
uniform vec3 axle;
uniform float id;
uniform float time;
varying vec3 P;
void main(){
  float r=mechanical.y;
  float gap=smoothstep(.01,1.,mechanical.x);
  float phase=time*(.49+.043*id)+id*1.784;
  float wide=id<1.5?1.38:.76;
  float motor=sin(phase)+.32*sin(phase*2.49);
  float speaker=sin(time*17.71+id)*pow(max(.0,sin(phase*2.29)),5.);
  float move=motor*.218+.036*speaker;
  float influence=exp(-r*r/(wide*wide*2.))*gap;
  float wrinkle=sin(r*12.-time*3.8+phase)*gap;
  vec3 p=position+axle*influence*(move+.017*wrinkle);
  shiny=normal;
  profile=vec3(mechanical.x,r,mechanical.z+move*influence);
  P=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const common=air+`
uniform highp samplerCube localScene;
uniform vec3 origin;
uniform float captureFloor;
const vec2 U0=vec2(-.367,.93);
const vec2 V0=vec2(-.93,-.367);
vec3 reflectCity(vec3 p,vec3 n,float rough){
  vec3 view=normalize(cameraPosition-p);
  vec3 ray=reflect(-view,n);
  vec3 delta=p-origin;
  vec3 s=mix(vec3(-1.),vec3(1.),step(vec3(0.),ray))*max(abs(ray),vec3(.0001));
  vec3 reach=(mix(vec3(-47.,-4.1,-52.),vec3(41.,42.,53.),step(vec3(0.),s))-delta)/s;
  float d=max(.01,min(reach.x,min(reach.y,reach.z)));
  vec3 coord=normalize(delta+d*ray);
  vec3 col=textureLod(localScene,coord,rough).rgb;
  col=mix(col,col.bgr*.562+vec3(.27,.29,.31),.176*(1.-night));
  col+=vec3(2.4,1.94,1.32)*pow(sat(dot(ray,sun)),654.)*(1.-night)*(1.-after);
  return col;
}`
const filmSkin=`
varying vec3 shiny,profile;
uniform float id;
uniform vec3 axle;
uniform vec3 focus;
varying vec3 P;
`+common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 base=normalize(shiny);
  vec3 delta=P-focus;
  vec3 tangent=delta-axle*dot(delta,axle);
  vec3 radial=normalize(tangent+vec3(.00001));
  float r=profile.y;
  float t=time*(.49+.043*id)+id*1.784;
  float motor=sin(t)+.32*sin(t*2.49);
  float width=id<1.5?1.38:.76;
  float impulse=exp(-r*r/(width*width*2.));
  float f=.267*motor*impulse*(r/width);
  float throb=.052*sin(14.*r-3.8*time+t)*impulse;
  vec3 n=normalize(base+radial*(f+throb)*profile.x);
  vec3 eye=normalize(cameraPosition-P);
  vec3 ray=reflect(-eye,n);
  float deep=(1.-smoothstep(.38,1.55,profile.z/width))*profile.x;
  float throat=1.-smoothstep(.46,.87,r/width);
  float occlusion=sat(-dot(ray,axle)*1.14+.12);
  float block=sat((1.-dot(ray,axle))*.56);
  vec3 reflection=reflectCity(P,n,.43+1.8*deep);
  vec3 silver=vec3(.83,.87,.932)*(.071+.28*abs(n.y))*(.92-.62*night);
  vec3 bounce=reflectCity(P,normalize(axle-.61*radial),2.76)*.34;
  vec3 nested=mix(bounce,silver*.15,occlusion);
  vec3 result=mix(reflection,nested,sat(.74*block+.38*deep+.28*occlusion));
  float neck=smoothstep(.38,.84,profile.z/width);
  result*=.37+.63*neck;
  result=mix(result,vec3(.004,.005,.009),throat*(.61+.37*deep));
  float edge=1.-smoothstep(.008,.067,profile.x);
  result=mix(result,vec3(.358,.386,.417)*(.93-.74*night),edge*.95);
  gl_FragColor=vec4(haze(max(vec3(.001),result),P),1.);
}`
// 反射膜の区別は、XY座標や三角形の向きだけに依存しない。面ごとの建物番号と展開図を読む。
export async function mirrorPavilion(renderer,scene,light,mobile,film){
  const array=await unpack('irises'),dv=new DataView(array)
  const size=dv.getUint32(0,true)
  const {tags,meshes}=JSON.parse(new TextDecoder().decode(new Uint8Array(array,4,size)))
  let offset=4+size
  const table=new Map()
  for(const [name,n] of tags){
    table.set(name,new Uint8Array(array,offset,n));offset+=n
  }
  const probe=V(-31.56,4.19,158.43)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const cube=new T.WebGLCubeRenderTarget(mobile?256:film?1024:512,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const camera=new T.CubeCamera(.12,6500,cube)
  camera.position.copy(probe)
  const group=new T.Group()
  group.name='null²　六つの可動曲面'
  const uniforms={...light.uniforms,localScene:wrap(cube.texture),origin:wrap(probe)}
  scene.add(group);group.visible=false
  for(const [id,count,total,direction,focus] of meshes){
    const geometry=new T.BufferGeometry()
    const raw=new Float32Array(array.slice(offset,offset+count*36));offset+=count*36
    const points=new Float32Array(count*3),normals=points.slice(),params=points.slice()
    const v=(-.367)**2+.93**2
    for(let i=0;i<count;i++){
      const [x,y,z,nx,ny,nz,d,r,h]=raw.subarray(i*9,i*9+9)
      points.set([origin.x+(-.367*x-.93*z)/v,y,origin.z+(.93*x-.367*z)/v],3*i)
      normals.set([nx,ny,nz],3*i);params.set([d,r,h],3*i)
    }
    for(const [name,array] of [['position',points],['normal',normals],['mechanical',params]])geometry.setAttribute(name,new T.BufferAttribute(array,3))
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(array.slice(offset,offset+total*2)),1));offset+=total*2
    const material=new T.ShaderMaterial({uniforms:{...uniforms,id:wrap(id),axle:wrap(V(...direction).normalize()),focus:wrap(V(...focus))},side:T.DoubleSide,vertexShader:drive,fragmentShader:filmSkin})
    group.add(new T.Mesh(geometry,material))
  }
  const mirror=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,vertexShader:vert,
    fragmentShader:varying+common+`
      void main(){
        if(P.y<captureFloor)discard;
        vec2 here=P.xz-vec2(-16.434,150.559);
        vec2 uv=vec2(dot(here,U0),dot(here,V0));
        vec3 normal0=normalize(cross(dFdx(P),dFdy(P)));
        vec2 dir=abs(dot(normal0.xz,U0))<.703?U0:V0;
        bool vertical=abs(normal0.y)<.5;
        bool faceU=abs(dot(normal0.xz,U0))>.703;
        float side=faceU?uv.y:uv.x-1.;
        vec2 local=vec2(side,P.y-.25);
        if(!vertical)local=vec2(uv.y,uv.x-1.);
        float wide=4.024;
        if(P.y>8.32||(uv.x< -3.05&&uv.y<-.13&&P.y>4.36))wide=8.057;
        if(uv.x>9.2||uv.y>16.2||P.y<2.28&&uv.y<-.06&&uv.x< -6.)wide=2.016;
        vec2 coord=fract(local/wide)*2.-1.;
        vec2 d=abs(coord);
        float sideDist=max(d.x,d.y);
        float w=max(.00012,.64*fwidth(sideDist));
        float edge=1.-smoothstep(.994-w,.994+w,sideDist);
        vec2 cell=floor(local/wide);
        float phase=dot(cell,vec2(3.7,5.2));
        float flex=.027*sin(.81*time+phase)+.016*cos(.31*time-phase*.6)+.047;
        vec2 twist=coord*(.21*exp(-12.*(1.-d))+flex*(1.-d.yx*d.yx));
        twist+=.0045*sin(local*vec2(8.,3.71)+time*.61+phase);
        vec3 normal=normalize(normal0+vec3(twist.x*dir.x,twist.y,twist.x*dir.y)*(vertical?1.:.19));
        vec3 col=reflectCity(P,normal,.39+1.21*pow(sideDist,8.));
        vec3 silver=vec3(.489,.519,.56);
        col=mix(silver*.12,col,edge);
        if(!vertical)col*=.74;
        if(P.y<.24)col*=.38;
        col+=vec3(.028,.033,.048)*night;
        gl_FragColor=vec4(haze(col*.967,P),1.);
      }
    `
  })
  let last='',frame=-1
  function split(items){
    for(const m of items){
      const mapping=table.get(m.userData.label)
      if(!mapping)continue
      const g=m.geometry,index=g.index.array
      if(mapping.length*3!==index.length)throw Error('鏡面パッチの索引が一致しません')
      const other=[],metal=[]
      for(let i=0;i<mapping.length;i++){
        if(mapping[i]>1)continue
        const dest=mapping[i]===1?metal:other
        dest.push(index[i*3],index[i*3+1],index[i*3+2])
      }
      if(!metal.length)continue
      g.setIndex(other.concat(metal));g.clearGroups()
      g.addGroup(0,other.length,0)
      g.addGroup(other.length,metal.length,1)
      m.material=[m.material,mirror]
    }
    last=''
  }
  function update(view,sec,loaded){
    group.visible=loaded
    if(!loaded)return
    const u=light.uniforms
    const key=[u.night.value,u.dream.value,u.rain.value,Math.round(u.after.value*13),Math.round(u.dusk.value*10),Math.round(u.sun.value.x*10)].join('.')
    if(key===last&&Math.abs(sec-frame)<(film?4:6))return
    last=key;frame=sec
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    mirror.visible=group.visible=false
    try{camera.update(renderer,scene)}
    finally{mirror.visible=group.visible=true;u.wetMirror.value=old;u.wetLevel.value=level}
  }
  return {split,update,group}
}
