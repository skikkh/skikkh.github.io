// X08 Dialogue Theater –いのちのあかし–。受付のある1階の土間から階段、2階ホワイエと縁側、渡り廊下、
// 対話シアター、庭側の出口まで。3階は400年杉のスピーカーを見て戻る寄り道。
// 棟66の近景と同時に組む。玄関の建具（dialogue-entry.js）と隣棟の面は変えない。
import * as T from './lib/three.module.min.js'
import {K,builder,plates,materials,displayMaterial,cutOpenings} from './hall-x08-kit.js'
import {F1,F2,F3,REAR,L1,L2,posts,door,notice,placards,local,world,hallFloor} from './hall-x08-plan.js'
import {theatre,cue,LENGTH} from './hall-x08-theatre.js'
import {artwork} from './hall-x08-print.js'

const plaster=[.735,.722,.69],old=[.235,.152,.096],grey=[.215,.175,.138],fir=[.40,.185,.088],fir2=[.33,.145,.07],wain=[.205,.098,.052]
const pine=[.66,.445,.235],steel=[.43,.455,.47],sash=[.60,.655,.68],lamp=[2.35,2.2,1.92],rib=[.43,.43,.425],glassy=[1,1,1]
const N=13.14,Sx=3.58,E=5.52,W=-12.95,CEIL=7.94,TOP=12.05
// 階段1・階段3とも踊り場まで19段、折り返して2階へ8段・3階へ7段。
const lower=Array.from({length:18},(_,k)=>[k?6.74+.27*(k-1):6.42,.345+.1555*k])
const upper=Array.from({length:7},(_,k)=>[11.04-.27*k,3.3+.1557*k])

// 既存外壁の写真面から読んだ窓。axis 0 は u 一定、1 は d 一定。
const windows=[
 {axis:0,at:13.28,inner:N,a:-7.38,b:-.24,y:5.45,t:7.31,n:4},
 {axis:0,at:13.28,inner:N,a:-10.98,b:-9.3,y:5.45,t:7.31,n:1},
 {axis:1,at:5.66,inner:E,a:9.87,b:11.28,y:5.45,t:7.3,n:1},
 {axis:0,at:3.43,inner:Sx,a:1.74,b:3.41,y:5.47,t:7.32,n:1},
 {axis:0,at:3.43,inner:Sx,a:1.74,b:3.41,y:9.58,t:11.42,n:1},
 {axis:0,at:.53,inner:.66,a:-14.6,b:-9.35,y:5.5,t:7.3,n:3},
 {axis:0,at:.53,inner:.66,a:-3.85,b:-.25,y:5.5,t:7.3,n:2}
]
const tall={axis:0,at:13.28,inner:N,a:2.6,b:4.42,y:8.45,t:11.42}

