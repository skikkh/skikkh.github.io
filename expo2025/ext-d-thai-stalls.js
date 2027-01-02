// タイ館の北の売店3棟と、それを囲む木の床と柵。
// 元は1棟1辺56画素の写真を箱に貼った物。縦の木桟、白い小板の市松、開口、床板、柵を立体に作り直す。
// 位置と外形は元の箱、模様の割り付けは元の画像と、協会の360度実写370番（方位258）から読んだ。
// 床に上がる段。北の棟の西の床の南端へ、北から南へ上る（HETGALLERY（ヘットギャラリー）のタイ館 12枚目、夜）。東の床の北端の段は写真が無く未確認。
// 西の開口は、中ほどに縦枠のある引き違いのガラス（同じ写真）。
import * as T from './lib/three.module.min.js'
const O=[-3.64,-185.73],S=[.06944,-.99759] // sは北へ、wは西へ
const at=(s,w,y)=>[O[0]+s*S[0]+w*S[1],y,O[1]+s*S[1]-w*S[0]]
const DECK=.96,TOP=3.9,PITCH=.12,TILE=.2
const huts=[{s:1.48,w:1.415,kind:0},{s:3.775,w:7.12,kind:1},{s:10.2,w:1.42,kind:0}],L=7.31,W=2.515
const wood=[.60,.46,.36],rail=[.42,.29,.25],dark=[.105,.085,.080],white=[.83,.82,.80],glass=[.045,.055,.065],frame=[.075,.075,.08]
const rnd=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
const shade=(c,k)=>c.map(v=>v*k)
function maker(){
 const P=[],K=[],N=[],I=[]
 const quad=(q,n,c)=>{const i=P.length/3;const a=q[0],b=q[1],d=q[2],x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  const dot=(x[1]*y[2]-x[2]*y[1])*n[0]+(x[2]*y[0]-x[0]*y[2])*n[1]+(x[0]*y[1]-x[1]*y[0])*n[2]
  for(const p of q){P.push(...p);N.push(...n);K.push(...c)}
  if(dot>0)I.push(i,i+1,i+2,i,i+2,i+3);else I.push(i,i+2,i+1,i,i+3,i+2)}
 const ns=[S[0],0,S[1]],nw=[S[1],0,-S[0]],neg=v=>v.map(x=>-x)
 // 6面の箱。skipは作らない面（下b 上t 南s 北n 東e 西w）
 const box=(s0,s1,w0,w1,y0,y1,c,skip='')=>{const v=(a,b,y)=>at(a,b,y)
  if(!skip.includes('n'))quad([v(s1,w0,y0),v(s1,w1,y0),v(s1,w1,y1),v(s1,w0,y1)],ns,c)
  if(!skip.includes('s'))quad([v(s0,w0,y0),v(s0,w1,y0),v(s0,w1,y1),v(s0,w0,y1)],neg(ns),c)
  if(!skip.includes('w'))quad([v(s0,w1,y0),v(s1,w1,y0),v(s1,w1,y1),v(s0,w1,y1)],nw,c)
  if(!skip.includes('e'))quad([v(s0,w0,y0),v(s1,w0,y0),v(s1,w0,y1),v(s0,w0,y1)],neg(nw),c)
  if(!skip.includes('t'))quad([v(s0,w0,y1),v(s1,w0,y1),v(s1,w1,y1),v(s0,w1,y1)],[0,1,0],shade(c,1.06))
  if(!skip.includes('b'))quad([v(s0,w0,y0),v(s1,w0,y0),v(s1,w1,y0),v(s0,w1,y0)],[0,-1,0],shade(c,.8))}
 const mesh=(name,mat)=>{const g=new T.BufferGeometry();for(const [k,a]of [['position',P],['normal',N],['color',K]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;return m}
 return {box,mesh,quad}
}
// 面ごとの割り付け。uは外から見て左から、vは上端からの深さ。holesは[左,右,上端の深さ,下端の深さ(0=床まで),種類]
const taper=(d,v,top,low)=>d<top*Math.max(0,1-(v-.2)/low)
const tooth=(u,v,c,half,deep)=>Math.abs(u-c)<half*Math.max(0,1-(v-.25)/deep)
// 西の棟（kind 1）は、ほかの2棟を180度回した向きに置かれている（来場者2人の写真で、扉と市松の三角が北の端の右にある）。
const doorEnd={len:W,holes:[[.97,1.69,1.05,0,'door']],tile:(u,v)=>taper(W-u,v,1.32,2.95)||(v<.62&&v>.3&&u>.5)},plainEnd={len:W,holes:[],tile:(u,v)=>taper(u,v,1.32,2.95)||(v<.62&&v>.3&&u<2.0)}
const long=(u,v)=>taper(u,v,1.3,2.8)||taper(L-u,v,1.2,2.9)||tooth(u,v,3.72,.66,1.45)||(v>.3&&v<.5)||(v>.5&&v<.7&&Math.floor(u/PITCH)%4<1)
const faces=[
 {side:'n',only:1,...doorEnd},{side:'s',only:1,...plainEnd},{side:'w',len:L,only:1,holes:[],tile:long},
 {side:'s',only:0,len:W,holes:[[.97,1.69,1.05,0,'door']],tile:(u,v)=>taper(W-u,v,1.32,2.95)||(v<.62&&v>.3&&u>.5)},
 {side:'n',only:0,len:W,holes:[],tile:(u,v)=>taper(u,v,1.32,2.95)||(v<.62&&v>.3&&u<2.0)},
 {side:'e',len:L,only:0,holes:[[5.9,6.62,1.06,0,'door']],tile:(u,v)=>taper(u,v,1.3,2.8)||taper(L-u,v,1.2,2.9)||tooth(u,v,3.72,.66,1.45)||(v>.3&&v<.5)||(v>.5&&v<.7&&Math.floor(u/PITCH)%4<1)},
 {side:'w',len:L,only:0,holes:[[.52,1.98,.86,3.1,'slide'],[2.63,4.18,.86,3.1,'slide'],[4.88,6.61,.86,3.1,'slide']],tile:(u,v)=>v<.36||[1.07,3.4,5.64].some(c=>tooth(u,v,c,.72,.75))},
 {side:'e',len:L,only:1,holes:[[.56,2.14,.97,2.17,'pane'],[2.83,4.30,.97,2.17,'pane'],[5.05,6.51,.92,0,'door']],tile:(u,v)=>v<.36||[1.44,3.62,5.85].some(c=>tooth(u,v,c,.78,.75))}]
function hut(b,h,id){
 // 面の中の位置から箱へ。dは外向きの出
 const put=(f,u0,u1,d0,d1,y0,y1,c,skip)=>{
  if(f.side==='e')b.box(h.s+u0,h.s+u1,h.w-d1,h.w-d0,y0,y1,c,skip)
  else if(f.side==='w')b.box(h.s+L-u1,h.s+L-u0,h.w+W+d0,h.w+W+d1,y0,y1,c,skip)
  else if(f.side==='s')b.box(h.s-d1,h.s-d0,h.w+W-u1,h.w+W-u0,y0,y1,c,skip)
  else b.box(h.s+L+d0,h.s+L+d1,h.w+u0,h.w+u1,y0,y1,c,skip)}
 const back=shade(wood,.42)
 for(const f of faces){
  if(f.only!==undefined&&f.only!==h.kind)continue
  const holes=f.holes.map(([a,z,t,l,k])=>[a,z,l?TOP-l:DECK,TOP-t,k])
  // 桟の奥の下地。開口を避けて張る
  let u=0
  for(const [a,z,y0,y1]of [...holes,[f.len,f.len,TOP,TOP]]){if(a>u)put(f,u,a,-.10,-.05,DECK,TOP,back);if(z>a){if(y0>DECK)put(f,a,z,-.10,-.05,DECK,y0,back);put(f,a,z,-.10,-.05,y1,TOP,back)}u=z}
  for(const [a,z,y0,y1,k]of holes){
   const w=.05
   put(f,a,a+w,-.08,.015,y0,y1,frame);put(f,z-w,z,-.08,.015,y0,y1,frame);put(f,a+w,z-w,-.08,.015,y1-w,y1,frame);if(y0>DECK)put(f,a+w,z-w,-.08,.02,y0,y0+w,frame)
   if(k==='slide')put(f,(a+z)/2-.035,(a+z)/2+.035,-.06,.0,y0+w,y1-w,frame)
   if(k==='open')put(f,a+w,z-w,-.62,-.58,y0+w,y1-w,[.030,.028,.028])
   else put(f,a+w,z-w,-.07,-.045,y0+(y0>DECK?w:0),y1-w,glass)
   if(k==='open'){put(f,a,a+w,-.6,-.08,y0,y1,shade(rail,.5));put(f,z-w,z,-.6,-.08,y0,y1,shade(rail,.5));put(f,a,z,-.6,-.08,y1-w,y1,shade(rail,.5));put(f,a,z,-.6,-.08,y0,y0+w,shade(rail,.6))}
   if(k==='door'){put(f,a+.09,a+.115,-.045,.02,y0+.92,y0+1.22,[.42,.42,.42]);if(z-a>1)put(f,(a+z)/2-.02,(a+z)/2+.02,-.05,-.02,y0,y1-w,frame)}
  }
  const n=Math.round(f.len/PITCH),p=f.len/n
  for(let i=0;i<n;i++){
   const c=(i+.5)*p,hole=holes.find(q=>c>q[0]-.02&&c<q[1]+.02),k=.84+.30*rnd(i*3.1+id*57+f.side.charCodeAt(0)),col=shade(wood,k)
   if(hole){if(hole[2]>DECK)put(f,c-.030,c+.030,-.05,.0,DECK,hole[2],col,'b');put(f,c-.030,c+.030,-.05,.0,hole[3],TOP,col,'')}
   else put(f,c-.030,c+.030,-.05,.0,DECK,TOP,col,'b')
   for(let r=1;r*TILE<TOP-DECK-.05;r++){
    const v=(r+.5)*TILE;if(!f.tile(c,v))continue
    const y1=TOP-r*TILE,y0=y1-TILE;if(hole&&y0<hole[3]&&y1>hole[2])continue
    const on=(i+r)%2===0;if(!on&&f.side!=='s')continue
    const half=f.side==='s'?.48:.41;put(f,c-p*half,c+p*half,-.048,on?.014:.004,y0+.006,y1-.006,on?shade(white,.95+.08*rnd(i*7+r)):shade(dark,.9+.4*rnd(i+r*5)),'')
   }
  }
 }
 // 床下の台。床に面しない西と北では地面まで見える。仕上げは資料が無く、暗い色で止める
 b.box(h.s+.04,h.s+L-.04,h.w+.04,h.w+W-.04,0,DECK+.02,[.13,.105,.095],'bt')
 // 屋根は折板。桟の上端より低い
 b.box(h.s+.06,h.s+L-.06,h.w+.06,h.w+W-.06,TOP-.26,TOP-.2,[.35,.40,.44],'b')
 for(let s=.2;s<L-.15;s+=.30)b.box(h.s+s,h.s+s+.11,h.w+.08,h.w+W-.08,TOP-.2,TOP-.155,[.38,.43,.47],'b')
}
function deck(b){
 // 床板。長手はwの向き、幅0.145m
 const plank=(s0,s1,w0,w1)=>{for(let s=s0,i=0;s<s1-.01;s+=.145,i++)b.box(s,Math.min(s1,s+.139),w0,w1,DECK-.03,DECK,shade([.52,.437,.395],.88+.22*rnd(i+w1*13)),'bew')
  b.box(s0,s1,w0,w1,DECK-.08,DECK-.031,[.10,.07,.06],'b')}
 plank(0,1.48,0,7.12);plank(1.48,8.79,0,1.415);plank(1.48,11.07,3.93,7.12);plank(8.79,10.2,0,3.93);plank(10.2,14.98,0,1.42);plank(11.07,17.5,3.93,5.52)
 // 腰の縦桟、支柱、手すり。lineは[s0,w0,s1,w1,柵の有無]
 for(const [s0,w0,s1,w1,fence]of [[0,0,0,7.12,1],[0,0,14.98,0,1],[14.98,0,14.98,1.42,0],[0,7.12,3.775,7.12,1],[11.07,5.52,11.07,7.12,0],[11.07,5.52,17.5,5.52,1],[17.5,3.93,17.5,5.52,1],[8.79,3.93,10.2,3.93,2]]){
  const along=s1-s0>.01,len=along?s1-s0:w1-w0,e=(a,z,d0,d1,y0,y1,c,k)=>along?b.box(s0+a,s0+z,w0+d0,w0+d1,y0,y1,c,k):b.box(s0+d0,s0+d1,w0+a,w0+z,y0,y1,c,k)
  if(fence!==2){
   e(0,len,-.02,.02,.12,DECK,shade(rail,.40),'b')
   const n=Math.round(len/.105),p=len/n
   for(let i=0;i<n;i++)e((i+.5)*p-.033,(i+.5)*p+.033,-.045,.045,.05,DECK+.01,shade(wood,.72+.26*rnd(i+len*9)),'b')
  }
  if(!fence)continue
  const n=Math.max(1,Math.round(len/.30)),p=len/n
  for(let i=0;i<=n;i++){const c=Math.min(len-.045,Math.max(.045,i*p));e(c-.045,c+.045,-.03,.03,DECK,1.72,shade(rail,.85+.25*rnd(i+len*3)),'bt')}
  e(0,len,-.055,.055,1.72,1.76,shade(rail,1.12),'')
 }
 // 段。蹴上げ16cmが6段、踏み面30cm。踏み面は木、蹴込みは暗い。
 const S0=11.07,W0=5.58,W1=7.12,RUN=.30,RISE=DECK/6
 for(let i=0;i<5;i++){const a=S0+i*RUN,y=DECK-(i+1)*RISE
  b.box(a,a+RUN+.025,W0,W1,y-.04,y,shade([.52,.437,.395],.92+.14*rnd(i+3)),'')
  b.box(a-.01,a,W0,W1,y,y+RISE-.04,shade(dark,.8),'b')}
 b.box(S0+5*RUN-.01,S0+5*RUN,W0,W1,0,RISE*.99-.04,shade(dark,.8),'b')
 const slope=(w0,w1,low,high,c)=>{const p=(s,w,y)=>at(s,w,y),a=S0,z=S0+5*RUN+.06,drop=(z-a)*RISE/RUN,q=(s,t)=>(s===a?0:-drop)+t
  b.quad([p(a,w0,q(a,high)),p(z,w0,q(z,high)),p(z,w1,q(z,high)),p(a,w1,q(a,high))],[0,1,0],shade(c,1.06))
  b.quad([p(a,w0,q(a,low)),p(z,w0,q(z,low)),p(z,w1,q(z,low)),p(a,w1,q(a,low))],[0,-1,0],shade(c,.8))
  b.quad([p(a,w1,q(a,low)),p(z,w1,q(z,low)),p(z,w1,q(z,high)),p(a,w1,q(a,high))],[S[1],0,-S[0]],c)
  b.quad([p(a,w0,q(a,low)),p(z,w0,q(z,low)),p(z,w0,q(z,high)),p(a,w0,q(a,high))],[-S[1],0,S[0]],c)
  b.quad([p(z,w0,q(z,low)),p(z,w1,q(z,low)),p(z,w1,q(z,high)),p(z,w0,q(z,high))],[S[0],0,S[1]],c)}
 for(const w of [W0+.02,W1-.06]){
  slope(w-.03,w+.07,1.72,1.76,shade(rail,1.12))
  slope(w,w+.04,DECK-RISE-.20,DECK-RISE+.02,shade(rail,.7))
  for(let i=0;i<=5;i++){const c=S0+i*RUN+.05,y=1.72-(c-S0)*RISE/RUN;b.box(c-.03,c+.03,w-.005,w+.045,Math.max(0,DECK-(i+1)*RISE-.1),y,shade(rail,.85+.25*rnd(i+w)),'bt')}
 }
}
// 元の写真の箱を畳む。3棟と床の升に入る三角形だけを、数を確かめてから消す。
const cells=[[0,13],[6,13],[4,14],[2,14]]
function fold(ring){
 const g=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')?.geometry,p=g?.attributes.position,u=g?.attributes.uv,I=g?.index?.array
 if(!I||!u)return -1
 const hit=[]
 for(let t=0;t<I.length;t+=3){
  const a=I[t],x=p.getX(a),z=p.getZ(a);if(x<-13.1||x>-2.4||z<-203.7||z>-185.6)continue
  let cu=0,cv=0;for(let k=0;k<3;k++){cu+=u.getX(I[t+k])*6;cv+=u.getY(I[t+k])*6}
  if(cells.some(c=>c[0]===Math.floor(cu)&&c[1]===Math.floor(cv)))hit.push(t)
 }
 if(hit.length!==126)return hit.length
 for(const t of hit)I[t+1]=I[t+2]=I[t]
 g.index.needsUpdate=true
 return hit.length
}
export function thaiStalls(scene,light,ring){
 const cut=fold(ring)
 if(cut!==126){console.warn('タイ館の売店: 元の形の数が違うため作り替えない',cut);return}
 const b=maker();huts.forEach((h,i)=>hut(b,h,i));deck(b)
 const m=b.mesh('タイ館の北の売店と木の床',light.material(9,null,[1,1,1],true));m.userData.cut=cut;scene.add(m)
}
