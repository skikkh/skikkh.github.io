// 楕円II「アイルランドと日本　創造性でつながる」。黒い台、解説台、黒い壁の両端は、入口からの写真(2025年8月6日)の透視から割り出した。
import * as T from './lib/three.module.min.js'
import {FLOOR,two,arcs,random,kind} from './hall-p01-kit.js'
import {path} from './hall-p01-habitat.js'

// u は中央の黒い壁に沿う奥行、v は東側への張り出し。
const O=[257.50,-129.55],du=[-.1400,-.9902],dv=[.9902,-.1400],yaw=Math.atan2(-du[1],du[0])
const at=(u,y,v)=>[O[0]+du[0]*u+dv[0]*v,y,O[1]+du[1]*u+dv[1]*v]
const TOP=FLOOR+.57
const bench={
 basket:{u:-.54,v:.05,w:1.02,d:1.02},egg:{u:1.43,v:.52,w:1.88,d:.92},ring:{u:3.98,v:.55,w:1.42,d:1.32},
 books:{u:3.55,v:-1.95,w:1.42,d:1.05},curam:{u:5.75,v:-.70,w:1.50,d:1.05}
}
const slab={u:1.643,v:-.105,w:2.915,d:.29}
// 籠の解説は台の西で南を向き、黒い壁の裏の一枚は背を入口側へ向ける。
const lecterns=[
 {id:'hogan',u:-1.18,v:-.64,n:[-.98,.18]},{id:'lambe',u:.64,v:1.13,n:[-.35,.94]},
 {id:'walsh',u:3.08,v:1.30,n:[-.62,.78]},{id:'kumagai',u:2.72,v:-2.02,n:[-.90,-.42]},{id:'curam',u:4.86,v:-.62,n:[-.18,.98]},
 {id:'tweed',u:2.62,v:-1.02,n:[.10,-.99]},{id:'screen',u:.66,v:-1.27,n:[.54,-.84]}
]
// ハープは灰色の角に寄せた扇形の台に載る。x,z は壁の角。
const harpAt={x:250.45,z:-133.55,r:1.86}
// 裏方との間仕切り。角から東へ延び、北へ折れる。
export const backstage={x:253.2,z:-133.55}
const world=b=>{const p=at(b.u,0,b.v);return {x:p[0],z:p[2],w:b.w,d:b.d,yaw}}
export const craftBlocks=[
 // 陶器とマグナス・リンの台の間。解説台が前に立ち、人が入る余地はない。
 world({u:2.82,v:.52,w:.92,d:1.0}),
 ...Object.values(bench).map(world),world(slab),
 ...lecterns.map(l=>{const p=at(l.u,0,l.v);return {x:p[0],z:p[2],r:[.10,.10],margin:.17}}),
 {x:harpAt.x,z:harpAt.z,r:[harpAt.r,harpAt.r],margin:.12}
]
const lamp=(p,t,k,inner=9,outer=20,hidden)=>({p,t,c:[k,k*.965,k*.87],inner,outer,hidden})
const basketLamp=at(-1.55,3.02,-.62),ringLamp=at(4.75,3.02,1.75),harpLamp=[254.42,3.02,-131.75],eggLamp=at(2.25,3.02,1.95)
export const craftLamps=[
 lamp(basketLamp,at(-.46,TOP+.20,-.02),8.5,6,18),lamp(at(.35,3.02,1.75),at(1.03,TOP,.42),8.6,8,19),lamp(eggLamp,at(1.85,TOP,.34),5.6,8,18),
 lamp(ringLamp,at(3.95,TOP+.12,.52),14,9,19),lamp(at(3.75,3.02,-3.35),at(3.55,TOP,-1.95),13,10,20),lamp(at(5.45,3.02,.75),at(5.75,TOP,-.70),12,9,20),
 lamp(at(2.05,3.02,-1.95),at(2.22,1.95,-.26),4.6,5,22),lamp(harpLamp,[251.66,.80,-132.60],14,5,25),
 lamp([252.6,3.02,-129.9],[250.5,1.4,-131.3],1.3,8,40),lamp([259.7,3.02,-131.3],[259.9,.1,-131.0],2.0,16,40,true),
 // 両側の開口の床へ、隣室の明るさがつながる弱い光
 lamp([260.35,3.02,-127.35],[260.35,.1,-127.35],2.8,10,50,true),lamp([254.95,3.02,-129.3],[254.95,.1,-129.0],3.0,10,50,true)
]

