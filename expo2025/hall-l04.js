// L04 モビリティエクスペリエンス。通常は柵の外からの見学で、館内に入れたのは特別公開日だけ。
// ここでは 2025年10月8日「ANA/Joby Joby S4 特別公開」の受付から格納庫までを立体で組む。
// 7月8〜15日の Midnight 展示の機体・掲示は混ぜない。根拠と残差は 調査/返却 の記録。
import * as T from './lib/three.module.min.js'
import {parts,hallMaterial,local,world,pose} from './hall-l04-parts.js'
import {hallPrint} from './hall-l04-print.js'
import {hangar,rails} from './hall-l04-frame.js'
import {craft} from './hall-l04-craft.js'
import {exhibits,screens,belts,tv,rear,plate} from './hall-l04-display.js'
import {reception,obstacles} from './hall-l04-gate.js'
const FLOOR=.012,SILL=.107
export const door=[-15.65,-8.92]

// 開口の範囲だけを正面の壁から抜く。既設の三角形は四辺で分け、残りの面と属性は保つ。
function cutBody(mesh,[a,b,l,h]){
 const g=mesh.geometry,p=g.attributes.position,venue=g.attributes.venue
 const out=[]
 const put=poly=>{for(let j=2;j<poly.length;j++)out.push(...poly[0],...poly[j-1],...poly[j])}
 for(let i=0;i<p.count;i+=3){
  let poly=[0,1,2].map(j=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)])
  if(poly.some(v=>Math.abs(v[2])>.03)){put(poly);continue}
  for(const [axis,limit,less] of [[0,a,true],[0,b,false],[1,l,true],[1,h,false]]){
   const keep=[],rest=[]
   for(let j=0;j<poly.length;j++){
    const v=poly[j],w=poly[(j+1)%poly.length],s=(v[axis]<limit)===less,t=(w[axis]<limit)===less
    ;(s?keep:rest).push(v)
    if(s!==t){const k=(limit-v[axis])/(w[axis]-v[axis]),c=v.map((q,m)=>q+(w[m]-q)*k);keep.push(c);rest.push(c)}
   }
   if(keep.length>2)put(keep)
   poly=rest
   if(poly.length<3)break
  }
 }
 const n=new T.BufferGeometry()
 n.setAttribute('position',new T.Float32BufferAttribute(out,3))
 n.computeVertexNormals()
 if(venue)n.setAttribute('venue',new T.BufferAttribute(new Uint8Array(out.length/3).fill(venue.getX(0)),1))
 g.dispose();mesh.geometry=n
}
// 既設の閉じた引き戸4枚を、7月10日の入場写真と同じ左半分の開口へ寄せる。
function openDoors(meshes){
 const root=meshes.find(m=>m.userData.label==='3-24-0')?.children.find(o=>o.name==='外装027')
 if(!root)return false
 if(root.userData.open04)return true
 const leaves=root.children.find(m=>m.isInstancedMesh&&m.count===6),body=root.children.find(m=>!m.isInstancedMesh)
 if(!leaves||!body)return false
 const m=new T.Matrix4(),moves=[[-17.065,-17.745],[-14.57,-17.72],[-8.27,-6.84],[-11.425,null]]
 const plan=[]
 for(const [from,to] of moves){
  let found=-1
  for(let i=0;i<leaves.count;i++){leaves.getMatrixAt(i,m);if(Math.abs(m.elements[12]-from)<.02&&m.elements[5]>4)found=i}
  if(found<0)return false
  plan.push([found,to])
 }
 for(const [i,to] of plan){
  leaves.getMatrixAt(i,m)
  if(to===null){for(let j=0;j<11;j++)m.elements[j]*=1e-5}
  else m.elements[12]=to
  leaves.setMatrixAt(i,m)
 }
 leaves.instanceMatrix.needsUpdate=true;leaves.computeBoundingSphere()
 cutBody(body,[-19.12,-2.21,-.2,5.016])
 root.userData.open04=true
 return true
}
// 既設の通用門の扉だけを退ける。門柱・敷居・両側の柵は残す。
function openGate(meshes){
 let done=0
 for(const name of ['027 見学通路の柱と管理門、EXPO Vertiport','027 見学通路の金網と上の三線']){
  const m=meshes.find(o=>o.name===name)
  if(!m)continue
  done++
  if(m.userData.gate04)continue
  const p=m.geometry.attributes.position,I=m.geometry.index
  const inside=i=>{const [u,d]=local(p.getX(i),p.getZ(i)),y=p.getY(i);return u>5.42&&u<6.64&&d>2.58&&d<2.79&&y>.035&&y<1.97}
  if(I){for(let i=0;i<I.count;i+=3)if(inside(I.getX(i))&&inside(I.getX(i+1))&&inside(I.getX(i+2))){I.setX(i+1,I.getX(i));I.setX(i+2,I.getX(i))}I.needsUpdate=true}
  else{for(let i=0;i<p.count;i+=3)if(inside(i)&&inside(i+1)&&inside(i+2))for(const j of [i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));p.needsUpdate=true}
  m.userData.gate04=true
 }
 return done===2
}

