// B25-2 グランドフードコート。客席の卓と椅子、提灯、列を分けるベルト、入口の置き物と掲示、店名の額。
import {F,tables,table,chairs,chair,windowTable,windowChairs,posts,mat,easel,cone,blackboard,leaves,leafQ,lanterns,railY,door,sign,turn} from './b25-grand-plan.js'
const {PI,cos,sin,hypot}=Math
const TOP=0x74401f,BLACK=0x1d1f22,STEEL=0x8d9498,FRAME=0xc9c5ba
function deskSet(q,p){
 const {K}=q,{w,d,h}=table,x=w/2,z=d/2,y=F+h
 q.at(p[0],p[1],p[2]||0,()=>{
  q.box(-x,x,y-.032,y,-z,z,TOP,K.wood)
  // 短辺ごとに前後の脚を床際でつなぐ。接合部の内面は描かない。
  for(const a of [-x+.05,x-.05]){
   for(const b of [-z+.05,z-.05])q.box(a-.025,a+.025,F,y-.032,b-.025,b+.025,BLACK,K.metal,'tb')
   q.box(a-.025,a+.025,F,F+.05,-z+.075,z-.075,BLACK,K.metal,'nsb')
  }
 })
}
// 一体成形の椅子。背は角の丸い広い板、脚は外へ少し開く。b の負が卓、正が背。
function seat(q,s,z,angle,k){
 const {K,mobile}=q,r=chair.w/2,y=F+chair.seat
 q.at(s,z,angle,()=>{
  q.box(-.205,.205,y-.032,y,-.20,.19,k,K.plastic)
  // 背板の両端に分割を寄せ、上隅と下縁の丸みを出す。
  const cuts=mobile?[-1,-.82,0,.82,1]:[-1,-.92,-.72,0,.72,.92,1]
  const panel=(...points)=>q.face(...points,k,K.plastic)
  let prev
  for(const u of cuts){
   const x=(r-.015)*u,b=.185-.015*u*u
   const edge=1-Math.sqrt(1-u*u)
   const low=F+.535+.035*edge,high=F+chair.h-.045*edge
   const a=[x,low,b],c=[x,high,b+.045]
   const d=[x,low,b+.018],e=[x,high,b+.063]
   if(prev){
    const [A,C,D,E]=prev
    panel(A,C,c,a) // 卓側
    panel(D,d,e,E) // 通路側
    if(!mobile){panel(C,E,e,c);panel(A,a,d,D)}
   }
   if(!mobile&&u===-1)panel(a,d,e,c)
   if(!mobile&&u===1)panel(a,c,e,d)
   prev=[a,c,d,e]
  }
  for(const e of [-1,1]){
   // 携帯では後脚と背の支柱を一本にし、断面を3分割に抑える。
   if(mobile)q.limb([e*.205,F,.195],[e*.195,F+.68,.185],.013,.015,k,K.plastic,3)
   else{
    q.limb([e*.215,F,.225],[e*.200,F+.44,.180],.013,.017,k,K.plastic,5)
    q.limb([e*.200,F+.44,.180],[e*.200,F+.68,.205],.017,.014,k,K.plastic,5)
   }
   q.limb([e*(mobile?.195:.210),F,mobile?-.176:-.205],[e*.185,y-.02,-.175],.013,.017,k,K.plastic,mobile?3:5)
  }
 })
}
export function seats(q){
 const half=Math.ceil(tables.length/2)
 // 手前と奥の二つに分け、見えない側を描かないで済むようにする。
 const near=tables.map((p,i)=>({...p,i})).sort((a,b)=>a.t-b.t)
 for(const [name,list]of [['客席の手前',near.slice(0,half)],['客席の奥',near.slice(half)]]){
  const own=new Set(list.map(p=>p.i))
  for(const p of list)deskSet(q,[p.s,-p.t])
  // face −1 は手前側の脚。背は入口を向き、卓は奥にある。
  for(const c of chairs)if(own.has(c.i))seat(q,c.s,-c.t,c.face<0?0:PI,c.color)
  q.emit(name)
 }
}
export function hanging(q,print){
 const {K,mobile}=q
 q.at(0,0,-turn,()=>{for(const {a,q:d,y,kind}of lanterns){
  const seg=mobile?8:14
  q.at(a,-d,0,()=>{
   if(kind==='yellow'){
    q.lathe(0,0,[[y-.36,.070],[y-.345,.10],[y-.27,.165],[y-.15,.178],[y+.15,.178],[y+.27,.165],[y+.345,.10],[y+.36,.070]],0xf0c915,seg,K.lantern)
    // 文字は胴の両面。
    for(const e of [0,PI])q.at(0,0,e,()=>q.board([-.085,.181],[.085,.181],y-.20,y+.20,print('lantern')))
   }else{
    // 下が色、上が白。写真の丸い提灯の塗り分け。
    const k=kind==='blue'?0x2c49a5:0x3fb3c0
    q.lathe(0,0,[[y-.165,.060,k],[y-.150,.100,k],[y-.085,.146,k],[y-.015,.158,k],[y-.010,.158,0xf1f1ec],[y+.085,.142,0xf1f1ec],[y+.150,.095,0xf1f1ec],[y+.165,.060,0xf1f1ec]],0xf1f1ec,seg,K.lantern)
   }
   const low=kind==='yellow'?.36:.165
   for(const e of [-1,1])q.lathe(0,0,e<0?[[y-low-.03,.052],[y-low,.066]]:[[y+low,.066],[y+low+.03,.052],[y+low+.031,.004]],BLACK,seg)
   q.box(-.004,.004,y+low+.03,railY-.02,-.004,.004,BLACK,0,'tb')
  })
 }})
 q.emit('提灯')
}
// 列を分ける支柱と赤いベルト
export function queue(q){
 const {K,mobile}=q
 for(const [s,t]of posts)q.lathe(s,-t,[[F,.160],[F+.018,.160],[F+.030,.030],[F+.86,.030],[F+.865,.038,0x25272a],[F+.965,.038,0x25272a],[F+.970,.030],[F+.975,.002]],0xb4babc,mobile?8:14,K.metal)
 for(let i=1;i<posts.length;i++){const [a,b]=posts[i-1],[c,d]=posts[i],l=hypot(c-a,d-b),u=[(c-a)/l,(d-b)/l],p=[a+u[0]*.038,-(b+u[1]*.038)],r=[c-u[0]*.038,-(d-u[1]*.038)];q.wall(p,r,F+.895,F+.945,0xc21f24,K.paint);q.wall(r,p,F+.895,F+.945,0xb01c21,K.paint)}
 q.emit('列のベルト')
}
// 入口。a は正面の壁に沿って右、b は外側が正（q=−b）。
export function entrance(q,print){
 const {K,mobile}=q
 q.at(0,0,-turn,()=>{
  // 敷居と、枠の見込み
  q.box(door.a0+.03,door.a1-.03,0,F,-.14,.06,0x9a988f,K.metal,'b')
  for(const [a,b]of [[door.a0-.02,door.a0+.045],[door.a1-.045,door.a1+.02]])q.box(a,b,F,2.30,-.14,-.012,FRAME,K.metal,'b')
  q.box(door.a0,door.a1,2.298,2.37,-.14,-.012,FRAME,K.metal)
  // 左右へ開いた引き戸。窓の内側へ重なる。下に広い腰板、上に取っ手の丸い印。
  for(const [a,b]of leaves){
   const z=-leafQ,o=.022
   for(const e of [a,b-.05])q.box(e,e+.05,F+.02,2.27,z-o,z+o,FRAME,K.metal,'b');q.box(a+.05,b-.05,2.19,2.27,z-o,z+o,FRAME,K.metal,'ew');q.box(a+.05,b-.05,F+.02,.33,z-o,z+o,FRAME,K.metal,'ew')
  }
  // 戸の左右の細い固定枠（写真では戸の右端 a25.47〜25.53 に縦の框が見える）
  q.box(25.52,25.57,F,2.298,-.145,-.10,FRAME,K.metal,'b')
  // マット
  q.box(mat[0],mat[1],F,F+.012,-mat[3],-mat[2],0x2a3150,K.mat,'b')
  // 立て看板。黒い枠の A 型。面は外を向く。
  const [e0,e1,q0,q1]=easel,m=(e0+e1)/2,w=(e1-e0)/2-.02,front=-q0-.03,rear=-q1+.03,top=(front+rear)/2
  const lean=(b0,b1,face)=>{
   const P=(u,v)=>[m+u*(face?1:-1),F+.03+1.38*v,b0+(b1-b0)*v]
   q.path([P(-w,0),P(-w,1),P(w,1),P(w,0)],.014,BLACK,K.metal,4)
   if(face){const g=(u,v)=>{const p=P(u,v);p[2]+=.012;return p};q.tilted(g(-w+.02,.16),g(w-.02,.16),g(w-.02,.98),g(-w+.02,.98),print('samurai'));const r=(u,v)=>{const p=P(u,v);p[2]-=.004;return p};q.face(r(w-.02,.16),r(-w+.02,.16),r(-w+.02,.98),r(w-.02,.98),0x2a2c2f)}
  }
  lean(front,top,1);lean(rear,top,0)
  // ソフトクリーム形の置き物。白いうずは段を重ね、先を曲げる。
  q.at(cone.a,-cone.q,0,()=>{
   const seg=mobile?10:18
   q.lathe(0,0,[[F,.145],[F+.02,.150],[F+.16,.165],[F+.30,.185],[F+.31,.200],[F+.42,.205],[F+.435,.190]],0xe89a27,seg,K.plastic)
   const swirl=[];let y=F+.43;for(const [r,h]of [[.195,.115],[.180,.105],[.155,.095],[.122,.085],[.085,.075]]){swirl.push([y,r*.90],[y+h*.30,r],[y+h*.70,r],[y+h,r*.86]);y+=h}
   swirl.push([y+.05,.045],[y+.09,.030]);q.lathe(0,0,swirl,0xf3f3f1,seg,K.plastic)
   q.path([[0,y+.07,0],[.012,y+.13,.01],[.045,y+.165,.02],[.078,y+.145,.03],[.080,y+.105,.03]],.022,0xf3f3f1,K.plastic,mobile?5:7)
  })
  // その奥に立てかけた黒い板
  const [b0,b1,c0,c1]=blackboard
  q.path([[b0,F,-c0],[b0+.02,F+1.02,-(c0+c1)/2],[b1-.02,F+1.02,-(c0+c1)/2],[b1,F,-c0]],.014,BLACK,K.metal,4);q.path([[b0+.02,F+1.0,-(c0+c1)/2],[b0,F,-c1]],.012,BLACK,K.metal,4);q.path([[b1-.02,F+1.0,-(c0+c1)/2],[b1,F,-c1]],.012,BLACK,K.metal,4)
  {const z=v=>-c0-(c1-c0)/2*v+.012;q.tilted([b0+.02,F+.14,z(.14)],[b1-.02,F+.14,z(.14)],[b1-.03,F+1.0,z(.98)],[b0+.03,F+1.0,z(.98)],print('board'))}
  q.board([25.20,-.94],[25.40,-.94],F+1.0,F+1.23,print('redcard'));q.box(25.296,25.304,F+.80,F+1.0,-.95,-.942,BLACK,K.metal,'tb')
 })
 q.emit('入口の置き物')
 // 窓沿いの席
 q.at(0,0,-turn,()=>{
  deskSet(q,[windowTable[0],-windowTable[1]])
  for(const c of windowChairs)seat(q,c.a,-c.q,c.face?0:PI/2,c.color)
 })
 q.emit('窓沿いの席')
}
// 外から見える掲示と額。棟を出ても残す。
export function facing(q,print){
 const {K}=q
 q.at(0,0,-turn,()=>{
  q.board([sign.a0,-sign.q],[sign.a1,-sign.q],sign.y0,sign.y1,print('sign'))
  // 窓の紙。ガラスの内側から貼った物なので、室内側は白い裏を見せる。位置は写真の縦枠からの割合。
  const put=(a0,a1,y0,y1,n,b=-.020)=>{q.board([a0,b],[a1,b],y0,y1,print(n));q.wall([a1,b-.004],[a0,b-.004],y0,y1,0xe4e6e4)}
  put(20.79,21.73,.26,2.26,'window')
  put(19.92,20.50,1.30,2.06,'summer');put(22.22,22.80,1.29,2.05,'beer');put(22.87,23.09,1.44,1.73,'caution')
  put(25.78,25.94,1.44,1.73,'bring');put(25.84,26.26,1.12,1.39,'hours',-.028);put(26.08,26.62,1.30,2.04,'beer')
 })
 q.emit('外から見える掲示')
 // 内装を休ませているあいだ、開いた戸の奥に置く暗い面
 q.at(0,0,-turn,()=>q.wall([door.a0,-.30],[door.a1,-.30],F,2.30,0x3b3732,K.paint))
 q.emit('遠くから見た戸の奥')
}
