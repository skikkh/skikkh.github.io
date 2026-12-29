import * as T from './lib/three.module.min.js'
// 区画と一緒に作り直す子部材だけを記録する。庭や表示板などの共用物には付けない。
const children=new WeakMap()
export function attachDetail(parent,part){
  let list=children.get(parent)
  if(!list)children.set(parent,list=[])
  list.push(part)
  parent.add(part)
}
// 付け直す外装と、今回だけ借りた壁材の参照を分ける。
// 未取付のまま移動が取り消された場合にも、親を捨てる時にまとめて外す。
const reusable=new WeakMap()
export function mountFacade(parent,root,rest,inset){
  let parts=reusable.get(parent)
  if(!parts)reusable.set(parent,parts=[])
  parts.push({root,rest,inset,material:parent.material})
  parent.add(root)
}
function unmountFacades(parent){
  const parts=reusable.get(parent)
  if(!parts)return
  reusable.delete(parent)
  for(const {root,rest,inset,material} of parts){
    // 中断した旧世代の後始末で、既に次の親へ移った外装を外さない。
    if(root.parent!==parent)continue
    parent.remove(root)
    if(rest&&rest.material===material)rest.material=null
    if(inset&&inset.material===material)inset.material=null
  }
}
export function releaseChildren(parent,renderer){
  unmountFacades(parent)
  const list=children.get(parent)
  if(!list)return
  children.delete(parent)
  renderer?.releaseDetails?.(list)
  for(const child of list){
    child.removeFromParent()
    child.geometry.dispose()
    child.material.dispose()
    // 配置と配色のバッファは、形状と材質を破棄しても返らない。
    if(child.isInstancedMesh)child.dispose()
  }
}

// 区画を読み込み始めた時点の通し番号。これ以後に作られた物だけを、その訪問の持ち物とみなす。
// 一度だけ作って訪問のたびに付け直す窓枠などの部品と、起動時からの物は番号が古いので対象から外れる。
const visits=new WeakMap()
export function visitStart(){
  return {object:new T.Object3D().id,geometry:new T.BufferGeometry().id,material:new T.Material().id,texture:new T.Texture().id}
}
export function recordVisit(meshes,start){visits.set(meshes,start)}

// 破棄しても、もう一度表示されれば描画器が手元の元データから送り直せる物だけを扱う。
// 転送後に縮めた印刷面、閉じた画像、手放した配列、描画先、動画は、作った側の後始末に任せる。
function redrawable(t){
  if(t.isRenderTargetTexture||t.isVideoTexture||t.isDepthTexture||t.isCubeTexture||t.isFramebufferTexture)return false
  const image=t.image
  if(!image||Array.isArray(image))return false
  if('data' in image)return !!image.data
  return (image.naturalWidth??image.width)>1
}
const filled=a=>!a||!!(a.data||a).array
function complete(g){
  if(!filled(g.index))return false
  for(const key in g.attributes)if(!filled(g.attributes[key]))return false
  return true
}

// 部品へ直接 add した子孫、配置の行列、材質が持つ画像は、区画の従来の後始末では返らない。
// 特に形状は描画器の頂点設定の表から参照され続けるので、破棄を呼ばない限りGCでも戻らず、訪れるたびに積もる。
// 後始末の前に木を調べて破棄の通知を見張り、済んでも残った持ち物だけを1回ずつ返す。
export function watchVisit(meshes,renderer,common,managed){
  const start=visits.get(meshes)
  if(!start)return ()=>{}
  const open=new Set(),parts=[]
  function closed(e){
    e.target.removeEventListener('dispose',closed)
    open.delete(e.target)
  }
  function take(item,from){
    if(!item||item.id<from||open.has(item))return
    open.add(item)
    item.addEventListener('dispose',closed)
  }
  const picture=t=>{if(t?.isTexture&&!managed.has(t)&&redrawable(t))take(t,start.texture)}
  const seen=new Set()
  function surface(m){
    if(!m||seen.has(m)||m.id<start.material)return
    seen.add(m);take(m,start.material)
    for(const key in m)picture(m[key])
    for(const key in m.uniforms){
      const uniform=m.uniforms[key]
      // 全体の照明が持つ画像は、どの区画の物でもない。
      if(common?.has(uniform))continue
      const value=uniform?.value
      if(Array.isArray(value))value.forEach(picture)
      else picture(value)
    }
  }
  for(const mesh of meshes)mesh.traverse(o=>{
    const own=o.geometry?.id>=start.geometry&&complete(o.geometry)
    if(own)take(o.geometry,start.geometry)
    const placed=o.isInstancedMesh&&o.id>=start.object&&filled(o.instanceMatrix)&&filled(o.instanceColor)
    if(placed)take(o,start.object)
    if(own||placed)parts.push(o)
    if(Array.isArray(o.material))o.material.forEach(surface)
    else surface(o.material)
    surface(o.customDepthMaterial);surface(o.customDistanceMaterial)
  })
  return ()=>{
    if(parts.length)renderer?.releaseDetails?.(parts)
    for(const item of [...open])if(open.has(item))item.dispose()
  }
}
