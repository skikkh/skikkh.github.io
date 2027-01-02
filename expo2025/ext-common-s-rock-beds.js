// コモンズBの前の西の端、白い岩山の形の休憩所を囲む植え込み（S53）。丈0.6〜1.1mの細い草と、枝の間が透ける木。
// 根拠: 公式VR 60と62。撮影位置は、写真の草の端を植え込みの輪郭に重ねて解いた（60は差の平均0.3m）。
// 木は2地点の方位の交点か、測量の幹。写真に写らない南西側（X-195.5より西）の木は元のまま。株の並び、枝の数、樹種は近似。
import {plant} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {stool} from './ext-common-s-lawn-isle.js'
import {clump,whip} from './ext-common-s-clump.js'
const N=40,box=[-211,-179.8,-133.8,-119.2]
export const inBeds=(x,z)=>x>box[0]&&x<box[1]&&z>box[2]&&z<box[3]&&(x>-204.5||z>-132)
// 写真の木と方位か高さが合わない幹を外す。残すのは、写真に写らない幹だけ。
const kept=[[-186.875,-122.392],[-191.378,-122.964],[-192.293,-125.359],[-194.593,-125.445],[-195.334,-132.14]]
export const rockGone=(x,z)=>inBeds(x,z)&&x>-195.5&&!kept.some(k=>Math.hypot(k[0]-x,k[1]-z)<.05)
const hash=(u,v)=>(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0,near=t=>t.x<box[1]&&t.x+8>box[0]&&t.z<box[3]&&t.z+8>box[2]
export function rockCells(cells){
  for(const t of cells.values()){
    if(t.shadowOnly||!near(t))continue
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i
      if(!t.data[k]||!inBeds(x,z))continue
      if(t.grass)t.grass[i]=0
      const inner=t.interior??=new Uint8Array(N*N)
      t.data[k]=60<<2|3;t.data[k+1]=18+hash(Math.round(x*5),Math.round(z*5))%13;t.data[k+3]=20
      if(inner[i]!==2)inner[i]=1
    }
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!inBeds(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
const open=(count,spread,limbs,foot)=>(x,z,h)=>stool(x,z,h,count,spread,limbs,foot),bush=o=>(x,z,h)=>clump(Math.round(-x*100),h,o),single=o=>(x,z,h)=>whip(Math.round(-x*100),h,o)
// X, Z, 高さ, 形
export const trees=[
 [-183.25,-126.3,9,single({bare:.55,spread:1.2})],[-182.6,-123.9,6.2,open(2,.5,.6,.2)],[-182.17,-120.92,7.2,open(2,.7,.9,.2)],[-183.77,-121.51,6.2,open(2,.5,.7,.2)],
 [-186.75,-129.1,8.7,open(3,.8,.9,.24)],[-187.2,-127.8,7.3,open(2,.7,.7,.2)],[-183.5,-127.75,5.2,single({bare:.5,spread:.8})],[-182.75,-127.5,4.3,bush({stems:7,foot:.14,spread:.95,bare:.14})],
 [-193.63,-131.15,8,bush({stems:9,foot:.24,spread:1.3,bare:.2})],[-191.1,-130.95,7.8,bush({stems:7,foot:.16,spread:.85,bare:.1})],[-187.03,-130.69,3.7,bush({stems:6,foot:.1,spread:.7,bare:.2})],[-181.4,-125.2,3,single({bare:.42,spread:.6})],
 [-194.61,-128.54,9.5,open(2,.5,.6,.2)]]
export function rockTrees(scene,ground){
  trees.forEach(([x,z,h,form],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.03,z,name:'岩山の植え込みの木 '+(i+1),seed:777000+i,tree:()=>tree??=form(x,z,h),trim:null,dry:.12,warm:.15})})
}
export function rockRows(cells,ground){
  let s=53021;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,rows=[]
  const tiles=new Map();for(const t of cells.values())if(!t.shadowOnly&&near(t))tiles.set(t.x+','+t.z,t)
  const bed=(x,z)=>{const t=tiles.get(8*Math.floor(x/8)+','+8*Math.floor(z/8));return !!t&&inBeds(x,z)&&t.data[4*(Math.floor((x-t.x)*5)+N*Math.floor((z-t.z)*5))]===243}
  const fit=(x,z,m)=>bed(x,z)&&[[m,0],[-m,0],[0,m],[0,-m]].every(([i,j])=>bed(x+i,z+j))
  // 膝丈の草をすき間なく、その間から腰の丈の草を出す。丈はゆるく波打たせる。
  for(let v=0;box[2]+.44*v<box[3];v++)for(let u=0;box[0]+.5*u<box[1];u++){
    const x=box[0]+.5*(u+.5*(v%2))+(r()-.5)*.28,z=box[2]+.44*v+(r()-.5)*.28,p=r(),q=r(),w=r(),e=r()
    if(!fit(x,z,.14))continue
    const wave=.5+.25*Math.sin(x*1.3+z*.8)+.25*Math.sin(z*1.7-x*.5),tall=(u+v)%2===0
    rows.push(tall?[x,ground(x,z)-.03,z,.38+.14*q,.58+.56*(.7*wave+.3*p),w*6.283,.86+.22*e,.95+.12*q]:[x,ground(x,z)-.03,z,.32+.1*q,.34+.2*p,w*6.283,.86+.22*e,.95+.12*q])
  }
  return rows
}
export function rockBeds(scene,material,skyView,cells,ground,mobile){
  let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||Math.hypot(p.x+195,p.z+126.5)>110)return
      const rows=rockRows(cells,ground)
      beds=plantBeds(scene,material,skyView,[false,true].flatMap(k=>[-1,1].map(side=>({name:'岩山の植え込みの'+(k?'丈の草 ':'草 ')+(side<0?'西':'東'),kind:k?'sheaf':'lawn',rows:rows.filter(q=>(q[4]>=.55)===k&&(q[0]>-195.5)===side>0)}))),mobile,mobile?50:110)
    }
    beds(p)
  }
}
