import {inochiTree} from './inochi.js'
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'
const vertex=`
attribute vec3 limb;
attribute vec3 facing;
attribute vec3 seedData;
attribute vec4 stand;
attribute vec4 stem;
attribute vec4 extA;
attribute vec4 extB;
attribute vec4 foliageSeed;
uniform float time;
varying vec3 P,N;
varying vec4 leaf;
varying vec3 UVH;
float radiusAt(int j){
 int slot=j%8;
 if(slot<4)return extA[slot];
 return extB[slot-4];
}
void main(){
 float h=position.y;
 vec2 radial=position.xz;
 vec2 width=limb.xz;
 float crown=1.;
 float kind=seedData.x;
 float angle=foliageSeed.w;
 mat2 turned=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 radial=turned*radial;
 vec3 axis;
 if(kind<2.5){
   float index=fract(atan(radial.y,radial.x+.000001)*.1591549431+1.)*8.;
   int id=int(floor(index));
   crown=mix(radiusAt(id),radiusAt(id+1),fract(index));
   vec2 sway=stem.xy*smoothstep(.1,.79,h);
   vec2 spine=radial*crown+sway;
   float scale=kind<.5?stem.z:clamp(.59+stand.w*.044+foliageSeed.y*.144,.57,1.29);
   if(kind>1.5)scale=.29+.379*stem.w;
   axis=vec3(spine.x,h*stand.w,spine.y);
   axis.xz+=turned*width*scale;
   axis.y+=limb.y*scale;
 }else{
   axis=position*vec3(stem.x,stand.w,stem.y);
   axis.xz=turned*axis.xz;
 }
 vec3 at=stand.xyz+axis;
 float breeze=.42*sin(1.18*time+at.z*.221+at.x*.168)+.38*cos(.87*time+at.z*.136);
 float ripple=sin(time*2.7+at.x*1.81+at.z*1.024);
 at.xz+=vec2(1.,.355)*(breeze*(.079+.024*foliageSeed.y)+ripple*.013)*h*h;
 if(kind>.5)at.y+=seedData.z*.018*ripple;
 P=at;
 N=vec3(0.,facing.y,0.);
 N.xz=turned*facing.xz;
 leaf=vec4(kind,foliageSeed.x,foliageSeed.y,seedData.y);
 UVH=vec3(seedData.z,h,axis.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
}`
const fragment=air+shade+`
varying vec3 P,N;
varying vec4 leaf;
varying vec3 UVH;
uniform float captureFloor;
uniform sampler2D grain,forestFloor;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(N);
 vec3 v=normalize(cameraPosition-P);
 float range=distance(P,cameraPosition);
 float dry=leaf.z;
 float warmth=leaf.y;
 bool foliage=leaf.x>.5;
 bool low=leaf.x>2.5;
 float up=abs(n.y);
 float foot=smoothstep(-.06,.117,UVH.z);
 float sunlit=dot(n,sun);
 float shadow=lightAt(P,foliage?normalize(mix(vec3(0.,1.,0.),n*sign(sunlit),.55)):n);
 vec3 base;
 float spread;
 float bounce;
 vec3 lightColor=mix(vec3(1.21,1.054,.798),vec3(1.62,.716,.237),dusk);
 float diffuse;
 if(foliage){
   float grad=clamp(.315+.289*leaf.w+.356*UVH.y+.159*dry,0.,1.);
   vec3 cool=mix(vec3(.117,.232,.151),vec3(.335,.48,.216),warmth);
   vec3 yellow=mix(vec3(.353,.507,.183),vec3(.63,.626,.223),warmth);
   base=mix(cool,yellow,clamp(grad*1.21-.28,0.,1.));
   base*=mix(.733,1.174,leaf.w);
   float translucency=sat(dot(-v,sun));
   diffuse=shadow*(.164+abs(sunlit)*.86+pow(translucency,5.)*.64);
   bounce=.62+.46*up;
   spread=(.466+.52*grad+.176*UVH.x)*(.73+.378*UVH.y);
   if(low){
     base=mix(base,vec3(.49,.483,.247),.19)*(.512+.711*UVH.y);
     spread*=.78;
   }
 }else{
   // 樹皮の細い割れ目は周方向で連続させる
   float t=atan(n.x,n.z)*.15915494;
   vec3 groove=texture2D(grain,vec2(t*.57+P.z*.018,UVH.z*.167)).rgb;
   float rough=sin(167.1*t+groove.y*5.32+P.y*.74);
   vec3 bark=mix(vec3(.314,.236,.161),vec3(.539,.504,.443),dry);
   base=bark*(.66+.686*groove.r+.047*rough);
   base=mix(base,vec3(.203,.246,.112),.49*(1.-smoothstep(.08,.988,UVH.z)));
   diffuse=shadow*(.124+sat(sunlit));
   spread=.861+.176*UVH.y;
   bounce=.821+.223*n.y;
 }
 vec3 lightSky=mix(vec3(.748,.869,1.036),vec3(.411,.458,.792),dusk);
 vec3 reflection=reflect(-v,n);
 vec3 c=base*(spread*lightSky*bounce+lightColor*diffuse+vec3(.112,.077,.04));
 float shine=pow(sat(dot(reflection,sun)),rain>.02?36.:16.);
 c+=lightColor*shine*shadow*mix(.076,.21,rain);
 c*=.57+.43*foot;
 vec2 uv=(P.xz+vec2(66.,166.))*10.+.5;
 vec2 coord=uv/vec2(1521.,1321.);
 float glow=0.;
 if(all(greaterThan(coord,vec2(0.)))&&all(lessThan(coord,vec2(1.))))
  glow=max(.0,texture2D(forestFloor,coord).a-.011);
 vec3 duskLamp=vec3(1.,.661,.277)*glow*pow(max(.0,1.-UVH.z*.174),2.);
 float skyBack=pow(sat(dot(-v,sun)),8.);
 c=mix(c,c*.088+base*(vec3(.067,.126,.194)*bounce+1.938*duskLamp)+duskLamp*.132,night);
 c+=dream*night*base*(mix(vec3(.078,.548,.644),vec3(.293,.488,1.05),.5+.5*sin(.116*P.x+.36*P.z+time*.154)))*(.371+.71*UVH.y);
 c+=.036*skyBack*lightColor*(1.-night);
 gl_FragColor=vec4(haze(c,P),1.);
}`
const tau=2*Math.PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function random(i){return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}

