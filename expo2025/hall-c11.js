// C11 トルコ館の館内。建物5の近景と一緒に組み立て、解放される直前に扉を元へ戻す。
// 順路は正面扉 → 月と太陽 → 顔の円形表示・織物・陶芸 → 映像と船体の通路 → 岩窟の門 → 物販 → 同じ道を戻って正面扉。
// 通り抜けの出口はない。上階、レジ裏、階段、避難口は来場写真で閉じているため歩行に含めない。
import * as T from './lib/three.module.min.js'
import {Parts,toLocal,F} from './hall-c11-parts.js'
import {surfaceMaterial,printMaterial} from './hall-c11-shade.js'
import {prints} from './hall-c11-prints.js'
import {shell,foyer,foyerPrints,ship,theatre,theatrePrints,rocks,leaves,leafPrints,posts,gate} from './hall-c11-rooms.js'
import {shop,shopPrints,columns} from './hall-c11-shop.js'

// 体の幅を見込んだ通行域。[左,右,奥,手前]、館の局所座標。
const body=.23
const rooms=[
 [-1.33,1.39,-.6,.11],
 [-2.76,6.0,-7.76,-.37],[-3.4,-2.6,-6.0,-5.45],
 [.10,6.0,-12.0,-7.76],[-2.70,1.04,-15.1,-8.5],[.10,1.04,-8.6,-7.7],
 [-2.68,1.02,-18.2,-15.0],[-2.68,1.40,-25.0,-18.1],[-2.4,1.40,-29.0,-24.9],[-.6,1.40,-29.35,-28.9],
 [gate.x0+.2,gate.x1-.2,-31.45,-29.2],[-.74,1.45,-33.86,-31.42],
 [1.40,5.95,-34.40,-31.32],[2.15,5.95,-34.40,-27.30],[4.03,5.95,-27.4,-23.56]
]
// 展示物と什器。[左,右,奥,手前]に体の幅を足して除く。
const blocks=[
 [-1.85,-1.38,-3.72,-3.28],[-1.02,1.42,-5.0,-4.6],[1.76,2.08,-4.40,-4.08],[2.50,3.60,-.88,-.36],
 [-1.98,-1.34,-7.3,-6.85],[5.45,5.97,-9.9,-9.02],[5.55,5.84,-10.54,-10.24],
 [1.05,1.43,-19.87,-18.63],[1.05,1.43,-21.82,-20.58],[1.05,1.25,-14.75,-13.65],[1.05,1.25,-17.45,-16.35],
 [1.92,2.47,-30.56,-28.04],[3.36,3.84,-31.74,-29.34],[5.30,5.75,-30.93,-28.81],
 [5.85,6.2,-35.4,-32.08],[5.86,6.2,-27.32,-26.08],[3.42,3.80,-27.06,-25.28]
]
const rounds=[[4.80,-10.95,.52],[5.56,-11.82,.42],[-2.76,-6.36,.85],[-2.33,-5.72,.42],[5.35,-34.25,.29],[5.32,-33.10,.27],[5.35,-31.35,.27],
 ...posts.map(([x,z])=>[x,z,.15]),[-1.45,-29.4,.55],[-2.3,-29.1,.65],...columns.map(z=>[6.2,z,.45])]

