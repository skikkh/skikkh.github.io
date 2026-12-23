import {railAudio} from './chuo-rail.js'
import {duration} from './chuo-trip.js'

// 万博向けの独自原稿。駅名の読みを固定し、録音・音楽や外部の読み上げサービスを組み込まない。
const notices=[
 ['次は終点、夢洲です。大阪・関西万博へは、東ゲートが便利です。',4,22],
 ['まもなく、夢洲に到着します。降り口は進行方向の左側です。',duration-24,duration-1]
]
export function onboardAudio(s,caption,clips=null){
 let spoken=null,cue=-1,level=0,rolling=null
 function cancel(){
   if(!spoken)return
   spoken.onend=spoken.onerror=null
   spoken=null
   try{globalThis.speechSynthesis?.cancel()}catch{}
 }
 function announce(text){
   if(!level||globalThis.document?.hidden)return
   try{
     const service=globalThis.speechSynthesis
     if(!service||!globalThis.SpeechSynthesisUtterance)return
     cancel()
     if(service.speaking||service.pending||service.paused)return
     const voice=service.getVoices().find(v=>v.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang))
     if(!voice)return
     const line=new globalThis.SpeechSynthesisUtterance(text.replace('夢洲','ゆめしま'))
     line.lang='ja-JP';line.voice=voice
     line.rate=.98;line.volume=Math.min(.94,level)
     line.onend=line.onerror=()=>{if(line===spoken)spoken=null}
     spoken=line;service.speak(line)
   }catch{spoken=null}
 }
 function update(){
   if(s.station!==1||s.phase!=='run'||!s.inside){
     cancel();cue=-1;return
   }
   const i=notices.findIndex(([,a,b],k)=>s.elapsed>=(clips?(k?206.15:5.26):a)&&s.elapsed<b)
   if(i<0||cue>=i)return
   cue=i
   const text=notices[i][0]
   caption?.(text,7200)
   if(!clips)announce(text)
 }
 function sound(ctx,bus,value=0){
   level=value
   if(!ctx||!level||ctx.state!=='running'){
     level=0;cancel();rolling?.stop();rolling=null;return
   }
   const near=s.inside||s.level===0&&!s.ramp&&s.z*s.side>2.5
   const active=near&&['run','opening','closing','leaving','locked','stop','warn','shut'].includes(s.phase)
   if(!active){rolling?.stop();rolling=null;return}
   if(!rolling)rolling=railAudio(ctx,bus)
   rolling.set(s,!!spoken,clips)
 }
 return {update,sound,stop:()=>sound(null,null,0)}
}