const near=(u,d,a,b,r)=>{const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*x+(d-a[1])*z)/(x*x+z*z)));return (u-a[0]-t*x)**2+(d-a[1]-t*z)**2<r*r}
const within=(u,d,loop)=>{let c=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const [x,z]=loop[i],[X,Z]=loop[j];if(z>d!==Z>d&&u<(X-x)*(d-z)/(Z-z)+x)c=!c}return c}
const line=screens.flatMap(([,l])=>l).filter((q,i,a)=>!i||q[0]!==a[i-1][0]||q[1]!==a[i-1][1])
export const room=[[-17.6,-.62],...line,[-1.44,-.62]]
// 機体の周り。手前側は赤い帯、機首は青い帯、翼の下は通さない。
const wingZone=[[-18.3,-8.9],...belts[0].slice(1),[-11.6,-15.68],[-10.86,-16.14],[-11.55,-16.86],[-12.9,-17.75],[-14.9,-18.3],[-15.15,-23.0],[-18.0,-23.2],[-22,-16.8],[-19.8,-11.9]]
const rearZone=[...belts[1],[-7.5,-24.3],[-14.1,-25.4]]
const stand=(u,d,{at:[x,z],turn:t},a,b)=>{const p=(u-x)*t[0]+(d-z)*t[1],q=-(u-x)*t[1]+(d-z)*t[0];return Math.abs(p)<a&&Math.abs(q)<b}
function indoors(u,d){
 if(!within(u,d,room))return false
 for(let i=1;i<line.length;i++)if(near(u,d,line[i-1],line[i],.30))return false
 if(u<-17.3&&d>-1.4||u>-1.74&&d>-5.5)return false
 for(const zone of [wingZone,rearZone]){
  if(within(u,d,zone))return false
  for(let i=0;i<zone.length;i++)if(near(u,d,zone[i],zone[(i+1)%zone.length],.22))return false
 }
 if(near(u,d,plate[0],plate[1],.40)||stand(u,d,tv,1.22,.66)||stand(u,d,rear,.95,.64)||(u+2.85)**2+(d+9.62)**2<.33)return false
 return FLOOR
}
// 世界の X,Z と目の高さから床の高さを返す。対象外は undefined。
export function hallFloor(x,z,eye=1.67){
 if(x<-603||x>-540||z<-714||z>-655||eye>3.6)return
 const [u,d]=local(x,z)
 if(u<-26||u>17||d<-29.1||d>8)return
 // 戸口と敷居
 if(u>door[0]+.24&&u<door[1]-.24&&d>-.70&&d<1.05)return d<.02?FLOOR:.018
 if(u>-23.3&&u<2.36&&d<=.78)return d<-.6&&u>-23&&u<2?indoors(u,d):false
 // 正面の前庭。入場者が案内された帯の外は離着陸場なので止める。
 if(u<=1.62){
  if(d>5.6||u<-17.2)return false
  return u>1.5&&d>2.3?false:0
 }
 // 格納庫の角と柵の間を抜け、通用門の内側へ
 if(d<2.30){
  if(u<2.46)return d>.98?0:false
  if(u<4.18)return d>-2.5?0:false
  if(d>-2.36&&d<-1.56&&u<6.92)return 0
  if(u>4.68&&u<7.50&&d>=-1.56){
   if(Math.abs(d+1.3)<.27&&(u<5.68||u>6.62))return false
   if(d>1.28&&u<5.74)return false
   return 0
  }
  return u<8.3&&d>-3.4?false:undefined
 }
 if(d<2.99&&u<15.3){
  if(u>5.74&&u<6.42)return SILL
  if(u<8.3)return false
 }
 for(const [a,b,r] of obstacles)if(near(u,d,a,b,r))return false
}
export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-24-0')
 if(!base)return {floor:()=>undefined}
 const opened=openDoors(meshes),gate=openGate(meshes)
 const sheet=hallPrint(mobile),inner=hallMaterial(light,sheet),steel=light.material(10,null,[1,1,1],true)
 const shell=parts(),plane=parts(),show=parts(),yard=parts()
 hangar(shell);craft(plane);exhibits(show);rails(yard)
 const wire=reception(yard,meshes,light)
 const inside=[shell.mesh(inner,'L04 格納庫の鉄骨・幕屋根・設備'),plane.mesh(inner,'L04 Joby S4 N542JX'),show.mesh(inner,'L04 特別公開の幕・画面・柵')]
 const outer=[yard.mesh(steel,'L04 受付・通用門・引き戸の軌条'),...(wire?[wire.mesh]:[])]
 meshes.push(...inside,...outer)
 const center=world(-10.5,-12)
 return {
  floor:hallFloor,opened,gate,
  update(camera,seconds){
   const p=camera.position,r=Math.hypot(p.x-center[0],p.z-center[2]),[u,d]=local(p.x,p.z)
   // 戸口からしか見えないので、裏手と遠方では描かない。
   const show=r<24||(d>-1&&r<95&&p.y<30)
   for(const m of inside)m.visible=show
   for(const m of outer)m.visible=r<130
   if(show)inner.uniforms.slide04.value=Math.floor(seconds/14)%3
  },
  dispose(){sheet.dispose();wire?.release()}
 }
}
