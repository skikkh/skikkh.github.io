// P28 中国館の内装。平面図で決めた壁・床・斜路に、会期の写真と来場映像で確かめた展示を立体で置く。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {arcs,at,polar,curve,L,R,H,toWorld,toLocal,columns,columnRadius,letterWall,hallLine,drumFloor,upper,spots,seaAxis,peachWall,alcoves,cases,moonLens,cityLens,seaLens,landing,shop,floorP28,inside,gap} from './hall-p28-plan.js'
import {letters,letterArea,letterSize,pictures,pictureArea,disc,discIndex} from './hall-p28-art.js'

const tau=Math.PI*2,rad=Math.PI/180
const oak=[.80,.625,.45],slat=[.75,.55,.375],pale=[.87,.72,.54],dark=[.085,.08,.082],steel=[.5,.5,.5],white=[.93,.92,.89],grey=[.36,.36,.37],bronze=[.265,.275,.165],black=[.02,.02,.024],stone=[.44,.43,.42]
// 面の種別。シェーダーの分岐と同じ番号。
const K={flat:0,board:1,wood:2,floor:3,roof:4,ceiling:5,picture:6,letter:7,bronze:9,moon:10,space:11,city:12,glow:13,disc:14,relief:15,seat:16,flow:17,petal:18}

// 既存屋根の下端を 2.4m×2m で読み取った表（dm）。天井膜はこの0.55m下に置く。
const roofs=[[133,135,137,138,140,142,138,134,131,127,123,120,116,117],[130,132,133,135,137,134,131,132,129,126,118,115,112,114],[125,127,128,129,131,133,130,128,125,122,120,117,114,111],[127,128,129,131,129,128,126,124,122,120,117,114,111,108],[122,123,124,126,124,123,122,121,120,118,115,112,108,105],[117,118,119,121,121,121,121,120,119,116,113,109,106,103],[108,110,112,118,118,119,120,120,117,114,111,107,104,101],[107,108,109,111,117,119,120,119,116,112,109,106,102,99],[103,105,107,109,112,119,121,118,114,111,108,104,101,97],[100,102,106,110,113,117,120,117,113,110,106,103,99,96],[99,101,106,111,115,118,119,116,112,109,105,102,98,95],[99,101,106,112,118,122,119,115,112,108,104,101,97,94],[94,101,108,119,125,122,118,115,111,108,104,100,97,93],[94,101,109,122,125,122,118,114,111,107,104,100,97,93],[94,102,116,124,125,122,118,114,111,107,104,100,96,93],[94,104,118,128,126,122,118,115,111,107,104,100,97,93],[94,105,120,130,126,123,119,115,112,108,104,101,97,93],[95,106,118,131,127,123,119,116,112,109,105,101,98,94],[95,107,119,132,128,124,121,117,113,109,106,102,98,95],[95,108,121,128,129,125,122,118,114,111,107,103,100,96],[96,109,122,134,130,127,123,119,116,112,108,105,101,97],[97,110,128,136,132,128,125,121,117,114,110,106,103,99],[98,111,128,138,134,130,127,123,119,115,112,108,104,101],[99,111,128,139,136,132,128,125,121,118,114,110,107,103],[100,112,128,140,138,134,131,127,123,120,116,113,109,105],[120,125,130,139,141,137,133,130,126,122,119,115,112,108],[120,125,131,139,143,140,136,133,129,125,122,118,114,111],[122,128,134,142,146,143,139,136,132,128,125,121,117,114],[123,129,134,139,141,146,142,139,135,132,128,124,121,117],[122,127,131,133,141,149,146,142,139,135,132,128,124,121],[116,122,128,134,145,151,149,146,142,139,135,132,128,125],[119,125,130,140,145,150,153,150,146,143,139,136,132,129],[124,128,137,141,146,150,154,154,151,147,144,140,137,133],[129,132,140,144,147,151,154,158,155,152,148,145,141,138],[134,137,144,147,150,153,156,158,160,156,153,149,146,143],[140,142,148,151,153,155,157,159,161,157,153,150,147,148],[146,147,149,155,157,158,155,157,158,160,159,155,152,153],[152,153,154,160,161,162,158,159,160,161,162,161,158,159],[159,160,160,161,166,166,162,163,163,164,164,165,164,165]]
export function roofP28(u,v){
 const a=Math.max(0,Math.min(12.999,(u+26)/2)),b=Math.max(0,Math.min(37.999,(v+93.6)/2.4)),i=Math.floor(a),j=Math.floor(b),s=a-i,t=b-j
 return .1*((roofs[j][i]*(1-s)+roofs[j][i+1]*s)*(1-t)+(roofs[j+1][i]*(1-s)+roofs[j+1][i+1]*s)*t)-.55
}

function kit(){
 const pos=[],nor=[],rgb=[],uv=[],part=[],idx=[]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
 function vertex(p,n,c,k,s=0,t=0){
  const [x,z]=toWorld(p[0],p[2])
  pos.push(x,p[1],z);nor.push(.9526*n[0]-.3043*n[2],n[1],.3043*n[0]+.9526*n[2]);rgb.push(c[0],c[1],c[2]);uv.push(s,t);part.push(k)
  return part.length-1
 }
 function face(pts,c,k=0,map,n){
  if(!n){
   n=[0,0,0]
   for(let i=2;i<pts.length;i++){const q=cross(pts[i-1].map((x,j)=>x-pts[0][j]),pts[i].map((x,j)=>x-pts[0][j]));n=n.map((x,j)=>x+q[j])}
   if(Math.hypot(...n)<1e-9)return
   n=unit(n)
  }
  const id=pts.map((p,i)=>vertex(p,n,c,k,...(map?.[i]||[0,0])))
  for(let i=2;i<id.length;i++)idx.push(id[0],id[i-1],id[i])
 }
 // 平面の線を鉛直に立てる。uv は壁沿いの長さと世界の高さ。
 function wall(line,y0,y1,c,k=1,start=0){
  let s=start
  const h=(f,p)=>typeof f==='function'?f(p[0],p[1]):f
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue
   const q=[h(y0,a),h(y0,b),h(y1,b),h(y1,a)]
   face([[a[0],q[0],a[1]],[b[0],q[1],b[1]],[b[0],q[2],b[1]],[a[0],q[3],a[1]]],c,k,[[s,q[0]],[s+l,q[1]],[s+l,q[2]],[s,q[3]]]);s+=l
  }
  return s
 }
 // 画面。line の長さ全体へ、画像の区画を左右反転なしで割り当てる。
 function screen(line,y0,y1,area,k=6,c=[1,1,1],size=[2048,2048],flip=false){
  const lengths=[0];for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const total=lengths.at(-1),[x,y,w,h]=area.map((v,i)=>v/size[i%2])
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],f=t=>x+w*(.004+.992*(flip?1-t:t)),p=f(lengths[i-1]/total),q=f(lengths[i]/total)
   const low=(t,i)=>typeof t==='function'?t(line[i][0],line[i][1]):t
   face([[a[0],low(y0,i-1),a[1]],[b[0],low(y0,i),b[1]],[b[0],low(y1,i),b[1]],[a[0],low(y1,i-1),a[1]]],c,k,[[p,y+h*.996],[q,y+h*.996],[q,y+h*.004],[p,y+h*.004]])
  }
 }
 function plane(poly,y,c,k,down=false){
  const pts=poly.map(p=>new T.Vector2(p[0],p[1]))
  if(pts.length>2&&pts[0].distanceTo(pts.at(-1))<1e-4)pts.pop()
  const id=pts.map(p=>vertex([p.x,typeof y==='function'?y(p.x,p.y):y,p.y],[0,down?-1:1,0],c,k,p.x,p.y))
  for(const t of T.ShapeUtils.triangulateShape(pts,[]))idx.push(id[t[0]],id[t[1]],id[t[2]])
 }
 // 曲がった天井。輪郭を格子ごとに切ってから高さを与える。
 function sheet(poly,y,c,k,step=1.6){
  const us=poly.map(p=>p[0]),vs=poly.map(p=>p[1]),clip=(q,i,b,s)=>{const o=[];for(let j=0;j<q.length;j++){const a=q[j],d=q[(j+1)%q.length],x=(a[i]-b)*s,z=(d[i]-b)*s;if(x>=0)o.push(a);if(x*z<0)o.push(a.map((v,n)=>v+(d[n]-v)*x/(x-z)))}return o}
  for(let u=Math.floor(Math.min(...us)/step)*step;u<Math.max(...us);u+=step){
   const row=clip(clip(poly,0,u,1),0,u+step,-1);if(row.length<3)continue
   for(let v=Math.floor(Math.min(...vs)/step)*step;v<Math.max(...vs);v+=step){
    const q=clip(clip(row,1,v,1),1,v+step,-1)
    if(q.length>2)plane(q,y,c,k,true)
   }
  }
 }
 function box(u,y,v,w,h,d,c,k=0,yaw=0){
  const a=Math.cos(yaw),b=Math.sin(yaw),p=(x,q,z)=>[u+x*w/2*a+z*d/2*b,y+q*h/2,v-x*w/2*b+z*d/2*a]
  for(const [i,j] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){
   const s=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([m,n])=>i===0?p(j,m,n):i===1?p(m,j,n):p(m,n,j))
   const e=i===0?[h,d]:i===1?[w,d]:[w,h]
   face(s,c,k,[[0,0],[e[0],0],[e[0],e[1]],[0,e[1]]])
  }
 }
 function tube(path,r,c,k=0,sides=7){
  let last
  for(let i=0;i<path.length;i++){
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
   const x=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),y=cross(d,x),q=typeof r==='function'?r(i/(path.length-1)):r,row=[]
   for(let j=0;j<sides;j++){const t=j*tau/sides,n=x.map((v,m)=>v*Math.cos(t)+y[m]*Math.sin(t));row.push(vertex(path[i].map((v,m)=>v+n[m]*q),n,c,k,j/sides,i))}
   if(last)for(let j=0;j<sides;j++){const m=(j+1)%sides;idx.push(last[j],last[m],row[j],row[j],last[m],row[m])}
   last=row
  }
 }
 // 回転体。profile は [半径, 高さ]。
 function lathe(u,y,v,profile,c,k=0,sides=24,from=0,to=tau){
  let last
  for(let i=0;i<profile.length;i++){
   const [r,h]=profile[i],a=profile[Math.max(0,i-1)],b=profile[Math.min(profile.length-1,i+1)],nr=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nr,ny)||1,row=[]
   for(let j=0;j<=sides;j++){const t=from+(to-from)*j/sides;row.push(vertex([u+r*Math.sin(t),y+h,v+r*Math.cos(t)],[Math.sin(t)*nr/l,ny/l,Math.cos(t)*nr/l],c,k,j/sides,i/(profile.length-1)))}
   if(last)for(let j=0;j<sides;j++)idx.push(last[j],last[j+1],row[j],row[j],last[j+1],row[j+1])
   last=row
  }
 }
 function ball(u,y,v,r,c,k=0,sides=16,scale=[1,1,1],yaw=0){
  const n=Math.max(5,sides>>1),a=Math.cos(yaw),b=Math.sin(yaw);let last
  for(let i=0;i<=n;i++){
   const p=i*Math.PI/n,row=[]
   for(let j=0;j<=sides;j++){const t=j*tau/sides,q=[Math.sin(p)*Math.sin(t),Math.cos(p),Math.sin(p)*Math.cos(t)],x=q[0]*scale[0]*r,z=q[2]*scale[2]*r,m=unit([q[0]/scale[0],q[1]/scale[1],q[2]/scale[2]]);row.push(vertex([u+x*a+z*b,y+q[1]*scale[1]*r,v-x*b+z*a],[m[0]*a+m[2]*b,m[1],-m[0]*b+m[2]*a],c,k,j/sides,i/n))}
   if(last)for(let j=0;j<sides;j++)idx.push(last[j],last[j+1],row[j],row[j],last[j+1],row[j+1])
   last=row
  }
 }
 function mesh(material,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('part28',new T.Float32BufferAttribute(part,1))
  g.setIndex(part.length>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='P28 '+name;m.userData={group:48,label:''}
  return m
 }
 return {vertex,face,wall,screen,plane,sheet,box,tube,lathe,ball,mesh,get size(){return part.length}}
}

// 帯状の斜路。内外の点列に高さを与え、踏面・側面・裏を閉じる。
function strip(b,p,q,h,c,k,thick=.24,under=dark){
 for(let i=1;i<p.length;i++){
  const a=[p[i-1],q[i-1],q[i],p[i]],y=[h[i-1],h[i-1],h[i],h[i]]
  b.face(a.map((v,j)=>[v[0],y[j],v[1]]),c,k,a.map(v=>[v[0],v[1]]),[0,1,0])
  if(thick)b.face(a.map((v,j)=>[v[0],y[j]-thick,v[1]]),under,0,undefined,[0,-1,0])
 }
 if(thick)for(const line of [p,q])for(let i=1;i<line.length;i++)b.face([[line[i-1][0],h[i-1],line[i-1][1]],[line[i][0],h[i],line[i][1]],[line[i][0],h[i]-thick,line[i][1]],[line[i-1][0],h[i-1]-thick,line[i-1][1]]],slat,K.wood,[[i,1],[i+1,1],[i+1,0],[i,0]])
}
// 竹の竪格子の手すり。line は [u,床の高さ,v]。
function rail(b,line,height=1.12,below=.02,{gap=.115,wide=.04,deep=.055,top=.13,color=slat,cap=pale,second=0}={}){
 const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][2]-line[i-1][2]))
 for(let i=1;i<line.length;i++){
  const p=line[i-1],q=line[i],l=len[i]-len[i-1];if(l<1e-3)continue
  const d=[(q[0]-p[0])/l,(q[2]-p[2])/l],n=[d[1],-d[0]]
  const bar=(y,h,w)=>{const c=(m,s,t)=>{const o=m?q:p;return [o[0]+n[0]*s*w/2,o[1]+y+t*h,o[2]+n[1]*s*w/2]};for(const t of [0,1])b.face([c(0,-1,t),c(1,-1,t),c(1,1,t),c(0,1,t)],cap,K.wood,[[len[i-1],0],[len[i],0],[len[i],w],[len[i-1],w]]);for(const s of [-1,1])b.face([c(0,s,0),c(1,s,0),c(1,s,1),c(0,s,1)],cap,K.wood,[[len[i-1],0],[len[i],0],[len[i],h],[len[i-1],h]])}
  bar(height-.05,.05,top);if(second)bar(second,.04,.045)
  for(let s=Math.ceil(len[i-1]/gap)*gap;s<len[i];s+=gap){
   const t=(s-len[i-1])/l,u=p[0]+d[0]*l*t,v=p[2]+d[1]*l*t,y=p[1]+(q[1]-p[1])*t
   const c=(x,z,h)=>[u+d[0]*x*wide/2+n[0]*z*deep/2,h,v+d[1]*x*wide/2+n[1]*z*deep/2],lo=y-below,hi=y+height-.05
   for(const [x,z,X,Z] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])b.face([c(x,z,lo),c(X,Z,lo),c(X,Z,hi),c(x,z,hi)],color,K.wood,[[s,lo],[s+wide,lo],[s+wide,hi],[s,hi]])
  }
 }
}
const lift=(line,h)=>line.map((p,i)=>[p[0],typeof h==='function'?h(i/(line.length-1),p):h,p[1]])
const offset=(line,d)=>line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [p[0]+y/l*d,p[1]-x/l*d]})
const ang=(c,p)=>polar(c,...p)[0]
const mixes=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))

