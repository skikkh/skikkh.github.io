// 近くの株だけ、遠景と同じ節の全てを使って幹・小枝・葉を足す。
// 遠景の骨格は足し終わるまで残し、枝ごとに入れ替える。読込前・上限超過の株も同じ木の中景のまま立つ。
import * as T from './lib/three.module.min.js'
import {readModel,modelSignal} from './resources.js'
import {districts} from './grove-districts.js'
import {summerStock,summerStem,summerShoots,summerShape} from './tree-sample-summer.js'
import {measuredRootDepth} from './park-plants.js'
import {surveyedStem,genericStem,sprigs,woodGeometry,sprayShape,leafShape} from './measured-canopy.js'
const square=x=>x*x
const decoder=new TextDecoder()
function pool(scene,light,{mat,cutout},shape,capacity,name){
 const queue=new T.InstancedInterleavedBuffer(new Float32Array(8*capacity),8,1)
 queue.setUsage(T.DynamicDrawUsage)
 shape.setAttribute('root',new T.InterleavedBufferAttribute(queue,4,0))
 shape.setAttribute('apex',new T.InterleavedBufferAttribute(queue,4,4))
 // 0本でも可視のままにし、最初の一枚と一緒にプログラムを準備する。0本の描画は発行されない。
 const m=new T.Mesh(shape,mat)
 m.name=name
 m.frustumCulled=false
 scene.add(m)
 light.cutouts.push({m,mat,cutout})
 return {array:queue.array,capacity,flush(n){
   shape.instanceCount=n
   if(!n)return
   queue.clearUpdateRanges()
   queue.addUpdateRange(0,8*n)
   queue.needsUpdate=true
 }}
}
export function surveyedGrove(scene,light,stock,mobile,park,{crown,detail,foliage,slots,band,far=mobile?46:61}){
 const byTile=new Map()
 // 全節を使うのは比較株だけ。遠方の帯の終端から18mで共通の骨格へ戻す。
 const reach=far+18
 let samples=false,rebuild=false
 function add(t){
   const i=Math.floor(t.x/64),j=Math.floor(t.z/64),key=i+','+j
   let tile=byTile.get(key)
   if(!tile){
     tile={key,x:64*i+32,z:64*j+32,at:0,loading:false,rows:null,retry:0,trees:[],survey:false}
     byTile.set(key,tile)
   }
   tile.trees.push(t)
   if(summerStock(t))t.summer=tile.summer=samples=true
   if(t.survey&&districts[key])tile.survey=true
 }
 for(const t of stock)add(t)
 const plots=foliage.plots.value,limits=foliage.limits.value
 const enter=mobile?15:20,leave=mobile?17:23,limit=mobile?38:60
 const sprays=pool(scene,light,crown,sprayShape(),mobile?15000:26000,'会場の樹木・枝先の房')
 const leaves=pool(scene,light,detail,leafShape(),mobile?1400:3200,'会場の樹木・枝先の葉')
 // 同時に見える二地区の大きい方で2648房。近接時も各房をどちらか一方にだけ入れる。
 const coarse=samples&&pool(scene,light,detail,summerShape(false),3000,'会場の樹木・夏の葉')
 const fine=samples&&pool(scene,light,detail,summerShape(true),mobile?1400:3000,'会場の樹木・夏の葉と主脈')
 const order=samples&&new Float32Array(coarse.capacity)
 let summerCount=0
 // 幹のメッシュは枠の数だけ最初に用意し、形状だけを入れ替えて解放する。
 const empty=new T.BufferGeometry()
 empty.setAttribute('position',new T.BufferAttribute(new Int16Array(0),3,true))
 const frames=Array.from({length:slots},()=>{
   const m=new T.Mesh(empty,detail.mat)
   m.visible=false
   scene.add(m)
   light.cutouts.push({m,mat:detail.mat,cutout:detail.cutout})
   return m
 })
 const free=frames.map((_,i)=>slots-1-i),resident=new Set()
 let work=[],epoch=0,loaded=0,pending=0,dirty=true,total=0,last=0
 function fetchRow(tile){
   tile.loading=true
   pending++
   readModel(districts[tile.key],'gzip').then(blob=>{
     if(modelSignal.aborted)return
     const rows=new Map()
     for(const r of JSON.parse(decoder.decode(blob)))if(r[6]===34||r[6]===35)rows.set(r[3],r)
     tile.rows=rows
     loaded++
   }).catch(e=>{
     // 届かない間も骨格の樹形は残し、通信の再試行を毎フレーム行わない。
     if(!modelSignal.aborted){
       tile.retry=performance.now()+45000
       console.warn('樹木の取得を保留',tile.key,e.name)
     }
   }).finally(()=>{pending--;tile.loading=false;dirty=true})
 }
 function release(t){
   const m=frames[t.slot]
   m.visible=false
   m.geometry.dispose()
   m.geometry=empty
   plots.fill(0,4*t.slot,4*t.slot+4)
   free.push(t.slot)
   if(t.summer){summerCount-=t.twigs.length/8;rebuild=true}
   else total-=t.twigs.length/8
   t.twigs=null
   t.slot=-1
   t.hidden=false
   resident.delete(t)
 }
 function build(t,row){
   const {own}=t,tree=own?own.tree():row?surveyedStem(row):genericStem(t.g,t.form)
   const seed=own?own.seed:row?row[3]:Math.round(t.x*1000)*31+Math.round(t.z*1000)
   const twigs=t.summer?summerShoots(tree,t,seed):sprigs(tree,seed,own?.trim),m=twigs.length/8
   t.size=m
   if(t.summer?summerCount+m>coarse.capacity:total+m>sprays.capacity)return false
   const slot=free.pop(),{x,y,z}=t
   // 箱や鉢の上の株は、下の地面まで根を伸ばさない。個別に測った株は取り付け済みの高さを保つ。
   const slope=!own&&park.stemHeight&&(row||Math.abs(park.stemHeight(x,z)-y)<.25)
   const g=woodGeometry(t.summer?summerStem(tree,t.stock):tree,slot,{x,y,z,park:slope?park:null},row?measuredRootDepth:null)
   for(let k=0;k<twigs.length;k+=8){
     twigs[k]+=x;twigs[k+1]+=y;twigs[k+2]+=z;twigs[k+3]+=slot
     twigs[k+4]+=x;twigs[k+5]+=y;twigs[k+6]+=z
   }
   const mesh=frames[slot]
   mesh.name=own?own.name:(row?'会期測量の樹木 ':'枝組みの樹木 ')+(t.stock??t.x+','+t.z)
   mesh.geometry=g
   mesh.position.set(x,y,z)
   mesh.scale.setScalar(g.userData.scale)
   mesh.visible=true
   plots[4*slot]=y;plots[4*slot+1]=1/t.h
   plots[4*slot+2]=Math.floor(255*Math.min(1,t.values[16]))+Math.min(.999,t.values[17])
   plots[4*slot+3]=0
   t.slot=slot;t.twigs=twigs;t.goal=1;t.fade=0;t.hidden=false
   if(t.summer){summerCount+=m;rebuild=true;t.goal=t.target}
   else total+=m
   resident.add(t)
   return true
 }
 function select(p){
   epoch++
   const queue=[],nearby=[],now=performance.now()
   for(const tile of byTile.values()){
     const a=square(Math.max(0,Math.abs(tile.x-p.x)-32))+square(Math.max(0,Math.abs(tile.z-p.z)-32))
     const range=tile.summer?reach+4:leave
     if(p.y>range+25||a>square(range+22))continue
     tile.at=epoch
     if(tile.survey&&!tile.rows&&!tile.loading&&now>=tile.retry)queue.push({tile,a})
     if(p.y>range+16||a>square(range))continue
     for(const t of tile.trees){
       const d=Math.sqrt(square(t.x-p.x)+square(t.z-p.z)+square(Math.max(0,p.y-t.y-t.h*.83)))
       if(t.summer){
         if(d>=reach)continue
         t.target=Math.min(1,(reach-d)/(reach-far))
       }else if(d>=(t.slot<0?enter:leave))continue
       const row=t.survey?tile.rows?.get(t.stock):null
       if(t.slot<0&&t.survey&&!row)continue
       // 既に立っている株を2.5m分優先し、上限の境で隣の株と交互に作り直さない。
       nearby.push({t,row,d:t.slot<0?d:d-2.5})
     }
   }
   if(loaded>16){
     const cold=[...byTile.values()].filter(u=>u.rows&&u.at<epoch-1).sort((a,b)=>a.at-b.at)
     for(const t of cold){if(loaded<=16)break;t.rows=null;loaded--}
   }
   queue.sort((x,y)=>x.a-y.a)
   for(const x of queue){if(pending>=2)break;fetchRow(x.tile)}
   nearby.sort((x,y)=>x.d-y.d)
   for(const t of resident)t.goal=0
   let n=0,sum=0
   work=[]
   for(const item of nearby){
     const {t}=item,m=t.size??420
     if(t.summer){
       if(t.slot<0)work.push(item)
       else t.goal=t.target
       continue
     }
     if(n>=limit||sum+m>sprays.capacity*.92){n=limit;continue}
     n++;sum+=m
     if(t.slot<0)work.push(item);else t.goal=1
   }
   dirty=false
 }
 // 目の前の枝先だけを一枚ずつの葉にする。境をまたぐ枝は両方へ入れ、割合は画素ごとに分ける。
 function fillSummer(p){
   // 葉柄から葉先まで同じ位置に保ち、近くでは葉の反りと主脈も立体にする。
   // 高密度時に近接用の上限を超えそうな時だけ、近い順に帯を狭める。
   const rank=(a,j)=>Math.fround(Math.hypot(a[j]-p.x,a[j+1]-p.y,a[j+2]-p.z)-.92*(a[j+3]%1))
   let cut=band[0]-.16,count=0
   if(summerCount>fine.capacity){
     for(const t of resident)if(t.summer){
       const a=t.twigs
       for(let j=0;j<a.length;j+=8){
         const d=rank(a,j)
         if(d<cut)order[count++]=d
       }
     }
     if(count>fine.capacity)cut=order.subarray(0,count).sort()[fine.capacity]
   }
   let n=0,m=0
   for(const t of resident)if(t.summer){
     const a=t.twigs
     for(let j=0;j<a.length;j+=8){
       const near=rank(a,j)<cut,dst=near?fine.array:coarse.array,offset=near?n:m
       for(let k=0;k<8;k++)dst[offset+k]=a[j+k]
       if(near)n+=8;else m+=8
     }
   }
   fine.flush(n/8);coarse.flush(m/8)
 }
 function fill(p){
   if(samples)fillSummer(p)
   let k=1,n=0,m=0
   const close=[]
   for(const t of resident){
     if(t.summer)continue
     const a=t.twigs
     if(square(t.x-p.x)+square(t.z-p.z)>square(band[1]+t.values[7]+1.5)||p.y>t.y+t.h+band[1]+1){
       sprays.array.set(a,n);n+=a.length
       continue
     }
     for(let i=0;i<a.length;i+=8)close.push(a,i,Math.sqrt(square(a[i]-p.x)+square(a[i+1]-p.y)+square(a[i+2]-p.z)))
   }
   for(let i=2;i<close.length;i+=3)if(close[i]<band[1]+.6)m++
   // 密な林では、上限の本数がちょうど入る距離まで帯を寄せる。歩いた分だけ連続に動く。
   if(m>leaves.capacity){
     const reach=new Float32Array(m)
     m=0
     for(let i=2;i<close.length;i+=3)if(close[i]<band[1]+.6)reach[m++]=close[i]
     reach.sort()
     k=Math.max(.1,(reach[leaves.capacity]-.6)/band[1])
   }
   limits[0]=k*band[0];limits[1]=k*band[1]
   m=0
   for(let i=0;i<close.length;i+=3){
     const a=close[i],j=close[i+1],d=close[i+2]
     if(d<limits[1]+.6&&m<leaves.array.length){for(let q=0;q<8;q++)leaves.array[m+q]=a[j+q];m+=8}
     // 現れる途中の株は、房が全て揃ってから葉へ移る。
     if(d>limits[0]-.6||plots[4*Math.floor(a[j+3])+3]<2){for(let q=0;q<8;q++)sprays.array[n+q]=a[j+q];n+=8}
   }
   sprays.flush(n/8);leaves.flush(m/8)
 }
 return {get rebuild(){return rebuild},add(t){add(t);dirty=true},update(p,moved){
   rebuild=false
   if(modelSignal.aborted)return false
   const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-last)*.001))
   last=now
   let changed=false,refill=moved&&resident.size>0
   if(moved||dirty)select(p)
   for(const t of resident){
     if(t.summer){
       const hidden=t.hidden
       t.fade+=Math.max(-dt/.4,Math.min(dt/.5,t.goal-t.fade))
       if(!t.goal&&(!t.fade||Math.hypot(t.x-p.x,t.z-p.z)>reach+9)){
         release(t);changed=refill=true;continue
       }
       t.hidden=t.fade>=1
       if(hidden!==t.hidden)changed=rebuild=true
       plots[4*t.slot+3]=t.fade
       continue
     }
     if(!t.goal&&(square(t.x-p.x)+square(t.z-p.z)>square(leave+9)||p.y>t.y+t.h+leave+9)){release(t);changed=refill=true;continue}
     if(t.goal){
       if(t.fade>=2)continue
       const before=t.fade
       t.fade=Math.min(2,t.fade+dt/.5)
       if(before<1&&t.fade>=1){t.hidden=true;changed=true}
       if(t.fade===2)refill=true
     }else{
       if(t.hidden){t.hidden=false;t.fade=1;changed=refill=true}
       t.fade-=dt/.4
       if(t.fade<=0){release(t);changed=refill=true;continue}
     }
     plots[4*t.slot+3]=t.fade
   }
   // 一度の更新で一株まで。
   if(work.length&&free.length){
     const {t,row}=work.shift()
     if(t.slot<0&&build(t,row))changed=refill=true
   }
   if(refill)fill(p)
   return changed
 }}
}
