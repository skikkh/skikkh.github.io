import {outerPost} from './outer-posts.js'
import {gardenTree} from './infinite.js'
import {osakaTree} from './osaka.js'
import {liftRegistration} from './escalators.js'
import {vendingTreeConflict} from './vending.js'
import {eastPlayTree} from './east-stage.js'
import {inochiTree} from './inochi.js'
import {canopy} from './canopy.js'
import {seedbed} from './seedbed.js'

export async function garden(scene,light,nav,mobile){
  const allTrees=await fetch('model/grove.json').then(r=>r.json())
  const trees=allTrees.filter(([x,z])=>(x!==441.12||z!==-43.43)&&!outerPost(x,z))
  const selected=trees.filter(([x,z])=>!eastPlayTree(x,z)&&!gardenTree(x,z)&&!inochiTree(x,z)&&!vendingTreeConflict(x,z)&&!liftRegistration(x,z)&&!osakaTree(x,z))
  const beds=await seedbed(scene,light,nav,selected,mobile)
  const forest=canopy(scene,light,nav.park,trees,mobile)
  return {trees:selected,update(p){forest(p);beds(p)}}
}
