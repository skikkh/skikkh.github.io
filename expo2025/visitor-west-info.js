// 西ゲート東棟1（W56）の案内所の室内と自動扉、閉館時の札。
// 左の側面が全面硝子でゲートが素通しに見えること、左窓の奥の立て看板、黒い画面の端末、扉の上の感知器は、
// 公式VR West-01・08 の2地点から位置を求めた。受付台・壁の案内・天井の灯は写っておらず、
// 同じ仕様で建つ西ゲートアクセシビリティセンター（W54）の館内と同じ作りとして補った推定。
import {serviceKit,frame,line} from './service-kit.js'
import {rows} from './service-marks.js'
import {hours,sliding,hollow,downlights,post,belt} from './visitor-kit.js'
import {info} from './visitor-walk.js'
import {westFront} from './family-centres.js'
const TAU=2*Math.PI,{cos,sin}=Math
export const open=[9,22],{place,inner,side,leaf,counter}=info
const name='西ゲート 案内所',sash=0xb8b1a9
function prints(b){
  const C={},paper='#e8eaeb'
  // 左窓の奥の立て看板。上は白地に縦書き（判読できない）、下は赤。
  C.banner=b.cell(420,980,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle='#b01c38';c.fillRect(0,h*.52,w,h*.48);c.save();c.translate(292,48);c.rotate(Math.PI/2);rows(c,0,0,400,1,1,{t:52,color:'#5d7280'});rows(c,20,118,330,1,1,{t:26,color:'#8b9aa3'});c.restore();rows(c,70,h*.62,280,3,60,{t:18,color:'#e8c6cc'})},.5)
  // 会場図。大屋根リング、つながりの海、ウォータープラザと、色分けした区画だけの略図。
  C.map=b.cell(900,640,(c,w,h)=>{
    c.fillStyle='#eef0ee';c.fillRect(0,0,w,h);c.fillStyle='#b9d9e8';c.fillRect(24,96,w-48,h-130);c.fillStyle='#f4f1e6';c.beginPath();c.moveTo(120,150);c.lineTo(800,120);c.lineTo(860,300);c.lineTo(790,520);c.lineTo(330,585);c.lineTo(80,470);c.closePath();c.fill()
    c.fillStyle='#a9d1e4';c.beginPath();c.ellipse(470,470,150,66,-.1,0,TAU);c.fill();c.strokeStyle='#c99a63';c.lineWidth=20;c.beginPath();c.arc(470,340,168,0,TAU);c.stroke()
    c.fillStyle='#8fbf7c';c.beginPath();c.arc(470,338,46,0,TAU);c.fill();const tone=['#d9485b','#3d7fc4','#f0a53a','#7a63b4']
    for(let i=0;i<34;i++){const a=i*2.399,r=62+88*((i*.618)%1);c.fillStyle=tone[i%4];c.fillRect(470+r*cos(a)-9,336+r*sin(a)*.86-7,18,14)}
    for(let i=0;i<13;i++){c.fillStyle=tone[(i+1)%4];c.fillRect(236+i*42,150+(i%2)*14,26,18)}
    line(c,'会場MAP',150,52,46,'#2c3440',{weight:700});rows(c,300,46,520,1,1,{t:14,color:'#8a949c'})
  },.7)
  C.note=b.cell(240,340,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle='#33557d';c.fillRect(0,0,w,64);rows(c,28,96,180,6,36,{t:9,color:'#87909a'})},.5)
  C.leaf=b.cell(560,150,(c,w,h)=>{const t=['#d64c60','#3b86c8','#edb13e','#5da777','#8a6fbb','#e9e6df','#3f6fa8'];for(let i=0;i<7;i++){c.fillStyle=t[i];c.fillRect(6+i*79,8,70,h-8);c.fillStyle='#f3f3f1';c.fillRect(14+i*79,24,54,20);rows(c,14+i*79,64,50,3,20,{t:5,color:'#f3f3f1'})}},.6)
  C.screen=b.cell(300,420,(c,w,h)=>{c.fillStyle='#0f1216';c.fillRect(0,0,w,h);c.fillStyle='#1c3f63';c.fillRect(16,18,w-32,130);rows(c,34,58,230,2,40,{t:12,color:'#9fc3dc'});for(let i=0;i<6;i++){c.fillStyle='#27323d';c.fillRect(16+(i%2)*138,170+(i>>1)*78,130,68)}},.5)
  C.mark=b.cell(200,200,(c)=>{c.fillStyle='#1d2126';c.fillRect(0,0,200,200);c.fillStyle='#e9ecee';c.beginPath();c.arc(100,100,76,0,TAU);c.fill();c.fillStyle='#1d2126';c.beginPath();c.arc(100,62,13,0,TAU);c.fill();c.fillRect(80,84,32,12);c.fillRect(88,84,24,58);c.fillRect(76,138,48,12)},.5)
  return C
}
// family-centres.js の窓割りにある、扉の合わせ目の細い方立だけを外す。扉が開いたとき中央に残らないようにする。
function clearMullion(P,own){
  const [ox,,oz]=P(0,0),R=[P(1,0)[0]-ox,P(1,0)[2]-oz],uv=(x,z)=>[(x-ox)*R[0]+(z-oz)*R[1],(z-oz)*R[0]-(x-ox)*R[1]]
  hollow(westFront.far?.parent,['鋼板'],q=>q.every(([x,y,z])=>{const [u,v]=uv(x,z);return Math.abs(u-leaf[1])<.04&&Math.abs(v)<.14&&y<2.04}),([x,,z])=>uv(x,z)[0],own)
}
export function westInfo(meshes,light,mobile){
  const b=serviceKit(meshes,light,name,frame(...place),{size:1024,mobile}),{skin:s,room:q,print,on,P}=b,C=prints(b),inside={outside:false}
  const [L,R,Z,H]=inner,[s0,s1]=side,white=0xdcdbd7,day=.78
  // 床・天井・奥と右の壁。左の壁は四連の窓の枠だけを残す。
  on(day*.95,.95,1);q.slab(L,R,.02,Z,-.1,0xa9a9a7);on(day*.9,.95);q.slab(L,R,H,Z,-.1,0xdfdedb);on(day,1)
  q.panel(L,R,.02,H,Z,white,[.88,.88,1,1]);q.side(R,.02,H,Z,-.1,white);q.side(L,.02,H,Z,s0,white);q.side(L,.02,H,s1,-.1,white);on(day*.8,.75)
  for(const [y,h]of [[.02,.05],[2.025,2.153],[2.672,H+.02]])if(h>y)q.box(L-.05,L+.02,y,h,s0,s1,sash);for(let i=0;i<5;i++)q.box(L-.05,L+.02,.02,H,-6.605+i*1.25,-6.555+i*1.25,sash)
  q.box(L,R,.02,.1,Z,Z+.012,0x8e8f8f);q.box(R-.012,R,.02,.1,Z,-.1,0x8e8f8f)
  // 窓の上の壁の裏と、正面の壁の右端の裏。
  on(day*.8,.9);q.quad(P(R,2.672,-.1),P(L,2.672,-.1),P(L,H+.03,-.1),P(R,H+.03,-.1),white);q.quad(P(R,.02,-.1),P(-20.46,.02,-.1),P(-20.46,H,-.1),P(R,H,-.1),white)
  // 左窓の奥の立て看板。
  on(day,.95);q.box(-27.62,-26.92,.12,1.76,-.5,-.47,0xe0e2e2,{back:true});for(const u of [-27.52,-27.02])q.box(u-.02,u+.02,.02,.14,-.66,-.3,0x8d9092)
  print(C.banner,[-27.61,-26.93,.17,1.75,-.466],inside)
  // 黒い画面を載せた白い端末。奥行方向の位置は幅0.5mの見え方からの推定。
  q.turned(-26.05,-1.32,.52,.4,.02,.98,0,0xe4e4e2);q.turned(-26.05,-1.4,.5,.12,.98,1.52,0,0x17191c);on(day*1.1,1.05,2);print(C.screen,[-26.27,-25.83,1.0,1.5,-1.336],inside)
  // 扉の上の感知器と空調の吹出口。
  on(day,.95);q.box(-24.21,-23.93,2.3,2.6,-.2,-.06,0xdfe1e2);q.box(-25.0,-23.2,H-.02,H,-3.75,-3.45,0xc4c5c5)
  // 受付台。広報紙の棚、内側の画面、奥の戸棚。
  const [c0,c1,cz,cf]=counter;on(day,1);q.box(c0,c1,.02,1.0,cz+.05,cf,0xe6e5e1,{bottom:false,back:true});q.box(c0-.04,c1+.04,1.0,1.035,cz,cf+.05,0xf0efec,{back:true});q.box(c0,c1,.02,.11,cf,cf+.006,0x77797b)
  q.box(-24.9,-22.6,.02,1.0,cf,cf+.012,0xc9b492,{bottom:false});print(C.mark,[-23.99,-23.51,.36,.84,cf+.014],inside)
  on(day*.9,.95);for(const u of [-25.55,-23.4,-22.1]){q.box(u-.24,u+.24,1.16,1.47,-5.98,-5.95,0x222428,{back:true});q.box(u-.03,u+.03,1.035,1.2,-5.99,-5.96,0x222428);q.box(u-.11,u+.11,1.035,1.045,-6.05,-5.9,0x222428)}
  for(const u of [-24.55,-22.75]){q.box(u-.24,u+.24,1.035,1.05,-5.86,-5.66,0xc7cbcd);q.quad(P(u-.24,1.05,-5.68),P(u+.24,1.05,-5.68),P(u+.24,1.24,-5.82),P(u-.24,1.24,-5.82),0xd5d9da);print(C.leaf,[P(u-.23,1.06,-5.676),P(u+.23,1.06,-5.676),P(u+.23,1.2,-5.784),P(u-.23,1.2,-5.784)],inside)}
  on(day*.9,.95);for(const u of [-25.5,-22.2]){q.lathe(u,-6.55,[[.24,.03],[.05,.08],[.03,.12],[.03,.42]],0x3a3c40,10);q.box(u-.22,u+.22,.42,.48,-6.75,-6.33,0x33363b);q.box(u-.21,u+.21,.55,.9,-6.8,-6.76,0x33363b,{back:true})}
  q.box(-24.7,-23.0,.02,.88,Z,Z+.38,0xd6d3cc,{bottom:false});q.panel(-23.86,-23.84,.06,.84,Z+.384,0x8f8e8a);for(const u of [-23.95,-23.75])q.box(u-.01,u+.01,.42,.56,Z+.38,Z+.4,0x8c8f92)
  // 壁の会場図と案内、右の壁ぎわの用紙棚。
  on(day,.98);q.box(-26.45,-24.75,1.12,2.33,Z,Z+.025,0x4a4d52);print(C.map,[-26.42,-24.78,1.15,2.3,Z+.028],inside);for(const u of [-22.6,-22.15,-21.7])print(C.note,[u,u+.34,1.38,1.86,Z+.01],inside)
  q.box(R-.36,R-.02,.02,1.62,-3.9,-2.5,0xe0dfdb,{back:true});for(let i=0;i<4;i++){const y=.5+i*.28;q.quad(P(R-.365,y,-3.86),P(R-.365,y,-2.54),P(R-.33,y+.24,-2.54),P(R-.33,y+.24,-3.86),0x9c9d9d);print(C.leaf,[P(R-.372,y+.01,-3.84),P(R-.372,y+.01,-2.56),P(R-.342,y+.2,-2.56),P(R-.342,y+.2,-3.84)],inside)}
  // 受付前の帯の柵。
  for(const u of [-26.6,-25.0])post(b,u,-4.45);belt(b,[-26.6,-4.45],[-25.0,-4.45])
  downlights(b,[-1.5,-3.6,-5.7].flatMap(z=>[-26.6,-23.9,-21.2].map(u=>[u,z])),H,{levels:[1.45,1.75]})
  b.done()
  // 引き分けの自動扉。閉じた位置は測量した方立と同じ。
  const w=.023,span=1.12
  for(const [i,d]of [[0,-1],[1,1]]){
    const k=serviceKit(meshes,light,`${name} 扉${i+1}`,frame(...place),{kind:5,mobile}),l=leaf[i]+(i?.003:w),r=leaf[i+1]-(i?w:.003),e=k.skin,box=(l,r,y,h)=>e.box(l,r,y,h,-.012,.045,sash,{back:true})
    box(l,l+.075,.02,2.02);box(r-.075,r,.02,2.02);box(l+.075,r-.075,1.95,2.02);box(l+.075,r-.075,.02,.35);k.glass(l+.075,r-.075,.35,1.95,.016,{mirror:.62,film:.1,tint:0x2a2f31})
    // 手かざしの案内の丸い印。
    k.on(.9,.75);const u=i?l+.16:r-.16;k.room.disc(u,1.03,.055,.018,.002,0xe5e8ea,16);k.done()
  }
  sliding(meshes,light,[P(leaf[1],0,0)[0],P(leaf[1],0,0)[2]],open,[0,1].map(i=>[`${name} 扉${i+1}`,b.R.map(v=>v*(i?1:-1)),span]))
  clearMullion(P,meshes[meshes.length-1])
  // 閉館時の札。公式VRは開場前の撮影で札が出ていた。
  const n=serviceKit(meshes,light,name+' 閉館札',frame(...place),{size:512,mobile});n.on(.86,.36)
  const close=n.cell(430,316,(c,w,h)=>{c.fillStyle='#dfe3e6';c.fillRect(0,0,w,h);c.fillStyle='#3c4c55';c.fillRect(20,34,w-40,78);rows(c,54,64,320,1,1,{t:18,color:'#b8c6cc'});line(c,'CLOSE',w/2,180,104,'#4f6877',{weight:700,font:'Arial,sans-serif',width:370});rows(c,60,262,310,1,1,{t:9})})
  for(const [l,r,y,h,d]of [[-22.737,-22.257,1.23,1.57,-.014],[3.148,3.577,1.285,1.6,.012]])n.print(close,[n.P(l,y-d,-.045),n.P(r,y+d,-.045),n.P(r-.02,h+d,-.045),n.P(l-.02,h-d,-.045)],inside)
  n.done()
  hours(meshes,light,open,{dim:[name+' 室内',name+' 室内の掲示'],shut:[name+' 閉館札 室内の掲示']})
}
