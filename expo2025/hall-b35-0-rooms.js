// B35-0 まねき食品　イートインの客席・受け取り口・厨房。
// 竣工写真2枚（客席の正面と斜め）の消失点から、柱・机・梁・開口の位置を求めた。推定の範囲は調査/返却を参照。
import {F,K} from './hall-b35-0-kit.js'
import * as D from './hall-b35-0-print.js'
export const L=-5.72,back=-9.5,inner=3.42,lobby=3.56,ceil=3.95,beam=3.5
const board=0x9d817d,boardDark=0x86696a,comb=0xb99a68,pine=0xdfbd8a,pineLight=0xe6c899,olive=0x9b8f72,oliveDark=0x867b61,white=0xeeeae6,steel=0xb4bcc2
export const posts=[1.16,-1.11,-3.85,-5.67].flatMap(v=>[-3.595,-.695].map(u=>[u,v]))
const tables=[[1.43,.67],[-.87,-1.64],[-3.65,-4.41],[-5.55,-6.3]],rear=[-5.5,-3.74,-1.99,-.26]
export function dining(q){
 const {box,timber,flat,wall,face,siding,rod,hoop,lathe,print,top,stop,blob,stamp,at,rand,mobile}=q
 // 床と壁。左と奥は白、右の奥だけ土壁色。
 flat(L,5.72,back,lobby,F,0xc9cac6,K.slab)
 wall(L,inner,L,back,.74,ceil,white);wall(L,inner,L,back,F,.74,0x8f8b82,K.stucco)
 wall(L,back,1.2,back,F,ceil,white);wall(1.2,back,1.2,-6.35,F,ceil,oliveDark,K.stucco)
 flat(L,1.46,back,inner,ceil,0xd9a86a,K.ply)
 // 入口側の壁。入る口と帰り口を空ける。
 for(const [a,b,y] of [[L,-3.45,F],[-2.5,-.44,F],[.93,1.46,F],[-3.45,-2.5,2.36],[-.44,.93,2.36]])siding(a,inner,b,inner,y,ceil,[0,-1],pine)
 for(const [a,b] of [[-3.45,-2.5],[-.44,.93]]){for(const u of [a,b])timber(u-.025,u+.025,F,2.36,inner-.03,lobby+.03,pineLight);timber(a,b,2.33,2.39,inner-.03,lobby+.03,pineLight)}
 // 柱、柱の列に沿う大梁、壁から壁への小梁。中央の白い天井に当たる所は途切れる。
 const shaft=[-3.95,-.33,-4.2,-.8]
 for(const [u,v] of posts){timber(u-.075,u+.075,F,v<-.8&&v>-4.2?3.28:beam,v-.075,v+.075,pineLight);stop(u-.075,u+.075,v-.075,v+.075);blob(u-.075,u+.075,v-.075,v+.075,.08,.3)}
 for(const u of [-3.595,-.695])for(const [a,b] of [[back,shaft[2]],[shaft[3],inner]])timber(u-.06,u+.06,beam,ceil,a,b,pine)
 for(let i=0;i<13;i++){
  const v=2.34-.91*i;if(v<back+.1)break
  const inside=v<shaft[3]+.06&&v>shaft[2]-.06
  for(const [a,b] of inside?[[L,shaft[0]],[shaft[1],1.46]]:[[L,-3.655],[-3.535,-.755],[-.635,v<-6.35?1.2:1.46]])timber(a,b,beam,ceil,v-.06,v+.06,pine)
 }
 // 竹を吊った明るい吹き抜け。下端の縁、内側の白壁、埋込灯まで分ける。
 const [a,b,c,d]=shaft,[e,f,g,h]=[-3.27,-1.01,-3.02,-1.48],y=3.28
 for(const s of [[a,b,h,d],[a,b,c,g],[a,e,g,h],[f,b,g,h]])flat(...s,y,0xf3f1ee)
 wall(a,d,b,d,y,ceil,0xe7e4e2);wall(b,c,a,c,y,ceil,0xe7e4e2);wall(a,c,a,d,y,ceil,0xe7e4e2);wall(b,d,b,c,y,ceil,0xe7e4e2)
 for(const s of [[e,h,f,h],[f,g,e,g],[e,g,e,h],[f,h,f,g]]){wall(...s,y,3.5,0xf6f3ee);wall(...s,3.5,4.2,0xffffff,K.lamp)}
 flat(e,f,g,h,4.2,0xfffdf6,K.lamp)
 for(const [n,v] of [[4,-1.13],[4,-3.62]])for(let i=0;i<n;i++)downlight(q,-3.0+.57*i,y,v)
 for(const u of [-3.6,-.68])for(const v of [-1.86,-2.64])downlight(q,u,y,v)
 for(let i=0;i<7;i++)for(let j=0;j<(mobile?5:7);j++){const u=-2.66+.173*i+.02*(rand()-.5),v=-2.72+(mobile?.27:.18)*j+.02*(rand()-.5);rod([u,2.80+.10*Math.sin(i*.9+j*.55)+.07*rand(),v],[u,4.18,v],.0125,i%3?0xdcb676:0xcfa562,K.bamboo,mobile?5:6)}
 // 左の壁沿いの長い棚席と、避難口の手前の仕切り。
 timber(L,L+.41,.70,.765,-6.62,inner,pineLight);stop(L,L+.41,-6.7,inner)
 timber(L,L+.6,F,1.1,-6.69,-6.64,pineLight);stop(L,L+.6,-6.72,-6.62)
 for(let i=0;i<13;i++)stool(q,L+.60,2.42-.66*i,-Math.PI/2,i)
 // 四人掛けの単位を横へ並べた机。両側に腰掛け。
 const marks=['ま','ね','き']
 tables.forEach(([v1,v0],n)=>{
  for(let i=0;i<4;i++)table(q,-3.5+.68*i,v0,v1,i===3?marks[(n+1)%3]:null)
  for(let i=0;i<4;i++){stool(q,-3.16+.68*i,v1+.03,0,i+n);stool(q,-3.16+.68*i,v0-.03,Math.PI,i+n+1)}
  stop(-3.5,-.78,v0-.23,v1+.23);blob(-3.5,-.78,v0,v1,.16,.4)
 })
 for(const [n,u] of rear.entries()){for(let i=0;i<2;i++){table(q,u+.68*i,-8.38,-7.62,i?marks[n%3]:null);stool(q,u+.34+.68*i,-7.57,0,n+i)}stop(u,u+1.36,-8.4,-7.36);blob(u,u+1.36,-8.38,-7.62,.16,.4)}
 // 奥の壁に付いた長椅子と板の背。
 timber(L,1.2,.40,.45,back,-9.07,pineLight);timber(L,1.2,F,.40,-9.11,-9.08,pine);timber(L,1.2,.45,1.0,back,back+.025,pineLight);stop(L,1.2,back,-9.05)
 hoops(q);door(q)
 // 壁の上の映像。左の長い面と奥の面でつながる竹林。
 const p=print(1500,150,D.grove(71)),r=print(800,150,D.grove(43))
 stamp([[L+.012,2.23,inner-.12],[L+.012,2.23,back],[L+.012,3.46,back],[L+.012,3.46,inner-.12]],[[0,0],[1,0],[1,1],[0,1]],p,K.lit)
 stamp([[L,2.23,back+.012],[1.2,2.23,back+.012],[1.2,3.46,back+.012],[L,3.46,back+.012]],[[0,0],[1,0],[1,1],[0,1]],r,K.lit)
 fittings(q)
}
function downlight({lathe},u,y,v){lathe(u,v,[[y-.004,.052],[y-.004,.036]],0xd8d6d2,10);lathe(u,v,[[y-.003,.036],[y-.002,0]],0xfffaf0,10,K.lamp)}
// 段ボールの芯材を挟んだ板の机。天板・左右の板・中の仕切り・小口。
function table(q,u,v0,v1,mark){
 const {box,face,print,stamp}=q,w=.672,y=.74,t=.028,m=(v0+v1)/2
 box(u,u+w,y-t,y,v0,v1,0xb79c98);box(u,u+t,F,y-t,v0,v1,board);box(u+w-t,u+w,F,y-t,v0,v1,board);box(u+t,u+w-t,F,y-t,m-.012,m+.012,boardDark)
 for(const [v,s] of [[v1+.0015,1],[v0-.0015,-1]]){
  face([u,y-t,v],[u+w,y-t,v],[u+w,y,v],[u,y,v],comb,K.comb,[[0,0],[0,w],[t,w],[t,0]])
  for(const a of [u,u+w-t])face([a,F,v],[a+t,F,v],[a+t,y-t,v],[a,y-t,v],comb,K.comb)
 }
 if(mark){const p=glyph(q,mark);stamp([[u+w+.0015,.33,m+.18],[u+w+.0015,.33,m-.12],[u+w+.0015,.63,m-.12],[u+w+.0015,.63,m+.18]],[[0,0],[1,0],[1,1],[0,1]],p,K.cut)}
}
function glyph(q,ch){const c=q.glyphs??={};return c[ch]??=q.print(120,120,D.mark(ch))}
function stool(q,u,v,angle,n){
 const {at,box,face,stamp}=q
 at(u,v,angle,()=>{
  const w=.18,d=.17,y=.43,t=.024
  box(-w,w,y-t,y,-d,d,0xb0928f);box(-w,-w+t,F,y-t,-d,d,board);box(w-t,w,F,y-t,-d,d,board)
  for(const s of [-1,1]){face([-w+t,F,s*(d-.035)],[w-t,F,s*(d-.035)],[w-t,y-t,s*(d-.035)],[-w+t,y-t,s*(d-.035)],boardDark);const e=s*(d+.0015);face([-w,y-t,e],[w,y-t,e],[w,y,e],[-w,y,e],comb,K.comb,[[0,0],[0,2*w],[t,2*w],[t,0]]);for(const a of [-w,w-t])face([a,F,e],[a+t,F,e],[a+t,y-t,e],[a,y-t,e],comb,K.comb)}
  const p=glyph(q,['ま','ね','き'][n%3]),e=w+.0015
  stamp([[e,.2,.085],[e,.2,-.085],[e,.37,-.085],[e,.37,.085]],[[0,0],[1,0],[1,1],[0,1]],p,K.cut)
  q.blob(-w,w,-d,d,.09,.34)
 })
}
// 曲げわっぱの底に「ありがとう」の各国語。左は5段、奥は4段、右奥は4段。
function hoops(q){
 const {hoop,face,print,mobile}=q,inks=[...D.words,'','',''].map(s=>print(100,100,D.word(s))),rows=[1.95,1.717,1.483,1.25,1.017]
 let k=0
 const put=(c,n,t,y)=>{
  hoop([c[0],y,c[1]],n,t,.077,.058,0xdcb984,inks[k++*7%inks.length])
  // 上の灯が壁へ落とす、輪の長い影。
  const at=(x,z)=>[c[0]+t[0]*x+n[0]*.003,z,c[1]+t[1]*x+n[1]*.003],r=.072,z=y-.115,seg=mobile?4:7,o=[at(-r,y),at(r,y)];for(let i=0;i<=seg;i++){const e=Math.PI*i/seg;o.push(at(r*Math.cos(e),z-r*Math.sin(e)))}
  for(let i=1;i<o.length-1;i++)face(o[0],o[i],o[i+1],null,n[0]===-1?0x776c55:0xd3ccc6)
 }
 for(let i=0,v=3.14;v>back+.12;i++,v-=.26){if(v<-6.72&&v>-7.8)continue;for(let j=i%2;j<5;j+=2)put([L,v],[1,0],[0,-1],rows[j])}
 for(let i=0,u=L+.2;u<1.1;i++,u+=.26)for(let j=i%2;j<4;j+=2)put([u,back],[0,1],[1,0],rows[j])
 for(let i=0,v=back+.2;v<-7.6;i++,v+=.26)for(let j=i%2;j<4;j+=2)put([1.2,v],[-1,0],[0,1],rows[j])
}
// 左奥の避難口。会期中の写真に写る灰色の扉と緑の灯。
function door(q){
 const {box,stamp,print,rod}=q,a=-7.66,b=-6.82
 box(L,L+.03,F,2.03,a-.05,b+.05,0xdedbd7);box(L+.03,L+.045,F,1.98,a,b,0xa9a49f);box(L+.045,L+.055,.95,1.12,a+.06,a+.1,0x4a4a4b,K.metal);rod([L+.075,1.02,a+.08],[L+.075,1.02,a+.2],.009,0xc4c6c8)
 const p=print(200,100,D.exit);box(L+.012,L+.05,2.06,2.26,-7.45,-7.05,0xe9ece9);stamp([[L+.052,2.07,-7.06],[L+.052,2.07,-7.44],[L+.052,2.25,-7.44],[L+.052,2.25,-7.06]],[[0,0],[1,0],[1,1],[0,1]],p,K.lit)
}
// 空調、投影機、配線レールの灯、丸ダクト、音響、感知器。
function fittings(q){
 const {box,flat,at,rod,lathe,face,mobile}=q
 for(const v of [.98,-2.21,-5.4])for(const u of [-4.62,.32]){box(u-.52,u+.52,3.37,3.6,v-.36,v+.36,0x4c4a44);box(u-.54,u+.54,3.32,3.37,v-.38,v+.38,0xe9eaea);flat(u-.42,u+.42,v-.16,v+.16,3.317,0xd4d6d7);for(const s of [-1,1]){flat(u-.44,u+.44,v+s*.27-.05,v+s*.27+.05,3.316,0x3e4042);flat(u-.44,u+.44,v+s*.24-.006,v+s*.24+.006,3.313,0xeff0f0)}}
 const caster=(u,v,t)=>at(u,v,t,()=>{box(-.15,.15,3.27,3.37,-.15,.15,0xeceded);box(-.12,.12,3.37,3.385,-.1,.1,0xd0d2d3);rod([0,3.38,0],[0,3.6,0],.018,0xd5d6d7);lathe(.06,.151,[[3.29,.0],[3.3,.0]],0x22252a,6);face([.02,3.285,.1515],[.1,3.285,.1515],[.1,3.352,.1515],[.02,3.352,.1515],0x2a2e35);for(let i=0;i<4;i++)face([-.13,3.29+.017*i,.1512],[-.03,3.29+.017*i,.1512],[-.03,3.297+.017*i,.1512],[-.13,3.297+.017*i,.1512],0xa8abad)})
 for(const v of [1.9,-.35,-4.45,-7.2])caster(-3.86,v,-Math.PI/2)
 for(const u of [-2.9,-.45])caster(u,-6.98,Math.PI)
 for(const [u,v] of [[-4.1,2.0],[-1.0,-.62],[-3.1,-.62],[.1,-6.9],[-4.2,-6.1]]){box(u-.13,u+.13,3.28,3.42,v-.1,v+.1,0xf0f0ef);rod([u,3.42,v],[u,3.55,v],.012,0xdcdcdb)}
 for(const v of [1.88,.06,-5.32,-7.14])for(const u of [-4.6,-2.1,.45]){
  box(u-.62,u+.62,3.84,3.86,v-.016,v+.016,0xe6e6e4)
  for(let i=-1;i<2;i++){const x=u+i*.42;lathe(x,v,[[3.66,.034],[3.8,.034],[3.84,.012]],0xeeeeec,8,K.metal);lathe(x,v,[[3.659,.034],[3.664,.026]],0xe2e2df,8);lathe(x,v,[[3.665,.027],[3.666,0]],0xfff6e4,8,K.lamp)}
 }
 for(const v of [2.8,-1.75,-6.3])rod([L,3.68,v],[-4.3,3.68,v],.075,0xb9bdc0,K.metal,mobile?8:12)
 for(const [u,v] of [[-2.1,1.0],[-2.1,-5.0],[.5,-1.6]])lathe(u,v,[[3.95,.05],[3.925,.05],[3.905,.03],[3.905,0]],0xf3f3f1,10)
 lathe(L+.12,3.2,[[3.5,.05],[3.44,.05],[3.4,.03],[3.385,0]],0x33353a,10,K.metal)
}
const armours=[['L',-4.2,0xb72a2c,0xd7a53b],['U',-3.82,0x24242a,0xc79a3a],['L',-3.44,0xc89b3e,0xe0b95a],['U',-3.05,0x5f9a45,0xd2b04c],['L',-2.68,0xe3e4e6,0x26304f],['U',-2.31,0x2e2722,0xc79a3a],['L',-1.93,0xc97f86,0xc9a24a],['L',-1.12,0x2b3b9a,0xd2a83e],['U',-.74,0xa52129,0xd2a83e],['L',-.36,0x8d9094,0x2a2b2f],['U',.03,0x2277b9,0xd2933b],['L',.4,0xb3282c,0xd2a83e],['U',.78,0xd0a53a,0x2a2b2f],['L',1.16,0x26262b,0x9a8240]]
// 受け取り口と甲冑の壁、返却口、厨房。
export function kitchen(q){
 const {box,timber,flat,wall,face,rod,lathe,pane,print,stamp,stop,at,mobile}=q,u=1.12,s=1.46
 // 前へ出た腰壁と、段になった庇。上は奥へ下がり、隠した灯で照らす。
 const plaster=(v0,v1,y0,y1,a=u,b=1.36,k=olive)=>box(a,b,y0,y1,v0,v1,k,K.stucco)
 plaster(-4.32,inner,F,.90);plaster(-4.32,-4.12,.90,1.83);plaster(.76,1.5,.90,1.83);plaster(2.3,inner,.90,1.83)
 plaster(-4.32,inner,1.83,2.0,1.17,1.40,oliveDark);plaster(-4.32,inner,2.0,2.15,u,1.40,olive);plaster(-6.35,inner,2.15,2.30,1.03,1.46,oliveDark)
 face([1.07,2.302,-6.33],[1.07,2.302,inner-.02],[s,2.302,inner],[s,2.302,-6.35],0xfff1d0,K.lamp)
 wall(s,-6.35,s,inner,2.30,ceil,0xa99b7a,K.stucco);wall(1.2,-6.35,s,-6.35,2.3,ceil,oliveDark,K.stucco)
 stop(1.0,5.72,-4.32,inner)
 // 返却口。上下の鋼板の間に棚が見える。
 wall(1.2,-6.35,1.2,-6.28,F,2.15,olive,K.stucco);box(1.2,1.24,1.55,2.13,-6.28,-5.06,steel,K.steel);box(1.2,1.24,.05,1.02,-6.28,-5.06,0xa39da0,K.steel)
 for(const y of [1.05,1.28])box(1.22,1.75,y,y+.02,-6.26,-5.08,0xaeb7bd,K.steel);wall(1.76,-6.28,1.76,-5.06,1.02,1.55,0x84a3b5,K.steel)
 box(1.17,1.42,F,2.15,-5.06,-4.98,olive,K.stucco);stop(1.17,5.72,back,-4.98)
 // 返却口と受け取り口の間の従業員の入口。
 wall(1.95,-4.98,1.95,-4.32,F,2.15,0x8a8d90);wall(1.36,-4.98,1.95,-4.98,F,2.15,olive,K.stucco);wall(1.95,-4.32,1.36,-4.32,F,2.15,olive,K.stucco);flat(1.2,1.95,-4.98,-4.32,2.15,oliveDark);stop(1.3,1.95,-4.98,-4.32)
 // 受け取りの長い木の台、透明板、小窓。
 timber(.98,1.62,.90,.96,-4.12,.76,pineLight);timber(1.02,1.58,.90,.96,1.5,2.3,pineLight);stop(.96,1.3,-4.14,.78);stop(1.0,1.3,1.5,2.3)
 pane(1.34,-4.05,1.34,.12,.965,1.2);for(const v of [-4.05,-2.66,-1.27,.12])rod([1.34,.96,v],[1.34,1.21,v],.016,0xc7ccd0,K.metal,8)
 for(const v of [-3.5,-2.5,-1.5,-.5,.4,1.9])lathe(1.27,v,[[1.828,.035],[1.827,0]],0xfff7e8,8,K.lamp)
 const sign=(p,a,b,y0,y1,x=1.118)=>stamp([[x,y0,a],[x,y0,b],[x,y1,b],[x,y1,a]],[[0,0],[1,0],[1,1],[0,1]],p,K.cut)
 sign(print(620,50,D.pickup),-3.72,-2.42,2.02,2.125);sign(print(260,46,D.tray),-6.2,-5.5,1.97,2.07,1.196);sign(print(300,46,D.unreadSign),-.5,.35,2.03,2.12);sign(print(300,46,D.unreadSign),2.45,3.1,1.66,1.75);
 const cube=print(340,389,D.cube);for(const v of [-5.36,2.08])stamp([[s-.03,2.55,v-.37],[s-.03,2.55,v+.37],[s-.03,3.40,v+.37],[s-.03,3.40,v-.37]],[[0,0],[1,0],[1,1],[0,1]],cube,K.cut)
 for(const [r,v,k,g] of armours)armour(q,s,v,r==='U'?3.02:2.58,k,g)
 // 台の端の青い精算機。
 at(1.22,.42,-Math.PI/2,()=>{box(-.17,.17,.965,1.0,-.17,.19,0xdfe1e4);box(-.155,.155,1.0,1.26,-.15,.13,0x2146a8);face([-.155,1.26,.13],[.155,1.26,.13],[.14,1.47,.0],[-.14,1.47,.0],0xeceef0);face([-.125,1.28,.123],[.125,1.28,.123],[.115,1.44,.022],[-.115,1.44,.022],0x2c3846);box(-.14,.14,1.26,1.47,-.15,0,0xe6e8ea);box(-.05,.11,1.17,1.2,.13,.136,0x14181f);box(-.12,-.08,1.17,1.2,.13,.138,0xc9ccd0,K.metal);box(-.1,.1,1.02,1.06,.13,.15,0x16275c)})
 cooking(q)
}
// 小さな甲冑。兜・前立・面・胴・袖・草摺を別の形で組み、台座の小板まで付ける。
function armour(q,u,v,y,k,g){
 const {at,box,face,lathe,rod}=q,dark=0x211f22
 at(u-.07,v,-Math.PI/2,()=>{
  lathe(0,0,[[y-.02,.07],[y,.07],[y,0]],0xd9c59b,8)
  // 草摺は四枚に分かれて裾が開く。
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=-.85+.57*i,b=a+.5,r=.055+.012*j,e=r+.012,y1=y+.125-.035*j,y0=y1-.033,p=(t,o,z)=>[o*Math.sin(t),z,o*Math.cos(t)];face(p(a,e,y0),p(b,e,y0),p(b,r,y1),p(a,r,y1),j%2?k:k-0x0a0a0a&0xffffff)}
  lathe(0,0,[[y+.11,.052],[y+.18,.06],[y+.235,.05]],k,9);box(-.03,.03,y+.13,y+.22,.05,.062,dark);face([-.012,y+.12,.064],[.012,y+.12,.064],[.02,y+.24,.05],[-.02,y+.24,.05],0xe5ddc8)
  for(const s of [-1,1])for(let j=0;j<3;j++){const x=s*(.062+.012*j),a=y+.235-.037*j;face([x,a,-.035],[x,a,.045],[x+s*.018,a-.035,.05],[x+s*.018,a-.035,-.04],k)}
  box(-.026,.026,y+.245,y+.285,-.02,.032,dark);lathe(0,0,[[y+.275,.052],[y+.305,.045],[y+.335,.024],[y+.342,0]],dark,9,K.metal)
  for(const s of [-1,1]){face([s*.03,y+.27,-.03],[s*.07,y+.262,.01],[s*.074,y+.292,.018],[s*.036,y+.3,-.02],k);face([s*.004,y+.3,.05],[s*.016,y+.3,.05],[s*.058,y+.375,.055],[s*.046,y+.375,.055],g,K.metal);face([s*.046,y+.372,.055],[s*.058,y+.375,.055],[s*.052,y+.4,.056],null,g,K.metal)}
 })
}
function cooking(q){
 const {box,flat,wall,rod,lathe,face,mobile}=q,a=1.36,b=4.4,v0=-4.32,v1=inner,blue=0x9fb4c2
 // 厨房の壁と天井。持ち帰り側の窓からも同じ室内が見える。
 wall(b,v0,b,v1,F,2.6,blue,K.steel);wall(a,v0,b,v0,F,2.29,0xe9ecee);wall(1.47,v0,b,v0,2.29,2.6,0xe9ecee);flat(1.47,b,v0,v1,2.6,0xdfe2e3);wall(4.4,lobby-.02,5.6,lobby-.02,F,2.6,0xdfe2e3)
 box(3.0,3.8,F,2.05,v0+.01,v0+.03,0x1f4d45);for(let i=0;i<5;i++){box(2.2,2.8,2.585,2.6,-3.6+1.5*i,-2.5+1.5*i,0xf7f8f8,K.lamp)}
 // 内側の作業台。鍋・保温釜・流し。
 box(1.66,2.3,.82,.86,-4.0,1.3,steel,K.steel);box(1.7,2.26,.3,.33,-4.0,1.3,steel,K.steel);for(const v of [-3.95,-1.4,1.25])for(const u of [1.7,2.26])rod([u,F,v],[u,.82,v],.02,0xaab2b7,K.metal,6)
 for(const v of [-.55,-.05]){lathe(1.98,v,[[.86,.19],[1.12,.2],[1.14,.21],[1.17,.2],[1.2,.1],[1.21,0]],0xc6cbcf,14,K.metal);rod([1.9,1.22,v],[2.06,1.22,v],.012,0x222428);box(1.77,1.8,1.05,1.12,v-.06,v+.06,0x26282b)}
 box(1.8,2.2,.865,.875,.35,1.05,0x7f8b92,K.steel)
 // 奥の加熱台、寸胴、蛇口、換気の覆い。
 box(3.72,4.38,F,.84,-3.6,2.9,steel,K.steel);box(4.3,4.39,.84,1.12,-3.6,2.9,0xa9b4ba,K.steel)
 for(let i=0;i<6;i++){const v=-1.5+.52*i;lathe(4.02,v,[[.84,.19],[1.11,.19],[1.12,.205],[1.13,.19],[1.12,.17],[1.11,0]],0xd1d5d8,14,K.metal);rod([4.02,1.0,v-.22],[4.02,1.0,v-.19],.02,0xd1d5d8)}
 for(const v of [-1.1,.2,1.5]){rod([4.3,1.1,v],[4.3,1.32,v],.012,0xd8dcde,K.metal);rod([4.3,1.32,v],[4.02,1.3,v],.012,0xd8dcde,K.metal)}
 for(const v of [-2.9,-2.2])box(3.8,4.3,.84,1.06,v-.28,v+.28,0x4b5054,K.steel)
 box(3.5,4.39,2.02,2.5,-2.6,2.4,0xaeb9bf,K.steel);flat(3.55,4.34,-2.55,2.35,2.015,0x6f7b82)
 // 椀の棚。赤と黒の椀を重ねる。
 for(const y of [1.24,1.5,1.76]){box(1.9,2.24,y,y+.02,-3.9,.9,0xb9c1c6,K.steel)}
 for(const v of [-3.88,-2.3,-.7,.88])for(const u of [1.92,2.22])rod([u,.86,v],[u,1.98,v],.01,0xc3c9cd,K.metal,5)
 for(let i=0;i<(mobile?9:15);i++){const v=-3.6+(mobile?.48:.29)*i,n=3+i%3,red=i%4<2;for(let j=0;j<n;j++)lathe(2.06,v,[[1.27+.028*j,.035],[1.3+.028*j,.082],[1.315+.028*j,.086]],red?0xb8261f:0x1f1d1f,10,K.metal)}
 for(let i=0;i<8;i++)rod([2.06,1.78,-3.4+.42*i],[2.06,1.88,-3.4+.42*i],.05,i%3?0xe9ebea:0xd5b98a,K.paint,8)
 // 持ち帰り側の窓の内の棚。包材と調味料。
 for(const [u,n] of [[2.98,3],[4.28,3]])for(let j=0;j<n;j++){const y=1.0+.28*j;box(u-.3,u+.3,y-.015,y,2.75,3.1,0x7b5a3b,K.wood);for(let i=0;i<5;i++)box(u-.27+.11*i,u-.18+.11*i,y,y+.1+.05*((i+j)%3),2.82,3.02,[0xe9e4d8,0xd8c49a,0x8a4a2c,0xf2efe8,0x6d7a58][(i+j)%5])}
}
