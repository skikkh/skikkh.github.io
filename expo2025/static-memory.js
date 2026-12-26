// 転送元を共有しない固定配列だけを対象に、対応環境ではGCを待たずに領域を返す。
export function discardBuffer(buffer){
  try{buffer.transfer?.(0)}catch{/* 移譲できない環境では参照解除に任せる */}
}
function discard(array){
  if(array.byteLength===array.buffer.byteLength)discardBuffer(array.buffer)
}

// リンクの済んだプログラムは、元の本文が無くても描ける。Three.js は本文を持つシェーダーをプログラムと一緒に抱え続け、
// プログラムが数百本になると、1本あたり数万字の写しがブラウザとGPUの両側に残る。破棄の指示の直前に外して空にする。
export function releaseSources(renderer){
  if(!renderer.isWebGLRenderer)return
  const gl=renderer.getContext(),owners=new WeakMap(),{attachShader,deleteShader}=gl
  gl.attachShader=function(program,shader){
    owners.set(shader,program)
    attachShader.call(gl,program,shader)
  }
  gl.deleteShader=function(shader){
    const program=owners.get(shader)
    if(program){
      owners.delete(shader)
      gl.detachShader(program,shader)
      gl.shaderSource(shader,'')
    }
    deleteShader.call(gl,shader)
  }
}

// 読み出し先がシェーダーのみの固定照明データ。描画中に更新する形状・地図用配列には使わない。
// GPUメモリの確保と転送が終わったテクスチャのCPU側だけを解放。コンテキスト喪失時は再読込。
export function uploadLighting(renderer,...textures){
  // 同じ領域に複数の面が載る場合、先に転送した面から他の面の元データを切り離さない。
  const buffers=textures.map(t=>t.image?.data?.buffer)
  for(const t of textures){
    const buffer=t.image?.data?.buffer
    // 複製元と同じ image を参照するものは、片方の data だけを外せない。
    if(buffer&&!t.onUpdate&&!textures.some(other=>other!==t&&other.image===t.image)){
      const single=buffers.indexOf(buffer)===buffers.lastIndexOf(buffer)
      t.onUpdate=texture=>{
        // WebGL は領域を確保しただけでも通知する。元データの転送まで待つ。
        if(texture.source?.dataReady===false)return
        texture.onUpdate=null
        const data=texture.image?.data
        if(!data||data.buffer!==buffer)return
        if(single)discard(data)
        texture.image.data=null
      }
    }
    renderer.initTexture(t)
  }
}

// 近づいたときだけ現れる常駐物は、離れて隠れたあとも形状と配置がGPU側に残る。行き先を変えるたびに積もり、減ることがない。
// 隠れたまま時間の経った物のうち、元の配列を手元に残している物だけ、GPU側の写しを返す。次に映るときは描画器が同じ内容を送り直す。
// 作った側が 'dispose' を後始末の合図に使っていることがあるので、通知は出さない。描画器の受け手だけを直接呼ぶ。
// 水面や噴水のように描く間だけ表示する物があるので、表示の状態だけでなく、最後に描いた時刻 drawnAt も見る。時刻は秒。
export function hiddenGeometry(scene,wait=12){
  const since=new WeakMap(),times=new WeakMap()
  const kept=a=>!a||!!(a.data||a).array&&(a.data?a.data.array.length>=a.data.count*a.data.stride:a.array.length>=a.count*a.itemSize)
  const parts=g=>[g.index,...Object.values(g.attributes)]
  let drop=null,dropPlaced=null
  // 描画器の受け手は全ての形状に共通なので、最も多く登録されている関数で見分ける。
  function common(list){
    const votes=new Map()
    for(const o of list)for(const f of o._listeners?.dispose||[])votes.set(f,(votes.get(f)||0)+1)
    const [best]=[...votes].sort((a,b)=>b[1]-a[1])
    return best?.[1]>=20?best[0]:null
  }
  const held=(o,f)=>f&&o._listeners?.dispose?.includes(f)
  return function(now,far=false){
    // 画面に出ている全メッシュとその全属性の配列を毎回作らず、使用中の資源だけを印す。
    const busy=new Set(),hidden=new Set(),placed=[],all=drop?null:new Set()
    scene.traverseVisible(o=>{
      const g=o.geometry
      if(!g)return
      if(o.isInstancedMesh){
        since.delete(o)
        busy.add(o)
        busy.add(o.instanceMatrix)
        if(o.instanceColor)busy.add(o.instanceColor)
      }
      if(busy.has(g))return
      since.delete(g)
      busy.add(g)
      if(g.index)busy.add(g.index)
      for(const name in g.attributes){
        const a=g.attributes[name]
        busy.add(a.data||a)
      }
    })
    scene.traverse(o=>{
      const g=o.geometry
      if(!g)return
      all?.add(g)
      if(o.isInstancedMesh)placed.push(o)
      if(!busy.has(g))hidden.add(g)
    })
    drop??=common(all)
    dropPlaced??=common(placed)
    // 返しても送り直された物は、次から倍の時間を置く。
    const due=(o,g)=>{
      // 前の近景から十分離れ、今の描画でも使わなかった物は、初回だけ待ち時間を省く。
      // いったん返して再転送した物、描画時刻を追えない物には従来の猶予を残す。
      if(far&&!times.has(o)&&g.drawnAt<now)return true
      if(!since.has(o))since.set(o,now)
      return now-Math.max(since.get(o),g.drawnAt||0)>=wait*2**(times.get(o)||0)
    }
    const give=(o,f)=>{
      times.set(o,Math.min(5,(times.get(o)||0)+1))
      since.delete(o)
      f.call(o,{type:'dispose',target:o})
    }
    let bytes=0
    const returned=new Set()
    function count(a){
      const data=a.data||a
      if(returned.has(data))return
      returned.add(data)
      bytes+=data.array.byteLength
    }
    for(const g of hidden){
      if(!held(g,drop)||!due(g,g))continue
      const list=parts(g).filter(a=>a)
      // 映っている物と同じ配列を使う形状は残す。片方だけ返すと、同じ内容がGPU側に二重に置かれる。
      if(!list.every(kept)||list.some(a=>busy.has(a.data||a)))continue
      for(const a of list)count(a)
      give(g,drop)
    }
    for(const o of placed){
      if(busy.has(o)||!held(o,dropPlaced)||!due(o,o.geometry)||!kept(o.instanceMatrix)||!kept(o.instanceColor))continue
      if(busy.has(o.instanceMatrix)||busy.has(o.instanceColor))continue
      count(o.instanceMatrix)
      if(o.instanceColor)count(o.instanceColor)
      give(o,dropPlaced)
    }
    return bytes
  }
}

