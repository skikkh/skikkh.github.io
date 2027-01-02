// C18 ウズベキスタン館「知識の庭」。前室→廊下→展示室→昇降する円筒→屋上の柱の庭→坂→出口→売店。
// 棟36はセルビア館・バングラデシュ館ほかと共有。書き換えるのは venue 17 の屋根面・口の奥・円筒の側面だけ。
import * as T from './lib/three.module.min.js'
import {inkSheet,filmSheet,showSheet,ink,films,petal} from './hall-c18-prints.js'
import {K,materials} from './hall-c18-material.js'
import {
 place,local,FL,CEIL,HALLTOP,TOP,DECK,EDGE,WIDTH,inFront,alongFront,inEast,alongEast,fromFront,fromEast,arc,
 HUB,WALL_IN,WALL_OUT,STAGE,SCREEN,doorsLow,doorsHigh,hall,partition,plinths,PLINTH,shop,SHOP,EXIT,south,east,
 southLevel,eastLevel,RAMP,PARAPET,terraceLevel,APRON,apronStart,apronLevel,stair,lift as machine,closet,LIFTTOP,stools,openings,frontAxis as F,stage,access
} from './hall-c18-plan.js'
const {cos,sin,hypot,abs,min,max,PI}=Math
const RAD=PI/180,TAU=2*PI,OWN=17
const apronTone=0x8e867e,clay=0xc9a06a,cave=0xb98a50,sand=0xc6ac85,brickTone=0xe6d6b4,earth=0xccb690,steel=0x9a9c9c,teal=0x0d6f7e,timber=0xc58d55,dark=0x17161a,acrylic=0xf1ece4,gravel=0xbdaf95
const mix=(a,b,t)=>a+(b-a)*t
// 正面・東壁からの奥行を指定した二線の交点。
const corner=(d,e)=>{const a=F[1],b=-F[0],p=29.73/35.456,q=19.32/35.456,r=p*WIDTH-e,k=a*q-b*p;return [(d*q-b*r)/k,(a*r-p*d)/k]}
const frontAt=(d,v)=>[(d+F[0]*v)/F[1],v]
const eastAt=(e,v)=>[WIDTH-(e+v*19.32/35.456)*35.456/29.73,v]

// 既存面を面番号でなく位置で選ぶ。garden-frames.js が先に番号をずらすため。
function openShell(meshes){
 const base=meshes.find(m=>m.userData.label==='3-36-0'),pad=meshes.find(m=>m.userData.group===36&&!m.userData.label&&m.geometry.attributes.venue)
 const posts=[],report={roof:0,recess:0,drum:0,shaft:0,pad:0,posts:0}
 if(!base)return {posts,report}
 const {position:p,venue:V}=base.geometry.attributes,I=base.geometry.index,q=[[],[],[]]
 const drop=k=>{const a=I.getX(k);I.setX(k+1,a);I.setX(k+2,a)}
 const lowered=new Set()
 for(let k=0;k<I.count;k+=3){
  const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)]
  if(V.getX(ids[0])!==OWN||ids[0]===ids[1])continue
  ids.forEach((i,j)=>{const [u,v]=local(p.getX(i),p.getZ(i));q[j]=[u,p.getY(i),v]})
  const lo=[0,1,2].map(a=>min(q[0][a],q[1][a],q[2][a])),hi=[0,1,2].map(a=>max(q[0][a],q[1][a],q[2][a]))
  if(lo[1]>TOP-.012&&hi[1]<TOP+.012){drop(k);report.roof++;continue}
  if(lo[1]>TOP-.02&&hi[1]>8.5&&hi[1]<8.6&&lo[0]>35.1&&hi[0]<39.2&&lo[2]>2.1&&hi[2]<6.2){drop(k);report.shaft++;continue}
  if(lo[1]<TOP+.02&&lo[1]>TOP-.02&&hi[1]>8.7){
   const r=q.map(([u,,v])=>hypot(u-HUB[0],v-HUB[1]))
   if(hi[1]<8.9&&min(...r)>3.8&&max(...r)<4.5){drop(k);report.drum++;continue}
   const c=[(lo[0]+hi[0])/2,(lo[2]+hi[2])/2]
   if(hi[0]-lo[0]<.22&&hi[2]-lo[2]<.22){
    ids.forEach(i=>{if(abs(p.getY(i)-TOP)<.02)lowered.add(i)})
    if(!posts.some(o=>hypot(o[0]-c[0],o[1]-c[1])<.3))posts.push([...c,.095])
   }
   continue
  }
  if(hi[1]<3.28&&lo[2]>4.2){
   const d=q.map(([u,,v])=>inFront(u,v)),e=q.map(([u,,v])=>inEast(u,v)),t=(alongFront(lo[0],lo[2])+alongFront(hi[0],hi[2]))/2
   if(min(...d)>-.02&&max(...d)>.05&&min(...e)>.1&&t>5&&t<39){drop(k);report.recess++}
  }
 }
 // 屋上の床は中央へ向けて24cm盛り上がり、外周は壁頂より11cm低い。細い柱の脚を床の中まで延ばす。
 for(const i of lowered)p.setY(i,4.55)
 report.posts=lowered.size
 I.needsUpdate=p.needsUpdate=true
 if(pad){
  const J=pad.geometry.index,W=pad.geometry.attributes.venue
  for(let k=0;k<J.count;k+=3)if(W.getX(J.getX(k))===OWN){const a=J.getX(k);J.setX(k+1,a);J.setX(k+2,a);report.pad++}
  J.needsUpdate=true
 }
 return {posts,report}
}

