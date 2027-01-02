// 近くの株だけ、遠景と同じ節の全てを使って幹・小枝・葉を足す。
// 遠景の骨格は足し終わるまで残し、枝ごとに入れ替える。読込前・上限超過の株も同じ木の中景のまま立つ。
import * as T from './lib/three.module.min.js'
import {readModel,modelSignal} from './resources.js'
import {districts} from './grove-districts.js'
import {summerStock,summerStem,summerShoots,summerShape} from './tree-sample-summer.js'
import {measuredRootDepth} from './park-plants.js'
import {surveyedStem,genericStem,sprigs,woodGeometry} from './measured-canopy.js'
import {sprayShape,leafShape} from './ext-common-s-leaf.js'
import {prune} from './ext-common-s-thin.js'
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
   else t.values[19]=1 // 共通の夏の葉序。7株の識別・房・葉は従来どおり。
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
 // update に渡るのは主カメラの position そのもの。反射や影の描画で入場を確定しない。
 // 既存のリンク待ち中は前の画面が残る。待ちを増やさず、その間に出来た株だけ完成形で出す。
 let eye,camera,opening=false
 const before=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,root,view,target){
   if(view.isPerspectiveCamera&&view.position===eye){camera=view;opening=false}
   before.call(this,renderer,root,view,target)
 }
 let X=Infinity,Y=Infinity,Z=Infinity,startX,startY,startZ,arriving=false
 const forward=new T.Vector3()
 function look(p){
   eye=p
   if(square(p.x-X)+square(p.y-Y)+square(p.z-Z)>625){
     startX=p.x;startY=p.y;startZ=p.z
     opening=arriving=true
   }else{
     if(!camera||camera.position!==p)opening=false
     // 入場地点から歩き出したら、従来の距離順・退避の余裕を保つ。
     if(square(p.x-startX)+square(p.y-startY)+square(p.z-startZ)>6.25)arriving=false
   }
   X=p.x;Y=p.y;Z=p.z
   if(!arriving)return
   if(camera?.position!==p){forward.set(0,0,0);return}
   forward.set(0,0,-1).applyQuaternion(camera.quaternion)
   const length=Math.hypot(forward.x,forward.z)
   if(length>.2)forward.multiplyScalar(1/length)
   else forward.set(0,0,0)
 }
 // 収容する株は従来どおり距離で決め、組む順だけを変える。手前や正面を先に、
 // 中景と葉序の差が大きい比較株は近くにあるときだけ繰り上げる。
 function priority(t,d,p){
   const dot=forward.x*(t.x-p.x)+forward.z*(t.z-p.z)
   const score=d+4*Math.max(0,d-dot)
   return t.summer&&d<enter+12?score*.26:score
 }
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
   else {
     total-=t.twigs.length/8
     // 速い移動で中景の帯をまたいで退場したときは、遠景の配列も再構成する。
     if(t.outside)rebuild=true
   }
   t.twigs=null
   t.slot=-1
   t.hidden=false
   resident.delete(t)
 }
 function build(t,row,dt){
   const {own}=t,tree=own?own.tree():row?surveyedStem(row):genericStem(t.g,t.form)
   const seed=own?own.seed:row?row[3]:Math.round(t.x*1000)*31+Math.round(t.z*1000)
   const twigs=t.summer?summerShoots(tree,t,seed):t.tips?prune(sprigs(tree,seed),t.tips):sprigs(tree,seed,own?.trim),m=twigs.length/8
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
   plots[4*slot]=y;plots[4*slot+1]=1/t.h
   plots[4*slot+2]=Math.floor(255*Math.min(1,t.values[16]))+Math.min(.999,t.values[17])
   t.slot=slot;t.twigs=twigs;t.goal=t.target
   // 主画面に出てからは元から初回に転送する夏の比較株だけ一更新分進める。
   // 一般株は従来どおり次の更新で転送。通信待ちの時間をまとめて足さない。
   const step=arriving&&t.summer?dt/.5:0
   t.fade=opening?t.goal:Math.min(step,t.goal)
   mesh.visible=!!t.summer||t.fade>0
   plots[4*slot+3]=t.fade
   t.hidden=t.fade>=1
   if(t.summer){summerCount+=m;rebuild=true}
   else {total+=m;t.keep=true}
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
     const request=tile.survey&&!tile.rows&&!tile.loading&&now>=tile.retry?{tile,a,rank:Infinity}:null
     if(request&&!arriving)queue.push(request)
     if(p.y>range+16||a>square(range))continue
     for(const t of tile.trees){
       const d=Math.sqrt(square(t.x-p.x)+square(t.z-p.z)+square(Math.max(0,p.y-t.y-t.h*.83)))
       if(t.summer){
         if(d>=reach)continue
         t.target=Math.min(1,(reach-d)/(reach-far))
       }else{
         if(d>=(t.slot<0?enter:leave))continue
         // 準備済みの全節の割合を距離で決める。読込直後にも一気に枝を交換しない。
         const k=Math.max(0,Math.min(1,(enter-d)/(mobile?5:6)))
         t.target=k*k*(3-2*k)
       }
       const row=t.survey?tile.rows?.get(t.stock):null
       if(t.slot<0&&t.survey&&!row){
         // 区画の角からの距離より、今その中で必要な実測株を優先。
         if(request&&arriving)request.rank=Math.min(request.rank,priority(t,d,p))
         continue
       }
       // 既に立っている株を2.5m分優先し、上限の境で隣の株と交互に作り直さない。
       nearby.push({t,row,d:t.slot<0?d:d-2.5})
     }
     if(request&&arriving&&request.rank<Infinity)queue.push(request)
   }
   // 取得中の2区画も16区画に含める。新しい要求が来た時だけ古い区画を退避。
   const need=Math.min(queue.length,2-pending)
   if(loaded+pending+need>16){
     const cold=[...byTile.values()].filter(u=>u.rows&&u.at<epoch).sort((a,b)=>a.at-b.at)
     for(const t of cold){if(loaded+pending+need<=16)break;t.rows=null;loaded--}
   }
   queue.sort((x,y)=>x.rank-y.rank||x.a-y.a)
   for(const x of queue){if(pending>=2||loaded+pending>=16)break;fetchRow(x.tile)}
   nearby.sort((x,y)=>x.d-y.d)
   for(const t of resident){t.goal=0;t.keep=false}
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
     if(t.slot<0)work.push(item)
     else {t.goal=t.target;t.keep=true}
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
 // 房の距離は1mm刻みで一度だけ計算。視点が50cm動くまで同じ配列を使う。
 // 動くたびに数万要素の参照配列を作らない。並べ替えるのは近い候補だけ。
 const distances=new Uint16Array(sprays.capacity),sorted=new Uint16Array(sprays.capacity)
 function fill(p){
   if(samples)fillSummer(p)
   const radius=Math.round((band[1]+.6)*1000)
   let n=0,m=0
   for(const t of resident){
     if(t.summer||!t.fade)continue
     const a=t.twigs
     for(let i=0;i<a.length;i+=8){
       const d2=square(a[i]-p.x)+square(a[i+1]-p.y)+square(a[i+2]-p.z)
       const d=d2<square(band[1]+.6)?Math.floor(1000*Math.sqrt(d2)):radius
       distances[n++]=d
       if(d<radius)sorted[m++]=d
     }
   }
   const end=m>leaves.capacity?sorted.subarray(0,m).sort()[leaves.capacity]:radius
   limits[1]=Math.max(.001,(end-600)*.001)
   limits[0]=limits[1]*band[0]/band[1]
   const begin=limits[0]*1000-601
   let k=0
   n=m=0
   for(const t of resident){
     if(t.summer||!t.fade)continue
     const a=t.twigs
     for(let j=0;j<a.length;j+=8){
       const d=distances[k++]
       if(d<end){for(let q=0;q<8;q++)leaves.array[m+q]=a[j+q];m+=8}
       if(d>begin){for(let q=0;q<8;q++)sprays.array[n+q]=a[j+q];n+=8}
     }
   }
   sprays.flush(n/8);leaves.flush(m/8)
 }
 return {get rebuild(){return rebuild},add(t){add(t);dirty=true},update(p,moved,still){
   rebuild=false
   if(modelSignal.aborted)return false
   const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-last)*.001))
   last=now
   if(moved||dirty||work.length)look(p)
   let changed=false,refill=moved&&resident.size>0
   if(moved||dirty)select(p)
   for(const t of resident){
     if(t.summer){
       const hidden=t.hidden
       if(opening&&t.goal>t.fade)t.fade=t.goal
       else t.fade+=Math.max(-dt/.4,Math.min(dt/.5,t.goal-t.fade))
       if(!t.goal&&(!t.fade||Math.hypot(t.x-p.x,t.z-p.z)>reach+9)){
         release(t);changed=refill=true;continue
       }
       t.hidden=t.fade>=1
       if(hidden!==t.hidden)changed=rebuild=true
       plots[4*t.slot+3]=t.fade
       continue
     }
     const r2=square(t.x-p.x)+square(t.z-p.z)
     t.outside=r2+square(Math.max(0,p.y-t.h-2))>=square(limits[2]-.5)
     if(!t.goal&&(r2>square(leave+9)||p.y>t.y+t.h+leave+9)){release(t);changed=refill=true;continue}
     // 止まった位置が選別の50cm未満でも、すでに読んだ株は近景への移行を終える。
     if(still&&t.keep&&t.target>0&&t.target<1){
       t.goal=r2+square(Math.max(0,p.y-t.y-t.h*.83))<=square(enter-(mobile?5:6))?1:t.target
     }
     const before=t.fade
     if(opening&&t.goal>t.fade)t.fade=t.goal
     else t.fade+=Math.max(-dt/.58,Math.min(dt/.58,t.goal-t.fade))
     if(!t.fade&&!t.keep){release(t);changed=refill=true;continue}
     if(t.hidden!==(t.fade>=1)){t.hidden=t.fade>=1;changed=true}
     if((before===0)!==(t.fade===0)){frames[t.slot].visible=t.fade>0;refill=true}
     plots[4*t.slot+3]=t.fade
   }
   // 一度の更新で一株まで。
   if(work.length&&free.length){
     // 静止して向きだけ変えた場合も、残りの枠の中で順番を決め直す。
     let index=0,best=Infinity
     if(arriving)for(let i=0;i<work.length;i++){
       const item=work[i],score=priority(item.t,item.d,p)
       if(score<best){best=score;index=i}
     }
     const {t,row}=work[index]
     // 離脱する株の枠が空く前に同じ房を何度も組み直さない。
     if(t.summer||!t.size||total+t.size<=sprays.capacity){
       for(let i=index+1;i<work.length;i++)work[i-1]=work[i]
       work.length--
       if(build(t,row,dt))changed=refill=true
       else if(!t.summer)dirty=true // 実際の房数で次回の候補を絞り直す
     }else if(![...resident].some(u=>!u.summer&&!u.keep)){
       // 先に作った株の房数が推定を超え、退場待ちもない場合は実数で選び直す。
       dirty=true
     }
   }
   if(refill)fill(p)
   return changed
 }}
}
