// 隣棟2階の繰り返しの家具。編み椅子2種、丸卓・角卓、樽。同じ形を一度に描き、椅子は近くだけ細かい形にする。
import * as T from './lib/three.module.min.js'
import {world,F1} from './market-west-visit-plan.js'
import {FD,rounds,squares,chairs,kegRows,udonTables,udonStools} from './market-west-visit-brew-plan.js'
import {builder,K} from './market-west-visit-kit.js'
const tau=Math.PI*2,O=world(0,0,0),axis=(s,t)=>{const p=world(s,0,t),x=p[0]-O[0],z=p[2]-O[2],m=Math.hypot(x,z);return [x/m,z/m]}
// 平面の向き a の家具を置く行列。
function place(s,y,t,a=0,k=1){const c=Math.cos(a),e=Math.sin(a),[x,z]=axis(c,e),[u,w]=axis(-e,c),p=world(s,y,t);return new T.Matrix4().set(x*k,0,u*k,p[0],0,k,0,p[1],z*k,0,w*k,p[2],0,0,0,1)}
// 椅子。原点は座面の真下、背は +x 側。kind 0 は白黒の楕円の背、1 は緑の弓形の背。
function chair(kind,fine){
  const b=builder(true),wood=kind?0x5a2f1a:0x94501f,tie=kind?0xe6cf8c:0x1c1b20,weave=kind?0x1f8a45:0x17161c,H=.455
  const top=[[.21,.17],[.21,-.17],[-.17,-.215],[-.22,-.15],[-.22,.15],[-.17,.215]],leg=(p,q,r=.0145)=>fine?b.rod(p,q,r,wood,K.wood,1,5):[[r,0],[0,r]].forEach(([x,z])=>b.quad([p[0]-x,p[1],p[2]-z],[p[0]+x,p[1],p[2]+z],[q[0]+x,q[1],q[2]+z],[q[0]-x,q[1],q[2]-z],wood,K.wood,1))
  // 座面。中央の折れ目から左右へ山形の縞。
  const P=.058,ph=(x,z)=>(x+Math.abs(z)*(kind?1:-1))/P
  for(const v of [-1,1]){const q=[[.21,0],[.21,.17*v],[-.17,.215*v],[-.22,.15*v],[-.22,0]];for(let i=1;i<4;i++)b.quad(...[q[0],q[i],q[i+1],q[i+1]].map(([x,z])=>[x,H,z]),weave,K.weave,[q[0],q[i],q[i+1],q[i+1]].map(([x,z])=>ph(x,z)))}
  top.forEach((a,i)=>{const c=top[(i+1)%6],m=Math.hypot(c[0]-a[0],c[1]-a[1]);b.quad([a[0],H-.055,a[1]],[c[0],H-.055,c[1]],[c[0],H,c[1]],[a[0],H,a[1]],weave,K.weave,[0,m/P,m/P+.4,.4])})
  if(fine)top.forEach((a,i)=>{const c=top[(i+1)%6];b.rod([a[0],H-.062,a[1]],[c[0],H-.062,c[1]],.013,wood,K.wood,1,4)})
  for(const v of [-1,1]){leg([-.17,H-.05,.17*v],[-.21,0,.20*v]);leg([.19,H-.05,.165*v],[.27,0,.20*v])
    if(fine){b.rod([-.19,.24,.185*v],[.235,.25,.18*v],.008,wood,K.wood,1,4);b.rod([-.185,H-.09,.175*v],[-.03,H-.07,-.16*v],.007,wood,K.wood,1,4);b.box(-.176,.172*v,H-.12,H-.06,.036,.036,tie);b.box(.205,.17*v,H-.12,H-.06,.036,.036,tie)}}
  // 背。外側の弓と、編み地の枠。
  const lean=y=>.205+(y-H)*.20,arch=n=>Array.from({length:n+1},(_,i)=>{const w=Math.PI*i/n,y=.70+.215*Math.sin(w);return i===0||i===n?[lean(H-.05),H-.05,.185*(i?-1:1)]:[lean(y),y,.225*Math.cos(w)]})
  const oval=(n,a,c,m)=>Array.from({length:n+1},(_,i)=>{const w=tau*i/n,y=m+c*Math.sin(w);return [lean(y)-.004,y,a*Math.cos(w)*(1-.12*Math.sin(w-Math.PI)*-1)]})
  const hoop=arch(fine?10:6),band=(q,r)=>{if(fine)b.line(q,r,wood,K.wood,1,5);else for(let i=1;i<q.length;i++){const u=q[i-1],v=q[i];b.quad([u[0],u[1]-r,u[2]],[v[0],v[1]-r,v[2]],[v[0],v[1]+r,v[2]*1.07],[u[0],u[1]+r,u[2]*1.07],wood,K.wood,1)}}
  band(hoop,.0155)
  const m=kind?.715:.70,a=kind?.135:.142,c=kind?.15:.172,n=fine?6:3
  for(const v of [-1,1])for(let i=0;i<n;i++){const y=j=>m-c+2*c*j/n,w=j=>kind?a*(j===n?.80:1):a*Math.sqrt(Math.max(.02,1-((y(j)-m)/c)**2)),q=[[0,y(i)],[w(i),y(i)],[w(i+1),y(i+1)],[0,y(i+1)]];b.quad(...q.map(([z,h])=>[lean(h)-.006,h,z*v]),weave,K.weave,q.map(([z,h])=>(h+(kind?z:-z))/.056))}
  if(fine){
    if(kind){for(const v of [-1,1]){b.rod([lean(H),H-.03,.142*v],[lean(.88),.88,.142*v],.012,wood,K.wood,1,5);b.box(lean(.82),.172*v,.77,.86,.04,.075,tie);b.box(lean(.55),.142*v,.535,.575,.034,.036,tie)}b.rod([lean(.555),.555,-.14],[lean(.555),.555,.14],.011,wood,K.wood,1,4)}
    else{b.line(oval(12,.150,.180,.70),.012,wood,K.wood,1,4);b.box(lean(.898),0,.862,.932,.036,.05,tie);for(const v of [-1,1])b.box(lean(.57),.205*v,.53,.61,.036,.036,tie)}
  }
  return b.geometry()
}
// 天板。色は置く時に渡し、縁は銀色のまま。
function disc(){const b=builder(true),n=28;b.cyl(0,0,.742,.748,.522,.516,0xffffff,K.gloss,0,n,1);b.cyl(0,0,.712,.742,.525,.525,0xffffff,K.rim,0,n,2);return b.geometry()}
function plate(){const b=builder(true),r=.05,h=.35,q=[];for(const [x,z,a] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<3;i++){const w=(a+i/2)*Math.PI/2;q.push([x*(h-r)+Math.cos(w)*r,z*(h-r)+Math.sin(w)*r])}
  b.poly(q,.746,0xffffff,K.gloss);b.poly(q,.714,0xffffff,K.rim,0,-1);q.forEach((a,i)=>{const c=q[(i+1)%q.length];b.quad([a[0],.714,a[1]],[c[0],.714,c[1]],[c[0],.746,c[1]],[a[0],.746,a[1]],0xffffff,K.rim)});return b.geometry()}