// 主室の殻。曲面の竹板、太い柱、床、白い膜の天井。
function rooms(b){
 const high=(u,v)=>roofP28(u,v)
 const bays=[['w1',-36,-138,H.one],['w3',-54.5,-107.5,H.one],['w5',-53.5,-148.5,H.one],['w2',116.5,64,H.one],['w4',119.5,38,H.one]]
 for(const [k,a0,a1,y] of bays)b.wall(curve(arcs[k],a0,a1,undefined,2.6),y,high,oak,K.board)
 // 弧の間を渡す直線の壁。2階の扉と正面の扉だけを開ける。既存外壁の面が最大0.3m内側へ出る西は、板を手前に置く。
 const bay=(line,hole)=>{
  for(let i=1;i<line.length;i++){
   const p=line[i-1],q=line[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=hole&&hole.on===i?hole.at.map(o=>((o[0]-p[0])*(q[0]-p[0])+(o[1]-p[1])*(q[1]-p[1]))/l).sort((x,y)=>x-y):null
   if(!t){b.wall([p,q],H.one,high,oak,K.board);continue}
   const g=s=>[p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l],a=Math.max(.02,t[0]),c=Math.min(l-.02,t[1])
   b.wall([p,g(a)],H.one,high,oak,K.board);b.wall([g(c),q],H.one,high,oak,K.board,c);b.wall([g(a),g(c)],hole.top,high,oak,K.board,a);if(hole.low>H.one)b.wall([g(a),g(c)],H.one,hole.low,oak,K.board,a)
   for(const [s,o] of [[a,hole.at[0]],[c,hole.at[1]]]){const e=g(s),d=hole.at.reduce((m,z)=>Math.hypot(z[0]-e[0],z[1]-e[1])<Math.hypot(m[0]-e[0],m[1]-e[1])?z:m,o);b.wall([e,d],hole.low,hole.top,pale,K.wood)}
  }
 }
 {const e=(p,d,s)=>[p[0]+d[0]*s,p[1]+d[1]*s],a=R(590,500),c=R(488,535),l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[(a[1]-c[1])/l*.31,(c[0]-a[0])/l*.31],s=n[0]*(R(560,400)[0]-a[0])+n[1]*(R(560,400)[1]-a[1])>0?1:-1,m=p=>[p[0]+n[0]*s,p[1]+n[1]*s]
  bay([at(arcs.w1,-138),m(a),m(c),at(arcs.w3,-54.5)],{on:2,at:[e([-18.07,-27.67],[.297,.955],1),e([-18.07,-27.67],[.297,.955],3.26)],low:H.out,top:9.74})
  bay([at(arcs.w3,-107.5),L(1246,566),L(1182,530),at(arcs.w5,-53.5)],{on:2,at:[e([-19.04,-48.41],[-.541,.841],-.05),e([-19.04,-48.41],[-.541,.841],1.42)],low:H.west,top:9.4})
  bay([at(arcs.w5,-148.5),L(690,404)]);bay([L(622,266),at(arcs.w6,126)]);bay([at(arcs.w2,64),letterWall[0]]);bay([R(400,312),at(arcs.w2,116.5)])
  bay([letterWall.at(-1),R(985,441),R(1160,441),at(arcs.w1,-36)],{on:2,at:[[-14.61,-6.1],[-14.61,-3.29]],low:H.one,top:3.14})}
 // 北室の東壁は、1本目の斜路が外側へ抜ける所だけ開く。
 const w6=arcs.w6,open=[43,52.5]
 b.wall(curve(w6,127,open[1],undefined,2.6),H.one,high,oak,K.board)
 const lintel=curve(w6,open[1],open[0],undefined,2.6)
 b.wall(lintel,3.98,high,oak,K.board,20);b.wall(lintel,H.one,H.a-.24,oak,K.board,20)
 // 東側の柱間。下は閉じ、4.40m以上は上の斜路が交差する。
 b.wall([L(988,308),L(1078,248)],H.one,H.a-.24,oak,K.board);b.wall([L(988,308),L(1078,248)],6.42,high,oak,K.board)
 b.wall([at(arcs.w4,38),R(345,345),R(400,312)],H.one,H.mid-.3,oak,K.board);b.wall([at(arcs.w4,38),R(345,345),R(400,312)],6.35,high,oak,K.board)
 for(const [u,v] of columns.slice(0,14)){
  const line=[];for(let i=0;i<=20;i++)line.push([u+columnRadius*Math.sin(i*tau/20),v+columnRadius*Math.cos(i*tau/20)])
  // 外壁の外へ出る側は既存の柱に任せ、室内から見える面だけを張る。
  for(let i=1;i<line.length;i++){const m=[(line[i-1][0]+line[i][0])/2,(line[i-1][1]+line[i][1])/2];if((v<-10||m[0]<-14.72)&&[hallLine,drumFloor].some(p=>inside(p,...m)||gap(p,...m)<.12))b.wall([line[i-1],line[i]],v<-69?H.drum-.5:H.one,high,oak,K.board,(i-1)*columnRadius*tau/20)}
 }
 b.wall(letterWall,H.one,high,[.77,.59,.415],K.board)
 // 殻に使った輪郭の1階床と、外の舗装につながる敷居。
 b.plane(hallLine,H.one+.006,[.31,.27,.255],K.floor)
 strip(b,[[-12.5,-3.42],[-14.45,-3.42],[-15.3,-3.42]],[[-12.5,-5.98],[-14.45,-5.98],[-15.3,-5.98]],[.012,H.one+.004,H.one+.004],[.3,.29,.28],K.floor,.2)
 for(const v of [-3.28,-6.1])b.box(-14.6,1.68,v,.28,2.96,.09,[.11,.105,.1])
 b.box(-14.6,3.18,-4.69,.28,.1,2.9,[.11,.105,.1])
 // 天井の膜。北の円形棟は2階の部屋ごとに別の天井を持つ。
 b.sheet(hallLine,high,white,K.roof)
 // 円形棟1階の床と3段、扇形の壁。立入先の扉は閉じて見える。
 const low=curve(arcs.low,48,132,undefined,6)
 b.plane([...curve(arcs.drumEdge,154.8,202,10.02),L(690,428),L(672,442),L(594,450),...curve(arcs.low,118,52,undefined,6),L(560,196),L(604,236)],H.drum,[.31,.27,.255],K.floor)
 for(let i=0;i<3;i++){const a=curve(arcs.drumEdge,156,201,9.2+i*.3,5),c=curve(arcs.drumEdge,156,201,9.5+i*.3,5),y=H.one+.17*(i+1);b.wall(a,y-.17,y,[.38,.34,.31],0);strip(b,a,c,a.map(()=>y),[.36,.32,.3],K.floor,0);const e=curve(arcs.drumEdge,156,201,9.24+i*.3,5),g=curve(arcs.drumEdge,156,201,9.28+i*.3,5);strip(b,e,g,e.map(()=>y+.004),[.85,.66,.12],K.flat,0)}
 b.wall(low,H.drum,4.7,[.80,.545,.31],K.board)
 b.wall([L(600,226),L(556,186)],H.drum,4.7,oak,K.board);b.plane([L(560,190),L(604,236),...curve(arcs.drumEdge,154.8,202),L(690,428),L(594,450),L(528,470),L(500,330)],4.7,white,K.ceiling,true)
}
// 1本目から4本目までの斜路と、3.20mの回廊。
function climbs(b){
 const a=arcs.aMid,A=curve(a,121,43.6,undefined,2.4),h=A.map(p=>mixes(H.drum,H.a,(120-polar(a,...p)[0])/58)),ground=[.235,.21,.205]
 const inner=curve(a,121,43.6,7.12,2.4),outer=curve(a,121,43.6,10.32,2.4)
 strip(b,inner,outer,h,ground,K.floor,.26,[.2,.15,.1])
 rail(b,curve(a,121,52,7.2,2.4).map((p,i)=>[p[0],h[i],p[1]]),1.12,.42,{second:.78,top:.2})
 rail(b,curve(a,121,59,9.1,2.4).map((p,i)=>[p[0],h[i],p[1]]),1.12,.02,{second:.78,top:.2,color:[.33,.205,.125]})
 rail(b,curve(a,121,53.6,10.24,2.4).map((p,i)=>[p[0],h[i],p[1]]),1.05,.02,{second:.78,color:[.26,.17,.11]})
 b.wall(curve(a,118,43.6,7.12,2.4),H.one,(u,v)=>mixes(H.drum,H.a,(120-polar(a,u,v)[0])/58)-.26,slat,K.wood)
 const end=[at(a,43.6,7.12),at(a,43.6,10.32)];rail(b,lift(end,H.a),1.12,.3,{second:.78})
 // 外側へ抜ける踊り場。
 b.plane([at(a,52.6,10.2),at(a,52.6,11.9),L(985,176),L(1052,152),L(1052,236),L(990,290),at(a,44,12.6),at(a,44,10.2)],H.a-.004,ground,K.floor)
 b.wall([L(985,176),L(1052,152)],H.a,3.95,[.12,.11,.11],0);b.wall([L(1052,236),L(1000,284)],H.a,3.95,oak,K.board);b.wall([at(a,52.6,11.9),L(985,176)],H.a,3.95,oak,K.board)
 // 2本目。右の竹板に浮き彫り、左の曲面に水墨の影絵。
 const c=arcs.w4o,B=[],Bo=[],hb=[],o=arcs.bOut
 for(let q=130;q>=36;q-=2){const t=at(c,q,19),w=polar(o,...t)[0];B.push(at(c,q,15.7));Bo.push(at(o,w,19.2));hb.push(mixes(H.a,H.mid,(110-q)/63))}
 strip(b,B,Bo,hb,[.15,.135,.135],K.floor,.24)
 const roofB=hb.map((y,i)=>Math.min(y+2.95,i<16?3.95:9))
 for(let i=1;i<B.length;i++){
  b.face([[B[i-1][0],hb[i-1],B[i-1][1]],[B[i][0],hb[i],B[i][1]],[B[i][0],roofB[i],B[i][1]],[B[i-1][0],roofB[i-1],B[i-1][1]]],pale,K.board,[[i*.55,hb[i]],[i*.55+.55,hb[i]],[i*.55+.55,roofB[i]],[i*.55,roofB[i-1]]])
  b.face([[B[i-1][0],roofB[i-1],B[i-1][1]],[B[i][0],roofB[i],B[i][1]],[Bo[i][0],roofB[i],Bo[i][1]],[Bo[i-1][0],roofB[i-1],Bo[i-1][1]]],black,0)
 }
 b.wall(Bo,(u,v)=>mixes(H.a,H.mid,(110-ang(c,[u,v]))/63)-.24,(u,v)=>mixes(H.a,H.mid,(110-ang(c,[u,v]))/63)+.118,[.1,.1,.105],0)
 const from=8,wide=Bo.slice(from,-5),yh=hb.slice(from,-5),x=pictureArea.ink.map(v=>v/2048)
 b.wall(Bo.slice(0,from+1),H.a-.02,3.95,[.1,.1,.105],0)
 for(let i=1;i<wide.length;i++){const p=x[0]+x[2]*(i-1)/(wide.length-1),q=x[0]+x[2]*i/(wide.length-1);b.face([[wide[i-1][0],yh[i-1]+.12,wide[i-1][1]],[wide[i][0],yh[i]+.12,wide[i][1]],[wide[i][0],yh[i]+2.8,wide[i][1]],[wide[i-1][0],yh[i-1]+2.8,wide[i-1][1]]],[.94,.97,.96],K.picture,[[p,x[1]+x[3]*.99],[q,x[1]+x[3]*.99],[q,x[1]+.002],[p,x[1]+.002]])}
 b.wall(Bo.slice(-6),H.mid,7,oak,K.board)
 for(let i=3;i<wide.length;i+=5){const p=wide[i],d=[c[0]-p[0],c[1]-p[1]],l=Math.hypot(...d);b.ball(p[0]+d[0]/l*.16,yh[i]+.04,p[1]+d[1]/l*.16,.05,[1.7,1.1,.45],K.glow,8,[1,.5,1])}
 // 170017。浮き彫りの下は黒い竪目の腰壁と淡い木の笠木で、その手前に一本手すりが付く。
 {const f=B.slice(3,-3),y=hb.slice(3,-3),a=f.map(p=>at(c,polar(c,...p)[0],15.9)),e=f.map(p=>at(c,polar(c,...p)[0],15.98));for(let i=1;i<a.length;i++)b.face([[a[i-1][0],y[i-1],a[i-1][1]],[a[i][0],y[i],a[i][1]],[a[i][0],y[i]+.92,a[i][1]],[a[i-1][0],y[i-1]+.92,a[i-1][1]]],[.1,.085,.08],K.wood,[[i*.55,0],[i*.55+.55,0],[i*.55+.55,.92],[i*.55,.92]]);strip(b,f,e,y.map(v=>v+.97),pale,K.wood,.05)}
 b.tube(B.slice(4,-4).map((p,i)=>{const q=polar(c,...p);const t=at(c,q[0],16.07);return [t[0],hb[i+4]+.8,t[1]]}),.026,pale,K.wood,8)
 for(let i=5;i<B.length-6;i+=4){const p=at(c,130-2*i,17.1),y=roofB[i];b.box(p[0],y-.12,p[1],.1,.18,.1,[.05,.05,.05]);b.lathe(p[0],y-.36,p[1],[[.05,.2],[.065,0]],[.07,.07,.07],0,10);b.ball(p[0],y-.36,p[1],.05,[1.6,1.35,.95],K.glow,8,[1,.3,1])}
 // 会期写真170017・171146と映像8:50〜9:15の並び。船、僧、寺、樹、向き合う人物、碑。
 const person=(q,y,s=1,turn=0,bald=false)=>{const p=at(c,q,15.72);const yaw=q*rad;b.ball(p[0],y+1.53*s,p[1],.15*s,[.72,.56,.37],K.relief,14,[.9,1.2,.85],yaw);if(!bald)b.ball(p[0],y+1.6*s,p[1],.155*s,[.66,.5,.32],K.relief,12,[.95,.9,.7],yaw);b.ball(p[0],y+1.02*s,p[1],.36*s,[.72,.56,.37],K.relief,16,[.72,1.22,.36],yaw);for(const m of [-1,1]){const r=at(c,q+m*.72*s,15.72);b.ball(r[0],y+.98*s,r[1],.13*s,[.7,.54,.35],K.relief,10,[.8,2.4,.8],yaw)}if(turn){const r=at(c,q+turn*1.3*s,15.8);b.ball(r[0],y+.98*s,r[1],.1*s,[.72,.56,.37],K.relief,10,[3,.8,.8],yaw)}}
 const yb=q=>mixes(H.a,H.mid,(110-q)/63)
 {const q=101,y=yb(q)+1.24,p=[];for(let i=0;i<=18;i++){const t=i/9-1,g=at(c,q+t*5.4,15.72+.12*(1-t*t));p.push([g[0],y+.34*t*t*t*t+.12*t*t,g[1]])}b.tube(p,t=>.05+.2*Math.sin(Math.PI*t),[.7,.54,.35],K.relief,9);for(const m of [-2.2,.6]){const g=at(c,q+m,15.76);b.box(g[0],y+.55,g[1],.95,.42,.12,[.68,.52,.33],K.relief,q*rad);b.box(g[0],y+.82,g[1],1.25,.1,.16,[.72,.56,.37],K.relief,q*rad);b.box(g[0],y+1.3,g[1],.05,.95,.07,[.7,.54,.35],K.relief,q*rad)}}
 person(92,yb(92)-.08,.98,0,true)
 {const q=86,y=yb(q)+.38;for(let i=0;i<3;i++){const g=at(c,q,15.74);b.box(g[0],y+.85+.34*i,g[1],1.5-.3*i,.09,.14,[.72,.56,.37],K.relief,q*rad);b.box(g[0],y+.68+.34*i,g[1],1.05-.25*i,.28,.1,[.66,.5,.32],K.relief,q*rad)}}
 {const q=79,y=yb(q),g=at(c,q,15.72);b.tube([[g[0],y+.5,g[1]],[g[0],y+1.1,g[1]],[g[0]+.06,y+1.6,g[1]]],.07,[.68,.52,.33],K.relief,8);for(let i=0;i<9;i++){const r=at(c,q+(i%3-1)*1.3,15.76);b.ball(r[0],y+1.35+.23*(i/3|0),r[1],.24,[.72,.56,.37],K.relief,9,[1,.7,.4],q*rad)}}
 person(72.5,yb(72.5),1,-1);person(69.6,yb(69.6),1,1);person(63.4,yb(63.4),.96);person(61.6,yb(61.6),1);person(59.8,yb(59.8),.95)
 {const q=54.5,y=yb(q),s=new Array(15).fill(0).map((_,i)=>{const t=i/14*tau;return at(c,q+Math.sin(t)*2.1*(1+.08*Math.sin(3*t)),15.84).concat(y+1.35+Math.cos(t)*.82*(1+.06*Math.cos(5*t)))});b.face(s.map(p=>[p[0],p[2],p[1]]),[.76,.63,.42],K.relief);for(let i=1;i<s.length;i++){const p=s[i-1],r=s[i],m=at(c,polar(c,p[0],p[1])[0],15.7),n=at(c,polar(c,r[0],r[1])[0],15.7);b.face([[p[0],p[2],p[1]],[r[0],r[2],r[1]],[n[0],r[2],n[1]],[m[0],p[2],m[1]]],[.6,.47,.3],K.relief)}}
 // 会期写真で読めた浮き彫りの木の名札。角を落とした縦長の板に濃い字。像の左上に付く。
 for(const [name,q,v,h] of [['ganjin',89.6,1.52,.36],['konosuke',67.9,1.78,.4],['deng',71.35,1.86,.3]]){
  const w=.1,e=.022,y=yb(q)+v,o=[[-w/2,-h/2+e],[-w/2+e,-h/2],[w/2-e,-h/2],[w/2,-h/2+e],[w/2,h/2-e],[w/2-e,h/2],[-w/2+e,h/2],[-w/2,h/2-e]],pt=([x,t],r)=>{const g=at(c,q+x/r/rad,r);return [g[0],y+t,g[1]]}
  b.face(o.map(p=>pt(p,15.725)).reverse(),[.86,.72,.52],K.relief);for(let i=0;i<8;i++){const p=o[i],r=o[(i+1)%8];b.face([pt(p,15.7),pt(r,15.7),pt(r,15.725),pt(p,15.725)],[.7,.55,.37],K.relief)}
  const H2=name==='ganjin'?.33:name==='konosuke'?.36:.3,t=H2/8/15.728/rad;b.screen([at(c,q-t,15.728),at(c,q+t,15.728)],y-H2/2,y+H2/2,letterArea[name],K.letter,[.1,.08,.07],letterSize)
 }
 // 3.20m の回廊。下の1階を見下ろす縁に手すり。
 const oo=curve(arcs.midOut,34,12.6,22.15,2),ii=curve(arcs.midIn,38,-8,11.7,3)
 const deck=[...oo,...curve(arcs.w3,-56,-66,16.7),...ii.slice().reverse(),at(arcs.w4,60,11.35),at(arcs.w4,60,12.75),...curve(arcs.w4,58,38,12.75)]
 b.plane(deck,H.mid,[.2,.18,.175],K.floor);b.plane(deck,H.mid-.3,[.72,.6,.46],K.ceiling,true)
 rail(b,lift(oo,H.mid),1.12,.34,{second:.78,top:.2});rail(b,lift(ii,H.mid),1.12,.34,{second:.78,top:.2})
 // 3本目。下から見上げる竪格子の帯。
 const C=curve(arcs.w4,60,141,12.76,2.4),Ci=C.map(p=>{const q=polar(arcs.cIn,...p)[0];return at(arcs.cIn,q,11.03)}),hc=C.map(p=>mixes(H.mid,H.c,(polar(arcs.w4,...p)[0]-60)/57))
 strip(b,Ci,C,hc,[.2,.18,.175],K.floor,.3,[.5,.34,.2]);rail(b,Ci.map((p,i)=>[p[0],hc[i],p[1]]),1.85,.42,{second:1.05,top:.09,gap:.13})
 // 交差部の踊り場と4本目。
 const cross=[L(1002,356),L(1050,326),L(1078,300),L(1056,222),L(1030,190),L(975,196),L(1000,270),L(1008,300)]
 b.plane(cross,H.c-.002,[.2,.18,.175],K.floor);b.plane(cross,H.c-.28,black,0,true)
 rail(b,lift([L(1002,356),L(1012,318)],H.c),1.12,.3,{second:.78})
 const d=arcs.w6o,D=[],Do=[],hd=[];for(let q=43;q<=124;q+=2.25){const w=polar(arcs.dOut,...at(d,q,15))[0];D.push(at(d,q,13.02));Do.push(at(arcs.dOut,w,15.1));hd.push(mixes(H.c,H.ring,(q-50)/70))}
 strip(b,D,Do,hd,[.2,.18,.175],K.floor,.26)
 for(const line of [D,Do])for(let i=1;i<line.length;i++)b.face([[line[i-1][0],hd[i-1],line[i-1][1]],[line[i][0],hd[i],line[i][1]],[line[i][0],hd[i]+2.85,line[i][1]],[line[i-1][0],hd[i-1]+2.85,line[i-1][1]]],line===D?pale:[.82,.76,.67],line===D?K.board:0,[[i*.56,0],[i*.56+.56,0],[i*.56+.56,2.85],[i*.56,2.85]])
 for(let i=1;i<D.length;i++)b.face([[D[i-1][0],hd[i-1]+2.85,D[i-1][1]],[D[i][0],hd[i]+2.85,D[i][1]],[Do[i][0],hd[i]+2.85,Do[i][1]],[Do[i-1][0],hd[i-1]+2.85,Do[i-1][1]]],white,K.ceiling)
 b.tube(D.slice(2,-2).map((p,i)=>{const t=at(d,polar(d,...p)[0],13.16);return [t[0],hd[i+2]+.86,t[1]]}),.028,pale,K.wood,8)
}

// 1階。歓迎の映像、文字の滝、展示ケース、画巻、節気の円盤、青銅器、二つの遺跡、自然の三基。
function first(b,g){
 const greet=arcs.greet,[gu,gv]=greet
 // 迎えの壁は端へ向けて少し高くなる。背面は小さな展示窓が6つ並ぶ低い曲面。
 const top=q=>H.one+3.35+.55*Math.abs((q-168)/68)**1.6,cells=[108,151],low=1.12,high=1.86
 const back=curve(greet,100,236,4.54,2.2),front=curve(greet,100,236,3.53,2.2)
 for(let i=1;i<front.length;i++){
  const q0=100+136*(i-1)/(front.length-1),q1=100+136*i/(front.length-1),t=[top(q0),top(q1)]
  const p=(r,q)=>at(greet,q,r),f=(r,y0,y1)=>b.face([[p(r,q0)[0],y0[0],p(r,q0)[1]],[p(r,q1)[0],y0[1],p(r,q1)[1]],[p(r,q1)[0],y1[1],p(r,q1)[1]],[p(r,q0)[0],y1[0],p(r,q0)[1]]],oak,K.wood,[[q0*.08,y0[0]],[q1*.08,y0[1]],[q1*.08,y1[1]],[q0*.08,y1[0]]])
  f(3.53,[H.one,H.one],t)
  const m=(q0+q1)/2
  if(m>cells[0]&&m<cells[1]){f(4.54,[H.one,H.one],[low,low]);f(4.54,[high,high],t)}else f(4.54,[H.one,H.one],t)
  const a=p(3.53,q0),c=p(3.53,q1),d=p(4.54,q1),e=p(4.54,q0);b.face([[a[0],t[0],a[1]],[c[0],t[1],c[1]],[d[0],t[1],d[1]],[e[0],t[0],e[1]]],pale,K.wood,[[0,0],[1,0],[1,1],[0,1]])
 }
 for(const q of [100,236]){const a=at(greet,q,3.53),c=at(greet,q,4.54);b.wall([a,c],H.one,top(q),oak,K.wood)}
 b.screen(curve(greet,197,139,3.49,2),H.one+.95,H.one+2.62,pictureArea.greet,K.picture,[1,1,1],undefined,false)
 for(let i=0;i<6;i++){
  const q0=cells[0]+(cells[1]-cells[0])*i/6+.5,q1=cells[0]+(cells[1]-cells[0])*(i+1)/6-.5,line=curve(greet,q0,q1,4.02,2.4),out=curve(greet,q0,q1,4.55,2.4)
  b.wall(line,low,high,[.95,.83,.5],K.glow);strip(b,line,out,line.map(()=>low),[.8,.74,.6],0,0);strip(b,line,out,line.map(()=>high),[1.25,1.1,.8],K.glow,0)
  for(const q of [q0,q1])b.wall([at(greet,q,4.02),at(greet,q,4.55)],low,high,[.3,.2,.12],0)
  g.wall(out,low,high,[.7,.8,.8],0)
  const m=(q0+q1)/2,p=at(greet,m,4.24);b.box(p[0],low+.09,p[1],.44,.18,.26,[.82,.8,.74],0,m*rad)
  // 会期写真で読めた展示の題。白い奥の壁の上に濃い明朝で入る。左に尊、右に詔版。
  const title=i===2?['hezun',-1.5,.075]:i===3?['edict',0,.28]:0
  if(title){const A=letterArea[title[0]],h=title[2]*A[3]/A[2],t=title[2]/2/4.03/rad;b.screen(curve(greet,m+title[1]-t,m+title[1]+t,4.03,1),high-.05-h,high-.05,A,K.letter,[.12,.1,.1],letterSize)}
  if(i%2)b.box(p[0],low+.38,p[1],.2,.34,.05,[.16,.17,.13],K.bronze,m*rad);else b.lathe(p[0],low+.18,p[1],[[0,0],[.11,.02],[.13,.16],[.07,.24],[.09,.3]],[.32,.28,.18],K.bronze,12)
 }
 // 文字の滝。黒地を捨てるので木の壁面だけが残る。
 const text=offset(letterWall,-.03),A=letterArea.poem;b.screen(text.slice(1),H.one+.05,H.one+7.6,A,K.letter,[1,1,1],letterSize)
 b.screen([text[0],text[1]],H.one+.4,H.one+6.4,[0,0,256,1024],K.letter,[.9,.95,1],letterSize)
 // 床を北へ流れる字。平面図の流線に沿って二列。
 const G=letterArea.glyph.map((v,i)=>v/letterSize[i%2])
 for(const line of [[R(940,392),R(860,368),R(770,386),R(690,374),R(610,350),R(545,392),R(440,420),R(330,470)],[R(936,350),R(850,340),R(760,352),R(680,338),R(608,330),R(560,340)]]){
  let s=0
  for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*.62,-(q[0]-p[0])/l*.62],y=H.one+.014;b.face([[p[0]-n[0],y,p[1]-n[1]],[q[0]-n[0],y,q[1]-n[1]],[q[0]+n[0],y,q[1]+n[1]],[p[0]+n[0],y,p[1]+n[1]]],[.8,.86,.95],K.flow,[[s,0],[s+l,0],[s+l,1],[s,1]],[0,1,0]);s+=l}
 }
 // 長い画巻。下の台は山形に切った金属板と細い水車の縁取り。
 const sc=curve(arcs.w1,-129,-82,13.26,2);b.screen(sc,H.one+.95,H.one+4.35,pictureArea.scroll,K.picture,[1,1,1],undefined,true)
 const ledge=curve(arcs.w1,-131,-80,12.72,3),wallSide=curve(arcs.w1,-131,-80,13.4,3);strip(b,ledge,wallSide,ledge.map(()=>H.one+.78),pale,K.wood,.78);b.wall(curve(arcs.w1,-131,-80,13.2,3),H.one+4.35,H.one+4.75,[.42,.31,.2],K.wood)
 for(let i=0;i<16;i++){const q=-129.5+i*3.2,p=at(arcs.w1,q,12.98),r=at(arcs.w1,q+3.1,12.98),m=at(arcs.w1,q+1.5,12.98);b.face([[p[0],H.one+.79,p[1]],[r[0],H.one+.79,r[1]],[m[0],H.one+1.05+.13*(i%3),m[1]]],i%2?[.52,.41,.24]:[.32,.24,.36],0);const t=at(arcs.w1,q+1.2,13.05);for(let j=0;j<3;j++)b.ball(t[0],H.one+4.46+.09*(j%2),t[1],.2+.05*j,[.6,.5,.33],0,10,[1.25,.6,.12],(q+j*1.1)*rad)}
 // 直径9mの円盤。下端を前へ出し、図の楕円の奥行3mに合わせて壁へ寄りかからせる。
 {const [u,v]=spots.disc,r=4.35,tilt=Math.asin(3/9.3),n=[-Math.cos(tilt),Math.sin(tilt)],cy=H.one+.03+(r+.36)*Math.cos(tilt)
  const p=(x,y,o=0)=>[u+Math.sin(tilt)*y+n[0]*o,cy+Math.cos(tilt)*y+n[1]*o,v+x],m=64
  for(let i=0;i<m;i++){
   const a=i*tau/m,c=(i+1)*tau/m,q=(a,k,o)=>p(Math.sin(a)*k,Math.cos(a)*k,o)
   b.face([p(0,0,.02),q(a,r,.02),q(c,r,.02)],[1,1,1],K.disc,[[.5,.5],[.5+.495*Math.sin(a),.5-.495*Math.cos(a)],[.5+.495*Math.sin(c),.5-.495*Math.cos(c)]])
   for(const [k0,o0,k1,o1] of [[r,.02,r,.16],[r,.16,r+.36,.16],[r+.36,.16,r+.36,-.36],[r+.36,-.36,0,-.36]])b.face([q(a,k0,o0),q(c,k0,o0),q(c,k1,o1),q(a,k1,o1)],pale,K.wood,[[a*r,0],[c*r,0],[c*r,.4],[a*r,.4]])
  }
  for(const x of [-2.2,2.2])b.box(u+.7,H.one+1.1,v+x,1.6,.12,.12,[.2,.17,.13])
 }
 // 円盤脇の換気口と、低い展示ケース。
 for(let i=0;i<4;i++){const p=at(arcs.w2,88+i*2.1,18.8);b.box(p[0],10.9,p[1],.05,.95,.36,[.32,.26,.2],0,0)}
 for(let i=1;i<cases.length;i++){
  const a=cases[i-1],c=cases[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),yaw=Math.atan2(-(c[1]-a[1]),c[0]-a[0]),m=[(a[0]+c[0])/2,(a[1]+c[1])/2]
  b.box(m[0],H.one+.42,m[1],l-.06,.84,.8,oak,K.wood,yaw);b.box(m[0],H.one+1.9,m[1],l-.06,.06,.8,[.12,.11,.1],0,yaw);b.box(m[0],H.one+1.86,m[1],l-.2,.02,.6,[1.4,1.25,1],K.glow,yaw)
  const x=[Math.cos(yaw),-Math.sin(yaw)],z=[Math.sin(yaw),Math.cos(yaw)]
  for(const s of [-1,1])g.wall([[m[0]-x[0]*l/2+z[0]*.4*s,m[1]-x[1]*l/2+z[1]*.4*s],[m[0]+x[0]*l/2+z[0]*.4*s,m[1]+x[1]*l/2+z[1]*.4*s]],H.one+.84,H.one+1.88,[.7,.8,.8],0)
  b.box(m[0],H.one+.92,m[1],.62,.14,.42,[.85,.83,.78],0,yaw)
  if(i===1){ // 三星堆の縦目の仮面。角張った顔、突き出す耳と目。
   b.box(m[0],H.one+1.24,m[1],.36,.4,.24,bronze,K.bronze,yaw);for(const s of [-1,1]){b.box(m[0]+x[0]*.26*s,H.one+1.28,m[1]+x[1]*.26*s,.16,.26,.05,bronze,K.bronze,yaw+s*.4);b.box(m[0]+x[0]*.09*s-z[0]*.13,H.one+1.3,m[1]+x[1]*.09*s-z[1]*.13,.13,.05,.05,[.24,.31,.2],K.bronze,yaw)}b.box(m[0]-z[0]*.14,H.one+1.22,m[1]-z[1]*.14,.05,.15,.06,bronze,K.bronze,yaw);b.box(m[0]-z[0]*.125,H.one+1.1,m[1]-z[1]*.125,.24,.025,.03,[.2,.26,.17],K.bronze,yaw)
  }else if(i===2)b.lathe(m[0],H.one+.99,m[1],[[0,0],[.15,0],[.13,.05],[.05,.11],[.04,.24],[.13,.32],[.15,.38],[.11,.5],[.16,.55]],bronze,K.bronze,18)
  else{b.lathe(m[0],H.one+.99,m[1],[[0,0],[.1,0],[.09,.08],[.05,.12],[.055,.34],[.09,.4]],bronze,K.bronze,14);b.ball(m[0],H.one+1.48,m[1],.09,bronze,K.bronze,12,[.8,1.2,.8])}
 }
 // 青銅神樹。六角のガラス箱、三段の枝、鳥と垂れる実、星の灯を散らした天井。
 {const [u,v]=spots.tree,hex=(r,o=.26)=>new Array(7).fill(0).map((_,i)=>[u+r*Math.sin(i*tau/6+o),v+r*Math.cos(i*tau/6+o)]),y=H.one+.62
  b.wall(hex(1.62),H.one,y-.08,oak,K.wood);b.wall(hex(1.62),y-.08,y,[.5,.33,.19],K.wood);b.plane(hex(1.62).slice(0,6),y,[.86,.82,.7],0);b.plane(hex(1.6).slice(0,6),6.3,black,0,true);b.wall(hex(1.62),5.86,6.32,[.4,.27,.16],K.wood)
  g.wall(hex(1.56),y,5.9,[.72,.82,.82],0);for(const p of hex(1.56).slice(0,6))b.box(p[0],(y+5.9)/2,p[1],.035,5.9-y,.035,[.12,.12,.12])
  for(let i=0;i<30;i++){const a=i*2.4,r=1.4*Math.sqrt((i+.5)/30);b.ball(u+r*Math.sin(a),6.27,v+r*Math.cos(a),.022,[2,1.8,1.3],K.glow,6)}
  b.tube(new Array(25).fill(0).map((_,i)=>[u+.62*Math.sin(i*tau/24),y+.05,v+.62*Math.cos(i*tau/24)]),.05,bronze,K.bronze,8)
  for(let i=0;i<3;i++){const a=i*tau/3+.4;b.tube([[u+.6*Math.sin(a),y+.05,v+.6*Math.cos(a)],[u+.4*Math.sin(a),y+.46,v+.4*Math.cos(a)],[u+.12*Math.sin(a),y+.68,v+.12*Math.cos(a)],[u,y+.72,v]],t=>.09-.03*t,bronze,K.bronze,9)}
  b.tube(new Array(12).fill(0).map((_,i)=>[u+.03*Math.sin(i*2),y+.6+i*.3,v+.03*Math.cos(i*1.7)]),t=>.058-.025*t,bronze,K.bronze,9)
  for(let q=0;q<3;q++){const h=y+1.15+q*.98;b.lathe(u,h-.06,v,[[.04,0],[.13,.05],[.11,.1],[.05,.14]],bronze,K.bronze,14)
   for(let j=0;j<3;j++){const a=j*tau/3+q*.7,s=Math.sin(a),c=Math.cos(a),r=.84-.1*q,pt=(d,z,e=0)=>[u+s*d+c*e,h+z,v+c*d-s*e]
    b.tube([pt(.03,.02),pt(.25,.3),pt(.52,.36),pt(.74*r/.84,.14),pt(r,-.3),pt(r+.02,-.52)],t=>.034-.012*t,bronze,K.bronze,8);b.lathe(...pt(r+.02,-.66),[[0,0],[.05,.04],[.085,.12],[.03,.17]],bronze,K.bronze,12)
    b.tube([pt(.46,.36),pt(.52,.5)],.02,bronze,K.bronze,6);b.lathe(...pt(.52,.5),[[.02,0],[.09,.03],[.03,.07]],bronze,K.bronze,12);b.ball(...pt(.52,.62),.055,bronze,K.bronze,10,[1,.9,1.7],a);b.ball(...pt(.6,.71),.032,bronze,K.bronze,8);b.tube([pt(.62,.71),pt(.7,.69)],t=>.014-.01*t,bronze,K.bronze,6);b.tube([pt(.45,.62),pt(.34,.72)],t=>.028-.012*t,bronze,K.bronze,6)}}
  // 脇を下る竜。
  b.tube(new Array(16).fill(0).map((_,i)=>[u+.16+.1*Math.sin(i*.9),y+.12+i*.18,v+.13*Math.cos(i*.9)]),t=>.045-.02*t,bronze,K.bronze,7)
 }
 // 后母戊鼎。実物の公表寸法（高1.33m・口110×79cm）で方形の器・立耳・四足を作る。
 {const [u,v]=spots.ding,y=H.one+.28;b.box(u,H.one+.14,v,1.86,.28,1.86,oak,K.wood);b.plane([[u-.9,v-.9],[u+.9,v-.9],[u+.9,v+.9],[u-.9,v+.9]],y+.002,[.12,.11,.1],0)
  const s=[[u-.88,v-.88],[u+.88,v-.88],[u+.88,v+.88],[u-.88,v+.88],[u-.88,v-.88]];g.wall(s,y,H.one+2.62,[.7,.8,.8],0);b.box(u,H.one+2.68,v,1.86,.14,1.86,[.08,.08,.08]);for(const p of s.slice(0,4))b.box(p[0],H.one+1.45,p[1],.05,2.36,.05,[.1,.1,.1])
  const c=[.36,.33,.215];for(const x of [-.36,.36])for(const z of [-.24,.24])b.lathe(u+z,y,v+x,[[.085,0],[.075,.1],[.082,.36],[.1,.46]],c,K.bronze,14)
  for(const [w,d,pu,pv] of [[.06,1.1,-.365,0],[.06,1.1,.365,0],[.79,.06,0,-.52],[.79,.06,0,.52]])b.box(u+pu,y+.72,v+pv,w,.52,d,c,K.bronze);b.box(u,y+.48,v,.76,.05,1.06,c,K.bronze);for(const [w,d,pu,pv] of [[.1,1.18,-.375,0],[.1,1.18,.375,0],[.84,.1,0,-.54],[.84,.1,0,.54]])b.box(u+pu,y+.985,v+pv,w,.06,d,[.31,.3,.19],K.bronze)
  for(const x of [-1,1]){b.box(u-.13,y+1.13,v+x*.54,.06,.28,.07,c,K.bronze);b.box(u+.13,y+1.13,v+x*.54,.06,.28,.07,c,K.bronze);b.box(u,y+1.28,v+x*.54,.32,.07,.075,c,K.bronze)}
  for(let i=0;i<4;i++){b.box(u-.402,y+.55+.12*i,v,.02,.03,.92,[.24,.24,.15],K.bronze);b.box(u-.402,y+.72,v-.42+.28*i,.03,.42,.035,[.24,.24,.15],K.bronze)}
  b.box(u,H.one+2.6,v,.9,.02,.12,[1.5,1.3,.95],K.glow)
 }
 // 良渚・殷墟。曲面の仕切り、壁の映像、その前の起伏のある模型。
 for(const line of alcoves){b.wall(offset(line,.09),H.one,4.2,oak,K.wood);b.wall(offset(line,-.09),H.one,4.2,oak,K.wood);const p=offset(line,.09)[0],q=offset(line,-.09)[0];b.wall([p,q],H.one,4.2,pale,K.wood);const s=offset(line,.09),e=offset(line,-.09);strip(b,s,e,s.map(()=>4.2),pale,K.wood,0)}
 const w3=arcs.w3,span=(p,q,r)=>curve(w3,ang(w3,p),ang(w3,q),r,1.4)
 b.screen(span(R(88,598),R(186,612),16.62),H.one+1.15,H.one+3.25,pictureArea.liang,K.picture,[1,1,1],undefined,true);b.screen(span(R(212,612),R(302,606),16.62),H.one+1.15,H.one+3.25,pictureArea.yin,K.picture,[1,1,1],undefined,true)
 for(const [i,p] of [R(150,556),R(256,590)].entries()){
  b.lathe(p[0],H.one,p[1],[[.62,0],[.7,.3],[1.02,.8],[1.02,.86]],oak,K.wood,34);b.lathe(p[0],H.one,p[1],[[1.02,.86],[.92,.88]],pale,K.wood,34)
  const h=(x,z)=>H.one+.87+.07*Math.max(0,Math.sin(x*3.1+i)*Math.cos(z*2.7)+.4*Math.sin(z*5.3))*(1-(x*x+z*z)/.92)
  for(let x=-.9;x<.9;x+=.15)for(let z=-.9;z<.9;z+=.15){const q=[[x,z],[x+.15,z],[x+.15,z+.15],[x,z+.15]].filter(([a,c])=>a*a+c*c<.84);if(q.length>2)b.face(q.map(([a,c])=>[p[0]+a,h(a,c),p[1]+c]),i?[.5,.52,.5]:[.4,.47,.6],K.city)}
  // 映像6:10・6:40。良渚は金色に光る城郭と堤、殷墟は白い川筋。地名は読めないので入れない。
  const trace=(pts,w,c)=>b.tube(pts.map(([x,z])=>[p[0]+x,h(x,z)+.012,p[1]+z]),w,c,K.glow,5)
  if(i)trace([[-.1,-.8],[-.02,-.62],[.12,-.5],[.06,-.3],[.2,-.12],[.4,.02],[.34,.22],[.5,.42],[.46,.66]],.014,[1.15,1.3,1.28])
  else{for(const k of [1,.62])trace(new Array(19).fill(0).map((_,j)=>{const a=j*tau/18,q=k*(.3+.035*Math.sin(3*a)+.02*Math.sin(7*a));return [.12+q*Math.cos(a),.12+q*1.2*Math.sin(a)]}),.016,[1.25,.82,.22]);trace([[-.3,-.72],[-.26,-.4],[-.18,-.1],[-.22,.2],[-.12,.5]],.012,[1.2,.95,.35]);for(let j=0;j<4;j++)trace([[-.12-.1*j,-.3+.2*j],[-.36-.06*j,-.22+.2*j],[-.6,-.1+.17*j]],.005,[.8,.9,1.05])}
 }
 // 三つ目の仕切りの奥は良渚の玉器の展示窓。
 {const q0=ang(w3,R(345,594)),q1=ang(w3,R(430,560)),line=curve(w3,q0,q1,16.6,2),out=curve(w3,q0,q1,15.95,2);strip(b,line,out,line.map(()=>H.one+.9),[.8,.75,.64],0,.9);b.wall(line,H.one+.9,H.one+2.05,[.74,.66,.52],K.glow);strip(b,line,out,line.map(()=>H.one+2.1),[.1,.09,.08],0,.06);g.wall(out,H.one+.9,H.one+2.05,[.7,.8,.8],0);for(let i=0;i<3;i++){const p=at(w3,q0+(q1-q0)*(i+.5)/3,16.28);b.box(p[0],H.one+.99,p[1],.42,.18,.3,[.86,.83,.76],0,q0*rad);if(i===1)b.box(p[0],H.one+1.2,p[1],.17,.2,.17,[.72,.7,.55],K.relief,q0*rad);else b.lathe(p[0],H.one+1.24,p[1],[[.05,.02],[.13,.02],[.13,-.02],[.05,-.02]],[.62,.66,.52],K.relief,20)}}
 pods(b)
 // 動物の案内と、斜路の下の照明の帯。
 const an=curve(arcs.w4,103,47,12.7,2);b.screen(an,H.one+.95,H.one+2.68,pictureArea.animals,K.picture,[1,1,1],undefined,false);b.wall(curve(arcs.w4,104,46,12.68,2),H.one+.78,H.one+.95,[.1,.09,.08],0)
 // 西の弧の山水。古琴の座と椅子。
 const sw=curve(arcs.scroll,-138,-64,11.98,2);b.screen(sw,H.one+1.2,H.one+3.55,[0,424,2048,336],K.picture,[.72,.96,.86],undefined,false)
 {const p=L(934,558),yaw=Math.atan2(-(L(962,556)[1]-L(908,560)[1]),L(962,556)[0]-L(908,560)[0]);const t=(x,z)=>[p[0]+x*Math.cos(yaw)+z*Math.sin(yaw),p[1]-x*Math.sin(yaw)+z*Math.cos(yaw)]
  const seat=(x,z,w,d,h,c=pale)=>{const q=t(x,z);b.box(q[0],H.one+h-.03,q[1],w,.06,d,c,K.wood,yaw);for(const i of [-1,1])for(const j of [-1,1]){const r=t(x+i*(w/2-.05),z+j*(d/2-.05));b.box(r[0],H.one+(h-.06)/2,r[1],.05,h-.06,.05,c,K.wood,yaw)}}
  seat(-.1,0,1.7,.62,.7);seat(.1,-.95,.52,.46,.45,[.5,.27,.15]);{const q=t(.1,-1.16);b.box(q[0],H.one+.98,q[1],.12,.62,.03,[.5,.27,.15],K.wood,yaw);b.tube([-.27,-.18,0,.18,.27].map((x,i)=>{const r=t(.1+x,-1.12+.06*Math.abs(i-2));return [r[0],H.one+[1,1.18,1.26,1.18,1][i],r[1]]}),.02,[.5,.27,.15],K.wood,7)}
  const q=t(-.1,0);b.box(q[0],H.one+.75,q[1],1.22,.06,.19,[.045,.05,.045],0,yaw);for(let i=0;i<7;i++){const a=t(-.68,-.06+.02*i),c=t(.48,-.06+.02*i);b.tube([[a[0],H.one+.785,a[1]],[c[0],H.one+.785,c[1]]],.0015,[.7,.7,.66],0,3)}}
}
// 緑水青山。卵形に切れた殻が前へ巻き、裾に映像を受ける半円の台が付く。
function pods(b){
 const views=['sand','forest','river']
 spots.pods.forEach(({at:[u,v],face:[fx,fz]},n)=>{
  const y=H.one,hh=5.75,r=2.15,m=24,rows=22
  // 殻の角度は高さで変わる。床際と天井際を細くし、2.4m付近を最も広げる。
  const half=t=>(.33+.92*Math.pow(Math.sin(Math.PI*Math.min(1,.1+.86*t)),.82))
  const p=(a,t,o)=>{const q=a*half(t),lean=.55*Math.sin(Math.PI*t)*.5,d=-(r+o)*Math.cos(q)-lean+r*.62,s=(r+o)*Math.sin(q);return [u+fx*d+fz*s,y+hh*t,v+fz*d-fx*s]}
  for(let i=0;i<m;i++)for(let j=0;j<rows;j++){
   const a=i*2/m-1,c=(i+1)*2/m-1,s=j/rows,t=(j+1)/rows
   b.face([p(a,s,.34),p(c,s,.34),p(c,t,.34),p(a,t,.34)],oak,K.wood,[[a*2.2,y+hh*s],[c*2.2,y+hh*s],[c*2.2,y+hh*t],[a*2.2,y+hh*t]])
   const A=pictureArea[views[n]].map(q=>q/2048),low=.16,T=q=>A[1]+A[3]*(1-(q-low)/(1-low)),S=q=>A[0]+A[2]*(.5+.49*q)
   if(s>=low)b.face([p(a,s,0),p(c,s,0),p(c,t,0),p(a,t,0)],[1,1,1],K.picture,[[S(a),T(s)],[S(c),T(s)],[S(c),T(t)],[S(a),T(t)]]);else b.face([p(a,s,0),p(c,s,0),p(c,t,0),p(a,t,0)],oak,K.wood)
  }
  for(let j=0;j<rows;j++)for(const a of [-1,1])b.face([p(a,j/rows,0),p(a,j/rows,.34),p(a,(j+1)/rows,.34),p(a,(j+1)/rows,0)],pale,K.wood,[[0,j*.25],[.34,j*.25],[.34,j*.25+.25],[0,j*.25+.25]])
  // 台の皿。奥の画面と連続する丸い投影面と、縁の操作板。
  const cu=u+fx*.05,cv=v+fz*.05,yaw=Math.atan2(fx,fz);b.lathe(cu,y,cv,[[.55,0],[.8,.16],[1.42,.62],[1.5,.8],[1.36,.82]],oak,K.wood,28,yaw-1.75,yaw+1.75);b.lathe(cu,y,cv,[[1.36,.82],[0,.8]],[[.62,.6,.55],[.55,.72,.36],[.22,.5,.78]][n],K.city,28,yaw-1.75,yaw+1.75)
  for(const q of [-.9,-.3,.3,.9])b.box(cu+1.38*Math.sin(yaw+q),y+.85,cv+1.38*Math.cos(yaw+q),.3,.02,.19,[.03,.05,.08],0,yaw+q)
  if(n===2){const A=letterArea.chapter,q=[];for(let j=5;j<=19;j++)q.push(j/22);for(let j=1;j<q.length;j++){const f=t=>(A[1]+A[3]*(1-(t-q[0])/(q.at(-1)-q[0])))/letterSize[1];b.face([p(-.97,q[j-1],.36),p(-.42,q[j-1],.36),p(-.42,q[j],.36),p(-.97,q[j],.36)],[.05,.035,.03],K.letter,[[(A[0]+A[2])/2048,f(q[j-1])],[A[0]/2048,f(q[j-1])],[A[0]/2048,f(q[j])],[(A[0]+A[2])/2048,f(q[j])]])}}
  if(n===0){const A=letterArea.friends;for(let j=5;j<17;j++)for(let i=-3;i<3;i++){const a=i*.115,c=(i+1)*.115,S=q=>(A[0]+A[2]*(.5-q/.69))/2048,f=t=>(A[1]+A[3]*(1-(t*22-5)/12))/letterSize[1],s=j/22,t=(j+1)/22;b.face([p(a,s,.36),p(c,s,.36),p(c,t,.36),p(a,t,.36)],[.045,.035,.03],K.letter,[[S(a),f(s)],[S(c),f(s)],[S(c),f(t)],[S(a),f(t)]])}}
 })
 // 天井から吊る投影器の列。
 for(const p of [L(1096,452),L(1128,470),L(1160,484),L(1330,470),L(1360,462)]){b.box(p[0],5.98,p[1],.05,.7,.05,[.07,.07,.07]);b.box(p[0],5.5,p[1],.42,.3,.5,[.09,.09,.09],0,.6);b.lathe(p[0]-.2,5.42,p[1]+.2,[[.07,0],[.08,.12]],[.02,.02,.03],0,12)}
}

