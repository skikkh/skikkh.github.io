// B35-0 まねき食品 MANEKI FUTURE STUDIO JAPAN。
// 中央の暖簾から入り、右の受け取り口、客席、左の帰り口へ抜ける。右の口は持ち帰りの売場。
// 外装・提灯・店頭の二面の掲示は既存のまま。正面の三つの口をふさぐ面だけを外す。
import {kit,F,X,Z,A,B,toShop} from './hall-b35-0-kit.js'
import {dining,kitchen,L,back,inner,lobby} from './hall-b35-0-rooms.js'
import {entrance,shop,porch,openings} from './hall-b35-0-front.js'
const body=.2,front=5.52
// 体の中心が通れる範囲。壁からの距離は含めてある。
export const rooms=[
 [L+body,1.0,back+body,inner-body],
 [-3.25,-2.70,3.1,5.9],[-4.23,-2.64,4.95,5.9],
 [-.24,.73,3.1,3.9],[-2.2,1.56,lobby+body,5.2],[-.73,.75,5.0,5.9],
 [2.04,5.48,lobby+body,5.2],[2.67,4.49,5.0,5.9]
]
// 既存の庇の柱、竹の仕切り、店頭の二面の掲示。竹は中ほどの高さ2mの切れ目だけを通す。
const outside=[
 ...[[-6.013,-5.577],[-1.354,-.918],[.95,1.386],[5.576,6.012]].flatMap(([a,b])=>[[a,b,5.518,5.953],[a,b,10.216,10.652]]),
 ...[[-1.01,-.95],[.98,1.03]].flatMap(([a,b])=>[[a,b,5.95,7.45],[a,b,8.70,10.43]]),
 [-3.36,-1.21,10.514,10.636],[1.249,3.39,10.514,10.636]
]
export function openFront(meshes){
 const mesh=meshes.find(m=>m.userData.label==='3-35-0'),g=mesh?.geometry
 if(!g?.index?.array)return 0
 if(g.userData.manekiFront)return g.userData.manekiFront
 const I=g.index.array,p=g.attributes.position,cut=[]
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1])continue
  let hit=-1
  for(let k=0;k<3;k++){
   const x=p.getX(I[j+k])-X,z=p.getZ(I[j+k])-Z,u=x*A+z*B,v=z*A-x*B,y=p.getY(I[j+k])
   const n=Math.abs(v-front)<.02&&(Math.abs(y+.03)<.03||Math.abs(y-3.04)<.03)?openings.findIndex(([a,b])=>Math.min(Math.abs(u-a),Math.abs(u-b))<.03):-1
   if(n<0||k&&n!==hit){hit=-1;break}
   hit=n
  }
  if(hit>=0)cut.push(j)
 }
 // 口ごとに2枚、計6枚。数が違うときは別の面なので触らない。
 if(cut.length!==6)return 0
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 return g.userData.manekiFront=cut.length
}
export function installHall({meshes,light,mobile}){
 const opened=openFront(meshes),q=kit(mobile)
 entrance(q);shop(q);q.emit('入口と持ち帰り')
 porch(q);q.emit('日よけの下')
 dining(q);q.emit('客席')
 kitchen(q);q.emit('受け取り口と厨房')
 const made=q.finish(light),blocks=[...q.stops,...outside]
 meshes.push(...made.list)
 const clear=(u,v)=>!blocks.some(([a,b,c,d])=>{const x=Math.max(a-u,0,u-b),z=Math.max(c-v,0,v-d);return x*x+z*z<body*body})
 function floor(x,z,eye){
  const [u,v]=toShop(x,z)
  if(u<-6.01||u>6.01||v<-9.77||v>11.3||eye!==undefined&&Math.abs(eye-1.67)>.75)return
  if(v>5.72){
   if(!clear(u,v))return false
   return Math.abs(u)<.91&&v<10.5?F:0
  }
  if(!opened)return false
  return rooms.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d)&&clear(u,v)?F:false
 }
 // 敷地から離れたら店内の描画を止める。形は残し、戻ったときに作り直さない。
 const parts=made.list.slice()
 return {floor,opened,blocks,used:made.used,
  update(camera){
   if(!parts.length)return
   const p=camera.position,near=Math.hypot(p.x-X,p.z-Z)<(mobile?48:75)&&p.y<40
   if(parts[0].visible!==near)for(const m of parts)m.visible=near
  },
  dispose(){made.dispose();parts.length=0}
 }
}
