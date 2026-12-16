// 転送元を共有しない固定配列だけを対象に、対応環境ではGCを待たずに領域を返す。
function discard(array){
  const buffer=array.buffer
  if(array.byteLength!==buffer.byteLength)return
  try{buffer.transfer?.(0)}catch{/* 移譲できない環境では参照解除に任せる */}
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
    if(mesh.name!=='静けさの森・築山と歩道')continue
    const g=mesh.geometry
    if(!g.boundingSphere||!g.attributes.bankInk||!g.attributes.bedCover)continue
    if(!g.boundingBox)g.computeBoundingBox()
    for(const a of [g.index,...Object.values(g.attributes)])a.onUpload(releaseArray)
  }
}

// 常設の木組みだけ。歩行用の高さ表は別配列。可動部の101、昇降設備、近景は対象外。
// Three.js r180 はバッファ作成時に型と長さを保持。喪失時はアプリ全体を再読込。
function releaseArray(){discard(this.array);this.array=null}
export function releaseRing(ring){
  for(const m of ring){
    if(m.userData.group!==100||m.userData.label!=='ring')continue
    const g=m.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    for(const a of [g.attributes.position,g.attributes.uv,g.index])a.onUpload(releaseArray)
  }
}
