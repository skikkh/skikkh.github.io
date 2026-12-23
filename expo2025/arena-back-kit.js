// FOH棟の部材を材質ごとに一つの形状へまとめる。座標は建物の軸 [u,y,v]、単位はm。
import * as T from './lib/three.module.min.js'
import {origin,turn} from './arena-back-plan.js'
export function collector(){
  const layers=new Map(),tone=new T.Color()
  function layer(key){
    let q=layers.get(key)
    if(!q)layers.set(key,q={p:[],c:[],uv:[],ix:[],smooth:false})
    return q
  }
  function point(q,[x,y,z],k,u=0,v=0){
    q.p.push(x,y,z);q.uv.push(u,v)
    tone.setHex(k).convertLinearToSRGB();q.c.push(tone.r,tone.g,tone.b)
    return q.p.length/3-1
  }
  // 四隅は一周の順。uvを省いた面は模様なし。
  function quad(key,a,b,c,d,k,uv){
    const q=layer(key),o=[a,b,c,d].map((p,i)=>point(q,p,k,...(uv?uv[i]:[0,0])))
    q.ix.push(o[0],o[1],o[2],o[0],o[2],o[3])
  }
  function box(key,l,r,b,t,z,q,k){
    if(!(r>l&&t>b&&q>z))throw Error('FOH棟の部材寸法 '+[l,r,b,t,z,q])
    quad(key,[l,b,q],[r,b,q],[r,t,q],[l,t,q],k);quad(key,[r,b,z],[l,b,z],[l,t,z],[r,t,z],k)
    quad(key,[r,b,q],[r,b,z],[r,t,z],[r,t,q],k);quad(key,[l,b,z],[l,b,q],[l,t,q],[l,t,z],k)
    quad(key,[l,t,q],[r,t,q],[r,t,z],[l,t,z],k);quad(key,[l,b,z],[r,b,z],[r,b,q],[l,b,q],k)
  }
  // 細い格子子。上下の小口は手すりの中に隠れるため作らない。
  function picket(key,u,v,b,t,w,k,q=w){
    const h=w/2,e=q/2,s=[[u-h,v-e],[u+h,v-e],[u+h,v+e],[u-h,v+e]]
    for(let i=0;i<4;i++){
      const [a,c]=s[i],[d,f]=s[(i+1)%4]
      quad(key,[a,b,c],[d,b,f],[d,t,f],[a,t,c],k)
    }
  }
  const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),S=new T.Vector3(),R=new T.Vector3()
  function pipe(key,a,b,r,k,n=8){
    A.fromArray(a);B.fromArray(b);D.subVectors(B,A).normalize()
    S.set(0,1,0);if(Math.abs(D.y)>.9)S.set(1,0,0)
    S.cross(D).normalize();R.crossVectors(D,S)
    const ring=(p,i)=>{
      const t=i/n*Math.PI*2,c=Math.cos(t)*r,s=Math.sin(t)*r
      return [p.x+S.x*c+R.x*s,p.y+S.y*c+R.y*s,p.z+S.z*c+R.z*s]
    }
    for(let i=0;i<n;i++)quad(key,ring(A,i),ring(A,i+1),ring(B,i+1),ring(B,i),k)
  }
  // 曲がりのある樋。折れ点で管を重ねて隙間を出さない。
  function run(key,points,r,k,n=8){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=Math.hypot(...a.map((v,j)=>v-b[j])),e=i<points.length-1?r*.55/l:0
      pipe(key,a,b.map((v,j)=>v+(v-a[j])*e),r,k,n)
    }
  }
  function disc(key,c,r,axis,k,n=14){
    const q=layer(key),[x,y,z]=c,o=point(q,c,k),ring=[]
    for(let i=0;i<n;i++){
      const t=i/n*Math.PI*2,a=Math.cos(t)*r,b=Math.sin(t)*r
      ring.push(point(q,axis==='u'?[x,y+a,z+b]:axis==='y'?[x+a,y,z+b]:[x+a,y+b,z],k))
    }
    for(let i=0;i<n;i++)q.ix.push(o,ring[i],ring[(i+1)%n])
  }
  // 頂点を共有する曲面。
  function sheet(key,rows,k){
    const q=layer(key);q.smooth=true
    const id=rows.map(row=>row.map(p=>point(q,p,k)))
    for(let j=1;j<id.length;j++)for(let i=1;i<id[j].length;i++){
      const a=id[j-1][i-1],b=id[j-1][i],c=id[j][i],d=id[j][i-1]
      q.ix.push(a,b,c,a,c,d)
    }
  }
  // 一点から広がる芝の先端。
  function fan(key,tip,row,k){
    const q=layer(key),o=point(q,tip,k),id=row.map(p=>point(q,p,k))
    for(let i=1;i<id.length;i++)q.ix.push(o,id[i-1],id[i])
  }
  function finish(key,material,name){
    const q=layers.get(key)
    if(!q)return null
    let g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(q.p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(q.c,3))
    g.setIndex(q.ix);g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,material)
    m.name=name;m.userData.group=27
    m.position.set(origin[0],0,origin[1]);m.rotation.y=turn
    return m
  }
  return {quad,box,picket,pipe,run,disc,sheet,fan,finish,has:key=>layers.has(key)}
}
