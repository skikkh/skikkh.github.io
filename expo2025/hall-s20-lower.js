// S20 の1階。受付のある広間、上り階段、創意の園、歴世、詩、コンサートホール、ショップ。
import {at,back,UNIT,F1,F2,C1,C2,pts,smooth,along,curves,rooms,oval,grow,inside,upFlights,upLandings,downFlights,downLandings,diner,C0,CEIL,BEAM} from './hall-s20-plan.js'
import {K,side,seeded} from './hall-s20-kit.js'
import {plantCell,shadowCell} from './hall-s20-print.js'
import {tone,mix,lattice,stairs,wallRail,balustrade,sheet,card,facing,pouf,local,shell,smallTable,ware,cupShape} from './hall-s20-parts.js'

const w3=(X,Y,y)=>{const [x,z]=at(X,Y);return [x,y,z]}
export const lowerLights={
 entry:{ambient:[.66,.535,.4],lights:[[640,215,3.4,[.5,.41,.29],1.7],[618,300,3.4,[.5,.41,.29],1.7],[600,390,3.4,[.5,.41,.29],1.7],[596,480,3.4,[.45,.37,.26],1.7],[735,640,3.5,[.35,.29,.2],2.2]],window:[[620,165,2.4,2.2,.5],[590,150,1.4,1.7,.35]]},
 stair:{ambient:[.72,.61,.48],lights:[[660,700,7.7,[.42,.34,.24],2.6],[800,730,7.7,[.42,.34,.24],2.6],[930,800,7.7,[.42,.34,.24],2.6]]},
 under:{ambient:[.6,.48,.35],lights:[[900,790,2.6,[.3,.24,.17],1.8],[1100,820,3.4,[.4,.32,.23],1.9]]},
 garden:{ambient:[.76,.68,.66],lights:[[1580,880,3,[.24,.23,.14],2],[1530,985,3,[.28,.2,.22],2],[1400,1010,3,[.2,.16,.36],2.3],[1395,860,3,[.34,.24,.14],2.3],[1275,980,3,[.14,.2,.34],2.2],[1490,730,3,[.12,.28,.24],2.1]]},
 passage:{ambient:[.72,.575,.415],lights:[[1240,650,3.5,[.4,.32,.22],2],[1060,650,3.5,[.4,.32,.22],2],[930,600,3.5,[.4,.32,.22],2]]},
 shop:{ambient:[.72,.58,.42],lights:[[860,260,3.4,[.42,.34,.24],2],[850,360,3.4,[.42,.34,.24],2],[850,450,3.4,[.42,.34,.24],2],[790,300,3.4,[.36,.29,.2],1.6]],window:[[870,190,1.6,2,.55]]},
 lobby:{ambient:[.72,.6,.46],lights:[[1100,190,3.2,[.35,.28,.2],2]]},
 diner:{ambient:[.69,.62,.525],lights:[[255,230,2.05,[.27,.225,.165],1.5],[232,345,2.05,[.27,.225,.165],1.5],[234,450,2.05,[.27,.225,.165],1.5],[362,335,2.05,[.27,.225,.165],1.5],[366,430,2.05,[.27,.225,.165],1.5],[392,555,2.05,[.27,.225,.165],1.5],[194,537,2.05,[.28,.235,.17],1.6],[300,660,2.6,[.27,.23,.175],2]],window:[[345,150,1.7,2.4,.42],[128,500,1.6,1.6,.5]]},
 // 店先の札。日中は空の光、夜は店の明かりだけを受ける。
 deck:{ambient:[.13,.105,.08],lights:[[345,140,2.2,[.3,.23,.15],1.6]],window:[[330,20,7,12,.62]]},
 hall:{ambient:[.36,.265,.185],lights:[[1385,330,3.3,[1.05,.82,.58],2.2,.35],[1330,400,3.3,[.6,.45,.31],2.2,.2],[1190,380,3.3,[.42,.31,.21],2.4],[1070,420,3.3,[.34,.25,.17],2.2]]}
}
const lowerRoom=(x,z)=>{const [X,Y]=back(x,z);return X>1190&&Y>720?'garden':Y>590&&X>690?'under':'entry'}

