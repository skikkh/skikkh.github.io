// 2階「高原レストラン 水空 SUIKUU（スイクウ）」。入口の曲面壁、映像の廊下、円形の受付、客席、半個室。
// 見た目の根拠: 会期中の来店写真（2025年5月）、映像設計会社の竣工写真、空間賞の写真。並びの根拠は b84-dining-plan.js。
import {suikuu as P,curveLine,rooms,furniture,columns,left,rear,leftLength,rearLength} from './b84-dining-plan.js?v=230a'
import {floor,paint,glow,mix,plate,wall,annulus,disc,lamp,ringAt,inFrame,dice,innerWindow} from './b84-dining-kit.js?v=230a'
const roof=6.8,tau=2*Math.PI
export const leftMullions=[.08,1.05,2.08,3.12,4.12,5.05,6,6.97,7.97,8.97,9.95,10.95,11.95,12.95,13.95,14.9,15.92,16.9,17.88,18.87,19.9]
export const rearMullions=Array.from({length:14},(_,i)=>12.953+i*.988)

function passage(k,cells){
 const {quad,box,film,tube,mobile}=k,L=P.led,brown=paint(.27,.175,.135,-1),stone=paint(.36,.35,.345,1),white=paint(.63,.615,.59)
 plate(k,[[13.9,.47],...curveLine.slice(1),[P.led.x0,2.75],[P.led.x0,L.d],[L.x1,L.d],[L.x1,P.fins],[13.9,P.fins]],floor+.002,stone,8)
 plate(k,[[13.9,.47],...curveLine.slice(1),[P.led.x0,2.75],[P.led.x0,1.9],[L.x1,1.9],[L.x1,P.fins],[13.9,P.fins]],roof,brown,23)
 // 窓側の白い折り上げ天井
 quad([L.x1,7.18,.06],[L.x0,7.18,.06],[L.x0,7.18,1.9],[L.x1,7.18,1.9],paint(.62,.62,.61,-1),8);quad([L.x1,roof,1.9],[L.x0,roof,1.9],[L.x0,7.18,1.9],[L.x1,7.18,1.9],paint(.55,.55,.545));for(const x of [L.x0,L.x1])quad([x,floor,.06],[x,floor,1.9],[x,7.18,1.9],[x,7.18,.06],paint(.5,.5,.5))
 // 曲面の白壁。上端の間接照明は壁の上だけを明るくする。
 const c=curveLine
 wall(k,c,floor,6.2,white);wall(k,c,6.2,6.5,paint(.72,.695,.64));wall(k,c,6.5,6.7,paint(.86,.82,.72));wall(k,c,6.7,6.78,glow(1,.93,.76),4);wall(k,c,6.78,7.18,paint(.44,.44,.455))
 quad([13.9,floor,P.door[1]],[13.9,floor,P.fins+.3],[13.9,roof,P.fins+.3],[13.9,roof,P.door[1]],white);quad([13.9,6.4,.47],[13.9,6.4,P.door[1]],[13.9,roof,P.door[1]],[13.9,roof,.47],white);quad([13.9,floor,.47],[13.9,floor,P.door[0]],[13.9,6.4,P.door[0]],[13.9,6.4,.47],white)
 quad([c.at(-1)[0],floor,2.75],[L.x0,floor,2.75],[L.x0,roof,2.75],[c.at(-1)[0],roof,2.75],white);quad([L.x0,floor,2.75],[L.x0,floor,L.d],[L.x0,roof,L.d],[L.x0,roof,2.75],white)
 // 切文字。壁の丸みに沿わせて8枚に分ける。
 if(cells){
  const m=P.curve,r=m.r-.03,mid=Math.PI*1.2,wide=1.32/r,n=8,y0=floor+1.16,y1=y0+.432,[a,t,b,h]=cells.logo
  for(let i=0;i<n;i++){const at=j=>{const z=mid+wide/2-wide*j/n;return [m.x+r*Math.cos(z),m.d+r*Math.sin(z)]},[p,q]=[at(i),at(i+1)];quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],0xffffff,11,[a+(b-a)*i/n,t,a+(b-a)*(i+1)/n,h])}
 }
 // 映像面。左の長い面と突き当たりが角でつながる。
 const low=floor+.14,sea=glow(.2,.52,.42)
 box(L.x1,L.x0,floor,L.top,L.d-.32,L.d-.005,0x17181a,0,'');quad([L.x0,low,L.d],[L.x1,low,L.d],[L.x1,L.top,L.d],[L.x0,L.top,L.d],cells?0xffffff:sea,cells?5:4,cells?.land);quad([L.x1,low,L.d],[L.x1,low,P.fins],[L.x1,L.top,P.fins],[L.x1,L.top,L.d],cells?0xffffff:sea,cells?5:4,cells?.end)
 quad([L.x1,L.top,L.d],[L.x1,L.top,P.fins],[L.x1,roof,P.fins],[L.x1,roof,L.d],brown,23)
 // 映像面の足元の低い縁
 const g=P.kerb,kerb=paint(.25,.25,.245),shine=paint(.4,.47,.46,1);box(L.x1+g,L.x0,floor,floor+.13,L.d,L.d+g,kerb,8,'bkt');box(L.x1,L.x1+g,floor,floor+.13,L.d,P.fins,kerb,8,'bklt');quad([L.x1,floor+.13,L.d],[L.x0,floor+.13,L.d],[L.x0,floor+.13,L.d+g],[L.x1,floor+.13,L.d+g],shine,8);quad([L.x1,floor+.13,L.d+g],[L.x1+g,floor+.13,L.d+g],[L.x1+g,floor+.13,P.fins],[L.x1,floor+.13,P.fins],shine,8)
 // 右の硝子の縦板。1枚ずつ斜めに立ち、色は奥行きと高さで青緑から青へ移る。
 const step=mobile?.3:.155,from=P.gate[1]+.32,to=13.86,r=dice(4021),deep=[.03,.16,.2],green=[.08,.5,.42],blue=[.1,.4,.62],pale=[.3,.66,.62]
 quad([from,floor,P.fins+.3],[13.9,floor,P.fins+.3],[13.9,roof,P.fins+.3],[from,roof,P.fins+.3],paint(.03,.1,.12))
 for(let x=from,i=0;x<to;x+=step,i++){
  const w=.5+.5*Math.sin(x*1.35+.6),v=.5+.5*Math.sin(x*.72+2.1),a=[x,P.fins+.02],b=[x+step*1.35,P.fins+.17],q=(y,h,c)=>quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],glow(...c),4),j=.92+.12*r()
  const tone=(t)=>mix(mix(green,blue,w),pale,.32*v*t).map(z=>z*j)
  q(floor+.05,floor+.5,mix(deep,tone(.2),.45));q(floor+.5,floor+1.05,tone(.5));q(floor+1.05,floor+1.75,mix(tone(1),green,.35*v));q(floor+1.75,floor+2.2,mix(tone(.3),deep,.45));q(floor+2.2,roof,deep.map(z=>z*.7))
  quad([a[0]-.004,floor+.03,a[1]-.002],[a[0]+.006,floor+.03,a[1]-.002],[a[0]+.006,floor+2.45,a[1]-.002],[a[0]-.004,floor+2.45,a[1]-.002],glow(.3,.62,.56),4)
  if(!mobile)box(a[0]-.012,b[0],floor,floor+.035,a[1]-.012,a[1]+.05,0x7f8586,1,'bk')
 }
 // 受付への暗い木の枠
 const [g0,g1]=P.gate,dark=paint(.115,.07,.05),head=6.28
 for(const [x,e] of [[L.x1,g0],[g1,g1+.32]]){box(x,e,floor,roof,P.fins,P.fins+.04,dark,23,'kb')}
 box(g0,g1,head,roof,P.fins,P.fins+.04,dark,23,'k');for(const x of [g0,g1])quad([x,floor,P.fins],[x,floor,4.28],[x,head,4.28],[x,head,P.fins],dark,23);quad([g0,head,P.fins],[g1,head,P.fins],[g1,head,4.28],[g0,head,4.28],dark,23)
 // 入口わきの細い案内台
 k.post(4.85,3.86,floor,floor+.02,.15,paint(.5,.5,.5),1,.15,mobile?8:14);tube([4.85,floor,3.86],[4.85,floor+1.02,3.86],.012,0xb9bcbd,1,6);quad([4.7,floor+1,3.8],[5,floor+1,3.8],[5,floor+1.18,3.92],[4.7,floor+1.18,3.92],paint(.5,.62,.66),8)
 for(let x=3.4;x<13.6;x+=1.7){lamp(k,x,3.5,roof,.05);if(!mobile||x<7)k.quad([x+.6,roof-.004,2.5],[x+1.05,roof-.004,2.5],[x+1.05,roof-.004,2.95],[x+.6,roof-.004,2.95],paint(.25,.16,.12,-1),23);annulus(k,x+.35,3.1,.05,.09,roof-.004,roof-.012,paint(.5,.5,.5,-1),1,mobile?6:10)}
}