function entrance(b,g,pl){
 const {face,box,beam,tube,wall}=b
 const flat=(k,c,a,z,p,q,y,m=0)=>face(k,c,[[a,y,p],[z,y,p],[z,y,q],[a,y,q]],m)
 // 方位に依らず、面に直交する v と面内の h で角材を置く。
 const across=(axis,k,c,v0,v1,h0,h1,y0,y1,m)=>axis?box(k,c,h0,h1,y0,y1,Math.min(v0,v1),Math.max(v0,v1),m):box(k,c,Math.min(v0,v1),Math.max(v0,v1),y0,y1,h0,h1,m)
 function opening({axis,at,inner,a,b:z,y,t,n=1},tallOne){
  const s=Math.sign(inner-at),o=v=>at+s*v
  // 壁の厚みを回る木の額と、外は白く塗った框、内は古い素木。
  const deep=Math.abs(inner-at)+.02
  for(const [h0,h1,y0,y1] of [[a-.05,a,y-.05,t+.05],[z,z+.05,y-.05,t+.05]])across(axis,K.timber,old,o(.02),o(deep),h0,h1,y0,y1,1.3)
  for(const [y0,y1] of [[y-.05,y],[t,t+.05]])across(axis,K.timber,old,o(.02),o(deep+(y0<y?.05:0)),a-.05,z+.05,y0,y1,axis?.4:2.4)
  const bar=(h0,h1,y0,y1)=>{
   const vertical=y1-y0>h1-h0
   across(axis,K.sash,sash,o(-.004),o(.030),h0,h1,y0,y1,-1)
   across(axis,K.timber,old,o(.030),o(.062),h0,h1,y0,y1,vertical?1.6:axis?.6:2.6)
  }
  const pane=(h0,h1,y0,y1)=>{const v=o(.028);g.face(0,glassy,axis?[[h0,y0,v],[h1,y0,v],[h1,y1,v],[h0,y1,v]]:[[v,y0,h0],[v,y0,h1],[v,y1,h1],[v,y1,h0]])}
  pane(a,z,y,t)
  const w=(z-a)/n
  for(let i=0;i<=n;i++){const h=a+w*i,e=i===0||i===n?.035:.055;bar(Math.max(a,h-e),Math.min(z,h+e),y,t)}
  if(tallOne){
   for(let i=1;i<5;i++)bar(a,z,y+(t-y)*i/5-.03,y+(t-y)*i/5+.03)
   bar((a+z)/2-.05,(a+z)/2+.05,y,t);bar(a,z,y,y+.04);bar(a,z,t-.04,t)
   return
  }
  const m=t-.50
  bar(a,z,m-.045,m+.045);bar(a,z,y,y+.06);bar(a,z,t-.045,t)
  for(let i=0;i<n;i++){
   const h=a+w*(i+.5);bar(h-.028,h+.028,y,m);bar(h-.016,h+.016,m,t);bar(a+w*i,a+w*(i+1),y+.44,y+.46)
  }
 }
 windows.forEach(w=>opening(w));opening(tall,true)

 // ── 1階の土間と、既設階段の木の踏板 ──
 flat(K.slab,[.30,.30,.285],3.43,13.28,0,5.66,F1,-1);flat(K.slab,[.30,.30,.285],10.45,13.28,-16.8,0,F1,-1)
 for(const [a,z,p,q] of [[3.43,13.28,5.66,5.66],[13.28,13.28,-16.8,5.66],[3.43,3.43,0,5.66]])face(K.slab,[.25,.25,.24],[[a,-.02,p],[z,-.02,q],[z,F1,q],[a,F1,p]],-1)
 const tread=(a,z,y,p,q)=>box(K.timber,pine,a,z,y-.024,y+.013,p,q,2.37)
 box(K.steel,steel,6.15,6.43,F1,.166,1.8,3.44);tread(6.12,6.43,.19,1.8,3.44)
 for(const [u,y] of lower)tread(u-.028,u+(y>3?.18:.272),y,1.8,3.43)
 for(const [u,y] of upper){
  tread(u,u+.298,y,3.74,5.32)
  if(y>3.95){
   box(K.steel,steel,u+.262,u+.272,y-.155,y-.02,3.74,5.32)
   box(K.steel,steel,u,u+.27,y-.03,y-.024,3.74,5.32)
  }
 }
 box(K.steel,steel,9.41,9.425,F2-.17,F2,3.72,5.34)
 // 既設の手すりは2階床下で切れているので、そこから上を同じ平鋼で継ぐ。
 for(const d of [3.67,5.36]){
  const y=u=>L1+(11.3-u)/1.88*(F2-L1)
  beam(K.steel,steel,[11.3,y(11.3)+.95,d],[9.42,F2+.95,d],.06,.035)
  beam(K.steel,steel,[10.35,y(10.35)+.02,d],[9.4,F2+.02,d],.012,.24)
  for(let u=11.22;u>9.4;u-=.13){const h=y(u)+.94,l=Math.max(y(u)+.05,4.0);if(h>l)box(K.steel,steel,u-.006,u+.006,l,h,d-.022,d+.022)}
 }
 // 吹抜けを回る新しい赤身の梁。床の切り口を納める。
 const y0=4,y1=F2+.005
 box(K.timber,fir,13.02,13.16,y0,y1,1.6,5.52,2.3);box(K.timber,fir,9.22,13.04,y0,y1,1.62,1.76,.5);box(K.timber,fir,9.22,13.04,y0,y1,5.36,5.52,.6)
 box(K.timber,fir,9.16,9.25,y0,y1-.012,1.7,3.68,2.6);box(K.timber,fir2,1e-3+9.16,9.41,y0,y1-.02,3.68,5.4,2.7)
 for(const y of [4.004])flat(K.boards,fir2,9.0,9.24,1.7,5.4,y,.2)
 // 通し柱
 box(K.timber,fir,11.34,11.47,L1-.3,TOP,3.49,3.62,1.1)

 // ── 2階階段室 ──
 const boards=[.30,.135,.066]
 flat(K.floor,plaster,3.43,9.42,3.66,5.66,F2);flat(K.floor,plaster,3.43,9.24,1.56,3.66,F2);flat(K.floor,plaster,6.27,9.72,-.2,1.56,F2)
 wall(K.plaster,plaster,1,1.72,6.27,N,F2,L2+4.7);wall(K.plaster,plaster,1,1.56,6.27,N,F2,CEIL)
 box(K.timber,old,6.24,6.3,F2,CEIL,1.55,1.73,1.4)
 wall(K.plaster,plaster,1,E,Sx,N,F2,TOP,[[6.8,8.4,F2,6.3],[9.82,11.33,5.4,7.35]])
 wall(K.plaster,plaster,0,Sx,1.5,E,F2,TOP,[[1.69,3.46,5.42,7.37],[1.69,3.46,9.53,11.47]])
 // 庭側妻面の使われない古い戸
 box(K.timber,old,6.8,6.88,F2,6.3,5.5,5.66,1.2);box(K.timber,old,8.32,8.4,F2,6.3,5.5,5.66,1.2);box(K.timber,old,6.8,8.4,6.22,6.3,5.5,5.66,.2)
 for(const [a,z] of [[6.88,7.6],[7.6,8.32]]){
  box(K.timber,wain,a,z,F2,5.36,5.55,5.60,1.5);face(K.frost,[.62,.68,.72],[[a+.07,5.42,5.56],[z-.07,5.42,5.56],[z-.07,6.16,5.56],[a+.07,6.16,5.56]])
  for(const h of [a,z-.07])box(K.timber,old,h,h+.07,5.36,6.22,5.53,5.60,1.7)
  box(K.timber,old,a,z,5.36,5.43,5.53,5.6,.3);box(K.timber,old,a,z,6.15,6.22,5.53,5.6,.3)
 }
 // 北面。踊り場の正面に残る玄関の引分け戸、欄間、横張りの板
 const y2=6.24
 wall(K.plaster,plaster,0,N,1.72,E,6.28,TOP,[[2.62,4.5,6.3,6.9],[2.55,4.47,8.4,11.47]])
 for(const [a,z,m] of [[1.72,2.62,2.13],[4.5,E,2.53]])box(K.boards,boards,N-.03,N,F2,y2,a,z,m)
 box(K.timber,grey,N-.085,N+.01,y2,y2+.10,1.72,E,2.8)
 for(const [a,z,m] of [[2.65,3.56,.2],[3.56,4.47,.7]]){
  for(const h of [a,z-.075])box(K.timber,wain,N-.075,N-.035,F2,y2,h,h+.075,1+m)
  for(const [h,t] of [[F2,F2+.10],[5.17,5.26],[y2-.08,y2]])box(K.timber,wain,N-.075,N-.035,h,t,a,z,2+m)
  box(K.boards,wain,N-.06,N-.045,F2+.1,5.17,a+.07,z-.07,1+m)
  for(const h of [.30,.61])box(K.timber,wain,N-.07,N-.04,F2+.1,5.17,a+h*.96,a+h*.96+.045,1+m)
  face(K.frost,[.74,.80,.83],[[N-.055,5.26,a+.075],[N-.055,5.26,z-.075],[N-.055,y2-.08,z-.075],[N-.055,y2-.08,a+.075]])
  box(K.timber,wain,N-.07,N-.04,5.26,y2-.08,(a+z)/2-.014,(a+z)/2+.014,1+m)
  for(const h of [5.545,5.84])box(K.timber,wain,N-.07,N-.04,h,h+.026,a,z,2+m)
  const h=a<3?z-.045:a+.02;box(K.steel,[.60,.60,.58],N-.095,N-.07,5.03,5.17,h,h+.028);box(K.steel,[.60,.60,.58],N-.095,N-.07,6.06,6.2,h,h+.028)
 }
 for(const [a,z,h,t] of [[2.57,4.55,6.34,6.41],[2.57,4.55,6.84,6.92],[2.57,2.65,6.34,6.92],[4.47,4.55,6.34,6.92]])box(K.timber,old,N-.07,N+.02,h,t,a,z,t-h>.3?1.2:2.2)
 face(K.frost,[.36,.35,.31],[[N-.01,6.41,2.65],[N-.01,6.41,4.47],[N-.01,6.84,4.47],[N-.01,6.84,2.65]])
 for(const h of [3.1,3.56,4.02])box(K.timber,old,N-.05,N-.015,6.41,6.84,h-.014,h+.014,1.6)
 // 踊り場3の裏は、塗りのはげた古い羽目板と線状灯
 flat(K.aged,[.54,.485,.385],11.1,N,1.72,E,7.25);box(K.timber,grey,11.04,11.12,7.22,L2,1.72,E,2.1)
 box(K.lamp,lamp,11.86,11.9,7.205,7.235,2.35,4.75);box(K.steel,[.7,.7,.68],11.85,11.91,7.235,7.25,2.33,4.77)
 // 階段3の上は床の先端を薄く納め、上る人の頭上をあける。
 flat(K.plaster,plaster,Sx,8.3,1.72,E,CEIL);flat(K.plaster,plaster,8.3,9.36,3.66,E,CEIL);flat(K.plaster,plaster,8.3,9.36,1.72,3.66,8.24)
 face(K.plaster,plaster,[[8.3,CEIL,1.72],[8.3,CEIL,3.66],[8.3,8.24,3.66],[8.3,8.24,1.72]]);face(K.plaster,plaster,[[8.3,CEIL,3.66],[9.36,CEIL,3.66],[9.36,8.24,3.66],[8.3,8.24,3.66]])

 // ── 階段3。2階から3階へ ──
 const go=.2632,up=(L2-F2)/19
 for(let k=0;k<18;k++){
  const u=6.24+go*k,y=F2+up*(k+1)
  box(K.timber,[.27,.175,.112],u-.02,u+go,y-.035,y,1.76,3.6,2.1+k*.05);face(K.timber,[.20,.125,.08],[[u,y-up,1.76],[u,y-up,3.6],[u,y-.03,3.6],[u,y-.03,1.76]],2.3)
 }
 face(K.timber,[.20,.125,.08],[[6.24+go*18,L2-up,1.76],[6.24+go*18,L2-up,3.6],[6.24+go*18,L2,3.6],[6.24+go*18,L2,1.76]],2.3)
 flat(K.floor,plaster,6.24+go*18-.02,N,1.72,E,L2)
 for(let k=0;k<7;k++){
  const u=11.26-.263*(k+1),y=L2+.16*(k+1)
  face(K.timber,[.20,.125,.08],[[u+.263,y-.16,3.72],[u+.263,y-.16,E],[u+.263,y-.03,E],[u+.263,y-.03,3.72]],2.3)
  if(k<6)box(K.timber,[.27,.175,.112],u,u+.283,y-.035,y,3.72,E,2.1+k*.06)
 }
 face(K.aged,[.50,.45,.36],[[6.5,F2+.02,1.74],[11.22,L2-.22,1.74],[11.22,L2-.22,3.62],[6.5,F2+.02,3.62]])
 face(K.aged,[.50,.45,.36],[[11.2,L2-.2,3.7],[9.4,F3-.2,3.7],[9.4,F3-.2,E],[11.2,L2-.2,E]])
 for(const d of [1.75,3.62]){beam(K.timber,old,[6.2,F2+.12,d],[11.24,L2-.02,d],.045,.30,.4)}
 beam(K.timber,old,[11.26,L2+.05,3.71],[9.42,F3-.03,3.71],.045,.30,.5)
 // 古い手すり子
 const rail=(p,q)=>{
  beam(K.timber,grey,[p[0],p[1]+.88,p[2]],[q[0],q[1]+.88,q[2]],.075,.06,.2)
  const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/.165))
  for(let i=1;i<n;i++){const t=i/n,u=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,d=p[2]+(q[2]-p[2])*t;box(K.timber,grey,u-.02,u+.02,y+.02,y+.86,d-.02,d+.02,1+t*.9)}
 }
 const newel=(u,y,d)=>{box(K.timber,grey,u-.055,u+.055,y,y+1.06,d-.055,d+.055,1.3);box(K.timber,grey,u-.066,u+.066,y+1.06,y+1.09,d-.066,d+.066,.3)}
 rail([6.3,F2+.1,3.64],[11.2,L2,3.64]);rail([11.2,L2,3.72],[9.42,F3,3.72])
 newel(6.26,F2,3.64);newel(11.24,L2,3.68);newel(9.38,F3,3.68)
 rail([9.38,F3,1.78],[9.38,F3,3.62])
 // 侵入防止の低い手すり（図の h=750）
 box(K.steel,steel,7.1,9.1,F2+.72,F2+.75,3.79,3.83);for(let u=7.1;u<9.2;u+=.5)box(K.steel,steel,u-.012,u+.012,F2,F2+.72,3.8,3.82)

 // ── 3階。東の壁に高さ2.3m・幅75cm・厚さ25mmの杉板8枚 ──
 flat(K.floor,plaster,3.43,9.42,1.6,E+.1,F3);flat(K.plaster,plaster,Sx,N,1.72,E,TOP)
 box(K.timber,old,9.36,9.43,F3-.60,F3-.002,3.66,E,2.3);box(K.timber,old,9.36,9.43,F3-.32,F3-.002,1.72,3.66,2.3)
 face(K.boards,wain,[[Sx,F3,E-.012],[9.4,F3,E-.012],[9.4,F3+.92,E-.012],[Sx,F3+.92,E-.012]],.4);box(K.timber,old,Sx,9.42,F3+.90,F3+.96,E-.045,E,.6)
 face(K.boards,wain,[[9.4,F3-.02,E-.012],[11.26,L2,E-.012],[11.26,L2+.92,E-.012],[9.4,F3+.92,E-.012]],.4);beam(K.timber,old,[9.4,F3+.93,E-.022],[11.26,L2+.93,E-.022],.05,.06,.6)
 face(K.boards,wain,[[11.26,L2,E-.012],[N,L2,E-.012],[N,L2+.92,E-.012],[11.26,L2+.92,E-.012]],.4);box(K.timber,old,11.26,N,L2+.90,L2+.96,E-.045,E,.6)
 for(const [a,z] of [[1.72,2.55],[4.47,E]])box(K.boards,wain,N-.02,N,L2,L2+.92,a,z,2.4)
 box(K.boards,wain,N-.02,N,L2,8.4,2.55,4.47,2.4);box(K.boards,wain,Sx,Sx+.02,F3,F3+.92,1.72,E,2.4)
 box(K.timber,old,N-.05,N,11.5,11.58,1.72,E,2.4)
 for(const d of [3.38,3.62])beam(K.timber,old,[N-.02,11.62,d],[N-.42,12.04,d],.07,.10,1.2)
 for(let i=0;i<8;i++){
  const u=11.7-1.0*i,tone=[[.56,.31,.155],[.50,.285,.15],[.52,.27,.13],[.60,.35,.185],[.58,.36,.20],[.53,.315,.165],[.57,.325,.17],[.49,.265,.13]][i]
  box(K.cedar,tone,u-.375,u+.375,9.62,11.92,E-.075,E-.05,1+.09*i+.04);box(K.black,[.03,.028,.025],u-.09,u+.09,10.5,10.95,E-.05,E)
 }
 for(let i=0;i<4;i++)for(let j=0;j<24;j++)tube(K.steel,[.5,.5,.49],[8.86+i*.07,F3,3.86+j*.068],[8.86+i*.07,F3+.006,3.86+j*.068],.013,6)
 for(const u of [5.6,8.6,11.6]){box(K.lamp,lamp,u-.02,u+.02,TOP-.045,TOP-.02,2.55,4.65);box(K.steel,[.7,.7,.68],u-.03,u+.03,TOP-.02,TOP,2.53,4.67)}

 // ── 2階ホワイエ ──
 flat(K.floor,plaster,3.43,6.27,W,1.56,F2);flat(K.floor,plaster,6.27,13.28,W,-3.95,F2);flat(K.floor,plaster,9.72,13.28,-3.95,1.56,F2)
 for(const [a,z,p,q] of [[Sx,6.27,W,1.56],[6.27,N,W,-3.95],[9.72,N,-3.95,1.56],[6.27,9.6,-.11,1.56]])flat(K.rib,rib,a,z,p,q,CEIL)
 wall(K.plaster,plaster,1,W,Sx,N,F2,8.2)
 wall(K.plaster,plaster,0,Sx,W,1.56,F2,8.2,[[-5.6,-3.94,F2,6.62],[-9.25,-5.73,5.4,7.1]])
 wall(K.plaster,plaster,0,N,W,1.56,F2,8.2,[[-12.9,-11.2,F2,6.9],[-11.03,-9.25,5.4,7.36],[-7.43,-.19,5.4,7.36]])
 for(const [a,z,m] of [[-11.12,-9.42,2.2],[-9.24,-7.6,2.35],[-7.46,1.56,2.5]]){box(K.boards,wain,N-.022,N,F2,5.36,a,z,m);box(K.timber,old,N-.06,N,5.34,5.41,a,z,m)}
 for(const [a,z] of [[W,-5.7],[-3.9,-2.06],[-1.94,1.56]]){box(K.boards,wain,Sx,Sx+.02,F2,F2+.09,a,z,2.4)}
 // 昇降機の囲い
 for(const [ax,v,a,z,h] of [[0,6.27,-3.95,-.11,[]],[1,-3.95,6.27,9.72,[]],[0,9.72,-3.95,1.56,[]],[0,9.6,-.11,1.56,[]],[1,-.11,6.27,9.72,[[7.76,8.83,F2,6.5]]]])wall(K.plaster,plaster,ax,v,a,z,F2,8.2,h)
 for(const [a,z] of [[7.76,8.295],[8.3,8.83]])box(K.steel,[.46,.47,.48],a,z,F2,6.5,-.17,-.14)
 for(const [a,z,h,t] of [[7.70,7.76,F2,6.56],[8.83,8.89,F2,6.56],[7.70,8.89,6.5,6.56]])box(K.steel,[.52,.53,.54],a,z,h,t,-.13,-.085)
 box(K.steel,[.55,.56,.57],9.0,9.09,F2+.98,F2+1.2,-.11,-.095);tube(K.lamp,[1.1,.8,.45],[9.045,F2+1.12,-.095],[9.045,F2+1.12,-.088],.014,8)
 // 縁側の先と階段側を分ける間仕切り。両開きの戸は開場中の開いた位置。
 wall(K.plaster,plaster,1,-2.06,Sx,6.27,F2,8,[[4.1,5.64,F2,6.55]]);wall(K.plaster,plaster,1,-1.94,Sx,6.27,F2,8,[[4.1,5.64,F2,6.55]])
 for(const [a,z,h,t] of [[4.1,4.17,F2,6.55],[5.57,5.64,F2,6.55],[4.1,5.64,6.48,6.55]])box(K.timber,old,a,z,h,t,-2.09,-1.91,t-h>1?1.3:.3)
 // 独立柱の列、天井の下がり、北の柱から出る方杖
 box(K.plaster,plaster,6.2,6.5,7.63,CEIL,W,-3.95)
 posts.forEach((d,i)=>{
  box(K.timber,i%2?old:grey,6.27,6.42,F2,7.7,d-.075,d+.075,1.1+i*.2)
  box(K.steel,[.19,.19,.19],6.255,6.435,F2,F2+.012,d-.09,d+.09)
  if(i%2)box(K.timber,pine,6.262,6.268,F2+.9,F2+1.0,d-.03,d+.03,1.2)
  beam(K.timber,grey,[6.36,7.02,d],[7.02,7.9,d],.10,.13,1.4+.1*i);tube(K.steel,[.2,.2,.2],[6.7,7.45,d-.06],[6.7,7.45,d+.06],.016,6)
 })
 for(const [i,d] of [-11.12,-7.52,-5.7,-3.88,-2.05,-.2].entries()){
  box(K.timber,i%2?grey:old,N-.13,N,F2,CEIL,d-.07,d+.07,1.1+.13*i)
  beam(K.timber,grey,[N-.08,6.55,d],[N-.96,7.95,d],.115,.16,1.3+.11*i)
  for(const [u,y] of [[N-.24,6.80],[N-.78,7.66]])tube(K.steel,[.16,.16,.16],[u,y,d-.066],[u,y,d+.066],.02,8)
 }
 box(K.steel,[.16,.165,.17],N-.15,N,F2,CEIL,-9.41,-9.25);box(K.steel,[.22,.225,.23],N-.165,N-.15,F2+2.9,F2+3.1,-9.40,-9.26)
 for(const d of [-11.05,-9.15,-7.25,-5.35])for(const u of [4.9,8.1,11.1])strip(u,d,CEIL)
 for(const d of [-3,-1.05,.7])strip(11.35,d,CEIL)
 for(const d of [-.4,.7])strip(4.9,d,CEIL)
 strip(7.9,.75,CEIL)
 function strip(u,d,y){box(K.lamp,lamp,u-.6,u+.6,y-.05,y-.022,d-.021,d+.021);box(K.steel,[.72,.72,.70],u-.61,u+.61,y-.022,y,d-.032,d+.032)}
 for(const [u,d] of [[6.9,-9.8],[10,-6.3],[10,-10.2]]){tube(K.black,[.3,.3,.3],[u,CEIL-.004,d],[u,CEIL,d],.10,14)}
 // 黒板二枚。旧中出分校の板書は線だけを描き起こす。
 const [l,r,p,q]=[3.86,12.76,5.54,6.74],mid=8.36
 box(K.black,[.02,.03,.025],l,r,p,q,W,W+.025);
 // 板書の範囲だけ細かい図版を当て、残りは無地の画素を引く。
 const slate=(a,z,h,t,r)=>pl.add(0,[[a,h,W+.03],[z,h,W+.03],[z,t,W+.03],[a,t,W+.03]],r)
 slate(9.15,12.32,5.6,6.72,[0,0,1300,459]);slate(6.584,8.36,5.6,6.72,[1320,0,728,459])
 for(const [a,z,h,t] of [[l,6.584,p,q],[8.36,9.15,p,q],[12.32,r,p,q],[6.584,8.36,p,5.6],[6.584,8.36,6.72,q],[9.15,12.32,p,5.6],[9.15,12.32,6.72,q]])slate(a,z,h,t,[1306,4,8,8])
 for(const [a,z,h,t] of [[l-.03,r+.03,q,q+.04],[l-.03,l,p,q],[r,r+.03,p,q],[mid-.022,mid+.022,p,q]])box(K.steel,[.60,.60,.585],a,z,h,t,W,W+.05)
 box(K.timber,[.40,.29,.19],l-.03,r+.03,p-.045,p,W,W+.085,.4)
 for(const [a,z,h,t] of [[12.535,12.552,5.77,6.73],[12.54,12.75,6.435,6.45],[12.54,12.75,6.215,6.23],[12.54,12.75,6.015,6.03],[12.54,12.75,5.775,5.79],[12.44,12.457,5.59,5.93],[12.565,12.58,5.59,5.79],[12.44,12.56,5.92,5.935],[12.44,12.58,5.585,5.6],[12.43,12.55,6.13,6.145]])box(K.plaster,[.55,.56,.53],a,z,h,t,W+.031,W+.034)
 // 壁掛けの映像と、右端の「対話シアター」の立札
 box(K.black,[.012,.012,.013],N-.12,N-.05,5.92,6.77,-9.12,-7.66);pl.add(3,[[N-.122,5.94,-9.10],[N-.122,5.94,-7.68],[N-.122,6.75,-7.68],[N-.122,6.75,-9.10]],[1300,490,720,405])
 tube(K.steel,[.55,.55,.54],[12.85,F2,-12.47],[12.85,F2+.02,-12.47],.14,16);tube(K.steel,[.55,.55,.54],[12.85,F2,-12.47],[12.85,F2+1.12,-12.47],.011,6)
 pl.add(1,[[12.71,F2+.98,-12.455],[12.99,F2+.98,-12.455],[12.99,F2+1.30,-12.455],[12.71,F2+1.30,-12.455]],[1300,1330,210,240]);box(K.black,[.05,.05,.05],12.695,13.005,F2+.965,F2+1.315,-12.475,-12.458)

 // ── 縁側。古い小屋組の下に裸電球の列が庭側のガラスへ続く ──
 // 寸法は西を向いた来場写真の透視（灯りと梁の1.82m間隔）から。便所と控室の箱は低く、梁組はその上を西妻まで続く。
 const eave=u=>8.0+(u-.66)*.66,far=-20.5,lid=6.8,back=-14.73
 flat(K.floor,plaster,.6,3.43,-14.8,-.04,F2)
 wall(K.plaster,plaster,0,.66,far,-.05,F2,8.03,[[-14.65,-9.3,5.45,7.35],[-3.9,-.2,5.45,7.35]])
 box(K.timber,grey,.65,.70,7.37,7.44,far,-.05,2.2)
 wall(K.siding,[.235,.205,.18],0,3.40,far,-.05,F2,9.9,[[-5.6,-3.94,F2,6.62],[-9.2,-5.78,5.45,7.05]])
 for(const d of [-5.6,-3.94])box(K.timber,old,3.38,3.62,F2,6.62,d-.05,d+.05,1.2);box(K.timber,old,3.38,3.62,6.55,6.66,-5.65,-3.89,2.2)
 opening({axis:0,at:3.39,inner:3.6,a:-9.2,b:-5.78,y:5.45,t:7.05,n:4});box(K.timber,grey,3.33,3.41,7.09,7.27,-9.35,-5.62,2.6)
 // 関係者通路へ抜ける閉じた戸
 for(const [h,l] of [[-14.55,-13.78],[-13.77,-13.0]]){
  face(K.frost,[.55,.62,.66],[[3.385,5.36,h],[3.385,5.36,l],[3.385,6.9,l],[3.385,6.9,h]]);box(K.sash,sash,3.36,3.40,F2,5.36,h,l)
  for(const z of [h,l-.05])box(K.sash,sash,3.35,3.40,F2,6.95,z,z+.05);for(const y of [5.34,6.1,6.9])box(K.sash,sash,3.35,3.40,y,y+.05,h,l)
 }
 face(K.plaster,plaster,[[.66,F2,back],[3.4,F2,back],[3.4,lid,back],[.66,lid,back]]);flat(K.plaster,plaster,.66,3.4,far,back,lid)
 face(K.frost,[.80,.86,.90],[[.66,lid,far],[3.4,lid,far],[3.4,eave(3.4),far],[.66,eave(.66),far]])
 face(K.ply,[.50,.31,.175],[[.6,eave(.6),far],[3.43,eave(3.43),far],[3.43,eave(3.43),-.03],[.6,eave(.6),-.03]])
 g.face(0,glassy,[[.6,4.03,-.09],[3.385,4.03,-.09],[3.385,10.02,-.09],[.6,8.17,-.09]])
 box(K.timber,old,.6,3.4,F2+.98,F2+1.03,-.16,-.12,.2)
 for(let i=0;i<11;i++){
  const d=-1.8-1.82*i,m=.05+.08*i
  beam(K.timber,grey,[.66,7.87,d],[3.4,7.87,d],.12,.22,m)
  beam(K.timber,old,[.66,eave(.66)-.09,d],[3.4,eave(3.4)-.09,d],.11,.15,m)
  for(const s of [-.105,.105])beam(K.timber,grey,[.69,7.45,d+s],[2.85,9.29,d+s],.055,.17,m+.03)
  beam(K.timber,grey,[3.39,7.22,d],[2.70,7.84,d],.10,.14,m+.05);beam(K.timber,old,[3.39,8.12,d],[2.64,8.95,d],.09,.12,m+.02)
  for(const [u,y] of [[1.18,7.87],[2.44,8.94]])tube(K.steel,[.34,.30,.22],[u,y,d-.15],[u,y,d+.15],.018,6)
 }
 for(let i=0;i<10;i++){
  const d=-1.6-1.82*i,u=1.95,y=7.2
  tube(K.black,[.02,.02,.02],[u,y+.18,d],[u,eave(u),d],.006,5);tube(K.black,[.03,.03,.03],[u,y+.07,d],[u,y+.19,d],.026,10)
  tube(K.shade,[.92,.90,.82],[u,y-.03,d],[u,y+.075,d],.19,20,.045,0,false)
  for(const [a,z,h,t] of [[.018,.042,-.082,-.055],[.042,.045,-.055,-.02],[.045,.022,-.02,.055]])tube(K.lamp,[3.1,2.42,1.45],[u,y+h,d],[u,y+t,d],a,12,z)
 }
 // 下見板に残る白い碍子
 for(const y of [8.36,8.5])tube(K.plaster,[.85,.84,.80],[3.40,y,-4.15],[3.33,y,-4.15],.028,8,.022)

 // ── 渡り廊下 ──
 {
  const h=u=>F2+(REAR-F2)*Math.max(0,Math.min(1,(u-13.3)/2.7))
  face(K.floor,plaster,[[13.14,F2,-12.97],[13.3,F2,-12.97],[13.3,F2,-11.13],[13.14,F2,-11.13]]);face(K.floor,plaster,[[13.3,F2,-12.97],[16,h(16),-12.97],[16,h(16),-11.13],[13.3,F2,-11.13]])
  for(const d of [-12.97,-11.13])face(K.plaster,plaster,[[13.14,F2,d],[15.99,F2,d],[15.99,6.95,d],[13.14,6.95,d]])
  flat(K.plaster,plaster,13.14,15.99,-12.97,-11.13,6.95);strip(14.5,-12.05,6.95)
  for(const [u,m] of [[13.1,.3],[15.96,.6]])for(const [a,z,y,t] of [[-12.97,-12.89,u<14?F2:REAR,6.92],[-11.21,-11.13,u<14?F2:REAR,6.92],[-12.97,-11.13,6.86,6.94]])box(K.timber,old,u-.05,u+.07,y,t,a,z,t-y>1?1+m:2+m)
  box(K.steel,[.4,.4,.39],13.28,13.34,F2+.001,F2+.006,-12.9,-11.2)
 }

 // ── 受付。階段の昇り口の手前で対話カードを受け取る ──
 {
  const y=F1,a=4.25,z=5.85,w=2.86,t=3.32
  box(K.veneer,[.60,.43,.25],a,z,y+.70,y+.73,w,t);for(const u of [a+.05,z-.05])for(const d of [w+.04,t-.04])tube(K.steel,steel,[u,y,d],[u,y+.70,d],.014,6)
  // 黄色い縁の吹き出し形カード
  for(let i=0;i<5;i++){
   const u=4.55+i*.24,d=3.08+.05*Math.sin(i*2.1),f=(r,h,c,m)=>{const p=[];for(let j=0;j<18;j++){const v=j/18*2*Math.PI;p.push([u+Math.cos(v)*.092*r,y+.731+h,d+Math.sin(v)*.066*r])}b.face(m,c,p)}
   f(1,.002,[.70,.55,.045],K.red);f(.74,.004,[.75,.75,.72],K.plaster)
  }
 }
 // 門前の黄色い案内板。来場写真では砂利道の東の縁に立つ。
 {
  const [a,z,w,t]=notice
  // 銀の枠の立て札。[u,d,床,支柱の上,向き(u,d),幅,高さ,絵,光]。向きの順に左から右へ張る。
  for(const [p,q,y,top,nu,nd,wide,high,r,k] of placards){
   const s=nd,v=nu,at=(e,h,o)=>[p+s*e+nu*o,y+h,q-v*e+nd*o]
   tube(K.steel,[.55,.55,.54],[p,y,q],[p,y+.02,q],.14,16);tube(K.steel,[.55,.55,.54],[p,y,q],[p,y+top,q],.011,6)
   const plate=(e,h0,h1,o)=>[at(-e,h0,o),at(e,h0,o),at(e,h1,o),at(-e,h1,o)]
   face(K.steel,[.60,.60,.585],plate(wide/2+.018,top-.018,top+high+.018,.014));face(K.steel,[.60,.60,.585],plate(wide/2+.018,top-.018,top+high+.018,-.004))
   pl.add(k,plate(wide/2,top,top+high,.018),r)
  }
  box(K.plaster,[.71,.67,.19],a,z,0,1.56,w,t,-1);pl.add(4,[[z+.004,0,t-.01],[z+.004,0,w+.01],[z+.004,1.555,w+.01],[z+.004,1.555,t-.01]],[1600,1330,230,480])
 }
}

