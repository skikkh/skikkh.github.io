// L02 の壁・屋根裏・床・扉。白い折れ面の壁と上の波板採光帯、村の中庭側の蛇籠、黒枠のガラス。
// KOMPAS（archdaily.com/1034387、tecture.jp/projects/6976）の竣工写真と2025年9月15日の実写の形に合わせる。
import {along,site} from './wind-forms.js'
import {lobes,polar,angle,dist,ring,ringOut,ringIn,pond,roofAt,wallTop,wallState,gaps,gapAt,skirtEnds,skirtBottom,fronts,reach,thick,post,head,street,streetPoint,streetAt,inset,wallR} from './hall-l02-plan.js'
const R=Math.PI/180
// 隣のL03の軽い棟、152の裏方、D棟の奥にある裏方の低い棟の縁。中心と縁の半径。
const others=[[15.0,58.50,3.62],[16.48,67.38,3.55],[2.0,44.3,4.40],[8.10,74.0,5.5],[.4,65.6,4.3],[-.783,76.3,4.6],[27.1,40.4,4.25]]
const rim=(l)=>l.eave||[...l.c,l.over]
const tone={B1:0x17181b,B2:0xe4e4e7}
// 24番の建物で、屋根の縁から地面まで下りた面の番号。D、A、B、Cとステージの順。
// L03の各棟（TE1は2546〜、TE2は2856〜、24-8は1147〜）、152の裏方（522〜524、718〜739）、
// D棟の奥の裏方（3145〜3147、3278〜3279、3324〜3345）は立入区域外の外壁なので残す。
export const outline=[[2938,2963],[3116,3137],[3140,3142],[3148,3148],[3251,3251],[3253,3276],[3280,3280],
 [1761,1763],[1767,1797],[1848,1869],[1930,1944],[1949,1952],[1955,1957],[1960,1971],
 [2292,2331],[2486,2486],[2493,2497],[2501,2532],[2538,2539],[2541,2543],[527,556],[558,561],[642,665],[667,667],[669,670]]
