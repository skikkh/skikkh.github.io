// S01 コモンズ-C 入って左の列。手前からモンテネグロ、スロベニア、パナマ、イスラエル、スロバキア。
// a は区画に向かって左から右、b は通路から奥。区画の割付は館内図、造形は会期中の来場写真による。
import {FLOOR,M} from './hall-s01-kit.js'
export const W=5.05,D=10.9,ROW=[.5,5.55,10.6,15.65,20.7]
const {sin,cos,PI,min,max}=Math
export function cell(s,H,c,k=1,p=0,depth=D){
 s.box(0,.07,0,H,0,depth,c,k,p);s.box(W-.07,W,0,H,0,depth,c,k,p);s.box(.07,W-.07,0,H,depth-.07,depth,c,k,p)
 s.block(-.04,.08,0,depth);s.block(W-.08,W+.04,0,depth);s.block(0,W,depth-.1,depth+.05)
}
export const ground=(s,b0,b1,c,p,a0=.07,a1=W-.07)=>s.slab(a0,a1,b0,b1,FLOOR+.012,c,M.floor,null,[p])
// 区画の境に、通路へ張り出して両面を見せる国別の幕。
export function flag(s,key){
 s.within([.02,-.1],[0,-1],()=>{
  s.face(0,.62,2.36,4.28,0,0xffffff,M.print,'地図'+key)
  for(const y of[2.35,4.29])s.box(-.02,.65,y-.012,y+.012,-.008,.022,0xd9dadb)
 })
 s.within([.034,-.72],[0,1],()=>s.face(0,.62,2.36,4.28,0,0xffffff,M.print,'地図'+key))
}
// 角丸の門。上辺と両側だけの輪郭を、手前から奥へ窄める。
export function outline(ac,hw,h,r,n=7){
 const p=[[ac-hw,FLOOR]]
 for(let i=0;i<=n;i++){const t=PI-PI/2*i/n;p.push([ac-hw+r+r*cos(t),h-r+r*sin(t)])}
 for(let i=0;i<=n;i++){const t=PI/2-PI/2*i/n;p.push([ac+hw-r+r*cos(t),h-r+r*sin(t)])}
 p.push([ac+hw,FLOOR]);return p
}
export function arched(s,ac,hw,h,r,b,a0,a1,H,c,k,p=0){
 s.box(a0,ac-hw,0,H,b,b+.05,c,k,p);s.box(ac+hw,a1,0,H,b,b+.05,c,k,p);s.box(ac-hw,ac+hw,h,H,b,b+.05,c,k,p)
 s.fillet([ac-hw,h],[ac-hw+r,h-r],r,PI,PI/2,b,c,k,8,p);s.fillet([ac+hw,h],[ac+hw-r,h-r],r,PI/2,0,b,c,k,8,p)
}
function person(s,a,b,y=.45,c=0x7d5a3f){
 s.drum(a,b,.17,.17,y-.04,y,c,M.wood,{n:12,p:0});for(let i=0;i<3;i++){const t=2*PI*i/3+.4;s.tube([[a+.08*cos(t),y-.04,b+.08*sin(t)],[a+.17*cos(t),FLOOR,b+.17*sin(t)]],.014,0x4b3728,1,5)}
 s.round(a,b,.19)
}
const place=(s,i,tone)=>s.frame([11.3,ROW[i]],[0,1],[-1,0],tone)

