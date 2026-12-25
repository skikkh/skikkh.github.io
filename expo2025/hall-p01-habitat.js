// 楕円I「アイルランド：生息環境」。館名の壁、湿地と湖の植栽台、香りの陶器、丸窓の映像と苔の壁。
import * as T from './lib/three.module.min.js'
import {FLOOR,LINING,HALF,lime,one,three,arcs,random,kind} from './hall-p01-kit.js'

// 館名の壁。戸口から見て左が館名、右が黄緑の箱。裏が館の紹介。
const L=[264.50,-124.75],R=[262.20,-126.96],SPAN=Math.hypot(R[0]-L[0],R[1]-L[1])
const along=[(R[0]-L[0])/SPAN,(R[1]-L[1])/SPAN],front=[-along[1],along[0]]
if(front[0]<0){front[0]*=-1;front[1]*=-1}
const spot=(u,y,o)=>[L[0]+along[0]*u+front[0]*o,y,L[1]+along[1]*u+front[1]*o]
const yaw=Math.atan2(-along[1],along[0])
// 手前の低い台と、奥で張り出す水辺の台。
const low={x:264.42,z:-121.38,r:[.98,.74],yaw:.35,y:FLOOR+.72},high={x:263.74,z:-119.72,r:[1.42,.80],yaw:-.42,y:FLOOR+.98}
const shelf={x:260.98+.29,z:-119.35}
export const habitatBlocks=[
 {x:(L[0]+R[0])/2+front[0]*.02,z:(L[1]+R[1])/2+front[1]*.02,w:SPAN,d:.20,yaw,margin:.17},
 {x:spot(2.36,0,.22)[0],z:spot(2.36,0,.22)[2],w:1.60,d:.32,yaw,margin:.17},
 {...low,yaw:-low.yaw,margin:.20},{...high,yaw:-high.yaw,margin:.20},
 {x:shelf.x-.05,z:shelf.z,w:.40,d:.95,yaw:0,margin:.12}
]
const onWall=z=>{let best,d=9;for(let i=0;i<1440;i++){const p=one.at(i*Math.PI/720,LINING+.012);if(p[0]>262.5&&Math.abs(p[1]-z)<d){d=Math.abs(p[1]-z);best=p}}
 const c=[one.x,one.z],e=one.at(one.angle(...best)+.01,LINING+.012),n=[-(e[1]-best[1]),e[0]-best[0]],l=Math.hypot(...n),s=(c[0]-best[0])*n[0]+(c[1]-best[1])*n[1]<0?-1:1
 return {x:best[0],z:best[1],n:[s*n[0]/l,0,s*n[1]/l]}}
const rounds=[
 {z:-122.0,y:1.52,r:.40,video:0},{z:-120.75,y:2.24,r:.29,moss:1},{z:-120.0,y:1.36,r:.47,moss:2},
 {z:-118.75,y:2.13,r:.34,video:1},{z:-117.75,y:1.60,r:.34,video:2}
].map(v=>({...v,...onWall(v.z)}))

const lamp=(p,t,c,inner=11,outer=24,hidden)=>({p,t,c,inner,outer,hidden})
const warm=(k)=>[k,k*.85,k*.60],plain=k=>[k,k*.965,k*.88]
export const habitatLamps=[
 lamp(spot(.78,3.0,1.45),spot(.78,1.62,.10),plain(8.4),8,25),
 lamp(spot(2.35,3.0,1.55),spot(2.35,1.55,.40),plain(3.6),13,36),
 lamp(spot(2.45,3.0,-1.7),spot(2.45,1.62,-.10),plain(5.6),13,28),
 lamp(spot(1.05,3.0,-1.7),spot(1.05,1.62,-.10),plain(5.6),13,28),
 lamp([265.2,2.98,-122.9],[264.45,.9,-121.4],warm(11.4),10,29),
 lamp([262.7,2.98,-121.7],[264.05,.95,-120.9],warm(9.6),10,28),
 lamp([265.3,2.98,-118.9],[264.15,1.1,-119.7],warm(11.2),10,29),
 lamp([262.1,2.98,-118.2],[263.35,1.15,-119.6],warm(9.6),10,28),
 lamp([264.7,2.98,-120.3],[263.55,1.95,-119.6],warm(6.0),14,30),
 lamp([264.4,2.98,-120.7],[rounds[2].x,1.45,rounds[2].z],warm(9.0),12,24),
 lamp([264.0,2.98,-119.9],[rounds[1].x,2.0,rounds[1].z],warm(6.6),10,20),
 lamp([262.7,2.98,-120.6],[261.1,1.15,-119.35],plain(4.6),12,24)
]

