// 竣工図と実測に対応する設備のみを既存の会場に足す。
// 共有の建物を残し、材質補正は該当のデータ群に限定する。
import {zannen} from './zannen.js'
import {fabric} from './fabric-hall.js'
const sites=[fabric,zannen]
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
    access(x,z){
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
    if(!s.replaces||!s.groups.includes(m.userData.group))continue
    const geo=m.geometry,pos=geo.getAttribute('position'),idx=geo.getIndex().array
    const mask=new Uint8Array(pos.count)
    for(let i=0;i<pos.count;i++)mask[i]=s.replaces(pos.getX(i),pos.getY(i),pos.getZ(i))?1:0
    const kept=[]
    for(let i=0;i<idx.length;i+=3)if(!(mask[idx[i]]&&mask[idx[i+1]]&&mask[idx[i+2]]))kept.push(idx[i],idx[i+1],idx[i+2])
    if(kept.length===idx.length)continue
    geo.setIndex(kept)
    m.userData.removedToiletFaces=(idx.length-kept.length)/3
  }
}
