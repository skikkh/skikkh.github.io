// E09 西入口。W-P1内の5610は下6層が空白。連続する5611の東〜北東の枝張りに取り込む。
// 根、既存の木の高さと乱数を保つ。半径のみ該当方位の反射の90%値を使用。
export const overWomenPool=(x,z)=>x===358.935&&z===30.263
export function widenWomenPool(x,z,radii){
 if(x===357.737&&z===30.671){radii[0]=1.283;radii[7]=1.134}
}
// W-P1南の芝。Z31.3の緑とZ31.4〜5の溝・通路境。X365からは南通路担当の別断面。
export function womenPoolBank(x,z){
 return x>=350.5&&x<364.94&&z>=30.316-.047/17.921*(x-367.088)&&z<31.35
}
