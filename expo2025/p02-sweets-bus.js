// うなくん号と、客が上がる段・手すり・春華堂の棚。x は広場側（南）、d は車体の中（東）。
import {CAR,STEP} from './p02-sweets-plan.js'
const red=0xc72a20,green=0x1fa386,purple=0x7a2f82,yellow=0xeeb21f,bronze=0x9a7a44,cream=0xe9dfc4,half=Math.PI/2

const W=2.15
export function eelBus(k){
 const {within,box,quad,card,wall,tube,post,path,ball,disc,wheelRing,frame,tyre,shadow,pane,film,stack,mobile}=k
 const n=mobile?5:8,pipe=(points,r=.03,tone=yellow)=>path(points,r,tone,8,n)
 within(CAR.bus.a0,0,-half,()=>{
  const L=-6.5,P=-5.15,G=-2.38,F=-1.3,low=.3
  // 窓。枠、硝子、室内。x0,x1,y0,y1
  const windows=[[-6.42,-5.3,1.32,2.1],[-5.07,-3.9,1.32,2.11],[-3.84,-2.68,1.32,2.11],[-2.2,-1.4,1.2,1.96]]
  const inner=windows.map(([a,b,c,d])=>[a+.07,b-.07,c+.07,d-.07])
  const side=(l,r,b,h,t)=>wall(l,r,b,h,inner,(p,q,s,e)=>quad([p,s,0],[q,s,0],[q,e,0],[p,e,0],t,8))
  side(L,P,low,2.75,purple);side(P,G,low,2.37,green);side(G,F,low,2.4,red)
  windows.forEach((w,i)=>frame(w[0],w[1],w[2],w[3],.13,.085,0,.045,yellow,8,.06))
  for(const [l,r,h,t] of [[L,P,2.75,purple],[P,G,2.37,green],[G,F,2.4,red]]){quad([r,low,W],[l,low,W],[l,h,W],[r,h,W],t,8);quad([l,h,0],[r,h,0],[r,h,W],[l,h,W],t,8)}
  quad([L,low,W],[L,low,0],[L,2.75,0],[L,2.75,W],purple,8);quad([P,2.37,0],[P,2.37,W],[P,2.75,W],[P,2.75,0],purple,8)
  // 白く閉じた後ろの窓、開いた2つの窓、赤い運転席の窓
  {const w=inner[0];quad([w[0],w[2],.05],[w[1],w[2],.05],[w[1],w[3],.05],[w[0],w[3],.05],0xe6e7e2,8);pane(w[0],w[1],w[2],w[3],.03);for(const y of [1.58,1.88])disc(w[0]+.12,y,.045,.012,0x8c8e8e,1,.01,8)}
  shop();for(const i of [1,2]){const w=inner[i],m=(w[0]+w[1])/2;pane(i===1?w[0]:m,i===1?m:w[1],w[2],w[3],.03);box(m-.012,m+.012,w[2],w[3],.02,.045,0xcfd1cd,1,'k');box(w[0],w[1],w[2]-.01,w[2]+.02,-.09,.05,yellow,8,'k')}
  film(-4.42,-4.0,1.42,2.02,.018,'gelato')
  {const w=inner[3];quad([w[0],w[2],.6],[w[1],w[2],.6],[w[1],w[3],.6],[w[0],w[3],.6],0x3b1518,20);pane(...w,.03);box((w[0]+w[1])/2-.01,(w[0]+w[1])/2+.01,w[2],w[3],.02,.04,0x26272a,8,'k')}
  // 通気口の格子と星形の輪、紫の屋根箱
  box(-6.42,-5.3,2.14,2.4,-.03,0,0x8f7447,8,'k');for(let i=0;i<5;i++)box(-6.39,-5.33,2.155+.049*i,2.185+.049*i,-.05,-.03,cream,8,'k')
  disc(-5.86,2.27,-.05,.12,bronze,8,.02);if(!mobile)for(let i=0;i<8;i++){const a=Math.PI*i/4;tube([-5.86,2.27,-.08],[-5.86+.12*Math.cos(a),2.27+.12*Math.sin(a),-.08],.013,cream,8,5)}
  const roof=[[-6.44,-5.22],[-.02,W]],loop=(e)=>[[roof[0][0]-e,roof[1][0]-e],[roof[0][1]+e,roof[1][0]-e],[roof[0][1]+e,roof[1][1]+e],[roof[0][0]-e,roof[1][1]+e]]
  const belt=(b,h,e,f,t)=>{const A=loop(e),B=loop(f);for(let i=0;i<4;i++)quad([A[i][0],b,A[i][1]],[A[(i+1)%4][0],b,A[(i+1)%4][1]],[B[(i+1)%4][0],h,B[(i+1)%4][1]],[B[i][0],h,B[i][1]],t,8);quad([B[0][0],h,B[0][1]],[B[1][0],h,B[1][1]],[B[2][0],h,B[2][1]],[B[3][0],h,B[3][1]],t,8)}
  belt(2.45,2.51,.05,.08,0x4e1c58);belt(2.51,2.62,-.02,-.01,purple);belt(2.62,2.8,-.01,.08,0xa98a62);belt(2.8,2.83,.09,.1,0x4e1c58)
  // 割れた卵。殻が左右に開き、間から黄身が下がる
  for(const q of [-1,1]){ball(-5.6+q*.17,3.21,.7,.2,0xf4f2ea,8,.17,mobile?10:18,.2);tube([-5.6+q*.05,3.14,.7],[-5.6+q*.02,2.8,.72],.05,0xf4f2ea,8,n)}
  ball(-5.62,3.02,.5,.1,yellow,8,.11,mobile?8:14);path([[-5.62,2.95,.5],[-5.64,2.84,.44]],.045,yellow,8,n)
  // 大きな輪。8本の太い腕
  {const x=-5.85,y=1.24,r=.41;wheelRing(x,y,-.05,r,.085,.05,bronze,8,mobile?18:36);disc(x,y,-.03,.1,0x7e6236,8,.09);for(let i=0;i<8;i++){const a=Math.PI*i/4+.2;tube([x+.07*Math.cos(a),y+.07*Math.sin(a),-.08],[x+(r-.06)*Math.cos(a),y+(r-.06)*Math.sin(a),-.08],.028,bronze,8,n,true,.02);if(!mobile)disc(x+(r-.04)*Math.cos(a+.39),y+(r-.04)*Math.sin(a+.39),-.1,.02,0xc9ab6d,1,.012,8)}}
  // 黄色い縁の管と、紫・緑・赤の境
  for(const x of [P,-2.55]){box(x-.035,x+.035,low,2.4,-.05,.01,yellow,8,'k')}
  for(const x of [-4.35,-3.45])box(x-.03,x+.03,2.1,2.42,-.05,.02,yellow,8,'k')
  box(P,G,2.24,2.29,-.05,.01,yellow,8,'k');box(P,G,2.35,2.42,-.03,.05,green,8);if(!mobile)for(let i=0;i<14;i++)disc(P+.12+.19*i,2.265,-.05,.013,0xc58c14,8,.008,8)
  for(const x of [-4.31,-3.3])box(x-.025,x+.025,low,1.32,-.04,.0,yellow,8,'k')
  // 瓶の列、計器、レバー、歯車
  for(const [l,c] of [[-5.05,4],[-4.68,4]]){box(l,l+.35,.9,.93,-.1,0,0xb08a3e,8,'k');box(l,l+.35,1.2,1.225,-.05,0,0xb08a3e,8,'k');box(l,l+.35,.93,1.2,-.012,0,0x9c7a38,8,'k');for(let i=0;i<c;i++){const x=l+.055+.08*i;post(x,-.05,.93,1.1,.03,[0xf1ead6,0xe9a9a4,0xf3dc8e,0xf1ead6][i],8,.03,mobile?6:10);post(x,-.05,1.1,1.17,.016,0xe6b63c,8,.013,6)}}
  card(-3.88,.9,-.03,.5,.33,'gauge',11);box(-4.24,-3.42,.52,.76,-.02,0,0x17806b,8,'k')
  for(let i=0;i<7;i++){const x=-4.12+.094*i,t=[yellow,0xd33a2c,0x3176b3,0xeee6cf][i%4];box(x-.03,x+.03,.69,.73,-.05,-.02,t,8,'k');box(x-.022,x+.022,.54,.62,-.06,-.02,[0xd33a2c,0xeee6cf,yellow][i%3],8,'k')}
  for(const [x,y,r,t] of [[-3.14,1.12,.12,0x9b6b62],[-3.1,.78,.11,0x9b6b62],[-2.84,.98,.13,0xa7793f]]){disc(x,y,-.03,r,t,8,.03);disc(x,y,-.055,r*.36,0x5e4524,8,.02,12);if(!mobile)for(let i=0;i<10;i++){const a=Math.PI*i/5,c=Math.cos(a),s=Math.sin(a);tube([x+r*.95*c,y+r*.95*s,-.045],[x+(r+.028)*c,y+(r+.028)*s,-.045],.018,t,8,4)}}
  // 車輪と黄色い泥よけ
  for(const x of [-5.1,-1.82]){tyre(x,.4,-.02,.38,.28,0x8b8d8f);tyre(x,.4,W+.02,.38,-.28,0x8b8d8f);const m=mobile?6:12,at=(r,i,d)=>[x+r*Math.cos(Math.PI*i/m),.42+r*Math.sin(Math.PI*i/m),d];for(let i=0;i<m;i++){quad(at(.52,i,-.045),at(.52,i+1,-.045),at(.42,i+1,-.045),at(.42,i,-.045),yellow,8);quad(at(.52,i,0),at(.52,i+1,0),at(.52,i+1,-.045),at(.52,i,-.045),yellow,8);quad(at(.42,i,-.02),at(.42,i+1,-.02),[x,.42,-.02],[x,.42,-.02],0x141517,0)}}
  box(L+.2,F-.1,.24,.42,.12,W-.12,0x1b1c1e,0,'t');for(const [l,r] of [[L,-5.62],[-4.58,-2.34]])box(l,r,.26,.34,-.02,.05,yellow,8,'k')
  // 緑の台に立つ管3本。口は客側を向き、後ろで下へ曲がる
  box(-4.86,-3.98,2.37,2.5,.42,1.3,green,8,'b')
  for(const x of [-4.71,-4.43,-4.14]){tube([x,2.8,.6],[x,2.8,.78],.105,yellow,8,mobile?8:14,false);wheelRing(x,2.8,.61,.13,.03,.035,yellow,8,mobile?10:20);disc(x,2.8,.66,.1,0x5c3d10,8,.01);path([[x,2.8,.74],[x,2.77,.9],[x,2.66,.97],[x,2.5,.97]],.105,yellow,8,mobile?6:10)}
  for(const x of [-3.86,-3.6,-3.34,-3.08])ball(x,2.52,1.05,.14,0xe3a51c,8,.16,mobile?8:12)
  // 屋根の前寄りの黄色い張り出しと鋲
  const nose=[[G,-.09],[-1.4,-.09],[-1.14,.12],[-1.04,.5],[-1.04,W-.5],[-1.14,W-.12],[-1.4,W+.09],[G,W+.09]]
  stack(nose,[[2.37,1,1],[2.42,1,1],[2.56,1,1],[2.63,.93,.9,-.12,.1]],yellow,8,{smooth:false});if(!mobile)for(let i=0;i<8;i++)disc(-2.3+.13*i,2.49,-.09,.02,0xd39a18,8,.014,8)
  wheelRingFlat(-1.57,2.8,.9,.41);sign()
  front()
  box(-1.4,-1.28,1.52,1.96,-.17,-.09,0x17181a,8);path([[-1.34,1.96,-.13],[-1.3,2.02,-.05],[-1.3,1.99,0]],.012,0x17181a,0,5)
  // 開いたままの後ろの戸
  box(-6.74,-6.51,.5,2.24,.1,.14,purple,8);frame(-6.72,-6.53,1.32,2.08,.05,.03,.1,.02,yellow,8);box(-6.69,-6.56,1.35,2.05,.09,.1,0xcfd4d1,8,'k')
  shadow(-3.9,W/2,2.95,1.35)
 })
 function shop(){
  // 緑の区画の中。奥の壁、棚、作業台
  const l=-5.05,r=-2.6,D=1.55,back=0xd6d0bd;quad([l,1.0,D],[r,1.0,D],[r,2.42,D],[l,2.42,D],back,12);for(const x of [l,r])quad([x,1.0,.06],[x,1.0,D],[x,2.42,D],[x,2.42,.06],0xbfb8a3,12);quad([l,2.42,.06],[r,2.42,.06],[r,2.42,D],[l,2.42,D],0xe3dfd1,12)
  box(l,r,1.0,1.24,.1,.6,0xaeb0ae,12,'b');box(l+.1,-3.95,1.9,1.93,1.25,D,0x8d8a80,12);box(l+.12,-4.5,1.24,1.62,.75,1.2,0xc9cbca,12);box(-4.4,-4.0,1.24,1.5,.3,.58,0x434547,12);box(-3.7,-3.38,1.24,1.7,.8,1.2,0xe9e9e4,12)
  if(mobile)return
  for(let i=0;i<7;i++)post(-4.9+.14*i,1.4,1.93,2.05+.05*(i%3),.045,[0xeae6da,0xc33b2e,0xd9b64a][i%3],12,.045,8);for(let i=0;i<5;i++)post(-3.62+.07*i,.3,1.24,1.36+.04*(i&1),.03,0xf3f0e8,12,.036,8);box(l+.4,l+.72,1.24,1.44,.2,.42,0xd9d4c4,12);tube([-4.5,2.42,.8],[-4.5,2.3,.8],.03,0xf4f0e2,4,8);tube([-3.2,2.42,.8],[-3.2,2.3,.8],.03,0xf4f0e2,4,8)
 }
 function wheelRingFlat(x,y,d,r){
  const m=mobile?14:26,R=(a,q,h)=>[x+q*Math.cos(a),h,d+q*Math.sin(a)];for(let i=0;i<m;i++){const a=Math.PI*2*i/m,b=Math.PI*2*(i+1)/m;quad(R(a,r,y),R(b,r,y),R(b,r-.1,y),R(a,r-.1,y),bronze,8);quad(R(a,r,y-.06),R(b,r,y-.06),R(b,r,y),R(a,r,y),bronze,8);quad(R(a,r-.1,y-.06),R(b,r-.1,y-.06),R(b,r-.1,y),R(a,r-.1,y),bronze,8)}
  for(let i=0;i<6;i++){const a=Math.PI*i/3;tube(R(a,.06,y-.03),R(a,r-.05,y-.03),.03,bronze,8,n)}post(x,d,2.6,y+.02,.07,bronze,8)
 }
 function sign(){within(-.9,0,half,()=>{const N=mobile?3:6,out=k.rounded(.6,1.74,2.66,2.89,.1,N);k.plate(out,-.03,red,8);k.plate(out,.02,red,8);for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length];quad([...a,-.03],[...b,-.03],[...b,.02],[...a,.02],red,8)}film(.68,1.66,2.665,2.885,-.036,'busName');for(const x of [.8,1.54])quad([x-.03,2.6,.4],[x+.03,2.6,.4],[x+.03,2.72,.02],[x-.03,2.72,.02],red,8)})}
 function front(){
  // 前の面。角を落とした平面に、枠付きの大きな窓。x は東
  const plan=[[-1.3,0],[-1.15,.14],null,[-1.15,W-.14],[-1.3,W]],hole=[.23,W-.23,1.27,2.09],c=W/2
  for(const [a,b] of [[0,1],[3,4]]){const p=plan[a],q=plan[b];quad([p[0],.34,p[1]],[q[0],.34,q[1]],[q[0],2.4,q[1]],[p[0],2.4,p[1]],red,8)}
  within(-1.15,0,half,()=>{
   wall(.14,W-.14,.34,2.4,[hole],(p,q,s,t)=>quad([p,s,0],[q,s,0],[q,t,0],[p,t,0],red,8))
   frame(hole[0]-.08,hole[1]+.08,hole[2]-.08,hole[3]+.08,.14,.1,0,.05,yellow,8,.05);if(!mobile)for(let i=0;i<13;i++)for(const y of [hole[2]-.035,hole[3]+.035])disc(.3+.129*i,y,-.05,.014,0xc58c14,8,.008,8)
   quad([.15,1.1,.3],[W-.15,1.1,.3],[W-.15,2.3,.3],[.15,2.3,.3],0x7c1d22,20);pane(hole[0]+.02,hole[1]-.02,hole[2]+.02,hole[3]-.02,.03);box(c-.015,c+.015,hole[2],hole[3],.02,.05,0x1c1d1f,8,'k')
   for(const x of [.5,c+.1])tube([x,hole[2]-.03,-.06],[x+.42,hole[2]+.42,-.03],.014,0x141517,0,5)
   box(.1,W-.1,.21,.45,-.07,.06,yellow,8);box(.64,1.5,.52,.71,-.02,.02,0x232427,8,'k');for(let i=0;i<4;i++)box(.66,1.48,.545+.042*i,.56+.042*i,-.03,-.02,0x4a4c50,8,'k');box(W-.46,W-.18,.25,.4,-.085,-.07,0xf4f4f0,8,'k')
   // 赤い筒の灯火。左右2段
   for(const x of [.27,W-.27])for(const y of [.64,.86]){tube([x,y,.02],[x,y,-.16],.095,red,8,mobile?8:14);wheelRing(x,y,-.16,.096,.022,.012,0xcfd1d2,1,mobile?10:18);disc(x,y,-.155,.075,0xf1ecd9,8,.008)}
   for(const s of [-1,1]){const x=c+s*(c-.02);path([[x-s*.1,2.02,.05],[x+s*.12,1.98,-.14],[x+s*.12,1.7,-.16]],.014,0x141517,0,5);box(x+s*.12-.1,x+s*.12+.1,1.4,1.78,-.2,-.13,0x17181a,8)}
  })
 }
}

