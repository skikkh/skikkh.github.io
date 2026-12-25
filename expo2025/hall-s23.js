// S23 アンゴラ館の館内。入口 → 大統領の挨拶 → 円形映写室 → 体験展示室 → 物販・喫茶・舞台 → 出口。
// 高さ・間隔は写真比率による概算を含む。根拠と残差は返却資料の比較表にまとめる。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {origin,WIDTH,DEPTH,FLOOR,DOOR,SIDE,CORNER,FRIEZE,PASS,SCREENS,HEART,PANEL,STAGE,PLATFORM,BENCH,COUNTER,ROOM,
 toWorld,toPlan,along,arc,drumWall,stools,panels,tables,antelopes,ropes,RACK,TABLE,MENU,FIGURES,openLeaves,level} from './hall-s23-plan.js'
import {prints,scenes} from './hall-s23-prints.js'

const C=.9587386,S=.284289,TAU=Math.PI*2
const HIGH={foyer:3.35,theatre:4.85,room:4.1,pass:2.9,soffit:3.08,frieze:4.83,deck:7.75}
const mix=(a,b,k)=>a+(b-a)*k
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

// 区画ごとの地明かりと器具。色は表示値、位置は [u,y,v]。
const zones={
 foyer:{base:[.62,.55,.53],lamps:[[8.8,3.0,1.0,.26],[6.4,3.0,1.35,.24],[4.2,3.0,1.35,.34]]},
 theatre:{base:[.24,.25,.31],lamps:[[7.3,3.2,7.3,.1]]},
 // 座席と床は周囲の映写面から光を受ける。
 seat:{base:[.56,.55,.6],lamps:[[7.3,4.4,12.5,.3],[12.5,4.0,7.3,.25],[2.5,4.0,7.3,.25]]},
 room:{base:[.44,.42,.39],lamps:[[16.2,3.8,4.4,.5],[18.6,3.8,3.6,.45],[21.0,3.8,4.6,.45],[23.6,3.8,3.4,.5],[17.6,3.8,1.9,.42],[21.8,3.8,1.9,.42]]},
 pass:{base:[.4,.37,.35],lamps:[[26.4,2.7,4.9,.35]]},
 hall:{base:[.56,.55,.6],lamps:[[29.4,5.9,3.2,.5],[31.2,5.9,7.6,.5],[34.6,6.2,8.6,.45],[37.8,6.2,6.2,.45],[38.9,6.2,10.5,.4]]},
 shop:{base:[.55,.51,.47],lamps:[[28.9,2.7,12.6,.3],[29.6,2.7,12.9,.3],[28.4,2.7,11.4,.2]]},
 soffit:{base:[.98,.94,.89],lamps:[]},
 panel:{base:[.78,.74,.68],lamps:[[16.2,3.8,4.4,.25],[18.6,3.8,3.6,.25],[21.0,3.8,4.6,.25],[23.6,3.8,3.4,.25]]},
 cafe:{base:[.62,.58,.54],lamps:[[34.6,2.5,13.2,.26],[36.6,2.5,13.6,.26]]},
 out:{base:[.78,.79,.82],lamps:[]}
}
function shade(zone,p,n){
 const z=zones[zone],k=z.base.map(v=>v*(.9+.1*n[1]))
 for(const [u,y,v,power] of z.lamps){
  const a=u-p[0],b=y-p[1],c=v-p[2],d=a*a+b*b+c*c,q=(a*n[0]+b*n[1]+c*n[2])/Math.sqrt(d+.01)
  const e=power*Math.max(0,q*.86+.14)/(.55+.16*d)
  k[0]+=e*1.08;k[1]+=e*.99;k[2]+=e*.86
 }
 // 床際と壁の取り合いは暗くする。
 if(Math.abs(n[1])<.5){const f=.84+.16*clamp(p[1]/.55);k[0]*=f;k[1]*=f;k[2]*=f}
 return k
}

function builder(base){
 const P=[],N=[],K=[],U=[],I=[]
 function vertex(p,n,color,uv,zone){
  const [x,z]=toWorld(p[0],p[2]),e=zone?shade(zone,p,n):[1,1,1]
  P.push(x,p[1]+base,z);N.push(C*n[0]+S*n[2],n[1],S*n[0]-C*n[2])
  K.push(color[0]*e[0],color[1]*e[1],color[2]*e[2]);U.push(uv?uv[0]:0,uv?uv[1]:0)
  return P.length/3-1
 }
 // 点は [u,y,v]。法線は明示。
 function face(points,n,color,zone,uvs){
  const j=points.map((p,i)=>vertex(p,n,color,uvs&&uvs[i],zone))
  for(let i=2;i<j.length;i++)I.push(j[0],j[i-1],j[i])
 }
 function patch(at,n,color,zone,nx,ny,uv){
  const start=P.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const s=i/nx,t=j/ny,p=at(s,t),q=typeof n==='function'?n(s,t):n
   vertex(p,q,color,uv?uv(s,t):null,zone)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const a=start+j*(nx+1)+i,b=a+1,c=a+nx+2,d=a+nx+1
   I.push(a,b,c,a,c,d)
  }
 }
 // 縦の面。toward の側から見て左から右へ s が進む。
 function wall(a,b,y0,y1,color,zone,toward,{uv,step=.75}={}){
  let du=b[0]-a[0],dv=b[1]-a[1],len=Math.hypot(du,dv)
  let n=[dv/len,0,-du/len]
  if((toward[0]-a[0])*n[0]+(toward[1]-a[1])*n[2]<0)n=n.map(e=>-e)
  // 見る人の右手は (-nv, nu)。
  if(du*-n[2]+dv*n[0]<0){[a,b]=[b,a]}
  patch((s,t)=>[mix(a[0],b[0],s),mix(y0,y1,t),mix(a[1],b[1],s)],n,color,zone,Math.max(1,Math.ceil(len/step)),Math.max(1,Math.ceil((y1-y0)/step)),uv)
 }
 function flat(a,b,y,color,zone,up=1,step=.9){
  patch((s,t)=>[mix(a[0],b[0],s),y,mix(a[1],b[1],t)],[0,up,0],color,zone,Math.max(1,Math.ceil(Math.abs(b[0]-a[0])/step)),Math.max(1,Math.ceil(Math.abs(b[1]-a[1])/step)))
 }
 function box(at,dir,hx,hz,y0,y1,color,zone,skip=''){
  const [c,s]=dir,q=(i,y,k)=>[at[0]+i*hx*c-k*hz*s,y,at[1]+i*hx*s+k*hz*c]
  face([q(-1,y1,-1),q(1,y1,-1),q(1,y1,1),q(-1,y1,1)],[0,1,0],color,zone)
  if(!skip.includes('b'))face([q(-1,y0,-1),q(1,y0,-1),q(1,y0,1),q(-1,y0,1)],[0,-1,0],color,zone)
  if(!skip.includes('f'))face([q(-1,y0,-1),q(1,y0,-1),q(1,y1,-1),q(-1,y1,-1)],[s,0,-c],color,zone)
  if(!skip.includes('k'))face([q(-1,y0,1),q(1,y0,1),q(1,y1,1),q(-1,y1,1)],[-s,0,c],color,zone)
  face([q(1,y0,-1),q(1,y0,1),q(1,y1,1),q(1,y1,-1)],[c,0,s],color,zone)
  face([q(-1,y0,-1),q(-1,y0,1),q(-1,y1,1),q(-1,y1,-1)],[-c,0,-s],color,zone)
 }
 // 断面 [半径,高さ] を回す。shape は楕円と向き。
 function lathe(at,profile,color,zone,{seg=12,a=1,b=1,turn=0,uv,from=0}={}){
  const start=P.length/3,c=Math.cos(turn),s=Math.sin(turn)
  for(let j=0;j<profile.length;j++){
   const [r,y,tone]=profile[j],q=profile[Math.max(0,j-1)],w=profile[Math.min(profile.length-1,j+1)]
   const dr=w[0]-q[0],dy=w[1]-q[1],l=Math.hypot(dr,dy)||1
   for(let i=0;i<=seg;i++){
    const k=TAU*i/seg,x=Math.cos(k)*a,z=Math.sin(k)*b,m=[c*Math.cos(k)-s*Math.sin(k),s*Math.cos(k)+c*Math.sin(k)]
    vertex([at[0]+r*(x*c-z*s),from+y,at[1]+r*(x*s+z*c)],[m[0]*dy/l,-dr/l,m[1]*dy/l],tone||color,uv?uv(i/seg,j/(profile.length-1)):null,zone)
   }
  }
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){
   const e=start+j*(seg+1)+i,f=e+1,g=e+seg+2,h=e+seg+1
   I.push(e,f,g,e,g,h)
  }
 }
 // 折れ線に沿う管。半径は点ごとに変えられる。
 function tube(points,radius,color,zone,seg=6){
  const start=P.length/3,r=i=>Array.isArray(radius)?radius[i]:radius
  for(let i=0;i<points.length;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
   const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   const x=new T.Vector3(0,Math.abs(d.y)>.9?0:1,Math.abs(d.y)>.9?1:0).cross(d).normalize(),y=d.clone().cross(x)
   for(let k=0;k<=seg;k++){
    const c=Math.cos(TAU*k/seg),s=Math.sin(TAU*k/seg),n=[x.x*c+y.x*s,x.y*c+y.y*s,x.z*c+y.z*s]
    vertex([points[i][0]+n[0]*r(i),points[i][1]+n[1]*r(i),points[i][2]+n[2]*r(i)],n,color,null,zone)
   }
  }
  for(let i=0;i<points.length-1;i++)for(let k=0;k<seg;k++){
   const e=start+i*(seg+1)+k,f=e+1,g=e+seg+2,h=e+seg+1
   I.push(e,f,g,e,g,h)
  }
 }
 function shape(points,y,color,zone,up=1){
  const tri=T.ShapeUtils.triangulateShape(points.map(([a,b])=>new T.Vector2(a,b)),[])
  const j=points.map(([u,v])=>vertex([u,y,v],[0,up,0],color,null,zone))
  for(const [a,b,c] of tri)I.push(j[a],j[b],j[c])
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(I);g.computeBoundingSphere()
  return g
 }
 return {vertex,face,patch,wall,flat,box,lathe,tube,shape,geometry,get count(){return I.length/3}}
}

