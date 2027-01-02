// パソナ館の裏の四角い棟（41-0の後ろ半分）、その東の銀色の屋根の棟（41-4）、よしもと館の楽屋の棟の屋根（41-2）。
// 協会の360度実写 567-1 と、リング上の26〜28番で、薄い灰茶の壁、南面2階の窓の列2組、1階の大きな開口と戸、灯り、
// 屋上の手すりと銀色の空調機、ダクト、東面の横長の窓を確認。南面の寸法は棟の両端の角に合わせて写真から逆算（誤差0.3m前後）。
// 東面の窓の間隔は斜めの写真からの読みで誤差1m前後。西面は写真に写らず、無地とした。空調機の平面は空中写真から。
import {skin,along} from './ext-b-next-hall.js'
import {clearPlan,deck} from './ext-b-warehouses.js'
const PLAN=[[-417.66,-84.36],[-383.14,-74.07],[-376,-98],[-412.73,-100.9]],H=11.27
const WALL=[.56,.565,.575],SEAM=[.43,.435,.445],CAP=[.66,.675,.69],GLASS=[.09,.115,.14],FRAME=[.312,.315,.314],SILVER=[.649,.66,.65],EDGE=[.442,.45,.441],DARK=[.116,.117,.119],SOFFIT=[.38,.385,.39],FLOOR=[.36,.363,.366]
const ANNEX=[[-366.77,-79.77],[-362.05,-95.68],[-369.74,-97.96],[-374.47,-82.06]]
export const DRESS=[[-376.59,-71.36],[-374.92,-76.98],[-358.61,-72.15],[-360.28,-66.52]]
export function pasonaRear(meshes,light,scene){
 const name='パソナ館の裏の棟',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name===name))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,S=skin(41)
 const [A,E,O]=along(PLAN[0],PLAN[1])
 // 棟の壁、屋上、屋上の箱だけを外す。丸い幕の面は向きがそろわないので残る。
 const square=t=>{
  const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-9)return false
  return Math.max(Math.abs(n[1]),Math.abs(n[0]*E[0]+n[2]*E[1]),Math.abs(n[0]*O[0]+n[2]*O[1]))/l>.985
 }
 clearPlan(meshes,PLAN,15.2,square)
 // 屋上の南寄りに残る、向きのそろわない古い箱も外す。幕の裾は南面から12mより奥なので触れない。
 {const g=(s,d)=>[A[0]+E[0]*s-O[0]*d,A[1]+E[1]*s-O[1]*d];clearPlan(meshes,[g(-.2,-.2),g(36.3,-.2),g(36.3,10.8),g(-.2,10.8)],15.6,t=>Math.min(t[0][1],t[1][1],t[2][1])>10.6)}
 const flat=(p,y)=>[p[0],y,p[1]]
 S.quad([.38,.39,.393],...[0,1,2,3].map(i=>flat(PLAN[i],H-.45)))
 for(let i=0;i<4;i++){
  const [p,e,o,l]=along(PLAN[i],PLAN[(i+1)%4]),b=(c,...k)=>S.box(c,p,e,o,...k)
  if(i!==2){
   // 南面だけ、奥へ下がった大きな開口を空ける。
   const cut=i?null:[l-24.5,l-16.3],spans=cut?[[-.01,cut[0]],[cut[1],l+.01]]:[[-.01,l+.01]]
   if(cut)b(WALL,...cut,5.1,H-.05,-.16,.012)
   for(const [s,t]of spans){b(WALL,s,t,-.03,H-.05,-.16,.012);b(DARK,s,t,-.03,.14,0,.03);b(SEAM,s,t,3.712,3.728,.012,.017)}
   b(SEAM,0,l,7.412,7.428,.012,.017)
   const n=Math.round(l/3);for(let k=1;k<n;k++){const s=l*k/n;b(SEAM,s-.007,s+.007,cut&&s>cut[0]&&s<cut[1]?5.25:.14,H-.1,.012,.017)}
  }
  b(CAP,-.05,l+.05,H-.07,H+.02,-.24,.05)
  // 屋上の手すり
  if(i!==2){for(const y of [H+.32,H+.7])b(EDGE,.5,l-.5,y-.02,y+.02,-.62,-.58);for(let s=.5;s<l;s+=1.8)b(EDGE,s-.02,s+.02,H-.45,H+.7,-.62,-.58)}
 }
 {
  // 南面。uは東の角からの距離。
  const [p,e,o,l]=along(PLAN[0],PLAN[1]),b=(c,u0,u1,...k)=>S.box(c,p,e,o,l-u1,l-u0,...k)
  const row=(u0,u1,y0,y1,n)=>{
   b(FRAME,u0-.05,u1+.05,y0-.05,y1+.05,.01,.03);b(CAP,u0-.08,u1+.08,y0-.09,y0-.05,.01,.09)
   const w=(u1-u0)/n;for(let k=0;k<n;k++){b(GLASS,u0+k*w+.05,u0+(k+1)*w-.05,y0,y1,.03,.034);b(WALL,u0+k*w-.03,u0+k*w+.03,y0,y1,.03,.05)}
  }
  row(1.2,7.95,7.5,9.2,6);row(15.8,32.7,7.5,9.2,14);row(31,32.4,2.0,3.6,1)
  // 大きな開口。高精細の567-1では黒い扉ではなく、壁と同じ明るい灰色の板が奥にある凹み。奥行き3mは推定。
  const deep=-3;b(WALL,16.2,24.6,-.03,5.2,deep-.1,deep);b(WALL,16.2,16.3,-.03,5.2,deep,-.1);b(WALL,24.5,24.6,-.03,5.2,deep,-.1);b(SOFFIT,16.2,24.6,5.1,5.2,deep,-.1);b(FLOOR,16.2,24.6,-.03,.03,deep,.01)
  for(let k=1;k<9;k++)b(SEAM,16.3+k*8.2/9-.008,16.3+k*8.2/9+.008,.03,5.1,deep,deep+.006);b(DARK,16.3,24.5,.03,.16,deep,deep+.02)
  b(EDGE,16.15,16.3,-.03,5.25,.01,.07);b(EDGE,24.5,24.65,-.03,5.25,.01,.07);b(EDGE,16.15,24.65,5.1,5.25,.01,.07)
  // 白い戸の列
  b(FRAME,1.0,9.6,.05,3.7,.012,.03);for(let k=0;k<5;k++)b(CAP,1.06+k*1.71,1.06+k*1.71+1.63,.1,3.62,.03,.05)
  for(let k=0;k<5;k++)b(DARK,2.45+k*1.71,2.5+k*1.71,1.0,1.2,.05,.09)
  for(const u of [2.8,6.4,15.1,19.6,24.1,28.6,33.1]){b(DARK,u-.05,u+.05,10.0,10.12,0,.32);b([.8,.82,.84],u-.13,u+.13,9.93,10.03,.25,.5)}
 }
 {
  // 東面。横長の窓が3つ。
  const [p,e,o]=along(PLAN[1],PLAN[2]),b=(c,...k)=>S.box(c,p,e,o,...k)
  for(const s of [4.8,14.2]){b(FRAME,s-.05,s+4.85,6.95,7.95,.01,.03);for(let k=0;k<3;k++)b(GLASS,s+k*1.6+.04,s+k*1.6+1.56,7,7.9,.03,.034)}
 }
 // 屋上の機械。sは西の角から、dは南面から奥へ。
 const b=(c,s0,s1,y0,y1,d0,d1)=>S.box(c,A,E,O,s0,s1,y0,y1,-d1,-d0),R=H-.45
 const unit=(s0,s1,d0,d1,y0,y1,n)=>{
  for(let s=s0+.3;s<s1;s+=2.2)b(DARK,s-.07,s+.07,R,y0,d0+.1,d1-.1);b(EDGE,s0-.1,s1+.1,y0-.14,y0,d0-.1,d1+.1)
  b(SILVER,s0,s1,y0,y1,d0,d1);b(CAP,s0-.05,s1+.05,y1,y1+.06,d0-.05,d1+.05)
  for(let k=1;k<n;k++){const s=s0+(s1-s0)*k/n;b(EDGE,s-.012,s+.012,y0+.05,y1-.03,d0-.012,d1+.012)}
  for(const [i,j]of [[0,0],[1,0],[0,1],[1,1]])b(DARK,s0+.5+i*.45,s0+.72+i*.45,y0+.55+j*.8,y0+.95+j*.8,d0-.02,d0)
 }
 unit(8.7,18.7,3.4,7.2,R+.7,R+3.15,6);unit(19.4,23.6,2.2,7.2,R+.7,R+2.6,3);unit(31.4,35.2,2.4,8.2,R+.7,R+3.1,3)
 // 角形のダクトと継手
 for(const [s,d0,d1,y]of [[25,3,12,R+.9],[28,3,12,R+.9]]){b(SILVER,s-.55,s+.55,y,y+1.1,d0,d1);for(let d=d0;d<=d1;d+=1.5)b(EDGE,s-.59,s+.59,y-.04,y+1.14,d-.025,d+.025)}
 b(SILVER,23.6,31.4,R+1.0,R+1.9,5,6.1);for(let s=24.4;s<31.4;s+=1.5)b(EDGE,s-.025,s+.025,R+.96,R+1.94,4.96,6.14)
 // 縦長の室外機3台
 for(let k=0;k<3;k++){const s=2.4+k*1.7;b(EDGE,s-.05,s+1.25,R,R+.15,5.2,7.3);b([.70,.715,.71],s,s+1.2,R+.15,R+2.35,5.25,7.25);b(DARK,s+.12,s+1.08,R+.4,R+1.7,5.235,5.25)}
 {
  // 東隣の棟。外壁は縦に継ぐ銀色の板、屋根は折板。
  clearPlan(meshes,ANNEX,11.4)
  for(let i=0;i<4;i++){
   const [p,e,o,l]=along(ANNEX[i],ANNEX[(i+1)%4]),q=(c,...k)=>S.box(c,p,e,o,...k),n=Math.round(l/.9)
   q([.62,.63,.625],-.01,l+.01,-.03,10.4,-.05,.012);q(DARK,-.01,l+.01,-.03,.14,0,.03);q(EDGE,-.15,l+.15,10.25,10.45,-.04,.16)
   for(let k=1;k<n;k++)q(EDGE,l*k/n-.011,l*k/n+.011,.14,10.25,.012,.03)
  }
  deck(S,ANNEX,10.42,[.69,.7,.692])
 }
 clearPlan(meshes,DRESS,5.95,t=>Math.min(t[0][1],t[1][1],t[2][1])>5.2);deck(S,DRESS,5.72,[.583,.59,.586],.1)
 const m=S.mesh(light.material(10,null,[1,1,1],true,false,41),name,id)
 meshes.push(m);if(scene)scene.add(m)
}
