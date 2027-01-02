// B35-0 まねき食品　暖簾の入口、帰り口、持ち帰りの売場、日よけの下の席と棚。
import {F,K} from './hall-b35-0-kit.js'
import * as D from './hall-b35-0-print.js'
import {lobby} from './hall-b35-0-rooms.js'
const pine=0xdfb87f,pineLight=0xe6c899,dark=0x3a2a22,white=0xf0ede8,black=0x23211f
const face0=5.52,line=5.40,head=2.42
export const openings=[[-4.43,-2.44],[-.93,.95],[2.47,4.69]]
export function entrance(q){
 const {box,timber,flat,wall,face,siding,rod,lathe,print,board,stamp,stop,rand,mobile}=q
 // 正面の壁の裏打ちと、三つの口の縁。両脇の口は梁の下までに下げる。
 const spans=[[-5.86,openings[0][0]],[openings[0][1],openings[1][0]],[openings[1][1],openings[2][0]],[openings[2][1],5.86]]
 for(const [a,b] of spans){siding(a,line,b,line,F,2.95,[0,-1],pine);stop(a,b,line,face0+.02)}
 for(const [a,b] of openings){const y=a<-.9&&a>-1?2.49:head;for(const u of [a,b])wall(u,line,u,face0,F,y,pineLight,K.wood);flat(a,b,line,face0,y,pineLight,K.wood);siding(a,line,b,line,y,2.95,[0,-1],pine)}
 for(const i of [0,2]){const [a,b]=openings[i];siding(a,face0,b,face0,head,3.04,[0,1],0xe2c08c);timber(a-.03,b+.03,head-.05,head+.02,face0-.02,face0+.03,pineLight)}
 // 中央の入口は煉瓦敷き。奥の下見板に、客席への口と縦長の表示板。
 flat(-5.86,5.86,lobby,face0,F,0xb7a083,K.brick);flat(-5.86,5.86,lobby,line,2.95,white)
 for(const [a,b,y] of [[-5.86,-3.45,F],[-2.5,-.44,F],[.93,1.8,F],[-3.45,-2.5,2.36],[-.44,.93,2.36]])siding(a,lobby,b,lobby,y,2.95,[0,1],a<-2.6?dark:pine)
 for(const [a,b] of [[-5.72,-3.45],[-2.5,-.44],[.93,1.8]])stop(a,b,3.4,lobby+.02)
 for(const v of [4.05,4.9])for(const u of [-1.3,.35,1.35])spot(q,u,2.95,v)
 box(-1.56,-.80,.40,1.86,lobby+.022,lobby+.075,0x16181b);board([-1.545,lobby+.077],[-.815,lobby+.077],.415,1.845,print(300,580,D.monitor),K.lit)
 // 仕切り。左は濃い下見板の帰り道、右は売場。
 siding(-2.42,lobby,-2.42,line,F,2.95,[1,0],pine);siding(-2.46,lobby,-2.46,line,F,2.95,[-1,0],dark);stop(-2.48,-2.40,lobby,line)
 siding(1.78,lobby,1.78,line,F,2.95,[-1,0],pine);siding(1.82,lobby,1.82,line,F,2.95,[1,0],pine);stop(1.76,1.84,lobby,line)
 siding(-3.5,lobby,-3.5,4.72,F,2.95,[1,0],dark);siding(-3.54,lobby,-3.54,4.72,F,2.95,[-1,0],dark);timber(-3.55,-3.49,F,2.95,4.68,4.74,dark);stop(-3.56,-3.48,lobby,4.75)
 // 暖簾。三枚の布を小幅に折り、字は布と同じ曲面に載せる。
 const v=5.80,cloth=print(840,504,D.noren),n=mobile?18:36,w=1.80,wave=u=>.014*Math.sin(u*8.7)+.007*Math.sin(u*21+1)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const p=(a,b)=>{const u=-.89+w*a;return [u,1.84+1.10*b,v+wave(u)*(1.15-b)]},a=i/n,b=(i+1)/n,c=j/3,d=(j+1)/3;stamp([p(a,c),p(b,c),p(b,d),p(a,d)],[[a,c],[b,c],[b,d],[a,d]],cloth,K.print)}
 for(let i=0;i<14;i++){const u=-.86+1.74*i/13;face([u-.022,2.94,v],[u+.022,2.94,v],[u+.022,2.985,v],[u-.022,2.985,v],0xe3dbd3,K.cloth)}rod([-.93,2.985,v],[.96,2.985,v],.014,0xb98f58,K.wood,8)
 // 枕木の通路。幅・継ぎ目・釘穴を1本ずつ変える。
 for(let i=0;i<20;i++){const a=5.76+.237*i,o=.012*(rand()-.5);timber(-.90+o,.915+o,.0,F+.004*(rand()-.4),a+.004,a+.231,[0x77604f,0x6b5445,0x816755,0x5f4a3d][i%4],K.sleeper);for(const u of [-.62,.55])if(rand()>.35)flat(u-.012,u+.012,a+.1,a+.125,F+.006,0x1d1714)}
 // 竹の仕切りの上端に沿う細い灯。
 for(const u of [-.93,.955])flat(u-.009,u+.009,6.0,10.36,2.482,0xffd793,K.lamp)
 const bye=print(260,120,D.goodbye);board([-2.36,face0+.026],[-1.9,face0+.026],1.98,2.19,bye)
 taps(q)
}
function spot({lathe},u,y,v){lathe(u,v,[[y-.004,.062],[y-.006,.044]],0xd7d3cb,10,K.metal);lathe(u,v,[[y-.005,.044],[y-.003,0]],0xffe9c0,10,K.lamp)}
// 帰り口の脇の酒の注ぎ台。赤い線の灯と、二本の注ぎ口、手元の灯。
function taps(q){
 const {box,rod,lathe,timber,stop,rand,face,mobile}=q
 box(-5.66,-3.62,F,.9,lobby+.1,4.12,0x2b211d,K.wood);timber(-5.7,-3.58,.9,.95,lobby+.06,4.18,0x5a4131);stop(-5.72,-3.56,lobby,4.75)
 let p=null;for(let i=0;i<=10;i++){const t=i/10,c=[-5.66+2.04*t,2.02-.07*t*t,3.92+.22*Math.sin(Math.PI*t)];if(p)rod(p,c,.011,0xff3b2a,K.lamp,5);p=c}
 for(const u of [-4.32,-4.02]){rod([u,.95,3.92],[u,1.42,3.92],.022,0x17181a,K.metal,8);let a=[u,1.42,3.92];for(let i=1;i<=6;i++){const t=Math.PI*i/6,b=[u,1.42+.1*Math.sin(t),3.92+.11-.11*Math.cos(t)];rod(a,b,.02,0x17181a,K.metal,7);a=b}rod(a,[u,1.33,4.14],.014,0xc9ccce,K.metal,7)}
 lathe(-4.72,3.86,[[.95,.07],[.97,.07],[.98,.012],[1.3,.012],[1.31,.1],[1.44,.065]],0x3b332a,10);lathe(-4.72,3.86,[[1.312,.095],[1.42,.05]],0xffd48a,10,K.lamp)
 for(let i=0;i<(mobile?6:10);i++){const u=-5.5+.095*i;lathe(u,3.8,[[.95,.032],[1.12,.032],[1.17,.013],[1.25,.013],[1.25,0]],[0x2f6a3b,0x5b3a1e,0xb8c4c8,0x7a2f2a][i%4],8,K.metal)}
 for(let i=0;i<8;i++)lathe(-3.98+.09*(i%4),3.76+.1*Math.floor(i/4),[[.95,.03],[1.08,.036],[1.08,.032],[.96,.027]],0xcdd6da,8,K.metal)
}
// 持ち帰りの売場。光る品書き、厨房の窓、台、冷凍の棚、瓶にかぶせる甲冑。
export function shop(q){
 const {box,timber,flat,wall,siding,rod,lathe,print,board,stamp,stop,pane,at,face,mobile,lid}=q,z=lobby
 const win=[[2.70,3.26,.96,1.90],[3.98,4.56,1.04,1.80]]
 // 窓を空けた下見板。
 siding(1.8,z,5.86,z,1.90,2.95,[0,1],pine);siding(1.8,z,5.86,z,F,.96,[0,1],pine)
 for(const [a,b] of [[1.8,2.70],[3.26,3.98],[4.56,5.86]])siding(a,z,b,z,.96,1.90,[0,1],pine)
 siding(3.98,z,4.56,z,1.80,1.90,[0,1],pine);siding(3.98,z,4.56,z,.96,1.04,[0,1],pine)
 for(const [a,b,c,d] of win){for(const u of [a,b])timber(u-.03,u+.03,c-.03,d+.03,z-.12,z+.04,pineLight);for(const y of [c,d])timber(a,b,y-.03,y+.03,z-.12,z+.04,pineLight);pane(a,z-.03,b,z-.03,c,d)}
 stop(1.8,5.86,3.4,z+.03);siding(5.72,z,5.72,line,F,2.95,[-1,0],pine);stop(5.68,5.86,z,line)
 // 品書き。上段5枚と下段5枚、丸と角、厚みのある黒い縁。
 const list=[['night',2.20,2.68,.34,0],['castleA',2.64,2.68,.38,1],['crane',3.06,2.68,.38,1],['pair',3.60,2.70,.54,0],['makunouchi',4.27,2.68,.42,0],['best',2.12,2.17,.58,0],['title',2.68,2.18,.50,1],['rail',3.16,2.20,.43,0],['garden',3.61,2.20,.42,1],['list',4.19,2.17,.62,0]]
 for(const [k,u,y,s,round] of list){
  const h=s*(k==='best'||k==='list'?.86:k==='pair'?.94:.98),r=s/2,m=Math.min(h/2,y-1.925,2.94-y),p=print(Math.round(s*460),Math.round(m*2*460),D.lamps[k])
  if(round){
   const N=mobile?14:24,c=(i,o,v)=>{const t=2*Math.PI*i/N;return [u+(m+o)*Math.cos(t),y+(m+o)*Math.sin(t),v]}
   for(let i=0;i<N;i++){face(c(i,.018,z+.03),c(i+1,.018,z+.03),c(i+1,.018,z+.09),c(i,.018,z+.09),0x202225);face(c(i,.018,z+.09),c(i+1,.018,z+.09),c(i+1,0,z+.092),c(i,0,z+.092),0x202225);const e=i=>{const t=2*Math.PI*i/N;return [.5+.5*Math.cos(t),.5+.5*Math.sin(t)]};stamp([[u,y,z+.091],c(i,0,z+.091),c(i+1,0,z+.091)],[[.5,.5],e(i),e(i+1)],p,K.lit)}
  }else{box(u-r-.018,u+r+.018,y-m-.018,y+m+.018,z+.03,z+.088,0x202225);board([u-r,z+.0895],[u+r,z+.0895],y-m,y+m,p,K.lit)}
 }
 const e=D.ceiling;stamp([[e.u0,2.945,e.v0],[e.u1,2.945,e.v0],[e.u1,2.945,e.v1],[e.u0,2.945,e.v1]],[[0,0],[1,0],[1,1],[0,1]],print(920,360,D.hand),K.cut)
 for(const [u,v] of [[2.35,4.12],[2.75,3.75],[4.02,3.78],[4.35,4.3],[3.2,4.95],[4.9,4.95]])spot(q,u,2.95,v)
 // 売り台。弁当の包み、紙の品書き、粘着テープ、会計の端末。
 timber(1.98,3.92,.86,.91,z+.03,4.14,pineLight);siding(1.98,4.1,3.92,4.1,F,.86,[0,1],pine);for(const u of [2.0,3.9])siding(u,z+.03,u,4.1,F,.86,[u<3?-1:1,0],pine);stop(1.98,3.92,z,4.16)
 for(const [u,v,t] of [[2.25,3.86,.1],[2.62,3.9,-.2]])at(u,v,t,()=>{box(-.13,.13,.91,.985,-.09,.09,0x23382f);box(-.105,.105,.986,.989,-.091,.091,0xe9e4da);box(-.018,.018,.989,.992,-.092,.092,0xb92a30);rod([-.13,.993,.01],[.13,.993,.01],.004,0x7a4a2e,K.paint,4)})
 q.top(3.0,3.24,3.72,4.02,.913,print(200,260,D.leaflet));lathe(2.92,3.98,[[.91,.05],[.96,.05],[.96,.035],[.91,.035]],0xe2b23a,12)
 at(3.62,3.92,Math.PI,()=>{box(-.09,.09,.91,.925,-.08,.08,0x2a2c2f);rod([0,.925,0],[0,1.02,-.02],.014,0xb9bdc0);face([-.14,1.0,.0],[.14,1.0,.0],[.14,1.19,-.09],[-.14,1.19,-.09],0x23262b);face([-.125,1.012,.004],[.125,1.012,.004],[.125,1.178,-.082],[-.125,1.178,-.082],0x6f95ad,K.lamp)})
 // 冷凍の棚と、その上の張り出し。
 const a=4.78,b=5.62,c=z+.04,d=4.24
 box(a,b,F,.36,c,d,0xe8e7e4);box(a,b,1.86,2.02,c,d,0xe8e7e4);for(const u of [a,b-.05])box(u,u+.05,.36,1.86,c,d,0xe8e7e4);wall(a,c+.02,b,c+.02,.36,1.86,0xf1f3f3,K.lamp);pane(a+.05,d,b-.05,d,.36,1.86);box((a+b)/2-.02,(a+b)/2+.02,.36,1.86,d-.01,d+.02,0xd3d3d0);rod([(a+b)/2-.06,.95,d+.04],[(a+b)/2-.06,1.35,d+.04],.012,0xb7bbbe);stop(a,b,z,d+.03)
 for(let j=0;j<5;j++){box(a+.05,b-.05,.44+.28*j,.452+.28*j,c+.02,d-.05,0xdfe3e4);for(let i=0;i<6;i++)box(a+.09+.125*i,a+.19+.125*i,.455+.28*j,.56+.28*j+.03*((i+j)%3),c+.1,d-.12,[0xe6b43c,0xefeae0,0xc9443a,0x4b87b0,0x5d8f4a][(i+2*j)%5])}
 siding(4.7,4.52,5.72,4.52,2.12,2.95,[0,1],pine);siding(4.7,z,4.7,4.52,2.12,2.95,[-1,0],pine);flat(4.7,5.72,z,4.52,2.12,pineLight,K.wood)
 // 金の屏風を立てた壁の飾り窓。甲冑と、木の城・神輿。
 box(5.45,5.7,1.52,1.55,4.62,5.2,pineLight,K.wood);box(5.45,5.7,2.03,2.06,4.62,5.2,pineLight,K.wood);for(const v of [4.62,5.17])box(5.45,5.7,1.55,2.03,v,v+.03,pineLight,K.wood);wall(5.69,4.65,5.69,5.17,1.55,2.03,0xc79a3f,K.metal);flat(5.46,5.69,4.65,5.17,1.553,0xb5232a,K.cloth);pane(5.452,4.65,5.452,5.17,1.55,2.03);stop(5.43,5.72,4.6,5.22)
 at(5.58,5.03,-Math.PI/2,()=>{box(-.075,.075,1.556,1.6,-.05,.05,0x17151a);lathe(0,0,[[1.6,.075],[1.7,.055],[1.79,.058],[1.8,.03]],0xe4d9bd,9);for(const s of [-1,1]){face([s*.055,1.79,-.03],[s*.055,1.79,.04],[s*.095,1.69,.045],[s*.095,1.69,-.035],0xe4d9bd);face([s*.045,1.86,-.02],[s*.095,1.88,.01],[s*.1,1.92,.02],[s*.05,1.9,-.01],0xb5232a);rod([s*.008,1.89,.045],[s*.04,1.97,.05],.006,0xd9ae48,K.metal,5)}lathe(0,0,[[1.83,.042],[1.87,.04],[1.9,.018],[1.905,0]],0xb98f3c,9,K.metal);box(-.026,.026,1.795,1.84,-.02,.03,0x2a2220)})
 at(5.58,4.87,-Math.PI/2,()=>{for(let i=0;i<4;i++){const s=.066-.013*i,y=1.575+.05*i;box(-s*.7,s*.7,y,y+.032,-s*.6,s*.6,0xead9b2);lathe(0,0,[[y+.03,s*1.2],[y+.05,s*.6]],0xdcc596,4)}})
 at(5.58,4.74,-Math.PI/2,()=>{for(const x of [-.04,.04])for(const w of [-.03,.03])rod([x,1.556,w],[x,1.62,w],.005,0xdcc596,K.wood,4);box(-.045,.045,1.62,1.67,-.035,.035,0xead9b2);lathe(0,0,[[1.665,.075],[1.71,.03],[1.72,0]],0xdcc596,4);rod([-.08,1.62,0],[.08,1.62,0],.005,0xdcc596,K.wood,4)})
 stamp([[5.694,1.02,4.56],[5.694,1.02,5.26],[5.694,1.45,5.26],[5.694,1.45,4.56]],[[0,0],[1,0],[1,1],[0,1]],print(460,280,D.armour),K.print)
 stamp([[1.846,1.18,5.22],[1.846,1.18,4.8],[1.846,1.70,4.8],[1.846,1.70,5.22]],[[0,0],[1,0],[1,1],[0,1]],print(330,408,D.sake),K.print)
}
// 日よけの下。左は席、右は弁当と菓子の棚、看板の裏に会計の台。
export function porch(q){
 const {box,timber,flat,wall,rod,lathe,print,board,stamp,stop,pane,at,face,mobile,lid,ring}=q
 for(let i=0;i<4;i++){
  const u=-5.02,v=6.72+.86*i
  box(u-.36,u+.36,.715,.74,v-.36,v+.36,0x3a342f);for(const s of [-1,1]){rod([u-.06*s,.70,v],[u-.06*s,.06,v],.018,black);rod([u,.12,v],[u+.27*s,.018,v+.27],.014,black);rod([u,.12,v],[u+.27*s,.018,v-.27],.014,black)}
  stop(u-.36,u+.36,v-.36,v+.36)
  for(const x of [u-.62,u+.62])seat(q,x,v+(x<u?.02:-.03))
 }
 // 黒い鋼の棚。穴あき板の背、木の段、下は木の引き戸。
 const nums=[print(220,72,D.tag(3,'関西シウマイ弁当','1,112円')),print(220,72,D.tag(4,'おかめ弁当','1,112円')),print(220,72,D.tag(5,'関西まるごと うまいもんめぐり','2,500円')),print(220,72,D.tag(6,'牛焼肉わっぱ弁当','1,100円')),print(220,72,D.tag(7,'アニバーサリー幕の内','1,500円')),print(220,72,D.tag(8,'おにぎり手箱 小富士','920円')),print(220,72,D.tag(9)),print(220,72,D.tag(10))]
 const food=[0,1,2,3,4,5].map(n=>print(190,130,D.lunchTop(n*2+1))),label=print(150,60,D.tag(0,'えきそば','')),crate=print(340,140,D.noodleBox),poster=print(200,280,D.noodlePoster),small=print(150,220,D.cup),chair=print(300,190,D.stool)
 ;[6.75,8.02,9.29].forEach((v,n)=>at(5.58,v,-Math.PI/2,()=>{
  const w=.60,d=.21
  for(const a of [-w,w])for(const b of [-d,d])box(a-.02,a+.02,.06,2.0,b-.02,b+.02,black,K.metal);for(const a of [-w,w])for(const b of [-d,d])lathe(a,b,[[.0,.03],[.05,.03],[.06,0]],0x17181a,8)
  box(-w,w,.10,.70,-d+.02,d-.02,0xd5ac73,K.wood);box(-.004,.004,.12,.68,d-.019,d-.016,0x6a4e30);for(const y of [.70,1.12,1.52,1.94])timber(-w+.02,w-.02,y,y+.04,-d,d,0xd9b078)
  box(-w+.02,w-.02,.74,1.94,-d-.012,-d,0xb58f60);if(!mobile)for(let i=0;i<22;i++)for(let j=0;j<14;j++)face([-.55+.05*i,.80+.08*j,-d+.001],[-.542+.05*i,.80+.08*j,-d+.001],[-.542+.05*i,.808+.08*j,-d+.001],[-.55+.05*i,.808+.08*j,-d+.001],0x5b4329)
  for(const y of [1.12,1.52])box(-w+.05,w-.05,y-.006,y,-.03,-.01,0xffe7ba,K.lamp)
  if(n===0||n===2)bento(q,w,d,nums,food,n)
  else noodles(q,w,d,{label,crate,poster,small,chair})
  stop(-w-.03,w+.03,-d-.03,d+.03);if(n===0){rod([-w-.02,.9,d],[-w-.12,.9,d+.02],.013,0x17181a);rod([-w-.12,.9,d+.02],[-w-.12,.55,d+.02],.013,0x17181a);rod([-w-.12,.55,d+.02],[-w-.02,.55,d],.013,0x17181a)}
 }))
 // 左の前柱に巻いた案内板。正面と通路側の二面を覆う。
 wall(-1.356,10.657,-.913,10.657,.91,1.71,0xb9a89f);wall(-.913,10.216,-.913,10.657,.91,1.71,0xb9a89f);board([-1.352,10.660],[-.916,10.660],.91,1.71,print(218,400,D.guide))
 stamp([[1.013,1.19,10.656],[1.323,1.19,10.656],[1.323,2.11,10.656],[1.013,2.11,10.656]],[[1,0],[1,1],[0,1],[0,0]],print(460,155,D.pillar),K.print)
 // 看板の裏の台。立て札は読めないので行だけ。
 timber(1.52,2.98,.88,.93,9.34,9.80,pineLight);box(1.56,2.94,F,.88,9.38,9.76,0x4a4038);stop(1.52,2.98,9.34,9.80)
 const card=print(180,120,D.tag(0));for(const u of [1.8,2.5]){at(u,9.62,.1,()=>{face([-.13,.94,.03],[.13,.94,.03],[.13,1.16,-.03],[-.13,1.16,-.03],0xf3f1ea);stamp([[-.12,.95,.031],[.12,.95,.031],[.12,1.14,-.021],[-.12,1.14,-.021]],[[0,0],[1,0],[1,1],[0,1]],card,K.print)})}
}
// 細い鋼管の腰掛け。座は平たい棒を並べる。
function seat(q,u,v){
 const {rod,box,stop,mobile}=q,k=0xb9bcae,s=.17
 for(const a of [-s,s]){rod([u+a,F-.02,v-s],[u+a,.42,v-s],.011,k,K.metal,5);rod([u+a,F-.02,v+s],[u+a,.42,v+s],.011,k,K.metal,5);rod([u+a,.42,v-s],[u+a,.42,v+s],.011,k,K.metal,5)}
 for(let i=0;i<(mobile?5:8);i++){const b=-s+2*s*i/(mobile?4:7);box(u-s,u+s,.425,.44,v+b-.014,v+b+.014,k,K.metal)}
 stop(u-s,u+s,v-s,v+s)
}
function bento(q,w,d,nums,food,n){
 const {box,pane,lid,top,board,stamp,face,rod}=q
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const a=-w+.05+.275*i,y=j?1.16:.74,k=(i+j*4+n)%6,num=j?i:i+4
  box(a+.03,a+.225,y,y+.055,-.1,.09,[0xd9b377,0x8f2327,0xe5dac4,0x2b2a28][k%4]);top(a+.04,a+.215,-.09,.08,y+.057,food[k])
  if(k%2)box(a+.05,a+.24,y+.05,y+.06,-.17,-.11,0xd9b377)
  pane(a,.17,a+.26,.17,y,y+.34);pane(a,-.17,a,.17,y,y+.34);if(i===3)pane(a+.26,-.17,a+.26,.17,y,y+.34);lid(a,a+.26,-.17,.17,y+.34)
  board([a+.04,.176],[a+.225,.176],y+.255,y+.32,nums[num])
 }
 for(let i=0;i<3;i++){box(-.5+.34*i,-.28+.34*i,1.56,1.62,-.1,.08,[0x2b2a28,0xd9b377,0x8f2327][i]);top(-.49+.34*i,-.29+.34*i,-.09,.07,1.622,food[(i+n)%6])}
}
function noodles(q,w,d,p){
 const {box,board,rod,lathe,face,stamp,mobile}=q,wire=0x1c1d1f
 // 上段に箱と立て札、中段に針金の籠と器入り、下段に金色の袋と箸。
 for(let i=0;i<2;i++){const a=-.04+.31*i;box(a,a+.29,1.16,1.285,-.14,.06,0xdfb52a);board([a,.062],[a+.29,.062],1.16,1.285,p.crate)}
 face([-.29,1.16,.08],[-.09,1.16,.08],[-.09,1.44,.0],[-.29,1.44,.0],0xf4f1ea);stamp([[-.285,1.165,.082],[-.095,1.165,.082],[-.095,1.43,.006],[-.285,1.43,.006]],[[0,0],[1,0],[1,1],[0,1]],p.poster,K.print)
 board([-.59,.214],[-.45,.214],1.2,1.42,p.small);board([.0,.214],[.17,.214],1.09,1.155,p.label)
 const basket=(a0,a1,y,h)=>{for(const z of [y,y+h])for(const [m,n] of [[[a0,-.13],[a1,-.13]],[[a1,-.13],[a1,.14]],[[a1,.14],[a0,.14]],[[a0,.14],[a0,-.13]]])rod([m[0],z,m[1]],[n[0],z,n[1]],.003,wire,K.metal,4);const c=mobile?4:8;for(let i=0;i<=c;i++){const a=a0+(a1-a0)*i/c;for(const b of [-.13,.14])rod([a,y,b],[a,y+h,b],.002,wire,K.metal,3)}}
 basket(-.56,-.32,1.165,.11);for(let i=0;i<4;i++)lathe(-.5+.12*(i%2),-.06+.12*Math.floor(i/2),[[1.17,.045],[1.25,.055],[1.255,.057],[1.256,0,0xdfb52a]],0xe9dcc0,10)
 basket(-.02,.40,.745,.10);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const a=.0+.135*i,b=-.05+.1*j;face([a,.75,b+.03],[a+.12,.75,b+.03],[a+.115,.95,b-.02],[a+.005,.95,b-.02],0xd3a93c,K.metal);face([a+.035,.78,b+.024],[a+.085,.78,b+.024],[a+.082,.9,b-.006],[a+.038,.9,b-.006],0x201c18)}
 for(let i=0;i<9;i++)box(-.46+.03*i,-.437+.03*i,.74,.93,-.12,.08,i%4===3?0xf0ebe0:0x9f2a35);for(const a of [-.49,-.17])box(a,a+.012,.74,.95,-.13,.1,0x18191b)
 box(.44,.56,.74,.86,-.02,.1,0xd8dcdd,K.metal);box(-.5,-.2,1.56,1.72,-.1,.08,0xc99a5e);board([-.5,.082],[-.2,.082],1.56,1.72,p.chair);for(let i=0;i<6;i++)box(.02+.09*i,.09+.09*i,1.56,1.66+.03*(i%2),-.1,.06,[0xd7e3ec,0xf0d9dc,0xe9dfb4][i%3])
}
