// NTTパビリオンの展示品と体験機器。手前が -v、壁側が +v の小さな枠で組む。
// 品目と並びは会期中の写真、大きさは同じ画面の台・人・既知の電話機から求めた推定。
import {F} from './hall-e03-kit.js'

export const caseTop=1.0
// 0 活版、1 電信、2 ダイヤル、3 プッシュ、4 携帯、5 スマートフォン
export function showcase(k,g,kind,light){
  const ink=0x1d1e25
  for(const u of [-.33,.33])for(const v of [-.245,.245])k.box(u-.018,u+.018,0,.83,v-.018,v+.018,ink,0,'上下')
  k.box(-.35,.35,.82,.985,-.265,.265,ink)
  k.box(-.365,.365,.985,caseTop,-.28,.28,0x4a4234,7)
  if(kind===2||kind===3)for(let i=0;i<7;i++){const a=i/6*Math.PI*2;k.box((i?.018*Math.cos(a):0)-.005,(i?.018*Math.cos(a):0)+.005,.905+(i?.018*Math.sin(a):0)-.005,.905+(i?.018*Math.sin(a):0)+.005,-.268,-.265,0x08080a,3)}
  const U=.335,V=.255,Y=1.4
  g.quad([-U,caseTop,-V],[U,caseTop,-V],[U,Y,-V],[-U,Y,-V],0xffffff);g.quad([-U,caseTop,V],[U,caseTop,V],[U,Y,V],[-U,Y,V],0xffffff)
  for(const s of [-1,1])g.quad([s*U,caseTop,-V],[s*U,caseTop,V],[s*U,Y,V],[s*U,Y,-V],0xffffff)
  g.quad([-U,Y,-V],[U,Y,-V],[U,Y,V],[-U,Y,V],0xffffff)
  for(const s of [-1,1])for(const t of [-1,1])g.box(s*U-.0025,s*U+.0025,caseTop,Y,t*V-.0025,t*V+.0025,0xc9b48f,1,'上下')
  for(const s of [-1,1]){g.box(-U,U,Y-.0025,Y+.0025,s*V-.0025,s*V+.0025,0xc9b48f,1);g.box(s*U-.0025,s*U+.0025,Y-.0025,Y+.0025,-V,V,0xc9b48f,1)}
  k.turned(0,0,0,()=>[letterpress,telegraph,dial,push,flip,slate][kind](k,light),caseTop)
}
function tilted(k,w,h,d,lean,y0,ink,type=7,v0=0){
  // 上端が奥へ傾く板。leanは水平からの角度(rad)。
  const c=Math.cos(lean),s=Math.sin(lean)
  const at=(u,a,b)=>[u,y0+a*s+b*c,v0+a*c-b*s]
  const q=(u,a,b)=>at(u,a,b),x=w/2
  k.quad(q(-x,0,d),q(x,0,d),q(x,h,d),q(-x,h,d),ink,type);k.quad(q(-x,0,0),q(-x,h,0),q(x,h,0),q(x,0,0),ink,type)
  for(const e of [-x,x])k.quad(q(e,0,0),q(e,0,d),q(e,h,d),q(e,h,0),ink,type)
  for(const a of [0,h])k.quad(q(-x,a,0),q(x,a,0),q(x,a,d),q(-x,a,d),ink,type)
  return at
}
function letterpress(k){
  const at=tilted(k,.30,.25,.022,1.03,.02,0xc4702c,7,-.075)
  // 版木の活字。個々の文字は写真で読めないため、凸の並びだけを作る。
  for(let i=0;i<9;i++)for(let j=0;j<7;j++){
    const u=-.124+i*.0305,a=.020+j*.031
    const p=(x,y,b)=>at(u+x,a+y,b)
    k.quad(p(0,0,.030),p(.023,0,.030),p(.023,.022,.030),p(0,.022,.030),0xd98a3e,7)
    k.quad(p(0,0,.022),p(.023,0,.022),p(.023,0,.030),p(0,0,.030),0x8c4a1c,7);k.quad(p(0,0,.022),p(0,0,.030),p(0,.022,.030),p(0,.022,.022),0x8c4a1c,7)
  }
  k.box(-.16,.16,0,.02,-.10,.09,0x231c17,7)
  for(const s of [-.1,.1])k.bar([s,.02,.075],[s,.19,.055],.006,0x2a2320,7)
  for(const [u,v,c]of [[.215,-.06,0xb5572a],[.215,.03,0x4a2c1c]])k.lathe([u,0,v],[[0,.022],[.045,.026],[.047,.021],[.012,.018]],c,7,12)
}
function telegraph(k){
  k.box(-.095,.095,0,.022,-.055,.055,0x6e3a1b,7);k.box(-.085,.085,.022,.032,-.046,.046,0x8a4c24,7)
  const brass=0xd7a441
  k.box(-.055,.02,.032,.040,-.018,.018,brass,7)
  for(const v of [-.016,.016])k.bar([-.01,.036,v],[-.01,.074,v],.0045,brass,7)
  k.bar([-.01,.066,-.02],[-.01,.066,.02],.004,brass,7)
  k.tube([[-.07,.060,0],[-.02,.068,0],[.035,.064,0],[.066,.058,0]],[.0045,.006,.0055,.004],brass,7,8)
  k.lathe([.068,.052,0],[[0,.010],[.010,.017],[.018,.016],[.022,.004]],0x1b1512,7,14)
  k.lathe([-.062,.040,0],[[0,.006],[.014,.006],[.016,.012],[.022,.012]],brass,7,12)
  for(const v of [-.028,.028]){k.lathe([.045,.032,v],[[0,.013],[.030,.013],[.031,.006]],0x7a2f1c,7,12);k.lathe([-.075,.032,v],[[0,.006],[.016,.006],[.017,.010],[.023,.010]],brass,7,10)}
}
function handset(k,p,q,ink,rise=.03){
  // 受話器。中央の握りと両端の受け口。
  const m=p.map((a,i)=>(a+q[i])/2)
  k.tube([p,[p[0]*.8+m[0]*.2,m[1]+rise*.72,p[2]*.8+m[2]*.2],[m[0],m[1]+rise,m[2]],[q[0]*.8+m[0]*.2,m[1]+rise*.72,q[2]*.8+m[2]*.2],q],[.017,.014,.0125,.014,.017],ink,7,10)
  for(const e of [p,q])k.lathe([e[0],e[1]-.024,e[2]],[[0,.021],[.004,.027],[.018,.026],[.030,.014]],ink,7,14)
}
function cord(k,p,q,ink,turns=11,r=.009){
  const list=[]
  for(let i=0;i<=turns*6;i++){
    const t=i/(turns*6),a=i/6*Math.PI*2,sag=Math.sin(t*Math.PI)
    list.push([p[0]+(q[0]-p[0])*t+sag*.05,Math.max(r+.003,p[1]+(q[1]-p[1])*t-sag*.03+r*Math.cos(a)),p[2]+(q[2]-p[2])*t+r*Math.sin(a)-sag*.03])
  }
  k.tube(list,.0028,ink,7,4,false)
}
function wedge(k,w,d,front,back,topW,topD,ink){
  const b=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]]
  const t=[[-topW/2,front,-topD/2],[topW/2,front,-topD/2],[topW/2,back,topD/2+.01],[-topW/2,back,topD/2+.01]]
  for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(b[i],b[j],t[j],t[i],ink,7)}
  k.quad(...t,ink,7)
}
function dial(k,light){
  const ink=light?0xe4d8bd:0x191817,ring=light?0xf4ead2:0xd9b257
  wedge(k,.215,.205,.050,.104,.150,.085,ink)
  k.box(-.075,.075,.100,.122,.022,.052,ink,7)
  handset(k,[-.105,.142,.036],[.105,.142,.036],ink)
  // 斜めの前面に置くダイヤル
  const n=[0,.70,-.714],c=[0,.052,-.071],at=(a,r,h)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)*.714+n[1]*h,c[2]+r*Math.sin(a)*.70+n[2]*h]
  k.tube([at(0,0,0),at(0,0,.010)],.046,ring,7,24)
  k.tube([at(0,0,.010),at(0,0,.013)],.017,light?0xc8bda3:0xe8ddc0,7,16)
  for(let i=0;i<10;i++){const a=.5+i*.50,p=at(a,.033,.0102),q=at(a,.033,.0110);k.tube([p,q],.0068,light?0x6d675b:0x201c17,7,8)}
  cord(k,[-.10,.03,.05],[-.11,.115,.036],light?0xd9ccb0:0x26221e)
}
function push(k,light){
  const ink=light?0xc7cbd0:0xe9dfc9
  wedge(k,.225,.225,.026,.070,.215,.205,ink)
  handset(k,[-.078,.064,-.075],[-.078,.092,.080],ink,.026)
  const up=v=>.030+(v+.105)*.205
  for(let i=0;i<12;i++){const u=-.022+i%3*.027,v=-.070+Math.floor(i/3)*.022;k.box(u,u+.020,up(v),up(v)+.007,v,v+.015,light?0x54585f:0xf7f1e2,7)}
  for(let i=0;i<8;i++){const v=-.072+i*.0125;k.box(.070,.094,up(v),up(v)+.004,v,v+.008,i%3?0xb9b19d:0xb04a35,7)}
  k.box(-.024,.094,up(.045),up(.045)+.012,.042,.082,0x26302b,7)
  cord(k,[-.10,.02,-.09],[-.078,.05,-.092],ink,9)
  if(light)k.bar([.098,.06,.09],[.108,.25,.10],.003,0xb9bcc0,7)
}
function flip(k){
  // 開いた折りたたみ形。1987年の札の台に立つ、写真の輪郭に合わせた。
  k.lathe([0,0,0],[[0,.038],[.008,.038],[.009,.012],[.03,.010]],0x2a2621,7,16)
  const a=tilted(k,.050,.098,.017,1.18,.028,0xd8cfbb,7,-.022)
  for(let i=0;i<12;i++){const u=-.016+i%3*.0125,y=.020+Math.floor(i/3)*.013;k.quad(a(u,y,.018),a(u+.009,y,.018),a(u+.009,y+.008,.018),a(u,y+.008,.018),0x8b8371,7)}
  const b=tilted(k,.050,.090,.013,1.44,.120,0xcfc6b2,7,.016)
  k.quad(b(-.018,.026,.0135),b(.018,.026,.0135),b(.018,.074,.0135),b(-.018,.074,.0135),0xf6f2dd,7)
  k.bar([-.026,.120,.012],[.026,.120,.012],.009,0xb7ad99,7)
  k.tube([[.024,.206,.02],[.052,.17,.0],[.060,.09,-.03],[.054,.012,-.055],[.02,.006,-.075]],.003,0x1c1a19,7,5)
}
function slate(k){
  k.box(-.045,.045,0,.012,-.03,.04,0x24211e,7)
  const a=tilted(k,.061,.115,.0116,1.18,.012,0x2a2a2c,7,-.02)
  k.quad(a(-.026,.020,.0122),a(.026,.020,.0122),a(.026,.098,.0122),a(-.026,.098,.0122),0x0a0b0d,13)
  k.tube([a(0,.010,.0116),a(0,.010,.0126)],.0058,0x5c5a57,7,14)
}

