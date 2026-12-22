// 光の広場と同じ節の接続と葉の形を、近くの実測樹にも使う。
// 元のインスタンスは実測の組立が済んだ株だけ外す。画面に二つの幹を重ねない。
import {readModel,modelSignal} from './resources.js'
import {districts} from './grove-districts.js'
import {stockLift} from './venue-stock.js'
const sculptors=new WeakMap()
export function registerGrove(scene,T,mat,shape){
 sculptors.set(scene,(r,fine,base)=>{
   const g=shape(40000+r[3],r[2],fine?false:true,r,base)
   const m=new T.Mesh(g,mat)
   m.name='会期測量の樹木 '+r[3]
   m.scale.setScalar(r[6]===35?16:11)
   return m
 })
}
const square=x=>x*x
const decoder=new TextDecoder()
export function surveyedGrove(scene,stock,mobile,park){
 const rows=new Map(),byTile=new Map()
 for(const t of stock){
   if(!Number.isInteger(t.stock))continue
   const i=Math.floor(t.x/64),j=Math.floor(t.z/64),key=i+','+j
   if(!districts[key])continue
   let tile=byTile.get(key)
   if(!tile){
     tile={key,x:64*i+32,z:64*j+32,at:0,loading:false,items:null,retry:0}
     byTile.set(key,tile)
   }
   rows.set(t.stock,t)
 }
 const tiles=[...byTile.values()],resident=new Map()
 const visible=new Set(),queue=[],work=[]
 const far=mobile?19:25,near=mobile?9:12
 const limit=mobile?38:60,full=mobile?12:20
 let epoch=0,loaded=0,pending=0,wake=true,dirty=true
 function fetchRow(tile){
   tile.loading=true
   pending++
   readModel(districts[tile.key],'gzip').then(blob=>{
     if(modelSignal.aborted)return
     const items=JSON.parse(decoder.decode(blob)),placed=[]
     for(const r of items){
       const t=rows.get(r[3])
       if(!t||(r[6]!==34&&r[6]!==35)||Math.abs(t.x-r[0])>.015||Math.abs(t.z-r[1])>.015)continue
       placed.push({t,row:r})
     }
     tile.items=placed
     loaded++
   }).catch(e=>{
     // 保管されていない図郭でも通常の樹形は残し、通信の再試行を毎フレーム行わない。
     if(!modelSignal.aborted){
       tile.retry=performance.now()+45000
       console.warn('樹木の取得を保留',tile.key,e.name)
     }
   }).finally(()=>{pending--;tile.loading=false;dirty=true})
 }
 function release(t){
   scene.remove(t.specimen)
   t.specimen.geometry.dispose()
   t.specimen=null
   resident.delete(t)
 }
 function select(p){
   epoch++
   queue.length=0
   work.length=0
   visible.clear()
   const nearby=[]
   const now=performance.now()
   for(const tile of tiles){
     const a=square(Math.max(0,Math.abs(tile.x-p.x)-32))+square(Math.max(0,Math.abs(tile.z-p.z)-32))
     if(p.y>far+23||a>square(far+20))continue
     tile.at=epoch
     if(!tile.items){
       if(!tile.loading&&now>=tile.retry)queue.push({tile,a})
       continue
     }
     if(p.y>far+14||a>square(far+4))continue
     for(const item of tile.items){
       const {t,row}=item
       const d=square(t.x-p.x)+square(t.z-p.z)+square(Math.max(0,p.y-(row[4]??t.values[1])-row[5]*.83))
       if(d<square(far+(t.specimen?3:0)))nearby.push({item,d})
     }
   }
   if(loaded>16){
     const cold=tiles.filter(u=>u.items&&u.at<epoch-1).sort((a,b)=>a.at-b.at)
     for(const t of cold){if(loaded<=16)break;t.items=null;loaded--}
   }
   if(pending<2&&queue.length){
     queue.sort((x,y)=>x.a-y.a)
     for(const x of queue){if(pending>=2)break;fetchRow(x.tile)}
   }
   // 分岐をまたぐときに、同じ枝が一歩ごとに作り直されるのを防ぐ。
   nearby.sort((x,y)=>x.d-y.d)
   let n=0
   for(const {item,d} of nearby){
     const t=item.t,old=resident.get(t)
     if(visible.size>=limit)break
     const fine=n<full&&d<square(near+(old?.fine?2.5:0))
     if(fine)n++
     visible.add(t)
     if(!old||fine!==old.fine)work.push({...item,fine})
   }
   let changed=false
   for(const t of resident.keys())if(!visible.has(t)){release(t);changed=true}
   dirty=false
   return changed
 }
 return (p,moved)=>{
   if(modelSignal.aborted)return false
   const build=sculptors.get(scene)
   if(!build)return false
   let changed=false
   if(moved||dirty||wake){changed=select(p);wake=false}
   // 一度の更新で一株まで。読み込む間も樹冠と地表を維持する。
   if(work.length){
     const {t,row,fine}=work.shift()
     const y=row[4]==null?t.values[1]:row[4]+stockLift(row[3])
     const m=build(row,fine,{x:t.x,y,z:t.z,park})
     m.position.set(t.x,y,t.z)
     if(t.specimen)release(t)
     else changed=true
     scene.add(m)
     t.specimen=m
     resident.set(t,{fine})
   }
   return changed
 }
}
