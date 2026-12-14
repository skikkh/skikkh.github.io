import {acts} from './performance.js'
import {icon} from './icons.js'
const $=q=>document.querySelector(q)
const pad=x=>String(Math.floor(x)).padStart(2,'0')
const clock=t=>pad(t/60)+':'+pad(t%60)
export function shows(world,nav,player,ui){
  const bar=$('#time'),pause=$('#pause'),chapter=$('#chapter')
  let active=null,act=null,pos=0,running=false,speed=1,angle=0,stamp=0,requested=0
  let chapterIndex=-1,sec=-1,holdUntil=0
  function run(on){
    if(on&&pos>=act.duration-.01)seek(0)
    running=on
    pause.replaceChildren(icon(on?'pause':'play'))
    pause.setAttribute('aria-label',on?'一時停止':'再生')
    pause.title=on?'一時停止':'再生'
  }
  function rate(r){
    speed=r
    $('#speed').textContent=speed+'×'
    player.speed(speed)
  }
  function progress(){
    if(sec!==Math.floor(pos)){
      sec=Math.floor(pos)
      $('#now').textContent=clock(pos)
      if(player.driving)player.watchAt(pos)
    }
    bar.style.setProperty('--value',pos/act.duration*100+'%')
    bar.value=pos
    bar.setAttribute('aria-valuetext',clock(pos))
    const i=act.cues.findLastIndex(c=>pos>=c[0])
    if(i!==chapterIndex&&i>=0){
      chapterIndex=i
      chapter.value=String(act.cues[i][0])
      $('#chapterName').textContent=act.cues[i][1]
      $('#eventMeta').textContent=act.label+'　/　3D再構成　・　'+act.cues[i][1]
    }
  }
  function seek(t){
    pos=Math.max(0,Math.min(act.duration,t))
    player.seek(pos)
    holdUntil=performance.now()+450
    progress()
  }
  function camera(i){
    angle=i
    nav.show(active,i)
    for(let el of document.querySelectorAll('[data-cam]'))el.setAttribute('aria-pressed',String(+el.dataset.cam===i))
  }
  async function start(id){
    const token=++requested
    if(active)return
    const data=acts[id]
    ui.engaged()
    ui.message('ショーを準備しています…',16000)
    nav.stop()
    player.close()
    try{
      if(!await world.shows.play(id)||token!==requested)return
    }catch{
      if(token!==requested)return
      ui.message('3Dデータを開けなかったため、記録映像を表示します。')
      player.open(data.video,data.by)
      return
    }
    document.body.dataset.act=id
    active=id;act=data;chapterIndex=-1;sec=-1;stamp=0;holdUntil=0
    camera(0)
    pos=({drone:40,day:1.8,night:46,fire:0})[id]
    $('#eventTitle').textContent=act.title
    $('#length').textContent=clock(act.duration)
    $('#sync span').textContent='映像と同期'
    bar.max=act.duration
    const marks=$('#marks')
    marks.replaceChildren();chapter.replaceChildren()
    for(let [s,name] of act.cues){
      const option=new Option(clock(s)+'　'+name,s)
      chapter.append(option)
      if(!s)continue
      const mark=document.createElement('i')
      mark.style.left=s/act.duration*100+'%';marks.append(mark)
    }
    rate(1);run(true);progress()
    ui.message('「映像と同期」で記録映像の音声も楽しめます。',2800)
  }
  function exit(){
    requested++
    if(!active)return
    player.close()
    active=null;running=false
    delete document.body.dataset.act
    world.shows.play(null)
    nav.exit()
    ui.message('')
  }
  function step(dt){
    if(!active)return 0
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
  function sync(){
    if(!active)return
    if(player.visible){
      player.close();$('#sync span').textContent='映像と同期';run(pos<act.duration);return
    }
    if(pos>=act.duration-.01)seek(0)
    rate(1);run(false)
    $('#sync span').textContent='同期を終了'
    player.open(act.video,act.by,pos,{
      update(state){
        if(!active)return
        if(state==='play')run(true)
        if(state==='pause'||state==='ended')run(false)
        if(state==='error'||state==='closed'){
          $('#sync span').textContent=state==='closed'?'映像と同期':'映像を閉じる'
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
    const rates=player.driving?[1,1.5,2,.5]:[1,1.5,2,4,.5]
    rate(rates[(rates.indexOf(speed)+1)%rates.length])
  }
  $('#sync').onclick=sync
  bar.oninput=()=>seek(+bar.value)
  chapter.onchange=()=>{seek(+chapter.value);chapter.blur()}
  for(let b of document.querySelectorAll('[data-cam]'))b.onclick=()=>camera(+b.dataset.cam)
  pause.onclick=toggle
  addEventListener('keydown',e=>{
    if(!active||document.querySelector('dialog[open]')||e.target.matches('input,select')||e.metaKey||e.ctrlKey)return
    if(e.key==='Escape')exit()
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
    if(e.code==='KeyL')seek(pos+10)
    if(e.code==='KeyJ')seek(pos-10)
    if(['Digit1','Digit2','Digit3'].includes(e.code))camera(Number(e.key)-1)
  })
  return {step,start,exit,get active(){return active},get playing(){return running},get time(){return pos},get index(){return angle}}
}
