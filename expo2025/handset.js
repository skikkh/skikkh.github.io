// 小画面でも同じ操作ボタンと状態を使い、設定を開く間だけ手元にまとめる。
const $=id=>document.getElementById(id)
export function handset(){
  const body=document.body, tray=$('morePanel'), events=$('eventsMenu')
  const match=matchMedia('(max-width:760px), (max-height:545px) and (max-width:1024px)')
  const tools=[['spot','placeTools'],['onFoot','moveTools'],['distance','moveTools'],['navigator','viewTools'],...['dream','music','help','fullscreen'].map(n=>[n,'settingTools'])]
  const keep=tools.map(([name,id])=>{
    const el=$(name),mark=document.createComment(name)
    el.before(mark)
    return [el,mark,$(id)]
  })
  let menu=''
  function display(s){
    menu=s
    tray.hidden=s!=='more'
    events.classList.toggle('expand',s==='events')
    for(const name of ['events','more'])$(name+'Open').setAttribute('aria-expanded',String(name===s))
    if(s)$('weatherClose').click()
  }
  function clear(flag){
    if(flag){
      if(!$('audio').hidden)$('closeAudio').click()
      $('weatherClose').click()
      $('scene').focus({preventScroll:true})
    }
    body.classList.toggle('uncluttered',flag)
    $('reveal').textContent=flag?'画面タップか H キーで操作を表示します':''
    display('')
  }
  function adapt(){
    display('')
    body.classList.toggle('handheld',match.matches)
    if(body.classList.contains('failed'))clear(false)
    for(const [el,mark,to] of keep){
      // ショー中は幻想とヘルプのボタンを元のヘッダーへ戻す。
      if(match.matches&&(!body.dataset.act||to.id!=='settingTools')){
        if(el.parentNode!==to)to.append(el)
      }else if(mark.nextSibling!==el)mark.after(el)
    }
  }
  match.addEventListener('change',adapt)
  new MutationObserver(adapt).observe(body,{attributes:true,attributeFilter:['data-act']})
  adapt()
  for(const name of ['events','more']){
    $(name+'Open').onclick=()=>display(menu===name?'':name)
  }
  $('placeMenu').onclick=()=>display(menu==='more'?'':'more')
  $('hideTools').onclick=()=>clear(true)
  $('cleanView').onclick=()=>clear(true)
  let tap
  $('scene').addEventListener('pointerdown',e=>{
    if(body.classList.contains('uncluttered')&&e.isPrimary&&e.button===0)tap=[e.pointerId,e.clientX,e.clientY]
    else tap=null
  })
  $('scene').addEventListener('pointermove',e=>{
    if(tap&&Math.hypot(e.clientX-tap[1],e.clientY-tap[2])>7)tap=null
  })
  $('scene').addEventListener('pointercancel',()=>{tap=null})
  $('scene').addEventListener('pointerup',e=>{
    if(tap&&e.pointerId===tap[0]&&body.classList.contains('uncluttered')){
      // 同じタップで地面に移動しないよう、散策側で pointerup を処理した後で表示する。
      setTimeout(()=>clear(false),0)
    }
    tap=null
  })
  $('halt').onclick=()=>$('forward').click()
  const track=()=>{
    const active=$('forward').getAttribute('aria-pressed')==='true'
    $('halt').hidden=!active
    $('halt').querySelector('span').textContent=active?$('distance').textContent:''
  }
  new MutationObserver(track).observe($('forward'),{attributes:true,attributeFilter:['aria-pressed']})
  new MutationObserver(track).observe($('distance'),{childList:true})
  track()
  document.addEventListener('pointerdown',e=>{
    if(menu&&!e.target.closest('#morePanel,#eventsMenu,#placeMenu,#eventsOpen,#moreOpen'))display('')
  })
  events.addEventListener('click',e=>{if(e.target.closest('button'))display('')})
  tray.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b&&!['prev','next','haze','labels','pace','closer','farther'].includes(b.id))display('')
  })
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyH'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,textarea,select')&&
        !body.matches('.loading,.failed')&&!body.querySelector('dialog[open]')){
      clear(!body.classList.contains('uncluttered'));e.stopImmediatePropagation();return
    }
    if(e.key==='Escape'&&(menu||body.classList.contains('uncluttered'))){
      clear(false);e.stopImmediatePropagation()
    }
  },true)
  const title=$('title')
  const name=()=>{
    const t=title.textContent
    $('placeMenu').querySelector('span').textContent=t
    $('placeMenu').title=t
  }
  new MutationObserver(name).observe(title,{childList:true,characterData:true,subtree:true})
  name()
}
