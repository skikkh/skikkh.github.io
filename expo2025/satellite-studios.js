import {record,follow} from './ext-l-ink.js'
// サテライトスタジオ東（P81）・西（S73）。2025年8月20日の来場写真、公式VR Chowa-31・40〜42と Shinpo-34・41、
// 竣工写真と平面図、木材提供元の現地写真で照合。(u,v)は各棟の壁に沿う座標、単位m。放送局の室内は窓から見える範囲だけ。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {eastAtlas,eastCells,yard,deck,gravel,rooms as eastRooms} from './satellite-prints.js'
import {satelliteRoof} from './satellite-roof.js'
import {satelliteGround} from './satellite-ground.js'
const halls={'61':[109.225,218.609,.979252,-.20264627,'3-61-0'],'88':[-215.31,123.013,-.79920687,.60105605,'3-88-0']}
const noise=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
const mix=(a,b,t)=>a+(b-a)*t
const tint=new T.Color()
// 会場の材質は頂点色と画像に画面の値をそのまま受け取る。
const rgb=(hex,k=1)=>{tint.setHex(hex).convertLinearToSRGB();return [tint.r*k,tint.g*k,tint.b*k]}
// 面を集めて一つの形状にする。版面の座標は画素、原点は左上。
function sheet([X,Z,dx,dz],W,H,white){
 const pos=[],nor=[],uv=[],col=[]
 const plain=[white[0]+white[2]/2,white[1]+white[3]/2]
 const world=(u,y,v)=>[X+dx*u-dz*v,y,Z+dz*u+dx*v]
 function push(p,n,t,c){
  pos.push(...world(...p));nor.push(dx*n[0]-dz*n[2],n[1],dz*n[0]+dx*n[2]);uv.push(t[0]/W,1-t[1]/H);col.push(...c)
 }
 const normal=(a,b,c)=>{
  const p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=Math.hypot(...n)||1
  return n.map(k=>k/l)
 }
 // a 左下, b 右下, c 右上, d 左上。cell は [左,上,幅,高さ]
 function quad(a,b,c,d,hue,cell,ns){
  const n=ns?null:normal(a,b,d),q=cell?[[cell[0],cell[1]+cell[3]],[cell[0]+cell[2],cell[1]+cell[3]],[cell[0]+cell[2],cell[1]],[cell[0],cell[1]]]:[plain,plain,plain,plain]
  const p=[a,b,c,d],h=Array.isArray(hue[0])?hue:[hue,hue,hue,hue]
  for(const i of [0,1,2,0,2,3])push(p[i],ns?ns[i]:n,q[i],h[i])
 }
 function tri(a,b,c,hue,t){const n=normal(a,b,c);[a,b,c].forEach((p,i)=>push(p,n,t?t[i]:plain,hue))}
 function mesh(name,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const m=new T.Mesh(g,mat);m.name=name;return m
 }
 // 頂点ごとに明るさの異なる面
 const raw=(p,n,t,c)=>p.forEach((a,i)=>push(a,n,t[i],c[i]))
 return {quad,tri,raw,mesh,normal}
}
// 壁。n は外向き、c は原点からの距離。s は正面に立った時の右向き、d は壁から手前。
function wall(n,c){const r=[n[1],-n[0]];return (s,y,d=0)=>[n[0]*(c+d)+r[0]*s,y,n[1]*(c+d)+r[1]*s]}
function panel(B,w,l,r,y,Y,d,hue,cell){B.quad(w(l,y,d),w(r,y,d),w(r,Y,d),w(l,Y,d),hue,cell)}
function box(B,w,l,r,y,Y,d,D,hue,cell,side=hue){
 panel(B,w,l,r,y,Y,D,hue,cell)
 B.quad(w(l,y,d),w(l,y,D),w(l,Y,D),w(l,Y,d),side);B.quad(w(r,y,D),w(r,y,d),w(r,Y,d),w(r,Y,D),side)
 B.quad(w(l,Y,D),w(r,Y,D),w(r,Y,d),w(l,Y,d),side);B.quad(w(l,y,d),w(r,y,d),w(r,y,D),w(l,y,D),side)
}
// 二点を結ぶ丸太。樹皮の模様は1.2mごとに継ぐ。
function limb(B,p,q,r,R,hue,cell,{end=null,sides=14,ragged=0,seed=1}={}){
 const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(...a),k=a.map(x=>x/L)
 let e=Math.abs(k[1])>.9?[1,0,0]:[0,1,0]
 const cross=(m,n)=>[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]]
 e=cross(k,e);const l=Math.hypot(...e);e=e.map(x=>x/l);const f=cross(k,e)
 const steps=Math.max(1,Math.ceil(L/.6)),ring=j=>{
  const t=j/steps,o=[]
  for(let i=0;i<=sides;i++){
   const h=i%sides,g=h/sides*Math.PI*2,w=mix(r,R,t)*(1+ragged*(noise(seed*31+h*7+j*3)-.5)),c=Math.cos(g),s=Math.sin(g)
   const n=e.map((x,m)=>x*c+f[m]*s);o.push([p.map((x,m)=>x+a[m]*t+n[m]*w),n,rgb(hue,.86+.24*noise(seed*17+h+j*5))])
  }
  return o
 }
 let low=ring(0)
 for(let j=0;j<steps;j++){
  const top=ring(j+1)
  for(let i=0;i<sides;i++){
   const c=cell&&[cell[0]+cell[2]*i/sides,cell[1]+(j%2)*cell[3]/2,cell[2]/sides,cell[3]/2]
   B.quad(low[i][0],low[i+1][0],top[i+1][0],top[i][0],[low[i][2],low[i+1][2],top[i+1][2],top[i][2]],c,[low[i][1],low[i+1][1],top[i+1][1],top[i][1]])
  }
  low=top
 }
 if(end)for(let i=0;i<sides;i++)B.tri(q,low[i][0],low[i+1][0],rgb(end))
}
// 平らな敷材。模様の一升ごとに切り、継ぎ目で画像をまたがない。
function flat(B,poly,y,hue,cell,size,vary=0,gain=1){
 const pts=poly.map(p=>new T.Vector2(...p))
 const cut=(p,i,k,s)=>{const o=[];p.forEach((a,j)=>{const b=p[(j+1)%p.length],x=(a[i]-k)*s,z=(b[i]-k)*s;if(x>=0)o.push(a);if(x*z<0){const t=x/(x-z);o.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});return o}
 for(const id of T.ShapeUtils.triangulateShape(pts,[])){
  const t=id.map(i=>poly[i]),b=i=>[Math.floor(Math.min(...t.map(p=>p[i]))/size),Math.floor(Math.max(...t.map(p=>p[i]))/size)]
  const [l,r]=b(0),[m,n]=b(1)
  for(let i=l;i<=r;i++)for(let j=m;j<=n;j++){
   let p=cut(t,0,i*size,1);p=cut(p,0,(i+1)*size,-1);p=cut(p,1,j*size,1);p=cut(p,1,(j+1)*size,-1)
   const h=rgb(hue,gain*(1-vary/2+vary*noise(i*13+j*37)))
   for(let k=1;k+1<p.length;k++){
    const q=[p[0],p[k],p[k+1]],s=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])
    if(Math.abs(s)<1e-7)continue
    if(s>0)q.reverse()
    B.tri(...q.map(([u,v])=>[u,y,v]),h,q.map(([u,v])=>[cell[0]+(u/size-i)*cell[2],cell[1]+(v/size-j)*cell[3]]))
   }
  }
 }
}