// 2階の床と吹き抜けの縁、月・未来都市・蛟竜号、桃花源の画面。
function second(b,g){
 b.plane(upper,H.two,[.33,.29,.275],K.floor);b.plane(upper,6.35,[.83,.71,.55],K.ceiling,true)
 const north=curve(arcs.hallEdge,132,181,15.05,2.4),south=curve(arcs.southEdge,179.6,204.6,18.05,2)
 for(const line of [north,south]){b.wall(line,6.0,H.two,slat,K.wood);rail(b,lift(line,H.two),1.75,.78,{second:1.02,top:.08,gap:.13,wide:.05,deep:.07});for(let i=1;i<line.length;i+=1){const p=line[i];b.lathe(p[0],6.18,p[1],[[.05,-.04],[.055,.05],[.02,.05]],black,0,8)}}
 // 階段側の扉へ渡す床。既存階段の上端との差0.33mをここで取る。
 {const p=[-18.07,-27.67],q=(e,f)=>[p[0]+e*.297+f*.955,p[1]+e*.955-f*.297],h=[-.3,.25,3.25],m=f=>mixes(H.out,H.two,(f-.25)/3)+.006;strip(b,h.map(f=>q(1.0,f)),h.map(f=>q(3.24,f)),h.map(m),[.3,.265,.25],K.floor,.12)
  // 扉枠と避難口の表示。
  for(const e of [.98,3.28])b.box(...[q(e,.02)[0],8.42,q(e,.02)[1]],.1,2.6,.1,[.09,.09,.09]);const s=[q(1,.1),q(3.26,.1)];b.wall(s,9.7,9.82,[.09,.09,.09],0)
  const e0=q(1.75,.14),e1=q(2.55,.14);b.wall([e0,e1],9.86,10.06,[.05,.42,.18],K.glow);b.screen([q(1.75,.16),q(2.55,.16)],9.87,10.05,letterArea.exit,K.letter,[1.3,1.3,1.3],letterSize,true)}
 {const p=[-19.04,-48.41],q=(e,f)=>[p[0]-.541*e+.841*f,p[1]+.841*e+.541*f];strip(b,[q(-.02,-.1),q(-.02,1.25)],[q(1.4,-.1),q(1.4,1.25)],[H.west,H.two+.004],[.3,.265,.25],K.floor,.1)}
 // 黒い膜を張ったレンズ形の庇。月は渦の銀河、海は雲と波の彩画。
 const canopy=(poly,y,paint,tone=[1,1,1])=>{b.sheet(poly,y,tone,paint,1.4);b.plane(poly,y+.62,[.16,.16,.165],0);b.wall([...poly,poly[0]],y-.02,y+.62,[.27,.265,.265],0)}
 canopy(moonLens,9.35,K.space);canopy(cityLens,9.55,0,[.055,.06,.075]);canopy(seaLens,9.35,K.petal);b.plane(seaLens,H.two+.006,[.13,.255,.265],K.floor)
 {const a0=ang(arcs.w3,R(82,575)),a1=ang(arcs.w3,R(452,530));b.screen(curve(arcs.w3,a0+1,a1-1,16.32,2),H.two+.02,9.34,pictureArea.mural,K.picture,[.92,.95,.95],undefined,true)}
 for(const poly of [moonLens,cityLens,seaLens])for(let i=3;i<poly.length-2;i+=7){const c=poly.reduce((s,p)=>[s[0]+p[0]/poly.length,s[1]+p[1]/poly.length],[0,0]),p=[mixes(poly[i][0],c[0],.35),mixes(poly[i][1],c[1],.35)];b.lathe(p[0],9.25,p[1],[[.07,0],[.08,.08]],[.05,.05,.05],0,10);b.ball(p[0],9.25,p[1],.055,[1.5,1.4,1.2],K.glow,8,[1,.25,1])}
 // 月。背面は星雲の画面、球の足元に月面の起伏。
 b.wall(curve(arcs.moonBack,136,62,11.6,2),H.two,9.36,[1,1,1],K.space)
 {const [u,v]=spots.moon,y=H.two;b.ball(u,y+1.62,v,1.36,[.78,.72,.55],K.moon,52)
  for(let i=0;i<7;i++)for(let j=0;j<30;j++){const f=(i,j)=>{const a=j*tau/30,r=i/7*(1.86+.35*Math.sin(3*a+1)+.2*Math.sin(5*a)),h=.4*Math.pow(1-i/7,.8)*(1+.3*Math.sin(j*1.7+i*2))+.06*Math.sin(i*4+j);return [u+r*Math.sin(a),y+Math.max(.004,i===7?.004:h),v+r*Math.cos(a)]};b.face([f(i,j),f(i,j+1),f(i+1,j+1),f(i+1,j)],stone,K.relief)}
  // 着陸機を模した三脚の台。半球のガラスに月の表と裏の試料。
  const [a,c]=spots.lander;b.lathe(a,y+.62,c,[[.06,-.12],[.42,.02],[.68,.26],[.72,.42],[.68,.46]],[.3,.3,.28],0,34);b.lathe(a,y+.62,c,[[.68,.46],[0,.47]],[.24,.24,.24],0,34);for(let i=0;i<4;i++){const t=i*tau/4+.5;b.tube([[a+.3*Math.sin(t),y+.74,c+.3*Math.cos(t)],[a+.72*Math.sin(t),y+.06,c+.72*Math.cos(t)]],.022,steel,0,7);b.lathe(a+.74*Math.sin(t),y+.004,c+.74*Math.cos(t),[[.11,0],[.09,.05]],steel,0,12)}
  for(const [i,s] of [-1,1].entries()){const x=a+s*.02,z=c+s*.32;b.lathe(x,y+1.09,z,[[.2,0],[.2,.04],[.17,.06]],[.13,.13,.13],0,24);b.lathe(x,y+1.15,z,[[.16,0],[0,.004]],[1.2,1.15,1.02],K.glow,24);for(let k=0;k<26;k++){const t=k*2.4,r=.032*Math.sqrt(k/26);b.ball(x+r*Math.sin(t),y+1.165,z+r*Math.cos(t),.0045,i?[.22,.2,.17]:[.1,.095,.09],0,5)}g.lathe(x,y+1.15,z,new Array(9).fill(0).map((_,k)=>[.17*Math.cos(k*Math.PI/16),.17*Math.sin(k*Math.PI/16)]),[.8,.88,.92],0,24)
   const A=letterArea[i?'far':'near'].map((v,k)=>v/letterSize[k%2]),q=a-.42,f=(m,n)=>[q+(m-.5)*.22,y+1.095,z+(n-.5)*.42];b.face([f(0,0),f(0,1),f(1,1),f(1,0)],[.86,.86,.84],K.letter,[[A[0]+A[2],A[1]],[A[0],A[1]],[A[0],A[1]+A[3]],[A[0]+A[2],A[1]+A[3]]],[0,1,0])}
 }
 // 未来都市。湾曲した青い画面と、光る街区・川の立体模型。
 {const back=cityLens.slice(0,cityLens.length-curve(arcs.cityFront,52,143.5).length),a0=ang(arcs.w5,back[0]),a1=ang(arcs.w5,back.at(-1));b.screen(curve(arcs.w5,a0+2,a1-2,12.1,2),H.two+1.02,9.5,pictureArea.city,K.picture,[1,1,1],undefined,true)
  b.plane(cityLens,H.two+.92,[.16,.2,.26],K.city);const f=curve(arcs.cityFront,52,143.5,8.24,2.5),fo=curve(arcs.cityFront,52,143.5,7.75,2.5);for(let i=1;i<f.length;i++)b.face([[fo[i-1][0],H.two,fo[i-1][1]],[fo[i][0],H.two,fo[i][1]],[f[i][0],H.two+.96,f[i][1]],[f[i-1][0],H.two+.96,f[i-1][1]]],pale,K.wood,[[i*.35,0],[i*.35+.35,0],[i*.35+.35,1],[i*.35,1]]);strip(b,curve(arcs.cityFront,52,143.5,8.26,2.5),curve(arcs.cityFront,52,143.5,8.1,2.5),f.map(()=>H.two+.965),pale,K.wood,0)
  let s=71;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296},y=H.two+.925,block=(u,v,w,h,d,lit=1)=>{b.box(u,y+h/2,v,w,h,d,[.93*lit,.72*lit,.46*lit],K.city,rnd()*.3)}
  const place=(q,r)=>at(arcs.cityFront,q,r)
  for(let i=0;i<30;i++){const p=place(92+7*(rnd()-.5)*2,6.6+.5*(rnd()-.5)*2);const h=.1+.52*rnd()*rnd();block(p[0],p[1],.07+.05*rnd(),h,.07+.05*rnd())}
  for(let i=0;i<58;i++){const p=place(66+62*rnd(),6.2+1.55*rnd());block(p[0],p[1],.1+.14*rnd(),.03+.07*rnd(),.06+.1*rnd(),.9)}
  for(let i=0;i<9;i++){const p=place(75+5.5*i,7.35+.2*Math.sin(i*2));b.lathe(p[0],y,p[1],[[.18,0],[.17,.03],[.1,.06],[0,.065]],[.94,.75,.5],K.city,20)}
  for(let i=0;i<16;i++){const p=place(66+4.1*i,5.55+.18*Math.sin(i*2.1)),n=5;b.lathe(p[0],y,p[1],[[.34,0],[.2,.13+.06*Math.sin(i*3)],[.06,.26+.12*Math.sin(i*1.7)],[0,.3+.14*Math.sin(i*1.7)]],[.86,.64,.42],K.city,n)}
  const river=[];for(let i=0;i<=40;i++)river.push(place(62+1.72*i,6.95+.42*Math.sin(i*.42)+.12*Math.sin(i*1.1)));const l=offset(river,.07),r=offset(river,-.07);strip(b,l,r,l.map(()=>y+.004),[.35,.95,1.5],K.glow,0)
  for(let i=0;i<7;i++){const p=place(68+9*i,7.65);b.tube([[p[0],y,p[1]],[p[0],y+.2,p[1]]],.006,[.8,.8,.8],0,5);g.box(p[0],y+.27,p[1],.2,.13,.01,[.8,.9,1],0,.6)}
 }
 submarine(b,g)
 // 桃花源。S字の画面と栞を読む台。
 // 211936 の下辺は手前へ膨らむ弓なりで、画面は柱を包んで外側（蛟竜号と出口の側）を向く。
 const peach=offset(peachWall,-.02),pw=offset(peachWall,.2);b.wall(pw,H.two,9.0,oak,K.wood);b.wall(peachWall,H.two,H.two+.85,[.3,.17,.11],K.wood);b.wall(peachWall,H.two+2.75,9.0,oak,K.wood);b.wall(peachWall,H.two+.85,H.two+2.75,black,0);b.screen(peach,H.two+.85,H.two+2.75,pictureArea.peach,K.picture,[1,1,1],undefined,false);strip(b,peachWall,pw,peachWall.map(()=>9.0),pale,K.wood,0);for(const i of [0,-1])b.wall([peachWall.at(i),pw.at(i)],H.two,9.0,oak,K.wood)
 for(const p of [R(541,374),R(553,411),R(566,446)]){b.box(p[0],H.two+.5,p[1],.3,1.0,.34,[.6,.59,.56],0,.2);b.box(p[0]+.03,H.two+1.05,p[1],.36,.04,.42,[.05,.055,.06],0,.2);b.box(p[0]+.03,H.two+1.075,p[1],.24,.004,.3,[.35,.75,1.05],K.glow,.2)}
}
// 有人潜水艇「蛟龙」。長さ6.6m。側面の丸い入口から腰高の操縦席と浅海の映像を見る。
function submarine(b,g){
 const [u,v]=spots.sea,[ax,az]=seaAxis,y=H.two+1.42,p=(s,h,d)=>[u-ax*s-az*d,y+h,v-az*s+ax*d]
 // 平面図のとおり船首は北、入口は通路のある東。s は船首へ、d の負が入口側。尾は床から持ち上がる。
 const section=s=>{const t=(s+3.1)/6.6,w=1.24*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,.09+.86*t)))),.52);return [w,w*(t>.9?.96:1.03)]}
 const hull=(s,a,k=1)=>{const [w,h]=section(s);return p(s,Math.cos(a)*h*k*1.02+.02+.3*Math.max(0,Math.min(1,(-1-s)/2.1)),Math.sin(a)*w*k)},m=40,n=36
 const gap=(s,a)=>{const h=Math.cos(a)*section(s)[1];return Math.sin(a)<-.12&&Math.abs(s+.15)<.68&&h<.72&&(h<.1||Math.hypot(s+.15,h-.06)<.69)}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const s=-3.1+6.6*i/m,t=-3.1+6.6*(i+1)/m,a=j*tau/n,c=(j+1)*tau/n;if(gap((s+t)/2,(a+c)/2))continue
  const top=Math.cos((a+c)/2)>.72&&s>-2.3&&s<2.75
  b.face([hull(s,a),hull(t,a),hull(t,c),hull(s,c)],top?[.72,.12,.1]:[.86,.93,.92],K.seat,[[s,a],[t,a],[t,c],[s,c]])
 }
 const cap=s=>b.face(new Array(n).fill(0).map((_,j)=>hull(s,j*tau/n)),[.8,.87,.86],0);cap(-3.1);{const c=p(3.5,.02,0),[w]=section(3.5);b.ball(c[0],c[1],c[2],w,[.86,.93,.92],K.seat,20,[1,1.03,.72],Math.atan2(ax,az))}
 // 入口の筒と床、奥の浅海の画面、操縦桿。
 const arch=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+Math.PI*i/16;arch.push([-.15+.68*Math.sin(a),.06+.68*Math.cos(a)])}
 const rim=[[-.83,-1.4],...arch,[.53,-1.4]]
 for(let i=1;i<rim.length;i++){const [s,h]=rim[i-1],[t,k]=rim[i];b.face([p(s,h,-1.3),p(t,k,-1.3),p(t,k,.3),p(s,h,.3)],[.72,.82,.84],0);b.face([p(s*1.1,h+.04,-1.31),p(t*1.1,k+.04,-1.31),p(t,k,-1.31),p(s,h,-1.31)],[.93,.95,.94],0)}
 b.face([p(-.85,-1.414,-1.75),p(.55,-1.414,-1.75),p(.55,-1.414,.34),p(-.85,-1.414,.34)],[.18,.2,.22],0,undefined,[0,1,0])
 const A=pictureArea.deep.map(x=>x/2048);b.face([p(-.83,-.75,.29),p(.53,-.75,.29),p(.53,.74,.29),p(-.83,.74,.29)],[1,1,1],K.picture,[[A[0],A[1]+A[3]],[A[0]+A[2],A[1]+A[3]],[A[0]+A[2],A[1]],[A[0],A[1]]])
 {const c=p(-.15,-.98,.05);b.box(c[0],c[1],c[2],1.2,.5,.42,[.2,.22,.24],0,Math.atan2(-az,ax));for(const s of [-.45,.15]){const q=p(s,-.72,-.06);b.tube([q,[q[0],q[1]+.17,q[2]]],.012,[.08,.08,.08],0,7);b.ball(q[0],q[1]+.19,q[2],.035,[.75,.1,.08],0,10)}}
 // 観察窓・投光器・尾部の羽根と推進器。
 for(const [s,a] of [[2.1,-1.98],[3.05,-1.78]]){const q=hull(s,a),m=hull(s,a,.93);b.ball(...q,.21,[.62,.72,.74],0,16,[.5,1,1],Math.atan2(ax,az));b.ball(q[0]*1.7-m[0]*.7,q[1]*1.7-m[1]*.7,q[2]*1.7-m[2]*.7,.16,[.05,.08,.11],0,14,[.6,1,1],Math.atan2(ax,az))}
 for(const s of [2.62]){const q=hull(s,-.86);b.ball(...q,.17,[.07,.09,.11],0,14)}
 for(const a of [.785,2.356,3.927,5.498]){const q=s=>[Math.cos(a)*s,Math.sin(a)*s],[h,d]=q(.45),[k,e]=q(1.32);for(const o of [-.03,.03])b.face([p(-2.7+o,h,d),p(-3.5+o,k*.98,e*.98),p(-3.92+o,k,e),p(-3.3+o,h,d)],[.83,.9,.9],0)}
 for(const d of [-.55,.55]){const c=p(-3.42,.1,d);b.tube(new Array(17).fill(0).map((_,i)=>p(-3.42,.1+.25*Math.cos(i*tau/16),d+.25*Math.sin(i*tau/16))),.03,[.55,.62,.64],0,7);for(let i=0;i<4;i++)b.tube([c,p(-3.42,.1+.22*Math.cos(i*tau/4),d+.22*Math.sin(i*tau/4))],.018,[.3,.34,.36],0,5)}
 b.box(...p(0,-1.27,.1),3.2,.26,.8,[.3,.33,.34],0,Math.atan2(-az,ax))
 // 船腹の名と国旗。文字面を船体の曲面へ沿わせる。
 const A2=letterArea.sea,skin=(s,a)=>hull(s,a,1.012);for(let i=0;i<8;i++){const s=.62+.105*i,t=s+.105,f=x=>(A2[0]+A2[2]*(x-.62)/.84)/2048,hi=-.98,lo=-1.31;b.face([skin(s,lo),skin(t,lo),skin(t,hi),skin(s,hi)],[.1,.16,.36],K.letter,[[f(s),(A2[1]+A2[3])/letterSize[1]],[f(t),(A2[1]+A2[3])/letterSize[1]],[f(t),A2[1]/letterSize[1]],[f(s),A2[1]/letterSize[1]]])}
 b.face([skin(1.6,-1.24),skin(2.02,-1.24),skin(2.02,-1.03),skin(1.6,-1.03)],[.8,.07,.06],0);{const c=skin(1.68,-1.09),e=skin(1.68,-1.12);b.ball(c[0],c[1],c[2],.024,[.95,.75,.12],0,6)}
}

