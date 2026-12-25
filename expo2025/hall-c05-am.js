// アルメニア。円柱四本の歴史・交通・都市・ワイン、角柱四本の教育。中央は透けるLEDの網目壁。
import {M,tau} from './hall-c05-kit.js'
import {R,S,armenia,fit} from './hall-c05-print.js'
import {lining,line,rounds,squares,led} from './hall-c05-route.js'
import {ink,black} from './hall-c05-shell.js'
import {film} from './hall-c05-kz.js'
const down=-Math.PI/2,ahead=Math.PI/2
const drum=0xbdb8ae,clay=0x84807a,plinth=0xc4bfb4,slate=0x4a4946
// 触れないよう求める小さな案内。黒い支柱の上で手前へ傾ける。
export function notice(k,u,v,t){
 k.cyl(u,v,.15,.012,.03,black,M.steel,20);k.cyl(u,v,.014,.03,1.06,black,M.steel,8)
 const f=[Math.cos(t),Math.sin(t)],r=[Math.sin(t),-Math.cos(t)]
 const p=(a,b,d)=>[u+r[0]*a*.225+f[0]*(b*.07-d*.8),1.13+b*.14+d*.6,v+r[1]*a*.225+f[1]*(b*.07-d*.8)]
 const q=d=>[p(-1,-1,d),p(1,-1,d),p(1,1,d),p(-1,1,d)]
 k.quad(...q(0),black,M.steel);k.quad(...q(.02),black,M.steel)
 for(let i=0;i<4;i++)k.quad(q(0)[i],q(0)[(i+1)%4],q(.02)[(i+1)%4],q(.02)[i],black,M.steel)
 const e=.93,[x,y,w,h]=ink(R.notice),s=[p(-e,-e,.022),p(e,-e,.022),p(e,e,.022),p(-e,e,.022)]
 k.quad(...s,0xffffff,M.print,[x,y+h,x+w,y+h,x+w,y,x,y])
}
export function armenia8(){return [...rounds.map(p=>[...p,1]),...squares.map(p=>[...p,-1])]}
export function armeniaRoom(k,g){
 const floor=[[line-.02,10.1],[lining(10.1),10.1],[lining(17.2),17.2],[line-.02,17.2]]
 k.quad(...floor.map(([u,v])=>[u,.015,v]),0x4d4b49,M.concrete,null,[0,1,0])
 // 奥の壁と、その左右の銘板・短い光線
 const at=(v,d=0)=>lining(v)-d
 k.quad([at(10.1),.015,10.1],[at(17.2),.015,17.2],[at(17.2),4.6,17.2],[at(10.1),4.6,10.1],0x5b5c62,M.panel)
 k.quad([at(10.1),4.6,10.1],[at(17.2),4.6,17.2],[at(17.2)+.2,4.6,17.2],[at(10.1)+.2,4.6,10.1],0x2b2c30,M.steel)
 for(const v of [11.95,14.35]){
   k.turned(at(v)-.02,1.68,v,.03,.36,.46,.1387,0x2a2b2e,M.steel);k.sign(at(v)-.04,1.68,v,.4,.32,.1387,ink(R.plate))
   k.bar([at(v-.5)-.02,1.24,v-.5],[at(v+.5)-.02,1.24,v+.5],.02,.02,0xf4f6ff,M.light)
 }
 // 壁沿いの低い連続灯
 k.box(line+.45,lining(10.1)-.1,.345,.375,10.1,10.118,0xf2f5ff,M.light);k.box(line+.45,lining(17.2)-.1,.345,.375,17.182,17.2,0xf2f5ff,M.light)
 k.quad([at(10.2)-.012,.345,10.2],[at(17.1)-.012,.345,17.1],[at(17.1)-.012,.375,17.1],[at(10.2)-.012,.375,10.2],0xf2f5ff,M.light)
 // 左へ倒した題字と水平の本文。入口側から見える順に並べる。
 const words=(r,u,wall)=>{
   const v=wall?17.192:10.108,t=wall?ahead:down,s=wall?1:-1
   k.sign(u,2.36,v,.86,2.82,t,ink(r),M.print,0xffffff,3)
   const rows=ink([R.rows[0],R.rows[1],256,184])
   k.sign(u+s*.86,2.6,v,.66,.474,t,rows);k.sign(u+s*.86,2.05,v,.66,.474,t,ink([R.rows[0]+276,R.rows[1],256,184]));k.sign(u+s*.86,1.5,v,.66,.474,t,ink([R.rows[0]+552,R.rows[1],256,184]))
 }
 words(R.history,5.5,0);words(R.peace,8.0,0);words(R.innov,10.6,0)
 words(R.impact,4.95,1);words(R.scale,8.6,1)
 // 「規模」の下にあった丸角の二次元模様。読取用の符号ではなく、白い丸と短い棒の印象だけを置く。
 for(const u of [9.2,9.62])for(const y of [.68,1.02]){if(u>9.5&&y<.8)continue;ring(k,u,y,17.188,.066,.02)}
 for(let i=0;i<34;i++){const u=9.17+(i*7%13)*.041,y=.63+(i*5%12)*.04;if((u<9.31||u>9.53)&&(y>.9||u<9.31))continue;k.box(u-.013,u+.013,y-.011,y+.011,17.188,17.19,0xdedcd5,M.paint)}
 panelLed(k,g)
 for(const [i,[u,v]] of rounds.entries())round(k,u,v,i)
 for(const [i,[u,v]] of squares.entries())square(k,g,u,v,i)
 notice(k,4.0,11.75,ahead);notice(k,3.98,14.35,-.5)
 // 吊り筒の間を渡る黒い配線架と投光器
 for(const v of [10.9,14.6])k.box(4,at(v)-.2,4.96,4.99,v-.015,v+.015,black,M.steel)
 for(const [u,v,s] of [[5.2,10.9,-1],[7.7,10.9,-1],[10.3,10.9,-1],[12.9,10.9,-1],[4.7,14.6,1],[8.1,14.6,1],[10.8,14.6,1],[13,14.6,1]]){k.tube([[u,4.95,v],[u,4.8,v+s*.14]],.045,black,M.steel,10);k.tube([[u,4.799,v+s*.141],[u,4.797,v+s*.143]],.034,0xfff3dd,M.light,10)}
}
function ring(k,u,y,v,r,w){
 for(let i=0;i<16;i++){const a=i/16*tau,b=(i+1)/16*tau,p=(q,s)=>[u+s*Math.cos(q),y+s*Math.sin(q),v];k.quad(p(a,r-w),p(b,r-w),p(b,r),p(a,r),0xdedcd5,M.paint,null,[0,0,-1])}
 k.quad([u-.024,y-.024,v],[u+.024,y-.024,v],[u+.024,y+.024,v],[u-.024,y+.024,v],0xdedcd5,M.paint,null,[0,0,-1])
}
function panelLed(k,g){
 const [a,b,c,d]=led,m=(c+d)/2,y0=.4,y1=2.95
 for(const u of [a,b])k.box(u-.03,u+.03,.015,y1+.03,c,d,black,M.steel,'-y')
 for(const y of [y0-.05,y1])k.box(a,b,y,y+.05,c+.02,d-.02,black,M.steel)
 for(const u of [a+.05,a+2,a+4,a+6,b-.05]){k.box(u-.03,u+.03,.015,y0,m-.03,m+.03,black,M.steel);k.box(u-.08,u+.08,.015,.035,c-.08,d+.08,black,M.steel)}
 for(const u of [a+1,a+2,a+3,a+4,a+5,a+6,a+7])k.box(u-.012,u+.012,y0,y1,m+.02,m+.045,0x1b1c1f,M.steel)
 // 表は通路側から「Armenia」と読め、裏からは網の列と背後が見える。
 g.sign((a+b)/2,(y0+y1)/2,m-.012,b-a-.06,y1-y0,ahead,film(S.led),M.led)
}
// 台の上の座標。x は見る人の右、z は奥。s=1 なら奥が +v、-1 なら奥が -v。
const table=(u,v,s)=>(x,z)=>[u+s*x,v+s*z]
function round(k,u,v,i){
 const p=table(u,v,1),r=.65
 // 石目の台を重ね、二段の光の輪で縁取る。上には同じ径の筒が下がる。
 k.lathe(u,v,[[.6,.015],[.6,.8]],drum,M.model,{seg:48})
 k.lathe(u,v,[[.6,.8],[r,.8],[r,.862],[.628,.875],[.628,.9]],clay,M.model,{seg:48})
 k.lathe(u,v,[[.628,.9],[.615,.903]],0xfff3bf,M.light,{seg:48})
 k.lathe(u,v,[[.615,.903],[.6,.93],[.566,.938]],clay,M.model,{seg:48});k.lathe(u,v,[[.562,.939],[.553,.94]],0xfff3bf,M.light,{seg:48});k.disc(u,.938,v,.553,slate,M.model)
 k.lathe(u,v,[[.655,2.34],[.655,5.65]],drum,M.model,{seg:48});k.lathe(u,v,[[.655,2.34],[.575,2.34]],0x8e8a83,M.model,{seg:48});k.lathe(u,v,[[.575,2.34],[.575,3.4],[0,3.42]],0x3a3937,M.model,{seg:48,inside:true})
 k.disc(u,3.4,v,.09,0xfff0cc,M.light,null,0,14,-1)
 const box=(x,z,w,d,y0,y1,col=clay,mat=M.model,a=0)=>{const q=p(x,z);k.turned(q[0],(y0+y1)/2,q[1],w,y1-y0,d,a,col,mat)}
 const cyl=(x,z,q,y0,y1,col=clay,mat=M.model,n=14)=>{const o=p(x,z);k.cyl(o[0],o[1],q,y0,y1,col,mat,n)}
 const y=.94
 if(i===0){
   k.disc(u,y+.004,v-.02,.32,0xffffff,M.screen,film(S.church),ahead);k.lathe(u,v-.02,[[.336,y],[.336,y+.012],[.32,y+.012]],0xfff6da,M.light,{seg:40})
   // 白く照らされた聖堂。十字平面、胴、錐の屋根
   const h=0xf2f1e8,a=.5,[x,z]=[-.32,.33]
   box(x,z,.1,.17,y,y+.12,h,M.model,a);box(x,z,.17,.1,y,y+.1,h,M.model,a);box(x,z,.07,.18,y+.12,y+.145,h,M.model,a)
   const o=p(x,z);k.cyl(o[0],o[1],.046,y+.12,y+.2,h,M.model,12,false);k.lathe(o[0],o[1],[[.056,y+.198],[0,y+.31]],h,M.model,{seg:12})
   // 透かし筒、割れ目のある城壁、段状の塊、柱群、壺、歯車状の筒、薄い板
   for(let j=0;j<14;j++){const q=j/14*tau,c=p(-.45,.06);for(const s of [-1,1])k.tube([0,1,2,3].map(e=>[c[0]+.07*Math.cos(q+s*e*.35),y+.035*e,c[1]+.07*Math.sin(q+s*e*.35)]),.0055,clay,M.model,4,false)}
   for(const e of [.0,.105]){const c=p(-.45,.06);k.tube(Array.from({length:21},(_,j)=>[c[0]+.072*Math.cos(j/20*tau),y+e,c[1]+.072*Math.sin(j/20*tau)]),.008,clay,M.model,5,false)}
   for(let j=0;j<7;j++)box(-.4+j*.035,-.24-j*.026,.045,.03,y,y+.05+(j%2)*.012,clay,M.model,-.64);box(-.2,-.36,.07,.06,y,y+.09,clay,M.model,-.5);box(-.36,-.33,.07,.05,y,y+.035,clay,M.model,-.4)
   for(let j=0;j<6;j++)cyl(-.05+(j%3)*.037,.42+(j>2?.035:0),.015,y,y+.075+.018*(j%3),clay,M.model,9)
   for(let j=0;j<5;j++)box(.31+.018*j,.27-.01*j,.15-.028*j,.12,y+j*.026,y+(j+1)*.026,clay,M.model,-.5)
   box(.1,.44,.1,.05,y,y+.04,clay,M.model,.3)
   {const c=p(.17,-.39);k.lathe(c[0],c[1],[[.06,y],[.1,y+.052],[.088,y+.108],[.047,y+.135],[.037,y+.112],[.026,y+.07]],clay,M.model,{seg:20})}
   cyl(.02,-.42,.04,y,y+.022,clay,M.model,16);box(.05,-.49,.08,.04,y,y+.018,clay,M.model,-.4)
   for(const [a1,b1] of [[.375,-.175],[.45,-.055],[.315,-.29]]){const c=p(a1,b1);k.lathe(c[0],c[1],[[.056,y],[.056,y+.1],[.04,y+.1],[.04,y+.05]],clay,M.model,{seg:16});for(let j=0;j<5;j++)box(a1+.022*Math.cos(j*1.26),b1+.022*Math.sin(j*1.26),.036,.007,y+.055,y+.097,clay,M.model,j*1.26)}
 }
 if(i===1){
   k.disc(u,y+.004,v,.548,0xffffff,M.screen,film(S.roads),ahead)
   // 都市を示す白い円筒と、浮彫りの国境
   for(const [a,b] of [[104,84],[152,116],[140,172],[186,150],[214,196],[258,232],[300,270],[238,132],[118,132],[330,120],[366,186]]){const [e,f]=[(a/440-.5)*1.096,(.5-b/440)*1.096];cyl(e,f,.011,y+.004,y+.026,0xf2f4f0,M.light,8)}
   const e=fit(armenia,66/440,56/440,270/440,250/440).map(([a,b])=>p((a-.5)*1.096,(.5-b)*1.096));k.tube([...e,e[0]].map(([a,b])=>[a,y+.012,b]),.005,0xe8e2c0,M.light,5,false)
   for(let j=0;j<9;j++)box(.1+j*.012,.43+(j%2)*.004,.007,.012,y+.004,y+.012+((j*5)%4)*.008,0x9ff0e8,M.light)
 }
 if(i===2){
   k.sheet(...[p(0,-.31)].flatMap(([a,b])=>[a,y+.004,b]),.72,.304,ahead,film(S.city),0xffffff,M.screen)
   for(let j=0;j<64;j++){
     const a=(j%10)*.088-.4+.02*((j*7)%3),b=.44-Math.floor(j/10)*.082,h=.03+.16*Math.pow(((j*37)%19)/19,2)
     if(Math.hypot(a,b)>.49||b<-.13)continue
     box(a,b,.05+.012*(j%3),.046,y,y+h,[clay,0x6e6b66,0xbfe8f2][j%7===3?2:j%2],j%7===3?M.glow:M.model,(j%4)*.05)
   }
   for(const [a,b,q] of [[-.2,.05,.1],[.22,.2,.075],[.03,.36,.06]]){const c=p(a,b);k.tube(Array.from({length:25},(_,j)=>[c[0]+q*Math.cos(j/24*tau),y+.018,c[1]+q*Math.sin(j/24*tau)]),.007,0xffe9a4,M.light,6,false)}
   for(let j=0;j<3;j++)k.tube(Array.from({length:12},(_,e)=>{const c=p(-.5+e*.09,.1+.06*Math.sin(e*.6+j*2)+j*.09);return [c[0],y+.006,c[1]]}).filter(c=>Math.hypot(c[0]-u,c[2]-v)<.53),.004,0xffd37a,M.light,4,false)
 }
 if(i===3){
   // 谷を抱く山地。高さ場の面と収穫の色の映像を重ねる。
   const n=22,h=(x,z)=>{const d=Math.hypot(x,z);if(d>.54)return 0;const a=Math.exp(-((x-.18)**2+(z-.24)**2)*16)*.15+Math.exp(-((x+.24)**2+(z-.27)**2)*24)*.11+Math.exp(-((x-.36)**2+(z+.08)**2)*34)*.08;return a*(1+.17*Math.sin(x*41+z*23)+.1*Math.sin(z*67-x*19))*Math.min(1,(.54-d)*9)}
   const o=(a,b)=>{const x=(a/n-.5)*1.08,z=(b/n-.5)*1.08,c=p(x,z);return [c[0],y+.002+h(x,z),c[1]]}
   for(let a=0;a<n;a++)for(let b=0;b<n;b++){if(Math.hypot((a+.5)/n-.5,(b+.5)/n-.5)>.49)continue;k.quad(o(a,b),o(a+1,b),o(a+1,b+1),o(a,b+1),0x787570,M.model)}
   {const c=p(-.14,-.24);k.sheet(c[0],y+.012,c[1],.5,.5,ahead,film(S.wine),0xffffff,M.screen)}
   for(let j=0;j<19;j++){const e=j%5,f=Math.floor(j/5);cyl(.26+e*.036-f*.012,-.13-f*.037,.017,y,y+.05+.018*((j*7)%4),[0x8c5e78,0xa36f86,0x6f4c63][j%3],M.model,10)}
   for(let j=0;j<11;j++)cyl(.02+j*.036,-.41+.02*Math.sin(j),.008,y,y+.028,0x8a9a5b,M.model,6)
 }
}
const world=[[-168,66,-160,71,-125,70,-95,72,-80,68,-62,58,-56,52,-66,45,-76,35,-81,26,-84,30,-97,27,-97,20,-88,21,-83,10,-78,8,-95,15,-106,22,-113,30,-123,38,-125,48,-135,58,-152,59,-165,60],[-80,8,-62,10,-50,0,-35,-7,-40,-22,-55,-35,-66,-45,-68,-55,-74,-50,-71,-30,-76,-14,-81,-4],[-17,14,-16,27,-6,35,11,37,32,31,43,12,51,11,40,-5,36,-20,27,-34,18,-34,12,-17,9,3,-8,5],[-10,37,-9,43,0,46,-4,49,8,54,6,60,14,68,30,70,60,69,75,73,105,77,140,73,178,68,178,62,160,60,140,54,140,46,128,40,122,38,122,30,110,20,106,10,100,8,98,16,90,22,80,8,72,20,60,25,52,17,43,13,35,30,36,36,27,37,22,38,14,44,16,38,8,44,0,38],[114,-22,130,-12,142,-11,153,-27,148,-38,135,-33,116,-35],[-55,60,-22,70,-20,80,-60,80],[129,31,142,34,146,44,139,42],[95,5,105,-7,120,-10,150,-9,140,-1,118,6],[-7,50,2,51,-3,59]]
const onLand=(x,y)=>world.some(p=>{let r=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])r=!r;return r})
function square(k,g,u,v,i){
 const p=table(u,v,-1),e=.56,y=.9
 k.box(u-e,u+e,.015,.84,v-e,v+e,plinth,M.model,'-y');k.box(u-e-.012,u+e+.012,.84,.875,v-e-.012,v+e+.012,0x6b6862,M.model)
 k.quad([u-e+.02,.89,v-e+.02],[u+e-.02,.89,v-e+.02],[u+e-.02,.89,v+e-.02],[u-e+.02,.89,v+e-.02],slate,M.model,null,[0,1,0])
 // 透明覆い。面は薄く、稜線だけが光を拾う。
 for(const [a,b,c,d] of [[-e,-e,e,-e],[e,-e,e,e],[e,e,-e,e],[-e,e,-e,-e]]){g.quad([u+a,.875,v+b],[u+c,.875,v+d],[u+c,1.13,v+d],[u+a,1.13,v+b],0xeaf4f6,M.print);k.bar([u+a,.875,v+b],[u+a,1.13,v+b],.007,.007,0xb7c3c6,M.gloss);k.bar([u+a,1.13,v+b],[u+c,1.13,v+d],.007,.007,0xb7c3c6,M.gloss)}
 g.quad([u-e,1.13,v-e],[u+e,1.13,v-e],[u+e,1.13,v+e],[u-e,1.13,v+e],0xeaf4f6,M.print,null,[0,1,0])
 const s=.58;k.box(u-s,u+s,2.42,5.65,v-s,v+s,drum,M.model,'-y+y')
 for(const [a,b,c,d] of [[-s,-s,s,-.5],[-s,.5,s,s],[-s,-.5,-.5,.5],[.5,-.5,s,.5]])k.quad([u+a,2.42,v+b],[u+c,2.42,v+b],[u+c,2.42,v+d],[u+a,2.42,v+d],0x8e8a83,M.model,null,[0,-1,0])
 k.box(u-.5,u+.5,2.42,3.4,v-.5,v+.5,0x3a3937,M.model,'-y');k.disc(u,3.39,v,.09,0xfff0cc,M.light,null,0,14,-1)
 const box=(x,z,w,d,y0,y1,col=clay,mat=M.model,skip='-y')=>{const q=p(x,z);k.box(q[0]-w/2,q[0]+w/2,y0,y1,q[1]-d/2,q[1]+d/2,col,mat,skip)}
 const cyl=(x,z,r,y0,y1,col=clay,mat=M.model,n=10)=>{const q=p(x,z);k.cyl(q[0],q[1],r,y0,y1,col,mat,n)}
 const show=(x,z,w,d,r,h=y+.004,lift=0)=>{const q=p(x,z);k.sheet(q[0],h,q[1],w,d,down,film(r),0xffffff,M.screen,lift)}
 if(i===0){
   // 円い突起を載せた部品の列。手前が水色、奥へ橙、紫、桃、黄、黒。
   const cols=[0x58d2c6,0xf0963a,0xc45fb4,0xe4b4dd,0xf0d64e,0x3a3a3a]
   for(let r=0;r<6;r++)for(let c=0;c<9;c++){
     const x=-.42+c*.092+(r%2)*.03,z=-.4+r*.104,h=.112+.007*((c*3+r)%4),dark=r===5||(c+r)%8===7
     cyl(x,z,.041,.89,.89+h,dark?0x37383a:0x4b4c4d,M.model,12);cyl(x,z,.0405,.89+h,.89+h+.007,cols[r],dark?M.model:M.glow,12);cyl(x,z,.021,.89+h+.007,.89+h+.017,cols[r],dark?M.model:M.glow,10)
     if((c+r)%3&&c<8){box(x+.046,z,.092,.081,.89,.89+h+.001,dark?0x37383a:0x4b4c4d);box(x+.046,z,.092,.0805,.89+h+.001,.89+h+.007,cols[r],dark?M.model:M.glow)}
   }
   box(0,.36,.72,.24,.89,.95,0x222326,M.steel);show(0,.36,.66,.2,S.tablet,.953,.05)
   for(const [a,b] of [[-.4,.2],[.38,.2],[.42,-.45]])box(a,b,.07,.05,.89,.94,0x2c2d30)
 }
 if(i===1){
   // 陸地の形に並ぶ細柱。拠点の柱だけ高く、紫と青緑に光る。
   const hub=[[2,49,0],[20,41,0],[13,52,0],[30,50,0],[5,43,0],[-9,39,0],[139,36,0],[-118,34,0],[5,53,1],[7,49,1],[-3,43,1],[-4,36,1],[43,42,1],[71,51,1],[-58,-35,1],[-47,-23,1],[-67,-46,1],[-68,-54,1],[2,41,1],[78,13,1],[73,19,1],[-80,40,1],[10,36,1],[29,46,1],[13,-9,1]]
   const at=(x,l)=>[(x-4)/360*1.04,.13+l*.0052]
   for(let a=0;a<56;a++)for(let b=0;b<29;b++){const x=-172+a*6.3,l=77-b*4.7;if(!onLand(x,l))continue;box(...at(x,l),.0138,.0155,.89,.94+.012*((a*5+b*3)%4),0xa39480)}
   for(const [x,l,q] of hub)cyl(...at(x,l),.0068,.89,1.03+.017*Math.abs((x*x+l)%3),q?0x6ff0d2:0xa565ff,M.light,6)
   show(.1,-.125,.4,.162,S.world,.896)
   // 拠点名と年。一覧の列は左から、開設済み、計画、将来。
   const [a,b]=S.names;for(const [j,[x,z]] of [[-.385,0],[-.385,1],[-.185,0],[-.185,1],[.03,0],[.2,0],[.2,1]].entries())show(x+.123,-.285-z*.1505,.2465,.1505,[a+j*176,b,172,105],.896)
 }
 if(i===2){
   show(-.02,.45,.92,.139,S.lab,.896)
   // 白く縁取られた三つの教室
   for(let q=0;q<3;q++){
     const x=-.35+q*.325,z=.15-q*.03,w=.29,d=.42,c=0xdffaff
     for(const h of [.905,1.095])for(const s of [-1,1]){box(x+s*w/2,z,.009,d,h,h+.009,c,M.light,'');box(x,z+s*d/2,w,.009,h,h+.009,c,M.light,'')}
     for(const s of [-1,1])for(const t of [-1,1])box(x+s*w/2,z+t*d/2,.009,.009,.905,1.1,c,M.light,'')
     box(x,z,w,d,.892,.9,0x1f3f40)
     for(let a=0;a<4;a++)for(let b=0;b<9;b++){const m=a===1||a===2;box(x-.09+a*.06,z+.155-b*.036,.025,.018,.9,.934,m?0x9a62e6:0x86e8d5,M.glow);box(x-.09+a*.06,z+.169-b*.036,.025,.006,.934,.948,m?0x9a62e6:0x86e8d5,M.glow)}
     box(x-.06,z-.155,.05,.03,.9,.945,0xa6f5e4,M.glow)
   }
   for(const [x,z] of [[-.38,-.2],[-.18,-.27],[.02,-.35],[.24,-.24],[-.36,-.42]]){cyl(x,z,.055,.89,.918,0x5a5854,M.model,14);cyl(x,z,.02,.915,.925,0x6a6863,M.model,10);for(let j=0;j<8;j++)box(x+.08*Math.cos(j*.785),z+.08*Math.sin(j*.785),.02,.02,.89,.914,0x605e59)}
   for(let j=0;j<44;j++){const x=-.48+((j*31)%97)/100,z=-.5+((j*17)%41)/100;box(x,z,.017,.017,.89,.915,0x66645f);box(x,z+.007,.017,.005,.915,.932,0x66645f)}
   for(let a=0;a<6;a++){box(.42,-.05-a*.05,.18,.028,.89,.9+.004*a,0x55534f);for(let b=0;b<6;b++)box(.35+b*.028,-.05-a*.05,.014,.014,.9,.922+.004*a,0x6a6863)}
 }
 if(i===3){
   // 角柱の格子。奥ほど背が高く、紫・白・青緑が映像の数に応じて灯る。
   const n=20,st=.053
   for(let a=0;a<n;a++)for(let b=0;b<n;b++){
     if(a>5&&a<14&&b>4&&b<11)continue
     const x=(a-9.5)*st,z=(b-9.5)*st,q=(a*73+b*151+a*b*17)%100,h=.89+.045+(b>14?(b-14)*.017*(1+((a*7+b)%3)*.4):0)+(a<2||a>17?.012:0)
     const c=q<52?0xd24be4:q<76?0xdff7f2:q<86?0x7a37c9:0x55524c
     box(x,z,.046,.046,.89,h,c,c===0x55524c?M.model:M.glow)
     if((a*11+b*7)%5<2)box(x,z,.017,.017,h,h+.017,c===0xdff7f2?0x8c8f8c:0xb79bc0)
   }
   k.box(...(()=>{const c=p(0,-.106);return [c[0]-.212,c[0]+.212,.89,.932,c[1]-.159,c[1]+.159]})(),0x202124,M.model,'-y')
   show(0,-.106,.415,.31,S.grid,.934)
 }
}
export {armeniaRoom as armenia}
