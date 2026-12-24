// 会場の建物番号に対応する館だけを読み込む。共通棟の各展示は通行域を個別に返す。
export function hallVisits(groups){
  const active = new Map(), owner = new Map()
  const approaches=new Map(Object.entries({"STUDIOEAST":"61","STUDIOWEST":"88","NORTHDESK":"1","EASTREST":"0","EASTCLINIC":"0","SEDESK":"55","B25-1":"25","B27-3":"27","B25-3":"25","B44-10":"44","B34-0":"34","B44-4":"44","B0-3":"0"}))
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
    // 1館ごとに区切る。途中でやめたときと失敗したときは、組み終えた館を返す。
    *attach(key,modules,context){
      if(!modules)return
      const parts=[]
      let complete=false
      try{
        for (const {installHall} of modules){
          const part=installHall(context)
          if(!part || typeof part.floor!=='function') throw Error('館内の床を確認できません '+key)
          parts.push(part)
          yield
        }
        active.set(key,parts)
        complete=true
      }finally{
        if(!complete)for(const part of parts)part.dispose?.()
      }
    },
    waiting(code){
      return owner.has(code)&&!active.has(owner.get(code))
    },
    focus(code,eye){
      const key=owner.get(code)??approaches.get(code)
      direct=key!==undefined&&eye?{key,x:eye[0],z:eye[2]}:null
    },
    requested(key){
      return direct?.key===key
    },
    prioritize(selected,byGroup,pos,range,count){
      // 地図の視点では隣棟の庇の方が近い場合がある。選んだ地点の読込時だけ枠を入れ替える。
      if(!direct||!count||Math.hypot(pos.x-direct.x,pos.z-direct.z)>1.5)return
      const group=byGroup[direct.key]
      if(!group||group.d>=range||selected[0]===group)return
      const index=selected.indexOf(group)
      if(index>0)selected.splice(index,1)
      else if(selected.length>=count)selected.pop()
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
