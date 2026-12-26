// 南の三区画。GF RAMEN LAB、テラスニチレイ、THEO'S CAFÉ。
import {K,M,circle,lighting,random,rounded} from './hall-b37-0-kit.js'
import {FLOOR as F} from './hall-b37-0-plan.js'
import {cassette,roundTable,chair,spots,stool} from './hall-b37-0-props.js'
import {room} from './hall-b37-0-shell.js'
const {PI,sin,cos,min,max,abs}=Math
const steel=M(0xb7b9ba,K.steel),black=M(0x15161a,K.steel),white=M(0xf3f1ec),ink=M(0x141418),lit=(c,p)=>M(c,K.glow,p)

export function ramen({B,C,P,at,mobile,p}){
 const {l,r}=p,lamp=lighting({ambient:[.36,.265,.155],lamps:[...[1.6,3.2,4.8,6.4,8.0].flatMap(v=>[[-1.55,2.2,v,.60,.465,.25,1.15],[1.55,2.2,v,.60,.465,.25,1.15],[0,2.9,v,.20,.14,.07,2]]),
  ...[2.4,4.4,6.4].map(v=>[3.25,2.8,v,.60,.42,.21,.9]),[-2.9,2.8,3,.34,.26,.16,1.6],[-2.9,2.8,6,.34,.26,.16,1.6],[0,1.6,8.6,.34,.32,.28,.8]],window:[[0,1.6,-.2,2.2,.45]]})
 for(const q of [B,C,P])q.place(p.c,lamp)
 const deep=8.9,oak=M(0xcf9a5c,K.wood,.35),light=M(0xe2b577,K.wood,.8),panel=M(0xd9a765,K.wood,.15),dark=M(0x231c18),sand=M(0xd9b586),night=M(0x0c0b0c)
 room(B,p,{deep,floor:M(0xc48a4e,K.plank),left:M(0x6a5748),ceiling:null})
 B.face(deep,l,r,F,3,-1,night);B.side(r,F,3,0,7.7,-1,sand,{cell:.45});B.side(r,F,3,7.7,deep,-1,night)
 B.flat(l,r,0,deep,2.99,-1,dark)
 // 左右の丸い垂れ天井。木を曲げた面、上縁の黄色い線灯、下面の小さな灯。
 for(const e of [-1,1]){
  const q=[[.90,2.93],[.86,2.80],[.88,2.62],[.97,2.44],[1.12,2.31],[1.32,2.25],[2.20,2.25]].map(([s,y])=>[s*e,y])
  B.sweep(q,.95,8.3,panel,[e*.3,1.6],.5);B.sweep([[2.20,2.25],[2.24,2.32],[2.24,2.99]].map(([s,y])=>[s*e,y]),.95,8.3,panel,[e*3.2,2],.9)
  for(const v of [.95,8.3]){const o=[...q,[2.24*e,2.99],[.92*e,2.99]],k=o.map(([s,y])=>B.v([s,y,v],[0,0,v<2?-1:1],[y,s],panel));for(let i=1;i<k.length-1;i++)B.tri(k[0],k[i],k[i+1])}
  B.box(min(e*.90,e*.94),max(e*.90,e*.94),2.945,2.975,1,8.25,lit([1.3,.88,.22],1.3),{cell:4})
  spots(B,Array.from({length:mobile?6:10},(_,i)=>[e*1.56,1.35+i*(mobile?1.28:.72)]),2.25,{rim:M(0x3a2c1f),glow:lit([1.3,1.1,.78],1.5)})
  if(e<0)B.box(-1.0,-.93,2.52,2.76,1.6,2.3,M(0x7a4a26),{cell:2})
 }
 cassette(B,0,3.6,2.99,0x4a403a);B.tube([0,2.99,6.9],[0,2.78,6.9],.02,black,6);B.lathe([0,2.60,6.9],[[.05,.18],[.20,.13],[.235,.02],[.17,-.07],[.05,-.10]],M(0x8d8178,K.steel),18)
 for(const [s,v] of [[.28,7.8],[-.28,7.8]])B.box(s-.05,s+.05,2.9,2.99,v-.1,v+.1,black)
 // 客席の台。左は手前と奥の二区切り、右は一続き。立上りの向こうは厨房と従業員の通路。
 const seats=(e,v0,v1,ledge,n)=>{
  const a=e*1.32,b=e*1.86;B.box(min(a,b),max(a,b),F+.90,F+.945,v0,v1,light,{cell:.45});B.box(min(e*1.80,b),max(e*1.80,b),F,F+.90,v0,v1,panel,{cell:.6})
  B.box(min(b,e*1.98),max(b,e*1.98),F,ledge-.03,v0,v1,oak,{cell:.6});B.box(min(e*1.83,e*2.06),max(e*1.83,e*2.06),ledge-.03,ledge,v0,v1,light,{cell:.6});B.box(min(e*1.50,e*1.54),max(e*1.50,e*1.54),F+.86,F+.90,v0,v1,oak)
  const d=(v1-v0)/n;for(let i=0;i<n;i++)stool(B,e*1.20,v0+d*(i+.5),e*PI/2,{seat:M(0x8f8168),frame:M(0xc98d4e,K.wood,(i*.37)%1),h:.66,pad:.055,back:.21,thick:.017,arm:M(0x8f8168)})
 }
 seats(-1,1.45,5.15,1.27,mobile?5:6);seats(-1,5.55,8.05,1.27,4);seats(1,1.35,8.05,1.31,mobile?9:11)
 B.box(-2.02,-1.02,F,1.18,5.27,5.33,panel,{cell:.5,grain:1});B.quad([[-2.02,1.18,5.27],[-1.02,1.18,5.27],[-1.42,1.42,5.27],[-2.02,1.42,5.27]],[0,0,-1],[[1.18,0],[1.18,1],[1.42,.6],[1.42,0]],panel);B.quad([[-2.02,1.18,5.33],[-1.02,1.18,5.33],[-1.42,1.42,5.33],[-2.02,1.42,5.33]],[0,0,1],[[1.18,0],[1.18,1],[1.42,.6],[1.42,0]],panel);B.box(-2.02,-1.42,1.42,1.44,5.27,5.33,panel)
 for(const [e,v] of [[-1,1.4],[1,1.3],[-1,8.08],[1,8.08]])B.box(min(e*1.30,e*2.06),max(e*1.30,e*2.06),F,e<0?1.27:1.31,v-.03,v+.03,oak,{cell:.6,grain:1})
 // 黒い紙入れ、調味料、伏せた器。
 for(const v of [2.05,3.3,4.55,5.8]){B.box(1.60,1.74,F+.945,F+1.035,v-.075,v+.075,ink);B.ball([1.67,F+1.05,v],.04,white,7,.7)}
 for(const [e,v] of [[1,7.0],[1,7.25],[-1,2.3],[-1,3.9]])for(let i=0;i<3;i++)B.lathe([e*1.72,F+.945,v+i*.075],[[.028,0],[.028,.09],[.015,.12]],M([0x2a1b14,0x8b2a1e,0xe9e2d2][i],K.gloss),8)
 for(const [v,n] of [[4.6,3],[4.86,3],[5.0,2]])for(let i=0;i<n;i++)B.lathe([-1.68,F+.945+i*.035,v],[[.045,0],[.07,.03],[.082,.065]],M(0xf0ebe0,K.gloss),12)
 for(const v of [6.6,6.8,7.0])B.box(1.86,2.02,1.31,1.42,v-.06,v+.06,ink)
 // 左の厨房。立上りの上の硝子、棚、鍋、流し。客は入れない。
 C.side(-1.96,1.29,2.92,1.55,5.1,1,M([.9,.8,.6],3,.10),{cell:1.2});for(const v of [1.55,3.3,5.1])B.box(-1.98,-1.94,1.27,2.95,v-.015,v+.015,steel)
 B.box(l,-2.75,F,.88,1.5,8.2,steel,{cell:1.2});B.box(l,-2.70,.88,.92,1.5,8.2,steel,{cell:1.2});for(const y of [1.55,1.98,2.36])B.box(l,-3.12,y-.015,y+.015,1.6,8,steel,{cell:1.5})
 const R=random(58);for(let i=0;i<(mobile?16:38);i++){const v=1.75+6.1*R(),y=[1.565,1.995,.92][i%3],h=.09+.17*R(),w=.05+.06*R(),m=[steel,M(0xd8cfbc,K.gloss),M(0x3b2a20),M(0x7a3b28),steel][i%5];B.lathe([-3.32,y,v],[[w,0],[w,h],[w*.6,h+.02],[0,h+.02]],m,9)}
 for(const v of [2.6,3.5,6.3])B.lathe([-3.05,.92,v],[[.19,0],[.19,.30],[.20,.31],[.18,.31],[.17,.05]],steel,16)
 B.box(-3.5,-2.8,2.5,2.9,2.2,4.1,steel,{cell:1})
 // 右の従業員通路。壁を上から照らす。
 for(const v of [1.6,3.2,4.8,6.4])B.box(3.05,3.13,2.93,2.99,v-.04,v+.04,lit([1.3,1.02,.62],1.4))
 B.box(2.24,3.5,F,1.28,8.08,8.14,oak)
 // 奥の黒い壁の光る印。
 const g=at.gf,w=1.336,h=w/g.ratio;P.print(g,[-w*.44,1.6+h*330/740,deep-.05],[w,0,0],[0,-h,0],[0,0,-1],M([1.18,1.10,.98],3,1.3))
}

