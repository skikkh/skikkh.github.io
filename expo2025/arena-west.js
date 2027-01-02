// 西側の屋外。既設の27群の材質にまとめ、近景と遠景で築山の三角形・幕・柵・ブロックを共用する。
import {axisU,local} from './arena-back-plan.js'
import {bands,ends,edge,screens,westLevel,hoarding,meshLine,blocks,halfBlock} from './arena-west-plan.js'
import {sheetAreas} from './arena-back-print.js'
import {frontArea,sideArea} from './arena-west-print.js'
import {arenaEastScreen} from './arena-east-screen.js'

const grass=0x7a8c3e,iron=0x36383b,wire=0x17191c,pipe=0x9ea5ad,white=0xe9e9e8
const norm=Math.hypot(...axisU)
// kit側は原点を平行移動して回転する。測量軸の丸め分は回転前に除く。
function point([x,z],y){
  const [u,v]=local(x,z)
  return [u/norm,y,v/norm]
}
const field=([x,y,z])=>point([x,z],y)
function span([x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
  const at=(s,h,d=0)=>point([x+u*s-v*d,z+v*s+u*d],h)
  return {w,at}
}
function fabric(kit,at,a,b,low,top,d,area){
  const face=[at(a,low,d),at(b,low,d),at(b,top,d),at(a,top,d)]
  if(!area){kit.quad('paint',...face,white);return}
  const [x,z,X,Z]=area
  kit.quad('print',...face,0xffffff,[[x,Z],[X,Z],[X,z],[x,z]])
}
function bank(kit,near){
  for(const rows of bands)kit.sheet('turf',rows.map(row=>row.map(field)),grass)
  for(const [toe,row]of ends)kit.fan('turf',field(toe),row.map(field),grass)
  // 既設172の壁に沿う側面を閉じる。歩行面の高さは上面だけから求める。
  const [a,b,c,d]=edge,lower=([x,,z])=>point([x,z],0)
  kit.fan('turf',field(b),[field(a),lower(b),lower(c),field(c)],grass)
  kit.fan('turf',field(c),[lower(c),field(d)],grass)
  // 283-3,4・331-1,2。天端は地表から約4.1m。園路側・外側とも正像。
  const low=1.78,top=4.06
  for(const [i,[p,q]]of screens.entries()){
    kit.pipe('paint',point(p,westLevel(...p)-.05),point(p,top+.035),.03,iron,near?8:5)
    kit.pipe('paint',point(p,top-.06),point(q,westLevel(...q)-.01),.017,iron,5)
    if(!i)continue
    const {at,w}=span(screens[i-1][0],p)
    fabric(kit,at,.017,w-.017,low,top,.006,sheetAreas.panel)
    fabric(kit,at,w-.017,.017,low,top,-.006,sheetAreas.panel)
    kit.pipe('paint',at(0,top),at(w,top),.019,iron,5)
    kit.pipe('paint',at(0,westLevel(...screens[i-1][0])+.022),at(w,westLevel(...p)+.022),.019,iron,5)
    if(near)for(const x of [.036,w-.036])for(let j=0;j<6;j++){
      const h=westLevel(...p)+.135+j*.355
      kit.quad('paint',at(x-.014,h-.013,-.012),at(x+.014,h-.013,-.012),at(x+.014,h+.013,-.012),at(x-.014,h+.013,-.012),iron)
    }
  }
}
function meshFence(kit,near){
  for(const [i,p]of meshLine.entries()){
    if(!hoarding.includes(p))kit.pipe('paint',point(p,-.02),point(p,1.22),.029,wire,near?8:5)
    if(!i)continue
    const {at,w}=span(meshLine[i-1],p)
    kit.quad('net',at(0,.05),at(w,.05),at(w,1.19),at(0,1.19),wire,[[0,.05],[w,.05],[w,1.19],[0,1.19]])
    kit.pipe('paint',at(0,1.19),at(w,1.19),.012,wire,5)
  }
}
// 284-0,1,4・285-4。対の間に隙間と2本の管。短辺も床から約40cm浮く。
function curtain(kit,near){
  const bottom=.4,top=3.22
  for(let i=0;i<hoarding.length-1;i++){
    const {at,w}=span(hoarding[i],hoarding[i+1])
    const l=(i===2||i===5) ? .045 : 0,r=w-((i===1||i===4) ? .045 : 0)
    const print=i===6?sideArea:i===3||i===0?null:frontArea
    fabric(kit,at,r-.017,l+.017,bottom+.015,top-.015,-.008,print)
    if(print)fabric(kit,at,l+.017,r-.017,bottom+.015,top-.015,.008)
    for(const h of [bottom,top])kit.pipe('paint',at(l,h),at(r,h),.025,pipe,near?8:5)
    // 共用の縦管は一箇所にひとつ。幕を張る黒い帯は歩行時の近景のみ。
    for(const x of (i===6||r<w)?[l,r]:[l]){
      kit.pipe('paint',at(x,0),at(x,top+.024),.026,pipe,near?8:5)
      if(near)for(let j=0;j<18;j++){
        const y=bottom+.075+j*.156
        kit.quad('paint',at(x-.041,y-.007,-.028),at(x+.041,y-.007,-.028),at(x+.041,y+.007,-.028),at(x-.041,y+.007,-.028),wire)
      }
    }
    if(near)for(const h of [bottom,top]){
      const n=Math.round((r-l)/.156)
      for(let j=0;j<n;j++){
        const x=l+(r-l)*(j+.5)/n
        kit.quad('paint',at(x-.007,h-.03,-.027),at(x+.007,h-.03,-.027),at(x+.007,h+.03,-.027),at(x-.007,h+.03,-.027),wire)
      }
    }
    if(i===0){
      // 南端の幕下の白い台。285-4で見える側面まで。通路側にはみ出さない。
      const a=.045,b=w-.07
      kit.quad('paint',at(b,0,-.06),at(a,0,-.06),at(a,.36,-.06),at(b,.36,-.06),white)
      kit.quad('paint',at(a,.36,.36),at(b,.36,.36),at(b,.36,-.06),at(a,.36,-.06),white)
      kit.quad('paint',at(a,0,.36),at(b,0,.36),at(b,.36,.36),at(a,.36,.36),white)
      for(const x of [a,b])kit.quad('paint',at(x,0,-.06),at(x,0,.36),at(x,.36,.36),at(x,.36,-.06),white)
    }
  }
}
// 276-1,2の灰色の角形。四隅を落とし、上端の面取りまで同じ輪郭を使う。
function stones(kit){
  for(const [x,z,c,s]of blocks){
    function ring(y,a){
      const b=a-.027
      return [[a,b],[a,-b],[b,-a],[-b,-a],[-a,-b],[-a,b],[-b,a],[b,a]].map(([u,v])=>point([x+c*u-s*v,z+s*u+c*v],y))
    }
    const foot=ring(0,halfBlock-.015),side=ring(.024,halfBlock),head=ring(.437,halfBlock),rim=ring(.455,halfBlock-.018)
    for(const [p,q,k]of [[foot,side,0x888683],[side,head,0xbdb9b2],[head,rim,0xc9c5be]]){
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        kit.quad('concrete',p[i],p[j],q[j],q[i],k)
      }
    }
    kit.fan('concrete',point([x,z],.455),[...rim,rim[0]],0xc5c2bb)
  }
}
export function arenaWest(kit,near){
  arenaEastScreen(kit,near,span,fabric,frontArea)
  bank(kit,near);meshFence(kit,near);curtain(kit,near);stones(kit)
}
