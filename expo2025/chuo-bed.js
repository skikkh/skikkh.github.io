// 中央線の車内から聞く機械音。配信側で合計48秒に整えたモノラル素材。
const url='./model/chuo-field-72eb215cc4.mp3'
const cache=new WeakMap()
const ramp=x=>Math.min(1,Math.max(0,x))
const bands={
 air:[.125,5.875,true],depart:[6,18,false],cruise:[18.125,29.875,true],
 brake:[30,42,false],open:[42.065,44.975,false],close:[45.04,47.75,false]
}
export function bedSection(s){
 const t=Math.max(0,s.elapsed||0)
 if(s.phase==='run'){
   if(t<12)return {key:'depart',time:t}
   if(t>=236)return {key:'brake',time:t-236}
   return {key:'cruise',time:t}
 }
 if(s.phase==='opening')return {key:'open',time:s.door==null?t:s.door*2.4}
 if(s.phase==='closing'||s.phase==='leaving')return {key:'close',time:s.door==null?t:(1-s.door)*2.4}
 return {key:'air',time:t}
}
function forget(ctx,entry){
 if(cache.get(ctx)!==entry)return
 clearTimeout(entry.timer)
 cache.delete(ctx)
}
function acquire(ctx){
 let entry=cache.get(ctx)
 if(!entry){
   const controller=new AbortController()
   entry={controller,users:0,promise:null,timer:0}
   entry.promise=Promise.resolve().then(()=>{
     if(controller.signal.aborted)throw Error('音源取得を中止')
     return fetch(url,{signal:controller.signal,credentials:'same-origin'})
   }).then(r=>{
     if(!r.ok)throw Error('音源を取得できません')
     return r.arrayBuffer()
   }).then(bytes=>{
     if(controller.signal.aborted||bytes.byteLength>650000)throw Error('音源の確認を中止')
     // ここから先は中止できない。同じコンテキストで乗り直したら結果を共有する。
     entry.controller=null
     return ctx.decodeAudioData(bytes)
   }).then(buffer=>{
     if(buffer.duration<47.95||buffer.duration>48.2||buffer.numberOfChannels!==1)throw Error('音源の長さまたはチャンネル数が不正')
     if(!entry.users)forget(ctx,entry)
     return buffer
   }).catch(()=>{forget(ctx,entry);return null})
   cache.set(ctx,entry)
 }
 clearTimeout(entry.timer);entry.users++
 return entry
}
function release(ctx,entry,failed){
 if(!entry||--entry.users||cache.get(ctx)!==entry)return
 if(entry.controller||failed){
   forget(ctx,entry)
   entry.controller?.abort()
 }else entry.timer=setTimeout(()=>forget(ctx,entry),8000)
}

// 走行中も録音の音程を維持する。速度に追従する成分は chuo-rail 側で重ねる。
export function railBed(ctx,bus){
 const master=ctx.createGain(),active=new Map()
 master.gain.value=0;master.connect(bus)
 let entry=null,buffer=null,disposed=false,key='',elapsed=-1,lastTime=0,quiet=null
 function remove(v){
   v.source.onended=null
   try{v.source.stop()}catch{}
   v.source.disconnect();v.gain.disconnect()
 }
 function clear(keepAir=false,tail=false){
   for(const [part,item] of active){
     if(part==='air'&&keepAir)continue
     if(tail&&(part==='open'||part==='close'))continue
     remove(item);active.delete(part)
   }
 }
 function mix(part,seconds,target,now){
   if(disposed)return
   const [a,b,loop]=bands[part]
   const offset=loop?Math.max(0,seconds)%(b-a):Math.max(0,seconds)
   let v=active.get(part)
   if(!v){
     if(target<=0||offset>=b-a-.003)return
     const source=ctx.createBufferSource(),gain=ctx.createGain()
     source.buffer=buffer
     source.connect(gain);gain.connect(master)
     v={source,gain,level:0};active.set(part,v)
     gain.gain.setValueAtTime(0,now)
     source.onended=()=>{
       if(active.get(part)===v)active.delete(part)
       source.disconnect();gain.disconnect()
     }
     if(loop){source.loop=true;source.loopStart=a;source.loopEnd=b}
     try{
       if(loop)source.start(now,a+offset)
       else source.start(now,a+offset,b-a-offset)
     }catch{dispose(true);return}
   }
   if(Math.abs(target-v.level)>.004||target===0&&v.level){
     v.gain.gain.setTargetAtTime(target,now,part==='open'||part==='close' ? .009 : .047);v.level=target
   }
 }
 function set(s,duck){
   if(disposed)return false
   if(!entry){
     entry=acquire(ctx)
     entry.promise.then(value=>{
       if(disposed)return
       if(value)buffer=value
       else dispose(true)
     })
   }
   if(!buffer)return false
   const now=ctx.currentTime,section=bedSection(s),run=s.phase==='run',t=s.elapsed||0
   const motion=run?'run':section.key
   const jump=key===motion&&motion!=='air'&&Math.abs(((run?t:section.time)-elapsed)-(now-lastTime))>.48
   if(motion!==key||jump){
     // 扉が開き切った後も当たり音の余韻と送風をつなぐ。扉の反転時は旧音を残さない。
     clear(true,motion==='air'&&!jump)
     key=motion
   }
   elapsed=run?t:section.time;lastTime=now
   if(quiet!==duck){master.gain.setTargetAtTime(duck ? .31 : .72,now,.034);quiet=duck}
   const air=run ? .20+.65*(1-ramp(t/2.4)*ramp((248-t)/2.5)):section.key==='air' ? .87 : .68
   mix('air',now,air,now)
   if(run){
     if(t<12)mix('depart',t,.96*ramp((12-t)*.41),now)
     else if(active.has('depart'))mix('depart',t,0,now)
     const r=ramp((s.speed||0)/18)
     const gain=ramp((t-5)/6)*ramp((243-t)/6.5)*(.29+.71*Math.sqrt(r))
     mix('cruise',t-5,gain,now)
     if(t>=236)mix('brake',t-236,.96*ramp((t-236)*.72),now)
   }else if(section.key!=='air')mix(section.key,section.time,1,now)
   return !disposed
 }
 function dispose(failed){
   if(disposed)return
   disposed=true;release(ctx,entry,failed);entry=null;buffer=null;clear();master.disconnect()
 }
 return {set,stop(){dispose(false)}}
}