function montenegro(s){
 place(s,0);s.begin('モンテネグロ','L0')
 const stone=0x55555a
 s.box(0,1,0,4.3,0,.25,stone,M.slate);s.box(3.5,W,0,4.3,0,.25,stone,M.slate);s.box(1,3.5,2.75,4.3,0,.25,stone,M.slate);s.block(0,1,-.02,.25);s.block(3.5,W,-.02,.25)
 for(const [k,y]of[['モンテネグロ欧',3.72],['モンテネグロ',3.26]]){s.letters(k,2.25,y,0,.36,0xffefc8,{k:M.neon,depth:.06,side:0x8d7848});s.halo(k,2.25,y,-.002,.36,[[.062,0x58523f],[.040,0x7f7048],[.020,0xb89a5c]])}
 cell(s,4.3,0x46464a,M.slate);ground(s,0,7.4,0x3c3b3c,2)
 s.box(0,3.3,0,4.3,2,2.12,stone,M.slate);s.block(0,3.3,2,2.12)
 s.frame([11.3,ROW[0]],[0,1],[-1,0],.62)
 // 天井一杯の投影幕。奥へ低く垂れ、縁に黒い押さえが通る。
 const sag=(a,b)=>3.12-.80*((b-2.2)/7.6)**1.5-.12*sin(PI*(a-.1)/4.85),nb=12,na=6
 s.frame([11.3,ROW[0]],[0,1],[-1,0],.8)
 for(let i=0;i<nb;i++)for(let j=0;j<na;j++){
  const b0=2.2+7.6*i/nb,b1=2.2+7.6*(i+1)/nb,a0=.1+4.85*j/na,a1=.1+4.85*(j+1)/na
  s.quad([[a0,sag(a0,b1),b1],[a1,sag(a1,b1),b1],[a1,sag(a1,b0),b0],[a0,sag(a0,b0),b0]],0xffffff,M.screen,'湖の天井',[j/na,1-(i+1)/nb,(j+1)/na,1-i/nb])
 }
 for(const a of[.1,1.7,3.35,4.95])s.tube(Array.from({length:9},(_,i)=>{const b=2.2+7.6*i/8;return[a,sag(a,b)-.012,b]}),.014,0x101012,1,4)
 // 芝は奥の壁へ巻き上がる。寝転ぶ面なので床の続きだけ歩ける。
 const turf=t=>[FLOOR+.03+2.25*t**2.3,8.2+2.55*t]
 s.slab(.07,W-.07,7.4,8.2,FLOOR+.03,0xb4ac45,M.leaf);for(let i=0;i<12;i++){const [y,b]=turf(i/12),[z,e]=turf((i+1)/12);s.quad([[.07,y,b],[W-.07,y,b],[W-.07,z,e],[.07,z,e]],0xc0b84a,M.leaf)}
 s.block(0,W,8.35,D);for(let i=0;i<7;i++)s.box(.5+i*.62,.86+i*.62,FLOOR,.075,7.28,7.42,0x3a3631)
 for(const side of[0,1])for(const b of[4.1,5.5]){
  const draw=()=>{s.box(0,1.1,.26,2.42,0,.07,0x0d0d0e);s.face(.04,1.06,.3,2.38,-.004,0xffffff,M.screen,'モンテネグロ端末')}
  side?s.within([W-.4,b+1.1],[0,-1],draw):s.within([.4,b],[0,1],draw)
  s.block(side?W-.4:.3,side?W-.3:.4,b,b+1.1)
 }
 for(const [a,b]of[[1.2,4.5],[1.55,5.5],[3.75,4.9],[3.6,6.2],[1.2,6.6]])person(s,a,b)
 s.end();flagged(s,0,'モンテネグロ')
}
let pending=[]
function flagged(s,i,key){pending.push([i,key])}

