// ノモの国の外階段の足元の丈のある草と、館の南の壁の脇の三角の草地（S58、区域Iの I16 の土の上）。ポーランド館の北西の幹1本の位置。
// 根拠: 公式VR 150（外階段の下に、丈約0.6〜0.8mの細くしなる草が縁まで茂る）と149（三角の草地）。立ち位置は区域Iが解いた値。株の並び、草の種類は近似。色は会場共通の手本のまま。
import {plant} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {cone} from './ext-common-s-gaps.js'
import {gateBedCells} from './ext-common-s-gate-beds.js'
export const stairBed=[[483.1,35.2],[485.3,35.2],[485.3,40.2],[484.6,41.1],[483.1,41.1]],corner=[[488.5,48.35],[490.6,45.8],[493.7,45.8],[493.7,48.35]]
// 輪郭の内側なら縁までの距離、外なら負の値
export function depth(L,x,z){
  let c=false,d=1e9
  for(let i=0,j=L.length-1;i<L.length;j=i++){
    const [a,b]=L[i],[u,v]=L[j],p=u-a,q=v-b,t=Math.max(0,Math.min(1,((x-a)*p+(z-b)*q)/(p*p+q*q)))
    if(b>z!==v>z&&x<p*(z-b)/q+a)c=!c
    d=Math.min(d,Math.hypot(x-a-p*t,z-b-q*t))
  }
  return c?d:-d
}
export function footRows(ground){
  let s=58021;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out={sheaf:[],lawn:[]}
  const fill=(L,step,edge,put)=>{
    const X=L.map(p=>p[0]),Z=L.map(p=>p[1])
    for(let x=Math.min(...X);x<Math.max(...X);x+=step)for(let z=Math.min(...Z);z<Math.max(...Z);z+=step){
      const u=x+step*r(),v=z+step*r(),e=depth(L,u,v);if(e>edge)put(u,ground(u,v)-.02,v,e)
    }
  }
  const tail=()=>[r()*6.283,.86+.24*r(),.95+.12*r()]
  fill(stairBed,.34,.12,(x,y,z,e)=>{const near=Math.min(1,.62+e*.55);out.sheaf.push([x,y,z,(.34+.1*r())*near,(.62+.2*r())*near,...tail()])})
  fill(corner,.27,.1,(x,y,z)=>{out.lawn.push([x,y,z,.24+.08*r(),.11+.1*r(),...tail()])})
  return out
}
export function nomoFoot(scene,material,skyView,ground,mobile){
  let show=null
  return p=>{
    if(!show){
      if(p.y>60||Math.hypot(p.x-487,p.z-42)>90)return
      const rows=footRows(ground);show=plantBeds(scene,material,skyView,[{name:'ノモの国の外階段の足元の草',kind:'sheaf',rows:rows.sheaf},{name:'ノモの国の南の三角の草',kind:'lawn',rows:rows.lawn}],mobile,mobile?45:90)
    }
    show(p)
  }
}
// 三角の草地の木。写真（149の方位307.8度、150の20.9度）では、丈約6.3mの細い円錐形が1本だけ立つ。測量から起こした株立ち3本と入れ替える。葉の種類は近似。
export const cornerTree=[490.9,46.3,6.3,1.05]
export const cornerGone=(x,z)=>x>490&&x<493&&z>45&&z<46.6
export function footTree(scene,ground){const [x,z,h,w]=cornerTree;let tree;plant(scene,{x,y:ground(x,z)-.03,z,name:'ノモの国の南の三角の木',seed:790058,tree:()=>tree??=cone(790058,h,w),trim:null,dry:.15,warm:.12})}
// 測量は、木の低い枝を丈1mの茂みと読んだ。写真では短い芝だけなので、芝の升に直す。
export const cornerPlot={beds:[['ノモの国の南の三角',489.6,45.4,494,48.4,.05,0]],bedOf:(x,z)=>x>489.6&&x<494&&z>45.4&&z<48.4?0:-1,near:t=>t.x<494&&t.x+8>489&&t.z<49&&t.z+8>45,keepOff:()=>false}
export const cornerCells=cells=>gateBedCells(cells,cornerPlot)
// ポーランド館の北西の小屋（F17）の柱の手前に出ていた幹を、写真（公式VR 876）どおり小屋の西の側面より西へ寄せる。
export const besideHut=row=>row[0]===-165.34&&row[1]===63.165?[row[0]-.7,...row.slice(1)]:row
