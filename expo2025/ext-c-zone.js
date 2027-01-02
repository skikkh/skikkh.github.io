// 区域C（会場座標 -310≦X<-90、Z<-100）で足した外装をまとめて組み立てる。
import {saudiSigns} from './ext-d-saudi-sign.js'
import {farRest} from './ext-c-far-rest.js'
import {northYard} from './ext-c-north-yard.js'
import {domeWing} from './ext-c-dome-wing.js'
import {domeGreen} from './ext-c-dome-green.js'
import {domeShore} from './ext-c-dome-shore.js'
import {indiaPetals} from './ext-c-india-petals.js'
import {indiaLotus} from './ext-c-india-lotus.js'
import {indiaDrape} from './ext-c-india-drape.js'
import {uzbekBrick} from './ext-c-uzbek-brick.js'
import {serbiaGreen,serbiaLeaves} from './ext-c-serbia-green.js'
import {serbiaTop} from './ext-c-serbia-top.js'
import {serbiaNorth} from './ext-c-serbia-north.js'
import {techTop} from './ext-c-tech-roof.js'
import {louvers,louverCut} from './ext-c-louvers.js'
import {kanthaCloth} from './ext-c-kantha.js'
import {banglaPanels} from './ext-c-bangla.js'
import {belgiumSkin} from './ext-c-belgium.js'
import {westHut} from './ext-c-west-hut.js'
import {domeShed} from './ext-c-dome-shed.js'
import {eavesSkin} from './ext-c-eaves.js'
import {domeRest,domeRestParts} from './ext-c-dome-rest.js'
import {gasSkin} from './ext-c-gas.js'
import {commonsParts,columnFoot} from './ext-c-commons-b.js'
import {isleGravel} from './ext-c-isle-gravel.js'
import {southGround} from './ext-c-south-ground.js'
import {indiaLane} from './ext-c-india-lane.js'
import {forestLane} from './ext-c-forest-lane.js'
import {sandBank} from './ext-c-forest-sand.js'
import {serbiaTerrace} from './ext-c-serbia-terrace.js'
import {serbiaFront} from './ext-c-serbia-front.js'
import {serbiaStairs} from './ext-c-serbia-stairs.js'
import {uzbekFront} from './ext-c-uzbek-front.js'
import {cafeRoof,foldedRoofs} from './ext-c-roofs.js'
import {cafeBoards} from './ext-c-cafe.js'
import {indonesiaTop} from './ext-c-indonesia-roof.js'
import {indonesiaYard} from './ext-c-indonesia-yard.js'
import {indonesiaLane} from './ext-c-indonesia-lane.js'
import {indonesiaRecess} from './ext-c-indonesia-recess.js'
import {indonesiaTip} from './ext-c-indonesia-tip.js'
import {saudiWestRoof,saudiInfo} from './ext-c-saudi-west.js'
import {belgiumRoof} from './ext-c-belgium-roof.js'
import {indonesiaTower} from './ext-c-indonesia-tower.js'
import {earthForecourt} from './ext-c-earth-planters.js'
import {cornerBacks,backsFlush} from './ext-c-backs.js'
import {feastRoof} from './ext-c-feast-roof.js'
import * as T from './lib/three.module.min.js'
import {iidaFar} from './ext-c-iida.js'
import {iidaFront} from './ext-c-iida-front.js'
import {leafMarks} from './ext-c-leaf-marks.js'
import {utageFar} from './ext-c-feast.js'
import {firstPrint} from './panel-print.js'
import {australiaMembrane} from './ext-c-australia-membrane.js'
import {australiaWalls} from './ext-c-australia-walls.js'
import {farAnimals} from './ext-c-australia-animals.js'
import {egyptPanel} from './ext-c-egypt.js'
import {australiaBack,australiaCut,australiaFront} from './ext-c-australia-back.js'
// サウジアラビア館の前庭の、西側の案内板。植え床に埋もれた古い箱（写真の面）を畳み、東側と同じ部品（区域D、D25）で作る。
function westSign(scene,light){
 const signs=[];scene.traverse(m=>{if(m.isMesh&&m.userData.group===103&&m.userData.label==='signs')signs.push(m)})
 saudiSigns(scene,light,signs,[{c:[-96.155,-279.028],n:[.707,-.707],y:.87,foot:.77,old:36}]).name='サウジアラビア館・西の案内板'
}
export function zoneC(scene,light,ground,byGroup){
 cafeRoof([scene])
 cafeBoards(scene,light,ground)
 westSign(scene,light)
 northYard(scene,light,ground)
 earthForecourt(scene,light,ground)
 cornerBacks(scene,light,ground)
 feastRoof(scene,light,ground)
 commonsParts(scene,light,ground)
 isleGravel(scene,light,ground)
 southGround(scene,light,ground)
 indiaLane(scene,light,ground)
 forestLane(scene,light,ground)
 sandBank(scene,light,ground)
 serbiaTerrace(scene,light,ground)
 serbiaFront(scene,light,ground)
 serbiaStairs(scene,light,ground)
 uzbekFront(scene,light,ground)
 australiaWalls(scene,light,ground)
 farAnimals(scene,light)
 australiaBack(scene,light,ground)
 domeWing(scene,light,ground)
 domeGreen(scene,light,ground)
 domeShore(scene,light,ground)
 domeShed(scene,light,ground)
 westHut(scene,light,ground)
 domeRestParts(scene,light,ground)
 louvers(scene,light,ground)
 indonesiaYard(scene,light,ground)
 indonesiaTower(scene,light,ground)
 indonesiaLane(scene,light,ground)
 indonesiaRecess(scene,light)
 indonesiaTip(scene,light,ground)
 saudiWestRoof(scene,light,ground);saudiInfo(scene,light,ground)
 belgiumRoof(scene,light,ground)
 iidaFront(scene,light,ground)
 leafMarks(scene,light,ground)
 indiaDrape(scene,light,ground)
 indiaLotus(scene,light)
 banglaPanels(scene,light)
 egyptPanel(scene,light)
 serbiaLeaves(scene,light)
 serbiaTop(scene,light,ground)
 serbiaNorth(scene,light,ground)
 techTop(scene,light,ground)
 for(const key of ['31','32','34','35','36','40'])if(byGroup[key])zoneCNear(key,byGroup[key].lo,light)
 for(const key of ['29','30'])if(byGroup[key])zoneCShell(key,byGroup[key].lo,light)
}
// 部品も館内も付けずに出す棟。離れて見る軽い形と、150〜242mで選ばれる外形だけの近景に使う。
// 外形だけの近景では、宴の正面の部品は元から出ている。飯田館の織物は画像を読まないので sills.js 側で隠し、ここの外皮を見せる。
export function zoneCShell(key,meshes,light){
 foldedRoofs(key,meshes)
 if(key==='29'){backsFlush(meshes);gasSkin(meshes,light)}
 if(key==='30'){iidaFar(T,meshes,light);if(!meshes.exteriorOnly)utageFar(T,meshes,light,firstPrint)}
 if(key==='30')eavesSkin(key,meshes,light)
 if(key==='29'||key==='30')farRest(meshes,+key)
}
// 近づいて差し替わる棟の組。離れて見る軽い形にも同じ直しを使う。
export function zoneCNear(key,meshes,light){
 foldedRoofs(key,meshes)
 if(key==='34')domeRest(meshes,light)
 if(key==='31'){indonesiaTop(meshes,light);australiaMembrane(meshes,light);australiaCut(meshes);australiaFront(meshes,light)}
 if(key==='32')indiaPetals(meshes,light)
 if(key==='36'){louverCut(meshes,light);kanthaCloth(meshes);uzbekBrick(meshes,light);serbiaGreen(meshes)}
 if(key==='29'){backsFlush(meshes);gasSkin(meshes,light)}
 if(key==='35')columnFoot(meshes)
 if(key==='40')belgiumSkin(meshes)
 if(key==='30'||key==='36')eavesSkin(key,meshes,light)
 farRest(meshes,+key)
}
