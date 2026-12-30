// 設定・保存は整数。絞り込みの途中の値や Shift は保存しない。
export const WALK_MAX=10
export const walkSetting=n=>Number.isFinite(n)?Math.max(1,Math.min(WALK_MAX,Math.round(n))):2

// 成功した一つの区画を、取得〜展開・転送と、館の準備〜設置に分けて計る。
// 描画方式ごとの読込順や解放条件を変えず、失敗・中断は標本に入れない。
export function recordWalkTime(queue,job,end){
  const sample=(previous,ms)=>{
    const seconds=Math.max(.03,Math.min(8,ms*.001))
    return previous?previous+.35*(seconds-previous):seconds
  }
  queue.fetchTime=sample(queue.fetchTime,job.expanded-job.started)
  queue.setupTime=sample(queue.setupTime,end-job.expanded)
}

// 選択済み区画の個々の建物に対して、水平な進路と交わる最短距離を求める。
// 屋上から離れた低層の床や頭上だけの構造物、真後ろは対象外。
function ahead({min,max},p,x,z,width,reach){
  if(p.y<min.y-3||p.y>max.y+4)return Infinity
  const left=min.x-p.x,right=max.x-p.x,near=min.z-p.z,far=max.z-p.z
  if((x>=0?right:left)*x+(z>=0?far:near)*z<0)return Infinity
  let enter=0,exit=reach
  if(Math.abs(x)<1e-6){
    if(left>width||right< -width)return Infinity
  }else{
    const a=(left-width)/x,b=(right+width)/x
    enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
  }
  if(Math.abs(z)<1e-6){
    if(near>width||far< -width)return Infinity
  }else{
    const a=(near-width)/z,b=(far+width)/z
    enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
  }
  return enter<=exit?enter:Infinity
}

// 実際に選ばれた最大 2 / 3 / 7 区画だけを見る。全区画の再選択・通信はしない。
function approach(queue,seen,p,dx,dz,yaw,speed,now){
  if(!queue)return WALK_MAX
  const job=queue.loading,active=job?.g
  // 一つずつ設置するため、進路上の次の区画には施工中の残り時間も加える。
  // 失敗後の再試行、取り消し、進まない待ち列を速度制限の根拠にし続けない。
  // 取得の後に展開できたら、設置待ちはそこから数える。列の古さで新しい処理を無視しない。
  if(job&&now-(job.expanded??job.started)>=12000)return WALK_MAX
  const fetch=queue.fetchTime||1.2,setup=queue.setupTime||.35
  let remaining=0,wait=0,cap=WALK_MAX
  if(job&&!job.signal.aborted&&!active.retries&&!active.retryAt){
    const expanded=job.expanded!=null
    const elapsed=Math.max(0,(now-(expanded?job.expanded:job.started))*.001)
    remaining=(expanded?0:setup)+Math.max((expanded?setup:fetch)-elapsed,.12+elapsed*.55)
    wait=remaining
  }
  const fx=Math.sin(yaw),fz=-Math.cos(yaw)
  for(const g of queue.selected){
    if(g.hi||g.retries||g.retryAt){seen.delete(g);continue}
    if(g===active&&!remaining)continue
    let entry=seen.get(g)
    if(!entry||now-entry.last>1000){
      entry={start:now,last:now}
      seen.set(g,entry)
    }
    entry.last=now
    if(g!==active&&now-entry.start>=12000)continue
    if(g!==active)wait+=fetch+setup
    const eta=(g===active?remaining:wait)+.25
    let distance=Infinity
    for(const box of g.boxes){
      // 横歩き、後退、周回時の見回しでは、足の進路とカメラ正面を別々に見る。
      distance=Math.min(distance,ahead(box,p,dx,dz,2.4,72),ahead(box,p,fx,fz,4.5,14))
      if(distance===0)break
    }
    let safe=distance/(eta*speed)
    // 進路上の区画は先行処理の完了も待つ。展開から設置へ移る瞬間の再加速を防ぐ。
    // 離れる、向きを変えて区画を外す、先行処理が完了・取消になった場合は持ち越さない。
    if(remaining&&distance<Infinity){
      if(entry.jobStart===job.started&&distance<=entry.distance)safe=Math.min(safe,entry.safe)
      entry.jobStart=job.started;entry.distance=distance;entry.safe=safe
    }else entry.jobStart=null
    cap=Math.min(cap,safe)
    if(cap<=1)return 1
  }
  return cap
}

export function walkLimit(queue){
  const seen=new WeakMap()
  let cap=WALK_MAX,average=0,previous=-Infinity,hold=0,paused=true
  // 歩行入力が途切れた区間をフレーム時間に加えない。減速中の上限と実測は保持する。
  function idle(){paused=true}
  function reset(){
    cap=WALK_MAX;average=hold=0;previous=-Infinity
  }
  // seconds は歩幅用の dt を丸める前の描画間隔。held は直前の会場が描けなかった時だけ。
  function advance(target,p,dx,dz,yaw,speed,dt,seconds,held,now){
    const gap=(now-previous)*.001
    if(gap>1)reset()
    previous=now
    const frame=Math.min(.32,Math.max(seconds,paused||gap>1?0:gap,.001))
    paused=false
    average+=average?(frame-average)*(1-Math.exp(-frame/(frame>average?.18:.6))):frame
    const render=WALK_MAX*(.036/average)**1.3
    let next=Math.max(1,Math.min(WALK_MAX,render,1.2/(speed*dt)))
    if(held)next=1
    else if(next>1)next=Math.min(next,approach(queue,seen,p,dx,dz,yaw,speed,now))
    // 危険側へはすぐ反応。短い空白をまたいで減速を保持し、復速は秒あたり最大 3 倍。
    if(cap-next>.12||next===1)hold=now+320
    if(next<cap)cap=next
    else if(now>=hold)cap=Math.min(next,cap+3*Math.min(.06,dt))
    return Math.min(target,cap)
  }
  return {advance,reset,idle}
}