// 近くでは葉脈の折れ、枝の付け根、幹の根張りまで立体で作る。
// 遠くでは一本の樹冠を多数の小枝のまとまりに分け、シルエットと遮光を保つ。
function treeShape(level,seed,grass=false){
 const rand=random(seed)
 const coords=[],limbs=[],normals=[],vdata=[],indices=[]
 function put(p,d,n,k,m,u){
   coords.push(p.x,p.y,p.z)
   limbs.push(d.x,d.y,d.z)
   normals.push(n.x,n.y,n.z)
   vdata.push(k,m,u)
   return coords.length/3-1
 }
 const radial=(a,k=1,h=0)=>V(k*Math.cos(a),h,k*Math.sin(a))
 function wood(p,q,r0,r1,count){
   const axis=q.clone().sub(p);axis.y*=4.1
   axis.normalize()
   let u=axis.clone().cross(Math.abs(axis.z)>.83?V(1,0,0):V(0,0,1)).normalize()
   let w=axis.clone().cross(u)
   let start=coords.length/3
   for(let k=0;k<count;k++){
     let angle=tau*k/count
     let dir=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle))
     put(p,dir.clone().multiplyScalar(r0),dir,0,.37,0)
     put(q,dir.clone().multiplyScalar(r1),dir,0,.37,0)
     let a=start+k*2,b=start+((k+1)%count)*2
     indices.push(a,b,a+1,b,b+1,a+1)
   }
 }
 function leaf(p,a,r,tilt,g,kind=1){
   const c=Math.cos(tilt),s=Math.sin(tilt)
   const axis=radial(a,r*c,r*s),side=radial(a+1.57,r*(kind===2?.508:.242+rand()*.137),r*.14*(.5-rand()))
   const n=axis.clone().cross(side).normalize().negate()
   const knot=axis.clone().multiplyScalar(.48)
   const tip=axis.clone();tip.y-=r*(.09+.16*rand())
   const k=put(p,V(),n,kind,g,0)
   put(p,knot.clone().add(side),n,kind,g,.43)
   put(p,tip,n,kind,g,1)
   put(p,knot.clone().sub(side),n,kind,g,.42)
   if(!level&&kind===1){
    knot.y+=r*.098
    put(p,knot,n,kind,g+.144,.55)
    indices.push(k,k+1,k+4,k+1,k+2,k+4,k,k+4,k+3,k+3,k+4,k+2)
   }else indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 if(grass){
   let n=level===0?22:10
   for(let i=0;i<n;i++){
     const angle=rand()*tau
     const spread=rand()*.35
     const start=radial(angle,spread,-.07)
     const tilt=.12+rand()*.76
     const side=radial(angle+1.57,(level?.068:.026)*(.42+.93*rand()))
     const norm=radial(angle,.68,.641)
     const stem=radial(angle,spread+.09,.482+rand()*.225)
     const tip=radial(angle,spread+tilt,.59+rand()*.44-.181*tilt)
     let g=rand()
     const k=put(start.clone().sub(side),V(),norm,3,g,0)
     put(start.clone().add(side),V(),norm,3,g,0)
     put(stem.clone().add(side),V(),norm,3,g,.51)
     put(stem.clone().sub(side),V(),norm,3,g,.51)
     put(tip,V(),norm,3,g,1)
     indices.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4)
   }
 }else{
   const lean=rand()*tau
   function bole(y){return radial(lean+Math.sin(y*8)*.38,.001+y*(.054+.072*Math.sin(y*3)),y)}
   const bands=level===0?9:level===1?4:2
   const mod=level===0?9:level===1?6:4
   let stem=V(.001,-.008,0)
   for(let i=0;i<bands;i++){
     const y= i===0&&level===0?.036:.813*(i+1)/bands
     const next=bole(y)
     wood(stem,next,(i===0?.78:.521)*(1.06-stem.y),.501*(1.04-y),mod)
     stem=next
   }
   if(!level){
     for(let i=0;i<5;i++){
       const base=radial(i*2.13,.124+rand()*.055,-.012)
       wood(base,bole(.157),.27,.156,6)
     }
   }
   const count=level===0?19:level===1?14:10
   for(let i=0;i<count;i++){
     const j=i/count
     const a=i*2.399963+lean+(rand()-.5)*.27
     const begin=.229+.511*j+rand()*.065
     const root=bole(begin)
     const y=.488+j*.484+(rand()-.5)*.11
     const reach=Math.sqrt(Math.max(.016,1.-((y-.658)*2.85)**2))*(.655+rand()*.344)
     const tip=radial(a,reach,y)
     const elbow=radial(a+.047,reach*.39,begin+(y-begin)*.378)
     if(level<2){
       wood(root,elbow,.221-.09*j,.123,level?4:6)
       wood(elbow,tip,.119,.04,level?3:5)
     }else wood(root,tip,.148,.054,3)
     const sprays=level===0?7:level===1?4:2
     for(let b=0;b<sprays;b++){
       const t=(b+.6)/sprays
       const p=level===2?root.clone().lerp(tip,.56+.427*t):elbow.clone().lerp(tip,t)
       let q=radial(a+(b%2?1.24:-1.27)+rand()*.62,.103+.189*rand(),.02+.084*rand()).add(p)
       if(level<2)wood(p,q,.059,.016,level?3:4)
       if(level===2){
         leaf(p,a+.79,1.32,.866,.26+.57*rand(),2)
         leaf(p,a-.97,1.65,.531,.3+.55*rand(),2)
       }else if(level===1){
         for(let l=0;l<5;l++)leaf(p.clone().lerp(q,rand()),a+l*2.39,.323+rand()*.285,rand()*.98-.02,.29+.66*rand(),2)
       }else{
         for(let sprig=0;sprig<3;sprig++){
           const along=(sprig+1)/3
           const node=p.clone().lerp(q,along)
           let dir=a+sprig*2.3+rand()
           const end=radial(dir,.135,.023+rand()*.066).add(node)
           wood(node,end,.022,.011,3)
           for(let l=0;l<8;l++){
             const base=node.clone().lerp(end,(l+.7)/8)
             const angle=dir+(l%2===0?1.09:-1.09)+rand()*.79
             leaf(base,angle,.123+rand()*.13,rand()*.944-.168,.207+rand()*.761)
           }
         }
       }
     }
   }
 }
 const geom=new T.InstancedBufferGeometry()
 for(const [key,buf] of Object.entries({position:coords,limb:limbs,facing:normals,seedData:vdata}))
   geom.setAttribute(key,new T.Float32BufferAttribute(buf,3))
 geom.setIndex(indices)
 return geom
}


