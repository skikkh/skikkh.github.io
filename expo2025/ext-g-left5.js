// 近くで見る表示に残っていた写真面。ブラジル館の別棟の屋根、チェコ館の最上部のガラス、null2 の鏡の膜を張っていない壁と屋根。
// 根拠: 大阪市の空中写真（屋根）、協会の360度実写 39・40（チェコ館）。元の画像は塗り分けの判定だけに使う。
import {applySkin} from './ext-g-skins.js'
import {wallPlane} from './ext-g-farwalls.js'
import {ringPlane} from './ext-g-far5.js'
const k='texture2D(tex,U).rgb',cut=(v,a,b,c,d)=>`building==${v}.&&U.x>${(a/1024).toFixed(5)}&&U.x<${(c/1024).toFixed(5)}&&U.y>${(b/1024).toFixed(5)}&&U.y<${(d/1024).toFixed(5)}`
const grey=`abs(${k}.r-${k}.b)<.03&&${k}.g>.55&&${k}.g<.68`,white=`${k}.g>.86`,warm=`${k}.r-${k}.b>.05`
export function leftNear(key,meshes){
 // 1単位は約0.187m。山の間隔は元の面の本数から約0.78m
 if(key==='52')applySkin(meshes,'3-52-0',{where:cut(64,637,556,763,764),plane:'q*.187',areas:[['q.x>760.5||q.y<559.5','paint',[[.80,.79,.75]],.06],[[637,556,763,764],'ribAcross',[[.60,.655,.68],.78],.12]]})
 // クウェート館の白い屋根。空中写真では継ぎ目も汚れの筋も見えないので、屋根だけ汚れの式を外し、塗り残した白もそろえる
 if(key==='52'){
  applySkin(meshes,'3-52-0',{where:`(${cut(65,177.5,850,261.5,956)})&&n.y>.4&&texture2D(tex,U).g>.80`,plane:'q*.27',areas:[['true','paint',[[.98,.985,.985]],.10]]})
  const dirt='(kind==0||kind==2||kind==5)&&dist<162.'
  for(const m of meshes)if(m.userData.label==='3-52-0')for(const t of [m.material].flat())if(t?.fragmentShader?.includes(dirt)&&!t.userData.cleanRoof){
   t.userData.cleanRoof=true;t.fragmentShader=t.fragmentShader.replace(dirt,dirt+'&&!(building==65.&&n.y>.5&&P.y>7.)');t.needsUpdate=true}
 }
 // 中庭のガラスの棟。白い庇、白い骨組みの板、奥の板張りとガラス（元の画像は影と室内の写り込みまで焼き込んでいる）
 if(key==='52')applySkin(meshes,'3-52-0',{where:`(${cut(64,524,478,604,734)})||(${cut(64,899,799,1024,1024)})`,plane:'q*.187',areas:[
  [[524,478,604,734],'paint',[[.83,.835,.84]],.07],[[931.5,799,1024,1024],'paint',[[.83,.835,.84]],.07],[[899,799,931.5,831],'siding',[[.50,.355,.27],.37,.22]],
  [[899,831,931.5,912],'boards',[[.52,.35,.21],.12,.18],.05],[[899,912,931.5,1024],'glazing',[[.40,.49,.49],[.80,.81,.81],1.2,3.]]]})
 if(key==='60'){
  // チェコ館の3階より上。らせんのガラス、屋上の板、内側の木
  applySkin(meshes,'3-60-1',{where:'building==75.&&P.y>9.5',plane:ringPlane,areas:[
   [`n.y>.5&&${warm}`,'siding',[[.69,.61,.53],.105,.30],.03],['n.y>.5','seam',[[.70,.705,.70],.9],.07],['n.y<-.5','boards',[[.60,.43,.28],.12,.28],.04],
   [warm,'boards',[[.60,.43,.28],.12,.28],.04],['true','glazing',[[.45,.51,.525],[.347,.385,.382],1.2,3.4],.30]]})
  applySkin(meshes,'3-60-0',{where:'building==79.&&('+[grey,white].map(s=>`(${s})`).join('||')+')',plane:wallPlane,areas:[['n.y>.5','panelsAcross',[[.98,.98,.98],2.4,2.4],.16],['true','mirror',[2.4,2.4],.5]]})
 }
}
