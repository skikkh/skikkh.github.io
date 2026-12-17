// 地表ナビゲーションの40cm間隔の通行データに沿って、近い目的地までA*探索する。
function clear(a,b,allowed,segment){
  if(segment&&!segment(a,b))return false
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.15)
  for(let j=1;j<=n;j++){
    if(!allowed(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n))return false
  }
  return true
}
export function route(start,target,allowed,segment=null){
  // 幅80 cmの開口は、格子が斜めに横断しても中心を通れる間隔で探索する。
  const inLane=Math.hypot(start.x-556.63,start.z+147.41)<85||Math.hypot(start.x+589.42,start.z+286.1)<96
  const space=inLane?.218:.4
  const length=Math.hypot(target.x-start.x,target.z-start.z)
  if(length<.12)return []
  if(clear(start,target,allowed,segment))return [target]
  const nx=Math.round((target.x-start.x)/space),nz=Math.round((target.z-start.z)/space)
  const margin=45,w=Math.abs(nx)+2*margin+1,h=Math.abs(nz)+2*margin+1
  if(w*h>120000)return []
  const x0=margin+Math.max(0,-nx),z0=margin+Math.max(0,-nz)
  const gridPos=j=>({x:start.x+(j%w-x0)*space,z:start.z+(Math.floor(j/w)-z0)*space})
  const at=x0+z0*w,last=at+nx+nz*w
  const costs=new Float32Array(w*h).fill(Infinity),visited=new Uint8Array(w*h)
  const from=new Int32Array(w*h).fill(-1),valid=new Uint8Array(w*h)
  const heap=[]
  function offer(j,priority){
    let n=heap.length
    while(n){
      const parent=(n-1)>>1
      if(heap[parent].priority<=priority)break
      heap[n]=heap[parent];n=parent
    }
    heap[n]={j,priority}
  }
  function pop(){
    const top=heap[0],tail=heap.pop()
    if(!heap.length)return top.j
    let n=0
    while(2*n+1<heap.length){
      let child=2*n+1
      if(child+1<heap.length&&heap[child+1].priority<heap[child].priority)child++
      if(heap[child].priority>=tail.priority)break
      heap[n]=heap[child];n=child
    }
    heap[n]=tail
    return top.j
  }
  function free(j){
    if(valid[j])return valid[j]===1
    const a=gridPos(j)
    valid[j]=allowed(a.x,a.z)?1:2
    return valid[j]===1
  }
  costs[at]=0;offer(at,0)
  let best=at,dist=length
  for(let n=0;n<10500&&heap.length;n++){
    const j=pop()
    if(visited[j])continue
    visited[j]=1
    const a=gridPos(j),d=Math.hypot(target.x-a.x,target.z-a.z)
    if(d<dist){best=j;dist=d}
    if(j===last||d<.295)break
    const x=j%w,y=Math.floor(j/w)
    if(x===0||x===w-1||y===0||y===h-1)continue
    for(let k=-1;k<=1;k++)for(let m=-1;m<=1;m++){
      const id=j+k+w*m
      const next=costs[j]+(k*m?1.41421356:1.)
      if(visited[id]||next>=costs[id]-.0001||!free(id))continue
      if(k*m&&(!free(j+k)||!free(j+w*m)))continue
      const b=gridPos(id)
      if(!allowed((a.x+b.x)*.5,(a.z+b.z)*.5)||(segment&&!segment(a,b)))continue
      costs[id]=next;from[id]=j
      offer(id,next+Math.hypot(target.x-b.x,target.z-b.z)/space*1.06)
    }
  }
  if(best===at||dist>Math.max(2.6,length*.33))return []
  const all=[]
  for(let j=best;j!==at;j=from[j])all.push(gridPos(j))
  all.reverse()
  if(clear(all[all.length-1],target,allowed,segment))all.push(target)
  const stops=[]
  let here=start
  for(let n=0;n<all.length;){
    let next=n
    for(let j=n+1;j<all.length;j++){
      if(!clear(here,all[j],allowed,segment))break
      next=j
    }
    here=all[next];stops.push(here);n=next+1
  }
  return stops
}