function groupFor(scene,light,field,shape,capacity){
 const uniforms={...light.uniforms,forestFloor:{value:field.texture}}
 const mat=new T.ShaderMaterial({uniforms,allowOverride:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment})
 const cutout=new T.ShaderMaterial({uniforms,allowOverride:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
 const stride=20
 const queue=new T.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride,1)
 queue.setUsage(T.DynamicDrawUsage)
 for(const [i,name] of ['stand','stem','extA','extB','foliageSeed'].entries())
  shape.setAttribute(name,new T.InterleavedBufferAttribute(queue,4,i*4))
 shape.instanceCount=0
 const m=new T.Mesh(shape,mat)
 m.frustumCulled=false
 scene.add(m)
 light.cutouts.push({m,mat,cutout})
 return {
  reset(){shape.instanceCount=0},
  add(data){if(shape.instanceCount<capacity)queue.array.set(data,shape.instanceCount++*stride)},
  flush(){
   m.visible=shape.instanceCount>0
   if(m.visible){
    queue.clearUpdateRanges()
    queue.addUpdateRange(0,shape.instanceCount*stride)
    queue.needsUpdate=true
   }
  }
 }
}
export function canopy(scene,light,park,trees,mobile){
 const rand=random(96418)
 const groups=[0,1,2].map((lvl)=>Array.from({length:lvl===2?2:3},(_,i)=>groupFor(scene,light,park,treeShape(lvl,77115+830911*i),[185,1152,Math.ceil(trees.length*.75)+200][lvl])))
 const grass=[0,1].map(lvl=>groupFor(scene,light,park,treeShape(lvl,629021,true),lvl===0?6900:14484))
 const data=[]
 for(const row of trees){
   const [x,z,h,a=0,b=0,d=h*.027]=row
   const radii=row.length>13?row.slice(6,14):Array.from({length:8},()=>h*(.146+.19*rand()))
   const radius=radii.reduce((a,b)=>a+b,0)/8
   const warm=row.length>14?.26+.55*row[14]:.36+.39*rand()
   const dry=(row.length>15?.22+.26*Math.max(0,Math.min(1,(row[15]-47)/117)):.41)+.33*rand()
   const values=[x,park.ground(x,z),z,h,a,b,d,radius,...radii,warm,dry,0,rand()*tau]
   const g=Math.floor(6*rand())
   if(!inochiTree(x,z))data.push({x,z,g,values})
 }
 // 下草の占有帯は点群の植え込み境界から得る。一本ごとの形は近似。
 const sprouts=[]
 for(let i=0;i<201000;i++){
   const x=park.plan.origin[0]+rand()*park.plan.span[0],z=park.plan.origin[1]+rand()*park.plan.span[1]
   const q=park.planted(x,z)
   if(q<.29||park.block(x,z)||park.path(x,z)||rand()>.38+.58*q)continue
   const clump=.51+.29*Math.sin(.73*x+.18*z)*Math.cos(.44*z)+.19*Math.cos(x-z*.514)
   const h=(.216+.291*rand()+clump*.429)*(.21+.913*q)*(.47+.531*rand())
   const w=.278+.34*rand()
   const type=rand()
   sprouts.push({x,z,values:[x,park.ground(x,z),z,h,w,w,0,0,0,0,0,0,0,0,0,0,.34+.35*clump,type,.65,rand()*tau]})
 }
 let X=Infinity,Z=Infinity,Y=Infinity
 const all=[...groups.flat(),...grass]
 return p=>{
  if((p.x-X)**2+(p.z-Z)**2+(p.y-Y)**2<2.36)return
  X=p.x;Z=p.z;Y=p.y
  for(const group of all)group.reset()
  const near=mobile?7.2:10.8,mid=mobile?23:38
  for(const t of data){
    const d=(t.x-X)**2+(t.z-Z)**2+Math.max(0,Y-t.values[3]-2)**2
    const layer=groups[d<near*near?0:d<mid*mid?1:2]
    layer[t.g%layer.length].add(t.values)
  }
  if(Y<48&&Math.abs(X-10)<142&&Math.abs(Z+100)<134)for(const t of sprouts){
   const d=(t.x-X)**2+(t.z-Z)**2+Math.max(0,Y-3)**2
   if(d<(mobile?8:13)**2)grass[0].add(t.values)
   else if(d<(mobile?18:31)**2)grass[1].add(t.values)
  }
  for(const group of all)group.flush()
 }
}