// 円形棟2階。環状の通路と、三面の画面・放射状の天井を持つ劇場。
function theatre(b,g){
 const y=H.ring,c=arcs.stage,lid=8.9
 b.plane(drumFloor,y,[.3,.265,.25],K.floor);b.plane(drumFloor,lid,white,K.ceiling,true);b.plane(drumFloor,y-.3,[.3,.22,.14],K.wood,true)
 const edge=curve(arcs.drumEdge,154.8,202,9.6,2.4);b.wall(edge,y-.62,y,slat,K.wood);rail(b,lift(edge,y),1.75,.78,{second:1.02,top:.08,gap:.13,wide:.05,deep:.07})
 for(let i=1;i<edge.length;i++)b.lathe(edge[i][0],y-.42,edge[i][1],[[.05,-.04],[.055,.05],[.02,.05]],black,0,8)
 b.wall([L(182,160),L(182,82),L(449,82),L(455,117),L(540,186),L(552,180)],y,lid,oak,K.board);b.wall(curve(arcs.w7,-36,-215,undefined,3),y,lid,oak,K.board);b.wall(edge,lid,(u,v)=>roofP28(u,v),white,0)
 // 劇場の壁。二つの扉の幅だけ開ける。
 const out=curve(c,-39,128.6,6.12,3),inn=curve(c,-39,128.6,5.82,3);b.wall(out,y,lid,oak,K.board);b.wall(inn,y,lid,[.42,.26,.16],K.board);for(const q of [-39,128.6])b.wall([at(c,q,5.82),at(c,q,6.12)],y,lid,pale,K.wood)
 for(const [q0,q1] of [[-61,-39],[128.6,148]]){b.wall(curve(c,q0,q1,6.12,4),y+2.25,lid,oak,K.board);b.wall(curve(c,q0,q1,5.82,4),y+2.25,lid,[.42,.26,.16],K.board)}
 b.wall([at(c,148,6.12),at(c,148,5.82),L(215,330),L(172,345)],y,lid,[.36,.22,.14],K.board);b.wall([at(c,-61,6.12),at(c,-61,5.82),L(415,480),L(415,526)],y,lid,[.36,.22,.14],K.board)
 const sc=curve(c,-79,-172,7.25,2);b.wall(curve(c,-76,-176,7.42,3),y,lid,black,0);b.screen(sc,y+.36,y+3.16,pictureArea.theatre,K.picture,[1,1,1],undefined,false);b.plane([...curve(c,-77,-175,7.4,4),...curve(c,-175,-77,6.75,4)],y+.2,[.05,.04,.04],0);b.wall(curve(c,-77,-175,6.75,4),y,y+.2,[.06,.05,.05],0)
 // 扇を開いたように明暗が交互に並ぶ天井。
 const top=(r)=>8.84-.27*Math.pow(r/7.3,2);for(let i=0;i<28;i++)for(let j=0;j<4;j++){const a=i*360/28-126,d=(i+1)*360/28-126,r=j*7.35/4,s=(j+1)*7.35/4,f=(q,r)=>{const p=at(c,q,r);return [p[0],top(r)+(i%2?.045:0),p[1]]};b.face([f(a,r),f(d,r),f(d,s),f(a,s)],i%2?[.5,.4,.32]:[.79,.68,.56],K.petal,[[i,r],[i+1,r],[i+1,s],[i,s]])}
 for(const q of [-96,-126,-156]){const p=at(c,q,6.5);b.box(p[0],y+3.12,p[1],.5,.24,.3,[.03,.03,.03],0,q*rad);b.box(p[0],y+3.32,p[1],.04,.35,.04,[.05,.05,.05])}
 for(let i=0;i<9;i++){const p=at(c,i*40,3.1);b.lathe(p[0],top(3.1)-.03,p[1],[[.1,0],[.13,.04]],[.16,.15,.14],0,14)}
 // 三列の腰掛け。床判定と同じ軸に置く。
 const f=[.81,.59],w=[.59,-.81],l=Math.hypot(...f)
 for(const d of [1.1,2.35,3.6])for(const s of [-1,1]){const a=.72,e=3.3-.3*d,m=s*(a+e)/2,k=(d-.9)/(l*l);const p=[c[0]+f[0]*k+w[0]*m,c[1]+f[1]*k+w[1]*m],yaw=Math.atan2(-w[1],w[0]);b.box(p[0],y+.21,p[1],(e-a)*.99,.42,.5,[.36,.16,.1],K.seat,yaw);b.box(p[0],y+.435,p[1],(e-a)*.99,.03,.52,[.47,.23,.15],K.seat,yaw)}
}
// 屋外廊下の手すり、階段上端の床、張り出した売場。
function outside(b,g){
 const c=arcs.w5o,line=[],o=[];for(let q=-142;q<=-46;q+=2)line.push([...at(c,q,14.62)]);rail(b,line.map((p,i)=>[p[0],mixes(5.32,H.west,(1+2*i)/97),p[1]]),1.12,.2,{second:.78,top:.12,gap:.13})
 b.plane(landing,H.out+.004,[.33,.31,.3],K.floor);b.plane(shop,H.out+.004,[.36,.27,.2],K.wood)
 {const p=[-15.17,-72.29],a=[.101,.995],n=[a[1],-a[0]],q=(e,f)=>[p[0]+a[0]*e+n[0]*f,p[1]+a[1]*e+n[1]*f];strip(b,[q(.95,-1.4),q(.95,.9)],[q(2.38,-1.4),q(2.38,.9)],[H.ring+.004,H.ring+.004],[.3,.28,.27],K.floor,.1);for(const e of [.93,2.42])b.box(q(e,0)[0],H.ring+1.35,q(e,0)[1],.09,2.7,.09,[.09,.09,.09])}
 const y=H.out,A=R(424,606),B=R(510,664),C=R(509,739),D=R(325,741),E=R(325,642),timber=[.6,.36,.2],lerp=(p,q,t)=>[mixes(p[0],q[0],t),mixes(p[1],q[1],t)]
 // 入口の太い竹の門と、両側の縦格子。
 const door=[lerp(A,B,.1),lerp(A,B,.95)],yaw=Math.atan2(-(B[1]-A[1]),B[0]-A[0]);for(const t of [.1,.95]){const p=lerp(A,B,t);b.box(p[0],y+1.36,p[1],.22,2.72,.2,timber,K.wood,yaw)}
 const m=lerp(A,B,.525),len=Math.hypot(B[0]-A[0],B[1]-A[1]);for(const h of [2.72,3.3])b.box(m[0],y+h,m[1],len*.98,.13,.12,[.58,.45,.28],K.wood,yaw)
 {const n=[Math.sin(yaw),Math.cos(yaw)],s=n[0]*(R(560,560)[0]-m[0])+n[1]*(R(560,560)[1]-m[1])>0?1:-1,q=(x,o)=>[m[0]+Math.cos(yaw)*x+n[0]*o*s,m[1]-Math.sin(yaw)*x+n[1]*o*s];b.box(...[q(-.25,.1)[0],y+3.0,q(-.25,.1)[1]],2.9,.74,.1,[.52,.34,.2],K.wood,yaw)
  const f=s>0?[q(-1.6,.17),q(.75,.17)]:[q(.75,.17),q(-1.6,.17)];b.screen(f,y+2.68,y+3.3,letterArea.shop,K.letter,[1.35,1.35,1.3],letterSize,false)
  bear(b,...[q(1.35,.2)[0],y+2.62,q(1.35,.2)[1]],1.12,Math.atan2(n[0]*s,n[1]*s))}
 // 斜めの垂木、白く光る屋根膜、西側の光る縦窓。
 const eave=p=>y+2.75+.62*Math.max(0,p[0]+27)*.42;for(let i=0;i<=11;i++){const p=lerp(D,C,i/11),q=i<6?lerp(E,A,i/6.4):lerp(A,B,(i-6)/5.4);b.tube([[p[0],eave(p),p[1]],[q[0],eave(q),q[1]]],.065,timber,K.wood,4);if(i){const s=lerp(D,C,(i-1)/11),r=i-1<6?lerp(E,A,(i-1)/6.4):lerp(A,B,(i-7)/5.4);b.face([[p[0],eave(p)+.12,p[1]],[q[0],eave(q)+.12,q[1]],[r[0],eave(r)+.12,r[1]],[s[0],eave(s)+.12,s[1]]],[1.02,1.0,.95],K.roof)}}
 for(let i=0;i<13;i++){const p=lerp(D,C,(i+.5)/13);b.box(p[0]+.05,y+1.9,p[1],.05,1.35,.26,[1.05,1.02,.95],K.glow);b.box(p[0]+.09,y+1.35,lerp(D,C,i/13)[1],.14,2.7,.09,timber,K.wood)}
 b.wall([[D[0]+.04,D[1]],[C[0]+.04,C[1]]],y,y+1.2,oak,K.wood);b.wall([[E[0],E[1]+.04],[D[0],D[1]+.04]],y,y+2.75,oak,K.wood);b.wall([[C[0],C[1]-.04],[B[0],B[1]-.04]],y,y+2.75,oak,K.wood)
 // 棚とぬいぐるみ。北と西の壁に3段。
 const shelf=(p,q,n,k)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.atan2(-(q[1]-p[1]),q[0]-p[0]),mm=lerp(p,q,.5);for(let j=0;j<k;j++){const h=y+.5+j*.52;b.box(mm[0]+n[0]*.22,h,mm[1]+n[1]*.22,l,.035,.42,pale,K.wood,t);b.box(mm[0]+n[0]*.4,h-.03,mm[1]+n[1]*.4,l,.012,.02,[1.6,1.1,.55],K.glow,t);for(let i=0;i<l/.3-1;i++){const s=lerp(p,q,(i+1)*.3/l);if(j===k-1||j===k-2)bear(b,s[0]+n[0]*.24,h+.02,s[1]+n[1]*.24,.3,Math.atan2(n[0],n[1]));else b.box(s[0]+n[0]*.24,h+.12,s[1]+n[1]*.24,.2,.1+.08*((i*7)%3),.2,[[.62,.12,.1],[.82,.74,.6],[.18,.32,.42],[.74,.56,.24]][(i+j)%4],0,t)}}}
 shelf([E[0]-.5,E[1]+.05],[D[0]+.3,D[1]+.05],[0,1],4);shelf([D[0]+.06,D[1]+.6],[lerp(D,C,.42)[0]+.06,lerp(D,C,.42)[1]],[1,0],2)
 // 会計台と、緑の上着を着た大きなパンダ。
 const p=R(388,706),q=R(452,706),t=lerp(p,q,.5),cl=Math.hypot(q[0]-p[0],q[1]-p[1])+.5;b.box(t[0],y+.46,t[1],.72,.92,cl,oak,K.wood);b.box(t[0],y+.94,t[1],.86,.05,cl+.16,pale,K.wood);b.box(t[0]-.1,y+1.12,t[1]-.5,.05,.3,.4,[.03,.03,.035],0,.3);bear(b,t[0]+.02,y+.96,t[1]+1.12,.62,Math.PI/2,true);for(let i=0;i<5;i++)b.box(t[0]+.12,y+1.0,t[1]-.1+.2*i,.18,.07,.14,[[.86,.82,.74],[.7,.2,.18],[.4,.3,.5]][i%3],0,0)
 for(let i=0;i<5;i++){const s=lerp(E,C,.18+.15*i);b.box(s[0],eave(s)-.14,s[1],.07,.16,.07,white,0,.4);b.ball(s[0],eave(s)-.25,s[1],.04,[1.7,1.4,1],K.glow,7)}
}
function bear(b,u,y,v,s,yaw,coat=false){
 const w=[.93,.92,.88],k=[.03,.028,.027],m=coat?[.03,.3,.22]:w,a=Math.sin(yaw),c=Math.cos(yaw),o=(x,h,z,r,col,q=[1,1,1])=>b.ball(u+(x*c+z*a)*s,y+h*s,v+(-x*a+z*c)*s,r*s,col,0,s>.5?14:7,q,yaw)
 o(0,.32,0,.3,m,[1,1.05,.85]);o(0,.8,.04,.27,w,[1.08,.95,.9]);for(const i of [-1,1]){o(i*.22,1.02,0,.09,k);o(i*.11,.82,.25,.06,k,[.8,1.2,.4]);o(i*.3,.42,.08,.12,coat?m:k,[.75,1.5,.8]);o(i*.2,.1,.2,.13,coat?m:k,[.9,.8,1.3])}o(0,.74,.29,.035,k)
}