function bottles(k,x,d,rot,wide,y,tones,r){
 // 琥珀色の角瓶。棚の前から見える面だけ作る。
 k.within(x,d,rot,()=>{const n=k.mobile?2:4;for(let i=0;i<n;i++){if(r()<.16)continue;const u=-wide/2+wide*(i+.5)/n+(r()-.5)*.03,h=.15+.05*r(),t=tones[Math.floor(r()*tones.length)];k.box(u-.036,u+.036,y,y+h,-.035,.035,t,8,'kb');k.box(u-.013,u+.013,y+h,y+h+.055,-.013,.013,0x3a2a1c,8,'kb')}})
}
function reception(k,cells){
 const {quad,box,tube,within,mobile}=k,{x:cx,d:cd,r}=P.room,wood=paint(.245,.15,.095),seam=glow(.86,.62,.36),ceiling=paint(.2,.125,.08,-1),dark=paint(.075,.05,.038)
 disc(k,cx,cd,r+.1,floor+.003,paint(.17,.155,.145,1),8,mobile?18:32)
 plate(k,[[P.gate[0],P.fins],[P.gate[1],P.fins],[P.gate[1],4.7],[P.gate[0],4.7]],floor+.004,paint(.2,.185,.175,1),8);plate(k,[[P.gate[0],10.5],[P.gate[1],10.5],[P.gate[1],11],[P.gate[0],11]],floor+.004,paint(.24,.22,.2,1),8)
 // 天井と、折り上げた円形の映像
 const n=mobile?24:40,hole=1.62,lift=7.12
 annulus(k,cx,cd,hole,r+.5,roof,roof,ceiling,23,n);wall(k,ringAt(cx,cd,hole,n),roof,lift,glow(.62,.62,.78),4);disc(k,cx,cd,hole,lift,cells?0xffffff:glow(.25,.55,.85),cells?5:4,n,cells?.sky)
 for(const a of [.3,1.2,1.35,2.2,3,3.9,4.3,4.45,5.3])lamp(k,cx+2.45*Math.cos(a),cd+2.45*Math.sin(a),roof,.045)
 // 円い壁を木の板と細い光の線で割る。角度は +x から +d へ。
 const deg=Math.PI/180,put=a=>[cx+r*Math.cos(a*deg),cd+r*Math.sin(a*deg)],panel=(a,b,y=floor,h=roof,tone=wood,kind=23)=>{const p=put(a),q=put(b);quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],tone,kind)},slit=a=>{const p=put(a),t=a*deg,e=.012,i=.012;quad([p[0]+e*Math.sin(t)-i*Math.cos(t),floor+.1,p[1]-e*Math.cos(t)-i*Math.sin(t)],[p[0]-e*Math.sin(t)-i*Math.cos(t),floor+.1,p[1]+e*Math.cos(t)-i*Math.sin(t)],[p[0]-e*Math.sin(t)-i*Math.cos(t),roof-.02,p[1]+e*Math.cos(t)-i*Math.sin(t)],[p[0]+e*Math.sin(t)-i*Math.cos(t),roof-.02,p[1]-e*Math.cos(t)-i*Math.sin(t)],seam,4)}
 const gap=12.6,line=[34,48,62,90-gap]
 for(const s of [1,-1]){
  for(let i=0;i<3;i++){panel(s*line[i],s*line[i+1]);slit(s*(line[i+1]-(i===2?.6:0)))}
  panel(s*(90+gap),s*114);panel(s*114,s*127);slit(s*114)
  panel(s*(90-gap),s*(90+gap),6.28,roof)
 }
 // 裏から光る和紙調の板。左右の開口の反対側に続く。
 const paper=glow(.93,.74,.45),bar=paint(.2,.14,.09)
 for(let a=127;a<232;a+=15){panel(a,a+15,floor+.05,roof-.03,paper,4);const p=put(a);tube([p[0],floor,p[1]],[p[0],roof,p[1]],.016,bar,0,4,false);const q=put(a+15);tube([p[0]+.01,floor+1.02,p[1]],[q[0]+.01,floor+1.02,q[1]],.014,bar,0,4,false)}
 // 会計台の後ろの曲がった棚。6列で、中ほどに若い林の帯状の映像。
 const back=r+.42,at=(a,z)=>[cx+z*Math.cos(a*deg),cd+z*Math.sin(a*deg)],lit=glow(.86,.67,.38),tones=[0x8a4a16,0xa8641e,0xc98a34,0x6a3310,0xd9b06a],rnd=dice(6151),m=mobile?6:12
 for(let i=0;i<m;i++){const a=-33+66*i/m,b=-33+66*(i+1)/m,p=at(a,back),q=at(b,back),f=at(a,r+.02),g=at(b,r+.02);quad([p[0],5.05,p[1]],[q[0],5.05,q[1]],[q[0],roof,q[1]],[p[0],roof,p[1]],lit,4);quad([f[0],floor,f[1]],[g[0],floor,g[1]],[g[0],5.05,g[1]],[f[0],5.05,f[1]],dark,23)
  for(const y of [5.05,5.5,5.86,6.2,6.56]){quad([f[0],y,f[1]],[g[0],y,g[1]],[q[0],y,q[1]],[p[0],y,p[1]],paint(.36,.24,.14,1),23);quad([f[0],y-.025,f[1]],[g[0],y-.025,g[1]],[g[0],y,g[1]],[f[0],y,f[1]],dark)}
  if(cells){const [l,t,z,h]=cells.forest,c=[l+(z-l)*i/m,t,l+(z-l)*(i+1)/m,h];quad([f[0],5.54,f[1]],[g[0],5.54,g[1]],[g[0],5.82,g[1]],[f[0],5.82,f[1]],0xffffff,5,c)}
 }
 for(let i=0;i<=6;i++){const a=-33+11*i,p=at(a,r),q=at(a,back);quad([p[0],5.05,p[1]],[q[0],5.05,q[1]],[q[0],roof,q[1]],[p[0],roof,p[1]],dark);tube([p[0],5.05,p[1]],[p[0],roof,p[1]],.014,0x2a1c13,0,4,false);if(i<6)for(const y of [5.05,5.86,6.2]){const c=at(a+5.5,r+.2);bottles(k,c[0],c[1],(a+5.5)*deg-Math.PI/2,.5,y,tones,rnd)}}
 // 荒い石の会計台
 const {x0,x1,d0,d1}=P.counter,rock=[paint(.53,.4,.215),paint(.485,.36,.185),paint(.55,.425,.24)]
 for(let i=0;i<3;i++){const a=d0+(d1-d0)*i/3+.015,b=d0+(d1-d0)*(i+1)/3-.015;box(x0,x0+.09,floor+.02,floor+.97,a,b,rock[i],15,'b')}
 for(const d of [d0,d1-.09])box(x0+.1,x1-.04,floor+.02,floor+.97,d,d+.09,rock[1],15,'b')
 box(x1-.04,x1,floor,floor+.97,d0,d1,dark,23,'bt');box(x0-.06,x1+.06,floor+.97,floor+1.035,d0-.08,d1+.08,paint(.4,.265,.15),23)
 for(const d of [6.35,6.75,7.5]){k.within(5.3,d,Math.PI/2,()=>{quad([-.12,floor+1.04,.05],[.12,floor+1.04,.05],[.12,floor+1.17,-.03],[-.12,floor+1.17,-.03],0x141518,8);box(-.05,.05,floor+1.035,floor+1.06,-.05,.06,0x2a2b2e,8,'b')})}
 k.post(5.28,8.75,floor+1.035,floor+1.1,.08,0x241a14,8,.16,mobile?7:12);{const r=dice(77);for(let i=0;i<(mobile?4:9);i++){const a=i*2.4,h=.35+.3*r(),p=[5.28+.24*Math.cos(a)*h,floor+1.09+h,8.75+.34*Math.sin(a)*h];tube([5.28,floor+1.07,8.75],p,.006,0x4a3322,0,4,false,.003);if(!mobile)for(let j=0;j<4;j++)k.ball(p[0]+(r()-.5)*.12,p[1]-.16*r(),p[2]+(r()-.5)*.12,.013,0xe9d8d2,0,.013,4)}}
 // 光る板の前の低い長椅子
 box(.6,1.12,floor+.3,floor+.42,7.32,8.78,paint(.16,.11,.09),8);for(const d of [7.42,8.6])box(.66,1.06,floor,floor+.3,d,d+.07,dark,1,'bt');tube([.68,floor+.55,7.32],[.68,floor+.55,8.78],.075,paint(.16,.11,.09),8,mobile?6:10)
}

