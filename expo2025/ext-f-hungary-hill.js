// ハンガリー館の丘の草と、坂道の横の日傘3張。
// 草: 実物は膝から腰の丈の草が茂る（協会の859・861）。大阪市の2025年の空中写真でも、丘の上まで同じ粗い面が続く。形と材質は会場共通の草（S）。
// 日傘: 位置は空中写真の開いた布の中心、形と色は空中写真と861の閉じた姿。立ち木の種類や花は読めないので置いていない。
import * as T from './lib/three.module.min.js'
import {longTuft,longTuftFar} from './ext-common-s-turf.js'
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
import {frontTufts} from './ext-f-oman.js'
// 丘の面（3-67-0 の緑の斜面）。3点ずつ [X,高さ,Z]
const faces=[
 [-151.99,6.57,-21.18],[-153.28,5.07,-1.55],[-149.08,6.29,-17.26],
 [-148.85,7.55,-33.93],[-152.71,8.08,-41.21],[-151.87,7.24,-30.09],
 [-139.03,6.33,-17.12],[-135.22,5.07,-0.22],[-136.01,6.64,-20.95],
 [-138.79,7.6,-33.78],[-135.88,7.32,-29.86],[-132.31,8.08,-39.71],
 [-149.08,6.29,-17.26],[-153.28,5.07,-1.55],[-144.08,6.17,-15.42],
 [-139.03,6.33,-17.12],[-144.08,6.17,-15.42],[-135.22,5.07,-0.22],
 [-151.87,7.24,-30.09],[-152.71,8.08,-41.21],[-152.85,6.9,-25.65],
 [-152.85,6.9,-25.65],[-153.28,5.07,-1.55],[-151.99,6.57,-21.18],
 [-138.79,7.6,-33.78],[-132.31,8.08,-39.71],[-143.79,7.71,-35.62],
 [-143.79,7.71,-35.62],[-152.71,8.08,-41.21],[-148.85,7.55,-33.93],
 [-136.01,6.64,-20.95],[-135.22,5.07,-0.22],[-135.03,6.98,-25.39],
 [-132.31,8.08,-39.71],[-135.88,7.32,-29.86],[-135.03,6.98,-25.39],
 [-144.08,6.17,-15.42],[-153.28,5.07,-1.55],[-144.03,5.07,-0.87],
 [-144.08,6.17,-15.42],[-144.03,5.07,-0.87],[-135.22,5.07,-0.22],
 [-152.71,8.08,-41.21],[-153.28,5.07,-1.55],[-152.85,6.9,-25.65],
 [-143.79,7.71,-35.62],[-132.31,8.08,-39.71],[-152.71,8.08,-41.21],
 [-135.22,5.07,-0.22],[-132.31,8.08,-39.71],[-135.03,6.98,-25.39],
 [-153.62,0.76,26.58],[-153.42,0.76,26.58],[-153.57,1.2,23.02],
 [-153.57,1.2,23.02],[-153.42,0.76,26.58],[-153.02,1.2,23.03],
 [-153.42,3.02,8.3],[-153.63,1.28,23.02],[-152.81,3.02,8.31],
 [-152.81,3.02,8.31],[-153.63,1.28,23.02],[-153.02,1.28,23.03],
 [-153.36,3.65,4.14],[-153.42,3.02,8.3],[-152.74,3.65,4.14],
 [-152.74,3.65,4.14],[-153.42,3.02,8.3],[-152.81,3.02,8.31],
 [-153.28,5.07,-1.55],[-153.36,3.65,4.14],[-152.67,5.07,-1.51],
 [-152.67,5.07,-1.51],[-153.36,3.65,4.14],[-152.74,3.65,4.14],
 [-149.81,0.54,25.4],[-152.25,0.76,17.91],[-153.02,1.2,23.03],
 [-151.73,0.81,16.43],[-148.64,0.91,14.39],[-149.66,1.05,10.11],
 [-148.64,0.91,14.39],[-148.22,0.97,12.67],[-149.66,1.05,10.11],
 [-148.22,0.97,12.67],[-148.64,0.91,14.39],[-148.29,0.93,14.05],
 [-149.61,1.09,8.76],[-149.29,1.11,8.42],[-152.81,3.02,8.31],
 [-149.29,1.11,8.42],[-145.02,1.26,5.32],[-152.74,3.65,4.14],
 [-145.02,1.26,5.32],[-144.03,5.07,-0.87],[-152.74,3.65,4.14],
 [-144.03,5.07,-0.87],[-152.67,5.07,-1.51],[-152.74,3.65,4.14],
 [-149.29,1.11,8.42],[-152.74,3.65,4.14],[-152.81,3.02,8.31],
 [-152.81,3.02,8.31],[-151.73,0.81,16.43],[-149.66,1.05,10.11],
 [-151.73,0.81,16.43],[-152.81,3.02,8.31],[-152.04,0.8,16.71],
 [-152.81,3.02,8.31],[-149.81,1.06,9.66],[-149.79,1.08,9.19],
 [-149.81,1.06,9.66],[-152.81,3.02,8.31],[-149.66,1.05,10.11],
 [-149.61,1.09,8.76],[-152.81,3.02,8.31],[-149.79,1.08,9.19],
 [-149.81,0.54,25.4],[-153.02,1.2,23.03],[-153.42,0.76,26.58],
 [-153.02,1.2,23.03],[-152.25,0.76,17.91],[-152.31,0.77,17.5],
 [-152.81,3.02,8.31],[-153.02,1.2,23.03],[-152.31,0.77,17.5],
 [-152.04,0.8,16.71],[-152.81,3.02,8.31],[-152.24,0.78,17.08],
 [-152.24,0.78,17.08],[-152.81,3.02,8.31],[-152.31,0.77,17.5]
]
// 草を植えない所: 奥の2階の建物と、円い棟（中心、半径）
const house=[[-141.9,-12.6],[-137,-12.5],[-137,-10],[-134,-10],[-134,.3],[-141.9,.3],[-143.5,-2],[-143.3,-7.6]],drum=[-143.94,-25.52,9.45,10.6]
const inside=(x,z,p)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
// 株 [x,y,z,半径,丈,向き,明るさ,色味]。面の上に0.38m間隔の升で置き、縁では0.12m内側に寄せる。
export function hillRows(){
 let seed=6703;const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const rows=[],gap=.38,on=(x,z)=>{for(let i=0;i<faces.length;i+=3){
  const [a,b,c]=[faces[i],faces[i+1],faces[i+2]],u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],q=u*t-s*v,ax=x-a[0],az=z-a[2],j=(ax*t-az*s)/q,k=(az*u-ax*v)/q
  if(j>=-1e-4&&k>=-1e-4&&j+k<=1.0001)return a[1]+(b[1]-a[1])*j+(c[1]-a[1])*k}}
 const free=(x,z)=>!inside(x,z,house)&&((x-drum[0])/drum[2])**2+((z-drum[1])/drum[3])**2>1
 for(let z=-41.2;z<27;z+=gap)for(let x=-153.7;x<-132;x+=gap){
  const X=x+(r()-.5)*.26,Z=z+(r()-.5)*.26,h=.38+.34*r(),a=6.283*r(),v=.84+.26*r(),hue=.94+.15*r(),y=on(X,Z)
  if(y===undefined||!free(X,Z)||![[-.12,0],[.12,0],[0,-.12],[0,.12]].every(([p,q])=>on(X+p,Z+q)!==undefined&&free(X+p,Z+q)))continue
  rows.push([X,y-.03,Z,h*.52,h,a,v,hue])}
 return rows
}
export function hillGrass(scene,material,skyView,mobile){
 let sets=null,rows,last=null
 const cut=mobile?[9]:[2.7,12,34],reach=mobile?45:90
 return p=>{
  const d=Math.hypot(p.x+144,p.z+8)
  if(d>reach+36){if(last){for(const m of sets)m.visible=false;last=null}return}
  if(!sets){
   rows=[...hillRows(),...frontTufts];const m4=new T.Matrix4(),tint=new T.Color()
   sets=(mobile?[longTuft(false),longTuftFar()]:[longTuft(true),longTuft(false),longTuftFar()]).map((g,i)=>{
    const m=new T.InstancedMesh(skyView(g),material,rows.length);m.name='ハンガリー館の丘と植え床の草 '+(mobile?['中景','遠景']:['近景','中景','遠景'])[i]
    m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.boundingSphere=new T.Sphere(new T.Vector3(-143.5,4,-7.5),42);scene.add(m);return m})
   sets.m4=m4;sets.tint=tint
  }
  if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.45)return
  last=[p.x,p.y,p.z];for(const m of sets)m.count=0
  for(let i=0;i<rows.length;i++){
   const [x,y,z,w,h,a,v,hue]=rows[i],e=Math.hypot(x-p.x,y+h/2-p.y,z-p.z);if(e>reach)continue
   let step=0;while(step<cut.length&&e>=cut[step])step++
   // 12〜34mは中景の形を1つおきに、1.35倍に広げて置く。遠景の形をここで使うと、葉が太い板に見える。
   const thin=!mobile&&step===2;if(thin&&i%2)continue
   const m=sets[mobile?step:[0,1,1,2][step]],W=thin?w*1.35:w,c=W*Math.cos(a),s=W*Math.sin(a)
   m.setMatrixAt(m.count,sets.m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(m.count++,sets.tint.setRGB(v*hue,v,v*(2-hue)))
  }
  for(const m of sets){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
 }
}
// 布の中心 [X,Z,坂道の高さ]
export const hillParasols=[[-149.1,10.2,.92],[-150.7,17.4,.54],[-149.3,25.3,.225]]
export function hillShades(scene,light,ground){
 const X=-150,Z=17,set=workbench(scene,light,'ハンガリー館の坂道の日傘',X,Z,13,ground).end()
 const m=parasols(set.group,light,'oct',hillParasols.map(([x,z,y])=>[x-X,y,z-Z,.39,.9,1.08]),'ハンガリー館の坂道・ベージュの八角の傘')
 const c=new T.Color(.58,.53,.48);hillParasols.forEach((_,i)=>m.setColorAt(i,c))
 return set
}
// 84棟の東の戸口へ向かう誘導ブロック（30cm角）。位置は空中写真（この辺りの南へのずれ約0.6mを戻した）と、886の2点から。向きは壁に直角。壁ぎわの端は傘と人工物の陰で読めないので、壁の手前0.45mで止める。
export function doorGuide(scene,light,ground){
 const N=[.925,-.380],P=[-243.76,101.02],a=Math.atan2(N[1],N[0]),kit=workbench(scene,light,'水辺の西の棟の東の誘導ブロック',-240,100,20,ground)
 const at=(u,d)=>[P[0]+N[0]*d-N[1]*u,P[1]+N[1]*d+N[0]*u]
 const base=(x,z)=>{const y=ground(x,z);kit.box(x,y+.018,z,.297,.016,.297,a,0xb29372);return y}
 const dots=(x,z)=>{const y=base(x,z),c=Math.cos(a),q=Math.sin(a);for(const i of[-.1,-.033,.033,.1])for(const j of[-.1,-.033,.033,.1])kit.box(x+c*i-q*j,y+.028,z+q*i+c*j,.026,.006,.026,a,0xb99a78)}
 const bars=(x,z)=>{const y=base(x,z);for(const s of[-.105,-.035,.035,.105])kit.box(x-Math.sin(a)*s,y+.028,z+Math.cos(a)*s,.27,.006,.022,a,0xb99a78)}
 for(const u of[-.3,0,.3])dots(...at(u,.45))
 for(let i=0;i<21;i++)bars(...at(0,.75+.3*i))
 for(const u of[-.15,.15])for(const d of[7.05,7.35])dots(...at(u,d))
 kit.end()
}
