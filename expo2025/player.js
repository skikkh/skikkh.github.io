// 配信元の映像とプレーヤーをそのまま表示し、再生時刻だけを3Dに渡す
let loadingApi
function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(!loadingApi)loadingApi=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const timer=setTimeout(()=>{script.remove();reject(Error('timeout'))},14000)
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)}
    script.src='https://www.youtube.com/iframe_api'
    script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('script'))}
    document.head.append(script)
  }).catch(err=>{loadingApi=null;throw err})
  return loadingApi
}
export function player(){
  const $=q=>document.querySelector(q)
  const panel=$('#audio'),container=$('#embed'),link=$('#ytLink'),status=$('#syncState')
  let yt=null,token=0,seen=false,drive=false,failed=false,started=false,onChange,video=''
  function close(){
    token++
    panel.hidden=true
    drive=false;seen=false;failed=false;started=false
    panel.classList.remove('apple');link.textContent='YouTube で開く ↗'
    if(yt){yt.destroy();yt=null}
    container.replaceChildren()
    $('#sync').setAttribute('aria-pressed','false')
    $('#music').setAttribute('aria-pressed','false')
  }
  function error(){
    drive=false;failed=true;seen=false
    status.textContent='再生できない場合は右のリンクへ'
    $('#sync').setAttribute('aria-pressed','false')
    onChange?.('error')
  }
  function watchAt(t){
    const mark=t>1?'&t='+Math.floor(t)+'s':''
    link.href='https://www.youtube.com/watch?v='+video+mark
  }
  function song(){
    close()
    panel.hidden=false;panel.classList.add('apple')
    $('#music').setAttribute('aria-pressed','true')
    $('#sourceName').textContent='万博オフィシャルテーマソング'
    status.textContent='Apple Music'
    link.textContent='YouTube で公式MVを全編見る ↗'
    video='U7ENCEhmdDo';watchAt(0)
    const iframe=document.createElement('iframe')
    iframe.src='https://embed.music.apple.com/jp/album/%E3%81%93%E3%81%AE%E5%9C%B0%E7%90%83%E3%81%AE%E7%B6%9A%E3%81%8D%E3%82%92/1633934964?i=1633934966'
    iframe.title='Apple Music でコブクロの「この地球の続きを」を聴く'
    iframe.allow='autoplay *; encrypted-media *; fullscreen *'
    iframe.sandbox='allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'
    container.append(iframe)
  }
  async function open(id,name,start=0,act=null){
    close()
    video=id
    drive=!!act
    onChange=act?.update
    const seq=token
    panel.hidden=false
    $('#sourceName').textContent=name
    status.textContent='YouTube に接続中…'
    $(drive?'#sync':'#music').setAttribute('aria-pressed','true')
    watchAt(start)
    const el=document.createElement('div')
    container.append(el)
    try{
      const api=await youtube()
      if(seq!==token)return
      yt=new api.Player(el,{
        width:'100%',height:'100%',videoId:id,
        playerVars:{start:Math.floor(start),controls:1,playsinline:1,autoplay:1,origin:location.origin,rel:0},
        events:{
          onReady:e=>{
            if(seq!==token)return
            seen=true
            status.textContent='映像の再生ボタンを押してください'
            e.target.playVideo()
          },
          onAutoplayBlocked:()=>{if(seq===token)status.textContent='映像の再生ボタンを押してください'},
          onError:()=>{if(seq===token)error()},
          onStateChange:e=>{
            if(seq!==token||failed)return
            const state=e.data
            if(state===1){started=true;status.textContent=drive?'3Dと同期中':'再生中';onChange?.('play')}
            if(state===3)status.textContent='読み込み中…'
            if(state===2){status.textContent='一時停止';onChange?.('pause')}
            if(state===0){status.textContent='再生終了';onChange?.('ended')}
          }
        }
      })
      const iframe=yt.getIframe()
      iframe.title=name
      setTimeout(()=>{if(seq===token&&!seen&&!failed)error()},16000)
    }catch{if(seq===token)error()}
  }
  $('#closeAudio').onclick=()=>{
    const callback=drive&&onChange
    close();callback?.('closed')
  }
  return {open,close,watchAt,song,
    get visible(){return !panel.hidden},get driving(){return drive},
    time(){
      if(!drive||!seen||!started||!yt?.getCurrentTime)return null
      const t=yt.getCurrentTime()
      return Number.isFinite(t)&&yt.getPlayerState()>=0?t:null
    },
    seek(t){if(drive&&seen)yt?.seekTo(t,true)},
    play(on){if(drive&&seen){if(on)yt.playVideo();else yt.pauseVideo()}},
    speed(r){if(drive&&seen&&yt.getAvailablePlaybackRates?.().includes(r))yt.setPlaybackRate(r)}
  }
}
