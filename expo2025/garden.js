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
import {outerPost} from './outer-posts.js'
import {gardenTree} from './infinite.js'
import {osakaTree} from './osaka.js'
import {liftRegistration} from './escalators.js'
import {vendingTreeConflict} from './vending.js'
import {eastPlayTree} from './east-stage.js'
import {alignParkTrees,parkStock,plantLevels} from './park-seats.js'
import {inochiTree} from './inochi.js'
import {canopy} from './canopy.js'
import {seedbed} from './seedbed.js'

export async function garden(scene,light,nav,mobile){
  const allTrees=await readModel('model/grove.json')
  nav.park.shore.adjust(allTrees)
  alignStock(allTrees)
  alignParkTrees(allTrees)
  joinStems(allTrees)
  allTrees.forEach((row,id)=>{row.stockId=id})
  const trees=allTrees.filter(([x,z])=>(x!==441.12||z!==-43.43)&&!outerPost(x,z))
  // 乱数と元の樹木の対応を保ち、実測で確認した幹だけ末尾に加える。
  for(const row of extraTrees){
    if(!allTrees.some(([x,z])=>Math.hypot(x-row[0],z-row[1])<.5))trees.push(row)
  }
  parkStock(trees)
  hallStems(trees)
  venueStock(trees)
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
  const forest=canopy(scene,light,plantLevels(nav.park),trees,mobile)
  return {trees:selected,loadRoof:beds.loadRoof,update(p){forest(p);beds.update(p);wall(p)}}
}
