// 電力館の前の広場の植え込み5つと、ポップアップステージ東外の前の土手（S59）。芝に膝丈の低木と丈のある草の束、細い幹の株立ち、縁の砂利。
// 根拠: 公式VR 131（会場の方位 = VRの向き − 12.6度）と139。床の輪郭と幹の場所は測量、丈と芝との割合は写真。株の並び、枝の数、樹種は近似。色は会場共通の手本のまま。
import {plant} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {stool} from './ext-common-s-lawn-isle.js'
import {gateBedCells,bedRows} from './ext-common-s-gate-beds.js'
import {plazaBenches,plazaShades,plazaMid} from './ext-electric-plaza-seats.js'
import {frontBank} from './outer-stage.js'
// 名前, X0, Z0, X1, Z1, 盛り土の高さ(m), 低木の割合, 低木が縁に沿う床か, 草の束の割合
export const beds=[['広場の南の島',361.5,-86.8,370,-78.8,.25,.42,0,.18],['広場の北の弧',357.5,-108.5,376,-100.6,.25,.5,0,.3],['舞台の南',379.4,-92.6,394.4,-85.4,.3,.45,0,.2],['舞台の北の弧',382,-105.6,402.6,-98.3,.3,.5,0,.25],['舞台の東',392.4,-102.2,413,-87.6,.35,.5,0,.25]]
export const bedOf=(x,z)=>beds.findIndex(b=>x>b[1]&&x<b[3]&&z>b[2]&&z<b[4])
const near=t=>t.x<414&&t.x+8>357&&t.z<-78&&t.z+8>-109,rad=Math.PI/180
const off=(x,z,[a,b,g],hx,hz,shift=0)=>{const c=Math.cos(g*rad),s=Math.sin(g*rad),u=(x-a)*c+(z-b)*s-shift,v=-(x-a)*s+(z-b)*c;return Math.hypot(Math.max(0,Math.abs(u)-hx),Math.max(0,Math.abs(v)-hz))}
export const clearOf=(x,z,w)=>plazaBenches.every(q=>off(x,z,q,.89,.2)>w)&&plazaShades.every(([a,b,,g])=>off(x,z,[a,b,g],.31,.56,.25)>w)&&off(x,z,plazaMid,.56,.56)>w
export const plot={beds,bedOf,near,clearOf,seed:59031,keepOff:()=>false}
export const electricCells=cells=>gateBedCells(cells,plot)
const twist=n=>{let s=n;return ()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296}
// 低木の一部を、写真に見える丈0.7〜1mの細くしなる草の束に替える。
export function plotRows(cells,ground,K=plot){
  const {beds}=K,r=twist(K.seed+46)
  return bedRows(cells,ground,K).map(({shrub,lawn},b)=>{const out={shrub:[],sheaf:[],lawn};for(const q of shrub)if(r()<beds[b][8]){const h=Math.min(1,q[4]*1.12+.05);out.sheaf.push([q[0],q[1],q[2],.26+.22*h,h,...q.slice(5)])}else out.shrub.push(q);return out})
}
// 舞台の前の土手。a は舞台の正面からの向き、r は舞台の中心からの距離。写真では土は見えず、低木と草が床の高さ近くまで茂る。
export function bankRows(){
  const r=twist(59113),out={shrub:[],sheaf:[]}
  for(let a=-1.3;a<1.08;a+=.06)for(let k=0;k<9;k++){
    const u=a+.05*r(),[,,,edge]=frontBank(u,0),d=5.2+(edge-5.3)*(k+r())/9,p=frontBank(u,d);if(!p[4]||r()>.94*d/8+.1)continue
    const t=(d-5.2)/(edge-5.3),h=(.34+.2*r())*(.85+.3*t),row=[p[0],p[1]-.04,p[2]]
    if(r()<.09)out.sheaf.push([...row,.34+.1*r(),Math.min(.95,h*1.4),r()*6.283,.86+.24*r(),.95+.12*r()]);else out.shrub.push([...row,.26+.12*r(),h,r()*6.283,.86+.24*r(),.95+.12*r()])
  }
  return out
}
// 測量の幹は、1つの株立ちの幹を何本もの木と数えている。1.7m以内をまとめ、細い幹が何本も立つ形へ置き直す。
export const thinned=(x,z)=>bedOf(x,z)>=0
export function regroup(rows){
  const out=[];for(const [x,z,h] of [...rows].sort((a,b)=>b[2]-a[2])){if(h<4.2)continue;const g=out.find(o=>Math.hypot(o[0]-x,o[1]-z)<1.7);if(g)g[3]++;else out.push([x,z,h,1])}
  return out
}
export function electricTrees(scene,rows,ground,label='電力館の前の広場の株立ち ',seed=591000){
  regroup(rows).forEach(([x,z,h,n],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.05,z,name:label+(i+1),seed:seed+i,tree:()=>tree??=stool(x,z,h,Math.min(4,1+n),.12*h,.85,.24),trim:null,dry:.15,warm:.15})})
}
export function electricBeds(scene,material,skyView,cells,ground,mobile){
  let show=null
  return p=>{
    if(!show){
      if(p.y>60||Math.hypot(p.x-385,p.z+94)>130)return
      const list=[],put=(name,o)=>{for(const [kind,word] of [['shrub','低木'],['sheaf','草の束'],['lawn','草']])if(o[kind]?.length)list.push({name:name+'の'+word,kind,rows:o[kind]})}
      plotRows(cells,ground).forEach((o,i)=>put(beds[i][0],o));put('東外の舞台の前の土手',bankRows())
      show=plantBeds(scene,material,skyView,list,mobile,mobile?45:100)
    }
    show(p)
  }
}
