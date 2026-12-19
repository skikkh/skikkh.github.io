// S16 正面スクリーンの角の2本。元の柱脚と柱頭に合わせて鉄骨と表裏の木材を納める。
import * as T from './lib/three.module.min.js'
export function hungaryPosts(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-67-0')
 const name='S16 正面のシェード支柱'
 if(!base||meshes.some(o=>o.name===name))return
 const g=base.geometry,I=g.index.array,A=g.attributes.position
 if(I.length<5933*3)return
 const P=[],C=[],J=[],drop=[]
 const point=(i,k)=>new T.Vector3().fromBufferAttribute(A,I[i*3+k])
 const material=[.037,.044,.05],timber=[.494,.248,.123]
 // 各断面は後ろ左・後ろ右・前右・前左の順。四隅を実測モデルの頂点から直接取る。
 const pairs=[
  [[5924,5923,5923,5924],[1,2,0,0],[5931,5931,5932,5931],[0,2,1,1],-144.198,21.396],
  [[5922,5922,5921,5921],[0,1,2,0],[5929,5929,5929,5930],[2,1,0,2],-138.075,21.158]
 ]
 for(const [b,bi,t,ti,x,z]of pairs){
  const low=b.map((j,k)=>point(j,bi[k])),high=t.map((j,k)=>point(j,ti[k]))
  if(Math.hypot(low[0].x-x,low[0].z-z)>.003)return
  for(const corners of [low,high])for(let k=0;k<4;k++){
   const v=corners[k]
   if(Math.abs(v.y-(corners===low?-.024:16.577))>.003||Math.abs(v.distanceTo(corners[(k+1)%4])-.2)>.003)return
  }
  function at(row,u,v){
   const [a,b,c,d]=row
   return a.clone().lerp(b,u/200).lerp(d.clone().lerp(c,u/200),v/200)
  }
  function quad(rgb,...points){
   const k=P.length/3
   for(const v of points){P.push(v.x,v.y+base.position.y,v.z);C.push(...rgb)}
   J.push(k,k+1,k+2,k,k+2,k+3)
  }
  function bar(l,r,b,h,color){
   const [a,e]=[low,high].map(row=>[at(row,l,b),at(row,r,b),at(row,r,h),at(row,l,h)])
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    // 受け板とクッションの同じ幅の接触面。木側の面は部分接触なので残す。
    if((j===2&&(b===35||b===158))||(j===0&&(b===37||b===163)))continue
    quad(color,a[j],e[j],e[k],a[k])
   }
   quad(color,...a);quad(color,...e.reverse())
  }
  // GBRC 201号 p.52 図1。外幅200を基準に断面図を採寸。木部30、受け板5は図中指定。
  bar(0,12,0,200,material)
  bar(188,200,0,200,material)
  bar(12,188,96,104,material)
  for(const y of [5,165])bar(14,186,y,y+30,timber)
  // 集成材の裏には左右別々の受けとクッション層。中央の空きを塞がない。
  for(const l of [12,138]){
   for(const y of [37,158])bar(l,l+50,y,y+5,material)
   for(const y of [35,163])bar(l,l+50,y,y+2,material)
  }
 }
 for(const [a,b]of [[5775,5796],[5801,5812],[5917,5924],[5929,5932]]){
  for(let i=a;i<=b;i++){
   const j=i*3
   if(I[j]===I[j+1]||I[j]===I[j+2])return
   const left=i<5797||i===5923||i===5924||i>=5931
   for(let k=0;k<3;k++){
    const p=point(i,k)
    if(Math.abs(p.x-(left?-144.32:-137.64))>.5||Math.abs(p.z-(left?22.14:21.49))>.81)return
   }
   drop.push(j)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(C,3))
 const venue=g.attributes.venue.getX(I[drop[0]])
 geom.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1))
 geom.setIndex(J);geom.computeVertexNormals()
 const obj=new T.Mesh(geom,light.material(0,null,[1,1,1],true,true,67))
 obj.name=name;obj.userData.group=67
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(obj)
}
