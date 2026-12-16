// 同じタブ・同じツアーの描画が中断されたときだけ、直前の散策視点を一度復元する。
// 通常の離脱・再読み込みでは破棄。ブラウザが記録を禁止していても散策を続行できる。
export function returnView(){
  const key='expo2025.walk.v1'
  const u=new URL(location.href)
  u.searchParams.delete('lite')
  let prior=null,last='',stamp=-Infinity,leaving=false,retry=false
  const forget=()=>{try{sessionStorage.removeItem(key)}catch{}}
  try{
    const item=JSON.parse(sessionStorage.getItem(key))
    const age=Date.now()-item?.time
    if(item?.url===u.href&&age>=0&&age<300000&&
       (item.retry||document.body.dataset.recovery==='lite'||document.wasDiscarded||performance.getEntriesByType('navigation')[0]?.type==='reload'))prior=item
  }catch{}
  // 軽量再開の準備中に再び中断された場合、元の有効期限のまま視点を残す。
  if(prior&&document.body.dataset.recovery==='lite')last='pending'
  else forget()
  addEventListener('pagehide',()=>{leaving=true;if(!retry)forget()})
  addEventListener('pageshow',()=>{leaving=false;last=''})
  function save(nav,clock,skip,force=false){
    if(!nav||!clock||leaving)return
    const now=performance.now()
    if(!force&&now-stamp<500)return
    stamp=now
    const {spot,focus:v}=nav
    if(skip||!['air','walk','roof','seat','food'].includes(v.mode)||(!nav.moved&&spot.index===0&&v.mode==='air')){
      if(last)forget()
      last=''
      return
    }
    const pose=[...v.base.toArray(),v.yaw,v.pitch,v.range,v.fov]
    const signature=[...pose.map(n=>n.toFixed(4)),spot.index,spot.code,v.mode,clock.hour,clock.wet,clock.magic].join()
    if(signature===last&&!force)return
    last=signature
    try{
      sessionStorage.setItem(key,JSON.stringify({time:Date.now(),url:u.href,mode:v.mode,pose,index:spot.index,code:spot.code,
        hour:clock.hour,wet:clock.wet,magic:clock.magic,retry}))
    }catch{}
  }
  function interrupted(nav,clock,skip){
    retry=true
    // 再読込中の連続失敗では、直前の散策記録と元の有効期限を保つ。
    if(prior&&!skip){
      try{sessionStorage.setItem(key,JSON.stringify({...prior,retry:true}))}catch{}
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
    const root=spot||(index===-1&&mode==='walk'?{...spots[1],name:'会場散策',zone:'会場マップ',index:-1}:null)
    if(!root)return false
    const a=Math.cos(pitch),dx=Math.sin(yaw)*a*range,dy=Math.sin(pitch)*range,dz=-Math.cos(yaw)*a*range
    const base=[x,y,z],p=mode==='air'?[x-dx,y-dy,z-dz]:base,t=mode==='air'?base:[x+dx,y+dy,z+dz]
    nav.resume({...root,mode,p,t,fov,rise:0},root)
    if(Number.isFinite(hour)&&hour>=5.5&&hour<=21&&(clock.hour!==hour||clock.wet!==wet||clock.magic!==magic))
      await clock.change(hour,!!wet,!!magic)
    return true
  }
  return {save,interrupted,restore}
}