function slovenia(s){
 place(s,1);s.begin('スロベニア','L1')
 const dark=0x35373a
 cell(s,4.35,dark);ground(s,-.02,D-.1,0x2b2c2e,0)
 // 左から天井へ回る三本の白い帯。段ごとに奥へ下がり、間が黄色く光る。
 const path=(r,b,low)=>{const x=.14+r,y=4.28-r,R=1.25-r*.5,p=[[x,low,b],[x,y-R,b]];for(let i=1;i<=9;i++){const t=PI-PI/2*i/9;p.push([x+R+R*cos(t),y-R+R*sin(t),b])}p.push([W-.1,y,b]);return p}
 ;[[0,.16,.04,2.1],[.27,.40,.20,1.9],[.50,.62,.36,1.7]].forEach(([r,e,b,low])=>{s.ribbon(path(r,b,low),path(e,b,low),0xe9e6de);s.ribbon(path(e,b,low),path(e,b+.16,low),0xffc93c,M.glow);s.ribbon(path(e,b+.16,low),path(e+.11,b+.16,low),0xffcf56,M.glow)})
 // 右壁の大画面。
 s.within([W-.09,3.95],[0,-1],()=>{s.box(0,3.65,.2,4.05,0,.02,0x0d0e10);s.face(.03,3.62,.24,4.02,-.006,0xffffff,M.screen,'アルプス')})
 // 奥の低い天井の見付けと中二階の窓列。白い帯は右へ跳ね上がる。
 s.box(.07,W-.07,2.55,3.1,4.6,4.72,dark);s.box(.07,W-.07,4.05,4.35,4.6,4.72,dark);s.face(.07,W-.07,3.1,4.05,4.72,0x1c1f22,M.mirror)
 for(const a of[.3,1,1.75,2.5,2.62,3.35,4.1])s.box(a-.02,a+.02,3.12,4.04,4.56,4.62,0xe6e4de);for(const y of[3.13,4.03])s.box(.3,4.1,y-.02,y+.02,4.56,4.62,0xe6e4de)
 const lift=f=>Array.from({length:15},(_,i)=>{const x=.07+4.84*i/14,t=max(0,(x-2.7)/2.2);return[x,2.55+f+t**2.2*1.35,4.53]})
 s.ribbon(lift(0),lift(.13),0xefece4);s.ribbon(lift(.13),lift(.17),0xffc93c,M.glow);s.ribbon(lift(.17),lift(.27),0xefece4);s.ribbon(lift(.27),lift(.31),0xffc93c,M.glow)
 s.slab(.07,W-.07,4.6,D-.07,2.55,0x1f2022)
 // 苔柄の敷物。手前が円く、奥の腰掛けまで続く。
 const rug=y=>{s.slab(1.6,3.0,.55,4.35,y,0x8f9a45,M.leaf);s.drum(2.3,.55,.7,.7,y-.004,y,0x8f9a45,M.leaf,{n:14,from:PI,to:2*PI})};rug(FLOOR+.03)
 s.drum(2.3,4.1,.95,.5,FLOOR,.44,0xb98f7d,1,{n:44,cap:0xc7a392,taper:1});for(let i=0;i<44;i++){const t=2*PI*i/44;s.box(2.3+.955*cos(t)-.006,2.3+.955*cos(t)+.006,.05,.42,4.1+.505*sin(t)-.006,4.1+.505*sin(t)+.006,0x93695a)}
 s.round(2.3,4.1,.95,.5)
 // 白い自転車型の体験台。
 const w=0xeeeeea;s.tube([[2.3,.12,2.0],[2.3,1.0,2.12],[2.3,1.06,2.02]],.035,w,1,8);s.tube([[2.3,.62,2.06],[2.3,.42,2.55],[2.3,.95,2.72]],.032,w,1,8);s.tube([[2.3,.42,2.55],[2.3,.1,2.86]],.03,w,1,8);s.tube([[2.3,.14,2.06],[2.3,.36,2.5]],.03,w,1,8)
 s.drum(2.3,2.72,.09,.14,.95,1.02,0x232325,1,{n:12});s.tube([[2.02,1.08,1.92],[2.12,1.1,2.02],[2.48,1.1,2.02],[2.58,1.08,1.92]],.018,0x232325,1,6);for(const a of[2.02,2.58])s.box(a-.02,a+.02,1.0,1.17,1.86,1.93,0xd9502e)
 s.box(1.98,2.62,FLOOR,.09,1.98,2.04,0x232325);s.box(1.98,2.62,FLOOR,.09,2.82,2.9,0x232325);s.tube([[2.26,.36,2.5],[2.34,.36,2.5]],.15,0x2a2a2c,1,16)
 s.block(1.98,2.62,1.85,2.92)
 // 左壁の解説。文は読めないため、二か国語の行の並びだけ。
 s.within([.075,1.9],[0,1],()=>{for(let i=0;i<13;i++){const y=1.98-i*.055-(i>5?.09:0);s.face(.1,.1+(i===5||i===12?.8:1.45-.05*(i%3)),y-.011,y+.011,-.002,0x85888a)}})
 // 奥の暗い部屋。端末、歴代のスキー板、木の幹の画面。
 s.within([.08,5.2],[0,1],()=>{
  for(const x of[.2,1.5]){s.box(x,x+.62,.78,1.98,-.05,0,0x0c0c0d);s.face(x+.03,x+.59,.82,1.94,-.054,0xffffff,M.screen,'スロベニア端末')}
  s.face(1.5,2.2,.58,.72,-.004,0xffffff,M.cut,'心身')
  ;[[2.42,2.02,0x35508f],[2.68,2.10,0xe8e8e4],[2.94,1.84,0x62c42e],[3.2,1.68,0x5cbc2c]].forEach(([x,h,c],i)=>{
   const p=Array.from({length:10},(_,j)=>[x,.06+h*j/9,-.22+.17*j/9-(j>8?.05:0)]),wide=j=>(i>1?.045:.036)+.012*Math.abs(j-4.5)/4.5-(j===9?.03:0)
   s.ribbon(p.map((q,j)=>[q[0]-wide(j),q[1],q[2]]),p.map((q,j)=>[q[0]+wide(j),q[1],q[2]]),c);s.ribbon(p.map((q,j)=>[q[0]-wide(j),q[1],q[2]+.012]),p.map((q,j)=>[q[0]+wide(j),q[1],q[2]+.012]),0x222426)
   s.box(x-.032,x+.032,.74,1.02,-.19,-.12,i>1?0x1d1e20:0xb9b9b6);if(i===1)s.box(x-.036,x+.036,1.22,1.42,-.135,-.105,0xd2283c)
   if(i>1)s.box(x-.02,x+.02,1.08,1.38,-.12,-.095,0x17301a)
  })
  s.block(2.3,3.35,-.3,.05)
 })
 for(const a of[1.55,2.75]){s.box(a,a+.66,.86,2.06,D-.13,D-.07,0x0c0c0d);s.face(a+.03,a+.63,.9,2.02,D-.134,0xffffff,M.screen,'スロベニア端末')}
 s.within([W-.075,D-.4],[0,-1],()=>{s.box(.3,1.2,.7,2.0,-.05,0,0x0c0c0d);s.face(.33,1.17,.73,1.97,-.054,0xffffff,M.screen,'木の幹');s.face(.3,1.3,.46,.63,-.004,0xffffff,M.cut,'心の家');s.box(2.2,5.1,.3,2.36,-.05,0,0x0c0c0d);s.face(2.23,5.07,.33,2.33,-.054,0xffffff,M.screen,'清流')})
 for(let i=0;i<14;i++)s.box(4.05,4.9,2.42,2.53,5.4+i*.21,5.46+i*.21,0x6fae5e)
 for(const [a,b]of[[1.2,6.5],[3.4,9.1]])s.drum(a,b,.05,.05,2.545,2.548,0xffe9c0,M.glow,{n:10})
 s.end();flagged(s,1,'スロベニア')
}

