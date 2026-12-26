import {nearFrance} from './france-walk.js'
import {icon} from './icons.js'

// 屋外のカメラと操作状態を保ち、入館中だけ展示動線に乗せる。
export function galleryTour(world,nav,canvas,message){
  const el=name=>document.getElementById(name)
  const button=el('enterFrance'),tray=el('gallery'),exit=el('exitFrance')
  const select=el('galleryStop'),slider=el('galleryTrack'),play=el('galleryPlay')
  const back=el('galleryPrev'),next=el('galleryNext')
  let visit,generation=0,s=0,index=-1,playing=false,fixed,anchor
  let yaw=0,pitch=0,previous
  let resume=0
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
  const deltaAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))
  function toggle(value){
    playing=value
    const reset=visit&&s>=visit.length
    play.replaceChildren(icon(value?'pause':reset?'restart':'play'))
    play.setAttribute('aria-label',value?'一時停止':reset?'入口からもう一度':'自動で進む')
  }
  function mark(){
    slider.value=Math.round(10000*s/visit.length)
    const i=Math.max(0,visit.route.findLastIndex(r=>r.s<=s+.001))
    back.disabled=i===0&&s<.01
    if(index===i)return
    index=i
    el('galleryIndex').textContent=String(i+1).padStart(2,'0')+' / '+visit.route.length
    select.value=i
    next.disabled=i===visit.route.length-1
    slider.setAttribute('aria-valuetext',visit.route[i].name)
  }
  function seek(at,still=false){
    s=clamp(at,0,visit.length)
    index=-1;mark()
    fixed=still&&visit.views.find(v=>Math.abs(v.s-s)<.001)
    yaw=pitch=resume=0
    previous=undefined
    toggle(false)
  }
  function jump(i){
    const item=visit.route[i]
    if(item)seek(item.s,true)
  }
  // 自由歩行と案内で扉・反射用バッファを共有。読込中の切替でも同じ近景を二重に開かない。
  // 読込は1回ごとに中断できる。離れた後に解決・失敗した古い読込は、次の入場の状態に触れない。
  let session=null,opening=null,walking=false,retry=0,now=0
  async function load(own){
    const {signal}=own.control
    try{
      const {openFrance}=await import('./interieur.js')
      if(signal.aborted)return null
      const v=await openFrance(world,{mobile:innerWidth<800||navigator.maxTouchPoints>1,signal})
      if(signal.aborted){v?.leave();return null}
      return session=v
    }catch(e){
      if(signal.aborted)return null
      retry=now+3
      throw e
    }finally{if(opening===own)opening=null}
  }
  function prepare(){
    if(session)return Promise.resolve(session)
    if(!opening){
      const own=opening={control:new AbortController()}
      own.ready=load(own)
    }
    return opening.ready
  }
  // 案内と自由歩行のどちらも使わなくなった時だけ、読込中でもその場で手放す。
  function release(){
    if(walking||visit||button.disabled)return
    opening?.control.abort()
    opening=null
    session?.leave()
    session=null
  }
  function walk(time){
    now=time
    if(visit)return
    walking=nav.focus.mode==='walk'&&nearFrance(nav.focus.base,walking)
    if(!walking){release();return}
    if(!session){
      if(!opening&&time>=retry)prepare().catch(e=>{
        console.warn(e)
        if(walking)message('フランス館を再読み込みしています')
      })
      return
    }
    world.camera.near=.039
    world.camera.updateProjectionMatrix()
    session.update(time,null)
  }
  function leave(){
    generation++
    button.disabled=false
    if(!visit){release();return}
    visit=null;anchor=null;previous=null
    release()
    tray.hidden=true
    tray.querySelector('details').open=false
    document.body.classList.remove('visiting')
    nav.stop()
    button.focus({preventScroll:true})
  }
  function place(spot){
    walking=false
    retry=0
    leave()
    button.hidden=!(spot.mode==='walk'&&(spot.code==='P12'||spot.index===4))
  }
  async function enter(stop){
    if(visit||button.hidden||button.disabled)return
    button.disabled=true
    nav.stop()
    const seq=++generation
    try{
      const v=await prepare()
      if(seq!==generation||!v)return
      visit=v
      visit.reset()
      world.post.lens.value=0
      world.post.focus.set(0,0)
      nav.stop()
      document.body.classList.add('visiting')
      tray.hidden=false
      select.replaceChildren(...v.route.map((r,i)=>new Option(r.name,i)))
      jump(clamp(Math.floor(stop||1),1,v.route.length)-1)
      if(!stop)toggle(true)
      canvas.focus({preventScroll:true})
    }catch(e){if(seq!==generation)return;console.warn(e);leave();message('館内の読み込みができませんでした。もう一度お試しください')}
    finally{if(seq===generation)button.disabled=false}
  }
  function frame(dt,time){
    try{
      const {route,length}=visit
      if(playing){
        const stair=s>=route[10].s&&s<route[11].s
        const speed=stair?.5:s<route[1].s?1.25:1.44
        fixed=null
        resume=Math.min(1,resume+dt*1.5)
        s=Math.min(length,s+speed*dt*resume)
        mark()
        if(s>=length)toggle(false)
      }
      const {p,t,fov}=fixed||visit.viewpoint(s)
      if(fixed?.name==='吹き抜け')t[1]=visit.orbHeight()
      const x=t[0]-p[0],y=t[1]-p[1],z=t[2]-p[2]
      const a=Math.atan2(x,-z),b=Math.atan2(y,Math.hypot(x,z))
      if(!previous)previous={a,b}
      const k=1-Math.exp(-dt*7.8)
      previous.a+=deltaAngle(a-previous.a)*k
      previous.b+=(b-previous.b)*k
      // 定点と動線の位置が異なるので外壁を横切る補間はしない。
      const h=previous.a+yaw,r=clamp(previous.b+pitch,-1.47,1.47)
      const v=Math.cos(r)*3.3
      const f=fov+clamp(1-world.camera.aspect,0,.55)*(fov>=85?46:32)
      world.aim(p,[p[0]+Math.sin(h)*v,p[1]+Math.sin(r)*3.3,p[2]-Math.cos(h)*v],f)
      world.camera.near=.039
      world.camera.updateProjectionMatrix()
      visit.update(time,s)
    }catch(e){console.warn(e);leave();message('館外の視点に戻りました')}
  }
  button.onclick=()=>enter()
  exit.onclick=leave
  back.onclick=()=>jump(Math.max(0,index-1))
  next.onclick=()=>jump(index+1)
  select.onchange=()=>jump(+select.value)
  slider.oninput=()=>seek(slider.value/10000*visit.length)
  play.onclick=()=>{
    if(!playing&&s>=visit.length)seek(0)
    if(!playing){yaw=pitch=resume=0}
    toggle(!playing)
  }
  for(const kind of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel']){
    canvas.addEventListener(kind,e=>{
      if(!visit)return
      e.stopImmediatePropagation()
      if(kind==='wheel'){
        e.preventDefault()
        seek(s+clamp(e.deltaY*.011,-1.5,1.5));return
      }
      if(!e.isPrimary)return
      if(kind==='pointerdown'){
        canvas.setPointerCapture(e.pointerId)
        anchor=[e.clientX,e.clientY]
        tray.querySelector('details').open=false
      }else if(kind==='pointermove'&&anchor){
        const k=1.47/Math.max(375,innerHeight)
        yaw-=(e.clientX-anchor[0])*k
        pitch=clamp(pitch+(e.clientY-anchor[1])*k,-1.52,1.52)
        anchor=[e.clientX,e.clientY]
      }else anchor=null
    },{capture:true,passive:false})
  }
  addEventListener('keydown',e=>{
    if(!visit||e.ctrlKey||e.metaKey||e.altKey)return
    e.stopImmediatePropagation()
    if(e.key==='Escape'){leave();return}
    if(e.target.matches('select,input,button,summary'))return
    if(e.key==='ArrowRight')next.click()
    else if(e.key==='ArrowLeft')back.click()
    else if(e.code==='Space')play.click()
    else if(e.key==='ArrowUp'||e.code==='KeyW')seek(s+.46)
    else if(e.key==='ArrowDown'||e.code==='KeyS')seek(s-.46)
    else return
    e.preventDefault()
  },true)
  return {place,enter,frame,walk,get active(){return !!visit}}
}
