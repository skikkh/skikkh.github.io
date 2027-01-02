// 西端の外側。塞いだ面のうち2階の高さだけを矩形で切り抜き、残りは元の面・絵のまま残す。外廊下・軒天・手すり・建具を実構造で作る。
// D-203（ビール店の長い正面）の窓と戸もここで作る。看板と窓の内側の掲示は market-west-visit-brew-shell.js が取り付ける。
// 1階の壁、北面、屋根、外階段、階段脇の掲示には触れない。
import * as T from './lib/three.module.min.js'
import {F2} from './market-west-visit-plan.js'
import {fromWorld,sash,leafDoor} from './market-west-visit-deck.js'
import {closed} from './market-west-visit-brew-shell.js'
import {K} from './market-west-visit-kit.js'
import {FD,PITCH,TOP,BAND,ROOF,CUT,flight,slant,lift,walk,porch,doors,market,shutWest} from './hall-n05-plan.js'
const RAILS=0xaab2b7,DARK=0x35363c,FRAME=0x77767a
// 切り抜く面。[左の s,t],[右の s,t]。高さは 1階の庇の付け根（4.61m）の上から笠木まで。
export const cuts=[[[-36.95,-27.01],[-18.66,-27.01]],[[-18.66,-27.01],[-18.65,-21.43]],[[-36.95,-35.13],[-36.95,-27.01]],[[-51.37,-35.13],[-36.96,-35.13]],slant.out]
// 面の上にある三角形だけを、矩形の外側の断片へ分ける。絵の座標と建物番号は比例で引き継ぐ。
export function carve(mesh,faces=cuts,lo=CUT,hi=ROOF+.05){
  // 壁に上張りした板（userData.clad）があれば、同じ範囲を一緒に切る。
  const g=mesh?.geometry;if(!g?.index)return 0
  if(mesh.userData.clad)carve(mesh.userData.clad,faces,lo,hi)
  const p=g.attributes.position,ix=Array.from(g.index.array),keys=Object.keys(g.attributes),add=Object.fromEntries(keys.map(k=>[k,[]])),planes=faces.map(([a,b])=>{const m=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,d:[(b[0]-a[0])/m,(b[1]-a[1])/m],m}})
  let count=0,next=p.count
  const clip=(poly,f)=>{const out=[];poly.forEach((q,i)=>{const r=poly[(i+1)%poly.length],x=f(q),y=f(r);if(x>=0)out.push(q);if(x>=0!==y>=0){const k=x/(x-y);out.push({u:q.u+(r.u-q.u)*k,y:q.y+(r.y-q.y)*k,w:q.w.map((v,j)=>v+(r.w[j]-v)*k)})}});return out}
  const area=q=>{let a=0;for(let i=0;i<q.length;i++){const r=q[(i+1)%q.length];a+=q[i].u*r.y-r.u*q[i].y}return Math.abs(a)/2}
  const total=ix.length
  for(let j=0;j<total;j+=3){
    const id=[ix[j],ix[j+1],ix[j+2]],v=id.map(i=>fromWorld(p.getX(i),p.getY(i),p.getZ(i)))
    if(id[0]===id[1]&&id[1]===id[2])continue
    for(const {a,d,m} of planes){
      if(!v.every(q=>Math.abs((q[0]-a[0])*d[1]-(q[2]-a[1])*d[0])<.05))continue
      const poly=v.map((q,i)=>({u:(q[0]-a[0])*d[0]+(q[2]-a[1])*d[1],y:q[1],w:[0,1,2].map(k=>+(k===i))}))
      const core=[q=>q.u,q=>m-q.u,q=>q.y-lo,q=>hi-q.y].reduce(clip,poly);if(core.length<3||area(core)<1e-4)continue
      const mid=[q=>q.u,q=>m-q.u].reduce(clip,poly),rest=[clip(poly,q=>-q.u),clip(poly,q=>q.u-m),clip(mid,q=>lo-q.y),clip(mid,q=>q.y-hi)]
      ix[j+1]=ix[j+2]=ix[j];count++
      for(const r of rest){
        if(r.length<3||area(r)<1e-5)continue
        for(const q of r)for(const k of keys){const at=g.attributes[k],n=at.itemSize;for(let c=0;c<n;c++){const x=id.map(i=>at.array[i*n+c]);add[k].push(at.array instanceof Float32Array?x[0]*q.w[0]+x[1]*q.w[1]+x[2]*q.w[2]:x[q.w.indexOf(Math.max(...q.w))])}}
        for(let i=1;i<r.length-1;i++)ix.push(next,next+i,next+i+1)
        next+=r.length
      }
      break
    }
  }
  if(!count)return 0
  for(const k of keys){const at=g.attributes[k],a=new at.array.constructor(at.array.length+add[k].length);a.set(at.array);a.set(add[k],at.array.length);g.setAttribute(k,new T.BufferAttribute(a,at.itemSize,at.normalized))}
  g.setIndex(new T.BufferAttribute(next>65535?new Uint32Array(ix):new Uint16Array(ix),1))
  return count
}
export function outside(ext,room,glass,mobile){
  // 上の箱と床の小口。外から見て左→右。昇降機の部分は開口を作らず、下から上まで折板でつなぐ。
  const V=lift,faces=[[[-36.95,-27.01],[-18.66,-27.01]],[[-18.65,-27.01],[-18.65,-21.43]],[[-36.95,V.t1],[-36.95,-27.01]],[[-51.37,-35.13],[V.l,-35.13]],slant.out]
  for(const [a,b] of faces){
    ext.folded(a,b,TOP-.02,ROOF);ext.wall(a,b,TOP-.05,TOP+.03,.05,0x2f3036)
    ext.folded(a,b,CUT-.02,FD-.03)
  }
  for(const [a,b] of [[[-36.95,-35.13],[-36.95,V.t1]],[[V.l,-35.13],[-36.95,-35.13]]])ext.folded(a,b,CUT-.02,ROOF)
  // 床の小口。外階段の上端では段の高さで切る。
  for(const [a,b] of [faces[0],faces[1],faces[3],faces[4],[[-36.95,V.t1],[-36.95,flight.t0-.02]],[[-36.95,flight.t1+.02],[-36.95,-27.01]]])ext.wall(a,b,FD-.05,FD+.035,.15,DARK)
  room.poly(walk,FD,0xcdbda7,K.deck);room.poly(walk,TOP,0xd9d7d4,0,0,-1)
  room.box(-36.92,(flight.t0+flight.t1)/2,FD-.02,FD+.012,.14,flight.t1-flight.t0-.1,0xa6a7a7)
  // 軒天の小さな丸い灯り。東の外廊下の実写で見えた間隔を続ける。
  for(const [s,t] of [[-20.05,-20.1],[-20.05,-24.2],[-24.2,-25.6],[-28.3,-25.6],[-32.4,-25.6],[-36.2,-25.6],[-38.2,-28.2],[-41.6,-31.8],[-45.7,-31.8],[-49.8,-31.8],[-53.9,-30.4],[-57.2,-26.7],[-60.5,-22.9],[-63.4,-19.6]]){room.cyl(s,t,TOP-.012,TOP-.002,.075,.075,0xf2f0ec,0,0,10,2);room.cyl(s,t,TOP-.016,TOP-.011,.05,.05,0xfff4df,K.glow,1.25,10,2)}
  for(const [s,t] of porch)ext.box(s,t,FD-.02,TOP,.34,.34,0xaeb6bc)
  // 縦格子の手すり。
  const run=(a,b)=>{
    const m=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.max(1,Math.round(m/(mobile?.18:.125))),at=u=>[a[0]+(b[0]-a[0])*u/m,a[1]+(b[1]-a[1])*u/m],c=at(m/2)
    ext.box(c[0],c[1],FD+1.055,FD+1.1,m,.05,RAILS,0,0,r);ext.box(c[0],c[1],FD+.085,FD+.12,m,.032,RAILS,0,0,r)
    for(let i=0;i<=n;i++){const q=at(m*i/n),post=i%14===0||i===n;ext.box(q[0],q[1],FD+(post?0:.1),FD+1.06,post?.045:.012,post?.045:.034,RAILS,0,0,r,post&&!mobile?15:5)}
  }
  const [P0,P1,P2,P3,P4,P5,P6]=porch,to=(a,b)=>{const m=Math.hypot(b[0]-a[0],b[1]-a[1]),k=.18/m;run([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],[b[0]-(b[0]-a[0])*k,b[1]-(b[1]-a[1])*k])}
  run([-18.2,-21.38],[-18.89,-21.38]);run([-18.89,-21.38],[-18.89,P0[1]+.18]);to(P1,P0);to(P2,P1)
  run([-36.72,flight.t1+.03],[-36.72,P2[1]-.18]);run([-36.72,V.t1+.03],[-36.72,flight.t0-.03])
  run([P3[0]+.18,-34.9],[V.l-.03,-34.9]);to(P4,P3);to(P5,P4);to(P6,P5);run([-65.42,-18.86],[P6[0]-.12,P6[1]+.14])
  // 窓のない壁、棟の継ぎ目、昇降機の囲いと閉じた戸。
  const skin=(a,b)=>{ext.folded(a,b,FD,TOP);room.wall(a,b,FD,FD+.1,.05,0x5a5a5e)}
  skin([V.l,V.t1],[V.l,-35.13]);skin([-36.95,V.t1],[V.l,V.t1]);skin([-65.75,-18.89],[-63.78,-17.14])
  room.box(V.l-.03,-33.25,FD,FD+2.18,.05,1.22,0x8f9397);room.box(V.l-.06,-33.25,FD+.01,FD+2.1,.03,1.06,0xc4c8ca,K.metal);room.box(V.l-.08,-33.25,FD+.01,FD+2.1,.012,.012,0x55585c);room.box(V.l-.05,-32.42,FD+1.0,FD+1.22,.03,.10,0xd7dadb)

  // 窓と戸。窓割りと上下の高さは東隣の同じ仕上げに合わせる。
  const opt={top:3.14,rail:2.5,sill:.11,col:FRAME},marks=(m,right)=>{const v=[0,m];for(let u=PITCH;u<m-.12;u+=PITCH)v.push(right?m-u:u);return [...new Set(v.map(x=>+x.toFixed(4)))].sort((a,b)=>a-b)}
  const pane=(a,b,right,gates=[])=>{const m=Math.hypot(b[0]-a[0],b[1]-a[1]);sash(room,glass,a,b,FD,marks(m,right),{...opt,gates});const e=[(b[0]-a[0])/m,(b[1]-a[1])/m],n=[-e[1]*.03,e[0]*.03];room.wall([a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],BAND-.01,TOP+.02,.12,0x3d3d42)}
  const far=d=>{const m=-39.5-d.a[0];return [m-d.w,m]}
  const [E,W,D]=doors,beer=market[0]
  pane([-39.5,-24.08],[-21.46,-24.08],true,[shutWest,beer].map(d=>[d.l+39.5,d.r+39.5]))
  pane([-21.46,-18.5],[-18.62,-18.5],false)
  // 棟の側面は、立面図のとおり南寄りの半分ほどが窓。
  pane([-21.46,-24.08],[-21.46,-21.2],false);skin([-21.46,-21.2],[-21.46,-18.5])
  pane([-39.5,-28.57],[-39.5,-26.65],false);skin([-39.5,-26.65],[-39.5,-24.08])
  const base=14.12;pane([-53.62,-28.57],[-39.5,-28.57],true,[E,W].map(d=>[base-far(d)[1],base-far(d)[0]]))
  pane(...slant.win,false,[[D.u,D.v]])
  for(const [s,t] of [[-21.46,-24.08],[-39.5,-28.57],[-39.5,-24.08],[-53.62,-28.57],[-18.62,-18.5],[-63.78,-17.14]])room.box(s,t,FD,TOP,.14,.14,0x6b6b70)
  for(const d of doors){
    const r=Math.atan2(d.n[1],d.n[0]),x=(u,v)=>[d.a[0]+d.e[0]*u+d.n[0]*v,d.a[1]+d.e[1]*u+d.n[1]*v]
    leafDoor(room,glass,x(.03,.06),r,.93,FD+.015,FD+2.44,FRAME);leafDoor(room,glass,x(d.w-.03,.06),r,.93,FD+.015,FD+2.44,FRAME)
    room.box(d.m[0],d.m[1],FD,FD+.012,d.w,.16,0xa6a7a7,0,0,Math.atan2(d.e[1],d.e[0]))
  }
  // ビール店の正面。東の戸は開き、西の戸は会期中に開いていた写真がないため閉じておく。
  closed(room,glass,shutWest);room.box(beer.m,beer.t,FD,FD+.012,beer.r-beer.l,.16,0xa6a7a7)
  for(const s of [beer.l+.03,beer.r-.03])leafDoor(room,glass,[s,beer.t-.06],-Math.PI/2,.93,FD+.015,FD+2.44,FRAME)
}
export {F2}
