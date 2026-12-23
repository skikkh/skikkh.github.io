// X05 いのち動的平衡館 展示室の立体。寸法の根拠は 調査/返却/統合.md。
import {FL,CX,CZ,R,PLINTH,DESK,doorA,doorB,sleeveA,drape,drapeEast,lowMain,lowEntry,lowExit,bankFoot,bankCrest,bankBack,deskFront,deskBack,screenLine,boxes,shell,within,toLine,curve,evenly} from './hall-x05-plan.js'
import {KIND as K,solid,normals,shift} from './hall-x05-shape.js'
import {slotArea,HEAD} from './hall-x05-skin.js'
const TAU=Math.PI*2
const plaster=[.062,.062,.07],desk=[.74,.74,.76],dark=[.02,.02,.024],black=[.012,.012,.014],cloth=[.03,.03,.034],cable=[.055,.055,.06],steel=[.2,.2,.22],earth=[.17,.17,.185],lamp=[1,1.02,.86]
// 青い膜の縁(実写2方向の三角測量)。内側から見える面で、外側の膜より約1.2m下にある。
export const seaHigh=[[-76.62,8.35,121.95],[-76.05,7.4,120.8],[-75.3,6.75,120.38],[-74,5.92,120.05],[-72.5,4.7,119.68],[-71.2,3.95,119.28],[-70,3.4,118.99],[-69.3,3.2,118.87]]
export const seaLow=[[-76.5,8.35,123.32],[-76.33,7.19,123.42],[-75.2,5.6,122.62],[-74.27,4.24,121.81],[-73.27,2.92,121.04],[-72.39,2.1,120.48],[-71.4,1.62,119.95],[-69.3,1.42,118.87]]
const pick=(q,t)=>{const f=t*(q.length-1),i=Math.min(q.length-2,Math.floor(f)),u=f-i;return q[i].map((v,k)=>v+(q[i+1][k]-v)*u)}
export function seaPoint(s,t,hi=curve(seaHigh,.25),lo=curve(seaLow,.25)){
 // 戸に近い方は、北へ張り出す南側の屋根の縁をくぐるため、上の縁寄りを深く引き下げる
 const a=pick(hi,s),b=pick(lo,s),k=.22*Math.sin(Math.PI*s)*4*t*(1-t)+.87*Math.exp(-(((s-.785)/.13)**2))*5*t*Math.exp(1-5*t)*Math.min(1,(1-t)*5)
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-k,a[2]+(b[2]-a[2])*t]
}
export function buildRoom(skin,mobile){
 const s=solid()
 // 天井の高さ。膜の切れ目では、館の中心へ少しずつ寄せて読む。
 const roof=(x,z)=>{const u=CX-x,v=CZ-z,l=Math.hypot(u,v)||1;for(const k of [0,.3,.6,.95,1.4]){const y=skin.ceiling(x+u/l*k,z+v/l*k);if(y!==undefined)return y}return 4.2}
 // 1. 床。uv.yは足元灯までの距離(壁の裏は負)。クラスラ側の光はシェーダーが円で求める。
 const visitors=[...[...lowEntry].reverse(),...lowMain,...lowExit,...[...bankFoot].reverse()]
 const lines=[lowMain,lowEntry,lowExit,bankFoot].map(q=>curve(q,.35))
 const glow=(x,z)=>{const d=Math.min(...lines.map(q=>toLine(x,z,q)));return within(visitors,x,z)?d:-d}
 const cell=mobile?.55:.4,index=new Map(),put=(i,k)=>{const key=i+','+k;if(!index.has(key)){const x=-102.6+i*cell,z=110.4+k*cell;index.set(key,s.put([x,FL,z],[0,1,0],[.09,.09,.1],K.floor,glow(x,z)))}return index.get(key)}
 for(let i=0;i<41/cell;i++)for(let k=0;k<27/cell;k++){
  const x=-102.6+i*cell,z=110.4+k*cell
  if(![[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>within(shell,x+a*cell,z+b*cell)))continue
  if(Math.hypot(x+cell/2-CX,z+cell/2-CZ)<R.plinth-.7)continue
  const a=put(i,k),b=put(i+1,k),c=put(i,k+1),d=put(i+1,k+1);s.index.push(a,c,b,b,c,d)
 }
 for(const q of [doorA,doorB]){ // 戸口の床は敷居の線まで
  const [a,b]=q,u=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...u),n=[-u[1]/l,u[0]/l],f=q===doorA?1:-1
  const pts=[a,b,[b[0]+n[0]*f*.75,b[1]+n[1]*f*.75],[a[0]+n[0]*f*.75,a[1]+n[1]*f*.75]]
  s.face(pts.map(p=>[p[0],FL+.004,p[1]]),[.09,.09,.1],K.floor,pts.map(p=>Math.max(.4,Math.abs(glow(p[0],p[1])))),[0,1,0])
 }
 // 2. 低い壁。前面・天端・背面と、足元の凹みに入った連続の光。
 function low(line,side,height,thick=.13,light=true){
  const q=curve(line,.3),n=normals(q,side),len=[0];for(let i=1;i<q.length;i++)len.push(len[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
  const h=q.map((p,i)=>height(len[i],i/(q.length-1))),y0=light?.075:0
  s.sheet([q.map(p=>[p[0],FL+y0,p[1]]),q.map((p,i)=>[p[0],FL+h[i],p[1]])],plaster,K.wall,(a,b,p)=>p[1]-FL)
  const back=shift(q,n,-thick)
  s.sheet([q.map((p,i)=>[p[0],FL+h[i],p[1]]),back.map((p,i)=>[p[0],FL+h[i],p[1]])],plaster.map(v=>v*1.1),K.wall,2)
  s.sheet([back.map((p,i)=>[p[0],FL+h[i],p[1]]),back.map(p=>[p[0],FL,p[1]])],dark,K.matte)
  for(const i of [0,q.length-1])s.face([[q[i][0],FL,q[i][1]],[q[i][0],FL+h[i],q[i][1]],[back[i][0],FL+h[i],back[i][1]],[back[i][0],FL,back[i][1]]],plaster,K.wall,[0,h[i],h[i],0])
  if(light){
   const inset=shift(q,n,-.045)
   s.sheet([inset.map(p=>[p[0],FL+.004,p[1]]),inset.map(p=>[p[0],FL+.07,p[1]])],lamp,K.glow,1)
   s.sheet([inset.map(p=>[p[0],FL+.0751,p[1]]),q.map(p=>[p[0],FL+.0751,p[1]])],black,K.matte)
  }
  return {q,n,h}
 }
 const wave=(a,b,c)=>t=>a+b*Math.sin(t*.42+c)+.045*Math.sin(t*1.07+c*2.1)
 low(lowMain,1,wave(1.3,.075,.7));low(lowEntry,-1,wave(1.27,.03,.2),.15);low(lowExit,1,wave(1.3,.05,1.9))
 // 3. 奥にもう一段の壁と、その間の暗い盛土。上は幕が天井まで。
 {
  const q=curve(lowMain.slice(2),.6),n=normals(q,1),b=shift(q,n,-1.02),top=q.map((_,i)=>2.18+.08*Math.sin(i*.31+1.2)+.04*Math.sin(i*.73))
  s.sheet([b.map(p=>[p[0],FL+.9,p[1]]),b.map((p,i)=>[p[0],FL+top[i],p[1]])],plaster.map(v=>v*.72),K.wall,(a,c,p)=>p[1]-FL)
  s.sheet([b.map((p,i)=>[p[0],FL+top[i],p[1]]),shift(b,n,-.3).map((p,i)=>[p[0],FL+top[i],p[1]])],dark,K.matte)
  s.sheet([shift(q,n,-.12).map(p=>[p[0],FL+1.02,p[1]]),b.map(p=>[p[0],FL+1.12,p[1]])],dark,K.matte)
  for(const i of [Math.round(q.length*.045),Math.round(q.length*.21),Math.round(q.length*.42),Math.round(q.length*.63),Math.round(q.length*.83)]){ // 壁の上の黒い小型スピーカー
   const p=b[i],a=Math.atan2(n[i][1],n[i][0])-Math.PI/2
   s.box([p[0]+n[i][0]*.1,FL+1.72,p[1]+n[i][1]*.1],[.3,.34,.24],a,black,K.metal)
  }
 }
 { // 入口の右奥の高い壁と、裏へ抜ける黒い口
  const wall=[[-84.55,113.32],[-82,112.98],[-79,112.88],[-76,112.78],[-73,112.85],[-70.7,113.35],[-69.2,114.25],[-68.75,115.7]],piece=[[-86.2,113.86],[-85.35,113.56]]
  const q=curve(wall,.5),b=shift(q,normals(q,1),-.14)
  for(const l of [q,piece])s.sheet([l.map(p=>[p[0],FL,p[1]]),l.map(p=>[p[0],FL+2.36,p[1]])],plaster.map(v=>v*.85),K.wall,(a,c,p)=>p[1]-FL)
  s.sheet([q.map(p=>[p[0],FL+2.36,p[1]]),b.map(p=>[p[0],FL+2.36,p[1]])],dark,K.matte)
  s.face([[-85.35,FL,113.36],[-84.55,FL,113.12],[-84.55,FL+2.36,113.12],[-85.35,FL+2.36,113.36]],black,K.matte)
  s.face([[-85.35,FL+2.05,113.56],[-84.55,FL+2.05,113.32],[-84.55,FL+2.36,113.32],[-85.35,FL+2.36,113.56]],plaster.map(v=>v*.85),K.wall,[2.05,2.05,2.36,2.36])
 }
 // 4. 外壁の内側の幕。uv.yは線に沿った長さ(ひだの位相)。
 for(const [line,side] of [[drape,1],[drapeEast,1]]){
  const q=curve(line,.45),len=[0];for(let i=1;i<q.length;i++)len.push(len[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
  const top=q.map(p=>[p[0],Math.max(FL+2,roof(p[0],p[1])-.03),p[1]]),inner=shift(q,normals(q,1),.5)
  s.sheet([q.map(p=>[p[0],FL,p[1]]),top],cloth,K.drape,(a,b)=>len[Math.round(b*(q.length-1))])
  s.sheet([top,inner.map((p,i)=>[p[0],Math.max(FL+2,roof(p[0],p[1])-.17),p[1]])],[.02,.02,.024],K.cloth)
 }
 // 5. 屋根膜の内面。外側の面を写して下へ少しずらす。
 {
  const at=new Map(),key=p=>p.map(v=>Math.round(v*50)).join()
  for(const f of skin.roof){
   const [a,b,c]=f,n=s.unit((b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),g=n[1]>0?-1:1
   for(const p of f){const k=key(p),o=at.get(k)||[0,0,0];at.set(k,[o[0]+n[0]*g,o[1]+n[1]*g,o[2]+n[2]*g])}
  }
  const id=new Map()
  for(const f of skin.roof)s.index.push(...f.map(p=>{
   const k=key(p);if(!id.has(k)){const n=s.unit(...at.get(k));id.set(k,s.put([p[0]+n[0]*.09,p[1]+n[1]*.09,p[2]+n[2]*.09],n,[.2,.205,.225],K.roof))}
   return id.get(k)
  }))
 }
 // 6. 天井のケーブル。長手に約1.5m間隔の太い材、直交する細い2本組はリボン側で描く。
 const wires=[],along=[-.852,.524],across=[.524,.852]
 const room=[...drape,...drapeEast],hang=(x,z)=>within(room,x,z)&&!within(slotArea,x,z)
 const span=(o,d,step,each)=>{let run=[];for(let t=-24;t<=24;t+=step){const x=o[0]+d[0]*t,z=o[1]+d[1]*t,y=hang(x,z)?skin.ceiling(x,z):undefined;if(y===undefined){if(run.length>2)each(run);run=[]}else run.push([x,y,z])}if(run.length>2)each(run)}
 const lights=[],even=run=>{let q=run;for(let k=0;k<3;k++)q=q.map((p,i)=>i&&i<q.length-1?[p[0],(q[i-1][1]+2*p[1]+q[i+1][1])/4,p[2]]:p);return q.map((p,i)=>[p[0],Math.min(p[1],run[i][1]),p[2]])}
 for(let k=-9;k<=9;k++)span([-84+across[0]*k*1.5,123.6+across[1]*k*1.5],along,mobile?1.1:.75,raw=>{
  const run=even(raw)
  s.tube(run.map(p=>[p[0],p[1]-.2,p[2]]),.034,mobile?4:6,cable,K.metal)
  let acc=0;const gap=mobile?.62:.31,turn=Math.atan2(along[1],along[0])
  for(let i=1;i<run.length;i++){ // 膜を留める金物が数珠のように並ぶ
   const a=run[i-1],b=run[i],l=Math.hypot(b[0]-a[0],b[2]-a[2])
   for(;acc<l;acc+=gap){const t=acc/l;s.box([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.165,a[2]+(b[2]-a[2])*t],[.085,.1,.06],turn,cable,K.metal)}
   acc-=l
  }
  if(k%3===0)for(const f of [.3,.72]){const p=run[Math.round(f*(run.length-1))];lights.push([p[0],p[1]-.23,p[2]])}
 })
 for(let k=-13;k<=13;k++)for(const o of [-.06,.06])span([-84+along[0]*(k*1.58+o),123.6+along[1]*(k*1.58+o)],across,1.4,run=>{for(let i=1;i<run.length;i++)wires.push([run[i-1].map((v,m)=>m===1?v-.14:v),run[i].map((v,m)=>m===1?v-.14:v),.006,.05])})
 for(const p of lights){ // 吊った小型の投光器
  s.box([p[0],p[1]-.05,p[2]],[.03,.12,.03],.4,black,K.metal);s.lathe([p[0],p[1]-.34,p[2]],[[.001,0],[.075,0],[.085,.17],[.05,.23],[.001,.23]],10,black,K.metal)
 }
 // 7. クラスラの縁石・手すり・台座。縁石の下から外の床へ白い光が漏れる。
 const c=[CX,FL,CZ],sides=mobile?72:128
 s.lathe(c,[[R.kerb-.05,.004],[R.kerb-.05,.06]],sides,lamp,K.glow)
 s.lathe(c,[[R.kerb-.05,.0605],[R.kerb,.0605],[R.kerb,.15]],sides,black,K.metal)
 s.lathe(c,[[R.kerb,.15],[R.kerb-.24,.15],[R.kerb-.24,.1],[R.plinth-.02,.1]],sides,[.085,.085,.095],K.metal)
 s.lathe(c,[[R.plinth-.02,.1],[R.plinth-.02,PLINTH-.06],[R.plinth+.03,PLINTH-.06],[R.plinth+.03,PLINTH]],sides,black,K.matte)
 s.lathe(c,[[R.plinth+.03,PLINTH],[2.5,PLINTH],[.001,PLINTH]],sides,[.33,.33,.36],K.plinth)
 const rail=(points,y,side)=>{ // 平鋼の上桟と、約1.7mごとの支柱
  s.sheet([points.map((p,i)=>[p[0]-.028*p[2],y,p[1]-.028*p[3]]),points.map(p=>[p[0]+.028*p[2],y,p[1]+.028*p[3]])],steel,K.metal)
  s.sheet([points.map(p=>[p[0]+.028*p[2]*side,y,p[1]+.028*p[3]*side]),points.map(p=>[p[0]+.028*p[2]*side,y-.014,p[1]+.028*p[3]*side])],steel,K.metal)
  s.sheet([points.map(p=>[p[0]-.028*p[2],y-.014,p[1]-.028*p[3]]),points.map(p=>[p[0]+.028*p[2],y-.014,p[1]+.028*p[3]])],black,K.metal)
 }
 rail(Array.from({length:sides+1},(_,i)=>{const t=i/sides*TAU;return [CX+Math.cos(t)*R.rail,CZ+Math.sin(t)*R.rail,Math.cos(t),Math.sin(t)]}),FL+.47,1)
 for(let i=0;i<23;i++){const t=(i+.35)/23*TAU;s.box([CX+Math.cos(t)*R.rail,FL+.305,CZ+Math.sin(t)*R.rail],[.012,.31,.05],t+Math.PI/2,black,K.metal)}
 // 全方位スピーカー6台(±30・±90・±150度)と、縁の深度センサー12台
 for(let i=0;i<6;i++){
  const t=(i+.5)/6*TAU+.42,p=[CX+Math.cos(t)*5.62,FL+.1,CZ+Math.sin(t)*5.62]
  s.lathe(p,[[.215,0],[.215,.03],[.17,.05],[.155,.27],[.001,.27]],mobile?14:22,black,K.metal)
  s.lathe(p,[[.1,.27],[.02,.38]],12,steel,K.metal)
  for(let j=0;j<4;j++){const a=j*TAU/4+.4;s.box([p[0]+Math.cos(a)*.135,p[1]+.33,p[2]+Math.sin(a)*.135],[.022,.14,.022],a,black,K.metal)}
  s.lathe(p,[[.001,.395],[.17,.395],[.178,.41],[.178,.5],[.165,.515],[.001,.515]],mobile?14:22,black,K.metal)
 }
 for(let i=0;i<12;i++){
  const t=(i+.2)/12*TAU,p=[CX+Math.cos(t)*4.9,FL+PLINTH,CZ+Math.sin(t)*4.9]
  s.box([p[0],p[1]+.1,p[2]],[.03,.2,.03],t,black,K.metal);s.box([p[0],p[1]+.215,p[2]],[.04,.04,.125],t,steel,K.metal);s.box([p[0],p[1]+.01,p[2]],[.09,.02,.09],t,black,K.metal)
 }
 // 8. 盛土。足元の縁石と光、手すり、荒いモルタルの斜面。
 {
  const parts=mobile?3:5,f=evenly(bankFoot,parts),t=evenly(bankCrest,parts),b=evenly(bankBack,parts),n=normals(f,-1)
  const inner=shift(f,n,-.16),ease=v=>v*v*(3-2*v)
  const rows=[inner.map(p=>[p[0],FL+.12,p[1]])]
  for(const u of [.14,.3,.48,.66,.84,1])rows.push(inner.map((p,i)=>[p[0]+(t[i][0]-p[0])*u,FL+.12+(t[i][2]-.12)*(.45*u+.55*ease(u))*(1+.05*Math.sin(i*.9+u*7)*(1-u)),p[1]+(t[i][1]-p[1])*u]))
  for(const u of [.5,1])rows.push(t.map((p,i)=>[p[0]+(b[i][0]-p[0])*u,FL+p[2]+(b[i][2]-p[2])*u,p[1]+(b[i][1]-p[1])*u]))
  s.sheet(rows,earth,K.bank)
  s.sheet([f.map(p=>[p[0],FL+.07,p[1]]),f.map(p=>[p[0],FL+.15,p[1]]),inner.map(p=>[p[0],FL+.15,p[1]]),inner.map(p=>[p[0],FL+.1,p[1]])],black,K.metal)
  const slit=shift(f,n,-.045);s.sheet([slit.map(p=>[p[0],FL+.004,p[1]]),slit.map(p=>[p[0],FL+.07,p[1]])],lamp,K.glow,1)
  const r=curve(bankFoot.map(p=>[...p]),.22),m=normals(r,-1),line=shift(r,m,-.1)
  rail(line.map((p,i)=>[p[0],p[1],m[i][0],m[i][1]]),FL+.47,1)
  let next=.5,run=0;for(let i=1;i<line.length;i++){run+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(run>next){next+=1.7;s.box([line[i][0],FL+.31,line[i][1]],[.05,.31,.012],Math.atan2(m[i][1],m[i][0])+Math.PI/2,black,K.metal)}}
 }
 // 9. 入り江まわり。戸Aの脇の壁(膜の青で明るく見える面)と、膜の縁から天井裏まで張る黒い布
 {
  const [p,q]=[doorA[1],sleeveA[1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*.04,(q[0]-p[0])/l*.04],on=(a,y)=>[a[0]+n[0],y,a[1]+n[1]],veil=[.02,.024,.04]
  s.face([on(p,FL),on(q,FL),on(q,4.15),on(p,4.15)],[.36,.42,.5],K.wall,[1,1,1,1]);s.face([on(p,4.15),on(q,4.15),on(q,5.3),on(p,5.55)],veil,K.cloth)
  const hi=curve(seaHigh,.3),lo=curve(seaLow,.3),N=36,line=q=>Array.from({length:N+1},(_,i)=>pick(q,i/N))
  // 天井側の留めの線は、入り江の輪郭より0.35m以上外側の天井の下に置く
  const north=line(curve([[-77.1,121.6],[-76.6,120.75],[-75.9,120.2],[-75,119.95],[-74.2,119.7],[-73.4,119.25],[-72.4,118.75],[-71.5,118.3],[-70.95,117.95],[-70.5,118],[-69.3,118.8]],.3)),south=line(curve([[-77,123.9],[-75.9,124],[-74.9,123.35],[-74,122.95],[-73.3,122.3],[-72.4,121.6],[-71.4,121.05],[-70.4,120.75],[-69.7,120.65],[-69.2,120.3]],.3)),west=[north[0],[-77.45,122.6],south[0]]
  const tie=q=>q.map(a=>[a[0],roof(a[0],a[1])-.06,a[1]])
  s.sheet([line(hi),tie(north)],veil,K.cloth);s.sheet([line(lo),tie(south)],veil,K.cloth)
  s.sheet([[hi[0],hi[0].map((v,i)=>(v+lo[0][i])/2),lo[0]],tie(west)],veil,K.cloth)
  const hem=line(lo).slice(12);s.sheet([hem,hem.map(a=>[a[0],FL+.3,a[2]])],veil,K.cloth)
  const mouth=[[-69.32,118.92,4.7],[-70.24,120.22,4.3],[-70.1,120.78,4.2]];s.sheet([mouth.map(a=>[a[0],FL,a[1]]),mouth.map(a=>[a[0],a[2],a[1]])],veil,K.cloth)
  // 両方の戸の上。外は元の外壁、内は黒い布で天井まで閉じる。
  for(const d of [doorA,doorB]){
   const u=[d[1][0]-d[0][0],d[1][1]-d[0][1]],m=Math.hypot(...u)/.07,k=[u[1]/m,-u[0]/m],row=[-.08,.25,.5,.75,1.08].map(t=>[d[0][0]+u[0]*t-k[0],d[0][1]+u[1]*t-k[1]])
   s.sheet([row.map(a=>[a[0],HEAD-.05,a[1]]),row.map(a=>[a[0],Math.max(4.2,skin.ceiling(a[0],a[1],4.3))+.02,a[1]])],[.02,.02,.024],K.cloth)
  }
  s.tube(line(hi),.13,mobile?7:10,[.02,.03,.05],K.hem);s.tube(line(lo).slice(0,-3),.15,mobile?7:10,[.02,.03,.05],K.hem)
 }
 // 10. 触覚体験の台
 {
  const f=evenly(deskFront,mobile?4:7),b=evenly(deskBack,mobile?4:7),y=FL+DESK,o=[f,b].map(q=>q.map(p=>[p[0],p[1]]))
  s.sheet([o[0].map(p=>[p[0],FL+.02,p[1]]),o[0].map(p=>[p[0],y,p[1]])],desk,K.wall,(a,c,p)=>p[1]-FL)
  s.sheet([o[1].map(p=>[p[0],FL+.02,p[1]]),o[1].map(p=>[p[0],y-.12,p[1]])],[.08,.08,.09],K.matte)
  for(const i of [0,f.length-1])s.face([[f[i][0],FL+.02,f[i][1]],[b[i][0],FL+.02,b[i][1]],[b[i][0],y-.12,b[i][1]],[f[i][0],y,f[i][1]]],[.07,.07,.08],K.wall,[0,0,1,1])
  const lip=f.map((p,i)=>[p[0]+(b[i][0]-p[0])*.16,p[1]+(b[i][1]-p[1])*.16])
  s.sheet([o[0].map(p=>[p[0],y,p[1]]),lip.map(p=>[p[0],y,p[1]])],[.15,.15,.165],K.metal)
  s.sheet([lip.map(p=>[p[0],y,p[1]]),lip.map(p=>[p[0],y-.12,p[1]])],[.05,.05,.055],K.matte)
  s.sheet([lip.map(p=>[p[0],y-.12,p[1]]),o[1].map(p=>[p[0],y-.12,p[1]])],[.045,.045,.05],K.metal)
 }
 // 11. 解説スクリーンの厚みと、手前の投影機の箱
 {
  const q=curve(screenLine,.3),n=normals(q,1).map(v=>[-v[0],-v[1]]),h=screenEdge(q),b=shift(q,n,-.15)
  s.sheet([b.map((p,i)=>[p[0],h[i][0],p[1]]),b.map((p,i)=>[p[0],h[i][1],p[1]])],black,K.matte)
  for(const e of [0,1])s.sheet([q.map((p,i)=>[p[0],h[i][e],p[1]]),b.map((p,i)=>[p[0],h[i][e],p[1]])],[.42,.42,.43],K.matte)
  for(const i of [0,q.length-1])s.face([[q[i][0],h[i][0],q[i][1]],[q[i][0],h[i][1],q[i][1]],[b[i][0],h[i][1],b[i][1]],[b[i][0],h[i][0],b[i][1]]],[.5,.5,.51],K.matte)
  for(const [x,z,a] of boxes){
   s.box([x,FL+.55,z],[.56,1.1,.5],a,black,K.matte);s.box([x+.06,FL+1.13,z-.02],[.36,.07,.3],a,[.05,.05,.055],K.metal);s.box([x+.06,FL+1.2,z-.1],[.15,.1,.09],a,[.3,.3,.32],K.metal,-.35)
  }
 }
 // 12. 戸口の黒い枠
 for(const [q,y] of [[doorA,.5],[doorB,.47]]){
  const a=Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]),l=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]);for(const [p,o] of [[q[0],q[1]],[q[1],q[0]]])s.box([p[0]+(p[0]-o[0])/l*.05,(y+HEAD)/2,p[1]+(p[1]-o[1])/l*.05],[.17,HEAD-y+.02,.18],a,black,K.metal)
  s.box([(q[0][0]+q[1][0])/2,HEAD-.03,(q[0][1]+q[1][1])/2],[l,.07,.2],a,black,K.metal)
 }
 return {solid:s,wires,roof}
}
// 解説スクリーンの上下の縁。盛土に沿って東(右)ほど高い。
export function screenEdge(q){
 return q.map((p,i)=>{const t=i/(q.length-1),low=FL+1.17+.5*t*t*(1.25-.25*t)+.03*Math.sin(t*5);return [low,low+2.02]})
}
