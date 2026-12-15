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
export function recording(iframe){
  let widget,W,playing=false,ready=false,valid=true,queued=null
  const change=()=>document.dispatchEvent(new Event('recordingchange'))
  const play=()=>{if(valid){playing=true;change()}}
  const pause=()=>{playing=false;if(valid)change()}
  const setLevel=()=>{if(valid&&ready)widget.setVolume(+document.getElementById('recordLevel').value)}
  const command=run=>{
    if(!valid)return
    if(!ready){queued=run;return}
    if(run)widget.play()
    else widget.pause()
  }
  const init=()=>{
    if(!valid)return
    ready=true
    setLevel()
    if(queued!==null){command(queued);queued=null}
    widget.isPaused(off=>{if(valid&&ready)(off?pause:play)()})
  }
  sdk().then(Widget=>{
    if(!valid)return
    W=Widget
    widget=W(iframe)
    for(const [key,fn] of [['READY',init],['PLAY',play],['PAUSE',pause],['FINISH',pause],['ERROR',pause]])widget.bind(W.Events[key],fn)
  }).catch(()=>{if(valid){document.getElementById('syncState').textContent='再生はプレーヤーで操作';change()}})
  return {
    get playing(){return playing&&valid},
    get ready(){return ready&&valid},
    setLevel,
    toggle(){command(queued===null?!playing:!queued)},
    release(){
      valid=false
      if(widget)for(const e of ['READY','PLAY','PAUSE','FINISH','ERROR'])widget.unbind(W.Events[e])
    }
  }
}
