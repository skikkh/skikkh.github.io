// NTTパビリオン3棟の館内、棟間の幕屋、南西の電話コーナー。
// 平面は公式の施設平面図を棟ごとに実測の外壁へ合わせた読取値、高さは来場写真の人・扉・画面との比による推定。
import {F,wings,along,world} from './hall-e03-kit.js'
import {showcase,glassesTray,spotCooler,telephones,touchStation,chiller,noticeStand,parasol} from './hall-e03-objects.js'

const wall=0x474751,black=0x121216,trim=0x1d1d22,leaf=0xc9c9d2,frame=0x8b8b94
export const top=2.42
// 外壁の開口。棟、面（南0・東1・北2・西3）、棟の座標での始端と終端
export const doors=[[0,2,-7.5,-3.05],[0,2,2.95,6.65],[1,0,-6.3,-2.1],[1,1,4.98,8.2],[2,3,-7.7,-5.4],[2,2,5.38,7.48,2.55]]
export const paths={
  ab:{west:[[394.62,-180.4],[395.94,-172.63]],east:[[399.97,-178.5],[400.88,-173.12]],roof:2.55},
  bc:{west:[[410.94,-176.15],[415.51,-172.33]],east:[[412.44,-180.37],[418.21,-175.55]],roof:2.39}
}
export const office=along([422.59,-177.05],[436.39,-179.53])
export const phones={u:3.06,v:1.27},station={u:6.2,v:.62}

// 展示台。k=0が角に近い活版、5がスマートフォン。
export const cases=Array.from({length:12},(_,i)=>{
  const k=i%6,a=7.178-2.7-1.6*k
  return i<6?{kind:k,u:a,v:6.35,deg:0,light:false}:{kind:k,u:6.35,v:a,deg:-90,light:true}
})
export const seats=[[-2.7,-1.5,.45],[-1.5,-.2,1.2],[.1,-2.3,.45],[.35,-.6,1.2],[-2.6,1.5,1.2],[-.9,2.0,.45],[2.1,-2.4,1.2],[2.3,.3,.45],[1.2,1.4,.45],[-.4,3.5,1.2]]
export const chain=[[.2,5.25],[1.2,5.25],[2.2,5.25],[3.2,5.25]]
export const arc=(cu,cv,R,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cu+R*Math.sin(t),cv+R*Math.cos(t),t]})
export const rails=[arc(-1.35,-7.53,9.43,-.684,.684,22),arc(-1.35,-7.53,11.58,-.509,-.268,7),arc(-1.35,-7.53,11.58,.268,.509,7)]
export const scanners=[-2.2,0,2.2],scanV=1.9
export const belts=[[[-3.35,3.15],[-1.7,3.15],[0,3.15],[1.7,3.15],[3.35,3.15]]]

