// null² のウーファー群。現地で収録された映像から低音域の起伏を計測し、共鳴音を合成する。
import {shoreMusic} from './surroundings.js?audio=15'
import {emitters,impulses} from './knock.js'
import {measure} from './bands.js'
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
export function woofer(c,output=c.destination){
  const master=c.createGain(),side=c.createStereoPanner(),filter=c.createBiquadFilter()
  const air=c.createGain(),body=c.createGain(),tail=c.createGain(),back=c.createDelay(.5)
  master.gain.value=0;air.gain.value=.002;body.gain.value=.04;tail.gain.value=.185
  filter.type='lowpass';filter.Q.value=.62
  back.delayTime.value=.088
  side.connect(master);master.connect(output)
  filter.connect(side);filter.connect(back);back.connect(tail);tail.connect(side)
  body.connect(filter);air.connect(filter)
  const nodes=[]
  function source(n){n.start();nodes.push(n);return n}
  const tones=[38,54,73,97,121,151,192,250].map((pitch,i)=>{
    const g=c.createGain(),o=c.createOscillator()
    g.gain.value=0;o.frequency.value=pitch;o.connect(g).connect(body);source(o)
    return {g,o,pitch,power:0,i}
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
  // 膜を押す先端と枠が響く短い非整数倍の打音。押し引きのたびに一回だけ鳴らす。
  let now=-10
  const previous=new Map()
  function impact(state,space,camera,time){
    impulses(state,(k,age,height,d,beat)=>{
      if(age>.134||previous.get(k)===beat)return
      previous.set(k,beat)
      const near=camera?perspective(camera,[emitters[k]]):space
      if(near.level<.05)return
      const when=time+Math.max(.003,near.d/342-age)
      const level=Math.abs(height)*near.level*(d<1.6?.421:.151)
      const shell=c.createStereoPanner()
      shell.pan.value=near.pan*.746
      shell.connect(master)
      const pitch=k<2?79.4:58
      let ends=0
      for(const [multiple,power,decay] of [[1,1,.281],[1.687,.553,.183],[2.61,.36,.135],[4.78,.224,.087],[8.12,.092,.054]]){
        const tone=c.createOscillator(),env=c.createGain()
        tone.frequency.setValueAtTime(pitch*multiple*(height<0?1.22:1.37),when)
        tone.frequency.exponentialRampToValueAtTime(pitch*multiple,when+.073)
        env.gain.setValueAtTime(.00001,when)
        env.gain.exponentialRampToValueAtTime(Math.max(.00005,level*power),when+.006)
        env.gain.exponentialRampToValueAtTime(.00001,when+decay)
        tone.connect(env).connect(shell)
        ends++
        tone.onended=()=>{tone.disconnect();env.disconnect();if(--ends===0)shell.disconnect()}
        tone.start(when);tone.stop(when+decay+.01)
      }
    })
  }
  return {
    update(space,t,night=false,time=c.currentTime,camera){
      if(time-now<.024)return
      now=time
      const {d,level,pan,face}=space
      const heard=reading(t-Math.min(d,58)/342,night)
      measure(heard,tones)
      const {pitch,hit}=heard
      impact(reading(t,night),space,camera,time)
      // 反射による遅れを加え、耳から遠い側ほど高い倍音を弱める。
      set(master.gain,level*(.834+.113*face),time,.126)
      set(side.pan,pan*.716,time,.076)
      set(filter.frequency,216+205*level+75*face,time,.074)
      set(body.gain,.086,time,.034)
      set(air.gain,.005+.112*tones[1].power+.064*tones[6].power+.128*hit,time,.038)
      set(cavity.frequency,pitch+8.1,time,.1)
      set(shell.frequency,tones[7].pitch,time,.1)
      for(const {g,o,pitch,power} of tones){
        set(o.frequency,pitch,time,.066)
        set(g.gain,power,time,.029)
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
export function soundfield(player){
  let world,listener=()=>world.camera.position,time=()=>12
  let stopped=false,lastTick=0,clock=0,hasRun=false
  const film=el('film')
  const muter=el('volume')
  const audio=el('audio'),amb=el('ambientToggle'),slider=el('scoreLevel')
  const fx=el('effectLevel')
  let musicBus,effects
  try{
    const n=localStorage.getItem('expo.musicLevel')
    if(n!==null&&Number.isFinite(+n))slider.value=n
    const f=localStorage.getItem('expo.effects')
    if(f!==null&&Number.isFinite(+f))fx.value=f
  }catch{}
  function volume(){
    slider.nextElementSibling.value=slider.value+'%'
    fx.nextElementSibling.value=fx.value+'%'
    if(effects)set(effects.gain,(+fx.value/72)**1.7,ctx.currentTime,.044)
    if(musicBus)set(musicBus.gain,(+slider.value/72)**1.7,ctx.currentTime,.085)
  }
  fx.oninput=slider.oninput=e=>{
    try{localStorage.setItem('expo.effects',fx.value)}catch{}
    try{localStorage.setItem('expo.musicLevel',slider.value)}catch{}
    if(+e.target.value&&muted)change(false)
    else if(+e.target.value)allow(true)
    volume();label()
  }
  volume()
  let ctx,out,voices,scenery,nextStop=0,live=false,muted=false,active=false
  try{muted=localStorage.getItem('expo.quiet')==='1'}catch{}
  function label(){
    const audible=+fx.value>0||+slider.value>0
    const waiting=!muted&&audible&&ctx&&ctx.state!=='running'
    amb.setAttribute('aria-pressed',String(!muted&&!waiting&&audible))
    amb.querySelector('svg')?.replaceWith(icon(muted||!audible||waiting?'mute':'sound'))
    amb.querySelector('b').textContent=muted||!audible?'オフ':waiting?'音を再開':'オン'
    if(player.record){
      const on=player.record.playing
      muter.replaceChildren(icon(on?'sound':'mute'))
      muter.title=on?'会場録音を一時停止':'会場録音を再生'
      muter.setAttribute('aria-label',muter.title)
      muter.setAttribute('aria-pressed',String(on))
      return
    }
    const on=!muted&&ctx?.state==='running'&&audible
    const msg=on?'散策中の音を消す':waiting?'散策中の音を再開':'散策中の音をオンにする'
    muter.replaceChildren(icon(on?'sound':'mute'))
    muter.title=msg;muter.setAttribute('aria-label',msg)
    muter.setAttribute('aria-pressed',String(!!on))
  }
  function allow(explicit=false){
    if(stopped||muted||document.hidden)return
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    try{
      if(ctx?.state==='closed'){release();ctx=null}
      if(!ctx){
        ctx=new Audio()
        out=ctx.createDynamicsCompressor()
        out.threshold.value=-12;out.knee.value=7;out.ratio.value=6;out.attack.value=.004;out.release.value=.21
        out.connect(ctx.destination)
        musicBus=ctx.createGain();musicBus.gain.value=(+slider.value/72)**1.7;musicBus.connect(out)
        effects=ctx.createGain();effects.gain.value=(+fx.value/72)**1.7;effects.connect(out)
        ctx.onstatechange=()=>{
          if(ctx.state==='running')hasRun=true
          label()
        }
      }
      if(ctx.state==='running')hasRun=true
      else if(explicit||hasRun)ctx.resume().catch(()=>{})
    }catch{}
    label()
  }
  function intent(e){
    if(!e.isTrusted||e.code==='KeyM'||e.target?.closest?.('#volume,#ambientToggle')||e.ctrlKey||e.metaKey||e.altKey)return
    if(!muted&&ctx?.state!=='running')allow(true)
  }
  label()
  // 許可済みなら入場時から。初訪問では通常のドラッグ、タップ、キー入力でも再開できる。
  allow()
  for(const k of ['pointerdown','pointerup','keydown','click','touchstart','touchend'])document.addEventListener(k,intent,true)
  function change(value){
    muted=value
    try{localStorage.setItem('expo.quiet',muted?'1':'0')}catch{}
    if(muted)hush()
    else allow(true)
    label()
  }
  function toggle(){
    if(!+fx.value&&!+slider.value){
      fx.value=slider.value='72'
      try{localStorage.setItem('expo.effects','72');localStorage.setItem('expo.musicLevel','72')}catch{}
      volume()
      change(false)
    }else change(!muted&&ctx?.state==='running')
  }
  document.addEventListener('recordingchange',label)
  muter.onclick=()=>player.record?player.record.toggle():toggle()
  amb.onclick=toggle
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyM'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,textarea,select')&&
       !document.querySelector('dialog[open]')){muter.onclick();e.preventDefault()}
  })
  function hush(){
    scenery?.mute()
    voices?.mute();if((scenery||voices)&&!nextStop)nextStop=performance.now()+2100
  }
  function release(){
    if(scenery){scenery.end();scenery=null}
    if(voices){voices.end();voices=null}
    nextStop=0
  }
  new MutationObserver(()=>{
    live=!audio.hidden
    if(live)hush()
    else if(ctx?.state!=='running'&&hasRun)allow()
  }).observe(audio,{attributes:true,attributeFilter:['hidden']})
  function resume(){
    if(!muted&&!stopped&&!document.hidden){
      if(ctx?.state!=='running')allow()
      lastTick=-Infinity
    }
  }
  function suspend(){
    if(ctx?.state==='running')hasRun=true
    hush()
    if(ctx&&ctx.state!=='closed')ctx.suspend().catch(()=>{})
  }
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
  addEventListener('pagehide',suspend)
  for(const event of ['pageshow','focus'])addEventListener(event,resume)
  function tick(){
      if(!world||stopped)return
      lastTick=performance.now()
      const pos=perspective(world.camera,world.horns)
      const blocked=film.open||player.visible||document.hidden||document.body.matches('.loading,.failed')
      active=!blocked&&!muted&&!live
      if(!active||ctx?.state!=='running'){
        hush()
        if(nextStop&&performance.now()>=nextStop)release()
        return
      }
      nextStop=0
      const uniform=world.light.uniforms
      if(+slider.value>0){
        if(!scenery)scenery=shoreMusic(ctx,musicBus,world.terrainMap.height)
        scenery.update(listener(),pos.level,uniform.night.value,uniform.rain.value,
          world.parkMist?.strength||0,ctx.currentTime,time(),world.parkMist?.performing)
      }else if(scenery){scenery.end();scenery=null}
      if(pos.level>.001&&+fx.value>0){
        if(!voices)voices=woofer(ctx,effects)
        voices.update(pos,clock,uniform.night.value>.5,ctx.currentTime,world.camera)
      }else if(voices){voices.end();voices=null}
  }
  // ダイアログ表示や描画負荷でフレームが落ちても音符の先読みを維持
  const timer=setInterval(()=>{if(!document.hidden&&performance.now()-lastTick>112)tick()},102)
  return {
    attach(w,point=listener,hour=time){world=w;listener=point;time=hour;resume()},
    update(t){clock=t;tick()},
    enable:()=>allow(true),
    halt(){stopped=true;clearInterval(timer);release()}
  }
}