// ---- 客席 ----
const oak=paint(.62,.47,.32,1),oakSide=paint(.55,.41,.27),seat=paint(.33,.36,.38,1),felt=paint(.44,.44,.43)
export function oakChair(k,x,d,rot){
 k.within(x,d,rot,()=>{
  const {box,quad,mobile}=k,y=floor
  box(-.225,.225,y+.42,y+.47,-.21,.22,seat,0,'b')
  if(mobile){for(const s of [-1,1]){quad([s*.23,y,-.2],[s*.23,y,.24],[s*.23,y+.66,.24],[s*.23,y+.62,-.2],oakSide)}quad([-.24,y+.64,.23],[.24,y+.64,.23],[.24,y+.76,.25],[-.24,y+.76,.25],oakSide);return}
  for(const s of [-1,1]){box(s*.235-.018,s*.235+.018,y,y+.63,-.21,-.175,oakSide,0,'tb');box(s*.235-.018,s*.235+.018,y,y+.66,.2,.238,oakSide,0,'tb');quad([s*.235-.03,y+.645,-.24],[s*.235+.03,y+.645,-.24],[s*.24+.03,y+.67,.2],[s*.24-.03,y+.67,.2],oak);quad([s*.235+s*.03,y+.62,-.24],[s*.24+s*.03,y+.64,.2],[s*.24+s*.03,y+.67,.2],[s*.235+s*.03,y+.645,-.24],oakSide)}
  // 腕まで回る丸い背
  const p=[[-.27,.17],[-.17,.27],[0,.3],[.17,.27],[.27,.17]];for(let i=0;i<4;i++){const [a,b]=[p[i],p[i+1]];quad([a[0],y+.63,a[1]],[b[0],y+.63,b[1]],[b[0]*1.03,y+.76,b[1]+.02],[a[0]*1.03,y+.76,a[1]+.02],oakSide)}
 })
}
function table(k,f,round){
 const {box,quad,post,mobile}=k,y=floor+.72
 if(round){disc(k,f.x,f.d,.58,y+.032,oak,23,mobile?10:20);wall(k,ringAt(f.x,f.d,.58,mobile?10:20),y,y+.032,oakSide);post(f.x,f.d,floor,y,.035,0x3b3d3f,1,.035,6);post(f.x,f.d,floor,floor+.02,.3,0x3b3d3f,1,.26,mobile?8:14);return}
 k.within(f.x,f.d,f.rot,()=>{box(-f.a,f.a,y,y+.032,-.4,.4,oak,23,'b');box(-f.a,f.a,y-.03,y,-.36,.36,oakSide,0,'tb');for(const s of [-1,1]){box(s*(f.a-.17)-.03,s*(f.a-.17)+.03,floor,y-.03,-.03,.03,0x3b3d3f,1,'tb');box(s*(f.a-.17)-.03,s*(f.a-.17)+.03,floor,floor+.025,-.3,.3,0x3b3d3f,1,'b')}})
}
const local=(f,a,b)=>[f.x+a*Math.cos(f.rot)-b*Math.sin(f.rot),f.d+a*Math.sin(f.rot)+b*Math.cos(f.rot)]
const draw={
 round4(k,f){table(k,f,true);for(let i=0;i<4;i++){const a=f.rot+i*Math.PI/2;oakChair(k,f.x+.62*Math.cos(a),f.d+.62*Math.sin(a),a-Math.PI/2)}},
 oak4(k,f){table(k,f);for(const s of [-1,1])for(const u of [-.36,.36])oakChair(k,...local(f,u,s*.55),f.rot+(s>0?0:Math.PI))},
 window4(k,f){draw.oak4(k,f)},
 bench2(k,f){k.within(f.x,f.d,0,()=>{k.box(-.35,.35,floor+.72,floor+.752,.02,.72,oak,23,'b');k.box(-.33,.33,floor+.69,floor+.72,.05,.69,oakSide,0,'tb');k.box(-.03,.03,floor,floor+.69,.34,.4,0x3b3d3f,1,'tb');k.box(-.2,.2,floor,floor+.02,.17,.57,0x3b3d3f,1,'b')});oakChair(k,f.x,f.d-.28,Math.PI)},
 navy(k,f){const n=paint(.07,.1,.17),t=paint(.08,.115,.19,1);k.box(f.x-f.a,f.x+f.a,floor+.1,floor+.44,f.d-.26,f.d+.28,t,8,'kb');k.box(f.x-f.a,f.x+f.a,floor+.44,floor+.95,f.d+.12,f.d+.28,n,8,'kb');k.box(f.x-f.a,f.x+f.a,floor,floor+.1,f.d-.2,f.d+.28,0x141518,0,'kbt')},
 booth(k,f){
  // 円い背の高い長椅子。外側は木の縦桟、内側は灰色の張り地で、1か所だけ開く。
  k.within(f.x,f.d,f.rot,()=>{
   const {quad,post,mobile}=k,n=mobile?14:28,from=.62,to=tau-.62,y=floor,slat=paint(.42,.25,.13),gap=paint(.16,.09,.05),h=1.08
   const o=ringAt(0,0,1.4,n,from,to),m=ringAt(0,0,1.24,n,from,to),s=ringAt(0,0,.76,n,from,to)
   for(let i=0;i<n;i++){const q=(p,a,b,t,kind=0)=>quad([p[i][0],a,p[i][1]],[p[i+1][0],a,p[i+1][1]],[p[i+1][0],b,p[i+1][1]],[p[i][0],b,p[i][1]],t,kind);q(o,y+.06,y+h-.16,slat,13);q(o,y,y+.06,gap);q(o,y+h-.16,y+h,felt);q(m,y+.44,y+h,felt);q(s,y+.1,y+.44,felt)
    const top=(a,b,z,t)=>quad([a[i][0],z,a[i][1]],[a[i+1][0],z,a[i+1][1]],[b[i+1][0],z,b[i+1][1]],[b[i][0],z,b[i][1]],t);top(o,m,y+h,paint(.5,.5,.49,1));top(m,s,y+.44,paint(.48,.48,.47,1))}
   for(const a of [from,to])quad([.76*Math.cos(a),y,.76*Math.sin(a)],[1.4*Math.cos(a),y,1.4*Math.sin(a)],[1.4*Math.cos(a),y+h,1.4*Math.sin(a)],[.76*Math.cos(a),y+.6,.76*Math.sin(a)],slat,13)
   disc(k,0,0,.55,y+.75,oak,23,mobile?10:20);wall(k,ringAt(0,0,.55,mobile?10:20),y+.71,y+.75,oakSide);post(0,0,y,y+.71,.05,0x2f3133,1,.05,8);post(0,0,y,y+.02,.32,0x2f3133,1,.28,12)
  })
 },
 tree(k,f){
  const {tube,quad,post,mobile}=k,r=dice(Math.round(f.x*100+f.d*37)+9000),y=floor;post(f.x,f.d,y,y+.42,.24,paint(.34,.33,.32),0,.28,mobile?7:12)
  for(let i=0;i<3;i++){const a=i*2.1+r(),p=[f.x+.12*Math.cos(a),y+1.15,f.d+.12*Math.sin(a)],q=[f.x+.55*Math.cos(a),y+2.1+.3*r(),f.d+.55*Math.sin(a)];tube([f.x,y+.4,f.d],p,.022,0x4e4034,0,5,false,.018);tube(p,q,.018,0x4e4034,0,5,false,.008)}
  leaves(k,f.x,y+2.42,f.d,.85,.66,mobile?60:190,r,[[.09,.2,.07],[.14,.28,.09],[.06,.14,.05],[.2,.36,.13]])
 },
 island(k,f){
  // 曲線の植え込み。白樺の幹、苔、丸い石。
  const {tube,ball,mobile}=k,r=dice(3307),y=floor,n=mobile?16:30,s=f.b/f.a,edge=ringAt(0,0,f.a,n).map(([a,b])=>[f.x+a,f.d+b*s])
  wall(k,edge,y,y+.16,paint(.6,.58,.54));disc(k,f.x,f.d,f.a,y+.16,paint(.2,.24,.1,1),15,n,undefined,s);wall(k,edge.map(([a,b])=>[f.x+(a-f.x)*1.01,f.d+(b-f.d)*1.01]),y+.004,y+.03,glow(.95,.8,.55),4)
  for(let i=0;i<(mobile?6:13);i++){const a=i*2.4,q=.35+.55*r();ball(f.x+f.a*.8*q*Math.cos(a),y+.17,f.d+f.b*.85*q*Math.sin(a),.11+.13*r(),paint(.42+.1*r(),.41,.37),15,.09+.08*r(),mobile?6:8)}
  for(let i=0;i<7;i++){const a=i*2.4+.4,q=.2+.5*r(),x=f.x+f.a*q*Math.cos(a),d=f.d+f.b*q*Math.sin(a),top=y+2.72,z=[x+(r()-.5)*.3,top,d+(r()-.5)*.3];tube([x,y+.14,d],z,.045,paint(.6,.57,.5),0,mobile?5:8,false,.03)
   if(!mobile)for(let j=0;j<5;j++){const t=.12+.8*r(),p=[0,1,2].map(e=>[x,y+.14,d][e]+(z[e]-[x,y+.14,d][e])*t);k.box(p[0]-.047,p[0]+.047,p[1],p[1]+.018,p[2]-.047,p[2]+.047,0x3a342c,0,'tb')}
   leaves(k,z[0],y+1.9+.5*r(),z[2],.5,.5,mobile?12:42,r,[[.2,.36,.1],[.3,.48,.16],[.13,.26,.08]])}
  leaves(k,f.x,y+.34,f.d,f.a*.8,.16,mobile?30:110,r,[[.12,.24,.07],[.22,.36,.1],[.3,.42,.16]])
 },
 kitchen(k,f){
  // 客席に面した開いた厨房の台。中は写真で見える棚と明かりまで。
  const {box,quad,mobile}=k,y=floor,l=f.x-f.a,r=f.x+f.a,a=f.d-f.b,b=f.d+f.b,dark=paint(.2,.13,.09);box(l,r,y,y+1,a,b,dark,13,'bt');box(l-.05,r,y+1,y+1.05,a-.05,b+.05,paint(.34,.23,.15),23,'b')
  for(let i=0;i<(mobile?2:5);i++){const d=a+.5+i*1.25;for(let j=0;j<4;j++)k.post(l+.28,d+j*.03,y+1.05+j*.02,y+1.07+j*.02,.12,0xe7e3da,8,.13,mobile?6:10)}
 },
 meeting(k,f){
  const {box,mobile}=k,y=floor+.72;k.within(f.x,f.d,f.rot,()=>{const n=mobile?1:7,t=[paint(.64,.48,.32,1),paint(.57,.41,.26,1),paint(.68,.53,.37,1)];for(let i=0;i<n;i++)for(let j=0;j<(mobile?1:4);j++){const a=-2.05+4.1*i/n,b=-.5+1/(mobile?1:4)*j;k.quad([a,y+.05,b],[a+4.1/n,y+.05,b],[a+4.1/n,y+.05,b+1/(mobile?1:4)],[a,y+.05,b+1/(mobile?1:4)],t[(i*5+j*3)%3],23)}box(-2.05,2.05,y,y+.05,-.5,.5,oakSide,23,'tb');for(const u of [-1.5,1.5])box(u-.05,u+.05,floor,y,-.3,.3,oakSide,23,'tb')})
  for(const s of [-1,1])for(let i=0;i<5;i++)oakChair(k,...local(f,-1.64+.82*i,s*.66),f.rot+(s>0?0:Math.PI))
 }
}
// 葉のかたまり。小さな四角を散らす。
export function leaves(k,x,y,d,a,h,n,r,tones){
 for(let i=0;i<n;i++){const t=tau*r(),q=Math.sqrt(r()),z=2*r()-1,s=k.mobile?.1:.055+.035*r(),e=r()*tau,c=tones[i%tones.length],p=[x+a*q*Math.cos(t)*Math.sqrt(1-z*z*.7),y+h*z,d+a*q*Math.sin(t)*Math.sqrt(1-z*z*.7)],u=[s*Math.cos(e),s*(r()-.5),s*Math.sin(e)],v=[-s*.5*Math.sin(e),s*(.3+.4*r()),s*.5*Math.cos(e)]
  k.quad(p.map((w,j)=>w-u[j]),p.map((w,j)=>w-v[j]),p.map((w,j)=>w+u[j]),p.map((w,j)=>w+v[j]),paint(...c),0)}
}