export function habitat(k,print,{tracks,mobile,top}){
 const rnd=random(5016),dense=mobile?.55:1
 title(k,print,top)
 planter(k,rnd,dense)
 // 丸窓と丸い苔の壁。黒い縁は壁から4cm立ち上がる。
 for(const v of rounds){
  const n=v.n,at=o=>[v.x+n[0]*o,v.y,v.z+n[2]*o]
  const a=new T.Vector3(0,1,0).cross(new T.Vector3(...n)).toArray()
  const ring=(r,o)=>Array.from({length:49},(_,i)=>{const t=i*Math.PI/24,p=at(o);return [p[0]+a[0]*r*Math.cos(t),p[1]+r*Math.sin(t),p[2]+a[2]*r*Math.cos(t)]})
  k.ribbon(ring(v.r+.030,0),ring(v.r+.030,.055),[.014,.014,.016]);k.ribbon(ring(v.r+.030,.055),ring(v.r,.055),[.020,.020,.022]);k.ribbon(ring(v.r,.055),ring(v.r,.018),[.010,.010,.012])
  if(v.moss){
   k.disc(at(.020),n,v.r,[.034,.055,.012],kind.moss,36)
   for(let i=0;i<26*dense;i++){
    const t=rnd()*6.283,q=Math.sqrt(rnd())*v.r*.86,p=at(.03)
    k.blob([p[0]+a[0]*q*Math.cos(t),p[1]+q*Math.sin(t),p[2]+a[2]*q*Math.cos(t)],[.045+.05*rnd(),.04+.04*rnd(),.05],[.055+.05*rnd(),.095+.05*rnd(),.014],kind.moss,.4,i,6,11)
   }
   const count=Math.round((v.moss===2?40:24)*dense)
   for(let i=0;i<count;i++){
    const t=rnd()*6.283,q=Math.sqrt(rnd())*v.r*.62,p=at(.06),side=(rnd()-.5)*1.5
    fern(k,[p[0]+a[0]*q*Math.cos(t),p[1]+q*Math.sin(t)+v.r*.12,p[2]+a[2]*q*Math.cos(t)],[n[0]*.75+a[0]*side,.42,n[2]*.75+a[2]*side],v.r*(.62+.42*rnd()),2.1,i%4?[.185+.09*rnd(),.215+.06*rnd(),.024]:[.075,.145,.020],11)
   }
  }else k.disc(at(.022),n,v.r,[1,1,1],kind.porthole,48,true,v.video)
 }
 // 室内だけで押せる独自の印と、来場した子どもの絵。文字の読めない紙は絵柄を作らず色の面だけ。
 const x=shelf.x-.29+HALF
 k.box([shelf.x-.05,.98,shelf.z],[.36,.045,.92],[.018,.018,.020]);k.box([shelf.x-.17,.55,shelf.z],[.05,.84,.80],[.016,.016,.018])
 k.box([shelf.x-.02,1.022,shelf.z-.22],[.20,.035,.15],[.03,.36,.13],kind.glaze);k.box([shelf.x-.10,1.10,shelf.z-.22],[.012,.17,.14],[.03,.30,.11],0,0,0)
 for(let i=0;i<3;i++)k.box([shelf.x-.02,1.017+i*.008,shelf.z+.10+i*.006],[.16,.008,.12],[.66,.65,.61],0,.05*i)
 for(const [z,y,w,h] of [[-.10,1.52,.26,.19],[.27,1.42,.36,.33]])k.box([x+.075,y,shelf.z+z],[.006,h,w],[.60,.59,.53])
 // 順路を示す床の線と輪
 path(k,[[265.05,-126.95],[265.60,-125.10],[265.98,-122.60],[265.72,-120.20],[265.02,-118.95],[263.90,-118.12],[262.50,-117.62],[261.90,-119.30],[262.05,-122.20],[262.10,-124.40],[261.55,-125.95],[260.2,-126.9]],[[265.93,-122.9],[263.55,-118.02],[262.05,-122.4]])
 k.disc([263.75,FLOOR+.005,-123.35],[0,1,0],.20,[.52,.38,.035],0,30)
 tracks(k,[[[266.1,-123.6],[263.5,-117.6]],[[262.4,-125.1],[261.5,-118.1]],[[265.9,-126.0],[263.2,-128.0]]],habitatLamps,top)
 k.box([263.1,top-.018,-122.2],[1.05,.03,.62],[.034,.036,.038]);for(let i=0;i<9;i++)k.box([263.1,top-.036,-122.44+i*.06],[.92,.01,.015],[.15,.155,.16],kind.metal)
 for(const [u,v] of [[264.9,-124.0],[262.6,-123.4],[264.3,-119.0],[262.1,-119.9]])k.disc([u,top-.006,v],[0,-1,0],.055,[.075,.080,.082],kind.metal,18)
 // 南東の非常口。外壁の既存の扉に合わせた位置で、常時は閉じている。
 const e0=[261.17,-116.52],e1=[262.10,-116.76],d=[e1[0]-e0[0],e1[1]-e0[1]],l=Math.hypot(...d),n=[d[1]/l,-d[0]/l]
 k.box([(e0[0]+e1[0])/2+n[0]*.03,1.20,(e0[1]+e1[1])/2+n[1]*.03],[l,2.16,.05],[.052,.053,.052],0,Math.atan2(-d[1],d[0]))
 k.box([e0[0]+d[0]*.12+n[0]*.08,1.10,e0[1]+d[1]*.12+n[1]*.08],[.13,.03,.03],[.24,.24,.24],kind.metal,Math.atan2(-d[1],d[0]))
 print.sign([(e0[0]+e1[0])/2+n[0]*.06,2.52,(e0[1]+e1[1])/2+n[1]*.06],[n[0],0,n[1]],.34)
 // 入口の内側の上にも誘導灯。
 print.sign([265.02,2.60,-127.10],[-.693,0,.721],.34)
}
function path(k,points,rings){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getPoints(points.length*9),paint=[.40,.33,.115]
 const side=w=>curve.map((p,i)=>{const a=curve[Math.max(0,i-1)],b=curve[Math.min(curve.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return [p.x-(b.z-a.z)/l*w,FLOOR+.004,p.z+(b.x-a.x)/l*w]})
 k.ribbon(side(.014),side(-.014),paint)
 for(const [x,z] of rings){const c=r=>Array.from({length:37},(_,i)=>[x+r*Math.cos(i*Math.PI/18),FLOOR+.006,z+r*Math.sin(i*Math.PI/18)]);k.ribbon(c(.155),c(.185),paint)}
}
export {path}

function title(k,print,top){
 const H=2.80,green=[.006,.050,.024],box=[.070,.205,.030],panel=(u,y,o,w,h,d,c,code=0)=>k.box(spot(u,y,o),[w,h,d],c,code,yaw)
 const face=(u0,u1,y0,y1,o,c,code=0)=>k.face([spot(u0,y0,o),spot(u1,y0,o),spot(u1,y1,o),spot(u0,y1,o)],c,code)
 face(0,SPAN,FLOOR,FLOOR+H,.08,green);face(0,SPAN,FLOOR,FLOOR+H,-.08,[.027,.0258,.0264])
 for(const u of [0,SPAN])k.face([spot(u,FLOOR,-.08),spot(u,FLOOR,.08),spot(u,FLOOR+H,.08),spot(u,FLOOR+H,-.08)],lime)
 k.face([spot(0,FLOOR+H,-.08),spot(SPAN,FLOOR+H,-.08),spot(SPAN,FLOOR+H,.08),spot(0,FLOOR+H,.08)],[.03,.05,.03])
 panel(2.36,FLOOR+1.17,.22,1.60,2.34,.28,box)
 for(const u of [.22,1.10,2.08,2.98])panel(u,(FLOOR+H+top)/2,-.02,.055,top-FLOOR-H,.055,[.013,.013,.015])
 // 館名の上の輪。真円ではなく、屋外の彫刻と同じ緩い歪みを持つ。
 const c=.76,cy=FLOOR+2.12,wave=(t,r,m)=>r*(1+.055*Math.cos(2*t+.7)+.030*Math.cos(3*t-.4+m)),n=60
 const edge=(r,o,m,dx=0)=>Array.from({length:n+1},(_,i)=>{const t=i*2*Math.PI/n,q=wave(t,r,m);return spot(c+dx-q*Math.cos(t),cy+q*Math.sin(t)*1.03,o)})
 const rose=[.27,.155,.105]
 k.ribbon(edge(.215,.135,0),edge(.150,.135,1.1),rose,kind.matte);k.ribbon(edge(.215,.095,0),edge(.215,.135,0),rose);k.ribbon(edge(.150,.095,1.1),edge(.150,.135,1.1),rose)
 const dot=(r,o)=>Array.from({length:n+1},(_,i)=>{const t=i*2*Math.PI/n;return spot(c-r*(1+.02*Math.cos(2*t))*Math.cos(t),FLOOR+1.19+r*Math.sin(t),o)})
 const leaf=[.048,.215,.066],mid=spot(c,FLOOR+1.19,.125)
 k.ribbon(dot(.205,.095),dot(.205,.125),leaf);k.ribbon(dot(.205,.125),dot(.0001,.125),leaf)
 const nrm=[front[0],0,front[1]],back=[-front[0],0,-front[1]]
 print.letters('name',spot(c,FLOOR+1.655,.098),nrm,.70,.43,7,.0045)
 print.letters('theme',spot(1.56+.62,FLOOR+1.80,.362),nrm,.78,.40,1,0)
 // 裏面。左から島の形、世界図の黒い楕円、和文と英文。
 const shape=print.island,scale=1.06,at=(p,o)=>spot(SPAN-.50-(p[0]-.5)*scale*.72,FLOOR+1.90+(p[1]-.5)*scale,-o)
 k.ribbon(shape.map(p=>at(p,.085)),shape.map(p=>at(p,.118)),[.62,.47,.24])
 for(const t of T.ShapeUtils.triangulateShape(shape.map(p=>new T.Vector2(...p)).slice(0,-1),[]))k.face(t.map(i=>at(shape[i],.118)),[.36,.46,.46],0,undefined,back)
 print.panel('world',{x:spot(SPAN-1.10,0,-.088)[0],y:FLOOR+1.86,z:spot(SPAN-1.10,0,-.088)[2]},back,.52,.88,.62)
 print.letters('welcome',spot(SPAN-2.13,FLOOR+1.72,-.086),back,1.42,1.00,1,0)
}

function fern(k,p,dir,length,droop,color,pairs=11){
 const h=Math.hypot(...dir)||1,d=dir.map(v=>v/h),flat=Math.hypot(d[0],d[2])||1,side=[-d[2]/flat,0,d[0]/flat],line=[]
 for(let i=0;i<=pairs;i++){const s=i/pairs;line.push([p[0]+d[0]*length*(s-.18*s*s),p[1]+d[1]*length*s-droop*length*s*s*.5,p[2]+d[2]*length*(s-.18*s*s)])}
 const wide=Math.min(.056,length*.19)
 for(let i=1;i<=pairs;i++){
  const a=line[i-1],b=line[i],s=i/pairs,w=wide*Math.sin(Math.PI*Math.min(1,.20+s*.80))**.8,t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],tone=.78+.40*((i*7+pairs)%5)/5,c=color.map(v=>v*tone)
  k.face([[a[0]-side[0]*.0018,a[1],a[2]-side[2]*.0018],[a[0]+side[0]*.0018,a[1],a[2]+side[2]*.0018],b],color.map(v=>v*.45),kind.leaf)
  // 羽片は根元が広く先が細い。先端へ向けて少し前へ倒す。
  for(const q of [-1,1]){const u=f=>[side[0]*q*w*f,-w*.22*f*f,side[2]*q*w*f],e=u(1),m=u(.45),at=(v,f)=>[a[0]+v[0]+t[0]*f,a[1]+v[1]+t[1]*f,a[2]+v[2]+t[2]*f];k.face([a,at(m,.02),at(e,.62),at(m,.86)],c,kind.leaf)}
 }
}
function tuft(k,rnd,[x,y,z],blades,height,color,lean=1){
 for(let i=0;i<blades;i++){
  const t=rnd()*6.283,h=height*(.55+.6*rnd()),out=h*lean*(.30+.42*rnd()),w=.0032+.0022*rnd(),r=.05*rnd()
  const c=Math.cos(t),s=Math.sin(t),tone=.65+.6*rnd(),b=color.map(v=>v*tone)
  const at=(q)=>[x+c*(r+out*q*q),y+h*(q-.42*lean*q*q*q),z+s*(r+out*q*q)]
  const pts=[0,.38,.72,1].map(at)
  for(let j=0;j<3;j++){
   const m=w*(1-j/3),l=w*(1-(j+1)/3),p=pts[j],q=pts[j+1]
   k.face(j<2?[[p[0]-s*m,p[1],p[2]+c*m],[p[0]+s*m,p[1],p[2]-c*m],[q[0]+s*l,q[1],q[2]-c*l],[q[0]-s*l,q[1],q[2]+c*l]]:[[p[0]-s*m,p[1],p[2]+c*m],[p[0]+s*m,p[1],p[2]-c*m],q],b,kind.leaf)
  }
 }
}
function planter(k,rnd,dense){
 const local=(b,u,v)=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw);return [b.x+c*u-s*v,b.z+s*u+c*v]}
 const rim=(b,f,y)=>Array.from({length:65},(_,i)=>{const t=i*Math.PI/32,[x,z]=local(b,b.r[0]*f*Math.cos(t),b.r[1]*f*Math.sin(t));return [x,y,z]})
 const black=[.013,.013,.015]
 // 黒い胴。手前は床まで、奥は薄い張り出しと脚。
 k.ribbon(rim(low,.985,FLOOR),rim(low,1,low.y),black);k.ribbon(rim(low,1,low.y),rim(low,.965,low.y+.012),black);k.ribbon(rim(low,.965,low.y+.012),rim(low,.955,low.y-.05),black)
 k.ribbon(rim(high,1,high.y-.13),rim(high,1,high.y+.02),black);k.ribbon(rim(high,1,high.y+.02),rim(high,.965,high.y+.02),black);k.ribbon(rim(high,.0001,high.y-.13),rim(high,1,high.y-.13),black)
 for(const [u,v] of [[-1.02,-.18],[-1.02,.18],[-.30,.28],[.62,-.25]]){const p=local(high,u,v);k.box([p[0],(FLOOR+high.y-.13)/2,p[1]],[.075,high.y-.13-FLOOR,.075],black,0,-high.yaw)}
 // 苔の起伏。奥の台は浅い湖のまわりだけ高い。
 const noise=(x,z)=>Math.sin(x*7.1+z*3.3)*.4+Math.sin(z*9.7-x*4.1)*.32+Math.sin(x*17.3+z*13.1)*.16
 const lake={u:-.20,v:-.02,a:.60,b:.37}
 const pond=(u,v)=>{const q=Math.hypot((u-lake.u)/lake.a,(v-lake.v)/lake.b);return Math.min(1,Math.max(0,(q-.80)/.38))}
 const height=(b,u,v)=>{
  const f=Math.hypot(u/b.r[0],v/b.r[1]),edge=Math.min(1,(1-f)*6+.12),[x,z]=local(b,u,v),n=.075+.055*noise(x,z)
  return b===high?b.y+.005+n*edge*pond(u,v)-.030*(1-pond(u,v)):b.y+n*edge
 }
 const mossy=[.066,.108,.015]
 for(const b of [low,high]){
  const rows=mossRows(dense),cols=56,ids=[]
  for(let i=0;i<=rows;i++)ids.push(Array.from({length:cols},(_,j)=>{
   const t=j*2*Math.PI/cols,f=.985*i/rows,u=b.r[0]*f*Math.cos(t),v=b.r[1]*f*Math.sin(t),[x,z]=local(b,u,v),e=.02
   const y=height(b,u,v),dx=(height(b,u+e,v)-y)/e,dz=(height(b,u,v+e)-y)/e,l=Math.hypot(dx,1,dz),c=Math.cos(b.yaw),s=Math.sin(b.yaw)
   // 赤褐色の泥炭が苔の間にのぞく。
   const peat=b===low&&v>.12&&noise(x*1.4,z*1.4)>-.05||b===high&&pond(u,v)<.5,q=.65+.6*rnd(),w=.45+.55*Math.min(1,Math.max(0,.5+noise(x*2.3+1,z*2.1)))+.45*rnd()
   return k.vertex([x,y,z],[-(c*dx-s*dz)/l,1/l,-(s*dx+c*dz)/l],peat?[.060*q,.029*q,.015*q]:[(mossy[0]+.055*Math.max(0,noise(z,x)))*w,(mossy[1]+.030*Math.max(0,noise(z,x)))*w,mossy[2]*w],kind.moss,0)
  }))
  for(let i=1;i<=rows;i++)for(let j=0;j<cols;j++){const l=(j+1)%cols;k.J.push(ids[i-1][j],ids[i][j],ids[i][l],ids[i-1][j],ids[i][l],ids[i-1][l])}
 }
 const water=Array.from({length:49},(_,i)=>{const t=i*Math.PI/24;return local(high,lake.u+lake.a*Math.cos(t),lake.v+lake.b*Math.sin(t))})
 k.flat(water,high.y+.006,[.012,.016,.016],kind.water)
 const put=(b,u,v,up=0)=>{const [x,z]=local(b,u,v);return [x,height(b,u,v)+up,z]}
 // コルク質の株、苔石、倒木。
 {const p=put(high,-.02,.10,-.02),q=random(77);k.lathe(p,[[.155,0],[.135,.10],[.118,.22],[.128,.34],[.165,.45],[.10,.52],[0,.54]],()=>{const v=.55+.75*q();return [.150*v,.100*v,.064*v]},kind.cork,22,(a,n,t,i)=>{const w=1+.16*Math.sin(3*t+i)+.10*Math.sin(7*t-i*2);return [[a[0]*w,a[1],a[2]*w],n]})
  k.blob([p[0]+.01,p[1]+.53,p[2]],[.215,.11,.19],[.115,.140,.017],kind.moss,.5,4,12,20)
  for(let i=0;i<15*dense;i++){const t=rnd()*6.283;fern(k,[p[0]+.12*Math.cos(t),p[1]+.57,p[2]+.12*Math.sin(t)],[Math.cos(t),.55,Math.sin(t)],.17+.12*rnd(),1.9,[.20,.225,.026],8)}}
 for(const [b,u,v,s] of [[high,-.52,.06,.105],[high,.16,-.20,.085],[low,-.42,-.22,.17],[low,.28,-.38,.13],[high,.78,.18,.14],[high,-.95,-.18,.15],[low,.55,.12,.11]])k.blob(put(b,u,v,s*.28),[s*1.25,s*.78,s],[.105,.150,.019],kind.moss,.42,u*9+3,11,18)
 {const p=put(low,-.40,-.24,.10);k.blob(p,[.20,.10,.15],[.145,.140,.022],kind.moss,.5,12,12,20);k.lathe(put(low,-.40,-.24,-.02),[[.11,0],[.13,.07],[.15,.13]],[.13,.085,.055],kind.cork,16)}
 const log=(b,list,r)=>k.tube(list.map(([u,v,y])=>put(b,u,v,y)),(s,q)=>{const w=r*(1-.45*s)*(1+.24*Math.sin(q*3+s*9)+.13*Math.sin(q*7-s*21));return [w,w*.78]},(s,q)=>{const v=.6+.5*Math.abs(Math.sin(q*5+s*13));return [.058*v,.050*v,.048*v]},kind.cork,12)
 log(low,[[-.62,.18,.03],[-.32,.24,.06],[.02,.20,.07],[.34,.06,.15],[.52,-.12,.34]],.075);log(low,[[-.75,.38,.0],[-.42,.44,.045],[-.10,.48,.03],[.16,.44,.05]],.06);log(low,[[.05,.05,.02],[.12,-.10,.15],[.10,-.24,.30]],.055)
 log(high,[[.42,.36,.02],[.72,.40,.05],[1.02,.28,.05]],.05)
 {const p=put(low,-.12,-.04,-.02);k.lathe(p,[[.075,0],[.062,.12],[.070,.24],[.052,.31],[0,.31]],[.17,.115,.045],kind.cork,14,(a,n,t,i)=>[[a[0]*(1+.2*Math.sin(3*t+i)),a[1]+(i>2?.035*Math.sin(2*t):0),a[2]*(1+.2*Math.sin(3*t+i))],n])}
 // 香りを納めた陶器三つ。くびれた脚と、片側へ開いた口。
 for(const [b,u,v,turn,s] of [[low,.40,.34,2.2,1.05],[high,-.98,.28,3.6,.72],[high,.72,-.36,-.6,.84]]){
  const p=put(b,u,v,-.012),clay=(f,t)=>{const q=.82+.22*Math.sin(f*31+Math.sin(t*2)*2);return [.255*q,.140*q,.062*q]}
  k.lathe(p,[[.070,0],[.066,.05],[.058,.09],[.060,.12],[.046,.17],[.040,.205],[.050,.235]].map(q=>q.map(w=>w*s)),clay,kind.glaze,26)
  const tilt=.62,c=Math.cos(turn),z=Math.sin(turn),bowl=(a,n,t)=>{
   const lip=a[1]>.10*s?.055*s*Math.max(0,Math.cos(t))*(a[1]/(.17*s)):0,h=a[1]+lip,r=[a[0]*Math.cos(tilt)+h*Math.sin(tilt),-a[0]*Math.sin(tilt)+h*Math.cos(tilt),a[2]],m=[n[0]*Math.cos(tilt)+n[1]*Math.sin(tilt),-n[0]*Math.sin(tilt)+n[1]*Math.cos(tilt),n[2]]
   return [[c*r[0]-z*r[2],r[1],z*r[0]+c*r[2]],[c*m[0]-z*m[2],m[1],z*m[0]+c*m[2]]]
  },q=[p[0],p[1]+.225*s,p[2]]
  k.lathe(q,[[.040,0],[.078,.045],[.093,.095],[.088,.150]].map(e=>e.map(w=>w*s)),clay,kind.glaze,28,bowl)
  k.lathe(q,[[.088,.150],[.079,.148],[.083,.095],[.066,.048],[0,.022]].map(e=>e.map(w=>w*s)),[.50,.43,.32],kind.glaze,28,bowl)
 }
 // 草、羊歯、低い葉
 const green=[.062,.150,.022],bright=[.150,.215,.028]
 for(const [b,u,v,h,n,w] of [[low,.76,.10,.34,120,1.25],[low,.62,.32,.26,70,1.1],[low,-.72,-.18,.26,60,.7],[low,-.30,-.46,.30,64,.6],[low,.10,-.50,.27,56,.6],[high,-1.12,.10,.30,95,1.2],[high,-1.02,-.30,.25,70,1.0],[high,-.78,.44,.26,64,.9],[high,.28,-.58,.24,56,.7],[high,1.06,-.06,.30,84,1.1],[high,.60,.44,.23,50,.8],[high,.10,.60,.21,46,.8],[high,-.36,-.62,.24,54,.8]])tuft(k,rnd,put(b,u,v,-.01),Math.round(n*dense),h,w>1?green:bright,w)
 for(const [b,u,v,n,l] of [[low,.04,-.32,8,.24],[low,-.60,.06,7,.20],[low,.24,.16,6,.17],[high,.50,.02,8,.24],[high,.92,.34,7,.20],[high,-.66,-.40,8,.22],[high,-.62,.36,6,.18]])for(let i=0;i<n*(.4+.6*dense);i++){const t=i*2.4+rnd(),p=put(b,u,v,.01);fern(k,p,[Math.cos(t),.95,Math.sin(t)],l*(.75+.5*rnd()),1.15,i%3?[.080,.185,.026]:[.120,.225,.030])}
 for(const [b,count] of [[low,330],[high,260]])for(let i=0;i<count*dense;i++){
  const t=rnd()*6.283,f=Math.sqrt(rnd())*.93,u=b.r[0]*f*Math.cos(t),v=b.r[1]*f*Math.sin(t)
  if(b===high&&pond(u,v)<.8||b===low&&v>.10&&u<.30)continue
  const p=put(b,u,v,.012+.03*rnd()),r=.009+.008*rnd(),a=rnd()*6.283,c=[.055+.05*rnd(),.130+.07*rnd(),.020]
  for(let j=0;j<3;j++){const q=a+j*2.094,x=Math.cos(q),z=Math.sin(q);k.face([p,[p[0]+x*r-z*r*.7,p[1]+.004,p[2]+z*r+x*r*.7],[p[0]+x*r*1.9,p[1]-.003,p[2]+z*r*1.9],[p[0]+x*r+z*r*.7,p[1]+.004,p[2]+z*r-x*r*.7]],c,kind.leaf)}
 }
 // 縁から垂れる長い草と、苔の短い毛足。
 for(const [b,t0,t1,n] of [[low,-.35,.95,9],[low,2.4,3.3,5],[high,2.5,3.9,9],[high,-.5,.7,8],[high,4.3,5.2,5]])for(let i=0;i<n;i++){const t=t0+(t1-t0)*i/(n-1),f=.86+.06*rnd();tuft(k,rnd,put(b,b.r[0]*f*Math.cos(t),b.r[1]*f*Math.sin(t),-.01),Math.round(26*dense),.30+.10*rnd(),i%3?green:bright,1.25)}
 for(const [b,count] of [[low,1500],[high,1500]])for(let i=0;i<count*dense;i++){
  const t=rnd()*6.283,f=Math.sqrt(rnd())*.96,u=b.r[0]*f*Math.cos(t),v=b.r[1]*f*Math.sin(t);if(b===high&&pond(u,v)<.62)continue
  const p=put(b,u,v,-.004),h=.016+.026*rnd(),a=rnd()*6.283,w=.0035+.004*rnd(),c=Math.cos(a)*w,z=Math.sin(a)*w,q=rnd(),lean=(rnd()-.5)*.02,o=[.055+.075*q,.095+.070*q,.014+.006*q]
  k.face([[p[0]-c,p[1],p[2]-z],[p[0]+c,p[1],p[2]+z],[p[0]+lean,p[1]+h,p[2]-lean]],o,kind.leaf)
 }
 // 天井から吊られた苔玉。細い線二本と、垂れる明るい羊歯。
 for(const [x,y,z,r,n] of [[263.46,2.03,-119.62,.265,24],[263.93,1.98,-119.30,.205,17],[262.82,2.46,-119.02,.150,15],[264.80,2.40,-120.62,.130,11]]){
  k.blob([x,y,z],[r*1.30,r*.74,r],[.070,.066,.022],kind.moss,.5,x*3,12,20);k.blob([x,y+r*.34,z],[r*1.15,r*.55,r*.92],[.105,.135,.018],kind.moss,.55,x*5,10,18)
  for(const d of [-.35,.35])k.tube([[x+r*d,y+r*.6,z],[x+r*d*.6,3.21,z]],[.0016,.0016],[.10,.10,.10],kind.metal,4,false,false)
  // 外へ出てすぐ垂れる長い羊歯。数枚は苔玉の倍ほど下まで届く。
  for(let i=0;i<n*(.45+.55*dense);i++){const t=i*2.4+rnd()*.7,long=i%5===0?1.55:1;fern(k,[x+r*.85*Math.cos(t),y+r*(.05+.45*rnd()),z+r*.75*Math.sin(t)],[Math.cos(t),.50,Math.sin(t)],Math.min(.44,(.19+.13*rnd())*long*(.7+r*1.4)),2.5+.7*rnd(),i%4?[.225+.06*rnd(),.245,.026]:[.090,.170,.022],long>1?17:12)}
 }
}
const mossRows=d=>d<1?13:20
