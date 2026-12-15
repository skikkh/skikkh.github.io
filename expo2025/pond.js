import {reflectiveInterface,residualDrops} from './micro.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap,shade} from './light.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'

export const distanceToPond=(x,z)=>Math.hypot(x-10.61,z+103.85)
const tau=2*Math.PI
const reflectedPool=varying+air+shade+reflectiveInterface+residualDrops+`
 uniform sampler2D reflection;
 uniform mat4 mirrored;
 uniform float pondRadius,pondReady;
 vec2 waves(vec2 p,float t){
   // 浅水部と池の吹送距離の違いを反映。短い波と木の葉から落ちる水滴の波紋。
   vec2 g=vec2(0.);
   for(int i=0;i<7;i++){
     float fi=float(i);
     float angle=.15+sin(fi*2.521)*1.46;
     vec2 dir=vec2(cos(angle),sin(angle));
     float k=7.124*exp(.297*fi);
     float freq=sqrt((9.806*k+.000074*k*k*k)*tanh(k*mix(.043,.82,pondRadius)));
     float phase=k*dot(p,dir)-freq*t+sin(fi*26.3)+.33*cos(dot(p,dir.yx)*1.96+t*.686);
     g+=cos(phase)*dir*(.0096+.0059*pondRadius)/(1.+fi*.47);
   }
   return g;
 }
 void main(){
   vec2 p=P.xz-vec2(10.61,-103.85);
   float footprint=max(length(dFdx(p)),length(dFdy(p)));
   vec2 grad=waves(p,time)+dripGradient(p,time,footprint,rain);
   vec4 screen=mirrored*vec4(P,1.);
   vec2 texel=screen.xy/max(.01,screen.w)*.5+.5;
   vec3 view=normalize(cameraPosition-P);
   vec3 n=normalize(vec3(-grad.x,1.,-grad.y));
   vec3 ray=reflect(-view,n);
   float facing=sat(dot(view,n));
   float waveEdge=1.-smoothstep(0.,1.,facing);
   float fres=fresnelDielectric(facing,1.,1.333);
   vec2 q=texel+grad*mix(.14,.335,waveEdge);
   vec2 sides=min(q,1.-q);
   vec3 reflectionColor=textureLod(reflection,clamp(q,.001,.999),.06+length(grad)*5.5).rgb;
   if(any(isnan(reflectionColor))||any(isinf(reflectionColor)))reflectionColor=vec3(.08,.127,.105);
   vec3 background=mix(vec3(.074,.135,.116),atmosphere(ray)*.44,smoothstep(.08,.6,ray.y))*(1.-night*.74);
   reflectionColor=mix(background,reflectionColor,pondReady*smoothstep(0.,.025,min(sides.x,sides.y)));
   float s=lightAt(P+vec3(0.,.03,0.),n);
   float sunlight=pow(sat(dot(ray,sun)),326.);
   float caustic=causticLace(p*5.+grad*.78,time*.62,footprint*5.);
   vec3 bottom=mix(vec3(.291,.257,.211),vec3(.112,.151,.11),pondRadius);
   bottom*=mix(.142,1.,1.-night)*(.54+.27*caustic+s*.412);
   float rim=smoothstep(8.26,9.52,length(p))*pondRadius;
   float layer=mix(.043,.71-.57*rim,pondRadius);
   vec3 transmitted=refract(-view,n,.75018755);
   vec3 tau=beerTransmittance(vec3(.724,.352,.613),layer/max(.1,abs(transmitted.y)));
   bottom=bottom*tau+vec3(.043,.18,.196)*(1.-tau)*(.23+.77*s)*(1.-night*.75);
   // 水深が浅い岸では屈折先の砂利の濃淡が見える。細粒は画素より小さくなると消す。
   vec2 sub=p+transmitted.xz*(layer/max(.18,abs(transmitted.y)));
   vec2 cell=floor(sub*64.);
   vec3 q0=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
   q0+=dot(q0,q0.yzx+33.33);
   float speck=fract((q0.x+q0.y)*q0.z);
   float bed=(1.-smoothstep(.003,.022,footprint))*(1.-pondRadius+rim);
   bottom*=1.+bed*(speck-.5)*.42;
   vec3 c=mix(bottom,reflectionColor,clamp(.125+fres+.118*waveEdge+.096*pondRadius-.153*rim,.09,.984));
   c+=vec3(1.,.803,.523)*sunlight*(1.-night)*s*1.41;
   c+=dream*night*vec3(.034,.447,.522)*length(grad)*6.08;
   gl_FragColor=vec4(c,1.);
 }`

