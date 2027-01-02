// 協会の営業参加店舗資料集の実寸平面を、会期中の点群の開口に合わせる。
// 既存の大きな外壁面は開口の輪郭で切り、切れ端のUVと法線を補間する。
import * as T from './lib/three.module.min.js'
import {roomTool} from './bathhouse-kit.js'
import {plan} from './gate-room-kit.js'
import {gateMarketEntry,gateMarketSigns} from './ext-w-gate-market.js'

function cutFace(mesh,local,doors){
  const g=mesh.geometry,attr=g.attributes,pos=attr.position
  const ix=g.index.array,tail=[],hidden=[],added=[]
  function clip(poly,field,v,sign){
    const r=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],p=(a[field]-v)*sign,q=(b[field]-v)*sign
      if(p>=0)r.push(a)
      if(p*q<0){
        const t=p/(p-q)
        r.push(a.map((k,j)=>k+t*(b[j]-k)))
      }
    }
    return r
  }
  const row=i=>[...local(pos.getX(i),pos.getZ(i)),pos.getY(i)]
  for(let i=0;i<ix.length;i+=3){
    const ids=[ix[i],ix[i+1],ix[i+2]]
    const a=row(ids[0])
    if(Math.abs(a[1])>.046)continue
    const coords=[a,row(ids[1]),row(ids[2])]
    if(coords.some(p=>Math.abs(p[1])>.046)||Math.max(...coords.map(p=>p[2]))-Math.min(...coords.map(p=>p[2]))<.1)continue
    let polys=[coords.map((p,i)=>[...p,+(i===0),+(i===1),+(i===2)])],change=false
    for(const [left,right,h] of doors){
      const next=[]
      for(const poly of polys){
        if(!poly.some(p=>p[0]>left)||!poly.some(p=>p[0]<right)||!poly.some(p=>p[2]<h)){next.push(poly);continue}
        const mid=clip(clip(poly,0,left,1),0,right,-1)
        if(!mid.some(p=>p[2]<h)){next.push(poly);continue}
        change=true
        for(const q of [clip(poly,0,left,-1),clip(poly,0,right,1),clip(mid,2,h,1)])if(q.length>=3)next.push(q)
      }
      polys=next
    }
    if(!change)continue
    hidden.push(i)
    for(const poly of polys){
      const start=pos.count+added.length
      for(const p of poly)added.push([ids,p])
      for(let n=2;n<poly.length;n++)tail.push(start,start+n-1,start+n)
    }
  }
  if(!hidden.length)return
  for(const [key,value]of Object.entries(attr)){
    const width=value.itemSize,original=value.array
    const result=new original.constructor(original.length+width*added.length)
    result.set(original)
    let j=original.length
    for(const [ids,p]of added)for(let n=0;n<width;n++){
      result[j++]=p[3]*original[ids[0]*width+n]+p[4]*original[ids[1]*width+n]+p[5]*original[ids[2]*width+n]
    }
    g.setAttribute(key,new T.BufferAttribute(result,width,value.normalized))
  }
  const newIx=new (pos.count+added.length>=65535?Uint32Array:ix.constructor)(ix.length+tail.length)
  newIx.set(ix);newIx.set(tail,ix.length)
  for(const i of hidden)newIx[i+1]=newIx[i+2]=newIx[i]
  g.setIndex(new T.BufferAttribute(newIx,1))
  mesh.userData.removedToiletFaces=(mesh.userData.removedToiletFaces||0)+hidden.length
}
const ivory=0xe0ddd3,tile=0xc1bab0,door=0xb5b1aa,rail=0x999994
// 壁芯間の境界をそのまま各列の端にする。
function interior(scene,light,ground,place){
  const {chart,origin,k,name}=place
  const [x,z]=chart.pos(...origin),[u,v]=chart.pos(origin[0]+k,origin[1])
  const kit=roomTool(scene,light,ground,name,place.center,19,[x,z,u-x,v-z])
  const {wall,plank,deck,doors,basins,urinals}=kit
  function line(a,b,c,d,n){
    return Array.from({length:n+1},(_,j)=>[a+(c-a)*j/n,b+(d-b)*j/n])
  }
  const edge=(...ps)=>wall(ps,ivory,2.58,.098)
  const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
  const shelf=(a,b,c,d,n)=>basins(line(a,b,c,d,n))
  function stalls(p,q,r,s,count,t){
    const row=line(p,q,r,s,count)
    doors(row,door,rail,2.13,'普通',.72)
    for(const [x,z]of row)edge([x,z],p===r?[t,z]:[x,t])
    edge(...(p===r?[[t,q],[t,s]]:[[p,t],[r,t]]))
  }
  function closed(a,b,c,d){
    const row=[[a,b],[c,d]]
    doors(row,door,rail,2.58,'普通',1)
  }
  function floor(a,b,c,d,h){
    const loop=box(a,b,c,d)
    deck(loop,.001,.012,tile)
    deck(loop,h,h+.041,ivory)
  }
  place.fit({kit,ground,edge,closed,shelf,stalls,floor,urinals,plank})
  const out=kit.end()
  if(place.signs)out.group.add(place.signs(light,chart,out.group))
  out.passage=(x,z)=>{
    if(Math.abs(x-out.group.position.x)>19||Math.abs(z-out.group.position.z)>19)return false
    return place.inside(...chart.uv(x,z))
  }
  return out
}
const west=plan(-667.44,-245.52,33.728)
const east=plan(121.55,-338.99,16.676)
const westMarket={
 name:'西ゲートマーケットプレイス W35',group:44,chart:west,
 origin:[0,0],k:.01809,center:[335,330],
 cut:m=>cutFace(m,(x,z)=>west.uv(x,z),[[5.48,8.41,2.54]]),
 inside:(x,z)=>x>.21&&x<11.96&&z>0&&z<11.73||x>5.49&&x<8.4&&z>-.72&&z<=0,
 signs:gateMarketSigns,
 fit({kit,ground,edge,stalls,shelf,urinals,plank,floor}){
   // J棟　外部の開口、二つの引戸、男女の左右の折れ。
   floor(9,2,664,660,2.65)
   edge([12,8],[302,8]);edge([465,8],[665,8],[665,652],[15,652],[15,6])
   edge([32,90],[41,90]);edge([104,90],[228,90])
   gateMarketEntry(kit,west,ground)
   edge([228,90],[228,217],[522,217],[522,90],[598,90],[598,159],[543,159],[543,217],[596,217],[596,242],[176,242],[176,177],[208,177],[208,90])
   edge([395,91],[395,218])
   edge([31,175],[100,175]);edge([338,242],[338,647])
   // 便房は閉扉、洗面台は壁際、男子の島は両側に器具がある。
   stalls(142,411,142,642,4,32)
   stalls(229,243,229,642,8,318)
   stalls(444,388,444,642,5,357)
   shelf(46,182,46,407,5)
   shelf(580,258,356,258,5)
   edge([553,350],[553,584])
   urinals([553,369],[553,590],5,.049)
   // 設備表の小便器は9基。図上の残る1か所の器具は形状を保留。
   urinals([553,590],[553,413.2],4,.049)
   plank([599,92],[664,92],ivory,.095,2.6,2.18)
 }
}
const eastMarket={
 name:'リングサイドマーケットプレイス東 E46',group:1,chart:east,
 origin:[14.112,-.204],k:.01733,center:[374,341],
 // この4つの切り口は隣の店先（market-bays.js）が目印に使うので動かさない。見える戸口は ext-ring-markets.js が実写の寸法で作る。
 cut:m=>cutFace(m,(x,z)=>{const [u,v]=east.uv(x,z);return [u,v-10.193]},[[17.31,18.69,2.39],[19.51,20.74,2.22],[22.29,23.52,2.22],[24.42,25.92,2.39]]),
 inside:(x,z)=>x>15.43&&x<25.97&&z>.74&&z<10.19||
   z>=10.19&&z<10.95,
 fit({edge,closed,stalls,shelf,urinals,floor}){
   // C棟の前面。正面中央に段差のない2室、左が女子、右が男子。
   // 外の壁は店先の硝子と同じ面（ext-ring-markets.js の v=-4.49）。入口の前の線を 593 から 566 へ下げる。
   floor(68,72,687,566,2.52)
   edge([69,566],[69,73],[686,73],[686,566])
   edge([69,562],[167,562]);edge([262,562],[270,562]);edge([426,562],[435,562])
   // 左の入口奥は点群の壁端 (16.6,8.0) で左折する。
   edge([147,475],[147,415],[373,415],[373,77])
   edge([389,73],[389,344])
   edge([267,562],[267,459],[580,459],[580,562])
   edge([430,459],[430,562])
   for(const [l,r] of [[267,300],[352,427],[435,493],[545,580]])edge([l,562],[r,562])
   closed(267,541,427,541);closed(435,541,580,541)
   edge([147,475],[267,475])
   stalls(160,83,160,374,5,86)
   stalls(269,83,269,373,5,363)
   stalls(582,83,582,373,5,676)
   urinals([389,319],[389,89],5,.049)
   shelf(187,431,369,431,4)
   shelf(398,431,566,431,3)
 }
}
export const marketRooms=[westMarket,eastMarket].map(o=>({
  groups:[o.group],cut:o.cut,build:(scene,light,ground)=>interior(scene,light,ground,o)
}))