export function craft(k,print,{tracks,mobile,top}){
 const rnd=random(8106),black=[.027,.028,.031],edge=[.022,.022,.025]
 const box=(b,y0,y1,c,code=0)=>{const p=at(b.u,(y0+y1)/2,b.v);k.box(p,[b.w,y1-y0,b.d],c,code,yaw)}
 for(const b of Object.values(bench)){box(b,FLOOR+.04,TOP,black);const i={...b,w:b.w-.10,d:b.d-.10};box(i,FLOOR,FLOOR+.045,[.008,.008,.009])}
 box(slab,FLOOR,FLOOR+2.92,[.030,.030,.033])
 for(const e of [-.02,.02])box({u:slab.u,v:slab.v+slab.d/2*Math.sign(e)+e*.1,w:slab.w,d:.003},FLOOR+2.915,FLOOR+2.92,edge)
 const clip=b=>{const s=[];for(const [n,c,h] of [[du,b.u,b.w/2],[dv,b.v,b.d/2]])for(const q of [-1,1]){const m=n[0]*O[0]+n[1]*O[1]+c;s.push([q*n[0],0,q*n[1],q*m+h-.004])}return s}
 const cast=(from,lampAt,b)=>k.shadow(from,k.mark(),lampAt,[0,TOP+.0025,0,0,1,0],clip(b),[.0075,.0075,.0085])
 // 解説台。細い黒い柱に、手前へ傾いた明るい板。
 for(const l of lecterns){
  const n=[du[0]*l.n[0]+dv[0]*l.n[1],du[1]*l.n[0]+dv[1]*l.n[1]],h=Math.hypot(...n),d=[n[0]/h,n[1]/h],p=at(l.u,0,l.v),turn=Math.atan2(d[0],d[1])
  k.box([p[0],FLOOR+.50,p[2]],[.12,1.0,.085],[.016,.016,.018],0,turn);k.box([p[0],FLOOR+.010,p[2]],[.30,.02,.30],[.014,.014,.016],0,turn)
  const tilt=.72,face=[d[0]*Math.cos(tilt),Math.sin(tilt),d[1]*Math.cos(tilt)],c=[p[0]+d[0]*.02,FLOOR+1.12,p[2]+d[1]*.02]
  k.box(c,[.445,.445,.022],[.015,.015,.017],0,turn,-tilt)
  print.panel(l.id,{x:c[0]+face[0]*.0125,y:c[1]+face[1]*.0125,z:c[2]+face[2]*.0125},face,.42,.42,.80)
 }
 basket(k,rnd,mobile,cast);eggs(k,cast,rnd,mobile);rinn(k,cast,rnd);books(k,cast,print);tiles(k,cast,print)
 seaweed(k,1);seaweed(k,-1);shirt(k,rnd,mobile);harp(k);harpLabel(print)
 // 下絵三枚の額
 {const p=at(2.60,1.94,slab.v+slab.d/2+.022),n=[dv[0],0,dv[1]];k.box(at(2.60,1.94,slab.v+slab.d/2+.010),[.80,1.24,.020],[.05,.05,.05],0,yaw);print.panel('sketches',{x:p[0],y:p[1],z:p[2]},n,.77,1.20,.60)}
 // カートゥーン・サルーンの解説だけは台ではなく、下絵の左の壁に貼られている。
 {const p=at(1.90,1.38,slab.v+slab.d/2+.010);print.panel('saloon',{x:p[0],y:p[1],z:p[2]},[dv[0],0,dv[1]],.335,.335,.72)}
 const eye=l=>[l[0],l[2]]
 tracks(k,[[eye(at(-1.7,0,1.55)),eye(at(6.9,0,1.55))],[eye(at(.4,0,-1.95)),eye(at(3.4,0,-1.95))],[eye(at(3.0,0,-3.35)),eye(at(5.4,0,-3.35))],[[254.42,-129.6],[254.42,-132.2]]],craftLamps,top)
 for(const [u,v] of [[.8,2.6],[4.6,-3.0]]){const p=at(u,top-.018,v);k.box(p,[.98,.03,.62],[.026,.027,.029],0,yaw);for(let i=0;i<8;i++)k.box(at(u,top-.036,v-.22+i*.063),[.86,.01,.015],[.09,.095,.10],kind.metal,yaw)}
 path(k,[[260.75,-126.95],[259.70,-128.55],[259.75,-131.2],[259.55,-133.9],[259.05,-136.6],[256.9,-137.0],[254.75,-136.5],[253.86,-134.4],[254.10,-131.6],[254.90,-129.3],[255.10,-127.4]],[[259.76,-130.6],[259.3,-135.6]])
 // ハープの前で立ち止まる輪。写真の床の線はここから東へ延びる。
 path(k,[[252.79,-131.10],[253.5,-131.13],[254.18,-131.2]],[[252.60,-131.10]])
 k.disc([258.95,FLOOR+.005,-134.35],[0,1,0],.19,[.52,.38,.035],0,30)
 // II から通路へ出る開口の上の誘導灯
 print.sign([255.05,2.92,-128.72],[0,0,-1],.38)
}