function gapToBelt(x,z){
 let near=9
 for(let i=1;i<posts.length;i++){
  const [a,b]=posts[i-1],[c,d]=posts[i],u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  near=Math.min(near,Math.hypot(x-a-u*t,z-b-v*t))
 }
 return near
}
// 支柱を結ぶ帯より階段側は、来場写真で閉じていた範囲。
function behindBelt(x,z){
 if(z>posts[0][1]||z<-29.4)return false
 for(let i=1;i<posts.length;i++){
  const [a,b]=posts[i-1],[c,d]=posts[i]
  if(z<=b&&z>=d)return x<a+(c-a)*(b-z)/(b-d)
 }
 return x<posts.at(-1)[0]
}
export function floorLocal(x,z,eyeY){
 if(!(x>-6.4&&x<6.4&&z>-36.1&&z<=.62))return undefined
 if(Number.isFinite(eyeY)&&(eyeY<1.2||eyeY>2.5))return undefined
 if(z>=.1){
  // 扉前の踏み板だけを受け持ち、その外の広場は既存の歩行判定に任せる。
  return x>-1.38&&x<1.44?F*Math.max(0,1-(z-.1)/.5):undefined
 }
 if(!rooms.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return z>0&&(x< -1.62||x>1.68)?undefined:false
 for(const [a,b,c,d] of blocks)if(x>a-body&&x<b+body&&z>c-body&&z<d+body)return false
 for(const [a,b,r] of rounds)if((x-a)**2+(z-b)**2<(r+body)**2)return false
 if(z<-25&&z>-29.4&&(behindBelt(x,z)||gapToBelt(x,z)<body))return false
 return F
}

// 外装側の閉じた扉は立体のまとまりに入っている。扉の二枚と背後の遮蔽板だけを開館中は畳む。
function openDoor(front){
 const saved=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 for(const mesh of front.children){
  if(!mesh.isInstancedMesh||!['壁','金具'].includes(mesh.name))continue
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);m.decompose(p,q,s)
   const backing=mesh.name==='壁'&&Math.abs(p.x-.0295)<.02&&Math.abs(p.y-1.6105)<.01&&Math.abs(s.y-2.973)<.01
   const leaf=mesh.name==='金具'&&Math.abs(p.x)<.9&&Math.abs(p.y-1.609)<.01&&Math.abs(s.y-2.966)<.01
   if(!backing&&!leaf)continue
   saved.push([mesh,i,m.clone()])
   mesh.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0).setPosition(p))
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 return ()=>{for(const [mesh,i,old] of saved){mesh.setMatrixAt(i,old);mesh.instanceMatrix.needsUpdate=true}saved.length=0}
}

export function installHall({meshes,light,mobile}){
 const map=prints(mobile),zones=[]
 function zone(name,box,...draws){
  // 立体、不透明の印刷面、抜き文字の順に一括する。
  const k=[new Parts(mobile?.62:1),new Parts(),new Parts()]
  for(const draw of draws)draw(...k)
  const names=['','・掲示と織物','・題字'],set=[]
  k.forEach((part,i)=>{
   if(!part.j.length)return
   const m=part.mesh(name+names[i],i?printMaterial(light,map,i===2):surfaceMaterial(light))
   meshes.push(m);set.push(m)
  })
  zones.push([box,set]);return set
 }
 const entry=zone('前室',null,(a)=>shell(a),(a,b,c)=>{foyer(a);foyerPrints(b,c)},a=>{ship(a);theatre(a)},(a,b,c)=>theatrePrints(c),(a,b,c)=>{leaves(a);leafPrints(c)})
 zone('岩窟の門',-6,a=>rocks(a))
 zone('船内の物販',-13,(a,b,c)=>{shop(a);shopPrints(b,c)})
 let close=null
 const show=()=>{
  if(close)return
  const front=entry[0].parent?.children.find(o=>o.name==='C11 トルコ館')
  if(front)close=openDoor(front)
 }
 entry[0].addEventListener('added',show)
 return {
  floor(x,z,eyeY){return floorLocal(...toLocal(x,z),eyeY)},
  update(camera){
   if(!close)show()
   const p=camera.position,[x,z]=toLocal(p.x,p.z)
   const inside=Math.abs(x)<6.6&&z<.2&&z>-36.3&&p.y<7.5
   // 外からは正面の開口だけが見通し。側面・背面・上空では館内を描かない。
   const front=z>=.2&&Math.hypot(x,z)<120
   for(const [near,set] of zones){
    const on=inside?near===null||z<near:front&&(near===null||Math.abs(x)<9&&z<26&&near>-7)
    for(const m of set)m.visible=on
   }
  },
  dispose(){
   entry[0].removeEventListener('added',show)
   close?.();close=null
   map?.dispose()
   zones.length=0
  }
 }
}
