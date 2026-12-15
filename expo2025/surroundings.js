// 風景のための小編成。会場の7エリアの考え方をもとに、独自の音列と打音を合成する。
// 公式の試聴プレーヤーや映像から音声信号を受け取ることはない。
const sat=x=>Math.min(1,Math.max(0,x))
function ease(x,a,b){
  const f=sat((x-a)/(b-a))
  return f*f*(3-2*f)
}
export const areaNames=['祭','空','地','街','森','水','命']
// EXPO WORLDsの分布は概念図。各エリア外周までの符号付き距離で歩行時につなぐ。
import {periodAt} from './music-time.js'
import {boundaries} from './sound-map.js'
function inside(points,x,z){
  let positive=false,squared=Infinity
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
    const a=points[j],b=points[j+1],dx=points[i]-a,dz=points[i+1]-b
    const t=sat(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    squared=Math.min(squared,(x-a-t*dx)**2+(z-b-t*dz)**2)
    if((b>z)!==(points[i+1]>z)&&x<a+dx*(z-b)/dz)positive=!positive
  }
  return Math.sqrt(squared)*(positive?1:-1)
}
export function spatialMix(x,y,z,deck){
  const r=Math.hypot(x,z)
  const weights=boundaries.map(paths=>paths.reduce((d,p)=>Math.max(d,inside(p,x,z)),-Infinity))
  // 各広場の分布が中央を横切る。パークの楕円形の床では「命」を優先する。
  const c=Math.cos(.3062),s=Math.sin(.3062),a=x+28.54,b=z-68.55
  const park=Math.hypot((a*c+b*s)/14.35,(b*c-a*s)/30.2)
  const core=1-ease(park,1.04,1.65)
  const max=Math.max(...weights)
  const ring=1-ease(Math.abs(r-322.465),14.585,25)
  // スカイウォークの床は外周へ向かって高くなる。上空という理由だけで「空」にしない。
  const floor=ring&&deck?.(x,z)
  const upper=ease(y,(floor>10?floor:12.5)-3.2,(floor>10?floor:12.5)+.2)
  for(let i=0;i<7;i++){
    const level=ease(weights[i]-max,-28,0)
    weights[i]=level*(1-core)+(i===6?core:0)
  }
  // 専用の「森」「命」「水」と広場が重なる区間を優先して聴かせる。
  weights[3]*=1-.91*ease(Math.max(weights[4],weights[5],weights[6]),.47,1)
  let gain=(1-ring)/Math.max(.0001,Math.hypot(...weights))
  for(let i=0;i<7;i++)weights[i]*=gain
  weights[1]=ring*upper
  weights[2]=ring*(1-upper)
  const den=1/Math.max(.001,Math.hypot(...weights))
  return weights.map(q=>q*den)
}
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function noise(c,t,seed){
  const n=Math.round(t*c.sampleRate),buf=c.createBuffer(1,n,c.sampleRate)
  const a=buf.getChannelData(0),r=random(seed)
  for(let i=0;i<n;i++)a[i]=r()*2-1
  return buf
}
const freq=key=>329.627557*Math.pow(2,key/12)
const tune=(param,end,t,d=.14)=>param.setTargetAtTime(end,t,d)
const clip=x=>Math.max(.00001,x)
const voicings=[
  [-12,0,7,14,23],[-15,-5,2,7,14],[-19,-3,4,9,16],[-17,-5,0,7,11],
  [-12,-5,4,14,19],[-15,-3,2,11,16],[-20,-8,-1,4,11],[-17,-5,2,7,14]
]
// 各時間帯で和声の順番・旋律・音域・拍の重みを交替。隣の区域と同じ拍の上で演奏する。
// 配信音源を合成した曲や当時の楽譜の再現ではない。
const sections=[
  // 早朝、9時、10時（森・水）、11時、13時、15時、17時、19時、21時
  [[3,0,7,2,3,4,1,0],[7,9,14,16,11,9,7,4],.6],
  [[0,1,5,3,4,2,6,7],[4,2,0,7,9,14,11,7],1],
  [[0,1,5,3,4,2,6,7],[11,7,9,4,2,7,14,9],.96],
  [[4,3,0,5,2,7,6,1],[7,4,2,9,4,7,-3,0],.98],
  [[2,6,3,4,1,5,0,7],[2,7,9,2,0,4,7,-3],.91],
  [[1,0,2,7,6,4,3,5],[0,-3,2,7,4,2,11,7],.89],
  [[6,3,2,0,5,7,1,4],[-5,2,0,4,-3,7,2,-5],.81],
  [[7,5,3,6,2,4,1,0],[-3,-5,2,4,0,-3,-1,2],.74],
  [[3,2,6,7,0,1,4,0],[-5,0,-1,-3,-8,-5,2,0],.66]
]
const steps=[3,1,5,7,3,5,1]
const accent=[[0,6,8,11,14],[0,3,6,8,12,15],[0,4,8,12],[0,6,8,14]]
const phraseAt=(zone,part,j)=>sections[part][1][(j*steps[zone]+zone)&7]
const harmonyAt=(part,bar)=>voicings[sections[part][0][bar&7]]
const busId=(area,period,show)=>period+(area===6&&show?9:0)
// 発音を時刻指定するので、フレームの間隔が乱れても打音のタイミングを保てる
export function shoreMusic(c,output,deck){
  const main=c.createGain(),lp=c.createBiquadFilter(),room=c.createConvolver()
  const residual=c.createGain(),image=c.createGain()
  main.gain.value=0
  lp.type='lowpass';lp.frequency.value=4100;lp.Q.value=.37
  main.connect(output)
  lp.connect(main);lp.connect(room).connect(residual).connect(main)
  residual.gain.value=.235
  const impulse=c.createBuffer(2,Math.floor(c.sampleRate*2.38),c.sampleRate)
  for(let k=0;k<2;k++){
    const x=impulse.getChannelData(k),rng=random(831+k*9163)
    for(let i=0;i<x.length;i++){
      const t=i/c.sampleRate
      x[i]=(rng()*2-1)*Math.exp(-3.26*t)*Math.min(1,Math.max(0,(t-.023)*133))
    }
    for(const [delay,gain] of [[.021,5.71],[.037,-3.26],[.042,4.9],[.091,2.345]])x[Math.round((delay+k*.0027)*c.sampleRate)]+=gain
  }
  room.buffer=impulse
  image.connect(lp)
  const layers=areaNames.map(()=>{
    const g=c.createGain();g.connect(image);g.gain.value=0;return g
  })
  const hiss=noise(c,4.43,27711),active=new Set()
  const make=(o,start,end)=>{
    o.start(start)
    if(end)o.stop(end)
    active.add(o);o.onended=()=>active.delete(o)
  }
  const bed=[[-.531,418,.914],[.58,845,1.143],[.24,1810,1.313]].map(([pan,hz,rate])=>{
    const v=c.createGain(),spread=c.createStereoPanner(),air=c.createBufferSource(),f=c.createBiquadFilter()
    spread.pan.value=pan;v.gain.value=0
    f.type='bandpass';f.frequency.value=hz;f.Q.value=.85
    air.buffer=hiss;air.loop=true;air.playbackRate.value=rate
    air.connect(f).connect(spread).connect(v).connect(lp)
    make(air,c.currentTime)
    return {v,f,hz}
  })
  const instruments=[
    [0,1,.25,.043,.104,.021,.009,.003],
    [0,1,0,.047,0,.004],
    [0,1,.05,.236,.041,.112,.012,.008,.029],
    [0,1,.362,.141,.081,.043,.025,.022,.015,.011,.008,.002]
  ].map(v=>c.createPeriodicWave(new Float32Array(v.length),new Float32Array(v)))
  function voice(bus,t,f,volume,d,attack,pan=0,wave=1,glide=1,pitch=0){
    const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner()
    o.setPeriodicWave(instruments[wave])
    o.frequency.value=f
    o.frequency.setValueAtTime(f*glide,t)
    if(glide!==1)o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.52,d*.49))
    if(pitch)o.frequency.exponentialRampToValueAtTime(f*pitch,t+d)
    const gain=g.gain
    gain.setValueAtTime(.00001,t)
    gain.linearRampToValueAtTime(clip(volume),t+attack)
    gain.exponentialRampToValueAtTime(clip(volume*.14),t+attack+(d-attack)*.55)
    gain.exponentialRampToValueAtTime(.00001,t+d)
    p.pan.value=pan
    o.connect(g).connect(p).connect(bus)
    make(o,t,t+d+.025)
  }
  function beat(bus,t,level,f,d,pan){
    const s=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter(),p=c.createStereoPanner()
    s.buffer=hiss
    filter.type='bandpass';filter.frequency.value=f;filter.Q.value=1.66
    g.gain.setValueAtTime(.00001,t)
    g.gain.linearRampToValueAtTime(level,t+.0047)
    g.gain.exponentialRampToValueAtTime(.00001,t+d)
    p.pan.value=pan;s.connect(filter).connect(g).connect(p).connect(bus)
    make(s,t,t+d+.025)
  }
  function bell(bus,t,k,gain,d,pan,wood=false){
    const f=freq(k)
    voice(bus,t,f,gain,d,.009,pan,0)
    voice(bus,t+.003,f*(wood?3.013:4.067),gain*(wood?.101:.185),d*.334,.005,pan+.028,1,1.005)
    voice(bus,t+.001,f*(wood?2.02:1.997),gain*.19,d*.492,.003,pan,1,.997,1.006)
  }
  function chord(bus,time,keys,power,span){
    for(const [i,k] of keys.entries()){
      const f=freq(k)*.5,w=.17*i
      const lr=[-.33,.39,-.55,.24,.38][i]
      voice(bus,time+w,f,power*(i<2?1:.66),span,span*.243,lr,1,.998,1.001)
      if(i<3)voice(bus,time+w+.057,f*1.004,power*.657,span*.916,span*.288,-lr,0,.995,1.001)
    }
  }
  function score(which,t,j,night,wet,id){
    const bus=layers[which]
    const bar=Math.floor(j/16),tick=j%16
    const part=id%9,quiet=part>=6||part===0||wet>.55
    const arr=harmonyAt(part,bar),pan=.43*Math.sin(j*17.3)
    const phr=phraseAt(which,part,bar*3+Math.floor(tick/2))
    const expression=.87+.121*Math.sin(j*1.982+which)
    const power=expression*(1-.278*wet)*sections[part][2]
    const pulse=(f,p=.041)=>voice(bus,t,f,p*power,.64,.005,pan*.4,0,1.745,.882)
    switch(which){
      case 0:
        // ゲート。低い太鼓、高い木の響き、細い笛が入れ替わる
        if(accent[quiet?3:part%3].includes(tick)){
          pulse(tick%4?114:74,tick%4?.030:.078)
          beat(bus,t,.064*power,tick%4?1380:674,.133,pan)
        }
        if((!quiet||tick%2===0)&&[3,5,7,10,12,15].includes(tick))bell(bus,t,phr+7,.013*power,.412,pan,true)
        if([0,5,8,14].includes(tick)&&bar%3!==1)voice(bus,t+.021,freq(phr+7),.016*power,1.36,.187,pan,2,.982,1.002)
        if(tick===0)chord(bus,t,arr.slice(0,3),.018,6.4)
        break
      case 1:
        // スカイウォーク。長い和音の裾と風の高い音を残す
        if(tick===0)chord(bus,t,arr,.016,9.624)
        if(tick===0||tick===7||!quiet&&tick===13&&bar%2)bell(bus,t+.06,phr+7,.0175*power,3.41,pan)
        if(tick===9&&bar%5===2&&night<.4)for(let i=0;i<2;i++){
          const f=2010-i*95+122*Math.sin(bar)
          voice(bus,t+i*.138,f,.0037,.215,.037,.69,1,.661,.71)
        }
        break
      case 2:
        // リング下。木材を打つ短いアタック、足元の低い共鳴
        if(tick===0)chord(bus,t,[arr[0],arr[2],arr[3]],.023,6.24)
        if(tick%(quiet?8:4)===0)pulse(freq(arr[0]-12),.052)
        if((quiet?[2,9,14]:[2,6,9,10,14]).includes(tick)){
          bell(bus,t,arr[(bar+tick)%4],.023*power,1.22,pan,true)
          beat(bus,t,.019*power,775,.08,pan)
        }
        break
      case 3:
        // 広場。フェルトで抑えた鍵盤、遠くの乾いた拍子
        if(tick===0)chord(bus,t,arr.slice(0,4),.0164,7.2)
        if((quiet?[0,6,13]:[0,3,6,10,13]).includes(tick))bell(bus,t+.013,phr,.022*power,tick%2?1.01:2.36,pan,true)
        if(tick%(quiet?8:4)===2)beat(bus,t,.015*power,1520,.143,-pan)
        break
      case 4:
        // 森。残響の長い金属の倍音と葉擦れの間を空ける
        if(tick===0)chord(bus,t,[arr[0],arr[2],arr[3]],.012,10.4)
        if([0,9,11].includes(tick)&&!(tick===9&&bar%2))bell(bus,t+.044,tick===0?phr:arr[(bar+tick+part)%5],.018*power,4.26,pan)
        if(tick===3&&bar%3===0&&night<.5){
          voice(bus,t,1841,.0037,.346,.065,-.61,1,1.42,1.031)
          voice(bus,t+.235,2312,.0031,.371,.033,-.624,1,.92,.765)
        }
        break
      case 5:
        if(tick===0)chord(bus,t,arr,.0182,8.83)
        if(tick%4===0||tick===13)voice(bus,t,freq(phr+7),power*.016,2.674,.206,pan,0,.965,1.002)
        if(!quiet&&tick%2&&bar%3)voice(bus,t+.159,freq(phr+19),.005,.362,.013,-pan,1,.711)
        break
      case 6:
        if(id>=9){
          // 霧の放出中。通常の低い鼓動から、上を通る響きへ。
          if(!tick)chord(bus,t,arr,.017,7.24)
          if([0,4,7,10,12].includes(tick))bell(bus,t+.026,phr+12,.021*power,2.38,pan)
          if(!(tick%4))voice(bus,t,freq(arr[0]-12),.035*power,1.82,.128,-pan,1,.93)
          break
        }
        if(tick===0)chord(bus,t,arr.slice(0,4),.0187,7.68)
        if([0,6,11].includes(tick))voice(bus,t,freq(phr+2),.022*power,1.89,.032,pan,2,.61,1.018)
        if(tick%8===0)voice(bus,t+.018,82.41,.049,1.17,.057,-pan*.32,0,1.071)
        if(tick%8===1)voice(bus,t,91.51,.021,.73,.054,-pan*.32,0,1.091)
        break
    }
  }
  let next=-1,index=0,prev=-1,alive=false
  const previous=areaNames.map(()=>-1)
  function reseat(i,t){
    const old=layers[i]
    tune(old.gain,0,t,.126)
    const layer=c.createGain()
    layer.gain.value=0
    layer.connect(image)
    layers[i]=layer
    // 残っている旧曲の長い音符や先読み分を新しい音量で再発音しない。
    setTimeout(()=>old.disconnect(),1050)
  }
  return {
    update(point,nearMirror,night,wet,wind=0,t=c.currentTime,hour=12,show=false){
      if(!point||t-prev<.046)return
      if(next<t){next=t+.027;if(!alive)index=0}
      alive=true;prev=t
      const {x,y,z}=point
      const weights=spatialMix(x,y,z,deck)
      const attenuation=1-.986*ease(nearMirror,.03,.58)
      tune(main.gain,1.49*attenuation*(1-ease(y,28,148)*.37),t,.38)
      tune(lp.frequency,(6600-1770*night-1010*wet)*(1-.46*nearMirror),t,.58)
      tune(residual.gain,.164+.224*weights[2]+.084*weights[4]+.12*weights[6],t,.81)
      for(let i=0;i<weights.length;i++){
        const weight=weights[i],id=busId(i,periodAt(i,hour),show)
        const was=previous[i],on=weight>(was<0?.065:.02)
        if(on&&id!==was){
          if(was>=0)reseat(i,t)
          // 移動直後から新しい場所の音色を聴かせ、次の拍から共通の演奏に戻す。
          if(index>0)score(i,t+.038,index-index%16,night,wet,id)
        }
        if(was>=0&&!on)reseat(i,t)
        previous[i]=on?id:-1
        if(on)tune(layers[i].gain,weight,t,.235)
      }
      bed.forEach(({v,f,hz},i)=>{
        const gentle=.794+.212*Math.sin(t*.44+1.7*i)+.114*Math.sin(t*.717+3.14*i)
        const swell=(.024+.032*weights[5]+.018*weights[1]+.071*wind+.011*wet)*gentle
        tune(v.gain,swell*(i===2?.357:.888),t,.42)
        tune(f.frequency,hz*(.93+.205*Math.sin(.584*t+i))*(1+.77*wind),t,.351)
      })
      while(next<t+.68){
        for(let i=0;i<weights.length;i++)if(previous[i]>=0)score(i,next,index,night,wet,previous[i])
        next+=.25;index++
      }
    },
    mute(){if(alive)tune(main.gain,0,c.currentTime,.046);alive=false;next=-1},
    end(){
      tune(main.gain,0,c.currentTime,.029)
      for(const node of active)node.stop(c.currentTime+.18)
      setTimeout(()=>{main.disconnect();lp.disconnect();room.disconnect()},420)
    }
  }
}
