// E52 西面。斜めの軒先、勾配のついた軒裏、建具と通路を別々に扱う。
import {southGlazing,finishSouthGlass} from './southern-glass.js'
import {workbench} from './facility-kit.js'
import {plan,elevation,finish} from './gate-room-kit.js'
const ref=plan(318,195,16.69)
function local(x,z){
  const [a,b]=ref.uv(x,z)
  return [b,a+23.17]
}
const pos=(u,d)=>ref.pos(d-23.17,u)
const left=-10.843,right=10.052
const rim=u=>-.209-(u-left)*5.469/(right-left)
const height=(u,d)=>3.24655-.14025*u-.53017*d
const edge=u=>(3.24655-.14025*u-4.637)/.53017
const low=u=>(3.24655-.14025*u-2.7)/.53017
const corner=u=>3.646-.909*u
const cross=(3.646-(3.24655-2.7)/.53017)/(.909-.14025/.53017)
const foot=u=>Math.min(corner(u),low(u))
// 外壁と軒裏は黒い塗装。RL-out05の軒裏(13,13,20)、左端の壁(33,33,43)。
// 広場に向いた壁は継ぎ目の見えない平らな塗装（朝と昼の2枚とも目地が写らない）。light.js はこの棟の種類5の面すべてに
// 裏側の鎧張りの割り付けを重ねるので、ここの壁だけ、会場の平らな面で使っている種類17（つや消し）にする。色は前の壁と同じ値。
const smooth='平らな壁',smoothWall=0x2b2b31,smoothPier=0x2a2a2f,smoothDark=0x222226
const wall=0x2b2b31,plaster=0x26262b,trim=0x1d1d20
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ併設棟 E52',295,189,51,ground)
  const {front,side}=elevation(kit,{pos})
  function point(u,d,y){const [x,z]=pos(u,d);return [x,y,z]}
  function face(a,b,c,d,col,key='普通'){
    kit.surface([a,b,c,d],[0,1,2,0,2,3],col,key)
  }
  // 軒先の外周は元の屋根に合わせ、点群で求めた平面まで端を折り返す。
  const stations=[left,-9.03,cross,9.38,right]
  for(let i=0;i<stations.length-1;i++){
    const a=stations[i],b=stations[i+1]
    const top=u=>point(u,edge(u),4.637)
    const bottom=u=>point(u,foot(u),height(u,foot(u)))
    face(point(a,rim(a),4.642),point(b,rim(b),4.642),top(b),top(a),0x34343a)
    face(top(a),top(b),bottom(b),bottom(a),plaster)
    face(point(a,foot(a),2.7),point(b,foot(b),2.7),point(b,11.58,2.7),point(a,11.58,2.7),0x242429)
    if(a===cross)kit.surface([bottom(a),bottom(b),point(b,foot(b),2.7)],[0,1,2],smoothWall,smooth)
    else if(a>cross)face(bottom(a),bottom(b),point(b,foot(b),2.7),point(a,foot(a),2.7),smoothWall,smooth)
  }
  // 頂部の高さを勾配面から求めた台形の欄間。外側に高い部分がある。
  const lintel=u=>Math.max(2.7,Math.min(4.63,height(u,0)))
  for(const [a,b] of [[-9.03,-7.93],[-7.93,-6.87],[-6.87,-5.77],[-5.77,-4.73],[-4.73,-3.53],[-3.53,-2.49],[-2.49,-1.45],[-1.45,-.36],[-.36,.78],[.78,1.83],[1.83,2.93],[2.93,4.01]]){
    const h=lintel(a),t=lintel(b)
    face(point(a,.016,2.312),point(b,.016,2.312),point(b,.016,t),point(a,.016,h),0x34363b,'窓')
    front(a-.027,a+.027,.01,2.284,h,trim,.093,'普通')
    face(point(a,-.043,h-.067),point(b,-.043,t-.067),point(b,-.043,t),point(a,-.043,h),trim,'普通')
  }
  front(3.983,4.037,.01,2.284,2.7,trim,.093,'普通')
  front(left+.012,-9.03,.052,null,4.63,wall,.108,'外壁')
  southGlazing(kit,pos)
  // 点群で奥行1.07mに出た面は、引戸のすぐ奥に立つ灰色の衝立だった。引戸は外壁と同じ面で閉じる。
  // 授乳室の戸口。くぼみの幅と高さ、左の動かない板、右の黒い戸は、来場者の昼の写真と朝の実写の両方で合う。
  const l=4.52,q=5.6,h=2.09,m=5.01,black=smoothDark
  front(4.02,l,.061,null,h,smoothPier,.123,smooth)
  front(4.02,6.534,.061,h,2.7,smoothPier,.123,smooth)
  front(l,q,.19,h-.004,h+.054,trim,.135,'普通')
  for(const x of [l+.018,q-.018])side(x,.1225,.275,null,h,trim,.036,'普通')
  front(l+.036,m-.012,.275,null,h,black,.077,smooth);front(m+.012,q-.036,.283,null,h-.02,black,.077,smooth)
  front(m-.012,m+.012,.3,null,h,0x0c0c0e,.05,'普通')
  // 軒下の黒い箱。何の箱かは読めない（未確認）。
  front(4.1,4.48,-.06,2.23,2.47,0x212125,.12,smooth)
  front(-9.03,4.02,.012,2.27,2.349,trim,.138,'普通')
  front(5.6,6.534,.061,null,2.09,smoothPier,.123,smooth)
  // 右端の通路。袖は検出できた端まで。11.58 mの折れとその先の断片をつながない。
  side(6.534,0,9.91,null,2.7,smoothPier,.112,smooth)
  side(9.38,-4.91,11.68,null,2.7,smoothPier,.109,smooth)
  front(6.39,7.45,11.58,null,2.7,0x2a2a2f,.119,'普通')
  front(9.38,right-.008,-4.91,null,2.7,0x2a2a2f,.118,'普通')
  kit.slab([pos(6.53,0),pos(9.38,0),pos(9.38,11.58),pos(6.53,11.58)],-.034,.008,0x6c7077,'床')
  // 屋根と建具の間の端。既存の長手の壁はそのまま使う。
  side(left+.049,rim(left),.097,null,4.64,wall,.097,'外壁')
  const out=finish(kit.end())
  out.group.getObjectByName(smooth).material=light.material(17,null,[1,1,1],true)
  finishSouthGlass(out)
  out.passage=(x,z)=>{
    if(Math.abs(x-298)>32||Math.abs(z-189)>32)return false
    const [u,d]=local(x,z)
    if(u<left+.2||u>9.36||d<rim(u)-1.06)return false
    if(d<-.12)return true
    if(u>6.54&&d<10.07)return true
    return false
  }
  return out
}
export const southernService={groups:[55],build,
  replaces(x,y,z){
    if(x<280||x>310||z<170||z>206||y>4.68||y<-.06)return false
    const [u,d]=local(x,z)
    return u>left-.078&&u<right+.078&&Math.abs(d-rim(u))<.049
  }}
