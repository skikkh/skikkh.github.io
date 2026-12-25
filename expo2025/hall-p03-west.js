// P03 西列。9 ケニアから 16 イエメンまで。s は入って右、q は奥。
import {K} from './hall-p03-kit.js'

export function west(k,p,x){
 const {box,wall,cyl,lathe,ball,rod,poly,print,sheet,block,round,inner}=k,{room,facade,bowl,basket,pot,carving,beast,easel,mobile}=x
 const white=0xeceae5,black=0x17181b,TAU=Math.PI*2

 room(9,'西',{wall:0x6d574a,kind:K.walnut,floor:0xcfcac3,floorKind:K.stone,back:0x2b2c2f},g=>{
  const {w,l}=g,red=0xb3202c,green=0x1f8a41
  g.gate(()=>{
   g.head('h_kenya',2.72,{color:0xf0ede6});g.jamb(0,.42,green,{top:2.72});g.jamb(1,.42,green,{top:2.72})
   for(const a of [0,1]){const s=a?w-.5:.5;box(s,.12,.03,.16,.4,2.69,red);block(s,.12,.16,.4);for(let i=0;i<18;i++)poly([[s-.05,.1+i*.15,-.085],[s,.16+i*.15,-.085],[s+.05,.1+i*.15,-.085],[s,.04+i*.15,-.085]],0xe07a6a)}
   box(w/2,.12,2.58,w-.84,.4,.16,red);box(w-.03,-.06,.03,.1,.12,4.1,red)
   g.project('s_savanna',1.05,1.1,w-2.3)
  })
  // 奥の入口は黒・赤・緑の柱。左右の大壁
  for(const a of [0,1]){let s=a?w-.5:.5;for(const [c,d] of [[black,0],[red,.12],[green,.24]])box(a?s+d:s-d,6.9,.03,.12,.26,3.5,c);block(a?w-.38:.38,6.9,.5,.26)}
  box(w/2,6.9,3.3,w-.4,.26,.3,black)
  g.R('m_coffee',7.3,.35,2.9,{h:2.7});g.L('s_savanna',7.3,.35,2.9,{h:2.7,tint:0xf3c9b0})
  // 円い台の人台
  cyl(w/2-.5,1.75,.03,.78,.78,.24,black,24);cyl(w/2-.5,1.75,.09,.79,.79,.05,red,24);round(w/2-.5,1.75,.8)
  p.mannequin(w/2-.78,1.75,0x6b2a6f,0x26282c,{y:.27,solid:false});p.mannequin(w/2-.2,1.8,0x2f4fa8,0x24325f,{y:.27,solid:false});lathe(w/2-.2,1.8,1.98,[[.16,0],[.15,.02],[.08,.04],[.07,.12],[0,.13]],0xcfc7b4,10,K.cloth)
  // 地形模型の台
  box(1.25,4.4,.03,1.75,2.2,.55,0xb9b2a8,K.stone);block(1.25,4.4,1.75,2.2);poly([[.42,.585,3.34],[2.08,.585,3.34],[2.08,.585,5.46],[.42,.585,5.46]],0x7fae4a,K.grass)
  for(let i=0;i<26;i++){const s=.55+1.4*((i*.618)%1),q=3.45+1.9*((i*.377)%1),h=.05+.16*((i*7)%5)/5;lathe(s,q,.58,[[.16+.1*((i*3)%4)/4,0],[.08,h*.7],[0,h]],[0x4f8f3a,0x8fb84a,0xc9a24b,0x3f7a3c][i%4],6,K.grass)}
  // 触れて選ぶ黒い卓と縦長の画面
  g.counter(1,3.1,5.7,.86,.62,black);for(let i=0;i<8;i++)cyl(w-.42,3.4+i*.28,.86,.05,.05,.02,[0x3a7fc0,0xe9ecef,0xc23a2f][i%3],8,K.lamp)
  for(const q of [3.3,4.5])g.R('m_touch',q,1.05,1.0,{lit:true,off:.03});g.R('m_kenyamap',1.1,.95,1.1);g.L('s_savanna',1.0,.95,1.45,{tv:true});g.L('s_coast',3.4,1.35,1.5,{tv:true})
  for(const [a,q] of [[0,1.6],[1,3.8],[0,4.0]]){const s=a?w-.17:.17;box(s,q,2.35,.03,.62,.2,0xe8832b)}
  g.counter(0,5.75,6.6,.86,.5,black);for(let i=0;i<3;i++)bowl(.42,5.95+i*.26,.86,.1,0xd9c9a8)
  p.draped(w/2,8.1,.8,.6,.46,'m_redband');for(const s of [w/2-.2,w/2+.18])lathe(s,8.1,.47,[[.16,0],[.15,.02],[.09,.04],[.08,.12],[0,.13]],0xefe9dc,10,K.cloth)
  for(const [s,q] of [[1.0,8.4],[3.6,8.5],[1.5,9.2],[3.1,9.3]])p.stool(s,q,0x6b4a32)
  g.spots([.9,1.4],[w-.8,1.4],[1.2,4.4],[w-.9,4.4],[.9,8.3],[w-.9,8.3])
 })

 room(10,'西',{wall:white,floor:0x9aa08a,floorKind:K.grass},g=>{
  const {w,l}=g
  g.gate(()=>{
   // 空と竹の大きな壁画に入口が二つ。間に花の柱。
   const top=4.0,h=2.72,m=w/2,a=1.22,cell=(s0,s1,y0,y1)=>sheet('m_suriname',[[s0,y0,-.05],[s1,y0,-.05],[s1,y1,-.05],[s0,y1,-.05]],[[s0/w,1-y0/top],[s1/w,1-y0/top],[s1/w,1-y1/top],[s0/w,1-y1/top]])
   cell(.02,m-a-.18,.03,top);cell(m+a+.18,w-.02,.03,top);cell(m-a-.18,m+a+.18,h,top)
   for(const s of [m-a-.09,m+a+.09]){box(s,.14,.03,.18,.4,h,white)}box(m,.14,h,2*a+.36,.4,.1,white)
   for(const [s0,s1] of [[.02,m-a],[m+a,w-.02]])block((s0+s1)/2,.14,s1-s0,.4)
   box(m,.14,.03,.36,.42,h,white);block(m,.14,.36,.42);p.hedge(m-.17,-.08,m+.17,-.08,.03,h,34,[0xd8372f,0xe8872b,0x6a3f9a,0xf0c23a])
   box(w/2,.12,top,w-.04,.3,.05,0x3a3d41);g.B('h_suriname',1.35,2.75,w-2.7)
  })
  g.fin(0,4.0,1.05);g.fin(1,4.0,1.0);g.pic('s_bird',[.32,3.88],[1.1,3.88],1.45,{tv:true});g.R('s_river',1.7,1.25,1.7,{tv:true});g.L('m_monkey',1.3,1.35,1.8,{frame:0x7a5a3a})
  p.hedge(w-1.2,4.13,w-1.2,3.87,.03,3.5,16)
  // 奥の花輪と国名
  for(let i=0;i<18;i++){const t=i*TAU/18;p.bush(w/2+.72*Math.cos(t),l-.22,1.72+.72*Math.sin(t),.26,.12,.1,5,[0x3f8a3a,0x64a043][i%2],i%3?undefined:[0xd8372f,0xf0c23a])}
  for(let i=0;i<3;i++){g.L('s_village',4.6+i*1.5,1.3,1.1,{h:.8,frame:0x2b2320});g.R('s_forest',4.6+i*1.5,1.3,1.1,{h:.8,frame:0x2b2320})}
  p.table(.75,2.4,.8,1.1,.72,0xf1efea);for(let i=0;i<3;i++){box(.75-i*.1,2.4,.72+i*.12,.62-i*.18,.9,.12,0xb3202c);p.goods(.75-i*.12,2.05,.75-i*.12,2.75,.84+i*.12,5,[0xd9a33a,0x8a5a34],.1,.05)}
  p.draped(.8,8.2,.8,.9,.76,'m_redband');basket(.7,8.05,.76,.2,.18);basket(.95,8.4,.76,.14,.24,0x8a5a34)
  p.showcase(w-.7,5.7,.7,1.7,.86,.42,h=>{for(let i=0;i<5;i++)i%2?basket(w-.7,5.1+i*.3,h,.12,.12,0xd9c08a):bowl(w-.7,5.1+i*.3,h,.13,x.wood[i%3]);p.bush(w-.7,5.7,h,.5,1.2,.18,10)})
  p.plinth(w-.7,2.6,.55,.9,.86);p.bush(w-.7,2.6,.86,.6,.8,.42,24,0x3f8a3a,[0xf0c23a,0xe07ab0])
  g.jog(0,9.0,l-.2,.35);for(const [s,q] of [[1.0,9.7],[w-.6,9.8],[w-.65,7.6]])p.plant(s,q,1.6);p.cafe(1.5,6.0);p.chair(1.1,6.5,2.4);p.chair(1.9,6.5,-2.6)
  g.spots([.9,1.6],[.9,3.4],[w-.9,2.6],[w-.9,5.7],[w/2,8.8])
 })

 room(11,'西',{wall:0xeeece8,floor:0x3b3c3f,floorKind:K.carpet},g=>{
  const {w,l}=g,cx=w/2,a=1.62
  g.gate(()=>{
   facade({s0:.02,s1:w-.02,top:4.05,cx,a,yOf:u=>1.5+1.45*Math.sqrt(Math.max(0,1-u*u)),slot:'m_malawi',soffit:black,n:22,crop:[0,0,1,.86]})
   // 半円の黒い見切り
   for(let i=0;i<22;i++){const t=i*Math.PI/22,v=(i+1)*Math.PI/22,P=(b,r)=>[cx-r*Math.cos(b),1.5+(r/a)*1.45*Math.sin(b)];const A=P(t,a),B=P(v,a),C=P(v,a+.16),D=P(t,a+.16);poly([[A[0],A[1],-.07],[B[0],B[1],-.07],[C[0],C[1],-.07],[D[0],D[1],-.07]],black)}
   for(const s of [cx-a-.08,cx+a+.08])box(s,-.06,.03,.16,.02,1.48,black)
   for(const y of [2.98,.03])for(let i=0;i<4;i++){const len=(l-.4)/4;for(const f of ['L','R'])g[f]('m_frieze',.2+i*len,y,len,{h:y>1?.6:.42,off:.012})}
   g.B('m_frieze',.2,2.98,w-.4,{h:.6})
  })
  // 床の赤と緑の図形
  const ring=(s,q,r0,r1,t0,t1,c)=>{for(let i=0;i<14;i++){const u=t0+(t1-t0)*i/14,v=t0+(t1-t0)*(i+1)/14;poly([[s+r0*Math.cos(u),.05,q+r0*Math.sin(u)],[s+r0*Math.cos(v),.05,q+r0*Math.sin(v)],[s+r1*Math.cos(v),.05,q+r1*Math.sin(v)],[s+r1*Math.cos(u),.05,q+r1*Math.sin(u)]],c,K.carpet)}}
  ring(1.2,1.6,.5,.95,0,4.7,0xb3203a);ring(3.7,3.6,.6,1.1,1.5,6.2,0xb3203a);ring(1.2,5.4,0,.8,0,3.14,0x1f6a3c);ring(3.4,7.6,0,.75,1.57,4.7,0xc9b48e);for(let i=0;i<5;i++)poly([[.6,.05,8.2+i*.3],[2.1,.05,8.2+i*.3],[2.1,.05,8.34+i*.3],[.6,.05,8.34+i*.3]],0xb3203a,K.carpet)
  // 白い台の上に、両面の年表板を奥行き方向へ立てる
   const cs=cx+.25;p.plinth(cs,2.4,.74,1.8,.88);for(const e of [-.24,.24])for(let i=0;i<7;i++)(i+(e>0))%3?beast(cs+e,1.66+i*.25,.88,.21,[0x2a1c15,0x3a2418][i%2],i%2?.3:2.8):carving(cs+e,1.66+i*.25,.88,.22+.03*(i%3),0x2a1c15)
   box(cs,2.4,1.24,.05,1.74,.9,0xf1f1ec);for(const q of [1.7,3.1])box(cs,q,.88,.05,.05,.4,0xf1f1ec);print('m_lake',[cs-.026,3.27],[cs-.026,1.53],1.25,2.13);print('m_lake',[cs+.026,1.53],[cs+.026,3.27],1.25,2.13)
   for(const q of [1.75,2.4,3.05])for(const e of [-1,1]){rod([cs,2.14,q],[cs+e*.26,2.3,q],.01,0xe9e9e4,K.metal,4);rod([cs+e*.22,2.34,q],[cs+e*.3,2.26,q],.03,0xf4f4f0,K.paint,7);ball(cs+e*.3,2.255,q,.022,.012,.022,0xfff6e0,6,K.lamp)}
  for(const [q,y,h] of [[1.0,1.75,.42],[1.6,1.85,.3],[3.1,1.8,.36]])p.mask(.15,q,y,h,0x211713,[1,0]);rod([.2,1.3,2.0],[.2,2.15,2.5],.022,0x2a1a12,K.metal,6);p.mask(w-.15,5.1,1.75,.36,0x211713,[-1,0]);p.mask(w-.15,5.7,1.6,.44,0x211713,[-1,0])
  // 門の内側に立つキリンの木彫と、右の縦幕
   const giraffe=(s,q,yaw)=>{inner(s,q,yaw,()=>{const c=0x5a3a24,d=0x2e1d14;cyl(0,0,.03,.17,.16,.07,d,12,K.metal);for(const a of [-1,1])for(const b of [-1,1])rod([a*.09,.1,b*.045],[a*.1,.62,b*.05],.024,c,K.metal,5,.034);rod([-.13,.6,0],[.13,.72,0],.09,c,K.metal,7,.075);rod([.1,.72,0],[.17,1.22,0],.062,c,K.metal,7,.034);rod([.15,1.24,0],[.29,1.19,0],.042,c,K.metal,6,.024);for(const b of [-1,1]){rod([.155,1.26,b*.02],[.15,1.33,b*.028],.009,d,K.metal,4);rod([.14,1.25,b*.03],[.11,1.27,b*.09],.014,c,K.metal,4,.006)}rod([-.17,.64,0],[-.2,.36,0],.01,d,K.metal,4)
    for(let i=0;i<14;i++){const t=i/14,u=.115+.062*t,v=.76+.42*t,e=i%2?1:-1;ball(u,v,e*(.054-.02*t),.018,.022,.012,0xa8764a,5,K.metal)}});round(s,q,.17)}
   giraffe(.86,.42,.5);giraffe(w-.86,.42,2.6)
   box(w-.3,1.02,.03,.16,.84,.08,0xd8d6cc,K.metal);box(w-.3,1.02,.1,.012,.8,2.06,0xe9e7de);print('m_trade',[w-.31,1.41],[w-.31,.63],.12,2.14);block(w-.3,1.02,.16,.84)
  g.L('s_savanna',3.7,1.25,1.0,{h:.8,frame:black});g.L('s_river',5.0,1.25,1.0,{h:.8,frame:black});g.L('s_coast',6.3,1.25,1.5,{tv:true})
  g.R('s_forest',1.65,1.25,1.2,{tv:true});g.R('s_market',3.0,1.15,1.6,{tv:true})
  // 右の壁をくり抜いた商品棚
  box(w-.16,7.2,.98,.03,2.3,1.06,0xe9e5da);for(const y of [1.98,1.46])box(w-.28,7.2,y,.24,2.3,.05,0xf3f1ec);for(const q of [6.04,8.36])box(w-.28,q,.98,.24,.05,1.05,0xf3f1ec);box(w-.2,7.2,1.96,.03,2.2,.02,0xfff3d6,K.lamp);p.bottles(w-.28,6.2,w-.28,8.2,1.51,13,[0x8a3b1a,0xc23a2f,0x4a2a18,0xd9a62f],.24);g.counter(1,6.0,8.4,.98,.4,0xf3f1ec);p.goods(w-.36,6.15,w-.36,8.25,.98,11,[0xb08a5a,0xc23a2f,0xd9b04a,0x5a3a24],.17,.24)
  p.plinth(1.1,8.9,.7,.5,.9);print('m_zigzag',[.75,8.64],[1.45,8.64],.2,.75);p.goods(.85,8.9,1.35,8.9,.9,4,[0x7a4a2a,0xe9e2cf],.1,.12)
  g.project('s_savanna',1.15,1.3,2.4);p.chair(3.6,9.2,0,0xb98a4e);p.chair(3.6,8.3,.6,0xb98a4e);p.stool(2.6,8.9,0xa87444,.4,.2)
  g.spots([.8,1.4],[w-.8,1.4],[.8,4.4],[w-.8,3.6],[w-.8,7.2])
 })

 room(12,'西',{wall:0xdedcd6,floor:0xcdb99a,floorKind:K.plank},g=>{
  const {w,l}=g,red=0xd3222b
  g.gate(()=>{
   // 角の丸い赤い縁の門と、両脇の写真壁
   const a=1.25,m=w/2,h=2.62,top=4.0,xl=m-a-.27,xr=m+a+.27,R=.55
   const line=e=>{const o=[[xl+e,.03]];for(let i=0;i<=7;i++){const t=i*Math.PI/14;o.push([xl+R-(R-e)*Math.cos(t),top-R+(R-e)*Math.sin(t)])}o.push([xr-e,top-e],[xr-e,.03]);return o}
   const band=(e0,e1,q0,q1,c)=>{const A=line(e0),B=line(e1);for(let i=1;i<A.length;i++){const f=(p,q)=>[p[0],p[1],q];poly([f(A[i-1],q0),f(A[i],q0),f(B[i],q0),f(B[i-1],q0)],c);for(const P of [A,B])poly([f(P[i-1],q0),f(P[i],q0),f(P[i],q1),f(P[i-1],q1)],c)}}
   band(0,.19,-.24,.26,0xefede8);band(.19,.27,-.3,.26,red);for(const s of [xl+.13,xr-.13])block(s,0,.27,.5)
   g.pic('h_trinidad',[m-a,-.2],[m+a,-.2],h+.12);box(m,.02,h,2*a+.02,.42,.84,0xefede8);box(m,.04,h+.84,2*a+.02,.3,top-h-.86,0x8b8a86);for(const s of [m-a-.0,m+a+.0])box(s,.1,.03,.04,.34,h,0xd2d0ca)
   for(const [slot,s0,s1] of [['m_hummingbird',.02,xl],['m_bamboo',xr,w-.02]]){box((s0+s1)/2,.14,.03,s1-s0,.1,3.4,0x7a7f4a);print(slot,[s0,.08],[s1,.08],.03,2.72,{crop:[.1,.0,.72,1]});box((s0+s1)/2,.13,2.72,s1-s0,.12,.72,0xe4e2da);block((s0+s1)/2,.14,s1-s0,.12)}
   g.B('m_energy',.3,2.55,w-1.7)
  })
  // 羽根を背負った衣装
  p.plinth(w/2-.55,1.9,1.3,1.1,.3,0xf5f4f1);p.mannequin(w/2-.55,1.9,0xb8bdc4,0xd9dde2,{y:.3,solid:false,skin:0xb9b4ac})
  const fan=(s,q,y,r,n,f,t0=.1,t1=Math.PI-.1)=>{for(let i=0;i<n;i++){const t=t0+(t1-t0)*i/(n-1),e=r*(.78+.22*((i*5)%4)/3);poly([[s+.1*Math.cos(t),y+.1*Math.sin(t),q],[s+e*.7*Math.cos(t-.09),y+e*.7*Math.sin(t-.09),q+.03],[s+e*Math.cos(t),y+e*Math.sin(t),q+.05],[s+e*.7*Math.cos(t+.09),y+e*.7*Math.sin(t+.09),q+.03]],f[i%f.length],K.cloth)}}
  fan(w/2-.55,2.06,1.55,1.15,23,[0xd8242f,0x18a37a,0xe8413a,0x2fbf9a],-.35,Math.PI+.35);fan(w/2-.55,1.9,1.95,.42,11,[0xd8242f,0x18a37a])
  // 鋼の太鼓
  const pan=(s,q,r)=>{lathe(s,q,.72,[[r,0],[r,.2],[r*.86,.17],[r*.5,.08],[0,.03]],0xc5cacf,18,K.metal);for(let i=0;i<7;i++){const t=i*TAU/7;ball(s+r*.62*Math.cos(t),.82,q+r*.62*Math.sin(t),.07,.03,.06,0xe6eaee,6,K.metal)}for(const t of [.5,2.6,4.7]){rod([s+r*Math.cos(t),.9,q+r*Math.sin(t)],[s+r*1.15*Math.cos(t),.03,q+r*1.15*Math.sin(t)],.016,0x26282c)}round(s,q,r+.02)}
  pan(1.35,4.4,.36);pan(1.35,5.35,.32);p.plant(.62,4.9,.8);p.plant(2.1,4.9,.7)
  g.R('m_cocoa',5.0,.98,2.6,{h:2.0});g.counter(1,5,7.7,.96,.4,0x3b3e42);p.bottles(w-.36,5.2,w-.36,7.5,.96,14,[0x6b3a1a,0xc98a2b,0x3a1a12,0x8a1f1f],.24)
  g.R('s_coast',1.6,1.05,2.3,{tv:true});for(let i=0;i<5;i++)rod([w-.18,.5+i*.02,1.3+i*.62],[w-.18,2.7,1.6+i*.62],.035,0x7a3a2a,K.walnut,5)
  g.L('s_forest',1.2,1.15,1.7,{tv:true});g.L('m_investtt',1.3,2.6,1.7);g.L('m_carnival',6.7,.9,1.5);g.L('s_city',4.3,1.15,1.5,{tv:true})
  // 奥の羽根飾りと控えの棚
  p.plinth(w/2+.4,l-1.0,.7,.6,.4);p.mannequin(w/2+.4,l-1.0,0xe0762a,0x7a2f86,{y:.4,solid:false});fan(w/2+.4,l-.8,1.75,.95,25,[0xe02f6b,0xf0902c,0x8f3fc0,0xf2c21a],-.6,Math.PI+.6)
  g.jog(0,9.0,l-.2,.5,0x8b8a84);g.shelf(0,8.2,8.9,1.0,.3);ball(.32,1.14,8.4,.13,.12,.13,0xd9d23a,8,K.cloth);ball(.32,1.12,8.7,.1,.1,.1,0xd8372f,8,K.cloth)
  for(const [s,q,c] of [[w-1.1,3.0,0xd8372f],[1.6,7.0,0x2f9a8f],[3.1,6.2,0xe8872b]]){lathe(s,q,3.5,[[0,0],[.16,.18],[.05,.4]],c,8,K.cloth);rod([s,3.9,q],[s,5,q],.004,0x26282c)}
  g.spots([.9,1.6],[w-.9,2.6],[w-.9,6.2],[1.4,4.8],[w/2,9.2])
 })

 room(13,'西',{wall:0xcdb58e,floor:0xd8c7a6,floorKind:K.plank},g=>{
  const {w,l}=g,rock=0xc9c6bf
  g.gate(()=>{
   const m=w/2,a=.97,h=2.62
   for(const [s0,s1] of [[.02,m-a],[m+a,w-.02]]){box((s0+s1)/2,.16,.03,s1-s0,.46,h-.03,rock,K.stone);block((s0+s1)/2,.16,s1-s0,.46)}
   for(const s of [m-a-.2,m+a+.2]){box(s,-.11,.03,.38,.1,h-.03,0xd5d2cb,K.stone);box(s,-.125,.03,.42,.13,.26,0xc2bfb7,K.stone)}
   g.head('h_ghana',h,{color:rock,t:.5,front:-.12,kind:K.stone});box(w/2,.1,h+1.12,w+.0,.62,.1,rock,K.stone)
   for(const [s0,s1] of [[.1,.74],[w-.74,w-.1]]){box((s0+s1)/2,-.085,1.52,s1-s0+.07,.03,(s1-s0)*.667+.07,0xfff3d6,K.lamp);print('flag_ghana',[s0,-.1],[s1,-.1],1.555,1.555+(s1-s0)*.667,{lit:true})}
   {const S=Array.from({length:10},(_,i)=>{const q=i%2?.17:.42,t=Math.PI/2+i*Math.PI/5;return [m+q*Math.cos(t),4.2+q*Math.sin(t)]});poly(S.map(([s,y])=>[s,y,-.02]),0x17181a);S.forEach((A,i)=>{const B=S[(i+1)%10];rod([...A,-.03],[...B,-.03],.035,0xd5d2cb,K.stone,5);poly([[...A,-.03],[...B,-.03],[...B,.14],[...A,.14]],rock,K.stone)});box(m,.06,3.84,.7,.24,.1,rock,K.stone)}
   for(const s of [.12,.8,m-a-.2,m+a+.2,w-.8,w-.12])for(let i=0;i<10;i++){const t=i*TAU/10,v=(i+1)*TAU/10;poly([[s+.045*Math.cos(t),2.48+.045*Math.sin(t),-.082],[s+.045*Math.cos(v),2.48+.045*Math.sin(v),-.082],[s+.032*Math.cos(v),2.48+.032*Math.sin(v),-.082],[s+.032*Math.cos(t),2.48+.032*Math.sin(t),-.082]],0x5c5a55)}
   g.B('m_country',.5,2.45,2.6)
  })
  // 草葺きの小屋と模様の帳場
  const s=w/2-.35,q=4.6
  for(const a of [-1,1])for(const b of [-1,1])for(let i=0;i<9;i++)cyl(s+a*.95,q+b*.72,.03+i*.27,.065,.065,.27,[0x241c18,0xefe6d2,0x8a2a22][i%3],8)
  for(let j=0;j<4;j++){const y=2.42+j*.2,e=1.38-j*.3,f=1.12-j*.25,e1=e-.36,f1=f-.3;for(const [A,B,C,D] of [[[-e,-f],[e,-f],[e1,-f1],[-e1,-f1]],[[e,-f],[e,f],[e1,f1],[e1,-f1]],[[e,f],[-e,f],[-e1,f1],[e1,f1]],[[-e,f],[-e,-f],[-e1,-f1],[-e1,f1]]])poly([[s+A[0],y-.1,q+A[1]],[s+B[0],y-.1,q+B[1]],[s+C[0],y+.24,q+C[1]],[s+D[0],y+.24,q+D[1]]],[0x8a6a45,0x9c7a50][j%2],K.cloth)}
  box(s,q-.78,2.2,1.5,.05,.42,0x4a3626);x.pic('m_empower',[s-.7,q-.81],[s+.7,q-.81],2.21)
  box(s,q,.03,1.7,1.2,.92,0xe9e0cd);block(s,q,1.7,1.25);for(const [a,b] of [[[s-.85,q-.61],[s+.85,q-.61]],[[s+.86,q-.6],[s+.86,q+.6]],[[s+.85,q+.61],[s-.85,q+.61]],[[s-.86,q+.6],[s-.86,q-.6]]])print('m_zigzag',a,b,.1,.9);box(s,q,.95,1.84,1.36,.05,0x4a3626,K.walnut)
  p.drum(s-.5,q-.2,.13,.3,0x7a3f22,0xe6d5b4,1.0);p.goods(s-.2,q-.35,s+.7,q-.35,1.0,6,[0x5b3a22,0xd9b04a,0x1f6a3c],.12,.14)
  g.R('m_ict',1.5,2.45,1.9);g.R('s_market',1.6,1.15,1.7,{tv:true});g.R('m_explore',6.9,2.45,1.9);g.R('s_city',4.7,1.15,1.6,{tv:true});g.B('s_city',.9,1.15,1.9,{tv:true});g.door(w-.85,0xd9c5a0)
  g.L('m_akwaaba',1.0,1.35,1.2);g.L('m_made',2.5,2.5,1.5);g.counter(0,2.3,4.0,.78,.4,0xe9e0cd);for(let i=0;i<5;i++)i%2?p.drum(.36,2.5+i*.32,.1,.28,0x8a4b2a,0xe6d5b4,.78):basket(.36,2.5+i*.32,.78,.13,.15,[0xc23a2f,0xd9b04a,0x1f6a3c][i%3])
  p.plinth(w-.6,3.8,.6,1.0,.55,0xe9e0cd);for(let i=0;i<4;i++)basket(w-.6,3.5+i*.2,.55,.14,.18,[0xc23a2f,0x1f6a3c,0xe0a02f,0x2b2723][i])
  // カカオの木
  rod([.8,.03,7.6],[.86,2.1,7.65],.06,0x6a4a30,K.cloth,7,.035);round(.8,7.6,.2);p.bush(.86,7.6,1.5,1.5,1.5,1.0,40,0x4f8f3a);for(let i=0;i<5;i++)ball(.86+.12*Math.cos(i*1.9),1.0+i*.16,7.62+.12*Math.sin(i*1.9),.055,.11,.055,[0xe0a02f,0xc2602a][i%2],7)
  p.table(w-.8,8.8,1.0,.55,.72,0xf1efe9);p.chair(w-1.0,8.1,3.0,0x24407a);g.L('s_savanna',5.2,1.15,1.5,{tv:true})
  g.spots([.8,1.6],[w-.8,2.4],[.8,3.2],[w-.8,7.6],[s,3.2])
 })

 room(14,'西',{wall:0xaab39f,floor:0xcaa97c,floorKind:K.plank},g=>{
  const {w,l}=g,grey=0x8f958f,oak=0xd8b98c
  g.gate(()=>{g.head('h_burundi',2.72,{color:grey});g.jamb(0,.2,grey,{top:2.72});g.jamb(1,.55,grey,{top:2.72});g.pic('s_fall',[.35,-.12],[2.25,-.12],1.62,{tv:true,off:.09});for(const s of [.7,1.9]){rod([s,2.69,-.1],[s,2.98,-.1],.02,0x24262a);box(s,-.1,2.94,.16,.1,.14,0x2f3236)}
   g.R('m_tanganyika',2.6,.03,3.6,{h:3.4})})
  // 白木の升棚。左と奥
  function cubby(o,r,f,W,H,cols,rows,tv){k.frame(o,r,f,()=>{
   box(W/2,.14,.4,W,.02,H-.4,0xc6a578);for(let i=0;i<=cols;i++)box(i*W/cols,0,.4,.035,.3,H-.4,oak);for(let j=0;j<=rows;j++)box(W/2,0,.4+j*(H-.4)/rows,W,.3,.035,oak);box(W/2,0,.03,W,.32,.37,oak);block(W/2,0,W,.32)
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const s=(i+.5)*W/cols,y=.44+j*(H-.4)/rows,n=i*7+j*3;if(tv&&s>tv[0]-.1&&s<tv[1]+.1&&y>tv[2]-.4&&y<tv[3])continue;if(n%4===0)carving(s,0,y,.34,x.wood[n%3]);else if(n%4===1)pot(s,0,y,.1,.24,[0x7a4028,0xb5633a,0x3a2a22][n%3]);else if(n%4===2)p.drum(s,0,.09,.26,0x8a4b2a,0xe6d5b4,y);else basket(s,0,y,.12,.2,0xcfae72)}
   if(tv)x.pic('s_drum',[tv[0],-.16],[tv[1],-.16],tv[2],{tv:true})})}
  const A=k.place(.32,.7),B=k.place(.32,1.7),ax=[B[0]-A[0],B[1]-A[1]],C=k.place(1.32,.7),ay=[A[0]-C[0],A[1]-C[1]]
  cubby(A,ax,ay,4.6,2.7,8,5,[1.7,2.9,1.3,2.1])
  const D=k.place(.5,l-.34),E=k.place(1.5,l-.34),bx=[E[0]-D[0],E[1]-D[1]],G=k.place(.5,l-1.34),by=[D[0]-G[0],D[1]-G[1]]
  cubby(D,bx,by,3.6,3.0,6,6,[1.2,2.5,1.4,2.2])
  g.R('m_provinces',1.2,.9,1.1);g.R('s_drum',6.6,1.1,1.5,{h:.95,frame:0x2a2c30});g.R('m_coffee',8.3,.9,1.5,{h:1.4,crop:[0,0,.5,1]})
  // 太鼓の並び
  for(const [s,q,r,h] of [[w-.7,7.4,.26,.85],[w-.75,8.15,.3,.95],[w-1.4,7.8,.24,.75],[w-.8,9.0,.26,.85]]){p.drum(s,q,r,h);round(s,q,r)}
  p.cafe(1.6,3.2,0xf0ede6,.74,.42);p.chair(1.2,3.9,3.0,oak);p.chair(2.2,3.6,-2.4,oak);p.cafe(2.5,6.4,0xf0ede6,.74,.42);p.chair(2.0,7.0,2.6,oak)
  cyl(w-1.1,1.6,.03,.48,.48,.98,0xb9a58a,20,K.cloth);cyl(w-1.1,1.6,1.01,.52,.52,.04,0xf1ede4,20);round(w-1.1,1.6,.52);p.goods(w-1.35,1.6,w-.85,1.6,1.05,4,[0x5b3a22,0xd6304a,0xe9e2cf],.1,.18);p.plant(w-.55,2.3,.9)
  g.spots([1.0,2],[1.0,4.4],[w-1,3.4],[w-1,5.4],[w/2,8.8])
 })

 room(15,'西',{wall:0x9cc8df,floor:0xd8c8ab,floorKind:K.floor},g=>{
  const {w,l}=g
  g.gate(()=>{
   g.jamb(0,.2,0x3a3d41,{top:3.7});p.hedge(.02,-.1,.24,-.1,.03,3.6,20);g.jamb(1,.12,0x3a3d41,{top:3.7})
   g.L('m_faces',.35,.03,6.1,{h:3.5});g.B('m_pitons',.2,1.02,w-.4,{h:2.2})
   for(let i=0;i<2;i++)g.R('m_swell',.3+i*5.2,.03,5.2,{h:1.05,s:.42});g.jog(1,.3,l-.2,.26,0x1f6fa8,1.1);g.B('m_swell',.2,.03,w-.4,{h:1.0,off:.03})
  })
  for(const [q0,q1,y] of [[1.3,3.0,1.5],[1.3,3.0,1.95],[7.0,8.8,1.5],[7.0,8.8,1.95]]){g.shelf(1,q0,q1,y,.24,0xd8b98c,false);p.bottles(w-.3,q0+.15,w-.3,q1-.15,y+.04,7,[0xc98a2b,0x6b3a1a,0x9b2f1a,0xe0c27a],.29)}
  g.R('s_boat',3.6,1.4,1.5,{tv:true});g.R('s_coast',5.4,1.4,1.4,{tv:true});for(let i=0;i<4;i++)basket(w-.3,3.4+i*1.0,1.1,.15,.14,[0xb07a3a,0xd9b04a,0x7a3f22][i%3])
  g.L('s_coast',2.6,1.2,1.5,{tv:true});for(const y of [.95,1.4,1.85,2.3])g.shelf(0,6.8,9.6,y,.3,0xc79f6b,y<1);for(const y of [.99,1.44,1.89,2.34])for(let i=0;i<8;i++)i%3?p.bottle(.3,7+i*.34,y,[0xc23a2f,0xe0a02f,0x3f7d45][i%3],.2):basket(.3,7+i*.34,y,.12,.13,0xb07a3a)
  for(const [q,c] of [[1.2,[.3,0,1,1]],[2.0,[0,0,.45,1]]])easel('m_pitons',.85,q,-1.2,.56,{crop:c,k:.8})
  // 木の枠に人影を納めた彫刻
  inner(w/2-.1,6.9,.5,()=>{const c=0x3f2a20;box(0,0,.03,.95,.4,.08,c,K.metal);for(const [A,B] of [[[-.34,.1,0],[-.46,1.75,0]],[[-.46,1.75,0],[.28,1.95,0]],[[.28,1.95,0],[.38,.1,0]],[[-.3,.5,0],[.05,1.05,0]],[[.05,1.05,0],[-.12,1.5,0]],[[.05,1.05,0],[.3,.6,0]]])rod(A,B,.07,c,K.metal,6);ball(-.12,1.62,0,.1,.13,.09,c,8,K.metal)});block(w/2-.1,6.9,.95,.5)
  p.plinth(w/2-.1,3.6,.75,1.6,.92,0xcba473,K.walnut);pot(w/2-.1,3.3,.92,.24,.32,0xb06a45);bowl(w/2-.1,3.95,.92,.17,0x9a5636);x.pic('m_pitons',[w/2-.4,2.79],[w/2+.2,2.79],.4,{h:.28});p.cafe(w/2+.55,2.2,0xd8b98c,.74,.36);p.cafe(1.4,4.6,0xf1efe9,1.02,.3)
  g.spots([.8,1.4],[.8,3.8],[w-.8,1.8],[w-.8,4.4],[w-.8,7.8],[w/2,9])
 })

 room(16,'西',{wall:0xefede7,floor:0xd9d6cf,floorKind:K.tile},g=>{
  const {w,l}=g,plaster=0xeff2f6
  g.gate(()=>{
   // 三連の多葉アーチ。柱頭と柱脚を持つ四角い付柱
   const arch=(cx,a,spring,top)=>{const f=u=>{const n=5,t=Math.acos(Math.max(-1,Math.min(1,u))),j=t/Math.PI*n,b=j-Math.floor(j);return spring+a*1.12*Math.sin(t)*(.94+.1*Math.sin(Math.PI*b))};for(let i=0;i<26;i++){const u=-1+i/13,v=-1+(i+1)/13,y0=f(u),y1=f(v),s0=cx+a*u,s1=cx+a*v,c=.16;for(const q of [.02,.24])poly([[s0,y0,q],[s1,y1,q],[s1,Math.min(top,y1+c),q],[s0,Math.min(top,y0+c),q]],plaster);poly([[s0,y0,.02],[s1,y1,.02],[s1,y1,.24],[s0,y0,.24]],plaster);poly([[s0,Math.min(top,y0+c),.02],[s1,Math.min(top,y1+c),.02],[s1,Math.min(top,y1+c),.24],[s0,Math.min(top,y0+c),.24]],plaster)}}
   for(const s of [.16,.92,2.52,3.28]){box(s,.13,.03,.19,.24,2.3,plaster);for(const [y,e,h] of [[.03,.28,.16],[.24,.24,.06],[2.2,.25,.06],[2.3,.3,.1]])box(s,.13,y,e,e+.04,h,plaster);for(const e of [-.066,-.022,.022,.066])box(s+e,.004,.34,.016,.012,1.82,0xcfd5dc);block(s,.13,.26,.28)}
   arch(.54,.3,2.4,3.4);arch(1.72,.72,2.4,3.6);arch(2.9,.3,2.4,3.4)
   box(1.72,1.05,.03,3.3,.16,3.75,0xb39071);block(1.72,1.05,3.3,.16);g.pic('m_engraved',[.12,.96],[3.32,.96],.35,{h:3.3})
  })
  // 段に並ぶ真鍮器
  for(const [q,h] of [[.72,.2],[.48,.1]])box(1.72,q,.03,1.5,.26,h,0xe9e4d8);block(1.72,.6,1.5,.5)
  const brass=0xc99a3a;for(let i=0;i<9;i++){const s=1.08+i*.16,q=i%2?.72:.48,y=i%2?.23:.13;i%3===0?lathe(s,q,y,[[.05,0],[.09,.07],[.03,.17],[.045,.24],[.015,.3],[0,.36]],brass,9,K.metal):lathe(s,q,y,[[.03,0],[.07,.1],[.03,.17],[.05,.2],[0,.24]],brass,9,K.metal)}lathe(1.72,.72,.23,[[.09,0],[.03,.12],[.05,.3],[.02,.5],[.04,.62],[0,.86]],0x9a7a34,9,K.metal);cyl(1.72,.42,.14,.33,.37,.045,brass,22,K.metal);for(let i=0;i<5;i++)lathe(1.72+.2*Math.cos(i*1.257),.42+.2*Math.sin(i*1.257),.18,[[.045,0],[.05,.05],[.02,.09],[.035,.13],[0,.17]],i%2?0xd9b45a:brass,9,K.metal)
  for(const [s,c] of [[.5,0x5a3a28],[2.9,0x4a2c20]]){box(s,.62,.03,.34,.34,.72,c,K.cloth);block(s,.62,.36,.36);basket(s,.62,.75,.17,.24,0xe0d2b4)}basket(.52,.3,.03,.18,.18,0x9c3a2c);basket(2.95,.3,.03,.18,.18,0xc9a66b)
  // 奥の映像の壁龕。周りを光で縁取る
  g.fin(1,1.05,.02);const m=w/2-.6
  box(m,l-.2,.6,2.3,.06,2.5,0xfffaf0,K.lamp);box(m,l-.26,.68,2.14,.1,2.34,plaster);g.pic('s_city',[m-.82,l-.33],[m+.82,l-.33],1.35,{tv:true});g.pic('m_stained',[m-.82,l-.32],[m+.82,l-.32],.8,{h:.36,crop:[0,0,1,.3]});for(const a of [-1,1]){cyl(m+a*1.25,l-.45,.03,.1,.1,.5,0xf3e6bf,8,K.lamp);round(m+a*1.25,l-.45,.12)}
  // 左: 桃色の木と写真の格子
  g.L('m_shurfa',6.4,.62,1.9);g.L('m_tanab',4.5,2.45,1.5);for(let i=0;i<4;i++)g.L('s_city',4.55,.62+i*.46,1.3,{h:.4,crop:[0,.2,1,.75]})
  const tree=(q)=>{const c=0x6a3a35,o=[.18,.1,q];let P=[[.18,.05,q]];for(const [y,d] of [[.7,.05],[1.3,-.06],[1.9,.03]]){const a=P.at(-1),b=[.18,y,q+d];rod(a,b,.05-.012*P.length,c,K.cloth,5);P.push(b)}for(let i=0;i<9;i++){const y=1.0+i*.17,s=i%2?1:-1;rod([.18,y,q],[.2,y+.32,q+s*(.22+.02*i)],.014,c,K.cloth,4,.005);for(let j=0;j<3;j++)ball(.21,y+.18+j*.08,q+s*(.12+j*.07),.012,.032,.032,0xe7a9b8,5,K.cloth)}};tree(6.15);tree(8.65)
  g.L('m_shurfa',9.0,.62,1.4,{h:1.9})
  // 右: 色ガラスの二連アーチと白い彫り窓
  const R=(q0,q1)=>{const len=q1-q0;g.R('m_stained',q0,.03,len,{h:3.4,s:.2});g.jog(1,q0,q1,.045,0x3d2618,3.44);for(const c of [q0+len*.27,q0+len*.73]){const a=len*.19;for(let i=0;i<12;i++){const t=i*Math.PI/12,v=(i+1)*Math.PI/12,at=t=>[w-.24,1.5+a*1.35*Math.sin(t),c-a*Math.cos(t)];const A=at(t),B=at(v);poly([[A[0],.03,A[2]],[B[0],.03,B[2]],B,A],plaster)}g.R('m_carved',c-a*.85,.45,a*1.7,{h:1.25,s:.25})}};R(2.0,5.0);g.R('m_medallion',2.6,1.78,.9,{s:.26,h:.22});g.R('m_tanab',3.9,1.78,.9,{s:.26,h:.22})
  g.R('m_carved',5.6,.7,1.7,{h:1.9});g.R('m_carved',7.8,.7,1.7,{h:1.9})
  for(const [s,q,c] of [[w/2-.4,6.2,0x9c1f2c],[w/2+.4,6.9,0x4a2f6a],[w/2-.2,7.8,0x9c1f2c]])p.stool(s,q,c,.36,.24)
  g.spots([1.7,.5],[.8,5.4],[w-.8,3.4],[w-.8,7],[m,8.8])
 })
}