// 開口のある直線壁。axisの向きにa→b、厚みt0〜t1。
function run(k,axis,a,b,t0,t1,Y,ink,holes=[],y0=0){
  const put=(p,q,y,Z)=>{if(q-p>.002&&Z-y>.002)axis==='u'?k.box(p,q,y,Z,t0,t1,ink):k.box(t0,t1,y,Z,p,q,ink)}
  let at=a
  for(const [p,q,h]of holes){put(at,p,y0,Y);put(p,q,h,Y);at=q}
  put(at,b,y0,Y)
}
function slant(k,[u,v],[U,V],y,Y,ink){k.quad([u,y,v],[U,y,V],[U,Y,V],[u,Y,v],ink)}
function door(k,u,v,deg,w=.93){
  k.turned(u,v,deg,()=>{
    k.box(0,w,F+.01,top-.03,-.022,.022,leaf)
    for(const s of [-1,1]){
      k.box(w-.15,w-.115,.92,1.62,s*.052-.01,s*.052+.01,0x111114,6)
      for(const y of [.97,1.55])k.box(w-.145,w-.12,y,y+.03,Math.min(0,s*.05),Math.max(0,s*.05),0x111114,6)
      k.box(w-.16,w-.105,.80,.87,s*.026-.004,s*.026+.004,0x222226,6)
    }
    k.bar([.06,top-.10,.045],[.42,top-.10,.045],.018,0x77777d,6,6)
  })
}
// 出口の戸。白く、縦長の窓は片方だけ、取っ手は細い銀の棒（公式VR 159番）。
function exitDoor(k,u,v,deg,w,glass){
  k.turned(u,v,deg,()=>{
    k.box(0,w,F+.01,2.53,-.022,.022,0xe2e0da)
    for(const s of [-1,1]){
      if(glass)k.box(w-.30,w-.16,.45,1.56,s*.023-.002,s*.023+.002,0x111114,6)
      k.bar([w-.09,.54,s*.062],[w-.09,1.37,s*.062],.012,0x9a9a9e,6,8)
      for(const y of [.66,1.25])k.bar([w-.09,y,0],[w-.09,y,s*.062],.009,0x9a9a9e,6,6)
    }
  })
}
// 棒状の灯具。発光粒が一列に並ぶ。
function lineLamp(k,u,v,deg,y,len=.62){
  k.turned(u,v,deg,()=>{
    k.box(-len/2-.02,len/2+.02,y,y+.05,-.045,.045,0x1a1a1f)
    k.box(-len/2,len/2,y-.004,y,-.036,.036,0x6f6a9c,3)
    const n=Math.round(len/.055)
    for(let i=0;i<n;i++)k.box(-len/2+.055*i+.012,-len/2+.055*i+.046,y-.008,y-.004,-.024,.024,0xf6f2ff,3)
  })
}
function spot(k,u,y,v,deg,lit=0xfff0cf){
  k.turned(u,v,deg,()=>{
    k.bar([0,.45,0],[0,.16,0],.012,0x1a1a1d,6,5);k.box(-.10,.10,.10,.16,-.012,.012,0x18181b)
    k.tube([[0,.10,-.10],[0,0,0],[0,-.10,.10]],[.055,.075,.085],0x18181b,0,12)
    k.tube([[0,-.102,.102],[0,-.108,.108]],.066,lit,3,12)
    for(const s of [-1,1]){
      k.quad([s*.085,-.05,.15],[s*.085,-.15,.05],[s*.17,-.27,.15],[s*.17,-.15,.27],0x151518)
      k.quad([-.08,-.10+s*.075,.10+s*.075],[.08,-.10+s*.075,.10+s*.075],[.12,-.20+s*.13,.20+s*.13],[-.12,-.20+s*.13,.20+s*.13],0x151518)
    }
  },y)
}
function moving(k,u,y,v,deg){
  k.turned(u,v,deg,()=>{
    k.box(-.16,.16,.30,.42,-.11,.11,0x1a1a1e);for(const s of [-1,1])k.box(s*.145-.02,s*.145+.02,-.06,.30,-.05,.05,0x1f1f24)
    k.tube([[0,.10,-.12],[0,.0,.0],[0,-.14,.17]],[.08,.12,.10],0x222228,13,14);k.tube([[0,-.142,.172],[0,-.150,.181]],.075,0xa9b8ea,14,14)
    k.bar([-.05,.42,0],[-.05,.58,0],.018,0x4a4a50,6,5)
  },y)
}
function projector(k,u,y,v,ink=0xc9c9cc){
  k.box(u-.30,u+.30,y,y+.24,v-.27,v+.27,ink,13);k.tube([[u+.10,y+.12,v+.27],[u+.10,y+.12,v+.36]],.062,0x15151a,13,12)
  for(const a of [-.24,.24])for(const b of [-.2,.2])k.bar([u+a,y+.24,v+b],[u+a,y+.85,v+b],.012,0x35353a,6,5)
}
function strip(k,points,y,Y,s0,type,ink=0xffffff){
  let s=s0
  for(let i=1;i<points.length;i++){
    const [a,b]=[points[i-1],points[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1])
    k.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],ink,type,[[s,y],[s+d,y],[s+d,Y],[s,Y]]);s+=d
  }
}
const film=(k,p,q,s,t,y,Y)=>k.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],0xffffff,1,[[s,y],[t,y],[t,Y],[s,Y]])

