// B35-1 スシロー未来型万博店（会場35-1）。近景に入ったときだけ作る店内と店先。
// 既存外装のうち、この店の面だけを持つ「一般施設193」の不透明な窓・格子・英字を、奥の見える物に替える。
import {kit} from './hall-b35-1-kit.js'
import {room} from './hall-b35-1-room.js'
import {lobby,terrace} from './hall-b35-1-front.js'
import {access,doors,front,origin,toHall} from './hall-b35-1-plan.js'
const replaced=new Set([0x384850,0x84796a,0xebeeed,0x898988])
function openShell(mesh){
 const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color,ix=g.index,n=(ix||p).count
 const byte=v=>Math.round(255*v)
 let count=0
 for(let j=0;j+2<n;j+=3){
  const a=ix?ix.getX(j):j,k=byte(c.getX(a))<<16|byte(c.getY(a))<<8|byte(c.getZ(a))
  if(!replaced.has(k))continue
  if(ix){ix.setX(j+1,a);ix.setX(j+2,a)}else for(const i of [a+1,a+2])p.setXYZ(i,p.getX(a),p.getY(a),p.getZ(a))
  count++
 }
 if(count)(ix||p).needsUpdate=true
 return count
}
export function installHall({meshes,light,mobile}){
 const shell=meshes.find(m=>m.name==='一般施設193')
 if(shell)openShell(shell)
 const q=kit(mobile);room(q);lobby(q)
 const {list,dispose}=q.finish(light),venue=shell?.geometry.attributes.venue?.getX(0)??0
 list.push(terrace(light,venue,mobile))
 // 自動扉。近づくと開き、離れると閉まる。通行は妨げない。
 const leaves=list.filter(m=>m.userData.move).map(m=>({m,dx:m.userData.move.dx,at:m.userData.move.dx<0?doors.entrance:doors.exit,open:0}))
 for(const {m}of leaves)m.matrixAutoUpdate=false
 meshes.push(...list)
 let last=null
 function update(camera,seconds){
  const dt=last===null?0:Math.min(.1,Math.max(0,seconds-last));last=seconds
  const [x,z]=toHall(camera.position.x,camera.position.z),level=camera.position.y<4
  for(const d of leaves){
   const near=level&&Math.hypot(x-(d.at[0]+d.at[1])/2,z-front)<3.2,next=Math.min(1,Math.max(0,d.open+(near?1:-1)*dt*.8))
   if(next===d.open)continue
   d.open=next;const s=d.dx*(next*next*(3-2*next)),e=d.m.matrix.elements
   e[12]=s*origin[2];e[14]=s*origin[3];d.m.matrixWorldNeedsUpdate=true
  }
 }
 return {floor:access,update,dispose}
}