const source=`
varying float part;
uniform sampler2D picture28,letter28,disc28;
uniform float captureFloor;
float rnd(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n28(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y);}
float cloud28(vec2 p){return n28(p)*.52+n28(p*2.13+3.1)*.27+n28(p*4.4+7.7)*.14+n28(p*9.1)*.07;}
// 視点の1画素に収まらない目地は平均の濃さへ寄せる。
float seam(float x,float w){float a=fwidth(x),d=min(fract(x),1.-fract(x));return mix(1.-smoothstep(w,w+max(a,.0006),d),2.*w,smoothstep(.25,.9,a));}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
 vec2 q=P.xz-vec2(68.39,67.02);vec2 p=vec2(dot(q,vec2(.9526,.3043)),dot(q,vec2(-.3043,.9526)));
 float k=floor(part+.5),dimmed=clamp(max(night,after),0.,1.),h=P.y;
 // 2階の床の下だけ天窓の光が届かない。
 bool below=h<6.4&&length(p-vec2(-20.234,-46.859))<15.14&&length(p-vec2(-7.75,-8.291))>18.;
 bool tunnel=h<9.&&(length(p-vec2(-20.49,-46.491))>15.6&&p.x>-14.&&p.y<-34.&&p.y>-58.||length(p-vec2(-17.406,-65.585))>12.96&&p.x>-8.&&p.y<-56.);
 bool drum=p.y<-72.;
 bool open=p.x<-21.5&&h>4.8;
 float sky=(below?.2:tunnel?.13:drum?.17:1.)*mix(1.,.055,dimmed)*(open?1.15:1.);
 float facing=.66+.24*max(n.y,0.)+.13*abs(n.x*.35+n.z*.7);
 vec2 cell=(fract(p*.42)-.5);
 float pool=exp(-7.*dot(cell,cell));
 vec3 warm=vec3(1.05,.83,.6);
 vec3 lamp=warm*(.27+.2*pool)*(below?1.05:tunnel?(k==1.?2.2:.95):drum?.8:.62);
 // 夜の写真（195152・211054・213059）では、売場は電球色、潜水艇の周りは映像の青緑で明るい。
 if(p.x<-20.4&&p.y>-36.5&&p.y<-24.&&h>6.9)lamp=warm*mix(.3,.95,dimmed);
 else if(h>6.75&&h<9.7&&p.x<-15.9&&length(p-vec2(-25.935,-36.159))<10.1&&length(p-vec2(-5.328,-39.199))<16.75)lamp=mix(vec3(.2,.23,.24),vec3(.34,.44,.46),dimmed);
 vec3 lightAll=vec3(.93,.95,.98)*sky*facing*1.0+lamp*(.72+.4*max(n.y,0.));
 vec3 base=col,r;
 float grit=rnd(floor(vec2(p.x+p.y,h)*170.));
 if(k==1.){
  // 竹板。幅約0.62mの板と黒い目地、繊維は縦に長い。
  float s=U.x/.62,id=floor(s);
  float fibre=n28(vec2(U.x*62.+id*7.,h*1.1))*.6+n28(vec2(U.x*190.,h*2.7+id))*.4;
  float detail=1.-smoothstep(.002,.02,fwidth(U.x));
  base*=.91+.13*rnd(vec2(id,2.))+(fibre-.5)*.2*detail;
  base*=1.-.72*seam(s,.028);
  base*=1.-.2*seam((h+.37*mod(id,3.))/3.05,.0018);
  r=base*lightAll;
 }else if(k==2.){
  float fibre=n28(vec2(U.x*24.,U.y*3.))*.55+n28(vec2(U.x*7.,U.y*52.))*.45;
  base*=.9+.2*fibre*(1.-smoothstep(.004,.03,fwidth(U.x+U.y)));
  r=base*lightAll+.05*pow(1.-abs(dot(n,eye)),4.)*sky;
 }else if(k==3.){
  // 半光沢の暗い床。まだらな濃淡と、天窓・画面の弱い映り込み。
  float m=cloud28(p*.55)*.62+n28(p*9.)*.2+rnd(floor(p*230.))*.12;
  base*=.98+.66*m;
  float rim=pow(1.-max(dot(n,eye),0.),4.);
  float beams=.5+.5*sin((p.x*.32+p.y)*2.62);
  r=base*lightAll+vec3(.74,.8,.88)*sky*(.035+.42*rim)*(.6+.4*smoothstep(.2,.8,beams))+warm*.05*pool*rim*4.;
 }else if(k==4.){
  // 半透明の屋根膜。約2.4mごとの斜めの梁と、竹の葉を思わせる細線。
  float s=(p.x*.42+p.y)/2.4,beam=seam(s,.04);
  vec2 id=floor(p*vec2(.52,.37)+vec2(s*.0));float a=rnd(id)*3.1;
  float leaf=seam(dot(p,vec2(cos(a),sin(a)))*3.2,.018);
  float shine=.86+.1*cloud28(p*.21);
  vec3 day=vec3(.985,1.,1.015)*shine*(1.-.085*leaf);
  r=mix(day*mix(vec3(1.05),vec3(1.1,.86,.72),dusk),vec3(.085,.07,.062)*(1.-.1*leaf),dimmed);
  r=mix(r,vec3(.19,.185,.18)*mix(1.,.24,dimmed),beam);
 }else if(k==5.){
  vec2 g=fract(p*vec2(.45,.52))-.5;float spot=1.-smoothstep(.022,.034,length(g/vec2(.45,.52)));
  r=base*(lamp*1.15+vec3(.3)*sky)*(1.-.12*seam(p.x*.42,.006)-.12*seam(p.y*.42,.006))+vec3(1.5,1.24,.86)*spot;
 }else if(k==6.){
  vec3 t=texture2D(picture28,U).rgb;t=pow(t,vec3(1.35));
  float drift=.965+.035*sin(time*.6+p.x*.8+p.y*.5);
  r=t*col*drift*mix(1.04,.93,dimmed)+.02*sky;
 }else if(k==7.){
  float m=texture2D(letter28,U).r;float a=max(fwidth(m),.08);
  // 小さな濃い字は、明朝の細い横線が消えないように残す。
  if(m<(max(max(col.r,col.g),col.b)<.2?.17:.42))discard;
  r=max(max(col.r,col.g),col.b)>.5?col*(1.02+.1*sin(time*.9)):col*(.4+lightAll);
 }else if(k==17.){
  // 床の字は流線に沿って北へ動く。1文字の間隔は約0.86m。
  float s=U.x-time*.16,row=mod(floor(s/5.2),2.);
  vec2 at=vec2(fract(s/5.2),(row+U.y)/2.);
  float m=texture2D(letter28,vec2(1262.,690.)/vec2(2048.,1280.)+at*vec2(786.,330.)/vec2(2048.,1280.)).r;
  if(m<.46)discard;
  r=col*mix(.98,.7,dimmed);
 }else if(k==9.){
  float m=cloud28(vec2(p.x*7.+h*5.,p.y*7.+h*6.));
  base*=.55+.95*m;base=mix(base,vec3(.21,.42,.33),smoothstep(.56,.75,m)*.5);
  float spec=pow(max(dot(n,normalize(eye+vec3(.2,1.,.1))),0.),22.);
  r=base*(lightAll*1.2+warm*.42*max(n.y+.45,0.))+warm*spec*.2;
 }else if(k==10.){
  // 月面。大小のくぼみと暗い海。内側から弱く光る。
  vec3 m=normalize(n);vec2 s=vec2(atan(m.x,m.z)*2.2,m.y*3.1);
  float sea=cloud28(s*.85+4.),pits=0.;
  for(int i=0;i<3;i++){float f=2.4*pow(2.1,float(i));vec2 c=s*f,id=floor(c);vec2 o=vec2(rnd(id+float(i)),rnd(id+9.))*.5+.25;float d=length(fract(c)-o);float w=.16+.13*rnd(id+4.);pits+=(smoothstep(w,w*.72,d)*-.3+smoothstep(w*.22,0.,abs(d-w))*.34)/(1.+float(i)*.6);}
  float t=clamp(.42+.72*(1.-smoothstep(.35,.68,sea))+pits+.2*(n28(s*26.)-.5),0.,1.3);
  r=mix(vec3(.12,.11,.085),vec3(1.05,.93,.62),t*.74)*(.52+.34*max(dot(m,normalize(vec3(-.5,.35,.6))),0.))+lamp*.1;
 }else if(k==11.){
  // 青い星雲と光の筋。天井は渦、壁は散る星。
  vec2 s=abs(n.y)>.5?p*.42:vec2(U.x*.42,h*.42);
  float a=cloud28(s*1.3+vec2(time*.012,0.)),b=cloud28(s*2.9-a*2.4+vec2(0.,time*.01));
  r=mix(vec3(.012,.035,.16),vec3(.06,.23,.72),a);r+=vec3(.42,.16,.55)*pow(b,3.4)*1.5+vec3(.9,.93,1.)*pow(max(0.,b*a*2.1-.36),2.)*1.4;
  vec2 g=s*21.,id=floor(g);float star=step(.9,rnd(id))*(1.-smoothstep(.04,.26,length(fract(g)-.5)));r+=vec3(.95,.98,1.1)*star*(.7+.5*sin(time*1.4+rnd(id+2.)*9.));
  if(abs(n.y)<.5)r+=vec3(.13,.13,.2)*(1.-smoothstep(6.8,8.,h));
 }else if(k==12.){
  // 都市・遺跡模型。上向き面は淡い線、側面は内側から灯る。
  float lines=max(seam(p.x*3.1,.012),seam(p.y*3.1,.012));
  r=base*(.42+.5*abs(n.y)+.62*(1.-abs(n.y)))*(.82+.16*sin(time*.7+p.x));
  r+=vec3(.08,.3,.5)*lines*.4*step(.7,abs(n.y));
 }else if(k==13.){
  r=col*mix(1.,.88,dimmed);
 }else if(k==14.){
  vec3 t=texture2D(disc28,U).rgb;t=pow(t,vec3(1.3));float edge=length(U-.5);
  r=t*mix(1.08,.98,dimmed)*(1.-.12*smoothstep(.4,.5,edge));
 }else if(k==15.){
  float m=cloud28(vec2(p.x+p.y,h)*3.4);base*=.78+.38*m+.05*(grit-.5);
  float form=.42+.58*clamp(dot(n,normalize(vec3(.35,.86,.22))),0.,1.);
  r=base*(lightAll*.55+warm*form*.86);
 }else if(k==16.){
  float spec=pow(max(dot(reflect(-eye,n),normalize(vec3(.2,1.,.15))),0.),18.);
  r=base*lightAll*1.05+vec3(.8,.9,.95)*spec*.16;
 }else if(k==18.){
  // 劇場の扇と、海の区画の流れる彩画。
  if(drum){float s=.5+.5*sin(time*.11);r=base*(vec3(.5,.27,.17)+vec3(.13,.16,.2)*s)*(.8+.25*exp(-.2*U.y));}
  else{vec2 s=p*.55;float a=cloud28(s+vec2(time*.01,0.)),w=.5+.5*sin((s.y+a*3.3)*8.);r=mix(vec3(.92,.86,.74),vec3(.33,.63,.72),smoothstep(.45,.72,a));r=mix(r,vec3(.86,.55,.27),pow(w,9.)*.65);r=mix(r,vec3(.14,.34,.55),pow(1.-w,12.)*.55)*.86;}
 }else{
  r=base*lightAll*1.06+.03*pow(1.-abs(dot(n,eye)),4.)*sky;
 }
 r=max(r,vec3(0.));if(any(isnan(r)))r=vec3(.1);
 gl_FragColor=vec4(haze(r,P),1.);
}`
const clear=`
uniform float captureFloor;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);float rim=pow(1.-abs(dot(n,eye)),4.);
 float dimmed=clamp(max(night,after),0.,1.);
 vec3 r=mix(col*.42,vec3(.85,.93,1.),.25+rim*.5)*mix(1.,.4,dimmed);
 gl_FragColor=vec4(haze(r,P),.055+.4*rim);
}`

