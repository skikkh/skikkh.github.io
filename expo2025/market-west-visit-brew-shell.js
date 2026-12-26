// 隣棟の外側。既存の躯体から塞いだ面だけを外し、2階の外廊下・軒天・手すり・窓と戸・看板と、1階の店先の奥行きを作る。
// 外階段、1階の庇、北面、屋外の日傘と卓は触らない。
import * as T from './lib/three.module.min.js'
import {world,F1,F2} from './market-west-visit-plan.js'
import {FD,TOP,PITCH,MID,BAND,flight,walk,walkFloor,slope,doors,cafeDoor,shutDoors,porch,udon} from './market-west-visit-brew-plan.js'
import {names,drop,fromWorld,fromLocal,sash,leafDoor} from './market-west-visit-deck.js'
import {K} from './market-west-visit-kit.js'
const RAILS=0xaab2b7,DARK=0x35363c,FRAME=0x77767a,BRONZE=0x8f8078,ROOF=11.33
const near=(a,b,e=.04)=>Math.abs(a-b)<e
// 躯体の前面と側面。[面の軸, 位置, もう一方の軸の下限・上限]。
const planes=[[2,-16.23,-9.6,8.46],[2,-21.43,-18.66,-9.54],[2,-10.775,8.4,26.3],[0,8.43,-16.26,-10.72],[0,-9.565,-21.46,-16.2],[0,26.285,-10.8,-5.38]]
export function openBrew(meshes){
  const block=meshes.find(m=>m.userData?.label===names.block),baked=meshes.find(m=>m.name===names.baked),out={},keep=[]
  out.block=drop(block,fromWorld,(a,b)=>planes.some(([k,v,l,h],i)=>{const o=2-k;return near(a[k],v)&&near(b[k],v)&&a[o]>l&&b[o]<h&&(b[1]>4.65||i>1)}))
  // 2階の平らな窓・柱・手すりの絵を外す。1階の絵は同じ画像のまま、明るさの違う材質へ移す。
  // C棟の1階（s 8.45〜26.4）は店内を実体で作るため、絵を残さない。
  const uv=baked?.geometry.attributes.uv,p=baked?.geometry.attributes.position
  if(p)for(let j=0;j<p.count;j+=3){const q=[0,1,2].map(k=>fromLocal(p.getX(j+k),p.getY(j+k),p.getZ(j+k)));if(q.every(v=>v[0]>-18.7&&v[0]<8.45&&v[1]<3.4)&&(q[0][1]!==q[1][1]||q[0][1]!==q[2][1]))keep.push(...q.map((v,k)=>[...world(...v),uv.getX(j+k),uv.getY(j+k)]))}
  // 折返しの手すりの絵は、壁から18cm外に描かれている。
  out.baked=drop(baked,fromLocal,(a,b)=>a[0]>-18.75&&(a[1]>5.3&&b[0]<26.6||b[1]<3.4&&b[0]<26.4))
  const g=new T.BufferGeometry(),flat=keep.flatMap(v=>v.slice(0,3))
  g.setAttribute('position',new T.Float32BufferAttribute(flat,3));g.setAttribute('uv',new T.Float32BufferAttribute(keep.flatMap(v=>v.slice(3)),2));g.computeVertexNormals();g.computeBoundingSphere()
  return {counts:out,front:g,tex:baked?.material.uniforms?.tex?.value??null}
}
export function brewShell(ext,room,glass,p,A,Z,U,mobile){
  // 上の箱、2階の床の小口。外から見て左→右。
  const faces=[[[-18.64,-21.43],[-9.58,-21.43]],[[-9.565,-21.43],[-9.565,-16.23]],[[-9.58,-16.23],[8.42,-16.23]],[[8.43,-16.23],[8.43,-10.77]],[[8.42,-10.77],[26.3,-10.77]],[[26.29,-10.77],[26.29,-5.42]]]
  faces.forEach(([a,b],i)=>{
    ext.folded(a,b,TOP-.02,ROOF);ext.wall(a,b,TOP-.05,TOP+.03,.05,0x2f3036)
    // 階段の上端は、床の小口を段の高さで止める。側面と C棟の前面は、下の壁も合わせて作り直す。
    ext.folded(a,b,i===0||i===2?4.55:i>3?udon.top+.05:-.02,FD-.03);if(i!==5&&i!==3)ext.wall(a,b,FD-.05,FD+.035,.15,DARK)
  })
  for(const [a,b] of [[-16.23,flight.t0-.02],[flight.t1+.02,-10.77]])ext.wall([8.4,a],[8.4,b],FD-.05,FD+.035,.15,DARK)
  ext.wall([26.27,-10.77],[26.27,slope.t0],FD-.05,FD+.035,.15,DARK)
  // 床と軒天。東の区間は既存デッキの高さまでゆるく上がる。
  const deck=walk.map(q=>[...q]);deck[0][1]=slope.t0;deck[13]=[23.5,slope.t0];deck[14]=[26.3,slope.t0]
  room.poly(deck.filter((q,i)=>i!==0),FD,0xcdbda7,K.deck);const L=23.5,R=26.32,q=(s,t)=>[s,walkFloor(s,t),t]
  room.quad(q(L,slope.t0),q(R,slope.t0),q(R,slope.t1),q(L,slope.t1),0xcdbda7,K.deck);room.quad(q(L,slope.t1),q(R,slope.t1),q(R,-2.38),q(L,-2.38),0xcdbda7,K.deck)
  ext.quad([R-.03,FD-.05,slope.t0],[R-.03,FD-.05,-5.42],[R-.03,F2+.03,-5.42],[R-.03,FD+.03,slope.t0],DARK)
  room.poly(walk,TOP,0xd9d7d4,0,0,-1)
  // 軒天の小さな丸い灯り。D棟で見えた2灯の間隔を、同じ仕上げの棟へ当てる。
  for(const [s,t] of [[6.6,-14.65],[2.5,-14.65],[-1.6,-14.65],[-5.7,-14.65],[6.3,-9.4],[-11,-15],[-11,-19.8],[-15.1,-19.8],[10.7,-9.35],[14.8,-9.35],[18.9,-9.35],[23,-9.35],[24.9,-5.4]]){room.cyl(s,t,TOP-.012,TOP-.002,.075,.075,0xf2f0ec,0,0,10,2);room.cyl(s,t,TOP-.016,TOP-.011,.05,.05,0xfff4df,K.glow,1.25,10,2)}
  for(const [s,t] of porch)ext.box(s,t,FD-.02,TOP,.34,.34,0xaeb6bc)
  // 縦格子の手すり。床の勾配に沿う。
  const run=(a,b)=>{
    const m=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.max(1,Math.round(m/(mobile?.18:.125))),at=u=>[a[0]+(b[0]-a[0])*u/m,a[1]+(b[1]-a[1])*u/m]
    const cut=a[0]===b[0]&&a[0]>26?[0,...[slope.t0,slope.t1].map(t=>t-a[1]).filter(u=>u>0&&u<m),m]:[0,m]
    for(let i=1;i<cut.length;i++)for(const [lo,hi,w] of [[1.055,1.1,.05],[.085,.12,.032]]){const x=at(cut[i-1]),y=at(cut[i]),f=walkFloor(...x),g=walkFloor(...y),o=[Math.sin(r)*w/2,Math.cos(r)*w/2]
      const e=(p,k,h)=>[p[0]+o[0]*k,h,p[1]-o[1]*k];for(const [k,j] of [[1,-1],[-1,1]])ext.quad(e(x,k,f+lo),e(y,k,g+lo),e(y,k,g+hi),e(x,k,f+hi),RAILS);ext.quad(e(x,1,f+hi),e(y,1,g+hi),e(y,-1,g+hi),e(x,-1,f+hi),RAILS)}
    for(let i=0;i<=n;i++){const c=at(m*i/n),f=walkFloor(...c),post=i%14===0||i===n;ext.box(c[0],c[1],f+(post?0:.1),f+1.06,post?.045:.012,post?.045:.034,RAILS,0,0,r,post&&!mobile?15:5)}
  }
  const S=8.24,E=-9.81,N=26.07
  run([-18.03,-21.2],[E-.18,-21.2]);run([E,-21.03],[E,-16.17]);run([-9.21,-16],[-.74,-16]);run([-.4,-16],[S-.18,-16]);run([S,-15.83],[S,flight.t0-.03]);run([S,flight.t1+.03],[S,-10.54]);run([S+.03,-10.54],[17.03,-10.54]);run([17.37,-10.54],[N-.18,-10.54]);run([N,-10.37],[N,-5.24]);run([N+.02,-5.19],[26.44,-5.19])
  // 窓のない端の壁と、棟の継ぎ目。
  const skin=(a,b,k=0)=>{ext.folded(a,b,FD,TOP);room.wall(a,b,FD,FD+.1,.05,0x5a5a5e)}
  // 西の端（s=-18.5）は塞がず、hall-n05-shell.js の外廊下へ続ける。
  skin([23.5,-2.4],[26.36,-2.4])

  // 窓と戸。上段が看板、下段が透けるガラス。戸は二枚とも外廊下側へ直角に開く。
  const opt={top:3.14,rail:2.5,sill:.11,col:FRAME},steps=(l,r,from,dir)=>{const v=[0,r-l];for(let u=from-l;u<r-l-.02&&u>.02||near(u,0,.02);u+=dir*PITCH)if(u>.02)v.push(u);return [...new Set(v.map(x=>+x.toFixed(4)))].sort((a,b)=>a-b)}
  const every=(l,r)=>steps(l,r,l+PITCH,1)
  // D-204 の東の面と D-205 の西の面は、一続きの窓。境の壁は方立の裏に当たる。角の側面は、店内の写真に窓越しの国旗が写る。
  const D0=-12.5,[,dB,dC]=doors,east=(l,r,n)=>[0,...Array.from({length:n},(_,i)=>r-l-(n-i)*PITCH),r-l]
  sash(room,glass,[D0,-13.35],[4.09,-13.35],FD,east(D0,4.09,16),{...opt,gates:shutDoors.map(d=>[d.l-D0,d.r-D0])})
  sash(room,glass,[D0,-18.5],[D0,-13.35],FD,east(-18.5,-13.35,5),opt)
  sash(room,glass,[4.09,-13.35],[4.09,-8],FD,every(-13.35,-8),opt)
  sash(room,glass,[4.09,-8],[8.3,-8],FD,every(4.09,8.3),{...opt,gates:[[cafeDoor.l-4.09,cafeDoor.r-4.09]]})
  sash(room,glass,[-18.4,-18.5],[-12.5,-18.5],FD,every(-18.4,-12.5),{...opt,gates:[[dB.l+18.4,dB.r+18.4]]})
  sash(room,glass,[8.55,-8],[23.5,-8],FD,every(8.55,23.5),{...opt,gates:[[dC.l-8.55,dC.r-8.55]]})
  sash(room,glass,[23.5,-8],[23.5,-2.4],FD,every(-8,-2.4),opt)
  for(const [a,b] of [[[D0,-13.32],[4.09,-13.32]],[[4.06,-13.35],[4.06,-8]],[[4.09,-7.97],[23.5,-7.97]],[[23.47,-8],[23.47,-2.4]],[[-18.4,-18.47],[-12.5,-18.47]],[[-12.53,-18.5],[-12.53,-13.35]]])room.wall(a,b,BAND-.01,TOP+.02,.12,0x3d3d42)
  room.box(8.42,-7.96,FD,TOP,.28,.12,0x6b6b70)
  for(const [s,t,w,h] of [[D0,-18.5,.14,.14],[D0,-13.35,.14,.14],[-8.455,-13.28,.21,.09]])room.box(s,t,FD,TOP,w,h,0x6b6b70)
  for(const d of shutDoors)closed(room,glass,d)
  for(const d of [dB,cafeDoor,dC]){
    leafDoor(room,glass,[d.l+.03,d.t-.06],-Math.PI/2,.93,FD+.015,FD+2.44,FRAME);leafDoor(room,glass,[d.r-.03,d.t-.06],-Math.PI/2,.93,FD+.015,FD+2.44,FRAME)
    room.box(d.m,d.t,FD,FD+.012,d.r-d.l,.16,0xa6a7a7)
  }
  signs(room,p,A,Z)
  storefronts(ext)
  udonFront(ext,glass,U.press,U)
}
// 閉じた二枚の硝子戸。
export function closed(room,glass,d){
  leafDoor(room,glass,[d.l+.03,d.t],0,PITCH-.035,FD+.015,FD+2.44,FRAME);leafDoor(room,glass,[d.r-.03,d.t],Math.PI,PITCH-.035,FD+.015,FD+2.44,FRAME)
  room.box(d.m,d.t,FD,FD+.012,d.r-d.l,.16,0xa6a7a7)
}
// 窓の上段と下段の掲示。ビール店の看板は D-203 の長い正面に並び、番号はその東の角から数える。窓と戸は hall-n05-shell.js が作る。
function signs(room,p,A,Z){
  const t=-24.08,at=k=>-21.46-k*PITCH,y0=MID+.07,y1=BAND-.09
  Array.from('世界最古のビール醸造所').forEach((c,i)=>{const k=11-i,a=at(k+1)+.06,b=at(k)-.06;p.hang(A.sign[c],[a,t],[b,t],y0,y1,.022,.55,1.12);room.quad([b,y0,t-.012],[a,y0,t-.012],[a,y1,t-.012],[b,y1,t-.012],0xeeeef0)})
  // 右端の横縞の国旗。
  const flag=['0x17161a','0xc3202a','0xf0b21c'].map(Number)
  for(let i=0;i<3;i++){const h=(y1-y0)/3;room.quad([at(1)+.06,y1-h*(i+1),t-.022],[at(0)-.09,y1-h*(i+1),t-.022],[at(0)-.09,y1-h*i,t-.022],[at(1)+.06,y1-h*i,t-.022],flag[i],K.cloth)}
  // 窓の内側に下がる縦長の国旗。並びは写真で一枚ごとに左右が替わる。
  const drape=(a,b,z,back)=>{for(let i=0;i<3;i++)room.quad([a+(b-a)*i/3,FD+.22,z],[a+(b-a)*(i+1)/3,FD+.22,z],[a+(b-a)*(i+1)/3,MID-.08,z],[a+(b-a)*i/3,MID-.08,z],flag[back?2-i:i],K.cloth)}
  for(const [k,back] of [[0,1],[5,1],[8,0],[13,0]])drape(at(k+1)+.2,at(k)-.2,t+.09,back)
  for(const [k,back] of [[0,0],[5,1]]){const a=-18.4+k*PITCH;drape(a+.2,a+.76,-18.41,back)}
  // 角の側面の、いちばん奥の窓に下がる国旗。店内から見て左が黒。
  for(let i=0;i<3;i++)room.quad([-12.59,FD+.22,-13.62-i*.19],[-12.59,FD+.22,-13.81-i*.19],[-12.59,MID-.08,-13.81-i*.19],[-12.59,MID-.08,-13.62-i*.19],flag[i],K.cloth)
  // 明るい袖の板と貼り紙。両面から読める。
  const board=(k,w=.42,side=0)=>{const a=side?at(k)-.05-w:at(k+1)+.05;room.box(a+w/2,t+.07,FD+.11,MID-.06,w,.03,0xe9e9ea)}
  board(1);board(4,.42,1);board(9);board(12)
  const poster=(r,k,y,h,w)=>{const c=(at(k)+at(k+1))/2;p.both(r,[c-w/2,t+.03],[c+w/2,t+.03],FD+y,FD+y+h,.004,.12)}
  poster(A.aqua,1,1.1,.92,.62);poster(A.red,4,.82,1.05,.70);poster(A.fest,7,.78,1.18,.82);poster(A.what,10.02,.8,1.2,.84)
  // ピザ店の窓の上段。並びは既存の正面の絵の割り付けを、実寸の窓割りへ合わせる。
  const s=k=>8.55+k*PITCH,z=-8;Array.from('SLICE PIZZA').forEach((c,i)=>{if(c===' ')return;const a=s(3+i)+.06,b=s(4+i)-.06;p.hang(Z.band[c][i%2],[a,z],[b,z],y0,y1,.022,.35);room.quad([b,y0,z-.012],[a,y0,z-.012],[a,y1,z-.012],[b,y1,z-.012],0xeeeef0)})
  for(const k of [2,14])[0x2b7a4b,0xf4f1e6,0xb3232b].forEach((c,i)=>{const w=(PITCH-.12)/3,a=s(k)+.06+i*w;room.quad([a,y0,z-.02],[a+w,y0,z-.02],[a+w,y1,z-.02],[a,y1,z-.02],c)})
  Array.from('ITAL').forEach((c,i)=>{const a=z+i*PITCH+.06,b=a+PITCH-.12;p.hang(Z.band[c][i%2],[23.5,a],[23.5,b],y0,y1,.022,.35)})
}
// 1階の店先。既存の絵と同じ窓割りに、方立・無目・戸の枠・足元を実際の奥行きで足す。
function storefronts(ext){
  const M=0x7c7a7e
  for(const [l,r,z,n,door] of [[-9.5,8.36,-16.29,18,11],[-18.59,-9.64,-21.49,9,6]]){
    const w=(r-l)/n,f=z-.03
    for(let j=0;j<=n;j++){if(j===door+1)continue;const d=j===door||j===door+2;ext.box(l+j*w,f,.1,3.34,d?.09:.055,.11,M)}
    for(const y of [2.66,3.30])ext.box((l+r)/2,f+.005,y,y+.055,r-l,.10,M)
    const a=l+door*w,b=a+2*w,c=(a+b)/2;ext.box((l+a)/2,f+.01,-.02,.16,a-l,.13,DARK);ext.box((b+r)/2,f+.01,-.02,.16,r-b,.13,DARK)
    ext.box(c,f,.02,2.66,.06,.08,M);ext.box(c,f-.05,-.02,.03,b-a,.3,0x9a9b9b);for(const x of [c-.12,c+.12])ext.line([[x,.95,f-.03],[x,.98,f-.10],[x,1.5,f-.10],[x,1.53,f-.03]],.013,0xc5c9cb,0,0,6)
  }
}
// C棟の1階、つくもうどん EXPRESS の窓と戸口。窓割りは既存の正面の絵と同じ18区画・5区画、高さは隣の「京の小路」と同じ。
// 右寄りの2区画が開いた戸口、階段の裏の2区画と東の折返しの2区画は閉じた戸。
function udonFront(ext,glass,p,U){
  const {l,r,t,n,turn,top,door:d,shut:q}=udon,w=(r-l)/n,e=26.28,span=(turn-t)/5,H=top-F1
  const opt={top:H,rail:2.32,sill:.12,out:.07,back:.06,col:BRONZE},marks=Array.from({length:n+1},(_,i)=>i*w)
  sash(ext,glass,[l,t],[r,t],F1,marks,{...opt,gates:[[q.l-l,q.r-l],[d.l-l,d.r-l]]})
  sash(ext,glass,[e,t],[e,turn],F1,[0,1,2,3,4,5].map(i=>i*span),{...opt,gates:[[3*span,5*span]]})
  const shut=(a,c,at)=>{for(const [x,k] of [[a+.03,0],[c-.03,1]])leafDoor(ext,glass,at(x),(at===east?Math.PI/2:0)+k*Math.PI,(c-a)/2-.03,F1+.015,F1+2.27,BRONZE)},south=u=>[u,t],east=u=>[e,u]
  shut(q.l,q.r,south);shut(t+3*span,turn,east)
  leafDoor(ext,glass,[d.l+.035,t+.07],Math.PI/2,.93,F1+.015,F1+2.27,BRONZE);leafDoor(ext,glass,[d.r-.035,t+.07],Math.PI/2,.93,F1+.015,F1+2.27,BRONZE)
  // 足元と、窓の上の水切り。戸口は段差のない敷居。
  for(const [x,y] of [[l-.05,d.l],[d.r,e]])ext.box((x+y)/2,t-.03,-.02,F1+.03,y-x,.1,DARK);ext.box(e+.03,(t+turn)/2,-.02,F1+.03,.1,turn-t,DARK);ext.box(d.m,t-.02,-.01,F1+.004,d.r-d.l,.2,0x9a9b9b)
  ext.box((l+e)/2,-10.79,top,top+.05,e-l+.1,.12,DARK);ext.box(e+.01,(t+turn)/2,top,top+.05,.12,turn-t+.1,DARK);ext.box(8.455,t,-.02,top+.05,.08,.14,0x5b5c62);ext.box(e,t,-.02,top+.05,.12,.12,BRONZE);ext.box(e,turn+.02,-.02,top+.05,.12,.08,BRONZE)
  // 欄間の赤い札。外からは左から「つくも」「うどん」「EXPRESS」、店内からは裏返しに透ける。
  U.lintel.forEach((k,i)=>p.hang(k,[e,t+i*span+.09],[e,t+(i+1)*span-.09],F1+2.40,F1+2.90,-.004,.12))
  // 戸口の左の品書き。両面から読める。階段の下のピザの写真は、既存の絵と同じ位置に描き直す。
  p.both(U.menu,[d.l-.90,t+.03],[d.l-.07,t+.03],F1+.16,F1+1.72,.004,.14)
  for(let j=0;j<6;j++){const a=l+(.74+j)*w;p.both(U.slices[j],[a,t+.03],[a+w*.95,t+.03],.35,1.52,.004,.12)}
  for(const [x,h] of [[d.l-.34,1.72],[d.r+.42,1.70]])p.both(U.notice,[x-.21,t+.035],[x+.21,t+.035],F1+h,F1+h+.30,.004,.1)
}
// 店先から地面と庇の裏へ漏れる光。夜だけ加算する。
export function leaks(){
  const P=[],C=[],U=[],J=[]
  const add=(q,a)=>{const i=P.length/3;q.forEach((v,k)=>{P.push(...world(...v));C.push(a,a,a);U.push(k===1||k===2?1:0,k>1?1:0)});J.push(i,i+1,i+2,i,i+2,i+3)}
  for(const [l,r,z,edge,hi] of [[8.49,26.22,-10.95,3.90,4.46],[-9.5,8.36,-16.40,4.02,4.55],[-18.59,-9.64,-21.60,3.95,4.56]]){
    add([[l,.035,z],[r,.035,z],[r,.035,z-4.2],[l,.035,z-4.2]],.24)
    const m=l>8?19.75:l;add([[m,hi-.02,z+.1],[r,hi-.02,z+.1],[r,edge-.015,z-1.75],[m,edge-.015,z-1.75]],.20)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeBoundingSphere()
  return g
}
