// 棟84の共用階段と2階2店の入口。convenience-water-shell.js の entry と upstairs だけが使う。
// 部品の順: 1階の戸と階段 → 2階の広間 → 水空 → 近畿大学水産研究所。印刷面は店Pの1枚の残りに収める。
import {stairs,openDoors,hall} from './b84-dining-stair.js?v=230a'
import {suikuuRooms,leftMullions,rearMullions} from './b84-dining-suikuu.js?v=230a'
import {kindaiRooms} from './b84-dining-kindai.js?v=074477f0fe'
import {left,rear} from './b84-dining-plan.js?v=230a'
import {sheetCells} from './b84-dining-print.js?v=23c9064c93'
export {stairs,openDoors}
export function secondFloor(k,{tint}){
 const cells=sheetCells(k.page)
 // 水空の窓の外を見せるには、元の外壁の窓の部分を側面でも外す必要がある。convenience.js が側面に対応しているときだけ頼む。
 const open=!!k.site.sideCuts
 if(open){const a=leftMullions,b=rearMullions;k.site.cuts=[...k.site.cuts,{label:'3-84-0',wall:[left.x,left.d,left.rot],flat:[a[0],a.at(-1),4.24,7.16]},{label:'3-84-0',wall:[rear.x,rear.d,rear.rot],flat:[b[0],b.at(-1),4.24,7.16]}]}
 hall(k,{tint,cells});suikuuRooms(k,cells,open);kindaiRooms(k,cells)
}
