// 2階「近畿大学水産研究所」。青い波の受付、水槽3台の通路、客席、格子の席、酒瓶のカウンター。
// 見た目の根拠: 施工会社の納入写真（開業前後）と来店写真。水槽の寸法は保守会社の公表値。並びの根拠は b84-dining-plan.js。
import {kindai as P,rooms,furniture,columns,right,north,upper as floor} from './b84-dining-plan.js?v=230a'
import {paint,glow,mix,plate,wall,annulus,disc,lamp,ringAt,inFrame,dice,shards,within as inside} from './b84-dining-kit.js?v=230a'
import {pillar} from './b84-dining-suikuu.js?v=230a'
const roof=7,tau=2*Math.PI
export const rightMullions=[.58,1.52,2.52,3.47,4.45,5.43,6.42,7.43,8.4,9.35,10.33,11.3,12.27,13.25,14.23,15.2,16.17,17.13,18.08,19.03,20.02,20.97,21.97]
const marble=[paint(.72,.73,.74,1),paint(.64,.655,.67,1),paint(.3,.31,.33,1),paint(.2,.21,.23,1),paint(.14,.15,.17,1),paint(.4,.41,.43,1)]

// 波の浮き彫り。段ごとに板をずらして重ね、上ほど光を受けて明るい筋が出る。a は壁沿い、手前が -b。
function waves(k,a0,a1,b0,b1,seed){
 const {quad,mobile}=k,r=dice(seed),row=.31,wide=mobile?1.3:.86,deep=[.018,.035,.2],lit=[.16,.38,.72]
 for(let j=0,y=b0;y<b1-.02;j++,y+=row){const h=Math.min(b1,y+row),t=Math.max(0,(y-b0)/(b1-b0)-.45)/.55
  for(let a=a0-(j%2?wide*.5:0);a<a1;a+=wide){const l=Math.max(a0,a),e=Math.min(a1,a+wide);if(e-l<.05)continue
   const u=.02+.05*r(),v=.02+.05*r(),c=mix(deep,lit,t*(.35+.65*r()));quad([l,y,-u],[e,y,-v],[e,h,-v*.3],[l,h,-u*.3],paint(...c),22)
   if(!mobile){quad([l,y,-u],[e,y,-v],[e,y,0],[l,y,0],paint(.01,.015,.08));const n=t>.05?4:1;for(let i=0;i<n;i++){const s=y+row*(.2+.7*i/n);quad([l,s,-u-.004],[e,s+.03*(r()-.5),-v-.004],[e,s+.012+.03*(r()-.5),-v-.004],[l,s+.014,-u-.004],paint(...mix(c,[.35,.62,.95],t*.75)))}}
  }}
}
// 横長の映像面。3枚の継ぎ目は印刷の側にある。
function screen(k,l,r,y,h,cell){k.box(l-.09,r+.09,y-.07,h+.07,-.1,.02,paint(.02,.025,.06),8,'k');k.quad([l,y,-.105],[r,y,-.105],[r,h,-.105],[l,h,-.105],cell?0xffffff:glow(.12,.5,.76),cell?5:4,cell)}