function builder(meshes,mats){
 const paint=new Map(),parts={}
 const tone=c=>{if(Array.isArray(c))return c;if(!paint.has(c))paint.set(c,new T.Color(c).toArray());return paint.get(c)}
 function part(name,kind='solid',pivot){
  const pos=[],colors=[],uv=[],idx=[]
  const [ox,oz]=pivot||[0,0]
  const vertex=([u,y,v],c,a,b=0)=>{const [x,z]=place(u,v);pos.push(x-ox,y,z-oz);colors.push(...tone(c));uv.push(a,b);return pos.length/3-1}
  const face=(pts,c,k,h)=>{
   const i=pts.map((p,j)=>vertex(p,c,k,Array.isArray(h)?h[j]:h||0))
   for(let j=2;j<i.length;j++)idx.push(i[0],i[j-1],i[j])
  }
  const link=i=>{for(let j=2;j<i.length;j++)idx.push(i[0],i[j-1],i[j])}
  // 画像の四隅は、左下・右下・右上・左上の順。
  const picture=(pts,[x,y,w,h],[W,H],c=[1,1,1])=>{
   const i=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([a,b],j)=>vertex(pts[j],c,a/W,b/H))
   idx.push(i[0],i[1],i[2],i[0],i[2],i[3])
  }
  const wall=(line,y0,y1,c,k,closed)=>{
   const lo=typeof y0==='function'?y0:()=>y0,hi=typeof y1==='function'?y1:()=>y1
   for(let i=closed?0:1;i<line.length;i++){
    const a=line[(i||line.length)-1],b=line[i]
    if(hypot(a[0]-b[0],a[1]-b[1])<.001)continue
    face([[a[0],lo(a),a[1]],[b[0],lo(b),b[1]],[b[0],hi(b),b[1]],[a[0],hi(a),a[1]]],c,k)
   }
  }
  const fill=(outline,y,c,k,holes=[])=>{
   const V=p=>new T.Vector2(p[0],p[1]),all=[...outline,...holes.flat()]
   const level=typeof y==='function'?y:()=>y
   const i=all.map(p=>vertex([p[0],level(p),p[1]],c,k))
   for(const [a,b,d] of T.ShapeUtils.triangulateShape(outline.map(V),holes.map(h=>h.map(V))))idx.push(i[a],i[b],i[d])
  }
  // 任意の向きの直方体。axis は平面上の横方向。
  const box=(u,y,v,w,h,d,c,k,axis=[1,0],param)=>{
   const [a,b]=axis,P=(i,j)=>[u+a*w*i/2-b*d*j/2,v+b*w*i/2+a*d*j/2]
   const ring=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],H=k===K.glow||k===K.glaze?[param||0,param||0,(param||0)+h,(param||0)+h]:param
   ring.forEach((p,i)=>{const s=ring[(i+1)%4];face([[p[0],y,p[1]],[s[0],y,s[1]],[s[0],y+h,s[1]],[p[0],y+h,p[1]]],c,k,H)})
   face(ring.map(p=>[p[0],y+h,p[1]]),c,k,Array.isArray(H)?H[2]:H);face(ring.map(p=>[p[0],y,p[1]]),c,k,Array.isArray(H)?H[0]:H)
  }
  const pipe=(a,b,r,c,k,n=6,end=r,h0=0,h1=h0)=>{
   const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)
   if(l<.0001)return
   const D=d.map(x=>x/l),s=abs(D[1])>.9?[1,0,0]:[0,1,0]
   let A=[D[1]*s[2]-D[2]*s[1],D[2]*s[0]-D[0]*s[2],D[0]*s[1]-D[1]*s[0]];const m=hypot(...A);A=A.map(x=>x/m)
   const B=[D[1]*A[2]-D[2]*A[1],D[2]*A[0]-D[0]*A[2],D[0]*A[1]-D[1]*A[0]],low=[],high=[]
   for(let j=0;j<n;j++){
    const t=TAU*j/n,x=cos(t),y=sin(t)
    low.push(vertex([0,1,2].map(i=>a[i]+r*(A[i]*x+B[i]*y)),c,k,h0));high.push(vertex([0,1,2].map(i=>b[i]+end*(A[i]*x+B[i]*y)),c,k,h1))
   }
   for(let j=0;j<n;j++){const o=(j+1)%n;idx.push(low[j],low[o],high[j],low[o],high[o],high[j]);if(j>0&&j<n-1)idx.push(low[0],low[j],low[o],high[0],high[o],high[j])}
  }
  const disc=(u,y,v,r,c,k,n=20,h=0)=>face(Array.from({length:n},(_,i)=>[u+r*cos(i*TAU/n),y,v+r*sin(i*TAU/n)]),c,k,h)
  const finish=()=>{
   if(!idx.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,mats[kind]());m.name='C18 '+name;m.userData.group=36
   if(pivot){m.position.set(ox,0,oz);m.updateMatrixWorld()}
   if(kind==='ink')m.renderOrder=2
   if(kind==='clear')m.renderOrder=3
   meshes.push(m);parts[name]=m
   return m
  }
  return {vertex,link,face,picture,wall,fill,box,pipe,disc,finish,count:()=>idx.length/3}
 }
 return {part,parts}
}
const on=(r,a)=>[HUB[0]+r*cos(a*RAD),HUB[1]+r*sin(a*RAD)]
const facets=Array.from({length:18},(_,i)=>i*20-180)
const INK=[2048,2048],FILM=[2048,512]

function groundFloor(b){
 const s=b.part('1階'),t=b.part('1階の文字','ink'),film=b.part('壁の裂け目','film')
 const ring=arc(HUB[0],HUB[1],WALL_IN,0,340,17)
 s.fill(hall,FL,sand,K.floor,[ring]);s.fill(hall,CEIL,dark,K.black,[arc(HUB[0],HUB[1],WALL_OUT,0,340,17)])
 // 口の段差解消と金物の見切り。
 const [f0,f1]=openings.foyer,q=(t,d,y)=>{const p=fromFront(t,d);return [p[0],y,p[1]]}
 s.face([q(f0,0,FL),q(f1,0,FL),q(f1,-.9,.004),q(f0,-.9,.004)],gravel,K.gravel)
 s.face([q(f0,.02,FL+.003),q(f1,.02,FL+.003),q(f1,-.09,FL+.003),q(f0,-.09,FL+.003)],0x8b8d90,K.metal)
 // 廊下側の壁と天井。
 const turn=hall.findIndex(p=>p[1]>14)
 const outer=[...hall.slice(0,turn),[31.08,12.56]].filter((p,i,a)=>i===a.length-1||p[1]<12.56)
 const inner=partition.slice(0,partition.findIndex(p=>p[0]===28.47&&p[1]===12.56)+1)
 s.wall(outer,FL,HALLTOP,clay,K.clay);s.wall(inner,FL,HALLTOP,clay,K.clay)
 s.fill([...outer,...inner.slice().reverse()],HALLTOP,clay,K.clay)
 s.wall([[31.08,12.56],[28.47,12.56]],HALLTOP,CEIL,cave,K.cave)
 s.wall([[28.47,12.56],[28.17,12.56]],FL,CEIL,cave,K.cave)
 // 展示室側の壁。正面の長い壁だけは裂け目で上下に分ける。
 const east=[[31.08,12.56],...hall.slice(turn)],split=east.findIndex(p=>p[0]===19.16)
 s.wall(east.slice(0,split+1),FL,CEIL,cave,K.cave)
 s.wall([...partition.slice(inner.length),partition[0]],FL,CEIL,cave,K.cave)
 const t0=alongFront(...hall.at(-2)),t1=alongFront(...east[split]),d0=.46,rough=(i,k)=>.030*sin(i*2.13+k)+.021*sin(i*4.7+k*2.)+.012*sin(i*9.1+k)
 const cuts=Array.from({length:101},(_,i)=>mix(t0,t1,i/100)),L=14.05,R=27.9
 const gap=(x,i)=>{const w=min(1,max(0,min((x-L)/2.6,(R-x)/2.2))),m=FL+1.79+.035*sin(x*.9);return x<=L||x>=R?[m,m]:[m-.10*w+rough(i,0)*w,m+.11*w+rough(i,3)*w]}
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],c=cuts[i],[al,ah]=gap(a,i-1),[cl,ch]=gap(c,i)
  s.face([q(a,d0,FL),q(c,d0,FL),q(c,d0,cl),q(a,d0,al)],cave,K.cave)
  s.face([q(a,d0,ah),q(c,d0,ch),q(c,d0,CEIL),q(a,d0,CEIL)],cave,K.cave)
  if(ah-al+ch-cl<.002)continue
  for(const [m,n] of [[al,cl],[ah,ch]])s.face([q(a,d0,m),q(c,d0,n),q(c,.35,n),q(a,.35,m)],cave,K.cave)
  const [x,y,w,h]=films.crack,u=z=>x+w*(z-L)/(R-L),Y=z=>y+h*(1-(z-(FL+1.62))/.36)
  const e=[[a,al],[c,cl],[c,ch],[a,ah]].map(([z,y0])=>film.vertex(q(z,.352,y0),[1.35,1.25,1.15],u(z)/2048,Y(y0)/512))
  film.link(e)
 }
 film.finish()
 // 館章と館名。来場者写真の比率を、縦断面図の高さ0.98mに合わせた。
 const west=6.86,mm=.00216,at=(w,y,o=0)=>[west-w,y,4.25+o],Y=c=>FL+2-(c-60)*mm
 const picture=(w,c,r,k)=>t.picture([at(w,Y(c)-r[3]*k,.006),at(w+r[2]*k,Y(c)-r[3]*k,.006),at(w+r[2]*k,Y(c),.006),at(w,Y(c),.006)],r,INK,[.026,.023,.021])
 picture(447*mm,45,ink.logo,mm);picture(-.03,214,ink.garden,mm*.875)
 const cx=.555,cy=Y(293),pr=.302
 for(const [a,i,o,w] of petal){
  const X=cos(a*RAD),Z=-sin(a*RAD),p=(m,n,z)=>at(cx+(X*m-Z*n)*pr,cy+(Z*m+X*n)*pr,z)
  const tip=p(i,0,.012),L0=p(o,w,.008),R0=p(o,-w,.008),mid=p(o*.93,0,.046)
  for(const f of [[tip,L0,mid],[tip,mid,R0],[L0,R0,mid]])s.face(f,0x24262a,K.metal)
 }
 // 展示室の光る題字。高さと行送りは竣工写真で壁高3.94mに対して測った。
 const title=(name,mid,w,top)=>{
  const r=ink[name],h=w*r[3]/r[2],a=[mid-w/2,mid+w/2]
  t.picture([q(a[0],d0+.012,top-h),q(a[1],d0+.012,top-h),q(a[1],d0+.012,top),q(a[0],d0+.012,top)],r,INK,[1.75,1.42,.78])
 }
 title('education',15.4,1.55,FL+3.32);title('innovation',21,1.62,FL+3.32);title('sustainability',27.3,2.12,FL+3.32)
 {const a=hall.findIndex(p=>p[0]===30.33),A=hall[a],B=hall[a+1],l=hypot(B[0]-A[0],B[1]-A[1]),x=[(B[0]-A[0])/l,(B[1]-A[1])/l],r=ink.soil,w=1.9,h=w*r[3]/r[2]
  const p=(m,y)=>[A[0]+x[0]*m-x[1]*.012,y,A[1]+x[1]*m+x[0]*.012]
  t.picture([p(4,3.3-h),p(4-w,3.3-h),p(4-w,3.3),p(4,3.3)],r,INK,[1.75,1.42,.78])}
 // 天井の埋込灯、投影機、北端の黒い帯。
 for(let u=5;u<25.5;u+=1.35)for(const v of [4.98,6.0]){s.disc(u,HALLTOP-.004,v,.052,[3.1,2.65,1.9],K.lamp,14);s.disc(u,HALLTOP-.002,v,.075,0x241f19,K.black,14)}
 for(const [u,v] of [[8.2,7.2],[7.1,8.4]])s.disc(u,HALLTOP-.004,v,.052,[3.1,2.65,1.9],K.lamp,14)
 for(const a of [130,190,250,10,70]){const [u,v]=on(6.1,a);if(inFront(u,v)>1.2&&v>7.6){s.box(u,3.5,v,.42,.17,.5,0x101012,K.metal,[cos(a*RAD),sin(a*RAD)]);s.pipe([u,3.67,v],[u,CEIL,v],.018,0x101012,K.metal);s.disc(u,3.497,v,.05,[.35,.62,.72],K.lamp,10)}}
 s.wall(hall.slice(hall.findIndex(p=>p[0]===25.54),split+turn-1).map(([u,v])=>[u,v-.05]),3.28,3.72,0x0c0c0e,K.black)
 s.finish();t.finish()
}

