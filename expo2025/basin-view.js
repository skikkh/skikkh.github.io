// 水中灯・水煙などを含む layer の元の表示条件を変えず、水盤の反射先だけを判定。
// 位置は basins.js のワールド座標。頂点シェーダで変位しない水盤専用。
export function basinView(water,frustum){
  for(const mesh of water.children){
    if(!mesh.visible)continue
    const {index,attributes:{position}}=mesh.geometry
    if(!index||position.itemSize!==3||!position.isBufferAttribute)return true
    const xyz=position.array,ids=index.array
    for(let i=0;i<ids.length;i+=3){
      const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3
      let outside=false
      for(const plane of frustum.planes){
        const {x,y,z}=plane.normal,d=-plane.constant-.05
        if(x*xyz[a]+y*xyz[a+1]+z*xyz[a+2]<d&&
           x*xyz[b]+y*xyz[b+1]+z*xyz[b+2]<d&&
           x*xyz[c]+y*xyz[c+1]+z*xyz[c+2]<d){
          outside=true
          break
        }
      }
      if(!outside)return true
    }
  }
  return false
}
