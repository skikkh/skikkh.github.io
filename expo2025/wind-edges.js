// 西の付属棟。外接長辺を u、短辺を v とする。左右の正面は同じ仕上げと断定しない。
import {workbench} from './facility-kit.js'
import {kuraYard} from './ext-kura-yard.js'
import {westShelter} from './ext-west-shelter.js'
import {nomoYardWords} from './ext-l-nomo-yard.js'
import {westPosts} from './ext-l-west-posts.js'
import {futurePlaza,westSign,windFixtures} from './ext-future-plaza.js'
const edge=0x8c8b87,ink=0x3c3b3d
function wall(n,X,Z,c,s,sign,plane,L,draw){
 const point=(u,v)=>[X+c*u-sign*s*v,Z+s*u+sign*c*v]
 function build(scene,light,ground){
  const kit=workbench(scene,light,'移管施設 '+n,X,Z,40,ground)
  const f=(l,r,d,y,t,w,col)=>kit.strip(point(l,d),point(r,d),y,t,w,col)
  function panel(l,r,d,y,t,col,rim=edge,bays=1){
   const w=.055
   f(l,r,d+.013,y,t,.046,col)
   for(const h of [y,t-w])f(l,r,d+.048,h,h+w,.074,rim)
   for(let i=0;i<=bays;i++){
    let a=l+(r-l-w)*i/bays
    f(a,a+w,d+.05,y+w,t-w,.076,rim)
   }
  }
  function inset(z,h,t){
   // 側面と屋根を残し、面の奥行と段差だけを点群の高さ帯に合わせる。
   f(-L,L,z-.05,-.029,h,.1,0x565255)
   f(-L,L,plane-.068,h,t,.136,0x646061)
   f(-L,L,(z+plane)/2,h-.058,h,plane-z,0x383639)
   for(const x of [-L+.06,L-.06])kit.strip(point(x,z-.02),point(x,plane),-.029,h-.058,.12,0x5d5958)
  }
  draw(f,panel,inset,point,kit)
  if(plane){
   const d=n===157?5.18:5.27
   kit.collide(point(-L,d),point(L,d),.08)
   for(const x of [-L+.06,L-.06])kit.collide(point(x,d),point(x,plane),.12)
  }
  const item=kit.end()
  if(!plane)item.update=p=>{item.group.visible=Math.hypot(p.x-X,p.z-Z,p.y)<94}
  return item
 }
 // 高精細と遠景の両方で同じ面を除外。157の反対面の引込み・159の上部段差は維持。
 function replaces(x,y,z){
  if(!(Math.abs(x-X)<38&&Math.abs(z-Z)<38))return false
  const u=c*(x-X)+s*(z-Z),v=sign*(c*(z-Z)-s*(x-X))
  return Math.abs(v-plane)<.027&&Math.abs(u)<=L+.02&&y<=5.15
 }
 function vertical(p,i,j,k){return Math.max(p.getY(i),p.getY(j),p.getY(k))-Math.min(p.getY(i),p.getY(j),p.getY(k))>.015}
 return {groups:[26],build,...(plane?{replaces,vertical}:{})}
}
import {seaPassage} from './ext-sea-passage.js'
export const windEdges=[seaPassage,
 wall(157,-554.453,-483.173,-0.5536465742,0.8327517462,1,6.125,14.68,(f,panel,inset)=>{
  inset(5.18,2.94,4.131)
  panel(-14.54,-12.77,5.18,1.95,2.69,0x9f9d98,0xbcbcb9,2)
  panel(-11.94,-8.27,5.18,1.95,2.68,0x948f88,0xb7b3ae,4)
  for(const a of [-7.94,8.05])panel(a,a+1.51,5.18,1.38,2.68,ink,0x766f69,2)
 }),
 wall(159,-612.913,-395.542,0.5542330269,-0.8323615512,-1,6.118,28.656,(f,panel,inset)=>{
  inset(5.27,2.99,4.391)
  f(18.541,28.656,6.05,4.391,5.141,.136,0x646061)
  // u=18.54 より右の高い妻は既存の上部面。高低差に当たる足元は既存の模様だけに依らない。
  for(const a of [-24.175,-22.419,-20.663,-18.907,-17.102,-15.296,-13.491,-11.686,-8.074,-6.318,-4.562]){
   const y=a<-9?1.651:1.668
   panel(a,a+1.665,5.27,y,y+1.253,0x504d4e,0x796f68,2)
  }
  for(const [a,y] of [[1,1.72],[4.53,1.70],[9.97,1.67],[15.38,1.67]])
   panel(a,a+1.5,5.27,y,y+1.25,0x424043,0x706c68,2)
  for(const a of [20.7,24.34])panel(a,a+3.15,5.27,.02,2.95,0x514e50,0x645e5e)
 }),
 wall(160,-629.668,-426.305,-0.5543849218,0.8322603910,-1,0,0,(f,panel)=>{
  // I棟の通用側。二つの窓と壁から約0.6 m出た七つの明色部。用途や発光は区別できない。
  for(const [a,b] of [[-11.03,-6.48],[-1.41,3.08]])
   panel(a,b,13.692,2.058,2.938,0xb7afa1,0xcdc7bd,5)
  for(const [a,b] of [[-12.77,-12.13],[-4.64,-4.19],[-2.48,-2.07],[3.48,3.83],[7.84,9.15],[13.39,14.41],[16.99,17.43]]){
   f(a,b,13.929,2.332,3.072,.657,0x969797)
   f(a,b,14.263,2.365,3.04,.052,0xadafb1)
   f(a-.018,b+.018,13.951,2.302,2.337,.709,0x727474)
  }
 }),
 wall(162,-579,-446,-Math.sin(33.7*Math.PI/180),Math.cos(33.7*Math.PI/180),1,0,0,(f)=>{
  // 既設W63の原点。入口の白い小面は記号も文字も描かずに外形だけ。
  for(const a of [-14.22,-12.08,-8.34])f(a,a+.3,5.431,1.757,2.009,.039,0xacaaa4)
  for(const a of [10.2,11.8]){
   f(a-.013,a+.913,5.659,.756,.798,.516,0x8a8984)
   f(a+.621,a+.817,5.898,.155,.703,.04,0x979792)
  }
 }),kuraYard,westShelter,futurePlaza,westSign,windFixtures,...westPosts,nomoYardWords
]