function stoneShape(seed){
 const g=new T.DodecahedronGeometry(.5,0)
 const pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const shift=1.+.184*Math.sin(13*x+8*y+15*z+seed)
   pos.setXYZ(i,x*shift+.12*y,y*shift,z*shift)
 }
 g.computeVertexNormals()
 return g
}
export function pond(scene,light,mirror,field){
 const {plan,ground}=field
 const [cx,cz,r,level]=plan.shore
 const water=new T.Group(),bank=new T.Group()
 const patches=[]
 function pool(y,points,isDeep){
   const geo=isDeep?new T.CircleGeometry(r+.09,138):new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
   const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:reflectedPool,uniforms:{...light.uniforms,...mirror,pondRadius:wrap(+isDeep),pondReady:wrap(0)}})
   const mesh=new T.Mesh(geo,mat)
   mesh.rotation.x=-Math.PI/2
   mesh.position.set(isDeep?cx:0,y,isDeep?cz:0)
   mesh.updateMatrixWorld()
   water.add(mesh)
   patches.push({mesh,level:y,bounds:new T.Box3().setFromObject(mesh)})
 }
 pool(level,null,true)
 for(const [y,pts] of plan.pools)pool(y,pts,false)
 water.name='中央池と西・東・南の水盤（開幕期）'
 bank.name='池畔の縁石・水盤の石積み・園路の照明'
 scene.add(bank,water)
 let seed=97531
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const rockMat=light.material(5,null,[1,1,1])
 const stones=Array.from({length:5},(_,i)=>batch(bank,rockMat,stoneShape(11*i)))
 function rock(x,y,z,w,h,d,a,k){
   const place=stones[Math.floor(rand()*stones.length)]
   const pitch=.19*rand()-.076,roll=.206*rand()-.108
   if(!field.shore.measured(x,z))place(x,y,z,w,h,d,k,a,pitch,roll)
 }
 const kinds=[0x8b796b,0xb7a89d,0xb1a798,0xa99c92,0x9d8270,0xb5a58f]
 const color=()=>kinds[Math.floor(rand()*kinds.length)]
 let count=144
 for(let i=0;i<count;i++){
   const a=i*tau/count,t=r+.059+.128*rand()
   const x=cx+Math.cos(a)*t,z=cz+Math.sin(a)*t
   const y=Math.min(level+.046,ground(x,z))
   rock(x,y+.064,z,.46+rand()*.22,.241+rand()*.224,.482,-a,color())
   if(rand()<.69)rock(x-.258*Math.cos(a),level-.023,z-.258*Math.sin(a),.319,.18,.211,-a,color())
 }
 for(const [j,[y,pts]] of plan.pools.entries()){
   for(let i=0;i<pts.length;i++){
     let [x,z]=pts[i]
     if(j===0&&x< -16.75+(z+118)*.068||j===1&&x<44.65||j===2&&z> -56.)continue
     let [a,b]=pts[(i+1)%pts.length]
     const angle=-Math.atan2(b-z,a-x)
     rock(x,y+.125,z,.54+rand()*.32,.39+rand()*.28,.38,angle,color())
     if(rand()<.77)rock(x,y+.311,z,.63,.329,.51,angle+.073,color())
   }
 }
 const box=batch(bank,rockMat),bulb=batch(bank,incandescent(light,[1.,.742,.348],1.64,.39))
 for(const [x,z,dx,dz] of plan.lights){
   const y=ground(x,z),angle=Math.atan2(dx,dz)
   box(x,y+.173,z,.067,.362,.073,0x343530,angle)
   box(x,y+.346,z,.099,.059,.119,0x282a26,angle)
   bulb(x+.05*dx,y+.318,z+.05*dz,.071,.028,.024,0xffd68c,angle,-.27)
 }
 for(const shape of [...stones,box,bulb])shape.add()
 water.visible=false
 const api={water,level,patches,update(p){
   bank.visible=distanceToPond(p.x,p.z)<178&&p.y<114
   let closest=Infinity
   for(const patch of patches){
     const d=patch.bounds.distanceToPoint(p)
     if(d<closest){api.level=patch.level;closest=d}
   }
   return closest<97
 }}
 return api
}
