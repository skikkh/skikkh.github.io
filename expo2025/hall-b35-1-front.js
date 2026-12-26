// B35-1 スシロー未来型万博店。正面のガラスと自動扉、受付、LEDの三面、店先の台と手すり。
import * as T from './lib/three.module.min.js'
import {F,front,east,ceiling,eastBays,windowX,mullions,screenZ,screenX,gates,counter,nook,cabinet,shelf,chair,chains,slats,bars,doors,deck,rails,toWorld,origin} from './hall-b35-1-plan.js'
import {reception,guidance,ticket,reader,side,direction,service,entranceText,exitText,banner,caution,monitor,exitSign,logo,studs} from './hall-b35-1-print.js'
import {tone,growth} from './hall-b35-1-room.js'
const {PI,sin,cos,min,max,hypot,round,floor}=Math
const alloy=0xa9aba8,dark=0x25262a,H=ceiling-F
export function lobby(q){
 const {K,mobile,rand,box,flat,wall,face,lathe,limb,path,glassWall,board,top,tilted,print,emit,emitGlass}=q
 const {leaves,spray}=growth(q)
 const dots=print(128,64,studs)
 // ── 自動扉。それぞれ1枚の戸で、開くと隣の窓の裏へ入る。
 q.lift(F)
 for(const [name,[a,b],dx,art,w,h,y]of [['入口の自動扉',doors.entrance,-1.50,print(360,640,entranceText),.60,1.07,.98],['出口の自動扉',doors.exit,1.50,print(300,170,exitText),.36,.204,.97]]){
  const x0=a+.022,x1=b-.022,z=13.47,t=.02
  for(const [u,v]of [[x0,x0+.055],[x1-.055,x1]])box(u,v,.012,2.50,z-t,z+t,alloy,K.metal)
  box(x0+.055,x1-.055,.012,.115,z-t,z+t,alloy,K.metal,'ew');box(x0+.055,x1-.055,2.445,2.50,z-t,z+t,alloy,K.metal,'ew')
  const c=(a+b)/2;board([c-w/2,z+.008],[c+w/2,z+.008],y,y+h,art,40)
  glassWall(x0+.055,z,x1-.055,z,.115,2.445,0)
  emit(name,{dx});emitGlass(name+'のガラス',{dx})
 }
 // ── 正面と東のガラス。既存の不透明な窓面と同じ位置へ置く。
 q.lift(0)
 for(let i=0;i<mullions.length-1;i++){
  const a=mullions[i],b=mullions[i+1],z=front-.052,open=a===doors.exit[0]||a===doors.entrance[0]
  if(!open)glassWall(a,z,b,z,.048,2.833,0);glassWall(a,z,b,z,3.472,4.97,0)
  if(open){box(a+.02,b-.02,F+2.50,2.835,front-.17,front-.02,alloy,K.metal);box(a+.02,b-.02,F-.005,F+.006,front-.18,front+.02,alloy,K.metal,'b')}
 }
 // 戸口の上から庇までの明るい横板
 wall([mullions[0],front+.036],[mullions[4],front+.036],2.815,2.871,0xc9b79a,K.metal)
 for(let i=0;i<eastBays.length-1;i++){const x=east-.052,a=eastBays[i],b=eastBays[i+1];for(const [y,h]of [[.116,3.575],[3.575,3.909],[3.909,5.036]])glassWall(x,a,x,b,y,h,0)}
 emitGlass('正面と東の窓')
 // ── 入口側の床と天井、壁
 q.lift(F)
 flat(screenX[0],windowX+.35,screenZ,front-.05,0,0x74777a,K.stone,1,.7)
 flat(-2.25,windowX+.35,screenZ,front-.05,H,0x1b1a1d,K.ceiling,-1,1.4)
 for(const x of [-.9,2.3,5.4])box(x-.14,x+.14,H-.5,H-.18,screenZ,front-.1,0x4a4450,K.ceiling,'nst')
 for(const [x,z]of [[.4,10.6],[3.2,11.4],[6.7,10]]){box(x-.42,x+.42,H-.10,H-.06,z-.42,z+.42,0xd9d7d2,K.paint,'t');flat(x-.33,x+.33,z-.33,z+.33,H-.103,0x2a292c,K.paint,-1)}
 for(let i=0;i<(mobile?7:15);i++)lathe(-1.7+((i*2.71)%8.6),9.2+((i*1.31)%4),[[H-.012,0],[H-.012,.055]],0xfff0d2,8,K.lamp)
 // 出入口の内側の緑のマットと点状の鋲
 flat(2.95,4.38,12.05,13.30,.006,0x1d6b4a,K.mat);flat(-1.88,-.62,12.35,13.30,.006,0x1d6b4a,K.mat)
 for(let i=0;i<4;i++)top(.05+.6*i,.65+.6*i,10.32,10.62,.008,dots,40)
 const wx=screenX[0]
 // 西の壁。見る人は東から西を向くので、左が南。
 wall([wx,front-.05],[wx,8.5],0,H,0xc9ab84,K.wave,.9)
 box(wx,wx+.012,0,.09,8.5,front-.05,0x54433a,K.wood,'wb')
 box(wx,wx+.03,0,2.08,12.16,12.20,tone.wood,K.wood,'wb');box(wx,wx+.03,0,2.08,13.24,13.28,tone.wood,K.wood,'wb');box(wx,wx+.03,2.04,2.08,12.16,13.28,tone.wood,K.wood,'wb')
 board([wx+.016,12.60],[wx+.016,12.52],1.10,1.62,print(8,32,(c,w,h)=>{c.fillStyle='#dfe3e2';c.fillRect(0,0,w,h)}))
 path([[wx+.012,1.0,13.13],[wx+.06,1.0,13.13],[wx+.06,1.0,13.02]],.011,0x2a2a2c,K.metal,6);box(wx,wx+.014,.90,1.12,13.105,13.155,0x2a2a2c,K.metal,'w')
 const run=print(160,160,exitSign)
 box(wx,wx+.05,2.16,2.38,12.61,12.83,0xe6e8e6,K.paint,'w');board([wx+.053,12.82],[wx+.053,12.62],2.17,2.37,run,30)
 // 客席との境から下がる非常口の表示
 box(-1.36,-1.12,2.96,3.20,8.90,8.95,0xe6e8e6,K.paint);board([-1.34,8.953],[-1.14,8.953],2.98,3.18,run,30);board([-1.14,8.897],[-1.34,8.897],2.98,3.18,run,30)
 for(const x of [-1.32,-1.16])limb([x,3.2,8.925],[x,H,8.925],.006,.006,0x1a1a1b,K.metal,3)
 // ── ガラスの間仕切り。自動扉の位置は開いた状態で示す。
 {
  const y=2.34,z=screenZ,cuts=[screenX[0],...gates.flat(),screenX[1]]
  box(screenX[0],screenX[1],y,y+.12,z-.05,z+.05,tone.wood,K.wood)
  for(const x of cuts.slice(1))box(x-.04,x+.04,0,y,z-.045,z+.045,tone.pale,K.post,'tb')
  for(const [a,b]of [[cuts[0],cuts[1]],[cuts[2],cuts[3]],[cuts[4],cuts[5]]]){if(b-a<.2)continue;glassWall(a,z,b,z,.03,y,1);box(a,b,0,.03,z-.02,z+.02,0x3a3b3e,K.metal,'b')}
  // 開いた戸は隣の固定ガラスに重なる。
  glassWall(-.86,z+.03,.30,z+.03,.03,y-.02,1);glassWall(1.08,z+.03,2.26,z+.03,.03,y-.02,1)
  for(const [a,b]of [[-.86,.30],[1.08,2.26]])for(const x of [a,b])box(x-.018,x+.018,.02,y-.02,z+.018,z+.042,0x3a3b3e,K.metal,'tb')
  glassWall(screenX[1],z,screenX[1],nook.z0-.05,.03,y,1);box(screenX[1]-.05,screenX[1]+.05,y,y+.12,z,nook.z0,tone.wood,K.wood);box(screenX[1]-.02,screenX[1]+.02,0,.03,z,nook.z0,0x3a3b3e,K.metal,'b')
 }
 // ── 入口側の柱と梁
 for(const x of [-.42,2.74])box(x-.06,x+.06,0,H-.1,13.08,13.20,tone.post,K.post,'tb')
 for(const x of [-1.74,1.54,4.0])box(x-.045,x+.045,3.45,3.69,screenZ-.05,13.08,tone.post,K.wood,'ns')
 box(wx,windowX+.3,3.46,3.70,13.08,13.18,tone.post,K.wood,'ew')
 // 縦格子
 for(let i=0,x=slats[0]+.20;x<2.62;i++,x+=.17)box(x,x+.062,.02,2.86,slats[2],slats[3],0xc9a877,K.post,'b')
 box(slats[0]+.008,slats[1]-.008,2.86,2.95,slats[2]-.01,slats[3]+.01,tone.wood,K.wood)
 // 窓の細長い幕。裏の絵は資料がないため無地。
 {const a=mullions[1]+.02,b=mullions[2]-.02,z=13.36;board([a,z+.006],[b,z+.006],.01,2.66,print(520,900,banner,.8));wall([b,z],[a,z],.01,2.66,0xb9beb8,K.paint)}
 // 上の窓の奥に見える英字の看板
 board([1.15,13.36],[5.20,13.36],3.36,4.14,print(1100,210,logo),50)
 for(const x of [1.5,3.2,4.9])limb([x,4.10,13.35],[x,H,13.35],.012,.012,0x55575b,K.metal,4)
 emit('入口側の床と壁')
 // ── 受付台
 {
  const [x0,x1,z0,z1]=counter,black=0x303136
  box(x0+.05,x1-.05,.0,.06,z0+.05,z1-.05,0xffe4b4,K.lamp,'tb');box(x0,x1,.06,.965,z0,z1,black,K.paint)
  for(const y of [.30,.53,.76]){box(x0+.01,x1-.01,y,y+.006,z1,z1+.002,0x18191c,K.paint,'n');box(x1,x1+.002,y,y+.006,z0+.01,z1-.01,0x18191c,K.paint,'w')}
  box(x0-.015,x1+.015,.965,1.0,z0-.015,z1+.015,0x3f3b38,K.stone)
  // 発券端末の傾いた台。前の面に画面と左右の案内札。
  const a=x0+.10,b=a+.74,y0=1.0,y1=1.36,f0=z1-.12,f1=z1-.42,back=z0+.18
  const on=(u,v,o=.004)=>{const l=hypot(y1-y0,f0-f1),n=[(f0-f1)/l,(y1-y0)/l];return [a+u,y0+v*(y1-y0)/l+n[0]*o,f0-v*(f0-f1)/l+n[1]*o]},slope=hypot(y1-y0,f0-f1)
  const plate=(u0,u1,v0,v1,o)=>[on(u0,v0,o),on(u1,v0,o),on(u1,v1,o),on(u0,v1,o)]
  face(...plate(0,b-a,0,slope,0),black,K.paint);flat(a,b,back,f1,y1,black,K.paint);wall([b,back],[a,back],y0,y1,black,K.paint)
  for(const x of [a,b])face([x,y0,f0],[x,y1,f1],[x,y1,back],[x,y0,back],black,K.paint)
  face(...plate(.15,.59,.03,.40,.012),0xf2f1ec,K.paint);tilted(...plate(.18,.56,.06,.37,.016),print(400,300,ticket),30)
  tilted(...plate(.015,.135,.12,.24,.006),print(160,160,side(['スタッフ','呼び出しは','こちら'],'Staff call')));tilted(...plate(.605,.725,.12,.24,.006),print(160,160,side(['再チェックイン','はこちら'],'Re check in')))
  // 立て札
  const z=back+.09;box(a+.04,a+.66,y1,y1+.02,z-.05,z+.05,0xdedfdc,K.paint);box(a+.05,a+.65,y1+.02,y1+.44,z-.012,z+.012,0xeeeeec,K.paint);board([a+.05,z+.014],[a+.65,z+.014],y1+.02,y1+.44,print(600,420,reception))
  const g=b+.10,gz=z0+.42;box(g-.02,g+.56,1.0,1.02,gz-.05,gz+.05,0xdedfdc,K.paint);box(g-.02,g+.56,1.02,1.40,gz-.03,gz+.0,0xeceded,K.paint);board([g+.01,gz+.004],[g+.53,gz+.004],1.025,1.383,print(480,330,guidance))
  top(x1-.34,x1-.16,z1-.40,z1-.06,1.004,print(160,300,reader));box(x1-.312,x1-.188,1.0,1.022,z1-.375,z1-.172,0xf0efec,K.paint,'b');flat(x1-.285,x1-.215,z1-.33,z1-.22,1.024,0x3b3733,K.paint)
  box(g+.02,g+.22,1.0,1.006,z1-.30,z1-.14,0x26262a,K.paint,'b')
 }
 // ── 番号案内の木の箱。下の白い枠の中身は読み取れないため無地。
 {
  const [x0,x1,z0,z1]=cabinet
  box(x0,x1,0,1.38,z0,z1,tone.pale,K.wood,'b');box(x0+.07,x1-.12,1.38,1.98,z0+.02,z1-.05,tone.pale,K.wood,'b')
  board([x0+.09,z1-.046],[x1-.14,z1-.046],1.52,1.93,print(420,300,direction))
  box(x0+.20,x0+.62,.52,.94,z1,z1+.012,0xf1f1ee,K.paint,'n');box(x0+.24,x0+.58,.56,.90,z1+.012,z1+.014,0xc9cdcb,K.paint,'n')
 }
 // ── LEDの三面。西へ開き、南の面は正面のガラス越しにも見える。
 {
  const {x0,x1,z0,z1}=nook,y0=nook.y0-F,y1=nook.y1-F,w=x1-x0,d=z1-z0,n=mobile?3:6
  const sheet=(a,b,u0,u1)=>face([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],0xffffff,K.sea,[[u0,0],[u1,0],[u1,y1-y0],[u0,y1-y0]])
  sheet([x0,z0],[x1,z0],0,w);sheet([x1,z0],[x1,z1],w,w+d);sheet([x1,z1],[x0,z1],w+d,2*w+d)
  for(const [y,h]of [[.13,y0],[y1,y1+.11]]){box(x0-.04,x1+.05,y,h,z0-.05,z0+.05,dark,K.metal);box(x1-.05,x1+.05,y,h,z0+.05,z1-.05,dark,K.metal);box(x0-.04,x1+.05,y,h,z1-.05,z1+.05,dark,K.metal)}
  for(const z of [z0,z1])box(x0-.06,x0+.02,0,H-.9,z-.05,z+.05,dark,K.metal,'b')
  for(const [x,z]of [[x1,z0],[x1,z1]])box(x-.04,x+.06,0,y1,z-.05,z+.05,dark,K.metal,'b')
  // 北と東の面の裏、外の表示器の箱の裏
  wall([x1,z0-.052],[x0,z0-.052],.13,y1+.1,dark,K.paint);wall([x1+.052,z1],[x1+.052,z0],.13,y1+.1,dark,K.paint)
  wall([windowX+.35,11.44],[x1+.05,11.44],0,H,0x1d1e22,K.paint,1.2);wall([x1+.06,front-.05],[x1+.06,11.44],0,H,0x1d1e22,K.paint,1.2)
  // 腰を掛ける黒い横棒
  for(const [a,b,c,e]of bars){limb([a,.70,b],[c,.70,e],.032,.032,0x141416,K.metal,8);for(const [x,z]of [[a,b],[c,e]]){limb([x,0,z],[x,.67,z],.022,.022,0x141416,K.metal,6);lathe(x,z,[[.004,.055],[.02,.05],[.02,0]],0x141416,8,K.metal)}}
  // 上の梁と、そこから垂れる緑
  box(x0-.05,x0+.05,3.05,3.27,z0-.05,z1+.05,0x4a4c55,K.metal)
  box(x0,x1,3.05,3.27,z0-.05,z0+.05,tone.post,K.wood)
  const sprig=q.sprig()
  for(let i=0;i<(mobile?9:20);i++){const t=rand(),on=i%2,x=on?x0:x0+t*w,z=on?z0+t*d:z0;spray(x+(on?-.06:0),3.34,z+(on?0:.06),.24,.24+.34*rand(),sprig[i%3?0:1],0xffffff)}
  leaves([0,1,0],mobile?26:80,u=>[x0+(rand()-.5)*.12,3.28,z0+u*d],.8);leaves([0,1,0],mobile?16:50,u=>[x0+u*w,3.28,z0+(rand()-.5)*.12],.8)
  limb([x0,3.05,z0+.1],[x1+.4,3.1,z1],.004,.004,0xb9b6b0,K.metal,3);limb([x0,3.05,z1],[x1+.4,3.1,z0+.1],.004,.004,0xb9b6b0,K.metal,3)
 }
 // ── 東の窓側。ブラインドとセルフサービスの棚
 {
  const x=windowX+.10
  for(const z of [9.701,11.40])box(windowX-.02,windowX+.13,0,H,z-.045,z+.045,tone.pale,K.post,'tb')
  wall([x,screenZ],[x,9.645],1.4,H-.05,0xc99a62,K.slat,1.2);wall([x,9.757],[x,11.345],1.2,H-.05,0xc99a62,K.slat,1.2)
  const [x0,x1,z0,z1]=shelf
  // 灰色の石目の天板、伏せて重ねた湯のみ、籠。下は開いた棚。見る人は北から南を向くので、左が東。
  box(x0-.01,x1+.01,.90,.94,z0-.02,z1,0x9a9ba0,K.stone);for(const x of [x0,x1-.03])box(x,x+.03,0,.90,z0,z1,tone.pale,K.wood,'tb')
  box(x0+.03,x1-.03,0,.90,z1-.02,z1,tone.wood,K.wood,'tb');box(x0+.03,x1-.03,.50,.53,z0+.02,z1-.02,0x9a9ba0,K.stone);box(x0+.03,x1-.03,.06,.09,z0+.02,z1-.02,tone.pale,K.wood)
  box(x0,x1,.94,1.56,z1-.03,z1-.005,tone.wood,K.wood,'b');board([x0+.86,z1-.034],[x0+.06,z1-.034],1.05,1.517,print(720,420,service))
  box(x0+.05,x0+.39,.94,.955,z0+.03,z0+.29,0x1b1a1b,K.paint,'b');box(x0+.45,x0+.67,.94,1.03,z0+.08,z0+.28,0x3a2a22,K.metal,'b')
  const pile=(x,y,z)=>lathe(x,z,[[y,.037],[y+.018,.0355],[y+.018,.037],[y+.036,.0355],[y+.036,.037],[y+.054,.0355],[y+.054,.037],[y+.118,.029],[y+.121,0]],0xb3a67a,mobile?7:10,K.paint)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(!mobile||(i+j)%2)pile(x0+.095+.083*i,.955,z0+.075+.083*j)
  if(!mobile)for(let i=0;i<4;i++)pile(x0+.10+.085*i,.53,z0+.12)
  lathe(x0+.62,z0+.14,[[.53,.055],[.66,.062],[.665,.05]],0xe6e2d6,10,K.paint);lathe(x0+.78,z0+.14,[[.53,.036],[.62,.038],[.62,.030]],0x1c1b1c,9,K.metal)
  // 子ども用の木の椅子
  const [a,b,c,e]=chair;for(const u of [a+.04,b-.04])for(const v of [c+.04,e-.04])limb([u,0,v],[u,v<c+.1?.86:.55,v],.016,.016,0x8a5a34,K.wood,5)
  box(a+.02,b-.02,.50,.53,c+.02,e-.02,0x96633a,K.wood);box(a+.03,b-.03,.70,.84,c+.03,c+.05,0x96633a,K.wood);box(a+.03,b-.03,.22,.25,e-.06,e-.03,0x96633a,K.wood)
 }
 emit('受付とLEDの部屋');emitGlass('ガラスの間仕切り')
 // ── 庇の木の下面と灯、案内画面、鋲、段の足元灯
 q.lift(0)
 flat(-2.70,5.22,13.63,15.04,2.872,0xd59a5c,K.wood,-1,1.1)
 for(const x of [-1.75,.15,2.05,3.95])lathe(x,14.35,[[2.866,0],[2.866,.045]],0xffe2b0,10,K.night)
 {
  const a=.615,b=1.685,z=14.36,y0=F+1.85,y1=F+2.42,s=.10,back=o=>[[a,y0,z-s-o],[b,y0,z-s-o],[b,y1,z+s-o],[a,y1,z+s-o]]
  tilted(...back(0),print(360,204,monitor),30);const p=back(.05);face(...p,0x1a1b1e,K.metal);const f=back(.002);for(let i=0;i<4;i++)face(f[i],f[(i+1)%4],p[(i+1)%4],p[i],0x1a1b1e,K.metal)
  box(1.11,1.19,F+2.15,2.875,z-.08,z-.03,0x1a1b1e,K.metal,'t')
 }
 for(const [a,b]of [[-1.9,-.4],[2.9,4.4]])for(let i=0;i<2;i++)top(a+.15+.6*i,a+.75+.6*i,14.0,14.3,F+.006,dots,40)
 for(let x=-3.4;x<5.6;x+=.6)top(x,x+.6,15.22,15.52,F+.006,dots,40)
 const {x0,x1,z1,step,back}=deck
 box(x0,x1-.02,F-.045,F-.03,z1-.012,z1-.002,0xffd08a,K.night,'n');box(x1-.012,x1-.002,F-.045,F-.03,back,z1-.02,0xffd08a,K.night,'w')
 // 中央の手すりの札。両側から同じ表示が見える。
 {const x=rails.center[0],art=print(200,70,caution);box(x-.008,x+.008,F+.44,F+.54,15.10,15.39,0x202226,K.paint);board([x+.01,15.39],[x+.01,15.10],F+.44,F+.54,art);board([x-.01,15.10],[x-.01,15.39],F+.44,F+.54,art)}
 emit('庇の下と店先の表示')
}
// ── 店先の台、斜路、手すり、くさり樋。日なたの影を受けるため共通の外部材質を使う。
export function terrace(light,venue,mobile){
 const P=[],N=[],C=[],put=(p,n,k)=>{const [X,Z]=toWorld(p[0],p[2]);P.push(X,p[1],Z);N.push(n[0]*origin[2]-n[2]*origin[3],n[1],n[0]*origin[3]+n[2]*origin[2]);C.push((k>>16&255)/255,(k>>8&255)/255,(k&255)/255)}
 const quad=(a,b,c,d,k)=>{const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hypot(...n)||1;n=n.map(v=>v/l);for(const p of [a,b,c,a,c,d])put(p,n,k)}
 const box=(a,b,y0,y1,c,d,k,bottom=false)=>{quad([a,y0,d],[b,y0,d],[b,y1,d],[a,y1,d],k);quad([b,y0,c],[a,y0,c],[a,y1,c],[b,y1,c],k);quad([b,y0,d],[b,y0,c],[b,y1,c],[b,y1,d],k);quad([a,y0,c],[a,y0,d],[a,y1,d],[a,y1,c],k);quad([a,y1,d],[b,y1,d],[b,y1,c],[a,y1,c],k);if(bottom)quad([a,y0,c],[b,y0,c],[b,y0,d],[a,y0,d],k)}
 const rod=(p,e,r,k,seg=mobile?5:8)=>{
  const d=e.map((v,i)=>v-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=Math.abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m);const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  const at=(c,i)=>{const t=2*PI*i/seg,q=u.map((v,j)=>v*cos(t)+w[j]*sin(t));return [c.map((v,j)=>v+r*q[j]),q]}
  for(let i=0;i<seg;i++){const [a,na]=at(p,i),[b,nb]=at(p,i+1),[c,nc]=at(e,i+1),[f,nf]=at(e,i);for(const [v,g]of [[a,na],[b,nb],[c,nc],[a,na],[c,nc],[f,nf]])put(v,g,k)}
 }
 const slab=0xb4b2ac,joint=0x8b8a86,edge=0x26272a,black=0x232428
 const {x0,x1,z1,step,back,ramp}=deck
 // 台の上面。目地に合わせて 0.9m ごとに割る。
 const paveTop=(a,b,c,d,y)=>{const nx=max(1,round((b-a)/.9)),nz=max(1,round((d-c)/.7));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=a+(b-a)*i/nx,v=a+(b-a)*(i+1)/nx,s=c+(d-c)*j/nz,t=c+(d-c)*(j+1)/nz,m=.004;quad([u,y,t],[v,y,t],[v,y,s],[u,y,s],joint);quad([u+m,y+.0015,t-m],[v-m,y+.0015,t-m],[v-m,y+.0015,s+m],[u+m,y+.0015,s+m],(i*7+j*3)%4?slab:0xadaba5)}}
 paveTop(x0,x1-.06,front+.005,z1-.06,F);paveTop(east+.005,x1-.06,back,front+.005,F)
 box(x0,x1,F-.03,F+.003,z1-.06,z1,edge);box(x1-.06,x1,F-.03,F+.003,back,z1-.06,edge)
 box(x0,x1-.03,0,F-.03,z1-.08,z1-.03,joint);box(x1-.08,x1-.03,0,F-.03,back,z1-.08,joint)
 box(x0,x1+step,F/2-.03,F/2+.002,z1+step-.05,z1+step,edge);box(x1+step-.05,x1+step,F/2-.03,F/2+.002,back,z1+step-.05,edge)
 quad([x0,F/2,z1+step-.05],[x1+step-.05,F/2,z1+step-.05],[x1+step-.05,F/2,z1-.05],[x0,F/2,z1-.05],slab);quad([x1-.05,F/2,z1-.05],[x1+step-.05,F/2,z1-.05],[x1+step-.05,F/2,back],[x1-.05,F/2,back],slab)
 box(x0,x1+step-.02,0,F/2-.03,z1+step-.07,z1+step-.02,joint);box(x1+step-.07,x1+step-.02,0,F/2-.03,back,z1+step-.07,joint)
 quad([x0,0,z1+step],[x0,F/2,z1+step],[x0,F/2,z1],[x0,0,z1],joint);quad([x0,0,z1],[x0,F,z1],[x0,F,front],[x0,0,front],joint)
 quad([ramp[0],.002,ramp[2]],[x0,F+.001,ramp[2]],[x0,F+.001,front+.005],[ramp[0],.002,front+.005],slab);quad([ramp[0],0,ramp[2]],[x0,0,ramp[2]],[x0,F,ramp[2]],[ramp[0],.002,ramp[2]],joint)
 // 黒い手すり。支柱は床から立て、笠木は段に沿って下げる。
 const base=(x,z)=>x<x0?F*(x-ramp[0])/(x0-ramp[0]):z>z1+step?0:z>z1?F/2:F
 for(const [name,[a,c,b,d]]of Object.entries(rails)){
  const l=hypot(b-a,d-c),n=max(1,round(l/1.15)),at=t=>[a+(b-a)*t,c+(d-c)*t],y=(x,z)=>base(x,z)+.86
  let prev
  for(let i=0;i<=n;i++){const [x,z]=at(i/n),top=[x,y(x,z),z];rod([x,base(x,z)-.01,z],top,.017,black);if(prev){rod(prev,top,.019,black);if(name!=='guard'&&name!=='side')rod([prev[0],prev[1]-.28,prev[2]],[x,top[1]-.28,z],.013,black)}prev=top}
 }
 // くさり樋と黒い排水桝
 for(const [x,z]of chains){
  box(x-.17,x+.17,F-.002,F+.012,z-.17,z+.17,0x1d1e20);const n=mobile?18:36,h=(2.88-F-.03)/n
  for(let i=0;i<n;i++){const y=F+.03+i*h,s=mobile?4:6,r0=.014,r1=.036;for(let j=0;j<s;j++){const p=2*PI*j/s,e=2*PI*(j+1)/s,m=(p+e)/2;quad([x+r0*cos(p),y,z+r0*sin(p)],[x+r1*cos(p),y+h*.86,z+r1*sin(p)],[x+r1*cos(e),y+h*.86,z+r1*sin(e)],[x+r0*cos(e),y,z+r0*sin(e)],black)}}
 }
 const g=new T.BufferGeometry(),n=P.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*n),2));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1));g.computeBoundingSphere()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,35));m.name='B35-1 店先の台と手すり';m.userData.group=35
 return m
}
