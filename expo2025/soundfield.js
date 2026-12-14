// null² のウーファー群。現地で収録された映像から低音域の起伏を計測し、共鳴音を合成する。
import {reading} from './resonance.js'
import {icon} from './icons.js'
const el=id=>document.getElementById(id)
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ease=(x,a,b)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const set=(param,value,t,rate=.045)=>param.setTargetAtTime(value,t,rate)
export function perspective(camera,xyz){
  const m=camera.matrixWorld.elements
  let sum=0,lr=0,front=0,d=1e3
  for(const [x,y,z] of xyz){
    const a=x-m[12],b=y-m[13],c=z-m[14]
    const distance=Math.max(.1,Math.hypot(a,b,c))
    const weight=1/(distance*distance+18)
    sum+=weight
    d=Math.min(d,distance)
    lr+=(m[0]*a+m[1]*b+m[2]*c)*weight/distance
    front-=(m[8]*a+m[9]*b+m[10]*c)*weight/distance
  }
  const level=(1-ease(d,24,60))*Math.min(1.06,Math.pow(11.5/(d+3),.91))
  return {d,level,pan:clamp(lr/(sum||1),-1,1),face:front/(sum||1)}
}
function woofer(c){
  const master=c.createGain(),side=c.createStereoPanner(),filter=c.createBiquadFilter()
  const air=c.createGain(),body=c.createGain(),tail=c.createGain(),back=c.createDelay(.5)
  master.gain.value=0;air.gain.value=.002;body.gain.value=.04;tail.gain.value=.185
  filter.type='lowpass';filter.Q.value=.62
  back.delayTime.value=.088
  side.connect(master);master.connect(c.destination)
  filter.connect(side);filter.connect(back);back.connect(tail);tail.connect(side)
  body.connect(filter);air.connect(filter)
  const nodes=[]
  function source(n){n.start();nodes.push(n);return n}
  const tones=[[1,.421],[.978,.163],[1.535,.182],[1.974,.17],[2.074,.121],[3.156,.066],[4.04,.04]].map(([multiple,power],i)=>{
    const g=c.createGain(),o=c.createOscillator()
    g.gain.value=power;o.frequency.value=62*multiple;o.connect(g).connect(body);source(o)
    return {g,o,multiple,power,i}
  })
  const buf=c.createBuffer(1,Math.floor(c.sampleRate*3.71),c.sampleRate)
  const wave=buf.getChannelData(0)
  let seed=10007
  for(let i=0;i<wave.length;i++){
    seed=Math.imul(1664525,seed)+1013904223|0
    wave[i]=seed/2147483648
  }
  const noise=c.createBufferSource();noise.buffer=buf;noise.loop=true
  const cavity=c.createBiquadFilter(),shell=c.createBiquadFilter()
  cavity.type='bandpass';cavity.frequency.value=76;cavity.Q.value=2.45
  shell.type='bandpass';shell.frequency.value=218;shell.Q.value=1.92
  noise.connect(cavity).connect(air);noise.connect(shell).connect(air);source(noise)
  let now=-10
  return {
    update(space,t){
      const time=c.currentTime
      if(time-now<.024)return
      now=time
      const {d,level,pan,face}=space
      const {force,pitch,hit}=reading(t-Math.min(d,58)/342)
      // 反射による遅れを加え、耳から遠い側ほど高い倍音を弱める。
      set(master.gain,level*(.834+.113*face),time,.126)
      set(side.pan,pan*.716,time,.076)
      set(filter.frequency,143+146*level+65*face,time,.074)
      set(body.gain,.011+.107*Math.pow(force,2.7)+.053*hit,time,.051)
      set(air.gain,.04+.42*force+.41*hit,time,.047)
      set(cavity.frequency,pitch+8.1,time,.17)
      set(shell.frequency,211+Math.sin(.51*t)*57,time,.17)
      for(const {g,o,multiple,power,i} of tones){
        set(o.frequency,(pitch+Math.sin(.71*t+i*2.741)*1.25+hit*3.16)*multiple,time,.128)
        set(g.gain,power*(.885+.176*Math.sin(t*.627+i*4.51))*(i>=2?.63+force*.58:1),time,.085)
      }
    },
    mute(){set(master.gain,0,c.currentTime,.035)},
    end(){
      const t=c.currentTime
      set(master.gain,0,t,.025)
      for(const src of nodes)src.stop(t+.16)
      setTimeout(()=>master.disconnect(),370)
    }
  }
}
export function soundfield(world,player){
  const sources=world.horns
  const bar=el('listening'),muter=el('volume'),toggle=el('listenLive')
  const audio=el('audio')
  let ctx,voices,within=false,nextStop=0,live=false,muted=false,active=false
  try{muted=localStorage.getItem('expo.quiet')==='1'}catch{}
  function label(){
    const on=!muted&&ctx?.state==='running'
    const msg=on?'周囲の音を消す':'周囲の音を聴く'
    muter.replaceChildren(icon(on?'sound':'mute'))
    muter.title=msg;muter.setAttribute('aria-label',msg)
    muter.setAttribute('aria-pressed',String(!!on))
  }
  function allow(){
    if(muted||document.hidden||document.querySelector('dialog[open]'))return
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    try{
      if(!ctx){
        ctx=new Audio()
        ctx.onstatechange=label
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{}
    label()
  }
  function intent(e){
    if(!e.isTrusted||e.target?.closest?.('#volume,#listenLive,#closeAudio,#music,#listen')||e.ctrlKey||e.metaKey||e.altKey)return
    if(!muted&&ctx?.state!=='running')allow()
  }
  label()
  for(const k of ['pointerup','keydown','click'])document.addEventListener(k,intent,true)
  muter.onclick=()=>{
    muted=!muted&&ctx?.state==='running'
    try{localStorage.setItem('expo.quiet',muted?'1':'0')}catch{}
    if(muted)voices?.mute()
    else allow()
    label()
  }
  function hush(){
    if(voices){voices.mute();if(!nextStop)nextStop=performance.now()+2100}
  }
  function release(){
    if(voices){voices.end();voices=null}
    nextStop=0
  }
  function record(id,title){
    live=true;hush()
    player.open(id,title||'null²　現地の映像と音',id==='Hxlu2p_zL0Y'?7:0)
  }
  toggle.onclick=()=>record(world.light.uniforms.night.value>.5?'Hxlu2p_zL0Y':'P85DZth7wVc')
  for(const button of document.querySelectorAll('[data-field]')){
    button.onclick=()=>{
      el('notes').close()
      record(button.dataset.field,button.dataset.title)
    }
  }
  new MutationObserver(()=>{
    if(!audio.hidden)hush()
    else live=false
  }).observe(audio,{attributes:true,attributeFilter:['hidden']})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hush();ctx?.suspend().catch(()=>{})}
    else if(active&&ctx&&!muted)ctx.resume().catch(()=>{})
  })
  addEventListener('pagehide',release)
  return {
    update(t,paused){
      const pos=perspective(world.camera,sources)
      const at=pos.d<(within?39:36)&&!document.body.dataset.act&&world.camera.position.y<21
      within=at
      const blocked=paused||player.visible||document.hidden||document.body.matches('.loading,.failed')
      const hide=!at||blocked
      if(bar.hidden!==hide)bar.hidden=hide
      active=!blocked&&!muted&&!document.body.dataset.act&&pos.level>.002&&!live
      if(!active||ctx?.state!=='running'){
        hush()
        if(nextStop&&performance.now()>=nextStop)release()
        return
      }
      nextStop=0
      if(!voices)voices=woofer(ctx)
      voices.update(pos,t)
    },
    halt:release
  }
}
