import {addPhotoNote,noteCamera} from './photo-note.js'
import {capturePhoto,photoPending} from './photo-shutter-render.js'
import {photoScene,photoPost} from './photo-post.js'

const label=(ja,en)=>document.documentElement.lang==='en'?en:ja

// 公演中の撮影可否はここで切り替える。
const restricted=act=>act==='fire'||act==='drone'
const mark='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.5h2.4L9 4h6l1.6 2.5H19A2.5 2.5 0 0 1 21.5 9v8A2.5 2.5 0 0 1 19 19.5H5A2.5 2.5 0 0 1 2.5 17V9A2.5 2.5 0 0 1 5 6.5Z"/><circle cx="12" cy="13" r="3.8"/></svg>'

// 保存直後に閉じても端末が取得できるよう、直近の保存URLだけを最長30秒残す。
// タイマーからプレビューや共有用のFileは参照しない。
let download
function keepDownload(url){
  if(download){
    clearTimeout(download.timer)
    if(download.closed)URL.revokeObjectURL(download.url)
  }
  const item={url,closed:false}
  download=item
  item.timer=setTimeout(()=>{
    if(item!==download)return
    download=null
    if(item.closed)URL.revokeObjectURL(url)
  },30000)
}

// 共有シート等で一時的に隠れた間は結果の反映を待つ。閉じたら待機も終える。
function waitForReturn(signal){
  return new Promise(resolve=>{
    function resume(){
      if(document.hidden&&!signal.aborted)return
      document.removeEventListener('visibilitychange',resume)
      signal.removeEventListener('abort',resume)
      resolve()
    }
    document.addEventListener('visibilitychange',resume)
    signal.addEventListener('abort',resume)
  })
}

function saveURL(url,dispose=false){
  if(!dispose)keepDownload(url)
  else if(download?.url===url)download.closed=true
  else URL.revokeObjectURL(url)
}

function preview(onClose){
  const dialog=document.createElement('dialog')
  dialog.id='photoPreview'
  dialog.setAttribute('aria-labelledby','photoTitle')
  dialog.innerHTML=`
    <div class="photoBar">
      <strong id="photoTitle"></strong>
      <span></span>
      <button type="button" autofocus></button>
    </div>
    <img hidden>
    <p role="status"></p>
    <div class="photoActions" hidden>
      <a target="_blank" rel="noopener"></a>
      <button type="button" hidden></button>
    </div>`
  document.body.append(dialog)
  const get=q=>dialog.querySelector(q)
  const img=get('img'),save=get('a'),share=get('.photoActions button'),status=get('p')
  const pending=new AbortController()
  // 標準の閉じる操作では close イベントより先に open が外れる。
  const open=()=>dialog.open&&!pending.signal.aborted
  const closeButton=get('button')
  let url,file,post,describeNote
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  let hint=['写真を仕上げています…','Finishing your photo…']
  function tell(ja,en){
    hint=[ja,en]
    status.textContent=label(ja,en)
  }
  function localize(){
    get('strong').textContent=label('撮った写真','Your photo')
    closeButton.textContent=label('閉じる','Close')
    img.alt=label('撮影した会場の3D風景','3D view of the Expo grounds')
    save.textContent=apple?label('ファイルに保存','Save to Files'):label('写真を保存','Save photo')
    share.textContent=apple?label('写真に保存','Save to Photos'):label('共有','Share')
    status.textContent=label(...hint)
    post?.describe()
    describeNote?.()
  }
  localize()
  function close(){
    if(pending.signal.aborted)return
    pending.abort()
    dialog.onclose=dialog.onclick=closeButton.onclick=img.onerror=save.onclick=share.onclick=null
    if(dialog.open)dialog.close()
    if(url)saveURL(url,true)
    img.removeAttribute('src')
    save.removeAttribute('href')
    url=file=post=describeNote=null
    dialog.remove()
    onClose(pending.signal)
  }
  dialog.onclose=closeButton.onclick=close
  dialog.onclick=e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close()
  }
  save.onclick=e=>{
    if(!e.isTrusted||!url){e.preventDefault();return}
    keepDownload(url)
    if(apple)tell('写真アプリに残すには、画像を長押しして保存できます。','Touch and hold the image to save it to Photos.')
    else tell('保存が始まらないときは、写真を長押しするか、右クリックで保存してください。','If the download does not start, touch and hold the photo or right-click it to save.')
  }
  async function shareSheet(payload){
    if(share.disabled||!open())return 'closed'
    share.disabled=true
    // 端末の共有は中止せず、閉じた画面での応答待ちだけを終える。
    let state='returned',stop
    const closed=new Promise(resolve=>{stop=()=>resolve()})
    pending.signal.addEventListener('abort',stop)
    try{await Promise.race([navigator.share(payload),closed])}
    catch(error){state=error?.name==='AbortError'?'cancelled':'failed'}
    finally{pending.signal.removeEventListener('abort',stop)}
    if(document.hidden&&open())await waitForReturn(pending.signal)
    if(!open())return 'closed'
    share.disabled=false
    return state
  }
  share.onclick=async e=>{
    if(!e.isTrusted||!file||share.disabled||!open())return
    if(await shareSheet({files:[file]})!=='failed')return
    if(apple)saveWithoutShare()
    else tell('共有できませんでした。「写真を保存」をお試しください。','Sharing failed. Try Save photo.')
  }
  function saveWithoutShare(){
    tell('写真を長押しして保存するか、「ファイルに保存」をお試しください。','Touch and hold the photo to save it, or use Save to Files.')
  }
  img.onerror=()=>tell('写真のプレビューを表示できません。下のボタンから保存してください。','Preview unavailable. Use the button below to save your photo.')
  function display({width,height,blob},time,scene,eye){
    url=URL.createObjectURL(blob)
    img.src=save.href=url
    save.download='夢洲回遊-'+time+'.png'
    get('span').textContent=width+' × '+height+' px'
    img.hidden=get('.photoActions').hidden=false
    try{
      if(navigator.share&&navigator.canShare){
        const image=new File([blob],save.download,{type:blob.type})
        share.hidden=!navigator.canShare({files:[image]})
        if(!share.hidden)file=image
      }
    }catch{share.hidden=true}
    if(apple&&!share.hidden){
      share.parentElement.classList.add('native')
      tell('「写真に保存」をタップして、共有画面で「画像を保存」を選んでください。','Tap Save to Photos and select Save Image in the share sheet.')
    }else if(apple)saveWithoutShare()
    else if(share.hidden)tell('「写真を保存」で端末に保存できます。','Select Save photo to keep this image.')
    else tell('端末に保存するか、写真を共有できます。','Save your photo or share it.')
    post=photoPost({dialog,scene,img,blob,save,signal:pending.signal,saveURL,shareSheet,apple})
    describeNote=addPhotoNote(dialog,blob,scene,eye,pending.signal)
  }
  try{dialog.showModal()}catch(error){close();throw error}
  return {open,close,display,localize,back:()=>post?.back(),signal:pending.signal}
}