export function installHall({meshes,light,renderer,mobile}){
 // 会期写真で透明と確認できる窓、階段の吹抜け、庭側の扉だけを既存の外壁から抜く。
 const rects=windows.map(({axis,at,a,b,y,t})=>({axis,at,a:axis===0?[a,b]:[a,b],b:[y,t]}))
 rects.push({axis:0,at:tall.at,a:[tall.a,tall.b],b:[tall.y,tall.t]},
  {axis:2,at:4,a:[9.24,13.03],b:[1.76,5.35],tol:.03},
  {axis:1,at:-9.075,a:door,b:[.02,2.64]},
  {axis:1,at:-.116,a:[.6,3.385],b:[4.03,10.12],tol:.02})
 // local は u,d,y の順。cutOpenings の軸番号（0:u,1:d,2:y）と合わせる。
 const cut=cutOpenings(meshes,rects,(x,y,z)=>{const [u,d]=local(x,z);return [u,d,y]},m=>m.userData.label==='3-66-0'?83:m.name==='X08 東玄関と階段下の壁'?true:false)

 const show={value:new T.Vector4(1,1,0,0)},tint={value:new T.Vector3(.95,.93,.52)},reel={value:new T.Vector4(1,0,0,0)}
 const shared={show,screenTint:tint,reel}
 const {solid,glass}=materials(light,shared)
 const plate=artwork(mobile)
 const display=displayMaterial(light,{...shared,plate:{value:plate}})
 const parts=[]
 function mesh(geometry,name,zone,count=0,material=solid){
  const m=count?new T.InstancedMesh(geometry,material,count):new T.Mesh(geometry,material)
  m.name=name;m.userData.group=66;m.userData.zone=zone;meshes.push(m);parts.push(m);return m
 }
 const b=builder(world),g=builder(world),pl=plates(world),pt=plates(world)
 entrance(b,g,pl)
 mesh(b.geometry(),'X08 入口棟の内装','house')
 const seats=theatre(mesh,pt)
 mesh(pl.geometry(),'X08 黒板と案内','house',0,display)
 mesh(pt.geometry(),'X08 LEDの映像面','theatre',0,display)
 mesh(g.geometry(),'X08 窓の板硝子','house',0,glass).renderOrder=2

 let clock=0,last
 function update(camera,seconds){
  const p=camera.position,[u,d]=local(p.x,p.z)
  const inHall=u>15.6&&u<42&&d<-9&&d>-19.4&&p.y>.4&&p.y<9
  const near=Math.hypot(Math.max(0,-u,u-14),Math.max(0,-21-d,d-6))
  // 劇場は館内か、開いた庭側の扉の前からしか見えない。
  const atDoor=d>-9.2&&d<9&&u>20&&u<44&&p.y<6
  const seen=inHall||atDoor||u>9.5&&u<15.7&&d>-13.1&&d<-6&&p.y>4.4&&p.y<8.2
  for(const m of parts)m.visible=m.userData.zone==='theatre'?seen:!inHall&&near<75||inHall&&u<24
  const step=last===undefined?0:Math.max(0,Math.min(1,seconds-last));last=seconds
  // 途中から入っても題字と客席灯の場面から始まる。
  clock=inHall?(clock+step)%LENGTH:0
  const c=cue(clock)
  show.value.set(c.house,c.screen,c.spot,0)
  const [title,talk,film]=c.reel
  reel.value.set(title,talk,film,Math.sin(seconds*.16)>.35?1:0)
  tint.value.set(.95*title+.085*talk+.30*film,.93*title+.08*talk+.46*film,.52*title+.36*talk+.17*film)
 }
 return {
  floor(x,z,eyeY){const [u,d]=local(x,z);return hallFloor(u,d,eyeY-1.67)},
  update,
  dispose(){plate.dispose();for(const m of parts)if(m.isInstancedMesh)m.dispose()},
  stats:{cut,seats,parts}
 }
}
