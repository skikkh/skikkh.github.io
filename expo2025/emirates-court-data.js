// P18 前庭の柱心。会場座標、点群10cm格子の近似。
export const emiratesCourtRows=[
 [[273.19,109.12],[274.13,107.29],[275.02,105.40],[275.92,103.58],[276.81,101.77],[277.73,99.94]],
 [[275.74,110.25],[276.62,108.46],[277.48,106.69],[278.42,104.82],[279.27,103.08],[280.20,101.22]],
 [[278.24,111.48],[279.14,109.67],[280.04,107.88],[280.95,106.06],[281.83,104.25],[282.71,102.42]]
]

// 内側の列で会期4K 10秒に横木が写る区間。[列,始まりの柱]。
export const courtRails=[[0,0],[0,1],[1,0],[1,2]]

export function emiratesCourtBlocked(x,z){
 if(x<272.8||x>283.1||z<99.5||z>120)return false
 // 館名板の格子候補。点群から求めた位置と試案の厚さに基づく。
 const dx=x-277.7862,dz=z-117.13753
 const u=.41544723*dx-.90961728*dz,n=.90961728*dx+.41544723*dz
 if(Math.abs(u)<2.36&&Math.abs(n)<.20)return true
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