function reception(k,cells){
 const {quad,box,within,tube,mobile}=k,w=P.wall,area=[[w,.6],right.put(.9,.12),right.put(P.rear,.12),right.put(P.rear,P.open),[25.3,8.1],[w,7.9]]
 plate(k,area,roof,paint(.04,.055,.12,-1),8)
 // 天井の波打つ鏡に散る明るい映り込み
 {const r=dice(701);for(let i=0;i<(mobile?26:90);i++){const x=w+3.4*r(),d=1.4+6*r();if(!inside(area,x,d))continue;const a=.05+.13*r(),b=.012+.03*r(),t=r()*tau,p=(u,v)=>[x+u*Math.cos(t)-v*Math.sin(t),roof-.004,d+u*Math.sin(t)+v*Math.cos(t)];quad(p(-a,-b),p(a*.4,-b*1.6),p(a,b),p(-a*.5,b*1.3),glow(...mix([.05,.12,.3],[.3,.62,.85],r()*r())),4)}}
 for(let d=1.6;d<7.6;d+=.95)quad([w,roof-.006,d],[w+.012+(d*.866),roof-.006,d],[w+.012+(d*.866),roof-.006,d+.012],[w,roof-.006,d+.012],paint(.015,.02,.05,-1))
 // 広間側の壁（x=23.2）。戸口の上と奥に波、長い映像面。
 within(w,0,Math.PI/2,()=>{const [e,f]=P.door;waves(k,.72,e,floor,roof,1187);waves(k,f,7.9,floor,roof,1193);waves(k,e,f,6.2,roof,1201);quad([.6,floor,.0],[e,floor,0],[e,roof,0],[.6,roof,0],paint(.02,.035,.2));quad([f,floor,0],[7.9,floor,0],[7.9,roof,0],[f,roof,0],paint(.02,.035,.2));quad([e,6.2,0],[f,6.2,0],[f,roof,0],[e,roof,0],paint(.02,.035,.2));screen(k,3.72,7.52,5.32,6.2,cells?.tunaB)
  // 出口の緑の灯
  box(2.3,2.7,6.3,6.5,-.1,-.04,glow(.25,.75,.42),4,'k')})
 // 窓側の壁。受付台の後ろに映像面、その上に羽板の入った窪みが2つ。
 inFrame(k,right,()=>within(0,P.relief,Math.PI,()=>{const l=-P.rear,r=-.95;quad([l,floor,.005],[r,floor,.005],[r,roof,.005],[l,roof,.005],paint(.02,.035,.2));waves(k,l,r,floor,roof,2239);screen(k,-6.05,-2.25,5.2,6.08,cells?.tunaA)
  for(const [a,b] of [[-6.6,-5.7],[-5.62,-4.1]]){box(a,b,6.2,6.72,-.1,-.005,paint(.02,.035,.16),0,'fk');box(a+.02,b-.02,6.68,6.7,-.09,-.03,glow(.9,.86,.95),4);for(let i=0;i<(mobile?3:6);i++)box(a+.03,b-.03,6.23+i*.45/(mobile?3:6),6.25+i*.45/(mobile?3:6)+.03,-.06,-.02,paint(.03,.05,.22),0,'kb')}
  for(const a of [-6.9,-3.6,-1.75])box(a,a+.42,6.72,6.92,-.5,-.1,0x141518,8)}))
 // 奥の壁
 inFrame(k,right,()=>within(P.rear,P.open,-Math.PI/2,()=>waves(k,0,P.open-P.relief,floor,roof,3301)))
 inFrame(k,right,()=>{const a=P.rear,tone=paint(.23,.215,.2);quad([a,floor,P.open],[a+.1,floor,P.open],[a+.1,roof,P.open],[a,roof,P.open],tone);quad([a+.1,floor,.2],[a+.1,floor,P.open],[a+.1,roof,P.open],[a+.1,roof,.2],tone,22)})
 // 曲がった水色の左官の受付台。戸口側の端が丸く壁へ回り込む。
 inFrame(k,right,()=>{const [a0,a1]=P.counter,plaster=paint(.3,.52,.6),top=paint(.42,.64,.7,1),n=mobile?6:12,turn=ringAt(a0+.95,1.05,.95,n,Math.PI/2,Math.PI*1.12),out=[[a1-.45,2],...turn],nook=ringAt(a0+.95,1.05,.42,n,Math.PI/2,Math.PI*1.12),innerLine=[[a1-.45,1.47],...nook];wall(k,out,floor,floor+1.02,plaster);wall(k,innerLine,floor,floor+1.02,paint(.18,.33,.4))
  for(let i=0;i<out.length-1;i++)quad([out[i][0],floor+1.02,out[i][1]],[out[i+1][0],floor+1.02,out[i+1][1]],[innerLine[i+1][0],floor+1.02,innerLine[i+1][1]],[innerLine[i][0],floor+1.02,innerLine[i][1]],top);for(const [p,q] of [[out[0],innerLine[0]],[out.at(-1),innerLine.at(-1)]])quad([p[0],floor,p[1]],[q[0],floor,q[1]],[q[0],floor+1.02,q[1]],[p[0],floor+1.02,p[1]],plaster)
  for(const [a,s] of [[6.3,.17],[5.75,.1]]){quad([a-s,floor+1.04,1.72],[a+s,floor+1.04,1.72],[a+s,floor+1.04+s*1.25,1.84],[a-s,floor+1.04+s*1.25,1.84],0x15171a,8)}})
 // 戸口の内側の順番受付の機械
 {const x=22.78,d=1.82;box(x-.13,x+.13,floor,floor+.09,d-.15,d+.15,0x17181a,8,'b');box(x-.03,x+.03,floor+.09,floor+1.15,d-.03,d+.03,0x17181a,1,'tb');box(x-.09,x+.09,floor+.82,floor+.98,d-.09,d+.09,0xd9dadb,8);within(x-.05,d,-Math.PI/2,()=>quad([-.15,floor+1.12,-.02],[.15,floor+1.12,-.02],[.15,floor+1.32,.05],[-.15,floor+1.32,.05],cells?0xffffff:0xcfd6dc,cells?5:0,cells?.terminal))}
}