export function nichirei({B,C,P,at,mobile,p}){
 const {l,r}=p,lamp=lighting({ambient:[.56,.53,.49],lamps:[...[1.4,3.4,5.4,7.4].flatMap(v=>[[1.7,2.9,v,.34,.31,.26,1.8],[-1.7,2.9,v,.26,.23,.19,1.9]]),[-.6,2.8,8.2,.26,.24,.20,1.6]],window:[[0,1.6,-.2,2.6,.5]]})
 for(const q of [B,C,P])q.place(p.c,lamp)
 const deep=9.0,grey=M(0xa7a29b),wall=M(0xf1f0ec),s=r-.10,gray=M(0xd2cfca),char=M(0x232326),brown=M(0x4d3322)
 room(B,p,{deep,floor:M(0xaaa59d,K.slab),left:M(0xe9e6df),right:grey,back:M(0xe9e6df),ceiling:M(0x97928b)})
 spots(B,[1.4,3.3,5.2,7.1].flatMap(v=>[[1.5,v],[-.4,v],[-2.3,v]]),3,{r:.06})
 // 北の壁の展示。入口側から奥へ年代順に続く。
 B.box(s,r,F,2.62,1.3,7.6,wall,{cell:.6,skip:'S'})
 const on=(v,y,w,h)=>[[s-.002,y,v],[0,0,-w],[0,-h,0],[-1,0,0]],put=(key,v,y,w,m,h=w/at[key].ratio)=>P.print(at[key],...on(v,y,w,h),m)
 // 淡い灰の帯と、右奥の桃色の地。
 const band=(o,a,b,t0,t1,n=18)=>{const q=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;q.push([o[0]+a*cos(t),o[1]+a*sin(t)])}for(let i=n;i>=0;i--){const t=t0+(t1-t0)*i/n;q.push([o[0]+b*cos(t),o[1]+b*sin(t)])}return q}
 B.decal(band([2.15,.62],.62,1.0,.0,PI),s,s-.0008,gray);B.decal([[1.72,F],[2.02,F],[2.02,1.1],[1.72,1.1]],s,s-.0009,gray);B.decal(band([4.35,1.1],.55,.9,.1,PI*.95),s,s-.0008,gray);B.decal([[3.45,F],[3.78,F],[3.78,1.12],[3.45,1.12]],s,s-.0009,gray)
 const rose=(v,y)=>{const t=max(0,min(1,(v-5.0)/2.6));return M([.88-.10*t,.50+.10*t-.05*y,.56+.12*t])}
 const pinks=[];for(let i=0;i<=8;i++)pinks.push([5.35+.25*sin(i/8*PI),2.62-2.59*i/8]);B.decal([...pinks,[7.6,F],[7.6,2.62]],s,s-.001,rose)
 const pill=(v0,v1,y0,y1,f)=>{const q=(y1-y0)/2,o=[],n=8;for(let i=0;i<=n;i++){const t=-PI/2+PI*i/n;o.push([v1-q+q*cos(t),(y0+y1)/2+q*sin(t)])}for(let i=0;i<=n;i++){const t=PI/2+PI*i/n;o.push([v0+q+q*cos(t),(y0+y1)/2+q*sin(t)])}B.decal(o,s,s-.025,f,M(0xe8e2e6))}
 const candy=(v,y)=>{const t=(v-2.75)/2.3,u=(y-2)*2;return M([.80-.18*sin(t*5+u),.52+.10*cos(t*7),.78+.08*sin(t*6+2*u)])}
 pill(2.72,5.02,1.99,2.31,candy);P.print(at.history,[s-.027,2.26,4.86],[0,0,-1.98],[0,-.22,0],[-1,0,0],M(0x151518,2))
 pill(5.75,7.35,1.86,2.24,(v,y)=>M([.36+.12*sin(v*3),.60,.80]));P.print(at.value,[s-.027,2.225,7.12],[0,0,-1.14],[0,-.345,0],[-1,0,0],M(0x17181c,2))
 put('nmark',2.02,2.56,.58,M(0xc4161c,2));put('y1950',2.86,1.93,1.12,M(0x17171a,2));put('y1980',3.92,.985,.92,M(0x17171a,2));put('y2010',5.02,1.86,.80,M(0x17171a,2));put('y2025',5.62,1.80,.38,M(0xc42a30,2))
 const board=(key,v,y,w)=>{const h=w/at[key].ratio;B.decal(rounded(v-w-.012,v+.012,y-h-.012,y+.012,.05,3),s,s-.022,wall,gray);P.print(at[key],[s-.024,y,v],[0,0,-w],[0,-h,0],[-1,0,0],M([1,1,1],0))}
 board('panelA',2.92,1.68,1.18);board('panelB',3.92,.76,.86);board('panelC',5.02,1.66,.70)
 // 壁から突き出した白い枠の画面。
 const monitor=(key,v,y,w,h,k=1)=>{B.box(s-.17,s,y-h-.075,y+.075,v-w-.075,v+.075,M(0xf4f3f0,K.gloss),{skip:'S',cell:1});P.print(at[key],[s-.172,y,v],[0,0,-w],[0,-h,0],[-1,0,0],M([1,1,1],1,k))}
 monitor('blueA',2.62,.98,.92,.53);monitor('blueB',3.98,1.62,.72,.41);monitor('blueA',4.86,1.02,.60,.35,.9);for(const v of [5.96,6.62,7.28])monitor('dim',v,1.34,.50,.34,.8)
 for(const [v,y,q] of [[3.18,1.32,.14],[4.18,1.86,.13],[5.28,1.42,.12]]){B.decal(circle([v,y],q,18),s,s-.018,wall,gray);B.decal([[v+.02,y-q*.9],[v+.09,y-q*1.25],[v+.10,y-q*.7]],s,s-.017,wall)}
 for(const v of [2.35,4.55,6.7]){B.box(r-.07,r,2.70,2.86,v-.05,v+.05,M(0xe7dfcd,K.gloss));B.ball([r-.09,2.78,v],.05,M(0xe7dfcd,K.gloss),8)}
 // 奥の注文と受渡しの台、茶色の店名。位置は写真では確かめられない。
 B.box(-2.95,1.65,F,1.0,8.12,8.72,wall,{cell:.7});B.box(-3.0,1.70,1.0,1.04,8.08,8.76,M(0xb98f63,K.wood,.5),{cell:.8});B.box(-2.95,1.65,F,.09,8.115,8.12,M(0x5b5751))
 {const w=1.72,h=w/at.terrace.ratio;P.print(at.terrace,[-1.52,2.50,deep-.02],[w,0,0],[0,-h,0],[0,0,-1],M(brown.c,2));P.print(at.nichirei,[-1.52,2.09,deep-.02],[w,0,0],[0,-h,0],[0,0,-1],M(brown.c,2))}
 B.box(-2.35,-2.0,1.04,1.07,8.25,8.5,char);B.block([-2.18,1.20,8.42],[.30,.22,.02],char,{pitch:-.25});for(let i=0;i<3;i++)B.box(-.55+i*.42,-.24+i*.42,1.04,1.07,8.28,8.5,M(0x8d5f38,K.wood,i*.3))
}

