import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {iris,scoreLights} from './irisLight.js'
import {gallery} from './portalGlass.js'
import {reading} from './resonance.js'
import {adaptiveSkin,deflect,sheetVertex} from './knock.js'
import {unpack} from './data.js'
const V=(...a)=>new T.Vector3(...a)
const origin=V(-16.434,0,150.559)
const drive=`
attribute vec3 mechanical;
varying vec3 shiny,profile;
uniform vec3 axle;
uniform float id;
uniform float time,pulse;
varying vec3 P;
void main(){
  float r=mechanical.y;
  float gap=smoothstep(.01,1.,mechanical.x);
  float phase=time*(.49+.043*id)+id*1.784;
  float wide=id<1.5?1.38:.76;
  float motor=sin(phase)+.32*sin(phase*2.49);
  float speaker=(.16+pulse)*sin(18.99*time+id)*(.74+.26*sin(phase*2.29));
  float move=motor*.182+.048*speaker;
  float influence=exp(-r*r/(wide*wide*2.))*gap;
  float wrinkle=sin(r*12.-time*3.8+phase)*gap+sin(r*18.-time*12.6)*pulse*.47;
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
uniform float pulse;
float sq(float a){return a*a;}
varying vec3 P;
`+common+iris+`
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
  float throb=(.042*sin(14.*r-3.8*time+t)+.043*pulse*sin(18.*r-12.6*time))*impulse;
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
  result*=.53+.47*neck;
  result+=reflection*night*.37;
  result=mix(result,vec3(.004,.005,.009),throat*(.61+.37*deep));
  float edge=1.-smoothstep(.008,.067,profile.x);
  result=mix(result,vec3(.358,.386,.417)*(.93-.74*night),edge*.95);
  // 球状のくぼみの底に丸いLED。縁の返りは曲面の視線と法線でずれる。
  vec3 lateral=normalize(cross(axle,vec3(0.,1.,0.)));
  vec3 bottom=cross(axle,lateral);
  float az=atan(dot(radial,bottom),dot(radial,lateral));
  float radius=id<1.5?.77:.392;
  float a=r/radius;
  float activity=.906+.058*sin(time*.83+id)+.101*pulse;
  float patternTime=time*.192+id*.127;
  vec3 led=irisColor(id);
  float glow=(.54+.46*night)*activity;
  float off=irisPhase(id);
  float spin=az-1.68*time+1.27*sin(a*6.74+time*.73)+.38*sin(time*.64+id);
  float curl=sin(3.*spin+1.22*sin(2.*spin-7.*a)+sin(4.*az+14.*a+time)+a*5.42);
  float ripple=sin(1.89*curl+2.*spin-9.*a+time*.78);
  float swish=sin(4.*spin+ripple*.76+5.*az+12.*a);
  float halo=.13+.86*smoothstep(-.76,.69,ripple+.41*swish);
  float rim=exp(-sq((a-.79-.041*curl)*19.));
  float seam=exp(-sq((a-.952)*62.));
  float pixel=1.-smoothstep(.91,1.01,a);
  float ink=smoothstep(-.22,.097,curl*.58+sin(2.*spin-9.*a)*.51+ripple*.72);
  vec3 eyeLight=led*(.062+(1.006+.64*swish)*ink+rim*.83+seam);
  eyeLight+=mix(vec3(.94,.984,1.),led,.223)*(1.12*rim*rim+.61*seam+(ink*halo)*1.54);
  float luminous=off*glow*(.725+night*.826);
  float spread=exp(-3.54*max(0.,a-1.));
  float multiple=exp(-sq(8.*(a-1.182)))*.61+exp(-sq(11.*(a-1.58)))*.41;
  float reflectionRim=pow(sat(abs(dot(ray,axle))),12.);
  vec3 silverReturn=(vec3(.762,.81,1.)*(.05+.216*reflectionRim)+led*.113*off)*night;
  // 膜の折れ目に沿い、建物のライン光源と中央の発光部が細く反射する。
  float bands=abs(fract(profile.z*1.13+.48)-.5);
  float joint=1.-smoothstep(.004,.008+fwidth(bands),bands);
  float horizon=exp(-sq((ray.y+.056)*33.))+exp(-sq((ray.y-.183)*24.))*.66;
  float dash=smoothstep(-.56,.28,sin(az*4.21+a*2.16+ripple*.06));
  float porthole=exp(-sq((a-1.31+.037*ripple)*21.))+.61*exp(-sq((a-1.592)*27.));
  result+=(vec3(1.12,.897,.56)*horizon*(.22+.617*dash)+vec3(.356,.399,.48)*joint*.52)*night;
  result+=vec3(.85,.91,1.)*luminous*(porthole*(.41+.57*dash)+.191*reflectionRim);
  result+=silverReturn*(.266+impulse*.49+.18*sin(az*5.+patternTime*7.));
  result+=luminous*(eyeLight*pixel+led*(.208*spread+.646*multiple*(.35+.65*halo)+.093*reflectionRim));
  result+=led*glow*off*pow(sat(abs(dot(n,lateral))),13.)*.117;
  result+=vec3(.679,.688,.842)*pow(1.-sat(abs(dot(eye,n))),4.)*.151;
  gl_FragColor=vec4(haze(max(vec3(.001),result),P),1.);
}`
// 反射膜の区別は、XY座標や三角形の向きだけに依存しない。面ごとの建物番号と展開図を読む。
export async function mirrorPavilion(renderer,scene,light,mobile,film){
  const [array,observed]=await Promise.all([unpack('irises'),fetch('model/iris.json').then(r=>r.json())])
  const applyLight=scoreLights(observed),dv=new DataView(array)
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
  const uniforms={...light.uniforms,flexion:wrap(Array.from({length:4},()=>new T.Vector4())),pulse:wrap(.33),localScene:wrap(cube.texture),origin:wrap(probe)}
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
      #ifdef ACTUATOR
        varying vec3 rest,axisN;
      #endif
      void main(){
        if(P.y<captureFloor)discard;
        #ifdef ACTUATOR
          vec2 here=rest.xz-vec2(-16.434,150.559);
        #else
          vec2 here=P.xz-vec2(-16.434,150.559);
        #endif
        vec2 uv=vec2(dot(here,U0),dot(here,V0));
        #ifdef ACTUATOR
          vec3 normal0=normalize(cross(dFdx(rest),dFdy(rest)));
        #else
          vec3 normal0=normalize(cross(dFdx(P),dFdy(P)));
        #endif
        vec2 dir=abs(dot(normal0.xz,U0))<.703?U0:V0;
        bool vertical=abs(normal0.y)<.5;
        if(vertical&&P.y<2.235&&uv.x> -3.056&&uv.x<1.018&&uv.y>-.058&&uv.y<1.989)discard;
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
        #ifdef ACTUATOR
          normal0=normalize(axisN);
          twist*=.387;
        #endif
        vec3 normal=normalize(normal0+vec3(twist.x*dir.x,twist.y,twist.x*dir.y)*(vertical?1.:.19));
        vec3 col=reflectCity(P,normal,.81+1.04*pow(sideDist,8.));
        vec3 silver=vec3(.489,.519,.56);
        col=mix(silver*.12,col,edge);
        float entrance=(1.-smoothstep(3.93,7.36,P.y))*(1.-smoothstep(7.,12.,length(uv-vec2(0.,.5))));
        vec3 reflected=reflect(normalize(P-cameraPosition),normal);
        float thin=exp(-pow(abs(reflected.y-.036)*31.,2.))+.46*exp(-pow(abs(reflected.y+.173)*13.,2.));
        col+=night*edge*(.22+.381*entrance)*(.06+.88*thin)*vec3(.804,.683,.52);
        col+=night*entrance*vec3(.16,.108,.046)*(.148+.462*edge);
        if(!vertical)col*=.74;
        if(P.y<.24)col*=.38;
        float cornice=1.-smoothstep(.004,.012,min(abs(local.x-2.*floor(local.x/2.+.5)),abs(local.y-2.*floor(local.y/2.+.5))));
        float lower=1.-smoothstep(3.4,8.,P.y);
        col+=vec3(.052,.071,.108)*night;
        col+=(vec3(.084,.062,.047)+.036*phase/19.)*night*lower;
        col*=1.-cornice*.17*(1.-smoothstep(.008,.066,length(fwidth(local))));
        if(P.y<.236)col=vec3(.033,.036,.041);
        gl_FragColor=vec4(haze(col*.967,P),1.);
      }
    `
  })
  const movingMaterial=new T.ShaderMaterial({
    defines:{ACTUATOR:1},side:T.DoubleSide,uniforms,vertexShader:sheetVertex,fragmentShader:mirror.fragmentShader
  })
  const patches=adaptiveSkin(group,mobile,movingMaterial)
  const {reflect}=gallery(scene,light,uniforms,common)
  let last='',frame=-1
  function split(items){
    for(const m of items){
      const mapping=table.get(m.userData.label)
      if(!mapping)continue
      const g=m.geometry,index=g.index.array
      if(mapping.length*3!==index.length)throw Error('鏡面パッチの索引が一致しません')
      const other=[],metal=[]
      for(let i=0;i<mapping.length;i++){
        if(mapping[i]>=8)patches.face(g.attributes.position,index,i*3,mapping[i]-8)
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
    patches.finish()
    last=''
  }
  function update(view,sec,loaded){
    const state=reading(sec,light.uniforms.night.value>.5)
    const {force,hit}=state
    applyLight(light.uniforms.hornSignal.value,state)
    deflect(state,uniforms.flexion.value)
    uniforms.pulse.value=force*.91+hit*.78
    group.visible=loaded
    if(!loaded)return
    const u=light.uniforms
    const key=[u.night.value,u.dream.value,u.rain.value,Math.round(u.after.value*13),Math.round(u.dusk.value*10),Math.round(u.sun.value.x*10)].join('.')
    if(key===last&&Math.abs(sec-frame)<(film?4:6))return
    last=key;frame=sec
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    reflect.visible=mirror.visible=group.visible=false
    try{camera.update(renderer,scene)}
    finally{reflect.visible=mirror.visible=group.visible=true;u.wetMirror.value=old;u.wetLevel.value=level}
  }
  return {split,update,group,horns:meshes.map(m=>m[4])}
}