function exhibits(b){
 const s=b.part('展示台'),t=b.part('展示台の光','ink'),film=b.part('展示の映像','film'),glass=b.part('展示の硝子','clear')
 for(const [cu,cv,h,name] of plinths){
  const at=(a,y,d)=>[cu+a*F[0]+d*F[1],y,cv+a*F[1]-d*F[0]]
  const box=(a,y,d,w,hh,dd,c=acrylic,k=K.glow,turn=0)=>{const p=at(a,0,d),x=[F[0]*cos(turn)+F[1]*sin(turn),F[1]*cos(turn)-F[0]*sin(turn)];s.box(p[0],y,p[2],w,hh,dd,c,k,x,k===K.glow?y-top:0)}
  const tube=(a,c,r,end=r,n=8)=>s.pipe(at(...a),at(...c),r,acrylic,K.glow,n,end,a[1]-top,c[1]-top)
  const show=['turbine','gears','pyramid','monitor'].includes(name),body=show?h-.37:h,top=FL+body
  box(0,FL+.035,0,PLINTH,body-.055,PLINTH,cave,K.plinth);box(0,FL,0,PLINTH-.06,.04,PLINTH-.06,dark,K.black)
  box(0,top-.02,0,PLINTH+.018,.02,PLINTH+.018,dark,K.glass)
  if(show){
   // 黒い天板と底板の間に、斜めの透過面で像を浮かべる箱。
   const y=FL+h
   box(0,y-.035,0,PLINTH,.035,PLINTH,0x0b0b0d,K.metal)
   for(const [a,d] of [[-1,-1],[1,-1]])box(a*(PLINTH/2-.012),top,d*(PLINTH/2-.012),.024,.335,.024,0x0b0b0d,K.metal)
   s.face([at(-.35,top,-.35),at(.35,top,-.35),at(.35,y-.035,-.35),at(-.35,y-.035,-.35)],0x0b0b0d,K.black)
   film.picture([at(-.17,top+.012,.12),at(.17,top+.012,.12),at(.17,y-.05,-.13),at(-.17,y-.05,-.13)],films[name],FILM,name==='monitor'?[1.5,1.5,1.5]:[1.3,1.4,1.45])
   for(const [a,c] of [[[-.355,.355],[.355,.355]],[[-.355,-.355],[-.355,.355]],[[.355,-.355],[.355,.355]]])glass.face([at(a[0],top,a[1]),at(c[0],top,c[1]),at(c[0],y-.035,c[1]),at(a[0],y-.035,a[1])],0xffffff,1)
   s.face([at(-.2,y-.037,-.2),at(.2,y-.037,-.2),at(.2,y-.037,.2),at(-.2,y-.037,.2)],[.55,.72,.78],K.lamp)
   continue
  }
  const plate=ink[name]&&!['name','logo','tag'].includes(name)?ink[name]:ink.plain
  t.picture([at(-.352,top+.004,.352),at(.352,top+.004,.352),at(.352,top+.004,-.352),at(-.352,top+.004,-.352)],plate,INK,[1.5,1.2,.78])
  // 版下の512画素を台の0.704mへ対応させる。
  const px=(x,y)=>[(x-256)*.001375,(y-256)*.001375]
  // 無地の台に載る題。x,yは台の版下での左上。
  const strip=(key,x,y,k=1)=>{const [,,w,h]=ink[key],[a,d]=px(x,y),[c,e]=px(x+w*k,y+h*k);t.picture([at(a,top+.006,e),at(c,top+.006,e),at(c,top+.006,d),at(a,top+.006,d)],ink[key],INK,[1.5,1.2,.78])}
  if(name==='harp'){strip('newcity',150,330,.8);strip('infra',24,468,.95)}
  if(name==='arches')strip('venice',120,400,.8)
  if(name==='cubes'){
   const e=.066
   for(const [i,j,k,p] of [[-1,-1,0,0],[0,-1,0,0],[1,-1,0,0],[-1,0,0,0],[0,0,0,0],[1,0,0,0],[-1,1,0,0],[0,1,0,0],[1,1,0,0],[-1.7,0,1,1],[-.4,-1,1,0],[.6,-.9,1,0],[0,.2,1,0],[1.7,.3,1,1],[.4,1.5,1,1],[-.6,1.2,1,1],[-.5,-.3,2,1],[.5,.2,2,0],[.2,-.9,2,0],[-.2,.7,3,1],[.6,-.4,3,1]])box(i*e*1.02,top+.004+k*e*1.01,j*e*1.02,e,e,e,p?0xcbbde8:0xf6e5cb)
  }else if(name==='harp'){
   // 根元の膨らみから細く立ち上がる、二筋の曲線。
   const c=Array.from({length:15},(_,i)=>{const p=i/14;return [mix(.10,-.15,p**.55)+.02*sin(p*3),top+.012+.36*p**1.25,0]})
   const d=Array.from({length:15},(_,i)=>{const p=i/14;return [mix(-.05,-.15,p),top+.012+.36*p**.86,0]})
   for(let i=1;i<15;i++){tube(c[i-1],c[i],.0105*(1-.5*i/15));tube(d[i-1],d[i],.0095*(1-.5*i/15))}
   tube(c[0],d[0],.0105)
  }else if(name==='arches'){
   for(const [m,r,h0] of [[-.105,.10,.13],[.105,.10,.15],[0,.035,.10]]){let p;for(let i=0;i<=14;i++){const a=PI*i/14,n=[m-r*cos(a),top+.008+h0*sin(a),0];if(p)tube(p,n,.0085);p=n}}
  }else if(name==='panel'){
   // 竣工写真で確認できる、縁のある傾いた板。名称は未読。
   const P=[[-.16,top+.05,.10],[.16,top+.05,.10],[.13,top+.13,-.09],[-.13,top+.13,-.09]].map(p=>at(...p))
   s.face(P,acrylic,K.glow,.06);P.forEach((p,i)=>s.pipe(p,P[(i+1)%4],.008,acrylic,K.glow,6,.008,.04));box(0,top,0,.12,.06,.08)
  }else if(name==='research'){
   for(const [x,y,r,hh] of [[256,256,.108,.036],[142,130,.062,.052],[256,104,.058,.05],[382,140,.062,.054],[424,262,.06,.05],[372,366,.074,.052],[230,410,.066,.05],[110,300,.062,.052]]){const [a,d]=px(x,y);tube([a,top+.003,d],[a,top+hh,d],r,r,24)}
   box(0,top+.036,0,.15,.014,.11,0xd9d4da,K.glow,.5);box(-.005,top+.05,0,.12,.022,.085,0xd9d4da,K.glow,.5);box(.018,top+.072,.006,.055,.03,.05,0xd9d4da,K.glow,.5);box(.018,top+.102,.006,.02,.055,.02,0xd9d4da,K.glow,.5);box(-.05,top+.07,-.01,.013,.05,.013,0xd9d4da,K.glow,.5);box(-.022,top+.07,-.03,.15,.007,.05,0xd9d4da,K.glow,.5)
  }else if(name==='flask'){
   for(const [a,d,m] of [[-.02,.02,1],[.17,-.12,.62],[-.2,-.1,.7]]){tube([a,top+.004,d],[a,top+.105*m,d],.052*m,.018*m,18);tube([a,top+.105*m,d],[a,top+.165*m,d],.018*m,.018*m,16);tube([a,top+.165*m,d],[a,top+.172*m,d],.023*m,.023*m,16)}
  }else if(name==='rail'){
   // 二人掛けの座席と、車窓の画面。
   const seat=(a,d,k)=>{for(const m of [-.038,.038]){box(a+m,top+.004,d,.066,.055,.07);box(a+m,top+.058,d+k*.004,.072,.012,.085)
    s.face([at(a+m-.034,top+.066,d-k*.036),at(a+m+.034,top+.066,d-k*.036),at(a+m+.03,top+.175,d-k*.058),at(a+m-.03,top+.175,d-k*.058)],acrylic,K.glow,[.06,.06,.17,.17])
    s.face([at(a+m-.034,top+.066,d-k*.05),at(a+m+.034,top+.066,d-k*.05),at(a+m+.03,top+.175,d-k*.07),at(a+m-.03,top+.175,d-k*.07)],acrylic,K.glow,[.06,.06,.17,.17])}}
   for(const [a,d,k] of [[-.21,-.14,1],[.02,-.17,-1],[.25,-.14,1],[-.19,.03,-1],[.05,.01,1],[.27,.03,-1],[.09,.16,1]])seat(a,d,k)
   box(0,top,-.325,PLINTH,.5,.05,0x45403c,K.metal)
   for(const m of [-1,1]){const x=m*.17,[X,Yp,W,H]=films.train;film.picture([at(x-.155,top+.13,-.298),at(x+.155,top+.13,-.298),at(x+.155,top+.45,-.298),at(x-.155,top+.45,-.298)],[X+(m>0?W/2:0),Yp,W/2,H],FILM,[1.15,1.15,1.15])
    for(const [p,o] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.face([at(x+p*.156,top+.29+o*.161,-.296),at(x+p*.105,top+.29+o*.161,-.296),at(x+p*.12,top+.29+o*.145,-.296),at(x+p*.14,top+.29+o*.125,-.296),at(x+p*.156,top+.29+o*.108,-.296)],0x45403c,K.metal)}
  }else if(name==='city'){
   const car=(x,y,turn=0)=>{const [a,d]=px(x,y);box(a,top+.004,d,.115,.026,.05,acrylic,K.glow,turn);const p=(m,yy,n)=>at(a+m*cos(turn)+n*sin(turn),top+yy,d+n*cos(turn)-m*sin(turn))
    const lo=[[-.046,-.022],[.036,-.022],[.036,.022],[-.046,.022]],hi=[[-.028,-.018],[.014,-.018],[.014,.018],[-.028,.018]]
    lo.forEach((g,i)=>{const j=(i+1)%4;s.face([p(g[0],.03,g[1]),p(lo[j][0],.03,lo[j][1]),p(hi[j][0],.05,hi[j][1]),p(hi[i][0],.05,hi[i][1])],acrylic,K.glow,[.03,.03,.05,.05])});s.face(hi.map(g=>p(g[0],.05,g[1])),acrylic,K.glow,.05)}
   car(180,372);car(360,346,.12);car(196,112,1.57)
   {const [a,d]=px(358,96);box(a,top+.004,d,.05,.085,.115)}
   {const [a,d]=px(456,206);for(let i=0;i<4;i++)box(a,top+.004,d-.16+i*.107,.036,.044,.104);box(a,top+.004,d-.225,.03,.032,.03);box(a,top+.004,d+.225,.03,.032,.03)}
   for(const x of [168,196,224,252]){const [a,d]=px(x,48);box(a,top+.004,d,.011,.052,.007)}
  }else if(name==='house'){
   // 透明な板で組んだ小住宅。稜線だけが光る。
   const w=.15,d=.105,h0=.15,h1=.205,P=[[-w,0,d],[w,0,d],[w,0,-d],[-w,0,-d],[-w,h0,d],[w,h0,d],[w,h1,-d],[-w,h1,-d],[-w-.03,h0-.012,d+.04],[w+.03,h0-.012,d+.04],[w+.03,h1+.012,-d-.04],[-w-.03,h1+.012,-d-.04]].map(([a,y,e])=>[a,top+.006+y,e])
   for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[0,4],[1,5],[2,6],[3,7],[8,9],[9,10],[10,11],[11,8]])tube(P[i],P[j],.0024,.0024,5)
   tube([0,top+.006,d],[0,top+.006+h0,d],.002,.002,5);tube([0,top+.156,d],[0,top+.211,-d],.002,.002,5)
   for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[8,9,10,11]])glass.face(f.map(i=>at(...P[i])),0xd8e6ee,1)
   let p;for(let i=0;i<=24;i++){const a=i*TAU/24,n=[-.07+.045*cos(a),top+.08+.045*sin(a),d-.004];if(p&&i%12>1)tube(p,n,.006,.006,6);p=n}
   for(const [m,n] of [[[-.062,.125],[-.082,.08]],[[-.082,.08],[-.06,.08]],[[-.06,.08],[-.078,.035]]])tube([m[0],top+m[1],d-.002],[n[0],top+n[1],d-.002],.005,.005,6)
  }else if(name==='craft'){
   // 筆、鑿、木槌。透明な支えで斜めに立つ。
   tube([-.23,top+.012,.06],[-.205,top+.05,.045],.006,.019,12);tube([-.205,top+.05,.045],[-.18,top+.105,.03],.019,.014,12);tube([-.18,top+.105,.03],[-.095,top+.30,-.02],.014,.0025,12)
   tube([-.02,top+.006,.02],[.045,top+.062,0],.003,.007,8);tube([.045,top+.062,0],[.115,top+.125,-.02],.011,.017,12)
   tube([.125,top+.14,-.02],[.225,top+.012,.02],.019,.022,10)
   {const c=at(.115,0,-.02);s.box(c[0],top+.12,c[2],.085,.10,.075,acrylic,K.glow,[F[0]*.94+F[1]*.34,F[1]*.94-F[0]*.34],.12);box(.075,top+.19,-.02,.04,.045,.045)}
   for(const [a,y] of [[-.15,.105],[.07,.075],[.165,.08]]){tube([a+.03,top+.004,0],[a+.03,top+y*.7,0],.0028,.0028,5);tube([a+.03,top+y*.7,0],[a,top+y,0],.0028,.0028,5)}
  }else if(name==='blossom'){
   for(const [x,y,h0] of [[100,90,.10],[100,210,.13],[100,330,.09],[190,150,.15],[190,270,.11],[190,390,.08],[280,210,.12]]){const [a,d]=px(x,y);tube([a,top+.004,d],[a,top+h0,d],.013,.008,8);tube([a,top+h0,d],[a,top+h0+.016,d],.042,.05,6)}
  }else if(name==='easel'){
   // 画架と小さな椅子。
   for(const [m,n] of [[[-.02,.004,.02],[.02,.27,-.03]],[[.12,.004,.02],[.08,.27,-.03]],[[.05,.004,-.10],[.05,.28,-.03]]])tube([m[0],top+m[1],m[2]],[n[0],top+n[1],n[2]],.0085,.0085,6)
   tube([-.02,top+.09,.012],[.12,top+.09,.012],.011);tube([.005,top+.235,-.02],[.095,top+.235,-.02],.0095);box(.05,top+.27,-.03,.025,.03,.02)
   for(const [a,d] of [[-.22,-.04],[-.12,-.04],[-.22,.06],[-.12,.06]])tube([a,top+.004,d],[a,top+.085,d],.007);box(-.17,top+.083,.01,.125,.012,.125)
   for(const a of [-.225,-.115])tube([a,top+.09,-.05],[a-.004,top+.175,-.066],.0075);box(-.17,top+.155,-.063,.125,.026,.012)
  }
 }
 s.finish();t.finish();film.finish();glass.finish()
}

