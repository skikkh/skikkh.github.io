// ポーランド館の北西の前庭。道との境の縁石、アスファルトの庭、日よけの小屋、弧の長椅子5台、旗ざお、植え床。オマーン館の前の旗ざお。
// 位置は協会の360度実写 876（立ち位置 -166.8,52.9）を真上へ直した図で読み、大阪市の2025年の空中写真の小屋の屋根、縁石、植え床と合わせた（差は約0.5m以内）。
// 旗の種類は 877、859、879。オマーン館の旗ざおは 876 と 859 の視線の交点（859の立ち位置は、館の名札、傘、庇、黒い柱の4点で -163.7,39.7 に解き直した）。長椅子と小屋の壁の色は協会の実写だけが根拠。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {poleCloths} from './pavilion-cloth.js'
import {plantRows,along,random} from './ext-f-plants.js'
// 縁石の線。876で8点、東は878-1と879-3。
export const curb=x=>x>-132?58.02+.125*(x+132):x>-162.5?56.6+.0055*(x+148)**2:57.756-.102*(x+162.5)
const line=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,curb(x)]})
// 西の縁石は車路との境に沿って折れる。
export const westCurb=[[-169.35,58.455],[-168.05,65.2]]
export const asphalt=[...line(-169.35,-155.5,14),[-155.5,58.2],[-159.8,61.35],[-160.35,62.3],[-160.55,64.2],[-161.05,63.85],[-162.5,62.75],[-163.9,62],[-164.9,61.7],[-165.15,61.75],[-166.5,60.55],[-167.25,60.25],[-167.9,63],[-168.05,65.2]]
// 小屋の下から植え床の際までの淡い土間
export const pad=[[-164.95,61.7],[-163.9,62],[-162.5,62.75],[-161.05,63.85],[-160.55,64.2],[-160.8,65.4],[-161.9,68],[-163.2,71.2],[-165.75,71.2],[-165.35,64.1]]
// 植え床の土。車路の縁石と小屋の間
const soil=[[-167.25,60.25],[-166.5,60.55],[-165.15,61.75],[-165.1,62.4],[-165.62,64.2],[-165.9,71.2],[-168.3,71.2],[-168.15,65.3],[-167.9,63]]
const inside=(L,x,z)=>{let h=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,d]=L[j];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))h=!h}return h}
const near=(x,z)=>x>-169.2&&x<-160.6&&z>58.2&&z<71.2,N=40
export function polandBed(cells,key){
 for(let a=-22;a<=-21;a++)for(let b=7;b<=8;b++){
  let t=cells.get(key(a,b));const any=t
  if(!t)cells.set(key(a,b),t={x:a*8,z:b*8,data:new Uint8Array(4*N*N),contact:new Uint8Array(N*N),interior:new Uint8Array(N*N)})
  if(t.shadowOnly){t.data=t.data.slice();t.shadowOnly=false}
  for(let i=0;i<N*N;i++){
   const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1
   if(!near(x,z))continue
   if(inside(soil,x,z)){
    if(any&&t.data[4*i]&&t.interior?.[i]!==2&&z>66)continue
    // 手前の約2mは銀葉の低い下草だけ。奥は膝丈の草。
    t.data[4*i]=4;t.data[4*i+1]=t.data[4*i+2]=t.data[4*i+3]=0;(t.grass??=new Uint8Array(N*N))[i]=z<62.4?0:2<<5|(4+(i*7+(i>>5)*3)%3);if(t.interior)t.interior[i]=0
   }else{if(t.data[4*i])(t.interior??=new Uint8Array(N*N))[i]=2;t.data[4*i]=0;if(t.grass)t.grass[i]=0}
  }
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   const keep=[];for(let i=0;i<rows.length;i+=9)if(!near(rows[i],rows[i+2])||inside(soil,rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
   return keep.length===rows.length?rows:new Float32Array(keep)
  }
 }
}
// 長椅子: 中心X, Z, 長手の向き（度、東から南へ）, 長さ, 弓なりの深さ
const seats=[[-164.83,58.85,25.2,2.35,.05],[-165.53,60.1,31.8,2.32,.05],[-161.25,61.1,107,2.2,.06],[-160.12,58.69,131,2.1,.06],[-168.5,61.48,84,2.3,.12]]
const depth=.58,top=.455
const seatAt=([cx,cz,a])=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return (u,v)=>[cx+c*u-s*v,cz+s*u+c*v]}
// 小屋の柱の列。北西、北東、南東、南西
const hut=[[-165.35,64.15],[-162.65,64.78],[-163.62,71.0],[-165.85,71.0]],roofY=2.68
const rect=(at,l,w)=>[[-l,-w],[l,-w],[l,w],[-l,w],[-l,-w]].map(p=>at(...p))
export const courtBlocks=[
 ...seats.map(s=>({points:rect(seatAt(s),s[3]/2,depth/2),h:top})),
 {points:[hut[0],hut[3]],h:roofY},{points:[[hut[1][0]-.08,hut[1][1]],[hut[1][0]+.08,hut[1][1]]],h:roofY}]