export function lower({s,clear,glow,ink,art,scene,ink1,mobile}){
 const seg=mobile?12:18,rand=seeded(167020),print=ink1
 // ── 入口広間 ──
 const front=pts('504,121 715,225 708,255 695,293 682,350 679,400 685,465 699,516 727,574 733,583 567,706 533,670 494,618 468,570 444,507 431,450 426,412 425,356 430,306 440,258 454,217 479,161')
 s.in(lowerRoom)
 s.level(grow(rooms.lower[1]),F1,1,tone.oak,{angle:1.05})
 const wave=smooth(curves.waveOut,14).map(p=>at(...p)),west=smooth([...curves.westFront,...curves.westStair.slice(1)],14).map(p=>at(...p))
 const near=(list,x,z)=>Math.min(...list.map(p=>Math.hypot(p[0]-x,p[1]-z)))
 s.level(grow(front,3),C1-.002,-1,{k:K.mirror,c:[1,.8,.55],light:[.5,.5,.5,0]},{cell:.45,coord:(x,z)=>{const a=near(wave,x,z)-.25,b=near(west,x,z);return [a/(a+b),z]}})
 s.in('entry')
 s.wall([...curves.westFront,...curves.westStair.slice(1,6)],F1,C1,[600,400],tone.white)
 s.wall(curves.westStair.slice(4),F1,F2,[700,650],tone.white)
 s.wall(pts('780,829 793,835 834,850 897,866 964,879 1034,886'),2.4,F2+.03,[900,780],tone.white,{off:.02})
 s.in('under')
 s.wall(curves.westLift,F1,C1,[960,800],tone.white)
 s.wall([[793,835],[834,850]],F1,C1,[820,780],tone.white,{off:-.03})
 {const [x,z]=at(812,842),yaw=facing([812,842],[830,790]);s.block([x,F1+1.05,z],[.86,2.1,.02],{k:K.satin,c:[.9,.88,.85]},{yaw});s.block([x+Math.sin(yaw)*.03,F1+1.02,z+Math.cos(yaw)*.03],[.03,.16,.04],tone.steel,{yaw})}
 for(const [c,t] of [[[...curves.westFront,...curves.westStair.slice(1)],[600,400]],[curves.westLift,[960,800]],[pts('1174,885 1214,881'),[1190,820]]])s.wall(c,F1,F1+.09,t,tone.black,{off:.012,dy:.2})
 // 1階昇降機。乗降操作は未再現で、扉と乗場枠だけを置く。
 s.wall([[1102,889],[1108,889]],F1,C1,[1130,820],tone.white);s.wall([[1108,889],[1172,886]],F1+2.25,C1,[1130,820],tone.white);s.wall([[1172,886],[1214,881]],F1,C1,[1190,820],tone.white)
 liftDoors(s,F1,print)
 // 鏡面天井の器具溝と白い投光器。
 {const p=smooth(pts('640,205 622,290 606,380 600,470 610,540'),10)
  for(let i=1;i<p.length;i++){const a=w3(...p[i-1],C1-.03),b=w3(...p[i],C1-.03);s.tube(a,b,.018,tone.white,4)}
  for(const d of [.12,.36,.6,.84]){const q=p[Math.round(d*(p.length-1))],c=w3(...q,C1-.16);s.tube([c[0],c[1]+.05,c[2]],[c[0]+.05,c[1]-.12,c[2]+.03],.045,{k:K.satin,c:[.95,.94,.92]},10);s.ball([c[0]+.05,c[1]-.125,c[2]+.03],.036,{k:K.glow,p:1.9,c:[1,.9,.74]},8)}}
 // 階段前に吊る透明な防煙板。
 {const a=at(545,690),b=at(722,566),n=[.6,0,.8],l=Math.hypot(b[0]-a[0],b[1]-a[1])
  clear.in('entry');clear.quad([[a[0],C1-.52,a[1]],[b[0],C1-.52,b[1]],[b[0],C1,b[1]],[a[0],C1,a[1]]],n,[[0,0],[l,0],[l,1],[0,1]],{k:1,p:.15,c:[1,.9,.75]})
  s.tube([a[0],C1-.52,a[1]],[b[0],C1-.52,b[1]],.006,{k:K.glow,p:.9,c:[.95,.88,.78]},4)
  for(let i=1;i<4;i++){const q=mix([a[0],0,a[1]],[b[0],0,b[1]],i/4);s.tube([q[0],C1-.52,q[2]],[q[0],C1,q[2]],.004,{k:K.glow,p:.85,c:[.9,.83,.74]},4)}}
 // 組木の曲面壁。床際の黒い幅木の裏から照らす。
 s.in('entry');s.wall(curves.waveOut,F1,C1,[600,600],tone.felt,{off:.03})
 const boards=lattice(s,curves.waveOut.slice(2),F1+.12,F1+.12+8*.458,[600,600],{glow:.85,off:.1})
 s.wall(curves.waveOut.slice(2),F1,F1+.13,[600,600],tone.black,{off:.4,dy:.2});flat(s,curves.waveOut.slice(2),F1+.13,[600,600],.36,.4,tone.black)
 // 協賛者の札。実写と同じく視線の高さの板へ直に貼る。
 {const pick=[[2,3],[3,3],[4,3],[5,3],[5,4],[6,3]],row=boards.filter(b=>b.d>6.2&&b.d<11.5)
  pick.forEach(([,j],k)=>{const list=row.filter(b=>b.j===(k===4?4:k===3?4:3)&&!b.used),b=list[k%2?1:0]||list[0];if(!b)return;b.used=1
   const n=[Math.sin(b.yaw)*Math.cos(b.pitch),-Math.sin(b.pitch),Math.cos(b.yaw)*Math.cos(b.pitch)]
   card(print.in('entry'),b.c.map((q,i)=>q+n[i]*.031),b.yaw,.5,.235,ink['partner'+k],{k:1,c:[.2,.12,.06]},-b.pitch)})}
 // 導入文。白い壁に茶色の文字。
 sheet(print.in('entry'),[...curves.westFront,...curves.westStair.slice(1)],[600,400],5.15,F1+1.72,3.35,1.804,ink.title,{k:1,c:[.36,.22,.15]},.008,14)
 // 受付の木の台2基。
 for(const [X,Y,g] of [[662,268,.12],[640,352,.3]]){
  const c=w3(X,Y,F1),yaw=facing([X,Y],[560,Y-30])
  s.block([c[0],F1+.93,c[2]],[1.35,.06,.58],tone.pale,{yaw})
  for(const k of [-.56,-.19,.19,.56]){const q=[c[0]+Math.cos(yaw)*k,F1+.45,c[2]-Math.sin(yaw)*k];s.block(q,[.24,.9,.5],{k:K.plank,p:.2+g+k*.3,c:[.84,.64,.42]},{yaw})}
  s.block([c[0]+Math.sin(yaw)*.05,F1+1.05,c[2]],[.34,.2,.02],{k:K.satin,c:[.9,.89,.86]},{yaw,pitch:-.3})
 }
 // ── 上り階段 ──
 s.in('stair');stairs(s,upFlights,upLandings,{pad:[.13,0]})
 wallRail(s,glow,upFlights,'left',[700,640],!mobile,curves.westStair.slice(2).concat(curves.westUpper.slice(4)));balustrade(s,upFlights.slice(0,2),'right')
 {const p=upFlights[2].right.map((q,i)=>w3(...q,F1+(F2-F1)*(21+i)/30+.92));s.path(p,.021,tone.brass,8);p.forEach((q,i)=>i%3===0&&s.tube([q[0],q[1]-.92,q[2]],q,.012,tone.steel,6))}
 {const a=[812,752],b=[826,704],c=[(a[0]+b[0])/2,(a[1]+b[1])/2],yaw=facing(c,[760,640]),[x,z]=at(...c);card(print.in('stair'),[x+Math.sin(yaw)*.02,F1+2.72,z+Math.cos(yaw)*.02],yaw,.42,.118,ink.lift,{k:1,c:[.2,.17,.15]})}
 // 点字の警告突起（段鼻手前30cm）。
 for(const f of [upFlights[0],downFlights[0]]){
  const a=at(...f.left[0]),b=at(...f.right[0]),g=at(...f.left[1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if((g[0]-a[0])*n[0]+(g[1]-a[1])*n[1]>0)n=n.map(q=>-q)
  for(let i=1;i<l/.06-1;i++)for(let j=0;j<5;j++){const t=i*.06/l,q=[a[0]+(b[0]-a[0])*t+n[0]*(.32+j*.06),F1+.003,a[1]+(b[1]-a[1])*t+n[1]*(.32+j*.06)];s.block(q,[.022,.006,.022],{k:K.satin,c:f===upFlights[0]?[.8,.66,.48]:[.9,.87,.84]},{yaw:.6})}
 }
 // ── 銅の鎖幕と通路の茶色い柱 ──
 s.in('under');clear.in('garden');clear.wall(pts('1190,762 1200,810 1213,880'),F1+.03,F1+2.6,[1230,820],{k:4,p:.72,c:[.72,.48,.35]},{dy:.8,step:6})
 s.tube(w3(1189,756,F1+2.61),w3(1214,881,F1+2.61),.018,tone.steel,6)
 s.wall([[1189,754],[1200,810],[1214,881]],F1+2.62,C1,[1100,820],tone.white,{off:.06});s.in('garden');s.wall([[1189,754],[1200,810],[1214,881]],F1+2.62,C1,[1300,820],tone.hammer,{off:.06});s.in('under')
 s.in('passage');{const c=w3(1192,744,(F1+C1)/2),yaw=facing([1188,744],[1260,735]);s.block(c,[.46,C1-F1,.2],tone.veneer,{yaw})}
 // ── 創意の園 ──
 garden({s,clear,glow,ink,scene,print,seg,rand,mobile})
 // ── 歴世と詩 ──
 s.in((x,z)=>{const [X,Y]=back(x,z);return ['shop','passage',Math.max(0,Math.min(1,(X+Y*.5-1060)/120))]})
 const walk=pts('794,147 1000,322 968,412 968,443 989,500 1042,548 1111,574 1202,580 1290,564 1370,530 1390,542 1443,590 1459,605 1402,650 1341,690 1351,703 1270,722 1186,734 1135,739 1046,735 978,722 914,699 862,674 816,643 781,610 746,564 722,519 705,462 698,409 701,362 712,308 726,266 741,231 757,201')
 s.level(grow(walk,3),F1+.003,1,tone.oak,{angle:-.5});s.level(grow(walk,3),C1-.004,-1,tone.ceiling)
 s.wall(curves.waveInShop,F1,C1,[900,420],{k:K.plain,c:[.93,.87,.79]})
 s.wall(curves.waveInShop.slice(10),F1,F1+.09,[950,600],tone.black,{off:.012,dy:.2})
 s.wall(curves.ovalOut,F1,C1,[900,640],tone.felt,{off:.02})
 lattice(s,curves.ovalOut,F1+.12,F1+.12+7*.458,[1100,700],{glow:.8,off:.08})
 s.wall(curves.ovalOut,F1,F1+.13,[1100,700],tone.black,{off:.4,dy:.2});flat(s,curves.ovalOut,F1+.13,[1100,700],.36,.4,tone.black)
 // 来場者の植物が重なる投影。壁の曲がりに沿わせ、株ごとに揺らす。
 {const total=along(smooth(curves.waveInShop,5))(0).length*UNIT
  for(let i=0;i<(mobile?46:74);i++){
   const d=total-1.9-rand()*7.1,h=1.0+rand()*.75,w=h*.52,y=F1+.38+rand()*(2.55-h)+h/2,q=.72+rand()*.28
   sheet(art,curves.waveInShop,[950,600],d,y,w,h,plantCell(Math.floor(rand()*16)),{k:1,p:rand(),c:[q,q,q],light:[.5,.5,.5,0]},.012+i*.0004,3,rand()>.5)
  }
  sheet(print.in('passage'),curves.waveInShop,[950,600],total-1.1,F1+1.22,.6,.136,ink.scan,{k:2,p:.75,c:[.85,.9,1]})
  sheet(print,curves.waveInShop,[950,600],total-.42,F1+1.52,.52,.598,ink.generations,{k:1,c:[.25,.16,.11]})
  // QRは判読用に作らず、外形と三隅の位置だけを置く。
  sheet(print,curves.waveInShop,[950,600],total-1.1,F1+1.62,.5,.5,[0,0,1,1],{k:4,p:0,c:[.8,.86,1]})
 }
 // 詩。暗い木の壁へ真鍮の鉤で札束を掛ける。
 s.in('passage');s.wall(curves.cardWall,F1,C1,[1320,640],tone.dark,{off:.01})
 s.wall([[1341,690],[1351,703]],F1,C1,[1300,720],tone.veneer)
 {const c=curves.cardWall,L=along(smooth(c,5))(0).length*UNIT,cols=Math.floor((L-.12)/.132)
  for(let j=0;j<21;j++)for(let i=0;i<cols;i++){
   const d=.1+(i+.5)*.132+(rand()-.5)*.018,y=F1+.32+j*.119+(rand()-.5)*.012
   const f=along(smooth(c,5)),q=f(d/UNIT),p=at(...q.p),yaw=facing([1400,650],[1350,570])+(rand()-.5)*.16
   const t=.004+.012*rand(),b=[p[0]+Math.sin(yaw)*(.03+t/2),y,p[1]+Math.cos(yaw)*(.03+t/2)]
   s.block(b,[.1,.084,t],{k:K.plain,c:[.93,.89,.83]},{yaw})
   const o=[b[0]+Math.sin(yaw)*(t/2+.0012),y,b[2]+Math.cos(yaw)*(t/2+.0012)]
   if(rand()>.36)card(print,o,yaw,.1,.084,ink['poem'+Math.floor(rand()*6)],{k:1,c:[.16,.13,.12]})
   else card(art.picture,o,yaw,.1,.084,shadowCell(Math.floor(rand()*4)),{k:2,p:.93,c:[1,1,1]})
   s.tube([p[0],y+.05,p[1]],[p[0]+Math.sin(yaw)*.045,y+.036,p[1]+Math.cos(yaw)*.045],.0028,tone.brass,4)
  }}
 shop({s,clear,glow,rand,mobile,seg})
 concert({s,clear,rand,mobile,seg})
 // 天井の投影機と空調。歴世の映像は2台から投じる。
 s.in('passage');for(const [X,Y] of [[1080,640],[985,590]]){const c=w3(X,Y,C1-.24);s.block(c,[.5,.17,.42],{k:K.satin,c:[.93,.93,.92]},{yaw:.7});s.tube([c[0],C1,c[2]],c,.025,tone.steel,6);s.ball([c[0]-.16,c[1],c[2]+.2],.05,{k:K.glow,p:1.6,c:[.9,.95,1]},8)}
}
// 幅木の上面。曲線を内外にずらした帯。
function flat(s,curve,y,toward,a,b,m){
 const p=smooth(curve,11),n=side(p,toward),q=p.map(r=>at(...r))
 for(let i=1;i<q.length;i++)s.quad([[q[i-1][0]+n[i-1][0]*.02,y,q[i-1][1]+n[i-1][1]*.02],[q[i][0]+n[i][0]*.02,y,q[i][1]+n[i][1]*.02],[q[i][0]+n[i][0]*b,y,q[i][1]+n[i][1]*b],[q[i-1][0]+n[i-1][0]*b,y,q[i-1][1]+n[i-1][1]*b]],[0,1,0],[[0,0],[.2,0],[.2,.3],[0,.3]],m)
}
export function liftDoors(s,y,print){
 const a=at(1108,889),b=at(1172,886),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],o=[(b[1]-a[1])/l,-(b[0]-a[0])/l],turn=Math.atan2(o[0],o[1]),r=[Math.cos(turn),-Math.sin(turn)]
 for(const k of [-1,1]){s.block([c[0]+r[0]*k*.33-o[0]*.06,y+1.05,c[1]+r[1]*k*.33-o[1]*.06],[.65,2.1,.03],tone.steel,{yaw:turn});s.block([c[0]+r[0]*k*(l/2-.02),y+1.1,c[1]+r[1]*k*(l/2-.02)],[.09,2.25,.12],tone.steel,{yaw:turn})}
 s.block([c[0],y+2.17,c[1]],[l,.14,.12],tone.steel,{yaw:turn});s.block([c[0]-o[0]*.1,y+1.1,c[1]-o[1]*.1],[l+.1,2.25,.02],{k:K.plain,c:[.12,.12,.12]},{yaw:turn})
 s.block([c[0]-r[0]*(l/2+.17)+o[0]*.02,y+1.05,c[1]-r[1]*(l/2+.17)+o[1]*.02],[.08,.2,.015],tone.steel,{yaw:turn})
}

const theme={
 feed:{ball:[.8,.86,.6],lamp:[.93,.97,.72]},soothe:{ball:[.88,.77,.8],lamp:[.98,.88,.92]},life:{ball:[.75,.71,.85],lamp:[.68,.56,1]},
 pattern:{ball:[.89,.79,.72],lamp:[1,.8,.58]},program:{ball:[.72,.78,.87],lamp:[.62,.8,1]},game:{ball:[.73,.81,.78],lamp:[.55,.87,.82]}
}
// 1か所の展示群：操作球、脚付き半球ケース、床の球、吊り球、光る題字。位置は平面図の円と写真の重なりから置く。
const groups=[
 {name:'feed',at:[1572,884],face:[1470,860],items:[['desk',-8,14],['case',-22,-8,1.02,.19],['case',14,34,.86,.21],['case',-34,34,1.12,.18],['floor',6,-20,.31],['floor',22,10,.26],['floor',-14,36,.34]]},
 {name:'soothe',at:[1518,966],face:[1430,900],items:[['desk',0,-6],['case',-26,20,.95,.21],['case',20,-30,1.1,.19],['case',-6,28,.8,.23],['floor',26,-6,.32],['floor',-20,-4,.26],['floor',10,20,.33]]},
 {name:'life',at:[1398,1022],face:[1398,900],items:[['desk',14,0],['case',-22,-6,.86,.21],['case',-6,-28,1.18,.2],['case',34,16,.98,.19],['floor',-18,18,.28],['floor',2,14,.23],['floor',36,-16,.2],['floor',14,28,.25]]},
 {name:'pattern',at:[1400,842],face:[1300,800],items:[['desk',-20,8],['case',6,-24,1.06,.2],['case',26,0,.9,.2],['case',4,18,.82,.19],['floor',-8,-14,.21],['floor',16,22,.23],['floor',-26,-16,.18]]},
 {name:'program',at:[1266,975],face:[1360,960],items:[['desk',0,8],['case',4,-26,.98,.22],['case',24,28,.86,.2],['case',-6,40,1.12,.19],['floor',22,-10,.3],['floor',10,-44,.24],['floor',30,8,.2]]},
 {name:'game',at:[1494,706],face:[1430,790],items:[['desk',-10,12],['case',18,20,.86,.2],['case',30,34,1.06,.2],['case',34,-2,1.28,.18],['floor',-26,-8,.26],['floor',10,-6,.22],['floor',44,18,.18]]}
]
// 球どうし、球と支柱が食い込まない位置へ、近い組から少しずつ離す。壁からの距離も保つ。
const room=(()=>{const p=[[curves.eastGarden,[1400,900]],[[[1475,618],[1561,690]],[1460,760]],[curves.stairWestGarden,[1430,760]],[[[1214,881],[1286,1169]],[1400,950]],[curves.planetWall,[1420,760]]];return p.map(([c,t])=>({c:smooth(c,8),n:side(smooth(c,8),t)}))})()
export const clusters=groups.map(g=>{
 const q=g.items.map(([type,x,y,h,r])=>({type,x:g.at[0]+x,y:g.at[1]+y,h,r,ball:type==='floor'?h:type==='desk'?.33:r,mid:type==='floor'?h:type==='desk'?.86:h}))
 for(let k=0;k<90;k++){
  for(let i=0;i<q.length;i++)for(let j=0;j<i;j++){
   const a=q[i],b=q[j],v=Math.abs(a.mid-b.mid),sum=a.ball+b.ball;let need=v<sum?Math.sqrt(sum*sum-v*v)+.015:0
   for(const [p,o] of [[a,b],[b,a]])if(p.type==='floor'&&o.type!=='floor')need=Math.max(need,p.ball+.035)
   const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||.01,e=(need/UNIT-d)/2;if(e>0){a.x+=dx/d*e;a.y+=dy/d*e;b.x-=dx/d*e;b.y-=dy/d*e}
  }
  for(const a of q)for(const {c,n} of room){let d=1e9,i=0;c.forEach((p,j)=>{const e=Math.hypot(p[0]-a.x,p[1]-a.y);if(e<d){d=e;i=j}});const [x,z]=at(a.x,a.y),[u,w]=at(...c[i]),s=(x-u)*n[i][0]+(z-w)*n[i][1],m=a.ball+.05-s;if(d*UNIT<1&&m>0){a.x+=n[i][0]*m/UNIT;a.y+=n[i][1]*m/UNIT}}
 }
 return {...g,items:q.map(a=>[a.type,a.x-g.at[0],a.y-g.at[1],a.h,a.r])}
})
function garden({s,clear,glow,ink,scene,print,seg,rand,mobile}){
 s.in('garden')
 const poly=rooms.lower[2]
 s.level(grow(poly),F1+.0015,1,tone.resin);s.level(grow(poly,4),C1-.006,-1,tone.hammer)
 s.wall(curves.eastGarden,F1,C1,[1400,900],tone.hammer);s.wall([[1475,618],[1561,690]],F1,C1,[1460,760],tone.hammer)
 s.wall(curves.stairWestGarden,F1,C1,[1430,760],tone.hammer);s.wall([[1526,806],[1534,812]],F1,C1,[1530,850],tone.hammer)
 s.wall([[1214,881],[1250,1024],[1286,1169]],F1,C1,[1400,950],tone.hammer)
 // 西壁の縦溝の木戸。閉じた姿で、奥は公開されていない。
 {const a=at(1220,906),b=at(1236,968),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=side([[1220,906],[1236,968]],[1400,930])[0],yaw=Math.atan2(n[0],n[1]),c=[(a[0]+b[0])/2+n[0]*.03,(a[1]+b[1])/2+n[1]*.03];s.block([c[0],F1+1.22,c[1]],[l,2.44,.04],{k:K.veneer,c:[.47,.29,.17]},{yaw});for(let i=0;i<22;i++){const t=(i+.5)/22-.5;s.block([c[0]+Math.cos(yaw)*t*l+n[0]*.028,F1+1.22,c[1]-Math.sin(yaw)*t*l+n[1]*.028],[.03,2.42,.022],{k:K.veneer,c:[.62,.4,.23]},{yaw})}}
 // 惑星の投影面。設計写真と同じ湾曲壁の創意の園側。
 s.wall(curves.planetWall,F1,C1,[1420,760],tone.white,{off:-.02})
 {const p=smooth(curves.planetWall,8),n=side(p,[1420,760]),f=along(p),L=f(0).length
  for(let i=1;i<p.length;i++){const q=[p[i-1],p[i]].map(r=>at(...r)),u=[(i-1)/(p.length-1),i/(p.length-1)]
   scene.quad([[q[0][0]+n[i-1][0]*.012,F1+.13,q[0][1]+n[i-1][1]*.012],[q[1][0]+n[i][0]*.012,F1+.13,q[1][1]+n[i][1]*.012],[q[1][0]+n[i][0]*.012,C1-.42,q[1][1]+n[i][1]*.012],[q[0][0]+n[i-1][0]*.012,C1-.42,q[0][1]+n[i-1][1]*.012]],[n[i][0],0,n[i][1]],[[u[0],0],[u[1],0],[u[1],1],[u[0],1]],{k:2,p:L*UNIT/3.04,c:[1,1,1]})}}
 // 見学用の輪と石形の腰掛け。
 {const c=w3(1418,742,F1+1.38),yaw=facing([1418,742],[1405,660]),r=[Math.cos(yaw),0,-Math.sin(yaw)],n=[Math.sin(yaw),0,Math.cos(yaw)],put=(a,b,d)=>[c[0]+r[0]*a+n[0]*d,c[1]+b,c[2]+r[2]*a+n[2]*d],m={k:K.satin,c:[.87,.79,.74]}
  // かぶと形の覗き窓。創意の園側は生成りの丸い殻と硝子、投影側は黒い縁。
  const N=mobile?20:32,rows=[[.262,-.2],[.3,-.197],[.35,-.158],[.392,-.085],[.41,0],[.402,.055],[.375,.1],[.375,.1],[.35,.114],[.225,.104],[.21,.06],[.262,-.2]],smooth0=6,shell={k:K.satin,c:[.89,.8,.74]},face={k:K.satin,c:[.13,.115,.11]}
  const norm=(k,j)=>{const one=i=>{const e=rows[i][0]-rows[i-1][0],h=rows[i][1]-rows[i-1][1],l=Math.hypot(e,h)||1;return [h/l,-e/l]};if(j>smooth0)return one(j);const u=one(Math.max(1,k)),v=one(Math.min(smooth0,k+1)),q=[u[0]+v[0],u[1]+v[1]],l=Math.hypot(...q)||1;return [q[0]/l,q[1]/l]}
  for(let j=1;j<rows.length;j++){if(j===smooth0+1)continue;for(let i=0;i<N;i++){const g=[i,i+1].map(k=>k/N*6.28319),q=(a,k)=>put(Math.cos(a)*rows[k][0],Math.sin(a)*rows[k][0],rows[k][1]),v=(a,k)=>{const [e,h]=norm(k,j);return [0,1,2].map(t=>(r[t]*Math.cos(a)+(t===1?Math.sin(a):0))*e+n[t]*h)};s.quad([q(g[0],j-1),q(g[1],j-1),q(g[1],j),q(g[0],j)],[v(g[0],j-1),v(g[1],j-1),v(g[1],j),v(g[0],j)],[[0,0],[.1,0],[.1,.1],[0,.1]],j>smooth0?face:shell)}}
  clear.in('garden')
  for(let i=0;i<N;i++){const g=[i,i+1].map(k=>k/N*6.28319),m={k:1,p:1,c:[.9,.95,.95]},q=n.map(v=>-v),o=g.map(a=>clear.v(put(Math.cos(a)*.258,Math.sin(a)*.258,-.185),q,[0,0],m));clear.tri(clear.v(put(0,0,-.2),q,[0,0],m),o[0],o[1])}
  for(const k of [-1,1])s.tube(put(k*.4,0,0),put(k*.5,0,0),.062,m,12)
  s.tube([c[0],c[1]+.4,c[2]],[c[0],C1,c[2]],.02,tone.white,8)
  for(let i=0;i<16;i++){const y=c[1]+.5+i*.052;s.tube([c[0]-n[0]*.0212,y,c[2]-n[2]*.0212],[c[0]+n[0]*.0212,y,c[2]+n[2]*.0212],.005,face,4)}
  const q=w3(1440,790,F1+.2);s.block(q,[.52,.4,.42],{k:K.plain,c:[.5,.5,.48]},{yaw:yaw+.2,taper:1.06})
  const o=w3(1360,800,C1-.32);s.block(o,[.56,.2,.44],{k:K.satin,c:[.93,.92,.91]},{yaw});s.ball([o[0]+n[0]*.23,o[1],o[2]+n[2]*.23],.06,{k:K.glow,p:1.9,c:[1,1,1]},10)}
 for(const cl of clusters){
  const t=theme[cl.name],shell={k:K.satin,c:t.ball},stem={k:K.satin,c:[.93,.91,.9]}
  for(const [type,X,Y,h,r] of cl.items){
   const p=at(cl.at[0]+X,cl.at[1]+Y)
   if(type==='floor'){s.ball([p[0],F1+h,p[1]],h,shell,seg);continue}
   if(type==='case'){
    const y=F1+h
    s.tube([p[0],F1,p[1]],[p[0],y-r*.9,p[1]],.02,stem,8);s.lathe([p[0],F1,p[1]],[[.07,0],[.07,.008],[.01,.008]],stem,12)
    s.ball([p[0],y,p[1]],r,shell,seg,0,Math.PI/2)
    s.lathe([p[0],y,p[1]],[[r,0],[r*.955,.004]],{k:K.glow,p:1.25,c:[1,.97,.92]},seg);s.lathe([p[0],y-.004,p[1]],[[r*.955,0],[.01,0]],{k:K.satin,c:mix(t.ball,[1,1,1],.72),light:[.55,.53,.51,0]},seg)
    clear.in('garden');clear.ball([p[0],y,p[1]],r*.985,{k:2,c:[1,1,1]},seg,Math.PI/2,Math.PI)
    specimen(s,[p[0],y,p[1]],r,cl.name,rand);continue
   }
   // 傾いた切り口に端末を収めた大きな球。
   const c=[p[0],F1+.86,p[1]],yaw=facing([cl.at[0]+X,cl.at[1]+Y],cl.face),axis=[Math.sin(yaw),Math.cos(yaw),.62],R=.33,cut=.74
   s.tube([p[0],F1,p[1]],[p[0],F1+.6,p[1]],.024,stem,8)
   s.lathe(c,[...Array.from({length:12},(_,i)=>{const g=cut+(Math.PI-cut)*(1-i/11);return [R*Math.sin(g),R*Math.cos(g)]}),[.01,R*Math.cos(cut)]],{k:K.satin,c:mix(t.ball,[1,1,1],.25)},seg+4,{tilt:axis})
   const n=[Math.sin(yaw)*Math.sin(.62),Math.cos(.62),Math.cos(yaw)*Math.sin(.62)],o=c.map((q,i)=>q+n[i]*(R*Math.cos(cut)+.004))
   card(s,o,yaw,.235,.165,[0,0,.23,.16],{k:K.glow,p:1,c:[.12,.16,.17]},Math.PI/2-.62)
  }
  // 吊り球。群ごとの高さの散り方は写真の比率で推定。
  const count=mobile?11:15
  for(let i=0;i<count;i++){
   const a=i*2.399+cl.at[0],d=10+Math.sqrt(i/count)*66,X=cl.at[0]+Math.cos(a)*d+(cl.face[0]-cl.at[0])*.18,Y=cl.at[1]+Math.sin(a)*d+(cl.face[1]-cl.at[1])*.18
   if(!inside(poly,X,Y)||!inside(poly,X+14,Y)||!inside(poly,X-14,Y)||!inside(poly,X,Y+14)||!inside(poly,X,Y-14))continue
   const r=.1+.055*((i*7+3)%5)/4,y=F1+2.02+1.02*((i*11+4)%count)/count,p=at(X,Y)
   s.ball([p[0],y,p[1]],r,{k:K.globe,c:t.lamp},seg);s.tube([p[0],y+r,p[1]],[p[0],C1,p[1]],.004,{k:K.plain,c:[.62,.56,.52]},4);s.tube([p[0],C1-.045,p[1]],[p[0],C1,p[1]],.034,tone.steel,8)
  }
  const box=ink[cl.name],[X,Y]=[cl.at[0]+(cl.face[0]-cl.at[0])*.34,cl.at[1]+(cl.face[1]-cl.at[1])*.34],yaw=facing([X,Y],cl.face),p=w3(X,Y,F1+2.28)
  clear.in('garden');card(clear,p,yaw,box[4]+.08,box[5]+.06,[0,0,1,1],{k:1,p:.3,c:[.95,.92,.9]})
  card(print.in('garden'),[p[0]+Math.sin(yaw)*.012,p[1],p[2]+Math.cos(yaw)*.012],yaw,box[4],box[5],box,{k:2,p:1.25,c:[.86,.9,1]})
  for(const k of [-1,1]){const q=[p[0]+Math.cos(yaw)*k*box[4]/2,p[1]+box[5]/2,p[2]-Math.sin(yaw)*k*box[4]/2];s.tube(q,[q[0],C1,q[2]],.0025,tone.steel,3)}
 }
}
// ケース内。写真で判別できた食品の皿、硝子器、模型の種類までに留め、品名は付けない。
function specimen(s,c,r,name,rand){
 const n=name==='game'?7:5
 for(let i=0;i<n;i++){
  const a=i*2.4+rand(),d=r*.62*Math.sqrt((i+.4)/n),x=c[0]+Math.cos(a)*d,z=c[2]+Math.sin(a)*d,h=r*(.12+.3*rand())
  if(name==='feed')s.lathe([x,c[1],z],[[r*.2,0],[r*.24,.012],[r*.2,.016],[.004,.018]],{k:K.satin,c:[[.86,.66,.35],[.75,.4,.22],[.9,.84,.7]][i%3]},9)
  else if(name==='soothe'||name==='life')s.lathe([x,c[1],z],[[r*.13,0],[r*.14,h*.6],[r*.05,h*.75],[r*.05,h],[.002,h]],{k:K.satin,c:[[.95,.94,.92],[.74,.5,.42],[.82,.85,.9]][i%3]},9)
  else if(name==='game')s.block([x,c[1]+h/2,z],[r*.24,h,r*.2],{k:K.satin,c:[[.3,.24,.26],[.72,.28,.26],[.45,.42,.4]][i%3]},{yaw:a,taper:1.2})
  else s.block([x,c[1]+h/2,z],[r*.3,h,r*.24],{k:K.satin,c:[[.88,.86,.83],[.5,.54,.58],[.78,.62,.42]][i%3]},{yaw:a})
 }
}
function shop({s,clear,glow,rand,mobile}){
 s.in('shop')
 // 壁沿いの台：縦溝の木、裏から照らす棚2段、上の木箱。平面図の奥行47cmに合わせる。
 const c=curves.waveInShop.slice(1,8),p=smooth(c,8),n=side(p,[880,360]),q=p.map(r=>at(...r)),line=o=>q.map((r,i)=>back(r[0]+n[i][0]*o,r[1]+n[i][1]*o))
 const fluted={k:K.veneer,c:[.5,.29,.17]}
 s.wall(line(.47),F1,F1+.8,[880,360],fluted,{raw:true});band(s,q,n,F1+.82,0,.5,tone.veneer,1);band(s,q,n,F1+.8,0,.5,tone.veneer,-1);s.wall(line(.5),F1+.8,F1+.82,[880,360],tone.veneer,{raw:true})
 {const f=along(line(.475)),L=f(0).length;for(let d=2;d<L;d+=2.1){const e=f(d),[x,z]=at(...e.p);s.tube([x,F1+.06,z],[x,F1+.78,z],.012,fluted,5)}}
 s.wall(line(.02),F1+.86,F1+2.52,[880,360],{k:K.glow,p:1.02,c:[.98,.91,.66]},{raw:true})
 for(const y of [1.34,1.9]){band(s,q,n,F1+y,.02,.3,tone.veneer,1);band(s,q,n,F1+y-.05,.02,.3,tone.veneer,-1);s.wall(line(.3),F1+y-.05,F1+y,[880,360],tone.veneer,{raw:true})}
 band(s,q,n,F1+2.52,.02,.34,tone.veneer,-1);s.wall(line(.34),F1+2.5,F1+2.72,[880,360],tone.veneer,{raw:true});band(s,q,n,F1+2.72,.02,.34,tone.veneer,1)
 for(let i=0;i<q.length;i+=Math.max(1,Math.round(q.length/7)))s.block([q[i][0]+n[i][0]*.17,F1+1.68,q[i][1]+n[i][1]*.17],[.035,1.7,.32],tone.veneer,{yaw:Math.atan2(n[i][0],n[i][1])})
 // 商品：写真にある白い装身具台、赤い箱、紺の箱、金色の缶。
 const goods=(x,y,z,yaw)=>{
  const k=rand()
  if(k<.5){s.block([x,y+.008,z],[.075,.016,.06],{k:K.satin,c:[.95,.94,.92]},{yaw});s.block([x,y+.06,z],[.06,.085,.008],{k:K.satin,c:[.96,.95,.93]},{yaw,pitch:-.25});s.ball([x+Math.sin(yaw)*.02,y+.045,z+Math.cos(yaw)*.02],.008,{k:K.satin,c:[.86,.5,.14]},6)}
  else if(k<.68)s.block([x,y+.05,z],[.09,.1,.06],{k:K.satin,c:[.72,.08,.09]},{yaw})
  else if(k<.82)s.block([x,y+.035,z],[.11,.07,.08],{k:K.satin,c:[.1,.13,.24]},{yaw})
  else s.tube([x,y,z],[x,y+.1,z],.034,{k:K.steel,c:[.82,.66,.33]},10)
 }
 const f=along(p),L=f(0).length*UNIT
 for(const [y,o,step] of [[.825,.27,.2],[1.345,.17,.23],[1.905,.17,.27]])for(let d=.3;d<L-.3;d+=step*(.8+rand()*.5)){const e=f(d/UNIT),i=Math.min(n.length-1,Math.round(d/L*(p.length-1))),[x,z]=at(...e.p);goods(x+n[i][0]*(o+(rand()-.5)*.12),F1+y,z+n[i][1]*(o+(rand()-.5)*.12),Math.atan2(n[i][0],n[i][1])+(rand()-.5)*.4)}
 // 中央へ出る陳列台。
 {const c=w3(757,350,F1),yaw=facing([757,350],[860,362]);s.block([c[0],F1+.4,c[2]],[1.15,.8,.9],fluted,{yaw});s.block([c[0],F1+.815,c[2]],[1.2,.03,.95],tone.veneer,{yaw});for(let i=0;i<16;i++)goods(c[0]+(rand()-.5)*.85,F1+.83,c[2]+(rand()-.5)*.65,yaw+(rand()-.5))
  // 復刻楽譜の見開き。音符は判読できないため紙面だけ。
  for(const k of [-1,1])s.block([c[0]+Math.cos(yaw)*k*.14,F1+.99,c[2]-Math.sin(yaw)*k*.14],[.27,.32,.012],{k:K.plain,c:[.93,.89,.8]},{yaw:yaw+k*.12,pitch:-.35})}
 // 会計台と、棚を兼ねた奥の仕切り。
 {const a=at(740,508),b=at(864,481),yaw=facing([800,495],[790,440]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2]
  s.block([c[0],F1+.47,c[1]],[l,.94,.56],fluted,{yaw});s.block([c[0],F1+.955,c[1]],[l+.05,.035,.62],tone.veneer,{yaw});s.block([c[0]+.3,F1+1.12,c[1]],[.3,.22,.02],{k:K.satin,c:[.16,.16,.17]},{yaw,pitch:-.35})
  s.in('passage')
  const d=at(781,603),e=at(890,552),g=facing([835,578],[870,650]),m=Math.hypot(e[0]-d[0],e[1]-d[1]),h=[(d[0]+e[0])/2,(d[1]+e[1])/2],o=[Math.sin(g),Math.cos(g)]
  s.block([h[0],F1+1.18,h[1]],[m,2.36,.05],tone.veneer,{yaw:g});s.block([h[0]+o[0]*.14,F1+.4,h[1]+o[1]*.14],[m,.8,.3],fluted,{yaw:g});s.block([h[0]+o[0]*.14,F1+2.3,h[1]+o[1]*.14],[m,.12,.3],tone.veneer,{yaw:g})
  card(s,[h[0]+o[0]*.032,F1+1.53,h[1]+o[1]*.032],g,m-.06,1.4,[0,0,m,1.4],{k:K.glow,p:1,c:[.98,.9,.64]})
  for(const y of [1.22,1.72]){s.block([h[0]+o[0]*.15,F1+y,h[1]+o[1]*.15],[m,.03,.26],tone.veneer,{yaw:g});for(let i=0;i<9;i++){const t=(i+.5)/9-.5;goods(h[0]+Math.cos(g)*t*(m-.2)+o[0]*.16,F1+y+.015,h[1]-Math.sin(g)*t*(m-.2)+o[1]*.16,g)}}
  // 通路との境の引戸。営業中は片側へ寄せ、会計台の脇は固定の硝子で仕切る。
  const pane=(p,q,y0=F1+.02,y1=F1+2.3)=>{const u=at(...p),v=at(...q),n=side([p,q],[870,650])[0],yaw=Math.atan2(n[0],n[1]),l=Math.hypot(v[0]-u[0],v[1]-u[1]);clear.in('shop');clear.quad([[u[0],y0,u[1]],[v[0],y0,v[1]],[v[0],y1,v[1]],[u[0],y1,u[1]]],[n[0],0,n[1]],[[0,0],[1,0],[1,1],[0,1]],{k:1,p:.1,c:[1,.95,.88]});for(const r of [u,v])s.tube([r[0],y0,r[1]],[r[0],y1,r[1]],.018,tone.frame,6);for(const y of [y0,y1])s.block([(u[0]+v[0])/2,y,(u[1]+v[1])/2],[l,.04,.045],tone.frame,{yaw})}
  pane([890,552],[928,534]);pane([888,556],[926,538]);pane([861,495],[888,550])}
 s.in('shop');for(let i=0;i<7;i++){const c=w3(830+i*6,200+i*48,C1-.09);s.tube([c[0],C1,c[2]],[c[0],C1-.13,c[2]],.035,tone.white,8);s.ball([c[0],C1-.135,c[2]],.028,{k:K.glow,p:1.8,c:[1,.88,.7]},8)}
}
function band(s,q,n,y,a,b,m,up){
 for(let i=1;i<q.length;i++)s.quad([[q[i-1][0]+n[i-1][0]*a,y,q[i-1][1]+n[i-1][1]*a],[q[i][0]+n[i][0]*a,y,q[i][1]+n[i][1]*a],[q[i][0]+n[i][0]*b,y,q[i][1]+n[i][1]*b],[q[i-1][0]+n[i-1][0]*b,y,q[i-1][1]+n[i-1][1]*b]],[0,up,0],[[0,i*.17],[0,i*.17+.17],[.3,i*.17+.17],[.3,i*.17]],m)
}
// 平面図の46席。向きは舞台側。
export const seats=pts('1032,360 1033,385 1037,411 1042,438 1050,463 1061,488 1074,512 1080,315 1080,340 1083,365 1087,391 1094,417 1102,443 1112,470 1125,496 1139,520 1127,292 1128,316 1131,342 1136,367 1143,395 1152,421 1162,446 1174,472 1186,496 1198,519 1176,275 1177,300 1180,325 1185,350 1192,376 1201,402 1211,427 1222,452 1236,477 1250,500 1226,267 1226,291 1229,317 1234,343 1240,369 1250,395 1260,418 1271,443 1283,468 1297,490')
function concert({s,clear,mobile}){
 s.in('hall')
 const floor=oval(1.02,48)
 s.level(floor,F1,1,tone.oak,{angle:.31});s.level(floor,C1,-1,{k:K.cloth,c:[.13,.105,.09]})
 // 前室と鎖幕の外側の壁。
 s.wall(curves.ovalOut,F1,C1,[1239,382],{k:K.plain,c:[.42,.3,.22]},{off:.33})
 s.wall(pts('1145,230 1190,218 1274,199 1390,197 1465,235 1490,290'),F1,C1,[1239,382],{k:K.plain,c:[.3,.22,.17]})
 s.wall(pts('1465,258 1481,283 1492,310 1496,335 1494,358 1487,385 1477,409 1462,432 1445,453'),F1,C1,[1239,382],{k:K.plain,c:[.35,.25,.19]})
 // 鎖幕：床までの主幕と上の短い幕。東南と西の出入口は幅1.2mずつ寄せて開ける。
 clear.in('hall')
 const full=oval(.965,120)
 const doors=[[1414,482],[1080,268]],keep=p=>doors.every(d=>Math.hypot(p[0]-d[0],p[1]-d[1])>34)
 let run=[]
 const flush=()=>{if(run.length>2)clear.wall(run,F1+.04,F1+2.66,[1239,382],{k:4,p:1.05,c:[.72,.48,.33]},{raw:true,dy:.9});run=[]}
 for(const p of full)keep(p)?run.push(p):flush();flush()
 // 上の短い幕は上端の灯で白っぽく見える。
 clear.boost=q=>{const k=.5*Math.exp(-(C1-.12-q[1])*1.3);return [k,k*.95,k*.9]}
 clear.wall(oval(.945,96),F1+2.45,C1-.12,[1239,382],{k:4,p:1.05,c:[.8,.62,.5]},{raw:true,dy:.4});clear.boost=null
 {const r=oval(.955,64).map(p=>w3(...p,C1-.1));s.path(r,.016,tone.frame,4)}
 // 客席の上を覆う木の音響板。舞台側は直線で切れ、その奥に黒い幕天井が見える。
 {const a=[.95066,-.31021],b=[.31021,.95066],o=[1040,431],edge=oval(.905,96),rows=6,from=-14,to=275,joint=1.22/UNIT
  const cut=u=>{const h=[],f=q=>(q[0]-o[0])*a[0]+(q[1]-o[1])*a[1]-u;for(let i=1;i<edge.length;i++){const e=f(edge[i-1]),g=f(edge[i]);if(e*g<0){const k=e/(e-g),q=edge[i-1].map((v,j)=>v+(edge[i][j]-v)*k);h.push((q[0]-o[0])*b[0]+(q[1]-o[1])*b[1])}}return [Math.min(...h),Math.max(...h)]}
  const high=u=>C1-.36-.17*Math.sin(Math.PI*(u-from)/(to-from)),m={k:K.veneer,c:[.7,.4,.205],light:[.98,.93,.88,0]},put=(u,w,y=high(u))=>w3(o[0]+a[0]*u+b[0]*w,o[1]+a[1]*u+b[1]*w,y)
  for(let i=0;i<rows;i++)for(let j=0;j<4;j++){
   const d=(to-from)/rows,u=[from+d*(i+j/4)+(j?0:.28),from+d*(i+(j+1)/4)-(j===3?.28:0)],e=u.map(cut)
   for(let k=Math.floor(Math.min(e[0][0],e[1][0])/joint);k*joint<Math.max(e[0][1],e[1][1]);k++){
    const w=e.map(q=>[k*joint+.2,(k+1)*joint-.2].map(v=>Math.max(q[0],Math.min(q[1],v))))
    if(w[0][1]-w[0][0]<.5&&w[1][1]-w[1][0]<.5)continue
    s.quad([put(u[0],w[0][0]),put(u[0],w[0][1]),put(u[1],w[1][1]),put(u[1],w[1][0])],[0,-1,0],[[u[0]*UNIT,w[0][0]*UNIT],[u[0]*UNIT,w[0][1]*UNIT],[u[1]*UNIT,w[1][1]*UNIT],[u[1]*UNIT,w[1][0]*UNIT]],m)
   }
  }
  const e=cut(to),y=high(to);s.quad([put(to,e[0]),put(to,e[1]),put(to,e[1],y+.06),put(to,e[0],y+.06)],[a[0],0,a[1]],[[0,0],[5,0],[5,.06],[0,.06]],m)
  s.wall(oval(.915,72),C1-.17,C1-.02,[1239,382],{k:K.cloth,c:[.46,.42,.39]},{raw:true,dy:.2})
  for(const w of [-26,26]){const c=put(to+9,(e[0]+e[1])/2+w,y+.09),yaw=facing([0,0],[a[0],a[1]]);s.block(c,[.36,.09,.16],tone.night,{yaw});s.block([c[0],c[1]-.052,c[2]],[.3,.012,.1],{k:K.glow,p:1.7,c:[1,.95,.86]},{yaw})}
 }
 // 木の椅子。丸みのある座と、体に沿って曲がる背。
 const wood={k:K.veneer,c:[.7,.43,.24]},M=mobile?4:8,Q=mobile?8:14
 for(const [X,Y] of seats){
  const p=w3(X,Y,F1),yaw=facing([X,Y],[1400,332]),r=[Math.cos(yaw),-Math.sin(yaw)],n=[Math.sin(yaw),Math.cos(yaw)],q=(a,b,y)=>[p[0]+r[0]*a+n[0]*b,F1+y,p[2]+r[1]*a+n[1]*b],way=(a,b,y)=>[r[0]*a+n[0]*b,y,r[1]*a+n[1]*b]
  const rim=Array.from({length:Q},(_,i)=>{const g=i/Q*6.28319,f=v=>Math.sign(v)*Math.abs(v)**.62;return [.235*f(Math.cos(g)),.02+.215*f(Math.sin(g))]}),mid=s.v(q(0,.02,.446),[0,1,0],[0,0],wood)
  const top=rim.map(([a,b])=>s.v(q(a,b,.456),[0,1,0],[a,b],wood));rim.forEach(([a,b],i)=>{const k=(i+1)%Q,e=rim[k];s.tri(mid,top[i],top[k]);s.quad([q(a,b,.436),q(...e,.436),q(...e,.456),q(a,b,.456)],way(a/.235,(b-.02)/.215,0),[[0,0],[0,.1],[.02,.1],[.02,0]],wood)})
  const back0=i=>{const a=-.23+.46*i/M,h=.118*Math.max(.12,1-Math.abs(a/.236)**5)**.4,d=-.228+.85*a*a;return [a,h,d]}
  for(let i=0;i<M;i++){const [a,h,d]=back0(i),[e,k,f]=back0(i+1),N=way(-1.7*(a+e)/2,1,.18),pt=(u,v,w,o)=>q(u,w+o-v*.2,.715+v)
   for(const o of [0,.015]){const sg=o?1:-1;s.quad([pt(a,-h,d,o),pt(e,-k,f,o),pt(e,k,f,o),pt(a,h,d,o)],N.map(v=>v*sg),[[-h,a],[-k,e],[k,e],[h,a]],wood)}
   if(!mobile)for(const g of [-1,1])s.quad([pt(a,g*h,d,0),pt(e,g*k,f,0),pt(e,g*k,f,.015),pt(a,g*h,d,.015)],[0,g,0],[[0,a],[0,e],[.015,e],[.015,a]],wood)}
  for(const a of [-1,1]){s.tube(q(a*.175,.17,.44),q(a*.205,.21,0),.0155,wood,5);s.tube(q(a*.19,-.215,.7),q(a*.205,-.26,0),.0155,wood,5)}
 }
 // 舞台の丸い小卓。
 {const c=w3(1362,392,F1);s.lathe(c,[[.01,.5],[.21,.5],[.215,.49],[.21,.478],[.01,.478]],wood,mobile?12:20);for(let i=0;i<3;i++){const g=i*2.094+.4;s.tube([c[0]+Math.cos(g)*.1,F1+.48,c[2]+Math.sin(g)*.1],[c[0]+Math.cos(g)*.18,F1,c[2]+Math.sin(g)*.18],.012,wood,5)}}
 // グランドピアノ。鍵盤は平面図どおり北側、胴は南へ延びる。
 {const yaw=facing([1366,312],[1405,375]),o=w3(1372,318,F1),r=[Math.cos(yaw),-Math.sin(yaw)],n=[Math.sin(yaw),Math.cos(yaw)],P=(a,b,y)=>[o[0]+r[0]*a+n[0]*b,F1+y,o[2]+r[1]*a+n[1]*b]
  const shape=[[-.74,0],[-.74,1.05],[-.7,1.45],[-.55,1.7],[-.35,1.78],[-.12,1.72],[.03,1.5],[.12,1.22],[.3,1.0],[.55,.82],[.7,.62],[.74,.38],[.74,0]],lac={k:K.satin,c:[.055,.05,.05]}
  const world=shape.map(([a,b])=>back(P(a,b,0)[0],P(a,b,0)[2]))
  s.wall([...world,world[0]],F1+.72,F1+1.0,back(...[P(0,.6,0)[0],P(0,.6,0)[2]]),lac,{raw:true})
  s.level(world,F1+.73,-1,lac);s.level(world,F1+.93,1,{k:K.steel,c:[.6,.42,.2]})
  s.block(P(0,-.12,.74),[1.48,.05,.26],lac,{yaw});s.block(P(0,-.13,.775),[1.22,.018,.15],{k:K.satin,c:[.95,.94,.91]},{yaw})
  for(let i=0;i<36;i++)if([1,1,0,1,1,1,0][i%7])s.block(P(-.6+(i+.72)*.0333,-.09,.79),[.012,.014,.085],lac,{yaw})
  for(const [a,b] of [[-.6,.05],[.6,.05],[-.35,1.45]]){s.tube(P(a,b,.05),P(a,b,.72),.045,lac,8);s.ball(P(a,b,.035),.034,tone.brass,8)}
  // 開いた大屋根と突上棒。
  const hinge=q=>{const t=(q[0]+.74),g=.62;return P(-.74+t*Math.cos(g),q[1],1.01+t*Math.sin(g))},lid=shape.filter(q=>q[1]>.3||q[1]===0).map(q=>[q[0],Math.max(.34,q[1])])
  const top=lid.map(hinge),mid=top.reduce((a,q)=>a.map((v,i)=>v+q[i]/top.length),[0,0,0]),N=[-Math.sin(.62)*r[0],Math.cos(.62),-Math.sin(.62)*r[1]]
  for(let i=0;i<top.length;i++){const a=top[i],b=top[(i+1)%top.length],k=[a,b,mid].map(q=>s.v(q,N,[0,0],lac));s.tri(...k)}
  s.tube(P(.62,.55,1),hinge([.5,.6]),.012,lac,6)
  s.block(P(0,-.02,1.12),[.7,.24,.02],lac,{yaw,pitch:.25})
  s.block(P(0,-.72,.47),[.62,.09,.36],lac,{yaw});for(const a of [-1,1])for(const b of [-1,1])s.block(P(a*.26,-.72+b*.14,.21),[.045,.42,.045],lac,{yaw})}
 for(const [X,Y] of [[1352,250],[1420,430]]){const c=w3(X,Y,F1+.2);s.block(c,[.5,.4,.36],{k:K.satin,c:[.09,.085,.08]},{yaw:facing([X,Y],[1180,400]),taper:1.3})}
 // 西の前室と東南の前室。
 s.in('lobby')
 const l1=rooms.lower[5],l2=rooms.lower[7]
 for(const p of [l1,l2]){s.level(grow(p,6),F1+.001,1,tone.oak,{angle:.9});s.level(grow(p,5),C1-.45,-1,tone.ceiling)}
 s.wall(curves.lobbyIn,F1,C1,[1080,230],tone.white,{off:.19});s.wall([[1232,108],[1232,170],[1220,172],[1226,192],[1145,230]],F1,C1,[1140,190],tone.white,{raw:true})
 s.wall([[1401,512],[1377,527],[1390,540]],F1,C1,[1430,530],tone.white,{raw:true});s.wall([[1445,453],[1520,512],[1489,543],[1443,588],[1459,605]],F1,C1,[1430,530],tone.white,{raw:true});s.wall([[1370,530],[1390,540]],F1,C1,[1400,560],tone.white,{raw:true})
 s.level(pts('1362,500 1522,500 1500,560 1461,612 1376,560'),F1-.004,1,tone.oak,{angle:.9})
 // 前室とホールの間の下がり壁。
 for(const c of [[[1037,306],[1145,230]],[[1401,512],[1445,453]]])s.wall(c,F1+2.35,C1,[1239,382],{k:K.plain,c:[.55,.42,.32]})
 // 前室の両開き戸は開いた姿。
 for(const [X,Y,a,l] of [[924,304,2.35,.88],[1004,322,-.25,.5],[1396,566,1.3,.95],[1432,596,.55,.6]]){const c=w3(X,Y,F1+1.05);s.block(c,[l,2.1,.045],tone.pale,{yaw:a});s.block([c[0]+Math.sin(a)*.04,F1+1.02,c[2]+Math.cos(a)*.04],[.025,.3,.03],tone.steel,{yaw:a})}
}
export function descent({s,glow,print,ink,mobile}){
 // 下り階段は1・2階にまたがる。上階の床下に入る部分には低い天井を付ける。
 s.in('down');stairs(s,downFlights,downLandings,{pad:[.13,.13]})
 s.wall(curves.eastStair,F1,C2,[1600,650],tone.white,{dy:.5});s.wall(curves.eastStair,F1,F1+.09,[1560,850],tone.black,{off:.012,dy:.2})
 s.wall(curves.stairWest,F1,F2,[1620,650],tone.white,{dy:.5});s.wall(curves.stairWest.slice(0,7),F2,C2,[1620,650],tone.white)
 s.wall([[1553,727],[1632,792]],F2-.45,C2,[1600,690],tone.white,{off:.06});s.level(grow(pts('1552,405 1564,450 1573,500 1580,551 1580,618 1572,689 1553,727 1632,792 1651,723 1662,651 1665,617 1664,564 1658,499 1650,456 1656,447 1622,352'),6),C2,-1,tone.ceiling)
 s.level(grow(pts('1553,727 1632,792 1628,804 1612,840 1526,806 1546,750'),4),C1,-1,tone.ceiling)
 s.quad([[...pt(1553,727),C1],[...pt(1632,792),C1],[...pt(1632,792),F2],[...pt(1553,727),F2]].map(([x,z,y])=>[x,y,z]),[-.64,0,-.77],[[0,0],[1,0],[1,1],[0,1]],tone.white)
 s.wall(pts('1622,352 1634,382 1647,415 1657,447'),F1,F2,[1600,470],tone.white);s.wall([[1657,447],[1650,456]],F1,F2,[1600,470],tone.white)
 wallRail(s,glow,downFlights,'left',[1590,650],!mobile,curves.eastStair);wallRail(s,glow,downFlights,'right',[1630,650],!mobile,curves.stairWest)
 const L=along(smooth(curves.eastStair,5))(0).length*UNIT
 sheet(print.in('down'),curves.eastStair,[1560,850],L-.62,F1+1.42,.86,1.158,ink.garden,{k:1,c:[.17,.12,.12]},.008,5)
}
const pt=(X,Y)=>at(X,Y)
// ── レストラン ──
// 図面座標の多角形を直線 (p,q) の左右どちらかで切る。
const half=(poly,p,q,keep)=>{
 const f=r=>((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))*keep,out=[]
 poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],u=f(a),v=f(b);if(u>=0)out.push(a);if(u>=0!==v>=0){const t=u/(u-v);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}})
 return out
}
const dark={k:K.cloth,c:[.2,.195,.2]},steel={k:K.satin,c:[.06,.058,.056]},paper={k:K.satin,c:[.93,.92,.9]}
export function dining({s,clear,menu,bills,mobile}){
 const d=diner,seg=mobile?8:14,fine=!mobile,mid=[300,400],glass=[[240.5,92.5],[452,179.3]],garden=[[89,496],[174,480]]
 s.in('diner')
 // 床板は平面図と同じく、奥へ進むにつれて向きが変わる。境は斜めの突き付け。
 // 薄い仕切り壁と外デッキのガラスの所は広げない。
 const fixed=[...garden,...d.back.slice(1,5)],base=half(grow(d.room,4).map((p,i)=>fixed.some(q=>q[0]===d.room[i][0]&&q[1]===d.room[i][1])?d.room[i]:p),...glass,1),n1=[[150,205],[450,290]],n2=[[150,500],[460,470]]
 const plan=[[half(base,...n1,-1),.37],[half(half(base,...n1,1),...n2,-1),.02],[half(base,...n2,1),-.33]]
 for(const [poly,angle] of plan)s.level(poly,F1+.0006,1,tone.oak,{angle})
 s.level(base,CEIL,-1,tone.white)
 // 壁。長椅子の背の上端から漏れる灯が、壁の下ほど明るい。
 const lift=(from,k)=>p=>{const e=p[1]-F1-from;if(e<-.02)return [0,0,0];const g=k*Math.exp(-e*1.9);return [g,g*.8,g*.55]}
 s.wall(d.west.slice(0,3),F1,CEIL,mid,tone.white);s.wall(d.east.slice(0,4),F1,CEIL,mid,tone.white)
 s.boost=lift(.9,.3);s.wall(d.west.slice(2),F1,CEIL,mid,tone.white,{dy:.24});s.wall(d.east.slice(3),F1,CEIL,mid,tone.white,{dy:.24});s.boost=null
 s.wall(d.end.slice(0,2),F1,CEIL,[195,560],tone.white,{raw:true});s.wall(d.end.slice(1),F1,CEIL,[140,500],tone.white,{raw:true})
 s.wall(d.outer,F1,CEIL,[260,640],tone.white)
 for(let i=1;i<d.back.length;i++){
  const door=i===5||i===8,e=[d.back[i-1],d.back[i]],m=[(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2],to=i<3?[260,560]:[330,730]
  s.wall(e,door?F1+2.1:F1,CEIL,to,tone.white,{raw:true})
  // 手洗いと厨房側の戸。平面図にある位置で、閉じた姿だけを置く。
  if(door){const [nx,nz]=side(e,to)[0],yaw=Math.atan2(nx,nz),q=local(...m,yaw).q,w=Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1])*UNIT;s.block(q(0,.0,1.05),[w,2.1,.045],{k:K.satin,c:[.88,.865,.84]},{yaw});s.tube(q(w*.36,.05,.85),q(w*.36,.05,1.15),.011,tone.steel,6)}
 }
 for(const [c,to] of [[d.outer,[260,640]],[d.back.slice(0,2),[260,560]],[d.west.slice(0,3),mid]])s.wall(c,F1,F1+.07,to,tone.black,{off:.012,dy:.2})
 // ガラスの上端と天井の差をふさぐ見切り。
 for(const c of [[[241.5,95.5],[451,180.5]],[[90,498],[173,482.5]]]){s.wall(c,CEIL,C0+.02,c[0][0]>200?[340,60]:[120,460],tone.white,{raw:true});s.wall(c,CEIL-.002,C0+.02,mid,tone.white,{raw:true,off:.01})}
 beams(s,d)
 benches(s,d,mid)
 // 小卓と椅子。
 const pair=(X,Y,wall)=>{
  const yaw=facing([X,Y],wall),{q}=local(X,Y,yaw),[cx,cz]=q(0,-.56,0).filter((_,i)=>i!==1),c=back(cx,cz)
  smallTable(s,X,Y,yaw);shell(s,...c,[X,Y],fine);lamp(s,X,Y,seg)
 }
 for(const [X,Y] of d.westTables)pair(X,Y,near(d.west,X,Y));for(const [X,Y] of d.eastTables)pair(X,Y,near(d.east,X,Y))
 // 長卓と、その奥の高い卓。
 const axis=(t,u,v)=>[t.at[0]+t.dir[0]*u-t.dir[1]*v,t.at[1]+t.dir[1]*u+t.dir[0]*v]
 for(const t of [d.long,d.high]){
  const high=t===d.high,h=high?1.04:.74,yaw=facing(axis(t,0,0),axis(t,0,20)),{q}=local(...t.at,yaw),L=t.half*2*UNIT,W=t.wide*2*UNIT
  s.block(q(0,0,h-.02),[W,.04,L],{k:K.veneer,c:[.74,.575,.4]},{yaw:yaw+Math.PI/2})
  for(const a of [-1,1])for(const b of [-1,1])s.tube(q(a*(L/2-.12),b*(W/2-.1),0),q(a*(L/2-.12),b*(W/2-.1),h-.04),.018,steel,6)
  // 写真に写る位置：長卓は外デッキ側2脚・奥側3脚。高い卓は写る1脚の足から並びを推定。
  for(const [u,v] of high?[[-28,-1],[0,-1],[28,-1],[-28,1],[0,1],[28,1]]:[[-22,-1],[4,-1],[-30,1],[-5,1],[20,1]])shell(s,...axis(t,u,high?v*(t.wide+9):v>0?t.wide+3:-t.wide+4),axis(t,u,0),fine,high)
 }
 lamp(s,193,534,seg);lamp(s,247,615,seg)
 setting(s,clear,d,axis,seg)
 shelves(s,clear,d,seg,mobile)
 fittings(s,clear,d,seg,mobile)
 reception(s,clear,menu,bills,d,seg,mobile)
}
// 壁上の最も近い点。
const near=(curve,X,Y)=>{let b=1e9,o;for(const p of smooth(curve,4)){const e=Math.hypot(p[0]-X,p[1]-Y);if(e<b){b=e;o=p}}return o}
// 紙張りに見える白い球の吊り灯。
function lamp(s,X,Y,n){
 const seg=Math.max(12,n)
 const [x,z]=at(X,Y),y=F1+1.92
 s.ball([x,y,z],.14,{k:K.glow,p:1.12,c:[1,.915,.76]},seg);s.tube([x,y+.14,z],[x,CEIL,z],.004,tone.white,4);s.tube([x,CEIL-.03,z],[x,CEIL,z],.045,tone.white,8)
}
// 集成材の梁。正面では入口と平行、奥では長卓と平行に、壁から壁へ渡る。
function beams(s,d){
 const list=pts('243,140 226,172 214,204 203,236 195,268 188,300 184,332 182,364 182,396 185,428 188,460 193,492 111,542 121.5,575 131,606 146,636 164,667 183,698 205,728'),turn=[[130,.39],[260,.16],[372,0],[470,-.16],[535,-.265],[575,-.31],[606,-.37],[640,-.42],[730,-.55]]
 const lean=y=>{for(let i=1;i<turn.length;i++)if(y<=turn[i][0]||i===turn.length-1){const [a,b]=[turn[i-1],turn[i]],t=Math.max(0,(y-a[0])/(b[0]-a[0]));return a[1]+t*(b[1]-a[1])}}
 const bar=(X,Y,g,to)=>{
  const c=Math.cos(g),q=Math.sin(g);let l=8
  if(to)l=to;else while(l<320&&inside(d.room,X+c*l,Y+q*l))l+=2
  const a=at(X-c*3,Y-q*3),b=at(X+c*(l+3),Y+q*(l+3)),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  s.block([(a[0]+b[0])/2,(CEIL+BEAM)/2,(a[1]+b[1])/2],[Math.hypot(b[0]-a[0],b[1]-a[1]),CEIL-BEAM,.12],{k:K.plank,p:((X*7+Y*3)%97)/97,c:[.88,.72,.51]},{yaw})
 }
 for(const [X,Y] of list)bar(X,Y,lean(Y))
 bar(99,509,-.3,82)
}
// 壁沿いの長椅子。濃い灰の座と背、木の側板。
function benches(s,d,mid){
 for(const [curve,depth] of [[d.west.slice(2),.52],[d.east.slice(3),.6]]){
  const p=smooth(curve,8),n=side(p,mid),q=p.map(r=>at(...r)),line=o=>q.map((r,i)=>back(r[0]+n[i][0]*o,r[1]+n[i][1]*o)),wood={k:K.veneer,c:[.58,.385,.24]}
  s.wall(line(depth-.04),F1,F1+.09,mid,tone.black,{raw:true,dy:.2});s.wall(line(depth),F1+.09,F1+.36,mid,wood,{raw:true});band(s,q,n,F1+.09,depth-.05,depth,wood,-1)
  s.wall(line(depth+.01),F1+.36,F1+.46,mid,dark,{raw:true,dy:.2});band(s,q,n,F1+.46,.1,depth+.01,dark,1)
  s.wall(line(.16),F1+.46,F1+.86,mid,dark,{raw:true,dy:.2});band(s,q,n,F1+.86,.06,.16,dark,1)
  for(const i of [0,q.length-1]){const o=depth/2+.01,yaw=Math.atan2(n[i][0],n[i][1]);s.block([q[i][0]+n[i][0]*o,F1+.45,q[i][1]+n[i][1]*o],[.04,.9,depth+.04],wood,{yaw})}
 }
}
// 長卓の上の水差しと器（2025-08-27の写真の並び）。料理は置かない。
function setting(s,clear,d,axis,seg){
 const put=(u,v)=>{const [x,z]=at(...axis(d.long,u,v));return [x,F1+.742,z]},smoke={k:5,p:.4,c:[.4,.31,.25]}
 for(const [u,v] of [[-14,-3],[22,-11]]){const c=put(u,v);clear.in('diner').lathe(c,[[.045,.002],[.052,.235]],smoke,seg);clear.lathe(c,[[.044,.12],[.046,.121]],smoke,seg);s.in('diner').path([[.05,.21],[.11,.215],[.125,.12],[.06,.05]].map(([a,b])=>[c[0]+a*.8,c[1]+b,c[2]-a*.6]),.008,{k:K.satin,c:[.3,.23,.19]},5)}
 ware.cup(s,put(-30,0),.041,.09,2,2.2,seg,[.68,.09,.09]);ware.cup(s,put(2,0),.041,.09,2,.4,seg,[.68,.09,.09]);ware.cup(s,put(9,-3),.041,.09,2,.2,seg,[.68,.09,.09])
}
// 外壁に沿う食器棚。柱の間隔61cm、段は1間ごとに半段ずれ、棚板の裏の灯が壁を照らす。
function shelves(s,clear,d,seg,mobile){
 const w=smooth(d.outer,3),f=along(w),bays=[[.5,.83,1.2,1.57,1.94],[.37,.71,1.03,1.37,1.72],[.19,.54,.85,1.18,1.51,1.83],[.39,.72,1.02,1.32,1.62]],{from,bay,count,deep}=d.shelf,wood={k:K.veneer,c:[.55,.385,.25]},TOP=2.14
 const wall={k:K.plain,c:[.95,.9,.8]}
 clear.in('diner')
 for(let i=0;i<count;i++){
  const a=f((from+i*bay)/UNIT).p,b=f((from+(i+1)*bay)/UNIT).p,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],yaw=(()=>{const [u,v]=[at(...a),at(...b)],n=[-(v[1]-u[1]),v[0]-u[0]],t=at(300,560),k=(t[0]-u[0])*n[0]+(t[1]-u[1])*n[1]>0?1:-1;return Math.atan2(n[0]*k,n[1]*k)})(),{q}=local(...m,yaw)
  // 右を先頭にするため、図面の並びと合わせて左右を確かめる。
  const post=(e,x)=>s.block(q(x,.17,TOP/2),[.05,TOP,.17],wood,{yaw})
  post(a,bay/2);if(i===count-1)post(b,-bay/2)
  s.block(q(0,.03+(deep+.05)/2,TOP+.022),[bay+.06,.045,deep+.05],wood,{yaw})
  const rows=bays[i],gaps=[.07,...rows,TOP],n=[Math.sin(yaw),0,Math.cos(yaw)]
  for(let j=1;j<gaps.length;j++){
   const y0=gaps[j-1]-(j>1?.04:0),y1=gaps[j]-(j<gaps.length-1?.04:0),v=[0,.45,1].map(t=>[-1,1].map(k=>s.v(q(k*bay/2,.012,y0+(y1-y0)*t),n,[k*bay/2,y0+(y1-y0)*t],{...wall,light:[.7+.36*t*t,.61+.32*t*t,.48+.27*t*t,0]})))
   for(let k=0;k<2;k++){s.tri(v[k][0],v[k][1],v[k+1][1]);s.tri(v[k][0],v[k+1][1],v[k+1][0])}
  }
  for(const y of rows)s.block(q(0,.03+deep/2,y-.02),[bay+.035,.04,deep],wood,{yaw})
  stock(s,clear,i,rows,TOP+.045,q,yaw,seg,mobile)
 }
}
// 棚の中身。右の3間は2025-08-27、左の1間は06-29の写真の種類と並び。瓶や筒の銘柄は写さない。
function stock(s,clear,bay,rows,top,q,yaw,seg,mobile){
 const g=mobile?6:9,wine={k:K.satin,c:[.05,.06,.055]},pale=[.88,.86,.8],each=(n,from,to,fn)=>{for(let i=0;i<n;i++)fn(n>1?from+(to-from)*i/(n-1):(from+to)/2,i)}
 const pile=(x,y,r,n,p,k,b=.17)=>ware.pile(s,q(x,b,y),r,n,p,k,seg),glass=(x,y,b,t)=>ware.glass(clear,q(x,b,y),cupShape[t],mobile?6:8)
 if(bay===0){
  each(3,-.2,.2,(x,i)=>pile(x,rows[0],.082,4+(i+1)%2,.036,[0,1,0][i]))
  each(5,.02,.27,(x,i)=>glass(x,rows[1],.12+.09*(i%2),'flute'));each(4,.05,.26,x=>glass(x,rows[1],.24,'flute'));for(const y of [0,.092])each(4,-.26,-.05,x=>glass(x,rows[1]+y,.14,'tumbler'))
  each(5,-.24,.24,x=>ware.bottle(s,q(x,.12,rows[2]),.31,wine,pale,g));if(!mobile)each(5,-.2,.27,x=>ware.bottle(s,q(x,.24,rows[2]),.31,wine,pale,6))
  ware.cup(s,q(.22,.16,rows[3]),.047,.1,1,3,seg);ware.pot(s,q(0,.17,rows[3]),.074,2,3,seg,[.62,.3,.14]);ware.cup(s,q(-.22,.16,rows[3]),.047,.1,2,3.1,seg,[.68,.09,.09])
  each(3,-.2,.2,(x,i)=>ware.cup(s,q(x,.17,rows[4]),.045,.085,i?1:0,3,seg));each(2,.06,.18,x=>s.lathe(q(x,.17,top),[[.052,0],[.052,.16],[.046,.17],[.003,.17]],{k:K.steel,c:[.36,.15,.09]},seg))
 }else if(bay===1){
  each(6,-.24,.24,(x,i)=>{for(const b of [.1,.2])s.lathe(q(x,b,rows[0]),[[.018,0],[.032,.02],[.03,.04],[.018,.052],[.003,.056]],{k:K.glaze,p:i%3,c:[1,1,1]},g,{strands:2})})
  s.lathe(q(.15,.17,rows[1]),[[.05,0],[.026,.03],[.03,.07],[.13,.082],[.132,.09],[.003,.086]],{k:K.glaze,p:1,c:[1,1,1]},seg,{strands:7});s.lathe(q(-.14,.17,rows[1]),[[.08,0],[.13,.05],[.132,.055],[.12,.053],[.075,.012],[.003,.01]],{k:K.glaze,p:0,c:[1,1,1]},seg,{strands:9})
  ware.plate(s,q(-.03,.13,rows[2]),.092,2,yaw,seg,[.05,.055,.11]);ware.plate(s,q(-.2,.1,rows[2]),.09,2,yaw,seg);for(const x of [.1,.05])ware.pile(s,q(x,.22,rows[2]),.017,2,.032,2,6)
  posy(s,q(.18,.16,rows[2]),.05,[[[.25,.15,.48],.024],[[.36,.23,.62],.02]],mobile?26:60,.105)
  for(const y of [0,.092])each(7,-.25,.25,(x,i)=>glass(x,rows[3]+y,.13+.02*(i%2),'tumbler'));if(!mobile)each(7,-.25,.25,x=>glass(x,rows[3],.24,'tumbler'))
  ware.cup(s,q(.21,.16,rows[4]),.05,.095,1,3,seg);ware.pot(s,q(0,.17,rows[4]),.082,1,3,seg);ware.cup(s,q(-.21,.16,rows[4]),.05,.095,1,3,seg)
  ware.pot(s,q(.18,.17,top),.07,1,3,seg,[.72,.36,.14]);ware.pot(s,q(-.02,.17,top),.06,0,3,seg);ware.pot(s,q(-.2,.17,top),.068,2,3,seg)
 }else if(bay===2){
  each(3,-.19,.19,(x,i)=>pile(x,rows[0],.085,9-i,.027,i%2));each(3,-.19,.19,(x,i)=>pile(x,rows[1],.083,4+i%2,.036,i?0:1))
  each(6,-.25,.25,x=>glass(x,rows[2],.12,'wine'));each(6,-.22,.27,x=>glass(x,rows[2],.23,'wine'))
  each(5,-.23,.23,x=>s.lathe(q(x,.17,rows[3]),[[.044,0],[.045,.004],[.045,.235],[.04,.24],[.003,.24]],{k:K.satin,c:[.055,.055,.075]},g))
  each(6,-.25,.25,(x,i)=>ware.bottle(s,q(x,.12+.09*(i%2),rows[4]),.275,{k:K.satin,c:[.62,.66,.42]},[.86,.88,.8],g));each(3,-.18,.18,x=>pile(x,rows[5],.05,3,.045,0))
 }else{
  each(3,-.19,.19,(x,i)=>pile(x,rows[0],.085,7+i%2,.027,i%2));each(3,-.19,.19,(x,i)=>pile(x,rows[1],.083,4,.036,(i+1)%2));each(2,-.13,.13,x=>pile(x,rows[2],.1,8,.016,0))
  each(5,-.23,.23,x=>ware.bottle(s,q(x,.15,rows[3]),.23,{k:K.satin,c:[.1,.05,.03]},[.5,.44,.36],g));each(5,-.23,.23,x=>ware.bottle(s,q(x,.15,rows[4]),.31,{k:K.satin,c:[.5,.52,.2]},pale,g));each(2,-.12,.12,x=>ware.pot(s,q(x,.17,top),.075,0,3,seg))
 }
}
// 花を挿した器。tonesは[色,花の半径]。種類の同定ではなく、写真の色・大きさの混じり方だけを写す。
function posy(s,c,r,tones,n,spread){
 s.lathe(c,[[r*.6,0],[r,r*.6],[r*.8,r*1.3],[r*.9,r*1.5]],{k:K.glaze,p:2,c:[1,1,1]},9,{strands:4})
 const rand=seeded(Math.round(c[0]*-977)),base=[c[0],c[1]+r*1.3+spread*.3,c[2]]
 for(let i=0;i<n;i++){
  const a=i*2.4,h=1-(i+.5)/n*1.08,k=Math.sqrt(Math.max(0,1-h*h)),d=[Math.cos(a)*k,h,Math.sin(a)*k],R=spread*(.68+.4*rand()),e=base.map((q,t)=>q+d[t]*R*(t===1?.9:1)),u=[-Math.sin(a),0,Math.cos(a)],w=[-Math.cos(a)*h,k,-Math.sin(a)*h],up=[d[0]*.6,.8,d[2]*.6],t4=[[0,0],[1,0],[1,1],[0,1]]
  if(i%5<2){
   const z=spread*(.24+.2*rand()),g=rand()-.5,v=[0,1,2].map(t=>d[t]*.8+u[t]*g+w[t]*.3)
   s.quad([e.map((q,t)=>q-v[t]*z*.7),e.map((q,t)=>q+u[t]*z*.24),e.map((q,t)=>q+v[t]*z),e.map((q,t)=>q-u[t]*z*.24)],up,t4,{k:K.plain,c:i%2?[.19,.32,.13]:[.32,.42,.17]});continue
  }
  const [tone,size]=tones[i%tones.length],m=size>.03?6:4,z=size*(.85+.35*rand()),c1={k:K.plain,c:tone},turn=rand()*3
  for(let q=0;q<m;q++){const g=turn+q/m*6.2832,f=[0,1,2].map(t=>u[t]*Math.cos(g)+w[t]*Math.sin(g)),o=[0,1,2].map(t=>w[t]*Math.cos(g)-u[t]*Math.sin(g));s.quad([e,e.map((x,t)=>x+(f[t]*.55+d[t]*.25+o[t]*.27)*z),e.map((x,t)=>x+(f[t]+d[t]*.3)*z),e.map((x,t)=>x+(f[t]*.55+d[t]*.25-o[t]*.27)*z)],up,t4,c1)}
 }
}
// 換気扇、空調、非常灯、配膳車、棚を照らす埋込灯。
function fittings(s,clear,d,seg,mobile){
 const wall=(Y,h)=>{const p=smooth(d.outer,3).reduce((a,b)=>Math.abs(b[1]-Y)<Math.abs(a[1]-Y)?b:a),yaw=facing(p,[p[0]+40,Y-13]);return local(...p,yaw)}
 {const {q,yaw}=wall(528);s.block(q(0,.03,1.95),[.3,.3,.06],paper,{yaw});for(const r of [.045,.075,.105])s.path(Array.from({length:13},(_,i)=>q(Math.cos(i/12*6.2832)*r,.064,1.95+Math.sin(i/12*6.2832)*r)),.006,{k:K.plain,c:[.68,.68,.67]},4);s.block(q(.24,.012,1.88),[.07,.12,.02],paper,{yaw})}
 // 空調は梁2本の間に納まる幅広の吹出し。
 {const g=-.29,c=[165,545],yaw=Math.atan2(-Math.sin(g),Math.cos(g)),{q}=local(...c,yaw),y=BEAM-F1+.012;s.block(q(0,0,y+.11),[1.95,.22,.68],{...paper,light:[.86,.845,.81,.08]},{yaw});for(const b of [-.2,.2]){s.block(q(0,b,y-.004),[1.8,.012,.05],{k:K.plain,c:[.06,.06,.065]},{yaw});for(const e of [.05,.085])s.block(q(0,b*(1+e*2.4),y-.006),[1.86,.012,.012],{k:K.satin,c:[.82,.82,.81]},{yaw})}}
 // 避難口の表示灯。外デッキの扉の上、短い梁の側面。
 {const g=-.3,{q,yaw}=local(118,503.2,Math.atan2(-Math.sin(g),Math.cos(g))),sign=[Math.sin(yaw),Math.cos(yaw)],y=2.36,green={k:K.glow,p:1,c:[.05,.52,.31]},white={k:K.glow,p:1.05,c:[.95,1,.97]}
  s.block(q(0,.085,y),[.24,.24,.045],paper,{yaw});s.block(q(0,.109,y),[.215,.215,.004],green,{yaw})
  // 扉の枠と、そこへ走り込む人の形。標準の図記号を棒と点だけで表す。
  const bar=(a,b,w)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=Math.hypot(b[0]-a[0],b[1]-a[1]);s.block(q(m[0],.113,y+m[1]),[l,w,.003],white,{yaw,roll:Math.atan2(b[1]-a[1],b[0]-a[0])})}
  for(const [a,b,w] of [[[.02,.085],[.095,.085],.012],[[.09,.09],[.09,-.09],.012],[[-.01,.035],[.012,-.022],.026],[[.012,-.022],[.045,-.04],.014],[[.045,-.04],[.04,-.085],.014],[[.008,-.02],[-.03,-.055],.014],[[-.03,-.055],[-.075,-.05],.014],[[-.005,.03],[.045,.018],.011],[[-.012,.03],[-.055,.01],.011]])bar(a,b,w)
  s.lathe(q(-.012,.1145,y+.062),[[.017,0],[.002,.0005]],white,10,{tilt:[sign[0],sign[1],1.5708]})}
 // 白い壁の前の配膳車。
 {const [X,Y]=d.cart,{q,yaw}=local(X,Y,facing([X,Y],[X+40,Y-13])),chrome=tone.steel
  for(const a of [-.37,.37]){s.path([q(a,-.2,.06),q(a,-.2,.86),q(a,-.14,.92),q(a,.14,.92),q(a,.2,.86),q(a,.2,.06)],.012,chrome,5);for(const b of [-.2,.2])s.ball(q(a,b,.035),.034,steel,6)}
  for(const y of [.2,.5,.8]){s.block(q(0,0,y),[.74,.012,.4],chrome,{yaw});for(const b of [-.2,.2])s.tube(q(-.37,b,y+.03),q(.37,b,y+.03),.005,chrome,4)}}
 for(const [X,Y] of pts('131,586 154,616 182,664')){const [x,z]=at(X,Y);s.lathe([x,CEIL-.004,z],[[.045,0],[.04,-.004],[.032,.002]],tone.steel,10);s.lathe([x,CEIL-.003,z],[[.032,0],[.002,0]],{k:K.glow,p:1.5,c:[1,.9,.72]},8)}
}
// 入口を入った左の組木と丸卓、店先の品書き。
function reception(s,clear,menu,bills,d,seg,mobile){
 // 展示側と同じ組木が、入口から長椅子の手前まで続く。
 lattice(s,d.east.slice(0,4),F1,F1+6*.458,[330,250],{off:.06})
 const f=along(smooth(d.east.slice(0,4),4)),spot=(m,o,y,turn=0)=>{const e=f(m/UNIT),n=side([e.p,[e.p[0]+e.t[0],e.p[1]+e.t[1]]],[330,250])[0],[x,z]=at(...e.p);return {p:[x+n[0]*o,y,z+n[1]*o],yaw:Math.atan2(n[0],n[1])+turn}}
 // 組木の段に立て掛けた大皿2枚と器。皿の中央の二次元コードは写さない。
 {const a=spot(2.42,.25,F1+1.43),b=spot(2.42,.25,F1+.51);ware.plate(s,a.p,.22,2,a.yaw,mobile?14:24);ware.plate(s,b.p,.205,1,b.yaw,mobile?14:24,[.86,.85,.82]);const c=spot(2.3,.34,F1+1.43),e=spot(2.2,.34,F1+1.43);ware.cup(s,c.p,.041,.085,2,c.yaw,seg,[.68,.09,.09]);ware.cup(s,e.p,.041,.085,0,e.yaw,seg)}
 {const a=spot(.95,.34,F1+1.43);posy(s,a.p,.1,[[[.95,.94,.89],.085],[[.93,.56,.3],.06],[[.42,.27,.63],.026],[[.95,.94,.89],.075],[[.91,.52,.62],.036],[[.5,.34,.68],.024],[[.95,.6,.36],.05]],mobile?36:80,.2);const b=spot(1.35,.33,F1+1.43);for(const y of [0,.086])ware.cup(s,[b.p[0],b.p[1]+y,b.p[2]],.041,.085,2,b.yaw,seg,[.68,.09,.09])}
 const [X,Y]=d.desk,yaw=facing([X,Y],[345,170]),{q}=local(X,Y,yaw)
 s.lathe(q(0,0,0),[[.24,0],[.24,.012],[.03,.02],[.028,.94],[.12,.955],[.3,.96],[.305,.975],[.3,.985],[.003,.985]],steel,mobile?16:28)
 // 飲物の品書き。白い額で、入口側へ傾けて立てる。
 {const h=.42,p=.32,c=q(-.05,.09,.985+h/2*Math.cos(p)+.01),n=[Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)];s.block(c,[.31,h+.02,.018],paper,{yaw,pitch:-p});card(menu.in('diner'),c.map((v,i)=>v+n[i]*.0105),yaw,.28,.395,bills.drinks,{k:5,c:[.93,.93,.94]},p)}
 // 瓶、木の小箱、氷入れ。銘柄の印刷は写さない。
 {const c=q(-.2,-.1,.985);s.lathe(c,[[.075,0],[.09,.15],[.082,.15],[.07,.02],[.003,.018]],paper,seg)}
 for(const [a,b,m] of [[-.2,-.1,[.05,.045,.045]],[-.06,-.17,[.05,.045,.045]],[.1,-.1,[.055,.06,.09]]])ware.bottle(s,q(a,b,.985),.29,{k:K.satin,c:m},[.8,.7,.42],seg)
 s.block(q(.19,.05,1.065),[.16,.16,.14],{k:K.veneer,c:[.8,.62,.38]},{yaw});for(const a of [-1,1])for(const b of [-1,1])s.block(q(.19+a*.037,.05+b*.032,1.1445),[.062,.003,.052],{k:K.plain,c:[.05,.17,.11]},{yaw})
 for(const m of [.98,1.16]){const e=spot(m,.36,F1+.53);s.block(e.p,[.085,.045,.17],paper,{yaw:e.yaw+.25,pitch:.2})}
 // 店先の黒い額の札2枚。1枚目は入口のガラスの前、2枚目は植栽のある東側（位置は推定）。
 d.boards.forEach(([X,Y],i)=>{
  s.in('deck');menu.in('deck')
  const to=i?[405,-30]:[335,20],yaw=facing([X,Y],to),{q}=local(X,Y,yaw,0),box=i?bills.dishes:bills.sets,[w,h]=[box[4],box[5]],p=.26,n=[Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)],up=[-Math.sin(yaw)*Math.sin(p),Math.cos(p),-Math.cos(yaw)*Math.sin(p)],c=q(0,.02,1.22),r=[Math.cos(yaw),0,-Math.sin(yaw)],g=(a,b,o)=>[0,1,2].map(k=>c[k]+r[k]*a+up[k]*b+n[k]*o)
  s.block(q(0,0,.02),[.42,.03,.36],steel,{yaw});s.block(q(0,-.02,.55),[.07,1.06,.04],steel,{yaw})
  s.block(g(0,0,-.012),[w+.05,h+.05,.014],steel,{yaw,pitch:-p})
  for(const k of [-1,1]){s.block(g(k*(w/2+.018),0,.002),[.044,h+.08,.026],steel,{yaw,pitch:-p});s.block(g(0,k*(h/2+.018),.002),[w+.08,.044,.026],steel,{yaw,pitch:-p})}
  card(menu,g(0,0,-.003),yaw,w,h,box,{k:5,c:[.93,.94,.97]},p)
  // 1枚目の上半分の料理写真は、器の大きさと色だけを丸で示す。
  if(!i)for(const [a,b,R,rim,food] of [[-.115,.2,.05,[.86,.85,.84],[.72,.22,.1]],[.004,.208,.05,[.25,.28,.27],[.9,.88,.83]],[.128,.214,.047,[.12,.15,.3],[.9,.84,.86]],[-.075,.062,.078,[.82,.84,.88],[.86,.62,.42]],[.098,.066,.066,[.1,.13,.27],[.33,.13,.09]]]){
   const disk=(R,o,m)=>{const v=s.v(g(a,b,o),n,[0,0],m),e=Array.from({length:18},(_,k)=>s.v(g(a+Math.cos(k*.34907)*R,b+Math.sin(k*.34907)*R,o),n,[0,0],m));e.forEach((x,k)=>s.tri(v,x,e[(k+1)%18]))}
   disk(R,.0005,{k:K.plain,c:rim});disk(R*.76,.0012,{k:K.plain,c:food})
  }
 })
 s.in('diner')
}
