// X02「いのちの未来」。水の音とミストの噴き出しを別々に合成する。
// moIt9_Sl0qA・DuIcYuZSXS8 の会期映像を照合。人声・収録音は使わない。
// 現場の個別機器の音量は不明。水滴、面を伝う水、噴霧の配分は推定。
const rate=24000
const ease=(a,b,x)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
function random(seed){
 return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
}
function band(samples,scratch,freq,q,gain){
 const w=2*Math.PI*freq/rate,c=Math.sin(w)/(2*q),s=c/(1+c)
 const a=2*Math.cos(w)/(1+c),b=(c-1)/(1+c),k=gain*Math.sqrt(3*s)
 let x=0,x2=0
 const len=scratch.length
 // 帯域フィルターの初期状態をつないで、短いループの境目で音を切らない。
 for(let i=-512;i<len;i++){
   const y=(scratch[i<0?len+i:i]-scratch[i<2?len+i-2:i-2])*k+a*x+b*x2
   if(i>=0)samples[i]+=y
   x2=x;x=y
 }
}
function createLayer(ctx,mode,duration,seed){
 const r=random(seed),n=Math.round(duration*rate)
 const audio=ctx.createBuffer(1,n,rate)
 const wave=audio.getChannelData(0),scratch=new Float32Array(n)
 // 筋を伝う水の低いざわめき、砕ける細かい飛沫、空気に拡がる細い噴流
 const bands=mode===0?[[128,1.03,.0159],[239,1.34,.0196],[566,.92,.024],[821,1.51,.010],[1390,1.69,.0083],[2450,1.48,.00242]]:
 mode===1?[[4260,1.28,.0041],[5640,1.94,.0088],[6720,2.9,.012],[8700,1.86,.0082],[10580,3.6,.0058]]:
 [[3210,.89,.0025],[5860,1.5,.0062],[7890,1.74,.0048]]
 for(const [frequency,q,gain] of bands){
   for(let i=0;i<n;i++)scratch[i]=r()*2-1
   band(wave,scratch,frequency,q,gain)
 }
 // 異なる間隔で気泡がつぶれる。最初の打音のあとに音程がわずかに上がる。
 if(mode!==2)for(let i=0;i<n;){
   const size=r(),big=r()<(mode===0?.026:.065)
   const v=(big?(mode?.174:.115):.034)*(.38+.68*size*size)
   let omega=2*Math.PI*(mode===0?470+2250*r():3200+5100*r())/rate
   const fall=Math.exp(-1/((big?.0081:.0022)*(.6+.8*r())*rate))
   let phase=0,e=v
   const edge=r()*1.48+.58
   for(let j=0;e>v*.006;j++){
    const k=i+j
    const impact=(1.-Math.exp(-j*.385))*(.51*Math.sin(phase)+(r()-.5)*edge)
    wave[k<n?k:k-n]+=impact*e
    phase+=omega;omega*=1.000072;e*=fall
   }
   i+=1+Math.floor(-Math.log(.00001+.99999*r())*rate/(mode===0?55:143))
 }
 return audio
}
export function waterPosition(camera,sources){
 const m=camera.matrixWorld.elements,x=m[12],y=m[13],z=m[14]
 if(!sources?.length||y>29||x< -33||x>78||z<4||z>107)return
 let sum=0,side=0,back=0,rear=0,d=100,az=0
 for(const [sx,sy,sz,nx,nz]of sources){
  const u=sx-x,h=sy-y,v=sz-z,r2=u*u+v*v+h*h
  if(r2>812)continue
  const distance=Math.sqrt(r2)
  const weight=1/((r2+2)*(r2+6))
  sum+=weight
  if(distance<d){d=distance;az=Math.atan2(sz-51.502,sx-19.184)}
  side+=(u*m[0]+h*m[1]+v*m[2])*weight/(distance+.02)
  back+=Math.max(0,(u*m[8]+h*m[9]+v*m[10])/(distance+.02))*weight
  rear+=ease(-.61,.38,(nx*u+nz*v)/(distance+.02))*weight
 }
 if(!sum||d>=27)return
 const inside=rear/sum
 const level=(1-ease(13,27,d))*Math.min(1.23,4.44/(d+1.07))*(1-.38*back/sum)*(1-.77*inside)
 return {level,pan:side/sum,inside,d,az}
}
export function waterVolumes(pos,time){
 const {az,level}=pos
 // 膜の端から水盤に届くまでの時間を cascades.js と合わせる。全体の位相は展示の近似。
 const arrival=.818*11.87+.718*(1.-Math.exp(-.742*11.87))+.26
 const t=((time-arrival-.19)%480+480)%480
 const flow=t<120?.32+.68*ease(0,1.161,t):t<240?1.-ease(120,121.56,t):
   t<360?.816*ease(240,241.055,t):.816-.496*ease(360,361.27,t)
 const step=((time+.647*Math.sin(4*az)-.17)%36+36)%36
 const spray=ease(0,1.16,step)*(1.-ease(16.9,19.55,step))
 return [(1.+.068*Math.sin(.79*time+az))*level*Math.sqrt(flow),
   (1.+.084*Math.cos(time*1.87-az))*level*flow,level*spray]
}
const sounds=new WeakMap()
export function fallingWater(ctx,output){
 const start=ctx.currentTime
 let layers=sounds.get(ctx)
 if(!layers){
   layers=[[0,6.232,51345],[1,5.427,22212],[2,3.873,99128]].map(args=>createLayer(ctx,...args))
   sounds.set(ctx,layers)
 }
 const gain=ctx.createGain(),tone=ctx.createBiquadFilter()
 gain.gain.value=0
 tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=12100
 gain.connect(tone);tone.connect(output)
 const live=layers.map(buffer=>{
   const filter=ctx.createGain(),pan=ctx.createStereoPanner?.()
   const source=ctx.createBufferSource()
   source.buffer=buffer
   source.loop=true
   source.connect(filter)
   filter.gain.value=0
   if(pan){filter.connect(pan);pan.connect(gain)}else filter.connect(gain)
   source.start(start,start%(buffer.duration||1))
   return {source,filter,pan}
 })
 let last=-1
 return {
   update(pos,time){
    const now=ctx.currentTime
    if(now-last<.026&&now>=last)return
    last=now
    const values=waterVolumes(pos,time)
    for(let i=0;i<live.length;i++){
      const {filter,pan,source}=live[i]
      source.playbackRate.setTargetAtTime(1+.026*Math.cos(time*.73+3*i)+.015*Math.sin(1.23*time-1.17*i),now,.13)
      filter.gain.setTargetAtTime(values[i],now,.066)
      if(pan)pan.pan.setTargetAtTime(Math.min(.96,Math.max(-.96,.79*pos.pan+(i-1)*.16)),now,.101)
    }
    tone.frequency.setTargetAtTime(11900-8550*pos.inside-1150*ease(4,23,pos.d),now,.133)
    gain.gain.setTargetAtTime(1,now,.095)
   },
   mute(){gain.gain.setTargetAtTime(0,ctx.currentTime,.033);last=-1},
   end(){
    const now=ctx.currentTime
    gain.gain.setTargetAtTime(0,now,.014)
    for(const {source}of live)source.stop(now+.094)
    setTimeout(()=>tone.disconnect(),480)
   }
 }
}
