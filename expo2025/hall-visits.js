import {TextureSource} from './lib/three.module.min.js'

// 近景の破棄通知はGPUの画像だけを返す。館が自分で破棄した印刷用の
// キャンバスも次の館を作る前に返す。組立前からある画像や、その複製の元には触れない。
function hallPrints({meshes,first,source}){
  const prints=new Map(),seen=new Set()
  function surface(mat){
    if(!mat?.uniforms||seen.has(mat))return
    seen.add(mat)
    for(const key in mat.uniforms){
      const t=mat.uniforms[key]?.value
      if(!t?.isTexture||!(t.image instanceof HTMLCanvasElement))continue
      const c=t.image
      // 同じ絵を複数の画像が使っている場合は、どちらの破棄でも消さない。
      if(!prints.has(c))prints.set(c,t)
      else if(prints.get(c)!==t)prints.set(c,null)
    }
  }
  function inspect(m){
    if(Array.isArray(m.material))m.material.forEach(surface)
    else surface(m.material)
    if(m.children)for(const child of m.children)inspect(child)
  }
  for(let i=first;i<meshes.length;i++)inspect(meshes[i])
  for(const [c,t] of prints)if(!t||!(t.source.id>source))prints.delete(c)
  return prints
}
function disposeParts(visit){
  // P37 の印刷面や C04 の映像は入館後に加わる。各館が参照を外す直前に棟全体で一度だけ調べる。
  const prints=visit.source==null?null:hallPrints(visit)
  const closed=new Set(),record=e=>closed.add(e.target)
  if(prints)for(const t of prints.values())t.addEventListener('dispose',record)
  try{
    for(const part of visit.parts){
      try{part.dispose?.()}catch(error){console.warn('館内の解放',visit.key,error)}
    }
  }finally{
    // 館自身の dispose の間だけ確認する。共通の後始末は再利用する部材にも通知する。
    if(prints)for(const [c,t] of prints){
      t.removeEventListener('dispose',record)
      if(closed.has(t)&&t.image===c&&!c.isConnected&&c.width>1&&c.height>1)c.width=c.height=0
    }
  }
}

