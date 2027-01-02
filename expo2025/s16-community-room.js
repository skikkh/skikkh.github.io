import {hungCloth} from './s16-indigo.js'
// 3階。室内は8月の藍染めの回を基準に、常設のガラス、額縁、短冊には手を加えない。
import {F3 as h,lift,core} from './s16-miska-plan.js'
import {atRoom,width as w,depth as d,angle,terraces,workshops,waiting,rails,threshold,door} from './s16-community-plan.js'
import {community,chair} from './s16-community.js'
export function eventRoom(q){
 const {K}=q,black=0x252629,edge=0x534d45,wall=0xafa699,carpet=0x766f60,steel=0x8c8781,white=0xf8eddd
 // 壁、床、額縁。高さはすべて会場の座標。客席の奥にある四枚の窓に合わせる。
 function run(a,b,x,z,c=wall,base=h,top=h+2.93,s=K.paint){
  q.wall([a,b],[x,z],base,top,c,s,.72)
  if(base===h&&s===K.paint){
   const v=Math.hypot(x-a,z-b)
   const sx=-(z-b)*.009/v,sz=(x-a)*.009/v
   q.wall([a+sx,b+sz],[x+sx,z+sz],h,h+.078,edge,K.satin)
  }
 }
 function jamb(a,b,x,z,head){
  for(const u of [a,x])q.box(u-.033,u+.033,h,h+head+.055,b-.048,b+.048,edge,K.steel,'b')
  q.box(a,x,h+head,h+head+.056,b-.048,b+.048,edge,K.steel)
 }
 // 昇降機の開口とその前。敷居の前に段差を置かない。
 const n=core.n,t=lift.top
 run(lift.door0-.045,n,-1.8,n)
 run(core.e,n,lift.door1+.045,n)
 run(lift.door1+.045,n,lift.door0-.045,n,wall,h+t+.04)
 for(const a of [lift.door0-.045,lift.door1])q.box(a,a+.045,h,h+t+.04,n-.018,n+.23,steel,K.steel,'b')
 q.box(lift.door0,lift.door1,h+t,h+t+.04,n-.018,n+.23,steel,K.steel)
 q.box(lift.door0,lift.door1,h-.035,h+.004,n-.016,n+.303,steel,K.metal,'b')
 // 来場者の写真と京都エレベータの呼出し盤。表示や浮き文字の読めない部分には文字を置かない。
 q.box(1.626,1.716,h+.73,h+1.87,n-.051,n-.005,steel,K.steel,'b')
 q.box(1.636,1.706,h+1.36,h+1.85,n-.053,n-.051,0x252324,K.glaze)
 for(const y of [h+.96,h+1.22])q.limb([1.671,y,n-.05],[1.671,y,n-.061],.025,.025,black,K.satin,12)
 run(core.e,core.n,core.e,12.98);run(-1.82,12.98,core.e,12.98)
 run(-1.82,5.53,-1.82,12.98)
 run(.72,5.53,-1.82,5.53);run(.72,.374,.72,5.53)
 const [x0,z0]=atRoom(1.73,0),[x1,z1]=atRoom(w,0)
 run(-4.13,13.2,-4.13,.375);run(-4.13,13.2,x0,13.2);run(x0,13.2,x0,z0)
 run(x1,z1,-1.8,n)
 const lobby=[[-4.13,.375],[.72,.375],[.72,5.53],[-1.82,5.53],[-1.82,12.98],[core.e,12.98],[core.e,n],[-1.8,n],[x1,z1],[x0,z0],[x0,13.2],[-4.13,13.2]]
 q.poly(lobby,h,carpet,K.woven,1,.72)
 q.poly(lobby,h+2.93,wall,K.paint,-1,1.03)
 for(const [a,b]of [[1,13.92],[-1.63,13.92],[-3.12,13.92],[-3,11],[-3,8.5],[-3,5.66],[-2.6,3.6],[-.65,1.6]]){
  q.flat(a-.42,a+.42,b-.045,b+.045,h+2.922,white,K.lamp,-1)
 }
 // 大屋根リング側の二面窓。窓に隠れる箇所も室の端まで木の天井と床を続ける。
 q.at(...atRoom(0,0),angle,()=>{
  const high=h+3.17
  q.flat(0,w,0,d,h,carpet,K.woven,1,.55)
  q.flat(0,w,0,d,high,black,K.paint,-1,.9)
  q.flat(.34,w-.32,0,d-.31,high-.025,0x95734c,K.slat,-1,.65)
  run(w,d,w,0,0xc2bcb2,h,high)
  run(0,0,door[0],0,wall,h,high);run(door[1],0,w,0,wall,h,high)
  run(door[0],0,door[1],0,wall,h+2.26,high)
  jamb(door[0],0,door[1],0,2.26)
  // スクリーンは無地。投影中の作品、来場者、手書き札を固定しない。
  q.box(w-.105,w-.055,h+.84,h+2.78,1.26,5.58,0xdad8cf,K.paint)
  q.box(w-.135,w-.045,h+.824,h+.853,1.23,5.61,0xc2c1b8,K.satin)
  q.box(w-.142,w-.031,h+2.78,h+2.87,1.18,5.68,edge,K.satin)
  q.box(2.18,2.52,high-.22,high-.055,.91,1.20,0xbab6ac,K.paint)
  q.box(w-.29,w-.065,h+2.58,h+2.80,5.88,6.36,0xbdb8ae,K.satin)
  for(let i=0;i<7;i++){
   const b=.66+i*.912,ends=i%2?[[.84,2.23],[2.89,4.26]]:[[1.18,3.94]]
   for(const [a,x]of ends){
    q.box(a-.025,x+.025,high-.048,high-.026,b-.045,b+.045,0x6d675d,K.satin,'t')
    q.flat(a,x,b-.033,b+.033,high-.052,white,K.lamp,-1)
   }
  }
  q.at(1.28,d-.095,0,()=>hungCloth(q))
  for(const [a,b,r] of waiting)q.at(a,b,r,()=>chair(q,false))
 })
 // 北の外部デッキ。既設の短冊上端が低くなる辺にガラス、その外側は白い砂利。
 const [l,r]=threshold
 run(-4.13,.39,l,.39);run(r,.39,.72,.39)
 run(l,.39,r,.39,wall,h+2.28)
 jamb(l,.375,r,.375,2.28)
 q.flat(-1.89,1.12,-8.92,.375,h,0xbfae9d,K.cedar,1,.73)
 q.flat(-1.89,2.04,-9.47,-8.92,h-.056,0xb9b5aa,K.gravel)
 q.flat(1.12,2.04,-8.92,.375,h-.056,0xb9b5aa,K.gravel)
 run(-1.88,.375,-1.88,-8.91,steel,h,h+.67,K.steel)
 run(-1.88,-8.91,-1.70,-8.91,steel,h,h+.67,K.steel)
 run(1.12,.375,.72,.375,edge,h,h+1.15,K.steel)
 for(const b of [-8.92,-7.30,-5.66,-4.03,-2.4,-.98,.37])q.box(1.112,1.128,h+.05,h+1.12,b-.003,b+.003,black,K.metal)
 community(q,{active:true,terraces,workshops,rails})
 q.emit('3階 コミュニティセンターとテラス')
 q.emitGlass('3階 テラスのガラス')
}