function aquarium(k,cells){
 const {quad,box,within,tube,ball,mobile}=k,x=P.tank,[w,deep,tall]=P.tankSize,base=paint(.52,.415,.34,1),grey=paint(.57,.5,.43,1),y0=floor+.98,y1=y0+tall,water=glow(.085,.15,.235),[l0,l1,d0,d1]=P.low,far=17.2
 // 導入の板から水槽3台、上の羽板まで。左の壁に沿う。
 within(x,0,Math.PI/2,()=>{
  // a は奥行き d、手前（通路側）が -b
  quad([7.9,floor,0],[P.tanks[0]-.12,floor,0],[P.tanks[0]-.12,6.72,0],[7.9,6.72,0],grey,22);box(7.88,far,floor,floor+.02,-.02,0,0x101114,0,'kb')
  if(cells)quad([8.0,floor+1.05,-.02],[8.98,floor+1.05,-.02],[8.98,floor+2.2,-.02],[8.0,floor+2.2,-.02],0xffffff,7,cells.intro)
  P.tanks.forEach((a,i)=>{const b=a+w,end=i<2?P.tanks[i+1]:far
   quad([a-.12,floor,0],[b+.12,floor,0],[b+.12,y0,0],[a-.12,y0,0],base,23);quad([b+.12,floor,0],[end-.12,floor,0],[end-.12,6.72,0],[b+.12,6.72,0],grey,22)
   for(const [p,q] of [[a-.12,a],[b,b+.12]])quad([p,y0,0],[q,y0,0],[q,6.72,0],[p,6.72,0],grey);quad([a,y0,0],[b,y0,0],[b,y0,deep],[a,y0,deep],paint(.68,.61,.54,1));for(const p of [a,b])quad([p,y0,0],[p,y0,deep],[p,y1,deep],[p,y1,0],glow(.08,.15,.24),4)
   quad([a,y0,deep],[b,y0,deep],[b,y1,deep],[a,y1,deep],water,4);quad([a,y1,0],[b,y1,0],[b,y1,deep],[a,y1,deep],glow(.55,.68,1),4)
   // 木目の腰板の上端と、中央で二分された横羽板。
   const mid=(a+b)/2,trim=paint(.58,.49,.42),pitch=(6.7-y1-.02)/(mobile?5:13)
   const strip=(lo,hi,z,c)=>quad([a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],c)
   strip(y0-.018,y0,-.004,0x423934)
   box(a-.02,b+.02,y1+.02,6.7,-.03,.02,paint(.23,.19,.18),0,'k')
   for(let j=0;j<(mobile?5:13);j++){
    const y=y1+.02+pitch*j
    quad([a,y,-.032],[b,y,-.032],[b,y+.55*pitch,-.06],[a,y+.55*pitch,-.06],trim)
   }
   quad([mid-.012,y1+.02,-.062],[mid+.012,y1+.02,-.062],[mid+.012,6.7,-.062],[mid-.012,6.7,-.062],trim)
   // 底砂の明暗。魚種・展示物は各槽への対応が確定するまで配置しない。
   const r=dice(4400+i*37),gravel=[0x99837e,0xe4d5bf,0x706674,0xc8ad9f]
   for(let j=0;j<(mobile?18:90);j++){
    const u=a+.02+(w-.04)*r(),z=.02+(deep-.04)*r(),s=.006+.01*r()
    quad([u-s,y0+.002,z],[u,y0+.004,z-s*.7],[u+s,y0+.006,z],[u,y0+.003,z+s*.7],gravel[j%4])
   }
   if(cells&&!i)quad([a+.18,y0+.4,deep-.01],[a+1.2,y0+.4,deep-.01],[a+1.2,y0+.636,deep-.01],[a+.18,y0+.636,deep-.01],0xffffff,5,cells.plate)
   k.pane(a,b,y0,y1,-.002)
   if(i<2){box(b+.24,b+.56,floor+1.3,floor+1.76,-.025,0,paint(.07,.09,.25),8,'k');quad([b+.29,floor+1.56,-.028],[b+.51,floor+1.56,-.028],[b+.51,floor+1.7,-.028],[b+.29,floor+1.7,-.028],paint(.6,.42,.3));for(let j=0;j<3;j++)quad([b+.29,floor+1.36+.05*j,-.028],[b+.5-.04*j,floor+1.36+.05*j,-.028],[b+.5-.04*j,floor+1.375+.05*j,-.028],[b+.29,floor+1.375+.05*j,-.028],paint(.6,.64,.75))}
  })
 })
 quad([P.wall,floor,7.9],[x,floor,7.9],[x,roof,7.9],[P.wall,roof,7.9],grey,22);quad([x,floor,far],[23.5,floor,far],[23.5,roof,far],[x,roof,far],grey)
 // 右の低い壁、柱、黒い網
 const slate=paint(.23,.235,.26),rail=floor+.98;box(l0,l1,floor,rail,d0,d1,slate,22,'b');quad([l0+.02,rail+.004,d0],[l0+.055,rail+.004,d0],[l0+.055,rail+.004,d1],[l0+.02,rail+.004,d1],glow(1,.96,.95),4)
 const posts=[d0+.1,d0+2.85,d0+5.6,d1-.1];for(const d of posts)box((l0+l1)/2-.05,(l0+l1)/2+.05,rail,6.72,d-.05,d+.05,paint(.13,.13,.15),1,'tb')
 const net=(q,p,rows,cols,from)=>{const at=(i,j)=>{const t=i/cols,z=j/rows;return [(l0+l1)/2-.06-.1*Math.sin(z*3.1)*Math.sin(t*3.1),6.62-(6.62-from(t))*z,q+(p-q)*t+.06*Math.sin(z*7+t*4)]};for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)for(const [a,b,c,e] of [[i,j,i+1,j+1],[i+1,j,i,j+1]]){const [m,n]=[at(a,b),at(c,e)],s=.0055;quad([m[0],m[1]-s,m[2]],[n[0],n[1]-s,n[2]],[n[0],n[1]+s,n[2]],[m[0],m[1]+s,m[2]],0x0c0d10)}}
 net(posts[0],posts[1],mobile?8:18,mobile?9:22,t=>rail+.05+1.25*t*t);net(posts[1],posts[2],mobile?6:14,mobile?9:22,t=>rail+.06);net(posts[2],posts[3],mobile?6:14,mobile?9:20,t=>rail+.06)
 // 波の天井と、両脇の鏡の帯
 const c0=x,c1=l1-.02,n=mobile?26:70;for(let i=0;i<n;i++){const a=7.9+(far-7.9)*i/n,b=7.9+(far-7.9)*(i+1)/n,m=mobile?1:3;for(let j=0;j<m;j++){const p=c0+(c1-c0)*j/m,q=c0+(c1-c0)*(j+1)/m,h=(d,z)=>roof-.02-.035*Math.sin(d*7.5+z*2.6+.9*Math.sin(d*2.1+z)),s=.5+.5*Math.sin(a*7.5+p*2.6+.9*Math.sin(a*2.1+p));quad([p,h(a,p),a],[q,h(a,q),a],[q,h(b,q),b],[p,h(b,p),b],paint(...mix([.2,.34,.46],[.6,.8,.88],s),-1))}}
 for(const z of [c0+.002,c1-.002]){quad([z,6.72,7.9],[z,6.72,far],[z,roof,far],[z,roof,7.9],paint(.24,.42,.52),21)}
 quad([l0-.02,6.7,7.9],[l1+.02,6.7,7.9],[l1+.02,6.7,far],[l0-.02,6.7,far],paint(.1,.1,.11,-1));quad([l1,6.7,7.9],[l1,6.7,far],[l1,roof+.02,far],[l1,roof+.02,7.9],paint(.09,.085,.085))
 // 泡の硝子玉の吊り飾り。1か所に寄せて垂らす。
 {const r=dice(6621),cx=(x+l0)/2,cd=10.6;disc(k,cx,cd,.13,roof-.07,glow(.2,.25,1),4,mobile?8:14);for(let i=0;i<(mobile?14:42);i++){const a=r()*tau,q=.34*Math.sqrt(r()),s=.025+.055*r(),y=roof-.3-1.02*r()*(1-.45*q/.34),u=cx+q*Math.cos(a),v=cd+q*1.35*Math.sin(a);ball(u,y,v,s,i%3?paint(.62,.76,.86):paint(.2,.4,.95),16,s,mobile?5:8);if(!mobile)quad([u-.001,y+s,v],[u+.001,y+s,v],[u+.001,roof-.05,v],[u-.001,roof-.05,v],0x9fb2bd)}}
 // 受付側の角に浮く銀色の魚
 {const cx=24.4,cd=8.35,y=6.22,s=.62,at=(u,v,z)=>[cx+z*s,y+v*s,cd-u*s],silver=paint(.5,.52,.54,0,true),dark=paint(.2,.22,.27,0,true),pr=[[-.5,.02],[-.32,.11],[-.05,.155],[.2,.12],[.42,.03]];for(let i=0;i<4;i++)for(let j=0;j<(mobile?6:10);j++){const m=mobile?6:10,[a,r0]=pr[i],[b,r1]=pr[i+1],f=(u,r,t)=>at(u,r*Math.sin(t),r*.62*Math.cos(t)),t=tau*j/m,e=tau*(j+1)/m;quad(f(a,r0,t),f(b,r1,t),f(b,r1,e),f(a,r0,e),Math.sin(t+.3)>.1?dark:silver,1)}
  k.tri(at(.4,0,0),at(.62,.21,0),at(.5,0,0),dark,1);k.tri(at(.4,0,0),at(.62,-.21,0),at(.5,0,0),dark,1);k.tri(at(-.02,.15,0),at(.16,.27,0),at(.1,.14,0),dark,1);k.tri(at(.05,-.14,0),at(.2,-.26,0),at(.16,-.13,0),dark,1);tube(at(0,.15,0),[cx,roof,cd],.003,0x9fb2bd,1,3,false)}
}