// 木片・稲わら・樹皮・砕石・板。1024×1024。画像ファイルを増やさず近景を読み込んだ時だけ描く。
export const grain={chips:[4,4,504,504],straw:[516,4,504,504],bark:[4,516,248,504],plank:[260,516,248,504],stone:[516,516,248,248],slab:[772,516,248,248],log:[516,772,248,248]}
export function materials(c){
 let n=1
 const r=()=>noise(n++)
 c.clearRect(0,0,1024,1024)
 const cell=([x,y,w,h],fill,draw)=>{c.save();c.beginPath();c.rect(x-4,y-4,w+8,h+8);c.clip();if(fill){c.fillStyle=fill;c.fillRect(x-4,y-4,w+8,h+8)}c.translate(x,y);draw(w,h);c.restore()}
 // 四辺がつながるように端の図形は反対側にも描く
 const tile=(w,h,x,y,m,f)=>{for(const a of [0,x<m?w:x>w-m?-w:null])for(const b of [0,y<m?h:y>h-m?-h:null])if(a!==null&&b!==null){c.save();c.translate(x+a,y+b);f();c.restore()}}
 const tone=(list,k)=>list[Math.floor(k*list.length)%list.length]
 cell(grain.chips,'#6f5c4b',(w,h)=>{
  const hue=['#b39a80','#c2aa8f','#a58a70','#917760','#cbb69c','#7f6752','#b89f85','#87705c']
  for(let i=0;i<1500;i++){const x=r()*w,y=r()*h,a=r()*Math.PI,l=7+r()*15,b=3+r()*6,f=tone(hue,r())
   tile(w,h,x,y,24,()=>{c.rotate(a);c.fillStyle='rgba(46,31,20,.5)';c.fillRect(-l/2+1,-b/2+2,l,b);c.fillStyle=f;c.fillRect(-l/2,-b/2,l,b);c.fillStyle='rgba(255,236,204,.22)';c.fillRect(-l/2,-b/2,l,1.3)})}
 })
 // 一段の苫。上端は上の段に隠れる。房の先は束ごとに長さを変えて抜く。
 cell(grain.straw,null,(w,h)=>{
  c.fillStyle='#7a634c';c.fillRect(-4,-4,w+8,h*.47)
  const hue=['#9c8268','#aa9075','#846b55','#b39a80','#8d745c','#715a47','#a0866b','#ad937a','#967f6b','#634e3d']
  c.lineCap='round'
  const reach=x=>{const g=x/w*Math.PI*2;return .74+.10*Math.sin(g*3+.8)+.07*Math.sin(g*7+2.1)+.05*Math.sin(g*13)}
  for(let i=0;i<3600;i++){
   const x=r()*w,top=-30+r()*h*.5,e=Math.min(h-3,h*(reach(x)*(.72+.34*r()))),d=(r()-.5)*44+18*Math.sin(x/w*Math.PI*10)
   if(e<top+30)continue
   c.strokeStyle=tone(hue,r());c.lineWidth=.9+r()*r()*2.2
   for(const o of [0,w,-w]){if(Math.abs(x+o-w/2)>w/2+50)continue;c.beginPath();c.moveTo(x+o,top);c.quadraticCurveTo(x+o+d*.2,(top+e)/2,x+o+d,e);c.stroke()}
  }
 })
 cell(grain.bark,'#8a7d70',(w,h)=>{
  const hue=['#6f6358','#9d9082','#584d44','#b3a798','#7d7064']
  for(let i=0;i<620;i++){const x=r()*w,y=r()*h,l=14+r()*54,b=1.2+r()*3.4,f=tone(hue,r());tile(w,h,x,y,60,()=>{c.rotate((r()-.5)*.16);c.fillStyle=f;c.fillRect(-b/2,-l/2,b,l)})}
 })
 cell(grain.plank,'#ead9bd',(w,h)=>{
  for(let i=0;i<150;i++){const x=r()*w,b=.8+r()*3;c.strokeStyle=tone(['rgba(140,98,58,.13)','rgba(255,246,226,.34)','rgba(110,72,40,.09)'],r());c.lineWidth=b;c.beginPath();c.moveTo(x,-4);c.quadraticCurveTo(x+(r()-.5)*14,h*r(),x,h+4);c.stroke()}
  for(let i=0;i<4;i++){const x=20+r()*(w-40),y=30+r()*(h-60);c.fillStyle='rgba(112,70,38,.72)';c.beginPath();c.ellipse(x,y,5,8,0,0,7);c.fill();c.strokeStyle='rgba(134,90,52,.4)';c.lineWidth=2;c.beginPath();c.ellipse(x,y,9,15,0,0,7);c.stroke()}
 })
 cell(grain.stone,'#55565c',(w,h)=>{
  for(let i=0;i<900;i++){const x=r()*w,y=r()*h,a=2.4+r()*4.4,f=tone(['#8c8d94','#6b6c73','#a5a6ab','#4a4b51','#7b7c84'],r()),t=r()*3;tile(w,h,x,y,10,()=>{c.fillStyle='rgba(20,20,24,.6)';c.beginPath();c.ellipse(.8,1.2,a,a*.72,t,0,7);c.fill();c.fillStyle=f;c.beginPath();c.ellipse(0,0,a,a*.7,t,0,7);c.fill()})}
 })
 cell(grain.slab,'#f0efec',(w,h)=>{for(let i=0;i<1300;i++){c.fillStyle=tone(['rgba(120,118,114,.13)','rgba(255,255,255,.4)','rgba(80,78,76,.09)'],r());const x=r()*w,y=r()*h,a=1+r()*3;c.fillRect(x,y,a,a)}})
 cell(grain.log,'#d9d3c6',(w,h)=>{for(let i=0;i<170;i++){const y=r()*h,l=40+r()*150,x=r()*w;c.fillStyle=tone(['rgba(120,106,88,.28)','rgba(255,252,244,.5)','rgba(84,72,60,.24)'],r());c.fillRect(y,x-l/2,1+r()*2,l)}})
}
// 印刷と素材で共用する材質。白い紙や床に金物の艶を加えない。東の柱列の床と幹は、夜の柱頭灯の光を受ける。
function printed(light,tex,extra=''){
 const mat=follow(light.material(10,tex,[1,1,1],true),tex)
 if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('metal*(kind==10?1.56:.87)','metal*0.').replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',extra+'\n  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);')
 return mat
}
// 見える時だけ一度描く。端末側の下絵は転送後に手放す。同じ版を使う面は最初の一つが描く。
function lazy(meshes,w,h,draw){
 const tex=meshes[0].material.uniforms.tex.value
 for(const mesh of meshes){
  mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mesh.material||tex.image)return
   const paper=document.createElement('canvas');paper.width=w;paper.height=h
   draw(record(paper));tex.image=paper;tex.anisotropy=8;fixedPrint(tex);tex.needsUpdate=true
  }
  mesh.userData.paint=[w,h,draw]
 }
 meshes[0].material.addEventListener('dispose',()=>tex.dispose())
}
// 窓の内側。昼は外より暗く、夜は点灯の記録がある室だけ明るい。頂点色に器具からの距離を織り込む。
function interior(light,tex,lamp,day=.3){
 const mat=printed(light,tex,`  result=base*mix(vec3(${day.toFixed(3)},${(day*.97).toFixed(3)},${(day*.94).toFixed(3)}),mix(vec3(.030,.034,.046),vec3(1.34,1.19,.96),${lamp.toFixed(2)}),clamp(after+night,0.,1.));`)
 return mat
}
// 窓ガラス。空と、会場の中心から半径307〜338mに立つ大屋根リングの木格子を視線の反射先で求めて映し、残りは室内を透かす
function panes(light,name,B){
 const mat=light.material(0,null,[.205,.243,.245],true)
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
  {
  vec3 ray=reflect(-view,n);
  float flatRay=max(1e-4,length(ray.xz)),rise=ray.y/flatRay;vec2 go=ray.xz/flatRay;
  float b=dot(P.xz,go),c0=dot(P.xz,P.xz),lit=1.-after*.82;
  vec3 mirror=mix(vec3(.30,.31,.32)*(1.-power*.97)*mix(.42,1.,smoothstep(-.8,-.1,rise)),atmosphere(vec3(ray.x,max(ray.y,.015),ray.z)),smoothstep(-.012,.004,rise));
  for(int i=3;i>=0;i--){
   float k=float(i),r=307.6+9.6*k,t=-b+sqrt(max(0.,b*b-c0+r*r)),y=P.y+rise*t,top=12.3+2.5*k;
   vec2 hit=P.xz+go*t;float arc=atan(hit.y,hit.x)*r,aa=max(.02,t*max(length(dFdx(ray)),length(dFdy(ray))));
   float post=1.-smoothstep(.24,.24+aa,abs(fract(arc/3.6)-.5)*3.6),tie=1.-smoothstep(.21,.21+aa,abs(fract((y+.45)/3.62)-.5)*3.62);
   float wood=max(post,tie)*smoothstep(-aa,aa,top-y)*smoothstep(-aa,aa,y),slab=smoothstep(-aa,aa,top+.55-y)*smoothstep(-aa,aa,y-top);
   vec3 beam=(i==0?vec3(.46,.33,.20):vec3(.21,.15,.095)*(1.-.12*k))*lit+vec3(.95,.52,.20)*power*(.34-.06*k);
   mirror=mix(mirror,beam,wood*min(1.,.9/(.25+aa)*.42+.3));
   mirror=mix(mirror,(i==3?vec3(.24,.30,.13):vec3(.34,.27,.19))*lit,slab);
  }
  float edge=pow(max(0.,1.-abs(dot(view,n))),3.6),mirrorPart=.33+.62*edge,cover=mirrorPart+.13*(1.-mirrorPart);
  result=mix(result*.55,mirror,mirrorPart/cover);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),cover);
  }`)
 return B.mesh(name,mat)
}
function erase(meshes,label,tests){
 const g=meshes.find(m=>m.userData.label===label)?.geometry
 if(!g?.index)return false
 return (local,commit)=>{
  const p=g.attributes.position,ix=g.index.array,hit=tests.map(()=>[])
  for(let j=0;j<ix.length;j+=3){
   if(ix[j]===ix[j+1])continue
   const t=[0,1,2].map(i=>local(p.getX(ix[j+i]),p.getY(ix[j+i]),p.getZ(ix[j+i])))
   tests.forEach(([test],i)=>{if(test(t))hit[i].push(j)})
  }
  if(hit.some((h,i)=>h.length!==tests[i][1]))return false
  if(commit){for(const h of hit)for(const j of h)ix[j+1]=ix[j+2]=ix[j];g.index.needsUpdate=true}
  return true
 }
}
function east(meshes,light){
 const H=halls['61'],[X,Z,dx,dz,label]=H
 const local=(x,y,z)=>[dx*(x-X)+dz*(z-Z),y,dx*(z-Z)-dz*(x-X)]
 const within=(...b)=>t=>t.every(q=>b.every(([l,h],i)=>q[i]>=l&&q[i]<=h))
 // 窓奥に焼き込まれていた反射像の6面、平らな円盤と縁・軒裏、粗い柱14本を外す
 const old=erase(meshes,label,[[within([-8.37,-8.34],[.88,2.15],[-3.28,-.74]),2],[within([-6.985,-6.96],[.88,2.15],[2.18,4.72]),2],[within([2.1,4.57],[.86,2.11],[6.92,6.94]),2],
  [t=>t.every(q=>Math.abs(q[1]-4.32)<.01),46],[t=>t.every(q=>q[1]>3.81&&Math.hypot(q[0],q[2])>9.9)&&t.some(q=>q[1]>4.3)&&t.some(q=>q[1]<3.83),96],
  [t=>t.every(q=>Math.abs(q[1]-3.82)<.006)&&!posts.some(b=>t.every(q=>q[0]>b[0]&&q[0]<b[1]&&q[2]>b[2]&&q[2]<b[3])),52],
  ...posts.map(([l,r,m,n,k])=>[within([l,r],[-.05,3.83],[m,n]),k])])
 if(!old||!old(local))return
 const C=eastCells,G=grain
 const P=sheet(H,2048,2048,C.white),M=sheet(H,1024,1024,[G.slab[0]+90,G.slab[1]+90,40,40]),R=sheet(H,2048,2048,C.white),V=sheet(H,8,8,[2,2,2,2])
 const west=[-1,0],south=[0,1],eastward=[1,0],north=[0,-1]
 const A=wall(west,8.609),Y=wall(west,7.221),D=wall(south,6.313),N=wall(south,7.181),E=wall(eastward,6.261),K=wall(north,4.906),F=wall(north,8.58)
 // 窓: 壁、左、右、下、上、室の奥行き、室の左右、名称
 const windows=[[A,-3.27,-.755,.886,2.14,-4.72,.66,5.9],[Y,2.195,4.71,.886,2.14,1.02,6.14,7.1],[N,2.114,4.559,.869,2.103,.74,6.02,7.1]]
 // 苫。札と扉の位置を抜き、角は隣の面と重ねる
 const gate=([l,r])=>[l-.05,r+.05,-.1,3.05]
 const doors=[[K,1.96,4.26],[D,-1.99,.31],[E,-3.64,-1.34]]
 const hole=([,l,r,y,Y])=>[l-.045,r+.045,y-.045,Y+.045]
 const walls=[[A,-4.97,.93,[hole(windows[0])]],[wall(south,.85),-8.68,-7.24,[]],[Y,.93,6.38,[hole(windows[1])]],[D,-7.29,.53,[gate([-1.99,.31])]],[wall(west,-.53),6.33,7.25,[]],[N,.46,6.33,[hole(windows[2])]],
  [E,-7.25,.53,[gate([-3.64,-1.34])]],[wall(south,-.549),6.28,9.06,[]],[wall(eastward,9.03),.54,.764,[]],[K,1.83,8.68,[gate([1.96,4.26])]],[wall(west,1.81),-8.65,-4.93,[]],[F,-.70,1.88,[]],[wall(north,9.015),-.8,-.4,[]],[wall(west,-.45),-9.1,-8.46,[]]]
 // 苫の上端を押さえる桟と、梁の下までの塞ぎ板
 for(const [w,l,r]of [[A,-4.9,.85],[Y,.95,6.31],[D,-7.2,.5],[N,.5,6.26],[E,-7.18,.53],[K,1.83,8.6]]){box(M,w,l,r,3.77,3.8,.055,.1,rgb(0xe3c193),G.plank);panel(M,w,l,r,3.7,4.25,.004,rgb(0x5d4a36),G.plank)}
 for(const [w,l,r]of [[wall(south,.85),-8.61,-7.22],[wall(west,-.53),6.31,7.18],[wall(south,-.549),6.26,9.03],[wall(west,1.81),-8.58,-4.9],[F,-.72,1.81]])panel(M,w,l,r,3.7,4.25,.004,rgb(0x5d4a36),G.plank)
 const alloy=rgb(0x77797a),dark=rgb(0x2b2c2f),batten=rgb(0xd9b685),film=rgb(0xdfe3e4)
 for(const [i,[w,l,r,y,Y,a,b,deep]]of windows.entries()){
  // 額縁、見込み、水切り
  for(const [L,Q,h,H]of [[l-.05,r+.05,Y-.01,Y+.05],[l-.05,r+.05,y-.055,y+.01],[l-.05,l+.012,y,Y],[r-.012,r+.05,y,Y]])box(P,w,L,Q,h,H,-.05,.035,alloy)
  P.quad(w(l,y,-.06),w(r,y,-.06),w(r,y,.035),w(l,y,.035),alloy)
  for(const [L,Q,h]of [[l-.17,r+.12,Y+.15],[l-.12,r+.17,y-.13]])box(M,w,L,Q,h-.021,h+.021,.03,.125,batten,G.plank)
  // 既設の見込みは夜も光るため、乾いた白木の見込みを内側へ重ねる
  const reveal=rgb(0xcfcabd),e=.006
  P.quad(w(l+e,y,-.25),w(l+e,y,-.05),w(l+e,Y,-.05),w(l+e,Y,-.25),reveal);P.quad(w(r-e,y,-.05),w(r-e,y,-.25),w(r-e,Y,-.25),w(r-e,Y,-.05),reveal);P.quad(w(l,Y-e,-.05),w(r,Y-e,-.05),w(r,Y-e,-.25),w(l,Y-e,-.25),reveal);P.quad(w(l,y+e,-.25),w(r,y+e,-.25),w(r,y+e,-.05),w(l,y+e,-.05),reveal)
  // 室内。黄土色の板壁と天井、床、直管4灯、天井の黒い配管は竣工写真015と014
  const board=0xc3a56a,s=t=>rgb(board,t),fl=rgb(0xa9a69c,.62),h0=.03,h1=3.2,o=-.07,O=-deep
  const q=(p,n,m,k,c1,c2)=>R.quad(p,n,m,k,[c1,c1,c2,c2])
  q(w(a,h0,O),w(b,h0,O),w(b,h1,O),w(a,h1,O),s(.62),s(.86))
  q(w(a,h0,o),w(a,h0,O),w(a,h1,O),w(a,h1,o),s(.55),s(.82));q(w(b,h0,O),w(b,h0,o),w(b,h1,o),w(b,h1,O),s(.55),s(.82))
  R.quad(w(a,h0,o),w(b,h0,o),w(b,h0,O),w(a,h0,O),fl);R.quad(w(a,h1,O),w(b,h1,O),w(b,h1,o),w(a,h1,o),s(.8))
  for(const [L,Q,h,H]of [[a,l,h0,h1],[r,b,h0,h1],[l,r,h0,y],[l,r,Y,h1]])R.quad(w(Q,h,o),w(L,h,o),w(L,H,o),w(Q,H,o),s(.42))
  R.quad(w(l,y,o),w(r,y,o),w(r,y,-.3),w(l,y,-.3),rgb(0xb9b6ad,.8))
  const m=(a+b)/2
  // 天井高は窓の高さ1.3mとの比で約3.2m。灯具は長さ約1.25mの直管4台
  for(const x of [m-1.3,m+1.3])for(const d of [-1.9,-4.3]){box(R,w,x-.62,x+.62,3.15,3.198,d-.02,d+.09,rgb(0xd8d5ca,.95));box(R,w,x-.61,x+.61,3.118,3.15,d,d+.07,rgb(0xefece2,1.2))}
  // 壁板と天井板の目地
  const seam=rgb(board,.5),J=.0035
  for(let x=m-.455;x>a+.1;x-=.91)R.quad(w(x-J,h0,O+.004),w(x+J,h0,O+.004),w(x+J,h1,O+.004),w(x-J,h1,O+.004),seam)
  for(let x=m+.455;x<b-.1;x+=.91)R.quad(w(x-J,h0,O+.004),w(x+J,h0,O+.004),w(x+J,h1,O+.004),w(x-J,h1,O+.004),seam)
  for(let d=O+.91;d<o-.1;d+=.91){R.quad(w(a+.004,h0,d+J),w(a+.004,h0,d-J),w(a+.004,h1,d-J),w(a+.004,h1,d+J),seam);R.quad(w(b-.004,h0,d-J),w(b-.004,h0,d+J),w(b-.004,h1,d+J),w(b-.004,h1,d-J),seam)}
  for(let d=O+1.82;d<o-.1;d+=1.82)R.quad(w(a,h1-.004,d-J),w(b,h1-.004,d-J),w(b,h1-.004,d+J),w(a,h1-.004,d+J),seam)
  for(const x of [m-.91,m+.91])R.quad(w(x-J,h1-.004,O),w(x+J,h1-.004,O),w(x+J,h1-.004,o),w(x-J,h1-.004,o),seam)
  // 照明を吊る黒い管と吊り金具、側壁の窓寄りにある白い換気口
  const back=O+.55,tube=(p,q)=>limb(R,p,q,.024,.024,0x242528,null,{sides:8}),hang=(x,d)=>{limb(R,w(x,2.96,d),w(x,h1,d),.005,.005,0x9a9c9c,null,{sides:4});box(R,w,x-.03,x+.03,2.955,2.995,d-.03,d+.03,dark)}
  tube(w(a+.5,2.94,-.72),w(b-.5,2.94,-.72));tube(w(a+.34,2.94,-.95),w(a+.34,2.94,back));tube(w(b-.34,2.94,-.95),w(b-.34,2.94,back))
  for(const t of [.12,.5,.88]){hang(mix(a+.5,b-.5,t),-.72);for(const x of [a+.34,b-.34])hang(x,mix(-.95,back,t))}
  box(R,w,b-.045,b-.002,2.08,2.33,-.72,-.56,rgb(0xe9e7e0));for(let k=0;k<4;k++)box(R,w,b-.05,b-.045,2.11+k*.05,2.13+k*.05,-.705,-.575,rgb(0x8f8d86))
  V.quad(w(l,y,-.055),w(r,y,-.055),w(r,Y,-.055),w(l,Y,-.055),[1,1,1])
  const cx=(l+r)/2,cy=(y+Y)/2,hw=(r-l)/2,hh=(Y-y)/2
  // 窓の縁の白い膜。毎日放送は波形、NHKは中央が長円に透ける
  if(i!==1){
   const n=72,edge=g=>{const c=Math.cos(g),z=Math.sin(g),k=1/Math.max(Math.abs(c),Math.abs(z));return [c*k,z*k]}
   const inner=g=>{
    if(i===2){const c=Math.cos(g),z=Math.sin(g),p=1/Math.pow(Math.abs(c)**2.4+Math.abs(z)**2.4,1/2.4);return [c*p*.985,z*p*.985]}
    const [a1,b1]=edge(g),e=.052+.026*Math.sin(g*9+.7)+.02*Math.sin(g*15);return [a1*(1-e*.62),b1*(1-e*1.3)]
   }
   for(let j=0;j<n;j++){
    const g=j/n*Math.PI*2,G2=(j+1)/n*Math.PI*2,at=([a1,b1])=>w(cx+a1*hw,cy+b1*hh,-.062)
    const p=[inner(g),edge(g),edge(G2),inner(G2)].map(at);R.quad(...p,film)
   }
  }
 }
 // 窓内の掲示。NHKの札と小さな人形は来場写真、読売の暗幕と窓台の人形、毎日放送の黒い切抜きは輪郭まで
 {const w=N,card=(l,r,y,Y,c)=>panel(R,w,l,r,y,Y,-.075,rgb(0xffffff),c)
  card(3.13,3.45,.90,1.28,C.nhkCard);card(3.52,3.66,.885,1.07,C.domo);card(2.28,2.52,.89,1.155,C.myaku)}
 {const w=Y;for(let i=0;i<9;i++){const l=3.86+i*.093;R.quad(w(l,.9,-.42-(i%2)*.05),w(l+.093,.9,-.42-((i+1)%2)*.05),w(l+.093,2.2,-.42-((i+1)%2)*.05),w(l,2.2,-.42-(i%2)*.05),rgb(0x33343a,.7+.3*(i%2)))}
  for(const x of [2.52,2.7]){box(R,w,x-.045,x+.045,.886,.99,-.19,-.12,rgb(0xd9a53a));box(R,w,x-.036,x+.036,.99,1.05,-.18,-.13,rgb(0xe9dcc9))}}
 {const w=A,s=-.98;for(let i=0;i<18;i++){const a=i/18*Math.PI*2,b=(i+1)/18*Math.PI*2,f=g=>w(s+.17*Math.cos(g)*(1+.18*Math.sin(3*g)),1.22+.3*Math.sin(g),-.072);R.tri(w(s,1.22,-.072),f(a),f(b),dark)}}
 // 局名の看板。苫の手前。毎日放送は透明板で、絵の無い上下からわらが見える
 panel(P,A,-2.73,-1.30,2.33,2.80,.142,rgb(0xffffff),C.mbs)
 for(const [w,l,cell]of [[Y,2.74,C.ytv],[N,2.70,C.nhk]])box(P,w,l,l+1.43,2.33,2.80,.09,.142,rgb(0xffffff),cell,rgb(0xd9dbdb))
 // 両開き扉、縦長の小窓、押し下げ取手、欄間
 const leaf=rgb(0xc8c5b6),seam=rgb(0x8f8d82),glass=rgb(0x1e2327)
 doors.forEach(([w,l,r],i)=>{
  const o=-.094,m=(l+r)/2,a=i?.495:.62,k=i?1.66:1.70
  panel(P,w,l,r,.02,2.46,o,leaf);panel(P,w,m-.006,m+.006,.02,2.46,o+.003,seam)
  for(const [L,R1,h,H]of [[l-.045,r+.045,2.46,2.5],[l-.045,l,.02,2.5],[r,r+.045,.02,2.5]])box(P,w,L,R1,h,H,o,.0,seam)
  for(const x of [a,k]){box(P,w,l+x-.012,l+x+.162,.728,1.342,o,o+.012,seam);panel(P,w,l+x,l+x+.15,.74,1.33,o+.014,glass)}
  box(P,w,m-.1,m-.055,.96,1.13,o,o+.012,rgb(0xb5b6b4));box(P,w,m-.2,m-.07,1.045,1.068,o+.03,o+.052,rgb(0xcfd0ce))
  const t=i?.385:.51;box(P,w,l+t,l+t+.4,1.70,2.10,o,o+.012,rgb(0xffffff),C.door(i),dark)
  if(i===1)box(P,w,l+1.53,l+1.93,1.662,1.747,o,o+.012,rgb(0xffffff),C.ytvDoor,dark)
  if(i===2)box(P,w,l+t+.01,l+t+.39,1.575,1.674,o,o+.012,rgb(0xffffff),C.nhkDoor,rgb(0xdadbdb))
  box(P,w,l,r,2.6,3.05,o,o+.02,rgb(0xd8d6cb));for(const [L,Q]of [[l+.05,m-.05],[m+.05,r-.05]])panel(P,w,L,Q,2.66,2.99,o+.024,glass)
  for(const [L,Q]of [[l-.05,l],[r,r+.05]])P.quad(w(L,2.5,o),w(Q,2.5,0),w(Q,3.05,0),w(L,3.05,o),leaf)
 })
 // 屋外機の木枠（読売の扉の左）と、NHKの扉脇の目隠し・二段の屋外機
 {const w=D,d=.47
  for(const [l,r]of [[-4.83,-3.72],[-3.69,-2.57]]){
   for(let j=0;j<7;j++){const y=.05+j*.102;box(M,w,l,r,y,y+.083,d-.02,d,rgb(0xe0c49c,.92+.12*noise(j+l)),G.plank)}
   for(const x of [l+.04,r-.08])box(M,w,x,x+.045,.03,.75,d-.055,d-.021,rgb(0xb89a72),G.plank)
  }
  for(let j=0;j<7;j++){const y=.05+j*.102;for(const x of [-4.83,-2.57])M.quad(w(x,y,.02),w(x,y,d),w(x,y+.083,d),w(x,y+.083,.02),rgb(0xd2b48a),G.plank)}
  for(const l of [-4.6,-3.45])box(P,w,l,l+.8,.06,.66,.1,.4,rgb(0xd8d9d4))}
 {const w=wall(south,-.549),d=.92
  for(let j=0;j<13;j++){const l=6.62+j*.128;box(M,w,l,l+.104,.06,2.1,d,d+.018,rgb(0xe2bd84,.9+.15*noise(j)),G.plank)}
  for(const y of [.32,1.08,1.84])box(M,w,6.6,8.3,y,y+.07,d-.045,d,rgb(0xc9a26c),G.plank)
  for(const y of [.1,1.12]){box(P,w,6.85,7.75,y+.06,y+.86,.36,.72,rgb(0xdcdcd6));for(let j=0;j<9;j++)P.quad(w(7.752,y+.14+j*.08,.42),w(7.752,y+.14+j*.08,.68),w(7.752,y+.17+j*.08,.68),w(7.752,y+.17+j*.08,.42),rgb(0x9b9c98))}
  for(const x of [6.8,7.76])for(const z of [.34,.7])box(P,w,x,x+.04,.02,1.18,z,z+.04,rgb(0xb7b8b5));box(P,w,6.8,7.8,1.12,1.17,.32,.76,rgb(0xb7b8b5))}
 // 案内板。文字は柱列側、裏は白
 { // 会場共通の標識データに残る同じ板（厚さ6cm）を、表と裏で包む位置に立てる
  const u=10.715,v=-.667,n=56,w=wall(north,.667),b=C.board,g=i=>i/n*Math.PI*2,p=(i,d,k=1)=>[u-.975*k*Math.cos(g(i)),.63+.535*k*Math.sin(g(i)),v-d],t=i=>[b[0]+b[2]*(.5+.4985*Math.cos(g(i))),b[1]+b[3]*(.5-.498*Math.sin(g(i)))]
  for(let i=0;i<n;i++){P.tri([u,.63,v-.041],p(i,.041),p(i+1,.041),rgb(0xffffff),[[b[0]+b[2]/2,b[1]+b[3]/2],t(i),t(i+1)]);P.tri([u,.63,v+.041],p(i+1,-.041),p(i,-.041),rgb(0xe9ebec));P.quad(p(i,-.041),p(i,.041),p(i+1,.041),p(i+1,-.041),rgb(0xd6d9da))}
  box(P,w,-u-.155,-u+.155,.0,.12,-.066,.066,rgb(0xe3e5e6));box(P,wall([0,1],v),u-.155,u+.155,.0,.12,-.066,.066,rgb(0xe3e5e6));box(P,w,-u-.16,-u+.16,.0,.025,-.16,.16,rgb(0xc4c6c7))}
 // 説明幕。四隅の紐
 {const w=F;panel(P,w,.745,1.54,.965,1.55,.125,rgb(0xffffff),C.banner)
  for(const [s,y,a,b]of [[.76,1.52,-.05,.16],[1.52,1.53,.03,.14],[.755,.99,-.02,-.16],[1.53,.98,.04,-.13]])limb(P,w(s,y,.13),w(s+a,y+b,.1),.004,.004,0xe8e6df,null,{sides:5})}
 // 銘板。番号、幹の中心、向き、幹から板まで、高さ
 for(const [n,u,v,a,b,r,y]of tags){
  const l=Math.hypot(a,b),k=[a/l,b/l],w=(s,h,d)=>[u+k[0]*(r+d)+k[1]*s,h,v+k[1]*(r+d)-k[0]*s]
  box(P,w,-.105,.105,y-.0755,y+.0755,.006,.012,rgb(0xffffff),C.plate(n-1),dark);for(const s of [-1,1])limb(P,w(s*.098,y,.012),w(s*.15,y+.012,-r*.35),.0016,.0016,0x2a2826,null,{sides:4})
 }
 // 敷地。コンクリート、木片の島、軒先の砕石、柱元の丸い基礎
 const soil=satelliteGround(H,light,{deck,yard,gravel,rooms:eastRooms,walls,lids:[[-.42,-10.05,.09]],feet:[[-.305,-9.3,.5],[-9.12,-.45,.76],[4.68,8.05,.62],[7.55,4.7,.55],[1.02,8.77,.62],[-3.07,8.5,.6],[-8.06,5.14,.72],[9.41,-.22,.6]]})
 const near=`  {
  vec2 q=P.xz-vec2(109.225,218.609);
  vec2 loc=vec2(dot(q,vec2(.979252,-.20264627)),dot(q,vec2(.20264627,.979252)));
  result+=base*vec3(.86,.56,.29)*power*.62*smoothstep(.2,2.2,loc.x)*smoothstep(.3,2.4,-loc.y)*(1.-smoothstep(6.5,11.5,length(loc)));
  }`
 const ink=new T.Texture()
 const signs=P.mesh('サテライトスタジオ東・掲示と建具',printed(light,ink)),rooms=R.mesh('サテライトスタジオ東・窓の内側',interior(light,ink,0))
 const ground=M.mesh('サテライトスタジオ東・木桟と目隠し',printed(light,new T.Texture(),near))
 lazy([signs,rooms],2048,2048,eastAtlas);lazy([ground],1024,1024,materials)
 const glazing=panes(light,'サテライトスタジオ東・窓ガラス',V)
 const roof=satelliteRoof(H,light,eastRooms)
 old(local,true)
 // 銀色の天井と袖壁の仮の面を、孔と映り込みのある面へ替える
 const flat230=meshes.findIndex(m=>m.name==='一般施設230');if(flat230>=0){const [m]=meshes.splice(flat230,1);m.geometry.dispose();m.material.dispose()}
 meshes.push(signs,ground,rooms,glazing,roof.wood,roof.metal,soil.mesh)
}
// 既設の柱の外接範囲と三角形の数
const posts=[[3.09,3.93,-8.9,-8.13,836],[.72,1.33,8.44,9.09,796],[9.08,9.74,-.61,.16,580],[7.61,8.11,-3.39,-2.91,552],[5.95,6.71,-6.75,-5.99,538],[7.28,7.81,4.39,5.02,522],[-5.31,-4.41,-8.5,-7.3,470],[5.27,5.72,-3.49,-3.06,436],[-8.52,-7.6,4.74,5.55,304],[-7.04,-6.12,-7.12,-6.19,246],[-3.46,-2.68,8.18,8.82,204],[2.83,3.16,-5.93,-5.6,156],[1.22,1.87,-5.48,-4.7,148],[3.15,3.48,-5.59,-5.28,94]]
const tags=[[1,3.48,-8.515,1,-.1,.232,1.08],[2,3.15,-5.6,1,-.35,.17,1.05],[3,1.55,-5.08,.47,.88,.305,1.05],[4,6.14,-6.37,0,1,.187,1.27],[5,5.54,-3.24,0,-1,.176,1.05],[6,7.86,-3.11,.9,-.43,.235,1.15],[7,9.41,-.23,.75,-.66,.292,1.12],[8,7.535,4.65,.8,.6,.25,1.05],[9,1.02,8.74,.12,.99,.292,.97],[10,-3.02,8.515,-.62,.78,.35,1.02],[11,-8.055,5.15,-.72,.69,.41,1.1],[12,-6.64,-6.586,-.5,-.87,.174,1.02],[13,-4.77,-8,-.35,-.94,.12,.94],[14,-.3,-9.3,-.35,-.94,.31,1.05],[15,4.35,-2.35,.75,-.66,.143,1.02],[16,4.68,8.05,.12,.99,.188,1.1],[17,-9.1,-.39,-.8,.6,.412,.84]]
// 新しく立てた物の当たり。東棟の座標で [左,右,手前,奥]。柱と案内板は会場の通行図に最初から入っている。
// 東は袖壁・苫の端・案内板の端、西は裏の斜路から下ろした土の斜面・塀の端・屋外の箱を足す。
const solids={'61':[[6.5,8.42,-.55,.55],[-4.95,-2.45,6.3,6.95],[1,4.2,-1.1,-.6],[-2.2,-1.7,-8.4,-7.1],[9.6,11.85,-.98,-.36]],
 '88':[[-2.75,1.7,9.9,11.85],[-8.85,-5.6,10.4,12.05],[2,2.9,13.9,14.9],[3.2,4,12.3,13.2],[-4.7,-3.9,8.7,9.2]]}
// 放送室は一般立入不可。通行図の壁に水まわりの切れ目があったため、外形の内側をまとめて止める。
const shut={'61':eastRooms}
const inside=(p,u,v)=>{let yes=false;for(let a=p.at(-1),i=0;i<p.length;i++){const b=p[i];if((a[1]>v)!==(b[1]>v)&&u<a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]))yes=!yes;a=b}return yes}
const guarded=new WeakSet()
function guard(nav){
 if(!nav||guarded.has(nav))return
 guarded.add(nav)
 const prior=nav.blocked
 nav.blocked=(x,z)=>{
  for(const key in solids){
   const [X,Z,dx,dz]=halls[key],a=x-X,b=z-Z
   if(a*a+b*b>900)continue
   const u=dx*a+dz*b,v=dx*b-dz*a
   if(solids[key].some(([l,r,m,n])=>u>l&&u<r&&v>m&&v<n)||shut[key]&&inside(shut[key],u,v))return true
  }
  return prior(x,z)
 }
}
export function satelliteStudios(key,meshes,light,nav){
 if(key==='61')east(meshes,light)
 guard(nav)
}
// 西棟でも同じ組み立てを使う
export {halls,noise,mix,rgb,sheet,wall,panel,box,limb,flat,printed,lazy,interior,panes,erase}