function first(k,g){
  // 入口側。二組の扉の内側から西の通路へ。
  k.plate(-8,8,-8,8,F,0x56555e,2)
  run(k,'v',-7.96,7.6,-7.9,-7.6,3.25,wall)
  run(k,'u',-7.6,-2.9,-7.24,-7.06,3.25,wall,[[-7.5,-5.5,top],[-5.0,-3.05,top]])
  k.box(-5.5,-5.0,0,top,-7.96,-7.24,frame);k.box(-7.6,-7.5,0,top,-7.96,-7.24,frame);k.box(-3.05,-2.9,0,3.25,-7.96,-4.9,wall)
  k.box(-7.6,-2.9,top,top+.12,-7.96,-7.24,frame)
  door(k,-7.48,-7.30,-83);door(k,-5.52,-7.30,-97);door(k,-4.98,-7.30,-83);door(k,-3.07,-7.30,-97)
  run(k,'u',-4.95,-2.9,-5.05,-4.9,3.25,wall)
  k.plate(-7.6,-2.9,-7.06,-4.9,3.2,0x4a4a54);k.plate(-7.6,-4.95,-4.9,6.6,3.2,0x4a4a54)
  k.box(-7.6,-4.95,3.12,3.2,-2.35,-2.29,0x23232a);k.box(-7.6,-4.95,3.12,3.2,.30,.36,0x23232a);k.box(-7.6,-4.95,3.12,3.2,2.63,2.69,0x23232a)
  for(const v of [-6.2,-4.0,-1.4,1.2,3.7,5.7])lineLamp(k,-6.28,v,90,3.13)
  run(k,'u',-7.6,-4.95,6.6,6.75,3.25,wall)
  k.print('logo',[-5.25,2.02,6.592],[-7.3,2.02,6.592],[-7.3,1.42,6.592],[-5.25,1.42,6.592],wall,4)
  k.print('powered',[-5.90,1.32,6.592],[-6.65,1.32,6.592],[-6.65,1.24,6.592],[-5.90,1.24,6.592],wall,4)
  k.print('journey',[-5.40,1.14,6.592],[-7.15,1.14,6.592],[-7.15,.86,6.592],[-5.40,.86,6.592],wall,4)
  spot(k,-6.28,3.0,5.35,0,0xe8e2ff)
  // 展示室の仕切り
  run(k,'v',-5.05,7.6,-4.95,-4.45,5.3,0x26262c,[[4.6,6.5,2.6]])
  run(k,'u',-4.45,7.6,-4.9,-4.4,5.3,0x26262c,[[3.9,6.2,2.5]])
  run(k,'u',-4.45,7.9,7.42,7.6,5.3,black);run(k,'v',-8,7.6,7.6,7.9,5.3,0x26262c)
  k.box(7.42,7.6,0,5.3,-4.4,7.42,black)
  k.plate(-4.95,7.6,-4.9,7.6,5.2,black)
  for(let i=0;i<5;i++){k.box(-4.45,7.45,4.40,4.47,-3.2+i*2.4,-3.14+i*2.4,0x25252a,6);k.box(-3.3+i*2.4,-3.24+i*2.4,4.47,4.54,-4.4,7.42,0x25252a,6)}
  for(let i=0;i<8;i++)k.bar([-4.4,4.62,-4+i*1.5],[7.4,4.62,-4+i*1.5],.024,0x3a3a40,6,6)
  // L字の画面。角は丸い一続き。
  const S=.2,E=3.6
  film(k,[-4.45,7.35],[6.55,7.35],11.628,.628,S,E)
  for(let i=0;i<10;i++){const p=i/10*Math.PI/2,q=(i+1)/10*Math.PI/2;film(k,[6.55+.8*Math.sin(p),6.55+.8*Math.cos(p)],[6.55+.8*Math.sin(q),6.55+.8*Math.cos(q)],.6283-.8*p,.6283-.8*q,S,E)}
  film(k,[7.35,6.55],[7.35,-4.4],-.628,-11.578,S,E)
  const edge=[[-4.45,7.33],[6.55,7.33],...Array.from({length:10},(_,i)=>{const t=(i+1)/10*Math.PI/2;return [6.55+.78*Math.sin(t),6.55+.78*Math.cos(t)]}),[7.33,-4.4]]
  strip(k,edge,0,S,0,0,0x0c0c0f);strip(k,edge,E,E+.06,0,0,0x1c1c20)
  // 画面上の帯。小窓の奥が発光する。
  const band=(p,q,s,t)=>k.quad(p[0],p[1],q[1],q[0],0x1b1b1f,8,[[s,0],[s,1],[t,1],[t,0]])
  const at=(a,d,y)=>[7.178-a,y,7.35-d],bt=(a,d,y)=>[7.35-d,y,7.178-a]
  for(const f of [at,bt]){
    const o=f===at?1:-1
    band([f(1.8,1.6,4.16),f(1.8,2.6,3.90)],[f(10.4,1.6,4.16),f(10.4,2.6,3.90)],1.8*o,10.4*o)
    band([f(1.8,2.6,3.90),f(1.8,2.6,4.16)],[f(10.4,2.6,3.90),f(10.4,2.6,4.16)],1.8*o,10.4*o)
    for(const a of [2,5,8,10.3])k.bar(f(a,2.1,4.02),f(a,2.1,4.42),.014,0x3b3b40,6,5)
  }
  for(const c of cases){
    k.turned(c.u,c.v,c.deg,()=>g.turned(c.u,c.v,c.deg,()=>showcase(k,g,c.kind,c.light),F),F)
    const d=c.deg?[c.u-1.15,c.v]:[c.u,c.v-1.15]
    spot(k,d[0],3.72,d[1],c.deg)
    k.turned(d[0],d[1],c.deg,()=>k.box(.38,.62,3.66,3.90,-.12,.12,0x18181b,13))
  }
  for(const [u,v]of [[-2,-2.2],[1.2,-2.4],[-1.4,1],[2.2,.9]])spot(k,u,4.22,v,-45,0xdfeaff)
  for(const [u,v,w]of seats)k.turned(u,v,-45,()=>{k.rounded(-w/2,w/2,.015,.45,-.225,.225,.02,0x2b2b32,0,2);k.box(-w/2+.03,w/2-.03,0,.03,-.2,.2,0x08080a)},F)
  chain.forEach(([u,v],i)=>{
    k.lathe([u,F,v],[[0,.15],[.02,.15],[.045,.05],[.05,.016],[.86,.016],[.90,.032],[.93,.0]],0xdedee2,13,14)
    if(!i)return
    const p=chain[i-1],list=[]
    for(let j=0;j<=12;j++){const t=j/12;list.push([p[0]+(u-p[0])*t,F+.84-.26*4*t*(1-t),v])}
    for(let j=1;j<list.length;j++)k.bar(list[j-1],list[j],j%2?.011:.007,0xe6e6ea,13,5)
  })
  // 展示室を出た前室。掲示と棟間へ抜ける扉。
  k.plate(.18,7.6,-7.06,-4.9,3.3,0x202026);k.box(.18,.3,0,3.3,-7.96,-4.9,wall)
  run(k,'u',.3,7.6,-7.24,-7.06,3.35,wall,[[2.95,5.0,top],[5.45,6.65,top]])
  k.box(2.83,2.95,0,top,-7.96,-7.24,frame);k.box(5.0,5.45,0,top,-7.96,-7.24,frame);k.box(6.65,6.77,0,top,-7.96,-7.24,frame);k.box(2.83,6.77,top,top+.12,-7.96,-7.24,frame)
  door(k,2.97,-7.04,97,1.0);door(k,4.98,-7.04,84,1.0);door(k,5.47,-7.04,97,1.14)
  for(const u of [1.2,2.4,3.6,4.8,6.0])lineLamp(k,u,-5.95,0,3.22,.5)
  k.box(.42,2.42,.82,2.22,-7.06,-7.045,0x34343c);k.print('z1',[.42,2.20,-7.042],[2.42,2.20,-7.042],[2.42,.84,-7.042],[.42,.84,-7.042],0x34343c,4)
  k.plate(3.0,6.6,-7.98,-7.1,F+.006,0x1a1a1d)
}

