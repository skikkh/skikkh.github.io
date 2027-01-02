import {britishEdge} from './uk-garden.js'
import {monacoPalms} from './monaco-palms.js'
import {overWomenPool} from './women-pool-crown.js'
import {hallStems} from './hall-planting.js'
import {venueStock} from './venue-stock.js'
import {joinStems} from './banks.js'
import {avenueNonTree} from './avenue-beds.js'
import {restroomTree} from './restroom-trees.js'
import {pergolaTree} from './stone-pergola.js'
import {palmCorner} from './palm-corner.js'
import {readModel} from './resources.js'
import {alignStock} from './rootbed.js'
import {wallTree,greenwall} from './greenwall.js'
import {extraTrees} from './outer-detail.js'
import {northTrees} from './ext-i-north-road.js'
import {outerPost} from './outer-posts.js'
import {gardenTree} from './infinite.js'
import {osakaTree} from './osaka.js'
import {replaced,specialStools} from './ext-common-s-trees.js'
import {gapTrees,swapped,trimNorth} from './ext-common-s-gaps.js'
import {isleTrees,cleared} from './ext-common-s-lawn-isle.js'
import {cityTrees} from './ext-common-s-city-bed.js'
import {plotTrees,lawnCleared} from './ext-common-s-two-plots.js'
import {isleBTrees,inIsles} from './ext-common-s-b-isles.js'
import {rockTrees,rockGone} from './ext-common-s-rock-beds.js'
import {gateTrees,gateGone} from './ext-common-s-gate-isles.js'
import {bedTrees,bedGone} from './ext-common-s-gate-beds.js'
import {besideHut,cornerGone,footTree} from './ext-common-s-nomo-foot.js'
import {thinned,electricTrees} from './ext-common-s-electric-beds.js'
import {inWest,westTrees} from './ext-common-s-electric-west.js'
import {palmTaken} from './ext-common-s-palm.js'
import {featherTaken} from './ext-common-s-feather.js'
import {liftRegistration} from './escalators.js'
import {vendingTreeConflict} from './vending.js'
import {eastPlayTree} from './east-stage.js'
import {alignParkTrees,parkStock,plantLevels} from './park-seats.js'
import {inochiTree} from './inochi.js'
import {canopy} from './canopy.js'
import {seedbed} from './seedbed.js'
import {clearCivil} from './ext-g-civil.js'

export async function garden(scene,light,nav,mobile){
  const allTrees=await readModel('model/grove.json')
  nav.park.shore.adjust(allTrees)
  alignStock(allTrees)
  alignParkTrees(allTrees)
  joinStems(allTrees)
  allTrees.forEach((row,id)=>{row.stockId=id})
  const trees=allTrees.filter(([x,z])=>(x!==441.12||z!==-43.43)&&!outerPost(x,z))
  // 乱数と元の樹木の対応を保ち、実測で確認した幹だけ末尾に加える。
  for(const row of [...extraTrees,...northTrees]){
    if(!allTrees.some(([x,z])=>Math.hypot(x-row[0],z-row[1])<.5))trees.push(row)
  }
  parkStock(trees)
  for(let i=trees.length;i--;)if(swapped(trees[i][0],trees[i][1])||replaced(trees[i][0],trees[i][1])||palmTaken(trees[i][0],trees[i][1])||featherTaken(trees[i][0],trees[i][1]))trees.splice(i,1)
  for(let i=trees.length;i--;)if(cleared(trees[i][0],trees[i][1])||lawnCleared(trees[i][0],trees[i][1])||inIsles(trees[i][0],trees[i][1])||rockGone(trees[i][0],trees[i][1])||gateGone(trees[i][0],trees[i][1])||bedGone(...trees[i])||cornerGone(...trees[i]))trees.splice(i,1)
  for(let i=0;i<trees.length;i++)trees[i]=besideHut(trimNorth(trees[i]))
  const westStems=[];for(let i=trees.length;i--;)if(inWest(trees[i][0],trees[i][1]))westStems.push(...trees.splice(i,1))
  const plazaStems=[];for(let i=trees.length;i--;)if(thinned(trees[i][0],trees[i][1]))plazaStems.push(...trees.splice(i,1))
  hallStems(trees)
  venueStock(trees)
  clearCivil(trees)
  // C14 前庭。点群では高さ3〜8mの空隙を挟んで中央のヤシの葉が重なる。
  // 同じ低木の座標と登録順を保ち、上にあるヤシは saudi-visit の近景で立てる。
  for(const t of [allTrees[2956],allTrees[2958]])if(t?.length===16&&((t[0]===-88.256&&t[1]===-282.39&&t[2]===10.495)||(t[0]===-88.85&&t[1]===-281.487&&t[2]===10.5))){
    t[2]=t[0]===-88.256?2.62:2.26
    for(let i=3;i<14;i++)t[i]*=i===5?.36:.32
  }
  const selected=trees.filter(([x,z],i)=>!trees[i].hallFork&&!britishEdge(scene,x,z)&&!overWomenPool(x,z)&&!avenueNonTree(x,z)&&!wallTree(x,z)&&!eastPlayTree(x,z)&&!gardenTree(x,z)&&!inochiTree(x,z)&&!restroomTree(x,z,true)&&!vendingTreeConflict(x,z)&&!pergolaTree(x,z)&&!liftRegistration(x,z)&&!osakaTree(x,z))
  palmCorner(scene,light,nav,selected)
  monacoPalms(scene,light,selected)
  const [beds,wall]=await Promise.all([seedbed(scene,light,nav,selected,mobile),greenwall(scene,light,nav,mobile)])
  specialStools(scene,nav.park.ground)
  gapTrees(scene,nav.park.ground)
  isleTrees(scene,nav.park.ground)
  cityTrees(scene,nav.park.ground)
  plotTrees(scene,nav.park.ground)
  isleBTrees(scene,nav.park.ground)
  rockTrees(scene,nav.park.ground)
  gateTrees(scene,nav.park.ground)
  bedTrees(scene,nav.park.ground,light)
  footTree(scene,nav.park.ground)
  electricTrees(scene,plazaStems,nav.park.ground)
  westTrees(scene,westStems,nav.park.ground)
  const forest=canopy(scene,light,plantLevels(nav.park),trees,mobile)
  return {trees:selected,loadRoof:beds.loadRoof,update(p){forest(p);beds.update(p);wall(p)}}
}
