import {icon} from './icons.js'
import {phases,clockText} from './weather.js'
const $=q=>document.querySelector(q)
const hours=h=>Math.max(4,Math.min(21,Math.round(h*4)/4))
export function skyClock(world,nav,message){
  const sun=$('#daylight'),dream=$('#dream'),popup=$('#weather'),bar=$('#hour'),run=$('#sundown')
  const cloud=$('#skyShape')
  cloud.value=world.light.cloudShape(new URLSearchParams(location.search).get('cloud')||'auto')
  cloud.onchange=()=>{cloud.value=world.light.cloudShape(cloud.value)}
  cloud.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()}
  let realUntil=0,pendingPlay=false,held=false,changing=false
  let ticket=0,hour=12,wet=false,magic=false,flowing=false,count=0
  const limit=Number(bar.max),secondsPerHour=38
  const preset=[]
  function paint(){
    cloud.disabled=magic||hour<5.25||hour>=19.25
    const clock=clockText(realUntil?Math.floor(hour*60+.00001)/60:hour)
    $('#hourValue').textContent=magic?'幻想の夜':clock
    sun.querySelector('span').textContent=magic?'夜景':clock
    sun.querySelector('svg').replaceWith(icon(magic||hour<5.25||hour>=19.25?'moon':wet?'rain':hour<8||hour>=16.5?'sunset':'sun'))
    sun.setAttribute('aria-label','時刻と天気　'+(magic?'幻想の夜':clock)+(wet?' 雨上がり':' 晴れ'))
    bar.value=hour
    bar.setAttribute('aria-valuetext',clock)
    dream.setAttribute('aria-pressed',String(magic))
    dream.title=magic?'元の空に戻る':'幻想の夜景に切り替える'
    for(let b of preset)b.setAttribute('aria-pressed',String(!magic&&Math.abs(hour-b.dataset.hour)<.126))
    $('#dry').setAttribute('aria-pressed',String(!wet))
    $('#rain').setAttribute('aria-pressed',String(wet))
    run.disabled=!flowing&&hour>=limit&&!magic
    run.title=run.disabled?'21時に到達しました。早い時刻を選ぶと再開できます。':'選んだ時刻から21時まで'
    run.setAttribute('aria-pressed',String(flowing))
    run.replaceChildren(icon(flowing?'pause':'play'),document.createTextNode(flowing?'時間を止める':'時間を進める'))
  }
  function close(){
    popup.hidden=true
    sun.setAttribute('aria-expanded','false')
  }
  async function change(h=hour,r=wet,m=false,play=false,dawn=false){
    const token=++ticket
    const toggle=magic!==m,keepDawn=realUntil>0&&!dawn&&!toggle&&h===hour
    // 空の読込中に天気を続けて選んでも、直前の再生指定を引き継ぐ。
    pendingPlay=keepDawn&&play
    flowing=false;changing=true
    try{
      await world.light.setTime(h,r,m,play)
      if(token!==ticket)return
      if(h!==hour||play)held=false
      hour=h;wet=r;magic=m;flowing=play&&hour<limit&&!magic
      // 天気だけの変更と同時刻からの再開では、開門演出の終点と未反映の秒数を保つ。
      if(!keepDawn){
        count=0
        realUntil=dawn?hour+189/3600:0
      }
      if(toggle&&!document.body.dataset.act&&nav.spot.index===0&&nav.focus.mode==='air'&&!nav.moved){
        nav.place(m?{...nav.spot,p:[233,134,640],t:[10,111,-20],fov:51}:savedHome)
      }
      paint();display()
    }catch(e){if(token===ticket)message('空の読み込みに失敗しました。もう一度お試しください。');console.error(e)}
    finally{if(token===ticket)pendingPlay=changing=false}
  }
  const savedHome=nav.spot
  for(const [h,name] of phases){
    const b=document.createElement('button'),label=document.createElement('span'),s=document.createElement('small')
    b.dataset.hour=h;label.textContent=name;s.textContent=clockText(h)
    b.append(label,s)
    b.onclick=()=>change(h)
    $('#phases').append(b);preset.push(b)
  }
  function step(dt){
    if(document.body.dataset.act)return
    advance(dt)
    world.shows.daylight(hour,dt,flowing,held||changing,magic)
  }
  function advance(dt){
    if(!flowing)return
    count+=dt
    if(count<.045)return
    hour=Math.min(realUntil||limit,hour+count/(realUntil?3600:secondsPerHour))
    if(realUntil&&realUntil-hour<1e-10){hour=realUntil;realUntil=0;flowing=false}
    count=0
    world.light.sunlightAt(hour,wet)
    if(hour>=limit)flowing=false
    if($('#hourValue').textContent!==clockText(realUntil?Math.floor(hour*60+.00001)/60:hour)||!flowing)paint()
  }
  async function init(params){
    const mode=params.get('sun')
    const h=({'set':17.5,'day':12,'night':20,'rain':18,'dream':20})[mode]??12
    const n=params.has('hour')&&Number.isFinite(+params.get('hour'))?hours(+params.get('hour')):h
    await change(n,params.get('rain')==='1'||mode==='rain',mode==='dream')
  }
  function display(){
    const showing=document.body.dataset.act
    popup.querySelector('.clock-head strong').textContent=showing?'ショーの夜景':'時刻と天気'
    if(showing&&showing!=='day'&&showing!=='blue'){
      sun.querySelector('svg').replaceWith(icon(magic?'dream':'moon'))
      sun.setAttribute('aria-label','ショーの夜景を選ぶ')
    }
  }
  new MutationObserver(()=>{close();paint();display()}).observe(document.body,{attributes:true,attributeFilter:['data-act']})
  sun.onclick=()=>{
    display()
    if(!popup.hidden){close();return}
    nav.stop()
    popup.hidden=false;sun.setAttribute('aria-expanded','true')
  }
  dream.onclick=()=>{
    close()
    change(hour,wet,!magic)
  }
  const densities=document.querySelectorAll('#haze [data-density]')
  for(const button of densities)button.onclick=()=>{
    world.light.uniforms.thickness.value=Number(button.dataset.density)
    for(const other of densities)other.setAttribute('aria-pressed',String(other===button))
  }
  $('#weatherClose').onclick=close
  bar.oninput=()=>change(+bar.value)
  $('#dry').onclick=()=>change(hour,false,magic,flowing||pendingPlay)
  $('#rain').onclick=()=>change(hour,true,magic,flowing||pendingPlay)
  run.onclick=()=>{
    if(flowing){
      held=true
      flowing=false
      paint()
    }else change(hour,wet,false,true)
  }
  document.addEventListener('pointerdown',e=>{if(!popup.hidden&&!popup.contains(e.target)&&!sun.contains(e.target))close()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden){close();sun.focus()}})
  paint()
  return {change,close,step,init,get flowing(){return flowing},get hour(){return hour},get wet(){return wet},get magic(){return magic}}
}
