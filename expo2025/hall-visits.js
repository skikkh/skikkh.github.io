// 会場の建物番号に対応する館だけを読み込む。共通棟の各展示は通行域を個別に返す。
export function hallVisits(groups){
  const active = new Map(), owner = new Map()
  let direct
  for (const [key,list] of groups) for (const {code} of list) {
    if (owner.has(code)) throw Error('館内の読込先が重複しています '+code)
    owner.set(code,key)
  }
  function release(key){
    const parts = active.get(key)
    if (!parts) return
    active.delete(key)
    for (const part of parts) part.dispose?.()
  }
  return {
    prepare(key){
      const list=groups.get(key)
      return list && Promise.all(list.map(({load})=>load()))
    },
    attach(key,modules,context){
      if(!modules)return
      const parts=[]
      try{
        for (const {installHall} of modules){
          const part=installHall(context)
          if(!part || typeof part.floor!=='function') throw Error('館内の床を確認できません '+key)
          parts.push(part)
        }
        active.set(key,parts)
      }catch(e){
        for(const part of parts)part.dispose?.()
        throw e
      }
    },
    waiting(code){
      return owner.has(code)&&!active.has(owner.get(code))
    },
    focus(code,eye){
      direct=owner.has(code)&&eye?{key:owner.get(code),x:eye[0],z:eye[2]}:null
    },
    prioritize(selected,byGroup,pos,range,count){
      // 地図の視点では隣棟の庇の方が近い場合がある。選んだ地点の読込時だけ枠を入れ替える。
      if(!direct||!count||Math.hypot(pos.x-direct.x,pos.z-direct.z)>1.5)return
      const group=byGroup[direct.key]
      if(!group||group.d>=range||selected.includes(group))return
      if(selected.length>=count)selected.pop()
      selected.unshift(group)
    },
    level(x,z,eye){
      for(const parts of active.values())for(const part of parts){
        const value=part.floor(x,z,eye)
        if(value===false || Number.isFinite(value))return value
      }
    },
    update(camera,seconds){
      for(const parts of active.values())for(const part of parts)part.update?.(camera,seconds)
    },
    release
  }
}
