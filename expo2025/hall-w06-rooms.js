// W06 三棟の館内。平面は hall-w06-plan.js、単位はm。戻り値は材質ごとの面。
import {A,B,C,baseA,baseB,baseC,RISE,glassA,fence,wallsA,topFrontA,panelTop,levelA,polar,arc,rampB,slopeMarks,ringB,doorB,axisA,axisC,seat,benchR,rowFloor,seatRise,benchSpan,parapetB,screenB,wallC,baysC,finsC,headerC,closedC,counterC,doorC,entryA,stools,racksC,tablesC,stageC,beamC,beamDepth,archC,archPoint,archTop,hoodA,hoodTop} from './hall-w06-plan.js'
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
// 小ドームと中央ドームの膜が出会う線に沿う白い縁。二つの球の交わる円をたどる。
function seam(D,base,paint,mobile){
  const b=[D.x-B.x,B.y-D.y,D.z-B.z],l=hypot(...b),n=b.map(v=>v/l),r=D.radius-.07,R=B.radius+.05,t=(l*l+r*r-R*R)/2/l,q=Math.sqrt(r*r-t*t)
  const k=hypot(n[0],n[2]),e=[-n[2]/k,0,n[0]/k],f=[-n[0]*n[1]/k,k,-n[2]*n[1]/k],m=mobile?20:40,c=n.map(v=>v*t),end=Math.acos(max(-1,min(1,(.25-D.y-c[1])/(q*f[1]))))
  paint.pipe(white,Array.from({length:m+1},(_,i)=>{const a=end*(2*i/m-1);return [0,1,2].map(j=>c[j]+q*(e[j]*sin(a)+f[j]*cos(a))+(j===1?D.y-base:0))}),.065,mobile?4:6)
}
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
  // 水盤のガラス柵。半径3.78mに23.4度ごとの暗い目地、白い平帯と丸手すり
  const ring0=fence.from,ring1=fence.to,n=mobile?48:90,fl=a=>levelA(...polar(4.4,((a%360)+360)%360))
  glass.grid(n,1,(s,t)=>{const a=ring0+(ring1-ring0)*s,p=polar(fence.r,a);return [p[0],fl(a)+.02+(fence.top-.035)*t,p[1]]},[.8,.9,.86])
  for(let i=0;i<=fence.panes;i++){const a=ring0+(ring1-ring0)*i/fence.panes,p=polar(fence.r,a),e=i%fence.panes?0:1;G.metal.box(e?[.62,.70,.67]:[.16,.19,.19],p[0],fl(a)+.01+fence.top/2-.015,p[1],e?.006:.014,fence.top-.03,.012,a+90)}
  for(let i=0;i<n;i++){const f=k=>{const a=ring0+(ring1-ring0)*k/n;return [a,polar(fence.r,a),fl(a)]},[a,p,h]=f(i),[b,q,g]=f(i+1)
    const r0=polar(fence.r-.022,a),r1=polar(fence.r+.022,a),s0=polar(fence.r-.022,b),s1=polar(fence.r+.022,b),T=fence.top
    for(const [u,v,w,z,y0,y1]of [[r0,r1,s1,s0,T,T],[r1,r1,s1,s1,T-.028,T],[r0,r0,s0,s0,T,T-.028]])paint.face(steelWhite,y0===y1?[[u[0],h+y0,u[1]],[v[0],h+y0,v[1]],[w[0],g+y0,w[1]],[z[0],g+y0,z[1]]]:[[u[0],h+y0,u[1]],[w[0],g+y0,w[1]],[w[0],g+y1,w[1]],[u[0],h+y1,u[1]]])}
  bar(fence.railR,ring0,ring1,a=>fl(a)+fence.rail,n)
  // 勾配の折れ目の触知鋲
  for(const [a,r0,r1]of [[65.5,6.05,8.0],[27.5,3.95,5.75],[122,3.95,5.75],[186.2,3.98,7.3],[324.3,3.98,7.26]])stud.grid(6,1,(s,t)=>{
    const r=r0+(r1-r0)*s,o=(t-.5)*.30,p=polar(r,a),x=p[0]-sin(a*rad)*o,y=p[1]+cos(a*rad)*o
    return [x,levelA(...polar(r,a+o/r/rad))+.004,y]
  },[.6,.6,.6],(s,t)=>[(r1-r0)*s,.30*t])
  // 中央棟へ続く扉の箱
  for(const s of [-1,1])paint.box(white,8.10,1.3,axisA+s*1.135,1.26,2.6,.17)
  paint.box(white,8.10,2.485,axisA,1.26,.23,2.44);paint.box([.83,.835,.82],8.70,2.355,axisA,.07,.05,2.1)
  paint.face(lamp,[[8.05,2.364,axisA-.6],[8.15,2.364,axisA-.6],[8.15,2.364,axisA+.6],[8.05,2.364,axisA+.6]])
  seam(A,baseA,paint,mobile)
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
  // 入口の内側の白い額。山形の縁がドームの内へ張り出し、膜の開口へつながる。
  {const m=mobile?20:40,{v,inner,rim}=hoodA,edge=(k,q)=>[k[1]*q,hoodTop(k,k[1]*q),v],join=(q,drop,back)=>{const u=A.w*q,h=crownAt(A,u)+drop,r=A.radius-back;return [u,max(0,h-baseA),Math.sqrt(r*r-u*u-(h-A.y)**2)]}
    const span=(n,f,g)=>paint.grid(m,n,(s,t)=>{const q=2*s-1,a=f(q),b=g(q);return a.map((k,i)=>mix(k,b[i],t))},white)
    span(1,q=>edge(inner,q),q=>edge(rim,q));span(3,q=>edge(rim,q),q=>join(q,.05,.06));span(3,q=>edge(inner,q),q=>join(q,-.20,.05))
    // 中央の横材に載る誘導灯。緑の縁と白い面だけを表し、図記号は入れない。
    G.metal.box([.62,.63,.62],-.15,2.59,7.70,.29,.27,.07);const f=(w,h,y,c)=>G.metal.face(c,[[-.15+w,2.59-h,y],[-.15-w,2.59-h,y],[-.15-w,2.59+h,y],[-.15+w,2.59+h,y]])
    f(.137,.127,7.663,[.03,.66,.40]);f(.088,.118,7.661,[1.20,1.24,1.20])}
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
    [205,222,239].forEach(a=>{
      const uv=uvPart('total'),c=cos(a*rad),s=sin(a*rad),o=(u,v,d)=>[c*(middle[1]+d)+s*u,1.95+v,s*(middle[1]+d)-c*u],tip=(u,v,d)=>o(u,v*.985,d+.055-.17*v)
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
  const [r0,r1]=wallC.r,[a0,a1]=wallC.a,H=wallC.h,[s0,s1,low0,low1]=wallC.screen
  const shell=(r,h0,h1,c=white)=>paint.grid(n,1,(s,t)=>{const p=polar(r,a0+(a1-a0)*s);return [p[0],h0+(h1-h0)*t,p[1]]},c)
  shell(r0,0,H);shell(r1,0,H);paint.ring(white,0,H,0,r0,r1,n,a0,a1)
  for(const a of [a0,a1]){const p=polar(r0,a),q=polar(r1,a);paint.face(white,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],H,q[1]],[p[0],H,p[1]]])}
  G.led.grid(n,1,(s,t)=>{const p=polar(r0-.035,s0+(s1-s0)*s);return [p[0],low0+(low1-low0)*t,p[1]]},[.03,.03,.03],(s,t)=>[s,t])
  for(const h of [low0,low1])paint.ring([.05,.05,.05],0,h,0,r0-.035,r0,n,s0,s1)
  for(const a of [s0,s1]){const p=polar(r0-.035,a),q=polar(r0,a);paint.face([.05,.05,.05],[[p[0],low0,p[1]],[q[0],low0,q[1]],[q[0],low1,q[1]],[p[0],low1,p[1]]])}
  {const uv=uvPart('title');G.title.grid(mobile?8:18,1,(s,t)=>{const p=polar(r0-.004,167.4+(s0-167.4)*s);return [p[0],(H-.002)*t,p[1]]},white,(s,t)=>uv(s,t))}
  // 映像の下の壇
  {const {from,step:mid,to,h}=stageC,far=(p,q,k)=>Array.from({length:k+1},(_,i)=>{const x=p[0]+(q[0]-p[0])*i/k,y=p[1]+(q[1]-p[1])*i/k,a=Math.atan2(y,x)/rad;return polar(r0-.002,a)})
    for(const [p,q,y,k]of [[from,mid,h[0],mobile?14:28],[mid,to,h[1],4]]){const back=far(p,q,k);paint.face(white,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],y,q[1]],[p[0],y,p[1]]]);for(let i=0;i<k;i++){const e=t=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t],u=back[i],v=back[i+1];paint.face(white,[e(i/k),e((i+1)/k),[v[0],y,v[1]],[u[0],y,u[1]]],null,[0,1,0])}}
    const b=far(mid,to,1)[0];paint.face(white,[[mid[0],0,mid[1]],[b[0],0,b[1]],[b[0],h[0],b[1]],[mid[0],h[0],mid[1]]])}
  // 木の柱と横架材、上から照らしたくぼみ。横架材は節ごとに高さが変わる。
  const top=2.62,node=p=>beamC(...p)
  const hit=(path,a)=>{const c=cos(a*rad),s=sin(a*rad);for(let i=1;i<path.length;i++){const [p,q]=[path[i-1],path[i]],dx=q[0]-p[0],dy=q[1]-p[1],k=c*dy-s*dx;if(abs(k)<1e-9)continue;const R=(p[0]*dy-p[1]*dx)/k,t=(p[0]*s-p[1]*c)/k;if(R>0&&t>=-1e-6&&t<=1+1e-6)return {p:[c*R,s*R],h:mix(node(p),node(q),t)}}}
  const lintel=(p,q)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],e=(g,k,y)=>[g[0]-d[1]*k*.085,node(g)+y,g[1]+d[0]*k*.085],D=beamDepth
    for(const [k0,y0,k1,y1,w]of [[-1,0,-1,D,D],[1,0,1,D,D],[-1,0,1,0,.17],[-1,D,1,D,.17]])wood.face(oak,[e(p,k0,y0),e(q,k0,y0),e(q,k1,y1),e(p,k1,y1)],[[0,0],[l,0],[l,w],[0,w]])
    for(const g of [p,q])wood.face(oak,[e(g,-1,0),e(g,1,0),e(g,1,D),e(g,-1,D)],[[0,0],[.17,0],[.17,D],[0,D]])}
  for(let i=1;i<headerC.length;i++)lintel(headerC[i-1],headerC[i])
  const outerC=[...baysC,[.1,8.2]],angles=(a,b,paths)=>[...new Set([...Array.from({length:Math.ceil((b-a)/4)+1},(_,i)=>min(b,a+4*i)),...paths.flat().map(p=>Math.atan2(p[1],p[0])/rad).filter(v=>v>a&&v<b)].map(v=>+v.toFixed(4)))].sort((x,y)=>x-y)
  {const as=angles(-72.05,82.2,[headerC,baysC]),I=as.map(a=>hit(headerC,a)),O=as.map(a=>hit(outerC,a).p)
    paint.wall(warm,O,0,i=>I[i].h+.004)
    for(let i=1;i<as.length;i++)paint.face([.86,.855,.82],[[I[i-1].p[0],I[i-1].h,I[i-1].p[1]],[I[i].p[0],I[i].h,I[i].p[1]],[O[i][0],I[i].h,O[i][1]],[O[i-1][0],I[i-1].h,O[i-1][1]]],null,[0,-1,0])}
  const column=(p,q)=>{const m=[p[0]*.35+q[0]*.65,p[1]*.35+q[1]*.65],a=Math.atan2(q[1]-p[1],q[0]-p[0])/rad,h=node(p)+.01;wood.box(oak,m[0],h/2,m[1],hypot(q[0]-p[0],q[1]-p[1])*.75+.06,h,.115,a);wood.box(oak,p[0],h/2,p[1],.115,h,.27,a)}
  for(const [p,q]of [...finsC,[[.98,7.45],[1.02,7.82]],[[-2.32,-7.05],[-2.40,-7.35]],[[2.33,-7.2],[2.44,-7.55]]])column(p,q)
  // 出口の左の物入れにも同じ柱と横架材が続く
  for(let i=1;i<4;i++){const p=closedC[1][3-i];lintel(closedC[1][4-i],p);const l=hypot(...p);column(p,[p[0]*(1+.22/l),p[1]*(1+.22/l)])}
  // くぼみの天井灯。横架材の裏から壁へ光が広がる。
  const B1=rail(baysC)
  for(let s=.42;s<B1.length-.2;s+=.72){const {p,d}=B1.at(s),k=[-d[1],d[0]],sg=p[0]*k[0]+p[1]*k[1]<0?1:-1,q=[p[0]+k[0]*sg*.17,p[1]+k[1]*sg*.17],o=[p[0]+k[0]*sg*.012,p[1]+k[1]*sg*.012],at=hit(headerC,Math.atan2(p[1],p[0])/rad);if(!at)continue
    const y=at.h-.006;paint.ring([1.7,1.58,1.3],q[0],y,q[1],0,.035,8)
    G.halo.grid(8,6,(i,j)=>{const w=(i-.5)*1.05;return [o[0]+d[0]*w,y-.05-1.30*j,o[1]+d[1]*w]},[.16,.14,.10],(i,j)=>[min(1,.72*j+abs(i-.5)*2*(1.05-.62*j)+.02),0])}
  // 物入れと案内側の白い面
  for(const path of closedC){
    paint.wall(white,path,0,(i,p)=>node(p)+.004);const P=rail(path)
    for(let s=.62;s<P.length-.3;s+=1.24){const {p,d}=P.at(s),sg=p[0]*-d[1]+p[1]*d[0]<0?1:-1;paint.box([.60,.60,.585],p[0]-d[1]*sg*.003,node(p)/2-.01,p[1]+d[0]*sg*.003,.006,node(p)-.04,.004,Math.atan2(d[1],d[0])/rad)}
  }
  paint.wall(white,[[-7.47,axisC+1.12],[-7.05,2.1],[-6.8,3.09]],0,top);paint.wall(white,[[-7.47,axisC-1.12],[-7.2,-2.1],[-6.4,-3.6]],0,top)
  for(const s of [-1,1])paint.box(white,-8.10,1.3,axisC+s*1.135,1.26,2.6,.17);paint.box(white,-8.10,2.485,axisC,1.26,.23,2.44)
  seam(C,baseC,paint,mobile)
  // 出口の白いアーチ。内面はガラスの面まで続き、縁から外の膜の開口へ白い面でつなぐ。
  const {left,right,half,mid}=doorC,[v0,v1]=archC.v,m=mobile?22:44
  const bow=(k,q)=>[k[1]*q,archTop(k,k[1]*q)],put=(u,v,h)=>{const p=archPoint(u,v);return [p[0],h,p[1]]}
  // 外装の開口の内側に収まる高さと、奥のガラスの面での弧
  const outer=p=>max(0,crownAt(C,-p[0]*cos(C.a)-p[1]*sin(C.a))-baseC-.21),rear=u=>min(archTop(archC.back,u-archC.rear),outer(archPoint(u,v1)))
  paint.grid(m,3,(s,t)=>{const a=bow(archC.inner,2*s-1),u=archC.rear+archC.back[1]*(2*s-1);return put(mix(a[0]+archC.front,u,t),mix(v0,v1,t),mix(a[1],rear(u),t))},white)
  paint.grid(m,1,(s,t)=>{const a=bow(archC.inner,2*s-1),b=bow(archC.rim,2*s-1);return put(mix(a[0],b[0],t)+archC.front,v0,mix(a[1],b[1],t))},white)
  // 縁の外側から膜の内面へ。外装の開口を丸い弧で覆う。
  const gate=q=>{const u=-3.66*q,h=min(1,8*(1-abs(q)))*.02+archTop([4.02,3.66,1.65],u)+.20,r=C.radius-.075,v=Math.sqrt(r*r-u*u-(h-C.y)**2);return [-u*cos(C.a)-v*sin(C.a),h-baseC,-u*sin(C.a)+v*cos(C.a)]}
  paint.grid(m,4,(s,t)=>{const a=bow(archC.rim,2*s-1),p=put(a[0]+archC.front,v0,a[1]),g=gate(2*s-1);return p.map((k,i)=>mix(k,g[i],t))},white)
  const at=t=>[mix(left[0],right[0],t),mix(left[1],right[1],t)],tx=X=>(X-left[0])/(right[0]-left[0]),across=p=>.9548*p[0]+.2974*p[1]
  const low=X=>max(.03,rear(across(at(tx(X)))))
  // ガラスの上は外装の開口まで白い面で閉じる
  paint.grid(m,1,(s,t)=>{const u=-3.75+6.9*s,p=archPoint(u,v1);return [p[0],mix(rear(u),outer(p),t),p[1]]},white)
  for(const [p,q]of [[closedC[1][3],archPoint(archC.front-archC.rim[1],v0)],[closedC[2][1],archPoint(archC.front+archC.rim[1],v0)]])paint.wall(white,[p,q],0,node(p)+beamDepth)
  for(const [x0,x1,bottom]of [[left[0]+.02,mid[0]-half,0],[mid[0]-half,mid[0],2.41],[mid[0],mid[0]+half,2.41],[mid[0]+half,right[0]-.02,0]]){
    G.glass.grid(6,2,(s,t)=>{const X=mix(x0,x1,s),p=at(tx(X)),h=low(X);return [p[0],bottom+max(0,h-bottom)*t,p[1]]},[.8,.9,.86])
    const p=at(tx(x0)),q=at(tx(x1));if(x0>left[0]+.1)G.metal.tube([.84,.85,.84],[p[0],x0===mid[0]?2.41:0,p[1]],[p[0],low(x0),p[1]],.027,6);if(!bottom)G.metal.tube([.78,.79,.78],[p[0],.03,p[1]],[q[0],.03,q[1]],.022,4)
  }
  // 扉の上の白い駆動部の箱と、足元の暗いマット
  {const p=at(tx(mid[0]-half)),q=at(tx(mid[0]+half)),l=hypot(q[0]-p[0],q[1]-p[1]);G.metal.box([.80,.81,.80],(p[0]+q[0])/2,2.30,(p[1]+q[1])/2,l,.22,.12,Math.atan2(q[1]-p[1],q[0]-p[0])/rad)
    G.metal.slab([.17,.175,.18],[[-1.30,v0+.33],[1.05,v0+.33],[1.05,v1-.08],[-1.30,v1-.08]].map(k=>archPoint(...k)),.007,.005)}
  // 床の丸い金具2つ
  for(const [X,Y]of [[-2.98,2.21],[.10,.04]]){G.metal.ring([.42,.43,.43],X,.0035,Y,0,.064,mobile?12:20);G.metal.ring([.62,.63,.62],X,.0036,Y,.064,.072,mobile?12:20)}
  counter(G,mobile);furniture(G,mobile,oak)
  const o=[-.2974,.9548],p=at(tx(mid[0]-half+.03)),q=at(tx(mid[0]+half-.03)),c1=at(tx(mid[0]-.01)),c2=at(tx(mid[0]+.01)),w=hypot(c1[0]-p[0],c1[1]-p[1])
  return {G,doors:[leafOf(p,c1,[p[0]+o[0]*w,p[1]+o[1]*w],2.17,'glass'),leafOf(q,c2,[q[0]+o[0]*w,q[1]+o[1]*w],2.17,'glass')]}
}
function counter(G,mobile){
  const {paint,wood,floor}=G,tile=[.80,.805,.79],top=[.83,.69,.50],cabinet=[.845,.845,.83]
  const [a,b,c,d]=counterC,side=(p,q)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/l,(q[1]-p[1])/l],k=[-e[1],e[0]],t=Math.atan2(e[1],e[0])/rad;return {l,t,at:(u,v,h)=>[p[0]+e[0]*u+k[0]*v,h,p[1]+e[1]*u+k[1]*v]}}
  // 長さの範囲 u0〜u1、奥行の範囲 v0〜v1、高さの範囲で箱を置く
  const block=(S,g,color,u0,u1,v0,v1,h0,h1)=>{const m=S.at((u0+u1)/2,(v0+v1)/2,(h0+h1)/2);g.box(color,...m,u1-u0,h1-h0,abs(v1-v0),S.t)}
  // 正面 a→d。古紙の白いタイル張りの台で、左の約3割は低い。両側面は図面の台形の辺に沿って奥へ開く。
  const F=side(a,d),N=side(a,b),S=side(d,c),cut=F.l*.31,L=.80,H=1.0,flat=p=>[p[0],p[2]]
  const A2=flat(N.at(.58,0,0)),D2=flat(S.at(.65,0,0)),M=flat(F.at(cut,0,0)),M2=flat(F.at(cut,-.58,0))
  for(const [p,q,h0,h1,run]of [[A2,a,.07,L-.03,-.58],[a,M,.07,L-.03,0],[M,d,.07,H-.03,cut],[d,D2,.07,H-.03,F.l],[M2,M,L-.03,H-.03,0]])floor.wall(tile,[p,q],h0,h1,0,(u,h)=>[u+run,h])
  floor.slab(tile,[M,d,D2,M2],H-.035,0);paint.wall(cabinet,[D2,M2],0,H-.035);paint.wall(cabinet,[M2,A2],0,L-.03)
  {const foot=[N.at(.56,-.03,0),F.at(.02,-.03,0),F.at(F.l-.02,-.03,0),S.at(.63,-.03,0)].map(flat);for(let i=1;i<4;i++)paint.wall([.60,.60,.585],[foot[i-1],foot[i]],0,.075);paint.slab([.55,.55,.54],[A2,a,d,D2],.071,0)}
  wood.slab(top,[[-.20,.05],[cut+.02,.05],[cut+.02,-.575],[-.335,-.575]].map(([u,v])=>flat(F.at(u,v,0))),L,.036,[.78,.64,.455],p=>[(p[0]-a[0])*-.909+(p[1]-a[1])*.415,p[0]*.415+p[1]*.909])
  wood.slab(top,[[F.l*.225,.07],[F.l+.12,.07],[F.l+.245,-.35],[F.l*.225,-.35]].map(([u,v])=>flat(F.at(u,v,0))),H,.036,[.78,.64,.455],p=>[(p[0]-a[0])*-.909+(p[1]-a[1])*.415,p[0]*.415+p[1]*.909])
  block(F,wood,top,F.l*.235,F.l*.235+.03,-.10,-.33,L,H-.036)
  // 出口側へ続く白い戸棚と、低い木の袖
  block(S,paint,cabinet,.65,1.27,-.01,-.50,.06,L-.04);block(S,paint,[.60,.60,.585],.65,1.25,-.04,-.46,0,.06);block(S,wood,top,.63,1.12,.06,-.42,L-.056,L-.02);block(S,paint,[.87,.87,.855],1.12,1.27,.0,-.52,L-.04,L)
  // 壁に沿う白い流し台。前縁は図面のカウンターの奥の線。
  {const f=[[5.0,6.06],[1.10,8.05]],w=[[1.10,8.17],[2.6,7.85],[4.1,7.17],[5.2,6.32]];paint.slab([.90,.90,.885],[...f,...w],.87,.035);paint.wall(cabinet,f,.08,.835);paint.wall([.60,.60,.585],f.map(p=>[p[0]+.02,p[1]+.04]),0,.08)
    for(const t of [.2,.4,.6,.8]){const X=mix(f[0][0],f[1][0],t),Y=mix(f[0][1],f[1][1],t);paint.box([.60,.60,.585],X-.002,.455,Y-.004,.005,.72,.004,Math.atan2(f[1][1]-f[0][1],f[1][0]-f[0][0])/rad)}}
  // 左の低い天板に載る、窓の開いた木の小箱
  {const u=.10,w=.21,q=[[-w/2,-w/2+.026,.0,.18],[w/2-.026,w/2,.0,.18],[-w/2+.026,w/2-.026,.0,.062],[-w/2+.026,w/2-.026,.150,.18]];for(const [u0,u1,h0,h1]of q)block(F,wood,[.80,.645,.45],u+u0,u+u1,-.06,-.21,L+h0,L+h1)}
  // 流し台の水栓。右は白く太い首、左は細い金属。
  for(const [X,Y,h,r,reach,color]of [[3.12,7.3,1.27,.019,.20,[.88,.88,.87]],[4.80,6.38,1.06,.009,.07,[.66,.67,.67]]]){
    const l=hypot(X,Y),u=[-X/l,-Y/l],R=reach/2,k=h-R;G.metal.pipe(color,[[X,.87,Y],...Array.from({length:mobile?6:10},(_,i,n=mobile?5:9)=>{const t=PI*i/n;return [X+u[0]*R*(1-cos(t)),k+R*sin(t),Y+u[1]*R*(1-cos(t))]}),[X+u[0]*reach,k-R*.7,Y+u[1]*reach]],r,mobile?6:10)}
  // 白い支柱に付く皿形の黒い円盤と、白い札
  {const u=1.313,h=1.478,g=mobile?24:44,rim=(R,v)=>i=>F.at(u+R*cos(2*PI*i/g),v,h+R*sin(2*PI*i/g)),disc=(R,v,c)=>G.metal.face(c,Array.from({length:g},(_,i)=>rim(R,v)(i))),band=(R0,w0,R1,w1,c)=>G.metal.grid(g,1,(s,t)=>rim(mix(R0,R1,t),mix(w0,w1,t))(s*g),c)
    disc(.345,-.262,[.040,.041,.043]);band(.345,-.260,.355,-.262,[.86,.86,.85]);band(.355,-.262,.335,-.315,[.84,.84,.83]);band(.335,-.315,.24,-.355,[.82,.82,.81]);disc(.24,-.355,[.80,.80,.79])
    block(F,G.metal,[.085,.089,.093],u+.05-.13,u+.05+.13,-.250,-.261,h-.11,h+.11);G.metal.tube([.86,.86,.85],F.at(u+.02,-.40,.87),F.at(u+.02,-.40,h-.05),.017,mobile?6:10);G.metal.tube([.80,.80,.79],F.at(u+.02,-.40,h-.06),F.at(u+.02,-.35,h-.06),.03,8)}
  const uv=uvPart('sign'),w=.365,q=(x,y)=>F.at(F.l-.025-w/2+w*x,-.272,1.122+.706*y)
  G.small.face([.93,.93,.91],[q(0,0),q(1,0),q(1,1),q(0,1)],[uv(0,0),uv(1,0),uv(1,1),uv(0,1)]);G.metal.tube([.86,.86,.85],F.at(F.l-.025,-.282,H-.01),F.at(F.l-.025,-.282,1.15),.009,8)
  // 紙の蓋の試飲杯と黒い盆
  for(let i=0;i<5;i++){const p=F.at(F.l*(.55+.045*i),-.20-.02*(i%2),0),X=p[0],Y=p[2];paint.tube([.90,.885,.84],[X,H+.010,Y],[X,H+.075,Y],.021,mobile?8:14,.027,true);paint.tube([.93,.925,.90],[X,H+.075,Y],[X,H+.088,Y],.031,mobile?8:14,.027,true)}
  {const p=F.at(F.l*.64,-.21,0);G.metal.tube([.07,.072,.076],[p[0],H+.001,p[2]],[p[0],H+.009,p[2]],.17,mobile?16:30,.17,true)}
}
function furniture(G,mobile,oak){
  const {paint,wood,small,metal}=G,seatColor=[.66,.49,.32],tubeColor=[.64,.48,.32]
  for(const [X,Y,t]of stools){
    // 三角の天板、交差する紙管3本、束ねる木の輪、灰色の足先。天板の隅に管の小口の円が見える。
    const R=.262,tri=[]
    for(let i=0;i<3;i++)for(const k of [-.20,0,.20]){const a=t+i*2*PI/3+k,r=k?R*.93:R;tri.push([X+r*cos(a),Y+r*sin(a)])}
    wood.slab(seatColor,tri,.440,.030,[.60,.44,.28],p=>[p[0]*cos(t)+p[1]*sin(t),p[1]*cos(t)-p[0]*sin(t)])
    for(let i=0;i<3;i++){const a=t+i*2*PI/3,u=[X+.172*cos(a),.411,Y+.172*sin(a)],v=[X+.212*cos(a+196*rad),.032,Y+.212*sin(a+196*rad)];if(mobile)wood.tube(tubeColor,u,v,.0273,7);else{const k=u.map((e,i)=>mix(e,v[i],.095));wood.tube(seatColor,u,k,.0273,12);wood.tube(tubeColor,k,v,.0273,12)}metal.ball([.70,.71,.72],v[0],.026,v[2],.026,mobile?7:12,mobile?4:7)
      const x=X+.187*cos(a),y=Y+.187*sin(a);wood.ring([.47,.34,.215],x,.4408,y,.0240,.0275,mobile?9:16);wood.ring([.60,.44,.285],x,.4406,y,0,.0240,mobile?9:16)}
    const ring=(r,h)=>Array.from({length:12},(_,i)=>{const a=t+i*PI/6;return [X+r*cos(a),h,Y+r*sin(a)]})
    const o=ring(.0855,.262),p=ring(.0855,.229);for(let i=0;i<12;i++){const j=(i+1)%12;wood.face(seatColor,[p[i],p[j],o[j],o[i]])}wood.face(seatColor,o);wood.face(seatColor,p.slice().reverse())
  }
  // 車輪付きの木製書架2台。中央の背板の前後に棚が張り出し、前後とも冊子を立てる。
  racksC.forEach(([X,Y,a],i)=>{
    const c=cos(a*rad),s=sin(a*rad),m=(u,h,v)=>[X+u*c-v*s,h,Y+u*s+v*c],bx=(col,u,h,v,w,t,d,g=wood)=>{const p=m(u,h,v);g.box(col,p[0],p[1],p[2],w,t,d,a)}
    bx(oak,0,.775,0,.65,1.39,.045);for(const h of [.085,.405,.725])bx(oak,0,h,0,.74,.024,.40);for(const v of [-.115,.115])for(const h of [.245,.565])bx(oak,0,h,v,.018,.30,.17)
    bx([.045,.046,.05],0,1.265,.024,.59,.31,.008,metal)
    for(const u of [-.29,.29])for(const v of [-.14,.14]){const p=m(u,.037,v);metal.box([.30,.30,.30],p[0],.045,p[2],.020,.055,.055,a+20);const q=m(u,.036,v+.012);metal.tube([.86,.86,.85],[p[0],.036,p[2]],[q[0],.036,q[2]],.036,mobile?9:14,.036,true)}
    const spine=uvPart(i?'spine':'spineB'),cover=uvPart(i?'book':'bookB'),quad=(uv,f,k=0)=>small.face([.8,.8,.8],f.map(p=>m(...p)),[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>uv(x,k?k*y:y)))
    // 正面と裏の棚。列の端には先頭の表紙が見える。
    for(const f of [1,-1])for(const h of [.099,.419])for(const u of [-.178,.178]){const v=f*.178,w=.155*f
      quad(spine,[[u-w,h,v],[u+w,h,v],[u+w,h+.255,v],[u-w,h+.255,v]]);bx(i?[.86,.865,.86]:[.30,.30,.28],u,h+.1265,f*.082,.309,.251,.188,paint);quad(cover,[[u-.1557,h,f>0?-.012+.0:-.176],[u-.1557,h,f>0?.176:.012],[u-.1557,h+.255,f>0?.176:.012],[u-.1557,h+.255,f>0?-.012:-.176]])}
    for(const u of [-.15,.15])quad(cover,[[u-.10,.738,.135],[u+.10,.738,.135],[u+.10,.985,.045],[u-.10,.985,.045]])
    if(i){const p=uvPart('price');quad((x,y)=>p(x,y),[[.235,.738,.192],[.300,.738,.192],[.300,.768,.187],[.235,.768,.187]])}
  })
  // 紙管の脚の壁際の台と、段ボールの展示箱。脚は両端に1組、中央に2組。
  for(const [p,q]of tablesC){
    const l=hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0])/rad,c=cos(a*rad),s=sin(a*rad),X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2,m=(u,h,v)=>[X+u*c-v*s,h,Y+u*s+v*c]
    {const k=m(0,.865,0);paint.box([.87,.87,.85],k[0],.865,k[2],l+.02,.03,.42,a)}
    for(const u of [-l/2+.09,-.085,.085,l/2-.09])for(const v of [-.12,.12])wood.tube([.58,.43,.28],m(u,0,v),m(u,.85,v),.048,mobile?8:14)
    const kraft=[.66,.48,.32],W=.31,D=.13,h0=.882,h1=1.267,quad=(name,f)=>{const uv=uvPart(name);small.face(kraft,f.map(k=>m(...k)),[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>uv(x,y)))}
    quad('back',[[-W,h0+.05,-D],[W,h0+.05,-D],[W,h1,-D],[-W,h1,-D]]);quad('rengoL',[[-W-.24,h0,D+.13],[-W,h0,D],[-W,h1,D],[-W-.24,h1,D+.13]]);quad('rengoR',[[W,h0,D],[W+.24,h0,D+.13],[W+.24,h1,D+.13],[W,h1,D]]);quad('lid',[[-W,h1+.02,D],[W,h1+.02,D],[W,h1+.155,D+.035],[-W,h1+.155,D+.035]])
    for(const f of [[[-W,h0,-D],[-W,h0,D],[-W,h1,D],[-W,h1,-D]],[[W,h0,-D],[W,h0,D],[W,h1,D],[W,h1,-D]],[[-W,h0+.05,-D],[W,h0+.05,-D],[W,h0+.05,D],[-W,h0+.05,D]],[[-W,h0,D],[W,h0,D],[W,h0+.05,D],[-W,h0+.05,D]],[[-W,h1,-D],[W,h1,-D],[W,h1+.02,D],[-W,h1+.02,D]]])paint.face(kraft,f.map(k=>m(...k)))
    // 天井の小さな灯2つ
    for(const u of [-.155,.155]){const k=m(u,h1-.001,.03);paint.ring([1.5,1.47,1.40],k[0],k[1],k[2],0,.014,10)}
    // 紙管5本と、紙片。セロファンの管5本と、白く光る細片。
    for(const [u,v,r,h]of [[-.232,-.045,.0165,.285],[-.218,.02,.0165,.185],[-.163,-.05,.0155,.215],[-.140,.045,.0165,.150],[-.100,-.03,.0165,.250]])wood.tube([.70,.56,.38],m(u,h0+.05,v),m(u,h0+.05+h,v),r,12,r,true)
    for(const [u,v,r,h]of [[.030,-.01,.0155,.265],[.090,.04,.0165,.195],[.112,-.045,.0155,.285],[.165,.03,.0165,.160],[.172,-.05,.0145,.225]])paint.tube([.90,.91,.92],m(u,h0+.05,v),m(u,h0+.05+h,v),r,12,r,true)
    for(let i=0,g=mobile?26:60;i<g;i++){const e=i*2.39996,k=.112*Math.sqrt((i+.5)/g),u=-.165+k*cos(e),v=.62*k*sin(e),t=i*1.7,w=.0032,z=.016+.008*((i*.618)%1),y=h0+.0525+.004*((i*.38)%1),A=[cos(t)*z,sin(t)*z*.8],N1=[-sin(t)*w,cos(t)*w];paint.face([.60+.10*((i*.7)%1),.46+.08*((i*.7)%1),.31],[m(u-A[0]-N1[0],y,v-A[1]-N1[1]),m(u+A[0]-N1[0],y+.004,v+A[1]-N1[1]),m(u+A[0]+N1[0],y+.004,v+A[1]+N1[1]),m(u-A[0]+N1[0],y,v-A[1]+N1[1])],null,[0,1,0])}
    {const k=m(.105,h0+.050,.0);paint.ball([1.25,1.26,1.28],k[0],k[1],k[2],.088,mobile?12:20,4,.020)}
    for(let i=0,g=mobile?16:36;i<g;i++){const e=i*2.39996,k=.075+.040*((i*.618)%1),z=.02,u=.105+k*cos(e),v=min(.12,.72*k*sin(e));paint.tube([1.12,1.13,1.15],m(u,h0+.054,v),m(u+z*cos(e+1.2),h0+.056+.018*((i*.38)%1),v+z*sin(e+1.2)),.0011,3)}
  }
}
