// X06 いのちめぐる冒険。親の近景読込の直後に同期で取り付け、床・更新・解放を返す。
import * as T from './lib/three.module.min.js'
import {world,plan,theatre,windowRoom,jars,digest,synapse,creation,stampCell,local,openings,rooms,doors,hulls,yard,rails,chains,gate,inside,gap,clearance,benches,films} from './hall-x06-plan.js'
import {buildRooms} from './hall-x06-rooms.js'

const shellName='第18便087 いのちめぐる冒険 北側の積層セル'
// 既存外壁の三角形から長方形を抜く。残る面は同じ材・同じUV・同じ照明番号のまま末尾へ足す。
export function openWall(mesh,{p,q,y:[low,high]}){
 const g=mesh.geometry,position=g.attributes.position,index=g.index
 if(!index||!position)return 0
 const [x0,,z0]=world(p[0],0,p[1]),[x1,,z1]=world(q[0],0,q[1])
 const L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L
 const I=index.array,names=Object.keys(g.attributes),added=[]
 let count=0
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1]&&I[j]===I[j+2])continue
  const tri=[]
  let flat=true
  for(let k=0;k<3;k++){
   const i=I[j+k],x=position.getX(i)-x0,z=position.getZ(i)-z0
   if(Math.abs(x*dz-z*dx)>.085){flat=false;break}
   tri.push({s:x*dx+z*dz,y:position.getY(i),w:[Number(k===0),Number(k===1),Number(k===2)]})
  }
  if(!flat)continue
  const area=Math.abs((tri[1].s-tri[0].s)*(tri[2].y-tri[0].y)-(tri[2].s-tri[0].s)*(tri[1].y-tri[0].y))
  if(area<1e-5)continue
  if(Math.max(...tri.map(v=>v.s))<=0||Math.min(...tri.map(v=>v.s))>=L||Math.max(...tri.map(v=>v.y))<=low||Math.min(...tri.map(v=>v.y))>=high)continue
  let rest=tri
  const keep=[]
  for(const [key,edge,sign] of [['s',0,-1],['s',L,1],['y',low,-1],['y',high,1]]){
   const out=[],next=[]
   for(let k=0;k<rest.length;k++){
    const a=rest[k],b=rest[(k+1)%rest.length],u=(a[key]-edge)*sign,v=(b[key]-edge)*sign
    if(u>=0)out.push(a);else next.push(a)
    if((u>=0)!==(v>=0)){
     const t=u/(u-v),m={s:a.s+(b.s-a.s)*t,y:a.y+(b.y-a.y)*t,w:a.w.map((c,n)=>c+(b.w[n]-c)*t)}
     out.push(m);next.push(m)
    }
   }
   if(out.length>2)keep.push(out)
   rest=next
   if(rest.length<3)break
  }
  const ids=[I[j],I[j+1],I[j+2]]
  I[j+1]=I[j+2]=I[j]
  for(const poly of keep)for(let k=2;k<poly.length;k++)added.push([ids,[poly[0],poly[k-1],poly[k]]])
  count++
 }
 if(!count)return 0
 if(added.length){
  const base=position.count,more=added.length*3
  for(const name of names){
   const old=g.attributes[name],size=old.itemSize,array=new old.array.constructor((base+more)*size)
   array.set(old.array)
   const smooth=array instanceof Float32Array
   added.forEach(([ids,poly],n)=>poly.forEach((v,k)=>{
    for(let c=0;c<size;c++){
     let value=0
     // 照明番号などの整数は補間しない。
     if(smooth)for(let m=0;m<3;m++)value+=v.w[m]*old.array[ids[m]*size+c]
     else value=old.array[ids[0]*size+c]
     array[(base+n*3+k)*size+c]=value
    }
   }))
   g.setAttribute(name,new T.BufferAttribute(array,size,old.normalized))
  }
  const total=base+more,next=total>65535?new Uint32Array(I.length+more):new I.constructor(I.length+more)
  next.set(I)
  for(let k=0;k<more;k++)next[I.length+k]=base+k
  g.setIndex(new T.BufferAttribute(next,1))
 }else index.needsUpdate=true
 g.computeBoundingSphere()
 return count
}
// 屋外の箱と柱は、開口を抜いたあとの実際の面を歩く高さで切り、その線で通行を止める。
function slices(list,box){
 const cells=new Map()
 let n=0
 for(const mesh of list){
  const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1])continue
   const y=[p.getY(I[j]),p.getY(I[j+1]),p.getY(I[j+2])],lo=Math.min(...y),hi=Math.max(...y)
   if(hi<.3||lo>1.75)continue
   const v=[0,1,2].map(k=>plan(p.getX(I[j+k]),p.getZ(I[j+k])))
   if(v.every(([a,b])=>a<box[0]||a>box[1]||b<box[2]||b>box[3]))continue
   for(const h of [.35,.82,1.3,1.7]){
    const s=[]
    for(let k=0;k<3;k++){
     const m=(k+1)%3
     if((y[k]<h)!==(y[m]<h)){
      const t=(h-y[k])/(y[m]-y[k])
      s.push(v[k][0]+(v[m][0]-v[k][0])*t,v[k][1]+(v[m][1]-v[k][1])*t)
     }
    }
    if(s.length!==4)continue
    n++
    const r=.24
    for(let a=Math.floor(Math.min(s[0],s[2])-r);a<=Math.floor(Math.max(s[0],s[2])+r);a++)
     for(let b=Math.floor(Math.min(s[1],s[3])-r);b<=Math.floor(Math.max(s[1],s[3])+r);b++){
      const key=a*512+b
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(s)
     }
   }
  }
 }
 return {n,near:(a,b,r)=>(cells.get(Math.floor(a)*512+Math.floor(b))||[]).some(s=>gap(a,b,...s)<r)}
}
const degree=180/Math.PI
function theatreFloor(a,b){
 const u=a-theatre.c[0],v=b-theatre.c[1],r=Math.hypot(u,v)
 if(r>=5.9)return
 if(r<4.92)return theatre.y
 const t=Math.atan2(v,u)*degree
 const seat=benches.some(([from,to])=>{let q=t;while(q<from-2.4)q+=360;return q<to+2.4})
 return seat?false:theatre.y
}
const near=(s,a,b,f0,f1,e0,e1,g=.14)=>{const [f,e]=local(s,a,b);return f>f0-g&&f<f1+g&&e>e0-g&&e<e1+g}

