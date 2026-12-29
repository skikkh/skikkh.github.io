import {guidingLines} from './terminal-edges.js'
// 第2の乗降通路だけ。格子外は既存の平面舗装。車室や北端の旋回路を含めない。
// 柵・照明・案内の衝突判定は他の乗降口と同様、gateways.block が行う。
export function taxiNorth(x,z){
 if(z>=-804||z< -900||x< -215||x> -49)return false
 const a=x+589.42,b=z+286.10
 const u=-.83236*a-.55424*b,v=.55424*a-.83236*b
 return guidingLines.platform(u,v)||(u>=-146.05&&u<=-132.9&&v>=701&&v<=750.003)
}