// 3Dメガネの盆。仕切りの中に、つるを畳んだ眼鏡を並べる。
export function glassesTray(k){
  k.box(-.62,.62,0,.80,-.30,.30,0x17171b);k.box(-.66,.66,.795,.815,-.33,.33,0x1c1c21)
  for(const o of [-.62,.02]){
    const y=.815
    k.box(o,o+.60,y,y+.012,-.29,.29,0xb9b8b4)
    for(const u of [o,o+.594])k.box(u,u+.012,y,y+.075,-.29,.29,0x141417)
    for(const v of [-.29,-.176,-.062,.052,.166,.280])k.box(o,o+.606,y,y+.075,v-.005,v+.007,0x141417)
    for(let r=0;r<5;r++)for(let i=0;i<4;i++){
      const u=o+.078+i*.142,v=-.236+r*.114
      for(const s of [-1,1]){k.tube([[u+s*.034,y+.034,v-.004],[u+s*.034,y+.034,v+.001]],.024,0x26282b,13,10);k.bar([u+s*.062,y+.040,v],[u-s*.050,y+.030,v+.026],.0032,0x101012,13,4)}
      k.bar([u-.012,y+.040,v],[u+.012,y+.040,v],.004,0x101012,13,4)
    }
  }
}
export function spotCooler(k,zone=0){
  k.box(-.22,.22,.06,.98,-.24,.24,0xd9d6cc,zone);k.box(-.235,.235,.98,1.10,-.25,.25,0x9ab6b4,zone)
  for(let i=0;i<9;i++)k.box(-.17,.17,.36+i*.058,.385+i*.058,-.246,-.238,0x8e8d86,zone)
  for(const u of [-.17,.17])for(const v of [-.19,.19])k.bar([u-.012,.03,v],[u+.012,.03,v],.03,0x3b3b3b,0,8)
}
// 公衆電話の箱。開口が +v。
function booth(k,g,colour){
  const teal=0x14788a,w=.235,d=.21,Y=.80
  k.rounded(-w,w,0,Y,-d,d,.055,teal,13,4,true)
  k.quad([-w+.02,.02,-d+.012],[w-.02,.02,-d+.012],[w-.02,Y-.02,-d+.012],[-w+.02,Y-.02,-d+.012],0xe6decb,0)
  k.quad([-w+.012,.02,-d],[w-.012,.02,-d],[w-.012,Y-.02,-d],[-w+.012,Y-.02,-d],teal,13)
  for(const s of [-1,1])k.quad([s*(w-.016),.03,-d+.01],[s*(w-.016),.03,d-.02],[s*(w-.016),Y-.03,d-.02],[s*(w-.016),Y-.03,-d+.01],0xe6decb,0)
  k.box(-w+.012,w-.012,.032,.045,-d+.012,d-.012,0xb9b6ad,6);k.box(-w+.012,w-.012,Y-.045,Y-.032,-d+.012,d-.012,0xf6f1e4,0)
  k.box(-.17,.17,Y-.050,Y-.045,-.02,.10,0xfff6e2,3)
  // 前扉の黒い枠と透明板
  const v=d+.006
  for(const s of [-1,1])k.box(s*(w-.030)-.014,s*(w-.030)+.014,.055,Y-.05,v-.02,v+.008,0x17191b,13)
  k.box(-w+.018,w-.018,Y-.076,Y-.048,v-.02,v+.008,0x17191b,13);k.box(-w+.018,w-.018,.048,.074,v-.02,v+.008,0xb7b9b8,6)
  g.quad([-w+.04,.07,v],[w-.04,.07,v],[w-.04,Y-.07,v],[-w+.04,Y-.07,v],0xffffff)
  k.print('howto',[-.196,Y-.080,v+.010],[.196,Y-.080,v+.010],[.196,Y-.297,v+.010],[-.196,Y-.297,v+.010])
  k.print('hot',[-.15,.072,v+.0105],[.15,.072,v+.0105],[.15,.037,v+.0105],[-.15,.037,v+.0105])
  if(colour===0x18a39e){
    // 卓上形のプッシュホン
    const y=.046
    const p=(u,h,z)=>[u,y+h,z]
    k.quad(p(-.10,0,.11),p(.10,0,.11),p(.075,.100,-.02),p(-.075,.100,-.02),colour,13);k.quad(p(-.10,0,-.11),p(.10,0,-.11),p(.075,.100,-.06),p(-.075,.100,-.06),colour,13);k.quad(p(-.075,.100,-.02),p(.075,.100,-.02),p(.075,.100,-.06),p(-.075,.100,-.06),colour,13)
    for(const s of [-1,1])k.quad(p(s*.10,0,.11),p(s*.10,0,-.11),p(s*.075,.100,-.06),p(s*.075,.100,-.02),colour,13)
    k.print('pad',p(-.042,.086,-.0005),p(.042,.086,-.0005),p(.046,.016,.0905),p(-.046,.016,.0905))
    k.tube([p(-.112,.112,-.04),p(-.09,.136,-.04),p(0,.143,-.04),p(.09,.136,-.04),p(.112,.112,-.04)],[.026,.018,.016,.018,.026],colour,13,10)
    const coil=[];for(let i=0;i<=70;i++){const t=i/70,a=i*.95;coil.push(p(-.112-.045*Math.sin(t*3.1)+.008*Math.cos(a),.09-.075*t+.006*Math.sin(a),.0+.085*t+.006*Math.sin(a)))}
    k.tube(coil,.0036,colour,13,4,false)
  }else{
    // 据置形の公衆電話。前面上部が斜め、受話器は左側面。
    const y=.050,x=.118
    k.rounded(-x,x,y,y+.150,-.12,.085,.018,colour,13)
    k.quad([-x+.004,y+.146,.085],[x-.004,y+.146,.085],[x-.012,y+.315,.020],[-x+.012,y+.315,.020],colour,13)
    k.quad([-x+.012,y+.315,.020],[x-.012,y+.315,.020],[x-.012,y+.322,-.11],[-x+.012,y+.322,-.11],colour,13)
    k.quad([-x+.012,y+.322,-.11],[x-.012,y+.322,-.11],[x-.004,y+.146,-.12],[-x+.004,y+.146,-.12],colour,13)
    for(const s of [-1,1])k.quad([s*(x-.004),y+.146,.085],[s*(x-.004),y+.146,-.12],[s*(x-.012),y+.322,-.11],[s*(x-.012),y+.315,.020],colour,13)
    const face=(u,t,e=.002)=>[u,y+.146+.169*t,.085-.065*t+e]
    k.print('pad',face(.012,.86),face(.092,.86),face(.092,.32),face(.012,.32))
    k.quad(face(-.088,.80),face(-.02,.80),face(-.02,.62),face(-.088,.62),0xdedbd0,6)
    k.print('police',[-.078,y+.105,.0865],[.078,y+.105,.0865],[.078,y+.050,.0865],[-.078,y+.050,.0865])
    k.box(-.05,-.036,y+.322,y+.392,-.075,-.05,colour,13);k.box(.036,.05,y+.322,y+.392,-.075,-.05,colour,13);k.box(-.05,.05,y+.322,y+.345,-.075,-.055,colour,13)
    k.tube([[-x-.030,y+.05,.05],[-x-.036,y+.10,.035],[-x-.038,y+.19,.012],[-x-.036,y+.28,-.012],[-x-.030,y+.32,-.02]],[.022,.017,.0155,.017,.022],colour,13,10)
  }
  k.bar([-w+.02,.33,v+.02],[w-.01,.43,v+.02],.0035,0x15171a,13,5)
}
export function telephones(k,g){
  const pole=0x1d2436
  k.tube([[0,0,0],[0,.98,0]],.056,pole,13,16);k.lathe([0,0,0],[[0,.085],[.012,.085],[.014,.056]],pole,13,16)
  k.box(-.05,.05,.80,.86,.050,.060,0xc9ccd0,6)
  for(const s of [-1,1]){
    const end=s<0?.78:.98,x=.92,arc=[[0,.60,0],[s*(x-.16),.60,0]]
    for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;arc.push([s*(x-.16+.16*Math.sin(a)),.60+.16*(1-Math.cos(a)),0])}
    arc.push([s*x,end,0]);k.tube(arc,.044,pole,13,12)
  }
  ;[[-.92,.78,0x18a39e,-9],[0,.98,0xf0dc4a,0],[.92,.98,0xb81f26,9]].forEach(([u,y,c,turn])=>k.turned(u,0,-turn,()=>g.turned(u,0,-turn,()=>booth(k,g,c),y),y))
}
// いのちふれあう伝話。縦形画面、机、冷風機、黒い立て看板。
export function touchStation(k){
  const green=0x7bab1a,edge=0x628d10
  k.box(-.48,.48,0,2.16,-.18,.18,green,13);k.box(-.55,.55,2.16,2.46,-.22,.26,edge,13)
  k.print('calling',[-.46,2.41,.262],[.46,2.41,.262],[.46,2.21,.262],[-.46,2.21,.262])
  k.box(-.36,.36,.80,2.02,.18,.186,0x14181a,13)
  k.print('touch',[-.32,1.99,.188],[.32,1.99,.188],[.32,.86,.188],[-.32,.86,.188])
  k.print('mark',[-.42,2.12,.1815],[-.27,2.12,.1815],[-.27,2.072,.1815],[-.42,2.072,.1815],0xffffff,4)
  k.box(-.42,.42,.78,.94,.18,.94,green,13);k.box(-.40,.40,0,.78,.62,.90,edge,13)
  k.print('desk',[-.36,.942,.28],[.36,.942,.28],[.36,.942,.92],[-.36,.942,.92])
  k.box(-.035,.035,.94,1.27,.27,.30,0x1a1c1e,13)
  k.lathe([.422,.86,.74],[[0,.0],[.001,.030]],0xb9bdbf,6,12)
  k.tube([[.43,.86,.74],[.50,.70,.76],[.51,.44,.78],[.42,.28,.80],[.33,.42,.93],[.36,.80,.95],[.33,.95,.86]],.0075,0x5fc62e,13,6)
}
export function chiller(k){
  k.box(-.24,.24,.02,1.02,-.24,.24,0xdcd8cb,12);k.box(-.25,.25,1.02,1.20,-.25,.25,0x176a78,13)
  k.box(-.12,.04,.16,.32,.241,.244,0xf4f4f0,12)
  k.tube([[.0,1.20,.0],[.0,1.32,.0],[-.05,1.42,.01],[-.16,1.47,.03]],.085,0x176a78,13,14)
  const hose=[],r=[];for(let i=0;i<=26;i++){const t=i/26;hose.push([-.14-.46*t,1.46+.05*Math.sin(t*3.1)-.16*t*t,.03+.05*t]);r.push(.088+.010*(i%2))}
  k.tube(hose,r,0xe9e7df,12,14)
}
export function noticeStand(k){
  k.rounded(-.33,.33,.05,1.24,-.022,.022,.05,0x15171b,13);k.print('inochi',[-.285,1.17,.0235],[.285,1.17,.0235],[.285,.083,.0235],[-.285,.083,.0235])
  k.box(-.31,.31,0,.05,-.20,.24,0x101215,13)
  for(const u of [-.17,-.06]){const ring=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*1.75-.4;ring.push([u,1.235+.045*Math.cos(a),.05*Math.sin(a)])}k.tube(ring,.013,0xd0a673,13,8)}
}
export function parasol(k){
  k.lathe([0,0,0],[[0,.38],[.05,.385],[.09,.36],[.10,.05]],0xe2e0da,12,24);k.tube([[0,.09,0],[0,2.72,0]],.026,0x24272c,13,10);k.tube([[0,.09,0],[0,.55,0]],.038,0x9da1a5,6,10)
  const e=1.42,y=2.28,top=2.78,white=0xf0eee6
  const rim=[];for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,m=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));rim.push([e*Math.cos(a)/m,y,e*Math.sin(a)/m])}
  rim.forEach((p,i)=>{const q=rim[(i+1)%8];k.quad([0,top,0],p,q,[0,top,0],white,12);k.quad(p,q,[q[0],y-.12,q[2]],[p[0],y-.12,p[2]],white,12);k.bar([0,top-.05,0],[p[0]*.98,y+.01,p[2]*.98],.010,0x24272c,13,5);k.bar([0,2.05,0],[p[0]*.5,(top+y)/2-.03,p[2]*.5],.008,0x24272c,13,5)})
}
export const floorLevel=F