function basket(k,rnd,mobile,cast){
 // ジョー・ホーガンの籠。南西から北東へ長く、流木を組んだ縁の両端が角のように立つ。
 const c=at(-.46,TOP,-.02),stakes=26,rows=mobile?26:40,n=stakes*3,H=.355
 const e1=[(du[0]+dv[0])/Math.SQRT2,(du[1]+dv[1])/Math.SQRT2],e2=[-e1[1],e1[0]]
 const spot=(a,h,b)=>[c[0]+e1[0]*a+e2[0]*b,TOP+h,c[2]+e1[1]*a+e2[1]*b]
 const belly=y=>.70+1.21*y-1.15*y*y
 const oval=(t,y,o=0)=>{const f=belly(y),lump=1+.018*Math.sin(3*t+y*5);return spot((.283*f*lump+o)*Math.cos(t),.010+y*H+.012*Math.cos(2*t)*y,(.243*f*lump+o)*Math.sin(t))}
 // 段ごとに柳の色が替わり、中ほどに明るい帯がある。
 const tone=y=>{const q=.72+.55*rnd(),b=rnd(),band=Math.abs(y-.55)<.07||Math.abs(y-.90)<.05,w=band&&b<.7?[.40,.26,.115]:b<.26?[.125,.048,.024]:b<.62?[.235,.105,.042]:[.30,.155,.060];return w.map(v=>v*q)}
 // 奇数段は影を落とさない側に置き、影の三角形を半分にする。
 let from=0
 for(let m=0;m<rows;m++){
  const i=m<rows>>1?2*m+1:2*(m-(rows>>1));if(i>=rows)continue;if(m===rows>>1)from=k.mark()
  const y=(i+.5)/rows,color=tone(y),ring=Array.from({length:n},(_,j)=>oval(j*2*Math.PI/n+.012*i,y,.0072*Math.cos(j*Math.PI/1.5+i*Math.PI)))
  k.tube(ring,[.0058,.0058],color,kind.glaze,4,true,false)
 }
 for(let j=0;j<stakes;j++){const t=j*2*Math.PI/stakes;k.tube(Array.from({length:8},(_,i)=>oval(t,i/7,0)),[.0062,.0062],tone(.2),kind.glaze,5)}
 k.lathe([c[0],TOP+.014,c[2]],[[.17,0],[0,.002]],[.045,.022,.012],kind.cork,24)
 const wood=base=>(s,q)=>{const v=.80+.20*Math.sin(s*31+q)+.14*Math.sin(q*3-s*9);return base.map(e=>e*v)},bark=wood([.36,.205,.125]),bone=wood([.43,.335,.235])
 const limb=(l,r,color,sides=10)=>k.tube(new T.CatmullRomCurve3(l.map(p=>new T.Vector3(...p)),false,'centripetal').getPoints(l.length*5).map(p=>p.toArray()),(s,q)=>{const w=r(s)*(1+.07*Math.sin(s*17+q*2));return [w,w*.92]},color,kind.glaze,sides)
 // 長い縁二本。まっすぐに近く、中ほどがわずかに外へ張る。
 for(const e of [-1,1])limb([spot(-.185,H+.012,e*.108),spot(-.09,H+.016,e*.170),spot(.02,H+.006,e*.186),spot(.12,H+.012,e*.166),spot(.205,H+.022,e*.110)],s=>.0185+.007*Math.sin(s*3.1+.5),bark)
 // 両端の短い材。北東側が高く巻き、南西側は低い角になる。
 limb([spot(-.170,H-.012,-.140),spot(-.216,H+.020,-.062),spot(-.226,H+.034,.022),spot(-.218,H+.066,.092),spot(-.196,H+.104,.128)],s=>.024*(1-.55*s*s),bone)
 limb([spot(-.205,H+.020,-.080),spot(-.240,H+.052,-.118),spot(-.236,H+.082,-.146)],s=>.016*(1-.5*s),bone,8)
 limb([spot(.176,H-.052,-.150),spot(.224,H+.006,-.092),spot(.238,H+.038,-.012),spot(.252,H+.084,.050),spot(.244,H+.138,.082),spot(.214,H+.160,.078)],s=>.027*(1-.52*s*s),bone)
 limb([spot(.236,H+.030,-.020),spot(.276,H+.070,-.052),spot(.268,H+.112,-.090),spot(.226,H+.108,-.104),spot(.204,H+.070,-.086)],s=>.0165*(1-.30*s),bone,8)
 // 縁の材を締める細い縄。材に沿う短い輪にする。
 for(const [a,b,e] of [[-.150,-.130,-.62],[-.150,.130,.62],[.165,-.137,.62],[.165,.137,-.62],[.02,-.186,0]])for(const g of [-.0065,0,.0065]){const m=[a+g,b+g*e],l=Math.hypot(1,e),t=[1/l,e/l];k.tube(Array.from({length:14},(_,i)=>{const q=i*2*Math.PI/14;return spot(m[0]-t[1]*.0265*Math.cos(q),H+.013+.0265*Math.sin(q),m[1]+t[0]*.0265*Math.cos(q))}),[.0034,.0034],[.20,.155,.075],kind.cork,5,true,false)}
 cast(from,basketLamp,bench.basket)
}
function eggs(k,cast,rnd,mobile){
 let from=k.mark()
 const e=at(1.03,TOP,.42),c=Math.cos(yaw+.35),s=Math.sin(yaw+.35)
 const stone=(p,[a,b,d],color,bend=0,cos=c,sin=s)=>{
  const rows=26,cols=44,ids=[]
  for(let i=0;i<=rows;i++)ids.push(Array.from({length:cols},(_,j)=>{
   const f=Math.PI*i/rows,t=2*Math.PI*j/cols,n=[Math.cos(f),Math.sin(f)*Math.cos(t),Math.sin(f)*Math.sin(t)],u=a*n[0],w=d*n[2]+bend*(u/a)**2,m=[n[0]/a-2*bend*u/a/a*n[2]/d,n[1]/b,n[2]/d],l=Math.hypot(...m)
   return k.vertex([p[0]+cos*u+sin*w,p[1]+b*n[1],p[2]-sin*u+cos*w],[(cos*m[0]+sin*m[2])/l,m[1]/l,(-sin*m[0]+cos*m[2])/l],color(n),kind.glaze,0)
  }))
  for(let i=1;i<=rows;i++)for(let j=0;j<cols;j++){const l=(j+1)%cols;k.J.push(ids[i-1][j],ids[i][j],ids[i][l],ids[i-1][j],ids[i][l],ids[i-1][l])}
 }
 const ea=.215,eb=.118,ed=.140,p=[e[0],TOP+eb,e[2]]
 stone(p,[ea,eb,ed],()=>[.62,.555,.430])
 cast(from,at(.35,3.02,1.75),bench.egg)
 // 細かな点の列で細胞のように区切られた線。面からわずかに浮かせる。
 const seeds=Array.from({length:34},()=>{const z=.12+.88*rnd(),t=rnd()*6.283,r=Math.sqrt(1-z*z);return [r*Math.cos(t),z,r*Math.sin(t)]})
 for(let i=0;i<(mobile?15000:30000);i++){
  const z=.04+.95*rnd(),t=rnd()*6.283,r=Math.sqrt(1-z*z),n=[r*Math.cos(t),z,r*Math.sin(t)];let d0=9,d1=9;for(const q of seeds){const e=Math.hypot(q[0]-n[0],q[1]-n[1],q[2]-n[2]);if(e<d0){d1=d0;d0=e}else if(e<d1)d1=e}
  if(d1-d0>.0085)continue
  const u=ea*n[0]*1.002,w=ed*n[2]*1.002,q=[p[0]+c*u+s*w,p[1]+eb*n[1]*1.003,p[2]-s*u+c*w],m=[n[0]/ea,n[1]/eb,n[2]/ed],l=Math.hypot(...m),nn=[(c*m[0]+s*m[2])/l,m[1]/l,(-s*m[0]+c*m[2])/l]
  k.disc(q,nn,.00125,[.20,.165,.125],0,4)
 }
 // 金の筋が走る赤茶の豆形
 from=k.mark()
 const b=at(1.90,TOP+.040,.34),c2=Math.cos(yaw-.25),s2=Math.sin(yaw-.25)
 stone(b,[.088,.040,.050],n=>{const v=.85+.2*Math.sin(n[0]*21+n[2]*13);return [.245*v,.080*v,.030*v]},-.018,c2,s2)
 const place=(u,w)=>{const x=.088*u,h=Math.sqrt(Math.max(0,1-u*u-w*w)),z=.050*w-.018*u*u;return [b[0]+c2*x+s2*z,b[1]+.040*h+.0012,b[2]-s2*x+c2*z]}
 for(const l of [[[-.78,.18],[-.45,-.12],[-.10,-.05],[.22,.22],[.62,.10],[.86,-.10]],[[-.10,-.05],[.05,-.42],[.28,-.68]],[[-.45,-.12],[-.52,-.52]],[[.22,.22],[.10,.58],[-.12,.78]],[[.62,.10],[.58,.46]],[[.05,-.42],[-.14,-.72]]])k.tube(l.flatMap((q,i)=>i?[[(q[0]+l[i-1][0])/2,(q[1]+l[i-1][1])/2],q]:[q]).map(q=>place(...q)),[.0022,.0013],[.72,.43,.085],kind.metal,5)
 cast(from,eggLamp,bench.egg)
}
function rinn(k,cast,rnd){
 // マグナス・リンの白い模型。上で細く、右下へ向かって太くねじれる。
 const from=k.mark(),c=at(3.92,TOP+.055,.42),n=72,h=[du[0]*.94+dv[0]*.34,du[1]*.94+dv[1]*.34],v=[-h[1],h[0]]
 const ring=Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,x=.300*Math.sin(t)*(1+.05*Math.sin(t))+.03*Math.cos(t),y=.345-.345*Math.cos(t)*(1-.03*Math.cos(2*t)),z=.050*Math.sin(2*t+.6);return [c[0]+h[0]*x+v[0]*z,c[1]+y,c[2]+h[1]*x+v[1]*z]})
 k.tube(ring,(s,q)=>{const m=.5+.5*Math.cos(2*Math.PI*(s-.04)),r=.0095+.018*m;return [r,r*(1.25+.75*m)]},[.50,.486,.452],kind.glaze,14,true,false)
 const foot=at(3.92,TOP+.012,.42);k.box(foot,[.17,.024,.13],[.50,.32,.17],kind.oak,yaw);k.lathe([foot[0],TOP+.024,foot[2]],[[.055,0],[.052,.014],[.036,.034],[.022,.042]],[.74,.71,.64],kind.glaze,20)
 cast(from,ringLamp,bench.ring)
 // 素材の見本二組。積層した木から金箔、青銅から金箔。
 const gold=q=>{const v=.68+.6*q;return [.56*v,.325*v,.055*v]},sample=(u,v,w,d,color,code,y=TOP)=>k.box(at(u,y+.012,v),[w,.024,d],color,code,yaw)
 const m=k.mark()
 sample(3.66,1.00,.125,.105,gold(.55),kind.metal);sample(3.66,1.115,.125,.135,[.43,.255,.105],kind.oak);for(let i=0;i<8;i++)k.box(at(3.66-.055+i*.0157,TOP+.0246,1.115),[.0012,.0012,.134],[.20,.11,.045],0,yaw)
 for(const [i,e] of [[0,-.03],[1,.045]])k.tube(Array.from({length:7},(_,j)=>at(3.60+j*.020,TOP+.0255,1.075+e+.010*Math.sin(j*1.9+i))),[.0014,.0008],[.035,.022,.012],0,4)
 for(const [u,v,c] of [[4.02,.985,[.44,.235,.135]],[4.02,1.115,[.115,.125,.115]]])sample(u,v,.075,.125,c,kind.metal)
 // 右の一枚は、皺の寄った金箔が青銅へ覆いかぶさる。
 {const N=13,M=20,ids=[],wrinkle=(a,b)=>.006*Math.sin(a*9+b*5)+.004*Math.sin(a*21-b*13)+.0035*Math.sin(b*31+a*6),place=(a,b)=>at(4.068+.086*a+.004*Math.sin(b*17),TOP+.024+wrinkle(a*2,b*3),.925+.255*b)
  for(let i=0;i<=N;i++)ids.push(Array.from({length:M+1},(_,j)=>{const a=i/N,b=j/M,p=place(a,b),u=place(a+.03,b),v=place(a,b+.02),n=new T.Vector3(...u).sub(new T.Vector3(...p)).cross(new T.Vector3(...v).sub(new T.Vector3(...p))).normalize();if(n.y<0)n.negate();return k.vertex(p,n.toArray(),gold(.35+.65*rnd()),kind.metal,0)}))
  for(let i=1;i<=N;i++)for(let j=1;j<=M;j++)k.J.push(ids[i-1][j-1],ids[i][j-1],ids[i][j],ids[i-1][j-1],ids[i][j],ids[i-1][j]);k.box(at(4.112,TOP+.010,1.053),[.088,.020,.256],gold(.3),kind.metal,yaw)}
 cast(m,ringLamp,bench.ring)
}
function books(k,cast){
 const b=bench.books,from=k.mark(),tile=(u,v)=>k.box(at(b.u+u,TOP+.016,b.v+v),[.56,.032,.40],[.017,.017,.019],kind.matte,yaw)
 for(const u of [-.31,.31])for(const v of [-.225,.225])tile(u,v)
 const y=TOP+.032,book=(u,v,w,d,h,turn,cover,page)=>{const p=at(b.u+u,y,b.v+v),a=yaw+turn;k.box([p[0],y+h/2,p[2]],[w-.012,h-.008,d-.010],page,0,a);for(const e of [.0025,h-.0025])k.box([p[0],y+e,p[2]],[w,.005,d],cover,kind.glaze,a);const c=Math.cos(a),s=Math.sin(a);k.box([p[0]-c*w/2,y+h/2,p[2]+s*w/2],[.006,h,d],cover,kind.glaze,a);return (x,z,o=.0008)=>[p[0]+c*x+s*z,y+h+o,p[2]-s*x+c*z]}
 // 『Songs for Ghosts』。赤い表紙、白い蝶、青い花と着物の人物の位置だけを色面で残す。
 let q=book(-.30,.20,.215,.145,.036,1.42,[.52,.052,.030],[.62,.56,.44])
 const patch=(l,c,o)=>k.face(l.map(([x,z])=>q(x,z,o)),c)
 patch([[.045,-.060],[.095,-.060],[.095,.055],[.030,.055],[.020,.010]],[.62,.50,.37],.0010);patch([[.030,.0],[.085,-.02],[.095,.045],[.050,.050]],[.055,.045,.11],.0014);patch([[.012,.012],[.030,.004],[.036,.026],[.018,.032]],[.66,.50,.37],.0016)
 for(const [x,z,r,c] of [[-.080,-.050,.013,[.10,.24,.42]],[-.030,.050,.014,[.10,.24,.42]],[.060,-.055,.012,[.12,.26,.44]],[-.088,.030,.006,[.80,.74,.66]],[-.050,-.045,.006,[.80,.74,.66]],[.012,-.056,.006,[.80,.74,.66]],[-.010,.055,.005,[.80,.74,.66]]])for(let i=0;i<5;i++){const t=i*1.257;k.disc(q(x+r*.75*Math.cos(t),z+r*.75*Math.sin(t),.0013),[0,1,0],r*.55,c,0,8)}
 for(const [x,w] of [[-.052,.082],[-.030,.044],[-.008,.090]])for(let i=0;i<Math.round(w/.012);i++)patch([[x-.007,-w/2+i*.012],[x-.007,-w/2+i*.012+.008],[x+.007,-w/2+i*.012+.008],[x+.007,-w/2+i*.012]],[.86,.78,.66],.0015)
 // 時計回りに、赤い本、緑の本、見開きの古書、青い本の順。
 q=book(-.31,-.20,.180,.120,.024,1.70,[.055,.255,.115],[.50,.43,.30]);for(let i=0;i<34;i++){const x=-.075+.15*((i*7)%17)/16,z=-.045+.09*((i*5)%11)/10;k.disc(q(x,z,.0012),[0,1,0],.0045+.002*(i%3),[.52,.58,.33],0,7)}
 // 見開きの古書
 {const p=at(b.u+.31,y,b.v-.20),a=yaw+1.62,c=Math.cos(a),s=Math.sin(a),leaf=(x,z,h)=>[p[0]+c*x+s*z,y+h,p[2]-s*x+c*z]
  for(const e of [-1,1]){const line=[0,.02,.05,.09,.135].map((x,i)=>[x*e,[.014,.026,.027,.021,.013][i]]);k.ribbon(line.map(([x,h])=>leaf(x,-.105,h)),line.map(([x,h])=>leaf(x,.105,h)),[.60,.49,.325]);for(const z of [-.105,.105])k.ribbon(line.map(([x])=>leaf(x,z,0)),line.map(([x,h])=>leaf(x,z,h)),[.40,.31,.20])
   for(let i=0;i<19;i++){const z=-.082+i*.009,x0=.022,x1=.118-(i===18?.05:.004*((i*7)%4));for(const [m,o] of [[x0,x1]])k.face([leaf(e*m,z,.0275),leaf(e*o,z,.0172+.0035),leaf(e*o,z+.0022,.0172+.0035),leaf(e*m,z+.0022,.0275)],[.19,.15,.10])}}
  k.box([p[0],y+.003,p[2]],[.285,.006,.222],[.10,.045,.022],0,a)}
 q=book(.31,.20,.190,.125,.027,1.50,[.050,.115,.225],[.50,.43,.30]);for(const z of [-.030,.0,.030])k.face([q(-.07,z,.001),q(.02-.4*Math.abs(z),z,.001),q(.02-.4*Math.abs(z),z+.006,.001),q(-.07,z+.006,.001)],[.40,.27,.10])
 cast(from,at(3.75,3.02,-3.35),b)
}
function tiles(k,cast,print){
 const b=bench.curam,from=k.mark()
 for(const [u,v] of [[-.03,-.30],[-.19,-.12],[.17,-.10],[-.27,.10],[.13,.13]]){
  k.box(at(b.u+u,TOP+.012,b.v+v),[.225,.024,.110],[.66,.63,.565],kind.matte,yaw+.03)
  k.box(at(b.u+u,TOP+.0245,b.v+v),[.165,.002,.062],[.50,.47,.40],0,yaw+.03);k.box(at(b.u+u,TOP+.0258,b.v+v),[.155,.001,.052],[.70,.665,.59],kind.glaze,yaw+.03)
  for(let i=0;i<3;i++)k.box(at(b.u+u-.04+i*.04,TOP+.0268,b.v+v),[.0012,.0008,.044],[.42,.39,.33],0,yaw+.03)
 }
 cast(from,at(5.45,3.02,.75),b)
 const p=at(b.u-.12,TOP+.006,b.v+.38);print.panel('touch',{x:p[0],y:p[1],z:p[2]},[dv[0]*.05,1,dv[1]*.05],.19,.07,.66)
}
function seaweed(k,side){
 // 映像「The Making of Us」の表示面。黒い壁の両面で同じ場面が流れる。海藻の場面を、独自の影絵として止めて描く。
 const rnd=random(4417),w=.81,h=1.44,mid=[.98,1.99],face=slab.v+side*slab.d/2,p=(x,y,o)=>at(mid[0]+side*x,mid[1]+y,face+side*o)
 k.box(p(0,0,.012),[w+.030,h+.030,.024],[.012,.012,.014],0,yaw)
 k.face([p(-w/2,-h/2,.0255),p(w/2,-h/2,.0255),p(w/2,h/2,.0255),p(-w/2,h/2,.0255)],[[.68,.74,1.05],[.74,.79,1.08],[.80,.86,1.12],[.72,.79,1.10]],kind.glow)
 const ink=()=>{const q=.7+.6*rnd();return [.050*q,.070*q,.165*q]}
 const strand=(x,y,a,len,wide,depth)=>{
  const n=6,l=[[x,y]];let t=a
  for(let i=0;i<n;i++){t+=(rnd()-.5)*.40-(t+1.571)*.13;const q=l.at(-1);l.push([q[0]+Math.cos(t)*len/n,q[1]+Math.sin(t)*len/n])}
  const c=ink()
  for(let i=1;i<=n;i++){const u=l[i-1],v=l[i],m=Math.hypot(v[0]-u[0],v[1]-u[1])||1,nx=-(v[1]-u[1])/m,ny=(v[0]-u[0])/m,g=f=>wide*(depth?1-.25*f:.55+.75*Math.sin(f*3.0)),r=g((i-1)/n),s=g(i/n);k.face([p(u[0]-nx*r,u[1]-ny*r,.0262),p(u[0]+nx*r,u[1]+ny*r,.0262),p(v[0]+nx*s,v[1]+ny*s,.0262),p(v[0]-nx*s,v[1]-ny*s,.0262)],c,kind.glow)}
  if(depth>0)for(let i=2;i<=n;i++)for(const s of [-1,1])if(rnd()<.52)strand(...l[i],-1.571+s*(.50+.55*rnd()),len*(.46+.22*rnd()),wide*.80,depth-1)
 }
 // 上の鉤と細い茎。下で二つの房に分かれ、先は二股を重ねる。
 strand(.035,.60,-1.75,.10,.0038,0);strand(.020,.52,-1.52,.26,.0042,0);strand(.018,.27,-2.10,.20,.0062,0);strand(.018,.27,-1.05,.17,.0062,0)
 for(const [x,y,a,l] of [[-.085,.10,-2.35,.17],[-.080,.10,-1.75,.25],[-.095,.00,-1.45,.19],[.100,.13,-2.05,.18],[.100,.13,-1.40,.24],[.105,.12,-.85,.17],[.010,.16,-1.62,.27]])strand(x,y,a,l,.0082,2)
}
function shirt(k,rnd,mobile){
 // 黒い壁の西面、縦の画面の北隣に掛かる、ドネガルツイードとアイリッシュリネンの継ぎはぎの服。
 const mid=[2.24,1.97],face=slab.v-slab.d/2,c=[0,mid[1]],p=(x,y,o)=>at(mid[0]-x,mid[1]+y,face-o-.002),out=[-dv[0],0,-dv[1]]
 // 写真の右脇に見える板の継ぎ目
 k.box(at(1.62,FLOOR+1.46,face-.001),[.006,2.90,.004],[.010,.010,.011],0,yaw)
 const rows=11,cols=9,half=y=>.245+.055*Math.max(0,1-Math.abs(y-.30)*5)+.018*Math.sin(y*9),fold=(x,y)=>.050+.024*Math.cos(x*5.4)+.007*Math.sin(x*31+y*5)
 const cream=()=>{const q=.80+.28*rnd();return [.62*q,.565*q,.435*q]},gold=()=>{const q=.78+.38*rnd();return [.60*q,.355*q,.022*q]}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const y0=-.44+.86*i/rows,y1=-.44+.86*(i+1)/rows,x=(v,y)=>(v/cols*2-1)*half(y)
  if(i===rows-1&&(j>2&&j<6))continue
  const color=(i+j)%2&&rnd()<.88?gold():cream();k.face([[j,y0],[j+1,y0],[j+1,y1],[j,y1]].map(([v,y])=>p(x(v,y),y,fold(x(v,y),y))),color,kind.moss)
  const n=mobile?7:15
  for(let q=0;q<n;q++){
   const u=x(j+rnd(),y0),y=y0+.02+.05*rnd(),l=.030+.060*rnd(),o=fold(u,y)+.004,t=rnd(),w=.0011+.0009*rnd()
   const yarn=t<.27?[.56,.040,.032]:t<.32?[.035,.09,.19]:t<.62?cream():gold(),e=(rnd()-.5)*.03
   k.face([p(u-w,y,o),p(u+w,y,o),p(u+e+w,y-l,o+.012*rnd()),p(u+e-w,y-l,o+.010)],yarn,kind.leaf)
  }
 }
 for(let i=0;i<(mobile?26:58);i++){const x=-.25+.50*rnd(),l=.05+.10*rnd(),t=rnd(),line=[[0,0],[.35,.006],[.7,-.007],[1,.004]].map(([s,e])=>p(x+e,-.44-l*s,.066));k.tube(line,[.0019,.0019],t<.35?[.52,.045,.04]:t<.55?[.04,.09,.17]:cream(),kind.leaf,4)}
 // 襟、前立て、衣紋掛け
 for(const s of [-1,1])k.face([p(s*.012,.31,.096),p(s*.095,.445,.070),p(s*.155,.395,.078),p(s*.085,.285,.104)],[.64,.585,.46]);k.box(p(0,-.02,.084),[.030,.62,.006],[.58,.53,.41],0,yaw);for(let i=0;i<6;i++)k.disc(p(0,.24-i*.105,.089),out,.0065,[.36,.30,.21],kind.glaze,10)
 k.tube([p(-.235,.375,.045),p(-.08,.435,.045),p(0,.452,.045),p(.08,.435,.045),p(.235,.375,.045)],[.008,.012],[.045,.030,.020],kind.metal,8);k.tube([p(0,.452,.045),p(0,.51,.045),p(.028,.545,.045),p(.012,.582,.045),p(-.02,.560,.045)],[.0025,.0025],[.30,.30,.30],kind.metal,6)
 k.tube([p(0,.578,.045),p(0,FLOOR+2.90-c[1],.045)],[.0014,.0014],[.12,.12,.12],kind.metal,4,false,false)
}
function harp(k){
 const {x,z,r}=harpAt,y=FLOOR+.13,arc=(q,h)=>Array.from({length:37},(_,i)=>{const t=i*Math.PI/72;return [x+q*Math.cos(t),h,z+q*Math.sin(t)]})
 // 扇形の台。蹴込みを引っ込め、縁に細い生成りの線を回す。
 k.ribbon(arc(r-.045,FLOOR),arc(r-.045,FLOOR+.085),[.012,.012,.013]);k.ribbon(arc(r-.045,FLOOR+.085),arc(r,FLOOR+.085),[.012,.012,.013]);k.ribbon(arc(r,FLOOR+.085),arc(r,y-.004),[.040,.042,.046])
 k.ribbon(arc(r,y-.004),arc(r-.020,y),[.60,.56,.46]);k.ribbon(arc(r-.020,y),arc(.0001,y),[.082,.088,.098],kind.moss)
 k.box([x+.008,y+.33,z+.95],[.012,.115,.072],[.26,.26,.25]);k.box([x+.016,y+.33,z+.95],[.004,.060,.034],[.16,.16,.155])
 const from=k.mark(),turn=.927,ax=[Math.sin(turn),-Math.cos(turn)],nz=[-ax[1],ax[0]],b=[251.60,-132.60]
 // h は柱から響胴への横、v は高さ、s は表裏の厚み。比率は正面の写真から取り、高さは約1.23m。
 const p=(h,v,s=0)=>[b[0]+ax[0]*h+nz[0]*s,y+v,b[1]+ax[1]*h+nz[1]*s],dir=(a,c,s)=>[ax[0]*a+nz[0]*s,c,ax[1]*a+nz[1]*s]
 const smooth=(l,n)=>new T.CatmullRomCurve3(l.map(q=>new T.Vector3(q[0],q[1],0)),false,'centripetal').getPoints(n).map(q=>[q.x,q.y]),wood=[.47,.150,.020],woody=(s,q)=>{const v=.90+.10*Math.sin(q*3+s*23)+.05*Math.sin(s*71+q);return wood.map(c=>c*v)}
 // 平たい材。面内の幅と厚みを別に持ち、角を丸めた断面で通す。
 const limb=(line,wide,thick,sides=18)=>{
  const n=line.length,rings=[],pow=(v,e)=>Math.sign(v)*Math.abs(v)**e
  for(let i=0;i<n;i++){
   const a=line[Math.max(0,i-1)],c=line[Math.min(n-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),m=[-(c[1]-a[1])/l,(c[0]-a[0])/l],s=i/(n-1),W=wide(s),H=thick(s)
   rings.push(Array.from({length:sides},(_,j)=>{const t=(j+.5)*2*Math.PI/sides,u=pow(Math.cos(t),.55),q=pow(Math.sin(t),.55),nu=pow(Math.cos(t),1.45)/W,nq=pow(Math.sin(t),1.45)/H,e=Math.hypot(nu,nq);return k.vertex(p(line[i][0]+m[0]*W*u,line[i][1]+m[1]*W*u,H*q),dir(m[0]*nu/e,m[1]*nu/e,nq/e),woody(s*2,t),kind.glaze,s)}))
  }
  for(let i=1;i<n;i++)for(let j=0;j<sides;j++){const l=(j+1)%sides;k.J.push(rings[i-1][j],rings[i][j],rings[i][l],rings[i-1][j],rings[i][l],rings[i-1][l])}
  for(const [g,i] of [[rings[0],0],[rings[n-1],n-1]]){const o=line[i?n-2:1],d=[line[i][0]-o[0],line[i][1]-o[1]],l=Math.hypot(...d),c=k.vertex(p(...line[i]),dir(d[0]/l,d[1]/l,0),woody(1,0),kind.glaze,0);for(let j=0;j<sides;j++)k.J.push(c,g[j],g[(j+1)%sides])}
 }
 const pillar=[[.030,.170],[-.030,.300],[-.105,.470],[-.175,.670],[-.222,.870],[-.238,1.010]],neck=smooth([[-.236,.985],[-.222,1.085],[-.160,1.132],[-.075,1.098],[.020,1.024],[.115,.956],[.225,.922],[.330,.926],[.420,.950],[.480,.935],[.500,.878],[.468,.815]],66)
 limb(smooth(pillar,26),s=>.044+.008*Math.sin(s*3.1),()=>.027);limb(neck,s=>s<.72?.050+.020*Math.min(1,s*5)-.018*Math.max(0,s-.25):.052,s=>.027+.030*Math.max(0,s-.62)/.38)
 // 響胴。下が太く、弦側が平らで背が丸い箱。
 const A=[.035,.150],B=[.462,.852],along=s=>[A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s],half=s=>.150-.085*s
 {const n=14,ids=[],o=[.854,-.520]
  for(let i=0;i<=n;i++){const s=i/n,w=half(s),d=.170-.075*s,c=along(s),l=[];for(let j=0;j<=14;j++){const t=Math.PI*j/14,u=Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.7,q=Math.sin(t)**.7;l.push(k.vertex(p(c[0]+o[0]*d*q,c[1]+o[1]*d*q,u*w),dir(o[0]*Math.sin(t),o[1]*Math.sin(t),Math.cos(t)),woody(s,t),kind.glaze,0))}ids.push(l)}
  for(let i=1;i<=n;i++)for(let j=1;j<=14;j++)k.J.push(ids[i-1][j-1],ids[i][j-1],ids[i][j],ids[i-1][j-1],ids[i][j],ids[i-1][j])
  const [a,c]=[along(0),along(1)];k.face([p(...a,-half(0)),p(...a,half(0)),p(...c,half(1)),p(...c,-half(1))],[.36,.150,.038],kind.oak,[0,.3,.2,.07])
  for(const [s,g] of [[0,ids[0]],[1,ids[n]]]){const q=along(s),e=k.vertex(p(q[0]+o[0]*.07,q[1]+o[1]*.07),[0,s?1:-1,0],wood.map(v=>v*.8),kind.glaze,0);for(let j=1;j<=14;j++)k.J.push(e,g[j-1],g[j])}
  k.tube([p(A[0]-.004,A[1]+.02),p(B[0]-.004,B[1]-.02)],[.008,.016],[.20,.070,.018],kind.glaze,6)}
 // 反った短い足。左右へ開いて台に着く。
 for(const e of [-1,1])for(const s of [-1,1])k.tube([p(.100+e*.030,.095,s*.080),p(.100+e*.062,.060,s*.086),p(.100+e*.094,.026,s*.090),p(.100+e*.122,.015,s*.092)],t=>[.024-.006*t,.021-.005*t],woody,kind.glaze,9)
 // 弦34本。低音側から細く短くなり、赤と青の弦が基準音の位置に入る。二列の金具は弦ごとに並ぶ。
 for(let i=0;i<34;i++){
  const f=i/33,g=neck[Math.round(14+f*36)],a=neck[Math.round(14+f*36)+1],l=Math.hypot(a[0]-g[0],a[1]-g[1]),m=[(a[1]-g[1])/l,-(a[0]-g[0])/l],q=along(.045+.88*f),low=[g[0]+m[0]*.047,g[1]+m[1]*.047],up=[g[0]-m[0]*.012,g[1]-m[1]*.012]
  const color=i%7===2?[.40,.035,.025]:i%7===5?[.025,.035,.10]:[.58,.57,.53],w=.0011-.00040*f
  k.tube([p(q[0]-.004,q[1]),p(low[0],low[1],.034)],[w,w],color,kind.metal,4,false,false);k.tube([p(low[0],low[1],.034),p(up[0],up[1],.031)],[w,w],color,kind.metal,4,false,false)
  k.tube([p(up[0],up[1],-.045),p(up[0],up[1],.036)],[.0036,.0036],[.30,.30,.30],kind.metal,5);k.box(p(low[0],low[1],.034),[.012,.022,.012],[.115,.125,.150],kind.metal,.2+turn)
 }
 // 柱の渦の印
 k.tube(Array.from({length:34},(_,i)=>{const t=i*.36,q=.006+.00098*i;return p(-.192+q*Math.cos(t),.762+q*Math.sin(t)*1.15,.0285)}),[.0052,.0016],[.018,.012,.010],0,5);k.tube([p(-.193,.800,.0285),p(-.184,.832,.0285),p(-.200,.856,.0285)],[.0052,.0016],[.018,.012,.010],0,5)
 // 壁と台に落ちる大きな影。灯具の位置から実際の形を投影する。
 const to=k.mark(),dark=[.011,.0112,.012]
 k.shadow(from,to,harpLamp,[x+.0035,0,0,1,0,0],[[0,0,1,-127.25],[0,0,-1,-z-.004],[0,1,0,3.28],[0,-1,0,-y-.001]],dark)
 k.shadow(from,to,harpLamp,[0,0,z+.0035,0,0,1],[[-1,0,0,-x-.004],[1,0,0,backstage.x],[0,1,0,3.28],[0,-1,0,-y-.001]],dark)
 {const hold=[[-1,0,0,-x-.004],[0,0,-1,-z-.004]];for(let i=0;i<=12;i++){const t=i*Math.PI/24,c=Math.cos(t),s=Math.sin(t);hold.push([c,0,s,c*x+s*z+r-.026])}k.shadow(from,to,harpLamp,[0,y+.0045,0,0,1,0],hold,[.014,.015,.017])}
}
function harpLabel(print){print.panel('harp',{x:250.462,y:1.55,z:-130.78},[1,0,0],.34,.34,.46)}
