// 接続試験はこの端末内のみ。受付条件がそろうまでは配信サイトにボタンも受付先も出さない。
function noteURL(){
  if(location.hostname!=='127.0.0.1'||location.protocol!=='http:')return
  const address=document.querySelector('meta[name="expo-report-url"]')?.content
  if(!address)return
  try{
    const url=new URL(address)
    if(url.protocol==='http:'&&url.hostname===location.hostname&&url.origin!==location.origin&&
       !url.username&&!url.password&&url.pathname==='/'&&!url.hash&&!url.search)return url
  }catch{}
}

// 投稿の確定はノート側で行う。別タブの準備が整ったときだけ、直前に選んだ一枚を渡す。
export function addPhotoNote(dialog,blob,scene,eye,signal){
  const link=noteURL()
  if(!link||signal.aborted||!(blob instanceof Blob)||!blob.size)return
  const bar=dialog.querySelector('.photoBar'),close=bar?.querySelector('button')
  if(!close)return
  const button=document.createElement('button'),resolution=bar.querySelector('span')
  button.type='button'
  button.className='photoNote'
  button.style.cssText='font-size:13px;padding-inline:9px;white-space:nowrap;flex-shrink:0;margin-left:auto'
  const english=()=>document.documentElement.lang==='en'
  const name=()=>english()?'Give feedback':'改善につなげる'
  let notice=''
  function describe(){
    const en=english()
    button.textContent=notice==='blocked'?(en?'Allow pop-ups':'別タブを許可'):notice==='late'?(en?'Try again':'もう一度開く'):name()
    button.title=en?'Open the Expo notebook in a new tab with this 3D photo. Review it before sending.':'3D写真を「みんなの万博ノート」に添付して別タブで開きます。送信前に内容を確認できます。'
  }
  describe()
  close.before(button)
  function layout(){
    if(resolution)resolution.hidden=bar.clientWidth<500
    button.hidden=dialog.classList.contains('composing')
    button.style.display=button.hidden?'none':''
  }
  layout()
  const size=new ResizeObserver(layout)
  size.observe(bar)
  const editing=new MutationObserver(layout)
  editing.observe(dialog,{attributes:true,attributeFilter:['class']})
  let wait
  function finish(){
    if(!wait)return
    clearTimeout(wait.timer)
    window.removeEventListener('message',wait.receive)
    wait=null
  }
  signal.addEventListener('abort',()=>{
    finish()
    button.onclick=null
    size.disconnect()
    editing.disconnect()
    button.remove()
  },{once:true})
  button.onclick=e=>{
    if(!e.isTrusted||signal.aborted||button.hidden)return
    finish()
    notice=''
    describe()
    const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
    link.search=english()?'?lang=en':''
    link.hash=new URLSearchParams({from:location.origin,ticket:id}).toString()
    const child=window.open(link.href,'_blank')
    if(!child){notice='blocked';describe();return}
    function receive(event){
      if(event.origin!==link.origin||event.source!==child||event.data?.type!=='expo-ready'||event.data.ticket!==id||signal.aborted)return
      const data={name:scene?.name||'',link:scene?.link,eye,edition:document.querySelector('meta[name="expo-edition"]')?.content}
      finish()
      try{child.postMessage({type:'expo-view',ticket:id,file:blob,data},link.origin)}
      catch{notice='late';describe()}
    }
    wait={receive,timer:setTimeout(()=>{finish();notice='late';describe()},30000)}
    window.addEventListener('message',receive)
  }
  return describe
}
export function noteCamera(world){
  if(!noteURL()||world.chuo?.active||!world.camera)return
  const {position,quaternion,fov}=world.camera
  const a=[...position.toArray(),...quaternion.toArray(),fov]
  if(a.every(Number.isFinite))return a.map(v=>Number(v.toFixed(6)))
}
