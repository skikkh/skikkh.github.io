import {railBed} from './chuo-bed.js'

// 31:18を発車基準とした前面展望の区間別の中央値。元の録音・放送・旋律は含めない。
// 下端25,55,100,180,320,600,1200,2400 Hz。録音機の風圧を含む低域と放送を含む中域は控えめに混ぜる。
const measured=[
 [18,-17.6,-19.3,-25.4,-27.6,-29.4,-32.7,-40,-48.5],
 [41,-17.2,-20.3,-26.6,-31.6,-34.7,-36.8,-45.2,-49.6],
 [65,-16.4,-21.9,-25.9,-31.9,-33.3,-36.6,-43,-48.3],
 [93,-15.4,-20.5,-26.8,-32.8,-33.5,-35.6,-40,-47.6],
 [125,-16.2,-20.9,-26.5,-32.3,-34,-37.7,-44.7,-50.2],
 [153,-20.2,-23.9,-24.2,-32,-34.8,-37.9,-46.2,-51.2],
 [183,-16.1,-22.1,-24.6,-29.1,-32.4,-36.2,-46.6,-51.2],
 [211,-19.6,-22.6,-25.6,-25.6,-29.8,-32.2,-42.8,-46.5],
 [230,-19.2,-21.8,-25,-27.8,-30.6,-35.6,-44.8,-51.6],
 [243,-20.2,-23.9,-26.7,-32,-35,-38.2,-46.9,-53.4]
]
const bounds=[25,55,100,180,320,600,1200,2400,4800]
const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(1,x))
export const sampleRate=24000

// 小さな連続波形を生成する。速度に追随する成分と速度に依存しない定常成分を別々に持つ。
export function railMix(){
 const dt=1/sampleRate
 let nextJoint=8,second=Infinity,hit=0,seed=17929,angle=0,time=0,last=0,traction=0,wheel=0,rail=0,burst=0
 const filters=bounds.slice(0,-1).map((lo,i)=>{
   const hi=bounds[i+1],freq=Math.sqrt(hi*lo),w=tau*freq*dt
   const alpha=Math.sin(w)*(hi-lo)/(2*freq),q=1/(1+alpha)
   return {a:2*Math.cos(w)*q,b:(alpha-1)*q,g:alpha*q,norm:Math.sqrt(3/(alpha*q)),u:0,v:0,gain:0}
 })
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
 return function fill(data,s,offset=0,duck=false,clips=null,bed=false){
   const run=s.phase==='run',door=s.phase==='opening'||s.phase==='closing'||s.phase==='leaving'
   const scene=s.elapsed+offset
   const index=measured.findIndex(row=>row[0]>scene)
   const a=index===-1?measured.at(-1):measured[Math.max(0,index-1)],b=measured[Math.max(0,index)]
   const u=index<=0?0:sat((scene-a[0])/(b[0]-a[0]))
   const speed=run?s.speed:0,r=sat(speed/18.2),mass=Math.sqrt(r)
   const target=filters.map((f,i)=>f.norm*10**((a[i+1]+(b[i+1]-a[i+1])*u)/20)*[.158,.23,.32,.219,.248,.28,.285,.242][i]*(.109+.891*mass))
   const motor=run&&scene<40?.0048:run&&scene>=207?.0038:.00145
   for(let n=0;n<data.length;n++){
     const t=scene+n*dt
     const z=random(),diff=z-last
     let value=0
     for(let i=0;i<8;i++){
       const f=filters[i],y=f.g*diff+f.a*f.u+f.b*f.v
       f.v=f.u;f.u=y;f.gain+=.00085*(target[i]-f.gain)
       value+=y*f.gain
     }
     last=z
     // 低音の山と車体の共振。周期を少しずつ揺らす。
     angle+=tau*dt*(56.36+.12*Math.sin(.65*time));time+=dt
     const base=.0034*Math.sin(angle)+.0057*Math.sin(angle*2)+.0026*Math.sin(72.4*tau*time)
     traction+=tau*dt*(63+408*r)
     wheel+=tau*dt*speed/2.55
     const drive=motor*mass*(Math.sin(traction)+.22*Math.sin(2*traction)+.097*Math.sin(3*traction))
     rail+=speed*dt
     if(rail>=nextJoint){
       second=rail+2.04
       nextJoint=rail+22+31*(1+random())+34*Math.abs(random())
       hit=mass*(.028+.017*random())
       burst=hit
     }else if(rail>=second){burst=hit*.83;second=Infinity}
     burst*=.99912
     value=value*(1+.083*Math.sin(wheel))+(.28*z+.56*Math.sin(155*tau*time)+.45*Math.sin(91*tau*time))*burst+drive+base
     if(door&&!bed&&t<2.48){
       const onset=sat(t*12),stop=sat((2.36-t)*11)
       const movement=onset*stop
       const strike=Math.exp(-Math.abs(t-2.31)*38)+.42*Math.exp(-Math.abs(t-.104)*51)
       value+=movement*(.009*z+.006*Math.sin(tau*(186*t-6.9*t*t)))
       value+=strike*(.097*Math.sin(tau*181*t)+.057*z)
     }
     let voice=0
     if(run&&s.station===1&&clips){
       const i=t<80?0:1
       const j=Math.floor((t-(i?206.15:5.26))*sampleRate)
       voice=clips[i]?.[j]||0
     }
     data[n]=Math.tanh(value*(duck?.53:.83)*(bed?.35:1)+voice*1.05)
   }
 }
}

// 先読みは短くし、扉の反転・早送り時には旧波形を消してから再開。
export function railAudio(ctx,bus){
 const fill=railMix(),master=ctx.createGain(),active=new Set(),bed=railBed(ctx,bus)
 let next=ctx.currentTime,prev='',elapsed=-1,wasBed=false
 master.gain.value=1;master.connect(bus)
 function clear(){
   for(const src of [...active]){src.onended=null;src.stop();src.disconnect()}
   active.clear()
 }
 function set(s,duck,clips){
   const now=ctx.currentTime,hasBed=bed.set(s,duck)
   if(prev!==s.phase||Math.abs(s.elapsed-elapsed)>.9||wasBed!==hasBed){
     clear();next=now;prev=s.phase
   }
   elapsed=s.elapsed;wasBed=hasBed
   if(s.phase==='ready'||s.phase==='arrived')return
   if(next<now)next=now
   while(next<now+.24){
     const src=ctx.createBufferSource(),wave=ctx.createBuffer(1,3840,sampleRate)
     fill(wave.getChannelData(0),s,next-now,duck,clips,hasBed)
     src.buffer=wave;src.connect(master);active.add(src)
     src.onended=()=>{active.delete(src);src.disconnect()}
     src.start(next);next+=.16
   }
 }
 return {set,stop(){bed.stop();clear();master.disconnect()}}
}