// patches の高さ表、east-stage の三角形、ring-walk の歩行面はそれぞれ描画配列と独立。
// 昇降設備や表示板、近景の入れ替え対象は含めない。
const floors=new Set(['null²の前庭','光の広場・舗装勾配','光の広場・弾性舗装と芝地',
  '東内・円形木床と掘り込み客席','東内・蹴上げと段鼻','大屋根リング・登り通路の板面','リング北側の柱間の木格子と小掲示'])
function forgetArray(){this.array=null}
function fixedFloors(scene){
  const selected=new Set(),attributes=new Set()
  function add(m){
    const g=m.geometry
    if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.isBatchedMesh||!g?.attributes.position?.array||
       m.material?.wireframe||Array.isArray(m.material)||g.morphAttributes.position)return
    if(!g.boundingSphere)g.computeBoundingSphere()
    if(!g.boundingBox)g.computeBoundingBox()
    selected.add(m)
    if(g.index)attributes.add(g.index)
    for(const name in g.attributes)attributes.add(g.attributes[name])
  }
  for(const m of scene.children){
    if(floors.has(m.name))add(m)
    // roof-links の各降り口と誘導面は同じ頂点を使う。個別の索引は各々の転送を待つ。
    if(m.name==='大屋根・降り口と横断路')m.traverse(o=>{
      if(/^降り口[0-4](の誘導面)?$/.test(o.name))add(o)
    })
  }
  if(!attributes.size)return
  scene.traverse(o=>{
    const g=o.geometry
    if(!g||selected.has(o))return
    if(g.index)attributes.delete(g.index)
    for(const name in g.attributes)attributes.delete(g.attributes[name])
    for(const name in g.morphAttributes)for(const a of g.morphAttributes[name])attributes.delete(a)
  })
  // 別のビューが元領域を使い続けられるよう、属性の参照だけを外す。
  for(const a of attributes)afterUpload(a,forgetArray)
}
// 35044 は Three.js の StaticDrawUsage。更新・組み合わせ属性、先に登録された転送処理には触れない。
function afterUpload(a,done){
  if(a?.isBufferAttribute&&a.usage===35044&&!a.isInstancedBufferAttribute&&a.array?.byteLength&&
     !Object.hasOwn(a,'onUploadCallback'))a.onUpload(done)
}

// 静けさの森の地形は植栽の被覆を加え終えてから対象にする。
// 歩行・植栽判定は relief の高さ表と区分図を参照する。どちらにも触れない。
export function releaseForest(scene){
  fixedFloors(scene)
  for(const mesh of scene.children){
    const g=mesh.geometry
    // 固定の植樹床と外壁。動く草木や外壁の映像用テクスチャは別の資源。
    if(mesh.name==='植樹床・舗装からの比高'||(mesh.name==='P35　トルクメニスタン館'&&g?.attributes.finish)){
      if(!g.boundingSphere)g.computeBoundingSphere()
      afterUpload(g.index,releaseArray)
      for(const a of Object.values(g.attributes))afterUpload(a,releaseArray)
      continue
    }
    if(mesh.name!=='静けさの森・築山と歩道')continue
    if(!g.boundingSphere||!g.attributes.bankInk||!g.attributes.bedCover)continue
    if(!g.boundingBox)g.computeBoundingBox()
    for(const a of [g.index,...Object.values(g.attributes)])afterUpload(a,releaseArray)
  }
}

// 終了後も操作や映像のイベントがメッシュを参照する。描画器を破棄した後だけ
// 属性から配列を外す。共有バッファ自体の移譲や材質・テクスチャの一律破棄はしない。
export function releaseStoppedGeometry(scene){
  function drop(a){
    if(a?.isBufferAttribute)a.array=null
    else if(a?.isInterleavedBufferAttribute)a.data.array=null
  }
  scene.traverse(m=>{
    const g=m.geometry
    if(!g)return
    drop(g.index)
    for(const key in g.attributes)drop(g.attributes[key])
    for(const key in g.morphAttributes)for(const a of g.morphAttributes[key])drop(a)
    drop(m.instanceMatrix)
    drop(m.instanceColor)
  })
}

// Three.js r187 はバッファ作成時に型と長さを保持。喪失時はアプリ全体を再読込。
// 歩行用の高さ表は別配列。可動部の101、昇降設備、近景は対象外。
function releaseArray(){if(this.array)discard(this.array);this.array=null}
export function releaseRing(ring){
  for(const m of ring){
    const {group,label}=m.userData
    // 固定の防護網、地盤、案内面は組立時の形状補正が完了している。
    if(!(group===100&&label==='ring')&&group!==200&&group!==205&&group!==103)continue
    const g=m.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    for(const a of [g.attributes.position,g.attributes.uv,g.index])afterUpload(a,releaseArray)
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
