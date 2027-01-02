import {WebGLRenderTarget,DepthTexture} from './lib/three.module.min.js'
import {discardBuffer} from './static-memory.js'

// 追加分のみ。HDR、深度、光芒、接地影、霧、出力、読戻し、PNG用の複製を見込む。
// 端末の空きメモリ自体は取得できない。通常表示の描画先は解放しない。
export function photoSizes(width,height,{mobile,lite,memory,edge,gpu,limit=Infinity}){
  if(!(width>1&&height>1&&edge>=2))return []
  const mib=lite?36:mobile?(memory>=8?112:memory>=4?88:64):
    memory<=2?72:memory<=4?144:memory>=8?352:240
  const pixels=Math.min(limit,Math.floor(mib*1048576/(gpu?52:40)),mobile?4096**2:8192**2)
  const ratio=Math.min(Math.sqrt(pixels/width/height),Math.min(edge,mobile?4096:8192)/Math.max(width,height))
  const sizes=[]
  for(const k of [1,.78,.56,.38]){
    const w=Math.floor(width*ratio*k),h=Math.floor(height*ratio*k)
    if(Math.min(w,h)<2||sizes.length&&w*h<180000)break
    sizes.push([w,h])
  }
  return sizes
}

function check(gl){
  if(!gl)return
  let failed=false
  for(let i=0;i<8&&gl.getError()!==gl.NO_ERROR;i++)failed=true
  if(failed||gl.isContextLost())throw Error('描画用メモリを確保できません')
}

export function flipRows(bytes,w,h){
  const stride=w*4,row=new Uint8Array(stride)
  for(let a=0,b=(h-1)*stride;a<b;a+=stride,b-=stride){
    row.set(bytes.subarray(a,a+stride))
    bytes.copyWithin(a,b,b+stride)
    bytes.set(row,b)
  }
}

// 最後に映った水面、反射、影、明るさ、ショーの位置を使う。時刻やシミュレーションは更新しない。
// 階段の写真は会場と改札の両方を合成する。乗車時は同じ車窓・反射・時刻で中央線だけを撮る。
function trainPhoto(world,gl,ctx,w,h){
  const r=world.chuo.renderer,canvas=r.domElement
  const ow=canvas.width,oh=canvas.height,prior=r.getRenderTarget()
  const face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
  try{
    r.setRenderTarget(null)
    r.setSize(w,h,false)
    if(canvas.width!==w||canvas.height!==h)throw Error('撮影用の画面を準備できません')
    world.chuo.render(true)
    check(r.getContext())
    ctx.drawImage(canvas,0,0)
  }finally{
    try{
      r.setSize(ow,oh,false)
      r.setRenderTarget(null)
      world.chuo.render()
    }finally{r.setRenderTarget(prior,face,mip)}
  }
}