export function installPhotoShutter(world,{signal,mobile,lite,ready,showing,message,resetTiming,context,delay}){
  let accepted=null,askedAt=0
  if(signal.aborted)return
  const $=id=>document.getElementById(id)
  let panel,limit
  function close(){
    panel?.close()
  }
  function closed(id){
    if(panel?.signal===id)panel=null
  }
  async function shoot(event){
    if(!event.isTrusted||signal.aborted||document.hidden||document.querySelector('dialog[open]')||
      world.pendingShow==='fire'||restricted(showing()))return
    if(photoPending()){
      message(label('前の写真を処理しています。少し待ってから撮ってください。','Finishing the previous photo. Try again shortly.'))
      return
    }
    if(!ready()||world.waiting){
      message(label('景色の準備ができたら、もう一度撮ってください。','Wait for the scene to load, then try again.'))
      return
    }
    const choice=delay?.(),now=performance.now()
    if(choice!=null&&(choice!==accepted||now-askedAt>5400||now-askedAt<360)){
      if(accepted!==choice||now-askedAt>=360){
        askedAt=now;accepted=choice
        message(label('建物を読み込み中です。今の景色で撮るにはもう一度押してください。','Some buildings are still loading. Press again to capture this view.'),5400)
      }
      return
    }
    accepted=null
    const time=new Date().toISOString().replace(/[-:.]/g,'').replace('T','-')
    let current
    try{
      // 開いたダイアログは冒頭で除外済み。閉じる通知を待つ旧画面を先に片付ける。
      close()
      current=panel=preview(closed)
      const scene=context?photoScene(context()):{link:'https://skikkh.github.io/expo2025/',h:12}
      const eye=noteCamera(world)
      const result=capturePhoto(world,{mobile,lite,signal:current.signal,limit})
      resetTiming()
      const photo=await result
      if(document.hidden&&current.open())await waitForReturn(current.signal)
      if(panel===current&&current.open()){
        limit=photo.ceiling
        current.display(photo,time,scene,eye)
      }
    }catch(error){
      if(document.hidden&&current?.open())await waitForReturn(current.signal)
      if(current&&(panel!==current||!current.open()))return
      current?.close()
      if(error?.limit)limit=error.limit
      message(error?.limit?label('撮影できませんでした。次の撮影は画像を小さくします。','Capture failed. The next photo will use a smaller size.'):label('撮影できませんでした。少し待って、もう一度お試しください。','Could not take a photo. Please try again shortly.'),4800)
    }
  }
  // 館内の Esc は通常「館外に戻る」。撮影中は写真だけを閉じる。
  window.addEventListener('keydown',e=>{
    if($('photoPreview')?.open){
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();if(!panel?.back())close()}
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
  function button(id,classes,where){
    const b=document.createElement('button')
    b.type='button';b.id=id;b.className=classes
    b.setAttribute('aria-keyshortcuts','P')
    b.setAttribute('aria-haspopup','dialog')
    b.innerHTML=mark
    b.addEventListener('click',shoot,{signal})
    where.before(b)
    buttons.push(b)
  }
  button('photoShoot','',$('radar'))
  button('photoShow','showing glass round',$('cleanView'))
  button('photoFlight','glass round',$('moreOpen'))
  button('photoInside','glass round',$('exitFrance'))
  function localize(){
    for(const b of buttons){
      b.title=label('最高画質で写真を撮る（P）','Take a high-quality photo (P)')
      b.setAttribute('aria-label',label('最高画質で写真を撮る','Take a high-quality photo'))
    }
    panel?.localize()
  }
  localize()
  const language=new MutationObserver(localize)
  language.observe(document.documentElement,{attributeFilter:['lang']})
  signal.addEventListener('abort',()=>{
    language.disconnect()
    close()
    for(const b of buttons)b.remove()
  },{once:true})
}
