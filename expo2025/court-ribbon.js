// 11-1 中庭の連窓。隣の11-2（間を煉瓦で分けた4組）と別の壁。
// 既存三角形5718〜5720のうち実際の窓内だけを切り、仮の黒線の上に枠を重ねない。
import * as T from './lib/three.module.min.js'
export function courtRibbon(meshes,light){
 const pose=[236.90685725,-164.78625455,.091716393,-.995785169]
 const base=meshes.find(m=>m.userData.label==='3-11-0')
 if(!base||meshes.some(m=>m.name==='第16便127 連窓と赤い下飾り'))return
 const g=base.geometry,I=g.index.array
 const poseAt=(i)=>{
   const p=g.attributes.position,x=p.getX(i)-pose[0],z=p.getZ(i)-pose[1]
   return [x*pose[3]-z*pose[2],p.getY(i),x*pose[2]+z*pose[3]]
 }
 const cuts=[5718,5719,5720],lo=.923,hi=12.614,b=4.268,h=6.111
 for(const i of cuts){
   if(I[i*3]===I[i*3+1])return
   for(let j=0;j<3;j++){
    const [u,y,d]=poseAt(I[i*3+j])
    if(u<-.003||u>16.9||Math.abs(d)>.003||y>6.42)return
   }
 }
 const attrs=Object.entries(g.attributes),more=attrs.map(()=>[]),add=[]
 function point(i){return [...poseAt(i),...attrs.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))]}
 function slice(p,axis,val,sign){
   const arr=[]
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],f=(a[axis]-val)*sign,h=(b[axis]-val)*sign
    if(f>=0)arr.push(a)
    if(f*h<0)arr.push(a.map((k,i)=>k+(b[i]-k)*f/(f-h)))
   }
   return arr
 }
 function keep(p){
   if(p.length<3)return
   const off=g.attributes.position.count+more[0].length/attrs[0][1].itemSize
   p.forEach((v,i)=>{
     let j=3
     attrs.forEach(([,a],k)=>{for(let h=0;h<a.itemSize;h++)more[k].push(v[j++])})
     if(i>1)add.push(off,off+i-1,off+i)
   })
 }
 for(const j of cuts){
   let p=Array.from({length:3},(_,i)=>point(I[j*3+i]))
   keep(slice(p,0,lo,-1));keep(slice(p,0,hi,1))
   p=slice(slice(p,0,lo,1),0,hi,-1)
   keep(slice(p,1,b,-1));keep(slice(p,1,h,1))
   I[3*j+1]=I[3*j+2]=I[3*j]
 }
 attrs.forEach(([key,a],i)=>{
   const v=new a.array.constructor(a.array.length+more[i].length)
   v.set(a.array);v.set(more[i],a.array.length)
   g.setAttribute(key,new T.BufferAttribute(v,a.itemSize,a.normalized))
 })
 g.setIndex([...I,...add])
 const pos=[],uv=[],col=[],idx=[],venue=[]
 const n=g.attributes.venue.getX(I[cuts[0]*3])
 const wood=[.262,.176,.129],edge=[.345,.239,.178],dark=[.159,.095,.064],glass=[.209,.181,.171]
 const gold=[.753,.572,.323],red=[.655,.067,.146]
 function quad(A,B,C,D,k,reflection=0){
   const off=pos.length/3
   for(const [x,y,d]of [A,B,C,D]){
     pos.push(pose[0]+pose[3]*x+pose[2]*d,y+base.position.y,pose[1]+pose[3]*d-pose[2]*x)
     col.push(...k);uv.push(reflection,0);venue.push(n)
   }
   idx.push(off,off+1,off+2,off,off+2,off+3)
 }
 function piece(l,r,y,t,d,k,back=-.075){
   const a=[l,y,d],b=[r,y,d],c=[r,t,d],e=[l,t,d]
   const A=[l,y,back],B=[r,y,back],C=[r,t,back],E=[l,t,back]
   // 下飾りの上の張出し材。窓のガラス側から見える裏面を閉じる。
   if(back>-.01)quad(E,C,B,A,k)
   quad(a,b,c,e,k);quad(A,a,e,E,k);quad(b,B,C,c,k);quad(e,c,C,E,k);quad(A,B,b,a,k)
 }
 quad([lo,b,-.072],[hi,b,-.072],[hi,h,-.072],[lo,h,-.072],glass,1)
 piece(lo,hi,h-.08,h,.043,wood)
 piece(lo,hi,b,b+.074,.042,dark)
 piece(lo,hi,b+.891,b+.924,-.027,edge)
 // 影の強いところは数えず、元図の濃淡の周期と安定した縦桟位置から25区間に近似。
 for(let i=0;i<=25;i++){
   const x=lo+.035+(hi-lo-.07)*i/25
   piece(x-.034,x+.034,b+.074,h-.08,.022,wood)
 }
 piece(lo-.015,hi+.015,b-.045,b+.011,.106,dark,-.004)
 // 図4。緩い弛みは保持。上端を張出し材に固定し、裾の奥行だけを折る。
 const drop=x=>b-.207-.017*Math.sin(x*3.1)-.008*Math.cos(x*5.9)
 const fold=i=>.116+.021*(i%2)+.004*Math.sin(i*.73)
 for(let i=0;i<256;i++){
   const l=lo+i*(hi-lo)/256,r=lo+(i+1)*(hi-lo)/256
   quad([l,drop(l),fold(i)],[r,drop(r),fold(i+1)],[r,b-.018,.104],[l,b-.018,.104],red)
   quad([l,drop(l)-.016,fold(i)],[r,drop(r)-.016,fold(i+1)],[r,drop(r),fold(i+1)],[l,drop(l),fold(i)],gold)
 }
 const geo=new T.BufferGeometry()
 for(const [id,list,stride]of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(id,new T.Float32BufferAttribute(list,stride))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(venue,1))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,11)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  if(U.x>.5){
   vec3 reflected=reflect(-view,n);
   result=mix(result,atmosphere(reflected)*mix(.4,.095,power),.13+.38*pow(1.-sat(dot(n,view)),4.));
  }
  if(any(isnan(result))`)
 const m=new T.Mesh(geo,mat);m.name='第16便127 連窓と赤い下飾り';m.userData.group=11
 meshes.push(m)
}