const ash=paint(.66,.5,.33,1),ashSide=paint(.55,.4,.25),walnut=paint(.4,.305,.23),black=paint(.075,.072,.075,1),leather=paint(.06,.06,.064)
export function ashChair(k,x,d,rot){
 k.within(x,d,rot,()=>{
  const {box,quad,mobile}=k,y=floor
  box(-.21,.21,y+.42,y+.465,-.2,.2,black,8,'b')
  if(mobile){for(const s of [-1,1])quad([s*.2,y,-.18],[s*.2,y,.22],[s*.2,y+.8,.26],[s*.2,y+.42,-.18],ashSide);for(const h of [.6,.74])quad([-.2,y+h,.24],[.2,y+h,.24],[.2,y+h+.05,.25],[-.2,y+h+.05,.25],ashSide);return}
  for(const s of [-1,1]){box(s*.195-.016,s*.195+.016,y,y+.43,-.19,-.158,ashSide,0,'tb');box(s*.195-.016,s*.195+.016,y,y+.8,.19,.222,ashSide,0,'b')}
  for(const h of [.545,.65,.755])box(-.18,.18,y+h,y+h+.038,.196,.214,ashSide,0,'lr')
  box(-.18,.18,y+.375,y+.42,-.185,-.17,ashSide,0,'lrtb')
 })
}
const local=(f,a,b)=>[f.x+a*Math.cos(f.rot)-b*Math.sin(f.rot),f.d+a*Math.sin(f.rot)+b*Math.cos(f.rot)]
function top(k,l,r,a,b){const y=floor+.7;k.box(l,r,y,y+.03,a,b,ash,23,'b');k.box(l+.02,r-.02,y-.025,y,a+.02,b-.02,ashSide,0,'tb');const m=(l+r)/2,n=(a+b)/2;k.box(m-.03,m+.03,floor,y-.025,n-.03,n+.03,0x18191b,8,'tb');k.box(m-.24,m+.24,floor,floor+.015,n-.24,n+.24,0x18191b,8,'b')}
// 卓上端末の縁と暗い表示面。画面の内容は描かない。
function ware(k,a,b,turn=0){k.within(a,b,turn,()=>{
 const y=floor+.73
 const panel=(w,t,z,c)=>k.quad([-w,y+t,-.02+t*.45+z],[w,y+t,-.02+t*.45+z],[w,y+.155-t,-.02+(.155-t)*.45+z],[-w,y+.155-t,-.02+(.155-t)*.45+z],c,8)
 panel(.12,0,0,0x101216)
 if(k.mobile)return
 for(const z of [-.002,.002])panel(.109,.011,z,0x263342)
 // 端末の横の黒い盆。回転後も幅70cmの天板内に収める。
 k.box(.14,.34,y,y+.012,-.05,.08,0x201e1d,8,'b')
 k.post(.185,.015,y+.012,y+.085,.035,0xe9e5dc,8,.03,7)
 k.post(.255,.01,y+.012,y+.075,.022,0xe9e5dc,8,.02,6)
 k.post(.307,.02,y+.012,y+.07,.018,0xcfc6b5,8,.016,6)
})}
const draw={
 sofa2(k,f){k.within(f.x,f.d,f.rot,()=>{top(k,-.36,.36,-.52,.16);ware(k,-.12,-.36)});ashChair(k,...local(f,0,.42),f.rot)},
 sofa(k,f){k.within(f.x,f.d,f.rot,()=>{k.box(-f.a,f.a,floor+.08,floor+.43,-.27,.27,leather,8,'kbf');k.quad([-f.a,floor+.43,-.27],[f.a,floor+.43,-.27],[f.a,floor+.43,.27],[-f.a,floor+.43,.27],black,8);k.quad([f.a,floor+.08,.27],[-f.a,floor+.08,.27],[-f.a,floor+.43,.27],[f.a,floor+.43,.27],leather,8);k.box(-f.a,f.a,floor+.43,floor+.92,-.29,-.17,leather,8,'b')})},
 low(k,f){k.within(f.x,f.d,f.rot,()=>{k.box(-f.a,f.a,floor,floor+1.02,-f.b,f.b,walnut,13,'tb');k.box(-f.a,f.a,floor+1.02,floor+1.05,-f.b,f.b,paint(.47,.365,.275,1),23,'b')})},
 ash4(k,f){k.within(f.x,f.d,f.rot,()=>{top(k,-.7,-.005,-.35,.35);top(k,.005,.7,-.35,.35);ware(k,-.05,0,Math.PI/2)});for(const s of [-1,1])for(const u of [-.35,.35])ashChair(k,...local(f,u,s*.52),f.rot+(s>0?0:Math.PI))},
 desk(k,f){const {box,quad}=k,l=f.x-f.a,r=f.x+f.a,a=f.d-f.b,b=f.d+f.b;box(l,r,floor,floor+1.03,a,b,walnut,13,'tb');box(l,r,floor+1.03,floor+1.06,a,b,ash,23,'b');box(l+.2,l+.5,floor+1.06,floor+1.17,a+.2,a+.42,0xe6e6e4,8,'b')},
 barStools(k,f){for(let i=0;i<5;i++){const x=f.x-1.36+.68*i;k.box(x-.19,x+.19,floor+.66,floor+.72,f.d-.17,f.d+.17,leather,8);k.box(x-.19,x+.19,floor+.72,floor+1.05,f.d-.2,f.d-.16,leather,8,'b');for(const s of [-1,1])for(const t of [-1,1])k.box(x+s*.16-.012,x+s*.16+.012,floor,floor+.66,f.d+t*.14-.012,f.d+t*.14+.012,0x1b1c1f,8,'tb');if(!k.mobile)k.box(x-.15,x+.15,floor+.24,floor+.26,f.d+.13,f.d+.15,0x1b1c1f,8)}},
 bar(k,f){
  // 青い光の筋が入るカウンターと、上の酒瓶・グラスの吊り棚、奥の棚
  const {box,quad,post,mobile}=k,l=f.x-f.a,r=f.x+f.a,a=f.d-f.b,b=f.d+f.b,y=floor;box(l,r,y,y+1,a+.12,b,paint(.05,.06,.075),13,'tb');quad([l,y+.72,a+.115],[r,y+.72,a+.115],[r,y+.95,a+.115],[l,y+.95,a+.115],glow(.08,.3,.5),4);box(l-.05,r+.05,y+1,y+1.05,a-.02,b+.04,ash,23,'b')
  const s=l+.75,e=r-.75,p=y+1.95,q=y+2.72;box(s,s+.32,p,q,a+.1,b,paint(.6,.45,.3),23);box(e-.32,e,p,q,a+.1,b,paint(.6,.45,.3),23);for(const h of [p+.34,q-.03])box(s+.32,e-.32,h,h+.03,a+.1,b,paint(.45,.33,.22),23,'lr');for(const x of [s+.05,e-.27])quad([x,p+.05,a+.095],[x+.22,p+.05,a+.095],[x+.22,q-.05,a+.095],[x,q-.05,a+.095],glow(.95,.82,.6),4)
  // 吊り棚の両端は照明付きの一瓶用の枠。正面のラベルは無地。
  const bottle=(x,z,h,H,w,c)=>{
   if(mobile){
    quad([x-w,h,z],[x+w,h,z],[x+w,h+.58*H,z],[x-w,h+.58*H,z],c,8)
    quad([x-w,h+.58*H,z],[x+w,h+.58*H,z],[x+.32*w,h+.78*H,z],[x-.32*w,h+.78*H,z],c,8)
    quad([x-.32*w,h+.78*H,z],[x+.32*w,h+.78*H,z],[x+.32*w,h+H,z],[x-.32*w,h+H,z],c,8)
    const label=z-.002
    quad([x-.8*w,h+.07*H,label],[x+.8*w,h+.07*H,label],[x+.8*w,h+.4*H,label],[x-.8*w,h+.4*H,label],0xefe3cf,8)
   }else{
    // 隣り合う段の境界に蓋を作らず、外周だけをつなぐ。
    const profile=[[0,1],[.07,1],[.4,1],[.58,1],[.78,.32],[1,.32]]
    const edge=t=>profile.map(([u,r])=>[x+w*r*Math.cos(t),h+H*u,z+w*r*Math.sin(t)])
    let prev=edge(0)
    for(let j=1;j<=6;j++){
     const next=edge(tau*j/6)
     for(let m=0;m<5;m++)quad(prev[m],prev[m+1],next[m+1],next[m],m===1?0xefe3cf:c,8)
     prev=next
    }
    disc(k,x,z,.32*w,h+H,c,8,6)
   }
  }
  for(const x of [s+.16,e-.16])bottle(x,a+(mobile?.091:.029),p+.055,.46,.064,0x132e7c)
  const n=mobile?4:10
  for(let i=0;i<n;i++){
   const x=s+.32+(e-s-.64)*(i+.5)/n
   bottle(x,a+.16,p+.37,.32,Math.min(.042,(e-s-.64)*.44/n),0x232150)
   if(!mobile){
    post(x,f.d,p+.12,p+.2,.03,0xc9d4d8,16,.022,7)
    post(x,f.d,p+.2,p+.338,.004,0xc9d4d8,16,.004,4)
    disc(k,x,f.d,.026,p+.338,0xc9d4d8,16,6)
   }
  }
  const back=32.72;quad([28,floor,back],[32.4,floor,back],[32.4,roof,back],[28,roof,back],paint(.2,.125,.075),22);for(const h of [1.15,1.5]){box(28.5,31.9,y+h,y+h+.03,back-.3,back,ashSide,23,'k');const m=mobile?6:15;for(let i=0;i<m;i++)post(28.7+3*i/(m-1),back-.16,y+h+.03,y+h+.28,.036,[0x3a2413,0x22331f,0x7a4a1c,0xd4cfc0,0x40201c][i%5],8,.02,mobile?5:7)}box(28.5,31.9,y,y+.95,back-.5,back,paint(.13,.1,.08),13,'kb');quad([28.6,y+1.13,back-.31],[31.8,y+1.13,back-.31],[31.8,y+1.15,back-.31],[28.6,y+1.15,back-.31],glow(1,.75,.42),4)
 },
 stall(k,f){
  // 木の格子で仕切った4人席。通路側は開く。
  const {box,quad,mobile}=k,l=f.x-f.a,r=f.x+f.a,a=f.d-f.b,b=f.d+f.b,y=floor,oak=paint(.62,.41,.22),shade=paint(.46,.29,.15),h=2.55;for(const d of [a,b-.06])for(const x of [l,r-.1])box(x,x+.1,y,y+h,d,d+.06,oak,0,'b');box(l,r,y+h-.1,y+h,a,a+.06,oak,0);box(l,r,y+h-.1,y+h,b-.06,b,oak,0);box(l,l+.06,y+2.12,y+2.2,a,b,oak,0)
  const n=mobile?8:22;for(let i=0;i<n;i++){const x=l+.14+(r-l-.3)*i/n;box(x,x+.04,y,y+2.42,a+.01,a+.045,shade,0,'tb')}
  k.within(f.x+.15,f.d,Math.PI/2,()=>{top(k,-.35,.35,-.72,0);top(k,-.35,.35,.01,.72);ware(k,0,-.5)});for(const s of [-1,1]){const d=f.d+s*.86;box(f.x-.6,f.x+1.0,y+.1,y+.43,d-.24,d+.24,leather,8,'b');box(f.x-.6,f.x+1.0,y+.43,y+.95,d+s*.2-.05,d+s*.2+.05,leather,8,'b')}
 }
}