function cylinder(b){
 const s=b.part('円筒の柱と天井'),show=b.part('円筒の映像','show'),roof=8.19
 const strip=(r,a,y0,y1,out)=>{const p=on(r,a),q=on(r,a+20),u=(a+180)/360+(out?2:0),w=u+20/360-.00001;const i=[[p,u,y0],[q,w,y0],[q,w,y1],[p,u,y1]].map(([m,x,y])=>show.vertex([m[0],y,m[1]],[1,1,1],x,y-FL));show.link(i)}
 const head=2.32
 for(const a of facets){
  const mid=a+10,low=doorsLow.includes(mid),high=doorsHigh.includes(mid)
  if(low){strip(WALL_IN,a,FL+head,high?DECK:roof);strip(WALL_OUT,a,FL+head,CEIL,true)}else{strip(WALL_IN,a,FL-.3,high?DECK:roof);strip(WALL_OUT,a,FL,CEIL,true)}
  if(high)strip(WALL_IN,a,DECK+head,roof)
  for(const [yes,y,r] of [[low,FL,WALL_OUT],[high,DECK,SCREEN]])if(yes){
   const A=on(WALL_IN,a),B=on(WALL_IN,a+20),C0=on(r,a),D=on(r,a+20)
   // 敷居は昇降床の縁（36角）まで。
   s.fill([on(STAGE,a),on(STAGE,a+10),on(STAGE,a+20),B,D,C0,A],y,0x2a2724,K.floor)
   s.face([[A[0],y+head,A[1]],[B[0],y+head,B[1]],[D[0],y+head,D[1]],[C0[0],y+head,C0[1]]],dark,K.black)
   for(const [m,n] of [[A,C0],[B,D]])s.face([[m[0],y,m[1]],[n[0],y,n[1]],[n[0],y+head,n[1]],[m[0],y+head,m[1]]],dark,K.black)
  }
 }
 s.fill(arc(HUB[0],HUB[1],WALL_IN,0,340,17),roof,dark,K.black)
 // 昇降床の縁と壁の間から見える、暗い底。
 s.disc(HUB[0],FL-.012,HUB[1],3.42,dark,K.black,36)
 // 60度ごとの二本組の黒い支柱。
 for(let k=0;k<6;k++){const a=100+60*k,x=[-sin(a*RAD),cos(a*RAD)];for(const m of [-.085,.085]){for(const [r,y,h] of [[WALL_IN-.05,FL,8.1],[WALL_OUT+.055,FL,CEIL-FL]]){const p=on(r,a);s.box(p[0]+x[0]*m,y,p[1]+x[1]*m,.07,h,.09,0x0b0b0d,K.metal,x)}}
  const p=on(2.95,a+30);s.box(p[0],7.72,p[1],.34,.17,.42,0x0b0b0d,K.metal,x);s.pipe([p[0],7.89,p[1]],[p[0],roof,p[1]],.02,0x0b0b0d,K.metal)}
 s.finish();show.finish()
 // 昇降する床。手すりは支柱と一緒に動く。
 const m=b.part('昇降する床','solid',[0,0])
 m.disc(HUB[0],0,HUB[1],STAGE,0x5b4c3b,K.floor,36);m.disc(HUB[0],-.22,HUB[1],STAGE,dark,K.black,36)
 for(let i=0;i<36;i++){const p=on(STAGE,i*10),q=on(STAGE,i*10+10);m.face([[p[0],-.22,p[1]],[q[0],-.22,q[1]],[q[0],0,q[1]],[p[0],0,p[1]]],0x141416,K.metal)}
 for(const a of facets){
  if([...doorsLow,...doorsHigh].includes(a+10))continue
  const p=on(3.17,a),q=on(3.17,a+20)
  m.pipe([p[0],1.06,p[1]],[q[0],1.06,q[1]],.021,0x3a3b3e,K.metal);m.pipe([p[0],.12,p[1]],[q[0],.12,q[1]],.01,0x3a3b3e,K.metal)
  for(const w of [p,q])m.pipe([w[0],0,w[1]],[w[0],1.06,w[1]],.016,0x3a3b3e,K.metal)
 }
 const deck=m.finish(),leaves=[]
 // 扉。閉じると円筒の一面になる。
 for(const [list,y,r,level] of [[doorsLow,FL,WALL_OUT,0],[doorsHigh,DECK,SCREEN,1]])for(const d of list){
  const h=on(r,d-10),pivot=place(...h),e=on(r,d+10),i=on(WALL_IN+.02,d-9.6),j=on(WALL_IN+.02,d+9.6)
  const leaf=b.part('扉 '+level+' '+d,'show',pivot),u=(d+170)/360
  const pane=(p,q,out)=>leaf.link([[p,u,0],[q,u+20/360-.00001,0],[q,u+20/360-.00001,head],[p,u,head]].map(([z,x,k])=>leaf.vertex([z[0],y+k,z[1]],[1,1,1],x+(out?2:0),y+k-FL)))
  if(!level)pane(h,e,true)
  const inner=b.part('扉の内 '+level+' '+d,'show',place(...on(WALL_IN+.02,d-9.6)))
  inner.link([[i,u,0],[j,u+20/360-.00001,0],[j,u+20/360-.00001,head],[i,u,head]].map(([z,x,k])=>inner.vertex([z[0],y+k,z[1]],[1,1,1],x,y+k-FL)))
  const set=[]
  if(!level)set.push(leaf.finish())
  else{
   const w=b.part('扉の格子 '+d,'solid',pivot),x=[(e[0]-h[0])/hypot(e[0]-h[0],e[1]-h[1]),(e[1]-h[1])/hypot(e[0]-h[0],e[1]-h[1])],L=hypot(e[0]-h[0],e[1]-h[1])
   w.wall([h,e],y,y+head,0x1c1714,K.black);for(let k=0;k<11;k++){const m=(k+.5)*L/11;w.box(h[0]+x[0]*m,y,h[1]+x[1]*m,.046,head,.05,timber,K.wood,x)}
   set.push(w.finish())
  }
  set.push(inner.finish());leaves.push({set,level,open:1})
 }
 return {deck,leaves}
}

