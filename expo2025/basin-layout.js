// 航空写真を舞台の座標系に戻した格子。長辺は観客席と平行、v 正が大屋根リング側。
// 行内の順番は変換/水上舞台.py の cells と同じ。照明と噴流も同じ添字を参照する。
export const originX=-77.88,originZ=229.48,angle=.284,waterY=-1.15
const ca=Math.cos(angle),sa=Math.sin(angle)
export function floorPlan(u,v){
  return [originX+ca*u-sa*v,originZ+sa*u+ca*v]
}
export const nozzles=[]
for(let k=1;k<=14;k++){
  const count=k===14?1:47-3*k
  const inset=k===1||k===14?0:k===2?1:2
  for(let j=inset;j<count-inset;j++){
    const offset=j-(count-1)*.5
    if((k===8||k===9)&&Math.abs(offset)<3.5)continue
    const u=offset*3-.27,v=-22.1+2.598*k
    const [x,z]=floorPlan(u,v)
    nozzles.push({x,z,u,v,row:k})
  }
}
export const frontBoxes=Array.from({length:16},(_,i)=>[(i-7.5)*13-.25,-25.1])
export const sideScreens=[[-37.5,-4],[37.5,-4]]