export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const source=meshes.find(m=>m.userData.label==='3-68-0')
 const shell=source?.getObjectByName(shellName)
 const cut={}
 if(source)for(const door of openings){
  let n=openWall(source,door)
  if(shell)n+=openWall(shell,door)
  cut[door.name]=n
 }
 const visit=buildRooms(meshes,light,renderer,mobile)
 // 既存の箱と、開いた扉・什器を同じ断面で判定する。映像面と水は除く。
 const lines=slices([source,shell,visit.parts[0],visit.parts[1],visit.parts[3]].filter(Boolean),[-46,1,5,38])
 const [cx,,cz]=world(-22,0,22)
 const ground=(x,z)=>terrainMap?.ground?.(x,z)??0

 function floor(x,z,eyeY){
  // 半径の外では計算しない。屋上などの別階は共通処理に渡す。
  if((x-cx)**2+(z-cz)**2>900||eyeY>3.6)return
  const [a,b]=plan(x,z),base=ground(x,z)
  const stage=theatreFloor(a,b)
  for(const d of doors){
   const u=a-d.c[0],v=b-d.c[1],n=u*d.d[0]+v*d.d[1],s=u*-d.d[1]+v*d.d[0]
   if(Math.abs(n)<d.l&&Math.abs(s)<d.w)return lines.near(a,b,.1)?false:(stage===false?theatre.y:d.y)+base
  }
  if(stage!==undefined)return stage===false?false:stage+base
  for(const room of rooms)if(inside(a,b,room.p)){
   if(clearance(a,b,room.p)<room.g)break
   if(room.name==='ANIMA!'&&films.some(s=>gap(a,b,...s.p,...s.q)<.14))return false
   return lines.near(a,b,.1)?false:room.y+base
  }
  for(const h of hulls)if(inside(a,b,h))return false
  const [f,e]=local(windowRoom,a,b)
  if(Math.abs(f)<2.56&&Math.abs(e)<2.56){
   if(lines.near(a,b,.1))return false
   if(f<-1.95&&e>.74&&e<1.86)return windowRoom.y+base
   if(Math.abs(f)>2.02||e>2.28||e<-1.62)return false
   // 観覧用の低い台
   if(visit.seats.some(([p,q,w,d])=>Math.abs(f-p)<w+.1&&Math.abs(e-q)<d+.1))return false
   return windowRoom.y+base
  }
  // 待機列の鎖はくぐれない。
  if(a<-38.5&&chains.some(s=>gap(a,b,...s)<.16))return false
  // 敷地の外は共通側の判定に戻すが、この館の外壁へは近づけない。
  // ANIMA!の待機列で、斜めの敷地境界に古い40cmの通行格子が出ている。
  // 入口中央の約1.5mだけ、両脇の鎖・支柱・外壁と同じ判定を列の先まで続ける。
  const queueMouth=Math.abs(a-b+65.22)<1.06&&a+b> -19.36&&a+b< -18.29
  if(!queueMouth&&!inside(a,b,yard))return lines.near(a,b,.15)?false:undefined
  const post=b>gate.b-.25&&b<gate.b+.25&&(a<gate.a[0]+.16||a>gate.a[1]-.16)
  if(post&&a>gate.a[0]-.4&&a<gate.a[1]+.4)return false
  if(rails.some(r=>clearance(a,b,r,false)<.22))return false
  if(lines.near(a,b,.15))return false
  if(visit.blocks.some(o=>near(o.s,a,b,...o.r)))return false
  for(const s of [jars,digest,synapse,creation,stampCell]){
   const [p,q]=local(s,a,b)
   if(Math.abs(p)<s.w&&Math.abs(q)<s.d)return s.y+base
  }
  return base
 }
 return {
  floor,cut,lines:lines.n,
  update(camera,seconds){visit.update(camera,seconds)},
  dispose(){visit.dispose()}
 }
}
