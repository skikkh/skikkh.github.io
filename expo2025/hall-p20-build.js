// P20 の立体を一つの頂点列へまとめる小さな道具。座標は館の軸 (u, 高さ, d)。
import * as T from './lib/three.module.min.js'
import {origin,axis} from './hall-p20-plan.js'
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
export function builder(){
  const P=[],N=[],C=[],M=[],V=[],I=[]
  // look = {c:0xrrggbb, k:材, z:部屋, a:0–1, w:揺れ 0–1}
  function vert(p,n,look,u=0,v=0,w=look.w||0){
    P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);V.push(u,v)
    C.push(look.c>>16,look.c>>8&255,look.c&255)
    M.push(look.k||0,look.z||0,Math.round((look.a||0)*255),Math.round(w*255))
    return P.length/3-1
  }
  function quad(a,b,c,d,look,uv=[0,0,1,0,1,1,0,1]){
    const n=unit(cross(sub(b,a),sub(d,a)))
    const i=vert(a,n,look,uv[0],uv[1]);vert(b,n,look,uv[2],uv[3]);vert(c,n,look,uv[4],uv[5]);vert(d,n,look,uv[6],uv[7])
    I.push(i,i+1,i+2,i,i+2,i+3)
  }
  // 平面多角形。up=1 で上向き、-1 で下向き。
  function flat(list,y,look,up=1,holes=[]){
    const v=l=>l.map(([x,z])=>new T.Vector2(x,z)),ring=v(list),inner=holes.map(v)
    const faces=T.ShapeUtils.triangulateShape(ring,inner),all=[...ring,...inner.flat()]
    const o=P.length/3
    for(const p of all)vert([p.x,y,p.y],[0,up,0],look,p.x,p.y)
    for(const [a,b,c] of faces){
      const A=all[a],B=all[b],E=all[c],s=(B.x-A.x)*(E.y-A.y)-(B.y-A.y)*(E.x-A.x)
      if((s<0)===(up>0))I.push(o+a,o+b,o+c);else I.push(o+a,o+c,o+b)
    }
  }
  // 閉じた輪郭の側面。smooth なら隣り合う面の法線をならす。
  function skirt(list,y0,y1,look,smooth=true,list2=list){
    const n=list.length,o=P.length/3
    let area=0
    for(let i=0;i<n;i++){const a=list[i],b=list[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
    const s=area>0?1:-1
    if(!smooth){
      for(let i=0;i<n;i++){
        const a=list[i],b=list[(i+1)%n],e=list2[i],f=list2[(i+1)%n]
        if(s>0)quad([b[0],y0,b[1]],[a[0],y0,a[1]],[e[0],y1,e[1]],[f[0],y1,f[1]],look)
        else quad([a[0],y0,a[1]],[b[0],y0,b[1]],[f[0],y1,f[1]],[e[0],y1,e[1]],look)
      }
      return
    }
    let run=0
    for(let i=0;i<=n;i++){
      const p=list[i%n],q=list2[i%n],a=list[(i-1+n)%n],b=list[(i+1)%n],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1
      const m=[z/l*s,0,-x/l*s]
      if(i)run+=Math.hypot(p[0]-list[(i-1)%n][0],p[1]-list[(i-1)%n][1])
      vert([p[0],y0,p[1]],m,look,run,0);vert([q[0],y1,q[1]],m,look,run,1)
    }
    for(let i=0;i<n;i++){const k=o+i*2;I.push(k,k+1,k+3,k,k+3,k+2)}
  }
  function slab(list,y0,y1,look,smooth=true,top=look){
    skirt(list,y0,y1,look,smooth);flat(list,y1,top,1);flat(list,y0,look,-1)
  }
  function box(x,y,z,w,h,l,look,yaw=0){
    const c=Math.cos(yaw),s=Math.sin(yaw),q=[]
    for(const b of [-.5,.5])for(const [a,e] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
      const i=a*w,k=e*l;q.push([x+i*c-k*s,y+b*h,z+i*s+k*c])
    }
    quad(q[3],q[2],q[6],q[7],look);quad(q[1],q[0],q[4],q[5],look)
    quad(q[2],q[1],q[5],q[6],look);quad(q[0],q[3],q[7],q[4],look)
    quad(q[4],q[7],q[6],q[5],look);quad(q[3],q[0],q[1],q[2],look)
  }
  // 太さが変わる管。途中の点を渡すとたわむ。揺れは下端へ向けて増す。
  function tube(path,radius,sides,look,sway=0,caps=true){
    const o=P.length/3,m=path.length
    let dir=unit(sub(path[m-1],path[0]))
    const side=unit(cross(dir,Math.abs(dir[1])>.95?[1,0,0]:[0,1,0])),other=cross(dir,side)
    let run=0
    for(let i=0;i<m;i++){
      const p=path[i],r=Array.isArray(radius)?radius[i]:radius,f=i/(m-1)
      if(i)run+=Math.hypot(...sub(p,path[i-1]))
      for(let j=0;j<=sides;j++){
        const t=j*2*Math.PI/sides,c=Math.cos(t),s=Math.sin(t),n=[0,1,2].map(k=>side[k]*c+other[k]*s)
        vert([p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r],n,look,j/sides,run,sway*f*f)
      }
    }
    for(let i=0;i<m-1;i++)for(let j=0;j<sides;j++){const a=o+i*(sides+1)+j,b=a+sides+1;I.push(a,a+1,b+1,a,b+1,b)}
    if(caps)for(const i of [0,m-1]){
      const r=Array.isArray(radius)?radius[i]:radius,n=i?dir:dir.map(v=>-v),k=P.length/3
      for(let j=0;j<sides;j++){
        const t=j*2*Math.PI/sides,c=Math.cos(t),s=Math.sin(t)
        vert([0,1,2].map(q=>path[i][q]+(side[q]*c+other[q]*s)*r),n,look,1.5,run,i?sway:0)
      }
      for(let j=1;j<sides-1;j++)i?I.push(k,k+j,k+j+1):I.push(k,k+j+1,k+j)
    }
  }
  function dome(x,y,z,r,look,rings=16,sides=40,squash=1,full=false){
    const o=P.length/3,lo=full?-Math.PI/2:0
    for(let i=0;i<=rings;i++){
      const a=lo+(Math.PI/2-lo)*i/rings,c=Math.cos(a),s=Math.sin(a)
      for(let j=0;j<=sides;j++){
        const t=j*2*Math.PI/sides,n=[Math.cos(t)*c,s,Math.sin(t)*c]
        vert([x+n[0]*r,y+n[1]*r*squash,z+n[2]*r],n,look,j/sides,i/rings)
      }
    }
    for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const a=o+i*(sides+1)+j,b=a+sides+1;I.push(a,b+1,a+1,a,b,b+1)}
  }
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(V,2))
    g.setAttribute('tone',new T.BufferAttribute(new Uint8Array(C),3,true))
    g.setAttribute('mark',new T.BufferAttribute(new Uint8Array(M),4))
    g.setIndex(I);g.computeBoundingBox();g.computeBoundingSphere()
    const m=new T.Mesh(g,material)
    m.name=name;m.userData.group=56
    // 館の軸は会場座標を鉛直軸まわりに回したもの。裏返しは含まない。
    m.matrix.set(axis[0],0,-axis[1],origin[0],0,1,0,0,axis[1],0,axis[0],origin[1],0,0,0,1)
    m.matrixAutoUpdate=false
    return m
  }
  // 平面を張った後で、画面の向きへ uv だけを合わせる。
  const setUV=(i,uv)=>{V[i*2]=uv[0];V[i*2+1]=uv[1]}
  return {vert,quad,flat,skirt,slab,box,tube,dome,mesh,setUV,index:I,get count(){return P.length/3}}
}
// 決まった種から同じ配置を再現する。
export function chance(seed){
  let s=seed>>>0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
// 既存の外殻から一部の三角形を外し、残す領域だけを同じ画像・座標で戻す。
// keep は凸領域の配列。各領域は点が内側なら正になる関数の配列。
export function recut(base,faces,keep,local){
  const {index,attributes:{position:p,uv,venue}}=base.geometry,I=index.array
  const pos=[],tex=[],own=[],J=[]
  for(const f of faces){
    const tri=[0,1,2].map(k=>{const j=I[f*3+k];return [p.getX(j),p.getY(j),p.getZ(j),uv.getX(j),uv.getY(j),venue.getX(j)]})
    for(const region of keep){
      let list=tri
      for(const test of region){
        const out=[]
        for(let i=0;i<list.length;i++){
          const a=list[i],b=list[(i+1)%list.length],x=test(...local(a)),y=test(...local(b))
          if(x>=0)out.push(a)
          if((x>=0)!==(y>=0)){const t=x/(x-y);out.push(a.map((v,k)=>k===5?v:v+(b[k]-v)*t))}
        }
        list=out
        if(list.length<3)break
      }
      if(list.length<3)continue
      const o=pos.length/3
      for(const v of list){pos.push(v[0],v[1]+base.position.y,v[2]);tex.push(v[3],v[4]);own.push(v[5])}
      for(let i=1;i<list.length-1;i++)J.push(o,o+i,o+i+1)
    }
    I[f*3+1]=I[f*3+2]=I[f*3]
  }
  index.needsUpdate=true
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setAttribute('venue',new T.BufferAttribute(new Uint8Array(own),1))
  g.setIndex(J);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  return g
}
