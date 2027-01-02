// チェコ館（60-3、館の番号75）の前の木の床と段、軒裏の板、屋上の棟。マルタ館とnull²の前の同じ床も含む。
// 根拠: 協会の360度実写 39・40（向きと位置の違う2地点）。床は細い板、軒裏は明るい木。色は、カメラの違う歩行動画3本（2025年4月の晴れと曇り、5月の晴れ）と設計者の写真にそろえた。
import {applySkin} from './ext-g-skins.js'
const key='texture2D(tex,U).rgb',box=(a,b,c,d)=>`q.x>${a}.&&q.x<${c}.&&q.y>${b}.&&q.y<${d}.`,wood=`${key}.r-${key}.b>.16`,blue=`${key}.b-${key}.r>.045&&${key}.r<.62`
export function czechNear(meshes){
 const top=box(28,433,900,510)
 applySkin(meshes,'3-60-1',{scale:.0942,venues:[75],areas:[
  [[28,640,329.6,1006],'siding',[[.69,.61,.53],.105,.30],.03],[[280,993,407,1006],'siding',[[.69,.61,.53],.105,.30],.03],
  [box(281,640,467,1006)+'&&'+wood,'siding',[[.69,.61,.53],.105,.30],.03],[[281,640,467,1006],'paint',[[.895,.91,.89]]],
  [box(0,0,116,244)+'&&'+wood,'boards',[[.66,.47,.30],.12,.28],.04],
  [top+'&&'+blue,'paint',[[.055,.085,.115]],.34],[top,'seam',[[.56,.56,.56],.9],.07]]})
}
// 遠景の木の床
export function czechFar(lo){
 applySkin(lo,'2-sky-0',{where:'P.x>-4.&&P.x<36.&&P.z>140.&&P.z<184.',plane:'(abs(n.y)>.6?vec2(dot(P.xz,vec2(.955,.297)),dot(P.xz,vec2(-.297,.955))):vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+vec2(1e-5,0.))),P.y))',areas:[
  [`P.y<1.9&&${key}.r-${key}.b>.02`,'siding',[[.69,.61,.53],.105,.30],.03]]})
}
