// 風の広場の食事場所。骨組み屋根3棟、黒い骨の棚屋根1棟、四連と単独の白い傘、木の卓と花びら形の腰掛け。
// 位置、向き、大きさは大阪市の2025年の空中写真（1画素約0.4m）から。誤差は0.5m前後。
// 形と高さは協会の360度実写 316-2・3、317-3・4、318-2・3、321-3、322-2・3、302-3、307-4、297-0・1 から。
// 屋根の下の卓の列は写真の並びからの推定。販売車、送風機、仮の柵、片付け用の青い重しは含めない。
import {workbench} from './facility-kit.js'
import {benchField} from './ext-common-p-bench.js'
import {tableParts} from './ext-common-p-table.js'
import {edgeParasols,edgeReach,sideParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
const turn=(x,z,a)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
// 骨組み屋根: 中心X, 中心Z, 向き（度）, 横の升, 縦の升, 柱（横, 縦）, 卓の列（横）, 列の半分の長さ
const S=2.9
const roofs=[
 [-645.5,-476,34.6,4,5,[2.9,5.8],[-4.5,-1.15,1.15,4.5],6],
 [-635,-464.4,34.6,4,5,[2.9,5.8],[-4.5,-1.15,1.15,4.5],6],
 [-645.2,-442.5,34.6,2,6,[1.45,7.25],[0,2.75],7.9]]
// 四連の傘: 中心X, 中心Z, 向き, 欠けている枚, 下の卓
const quads=[
 [-665.1,-515.8,36,,1],[-656.2,-517.4,36,,1],[-660.9,-509.3,36,,1],
 [-688.3,-491.2,35,,1],[-684.2,-484.6,35,,1],[-679.1,-479.7,35,,1],[-701,-501.1,1,,1],
 [-639.4,-453.1,34,,1],[-645.6,-395.4,35,1],[-639.7,-391.5,35],[-643.2,-386.5,35],
 [-661.5,-350.3,35],[-698.8,-332.6,35,,1],[-701.9,-326.8,35,,1],[-666.6,-265.9,17],[-624.4,-229.1,33],[-578.4,-200.4,5]]
// 単独の傘: 布の中心X, 中心Z, 中心から支柱への向き（度）。2.7m角の布を空中写真の白い四角に当てて測った。
// 支柱は布の辺の中央の外に立つ。側は、空中写真の黒い重しと 296-1、297-0・1、307-4、317-3、318-3、293-0 から決めた。
// どちらにも写らない傘は、植え床に重しが掛からない側に置いた（未確認の番号は受渡しP06の統合.md）。
const singles=[
 [-683.58,-475.73,254],[-679.1,-473.22,346],[-711.75,-500.3,98],[-708.55,-500.55,76],[-645.7,-452.9,49],
 [-633.23,-474.13,217],[-629.92,-471.9,215],[-627.13,-470.07,37],[-649.3,-466.8,323],[-636.75,-446.8,213],
 [-638.3,-444.4,213],[-644.48,-434.72,214],[-642.87,-437.15,214],[-641.25,-439.57,214],[-658.17,-390.05,35],
 [-655.45,-385.07,30],[-656.85,-378.8,347],[-657.7,-372.92,318],[-652.3,-369.35,58],[-662.03,-367.93,334],
 [-663.2,-364.92,0],[-663.13,-361.57,359],[-662.85,-358.15,355],[-653.15,-363.28,184],[-655.6,-357.7,216],
 [-693.83,-348.87,1],[-693.28,-345.22,7],[-694.25,-339.65,355],[-693.3,-333.15,130],[-700.95,-321.47,351],
 [-705.75,-319.32,78],[-653.1,-254.85,287],[-650.52,-253.5,226],[-597.43,-226.3,252],[-587.25,-217.53,242],
 [-585.42,-214.6,331],[-582.5,-217.35,233],[-580.15,-213.8,0],[-575.23,-212.58,218],[-583.65,-209.95,10]]
// 黒い骨の棚屋根。隅を原点に、横 u と縦 v の二つの長方形。
const shelf=turn(-648.8,-433.4,34.5),wings=[[0,0,3.75,3.9],[3.75,0,7.5,11.6]]
const posts=[[.2,.2],[.2,3.7],[3.85,.2],[7.3,.2],[3.85,3.9],[7.3,3.9],[3.85,7.7],[7.3,7.7],[3.85,11.4],[7.3,11.4]]
export const lone=singles.map(([x,z,a])=>[x+edgeReach*Math.cos(a*deg),z+edgeReach*Math.sin(a*deg),a+180])
// 丸善の店の東の黒い枠の日よけ（315-0・1）。中心, 向き, 横の半分, 縦の半分は空中写真から。柱は四隅と長い辺の中央。
const awning=[-635.87,-398.5,34.5,3.83,2.23],awningAt=turn(...awning),awningPosts=[-1,0,1].flatMap(u=>[-1,1].map(v=>[u*3.7,v*2.1]))
// 屋根の外の卓: 中心, 向き, 台数。空中写真で木の色が見えた所。
const outer=[
 [-648.9,-485.6,34,1],[-650.4,-483.1,124,1],[-646.6,-465.6,34,1],[-651.9,-470,34,1],
 [-635.4,-476.7,124,2],[-638.3,-471.9,124,1],[-640.2,-469.6,124,1],[-643.6,-464.9,124,1],[-645,-462.5,124,1],
 [-634.1,-446.5,34,1],[-636.6,-442.4,34,1],[-638.4,-437.4,124,1],[-639.5,-434.9,34,1],[-641,-433.1,34,1],[-642.3,-431.3,34,1],[-645.8,-433,34,1],[-650.4,-428.4,34,1],
 [-668.6,-517.4,124,1],[-662,-518.6,34,1],[-666.7,-510.6,34,1],[-657.8,-512.8,34,2],[-655.2,-510.9,124,1],[-656.8,-507.8,124,1],
 [-691,-487.1,34,1],[-683.4,-489.2,124,1],[-680,-484,124,1],[-687.8,-484.3,124,1],[-677.2,-476.9,34,1],
 [-692.3,-351.8,0,1],[-697.6,-326.4,40,1],[-698.8,-324.6,40,1]]
const small=[[-645.7,-401.2],[-644,-400.1],[-642.2,-398.5],[-648.8,-397.3],[-641,-397.1],[-638.9,-395.9],[-636.6,-394.5],[-634.4,-393],[-649.7,-393.4],[-647.6,-391.7],[-643,-393.5],[-642.1,-395.5],[-645.6,-390],[-647,-388.1]]
const rings=[[-658.3,-376.8],[-648.5,-371.7],[-652.6,-365.6]]
// 卓（中心, 向き, 長さ）と、通れない列
const tables=[],lines=[]
const row=(at,a,u,v,n)=>{const [x,z]=at(u,v),q=turn(x,z,a);const m=Math.max(1,Math.round(n*1.86/1.28)),spot=i=>(i-(m-1)/2)*1.28
 // 傘の黒い重しに当たる1台分は空ける（317-3で、支柱の所は卓の列が切れている）。
 const open=i=>{const [X,Z]=q(spot(i),0);return lone.every(([p,r])=>{const c=Math.cos(a*deg),s=Math.sin(a*deg),e=p-X,f=r-Z;return Math.abs(e*c+f*s)>1.2||Math.abs(f*c-e*s)>1.44})}
 for(let i=0,b=0;i<=m;i++){if(i<m&&open(i)){tables.push([...q(spot(i),0),a]);continue}if(i>b)lines.push([...q((spot(b)+spot(i-1))/2,0),a,i-b===m?n*1.86/2:(i-b)*.64]);b=i+1}}
for(const [x,z,a,,,,us,h]of roofs){const at=turn(x,z,a),n=Math.floor((h-.3)/1.86);for(const u of us)for(const s of [-1,1])row(at,a+90,u,s*(n*.93+.35),n)}
for(const [x,z,a,,t]of quads)if(t){const at=turn(x,z,a);for(const u of [-1.35,1.35])row(at,a+90,u,0,2)}
for(const [x,z,a,n]of outer)row(turn(x,z,a),a,0,0,n)
for(const [u,v,n]of [[4.75,2.4,2],[6.55,2.4,2],[4.75,8.4,3],[6.55,8.4,3],[1,1.95,1],[2.75,1.95,1]])row(shelf,124.5,u,v,n)
for(const [x,z]of small){tables.push([x,z,34,.62]);lines.push([x,z,34,.4])}
// 植え床のきわに沿って並ぶ、角材4本とU字の脚の木の長椅子。[X, Z, 長手の角度]
// 初めの11脚は、306番と307番の9枚に写る両脚の足元を、街灯（-713.61,-513.28）を物差しに一度に解いた。誤差は約0.2m。
// 最後の4脚は、312番の5枚を、黒い建物と白い建物の角、点字ブロックの線を物差しに解いた。誤差は約0.1m。
export const benches=[
 [-712.24,-512.55,-54.9],[-710.97,-514.5,-55.7],[-709.4,-516.22,-35.9],[-707.33,-517.29,-23.6],[-705.36,-517.65,-13.3],
 [-703.54,-509.42,150.4],[-701.27,-510.31,161.3],[-698.84,-511.25,145.5],[-695.28,-512.9,155.7],
 [-715.43,-497.38,165],[-718.47,-495.94,139.4],
 [-709.03,-486.16,-1.3],[-706.96,-486.13,1.5],[-704.83,-486.76,-13.3],[-702.45,-487.46,-21.2]]
const ringAt=(x,z,r,n=10)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i/n*2*Math.PI),z+r*Math.sin(i/n*2*Math.PI)])
const square=(at,h)=>[[-h,-h],[h,-h],[h,h],[-h,h],[-h,-h]].map(p=>at(...p))
export const diningBlocks=[
 ...roofs.flatMap(([x,z,a,,,[p,q]])=>{const at=turn(x,z,a);return [-p,p].flatMap(u=>[-q,0,q].map(v=>({points:square((e,f)=>at(u+e,v+f),.28),h:2.6})))}),
 ...quads.map(([x,z,a])=>({points:square(turn(x,z,a),.6),h:.4})),
 ...lone.map(([x,z,a])=>({points:square(turn(x,z,a),.56),h:.4})),
 ...awningPosts.map(([u,v])=>({points:square((e,f)=>awningAt(u+e,v+f),.27),h:.5})),
 ...posts.map(([u,v])=>({points:square((e,f)=>shelf(u+e,v+f),.24),h:.5})),
 ...lines.map(([x,z,a,h])=>{const at=turn(x,z,a);return {points:[[-h,-.38],[h,-.38],[h,.38],[-h,.38],[-h,-.38]].map(p=>at(...p)),h:.72}}),
 ...benches.map(([x,z,a])=>{const at=turn(x,z,a);return {points:[[-.89,-.2],[.89,-.2],[.89,.2],[-.89,.2],[-.89,-.2]].map(p=>at(...p)),h:.44}}),
 ...rings.map(([x,z])=>({points:ringAt(x,z,1.1),h:.44}))]