function discs(s,a0,a1,b0,b1,y){
 // 天井の円板。黒い管に傾けて付き、列ごとに黄・橙・赤へ移る。
 const colours=[0xe2b81e,0xe08a1c,0xcf4a22,0xe2b81e,0xd9691f]
 for(let a=a0,i=0;a<=a1;a+=.5,i++){
  s.tube([[a,y+.16,b0],[a,y+.16,b1]],.018,0x17171a,1,5)
  for(let b=b0+.15,j=0;b<b1;b+=.36,j++){
   const h=y+.04*sin(j*1.7+i),t=.55*sin(i*2.1+j*.9),e=.35*cos(j*1.3+i),c=colours[(i+Math.floor(j/3))%5],n=14,q=[]
   for(let m=0;m<n;m++){const w=2*PI*m/n;q.push([a+.17*cos(w)*cos(t),h+.17*(cos(w)*sin(t)*.6+sin(w)*sin(e)*.6),b+.17*sin(w)*cos(e)])}
   for(let m=0;m<n;m++)s.quad([[a,h,b],q[m],q[(m+1)%n],[a,h,b]],c)
   s.tube([[a,h,b],[a,y+.16,b]],.012,0x17171a,1,4)
  }
 }
}
function gate(s,ac,b0,b1,o0,o1,white=0xe9e4d8){
 const p=outline(...o0).map(e=>[...e,b0]),q=outline(...o1).map(e=>[...e,b1])
 const mix=t=>p.map((e,i)=>e.map((v,j)=>v+(q[i][j]-v)*t))
 s.ribbon(p,q,0xe7cfa0);for(const t of[.02,.30,.58,.86])s.ribbon(mix(t),mix(t+.035),0xfff1cf,M.glow)
}
function panama(s){
 place(s,2);s.begin('パナマ','L2')
 const oak=0xd9ba8c,navy=0x2a2f66
 arched(s,2.5,1.72,3.02,.6,0,0,W,4.2,oak,M.wood,1);s.block(0,.8,0,.9);s.block(4.2,W,0,.9)
 for(const [e,c,k,b]of[[.14,0xe8e4da,1,-.03]])s.ribbon(outline(2.5,1.72,3.02,.6).map(p=>[...p,b]),outline(2.5,1.72+e,3.02+e,.68).map(p=>[...p,b]),c,k)
 gate(s,2.5,-.03,.9,[2.5,1.72,3.02,.6],[2.5,1.34,2.6,.5]);arched(s,2.5,1.34,2.6,.5,.9,.07,W-.07,4.2,navy,1)
 s.letters('パナマ',2.72,3.64,0,.66,0xffffff,{k:M.neon,depth:.07,side:0xdfe8f2})
 // 正面の両肩から垂れる緑。
 for(const [a,y]of[[.42,3.35],[4.62,3.55]]){s.box(a-.26,a+.26,y,y+.09,-.16,0,oak,M.wood);s.leaves(150,(r,i)=>[a+(r()-.5)*.62,y+.16-r()**1.6*(.5+.55*(i%3)),-.09-r()*.14],.075)}
 cell(s,4.2,navy)
 // 前室。両側の画面と、水面を映す床。
 s.slab(.07,W-.07,.9,5.3,FLOOR+.012,0xffffff,M.screen,'水の床');s.slab(1.16,3.84,-.02,.9,FLOOR+.014,0xd8c6a4,M.floor,null,[0])
 for(let i=1;i<8;i++)s.box(.07,W-.07,FLOOR+.013,FLOOR+.016,.9+i*.55-.003,.9+i*.55+.003,0x17566e);for(let i=1;i<9;i++)s.box(.07+i*.55-.003,.07+i*.55+.003,FLOOR+.013,FLOOR+.016,.9,5.3,0x17566e)
 const wing=draw=>{s.within([.09,1.15],[0,1],draw);s.within([W-.09,5.05],[0,-1],draw)}
 wing(()=>{s.box(0,3.9,.62,2.86,0,.02,0x0e0f16);s.face(.03,3.87,.65,2.83,-.004,0xffffff,M.screen,'植林')})
 // 第二の門と、三方が森になる奥の部屋。
 arched(s,2.5,1.15,2.5,.42,5.3,.07,W-.07,4.2,navy,1);gate(s,2.5,5.27,6.05,[2.5,1.15,2.5,.42],[2.5,.98,2.3,.38]);arched(s,2.5,.98,2.3,.38,6.05,.07,W-.07,4.2,0x15161c,1)
 s.block(0,1.52,5.3,6.1);s.block(3.48,W,5.3,6.1);s.slab(1.52,3.48,5.3,6.05,FLOOR+.014,0xd8c6a4,M.floor,null,[0]);ground(s,6.05,D-.07,0xa98a80,0)
 s.within([.09,6.15],[0,1],()=>s.face(0,4.6,.08,3.3,-.004,0xffffff,M.screen,'密林',[1,0,0,1]));s.face(.1,W-.1,.08,3.3,D-.09,0xffffff,M.screen,'密林');s.within([W-.09,D-.13],[0,-1],()=>s.face(0,4.6,.08,3.3,-.004,0xffffff,M.screen,'密林',[1,0,0,1]))
 discs(s,.7,4.4,1.2,5.1,3.18);discs(s,.7,4.4,6.4,10.4,3.52)
 s.end();flagged(s,2,'パナマ')
}

