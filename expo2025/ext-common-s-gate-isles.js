// 公式ストアの前の植え床2つ（北西と西）と、ノモの国の入口の鉢12個の草木（S56）。
// 植え床の根拠: 公式VR 155と156。立ち位置は傘と長椅子の件（P29）で解いた値。会場の方位 = VRの向き + 134.4度。長椅子5台と幹3本の方位で確かめた。
// どちらも低い芝の盛り土に、株立ちの木と、所々の低木。写真に写らない側の低木と草は足していない。株の並び、枝の数、樹種は近似。
// 鉢の根拠: 公式VR 153（正面）と152（裏）。輪の中に植え床は無いので、測量が鉢を植え床と読んだ升は舗装へ戻す。
// 色は新しく決めていない。芝、低木、草、木は会場共通の手本。
import {plant,commonTree} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {stool} from './ext-common-s-lawn-isle.js'
import {clump,whip} from './ext-common-s-clump.js'
import {pots} from './ext-i-nomo-yard.js'
const N=40
const store=(x,z)=>x>546&&x<559.8&&z>-86.7&&z<-71.4&&(z>-84.6||x>552.9),west=(x,z)=>x>534.7&&x<553.3&&z>-63.2&&z<-44
export const inGate=(x,z)=>store(x,z)||west(x,z)
export const gateGone=(x,z)=>inGate(x,z)
// 盛り土の背の線 [X,Z]、裾までの距離、頂の高さ（m）
const ridges=[[[[549.3,-73.8],[550.2,-76.6],[554,-79],[556.2,-82.4],[555.6,-85.2]],3.1,.46],[[[550.6,-61],[545.4,-58.4],[541.6,-54.4],[539.4,-50],[537.2,-45.6]],2.7,.70]]
export function mound(x,z){
  let best=0
  for(const [L,wide,top] of ridges)for(let i=1;i<L.length;i++){
    const [a,b]=L[i-1],u=L[i][0]-a,v=L[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v))),s=1-Math.hypot(x-a-u*t,z-b-v*t)/wide
    if(s>0)best=Math.max(best,top*s*s*(3-2*s))
  }
  return best
}
const near=t=>t.x<560&&t.x+8>534&&t.z<-44&&t.z+8>-87
export function gateCells(cells){
  const hit=[...cells.values()].filter(t=>!t.shadowOnly&&near(t)),tiles=new Map(hit.map(t=>[t.x+','+t.z,t]))
  const filled=(u,v)=>{const t=tiles.get(8*Math.floor(u/N)+','+8*Math.floor(v/N));return !!t&&t.data[4*(u-t.x*5+N*(v-t.z*5))]>0}
  // 幹の跡などで抜けた小さな穴（1.6m2まで）も芝にする。
  const seen=new Set(),code=(u,v)=>(u+4096)*8192+v+4096
  for(let u=2673;u<2800;u++)for(let v=-434;v<-219;v++){
    if(seen.has(code(u,v))||filled(u,v)||!inGate(u/5+.1,v/5+.1))continue
    const hole=[[u,v]];seen.add(code(u,v));let inside=true
    for(let i=0;i<hole.length&&hole.length<800;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=hole[i][0]+a,z=hole[i][1]+b;if(filled(x,z)||seen.has(code(x,z)))continue;seen.add(code(x,z));if(!inGate(x/5+.1,z/5+.1))inside=false;else hole.push([x,z])}
    if(inside&&hole.length<=40)for(const [x,z] of hole){const t=tiles.get(8*Math.floor(x/N)+','+8*Math.floor(z/N));if(t)t.data[4*(x-t.x*5+N*(z-t.z*5))]=1}
  }
  // 縁からの升の数。1から順に内側へ広げる。
  const depth=new Map(),id=(u,v)=>(u+4096)*8192+v+4096,ring=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];let front=[]
  for(const t of hit)for(let i=0;i<N*N;i++){const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N);if(t.data[4*i]&&inGate(u/5+.1,v/5+.1)&&ring.some(([a,b])=>!filled(u+a,v+b))){depth.set(id(u,v),1);front.push([u,v])}}
  for(let d=2;d<9;d++){const next=[];for(const [u,v] of front)for(const [a,b] of ring)if(filled(u+a,v+b)&&!depth.has(id(u+a,v+b))){depth.set(id(u+a,v+b),d);next.push([u+a,v+b])}front=next}
  for(const t of hit){
    for(let i=0;i<N*N;i++){
      const u=t.x*5+i%N,v=t.z*5+Math.floor(i/N),x=u/5+.1,z=v/5+.1,k=4*i
      if(!t.data[k]||!inGate(x,z))continue
      // 縁へ向かって土を下げ、舗装との間に段を作らない。
      const edge=depth.get(id(u,v))??9
      const g=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0,f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
      if(t.grass)t.grass[i]=0
      const inner=t.interior??=new Uint8Array(N*N)
      t.data[k]=60<<2|3;t.data[k+1]=Math.round(9+10*f*(.55+.45*(g%97)/96));t.data[k+2]=Math.round(100*Math.min(mound(x,z),edge<9?.03+.085*(edge-1):9));t.data[k+3]=20
      if(inner[i]!==2)inner[i]=1
    }
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!inGate(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
const open=(count,spread,limbs,foot)=>(x,z,h)=>stool(x,z,h,count,spread,limbs,foot),bush=o=>(x,z,h)=>clump(Math.round(x*100),h,o),thin=o=>(x,z,h)=>whip(Math.round(x*100),h,o),big=(limbs,d)=>(x,z,h)=>commonTree(x,z,h,limbs,d)
// X, Z, 高さ, 形
export const trees=[
 [547.4,-74.1,6.3,open(4,.9,.8,.22)],[549.2,-75.2,7.4,open(2,.6,.8,.2)],[550,-75.3,8.3,open(3,.8,1,.24)],[549.4,-76.7,7.6,open(3,1.2,.9,.26)],[552.1,-76.1,5.4,thin({bare:.34,spread:.7})],
 [555.36,-79.4,7.4,big(1.7,.16)],[554.82,-85.3,6.5,big(1.4,.17)],[557.1,-83.8,6.1,big(1.2,.13)],[553.2,-83.1,5.8,open(4,.8,.6,.24)],
 [539.85,-52.3,7.4,open(2,.7,1.1,.2)],[539.2,-55.3,7,open(6,1.5,.9,.24)],[540.5,-57,7.6,big(1.4,.14)],[544.3,-54.3,7.6,big(1.6,.15)],[544.45,-57.1,6.9,big(1.9,.19)],[546.9,-60.1,7.2,big(1.2,.11)],[548.8,-60.1,6.7,big(1.4,.14)],[551.6,-60.95,6.8,big(2.1,.2)]]
// 茂み [X, Z, 半径, 丈, 株の数, 種類]
export const clusters=[
 [550.5,-76.4,.55,1.2,10,'shrub'],[550.9,-77.2,.6,1.3,10,'shrub'],[551.8,-76.8,.55,1.9,11,'shrub'],[552.6,-76.3,.45,.85,8,'shrub'],[551.9,-75.3,.4,.6,5,'shrub'],[556.7,-83.4,.75,1.15,12,'shrub'],[555.9,-82.5,.5,.5,6,'shrub'],[554.1,-84.7,.5,.65,7,'shrub'],
 [548.9,-74.4,.5,.5,9,'lawn'],[554.4,-80.7,.6,.5,12,'lawn'],[553.8,-77.4,.45,.35,8,'lawn'],[553.6,-79.6,.5,.42,9,'lawn'],
 [541.25,-51.5,.6,.95,13,'shrub'],[539.6,-50,.42,.45,6,'shrub'],[538.85,-49.2,.45,.5,6,'shrub'],[542.2,-52.8,.5,.55,8,'shrub'],[542.85,-53.55,.6,.8,11,'shrub'],[545.4,-55.3,.42,.5,6,'shrub'],[546.1,-56.1,.72,.95,15,'shrub'],
 [551.5,-60.1,.6,.65,16,'lawn'],[540.6,-51.6,.35,.5,6,'lawn'],[543.6,-55.6,.45,.35,8,'lawn'],[547.4,-58.6,.5,.4,9,'lawn']]
const twist=n=>{let s=n;return ()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296}
export function gateRows(cells,ground){
  const r=twist(56021),out={shrub:[],lawn:[]}
  const tiles=new Map();for(const t of cells.values())if(!t.shadowOnly&&near(t))tiles.set(t.x+','+t.z,t)
  // ground は盛り土の高さを含む（gateCells の後に呼ぶ）。植え床の外へ出る株は置かない。
  const at=(x,z)=>{const t=tiles.get(8*Math.floor(x/8)+','+8*Math.floor(z/8));if(!t)return false;const k=4*(Math.floor((x-t.x)*5)+N*Math.floor((z-t.z)*5));return t.data[k]===243}
  for(const [x,z,w,h,n,kind] of clusters)for(let i=0;i<n;i++){
    const a=i*2.39996+r(),q=w*Math.sqrt((i+.4)/n),X=x+q*Math.cos(a),Z=z+q*Math.sin(a),tall=h*(1-.35*(q/w)**2)*(.8+.3*r()),inside=at(X,Z),wide=kind==='shrub'?Math.min(.46,.2+.22*tall)*(.85+.3*r()):.3+.2*tall*r(),turn=r()*6.283,v=.86+.24*r(),hue=.95+.12*r()
    if(inside)out[kind].push([X,ground(X,Z)-.03,Z,wide,tall,turn,v,hue])
  }
  return out
}
// 鉢の草木。pots の順に [低木の数, 低木の丈, 草の数, 草の丈, 細い木の高さ]。高さは土の面から。
export const potPlants=[[1,.6,2,.45,1.35],[1,.45,3,.5,.9],[3,.95,1,.4,1.2],[2,.8,1,.4,1.1],[1,.25,2,.28,0],[1,.3,2,.4,1.45],[1,.22,0,0,.95],[1,.5,3,.5,.85],[3,.85,1,.4,1.15],[2,.6,2,.5,0],[1,.5,2,.4,0],[1,.5,2,.4,0],
 // 輪の南側の10鉢。152と157に写る低い茂みに合わせた（東の6鉢は空中写真の緑の輪からの推定）
 [2,.45,1,.35,0],[2,.5,2,.4,0],[2,.45,2,.4,0],[3,.7,1,.4,1.1],[2,.6,2,.4,0],[3,.7,1,.4,1.0],[2,.5,2,.4,0],[2,.6,2,.4,0],[3,.7,1,.4,.9],[2,.6,2,.45,0]]
export function potRows(ground){
  const r=twist(56077),out={shrub:[],lawn:[]}
  pots.forEach(([x,z,,w,h],i)=>{
    const [a,b,c,d]=potPlants[i],y=(ground(x,z)||0)+h-.1,put=(kind,n,tall)=>{for(let k=0;k<n;k++){const t=k*2.39996+r()*2,q=n>1?w*.2*Math.sqrt((k+.5)/n):0,H=tall*(.8+.3*r());out[kind].push([x+q*Math.cos(t),y,z+q*Math.sin(t),kind==='shrub'?.16+.2*H*(.9+.3*r()):.2+.12*r(),H,r()*6.283,.86+.2*r(),.95+.12*r()])}}
    put('shrub',a,b);put('lawn',c,d)
  })
  return out
}
export function gateTrees(scene,ground){
  trees.forEach(([x,z,h,form],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.05,z,name:'公式ストアの前の木 '+(i+1),seed:780000+i,tree:()=>tree??=form(x,z,h),trim:null,dry:.12,warm:.15})})
  pots.forEach(([x,z,,,h],i)=>{const tall=potPlants[i][4];if(!tall)return;let tree;plant(scene,{x,y:(ground(x,z)||0)+h-.1,z,name:'ノモの国の鉢の細い木 '+(i+1),seed:780100+i,tree:()=>tree??=clump(780100+i,tall,{stems:3,foot:.05,spread:.3,bare:.5}),trim:null,dry:.12,warm:.15})})
}
// 鉢の輪の中の升を舗装へ戻す。
export const potFloor=[491.9,-27.9,495.95,-23.3]
export function clearPots(cells){
  const [x0,z0,x1,z1]=potFloor
  for(const t of cells.values()){
    if(t.x+8<=x0||t.x>=x1||t.z+8<=z0||t.z>=z1)continue
    const off=[]
    for(let k=0;k<N*N;k++){const x=t.x+.2*(k%N)+.1,z=t.z+.2*(k/N|0)+.1;if(t.data[4*k]&&x>x0&&x<x1&&z>z0&&z<z1)off.push(k)}
    if(off.length)t.repave=[...(t.repave??[]),...off]
  }
}
export function gateBeds(scene,material,skyView,cells,ground,mobile){
  let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||Math.hypot(p.x-530,p.z+55)>130)return
      const a=gateRows(cells,ground),b=potRows(ground),list=[]
      for(const [name,test] of [['公式ストアの北西',q=>q[2]<-70],['公式ストアの西',q=>q[2]>-70]])for(const kind of ['shrub','lawn'])list.push({name:name+'の植え床の'+(kind==='shrub'?'低木':'草'),kind,rows:a[kind].filter(test)})
      for(const kind of ['shrub','lawn'])list.push({name:'ノモの国の鉢の'+(kind==='shrub'?'低木':'草'),kind,rows:b[kind]})
      beds=plantBeds(scene,material,skyView,list,mobile,mobile?50:110)
    }
    beds(p)
  }
}
