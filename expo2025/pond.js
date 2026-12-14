import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {batch} from './scenery.js'

const cx=12,cz=-102
export const distanceToPond=(x,z)=>Math.hypot(x-cx,z-cz)
export function trail(x,z){
  const r=distanceToPond(x,z),a=Math.atan2(z-cz,x-cx)
  return r<13.1||Math.min(Math.abs(r-35.-3.6*Math.cos(a+.9)),Math.abs(r-20.-6.3*Math.cos(a+.3)))<1.52
}
const tau=Math.PI*2
export function pond(scene,light,mirror){
  const uniforms={...light.uniforms,...mirror}
  const water=new T.Mesh(new T.CircleGeometry(10.04,128),new T.ShaderMaterial({
    vertexShader:vert,uniforms,fragmentShader:varying+air+`
    uniform sampler2D reflection;
    uniform mat4 mirrored;
    vec2 ripple(vec2 p,float t){
      float r=length(p),wave=r-t*2.08;
      float mask=smoothstep(-1.6,-.18,wave)*(1.-smoothstep(.1,.78,wave));
      return mask*normalize(p+.0001)*sin(wave*27.)*.038/(1.+r*.18);
    }
    void main(){
      vec2 p=P.xz-vec2(12.,-102.);
      float r=length(p);
      float wave=sin(p.y*26.+p.x*8.+time*1.6);
      float f=sin(p.y*15.-p.x*7.6-time*2.5+wave*.4);
      vec2 warp=vec2(wave*.0029+f*.001,f*.006);
      warp+=ripple(p+vec2(.25,1.73),mod(time,6.36));
      warp+=ripple(p-vec2(3.8,1.27),mod(time+3.,7.41));
      warp+=ripple(p-vec2(-3.5,2.7),mod(time+1.6,9.77));
      vec4 screen=mirrored*vec4(P,1.);
      vec2 q=screen.xy/screen.w*.5+.5+warp;
      vec3 view=normalize(cameraPosition-P);
      vec3 skyLight=texture2D(reflection,clamp(q,.002,.998)).rgb;
      vec3 c=mix(vec3(.018,.145,.115),vec3(.004,.042,.064),night);
      float edge=smoothstep(8.4,10.,r);
      c+=mix(vec3(.142,.193,.118),vec3(.012,.085,.076),night)*edge;
      float reflectionWeight=.48+.46*pow(sat(1.-view.y),1.5);
      c=mix(c,skyLight,reflectionWeight);
      vec3 n=normalize(vec3(warp.x,1.,warp.y));
      c+=vec3(.85,.72,.43)*pow(sat(dot(reflect(-view,n),sun)),240.)*(1.-night);
      c*=1.-.45*edge;
      c+=dream*night*vec3(.024,.52,.551)*length(warp)*8.3;
      gl_FragColor=vec4(c,1.);
    }`
  }))
  water.rotateX(-Math.PI/2);water.position.set(cx,.036,cz)
  water.visible=false
  scene.add(water)
  let seed=89506
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const co=Math.cos,si=Math.sin
  const rock=batch(scene,light.material(5,null,[1,1,1]),new T.DodecahedronGeometry(.5))
  const put=batch(scene,light.material(5,null,[1,1,1]))
  const slats=batch(scene,light.material(3,null,[1.43,1.26,1.05]))
  for(let i=0;i<186;i++){
    const a=tau*i/186
    put(cx+co(a)*10.12,.058,cz+si(a)*10.12,.277,.139,.338,0x8d8d80,-a)
    if(i%35===0||i%35>20)continue
    for(let k=0;k<3;k++){
      const r=9.68+rand()*.37
      rock(cx+co(a)*r,.016,cz+si(a)*r,.26+rand()*.39,.114+rand()*.18,.13+rand()*.25,[0x565746,0x404036,0x77736b][k],rand(),rand(),rand())
    }
  }
  for(let i=0;i<365;i++){
    const a=tau*i/365,r=11.23
    slats(cx+co(a)*r,.045,cz+si(a)*r,1.91,.091,.187,0xb49568,-a)
  }
  for(let i=0;i<248;i++){
    const a=tau*rand(),r=rand()**.46*9.7
    const width=.038+.048*rand()
    rock(cx+co(a)*r,.041,cz+si(a)*r,width,.008,width*.48,[0xd7ab3c,0xb68435,0x998939,0xe5cd66,0x737937][i%5],i,.086,.06)
  }
  for(let i=0;i<525;i++){
    const a=tau*rand(),r=13.5+rand()*26.
    const x=cx+co(a)*r,z=cz+si(a)*r
    if(trail(x,z))continue
    const w=.22+.76*rand()
    rock(x,.035,z,w,w*.7,w*.86,[0x625f48,0x514d42,0x968674,0x605f48][i%4],i,rand(),rand())
  }
  for(let i=0;i<30;i++){
    const a=tau*(i+.13)/30,r=12.77
    if(i%5===2)continue
    const x=cx+co(a)*r,z=cz+si(a)*r
    for(let j of [-.87,.87]){
      put(x+si(a)*j,.168,z-co(a)*j,.48,.326,.127,0x433f3b,-a)
    }
    for(let j=-2;j<=2;j++){
      slats(x+co(a)*.106*j,.389,z+si(a)*.106*j,.1,.105,2.47,0xb28753,-a)
    }
  }
  let pieces=[put.add(),rock.add(),slats.add()]
  return {water,update(p){const near=distanceToPond(p.x,p.z)<144&&p.y<123;for(let m of pieces)m.visible=near;return near}}
}
