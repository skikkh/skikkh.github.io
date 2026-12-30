// エスニックフュージョンレストラン。根拠は会期中の来場者写真（正面、店内、注文台、献立、立看板）。
// 厨房は開口から見える範囲だけを作り、客は入れない。厨房と客席の境の角は写真2枚の交会で決めた。
import {K as S,M,builder} from './b26-wind-g-kit.js'
import {END,E,E_COLUMNS,FLOOR as F,RIGHT,STANDS} from './b26-wind-g-plan.js'
const {PI,sin,cos,abs,min,max}=Math
const L=E.left,R=E.right,B=E.back,DECK=4.5,KA=E.kitchen.right,KQ=E.kitchen.front,CT=E.counter,WT=E.wall
const cream=M(0xd9d0bf),coat=M(0xdedbd3),dark=M(0x2a2c30),iron=M(0x4a4d52),grey=M(0x62666b),white=M(0xe4e4e1,S.gloss),steel=M(0xaeb2b4,S.steel),timber=M(0x9b6a3c,S.wood,.5),rust=M(0x6b2a17,S.butcher),black=M(0x17181a,S.gloss),led=M([1,.90,.74],S.glow,1.35),cold=M([.92,.97,1],S.glow,1.3),panel=M(0xf1efe9)
// 吊った白い枠に付く細長い灯り [a,q,向き(0 間口,1 奥行き)]。
const BARS=[[6.6,2.2,0],[9.3,2.2,1],[11.9,2.0,0],[14.6,3.4,1],[17.6,2.2,0],[19.3,4.4,1],[6.6,5.2,1],[9.4,5.6,0],[12.2,5.4,1],[16.4,6.0,0],[18.4,6.0,0],[7.8,8.8,0],[11.0,9.0,0],[14.6,8.6,1],[17.3,9.2,0],[19.5,9.2,0],[12.6,12.6,1],[16.4,12.4,0],[18.9,12.4,0],[14.4,15.2,1],[17.4,15.6,0],[19.4,15.8,1],[12.8,18.4,1],[16.2,19.0,0],[18.8,20.4,0],[13.4,22.0,0]]
const hang=3.18
const lamps=()=>{
 const l=BARS.map(([a,q])=>[a,hang-.06,q,.34,.30,.225,2.3])
 // 注文台の前を照らす白い器具と、厨房の灯り。
 for(const a of [5.6,7.2,8.8,10.2])l.push([a,2.7,KQ-.9,.20,.175,.13,1.25])
 for(const q of [13,14.6,16.2,17.8,19.4])l.push([KA+.95,2.7,q,.20,.175,.13,1.25])
 for(const [a,q] of [[5.6,13.6],[8.6,13.6],[8.9,16.4],[5.8,17.0],[8.9,19.2],[5.8,20.6]])l.push([a,2.62,q,.38,.41,.43,1.9])
 return l
}
export const light={ambient:[.175,.155,.125],lamps:lamps(),sun:[[6,1.6,.1,2.4,.5],[9.5,1.6,.1,2.4,.5],[13,1.6,.1,2.4,.5],[16,1.6,.1,2.4,.55],[19,1.6,.1,2.4,.5],[20.6,1.6,3,2.4,.5],[20.6,1.6,7,2.4,.5],[20.6,1.6,11,2.4,.5],[20.6,1.6,15,2.4,.5]]}
export const TONES={y:[.80,.47,.035],g:[.045,.115,.085],k:[.028,.028,.030],w:[.72,.66,.52]}