// 会場の建物番号に対応する館だけを読み込む。共通棟の各展示は通行域を個別に返す。
export function hallVisits(groups){
  const active = new Map(), owner = new Map(), preparing=new Map()
  const approaches=new Map(Object.entries({"S16":"67","STUDIOEAST":"61","STUDIOWEST":"88","NORTHDESK":"1","EASTREST":"0","EASTCLINIC":"0","SEDESK":"55","B25-1":"25","B27-3":"27","B25-3":"25","B44-10":"44","B34-0":"34","B44-4":"44","B0-3":"0"}))
  let direct,earlyKey,cameraView,edge
  for (const [key,list] of groups) for (const {code} of list) {
    if (owner.has(code)) throw Error('館内の読込先が重複しています '+code)
    owner.set(code,key)
  }
  function release(key){
    const visit = active.get(key)
    if (!visit) return
    if(edge?.held&&edge.key===key)edge=null
    active.delete(key)
    disposeParts(visit)
  }
  // 4m の猶予を越えてすぐ戻った後、再び境界を出たときだけ空き枠の末尾を使う。
  // 外殻ごと解放されるので、破棄済みの部材は保存しない。退出が続けば次の選択で返す。
  function keepOnReturn(selected,byGroup,pos,range,count){
    const prev=edge
    edge=null
    const g=prev&&byGroup[prev.key]
    // 戻りきらず猶予の中で止まっても、前回の保留だけで近景を選び続けない。
    if(prev?.held&&g?.d>=range){
      const i=selected.indexOf(g)
      if(i>=0)selected.splice(i,1)
    }
    if(count<=2||cameraView?.position!==pos)return
    const margin=4,last=selected[selected.length-1]
    const near=last&&last.d>=range-margin&&last.d<range
    if(!prev&&!near)return
    const now=performance.now()
    const close=prev&&prev.range===range&&prev.count===count&&now-prev.time<2000&&
      Math.hypot(pos.x-prev.x,pos.y-prev.y,pos.z-prev.z)<2*margin
    if(near&&last.boxes?.length===1&&groups.get(last.key)?.length===1){
      edge={key:last.key,x:pos.x,y:pos.y,z:pos.z,range,count,time:now,back:close&&prev.out&&last===g}
      return
    }
    if(!close||prev.out||!g?.hi||!(g.d>=range+margin&&g.d<range+2*margin)||
       selected.length>=count||selected.includes(g)||selected.some(o=>!o.hi))return
    // すぐ次の枠を争う棟がある場所と、報告されたヒープ使用量が上限に近い時は除く。
    if(prev.back){
      const heap=performance.memory
      if(heap?.jsHeapSizeLimit&&heap.usedJSHeapSize>=heap.jsHeapSizeLimit*.8)return
      for(const key in byGroup){
        const other=byGroup[key]
        if(other!==g&&other.d<range+margin&&!selected.includes(other))return
      }
    }
    // 棟全体がカメラの背後で、館自身も展示をすべて隠した場合に限る。
    const visit=active.get(g.key)
    if(!visit?.mounted()||visit.meshes!==g.hi||visit.first>=g.hi.length||!cameraView.matrixWorldInverse)return
    for(let i=visit.first;i<g.hi.length;i++)if(g.hi[i].visible!==false)return
    if(!(g.boxes[0].clone().applyMatrix4(cameraView.matrixWorldInverse).min.z>0))return
    edge={key:g.key,x:pos.x,y:pos.y,z:pos.z,range,count,time:now,out:true,held:!!prev.back}
    if(edge.held)selected.push(g)
  }
  // 保留中の棟は元の解放時と同じく、床・案内・展示の更新に参加させない。
  function inUse(visit){
    return visit&&!(edge?.held&&edge.key===visit.key)&&visit.mounted()
  }
  return {
    prepare(key){
      const list=groups.get(key)
      if(!list)return
      // import は中止できない。移動先からすぐ戻ったら、そのまま同じ要求の完了を待つ。
      if(!preparing.has(key)){
        const job=Promise.all(list.map(({load})=>load())).finally(()=>preparing.delete(key))
        preparing.set(key,job)
      }
      return preparing.get(key)
    },
    // 1館ごとに区切る。途中でやめたときと失敗したときは、組み終えた館を返す。
    *attach(key,modules,context,mounted=()=>true){
      if(!modules)return
      const {meshes}=context
      const visit={key,meshes,mounted,parts:[],first:meshes?.length??0,source:meshes?new TextureSource().id:null}
      let complete=false
      try{
        for (const {installHall} of modules){
          const first=meshes?.length??0
          const part=installHall(context)
          // 共通の近景棟は複数の館を載せたまま移動する。視点に付く端末だけを所属床に限定する。
          if(key==='56'&&meshes&&part&&groups.get(key)?.[visit.parts.length]?.code==='P19'){
            const items=meshes.slice(first).filter(o=>o.name?.startsWith('P19 端末 '))
            if(items.length)visit.carried={part,items}
          }
          if(part)visit.parts.push(part)
          if(!part || typeof part.floor!=='function') throw Error('館内の床を確認できません '+key)
          yield
        }
        active.set(key,visit)
        complete=true
      }finally{
        if(!complete)disposeParts(visit)
      }
    },
    waiting(code){
      return owner.has(code)&&!inUse(active.get(owner.get(code)))
    },
    focus(code,eye){
      edge=null
      const key=owner.get(code)??approaches.get(code)
      direct=key!==undefined&&eye?{key,x:eye[0],z:eye[2]}:null
      // P26・P27 も52の外殻と一緒に P23 を組む。形状取得とコードの読込だけを重ね、
      // 棟の選択順と床の待機判定は従来のままにする。
      earlyKey=direct?.key??(eye&&(code==='P26'||code==='P27')?'52':undefined)
    },
    requested(key){
      return earlyKey===key
    },
    prioritize(selected,byGroup,pos,range,count){
      // 地図の視点では隣棟の庇の方が近い場合がある。選んだ地点の読込時だけ枠を入れ替える。
      const distance=direct?Math.hypot(pos.x-direct.x,pos.z-direct.z):Infinity
      if(!Number.isFinite(distance)||distance>1.5)return keepOnReturn(selected,byGroup,pos,range,count)
      edge=null
      if(!count)return
      const group=byGroup[direct.key]
      if(!group||!Number.isFinite(group.d)||group.d>=range)return
      // 既に先頭でも、別の棟を読み込んでいる場合がある。直行先だけを呼出元へ返す。
      if(selected[0]===group)return group
      const index=selected.indexOf(group)
      if(index>0)selected.splice(index,1)
      else if(selected.length>=count)selected.pop()
      selected.unshift(group)
      return group
    },
    level(x,z,eye){
      for(const visit of active.values())if(inUse(visit))for(const part of visit.parts){
        const value=part.floor(x,z,eye)
        if(value===false || Number.isFinite(value))return value
      }
    },
    update(camera,seconds){
      cameraView=camera
      for(const visit of active.values()){
        const activeHere=inUse(visit), carried=visit.carried
        let hide=false
        if(carried){
          const {x,y,z}=camera.position
          hide=!activeHere||!camera.isPerspectiveCamera||!Number.isFinite(carried.part.floor(x,z,y))
          if(hide)for(const item of carried.items)item.visible=false
        }
        if(activeHere)for(const part of visit.parts){
          if(hide&&part===carried.part)continue
          part.update?.(camera,seconds)
        }
      }
    },
    release
  }
}
