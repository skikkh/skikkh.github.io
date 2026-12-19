// 転送元を共有しない固定配列だけを対象に、対応環境ではGCを待たずに領域を返す。
export function discardBuffer(buffer){
  try{buffer.transfer?.(0)}catch{/* 移譲できない環境では参照解除に任せる */}
}
function discard(array){
  if(array.byteLength===array.buffer.byteLength)discardBuffer(array.buffer)
}

// 読み出し先がシェーダーのみの固定照明データ。描画中に更新する形状・地図用配列には使わない。
// GPUメモリの確保と転送が終わったテクスチャのCPU側だけを解放。コンテキスト喪失時は再読込。
export function uploadLighting(renderer,...textures){
  for(const t of textures){
    t.onUpdate=texture=>{
      texture.onUpdate=null
      discard(texture.image.data)
      texture.image.data=null
    }
    renderer.initTexture(t)
  }
}

// 静けさの森の地形は植栽の被覆を加え終えてから対象にする。
// 歩行・植栽判定は relief の高さ表と区分図を参照する。どちらにも触れない。
export function releaseForest(scene){
  for(const mesh of scene.children){
    const g=mesh.geometry
    // 固定の植樹床と外壁。動く草木や外壁の映像用テクスチャは別の資源。
    if(mesh.name==='植樹床・舗装からの比高'||(mesh.name==='P35　トルクメニスタン館'&&g?.attributes.finish)){
      if(!g.boundingSphere)g.computeBoundingSphere()
      if(g.index)g.index.onUpload(releaseArray)
      for(const a of Object.values(g.attributes))a.onUpload(releaseArray)
      continue
    }
    if(mesh.name!=='静けさの森・築山と歩道')continue
    if(!g.boundingSphere||!g.attributes.bankInk||!g.attributes.bedCover)continue
    if(!g.boundingBox)g.computeBoundingBox()
    for(const a of [g.index,...Object.values(g.attributes)])a.onUpload(releaseArray)
  }
}

// 終了後も操作や映像のイベントがメッシュを参照する。描画器を破棄した後だけ
// 属性から配列を外す。共有バッファ自体の移譲や材質・テクスチャの一律破棄はしない。
export function releaseStoppedGeometry(scene){
  function drop(a){if(a?.isBufferAttribute)a.array=null}
  scene.traverse(m=>{
    const g=m.geometry
    if(!g)return
    drop(g.index)
    for(const key in g.attributes)drop(g.attributes[key])
    drop(m.instanceMatrix)
    drop(m.instanceColor)
  })
}

// Three.js r180 はバッファ作成時に型と長さを保持。喪失時はアプリ全体を再読込。
// 歩行用の高さ表は別配列。可動部の101、昇降設備、近景は対象外。
function releaseArray(){discard(this.array);this.array=null}
export function releaseRing(ring){
  for(const m of ring){
    const {group,label}=m.userData
    // 固定の防護網、地盤、案内面は組立時の形状補正が完了している。
    if(!(group===100&&label==='ring')&&group!==200&&group!==205&&group!==103)continue
    const g=m.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    for(const a of [g.attributes.position,g.attributes.uv,g.index])a.onUpload(releaseArray)
  }
}

// 以後描き換えない印刷面専用。転送済みの全ミップはGPU側に保ち、作画用領域だけを返す。
// 動画・地図UI・時刻で変わる面には使わない。再作成する表示板は次の入場時に原寸で描き直す。
export function fixedPrint(texture){
  if(innerWidth>=800&&navigator.maxTouchPoints<=1)return
  texture.onUpdate=t=>{
    t.onUpdate=null
    const canvas=t.image
    if(canvas instanceof HTMLCanvasElement)canvas.width=canvas.height=1
  }
}
