// 宴の1階から2階への動線。来場映像（2025年会期中）と来場写真に写る
// 黒い段、黄緑の壁紙、道頓堀の円図、木の手すり、白いエレベーター扉を立体で置く。
import {front,arc,F1,F2} from './hall-w05-parts.js'
import {uv} from './hall-w05-print.js'
import {RISE,LANDING} from './hall-w05-walk.js'
const rubber=0x3b3c42,riser=0x26272c,edge=0xe9e6da,yellow=0xdfc53c,lime=0xc4bd49
const wood=0xc9a878,white=0xece9e2,dark=0x222326,metal=0xb9bbbc
const TOP=F2+2.72
// 左右の壁に掛かる円。b 一定の鉛直面に描く。sign は見える側。
function hoop(o,b,d,y,r,w,color,sign){
 const n=36,a=arc([d,y],r-w/2,0,360,n),c=arc([d,y],r+w/2,0,360,n)
 for(let i=0;i<n;i++)o.face([[b,...a[i]],[b,...a[i+1]],[b,...c[i+1]],[b,...c[i]]],color,0)
}
function stairs(o){
 const {part,slab,sheet,face,wall,rod,path,image,box}=o
 part('階段')
 // 下の8段。蹴上は約176mm、踏面は約300mm。
 for(let k=1;k<=8;k++){
  const b=4.55-(k-1)*.3,y=F1+k*RISE,l=k===8?2.45-.3:b-.3
  sheet([b,3.99],[b,5.96],y-RISE,y,riser,12)
  if(k<8)slab([[l,3.99],[b,3.99],[b,5.96],[l,5.96]],y,rubber,12)
  nosing([b,4.02],[b,5.93],y,[-1,0])
 }
 function nosing(p,q,y,[u,v]){
  const at=(t,h)=>[[p[0]+u*t,p[1]+v*t,h],[q[0]+u*t,q[1]+v*t,h]]
  const strip=(a,b,color)=>{const [i,j]=at(a,y+.0035),[k,l]=at(b,y+.0035);face([i,j,l,k],color,0)}
  strip(0,.013,edge);strip(.013,.045,yellow);strip(.045,.056,edge)
  const [i,j]=at(-.002,y-.034),[k,l]=at(-.002,y+.0035);face([i,j,l,k],edge,0)
 }
 slab([[.3,3.95],[2.45,3.95],[2.45,6],[.3,6]],LANDING,rubber,12)
 for(let k=9;k<=26;k++){
  const d=6+(k-9)*.27,y=F1+k*RISE
  sheet([.3,d],[2.1,d],y-RISE,y,riser,12)
  slab([[.3,d],[2.1,d],[2.1,k===26?10.6:d+.27],[.3,k===26?10.6:d+.27]],y,rubber,12)
  nosing([.33,d],[2.07,d],y,[0,1])
 }
 // 黄の点字板はL字。通行方向を分ける白線は踏面と蹴込みに続く。
 const L=LANDING+.005
 slab([[2.13,4],[2.43,4],[2.43,5.98],[.34,5.98],[.34,5.68],[2.13,5.68]],L,yellow,0)
 for(let i=0;i<6;i++)for(let j=0;j<29;j++){
  const u=.05*i+.025
  if(j<28)face(bump(2.13+u,4.03+j*.0603,L+.005),0xeed65a,0)
  if(j<27)face(bump(.37+j*.0635,5.68+u,L+.005),0xeed65a,0)
 }
 function bump(b,d,y){const r=.0135;return [[b-r,d-r,y],[b+r,d-r,y],[b+r,d+r,y],[b-r,d+r,y]]}
 slab([[1.17,4.92],[2.13,4.92],[2.13,4.97],[1.22,4.97],[1.22,5.68],[1.17,5.68]],L,edge,0)
 for(let k=1;k<=7;k++){
  const b=4.55-(k-1)*.3,y=F1+k*RISE+.004,z=k%2?4.92:5
  slab([[b-.3,z],[b-.056,z],[b-.056,z+.05],[b-.3,z+.05]],y,edge,0)
  sheet([b+.002,z],[b+.002,z+.05],y-RISE,y-.04,edge)
 }
 for(let k=9;k<=25;k++){
  const d=6+(k-9)*.27,y=F1+k*RISE+.004,c=k%2?1.17:1.25
  slab([[c,d+.056],[c+.05,d+.056],[c+.05,d+.27],[c,d+.27]],y,edge,0)
  sheet([c,d-.002],[c+.05,d-.002],y-RISE,y-.04,edge)
 }
 // 上り切った床の黄色い帯。
 slab([[.34,10.86],[2.08,10.86],[2.08,11.16],[.34,11.16]],F2+.005,yellow,0)
 // 壁紙。両側の壁は上階の仕切り高さまで続く。
 part('階段の壁')
 sheet([.3,3.95],[.3,11],F1,TOP,lime,16)
 sheet([2.9,3.95],[.3,3.95],F1,4.86,lime,16,3)
 wall([[2.15,6.02],[2.15,10.97]],F1,TOP,.1,white)
 sheet([2.098,10.97],[2.098,6.02],F1,TOP,lime,16,9)
 sheet([2.202,6.02],[2.098,6.02],F1,TOP,lime,16,1)
 sheet([2.12,6.9],[.3,6.9],F2,TOP,lime,16,5)
 sheet([2.12,6.9],[.3,6.9],4.85,F2,white)
 // 側桁の白い見切り。
 for(const [b,s]of [[.306,1],[2.092,-1]])for(let k=9;k<=26;k++){
  const d=6+(k-9)*.27,y=F1+k*RISE
  face([[b,d,y-RISE],[b,d+.27,y],[b,d+.27,y+.1],[b,d,y-RISE+.1]],edge,0)
 }
 face([[.306,3.95,LANDING],[.306,6,LANDING],[.306,6,LANDING+.09],[.306,3.95,LANDING+.09]],edge,0)
 // 階段脇の木板と、斜めに下がる笠木。
 part('階段')
 wall([[4.8,6.01],[4.55,6.01],[2.45,6.01],[2.2,6.01]],F1,F1+.9,.11,wood,1,0xb9b4aa)
 const rail=(b,d,h=.9)=>[b,d,h+(d>=6?LANDING+RISE*Math.max(0,(d-6)/.27+.5):b<2.45?LANDING:F1+RISE*Math.max(0,(4.55-b)/.3+.5))]
 for(const w of [-.055,.055])face([[4.55,6.01+w,F1+.85],[2.2,6.01+w,F1+.85],[2.2,6.01+w,LANDING+1],[4.55,6.01+w,F1+1]],wood,1,[0,2.35,2.35,0])
 face([[4.55,5.955,F1+1],[4.55,6.065,F1+1],[2.2,6.065,LANDING+1],[2.2,5.955,LANDING+1]],0xb9b4aa,0)
 path([[4.86,5.9,F1+.8],rail(4.55,5.9,.8),rail(2.46,5.9,.8),[2.2,5.9,LANDING+.86]],.019,wood,1,8)
 // 左側は下の3段分だけ金属の縦桟。
 path([[4.78,3.99,F1+.85],rail(4.55,3.99,.85),rail(2.95,3.99,.85)],.021,metal,3,8)
 path([[4.78,3.99,F1+.02],[4.78,3.99,F1+.85]],.019,metal,3,8)
 for(let i=0;i<13;i++){const b=4.55-i*.128,p=rail(b,3.99,.85);rod([b,3.99,p[2]-.79],p,.0075,metal,3,5)}
 // 壁付きの木の手すり。角は丸棒を継ぎ、受け金物は白。
 path([[2.86,4.03,LANDING+.86],[.38,4.03,LANDING+.86],[.38,6,LANDING+.88],rail(.38,6.05,.86),rail(.38,10.55,.86),[.38,10.98,F2+.88]],.019,wood,1,8)
 path([rail(2.02,6.05,.86),rail(2.02,10.55,.86),[2.02,10.98,F2+.88]],.019,wood,1,8)
 for(const d of [4.6,5.5,6.6,7.7,8.8,9.9,10.8]){
  const y=d<6?LANDING+.87:d>10.6?F2+.88:rail(0,d,.86)[2]
  rod([.3,d,y-.06],[.38,d,y-.012],.009,white,3,5)
  if(d>6)rod([2.1,d,y-.06],[2.02,d,y-.012],.009,white,3,5)
 }
 // 「道頓堀の今昔」。円の並びは来場写真と階段の映像から。
 const disc=(name,side,d,y,r)=>side<0?image(uv(name),[[.309,d-r],[.309,d+r]],y-r,2*r):image(uv(name),[[2.089,d+r],[2.089,d-r]],y-r,2*r)
 disc('title',-1,4.93,LANDING+1.6,.4);disc('disc2',-1,6.02,LANDING+1.74,.34);disc('disc3',-1,7.04,4.12,.3);disc('disc1',-1,8.35,4.97,.36)
 disc('disc1',1,8.06,4.95,.72);disc('title',1,9.24,4.86,.27);disc('disc3',1,9.02,5.95,.4);disc('disc2',1,8.92,4.28,.23)
 for(const [s,d,y,r]of [[-1,5.62,LANDING+1.18,.12],[-1,5.76,LANDING+1.05,.07],[-1,6.62,3.5,.2],[-1,7.6,4.74,.14],[-1,9.1,5.6,.3],[-1,9.55,5.36,.12],[1,9.62,5.55,.21],[1,7.2,5.72,.24],[1,9.62,5.05,.07],[1,7.05,4.2,.16],[1,6.6,4.55,.09]])hoop(o,s<0?.307:2.091,d,y,r,.012,0xeeeecd,s)
}
function lift(o,y,h,upper){
 // 扉は動画と施工写真で確認した白い両開き。運転は再現しない。
 const {part,wall,sheet,box,image,slab}=o
 part(upper?'上階の壁':'階段の壁')
 const color=upper?white:wood,k=upper?0:1,t=y+h
 wall([[2.85,.72],[2.85,1.72]],y,t,.1,color,k);wall([[2.85,3.02],[2.85,3.98]],y,t,.1,color,k)
 sheet([2.9,1.72],[2.9,3.02],y+2.18,t,color,k)
 for(const d of [1.735,3.005])box([2.88,d],.12,.05,y,y+2.18,metal,3)
 box([2.88,2.37],.12,1.27,y+2.13,y+2.18,metal,3)
 for(const s of [-1,1])box([2.83,2.37+s*.306],.03,.606,y+.01,y+2.13,0xe5e4df,18)
 box([2.846,2.37],.006,.008,y+.02,y+2.12,0x56585a,3)
 box([2.905,3.31],.016,.13,y+.98,y+1.24,metal,3)
 for(const h of [1.06,1.16])box([2.915,3.31],.008,.035,y+h-.017,y+h+.017,0xffe7b0,4)
 image(uv('ev'),[[2.906,3.2],[2.906,3.42]],y+1.5,.22,.2)
 slab([[2.9,1.75],[3.2,1.75],[3.2,3],[2.9,3]],y+.004,yellow,0)
}
function doorway(o){
 // 開いた扉。引手側を館内へ振り、既設の枠・欄間は残す。
 const {part,rod,put}=o
 for(const [hinge,sign]of [[6.18,1],[8.19,-1],[14.75,1],[16.59,-1]]){
  const w=hinge>10?.9:.98
  const at=(t,y,z=0)=>front(hinge+sign*(.05*t/w)+sign*z,-.13-t)
  part('階段')
  const piece=(a,b,y,t,color=0xb1b0ac)=>o.wall([at(a,y),at(b,y)],y,t,.045,color,3)
  piece(0,.055,F1+.01,2.62);piece(w-.055,w,F1+.01,2.62);piece(0,w,F1+.01,F1+.13);piece(0,w,2.56,2.62)
  for(const y of [1.195,1.752])rod([...at(w-.13,0,.02),y],[...at(w-.13,0,.075),y],.012,0x9e9e9c,3,6)
  rod([...at(w-.13,0,.075),1.165],[...at(w-.13,0,.075),1.795],.0145,0x9a9692,3,8)
  part('ガラス')
  const p=at(.055,0),q=at(w-.055,0)
  o.sheet(p,q,F1+.13,2.56,0xaeb9bd)
 }
}
export function lower(o){
 const {part,slab,sheet}=o
 stairs(o);lift(o,F1,4.38,false)
 doorway(o)
 // 階段の上で切り詰めた1階天井の、左端の残り。
 part('階段の壁')
 slab([[.3,2.6],[2.42,2.6],[2.42,6.9],[.3,6.9]],4.853,0x2b292c,0)
 slab([[.3,10.6],[2.42,10.6],[2.42,26],[.3,26]],4.853,0x2b292c,0)
 sheet([2.41,6.9],[2.41,10.62],4.85,4.97,dark)
 sheet([2.12,10.6],[.3,10.6],4.85,F2-.18,white)
 sheet([.3,1.15],[.3,3.95],F1,4.86,0xa8a297)
}
export {lift,TOP}
