// 竣工図と実測に対応する設備のみを既存の会場に足す。
// 共有の建物を残し、材質補正は該当のデータ群に限定する。
import {windEdges} from './wind-edges.js'
import {budEdges} from './bud-edges.js'
import {shadeEdges} from './shade-edges.js'
import {serviceEdges} from './service-edges.js'
import {parkEdges} from './park-edges.js'
import {terraceEdges} from './terrace-edges.js'
import {stoneEdges} from './stone-edges.js'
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
import {northToilet} from './ext-w-north-toilet.js'
import {arenaToilets} from './ext-w-arena-toilets.js'
import {windAlley} from './ext-w-wind-alley.js'
import {grandToilet} from './ext-w-grand-toilet.js'
import {eastRooms} from './east-rooms.js'
import {serviceEntries} from './entry-runs.js'
import {southernService} from './southern-service.js'
import {familyCentres} from './family-centres.js'
import {marketRooms} from './market-rooms.js'
import {waterMarket} from './water-market.js'
import {serviceWalls} from './service-walls.js'
const sites=[...stoneEdges,...terraceEdges,...parkEdges,...serviceEdges,...shadeEdges,...budEdges,...windEdges,waterMarket,...marketRooms,...familyCentres,southernService,...serviceEntries,eastRooms,northToilet,arenaToilets,hillRooms,forestRooms,stoneRooms,fukuHall,courtyards,mirage,waterSteps,blocks,clay,fabric,zannen,windAlley,grandToilet,serviceWalls]
// 頂点のvenueは照明の区分。ここでは従来と同じメッシュのグループ番号で仕上げを分ける。
// 以前の文字列差し込みと同じく、複数該当すれば後の定義を先に適用する。
export const siteFinish=sites.filter(s=>s.finish&&s.groups?.length).reverse().map(s=>
  'if('+s.groups.map(id=>'venueGroup=='+id).join('||')+'){\n'+s.finish+'\n}'
).join('\n')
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
