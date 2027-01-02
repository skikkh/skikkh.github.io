// 北の門の前の黒いトイレ棟 L77。協会の360度実写 310-4（北の面）、280-1・280-2（西の面）、308-2（東の面）、309-0 から、
// 棟の角でカメラを解いて測った。u は西から東、v は南から北の向き。東の面だけ斜めで、西の上の壁は0.8m張り出す。
import * as T from './lib/three.module.min.js'
import {metalMaterial,metalSheet,finish as F} from './ext-w-metal.js'
import {toiletSigns} from './ext-w-signs.js'

const angle=33.7*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
// 棟の場所。308・309・310番の角の向きと、会期中の空中写真の4つの角から、前の位置より南へ48cm。
const OX=-751,OZ=-501.52
const pos=(u,v)=>[OX+u*c-v*s,OZ+u*s+v*c]
const local=(x,z)=>[(x-OX)*c+(z-OZ)*s,(z-OZ)*c-(x-OX)*s]
const H=4.89,STEP=3.285,HEAD=2.56,WL=-6.08,WU=-6.89,N=4.41,S=-4.89,A=[5.63,N],Q=[8.18,S]
const span=Math.hypot(Q[0]-A[0],Q[1]-A[1]),slant=[(Q[0]-A[0])/span,(Q[1]-A[1])/span]
// 斜めの東の壁の、v での u の位置。
const east=v=>A[0]+(N-v)*slant[0]/-slant[1]
const face=(p,d)=>(o,t)=>pos(p[0]+d[0]*t+d[1]*o,p[1]+d[1]*t-d[0]*o)
// 壁ごとの座標。o は壁からの奥行き（外が負）、t は外から見て左から右。
const faces={west:face([WL,0],[0,1]),north:face([0,N],[1,0]),east:face(A,slant),south:face([0,S],[-1,0])}
const gateW=[1.96,3.68],gateE=[.71,2.37],IN=[1.96,3.72]

const skin=[.191,.192,.198],pale=[.215,.216,.22],trim=[.215,.215,.222],dark=[.028,.028,.031],pipe=[.25,.268,.295],steel=[.40,.405,.41]
const stone=[.60,.61,.63],lampBody=[.72,.71,.68],guide=[.74,.45,.20],under=.2
const wall=[.60,.595,.585],post=[.76,.75,.74],ceil=[.66,.655,.645],floor=[.37,.37,.37]