function dining(k,cells,open){
 const {quad,box,tube,post,within,mobile}=k,list=rooms.dining,ground=paint(.44,.4,.355,1),dark=paint(.045,.045,.05,-1),lined=P.kitchen,R=P.relief
 plate(k,[...list],floor+.002,ground,8)
 // 壁際のすき間を埋める床の縁
 inFrame(k,left,()=>{quad([0,floor,.0],[leftLength,floor,.0],[leftLength,floor,.35],[0,floor,.35],ground);innerWindow(k,leftMullions,4.2,6.5,7.16,paint(.5,.5,.5,0,true),{glass:open})})
 inFrame(k,rear,()=>{quad([12.59,floor,0],[rearLength,floor,0],[rearLength,floor,.35],[12.59,floor,.35],ground);innerWindow(k,rearMullions,4.2,6.5,7.16,paint(.5,.5,.5,0,true),{glass:open});box(12.49,12.93,floor,7.9,.02,.06,paint(.5,.49,.47),0,'k');box(25.81,rearLength,floor,7.9,.02,.06,paint(.5,.49,.47),0,'k')
  if(!open)quad([12.86,4.26,.02],[25.7,4.26,.02],[25.7,7.1,.02],[12.86,7.1,.02],paint(.5,.56,.6))})
 if(!open)inFrame(k,left,()=>quad([.08,4.26,.02],[19.9,4.26,.02],[19.9,7.1,.02],[.08,7.1,.02],paint(.5,.56,.6)))
 // 窓際は現しの黒い天井。銀色の管、照明の棒。
 const high=8.3,edge=[[-6.6,22.95],rear.put(13.04,.02),rear.put(rearLength,.02),left.put(P.privateRoom.a0-.1,.02),left.put(P.privateRoom.a0-.1,P.privateRoom.deep+.12),[-3,9.4]]
 plate(k,edge,high,dark);for(const f of [left,rear])inFrame(k,f,()=>quad([f===left?0:12.49,7.16,.05],[f===left?P.privateRoom.a0:rearLength,7.16,.05],[f===left?P.privateRoom.a0:rearLength,high,.05],[f===left?0:12.49,high,.05],paint(.2,.2,.205)))
 const silver=paint(.5,.5,.5,0,true),n=mobile?7:12;for(const [p,q,r] of [[[-5.6,7.72,11.2],[-13.2,7.72,14.2],.27],[[-5.8,7.6,14.4],[-12,7.6,17.2],.24],[[-5.7,7.75,17.8],[-9.6,7.75,20.2],.27],[[-10.5,7.75,12.9],[-8.2,7.75,18.8],.2]])tube(p,q,r,silver,21,n,false)
 for(const [p,q] of [[[-6.2,7.05,10.6],[-13.6,7.05,13.8]],[[-6,7.05,16.2],[-11.6,7.05,17.9]],[[-6,7.05,19.8],[-8.8,7.05,20.7]]]){tube(p,q,.018,0x17181a,0,4,false);for(let i=0;i<(mobile?3:6);i++){const t=(i+.5)/(mobile?3:6),c=p.map((v,j)=>v+(q[j]-v)*t);post(c[0],c[2],c[1]-.24,c[1]-.03,.035,0x17181a,0,.035,6);disc(k,c[0],c[2],.03,c[1]-.242,0xfff0d6,4,6);if(!mobile)tube([c[0],c[1],c[2]],[c[0],high,c[2]],.006,0x17181a,0,3,false)}}
 // 木の桟を並べた天井
 const cover=[[-6.6,22.95],[-3,9.4],[.1,9.4],[.1,10.95],[lined,10.95],[lined,22.95]],wide=mobile?.6:.3,slat=paint(.5,.39,.27),under=paint(.44,.33,.225,-1),xAt=d=>-6.6+3.6*Math.max(0,Math.min(1,(22.95-d)/13.55));plate(k,cover,7.42,dark)
 for(let d=9.55;d<22.9;d+=wide){const a=xAt(d),b=d<10.95?.1:lined;box(a,b,6.98,7.1,d-.02,d+.02,slat,0,'tb');quad([a,6.98,d-.02],[b,6.98,d-.02],[b,6.98,d+.02],[a,6.98,d+.02],under)}
 {const r=dice(9091);for(let i=0;i<(mobile?14:34);i++){const x=-4.6+17.4*r(),d=11.6+10.6*r();lamp(k,x,d,6.98,.045)
  }for(let i=0;i<(mobile?6:16);i++){const x=-4+16*r(),d=12.4+9.6*r(),y=6.35+.35*r(),s=.22+.16*r(),t=r()*tau;annulus(k,x,d,0,s,y,y-.05,paint(.66,.74,.77),8,mobile?6:9);if(!mobile)tube([x,y,d],[x,6.98,d],.0025,0x8f9496,1,3,false)}}
 // 奥の壁。白い霧の下に青緑の山が重なり、縁が裏から光る。
 const x0=-6.9,x1=9.5,m=mobile?22:56,ridge=[[.62,.42,.11,.9,.2],[.4,.5,.1,1.35,1.4],[.2,.42,.08,1.9,2.6]].map(([y,,a,w,p])=>x=>floor+.95+y*1.35+a*(Math.sin(x*w*.55+p)+.55*Math.sin(x*w*1.1+p*2.1))),hue=[paint(.62,.66,.665),paint(.33,.46,.5),paint(.17,.3,.27)]
 quad([x0,floor,R],[x1,floor,R],[x1,7.42,R],[x0,7.42,R],paint(.66,.655,.64))
 for(let j=0;j<3;j++)for(let i=0;i<m;i++){const a=x0+(x1-x0)*i/m,b=x0+(x1-x0)*(i+1)/m,z=R-.03-.04*j,f=ridge[j];quad([a,floor+.9,z],[b,floor+.9,z],[b,f(b),z],[a,f(a),z],hue[j]);quad([a,f(a),z-.004],[b,f(b),z-.004],[b,f(b)+.035,z+.012],[a,f(a)+.035,z+.012],glow(.95,.93,.84),4)}
 for(let j=0;j<2;j++)for(let i=0;i<m;i++){const g=x=>6.62-.3*j+.1*Math.sin(x*.8+j*1.7),a=x0+(x1-x0)*i/m,b=x0+(x1-x0)*(i+1)/m,z=R-.05-.05*j;quad([a,g(a),z],[b,g(b),z],[b,7,z],[a,7,z],paint(.68-.04*j,.675-.04*j,.66-.04*j))}
 // 奥の右の木の壁と、閉じた扉2枚。ここから先は店の裏側。
 const cedar=paint(.4,.27,.17);quad([x1,floor,R],[lined,floor,R],[lined,7.42,R],[x1,7.42,R],cedar,13);quad([x1,floor,R-.14],[x1,floor,R],[x1,7,R],[x1,7,R-.14],cedar);for(const a of [10.2,12.1]){box(a,a+.95,floor,floor+2.1,R-.02,R,paint(.34,.225,.14),23,'kb');box(a+.8,a+.84,floor+.9,floor+1.2,R-.06,R-.03,0xb8b5ae,1)}
 // 右の壁と、開いた厨房の窓口
 const f=furniture.find(f=>f.kind==='kitchen'),a=f.d-f.b,b=f.d+f.b,y0=floor+1.02,y1=floor+2.2
 for(const [p,q] of [[10.95,a],[b,R]])quad([lined-.12,floor,p],[lined-.12,floor,q],[lined-.12,7.42,q],[lined-.12,7.42,p],cedar,13);quad([lined-.12,y1,a],[lined-.12,y1,b],[lined-.12,7.42,b],[lined-.12,7.42,a],cedar,13)
 const inner=lined+.75;quad([inner,y0,a],[inner,y0,b],[inner,y1,b],[inner,y1,a],paint(.42,.37,.3));quad([lined-.12,y1,a],[inner,y1,a],[inner,y1,b],[lined-.12,y1,b],glow(.8,.68,.48),4);quad([f.x+f.a,y0,a],[inner,y0,a],[inner,y0,b],[f.x+f.a,y0,b],paint(.45,.45,.45,1),1);for(const d of [a,b])quad([lined-.12,y0,d],[inner,y0,d],[inner,y1,d],[lined-.12,y1,d],paint(.3,.24,.18))
 for(const y of [y0+.42,y0+.78]){box(inner-.26,inner,y,y+.02,a+.1,b-.1,paint(.32,.22,.14),23,'r');if(!mobile)for(let d=a+.35;d<b-.3;d+=.42)k.post(inner-.13,d,y+.02,y+.13,.05,0xe4dfd4,8,.06,7)}
 // 受付の側の壁（受付・廊下の裏）。写真に面がないため、向かいと同じ木の壁で閉じる。
 const g=P.gate,back=10.95,plain=paint(.42,.295,.19);quad([g[1],floor,back],[lined,floor,back],[lined,7.42,back],[g[1],7.42,back],plain,13);quad([.1,floor,back],[g[0],floor,back],[g[0],7.42,back],[.1,7.42,back],plain,13);quad([g[0],6.28,back],[g[1],6.28,back],[g[1],7.42,back],[g[0],7.42,back],plain,13)
 for(const x of g)quad([x,floor,10.72],[x,floor,back],[x,6.28,back],[x,6.28,10.72],paint(.115,.07,.05),23);quad([g[0],6.28,10.72],[g[1],6.28,10.72],[g[1],6.28,back],[g[0],6.28,back],paint(.115,.07,.05),23)
 quad([.1,floor,back],[.1,floor,6.4],[.1,7.42,6.4],[.1,7.42,back],plain,13);{const p=left.put(P.privateRoom.a1-2.9,P.privateRoom.deep+.12);quad([.1,floor,6.4],[p[0],floor,p[1]],[p[0],7.42,p[1]],[.1,7.42,6.4],plain,13);plate(k,[[-3,9.4],[.1,9.4],[.1,6.4],p,left.put(P.privateRoom.a0-.1,P.privateRoom.deep+.12)],7.1,paint(.5,.49,.47,-1))}
}
function privateRoom(k,cells){
 const {quad,box,within,ball,tube,mobile}=k,{a0,a1,deep,door}=P.privateRoom,y=floor,top=6.85,wood=paint(.5,.36,.235),white=paint(.64,.63,.6,-1)
 inFrame(k,left,()=>{
  quad([a0,y+.003,.05],[a1,y+.003,.05],[a1,y+.003,deep+.12],[a0,y+.003,deep+.12],paint(.42,.38,.335,1),8);quad([a0,top,.05],[a1,top,.05],[a1,top,deep],[a0,top,deep],white);box(a0+.7,a1-.7,top-.09,top-.05,.8,deep-.8,white,0,'t');quad([a0+.72,top-.02,.82],[a1-.72,top-.02,.82],[a1-.72,top-.02,deep-.82],[a0+.72,top-.02,deep-.82],glow(.92,.88,.78),4)
  quad([a0,top,.05],[a1,top,.05],[a1,7.16,.05],[a0,7.16,.05],white)
  for(const a of [a0,a1])quad([a,y,.04],[a,y,deep],[a,7.1,deep],[a,7.1,.04],wood,23);const [p,q]=door
  for(const z of [deep,deep+.12]){quad([a0-.1,y,z],[p,y,z],[p,7.42,z],[a0-.1,7.42,z],wood,23);quad([q,y,z],[a1,y,z],[a1,7.42,z],[q,7.42,z],wood,23);quad([p,6.2,z],[q,6.2,z],[q,7.42,z],[p,7.42,z],wood,23)}
  quad([p,6.2,deep],[q,6.2,deep],[q,6.2,deep+.12],[p,6.2,deep+.12],wood);for(const a of [p,q])quad([a,y,deep],[a,y,deep+.12],[a,6.2,deep+.12],[a,6.2,deep],wood);quad([a0-.1,y,.04],[a0-.1,y,deep+.12],[a0-.1,7.42,deep+.12],[a0-.1,7.42,.04],wood,23)
  // 引き込んだ木の引き戸
  box(q+.03,q+1.02,y+.01,6.18,deep-.05,deep-.015,paint(.45,.32,.205),23);box(q+.08,q+.1,y+.85,y+1.2,deep-.075,deep-.05,0xb8b5ae,1)
  // 突き当たりの額。高原の風景の絵。
  k.within(a0+.07,1.9,Math.PI/2,()=>{box(-.62,.62,y+1.15,y+1.95,.0,.05,paint(.6,.58,.54),0,'k');quad([-.46,y+1.28,-.004],[.46,y+1.28,-.004],[.46,y+1.82,-.004],[-.46,y+1.82,-.004],cells?0xffffff:paint(.2,.4,.5),cells?2:0,cells?.end)})
  // 青い硝子の吊り飾り
  for(const [a,b,h,s] of [[14.6,1.5,2.28,.24],[15.4,2.1,2.4,.3],[16.1,1.55,2.2,.27],[16.9,2.05,2.34,.23]]){ball(a,y+h,b,s,paint(.3,.6,.74),16,.07,mobile?8:12);for(const o of [-.12,.12])tube([a+o,y+h,b],[a+o,top,b],.002,0x6d7275,1,3,false)}
 })
}
function pillar(k,[x,d,r,type]){
 const {box,post,mobile}=k;if(type==='mesh'){box(x-r,x+r,floor,7.42,d-r,d+r,paint(.42,.43,.45),21,'tb');return}
 post(x,d,floor,type==='grey'?8.3:7,r,type==='grey'?paint(.42,.425,.43):paint(.33,.28,.235),type==='grey'?0:13,r,mobile?10:20)
}
export function suikuuRooms(k,cells,open){
 passage(k,cells);reception(k,cells);dining(k,cells,open);privateRoom(k,cells)
 for(const f of furniture)if(f.x<22)draw[f.kind]?.(k,f)
 for(const c of columns)if(c[0]<22)pillar(k,c)
}
export {pillar}
