// SUNTORY PARK CAFE の庭と屋号の看板、店内の木立と鉢。
// 看板の字は、会期中の正面寄りの写真から一画ずつ芯をなぞり、支柱の間隔と高さで起こした。
import {K,M,blob,curve,grow,random} from './b84-park-kit.js'
import {FLOOR as F,GARDEN,GROVE,POTS,SIGN} from './b84-park-plan.js'
const {PI,sin,cos,hypot,min,max}=Math,TAU=2*PI
const letters=`555,185 600,150 628,100 600,65 540,62 470,85 390,140 345,190 340,225 380,250 450,258 520,268 560,300 570,345 540,390 480,430 400,455 330,458 280,435 252,390 262,350 310,330
640,295 615,360 600,410 620,445 670,420 715,350 745,295
745,295 725,360 715,410 730,440 770,420 800,380
840,295 820,360 795,430
795,430 830,370 870,310 915,295 930,320 915,370 905,415 930,435 965,410 990,380
1110,165 1060,270 1015,370 1010,420 1035,440 1080,410
985,310 1100,305
1155,300 1110,340 1095,395 1120,435 1165,425 1200,380 1205,330 1175,300 1150,310
1205,335 1240,345
1265,300 1245,360 1225,430
1225,430 1255,370 1290,315 1325,305 1330,330
1375,310 1345,370 1345,410 1375,425 1415,390 1450,310
1450,310 1420,420 1385,540 1350,620 1310,655 1290,620 1310,550 1370,480 1440,455 1480,465 1475,505
475,775 420,830 340,960 280,1090 250,1200 240,1290
120,1025 90,990 120,920 190,830 290,740 420,680 530,665 615,695 658,760 640,850 580,930 500,985 405,1005
735,955 680,960 610,1010 545,1090 520,1160 545,1200 600,1180 670,1100 740,980 760,950
760,950 715,1060 685,1130 700,1165 750,1140 800,1080
870,930 850,1010 820,1100 815,1150
815,1150 860,1040 910,960 965,925 985,945 975,990 1000,1010
1000,1005 1070,930 1160,800 1230,680 1235,625 1200,610 1150,660 1090,790 1040,930 1015,1100
1040,1050 1100,960 1170,900 1205,910 1195,960 1140,1000 1100,1010
1100,1010 1120,1060 1160,1080 1200,1060 1225,1015
1505,795 1560,750 1600,670 1590,610 1540,595 1470,640 1400,740 1365,850 1355,940 1375,1005 1430,1035 1500,1000 1580,930
1720,825 1670,830 1610,880 1580,940 1590,985 1640,975 1690,910 1730,830
1730,830 1700,900 1690,950 1710,970 1750,930 1790,870
1935,580 1900,570 1870,610 1830,740 1790,880 1765,1000 1755,1080
1790,800 1860,790
1850,880 1900,840 1925,800 1905,785 1865,820 1840,880 1845,930 1880,930 1925,890`.split('\n').map(s=>s.split(' ').map(p=>p.split(',').map(Number)))
// 画像の位置を看板の面へ直す。u は左の支柱からの距離、y は床からの高さ。
const LONG=SIGN.half*2
export const STROKES=letters.map(s=>s.map(([x,y])=>{const t=(x-465)/((x-465)+1.6*(1735-x));return [t*LONG,1.5-(y-425)*(1+.6*t)/1142]}))
export function sign({B,mobile}){
 const glass=M(0x43b3bd,K.resin),bar=M(0xb3b4b2,K.steel),n=mobile?1:3,seg=mobile?6:9
 B.at(...SIGN.o,SIGN.t,b=>{
  for(const [i,s] of STROKES.entries()){
   const big=i>12,w=big?.031:.026,p=curve(s.map(([u,y],j)=>[u-SIGN.half,F+y,-.034-(i%2)*.004]),s.length>3?n:1);b.sweep(p,[0,0,1],w,.024,glass,seg)}
  // 支柱は平たい鋼の角材。字は横桟の前面に付く。
  for(const x of [-SIGN.half,.57*LONG-SIGN.half,SIGN.half])b.box(x-.025,x+.025,F+.02,F+1.545,-.008,.022,bar,{cell:1.6})
  for(const y of [.83,1.50])b.box(-SIGN.half-.02,SIGN.half+.10,F+y-.02,F+y+.02,-.010,.010,bar,{cell:1.6})
 })
}
// 角の取れた自然石。seed ごとに面の張りが違う。
export function rock(B,[a,y,q],[rx,ry,rz],seed,m,mobile,turn=0){
 const r=random(seed*7717+5),nu=mobile?9:15,nv=mobile?5:9,k=Array.from({length:7},()=>{const e=TAU*r(),f=.15+1.2*r();return [cos(e)*cos(f),sin(f),sin(e)*cos(f),.72+.26*r()]})
 const at=(u,v)=>{const c=[cos(u)*sin(v),cos(v),sin(u)*sin(v)];let s=1;for(const p of k){const d=c[0]*p[0]+c[1]*p[1]+c[2]*p[2];if(d>.05)s=min(s,p[3]/d)}s=min(1,s)*(.96+.05*sin(5*u+seed)*sin(3*v));return [c[0]*rx*s,max(-.12*ry,c[1]*ry*s),c[2]*rz*s]}
 B.at(a,q,turn,b=>{for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const u0=TAU*i/nu,u1=TAU*(i+1)/nu,v0=.02+(PI*.60)*j/nv,v1=.02+(PI*.60)*(j+1)/nv,p=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)]
  const g=(u,v)=>{const e=.12,x=at(u-e,v),w=at(u+e,v),s=at(u,max(.01,v-e)),t=at(u,v+e),A=[0,1,2].map(k=>w[k]-x[k]),C=[0,1,2].map(k=>t[k]-s[k]);let n=[A[1]*C[2]-A[2]*C[1],A[2]*C[0]-A[0]*C[2],A[0]*C[1]-A[1]*C[0]];const l=hypot(...n)||1,c=at(u,v),f=n[0]*c[0]+n[1]*(c[1]+.01)+n[2]*c[2]<0?-1:1;return n.map(x=>f*x/l)}
  b.quad(p.map(q=>[q[0],q[1]+y,q[2]]),[g(u0,v0),g(u1,v0),g(u1,v1),g(u0,v1)],[[u0*rx,v0*ry],[u1*rx,v0*ry],[u1*rx,v1*ry],[u0*rx,v1*ry]],m)}})
}
// 葉1枚。根元から先へ、中央の脈で折れた4つの三角。
function leaf(b,o,d,side,l,w,m,sag=.25){
 const up=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]],f=up[1]<0?-1:1,n=up.map(x=>x*f),at=(t,s,h)=>[0,1,2].map(k=>o[k]+d[k]*l*t+side[k]*w*s+n[k]*h).map((v,k)=>k===1?v-sag*l*t*t:v)
 const p=[at(0,0,0),at(.42,-.5,.10*w),at(1,0,0),at(.42,.5,.10*w),at(.45,0,-.08*w)],i=p.map((q,j)=>b.v(q,n,[j===2?l:j?l*.42:0,j===1?-w/2:j===3?w/2:0],m));b.tri(i[0],i[1],i[4]);b.tri(i[1],i[2],i[4]);b.tri(i[2],i[3],i[4]);b.tri(i[3],i[0],i[4])
}
const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// 掌のように七枚ずつ開くシェフレラ。
export function shrub(B,o,h,stems,seed,mobile,spread=.42){
 const r=random(seed*991+17),bark=M(0x7b6a4c,K.wood,.4),greens=[0x3f6b2b,0x557f33,0x2f5a26].map((c,i)=>M(c,K.leaf,i*.3))
 for(let s=0;s<stems;s++){
  const e=TAU*(s+.5*r())/stems,k=spread*(.45+.6*r()),top=h*(.55+.45*r()),mid=[o[0]+cos(e)*k*.35,o[1]+top*.55,o[2]+sin(e)*k*.35],tip=[o[0]+cos(e)*k,o[1]+top,o[2]+sin(e)*k];B.path([o,mid,tip],.009,bark,mobile?3:5)
  const groups=mobile?2:4
  for(let g=0;g<groups;g++){const t=1-g*.24,w=[0,1,2].map(j=>mid[j]+(tip[j]-mid[j])*t),f=e+(r()-.5)*2.6,out=.10+.09*r(),c=[w[0]+cos(f)*out,w[1]+.05+.06*r(),w[2]+sin(f)*out];B.tube(w,c,.0035,greens[1],3)
   const m=greens[(s+g)%3],q=mobile?6:8,turn=TAU*r();for(let i=0;i<q;i++){const a=turn+TAU*i/q,d=unit([cos(a),.10-.28*r(),sin(a)]);leaf(B,[c[0]+cos(a)*.012,c[1],c[2]+sin(a)*.012],d,unit(cross(d,[0,1,0])),.135+.05*r(),.050+.012*r(),m,.38)}}
 }
}
// 幹が傾いて立つ木。葉は房ごとに外向き。
export function tree(B,trunk,crown,seed,mobile,leaves,size=.075){
 const r=random(seed*3571+3),bark=M(0xb59a74,K.wood,.8),greens=[0x3d6a28,0x5b8733,0x2e5722,0x74993f].map((c,i)=>M(c,K.leaf,i*.23)),n=trunk.length-1
 for(let i=0;i<n;i++)B.tube(trunk[i],trunk[i+1],.062*(1-i/n*.55),bark,mobile?6:10,.062*(1-(i+1)/n*.55))
 const head=trunk[n]
 for(const [i,[a,y,q,rad]] of crown.entries()){
  B.path([trunk[max(1,n-1-(i%2))],[(head[0]+a)/2,(head[1]+y)/2-.04,(head[2]+q)/2],[a,y-.05,q]],.016,bark,mobile?3:5)
  const k=Math.round(leaves*(mobile?.34:1)*rad/.45)
  for(let j=0;j<k;j++){const e=TAU*r(),v=Math.acos(1-1.75*r()),R=rad*(.62+.40*r()),d=[cos(e)*sin(v),cos(v),sin(e)*sin(v)],o=[a+d[0]*R,y+d[1]*R*.72,q+d[2]*R],g=unit([d[0]+(r()-.5)*.9,.15+(r()-.5)*.9,d[2]+(r()-.5)*.9]);leaf(B,o,g,unit(cross(g,[r()-.5,1,r()-.5])),size*(mobile?1.7:1)*(.8+.5*r()),size*(mobile?.85:.5),greens[(i+j)%4],.2)}
 }
}
const moss=M(0x566f29,K.moss),grit=M(0xd9d2c2,K.gravel),stone=(p=.3)=>M(0xcdb894,K.rock,p),bone=M(0x9a8468,K.wood,.9),curb=M(0xe6e5df,K.gloss)
export function garden({B,mobile}){
 const edge=blob(GARDEN,mobile?1:2),inner=grow(edge,-.05),y0=F+.055
 // 起伏。縁では低く、中ほどと根元で盛り上がる。白い砂利の谷が前へ抜ける。
 const depth=(a,q)=>{let d=9;for(let i=0,n=inner.length;i<n;i++){const [x,y]=inner[i],[u,v]=inner[(i+1)%n],s=u-x,t=v-y,k=min(1,max(0,((a-x)*s+(q-y)*t)/(s*s+t*t||1)));d=min(d,hypot(a-x-k*s,q-y-k*t))}return d}
 const high=(a,q)=>y0+.15*min(1,depth(a,q)/.42)**1.4*(.72+.28*sin(a*4.1+q*2.3))+.035*sin(a*11)*sin(q*9)*min(1,depth(a,q)/.3)-.10*Math.exp(-(((a-4.32)/.20)**2+((q-3.92)/.34)**2))
 B.band(edge,.05,F+.012,F+.115,curb);B.hill(inner,mobile?.36:.15,high,moss)
 const bed=[[3.98,3.42],[4.42,3.55],[4.62,3.92],[4.52,4.22],[4.30,4.36],[4.12,4.10],[4.02,3.78]];B.hill(blob(bed,2),mobile?.3:.14,(a,q)=>high(a,q)+.016,grit)
 for(const p of [[[2.42,3.0],[2.75,2.75],[2.78,3.5],[2.45,3.7]],[[4.9,5.45],[5.7,5.35],[5.9,5.65],[5.1,5.78]]])B.hill(blob(p,2),mobile?.4:.18,(a,q)=>high(a,q)+.012,grit)
 const on=(a,q)=>high(a,q)
 for(const [a,q,s,i,t] of [[4.14,4.62,[.37,.40,.30],1,.5],[4.60,5.02,[.24,.27,.20],2,.2],[3.80,3.42,[.40,.24,.30],3,.3],[4.18,3.62,[.12,.13,.10],4,0],[3.10,4.86,[.17,.12,.13],5,.8],[5.42,4.98,[.14,.10,.12],6,.4]])rock(B,[a,on(a,q)-.03,q],s,i,stone(i*.21),mobile,t)
 if(!mobile){const r=random(77);for(let i=0;i<46;i++){const a=4.02+.52*r(),q=3.50+.76*r(),s=.016+.026*r();B.block([a,on(a,q)+s*.5,q],[s*1.5,s*1.1,s*1.2],M([0xe2dccf,0xcfc5b2,0xb9ad98][i%3],K.rock,r()),{yaw:6*r(),taper:.62})}}
 // 根の張った切株と、横たわる流木。
 {const a=3.52,q=4.42,y=on(a,q)-.05,n=mobile?9:18,rows=mobile?[[.34,0],[.22,.20],[.17,.46]]:[[.36,0],[.27,.08],[.215,.22],[.185,.38],[.17,.50]],ring=([R,h],i)=>{const e=TAU*i/n;const k=R*(1+(.20-.22*h)*sin(e*5+1)+.09*sin(e*9));return [a+cos(e)*k,y+h+(h>.44?.05*sin(e+1):0),q+sin(e)*k]}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const e=TAU*(i+.5)/n;B.quad([ring(rows[j-1],i),ring(rows[j-1],i+1),ring(rows[j],i+1),ring(rows[j],i)],[cos(e)*.96,.25,sin(e)*.96],[[rows[j-1][1],e*.2],[rows[j-1][1],e*.2+.08],[rows[j][1],e*.2+.08],[rows[j][1],e*.2]],bone)}
  const top=rows.at(-1),c=B.v([a,y+top[1]-.04,q],[0,1,0],[0,0],M(0x7a6348,K.wood,.5));let last=null;for(let i=0;i<=n;i++){const v=B.v(ring(top,i),[0,1,0],[.1*cos(TAU*i/n),.1*sin(TAU*i/n)],M(0x8c7355,K.wood,.5));if(last!==null)B.tri(c,last,v);last=v}}
 {const y=on(4.9,4.2),n=mobile?6:11,q=mobile?1:3
  for(const [p,w,d] of [[[[4.62,y+.30,4.30],[4.78,y+.27,4.24],[5.02,y+.20,4.28],[5.36,y+.15,4.42],[5.72,y+.08,4.62]],.115,.10],[[[4.80,y+.30,4.27],[4.66,y+.22,4.10],[4.58,y+.10,3.98],[4.55,y-.02,3.92]],.105,.075],[[[5.00,y+.22,4.29],[5.06,y+.30,4.40],[5.18,y+.33,4.52]],.045,.045],[[[4.66,y+.30,4.29],[4.58,y+.36,4.38],[4.55,y+.38,4.46]],.05,.045]])B.sweep(curve(p,q),[0,.94,-.34],w,d,bone,n)}
 tree(B,[[3.02,F+.12,3.72],[2.98,F+.65,3.70],[2.90,F+1.15,3.76],[2.98,F+1.62,3.82],[3.08,F+1.98,3.80]],[[2.78,F+2.34,3.52,.46],[3.32,F+2.42,3.78,.50],[2.96,F+2.62,4.16,.46],[2.52,F+2.06,3.92,.36],[3.62,F+2.10,4.06,.32]],1,mobile,150)
 for(const [a,q,h,s,i,w] of [[2.80,4.40,1.35,6,1,.32],[3.28,2.72,.92,5,2,.22],[5.52,4.72,1.55,7,3,.40],[5.92,5.20,1.05,5,4,.22],[5.22,5.32,.72,4,5,.22]])shrub(B,[a,on(a,q)-.02,q],h,s,i,mobile,w)
}
// 芝の上の木立と、床の鉢。
export function greens({B,mobile}){
 for(const [a,q,R] of GROVE){B.lathe([a,F,q],[[R,.0],[R*.92,.07],[R*.55,.14],[.02,.16]],moss,mobile?12:22);for(const [x,z,s,i] of [[.24,.12,[.15,.13,.12],11],[-.20,.20,[.13,.11,.11],12],[.02,-.27,[.16,.12,.11],13]])rock(B,[a+x,F+.04,q+z],s,i,stone(i*.13),mobile,i)
  tree(B,[[a,F+.10,q],[a+.03,F+.60,q-.04],[a+.12,F+1.15,q+.02],[a+.10,F+1.66,q+.06]],[[a-.12,F+2.14,q-.14,.40],[a+.36,F+2.22,q+.10,.42],[a+.08,F+2.42,q+.24,.40],[a-.20,F+2.10,q+.26,.30]],21+a,mobile,130)}
 const kinds=['shrub','shrub','tree','strap','cactus']
 for(const [i,[a,q,R]] of POTS.entries()){const kind=kinds[i],h=kind==='cactus'?.30:.40,m=M(kind==='strap'?0x3a3b3d:kind==='cactus'?0xb98a5a:0xc9c8c2,K.gloss)
  B.lathe([a,F,q],[[R*.72,0],[R*.86,h*.4],[R,h-.012],[R,h],[R-.022,h],[R-.026,h-.05],[.001,h-.045]],m,mobile?12:22)
  if(kind==='shrub')shrub(B,[a,F+h-.05,q],1.35,6,31+i,mobile,.12)
  else if(kind==='tree')tree(B,[[a,F+h-.05,q],[a+.02,F+1.05,q+.02],[a-.03,F+1.60,q]],[[a-.14,F+2.14,q-.10,.34],[a+.20,F+2.20,q+.08,.36],[a,F+2.42,q+.05,.32]],41,mobile,120)
  else if(kind==='strap'){const r=random(5),g=M(0x47732f,K.leaf,.2);B.tube([a,F+h-.06,q],[a+.02,F+1.05,q],.028,M(0x8a7654,K.wood,.3),mobile?5:8,.022);const n=mobile?16:44;for(let j=0;j<n;j++){const e=2.4*j,v=.50+.90*j/n,d=unit([cos(e)*cos(v),sin(v),sin(e)*cos(v)]);leaf(B,[a+.02,F+.96+.10*r(),q],d,unit(cross(d,[0,1,0])),.30+.10*r(),.040,g,.45)}}
  else{const g=M(0x4e7a45,K.leaf,.6);for(const [x,z,w,t] of [[0,0,.055,.62],[.075,.03,.036,.38],[-.06,.05,.038,.46]]){const n=mobile?8:16;B.lathe([a+x,F+h-.05,q+z],[[w,0],[w*1.08,t*.4],[w,t*.85],[w*.6,t*.97],[.002,t]],g,n)}}
 }
}
