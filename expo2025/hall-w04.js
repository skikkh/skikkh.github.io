// W04 飯田グループ×大阪公立大学共同出展館　館内。
// 根拠: 出展者公式の平面図と展示内容、清水建設の竣工写真、大光電機の照明設計と2560px写真、
// 2025年5月22日・9月の来場写真。推定箇所は 調査/返却/親への報告.md に分けて記す。
import * as T from './lib/three.module.min.js'
import {builder,materials,press,K} from './hall-w04-kit.js'
import {city,groves} from './hall-w04-city.js'
import {prints,films} from './hall-w04-prints.js'
import {world,plan,access,O,F,UP,RISE,door,atDoor,outer,spine,porch,brink,upper,upperBack,steps,columns,belt,elevator,prologue,house,inHouse,rooms,fittings,stands,seats,cases,lab,back,inner1,low,flight} from './hall-w04-plan.js'
const tau=Math.PI*2,white=0xe9e2d5,black=0x17181b,steel=0xb5b0a6,green=0x475a41,red=0xa3202c,cream=0xd9cfbd
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const oval=(a,b,n=96)=>Array.from({length:n},(_,i)=>[a*Math.cos(i/n*tau),b*Math.sin(i/n*tau)])

function shell(b,g){
  const face=(p,q,l,h,col,k=0,a=0)=>b.quad([p[0],l,p[1]],[q[0],l,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],col,k,a)
  b.poly(outer,0,green,K.carpet)
  b.poly(porch,.004,0x40648c,K.tile)
  // 外周。1階は白い壁、上は黒い膜と鉄骨。画面の壁だけ高い。
  outer.forEach((p,i)=>{
    const q=outer[(i+1)%outer.length]
    if(i===outer.length-1)return
    const top=i===4?6.6:i<4?4.5:i<9?3.7:i<14?3.9:4.6
    face(p,q,0,top,white,K.wall,i===4?6.2:i<9?3.4:3.55);face(p,q,top,8.05,black,K.black)
    const n=[-(q[1]-p[1]),q[0]-p[0]],l=Math.hypot(...n),o=v=>[v[0]+n[0]/l*.014,v[1]+n[1]/l*.014];face(o(p),o(q),0,.07,0x8c8a84)
  })
  b.poly(outer,8.05,black,K.black)
  // 天井の下弦材と配管
  // 棒は館の外周の内側で止める。外へ延ばすと外皮を突き抜ける。
  for(let i=-5;i<6;i++){
    const p=[i*4.6-3,-13],q=[i*4.6+3,13],hit=[]
    outer.forEach((s,j)=>{const e=outer[(j+1)%outer.length],u=q[0]-p[0],v=q[1]-p[1],x=e[0]-s[0],y=e[1]-s[1],d=u*y-v*x,t=((s[0]-p[0])*y-(s[1]-p[1])*x)/d,k=((s[0]-p[0])*v-(s[1]-p[1])*u)/d;if(k>=0&&k<=1)hit.push(t)})
    const l=Math.max(0,Math.min(...hit)+.012),r=Math.min(1,Math.max(...hit)-.012),a=lerp(p,q,l),c=lerp(p,q,r)
    if(r>l)b.rod([a[0],7.9,a[1]],[c[0],7.9,c[1]],.075,0x1d1e22,K.black,0,6)
  }
  // 風除けの赤い前室。天井は低い布張り。文様は写しきれないため無地に留める。
  b.poly(porch,3.0,red,K.cloth)
  inner1.forEach((s,i)=>{
    const p=s.slice(0,2),q=s.slice(2)
    if(i<3){b.wall(p,q,0,3.0,.1,red,K.cloth);return}
    if(i===13){b.wall(p,q,0,3.7,.14,white,K.wall,3.3);return}
    if(i===19||i===21){b.wall(p,q,0,5.1,.12,white,K.wall,4.9);return}
    const wallside=i>=3&&i<13
    // 前室の壁の上は天井まで続き、外皮の裏を見せない。
    if(wallside)b.wall(p,q,3.7,8.05,.1,i<6?black:0xb9b3a6,i<6?K.black:K.wall,0)
    if(wallside)b.wall(p,q,0,3.7,.12,red,K.cloth)
    else if(i>=20)b.wall(p,q,0,3.7,.14,white,K.wall,3.3)
  })
  face(atDoor(0,.1),atDoor(0,door.back),0,3,red,K.cloth);face(atDoor(door.len,.1),atDoor(door.len,door.back),0,3,red,K.cloth)
  // 出入口の枠と開いたガラス戸
  for(const [p,q] of [[[-17.85,-10.55],[-16.75,-9.45]],[[-5.4,-13.55],[-5.4,-15.25]]]){
    for(const e of [p,q])b.box(...e,0,2.42,.09,.16,0x3b2024,0,0,.78)
    b.wall(p,q,2.36,3.7,.13,red,K.cloth);b.wall(p,q,3.7,8.05,.1,p[0]<-10?black:0xb9b3a6,p[0]<-10?K.black:K.wall,0)
    const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l,d[0]/l],s=p[0]<-10?-1:1
    for(const e of [p,q]){const r=[e[0]+n[0]*s*.72,e[1]+n[1]*s*.72];g.quad([e[0],.05,e[1]],[r[0],.05,r[1]],[r[0],2.3,r[1]],[e[0],2.3,e[1]],0xb7cbc6,0,.13);b.rod([lerp(e,r,.85)[0],.75,lerp(e,r,.85)[1]],[lerp(e,r,.85)[0],1.55,lerp(e,r,.85)[1]],.014,steel,K.chrome)}
  }
  // 前室の足元灯
  for(let i=0;i<6;i++){const [x,y]=atDoor(1.1+i*1.96,door.back+.5);b.cyl(x,y,2.965,2.985,.055,.055,0xffd9b8,K.glow,1,10)}
  // 弧状の大壁。階段の上へ続き、天井近くまで立つ。
  for(let i=1;i<spine.length;i++){b.wall(spine[i-1],spine[i],0,7.75,.22,white,K.wall,7.1)}
  // 物販への開口の枠
  b.box(-1.97,-12.95,0,2.1,.07,.2,0xd8d2c6)
  // 昇降機。1階・2階を貫く赤い面。
  {const {x,y}=elevator,c=(y[0]+y[1])/2;b.box((x[0]+x[1])/2,c,0,8.1,x[1]-x[0]-.02,y[1]-y[0],white,K.wall,3.3)
    for(const [l,h] of [[0,3.7],[UP,UP+2.9]]){b.box(x[1]+.02,c-.0,l,h,.05,1.24,0xb01721);b.box(x[1]+.055,c,l+.02,l+2.12,.03,.96,0x8e1019,K.chrome);b.box(x[1]+.073,c,l+.02,l+2.12,.004,.012,0x35070b);b.box(x[1]+.06,c+.56,l+1.0,l+1.22,.03,.09,0xc9c6c0,K.chrome)}
    // 昇降機の右の片開き戸と赤い見出しの掲示。文字は写真で読めない。
    b.box(x[1]+.075,-4.62,.02,2.06,.03,.82,0xe4ddd0);for(const o of [-.43,.43])b.box(x[1]+.08,-4.62+o,0,2.1,.035,.03,0xa9a297);b.box(x[1]+.08,-4.62,2.07,2.1,.035,.88,0xa9a297);b.box(x[1]+.1,-4.94,.96,1.06,.04,.03,0x55524c)
    b.box(x[1]+.08,-5.62,.62,2.02,.02,.62,0xefece4,0,.05);b.box(x[1]+.092,-5.62,1.92,2.02,.006,.62,0xb3212b,0,.05);b.box(x[1]+.092,-5.62,1.38,1.42,.006,.56,0xb3212b,0,.05);b.box(x[1]+.092,-5.62,1.5,1.86,.006,.3,0x5d4236);b.box(x[1]+.092,-5.62,.7,1.02,.006,.28,0x33413b)}
}
function stairs(b,g){
  const n=steps.length
  for(let i=0;i<n;i++){
    const [l,r]=steps[i],h=(i+1)*RISE,e=steps[i+1]||steps[i].map((q,k)=>lerp(steps[i-1][k],q,1.12)),p=(q,z)=>[q[0],z,q[1]]
    b.quad(p(l,h-RISE),p(r,h-RISE),p(r,h),p(l,h),0x2c4030,K.carpet)
    b.quad(p(l,h),p(r,h),p(e[1],h),p(e[0],h),0x425d44,K.carpet)
    const f=t=>[lerp(l,e[0],t),lerp(r,e[1],t)],t=.045/Math.hypot(e[0][0]-l[0],e[0][1]-l[1]),[u,v]=f(t)
    b.quad(p(l,h+.004),p(r,h+.004),p(v,h+.004),p(u,h+.004),0x9aa394,0,.18)
    // 階段下は白い壁で塞ぐ。右側は踊り場まで。
    b.quad(p(l,0),p(e[0],0),p(e[0],h),p(l,h),white,K.wall,0);if(i<flight)b.quad(p(r,0),p(e[1],0),p(e[1],h),p(r,h),white,K.wall,0)
    for(const k of i<flight?[0,1]:[0]){
      const a=k?r:l,c=k?e[1]:e[0],m=Math.hypot(c[0]-a[0],c[1]-a[1]),parts=Math.max(1,Math.round(m/.42))
      for(let j=0;j<parts;j++){const s=lerp(a,c,j/parts+.012),w=lerp(a,c,(j+1)/parts-.012),z=h+(j?0:0);g.quad([s[0],z-.10,s[1]],[w[0],z-.10,w[1]],[w[0],z+1.0,w[1]],[s[0],z+1.0,s[1]],0x9fc7ba,0,.20);b.box(...s,z-.13,z+.72,.034,.034,steel,K.chrome)}
      b.box(...lerp(a,c,.5),h-.16,h+.004,m,.05,0xf1ece1,0,.0,Math.atan2(c[1]-a[1],c[0]-a[0]))
    }
  }
  // 手すり。左は通し、右は下段と、壁付き。
  const rail=(k,from,to,off,wall)=>{for(let i=from+1;i<=to;i++){const o=q=>{const a=steps[q][k],c=steps[q][1-k],m=Math.hypot(c[0]-a[0],c[1]-a[1]);return [a[0]+(c[0]-a[0])/m*off,(q+1)*RISE+.82,a[1]+(c[1]-a[1])/m*off]};const p=o(i-1),q=o(i);if(i===low)q[1]=p[1];b.rod(p,q,.021,0xd8d2c5,K.chrome,0,8);if(wall&&i%3===0)b.rod(q,[q[0],q[1]-.05,q[2]-.08],.009,steel,K.chrome,0,5)}}
  rail(0,0,n-1,.11);rail(1,0,flight,.11);rail(1,flight,n-1,.09,true)
  for(let i=low;i<n;i++)for(const t of i%2?[.5]:[]){const [x,y]=lerp(steps[i][1],steps[i-1][1],t);b.box(x,y+.02,(i+1)*RISE+.24,(i+1)*RISE+.32,.09,.03,0xffeccb,K.glow,1.4)}
  for(let i=13;i<16;i+=2)b.box(...lerp(steps[i][1],steps[i][0],-.004),(i+1)*RISE+.3,(i+1)*RISE+.38,.09,.03,0xffeccb,K.glow,1.4)
  // 踏み口の点状の突起と、階段下の両開き戸
  for(let i=0;i<20;i++)for(let j=0;j<5;j++){const p=lerp([.70,-10.0],[.44,-12.0],i/19);b.box(p[0]-.02+j*.06,p[1],0,.006,.02,.02,0xbfc4b6,0,.1,.11,31)}
  {const a=-.5225,c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[-8.9+u*c-v*s,-7.52+u*s+v*c],d=(u,v,l,h,w,q,k)=>b.box(...t(u,v),l,h,w,q,k,0,.02,a)
    for(const k of [-1,1]){d(k*.43,.10,.03,2.08,.84,.03,0xded6c8);d(k*.89,.10,0,2.12,.02,.04,0xa39d92)}d(0,.12,.03,2.1,.012,.01,0x77726a);d(.07,.135,.98,1.1,.035,.03,0x3b3937);d(0,.10,2.1,2.13,1.8,.04,0xa39d92)}
}
function gallery(b,g){
  b.poly(upper,UP,green,K.carpet);b.poly(upper,3.6,0xd9d2c4,K.wall,0)
  // 2階の奥の壁から外壁までの裏方。1階の天井として続け、厨房の床も受ける。
  {const z=[...upperBack.slice(3,9),[-25.8,-2.65],outer[20],outer[19],outer[18]];b.poly(z,3.6,0xd9d2c4,K.wall,0);b.poly(z,UP-.02,0x3b3c3f,0)}
  const edge=[...brink,upperBack[0]]
  for(let i=1;i<edge.length;i++){
    const p=edge[i-1],q=edge[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.3))
    b.wall(p,q,3.58,UP+.03,.1,0xe6dfd1,K.wall,0)
    for(let j=0;j<n;j++){const s=lerp(p,q,j/n),e=lerp(p,q,(j+1)/n),u=lerp(s,e,.006),v=lerp(s,e,.994);g.quad([u[0],UP+.03,u[1]],[v[0],UP+.03,v[1]],[v[0],UP+1.12,v[1]],[u[0],UP+1.12,u[1]],0x9fc7ba,0,.12);b.box(...s,UP,UP+1.12,.022,.016,0x55524c,K.chrome,0,Math.atan2(q[1]-p[1],q[0]-p[0]));b.rod([s[0],UP+1.135,s[1]],[e[0],UP+1.135,e[1]],.026,0x5b554d,K.chrome,0,6)
      const o=v=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d);return [v[0]+d[1]/l*-.09*-1,v[1]-d[0]/l*-.09*-1]},m=o(s),k=o(e);b.rod([m[0],UP+.85,m[1]],[k[0],UP+.85,k[1]],.02,0xd8d2c5,K.chrome,0,6)}
  }
  // 2階の奥の壁と厨房の開口。壁の上は黒い天井。
  for(let i=1;i<upperBack.length;i++){
    const p=upperBack[i-1],q=upperBack[i]
    if(i>9)continue
    if(i===5){const a=lerp(p,q,.16),c=lerp(p,q,.82);b.wall(p,a,UP,UP+2.7,.1,white,K.wall,UP+2.4);b.wall(c,q,UP,UP+2.7,.1,white,K.wall,UP+2.4);b.wall(a,c,UP,UP+1.02,.12,0x4a4038,K.plank);b.wall(a,c,UP+2.15,UP+2.7,.1,white,K.wall,UP+2.4);b.wall(a,c,UP+1.02,UP+1.06,.42,0x2d2a28)
      const o=v=>[v[0]-1.2,v[1]+.1];b.wall(o(a),o(c),UP,UP+2.6,.05,0xd5d6d4,K.wall,UP+2.5);for(let j=0;j<5;j++){const [x,y]=lerp(o(a),o(c),(j+.5)/5);b.box(x+.35,y,UP,UP+.9,.6,.5,0xb9bcbc,K.chrome);b.box(x+.18,y,UP+1.5,UP+1.9,.3,.46,0xc7cac9,K.chrome)}
      for(const y of [.3,.7]){const [x,z]=lerp(a,c,y);b.cyl(x+.05,z,UP+1.78,UP+1.98,.13,.05,0x222224,0,0,14);b.cyl(x+.05,z,UP+1.775,UP+1.78,.12,.12,0xffd79c,K.glow,1.2,14)}
    }else b.wall(p,q,UP,UP+2.7,.1,white,K.wall,UP+2.4)
  }
  // 南の壁の吹出口。写真で並ぶ円いノズル。
  for(let i=0;i<4;i++){const [x,y]=lerp([.2,15.62],[-3.9,15.55],i/3);for(let k=0;k<3;k++)b.rod([x,UP+2.05,y-.06-k*.03],[x,UP+2.05,y-.1-k*.03],.19-k*.05,k===2?0x1b1b1c:0x5a5a5a,0,0,18)}
  // 壁の角の低い仕切り
  b.wall([-14.9,-2.6],[-14.9,-3.5],UP,UP+2.7,.1,white,K.wall,UP+2.4)
  // 洋食KISSHOの席。天板は木目、背の高い黒い椅子。
  for(const [x,y,a] of seats){
    const c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
    b.box(x,y,UP+.70,UP+.735,1.2,.72,0xa9835a,K.plank,0,a);b.cyl(x,y,UP+.02,UP+.7,.035,.035,0x2b2a2b,0,0,8,false);b.box(x,y,UP,UP+.022,.52,.44,0x2b2a2b,0,0,a)
    b.box(...t(.0,0),UP+.735,UP+.80,.09,.06,0xe9e4da,0,.05,a)
    for(const u of [-.31,.31])for(const v of [-1,1]){const q=t(u,v*.62);b.box(...q,UP+.41,UP+.46,.42,.42,0x1d1c1e,0,0,a);b.box(...t(u,v*.815),UP+.44,UP+1.02,.41,.035,0x1d1c1e,0,0,a);for(const i of [-.18,.18])for(const j of [-.18,.18])b.box(...t(u+i,v*.62+j),UP,UP+.42,.03,.03,0x151416,0,0,a,15)}
  }
  // 下面の埋込灯
  for(const [x,y] of [[-16,7.5],[-18.5,3],[-21,.8],[-23.3,2.2],[-21,6.3],[-17.5,9.8],[-13.5,10.5],[-10,12.6],[-6.3,13],[-2.4,13.3],[-16.5,.8],[-19.2,8.6],[-12.8,13]])b.cyl(x,y,3.572,3.598,.09,.09,0xffe6c0,K.glow,1.5,12)
}
function overhead(b,mobile){
  const slim=mobile?64:112
  // 中央の白い楕円天井（1階床から7m、照明設計の記載）と、一段上の灰色の縁。
  b.poly(oval(13.2,8.4,slim),7.0,0xe0d8c6,K.ceiling)
  const lip=(a,c,l,h,col,k)=>{const o=oval(a,c,slim);o.forEach((p,i)=>{const q=o[(i+1)%slim];b.quad([p[0],l,p[1]],[q[0],l,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],col,k)})}
  lip(13.2,8.4,7.0,7.36,0xd5ccba,K.ceiling);b.poly(oval(15.9,10.7,slim),7.36,0x716c63,0,0);lip(15.9,10.7,7.36,7.62,0x5d5952,0);b.poly(oval(15.9,10.7,slim),7.62,0x2a2a2c,K.black)
  for(const [x,y,w] of [[-6,-2.6,.75],[-1.5,-4.2,.75],[3.8,-3.2,.75],[7.2,.8,.75],[2.0,2.6,.75],[-3.6,3.7,.75],[-8.2,1.6,.75],[-.4,.3,.6]]){b.box(x,y,6.992,6.998,w,w*.62,0xcac2b1,K.ceiling,0,.5,63);for(const s of [-1,1])b.box(x,y+s*w*.31,6.985,6.99,w,.012,0x6e685e,0,0,.0)}
  for(let i=0;i<34;i++){const a=i*2.399,r=.2+.72*Math.sqrt(i/34);b.cyl(12.4*r*Math.cos(a),7.8*r*Math.sin(a),6.93,7.0,i%3?.028:.055,i%3?.035:.06,i%4?0xd9d2c4:0x3c3a37,0,0,10)}
  // 天井の縁に沿う白い配管と、模型へ向けた舞台用スポット。
  b.sweep(oval(12.35,7.65,slim).map(([x,y])=>[x,6.80,y]),Array.from({length:7},(_,i)=>[.033*Math.cos(-Math.PI/2+i/6*tau),.033*Math.sin(-Math.PI/2+i/6*tau),0xd8d0c0,0]))
  for(let i=0;i<36;i++){const a=i/36*tau,x=12.35*Math.cos(a),y=7.65*Math.sin(a);b.rod([x,6.8,y],[x,7.0,y],.016,0xd8d0c0,0,0,5);if(i%4===0)b.box(x,y,6.86,6.98,.18,.12,0xcfc7b7,0,0,a)}
  const lamp=(x,y,h,tx,ty,th,s=1,glow=2.2)=>{
    const d=[tx-x,th-h,ty-y],l=Math.hypot(...d),u=d.map(v=>v/l),e=k=>[x+u[0]*k,h+u[1]*k,y+u[2]*k]
    b.rod([x,h+.36*s,y],[x,h,y],.013,0x202022,0,0,5);b.rod(e(-.20*s),e(.10*s),.075*s,0x1b1b1d,0,0,9);b.rod(e(.10*s),e(.33*s),.055*s,0x202022,0,0,9,.075*s);b.rod(e(.315*s),e(.322*s),.066*s,0xffe9c2,K.glow,glow,9,.0)
  }
  for(const c of [.55,1.45,2.3,4.4,4.78])for(let i=0;i<(mobile?4:6);i++){const a=c+(i-2.5)*.056,x=12.35*Math.cos(a),y=7.65*Math.sin(a);lamp(x,y,6.42,-x*.35,-y*.2,1.2,1)}
  // 柱の頭から持ち出した黒い環状トラスと、展示・壁向きの灯具。
  for(const [a,c,h] of [[17.5,11.5,7.78],[16.9,10.95,7.78],[17.2,11.2,7.52]])b.sweep(oval(a,c,slim).map(([x,y])=>[x,h,y]),Array.from({length:6},(_,i)=>[.03*Math.cos(-Math.PI/2+i/5*tau),.03*Math.sin(-Math.PI/2+i/5*tau),0x18191b,0]))
  for(let i=0;i<(mobile?60:120);i++){const a=i/(mobile?60:120)*tau,p=(k,h)=>[k[0]*Math.cos(a),h,k[1]*Math.sin(a)];b.rod(p([17.5,11.5],7.78),p([16.9,10.95],7.78),.012,0x18191b,0,0,4);b.rod(p([17.2,11.2],7.52),p(i%2?[17.5,11.5]:[16.9,10.95],7.78),.012,0x18191b,0,0,4)}
  for(let i=0;i<(mobile?22:40);i++){const a=(i+.5)/(mobile?22:40)*tau;lamp(17.2*Math.cos(a),11.2*Math.sin(a),7.18,19.6*Math.cos(a),13.2*Math.sin(a),1.4,.72,3.2)}
  for(const [x,y] of columns){
    b.cyl(x,y,0,7.36,.25,.25,0xdcd5c7,K.wall,0,20,false);b.cyl(x,y,0,.06,.262,.262,0xb9b2a4,0,0,20);b.cyl(x,y,7.2,7.36,.30,.30,0x232326,0,0,16)
    const a=Math.atan2(y/11.2,x/17.2);b.rod([x,7.28,y],[17.2*Math.cos(a),7.6,11.2*Math.sin(a)],.05,0x18191b,0,0,6)
  }
}
function belts(b){
  // 銀色の帯仕切り。外周に沿い、赤い帯を渡す。
  const n=40,p=i=>[belt[0]*Math.cos(i/n*tau),belt[1]*Math.sin(i/n*tau)]
  for(let i=0;i<n;i++){
    const [x,y]=p(i),[u,v]=p(i+1);b.cyl(x,y,0,.022,.17,.165,steel,K.chrome,0,16);b.cyl(x,y,.022,.93,.028,.028,steel,K.chrome,0,8,false);b.cyl(x,y,.90,1.0,.036,.036,0x26262a,0,0,10)
    const k=[(x+u)/2,(y+v)/2];for(const [c,d,e,f] of [[[x,y],k,0,.018],[k,[u,v],.018,0]])b.quad([c[0],.91-e,c[1]],[d[0],.91-f,d[1]],[d[0],.958-f,d[1]],[c[0],.958-e,c[1]],0xb3212b,0,.05)
  }
  for(let i=0;i<16;i++){const a=(i+.4)/16*tau;b.box(14.6*Math.cos(a),9.9*Math.sin(a),0,.004,.6,.14,0x17231b,0,0,Math.atan2(9.9*Math.cos(a),-14.6*Math.sin(a)),16);b.cyl(16.2*Math.cos(a+.2),11.3*Math.sin(a+.2),0,.005,.13,.13,0x9aa197,K.chrome,0,14)}
}
function smartHouse(b,g,p,film,scr,P){
  const e=Math.atan2(house.a[1],house.a[0]),W=(s,t)=>inHouse(s,t),L=house.len,top=s=>3.2+1.15*(1-Math.abs(s-L/2)/(L/2)),clad=0xddd5c7
  const box=(s,t,l,h,w,d,col,k=0,a=0,f=63)=>b.box(...W(s,t),l,h,w,d,col,k,a,e,f)
  const front=(s,u,l,h,o=0)=>{const c=[s,...(s<L/2&&u>L/2?[L/2]:[]),u];for(let i=1;i<c.length;i++){const f=v=>typeof h==='number'?h:h(v);for(const t of [o,o+.16]){const A=W(c[i-1],t),B=W(c[i],t);b.quad([A[0],l,A[1]],[B[0],l,B[1]],[B[0],f(c[i]),B[1]],[A[0],f(c[i-1]),A[1]],clad,K.wall,0)}
    const A=W(c[i-1],o),B=W(c[i],o),C=W(c[i],o+.16),D=W(c[i-1],o+.16);b.quad([A[0],f(c[i-1]),A[1]],[B[0],f(c[i]),B[1]],[C[0],f(c[i]),C[1]],[D[0],f(c[i-1]),D[1]],0x8f8375);b.quad([A[0],l,A[1]],[B[0],l,B[1]],[C[0],l,C[1]],[D[0],l,D[1]],0xd9cfc0)}}
  // 入口の手前の立て札。位置は来場写真1枚からの推定。
  box(2.2,-1.28,.74,1.42,.54,.03,0x17181a,0,.08);for(const u of [2.0,2.4])box(u,-1.265,0,.76,.03,.03,0x17181a,0,.08);box(2.2,-1.2,0,.02,.5,.34,0x17181a,0,.08);p.hang(P.free,W(1.955,-1.3),W(2.445,-1.3),.765,1.4,.006)
  // 切妻の正面。窓3か所と入口、館名は白い光を背負う切文字。
  const holes=[[.65,2.55,.72,2.12],[3.45,4.85,0,2.2],[5.3,8,.62,2.2],[8.95,11.2,.62,2.12]]
  let at=0;for(const [s,u,l,h] of holes){front(at,s,0,top);if(l)front(s,u,0,l);front(s,u,h,top);at=u
    for(const q of [s,u])box(q,.08,l,h,.05,.2,0xe6ddcf);if(l){const A=W(s,.06),B=W(u,.06);g.quad([A[0],l,A[1]],[B[0],l,B[1]],[B[0],h,B[1]],[A[0],h,A[1]],0xa9c6d2,0,.05);box((s+u)/2,.08,l-.02,l+.02,u-s,.26,0xefe8db)}}
  front(at,L,0,top)
  for(let i=1;i<9;i++)box(i*L/9,-.004,.62,3.15,.006,.004,0x93877a)
  box((5.3+L)/2,-.09,0,.60,L-5.3,.2,0x7a5546,K.brick);box((5.3+L)/2,-.09,.6,.625,L-5.3,.24,0x4a3a33)
  // 側面、陸屋根、奥の白い箱
  for(const [s,t,u,v] of rooms.filter(r=>r[1]||r[3]))b.wall(W(s,t),W(u,v),0,2.62,.1,s===5.1&&u===5.1||s===3.3?0xcfc4b3:0xddd4c6,K.wall,0)
  for(const [s,t,w,d] of [[4.35,3.29,8.7,6.22],[10.55,2.09,3.7,3.82]]){box(s,t,2.62,2.74,w,d,0xe5dfd4,K.wall)}
  box(10.6,1.6,2.74,3.25,2.9,1.5,0xe9e6df);box(2.2,2.6,2.74,3.3,2.4,1.8,0xe9e6df)
  const lamp=(s,t,k=1.5)=>{const [x,y]=W(s,t);b.cyl(x,y,2.6,2.618,.055,.055,0xffe8c4,K.glow,k,10)}
  for(const q of [[1,1],[2.4,1],[1,2.9],[2.4,2.9],[4.2,1],[4.2,2.6],[4.2,4.4],[5.9,1],[7.4,1],[5.9,2.6],[7.4,2.6],[6,4.8],[7.6,4.8],[9.6,.9],[11.3,.9],[9.6,2.9],[11.3,2.9],[.9,4.6],[2.4,4.6]])lamp(...q)
  box(1.65,1.85,.0,.012,3.2,3.6,0x8a6a4a,K.plank,0,16);box(4.2,3.2,.0,.012,1.75,6.4,0xb5ab9b,K.plank,0,16);box(6.9,3.2,.0,.012,3.5,6.4,0x5a5d61,K.marble,0,16);box(10.5,2,.0,.012,3.8,3.9,0x4c4e52,K.marble,0,16);box(1.65,5.05,.0,.012,3.2,2.6,0xcfd0d2,K.marble,0,16)
  // 寝室。竹と鶴の壁、低い寝台、枕元の操作画面。
  const [bs,bt]=fittings.bed;box(bs+.05,bt,.02,.24,1.95,2.15,0xb48f66,K.plank);box(bs+.05,bt,.24,.46,1.6,1.95,0xf3f0ea,0,.18);box(.20,bt,.24,.98,.08,2.6,0xb48f66,K.plank);for(const v of [-.42,.42])box(.52,bt+v,.46,.60,.42,.66,0xf7f5f0,0,.18)
  const mural=p.sheet(300,150,(c,w,h)=>{c.fillStyle='#8d8569';c.fillRect(0,0,w,h);for(let i=0;i<38;i++){const x=(i*61)%300;c.strokeStyle=i%3?'#56553f':'#a19a7c';c.lineWidth=1+i%3;c.beginPath();c.moveTo(x,0);c.lineTo(x+((i*7)%9)-4,h);c.stroke();for(let k=0;k<7;k++){const y=(i*29+k*23)%140;c.fillStyle=i%2?'#4c4e3a':'#6e6c50';c.beginPath();c.ellipse(x+6+(k%3)*4,y,8,1.7,.5+(k%4)*.6,0,6.283);c.fill()}}for(const [x,y,s] of [[36,92,1],[96,76,1.1],[126,84,1],[206,62,.9]]){c.fillStyle='#ece9dd';c.beginPath();c.ellipse(x,y,15*s,7*s,-.3,0,6.283);c.fill();c.strokeStyle='#ece9dd';c.lineWidth=2.4*s;c.beginPath();c.moveTo(x+11*s,y-3);c.quadraticCurveTo(x+19*s,y-14*s,x+13*s,y-25*s);c.stroke();c.fillStyle='#26271f';c.beginPath();c.ellipse(x-13*s,y+4,8*s,3.4*s,-.4,0,6.283);c.fill();c.strokeStyle='#2f2f26';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y+6);c.lineTo(x-1,y+30*s);c.moveTo(x+5,y+6);c.lineTo(x+7,y+30*s);c.stroke();c.fillStyle='#a8372c';c.fillRect(x+11*s,y-28*s,4,3)}})
  p.hang(mural,W(.055,.35),W(.055,3.45),1.0,2.45,.02);box(.30,3.25,.02,.5,.42,.4,0xb48f66,K.plank)
  scr.lay(film.heal,[[...W(.36,3.42)],[...W(.36,3.06)],[...W(.22,3.06)],[...W(.22,3.42)]].map((q,i)=>[q[0],i<2?.56:.76,q[1]]))
  // 厨房。黒い対面台、壁の家電、画面。
  const [is,it,iw,id]=fittings.island;box(is,it,.03,.86,iw,id,0x35363a,K.plank);box(is,it,.86,.90,iw+.08,id+.08,0x4e4f52,K.chrome);for(const s of [-.8,0,.8])box(is+s,it-id/2-.006,.12,.80,.76,.012,0x2a2b2e);for(const s of [-.8,0,.8])box(is+s,it-id/2-.022,.70,.725,.14,.02,steel,K.chrome)
  box(is-.62,it,.895,.906,.62,.42,0x9ea0a1,K.chrome);for(let i=0;i<3;i++){const [x,y]=W(is+.25+i*.32,it);b.cyl(x,y,.90,.925,.11,.11,0x1c1c1e,0,0,12)}{const [x,y]=W(is-.62,it+.25);b.rod([x,.9,y],[x,1.2,y],.014,steel,K.chrome);const [u,v]=W(is-.62,it+.02);b.rod([x,1.2,y],[u,1.17,v],.014,steel,K.chrome)}
  const [rs,rt,rw,rd]=fittings.range;box(rs,rt+.05,.03,2.4,rw,rd-.12,0x303135,K.plank);for(let i=0;i<5;i++)box(rs-1.3+i*.65,rt-.235,.05,2.38,.008,.01,0x17181a);for(const s of [.55,1.15])box(rs+s,rt-.24,1.25,1.62,.52,.02,0x4a4c50,K.chrome)
  scr.hang(film.cook,W(rs-1.05,rt-.25),W(rs-.05,rt-.25),1.28,1.85,.02)
  const [ds,dt]=fittings.dining;box(ds,dt,.70,.735,1.5,.8,0xd7cfc0,K.marble);for(const s of [-.6,.6])box(ds+s,dt,.0,.7,.06,.5,0x232325);for(const s of [-.42,.42])for(const t of [-1,1]){box(ds+s,dt+t*.56,.42,.46,.42,.4,0x2c2c30);box(ds+s,dt+t*.75,.44,.86,.42,.03,0x2c2c30);for(const i of [-.17,.17])box(ds+s+i,dt+t*.56,0,.42,.025,.34,0x18181a,0,0,15)}
  // 居間。運動を映す画面と寝椅子、二次元コードの読取台。
  const [ls,lt]=fittings.lounge;box(ls,lt,.30,.40,.62,.8,0x4b4a4c);{const A=W(ls-.31,lt+.38),B=W(ls+.31,lt+.38),C=W(ls+.31,lt+.78),D=W(ls-.31,lt+.78);b.quad([A[0],.40,A[1]],[B[0],.40,B[1]],[C[0],.98,C[1]],[D[0],.98,D[1]],0x4b4a4c);const E=W(ls-.27,lt-.4),H=W(ls+.27,lt-.4),I=W(ls+.27,lt-.76),J=W(ls-.27,lt-.76);b.quad([E[0],.40,E[1]],[H[0],.40,H[1]],[I[0],.26,I[1]],[J[0],.26,J[1]],0x4b4a4c)}box(ls,lt,0,.3,.08,.5,0x8c8983,K.chrome);box(ls,lt,0,.02,.5,.7,0x8c8983,K.chrome)
  box(10.6,3.86,.4,2.5,3.3,.05,0xa49c8f,K.marble);box(10.6,3.80,1.05,2.12,1.86,.04,0x101113);scr.hang(film.move,W(9.7,3.79),W(11.5,3.79),1.08,2.09,.02);box(10.6,3.6,.0,.86,1.5,.3,0xe4e0d8)
  // 洗面とトイレ。大理石調の壁、二つの鏡、採尿の表示画面。
  box(1.65,6.32,.02,2.6,3.2,.03,0xd9dadb,K.marble);const [vs,vt]=fittings.vanity;box(vs,vt,.34,.82,1.3,.5,0x1d2230);box(vs,vt,.82,.86,1.34,.54,0xeceae5,K.marble);for(const s of [-.33,.33]){box(vs+s,vt,.86,.97,.42,.32,0xf6f5f2,0,.15);const [x,y]=W(vs+s,6.29);b.box(x,y,1.15,1.95,.44,.02,0xa7b6bd,K.chrome,0,e)}for(const s of [-.66,0,.66])box(vs+s,6.25,1.42,1.66,.07,.07,0xffdca3,K.glow,1.3)
  const [ts,tt]=fittings.toilet;box(ts,tt,.0,.40,.42,.62,0xf1f0ed,0,.12);box(ts,tt+.36,.0,.86,.44,.14,0xf1f0ed,0,.1);{const [x,y]=W(ts,tt-.06);b.cyl(x,y,.40,.43,.20,.20,0xffffff,0,.12,18);b.cyl(x,y,.431,.433,.13,.13,0x55585a,0,0,18)}box(ts+.31,tt+.28,.05,.55,.1,.3,0x2fe0a0,K.glow,.9);scr.hang(film.scan,W(2.05,6.28),W(2.95,6.28),1.2,1.72,.03)
  scr.hang(film.scan,W(3.55,6.33),W(4.95,6.33),1.2,1.99,.02);box(4.25,5.9,.0,.98,.5,.36,0xeae7e0);box(4.25,5.85,.98,1.0,.16,.16,0xffe6bb,K.glow,1)
}
function exhibits(b,g,p,film,scr,P){
  // 自立展示。白い台、頂部の光、両面の版。
  stands.forEach(([x,y,a],i)=>{
    const c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
    b.box(x,y,0,.13,2.3,.86,0xe9e7e1,0,.06,a);b.box(x,y,.13,1.98,1.9,.07,0xedebe5,0,.10,a);b.box(x,y,1.98,2.06,1.96,.24,0xf0eee8,0,.05,a);b.box(x,y,1.965,1.98,1.8,.15,0xfff1d4,K.glow,1.35,a)
    b.box(x,y,.14,1.96,.012,.075,0x9d9a93,0,0,a)
    for(const [u,k] of [[-.47,0],[.47,1]]){p.hang(P.cards[(i*2+k)%5],t(u-.42,.036),t(u+.42,.036),.72,1.90,.004);p.hang(P.cards[(i*2+k+2)%5],t(-u+.42,-.036),t(-u-.42,-.036),.72,1.90,.004)}
  })
  {const [x,y,a]=[15,11,-.62],c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c];b.box(x,y,0,.1,1.3,.5,0xe9e7e1,0,.05,a);b.box(x,y,.1,1.95,1.12,.1,0xf0eee9,0,.12,a);p.hang(P.rule,t(.5,-.055),t(-.5,-.055),.45,1.9,.004);p.hang(P.rule,t(-.5,.055),t(.5,.055),.45,1.9,.004)}
  // 人工光合成。白い曲面の台に、青い花と葉の模型を立てる。
  const [lx,ly,lw,ld,la]=lab.table,c=Math.cos(la),s=Math.sin(la),t=(u,v)=>[lx+u*c-v*s,ly+u*s+v*c]
  const form=k=>Array.from({length:48},(_,i)=>{const a=i/48*tau,r=1+.10*Math.cos(2*a+.5)-.09*Math.sin(3*a);return t(lw/2*r*k*Math.cos(a),ld/2*r*k*Math.sin(a))})
  const top=form(.95),low=form(.82);b.poly(top,.78,0xf0efec,0,.10);top.forEach((q,i)=>{const n=top[(i+1)%48],l=low[i],m=low[(i+1)%48];b.quad([q[0],.70,q[1]],[n[0],.70,n[1]],[n[0],.78,n[1]],[q[0],.78,q[1]],0xf0efec,0,.08);b.quad([l[0],0,l[1]],[m[0],0,m[1]],[n[0],.70,n[1]],[q[0],.70,q[1]],0x1f2022)})
  const ell=(u,v,r,q,h,col,k,a)=>b.poly(Array.from({length:30},(_,i)=>t(u+r*Math.cos(i/30*tau),v+q*Math.sin(i/30*tau))),h,col,k,a)
  ell(-1.35,-.05,.80,.62,.786,0x2f86e8,K.glow,.75);ell(1.25,.0,.88,.66,.786,0x2b5a3a,0);ell(1.25,0,.72,.52,.80,0x2f6a42,0)
  for(let i=0;i<14;i++){const q=t(-1.35+.7*Math.cos(i*2.4)*Math.sqrt(i/14),-.05+.52*Math.sin(i*2.4)*Math.sqrt(i/14));b.box(...q,.787,.789,.20,.02,0xa9e2ff,K.glow,1,i*1.7)}
  for(const [u,l,h] of [[-1.35,.17,2.12],[1.25,.20,2.25]]){b.box(...t(u,0),.78,h,l,l,0xe6eaec,0,.12,la);for(const [x,y,w,d] of [[-.05,l/2+.004,.03,.01],[.05,l/2+.004,.03,.01],[-.05,-l/2-.004,.03,.01],[.05,-l/2-.004,.03,.01],[l/2+.004,0,.01,.04],[-l/2-.004,0,.01,.04]])b.box(...t(u+x,y),.84,h-.1,w,d,0x35c8ff,K.glow,1.5,la)}
  const petal=(u,h,ang,len,wid,col,k,a,tilt=.16)=>{const A=Math.cos(ang),B=Math.sin(ang),q=(i,j,o)=>{const x=i*A-j*B,z=i*B+j*A,[X,Y]=t(u+x,tilt*z+o);return [X,h+z,Y]}
    const shape=[[.06,0],[.25,.42],[.62,.5],[.88,.30],[1,0],[.88,-.30],[.62,-.5],[.25,-.42]].map(([i,j])=>[i*len,j*wid]);for(const o of [.035,-.035])for(let i=1;i<7;i++)b.quad(q(...shape[0],o),q(...shape[i],o),q(...shape[i+1],o),q(...shape[0],o),col,k,a);shape.forEach((v,i)=>{const w=shape[(i+1)%8];b.quad(q(...v,-.035),q(...w,-.035),q(...w,.035),q(...v,.035),0xd9dee2,0,.1)})
    return (i,j,o=.045)=>q(i*len,j*wid,o)}
  for(let i=0;i<4;i++){const f=petal(-1.35,2.18,.35+i*tau/4,.72,.44,0x1f63d6,K.glow,.72);for(let k=1;k<6;k++)for(const o of [.042,-.042])b.rod(f(k*.16,-.34,o),f(k*.16,.34,o),.003,0x86b8ff,K.glow,.9,3)}
  for(const [a,l,w,col,k,v] of [[.12,.86,.50,0x9fb0b5,0,.10],[Math.PI-.12,.86,.50,0x9fb0b5,0,.10],[1.35,.74,.60,0x1c7a4a,0,.10]]){const f=petal(1.25,2.2,a,l,w,col,k,v);for(const o of [.045,-.045]){b.rod(f(.05,0,o),f(.92,0,o),.012,0x57d8ff,K.glow,1.1,5,.004);for(let i=1;i<5;i++)for(const s of [-1,1])b.rod(f(i*.17,0,o),f(i*.17+.12,s*.32,o),.007,0x57d8ff,K.glow,1,4,.003);if(!k&&col!==0x1c7a4a)for(let i=0;i<5;i++){const q=f(.35+.11*i,(i%2?.24:-.24),o);b.dome(q[0],q[2],q[1],.025,.025,.025,0x6fd9ff,K.glow,1,8,3)}}}
  for(let i=0;i<7;i++){const a=i/7*tau,q=t(1.25+.12*Math.cos(a),.12*Math.sin(a)),r=t(1.25+.44*Math.cos(a),.32*Math.sin(a));b.rod([q[0],.806,q[1]],[r[0],.806,r[1]],.018,0x4fd6ff,K.glow,1.25,5);for(const d of [-.3,.3]){const w=t(1.25+.64*Math.cos(a+d),.45*Math.sin(a+d));b.rod([r[0],.806,r[1]],[w[0],.806,w[1]],.013,0x4fd6ff,K.glow,1.25,5)}}
  // 台の案内と、かざす円い枠、傾いた操作画面
  {const q=t(-.1,ld/2*.80),r=t(.38,ld/2*.80),m=t(-.1,ld/2*.80-.10),n=t(.38,ld/2*.80-.10);p.lay(P.talk,[[q[0],.79,q[1]],[r[0],.79,r[1]],[n[0],1.40,n[1]],[m[0],1.40,m[1]]])
    const u=t(2.05,.42);let l;for(let i=0;i<=20;i++){const a=i/20*tau,e=t(2.05+.16*Math.cos(a),.42);const k=[e[0],1.06+.16*Math.sin(a),e[1]];if(l)b.rod(l,k,.022,0xf0efec,0,.1,6);l=k}b.rod([u[0],.78,u[1]],[u[0],.90,u[1]],.02,0xf0efec,0,.1,6)
    for(const v of [-2.25,2.35]){const A=t(v-.21,.1),B=t(v+.21,.1),C=t(v+.21,-.2),D=t(v-.21,-.2);b.box(...t(v,-.05),.78,.84,.46,.36,0xd9dadb,0,.06,la);scr.lay(film.scan,[[A[0],.85,A[1]],[B[0],.85,B[1]],[C[0],1.0,C[1]],[D[0],1.0,D[1]]])}}
  // STEP 1 の実験装置。白い台と透明の筒。
  lab.plinths.forEach(([x,y,w,d,a],i)=>{const h=[.86,.80,.86][i];b.box(x,y,0,h,w,d,0xf2f1ee,0,.10,a);g.cyl(x,y,h,h+[.44,.92,.40][i],[.24,.31,.24][i],[.24,.31,.24][i],0xd3dde0,0,.07,22,false)
    if(i===1){b.box(x,y,h,h+.10,.22,.22,0x26272a);b.box(x,y,h+.10,h+.24,.20,.17,0x2342a3);b.box(x,y,h+.24,h+.42,.22,.18,0xc23025);for(let k=0;k<4;k++)b.box(x,y,h+.45+k*.035,h+.46+k*.035,.2,.2,0xd8dadb,K.chrome);b.box(x,y,h+.60,h+.74,.30,.24,0x2b2c2f);for(let k=0;k<9;k++){const u=k*.7;b.rod([x+.1*Math.cos(u),h+.3,y+.1*Math.sin(u)],[x+.17*Math.cos(u+.6),h+.5,y+.17*Math.sin(u+.6)],.004,k%2?0xb02a26:0x2c2c30,0,0,4)}b.cyl(x+.2,y+.08,h,h+.12,.05,.05,0x3a3b3e,0,0,10)}
    else if(i===0){for(let k=0;k<6;k++)b.box(x-.1+k*.04,y,h,h+.17,.012,.16,0xe2e4e3,0,.1);b.box(x,y,h,h+.06,.3,.1,0x2f3033)}
    else{b.cyl(x,y,h,h+.10,.075,.075,0x57585b,0,0,14);b.cyl(x,y,h+.10,h+.17,.055,.055,0xc9cccd,K.chrome,0,12);b.cyl(x,y,h+.2,h+.24,.03,.03,0x2a2b2e,0,0,10)}})
  {const q=t(0,0);const A=[-20.33,10.86],B=[-20.0,11.35];b.box(-20.17,11.1,0,.62,.14,.5,0xf2f1ee,0,.1,-.98);p.hang(P.s1b,B,A,.62,1.42,.03)}
  // 縦長の発電パネルの実物
  b.box(-22.0,6.65,0,2.05,.95,.1,0xeeece7,0,.08,1.0);b.box(-21.93,6.62,.22,1.88,.62,.05,0x31405e,K.chrome,0,1.0);for(let i=0;i<16;i++){const h=.3+i*.1;b.box(-21.9,6.60,h,h+.004,.6,.05,0x7f8ea8,0,0,1.0)}
  // STEP 2 の光る系統板。箱と流路は立体で、分子名は確認できた英字。
  const seg=[outer[16],outer[17]],len=Math.hypot(seg[1][0]-seg[0][0],seg[1][1]-seg[0][1]),dir=[(seg[1][0]-seg[0][0])/len,(seg[1][1]-seg[0][1])/len],nor=[-dir[1],dir[0]],Q=(u,o)=>[seg[0][0]+dir[0]*u+nor[0]*o,seg[0][1]+dir[1]*u+nor[1]*o]
  const base=1.2,ang=Math.atan2(dir[1],dir[0]);b.box(...Q(base+.85,.05),.42,2.62,1.72,.07,0x3a3531,0,.03,ang)
  const cell=(u,h,w,q,col,a=.55)=>{b.box(...Q(base+u,.12),h-q/2,h+q/2,w,.07,col,K.glow,a,ang);for(const [x,y,i,j] of [[0,q/2,w,.02],[0,-q/2,w,.02],[w/2,0,.02,q],[-w/2,0,.02,q]])b.box(...Q(base+u+x,.125),h+y-j/2,h+y+j/2,i,.085,0xcfeaf5,K.glow,.9,ang)}
  const pipe=pts=>{for(let i=1;i<pts.length;i++){const [a,h]=pts[i-1],[c,k]=pts[i];b.box(...Q(base+(a+c)/2,.13),Math.min(h,k)-.022,Math.max(h,k)+.022,Math.abs(a-c)+.044,.05,0x2fb7e6,K.glow,1.15,ang)}}
  cell(.34,2.08,.42,.70,0x2f8a8c);cell(1.36,2.08,.42,.70,0x3a55b8);cell(.86,2.10,.36,.40,0x6a5fc4);cell(.86,2.10,.15,.15,0x86a8ff,1.3);cell(.46,1.30,.50,.42,0x4a3b86);cell(1.18,1.30,.50,.42,0x2c5da0);cell(.70,.72,.72,.36,0x8b98a0,.5)
  pipe([[.80,2.58],[.80,2.32]]);pipe([[.92,2.58],[.92,2.32]]);pipe([[.55,2.08],[.68,2.08]]);pipe([[1.04,2.12],[1.15,2.12]]);pipe([[.86,1.9],[.86,1.76],[.66,1.76],[.66,1.52]]);pipe([[.71,1.30],[.93,1.30]]);pipe([[.12,1.74],[.12,1.02],[.62,1.02],[.62,.90]]);pipe([[1.0,1.08],[1.0,.9]]);pipe([[1.36,1.08],[1.36,.58],[1.66,.58]]);pipe([[.04,.80],[.34,.80]]);pipe([[.04,.62],[.34,.62]])
  // STEP 2 の右の画面。映像は収めず、消えた黒い面にする。
  b.box(...Q(len-1.78,.05),1.477,2.215,1.3,.07,0x0c0d0f,0,.04,ang)
  const label=(s,u,h,w,z=.05)=>{const r=p.sheet(26*s.length+16,34,(c,W,H)=>{c.font='24px Arial,sans-serif';c.fillStyle='#f2f7fa';c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,H/2,W-6)});p.hang(r,Q(base+u-w/2,.165),Q(base+u+w/2,.165),h-z,h+z,.0,1.1)}
  label('CO₂',.34,2.05,.24);label('H₂O',1.36,2.05,.24);label('H₂CO₂',.46,1.36,.3);label('H₂',1.18,1.36,.2);label('CO₂・H₂O',1.18,1.22,.3,.035);label('Formic Acid Production Cell',.86,2.26,.34,.022);label('Hydrogen Power Generation Unit',.70,.82,.6,.03);label('Electricity',.16,.86,.26,.028);label('Heat',.12,.68,.16,.028);label('Fuel',1.42,.66,.16,.028)
}
function shop(b,g,p,P){
  // 陳列ケース。金属枠とガラス、棚、扇・袋・小物。
  const petals=[0xd23a3a,0xe8c9c4,0xc9843c,0x7d3a5a,0xf1e8dc]
  const fan=(x,y,h,r,a)=>{const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<14;i++){const u=.35+i*.175,v=u+.175,q=(k,z)=>[x+k*Math.cos(z)*c,h+k*Math.sin(z)*.92,y+k*Math.cos(z)*s+.02*(i%2)];b.quad(q(r*.42,u),q(r*.42,v),q(r,v),q(r,u),i%3?0xc42a30:0xd8584e,0,.12);b.rod(q(.02,u+.09),q(r*.44,u+.09),.004,0xc89a55,0,.1,3);const w=q(r*(.6+.25*(i%2)),u+.09);b.box(w[0],w[2],w[1]-.016,w[1]+.016,.034,.012,petals[(i*2+1)%5],0,.15,a)}}
  const cloth=(x,y,l,h,w,d,a,k)=>{b.box(x,y,l,h,w,d,0xc42a30,0,.10,a);for(let i=0;i<7;i++){const c=Math.cos(a),s=Math.sin(a),u=((i*37)%80/80-.5)*w*.86,v=l+.02+((i*53)%70/70)*(h-l-.04);for(const o of [-1,1])b.box(x+u*c-o*(d/2+.002)*s,y+u*s+o*(d/2+.002)*c,v-.012,v+.012,.03,.004,petals[(i+k)%5],0,.15,a)}}
  cases.forEach(([x,y,w,d,a],n)=>{
    const c=Math.cos(a),s=Math.sin(a),t=(u,v)=>[x+u*c-v*s,y+u*s+v*c]
    if(n===3){b.box(x,y,0,.80,w*.7,d,0xeceae5,0,.08,a);b.box(...t(-.2,0),.80,1.0,.26,.22,0x2a2a2d,0,0,a);b.box(...t(.12,.05),.80,.93,.2,.2,0x2a2a2d,0,0,a);return}
    b.box(x,y,.30,.34,w,d,steel,K.chrome,0,a);b.box(x,y,.34,.355,w-.05,d-.05,0xf1e4e6,0,.3,a);for(const u of [-1,1])for(const v of [-1,1])b.box(...t(u*(w/2-.015),v*(d/2-.015)),0,1.02,.03,.03,0x8c8a86,K.chrome,0,a)
    for(const h of [.70,1.005]){for(const v of [-1,1])b.box(...t(0,v*(d/2-.015)),h,h+.02,w,.03,0x8c8a86,K.chrome,0,a);for(const u of [-1,1])b.box(...t(u*(w/2-.015),0),h,h+.02,.03,d,0x8c8a86,K.chrome,0,a)}
    b.box(x,y,.70,.706,w-.08,d-.1,0xe3e6e6,0,.2,a);b.box(...t(0,-d/2+.05),.975,.99,w-.1,.03,0xfff3da,K.glow,1.5,a)
    for(const v of [-1,1]){const A=t(-w/2,v*d/2),B=t(w/2,v*d/2);g.quad([A[0],.36,A[1]],[B[0],.36,B[1]],[B[0],1.0,B[1]],[A[0],1.0,A[1]],0xc9dcda,0,.05)}{const A=t(-w/2,-d/2),B=t(w/2,-d/2),C=t(w/2,d/2),D=t(-w/2,d/2);g.quad([A[0],1.024,A[1]],[B[0],1.024,B[1]],[C[0],1.024,C[1]],[D[0],1.024,D[1]],0xc9dcda,0,.05)}
    fan(...t(.18,0),.72,.25,a);fan(...t(-.42,.05),.37,.24,a);cloth(...t(-.45,0),.71,.86,.24,.05,a,n);cloth(...t(.35,.06),.36,.52,.22,.05,a,n+2);b.box(...t(0,-.02),.36,.60,.24,.09,0xf4f1ec,0,.12,a);cloth(...t(0,.03),.36,.43,.241,.012,a,n+1);for(let i=0;i<5;i++){const q=t(.55+i*.02,.1);b.rod([q[0],.71,q[1]],[q[0]+.01,.85,q[1]],.005,i%2?0xc42a30:0xe9e6e0,0,.1,4)}
    // 台の上の袋とポーチ
    if(n<3){cloth(...t(-.35,.02),1.03,1.20,.26,.06,a,n);fan(...t(.25,.02),1.04,.30,a)}
  })
  // 背面の吊り棚。白い手提げが並ぶ。
  for(let i=0;i<11;i++){const x=-4.2+i*.42;b.box(x,-15.78,1.45,1.78,.26,.05,0xf4f1ec,0,.12);cloth(x,-15.75,1.45,1.55,.262,.012,0,i);b.rod([x-.06,1.78,-15.76],[x,1.93,-15.76],.006,0xf4f1ec,0,.1,4);b.rod([x+.06,1.78,-15.76],[x,1.93,-15.76],.006,0xf4f1ec,0,.1,4)}
  b.rod([-4.5,1.93,-15.77],[.35,1.93,-15.77],.012,0x2b2b2d,0,0,6);b.box(-2.1,-15.82,1.12,1.15,4.8,.12,0x3a3a3c)
  // 商品一覧と舞扇子のポスター。黒い画架に立てる。
  {b.rod([.75,0,-15.0],[.75,1.55,-15.0],.012,0x1c1c1e);b.cyl(.75,-15.0,0,.015,.15,.15,0x1c1c1e,0,0,14);p.hang(P.goods,[.42,-14.98],[1.08,-14.98],1.02,1.92,.012);b.box(.75,-15.0,1.0,1.94,.7,.012,0xe9dfe1)
    for(const u of [-.28,.28])b.rod([1.75+u,0,-15.02],[1.75+u*.3,2.05,-15.12],.018,0x1d1a18);b.rod([1.75,0,-15.5],[1.75,1.9,-15.12],.018,0x1d1a18);b.box(1.75,-14.98,.52,1.93,.98,.03,0xbdbab4,K.chrome);b.box(1.75,-14.95,.47,.52,.8,.08,0x1d1a18);p.hang(P.poster,[1.29,-14.96],[2.21,-14.96],.55,1.90,.008)}
}
function openEntrance(scene){
  // 既設の背面の塞ぎ板と、出入口2か所の赤い板だけを退ける。館を解放すると元へ戻す。
  const group=scene?.children.find(o=>o.name==='庇と入口　W04')
  if(!group)return null
  const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),none=new T.Matrix4().makeScale(0,0,0),kept=[]
  const put=(o,i,w)=>{kept.push([o,i,m.clone()]);o.setMatrixAt(i,w);o.instanceMatrix.needsUpdate=true}
  for(const o of group.children){
    if(!o.isInstancedMesh)continue
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);m.decompose(p,q,s)
      const rear=Math.abs(s.x-door.len)<.02&&Math.abs(s.y-2.856)<.002&&Math.abs(s.z-.088)<.002
      let leaf=false
      if(Math.abs(s.x-.904)<.002&&Math.abs(s.y-1.969)<.002&&Math.abs(s.z-.122)<.002){const u=(p.x-9.32)*.7844-(p.z-8.62)*.6203;leaf=Math.min(Math.abs(u-door.out),Math.abs(u-door.in))<2.4&&(Math.abs(u-door.out)<.62||Math.abs(u-door.in)<.62)}
      // 通る2区画のまぐさは下端が目高より低いため、上半分へ寄せる。
      const head=Math.abs(s.x-1.201)<.004&&(Math.abs(s.y-.863)<.002&&Math.abs(s.z-.148)<.002||Math.abs(s.y-.087)<.002&&Math.abs(s.z-.17)<.002&&Math.abs(p.y-2.45)<.01)
      if(rear||leaf)put(o,i,none)
      else if(head){const u=(p.x-9.32)*.7844-(p.z-8.62)*.6203;if(Math.abs(u-door.out)<.1||Math.abs(u-door.in)<.1){if(s.y>.5){s.y=.40;p.y=2.8825}else p.y=2.64;put(o,i,new T.Matrix4().compose(p,q,s))}}
    }
  }
  return kept
}
export function installHall({meshes,light,mobile}){
  const mat=materials(light),own=[],textures=[]
  const add=(g,m,name)=>{const o=g.isObject3D?g:new T.Mesh(g,m);o.name='W04 '+name;o.matrixAutoUpdate=false;meshes.push(o);own.push(o);return o}
  const room=builder(),glass=builder(),land=builder(),print=press(2048,mobile),film=films(mobile)
  const led=press(8,false)
  shell(room,glass);stairs(room,glass);gallery(room,glass);overhead(room,mobile);belts(room)
  const P=prints(print,F,inHouse,outer,mobile)
  smartHouse(room,glass,print,film,led,P);exhibits(room,glass,print,film,led,P);shop(room,glass,print,P)
  // 案内と品書き。2階の階段口に2台の画架。
  print.hang(P.up,[-4.72,-12.55],[-4.12,-12.875],1.72,2.02,.08)
  print.hang(P.up,[-14.42,-7.36],[-13.97,-7.85],6.02,6.31,.13)
  for(const [x,y,a,u,l] of [[-14.5,-6.5,1.571,P.food,P.cakes],[-14.5,-5.75,1.571,P.drink,P.share]]){const c=Math.cos(a),s=Math.sin(a),t=(i,j)=>[x+i*c-j*s,y+i*s+j*c];room.rod([x,UP,y],[x,UP+1.62,y],.014,0x1c1c1e);room.cyl(x,y,UP,UP+.015,.17,.17,0x1c1c1e,0,0,14);room.box(x,y,UP+.99,UP+1.58,.43,.012,0xf2ead9,0,.05,a);room.box(x,y,UP+.52,UP+.92,.31,.012,0xf2ead9,0,.05,a);print.hang(u,t(.2,-.008),t(-.2,-.008),UP+1.0,UP+1.565,.003);print.hang(l,t(.145,-.008),t(-.145,-.008),UP+.53,UP+.915,.003)}
  // 水面の縁の尋ね札。模型の手前、西と北東。
  for(const [x,y] of [[-9.55,-4.2],[-4.4,6.85]]){const l=Math.hypot(x,y),d=[-y/l*.17,x/l*.17];print.hang(P.myaku,[x+d[0],y+d[1]],[x-d[0],y-d[1]],.795,1.135,-.004);room.box(x,y,.79,.80,.2,.08,0xe9e6de)}
  // 16K画面。0.9mmピッチの素子で 13.82×3.89m。壁の左から0.4m。
  const A=outer[4],B=outer[5],len=Math.hypot(B[0]-A[0],B[1]-A[1]),at=u=>lerp(A,B,u/len),big=(r,k)=>{const s=k*.004;led.hang(r,at(.40),at(.40+13.824),1.62,1.62+3.888,.055+s)}
  room.wall(at(.36),at(14.264),1.58,5.55,.09,0x111214)
  for(let i=0;i<8;i++){const q=at(1.1+i*1.8),n=[-(B[1]-A[1])/len*.16,(B[0]-A[0])/len*.16];room.box(q[0]+n[0],q[1]+n[1],i%2?1.25:5.75,i%2?1.42:5.95,.36,.2,0x161618,0,0,Math.atan2(B[1]-A[1],B[0]-A[0]))}
  big(film.city,0)
  const wallL=[prologue.screen[0],prologue.south],wallR=[prologue.screen[1],prologue.south]
  // プロローグ。4Kの面と黒い枠。床は暗い。
  room.wall([wallL[0]-.05,-2.7],[wallR[0]+.05,-2.7],.62,3.36,.06,0x0d0e10);led.hang(film.opening,[wallR[0],-2.735],[wallL[0],-2.735],.70,.70+4.6*.5625,.01)
  room.wall([-25.7,-2.68],[-22.6,-2.68],2.3,3.7,.12,0x37383d);room.poly([[-18.1,-10.8],[-16.5,-9.2],[-14.97,-7.1],[-14.97,-2.68],[-25.7,-2.68],[-25.7,-3.3],[-23.55,-8.15],[-19.8,-12.4]],3.69,0x232428,0)

  const model=city(land,mobile)
  const solid=add(room.geometry(),mat.solid(),'館内の建築と展示');const town=add(land.geometry(),mat.solid(),'都市模型');add(glass.geometry(),mat.glass(),'ガラスの手すりとケース').renderOrder=3
  for(const [i,o] of groves(model,mat.solid).entries())add(o,null,i?'都市模型の人':'都市模型の樹木')
  const sheet=print.finish();textures.push(sheet.texture);add(sheet.geometry,mat.print(sheet.texture),'展示の文字と図').renderOrder=2
  const tex=new T.CanvasTexture(film.canvas);tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;textures.push(tex)
  const lit=led.finish();lit.texture.dispose();const show=add(lit.geometry,mat.screen(tex,.0036),'LEDの画面')
  // 二場面の切替えは大画面の四辺だけのUVを書き換える。
  const uv=lit.geometry.attributes.uv,pos=lit.geometry.attributes.position;let bigAt=-1
  {const w=world(...[at(.40)[0],1.62,at(.40)[1]]);for(let i=0;i<pos.count;i+=4)if(Math.hypot(pos.getX(i)-w[0],pos.getZ(i)-w[2])<.2&&Math.abs(pos.getY(i)-w[1])<.02){bigAt=i;break}}
  const swap=r=>{if(bigAt<0)return;[[0,1],[2,1],[2,3],[0,3]].forEach(([a,b],i)=>uv.setXY(bigAt+i,r[a],r[b]));uv.needsUpdate=true}
  // 走る列車と車。写真で動きは確認、速さと編成は推定。
  const box=new T.BoxGeometry();{const n=box.attributes.position.count;box.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));box.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))}
  const cars=new T.InstancedMesh(box,mat.solid(),18),tint=new T.Color();for(let i=0;i<18;i++)cars.setColorAt(i,tint.setHex(i<4?0xe8edf0:[0xb63a2e,0xe9e7e2,0x4f6f8c,0x2c2f33,0xc9b47a][i%5]).convertLinearToSRGB())
  add(cars,null,'都市模型の列車と車');cars.frustumCulled=false
  const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3()
  function traffic(t){
    for(let i=0;i<18;i++){
      const train=i<4,a=train?t*.055-i*.036:(i%2?1:-1)*t*.028+i*.449,f=train?model.track:model.lane,[x,y]=f(a),[u,w]=f(a+.004),o=train?0:(i%2?.045:-.045),d=[u-x,w-y],l=Math.hypot(...d)||1
      v.set(...world(x-d[1]/l*o,.83+(train?.365:.032),y+d[0]/l*o));const g=world(u,0,w),h=world(x,0,y);q.setFromEuler(e.set(0,Math.atan2(-(g[2]-h[2]),g[0]-h[0]),0));s.set(train?.29:.105,train?.075:.036,train?.085:.05);cars.setMatrixAt(i,m.compose(v,q,s))
    }
    cars.instanceMatrix.needsUpdate=true
  }
  traffic(0)
  for(const o of own)o.updateMatrix()
  // 昼夜の一巡は写真2方向の両場面を往復させる。周期100秒は推定。
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
  const tones=[[1.05,.06,1.0],[.28,.62,1.35],[1.15,.10,.14],[.16,1.05,.52]]
  let kept=null,shown=0
  function update(camera,seconds=0){
    const [x,y]=plan(camera.position.x,camera.position.z),near=(x/31)**2+(y/22)**2<1&&camera.position.y<F+8.6
    if(!kept)kept=openEntrance(solid.parent)
    // 館の外からは前室より奥が見えない。模型と細部は館内と入口前だけ描く。
    for(const o of own)if(o!==solid)o.visible=near
    solid.visible=near||(x/46)**2+(y/36)**2<1
    if(!near)return
    const c=((seconds%100)+100)%100,night=ease((c-50)/6)*(1-ease((c-94)/6))
    mat.cue.cityNight.value=night;mat.cue.cueTime.value=seconds%3600
    const k=seconds/12,i=Math.floor(k),f=ease((k-i-.8)/.2),a=tones[((i%4)+4)%4],b=tones[(((i+1)%4)+4)%4];mat.cue.stripTint.value.set(...a.map((n,j)=>n+(b[j]-n)*f))
    const scene=c>=24&&c<48?1:0;if(scene!==shown){shown=scene;swap(scene?film.doctor:film.city)}
    traffic(seconds)
  }
  function dispose(){
    if(kept)for(const [o,i,a] of kept){o.setMatrixAt(i,a);o.instanceMatrix.needsUpdate=true}
    kept=null;for(const t of textures)t.dispose()
  }
  return {floor:access,update,dispose,stats:()=>({solid:room.size,model:land.size,glass:glass.size,entrance:kept?.length})}
}
