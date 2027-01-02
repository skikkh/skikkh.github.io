// 東ゲート広場の案内所（0-2）を離れて見る形の、窓と入口。元は窓の無い黒い筒だけだった。
// 割り付け（入口3つの向き、その間の窓9・12・18枚、桟と枠の高さ）は、近い形の service-info-east.js と同じ値。
export const O=[499.9103,-85.6456],DOORS=[213,123.25,8.5]
export const RUNS=[[225.225,200.775,0],[200.775,135.475,9],[135.475,111.025,0],[111.025,20.725,12],[20.725,-3.725,0],[356.275,225.225,18]]
// 元の筒の面は半径9.35mまである。その外に置く。
export const R=9.40
const rad=Math.PI/180
/** put(四隅, 色)。四隅は外から見て左回り。 */
// 色は、同じ位置から撮った近い形の昼の画に、明るさを合わせた値。
export const TONE={glass:[.30,.33,.35],low:[.24,.26,.28],sash:[.11,.112,.12],frame:[.14,.14,.15],back:[.26,.27,.28]}
export function infoFar(put,{glass,low,sash,frame,back}=TONE){
 const q=(a,r,y)=>[O[0]+r*Math.cos(a*rad),y,O[1]+r*Math.sin(a*rad)]
 // 角度の大きい側が、外から見て左。
 const face=(a,b,r,y0,y1,k)=>put([q(a,r,y0),q(b,r,y0),q(b,r,y1),q(a,r,y1)],k)
 for(const [a,e,n] of RUNS){
  const door=!n,m=n||4,w=(a-e)/m,sill=door?3.2:.08
  for(let i=0;i<m;i++){const u=a-w*i,v=u-w;face(u,v,R+.012,-.01,sill,sash);face(u,v,R+.012,4.06,4.35,sash);face(u,v,R,sill,door?4.06:1.3,door?glass:low);if(!door)face(u,v,R,1.3,4.06,glass)}
  for(let i=0;i<=m;i++){const c=a-w*i,s=.035/R/rad;face(c+s,c-s,R+.03,sill,4.06,sash)}
 }
 // 入口の枠。手前へ広がる黒い額縁と、奥のガラスの引戸。
 const F=[1.895,3.113,10.06],Q=[1.47,2.674,9.516],Z=R+.02
 for(const a of DOORS){
  const n=[Math.cos(a*rad),Math.sin(a*rad)],X=(t,y,r)=>[O[0]+n[0]*r+n[1]*t,y,O[1]+n[1]*r-n[0]*t]
  const b=(l,r,y0,y1,d,k)=>put([X(l,y0,d),X(r,y0,d),X(r,y1,d),X(l,y1,d)],k)
  put([X(-F[0],0,8.9),X(-F[0],0,F[2]),X(-F[0],F[1],F[2]),X(-F[0],F[1],8.9)],frame)
  put([X(F[0],0,F[2]),X(F[0],0,8.9),X(F[0],F[1],8.9),X(F[0],F[1],F[2])],frame)
  put([X(-F[0],F[1],F[2]),X(F[0],F[1],F[2]),X(F[0],F[1],8.9),X(-F[0],F[1],8.9)],frame)
  put([X(-F[0],0,F[2]),X(-Q[0],0,Q[2]),X(-Q[0],Q[1],Q[2]),X(-F[0],F[1],F[2])],frame)
  put([X(Q[0],0,Q[2]),X(F[0],0,F[2]),X(F[0],F[1],F[2]),X(Q[0],Q[1],Q[2])],frame)
  put([X(-Q[0],Q[1],Q[2]),X(Q[0],Q[1],Q[2]),X(F[0],F[1],F[2]),X(-F[0],F[1],F[2])],frame)
  b(-Q[0],Q[0],2.165,Q[1],Z,sash);b(-Q[0],Q[0],0,2.165,Z,back)
  for(const t of [-1.45,-.675,.425,1.45])b(t-.03,t+.03,0,2.165,Z+.02,sash)
 }
}
