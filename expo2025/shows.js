import {asset} from './assets.js'
import {acts} from './performance.js'
import {icon} from './icons.js'
const $=q=>document.querySelector(q)
const rates=[1,1.25,1.5,2]
const pad=x=>String(Math.floor(x)).padStart(2,'0')
const clock=t=>pad(t/60)+':'+pad(t%60)
// Three.js は非表示の子にも行列更新を伝える。公演用の舞台だけ、再表示時にまとめて反映する。
function deferHiddenStage(stage){
  if(!stage)return
  const update=stage.updateMatrixWorld
  stage.updateMatrixWorld=function(force){
    if(this.visible)return update.call(this,force)
    if(force)this.matrixWorldNeedsUpdate=true
  }
}
export function shows(world,nav,player,ui){
  deferHiddenStage(world.shows.stage)
  const bar=$('#time'),pause=$('#pause'),chapter=$('#chapter')
  const sheet=$('#scenes'),rows=$('#sceneRows')
  // 一覧は直前の公演の一組だけ。画像の取得に失敗した場合は次の入場で作り直す。
  let listed=null,pauseIcon
  function populate(){
    if(listed===act)return
    listed=act
    $('#actIcon').replaceChildren(icon(({blue:'blue',day:'fountain',night:'rainbow',fire:'fire',drone:'drone'})[active]))
    $('#actName').textContent=act.label
    $('#sceneKicker').textContent=act.label
    $('#sceneTitle').textContent=act.title
    rows.replaceChildren()
    act.cues.forEach(([time,name],index)=>{
      const b=document.createElement('button'),art=new Image(),n=document.createElement('small'),label=document.createElement('strong'),start=document.createElement('time')
      art.alt='';art.loading='lazy';art.width=112;art.height=63
      if(active!=='blue')art.src=asset('views/'+active+'-'+time+'.webp')
      art.addEventListener('error',()=>{art.hidden=true;if(art.isConnected)listed=null})
      n.textContent=pad(index+1)
      label.textContent=name;start.textContent=clock(time)
      if(active==='blue')b.append(n,label,start,icon('play'))
      else b.append(n,art,label,start,icon('play'))
      b.onclick=()=>{seek(time);sheet.close()}
      rows.append(b)
    })
    const marks=$('#marks')
    marks.replaceChildren()
    for(const [s] of act.cues){
      if(!s)continue
      const mark=document.createElement('i')
      mark.style.left=s/act.duration*100+'%';marks.append(mark)
    }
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
  const fountain=()=>active==='night'||active==='day'
  function run(on){
    if(on&&pos>=act.duration-.01&&!(fountain()&&player.driving))seek(0)
    running=on
    if(pauseIcon===on)return
    pauseIcon=on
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
      const label=clock(pos)
      $('#now').textContent=label
      bar.setAttribute('aria-valuetext',label)
      if(player.driving||fountain()&&player.visible&&$('#audio').classList.contains('video'))player.watchAt(pos)
    }
    bar.style.setProperty('--value',pos/act.duration*100+'%')
    bar.value=pos
    const i=act.cues.findLastIndex(c=>pos>=c[0])
    if(i!==chapterIndex&&i>=0){
      if(chapterIndex<0){
        for(const row of rows.children)row.setAttribute('aria-current','false')
      }else rows.children[chapterIndex].setAttribute('aria-current','false')
      rows.children[i].setAttribute('aria-current','true')
      chapterIndex=i
      $('#actNumber').textContent=pad(i+1)
      $('#chapterName').textContent=act.cues[i][1]
    }
  }
  function seek(t){
    pos=Math.max(0,Math.min(act.duration,t))
    player.seek(pos)
    holdUntil=fountain()?0:performance.now()+450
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
    camera(-1,active!=='blue')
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
      if(!data.video){ui.message('展示飛行を開始できませんでした。');return}
      ui.message('3Dデータを開けなかったため、記録映像を表示します。')
      player.open(data.video,data.by)
      return
    }
    document.body.dataset.act=id
    active=id;act=data;chapterIndex=-1;sec=-1;stamp=0;holdUntil=0
    // 共有リンクで指定された視点は初回の公演にだけ適用。散策中の次の公演は現在地を保つ。
    const requestedView=['front','oblique','above'].indexOf(initialView)
    const defaultRoof=id==='blue'&&nav.spot.index===2&&!nav.moved
    const here=requestedView<0&&(initialView==='here'||nav.spot.index!==0&&!defaultRoof||nav.moved)
    camera(here?-1:Math.max(0,requestedView),id!=='blue'||!here)
    pos=({blue:9,drone:0,day:1.8,night:46,fire:0})[id]
    if(Number.isFinite(initialTime))pos=Math.min(act.duration-.1,Math.max(0,initialTime))
    $('#eventTitle').textContent=act.title
    $('#length').textContent=clock(act.duration)
    videoButton(false)
    bar.max=act.duration
    populate()
    rate(1);run(true);progress()
    if(id==='blue'){
      ui.message(here?'南の空から飛来します。見えないときは「正面」へ。':'南の空から飛来します。ドラッグで見回せます。',4200)
      return
    }
    ui.message(here?nav.spot.mode==='camera'?'カメラの向きは固定です。見えないときは「正面」へ。':'現在地から見ています。建物に隠れるときは「正面」へ。':'「現在地」やマップから好きな場所で観覧できます。',3100)
  }
  function exit(){
    requested++
    if(!active)return
    player.close()
    stopWatching()
    if(sheet.open)sheet.close()
    active=null;running=false
    delete document.body.dataset.act
    world.shows.play(null)
    nav.exit()
    ui.message('')
  }
  function step(dt){
    if(!active)return 0
    if(drag||suspended)return pos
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
  // app.js が描画を止める間は同期映像も止める。地図と非表示の両方が解けてから戻す。
  let unwatch=null,suspended=false,resume=false
  function stopWatching(){
    unwatch?.()
    unwatch=null
    suspended=resume=false
    commit()
  }
  function endSync(error=false){
    stopWatching()
    videoButton(error)
    run(pos<act.duration)
  }
  function watchPlayback(){
    const panels=[...document.querySelectorAll('#guide,#broadcast,#film,#notes,#soundtrack')]
    const controller=new AbortController(),options={signal:controller.signal}
    let away=false
    function check(){
      if(!player.driving){endSync();return}
      commit()
      const blocked=away||document.hidden||panels.some(p=>p.open)
      if(blocked===suspended)return
      suspended=blocked
      if(blocked){
        resume=running
        run(false)
        player.play(false)
      }else if(resume){
        resume=false
        player.play(true)
      }
    }
    const observer=new MutationObserver(check)
    for(const panel of panels)observer.observe(panel,{attributeFilter:['open']})
    // アプリから直接 player.close() した場合は closed 通知がない。
    observer.observe($('#audio'),{attributeFilter:['hidden']})
    document.addEventListener('visibilitychange',check,options)
    addEventListener('pagehide',()=>{away=true;check()},options)
    addEventListener('pageshow',()=>{away=false;check()},options)
    if(active==='night'){
      // iframe にフォーカスが移るだけでも blur は発生する。ドラッグのみ終了。
      addEventListener('blur',commit,options)
      addEventListener('pointerup',endDrag,options)
      addEventListener('pointercancel',endDrag,options)
    }
    unwatch=()=>{controller.abort();observer.disconnect()}
    check()
  }
  function sync(){
    if(!active||!act.video)return
    if(player.visible){player.close();endSync();return}
    if(unwatch)stopWatching()
    if(pos>=act.duration-.01)seek(0)
    rate(1);run(false)
    videoButton(true)
    player.open(act.video,act.by,pos,{
      followSeek:fountain(),
      update(state){
        if(!active)return
        if(suspended&&state==='play'){player.play(false);return}
        if(state==='ended')resume=false
        if(state==='play')run(true)
        if(state==='pause'||state==='ended')run(false)
        if(state==='error'||state==='closed')endSync(state==='error')
      }
    })
    if(fountain()&&player.driving)watchPlayback()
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
  let drag=null
  function scrub(t){
    pos=Math.min(act.duration,Math.max(0,t))
    drag.changed=true
    progress()
  }
  function slide(e){
    if(!drag?.touch||drag.id!==e.pointerId)return
    const b=bar.getBoundingClientRect()
    // つまみは現行CSSの14px。横向きに切り替えた後の幅で読み直す。
    const fraction=(e.clientX-b.left-7)/Math.max(1,b.width-14)
    scrub(Math.round(fraction*act.duration*10)/10)
  }
  function commit(){
    if(!drag)return
    const {id,changed}=drag
    drag=null
    try{if(bar.hasPointerCapture?.(id))bar.releasePointerCapture(id)}catch{ /* 画面退避で既に解放済み */ }
    if(changed&&active==='night'&&player.driving)player.seek(pos)
  }
  function endDrag(e){
    if(!drag||drag.id!==e.pointerId)return
    if(e.type==='pointerup')slide(e)
    commit()
  }
  bar.addEventListener('pointerdown',e=>{
    if(active!=='night'||!player.driving||!e.isPrimary||e.button!==0)return
    commit()
    drag={id:e.pointerId,touch:e.pointerType==='touch',changed:false}
    if(drag.touch){
      // 携帯でつまみ以外を押して動かすと input が出ない場合がある。
      try{bar.setPointerCapture(drag.id)}catch{drag=null;return}
      e.preventDefault()
      slide(e)
    }
  })
  bar.addEventListener('pointermove',slide)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(type,endDrag)
  bar.addEventListener('blur',commit)
  bar.oninput=()=>{
    if(!active)return
    if(drag){
      if(!drag.touch)scrub(+bar.value)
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