// 既存外壁の鉛直面から、扉の長方形だけを切り離す。面の外側は同じ座標・画像座標で張り直す。
// a から向き d へ測った長さ s0〜s1、高さ y0〜y1。tol は扉面からの許容のずれ。
export function cutOpening(mesh,{a,d,s0,s1,y0,y1,tol=.16}){
 const g=mesh.geometry,I=g.index.array,keys=Object.keys(g.attributes),A=g.attributes.position
 const added=[],tris=[];let cut=0
 const flat=(x,y,z)=>{const [u,v]=toLocal(x,z);return [(u-a[0])*d[0]+(v-a[1])*d[1],y,(u-a[0])*d[1]-(v-a[1])*d[0]]}
 const corner=i=>{const o={};for(const k of keys){const t=g.attributes[k];o[k]=Array.from({length:t.itemSize},(_,n)=>t.array[i*t.itemSize+n])}o.q=flat(...o.position);return o}
 const mix=(p,q,t)=>{const o={};for(const k of keys)o[k]=g.attributes[k].array instanceof Uint8Array&&k==='venue'?p[k]:p[k].map((v,i)=>v+(q[k][i]-v)*t);o.q=p.q.map((v,i)=>v+(q.q[i]-v)*t);return o}
 const split=(poly,i,b,s)=>{const o=[];for(let j=0;j<poly.length;j++){const p=poly[j],q=poly[(j+1)%poly.length],x=(p.q[i]-b)*s,y=(q.q[i]-b)*s;if(x>=0)o.push(p);if(x*y<0)o.push(mix(p,q,x/(x-y)))}return o}
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1]&&I[j]===I[j+2])continue
  const id=[I[j],I[j+1],I[j+2]],q=id.map(i=>flat(A.array[i*3],A.array[i*3+1],A.array[i*3+2]))
  if(q.some(p=>Math.abs(p[2])>tol))continue
  if(Math.max(...q.map(p=>p[0]))<=s0+.004||Math.min(...q.map(p=>p[0]))>=s1-.004||Math.max(...q.map(p=>p[1]))<=y0+.004||Math.min(...q.map(p=>p[1]))>=y1-.004)continue
  let rest=id.map(corner);const keep=[]
  for(const [i,b,s] of [[0,s0,-1],[0,s1,1],[1,y0,-1],[1,y1,1]]){const out=split(rest,i,b,s);if(out.length>2)keep.push(out);rest=split(rest,i,b,-s);if(rest.length<3)break}
  I[j+1]=I[j+2]=I[j];cut++
  for(const poly of keep){const base=added.length;added.push(...poly);for(let i=2;i<poly.length;i++)tris.push(base,base+i-1,base+i)}
 }
 if(!cut)return 0
 if(tris.length){
  const n=A.count
  for(const k of keys){const t=g.attributes[k],c=new t.array.constructor(t.array.length+added.length*t.itemSize);c.set(t.array);added.forEach((p,i)=>c.set(p[k],t.array.length+i*t.itemSize));g.setAttribute(k,new T.BufferAttribute(c,t.itemSize,t.normalized))}
  const total=n+added.length,next=total>65535?new Uint32Array(I.length+tris.length):new I.constructor(I.length+tris.length);next.set(I);tris.forEach((t,i)=>next[I.length+i]=n+t);g.setIndex(new T.BufferAttribute(next,1))
 }else g.index.needsUpdate=true
 return cut
}
const line=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return {a:p,d:[(q[0]-p[0])/l,(q[1]-p[1])/l]}}
export const openings=[
 ['正面の扉',{...line([-14.61,-7.34],[-14.61,-1.82]),s0:1.24,s1:4.05,y0:.2,y1:3.14,tol:.3}],
 ['円形棟2階の扉',{...line([-15.17,-72.29],[-14.85,-69.15]),s0:.95,s1:2.38,y0:5.29,y1:7.98}],
 ['2階西の扉',{...line([-19.04,-48.41],[-20.41,-46.28]),s0:-.05,s1:1.42,y0:6.72,y1:9.4}],
 ['出口の扉',{...line([-18.07,-27.67],[-17.07,-24.45]),s0:1,s1:3.26,y0:7.13,y1:9.74}],
 // 踊り場の下の弧状外壁が、2階の売場への通路まで伸びていた。平面図の踊り場の内側2区間だけを抜く。
 ['踊り場から売場へ',{...line([-19.988,-24.911],[-18.598,-26.19]),s0:-.015,s1:1.91,y0:7.13,y1:10.17,tol:.05}],
 ['売場の間口',{...line(R(415,598),R(562,700)),s0:.42,s1:4.42,y0:7.12,y1:10.2}]
]
// 売場の上に既存の板状の蓋がある。会期写真では垂木と光る膜なので、その水平面だけを外す。
function openShop(mesh){
 const g=mesh.geometry,I=g.index.array,P=g.attributes.position;let n=0
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1])continue
  const q=[0,1,2].map(i=>{const k=I[j+i];return [...toLocal(P.getX(k),P.getZ(k)),P.getY(k)]})
  if(q.every(p=>Math.abs(p[2]-9.2)<.03&&p[0]<-20.9&&p[0]>-27.2&&p[1]>-35.1&&p[1]<-27)){I[j+1]=I[j+2]=I[j];n++}
 }
 if(n)g.index.needsUpdate=true
 return n
}