export function theo({B,C,P,at,mobile,p}){
 const {l,r}=p,lamp=lighting({ambient:[.58,.55,.49],lamps:[[-.2,2.9,3.2,.40,.36,.29,2],[-2.4,2.9,2.4,.30,.27,.21,2],[-2.4,2.9,6,.30,.27,.21,2],[2.6,2.9,2.8,.32,.28,.22,2],[1.2,2.9,5,.30,.27,.21,2],[1.9,2.9,7.4,.36,.35,.35,1.7],[1.8,1.5,9.0,.30,.08,.22,1.1]],window:[[0,1.7,-.2,2.6,.55],[-4,1.6,3.8,2.2,.42]]})
 for(const q of [B,C,P])q.place(p.c,lamp)
 const deep=9.2,cream=M(0xe9e8df),tile=M(0xe6e7dc,K.tile,.098),small=M(0xecece2,K.tile,.058),pine=M(0xd8bd8d,K.wood,.4),gloss=M(0xf5f4f0,K.gloss)
 room(B,p,{deep,floor:M(0xc6bfb2,K.slab),right:tile,back:cream,ceiling:white})
 B.side(l,F,3,7.85,deep,1,cream);B.box(r-.60,r,F,3,.08,.56,tile,{cell:.8,skip:'yYS'})
 for(const [s,v] of [[-1.9,1.9],[-1.9,5.6],[1.9,4.9]])B.box(s-.035,s+.035,2.975,2.998,v-.75,v+.75,M(0x4a4a4b),{skip:'Y',cell:2});for(const v of [2.4,4.4])B.tube([.4,3,v],[.4,2.72,v],.02,steel,6);B.tube([.4,2.72,1.9],[.4,2.72,5.0],.018,steel,6)
 spots(B,[1.4,3.0,4.6,6.6].flatMap(v=>[[-2.9,v],[-.6,v],[2.3,v]]),3)
 // 曲面の注文台。白い小角タイル、浮いた裾、上の硝子の容器と、斜めの木の桟の棚。
 const oval=(q,n=mobile?28:44)=>Array.from({length:n},(_,i)=>{const t=2*PI*i/n,c=cos(t),d=sin(t);return [-.2+(1.38+q)*Math.sign(c)*abs(c)**.62,3.75+(.56+q)*Math.sign(d)*abs(d)**.62]})
 B.slab(oval(-.07),F,F+.10,M(0x6d6a63));B.slab(oval(0),F+.10,F+.96,small);B.slab(oval(.03),F+.96,F+1.0,gloss)
 const T0=F+1.0;for(let i=0;i<4;i++){const s=-.95+i*.30;C.lathe([s,T0,3.48],[[.095,0],[.10,.02],[.10,.20],[.035,.24]],M([.85,.87,.86],4,.14),14);B.lathe([s,T0,3.48],[[.08,0],[.08,.05+.03*(i%2)],[0,.06+.03*(i%2)]],M([0xd8a850,0xe8d7a8,0x9c6a34,0xd8a850][i]),12)}
 for(let i=0;i<5;i++)B.lathe([.30+i*.11,T0,3.42],[[.03,0],[.03,.13],[.012,.17],[.012,.20]],M([0xdfe5df,0xe7ded0][i%2],K.gloss),8)
 {const v=4.16,s0=-1.28,s1=.86,y0=T0+.02,y1=T0+1.0,back=M(0xcdb181,K.wood,.7);B.box(s0,s1,y0,y0+.03,v-.12,v+.05,pine);B.box(s0,s1,y1-.03,y1,v-.05,v+.05,pine)
  const n=mobile?11:18;for(let i=0;i<n;i++){const s=s0+.05+(s1-s0-.32)*i/(n-1);B.block([s+.13,(y0+y1)/2,v],[.032,y1-y0+.03,.045],back,{roll:-.27})}
  for(const y of [y0+.33,y0+.62])B.box(s0+.1,s1-.1,y,y+.018,v-.17,v-.02,pine)
  for(let i=0;i<7;i++)B.box(s0+.2+i*.26,s0+.36+i*.26,y0+.35,y0+.47+.03*(i%3),v-.15,v-.05,M([0xe2602a,0xf0e6d2,0x3a4a8f,0xe2602a][i%4]))
  for(let i=0;i<6;i++)B.lathe([s0+.3+i*.29,y0+.638,v-.10],[[.055,0],[.055,.09],[.022,.09]],M(i%2?0xe4b762:0xd99d49),12)}
 // 台の横に立つ白い端末。画面の文字は読めない。
 B.box(1.30,1.62,F,F+.98,3.62,3.90,M(0xe6ecea,K.gloss));B.block([1.46,F+1.18,3.76],[.30,.42,.06],M(0xe6ecea,K.gloss),{pitch:-.16});B.box(1.39,1.53,F+1.22,F+1.29,3.70,3.722,ink)
 // 北の壁の黒い画面。
 B.box(r-.07,r,1.80,2.44,2.05,3.17,ink);B.side(r-.072,1.83,2.41,2.08,3.14,-1,M(0x1f2a26,K.gloss))
 // 奥の実演区画。透明な仕切り、白い作業台、窯3台、白い腕形の機械、内照の壁。
 B.face(deep-.04,.40,2.72,F,2.96,-1,M([1,1,1],K.wave,1.0),{ua:.2,cell:.8})
 B.face(deep-.05,2.72,r,F,3,-1,tile);B.box(.33,.37,F,2.62,6.05,deep,steel,{cell:9,skip:'sSyY'})
 C.face(6.05,.35,r,F+.02,2.3,-1,M([.9,.95,.95],3,.09),{cell:1.2});C.side(.35,F+.02,2.3,6.05,deep-.05,-1,M([.9,.95,.95],3,.09),{cell:1.2})
 for(const [s,v] of [[.35,6.05],[1.98,6.05],[r-.02,6.05],[.35,7.6]])B.box(s-.02,s+.02,F,2.32,v-.02,v+.02,steel);B.box(.33,r,2.30,2.33,6.03,6.07,steel);B.box(.33,.37,2.30,2.33,6.05,deep,steel)
 B.box(3.10,3.24,F,2.05,6.20,6.30,M(0xe8a90c,K.gloss));B.box(3.02,3.09,F,2.1,6.2,6.3,steel)
 B.box(.62,3.02,.82,.87,6.22,7.34,M(0xd9d9d8,K.gloss));B.box(.68,2.96,F,.82,6.28,7.28,M(0x9b9c9d,K.steel))
 for(let i=0;i<4;i++)for(const v of [6.42,7.02]){const s=.86+i*.56;B.box(s,s+.20,.87,1.21,v,v+.035,M(0xf0f0ee,K.gloss));B.box(s,s+.07,1.21,1.25,v,v+.035,M(0xf0f0ee,K.gloss));B.box(s+.13,s+.20,1.21,1.25,v,v+.035,M(0xf0f0ee,K.gloss))}
 B.tube([2.62,1.24,6.36],[2.62,1.24,7.1],.018,steel,8);B.tube([2.62,1.24,6.52],[2.62,1.24,6.92],.125,M(0xd6a04f),18);for(const [v,f] of [[6.518,-1],[6.922,1]]){const k=[];for(let i=0;i<18;i++){const t=2*PI*i/18;k.push(B.v([2.62+.125*cos(t),1.24+.125*sin(t),v],[0,0,f],[cos(t),sin(t)],M(0xe9c57e)))}for(let i=1;i<17;i++)B.tri(k[0],k[i],k[i+1])}
 oven(B,[.86,7.95],-PI/2);oven(B,[1.62,8.72],0);oven(B,[2.52,8.72],0)
 // 腕形の機械。土台、回転台、二本の腕、先の把手。
 const arm=M(0xf4f4f2,K.gloss),o=[1.86,.87,7.72];B.box(1.55,2.18,F,.87,7.45,8.0,M(0x8f9091,K.steel));B.lathe(o,[[.15,0],[.15,.06],[.115,.08],[.115,.26],[.09,.30]],arm,18)
 const a=[1.86,1.24,7.72],b=[1.80,1.72,7.66],c=[2.16,1.86,7.40],d=[2.30,1.66,7.30];for(const q of [a,b])B.ball(q,.115,arm,12);B.tube(a,b,.092,arm,14,.080);B.tube(b,c,.078,arm,14,.055);B.ball(c,.06,arm,10);B.tube(c,d,.045,arm,10);B.box(d[0]-.09,d[0]+.09,d[1]-.05,d[1]-.02,d[2]-.03,d[2]+.03,steel);B.path([[1.80,1.84,7.66],[1.98,2.02,7.55],[2.2,1.93,7.42]],.012,M(0xd9d9d6),6)
 // 南の硝子沿いの丸い白卓。実写で確かめたのは白い天板まで。椅子と配置は仮。
 for(const [i,v] of [2,4.35,6.7].entries()){roundTable(B,-2.9,v,.36);const q=[[1.4,2.6],[3.75,4.95],[6.1,7.3]][i];chair(B,-2.9,q[0],0,{seat:pine,leg:M(0xd8d5cd,K.steel),wide:.40});chair(B,-2.9,q[1],PI,{seat:pine,leg:M(0xd8d5cd,K.steel),wide:.40})}
 // 奥の閉じた面と腰の高さの棚。
 B.box(l,.30,F,.92,8.55,deep,cream,{cell:.8});B.box(l,.30,.92,.95,8.50,deep,pine,{cell:.8})
 // 扉上の店名と、扉葉の札。
 {const w=1.44,h=w/at.theo.ratio;P.print(at.theo,[-w/2,2.79,.012],[w,0,0],[0,-h,0],[0,0,-1],M([1.12,1.10,1.05],3,1.0))}
 const f=p.w/2-.047-.024-.027;for(const [q,n] of [[f,-1]])P.print(at.open,[q-.012,1.38,-.62],[0,0,.24],[0,-.15,0],[n,0,0],M([1,1,1],0))
}
// 黒い筐体と透けた扉。上の小画面は暗いまま残し、映っていた顔の絵は写さない。
function oven(B,[s,v],t){
 const at=(a,y,b)=>[s+a*cos(t)+b*sin(t),y,v-a*sin(t)+b*cos(t)],box=(a,y,b,size,m)=>B.block(at(a,y,b),size,m,{yaw:t})
 box(0,.46,.10,[.74,.86,.62],M(0x1b1c20,K.gloss));box(0,1.32,.10,[.74,.84,.62],M(0x121317,K.gloss))
 box(0,1.38,-.215,[.54,.46,.012],lit([.50,.20,.09],.8));box(0,1.50,-.225,[.50,.018,.012],lit([1.3,.95,.60],1.2));box(0,1.36,-.226,[.36,.07,.012],M(0xd6a04f))
 for(const a of [-.32,.32])box(a,1.38,-.235,[.02,.56,.03],steel);box(0,1.08,-.24,[.60,.025,.04],steel);box(0,1.90,.0,[.32,.21,.04],M(0x0e0f12,K.gloss));box(0,1.77,.02,[.04,.08,.04],black)
}