const poles=[[-146.209,57.769],[-147.223,58.281],[-148.183,58.797]],oman=[-155.5,33.2]
export function polandNorthwest(scene,light,ground){
 const kit=workbench(scene,light,'ポーランド館の北西の長椅子と日よけの小屋',-164,63,12,ground),r=random(4711)
 const wood=[0xb5835c,0xab7853,0xbd8c66],leg=[0xa5643f,0x9b5c39]
 for(const seat of seats){
  const at=seatAt(seat),[,,deg,L,sag]=seat,A=deg*Math.PI/180,g=ground(seat[0],seat[1]),n=6
  const bow=u=>sag*(1-4*u*u/L/L)
  // 天板は長手の板3枚。弓なりに6つに折って並べる。
  for(let i=0;i<n;i++){
   const u=-L/2+L*(i+.5)/n,h=L/n,t=Math.atan2(bow(u+h/2)-bow(u-h/2),h)
   for(let k=0;k<3;k++){const [x,z]=at(u,(k-1)*depth/3+bow(u)-sag/2);kit.box(x,g+top-.023,z,h/Math.cos(t)+.004,.046,depth/3-.004,A+t,wood[k])}
  }
  // 脚は板2枚を「くの字」に寄せた形。開いた側が端を向く。
  for(const e of[-1,1])for(const f of[-1,1]){
   const a=e*(L/2-.17),b=e*(L/2-.64),p=at(a,f*.20+bow(a)-sag/2),q=at(b,f*.05+bow(b)-sag/2)
   kit.box((p[0]+q[0])/2,g+(top-.046)/2,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1]),top-.046,.042,Math.atan2(q[1]-p[1],q[0]-p[0]),leg[(f+1)/2])
  }
 }
 {// 小屋。黒い鉄骨の枠、ベージュの屋根布、西の側面はよしずの板
  const black=0x1c1d20,g=ground(-164,67.5),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  for(const [x,z]of hut)kit.box(x,g+roofY/2,z,.15,roofY,.15,.22,black)
  for(let i=0;i<4;i++)kit.strip(hut[i],hut[(i+1)%4],g+roofY-.14,g+roofY,.15,black)
  for(let i=1;i<5;i++)kit.strip(mix(hut[0],hut[3],i/5),mix(hut[1],hut[2],i/5),g+roofY-.12,g+roofY-.03,.07,black)
  // 屋根は5枚。継ぎ目を細く空ける。
  for(let i=0;i<5;i++){const s=i/5+.006,e=(i+1)/5-.006;kit.slab([mix(hut[0],hut[3],s),mix(hut[1],hut[2],s),mix(hut[1],hut[2],e),mix(hut[0],hut[3],e)],g+roofY+.002,g+roofY+.018,[0xd6cdb9,0xd1c7b2][i&1])}
  // よしず。縦の葦を束で並べ、4つの枠に入れる。
  const l=Math.hypot(hut[3][0]-hut[0][0],hut[3][1]-hut[0][1]),tone=[0xb58a5b,0xa87d50,0xc0966a,0x9c7348]
  for(let d=.10;d<l-.1;d+=.055){const m=t=>mix(hut[0],hut[3],t/l);kit.strip(m(d),m(d+.05),g+.12,g+roofY-.15,.02+.012*r(),tone[Math.floor(r()*4)])}
  for(let i=0;i<=4;i++){const p=mix(hut[0],hut[3],i/4);kit.box(p[0],g+roofY/2,p[1],.05,roofY-.1,.05,.08,black)}
  for(const y of[.10,.95,1.75])kit.strip(hut[0],hut[3],g+y,g+y+.035,.05,0x6f5337)
 }
 for(let i=0;i<11;i++){const [a,b]=westCurb,m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];kit.strip(m((i+.012)/11),m((i+.988)/11),-.03,.022,.12,0xb3b0af)}
 kit.end()
 {// 銀色の旗ざお。ポーランド館の前の3本は、元からある暗い竿を包む。
  const work=workbench(scene,light,'ポーランド館とオマーン館の旗ざお',-151,46,16,ground),steel=0xcdd0d2
  for(const [x,z,h=8.2]of[...poles,[...oman,5.95]]){const g=ground(x,z);work.pipe([x,g,z],[x,g+h,z],.066,steel,'鋼板',14);work.pipe([x,g,z],[x,g+.05,z],.13,steel,'鋼板',14);work.pipe([x,g+h,z],[x,g+h+.07,z],.075,steel,'鋼板',14)}
  work.box(oman[0]+.28,ground(...oman)+.17,oman[1]+.05,.34,.34,.34,.3,0xdfe1e2)
  work.end()
  const cloth=(k,[x,z],top=7.95)=>[k,x+.06,ground(x,z)+top,z+.03,1.2,.9,.3,1.05]
  scene.add(poleCloths(light,'ポーランド館とオマーン館の旗',[cloth('eu',poles[0]),cloth('pl',poles[1]),cloth('jp',poles[2]),cloth('om',oman,5.7)]))
 }
 // 植え床の手前は銀葉の下草、奥は低木
 plantRows(scene,light,ground,along([[-166.95,60.55],[-166.75,61.6],[-166.6,62.6]],1.3,.27,[['sage',.34,.24],['sage',.36,.30],['cover',.34,.22]],6101),'ポーランド館の小屋の前の銀葉')
 plantRows(scene,light,ground,along([[-166.6,62.5],[-166.85,64.5],[-167,66.2]],1.7,.44,[['shrub',.5,.62],['grass',.46,.7],['shrub',.46,.85],['reed',.42,.6]],6102),'ポーランド館の小屋の前の低木')
}
