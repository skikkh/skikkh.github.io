// コモンズBの前の植え込み4つ（S52）。葉の広い低木を、細い草の茂みと、幹の間が透ける木に替える。東から2つ目の島はS46。
// 根拠: 公式VR 62〜65と68。撮影位置は、床を真上に起こした画の植え込みの端を、会場の輪郭に重ねて解いた。
// 木は、写真の方位と合う測量の幹（grove.json）か、2地点の方位の交点。草の束の位置も同じ。株1つずつの並び、枝の数、樹種は近似。
// 色は新しく決めていない。
import {plant} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {stool} from './ext-common-s-lawn-isle.js'
import {clump} from './ext-common-s-clump.js'
const N=40
// 島を囲む範囲 [X始, X終, Z始, Z終]。中の植え床は1つずつ。
export const zones=[[-171.2,-157.4,-124.7,-115.5],[-157.4,-148.3,-122.4,-118],[-147.1,-133.4,-121.8,-114.6],[-115,-94.5,-121.4,-110.8]]
export const inIsles=(x,z)=>zones.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
// 63番: 西から2つ目の島の東の端は、草の無い土。
export const bare=(x,z)=>Math.hypot((x+149.75)/1.25,(z+120.5)/1)<1
const hash=(u,v)=>(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0
export function isleCells(cells){
  for(const t of cells.values()){
    if(t.shadowOnly||!zones.some(([a,b,c,d])=>t.x<b&&t.x+8>a&&t.z<d&&t.z+8>c))continue
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i
      if(!t.data[k]||!inIsles(x,z))continue
      if(t.grass)t.grass[i]=0
      const inner=t.interior??=new Uint8Array(N*N)
      if(bare(x,z)){t.data[k]=4;t.data[k+1]=0;continue}
      t.data[k]=60<<2|3;t.data[k+1]=Math.round(15+13*(.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6))*(.55+.45*(hash(Math.round(x*5),Math.round(z*5))%97)/96));t.data[k+3]=20
      if(inner[i]!==2)inner[i]=1
    }
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!inIsles(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
// X, Z, 高さ, 形
const open=(count,spread,limbs,foot)=>(x,z,h)=>stool(x,z,h,count,spread,limbs,foot),bush=o=>(x,z,h)=>clump(Math.round(-x*100),h,o)
export const trees=[
 // 西の島（62番）
 [-167.9,-120.9,7.8,open(3,.9,.95,.22)],[-162.6,-119.6,8,open(3,.85,.8,.24)],[-164.6,-122.3,8.2,open(2,.6,.7,.3)],[-165.6,-118.9,4,bush({stems:9,foot:.2,spread:1.05,bare:.12})],
 // その東（63番）
 [-150.86,-120.61,6.5,open(3,1.3,1.15,.16)],[-153.76,-119.89,7.4,open(4,1.2,1,.2)],[-155.77,-120.88,3.5,bush({stems:9,foot:.12,spread:.85,bare:.14})],
 // 真ん中（63番と64番）
 [-137.55,-119.19,7.4,open(4,1.3,1,.22)],[-145.7,-116.8,7,bush({stems:9,foot:.24,spread:1.25,bare:.14})],[-140.4,-116,4.3,open(2,.45,.6,.14)],[-134.85,-119.11,1.7,bush({stems:5,foot:.08,spread:.5,bare:.3})],
 // 東の島（65番と68番）
 [-113.04,-116.75,8.5,open(2,.5,.7,.24)],[-110.54,-116.66,7.3,open(2,.8,1.1,.16)],[-106.85,-114.9,8,open(3,.9,.8,.24)],[-104.5,-114.2,5.2,bush({stems:9,foot:.16,spread:1.1,bare:.2})],[-103.44,-115.8,8.4,open(2,.7,.8,.2)],[-100.3,-116.9,8.8,open(1,0,.9,0)],[-96.55,-118.9,7.5,open(2,.6,.7,.2)],[-97.6,-117.2,7,open(1,0,.8,0)]]
export function isleBTrees(scene,ground){
  trees.forEach(([x,z,h,form],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.03,z,name:'コモンズBの前の木 '+(i+1),seed:776000+i,tree:()=>tree??=form(x,z,h),trim:null,dry:.12,warm:.15})})
}
// 丈の高い草の束 [X, Z, 半径, 丈, 株の数]
export const sheaves=[[-113.4,-114.95,.55,1.45,15],[-112.55,-114.95,.55,1.4,12],[-111.7,-115.2,.45,1.05,8],[-108.7,-116.2,.7,1.25,14],[-107.8,-116.1,.4,.9,6],[-99.4,-115.4,.6,.9,9],[-169.2,-121.2,.3,.7,4],[-168.7,-122,.35,.75,5],[-141.4,-118.6,.35,.6,5],[-134.9,-118.3,.35,.75,5],[-144.6,-117.9,.4,.6,6]]
// 全面の細い草。升のある所だけに、約0.5mおきに置く。
export function isleBRows(cells,ground){
  let s=52021;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,rows=[]
  const tiles=new Map();for(const t of cells.values())if(!t.shadowOnly&&zones.some(([a,b,c,d])=>t.x<b&&t.x+8>a&&t.z<d&&t.z+8>c))tiles.set(t.x+','+t.z,t)
  const bed=(x,z)=>{const t=tiles.get(8*Math.floor(x/8)+','+8*Math.floor(z/8));return !!t&&t.data[4*(Math.floor((x-t.x)*5)+N*Math.floor((z-t.z)*5))]===243}
  for(const [a,b,c,d] of zones)for(let v=0;c+.46*v<d;v++)for(let u=0;a+.52*u<b;u++){
    const x=a+.52*(u+.5*(v%2))+(r()-.5)*.3,z=c+.46*v+(r()-.5)*.3,p=r(),q=r(),w=r(),e=r()
    if(!inIsles(x,z)||![[0,0],[.16,0],[-.16,0],[0,.16],[0,-.16]].every(([i,j])=>bed(x+i,z+j)))continue
    rows.push([x,ground(x,z)-.03,z,.27+.1*q,.27+.17*p,w*6.283,.86+.24*e,.95+.12*q])
  }
  for(const [x,z,w,h,n] of sheaves)for(let i=0;i<n;i++){
    const a=i*2.39996+r(),q=w*Math.sqrt((i+.4)/n),X=x+q*Math.cos(a),Z=z+q*Math.sin(a),tall=h*(.72+.32*r())
    rows.push([X,ground(X,Z)-.02,Z,.3+.24*tall*r(),tall,r()*6.283,.86+.2*r(),.95+.1*r()])
  }
  return rows
}
export function isleBBeds(scene,material,skyView,cells,ground,mobile){
  let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||zones.every(([a,b,c,d])=>Math.hypot(p.x-(a+b)/2,p.z-(c+d)/2)>110))return
      const rows=isleBRows(cells,ground)
      const near=k=>zones.map(([a,b],i)=>({name:'コモンズBの前の'+(k?'草の束 ':'草 ')+(i+1),kind:k?'sheaf':'lawn',rows:rows.filter(q=>q[0]>=a&&q[0]<b&&(q[4]>.45)===k)}))
      beds=plantBeds(scene,material,skyView,[...near(false),...near(true)],mobile,mobile?60:120)
    }
    beds(p)
  }
}
