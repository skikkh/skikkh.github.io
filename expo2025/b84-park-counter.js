// SUNTORY PARK CAFE の台まわり。奥の受取口と調理場、番号の表示、角の給水、右の持帰りの会計と品書き、壁画の面。
// 調理場と持帰りの内側は見えるだけで入れない。人物・商品写真・二次元コード・支払いの操作は作っていない。
import {K,M} from './b84-park-kit.js'
import {BOX,CALL,COUNTER,DECK,FLOOR as F,MONITOR,MURAL,PASS,TAKE,TEAL,TEAL_TOP} from './b84-park-plan.js'
const {PI,sin,cos}=Math
const osb=p=>M(0xcf9f62,K.osb,p),edge=M(0x4b4c4e),steel=M(0xc4c6c5,K.steel),dull=M(0x9a9c9b,K.steel),top=M(0x85888a,K.gloss),white=M(0xeeeeea),black=M(0x1f2023,K.gloss),wave=M(0x57a2bd,K.wave),chrome=M(0xdfe0e0,K.steel),copper=M(0xb98872,K.gloss),wood=p=>M(0xcfa470,K.wood,p)
export const WHITE=M(0xffffff,0),LIT=g=>M(0xffffff,1,g)
// 奥の受取口。合板の前板を灰色の枠で割り、天板の奥に調理場が見える。
export function pass({B,P,at,mobile}){
 const {from,to,deep,y,open}=COUNTER,D=2.9
 B.at(...PASS.o,PASS.t,b=>{
  b.box(from-.04,to+.04,F+y-.04,F+y,-deep-.02,.30,top,{cell:1.4});b.box(from,to,F,F+y-.04,-deep+.02,-deep+.03,osb(.1),{cell:1.1,skip:'yYzxX'});b.face(-deep+.02,from,to,F,F+y-.04,-1,osb(.35),{cell:mobile?2:1})
  for(const x of [from,to])b.side(x,F,F+y-.04,-deep+.02,.0,x===from?-1:1,osb(.6),{cell:1})
  const n=8;for(let i=0;i<=n;i++){const x=from+(to-from)*i/n;b.box(x-.014,x+.014,F,F+y-.04,-deep+.004,-deep+.022,top,{cell:2,skip:'yYZ'})}
  b.box(from,to,F,F+.05,-deep+.006,-deep+.022,top,{cell:2,skip:'yZ'})
  // 前板の棚。灰色の食器入れと黒い調味料の瓶。
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)b.box(6.62+i*.145,6.75+i*.145,F+.52+j*.13,F+.635+j*.13,-deep-.11,-deep+.02,M(i+j===0?0x77787c:0x5d5f65),{cell:2,skip:'Z'})
  b.box(6.58,7.08,F+.495,F+.515,-deep-.13,-deep+.02,top,{cell:2,skip:'Z'});b.box(7.62,8.24,F+.60,F+.62,-deep-.10,-deep+.02,top,{cell:2,skip:'Z'})
  for(let i=0;i<6;i++)b.lathe([7.68+i*.10,F+.62,-deep-.04],[[.028,0],[.030,.09],[.012,.13],[.012,.16]],black,mobile?5:9)
  // 開口の縁と換気の覆い。
  for(const [x0,x1] of open){
   b.box(x0,x1,1.90,2.27,-.06,-.045,steel,{cell:1.2,skip:'Z'});b.flat(x0,x1,-.045,.75,1.90,1,dull,{cell:1.6});b.box(x0,x1,2.255,2.285,-.07,.02,chrome,{cell:2})
   for(const x of [x0,x1])b.box(x-.022,x+.022,F+y,1.90,-.05,.10,chrome,{cell:2,skip:'yY'})
  }
  // 調理場の殻。奥の壁・床・天井・左右。
  const x0=from-.05,x1=to+.6;b.face(D,x0,x1,F,2.75,-1,M(0xcdd4cf),{cell:1.6});b.flat(x0,x1,.02,D,F+.002,1,M(0x7c807f),{cell:1.8});b.flat(x0,x1,.02,D,2.72,-1,M(0xd9dcd8),{cell:1.8});b.side(x0,F,2.75,.02,D,1,M(0xb9bfbb),{cell:1.8});b.side(x1,F,2.75,.02,D,-1,M(0xb9bfbb),{cell:1.8})
  for(const x of [2.7,4.6,6.4,8.0])b.flat(x-.55,x+.55,.95,1.12,2.715,-1,M([1,.97,.90],K.glow,2.1),{cell:3})
  // 作業台・棚・冷蔵庫。写真で見えた並びだけの箱組み。
  b.box(1.9,4.9,F+.02,F+.86,1.15,1.80,steel,{cell:1.5,skip:'y'});b.box(1.9,8.9,F+.02,F+.86,2.25,2.88,dull,{cell:1.8,skip:'yZ'});b.box(5.5,8.2,F+.02,F+.80,.95,1.45,steel,{cell:1.5,skip:'y'})
  for(const yy of [1.38,1.70])b.box(2.0,4.8,yy,yy+.022,1.35,1.72,chrome,{cell:1.6});for(const x of [2.05,3.4,4.75])b.tube([x,F+.86,1.55],[x,1.72,1.55],.014,chrome,5)
  b.box(4.95,5.42,F+.02,2.15,1.6,2.3,steel,{cell:1.4});b.box(8.42,9.05,F+.02,2.05,1.5,2.4,steel,{cell:1.4})
  b.box(7.62,8.02,F+.88,F+1.42,2.30,2.80,black,{cell:2});b.box(7.66,7.98,F+.98,F+1.36,2.292,2.30,M(0x3a3c40,K.gloss),{cell:2,skip:'Z'})
  let s=11;const r=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296,tones=[0xe8e6de,0xc98b56,0xd8d2c4,0x9fb2b8,0xf0efe9]
  for(const [y0,z0,k] of [[1.402,1.38,9],[1.722,1.38,7],[F+.86,1.30,7]])for(let i=0;i<k;i++){const x=2.1+2.6*(i+.2*r())/k,w=.10+.10*r(),h=.07+.13*r();b.box(x,x+w,y0,y0+h,z0,z0+.20,M(tones[(i*3)%5],K.gloss),{cell:3,skip:'y'})}
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)b.lathe([6.55+i*.10,F+.86+j*.13,2.55],[[.030,0],[.037,.12],[.034,.121]],M(0xc7d2d2,K.gloss),mobile?5:8)
  // 天板の上。白い衝立、木の盆、紙ナプキンの籠、透明な容器の代わりに形だけの箱は置かない。
  b.box(5.62,6.50,F+y,F+y+.46,-.06,-.045,M(0xe4e8e9,K.gloss),{cell:2,skip:'y'})
  // 木盆。縁の上面は四隅で斜めに合わせ、底板と接する面は省く。
  for(const [x,z] of [[2.5,-.22],[3.5,-.25],[4.55,-.2],[7.05,-.28]]){
   const base=F+y,rim=base+.012,h=base+.03
   b.box(x-.19,x+.19,base,rim,z-.13,z+.13,wood(x),{cell:2,skip:'y'})
   for(const e of [-1,1]){
    const X=x+e*.19,Z=z+e*.13,xi=x+e*.178,zi=z+e*.118
    b.box(x-.19,x+.19,rim,h,Math.min(Z,zi),Math.max(Z,zi),wood(.4),{cell:2,skip:'yY'})
    b.box(Math.min(X,xi),Math.max(X,xi),rim,h,z-.118,z+.118,wood(.7),{cell:2,skip:'yYzZ'})
    b.quad([[x-e*.19,h,Z],[X,h,Z],[xi,h,zi],[x-e*.178,h,zi]],[0,1,0],[[0,0],[.38,0],[.368,.012],[.012,.012]],wood(.4))
    b.quad([[X,h,Z],[X,h,z-e*.13],[xi,h,z-e*.118],[xi,h,zi]],[0,1,0],[[0,0],[.26,0],[.248,.012],[.012,.012]],wood(.7))
   }
  }
  b.box(6.62,6.80,F+y,F+y+.10,-.20,-.062,M(0xb98d55,K.cloth),{cell:2,skip:'y'})
  // 番号の表示と、白い角棒から下げた木の札。
  // 受取口正面の写真で左右の縁は各々表示幅の約1/80。印刷面の位置・寸法は維持。
  const [v0,v1]=CALL.v,[y0,y1]=CALL.y,rim=(v1-v0)/80
  b.box(v0-rim,v1+rim,y0-rim,y1+rim,-.10,-.035,black,{cell:2})
  for(const [x0,yy,z] of [[7.98,2.44,-.52],[8.32,2.60,-1.32]]){b.box(x0,x0+.76,yy,yy+.20,z-.012,z+.012,osb(x0),{cell:1})
   b.tube([x0-.05,yy+.31,z],[x0+.81,yy+.31,z],.012,white,5);for(const x of [x0+.12,x0+.64]){b.tube([x,yy+.20,z],[x,DECK,z],.008,white,4);b.box(x-.025,x+.025,yy+.285,yy+.335,z-.025,z+.025,wood(x),{cell:1})}}
 })
 P.at(...PASS.o,PASS.t,p=>{
  const [v0,v1]=CALL.v,[y0,y1]=CALL.y;p.print(at.call,[v0,y1,-.102],[v1-v0,0,0],[0,y0-y1,0],[0,0,-1],LIT(1.15))
  p.print(at.handover,[7.98,2.64,-.534],[.76,0,0],[0,-.20,0],[0,0,-1],M(0x4a321f,2));p.print(at.pickup,[8.32,2.80,-1.334],[.76,0,0],[0,-.20,0],[0,0,-1],M(0x4a321f,2))
  // 裏からも読める同じ札。
  p.print(at.handover,[8.74,2.64,-.506],[-.76,0,0],[0,-.20,0],[0,0,1],M(0x4a321f,2));p.print(at.pickup,[9.08,2.80,-1.306],[-.76,0,0],[0,-.20,0],[0,0,1],M(0x4a321f,2))
  p.print(at.man,[.02,2.72,-.006],[1.72,0,0],[0,-2.64,0],[0,0,-1],WHITE,1.2);p.print(at.peaks,[1.75,3.20,-.006],[6.88,0,0],[0,-.91,0],[0,0,-1],WHITE,1.2);p.print(at.lion,[8.63,3.55,-.006],[6.40,0,0],[0,-3.48,0],[0,0,-1],WHITE,1.2)
 })
 P.at(...MURAL.o,MURAL.t,p=>p.print(at.mural,[.02,2.72,-.006],[8.40,0,0],[0,-2.64,0],[0,0,-1],WHITE,1.2))
 P.print(at.left,[.306,3.02,15.66],[0,0,5.90],[0,-2.94,0],[1,0,0],WHITE,1.2)
 P.print(at.right,[19.854,3.35,5.75],[0,0,-1.60],[0,-2.40,0],[-1,0,0],WHITE,1.2)
 // 左の奥の番号表示。壁から腕で持ち出す。
 {const [q0,q1]=MONITOR.q,[y0,y1]=MONITOR.y,a=MONITOR.a,rim=(q1-q0)/80;B.box(a-.035,a+.02,y0-rim,y1+rim,q0-rim,q1+rim,black,{cell:2});B.box(.30,a-.03,2.55,2.72,14.62,14.80,black,{cell:2,skip:'x'});P.print(at.waiting,[a+.022,y1,q0],[0,0,q1-q0],[0,y0-y1,0],[1,0,0],LIT(1.15))}
}
// 角の給水。波板の箱の角をくり抜き、三本の細い蛇口と三つの器の盆が並ぶ。
export function water({B,C,P,at,mobile}){
 const yT=1.96,yC=F+.90,wall=.65,c={cell:mobile?1.2:.5},n=mobile?6:12
 const corner=[13.55,6.36],outer=TEAL.at(1.56,0),inner=TEAL.at(1.56,-wall)
 const shape=[[12.9,5.74],[12.9,6.67],outer,inner,corner,[13.55,5.74]]
 B.slab(shape,yC-.035,yC,M(0xb7a9a4,K.steel),M(0x8f8c8a,K.steel));B.roof(shape,yT,M(0xe8efee),.8)
 B.side(13.55,yC,yT,5.74,6.36,-1,wave,c);B.face(5.74,12.9,13.55,yC,yT,1,wave,c)
 B.at(...TEAL.o,TEAL.t,b=>{b.face(-wall,.3115,1.56,yC,yT,1,wave,c);b.side(1.56,yC,yT,-wall,0,-1,wave,c)
  // 台の下の扉と、水色の枠。
  for(const [x0,x1] of [[.06,.76],[.82,1.52]]){b.box(x0,x1,F+.10,yC-.07,.004,.020,M(0x7fb4c4),{cell:2,skip:'z'});b.face(.027,x0+.05,x1-.05,F+.15,yC-.12,1,M(0xa7c9d1,K.wave),c)}})
 B.box(12.88,12.897,F+.10,yC-.07,5.80,6.60,M(0x7fb4c4),{cell:2,skip:'X'})
 for(const [a,q] of [[13.22,6.12],TEAL.at(.62,-.30),TEAL.at(1.18,-.30)])B.lathe([a,yT-.004,q],[[.001,0],[.05,.0005]],M([1,.95,.86],K.glow,2.2),n)
 // 蛇口。曲がった首の先は手前を向く。
 const tap=(a,q,t)=>B.at(a,q,t,b=>{const p=[];p.push([0,yC,0],[0,yC+.16,0]);const k=mobile?6:12;for(let i=0;i<=k;i++){const e=PI*i/k;p.push([0,yC+.24+.075*sin(e),.075-.075*cos(e)])}p.push([0,yC+.19,.15]);b.path(p,.0125,chrome,mobile?5:9);b.lathe([0,yC,0],[[.036,0],[.036,.006],[.022,.012],[.022,.05],[.013,.06]],chrome,n);b.tube([.02,yC+.075,0],[.085,yC+.085,0],.007,chrome,6);b.lathe([0,yC,.15],[[.001,.002],[.055,.0025],[.055,0]],dull,n);b.box(-.19,-.05,yC,yC+.05,-.03,.03,M(0xd9bfa6,K.rock,.2),{cell:1,skip:'y'})})
 const back=TEAL.t,cups=(a,q,t,tone,seed)=>B.at(a,q,t,b=>{b.box(-.17,.17,yC,yC+.03,-.115,.115,copper,{cell:1,skip:'y'})
  C.at(a,q,t,c=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-.115+i*.077,z=-.072+j*.072,h=.16+.10*((i*7+j*5+seed)%4)/3;c.lathe([x,yC+.03,z],[[.034,0],[.030,h*.5],[.027,h],[.001,h+.001]],M(tone,4,.42),mobile?5:9);if(!mobile)for(let k=1;k<5;k++)c.lathe([x,yC+.03+h*k/5,z],[[.0345,0],[.0345,.004]],M(tone,4,.75),9)}})})
 cups(...TEAL.at(1.28,-.27),back,0xb7d24a,1);tap(...TEAL.at(.94,-.42),back);cups(...TEAL.at(.50,-.24),back,0xe4e0ee,2)
 tap(13.31,6.42,PI/2);cups(13.18,6.12,PI/2,0xb7d24a,3);tap(13.33,5.92,PI/2)
 // 波打つ透明の板と、その文字。
 C.side(13.49,yC+.02,yT-.04,5.78,6.36,-1,M(0xbfe0e8,5,.10),c);C.at(...TEAL.o,TEAL.t,b=>b.face(-wall+.06,.33,1.52,yC+.02,yT-.04,1,M(0xbfe0e8,5,.10),c))
 P.at(...TEAL.o,TEAL.t,p=>p.print(at.water,[1.22,1.74,-wall+.075],[-.62,0,0],[0,-.31,0],[0,0,1],M(0xf4fbfb,2)));P.print(at.water,[13.475,1.70,6.28],[0,0,-.46],[0,-.23,0],[-1,0,0],M(0xf4fbfb,2))
}
// 持帰りの会計。合板の長い台、三つの会計、背の波板の棚、上から下げた五枚の品書き。
export function takeout({B,C,P,at,mobile}){
 const [a0,a1]=TAKE.a,[q0,q1]=TAKE.q,y=F+TAKE.y,[x0,x1,front]=BOX,n=mobile?6:12,cell=mobile?1.8:.9
 B.box(a0-.05,a1,y-.045,y-.004,q0-.03,q1,edge,{cell:2.4,skip:'Y'});B.flat(a0-.05,a1,q0-.03,q1,y,1,osb(.2),{cell});B.face(q0+.02,a0,a1,F,y-.045,-1,osb(.45),{cell});B.side(a0,F,y-.045,q0+.02,q1,-1,osb(.7),{cell})
 for(let i=0;i<=8;i++){const a=a0+(a1-a0)*i/8;B.box(Math.max(a0,a-.02),Math.min(a1,a+.02),F,y-.045,q0-.004,q0+.022,edge,{cell:2,skip:'yYZ'})}
 // 台の左端の折返し。奥は写らないため、低い合板の板だけで閉じる。
 B.box(a0-.012,a0+.012,F,y-.045,q1,front,osb(.15),{cell:1.2,skip:'yzZ'});B.box(a0-.05,a0+.38,y-.045,y,q1,front+.02,osb(.55),{cell:1.2,skip:'z'})
 // 波板の箱の正面。左の袖、上の帯、くぼんだ棚。
 const l=13.80,r=18.10,b0=6.36,h=1.93,o={cell:mobile?1.4:.7}
 B.face(front,x0,l,F,TEAL_TOP,-1,wave,o);B.face(front,r,x1,F,TEAL_TOP,-1,wave,o);B.face(front,l,r,h,TEAL_TOP,-1,wave,o);B.face(b0,l,r,F,h,-1,wave,o);B.side(l,F,h,front,b0,1,wave,o);B.side(r,F,h,front,b0,-1,wave,o);B.flat(l,r,front,b0,h,-1,M(0x6db0c6),o)
 B.box(x0-.02,x1+.02,TEAL_TOP-.03,TEAL_TOP+.012,front-.02,front+.03,M(0x4d8ea6),{cell:3});B.box(l-.02,r+.02,h-.05,h,front-.025,front,M(0x6db0c6),{cell:3,skip:'Z'});B.flat(l+.1,r-.1,b0-.10,b0-.04,h-.007,-1,M([1,.96,.86],K.glow,1.8),{cell:4})
 B.side(x1,F,TEAL_TOP,front,11.24,1,M(0x9dbfc4),o)
 // 棚の台、氷菓の保冷庫、流し、二台の飲料機。
 B.box(l+.004,r-.004,F,F+.86,front+.10,b0,steel,{cell:1.5,skip:'yZ'})
 B.box(14.15,15.55,F+.86,F+1.10,front+.16,b0-.06,M(0x2b2d30,K.gloss),{cell:1.5,skip:'y'});B.at(0,0,0,b=>{for(const a of [14.15,15.52])b.box(a,a+.03,F+1.10,F+1.32,front+.16,b0-.06,black,{cell:2})});B.box(14.15,15.55,F+1.30,F+1.33,front+.42,b0-.06,black,{cell:2})
 C.face(front+.30,14.18,15.52,F+1.10,F+1.30,-1,M(0xbfd0d0,4,.18),{cell:2})
 B.box(15.75,16.15,F+.867,F+.876,front+.20,b0-.15,dull,{cell:2});B.tube([15.95,F+.86,b0-.14],[15.95,F+1.12,b0-.14],.012,chrome,6);B.tube([15.95,F+1.12,b0-.14],[15.95,F+1.10,b0-.34],.012,chrome,6)
 for(const [i,a] of [16.50,17.02].entries()){B.box(a,a+.48,F+.86,F+1.46,b0-.46,b0-.04,M(0xe9ecec,K.gloss),{cell:2,skip:'y'});B.box(a+.04,a+.44,F+.90,F+1.08,b0-.468,b0-.46,black,{cell:2,skip:'Z'});P.print(at['pepsi'+i],[a+.02,F+1.45,b0-.472],[.44,0,0],[0,-.33,0],[0,0,-1],LIT(.95))}
 for(const [a,c,h0] of [[17.58,0xe0b93d,.34],[17.68,0xe0b93d,.28],[17.79,0x7ea6c4,.24],[17.89,0xc7d3da,.22]])B.lathe([a,F+.86,front+.36],[[.034,0],[.043,h0],[.001,h0+.001]],M(c,K.gloss),n)
 // 会計三組。白い台に載る画面と、黒い支払い端末。画面の中身は作らない。
 for(const a of [14.80,16.65,18.25])B.at(a,q0+.32,0,b=>{b.block([0,y+.069,.02],[.24,.13,.20],M(0xf1f1ee,K.gloss),{taper:.80});b.block([-.01,y+.255,.01],[.255,.19,.016],black,{pitch:.42});b.block([-.01,y+.257,-.002],[.225,.16,.014],M(0x35434e,K.gloss),{pitch:.42})
  b.tube([.24,y,.03],[.24,y+.11,.03],.022,black,n);b.block([.24,y+.165,.0],[.085,.17,.034],black,{pitch:.55});b.block([.24,y+.195,-.018],[.066,.075,.012],M(0x5b6a72,K.gloss),{pitch:.55});b.lathe([-.22,y,.02],[[.045,0],[.04,.012],[.012,.03],[.012,.10]],black,n);b.block([-.22,y+.15,-.01],[.045,.13,.06],black,{pitch:-.3})})
 for(const a of [15.62,17.52]){B.box(a-.36,a+.36,y,y+.18,q1-.20,q1-.18,white,{cell:2,skip:'y'});B.box(a-.36,a+.36,y+.175,y+.185,q1-.20,q1-.02,white,{cell:2})}
 for(const a of [15.42,17.30]){B.box(a-.10,a+.10,y,y+.075,q0+.22,q0+.34,wood(a),{cell:1,skip:'y'});B.block([a,y+.095,q0+.28],[.17,.05,.10],white,{taper:.8})}
 // 品書きの吊り棒と五枚の板。
 const rail=q1+.18;B.tube([13.35,2.90,rail],[18.75,2.90,rail],.017,M(0xb7b9b8,K.steel),n)
 for(const [key,a,w,h1,yt] of [['ice',14.81,.82,.79,2.77],['menuJ',15.61,.46,.77,2.74],['logo',16.38,.73,.77,2.73],['menuE',17.10,.42,.73,2.70],['sando',17.79,.68,.73,2.69]]){
  B.box(a-w/2-.012,a+w/2+.012,yt-h1-.012,yt+.012,rail-.03,rail+.03,M(0x2f3033),{cell:2});P.print(at[key],[a-w/2,yt,rail-.032],[w,0,0],[0,-h1,0],[0,0,-1],LIT(1.05))
  for(const e of w>.6?[-.3,.3]:[0]){B.tube([a+e*w,yt,rail],[a+e*w,2.90,rail],.010,steel,5);B.box(a+e*w-.035,a+e*w+.035,2.865,2.935,rail-.035,rail+.035,wood(a+e),{cell:1})}}
 for(const a of [13.35,18.75]){B.tube([a,2.90,rail],[a,DECK,rail],.008,steel,4);B.box(a-.035,a+.035,2.865,2.935,rail-.035,rail+.035,wood(a),{cell:1})}
 // 波板の箱の裏側に貼られた紺の板。
 B.at(...TEAL.o,TEAL.t,b=>b.box(4.4,5.9,F+.55,F+2.05,.004,.022,M(0x1b4fa3),{cell:1.2,skip:'z'}))
}
// 戸の上の切文字と、硝子の入口表示。
export function glassSigns({P,at}){P.print(at.script,[4.50,2.86,-.034],[1.26,0,0],[0,-.33,0],[0,0,-1],M(0xffffff,2));P.print(at.enter,[3.40,2.0,-.010],[.42,0,0],[0,-.30,0],[0,0,-1],M(0xffffff,2))}
