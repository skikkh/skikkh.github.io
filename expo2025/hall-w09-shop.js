// 出口の通路、NATUREVERSE ショップ、入賞アイデアの回廊と屋外への口。
import {FLOOR,rooms,walls,ring,ringPoint,arches,gateway,solids,conch,span,inside} from './hall-w09-plan.js'
import {raise,vault,sector,portal,seeded,spotlight,roof,clamp,mix,yawOf,fin,archway,loft} from './hall-w09-build.js'
import {rect,ratio} from './hall-w09-type.js'
const pi=Math.PI,tau=2*pi,rad=pi/180,oak=[.64,.48,.34],rose=[.92,.79,.73]
export function shop({M,G,low}){
  passage(M.shop)
  store(M.shop,M,G,low)
  arcade(M.exit,M,G,low)
}
// 木の桟が並ぶ通路。
function passage(M){
  raise('passageS',null,[M,[.78,.66,.56]]);raise('spur',[M,rose],[M,rose],{hi:4.3})
  const w=walls.passageS.poly
  for(let i=1;i<w.length;i++){const a=w[i-1],b=w[i],l=span(a,b),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],m=Math.floor(l/.16),t=yawOf(a,b)
    for(let j=0;j<m;j++){const s=(j+.5)*l/m;M.box(a[0]+u[0]*s+n[0]*.15,1.72,a[1]+u[1]*s+n[1]*.15,.055,3.3,.06,[oak[0]*(.93+.1*((j*7)%3)/2),oak[1]*(.93+.1*((j*7)%3)/2),oak[2]*.96],fin.wood,t)}
    for(const y of [.3,1.7,3.2])M.box((a[0]+b[0])/2+n[0]*.13,y,(a[1]+b[1])/2+n[1]*.13,l,.05,.03,[.55,.4,.27],fin.wood,t)}
  M.plate([[-402.78,-106.6],[-401.92,-103.5],[-401.15,-99.5],[-400.7,-96.9],[-404.2,-97.8],[-408.3,-101.3],[-411,-101.5],[-408.2,-103.4],[-404.2,-102.2]],FLOOR+.004,[.62,.53,.44],fin.wood)
  for(const [x,z]of [[-402.2,-100.6],[-404.4,-99.3],[-406.6,-101.6]])spotlight(M,x,3.7,z,.4,1.1,0x2a2622)
}
function store(M,all,G,low){
  const rand=seeded(2087)
  M.plate([...rooms.shop.slice(0,-6),[-411.4,-115.2],[-412,-113.2],[-412.4,-109.6],[-412.15,-105.6],[-411.35,-102.2],[-410,-100.6]],FLOOR+.004,[.76,.66,.55],fin.wood)
  vault(M,[.93,.83,.81],sector(27,40),(x,z)=>Math.hypot(x-ring.x,z-ring.z)>11,{fine:low?.72:1})
  raise('shopW',null,[M,rose],{hi:3.3});raise('shopEnd',[M,rose],[all.exit,[.86,.66,.6]],{edge:oak})
  // 折れ線の木の門形。二枚の梁の間に丸棒と短い束を入れる。
  for(const [z,x0,x1]of [[-103.6,-404.55,-411.3],[-106.9,-404.4,-411.75],[-110.3,-404.95,-411.95],[-113.6,-405.1,-411.55]]){
    const h=[Math.min(4.1,roof(x1,z)-1.0),Math.min(4.75,roof((x0+x1)/2,z)-1)],c=[[x0,FLOOR],[x0,3.25],[x0-1.25,h[1]],[x1+1.5,h[1]],[x1,Math.min(3.2,h[0]+.4)],[x1,FLOOR]]
    for(const o of [-.13,.13])for(let i=1;i<c.length;i++){const [a,b]=c[i-1],[e,g]=c[i];for(const q of [0,.27]){const l=Math.hypot(e-a,g-b),nx=(g-b)/l,ny=-(e-a)/l,s=q*(x1<x0?1:-1);M.at((a+e)/2-nx*s*-1,(b+g)/2-ny*s*-1,z+o,0,Math.atan2(g-b,e-a));M.box(0,0,0,l+.05,.1,.055,oak,fin.wood)}}
    M.world()
    for(let i=1;i<c.length;i++){const [a,b]=c[i-1],[e,g]=c[i],l=Math.hypot(e-a,g-b),m=Math.max(1,Math.round(l/.7)),nx=(g-b)/l,ny=-(e-a)/l;for(let j=0;j<=m;j++){const x=mix(a,e,j/m)+nx*.135,y=mix(b,g,j/m)+ny*.135;M.at(x,y,z,0,Math.atan2(g-b,e-a));M.box(0,0,0,.09,.2,.2,[.6,.45,.3],fin.wood)}}
    M.world();for(const x of [mix(x0,x1,.24),mix(x0,x1,.72)]){spotlight(M,x,h[1]-.28,z,.2+x,.9,0x17171a);M.box(x+.4,h[1]-.36,z,.24,.34,.2,0x17171a,5)}
  }
  // 中央の両面棚。段ごとに違う品を並べる。
  const stock=(x,y,z,w,d,turn,kind,tone)=>{
    M.at(x,y,z,turn);const C=[[.83,.2,.17],[.16,.33,.62],[.93,.78,.3],[.24,.52,.42],[.95,.93,.9],[.13,.13,.15],[.76,.5,.68]]
    if(kind===0)for(let i=0;i<Math.floor(w/.19);i++){const k=C[(i+tone)%7],p=-w/2+.1+i*.19;M.drum(p,0,0,.072,.065,k,5,14);M.disc(p,.066,0,.05,C[(i+tone+3)%7],0,12);if(i%2){M.drum(p,.067,0,.072,.065,C[(i+tone+1)%7],5,14)}}
    else if(kind===1)for(let i=0;i<Math.floor(w/.26);i++)for(let j=0;j<4;j++){const p=-w/2+.14+i*.26;M.box(p,.014+j*.027,0,.22,.024,.28,C[(i*2+tone)%7],0);M.box(p,.028+j*.027,-.142,.21,.003,.004,[.95,.94,.92])}
    else if(kind===2)for(let i=0;i<Math.floor(w/.085);i++){const k=C[(i*3+tone)%7],g=.16+.05*((i*5)%3);M.box(-w/2+.045+i*.085,g/2,0,.07,g,.15,k,0);M.box(-w/2+.045+i*.085,g*.72,-.0765,.05,g*.24,.003,[.96,.95,.93])}
    else for(let i=0;i<Math.floor(w/.16);i++){const p=-w/2+.09+i*.16;M.lathe(p,0,[[.045,0],[.05,.02],[.05,.09],[.03,.12],[.018,.15],[.02,.175],[0,.178]],C[(i+tone)%7],i%2?5:0,12);M.lathe(p,0,[[.051,.03],[.051,.075]],[.96,.95,.9],0,12)}
    M.world()
  }
  const rack=(x,z,w,d,turn,levels,sides=[-1,1],h=1.72)=>{
    const c=Math.cos(turn),s=Math.sin(turn),q=(a,b)=>[x+c*a-s*b,z+s*a+c*b]
    for(const a of [-w/2,0,w/2])for(const b of [-d/2,d/2]){const [e,f]=q(a,b);M.box(e,h/2+FLOOR,f,.045,h,.045,oak,fin.wood,turn)}
    for(let i=0;i<levels;i++){const y=FLOOR+.24+i*(h-.32)/(levels-1);M.box(x,y,z,w+.04,.026,d,oak,fin.wood,turn);for(const g of sides){const [e,f]=q(0,g*d*.24);stock(e,y+.015,f,w-.12,d*.4,g>0?turn+pi:turn,(i+(g>0?1:0)+Math.round(x))%4<0?1:Math.abs((i+(g>0?1:0)+Math.round(x+z))%4),i*2+(g>0?3:0));const [e1,f1]=q(-w*.25,g*(d/2+.012));M.box(e1,y-.004,f1,.09,.045,.004,[.97,.96,.92],0,turn)}}
    M.box(x,FLOOR+h+.01,z,w+.06,.03,d+.03,oak,fin.wood,turn);const [e,f]=q(0,0);M.box(e,FLOOR+h-.02,f,w-.1,.012,.03,[1,.9,.7],fin.glow,turn)
  }
  rack(-408.2,-106.3,2.5,.72,pi/2+.06,4);rack(-408.35,-110.2,2.4,.72,pi/2-.02,4)
  // 内側（東）の壁棚、外側（西）の服掛けと棚。
  rack(-405.6,-107.4,3.4,.5,pi/2-.12,5,[1],2.15);rack(-405.75,-111.9,3.0,.5,pi/2+.1,5,[1],2.15)
  rack(-411.6,-109.0,1.9,.5,pi/2,4,[-1],1.5)
  const hanging=(x,z,l,turn)=>{
    const c=Math.cos(turn),s=Math.sin(turn);for(const a of [-l/2,l/2]){const p=[x+c*a,z+s*a];M.bar([p[0],FLOOR,p[1]],[p[0],1.72,p[1]],.018,0x2a2a2c,5,8);M.box(p[0],FLOOR+.02,p[1],.05,.03,.46,0x2a2a2c,5,turn)}M.bar([x-c*l/2,1.7,z-s*l/2],[x+c*l/2,1.7,z+s*l/2],.016,0x2a2a2c,5,8)
    const n=Math.floor(l/.11);for(let i=0;i<n;i++){const a=-l/2+.08+i*.11,k=[[.08,.08,.09],[.93,.92,.9],[.12,.13,.16],[.74,.13,.11],[.9,.89,.86],[.17,.22,.38]][(i>>1)%6];M.at(x+c*a,0,z+s*a,turn+pi/2);M.bar([0,1.7,0],[0,1.62,0],.004,0xb8babd,5,4);M.grid(8,8,(u,v)=>{const w=mix(.27,.235,v)+(v>.72?.12*(1-(v-.72)/.28):0),y=.92+v*.68+(v>.9?-.03*Math.abs(u-.5)*2:0);return [(u-.5)*2*w*(v>.94?.72:1),y,.012*Math.sin(u*14+i)+.012*Math.sin(v*5+i)]},k,0);M.world()}
  }
  hanging(-411.15,-104.4,1.7,pi/2+.18);hanging(-411.4,-111.7,1.5,pi/2-.1)
  // 会計台、カード端末、包装袋。
  M.at(-411.05,FLOOR,-113.35,pi/2-.18);M.box(0,.46,0,1.85,.92,.62,oak,fin.wood);M.box(0,.94,0,1.95,.04,.72,[.86,.77,.66],fin.wood);for(let i=0;i<14;i++)M.box(-.86+i*.132,.45,.315,.05,.86,.02,[.62,.46,.31],fin.wood);M.box(-.42,1.09,0,.34,.24,.03,0x1c1c1f,5,.2);M.box(-.42,.98,.02,.12,.05,.12,0x1c1c1f,5);M.box(.05,.985,.16,.1,.05,.16,0x26262a,5);for(let i=0;i<3;i++){M.box(.48+i*.13,1.13,-.08,.1,.32,.2,[[.95,.93,.9],[.84,.2,.17],[.95,.93,.9]][i]);M.cord([[.46+i*.13,1.29,-.08],[.48+i*.13,1.38,-.08],[.5+i*.13,1.29,-.08]],.005,0x2a2a2c,0,5,8)}M.world()
  // 「淡路島西海岸」の掲示を、出口側の壁と棚の上へ。
  const e=walls.shopEnd.poly,u=[(e[1][0]-e[0][0])/span(...e),(e[1][1]-e[0][1])/span(...e)],n=[u[1],-u[0]]
  for(const [s,y,w]of [[2.25,3.02,1.55]]){const x=e[0][0]+u[0]*s+n[0]*-.0,z=e[0][1]+u[1]*s;M.sign(x+n[0]*.1,y,z+n[1]*.1,[-u[0],-u[1]],w,w*ratio('awaji'),rect('awaji'),[.97,.95,.92])}
  for(const [d,y]of [[184,2.7],[170,2.78]]){const p=ringPoint(d,ring.r+.375),a=d*rad;M.sign(p[0],y,p[1],[Math.sin(a),-Math.cos(a)],1.15,1.15*ratio('awaji'),rect('awaji'),[.97,.95,.92])}
  // ガラスの引戸。片側へ寄せた状態。
  for(const [s,o]of [[.62,.13],[3.86,.13]]){const x=e[0][0]+u[0]*s+n[0]*-o,z=e[0][1]+u[1]*s+n[1]*-o,t=yawOf(...e);G.box(x,1.24,z,1.05,2.3,.012,[.36,.4,.42],.11,t);for(const a of [-.52,.52])M.box(x+u[0]*a,1.24,z+u[1]*a,.045,2.34,.045,0x77797d,5,t);for(const y of [.1,2.4])M.box(x,y,z,1.08,.05,.045,0x77797d,5,t)}
  if(!low)for(let i=0;i<6;i++){const a=mix(-411.0,-405.4,i/5);M.bar([a,4.45,-112.2],[a,4.45,-104.4],.012,0x2a2622,5,4)}
}
function arcade(M,all,G,low){
  const pink=[.93,.76,.72]
  M.plate([...Array.from({length:16},(_,i)=>ringPoint(-113-i*3.8,ring.r+.2)),[-411.7,-116.6],[-410,-118.95],[-408.35,-120.75],[-406.6,-122.35],[-405.1,-123.4],[-402.8,-124.55],[-401.3,-125.1],[-398.8,-125.6]],FLOOR+.005,[.5,.48,.46],fin.floor)
  for(const g of gateway.slice(1,3))M.plate([[-.5,0],[.5,0],[.4,2.3],[-.4,2.3]].map(([s,d])=>g.at(s*g.l,d)),.05,[.46,.45,.44],fin.floor)
  vault(M,[.86,.84,.83],sector(36,50),(x,z)=>Math.hypot(x-ring.x,z-ring.z)>10.9,{fine:low?.8:1.1,each:5})
  raise('arch3back',[M,pink],[M,pink],{hi:4.1})
  // 桃色の木桟天井。リングの壁から外側の骨組へ傾いて下る。
  const n=low?34:62
  for(let i=0;i<n;i++){
    const a=mix(-170,-113,i/(n-1))*rad,p=[ring.x+11.82*Math.cos(a),ring.z+11.82*Math.sin(a)],far=reach(a),y0=4.6,y1=3.95;if(far<.7)continue
    const q=[p[0]+far*Math.cos(a),p[1]+far*Math.sin(a)],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];M.at(c[0],(y0+y1)/2,c[1],a,Math.atan2(y1-y0,far));M.box(0,0,0,far+.1,.17,.034,pink,fin.wood)
  }
  M.world()
  for(const d of [.35,1.4,2.45]){const pts=[];for(let i=0;i<=30;i++){const a=mix(-170,-113,i/30)*rad,f=reach(a);if(f<d+.2)continue;const y=mix(4.6,3.95,d/f)+.12;pts.push([ring.x+(11.82+d)*Math.cos(a),y,ring.z+(11.82+d)*Math.sin(a)])}for(let i=1;i<pts.length;i++)M.bar(pts[i-1],pts[i],.03,[.35,.33,.33],5,6)}
  // 球継手の立体骨組。床の足元から天井へ。
  const lower=[],upper=[],steel=[.67,.66,.65]
  for(let i=0;i<=11;i++){const a=mix(-167,-116,i/11)*rad,f=reach(a);if(f<1)continue;const o=11.82+f;lower.push([ring.x+(o-.12)*Math.cos(a),i%2?2.35:2.9,ring.z+(o-.12)*Math.sin(a)]);upper.push([ring.x+(o-.75)*Math.cos(a),4.25,ring.z+(o-.75)*Math.sin(a)])}
  for(let i=0;i<upper.length;i++){M.orb(...upper[i],.085,.085,.085,steel,5,10,7);M.orb(...lower[i],.085,.085,.085,steel,5,10,7);M.bar(upper[i],lower[i],.036,steel,5,8);if(i){M.bar(upper[i-1],upper[i],.045,steel,5,8);M.bar(upper[i-1],lower[i],.034,steel,5,8);M.bar(lower[i-1],upper[i],.034,steel,5,8);M.bar(lower[i-1],[lower[i][0],lower[i][1],lower[i][2]],.04,steel,5,8)}}
  // 骨組を受ける低い台座。
  for(const [x,z,r]of solids.piers){M.lathe(x,z,[[r,FLOOR],[r,FLOOR+.3],[r-.05,FLOOR+.36],[0,FLOOR+.36]],[.6,.57,.53],0,28);let best=lower.map(p=>[Math.hypot(p[0]-x,p[2]-z),p]).sort((a,b)=>a[0]-b[0]).slice(0,3);for(const [,p]of best)M.bar([x,FLOOR+.36,z],p,.05,steel,5,9);M.orb(x,FLOOR+.42,z,.1,.1,.1,steel,5,12,8)}
  board(M,low)
}
// リング壁の法線方向に、外側の膜までの距離。
function reach(a){
  let r=11.82;for(;r<20;r+=.12){const x=ring.x+r*Math.cos(a),z=ring.z+r*Math.sin(a);if(!inside(rooms.corridorOut,x,z)&&r>12.1)break}
  return Math.min(3.3,r-11.82-.05)
}
// 黒い曲面の掲示壁。見出しと赤枠の入賞掲示を三段に並べる。
function board(M,low){
  const r=ring.r+.375,from=-164,to=-131
  const w=(to-from)*rad*r*.94,y=3.02,[u0,v0,u1,v1]=rect('contest'),h=w*ratio('contest')
  const point=(a,q=r)=>[ring.x+q*Math.cos(a),ring.z+q*Math.sin(a)]
  // 外から壁を見ると、右手は角度の小さい側になる。
  M.grid(28,1,(u,v)=>{const a=mix(to-1,from+1,u)*rad,[x,z]=point(a);return [x,y-h/2+v*h,z]},[1,1,1],fin.print,(u,v)=>[mix(u0,u1,u),mix(v0,v1,v)])
  const cols=8,rows=3
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=mix(to-2.2,from+2.2,i/(cols-1))*rad,q=1.94-j*.58,[x,z]=point(a,r+.02),t=a-pi/2;M.box(x,q,z,.46,.54,.04,[.86,.2,.15],0,t)
    const [e,f]=point(a,r+.052);M.sign(e,q,f,[Math.sin(a),-Math.cos(a)],.45,.53,rect('entry'+(i*3+j*2)%7),0xffffff)
  }
  for(let i=0;i<7;i++){const a=mix(to-2,from+2,i/6)*rad,[x,z]=point(a,r+.75);M.at(x,3.98,z,a-pi/2,0,.0);M.bar([0,0,0],[0,.3,0],.012,0x1d1d20,5,5);M.box(0,0,0,.3,.05,.2,0x17171a,5);M.box(0,-.028,0,.26,.008,.16,[.93,.98,1],fin.glow);M.world()}
}
