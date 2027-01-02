// U06 チェコ館（60-3）に残っていた写真面。近くの形は回廊の裏側の硝子、手すりの硝子、屋上。離れて見る形は建物全体。
// 区間の割りは形そのもの（1区間=幅2.1〜2.6m、高さ3.0〜3.2m）で、1区間は硝子2枚（既存の hall-p38 の正面と同じ割り）。
// 硝子の色は、隣に並ぶ既存の正面の硝子（hall-p38）と画面で同じ明るさに見える値。ほかの色は写真面の中央値（画素÷255）。別のカメラの資料とは照合していない。
import {reskin,skin} from './ext-common-u-skin.js'
const X=17,Z=159,pane=[.50,.578,.572],rail=[.459,.549,.58],upper=[.55,.57,.577],inner=[.455,.57,.59],roof=[.71,.737,.74],deck=[.74,.62,.48],foot=[.36,.34,.31]
// 壁の三角形は必ず四角の半分。横は区間の端から、縦は四角の下端からの割合で測る。傾いた床でも目地が区間の縁に沿う。
function bay(P,h){
 const top=Math.max(...P.map(p=>p[1])),low=Math.min(...P.map(p=>p[1])),mid=(top+low)/2
 let far=[P[0],P[1]],D=0
 for(let i=0;i<3;i++){const a=P[i],b=P[(i+1)%3],d=Math.hypot(a[0]-b[0],a[2]-b[2]);if(d>D){D=d;far=[a,b]}}
 const [a,b]=far,flip=(a[0]-X)*(b[2]-Z)-(a[2]-Z)*(b[0]-X)<0,o=flip?b:a,e=flip?a:b,t=[(e[0]-o[0])/D,(e[2]-o[2])/D]
 return {D,uv:P.map(p=>[(p[0]-o[0])*t[0]+(p[2]-o[2])*t[1],p[1]>mid?h:0])}
}
const flat=(P,a)=>P.map(p=>{const x=p[0]-X,z=p[2]-Z,r=Math.hypot(x,z);return [((Math.atan2(z,x)+2*Math.PI)%(2*Math.PI))*11,r]}).map((q,i,A)=>q[0]-A[0][0]>30?[q[0]-22*Math.PI,q[1]]:A[0][0]-q[0]>30?[q[0]+22*Math.PI,q[1]]:q)
export function czechPick(near){return ({P,n,c,area,venue})=>{
 if(venue!==75&&near!=='回廊')return null
 const x=c[0]-X,z=c[2]-Z,r=Math.hypot(x,z),out=(n[0]*x+n[2]*z)/r,ys=P.map(p=>p[1]),h=Math.max(...ys)-Math.min(...ys)
 if(n[1]>.6)return c[1]>14.5&&area>.05?{kind:skin.seam,color:roof,a:1.65,uv:flat(P)}:!near&&c[1]>10?{kind:skin.wood,color:deck,a:.14,uv:P.map(p=>[p[2],p[0]])}:null
 if(Math.abs(n[1])>.4||area<.02)return null
 if(near==='roof'){if(c[1]>10.8&&c[1]<15.2&&Math.abs(h-1.7)<.12&&area>1.5){const q=bay(P,1.7);return {kind:skin.panel,color:rail,a:q.D,b:1.7,c:.05,uv:q.uv}};return c[1]>15&&h<1.3?{kind:skin.paint,color:roof}:null} // 手すりの硝子（表と裏）
 if(near!=='回廊'&&Math.max(...ys)<3.6){ // 足元の引っ込んだ壁。細い柱（白）と階段の縁は触らない
  if(Math.min(...ys)<.8||Math.max(...ys)<2.7||area<.4)return null
  const q=bay(P,h);return {kind:skin.panel,color:foot,a:Math.max(.4,q.D),b:h+9,c:.02,uv:q.uv.map(([u,v])=>[u,v+1])}
 }
 if(out>.15){
  if(h>3.6||(Math.max(...ys)+Math.min(...ys))/2>13.3&&!(h>1.6&&h<1.8)){if(near)return null;const q=bay(P,h);return {kind:skin.panel,color:upper,a:Math.max(.4,q.D/2),b:h+9,c:.02,uv:q.uv.map(([u,v])=>[u,v+1])}}
  if(h>2.4){const q=bay(P,3);if(q.D<.3)return {kind:skin.paint,color:[.07,.08,.085]};return {kind:skin.panel,color:pane,a:q.D/(q.D>1.6?2:1),b:3,c:.05,uv:q.uv}}
  if(h>1.2&&area>.5){const q=bay(P,1.5);return {kind:skin.panel,color:rail,a:q.D/(q.D>1.6?1:1),b:1.5,c:.05,uv:q.uv}}
  return {kind:skin.paint,color:rail}
 }
 if(c[1]>10){const q=bay(P,h);return {kind:skin.panel,color:inner,a:Math.max(.4,q.D),b:h+9,c:.02,uv:q.uv.map(([u,v])=>[u,v+1])}}
 return null
}}
export function czechRest(groups,light){
 const g=groups['60'];if(!g)return
 for(const m of g.lo||[])if(m.userData.label==='2-sky-0')reskin(m,light,'U06 チェコ館の遠景',czechPick(''))
}
export function czechRestNear(meshes,light){
 for(const m of meshes){
  if(m.userData.label==='3-60-1')reskin(m,light,'U06 チェコ館の屋上',czechPick('roof'))
  m.traverse?.(o=>{if(o.name==='P38 外周の裏面')reskin(o,light,'U06 チェコ館の回廊',czechPick('回廊'))})
 }
}