// 黒い鋳物の一本脚。猫脚が四方へ出る。
function foot(){const b=builder(true),c=0x17171a;b.cyl(0,0,.10,.714,.026,.024,c,K.metal,0,6,0);b.cyl(0,0,.05,.17,.06,.032,c,K.metal,0,6,0);b.cyl(0,0,.41,.45,.038,.036,c,K.metal,0,6,0)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=Math.cos(a),z=Math.sin(a);b.line([[x*.03,.15,z*.03],[x*.15,.10,z*.15],[x*.27,.035,z*.27]],.021,c,K.metal,0,4);b.box(x*.285,z*.285,0,.04,.06,.06,c,K.metal,0,a,27)}return b.geometry()}
function keg(n){const b=builder(true),c=0xffffff;for(let i=0;i<n;i++){const p=[i,i+1].map(j=>[Math.cos(j/n*tau),Math.sin(j/n*tau)]),q=(k,y)=>[p[k][0]*.188,y,p[k][1]*.188];b.quad(q(0,0),q(1,0),q(1,.378),q(0,.378),c,K.keg,[0,0,1,1],[0,1,1,0].map(k=>[p[k][0],0,p[k][1]]))}b.cyl(0,0,.35,.378,.15,.188,c,K.keg,.8,n,1);return b.geometry()}
// うどん店の机。明るい木の天板、灰色の一本脚とX形の足、中央の濃い緑の品書き立て。
function bench(){const b=builder(true),G=0x66717a;b.box(0,0,.70,.735,1.15,.68,0xd2bb98,K.wood);b.cyl(0,0,.03,.70,.035,.035,G,K.metal,0,8,0);for(const a of [.55,-.55])b.box(0,0,0,.035,.95,.06,G,K.metal,0,a,31);b.box(0,0,.735,.955,.24,.10,0x1f3b33,0,0,0,31);return b.geometry()}
// 丸椅子。生成り色の丸い座、開いた木の脚4本と横木。
function stool(mobile){const b=builder(true),n=mobile?8:12;b.cyl(0,0,.425,.475,.155,.165,0xe9dfc9,K.cloth,0,n,1);b.cyl(0,0,.405,.425,.14,.15,0xb07a45,K.wood,0,n,2)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;b.rod([Math.cos(a)*.10,.41,Math.sin(a)*.10],[Math.cos(a)*.165,0,Math.sin(a)*.165],.017,0xb07a45,K.wood,1,mobile?3:4);if(!mobile&&i<2)b.rod([Math.cos(a)*.14,.17+i*.02,Math.sin(a)*.14],[-Math.cos(a)*.14,.17+i*.02,-Math.sin(a)*.14],.012,0xa56f3d,K.wood,1,4)}return b.geometry()}
export function furniture(solid,mobile){
  const out=[],add=(g,n,name)=>{const m=new T.InstancedMesh(g,solid,n);m.name='西市場 '+name;m.frustumCulled=false;out.push(m);return m},c=new T.Color(),raw=v=>c.setRGB((v>>16&255)/255,(v>>8&255)/255,(v&255)/255)
  const R=add(disc(),rounds.length,'丸卓'),Q=add(plate(),squares.length,'角卓'),F=add(foot(),rounds.length+squares.length,'卓の脚')
  rounds.forEach(([s,t,k],i)=>{R.setMatrixAt(i,place(s,FD,t));R.setColorAt(i,raw(k));F.setMatrixAt(i,place(s,FD,t,.4))})
  squares.forEach(([s,t,k],i)=>{Q.setMatrixAt(i,place(s,FD,t));Q.setColorAt(i,raw(k));F.setMatrixAt(rounds.length+i,place(s,FD,t))})
  const list=[]
  for(const [s,t,way,n,rows] of kegRows)for(let i=0;i<n;i++)for(let j=0;j<rows;j++)list.push(place(way==='s'?s+i*.385:s,FD+j*.385,way==='t'?t+i*.385:t))
  const B=add(keg(mobile?7:10),list.length,'積んだ樽');list.forEach((m,i)=>B.setMatrixAt(i,m))
  // 椅子の向きと席ごとのわずかなずれ。
  const seats=chairs.map(([s,t,a,k],i)=>({s,t,k,m:place(s,FD,t,a+.10*Math.sin(i*2.7))})),count=[0,1].map(k=>seats.filter(q=>q.k===k).length)
  const fine=[0,1].map(k=>add(chair(k,true),count[k],['黒の編み椅子','緑の編み椅子'][k]+'・近景')),rough=[0,1].map(k=>add(chair(k,false),count[k],['黒の編み椅子','緑の編み椅子'][k]))
  let last=null
  // 視点が動いた時だけ、近い椅子と遠い椅子を振り分け直す。
  function sort(s,t,up){
    if(last&&last[2]===up&&Math.hypot(s-last[0],t-last[1])<.7)return
    last=[s,t,up];const n=[0,0],f=[0,0],r=mobile?3.6:6.2
    for(const q of seats)if(up&&Math.hypot(q.s-s,q.t-t)<r)fine[q.k].setMatrixAt(n[q.k]++,q.m);else rough[q.k].setMatrixAt(f[q.k]++,q.m)
    for(const k of [0,1]){fine[k].count=n[k];rough[k].count=f[k];fine[k].instanceMatrix.needsUpdate=rough[k].instanceMatrix.needsUpdate=true}
  }
  sort(0,-40,false)
  // うどん店。動かないため、向きと位置は一度だけ決める。
  const D=add(bench(),udonTables.length,'うどん店の机'),O=add(stool(mobile),udonStools.length,'うどん店の丸椅子');udonTables.forEach(([s,t],i)=>D.setMatrixAt(i,place(s,F1,t)));udonStools.forEach(([s,t],i)=>O.setMatrixAt(i,place(s+.02*Math.sin(i*3.1),F1,t+.03*Math.sin(i*1.7),i*.7)))
  for(const m of [D,O]){m.computeBoundingSphere();m.frustumCulled=true}
  return {meshes:out,udon:[D,O],sort,dispose:()=>out.forEach(m=>m.dispose()),kegs:list.length,chairs:count}
}