function terrace(b){
 const s=b.part('屋上'),net=b.part('屋上の網','clear'),t=b.part('屋上の札','ink')
 const reach=a=>{const x=cos(a),y=sin(a);return min(...[[F[1],-F[0],inFront(...HUB)-.4],[0,1,HUB[1]-PARAPET],[-29.73/35.456,-19.32/35.456,inEast(...HUB)-PARAPET]].map(([m,n,o])=>{const k=m*x+n*y;return k<-1e-6?-o/k:99}))}
 const p1=frontAt(.4,PARAPET),p2=eastAt(PARAPET,PARAPET),p3=corner(.4,PARAPET),dirs=[...Array.from({length:120},(_,i)=>i*TAU/120),...[p1,p2,p3].map(([u,v])=>(Math.atan2(v-HUB[1],u-HUB[0])+TAU)%TAU)].sort((a,c)=>a-c)
 const rings=[SCREEN-.09,5.65,6.2,6.8,7.4,8.3,99]
 const grid=dirs.map(a=>{const R=reach(a);return rings.map(r=>{const m=min(r,R),u=HUB[0]+m*cos(a),v=HUB[1]+m*sin(a);return s.vertex([u,terraceLevel(u,v),v],gravel,K.deck)})})
 for(let i=0;i<grid.length;i++)for(let j=1;j<rings.length;j++){const a=grid[i],c=grid[(i+1)%grid.length];s.link([a[j-1],a[j],c[j],c[j-1]])}
 // 南西の角で坂へ降りる口。
 s.face([[...at3(frontAt(.4,2.2),EDGE)],[5.2,EDGE,2.2],[5.2,EDGE,PARAPET],at3(p1,EDGE)],gravel,K.deck)
 // 坂の床。
 const [lo,hi]=RAMP,strip=(a,c)=>s.face([a[0],a[1],c[1],c[0]],gravel,K.gravel)
 const S=u=>[[u,southLevel(u),lo],[u,southLevel(u),hi]],E=x=>[at3(fromEast(x,lo),eastLevel(x)),at3(fromEast(x,hi),eastLevel(x))]
 strip([at3(frontAt(.4,lo),EDGE),at3(frontAt(.4,hi),EDGE)],S(south[0]))
 for(let i=1;i<6;i++)strip(S(south[i-1]),S(south[i]))
 const level=southLevel(99),k1=eastAt(lo,lo),k2=eastAt(hi,hi)
 strip(S(south[5]),[at3(k1,level),at3(k2,level)]);strip([at3(k1,level),at3(k2,level)],E(east[0]))
 for(let i=1;i<6;i++)strip(E(east[i-1]),E(east[i]))
 const g1=corner(0,lo),g2=corner(0,hi);strip(E(east[5]),[at3(g1,EXIT),at3(g2,EXIT)])
 // 坂を挟む土の壁。上の柱列はこの壁の上に立つ。
 const floorS=p=>southLevel(p[0])-.02,floorE=p=>eastLevel(alongEast(...p))-.02
 const along=(q,n)=>Array.from({length:n+1},(_,i)=>[mix(q[0][0],q[1][0],i/n),mix(q[0][1],q[1][1],i/n)])
 const marksS=v=>[v===lo?frontAt(.4,lo):[5.2,hi],...south.filter(u=>u>5.2).map(u=>[u,v]),eastAt(v,v)],marksE=e=>[eastAt(e,e),...east.map(x=>fromEast(x,e)),corner(0,e)]
 for(const v of [lo,hi]){s.wall(marksS(v),floorS,TOP,earth,K.epilogue);s.wall(marksE(v),floorE,TOP,earth,K.epilogue)}
 s.wall([[5.2,hi],[5.2,PARAPET]],EDGE-.05,TOP,earth,K.epilogue);s.wall([[5.2,PARAPET],p2,p3],EDGE-.05,TOP,brickTone,K.brick)
 s.wall([frontAt(.4,lo),corner(.4,PARAPET)],EDGE-.05,TOP,brickTone,K.brick)
 // 壁頂。外周0.4m、内側の壁0.38m。
 const cap=(a,c,d,e)=>s.face([a,c,d,e].map(p=>at3(p,TOP)),brickTone,K.brick)
 cap([0,0],[WIDTH,0],eastAt(lo,lo),frontAt(.4,lo));cap([WIDTH,0],[24.9,29.73],corner(.4,lo),eastAt(lo,lo));cap([24.9,29.73],[0,0],frontAt(.4,lo),corner(.4,lo))
 cap([5.2,hi],k2,p2,[5.2,PARAPET]);cap(k2,corner(.4,hi),p3,p2)
 // 出口のまぐさと袖。
 {const a=corner(0,lo),c=corner(0,hi),d=corner(.4,lo),e=corner(.4,hi);s.face([a,c,e,d].map(p=>at3(p,3.25)),brickTone,K.brick);s.wall([d,e],3.25,TOP,clay,K.epilogue)}
 // 坂の両側の手すり。
 const rail=(pts,f)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],l=hypot(a[0]-c[0],a[1]-c[1]);s.pipe(at3(a,f(a)+.88),at3(c,f(c)+.88),.019,steel,K.epilogue);const n=max(1,Math.round(l/1.8));for(let j=0;j<n;j++){const u=mix(a[0],c[0],j/n),v=mix(a[1],c[1],j/n);s.pipe([u,f([u,v]),v],[u,f([u,v])+.88,v],.012,steel,K.epilogue,5)}}}
 rail([[2.6,lo+.09],...south.map(u=>[u,lo+.09]),eastAt(lo+.09,lo+.09)],p=>southLevel(p[0]));rail([[5.4,hi-.09],...south.slice(0,5).map(u=>[u,hi-.09]),[39.5,hi-.09]],p=>southLevel(p[0]))
 rail([eastAt(lo+.09,lo+.09),...east.map(x=>fromEast(x,lo+.09))],p=>eastLevel(alongEast(...p)));rail(east.map(x=>fromEast(x,hi-.09)),p=>eastLevel(alongEast(...p)))
 // 外周の網手すり。断面図の高さ1.15m。
 const fence=(a,c,y=EDGE)=>{net.face([at3(a,y),at3(c,y),at3(c,y+1.15),at3(a,y+1.15)],0xffffff,2);s.pipe(at3(a,y+1.15),at3(c,y+1.15),.014,steel,K.epilogue);for(const p of along([a,c],Math.max(1,Math.round(hypot(a[0]-c[0],a[1]-c[1])/2))))s.pipe(at3(p,y),at3(p,y+1.15),.013,steel,K.epilogue,5)}
 fence(frontAt(.47,.55),corner(.47,PARAPET+.09));fence([5.25,PARAPET+.05],eastAt(PARAPET+.05,PARAPET+.05));fence(eastAt(PARAPET+.05,PARAPET+.05),corner(.47,PARAPET+.05))
 // 縦格子で包んだ円筒。足元は白い線灯。
 for(const a of facets){
  const h=on(SCREEN,a),e=on(SCREEN,a+20),L=hypot(e[0]-h[0],e[1]-h[1]),x=[(e[0]-h[0])/L,(e[1]-h[1])/L],door=doorsHigh.includes(a+10),y=door?DECK+2.32:EDGE-.05
  s.wall([on(SCREEN-.07,a),on(SCREEN-.07,a+20)],y,8.8,0x1c1714,K.black)
  for(let k=0;k<11;k++){const m=(k+.5)*L/11;s.box(h[0]+x[0]*m,door?y:DECK+.05,h[1]+x[1]*m,.046,8.81-(door?y:DECK+.05),.05,timber,K.wood,x)}
  if(!door){const m=on(SCREEN+.035,a+10);s.box(m[0],DECK+.012,m[1],L*.985,.018,.022,[2.5,2.25,1.8],K.lamp,x)}
 }
 // 昇降機と小部屋は木の縦格子で囲む。その外に非常階段の手すり・踏板。
 const slats=(line,y,top,closed)=>{
  s.wall(line,y,top,0x1c1714,K.black,closed)
  for(let i=closed?0:1;i<line.length;i++){const m=line[(i||line.length)-1],n=line[i],L=hypot(n[0]-m[0],n[1]-m[1]),x=[(n[0]-m[0])/L,(n[1]-m[1])/L],N=max(1,Math.round(L/.13));for(let k=0;k<N;k++){const o=(k+.5)*L/N;s.box(m[0]+x[0]*o,y+.05,m[1]+x[1]*o,.046,top-y-.03,.05,timber,K.wood,x)}}
 }
 slats(machine,EDGE,LIFTTOP,true);s.fill(machine,LIFTTOP,0x2a2521,K.black)
 slats(closet,EDGE,EDGE+2.5);s.fill(closet,EDGE+2.5,0x2a2521,K.black)
 {const [a,c,d,e]=stair,y=terraceLevel(12,3.2);for(let i=0;i<21;i++)s.box(c-.16-i*.29,y-.2*(i+1),(d+e)/2,.3,.035,e-d-.06,0x55504a,K.metal);s.wall([[a,d],[a,e],[c,e],[c,d],[a,d]],.9,y,0x4d453c,K.epilogue);for(const [p,q] of [[[a,d],[a,e]],[[a,e],[c,e]]])fence(p,q,y)}
 // 陶のスツール。位置は設計平面図、形と釉は竣工写真。
 for(const [u,v,w,d,a] of stools){
  const y=terraceLevel(u,v),n=22,h=.43,ring=k=>Array.from({length:n},(_,i)=>{const o=i*TAU/n,x=w*k*cos(o),z=d*k*sin(o);return [u+x*cos(a)-z*sin(a),v+x*sin(a)+z*cos(a)]}),A=ring(1),B=ring(.92),c=(u*7+v*3)%2>1?0x0e6f86:0x1d5fa6
  for(let i=0;i<n;i++){const j=(i+1)%n;s.face([at3(A[i],y-.01),at3(A[j],y-.01),at3(B[j],y+h),at3(B[i],y+h)],c,K.glaze,[0,0,1,1])}
  s.face(B.map(p=>at3(p,y+h)),c,K.glaze,.99)
 }
 s.finish();net.finish();t.finish()
}
const at3=(p,y)=>[p[0],y,p[1]]

