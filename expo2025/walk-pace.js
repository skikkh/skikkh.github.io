// 短く押すと従来の「歩く」。長押しから上へ滑らせても、指を離してから選んでもよい。
export function walkPace(control,pace,change){
  const $=id=>document.getElementById(id)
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
  // 初回だけ、表示できたときにフラグを一つ記録。保存不可でも散策には影響しない。
  let firstHint=null
  const hintKey='expo2025.walkHint.1'
  function suggest(){
    if(document.hidden||document.body.matches('.loading,.failed,.visiting,.riding,.uncluttered,[data-act]'))return
    if(!panel.hidden||press||!control.offsetWidth||document.querySelector('dialog[open], #morePanel:not([hidden]), #eventsMenu.expand'))return
    try{if(localStorage.getItem(hintKey))return}catch{}
    const a=control.getBoundingClientRect(),b=panel.parentElement.getBoundingClientRect()
    tip.hidden=false
    const cx=(a.left+a.right)/2,half=tip.offsetWidth/2
    const anchor=Math.min(innerWidth-12-half,Math.max(half+12,cx))
    tip.style.left=(anchor-b.left)+'px'
    tip.style.setProperty('--walk-x',(cx-anchor+half)+'px')
    if(!tip.offsetWidth){tip.hidden=true;return}
    try{localStorage.setItem(hintKey,'1')}catch{}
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
    if(document.body.classList.contains('loading'))return
    ready.disconnect()
    if(document.hidden)document.addEventListener('visibilitychange',suggest,{once:true})
    else setTimeout(suggest,600)
  }
  const ready=new MutationObserver(whenReady)
  ready.observe(document.body,{attributeFilter:['class']})
  whenReady()
  function setOpen(on){
    for(const b of [control,pace])b.setAttribute('aria-expanded',String(on))
    panel.hidden=!on
  }
  function close(cancel=true){
    if(press){clearTimeout(press.timer);press=null;swallow=true}
    if(panel.hidden)return
    if(cancel&&current!==first)choose(first)
    setOpen(false)
  }
  function open(button,keyboard=false){
    dismiss()
    if(!panel.hidden)return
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
    if(panel.hidden&&up>=10&&up>across*.6){
      clearTimeout(press.timer)
      hold()
    }
    if(!panel.hidden){
      if(up>18)press.slid=true
      if(press.slid)track(e)
    }else if(across>28||up< -20)close()
  }
  for(const target of [control,range]){
    target.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||press)return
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
      if(target===control&&e.timeStamp-press.start>=delay)hold()
      const {slid,valid,timer}=press
      clearTimeout(timer)
      press=null
      if(slid)close(!valid)
    })
    for(const type of ['pointercancel','lostpointercapture'])target.addEventListener(type,e=>{
      if(press?.id===e.pointerId)close()
    })
    target.addEventListener('contextmenu',e=>e.preventDefault())
  }
  control.addEventListener('click',e=>{
    if(swallow&&(e.detail||e.pointerType)){e.preventDefault();e.stopImmediatePropagation()}
    swallow=false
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
  for(const type of ['blur','resize','pagehide'])window.addEventListener(type,()=>close())
  document.addEventListener('visibilitychange',()=>close())
  return {close,restore(rate){if(Number.isFinite(rate)&&rate>=1&&rate<=12)choose(rate)}}
}
