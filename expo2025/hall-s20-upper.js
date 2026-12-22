// S20 の2階。心象の緑、七つの薬草、ポーランドの原風景、雲、収穫前、ものの響き、オーラ。
import * as T from './lib/three.module.min.js'
import {at,back,UNIT,F2,C1,C2,CLOUD,pts,smooth,along,curves,rooms,grow} from './hall-s20-plan.js'
import {K,side,seeded} from './hall-s20-kit.js'
import {plantCell,herbCell} from './hall-s20-print.js'
import {tone,mix,lattice,sheet,card,facing,pouf,pedestal} from './hall-s20-parts.js'
import {liftDoors} from './hall-s20-lower.js'

const w3=(X,Y,y)=>{const [x,z]=at(X,Y);return [x,y,z]}
export const upperLights={
 spirit:{ambient:[.5,.455,.42],lights:[[1400,820,7.6,[.12,.11,.14],3],[1250,700,7.6,[.22,.18,.13],2.2],[1130,810,7.6,[.4,.32,.22],2.4],[1500,1000,7.6,[.13,.11,.09],2.4]]},
 corridor:{ambient:[.72,.62,.5],lights:[[1050,650,7.9,[.4,.33,.25],2.4],[930,560,7.9,[.4,.33,.25],2.4],[850,430,7.9,[.36,.3,.22],2.4]],window:[[895,225,6.2,2.7,.8]]},
 cloud:{ambient:[.72,.6,.46],lights:[[880,260,7.9,[.4,.32,.22],2]],window:[[900,232,6.2,2.7,1.1],[840,190,5.4,1.6,.4]]},
 harvest:{ambient:[.72,.6,.46],lights:[[560,250,7.8,[.42,.34,.25],2.4],[560,350,7.8,[.36,.29,.21],2.4],[470,265,5.9,[.34,.25,.14],1.6]],window:[[610,165,6.3,2.7,.95]]},
 matter:{ambient:[.27,.235,.205],lights:[[560,500,6.9,[.4,.31,.22],1.3],[610,585,5.8,[.16,.17,.18],1.5],[665,440,5.8,[.5,.44,.31],1.3]]},
 aura:{ambient:[.7,.585,.455],lights:[[1040,440,7.6,[.4,.325,.235],2],[1110,370,7.6,[.4,.325,.235],2],[1200,320,7.6,[.4,.325,.235],2],[1300,310,7.6,[.4,.325,.235],2],[1400,330,7.6,[.36,.3,.22],2]]},
 east:{ambient:[.74,.68,.6],lights:[[1560,320,7.8,[.32,.28,.22],2.4]],window:[[1722,424,6.5,2.6,1]]},
 down:{ambient:[.72,.655,.575],lights:[[1620,480,7.9,[.34,.29,.23],2.6],[1605,700,3.5,[.32,.26,.19],1.8],[1580,850,3.5,[.34,.28,.22],1.8]],window:[[1722,424,6.5,2.4,.55]]}
}
const upperRoom=(x,z)=>{
 const [X,Y]=back(x,z)
 if(Y<430&&X>1480)return 'east'
 if(X<1040&&Y<370)return ['corridor','cloud',Math.max(0,Math.min(1,(370-Y)/70))]
 return ['corridor','spirit',Math.max(0,Math.min(1,(X-1120)/110))]
}
export function upper({s,clear,cloth,glow,ink,ink1:print,art,scene,mobile}){
 const seg=mobile?12:18,rand=seeded(20250806)
 const main=rooms.upper[0]
 s.in(upperRoom)
 s.level(grow(main),F2,1,tone.oak,{angle:.16});s.level(grow(main),F2-.06,-1,tone.ceiling)
 // 天井は一続きの白。通路の三角の抜き（平面図の破線）は、内側が白く、奥に濃い木の屋根が見える。
 const inner=grow(main,5),lights=[pts('702,428 896,498 856,664')]
 s.pierced(inner,lights,C2,-1,tone.ceiling)
 for(const h of lights){h.forEach((p,i)=>{const u=at(...p),v=at(...h[(i+1)%3]),m=at(...h[(i+2)%3]),l=Math.hypot(v[0]-u[0],v[1]-u[1]);let n=[(v[1]-u[1])/l,-(v[0]-u[0])/l];if((m[0]-u[0])*n[0]+(m[1]-u[1])*n[1]<0)n=n.map(q=>-q);s.quad([[u[0],C2,u[1]],[v[0],C2,v[1]],[v[0],C2+.38,v[1]],[u[0],C2+.38,u[1]]],[n[0],0,n[1]],[[0,0],[l,0],[l,.38],[0,.38]],tone.ceiling)})
  s.level(h,C2+.38,-1,{k:K.veneer,c:[.3,.19,.12]});for(let k=1;k<5;k++){const a=at(...mix(h[0],h[1],k/5)),b=at(...mix(h[0],h[2],k/5));s.block([(a[0]+b[0])/2,C2+.31,(a[1]+b[1])/2],[Math.hypot(b[0]-a[0],b[1]-a[1]),.13,.06],{k:K.veneer,c:[.24,.15,.09]},{yaw:Math.atan2(-(b[1]-a[1]),b[0]-a[0])})}}
 // 1階天井との間の床の小口（階段吹抜け側）。
 s.in('stair')
 for(const c of [pts('567,706 733,583'),pts('982,883 997,769')]){const [a,b]=c.map(p=>at(...p)),n=side(c,[800,760])[0],l=Math.hypot(b[0]-a[0],b[1]-a[1]);s.quad([[a[0],C1,a[1]],[b[0],C1,b[1]],[b[0],F2,b[1]],[a[0],F2,a[1]]],[n[0],0,n[1]],[[0,0],[l,0],[l,.7],[0,.7]],tone.white)}
 s.level(pts('982,883 1031,886 1106,888 1173,886 1215,885 1189,754 1128,759 1058,757 997,769'),C1,-1,tone.ceiling)
 s.wall(pts('567,706 733,583'),F2,C2,[800,700],tone.white)
 s.wall(curves.westUpper,F2,C2,[800,740],tone.white);s.level(grow(pts('567,706 601,735 679,785 746,817 834,850 897,866 982,883 997,769 990,746 926,726 870,702 810,666 763,622 733,583'),4),C2,-1,tone.ceiling)
 s.wall(curves.waveOutStair,C1,C2,[900,800],tone.felt,{off:.03});lattice(s,curves.waveOutStair,C1+.05,C2-.05,[900,800],{off:.1})
 // ── 心象の緑 ──
 s.in('spirit')
 s.wall(pts('1031,886 1085,888 1110,889'),F2,C2,[1060,830],tone.white);s.wall(pts('1106,889 1173,886'),F2+2.2,C2,[1130,820],tone.white);s.wall(pts('1170,886 1215,885'),F2,C2,[1190,820],tone.white)
 liftDoors(s,F2,print)
 s.wall(pts('1215,885 1250,1028 1285,1170'),F2,C2,[1400,950],tone.white)
 s.wall(curves.stairWestRoom,F2,C2,[1400,620],tone.white);s.wall(pts('1553,727 1632,792'),F2,C2,[1500,850],tone.white)
 s.wall(curves.ovalSouthOut,F2,C2,[1250,700],tone.white)
 for(const [c,t] of [[pts('1215,885 1250,1028 1285,1170'),[1400,950]],[curves.stairWestRoom,[1400,620]],[curves.ovalSouthOut,[1250,700]]])s.wall(c,F2,F2+.09,t,tone.black,{off:.012,dy:.2})
 for(const [X,Y,a] of [[1442,632,.86],[1360,686,.42]]){const c=w3(X,Y,(F2+C2)/2);s.block(c,[.5,C2-F2,.27],tone.dark,{yaw:a})}
 herbs({s,ink,art,glow})
 // 天井から同心の弧で垂れる白い薄布。平面図の破線の中心と半径を読み、下端の高さは写真比率。
 const veil=(X,Y,radii,a0,a1,drop)=>radii.forEach((r,k)=>{
  const n=Math.max(8,Math.round(r*(a1-a0)/9)),c=Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [X+r*Math.cos(a),Y+r*Math.sin(a)]}),d=drop[k%drop.length],phase=rand()*6
  s.wall(c,C2-d,C2,[X,Y],tone.cloth,{raw:true,dy:.7,lift:t=>0});s.wall(c,C2-d-.05,C2-d,[X,Y],tone.cloth,{raw:true,dy:.1,lift:t=>.045*Math.sin(t*9+phase)})
 })
 veil(1312,682,[62,74,86],1.2,5.9,[1.25,.85,.5]);veil(1408,610,[44,56],2.2,8.2,[.95,.6]);veil(1522,540,[42,54],1.3,5.2,[1.0,.6])
 veil(1195,790,[28,40,52],-.4,4.4,[.9,.62,.4]);veil(1303,832,[52,66],2.4,7.1,[1.1,.65]);veil(1470,846,[62,76,90],-2.9,2.4,[1.2,.82,.5]);veil(1378,962,[58,74,90],-.5,4.2,[1.25,.85,.5]);veil(1318,1096,[22,36],-1.8,2.8,[.8,.5])
 // 七枚の湾曲スクリーンと操作台。
 screens.forEach(([line,stands],k)=>{
  const c=smooth(pts(line),5),y0=F2+.3,y1=F2+3.05,m={k:K.steel,c:[.55,.55,.55]}
  cloth.in('spirit');cloth.wall(c,y0,y1,[1400,800],{k:5,p:.36,c:[.95,.93,.93]},{raw:true,dy:.7})
  for(const y of [y0,y1])s.path(c.map(p=>w3(...p,y)),.017,m,5)
  for(const p of [c[0],c.at(-1)]){for(const e of [-.018,.018])s.tube(w3(p[0]+e/UNIT,p[1],y0-.02),w3(p[0]+e/UNIT,p[1],y1+.03),.015,m,5);s.tube(w3(...p,y1),w3(...p,C2),.004,tone.steel,3)}
  const L=along(c)(0).length*UNIT
  for(let j=0;j<2;j++)for(const flip of [false,true]){
   const q=[1400,800],t=flip?[2*c[4][0]-q[0],2*c[4][1]-q[1]]:q
   sheet(art,pts(line),t,L*(j?.68:.33),y0+.32+.95,1.02,2.0,plantCell((k*5+j*3)%16),{k:1,p:.13*k+.4*j,c:[1,1,1],light:[.5,.5,.5,0]},.012,5,flip)
   if(flip)break
  }
  stands.forEach(([X,Y],j)=>{
   pedestal(s.in('spirit'),X,Y,F2,(j+k)%2,seg)
   const p=w3(X,Y,F2+.917),yaw=facing([X,Y],[2*X-c[Math.floor(c.length/2)][0],2*Y-c[Math.floor(c.length/2)][1]])
   card(print.in('spirit'),p,yaw,.3,.1075,ink.tablet,{k:3,p:1,c:[.2,.22,.25]},Math.PI/2)
  })
  // 床に落ちる投影。
  for(let j=0;j<2;j++){const m=c[Math.floor(c.length/2)],X=m[0]+(rand()-.5)*110,Y=m[1]+(rand()-.5)*110;card(art,w3(X,Y,F2+.004+.0004*k),rand()*6.28,1.05,2.1,plantCell((k*7+j*5+2)%16),{k:1,p:rand(),c:[.4,.38,.34],light:[.5,.5,.5,0]},Math.PI/2)}
 })
 projectors(s,[[1240,770,1.2],[1335,930,-.6],[1450,740,.4],[1480,930,2.2]],C2-.55)
 // ── ポーランドの原風景 ──
 s.in(upperRoom)
 s.wall(curves.waveIn,F2,C2,[900,550],tone.white);s.wall(curves.waveIn,F2,F2+.1,[900,550],tone.black,{off:.014,dy:.2})
 {const c=smooth(curves.waveIn,7),n=side(c,[900,550]),f=along(c),L=f(0).length*UNIT,a=2.0,b=L-1.35
  // 来場者の左（東）から文字、続いて投影面。
  for(let i=1;i<c.length;i++){const d=i/(c.length-1)*L;if(d<a||d>b)continue
   const u=[(i-1)/(c.length-1)*L,d].map(t=>(b-t)/(b-a)),q=[c[i-1],c[i]].map(p=>at(...p)),y0=F2+.12,y1=C2-.42
   scene.quad([[q[0][0]+n[i-1][0]*.02,y0,q[0][1]+n[i-1][1]*.02],[q[1][0]+n[i][0]*.02,y0,q[1][1]+n[i][1]*.02],[q[1][0]+n[i][0]*.02,y1,q[1][1]+n[i][1]*.02],[q[0][0]+n[i-1][0]*.02,y1,q[0][1]+n[i-1][1]*.02]],[n[i][0],0,n[i][1]],[[u[0],0],[u[1],0],[u[1],1],[u[0],1]],{k:1,p:(b-a)/(y1-y0),c:[1,1,1]})}
  sheet(print.in('corridor'),curves.waveIn,[900,550],L-.68,F2+1.5,.6,.69,ink.landscape,{k:1,c:[.25,.18,.13]})
  s.in('corridor');s.wall([[698,395],[679,395]],F2,C2,[690,340],tone.veneer);s.wall([[1186,734],[1188,754]],F2,C2,[1230,745],tone.pale)}
 projectors(s,[[1010,640,2.6],[880,560,2.1]],C2-.62)
 for(const [X,Y] of [[947,420],[938,453],[1109,596],[1150,612]])pouf(s,X,Y,F2,.235,.42,seg)
 s.in('cloud');s.wall(curves.ovalOutUpper,F2,C2,[900,400],tone.felt,{off:.02});lattice(s,curves.ovalOutUpper,F2+.08,C2-.1,[850,400],{off:.08,glow:.5})
 s.wall([[988,499],[999,487]],F2,C2,[1010,520],tone.veneer);s.wall([[1053,554],[1058,541]],F2,C2,[1030,530],tone.veneer)
 cloud({s,clear,glow,ink,print,rand,mobile})
 harvest({s,clear,glow,ink,print,rand,mobile,seg})
 matter({s,clear,glow,ink,print,rand,mobile})
 const brushes=aura({s,ink,print,mobile,seg})
 // ── 東の踊り場 ──
 s.in('east');s.wall(curves.eastLobby,F2,C2,[1560,350],tone.white);s.wall(curves.ovalNorthOut,F2,C2,[1560,300],tone.white);s.wall([[1506,314],[1494,315]],F2,C2,[1500,350],tone.pale);s.wall([[1476,410],[1489,418]],F2,C2,[1482,380],tone.pale)
 s.wall(curves.eastLobby,F2,F2+.09,[1560,350],tone.black,{off:.012,dy:.2})
 {const a=pts('1622,352 1634,382 1647,415 1657,447');clear.in('east');clear.wall(a,F2+.05,F2+1.05,[1700,410],{k:1,p:.05,c:[1,1,1]});s.path(smooth(a,10).map(p=>w3(...p,F2+1.07)),.022,tone.brass,8)
  const g=pts('1690,449 1756,402'),[u,v]=g.map(p=>at(...p));clear.quad([[u[0],F2+.03,u[1]],[v[0],F2+.03,v[1]],[v[0],C2,v[1]],[u[0],C2,u[1]]],[.55,0,.84],[[0,0],[1,0],[1,1],[0,1]],{k:1,p:.02,c:[1,1,1]})
  for(const t of [0,.5,1]){const q=mix([...u],[...v],t);s.block([q[0],(F2+C2)/2,q[1]],[.06,C2-F2,.12],tone.frame,{yaw:.58})}
  for(const y of [F2+.03,F2+3,C2-.03]){const q=mix([...u],[...v],.5);s.block([q[0],y,q[1]],[Math.hypot(v[0]-u[0],v[1]-u[1]),.06,.1],tone.frame,{yaw:.58})}}
 return brushes
}
export const screens=[
 ['1545,515 1552,560 1548,605',[[1532,538],[1534,585]]],['1480,612 1525,635 1553,665',[[1489,635],[1527,663]]],['1350,655 1335,695 1302,732',[[1327,666],[1302,706]]],['1367,718 1410,717 1457,731',[[1386,735],[1433,741]]],
 ['1290,795 1325,820 1350,860',[[1294,819],[1326,853]]],['1513,805 1470,825 1435,852',[[1501,828],[1460,851]]],['1405,912 1370,940 1340,977',[[1398,937],[1365,970]]]
]
function projectors(s,list,y){
 for(const [X,Y,a] of list){const c=w3(X,Y,y),n=[Math.sin(a),Math.cos(a)];s.block(c,[.5,.18,.42],{k:K.satin,c:[.93,.93,.92]},{yaw:a});s.tube([c[0],y,c[2]],[c[0],C2,c[2]],.022,tone.steel,6);s.tube([c[0]+n[0]*.2,y-.02,c[2]+n[1]*.2],[c[0]+n[0]*.27,y-.02,c[2]+n[1]*.27],.06,tone.night,10);s.ball([c[0]+n[0]*.265,y-.02,c[2]+n[1]*.265],.04,{k:K.glow,p:1.8,c:[.95,.97,1]},8)}
}
function herbs({s,ink,art,glow}){
 // 暗い木の上段パネルに直径約54cmの丸窓。ノブは窓の36cm下。
 const c=curves.eastHerbs,p=smooth(c,5),n=side(p,[1400,900]),f=along(p),L=f(0).length*UNIT,t=[1400,900],W=1.33
 s.wall(c,F2,C2,t,tone.white);s.wall(c,F2,F2+.93,t,{k:K.veneer,c:[.64,.4,.265]},{off:.05})
 for(let k=0;k<7;k++){
  const d=1.15+k*W,q=smooth(Array.from({length:7},(_,i)=>f((d-W/2+.012+(W-.024)*i/6)/UNIT).p),4),mat={k:K.veneer,c:mix([.66,.43,.28],[.74,.49,.33],(k*3%7)/7)}
  // 丸窓を抜いた板を、窓の周りの放射状の面で作る。
  const e=f(d/UNIT),i0=Math.min(n.length-1,Math.round(d/L*(p.length-1))),N=n[i0],R=[N[1],-N[0]],o=at(...e.p),y=F2+1.42,r=.27,place=(u,v,z)=>{const g=f((d+(u*(e.t[0]*R[0]+e.t[1]*R[1]>0?1:-1)))/UNIT),i=Math.min(n.length-1,Math.round(d/L*(p.length-1))),b=at(...g.p);return [b[0]+N[0]*z,y+v,b[1]+N[1]*z]}
  const lo=F2+.95-y,hi=F2+3.12-y,hw=W/2-.008,edge=a=>{const x=Math.cos(a),z=Math.sin(a),k=Math.min(Math.abs(x)>1e-6?hw/Math.abs(x):9,z>1e-6?hi/z:z<-1e-6?lo/z:9);return [x*k,z*k]},corner=[Math.atan2(hi,hw),Math.PI-Math.atan2(hi,hw),Math.PI+Math.atan2(-lo,hw),2*Math.PI-Math.atan2(-lo,hw)]
  const angles=[...Array.from({length:36},(_,i)=>i*Math.PI/18),...corner].sort((a,b)=>a-b);angles.push(angles[0]+2*Math.PI)
  for(let i=1;i<angles.length;i++){
   const a=angles[i-1],b=angles[i];if(b-a<1e-5)continue
   const u=edge(a),v=edge(b),ia=[r*Math.cos(a),r*Math.sin(a)],ib=[r*Math.cos(b),r*Math.sin(b)]
   s.quad([place(...ia,.1),place(...ib,.1),place(...v,.1),place(...u,.1)],[N[0],0,N[1]],[ia,ib,v,u],mat)
   s.quad([place(...ia,.1),place(...ib,.1),place(ib[0]*.93,ib[1]*.93,.045),place(ia[0]*.93,ia[1]*.93,.045)],[-N[0]*.2,-Math.sin(a),-N[1]*.2],[[0,0],[.05,0],[.05,.05],[0,.05]],{k:K.glow,p:.86,c:[.82,.8,.5]})
   const box=herbCell([0,2,1,0,3,0,1][k]),uv=(x,y)=>[box[0]+(box[2]-box[0])*(.5+x*.5),box[1]+(box[3]-box[1])*(.5+y*.5)],cs=[Math.cos(a),Math.sin(a)],ds=[Math.cos(b),Math.sin(b)]
   art.picture.quad([place(0,0,.047),place(0,0,.047),place(ib[0]*.93,ib[1]*.93,.047),place(ia[0]*.93,ia[1]*.93,.047)],[N[0],0,N[1]],[uv(0,0),uv(0,0),uv(...ds),uv(...cs)],{k:2,p:1.12,c:[1,1,1]})
  }
  for(const v of [lo,hi])s.quad([place(-hw,v,.02),place(hw,v,.02),place(hw,v,.1),place(-hw,v,.1)],[0,v<0?-1:1,0],[[0,0],[W,0],[W,.05],[0,.05]],mat)
  const b=place(0,-.41,.1);s.tube(b,[b[0]+N[0]*.035,b[1],b[2]+N[1]*.035],.027,tone.brass,12);s.lathe([b[0]+N[0]*.035,b[1],b[2]+N[1]*.035],[[.027,0],[.001,.002]],tone.brass,12,{tilt:[N[0],N[1],Math.PI/2]})
 }
}
function cloud({s,clear,glow,ink,print,rand,mobile}){
 s.in('cloud')
 const inner=curves.waveInFront
 s.wall(pts('731,262 738,235 762,192 794,146 800,118'),F2,CLOUD,[880,280],tone.hammer);s.wall(pts('710,316 722,276 731,262'),F2,C2,[850,350],tone.white);s.wall(inner,F2,F2+.09,[880,280],tone.black,{off:.014,dy:.2})
 s.level(pts('731,262 762,190 794,144 1004,300 990,350'),CLOUD,-1,tone.hammer);{const a=at(731,262),b=at(990,350),l=Math.hypot(b[0]-a[0],b[1]-a[1]);s.quad([[a[0],CLOUD,a[1]],[b[0],CLOUD,b[1]],[b[0],C2,b[1]],[a[0],C2,a[1]]],[-.3,0,.95],[[0,0],[l,0],[l,.1],[0,.1]],tone.white)}
 s.wall([[690,312],[710,316]],F2,C2,[698,350],tone.veneer)
 sheet(print.in('cloud'),pts('710,316 722,276 731,262'),[850,350],.62,F2+1.45,.52,.598,ink.cloud,{k:1,c:[.2,.17,.15]},.008,3)
 // 天井の小さな埋込灯。
 for(let i=0;i<14;i++){const X=770+(i*61)%190,Y=195+((i*47)%130),q=X-770;if(Y<150+q*.71+24||Y>262+q*.34)continue;const c=w3(X,Y,CLOUD-.004);s.lathe(c,[[.03,0],[.004,-.003]],{k:K.glow,p:1.9,c:[1,.9,.68]},8)}
 // 窓：3枚の硝子と濃い枠。床際に線状の灯。
 const g=pts('787,132 1017,297'),[a,b]=g.map(p=>at(...p)),L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=[Math.sin(yaw),Math.cos(yaw)]
 for(const t of [.02,.27,.63,.98]){const q=mix(a,b,t);s.block([q[0],(F2+CLOUD)/2,q[1]],[.065,CLOUD-F2,.15],tone.frame,{yaw})}
 for(const y of [F2+.035,F2+2.98]){const q=mix(a,b,.5);s.block([q[0],y,q[1]],[L,.07,.13],tone.frame,{yaw})}
 {const q=mix(a,b,.5);s.block([q[0]+n[0]*.17,F2+.012,q[1]+n[1]*.17],[L-.2,.022,.045],{k:K.glow,p:1.7,c:[1,.84,.58]},{yaw})
  glow.quad([[-1,0],[1,0],[1,1],[-1,1]].map(([i,j])=>{const p=mix(a,b,.5+i*.48);return [p[0]+n[0]*(.17+j*.8),F2+.006,p[1]+n[1]*(.17+j*.8)]}),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],{k:3,p:2.2,c:[.62,.42,.22],light:[1,1,1,0]})}
 // パヨンキ：八面体をひもで連ね、角に玉を付ける。吊り点は平面図の9か所。
 const straw={k:K.satin,c:[.86,.64,.45]},hang=pts('808,220 770,241 845,250 821,262 793,276 869,296 904,288 904,325 957,310')
 const octa=(c,r,h,turn)=>{const p=[[c[0],c[1]+h,c[2]],[c[0],c[1]-h*1.15,c[2]]],q=[0,1,2,3].map(i=>[c[0]+r*Math.cos(turn+i*1.5708),c[1],c[2]+r*Math.sin(turn+i*1.5708)]);for(let i=0;i<4;i++){s.tube(q[i],q[(i+1)%4],.0045,straw,3);s.tube(p[0],q[i],.0045,straw,3);s.tube(p[1],q[i],.0045,straw,3);if(!mobile)s.ball(q[i],.0105,straw,5)};return {top:p[0],low:p[1],q}}
 hang.forEach(([X,Y],k)=>{
  const [x,z]=at(X,Y),top=CLOUD-.55-(k*37%5)*.13,turn=k*.7
  s.tube([x,CLOUD,z],[x,top,z],.002,tone.steel,3)
  let y=top-.17,o=octa([x,y,z],.15,.17,turn)
  const big=octa([x,o.low[1]-.34,z],.27,.3,turn+.4),far=octa([x,big.low[1]-.33,z],.36,.32,turn+.1)
  for(const q of [...big.q,...far.q]){const r=.1+.05*((k+q.length)%2);octa([q[0],q[1]-.2-r*.6,q[2]],r,r*1.25,turn+k)}
  for(const q of far.q)octa([q[0],q[1]-.62,q[2]],.13,.17,turn+1)
  if(k%3===0||k===4){const e=octa([x,far.low[1]-.45,z],.3,.38,turn);octa([x,e.low[1]-.26,z],.085,.2,turn)}
 })
}
function harvest({s,clear,glow,ink,print,rand,mobile,seg}){
 s.in('harvest')
 const poly=pts('504,121 718,222 709,252 696,289 690,314 698,395 679,395 604,404 458,406 425,404 425,356 430,306 440,258 454,217 479,161')
 s.level(grow(rooms.upper[2]),F2+.002,1,tone.oak,{angle:1.12});s.level(grow(rooms.upper[2]),F2-.06,-1,tone.ceiling);s.level(grow(poly,15),C2-.003,-1,tone.ceiling)
 s.wall(curves.westFront,F2,C2,[600,300],tone.white);s.wall(curves.westFront,F2,F2+.09,[600,300],tone.black,{off:.014,dy:.2})
 s.wall(curves.waveOutFront,F2,C2,[600,300],tone.felt,{off:.02});lattice(s,curves.waveOutFront.slice(1),F2+.06,C2-.1,[600,300],{off:.08})
 s.wall([[458,406],[604,404]],F2,C2,[560,300],tone.white);s.wall([[604,404],[604,413]],F2,C2,[640,408],tone.pale);s.wall([[604,413],[458,416]],F2,C2,[560,500],tone.black)
 s.wall([[425,404],[458,406]],F2,C2,[450,330],tone.white);{const c=w3(441,404,F2+1.05);s.block([c[0],c[1],c[2]-.03],[.6,2.1,.03],{k:K.satin,c:[.91,.89,.86]},{yaw:Math.PI});s.block([c[0]+.24,c[1],c[2]-.06],[.025,.14,.04],tone.steel)}
 s.quad([[...at(604,404),C2-.95],[...at(684,395),C2-.95],[...at(684,395),C2],[...at(604,404),C2]].map(([x,z,y])=>[x,y,z]),[0,0,-1],[[0,0],[1,0],[1,1],[0,1]],tone.white)
 sheet(print.in('harvest'),[[458,406],[604,404]],[560,300],1.55,F2+1.45,.52,.598,ink.harvest,{k:1,c:[.2,.17,.15]},.008,2)
 // 光る面を収めた木の箱。台の高さ55cm、奥行は平面図の62cm。
 const c=curves.westFront,p=smooth(c,6),n=side(p,[600,300]),f=along(p),total=f(0).length,near=(X,Y)=>{let b=0,d=1e9;p.forEach((q,i)=>{const e=Math.hypot(q[0]-X,q[1]-Y);if(e<d){d=e;b=i}});return b}
 const i0=near(487,150),i1=near(425,370),q=p.slice(i0,i1+1).map(r=>at(...r)),m=n.slice(i0,i1+1),line=o=>q.map((r,i)=>back(r[0]+m[i][0]*o,r[1]+m[i][1]*o)),t=[600,300],dep=.62
 s.wall(line(dep),F2,F2+.55,t,{k:K.veneer,c:[.6,.46,.33]},{raw:true});strip(s,q,m,F2+.55,.02,dep,tone.pale,1)
 s.wall(line(dep),F2+2.86,F2+3.22,t,tone.veneer,{raw:true});strip(s,q,m,F2+2.86,.02,dep,tone.pale,-1);strip(s,q,m,F2+3.22,.02,dep,tone.pale,1)
 for(const i of [0,q.length-1]){const o=q[i],e=m[i],z=[e[1],-e[0]],k=i?1:-1;for(const d of [0,.05*k])s.quad([[0,F2],[dep,F2],[dep,F2+3.22],[0,F2+3.22]].map(([u,y])=>{const g=i?p[i1]:p[i0],h=f(0);return [o[0]+e[0]*u,y,o[1]+e[1]*u]}),[z[0]*k,0,z[1]*k],[[0,0],[dep,0],[dep,3.2],[0,3.2]],tone.pale)}
 s.wall(line(.03),F2+.56,F2+2.86,t,{k:K.season,p:1.06,c:[1,.9,.7]},{raw:true})
 // 35本の吊り線に樹脂球133個（公式の「130点以上」）。中の植物は枝・葉・苔の簡略形。
 const g=along(line(.36)),W=g(0).length,strings=35;let count=0
 const amber=[[.55,.38,.17],[.4,.29,.15],[.62,.5,.24],[.35,.33,.17],[.6,.33,.16]]
 for(let i=0;i<strings;i++){
  const e=g(W*(i+.6)/(strings+.2)),[x,z]=at(...e.p);s.tube([x,F2+.555,z],[x,F2+2.86,z],.0016,{k:K.plain,c:[.42,.35,.26]},3);s.tube([x,F2+2.83,z],[x,F2+2.86,z],.012,tone.steel,6)
  const k=i%5===0?3:4;for(let j=0;j<k&&count<133;j++,count++){
   const y=F2+.86+(j+.18+.64*(((i*17+j*23)%29)/29))*(i%3===1?1.55:1.72)/k,r=.047+.012*((i*5+j*3)%4)/3,col=amber[(i+j*2)%5]
   clear.in('harvest');clear.ball([x,y,z],r,{k:2,p:1,c:[.95,.8,.55],light:[.5,.5,.5,0]},mobile?8:12)
   for(let a=0;a<(mobile?3:6);a++){const h=(a*2.4+i),u=r*.78,b=[x+Math.cos(h)*u*(.3+.7*rand()),y+(rand()-.5)*u*1.4,z+Math.sin(h)*u*(.3+.7*rand())],d=[x+(rand()-.5)*u*.6,y+(rand()-.5)*u*.8,z+(rand()-.5)*u*.6];(j+i)%3?s.tube(d,b,.003+.0028*rand(),{k:K.plain,c:col},3):s.quad([d,[b[0],b[1]-.012,b[2]],b,[d[0],d[1]+.016,d[2]]],[.6,0,.8],[[0,0],[1,0],[1,1],[0,1]],{k:K.plain,c:col})}
  }
 }
 for(let i=0;i<8;i++){const e=f(total*.12+i*12),c=w3(e.p[0]+92,e.p[1]+28,C2-.02);s.tube(c,[c[0]-.03,c[1]-.13,c[2]],.034,tone.white,8)}
 for(const [X,Y] of [[668,262],[660,292],[655,322]])pouf(s,X,Y,F2,.27,.42,seg)
}
function strip(s,q,n,y,a,b,m,up){for(let i=1;i<q.length;i++)s.quad([[q[i-1][0]+n[i-1][0]*a,y,q[i-1][1]+n[i-1][1]*a],[q[i][0]+n[i][0]*a,y,q[i][1]+n[i][1]*a],[q[i][0]+n[i][0]*b,y,q[i][1]+n[i][1]*b],[q[i-1][0]+n[i-1][0]*b,y,q[i-1][1]+n[i-1][1]*b]],[0,up,0],[[0,i*.13],[0,i*.13+.13],[.4,i*.13+.13],[.4,i*.13]],m)}
function matter({s,clear,glow,ink,print,rand,mobile}){
 // 黒い小部屋。三重の光輪、生成りの光面、塩水濃縮施設に倣うスピノサスモモの枝壁。
 s.in('matter')
 const poly=pts('604,413 684,395 680,429 683,458 690,490 710,542 510,638 499,626 480,594 465,563 445,511 431,450 440,416'),dark={k:K.plain,c:[.17,.155,.145]},top=F2+3.05
 s.level(grow(poly),F2+.005,1,{k:K.veneer,c:[.13,.11,.1]});s.level(grow(poly,5),top,-1,dark);s.level(grow(poly),F2-.06,-1,tone.ceiling)
 s.wall(curves.westDark,F2,top,[580,500],dark);s.wall(pts('510,638 710,542'),F2,top,[580,500],dark);s.wall(pts('679,395 680,429 683,458 690,490 710,542'),F2,top,[580,500],dark)
 for(const [a,b] of [[[604,404],[604,430]],[[684,395],[680,429]]])s.wall([a,b],F2,top,[640,420],tone.night)
 // 入口の幕は片側へ寄せる。
 {const c=Array.from({length:22},(_,i)=>[606+i*1.1,410+(i%2?4:-4)]);s.wall(c,F2+.02,top,[620,460],tone.night,{raw:true,dy:1})}
 s.wall(Array.from({length:40},(_,i)=>[685+i*.62+(i%2?-5:0),492+i*1.18]),F2+.02,top,[600,500],tone.night,{raw:true,dy:1})
 const a=at(510,638),b=at(710,542),l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[r[1],-r[0]],c=[a[0]+r[0]*l*.55+n[0]*.05,F2+1.55,a[1]+r[1]*l*.55+n[1]*.05]
 const put=(g,q,d=0)=>[c[0]+r[0]*Math.cos(g)*q+n[0]*d,c[1]+Math.sin(g)*q,c[2]+r[1]*Math.cos(g)*q+n[1]*d],N=mobile?40:72
 for(let i=0;i<N;i++){const g=i/N*6.28319,h=(i+1)/N*6.28319;s.tri(...[c,put(g,.58),put(h,.58)].map(p=>s.v(p,[n[0],0,n[1]],[0,0],{k:K.satin,c:[.05,.05,.055]})));for(const q of [.57,.455,.35])s.tube(put(g,q,.02),put(h,q,.02),.0055,{k:K.glow,p:1.55,c:[.93,.97,1]},4)}
 // 生成りの大きな光面。写真では左端のみ見え、全体の径は推定。
 {const o=at(686,472),t=[.985,-.17],m=[-.17,-.985],face=[-.985,.17],M=mobile?24:40,q=(g,k)=>[o[0]+face[0]*.08+m[0]*Math.cos(g)*k,F2+1.6+Math.sin(g)*k,o[1]+face[1]*.08+m[1]*Math.cos(g)*k];for(let i=0;i<M;i++){const g=i/M*6.28319,h=(i+1)/M*6.28319;s.tri(...[[...q(0,0)],q(g,.72),q(h,.72)].map(p=>s.v(p,[face[0],0,face[1]],[0,0],{k:K.glow,p:1,c:[1,.92,.7]})));s.tube(q(g,.73),q(h,.73),.012,tone.black,4)}}
 // 枝壁。西壁に沿う厚さ約45cmの束を、細い三角管で組む。
 const p=smooth(curves.westDark,5),e=side(p,[580,500]),f=along(p),L=f(0).length,twigs=mobile?700:1500
 s.wall(curves.westDark,F2,top,[580,500],{k:K.plain,c:[.1,.075,.06]},{off:.12})
 for(let i=0;i<twigs;i++){
  const d=L*(.05+.93*rand()),k=f(d),j=Math.min(e.length-1,Math.round(d/L*(p.length-1))),o=at(...k.p),h=F2+.06+rand()*2.85,u=.13+.3*Math.sqrt(rand()),len=.12+.3*rand(),g=rand()*6.283,out=.25+.75*rand()
  const A=[o[0]+e[j][0]*u,h,o[1]+e[j][1]*u],D=[e[j][0]*out+Math.cos(g)*.6,(rand()-.45)*1.2,e[j][1]*out+Math.sin(g)*.6],B=A.map((v,i)=>v+D[i]*len),m={k:K.twig,c:mix([.6,.42,.28],[.85,.63,.44],rand())}
  s.tube(A,B,.0032,m,3);if(i%2){const C=A.map((v,i)=>v+D[i]*len*.55);s.tube(C,[C[0]+(rand()-.5)*.2,C[1]+(rand()-.3)*.16,C[2]+(rand()-.5)*.2],.0021,m,3)}
 }
 sheet(print.in('corridor'),pts('679,395 698,395'),[690,330],.2,F2+1.45,.36,.414,ink.matter,{k:1,c:[.2,.17,.15]},.008,2)
}
function aura({s,ink,print,mobile,seg}){
 s.in('aura')
 const room=rooms.upper[1]
 s.level(grow(room),F2+.0035,1,tone.oak,{angle:-.33});s.level(grow(room),F2-.06,-1,tone.ceiling);s.level(grow([...pts('999,487 982,430 989,384 1021,326 1110,250 1221,210 1350,205 1449,246 1494,315'),...pts('1476,410 1424,474 1342,528 1246,559 1160,566 1058,541')],4),C2-.004,-1,tone.ceiling)
 s.wall(curves.ovalNorthIn,F2,C2,[1240,390],tone.white);s.wall(curves.ovalSouthIn,F2,C2,[1240,390],tone.white);s.wall(curves.ovalSouthIn,F2,F2+.09,[1240,390],tone.black,{off:.014,dy:.2})
 // 樺合板の湾曲面。5段28列＝140基（館内解説の記載数）。
 const c=curves.aura,p=smooth(c,5),n=side(p,[1240,400]),f=along(p),L=f(0).length*UNIT,cols=28,rows=5,y0=F2+.1,h=.485,w=L/cols
 s.wall(c,F2,y0,[1240,400],tone.black,{dy:.2,off:-.01});s.wall(c,y0,y0+rows*h,[1240,400],{k:K.birch,c:[.93,.83,.69]},{step:7});strip(s,p.map(q=>at(...q)),n,y0+rows*h,-.05,0,{k:K.birch,c:[.93,.83,.69]},1)
 const seam={k:K.plain,c:[.5,.4,.3]}
 for(let j=1;j<rows;j++)s.wall(c,y0+j*h-.002,y0+j*h+.002,[1240,400],seam,{off:.0015,dy:.1})
 const spots=[]
 for(let i=0;i<=cols;i++){const q=f(Math.min(L-.001,i*w)/UNIT),k=Math.min(n.length-1,Math.round(i/cols*(p.length-1))),[x,z]=at(...q.p),t=[n[k][1],-n[k][0]];s.quad([[-.002,y0],[.002,y0],[.002,y0+rows*h],[-.002,y0+rows*h]].map(([a,y])=>[x+n[k][0]*.0015+t[0]*a,y,z+n[k][1]*.0015+t[1]*a]),[n[k][0],0,n[k][1]],[[0,0],[1,0],[1,1],[0,1]],seam)
  if(i<cols)for(let j=0;j<rows;j++){const g=f((i+.5)*w/UNIT),m=Math.min(n.length-1,Math.round((i+.5)/cols*(p.length-1))),o=at(...g.p);spots.push({p:[o[0]+n[m][0]*.075,y0+(j+.5)*h,o[1]+n[m][1]*.075],n:n[m],i,j})}}
 for(const [X,Y] of pts('1160,543 1192,545 1224,541 1256,534 1288,526 1319,515 1348,502 1376,486 1402,466'))pouf(s,X,Y,F2,.23,.42,seg)
 for(const t of [.08,.2,.32,.44,.56,.68,.8,.92]){const e=f(t*L/UNIT),k=Math.min(n.length-1,Math.round(t*(p.length-1))),o=at(...e.p),x=o[0]+n[k][0]*1.75,z=o[1]+n[k][1]*1.75;s.tube([x,C2,z],[x,C2-.12,z],.012,tone.white,6);s.tube([x,C2-.12,z],[x-n[k][0]*.1,C2-.22,z-n[k][1]*.1],.036,tone.white,10);s.ball([x-n[k][0]*.1,C2-.225,z-n[k][1]*.1],.031,{k:K.glow,p:1.9,c:[1,.92,.78]},8)}
 // 説明は出入口脇の白い壁。
 sheet(print.in('aura'),curves.ovalSouthIn,[1240,390],.62,F2+1.45,.52,.598,ink.aura,{k:1,c:[.2,.17,.15]})
 return spots
}