function columnTag(b,posts){
 // 柱の説明札。設置された柱の特定はできていないため、出口側の最寄りの一本に付ける。
 const goal=on(6.3,-84);let best=posts[0]
 for(const p of posts)if(hypot(p[0]-goal[0],p[1]-goal[1])<hypot(best[0]-goal[0],best[1]-goal[1]))best=p
 if(!best)return
 const a=Math.atan2(HUB[1]-best[1],HUB[0]-best[0]),n=[cos(a),sin(a)],x=[-n[1],n[0]],s=b.part('柱の札'),t=b.part('柱の札の文字','ink'),y=terraceLevel(best[0],best[1])+1.38
 const p=(m,h,o)=>[best[0]+n[0]*o+x[0]*m,y+h,best[1]+n[1]*o+x[1]*m]
 s.face([p(-.1,-.06,.1),p(.1,-.06,.1),p(.1,.06,.1),p(-.1,.06,.1)],0xe8d9bf,K.goods)
 t.picture([p(.096,-.0576,.102),p(-.096,-.0576,.102),p(-.096,.0576,.102),p(.096,.0576,.102)],ink.tag,INK,[.03,.026,.022])
 s.finish();t.finish()
}

function frontage(b){
 const s=b.part('正面まわり'),t=b.part('館名','ink'),q=(x,d,y)=>at3(fromFront(x,d),y)
 // 既存壁の下端0.15mと地盤の間のレンガ。
 const [f0,f1]=openings.foyer
 s.wall([[0,-.004],[WIDTH,-.004]],-.03,.16,brickTone,K.brick);s.wall([[WIDTH+.004,0],[24.905,29.735]],-.03,.16,brickTone,K.brick)
 for(const [a,c] of [[0,f0],[f1,38.779]])s.face([q(a,-.004,-.03),q(c,-.004,-.03),q(c,-.004,.16),q(a,-.004,.16)],brickTone,K.brick)
 // 売店前へ上がる舗装の始まり。27.13mから先は既存の床。
 const a=apronStart,c=27.14,h=apronLevel(27.13)
 s.face([q(a,-.01,.004),q(c,-.01,h),q(c,-APRON,h),q(a,-APRON,.004)],apronTone,K.gravel);s.face([q(a,-APRON,-.03),q(c,-APRON,-.03),q(c,-APRON,h),q(a,-APRON,.004)],apronTone,K.gravel)
 // UZBEKISTAN の自立壁。1階平面図の位置、縦断面図の高さ2.59m。
 const W=[[-3.09,0],[-2.67,0],[8.79,13.6],[8.46,13.86]],top=2.63
 // 塀の面は ext-c-uzbek-front.js が、離れても見える形で持つ。
 const south=alongFront(...W[0]),w=4.43,H=w*ink.name[3]/ink.name[2],left=south+1.65+w
 // 厚みのある金属文字。奥から手前まで同じ字を重ね、手前だけ明るくする。
 for(const [o,k] of [[.012,.012],[.026,.012],[.04,.013],[.055,.055]])t.picture([q(left,-2.41-o,top-.33-H),q(left-w,-2.41-o,top-.33-H),q(left-w,-2.41-o,top-.33),q(left,-2.41-o,top-.33)],ink.name,INK,[k,k*.96,k*.9])
 t.finish()
 // 売店。釉薬タイルの三角の部屋と、弧の壁の飾り棚。
 const ceiling=2.89
 s.fill(shop,SHOP+.004,teal,K.tile);s.fill(shop,ceiling,teal,K.tile)
 const back=shop[7],end=shop[8]
 s.wall(shop.slice(7),SHOP,ceiling,teal,K.tile)
 const line=shop.slice(0,8),lengths=[0];for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 const P=x=>{let i=1;while(i<line.length-1&&lengths[i]<x)i++;const f=(x-lengths[i-1])/(lengths[i]-lengths[i-1]);return [mix(line[i-1][0],line[i][0],f),mix(line[i-1][1],line[i][1],f)]}
 const total=lengths.at(-1),niches=[[.28,.33,.35,.62],[.86,.36,.95,.85],[1.46,.36,.5,.62],[2.04,.38,.98,.95],[2.66,.34,.42,.55],[3.2,.34,1.02,.7]]
 let x=0
 const plain=(a,c,y0=SHOP,y1=ceiling)=>{const n=max(1,Math.ceil((c-a)/.22));s.wall(Array.from({length:n+1},(_,i)=>P(mix(a,c,i/n))),y0,y1,teal,K.tile)}
 niches.forEach(([m,w0,y,h0],i)=>{
  plain(x,m);const a=P(m),c=P(m+w0),n=[(c[1]-a[1]),-(c[0]-a[0])],l=hypot(...n),inward=[n[0]/l*.24,n[1]/l*.24],A=[a[0]+inward[0],a[1]+inward[1]],C=[c[0]+inward[0],c[1]+inward[1]],lo=SHOP+y,hi=lo+h0,blue=0x1389c4
  plain(m,m+w0,SHOP,lo);plain(m,m+w0,hi,ceiling)
  s.wall([a,A,C,c],lo,hi,blue,K.niche);for(const z of [lo,hi])s.face([a,A,C,c].map(p=>at3(p,z)),blue,K.niche)
  const g=[(a[0]+c[0]+A[0]+C[0])/4,(a[1]+c[1]+A[1]+C[1])/4],pot=[0xd8d1bd,0x2d7fa3,0xb86a3a,0xe0c27a,0x3a9a8c,0xc9b8a0][i]
  s.disc(g[0],hi-.004,g[1],.022,[2.6,2.4,2.],K.lamp,10)
  // 棚ごとの陶器：壺・深鉢・皿。
  if(i%3===0){s.pipe([g[0],lo+.002,g[1]],[g[0],lo+.10,g[1]],.035,pot,K.goods,14,.07);s.pipe([g[0],lo+.10,g[1]],[g[0],lo+.21,g[1]],.07,pot,K.goods,14,.025);s.pipe([g[0],lo+.21,g[1]],[g[0],lo+.25,g[1]],.025,pot,K.goods,14,.04)}
  else s.pipe([g[0],lo+.002,g[1]],[g[0],lo+.085,g[1]],.035,pot,K.goods,16,i%3===1?.085:.10)
  x=m+w0
 })
 plain(x,total)
 // 奥の棚とタイル張りの台。
 {const L=hypot(end[0]-back[0],end[1]-back[1]),X=[(end[0]-back[0])/L,(end[1]-back[1])/L],n=[-X[1],X[0]],I=[(back[0]+end[0])/2+n[0],(back[1]+end[1])/2+n[1]],side=inFront(...I)<inFront((back[0]+end[0])/2,(back[1]+end[1])/2)?1:-1,N=[n[0]*side,n[1]*side]
  const at=(m,o)=>[back[0]+X[0]*m+N[0]*o,back[1]+X[1]*m+N[1]*o],box=(m,o,y,w0,h0,d0,col,k)=>{const p=at(m,o);s.box(p[0],SHOP+y,p[1],w0,h0,d0,col,k,X)}
  box(L/2,.21,0,L-.5,.86,.36,teal,K.tile);box(L/2,.21,.86,L-.46,.03,.4,0xd9b98c,K.goods)
  box(L/2,.13,1.36,L-.7,.03,.24,0xd9b98c,K.goods);box(L*.33,.12,1.84,.42,.03,.22,0xd9b98c,K.goods)
  const tone=[0xe9e2d4,0x274f8f,0xb5452f,0xd8b45f,0x2f8f8a,0x6d3f74]
  for(let i=0;i<9;i++)box(.42+i*.075,.17,.89,.05,.16+.03*(i%3),.13,tone[i%6],K.goods)
  for(let i=0;i<5;i++){const p=at(1.25+i*.17,.2);s.pipe([p[0],SHOP+.89,p[1]],[p[0],SHOP+.99,p[1]],.035,tone[(i+2)%6],K.goods,12,.042);for(let k=0;k<4;k++)s.pipe([p[0],SHOP+.98,p[1]],[p[0]+.03*cos(k*2),SHOP+1.13,p[1]+.03*sin(k*2)],.004,0xc79a5c,K.goods,4)}
  for(let i=0;i<6;i++){const p=at(.55+i*.27,.13);s.pipe([p[0],SHOP+1.39,p[1]],[p[0],SHOP+1.45,p[1]],.03,tone[(i*2+1)%6],K.goods,14,.07)}
  const p=at(L*.33,.12);s.pipe([p[0],SHOP+1.87,p[1]],[p[0],SHOP+2.0,p[1]],.045,0xdcd2ac,K.goods,16,.085);s.pipe([p[0],SHOP+2.0,p[1]],[p[0],SHOP+2.17,p[1]],.085,0xdcd2ac,K.goods,16,.028);s.pipe([p[0],SHOP+2.17,p[1]],[p[0],SHOP+2.24,p[1]],.028,0xdcd2ac,K.goods,16,.05)
 }
 for(const [u,v] of [[21.1,25.0],[21.9,25.5],[22.4,25.2],[23.1,25.1],[23.7,24.85],[22.0,24.95]])s.disc(u,ceiling-.004,v,.045,[2.9,2.6,2.1],K.lamp,14)
 // 開口の南側で、青緑のタイルが外壁のレンガへ食い込む。
 let seed=5;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let y=SHOP+.03,i=0;y<ceiling-.02;y+=.0585,i++){
  const l=.12+1.02*rnd()**1.35,z=31.01
  const r=(from,len)=>{const A=q(from,-.013,y),B=q(from-len,-.013,y),d=q(from,.0,y),e=q(from-len,.0,y),up=p=>[p[0],p[1]+.049,p[2]];s.face([A,B,up(B),up(A)],teal,K.tile);s.face([B,e,up(e),up(B)],teal,K.tile);s.face([up(A),up(B),up(e),up(d)],teal,K.tile)}
  r(z,l);if(rnd()>.45)r(z-l-.06-.22*rnd(),.1+.16*rnd())
 }
 s.finish()
}

