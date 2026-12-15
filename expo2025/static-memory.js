// 読み出し先がシェーダーのみの固定照明データ。描画中に更新する形状・地図用配列には使わない。
// GPUメモリの確保と転送が終わったテクスチャのCPU側だけを解放。コンテキスト喪失時は再読込。
export function uploadLighting(renderer,...textures){
  for(const t of textures){
    t.onUpdate=texture=>{
      texture.onUpdate=null
      texture.image.data=null
    }
    renderer.initTexture(t)
  }
}
