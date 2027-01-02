// 東ゲート西棟（E41、建築物0-11）の団体休憩所側（北西）の面と、その前の白いテント3張り・金網の門・手洗い台・冷風機。
// 公式VR East-067 と East-068（開場前の夕方）の2地点の視線の交点で位置を求めた（調査/資料/道具/西棟裏を測る.mjs）。壁の引込み0.49mと窓の角は2地点で0.03m以内、軒の上端4.41m・下端2.96mは南西の面の実測とそろう。
// テントは開場前の状態で、会期中も同じ数だったかは確かめていない。札の文字は読めないため線だけにした。北の端（u=-60m より先）の壁は写真に細部が無く、同じ仕上げを延ばした推定。
import {serviceKit,frame} from './service-kit.js'
import {rows} from './service-marks.js'
import {strip,slate} from './visitor-kit.js'
import {eastBack} from './visitor-walk.js'
import * as family from './family-centres.js'
const {place,rest,wall,tents,gate,line,dock,stand,cooler}=eastBack,{sin,PI,hypot}=Math
const wallHex=0x4c4a4d,bandHex=0x656369,edge=0x3a393d,frameHex=0xa49c93,iron=0x232427,white=0xf1f3f6
export function eastBackFront(meshes,light,mobile){
  const name='東ゲート 西棟裏',F=frame(...place),far=family.eastBack?.far||[]
  strip(meshes,[],(x,y,z)=>{if(y>5.3||y<-.1)return false;const dx=x-F.O[0],dz=z-F.O[1],u=dx*F.R[0]+dz*F.R[1],v=dx*F.F[0]+dz*F.F[1];return u>-73.6&&u<.06&&Math.abs(v)<.2})
  const w=serviceKit(meshes,light,name+' 外壁',F,{kind:5,mobile}),{skin:h}=w
  // 軒の帯。北寄りに、はしごの上がる切れ目がある。
  const ladder=[-60,-58.87],end=-73.35,soffit=2.96,top=4.41
  for(const [l,r]of [[end,ladder[0]],[ladder[1],0]]){h.panel(l,r,soffit,top,0,bandHex);h.quad(w.P(l,soffit,wall),w.P(r,soffit,wall),w.P(r,soffit,0),w.P(l,soffit,0),0x3a393d);h.box(l,r,top-.02,top+.03,-.08,.015,0x494747);h.box(l,r,soffit-.015,soffit+.025,-.03,.012,edge)}
  h.side(ladder[0],soffit,top,wall,0,bandHex);h.side(ladder[1],soffit,top,wall,0,bandHex);h.panel(...ladder,soffit-.05,top,wall,wallHex)
  // 引込んだ壁。開口を残して張る。
  const holes=[[-40.2,-38.79,2.1,2.76],[-38.62,-37.2,2.1,2.76],[dock[0],dock[1],0,2.36],[-7.75,-6.1,2,2.68],[-5.97,-4.3,2,2.68],[-2.34,-.81,.86,2.65]]
  let at=end;for(const [l,r,y,t]of holes){h.panel(at,l,0,soffit,wall,wallHex);if(y)h.panel(l,r,0,y,wall,wallHex);h.panel(l,r,t,soffit,wall,wallHex);at=r}
  h.panel(at,-.44,0,soffit,wall,wallHex)
  w.done();slate(meshes,name+' 外壁')
  const b=serviceKit(meshes,light,name,F,{kind:5,size:1024,mobile}),{skin:s,room:q,on,print,glass,P}=b
  // 窓。室内は棚の影だけが見える。
  const inside=b.cell(330,140,(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#17171a');g.addColorStop(1,'#33302f');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#5d4437';c.fillRect(30,54,86,70);c.fillStyle='#2a2c30';c.fillRect(44,40,22,84);c.fillStyle='#8b857c';c.fillRect(190,92,110,12);c.fillStyle='#4a4643';c.fillRect(206,60,46,32);c.fillStyle='#b9b2a5';c.fillRect(268,74,18,18)},.8)
  const pane=(l,r,y,t,n=2)=>{on(.8,.55);print(inside,[l,r,y,t,wall-.1],{outside:false});for(const x of [l,r-.045])s.box(x,x+.045,y,t,wall-.1,wall+.02,frameHex);for(const x of [y,t-.045])s.box(l,r,x,x+.045,wall-.1,wall+.02,frameHex);for(let i=1;i<n;i++){const x=l+(r-l)*i/n;s.box(x-.045,x+.045,y,t,wall-.08,wall+.015,frameHex)}glass(l+.04,r-.04,y+.04,t-.04,wall-.03,{film:.1,mirror:.7,tint:0x2b3034})}
  for(const [l,r,y,t]of holes)if(y>1)pane(l,r,y,t)
  // 角の窓。上は2枚の欄間、左下は開いていて暗く、右下に硝子が残る。
  pane(-2.34,-.81,1.98,2.65);q.panel(-2.3,-1.6,.9,1.94,wall-.09,0x111114);on(.75,.5);print(inside,[-1.56,-.84,.9,1.94,wall-.08],{outside:false});s.box(-2.34,-.81,.86,.93,wall-.1,wall+.03,frameHex);s.box(-2.34,-.81,1.9,1.99,wall-.1,wall+.03,frameHex);for(const u of [-2.34,-1.62,-.865])s.box(u,u+.055,.86,1.98,wall-.1,wall+.02,frameHex)
  // 搬入口。奥に白い扉の保管庫が5枚並ぶ。
  {on(.9,.22);const [l,r]=dock,z=-2.4;q.panel(l,r,0,2.36,z,0x18181b);q.slab(l,r,.006,z,wall,0x3b3b3e);q.slab(l,r,2.36,z,wall,0x121214);q.side(l,0,2.36,z,wall,0x1b1b1e);q.side(r,0,2.36,z,wall,0x1b1b1e)
  const a=l+.05,n=5,k=(r-.28-a)/n;for(let i=0;i<n;i++){q.box(a+k*i+.008,a+k*(i+1)-.008,.06,1.77,-1.75,-1.3,0xb9bcc2);q.box(a+k*i+.03,a+k*i+.05,.85,1.05,-1.3,-1.285,0x6c6e73)}q.disc(-8.63,1.13,.13,-1.285,.012,0xb8323c,20);q.box(-8.7,-8.56,1.11,1.15,-1.274,-1.27,0xe9e9ea)
  for(const u of [l-.05,r])s.box(u,u+.05,0,2.41,wall,wall+.02,0x2c2b2f);s.box(l-.05,r+.05,2.36,2.41,wall,wall+.02,0x2c2b2f)}
  // 操作盤、黒い箱、灯、縦樋、紙、容器。
  s.box(-7.32,-6.53,.05,1.47,wall,-.2,0x3a3c42);s.box(-7.34,-6.51,1.47,1.5,wall,-.18,0x2c2d31);s.box(-6.93,-6.92,.08,1.44,-.2,-.196,0x26272b);on(1.1,1.6,2);q.box(-6.895,-6.845,1.33,1.37,-.2,-.185,0xe0202a);s.box(-6.98,-6.72,.92,1.02,-.2,-.196,0xa7abb0)
  s.box(-7.62,-7.4,1.56,1.76,wall,wall+.14,0x17171a);s.box(-12.02,-11.84,1.68,1.9,wall,wall+.12,0x1a1a1d);on(.8,1.5,2);q.box(-12,-11.86,1.665,1.681,wall+.02,wall+.1,0xf3e9d6)
  for(const u of [-4.03,-7.86,-11.62,-24,-36,-48.6])s.tube([[u,2.95,wall+.08],[u,.06,wall+.08]],.045,0x2f2e32,10)
  const paper=b.cell(130,150,(c,W,H)=>{c.fillStyle='#e8e9ea';c.fillRect(0,0,W,H);rows(c,16,20,98,2,14,{t:7,color:'#4d5056'});rows(c,16,56,98,6,13,{t:3.5,color:'#8d9096'})},.8);on(.9,.4);print(paper,[-12.91,-12.65,1.29,1.58,wall+.012],{outside:false})
  s.box(-12.74,-12.08,.05,.8,-.42,.1,0x24322b);s.box(-12.76,-12.06,.8,1.16,-.44,.12,0xe4e6e6)
  // 北寄り。監視カメラ、白い機器、扉のある濃い灰色の囲い、灰色の両開き扉、軒の切れ目のはしご。
  s.box(-48.13,-47.93,2.72,2.8,wall,wall+.1,iron);s.tube([[-48.03,2.72,wall+.08],[-48.0,2.55,wall+.25]],.06,0x18181b,10);s.box(-43.4,-42.1,2.1,2.36,wall,wall+.2,0xc9ccd0)
  for(let u=-48.75;u<-36.3;u+=1.8){const r=Math.min(u+1.8,-36.3);if(u<-45&&u>-47.2)continue;s.box(u,r-.02,.03,2.07,wall+.2,wall+.23,0x34363d,{back:true})}
  s.box(-46.97,-45.75,.03,2.09,wall+.19,wall+.22,0x2b2d33,{back:true});s.panel(-46.89,-45.81,.05,2.05,wall+.225,0x3b3d45);s.box(-45.98,-45.9,.95,1.1,wall+.22,wall+.27,0xa9acb0)
  s.box(-50.7,-48.86,0,1.98,wall,wall+.04,0x55585e);s.panel(-50.64,-49.79,.02,1.94,wall+.045,0x7b7f86);s.panel(-49.77,-48.92,.02,1.94,wall+.045,0x7b7f86);for(const u of [-49.86,-49.7])s.box(u-.015,u+.015,.95,1.1,wall+.045,wall+.09,0xb9bcc0)
  for(const u of [-59.66,-59.21])s.box(u-.02,u+.02,2.2,5.1,-.3,-.26,0x3e3f44,{back:true});for(let y=2.35;y<5;y+=.3)s.tube([[-59.66,y,-.28],[-59.21,y,-.28]],.012,0x4a4b50,5)
  // テント。幕は細かいひだを付けた面で作る。
  const cloth=(A,B,y,t)=>{const L=hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(4,Math.round(L/.21)),nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L,g=i=>{const k=i/n,d=i%n?.028*sin(i*2.3)+.016*sin(i*5.1+A[0]):0;return [A[0]+(B[0]-A[0])*k+nx*d,A[1]+(B[1]-A[1])*k+nz*d]};for(let i=0;i<n;i++){const a=g(i),c=g(i+1),e=k=>[A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n],p=e(i),o=e(i+1);s.quad(P(a[0],y,a[1]),P(c[0],y,c[1]),P(o[0],t,o[1]),P(p[0],t,p[1]),white)}}
  for(const {l,r,a,d,eave,ridge,turn,bays}of tents){
    const m=turn?(l+r)/2:(a+d)/2,roof=0xf4f7fb,hang=.2,o=.03
    const E=turn?[[l,a],[l,d],[r,d],[r,a]]:[[l,d],[r,d],[r,a],[l,a]] // 軒の辺、妻の辺の順に回る
    if(turn){s.quad(P(l-o,eave,a),P(l-o,eave,d),P(m,ridge,d),P(m,ridge,a),roof);s.quad(P(r+o,eave,d),P(r+o,eave,a),P(m,ridge,a),P(m,ridge,d),roof);for(const z of [a,d])s.quad(P(l,eave,z),P(r,eave,z),P(m,ridge,z),P(m,ridge,z),0xe7eaef)}
    else{s.quad(P(l,eave,d+o),P(r,eave,d+o),P(r,ridge,m),P(l,ridge,m),roof);s.quad(P(r,eave,a-o),P(l,eave,a-o),P(l,ridge,m),P(r,ridge,m),roof);for(const u of [l,r])s.quad(P(u,eave,a),P(u,eave,d),P(u,ridge,m),P(u,ridge,m),0xe7eaef)}
    for(let i=0;i<4;i++){const A=E[i],B=E[(i+1)%4],L=hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L*o,nz=(B[0]-A[0])/L*o;cloth(A,B,.02,eave);const n=turn?1:-1;s.quad(P(A[0]+nx,eave-hang,A[1]+nz),P(B[0]+nx,eave-hang,B[1]+nz),P(B[0]+nx,eave,B[1]+nz),P(A[0]+nx,eave,A[1]+nz),0xf0f3f7)}
    for(let i=1;i<bays;i++){const k=i/bays;turn?[l-o,r+o].forEach(x=>s.tube([[x,eave,a+(d-a)*k],[m,ridge,a+(d-a)*k]],.012,0xd9dde3,4)):[d+o,a-o].forEach(z=>s.tube([[l+(r-l)*k,eave,z],[l+(r-l)*k,ridge,m]],.012,0xd9dde3,4))}
    for(const [u,z]of [[l,d],[r,d]])s.tube([[u,.0,z+.02],[u,eave,z+.02]],.022,0x9fa3a8,6)
  }
  for(const [u,z]of [[-31.35,5.1],[-13.55,2.72]])s.turned(u,z,.14,.14,.02,.3,0,0x1c1c20)
  // 金網の門。u=-38.8 の線に壁から立ち、門の先で折れて壁と平行に北へ続く。上端の腕は外へ傾く。
  const mesh=b.cell(400,400,(c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='rgba(38,39,43,.85)';c.lineWidth=1.5;c.beginPath();for(let i=-H;i<W+H;i+=9.5){c.moveTo(i,0);c.lineTo(i+H,H);c.moveTo(i,H);c.lineTo(i+H,0)}c.stroke()},1),post=(u,z,t,r=.03)=>s.tube([[u,0,z],[u,t,z]],r,iron,8)
  const net=(A,B,y,t)=>{on(.9,.35);print(mesh,[P(A[0],y,A[1]),P(B[0],y,B[1]),P(B[0],t,B[1]),P(A[0],t,A[1])],{});for(const k of [y,t])s.tube([[A[0],k,A[1]],[B[0],k,B[1]]],.02,iron,6)}
  const U=line.u,high=2.7,[p0,p1]=gate
  for(const v of gate){s.box(U-.09,U+.09,0,3.5,v-.09,v+.09,iron,{back:true})}
  const arm=(u,z,du,dz)=>s.tube([[u,high,z],[u+du,high+.3,z+dz]],.018,iron,6)
  for(const v of line.near){post(U,v,high);arm(U,v,.25,-.1)}net([U,line.near[0]],[U,line.near[1]],.06,high);net([U,line.near[1]],[U,p0-1.8],.06,high)
  for(const [p,v]of [[p0,p0-1.8],[p1,p1+1.93]]){post(U,v,3.5,.035);for(const y of [3.45,2.9])s.tube([[U,y,p],[U,y,v]],.028,iron,6);net([U,p],[U,v],.08,2.9)}
  const N=Math.round((U-line.end)/3),step=(U-line.end)/N;for(let i=0;i<=N;i++){const u=U-step*i;post(u,line.z,high);arm(u,line.z,.1,-.25);if(i)net([u+step,line.z],[u,line.z],.06,high)}net([U,p1+1.93],[U,line.z],.06,high)
  cloth([line.sheet,line.z+.04],[line.end,line.z+.04],1.32,2.55)
  // 門の案内（矢印と赤い文字の縦長の札。字は読めない）と、西端の白い布。
  on(.9,.4);print(b.cell(120,320,(c,W,H)=>{c.fillStyle='#e6e6e8';c.fillRect(0,0,W,H);c.strokeStyle='#26272b';c.lineWidth=9;c.beginPath();c.moveTo(60,96);c.lineTo(60,26);c.moveTo(38,48);c.lineTo(60,24);c.lineTo(82,48);c.stroke();rows(c,28,124,64,5,34,{t:20,color:'#a8323c'})},.9),[P(U+.04,1.47,11.58),P(U+.04,1.47,11.25),P(U+.04,2.36,11.25),P(U+.04,2.36,11.58)],{outside:false})
  // 茶色の無地の札（約0.6m角、裏側だけが見える。奥の柵の内側に2枚）、緑の札、橙の札を付けた三角の柱。
  const board=(u,z)=>{s.lathe(u,z,[[.17,0],[.17,.03],[.03,.05],[.013,.1],[.013,1.3]],0xd4d6d8,12);s.box(u-.3,u+.3,1.27,1.87,z+.015,z+.03,0xb8a08e,{back:true})}
  board(-38.3,12.4)
  const green=b.cell(150,270,(c,W,H)=>{c.fillStyle='#e9ebec';c.fillRect(0,0,W,H);c.fillStyle='#b7cf58';c.fillRect(8,8,134,82);rows(c,26,32,98,1,1,{t:28,color:'#3b4a28'});rows(c,24,112,104,6,22,{t:7,color:'#7b7f86'})},.9);on(.95,.45);print(green,[P(-16.98,.32,3.75),P(-16.22,.32,3.75),P(-16.22,1.58,3.55),P(-16.98,1.58,3.55)],{outside:false});for(const u of [-16.98,-16.22])s.tube([[u,0,3.8],[u,1.58,3.54],[u,0,3.3]],.014,0x2a2b2f,5)
  const cone=(u,z)=>{s.lathe(u,z,[[.2,0],[.2,.05],[.13,.06],[.115,.24]],0x2f7fc0,14);s.lathe(u,z,[[.115,.24],[.085,.46]],0xe9ecee,14);s.lathe(u,z,[[.085,.46],[.06,.62]],0x2f7fc0,14);s.lathe(u,z,[[.06,.62],[.03,.78],[.012,.8],[.012,1.2]],0xe9ecee,12);s.box(u-.15,u+.15,1.18,1.5,z-.01,z+.01,0xc96a3c,{back:true})}
  cone(-18.6,5.95);cone(-36.75,9.32)
  // 休憩所の柵ぎわの木の手洗い台と、卓の間の冷風機。
  b.aim(frame(...rest));board(-3.22,-4.1);board(-17.74,-4.32)
  {const [l,r,a,d]=stand,wood=0x6b4030;s.box(l,r,.74,.88,a,d,wood,{back:true});for(const u of [l,r-.1])s.box(u,u+.1,0,.74,a+.02,d-.02,0x5d382b,{back:true});s.box(l+.1,r-.1,.5,.72,a+.05,a+.08,0x5d382b,{back:true});for(const t of [.2,.51,.82]){const u=l+(r-l)*t,z=(a+d)/2;s.turned(u,z,.035,.035,.88,1.02,0,0xeceff1);s.tube([[u,1.02,z],[u,1.1,z],[u,1.1,z+.09]],.012,0xdfe2e4,6)}}
  {const [l,r,a,d]=cooler,u=(l+r)/2,z=(a+d)/2;s.box(l,r,.09,1.02,a,d,0xe4e6e8,{back:true});s.box(l+.02,r-.02,1.02,1.08,a+.02,d-.02,0x2b2c30,{back:true});for(const [i,j]of [[l+.06,a+.06],[r-.06,a+.06],[l+.06,d-.06],[r-.06,d-.06]])s.turned(i,j,.04,.04,0,.09,0,0x222327);s.box(l+.06,r-.06,.18,.62,d,d+.006,0x8d9094)
  s.tube([[u-.12,1.08,z],[u-.12,1.25,z],[u-.02,1.58,z]],.075,0xe0dfda,12);s.tube([[u+.12,1.08,z],[u+.13,1.3,z],[u+.27,1.44,z],[u+.44,1.38,z],[u+.5,1.2,z]],.09,0xcfc3b2,12)}
  b.done()
  const own=meshes[meshes.length-1];for(const m of far)m.visible=false
  own.geometry.addEventListener('dispose',restoreFar(far))
}

// 遠景を戻す処理には、近景の組立に使った配列を保持させない。
function restoreFar(far){return ()=>{for(const m of far)m.visible=true}}
