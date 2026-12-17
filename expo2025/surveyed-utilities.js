// 第110回基準。棟ごとの測定は「設備・交通51棟」の部材.tsvを参照。
// 座標は場内m。既存の高精細区画にだけ追従し、地形・衝突・照明には介入しない。
import * as T from './lib/three.module.min.js'
import {utilityParts} from './utility-parts.js'

function build(parts,material,id) {
  const pos=[],color=[],indices=[],uv=[]
  const push=(a,b,c,d,rgb)=>{
    const n=pos.length/3
    for(const p of [a,b,c,d]){
      pos.push(...p)
      color.push(((rgb>>16)&255)/255,((rgb>>8)&255)/255,(rgb&255)/255)
      uv.push(0,0)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  const plus=(a,u,s=1)=>a.map((v,k)=>v+u[k]*s)
  const v3=a=>new T.Vector3(...a)
  function beam(a,b,w,h,c){
    const x=v3(b).sub(v3(a)).normalize()
    const z=x.clone().cross(Math.abs(x.y)>.99?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize()
    const y=z.clone().cross(x).multiplyScalar(h*.5).toArray()
    const u=z.multiplyScalar(w*.5).toArray()
    const end=p=>[plus(plus(p,y),u),plus(plus(p,y,-1),u),plus(plus(p,y,-1),u,-1),plus(plus(p,y),u,-1)]
    const l=end(a),r=end(b)
    for(let k=0;k<4;k++){
      const j=(k+1)%4
      push(l[k],l[j],r[j],r[k],c)
    }
    push(l[3],l[2],l[1],l[0],c)
    push(...r,c)
  }
  for(const [type,c,...p] of parts){
    if(type===0)beam(...p,c)
    if(type===1){
      const [a,b,c1,d]=p
      push(a,b,c1,d,c)
    }
    if(type===2){
      const [x,z,y0,y1,r,n,cap]=p
      const ring=(k,y)=>[x+r*Math.cos(k*2*Math.PI/n),y,z+r*Math.sin(k*2*Math.PI/n)]
      for(let k=0;k<n;k++){
        const a=ring(k,y0),b=ring(k,y1),d=ring(k+1,y1),e=ring(k+1,y0)
        push(a,b,d,e,c)
        if(cap!==null){
          const j=pos.length/3
          pos.push(x,y1,z,...d,...b)
          for(let t=0;t<3;t++){
            color.push((cap>>16)/255,((cap>>8)&255)/255,(cap&255)/255)
            uv.push(0,0)
          }
          indices.push(j,j+1,j+2)
        }
      }
    }
    if(type===3){
      const [a,b,u,n,w,h,count,distance]=p
      // 隣接する折板の目の両斜面と頂部。始端・終端は面の勾配に従う。
      for(let k=0;k<count;k++){
        const section=o=>[-.5,-.23,.23,.5].map((v,j)=>plus(plus(o,u,distance*k+v*w),n,j===0||j===3?-.002:h))
        const l=section(a),r=section(b)
        for(let j=0;j<3;j++)push(l[j],r[j],r[j+1],l[j+1],c)
      }
    }
    if(type===4){
      const [o,u,lows,beamW,depth]=p
      const at=(x,y)=>[o[0]+u[0]*x,o[1]+y,o[2]+u[1]*x]
      for(const [x,y,w,h] of lows){
        for(const v of [y,y+h])beam(at(x-beamW/2,v),at(x+w+beamW/2,v),depth,beamW,c)
        for(const t of [x,x+w])beam(at(t,y+beamW/2),at(t,y+h-beamW/2),beamW,beamW,c)
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,array,size] of [['position',pos,3],['color',color,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size))
  g.setIndex(indices)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const obj=new T.Mesh(g,material)
  obj.name='設備・交通 '+id
  obj.visible=false
  return obj
}

// 化けるLABOの六角柱。形状や順序が変わった版では外さない。
function removeHull(meshes) {
  const targets=[[443,373,4],[6245,6103,16]],ops=[]
  for(const [total,at,count] of targets){
    const geo=meshes.find(m=>m.userData.group===64&&m.geometry.index.count===total*3)?.geometry
    if(!geo)return false
    const idx=geo.index.array,p=geo.attributes.position
    for(let j=3*at;j<3*(at+count);j++){
      const k=idx[j]
      if(Math.abs(Math.hypot(p.getX(k)-638.542,p.getZ(k)-538.211)-1.907)>.011||
        Math.min(Math.abs(p.getY(k)+.026),Math.abs(p.getY(k)-8.211))>.006)return false
    }
    ops.push(()=>geo.setIndex([...idx.slice(0,at*3),...idx.slice((at+count)*3)]))
  }
  for(const fn of ops)fn()
  return true
}

export function surveyedUtilities(scene,light,byGroup){
  const items=new Map(),mat=light.material(5,null,[1,1,1],true)
  let tower=false
  return {
    install(key,meshes){
      const data=utilityParts[key]
      if(!data)return
      if(key==='64'){tower=removeHull(meshes);roundVessels(meshes)}
      if(items.has(key))return
      const list=[]
      for(const [i,parts] of data){
        const obj=build(parts,mat,i)
        scene.add(obj)
        list.push([i,obj])
      }
      items.set(key,list)
    },
    update(p){
      for(const [key,list] of items)for(const [id,obj]of list){
        const s=obj.geometry.boundingSphere
        obj.visible=!!byGroup[key].hi&&(id===232?tower:s.center.distanceToSquared(p)<(s.radius+110)**2)
      }
    }
  }
}

// 64-10、12、17。等半径の10・11角の側面を、同じ上下端・同じUVで弧に細分。
// 64-17の台と各上蓋は保持。上蓋の外縁だけ側面の弧まで拡張。
function roundVessels(meshes){
  const mesh=meshes.find(m=>m.userData.group===64&&m.userData.label==='3-64-0')
  if(!mesh)return
  const g=mesh.geometry,{position:p,uv,venue}=g.attributes
  if(!p||!uv||!venue||Object.keys(g.attributes).length!==3)return
  const I=g.index.array,rows=[
    [643.67341,536.83954,.4757,-.026,2.897,10],
    [642.55192,535.83970,.4757,-.026,2.987,10],
    [657.35518,520.24449,.893,1.17,2.941,11]
  ]
  const keep=[],items=[],sides=rows.map(()=>[])
  for(let j=0;j<I.length;j+=3){
    const a=I[j],b=I[j+1],c=I[j+2]
    if(p.getX(a)>641&&p.getX(a)<659&&p.getZ(a)>519&&p.getZ(a)<538){
      const k=rows.findIndex(([x,z,r,y0,y1])=>{
        if(Math.abs(Math.hypot(p.getX(a)-x,p.getZ(a)-z)-r)>.006)return false
        const h=[p.getY(a),p.getY(b),p.getY(c)]
        return Math.abs(Math.min(...h)-y0)<.006&&Math.abs(Math.max(...h)-y1)<.006&&
          [b,c].every(t=>Math.abs(Math.hypot(p.getX(t)-x,p.getZ(t)-z)-r)<.006)
      })
      if(k!==-1){sides[k].push([a,b,c]);continue}
    }
    keep.push(a,b,c)
  }
  if(rows.some((v,k)=>sides[k].length!==2*v[5]))return
  function middle(a,b,t,x,z,r,arc){
    const mix=(s,e)=>s+(e-s)*t
    const dx=mix(p.getX(a),p.getX(b))-x,dz=mix(p.getZ(a),p.getZ(b))-z
    const s=arc?r/Math.hypot(dx,dz):1
    items.push([x+dx*s,mix(p.getY(a),p.getY(b)),z+dz*s,mix(uv.getX(a),uv.getX(b)),mix(uv.getY(a),uv.getY(b)),venue.getX(a)])
    return p.count+items.length-1
  }
  for(const [k,faces] of sides.entries()){
    const [x,z,r,,top]=rows[k]
    for(const face of faces){
      // a,b 同じ高さ、c は一方の鉛直上または下。傾斜辺も同じ曲率を与える。
      const at=face.findIndex((v,i)=>Math.abs(p.getY(v)-p.getY(face[(i+1)%3]))<.01)
      if(at<0)return
      const a=face[at],b=face[(at+1)%3],c=face[(at+2)%3]
      const left=Math.hypot(p.getX(c)-p.getX(a),p.getZ(c)-p.getZ(a))<.01
      let l=a,h=left?c:a,cap=a
      for(let j=1;j<=4;j++){
        const next=j===4?b:middle(a,b,j/4,x,z,r,true)
        const d=j===4?(left?b:c):middle(left?c:a,left?b:c,j/4,x,z,r,true)
        if(l!==h)keep.push(l,next,h)
        if(next!==d)keep.push(next,d,h)
        if(Math.abs(p.getY(a)-top)<.01){
          const q=j===4?b:middle(a,b,j/4,x,z,r,false)
          if(cap!==l)keep.push(next,l,cap)
          if(q!==next)keep.push(q,next,cap)
          cap=q
        }
        l=next;h=d
      }
    }
  }
  for(const [name,attr,start] of [['position',p,0],['uv',uv,3],['venue',venue,5]]){
    const size=attr.itemSize,arr=new attr.array.constructor(attr.array.length+items.length*size)
    arr.set(attr.array)
    for(const [j,row] of items.entries())for(let k=0;k<size;k++)arr[attr.array.length+j*size+k]=row[start+k]
    g.setAttribute(name,new T.BufferAttribute(arr,size))
  }
  g.setIndex(keep)
  g.computeBoundingSphere()
  mesh.userData.vesselFaces=sides.map(v=>v.length)
}
