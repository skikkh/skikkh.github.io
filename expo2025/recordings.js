// 公式の https://developers.soundcloud.com/docs/api/html5-widget を使う。
// 再生操作までは外部の通信を開始しない。録音を抽出したり、別の音源と混ぜたりしない。
let script
function sdk(){
  if(window.SC?.Widget)return Promise.resolve(window.SC.Widget)
  if(!script)script=new Promise((resolve,reject)=>{
    const tag=document.createElement('script')
    const fail=()=>{clearTimeout(timer);tag.remove();reject(Error('SoundCloud'))}
    const timer=setTimeout(fail,13000)
    tag.onload=()=>{clearTimeout(timer);window.SC?.Widget?resolve(window.SC.Widget):fail()}
    tag.onerror=fail
    tag.src='https://w.soundcloud.com/player/api.js'
    document.head.append(tag)
  }).catch(e=>{script=null;throw e})
  return script
}
// EXPO WORLDs の公開録音を埋め込みプレーヤーで再生。移動しても同じプレーヤーを引き継ぐ。
export function recording(iframe){
  let widget,W,playing=false,ready=false,valid=true,queued=null,revision=0,switching=false
  let waitTimer=0
  const change=()=>document.dispatchEvent(new Event('recordingchange'))
  const play=()=>{if(valid&&ready){playing=true;change()}}
  const pause=()=>{if(valid&&ready){playing=false;change()}}
  const setLevel=()=>{if(valid&&ready)widget.setVolume(+document.getElementById('recordLevel').value)}
  const command=run=>{
    if(!valid)return
    if(!ready){queued=run;change();return}
    if(run)widget.play()
    else widget.pause()
  }
  const error=()=>{
    if(!valid)return
    clearTimeout(waitTimer)
    playing=false;switching=false;queued=null
    document.getElementById('syncState').textContent='再生はプレーヤーで操作'
    change()
  }
  function init(version){
    if(!valid||version!==revision||ready)return
    clearTimeout(waitTimer)
    ready=true;switching=false
    setLevel()
    const pending=queued
    queued=null
    if(pending!==null)command(pending)
    else widget.isPaused(off=>{if(valid&&ready&&version===revision)(off?pause:play)()})
  }
  sdk().then(Widget=>{
    if(!valid)return
    W=Widget
    widget=W(iframe)
    for(const [key,fn] of [['READY',()=>init(0)],['PLAY',play],['PAUSE',pause],['FINISH',pause],['ERROR',error]])widget.bind(W.Events[key],fn)
  }).catch(error)
  return {
    get playing(){return valid&&(switching?queued===true:playing)},
    get ready(){return ready&&valid},
    setLevel,
    load(src){
      if(!valid||!ready)return false
      const params=new URL(src).searchParams,url=params.get('url')
      const version=++revision
      // 前曲の停止通知で切替先まで一時停止しない。切替中の消音操作は新曲に引き継ぐ。
      ready=false;switching=true;queued=true;playing=false
      clearTimeout(waitTimer)
      waitTimer=setTimeout(error,14500)
      try{
        widget.load(url,{auto_play:false,visual:false,color:params.get('color'),show_comments:false,
          show_artwork:false,show_user:true,hide_related:true,callback:()=>init(version)})
        return true
      }catch{
        clearTimeout(waitTimer)
        return false
      }
    },
    toggle(){command(queued===null?!playing:!queued)},
    release(){
      valid=false;clearTimeout(waitTimer)
      if(widget)for(const e of ['READY','PLAY','PAUSE','FINISH','ERROR'])widget.unbind(W.Events[e])
    }
  }
}