function second(k,g){
  const o=[-1.35,1.2],R=7.9,Y=6.3,D=Math.PI/180
  k.plate(-9.75,9.75,-9.75,9.75,F,0x35353c,2)
  k.plate(-9.4,9.4,-6,9.5,Y,black)
  // 円い壁。入口と出口の上は3mから上の垂れ壁にする。
  const curved=(a,b,y,ink=0x222228)=>{
    const n=Math.max(2,Math.ceil(Math.abs(b-a)/4))
    for(const r of [R,R+.16]){const p=arc(...o,r,a*D,b*D,n);for(let i=1;i<p.length;i++)slant(k,p[i-1],p[i],y,Y,ink)}
    for(const t of [a,b]){const p=arc(...o,R,t*D,t*D,1)[0],q=arc(...o,R+.16,t*D,t*D,1)[0];slant(k,p,q,y,Y,ink)}
    if(y>1){const p=arc(...o,R,a*D,b*D,n),q=arc(...o,R+.16,a*D,b*D,n);for(let i=1;i<p.length;i++)k.quad([p[i-1][0],y,p[i-1][1]],[p[i][0],y,p[i][1]],[q[i][0],y,q[i][1]],[q[i-1][0],y,q[i-1][1]],ink)}
  }
  curved(-123.9,-37,0);curved(-37,-6.9,3);curved(-6.9,43.5,0);curved(43.5,66.9,3);curved(66.9,123.9,0)
  // LEDの湾曲画面と縁
  const N=30,A=.5411,c=[-1.35,7.8]
  const p=i=>{const t=-A+2*A*i/N;return [c[0]+12.9*Math.sin(t),c[1]-12.9*Math.cos(t),12.9*t]}
  for(let i=0;i<N;i++){
    const a=p(i),b=p(i+1);film(k,a,b,a[2],b[2],.15,4.75)
    slant(k,a,b,0,.15,0x0b0b0e);slant(k,a,b,4.75,Y,0x101014)
    const q=[[a[0]+(c[0]-a[0])*.004,a[1]+(c[1]-a[1])*.004],[b[0]+(c[0]-b[0])*.004,b[1]+(c[1]-b[1])*.004]]
    slant(k,q[0],q[1],4.72,4.80,0x2a2a30)
  }
  // 観覧の手すり
  for(const line of rails){
    for(const y of [.24,.50,.76])k.tube(line.map(([u,v])=>[u,F+y,v]),.012,0x9a9aa0,6,6)
    k.tube(line.map(([u,v])=>[u,F+1.0,v]),.024,0x34343a,13,8)
    line.forEach(([u,v],i)=>{if(i%3===0||i===line.length-1){k.bar([u,F,v],[u,F+1,v],.019,0x3b3b42,6,8);k.lathe([u,F,v],[[0,.06],[.012,.06],[.014,.02]],0x3b3b42,6,10)}})
  }
  for(const [u,v]of arc(-1.35,-7.53,12.55,-.42,.42,14))k.box(u-.016,u+.016,F+.001,F+.006,v-.016,v+.016,0xe9ecff,3)
  // 天井の発光格子
  for(let i=0;i<9;i++)k.box(-6.875+1.375*i,-6.825+1.375*i,5.33,5.38,-3.2,5.05,0xf4f2e8,11)
  for(let i=0;i<7;i++)k.box(-6.875,4.175,5.33,5.38,-3.225+1.375*i,-3.175+1.375*i,0xf4f2e8,11)
  for(const v of [-2.55,.35,3.1,5.6])for(const y of [5.62,5.95])k.bar([-8.2,y,v],[5.6,y,v],.025,0x3a3a41,6,6)
  for(const u of [-6,-3.2,.5,3.4])k.bar([u,6.12,-4],[u,6.12,7],.025,0x3a3a41,6,6)
  for(let i=0;i<9;i++){const u=-6.4+i*1.262,v=-2.25+.032*(u+1.35)**2;moving(k,u,4.92,v,i%2?168:192)}
  projector(k,-4.3,4.62,.8);projector(k,1.6,4.62,.8)
  for(const [u,v]of [[-6.9,2.6],[4.2,2.6],[-6.2,-1.2],[3.6,-1.2]]){k.box(u-.17,u+.17,4.55,5.15,v-.16,v+.16,0x141418,13);k.bar([u,5.15,v],[u,5.9,v],.018,0x3a3a41,6,6)}
  // 南の扉から円形室まで
  const e=0x3b3b44
  run(k,'v',7.45,9.45,-6.42,-6.3,3.05,e);run(k,'v',9.0,9.45,-2.1,-1.98,3.05,e);k.plate(-6.3,-2.1,7.4,9.75,3.0,0x202026)
  k.box(-4.42,-4.08,0,top,9.32,9.71,frame);k.box(-6.42,-6.3,0,top,9.4,9.71,frame);k.box(-2.1,-1.98,0,top,9.4,9.71,frame);k.box(-6.42,-1.98,top,3.0,9.35,9.71,e)
  door(k,-6.28,9.74,82,.9);door(k,-4.44,9.74,97,.9);door(k,-4.06,9.74,82,.95);door(k,-2.12,9.74,97,.95)
  for(const u of [-5.3,-3.2])lineLamp(k,u,8.8,0,2.92,.5)
  // 出口の前室
  const P=arc(...o,R,43.5*D,43.5*D,1)[0],Q=arc(...o,R,66.9*D,66.9*D,1)[0]
  slant(k,Q,[6.0,4.0],0,3.2,e);slant(k,[6.0,4.0],[7.0,5.0],0,3.2,e);slant(k,[7.0,5.0],[7.0,2.05],0,3.2,e)
  run(k,'u',7.0,9.5,1.95,2.05,3.2,e);run(k,'v',2.05,4.86,9.35,9.5,3.2,e);run(k,'u',8.5,9.71,4.86,4.98,3.2,e);run(k,'u',8.5,9.71,8.2,8.32,3.2,e)
  slant(k,P,[5.25,8.2],0,3.2,e);run(k,'u',5.25,8.5,8.2,8.32,3.2,e)
  k.quad([4.0,3.1,8.3],[4.0,3.1,2],[9.75,3.1,2],[9.75,3.1,8.3],0x202026)
  k.box(8.42,8.56,0,top,6.95,7.25,frame);k.box(8.42,9.71,top,3.1,4.98,8.2,e)
  door(k,8.56,5.0,8,.96);door(k,8.56,6.93,-7,.96);door(k,8.56,8.18,-7,.92)
  // くさび形の柱に、案内。見える側を斜面とした位置は推定。
  const w=[Math.SQRT1_2,Math.SQRT1_2],n=[-.0088,.0088],z=(t,y)=>[6.08+w[0]*t*1.27+n[0],y,4.08+w[1]*t*1.27+n[1]]
  k.print('z2',z(0,2.24),z(1,2.24),z(1,.72),z(0,.72),0x2c2c34,4)
  // 東壁に投影された来館記念の言葉。筆跡は写さない。
  k.quad([9.342,2.13,2.45],[9.342,2.13,4.55],[9.342,1.14,4.55],[9.342,1.14,2.45],0x9292a0)
  k.print('perfume',[9.338,2.08,2.55],[9.338,2.08,4.45],[9.338,1.20,4.45],[9.338,1.20,2.55],0x55555f,4)
  lineLamp(k,8.2,3.3,90,3.02,.5);lineLamp(k,7.4,6.6,90,3.02,.5)
}

