import {capturePhoto} from './photo-shutter-render.js'

// 公演中の撮影可否はここで切り替える。
const restricted=act=>act==='fire'||act==='drone'
const mark='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.5h2.4L9 4h6l1.6 2.5H19A2.5 2.5 0 0 1 21.5 9v8A2.5 2.5 0 0 1 19 19.5H5A2.5 2.5 0 0 1 2.5 17V9A2.5 2.5 0 0 1 5 6.5Z"/><circle cx="12" cy="13" r="3.8"/></svg>'

function preview(){
  const dialog=document.createElement('dialog')
  dialog.id='photoPreview'
  dialog.setAttribute('aria-labelledby','photoTitle')
  dialog.innerHTML=`
    <div class="photoBar">
      <strong id="photoTitle">撮った写真</strong>
      <span></span>
      <button type="button" autofocus>閉じる</button>
    </div>
    <img alt="撮影した会場の3D風景" hidden>
    <p role="status">写真を仕上げています…</p>
    <div class="photoActions" hidden>
      <a target="_blank" rel="noopener">写真を保存</a>
      <button type="button" hidden>共有</button>
    </div>`
  document.body.append(dialog)
  const get=q=>dialog.querySelector(q)
  const img=get('img'),save=get('a'),share=get('.photoActions button'),status=get('p')
  const pending=new AbortController()
  let url,file,releaseTimer
  function close(){
    if(pending.signal.aborted)return
    pending.abort()
    if(dialog.open)dialog.close()
    if(url&&!releaseTimer)URL.revokeObjectURL(url)
    img.removeAttribute('src')
    save.removeAttribute('href')
    file=null
    dialog.remove()
  }
  dialog.onclose=get('button').onclick=close
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
  }
  save.onclick=e=>{
    if(!e.isTrusted||!url){e.preventDefault();return}
    // 選択直後に閉じても、端末がファイルを取得するまでURLを残す。
    clearTimeout(releaseTimer)
    releaseTimer=setTimeout(()=>{releaseTimer=0;if(!dialog.open)URL.revokeObjectURL(url)},30000)
    status.textContent='保存が始まらないときは、写真を長押しするか、右クリックで保存してください。'
  }
  share.onclick=async e=>{
    if(!e.isTrusted||!file||share.disabled)return
    share.disabled=true
    try{await navigator.share({files:[file]})}
    catch(error){
      if(error?.name!=='AbortError')status.textContent='共有できませんでした。「写真を保存」をお試しください。'
    }finally{share.disabled=false}
  }
  img.onerror=()=>{status.textContent='プレビューを表示できません。「写真を保存」をお試しください。'}
  function display({width,height,blob},time){
    url=URL.createObjectURL(blob)
    img.src=save.href=url
    save.download='夢洲回遊-'+time+'.png'
    get('span').textContent=width+' × '+height+' px'
    img.hidden=get('.photoActions').hidden=false
    try{
      if(navigator.share&&navigator.canShare){
        file=new File([blob],save.download,{type:blob.type})
        share.hidden=!navigator.canShare({files:[file]})
      }
    }catch{share.hidden=true}
    status.textContent=share.hidden?'「写真を保存」で端末に保存できます。':'写真アプリに入れるには「共有」から画像の保存を選べます。'
  }
  try{dialog.showModal()}catch(error){close();throw error}
  return {close,display,signal:pending.signal}
}

export function installPhotoShutter(world,{signal,mobile,lite,ready,showing,message,resetTiming}){
  const $=id=>document.getElementById(id)
  let panel,limit
  function close(){
    panel?.close()
    panel=null
  }
  async function shoot(event){
    if(!event.isTrusted||signal.aborted||document.hidden||document.querySelector('dialog[open]')||
      restricted(showing()))return
    if(!ready()||world.waiting){
      message('景色の準備ができたら、もう一度撮ってください。')
      return
    }
    const time=new Date().toISOString().replace(/[-:.]/g,'').replace('T','-')
    let current
    try{
      current=panel=preview()
      const result=capturePhoto(world,{mobile,lite,signal:current.signal,limit})
      resetTiming()
      const photo=await result
      if(!current.signal.aborted){
        limit=photo.ceiling
        current.display(photo,time)
      }
    }catch(error){
      if(current?.signal.aborted)return
      close()
      if(error?.limit)limit=error.limit
      message(error?.limit?'撮影できませんでした。次の撮影は画像を小さくします。':'撮影できませんでした。少し待って、もう一度お試しください。',4800)
    }
  }
  // 館内の Esc は通常「館外に戻る」。撮影中は写真だけを閉じる。
  window.addEventListener('keydown',e=>{
    if($('photoPreview')?.open){
      if(e.key==='Escape'){e.preventDefault();close()}
      e.stopImmediatePropagation()
      return
    }
    if(e.code!=='KeyP'||e.repeat||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||
      e.target.matches('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return
    e.preventDefault()
    e.stopImmediatePropagation()
    shoot(e)
  },{capture:true,signal})
  window.addEventListener('pagehide',close,{signal})
  const buttons=[]
  function button(id,classes,where,full=false){
    const b=document.createElement('button')
    b.type='button';b.id=id;b.className=classes
    b.title='最高画質で写真を撮る（P）'
    b.setAttribute('aria-label','最高画質で写真を撮る')
    b.setAttribute('aria-keyshortcuts','P')
    b.setAttribute('aria-haspopup','dialog')
    b.innerHTML=mark+(full?'写真を撮る<span>最高画質</span>':'')
    b.addEventListener('click',shoot,{signal})
    where.before(b)
    buttons.push(b)
  }
  button('photoShoot','',$('hideTools'),true)
  button('photoShow','showing glass round',$('cleanView'))
  button('photoFlight','glass round',$('moreOpen'))
  button('photoInside','glass round',$('exitFrance'))
  signal.addEventListener('abort',()=>{
    close()
    for(const b of buttons)b.remove()
  },{once:true})
}
