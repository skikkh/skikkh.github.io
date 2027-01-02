// 3-1-0の三つ目の間口のうち、C-109（サイゴン屋台）のガラス・両開き・掲示だけを差し替える。
import * as T from './lib/three.module.min.js'
import {access,at,L} from './saigon-plan.js'
import {batch,finishes} from './saigon-surfaces.js'
import {notices} from './saigon-notices.js'
import {follow} from './ext-l-ink.js'
import {room,dining,counter} from './saigon-room.js'
export {access}
function openFront(meshes){
  const source=meshes.find(o=>o.name==='リングサイド東・三列の店先')
  if(!source)return
  const g=source.geometry,{position:p,uv}=g.attributes
  const change=[],idx=g.index.array,glass=[],sign=[],door=[]
  for(let j=0;j<idx.length;j+=3){
    const i=idx[j],k=idx[j+1],l=idx[j+2]
    if(i===k)continue
    const x=(p.getX(i)+p.getX(k)+p.getX(l))/3-61.77
    if(x<L-.018||x>6.48)continue
    const z=p.getZ(i),y=Math.max(p.getY(i),p.getY(k),p.getY(l))
    if(z<13.676||z>13.86||y>2.851)continue
    const t=uv.getX(i)
    if(t>.16&&t<.25)glass.push(j)
    else if(t>.51&&t<.88)sign.push(j)
    else if(t>.33&&t<.46&&Math.abs(x)<.928)door.push(j)
  }
  // 缶・ポスター・縁の材質割当が変わった場合に別の面を消さない。
  if(!glass.length||!sign.length||!door.length)return
  for(const j of glass.concat(door,sign)){change.push(j,idx[j+1]);idx[j+1]=idx[j]}
  g.index.needsUpdate=true
  return {counts:[glass.length,door.length,sign.length],close(){
    for(let i=0;i<change.length;i+=2)idx[change[i]+1]=change[i+1]
    g.index.needsUpdate=true
  }}
}
export function installHall({meshes,light,mobile}){
  const cut=openFront(meshes)
  if(!cut)return {floor(){},stats:()=>({opened:false})}
  let sheet
  try{
    const m=batch(),panes=batch(),fx=batch(),chairs=batch(),countertop=batch()
    const ao=room(m,panes,fx);dining(chairs,ao);counter(countertop,ao)
    sheet=notices(mobile)
    const mat=finishes(light),own=[]
    const add=(g,a,title,k=0)=>{
      const o=new T.Mesh(g,a)
      o.name='サイゴン屋台・'+title;o.renderOrder=k
      o.matrixAutoUpdate=false;o.updateMatrix()
      own.push(o)
      return o
    }
    const shell=add(m.geometry(),mat.room,'店先と吊り籠')
    const seats=add(chairs.geometry(),mat.room,'客席')
    const stall=add(countertop.geometry(),mat.room,'注文と受取')
    const prints=add(sheet.geometry,follow(mat.print(sheet.map),sheet.map),'献立と壁画')
    const shadows=add(fx.geometry(),mat.shade,'足元',1)
    const glazing=add(panes.geometry(),mat.glass,'ガラス',3)
    glazing.material.forceSinglePass=true;shadows.material.forceSinglePass=true
    const distant=batch()
    distant.box(-.585,1.47,.35,13.86,2.963,.053,0x312929,0,1.21,0,1)
    const cover=add(distant.geometry(),mat.room,'遠景の窓奥')
    cover.visible=false
    meshes.push(...own)
    function update(camera){
      const {x,y,z}=camera.position,[s,d]=at(x,z)
      const dist=Math.hypot(Math.max(0,L-s,s-6.3),Math.max(0,-d,d-19),Math.max(0,y-4))
      const near=dist<(mobile?53:74)
      mat.near.value=Math.min(1,Math.max(0,(d+1.74)/2.9))
      shell.visible=glazing.visible=prints.visible=near
      seats.visible=stall.visible=shadows.visible=near
      cover.visible=!near
    }
    function dispose(){cut.close();sheet.map.dispose()}
    return {floor:access,update,dispose,stats:()=>({opened:cut.counts,faces:own.reduce((s,m)=>s+m.geometry.index.count/3,0)})}
  }catch(err){cut.close();sheet?.map.dispose();throw err}
}
