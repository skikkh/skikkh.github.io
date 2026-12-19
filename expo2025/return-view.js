// 同じタブ・同じツアーの描画が中断されたときだけ、直前の散策視点を一度復元する。
// 通常の離脱・再読み込みでは破棄。ブラウザが記録を禁止していても散策を続行できる。
export function returnView(){
  const key='expo2025.walk.v1'
  const u=new URL(location.href)
  u.searchParams.delete('lite')
  let prior=null,restoring=null,last='',updated=-Infinity,stamp=-Infinity,leaving=false,retry=false
  let tab=null,backup=-Infinity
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
    backup=-Infinity
  }
  // セッション用の保存とは独立して、同じ履歴項目に小さな控えを置く。
  // URLは変えない。操作中の履歴の更新は2秒に1回以下にまとめる。
  function write(item,force){
    try{sessionStorage.setItem(key,JSON.stringify(item))}catch{}
    try{
      const now=performance.now()
      if(!tab||history.state?.expoTab!==tab||(!force&&now-backup<2000))return
      history.replaceState({...history.state,expoWalk:item},'')
      backup=now
    }catch{}
  }
  function consider(item){
    const age=Date.now()-item?.time
    if(item?.url!==u.href||!Number.isFinite(item.time)||age<0||age>=300000)return
    if(!item.retry&&item.tab&&tab&&item.tab!==tab)return
    const type=performance.getEntriesByType('navigation')[0]?.type
    if(type==='back_forward')return
    if(item.retry||document.body.dataset.recovery==='lite'||document.wasDiscarded||type==='reload'){
      if(!prior||prior.time<item.time)prior=item
    }
  }
  try{consider(JSON.parse(sessionStorage.getItem(key)))}catch{}
  try{
    const h=history.state?.expoWalk
    if(tab&&h?.tab===tab&&(h.retry||document.wasDiscarded||document.body.dataset.recovery==='lite'))consider(h)
  }catch{}
  // 通常の再試行でも、再開準備中の強制終了に備えて最初の保存まで元の期限で保持。
  if(prior)last='pending'
  else forget()
  addEventListener('pagehide',()=>{leaving=true;if(!retry)forget()})
  addEventListener('pageshow',e=>{leaving=false;if(e.persisted)last=''})
  function save(nav,clock,skip,force=false){
    if(restoring||!nav||!clock||leaving)return
    const now=performance.now()
    if(!force&&now-stamp<300)return
    stamp=now
    const {spot,focus:v}=nav
    if(skip||!['air','walk','roof','seat','food'].includes(v.mode)||(!nav.moved&&spot.index===0&&v.mode==='air')){
      if(last)forget()
      last=''
      return
    }
    const pose=[...v.base.toArray(),v.yaw,v.pitch,v.range,v.fov]
    const {travel,rate}=nav.progress||{}
    const signature=[rate,...pose.map(n=>n.toFixed(4)),spot.index,spot.code,v.mode,clock.hour,clock.wet,clock.magic].join()
    if(signature===last&&!force&&now-updated<30000)return
    last=signature;updated=now
    write({time:Date.now(),url:u.href,tab,mode:v.mode,pose,travel,rate,index:spot.index,code:spot.code,
      hour:clock.hour,wet:clock.wet,magic:clock.magic,retry},force)
  }
  function interrupted(nav,clock,skip){
    retry=true
    // 再読込中の連続失敗では、直前の散策記録と元の有効期限を保つ。
    const saved=prior||restoring
    if(saved&&!skip){
      write({...saved,retry:true},true)
      return
    }
    save(nav,clock,skip,true)
  }
  async function restore(nav,clock,chart,spots){
    const item=prior
    prior=null
    if(!item)return false
    const {mode,pose,index,code,hour,wet,magic}=item
    if(!['air','walk','roof','seat','food'].includes(mode)||!Array.isArray(pose)||pose.length!==7||!pose.every(Number.isFinite))return false
    const [x,y,z,yaw,pitch,range,fov]=pose
    if(Math.abs(x)>1300||Math.abs(y)>900||Math.abs(z)>1200||Math.abs(yaw)>1e6||Math.abs(pitch)>1.57||
       range<=0||range>2000||fov<10||fov>140)return false
    const spot=code?chart.all.find(s=>s.code===code):Number.isInteger(index)&&spots[index]
    // 地図を直接タップ、または掲載位置が更新済みの入口から散策中でも座標を捨てない。
    const root=spot||(index===-1&&['walk','air','roof'].includes(mode)?
      {name:'会場散策',zone:'会場マップ',mode,index:-1,mark:[x,y,z]}:null)
    if(!root)return false
    // navと時刻の途中状態で復元記録を上書きしない。最初の描画・GLの確認後に解除。
    restoring=item
    const a=Math.cos(pitch),dx=Math.sin(yaw)*a*range,dy=Math.sin(pitch)*range,dz=-Math.cos(yaw)*a*range
    const base=[x,y,z],p=mode==='air'?[x-dx,y-dy,z-dz]:base,t=mode==='air'?base:[x+dx,y+dy,z+dz]
    nav.resume({...root,mode,p,t,fov,rise:0},root.p?root:{...root,p,t,fov},item)
    if(Number.isFinite(hour)&&hour>=5.5&&hour<=21&&(clock.hour!==hour||clock.wet!==wet||clock.magic!==magic))
      await clock.change(hour,!!wet,!!magic)
    return true
  }
  function displayed(){restoring=null}
  return {save,interrupted,restore,displayed}
}
