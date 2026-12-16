// 「歩く」の短押しは従来の着地・自動歩行。長押しは速度だけを変え、移動を始めない。
export function walkPace(control,pace,change){
  const panel=document.getElementById('speedMenu')
  const choices=[...panel.querySelectorAll('button')]
  const rates=choices.map(el=>Number(el.value))
  const badge=control.querySelector('.speedValue')
  let current=1,press=null,consumed=false
  function choose(index){
    current=index
    const label=rates[index]+'×'
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    pace.textContent=badge.textContent=label
    pace.setAttribute('aria-label','歩く速さ '+rates[index]+'倍')
    control.classList.toggle('paced',rates[index]!==1)
    control.setAttribute('aria-description','歩く速さ '+rates[index]+'倍。長押し、または上矢印キーで変更')
    change(rates[index])
  }
  choose(1)
  // 「…」にもある倍率ボタンの短押し操作を維持する。
  pace.onclick=()=>choose(current===rates.length-1?1:current+1)
  function preview(index){
    choices.forEach((el,i)=>el.classList.toggle('over',i===index))
  }
  function close(focus=false){
    if(press)clearTimeout(press.timer)
    press=null
    if(panel.hidden)return
    panel.hidden=true
    control.setAttribute('aria-expanded','false')
    if(focus)control.focus({preventScroll:true})
  }
  function open(keyboard=false){
    preview(-1)
    panel.hidden=false
    control.setAttribute('aria-expanded','true')
    if(keyboard)choices[current].focus({preventScroll:true})
  }
  function indexAt(e){
    // 捕捉中は常に「歩く」に届くため、最終座標で選ぶ。
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('button')
    return choices.indexOf(hit)
  }
  function pick(index,keyboard=false){
    if(index<0)return
    choose(index)
    close(keyboard)
  }
  control.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    consumed=!panel.hidden
    if(consumed){close();return}
    control.setPointerCapture(e.pointerId)
    const timer=setTimeout(()=>{
      consumed=true
      open()
    },400)
    press={id:e.pointerId,x:e.clientX,y:e.clientY,timer}
  })
  control.addEventListener('pointermove',e=>{
    if(!press||press.id!==e.pointerId)return
    if(!panel.hidden)preview(indexAt(e))
    else if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>13){
      consumed=true
      close()
    }
  })
  control.addEventListener('pointerup',e=>{
    if(!press||press.id!==e.pointerId)return
    clearTimeout(press.timer)
    press=null
    if(!panel.hidden)pick(indexAt(e))
  })
  for(const type of ['pointercancel','lostpointercapture'])control.addEventListener(type,e=>{
    if(press?.id===e.pointerId){consumed=true;close()}
  })
  control.addEventListener('contextmenu',e=>e.preventDefault())
  control.addEventListener('click',e=>{
    if(consumed&&e.detail!==0){
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    consumed=false
  },true)
  choices.forEach((el,i)=>el.onclick=e=>pick(i,e.detail===0))
  control.addEventListener('keydown',e=>{
    if(['ArrowUp','ArrowDown','ContextMenu'].includes(e.key)||e.shiftKey&&e.key==='F10'){
      e.preventDefault();e.stopPropagation()
      open(true)
    }
  })
  panel.addEventListener('keydown',e=>{
    const i=choices.indexOf(e.target)
    const to={ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:choices.length-1}[e.key]
    if(to===undefined)return
    e.preventDefault();e.stopPropagation()
    choices[Math.max(0,Math.min(choices.length-1,to))].focus({preventScroll:true})
  })
  document.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
    else if(['KeyH','KeyM'].includes(e.code))close()
  },true)
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!panel.contains(e.target)&&!control.contains(e.target))close()
  },true)
  for(const type of ['blur','resize','pagehide'])window.addEventListener(type,()=>close())
  document.addEventListener('visibilitychange',()=>close())
  return ()=>close()
}
