// 好きやねん大阪 WEST SIDE の6店。客席から見える看板、注文と受け取りの台、台の奥の見える範囲。
import {F,front,wallQ,back,roof,gaps,returns,boards,stand} from './b26-wind-h-plan.js'
import {menus,signs,window2,returnSign,returnStand,stands,slips,cuts,noren,lantern,paper} from './b26-wind-h-print.js'
const PX=300
const oak=0xc99a5e,oakD=0xa9763f,black=0x1b1b1d,white=0xf1efe9,steel=0xb8babb
export function shops(q){
 const {box,timber,wall,flat,face,rod,pipe,lathe,pane,print,board,stamp,at,rand,K,mobile}=q
 const paper0=(w,h,d)=>print(w*PX,h*PX,d)
 // 札は3種類を使い回す。
 const plate={order:print(150,80,window2('ご注文口','ORDER HERE')),pick:print(150,80,window2('お渡し口','PICK UP HERE')),route:print(150,80,window2('順路','ROUTE',true))}
 const tag=(a0,a1,y0,y1,kind,z=10.985)=>{box(a0,a1,y0,y1,z,z+.012,white,K.paint,'n');board([a0,z],[a1,z],y0,y1,plate[kind]);for(const a of [a0+.05,a1-.05])rod([a,y1,z+.006],[a,y1+.13,z+.03],.003,0x8d8d8b,K.metal,3)}
 // 内照の板。壁から少し浮かせ、下を手前へ傾けない。
 const panel=(a0,a1,y0,y1,draw,{tv=false,z=wallQ-.03,frame=0xd8d8d4}={})=>{
  const e=tv?.018:.012,r=paper0(a1-a0-2*e,y1-y0-2*e,draw)
  box(a0,a1,y0,y1,z-.075,z,tv?0x141416:frame,K.metal,'n')
  const f=z-.075;for(const [l,b,s,t] of [[a0,a0+e,y0,y1],[a1-e,a1,y0,y1],[a0+e,a1-e,y0,y0+e],[a0+e,a1-e,y1-e,y1]])wall(l,f,b,f,s,t,tv?0x141416:frame,K.metal)
  board([a0+e,f],[a1-e,f],y0+e,y1-e,r,K.lit)
 }
 // 店の右端へ突き出す行灯。正面と両側に同じ文字。
 const lampbox=(id,a0,y0=2.2,y1=3.25)=>{
  const w=.33,z=10.7,r=print(100,330,signs[id]),a1=a0+w
  box(a0,a1,y0,y1,z,z+w,white,K.paint,'nlr')
  board([a0,z],[a1,z],y0,y1,r,K.lit);board([a0,z+w],[a0,z],y0,y1,r,K.lit);board([a1,z],[a1,z+w],y0,y1,r,K.lit)
  box(a0-.012,a1+.012,y0-.035,y0,z-.012,z+w+.012,black,K.metal);box(a0-.012,a1+.012,y1,y1+.035,z-.012,z+w+.012,black,K.metal)
  for(const y of [y0+.12,y1-.12])box(a0+.13,a0+.2,y-.02,y+.02,z+w,wallQ,black,K.metal,'nf')
 }
 // 台。足元は奥へ引き、天板は前へ少し出す。
 const counter=(l,r,k,s,top,ts,{h=1,kick=black,wood=true}={})=>{
  box(l,r,F,F+.1,front+.05,front+.09,kick,K.paint,'fb')
  wall(l,front,r,front,F+.1,h-.05,k,s);flat(l,r,front,front+.09,F+.1,0x2a2a2a,K.paint)
  for(const [a,b,c] of [[l,front+.62,front],[r,front,front+.62]])wall(a,b,a,c,F,h-.05,k,s)
  wall(r,front+.62,l,front+.62,F,h-.05,steel,K.steel)
  if(wood)timber(l-.01,r+.01,h-.05,h,front-.03,front+.66,top,ts);else box(l-.01,r+.01,h-.05,h,front-.03,front+.66,top,ts)
 }
 // 看板の帯。裏側と上端も閉じる。
 const band=(l,r,y0,y1,k,s,z=wallQ-.03)=>box(l,r,y0,y1,z,z+.16,k,s)
 // 台の奥。壁3面、白い天井と手元灯、ステンレスの調理台と排気の覆い。
 const kitchen=(l,r,k,s,{hood=[l+.7,r-.9],ceil=2.56}={})=>{
  wall(l,back,r,back,F,ceil,k,s);wall(l,wallQ+.13,l,back,F,ceil,k,s);wall(r,back,r,wallQ+.13,F,ceil,k,s)
  flat(l,r,wallQ+.1,back,ceil,0xe6e5e0,K.paint)
  for(let a=l+1;a<r-.5;a+=2.1)box(a,Math.min(r-.2,a+1.2),ceil-.05,ceil,12.0,12.14,0xfffaf0,K.lamp,'t')
  box(l+.1,r-.1,.12,.86,back-.72,back-.02,steel,K.steel);box(l+.08,r-.08,.86,.9,back-.75,back-.02,0xc6c8c8,K.steel)
  const [a,b]=hood
  face([a,1.95,back-.95],[b,1.95,back-.95],[b,2.3,back-.6],[a,2.3,back-.6],0xc3c5c5,K.steel)
  box(a,b,1.88,1.95,back-.96,back-.02,0xc3c5c5,K.steel);for(const [u,p,w] of [[a,back-.02,back-.95],[b,back-.95,back-.02]])wall(u,p,u,w,1.95,2.3,0xb4b6b6,K.steel)
 }
 const fridge=(a,z,w=.72,h=1.85,d=.62,k=steel)=>{box(a,a+w,.08,h,z,z+d,k,K.steel,'b');for(const s of [.18,.62]){box(a+.03,a+w-.03,.1+h*s*.86,.1+h*(s+.35)*.98,z-.012,z,k,K.steel,'f');box(a+.06,a+.075,.1+h*s*.95,.1+h*s*.95+.22,z-.04,z-.012,0x6c6d6e,K.metal)}}
 // 赤い正面の飲料の機械。商標は描かない。
 const chiller=(a,z,y=1)=>{const k=0xb3251f,w=.46;box(a,a+w,y,y+.78,z,z+.44,0x2b2b2d,K.plastic,'n');wall(a,z,a+w,z,y+.36,y+.78,k,K.plastic);wall(a,z+.12,a+w,z+.12,y+.05,y+.36,0x39393b,K.steel);flat(a,a+w,z,z+.12,y+.36,0x1c1c1e,K.paint);box(a,a+w,y,y+.05,z-.03,z+.12,0x8a8c8d,K.steel);for(const s of [.07,.17,.29,.39])box(a+s-.02,a+s+.02,y+.24,y+.36,z+.02,z+.08,0x17171a,K.plastic,'t')}
 // 生ビールの注ぎ口。文字のない白い板を立てる。
 const tap=(a,z,y=1)=>{box(a,a+.34,y,y+.42,z+.04,z+.36,steel,K.steel);for(const s of [.1,.24]){rod([a+s,y+.36,z+.04],[a+s,y+.34,z-.03],.012,0xd3d4d4,K.metal,5);rod([a+s,y+.36,z],[a+s,y+.5,z-.01],.014,0x232325,K.plastic,5)}box(a+.02,a+.32,y,y+.03,z-.07,z+.04,0x8a8c8d,K.steel)}
 const till=(a,z,y=1)=>{box(a,a+.34,y,y+.1,z+.04,z+.4,0x2a2b2d,K.plastic);rod([a+.17,y+.1,z+.22],[a+.17,y+.25,z+.22],.018,0x2a2b2d,K.metal,5);face([a+.02,y+.22,z+.3],[a+.32,y+.22,z+.3],[a+.32,y+.43,z+.2],[a+.02,y+.43,z+.2],0x1d2023,K.plastic);box(a+.4,a+.52,y,y+.11,z+.06,z+.2,0xe3e2dd,K.plastic)}
 const bowls=(a,z,y,n=5,r=.085,k=0xf1efe8)=>{for(let j=0;j<n;j++){const b=y+j*.034;lathe(a,z,[[b,r*.45],[b+.02,r*.8],[b+.05,r]],k,8,K.plastic)}lathe(a,z,[[y+n*.034+.012,r*.98],[y+n*.034-.02,.0001]],0xdad7cd,8,K.plastic)}
 const bottle=(a,z,y,k,h=.2)=>lathe(a,z,[[y,.03],[y+h*.68,.03],[y+h*.85,.012],[y+h,.012],[y+h,.0001]],k,7,K.plastic)
 const shelf=(l,r,y,z,d=.3)=>{box(l,r,y,y+.025,z,z+d,0xc3c5c5,K.steel);for(const a of [l+.05,r-.05])rod([a,y,z+.03],[a,y+.02-.2,z+d],.008,0x9fa1a2,K.metal,4)}
 // 銀の笠のついた保温灯。
 const heat=(a,z,y0,y1,s=1)=>{rod([a,y1+.02,z],[a,2.15,z],.006,black,K.metal,4);lathe(a,z,[[y0,.085*s],[y0+.012,.085*s],[y1-.08,.04*s],[y1,.03*s],[y1,.0001]],0xc9cbcc,10,K.metal);lathe(a,z,[[y0+.03,.0001],[y0+.012,.05*s]],0xffd9a0,8,K.lamp);lathe(a,z,[[2.05,.012],[2.09,.05],[2.11,.05],[2.13,.02]],black,7,K.metal)}
 const small=(l,r,z,n,y=1)=>{for(let j=0;j<n;j++){const a=l+(r-l)*(j+.5)/n+(rand()-.5)*.05,k=j%4;if(k===0)box(a-.06,a+.06,y,y+.09,z,z+.02,[0xf3efe4,0xefe3c0,0xe7ece9][j%3],K.plastic);else if(k===1)bottle(a,z+.05,y,[0xf0eee8,0x7d2a1c,0xe8d9a8][j%3],.17);else if(k===2)box(a-.09,a+.09,y,y+.1,z+.02,z+.18,[0x3b2a20,0xd9d5ca][j%2],K.plastic);else lathe(a,z+.07,[[y,.045],[y+.1,.05],[y+.1,.0001]],[0xc2c4c4,0xf1efe8][j%2],8,K.steel)}}
 const cutText=(id,a0,a1,y0,y1,z)=>{const r=print((a1-a0)*250,(y1-y0)*250,cuts[id]);board([a0,z],[a1,z],y0,y1,r,K.cut);return r}
 const pole=(a,b,y,z,k)=>rod([a,y,z],[b,y,z],.011,k,K.metal,5)

 // 1 北新地 肉料理 名門。黒い枠に金の地、両端に大きな白提灯、下に白いのれん。
 {
  const l=-16.0,r=-10.6
  kitchen(l,r,0xc39a63,K.wood);counter(l,r,0x222226,K.paint,0xb98a4c,K.wood)
  for(let a=l+.06;a<r;a+=.115)box(a-.004,a+.004,.14,.94,front-.003,front+.002,0x0d0d0f,K.paint,'fb')
  band(l,r,2.06,3.42,0x17171a,K.paint)
  for(const [a,b] of [[l+.07,-15.12],[-15.06,-11.68],[-11.62,r-.07]]){wall(a,wallQ-.034,b,wallQ-.034,2.16,3.36,0xb18a3a,K.cloth);for(const [u,v,s,t] of [[a,b,2.14,2.17],[a,b,3.35,3.38]])box(u,v,s,t,wallQ-.06,wallQ-.03,0x17171a,K.paint,'f')}
  panel(-15.0,-14.22,2.26,3.2,menus.meimon[0]);panel(-14.16,-12.75,2.32,3.13,menus.meimon[1],{tv:true});panel(-12.69,-11.78,2.26,3.2,menus.meimon[2])
  // 提灯。枠の前へ吊り、黒い輪で上下を留める。
  for(const [a,big,sub] of [[-15.55,'名門','北新地 肉料理'],[-11.16,'牛丼','']]){
   const p=print(300,150,lantern(big,sub)),z=wallQ-.32,seg=mobile?12:20,h=[2.12,2.17,2.27,2.62,2.95,3.05,3.1],w=[.15,.205,.245,.26,.245,.205,.15]
   for(let i=0;i<seg;i++)for(let j=1;j<h.length;j++){const pt=(i,j)=>{const t=2*Math.PI*i/seg-Math.PI*.0;return [a-w[j]*Math.cos(t),h[j],z-w[j]*Math.sin(t)]};stamp([pt(i,j-1),pt(i+1,j-1),pt(i+1,j),pt(i,j)],[[i/seg,(h[j-1]-2.12)/.98],[(i+1)/seg,(h[j-1]-2.12)/.98],[(i+1)/seg,(h[j]-2.12)/.98],[i/seg,(h[j]-2.12)/.98]],p,K.lit)}
   for(const [y,t] of [[2.06,2.125],[3.095,3.16]])lathe(a,z,[[y,.0001],[y,.152],[t,.152],[t,.0001]],black,14,K.paint)
   rod([a,3.16,z],[a,3.42,z],.012,black,K.metal,5);rod([a,3.42,z],[a,3.4,wallQ-.03],.012,black,K.metal,5)
  }
  pole(l+.06,r-.05,2.05,10.94,0x6b4a2c)
  board([l+.1,10.95],[r,10.95],1.64,2.04,print(1300,92,noren))
  tag(-15.03,-14.51,1.72,2.0,'pick',10.9);tag(-12.68,-12.16,1.74,2.02,'order',10.9);cutText('meimon',-14.03,-12.88,1.64,2.0,10.93)
  lampbox('meimon',-10.65)
  shelf(-14.5,-13.2,1.62,back-.34);for(let j=0;j<8;j++)box(-14.42+j*.15,-14.31+j*.15,1.645,1.86,back-.3,back-.16,0xf0eee8,K.plastic)
  shelf(-12.9,-11.6,1.6,back-.34);for(let j=0;j<7;j++)bowls(-12.78+j*.17,back-.18,1.625,5,.07)
  box(-15.9,-15.55,1,1.55,11.15,11.5,0x2e79a8,K.plastic);box(-15.88,-15.57,1.04,1.5,11.14,11.15,0xc9d6dc,K.steel)
  chiller(-11.95,11.18);tap(-11.4,11.12);fridge(-11.35,12.7,.7,1.9);till(-12.95,11.08);till(-14.9,11.1);small(-14.4,-13.1,11.0,8);small(-12.3,-12.0,11.0,2)
 }
 // 2 万福うどん。木の下見板と木の台、銀の保温灯7灯。
 {
  const l=-10.5,r=-4.55
  kitchen(l,r,0xc39a63,K.wood);counter(l,r,oakD,K.wood,0xc79a5c,K.wood)
  for(let a=l+.12;a<r;a+=.15)box(a-.003,a+.003,.12,.94,front-.002,front+.002,0x6b4722,K.paint,'fb')
  const z=wallQ-.03,n=7,h=1.24/n
  for(let j=0;j<n;j++){const y=2.2+j*h;face([l,y,z-.028],[r,y,z-.028],[r,y+h,z],[l,y+h,z],[0xb98546,0xc08c4c,0xb37d40][j%3],K.wood,[[j*3.1,l],[j*3.1,r],[j*3.1+h,r],[j*3.1+h,l]]);flat(l,r,z-.028,z,y,0x7d5528,K.paint)}
  for(let a=l+.35;a<r;a+=.62)box(a-.012,a+.012,2.2,3.44,z-.04,z-.012,0xa8743a,K.wood,'f')
  band(l,r,2.2,3.44,oakD,K.wood,z+.002);timber(l-.02,r+.02,2.13,2.2,z-.06,z+.16,0x9b6a35)
  panel(-10.05,-8.93,2.36,3.2,menus.manpuku[0]);panel(-8.8,-7.36,2.36,3.18,menus.manpuku[1],{tv:true});panel(-7.17,-5.2,2.32,3.3,menus.manpuku[2])
  tag(-9.75,-9.31,1.72,2.03,'pick');tag(-6.87,-6.27,1.76,2.08,'route');tag(-6.25,-5.56,1.76,2.08,'order')
  cutText('manpuku',-8.77,-7.66,1.62,1.99,11.02);pole(-8.85,-7.0,2.02,11.03,black)
  for(let j=0;j<7;j++)heat(-8.66+j*.253,11.2,1.24,1.6,.95)
  lampbox('manpuku',-4.42)
  // 台の上の天ぷらの皿と、品書きの紙。
  for(let j=0;j<8;j++){const a=-8.75+j*.24;box(a-.105,a+.105,1,1.03,11.1,11.36,0xe9e5da,K.plastic);for(let i=0;i<(mobile?3:6);i++)lathe(a-.06+i%3*.06,11.16+Math.floor(i/3)*.11,[[1.03,.028],[1.055,.03],[1.07,.0001]],[0xd49a45,0xc4832f,0xdeb35e][(i+j)%3],6,K.stone);box(a-.05,a+.05,1.0,1.05,11.05,11.055,0xf4efe2,K.plastic)}
  for(const [i,[s,p,k]] of [['ぶっかけうどん',1000,'kake'],['かけうどん',1000,'kake'],['カレーうどん',1400,'curry']].entries())board([-6.95+i*.31,10.99],[-6.66+i*.31,10.99],1.36,1.74,print(88,114,paper(s,p,k)))
  shelf(-9.8,-8.5,1.72,back-.34);shelf(-9.8,-8.5,1.42,back-.34);for(let j=0;j<7;j++){bowls(-9.68+j*.18,back-.18,1.745,4,.08);bowls(-9.68+j*.18,back-.18,1.445,4,.08,0xdfe6ec)}
  fridge(-5.6,12.7,.85,1.9);box(-5.62,-5.42,1,1.5,11.2,11.55,0x2e79a8,K.plastic);box(-5.36,-5.16,1,1.5,11.2,11.55,0x2e79a8,K.plastic)
  till(-9.35,11.08);till(-6.15,11.08);small(-7.0,-6.3,11.05,4);small(-5.1,-4.65,11.0,2);for(let j=0;j<3;j++)bowls(-6.8+j*.2,11.42,1,8,.08)
 }
 // 従業員が出入りする黒い低い戸。
 for(const [l,r] of gaps){
  const m=(l+r)/2
  for(const [a,b] of [[l+.02,m-.006],[m+.006,r-.02]])box(a,b,.33,1.08,front+.1,front+.13,0x1d1d1f,K.paint)
  for(const a of [l,r])box(a-.02,a+.02,F,2.62,wallQ+.0,wallQ+.12,0x8f8a82,K.plaster)
  wall(l,back,r,back,F,2.56,0x9a958c,K.plaster);flat(l,r,wallQ+.12,back,2.56,0x8f8a82,K.paint);wall(l,wallQ+.12,r,wallQ+.12,2.56,3.4,0x2a2a2c,K.paint)
 }
 // 3 新世界 ぎふや。濃い木目の枠、紅白の庇、台の前に縦長の品書き。
 {
  const l=-3.9,r=.68,wood=0x4b2b1e
  kitchen(l,r,0xe7e5dd,K.paint,{hood:[-3.3,-1.9]});counter(l,r,wood,K.wood,0x3a2118,K.wood)
  band(l-.3,r,2.1,3.48,wood,K.wood);wall(l-.24,wallQ-.036,r-.06,wallQ-.036,2.62,3.44,0x2b1a14,K.paint)
  panel(-2.34,-1.82,2.66,3.42,menus.gifuya[0]);panel(-1.77,-.17,2.58,3.47,menus.gifuya[1],{tv:true,z:wallQ-.05});panel(-.12,.38,2.66,3.42,menus.gifuya[2])
  panel(-3.95,-2.95,2.66,3.42,menus.gifuya[3])
  const n=34,a0=l-.3,w=(r-a0)/n
  for(let j=0;j<n;j++){const k=j%2?0xf0e9da:0xa8252b,a=a0+j*w,b=a+w;face([a,2.29,wallQ-.42],[b,2.29,wallQ-.42],[b,2.6,wallQ-.04],[a,2.6,wallQ-.04],k,K.cloth);face([a,2.16,wallQ-.42],[b,2.16,wallQ-.42],[b,2.29,wallQ-.42],[a,2.29,wallQ-.42],k,K.cloth)}
  for(const a of [a0,r])face([a,2.16,wallQ-.42],[a,2.29,wallQ-.42],[a,2.6,wallQ-.04],[a,2.16,wallQ-.04],0xa8252b,K.cloth)
  tag(-2.86,-2.34,1.78,2.08,'pick');tag(-.92,-.4,1.78,2.08,'order');cutText('gifuya',-1.96,-.98,1.62,2.02,11.0);pole(-2.0,-.94,2.05,11.02,wood)
  for(const [i,a] of [-3.61,-2.78,-1.94,-1.08,-.24].entries()){const b=a+.56;box(a-.01,b+.01,.14,.95,front-.012,front,0x2b1a14,K.paint,'f');board([a,front-.013],[Math.min(b,r-.03),front-.013],.15,.94,print(130,184,slips[i]))}
  lampbox('gifuya',.47,2.3,3.4)
  shelf(-1.35,-.5,1.62,back-.34);for(let j=0;j<4;j++)bowls(-1.22+j*.2,back-.18,1.645,5,.08,0x2a2320)
  box(-3.8,-3.45,1,1.5,11.2,11.5,0x2e79a8,K.plastic);box(-3.42,-3.1,1,1.5,11.2,11.5,0x2e79a8,K.plastic);chiller(-.36,11.1);tap(.22,11.12);fridge(-3.2,12.62,.9,1.9);fridge(-.2,12.62,.75,1.9,.7,0x3a3b3d);till(-1.35,11.08);small(-2.7,-1.6,11.02,6);small(-.95,-.45,11.02,3)
 }
 // 4 日本一の串かつ 横綱。明るい木地に曲がった木の縁、黒地に白い斜め格子の台。
 {
  const l=.72,r=5.32,wood=0xcda066
  kitchen(l,r,0xbf925a,K.wood);counter(l,r,0x232326,K.lattice,0xc79a5c,K.wood)
  band(l,r,2.05,3.46,wood,K.wood)
  // 黒い竹の縦筋と、写真の入っていた丸い枠。中の写真は読めないため描かない。
  for(let a=l+.12;a<r;a+=.36)rod([a,2.42,wallQ-.045],[a,3.44,wallQ-.045],.013,0x201c19,K.paint,5)
  for(const a of [1.2,1.69,4.45,4.98])for(let i=0;i<14;i++){const t=i*Math.PI/7,u=t+Math.PI/7;rod([a+.18*Math.cos(t),2.46+.18*Math.sin(t),wallQ-.07],[a+.18*Math.cos(u),2.46+.18*Math.sin(u),wallQ-.07],.012,0x2a2420,K.paint,4);face([a,2.46,wallQ-.065],[a+.18*Math.cos(t),2.46+.18*Math.sin(t),wallQ-.065],[a+.18*Math.cos(u),2.46+.18*Math.sin(u),wallQ-.065],null,0xb9ab8e,K.cloth)}
  // 中央がふくらむ曲線の縁と、下の斜め格子の白壁。
  const rise=a=>{const t=Math.min(1,Math.max(0,(Math.min(a-l,r-a)-1.05)/.55));return 2.2+.27*t*t*(3-2*t)},m=mobile?20:40
  for(let i=0;i<m;i++){
   const a=l+(r-l)*i/m,b=l+(r-l)*(i+1)/m,y=rise(a),t=rise(b),z=wallQ-.1
   face([a,y,z],[b,t,z],[b,t+.075,z],[a,y+.075,z],0xd9b27a,K.wood,[[0,a],[0,b],[.075,b],[.075,a]])
   face([a,y,z],[b,t,z],[b,t,wallQ-.03],[a,y,wallQ-.03],0xa97b44,K.wood);face([a,y+.075,z],[b,t+.075,z],[b,t+.075,wallQ-.03],[a,y+.075,wallQ-.03],0xe0bb85,K.wood)
   face([a,2.05,wallQ-.045],[b,2.05,wallQ-.045],[b,t,wallQ-.045],[a,y,wallQ-.045],0xe9e4d6,K.paint)
  }
  for(let a=l+1.5;a<r-1.45;a+=.17)for(const s of [-1,1])rod([a,2.07,wallQ-.05],[a+s*.15,2.43,wallQ-.05],.005,0xc9b48c,K.wood,3)
  panel(1.02,2.13,2.62,3.42,menus.yokozuna[0]);panel(2.23,3.85,2.56,3.46,menus.yokozuna[1],{tv:true,z:wallQ-.05});panel(3.95,5.22,2.62,3.42,menus.yokozuna[2])
  tag(1.36,1.92,1.72,2.02,'order');tag(4.58,5.12,1.72,2.02,'pick');cutText('yokozuna',1.98,4.2,1.63,1.97,11.02);pole(1.98,4.2,1.99,11.03,0x232326)
  lampbox('yokozuna',5.2,2.3,3.4)
  shelf(1.75,3.95,1.74,back-.34);shelf(1.75,3.95,1.45,back-.34);for(let j=0;j<9;j++){bowls(1.88+j*.24,back-.18,1.475,j<5?6:3,.085,j<5?0x1f1c1b:0xf1efe8);if(j%2)box(1.8+j*.24,1.98+j*.24,1.765,1.9,back-.3,back-.1,[0xd8d2c2,0xb58a57][j%3%2],K.plastic)}
  box(2.3,3.1,1,1.62,11.3,11.9,steel,K.steel);fridge(4.4,12.62,.85,1.9);chiller(.95,11.4);tap(3.55,11.12);till(1.95,11.08);box(5.0,5.26,1,1.46,11.2,11.5,0x2e79a8,K.plastic);small(2.5,3.4,11.0,5);small(4.0,4.55,11.0,3)
 }
 // 5 LARGO。上に緑、白い板と小さな電球の列、黄土色の縦溝の台。
 {
  const l=5.98,r=11.18
  kitchen(l,r,0xe9e7df,K.paint,{hood:[8.6,10.9]});counter(l,r,0xb39a4e,K.rib,0xb8aa94,K.stone,{kick:0x8d7736,wood:false})
  band(l-.26,r,2.32,3.44,0xe8ebe8,K.rib);timber(l-.28,r+.02,2.24,2.34,wallQ-.12,wallQ+.13,0xcda066);timber(l-.28,r+.02,3.42,3.48,wallQ-.14,wallQ+.13,0xcda066)
  for(const a of [l-.27,9.3,r-.02])timber(a,a+.05,2.34,3.42,wallQ-.1,wallQ-.03,0xcda066)
  for(let a=l-.15;a<r;a+=mobile?.32:.16){rod([a,2.25,wallQ-.07],[a,2.2,wallQ-.07],.012,0x8a6a34,K.metal,4);lathe(a,wallQ-.07,[[2.2,.012],[2.175,.024],[2.15,.0001]],0xffe2a8,6,K.lamp)}
  panel(5.82,7.32,2.42,3.3,menus.largo[0]);panel(7.42,9.18,2.4,3.4,menus.largo[1],{tv:true,z:wallQ-.05});panel(9.5,11.03,2.42,3.32,menus.largo[2])
  // 看板の上の造花の葉。葉は折れた板で、奥と手前に重ねる。
  const leaves=mobile?340:1100
  wall(l-.2,wallQ-.04,r-.05,wallQ-.04,3.46,3.8,0x33502a,K.leaf);flat(l-.2,r-.05,wallQ-.04,wallQ+.1,3.8,0x33502a,K.leaf)
  for(let i=0;i<leaves;i++){
   const a=l-.22+(r-l+.17)*rand(),h=rand(),y=3.4+.44*h,z=wallQ-.05-(.05+.17*rand())*Math.sin(.5+2.4*h),t=rand()*6.28,s=(.045+.055*rand())*(mobile?1.6:1),c=[0x4b7a35,0x669a40,0x355c2b,0x86ab4e,0x2c4d26][i%5]
   const u=s*Math.cos(t),v=s*Math.sin(t)*.85,d=s*(rand()-.5)
   face([a,y,z],[a+u*.6-v*.38,y+v*.6+u*.38,z+d],[a+u*1.5,y+v*1.5-.02,z+d*1.4],[a+u*.6+v*.38,y+v*.6-u*.38,z+d*.4],c,K.leaf)
  }
  box(l-.2,r-.05,3.46,3.52,wallQ-.12,wallQ+.1,0x4a3622,K.paint)
  tag(6.99,7.53,1.82,2.12,'order');tag(10.15,10.87,1.8,2.12,'pick');cutText('largo',7.6,9.1,1.72,2.12,11.02)
  lampbox('largo',11.17,2.3,3.4)
  // 縦長のソフトクリームの機械3台。
  for(const a of [6.3,6.95,7.6]){box(a,a+.52,1.36,1.8,11.2,11.78,0xc6c8c9,K.steel);for(const [u,v,w] of [[a,a+.52,11.2]])face([u+.13,1,w+.06],[v-.13,1,w+.06],[v,1.36,w],[u,1.36,w],0xb9bbbc,K.steel);box(a+.13,a+.39,1,1.36,11.3,11.78,0xb4b6b7,K.steel);box(a+.16,a+.36,1.36,1.46,11.12,11.2,0x2d2e30,K.plastic);for(const s of [.2,.26,.32])rod([a+s,1.36,11.14],[a+s,1.3,11.14],.012,0xdedfdf,K.metal,5);box(a+.12,a+.4,1.02,1.05,11.06,11.26,0x9a9c9d,K.steel)}
  fridge(8.25,12.62,.8,1.9);shelf(9.2,10.7,1.55,back-.34);small(9.25,10.65,back-.25,8,1.575);chiller(10.6,11.32);till(8.3,11.08);small(8.9,10.4,11.0,8)
 }
 // 6 CRAFTMAN UMAMI。れんがの台と赤い波縁の庇、橙の光る文字、右端に硝子の箱。
 {
  const l=11.22,r=16.5,red=0xa8564a
  kitchen(l,r,0x8e8b86,K.plaster,{hood:[12.35,14.75]});counter(l,r,red,K.brick,0x4a3c34,K.stone,{wood:false})
  band(l,r,2.12,3.46,red,K.brick)
  panel(11.52,13.06,2.64,3.44,menus.craftman[0]);panel(13.13,14.75,2.58,3.45,menus.craftman[1],{tv:true,z:wallQ-.05});panel(14.85,16.26,2.64,3.44,menus.craftman[2])
  const n=mobile?14:26,w=(r-l)/n,z0=wallQ-.42
  face([l,2.3,z0],[r,2.3,z0],[r,2.6,wallQ-.035],[l,2.6,wallQ-.035],0xc3202a,K.cloth)
  for(let j=0;j<n;j++){const a=l+j*w,pts=[[0,2.21],[.25,2.17],[.5,2.155],[.75,2.17],[1,2.21]];for(let i=1;i<5;i++)face([a+pts[i-1][0]*w,pts[i-1][1],z0],[a+pts[i][0]*w,pts[i][1],z0],[a+pts[i][0]*w,2.3,z0],[a+pts[i-1][0]*w,2.3,z0],0xc3202a,K.cloth);for(let i=1;i<5;i++)rod([a+pts[i-1][0]*w,pts[i-1][1]+.018,z0-.002],[a+pts[i][0]*w,pts[i][1]+.018,z0-.002],.004,0xf1e6e0,K.cloth,3)}
  for(const a of [l,r])face([a,2.2,z0],[a,2.3,z0],[a,2.6,wallQ-.035],[a,2.2,wallQ-.035],0xa91a24,K.cloth)
  tag(12.95,13.49,1.8,2.1,'order');tag(14.69,15.22,1.8,2.1,'pick');const p=print(240,125,cuts.craftman);board([13.65,11.06],[14.64,11.06],1.76,2.08,p,K.neon)
  lampbox('craftman',16.41,2.42,3.5)
  for(const a of [15.29,15.60,15.94,16.27])heat(a,11.28,1.66,2.02,1.15)
  // 焼いたピッツァを出す硝子の箱。
  for(const [u,v,s,t] of [[15.31,11.1,16.42,11.1],[15.31,11.5,15.31,11.1],[16.42,11.1,16.42,11.5]])pane(u,v,s,t,1.02,1.72)
  for(const a of [15.31,16.42])for(const v of [11.1,11.5])rod([a,1,v],[a,1.74,v],.01,0xb9bbbc,K.metal,5);for(const y of [1.36,1.73])box(15.30,16.43,y,y+.015,11.09,11.51,0xc3c5c5,K.steel)
  for(let j=0;j<3;j++){box(15.37+j*.34,15.67+j*.34,1.02,1.045,11.16,11.44,0x3b2a20,K.plastic);box(15.40+j*.34,15.63+j*.34,1.045,1.07,11.19,11.41,0xd59a4c,K.stone)}
  // 焼き台の奥の棚と、段のある台車。
  for(const [a,b] of [[15.11,15.69]]){for(const u of [a,b])for(const v of [12.2,12.76])rod([u,.05,v],[u,1.75,v],.012,0xb9bbbc,K.metal,4);for(let j=0;j<9;j++)box(a,b,.2+j*.17,.215+j*.17,12.2,12.76,0xb9bbbc,K.steel)}
  box(12.40,14.12,.9,1.5,back-.75,back-.05,0x5c5d5f,K.steel);box(12.47,14.05,1.02,1.2,back-.765,back-.75,0x1a1a1b,K.plastic);box(12.47,14.05,1.27,1.44,back-.765,back-.75,0x1a1a1b,K.plastic)
  fridge(11.35,12.35,.8,1.95,.7,0x4a4b4d);chiller(12.02,11.35);tap(11.45,11.12);till(12.97,11.08);small(13.49,14.64,11.02,6);box(14.69,15.01,1,1.08,11.05,11.3,0x3b2a20,K.plastic)
 }
 // 返却口。壁の開口に銀の棚、下はステンレスの板、上に光る看板。
 {
  const {l,r,sill,top}=returns
  box(l,r,F,sill,wallQ-.02,wallQ+.02,0xa9abac,K.steel,'f');box(l-.03,r+.03,sill,sill+.035,wallQ-.12,wallQ+.75,0xc3c5c5,K.steel)
  for(const a of [l,r])wall(a,wallQ+.0,a,12.4,F,top,0xb7b9ba,K.steel);wall(l,12.4,r,12.4,F,top,0x33363a,K.paint);flat(l,r,wallQ,12.4,top,0x9ea0a1,K.steel)
  for(const a of [l+.02,(l+r)/2,r-.02])box(a-.02,a+.02,sill,top,wallQ+.02,wallQ+.06,0xb0b2b3,K.steel)
  for(const y of [1.2,1.52,1.82]){box(l+.02,r-.02,y,y+.02,wallQ+.08,wallQ+.7,0xb0b2b3,K.steel)}
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)box(l+.2+j*.54,l+.62+j*.54,sill+.04+i*.022,sill+.055+i*.022,wallQ+.12,wallQ+.44,i%2?0x30343a:0x4a2d20,K.plastic)
  wall(l,wallQ,r,wallQ,top,2.06,0xaca69c,K.plaster)
  panel(-19.13,-17.22,2.2,2.74,returnSign,{z:wallQ-.02,frame:0xc4cdd6})
  const a=stand.a,w=stand.w/2,z=stand.q0
  box(a-w,a+w,F,1.5,z+.02,z+.09,0x1b1b1c,K.metal,'n');board([a-w,z+.02],[a+w,z+.02],F,1.5,print(120,300,returnStand));box(a-w-.02,a+w+.02,F,F+.03,z,stand.q1,0x1b1b1c,K.metal)
  q.blob(a-w,a+w,z,stand.q1)
 }
 // 店先の立て看板。前の板は後ろへ倒れ、黒い脚で立つ。
 for(const {id,a,w,q0,q1} of boards)at(a,(q0+q1)/2,0,()=>{
  const d=(q1-q0)/2-.02,h=1.17,lean=.27,x=w/2-.02,k=0x1d1d1f
  const P=(s,y)=>[s,y,-d+lean*(y/h)],B=(s,y)=>[s,y,d-(2*d-lean)*(y/h)]
  for(const s of [-x,x]){rod(P(s,F),P(s,h),.014,k,K.metal,4);rod(B(s,F),B(s,h),.012,k,K.metal,4)}
  for(const y of [.05,.2,h-.01])rod(P(-x,y),P(x,y),.012,k,K.metal,4);rod(B(-x,.12),B(x,.12),.012,k,K.metal,4)
  const r=print(222,372,stands[id]),y0=.21,y1=h-.02
  const e=[P(-x+.015,y0),P(x-.015,y0),P(x-.015,y1),P(-x+.015,y1)]
  stamp(e.map(p=>[p[0],p[1],p[2]-.013]),[[0,0],[1,0],[1,1],[0,1]],r,K.print);face(...e.map(p=>[p[0],p[1],p[2]+.012]),0x2a2a2c,K.paint)
  q.blob(-x,x,-d,d,.08,.26)
 })
}
