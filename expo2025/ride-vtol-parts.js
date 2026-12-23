// 局所座標は機首が -Z、右が +X、スキッド下端が高さ 0。単位 m。
// 可動部ごとにまとめ、夜と夕暮れにも会場と同じ材質を使える頂点色で返す。
import * as T from './lib/three.module.min.js'
export function part(){
  const points=[],colors=[],indices=[],normals=[]
  function vertex(v,color,normal){
    points.push(...v)
    colors.push((color>>16)/255,(color>>8&255)/255,(color&255)/255)
    normals.push(...normal)
  }
  function face(v,c){
    const n=new T.Vector3().subVectors(new T.Vector3(...v[1]),new T.Vector3(...v[0]))
      .cross(new T.Vector3().subVectors(new T.Vector3(...v[2]),new T.Vector3(...v[0]))).normalize().toArray()
    const first=points.length/3
    for(let i=0;i<v.length;i++){
      vertex(v[i],c,n)
      if(i>=2)indices.push(first,first+i-1,first+i)
    }
  }
  function geometry(g,c){
    const start=points.length/3,p=g.attributes.position,n=g.attributes.normal
    for(let i=0;i<p.count;i++)vertex([p.getX(i),p.getY(i),p.getZ(i)],c,[n.getX(i),n.getY(i),n.getZ(i)])
    if(g.index)for(const i of g.index.array)indices.push(start+i)
    else for(let i=0;i<p.count;i++)indices.push(start+i)
    g.dispose()
  }
  function beam(a,b,r,c,s=r,n=10){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3(...a))
    const g=new T.CylinderGeometry(s,r,axis.length(),n)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    geometry(g.applyQuaternion(q).translate(...a.map((v,i)=>(v+b[i])/2)),c)
  }
  function bend(v,r,c,steps=18){
    const path=new T.CatmullRomCurve3(v.map(p=>new T.Vector3(...p)))
    geometry(new T.TubeGeometry(path,steps,r,10,false),c)
  }
  function box(x,y,z,w,h,d,c,tilt=0){
    geometry(new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),c)
  }
  function oval(x,y,z,w,h,d,c){
    geometry(new T.SphereGeometry(1,16,10).scale(w,h,d).translate(x,y,z),c)
  }
  // 戸当たりや外皮に沿う帯。複数断面の接線は連続にし、境界だけ法線を分ける。
  function loft(rows,c){
    const g=new T.BufferGeometry(),positions=[],idx=[]
    const w=rows[0].length
    for(const [i,row] of rows.entries())for(let j=0;j<w;j++){
      positions.push(...row[j])
      const p=i*w+j
      if(i&&j)idx.push(p-w-1,p-w,p,p-w-1,p,p-1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setIndex(idx);g.computeVertexNormals()
    geometry(g,c)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [name,data] of [['position',points],['color',colors],['normal',normals]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length/3*2),2))
    g.setIndex(indices);g.computeBoundingSphere()
    return g
  }
  return {face,beam,bend,box,oval,geometry,loft,finish}
}
