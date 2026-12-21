import {readings} from './venue-verge-data.js'

// 測点で確認した差だけを既設の近景・遠景が読む共通の列に加える。
const done=new WeakSet()
export function extendVerges(cells,key){
  if(done.has(cells))return
  const raw=atob(readings),empty=new Uint8Array(6400)
  let i=0
  const next=()=>raw.charCodeAt(i++)|(raw.charCodeAt(i++)<<8)
  while(i<raw.length){
    const a=next()<<16>>16,b=next()<<16>>16,spans=next(),heights=next()
    const id=key(a,b)
    let t=cells.get(id)
    if(!t){
      t={x:a*8,z:b*8,data:empty,contact:new Uint8Array(1600),shadowOnly:true}
      cells.set(id,t)
    }
    if(spans){
      const start=t.banks?.length||0,runs=new Uint16Array(start+spans)
      if(start)runs.set(t.banks)
      for(let j=start;j<runs.length;j++)runs[j]=next()
      t.banks=runs
    }
    // 陰影だけの区画は空配列を共有する。地形を足す区画だけ専用の高さ列を持つ。
    if(heights&&t.shadowOnly){
      t.data=t.data.slice()
      t.shadowOnly=false
    }
    for(let j=0;j<heights;j++){
      const at=next(),cm=next(),v=4*at
      if(!t.data[v+2]&&t.interior?.[at]!==2)t.data[v+2]=cm
    }
  }
  done.add(cells)
}
