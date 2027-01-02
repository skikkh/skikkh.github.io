// EARTH MART（66-0、館の番号82）。段になった茅の屋根、奥の箱の金属板の壁、黒い下の壁、はぜ葺きの屋根。
// 元の画像は貼らず、どの面がどの素材かを分けるためだけに読む（茅は淡いクリーム色で塗り分けてある）。
import {applySkin,skinFrames} from './ext-g-skins.js'
import {reskin,skin as kinds} from './ext-common-u-skin.js'
const label='3-66-0'
const straw=[.60,.545,.485],metal=[.21,.20,.185],roof=[.40,.455,.50],black=[.19,.178,.155],white=[.78,.80,.80]
const key='texture2D(tex,U).rgb'
const cream=`dot(${key},vec3(.3,.5,.2))>.60&&${key}.r-${key}.b>.055`,blue=`${key}.b-${key}.r>.045&&${key}.g>.24`,dark=`dot(${key},vec3(.3,.5,.2))<.30`
// 扉9枚: 画像の四角、扉ごとの色（元の面の明るさ）、把手の位置
const doors=[
 [151.2, 333.2, 164.8, 350.9, [0.111, 0.101, 0.094], 156, 341],
 [165.2, 333.2, 173.2, 350.9, [0.106, 0.092, 0.076], 171.8, 341],
 [173.5, 333.2, 184.3, 351.2, [0.349, 0.272, 0.205], 179, 340.5],
 [184.6, 333.2, 205.8, 355.0, [0.18, 0.151, 0.111], 194, 341],
 [151.2, 351.9, 159.2, 368.5, [0.117, 0.111, 0.104], 152.7, 359],
 [159.6, 352.6, 172.8, 370.3, [0.139, 0.139, 0.16], 171.6, 357],
 [173.2, 355.7, 187.1, 371.0, [0.119, 0.114, 0.104], 175.6, 361.5],
 [187.8, 355.7, 198.9, 371.3, [0.109, 0.099, 0.094], 191.8, 362.5],
 [152.6, 371.3, 166.5, 388.0, [0.119, 0.114, 0.104], 154.4, 378.5]]
// 奥の箱の垂直な壁（v 50.6 まで）は、日なたの明るい所が茅の色と見分けられず、茅がちぎれて出ていた。位置で除く
const areas=[...doors.flatMap(([a,b,c,d,col,x,y])=>[[[x-.45,y-1.6,x+.45,y+1.6],'paint',[[.045,.045,.045]],.25],[[a+.55,b+.55,c-.55,d-.3],'paint',[col],.12],[[a,b,c,d],'paint',[[.055,.055,.055]],.08]]),[[1,526.7,8.4,543.4],'ribAcross',[[.21,.21,.20],.07]],
 [[268,308.5,302.5,322],'paint',[white]],['.96*P.z-.27*P.x<44.7&&n.y>.3','seamAcross',[roof,.45],.12],[cream+'&&(abs(n.y)>.1||.96*P.z-.27*P.x>50.6)','thatch',[straw]],[blue+'&&n.y>.3','seamAcross',[roof,.45],.12],[dark,'paint',[black]]]
const win=(b,k)=>[b,k,[],[.12,.155,.185],[.10,.10,.10],.05]
const panes=[win([1.0,512.7,6.9,525.0],2), win([7.4,512.7,12.8,525.0],1), win([13.3,512.7,19.2,526.0],2),
 win([8.9,526.7,13.1,543.4],1), win([14.1,526.7,20.0,540.0],2), win([1.0,544.4,5.7,557.1],1),
 win([6.7,544.4,11.6,557.1],1), win([1.0,559.1,9.6,572.8],2), win([10.4,559.1,16.3,572.8],2),
 win([1.0,573.4,5.7,585.0],1)]
export const skin={scale:.1418,venues:[82],areas,panes,fallback:null}
// 奥の箱の壁は、幅0.9mの縦の金属板。画像が横倒しなので縦横を入れ替える
areas.push(['true','panelsAcross',[metal,.9,3.6],.10])
export function earthNear(meshes,light){if(!meshes.some(m=>m.userData.label===label))return
 applySkin(meshes,label,skin)
 // 前の件23（ext-earth-thatch.js）も茅と奥の壁の色を変える。両方が入ると二重に暗くなるので、この棟では23の塗りを止める（どちらが先でも同じ）。
 for(const m of meshes)if(m.userData.label===label)for(const t of [m.material].flat()){
  if(!t?.fragmentShader)continue
  t.fragmentShader=t.fragmentShader.includes('thatchTone')?t.fragmentShader.replace('if(mapped&&P.x> -92.&&(P.z>26.','if(mapped&&P.x>9999.&&(P.z>26.'):'// thatchTone\n'+t.fragmentShader
  t.needsUpdate=true
 }
 skinFrames(meshes,label,skin,light,66)}
export function earthFar(meshes,light){
 const m=meshes.find(m=>m.userData.label==='2-3-0');if(!m)return
 reskin(m,light,'EARTH MARTの遠景',({n,c,venue})=>{
  const v=.96*c[2]-.27*c[0]
  if(venue!==82||n[1]<-.5)return null
  if(v>44.7){
   if(Math.abs(n[1])<.1&&c[1]<3.3)return {kind:kinds.paint,color:black}
   return {kind:kinds.slat,color:straw,a:.055,b:.86,c:.012}
  }
  if(n[1]>.5)return {kind:kinds.seam,color:roof,a:.45}
  return {kind:kinds.panel,color:metal,a:.9,b:3.6,c:.008}
 })
}