export function build({B:b,C,P,at,mobile}){
 const cell=mobile?1.6:.8,big={cell:mobile?3:1.6}
 b.flat(L,R+.1,0,B,F,1,M(0xb7a88f,S.concrete),{cell})
 // 壁。高さ3mまで明るく、上は暗い天井裏へ続く。
 b.side(L,F,3.0,.05,KQ,1,cream,{cell});b.side(L,3.0,DECK,.05,B,1,dark,big)
 b.face(B,KA,R+.04,F,3.0,-1,cream,{cell});b.face(B,L,R+.04,3.0,DECK,-1,dark,big)
 b.face(.07,L,R+.04,3.0,DECK,1,dark,big);b.side(R+.04,2.96,DECK,.05,B,-1,dark,big);b.side(R+.04,F,2.96,END.last+.03,B,-1,cream,{cell})
 b.box(R,R+.03,2.16,3.02,17.2,21.75,M(0xa9a7a2),{cell:3,skip:'A'});b.side(R-.004,2.22,2.96,17.26,21.69,-1,M([.05,.06,.07]),{cell:3})
 // 波板の天井と鉄骨。
 b.flat(L,R+.04,.05,B,DECK,-1,M(0x4d5054,S.deck),big);roof(b,mobile)
 for(const [a,q] of E_COLUMNS){const s=a>20?R-.2:a;b.box(s-.2,s+.2,F,DECK,q-.2,q+.2,grey,{cell:1.5,skip:'yY'})}
 kitchen(b,C,P,at,mobile);counters(b,P,at,mobile);entrances(b,C,P,at,mobile);ducts(b,mobile)
 return b
}
// 吊り枠、灯り、空調。
function roof(b,mobile){
 const beam=(a0,a1,q0,q1,y,h,m)=>b.box(a0,a1,y-h,y,q0,q1,m,{cell:4,skip:'Y'})
 for(const a of [8.3,12.31,16.36])beam(a-.09,a+.09,.1,B,DECK,.36,iron)
 for(const q of [8.35,16.45])beam(L,R,q-.09,q+.09,DECK,.36,iron)
 for(let q=2.8;q<B;q+=mobile?5.4:2.7)beam(L,R,q-.05,q+.05,DECK-.02,.20,iron)
 // 斜めの細い材（別01・別08の天井裏）。
 if(!mobile)for(const a of [8.3,12.31,16.36])for(let q=1;q<B-3;q+=2.7){b.tube([a,DECK-.34,q],[a,DECK-.92,q+1.35],.022,iron,4);b.tube([a,DECK-.92,q+1.35],[a,DECK-.34,q+2.7],.022,iron,4)}
 if(!mobile)for(const a of [8.3,12.31,16.36])b.tube([a,DECK-.92,2.3],[a,DECK-.92,B-1.2],.03,iron,5)
 const pipe=M(0xd6d7d6,S.gloss),n=mobile?4:6
 for(const [a,q,d] of BARS){const o=d?[0,.62]:[.62,0],w=d?[0,.95]:[.95,0]
  b.box(a-o[0]-(d?.035:0),a+o[0]+(d?.035:0),hang-.055,hang-.012,q-o[1]-(d?0:.035),q+o[1]+(d?0:.035),led,{cell:4});b.box(a-w[0]-(d?.02:0),a+w[0]+(d?.02:0),hang-.012,hang+.022,q-w[1]-(d?0:.02),q+w[1]+(d?0:.02),pipe,{cell:4})
  for(const s of [-1,1])b.tube([a+s*w[0],hang,q+s*w[1]],[a+s*w[0],DECK,q+s*w[1]],.007,pipe,mobile?3:4)}
 for(const q of [3.4,8.8,14.0])b.tube([L+.2,hang+.02,q+.4],[R,hang+.02,q+.4],.02,pipe,n)
 for(const a of [10.95,14.0,20.0])b.tube([a,hang+.05,.4],[a,hang+.05,B-.4],.02,pipe,n)
 // 吊り下げた空調。
 for(const [a,q] of [[18.3,4.9],[17.0,3.0],[8.4,4.0],[12.9,7.2],[17.6,13.6],[14.0,17.6]]){b.box(a-.46,a+.46,3.38,3.68,q-.46,q+.46,M(0xc9cac8,S.gloss),{cell:2});b.box(a-.52,a+.52,3.33,3.38,q-.52,q+.52,M(0xdededb,S.gloss),{cell:2});b.box(a-.28,a+.28,3.315,3.33,q-.28,q+.28,M(0x8d9192),{cell:2,skip:'Y'});for(const [s,t] of [[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4]])b.tube([a+s,3.68,q+t],[a+s,DECK,q+t],.008,iron,3)}
}
// 銀色の保温材で巻いた排気管。注文台の上を通り、正面と右側面のがらりへ向かう（別01・別04・別08・印03）。
function ducts(b,mobile){
 const foil=M(0xb9bcc0,S.foil),n=mobile?8:14,r=.24,tube=(p)=>{for(let i=1;i<p.length;i++)b.tube(p[i-1],p[i],r,foil,n,r,mobile?2:4);for(const q of p.slice(1,-1))b.ball(q,r*1.01,foil,n)}
 tube([[5.4,3.40,12.9],[5.4,3.40,11.45],[11.75,3.40,11.45],[11.75,2.98,8.5],[11.75,2.70,.35]])
 tube([[KA-.6,3.52,14.4],[12.78,3.52,14.4],[12.78,2.98,8.5],[12.78,2.70,.35]])
 tube([[KA-.6,3.40,19.6],[KA+1.5,3.40,19.6],[KA+1.5,3.40,15.0],[R-.35,2.70,15.0]])
 for(const a of [11.75,12.78])b.box(a-.40,a+.40,2.38,2.94,.10,.44,foil,{cell:1.2,skip:'q'})
}
// 注文台の開口と壁、赤茶の天板、内照の献立、旗、円い飾り、置物。
function counters(b,P,at,mobile){
 const cell=mobile?1.4:.7,T=.14,over=1.88,[f0,f1]=E.front.open,out=CT.out,y0=CT.top-CT.thick
 // 正面側の壁（向き -q）と右側の壁（向き +a）。開口を残す。
 for(const [q,s] of [[KQ,-1],[KQ+T,1]]){b.face(q,L,f0,F,WT,s,coat,{cell});b.face(q,f1,KA-(s>0?T:0),F,WT,s,coat,{cell});b.face(q,f0,f1,over,WT,s,coat,{cell});b.face(q,f0,f1,F,y0,s,panel,{cell})}
 const list=E.side.open,last=list[list.length-1][1]
 for(const [a,s] of [[KA,1],[KA-T,-1]]){const from=KQ+(s<0?T:0)
  b.side(a,F,WT,from,list[0][0],s,coat,{cell});b.side(a,over,WT,list[0][0],last,s,coat,{cell});b.side(a,F,y0,list[0][0],last,s,panel,{cell});b.side(a,F,WT,last,B,s,coat,{cell});b.side(a,y0,over,list[0][1],list[1][0],s,coat,{cell})}
 b.box(L,KA,WT-.01,WT+.03,KQ-.01,KQ+T+.01,coat,{cell:2});b.box(KA-T-.01,KA+.01,WT-.01,WT+.03,KQ+T,B,coat,{cell:2})
 // 開口の木枠。
 for(const a of [f0,f1])b.box(a-.03,a+.03,CT.top,over,KQ-.03,KQ+T+.03,timber,{cell:2,skip:'yY'});b.box(f0-.03,f1+.03,over-.05,over+.012,KQ-.16,KQ+T+.03,timber,{cell:2})
 for(const q of list.flat())b.box(KA-T-.03,KA+.03,CT.top,over,q-.03,q+.03,timber,{cell:2,skip:'yY'});b.box(KA-T-.03,KA+.16,over-.05,over+.012,list[0][0]-.03,last+.03,timber,{cell:2})
 // 天板は壁より客側へ張り出し、端で折れずに止まる。
 b.box(f0-.06,f1+.10,y0,CT.top,KQ-out,KQ+.62,rust,{cell:1,grain:0});b.box(KA-.62,KA+out,y0,CT.top,list[0][0]-.10,last+.08,rust,{cell:1,grain:2})
 b.box(L+.02,KA+.02,F,.13,KQ-.018,KQ,panel,{cell:3,skip:'Qy'});b.box(KA,KA+.018,F,.13,KQ,last+.4,panel,{cell:3,skip:'ay'})
 // 内照の献立。木の細枠つき。
 const py0=1.95,py1=2.61,[k0,k1]=E.front.panel,[c0,c1]=E.side.panel,[s0,s1]=E.side.next
 b.box(k0-.03,k1+.03,py0-.03,py1+.03,KQ-.10,KQ,timber,{cell:2,skip:'Q'});P.print(at.kebab,[k0,py1,KQ-.104],[k1-k0,0,0],[0,py0-py1,0],[0,0,-1],M(0xffffff,1,1.25))
 // 右側の壁は店内から見て左が正面側。
 for(const [q0,q1,e] of [[c0,c1,'curry'],[s0,s1,'samurai']]){b.box(KA,KA+.10,py0-.03,py1+.03,q0-.03,q1+.03,timber,{cell:2,skip:'a'});P.print(at[e],[KA+.104,py1,q0],[0,0,q1-q0],[0,py0-py1,0],[1,0,0],M(0xffffff,1,1.25))}
 // 透かし彫りの赤と橙の円い飾り。輪郭の波と放射の抜けだけを合わせ、模様は写していない。
 for(const [q,c] of [[c0-.30,0xb3161c],[c1+.38,0xd9541e]])ornament(b,[q,.60],.33,M(c),mobile)
 // 判別できた4か国の旗（緑白赤の1本は国を決められないため置かない）。
 for(const [q,k] of [[12.70,'flagBD'],[12.83,'flagJP'],[13.09,'flagTR'],[13.21,'flagIN']]){
  const a=KA+out-.07,y=CT.top;b.lathe([a,y,q],[[0,0],[.030,0],[.026,.010],[.008,.020],[.006,.04],[0,.04]],M(0xb98a2a,S.steel),mobile?8:12);b.tube([a,y+.02,q],[a,y+.285,q],.0032,M(0xcaa36a),4);b.ball([a,y+.292,q],.0065,M(0xb98a2a,S.steel),5)
  P.print(at[k],[a+.004,y+.275,q-.145],[0,-.012,.143],[0,-.095,.0],[1,0,0],M(0xffffff,0))}
 // 台の端の置物: ソフトクリームの形の飾り、素焼きの杯、銀色の保温器、黒い端末。
 {const o=[KA+out-.16,CT.top,c1+.10];b.lathe(o,[[0,.02],[.03,.02],[.075,.20],[.078,.215],[0,.215]],M(0xb7612a),mobile?10:16);b.lathe([o[0],o[1]+.21,o[2]],[[.075,0],[.085,.03],[.062,.06],[.068,.085],[.045,.11],[.05,.13],[.026,.155],[.004,.20]],M([.86,.93,.93],S.glow,.95),mobile?10:18)}
 for(let i=0;i<6;i++){const o=[KA+out-.14-.07*(i%2),CT.top,c1-.34+.062*i];for(let j=0;j<(mobile?1:3);j++)b.lathe([o[0],o[1]+j*.045,o[2]],[[0,0],[.018,0],[.027,.06],[.022,.06]],M(0x9c4a2b),mobile?6:9)}
 b.box(KA-.50,KA-.02,CT.top,CT.top+.20,13.45,14.75,steel,{cell:1});b.box(KA-.48,KA-.04,CT.top+.20,CT.top+.235,13.47,14.73,steel,{cell:1});b.box(KA-.34,KA+.10,CT.top,CT.top+.09,12.75,13.20,M(0xcfc59f,S.gloss),{cell:1})
 b.box(KA-.10,KA+.06,CT.top,CT.top+.02,17.05,17.35,black,{cell:1});b.box(KA-.05,KA-.03,CT.top+.02,CT.top+.27,17.02,17.38,black,{cell:1})
 // 足元の黄色い表示。
 P.print(at.step,[KA+.62,F+.004,16.12],[-.26,0,0],[0,0,.36],[0,1,0],M(0xffffff,0))
 // 台の前の白い器具。
 const spot=(a,q,ta,tq)=>{b.tube([a,2.93,q],[a,2.84,q],.011,white,4);b.tube([a,2.86,q],[a+ta,2.69,q+tq],.042,white,mobile?7:10)}
 b.box(L+.4,KA+.6,2.93,2.96,KQ-1.02,KQ-.98,white,{cell:4});for(let a=5.0;a<KA;a+=mobile?1.6:1.05)spot(a,KQ-1,.0,.11)
 b.box(KA+1.0,KA+1.04,2.93,2.96,KQ+.2,last+.6,white,{cell:4});for(let q=12.7;q<last+.4;q+=mobile?1.6:1.05)spot(KA+1.02,q,-.11,0)
 for(const [a,q] of [[5.2,KQ-1],[8,KQ-1],[KA+1.02,14],[KA+1.02,18]])b.tube([a,2.95,q],[a,DECK,q],.006,white,3)
}
function ornament(b,o,r,m,mobile){
 const n=mobile?40:72,outline=[],lobes=14;for(let i=0;i<n;i++){const t=2*PI*i/n,k=r*(.93+.07*cos(t*lobes));outline.push([o[0]+k*cos(t),o[1]+k*sin(t)])}
 const holes=[];const petal=(t,r0,r1,w)=>{const c=[],k=mobile?6:9;for(let i=0;i<k;i++){const e=2*PI*i/k,x=(r0+r1)/2+(r1-r0)/2*cos(e),y=w*sin(e);c.push([o[0]+x*cos(t)-y*sin(t),o[1]+x*sin(t)+y*cos(t)])}holes.push(c)}
 for(let i=0;i<14;i++)petal(2*PI*(i+.5)/14,r*.62,r*.86,r*.055);for(let i=0;i<8;i++)petal(2*PI*i/8,r*.20,r*.50,r*.075)
 b.plate(outline,holes,'a',KA+.002,KA+.030,m)
}
// 厨房。白い壁、換気フード、作業台、冷蔵庫、焼き肉の縦の串。人物と読めない掲示は作らない。
function kitchen(b,C,P,at,mobile){
 const a0=L+.02,a1=KA-.14,q0=KQ+.14,q1=B-.2,cell=mobile?1.6:.9,wall=M(0xc9d2d8)
 b.flat(a0,a1,q0,q1,F+.004,1,M(0x7d8285,S.concrete),{cell});b.side(a0,F,2.7,q0,q1,1,wall,{cell});b.face(q1,a0,a1,F,2.7,-1,wall,{cell});b.flat(a0,a1,q0,q1,2.7,-1,M(0xd5d9db),{cell:2})
 b.flat(L,KA,KQ,B,WT+.02,1,M(0x5b5f63),{cell:3})
 for(const [a,q] of [[5.6,13.6],[8.6,13.6],[8.9,16.4],[5.8,17.0],[8.9,19.2]])b.box(a-.62,a+.62,2.655,2.695,q-.05,q+.05,cold,{cell:2,skip:'Y'})
 const bench=(x0,x1,z0,z1)=>{b.box(x0,x1,.82,.88,z0,z1,steel,{cell:1.4});b.box(x0+.04,x1-.04,F,.82,z0+.04,z1-.04,M(0x8f9497,S.steel),{cell:1.6,skip:'yY'})}
 bench(a0,a0+.75,q0+1.2,20.4);bench(6.9,9.3,14.6,15.4);bench(8.3,9.2,16.9,20)
 // 換気フード。
 b.box(a0,a0+1.0,1.95,2.45,q0+1.3,17.6,steel,{cell:1.2});b.box(a0+1.0,a0+1.03,1.88,1.98,q0+1.3,17.6,steel,{cell:2})
 b.box(6.4,8.3,1.98,2.4,q0+.02,q0+.95,steel,{cell:1.2})
 // 焼き台と縦の串。正面の注文台の内側。
 b.box(6.75,7.35,.95,1.95,q0+.85,q0+.95,steel,{cell:1.2});b.box(6.7,7.4,.88,.95,q0+.35,q0+1.0,steel,{cell:1.2});b.tube([7.05,.95,q0+.62],[7.05,1.86,q0+.62],.012,steel,5);b.lathe([7.05,1.05,q0+.62],[[.0,0],[.11,.02],[.16,.30],[.17,.55],[.12,.68],[0,.70]],M(0x7b3c1d,S.gloss),mobile?10:16)
 b.face(q0+.84,6.80,7.30,1.02,1.88,-1,M([1,.28,.06],S.glow,.55),{cell:2})
 // 冷蔵庫、黒い給茶機、棚、紙容器。
 b.box(5.4,6.6,F,2.0,q1-.75,q1,steel,{cell:1.2});b.box(8.6,a1-.1,F,2.0,q1-.75,q1,steel,{cell:1.2});for(const a of [6.0,9.4])b.box(a-.006,a+.006,.15,1.95,q1-.756,q1-.75,M(0x3c4043),{cell:3})
 for(const [q,w,c] of [[17.15,.38,0x24272b],[17.7,.42,0x2b2d31],[18.3,.46,0x9fa6ab]])b.box(8.42,8.98,.88,1.52,q-w/2,q+w/2,M(c,S.gloss),{cell:1})
 b.box(a0,a0+.36,1.52,1.55,17.9,21.4,steel,{cell:2});for(let i=0;i<(mobile?4:9);i++){const o=[a0+.12+.12*(i%2),1.55,18.1+i*.36];b.lathe(o,[[.0,0],[.036,0],[.045,.16+.05*(i%3)],[0,.16+.05*(i%3)]],M(i%3?0xe9e4da:0xa8342f),mobile?6:9)}
 for(let i=0;i<4;i++)b.lathe([8.55+(i%2)*.32,.88,19+Math.floor(i/2)*.4],[[0,0],[.12,0],[.13,.17],[.12,.19],[0,.21]],steel,mobile?8:14)
}
// 正面と右側面の戸まわり、窓の掲示、立看板、傘立て、硝子の陳列台、白い板。
function entrances(b,C,P,at,mobile){
 // 正面の内照看板。箱の裏は灰色の板で、内側に避難口の表示。
 b.box(14.76,16.04,2.385,2.885,-.30,-.09,M(0x9ea2a4,S.steel),{cell:2,skip:'q'});P.print(at.sign,[14.76,2.885,-.302],[1.28,0,0],[0,-.50,0],[0,0,-1],M(0xffffff,1,1.3))
 b.box(14.72,16.08,2.36,2.94,.10,.15,M(0x8e9193),{cell:2});b.box(15.28,15.56,2.62,2.90,.15,.20,white,{cell:2});P.print(at.exit,[15.54,2.88,.203],[-.24,0,0],[0,-.24,0],[0,0,1],M(0xffffff,1,1.0))
 b.box(R-.12,R-.07,2.58,3.06,4.66,6.24,M(0x8e9193),{cell:2});b.box(R-.17,R-.12,2.74,3.02,5.30,5.58,white,{cell:2});P.print(at.exit,[R-.173,3.0,5.32],[0,0,.24],[0,-.24,0],[-1,0,0],M(0xffffff,1,1.0))
 // 窓の掲示。外向き。裏からは白い紙に見える。
 for(const [k,a0,a1] of [['teal',5.216,6.231],['kebabs',8.254,9.270],['takeout',10.275,11.293],['eatin',12.297,13.279]]){const c=(a0+a1)/2,w=.86,y1=2.19,y0=.23;P.print(at[k],[c-w/2,y1,-.030],[w,0,0],[0,y0-y1,0],[0,0,-1],M(0xffffff,0));b.face(-.026,c-w/2,c+w/2,y0,y1,1,M(0xd8d6d0),{cell:1})}
 b.box(18.61,19.50,.23,2.19,-.03,-.024,M(0xe9e8e4),{cell:1});b.box(RIGHT+.022,RIGHT+.028,.23,2.19,2.20,3.05,M(0xe9e8e4),{cell:1})
 // 黒い立看板（サムライカレー）と灰色の立看板。前の板は外を向き、上端が奥へ倒れる。
 for(const [[a,q,w,d],m,e] of [[STANDS.curry,black,'board'],[STANDS.grey,M(0x9aa0a4,S.gloss),null]]){
  const h=1.42,lean=(d-.02)/h,on=y=>q-d+y*lean-.016
  for(const t of [-1,1]){b.block([a,.80,q+t*(d-.80*lean)],[w*2,1.24,.022],m,{pitch:-t*Math.atan(lean)});for(const u of [-1,1])b.tube([a+u*(w-.03),F,q+t*d],[a+u*(w-.03),.22,q+t*(d-.22*lean)],.012,m,4)}
  if(e)P.print(at[e],[a-w+.05,1.36,on(1.36)],[2*w-.10,0,0],[0,-1.02,-1.02*lean],[0,lean,-1],M(0xffffff,0))
  else b.quad([[a-w+.04,1.36,on(1.36)],[a+w-.04,1.36,on(1.36)],[a+w-.04,.34,on(.34)],[a-w+.04,.34,on(.34)]],[0,lean,-1],[[0,0],[1,0],[1,1],[0,1]],M(0x5e6a74))
 }
 // 傘立て。
 {const [a,q,w,d]=STANDS.umbrella;for(const s of [-1,1])for(const t of [-1,1])b.tube([a+s*w,F,q+t*d],[a+s*w,.62,q+t*d],.012,steel,4);for(const y of [.18,.62])for(const t of [-1,1]){b.tube([a-w,y,q+t*d],[a+w,y,q+t*d],.010,steel,4)}for(let i=0;i<=6;i++)b.tube([a-w+w*i/3,.62,q-d],[a-w+w*i/3,.62,q+d],.007,steel,3)}
 // 曲げ硝子の陳列台（中身は写真で読めないため空の棚）。
 {const [a,q,w,d]=STANDS.showcase,n=mobile?4:7;b.box(a-w,a+w,F,.62,q-d,q+d,steel,{cell:1});b.box(a+w-.03,a+w,.62,1.25,q-d,q+d,steel,{cell:1});b.box(a-.08,a+w-.03,.92,.935,q-d+.03,q+d-.03,steel,{cell:1})
  const arc=[[a-w,.62]];for(let i=0;i<=n;i++){const t=PI/2*i/n;arc.push([a-w+.42*(1-cos(t)),.83+.42*sin(t)])}arc.push([a+w,1.25]);C.sweep(arc,q-d,q+d,M([.62,.68,.68],3,.16),'q',[a-2,1],2);for(const s of [-1,1])b.path(arc.map(([x,y])=>[x,y,q+s*d]),.012,steel,4)}
 // 白い板と黒い脚。
 {const [a,q,w,d]=STANDS.board;b.block([a,1.0,q],[2*w,1.25,.03],M(0xded7c4),{pitch:.12});for(const s of [-1,1])b.tube([a+s*(w-.05),F,q+d],[a+s*(w-.05),1.5,q-.06],.012,iron,4)}
 b.box(14.42,16.45,F,F+.012,.18,1.35,M(0x272a35,S.cloth),{cell:1,skip:'y'})
}
// 並べる椅子と卓。椅子は樹脂の一体の背と座、卓は寄木の天板と黒い角の輪の脚。
export function chair(mobile){
 const b=builder(mobile),m=M(0xffffff,S.gloss),n=mobile?4:8,k=mobile?3:5
 // 座から背へ曲がる一枚の殻。前は +a。
 const line=[[.20,.452],[.06,.445],[-.10,.448],[-.165,.475],[-.195,.56],[-.215,.68],[-.229,.765],[-.235,.80]],half=[.20,.215,.21,.20,.205,.215,.208,.17],first=[]
 for(const lift of [0,-.016]){first.push(b.count);const ids=line.map(([x,y],j)=>Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n,c=j>3?-.045*(1-t*t)+.045:0,e=j<=2?.012*t*t:0;const a=line[max(0,j-1)],q=line[min(line.length-1,j+1)],l=Math.hypot(q[0]-a[0],q[1]-a[1]);const N=[(q[1]-a[1])/l,-(q[0]-a[0])/l];return b.v([x+c+lift*N[0],y+e+lift*N[1]-(j===7?.018*t*t:0),t*half[j]],[N[0]*(lift?-1:1),N[1]*(lift?-1:1),0],[t,j/7],m)}))
  for(let j=1;j<ids.length;j++)for(let i=0;i<n;i++){const [p,q,r,s]=[ids[j-1][i],ids[j-1][i+1],ids[j][i+1],ids[j][i]];b.tri(p,q,r);b.tri(p,r,s)}}
 for(const x of [-1,1])for(const z of [-1,1])b.tube([x*.13+.0,.44,z*.165],[x*.20,F,z*.215],.0165,m,k,.012)
 return b.geometry()
}
export function table(mobile){
 const b=builder(mobile),m=M(0xd4823c,S.butcher),k=M(0x141416,S.gloss)
 b.box(-.5,.5,.700,.735,-.5,.5,m,{cell:9,grain:0});for(const s of [-1,1]){const x=s*.40;for(const z of [-.40,.40])b.box(x-.022,x+.022,F,.70,z-.028,z+.028,k,{cell:9,skip:'yY'});for(const y of [[F,F+.045],[.655,.70]])b.box(x-.022,x+.022,y[0],y[1],-.40,.40,k,{cell:9})}
 return b.geometry()
}