// 低い裏方の屋根から高い棟へ立ち上がる段の面。新しい壁と同じ場所にあるので畳み、上端を見切りでつなぐ。
export const steps=[[3102,3115,'D3'],[3149,3150,'D3'],[3230,3237,'D1'],[3277,3277,'D1'],[3281,3282,'D1'],[2475,2485,'B1'],[636,641,'C']]
const listed=new Set([...outline,...steps].flatMap(([lo,hi])=>Array.from({length:hi-lo+1},(_,i)=>lo+i)))
// 会場の素材は屋根の縁をそのまま地面へ下ろした面を壁の代わりにしている。その面だけを畳み、
// 縁の線を鼻隠しに使う。インデックスの個数と他の棟の面は変えない。
export function openShell(meshes){
 const parent=meshes.find(m=>m.geometry?.index?.count===10536),plain=meshes.find(m=>!m.userData?.label&&m.geometry?.index?.count===4224)
 const edges=[],roofs=[],caps=[]
 let removed=0,shifted=0
 const step=k=>steps.find(([lo,hi])=>k>=lo&&k<=hi)?.[2]
 for(const mesh of [parent,plain])if(mesh){
  const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array
  for(let k=0;k<I.length;k+=3){
   const v=[0,1,2].map(j=>{const i=I[k+j];return [...along(p.getX(i),p.getZ(i)),p.getY(i)]})
   const u=v[1].map((x,i)=>x-v[0][i]),w=v[2].map((x,i)=>x-v[0][i])
   const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],size=Math.hypot(...n)
   if(size<1e-7)continue
   const a=(v[0][0]+v[1][0]+v[2][0])/3,b=(v[0][1]+v[1][1]+v[2][1])/3
   if(a< -8||a>33||b<36||b>88)continue
   const up=Math.abs(n[2])/size,low=Math.min(v[0][2],v[1][2],v[2][2])
   if(up<.08&&(low<.5||mesh===parent&&step(k/3))){
    if(mesh!==parent||!listed.has(k/3))continue
    const key=step(k/3),top=v.filter(q=>q[2]>1.5)
    if(key){const o=[...v].sort((p,q)=>q[2]-p[2]);if(o[1][2]-o[2][2]>.5*(o[0][2]-o[2][2]))caps.push([key,o[0],o[1]])}
    else if(top.length===2)edges.push(top)
    I[k+1]=I[k+2]=I[k];removed++
   }else if(up>.3&&low>2.2)roofs.push(v)
  }
  mesh.geometry.index.needsUpdate=true
 }
 // 裏方とB2の低い屋根の端が、D1・D3・B1・Cの室内へ数cm〜30cm入る。壁の厚みの中まで外へ寄せる。
 if(parent){
  const p=parent.geometry.attributes.position,I=parent.geometry.index.array
  for(const [lo,hi,keys] of [[3283,3300,['D1','D3']],[2332,2474,['B1']],[676,682,['C']]])for(let k=lo*3;k<hi*3+3;k++){
   const i=I[k],y=p.getY(i),q=along(p.getX(i),p.getZ(i))
   for(const key of keys){const l=lobes[key],d=dist(q,l.c)
    if(d>=l.r-.12||y>wallTop(l,...q)-.2||y<2)continue
    const [x,,z]=site(...polar(l.c,l.r-.1,angle(l.c,q)),y);p.setXYZ(i,x,y,z);shifted++}
  }
  if(shifted)p.needsUpdate=true
 }
 if(parent)openStreet(parent)
 const cells=new Map()
 for(const v of roofs){
  const x=v.map(q=>q[0]),y=v.map(q=>q[1])
  for(let i=Math.floor(Math.min(...x)/2);i<=Math.floor(Math.max(...x)/2);i++)for(let j=Math.floor(Math.min(...y)/2);j<=Math.floor(Math.max(...y)/2);j++){
   const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(v)}
 }
 // 当てはめた屋根面に近い実際の屋根の高さ。重なる所は低い方。縁の外では当てはめた面を使う。
 function real(l,a,b){
  const fit=roofAt(l,a,b);let best=null
  for(const [p,q,r] of cells.get(Math.floor(a/2)+','+Math.floor(b/2))||[]){
   const d=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]);if(Math.abs(d)<1e-9)continue
   const s=((a-p[0])*(r[1]-p[1])-(r[0]-p[0])*(b-p[1]))/d,t=((q[0]-p[0])*(b-p[1])-(a-p[0])*(q[1]-p[1]))/d
   if(s< -1e-4||t< -1e-4||s+t>1.0001)continue
   const h=p[2]+s*(q[2]-p[2])+t*(r[2]-p[2])
   if(Math.abs(h-fit)<1.25&&(best===null||h<best))best=h
  }
  return best
 }
 // 屋根のない点は、0.4m以内にある屋根の低い方へそろえる。
 const height=(l,a,b)=>{
  let h=real(l,a,b);if(h!==null)return h
  for(let i=0;i<8;i++){const v=real(l,a+.4*Math.cos(i*Math.PI/4),b+.4*Math.sin(i*Math.PI/4));if(v!==null)h=h===null?v:Math.min(h,v)}
  return Math.min(h??99,roofAt(l,a,b))
 }
 // 天井の一点。周囲0.45mにある段差の下端も含め、屋根の面が天井を突き抜けない高さにする。
 const lid=(l,a,b)=>{
  let h=height(l,a,b);const base=roofAt(l,a,b),own=h
  for(let i=0;i<8;i++){const x=a+.45*Math.cos(i*Math.PI/4),y=b+.45*Math.sin(i*Math.PI/4),v=real(l,x,y);if(v===null)continue;const w=v-roofAt(l,x,y)+base;if(own-w>.3)h=Math.min(h,w)}
  return h
 }
 return {edges,roofs,caps,height,real,lid,removed,shifted}
}
// ステージの前には、既存の処理が足した一続きの蛇籠とガラス扉がある。扉の中央2枚と不透明なガラス面、
// 池側で室内へ食い込む面だけを畳む。枠、垂れ壁、蛇籠、屋根の縁は残す。
const court='風の広場から中庭へ・歩道の二つの蛇籠とガラス扉'
function openStreet(parent){
 const mesh=parent.getObjectByName?.(court);if(!mesh?.geometry.index)return
 const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array,c=lobes.F.c
 for(let k=0;k<I.length;k+=3){
  if(I[k]===I[k+1]&&I[k]===I[k+2])continue
  const v=[0,1,2].map(j=>[...along(p.getX(I[k+j]),p.getZ(I[k+j])),p.getY(I[k+j])])
  if(v.some(q=>dist(q,c)>6.7))continue
  const s=v.map(q=>streetAt(q[0],q[1])),high=Math.max(...v.map(q=>q[2])),low=Math.min(...v.map(q=>q[2]))
  const door=high<2.27&&s.every(([f,d])=>f>-.05&&f<1.05&&Math.abs(d+.1)<.16)
  const middle=door&&s.every(([f])=>f>.2&&f<.8)&&s.some(([f])=>f>.3&&f<.7)
  const pane=door&&high-low>2&&s.every(([,d])=>Math.abs(d+.139)<.004)
  const recess=v.some(q=>q[0]>1.76&&q[0]<5.3&&q[1]>55.7&&q[1]<57.2)
  if(middle||pane||recess)I[k+1]=I[k+2]=I[k]
 }
 mesh.geometry.index.needsUpdate=true
}
export function rooms({inner,outer,panes},shell){
 const {height,real,lid,edges,roofs,caps}=shell
 const under=(l,a,b)=>height(l,a,b)-.15
 const crown=(l,a,b)=>Math.min(wallTop(l,a,b),under(l,a,b)-.12)
 // 屋根の縁と軒裏。
 for(const [p,q] of edges){
  const up=p=>[p[0],p[1],p[2]+.012],down=p=>[p[0],p[1],p[2]-.17]
  outer.face([down(p),down(q),up(q),up(p)],0x595c61,0)
 }
 // 段の上端から新しい外壁までの見切り。
 for(const [key,p,q] of caps){
  const l=lobes[key],m=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  if(Object.keys(lobes).some(k=>k!==key&&dist(m,lobes[k].c)<lobes[k].r-.2))continue
  const o=[p,q].map(s=>polar(l.c,Math.max(l.r+.05,dist(s,l.c)),angle(l.c,s)))
  outer.face([p,q,[...o[1],q[2]-.01],[...o[0],p[2]-.01]],0x74777c,0)
  outer.face([[...o[0],p[2]-.2],[...o[1],q[2]-.2],[...o[1],q[2]-.01],[...o[0],p[2]-.01]],0x595c61,0)
 }
 for(const v of roofs){
  const a=(v[0][0]+v[1][0]+v[2][0])/3,b=(v[0][1]+v[1][1]+v[2][1])/3
  let near=9,other=9
  for(const key in lobes){const [x,y,r]=rim(lobes[key]);near=Math.min(near,Math.hypot(a-x,b-y)/r)}
  for(const [x,y,r] of others)other=Math.min(other,Math.hypot(a-x,b-y)/r)
  // 室内へかかる面は、各室の天井があるので写さない。
  if(near<1.12&&near<other&&!v.some(q=>Object.values(lobes).some(l=>dist(q,l.c)<l.r-.1)))inner.face(v.map(q=>[q[0],q[1],q[2]-.09]),0x8f9296,5)
 }
 const inside=(p,skip)=>{for(const m in lobes){const l=lobes[m];if(m!==skip&&dist(p,l.c)<l.r-.06&&(!l.cut||ring(...p)>ringOut))return m}}
 for(const key in lobes){
  const l=lobes[key],c=l.c,dark=key==='B1',paint=tone[key]||0xf0f0ee
  const at=(r,d)=>polar(c,r,d)
  // 床。各棟の内側だけを張り、扉や開口の下で隣の床と突き合わせる。
  const floorKind=key[0]==='D'?[0x0c6fae,7]:key==='B1'?[0x9599a1,9]:key==='F'?[0xffffff,6]:[0xa9a9a7,1]
  const n=72,edge=Array.from({length:n+1},(_,i)=>{const d=i*360/n;return [d,...reach(key,d,l.r-.02)]})
  for(let i=0;i<n;i++){
   const [d,r]=edge[i],[e,s]=edge[i+1]
   for(const [lo,hi] of [[0,.5],[.5,1]]){
    const v=[[...at(r*lo,d),.024],[...at(r*hi,d),.024],[...at(s*hi,e),.024],[...at(s*lo,e),.024]]
    inner.face(lo?v:[v[0],v[1],v[2]],...floorKind)
   }
  }
  // 天井。棟の高い屋根は白い膜、低い屋根は鉄骨とデッキ。
  const kind=l.low?[0x5c5e63,5]:dark?[0x3c3833,4]:[0xf5f5f3,4]
  const rays=Array.from({length:n+1},(_,i)=>{const d=i*360/n;return [d,...reach(key,d,l.r-.12,false)]})
  for(let i=0;i<n;i++){
   const [d,r,w]=rays[i],[e,s]=rays[i+1]
   const q=(t,g)=>{const p=at(t,g);return [...p,lid(l,...p)-.15]}
   for(let j=0;j<6;j++){
    const lo=j/6,hi=(j+1)/6,v=[q(r*lo,d),q(r*hi,d),q(s*hi,e),q(s*lo,e)]
    inner.face(j?v:v.slice(0,3),...kind)
   }
   if((w==='D3'||w==='D1')&&key==='D1'&&rays[i+1][2]===w){
    const o=lobes.D3,g=q(r,d),h=q(s,e)
    inner.face([g,h,[h[0],h[1],under(o,h[0],h[1])],[g[0],g[1],under(o,g[0],g[1])]],0xe9eaea,3)
    // 屋外から見える側。
    const [x,y]=[(o.c[0]-c[0]),(o.c[1]-c[1])].map(v=>-v/dist(o.c,c)*.05),m=[g[0]+x,g[1]+y],k=[h[0]+x,h[1]+y]
    outer.wall(m,k,g[2],under(o,g[0],g[1]),0xffffff,3,h[2],under(o,h[0],h[1]))
   }
  }
  // 壁。折れ面は約1m幅、壁の厚さ30cm。上は内外二重の波板。
  const step=360/Math.round(2*Math.PI*l.r/1.02),marks=new Set()
  for(let d=0;d<359.99;d+=step)marks.add(+d.toFixed(3))
  let last=wallState(key,0)
  const turns=[]
  for(let i=1;i<=3600;i++){const d=i*.1,s=wallState(key,d%360);if(s!==last){turns.push([d-.05,last,s]);last=s}}
  for(const [d] of turns)for(const m of [...marks])if(Math.abs(m-d)<1.7)marks.delete(m)
  for(const [d] of turns)marks.add(+(d%360).toFixed(3))
  if(key==='F')marks.add(86.6)
  const list=[...marks].sort((a,b)=>a-b);list.push(list[0]+360)
  for(let i=0;i<list.length-1;i++){
   const d=list[i],e=list[i+1],mid=((d+e)/2)%360,state=wallState(key,mid);if(!state||state==='plaza')continue
   const w=wallR(key,mid),near=w<l.r,kept=near&&mid>86.6,back=near?.08:key==='F'&&mid>142&&mid<150?.17:.03
   const ia=at(w-thick,d),ib=at(w-thick,e),oa=at(w-back,d),ob=at(w-back,e),u=l.r*d*R
   const from=state==='wall'?0:state==='skirt'?null:gapAt(key,mid)[3]
   const other=inside(at(l.r+.12,mid),key)
   const ta=crown(l,...ia),tb=crown(l,...ib),ya=under(l,...ia),yb=under(l,...ib)
   const face=ring(...at(l.r,mid))<17.6?[0x92949a,1]:[0x3f4145,2]
   if(state==='skirt'){
    // 環状通路の上へ張り出す蛇籠。下端は歩く高さより上がり、両端だけ地面に近づく。
    const wa=skirtBottom(key,((d+.02)%360+360)%360),wb=skirtBottom(key,((e-.02)%360+360)%360),m=(d+e)/2,wm=skirtBottom(key,mid)
    const pair=[[d,wa,m,wm],[m,wm,e,wb]]
    for(const [s,hs,t,ht] of pair){
     const o0=at(l.r-.03,s),o1=at(l.r-.03,t),i0=at(l.r-.25,s),i1=at(l.r-.25,t)
     const y0=under(l,...o0),y1=under(l,...o1),v=l.r*s*R,w=l.r*t*R
     outer.face([[...o0,hs],[...o1,ht],[...o1,y1],[...o0,y0]],0x92949a,1,[[v,hs],[w,ht],[w,y1],[v,y0]])
     outer.face([[...i0,hs],[...i1,ht],[...i1,y1],[...i0,y0]],0x85878d,1,[[v,hs],[w,ht],[w,y1],[v,y0]])
     outer.face([[...o0,hs],[...o1,ht],[...i1,ht],[...i0,hs]],0x4a4c51,0)
    }
    continue
   }
   // 低い棟の中庭側は、外の石積みが屋根の下まで続く。
   const solid=l.low&&face[1]===1
   const band=dark?[0x141417,15]:[0xffffff,3]
   {
    inner.wall(ia,ib,from,ta,paint,0,from,tb,u)
    if(other){
     // 隣室に面する側。隣室の天井より上は屋外なので外板に替える。
     const o=lobes[other],xa=Math.min(ta,under(o,...oa)+.1),xb=Math.min(tb,under(o,...ob)+.1)
     inner.wall(oa,ob,from,xa,tone[other]||0xf0f0ee,0,from,xb,u)
     if(ta-xa>.02||tb-xb>.02)outer.wall(oa,ob,xa,ta,0x3f4145,2,xb,tb,u)
    }else if(!kept)outer.wall(oa,ob,from,solid?ya:ta,...face,from,solid?yb:tb,u)
    // 既存の蛇籠（高さ約4m）より上だけを足す。
    else if(Math.max(ta,tb)>4)outer.wall(oa,ob,3.98,Math.max(ta,3.99),...face,3.98,Math.max(tb,3.99),u)
   }
   // 天端の小口と採光帯。
   inner.face([[...ia,ta],[...ib,tb],[...ob,tb],[...oa,ta]],dark?0x222225:0xd9d9d7,0)
   const ga=at(w-.2,d),gb=at(w-.2,e),ha=at(w-.13,d),hb=at(w-.13,e)
   inner.wall(ga,gb,ta,ya,...band,tb,yb,u)
   if(other&&under(lobes[other],...ha)>ta+.1)inner.wall(ha,hb,ta,ya,0xffffff,3,tb,yb,u)
   else if(!solid)outer.wall(ha,hb,ta,ya,0xffffff,3,tb,yb,u)
   if(from>0)inner.face([[...ia,from],[...ib,from],[...ob,from],[...oa,from]],0xdededb,0)
   // 白い縦桟と見切り。低い棟では濃い鉄骨。
   const rib=l.low?0x55585d:dark?0x101012:0xf4f4f2
   if(ya-ta>.3)inner.rod([...at(w-.24,d),ta],[...at(w-.24,d),ya+.03],.022,rib,8,4)
  }
  // 開口の小口。
  for(const [d,s,t] of turns){
   if(s!=='wall'&&t!=='wall')continue
   const g=s==='wall'?t:s;if(!g||g==='plaza')continue
   const top=g==='skirt'?crown(l,...at(l.r-thick,d)):(gapAt(key,(d+(s==='wall'?.2:-.2)+360)%360)?.[3]??head)
   inner.wall(at(l.r-thick,d),at(l.r-.03,d),0,top,g==='skirt'?0x3d3f43:0xe6e6e3,0)
  }
  ceilingGear(inner,l,key,{under,crown,at,real})
 }
 // ステージの壁が池側の扉の手前で外へ出る折れ。
 {const l=lobes.F,at=(r,d)=>polar(l.c,r,d),d=inset[0],p=at(4.76,d),q=at(l.r-.16,d),m=at(4.98,d+.25),n=at(l.r-.03,d+.25),o=at(l.r-.13,d+.25),h=crown(l,...n)
  inner.wall(p,q,0,under(l,...p),0xe6e6e3,0,0,under(l,...q));outer.wall(m,n,0,h,0x92949a,1);outer.wall(m,o,h,under(l,...m),0x92949a,1,h,under(l,...o))}
 // D1とD3の外側の継ぎ目。
 outer.box([24.31,43.47],-45,.3,.34,0,5.7,0x3f4145,0)
 // 接合部の柱と、C棟の壁から152の裏方の外壁へ渡す外板。
 {const p=polar(lobes.C.c,lobes.C.r-.05,262),q=[5.75,41.97];outer.wall(p,q,0,height(lobes.C,...p)-.05,0x3f4145,2,0,height(lobes.C,...q)-.05)}
 inner.box(post,-60,.34,.34,0,3.6,0xf0f0ee,0)
 service(inner)
 for(const key in fronts)front(inner,panes,key,height)
 stageDoors({inner,outer,panes,height})
 deck(inner)
}
function ceilingGear(inner,l,key,{under,crown,at,real}){
 const c=l.c,color=l.low?0x4c4f54:key==='B1'?0x1c1c1e:0xf6f6f4
 const lamp=(p,h,d)=>{
  const t=at(1.1,d),n=[t[0]-c[0],t[1]-c[1]],q=[p[0]-n[0]*.09,p[1]-n[1]*.09]
  inner.rod([...p,h],[...q,h-.2],.048,key==='B1'||l.low?0x242529:0xf0f0ee,8,8,.055)
  inner.rod([q[0]-n[0]*.004,q[1]-n[1]*.004,h-.203],[q[0]-n[0]*.007,q[1]-n[1]*.007,h-.215],.046,0xffedcf,2,8)
 }
 const valid=(r,d)=>reach(key,d,l.r,false)[0]>r+.02
 // 途中で屋根の面を横切る棒は置かない。
 const pipe=(p,q,...rest)=>{for(const t of [.2,.4,.6,.8]){const m=[0,1,2].map(i=>p[i]+(q[i]-p[i])*t),h=real(l,m[0],m[1]);if(h===null||m[2]>h-.04)return}inner.rod(p,q,...rest)}
 if(!l.low){
  // 棟木、登り梁、外周の丸鋼管と張り線。
  const [,,,deg,off]=l.roof,nx=-Math.sin(deg*R)*off,ny=Math.cos(deg*R)*off
  const half=l.r-.4,x=Math.cos(deg*R),y=Math.sin(deg*R)
  const ridge=s=>{const p=[c[0]+nx+x*s,c[1]+ny+y*s];return [...p,under(l,...p)-.14]}
  const ok=p=>valid(dist(p,c),angle(c,p))&&real(l,p[0],p[1])!==null&&Math.abs(real(l,p[0],p[1])-roofAt(l,p[0],p[1]))<.45
  for(let i=0;i<8;i++){const s=-half+i*half/4,e=s+half/4,p=ridge(s),q=ridge(e);if(ok(p)&&ok(q))pipe(p,q,.045,color,8,6)}
  const rr=l.r-.62
  for(let d=0;d<360;d+=12){
   if(!valid(rr,d)||!valid(rr,d+12))continue
   const p=at(rr,d),q=at(rr,d+12),h=crown(l,...p)+.1,k=crown(l,...q)+.1
   pipe([...p,h],[...q,k],.036,color,8,6)
   if(d%36===0){
    const w=at(l.r-.3,d);inner.rod([...p,h],[...w,h+.05],.02,color,8,4)
    inner.rod([...p,h],[...p,under(l,...p)],.02,color,8,4)
    if(key!=='B1')lamp(p,h-.02,d)
   }
   if(d%36===12){const s=(p[0]-c[0]-nx)*x+(p[1]-c[1]-ny)*y,m=ridge(Math.max(-half,Math.min(half,s)));if(ok(m))pipe([...p,under(l,...p)-.07],m,.026,color,8,4)}
  }
 }else{
  // 低い棟の鉄骨梁と吊りレール。
  const deg=l.roof[3]
  for(const t of [-2,-.7,.7,2]){
   const p=[c[0]-Math.sin(deg*R)*t,c[1]+Math.cos(deg*R)*t]
   for(let i=-4;i<4;i++){
    const s=[p[0]+Math.cos(deg*R)*i*.85,p[1]+Math.sin(deg*R)*i*.85],e=[p[0]+Math.cos(deg*R)*(i+1)*.85,p[1]+Math.sin(deg*R)*(i+1)*.85]
    if(!valid(dist(s,c),angle(c,s))||!valid(dist(e,c),angle(c,e)))continue
    const ys=under(l,...s),ye=under(l,...e)
    for(const v of [-.05,.05]){const f=q=>[q[0]-Math.sin(deg*R)*v,q[1]+Math.cos(deg*R)*v];const a=f(s),b=f(e);inner.face([[...a,ys-.17],[...b,ye-.17],[...b,ye],[...a,ys]],color,0)}
    const w=.05,f=(q,v)=>[q[0]-Math.sin(deg*R)*v,q[1]+Math.cos(deg*R)*v]
    inner.face([[...f(s,-w),ys-.17],[...f(e,-w),ye-.17],[...f(e,w),ye-.17],[...f(s,w),ys-.17]],color,0)
    if(i%2===0&&(ring(...s)>ringOut+.2)&&Math.abs(t)<1)lamp(s,Math.min(ys-.2,3.25),angle(c,s))
   }
  }
 }
}
// 搬入用の黒い両開き戸。奥の屋外は見せない。
function service(inner){
 const l=lobes.D3
 for(const [lo,hi] of [[4,10.45],[10.55,17]]){
  inner.arc(l.c,l.r-.16,lo,hi,0,2.12,0x25262a,8,7)
  const p=polar(l.c,l.r-.22,lo<7?9.6:11.4);inner.rod([...p,.92],[...p,1.18],.014,0xb9bbc0,8,6)
 }
}
const black=0x1d1e21
function leaf(inner,panes,p,q,h0,h1,rail=true){
 // 黒枠一枚。枠は細い箱、間に透明板。
 const d=Math.atan2(q[1]-p[1],q[0]-p[0])/R,w=dist(p,q),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],x=Math.cos(d*R),y=Math.sin(d*R)
 const at=s=>[m[0]+x*s,m[1]+y*s]
 for(const s of [-w/2+.03,w/2-.03])inner.box(at(s),d,.06,.09,h0,h1,black,8)
 inner.box(m,d,w-.12,.08,h1-.06,h1,black,8)
 if(rail)inner.box(m,d,w-.12,.08,h0,h0+.08,black,8)
 panes.wall(at(-w/2+.06),at(w/2-.06),h0+(rail?.08:0),h1-.06,0xdfe8ea)
}
function handle(inner,p,deg){
 for(const s of [-1,1]){const q=[p[0]+Math.cos(deg*R)*.09*s,p[1]+Math.sin(deg*R)*.09*s];inner.rod([...q,.72],[...q,1.62],.016,0x3a3b3f,8,6)}
}
function front(inner,panes,key,height){
 const f=fronts[key],l=lobes[key],at=(r,d)=>polar(pond,r,d),H=2.46
 // 扉の両脇を約1.1mごとに割る。
 const split=(lo,hi)=>{const n=Math.max(1,Math.round((hi-lo)*R*ringOut/1.12));for(let i=0;i<n;i++)leaf(inner,panes,at(ringOut,lo+(hi-lo)*i/n),at(ringOut,lo+(hi-lo)*(i+1)/n),.03,H)}
 if(f.door-f.half-f.from>.6)split(f.from,f.door-f.half)
 if(f.to-f.door-f.half>.6)split(f.door+f.half,f.to)
 // 開け放した二枚の引戸を、固定窓の内側へ重ねる。
 for(const s of [-1,1]){
  const a=f.door+s*f.half,b=a+s*(f.half-.35)
  if(s<0?b>f.from+.2:b<f.to-.2){leaf(inner,panes,at(ringOut+.11,a-s*.35),at(ringOut+.11,b),.03,H-.04);handle(inner,at(ringOut+.11,a+s*.1),a)}
 }
 inner.arc(pond,ringOut,f.door-f.half,f.door+f.half,H-.02,H+.12,black,8,2)
 // ガラスの上は、通路側が濃い板、室内側が白い垂れ壁。
 const n=Math.ceil((f.to-f.from)/3)
 for(let i=0;i<n;i++){
  const d=f.from+(f.to-f.from)*i/n,e=f.from+(f.to-f.from)*(i+1)/n
  for(const [r,color,kind] of [[ringOut-.05,0x393b3f,0],[ringOut+.05,key==='B1'?0x17181b:0xededea,0]]){
   const p=at(r,d),q=at(r,e);inner.wall(p,q,H,height(l,...p)-.13,color,kind,H,height(l,...q)-.13)
  }
  const a=at(ringOut-.05,d),b=at(ringOut-.05,e),c=at(ringOut+.05,e),g=at(ringOut+.05,d)
  inner.face([[...a,H],[...b,H],[...c,H],[...g,H]],black,8)
 }
}
function stageDoors({inner,outer,panes,height}){
 // FLEステージ。池側は中央の両開きと左右の固定窓、通路側は引戸。
 const c=lobes.F.c,r=lobes.F.r-.15,at=d=>polar(c,r,d)
 for(const [lo,hi] of [[35.6,41.4],[41.4,47.2],[67.8,73.6],[73.6,79.4]])leaf(inner,panes,at(lo),at(hi),.03,2.7)
 for(const [lo,hi] of [[47.2,57.5],[57.5,67.8]])leaf(inner,panes,at(lo),at(hi),2.12,2.7,false)
 // 外へ開いた扉板。
 for(const [d,s] of [[47.4,-1],[67.6,1]]){const p=at(d),q=polar(p,.96,d+s*17);leaf(inner,panes,p,q,.05,2.1);handle(inner,polar(p,.84,d+s*17),d+90)}
 for(const [lo,hi] of [[334.2,340.6],[360.4,366.8]])leaf(inner,panes,at(lo),at(hi),.03,2.58)
 for(const [lo,hi] of [[334.8,341.2],[359.8,366.2]])leaf(inner,panes,polar(c,r-.1,lo),polar(c,r-.1,hi),.03,2.54)
 inner.arc(c,r,340.6,360.4,2.5,2.6,black,8,5)
 // 広場側。既存の枠に透明なガラスを入れ、中央の2枚を両脇の固定窓の内側へ引く。
 const v=streetPoint
 for(const [lo,hi] of [[.02,.24],[.76,.98]])panes.wall(v(lo,-.139),v(hi,-.139),.06,street.top,0xdfe8ea)
 for(const [lo,hi] of [[.03,.265],[.735,.97]])leaf(inner,panes,v(lo,-.235),v(hi,-.235),.03,2.2)
 // 扉の掲示は、既存の扉にあった無地の三枚を扉と一緒に移す。
 inner.wall(v(.045,-.185),v(.215,-.185),.917,1.261,0xd8d5d3,0);inner.wall(v(.115,-.184),v(.212,-.184),1.344,1.471,0x5095ba,0)
 inner.wall(v(.836,-.185),v(.955,-.185),1.069,1.281,0xdbd6cf,0)
 // 垂れ壁の室内側。
 const l=lobes.F,rows=[-.02,.25,.5,.75,1.045]
 for(let i=0;i<4;i++){
  const [f,g]=[rows[i],rows[i+1]],p=v(f,-.23),q=v(g,-.23),m=v(Math.max(0,f),-.03),n=v(Math.min(1,g),-.03)
  inner.wall(p,q,2.2,height(l,...p)-.13,0xf0f0ee,0,2.2,height(l,...q)-.13)
  inner.face([[...p,2.2],[...q,2.2],[...v(g,-.06),2.2],[...v(f,-.06),2.2]],0xdededb,0)
  // 既存の垂れ壁の上端から屋根までのすき間。
  outer.wall(m,n,4,height(l,...m)-.01,0x383844,0,4,height(l,...n)-.01)
 }
 // A3の扉。
 const g=lobes.A3,q=d=>polar(g.c,g.r-.15,d)
 for(const [lo,hi] of [[220.1,226.8],[247.2,253.9]])leaf(inner,panes,q(lo),q(hi),.03,2.58)
 for(const [lo,hi] of [[220.8,227.6],[246.4,253.2]])leaf(inner,panes,polar(g.c,g.r-.27,lo),polar(g.c,g.r-.27,hi),.03,2.54)
 inner.arc(g.c,g.r-.15,226.8,247.2,2.5,2.6,black,8,5)
}
// 中庭を巡る木目のデッキと、扉前・軒下の舗装。L03の棟の下には敷かない。
function deck(inner){
 for(let d=-128;d<96;d+=4)for(const [r0,r1] of [[ringIn,13.4],[13.4,ringOut+.03],[ringOut+.03,16.3]]){
  const m=polar(pond,(r0+r1)/2,d+2)
  if(others.some(([x,y,r])=>dist(m,[x,y])<r+.35))continue
  if(r0>14&&(d<44||d>80))continue
  if(dist(m,lobes.F.c)<4.6)continue
  inner.annulus(pond,r0,r1,d,d+4,.016,0xffffff,6,4)
 }
}
export {skirtEnds,gaps}
