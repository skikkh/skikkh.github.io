// 4店に共通する躯体。床、折板の天井、鉄骨の梁、空調、柱。
// 境壁・柱・厨房線は協会の平面図、天井の高さは既設の屋根面の下で決めた推定。
import {K} from './hall-n02-kit.js'
import {F,CEIL,posts} from './hall-n02-plan.js'
const iron=0x2c2b2f
export function box3(b,l,r,k,f,{floor,ceil=0x575552,left,right,back}){
  if(floor)b.quad([l,F,f],[r,F,f],[r,F,k],[l,F,k],...floor)
  b.quad([l,CEIL,k],[r,CEIL,k],[r,CEIL,f],[l,CEIL,f],ceil,K.deck)
  if(left)b.quad([l,F,f],[l,F,k],[l,CEIL,k],[l,CEIL,f],...left)
  if(right)b.quad([r,F,k],[r,F,f],[r,CEIL,f],[r,CEIL,k],...right)
  if(back)b.quad([l,F,k],[r,F,k],[r,CEIL,k],[l,CEIL,k],...back)
}
// 梁。main は u 方向に通る主梁の v、joist は間隔。
export function beams(b,l,r,k,f,main,joist=1.8){
  for(const v of main)if(v>k&&v<f){b.slab(l,r,v-.012,v+.012,3.44,3.74,iron,K.matte,0,5);for(const y of [3.44,3.74])b.slab(l,r,v-.075,v+.075,y-.008,y+.008,iron,K.matte,0,53)}
  for(let u=l+joist*.5;u<r;u+=joist){b.slab(u-.035,u+.035,k,f,3.76,3.88,iron,K.matte,0,42)}
}
export function columns(b,fx,i,skip=()=>false){
  for(const [u,v,w,s] of posts)if(s===i&&!skip(u,v)){b.box(u,v,F,CEIL,w,w,iron,K.metal);b.box(u,v,F,F+.02,w+.09,w+.09,iron,K.metal);fx.under(u,v,.5,.5,.3)}
}
// 天井埋込形の空調。[u,v,色]。
export function air(b,list,col=0xb9b7b2){
  for(const [u,v,c=col] of list){
    b.box(u,v,3.28,3.62,.86,.86,0xa3a5a6,K.metal);b.box(u,v,3.235,3.28,1.02,1.02,c,K.matte)
    b.box(u,v,3.226,3.236,.52,.52,0x4a4a4c,K.matte,0,0,32)
    for(const [x,z,w,d] of [[0,.36,.62,.07],[0,-.36,.62,.07],[.36,0,.07,.62],[-.36,0,.07,.62]])b.box(u+x,v+z,3.227,3.236,w,d,0x3a3a3c,K.matte,0,0,32)
    for(const [x,z] of [[-.4,-.4],[.4,-.4],[.4,.4],[-.4,.4]])b.rod([u+x,3.62,v+z],[u+x,CEIL,v+z],.006,0x8c8c8c,K.metal,0,4)
  }
}
// 銀色のダクト。points は [u,y,v]。
export function duct(b,points,r=.17,n=12){
  b.line(points,r,0xb4b6b6,K.duct,0,n)
  for(let i=1;i<points.length;i++){const a=points[i-1],c=points[i],l=Math.hypot(...a.map((v,j)=>c[j]-v));for(let k=1;k<l/1.2;k++){const t=k*1.2/l,p=a.map((v,j)=>v+(c[j]-v)*t),d=a.map((v,j)=>(c[j]-v)/l*.012);b.rod(p.map((v,j)=>v-d[j]),p.map((v,j)=>v+d[j]),r+.008,0x8f9192,K.metal,0,n)}}
}
// レールに付く小さな照明。
export function spots(b,list,col=0xeeeeea,glow=0xfff4de,n=8){
  for(const [u,v,y=3.12] of list){b.cyl(u,v,y,y+.15,.036,.036,col,K.matte,0,n,1);b.cyl(u,v,y-.002,y,.030,.030,glow,K.glow,1.15,n,2);b.rod([u,y+.15,v],[u,3.42,v],.006,col,K.metal,0,4)}
}
export function rail(b,p,q,col=0x2b2a2e,y=3.42){b.rod([p[0],y,p[1]],[q[0],y,q[1]],.016,col,K.matte,0,4)}
// 裸電球。真鍮の口金と透けた球。
export function bulb(b,u,v,y,cord=0x222226,r=.062,n=10){
  b.rod([u,y+.13,v],[u,CEIL-.1,v],.005,cord,K.matte,0,4);b.cyl(u,v,y+.055,y+.14,.024,.017,0x9a7434,K.metal,0,8,1)
  b.ball(u,y,v,r,0xffe6b4,K.glow,1.02,n,6)
}
export function sheetWall(b,l,r,v,y0,y1,col,k=0,p=0){b.quad([l,y0,v],[r,y0,v],[r,y1,v],[l,y1,v],col,k,p)}