function third(k,g){
  const e=0x34343b,Y=4.7
  k.plate(-8,8,-8,8,F,0x3a3a42,2);k.plate(-7.9,7.9,-7.7,7.9,Y,black)
  // 西の扉、前室、横の通路
  run(k,'v',-5.4,7.9,-7.9,-7.6,Y,e);run(k,'u',-7.9,5.5,-7.75,-7.5,Y,e)
  k.box(-7.96,-7.2,0,top,-5.4,-5.28,frame);k.box(-7.96,-7.2,top,Y,-7.75,-5.28,e);k.box(-7.96,-7.2,0,top,-7.82,-7.7,frame)
  door(k,-7.22,-7.68,8,1.1);door(k,-7.22,-5.42,-8,1.1)
  run(k,'u',-7.6,-5.0,-4.95,-4.8,Y,e);run(k,'v',-7.5,-4.9,-3.05,-2.9,Y,e);run(k,'v',-4.9,-2.8,-3.1,-2.95,Y,e);run(k,'v',-4.95,-2.9,-5.1,-4.95,Y,e)
  k.plate(-7.2,-3.05,-7.5,-4.9,3.4,0x202026);k.plate(-5,-3.05,-4.9,-2.9,3.4,0x202026)
  // 東の通路と出口
  run(k,'v',-4.95,-2.9,4.95,5.1,Y,e);run(k,'v',-4.9,-2.8,2.95,3.1,Y,e);run(k,'v',-7.5,-4.9,2.75,2.9,Y,e);run(k,'u',5.0,7.6,-4.95,-4.8,Y,e)
  run(k,'v',-7.96,7.9,7.6,7.9,Y,e);k.plate(2.9,7.6,-7.5,-4.9,3.4,0x202026);k.plate(3.05,5,-4.9,-2.9,3.4,0x202026)
  run(k,'u',5.3,7.9,-7.28,-7.12,Y,e,[[5.38,7.48,2.55]]);k.box(5.3,5.38,0,2.55,-7.99,-7.12,0xe2e0da);k.box(7.48,7.6,0,2.55,-7.99,-7.12,0xe2e0da);k.box(5.3,7.6,2.55,2.67,-7.99,-7.12,0xe2e0da)
  exitDoor(k,5.40,-7.14,-84,1.03,false);exitDoor(k,7.46,-7.14,-96,1.03,true)
  for(const [u,v,d]of [[-6.4,-6.2,90],[-4.4,-6.2,90],[-4.0,-3.9,0],[4.0,-3.9,0],[4.2,-6.2,90],[6.4,-6.2,90]])lineLamp(k,u,v,d,3.32,.5)
  run(k,'u',-7.9,7.9,7.6,7.75,Y,e)
  // 三方の投影面。収納の前まで続く。
  const S=.25,E=3.6
  film(k,[7.45,7.45],[-7.45,7.45],-7.45,7.45,S,E)
  film(k,[7.45,-2.85],[7.45,7.45],-17.75,-7.45,S,E);film(k,[5.1,-2.85],[7.45,-2.85],-20.1,-17.75,S,E)
  film(k,[-7.45,7.45],[-7.45,-2.85],7.45,17.75,S,E);film(k,[-7.45,-2.85],[-5.1,-2.85],17.75,20.1,S,E)
  const edge=[[5.1,-2.84],[7.44,-2.84],[7.44,7.44],[-7.44,7.44],[-7.44,-2.84],[-5.1,-2.84]]
  strip(k,edge,0,S,0,0,0x0d0d10);strip(k,edge,E,4.16,0,0,0x52505a);strip(k,edge,4.16,Y,0,0,black)
  // 撮影の白い背景
  k.box(-3.0,3.1,0,3.6,-2.28,-2.2,0xdcdae2);k.box(-3.0,3.1,3.6,Y,-2.8,-2.2,black);k.box(-3,-2.9,0,3.6,-2.8,-2.28,e);k.box(3,3.1,0,3.6,-2.8,-2.28,e)
  k.plate(-3,3.1,-2.2,-.7,F+.004,0x8f8d98)
  // 撮影柱
  scanners.forEach((u,i)=>k.turned(u,scanV,180,()=>{
    k.box(-.225,.225,0,1.95,-.175,.175,0x141418,13)
    k.box(-.18,.18,1.48,1.86,.175,.182,0xfffaf0,3);k.box(-.205,.205,1.46,1.88,.170,.176,0x2a2a30)
    k.tube([[0,1.37,.17],[0,1.37,.186]],.026,0x07070a,13,16);k.box(-.03,.03,1.34,1.40,.170,.178,0x35353b,13)
    k.quad([-.175,1.24,.181],[.175,1.24,.181],[.175,.60,.181],[-.175,.60,.181],0xffffff,1,[[-.42+1.52*i,2.40],[.42+1.52*i,2.40],[.42+1.52*i,.44],[-.42+1.52*i,.44]])
    k.box(-.19,.19,.585,1.255,.174,.180,0x24242a)
  },F))
  // 吊り下げの透過LEDと桟
  g.quad([2.6,.93,2.5],[-2.6,.93,2.5],[-2.6,3.6,2.5],[2.6,3.6,2.5],0xffffff,2,[[-2.6,.93],[2.6,.93],[2.6,3.6],[-2.6,3.6]])
  k.box(-2.68,2.68,.80,.93,2.46,2.54,0x101014);k.box(-2.68,2.68,3.6,3.68,2.45,2.55,0x1b1b20)
  for(const s of [-2.64,2.64])k.box(s-.03,s+.03,.93,3.6,2.47,2.53,0x17171b)
  for(const u of [-2.2,0,2.2])k.bar([u,3.68,2.5],[u,4.12,2.5],.016,0x3a3a41,6,6)
  for(const line of belts)line.forEach(([u,v],i)=>{
    k.lathe([u,F,v],[[0,.17],[.012,.17],[.035,.05],[.04,.027],[.92,.027],[.93,.04],[.99,.04],[1.0,.0]],0x55555c,6,14)
    if(i){const p=line[i-1];k.quad([p[0]+.04,F+.94,p[1]],[u-.04,F+.94,v],[u-.04,F+.89,v],[p[0]+.04,F+.89,p[1]],0x0f0f13)}
  })
  // 天井のはしご形の架台と投影機
  for(const v of [-.8,2.5,5.2])for(const d of [0,.32]){k.bar([-7.4,4.12,v+d],[7.4,4.12,v+d],.024,0x4b4b52,6,6);if(!d)for(let i=0;i<24;i++)k.bar([-7.3+i*.635,4.12,v],[-6.98+i*.635,4.12,v+.32],.010,0x45454c,6,4)}
  for(const u of [-4.9,4.9])for(const d of [0,.32]){k.bar([u+d,4.26,-2.7],[u+d,4.26,7.3],.024,0x4b4b52,6,6);if(!d)for(let i=0;i<16;i++)k.bar([u,4.26,-2.6+i*.62],[u+.32,4.26,-2.3+i*.62],.010,0x45454c,6,4)}
  for(const [u,v]of [[-3.6,3.4],[0,3.4],[3.6,3.4],[-3,.6],[3,.6]])projector(k,u,3.82,v,0x2a2a30)
  for(const u of [-2.2,0,2.2])spot(k,u,4.02,-.2,180,0xfffaf2)
}

