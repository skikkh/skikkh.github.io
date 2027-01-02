// インドネシア館の前の立体文字「INDONESIA」。輪郭は協会の360度実写493番を、字の面の真正面（方位4.5度）へ投影し直して測った（400画素=字の高さ）。
// ひし形のO、OとEとAの中の小さいひし形、角を落としたSの端、足（1字に1〜2本）まで写真のとおり。幅は元の字の両端に合わせ、高さと厚みは幅との比から。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {part} from './ext-c-one.js'
import {at as place} from './ext-c-indonesia-yard.js'
// 点は [x,y]、曲線は [制御x,制御y,x,y]
const N=x=>[[x,83],[x+73,83],[x+250,352],[x+250,83],[x+318,83],[x+318,481],[x+250,481],[x+67,187],[x+67,481],[x,481]]
const rhomb=(x,y,r)=>[[x,y-r],[x+r,y],[x,y+r],[x-r,y]]
const letters=[
 [[[145,83],[214,83],[214,481],[145,481]]],[N(295)],
 [[[698,83],[872,83],[1004,86,1004,215],[1004,355],[1004,478,872,481],[698,481]],[[765,146],[765,420],[866,420],[940,418,940,350],[940,215],[940,148,866,146]]],
 [[[1235,83],[1366,83],[1560,282],[1366,481],[1232,481],[1038,282]],[[1298,103],[1120,282],[1298,460],[1476,282]]],
 [N(1595)],
 [[[1996,83],[2262,83],[2262,149],[2062,149],[2062,415],[2262,415],[2262,481],[1996,481]]],
 [[[2592,83],[2612,99],[2612,149],[2466,149],[2420,151,2420,190],[2420,232,2452,240],[2548,263],[2620,283,2620,346],[2620,378],[2620,481,2512,481],[2384,481],[2355,456],[2355,422],[2510,422],[2558,420,2558,384],[2558,328,2524,319],[2425,300],[2355,276,2355,205],[2355,166],[2357,83,2450,83]]],
 [[[2703,83],[2772,83],[2772,481],[2703,481]]],
 [[[2990,83],[3106,83],[3222,452],[3213,481],[3160,481],[3062,144],[3022,144],[2922,481],[2862,481]]]]