export function eelSteps(k){
 const {box,quad,path,post,within,card,shadow,mobile}=k,{stool,low,top}=STEP,wood=0x8f7867,face=0x6f5a4c
 for(const [l,r,f,b,h] of [low,top]){quad([l,h,f],[r,h,f],[r,h,b],[l,h,b],wood,6);const s=h>.4?low[4]-.02:.02;quad([l,s,b],[l,s,f],[l,h,f],[l,h,b],face,6);quad([l,.02,f],[r,.02,f],[r,h,f],[l,h,f],face,6);quad([r,.02,b],[l,.02,b],[l,h,b],[r,h,b],face,6);box(l-.012,l+.02,h-.035,h+.004,f,b,0x7d6757,6,'r');if(!mobile)for(let i=1;i<3;i++){const z=f+(b-f)*i/3;box(l-.006,r,h,h+.003,z-.004,z+.004,0x4b3c33)}}
 {const [l,r,f,b,h]=stool;for(let i=0;i<3;i++){const x=l+(r-l)*i/3;box(x+.006,x+(r-l)/3-.006,h-.025,h,f,b,0x9c7d62,6)}for(const x of [l+.04,r-.07])for(const z of [f+.05,b-.08])box(x,x+.03,.02,h-.025,z,z+.03,0x7d614a,6);shadow((l+r)/2,(f+b)/2,.24,.5)}
 // 両端の黄色い手すり
 const y=0xe6ad1f,n=mobile?5:8
 for(const b of [low[2]+.05,low[3]-.05]){
  const a=low[0]+.08,c=top[1]-.1,p=low[4],q=top[4]
  path([[a,p,b],[a,p+.84,b],[a+.05,p+.9,b],[c-.28,q+.94,b],[c,q+.94,b],[c,q,b]],.022,y,8,n);path([[a,p+.45,b],[c-.28,q+.5,b],[c,q+.5,b]],.018,y,8,n);path([[c-.28,q,b],[c-.28,q+.94,b]],.02,y,8,n)
 }
 // 段の上の黒い看板
 within(9.25,5.55,-Math.PI/2+.1,()=>{const h=top[4];card(0,h+.16,0,.52,.74,'noto',2,.08);box(-.285,.285,h+.13,h+.16,-.01,.02,0x17181a,8);box(-.285,.285,h+.9,h+.93,.07,.1,0x17181a,8);for(const s of [-1,1]){path([[s*.275,h,-.02],[s*.275,h+.93,.085],[s*.275,h,.3]],.012,0x17181a,8,4)}})
 // 春華堂の棚。x は広場側、手前が客側
 within(8.55,0,-Math.PI/2,()=>{
  const l=-2.5,r=-1.35,red=0xd3332b,teal=0x1494a0,edge=0xe7a92c,m=(l+r)/2
  box(l,r,.05,.6,0,.5,0x4d2a80,8);card(m,.1,-.006,1.0,.4,'shunkado',15);box(l-.02,r+.02,.6,.65,-.03,.5,edge,8);box(l,r,.02,.06,.02,.48,0x2a1a40)
  box(l+.03,r-.03,.65,1.32,.42,.46,teal,8);for(const x of [l+.03,r-.05])box(x,x+.02,.65,1.15,.12,.46,teal,8);box(l,r,1.15,1.19,.02,.44,edge,8)
  box(l+.02,r-.02,1.3,1.8,.38,.46,red,8);card(m,1.42,.372,1.0,.31,'pie',15);box(l,r,1.8,1.86,.34,.48,edge,8)
  // 上の丸い山と3つの円
  {const pts=[];for(let i=0;i<=8;i++){const a=Math.PI*i/8;pts.push([m+.3*Math.cos(a),1.86+.13*Math.sin(a)])}k.plate(pts,.38,edge,8);k.plate(pts,.44,edge,8);[0x1fa386,0xa52c4a,red].forEach((t,i)=>k.disc(m-.15+.15*i,1.905,.38,.045,t,8,.01,12))}
  // 品物。上段は袋、下段は箱
  const item=(x,y,d,w,h,cell)=>{card(x,y,d,w,h,cell,15,.05);if(!mobile)box(x-w/2,x+w/2,y,y+h*.94,d+.05,d+.12,0xd8cdb2,8,'f')}
  for(let i=0;i<3;i++)item(l+.28+.115*i,1.19,.16,.11,.15,'packPink');for(let i=0;i<3;i++)item(l+.76+.13*i,1.19,.16,.12,.15,'packPie');for(const x of [l+.12,l+.63])card(x,1.19,.08,.1,.15,'tag',2)
  for(let j=0;j<4;j++){for(let i=0;i<2;i++)card(l+.31+.17*i,.65+.075*j,.1,.165,.073,'boxCream',15);for(let i=0;i<2;i++)card(l+.78+.21*i,.65+.055*j,.1,.2,.053,'boxBrown',15)}
  box(l+.225,l+.565,.65,.95,.11,.3,0xe4d8b6,8,'f');box(l+.68,l+1.09,.65,.87,.11,.3,0x5c3122,8,'f');for(const x of [l+.12,l+.62])card(x,.65,.05,.1,.15,'tag',2)
  shadow(m,.25,.72,.42)
 })
}
