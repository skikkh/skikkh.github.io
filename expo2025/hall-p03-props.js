// P03 各区画で繰り返し使う什器。寸法は写真の人の背丈と案内図の区画幅からの近似。
import {K} from './hall-p03-kit.js'

export const white=0xe9e8e4,paper=0xf1f0ec,dark=0x34373b,steel=0x9aa0a5,oak=0xc79f6b,walnut=0x5a4030,black=0x1a1b1e
export function props(k){
 const {box,cyl,lathe,ball,rod,poly,block,round,vitrine,print,mobile}=k,TAU=Math.PI*2
 const y0=.03
 const plinth=(s,q,w,l,h,c=white,kind=K.paint,yaw=0)=>{box(s,q,y0,w,l,h-y0,c,kind,yaw);block(s,q,w,l,yaw)}
 // 白い台に透明の箱を載せた展示ケース
 function showcase(s,q,w,l,h,g,items,c=white){plinth(s,q,w,l,h,c);vitrine(s,q,h,w-.03,l-.03,g);items?.(h)}
 function table(s,q,w,l,h,c,leg=0x3a3632){
  box(s,q,h-.05,w,l,.05,c);block(s,q,w,l)
  for(const a of [-1,1])for(const b of [-1,1])box(s+a*(w/2-.05),q+b*(l/2-.05),y0,.045,.045,h-.05-y0,leg)
 }
 // 織物を掛けた卓。側面に垂れを付ける
 function draped(s,q,w,l,h,slot){
  box(s,q,y0,w,l,h-y0,0x5a1f2c,K.cloth);block(s,q,w,l)
  k.sheet(slot,[[s-w/2,h+.006,q-l/2],[s+w/2,h+.006,q-l/2],[s+w/2,h+.006,q+l/2],[s-w/2,h+.006,q+l/2]],[[0,0],[0,1],[1,1],[1,0]])
  for(const a of [-1,1])k.sheet(slot,[[s+a*(w/2+.006),h-.34,q-l/2],[s+a*(w/2+.006),h-.34,q+l/2],[s+a*(w/2+.006),h,q+l/2],[s+a*(w/2+.006),h,q-l/2]],[[0,1],[1,1],[1,.3],[0,.3]])
 }
 const bottle=(s,q,y,c,h=.27,cap=0x2a2422)=>{lathe(s,q,y,[[.034,0],[.036,h*.58],[.013,h*.75],[.012,h]],c,6,K.metal);box(s,q,y+h*.94,.028,.028,h*.09,cap)}
 function bottles(s0,q0,s1,q1,y,n,colors,h=.27){for(let i=0;i<n;i++){const t=(i+.5)/n;bottle(s0+(s1-s0)*t,q0+(q1-q0)*t,y,colors[i%colors.length],h*(.86+.2*((i*7)%5)/5))}}
 function goods(s0,q0,s1,q1,y,n,colors,w=.12,h=.16){const yaw=Math.atan2(q1-q0,s1-s0);for(let i=0;i<n;i++){const t=(i+.5)/n;pack(s0+(s1-s0)*t,q0+(q1-q0)*t,y,w*(.8+.3*((i*5)%3)/3),w*.62,h*(.75+.4*((i*3)%4)/4),colors[i%colors.length],i,yaw)}}
 // 商品の小箱。両面に別色の帯と丸い印を付ける。読めない商品名は書かない
 function pack(s,q,y,w,l,h,c,i=0,yaw=0){
  box(s,q,y,w,l,h,c,K.paint,yaw)
  const a=Math.cos(yaw),b=Math.sin(yaw),at=(e,o,v)=>[s+a*e-b*o,y+v,q+b*e+a*o],band=i%3===1?0x3a2a22:0xf1ece0,mark=i%3===1?0xe9c26a:0x8a2f2a
  for(const e of [-1,1]){const o=e*(l/2+.0015),r=Math.min(w,h)*.16;poly([at(-w/2,o,h*.3),at(w/2,o,h*.3),at(w/2,o,h*.72),at(-w/2,o,h*.72)],band);poly(Array.from({length:mobile?5:8},(_,j)=>at(r*Math.cos(j*TAU/8),o+e*.0015,h*.51+r*Math.sin(j*TAU/8))).slice(0,mobile?5:8),mark)}
 }
 // 葉を4枚ずつ弧にした鉢植え
 function plant(s,q,h,{pot=0xe6e4df,r=.17,y=y0,c=0x3b7a35,n=13,solid=true}={}){
  cyl(s,q,y,r*.74,r,.3,pot,8);if(solid)round(s,q,r+.05)
  const top=y+.3
  for(let i=0;i<n;i++){
   const a=i*2.4,l=h*(.45+.35*((i*5)%7)/7),x=Math.cos(a),z=Math.sin(a),w=.035+.03*h
   const pt=t=>[s+x*l*t*.95,top+h*(.62+.38*((i*3)%5)/5)*Math.sin(t*1.9)*.98,q+z*l*t*.95]
   let p=pt(0)
   for(let j=1;j<4;j++){const e=pt(j/3),m=w*(j===1?1:j===2?.8:0),m0=w*(j===1?.25:j===2?1:.8);poly([[p[0]-z*m0,p[1],p[2]+x*m0],[p[0]+z*m0,p[1],p[2]-x*m0],[e[0]+z*m,e[1],e[2]-x*m],[e[0]-z*m,e[1],e[2]+x*m]],c,K.leaf);p=e}
  }
 }
 // 低木。葉の面をずらして重ねる
 function bush(s,q,y,w,l,h,n=26,c=0x3f7d35,flowers){
  if(mobile)n=n>>1
  for(let i=0;i<n;i++){
   const a=i*2.399,t=Math.sqrt((i+.5)/n),x=s+Math.cos(a)*w/2*t,z=q+Math.sin(a)*l/2*t,v=y+h*(.3+.7*((i*7)%11)/11)*(1.1-.5*t),b=a+1.1,r=.09+.05*((i*3)%4)
   poly([[x,v-.06,z],[x+Math.cos(b)*r,v+.05,z+Math.sin(b)*r],[x+Math.cos(a)*r*1.9,v+.1,z+Math.sin(a)*r*1.9],[x+Math.cos(b-2)*r,v+.05,z+Math.sin(b-2)*r]],c,K.leaf)
   if(flowers&&i%5===0)ball(x,v+.12,z,.045,.04,.045,flowers[(i/5|0)%flowers.length],6)
  }
 }
 // 壁面緑化。厚みのある面から葉を出す
 function hedge(s0,q0,s1,q1,y,h,n=30,flowers){
  const L=Math.hypot(s1-s0,q1-q0),yaw=Math.atan2(q1-q0,s1-s0)
  box((s0+s1)/2,(q0+q1)/2,y,L,.08,h,0x2e6430,K.leaf,yaw)
  const nx=Math.sin(yaw),nz=-Math.cos(yaw);if(mobile)n=n>>1
  for(let i=0;i<n;i++){
   const t=((i*.618)%1),v=y+h*((i*.377+.1)%1),x=s0+(s1-s0)*t+nx*.045,z=q0+(q1-q0)*t+nz*.045,g=.11
   for(const e of [1,-1])poly([[x,v,z],[x+Math.cos(yaw)*g*.6+e*nx*.02,v+.05,z+Math.sin(yaw)*g*.6+nz*.09],[x+nx*.12,v-.09,z+nz*.12]],i%3?0x3f8a3a:0x64a043,K.leaf)
   if(flowers&&i%4===0)ball(x+nx*.05,v,z+nz*.05,.04,.04,.03,flowers[i%flowers.length],6)
  }
 }
 // 衣装を着せた人台。体の向きは yaw
 function mannequin(s,q,top,low,{y=y0,skin=0xe8e6e1,yaw=0,skirt=false,solid=true}={}){
  k.inner(s,q,yaw,()=>{
   cyl(0,0,y,.17,.17,.02,steel,10)
   if(skirt)lathe(0,0,y+.16,[[.25,0],[.17,.5],[.12,.76]],low,10,K.cloth)
   else for(const a of [-1,1])lathe(a*.085,0,y+.04,[[.05,0],[.06,.42],[.09,.82]],low,7,K.cloth)
   lathe(0,0,y+.86,[[.13,0],[.115,.14],[.16,.38],[.17,.5],[.055,.6]],top,10,K.cloth)
   for(const a of [-1,1]){rod([a*.18,y+1.33,0],[a*.25,y+1.02,.02],.045,top,K.cloth,5,.038);rod([a*.25,y+1.02,.02],[a*.24,y+.76,.07],.034,skin,K.paint,5,.022)}
   rod([0,y+1.42,0],[0,y+1.54,0],.045,skin,K.paint,6);ball(0,y+1.65,0,.078,.115,.095,skin,8)
  })
  if(solid)round(s,q,.24)
 }
 function drum(s,q,r,h,c=0x8a4b2a,skin=0xe6d5b4,y=y0){lathe(s,q,y,[[r*.72,0],[r*.6,h*.35],[r,h*.96],[r*1.03,h]],c,10,K.cloth);poly(Array.from({length:10},(_,i)=>[s+r*Math.cos(i*TAU/10),y+h+.004,q+r*Math.sin(i*TAU/10)]),skin)}
 const stool=(s,q,c,h=.44,r=.17)=>{cyl(s,q,y0,r*.86,r,h-y0,c,10,K.cloth);round(s,q,r)}
 function cafe(s,q,c=paper,h=.72,r=.32){cyl(s,q,h-.03,r,r,.03,c,14);rod([s,y0,q],[s,h-.03,q],.026,steel);cyl(s,q,y0,r*.62,r*.6,.02,steel,12);round(s,q,r*.8)}
 function chair(s,q,yaw,c=0x26282c){k.inner(s,q,yaw,()=>{box(0,0,.44,.42,.42,.035,c);box(0,.2,.5,.4,.03,.36,c);for(const a of [-1,1])for(const b of [-1,1])rod([a*.18,y0,b*.18],[a*.17,.44,b*.17],.012,steel)});round(s,q,.24)}
 // 壁に掛けた円い籠や盆。面は a→b の壁の手前
 function plate(s,q,y,r,colors,dir){
  const [x,z]=dir,p=(e,t,o)=>[s+x*o-z*e*Math.cos(t),y+e*Math.sin(t),q+z*o+x*e*Math.cos(t)]
  colors.forEach((c,j)=>{const e=r*(1-j/colors.length);poly(Array.from({length:12},(_,i)=>p(e,i*TAU/12,.02+j*.005)),c,K.cloth)})
 }
 function mask(s,q,y,h,c,dir){const [x,z]=dir;ball(s+x*.05,y,q+z*.05,.03+.09*h+Math.abs(z)*.04,h/2,.03+.09*h+Math.abs(x)*.04,c,8,K.metal);box(s+x*.13,q+z*.13,y-h*.08,.03,.03,h*.24,c)}
 // 注意書きの置き札
 function notice(s,q,y,yaw=0,w=.21){k.inner(s,q,yaw,()=>{box(0,.012,y,w,.012,w*.67,0xe2e4e6);print('n_touch',[-w/2,0],[w/2,0],y+.003,y+w*.67,{off:.003})})}
 function standSign(s,q,yaw,slot='n_touch'){k.inner(s,q,yaw,()=>{cyl(0,0,y0,.14,.14,.015,black,10);rod([0,y0,0],[0,1.02,0],.011,black);box(0,.01,1.0,.32,.018,.22,black);print(slot,[-.15,0],[.15,0],1.01,1.21,{off:.004})});round(s,q,.15)}
 // 額。中の図は版面の一部
 function framed(slot,a,b,y1,y2,{f=0x2b2320,crop,off=.03}={}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/L,z=-(b[0]-a[0])/L,m=.035
  box((a[0]+b[0])/2+x*off*.5,(a[1]+b[1])/2+z*off*.5,y1-m,L+2*m,off,y2-y1+2*m,f,K.paint,Math.atan2(b[1]-a[1],b[0]-a[0]))
  print(slot,a,b,y1,y2,{off:off+.004,crop})
 }
 function spot(s,q,y=4.35){rod([s,y+.12,q],[s,y+.34,q],.012,black,K.metal);k.cyl(s,q,y-.08,.045,.045,.2,black,7,K.metal);poly(Array.from({length:7},(_,i)=>[s+.04*Math.cos(i*TAU/7),y-.083,q+.04*Math.sin(i*TAU/7)]),0xfff3dc,K.lamp)}
 function rope(points){
  points.forEach(([s,q],i)=>{cyl(s,q,y0,.15,.15,.02,steel,10,K.metal);rod([s,y0,q],[s,.94,q],.02,steel);round(s,q,.12)
   if(i){const [a,b]=points[i-1];for(let j=0;j<5;j++){const t=j/5,v=(j+1)/5,g=t=>.88-.16*Math.sin(Math.PI*t);rod([a+(s-a)*t,g(t),b+(q-b)*t],[a+(s-a)*v,g(v),b+(q-b)*v],.014,0x7d1f28,K.cloth)}k.solids.push({a:k.place(a,b),b:k.place(s,q),h:.04})}})
 }
 return {pack,plinth,showcase,table,draped,bottle,bottles,goods,plant,bush,hedge,mannequin,drum,stool,cafe,chair,plate,mask,notice,standSign,framed,spot,rope,y0}
}
