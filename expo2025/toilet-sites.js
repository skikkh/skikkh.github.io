// 竣工図と実測に対応する設備のみを既存の会場に足す。
// 共有の建物を残し、材質補正は該当のデータ群に限定する。
import {zannen} from './zannen.js'
import {fabric} from './fabric-hall.js'
import {clay} from './earth-canyon.js'
import {blocks} from './modular-booths.js'
import {waterSteps} from './water-steps.js'
import {mirage} from './mirage-court.js'
import {courtyards} from './white-courts.js'
import {fukuHall} from './fuku-hall.js'
import {stoneRooms} from './stone-rooms.js'
import {forestRooms} from './forest-rooms.js'
import {hillRooms} from './hill-rooms.js'
import {serviceWings} from './service-wings.js'
import {eastRooms} from './east-rooms.js'
import {serviceEntries} from './entry-runs.js'
import {southernService} from './southern-service.js'
import {familyCentres} from './family-centres.js'
import {marketRooms} from './market-rooms.js'
import {waterMarket} from './water-market.js'
const sites=[waterMarket,...marketRooms,...familyCentres,southernService,...serviceEntries,eastRooms,serviceWings,hillRooms,forestRooms,stoneRooms,fukuHall,courtyards,mirage,waterSteps,blocks,clay,fabric,zannen]
export function siteFinish(group,mat){
  for(const item of sites){
    if(!item.finish||!item.groups?.includes(group))continue
    const tag='    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);'
    mat.fragmentShader=mat.fragmentShader.replace(tag,tag+'\n'+item.finish)
  }
  return mat
}
export function siteFittings(scene,light,ground){
  const items=sites.filter(s=>s.build).map(s=>s.build(scene,light,ground))
  return {
    items,
    height(x,z,eye){
      for(const o of items){
        const h=o.stair?.(x,z,eye)
        if(typeof h==='number')return h
      }
      return undefined
    },
    access(x,z,eye){
      for(const o of items){
        const h=o.stair?.(x,z,eye)
        if(h!==undefined)return h!==false
      }
      for(const o of items)if(o.block(x,z))return false
      for(const o of items)if(o.passage?.(x,z))return true
      return undefined
    },
    update(p){for(const o of items)o.update(p)}
  }
}

// 周辺の棟を残し、置き換える範囲内に全頂点をもつ面だけを外す。
export function siteShell(m){
  for(const s of sites){
    if(s.cut&&s.groups.includes(m.userData.group))s.cut(m)
    if(s.expose&&s.groups.includes(m.userData.group)){
      m.userData.raised=s.expose(m.geometry.attributes.position)
    }
    if(!s.replaces||!s.groups.includes(m.userData.group))continue
    const geo=m.geometry,pos=geo.getAttribute('position'),idx=geo.getIndex().array
    const mask=new Uint8Array(pos.count)
    for(let i=0;i<pos.count;i++)mask[i]=s.replaces(pos.getX(i),pos.getY(i),pos.getZ(i))?1:0
    const match=i=>mask[idx[i]]&&mask[idx[i+1]]&&mask[idx[i+2]]&&
      (!s.vertical||s.vertical(pos,idx[i],idx[i+1],idx[i+2]))
    const kept=[]
    for(let i=0;i<idx.length;i+=3)if(!match(i))kept.push(idx[i],idx[i+1],idx[i+2])
    if(kept.length===idx.length)continue
    // インド館など他棟の面番号を保持するため対象面の3頂点を一点にまとめる。
    for(let i=0;i<idx.length;i+=3)if(match(i))idx[i+1]=idx[i+2]=idx[i]
    m.userData.removedToiletFaces=(m.userData.removedToiletFaces||0)+(idx.length-kept.length)/3
  }
}