function israel(s){
 place(s,3);s.begin('イスラエル','L3')
 const mortar=0x8d8267,night=0x14161b
 // 左官仕上げの壁と深い見込み。右は黒い光沢床から鏡の通路へ入る。
 s.box(0,2.55,0,4.35,0,.62,mortar,M.concrete);s.block(0,2.55,-.02,.62);s.box(2.55,W,3.0,4.35,0,.62,mortar,M.concrete);s.box(4.85,W,0,3.0,0,.62,night,M.mirror);s.block(4.85,W,0,.62)
 s.letters('イスラエル',1.28,2.18,0,1.22,0xf4f4ef,{depth:.02,layers:1,side:0xb9b6a8});cell(s,4.35,night,M.mirror)
 s.slab(1.9,W,-.72,.02,FLOOR+.006,0x101116,M.floor,null,[2]);ground(s,0,D-.07,0x101116,2);s.slab(.07,W-.07,.62,5.4,3.0,0x1a1b1f)
 for(const b of[1.5,3.0,4.4])for(const a of[1.1,3.9])s.drum(a,b,.045,.045,2.99,2.994,0xd8e6ff,M.glow,{n:10})
 s.frame([11.3,ROW[3]],[0,1],[-1,0],1)
 s.box(3.42,4.92,.05,2.7,1.62,1.7,0x07080b);s.face(3.46,4.88,.12,2.6,1.61,0xffffff,M.screen,'レジリエンス',[.1,0,.72,1]);s.block(3.42,W,1.6,1.72)
 // 触れられる石。縁は不規則に欠け、天面へ光の文が落ちる。
 const cx=1.7,cz=3.35,ring=(R,y)=>Array.from({length:19},(_,i)=>{const t=2*PI*i/18,k=1+.10*sin(t*3+1)+.06*sin(t*7);return[cx+.62*R*k*cos(t),y+.03*sin(t*5),cz+.46*R*k*sin(t)]})
 const st=[ring(.93,FLOOR),ring(1.02,.38),ring(1,.74),ring(.86,.86)];for(let i=1;i<4;i++)s.ribbon(st[i-1],st[i],0xa59a72,M.concrete);s.ribbon(st[3],st[3].map(()=>[cx,.89,cz]),0xc9c293,M.concrete)
 s.slab(cx-.36,cx+.40,cz-.24,cz+.26,.925,0xffffff,M.neon,'イザヤ',[0,0,1,.86]);s.round(cx,cz,.66,.5)
 // 願いを入力する端末。
 s.within([.09,1.2],[0,1],()=>{for(const x of[0,.95]){s.box(x,x+.72,.86,1.72,-.09,0,0x0a0b0e);s.face(x+.04,x+.68,.92,1.66,-.094,0xffffff,M.screen,'嘆きの壁')}});s.block(0,.32,1.2,2.9)
 // 奥の映像室。正面の像が左右の鏡へ続く。
 s.box(.07,1.55,0,3.0,5.4,5.5,night,M.mirror);s.box(3.5,W-.07,0,3.0,5.4,5.5,night,M.mirror);s.box(.07,W-.07,2.5,3.6,5.4,5.5,night);s.block(0,1.55,5.38,5.52);s.block(3.5,W,5.38,5.52)
 s.face(.1,W-.1,.06,3.4,D-.1,0xffffff,M.screen,'架け橋')
 s.within([.085,6.0],[0,1],()=>s.face(0,4.75,.06,3.4,-.004,0x8a8f9c,M.screen,'架け橋',[1,0,0,1]));s.within([W-.085,D-.12],[0,-1],()=>s.face(0,4.75,.06,3.4,-.004,0x8a8f9c,M.screen,'架け橋',[1,0,0,1]))
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)s.slab(.1+j*1.21,1.28+j*1.21,5.6+i*.88,6.45+i*.88,3.44,0x6d6243,M.mesh);s.slab(.07,W-.07,5.5,D-.07,3.7,0x17150f)
 for(const a of[1.02,1.5,3.52,4.0])s.box(a-.015,a+.015,3.40,3.43,a>1.2&&a<3.8?7.4:5.9,a>1.2&&a<3.8?10.4:9.6,0xf3f6ff,M.glow)
 s.end();flagged(s,3,'イスラエル')
}

