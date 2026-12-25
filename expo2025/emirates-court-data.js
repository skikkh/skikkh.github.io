// P18 前庭の柱心。会場座標、点群10cm格子の近似。
export const emiratesCourtRows=[
 [[273.19,109.12],[274.13,107.29],[275.02,105.40],[275.92,103.58],[276.81,101.77],[277.73,99.94]],
 [[275.74,110.25],[276.62,108.46],[277.48,106.69],[278.42,104.82],[279.27,103.08],[280.20,101.22]],
 [[278.24,111.48],[279.14,109.67],[280.04,107.88],[280.95,106.06],[281.83,104.25],[282.71,102.42]]
]

// 内側の列で横木が写る区間。[列,始まりの柱]。会期4K 10秒と、夜景の首4（中央の列の2・4区間目）。
export const courtRails=[[0,0],[0,1],[1,0],[1,1],[1,2],[1,3]]

// 館前の円い腰掛け。協会VR RL-in05 の2方向と夜景の首4から床へ戻した位置（誤差は約0.4m）。
// 館の座標 [奥行きu,横v,半径] の桶を2つつないだ形。
export const emiratesTubs=[
 [[-16.54,-25.70,.35],[-16.22,-25.31,.32]],[[-17.95,-24.62,.45],[-17.62,-24.02,.36]],[[-17.25,-19.98,.42],[-17.30,-19.50,.31]],
 [[-16.60,-41.16,.35],[-16.16,-40.96,.32]],[[-16.52,-39.10,.36],[-16.00,-38.98,.33]],[[-13.94,-41.84,.50],[-13.06,-41.42,.47]],[[-16.08,-36.68,.50],[-15.44,-35.94,.46]]
]
// 中央の列の柱に付く縦長の表示器 [列,柱]。10秒と首4で同じ2本に写る。
export const courtScreens=[[1,2],[1,4]]

export function emiratesCourtBlocked(x,z){
 if(x>260&&x<279&&z>112&&z<136){
  const X=x-269.231127,Z=z-88.590045,u=-.900891*X-.4340454*Z,v=.4340454*X-.900891*Z
  for(const tub of emiratesTubs)for(const [a,b,r]of tub)if(Math.hypot(u-a,v-b)<r+.13)return true
 }
 if(x<272.8||x>283.1||z<99.5||z>120)return false
 // 館名板の格子。中心は点群の東側の端と写真2枚、長さ4.9mと前後二重の厚みは夜景の首4と協会VRから。
 const dx=x-277.68234,dz=z-117.36493
 const u=.41544723*dx-.90961728*dz,n=.90961728*dx+.41544723*dz
 if(Math.abs(u)<2.58&&Math.abs(n)<.30)return true
 for(const row of emiratesCourtRows)for(const p of row){
  if(Math.hypot(x-p[0],z-p[1])<.22)return true
 }
 // 広場側の腰高の横木。両端の入口は空ける。
 const row=emiratesCourtRows[2]
 for(const [a,b]of [...row.slice(1).map((q,i)=>[row[i],q]),...courtRails.map(([j,i])=>[emiratesCourtRows[j][i],emiratesCourtRows[j][i+1]])]){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.17)return true
 }
 return false
}
