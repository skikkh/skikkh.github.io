import {asset} from './assets.js'
import {acts} from './performance.js'
import {icon} from './icons.js'
const $=q=>document.querySelector(q)
const rates=[1,1.25,1.5,2]
const pad=x=>String(Math.floor(x)).padStart(2,'0')
const clock=t=>pad(t/60)+':'+pad(t%60)
export function shows(world,nav,player,ui){
  const bar=$('#time'),pause=$('#pause'),chapter=$('#chapter')
  const sheet=$('#scenes'),rows=$('#sceneRows')
  function populate(){
    $('#actIcon').replaceChildren(icon(({day:'fountain',night:'rainbow',fire:'fire',drone:'drone'})[active]))
    $('#actName').textContent=act.label
    $('#sceneKicker').textContent=act.label
    $('#sceneTitle').textContent=act.title
    rows.replaceChildren()
    act.cues.forEach(([time,name],index)=>{
      const b=document.createElement('button'),art=new Image(),n=document.createElement('small'),label=document.createElement('strong'),start=document.createElement('time')
      art.alt='';art.loading='lazy';art.width=112;art.height=63
      art.src=asset('views/'+active+'-'+time+'.webp')
      art.addEventListener('error',()=>{art.hidden=true})
      n.textContent=pad(index+1)
      label.textContent=name;start.textContent=clock(time)
      b.append(n,art,label,start,icon('play'))
      b.onclick=()=>{seek(time);sheet.close()}
      rows.append(b)
    })
  }
  function openChapters(){
    if(!active)return
    sheet.showModal()
    chapter.setAttribute('aria-expanded','true')
    const row=rows.children[chapterIndex]
    if(row){row.focus({preventScroll:true});row.scrollIntoView({block:'center'})}
  }
  sheet.addEventListener('close',()=>chapter.setAttribute('aria-expanded','false'))
  sheet.addEventListener('keydown',e=>{
    const keys={ArrowDown:1,ArrowUp:-1,Home:-Infinity,End:Infinity}
    if(!Object.hasOwn(keys,e.key))return
    e.preventDefault()
    const i=[...rows.children].indexOf(document.activeElement)
    rows.children[Math.max(0,Math.min(rows.children.length-1,i+keys[e.key]))]?.focus()
  })
  let active=null,act=null,pos=0,running=false,speed=1,angle=0,stamp=0,requested=0
  let chapterIndex=-1,sec=-1,holdUntil=0
  function run(on){
    if(on&&pos>=act.duration-.01&&!(active==='night'&&player.driving))seek(0)
    running=on
    pause.replaceChildren(icon(on?'pause':'play'))
    pause.setAttribute('aria-label',on?'一時停止':'再生')
    pause.title=on?'一時停止':'再生'
  }
  function rate(r){
    speed=r
    $('#speed').textContent=speed+'×'
    $('#speed').setAttribute('aria-label','再生速度 '+speed+'倍')
    player.speed(speed)
  }
  function progress(){
    if(sec!==Math.floor(pos)){
      sec=Math.floor(pos)
      $('#now').textContent=clock(pos)
      if(player.driving||active==='night'&&player.visible)player.watchAt(pos)
    }
    bar.style.setProperty('--value',pos/act.duration*100+'%')
    bar.value=pos
    bar.setAttribute('aria-valuetext',clock(pos))
    const i=act.cues.findLastIndex(c=>pos>=c[0])
    if(i!==chapterIndex&&i>=0){
      chapterIndex=i
      $('#actNumber').textContent=pad(i+1)
      $('#chapterName').textContent=act.cues[i][1]
      for(let j=0;j<rows.children.length;j++)rows.children[j].setAttribute('aria-current',String(j===i))
    }
  }
  function seek(t){
    pos=Math.max(0,Math.min(act.duration,t))
    player.seek(pos)
    holdUntil=active==='night'?0:performance.now()+450
    progress()
  }
  let selecting=false
  function camera(i,turn=true){
    angle=i
    selecting=true
    try{if(turn)nav.show(active,i)}finally{selecting=false}
    for(let el of document.querySelectorAll('[data-cam]'))el.setAttribute('aria-pressed',String(+el.dataset.cam===i))
  }
  function placed(){
    if(!active||selecting)return
    camera(-1)
    if(nav.spot.mode==='camera')ui.message('定点カメラの向きは固定です。')
  }
  async function start(id,initialTime,initialView){
    const token=++requested
    if(active)return
    const data=acts[id]
    ui.engaged()
    ui.message('ショーを準備しています…',16000)
    nav.stop()
    player.close()
    try{
      if(!await world.shows.play(id,initialTime??0)||token!==requested)return
    }catch{
      if(token!==requested)return
      ui.message('3Dデータを開けなかったため、記録映像を表示します。')
      player.open(data.video,data.by)
      return
    }
    document.body.dataset.act=id
    active=id;act=data;chapterIndex=-1;sec=-1;stamp=0;holdUntil=0
    // 共有リンクで指定された視点は初回の公演にだけ適用。散策中の次の公演は現在地を保つ。
    const requestedView=['front','oblique','above'].indexOf(initialView)
    const here=requestedView<0&&(initialView==='here'||nav.spot.index!==0||nav.moved)
    camera(here?-1:Math.max(0,requestedView))
    pos=({drone:0,day:1.8,night:46,fire:0})[id]
    if(Number.isFinite(initialTime))pos=Math.min(act.duration-.1,Math.max(0,initialTime))
    $('#eventTitle').textContent=act.title
    $('#length').textContent=clock(act.duration)
    videoButton(false)
    bar.max=act.duration
    const marks=$('#marks')
    marks.replaceChildren();populate()
    for(let [s] of act.cues){
      if(!s)continue
      const mark=document.createElement('i')
      mark.style.left=s/act.duration*100+'%';marks.append(mark)
    }
    rate(1);run(true);progress()
    ui.message(here?nav.spot.mode==='camera'?'カメラの向きは固定です。見えないときは「正面」へ。':'現在地から見ています。建物に隠れるときは「正面」へ。':'「現在地」やマップから好きな場所で観覧できます。',3100)
  }
  function exit(){
    requested++
    if(!active)return
    player.close()
    if(sheet.open)sheet.close()
    preview=false;touch=null
    active=null;running=false
    delete document.body.dataset.act
    world.shows.play(null)
    nav.exit()
    ui.message('')
  }
  function step(dt){
    if(!active)return 0
    if(preview)return pos
    if(player.driving){
      const t=player.time()
      if(t!==null&&performance.now()>holdUntil)pos=Math.min(act.duration,Math.max(0,t))
    }else if(running)pos=Math.min(act.duration,pos+dt*speed)
    if(pos>=act.duration&&running){
      run(false)
      if(!player.driving)ui.message('ショーが終わりました。再生ボタンで最初からご覧いただけます。')
    }
    if(stamp!==Math.floor(pos*16)){
      stamp=Math.floor(pos*16)
      progress()
    }
    return pos
  }
  function videoButton(open){
    const b=$('#sync')
    b.querySelector('span').textContent=open?'閉じる':'映像同期'
    b.querySelector('svg').replaceWith(icon(open?'x':'play'))
    b.setAttribute('aria-label',open?'YouTubeの映像と音声を閉じる':'映像同期（YouTubeの映像と音声）')
    b.title=open?'YouTubeの映像と音声を閉じる':'YouTubeの映像と音声に3Dを合わせる'
  }
  function sync(){
    if(!active)return
    if(player.visible){
      player.close();videoButton(false);run(pos<act.duration);return
    }
    if(pos>=act.duration-.01)seek(0)
    rate(1);run(false)
    videoButton(true)
    player.open(act.video,act.by,pos,{
      followSeek:active==='night',
      update(state){
        if(!active)return
        if(state==='play')run(true)
        if(state==='pause'||state==='ended')run(false)
        if(state==='error'||state==='closed'){
          videoButton(state!=='closed')
          run(pos<act.duration)
        }
      }
    })
  }
  function toggle(){
    if(pos>=act.duration-.01)seek(0)
    run(!running)
    player.play(running)
  }
  $('#back').onclick=exit
  $('#restart').onclick=()=>{seek(0);run(true);player.play(true)}
  $('#speed').onclick=()=>{
    rate(rates[(rates.indexOf(speed)+1)%rates.length])
  }
  $('#sync').onclick=sync
  // タッチで動かしている間は3Dを即時プレビューし、離した位置だけを送る。
  let preview=false,touch=null,changed=false
  function scrub(t){
    pos=Math.min(act.duration,Math.max(0,t))
    changed=true
    progress()
  }
  function slide(e){
    if(!preview||touch!==e.pointerId)return
    const b=bar.getBoundingClientRect()
    // つまみは現行CSSの14px。横向きに切り替えた後の幅で読み直す。
    const fraction=(e.clientX-b.left-7)/Math.max(1,b.width-14)
    scrub(Math.round(fraction*act.duration*10)/10)
  }
  function commit(){
    if(!preview)return
    preview=false
    touch=null
    if(changed&&active==='night'&&player.driving)player.seek(pos)
  }
  bar.addEventListener('pointerdown',e=>{
    if(active!=='night'||!player.driving||!e.isPrimary||e.button!==0)return
    preview=true
    changed=false
    if(e.pointerType==='touch'){
      // 携帯でつまみ以外を押して動かすと input が出ない場合がある。
      e.preventDefault()
      touch=e.pointerId
      bar.setPointerCapture(touch)
      slide(e)
    }
  })
  bar.addEventListener('pointermove',slide)
  bar.addEventListener('pointerup',e=>{
    if(!e.isPrimary)return
    slide(e)
    commit()
  })
  for(const type of ['pointercancel','lostpointercapture','blur'])bar.addEventListener(type,commit)
  bar.oninput=()=>{
    if(preview){
      if(touch===null)scrub(+bar.value)
      else bar.value=pos
    }else if(active!=='night'||!player.driving||Math.abs(+bar.value-pos)>.049)seek(+bar.value)
  }
  chapter.onclick=openChapters
  for(let b of document.querySelectorAll('[data-cam]'))b.onclick=()=>camera(+b.dataset.cam)
  pause.onclick=toggle
  addEventListener('keydown',e=>{
    if(!active||document.querySelector('dialog[open]')||e.target.matches('input,select')||e.metaKey||e.ctrlKey)return
    if(e.key==='Escape')exit()
    if(e.code==='KeyC')openChapters()
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
    if(e.code==='KeyL')seek(pos+10)
    if(e.code==='KeyJ')seek(pos-10)
    if(e.code==='Digit0')camera(-1)
    if(['Digit1','Digit2','Digit3'].includes(e.code))camera(Number(e.key)-1)
  })
  return {step,start,placed,exit,get active(){return active},get playing(){return running},get time(){return pos},get index(){return angle}}
}
