// E52 西面。斜めの軒先、勾配のついた軒裏、建具と通路を別々に扱う。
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
const wall=0x685955,plaster=0xb1a59b,trim=0x968474
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ併設棟 E52',295,189,51,ground)
  const {front,side,windowrow}=elevation(kit,{pos})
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
    face(point(a,rim(a),4.642),point(b,rim(b),4.642),top(b),top(a),0x5d5856)
    face(top(a),top(b),bottom(b),bottom(a),plaster)
    face(point(a,foot(a),2.7),point(b,foot(b),2.7),point(b,11.58,2.7),point(a,11.58,2.7),0x94877d)
    if(a===cross)kit.surface([bottom(a),bottom(b),point(b,foot(b),2.7)],[0,1,2],wall,'外壁')
    else if(a>cross)face(bottom(a),bottom(b),point(b,foot(b),2.7),point(a,foot(a),2.7),wall,'外壁')
  }
  // 頂部の高さを勾配面から求めた台形の欄間。外側に高い部分がある。
  const lintel=u=>Math.max(2.7,Math.min(4.63,height(u,0)))
  for(const [a,b] of [[-9.03,-7.93],[-7.93,-6.87],[-6.87,-5.77],[-5.77,-4.73],[-4.73,-3.53],[-3.53,-1.45],[-1.45,-.07],[-.07,.78],[.78,1.83],[1.83,2.93],[2.93,4.01],[4.01,4.44],[4.44,5.51]]){
    const h=lintel(a),t=lintel(b)
    face(point(a,.016,2.312),point(b,.016,2.312),point(b,.016,t),point(a,.016,h),0x34363b,'窓')
    front(a-.027,a+.027,.01,2.284,h,trim,.093,'鋼板')
    face(point(a,-.043,h-.067),point(b,-.043,t-.067),point(b,-.043,t),point(a,-.043,h),trim,'鋼板')
  }
  front(left+.012,-9.03,.052,null,4.63,wall,.108,'外壁')
  front(-4.74,-3.53,.052,null,2.314,0x8c7e75,.108,'外壁')
  front(-1.45,.78,.052,null,2.314,wall,.108,'外壁')
  windowrow(-9.03,-4.74,.031,4,.082,2.298)
  windowrow(.78,4.02,.031,3,.082,2.298)
  for(const [a,b] of [[-9.03,-4.74],[.78,4.02]])kit.collide(pos(a,0),pos(b,0),.104)
  for(const [a,b,d] of [[-3.53,-1.45,1.07],[4.02,5.51,.275]]){
    const h=a<0?2.315:2.075
    for(const x of [a,b])side(x,-.03,d,null,h,trim,.067,'鋼板')
    front(a,b,d,null,h,0x665b55,.077,'普通')
    front(a,b,d*.5,h,h+.054,trim,d+.06,'鋼板')
    if(h<2.3)front(a,b,.055,h+.054,2.312,wall,.11,'外壁')
  }
  front(-9.03,5.51,.012,2.27,2.349,trim,.138,'鋼板')
  front(5.51,6.534,.061,null,2.7,0x50413d,.123,'外壁')
  // 右端の通路。袖は検出できた端まで。11.58 mの折れとその先の断片をつながない。
  side(6.534,0,9.91,null,2.7,0x473635,.112)
  side(9.38,-4.91,11.68,null,2.7,0x473635,.109)
  front(6.39,7.45,11.58,null,2.7,0x564140,.119,'普通')
  front(9.38,right-.008,-4.91,null,2.7,0x483837,.118,'普通')
  kit.slab([pos(6.53,0),pos(9.38,0),pos(9.38,11.58),pos(6.53,11.58)],-.034,.008,0x564e48,'床')
  // 屋根と建具の間の端。既存の長手の壁はそのまま使う。
  side(left+.049,rim(left),.097,null,4.64,wall,.097,'外壁')
  const out=finish(kit.end())
  out.passage=(x,z)=>{
    if(Math.abs(x-298)>32||Math.abs(z-189)>32)return false
    const [u,d]=local(x,z)
    if(u<left+.2||u>9.36||d<rim(u)-1.06)return false
    if(d<-.12)return true
    if(u>6.54&&d<10.07)return true
    return u> -3.51&&u< -1.47&&d<1.05
  }
  return out
}
export const southernService={groups:[55],build,
  replaces(x,y,z){
    if(x<280||x>310||z<170||z>206||y>4.68||y<-.06)return false
    const [u,d]=local(x,z)
    return u>left-.078&&u<right+.078&&Math.abs(d-rim(u))<.049
  }}
