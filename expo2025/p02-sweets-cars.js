// つきろーくん号と和栗の車3台。車内は窓から見える範囲だけ。寸法は天幕の座標 m。
import {CAR,DECK} from './p02-sweets-plan.js'
const gold=0xf0c215,steel=0xa9abad,black=0x1a1b1d,half=Math.PI/2

// 手すり。points は通る点、段の外側に柱を立てる
function rail(k,points,lift,r,tone,kind=1){for(const h of lift)k.path(points.map(([x,y,d])=>[x,y+h,d]),r,tone,kind,k.mobile?4:7)}

export function moonTruck(k){
 const {within,box,quad,card,skin,wall,tube,path,ball,decal,frame,tyre,shadow,pane,film,disc,tri,mobile}=k
 // x は奥（北）、d は車体の中（西）
 within(CAR.yellow.a,0,half,()=>{
  const l=CAR.yellow.b0,r=CAR.yellow.b1,b=.76,h=2.85,w=2.08,area=[l,r,b,h],hole=[3.6,5.6,1.79,2.65]
  // 荷箱
  wall(l,r,b,h,[hole],(p,q,s,t)=>skin(p,q,s,t,0,'side',area,14))
  quad([r,b,0],[r,b,w],[r,h,w],[r,h,0],gold,8);quad([l,b,w],[l,b,0],[l,h,0],[l,h,w],gold,13);quad([r,b,w],[l,b,w],[l,h,w],[r,h,w],gold,13)
  quad([l,h,0],[r,h,0],[r,h,w],[l,h,w],gold,8);quad([l,b,w],[r,b,w],[r,b,0],[l,b,0],0x3b3a38)
  for(const y of [b-.03,h-.05])box(l-.02,r+.02,y,y+.07,-.025,0,gold,8,'k')
  box(l-.02,l+.05,b,h,-.03,0,gold,8,'k');box(r-.22,r+.02,b,h,-.03,0,gold,8,'k')
  // 右の縦長の戸。細い窓と錠
  frame(5.68,6.27,.92,2.55,.01,.014,0,.012,0xd9ad10,8);box(5.81,5.89,1.86,2.39,-.014,0,0x23221f,8,'k');disc(6.17,1.7,-.012,.03,steel,1,.02);disc(6.2,1.98,-.012,.02,steel,1,.02)
  // 高いところの小さな点検口
  frame(2.98,3.21,2.48,2.7,.01,.015,0,.012,0xd9ad10,8)
  // 後ろの面。上に文字、下はあおりの横桟
  within(r,0,half,()=>{
   film(.32,1.74,2.26,2.46,-.012,'tsuki');box(.04,w-.04,1.92,1.96,-.03,0,gold,8,'k');for(const y of [.98,1.28,1.56])box(.08,w-.08,y,y+.05,-.028,0,gold,8,'k')
   for(let i=0;i<5;i++)film(.5+.22*i,.68+.22*i,1.68,1.86,-.012,i===1?'bite':'bun');for(const q of [.1,.7,1.38,1.92])box(q,q+.06,2.58,2.83,-.04,0,0xd4ab12,8,'k')
   for(const q of [.12,1.86])box(q,q+.14,.55,.63,-.02,.05,0xa8231d,8);box(.05,w-.05,.48,.72,.02,.1,0x2b2b2c)
  })
  // はね上げた庇
  const y0=2.69,y1=2.6,out=-.9;box(hole[0]-.06,hole[1]+.3,y0-.02,y0+.05,-.05,0,gold,8,'k')
  quad([hole[0]-.05,y1,out],[hole[1]+.05,y1,out],[hole[1]+.05,y0,0],[hole[0]-.05,y0,0],0xe3b511,8);quad([hole[0]-.05,y1+.045,out],[hole[1]+.05,y1+.045,out],[hole[1]+.05,y0+.045,0],[hole[0]-.05,y0+.045,0],gold,13)
  box(hole[0]-.05,hole[1]+.05,y1,y1+.05,out-.03,out,gold,8);for(const x of [hole[0]-.05,hole[1]+.05])quad([x,y1,out],[x,y0,0],[x,y0+.045,0],[x,y1+.045,out],gold,8)
  if(!mobile)for(let i=0;i<9;i++){const z=out*(i+.5)/9,y=y0+(y1-y0)*(i+.5)/9;box(hole[0],hole[1],y-.018,y,z-.012,z+.012,0xcf9f0d,8,'t')}
  for(const x of [hole[0]+.03,hole[1]-.03])tube([x,y1+.02,out*.8],[x,1.92,.03],.012,steel,1,5)
  // 窓の縁と受け台
  frame(hole[0]-.03,hole[1]+.03,hole[2]-.03,hole[3]+.03,.01,.03,0,.02,0x4a4a48,8,.08);box(hole[0]+.05,hole[1]-.03,hole[2]-.01,hole[2]+.03,-.2,.08,gold,8)
  kitchen()
  // 屋根の丸い切り抜きの列と、つきろーくん・牛の頭
  const X=v=>2.53+(v-425)/235,Y=v=>.8+(825-v)/235
  const back=[[715,282,31],[765,288,33],[925,264,36],[976,266,45],[1055,277,26],[1100,290,26],[1133,298,36],[1192,302,33],[650,298,26]],front=[[560,322,26],[612,298,35],[672,303,30],[642,330,20],[700,326,30],[742,326,26],[905,312,31],[1030,312,30],[1085,322,30],[1170,328,30],[1225,326,30]]
  for(const [list,d] of [[back,.5],[front,.36]])list.forEach(([x,y,q],i)=>{const e=q*1.13/235,u=X(x),v=Y(y)+.02;film(u-e,u+e,v-e,v+e,d-.006*(i%4),'ball')})
  moonBall(4.32,3.13,.22,.315,.275);cowBall(4.88,3.04,.24,.205,.18)
  cab()
  shadow((1.02+r)/2,w/2,(r-1.02)/2+.25,w/2+.3)
 })
 function kitchen(){
  const wallTone=0xc3ab5c,L=3.5,R=5.65,D=1.86,F=1.0,T=2.78
  quad([L,F,D],[R,F,D],[R,T,D],[L,T,D],wallTone,12);quad([L,F,.05],[L,F,D],[L,T,D],[L,T,.05],0xb19a50,12);quad([R,F,D],[R,F,.05],[R,T,.05],[R,T,D],0xb19a50,12)
  quad([L,T,.05],[R,T,.05],[R,T,D],[L,T,D],0xcfbd7c,12);quad([L,F,.05],[R,F,.05],[R,F,D],[L,F,D],0x55534f,12)
  // 手前の作業台、奥の棚と機器
  box(L,R,1.0,1.66,.1,.55,0x9b9c9a,12,'b');box(4.12,R,1.86,1.89,1.5,D,0x8c8a82,12);box(4.28,4.95,2.22,2.42,1.62,D,0xe4e2da,12)
  if(mobile){box(3.72,4.1,1.66,2.0,.2,.5,0x3a3a3b,12);box(5.1,5.5,1.66,1.92,.2,.5,0x2d2d2f,12);return}
  disc(3.86,2.3,D-.02,.13,0x6e695c,12,.03);disc(3.86,2.3,D-.05,.1,0x4a4740,12,.01);box(5.32,5.48,2.22,2.42,1.78,D,0xded9c8,12);tube([5.4,2.2,1.82],[5.4,1.9,1.82],.012,0x2a2927,12,5)
  for(let i=0;i<9;i++)k.post(4.5+.12*i,1.68,1.89,1.98+.08*(i*7%3),.032,[0xe9e7e0,0x7b8f9b,0xc7c3b8,0x5b4a35][i%4],12)
  box(3.7,3.98,1.66,1.72,.2,.46,0x2b2b2c,12);box(3.72,3.96,1.96,2.03,.22,.44,0x3c3c3d,12);for(const x of [3.74,3.94])tube([x,1.72,.42],[x,1.96,.42],.012,0x747677,12,5);box(3.74,3.94,2.03,2.05,.2,.46,0xe8c14b,12)
  box(3.66,3.95,1.75,1.78,.18,.34,0xc9c8c3,12);box(5.12,5.46,1.66,1.93,.2,.52,0x222224,12);box(5.14,5.44,1.93,1.96,.2,.5,0x9a9b9c,12)
  for(let i=0;i<4;i++)k.post(5.02+.06*i,.13+.05*(i&1),1.75,1.88,.035,0xf4f2ec,12);k.post(5.44,.06,1.75,1.87,.03,0xf1eee6,12);for(let i=0;i<4;i++)tube([5.42+.014*i,1.8,.06],[5.4+.022*i,1.98,.05+.01*i],.003,0xe8d9a4,12,4)
  for(const x of [4.02,4.3,4.82,5.3]){tube([x,T,.4],[x,2.64,.4],.02,0xf0eee8,12,6);k.ball(x,2.62,.4,.03,0xfff3cf,4,.03,6)}
 }
 function moonBall(x,y,d,r,ry){ball(x,y,d,r,0xf3bf1c,8,ry,mobile?14:26);decal(x,y,d,r*1.004,ry*1.004,-.8,.8,-.92,.28,'moonFace',11,r*1.004);decal(x,y,d,r*1.006,ry*1.006,-.2,.16,.52,.95,'crescent',11,r*1.006);ball(x+.17,y-ry*.86,d-r*.75,.05,0xfbe5cf,8,.05,8);ball(x+.12,y-ry*.92,d-r*.7,.055,0x30333b,8,.045,8)}
 function cowBall(x,y,d,r,ry){ball(x,y,d,r,0xf3bf1c,8,ry,mobile?12:20);decal(x,y,d,r*1.005,ry*1.005,-.78,.78,-1,.4,'cowFace',11,r*1.005);for(const s of [-1,1])tube([x+s*.09,y+ry*.75,d],[x+s*.13,y+ry+.05,d],.028,0xf2c93e,8,6,true,.008);ball(x-.16,y-ry*.75,d-r*.6,.045,0xf8efe2,8,.045,8)}
 function cab(){
  const w=1.94,o=.07,line=[[1.04,.6],[1.06,.98],[1.2,1.26],[1.56,1.92],[1.72,1.99],[2.44,1.99],[2.44,.62]],body=gold,glass=0x33484f
  // 側面。窓と前輪の弧を残して塗る
  const side=d=>{
   const fan=(ps,tone,kind)=>{for(let i=1;i<ps.length-1;i++)tri([...ps[0],d],[...ps[i],d],[...ps[i+1],d],tone,kind)}
   fan([[1.06,.98],[1.2,1.26],[1.27,1.2],[2.25,1.17],[2.25,.72],[2.12,.8],[1.93,.84],[1.74,.8],[1.6,.68],[1.05,.68]],body,8);fan([[2.25,.62],[2.44,.62],[2.44,1.99],[2.25,1.99]],body,8);fan([[1.2,1.26],[1.56,1.92],[1.6,1.86],[1.29,1.24],[1.27,1.2]],body,8);fan([[1.56,1.92],[1.72,1.99],[2.25,1.99],[2.25,1.86],[1.6,1.86]],body,8)
   fan([[1.29,1.21],[1.6,1.86],[2.2,1.86],[2.25,1.8],[2.25,1.17]],0x9db3b6,10)
   fan([[1.05,.44],[1.05,.68],[1.58,.68],[1.52,.5],[1.5,.44]],0x202123,0)
  }
  side(o);side(o+w)
  // 前面から屋根、背面
  for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];if(i===3)continue;quad([a[0],a[1],o],[b[0],b[1],o],[b[0],b[1],o+w],[a[0],a[1],o+w],body,8)}
  // 室内の暗がりと座席、窓越しに見えるつきろーくんの絵
  box(1.75,2.42,.7,1.95,o+.06,o+w-.06,0x3d4042,0,'lfbt');box(1.3,1.6,1.1,1.2,o+.08,o+w-.08,0x2b2d2f,0,'b');for(const z of [.55,1.4]){box(1.95,2.1,1.1,1.6,o+z-.24,o+z+.24,0x55585a,0);box(1.97,2.09,1.6,1.8,o+z-.12,o+z+.12,0x55585a,0)}
  const P=(v,z)=>[1.2+.36*v,1.26+.66*v,z];quad(P(.04,o+.1),P(.04,o+w-.1),P(.97,o+w-.12),P(.97,o+.12),glass,10)
  for(const [p,q] of [[o,o+.1],[o+w-.1,o+w]])quad(P(0,p),P(0,q),P(1,q),P(1,p),0x26272a,8)
  for(const z of [o+.45,o+1.45])quad([P(.12,z+.3)[0]+.1,P(.12,0)[1],z+.3],[P(.12,z)[0]+.1,P(.12,0)[1],z-.12],[P(.62,z)[0]+.1,P(.62,0)[1],z-.12],[P(.62,z)[0]+.1,P(.62,0)[1],z+.3],0xffffff,11,'glassFace')
  // 前面の部品は、車の正面を向いた座標で置く（左が道路側から見て左）
  within(1.04,0,-half,()=>{
   const L=-o-w,R=-o,mid=(L+R)/2
   box(L,R,.36,.6,-.05,.12,gold,8);box(L+.25,R-.25,.38,.44,-.058,0,black,0,'k');box(mid-.17,mid+.17,.44,.6,-.066,-.05,0xf4f4f0,8,'k')
   box(L+.36,R-.36,.68,.92,-.018,.02,0x232427,8,'k');for(const y of [.72,.78,.84])box(L+.38,R-.38,y,y+.022,-.03,0,0xc7a017,8,'k');k.wheelRing(mid,.86,-.03,.06,.013,.012,0xd9dadb,1,14)
   for(const s of [0,1]){const p=s?R-.35:L+.02;box(p,p+.33,.66,.88,-.012,.05,0xcfd6d8,8,'k');pane(p,p+.33,.66,.88,-.02);disc(p+.17,.77,-.016,.075,0xf2f3f0,1,.006);box(s?R-.42:L+.28,s?R-.28:L+.42,.44,.52,-.056,-.04,0xe9ebea,1,'k')}
   for(let i=0;i<3;i++){const x=mid-.3+.3*i;quad([x-.12,1.0,-.012],[x+.12,1.0,-.012],[x+.12,1.21,.1],[x-.12,1.21,.1],0xffffff,11,i===1?'bite':'bun')}
   for(const x of [mid-.55,mid+.1])tube([x,1.27,-.01],[x+.45,1.42,.06],.011,black,0,5)
   // 導風板。運転台の上から斜めに立ち上がり、後ろへ少し下がる
   const N=mobile?4:8,arc=t=>[2.04+.68*t,.62+.42*(.82*t+.18*t*t)]
   for(let i=0;i<N;i++){const [y0,d0]=arc(i/N),[y1,d1]=arc((i+1)/N),a=.02*(1-i/N);quad([L+a,y0,d0],[R-a,y0,d0],[R-a,y1,d1],[L+a,y1,d1],gold,8)}
   {const [y,z]=arc(1);for(const x of [L,R]){tri([x,2.04,.62],[x,y,z],[x,2.6,1.3],gold,8);tri([x,2.04,.62],[x,2.6,1.3],[x,2.3,1.02],gold,8)}quad([L,y,z],[R,y,z],[R,2.6,1.3],[L,2.6,1.3],gold,8)}
   {const n=mobile?3:6;for(let i=0;i<n;i++){const a=arc(.24+.48*i/n),b=arc(.24+.48*(i+1)/n),cell=k.cells.airLogo,h=cell[3]-cell[1];quad([mid-.52,a[0]+.008,a[1]-.012],[mid+.52,a[0]+.008,a[1]-.012],[mid+.52,b[0]+.008,b[1]-.012],[mid-.52,b[0]+.008,b[1]-.012],0xffffff,11,[cell[0],cell[3]-h*(i+1)/n,cell[2],cell[3]-h*i/n])}}
   box(L+.08,R-.08,2.0,2.06,.62,.7,0xd9ad10,8);if(!mobile)for(const x of [L+.12,mid,R-.12])tube([x,2.04,1.2],[x,2.55,1.1],.015,gold,8,5)
   // 左右の鏡
   for(const s of [-1,1]){const x=mid+s*(w/2+.02);path([[x,1.05,.12],[x+s*.12,1.06,-.12],[x+s*.13,1.4,-.14]],.013,black,0,5);box(x+s*.13-.08,x+s*.13+.08,1.2,1.52,-.18,-.1,black,8);box(x+s*.13-.07,x+s*.13+.07,1.04,1.14,-.17,-.1,black,8)}
  })
  // 扉の幕、取っ手、方向指示、導風板の銘、階段側の冷凍機
  card(1.87,.88,o-.012,.28,.98,'doorFlag',2);box(2.03,2.18,1.02,1.08,o-.025,o,black,8,'k');box(1.33,1.45,.56,.62,o-.02,o,0xd8701a,8,'k');card(2.0,2.0,o+.0,.36,.07,'airRoad',2)
  frame(1.6,2.27,.86,1.9,.06,.008,o,.005,0xcf9f10,8);box(2.36,2.52,2.02,2.72,.35,1.75,0xd5aa14,8)
  // 車台と車輪
  box(2.44,6.5,.42,.74,.55,1.5,0x202122,0,'t');tyre(1.93,.36,.12,.35,.24);tyre(5.45,.36,.1,.35,.48);tyre(1.93,.36,1.98,.35,-.24);tyre(5.45,.36,2.0,.35,-.48)
  box(3.2,4.1,.42,.7,.12,.5,0x3a3b3d,0);box(2.55,2.95,.4,.7,.14,.5,0x8c8e90,1)
 }
}