export function installHall({meshes,light,renderer,mobile}){
 const base=meshes.find(m=>m.userData.group===48&&m.userData.label==='3-48-0')
 if(!base)throw Error('中国館の外壁が見つかりません')
 const print=letters(mobile),paint=pictures(mobile),round=disc(mobile),held=[print,paint,round.map]
 round.show(discIndex(100))
 const release=()=>{for(const t of held.splice(0)){t.dispose();if(t.image)t.image.width=t.image.height=1}}
 let solid,glass
 try{
  const cuts=openings.map(([name,o])=>[name,cutOpening(base,o)]),lid=openShop(base)
  if(cuts.some(([,n])=>!n))throw Error('中国館の扉の位置が既存外壁と一致しません '+JSON.stringify(cuts))
  const uniforms={...light.uniforms,picture28:{value:paint},letter28:{value:print},disc28:{value:round.map}}
  const solidRoom=()=>new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms,vertexShader:'attribute float part28;\nvarying float part;\n'+vert.replace('U=uv;','U=uv;part=part28;'),fragmentShader:varying+air+source})
  solid=solidRoom()
  glass=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,uniforms:{...light.uniforms},vertexShader:vert,fragmentShader:varying+air+clear})
  const groups=[['主室と斜路',b=>{rooms(b);climbs(b)}],['1階の展示',(b,g)=>first(b,g)],['2階の展示と劇場',(b,g)=>{second(b,g);theatre(b,g)}],['屋外廊下と売場',(b,g)=>outside(b,g)]]
  const g=kit(),built=groups.map(([name,make],i)=>{const b=kit();make(b,g);return b.mesh(i?solidRoom():solid,name)})
  const panes=g.mesh(glass,'展示ケースのガラス');panes.renderOrder=3
  meshes.push(...built,panes)
  meshes.hallP28={cuts,lid,vertices:[...built,panes].map(m=>[m.name,m.geometry.attributes.position.count,m.geometry.index.count/3])}
 }catch(e){release();solid?.dispose();glass?.dispose();throw e}
 let active=true,last=-9
 return {
  floor:floorP28,
  update(camera,seconds){
   if(!active||Math.abs(seconds-last)<.25)return
   const [u,v]=toLocal(camera.position.x,camera.position.z)
   // 円盤は主室と回廊から見える時だけ描き替える。
   if(v<-60||v>6||u<-24||u>2||camera.position.y>9)return
   last=seconds;round.show(discIndex(seconds))
  },
  dispose(){if(!active)return;active=false;release()}
 }
}