function paint(world,gl,ctx,w,h,expand){
  if(world.chuo?.active&&!world.chuo.joined)return trainPhoto(world,gl,ctx,w,h)
  const {renderer:r,camera,scene,post,shows,sumitomoHall}=world
  const {cam,grade,shadow,volume,bloomPass,present,temporal,water,pixelHeight,rest}=post.photo
  const u=grade.material.uniforms,old=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel()
  const targets=new Set(),saved=new Map(),canvas=r.domElement,ow=canvas.width,oh=canvas.height
  function replace(item,value){
    if(!saved.has(item))saved.set(item,item.value)
    item.value=value
  }
  function target(width,height,opts={}){
    const t=new WebGLRenderTarget(width,height,{depthBuffer:false,...opts})
    targets.add(t)
    return t
  }
  function releaseTargets(keep){
    for(const t of targets)if(t!==keep){
      targets.delete(t)
      t.dispose()
    }
  }
  function bind(t){
    r.setRenderTarget(t)
    if(gl&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('撮影領域が不足しています')
  }
  function pass(mesh,t){
    bind(t)
    r.render(mesh,cam)
  }
  let changed=false
  try{
    const type=post.rt.texture.type
    const main=target(w,h,{type,depthBuffer:true,depthTexture:new DepthTexture(w,h)})
    const fog=target(Math.ceil(w*.465),Math.ceil(h*.465),{type})
    const ao=target(Math.ceil(w*.85),Math.ceil(h*.85))
    const glow=bloomPass.map((_,i)=>target(Math.ceil(w/2**(i+1)),Math.ceil(h/2**(i+1))))
    const output=gl?target(w,h):null
    if(gl){
      for(const t of targets)bind(t)
      check(gl)
    }
    replace(pixelHeight,h)
    // 館内の粒子と文字は更新処理で高さを受け取る。展示の時計は回さない。
    scene.traverseVisible(node=>{
      const uniforms=node.material?.uniforms
      if(uniforms?.wineTime&&uniforms.pixelHeight)replace(uniforms.pixelHeight,h)
      if(uniforms?.printE03&&uniforms.pxAngle)replace(uniforms.pxAngle,2*Math.tan(camera.fov*Math.PI/360)/h)
    })
    // ドローンのLEDと金色の光跡は噴水とは別の画面高を参照する。
    if(shows.stage.visible)shows.stage.traverseVisible(node=>{
      const uniforms=node.material?.uniforms
      for(const value of [uniforms?.pixel,uniforms?.px])if(value?.value===oh)replace(value,h)
    })
    bind(main)
    if(!gl||shows.stage.visible||!sumitomoHall?.enclosure(camera,r,main)){
      try{
        rest?.hide()
        water(true)
        r.render(scene,camera)
      }finally{
        try{water(false)}finally{rest?.show()}
      }
    }
    check(gl)
    replace(u.image,main.texture)
    replace(u.depthMap,main.depthTexture)
    replace(u.size,u.size.value.clone().set(w,h))
    replace(u.mistSize,u.mistSize.value.clone().set(fog.width,fog.height))
    replace(u.mist,fog.texture)
    replace(u.occlusion,ao.texture)
    replace(u.landing,u.landing.value.clone().set(0,0,0,0))
    replace(u.cycle,u.lens.value<.001?-2:-1)
    replace(u.prior,main.texture)
    const m=camera.projectionMatrix.elements
    replace(u.principal,u.principal.value.clone().set(m[8],m[9]))
    for(const [i,mesh] of bloomPass.entries()){
      replace(u['glow'+i],glow[i].texture)
      replace(mesh.material.uniforms.feed,(i?glow[i-1]:main).texture)
      pass(mesh,glow[i])
    }
    pass(shadow,ao)
    pass(volume,fog)
    if(gl){
      pass(grade,output)
      if(world.chuo?.joined)world.chuo.render(true)
      // 合成済み。等倍の読戻し領域を確保する前に、出力以外の撮影用描画先を手放す。
      releaseTargets(output)
      // 等倍の書き込みができないときは、高価な画素の読戻しに進まない。
      expand?.()
      const data=ctx.createImageData(w,h)
      const bytes=new Uint8Array(data.data.buffer)
      try{
        r.readRenderTargetPixels(output,0,0,w,h,bytes)
        check(gl)
        if(bytes[3]!==255)throw Error('写真を読み出せません')
        flipRows(bytes,w,h)
        ctx.putImageData(data,0,0)
      }finally{
        // 画素はCanvasに複写済み。失敗時の縮小再試行でも直前の読戻し用配列を残さない。
        discardBuffer(bytes.buffer)
      }
    }else{
      // 会場専用のWebGPUには読戻しAPIがない。画面へ送る最後の1パスだけを
      // 同期的に差し替え、等倍で取り出して、ブラウザが表示する前に戻す。
      changed=true
      r.setSize(w,h,false)
      pass(grade,null)
      ctx.drawImage(canvas,0,0)
      if(world.chuo?.joined)trainPhoto(world,gl,ctx,w,h)
    }
  }finally{
    for(const [item,value] of saved)item.value=value
    try{
      if(changed){
        r.setSize(ow,oh,false)
        pass(temporal?present:grade,null)
      }
    }finally{
      try{r.setRenderTarget(old,face,mip)}
      finally{releaseTargets()}
    }
  }
}

// toBlob は開始後に取り消せない。閉じてもコールバックか既存の期限までは次の撮影を開始しない。
let encoding=false
export function photoPending(){return encoding}

function encode(canvas,signal,checks){
  encoding=true
  return new Promise((resolve,reject)=>{
    let done=false,image
    function finish(blob,error){
      if(done)return
      done=true
      encoding=false
      clearTimeout(timer)
      settle(blob,error)
    }
    // 閉じた後も変換の排他だけは維持し、遅い応答から画面やPNGを参照させない。
    function settle(blob,error){
      if(!signal)return
      signal.removeEventListener('abort',cancel)
      if(blob?.size&&blob.type==='image/png')resolve(blob)
      else reject(error||Error('写真を作れません'))
      image=signal=resolve=reject=null
    }
    const cancel=()=>settle(null,Error('撮影が中断されました'))
    const timer=setTimeout(()=>finish(null),15000)
    signal.addEventListener('abort',cancel,{once:true})
    try{
      canvas.toBlob(blob=>{
        if(done||!signal||signal.aborted||!blob){finish(null);return}
        image=blob
        checks.then(errors=>finish(errors.some(Boolean)?null:image),()=>finish(null))
      },'image/png')
      canvas=null
    }catch(error){finish(null,error)}
  })
}

// 撮影以外のGPUエラーを捕捉しない。通常の描画が再開する前に必ずスコープを外す。
function submit(device,draw){
  if(!device){draw();return Promise.resolve([])}
  const checks=[]
  let pushed=0
  try{
    for(const kind of ['out-of-memory','validation','internal']){
      device.pushErrorScope(kind)
      pushed++
    }
    draw()
  }finally{
    while(pushed>0){
      pushed--
      checks.push(device.popErrorScope().catch(()=>true))
    }
  }
  return Promise.all(checks)
}

export async function capturePhoto(world,{mobile,lite,limit,signal}){
  const {post}=world,r=world.chuo?.active&&!world.chuo.joined?world.chuo.renderer:world.renderer
  const gl=r.isWebGLRenderer?r.getContext():null
  const gpu=!gl&&r.device
  if(encoding||!gl&&!gpu||signal.aborted||gl?.isContextLost()||!post.photo)throw Error('撮影の準備中です')
  const edge=gl?Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    ...gl.getParameter(gl.MAX_VIEWPORT_DIMS)):gpu.limits.maxTextureDimension2D
  const sizes=photoSizes(post.rt.width,post.rt.height,{mobile,lite,memory:navigator.deviceMemory,edge,gpu,limit})
  check(gl)
  // 最初の await までに撮影と復帰を済ませる。後から失敗した場合は違う瞬間を撮り直さない。
  for(const [attempt,[width,height]] of sizes.entries()){
    const canvas=document.createElement('canvas')
    let encoded,submitted=false
    try{
      // 通常版のiPhoneでは、合成用の描画先が揃う間に等倍の2D画面まで確保しない。
      // 縮小再試行では最初に等倍を確認し、書き込めないときに描画を繰り返さない。
      const defer=!attempt&&gl&&mobile&&!lite&&!world.chuo?.active&&/iPhone|iPod/.test(navigator.userAgent)
      canvas.width=width;canvas.height=defer?1:height
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      function verify(){
        if(!ctx||ctx.isContextLost?.())throw Error('写真用の領域が足りません')
        ctx.fillRect(0,0,1,1)
        if(!ctx.getImageData(0,0,1,1).data[3])throw Error('写真の書き込みができません')
        ctx.clearRect(0,0,1,1)
      }
      verify()
      // 1行で書き込みを確認し、合成後に等倍でも確認する。不足なら同じ瞬間に縮小して再試行する。
      const expand=defer?()=>{
        canvas.height=height
        if(canvas.height!==height)throw Error('写真用の領域が足りません')
        verify()
      }:null
      submitted=true
      const checks=submit(gpu,()=>paint(world,gl,ctx,width,height,expand))
      if(ctx.isContextLost?.()||!ctx.getImageData(0,0,1,1).data[3])throw Error('画像が空です')
      encoded=encode(canvas,signal,checks)
      // toBlob 呼出時点の画素が変換対象。回転や移動と重なる非同期待ちに元の面を残さない。
      canvas.width=canvas.height=1
      const blob=await encoded
      if(signal.aborted||gl?.isContextLost())throw Error('撮影が中断されました')
      // 同じセッションで確保に失敗した大きさを連続して試さない。縦横を変えても画素数で制限。
      const ceiling=attempt?width*height+Math.max(width,height):limit
      return {width,height,blob,ceiling}
    }catch(error){
      if(signal.aborted||gl?.isContextLost()||error?.name==='SecurityError')throw error
      if(encoded||gpu&&submitted)throw Object.assign(Error('次の撮影はサイズを下げます'),{limit:Math.floor(width*height*.56)})
      try{check(gl)}catch{}
    }finally{
      if(!encoded)canvas.width=canvas.height=1
    }
  }
  throw Error('写真用の領域が足りません')
}
