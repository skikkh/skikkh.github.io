// 「歩く」の短押しは通常の移動。上へ滑らせるか長押しで速さを選ぶ。
export const rates=[1,1.25,1.5,2]
export function walkPace(control,pace,change){
  const panel=document.getElementById('speedMenu')
  const toggle=document.getElementById('walkRate')
  const badge=toggle.querySelector('span')
  const choices=[...panel.querySelectorAll('button')]
  let current=0,press=null,consumed=false,hover=-1
  const label=i=>rates[i]+'×'
  function choose(i){
    current=i
    choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
    pace.textContent=badge.textContent=label(i)
    for(const b of [pace,toggle])b.setAttribute('aria-label','歩く速さ '+rates[i]+'倍')
    control.setAttribute('aria-description','歩く速さ '+rates[i]+'倍。上にスライド、長押し、または上矢印で変更')
    change(rates[i])
  }
  choose(0)
  pace.onclick=()=>choose((current+1)%rates.length)
  function preview(i){
    if(hover===i)return
    hover=i
    choices.forEach((el,j)=>el.classList.toggle('over',j===i))
    badge.textContent=label(i<0?current:i)
  }
  function close(){
    if(press)clearTimeout(press.timer)
    press=null
    if(panel.hidden)return
    panel.hidden=true
    preview(-1)
    for(const b of [control,toggle])b.setAttribute('aria-expanded','false')
  }
  function open(keyboard=false){
    const a=control.getBoundingClientRect(),b=panel.parentNode.getBoundingClientRect()
    const right=toggle.getBoundingClientRect().right
    panel.style.left=Math.round((a.left+right)/2-b.left)+'px'
    panel.hidden=false
    for(const btn of [control,toggle])btn.setAttribute('aria-expanded','true')
    if(keyboard)choices[current].focus({preventScroll:true})
  }
  function indexAt(e){
    const rect=choices[0].getBoundingClientRect()
    const step=rect.top-choices[1].getBoundingClientRect().top
    if(step<=0||e.clientX<rect.left-42||e.clientX>rect.right+42||e.clientY>rect.bottom+10)return -1
    return Math.min(choices.length-1,Math.max(0,Math.round((rect.top+rect.height/2-e.clientY)/step)))
  }
  function pick(i,keyboard=false){
    if(i>=0)choose(i)
    close()
    if(keyboard)toggle.focus({preventScroll:true})
  }
  function move(e){
    if(!press||press.id!==e.pointerId)return
    const up=press.y-e.clientY,across=Math.abs(press.x-e.clientX)
    if(panel.hidden&&up>=9&&up>across*.6){
      clearTimeout(press.timer)
      consumed=true
      open()
    }
    if(!panel.hidden){
      if(up>18)press.slide=true
      if(press.slide)preview(indexAt(e))
    }else if(across>24||up< -17){consumed=true;close()}
  }
  function hold(){
    if(!press||!panel.hidden)return
    consumed=true
    open()
  }
  for(const button of [control,toggle]){
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||press)return
      consumed=!panel.hidden
      if(consumed){close();return}
      button.setPointerCapture(e.pointerId)
      // 描画が詰まった時も指を置いた時点から測る。
      const age=performance.now()-e.timeStamp
      const timer=setTimeout(hold,380-(age>=0&&age<2000?age:0))
      press={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,timer,slide:false}
    })
    button.addEventListener('pointermove',move)
    button.addEventListener('pointerup',e=>{
      move(e)
      if(!press||press.id!==e.pointerId)return
      if(e.timeStamp-press.start>=380)hold()
      const slide=press.slide
      clearTimeout(press.timer)
      press=null
      if(slide)pick(indexAt(e))
    })
    for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>{
      if(press?.id===e.pointerId){consumed=true;close()}
    })
    button.addEventListener('contextmenu',e=>e.preventDefault())
    button.addEventListener('click',e=>{
      if(consumed&&(e.detail!==0||e.pointerType)){
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      consumed=false
    },true)
  }
  toggle.onclick=e=>panel.hidden?open(!e.detail):close()
  choices.forEach((el,i)=>el.onclick=e=>pick(i,!e.detail))
  for(const b of [control,toggle])b.addEventListener('keydown',e=>{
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
    if(!panel.hidden&&e.key==='Escape'){
      e.preventDefault();e.stopPropagation();close();toggle.focus({preventScroll:true})
    }else if(['KeyH','KeyM'].includes(e.code))close()
  },true)
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(!panel.contains(e.target)&&!control.contains(e.target)&&!toggle.contains(e.target))close()
  },true)
  for(const type of ['blur','resize','pagehide'])window.addEventListener(type,close)
  document.addEventListener('visibilitychange',close)
  return {close,restore(rate){const i=rates.indexOf(rate);if(i>=0)choose(i)}}
}