function awning(k,{west,east,roof},cloth=0xdcdeda){
  const [a,b]=west,[c,d]=east
  const wallAt=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);k.quad([p[0],.02,p[1]],[q[0],.02,q[1]],[q[0],roof,q[1]],[p[0],roof,p[1]],cloth,9,[[0,0],[L,0],[L,roof],[0,roof]])}
  wallAt(a,b);wallAt(c,d)
  k.quad([a[0],F,a[1]],[c[0],F,c[1]],[d[0],F,d[1]],[b[0],F,b[1]],0x8d8d8c,10)
  const W=Math.hypot(c[0]-a[0],c[1]-a[1]),V=Math.hypot(d[0]-b[0],d[1]-b[1])
  k.quad([a[0],roof,a[1]],[c[0],roof,c[1]],[d[0],roof,d[1]],[b[0],roof,b[1]],cloth,9,[[0,0],[W,0],[V,1],[0,1]])
  for(const [p,q]of [[a,b],[c,d]]){
    const n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.8))
    k.bar([p[0],roof-.04,p[1]],[q[0],roof-.04,q[1]],.035,0xd6d6d3,6,8)
    for(let i=0;i<=n;i++){const t=i/n,u=p[0]+(q[0]-p[0])*t,v=p[1]+(q[1]-p[1])*t;k.bar([u,F,v],[u,roof-.04,v],.030,0xd6d6d3,6,8)}
  }
  const m=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.8)
  for(let i=0;i<=m;i++){const t=i/m;k.bar([a[0]+(b[0]-a[0])*t,roof-.05,a[1]+(b[1]-a[1])*t],[c[0]+(d[0]-c[0])*t,roof-.05,c[1]+(d[1]-c[1])*t],.026,0xd6d6d3,6,6)}
}
export const tables=[2.2,4.5].map(u=>({u,v:-.52,frame:along(...paths.ab.west)}))

