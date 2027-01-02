// 芝の広場（西ゲート）の青と白の滑り台と、大屋根リング2番柱の脇の灰色の設備箱。
// 滑り台: 協会の360度実写 962-2・3 の画素から、立ち位置(-376.8,-211.3)、目の高さ1.55mで逆算。2枚の写真で帯の境の向きが0.2度以内で一致した。
//   帯は6本とも、広場側の一点 O を中心に7.6度ずつ開く扇の形。裏側の輪郭と紺の帯の抜ける向きは空中写真。
//   裏側の段は、元の点群の集計（56cmごとに約41cm下がる）を扇に沿わせた推定。写真には写らない。
// 設備箱: 580-1。位置は足元の画素から。赤い文字は判読できないので作らない。
import {workbench} from './facility-kit.js'
const O=[-378.889,-212.654],R0=3.987,rad=Math.PI/180
const cut=[-174.8,-167.4,-159.8,-152.1,-144.3,-136.9,-129.1]
const snow=0xe6eff3,ice=0xc2e3f4,blue=0x8ad3f5,band=0x36568c,seam=0x72777c
// 天端の高さ、裏の端までの半径、色
const lanes=[[1.30,8.5,ice],[1.66,9.7,ice],[2.036,10.3,blue],[2.036,10.8,ice],[2.036,10.9,band],[2.036,10.6,ice]]
// 滑る面の断面: 足元からの奥行き、高さ。点群の断面のうち、足元の平らな所を除いた分。
const slope=[[0,.27],[.05,.29],[.16,.328],[.33,.39],[.51,.482],[.70,.612],[.91,.799],[1.33,1.277],[1.71,1.779],[1.84,1.893],[1.95,1.977],[2.05,2.036]]
// 右の端だけは扇より11cm内へ寄る（962-3で側面がほとんど見えない）。
const at=(deg,r)=>{const q=(deg-(deg===cut[6]?Math.min(1,Math.max(0,(r-R0)/2.05))*.11/r/rad:0))*rad;return [O[0]+r*Math.cos(q),O[1]+r*Math.sin(q)]}
export const slopeAt=h=>{for(let i=1;i<slope.length;i++)if(slope[i][1]>=h){const [a,b]=slope[i-1],[c,d]=slope[i];return a+(c-a)*(h-b)/(d-b)}return slope.at(-1)[0]}
// 右の四段は芝側の面がほぼ平行で、X方向へ約0.65mずつ奥まる。左は二段。
export const sideSteps=[
 ...[[-382.55,-219.28,10.6],[-383.2,-219.5,10.1],[-383.85,-219.62,9.6],[-384.45,-219.6,9.1]].map(([x,z,back],i)=>{
  const r=(x-O[0])/Math.cos(cut[6]*rad),far=at(cut[6],back),n=.16
  return {h:.409*(i+1),p:[at(cut[6],r),[x,z],[x-n,z-n*1.1],[Math.min(x-1.1,far[0]+.55),Math.max(-221,z-1.15+.18*i)],far]}
 }),
 {h:.409,p:[[-384.53,-213.17],[-385,-212.58],[-387.35,-212.75],at(cut[0],8.45)]},
 {h:.818,p:[[-385.3,-213.24],[-385.55,-212.98],[-387.3,-213.08],at(cut[0],8.4)]}
]
export function lawnSlide(w){
 // 向きを外側（ox,oy,oz）にそろえて四角を張る。
 const quad=(a,b,c,d,o,color)=>{
  const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  w.surface([a,b,c,d],n[0]*o[0]+n[1]*o[1]+n[2]*o[2]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2],color)
 }
 const p3=(deg,r,y)=>{const [x,z]=at(deg,r);return [x,y,z]}
 lanes.forEach(([H,end,color],i)=>{
  const a=cut[i],b=cut[i+1],m=(a+b)/2,out=[Math.cos(m*rad),0,Math.sin(m*rad)],top=slopeAt(H)
  const face=[...slope.filter(q=>q[0]<top-.02),[top,H]].map(([u,h])=>[R0+u,h])
  // 足元の立ち上がり
  quad(p3(a,R0,0),p3(b,R0,0),p3(b,R0,.27),p3(a,R0,.27),out.map(v=>-v),color)
  // 滑る面は曲面なので頂点を共有する。
  const P=[],F=[];for(const [r,h]of face)P.push(p3(a,r,h),p3(b,r,h))
  for(let k=1;k<face.length;k++){const t=2*k;F.push(t-2,t-1,t,t-1,t+1,t)}
  {const [q,s,t]=[P[0],P[1],P[2]],ny=(s[2]-q[2])*(t[0]-q[0])-(s[0]-q[0])*(t[2]-q[2]);if(ny<0)for(let k=0;k<F.length;k+=3)[F[k+1],F[k+2]]=[F[k+2],F[k+1]]}
  w.surface(P,F,color)
  // 天端と裏の段
  const n=Math.round(H/.409)-1,line=[...face];let r=end-.56*n,h=H
  line.push([r,H]);quad(p3(a,R0+top,H),p3(b,R0+top,H),p3(b,r,H),p3(a,r,H),[0,1,0],color)
  for(let k=n;k>=0;k--){
   const y=.409*k;quad(p3(a,r,y),p3(b,r,y),p3(b,r,h),p3(a,r,h),out,color);line.push([r,y])
   if(k){quad(p3(a,r,y),p3(b,r,y),p3(b,r+.56,y),p3(a,r+.56,y),[0,1,0],color);r+=.56;line.push([r,y])}
   h=y
  }
  // 隣の低い帯や段の上に見える側面
  for(const [deg,s]of [[a,1],[b,-1]]){
   const o=[s*Math.sin(deg*rad),0,-s*Math.cos(deg*rad)],tint=color===band?band:i===2&&s>0?blue:color
   for(let k=1;k<line.length;k++){const [r1,y1]=line[k-1],[r2,y2]=line[k];if(r2-r1>1e-4)quad(p3(deg,r1,0),p3(deg,r2,0),p3(deg,r2,y2),p3(deg,r1,y1),o,tint)}
  }
  // 帯の境の目地と、高さ1.18mと0.83mの横の目地
  const on=(deg,u,h,d)=>{const A=p3(a,R0+u-d*.75,0),B=p3(b,R0+u-d*.75,0),q=(deg-a)/(b-a);return [A[0]+(B[0]-A[0])*q,h+d*.66,A[2]+(B[2]-A[2])*q]},mark=(d0,d1,h0,h1,d,c)=>quad(on(d0,slopeAt(h0),h0,d),on(d1,slopeAt(h0),h0,d),on(d1,slopeAt(h1),h1,d),on(d0,slopeAt(h1),h1,d),[-out[0],1,-out[2]],c)
  if(i>1)for(const h of [.83,1.18])mark(a,b,h,h+.009,.006,seam)
  if(i)for(let k=1;k<face.length;k++){const [r1,y1]=face[k-1],[r2,y2]=face[k];if(y2<=lanes[i-1][0])mark(a-.07,a+.07,y1,y2,.005,seam)}
  // 4本目の白い補修の跡
  if(i===3)for(const [y1,y2]of [[.85,1.0],[1.0,1.17],[1.195,1.277],[1.277,1.33]])mark(a+.1,a+5.6,y1,y2,.004,snow)
  w.collide(at(m,R0+.42),at(m,end-.42),.84)
 })
 for(const {h,p}of sideSteps){
  w.slab(p,0,h,blue)
  const c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0])
  p.forEach((q,i)=>{const t=p[(i+1)%p.length],k=.1/Math.hypot(c[0]-(q[0]+t[0])/2,c[1]-(q[1]+t[1])/2),f=v=>[v[0]+(c[0]-v[0])*k,v[1]+(c[1]-v[1])*k];w.collide(f(q),f(t),.2);w.collide(c,[q[0]+(c[0]-q[0])*.35,q[1]+(c[1]-q[1])*.35],.4)})
 }
}
// 大屋根リングの2番柱と隣の柱の間の設備箱。前面はリングの内側を向く。幅0.56、奥行き0.31、台を含む高さ1.59m。
const BOX=[-327.48,66.07],TURN=Math.atan2(BOX[1],BOX[0]) // 局所のxが外向き、zが柱の列の向き
const local=(u,v)=>[BOX[0]+u*Math.cos(TURN)-v*Math.sin(TURN),BOX[1]+u*Math.sin(TURN)+v*Math.cos(TURN)]
export const ringBoxBlocks=[{points:[[-.24,-.39],[.24,-.39],[.24,.39],[-.24,.39]].map(q=>local(...q)),h:1.59}]
export function ringBox(scene,light,ground){
 const w=workbench(scene,light,'リング2番柱の脇の設備箱',...BOX,3,ground),y0=ground(...BOX)
 const box=(u,y,v,a,h,b,c,k)=>{const [x,z]=local(u,v);w.box(x,y0+y,z,a,h,b,TURN,c,k)},pt=(u,y,v)=>{const [x,z]=local(u,v);return [x,y0+y,z]}
 const body=0x72777c,dark=0x45484b
 box(0,.045,0,.48,.11,.78,0xb9bdba)
 box(0,.825,0,.31,1.45,.56,body);box(0,1.565,0,.34,.03,.59,body)
 // 前面: 上の表示灯の蓋と下の扉の境、扉の縁、取っ手、下の通気の切れ込み
 box(-.1565,1.25,0,.006,.012,.53,dark)
 for(const s of [-1,1])box(-.1565,.83,s*.265,.006,1.36,.008,dark)
 box(-.1565,.16,0,.006,.010,.53,dark);box(-.162,.80,.24,.016,.10,.022,dark)
 for(const s of [-.14,.14])for(let j=0;j<3;j++)box(-.1565,.24+.02*j,s,.006,.007,.075,dark)
 w.pipe(pt(-.154,1.38,0),pt(-.182,1.38,0),.052,0xc3202a,'普通',24);w.pipe(pt(-.154,1.38,0),pt(-.166,1.38,0),.062,dark,'普通',24)
 // 左の側面から出て床へ下りる管。
 const v=-.28,e=-.41
 w.pipe(pt(.02,.80,v),pt(.02,.80,e),.03,0xc4c9ce,'鋼板',14);w.pipe(pt(.02,.83,e),pt(.02,.0,e),.03,0xc4c9ce,'鋼板',14)
 for(const y of [.76,.40,.08])w.pipe(pt(.02,y-.03,e),pt(.02,y+.03,e),.037,0xc4c9ce,'鋼板',14)
 const g=w.end().group
 return {update(p){g.visible=Math.hypot(p.x-BOX[0],p.z-BOX[1],p.y)<130}}
}