export function moonDeck(k){
 const {box,quad,tube,card,post,shadow,mobile}=k,{a0,a1,foot,b0,b1,end,h}=DECK,e=a1,tone=0x8e9092,dark=0x5c5e61
 quad([a0+.03,h,b0],[a1,h,b0],[a1,h,b1],[a0+.03,h,b1],0x9a9c9e,21)
 // 客席側の板。下に暗い蹴込みの隙間
 quad([e,.47,b0],[e,.47,b1],[e,h+.01,b1],[e,h+.01,b0],tone,1);quad([e,.19,b0],[e,.19,b1],[e,.4,b1],[e,.4,b0],tone,1);quad([e-.05,.02,b0],[e-.05,.02,b1],[e-.05,.47,b1],[e-.05,.47,b0],0x17181a);for(const b of [b0+.04,4.05,4.84,4.92,5.7,b1-.04])box(e-.05,e-.01,.02,.2,b-.02,b+.02,0x6b6d70,1)
 for(const [a,b] of [[foot,b0],[end,b1]]){
  // 斜めの側板と、穴あきの踏板4枚
  quad([e,.03,a],[e,.03,b],[e,h+.01,b],[e,.12,a],tone,1);quad([a0+.05,.03,a],[a0+.05,.03,b],[a0+.05,h,b],[a0+.05,.12,a],dark,1)
  const n=4;for(let i=0;i<n;i++){const y=h*(i+.55)/n,z=a+(b-a)*(i+.55)/n;box(a0+.06,e-.01,y-.03,y,z-.12,z+.12,0x9a9c9e,21)}
 }
 quad([a0+.04,.03,b0],[e,.03,b0],[e,h,b0],[a0+.04,h,b0],dark,1);quad([a0+.04,.03,b1],[e,.03,b1],[e,h,b1],[a0+.04,h,b1],dark,1)
 // 角材の手すり。上段と中段、床板の外に固定
 const bar=(p,q,w=.022)=>{const v=.035;if(Math.abs(p[1]-q[1])<1e-6)box(e-w,e+w,p[1]-v/2,p[1]+v/2,Math.min(p[2],q[2]),Math.max(p[2],q[2]),steel,1);else for(const s of [-w,w])quad([e+s,p[1]-v/2,p[2]],[e+s,q[1]-v/2,q[2]],[e+s,q[1]+v/2,q[2]],[e+s,p[1]+v/2,p[2]],steel,1),quad([e-w,p[1]+s*v/2/w,p[2]],[e+w,p[1]+s*v/2/w,p[2]],[e+w,q[1]+s*v/2/w,q[2]],[e-w,q[1]+s*v/2/w,q[2]],steel,1)}
 for(const [y,f] of [[.71,.95],[.375,.62]]){bar([e,h+y,b0],[e,h+y,b1]);bar([e,f,foot],[e,h+y,b0]);bar([e,h+y,b1],[e,f,end])}
 for(const b of [3.55,4.2,4.74,4.94,5.5,6.14]){box(e-.022,e+.022,h-.12,h+.71,b-.022,b+.022,steel,1,'tb');if(!mobile)box(e+.0,e+.035,h-.16,h+.02,b-.05,b+.05,0x7c7e80,1)}
 for(const b of [foot+.03,end-.03])box(e-.022,e+.022,.03,.95,b-.022,b+.022,steel,1,'tb')
 // 入口の札
 post(3,2.42,.02,1.05,.018,0xb9bbbd,1);k.within(3,2.42,-.35,()=>{card(0,.92,-.03,.24,.28,'entry',2);box(-.12,.12,.92,1.2,-.028,-.02,0xf0f0ee,0,'f')});post(3,2.42,.018,.03,.13,0x77797c,1);shadow(3,2.42,.2,.2)
 shadow((a0+a1)/2,(foot+end)/2,.75,2.7)
}