const gems=[rhomb(1298,282,52),rhomb(2151,282,50),rhomb(3044,281,51)]
const feet=[178,330,579,725,845,1248,1348,1633,1880,2027,2219,2395,2516,2737,2901,3173]
// 小さいひし形を支える細い棒
const rods=[[1262,316,1213,366],[1334,316,1383,366],[2116,247,2062,198],[2116,317,2062,366]]
const S=6.73/3077,X0=2.95,FOOT=.14,DEEP=.22,GEM=.16,WOOD=0xc79a82,FACE=0xfff6df,LEG=0xe6cfbe
const flat=l=>{const o=[];for(const p of l){if(p.length===2){o.push(p);continue}const a=o[o.length-1];for(let i=1;i<=8;i++){const t=i/8,u=1-t;o.push([u*u*a[0]+2*u*t*p[0]+t*t*p[2],u*u*a[1]+2*u*t*p[1]+t*t*p[3]])}}return o}
const area=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2
// 縁の幅だけ、材の内側へ寄せる
function inset(l,r,hole){
 const s=(area(l)>0?1:-1)*(hole?-1:1),n=l.length
 return l.map((p,i)=>{
  const a=l[(i+n-1)%n],b=l[(i+1)%n],u=Math.hypot(p[0]-a[0],p[1]-a[1]),v=Math.hypot(b[0]-p[0],b[1]-p[1])
  const n1=[-(p[1]-a[1])/u*s,(p[0]-a[0])/u*s],n2=[-(b[1]-p[1])/v*s,(b[0]-p[0])/v*s],k=r/Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1])
  return [p[0]+(n1[0]+n2[0])*k,p[1]+(n1[1]+n2[1])*k]
 })
}
// 元の灰色の字（街の小物の束の中。穴まで埋まっていた）の点を、地面の下の1点へ集めて隠す。足と横桟も実物に無いので一緒に隠す。
export function dropOldIndonesia(scene){
 scene.traverse(m=>{
  const p=m.userData.group===206&&!m.userData.indonesiaSign?m.geometry?.attributes?.position:null;if(!p?.array)return
  m.userData.indonesiaSign=true;let hit=0;const X=m.position.x,Z=m.position.z,[bx,bz]=place(6.3,70.7)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)+X+124.228,z=p.getZ(i)+Z+194.357,u=-.88621*x+.46329*z,d=-.46329*x-.88621*z
   if(u>2.86&&u<9.76&&d>70.10&&d<71.16&&p.getY(i)<1.4){p.setXYZ(i,bx-X,-2,bz-Z);hit++}
  }
  if(hit)p.needsUpdate=true
 })
}
export function indonesiaLetters(scene,light,ground){
 const [cx,cz]=place(6.3,70.7),kit=workbench(scene,light,'インドネシア館の前の字',cx,cz,8,ground),floor=ground(cx,cz)||0
 // 館の座標 [u,高さ,d]。h は字の面から手前への距離
 const at=(x,y,h)=>{const u=X0+(x-145)*S;return [u,FOOT+(481-y)*S,71.304-.089*u+h]}
 // want=外を向く向き。裏返しなら並びを逆にする
 const F=(color,p,want,kind='塗り板')=>{
  const a=p[0],b=p[1],c=p[2],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],o=n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0?[...p].reverse():p
  // 館の座標は会場と左右の向きが同じ（回転だけ）なので、並びはそのまま使える
  kit.surface(o.map(([u,y,d])=>{const [x,z]=place(u,d);return [x,y+floor,z]}),p.length===3?[0,1,2]:[0,1,2,0,2,3],color,kind)
 }
 const front=[0,0,1],back=[0,0,-1]
 const fill=(loops,h,color,want,kind)=>{
  const v=loops.map(l=>l.map(p=>new T.Vector2(...p))),all=v.flat()
  for(const f of T.ShapeUtils.triangulateShape(v[0],v.slice(1)))F(color,f.map(i=>at(all[i].x,all[i].y,h)),want,kind)
 }
 const solid=(raw,deep)=>{
  const loops=raw.map(flat).map((l,i)=>area(l)>0===(i===0)?l:l.reverse())
  fill(loops,0,WOOD,front);fill(loops,-deep,WOOD,back)
  fill(loops.map((l,i)=>inset(l,8,i>0)),.003,FACE,front,'表示')
  for(const l of loops)l.forEach((p,i)=>{const q=l[(i+1)%l.length];F(WOOD,[at(...p,0),at(...q,0),at(...q,-deep),at(...p,-deep)],[q[1]-p[1],q[0]-p[0],0])})
 }
 for(const l of letters)solid(l,DEEP)
 for(const g of gems)solid([g],GEM)
 const bar=(a,b,w,h,d,color)=>{ // a から b への四角い棒（面内の太さ w、奥行き d）
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*w/2,y=(b[0]-a[0])/l*w/2,q=[[a[0]-x,a[1]-y],[b[0]-x,b[1]-y],[b[0]+x,b[1]+y],[a[0]+x,a[1]+y]]
  F(color,q.map(p=>at(...p,h)),front);F(color,q.map(p=>at(...p,h-d)),back)
  q.forEach((p,i)=>{const r=q[(i+1)%4];F(color,[at(...p,h),at(...r,h),at(...r,h-d),at(...p,h-d)],[(p[0]+r[0]-a[0]-b[0])/2,-(p[1]+r[1]-a[1]-b[1])/2,0])})
 }
 for(const [a,b,c,d]of rods)bar([a,b],[c,d],7,-DEEP/2,.012,WOOD)
 for(const x of feet)bar([x,481],[x,481+FOOT/S],25,-DEEP/2+.0275,.055,LEG)
 const item=kit.end();for(const m of item.group.children)part(m.material,m.name)
 return item
}
