import {icon} from './icons.js'
// 配信元の映像とプレーヤーをそのまま表示し、再生時刻だけを3Dに渡す
import {recording} from './recordings.js'
let loadingApi
function youtube(){
  if(!loadingApi)loadingApi=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const previous=window.onYouTubeIframeAPIReady
    function finish(reason){
      clearTimeout(timer)
      script.onerror=null
      if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=previous
      if(reason){script.remove();reject(Error(reason))}
      else resolve(window.YT)
    }
    const ready=()=>finish(window.YT?.Player?null:'script')
    const timer=setTimeout(()=>finish('timeout'),14000)
    window.onYouTubeIframeAPIReady=ready
    script.src='https://www.youtube.com/iframe_api'
    script.onerror=()=>finish('script')
    try{document.head.append(script)}catch{finish('script')}
  }).catch(err=>{loadingApi=null;throw err})
  return loadingApi
}
export function player(){
  const $=q=>document.querySelector(q)
  const panel=$('#audio'),container=$('#embed'),link=$('#ytLink'),status=$('#syncState')
  let record=null
  let yt=null,token=0,seen=false,drive=false,failed=false,started=false,onChange,video=''
  // API の読み込みは共有し、閉じた映像の open は返答を待たずに終える。
  let connecting=false,waiting=null,readyTimer=0
  function apiReady(api){
    connecting=false
    waiting?.(api)
    waiting=null
  }
  function waitForApi(){
    if(window.YT?.Player)return window.YT
    if(!connecting){
      connecting=true
      youtube().then(apiReady,()=>apiReady(null))
    }
    return new Promise(resolve=>{waiting=resolve})
  }
  function releaseVideo(){
    clearTimeout(readyTimer)
    const active=yt
    yt=null
    try{active?.destroy()}catch{}
    container.replaceChildren()
  }
  // アオの映像同期だけに使用。古いプレーヤーの返答は token で破棄する。
  let follow=false,pending=null,requestedRate=1,requestedPlay=true
  function sendSeek(){
    if(!pending||!seen)return
    pending.sent=performance.now()
    yt.seekTo(pending.time,true)
  }
  function followTime(t,state){
    // バッファ中の時計には移動前の秒が残りうる。停止中のスクラブも受け取る。
    if(state!==1&&state!==2&&state!==0)return null
    if(pending){
      const age=performance.now()-pending.sent
      const gap=Math.abs(t-pending.time)
      // キーフレームへの丸めは実際の再生位置を採用。古い秒が続いたら一度だけ再送。
      if(gap>2.1&&state!==0){
        if(age<1250)return null
        if(!pending.retried){
          pending.retried=true
          sendSeek()
          return null
        }
      }else if(state===0&&gap>2.1&&age<1250)return null
      pending=null
    }
    return t
  }
  const shrink=$('#shrinkAudio'),head=$('#audioHead'),grip=$('#moveAudio')
  let grab=null,custom=false,dragged=false,dock=0
  const resizer=$('#resizeVideo')
  let resizeGrab=null,dragResize=false,restore=null
  function limits(){
    const style=getComputedStyle(panel)
    const inset=name=>parseFloat(style.getPropertyValue('--player-'+name))||0
    return {l:inset('left'),r:innerWidth-inset('right'),t:inset('inset'),b:innerHeight-inset('bottom')}
  }
  function canResize(){
    return !panel.hidden&&panel.classList.contains('video')&&!panel.classList.contains('small')
  }
  function confine(x,y){
    const {l,r,t,b}=panel.classList.contains('video')?limits():{l:6,r:innerWidth-6,t:document.querySelector('header').getBoundingClientRect().bottom+6,b:innerHeight-6}
    const left=Math.max(l,Math.min(x,r-panel.offsetWidth))
    const top=Math.max(t,Math.min(y,b-panel.offsetHeight))
    panel.style.left=left+'px'
    panel.style.top=top+'px'
    panel.style.right='auto'
    custom=true
  }
  function clearSize(){
    resizeGrab=null;dragResize=false;restore=null
    panel.classList.remove('sized')
    panel.style.removeProperty('--movie-width')
    resizer.setAttribute('aria-pressed','false')
    resizer.setAttribute('aria-label','映像を広げる')
  }
  // 左下を引いても右上の位置と映像の上下にある操作帯を保つ。最小表示は常に200角。
  function sizeMovie(p,requested){
    if(!canResize())return
    const {l,r,t,b}=limits()
    const bars=panel.offsetHeight-container.offsetHeight
    const sides=panel.offsetWidth-container.offsetWidth
    const maxWidth=Math.min(r-l,Math.max(200,b-t-bars)*16/9+sides)
    const width=Math.floor(Math.min(maxWidth,Math.max(248,requested)))
    if(!restore)restore={x:p.left,y:p.top,custom}
    panel.style.setProperty('--movie-width',width+'px')
    panel.classList.add('sized')
    resizer.setAttribute('aria-pressed','true')
    resizer.setAttribute('aria-label','映像の大きさを戻す')
    confine(p.right-panel.offsetWidth,p.top)
  }
  function toggleSize(){
    if(!canResize())return
    if(restore){
      const prev=restore
      clearSize()
      if(prev.custom)confine(prev.x,prev.y)
      else reset()
    }else{
      const p=panel.getBoundingClientRect()
      sizeMovie(p,Math.max(p.width*1.55,innerWidth*.69))
    }
  }
  resizer.addEventListener('pointerdown',e=>{
    if(!canResize()||e.button!==0||grab||resizeGrab)return
    dragResize=false
    resizeGrab={id:e.pointerId,x:e.clientX,y:e.clientY,box:panel.getBoundingClientRect()}
    resizer.setPointerCapture(e.pointerId)
    panel.classList.add('holding')
  })
  resizer.addEventListener('pointermove',e=>{
    const s=resizeGrab
    if(!s||s.id!==e.pointerId)return
    const dx=s.x-e.clientX,dy=e.clientY-s.y
    if(!dragResize&&Math.hypot(dx,dy)<4)return
    dragResize=true
    const delta=Math.abs(dx)>=Math.abs(dy)?dx:dy*16/9
    sizeMovie(s.box,s.box.width+delta)
  })
  resizer.onclick=e=>{
    if(e.detail&&dragResize){dragResize=false;return}
    toggleSize()
  }
  resizer.onkeydown=e=>{
    const by={ArrowLeft:32,ArrowDown:32,ArrowRight:-32,ArrowUp:-32}[e.key]
    if(!by||!canResize())return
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
  new ResizeObserver(reshape).observe(container)
  function reset(){
    clearSize()
    panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('right')
    custom=false;dock=0
  }
  function compact(flag){
    const prior=panel.getBoundingClientRect()
    if(flag)clearSize()
    panel.classList.toggle('small',flag)
    resizer.hidden=resizer.disabled=!canResize()
    shrink.setAttribute('aria-pressed',String(flag))
    shrink.title=flag?'通常サイズに戻す':'映像を最小化'
    shrink.setAttribute('aria-label',shrink.title)
    shrink.querySelector('span').textContent=''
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
    compact(!panel.classList.contains('small'))
  }
  head.addEventListener('pointerdown',e=>{
    if(e.button!==0||grab||resizeGrab||e.target.closest('#shrinkAudio,#closeAudio,a'))return
    const p=panel.getBoundingClientRect()
    const handle=e.target.closest('#moveAudio')||head
    handle.setPointerCapture(e.pointerId)
    panel.classList.add('holding')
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
  // 速く動かして指が直前の映像枠を跨いでも、操作中のポインターを埋め込みに渡さない。
  function finishGrip(){
    grab=resizeGrab=null
    panel.classList.remove('holding')
  }
  for(const type of ['pointercancel','lostpointercapture','pointerup'])window.addEventListener(type,e=>{
    if(e.pointerId===grab?.id||e.pointerId===resizeGrab?.id)finishGrip()
  },true)
  window.addEventListener('blur',finishGrip)
  grip.onclick=e=>{
    if(e.detail&&dragged){dragged=false;return}
    dock=(dock+1)%4
    if(!dock){
      if(restore)confine(innerWidth,0)
      else reset()
      return
    }
    confine(dock===3?innerWidth:0,dock>=2?innerHeight:0)
  }
  addEventListener('resize',()=>{
    if(panel.hidden)return
    const p=panel.getBoundingClientRect()
    if(restore)sizeMovie(p,p.width)
    else if(custom)confine(p.left,p.top)
  })
  function close(){
    token++
    waiting?.(null);waiting=null
    const last=record
    record=null
    try{last?.release()}catch{}
    panel.hidden=true
    finishGrip();reset();compact(false)
    $('#switchTune').hidden=true;status.hidden=false
    delete status.dataset.error
    drive=false;seen=false;failed=false;started=false
    follow=false;pending=null;requestedRate=1;requestedPlay=true
    panel.classList.remove('apple','library','expanded','single','video');link.textContent='YouTube で開く ↗'
    onChange=null
    releaseVideo()
    if(last)document.dispatchEvent(new Event('recordingchange'))
    status.textContent=''
    $('#sync').setAttribute('aria-pressed','false')
    $('#music').setAttribute('aria-pressed','false')
  }
  function error(discard=false){
    if(failed)return
    clearTimeout(readyTimer)
    drive=false;failed=true;seen=false
    if(discard)releaseVideo()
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
    follow=!!act?.followSeek
    onChange=act?.update
    const seq=token
    panel.hidden=false
    compact(innerWidth<=760||innerHeight<=545||matchMedia('(pointer:coarse)').matches)
    $('#sourceName').textContent=name
    status.textContent='YouTube に接続中…'
    $(drive?'#sync':'#music').setAttribute('aria-pressed','true')
    watchAt(start)
    const el=document.createElement('div')
    container.append(el)
    try{
      const api=await waitForApi()
      if(seq!==token)return
      if(!api)return error(true)
      const [width,height]=videoBox()
      yt=new api.Player(el,{
        width,height,videoId:id,
        playerVars:{start:Math.floor(start),controls:1,playsinline:1,autoplay:1,origin:location.origin,rel:0},
        events:{
          onReady:e=>{
            if(seq!==token||failed||seen)return
            clearTimeout(readyTimer)
            seen=true;reshape()
            status.textContent='映像の再生ボタンを押してください'
            if(follow){
              sendSeek()
              if(requestedRate!==1&&yt.getAvailablePlaybackRates?.().includes(requestedRate))yt.setPlaybackRate(requestedRate)
              if(!requestedPlay){yt.pauseVideo();return}
            }
            e.target.playVideo()
          },
          onAutoplayBlocked:()=>{if(seq===token&&!failed)status.textContent='映像の再生ボタンを押してください'},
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
      if(!seen&&!failed)readyTimer=setTimeout(()=>{
        if(seq!==token||seen||failed)return
        error(true)
      },16000)
    }catch{if(seq===token)error(true)}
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
      if(!drive||!seen||!yt?.getCurrentTime||!started&&!follow)return null
      try{
        const t=yt.getCurrentTime()
        if(!Number.isFinite(t))return null
        const state=yt.getPlayerState()
        return follow?followTime(t,state):state>=0?t:null
      }catch{error();return null}
    },
    seek(t){
      if(!drive)return
      if(!follow){if(seen)yt?.seekTo(t,true);return}
      pending={time:t,sent:0,retried:false}
      watchAt(t)
      sendSeek()
    },
    play(on){if(follow)requestedPlay=on;if(drive&&seen){if(on)yt.playVideo();else yt.pauseVideo()}},
    speed(r){if(follow)requestedRate=r;if(drive&&seen&&yt.getAvailablePlaybackRates?.().includes(r))yt.setPlaybackRate(r)}
  }
}