function slovakia(s){
 place(s,4);s.begin('スロバキア','L4')
 const oak=0x6f4a35,H=4.35
 // 全面が光る布の正面。右下の口だけを抜き、斜めの折れ目と右の縦目地を残す。
 const front=(a0,a1,y0,y1)=>s.face(a0,a1,y0,y1,-.03,0xffffff,M.screen,'刺繍',[a0/W,1-y1/H,a1/W,1-y0/H])
 front(.04,2.35,.06,H);front(2.35,4.72,2.12,H);front(4.72,W-.04,.06,H)
 s.box(0,2.35,0,H,-.02,.1,0x18181a);s.box(4.72,W,0,H,-.02,.1,0x18181a);s.box(2.35,4.72,2.12,H,-.02,.1,0x18181a);s.block(0,2.35,-.04,.12);s.block(4.72,W,-.04,.12)
 s.tube([[.2,H,-.036],[2.35,2.12,-.036],[3.05,1.35,-.036]].slice(0,2),.012,0x0c0c0d,1,4);s.tube([[4.30,H,-.036],[4.36,2.12,-.036]],.009,0x0c0c0d,1,4)
 cell(s,H,0x2a2523);ground(s,0,D-.07,oak,3)
 // 入口の間。宮殿の門の画面を正面に置き、左へ回り込む。
 const lintel=[2.12,2.32];s.slab(.07,W-.07,.1,2.6,lintel[1],0x1d1b1b)
 s.box(2.55,4.35,.05,2.3,2.5,2.62,0x0e0e10);s.face(2.58,4.32,.08,2.28,2.49,0xffffff,M.screen,'宮殿の門');s.block(2.55,W,2.48,2.64);s.box(4.35,W-.07,.05,2.3,2.5,2.62,0x8a2f34,M.mirror)
 s.within([W-.085,2.45],[0,-1],()=>s.face(0,2.2,.12,2.28,-.004,0xffffff,M.screen,'城'));s.within([.085,.2],[0,1],()=>s.face(0,2.2,.12,2.28,-.004,0xffffff,M.screen,'城',[1,0,0,1]))
 // 奥は左右と正面が一続きに湾曲する大画面。上には細い鏡の帯が傾く。
 // 左右の直線部から奥の半円へ続く折れ線を、長さで割って一枚の絵を通す。
 const path=(R=0)=>[...[3.3,5.1,6.9].map(b=>[.2+R,b]),...Array.from({length:19},(_,i)=>{const t=PI-PI*i/18;return[2.525+(2.325-R)*cos(t),7.0+(3.6-R)*sin(t)]}),...[6.9,5.1,3.3].map(b=>[W-.2-R,b])]
 const P=path(),E=path(.36),run=[0];for(let i=1;i<P.length;i++)run.push(run[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 for(let i=0;i<P.length-1;i++){
  const p=P[i],q=P[i+1],e=E[i],f=E[i+1],x=run[i]/run.at(-1),y=run[i+1]/run.at(-1);s.panel(p,q,.42,3.45,0xffffff,M.screen,'湖畔',[x,0,y,1]);s.panel(p,q,0,.42,0x18181b)
  s.quad([[p[0],3.45,p[1]],[q[0],3.45,q[1]],[f[0],3.95,f[1]],[e[0],3.95,e[1]]],0x76808c,M.screen,'湖畔',[x,.30,y,0]);s.tube([[p[0],3.45,p[1]],[q[0],3.45,q[1]]],.012,0x101113,1,4)
 }
 s.block(0,.25,3.2,D);s.block(W-.25,W,3.2,D);for(const a of[.45,W-.45])s.block(a-.3,a+.3,8.8,D);s.block(0,W,10.2,D)
 // 画面前の木の手摺。
 const rail=(y,r,R)=>s.tube(Array.from({length:17},(_,i)=>{const t=PI*i/16;return[2.525+1.42*cos(t),y,7.35+1.42*sin(t)]}),r,0x8f5d3d,M.wood,R);rail(1.02,.032,8);rail(.12,.02,6);for(let i=0;i<=20;i++){const t=PI*i/20;s.box(2.525+1.42*cos(t)-.012,2.525+1.42*cos(t)+.012,.1,1.0,7.35+1.42*sin(t)-.012,7.35+1.42*sin(t)+.012,0x7a4d33)}
 for(let i=0;i<=10;i++){const t=PI*i/10;s.round(2.525+1.42*cos(t),7.35+1.42*sin(t),.07)}
 s.drum(2.525,7.6,.5,.34,.38,.46,0x3b3532,1,{n:20});s.drum(2.525,7.6,.3,.2,FLOOR,.38,0x2a2624,1,{n:16});s.round(2.525,7.6,.5,.34)
 // 正面脇の鉢植え。
 s.drum(2.1,-.34,.16,.16,FLOOR,.3,0x26272a,1,{n:14});s.leaves(70,r=>[2.1+(r()-.5)*.5,.34+r()*.62,-.34+(r()-.5)*.42],.14,[0x3f6f35,0x5b8f45,0x2f5a2c]);s.round(2.1,-.34,.2)
 s.end();flagged(s,4,'スロバキア')
}
export function buildLeft(s){
 pending=[];montenegro(s);slovenia(s);panama(s);israel(s);slovakia(s)
 s.begin('左列の国別の幕','館');for(const [i,key]of pending){place(s,i);flag(s,key)}s.end()
}