export function installHall({meshes,light,mobile}){
 const {posts,report}=openShell(meshes)
 const scale=mobile?.5:1,texture=(canvas,wrap)=>{const t=new T.CanvasTexture(canvas);t.flipY=false;t.anisotropy=4;if(wrap)t.wrapS=T.RepeatWrapping;return t}
 const maps={ink:texture(inkSheet(scale)),film:texture(filmSheet(scale)),show:texture(showSheet(scale),true)}
 const mats=materials(light,maps),b=builder(meshes,mats)
 groundFloor(b);exhibits(b);terrace(b);columnTag(b,posts);frontage(b)
 const {deck,leaves}=cylinder(b),lift=stage(),walk=access(posts)
 const interior=Object.entries(b.parts).filter(([n])=>/^(1階|壁の|展示|円筒|昇降|扉)/.test(n)&&!n.startsWith('扉の格子')).map(([,m])=>m)
 deck.position.y=lift.y
 let last=performance.now(),closed=false
 return {
  report,parts:b.parts,lift,posts,
  floor:(x,z,eye)=>walk(x,z,eye,lift),
  update(camera){
   const now=performance.now(),dt=min(.1,max(0,(now-last)/1000));last=now
   const {x,y,z}=camera.position,[u,v]=local(x,z)
   // 外からは口越しの廊下だけが見える。50mより離れたら館内を描かない。
   const near=hypot(u-HUB[0],v-HUB[1])<50&&y<30
   for(const m of interior)m.visible=near
   if(!near){lift.tick(99,FL,0);return}
   lift.tick(hypot(u-HUB[0],v-HUB[1]),y-1.67,dt)
   deck.position.y=lift.y;mats.ride.x=lift.story
   // 床が動く間は四枚とも閉じる。止まっている階の扉だけを外へ開く。
   for(const leaf of leaves){
    const goal=!lift.shut()&&abs(lift.y-(leaf.level?DECK:FL))<.01?1:0
    leaf.open+=(goal-leaf.open)*(1-Math.exp(-3.2*dt))
    if(abs(goal-leaf.open)<.001)leaf.open=goal
    for(const m of leaf.set)m.rotation.y=-1.72*leaf.open
    // 屋上へ開いた扉の内側には映像が当たらない。
    if(leaf.level&&leaf.open>.02)leaf.set[1].visible=false
   }
  },
  dispose(){
   if(closed)return
   closed=true
   for(const t of Object.values(maps)){t.dispose();t.image.width=t.image.height=1}
  }
 }
}
