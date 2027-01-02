// よしもと館の楽屋の棟（41群、白い2階建ての仮設棟）。3Dでは窓の跡だけが浮いた青灰色の箱だった。
// 協会の360度実写 567-1。立ち位置は手前の緑白の囲いの角2点と高さから逆算し（-324.8,-49.8）、棟の角がその向きに合うことを確かめた。
// 道に向く面は、9本の柱と2階の床が前に出た上下2段の外廊下。奥まった青灰色の壁に戸が並び、柱の間ごとに灯り、2階に丸い手すり、足元に灰色の網の囲いがある（高精細の567-1）。
// 廊下の奥行1.1mと戸の位置は推定。写真に写らない北と西の面は、同じ白い板と推定。屋根の形は元のまま。
import {skin,cutWalls} from './ext-b-next-hall.js'
const R=[[-376.59,-71.36],[-360.28,-66.52],[-358.61,-72.15],[-374.92,-76.98]],H=5.67
const WHITE=[.80,.815,.825],SEAM=[.56,.58,.60],FRAME=[.86,.87,.875],PANE=[.155,.20,.25],DARK=[.316,.32,.316]
export function dressingHouse(meshes,light){
 const name='よしもと館の楽屋の棟',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,trim=skin(41)
 cutWalls(meshes,R,[0],H+.1)
 for(let n=0;n<4;n++){
  const a=R[n],c=R[(n+1)%4],l=Math.hypot(c[0]-a[0],c[1]-a[1]),e=[(c[0]-a[0])/l,(c[1]-a[1])/l],o=[-e[1],e[0]],b=(k,...v)=>trim.box(k,a,e,o,...v)
  if(n)b(WHITE,-.015,l+.015,-.03,H,-.05,.015);b(DARK,-.02,l+.02,-.03,.12,0,.03)
  b(FRAME,-.10,l+.10,H-.16,H+.05,-.05,.12);b(DARK,-.10,l+.10,H+.05,H+.075,-.05,.13)
  for(const s of [0,l])b(FRAME,s-.06,s+.06,.12,H-.16,0,.05)
  if(n){for(let s=.9;s<l-.3;s+=.9)b(SEAM,s-.006,s+.006,.12,H-.16,.015,.02);b(SEAM,.06,l-.06,2.85,2.87,.015,.022);continue}
  const w=l/8,D=-1.1,BACK=[.34,.40,.47]
  // 奥の壁、床、天井、両端の袖
  b(BACK,0,l,-.03,H-.1,D-.05,D);b(FRAME,0,l,2.72,2.94,D,.06);b([.5,.52,.54],0,l,.0,.06,D,.05);b(FRAME,0,l,H-.32,H-.1,D,.04)
  for(const s of [0,l-.06])b(WHITE,s,s+.06,-.03,H-.1,D,.0)
  for(let i=0;i<=8;i++){const c=Math.min(l-.07,Math.max(.07,i*w));b(FRAME,c-.065,c+.065,-.03,H-.1,-.13,.05)}
  for(let i=0;i<8;i++){
   const m=(i+.5)*w
   for(const y of [.06,2.94]){
    b([.62,.63,.625],m-.42,m+.42,y,y+2.02,D,D+.03);b(FRAME,m-.47,m-.42,y,y+2.07,D,D+.05);b(FRAME,m+.42,m+.47,y,y+2.07,D,D+.05);b(FRAME,m-.47,m+.47,y+2.02,y+2.07,D,D+.05)
    b(DARK,m+.30,m+.34,y+.92,y+1.06,D+.03,D+.08);b(PANE,m-.22,m+.22,y+1.2,y+1.8,D+.03,D+.035)
    const h=y<1?2.62:H-.40;b([1,.97,.88],m-.16,m+.16,h-.07,h,-.75,-.45)
   }
   // 2階の手すり
   for(const y of [3.42,3.72,4.02])b([.464,.5,.503],i*w+.06,(i+1)*w-.06,y-.017,y+.017,-.02,.015)
   for(const u of [.33,.66])b([.464,.5,.503],(i+u)*w-.015,(i+u)*w+.015,2.94,4.02,-.02,.012)
  }
  // 足元の網の囲い。東の端の1間は板。
  for(let i=0;i<9;i++){const u=l*.98*i/8+.1;b([.34,.36,.37],u-.025,u+.025,-.03,1.92,.52,.57)}
  for(const y of [.08,1.0,1.88])b([.38,.40,.41],.1,l*.98+.1,y-.02,y+.02,.53,.56)
  for(let u=.16;u<l*.98;u+=.12)b([.42,.44,.45],u-.006,u+.006,.08,1.88,.538,.55)
  for(let y=.2;y<1.88;y+=.12)b([.42,.44,.45],.1,l*.98+.1,y-.005,y+.005,.538,.55)
 }
 meshes.push(trim.mesh(light.material(10,null,[1,1,1],true),name,id))
}
