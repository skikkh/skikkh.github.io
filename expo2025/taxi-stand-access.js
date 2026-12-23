// 第2の南北の柵間だけ。地形地図の北端を越える部分では、乗降場の既存平面が地面。
// 柵・照明・案内の衝突判定は他の乗降口と同様、gateways.block が行う。
export function taxiNorth(x,z){
 if(z>=-804||z< -841||x< -95||x> -49)return false
 const a=x+589.42,b=z+286.10
 const u=-.83236*a-.55424*b,v=.55424*a-.83236*b
 return u>=-146.05&&u<=-132.9&&v>=701&&v<=750
}
