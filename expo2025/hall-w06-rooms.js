// W06 三棟の館内。平面は hall-w06-plan.js、単位はm。戻り値は材質ごとの面。
import {A,B,C,baseA,baseB,baseC,RISE,glassA,wallsA,topFrontA,panelTop,levelA,polar,arc,rampB,slopeMarks,ringB,doorB,axisA,axisC,seat,benchR,rowFloor,seatRise,benchSpan,parapetB,screenB,wallC,baysC,finsC,headerC,closedC,counterC,doorC,entryA,stools,racksC,tablesC,plinthC} from './hall-w06-plan.js'
import {batch} from './hall-w06-kit.js'
import {uvPart,panelSize,exitSize} from './hall-w06-prints.js'
const rad=Math.PI/180,{hypot,cos,sin,min,max,abs,PI}=Math
const white=[.875,.88,.868],lamp=[1.55,1.46,1.25],steelWhite=[.86,.87,.86]
const mix=(a,b,t)=>a+(b-a)*max(0,min(1,t))
export const crownAt=(D,X)=>.217+(D.top-.217)*max(0,1-.552*abs(X/D.w)-.448*(X/D.w)**2)
function layers(D,base,names){return Object.fromEntries(names.map(n=>[n,batch(D,base)]))}
// 折れ線を距離で測り、s の位置と右向き法線を返す
function rail(path){
  const run=[0]
  for(let i=1;i<path.length;i++)run.push(run[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
  const at=s=>{
    let i=1;while(i<path.length-1&&run[i]<s)i++
    const t=(s-run[i-1])/(run[i]-run[i-1]),a=path[i-1],b=path[i],l=run[i]-run[i-1]
    return {p:[mix(a[0],b[0],t),mix(a[1],b[1],t)],d:[(b[0]-a[0])/l,(b[1]-a[1])/l]}
  }
  return {at,length:run.at(-1)}
}
// 扉1枚。閉じた線 a→b と蝶番 a、開いた時の先端を渡す。
const leafOf=(a,b,open,h,kind)=>({a,b,open,h,kind})
export function roomA(mobile){
  const G=layers(A,baseA,['paint','floor','stud','glass','panel','wood','halo','metal']),{paint,floor,stud,glass,panel}=G
  const pave=(r0,r1,a0,a1,n,h=levelA)=>floor.grid(n,3,(s,t)=>{
    const r=r0+(r1-r0)*t,a=a0+(a1-a0)*s,p=polar(r,a);return [p[0],typeof h==='function'?h(...polar((r0+r1)/2,a)):h,p[1]]
  },[.84,.845,.832],(s,t)=>[s,t])
  for(let i=0;i<3;i++)floor.ring([.70,.705,.695],0,-.0045,0,glassA-.01+1.90*i,glassA-.01+1.90*(i+1),mobile?64:110)
  pave(glassA,5.92,25.9,123.5,36);pave(5.92,8.2,25.9,65.5,18);pave(5.9,8.6,65.5,130.7,24,0)
  pave(glassA,7.44,123.5,184.7,22,RISE);pave(glassA,7.44,184.7,325.7,48);pave(glassA,7.5,325.7,366,16,0)
  floor.slab([.84,.845,.832],[...arc(glassA+.01,28,25.8,2),[5.33,2.58],[7.32,3.54],[7.48,2.2],[7.3,1.5],[6.88,.83],[6.23,.42],[5.42,.36],[4.6,.62],[3.95,1.12],[3.45,1.62]],.33,0)
  floor.slab([.84,.845,.832],[[6.9,axisA-1.13],[8.72,axisA-1.13],[8.72,axisA+1.13],[6.9,axisA+1.13]],.002,0)
  floor.slab([.80,.805,.79],[[-3.75,7.05],[3.75,7.05],[3.75,10.3],[-3.75,10.3]],.001,0)
  // 低い壁と手すり
  const {front,frontEnd,outer}=wallsA
  const frontTop=(i,p)=>topFrontA(Math.atan2(p[1],p[0])/rad)
  paint.wall(white,front,0,frontTop,.12);paint.wall(white,frontEnd,0,1.95,.12)
  const ang=p=>{const a=Math.atan2(p[1],p[0])/rad;return a<0?a+360:a}
  const topS=(i,p)=>i<=15?1.48:i<24?1.47:levelA(p[0]*1.06,p[1]*1.06)+1.07+.07*max(0,1-(i-24)/5)
  paint.wall(white,outer,0,topS,.11)
  const bar=(r,a0,a1,h,n,G1=paint)=>{for(let i=0;i<n;i++){const f=k=>{const a=a0+(a1-a0)*k/n,p=polar(r,a);return [p[0],h(a),p[1]]};G1.tube(steelWhite,f(i),f(i+1),.017,mobile?6:8);if(i%3===1){const a=a0+(a1-a0)*i/n,p=polar(r,a),q=polar(r+(r<4.2||r>8?.09:-.09)*(r<4.2?-1:1),a);G1.tube(steelWhite,[p[0],h(a),p[1]],[q[0],h(a)-.045,q[1]],.007,4)}}}
  bar(8.02,63,27,a=>.33*(65.5-max(25.8,a))/39.7+.87,mobile?10:18)
  bar(5.72,27,122,a=>RISE*mix(.375,1,(a-25.8)/97.7)+.87,mobile?16:30)
  bar(3.86,29,122,a=>RISE*mix(.375,1,(a-25.8)/97.7)+.90,mobile?16:28)
  // 上段の外側の腰壁と、その奥の棚
  const back=arc(7.44,130.7,262,mobile?30:54),shelf=p=>levelA(p[0]*.95,p[1]*.95)+.80
  paint.wall(white,back,0,(i,p)=>shelf(p));paint.grid(mobile?30:54,1,(s,t)=>{const a=130.7+131.3*s,p=polar(7.44+.90*t,a);return [p[0],shelf(polar(7.44,a)),p[1]]},white)
  {const p=polar(7.44,262),q=polar(8.34,262),h=shelf(p);paint.face(white,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],h,q[1]],[p[0],h,p[1]]])}
  // 解説壁
  paint.wall(white,wallsA.panel,0,panelTop,.13)
  const P=rail(wallsA.panel),W=panelSize[0],N=mobile?40:76
  const face=(s,o)=>{const {p,d}=P.at(s);return [p[0]-d[1]*o,p[1]+d[0]*o]}
  panel.grid(N,1,(s,t)=>{const q=face(.02+(W-.02)*s,.004);return [q[0],panelTop*t,q[1]]},[.83,.835,.82],(s,t)=>[s,t])
  for(const [s,kind]of [[2.82,0],[4.33,1],[5.83,2]]){
    const q=face(s,.034),{d}=P.at(s),a=Math.atan2(d[1],d[0])/rad
    if(kind===0)G.wood.box([.66,.49,.31],q[0],1.375,q[1],.185,2.09,.06,a)
    else (kind===1?G.metal:G.wood).tube(kind===1?[.055,.057,.06]:[.67,.52,.35],[q[0],.33,q[1]],[q[0],2.42,q[1]],kind===1?.05:.062,mobile?10:18,kind===1?.05:.062,true)
  }
  // 水盤のガラス柵。3.73mの円周に約26度ごとの暗い目地、白い平帯と丸手すり
  const ring0=124,ring1=385,n=mobile?48:90,fl=a=>levelA(...polar(4.4,((a%360)+360)%360))
  glass.grid(n,1,(s,t)=>{const a=ring0+(ring1-ring0)*s,p=polar(glassA,a);return [p[0],fl(a)+.02+1.06*t,p[1]]},[.8,.9,.86])
  for(let i=0;i<=10;i++){const a=ring0+(ring1-ring0)*i/10,p=polar(glassA,a);G.metal.box([.16,.19,.19],p[0],fl(a)+.55,p[1],.014,1.06,.012,a+90)}
  for(let i=0;i<n;i++){const f=k=>{const a=ring0+(ring1-ring0)*k/n;return [a,polar(glassA,a),fl(a)]},[a,p,h]=f(i),[b,q,g]=f(i+1)
    const r0=polar(glassA-.022,a),r1=polar(glassA+.022,a),s0=polar(glassA-.022,b),s1=polar(glassA+.022,b)
    for(const [u,v,w,z,y0,y1]of [[r0,r1,s1,s0,1.112,1.112],[r1,r1,s1,s1,1.084,1.112],[r0,r0,s0,s0,1.112,1.084]])paint.face(steelWhite,y0===y1?[[u[0],h+y0,u[1]],[v[0],h+y0,v[1]],[w[0],g+y0,w[1]],[z[0],g+y0,z[1]]]:[[u[0],h+y0,u[1]],[w[0],g+y0,w[1]],[w[0],g+y1,w[1]],[u[0],h+y1,u[1]]])}
  bar(3.85,ring0,ring1,a=>fl(a)+.93,n)
  // 勾配の折れ目の触知鋲
  for(const [a,r0,r1]of [[65.5,6.05,8.0],[27.5,3.95,5.75],[122,3.95,5.75],[186.2,3.98,7.3],[324.3,3.98,7.26]])stud.grid(6,1,(s,t)=>{
    const r=r0+(r1-r0)*s,o=(t-.5)*.30,p=polar(r,a),x=p[0]-sin(a*rad)*o,y=p[1]+cos(a*rad)*o
    return [x,levelA(...polar(r,a+o/r/rad))+.004,y]
  },[.6,.6,.6],(s,t)=>[(r1-r0)*s,.30*t])
  // 中央棟へ続く扉の箱
  for(const s of [-1,1])paint.box(white,8.10,1.3,axisA+s*1.135,1.26,2.6,.17)
  paint.box(white,8.10,2.485,axisA,1.26,.23,2.44);paint.box([.83,.835,.82],8.70,2.355,axisA,.07,.05,2.1)
  paint.face(lamp,[[8.05,2.364,axisA-.6],[8.15,2.364,axisA-.6],[8.15,2.364,axisA+.6],[8.05,2.364,axisA+.6]])
  // 折れたガラスの正面。上部はアーチまで届く。
  const glazed=(a,b,panes)=>{
    for(let i=0;i<panes;i++){
      const f=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],p=f(i/panes),q=f((i+1)/panes),h=X=>crownAt(A,X)-baseA-.21
      const k=4;glass.grid(k,2,(s,t)=>{const X=mix(p[0],q[0],s),Y=mix(p[1],q[1],s);return [X,.02+(max(.3,h(X))-.02)*t,Y]},[.8,.9,.86])
      G.metal.tube([.66,.68,.67],[p[0],0,p[1]],[p[0],max(.3,h(p[0])),p[1]],.024,6)
      G.metal.tube([.66,.68,.67],[p[0],.03,p[1]],[q[0],.03,q[1]],.022,4)
      if(h((p[0]+q[0])/2)>2.45)G.metal.tube([.66,.68,.67],[p[0],2.42,p[1]],[q[0],2.42,q[1]],.022,4)
    }
  }
  glazed(...entryA.leftGlass,3);glazed(...entryA.rightGlass,3)
  {const h=crownAt(A,0)-baseA-.21;glass.face([.8,.9,.86],[[0,2.45,7.8],[0,2.45,9.92],[0,h,9.92],[0,h,7.8]]);G.metal.tube([.66,.68,.67],[0,2.42,7.8],[0,2.42,9.92],.03,6);for(const Y of [7.8,9.92])G.metal.tube([.66,.68,.67],[0,0,Y],[0,h,Y],.03,6)}
  const doors=[leafOf([0,7.86],[0,8.85],[-.99,7.86],2.38,'glass'),leafOf([0,9.86],[0,8.87],[-.99,9.86],2.38,'glass'),...[-1,1].map(s=>leafOf([8.68,axisA+s*1.03],[8.68,axisA+s*.005],[7.66,axisA+s*1.03],2.33,'white'))]
  return {G,doors}
}
const topB=a=>3.2+.8*rampB(a)/seatRise
const lidB=a=>2.75+1.37*rampB(a)/seatRise
// 待機側と退場側の回廊。side=1 は待機側、-1 は図の左右を入れ替えた退場側。
export function passage(side,mobile){
  const G=layers(B,baseB,['dark','halo','screen','print']),{dark}=G,exit=side<0
  const turn=a=>side>0?a:540-a,pt=(r,a)=>polar(r,turn(a))
  const [a0,a1,end]=exit?[177.0,253.4,245.7]:[154.6,270.55,262.1],{outer,middle,inner}=ringB,q=mobile?.6:1.15
  const line=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>pt(r,a+(b-a)*i/n)),num=(a,b)=>max(2,Math.ceil(abs(b-a)*q))
  const wallColor=exit?[.115,.118,.110]:[.060,.063,.067],carpet=exit?[.255,.258,.252]:[.060,.062,.065],lid=[.030,.031,.033]
  const wall=(r,a,b,lo,hi,c=wallColor)=>dark.wall(c,line(r,a,b,num(a,b)),(i,p)=>typeof lo==='function'?lo(p):lo,(i,p)=>typeof hi==='function'?hi(p):hi)
  const an=p=>{let a=Math.atan2(p[1],p[0])/rad;if(a<0)a+=360;return side>0?a:(540-a)%360}
  const half=3.24
  // 外壁は棟間の扉で切れる
  if(a0<180-half)wall(outer,a0,180-half,0,2.77);wall(outer,180+half,a1,0,2.77)
  wall(middle[1],a0,end,0,2.77);wall(middle[0],end,120.2,p=>rampB(an(p))-.02,p=>lidB(an(p))+.02)
  {const p=pt(middle[0],end),s=pt(middle[1],end);dark.face(wallColor,[[p[0],0,p[1]],[s[0],0,s[1]],[s[0],2.77,s[1]],[p[0],2.77,p[1]]])}
  wall(inner[1],a1,119.3,p=>rampB(an(p))-.02,p=>lidB(an(p))+.02)
  for(const a of [a0,a1]){const p=pt(a===a1?inner[1]-.1:middle[1],a),s=pt(outer+.02,a);dark.face(wallColor,[[p[0],0,p[1]],[s[0],0,s[1]],[s[0],2.77,s[1]],[p[0],2.77,p[1]]])}
  const plate=(r0,r1,a,b,h,c,name='dark')=>G[name].grid(num(a,b),2,(s,t)=>{const v=a+(b-a)*s,p=pt(r0+(r1-r0)*t,v);return [p[0],typeof h==='function'?h(v):h,p[1]]},c)
  plate(middle[1]-.32,outer,a0,a1,0,carpet);plate(inner[1]-.01,middle[0]+.32,a1,119.3,rampB,carpet)
  plate(middle[1]-.32,outer,a0,a1,2.75,lid);plate(inner[1]-.01,middle[0]+.3,a1,119.3,lidB,lid)
  // 風除室
  const X=v=>-side*v
  for(const s of [-1,1])dark.face(wallColor,[[X(19.76),0,s*1.05],[X(18.6),0,s*1.05],[X(18.6),2.42,s*1.05],[X(19.76),2.42,s*1.05]])
  dark.face(carpet,[[X(19.79),.003,-1.06],[X(18.5),.003,-1.06],[X(18.5),.003,1.06],[X(19.79),.003,1.06]]);dark.face(lid,[[X(19.76),2.38,-1.06],[X(18.6),2.38,-1.06],[X(18.6),2.38,1.06],[X(19.76),2.38,1.06]])
  dark.face(wallColor,[[X(18.62),2.37,-1.12],[X(18.62),2.37,1.12],[X(18.62),2.79,1.12],[X(18.62),2.79,-1.12]])
  dark.face([1.5,1.4,1.2],[[X(19.3),2.374,-.09],[X(19.12),2.374,-.09],[X(19.12),2.374,.09],[X(19.3),2.374,.09]])
  // 床際の連続した間接照明と、その光の広がり
  const glowColor=exit?[1.06,1.12,1.18]:[1.62,1.46,1.18],spill=exit?[.20,.215,.23]:[.40,.335,.24]
  const strip=(r,a,b,out,h)=>{
    const n=num(a,b)
    dark.grid(n,1,(s,t)=>{const v=a+(b-a)*s,p=pt(r+out*.012,v);return [p[0],h(v)+.008+.034*t,p[1]]},glowColor)
    G.halo.grid(n,1,(s,t)=>{const v=a+(b-a)*s,p=pt(r+out*(.012+.62*t),v);return [p[0],h(v)+.005,p[1]]},spill,(s,t)=>[t,0])
    G.halo.grid(n,1,(s,t)=>{const v=a+(b-a)*s,p=pt(r+out*.006,v);return [p[0],h(v)+.04+.30*t,p[1]]},spill.map(v=>v*.55),(s,t)=>[t,0])
  }
  const flat=()=>0
  if(a0<180-half)strip(outer,a0,180-half,-1,flat);strip(outer,180+half,a1,-1,flat);strip(middle[1],a0,end,1,flat)
  strip(inner[1],a1,119.3,1,rampB);strip(middle[0],end,120.2,-1,rampB)
  // 斜路の両側の丸手すり
  for(const r of [inner[1]+.075,middle[0]-.075])for(let i=0,n=mobile?28:60;i<n;i++){const f=k=>{const v=248-(248-120.5)*k/n,p=pt(r,v);return [p[0],rampB(v)+.85,p[1]]};dark.tube([.13,.135,.14],f(i),f(i+1),.018,mobile?5:7)}
  // 天井の丸形吹出口と小灯
  for(let a=a0+7;a<a1-3;a+=exit?21:17){
    const p=pt(17.35,a)
    for(const [r,h,c]of [[.30,2.742,.085],[.235,2.728,.045],[.165,2.716,.10],[.095,2.704,.05]])dark.ring([c,c*1.02,c*1.05],p[0],h,p[1],r*.62,r,mobile?16:28)
  }
  if(exit)for(let a=186;a<a1-1;a+=2.75){const p=pt(17.72,a);dark.ring([1.9,1.86,1.7],p[0],2.744,p[1],0,.028,8);dark.ring([.18,.18,.18],p[0],2.746,p[1],.028,.05,12)
    const w=pt(outer-.014,a),d=pt(outer-.014,a+1.35),e=pt(outer-.014,a-1.35);G.halo.face([.085,.088,.085],[[e[0],2.72,e[1]],[d[0],2.72,d[1]],[d[0],.55,d[1]],[e[0],.55,e[1]]],[[.0,0],[.0,0],[1,0],[1,0]])}
  if(!exit){
    // 液晶3台。中壁の外面から少し下向きに張り出す。
    [[205,'total'],[222,'change'],[239,'total']].forEach(([a,name])=>{
      const uv=uvPart(name),c=cos(a*rad),s=sin(a*rad),o=(u,v,d)=>[c*(middle[1]+d)+s*u,1.95+v,s*(middle[1]+d)-c*u],tip=(u,v,d)=>o(u,v*.985,d+.055-.17*v)
      G.screen.grid(1,1,(i,j)=>tip((i-.5)*1.21,(j-.5)*.685,.034),[.8,.84,.85],(i,j)=>uv(i,j))
      const w=.625,h=.36,F=(u,v,d)=>tip(u,v,d)
      for(const f of [[[-w,-h],[w,-h],[w,h],[-w,h]]])dark.face([.035,.036,.038],f.map(([u,v])=>F(u,v,.030)))
      for(const [u0,v0,u1,v1]of [[-w,-h,w,-h],[w,-h,w,h],[w,h,-w,h],[-w,h,-w,-h]])dark.face([.035,.036,.038],[F(u0,v0,.030),F(u1,v1,.030),F(u1,v1,-.02),F(u0,v0,-.02)])
      dark.box([.05,.05,.05],...o(0,0,.03),.3,.2,.12,a+90)
      G.halo.grid(6,1,(i,j)=>{const p=polar(middle[1]+.5+1.7*j,a+9*(i-.5));return [p[0],.006,p[1]]},[.065,.078,.085],(i,j)=>[abs(i-.5)*1.6,j])
      const op=polar(outer-.02,a);G.halo.grid(4,4,(i,j)=>{const p=polar(outer-.02,a+13*(i-.5));return [p[0],.35+2.2*j,p[1]]},[.125,.142,.155],(i,j)=>[hypot(i-.5,j-.62)*1.7,0])
    })
  }else{
    const from=296,span=exitSize[0]/(outer-.02)/rad,heights=[.03,.30,2.60,2.75],rows=[.002,.002,.998,.998]
    G.print.grid(mobile?40:80,3,(s,t)=>{const p=polar(outer-.02,from+span*s*.4999);return [p[0],heights[Math.round(t*3)],p[1]]},[.12,.12,.11],(s,t)=>[s,.5+.5*rows[Math.round(t*3)]])
    G.print.grid(mobile?40:80,3,(s,t)=>{const p=polar(outer-.02,from+span*(.5+.5*s));return [p[0],heights[Math.round(t*3)],p[1]]},[.12,.12,.11],(s,t)=>[s,.5*rows[Math.round(t*3)]])
  }
  const doors=exit?[leafOf([19.79,-1.03],[19.79,-.005],[20.81,-1.03],2.33,'black'),leafOf([19.79,1.03],[19.79,.005],[20.81,1.03],2.33,'black')]:[]
  return {G,doors}
}
export function theatre(mobile){
  const G=layers(B,baseB,['dark','halo','led','mark']),{dark,halo}=G
  const black=[.150,.153,.146],bench=[.135,.137,.132],carpet=[.228,.230,.224],n=mobile?56:112
  for(let i=0;i<5;i++)dark.ring([.105,.107,.104],0,0,0,2.65*i,2.65*(i+1),n)
  // 内壁。客席へ向かって高くなる
  const lip=a=>max(topB(a),lidB(a)+.03),open=[60.7,119.3]
  dark.grid(n,1,(s,t)=>{const a=119.3+(420.7-119.3)*s,p=polar(ringB.inner[0],a);return [p[0],lip(a)*t,p[1]]},black)
  dark.grid(n,1,(s,t)=>{const a=119.3+(420.7-119.3)*s,p=polar(ringB.inner[0]+(ringB.inner[1]-ringB.inner[0])*t,a);return [p[0],lip(a),p[1]]},black)
  dark.grid(n,1,(s,t)=>{const a=119.3+(420.7-119.3)*s,p=polar(ringB.inner[1]+2.36*t,a);return [p[0],lidB(a)+.09,p[1]]},[.09,.09,.09])
  dark.ring([.085,.086,.085],0,2.94,0,15.8,20.7,n)
  for(const a of open){const p=polar(ringB.inner[0],a),q=polar(ringB.inner[1],a);dark.face(black,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],lip(119.3),q[1]],[p[0],lip(119.3),p[1]]])}
  // 円盤と半球
  const {Y,base,r,ring,h}=screenB,m=mobile?48:96
  const circle=(R,y,f=0)=>(s)=>{const a=2*PI*s;return [R*cos(a),h+R*sin(a),y]}
  const cone=(R0,y0,R1,y1,c,k=1)=>dark.grid(m,k,(s,t)=>circle(mix(R0,R1,t),mix(y0,y1,t))(s),c)
  cone(ring,Y,r+.02,base,[.052,.053,.055],3);cone(ring,Y,ring+.045,Y-.02,[.075,.076,.078]);cone(ring+.045,Y-.02,ring+.03,Y-.9,[.045,.046,.047]);cone(ring+.03,Y-.9,4.4,Y-6.1,[.045,.046,.047],2);cone(4.4,Y-6.1,.01,Y-6.6,[.045,.046,.047])
  G.led.grid(mobile?48:88,mobile?20:36,(s,t)=>{const a=2*PI*s,e=PI/2*t;return [r*cos(a)*sin(e),h+r*sin(a)*sin(e),base+r*cos(e)]},[.04,.04,.04],(s,t)=>[cos(2*PI*s)*sin(PI/2*t),sin(2*PI*s)*sin(PI/2*t)])
  // 支える台座
  dark.box([.06,.06,.06],0,.10,Y-1.4,5.2,.2,2.4)
  // 段床と客席
  const edge=k=>k<6?benchR(k)-.435:17.05
  const spanAt=r=>r<12.42?Math.asin(min(1,(3.64+(max(7.43,r*.93)-7.43)*.3547)/r))/rad:null
  for(let k=0;k<5;k++){
    const r0=k?edge(k):8.24,r1=k===4?13.5:edge(k+1),f=rowFloor(k),a=min(benchSpan+5.4,spanAt((r0+r1)/2)??29)
    dark.ring(carpet,0,f,0,r0,r1,mobile?14:28,90-a,90+a)
    dark.grid(mobile?14:28,1,(s,t)=>{const p=polar(r0,90-a+2*a*s);return [p[0],(k?rowFloor(k-1):0)+(k?seat.step:f)*t,p[1]]},black)
  }
  // 上段の床と最後部の一段
  dark.grid(mobile?20:36,2,(s,t)=>{const a=60.7+58.6*s,p=polar(12.55+3.3*t,a);return [p[0],seatRise+.001,p[1]]},carpet)
  dark.grid(mobile?16:28,2,(s,t)=>{const a=66.6+46.8*s,p=polar(15.8+1.25*t,a);return [p[0],t>.4?seatRise+seat.step:seatRise+.002,p[1]]},carpet)
  const block=(k,a0,a1)=>{
    const r0=benchR(k),r1=r0+seat.bench,f=rowFloor(k),q=(r,a,y)=>{const p=polar(r,a);return [p[0],y,p[1]]},g=mobile?6:14,top=f+seat.height
    const each=(fn,c=bench)=>dark.grid(g,1,(s,t)=>fn(a0+(a1-a0)*s,t),c)
    each((a,t)=>q(mix(r0,r1,t),a,top));each((a,t)=>q(r0,a,f+.07+(seat.height-.07)*t));each((a,t)=>q(r1,a,f+.07+(seat.height-.07)*t))
    each((a,t)=>q(r0+.06,a,f+.07*t),[.04,.04,.04]);each((a,t)=>q(r1-.05,a,f+.012+.05*t),k>3?[1.62,1.64,1.68]:[.04,.04,.04])
    for(const a of [a0,a1])dark.face(bench,[q(r0,a,f+.07),q(r1,a,f+.07),q(r1,a,top),q(r0,a,top)])
    if(k>3){halo.grid(g,1,(s,t)=>q(r1-.04+.66*t,a0+(a1-a0)*s,f+.004),[.56,.58,.61],(s,t)=>[t,0]);halo.grid(g,1,(s,t)=>q(r0+.05-.42*t,a0+(a1-a0)*s,(k===5?seatRise:f)+.005),[.26,.27,.29],(s,t)=>[t,0])}
    // 着席位置の白い半円
    const w=.62/(r0+.2)/rad,count=Math.floor(abs(a1-a0)/w)
    for(let i=0;i<count;i++){const a=(a0+a1)/2+(i-(count-1)/2)*w,c=polar(r1-.075,a),u=[-sin(a*rad),cos(a*rad)],v=[-cos(a*rad),-sin(a*rad)]
      G.mark.face([.70,.71,.69],Array.from({length:mobile?9:15},(_,j,N=mobile?8:14)=>{const b=PI*j/N;return [c[0]+u[0]*cos(b)*.195+v[0]*sin(b)*.215,top+.003,c[1]+u[1]*cos(b)*.195+v[1]*sin(b)*.215]}),null,[0,1,0])}
  }
  for(let k=0;k<4;k++)block(k,90-benchSpan,90+benchSpan)
  for(const s of [-1,1]){
    const gap4=Math.asin(.47/benchR(4))/rad,gap5=Math.asin(1.51/benchR(5))/rad
    block(4,90+s*gap4,90+s*benchSpan);block(5,90+s*gap5,90+s*benchSpan)
    // 最後部2段のベンチ
    for(const [r,f]of [[15.79,seatRise],[16.62,seatRise+seat.step]]){
      const q=(R,a,y)=>{const p=polar(R,a);return [p[0],y,p[1]]},a0=90+s*Math.asin(.42/r)/rad,a1=90+s*19.4,g=mobile?6:12,each=(fn,c=bench)=>dark.grid(g,1,(i,t)=>fn(a0+(a1-a0)*i,t),c)
      each((a,t)=>q(r+.43*t,a,f+.42));each((a,t)=>q(r,a,f+.07+.35*t));each((a,t)=>q(r+.05,a,f+.012+.05*t),[1.62,1.64,1.68]);for(const a of [a0,a1])dark.face(bench,[q(r,a,f+.07),q(r+.43,a,f+.07),q(r+.43,a,f+.42),q(r,a,f+.42)])
      halo.grid(g,1,(i,t)=>q(r+.04-.5*t,a0+(a1-a0)*i,f+.006),[.50,.52,.55],(i,t)=>[t,0])
    }
    // 客席脇の壁と手すり
    const path=parapetB.map(([x,y])=>[s*x,y]),P=rail(path),top=Yp=>mix(1.02,2.74,(Yp-7.43)/(11.2-7.43))
    const pts=Array.from({length:7},(_,i)=>P.at(P.length*i/6).p)
    dark.wall(black,pts,0,(i,p)=>top(p[1]),s*.16)
    for(let i=0;i<6;i++){const f=k=>{const {p,d}=P.at(P.length*k/6);return [p[0]-s*.08,top(p[1])-.16,p[1]]};dark.tube([.21,.215,.21],f(i),f(i+1),.019,mobile?5:8)}
    const stair=[[s*6.1,14.4],[s*6.52,15.66],[s*6.75,16.2]];dark.wall(black,stair,seatRise,seatRise+1.05,.10)
    // 中壁から最後部へ回る壁
    const c=polar(ringB.middle[0],90+s*25.2),d=polar(17.05,90+s*23.1);dark.wall(black,[c,d],seatRise-.02,4.12)
    // 車椅子の区画の前の手すり
    for(const [u,v]of [[s*.42,s*1.55]]){const f=(x,y)=>[x,y,Math.sqrt(12.64**2-x*x)];for(const y of [.55,.98])dark.tube([.30,.305,.30],f(u,seatRise+y),f(v,seatRise+y),.019,mobile?5:8);for(const x of [u,(u+v)/2,v])dark.tube([.30,.305,.30],f(x,seatRise),f(x,seatRise+.98),.017,6)}
    // 音響の柱
    for(const [a,r,h1]of [[30,11.6,3.95],[42.5,12.3,3.55],[54,12.6,3.3]]){const b=90+s*a,p=polar(r,b),y=0;dark.tube([.075,.076,.078],[p[0],y,p[1]],[p[0],y+h1,p[1]],.045,mobile?6:10);dark.box([.06,.061,.063],p[0],y+h1-.10,p[1],.40,.52,.34,b+90);dark.tube([.09,.09,.09],[p[0],y+h1-.55,p[1]],[p[0]*.965,y+h1-.42,p[1]*.965],.02,5)}
  }
  dark.wall(black,arc(17.05,66.9,113.1,mobile?14:28),seatRise-.02,4.12)
  dark.grid(mobile?14:28,1,(s,t)=>{const a=66.9+46.2*s,p=polar(17.05+.36*t,a);return [p[0],4.12,p[1]]},black)
  // 前縁の手すり
  for(const y of [.46,.95])for(let i=0,g=mobile?14:26;i<g;i++){const f=k=>{const p=polar(8.29,90-25.5+51*k/g);return [p[0],rowFloor(0)+y,p[1]]};dark.tube([.19,.195,.19],f(i),f(i+1),.017,mobile?5:8);if(y>.5&&i%4===0)dark.tube([.19,.195,.19],[f(i)[0],rowFloor(0),f(i)[2]],f(i),.016,6)}
  return {G,doors:[]}
}
export function roomC(mobile){
  const G=layers(C,baseC,['paint','floor','wood','glass','title','small','led','halo','metal']),{paint,floor,wood}=G
  const oak=[.80,.655,.475],warm=[.905,.89,.85],n=mobile?40:80
  for(const [u,v]of [[0,2.3],[2.3,4.6],[4.6,6.9],[6.9,9.3]])floor.ring([.88,.885,.872],0,0,0,u,v,mobile?64:110)
  floor.slab([.88,.885,.872],[[-8.75,axisC-1.13],[-7.0,axisC-1.13],[-7.0,axisC+1.13],[-8.75,axisC+1.13]],.002,0)
  floor.slab([.88,.885,.872],[[-5.75,6.7],[-.02,6.7],[-.02,9.6],[-5.75,8.0]],.001,0)
  // 中心を共有する白い曲面壁と、映像・題字
  const [r0,r1]=wallC.r,[a0,a1]=wallC.a,H=2.78
  const shell=(r,h0,h1,c=white)=>paint.grid(n,1,(s,t)=>{const p=polar(r,a0+(a1-a0)*s);return [p[0],h0+(h1-h0)*t,p[1]]},c)
  shell(r0,0,H);shell(r1,0,H);paint.ring(white,0,H,0,r0,r1,n,a0,a1)
  for(const a of [a0,a1]){const p=polar(r0,a),q=polar(r1,a);paint.face(white,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],H,q[1]],[p[0],H,p[1]]])}
  G.led.grid(n,1,(s,t)=>{const p=polar(r0-.035,196.5+81.5*s);return [p[0],.86+1.79*t,p[1]]},[.03,.03,.03],(s,t)=>[s,t])
  for(const [h,c]of [[.86,.05],[2.65,.05]])paint.ring([c,c,c],0,h,0,r0-.035,r0,n,196.5,278)
  {const uv=uvPart('title');G.title.grid(mobile?8:16,1,(s,t)=>{const p=polar(r0-.004,167.4+16.0*s);return [p[0],.10+2.62*t,p[1]]},white,(s,t)=>uv(s,t))}
  const steps=plinthC.length;paint.grid(steps*2,1,(s,t)=>{const p=polar(4.75,196+76*s);return [p[0],.215*t,p[1]]},white);paint.ring(white,0,.215,0,4.75,r0,n,196,272)
  for(const a of [196,272]){const p=polar(4.75,a),q=polar(r0,a);paint.face(white,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],.215,q[1]],[p[0],.215,p[1]]])}
  // 木の柱と横架材、上から照らしたくぼみ
  const top=2.62
  paint.wall(warm,baysC,0,2.42)
  for(let i=1;i<headerC.length;i++){
    const [a,b]=[headerC[i-1],headerC[i]],l=hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    wood.box(oak,m[0],2.47,m[1],l+.05,.30,.17,Math.atan2(b[1]-a[1],b[0]-a[0])/rad)
  }
  const ceiling=[...headerC,[.1,8.2],...baysC.slice().reverse()];paint.slab([.86,.855,.82],ceiling,2.42,0);paint.slab([.80,.80,.78],ceiling,top,0)
  for(const [p,q]of [...finsC,[[-2.32,-7.05],[-2.40,-7.35]],[[2.33,-7.2],[2.44,-7.55]]]){const m=[(p[0]*.35+q[0]*.65),(p[1]*.35+q[1]*.65)],a=Math.atan2(q[1]-p[1],q[0]-p[0])/rad;wood.box(oak,m[0],1.21,m[1],hypot(q[0]-p[0],q[1]-p[1])*.75+.06,2.42,.115,a);wood.box(oak,p[0],1.21,p[1],.115,2.42,.27,a)}
  // くぼみの天井灯。壁の上端から光が広がる。
  const B1=rail(baysC)
  for(let s=.42;s<B1.length-.2;s+=.72){const {p,d}=B1.at(s),k=[-d[1],d[0]],sg=p[0]*k[0]+p[1]*k[1]<0?1:-1,q=[p[0]+k[0]*sg*.17,p[1]+k[1]*sg*.17],o=[p[0]+k[0]*sg*.012,p[1]+k[1]*sg*.012]
    paint.ring([1.7,1.58,1.3],q[0],2.414,q[1],0,.035,8)
    G.halo.grid(8,6,(i,j)=>{const w=(i-.5)*1.05;return [o[0]+d[0]*w,2.41-1.55*j,o[1]+d[1]*w]},[.16,.14,.10],(i,j)=>[min(1,.72*j+abs(i-.5)*2*(1.05-.62*j)+.02),0])}
  // 物入れと案内側の白い面
  for(const path of closedC){
    paint.wall(white,path,0,top);const P=rail(path)
    for(let s=.62;s<P.length-.3;s+=1.24){const {p,d}=P.at(s),sg=p[0]*-d[1]+p[1]*d[0]<0?1:-1;paint.box([.60,.60,.585],p[0]-d[1]*sg*.003,1.2,p[1]+d[0]*sg*.003,.006,2.36,.004,Math.atan2(d[1],d[0])/rad)}
  }
  paint.slab([.80,.80,.78],[[-2.32,-7.05],[-.61,-7.35],[.98,-7.42],[2.33,-7.2],[2.5,-7.86],[1.2,-8.5],[-1.2,-8.5],[-2.6,-8.0]],top,0)
  paint.slab([.80,.80,.78],[...closedC[1],[-5.6,7.6],[-7.2,5.6],[-8.2,3.4]],top,0)
  paint.wall(white,[[-7.47,axisC+1.12],[-7.05,2.1],[-6.8,3.09]],0,top);paint.wall(white,[[-7.47,axisC-1.12],[-7.2,-2.1],[-6.4,-3.6]],0,top)
  for(const s of [-1,1])paint.box(white,-8.10,1.3,axisC+s*1.135,1.26,2.6,.17);paint.box(white,-8.10,2.485,axisC,1.26,.23,2.44)
  // 出口の両袖と折れたガラス
  const {left,right,half,mid}=doorC,low=X=>{const p=at(tx(X));return max(.05,crownAt(C,-p[0]*cos(C.a)-p[1]*sin(C.a))-baseC-.21)}
  // 膜の内面とアーチの低い方に合わせ、外殻から出ないようにする
  const under=(X,Y)=>{const r2=(C.radius-.12)**2-X*X-Y*Y,dome=r2>0?C.y+Math.sqrt(r2):0,u=-X*cos(C.a)-Y*sin(C.a),v=-X*sin(C.a)+Y*cos(C.a);return max(.03,min(2.9,(v>4.9&&abs(u)<C.w?max(dome,crownAt(C,u)-.20):dome)-baseC))}
  for(const [p,q]of [[[-4.39,5.83],left],[[.02,7.42],[.02,9.42]]])paint.wall(white,Array.from({length:13},(_,i)=>[mix(p[0],q[0],i/12),mix(p[1],q[1],i/12)]),0,(i,k)=>under(...k),.12)
  const at=t=>[mix(left[0],right[0],t),mix(left[1],right[1],t)],tx=X=>(X-left[0])/(right[0]-left[0])
  for(const [x0,x1,bottom]of [[left[0],mid[0]-half,0],[mid[0]-half,mid[0],2.42],[mid[0],mid[0]+half,2.42],[mid[0]+half,right[0],0]]){
    G.glass.grid(4,2,(s,t)=>{const X=mix(x0,x1,s),p=at(tx(X)),h=low(X);return [p[0],bottom+max(0,h-bottom)*t,p[1]]},[.8,.9,.86])
    const p=at(tx(x0)),q=at(tx(x1));G.metal.tube([.70,.72,.71],[p[0],x0===mid[0]?2.42:0,p[1]],[p[0],low(x0),p[1]],.024,6);if(bottom)G.metal.tube([.70,.72,.71],[p[0],2.42,p[1]],[q[0],2.42,q[1]],.024,6);else G.metal.tube([.70,.72,.71],[p[0],.03,p[1]],[q[0],.03,q[1]],.022,4)
  }
  counter(G,mobile);furniture(G,mobile,oak)
  const o=[-.2974,.9548],p=at(tx(mid[0]-half+.03)),q=at(tx(mid[0]+half-.03)),c1=at(tx(mid[0]-.01)),c2=at(tx(mid[0]+.01)),w=hypot(c1[0]-p[0],c1[1]-p[1])
  return {G,doors:[leafOf(p,c1,[p[0]+o[0]*w,p[1]+o[1]*w],2.38,'glass'),leafOf(q,c2,[q[0]+o[0]*w,q[1]+o[1]*w],2.38,'glass')]}
}
function counter(G,mobile){
  const {paint,wood}=G,body=[.845,.845,.83],top=[.83,.69,.50]
  const [a,b,c,d]=counterC,edge=(p,q,depth,h,over)=>{
    const l=hypot(q[0]-p[0],q[1]-p[1]),t=Math.atan2(q[1]-p[1],q[0]-p[0])/rad,k=[-(q[1]-p[1])/l,(q[0]-p[0])/l],m=[(p[0]+q[0])/2+k[0]*depth/2,(p[1]+q[1])/2+k[1]*depth/2]
    paint.box(body,m[0],h/2+.03,m[1],l,h-.06,depth,t);paint.box([.35,.35,.34],m[0],.03,m[1],l-.08,.06,depth-.08,t)
    wood.box(top,m[0]-k[0]*over,h+.02,m[1]-k[1]*over,l+.10,.04,depth+.06,t)
    return {t,k,m,l}
  }
  // 正面 d→a、左手の低い台、奥の作業台
  const f=edge(a,d,-.52,1.06,-.05),s=edge(d,c,-.50,.90,.0);edge(b,a,-.46,.90,.0)
  // 水栓
  for(const u of [.35,.68]){const X=mix(d[0],c[0],u)+.24,Y=mix(d[1],c[1],u);G.metal.pipe([.70,.71,.71],[[X,.94,Y],[X,1.20,Y],[X+.03,1.245,Y],[X+.09,1.25,Y],[X+.115,1.22,Y]],.011,mobile?6:9)}
  // 黒い円盤の案内画面と、白い札
  const at=(u,h,o)=>[mix(a[0],d[0],u)+f.k[0]*o,h,mix(a[1],d[1],u)+f.k[1]*o],nrm=[-f.k[0],-f.k[1]]
  const face=(u,h,o,R,c,g=36)=>{const p=at(u,h,o),x=[(d[0]-a[0])/3.3,(d[1]-a[1])/3.3];G.metal.face(c,Array.from({length:g},(_,i)=>{const t=2*PI*i/g;return [p[0]+x[0]*R*cos(t),h+R*sin(t),p[2]+x[1]*R*cos(t)]}))}
  face(.36,1.62,-.18,.41,[.045,.046,.048]);face(.36,1.62,-.205,.41,[.03,.03,.03])
  {const p=at(.36,1.62,-.165);G.metal.box([.11,.115,.12],p[0],1.62,p[2],.31,.23,.014,f.t);G.metal.tube([.10,.10,.10],at(.36,1.08,-.2),at(.36,1.3,-.2),.018,8)}
  const uv=uvPart('sign'),q=(u,v)=>{const p=at(.91-.42*u/f.l,1.62+.76*v,.02);return p},rv=(u,v)=>uv(1-u,v)
  G.small.face([.93,.93,.91],[q(0,0),q(1,0),q(1,1),q(0,1)],[uv(1,0),uv(0,0),uv(0,1),uv(1,1)])
  for(const u of [.08,.92])G.metal.tube([.55,.55,.54],q(u,1),(p=>[p[0],2.42,p[2]])(q(u,1)),.0025,4)
  for(const u of [.2,.8])G.metal.tube([.55,.55,.54],q(u,0),(p=>[p[0],1.08,p[2]])(q(u,0)),.004,4)
  // 紙の蓋の試飲杯と黒い盆
  for(let i=0;i<5;i++){const p=at(.55+.045*i,1.10,-.22-.02*(i%2));paint.tube([.90,.885,.84],[p[0],1.09,p[2]],[p[0],1.155,p[2]],.021,mobile?8:14,.027,true);paint.tube([.93,.925,.90],[p[0],1.155,p[2]],[p[0],1.168,p[2]],.031,mobile?8:14,.027,true)}
  {const p=at(.64,1.085,-.23);G.metal.tube([.07,.072,.076],[p[0],1.081,p[2]],[p[0],1.089,p[2]],.17,mobile?16:30,.17,true)}
}
function furniture(G,mobile,oak){
  const {paint,wood,small,metal}=G,seatColor=[.66,.49,.32],tubeColor=[.64,.48,.32]
  for(const [X,Y,t]of stools){
    // 三角の天板、交差する紙管3本、束ねる木の輪、灰色の足先
    const R=.262,tri=[]
    for(let i=0;i<3;i++)for(const k of [-.20,0,.20]){const a=t+i*2*PI/3+k,r=k?R*.93:R;tri.push([X+r*cos(a),Y+r*sin(a)])}
    wood.slab(seatColor,tri,.450,.034,[.60,.44,.28],p=>[p[0]*cos(t)+p[1]*sin(t),p[1]*cos(t)-p[0]*sin(t)])
    for(let i=0;i<3;i++){const a=t+i*2*PI/3+.12,u=[X+.165*cos(a),.417,Y+.165*sin(a)],v=[X+.205*cos(a+PI*.86),.032,Y+.205*sin(a+PI*.86)];wood.tube(tubeColor,u,v,.0235,mobile?7:12);metal.ball([.70,.71,.72],v[0],.026,v[2],.026,mobile?7:12,mobile?4:7)}
    const ring=(r,h)=>Array.from({length:12},(_,i)=>{const a=t+i*PI/6;return [X+r*cos(a),h,Y+r*sin(a)]})
    const o=ring(.079,.226),p=ring(.079,.202);for(let i=0;i<12;i++){const j=(i+1)%12;wood.face(seatColor,[p[i],p[j],o[j],o[i]])}wood.face(seatColor,o);wood.face(seatColor,p.slice().reverse())
  }
  // 車輪付きの木製書架2台
  racksC.forEach(([X,Y],i)=>{
    const a=Math.atan2(-Y,-X)/rad-90,c=cos(a*rad),s=sin(a*rad),m=(u,h,v)=>[X+u*c-v*s,h,Y+u*s+v*c],bx=(col,u,h,v,w,t,d,g=wood)=>{const p=m(u,h,v);g.box(col,p[0],p[1],p[2],w,t,d,a)}
    for(const u of [-.335,.335])bx(oak,u,.92,0,.024,1.62,.36);for(const h of [.14,.50,.86])bx(oak,0,h,0,.70,.026,.40);bx(oak,0,.50,.0,.022,.72,.34);bx(oak,0,1.32,-.165,.67,.82,.02);bx(oak,0,1.72,0,.69,.026,.36)
    bx([.045,.046,.05],0,1.40,-.148,.60,.36,.022,metal)
    for(const u of [-.29,.29])for(const v of [-.13,.13]){const p=m(u,.05,v);metal.box([.78,.78,.77],p[0],.05,p[2],.028,.085,.085,a+20)}
    const spine=uvPart('spine'),book=uvPart('book'),quad=(uv,f)=>small.face([.8,.8,.8],f.map(p=>m(...p)),[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>uv(x,y)))
    // 棚は手前側から見る。書架の正面は棟の中心に向く。
    for(const h of [.153,.513])for(const u of [-.165,.165]){quad(spine,[[u-.145,h,.165],[u+.145,h,.165],[u+.145,h+.235,.165],[u-.145,h+.235,.165]]);bx([.86,.865,.86],u,h+.1165,.05,.285,.231,.225,paint)}
    for(const u of [-.17,.17])quad(book,[[u-.095,.876,.12],[u+.095,.876,.12],[u+.095,1.135,.03],[u-.095,1.135,.03]])
    {const p=uvPart('price');quad((x,y)=>p(x,y),[[.20,.873,.197],[.275,.873,.197],[.275,.905,.192],[.20,.905,.192]])}
  })
  // 紙管の脚の壁際の台と、段ボールの展示箱
  for(const [p,q]of tablesC){
    const l=hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0])/rad,c=cos(a*rad),s=sin(a*rad),X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2,m=(u,h,v)=>[X+u*c-v*s,h,Y+u*s+v*c]
    {const k=m(0,.93,0);paint.box([.87,.87,.85],k[0],.93,k[2],l+.1,.04,.42,a)}
    for(const u of [-l/2+.10,-l/2+.23,l/2-.23,l/2-.10])for(const v of [-.12,.12])wood.tube([.58,.43,.28],m(u,0,v),m(u,.91,v),.055,mobile?8:14)
    const kraft=[.66,.48,.32],W=.31,D=.13,h0=.955,h1=1.34,quad=(name,f)=>{const uv=uvPart(name);small.face(kraft,f.map(k=>m(...k)),[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>uv(x,y)))}
    quad('back',[[-W,h0+.05,-D],[W,h0+.05,-D],[W,h1,-D],[-W,h1,-D]]);quad('rengoL',[[-W-.24,h0,D+.13],[-W,h0,D],[-W,h1,D],[-W-.24,h1,D+.13]]);quad('rengoR',[[W,h0,D],[W+.24,h0,D+.13],[W+.24,h1,D+.13],[W,h1,D]])
    for(const f of [[[-W,h0,-D],[-W,h0,D],[-W,h1,D],[-W,h1,-D]],[[W,h0,-D],[W,h0,D],[W,h1,D],[W,h1,-D]],[[-W,h0+.05,-D],[W,h0+.05,-D],[W,h0+.05,D],[-W,h0+.05,D]],[[-W,h0,D],[W,h0,D],[W,h0+.05,D],[-W,h0+.05,D]],[[-W,h1,-D],[W,h1,-D],[W,h1+.02,D],[-W,h1+.02,D]],[[-W,h1+.02,D],[W,h1+.02,D],[W,h1+.12,D+.05],[-W,h1+.12,D+.05]]])paint.face(kraft,f.map(k=>m(...k)))
    for(const [u,v,r,h]of [[-.21,.01,.016,.23],[-.17,-.04,.014,.16],[-.115,.02,.015,.13],[-.075,-.02,.013,.20]])wood.tube([.70,.56,.38],m(u,h0+.05,v),m(u,h0+.05+h,v),r,12,r,true)
    for(const [u,v,r,h]of [[.085,.0,.011,.22],[.14,-.04,.012,.24],[.155,.03,.013,.16],[.205,-.01,.011,.19],[.225,.04,.012,.13]])paint.tube([.90,.91,.92],m(u,h0+.05,v),m(u,h0+.05+h,v),r,10,r,true)
    {const k=m(.155,h0+.052,0);paint.ball([1.25,1.26,1.28],k[0],k[1],k[2],.075,12,4,.018)}
  }
}