// 軽トラックの和栗の車。u は荷台の後端から車首へ、m は左右の向き。文字は鏡映しない
function chestnutCar(k,m,rear=true,flag=true){
 const {box,quad,skin,wall,tube,tyre,shadow,pane,tri}=k
 const body=0x2f1a1b,blue=0x2c3a42,copper=0xb4683a,W=1.42,c=k.cells.band,front=[c[0],c[1],(c[0]+c[2])/2,c[3]],third=[c[0]+.7*(c[2]-c[0]),c[1],c[2],c[3]]
 const B=(u,v,b,h,f,d,tone,kind,skip='')=>box(Math.min(m*u,m*v),Math.max(m*u,m*v),b,h,f,d,tone,kind,m<0?skip.replace(/[lr]/g,q=>q==='l'?'r':'l'):skip)
 const Q=(u,v,b,h,d,tone,kind,cell,e=d)=>{const l=Math.min(m*u,m*v),r=Math.max(m*u,m*v);quad([l,b,d],[r,b,d],[r,h,e],[l,h,e],tone,kind,cell)}
 const F=(ps,d,tone,kind)=>{for(let i=1;i<ps.length-1;i++)tri([m*ps[0][0],ps[0][1],d],[m*ps[i][0],ps[i][1],d],[m*ps[i+1][0],ps[i+1][1],d],tone,kind)}
 // 荷箱。客側の窓 .25〜1.95
 const o=[.22,1.98,.98,2.06],top=2.16
 {const xs=m>0?[0,2.2]:[-2.2,0],hole=m>0?o:[-o[1],-o[0],o[2],o[3]];wall(xs[0],xs[1],.52,top,[hole],(p,q,s,t)=>quad([p,s,0],[q,s,0],[q,t,0],[p,t,0],s<.95?blue:body,8))}
 Q(0,2.2,.52,top,W,body,8);for(const u of [0,2.2])quad([m*u,.52,0],[m*u,.52,W],[m*u,top,W],[m*u,top,0],body,8)
 if(rear)k.within(0,0,m>0?-half:half,()=>{const l=m>0?-W:0,r=m>0?0:W;skin(l+.02,r-.02,.6,top,-.012,'sidePattern',[l,r,.6,2.02],15)})
 // 屋根の帯と銅色の縁。運転台の上まで張り出す
 B(-.02,3.0,top,2.5,-.06,W+.04,0x241415,8,'f');Q(-.02,3.0,top+.02,2.5,-.062,0xffffff,15,'band')
 k.within(m*3.0,0,m>0?half:-half,()=>{const l=m>0?-.0:-W;quad([l-.04,top+.02,-.004],[l+W+.04,top+.02,-.004],[l+W+.04,2.5,-.004],[l-.04,2.5,-.004],0xffffff,15,front)})
 B(-.02,3.0,top-.05,top+.02,-.075,0,copper,1,'k')
 // はね上げた銅色の板。裏は木目
 Q(.05,2.1,2.05,2.1,-.8,copper,1);{const l=Math.min(m*.05,m*2.1),r=Math.max(m*.05,m*2.1);quad([l,2.05,-.8],[r,2.05,-.8],[r,2.13,0],[l,2.13,0],0xc08a5a,6);quad([l,2.1,-.8],[r,2.1,-.8],[r,2.16,0],[l,2.16,0],copper,1)}
 for(const u of [.12,2.03])tube([m*u,2.07,-.7],[m*u,1.72,.0],.01,0x57585a,1,5)
 // 運転台の横の張り出しと幕
 B(2.2,3.0,1.84,top,.0,W,body,8,'l');Q(2.2,3.0,1.84,top,-.004,0xffffff,15,third)
 // 運転台
 const w=W-.04,t=.02,line=[[3.38,.42],[3.4,.86],[3.22,1.06],[2.86,1.7],[2.72,1.77],[2.22,1.77],[2.22,.42]]
 for(const d of [t,t+w]){F([[2.22,1.05],[2.22,.42],[2.4,.42],[2.42,.5],[2.65,.62],[2.88,.5],[2.9,.42],[3.38,.42],[3.4,.86],[3.22,1.06]],d,body,8);F([[2.22,1.05],[2.3,1.08],[2.3,1.66],[2.22,1.77]],d,body,8);F([[2.22,1.77],[2.3,1.66],[2.7,1.66],[2.86,1.7],[2.72,1.77]],d,body,8);F([[2.86,1.7],[2.7,1.66],[3.08,1.08],[3.22,1.06]],d,body,8);F([[2.22,1.05],[3.22,1.06],[3.08,1.08],[2.3,1.08]],d,body,8);F([[2.3,1.08],[3.08,1.08],[2.7,1.66],[2.3,1.66]],d,0x5a6a6c,10)}
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],glass=i===3;quad([m*a[0],a[1],t],[m*b[0],b[1],t],[m*b[0],b[1],t+w],[m*a[0],a[1],t+w],glass?0x4c5c60:body,glass?10:8)}
 B(2.24,2.3,.5,1.7,t+.05,t+w-.05,0x1a1a1c,0);B(2.95,3.12,.95,1.05,t+.05,t+w-.05,0x222325,0);for(const z of [.36,1.02])B(2.42,2.54,.9,1.52,t+z-.2,t+z+.2,0x3b3c3e,0)
 k.within(m*3.4,0,m>0?half:-half,()=>{
  // 車の正面
  const l=m>0?t:-t-w,r=l+w,c=(l+r)/2;box(l,r,.3,.56,-.05,.06,blue,8);box(l+.35,r-.35,.62,.72,-.012,.03,0x141516,0,'k');for(const p of [l+.03,r-.27]){box(p,p+.24,.64,.82,-.014,.05,0xd6dcdd,8,'k');pane(p,p+.24,.64,.82,-.02)}box(c-.165,c+.165,.36,.525,-.06,-.05,0xe8c53a,8,'k')
  tube([l+.25,1.08,.17],[c-.05,1.16,.22],.008,black,0,4);tube([c+.05,1.08,.17],[r-.3,1.16,.22],.008,black,0,4)
  for(const s of [-1,1]){const x=c+s*(w/2+.1);tube([x-s*.1,1.12,.32],[x,1.2,.26],.01,black,0,4);box(x-.06,x+.08,1.12,1.36,.22,.28,black,8)}
 })
 // 縦の幕
 if(flag)Q(2.14,2.72,.3,2.1,-.09,0xffffff,2,'banner');if(flag)tube([m*2.12,2.1,-.09],[m*2.74,2.1,-.09],.01,0x2a2a2c,0,5)
 // 車台と車輪
 B(.05,2.6,.34,.52,.18,W-.18,0x1b1c1e,0,'t');B(0,2.2,.44,.54,-.01,.03,blue,8);for(const u of [.62,2.65])for(const z of [.05,W-.05])tyre(m*u,.27,z,.265,z<1?.16:-.16,0xc4c6c8)
 shadow(m*1.7,W/2,1.85,W/2+.25)
 return {B,Q,o,W}
}
// 開いた窓。黒い枠の6枚、上中央に品書き
function chestnutShop(k,{B,Q,o,W}){
 const {mobile}=k,[l,r,b,h]=o,wall=0x8d7f69
 Q(l-.02,r+.02,b-.12,h+.02,W-.1,wall,12);B(l-.02,r+.02,b-.12,h+.05,.02,W-.1,0x716552,12,'fk');B(l,r,b-.12,b-.02,.3,.75,0xa8a6a0,12)
 if(!mobile){
  B(l+.1,l+.5,b,b+.34,.55,.85,0xc6c7c4,12);B(l+.6,l+.95,b,b+.2,.5,.8,0x3a3a3b,12);B(r-.55,r-.2,b,b+.42,.6,.9,0xd9d9d6,12);B(l,r,b+.58,b+.61,.95,W-.1,0x5a4a38,12)
  for(let i=0;i<9;i++)B(l+.12+.18*i,l+.2+.18*i,b+.61,b+.71+.04*(i*5%3),1.02,1.12,[0xe8e3d6,0x6d8a53,0x4a372b][i%3],12)
 }
 // 桟と硝子。真ん中の下は受け渡しに開く
 const n=3,s=(r-l)/n,m=(b+h)/2
 for(let i=0;i<=n;i++)B(l+s*i-.016,l+s*i+.016,b,h,-.02,.02,0x17181a,8,'k');for(const y of [b,m,h])B(l,r,y-.016,y+.016,-.02,.02,0x17181a,8,'k')
 for(let i=0;i<n;i++)for(let j=0;j<2;j++)if(i!==1||j)Q(l+s*i,l+s*(i+1),j?m:b,j?h:m,.0,0xffffff,10);Q(l+s+.04,l+2*s-.04,m+.03,h-.02,-.01,0xffffff,15,'nutMenu')
 B(l,r,b-.07,b-.02,-.2,.02,0x24262a,8)
}
export function chestnutCars(k){
 const {within,box,quad,post,ball,tube,film,shadow,mobile}=k,{south,north,back}=CAR
 within(south.a,south.rear,-half,()=>chestnutShop(k,chestnutCar(k,1,false)))
 within(north.a,north.rear,-half,()=>chestnutShop(k,chestnutCar(k,-1,false)))
 // 2台の間を閉じる栗の絵の板。木の脚で立つ
 within(south.a,south.rear,-half,()=>{const l=-(north.rear-south.rear);box(l+.01,-.01,.78,2.2,-.03,.0,0x321c1c,8);quad([l+.01,.78,-.035],[-.01,.78,-.035],[-.01,2.2,-.035],[l+.01,2.2,-.035],0xffffff,15,'bigNut');for(const x of [l+.12,-.18]){box(x,x+.07,.02,.78,-.02,.05,0xb98e5c,6);box(x,x+.07,.02,.78,.6,.67,0xb98e5c,6)}box(l+.1,-.1,.46,.5,.0,.6,0x4c3a2c,6)})
 // 正面奥の車。焙煎機と木の内壁、手前に白い布の卓
 within(back.rear,back.b,0,()=>{
  const {B,Q,o,W}=chestnutCar(k,1,true,false),[l,r,b,h]=o;Q(l-.02,r+.02,b-.3,h+.02,W-.1,0xa99471,12);B(l-.02,r+.02,b-.3,h+.05,.02,W-.1,0x8d7a5b,12,'fk');Q(r-.34,r+.02,b,h,.3,0xb09367,12)
  B(l,r,b-.1,b-.02,.1,.7,0x9b8a6c,12);for(let i=0;i<6;i++)B(l+.1+.3*i,l+.115+.3*i,h-.24,h-.02,.1,.12,0x2a2723,12)
  B(.5,1.05,b+.32,b+.6,.45,.85,0xd4d5d3,12);k.tube([.46,b+.66,.6],[1.1,b+.66,.6],.09,0xc3c5c4,12,mobile?6:12);for(const u of [.56,1.0])for(const z of [.5,.8])tube([u,b,z],[u,b+.34,z],.018,0xb9bbba,12,5);tube([1.0,b+.34,.5],[1.28,b,.42],.03,0xb9bbba,12,6);B(.55,1.02,b,b+.08,.4,.85,0x8f918f,12);B(1.3,1.42,b,b+.34,.4,.46,0xe9e6dd,12)
 })
 // a 6.95〜8.75 の卓。布に書いた言葉、道具と湯のみ
 within(7.85,16.02,0,()=>{
  const cloth=0xe6e4d6;box(-.9,.9,.79,.81,0,.6,cloth,0);quad([-.9,.1,-.012],[.9,.1,-.012],[.9,.81,-.004],[-.9,.81,-.004],cloth,0);for(const x of [-.9,.9])quad([x,.1,0],[x,.1,.6],[x,.81,.6],[x,.81,0],cloth,0);film(-.82,.82,.36,.64,-.02,'cloth')
  if(mobile){box(-.7,-.3,.81,.97,.1,.35,0xcbbfa8,8);return}
  for(let i=0;i<3;i++){box(-.78+.24*i,-.58+.24*i,.81,.95,.08,.26,0xe9e7e2,8,'t');for(let j=0;j<4;j++)box(-.77+.24*i+.045*j,-.735+.24*i+.045*j,.82,.99,.1,.24,[0xc6a0c6,0xb98b57,0xd9c69a][i],0)}
  for(const [x,d,q,t] of [[.1,.2,.04,0xf0eee8],[.22,.16,.045,0xe5e3dd],[.36,.22,.03,0xf0eee8],[.62,.2,.045,0xdadcdb]])post(x,d,.81,.94,q,t,8);tube([.36,.94,.22],[.36,1.0,.22],.045,0xefece4,8,8);box(-.06,.06,.81,.9,.34,.46,0xc06a2c,8);ball(.78,.84,.4,.05,0xb1b3b2,1,.03,8);shadow(0,.3,1.05,.5)
 })
}
