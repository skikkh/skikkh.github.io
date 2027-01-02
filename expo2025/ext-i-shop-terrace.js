// 東ゲートの店舗棟の前の休み場。木の卓、合板の二人掛け、黒い柱の白い傘。形は共通部品P（P02・P06）のまま、置き場所だけを決める。区域I。
// 傘4張と卓の並びは大阪市の2025年の空中写真、列の数と卓2台つなぎは公式VR 150番と151番から。誤差は約0.6m。
import {workbench} from './facility-kit.js'
import {tableParts} from './ext-common-p-table.js'
import {parasols} from './ext-common-p-parasol.js'
import {ramps,long,outer} from './ext-i-shop-ramps.js'
const O=[463.044,29.692],c=-.20456953,s=-.97885204
export const place=(u,v)=>[O[0]+u*c-v*s,O[1]+u*s+v*c]
const along=Math.atan2(s,c),out=along+Math.PI/2,mid=5.95
// 卓の列の u。1列は卓2台で長さ2.52m、両側に二人掛けが2台ずつ。
const shift=u=>u===3.7?.55:0
export const rows=[13.55,8.80,3.7,-19.1,-23.1,-25.6,-29.5,-33.4,-36.0]
// 傘の u と v、一辺3.0m（空中写真）。
export const shades=[[11.2,5.85],[6.6,6.05],[-27.55,5.95],[-31.45,6.05]]
export const desks=rows.flatMap(u=>[-.63,.63].map(d=>[...place(u,mid+shift(u)+d),along]))
export const stools=rows.flatMap(u=>[-1,1].flatMap(k=>[-.63,.63].map(d=>[...place(u+k*.68,mid+shift(u)+d),k>0?out:out+Math.PI])))
// 階段の前の列だけは、下り口を空けて0.55m通り側。
const box=(x,z,a,u,v)=>{const C=Math.cos(a),S=Math.sin(a);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*C-q*S,z+p*S+q*C])}
export const shopTerraceBlocks=[...desks.map(([x,z,a])=>({points:box(x,z,a,.44,.63),h:.74})),...stools.map(([x,z,a])=>({points:box(x,z,a,.545,.2),h:.43})),
 ...shades.map(([u,v])=>({points:box(...place(u,v),along,.56,.56),h:.4})),
 ...ramps.map(([low,way])=>({points:box(...place(low+way*long/2,(4.1+outer)/2),along,long/2,(outer-4.1)/2),h:1.3}))]
export function shopTerrace(scene,light,ground){
  for(const [name,near]of [['北',u=>u>-5],['南',u=>u<-5]]){
    const [X,Z]=place(near(0)?8.5:-28,mid),set=workbench(scene,light,`店舗棟の前の休み場（${name}）`,X,Z,13,ground).end()
    const own=list=>list.filter(([x,z])=>near((x-O[0])*c+(z-O[1])*s)).map(([x,z,a])=>[x-X,ground(x,z),z-Z,a])
    tableParts(set.group,light,'desk',own(desks),`店舗棟の前・木の卓（${name}）`)
    tableParts(set.group,light,'stool',own(stools),`店舗棟の前・合板の二人掛け（${name}）`)
    const spots=own(shades.map(([u,v])=>[...place(u,v),along]))
    parasols(set.group,light,'midtop',spots.map(p=>[...p,.645,.80]),`店舗棟の前・白い傘の布（${name}）`)
    parasols(set.group,light,'post',spots,`店舗棟の前・傘の柱と重し（${name}）`)
  }
}