const cloth=0xeef0f1,black=0x1d1f21,white=0xe3e4e4,steel=0x8b9091
function canopies(scene,light,ground){
 const kit=workbench(scene,light,'風の広場の日よけ',-662,-430,130,ground)
 // 四角すいの膜。中ほどは少したるむ。縁に短い垂れ。裏も描く。
 function sheet(at,cu,cv,h,eave,peak,drop,sag=.10){
  const P=[],F=[],put=(u,y,v)=>{const [x,z]=at(cu+u,cv+v);P.push([x,y,z]);return P.length-1}
  for(let k=0;k<4;k++){
   const c=[1,0,-1,0][k],s=[0,1,0,-1][k]
   for(const b of [0,1]){
    const id=[put(0,peak-b*.012,0)]
    for(const e of [.5,1])for(const t of [-1,1])id.push(put(h*e*c-h*e*t*s,peak+(eave-peak)*(e+sag*4*e*(1-e))-b*.012,h*e*s+h*e*t*c))
    const T=[[0,2,1],[1,2,4],[1,4,3]].map(f=>f.map(i=>id[i]))
    if(drop){
     const l=[-1,1].flatMap(t=>[0,drop].map(d=>put(h*c-h*t*s-b*.008*c,eave-d-b*.012,h*s+h*t*c-b*.008*s)))
     T.push([l[0],l[2],l[3]],[l[0],l[3],l[1]])
    }
    for(const [i,j,m]of T)F.push(...(b?[i,m,j]:[i,j,m]))
   }
  }
  kit.surface(P,F,cloth)
 }
 for(const [x,z,a,m,n,[p,q]]of roofs){
  const at=turn(x,z,a),y=ground(x,z),low=y+2.78,top=y+3.45
  const U=i=>(i-m/2)*S,V=j=>(j-n/2)*S
  const rod=(a,b,h,k,r)=>{const [i,j]=at(...a),[u,v]=at(...b);kit.pipe([i,h,j],[u,k,v],r,steel,'普通',3)}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const u=U(i+.5),v=V(j+.5)
   sheet(at,u,v,S/2,top+.05,top+.72,0)
   for(const s of [-1,1])for(const t of [-1,1])rod([u,v],[u+s*S/2,v+t*S/2],low,top,.024)
   if(i<m-1)rod([u,v],[u+S,v],low,low,.028)
   if(j<n-1)rod([u,v],[u,v+S],low,low,.028)
  }
  for(let i=0;i<=m;i++)rod([U(i),V(0)],[U(i),V(n)],top,top,.03)
  for(let j=0;j<=n;j++)rod([U(0),V(j)],[U(m),V(j)],top,top,.03)
  // 縁の白い幕
  const c=[[U(0),V(0)],[U(m),V(0)],[U(m),V(n)],[U(0),V(n)]].map(e=>at(...e))
  for(let i=0;i<4;i++)kit.strip(c[i],c[(i+1)%4],top-.14,top+.1,.05,cloth)
  for(const u of [-p,p])for(const v of [-q,0,q]){
   const [X,Z]=at(u,v)
   kit.box(X,y+1.4,Z,.21,2.8,.21,a*deg,white);kit.box(X,y+.12,Z,.56,.24,.56,a*deg,0xd4d3d0);kit.box(X,low-.03,Z,.4,.06,.4,a*deg,white)
  }
 }
 // 棚屋根。斜めに交わる白い細帯の網と、黒い梁、灰色の丸い根元。
 {
  const y=ground(-645,-428),top=y+2.86
  for(const [u0,v0,u1,v1]of wings){
   const P=[],F=[],w=.062
   for(const s of [-1,1])for(let c=-20;c<20;c+=.2){
    // u*s+v=c の帯を長方形で切る。
    const cut=e=>{const r=[];for(const u of [u0,u1]){const v=e-s*u;if(v>=v0&&v<=v1)r.push([u,v])}for(const v of [v0,v1]){const u=(e-v)*s;if(u>u0&&u<u1)r.push([u,v])}return r.length===2?r.sort((a,b)=>a[0]-b[0]):null}
    const a=cut(c-w*1.414),b=cut(c+w*1.414);if(!a||!b)continue
    const i=P.length,h=top-.03+s*.004
    for(const [u,v]of [...a,...b]){const [x,z]=shelf(u,v);P.push([x,h,z])}
    F.push(i,i+1,i+3,i,i+3,i+2,i,i+3,i+1,i,i+2,i+3)
   }
   kit.surface(P,F,0xe9eaea)
   for(let v=v0;v<=v1+.01;v+=(v1-v0)/Math.round((v1-v0)/1.95))kit.strip(shelf(u0,v),shelf(u1,v),top-.2,top-.05,.07,black)
   const c=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(e=>shelf(...e))
   for(let i=0;i<4;i++)if(!(u0===0?i===1:i===3))kit.strip(c[i],c[(i+1)%4],top-.2,top,.1,black)
  }
  for(const [u,v]of posts){const [x,z]=shelf(u,v);kit.box(x,y+1.35,z,.115,2.7,.115,34.5*deg,black);kit.pipe([x,y,z],[x,y+.42,z],.23,0x55585a,'石',10)}
 }
 // 丸善の東の日よけ。白い板の屋根、黒い梁と柱、黒い四角の重し。
 {
  const [x,z,a,w,h]=awning,y=ground(x,z),c=[[-w,-h],[w,-h],[w,h],[-w,h]].map(e=>awningAt(...e))
  kit.surface([...c.map(([X,Z])=>[X,y+2.74,Z]),...c.map(([X,Z])=>[X,y+2.68,Z])],[0,2,1,0,3,2,4,5,6,4,6,7],cloth)
  for(let i=0;i<4;i++){kit.strip(c[i],c[(i+1)%4],y+2.66,y+2.76,.05,cloth)}
  for(const v of [-2.1,2.1])kit.strip(awningAt(-3.7,v),awningAt(3.7,v),y+2.54,y+2.67,.09,black)
  for(let i=0;i<=6;i++)kit.strip(awningAt(-3.7+i*7.4/6,-2.1),awningAt(-3.7+i*7.4/6,2.1),y+2.58,y+2.67,.07,black)
  for(const [u,v]of awningPosts){const [X,Z]=awningAt(u,v);kit.box(X,y+1.3,Z,.11,2.6,.11,a*deg,black);kit.box(X,y+.24,Z,.52,.48,.52,a*deg,black)}
 }
 const set=kit.end(),at=(x,z,a,on,k)=>[x+662,ground(x,z),z+430,a*deg,on,k]
 // 一まとまりが近いかどうかで形を替えるので、約45mの升に分ける。
 const plots=new Map(),put=(x,z,e)=>{const k=Math.floor(x/45)+','+Math.floor(z/45);if(!plots.has(k))plots.set(k,[]);plots.get(k).push(e)}
 for(const [x,z,a,miss]of quads)put(x,z,at(x,z,a,[0,1,2,3].filter(i=>i!==miss)))
 for(const list of plots.values())sideParasols(set.group,light,list,'風の広場・片持ちの傘')
 plots.clear();for(const [x,z,a]of lone)put(x,z,at(x,z,a))
 for(const list of plots.values())edgeParasols(set.group,light,list,list,'風の広場・単独の傘')
 return set
}
function furniture(scene,light,ground){
 const kit=workbench(scene,light,'風の広場の卓と腰掛け',-662,-430,130,ground)
 const quad=(P,F,a,b,c,d)=>{const i=P.length;P.push(a,b,c,d);F.push(i,i+1,i+2,i,i+2,i+3)}
 // 卓は幅.88・長さ1.26を続けて並べ、両側に合板の二人掛けを1台ずつ置く。316-3・317-3・318-2。
 // 一まとまりが近いかどうかで形を替えるので、約30mの升に分けて描く。
 const plots=new Map()
 for(const [x,z,a,k=1]of tables){
  const key=Math.floor(x/30)+','+Math.floor(z/30),at=turn(x,z,a),y=ground(x,z)
  if(!plots.has(key))plots.set(key,[[],[]])
  const [desks,stools]=plots.get(key)
  desks.push([x+662,y,z+430,(a+90)*deg,1,1,k])
  for(const s of [-1,1]){const [X,Z]=at(0,s*.68);stools.push([X+662,y,Z+430,(a+(s>0?180:0))*deg])}
 }
 // 植え込みを囲む丸い腰掛け
 for(const [k,[x,z]]of rings.entries()){
  const y=ground(x,z),R=[],G=[],n=24
  for(let i=0;i<n;i++){
   const a=[i,i+.94].map(e=>e/n*2*Math.PI),p=(r,t,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)]
   quad(R,G,p(.72,a[0],.43),p(.72,a[1],.43),p(1.15,a[1],.43),p(1.15,a[0],.43))
   quad(R,G,p(1.15,a[0],.43),p(1.15,a[1],.43),p(1.15,a[1],.37),p(1.15,a[0],.37))
  }
  kit.surface(R,G,0xb98f62)
  for(let i=0;i<6;i++){const t=i/6*2*Math.PI;kit.box(x+.95*Math.cos(t),y+.18,z+.95*Math.sin(t),.34,.36,.04,t,black)}
  kit.pipe([x,y,z],[x,y+.5,z],.68,0x2a2c2d,'普通',16)
  // 低木。葉のかたまりを小さな面で散らす。形は近似。
  const L=[[],[]],I=[[],[]];let e=k*97+13;const rnd=()=>(e=(e*16807)%2147483647)/2147483647
  for(let i=0;i<220;i++){
   const t=rnd()*6.283,r=.72*Math.sqrt(rnd()),h=y+.5+(1.05-r*.75)*rnd(),b=rnd()*6.283,w=.05+.05*rnd(),l=.12+.1*rnd(),up=.1*rnd(),m=i&1
   const X=x+r*Math.cos(t),Z=z+r*Math.sin(t),c=Math.cos(b),s=Math.sin(b),q=[[X-s*w,h,Z+c*w],[X+c*l,h+up,Z+s*l],[X+s*w,h+.01,Z-c*w],[X-c*l*.6,h-up,Z-s*l*.6]]
   quad(L[m],I[m],...q);quad(L[m],I[m],...q.slice().reverse())
  }
  kit.surface(L[0],I[0],0x5c7a3a);kit.surface(L[1],I[1],0x456230)
 }
 const set=kit.end()
 for(const [desks,stools]of plots.values()){tableParts(set.group,light,'desk',desks,'風の広場・木の卓');tableParts(set.group,light,'stool',stools,'風の広場・合板の二人掛け')}
 return set
}
export function windDining(scene,light,ground){
 canopies(scene,light,ground)
 const near=furniture(scene,light,ground).group
 const seats=benchField(scene,light,'風の広場・木の長椅子',benches.map(([x,z,a])=>[x,z,a*deg,'K']),ground)
 // 卓と腰掛けは近くだけ描く。範囲は食事場所の外接長方形からの距離で決める。
 return {update(p){seats(p);near.visible=Math.hypot(Math.max(-712-p.x,0,p.x+630),Math.max(-520-p.z,0,p.z+318),p.y)<95}}
}
