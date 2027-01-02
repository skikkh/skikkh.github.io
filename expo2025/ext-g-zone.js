// 中央南（X -90〜130、Z -100 より南）の外装の追加分を一か所から呼ぶ。中身は ext-g-civil.js、ext-g-courts.js、ext-g-far.js。
import {civilForest} from './ext-g-civil.js'
import {centralCourts,studioFar61} from './ext-g-courts.js'
import {chinaFar,kuwaitFar,southRoofs} from './ext-g-far.js'
import {chinaNear} from './ext-g-china.js'
import {chinaGarden} from './ext-g-china-garden.js'
import {chinaFarBody} from './ext-g-china-far.js'
import {kuwaitBody} from './ext-g-kuwait-body.js'
import {dialogueFar} from './ext-g-dialogue-far.js'
import {kuwaitBoxFar,commonsFar,dialogueOpenFar} from './ext-g-box-far.js'
import {earthNear,earthFar} from './ext-g-earth.js'
import {equilibriumNear,equilibriumRoof,equilibriumFar} from './ext-g-equilibrium.js'
import {jellyNear,jellyFar} from './ext-g-jelly.js'
import {equilibriumFoot} from './ext-g-equilibrium-foot.js'
import {jellyPlants} from './ext-g-jelly-plants.js'
import {maltaFloor} from './ext-g-malta-floor.js'
import {maltaWalls} from './ext-g-malta-walls.js'
import {intlNear,intlPanels} from './ext-g-intl.js'
import {antennaPole} from './ext-g-antenna.js'
import {coBeingNear} from './ext-g-cobeing.js'
import {southFar} from './ext-g-farwalls.js'
import {southFar5} from './ext-g-far5.js'
import {leftNear} from './ext-g-left5.js'
import {brazilNear} from './ext-g-brazil.js'
import {czechNear,czechFar} from './ext-g-czech.js'
import {commonsNear} from './ext-g-commons19.js'
import {nordicBed,springTurf} from './ext-g-nordic.js'
import {dialogueNear} from './ext-g-dialogue.js'
import {kuwaitBed,kuwaitBedCut} from './ext-g-kuwait-bed.js'
import {globeHill} from './ext-g-globe.js'
import {forestHouseFar} from './ext-g-forest-house.js'
import {dialogueIsle} from './ext-g-dialogue-isle.js'
import {kioskBank} from './ext-g-kiosk.js'
import {rainbowLamps} from './ext-g-rainbow-lamps.js'
import {satelliteFar} from './ext-g-satellite-far.js'
import {restDeck} from './ext-g-rest3-deck.js'
export {kuwaitBedCut}
export function southZone(scene,light,ground,mobile,groups){
 const civil=civilForest(scene,light,ground,mobile)
 centralCourts(scene,light,ground);globeHill(scene,light)
 const bed27=kuwaitBed(scene,light,mobile)
 kuwaitFar(groups['52'].lo,light,scene);chinaFar(groups['48'].lo);chinaFarBody(groups['48'].lo,light,scene);studioFar61(groups['61'].lo,light,scene,ground)
 forestHouseFar(groups['50'].lo,light,scene);satelliteFar(groups['61'].lo,light,scene);restDeck(scene,light);rainbowLamps(scene,light);kioskBank(scene,light,mobile);dialogueIsle(scene,light);antennaPole(scene,light);const foot=equilibriumFoot(scene,light);maltaFloor(scene,light,ground);intlPanels(scene);nordicBed(scene,light,ground);const spring=springTurf(scene,light);dialogueFar(groups['66'].lo,light);dialogueOpenFar(groups['66'].lo,light);kuwaitBoxFar(groups['52'].lo,light);commonsFar(groups['19'].lo,light);earthFar(groups['66'].lo,light);jellyFar(groups['53'].lo);equilibriumFar(groups['88'].lo);czechFar(groups['60'].lo);southFar(groups);southFar5(groups)
 for(const key of ['37','60','66'])southRoofs(groups[key].lo,key)
 // 約150〜242m離れた棟に出る「外形だけの近景」。近景の組み立てを通らないので、現れたときに同じ素材を張る
 const outlines=()=>{for(const [key,skin] of [['19',commonsNear],['66',dialogueNear],['66',earthNear]]){
  const hi=groups[key]?.hi;if(!hi?.exteriorOnly||(hi.southSkin??=new Set()).has(skin))continue
  hi.southSkin.add(skin);const had=hi.length;skin(hi,light)
  for(const m of hi.slice(had))(hi[0].parent||scene).add(m)
 }}
 return {near:(key,meshes)=>{if(key==='48'){chinaNear(meshes);chinaGarden(meshes,light)}if(key==='60'){czechNear(meshes);intlNear(meshes,light);maltaWalls(meshes)}if(key==='49')coBeingNear(meshes,light,mobile);if(key==='88')equilibriumNear(meshes);if(key==='53'){jellyNear(meshes,light,mobile);jellyPlants(meshes,light)};if(key==='19')commonsNear(meshes,light);if(key==='52'){kuwaitBody(meshes,light);brazilNear(meshes,light)};if(key==='66'){dialogueNear(meshes,light);earthNear(meshes,light)};leftNear(key,meshes);southRoofs(meshes,key)},update(p){foot.update(p);spring.update(p);civil.update(p);bed27.update(p);outlines();equilibriumRoof(groups['88']?.hi)}}
}