const common=`
 vec2 toHall(vec3 p){vec2 q=p.xz-vec2(${origin[0]},${origin[1]});return vec2(q.x*${C}+q.y*${S},q.x*${S}-q.y*${C});}
 float rough(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z)-.5;}
`
function material(light,body,{uniforms={},before='',transparent=false}={}){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent,
  uniforms:{...light.uniforms,...uniforms},
  fragmentShader:varying+air+before+common+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal);
   vec3 eye=normalize(cameraPosition-P);
   if(dot(n,eye)<0.)n=-n;
   float on=max(night,after);
   vec2 q=toHall(P);
   // 食堂だけは東面の大きな窓から昼の光が入り、夜は紫を帯びた演出灯に寄る。
   // 斜め壁と幕板の内側（物販・喫茶）は、昼夜とも自前の灯で変わらない。
   float hall=smoothstep(25.4,27.2,q.x)*smoothstep(-.05,.7,dot(q-vec2(${CORNER[0]},${CORNER[1]}),vec2(.3237,-.9462)));
   vec3 room=mix(vec3(1.),mix(vec3(1.,1.02,1.05)*(1.+.34*exp(-(41.6-q.x)*.16)),vec3(.7,.69,1.05),on),hall);
   vec3 tint=col;float alpha=1.;
   ${body}
   gl_FragColor=vec4(haze(tint,P),alpha);
  }`})
}

// 前面の開口。既設の壁の写真座標を保ったまま、二つの入口と東の大窓だけを抜く。
function openWalls(meshes,base){
 const rest=meshes.find(m=>m.name==='S23 戸まわりの既存壁'),door=meshes.find(m=>m.name==='S23 玄関')
 if(!rest||!door||door.geometry.index.count!==855)return false
 const {position:p,uv,venue}=rest.geometry.attributes,W=[],A=[],J=[],offset=base.position.y
 const at=i=>[...toPlan(p.getX(i),p.getZ(i)),p.getY(i),uv.getX(i),uv.getY(i)]
 const a=at(0),b=at(1),d=at(3)
 const affine=(o,x,y,ax)=>(k,h)=>[3,4].map(i=>o[i]+(k-o[ax])/(x[ax]-o[ax])*(x[i]-o[i])+(h-o[2]-(k-o[ax])/(x[ax]-o[ax])*(x[2]-o[2]))/(y[2]-o[2])*(y[i]-o[i]))
 function piece(map,point,l,r,y0,y1){
  const j=W.length/3
  for(const [k,h]of [[l,y0],[r,y0],[r,y1],[l,y1]]){const [u,v]=point(k),[x,z]=toWorld(u,v);W.push(x,h,z);A.push(...map(k,h))}
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 const front=affine(a,b,d,0),line=u=>[u,0],low=-.025+offset,top=d[2],head=DOOR.height+offset
 const [e0,e1]=DOOR.entry,[x0,x1]=DOOR.exit
 for(const [l,r]of [[0,e0],[e1,x0],[x1,WIDTH]])piece(front,line,l,r,low,top)
 for(const [l,r]of [DOOR.entry,DOOR.exit])piece(front,line,l,r,head,top)
 // 東面。面274・275が館の右端の一枚壁であることを確かめてから置き換える。
 const I=base.geometry.index.array,q=base.geometry.attributes,east=[822,823,824,825,826,827].map(i=>{const k=I[i];return [...toPlan(q.position.getX(k),q.position.getZ(k)),q.position.getY(k)+offset,q.uv.getX(k),q.uv.getY(k)]})
 let window=false
 if(east.every(r=>Math.abs(r[0]-WIDTH)<.03&&r[1]>-.03&&r[1]<DEPTH+.03)){
  const pick=(v,y)=>east.find(r=>Math.abs(r[1]-v)<.05&&(y?r[2]>7:r[2]<1)),o=pick(0,0),s=pick(DEPTH,0),t=pick(0,1)
  if(o&&s&&t){
   const map=affine(o,s,t,1),side=v=>[WIDTH,v]
   piece(map,side,0,SIDE[0],low,t[2]);piece(map,side,SIDE[1],DEPTH,low,t[2])
   piece(map,side,SIDE[0],SIDE[1],low,SIDE[2]+offset);piece(map,side,SIDE[0],SIDE[1],SIDE[3]+offset,t[2])
   for(const i of [822,825])I[i+1]=I[i+2]=I[i]
   base.geometry.index.needsUpdate=true;window=true
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(W,3));g.setAttribute('uv',new T.Float32BufferAttribute(A,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(W.length/3).fill(venue.getX(0)),1))
 g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere()
 rest.geometry.dispose();rest.geometry=g
 // 閉じた黄土色の左扉・枠・奥の暗色板は、写真の全開状態に置き換える。左の額と庇の折板は残す。
 const D=door.geometry.index
 for(let i=0;i<D.count;i+=3)if(i<270||i>=735)D.array[i+1]=D.array[i+2]=D.array[i]
 D.needsUpdate=true
 return {window}
}

export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-88-0')
 if(!base||meshes.some(m=>m.name.startsWith('S23 館内')))return {floor(){}}
 const opened=openWalls(meshes,base)
 if(!opened)return {floor(){}}
 const Y=base.position.y,solid=builder(Y),near=builder(Y),print=builder(Y),screen=builder(Y),ground=builder(Y),glass=builder(Y)
 const A=prints(mobile?8/9:4/3),B=scenes(mobile?.5:1),paper=A.build(),film=B.build(),sheet=A.uv,view=B.uv
 const white=[.93,.92,.9],black=[.06,.06,.07],ink=[.11,.108,.12],red=[.74,.085,.115],deepRed=[.66,.07,.1],gold=[.87,.6,.12],cream=[.8,.775,.69],steel=[.63,.64,.67],one=[1,1,1]
 const rnd=random(4021)

 // ── 床。色分けはシェーダーで館の座標から決める。
 const mark=(a,b,zone)=>ground.patch((s,t)=>[mix(a[0],b[0],s),FLOOR,mix(a[1],b[1],t)],[0,1,0],one,zone,Math.ceil((b[0]-a[0])/.8),Math.ceil((b[1]-a[1])/.8),(s,t)=>[mix(a[0],b[0],s),mix(a[1],b[1],t)])
 mark([2.7,.0],[10.9,2.6],'foyer');mark([.02,2.6],[14.52,14.62],'seat');mark([14.5,.02],[25.4,6.78],'room')
 mark([25.4,.02],[41.6,14.62],'hall')

 // ── 前室。赤い天井と壁、白い曲面、花弁柄。
 {const line=[[2.7,.02],[10.86,.02],[9.74,2.76],...drumWall.slice(0,14).reverse(),[5.67,2.62],[2.7,2.62]];for(const [a,b]of [[2.7,5.67],[5.67,8.2],[8.2,10.86]]){const top=line.filter(([u,v])=>v>2&&u>=a-.01&&u<=b+.01).sort((p,q)=>q[0]-p[0]);const cut=u=>u<=9.74?null:2.76*(10.86-u)/1.12;solid.shape([[a,.02],[b,.02],...(b===8.2?[[8.2,2.24]]:[]),...top.filter(([u,v])=>cut(u)===null||v<=cut(u)+.01),...(a===8.2?[[8.2,2.24]]:[])],HIGH.foyer,deepRed,'foyer',-1)}}
 const F=[6,1.3]
 solid.wall([2.71,.1],[DOOR.entry[0],.1],0,HIGH.foyer,red,'foyer',F);solid.wall([DOOR.entry[1],.1],[10.86,.1],0,HIGH.foyer,red,'foyer',F)
 solid.wall([DOOR.entry[0],.1],[DOOR.entry[1],.1],DOOR.height,HIGH.foyer,red,'foyer',F)
 solid.wall([2.73,.1],[2.73,2.62],0,HIGH.foyer,red,'foyer',F)
 // 左へ進む通路。正面側の壁に標語、突き当たりに肖像。
 print.wall([3.05,.108],[5.55,.108],.95,2.54,one,'foyer',F,{uv:sheet('motto')})
 print.wall([2.742,.85],[2.742,1.87],.98,2.33,one,'foyer',F,{uv:sheet('portrait')})
 print.wall([2.74,.72],[2.74,2.0],2.5,2.75,one,'foyer',F,{uv:sheet('greeting')});print.wall([2.74,.72],[2.74,2.0],.6,.85,one,'foyer',F,{uv:sheet('nameplate')})
 for(const [a,b,y0,y1]of [[.78,.86,.91,2.4],[1.86,1.94,.91,2.4]])near.box([2.765,(a+b)/2],[0,1],(b-a)/2,.035,y0,y1,[.86,.62,.2],'foyer')
 for(const y of [.91,2.32])near.box([2.765,1.36],[0,1],.58,.035,y,y+.08,[.9,.66,.24],'foyer')
 print.wall([10.86,.1],[9.74,2.74],0,HIGH.foyer,one,'foyer',F,{uv:sheet('health')})
 // 曲面の外側（前室側）と内側（映写室側）。
 {
  const n=15,line=drumWall.slice(0,n),len=[0];for(let i=1;i<n;i++)len.push(len[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const uv=sheet('drum')
  for(let i=1;i<n;i++){
   const a=line[i-1],b=line[i],l=len[i-1]/len[n-1],r=len[i]/len[n-1]
   print.wall(a,b,0,HIGH.foyer,one,'foyer',[a[0],-6],{uv:(s,t)=>uv(l+(r-l)*s,t)})
  }
  for(let i=1;i<drumWall.length;i++){
   const a=drumWall[i-1],b=drumWall[i]
   solid.wall([a[0],a[1]+.09],[b[0],b[1]+.09],0,HIGH.theatre,[.27,.26,.28],'theatre',HEART)
  }
 }
 // 映写室へ入る黒い幕。中央を開け、左右に寄せたひだを立体で作る。
 for(const [from,to]of [[2.74,3.32],[5.02,5.68]])near.patch((s,t)=>{const u=mix(from,to,s);return [u,.02+t*2.95,2.64+.055*Math.sin(s*28)]},[0,0,-1],[.045,.043,.05],'foyer',28,1)
 solid.wall([2.71,2.62],[5.7,2.62],2.72,HIGH.foyer,black,'foyer',F)
 solid.wall([2.71,2.7],[5.7,2.7],2.72,HIGH.theatre,black,'theatre',HEART)
 near.box([4.2,2.64],[1,0],1.52,.025,2.93,2.98,[.2,.2,.21],'foyer')
 near.box([5.9,1.2],[1,0],3,.02,3.2,3.24,black,'foyer')
 function spot(u,v,y,du=0,dv=.5,zone='room',tone=ink){
  near.tube([[u,y,v],[u,y-.09,v]],.014,tone,zone,5);near.tube([[u,y-.08,v],[u+du*.2,y-.24,v+dv*.2]],[.045,.05],tone,zone,8)
  near.lathe([u+du*.205,v+dv*.205],[[0,0],[.042,.004]],[2.1,1.9,1.55],null,{seg:8,from:y-.25})
 }
 for(const u of [3.6,4.7,6,7.4,8.4])spot(u,1.2,3.2,u<5?-.8:.2,u<5?0:.9,'foyer')

 // ── 映写室。七枚の弧、黒い隙間、床と天井の環、三重の鼓形座席。
 const H=HIGH.theatre
 solid.wall([.08,.1],[.08,14.56],0,H,[.1,.1,.12],'theatre',HEART);solid.wall([.08,14.55],[14.5,14.55],0,H,[.1,.1,.12],'theatre',HEART)
 solid.wall([14.47,ROOM.entry[1]],[14.47,14.56],0,H,[.1,.1,.12],'theatre',HEART);solid.wall([.06,2.62],[2.74,2.62],0,H,[.1,.1,.12],'theatre',HEART);solid.wall([14.47,3.84],[14.47,ROOM.entry[0]],0,H,[.12,.12,.14],'theatre',HEART)
 solid.wall([14.47,ROOM.entry[0]],[14.47,ROOM.entry[1]],2.62,H,[.12,.12,.14],'theatre',HEART)
 solid.flat([.05,2.1],[14.5,14.6],H,[.5,.51,.58],'theatre',-1,1.2)
 for(let v=2.9;v<14.5;v+=.455)near.box([7.27,v],[1,0],7.2,.006,H-.006,H,[.12,.12,.15],'theatre','b')
 SCREENS.forEach((s,k)=>{
  const line=arc(s,mobile?10:16),uv=view('screen'+k),n=line.length-1
  for(let i=0;i<n;i++){
   const a=line[i],b=line[i+1]
   // 弧は館の内側から見て右端が始点。版の左右を揃える。
   const cross=(b[0]-a[0])*(HEART[1]-a[1])-(b[1]-a[1])*(HEART[0]-a[0]),rightToLeft=cross>0
   const lo=rightToLeft?1-(i+1)/n:i/n
   screen.wall(a,b,.14,4.42,one,null,HEART,{uv:(x,t)=>uv(lo+x/n,t),step:9})
   const out=p=>{const d=[p[0]-HEART[0],p[1]-HEART[1]],l=Math.hypot(...d);return [p[0]+d[0]/l*.07,p[1]+d[1]/l*.07]}
   solid.wall(out(a),out(b),0,4.47,[.2,.2,.22],'theatre',[2*a[0]-HEART[0],2*a[1]-HEART[1]])
   solid.wall(a,b,0,.14,black,'theatre',HEART);solid.face([[a[0],4.42,a[1]],[b[0],4.42,b[1]],[out(b)[0],4.42,out(b)[1]],[out(a)[0],4.42,out(a)[1]]],[0,1,0],[.2,.2,.22],'theatre')
  }
  for(const p of [line[0],line[n]])near.box(p,[1,0],.04,.04,0,4.5,black,'theatre')
 })
 near.lathe(HEART,[[0,3.3],[1.45,3.3],[1.5,3.34],[1.5,3.5],[1.45,3.54],[0,3.54]],[.52,.44,.46],'theatre',{seg:36})
 {
  // 天井中央の角トラス。四辺の上下弦と斜材、投影機、首振り灯。
  const R=2.25,bar=(a,b,r=.02)=>near.tube([a,b],r,[.36,.36,.4],'seat',5)
  const corner=[[-R,-R],[R,-R],[R,R],[-R,R]].map(([a,b])=>[HEART[0]+a,HEART[1]+b])
  corner.forEach((a,i)=>{
   const b=corner[(i+1)%4]
   for(const y of [3.98,4.28])bar([a[0],y,a[1]],[b[0],y,b[1]],.025)
   for(let k=0;k<9;k++){const p=k/9,q=(k+1)/9;bar([mix(a[0],b[0],p),k%2?4.28:3.98,mix(a[1],b[1],p)],[mix(a[0],b[0],q),k%2?3.98:4.28,mix(a[1],b[1],q)],.012)}
   bar([a[0],4.28,a[1]],[a[0],H,a[1]],.012)
   const m=[mix(a[0],b[0],.5),mix(a[1],b[1],.5)],d=[(b[0]-a[0])/(2*R),(b[1]-a[1])/(2*R)]
   near.box(a,[.7071,.7071],.26,.3,3.5,3.92,[.09,.09,.1],'theatre');near.box(m,d,.22,.28,3.56,3.9,[.1,.1,.115],'theatre')
   const o=[m[0]-HEART[0],m[1]-HEART[1]],l=Math.hypot(...o)
   near.lathe([m[0]+o[0]/l*.3,m[1]+o[1]/l*.3],[[0,3.7],[.06,3.72],[.07,3.76]],[.5,.6,.85],null,{seg:10})
   for(const f of [.22,.78]){const p=[mix(a[0],b[0],f)+o[0]/l*1.4,mix(a[1],b[1],f)+o[1]/l*1.4];bar([p[0],H,p[1]],[p[0],4.3,p[1]],.018);near.lathe(p,[[.03,4.3],[.1,4.2],[.13,3.98],[.1,3.86],[0,3.85]],ink,'theatre',{seg:10})}
  })
  for(let i=1;i<6;i++){const k=-R+i*2*R/6;bar([HEART[0]+k,4.28,HEART[1]-R],[HEART[0]+k,4.28,HEART[1]+R],.014);bar([HEART[0]-R,4.28,HEART[1]+k],[HEART[0]+R,4.28,HEART[1]+k],.014)}
  for(let i=0;i<4;i++){const k=i*TAU/4+.4;bar([HEART[0]+1.2*Math.cos(k),3.5,HEART[1]+1.2*Math.sin(k)],[HEART[0]+1.2*Math.cos(k),4.28,HEART[1]+1.2*Math.sin(k)],.008)}
 }
 const leather=[.6,.46,.37],drum=[.15,.145,.155],band=[.55,.38,.2]
 for(const p of stools)near.lathe(p,[[.168,0,drum],[.172,.05,band],[.165,.07,drum],[.108,.235,drum],[.16,.38,drum],[.176,.42,drum],[.178,.45,band],[.165,.468,leather],[0,.47,leather]],drum,'seat',{seg:mobile?8:14})
 // 出口側の壁。誘導灯と閉じた扉。
 near.box([13.9,3.94],[1,0],.44,.03,0,2.1,[.2,.2,.22],'theatre');print.wall([14.44,5.62],[14.44,6.14],2.7,2.96,[1.25,1.25,1.25],null,HEART,{uv:sheet('exit')})

 // ── 体験展示室。淡い樹木壁画、奥の濃い天井、斜めに立つ4枚の展示板。
 const R0=ROOM.u[0],R1=ROOM.u[1],V1=ROOM.v[1],M=[20,3.3],dark=[.115,.118,.125],top=2.98
 solid.flat([R0-.1,0],[R1+.1,V1],HIGH.room,[.24,.235,.235],'room',-1,1.2)
 for(let v=.35;v<V1;v+=.52)near.box([19.97,v],[1,0],5.4,.006,HIGH.room-.006,HIGH.room,[.1,.1,.105],'room','b')
 for(const [a,b,image]of [[[R0,V1-.1],[R1,V1-.1],'meadow'],[[R0,.1],[R1,.1],'forest']]){
  screen.wall(a,b,0,top,[.92,.9,.86],'room',M,{uv:view(image)});solid.wall(a,b,top,HIGH.room,dark,'room',M)
 }
 for(const [a,b,y]of [[0,ROOM.entry[0],0],[ROOM.entry[1],V1,0],[ROOM.entry[0],ROOM.entry[1],2.62]]){solid.wall([R0+.02,a],[R0+.02,b],y,top,cream,'room',M);solid.wall([R0+.02,a],[R0+.02,b],top,HIGH.room,dark,'room',M)}
 for(const [a,b,y]of [[0,ROOM.exit[0],0],[ROOM.exit[1],V1,0],[ROOM.exit[0],ROOM.exit[1],2.62]]){solid.wall([R1-.02,a],[R1-.02,b],y,top,cream,'room',M);solid.wall([R1-.02,a],[R1-.02,b],top,HIGH.room,dark,'room',M)}
 for(const [u0,u1,range]of [[14.47,R0+.02,ROOM.entry],[R1-.02,25.44,ROOM.exit]]){
  for(const v of range)solid.face([[u0,0,v],[u1,0,v],[u1,2.62,v],[u0,2.62,v]],[0,0,v===range[0]?1:-1],ink,'room')
  solid.face([[u0,2.62,range[0]],[u1,2.62,range[0]],[u1,2.62,range[1]],[u0,2.62,range[1]]],[0,-1,0],ink,'room')
 }
 function monitor(at,right,normal,name,zone='room'){
  // 縦型画面。薄い白枠、発光面、左右の丸い操作部、下げた受話器と曲線のコード。
  const p=(x,y,o)=>[at[0]+right[0]*x+normal[0]*o,y,at[1]+right[1]*x+normal[1]*o],n=[normal[0],0,normal[1]],[w,l,h]=[.375,.92,2.2]
  near.box([at[0]+normal[0]*.03,at[1]+normal[1]*.03],right,w+.035,.03,l-.04,h+.04,[.84,.84,.85],zone)
  const uv=sheet('m:'+name)
  print.face([p(-w,l,.064),p(w,l,.064),p(w,h,.064),p(-w,h,.064)],n,[1.08,1.08,1.08],null,[uv(0,0),uv(1,0),uv(1,1),uv(0,1)])
  for(const x of [-.2,.2]){
   near.tube([p(x,.79,0),p(x,.79,.06)],.052,black,zone,12);near.lathe([p(x,0,.06)[0],p(x,0,.06)[2]],[[0,.735],[.036,.75],[.036,.83],[0,.845]],[.16,.16,.17],zone,{seg:8})
   near.tube([p(x,.74,.055),p(x+.05,.58,.075),p(x+.13,.55,.07),p(x+.17,.66,.045),p(x+.16,.8,.02)],.006,black,zone,4)
  }
 }
 const posters={plants:'plants',child:'child',women:'women',health:'health'}
 for(const q of panels){
  const {at,dir,face:f,id}=q,h=PANEL.half,k=PANEL.thick,p=(x,y,o)=>[at[0]+dir[0]*x+f[0]*o,y,at[1]+dir[1]*x+f[1]*o]
  // 肖像面の人から見た右手。
  const sign=dir[0]*-f[1]+dir[1]*f[0]>0?1:-1,right=dir.map(e=>e*sign),weave=sheet('weave'),art=sheet('p:'+posters[id])
  const quad=(o,n,uv,flip)=>print.patch((s,t)=>p(mix(-h,h,flip?1-s:s)*sign,mix(.02,PANEL.height,t),o),[n[0],0,n[1]],one,'panel',3,7,uv)
  quad(k,f,art,false);quad(-k,f.map(e=>-e),weave,true)
  for(const x of [-h,h]){const n=dir.map(e=>e*Math.sign(x));print.patch((s,t)=>p(x,mix(.02,PANEL.height,t),mix(-k,k,s)),[n[0],0,n[1]],one,'panel',1,7,(s,t)=>weave(.04+s*.26,t))}
  near.box(at,dir,h,k,PANEL.height-.01,PANEL.height+.02,[.42,.27,.14],'room')
  const back=f.map(e=>-e);monitor([at[0]+back[0]*k,at[1]+back[1]*k],right.map(e=>-e),back,{women:'health',health:'women'}[id]||id)
 }
 // 館内図で両長手壁に示された薄い画面。
 for(const u of [16.75,22.15])monitor([u,.1],[-1,0],[0,1],u<20?'medic':'women')
 for(const u of [16.8,23.2])monitor([u,V1-.1],[1,0],[0,-1],u<20?'medic':'women')
 near.box([R1-.045,1.75],[0,1],.46,.02,0,2.12,[.76,.735,.655],'room');near.tube([[R1-.09,1.0,1.42],[R1-.09,1.18,1.42]],.012,[.5,.5,.5],'room',6)
 print.wall([R1-.03,1.5],[R1-.03,2.0],2.28,2.53,[1.25,1.25,1.25],null,M,{uv:sheet('exit')})
 for(const v of [1.25,5.35]){near.box([20,v],[1,0],4.9,.02,3.72,3.76,black,'room');for(let i=0;i<8;i++)spot(15.6+i*1.25,v,3.72,(i%2-.5)*.5,v<3?.75:-.75)}

 // ── 体験室から食堂へ折れる短い通路。
 const P0=along(PASS[0],0),P1=along(PASS[1],0),mid=[26.4,4.9]
 solid.wall([25.42,6.17],P0,0,HIGH.pass,ink,'pass',mid);solid.wall([25.42,3.62],P1,0,HIGH.pass,ink,'pass',mid)
 solid.shape([[25.42,6.17],P0,P1,[25.42,3.62]],HIGH.pass,ink,'pass',-1)
 for(const [a,b]of [[3.62,ROOM.exit[0]],[ROOM.exit[1],6.17]])solid.wall([25.43,a],[25.43,b],0,HIGH.pass,ink,'pass',mid)
 solid.wall([25.43,3.62],[25.43,6.17],2.62,HIGH.pass,ink,'pass',mid)
 print.wall([25.45,5.0],[25.45,5.52],2.64,2.88,[1.25,1.25,1.25],null,mid,{uv:sheet('exit')})

 // ── 物販と食堂を分ける斜めの金色壁。黒棚、編み皿、大柄の幕板。
 const inHall=along(5,4),fine=sheet('goldFine'),tile=(len,h)=>(s,t)=>fine((s*len/.9)%1,(t*h/.9)%1)
 function goldWall(t0,t1,b,y0,y1,toward,zone='hall'){
  // 細かな花弁地は継ぎ目が出ないよう90cmごとに版を区切る。
  const n=Math.max(1,Math.round(Math.abs(t1-t0)/.9)),m=Math.max(1,Math.round((y1-y0)/.9))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)print.wall(along(mix(t0,t1,i/n),b),along(mix(t0,t1,(i+1)/n),b),mix(y0,y1,j/m),mix(y0,y1,(j+1)/m),one,zone,toward,{uv:(s,t)=>fine(s,t)})
 }
 goldWall(2.98,PASS[0],.0,0,HIGH.soffit,inHall);goldWall(PASS[1],10.52,0,0,HIGH.soffit,inHall)
 print.wall(along(PASS[0],0),along(PASS[1],0),HIGH.pass,HIGH.soffit,one,'hall',inHall,{uv:(s,t)=>fine(s,t*.2)})
 ;[2.55,1.98,1.45,.98].forEach((y,i)=>{
  const r=[.27,.255,.225,.18][i],c=along(3.5+(i%2)*.06,.035),uv=sheet('basket'),n=24
  for(let k=0;k<n;k++){
   const e=q=>[along(3.5+(i%2)*.06+Math.cos(q)*r,.035),y+Math.sin(q)*r],[a,ya]=e(k*TAU/n),[b,yb]=e((k+1)*TAU/n)
   print.face([[c[0],y,c[1]],[a[0],ya,a[1]],[b[0],yb,b[1]]],[.9462,0,.3237],one,'hall',[uv(.5,.5),uv(.5+.49*Math.cos(k*TAU/n),.5+.49*Math.sin(k*TAU/n)),uv(.5+.49*Math.cos((k+1)*TAU/n),.5+.49*Math.sin((k+1)*TAU/n))])
  }
 })
 // 幕板。円から円まで2.38m、上下は写真から3.08〜4.83m。角で折れて正面側へも続く。
 const unit=2.38,shift=.97,art=sheet('frieze')
 function ribbon(point,length,toward){
  for(let x=shift-unit;x<length;x+=unit){
   const a=Math.max(0,x),b=Math.min(length,x+unit)
   if(b-a<.02)continue
   print.wall(point(a),point(b),HIGH.soffit,HIGH.frieze,one,'hall',toward,{uv:(s,t)=>{const l=(a-x)/unit,r=(b-x)/unit;return art(flip?1-(l+(r-l)*(1-s)):l+(r-l)*s,t)}})
  }
 }
 let flip=false
 ribbon(b=>along(0,b),FRIEZE,inHall);flip=true;ribbon(t=>along(t,0),10.5,inHall)
 // 幕板の上と裏。上部は暗い吹抜けとして閉じる。
 solid.wall(along(0,0),along(10.52,0),HIGH.frieze,HIGH.deck,[.1,.1,.115],'hall',inHall)
 solid.shape([along(0,0),along(0,FRIEZE),[39.33,14.56],[25.42,14.56],[25.42,10]],HIGH.soffit,[.86,.84,.82],'soffit',-1)
 solid.shape([along(0,0),along(0,FRIEZE),[39.33,14.56],[25.42,14.56],[25.42,10]],HIGH.frieze,[.12,.12,.13],'hall',1)

 // 棚。箱割りごとに実際の奥行きと仕切りを持たせ、写真の品目を種類別に置く。
 function rack(point,right,normal,cols,width,rows,deep,y0,pitch,zone){
  const len=cols*width,p=(x,o)=>[point[0]+right[0]*x+normal[0]*o,point[1]+right[1]*x+normal[1]*o],front=p(len/2,2),leaf=sheet('leaf')
  print.wall(p(0,.012),p(len,.012),y0,HIGH.soffit,one,zone,front,{uv:(s,t)=>leaf(s,t)})
  const n=[right[0],right[1]]
  for(let i=0;i<=cols;i++)near.box(p(i*width,deep/2),n,.011,deep/2,y0,y0+rows*pitch-.06,[.12,.12,.135],zone,'b')
  for(let j=0;j<rows;j++)near.box(p(len/2,deep/2),n,len/2,deep/2,y0+j*pitch-.011,y0+j*pitch+.011,[.12,.12,.135],zone)
  near.box(p(len/2,(deep+.05)/2),n,len/2,(deep+.05)/2,.03,y0-.012,[.8,.1,.12],zone)
  for(let i=1;i<cols;i++)near.box(p(i*width,deep+.051),n,.003,.002,.05,y0-.03,[.45,.05,.07],zone)
  return (i,j,kind,seed)=>goods(p((i+.5)*width,deep*.55),y0+j*pitch+.012,kind,seed,zone,right)
 }
 function goods(at,y,kind,seed,zone,right){
  const r=random(seed*97+13),wood=[[.17,.1,.07],[.3,.17,.1],[.1,.075,.07]][seed%3],bright=[[.75,.2,.17],[.2,.42,.62],[.85,.66,.22],[.62,.35,.6],[.24,.5,.38]][seed%5]
  const put=(x,h,z=0)=>[at[0]+right[0]*x-right[1]*z,y+h,at[1]+right[1]*x+right[0]*z]
  if(kind==='bowl')near.lathe(at,[[.05,0,[.8,.7,.5]],[.045,.04,bright],[.1,.075,[.86,.78,.6]],[.155,.13,bright],[.165,.145,[.88,.8,.62]],[.14,.13,[.7,.58,.4]],[.03,.065,bright]],bright,zone,{seg:14,from:y})
  else if(kind==='figure'){
   // 荷を頭に載せる立像・座像。
   const h=.25+r()*.08
   near.lathe(at,[[.045,0],[.045,.02],[.024,.03],[.036,h*.3],[.022,h*.52],[.033,h*.66],[.013,h*.74]],wood,zone,{seg:8,from:y,b:.75});near.lathe(at,[[.008,h*.74],[.027,h*.8],[.024,h*.9],[.006,h*.95]],wood,zone,{seg:8,from:y})
   near.lathe(at,[[0,h*.94],[.05,h*.97],[.045,h*1.05],[0,h*1.06]],seed%3?wood:bright,zone,{seg:8,from:y});near.tube([put(.03,h*.62),put(.07,h*.72,.02),put(.035,h*.95)],.008,wood,zone,5);near.tube([put(-.03,h*.62),put(-.06,h*.45,.03),put(-.02,h*.35,.04)],.008,wood,zone,5)
  }else if(kind==='doll'){
   // 布を巻いた小さな立像。顔と腕は濃い木、頭に平たい籠か布。
   const dark=[.2,.12,.085],pale=[.82,.76,.62]
   near.lathe(at,[[.042,0,dark],[.045,.012,bright],[.034,.085,bright],[.026,.12,bright],[.032,.121,pale],[.03,.15,pale],[.011,.165,dark],[.012,.175,dark],[.024,.195,dark],[.023,.218,dark],[.03,.22,bright],[.026,.243,bright],[0,.25,bright]],bright,zone,{seg:9,from:y,b:.8})
   near.tube([put(.03,.145),put(.052,.1,.008),put(.02,.085,.036)],.0075,dark,zone,5);near.tube([put(-.03,.145),put(-.05,.17,.004),put(-.027,.222)],.0075,dark,zone,5)
  }else if(kind==='animal'){
   const w=[.09,.07,.065]
   near.tube([put(-.09,.1),put(-.06,.115),put(.03,.115),put(.075,.13),put(.1,.16),put(.13,.15)],[.012,.042,.046,.034,.03,.012],w,zone,8)
   for(const [x,z]of [[-.06,.022],[-.06,-.022],[.05,.022],[.05,-.022]])near.tube([put(x,.1,z),put(x+.006,.05,z),put(x,0,z)],[.016,.011,.012],w,zone,5)
   for(const z of [-.012,.012])near.tube([put(.095,.18,z),put(.07,.22,z*2),put(.03,.215,z*2.4)],[.006,.005,.002],w,zone,4)
  }else if(kind==='jar'){
   const g=[.62,.68,.7];near.lathe(at,[[.05,0],[.058,.02],[.058,.12],[.035,.15],[.038,.16],[.014,.185],[.02,.2],[0,.215]],g,zone,{seg:10,from:y})
  }else if(kind==='purse'){
   near.box([at[0],at[1]],right,.105,.035,y,y+.105,bright,zone);for(let i=0;i<8;i++)near.lathe([at[0]+right[0]*(i%4-1.5)*.05+right[1]*.036,at[1]+right[1]*(i%4-1.5)*.05-right[0]*.036],[[0,y+.028+(i>>2)*.045],[.017,y+.034+(i>>2)*.045],[0,y+.042+(i>>2)*.045]],[[.9,.75,.2],[.85,.3,.2],[.25,.6,.4]][i%3],zone,{seg:6})
   near.tube([put(-.1,.1),put(-.06,.17),put(.06,.17),put(.1,.1)],.005,[.3,.2,.13],zone,4)
  }
 }
 {
  // 斜め壁の棚：左端は編み鉢、二列目から人物・人形・動物・仮面。
  const place=rack(along(2.95,0),[-.3237,.9462],[.9462,.3237],6,.485,5,.33,.66,.478,'hall')
  const kinds=['bowl','bowl','figure','doll','animal','figure']
  for(let j=0;j<5;j++)for(let i=0;i<6;i++)if(!(i===5&&j===0))place(i,j,kinds[i],i*7+j*3+1)
  // 店内の奥と右。上段はガラス瓶、中段に小像と編み籠、下段に鞄と小箱。
  const back=rack([27.3,14.56],[1,0],[0,-1],7,.5,5,.34,.66,.478,'shop'),side=rack([30.85,14.55],[0,-1],[-1,0],5,.52,5,.34,.66,.478,'shop')
  for(const [put,n,seed]of [[back,7,3],[side,5,51]])for(let j=0;j<5;j++)for(let i=0;i<n;i++){
   const kind=j===4?'jar':j===3?((i+n)%3===0?'jar':null):j===2?(n===5?'purse':i%2?'figure':'doll'):j===1?(n===5?'purse':['doll','figure','bowl'][i%3]):['purse','bowl','doll'][i%3]
   if(kind)put(i,j,kind,seed+i*5+j*11)
  }
 }
 const shopHeart=[29,12.6]
 print.wall([27.27,11.05],[27.27,14.56],0,HIGH.soffit,one,'shop',shopHeart,{uv:sheet('shop')})
 // 出入口側の袖は金色、VIP通路側は地紋。
 near.box([27.25,11.05],[1,0],.035,.035,0,HIGH.soffit,gold,'hall');solid.wall([27.23,11.05],[27.23,14.56],0,HIGH.soffit,gold,'cafe',[26,12])
 solid.wall([25.44,10.02],[25.44,11.72],0,HIGH.soffit,white,'cafe',[26.5,12]);for(const v of [10.42,11.24])near.box([25.47,v],[0,1],.4,.02,0,2.12,[.88,.875,.86],'cafe')
 near.tube([[25.52,.92,10.86],[25.52,1.14,10.86]],.014,[.5,.5,.51],'cafe',6)
 print.wall([25.44,11.72],[25.44,14.56],0,HIGH.soffit,one,'cafe',[26.5,12],{uv:sheet('vip')})
 solid.wall([25.44,14.54],[27.25,14.54],0,HIGH.soffit,white,'cafe',[26,12]);near.box([26.35,14.51],[1,0],.88,.018,0,2.12,[.12,.13,.15],'cafe');near.tube([[26.95,.95,14.45],[26.95,1.2,14.45]],.013,[.6,.6,.62],'cafe',6)
 // 丸台の木像、鞄の什器。
 near.lathe(TABLE.at,[[.34,.66],[.35,.68],[0,.69]],[.42,.27,.15],'shop',{seg:18});for(let i=0;i<3;i++){const k=i*TAU/3;near.tube([[TABLE.at[0]+.1*Math.cos(k),.67,TABLE.at[1]+.1*Math.sin(k)],[TABLE.at[0]+.27*Math.cos(k),0,TABLE.at[1]+.27*Math.sin(k)]],.011,ink,'shop',5)}
 for(let i=0;i<9;i++){const k=i*TAU/8,r=i?.22:0;goods([TABLE.at[0]+r*Math.cos(k),TABLE.at[1]+r*Math.sin(k)],.69,i%4===2?'animal':'figure',i*3+2,'shop',[Math.cos(k*1.7),Math.sin(k*1.7)])}
 {
  const c=RACK.at,d=[.9462,.3237];for(const s of [-1,1]){near.tube([[c[0]+d[0]*s*.42,0,c[1]+d[1]*s*.42],[c[0]+d[0]*s*.42,1.72,c[1]+d[1]*s*.42]],.014,ink,'shop',6);near.box([c[0]+d[0]*s*.42,c[1]+d[1]*s*.42],[-d[1],d[0]],.24,.014,.02,.045,ink,'shop')}
  near.tube([[c[0]-d[0]*.42,1.72,c[1]-d[1]*.42],[c[0]+d[0]*.42,1.72,c[1]+d[1]*.42]],.014,ink,'shop',6)
  const cloth=['samakaka','floral','samakaka','skirt','violet','samakaka']
  for(let i=0;i<6;i++){const x=-.3+.3*(i%3),y=i<3?1.42:.78,o=[c[0]+d[0]*x+.12*(i%2?d[1]:-d[1]),c[1]+d[1]*x-.12*(i%2?d[0]:-d[0])],uv=sheet(cloth[i])
   for(const s of [-1,1])print.patch((a,b)=>{const w=mix(-.17,.17,a),h=mix(-.36,0,b),q=s*(.03+.055*Math.sin(b*3.1));return [o[0]+d[0]*w-d[1]*q,y+h,o[1]+d[1]*w+d[0]*q]},[d[1]*-s,0,d[0]*s],one,'shop',4,4,uv)
   for(const s of [-1,1])near.tube([[o[0]+d[0]*-.09,y-.01,o[1]-d[1]*.09],[o[0]-d[1]*s*.02,y+.25,o[1]+d[0]*s*.02],[o[0]+d[0]*.09,y-.01,o[1]+d[1]*.09]],.009,ink,'shop',4)}
 }
 near.box([28.9,12.0],[1,0],1.35,.02,2.98,3.02,black,'shop');for(let i=0;i<6;i++)spot(27.75+i*.46,12.0,2.98,(i%2-.5)*.7,.8,'shop')
 near.lathe([26.5,11.6],[[.012,2.62],[.02,2.62],[.09,2.6],[.19,2.5],[.2,2.44]],black,'cafe',{seg:16});near.lathe([26.5,11.6],[[0,2.5],[.18,2.45]],[1.5,1.05,.4],null,{seg:16});near.tube([[26.5,2.6,11.6],[26.5,HIGH.soffit,11.6]],.006,black,'cafe',4)

 // ── 物販と喫茶の間。奥は関係者の閉じた扉。
 solid.wall([30.87,11.8],[30.87,11.62],0,HIGH.soffit,gold,'hall',[31.5,11.6]);{const uv=sheet('goldZig');print.wall([30.89,11.8],[30.89,14.56],0,HIGH.soffit,one,'cafe',[32,12.5],{uv})}
 near.box([30.87,11.77],[.9462,.3237],.07,.07,0,HIGH.soffit,gold,'hall')
 solid.wall([30.87,14.54],[32.87,14.54],0,HIGH.soffit,[.78,.76,.75],'cafe',[31.9,13]);for(const u of [31.45,32.35])near.box([u,14.5],[1,0],.44,.02,0,2.15,[.13,.17,.21],'cafe')
 near.box([31.78,14.46],[1,0],.012,.012,.85,1.35,[.75,.75,.76],'cafe')
 solid.wall([32.87,13.0],[32.87,14.56],0,HIGH.soffit,[.8,.785,.77],'cafe',[31.8,13.4]);solid.wall([32.93,13.0],[32.93,14.56],0,HIGH.soffit,white,'cafe',[35,13.8])

 // ── 喫茶 IMBONDEIRO。柱、冷蔵庫、案内壁、模様の腰壁、半球の灯具。
 const inCafe=along(-1,10),cafeRight=[.9462,.3237]
 print.wall(along(.0,7.18),along(.0,7.78),0,HIGH.soffit,one,'hall',inHall,{uv:sheet('pillar')});near.box(along(-.13,7.48),cafeRight,.3,.12,0,HIGH.soffit,ink,'hall','f')
 for(const [b,tone]of [[8.02,.62],[8.0,0]])if(tone){
  const c=along(-.42,b-.0),d=cafeRight
  near.box(c,d,.3,.3,.06,2.02,[.84,.85,.86],'cafe','f')
  // 正面は開いた箱に見せ、棚の瓶とガラス扉を重ねる。
  const p=(x,y,o)=>{const q=along(-.42+o,b+x);return [q[0],y,q[1]]},n=[.3237,0,-.9462]
  near.face([p(-.27,.22,.301),p(.27,.22,.301),p(.27,1.72,.301),p(-.27,1.72,.301)],n,[.93,.96,.97],null)
  near.face([p(-.29,1.74,.304),p(.29,1.74,.304),p(.29,2.0,.304),p(-.29,2.0,.304)],n,[.22,.42,.68],null)
  for(let j=0;j<4;j++){near.box(along(-.42+.34,b),d,.27,.035,.3+j*.35,.315+j*.35,[.75,.78,.79],'cafe');for(let i=0;i<8;i++){const o=along(-.42+.35,b-.23+i*.066);near.lathe(o,[[.024,0],[.026,.02],[.026,.13],[.013,.18],[.017,.19,[.45,.7,.15]],[.017,.215,[.45,.7,.15]],[0,.216]],j%2?[.5,.07,.12]:[.86,.68,.14],null,{seg:7,from:.315+j*.35})}}
  glass.face([p(-.29,.2,.4),p(.29,.2,.4),p(.29,1.74,.4),p(-.29,1.74,.4)],n,[.82,.9,.94],null)
  for(const x of [-.29,.29])near.tube([p(x,.2,.39),p(x,1.75,.39)],.016,[.15,.15,.16],'cafe',5);near.tube([p(.24,.85,.43),p(.24,1.25,.43)],.012,[.7,.7,.72],'cafe',6)
 }
 {
  // カウンターは幕板の真下。天板、菱と山形の腰壁、珈琲機、菓子の赤いガラス箱。
  const {from,to,depth}=COUNTER,n=4,uv=sheet('counter'),w=(to-from)/n
  for(let i=0;i<n;i++)print.wall(along(-.04,from+i*w),along(-.04,from+(i+1)*w),.05,1.05,one,'hall',inHall,{uv})
  // 後壁へ近づく右端は、壁に沿って奥行きが狭まる。
  const back=b=>-.04-Math.min(depth,(14.44-10-.3237*b)/.9462-.04),turn=(4.44-.9462*(depth+.04))/.3237,rear=[from,Math.min(turn,to),to].map(b=>along(back(b),b)),top=[along(-.02,from),along(-.02,to),...rear.slice().reverse()]
  solid.shape(top,1.1,[.66,.43,.19],'cafe',1);solid.wall(along(-.02,from),along(-.02,to),1.05,1.1,[.6,.38,.16],'hall',inHall)
  for(let i=1;i<3;i++)solid.wall(rear[i-1],rear[i],0,1.1,[.5,.36,.2],'cafe',inCafe)
  for(const b of [from,to])solid.wall(along(-.04,b),along(back(b),b),0,1.1,[.68,.45,.2],'cafe',along(0,b===from?b-1:b+1))
  const c=along(-.4,9.05);near.box(c,cafeRight,.24,.2,1.1,1.56,[.16,.16,.18],'cafe');near.box(along(-.3,9.05),cafeRight,.2,.1,1.36,1.6,[.68,.69,.72],'cafe')
  const d=along(-.36,10.9);near.box(d,cafeRight,.33,.19,1.1,1.16,[.8,.1,.1],'cafe');near.box(d,cafeRight,.33,.19,1.52,1.56,[.8,.1,.1],'cafe');near.box(d,cafeRight,.3,.17,1.33,1.34,[.8,.82,.83],'cafe')
  for(let i=0;i<8;i++){const q=along(-.36+(i%2?.07:-.06),10.66+(i>>1)*.16);near.lathe(q,[[.034,0],[.044,.022],[.036,.032],[0,.03]],[.86,.62,.24],'cafe',{seg:8,from:i<4?1.16:1.34})}
  const g=(x,o)=>along(-.36+o,10.9+x);for(const [a,b,m]of [[g(-.33,.19),g(.33,.19),[.3237,0,-.9462]],[g(-.33,-.19),g(-.33,.19),[-.9462,0,-.3237]],[g(.33,-.19),g(.33,.19),[.9462,0,.3237]]])glass.face([[a[0],1.16,a[1]],[b[0],1.16,b[1]],[b[0],1.52,b[1]],[a[0],1.52,a[1]]],m,[.85,.92,.95],null)
 }
 print.wall([33.0,14.54],[37.6,14.54],1.08,HIGH.soffit,one,'cafe',[35,12],{uv:sheet('menuWall')});solid.wall([33.0,14.54],[37.6,14.54],0,1.08,white,'cafe',[35,12])
 // 右端の黒い館名壁は幕板の下で手前に立つ。
 print.wall(along(-.03,13.12),along(-.03,14.0),0,HIGH.soffit,one,'cafe',along(5,13),{uv:sheet('banner')});solid.wall([37.55,14.5],[39.4,14.5],0,HIGH.soffit,[.7,.69,.68],'cafe',[38,12])
 for(let i=0;i<5;i++){const p=along(-.42,8.75+i*.92);near.lathe(p,[[.012,2.72],[.025,2.7],[.1,2.66],[.185,2.55],[.2,2.47]],black,'cafe',{seg:18});near.lathe(p,[[0,2.56],[.18,2.48]],[1.65,1.12,.42],null,{seg:18});near.tube([[p[0],2.7,p[1]],[p[0],HIGH.soffit,p[1]]],.006,black,'cafe',4)}
 // 品書きの立て看板。
 {const c=along(...MENU),d=[.9462,.3237],n=[.3237,0,-.9462],uv=sheet('menu'),p=(x,y,o)=>[c[0]+d[0]*x+n[0]*o,y,c[1]+d[1]*x+n[2]*o]
  near.tube([p(0,0,0),p(0,1.05,0)],.018,[.6,.6,.62],'hall',7);near.lathe(c,[[.17,0],[.17,.015],[.03,.03]],[.35,.35,.37],'hall',{seg:16});near.face([p(-.19,1.0,.0),p(.19,1.0,.0),p(.19,1.54,-.14),p(-.19,1.54,-.14)],[-.31,.25,.92],[.55,.55,.57],'hall')
  print.face([p(-.17,1.02,.006),p(.17,1.02,.006),p(.17,1.52,-.124),p(-.17,1.52,-.124)],[n[0]*.965,.26,n[2]*.965],one,'hall',[uv(0,0),uv(1,0),uv(1,1),uv(0,1)])}

 // ── 民族衣装の展示台と黒い羚羊、低い囲い。
 {
  const ring=PLATFORM.map(([t,b])=>along(t,b)),center=along(2.7,2.7),carpet=[.31,.31,.325]
  solid.shape(ring,.13,carpet,'hall',1);ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];solid.wall(a,b,0,.13,[.24,.24,.255],'hall',[2*m[0]-center[0],2*m[1]-center[1]])})
  // 白い頭と胸、木の関節腕。p の z は正面、x は正面から見て左。
  const skin=[.88,.87,.86],wood=[.76,.58,.41]
  const arm=(a,b,c)=>{near.tube([a,b],[.036,.03],wood,'hall',8);near.tube([b,c],[.03,.021],wood,'hall',8);near.lathe([b[0],b[2]],[[0,b[1]-.036],[.034,b[1]],[0,b[1]+.036]],[.66,.48,.32],'hall',{seg:8});const d=[c[0]-b[0],c[1]-b[1],c[2]-b[2]],l=Math.hypot(...d)*8;near.tube([c,[c[0]+d[0]/l,c[1]+d[1]/l,c[2]+d[2]/l]],[.026,.012],wood,'hall',7)}
  const fold=(at,face,rows,n,deep,uv,zones)=>{
   // ひだのある布の筒。半径を角度で波打たせ、法線も傾ける。
   const c=Math.cos(face),s=Math.sin(face),seg=mobile?30:60
   print.patch((i,j)=>{const k=i*TAU,q=j*(rows.length-1),a=Math.min(rows.length-2,Math.floor(q)),f=q-a,[r0,y0,b0=1]=rows[a],[r1,y1,b1=1]=rows[a+1],r=mix(r0,r1,f)*(1+deep*(1-j)*Math.sin(k*n)),x=Math.cos(k)*r,z=Math.sin(k)*r*mix(b0,b1,f);return [at[0]+c*x-s*z,.14+mix(y0,y1,f),at[1]+s*x+c*z]},
    i=>{const k=i*TAU,t=.55*Math.cos(k*n)*Math.min(1,deep*9),a=k-t;return [Math.cos(a)*c-Math.sin(a)*s,.06,Math.cos(a)*s+Math.sin(a)*c]},one,'hall',seg,rows.length*3,(i,j)=>uv((i*zones)%1,1-Math.abs(1-(j*2)%2)))
  }
  const facing=Math.atan2(-.3237,-.9462)
  function mannequin([t,b],turn,kind){
   const at=along(t,b),y=.14,face=facing+turn,c=Math.cos(face),s=Math.sin(face),p=(x,h,z)=>[at[0]+c*x-s*z,y+h,at[1]+s*x+c*z],opt={seg:18,turn:face,from:y},put=(x,z)=>{const q=p(x,0,z);return [q[0],q[2]]}
   near.lathe(at,[[.15,0],[.15,.012],[.02,.02]],[.6,.6,.62],'hall',{seg:16,from:y})
   near.lathe(at,[[.046,1.36],[.042,1.44],[.045,1.49]],skin,'hall',{...opt,seg:12});near.lathe(put(0,.012),[[.03,1.47],[.052,1.5],[.066,1.56],[.071,1.63],[.062,1.69],[.036,1.735],[0,1.745]],skin,'hall',{...opt,b:1.2,seg:14})
   if(kind==='white'){
    fold(at,face,[[.33,.03],[.28,.35],[.22,.7],[.15,.96],[.125,1.05]],15,.07,sheet('skirt'),2)
    near.lathe(at,[[.128,1.02,[.8,.55,.2]],[.132,1.075,[.8,.55,.2]],[.14,1.085,white],[.165,1.18,white],[.175,1.27,white],[.165,1.335,white],[.1,1.385,white],[.05,1.4,white]],white,'hall',{...opt,b:.66})
    near.face([p(-.055,1.375,.086),p(.055,1.375,.086),p(0,1.2,.122)],[-s,.1,c],skin,'hall');near.tube([p(-.05,1.39,.07),p(-.03,1.28,.122),p(0,1.235,.128),p(.03,1.28,.122),p(.05,1.39,.07)],.004,[.12,.1,.1],'hall',4)
    for(const k of [-1,1]){near.tube([p(k*.15,1.325,0),p(k*.215,1.2,.0),p(k*.25,1.05,.02),p(k*.255,.92,.045),p(k*.245,.86,.06)],[.052,.058,.066,.074,.034],white,'hall',10);near.tube([p(k*.245,.87,.06),p(k*.235,.75,.085)],[.024,.014],wood,'hall',7)}
    near.lathe(put(0,.0),[[.074,1.63],[.092,1.67],[.098,1.74],[.078,1.8],[.03,1.83],[0,1.835]],gold,'hall',opt);near.lathe(put(-.03,.05),[[.02,1.76],[.055,1.8],[.05,1.86],[.02,1.89],[0,1.89]],[.84,.6,.17],'hall',{seg:10,from:y})
    for(const k of [0,1,2])near.tube([p(-.09,1.66+k*.05,.02),p(0,1.72+k*.035,.095-k*.012),p(.09,1.67+k*.05,.02)],[.01,.018,.01],[.8,.55,.13],'hall',6)
   }else if(kind==='floral'){
    const uv=sheet('floral');fold(at,face,[[.24,.02,1],[.19,.3,.95],[.175,.62,.85],[.17,.85,.8],[.125,1.03,.78],[.15,1.17,.72],[.155,1.27,.68]],5,.06,uv,2)
    // 腰の飾り襞と、正面左へ引く裾。裏地は黒。
    print.patch((i,j)=>{const k=mix(-.4,1.9,i);return p(Math.cos(k)*mix(.15,.3,j),mix(.98,.7,j)+.03*Math.sin(i*18)*j,Math.sin(k)*mix(.13,.27,j))},(i)=>{const k=mix(-.4,1.9,i);return [Math.cos(k)*c-Math.sin(k)*s,.3,Math.cos(k)*s+Math.sin(k)*c]},one,'hall',12,4,(i,j)=>uv(i,j))
    print.patch((i,j)=>{const k=mix(-1,1,i),r=j*.56,w=mix(.19,.27,j),x=.02+r*.62-k*w*.72,z=.05+r*.78+k*w*.62;return p(x,Math.max(.012,.52*(1-j)**2.2+.05*(1-k*k)*(1-j*.6))+.012*Math.sin(i*19),z)},[0,1,0],one,'hall',12,9,(i,j)=>uv(i,j))
    near.patch((i,j)=>{const k=mix(-1,1,i);return p(.12+j*.2-k*.1,mix(.4,.02,j)-.01,.16+j*.26+k*.1)},[0,1,0],[.05,.05,.06],'hall',4,4)
    near.lathe(at,[[.152,1.265],[.165,1.3],[.13,1.35],[.05,1.385]],skin,'hall',{...opt,b:.66});arm(p(.165,1.3,0),p(.225,1.05,.03),p(.13,.9,.17));arm(p(-.165,1.3,0),p(-.23,1.04,.02),p(-.28,.83,.12))
    print.lathe(put(0,-.004),[[.07,1.58],[.092,1.65],[.095,1.73],[.06,1.79],[0,1.8]],one,'hall',{...opt,uv:(i,j)=>uv(i,j*.6)});print.patch((i,j)=>p(mix(-.1,.1,i)-.05*j,mix(1.7,1.22,j),-.07-.05*j),[s,0,-c],one,'hall',4,5,(i,j)=>uv(i,j))
   }else{
    const uv=sheet('violet');near.lathe(at,[[.13,1.0],[.155,1.16],[.165,1.27],[.12,1.35],[.05,1.38]],[.25,.1,.4],'hall',{...opt,b:.68})
    fold(at,face,[[.25,.03],[.22,.4],[.19,.75],[.15,1.0],[.14,1.06]],7,.1,uv,2)
    // 頭から肩、両腕の外へ落ちる一枚布。正面だけ開く。
    const veil=[[.0,1.84],[.075,1.825],[.105,1.76],[.112,1.66],[.12,1.52],[.165,1.4],[.245,1.29],[.3,1.12],[.325,.88],[.31,.62],[.33,.44]]
    print.patch((i,j)=>{const k=mix(.6,TAU-.6,i)+Math.PI/2,q=j*(veil.length-1),a=Math.min(veil.length-2,Math.floor(q)),f=q-a,r=mix(veil[a][0],veil[a+1][0],f)*(1+.08*j*Math.sin(i*42)),y=mix(veil[a][1],veil[a+1][1],f)-.14*j*j*(1+Math.sin(k*2+.6)*.5);return p(Math.cos(k)*r*(j>.4?1.08:1),y,Math.sin(k)*r*.86-.012)},(i,j)=>{const k=mix(.6,TAU-.6,i)+Math.PI/2+.4*Math.cos(i*42)*j,h=j<.2?.8-3*j:.15;return [Math.cos(k)*c-Math.sin(k)*s,h,Math.cos(k)*s+Math.sin(k)*c]},one,'hall',mobile?24:40,mobile?12:20,(i,j)=>uv((i*3)%1,1-Math.abs(1-(j*2)%2)))
    arm(p(.16,1.29,0),p(.21,1.06,.08),p(.03,1.12,.21));arm(p(-.16,1.29,0),p(-.23,1.05,.06),p(-.2,.86,.2))
    near.tube([p(-.09,1.06,.12),p(0,1.04,.15),p(.09,1.06,.12)],.03,[.8,.78,.92],'hall',7)
   }
  }
  mannequin(FIGURES.floral,.12,'floral');mannequin(FIGURES.white,0,'white');mannequin(FIGURES.violet,-.12,'violet')
  function antelope(at,turn,size){
   const c=Math.cos(turn)*size,s=Math.sin(turn)*size,p=(x,y,z=0)=>[at[0]+c*x-s*z,y*size+.008,at[1]+s*x+c*z],w=[.115,.115,.125]
   near.tube([p(-.52,.78),p(-.46,.83),p(-.25,.84),p(.05,.82),p(.3,.86),p(.42,.9)],[.04,.15,.185,.195,.18,.1],w,'hall',14)
   near.tube([p(.3,.9),p(.45,1.08),p(.55,1.26),p(.6,1.34)],[.15,.105,.08,.07],w,'hall',12);near.tube([p(.55,1.37),p(.66,1.33),p(.82,1.22),p(.87,1.18)],[.06,.076,.05,.036],w,'hall',10)
   for(const z of [-1,1]){
    near.tube([p(.33,.82,z*.09),p(.35,.5,z*.1),p(.33,.42,z*.1),p(.34,.07,z*.1),p(.36,0,z*.1)],[.075,.036,.04,.025,.036],w,'hall',8);near.tube([p(-.42,.8,z*.09),p(-.46,.52,z*.1),p(-.54,.4,z*.1),p(-.47,.07,z*.1),p(-.45,0,z*.1)],[.1,.045,.036,.025,.036],w,'hall',8)
    near.tube([p(.54,1.4,z*.05),p(.5,1.46,z*.12),p(.46,1.45,z*.17)],[.022,.03,.006],w,'hall',6)
    // 大きく後ろへ反る角と節。
    const horn=[],r=[];for(let i=0;i<=30;i++){const k=i/30,a=1.72-2.42*k;horn.push(p(.2+.36*Math.cos(a-.1)+.12*(1-k)*0+.02,1.4+.46*Math.sin(a+.05)*(.75+.25*k)-.02,z*(.035+.09*k)));r.push((.034*(1-k*.86)+(i%2&&k<.86?.006:0))*size)}
    horn.reverse();near.tube(horn,r.reverse(),[.085,.083,.09],'hall',8)
   }
   near.tube([p(-.53,.86),p(-.62,.74),p(-.62,.46)],[.02,.016,.026],w,'hall',6)
  }
  antelopes.forEach(({at,turn},i)=>antelope(at,turn,.77+i*.02))
  const [t0,t1,b0,b1]=BENCH,o=along((t0+t1)/2,(b0+b1)/2);near.box(o,[.3237,-.9462],(t1-t0)/2,(b1-b0)/2,.06,.2,[.34,.2,.11],'hall');near.box(o,[.3237,-.9462],(t1-t0)/2-.02,(b1-b0)/2-.02,.2,.43,[.085,.085,.095],'hall')
  for(let i=0;i<2;i++)near.box(along(mix(t0,t1,.27+.46*i),b0+.1),[.3237,-.9462],.38,.08,.43,.68,[.1,.1,.115],'hall')
  const post=(t,b)=>{const c=along(t,b);near.lathe(c,[[.16,0],[.16,.02],[.03,.035],[.026,.9],[.034,.91],[.034,.98],[0,.985]],ink,'hall',{seg:12});return c}
  const rope=(a,b,tone)=>{const p=post(...a),q=post(...b);near.face([[p[0],.9,p[1]],[q[0],.9,q[1]],[q[0],.95,q[1]],[p[0],.95,p[1]]],[.7,0,.7],tone,'hall')}
  ropes.forEach(([a,b],i)=>rope(a,b,i<2?ink:[.7,.08,.09]))
 }

 // ── 食卓と成形椅子。
 const seat=[[.16,.16,.19],[.88,.83,.14],[.84,.11,.16]],oak=[.68,.48,.29]
 function chair(at,face,tone){
  const c=Math.cos(face),s=Math.sin(face),p=(x,y,z)=>[at[0]+c*x-s*z,y,at[1]+s*x+c*z]
  // 座と背を一枚の殻としてつなぐ。x が背の方向。
  const line=[[-.21,.455],[-.17,.44],[0,.425],[.14,.44],[.2,.52],[.235,.66],[.255,.8]]
  near.patch((i,j)=>{const k=j*(line.length-1),a=Math.min(line.length-2,Math.floor(k)),f=k-a,x=mix(line[a][0],line[a+1][0],f),y=mix(line[a][1],line[a+1][1],f),z=mix(-1,1,i),w=.225-.055*clamp((j-.7)/.3)**2;return p(x-(j>.55?.07*z*z:0),y+(j<.62?.055*z*z*z*z:0),z*w)},(i,j)=>j<.5?[0,1,0]:[-c,.2,-s],tone,'hall',mobile?3:5,mobile?5:8)
  for(const [x,z]of [[-1,-1],[-1,1],[1,-1],[1,1]])near.tube([p(x*.1,.42,z*.1),p(x*.2,0,z*.2)],[.014,.01],oak,'hall',5)
  near.tube([p(-.14,.24,-.14),p(.14,.24,.14)],.004,ink,'hall',4);near.tube([p(-.14,.24,.14),p(.14,.24,-.14)],.004,ink,'hall',4)
 }
 const alongB=Math.atan2(.3237,.9462)
 for(const {t,b,tone,i}of tables){
  const c=along(t,b),d=[.9462,.3237]
  near.box(c,d,.375,.61,.715,.745,[.92,.92,.95],'hall');near.box(c,d,.35,.585,.665,.715,[.86,.86,.89],'hall')
  for(const x of [-1,1])for(const z of [-1,1])near.box([c[0]+d[0]*x*.345-d[1]*z*.58,c[1]+d[1]*x*.345+d[0]*z*.58],d,.022,.022,0,.7,[.88,.88,.91],'hall','b')
  near.lathe(c,[[.05,.745],[.05,.82],[.042,.82]],[.22,.15,.1],'hall',{seg:10});for(let k=0;k<3;k++)near.tube([[c[0]+.02*Math.cos(k*2),.76,c[1]+.02*Math.sin(k*2)],[c[0]+.035*Math.cos(k*2),.92,c[1]+.035*Math.sin(k*2)]],.012,[[.7,.12,.1],[.2,.12,.09],[.8,.7,.35]][k],'hall',6)
  for(const x of [-1,1])for(const z of [-1,1])chair([c[0]+d[0]*x*.53-d[1]*z*.29,c[1]+d[1]*x*.53+d[0]*z*.29],alongB+(x>0?0:Math.PI),seat[(i+(z>0?1:0)+(x>0?1:0))%3===0?0:tone])
 }

 // ── 舞台、白い背面、東の大窓、鉄骨の壁。
 const hallHeart=[34,7],grey=[.6,.61,.645],panel=(a,b,y0,y1,toward,tone=grey,zone='hall')=>solid.wall(a,b,y0,y1,tone,zone,toward)
 solid.shape(STAGE.points,STAGE.height,[.3,.3,.315],'hall',1);for(let i=1;i<STAGE.points.length;i++)solid.wall(STAGE.points[i-1],STAGE.points[i],0,STAGE.height,[.68,.07,.1],'hall',hallHeart)
 for(let i=0;i<3;i++)near.box([34.5+i*.27,.65],[1,0],.135,.55,0,.2*(i+1),[.13,.13,.14],'hall')
 panel([DOOR.exit[1],.1],[41.55,.1],0,HIGH.deck,hallHeart);panel(along(10.52,0),[DOOR.exit[0],.1],0,HIGH.deck,hallHeart);panel([DOOR.exit[0],.1],[DOOR.exit[1],.1],DOOR.height,HIGH.deck,hallHeart)
 solid.wall([34.2,.14],[41.3,.14],STAGE.height,4.35,[.9,.89,.88],'hall',hallHeart);for(let i=0;i<5;i++){const a=34.2+i*1.42;if(i>2)print.wall([a,.14],[a+1.42,.14],4.4,6.3,one,'hall',hallHeart,{uv:sheet('stageZig')});else for(let k=0;k<2;k++)for(let j=0;j<2;j++)print.wall([a+k*.71,.14],[a+k*.71+.71,.14],4.4+j*.95,5.35+j*.95,one,'hall',hallHeart,{uv:sheet('goldFine')});near.box([a,.19],[1,0],.03,.05,4.35,6.35,ink,'hall')}
 panel([39.33,14.55],[41.55,14.55],0,HIGH.deck,hallHeart);panel([25.42,14.56],[39.4,14.56],HIGH.frieze,HIGH.deck,hallHeart,[.3,.3,.33]);panel([25.43,9.9],[25.43,14.56],HIGH.frieze,HIGH.deck,hallHeart,[.3,.3,.33])
 const E=41.55,[w0,w1,sill,head]=SIDE,win=opened.window
 if(win){panel([E,.1],[E,w0],0,HIGH.deck,hallHeart);panel([E,w1],[E,14.56],0,HIGH.deck,hallHeart);panel([E,w0],[E,w1],0,sill,hallHeart,ink);panel([E,w0],[E,w1],head,HIGH.deck,hallHeart)}
 else panel([E,.1],[E,14.56],0,HIGH.deck,hallHeart)
 print.wall([E-.03,.28],[E-.03,1.62],STAGE.height+.05,3.7,one,'hall',hallHeart,{uv:sheet('banner')});print.wall([E-.03,.2],[E-.03,1.7],4.4,6.3,one,'hall',hallHeart,{uv:sheet('stageZig')})
 for(const v of [1.72,4.65,7.55,9.45,12.3])near.box([E-.09,v],[1,0],.055,.055,0,HIGH.deck,ink,'hall','b')
 for(const y of [3.25,5.5])near.box([E-.09,7.3],[0,1],7.2,.045,y,y+.1,ink,'hall')
 for(const [a,b]of [[1.72,4.65],[4.65,7.55],[9.45,12.3]])for(const [y0,y1]of [[.15,3.25],[3.35,5.5]]){if(win&&y0<1&&a<9)continue;near.tube([[E-.14,y0,a],[E-.14,y1,b]],.012,ink,'hall',4);near.tube([[E-.14,y0,b],[E-.14,y1,a]],.012,ink,'hall',4)}
 for(const u of [39.42,41.46])near.box([u,14.46],[1,0],.055,.055,0,HIGH.deck,ink,'hall','b')
 near.tube([[39.42,.15,14.42],[41.46,3.2,14.42]],.012,ink,'hall',4);near.tube([[41.46,.15,14.42],[39.42,3.2,14.42]],.012,ink,'hall',4)
 for(const y of [3.25,5.5])near.box([40.44,14.46],[1,0],1.05,.045,y,y+.1,ink,'hall')
 if(win){
  for(let i=0;i<=5;i++){const v=mix(w0,w1,i/5);near.box([WIDTH-.02,v],[1,0],.045,.03,sill,head,ink,'hall')}
  for(const y of [sill,head-.05])near.box([WIDTH-.02,(w0+w1)/2],[0,1],(w1-w0)/2,.045,y,y+.05,ink,'hall')
  for(let i=0;i<5;i++)glass.face([[WIDTH,sill,mix(w0,w1,i/5)],[WIDTH,sill,mix(w0,w1,(i+1)/5)],[WIDTH,head,mix(w0,w1,(i+1)/5)],[WIDTH,head,mix(w0,w1,i/5)]],[-1,0,0],[.78,.86,.9],null)
 }
 // 転がし音響機と延長コード。
 for(const [u,v,k]of [[36.1,2.35,.35],[37.7,.75,.05],[38.6,.8,-.1],[39.9,3.0,.3]]){
  const c=Math.cos(k),s=Math.sin(k),y=STAGE.height,p=(x,h,z)=>[u+c*x-s*z,y+h,v+s*x+c*z],w=.27
  for(const [q,n]of [[[p(-w,0,-.2),p(w,0,-.2),p(w,.34,.02),p(-w,.34,.02)],[s*.8,.55,-c*.8]],[[p(-w,.34,.02),p(w,.34,.02),p(w,.3,.2),p(-w,.3,.2)],[0,1,0]],[[p(-w,0,.2),p(w,0,.2),p(w,.3,.2),p(-w,.3,.2)],[-s,0,c]]])near.face(q,n,[.09,.09,.1],'hall')
  for(const x of [-w,w])near.face([p(x,0,-.2),p(x,.34,.02),p(x,.3,.2),p(x,0,.2)],[c*Math.sign(x),0,s*Math.sign(x)],[.075,.075,.085],'hall')
 }
 near.tube([[37.7,.81,1.0],[37.4,.81,1.5],[38.1,.81,1.9],[37.9,.81,2.4]],.008,black,'hall',4)

 // ── 高い天井。折板、梁、吊り材、線形灯、円板、凧の鳥。
 solid.flat([25.45,.1],[41.55,14.56],HIGH.deck,[.13,.13,.15],'hall',-1,2)
 for(let u=26.2;u<41.4;u+=.6)near.box([u,7.33],[0,1],7.2,.05,HIGH.deck-.09,HIGH.deck,[.17,.17,.19],'hall','b')
 for(const u of [29.4,33.4,37.4]){
  for(const y of [6.75,7.55])near.box([u,7.33],[0,1],7.2,.045,y,y+.08,ink,'hall')
  for(let i=0;i<12;i++){const a=.2+i*1.2;near.tube([[u,i%2?7.55:6.83,a],[u,i%2?6.83:7.55,a+1.2]],.022,ink,'hall',4)}
 }
 for(let i=0;i<11;i++){const u=28.6+(i%4)*3.25+(i>>2)*.6,v=1.8+(i>>2)*3.6,k=.33,c=Math.cos(k)*.75,s=Math.sin(k)*.75;if(v>9&&u<34)continue
  near.tube([[u-c,6.32,v-s],[u+c,6.32,v+s]],.03,[1.7,1.62,1.45],null,5);for(const q of [-1,1])near.tube([[u+q*c*.8,6.34,v+q*s*.8],[u+q*c*.8,6.8,v+q*s*.8]],.004,ink,'hall',3)}
 const reach=()=>{for(;;){const u=29.6+rnd()*11.2,v=1+rnd()*12.4,x=(u-CORNER[0])*.3237+(v-CORNER[1])*-.9462;if(x>.75)return [u,v]}}
 for(let i=0;i<(mobile?20:34);i++){const p=reach(),r=.28+rnd()*.24,y=6.0+rnd()*.65;near.lathe(p,[[0,y],[r,y],[r,y+.025],[0,y+.025]],[[.74,.53,.58],[.85,.82,.83],[.45,.29,.45],[.63,.42,.52]][i%4],'hall',{seg:18});near.tube([[p[0],y+.02,p[1]],[p[0],6.85,p[1]]],.003,ink,'hall',3)}
 for(let i=0;i<(mobile?30:54);i++){
  // 薄い金属色の折り鳥。頭、左右の翼、尾を別の面にし、長い吊り帯を下げる。
  const p=reach(),y=5.0+rnd()*1.3,k=rnd()*TAU,l=.46+rnd()*.36,c=Math.cos(k),s=Math.sin(k),lift=(.05+rnd()*.2)*l*2,q=(x,h,z)=>[p[0]+c*x-s*z,y+h,p[1]+s*x+c*z],flag=[[2,0],[2,0],[2,0]],tone=[[.4,.32,.44],[.3,.38,.47],[.52,.38,.27]][i%3]
  const tri=(a,b,d)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=Math.hypot(...n)*(n[1]<0?-1:1);near.face([a,b,d],n.map(v=>v/m),tone,'hall',flag)}
  for(const z of [-1,1]){tri(q(l,-.04,0),q(-l*.2,.05,0),q(.02,lift,z*l*.95));tri(q(-l*.2,.05,0),q(-l*.55,lift*.35,z*l*.42),q(.02,lift,z*l*.95));tri(q(-l*.2,.05,0),q(-l*1.05,-.03,z*l*.2),q(-l*.55,lift*.35,z*l*.42))}
  near.tube([[p[0],y+.05,p[1]],[p[0],6.85,p[1]]],.003,[.3,.3,.3],'hall',3)
  const drop=.7+rnd()*1.1;if(i%3)near.box([q(-l*.3,0,0)[0],q(-l*.3,0,0)[2]],[c,s],.011,.002,Math.max(3.4,y-drop),y,i%2?[.74,.62,.42]:[.8,.78,.74],'hall','b')
 }

 // ── 出入口。全開の二枚戸、枠、丁番、既設と同じ高さ。
 const outside=u=>[u,-6]
 for(const [range,left]of [[DOOR.entry,true],[DOOR.exit,false]]){
  const [a,b]=range,h=DOOR.height
  for(const u of [a,b])near.box([u+(u===a?-.045:.045),.03],[1,0],.05,.085,0,h+.09,ink,'out');near.box([(a+b)/2,.03],[1,0],(b-a)/2+.09,.085,h,h+.09,ink,'out')
  solid.face([[a,h,0],[b,h,0],[b,h,.12],[a,h,.12]],[0,-1,0],ink,'out')
  if(left){
   // 入口は写真で左扉が閉じ、右扉だけが開く。
   const e=a+DOOR.leaf;near.box([(a+e)/2,.0],[1,0],DOOR.leaf/2-.008,.03,.016,h-.01,[.33,.36,.385],'out');near.tube([[e-.11,.86,-.07],[e-.11,1.2,-.07]],.013,[.72,.73,.75],'out',7)
   for(const y of [.88,1.18])near.tube([[e-.11,y,-.03],[e-.11,y,-.07]],.009,[.72,.73,.75],'out',5);for(const y of [.55,1.35,2.2])near.box([e-.02,-.035],[1,0],.014,.012,y,y+.14,[.8,.8,.8],'out')
   print.wall([a+.01,.035],[e-.01,.035],.02,h-.01,one,'foyer',[8,2],{uv:sheet('doorRed')})
  }
 }
 openLeaves.forEach(([p,q],i)=>{
  const d=[(q[0]-p[0])/DOOR.leaf,(q[1]-p[1])/DOOR.leaf],n=d[0]>0?[d[1],-d[0]]:[-d[1],d[0]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  // 内面が屋外の人へ向く。裏側は濃灰。
  near.box([m[0]-n[0]*-.0,m[1]],d,DOOR.leaf/2,.024,.016,DOOR.height-.01,[.2,.21,.225],'out')
  const o=.028,a=[p[0]+n[0]*o,p[1]+n[1]*o],b=[q[0]+n[0]*o,q[1]+n[1]*o];print.wall(a,b,.02,DOOR.height-.012,[1.02,1.02,1.02],'out',outside(m[0]),{uv:sheet(i<2?'doorGold':'doorRed')})
  for(const y of [.2,1.4,2.55])near.box([p[0]+n[0]*.03,p[1]+n[1]*.03],d,.03,.012,y,y+.11,[.78,.77,.75],'out')
  near.box([p[0]+d[0]*.36+n[0]*.05,p[1]+d[1]*.36+n[1]*.05],d,.17,.03,2.62,2.67,[.16,.16,.17],'out')
 })

 // ── 登録。更新は表示距離の切替だけで、館外では頂点計算をしない。
 const texture={paper:{value:paper},film:{value:film}},list=[]
 function add(name,b,mat,far){
  const m=new T.Mesh(b.geometry(),mat);m.name='S23 館内 '+name;m.userData.group=88;meshes.push(m);list.push([m,far]);return m
 }
 add('壁と天井',solid,material(light,`tint*=room;`),95)
 add('什器と展示物',near,material(light,`
  tint*=mix(room,vec3(1.),step(1.2,max(col.r,col.g)));
  if(U.x>1.5){
   // 凧の面。見る角度で青緑・紫・金へ移る干渉色。
   float k=dot(n,eye)*1.15+dot(n.xz,vec2(.37,.21))+P.y*.19;
   vec3 film=vec3(.4,.35,.45)+vec3(.2,.22,.24)*cos(6.2832*(k+vec3(.02,.3,.52)));
   float flash=pow(sat(dot(n,normalize(eye+vec3(.2,1.,.1)))),6.);
   tint=mix(tint,film,.62)*(.5+.5*abs(n.y))+vec3(.3,.34,.36)*flash*mix(.7,.5,on);
  }else{
   float spec=pow(sat(dot(n,normalize(eye+vec3(0.,1.,0.)))),28.);
   tint+=spec*.09*(1.-step(1.2,max(col.r,col.g)));
  }`),46)
 const printed=add('印刷と柄',print,material(light,`
  vec3 ink=texture2D(paper,U).rgb;
  tint*=ink*room;`,{uniforms:{paper:texture.paper},before:'uniform sampler2D paper;'}),95)
 const shown=add('映写面と壁画',screen,material(light,`
  vec3 image=texture2D(film,U).rgb;
  tint*=image;
  // 映写室は壁面の明るさを保ち、継ぎ目の端だけわずかに落とす。
  if(q.x<14.45)tint*=.98+.05*smoothstep(.2,1.6,P.y);`,{uniforms:{film:texture.film},before:'uniform sampler2D film;'}),60)
 add('床',ground,material(light,`
  vec2 h=U;vec3 paint;float gloss=.5;
  float joint=min(abs(fract(h.x/1.52)-.5),abs(fract(h.y/1.52)-.5))*1.52;
  float seam=smoothstep(.0,.006+.002*length(cameraPosition-P),joint);
  vec3 brown=vec3(.205,.15,.135),purple=vec3(.57,.24,.47);
  if(h.x<14.5){
   float r=distance(h,vec2(${HEART[0]},${HEART[1]}));
   paint=mix(brown*1.15,purple,step(3.62,r)*step(r,4.75));gloss=.8;
   if(h.y<2.62)paint=vec3(.42,.21,.4);
   // 入口の黄色い点状ブロック。
   if(h.y<.48&&h.y>.14&&abs(h.x-9.17)<1.12){vec2 g=abs(fract(h/.06)-.5);paint=vec3(.83,.61,.14)*(.82+.25*smoothstep(.32,.2,length(g)));gloss=.1;}
  }else if(h.x<25.4){
   float r=distance(h,vec2(19.6,2.2)),e=distance(h,vec2(24.9,6.4));
   paint=mix(vec3(.62,.27,.45),brown,max(step(3.05,r)*step(r,4.35),step(e,1.9)));gloss=.45;
  }else{
   vec2 d=h-vec2(${CORNER[0]},${CORNER[1]});
   float t=dot(d,vec2(.3237,-.9462)),b=dot(d,vec2(.9462,.3237));
   float a=distance(h,vec2(37.1,8.2)),e=distance(h,vec2(33.5,.35));
   paint=mix(brown,purple,max(step(a,5.2),step(e,2.15)));
   // 物販側は灰色の敷物。食堂との境は緩い弧。
   if(b<4.55-.055*(t-1.)*(t-1.)&&t<5.35||h.y>10.&&h.x<30.9&&t<.6){paint=vec3(.345,.345,.36)*(.93+.2*rough(floor(h*170.)));gloss=.03;seam=1.;}
   float walk=max(step(abs(b-1.02),.15)*step(-.9,t)*step(t,5.4),step(abs(t-5.4),.15)*step(-1.6,b)*step(b,1.17));
   if(walk>.5){paint=vec3(.8,.55,.13)*(.84+.18*smoothstep(.1,.22,abs(fract(b/.075)-.5)));gloss=.1;}
   if(abs(h.x-30.87)<.62&&h.y>.13&&h.y<.45){vec2 g=abs(fract(h/.06)-.5);paint=vec3(.85,.62,.13)*(.82+.25*smoothstep(.32,.2,length(g)));gloss=.1;}
   if(abs(h.x-30.87)<.15&&h.y>.45&&h.y<2.85){paint=vec3(.12,.115,.12)*(.8+.7*smoothstep(.12,.24,abs(fract(h.x/.075)-.5)));gloss=.12;}
  }
  tint*=paint*(.86+.14*seam)*room;
  float fres=.055+.6*pow(1.-sat(dot(n,eye)),4.);
  vec3 ray=reflect(-eye,n);vec2 go=vec2(ray.x*${C}+ray.z*${S},ray.x*${S}-ray.z*${C});
  vec3 mirror=vec3(.17,.165,.19);
  if(h.x>25.4){
   // 磨かれた床に映る東の大窓と幕板。
   float s=(41.6-h.x)/max(go.x,.0001);vec2 w=vec2(h.y+go.y*s,ray.y*s);
   if(go.x>0.&&w.x>${SIDE[0]}&&w.x<${SIDE[1]}&&w.y<${SIDE[3]}){float bar=smoothstep(.02,.07,abs(fract((w.x-${SIDE[0]})/1.5+.5)-.5)*1.5);mirror=mix(vec3(.84,.9,.96),vec3(.07,.08,.13),on)*bar;}
   float m=dot(go,vec2(-.3237,.9462)),z=dot(h-vec2(${CORNER[0]},${CORNER[1]}),vec2(.3237,-.9462))/max(m,.0001);
   if(m>0.&&ray.y*z>3.08&&ray.y*z<4.83)mirror=vec3(.55,.37,.1);
  }else if(h.x<14.5&&h.y>2.6)mirror=mix(vec3(.55,.34,.24),vec3(.24,.4,.78),smoothstep(.12,.5,ray.y));
  tint=mix(tint,mirror,fres*gloss);`),60)
 const pane=add('ガラス',glass,material(light,`
  float fres=.05+.72*pow(1.-sat(dot(n,eye)),4.);
  tint=mix(vec3(.62,.72,.78),vec3(.08,.1,.15),on)*(.6+.4*col);
  alpha=.07+fres*.6;`,{transparent:true}),60)
 pane.renderOrder=3
 printed.material.addEventListener('dispose',()=>paper.dispose());shown.material.addEventListener('dispose',()=>film.dispose())

 const middle=toWorld(20.8,7.3)
 let closed=false
 return {
  floor:(x,z,eye)=>closed?undefined:level(x,z,eye,Y),
  update(camera){
   if(closed)return
   const [u,v]=toPlan(camera.position.x,camera.position.z)
   const d=Math.hypot(Math.max(0,-u,u-WIDTH),Math.max(0,-v,v-DEPTH),Math.max(0,camera.position.y-8))
   for(const [m,far]of list)m.visible=d<far
  },
  dispose(){closed=true;list.length=0},
  get center(){return middle}
 }
}