function shell(k){
  const {quad,box}=k
  const run=(p,q,lo,hi,code=F.rib)=>quad(skin,code,[p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],hi,q[1]],[p[0],hi,p[1]])
  const E=t=>[A[0]+slant[0]*t,A[1]+slant[1]*t]
  // 上の壁と、西の張り出し。
  run([WU,S],[WU,N],STEP,H);run([WU,N],A,STEP,H);run([WL,N],A,0,STEP);run(Q,[WU,S],STEP,H);run(Q,[WL,S],0,STEP)
  quad(dark,F.paint+under,[WL,STEP,S],[WL,STEP,N],[WU,STEP,N],[WU,STEP,S])
  box(trim,F.paint,WU-.012,WU+.03,STEP-.045,STEP+.012,S,N)
  for(const [a,b]of [[S,gateW[0]],[gateW[1],N]])run([WL,a],[WL,b],0,STEP,F.rib+under)
  run([WL,gateW[0]],[WL,gateW[1]],HEAD,STEP,F.rib+under)
  run(A,E(gateE[0]),0,H);run(E(gateE[1]),Q,0,H);run(E(gateE[0]),E(gateE[1]),HEAD,H)
  // 屋根。南北に山が通る折板で、北の縁の高さから南へ下がり、南の縁に深さ約.8mの立ち上がりが残る
  // （空中写真と、ドローン空撮 ntJaWlwyQ14 の154秒）。
  const deck=[.150,.163,.177],rib=[.185,.20,.216],HI=H-.09,LO=H-.82
  const yR=v=>HI+(LO-HI)*(N-v)/(N-S),n0=N-.08,s0=S+.08,w0=WU+.08,ax=A[0]-.1,qx=Q[0]-.1
  quad(deck,F.paint,[w0,yR(s0),s0],[w0,yR(n0),n0],[ax,yR(n0),n0],[qx,yR(s0),s0])
  const p=(u,h,v)=>[u,yR(v)+h,v]
  for(let u=w0+.3;u<qx-.2;u+=.5){
    const far=Math.min(n0,u<ax-.15?n0:N-(u+.15-A[0])/(Q[0]-A[0])*(N-S))
    if(far<s0+.5)continue
    quad(rib,F.paint,p(u-.08,.08,s0),p(u-.08,.08,far),p(u+.08,.08,far),p(u+.08,.08,s0))
    quad(rib,F.paint,p(u-.14,0,s0),p(u-.14,0,far),p(u-.08,.08,far),p(u-.08,.08,s0))
    quad(rib,F.paint,p(u+.14,0,far),p(u+.14,0,s0),p(u+.08,.08,s0),p(u+.08,.08,far))
  }
  // 立ち上がりの内側（南、西、東の斜めの縁）。
  quad(skin,F.paint,[w0,LO,s0],[qx,LO,s0],[qx,H,s0],[w0,H,s0])
  quad(skin,F.paint,[w0,yR(s0),s0],[w0,H,s0],[w0,H,n0],[w0,yR(n0),n0]);quad(skin,F.paint,[qx,yR(s0),s0],[ax,yR(n0),n0],[ax,H,n0],[qx,H,s0])
}
// 1つの壁に付く物と、角・上端・足元の見切り。
function edging(k,a,b,{lo=0,base=true,cuts=[],o=0}={}){
  const {box}=k
  box(pale,F.paint,o-.03,o+.10,H-.05,H+.04,a-.03,b+.03)
  for(const [t,w]of [[a,1],[b,-1]])box(trim,F.paint,o-.012,o+.001,lo,H-.05,Math.min(t-w*.012,t+w*.045),Math.max(t-w*.012,t+w*.045))
  if(!base)return
  let p=a;for(const [l,r]of [...cuts,[b,b]]){if(l>p){box(dark,F.paint,-.022,.004,.055,.115,p,l);box(stone,F.stone,-.035,.01,-.03,.055,p,l)}p=r}
}
function lamp(k,t,o,y){
  const {box,quad}=k,h=Math.SQRT1_2
  const prism=(col,code,l,w,lo,hi)=>{
    const p=[[l,w],[-l,w],[-l,-w],[l,-w]].map(([a,b])=>[o+(a-b)*h,t+(a+b)*h])
    for(let i=0;i<4;i++){const m=p[i],n=p[(i+1)%4];quad(col,code,[m[0],lo,m[1]],[n[0],lo,n[1]],[n[0],hi,n[1]],[m[0],hi,m[1]])}
    quad(col,code,...p.map(q=>[q[0],lo,q[1]]))
  }
  prism(lampBody,F.paint+under,.15,.085,y-.10,y);prism([.90,.88,.82],F.lamp,.13,.07,y-.104,y-.10)
  box([.76,.75,.71],F.paint+under,o-.06,o+.05,y-.075,y,t+.24,t+.42)
}
// 出入口: 庇、幕板、縁、外の点字。
function gate(k,[a,b],{roof,band,light,depth}){
  const {quad,box}=k,[l,r]=roof,y=2.80,m=2.70
  quad(pale,F.paint,[-depth,y,l],[-depth,y,r],[0,y+.05,r],[0,y+.05,l])
  quad(dark,F.paint+under,[0,y+.02,l],[0,y+.02,r],[-depth,y-.018,r],[-depth,y-.018,l])
  box([.27,.275,.30],F.paint,-depth-.004,-depth+.01,y-.018,y+.003,l-.004,r+.004)
  for(const t of [l-.01,r+.002])box(pale,F.paint,-.17,.02,m-.02,y+.075,t,t+.008)
  for(const [p,q,lo,hi]of band)box(pale,F.paint+under,-.045,.01,lo,hi,p,q)
  for(const [p,q]of [[a-.13,a],[b,b+.20]])box(dark,F.paint+under,-.035,.30,0,HEAD+.09,p,q)
  box(dark,F.paint+under,-.035,.30,HEAD,HEAD+.09,a,b)
  box(stone,F.stone+under,-.06,.30,-.02,.012,a,b)
  lamp(k,light,-depth*.62,y-.012)
}
function spot(k,t,y,to){
  const {box,tube}=k
  tube(dark,F.paint+under,[-.17,y-.05,t],.052,.10,'y',12);tube(steel,F.metal+under,[-.17,y-.056,t],.014,.007,'y',8)
  box(dark,F.paint+under,-.18,-.155,y+.02,y+.045,Math.min(t,to),Math.max(t,to));box(dark,F.paint+under,-.18,0,y+.02,y+.045,to-.012,to+.012)
}
function drain(k,t){
  const {tube,box}=k
  tube(pipe,F.paint+under,[-.12,0,t],.052,STEP-.25,'y',14,false)
  // 上の端は、張り出しの奥へ斜めに曲がる。
  for(let i=0;i<4;i++)tube(pipe,F.paint+under,[-.12-.045*i,STEP-.27+i*.068,t],.052,.085,'y',14)
  for(const y of [.45,1.75,3.03]){tube(steel,F.metal,[-.12,y,t],.055,.024,'y',14);box(steel,F.metal,-.12,0,y+.004,y+.022,t+.04,t+.07)}
}
// 北と南の壁の間の通り抜け。南側の奥に、仕切りの並ぶ前室がある。
function passage(k){
  const {quad,box}=k,R=F.room,[a,b]=IN,x=WL+.30,e=v=>east(v)-.30
  const side=(v,p,q,lo,hi,col,near)=>{const m=[[p,lo],[q,lo],[q,hi],[p,hi]].map(([u,y])=>[u,y,v]);quad(col,R,...(near?m.reverse():m))}
  side(b,x,e(b),0,HEAD,wall,true)
  box(post,R,x,x+.42,0,HEAD,b-.03,b);box(post,R,e(b)-.55,e(b),0,HEAD,b-.03,b)
  side(a,x,-2.81,0,HEAD,wall);side(a,1.82,e(a),0,HEAD,wall);side(a,-2.81,1.82,2.45,HEAD,wall)
  quad([ceil,ceil,ceil,ceil],R,[x,HEAD,b],[e(b),HEAD,b],[e(a),HEAD,a],[x,HEAD,a])
  quad([floor,floor,floor,floor],R,[x,.012,a],[e(a),.012,a],[e(b),.012,b],[x,.012,b])
  const D=a-.60,deep=[.13,.125,.118]
  side(D,-2.81,1.82,0,2.45,deep)
  quad(deep,R,[-2.81,2.45,a],[1.82,2.45,a],[1.82,2.45,D],[-2.81,2.45,D]);quad(floor,R,[-2.81,.012,D],[1.82,.012,D],[1.82,.012,a],[-2.81,.012,a])
  for(const u of [-2.81,-1.39,-.66,.45,1.73])box(post,R,u,u+.09,0,2.45,D,a)
  box([.075,.068,.068],R,.54,1.73,0,2.45,a-.06,a-.02)
  // 幅木、天井灯と点検口、床の点字の帯。
  for(const [p,q,v]of [[x,e(b),b-.012],[x,-2.81,a],[1.82,e(a),a]])box([.24,.235,.225],R,p,q,.012,.075,v,v+.012)
  const m=(a+b)/2
  for(const u of [-4.4,-.5,3.8])box([.92,.90,.84],F.lamp,u-.10,u+.10,HEAD-.025,HEAD,m-.10,m+.10)
  box([.30,.295,.28],R,-5.35,-4.95,HEAD-.004,HEAD,m-.25,m+.25);box([.64,.625,.59],R,-5.335,-4.965,HEAD-.006,HEAD,m-.235,m+.235)
  box(guide,R,x-.25,e(m)+.2,.012,.019,2.58,2.88)
}
// 東の壁の大きな男女の絵。板は角の丸い暗い灰色で、図は白。
// 図は板から16mm離す（4mmだと、20m先で奥行きが重なり、男性の絵の胴が欠けて見えた）。
function emblem(k){
  const [l,r,lo,hi]=[7.86,9.36,2.72,4.29],w=r-l,h=hi-lo
  const poly=(col,pts,o)=>{
    const v=pts.map(([x,y])=>new T.Vector2(l+x*w,hi-y*h))
    if(!T.ShapeUtils.isClockWise(v))v.reverse()
    for(const [i,j,n]of T.ShapeUtils.triangulateShape(v,[])){
      const q=[i,j,n].map(e=>[o,v[e].y,v[e].x]),f=(q[1][2]-q[0][2])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][2]-q[0][2])
      const t=f>0?q:[q[0],q[2],q[1]];k.quad(col,F.paint,t[0],t[1],t[2],t[2])
    }
  }
  const round=(x0,y0,x1,y1,rx,ry,n=6)=>{
    const out=[];for(const [x,y,b]of [[x1-rx,y0+ry,-90],[x1-rx,y1-ry,0],[x0+rx,y1-ry,90],[x0+rx,y0+ry,180]])for(let i=0;i<=n;i++){const e=(b+90*i/n)*Math.PI/180;out.push([x+Math.cos(e)*rx,y+Math.sin(e)*ry])}
    return out
  }
  poly([.095,.098,.102],round(0,0,1,1,.075,.072),-.018)
  for(const [x,y]of [[0,0]])k.box(dark,F.paint,-.003,.001,lo+.09,hi-.09,l+.002,r-.002)
  const white=[.83,.83,.84],disc=(x,y,q)=>poly(white,round(x-q,y-q*w/h,x+q,y+q*w/h,q,q*w/h,7),-.034)
  disc(.294,.175,.066);disc(.664,.174,.066)
  poly(white,[[.186,.253],[.402,.253],[.440,.268],[.460,.30],[.464,.345],[.464,.549],[.405,.549],[.403,.881],[.314,.881],[.296,.56],[.278,.881],[.189,.881],[.187,.556],[.134,.556],[.131,.345],[.136,.30],[.156,.268]],-.034)
  poly(white,[[.575,.245],[.752,.245],[.787,.262],[.803,.30],[.845,.500],[.792,.510],[.752,.385],[.750,.43],[.806,.626],[.724,.632],[.712,.883],[.627,.883],[.612,.632],[.522,.626],[.578,.43],[.576,.385],[.537,.518],[.484,.508],[.526,.30],[.542,.262]],-.034)
}
function build(scene,light){
  const g=new T.Group(),near=new T.Group();g.name='トイレ L77'
  const mat=metalMaterial(light,{pitch:.17,depth:.007,mouth:.045,floor:.028,eave:[STEP,.9]}),opt={pitch:.17}
  const body=metalSheet(pos,opt);shell(body)
  const k={};for(const n of Object.keys(faces))k[n]=metalSheet(faces[n],opt)
  edging(k.north,WL,A[0]);edging(k.south,-Q[0],-WL);edging(k.east,0,span,{cuts:[gateE]})
  edging(k.west,S,N,{o:WU-WL,lo:STEP,base:false})
  for(const t of [S,N])k.west.box(trim,F.paint+under,-.012,.001,0,STEP,Math.min(t,t-Math.sign(t)*.045),Math.max(t,t-Math.sign(t)*.045))
  let p=S;for(const [l,r]of [gateW,[N,N]]){k.west.box(dark,F.paint,-.022,.004,.055,.115,p,l);k.west.box(stone,F.stone,-.035,.01,-.03,.055,p,l);p=r}
  gate(k.west,gateW,{roof:[1.88,3.97],band:[[1.62,4.02,2.655,2.775]],light:3.25,depth:.92})
  gate(k.east,gateE,{roof:[-.02,2.54],band:[[.02,2.54,2.655,2.775]],light:1.02,depth:.92})
  for(const t of [-4.365,1.56])drain(k.west,t)
  k.west.hood([.10,.107,.118],F.paint+under,[-.002,2.69,-2.55],.115);k.west.box(dark,F.paint+under,-.07,0,2.16,2.27,-3.74,-3.64)
  spot(k.west,1.07,2.35,1.27);spot(k.east,3.08,2.29,3.34)
  k.north.hood([.10,.107,.118],F.paint,[-.002,2.72,-4.88],.12);k.south.hood([.10,.107,.118],F.paint,[-.002,2.62,-7.45],.15)
  k.east.box(dark,F.paint,-.07,0,.13,.24,8.45,8.54)
  emblem(k.east)
  const room=metalSheet(pos,opt);passage(room)
  for(const n of Object.keys(k))near.add(k[n].mesh(mat,'L77 '+n+'の金物'))
  near.add(room.mesh(mat,'L77 通り抜け'),toiletSigns(light,faces.north,0,'L77'))
  g.add(body.mesh(mat,'L77 外壁'),near)
  // 庇の下と通り抜けの灯り。
  const glow=(f,o,t,y)=>{const [x,z]=f(o-.1,t),[x2,z2]=f(o+.1,t);light.rig.line([x,y,z],[x2,y,z2],[6.0,5.3,4.3],5.8,.4,.85,[0,-1,0])}
  glow(faces.west,-.57,3.25,2.66);glow(faces.east,-.57,1.02,2.66)
  scene.add(g)
  const [cx,cz]=pos(0,0)
  const gap=(u,v)=>v>IN[0]+.2&&v<IN[1]-.2&&u>WL-.5&&u<east(v)+.5
  const over=(u,v,m)=>v>S-m&&v<N+m&&u>WL-m&&u<east(v)+m
  const test=f=>(x,z)=>{const [u,v]=local(x,z);return Math.abs(u)<12&&Math.abs(v)<8&&f(u,v)}
  return {group:g,block:test((u,v)=>over(u,v,.24)&&!gap(u,v)),passage:test((u,v)=>gap(u,v)||over(u,v,1)&&!over(u,v,.24)),
    update(p){near.visible=Math.hypot(p.x-cx,p.z-cz)<130}}
}
// 元の測量の面のうち、この棟の範囲だけを外す。
const replaces=(x,y,z)=>{const [u,v]=local(x,z+.48);return u>-7.41&&u<8.47&&v>-4.95&&v<5.69}
export const northToilet={groups:[27],build,replaces}
