// P03 の区画に共通する壁・門・取付と、複数の国で使う工芸品の形。
import {K} from './hall-p03-kit.js'
import {rooms,cuts,eastFace,eastEnd,westFace,westEnd,backFace,backEnd} from './hall-p03-plan.js'

const TAU=Math.PI*2
export function roomKit(k,p,slots){
 const {part,frame,inner,box,wall,poly,print,screen,rod,cyl,lathe,ball,sheet,block,round,solids}=k
 const ratio=slot=>{const o=slots[slot];if(!o)throw Error('版面がありません '+slot);return o.o.h/o.o.w}
 // 版面の縦横比を守って a→b に置く。tv は枠付きの画面、frame は額。
 function pic(slot,a,b,y0,o={}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),c=o.crop,y1=y0+(o.h??L*ratio(slot)*(c?(c[3]-c[1])/(c[2]-c[0]):1))
  if(o.tv)screen(slot,a,b,y0,y1,o.off??.06)
  else if(o.frame)p.framed(slot,a,b,y0,y1,{f:o.frame===true?0x2b2320:o.frame,crop:c})
  else print(slot,a,b,y0,y1,o)
 }
 // 区画どうしの濃い灰色の間仕切り
 part('区画の間仕切り')
 const tone=0x3a3d41,H=4.7
 for(const d of cuts.east)wall(eastFace,d,eastEnd,d,0,H,.1,tone);wall(eastEnd,cuts.east[0],eastEnd,cuts.east.at(-1),0,H,.1,tone)
 for(const d of cuts.west)wall(westFace,d,westEnd,d,0,H,.1,tone);wall(westEnd,cuts.west[0],westEnd,cuts.west.at(-1),0,H,.1,tone)
 for(const u of cuts.back)wall(u,backFace,u,backEnd,0,H,.1,tone);wall(cuts.back[0],backEnd,cuts.back.at(-1),backEnd,0,H,.1,tone)

 function room(n,row,o,fn){
  const r=rooms[n],{w,l}=r,h=o.h??3.6,e=.15,kind=o.kind??K.paint
  const shell=row+'列の壁と門',inside='区画'+n
  frame(r.o,r.r,r.f,()=>{
   part(shell)
   if(o.floor!==undefined)poly([[.06,.042,-.02],[w-.06,.042,-.02],[w-.06,.042,l-.06],[.06,.042,l-.06]],o.floor,o.floorKind??K.carpet)
   const lay=(s,q,a,b)=>{
    if(o.low){box(s,q,.03,a,b,o.low[0]-.03,o.low[1],o.low[2]??K.paint);box(s,q,o.low[0],a,b,h-o.low[0],o.wall,kind)}
    else box(s,q,.03,a,b,h-.03,o.wall,kind)
    block(s,q,a,b)
   }
   lay(.1,l/2,.1,l-.12);k.parts.get(shell)
   if(o.right!==undefined)box(w-.1,l/2,.03,.1,l-.12,h-.03,o.right,kind),block(w-.1,l/2,.1,l-.12);else lay(w-.1,l/2,.1,l-.12)
   if(o.back!==undefined)box(w/2,l-.1,.03,w-.3,.1,h-.03,o.back,kind),block(w/2,l-.1,w-.3,.1);else lay(w/2,l-.1,w-.3,.1)
   const g={w,l,h,e,pic,
    // 門と、離れても見える大きい面はこの部品へ入れる
    gate(f){part(shell);f();part(inside,o.range??30)},
    L:(slot,q,y,len,c={})=>pic(slot,[c.s??e,q],[c.s??e,q+len],y,c),
    R:(slot,q,y,len,c={})=>pic(slot,[w-(c.s??e),q+len],[w-(c.s??e),q],y,c),
    B:(slot,s,y,len,c={})=>pic(slot,[s,c.q??l-e],[s+len,c.q??l-e],y,c),
    // 壁から張り出す部分。side 0 は左、1 は右
    jog(side,q0,q1,d,c=o.wall,t=h,kd=kind){const s=side?w-e-d/2:e+d/2;box(s,(q0+q1)/2,.03,d,q1-q0,t-.03,c,kd);block(s,(q0+q1)/2,d,q1-q0)},
    fin(side,q,d,c=o.wall,t=h,low=o.low){const s=side?w-e-d/2:e+d/2;box(s,q,.03,d,.22,t-.03,c,kind);if(low)box(s,q,.03,d+.012,.232,low[0]-.03,low[1],low[2]??K.paint);block(s,q,d,.22)},
    head(slot,y,{color=0x17181b,t=.32,front=-.05,pad=0,top,kind:kd=K.paint,extra=0}={}){
     const y1=top??y+(w-.02-2*pad)*ratio(slot)+extra
     box(w/2,front+t/2,y,w-.02,t,y1-y,color,kd);print(slot,[.01+pad,front],[w-.01-pad,front],y+extra*.5,y+extra*.5+(w-.02-2*pad)*ratio(slot))
     return y1
    },
    jamb(side,width,c,{t=.32,front=-.05,top=2.95,kind:kd=K.paint}={}){const s=side?w-width/2-.01:width/2+.01;box(s,front+t/2,.03,width,t,top-.03,c,kd);block(s,front+t/2,width,t)},
    shelf(side,q0,q1,y,d=.3,c=0xf0efeb,solid=true){const s=side?w-e-d/2:e+d/2;box(s,(q0+q1)/2,y,d,q1-q0,.04,c);if(solid)block(s,(q0+q1)/2,d,q1-q0);return s},
    counter(side,q0,q1,y,d=.5,c=0xf0efeb,kd=K.paint){const s=side?w-e-d/2:e+d/2;box(s,(q0+q1)/2,.03,d,q1-q0,y-.03,c,kd);block(s,(q0+q1)/2,d,q1-q0);return s},
    door(s,c=0xe4e3de){box(s,l-e-.012,.03,.86,.02,2.08,c);rod([s+.32,1.0,l-e-.05],[s+.22,1.0,l-e-.05],.012,0xa9adb1)},
    // 投影。画面の周りに枠を付けず壁へ直接映す
    project(slot,s,y,len,c={}){pic(slot,[s,l-e],[s+len,l-e],y,{...c,lit:true});box(s+len/2,l-4.1,3.75,.4,.36,.15,0x24262a)},
    spots:(...a)=>a.forEach(([s,q])=>p.spot(s,q,3.98))
   }
   part(inside,o.range??30);fn(g)
  })
 }

 // 開口の形を関数で与える門。正面・裏・見込みを作る。
 function facade({s0,s1,q=-.05,t=.32,top,cx,a,yOf,slot,color=0xf0efeb,kind=K.paint,soffit=color,n=16,crop=[0,0,1,1],solid=true}){
  const U=s=>crop[0]+(crop[2]-crop[0])*(s-s0)/(s1-s0),V=y=>crop[3]-(crop[3]-crop[1])*y/top
  const face=(x0,x1,b0,b1)=>{
   const v=[[x0,b0],[x1,b1],[x1,top],[x0,top]]
   if(slot)sheet(slot,v.map(([s,y])=>[s,y,q]),v.map(([s,y])=>[U(s),V(y)]));else poly(v.map(([s,y])=>[s,y,q]),color,kind)
   poly(v.map(([s,y])=>[s,y,q+t]),soffit,kind)
  }
  face(s0,cx-a,.03,.03);face(cx+a,s1,.03,.03)
  let x=cx-a,y=yOf(-1);poly([[x,.03,q],[x,.03,q+t],[x,y,q+t],[x,y,q]],soffit,kind)
  for(let i=0;i<n;i++){
   const u=-1+2*(i+1)/n,x1=cx+a*u,y1=yOf(u)
   face(x,x1,y,y1);poly([[x,y,q],[x1,y1,q],[x1,y1,q+t],[x,y,q+t]],soffit,kind);x=x1;y=y1
  }
  poly([[x,.03,q],[x,.03,q+t],[x,y,q+t],[x,y,q]],soffit,kind);poly([[s0,top,q],[s1,top,q],[s1,top,q+t],[s0,top,q+t]],soffit,kind)
  if(solid){block((s0+cx-a)/2,q+t/2,cx-a-s0,t);block((s1+cx+a)/2,q+t/2,s1-cx-a,t)}
 }

 // 曲線に沿う壁と、その面の壁画。点は見る人の左から右へ並べる。
 function ribbon(pts,y0,y1,t,c,kind=K.paint,solid=true){for(let i=1;i<pts.length;i++)wall(...pts[i-1],...pts[i],y0,y1,t,c,kind,solid)}
 function mural(slot,pts,y0,y1,{off=.06,lit=false,crop=[0,0,1,1]}={}){
  const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const m=d.at(-1),f=v=>crop[0]+(crop[2]-crop[0])*v/m
  for(let i=1;i<pts.length;i++)print(slot,pts[i-1],pts[i],y0,y1,{off,lit,crop:[f(d[i-1]),crop[1],f(d[i]),crop[3]]})
 }
 const arc=(u,d,ru,rd,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const t=a0+(a1-a0)*i/n;return [u+ru*Math.cos(t),d+rd*Math.sin(t)]})

 // 工芸品
 const wood=[0x6b4226,0x8a5a34,0x4a2c1a,0xa87444]
 const bowl=(s,q,y,r,c=wood[1],h=r*.6)=>lathe(s,q,y,[[r*.45,0],[r*.9,h*.6],[r,h],[r*.86,h],[r*.5,h*.3],[0,h*.24]],c,10,K.cloth)
 const basket=(s,q,y,r,h,c=0xc9a66b)=>lathe(s,q,y,[[r*.7,0],[r,h*.55],[r*.86,h],[r*.76,h],[0,h*.5]],c,10,K.cloth)
 const pot=(s,q,y,r,h,c=0x9c5b3b)=>lathe(s,q,y,[[r*.5,0],[r,h*.45],[r*.55,h*.82],[r*.66,h],[r*.5,h],[0,h*.8]],c,10,K.stone)
 // 立ち姿の木彫。台座、脚、胴、腕、頭
 function carving(s,q,y,h,c=wood[2],wide=1){
  const r=h*.13*wide
  lathe(s,q,y,[[r*1.1,0],[r*1.1,h*.05],[r*.7,h*.07],[r*.62,h*.3],[r*.95,h*.42],[r*.8,h*.6],[r*.42,h*.72]],c,8,K.metal)
  ball(s,y+h*.85,q,r*.72,h*.15,r*.72,c,8,K.metal)
  for(const a of [-1,1])rod([s+a*r*.9,y+h*.66,q],[s+a*r*.55,y+h*.42,q-r*.75],r*.22,c,K.metal,5)
 }
 function beast(s,q,y,len,c=wood[0],yaw=0){inner(s,q,yaw,()=>{ball(0,y+len*.42,0,len*.4,len*.17,len*.16,c,8,K.metal);ball(len*.46,y+len*.56,0,len*.15,len*.13,len*.1,c,8,K.metal);for(const a of [-1,1])for(const b of [-1,1])rod([a*len*.27,y,b*len*.09],[a*len*.26,y+len*.38,b*len*.08],len*.045,c,K.metal,5)})}
 // 釣針形の木彫。壁の法線 dir の側へ掛ける
 function hook(s,q,y,r,[x,z],c=wood[1]){
  const at=t=>[s+x*.06-z*r*Math.cos(t),y+r*Math.sin(t),q+z*.06+x*r*Math.cos(t)]
  for(let i=0;i<9;i++)rod(at(.5+i*.47),at(.5+(i+1)*.47),r*.24*(1-i*.07),c,K.metal,6,r*.24*(1-(i+1)*.07))
 }
 // 立てかけた絵
 function easel(slot,s,q,yaw,len,o={}){
  inner(s,q,yaw,()=>{const h=len*(o.k??ratio(slot));for(const a of [-1,1])rod([a*len*.35,.03,.03],[a*len*.12,1.1+h,.12],.018,0x6e4c30);rod([0,.03,.5],[0,1.0+h,.14],.018,0x6e4c30);box(0,.02,.84,len*.95,.07,.03,0x6e4c30);p.framed(slot,[-len/2,.04],[len/2,.04],.9,.9+h,{f:0x7a5836,crop:o.crop})});round(s,q,.3)
 }
 // 吊り物。球と円錐を糸でつなぐ
 function mobile(s,q,y0,y1,colors,n=4){rod([s,y0,q],[s,y1,q],.004,0x3a2a22,K.cloth,3);for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.3)/(n+1);i%2?lathe(s,q,y,[[.075,0],[.03,.07],[0,.13]],colors[i%colors.length],7,K.cloth):ball(s,y,q,.045,.045,.045,colors[i%colors.length],6,K.cloth)}}
 // 編み笠の灯り
 // 籠編みの吊り灯り。裾が八つに波打つ釣鐘形で、内側から編み目が透ける
 function straw(s,q,y,r){
  const n=24,rows=[[1,0],[1.03,.2],[.93,.42],[.7,.6],[.36,.72],[.07,.78]],v=(i,j,e=0)=>{const [a,h]=rows[i],t=j*TAU/n,w=(1-i/5)*Math.cos(t*8),u=r*(a+.035*w)-e;return [s+u*Math.cos(t),y+r*h+r*.06*w*(i<2?1:.4)-e,q+u*Math.sin(t)]}
  for(let i=0;i<5;i++)for(let j=0;j<n;j++){poly([v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)],[0xe2bd92,0xd3a97c,0xecc9a0][(i*2+j)%3],K.cloth);poly([v(i+1,j,.012),v(i+1,j+1,.012),v(i,j+1,.012),v(i,j,.012)],(i+j)%2?0xf3d3a6:0xe6bd8c,K.cloth)}
  for(let i=1;i<4;i++)for(let j=0;j<n;j+=2)rod(v(i,j,-.004),v(i,j+2,-.004),.006,0x9b6f49,K.cloth,3)
  for(let i=0;i<3;i++)ball(s+.3*r*Math.cos(i*2.1),y+r*.42,q+.3*r*Math.sin(i*2.1),.05,.06,.05,0xfff0cf,6,K.lamp)
  rod([s,y+r*.76,q],[s,5.3,q],.008,0x2b2622)
 }
 const picket=(s0,q0,s1,q1,h=.42)=>{const L=Math.hypot(s1-s0,q1-q0),n=Math.round(L/.13),yaw=Math.atan2(q1-q0,s1-s0);for(let i=0;i<=n;i++){const t=i/n;box(s0+(s1-s0)*t,q0+(q1-q0)*t,.03,.075,.02,h,0xf4f3ef,K.paint,yaw)}for(const y of [.14,.32])box((s0+s1)/2,(q0+q1)/2,y,L,.035,.04,0xf4f3ef,K.paint,yaw);wall(s0,q0,s1,q1,.03,.031,.05,0xf4f3ef)}
 return {room,pic,facade,ribbon,mural,arc,bowl,basket,pot,carving,beast,hook,easel,mobile,straw,picket,wood,ratio,TAU}
}