function dining(k,cells){
 const {quad,box,tube,post,within,mobile}=k,list=rooms.kindai,dark=paint(.085,.075,.075,-1),charcoal=paint(.2,.19,.185,1),far=P.tank
 // 床: 通路と受付は三角の大理石調、客席は濃い灰色の石目。
 const stone=[[P.wall,.6],right.put(.9,.12),right.put(P.rear,.12),right.put(P.rear,P.open),right.put(P.rear+.1,P.open),[25.12,8.1],[25.12,17.2],[far,17.2],[far,7.9],[P.wall,7.9]]
 plate(k,stone,floor+.001,marble[3],8);shards(k,stone,(x,d)=>inside(stone,x,d),floor+.004,mobile?.85:.52,marble,1861)
 const field=[[25.12,8.1],right.put(P.rear+.1,P.open),right.put(P.rear+.1,.02),right.put(22.4,.02),north.put(16.1,.02),[27.9,32.95],[27.9,23.6],[23.5,23.6],[23.5,17.2],[25.12,17.2]];plate(k,field,floor+.001,charcoal,15)
 {const r=dice(5077);for(let i=0;i<(mobile?60:260);i++){const x=25.4+11.5*r(),d=8+24.6*r();if(!inside(field,x,d))continue;const a=.1+.3*r(),t=.35+.25*(r()-.5);quad([x-a*Math.cos(t),floor+.004,d-a*Math.sin(t)],[x+a*.2,floor+.004,d-.01],[x+a*Math.cos(t),floor+.004,d+a*Math.sin(t)],[x-a*.1,floor+.004,d+.012],paint(.34,.33,.325,1))}}
 // 黒い天井と、中央の円盤へ向かう淡い木の桟、照明の棒
 plate(k,field,roof+.02,dark);const [cx,cd]=P.ring,big=2.95;for(let i=0;i<(mobile?12:20);i++){const a=tau*(i+.5)/(mobile?12:20),c=Math.cos(a),s=Math.sin(a),p=t=>[cx+t*c,cd+t*s];let e=big+.2;while(e<9&&inside(field,...p(e+.35)))e+=.3;if(e<big+1)continue;const w=.045,q=(t,z)=>[p(t)[0]-z*s,roof-.03,p(t)[1]+z*c];quad(q(big+.1,-w),q(e,-w),q(e,w),q(big+.1,w),paint(.52,.41,.29,-1));for(const z of [-w,w])quad(q(big+.1,z),q(e,z),[q(e,z)[0],roof+.02,q(e,z)[2]],[q(big+.1,z)[0],roof+.02,q(big+.1,z)[2]],paint(.4,.31,.21));if(i%2===0){const m=p((big+e)/2);post(m[0]+.3*s,m[1]-.3*c,roof-.3,roof-.06,.035,0x141518,0,.035,6);disc(k,m[0]+.3*s,m[1]-.3*c,.03,roof-.302,0xffe9c6,4,6)}}
 for(const [x,d] of [[29,20.9],[31.5,22],[29.4,24.8],[31.4,24.8],[29.4,27.2],[31.4,27.2],[34.4,24.9],[34.4,27.5],[34.4,30.1],[26.5,19.4]])lamp(k,x,d,roof+.02,.05,0xffe3b8)
 // 青紫の波目の円盤、すぼまる環状の映像、吊るした網
 const n=mobile?28:56,m=mobile?3:7;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const r0=1.35+(big-1.35)*j/m,r1=1.35+(big-1.35)*(j+1)/m,a=tau*i/n,b=tau*(i+1)/n,h=(r,t)=>roof-.05-.02*Math.sin(r*9+Math.round(t*n/tau)%2*3.1),p=(r,t)=>[cx+r*Math.cos(t),h(r,t),cd+r*Math.sin(t)];quad(p(r0,a),p(r0,b),p(r1,b),p(r1,a),paint(...((i+j)%2?[.12,.1,.33]:[.2,.17,.46]),-1))}
 wall(k,ringAt(cx,cd,big,n),roof-.09,roof+.02,paint(.1,.09,.22));const hi=6.86,lo=6.16,rh=1.38,rl=1.12,s=mobile?24:48,A=ringAt(cx,cd,rh,s),B=ringAt(cx,cd,rl,s);wall(k,A,hi,hi+.08,0x1b1c20);wall(k,B,lo-.07,lo,0x1b1c20)
 for(let i=0;i<s;i++){const c=cells&&(()=>{const [l,t,r,b]=cells.ring;return [r-(r-l)*(i/s*1%1),t,r-(r-l)*((i+1)/s),b]})();quad([B[i][0],lo,B[i][1]],[B[i+1][0],lo,B[i+1][1]],[A[i+1][0],hi,A[i+1][1]],[A[i][0],hi,A[i][1]],c?0xffffff:glow(.4,.8,.92),c?5:4,c||undefined)}
 {const g=mobile?9:17,r=rl-.03,z=(a,b)=>lo-.09-.16*Math.max(0,1-(a*a+b*b)/(r*r));for(let i=0;i<g;i++){const a=-r+2*r*(i+.5)/g,e=Math.sqrt(r*r-a*a),q=mobile?3:6;for(let j=0;j<q;j++){const u=-e+2*e*j/q,v=-e+2*e*(j+1)/q;for(const f of [(p,t)=>[cx+p,z(p,t),cd+t],(p,t)=>[cx+t,z(p,t),cd+p]]){const [c,h]=[f(a,u),f(a,v)];quad([c[0],c[1]-.005,c[2]],[h[0],h[1]-.005,h[2]],[h[0],h[1]+.006,h[2]],[c[0],c[1]+.006,c[2]],0x0d0e12)}}}disc(k,cx,cd,.3,hi-.1,glow(.15,.12,.7),4,mobile?8:14)}
 // 窓の内側の薄い幕。ひだは布の面で作り、昼も夜も外は見せない。
 const drape=(f,a0,a1,seed)=>inFrame(k,f,()=>{const step=mobile?.34:.115,r=dice(seed);box(a0,a1,6.98,7.05,.05,.16,paint(.12,.12,.125),0,'k');for(let a=a0,i=0;a<a1-.01;a+=step,i++){const e=Math.min(a1,a+step),z=i%2?.075:.12,w=i%2?.12:.075,t=.9+.12*r();quad([a,floor+.03,z],[e,floor+.03,w],[e,6.98,w],[a,6.98,z],paint(...[.6,.66,.74].map(v=>v*t*(i%2?.93:1))))}})
 drape(right,P.rear+.1,22.3,811);drape(north,.1,6.45,823)
 // 幕の上から天井まで
 for(const [f,a,b] of [[right,P.rear+.1,22.42],[north,0,16.1]])inFrame(k,f,()=>quad([a,6.95,.04],[b,6.95,.04],[b,roof+.02,.04],[a,roof+.02,.04],paint(.12,.115,.115)))
 // 奥の客席の壁: 灰色の木目の間仕切り、厨房との境、水槽の裏手の通路の突き当たり
 const [gx,gd]=P.grey,g1=north.put(6.5,.02)[0],slate=paint(.33,.335,.335),brown=paint(.22,.16,.125);for(const d of [gd,gd+.15])quad([gx,floor,d],[g1,floor,d],[g1,roof+.02,d],[gx,roof+.02,d],slate,22);quad([gx,floor,gd],[gx,floor,gd+.15],[gx,roof+.02,gd+.15],[gx,roof+.02,gd],slate)
 inFrame(k,north,()=>quad([6.6,floor,.04],[16.1,floor,.04],[16.1,roof+.02,.04],[6.6,roof+.02,.04],brown,22))
 const [kx,kd]=P.kitchen;quad([kx,floor,kd],[kx,floor,32.95],[kx,roof+.02,32.95],[kx,roof+.02,kd],brown,22);quad([23.5,floor,kd],[kx,floor,kd],[kx,roof+.02,kd],[23.5,roof+.02,kd],brown,22);quad([23.5,floor,17.2],[23.5,floor,kd],[23.5,roof+.02,kd],[23.5,roof+.02,17.2],brown,22);quad([kx,floor,32.95],[north.put(16,.02)[0],floor,32.95],[north.put(16,.02)[0],roof+.02,32.95],[kx,roof+.02,32.95],brown,22)
 // 厨房の扉（閉）と、避難器具の白い扉（閉）。避難階段へは通さない。
 for(const [a,b,t] of [[24.4,25.35,paint(.2,.2,.205)]]){box(a,b,floor,floor+2.1,kd-.03,kd,t,8,'kb');box(b-.14,b-.1,floor+.9,floor+1.15,kd-.07,kd-.04,0xb5b6b8,1)}
 within(kx,28.6,Math.PI/2,()=>{box(-.45,.45,floor+.02,floor+2.05,-.03,0,paint(.62,.62,.61),0,'kb');if(cells)quad([-.24,floor+1.02,-.034],[.24,floor+1.02,-.034],[.24,floor+1.236,-.034],[-.24,floor+1.236,-.034],0xffffff,2,cells.rescue)})
}
export function kindaiRooms(k,cells){
 reception(k,cells);aquarium(k,cells);dining(k,cells)
 for(const f of furniture)if(f.x>22)draw[f.kind]?.(k,f)
 for(const c of columns)if(c[0]>22)pillar(k,c)
}
