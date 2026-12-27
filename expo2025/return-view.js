// 同じタブ・同じツアーの描画が中断されたときだけ、直前の散策視点を一度復元する。
// 明示的な表示切替にも引き継ぎ、通常の離脱・再読み込みでは破棄。ブラウザが記録を禁止していても散策を続行できる。
export function returnView(){
  const key='expo2025.walk.v1'
  const u=new URL(location.href)
  const display=u.searchParams.get('lite')==='1'?'lite':u.searchParams.get('gl')==='1'?'gl':'auto'
  u.searchParams.delete('lite')
  let prior=null,restoring=null,last='',updated=-Infinity,stamp=-Infinity,leaving=false,retry=false
  let tab=null,backup=-Infinity,pendingBackup='',latest=null
  let switchTo='',lastLandingBackup=-Infinity,lastFailure=-Infinity
  try{tab=history.state?.expoTab}catch{}
  function forget(){
    try{sessionStorage.removeItem(key)}catch{}
    try{
      if(history.state?.expoWalk){
        const state={...history.state}
        delete state.expoWalk
        history.replaceState(state,'')
      }
    }catch{}
    backup=lastFailure=-Infinity;pendingBackup='';latest=null
  }
  // セッション用の保存とは独立して、同じ履歴項目に小さな控えを置く。
  // 通常の履歴更新は2秒に1回。セッションに書き込めないときは着地も1秒に1回まで即時反映する。
  function write(item,force,arrival=false,again=false){
    latest=item
    let kept=false
    if(!again)try{sessionStorage.setItem(key,JSON.stringify(item));kept=true}catch{}
    pendingBackup=''
    try{
      const now=performance.now()
      if(!tab||history.state?.expoTab!==tab)return
      const landing=arrival&&!kept&&now-lastLandingBackup>=1000
      if(!force&&!landing&&now-backup<2000){pendingBackup='wait';return}
      let written=false
      try{history.replaceState({...history.state,expoWalk:item},'');written=true}
      catch{
        if(!again)pendingBackup='retry'
        // 履歴しか使えず、復帰元を含む古い控えが残るとき、初回失敗で次の移動を遅らせない。
        const allowMove=!again&&!kept&&(backup>lastFailure||lastFailure===-Infinity&&history.state?.expoWalk?.tab===tab)
        lastFailure=now
        if(allowMove)return
      }
      backup=now
      if(landing)lastLandingBackup=now
      return written
    }catch{}
  }
  function consider(item){
    const age=Date.now()-item?.time
    if(item?.url!==u.href||!Number.isFinite(item.time)||age<0||age>=300000)return
    if(item.switchTo&&item.switchTo!==location.href)return
    const {mode,pose}=item
    if(!['air','walk','roof','seat','food'].includes(mode)||!Array.isArray(pose)||pose.length!==7||!pose.every(Number.isFinite))return
    const [x,y,z,yaw,pitch,range,fov]=pose
    if(Math.abs(x)>1300||Math.abs(y)>900||Math.abs(z)>1200||Math.abs(yaw)>1e6||Math.abs(pitch)>1.57||
       range<=0||range>2000||fov<10||fov>140)return
    const type=performance.getEntriesByType('navigation')[0]?.type
    if(type==='back_forward')return
    // 表示切替は新しい履歴項目になる。別タブに複製された再試行記録や同じURLへの通常リンクは採用しない。
    const transfer=item.retry===true&&type==='navigate'&&!window.opener&&item.display&&item.display!==display
    if(!transfer&&item.tab&&tab&&item.tab!==tab)return
    const reload=type==='reload'||(!type&&(performance.navigation?.type===1||item.retry))
    if(!transfer&&!reload&&!document.wasDiscarded&&document.body.dataset.recovery!=='lite')return
    if(!prior||prior.time<item.time)prior=item
  }
  let canRead=false
  try{
    const stored=sessionStorage.getItem(key)
    canRead=true
    consider(JSON.parse(stored))
  }catch{}
  try{
    const h=history.state?.expoWalk
    if(tab&&h?.tab===tab&&(h.retry||document.wasDiscarded||document.body.dataset.recovery==='lite'))consider(h)
  }catch{}
  // 通常の再試行でも、再開準備中の強制終了に備えて最初の保存まで元の期限で保持。
  if(prior){
    last='pending';latest=prior
    // 切替直後の再中断にも、元の保存時刻のまま現在の履歴項目で備える。
    if(prior.tab!==tab||prior.display!==display||prior.switchTo){
      prior={...prior,tab,display}
      delete prior.switchTo
      write(prior,true)
    }
  }else forget()
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a[data-light]')
    switchTo=link&&!e.button&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey?link.href:''
  })
  addEventListener('pagehide',()=>{
    leaving=true
    if(!retry){
      const item=prior||restoring||latest
      if(item&&switchTo)write({...item,retry:true,switchTo},true)
      else forget()
    }
    switchTo=''
  })
  // 履歴から復帰した最初の保存は、離脱前の保存間隔で抑止しない。
  addEventListener('pageshow',e=>{leaving=false;if(e.persisted){last='';stamp=-Infinity}})
  function save(nav,clock,skip,force=false,arrival=false){
    if((restoring&&!(force&&arrival))||!nav||!clock||leaving)return
    // 復帰中の着地は、新しい場所と元の時刻・天気を組にする。準備途中の昼・晴れを保存しない。
    if(restoring&&Number.isFinite(restoring.hour)&&restoring.hour>=4&&restoring.hour<=21)clock=restoring
    const now=performance.now()
    if(!force&&!arrival&&now-stamp<300)return
    stamp=now
    const {spot,focus:v}=nav
    if(skip||!['air','walk','roof','seat','food'].includes(v.mode)||(!nav.moved&&spot.index===0&&v.mode==='air')){
      restoring=null
      if(last)forget()
      last=''
      return
    }
    const pose=[...v.base.toArray(),v.yaw,v.pitch,v.range,v.fov]
    const {travel,rate}=nav.progress||{}
    const signature=[rate,...pose.map(n=>n.toFixed(4)),spot.index,spot.code,v.mode,clock.hour,clock.wet,clock.magic].join()
    if(signature===last&&!force&&now-updated<30000){
      // 着地後に静止しても、間引いた履歴の控えを前の地点のままにしない。
      if(pendingBackup&&now-Math.max(backup,lastFailure)>=2000)write(latest,false,false,pendingBackup==='retry')
      return
    }
    last=signature;updated=now
    write({time:Date.now(),url:u.href,display,tab,mode:v.mode,pose,travel,rate,index:spot.index,code:spot.code,
      hour:clock.hour,wet:clock.wet,magic:clock.magic,retry},force,arrival)
    if(restoring)restoring=latest
  }
  function interrupted(nav,clock,skip){
    if(leaving||retry)return
    retry=true
    // 再読込中の連続失敗では、直前の散策記録と元の有効期限を保つ。
    const saved=prior||restoring
    if(saved&&!skip){
      write({...saved,retry:true},true)
      return
    }
    save(nav,clock,skip,true)
  }
  async function restore(nav,clock,chart,spots,sky){
    const item=prior
    prior=null
    if(!item)return false
    const {mode,pose,index,code,hour,wet,magic}=item
    const [x,y,z,yaw,pitch,range,fov]=pose
    const spot=code?chart.all.find(s=>s.code===code):Number.isInteger(index)&&spots[index]
    // 地図を直接タップ、または掲載位置が更新済みの入口から散策中でも座標を捨てない。
    const root=spot||(index===-1&&['walk','air','roof'].includes(mode)?
      {name:'会場散策',zone:'会場マップ',mode,index:-1,mark:[x,y,z]}:null)
    if(!root)return false
    // navと時刻の途中状態で復元記録を上書きしない。最初の描画・GLの確認後に解除。
    restoring=item
    // 保存禁止で原因不明の再読込が続くとき、同じ再試行の印で何度も視点を適用しない。
    // 破棄通知と軽量復帰には座標・元の期限を残し、処理できた中断なら interrupted で再び印を付ける。
    if(!canRead&&item.retry){
      const used={...item,retry:false}
      if(write(used,true))restoring=used
    }
    const a=Math.cos(pitch),dx=Math.sin(yaw)*a*range,dy=Math.sin(pitch)*range,dz=-Math.cos(yaw)*a*range
    const base=[x,y,z],p=mode==='air'?[x-dx,y-dy,z-dz]:base,t=mode==='air'?base:[x+dx,y+dy,z+dz]
    nav.resume({...root,mode,p,t,fov,rise:0},root.p?root:{...root,p,t,fov},item)
    if(sky)await sky
    if(retry)return true
    if(Number.isFinite(hour)&&hour>=4&&hour<=21&&(clock.hour!==hour||clock.wet!==wet||clock.magic!==magic))
      await clock.change(hour,!!wet,!!magic)
    return true
  }
  function displayed(){
    if(!leaving&&restoring?.retry)write({...restoring,retry:false},true)
    restoring=null
  }
  return {save,interrupted,restore,displayed}
}
