// ウーマンズパビリオンの西の通路と門の横の、木の柱の淡い桃色の日傘。開いた7張と、閉じた1張。
// 通路の6張と門の横の1張は、館の部品（women-house.js）にあった位置をそのまま使う。以前は閉じた姿で、近づかないと見えなかった。
// 開いた姿: 協会の360度実写 599-1・599-2（門の横の1張）と、会期中の空中写真（通路の傘。直径 約2.8m）。
// 閉じた1張は 599-2 の1枚だけから読み、前後に1mほどの誤差がありうる。
import {workbench} from './facility-kit.js'
import {parasols} from './ext-common-p-parasol.js'
const X=346,Z=25
export const womenOpen=[[344.42,18.68,-.1854],[343.18,21.37,-.2708],[345.70,20.50,-.2924],[346.85,22.80,-.4169],[347.929,25.20,-.5414],[349.20,27.66,-.612],[340.506,32.888,0]]
export const womenShut=[[345.1,33.3,0]]
// 門の横の2張だけが、会場の通路に面する。中庭の当たりは館の部品が持つ。
export const womenShadeBlocks=[womenOpen[6],womenShut[0]].map(([x,z])=>({points:[[-.3,-.3],[.3,-.3],[.3,.3],[-.3,.3],[-.3,-.3]].map(([a,b])=>[x+a,z+b]),h:.3}))
export function womenShades(scene,light,ground){
  const set=workbench(scene,light,'ウーマンズ館の西の日傘',X,Z,12,ground).end()
  parasols(set.group,light,'rose',womenOpen.map(([x,z,y])=>[x-X,y||ground(x,z),z-Z,0]),'ウーマンズ館の西・開いた日傘')
  parasols(set.group,light,'roseshut',womenShut.map(([x,z])=>[x-X,ground(x,z),z-Z,0]),'ウーマンズ館の西・閉じた日傘')
  return set
}
