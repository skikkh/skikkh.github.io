// tour.js のパッド処理には、最初にパッドを押した指だけを渡す。
// 視点操作を先に始めたときは、この指が非 primary のこともある。
function guardStick(pad){
  if(!pad)return ()=>{}
  let id=null,x,y
  pad.addEventListener('pointerdown',e=>{
    if(document.hidden||e.button!==0||(id!==null&&pad.hasPointerCapture(id))){
      e.stopImmediatePropagation()
      return
    }
    id=e.pointerId;x=e.clientX;y=e.clientY
  },true)
  pad.addEventListener('pointermove',e=>{
    if(id!==e.pointerId||(x===e.clientX&&y===e.clientY)){
      e.stopImmediatePropagation()
      return
    }
    x=e.clientX;y=e.clientY
  },true)
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    pad.addEventListener(type,e=>{
      if(id!==e.pointerId)e.stopImmediatePropagation()
      else id=null
    },true)
  }
  return ()=>{
    if(id===null)return
    const old=id
    id=null
    // 捕捉喪失の通知を待たず、既存の解除処理で移動量とつまみを同時に戻す。
    pad.onpointercancel?.({pointerId:old})
    if(pad.hasPointerCapture(old))pad.releasePointerCapture(old)
  }
}

// 短く押すと従来の「歩く」。長押しから上へ滑らせても、指を離してから選んでもよい。
export function walkPace(control,pace,change){
  const $=id=>document.getElementById(id)
  const stopStick=guardStick($('stick'))
  const panel=$('speedMenu'),rail=$('speedTrack'),range=$('speedRange'),value=$('speedValue')
  const tip=$('paceTip'),more=$('moreOpen')
  const delay=360
  let current=2,press=null,swallow=false,first=2
  let from=control
  function choose(n){
    current=Math.round(Math.min(12,Math.max(1,n))*10)/10
    const label=current+'×'
    value.textContent=pace.textContent=label
    range.value=String(current)
    range.setAttribute('aria-valuetext',current+'倍')
    rail.style.setProperty('--level',((current-1)*100/11)+'%')
    pace.setAttribute('aria-label','歩く速さを変更、現在'+current+'倍')
    control.setAttribute('aria-description','歩く速さ '+current+'倍。長押しして上にスライド、または上矢印キーで変更')
    change(current)
  }
  choose(current)
  function dismiss(){
    if(tip.hidden)return
    tip.hidden=true
    firstHint?.abort()
    firstHint=null
  }
  // 表示できたとき、または先に速さの操作を覚えたときだけ記録する。
  let firstHint=null,hintTimer,hintPending=true
  const hintKey='expo2025.walkHint.1'
  const ready=new MutationObserver(whenReady)
  function learned(){
    if(!hintPending)return
    hintPending=false
    ready.disconnect()
    clearTimeout(hintTimer)
    try{localStorage.setItem(hintKey,'1')}catch{}
  }
  function suggest(){
    if(document.hidden||!hintPending)return
    // 操作を遮っている要素だけを待つ。閉じた先が別の画面なら、そちらを改めて判定。
    const cover=document.querySelector('dialog[open], #morePanel:not([hidden]), #eventsMenu.expand')
    if(cover){
      const attr=cover.id==='morePanel'?'hidden':cover.id==='eventsMenu'?'class':'open'
      return ready.observe(cover,{attributeFilter:[attr]})
    }
    if(document.body.matches('.loading,.failed,.visiting,.riding,.vtol,.uncluttered,[data-act],[data-mode="camera"]')||!control.offsetWidth)
      return ready.observe(document.body,{attributeFilter:['class','data-act','data-mode']})
    if(press){press.retryHint=true;return}
    if(!panel.hidden)return
    try{if(localStorage.getItem(hintKey)){hintPending=false;return}}catch{}
    const a=control.getBoundingClientRect(),b=panel.parentElement.getBoundingClientRect()
    tip.hidden=false
    const cx=(a.left+a.right)/2,half=tip.offsetWidth/2
    const anchor=Math.min(innerWidth-12-half,Math.max(half+12,cx))
    tip.style.left=(anchor-b.left)+'px'
    tip.style.setProperty('--walk-x',(cx-anchor+half)+'px')
    if(!tip.offsetWidth){tip.hidden=true;return}
    learned()
    firstHint=new AbortController()
    const {signal}=firstHint
    const clear=setTimeout(dismiss,7700)
    signal.addEventListener('abort',()=>clearTimeout(clear),{once:true})
    for(const type of ['pointerdown','keydown','wheel','visibilitychange'])
      document.addEventListener(type,e=>{if(!tip.contains(e.target))dismiss()},{capture:true,passive:true,signal})
    window.addEventListener('resize',dismiss,{signal})
    tip.onclick=dismiss
  }
  function whenReady(){
    ready.disconnect()
    clearTimeout(hintTimer)
    if(!hintPending||document.hidden)return
    if(document.body.classList.contains('loading'))return ready.observe(document.body,{attributeFilter:['class']})
    hintTimer=setTimeout(suggest,600)
  }
  try{hintPending=!localStorage.getItem(hintKey)}catch{}
  whenReady()
  function releasePress(){
    const retry=press.retryHint
    press=null
    if(retry)whenReady()
  }
  function setOpen(on){
    for(const b of [control,pace])b.setAttribute('aria-expanded',String(on))
    panel.hidden=!on
  }
  function close(cancel=true){
    if(press){
      const {target,id,timer}=press
      clearTimeout(timer);releasePress();swallow=true
      if(target.hasPointerCapture(id))target.releasePointerCapture(id)
    }
    if(panel.hidden)return
    if(cancel&&current!==first)choose(first)
    setOpen(false)
  }
  function open(button,keyboard=false){
    if(document.hidden)return
    dismiss()
    if(!panel.hidden)return
    // 長押しは、描画の遅れで短いタップを誤認しないよう指を離した時点で確定。
    if(!press)learned()
    from=button
    first=current
    if(more?.getAttribute('aria-expanded')==='true')more.click()
    setOpen(true)
    const a=control.getBoundingClientRect(),b=panel.parentElement.getBoundingClientRect()
    const half=panel.offsetWidth/2
    panel.style.left=(Math.max(12+half,Math.min(innerWidth-half-12,(a.left+a.right)/2))-b.left)+'px'
    if(keyboard)range.focus({preventScroll:true})
  }
  function finish(cancel){
    close(cancel)
    ;(from.offsetWidth?from:control).focus({preventScroll:true})
  }
  function track(e){
    const r=press.rect||=rail.getBoundingClientRect()
    const ratio=(r.bottom-e.clientY)/r.height
    if(Math.abs(e.clientX-(r.left+r.width/2))>Math.max(72,r.width)||e.clientY>r.bottom+23){
      press.valid=false
      if(current!==first)choose(first)
      return
    }
    press.valid=true
    const next=Math.round((1+Math.max(0,Math.min(1,ratio))*11)*10)/10
    if(next!==current)choose(next)
  }
  function hold(){
    if(!press||!panel.hidden)return
    swallow=true
    open(control)
  }
  function move(e){
    if(press?.id!==e.pointerId)return
    if(press.target===range){track(e);return}
    const up=press.y-e.clientY,across=Math.abs(e.clientX-press.x)
    if(!press.raised&&up>=10&&up>across*.6){
      press.raised=true
      clearTimeout(press.timer)
      if(panel.hidden)hold()
    }
    if(!panel.hidden){
      if(up>18)press.slid=true
      if(press.slid)track(e)
    }else if(across>28||up< -20)close()
  }
  for(const target of [control,range]){
    target.addEventListener('pointerdown',e=>{
      if(document.hidden||e.button!==0||(!e.isPrimary&&e.pointerType!=='touch')||press)return
      if(target===control){
        swallow=!panel.hidden
        if(swallow){close();return}
      }else{
        e.preventDefault()
        range.focus({preventScroll:true})
      }
      target.setPointerCapture(e.pointerId)
      press={target,id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,slid:target===range}
      if(target===range)track(e)
      else{
        // 描画が詰まっても、指を置いた時点から測る。
        const age=performance.now()-e.timeStamp
        press.timer=setTimeout(hold,Math.max(0,delay-(age>=0&&age<2000?age:0)))
      }
    })
    target.addEventListener('pointermove',move)
    target.addEventListener('pointerup',e=>{
      if(press?.id!==e.pointerId)return
      move(e)
      if(!press)return
      if(target===control){
        if(e.timeStamp-press.start>=delay)hold()
        else if(!panel.hidden&&!press.raised&&!press.slid){
          // 混雑時に短いタップの pointerup より先に長押しタイマーが発火した。
          close();swallow=false;return
        }
        if(!panel.hidden)learned()
      }
      const {slid,valid,timer}=press
      clearTimeout(timer)
      releasePress()
      if(slid)close(!valid)
    })
    for(const type of ['pointercancel','lostpointercapture'])target.addEventListener(type,e=>{
      if(press?.id===e.pointerId)close()
    })
    target.addEventListener('contextmenu',e=>e.preventDefault())
  }
  control.addEventListener('click',e=>{
    // 操作中の別指のクリックは無視し、長押しの抑止は次の押下で更新する。
    if(document.hidden||(press||swallow)&&(e.detail||e.pointerType)){e.preventDefault();e.stopImmediatePropagation()}
  },true)
  pace.onclick=e=>panel.hidden?open(pace,!e.detail):close()
  control.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown','ContextMenu'].includes(e.key)||e.shiftKey&&e.key==='F10'){
      e.preventDefault();e.stopPropagation();open(control,true)
    }
  })
  range.addEventListener('input',()=>{if(!panel.hidden)choose(range.valueAsNumber)})
  range.addEventListener('keydown',e=>{
    const delta=e.shiftKey?1:.1
    const n={ArrowLeft:current-delta,ArrowDown:current-delta,ArrowRight:current+delta,ArrowUp:current+delta,
      PageUp:current+1,PageDown:current-1,Home:1,End:12}[e.key]
    if(n===undefined&&!['Enter',' '].includes(e.key))return
    e.preventDefault();e.stopPropagation()
    if(n===undefined)finish(false)
    else choose(n)
  })
  document.addEventListener('keydown',e=>{
    if(panel.hidden)return
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(true)}
    else if(e.key==='Tab')close(false)
    else if(['KeyH','KeyM'].includes(e.code))close()
  },true)
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!panel.contains(e.target)&&!control.contains(e.target)&&!pace.contains(e.target))close()
  },true)
  // tour.js の stop() は地図や館への移動でもこの入口を呼ぶ。
  // メニュー単独の開閉では、もう一方の指による歩行を止めない。
  function stop(){
    stopStick()
    close()
  }
  function suspend(){
    stop()
    ready.disconnect()
    clearTimeout(hintTimer)
    dismiss()
  }
  for(const type of ['blur','resize','orientationchange'])window.addEventListener(type,stop)
  window.addEventListener('pagehide',suspend)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend()
    else if(hintPending)whenReady()
  })
  return {close:stop,restore(rate){
    if(!Number.isFinite(rate)||rate<1||rate>12)return
    choose(rate)
    if(current!==2)learned()
  }}
}
