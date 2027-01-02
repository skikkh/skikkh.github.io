// くら寿司の隣の三角の植え床と、セルビア館とベルギー館の間の芝の小島（S51）。
// 三角: 木・若木・低木の並びは公式VR 269、細長い形と緑のむらは大阪市の2025年の空中写真。位置は、前からある立方体の腰掛けの列（測量）の内側に合わせた。
// 小島: 公式VR 554（足元は刈った芝、株立ちが3つと、まっすぐな木が1本）。輪郭は会場の植え床のデータと空中写真、木の位置は測量の幹と写真の方位。
// モナコ館の円筒棟の前の木: 公式VR 905（秋、緑の葉が丸く茂る）。位置は測量の幹、高さは写真の円筒棟に対する比。元は春先の、枝だけの形だった。
// 色は新しく決めていない。株1つずつの並び、枝の数、樹種は近似。
import {plant,commonTree} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {within,stool} from './ext-common-s-lawn-isle.js'
import {clump,whip} from './ext-common-s-clump.js'
const N=40
export const wedge=[[-722.6,-562.2],[-721.63,-562.39],[-714.7,-559.5],[-707.16,-555.96],[-704.35,-554.66],[-704.02,-554.12],[-706.72,-551.6],[-707.26,-551.49],[-710.4,-553.6],[-716.4,-557.7],[-721.2,-560.6]]
export const lawn=[[-262.5,-145.83],[-258.5,-144.9],[-258.1,-144.2],[-259.3,-141],[-261.67,-139.67],[-264.3,-137.67],[-265.75,-138.2],[-265.5,-139.67],[-262.8,-142.5]]
export const inset=(L,x,z)=>{let d=99;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[j],u=L[i][0]-a,v=L[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}return d}
const noise=(x,z)=>.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
// 三角の升。株の間は低い芝にして、地肌だけの面を残さない。
export function wedgePlot(cells,key){
  for(let v=-2812;v<-2757;v++)for(let u=-3614;u<-3520;u++){
    const x=u/5+.1,z=v/5+.1;if(!within(wedge,x,z))continue
    const a=Math.floor(u/N),b=Math.floor(v/N),id=key(a,b);let t=cells.get(id)
    if(!t||t.shadowOnly){t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:t?.contact??new Uint8Array(1600),interior:new Uint8Array(1600)};cells.set(id,t)}
    const i=u-a*N+N*(v-b*N),k=4*i;if(t.data[k]||t.data[k+2]||t.interior?.[i]===2)continue
    const d=inset(wedge,x,z),g=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0
    t.data[k]=60<<2|3;t.data[k+1]=Math.round(13+11*noise(x,z)*(.55+.45*(g%97)/96));t.data[k+2]=Math.round(6*Math.min(1,d/.6));t.data[k+3]=Math.min(20,Math.max(4,Math.round(100*d)))
    ;(t.interior??=new Uint8Array(1600))[i]=1
  }
}
// 輪郭のすぐ外に続く升も同じ島。隣の島とは通路で離れている。
export const mown=(x,z)=>within(lawn,x,z)||inset(lawn,x,z)<.9
// 小島の升。元の丈のある草と低木を、刈った芝に替える。
export function lawnPlot(cells){
  for(const t of cells.values()){
    if(t.shadowOnly||t.x+8<-267||t.x>-257||t.z+8<-147||t.z>-136)continue
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i
      if(!t.data[k]||!mown(x,z))continue
      if(t.grass)t.grass[i]=0
      const g=(Math.imul(Math.round(x*5),73856093)^Math.imul(Math.round(z*5),19349663))>>>0
      t.data[k]=60<<2|3;t.data[k+1]=Math.round(9+9*noise(x,z)*(.55+.45*(g%97)/96));t.data[k+3]=20
      const inner=t.interior??=new Uint8Array(N*N);if(inner[i]!==2)inner[i]=1
    }
    // 測量から起こした1株ずつの低木も外す。
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!mown(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
export const lawnCleared=(x,z)=>x<-258&&x>-266&&z<-137&&z>-146&&within(lawn,x,z)
// 名前, X, Z, 高さ, 形
export const trees=[
 ['くら寿司の隣の株立ち',-709.1,-554.8,5.9,(x,z,h)=>clump(775100,h,{stems:10,foot:.24,spread:1.05,bare:.2})],
 ['くら寿司の隣の若木',-709.9,-556.35,1.1,(x,z,h)=>whip(775101,h,{bare:.2,spread:.22})],
 ['セルビア館の前の株立ち',-262.15,-145,12,(x,z,h)=>stool(x,z,h,3,.75,.75,.24)],
 ['セルビア館の前のまっすぐな木',-261.29,-142.54,11,(x,z,h)=>commonTree(x,z,h,.8,h*.0125)],
 ['セルビア館の前のよく茂った株立ち',-264.2,-139.95,5.2,(x,z,h)=>clump(775104,h,{stems:8,foot:.24,spread:1.35,bare:.28})],
 ['セルビア館の前の細い株立ち',-264.95,-138.75,8.5,(x,z,h)=>stool(x,z,h,3,.7,.6,.2)],
 ['モナコ館の円筒棟の前の木',31.09,-242.02,5.1,(x,z,h)=>clump(775106,h,{stems:18,foot:.09,spread:1.25,bare:.26})]]
export function plotTrees(scene,ground){
  trees.forEach(([name,x,z,h,form],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.03,z,name,seed:775100+i,tree:()=>tree??=form(x,z,h),trim:null,dry:.12,warm:.15})})
}
// 三角の低木と草。広い側と木の周りは詰めて植え、細い尾の側は空中写真の緑の塊に寄せる。
const lumps=[[-712.5,-556.4,1.5],[-715.7,-558.5,1.2],[-718.7,-560.1,1.3]]
export function wedgeRows(ground){
  let s=51077;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,shrub=[],grass=[]
  for(let v=0;v<30;v++)for(let u=0;u<48;u++){
    const X=-722.8+.4*(u+.5*(v%2))+(r()-.5)*.24,Z=-562.6+.38*v+(r()-.5)*.24,d=within(wedge,X,Z)?inset(wedge,X,Z):0,p=r(),q=r(),w=r(),e=r(),f=r()
    if(d<.2||Math.hypot(X+709.1,Z+554.8)<.38)continue
    const full=X>-711.2?1:Math.max(0,...lumps.map(([a,b,c])=>1-Math.hypot(X-a,Z-b)/c)),edge=Math.min(1,.62+d*.5)
    if(p<.25+.72*Math.min(1,full*1.6)){const tall=(.36+.2*q)*edge;shrub.push([X,ground(X,Z)-.02,Z,Math.min(d+.06,.22+.09*w),tall,e*6.283,.86+.24*f,.95+.12*q])}
    else grass.push([X,ground(X,Z)-.02,Z,Math.min(d+.06,.22+.08*w),(.26+.16*q)*edge,e*6.283,.86+.24*f,.95+.12*q])
  }
  return {shrub,grass}
}
export function wedgeBeds(scene,material,skyView,ground,mobile){
  let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||Math.hypot(p.x+712,p.z+557)>130)return
      const {shrub,grass}=wedgeRows(ground)
      beds=plantBeds(scene,material,skyView,[{name:'くら寿司の隣の低木',kind:'shrub',rows:shrub},{name:'くら寿司の隣の草',kind:'grass',rows:grass}],mobile,mobile?60:120)
    }
    beds(p)
  }
}
