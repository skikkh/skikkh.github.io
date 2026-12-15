import {icon} from './icons.js'
// 配信元の映像とプレーヤーをそのまま表示し、再生時刻だけを3Dに渡す
import {recording} from './recordings.js'
let loadingApi
function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(!loadingApi)loadingApi=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const timer=setTimeout(()=>{script.remove();reject(Error('timeout'))},14000)
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)}
    script.src='https://www.youtube.com/iframe_api'
    script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('script'))}
    document.head.append(script)
  }).catch(err=>{loadingApi=null;throw err})
  return loadingApi
}
export function player(){
  const $=q=>document.querySelector(q)
  const panel=$('#audio'),container=$('#embed'),link=$('#ytLink'),status=$('#syncState')
  let record=null
  let yt=null,token=0,seen=false,drive=false,failed=false,started=false,onChange,video=''
  const shrink=$('#shrinkAudio'),head=$('#audioHead'),grip=$('#moveAudio')
  let grab=null,custom=false,dragged=false,dock=0
  const resizer=$('#resizeVideo')
  let resizeGrab=null,dragResize=false,restore=null
  function limits(){
    const style=getComputedStyle(panel)
    const inset=name=>parseFloat(style.getPropertyValue('--player-'+name))||0
    return {l:inset('left'),r:innerWidth-inset('right'),t:inset('inset'),b:innerHeight-inset('bottom')}
  }
  // 取っ手は動画フレームの外側。画面の左端なら下へ、下端にも近ければ右へ逃がす。
  function handle(){
    if(panel.hidden||!panel.classList.contains('video'))return
    const p=panel.getBoundingClientRect(),{l,b}=limits(),left=p.left-l<37.9
    panel.classList.toggle('handle-under',left&&p.bottom+42<=b)
    panel.classList.toggle('handle-right',left&&p.bottom+42>b)
  }
  function confine(x,y){
    const {l,r,t,b}=panel.classList.contains('video')?limits():{l:6,r:innerWidth-6,t:document.querySelector('header').getBoundingClientRect().bottom+6,b:innerHeight-6}
    let left=Math.max(l,Math.min(x,r-panel.offsetWidth))
    let top=Math.max(t,Math.min(y,b-panel.offsetHeight))
    if(panel.classList.contains('video')&&left-l<38&&r-left-panel.offsetWidth<38&&b-top-panel.offsetHeight<42){
      if(r-l-panel.offsetWidth>=38)left=x>l+19?l+38:l
      else if(b-t-panel.offsetHeight>=42)top=b-panel.offsetHeight-42
    }
    panel.style.left=left+'px'
    panel.style.top=top+'px'
    panel.style.right='auto'
    custom=true
    handle()
  }
  function clearSize(){
    resizeGrab=null;restore=null
    panel.classList.remove('sized','handle-under','handle-right')
    panel.style.removeProperty('--movie-width')
    panel.style.removeProperty('--movie-height')
    resizer.setAttribute('aria-pressed','false')
    resizer.setAttribute('aria-label','映像を広げる')
  }
  function sizeMovie(p,requested,fromRight=false){
    const {l,r,t,b}=limits()
    const left=p.left-l<38
    // 最大時でも取っ手と天部の操作列を画面の内側に残す。
    const room=Math.max(200,b-t-38)
    const span=Math.max(200,Math.floor(Math.min(r-l-38,room*16/9)))
    const w=Math.round(Math.max(200,Math.min(span,requested))),h=Math.max(200,Math.round(w*9/16))
    if(!restore)restore={small:panel.classList.contains('small'),x:p.left,y:p.top,custom}
    panel.style.setProperty('--movie-width',w+'px')
    panel.style.setProperty('--movie-height',h+'px')
    panel.classList.add('sized')
    if(!panel.classList.contains('small'))compact(true)
    resizer.setAttribute('aria-pressed','true')
    resizer.setAttribute('aria-label','映像の大きさを戻す')
    shrink.setAttribute('aria-label','小窓で再生')
    shrink.title='小窓で再生'
    shrink.querySelector('svg').replaceWith(icon('mini'))
    const x=fromRight||left?p.left:p.right-w
    confine(x,p.top)
  }
  function toggleSize(){
    if(restore){
      const prev=restore
      clearSize()
      compact(prev.small)
      if(prev.custom)confine(prev.x,prev.y)
      else{reset();handle()}
    }else{
      const p=panel.getBoundingClientRect()
      sizeMovie(p,Math.max(p.width*1.55,innerWidth*.69))
    }
  }
  resizer.addEventListener('pointerdown',e=>{
    if(e.button!==0||grab||resizeGrab)return
    dragResize=false
    resizeGrab={id:e.pointerId,x:e.clientX,y:e.clientY,box:panel.getBoundingClientRect(),right:panel.classList.contains('handle-right')}
    resizer.setPointerCapture(e.pointerId)
  })
  resizer.addEventListener('pointermove',e=>{
    const s=resizeGrab
    if(!s||s.id!==e.pointerId)return
    const dx=(e.clientX-s.x)*(s.right?1:-1),dy=e.clientY-s.y
    if(!dragResize&&Math.hypot(dx,dy)<4)return
    dragResize=true
    const delta=Math.abs(dx)>=Math.abs(dy)?dx:dy*16/9
    sizeMovie(s.box,s.box.width+delta,s.right)
  })
  for(const k of ['pointerup','pointercancel','lostpointercapture'])resizer.addEventListener(k,e=>{
    if(resizeGrab?.id===e.pointerId)resizeGrab=null
  })
  resizer.onclick=e=>{
    if(e.detail&&dragResize){dragResize=false;return}
    toggleSize()
  }
  resizer.onkeydown=e=>{
    const by={ArrowLeft:32,ArrowDown:32,ArrowRight:-32,ArrowUp:-32}[e.key]
    if(!by)return
    e.preventDefault();e.stopPropagation()
    const p=panel.getBoundingClientRect()
    sizeMovie(p,p.width+by)
  }
  // 埋め込み前と回転・拡縮後を同一のCSSピクセル寸法にする。
  function videoBox(){
    return [Math.max(200,container.clientWidth),Math.max(200,container.clientHeight)]
  }
  function reshape(){
    if(panel.hidden||!panel.classList.contains('video')||!yt?.setSize)return
    const [width,height]=videoBox()
    const el=yt.getIframe()
    if(+el.width!==width||+el.height!==height)yt.setSize(width,height)
  }
  new ResizeObserver(()=>{reshape();handle()}).observe(container)
  function reset(){
    clearSize()
    panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('right')
    custom=false;dock=0
  }
  function compact(flag){
    const prior=panel.getBoundingClientRect()
    panel.classList.toggle('small',flag)
    shrink.setAttribute('aria-pressed',String(flag))
    shrink.title=flag?'通常サイズに戻す':'小窓で再生'
    shrink.setAttribute('aria-label',shrink.title)
    shrink.querySelector('span').textContent=flag?'戻す':'小窓'
    shrink.querySelector('svg').replaceWith(icon(flag?'full':'mini'))
    if(custom&&!panel.hidden)confine(prior.left+prior.width/2>innerWidth/2?prior.right-panel.offsetWidth:prior.left,prior.top)
  }
  shrink.onclick=()=>{
    if(panel.classList.contains('library')){
      const expand=panel.classList.toggle('expanded')
      shrink.setAttribute('aria-pressed',String(expand))
      shrink.title=expand?'小さくする':'曲目を表示'
      shrink.setAttribute('aria-label',shrink.title)
      shrink.querySelector('span').textContent=expand?'小さく':'曲目'
      shrink.querySelector('svg').replaceWith(icon(expand?'mini':'full'))
      if(custom){const p=panel.getBoundingClientRect();confine(p.left,p.top)}
      return
    }
    if(restore){clearSize();compact(true);handle();return}
    compact(!panel.classList.contains('small'))
    handle()
  }
  head.addEventListener('pointerdown',e=>{
    if(e.button!==0||resizeGrab||e.target.closest('#shrinkAudio,#closeAudio,a'))return
    const p=panel.getBoundingClientRect()
    const handle=e.target.closest('#moveAudio')||head
    handle.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,l:p.left,t:p.top}
    dragged=false
  })
  head.addEventListener('pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(!dragged&&Math.hypot(dx,dy)<3)return
    dragged=true
    confine(grab.l+dx,grab.t+dy)
  })
  for(const type of ['pointercancel','lostpointercapture','pointerup'])window.addEventListener(type,e=>{if(e.pointerId===grab?.id)grab=null})
  grip.onclick=e=>{
    if(e.detail&&dragged){dragged=false;return}
    dock=(dock+1)%4
    if(!dock){
      if(restore)confine(innerWidth,0)
      else{reset();handle()}
      return
    }
    confine(dock===3?innerWidth:0,dock>=2?innerHeight:0)
  }
  addEventListener('resize',()=>{
    if(panel.hidden)return
    const p=panel.getBoundingClientRect()
    if(restore)sizeMovie(p,p.width)
    else if(custom)confine(p.left,p.top)
    else handle()
  })
  function close(){
    token++
    const last=record
    record=null;last?.release()
    panel.hidden=true
    grab=null;reset();compact(false)
    $('#switchTune').hidden=true;status.hidden=false
    delete status.dataset.error
    drive=false;seen=false;failed=false;started=false
    panel.classList.remove('apple','library','expanded','single','video');link.textContent='YouTube で開く ↗'
    const active=yt
    yt=null;onChange=null
    try{active?.destroy()}catch{}
    container.replaceChildren()
    if(last)document.dispatchEvent(new Event('recordingchange'))
    status.textContent=''
    $('#sync').setAttribute('aria-pressed','false')
    $('#music').setAttribute('aria-pressed','false')
  }
  function error(){
    drive=false;failed=true;seen=false
    status.dataset.error='1'
    status.textContent='外部で再生できます'
    $('#sync').setAttribute('aria-pressed','false')
    onChange?.('error')
  }
  function watchAt(t){
    const mark=t>1?'&t='+Math.floor(t)+'s':''
    link.href='https://www.youtube.com/watch?v='+video+mark
  }
  function share({title,src,link:href,single},following=false){
    const reuse=following&&record?.load(src)
    if(!reuse)close()
    panel.hidden=false
    panel.classList.add('library')
    $('#music').setAttribute('aria-pressed','true')
    $('#sourceName').textContent=title
    status.textContent='EXPO WORLDs'
    link.href=href
    link.textContent='SoundCloud で開く ↗'
    panel.classList.toggle('single',single)
    if(single)panel.classList.remove('expanded')
    if(!following||!panel.classList.contains('expanded')){
      shrink.title='曲目を表示'
      shrink.setAttribute('aria-label',shrink.title)
      shrink.querySelector('span').textContent='曲目'
      shrink.querySelector('svg').replaceWith(icon('full'))
    }
    if(reuse){
      container.querySelector('iframe').title=title+' — EXPO WORLDs · SoundCloud'
      document.dispatchEvent(new Event('recordingchange'))
      return
    }
    const iframe=document.createElement('iframe')
    iframe.title=title+' — EXPO WORLDs · SoundCloud'
    iframe.allow='autoplay; encrypted-media'
    iframe.src=src
    container.append(iframe)
    record=recording(iframe)
    document.dispatchEvent(new Event('recordingchange'))
  }
  function song(){
    close()
    panel.hidden=false;panel.classList.add('apple')
    $('#music').setAttribute('aria-pressed','true')
    $('#sourceName').textContent='万博オフィシャルテーマソング'
    status.textContent='Apple Music'
    link.textContent='YouTube で公式MVを全編見る ↗'
    video='U7ENCEhmdDo';watchAt(0)
    const iframe=document.createElement('iframe')
    iframe.src='https://embed.music.apple.com/jp/album/%E3%81%93%E3%81%AE%E5%9C%B0%E7%90%83%E3%81%AE%E7%B6%9A%E3%81%8D%E3%82%92/1633934964?i=1633934966'
    iframe.title='Apple Music でコブクロの「この地球の続きを」を聴く'
    iframe.allow='autoplay *; encrypted-media *; fullscreen *'
    iframe.sandbox='allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'
    container.append(iframe)
  }
  async function open(id,name,start=0,act=null){
    close()
    video=id
    panel.classList.add('video')
    drive=!!act
    onChange=act?.update
    const seq=token
    panel.hidden=false
    compact(innerWidth<=760||innerHeight<=545||matchMedia('(pointer:coarse)').matches)
    handle()
    $('#sourceName').textContent=name
    status.textContent='YouTube に接続中…'
    $(drive?'#sync':'#music').setAttribute('aria-pressed','true')
    watchAt(start)
    const el=document.createElement('div')
    container.append(el)
    try{
      const api=await youtube()
      if(seq!==token)return
      const [width,height]=videoBox()
      yt=new api.Player(el,{
        width,height,videoId:id,
        playerVars:{start:Math.floor(start),controls:1,playsinline:1,autoplay:1,origin:location.origin,rel:0},
        events:{
          onReady:e=>{
            if(seq!==token)return
            seen=true;reshape()
            status.textContent='映像の再生ボタンを押してください'
            e.target.playVideo()
          },
          onAutoplayBlocked:()=>{if(seq===token)status.textContent='映像の再生ボタンを押してください'},
          onError:()=>{if(seq===token)error()},
          onStateChange:e=>{
            if(seq!==token||failed)return
            const state=e.data
            if(state===1){started=true;status.textContent=drive?'3Dと同期中':'再生中';onChange?.('play')}
            if(state===3)status.textContent='読み込み中…'
            if(state===2){status.textContent='一時停止';onChange?.('pause')}
            if(state===0){status.textContent='再生終了';onChange?.('ended')}
          }
        }
      })
      const iframe=yt.getIframe()
      iframe.title=name
      setTimeout(()=>{if(seq===token&&!seen&&!failed)error()},16000)
    }catch{if(seq===token)error()}
  }
  function dismiss(){
    if(panel.hidden)return
    const callback=onChange
    close()
    callback?.('closed')
    $('#scene').focus({preventScroll:true})
  }
  $('#closeAudio').onclick=dismiss
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.body.classList.contains('uncluttered')&&!panel.hidden&&!document.querySelector('dialog[open]')){
      e.stopImmediatePropagation()
      dismiss()
    }
  },true)
  return {open,close,watchAt,song,share,
    get record(){return record},get visible(){return !panel.hidden},get driving(){return drive},
    time(){
      if(!drive||!seen||!started||!yt?.getCurrentTime)return null
      const t=yt.getCurrentTime()
      return Number.isFinite(t)&&yt.getPlayerState()>=0?t:null
    },
    seek(t){if(drive&&seen)yt?.seekTo(t,true)},
    play(on){if(drive&&seen){if(on)yt.playVideo();else yt.pauseVideo()}},
    speed(r){if(drive&&seen&&yt.getAvailablePlaybackRates?.().includes(r))yt.setPlaybackRate(r)}
  }
}
