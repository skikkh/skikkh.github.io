// 東ゲートの公式ストア2店の間の通路（建物46群）。元は梁も天井の布も突き当たりの壁も、ぼやけた写真を貼った面だった。
// 協会の360度実写 155-0・156-1・156-2 と、大阪市の2025年の空中写真から、写真を使わず立体で作り直す。
// 梁: 灰色がかった集成材。約33mmの板を12枚重ね、板ごとに継ぎ手がずれる。縦の梁は横の梁の間に入り、交点は濃い色の金物。
// 突き当たり: 右側は店と同じ淡い縦板の壁（足元はコンクリートと黒い帯、右端に暗い出入口）、左側は横の板目の黒い壁。
// 布の位置と形は元の採寸のまま、写真を外して縁の帯を足す。壁の境目の位置の誤差は約0.4m。黒い壁より上は写真で隠れて未確認。
// 女性の表示板は黒い板だけを置き、絵は文字の担当に渡す。白い機器と橙の札は用途が読めず、置いていない。
import * as T from './lib/three.module.min.js'
import {O,A,world} from './daimaru-gate-plan.js'
const U0=-.955,U1=7.175,END=-17.78,Y0=3.52,Y1=3.92
const beams=[7.425,5.025,2.64,.225,-2.175,-4.535,-6.955,-9.325,-11.755,-14.19,-16.59]
const STEEL=[.17,.165,.16],BLACK=[.125,.122,.118],DARK=[.085,.083,.08],HEM=[.70,.70,.71]
const shade=i=>1+.12*(((i*.618034)%1)-.5)+.06*(((i*.381966+.3)%1)-.5)
export function storeAlley(meshes,light,scene){
 const name='公式ストアの間の通路'
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],down=[],over=[];let id=0,count=0
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==46||!scene&&m.userData.label&&m.userData.label!=='3-46-0')continue
  const cut=[]
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const x=p.getX(I[i])-O[0],z=p.getZ(I[i])-O[1]
   if(x*x+z*z>900)continue
   const t=[0,1,2].map(k=>{const a=p.getX(I[i+k])-O[0],b=p.getZ(I[i+k])-O[1];return [A[0]*a+A[1]*b,p.getY(I[i+k]),A[0]*b-A[1]*a]})
   const yard=t.some(q=>q[0]<U0-.1||q[2]>7.56)
   if(t.some(q=>q[0]>U1+.1||q[2]<END-.08||yard&&(q[0]<-9.05||q[2]<7.3||q[2]>25.45||q[1]<3.6||q[1]>5.4)))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   const end=t.every(q=>q[2]<END+.05),high=t.every(q=>q[1]>3.4&&q[1]<6)
   // 両側の店の壁は残す。
   if(!end&&(!high||t.every(q=>q[0]<U0+.03)||t.every(q=>q[0]>U1-.03)))continue
   // 店の前の布は、布の上下の面と、間をつなぐ細い縁だけを外す。
   if(yard&&(t.every(q=>q[0]<-8.95)||Math.abs(n[1])<.5*l&&Math.max(...t.map(q=>q[1]))-Math.min(...t.map(q=>q[1]))>.3))continue
   id=g.attributes.venue?.getX(I[i])||id;cut.push(i);count++
   if(end||l<1e-7||Math.abs(n[1])<.5*l||t.every(q=>Math.abs(q[1]-Y1)<.02||Math.abs(q[1]-Y0)<.02))continue
   // 局所座標は世界座標と同じ向きの回転なので、面の表裏もそのまま使える。
   ;(n[1]<0?down:over).push(t)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!count)return
 const tri=(a,b,c,k)=>{for(const q of [a,b,c]){P.push(...world(...q));C.push(...k)}}
 const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)}
 // 局所座標の箱。skip で隠れる面を省く（x X y Y z Z）。
 const box=(u0,u1,y0,y1,v0,v1,k,skip='')=>{
  const q=(i,j,h)=>[i?u1:u0,j?y1:y0,h?v1:v0]
  if(!skip.includes('Z'))quad(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),k)
  if(!skip.includes('z'))quad(q(1,0,0),q(0,0,0),q(0,1,0),q(1,1,0),k)
  if(!skip.includes('X'))quad(q(1,0,1),q(1,0,0),q(1,1,0),q(1,1,1),k)
  if(!skip.includes('x'))quad(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),k)
  if(!skip.includes('Y'))quad(q(0,1,1),q(1,1,1),q(1,1,0),q(0,1,0),k)
  if(!skip.includes('y'))quad(q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1),k)
 }
 let tick=0
 // 色は、協会の実写と、来場者の昼の写真（2025年6月の記事、note.com）の、日なたの床で割った比 1:.91:.82 に合わせた。
 const grey=k=>[.78*k,.71*k,.64*k]
 // 集成材。a..b は長手、c は幅の中心、along は長手が u なら true。
 const glulam=(a,b,c,w,along)=>{
  const put=(s,e,y0,y1,d,k,skip)=>along?box(s,e,y0,y1,c-d,c+d,k,skip):box(c-d,c+d,y0,y1,s,e,k,skip)
  if(scene){put(a,b,Y0,Y1,w/2,grey(shade(tick++)),along?'xX':'zZ');return}
  const n=12,h=(Y1-Y0)/n
  for(let j=0;j<n;j++){
   let s=a,i=0
   while(s<b-.01){
    const e=Math.min(b,s+(i++?2.1+.9*((tick*.7548)%1):.5+1.7*((tick*.5698)%1)))
    const y=Y0+j*h,last=j===n-1
    put(s,b-e<.25?b:e,y,y+h,w/2,grey(shade(tick++)),(along?'xX':'zZ')+(j?'y':'')+(last?'':'Y'))
    if(b-e<.25)break
    // 縦の継ぎ手の細い線。
    put(e-.0015,e+.0015,y+.002,y+h-.002,w/2+.0008,grey(.62),'yY')
    s=e
   }
   if(j)put(a,b,Y0+j*h-.0012,Y0+j*h+.0012,w/2+.0007,grey(.70),'yY')
  }
 }
 const MID=3.165,W=.15
 beams.forEach((v,i)=>{
  glulam(U0,U1,v,W,true)
  const next=beams[i+1]??END-W/2
  glulam(next+W/2,v-W/2,MID,.12,false)
  if(scene)return
  // 縦の梁の両端を受ける金物と、店の壁に付く受け。
  for(const [e,s] of [[v-W/2,-1],[next+W/2,1]]){
   if(e<END+.05)continue
   for(const o of [-1,1]){
    const a=MID+o*.06,b=MID+o*.066,z=e+s*.11
    box(Math.min(a,b),Math.max(a,b),Y0+.045,Y1-.045,Math.min(e,z),Math.max(e,z),STEEL)
    for(const y of [.10,.20,.30])box(Math.min(b,b+o*.008),Math.max(b,b+o*.008),Y0+y-.011,Y0+y+.011,e+s*.065-.011,e+s*.065+.011,[.30,.295,.29])
   }
  }
  for(const [a,b] of [[U0,U0+.012],[U1-.012,U1]])box(a,b,Y0-.02,Y1+.02,v-W/2-.05,v+W/2+.05,STEEL)
 })
 // 白い布。下の面と、裏返した上の面。
 const edges=new Map(),key=q=>q.map(v=>Math.round(v*50)).join()
 for(const t of down.length?down:over.map(([a,b,c])=>[a,c,b].map(q=>[q[0],q[1]-.14,q[2]]))){
  const [a,b,c]=t
  tri(a,b,c,[1.12,1.12,1.13])
  const r=[a,c,b].map(q=>[q[0],q[1]+.006,q[2]]);tri(...r,[.94,.94,.95])
  for(const [p,q] of [[a,b],[b,c],[c,a]]){
   const m=key(p),n=key(q);if(m===n)continue
   const k=m<n?m+'|'+n:n+'|'+m,o=edges.get(k);if(o)o[2]++;else edges.set(k,[p,q,1])
  }
 }
 if(!scene)for(const [p,q,n] of edges.values()){
  if(n!==1)continue
  // 縁に通るロープ。断面は四角。
  const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d),s=[-d[2]/l*.013,0,d[0]/l*.013],h=[0,.013,0]
  const at=(o,i,j)=>o.map((v,k)=>v+i*s[k]+j*h[k])
  const R=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const m=R[i],n=R[(i+1)%4];quad(at(p,...n),at(p,...m),at(q,...m),at(q,...n),HEM);quad(at(p,...m),at(p,...n),at(q,...n),at(q,...m),HEM)}
 }
 // 突き当たりの壁。z の表が通路側。
 const TOP=7.13,S=4.9,D0=6.66,D1=7.10,DH=2.5,BACK=END+.03
 const flat=(u0,u1,y0,y1,k,d=0)=>quad([u0,y0,BACK+d],[u1,y0,BACK+d],[u1,y1,BACK+d],[u0,y1,BACK+d],k)
 const wood=k=>[1.0*k,.80*k,.675*k]
 const boards=(u0,u1,y0,y1)=>{
  const n=Math.max(1,Math.round((u1-u0)/(scene?.9:.112))),w=(u1-u0)/n
  for(let i=0;i<n;i++){
   flat(u0+i*w,u0+(i+1)*w,y0,y1,wood(1+(shade(tick++)-1)*(scene?.4:1)))
   if(i&&!scene)flat(u0+i*w-.0022,u0+i*w+.0022,y0,y1,wood(.60),.002)
  }
 }
 boards(U0,S,3.3,TOP);boards(S,D0,.42,TOP);boards(D0,U1,DH,TOP);boards(D1,U1,.42,DH)
 for(const [a,b] of [[S,D0],[D1,U1]]){
  box(a,b,-.03,.30,END-.02,BACK+.03,[.60,.60,.60],'zy')
  box(a,b,.30,.42,END-.02,BACK+.012,BLACK,'zy')
 }
 // 黒い壁。横板14cm。
 const rows=scene?1:23
 for(let j=0;j<rows;j++){
  const h=3.3/rows,k=shade(j*3+1)
  flat(U0,S,j*h,(j+1)*h,BLACK.map(v=>v*k),.02)
  if(j)flat(U0,S,j*h-.004,j*h+.004,DARK,.022)
 }
 box(U0,S+.03,3.27,3.33,END,BACK+.05,BLACK,'z')
 box(S-.03,S+.03,-.03,3.3,END,BACK+.05,BLACK,'zy')
 // 出入口。奥は暗い。
 quad([D0,0,END-.5],[D1,0,END-.5],[D1,DH,END-.5],[D0,DH,END-.5],DARK)
 quad([D0,0,BACK],[D0,0,END-.5],[D0,DH,END-.5],[D0,DH,BACK],BLACK)
 quad([D1,0,END-.5],[D1,0,BACK],[D1,DH,BACK],[D1,DH,END-.5],BLACK)
 quad([D0,DH,BACK],[D0,DH,END-.5],[D1,DH,END-.5],[D1,DH,BACK],BLACK)
 box(6.52,U1,2.47,2.78,END,BACK+.26,wood(.93),'z')
 if(!scene){
  box(D0-.045,D0,0,DH,BACK,BACK+.03,BLACK);box(D1,D1+.045,0,DH,BACK,BACK+.03,BLACK)
  // 表示の黒い板。角の丸み6cm。
  const cu=6.06,cy=1.55,w=.475,h=.75,r=.06,ring=[]
  for(const [sx,sy,a] of [[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]])for(let i=0;i<=5;i++){const t=(a+18*i)*Math.PI/180;ring.push([cu+sx*(w-r)+r*Math.cos(t),cy+sy*(h-r)+r*Math.sin(t)])}
  const F=BACK+.028
  ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];tri([cu,cy,F],[...p,F],[...q,F],BLACK);quad([...p,F],[...p,BACK],[...q,BACK],[...q,F],BLACK)})
 }
 const n=P.length/3,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(id),1))
 g.setIndex(Array.from({length:n},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,46))
 m.name=name;m.userData.group=46;m.userData.count=[count,down.length,over.length]
 meshes.push(m)
 if(scene)scene.add(m)
}