function corner(k,g){
  // 事務所棟の外側。測量した四隅と高さに合わせ、写真で見える南と東の面を細かくする。北と西は写真が無い。
  const L=office.length,H=6.1,D=13.8,ink=0xe6e5e0
  k.quad([0,0,0],[L,0,0],[L,H,0],[0,H,0],ink,12);k.quad([0,0,-D],[L,0,-D],[L,H,-D],[0,H,-D],ink,12)
  for(const u of [0,L])k.quad([u,0,0],[u,0,-D],[u,H,-D],[u,H,0],ink,12)
  k.quad([0,H,0],[L,H,0],[L,H,-D],[0,H,-D],0xc8c8c4,12)
  for(let i=0;i<=15;i++)k.box(i*L/15-.018,i*L/15+.018,.12,H-.12,0,.018,0xd3d2cd,12)
  k.box(0,L,H-.16,H+.06,0,.06,0xd8d7d2,12);k.box(0,L,3.02,3.12,0,.03,0xd3d2cd,12);k.box(0,L,0,.12,0,.03,0x8b8a86,12)
  // 通りに面した東の面。実写159-4を元の細かさで見ると、二階建てのユニット2つで、南が板6枚、北が板8枚。境は南の角から5.98m。
  // 境に柱が2本並び、上端、中段、足元に梁。板の合わせ目は細い目板で、両脇に影の線が出る。
  {
    const half=5.98,post=.25,gap=.03,seam=0xaeaaa3,cover=0xe0ded8,frame=0xe4e3dd
    const slab=(v,V,y,Y,out,c)=>k.box(L,L+out,y,Y,Math.min(v,V),Math.max(v,V),c,12)
    for(const [from,to,n]of [[0,-half+gap/2,6],[-half-gap/2,-D,8]]){
      const w=(from-to-2*post)/n
      slab(from,from-post,.12,H,.03,frame);slab(to+post,to,.12,H,.03,frame)
      for(const [y,Y]of [[.0,.14],[2.9,3.2],[H-.27,H]])slab(from-post,to+post,y,Y,.03,frame)
      for(const y of [2.89,3.2,H-.28,.14])slab(from-post,to+post,y,y+.012,.004,seam)
      for(let i=0;i<=n;i++){
        const v=from-post-i*w,half=i&&i<n?.025:0
        if(half)slab(v-half,v+half,.14,H-.27,.012,cover)
        for(const e of half?[-half-.006,half+.006]:[0])slab(v+e-.006,v+e+.006,.14,H-.27,.004,seam)
      }
    }
    slab(-half+gap/2,-half-gap/2,.12,H,.002,0x8f8c86)
    // 柱の足元の連結金具の穴
    for(const v of [-half+.14,-half-.14])for(const y of [3.25,3.33])slab(v-.035,v+.035,y,y+.045,.034,0x55524e)
  }
  k.bar([2.05,.1,.075],[2.05,H-.1,.075],.038,0xe2e1dc,12,10);for(const y of [.7,2.2,3.7,5.2])k.box(2.0,2.1,y,y+.03,0,.08,0xb9b8b4,6)
  k.box(.38,1.84,.92,2.12,.012,.05,0xb7b8b6,6);k.quad([.44,.98,.052],[1.78,.98,.052],[1.78,2.06,.052],[.44,2.06,.052],0xd9d3c4,12)
  for(let i=0;i<14;i++)k.box(.45+i*.095,.49+i*.095,.99,2.05,.052,.058,0xc9c2b2,12)
  k.box(1.10,1.12,.98,2.06,.05,.07,0xb7b8b6,6)
  k.quad([0,.034,.03],[L,.034,.03],[L,.034,.62],[0,.034,.62],0xa8a49b,10)
  k.box(0,L,.0,.06,.62,.68,0x9a9993,12)
  const {u,v}=phones
  k.turned(u,v,0,()=>g.turned(u,v,0,()=>telephones(k,g),F),F)
  k.turned(station.u,station.v,0,()=>touchStation(k),F)
  k.turned(7.65,.95,0,()=>chiller(k),F);k.turned(4.95,1.2,0,()=>noticeStand(k),F);k.turned(7.1,2.35,0,()=>parasol(k),F)
}
export const obstacles=[{u:7.65,v:.95,r:.42},{u:4.95,v:1.2,r:.46},{u:7.1,v:2.35,r:.5}]

export function build(k,g){
  const both=(f,z,run)=>k.within(f,z,()=>g.within(f,z,()=>run(k,g)))
  both(wings[0],1,first);both(wings[1],2,second);both(wings[2],3,third)
  k.within({c:1,s:0,x:0,z:0},4,()=>{awning(k,paths.ab);awning(k,paths.bc)})
  for(const t of tables)k.within(t.frame,4,()=>k.turned(t.u,t.v,0,()=>glassesTray(k),F))
  k.within(along(...paths.ab.west),4,()=>k.turned(1.15,-.34,180,()=>spotCooler(k,0),F))
  both(office,5,corner)
}
export {world}
