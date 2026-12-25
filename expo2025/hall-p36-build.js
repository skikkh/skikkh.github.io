// P36 館内の立体。座標は [右u, 高さy, 奥w]。寸法の根拠は hall-p36-plan.js の冒頭と調査/返却/根拠.md。
import * as T from './lib/three.module.min.js'
import {G,F2,F3,hall,spiral,flights,landings,rocks,stools,poufs,benches,stationLine,shift,matrix} from './hall-p36-plan.js'
import {at,prints} from './hall-p36-print.js'
import * as peaks from './hall-p36-peaks.js'
const add=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]),sub=(a,b)=>add(a,b,-1)
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const ply=0xd9b27f,cedar=0xd8ae70,oak=0xa88968,black=0x1c1d20,steel=0x24272c,char=0x5b5049,white=0xf0ece4,honey=0xb98a57
const HALL=0x2a2c33,ROCK=0x25272c
export function maker(){
 const P=[],U=[],F=[],I=[]
 const m={P,I}
 const point=(v,col,k,s=-1,t=-1)=>{P.push(v[0],v[1],-v[2]);U.push(s,t);F.push(col>>16&255,col>>8&255,col&255,k);return P.length/3-1}
 m.point=point
 m.tri=(a,b,c,col,k)=>{const j=point(a,col,k);point(b,col,k);point(c,col,k);I.push(j,j+1,j+2)}
 m.quad=(a,b,c,d,col,k=0,uv)=>{
  const j=P.length/3;[a,b,c,d].forEach((v,i)=>point(v,col,k,uv?uv[2*i]:-1,uv?uv[2*i+1]:-1));I.push(j,j+1,j+2,j,j+2,j+3)
 }
 const hex=(v,col,k)=>{const j=P.length/3;for(const p of v)point(p,col,k)
  for(const [a,b,c,d] of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])I.push(j+a,j+b,j+c,j+a,j+c,j+d)}
 m.box=(u0,u1,y0,y1,w0,w1,col=ply,k=1)=>hex([[u0,y0,w0],[u1,y0,w0],[u1,y0,w1],[u0,y0,w1],[u0,y1,w0],[u1,y1,w0],[u1,y1,w1],[u0,y1,w1]],col,k)
 m.turned=(u,w,y0,y1,l,d,q,col,k,taper=1)=>{// 水平に回した箱
  const c=Math.cos(q),s=Math.sin(q),at=(a,b,y)=>[u+a*c-b*s,y,w+a*s+b*c],r=(y,f)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(a*l/2*f,b*d/2*f,y))
  hex([...r(y0,taper),...r(y1,1)],col,k)
 }
 m.beam=(a,b,x,h,col=black,k=0)=>{
  const e=unit(sub(b,a)),s=unit(cross(e,Math.abs(e[1])>.98?[0,0,1]:[0,1,0])),t=cross(s,e)
  const r=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(add(p,s,i*x/2),t,j*h/2));hex([...r(a),...r(b)],col,k)
 }
 m.rod=(a,b,r,col=black,k=0,n=6,cap=true,R=r)=>{
  const e=unit(sub(b,a)),s=unit(cross(e,Math.abs(e[1])>.98?[0,0,1]:[0,1,0])),t=cross(s,e),j=P.length/3
  for(let i=0;i<n;i++){const q=2*Math.PI*i/n,v=add(s.map(x=>x*Math.cos(q)),t,Math.sin(q));point(add(a,v,r),col,k);point(add(b,v,R),col,k)}
  for(let i=0;i<n;i++){const p=j+2*i,q=j+2*((i+1)%n);I.push(p,q,q+1,p,q+1,p+1)}
  if(cap)for(let i=1;i<n-1;i++)I.push(j,j+2*i,j+2*i+2,j+1,j+2*i+1,j+2*i+3)
 }
 m.ball=(c,rx,ry,rw,col,k=16,n=8,l=5)=>{
  const j=P.length/3
  for(let a=0;a<=l;a++)for(let b=0;b<n;b++){const f=Math.PI*a/l,q=2*Math.PI*b/n;point([c[0]+rx*Math.sin(f)*Math.cos(q),c[1]+ry*Math.cos(f),c[2]+rw*Math.sin(f)*Math.sin(q)],col,k)}
  for(let a=0;a<l;a++)for(let b=0;b<n;b++){const p=j+a*n+b,q=j+a*n+(b+1)%n;I.push(p,q,q+n,p,q+n,p+n)}
 }
 // 左下・右下・高さベクトルで印刷面を貼る。
 m.sign=(a,b,up,region,col=0xffffff,k=6)=>{const [x,y,w,h]=region,s=2048,l=x/s,r=(x+w)/s,t=1-y/s,d=1-(y+h)/s
  m.quad(a,b,add(b,up),add(a,up),col,k,[l,d,r,d,r,t,l,t])}
 m.mesh=(material,name,light)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('finish',new T.Uint8BufferAttribute(F,4));g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere()
  const o=new T.Mesh(g,material);o.name=name;o.matrix.set(...matrix);o.matrixAutoUpdate=false;o.matrixWorldNeedsUpdate=true;o.userData.group=59
  return o
 }
 return m
}
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// ---- 玄関、前室、出口の通路 ----
function entrance(m,g){
 const {box,quad,sign,rod,beam}=m
 const floor=(a,b,c,d,y=G)=>quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],oak,3)
 floor(-7.44,-2.72,1.92,9.95);floor(-2.72,-.05,2.57,9.95);floor(-.05,4.27,.93,5.9);floor(7.64,13.84,2.54,9.95)
 // 前室: 外周の黒い杉板、右と奥は合板、杉の羽目天井。
 quad([-7.42,G,2.68],[-7.42,G,9.85],[-7.42,2.71,9.85],[-7.42,2.71,2.68],char,13)
 box(-2.76,-2.62,G,2.71,2.56,9.93,ply,1)
 const lid=(a,b,c,d)=>{quad([a,2.695,c],[b,2.695,c],[b,2.695,d],[a,2.695,d],cedar,2)}
 lid(-7.43,-2.76,1.93,9.85);lid(-2.62,-.05,2.57,9.85);lid(-.05,4.27,.95,5.9);lid(7.64,12.2,2.54,3.6)
 // 奥の壁と、壁と同面の両開き扉。扉は開場中の開いた位置。
 box(-7.43,-5.66,G,2.71,9.82,9.93);box(-3.74,-2.76,G,2.71,9.82,9.93);box(-5.66,-3.74,2.16,2.71,9.82,9.93)
 for(const [a,d] of [[-5.66,-1],[-3.74,1]]){beam([a,1.09,9.96],[a+d*.1,1.09,10.86],.05,2.12,ply,1);rod([a+d*.03-d*.1,1.02,10.72],[a+d*.03-d*.1,1.28,10.72],.011,steel,0)}
 for(const u of [-5.665,-3.735])box(u-.012,u+.012,G,2.17,9.80,9.96,steel,0)
 // 正面の硝子。左は固定、右の框に入口の文字。開口は中央。
 const post=(u,w,h=2.71)=>box(u-.035,u+.035,G,h,w-.045,w+.045,black,0)
 const pane=(a,b,y0,y1)=>g.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],0xffffff,5)
 for(const u of [-6.7,-6.02,-3.12,-2.24])post(u,1.9)
 box(-6.7,-2.24,2.52,2.71,1.86,1.95,black,0);pane([-6.7,1.9],[-6.02,1.9],G,2.52);pane([-3.12,1.9],[-2.24,1.9],G,2.52)
 pane([-6.7,1.94],[-6.7,2.66],G,2.71);pane([-2.24,1.94],[-2.24,2.56],G,2.71)
 sign([-2.95,.92,1.88],[-2.62,.92,1.88],[0,1.25,0],at.entrance,0xffffff,7)
 box(-6.02,-3.12,-.028,G+.002,1.82,1.99,0x73736f,0)
 // 左の吊り紙。幅の違う白い紙へ、群れの粒と極光を投影する。下は黒い台。
 box(-7.35,-6.24,G,.52,3.05,9.05,0x34363b,0);box(-7.35,-6.2,.52,.56,3.02,9.08,0x8a8f96,0)
 const papers=[[3.2,1.15,.92,1.22],[4.12,.82,1.02,1.08],[4.68,1.32,1.02,1.18],[5.75,.68,.98,.9],[6.18,1.05,1.13,.96],[7.02,.55,1.02,1.12],[7.4,1.22,1.24,.82],[4.4,.62,.62,.38],[5.95,.72,.66,.4],[7.75,.6,.64,.45]]
 papers.forEach(([w,l,y,h],i)=>{
  const n=5,off=-6.55-.16*(i%3)
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n,f=t=>off+.09*Math.sin(t*3.1+i)-.02*i%.05,q=i*29%255
   quad([f(a),y,w+a*l],[f(b),y,w+b*l],[f(b),y+h,w+b*l],[f(a),y+h,w+a*l],0xe9ebea,17)
  }
  for(const t of [.08,.92])rod([off+.05,y+h,w+t*l],[off+.05,2.69,w+t*l],.0025,0x9a9da0,0,3,false)
 })
 // 天井の投影機、点検口、空調の細い吹出し、煙感知器。
 box(-4.95,-4.5,2.17,2.42,5.1,5.55,black,0);rod([-4.72,2.42,5.32],[-4.72,2.7,5.32],.02,black);rod([-4.96,2.29,5.32],[-5.01,2.28,5.32],.06,0x4a4f58,0,10)
 for(const [a,b,c,d] of [[-5.15,-3.95,3.6,4.35],[-3.5,-2.95,6.3,6.75]])for(const [p,q,r,s] of [[a,b,c,c+.015],[a,b,d-.015,d],[a,a+.015,c,d],[b-.015,b,c,d]])box(p,q,2.682,2.693,r,s,0xb9b2a5,0)
 for(const [u,w] of [[-6.1,4],[-6.1,6],[-3.0,4.6],[-3,6.5]])box(u-.055,u+.055,2.675,2.69,w-.55,w+.55,0x55585c,0)
 for(const [u,w] of [[-4.6,4.75],[-4.6,6.1],[-3.4,5.1],[-3.4,7.1]])rod([u,2.665,w],[u,2.69,w],.07,white,0,10)
 // 右壁の画面と、入口内の運営表示。
 box(-2.83,-2.765,1.32,2.05,5.0,6.27,black,0);sign([-2.835,1.35,6.24],[-2.835,1.35,5.03],[0,.67,0],at.intro,0xffffff,7)
 box(-6.0,-5.93,G,2.36,2.05,3.52,0x4a4341,0);sign([-5.925,G+.02,3.51],[-5.925,G+.02,2.06],[0,2.32,0],at.powered,0xffffff,6);
 for(const w of [2.35,3.2])rod([-3.05,G,w],[-3.05,.96,w],.028,black,0,8);beam([-3.05,.92,2.35],[-3.05,.92,3.2],.006,.05,black,0)
 // 出口の通路。左右は合板、黒い掲示に5か国の旗とお礼。水の配布台と床置きの掲示。
 box(-.2,-.05,G,2.71,5.9,9.93);box(-2.62,-2.52,2.16,2.71,9.82,9.93);box(-.72,-.2,G,2.71,9.82,9.93);box(-2.52,-.72,2.16,2.71,9.82,9.93)
 box(-2.6,-2.56,.35,2.34,3.2,6.85,0x14110f,0);sign([-2.552,.38,3.22],[-2.552,.38,6.83],[0,1.94,0],at.thanks,0xffffff,6)
 for(const u of [-2.24,-.05])post(u,2.58);box(-2.24,-.05,2.5,2.71,2.54,2.62,black,0)
 // 右の扉は閉じた合板で、左の細い黒枠の上端に案内が付く（夜の正面写真）。開いた側の扉の納まりは未確認。
 box(-.93,-.74,G,2.5,2.52,2.6,black,0);box(-.735,-.09,G,2.49,2.535,2.58,ply,1);for(const u of [-.62,-.52])rod([u,.86,2.49],[u,1.34,2.49],.011,black)
 box(-.98,-.24,.7,.76,6.55,8.0,ply,1);for(const w of [6.62,7.93])for(const u of [-.92,-.3])box(u-.02,u+.02,G,.7,w-.02,w+.02,honey,1)
 for(let i=0;i<3;i++)for(let j=0;j<9;j++){const u=-.88+i*.16,w=6.72+j*.14;box(u-.035,u+.035,.76,.94,w-.035,w+.035,j%3?0xe8eef2:0xcfdde6,16);rod([u,.94,w],[u,.972,w],.022,white,16,8)}
 rod([-1.0,G,8.42],[-1.0,1.02,8.42],.014,black,0,8);rod([-1.0,G,8.42],[-1.0,.045,8.42],.17,black,0,14)
 beam([-1.02,1.0,8.12],[-1.02,1.0,8.72],.024,.44,black,0);sign([-1.036,.81,8.69],[-1.036,.81,8.15],[0,.38,0],at.water,0xffffff,6)
 for(const w of [4.1,5.6,7.2,8.9])rod([-1.35,2.665,w],[-1.35,2.69,w],.05,0xfff0d4,4,10)
 sign([-.925,2.1,2.514],[-.755,2.1,2.514],[0,.36,0],at.exitMark,0xffffff,7)
}
// ---- 店舗 ----
function shop(m,g){
 const {box,quad,sign,rod,beam,ball}=m
 const post=(u,w)=>box(u-.04,u+.04,G,2.71,w-.05,w+.05,black,0)
 for(const u of [-.05,1.32,2.96,4.27])post(u,.91)
 box(-.05,4.27,2.5,2.71,.87,.96,black,0);box(-.05,1.32,G,.1,.88,.95,black,0);box(2.96,4.27,G,.1,.88,.95,black,0)
 const pane=(a,b,y0=.1,y1=2.5)=>g.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],0xffffff,5)
 pane([-.05,.91],[1.32,.91]);pane([2.96,.91],[4.27,.91])
 // 右端の硝子に白い縦書き。
 sign([3.72,.72,.895],[4.08,.72,.895],[0,1.72,0],at.shop,0xffffff,7)
 // 外へ開いた框扉。
 for(const [a,d] of [[1.32,-1],[2.96,1]]){
  const e=a+d*.13,p=(t,y)=>[a+(e-a)*t,y,.88-.8*t]
  for(const t of [0,1])beam(p(t,G+.02),p(t,2.46),.045,.055,black,0)
  for(const y of [.08,2.43])beam(p(0,y),p(1,y),.045,.11,black,0)
  g.quad(p(0,.13),p(1,.13),p(1,2.38),p(0,2.38),0xffffff,5);rod(add(p(.88,.98),[-d*.05,0,0]),add(p(.88,1.42),[-d*.05,0,0]),.013,steel)
  for(const y of [.35,1.2,2.1])box(a-.05,a+.05,y,y+.13,.80,.87,0xb7babd,0)
 }
 // 左側面は通路に面した硝子、右と奥は合板。
 for(const w of [2.45,4.1,5.86])box(-.08,-.02,G,2.71,w-.03,w+.03,black,0)
 pane([-.05,.95],[-.05,5.86],G,2.71);box(4.13,4.27,G,2.71,.95,5.9);box(-.05,4.27,G,2.71,5.78,5.92)
 pane([4.275,.95],[4.275,2.52],G,2.71)
 // 奥と右に連続する棚。4列×6段、下は合板の腰。
 const cols=[-.02,1.01,2.04,3.07,4.1],rows=[.78,1.08,1.4,1.72,2.04,2.38]
 for(const u of cols)box(u-.02,u+.02,.76,2.4,5.42,5.78,honey,1)
 for(const y of rows)box(-.02,4.12,y-.018,y+.018,5.42,5.78,honey,1)
 const side=[2.95,3.88,4.8,5.42]
 for(const w of side)box(3.8,4.13,.76,2.4,w-.02,w+.02,honey,1);for(const y of rows)box(3.8,4.13,y-.018,y+.018,2.95,5.42,honey,1)
 const r=random(77),tone=[0x93aaa0,0xd98f9a,0xb7a0c4,0xd7bd78,0x7895ad,0x5e4d43,0xe9e5dc,0x3e5c8f]
 const goods=(put,row,col)=>{// put(s,y0,s1,y1,深さ,色)。棚写真の分類（白い縫いぐるみ、色箱、瓶、黒箱）を段ごとに再現。
  if(row===0||row===1||(row===2&&col===0))return 'plush'
  let s=.05
  while(s<.92){const l=row===5?.13:.075+.055*r(),h=row===5?.17:.08+.1*r(),c=tone[Math.floor(r()*tone.length)],n=1+Math.floor(r()*2);for(let i=0;i<n;i++)put(s,i*h*.72,Math.min(.95,s+l),(i+1)*h*.72-.004,.2+.06*r(),c);s+=l+.008}
 }
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
  const y=rows[4-j]+.018,row=j,c0=cols[i]
  if(row===0||(row<3&&i===0)){// 白い布の胴・頭・耳だけの単純な縫いぐるみ
   for(let a=0;a<3;a++){const u=c0+.2+a*.31,red=row===0&&i===1&&a>0;const c=red?0xb33a35:0xeeeae2
    ball([u,y+.085,5.56],.085,.085,.075,c);ball([u,y+.2,5.545],.062,.062,.062,red?0xe7bfa2:c)
    if(row===1&&i===0){rod([u,y+.245,5.545],[u,y+.3,5.545],.04,0x17181a,0,9);rod([u,y+.245,5.545],[u,y+.25,5.545],.068,0x17181a,0,10)}
    else if(!red)for(const s of [-1,1])ball([u+s*.03,y+.262,5.545],.014,.026,.012,c,16,5,3)}
   continue
  }
  if(row===2&&i===2){for(let a=0;a<5;a++){const u=c0+.14+a*.18;rod([u,y,5.56],[u,y+.15,5.56],.036,0x211c1c,16,8);rod([u,y+.15,5.56],[u,y+.235,5.56],.013,0x211c1c,16,7);rod([u,y+.04,5.56],[u,y+.1,5.56],.0365,[0xd9c04a,0xe5dfd2,0xcf97ab,0x8ca3b8,0x2b2928][a],16,8,false)}continue}
  goods((a,b,c,d,z,col)=>box(c0+.04+a,c0+.04+c,y+b,y+d,5.72-z,5.72,col,16),row,i)
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){const y=rows[4-j]+.018,a0=side[i];let s=.05;while(s<side[i+1]-a0-.12){const l=.09+.08*r(),h=.1+.11*r();box(4.12-.2-.05*r(),4.12,y,y+h,a0+s,a0+s+l,tone[Math.floor(r()*tone.length)],16);s+=l+.012}}
 for(let i=0;i<2;i++){box(2.26+i*.42,2.66+i*.42,G,.62,5.32,5.72,0xe9eaea,16);sign([2.28+i*.42,.05,5.315],[2.64+i*.42,.05,5.315],[0,.55,0],at.aarke)}
 // 会計台（正面右、入口からすぐ）と決済端末。
 box(3.15,4.1,G,1.02,1.75,2.35,0xcfa878,1);sign([3.2,.1,1.742],[4.05,.1,1.742],[0,.88,0],at.bar)
 box(3.62,3.92,1.02,1.27,1.98,2.12,black,0);box(3.25,3.45,1.02,1.07,1.9,2.08,black,0)
 // 靴下・鍵飾りの回転什器。商品の列は布の幅だけ。
 rod([.42,G,3.1],[.42,.1,3.1],.33,black,0,8);rod([.42,.1,3.1],[.42,1.72,3.1],.15,black,0,8)
 sign([.24,1.74,2.94],[.62,1.74,2.94],[0,.26,0],at.moomin);sign([.62,1.74,2.945],[.24,1.74,2.945],[0,.26,0],at.moomin)
 const cloth=[0xd6a2ad,0x7ba6a4,0x8295b4,0xc9b39a,0xb48a97,0x505860]
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){const q=i/9*2*Math.PI,c=cloth[(i+j*2)%6],y=1.42-j*.27;m.turned(.42+.25*Math.cos(q),3.1+.25*Math.sin(q),y,y+.22,.03,.11,q,c,16)}
 // 緑の吊り掛けと布の袋。
 for(const w of [2.05,2.75])rod([.28,G,w],[.28,1.52,w],.014,0x2f9b5c,16);rod([.28,1.52,2.05],[.28,1.52,2.75],.014,0x2f9b5c,16)
 for(let i=0;i<7;i++){const w=2.12+i*.09;box(.1,.46,.72+.05*(i%3),1.42,w,w+.022,[0xd8d3c7,0x9a9aa0,0xc7a9b2][i%3],16)}
 // 天井の軌道と黒い筒灯、吊り空調。
 for(const [a,b] of [[[.5,1.5],[.5,4.9]],[[.5,4.9],[3.6,4.9]]])beam([a[0],2.67,a[1]],[b[0],2.67,b[1]],.036,.03,black,0)
 for(const [u,w] of [[.5,2],[.5,2.14],[.5,3.9],[.5,4.04],[1.6,4.9],[1.74,4.9],[3,4.9],[3.14,4.9]]){rod([u,2.44,w],[u,2.64,w],.036,black,0,10);rod([u,2.436,w],[u,2.442,w],.028,0xffe2b8,4,10)}
 box(1.45,2.65,2.42,2.68,3.2,3.75,0xe9e8e4,0);box(1.62,2.48,2.415,2.425,3.3,3.65,0xc9c9c6,0)
 // 店先の3段の木製ワゴンと帽子の什器。
 const cart=(u,w)=>{for(const a of [-.2,.2])for(const b of [-.15,.15]){box(u+a-.018,u+a+.018,.1,.92,w+b-.018,w+b+.018,ply,1);rod([u+a,0,w+b],[u+a,.09,w+b],.04,black,0,8)}
  for(const y of [.16,.5,.84]){box(u-.21,u+.21,y,y+.018,w-.16,w+.16,ply,1);for(const b of [-.16,.16])box(u-.21,u+.21,y,y+.085,w+b-.008,w+b+.008,ply,1)
   for(let i=0;i<4;i++)m.turned(u-.15+i*.1,w,y+.02,y+.1+.03*r(),.075,.24,.12*(r()-.5),cloth[Math.floor(r()*6)],16)}}
 cart(.42,.12);cart(3.32,.12);cart(3.76,.12);cart(4.19,.12)
 rod([-.42,0,.15],[-.42,.09,.15],.3,black,0,8);rod([-.42,.09,.15],[-.42,1.5,.15],.13,black,0,8);sign([-.6,1.52,.13],[-.24,1.52,.13],[0,.26,0],at.moomin)
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){const q=i/6*2*Math.PI+j*.4;ball([-.42+.27*Math.cos(q),.32+j*.31,.15+.27*Math.sin(q)],.1,.085,.1,[0x35383d,0xc3a57f,0x2c6b5b,0xd8ccb8,0xc98b99,0x2d3a5c][(i+j)%6],16,7,4)}
}
// ---- 展示室の外殻 ----
function chamber(m){
 const {box,quad,sign,rod,beam}=m,{u0,u1,w0,w1,wing,left,right,top,bend,in0,in1}=hall
 const lean=u=>u===u0?in0:u===u1?in1:u
 const wall=(a,b,y0=G,y1=top)=>{
  if(y0<bend)quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],Math.min(bend,y1),b[1]],[a[0],Math.min(bend,y1),a[1]],HALL,8)
  if(y1>bend)quad([a[0],bend,a[1]],[b[0],bend,b[1]],[lean(b[0]),y1,b[1]],[lean(a[0]),y1,a[1]],HALL,8)
 }
 // 1階の床。奥の両脇の袖と、壁際まで続く。
 quad([u0,G,w0],[u1,G,w0],[u1,G,w1],[u0,G,w1],oak,3);quad([u0,G,w1],[left,G,w1],[left,G,wing],[u0,G,wing],oak,3);quad([right,G,w1],[u1,G,w1],[u1,G,wing],[right,G,wing],oak,3)
 wall([u0,w0],[u0,wing]);wall([u1,w0],[u1,wing]);wall([left,w1],[right,w1]);wall([left,w1],[left,wing]);wall([right,w1],[right,wing])
 // 手前の壁。入口・出口・行事用の3つの開口。
 let a=u0;for(const [l,r] of [[-5.66,-3.74],[-2.52,-.72],[12.12,13.86]]){wall([a,w0],[l,w0],G,bend);wall([l,w0],[r,w0],2.16,bend);a=r}wall([a,w0],[u1,w0],G,bend);wall([u0,w0],[u1,w0],bend)
 // 奥の袖。実測した屋外の扉2か所の内側。
 for(const [l,r,d0,d1] of [[u0,left,-6.82,-5.79],[right,u1,12.1,13.16]]){
  wall([l,wing],[d0,wing],G,bend);wall([d1,wing],[r,wing],G,bend);wall([d0,wing],[d1,wing],2.62,bend);wall([l,wing],[r,wing],bend)
  box(d0,d1,G,2.62,wing-.03,wing+.03,0x17181b,0);for(const u of [d0,d1])box(u-.03,u+.03,G,2.66,wing-.05,wing,0x3b3d42,0)
  box(d0+.12,d1-.12,1.0,1.05,wing-.09,wing-.05,0x777a7f,0);box((d0+d1)/2-.19,(d0+d1)/2+.19,2.74,2.93,wing-.07,wing-.02,0x7fe0a8,4)
 }
 // 奥の壁の右寄りの両開き扉（関係者側）と、扉ごとの小さい誘導灯。
 box(8.05,10.4,G,2.4,w1-.03,w1-.012,0x0c0d10,0);box(9.215,9.235,G,2.4,w1-.036,w1-.028,0x2b2d33,0);for(const u of [8.03,10.42])box(u-.025,u+.025,G,2.44,w1-.05,w1-.01,0x24262c,0)
 for(const u of [8.65,9.8]){box(u-.09,u+.09,2.5,2.56,w1-.05,w1-.01,0xaab4c8,4);box(u-.17,u+.17,1.0,1.04,w1-.075,w1-.04,0x5d6066,0)}
 quad([in0,top,w0],[in1,top,w0],[in1,top,w1],[in0,top,w1],0x15161a,8);quad([in0,top,w1],[left,top,w1],[left,top,wing],[in0,top,wing],0x15161a,8);quad([right,top,w1],[in1,top,w1],[in1,top,wing],[right,top,wing],0x15161a,8)
 // 3.9m付近の壁の段、吹出し、壁付きの音響器、縦の配線管。
 for(const u of [u0,u1])box(u-.05,u+.05,3.86,3.92,w0,w1,0x2c2e35,8);box(left,right,3.86,3.92,w1-.05,w1+.02,0x2c2e35,8)
 const grille=(u,w,x)=>{for(let i=0;i<4;i++)x?box(u-.57,u+.57,2.5+i*.028,2.514+i*.028,w-.035,w-.01,0x08090b,0):box(u-.03,u+.03,2.5+i*.028,2.514+i*.028,w-.57,w+.57,0x08090b,0)}
 for(const w of [12.6,15.5,18.4,21.3,24.2]){grille(u0+.02,w);grille(u1-.02,w)}for(const u of [-1.2,2.2,5.4])grille(u,w1,1)
 for(const [u,y,w,q] of [[u0+.2,3.3,13.6,0],[u0+.2,3.3,20.4,0],[u1-.2,3.15,21.2,0],[u1-.2,3.15,15.4,0],[1.1,3.2,w1-.2,1],[7.8,3.2,w1-.2,1]]){const l=.36;q?beam([u-l,y,w],[u+l,y,w],.26,.27,0x3a3a42,10):beam([u,y,w-l],[u,y,w+l],.26,.27,0x3a3a42,10)}
 for(const [u,w] of [[u1-.03,16.6],[u0+.03,15.9]])rod([u,2.4,w],[u,bend-.05,w],.035,0x25272d,8,6,false)
 // 天井の吊り梁、中心の円形の構台、外側の灯具の円環、放射状の吊材。
 for(let u=-5.9;u<12.4;u+=2.25)beam([u,7.68,w0],[u,7.68,w1],.12,.2,0x101114,10)
 const cu=2.9,cw=17.2,ring=(r,y,n,rr,col=0x17181b)=>{for(let i=0;i<n;i++){const p=i/n*2*Math.PI,q=(i+1)/n*2*Math.PI;rod([cu+r*Math.cos(p),y,cw+r*Math.sin(p)],[cu+r*Math.cos(q),y,cw+r*Math.sin(q)],rr,col,10,5,false)}}
 for(const [r,y] of [[3.12,7.28],[3.12,7.56],[3.4,7.28],[3.4,7.56]])ring(r,y,40,.024)
 for(let i=0;i<40;i++){const p=i/40*2*Math.PI,q=(i+.5)/40*2*Math.PI,a=(r,y,f)=>[cu+r*Math.cos(f),y,cw+r*Math.sin(f)];rod(a(3.12,7.28,p),a(3.4,7.56,q),.009,0x1b1c20,10,3,false);rod(a(3.4,7.28,p),a(3.12,7.56,q),.009,0x1b1c20,10,3,false)}
 for(let i=0;i<14;i++){const p=i/14*2*Math.PI,a=(r,y)=>[cu+r*Math.cos(p),y,cw+r*Math.sin(p)];rod(a(3.4,7.5),a(8.2,7.62),.016,0x24262b,10,4,false)
  for(const [r,y] of [[3.26,7.16],[3.36,7.42]]){rod(a(r,y+.12),a(r-.05,y-.09),.042,0x0c0d0f,10,7);rod(a(r-.05,y-.09),a(r-.053,y-.1),.031,i%5?0x5c564c:0xfff0d2,i%5?0:4,8)}}
 for(const [u,w,q] of [[.7,15,.5],[5.1,15,-.5],[.7,19.4,-.5],[5.1,19.4,.5],[-3.2,13.4,.8],[11,13.4,-.8],[11,23.6,.8],[-3.2,23.6,-.8]]){m.turned(u,w,7.42,7.78,.62,.5,q,0x0e0f11,10);rod([u,7.6,w],[cu+(u-cu)*.8,7.5,cw+(w-cw)*.8],.08,0x1d2126,0,9)}
 // 手前の右側の壁に重なる黒い山形の板、SDGs、出口の案内。
 const ridge=[[-.42,1.86],[.55,2.02],[1.7,1.93],[2.65,2.05],[3.5,1.78],[4.6,1.9],[5.9,1.66],[7.2,1.72],[8.6,1.36],[9.9,1.44],[10.9,.95]]
 for(let i=1;i<ridge.length;i++){const [a,p]=ridge[i-1],[b,q]=ridge[i];quad([a,G,w0+.12],[b,G,w0+.12],[b,q,w0+.12],[a,p,w0+.12],0x1b1c20,10);quad([a,p,w0],[b,q,w0],[b,q,w0+.12],[a,p,w0+.12],0x1b1c20,10)}
 quad([-.42,G,w0],[-.42,G,w0+.12],[-.42,1.86,w0+.12],[-.42,1.86,w0],0x1b1c20,10)
 sign([2.32,.16,w0+.127],[.62,.16,w0+.127],[0,1.6,0],at.goals,0xffffff,6)
 // 出口の左脇から部屋へ出る黒い板。写真 s026 の床の線と文字から逆算した位置と向き。高さは開口に合わせた推定。
 box(-2.6,-2.53,G,2.1,w0+.02,10.95,0x1b1c20,10);sign([-2.524,.27,10.0],[-2.524,.27,10.85],[0,.49,0],at.exit,0xa9a39c,7)
 sign([11.92,.62,w0+.012],[11.68,.62,w0+.012],[0,1.46,0],at.eventExit,0xffffff,7)
 // 行事用の両開き扉。展示室側は黒、階段室側は合板。
 box(12.05,12.12,G,2.2,9.4,9.98,0x25272b,0);box(13.86,13.93,G,2.2,9.4,9.98,0x25272b,0)
 for(const [a,d] of [[12.12,-1],[13.86,1]])beam([a,1.09,10],[a+d*.06,1.09,10.8],.05,2.12,0x1a1b1e,10)
 // 床の点検溝3本。
 for(const u of [-.7,2.1,3.5]){quad([u-.2,G+.004,w0+.3],[u+.2,G+.004,w0+.3],[u+.2,G+.004,w1-1.3],[u-.2,G+.004,w1-1.3],0x8d8a84,12);for(const s of [-.205,.205])box(u+s-.012,u+s+.012,G,G+.006,w0+.3,w1-1.3,0x4d4b48,0)}
}
// 渦へ導く白い足跡。向きと左右を交互に置く。
function footprints(m){
 const path=[[-4.7,11.3],[-5.3,13.2],[-5.6,16.4],[-5.4,19.8],[-4.6,22],[-1.9,23.5],[2.2,23.6],[5.6,23.2],[8.9,22.4],[10.6,20.6],[11.4,18.4],[11.6,15.6],[9.6,13.3],[6.6,12.7],[3.9,13],[2.8,14.2],[3.05,16.4],[3.0,19.2]]
 const pts=[];for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,d]=path[i],l=Math.hypot(c-a,d-b),n=Math.round(l/.62);for(let j=0;j<n;j++)pts.push([a+(c-a)*j/n,b+(d-b)*j/n,Math.atan2(d-b,c-a)])}
 pts.forEach(([u,w,q],i)=>{
  const s=i%2?.11:-.11,c=Math.cos(q),t=Math.sin(q),at=(a,b)=>[u+a*c-(b+s)*t,G+.005,w+a*t+(b+s)*c]
  const oval=(x,l,d)=>{const j=m.point(at(x,0),0xd8d6d0,18);const n=9;for(let k=0;k<n;k++)m.point(at(x+l*Math.cos(k/n*6.2832),d*Math.sin(k/n*6.2832)),0xd8d6d0,18);for(let k=0;k<n;k++)m.I.push(j,j+1+k,j+1+(k+1)%n)}
  oval(.05,.085,.043);oval(-.095,.044,.034)
 })
}
// ---- 吊り紙の渦 ----
export function whirl(m,seed=980){
 const r=random(seed),{t0,t1}=spiral,N=402,s=[0],pos=[]
 for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N;pos.push(spiral.at(t));if(i)s.push(s[i-1]+Math.hypot(pos[i][0]-pos[i-1][0],pos[i][1]-pos[i-1][1]))}
 const total=s[N],turn=d=>{let a=0,b=N;while(b-a>1){const c=a+b>>1;s[c]<d?a=c:b=c}return t0+(t1-t0)*(a+(d-s[a])/(s[b]-s[a]))/N}
 const place=(d,y,off)=>{const t=turn(Math.min(total-.001,Math.max(0,d))),[u,w]=spiral.at(t),[a,b]=spiral.at(t+.002),l=Math.hypot(a-u,b-w);return [u+off*(b-w)/l,spiral.low(t)+y,w-off*(a-u)/l]}
 const tiers=5,step=spiral.height/tiers
 let sheets=0,prev=0
 const gap=total*tiers*2/702-.755 // 700枚が全長に行き渡る平均の空き
 for(let k=0;k<tiers;k++){
  const y=spiral.height-k*step
  for(let i=0;i<230;i++)m.rod(place(total*i/230,y,0),place(total*(i+1)/230,y,0),.0115,0x9b9a98,19,4,false)
  for(const side of [-1,1]){
   let d=.1+r()*.7
   while(d<total-.35&&sheets<700){
    const big=r(),photo=big>.84,l=photo?.98+.42*r():.36+.62*r(),h=photo?l*(.62+.1*r()):Math.min(k===tiers-1?.66:.98,.3+l*.45+.28*r())
    if(d+l>total)break
    const n=l>1?4:3,billow=.012+.03*r(),lean=.05*(r()-.5),drop=-.03-.09*r()
    const t=turn(d+l/2),shade=Math.round(r()*255),col=Math.round(t/2.3*255)<<16|Math.round(255*y/2)%256<<8|shade
    const region=photo&&prints[prev++%prints.length],q=side*(.03+.035*r())
    const grid=[]
    for(let a=0;a<=n;a++)for(const b of [0,.5,1]){const p=place(d+l*a/n,y+drop-b*h,q+billow*Math.sin(a/n*3.14)*b+lean*b);let U=-1,V=-1
     if(region){U=(region[0]+3+(region[2]-6)*(a/n))/2048;V=1-(region[1]+3+(region[3]-6)*b)/2048}
     grid.push(m.point(p,col,9,U,V))}
    for(let a=0;a<n;a++)for(let b=0;b<2;b++){const g=grid[a*3+b];m.I.push(g,g+1,g+4,g,g+4,g+3)}
    sheets++;d+=l+gap*(.25+1.5*r())
   }
  }
 }
 // 980本の吊りワイヤー。5本の管へ等間隔に配り、天井の吊り梁まで立ち上げる。
 const each=196;for(let k=0;k<tiers;k++)for(let i=0;i<each;i++){const p=place((i+.5+k*.2)*total/(each+1),spiral.height-k*step,0);m.rod(p,[p[0],7.7,p[2]],.0021,0x8b8d92,19,3,false)}
 return {sheets,length:total,wires:tiers*each}
}
// ---- 展示台、中央の岩形、腰掛け、長椅子 ----
function terrain(m){
 const {quad,sign,rod,beam,box}=m
 const kinds={green:s=>(h,d)=>[stationLine.green+d,G+h,s],life:s=>(h,d)=>[s,G+h,stationLine.life-d],move:s=>(h,d)=>[stationLine.move-d,G+h,s]}
 const screens={green:['energy','waste','food'],life:['health','society','design'],move:['mobility','digital','city']}
 for(const [name,{v:base,t,screens:q}] of Object.entries(peaks)){
  const v=base.map(([s,h,d])=>[s+shift[name],h,d])
  const P=v.map(([s,h,d])=>kinds[name](s)(h,d))
  for(let i=0;i<t.length;i+=3)m.tri(P[t[i]],P[t[i+1]],P[t[i+2]],ROCK,10)
  // 上端と側端を壁へ返し、裏の空洞を見せない。
  const edges=new Map();for(let i=0;i<t.length;i+=3)for(let j=0;j<3;j++){const a=t[i+j],b=t[i+(j+1)%3],k=Math.min(a,b)+'/'+Math.max(a,b);edges.set(k,edges.has(k)?null:[a,b])}
  const held=new Set(q.flatMap(r=>r.map((a,i)=>{const b=r[(i+1)%4];return Math.min(a,b)+'/'+Math.max(a,b)})))
  for(const [k,e] of edges)if(e&&!held.has(k)){const [a,b]=e,[s,h]=v[a],[S,H]=v[b];if(h<.06&&H<.06)continue;quad(P[a],P[b],kinds[name](S)(H,0),kinds[name](s)(h,0),ROCK,10)}
  q.forEach((r,i)=>{
   const [x,y,w,h]=at[screens[name][i]],c=r.map(j=>v[j]),s0=Math.min(...c.map(p=>p[0])),s1=Math.max(...c.map(p=>p[0])),h0=Math.min(...c.map(p=>p[1])),h1=Math.max(...c.map(p=>p[1]))
   // 画面は四辺形に切り抜く。左右は見る側から正しい向き（右壁だけ奥行きが減る向きに読む）。
   const uv=c.flatMap(p=>{let a=(p[0]-s0)/(s1-s0);if(name==='move')a=1-a;const f=Math.max((s1-s0)/w,(h1-h0)/h);const X=x+w/2+(a-.5)*(s1-s0)/f,Y=y+h/2-((p[1]-h0)/(h1-h0)-.5)*(h1-h0)/f;return [X/2048,1-Y/2048]})
   const p=r.map(j=>{const [s,H,d]=v[j];return kinds[name](s)(H,d-.012)});quad(p[0],p[1],p[2],p[3],0xffffff,7,uv)
   const f=r.map(j=>P[j]);for(let j=0;j<4;j++)beam(f[j],f[(j+1)%4],.012,.02,0x101114,0)
  })
 }
 // 題字と台名。写真で読めた位置と大きさ。壁向きに合わせて左端から置く。
 const text=(wall,s,y,d,h,key,col=0xffffff)=>{s+=key==='green'?-.3:shift[wall];const [,,a,b]=at[key],l=h*a/b,f=kinds[wall],e=wall==='move'?s-l:s+l;sign(f(s)(y,d),f(e)(y,d),[0,h,0],at[key],col,7)}
 text('green',12.35,1.8,.385,.45,'green');text('life',2.2,2.3,.375,.43,'life');text('move',20.3,2.03,.365,.375,'move')
 text('green',14.72,.72,.80,.23,'energyName',0xa9a39c);text('green',19.7,1.98,.62,.2,'foodName',0xb9b4ad)
 text('life',-.72,.62,.82,.23,'healthName',0xa9a39c);text('life',1.62,1.92,.35,.19,'societyName',0xb9b4ad);text('life',5.98,1.62,.46,.2,'designName',0xc9c5be)
 text('move',22.82,2.02,.5,.19,'mobilityName',0xa9a39c);text('move',21.05,1.83,.46,.19,'digitalName',0xa9a39c);text('move',16.72,1.9,.44,.2,'cityName',0xc9c5be)
 // 中央の折面の岩。頂部を長手へずらし、面ごとに明暗を変える。
 for(const [u,w,l,d,h,q] of rocks){
  const c=Math.cos(q),s=Math.sin(q),n=8,at=(a,b,y)=>[u+a*c-b*s,G+y,w+a*s+b*c]
  const k=[1,.9,1.04,.93,1,.9,1.05,.95],R=[.78,.84,.86,.93,.95,.93,.9,.84],Y=[.3,.42,.62,.6,.62,.5,.44,.34],low=[],mid=[]
  for(let i=0;i<n;i++){const f=i/n*2*Math.PI;low.push(at(l*k[i]*Math.cos(f),d*k[i]*Math.sin(f),0));mid.push(at(l*k[i]*R[i]*Math.cos(f+.1),d*k[i]*R[i]*Math.sin(f+.1),h*Y[i]))}
  const top=[at(-.5*l,-.04*d,h*.83),at(.2*l,.1*d,h)]
  for(let i=0;i<n;i++){const j=(i+1)%n;m.tri(low[i],low[j],mid[i],0x5a5652,10);m.tri(low[j],mid[j],mid[i],0x4a4845,10);const e=i>2&&i<6?0:1;m.tri(mid[i],mid[j],top[e],0x67625b,10)
   const e2=(j>2&&j<6)?0:1;if(e!==e2)m.tri(mid[j],top[e],top[e2],0x55524d,10)}
 }
 for(const [u,w,l,d,h,q] of stools){
  const c=Math.cos(q),s=Math.sin(q),at=(a,b,y)=>[u+a*c-b*s,G+y,w+a*s+b*c],f=[[-1,-.5],[-.35,-1],[.6,-.86],[1,-.1],[.55,.9],[-.6,.8]],T=f.map(([a,b])=>at(a*l,b*d,h)),B=f.map(([a,b])=>at(a*l*.74,b*d*.72,0))
  f.forEach((_,i)=>{const j=(i+1)%6;quad(B[i],B[j],T[j],T[i],0x35332f,10);if(i>0&&i<5)m.tri(T[0],T[i],T[j],0x5c544a,10)})
 }
 // 縄張りの結び目に似た、縦の膨らみを並べる腰掛け。
 for(const [u,w,l,d,q] of poufs){
  const c=Math.cos(q),s=Math.sin(q),nu=l>1?4:2,nw=2
  for(let i=0;i<nu;i++)for(let j=0;j<nw;j++){
   const a=(i+.5-nu/2)*l/nu,b=(j+.5-nw/2)*d/nw,rx=l/nu*.55,rw=d/nw*.54,o=m.P.length/3,n=10
   const lay=[[.8,.01],[.97,.09],[1.03,.23],[1,.38],[.88,.468],[.55,.502],[0,.51]]
   for(const [f,y] of lay)for(let k=0;k<n;k++){const p=k/n*2*Math.PI,g=1/Math.pow(Math.pow(Math.abs(Math.cos(p)),4)+Math.pow(Math.abs(Math.sin(p)),4),.25),x=a+rx*f*g*Math.cos(p),z=b+rw*f*g*Math.sin(p);m.point([u+x*c-z*s,G+y,w+x*s+z*c],0xc2ad90,11)}
   for(let k=0;k<lay.length-1;k++)for(let p=0;p<n;p++){const e=o+k*n+p,f=o+k*n+(p+1)%n;m.I.push(e,f,f+n,e,f+n,e+n)}
  }
 }
 // SDGs 右手の二段の長椅子。黒い側板と木の座。
 for(const [a,b,c,d,h] of benches){box(a,b,G,G+h-.03,c,d,0x26272a,10);quad([a-.02,G+h,c-.02],[b+.02,G+h,c-.02],[b+.02,G+h,d+.02],[a-.02,G+h,d+.02],0x9b744d,3);for(const w of [c-.02,d+.02])quad([a-.02,G+h-.03,w],[b+.02,G+h-.03,w],[b+.02,G+h,w],[a-.02,G+h,w],0x9b744d,1)}
}
// ---- 行事用の玄関と階段 ----
function tower(m){
 const {box,quad,sign,rod,beam}=m
 // 右の外周。型枠の門形と、下は密な横板、上は隙間のある横板。断面の実測を直線で結ぶ。
 const side=[[13.84,0],[13.84,4.03],[12.2,9.78],[11.36,12.08],[8.6,13.75]]
 const edge=y=>{for(let i=1;i<side.length;i++){const [a,b]=side[i-1],[c,d]=side[i];if(y<=d)return a+(c-a)*(y-b)/(d-b)}return side.at(-1)[0]}
 for(let i=0,y=0;y<13.6;y+=.21,i++){
  const p=edge(y),q=edge(y+.205),open=y>4.35&&y<13&&(y>6||y%1<.6)
  quad([p,y,.28],[p,y,9.4],[q-(open?.05:0),y+(open?.165:.206),9.4],[q-(open?.05:0),y+(open?.165:.206),.28],char,13)
  if(open)quad([q+.02,y+.165,.3],[q+.02,y+.165,9.4],[q+.02,y+.21,9.4],[q+.02,y+.21,.3],0xffffff,15)
 }
 for(const w of [.5,2.86,5.22,7.58])for(let i=1;i<side.length;i++){const [a,b]=side[i-1],[c,d]=side[i];beam([a-.14,b,w],[c-.14,d,w],.44,.27,0x574b42,13)}
 // 正面の横材を裏から見る。階高ごとの柱と、上の階の連続した隙間。
 for(let y=2.72,i=0;y<13.6;y+=.2,i++){
  const e=edge(y)-.05,slit=y>4.3&&y<6.4||y>9.2&&y<12.2
  quad([4.7,y,.3],[e,y,.3],[e,y+(slit?.12:.195),.36],[4.7,y+(slit?.12:.195),.36],char,13)
  if(slit)quad([4.7,y+.12,.27],[e,y+.12,.27],[e,y+.2,.27],[4.7,y+.2,.27],0xffffff,15)
 }
 for(const u of [4.8,6.35,7.9,9.45,11])box(u-.07,u+.07,2.72,Math.min(13.5,u>9.5?13.1-(u-9.5)*.75:13.5),.36,.5,0x3c332d,13)
 // 合板の芯壁。玄関側は昇降路の前面、左は芯、奥に展示室の両開き扉。
 box(4.76,7.7,2.72,13.62,2.42,2.54);box(7.56,7.7,G,13.62,2.54,5.4);box(7.56,7.86,G,13.4,5.4,9.4);box(4.62,4.76,2.72,13.6,.36,2.54)
 box(7.7,12.08,G,2.2,9.38,9.5)
 {const ys=[2.2,4.03,9.78,12.08,13.5];for(let i=1;i<ys.length;i++){const a=ys[i-1],b=ys[i];quad([7.7,a,9.38],[edge(a)-.08,a,9.38],[edge(b)-.08,b,9.38],[7.7,b,9.38],ply,1);quad([7.7,a,9.5],[edge(a)-.08,a,9.5],[edge(b)-.08,b,9.5],[7.7,b,9.5],0x25272b,0)}quad([12.08,2.2,9.38],[13.76,2.2,9.38],[13.76,2.2,9.5],[12.08,2.2,9.5],ply,1)}
 // 奥の扉（展示室側へ開く位置）と黒い引手。
 for(const u of [12.09,13.89])box(u-.012,u+.012,G,2.2,9.35,9.4,steel,0)
 for(const [a,d] of [[12.2,1],[13.78,-1]])rod([a+d*.05,.95,10.7],[a+d*.05,1.33,10.7],.013,black,0)
 // 内側の通路への扉。閉じた関係者用。
 for(const w of [6.55,7.95])box(7.86,7.872,G,2.12,w-.012,w+.012,steel,0);box(7.86,7.872,2.11,2.13,6.55,7.95,steel,0);box(7.86,7.872,G,2.12,7.242,7.258,steel,0);for(const w of [7.17,7.33])rod([7.92,.95,w],[7.92,1.3,w],.012,black,0)
 // 正面の外壁と開いた木扉。
 box(4.31,10.23,G,2.71,2.57,2.62,char,13);box(11.74,13.84,G,2.71,2.57,2.62,char,13);for(const u of [10.23,11.74])box(u-.04,u+.04,G,2.71,2.46,2.6,0x3c332d,13)
 beam([11.7,1.33,2.45],[11.66,1.33,1.72],.06,2.58,ply,1);beam([10.27,1.33,2.6],[10.3,1.33,3.3],.06,2.58,ply,1)
 // 2階・3階の手前の床。
 for(const y of [F2,F3]){
  const e=edge(y)-.12
  box(4.76,e,y-.3,y,.36,2.42,char,13);box(7.7,e,y-.3,y,2.42,3.74,char,13);box(12.1,e,y-.3,y,3.74,4.6,char,13)
  sign([5.62,y+.95,2.41],[6.28,y+.95,2.41],[0,2.5,0],at.foodbar,0xffffff,7)
 }
 // 階段。縞鋼板の踏板だけを架け、側桁と縦格子。点字鋲の帯は昇り口と降り口。
 const bar=(p,q,y0,y1)=>{const l=Math.hypot(q[0]-p[0],q[2]-p[2],q[1]-p[1]),n=Math.max(2,Math.round(l/.125));for(let i=0;i<=n;i++){const a=add(p,sub(q,p),i/n);beam(add(a,[0,y0,0]),add(a,[0,y1,0]),.012,.034,steel,0)}
  beam(add(p,[0,y1,0]),add(q,[0,y1,0]),.05,.014,steel,0);beam(add(p,[0,y1-.2,0]),add(q,[0,y1-.2,0]),.03,.03,steel,0)}
 for(const [a,b,c,d,y,h,n] of flights){
  const run=(d-c)/n,rise=(h-y)/n
  for(let i=0;i<n;i++){const w=c+i*run,t=y+(i+1)*rise,p=Math.min(w,w+run),q=Math.max(w,w+run)+.03;box(a+.03,b-.03,t-.045,t,p,q,0x4a4f57,14)}
  for(const u of [a,b]){beam([u,y+.05,c],[u,h+.05,d],.03,.3,steel,0);bar([u,y+rise,c],[u,h,d],.05,1.06)}
  const s=Math.sign(run);quad([a+.06,y+.006,c-s*.42],[b-.06,y+.006,c-s*.42],[b-.06,y+.006,c-s*.12],[a+.06,y+.006,c-s*.12],0x9b9da0,14)
 }
 for(const [a,b,c,d,y] of landings){box(a,b,y-.09,y,c,d,0x4a4f57,14);bar([a,y,d],[b,y,d],0,1.08);bar([a,y,c],[a,y,d],0,1.08);bar([b,y,c],[b,y,d],0,1.08)}
 for(const y of [F2,F3]){bar([7.9,y,3.72],[9.24,y,3.72],0,1.08);bar([12.1,y,3.72],[edge(y+1)-.35,y,3.72],0,1.08);if(y===F3)bar([10.62,y,3.72],[12.1,y,3.72],0,1.08);else bar([10.6,y,3.72],[10.7,y,3.72],0,1.08)}
 for(const y of [F2,F3])for(const [u,w] of [[6,1.3],[8.8,1.3],[11,1.3]])rod([u,y+(y===F2?4.7:3.6),w],[u,y+(y===F2?4.72:3.62),w],.05,0xffe6c0,4,10)
 // 天井は棟へ向かう黒い板。
 quad([4.7,13.6,.3],[8.7,13.78,.3],[8.7,13.78,9.45],[4.7,13.6,9.45],char,13);quad([4.7,F3+4.9,.3],[4.7,F3+4.9,2.4],[4.7,13.6,2.4],[4.7,13.6,.3],char,13)
}
export function interior(){
 const m=maker(),g=maker(),paper=maker()
 entrance(m,g);shop(m,g);chamber(m);footprints(m);terrain(m);tower(m)
 const facts=whirl(paper)
 return {solid:m,glass:g,paper,facts}
}
