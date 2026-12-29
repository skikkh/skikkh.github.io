// 各棟の近景が選ばれた時だけ生成。既存メッシュと同じ親子関係で表示を切り替える。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {mountFacade} from './detail-assets.js'

export function wallKit(light,id,x,z,nx,nz){
  const root=new T.Group()
  root.name='外装'+id
  root.position.set(x,0,z)
  root.rotation.y=Math.atan2(nx,nz)
  const batches=[]
  function pieces(kind,geometry){
    const draw=batch(root,light.material(kind,null,[1,1,1],false,kind===0),geometry)
    batches.push(draw)
    return draw
  }
  // kind=0 の空の映り込み、kind=10 の金属の反射、実時間の遮光を共用する。
  const metal=pieces(10),glass=pieces(0)
  function finish(){
    for(const draw of batches){
      const m=draw.add()
      if(!m.count){root.remove(m);m.geometry.dispose();m.material.dispose()}
    }
    return root
  }
  return {root,metal,glass,pieces,finish}
}

// 既存の近景が隣棟の処理で並び替わる場合にも、指定した壁に収まる面だけを退ける。
// 元の頂点、マテリアル区間と面数は維持。版が変わって一致しなければ元の外装を残す。
export function facade(label,create,select){
  const cache=new WeakMap()
  return function install(meshes,light){
    const m=meshes.find(o=>o.userData.label===label)
    if(!m)return
    const g=m.geometry,p=g.attributes.position.array,index=g.index.array
    const ids=select(index,p)
    if(!ids)return
    let root=cache.get(light)
    if(!root){
      root=create(light)
      // 会場の既存の夜間配光を、元の壁と同じ区画番号で受ける。
      if(ids.length)for(const part of root.children){
        if(!part.material.defines.FACADES)continue
        const venue=g.attributes.venue.getX(index[ids[0]])
        part.geometry.setAttribute('venue',new T.BufferAttribute(new Uint8Array(part.geometry.attributes.position.count).fill(venue),1))
      }
      cache.set(light,root)
    }
    for(const i of ids)index[i+1]=index[i+2]=index[i]
    if(ids.length)g.index.needsUpdate=true
    mountFacade(m,root)
  }
}

export function panel(x,z,nx,nz,left,right,low,high,expected,tolerance=.005){
  return (index,p)=>{
    const valid=new Uint8Array(p.length/3),ids=[]
    for(let i=0;i<p.length;i+=3){
      if(p[i+1]<low||p[i+1]>high)continue
      const a=p[i]-x,b=p[i+2]-z,u=a*nz-b*nx
      if(Math.abs(a*nx+b*nz)<=tolerance&&u>=left&&u<=right)valid[i/3]=1
    }
    for(let i=0;i<index.length;i+=3){
      const a=index[i],b=index[i+1],c=index[i+2]
      if(a!==b&&b!==c&&a!==c&&valid[a]&&valid[b]&&valid[c])ids.push(i)
    }
    return ids.length===expected?ids:null
  }
}
