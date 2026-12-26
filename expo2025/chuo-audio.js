import {railAudio} from './chuo-rail.js'
import {duration} from './chuo-trip.js'

// 独自の案内を両方向に用意。元の会場記録には曲や他の声も入っているため配信しない。
const src=''
const schedule=[
 [1,5.26,24,0,10,"次は、終点、夢洲、夢洲です。大阪・関西万博の会場へは、東ゲートからお入りください。"],
 [1,206.15,232,10,10,"まもなく、終点、夢洲です。お出口は左側です。お忘れ物のないよう、ご注意ください。"],
 [0,5.26,24,20,11,"ご乗車ありがとうございます。次は、コスモスクエア、コスモスクエアです。ニュートラムは、お乗り換えです。"],
 [0,206.15,232,31,10,"まもなく、コスモスクエアです。お出口は右側です。ニュートラムをご利用の方は、お乗り換えください。"]
]
const legacy=[
 ['次は終点、夢洲です。大阪・関西万博へは、東ゲートが便利です。',4,22],
 ['まもなく、夢洲に到着します。降り口は進行方向の左側です。',duration-24,duration-1]
]

export function onboardAudio(s,caption,clips=null){
 let spoken=null,cue=-1,level=0,rolling=null,ac=null,out=null
 let voice=null,controller=null,line=null,requested=false,pending=-1
 function releasePhrase(){
   spoken.onend=spoken.onerror=null
   spoken=null
 }
 function cancel(){
   pending=-1
   if(line){
     line.node.onended=null
     try{line.node.stop()}catch{}
     line.node.disconnect();line.gain.disconnect();line=null
   }
   if(!spoken)return
   releasePhrase()
   try{globalThis.speechSynthesis?.cancel()}catch{}
 }
 function announce(text){
   if(!level||globalThis.document?.hidden)return
   try{
     const service=globalThis.speechSynthesis
     if(!service||!globalThis.SpeechSynthesisUtterance)return
     if(service.speaking||service.pending||service.paused)return
     const v=service.getVoices().find(v=>v.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang))
     if(!v)return
     const phrase=new globalThis.SpeechSynthesisUtterance(text.replaceAll('夢洲','ゆめしま'))
     phrase.lang='ja-JP';phrase.voice=v
     phrase.rate=.98;phrase.volume=Math.min(.94,level)
     phrase.onend=phrase.onerror=()=>{if(phrase===spoken)releasePhrase()}
     spoken=phrase;service.speak(phrase)
   }catch{if(spoken)releasePhrase()}
 }
 function inRange([station,start,until]){
   return s.station===station&&s.elapsed>=start&&s.elapsed<until
 }
 function play(){
   if(pending<0||controller)return
   const i=pending
   pending=-1
   if(!level||!ac||ac.state!=='running'||i!==cue||s.phase!=='run'||!s.inside||globalThis.document?.hidden)return
   const [,start,,pos,length,text]=schedule[i]
   if(!inRange(schedule[i])||s.elapsed-start>1.8)return
   if(!voice){announce(text);return}
   const node=ac.createBufferSource(),gain=ac.createGain()
   node.buffer=voice;gain.gain.value=.83
   node.connect(gain);gain.connect(out)
   line={node,gain}
   node.onended=()=>{if(line?.node===node)line=null;node.disconnect();gain.disconnect()}
   node.start(ac.currentTime,pos,length)
 }
 function load(ctx){
   if(requested||clips||!src)return
   requested=true
   const request=new AbortController()
   controller=request
   Promise.resolve().then(()=>fetch(src,{signal:request.signal,credentials:'same-origin'}))
    .then(r=>{if(!r.ok)throw Error('案内を取得できません');return r.arrayBuffer()})
    .then(bytes=>{if(bytes.byteLength>1200000||request.signal.aborted)throw Error('案内を中断');return ctx.decodeAudioData(bytes)})
    .then(buffer=>{
      if(controller===request&&buffer.duration>=schedule[3][3]+schedule[3][4]-.05)voice=buffer
    }).catch(()=>{}).finally(()=>{
      if(controller!==request)return
      controller=null
      play()
    })
 }
 function update(){
   if(s.phase!=='run'||!s.inside){if(line||spoken||pending>=0)cancel();cue=-1;return}
   if(clips&&s.station===1){
     const i=legacy.findIndex(([,a,b],k)=>s.elapsed>=(k?206.15:5.26)&&s.elapsed<b)
     if(i>=0&&cue!==i){cue=i;caption?.(legacy[i][0],7200)}
     return
   }
   const i=schedule.findIndex(inRange)
   if(i===cue)return
   cancel();cue=i
   if(i<0)return
   const a=schedule[i]
   // 同じコマの消音・音量を受け取ってから一度だけ開始する。
   pending=i
   caption?.(a[5],Math.round(a[4]*1000)+650)
 }
 function sound(ctx,bus,value=0){
   const near=s.inside||s.level===0&&!s.ramp&&s.z*s.side>2.5
   const active=ctx&&value>0&&ctx.state==='running'&&!globalThis.document?.hidden&&near&&
     ['run','opening','closing','leaving','locked','stop','warn','shut','ready','arrived'].includes(s.phase)
   if(!active||ac&&ac!==ctx){
     const next=pending
     level=0;cancel();rolling?.stop();rolling=null
     if(controller){controller.abort();controller=null;requested=false}
     ac=null;out=null
     if(!active)return
     pending=next
   }
   level=value;ac=ctx;out=bus
   // 早送り後に描画より先に音声だけが更新されても、前の放送を残さない。
   if((spoken||line||pending>=0)&&(s.phase!=='run'||!s.inside||!inRange(schedule[cue])))cancel()
   if(!rolling)rolling=railAudio(ctx,bus)
   load(ctx)
   play()
   rolling.set(s,!!spoken||!!line,clips)
 }
 return {update,sound,stop(){sound(null,null,0);voice=null;requested=false}}
}
