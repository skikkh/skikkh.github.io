// 区画と一緒に作り直す子部材だけを記録する。庭や表示板などの共用物には付けない。
const children=new WeakMap()
export function attachDetail(parent,part){
  let list=children.get(parent)
  if(!list)children.set(parent,list=[])
  list.push(part)
  parent.add(part)
}
export function releaseChildren(parent,renderer){
  const list=children.get(parent)
  if(!list)return
  children.delete(parent)
  renderer?.releaseDetails?.(list)
  for(const child of list){
    child.removeFromParent()
    child.geometry.dispose()
    child.material.dispose()
  }
}
