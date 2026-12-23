// X03 いのちの遊び場 クラゲ館の部材。館の軸で組み、頂点だけを会場座標へ直す。
// 原点は創造の木の中心。u は北面に向かって左（東）、v は南、y は会場の高さ。単位 m。
import * as T from './lib/three.module.min.js'

export const OX=11.177,OZ=112.471,CU=.95882,SU=.28402
export const world=(u,y,v)=>[OX+CU*u-SU*v,y,OZ+SU*u+CU*v]
export const plan=(x,z)=>[CU*(x-OX)+SU*(z-OZ),CU*(z-OZ)-SU*(x-OX)]
export const V=(x,y,z)=>new T.Vector3(x,y,z)
const TAU=Math.PI*2

export function inside(p,x,z){
  let hit=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}
// 折れ線までの距離。壁の厚みと人の半径の判定に使う。
export function gap(x,z,p,closed=false){
  let best=1e9
  for(let i=closed?0:1;i<p.length;i++){
    const [a,b]=p[(i+p.length-1)%p.length],u=p[i][0]-a,v=p[i][1]-b
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
    best=Math.min(best,Math.hypot(x-a-t*u,z-b-t*v))
  }
  return best
}
export function random(seed){
  let s=seed%2147483647||7
  return ()=>(s=s*16807%2147483647)/2147483647
}

export function forge(){
  const pos=[],nor=[],rgb=[],tex=[],kin=[],idx=[]
  const stack=[],p=V(0,0,0),n=V(0,0,0)
  let M=null,R=null
  const put=(P,N,c,k,s,t)=>{
    p.copy(P);n.copy(N)
    if(M){p.applyMatrix4(M);n.applyMatrix3(R)}
    n.normalize()
    pos.push(...world(p.x,p.y,p.z))
    nor.push(Math.round(127*(CU*n.x-SU*n.z)),Math.round(127*n.y),Math.round(127*(SU*n.x+CU*n.z)))
    if(typeof c==='number')rgb.push(c>>16&255,c>>8&255,c&255);else rgb.push(c[0],c[1],c[2])
    tex.push(s,t);kin.push(k)
    return pos.length/3-1
  }
  // 置き場所を一時的に変えて部材を組む。rx, rz は据え付けの傾き。
  function place([u,y,v],turn,make,rx=0,rz=0,scale=1){
    const m=new T.Matrix4().compose(V(u,y,v),new T.Quaternion().setFromEuler(new T.Euler(rx,turn,rz,'YXZ')),V(scale,scale,scale))
    stack.push([M,R]);M=M?M.clone().multiply(m):m;R=new T.Matrix3().getNormalMatrix(M)
    make();[M,R]=stack.pop()
  }
  function tri(a,b,c,color,k=0,st){
    const N=b.clone().sub(a).cross(c.clone().sub(a))
    if(N.lengthSq()<1e-14)return
    const uv=st||[[a.x+a.z,a.y],[b.x+b.z,b.y],[c.x+c.z,c.y]]
    idx.push(put(a,N,color,k,...uv[0]),put(b,N,color,k,...uv[1]),put(c,N,color,k,...uv[2]))
  }
  function quad(a,b,c,d,color,k=0,st){
    const N=c.clone().sub(a).cross(d.clone().sub(b))
    if(N.lengthSq()<1e-14)return
    const w=a.distanceTo(b),h=b.distanceTo(c),uv=st||[[0,0],[w,0],[w,h],[0,h]]
    const q=[a,b,c,d].map((P,i)=>put(P,N,color,k,...uv[i]))
    idx.push(q[0],q[1],q[2],q[0],q[2],q[3])
  }
  function box(u,y,v,w,h,d,color,k=0,turn=0,skip=''){
    const x=w/2,z=d/2,b=h/2
    place([u,y,v],turn,()=>{
      const A=(i,j,l)=>V(i*x,j*b,l*z)
      if(!skip.includes('t'))quad(A(-1,1,1),A(1,1,1),A(1,1,-1),A(-1,1,-1),color,k)
      if(!skip.includes('b'))quad(A(-1,-1,-1),A(1,-1,-1),A(1,-1,1),A(-1,-1,1),color,k)
      if(!skip.includes('s'))quad(A(-1,-1,1),A(1,-1,1),A(1,1,1),A(-1,1,1),color,k)
      if(!skip.includes('n'))quad(A(1,-1,-1),A(-1,-1,-1),A(-1,1,-1),A(1,1,-1),color,k)
      if(!skip.includes('e'))quad(A(1,-1,1),A(1,-1,-1),A(1,1,-1),A(1,1,1),color,k)
      if(!skip.includes('w'))quad(A(-1,-1,-1),A(-1,-1,1),A(-1,1,1),A(-1,1,-1),color,k)
    })
  }
  // 曲面。行と列の隣から法線を求める。loop は列が一周する面。
  function sheet(rows,color,k=0,loop=false,scale=[1,1]){
    const a=V(0,0,0),b=V(0,0,0),N=V(0,0,0),at=[],shade=typeof color==='function'?color:()=>color
    let along=0
    rows.forEach((row,i)=>{
      if(i)along+=row[0].distanceTo(rows[i-1][0])
      let across=0
      at.push(row.map((P,j)=>{
        if(j)across+=P.distanceTo(row[j-1])
        const w=row.length
        const l=loop?row[(j+w-(j===0?2:1))%w]:row[Math.max(0,j-1)],r=loop?row[(j+(j===w-1?2:1))%w]:row[Math.min(w-1,j+1)]
        const u=rows[Math.max(0,i-1)][j],d=rows[Math.min(rows.length-1,i+1)][j]
        a.subVectors(r,l);b.subVectors(d,u);N.crossVectors(b,a)
        if(N.lengthSq()<1e-12){N.subVectors(P,row[(j+(w>>1))%w]);if(N.lengthSq()<1e-12)N.set(0,1,0)}
        return put(P,N,shade(i,j),k,across*scale[0],along*scale[1])
      }))
    })
    for(let i=1;i<at.length;i++)for(let j=1;j<at[i].length;j++){
      const q=[at[i-1][j-1],at[i-1][j],at[i][j],at[i][j-1]]
      idx.push(q[0],q[1],q[2],q[0],q[2],q[3])
    }
  }
  function tube(path,r,color,k=0,sides=8,cap=false){
    const t=V(0,0,0),side=V(0,0,0),up=V(0,0,0),rows=[],radius=typeof r==='function'?r:()=>r
    let last=null
    path.forEach((P,i)=>{
      t.subVectors(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]).normalize()
      if(!last)last=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0)
      side.crossVectors(last,t).normalize();up.crossVectors(t,side).normalize();last=up.clone()
      const w=radius(i/(path.length-1||1),i),row=[]
      for(let j=0;j<=sides;j++){
        const a=TAU*j/sides
        row.push(P.clone().addScaledVector(side,Math.cos(a)*w).addScaledVector(up,Math.sin(a)*w))
      }
      rows.push(row)
    })
    sheet(rows,color,k,true)
    if(cap)for(const [row,P] of [[rows[0],path[0]],[rows.at(-1),path.at(-1)]])for(let j=1;j<row.length;j++)tri(P,row[j-1],row[j],color,k)
  }
  const rod=(a,b,r,color,k=0,sides=8,cap=true)=>tube([a,b],r,color,k,sides,cap)
  // 軸まわりの回転体。輪郭は [半径,高さ]。
  function lathe(profile,color,k=0,seg=24,from=0,to=TAU){
    const rows=profile.map(([r,y])=>Array.from({length:seg+1},(_,j)=>{
      const a=from+(to-from)*j/seg
      return V(Math.cos(a)*r,y,Math.sin(a)*r)
    }))
    sheet(rows,color,k,Math.abs(to-from-TAU)<.001)
  }
  // 平らな輪郭 [[x,z]] を y0 から y1 へ押し出す。
  function prism(line,y0,y1,color,k=0,{top=true,bottom=false,side=true,holes=[]}={}){
    const c=line.map(([x,z])=>new T.Vector2(x,z)),h=holes.map(q=>q.map(([x,z])=>new T.Vector2(x,z)))
    const all=[...line,...holes.flat()]
    if(top||bottom)for(const f of T.ShapeUtils.triangulateShape(c,h)){
      const q=f.map(i=>all[i]),st=q.map(([x,z])=>[x,z])
      if(top)tri(V(q[0][0],y1,q[0][1]),V(q[2][0],y1,q[2][1]),V(q[1][0],y1,q[1][1]),color,k,[st[0],st[2],st[1]])
      if(bottom)tri(V(q[0][0],y0,q[0][1]),V(q[1][0],y0,q[1][1]),V(q[2][0],y0,q[2][1]),color,k,st)
    }
    if(side)for(const ring of [line,...holes]){let s=0;ring.forEach(([x,z],i)=>{
      const [a,b]=ring[(i+1)%ring.length],e=s+Math.hypot(a-x,b-z)
      quad(V(x,y0,z),V(a,y0,b),V(a,y1,b),V(x,y1,z),color,k,[[s,y0],[e,y0],[e,y1],[s,y1]]);s=e
    })}
  }
  // 垂直の壁。隣り合う点の間を順に張る。
  function wall(line,y0,y1,color,k=0,closed=false){
    let s=0
    for(let i=1;i<line.length+(closed?1:0);i++){
      const [a,b]=line[i-1],[c,d]=line[i%line.length],w=Math.hypot(c-a,d-b)
      quad(V(a,y0,b),V(c,y0,d),V(c,y1,d),V(a,y1,b),color,k,[[s,y0],[s+w,y0],[s+w,y1],[s,y1]])
      s+=w
    }
  }
  // ひだのある幕。幅も深さも一つずつ違うひだを折れ線に沿って作り、下へ行くほど流れをずらす。
  function drape(line,y0,y1,color,k,{fold=.21,deep=.055,seed=3,top=null,step=.032,slack=.035}={}){
    const f=random(seed),run=[],folds=[]
    let s=0
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],w=Math.hypot(c-a,d-b),m=Math.max(2,Math.round(w/step))
      for(let j=i>1?1:0;j<=m;j++)run.push([a+(c-a)*j/m,b+(d-b)*j/m,s+w*j/m,(d-b)/w,-(c-a)/w])
      s+=w
    }
    for(let q=-.4;q<s+.4;){const w=fold*(.5+1.1*f()*f()+.35*f());folds.push([q,w,(.45+.85*f())*(f()<.18?.35:1),(f()-.5)*.7]);q+=w}
    const depth=l=>{let a=0,b=folds.length-1;while(a<b){const m=a+b+1>>1;if(folds[m][0]<=l)a=m;else b=m-1}
      const [q,w,d,e]=folds[a],x=Math.min(1,Math.max(0,(l-q)/w));return d*(1.7*Math.pow(Math.sin(Math.PI*Math.pow(x,1+e)),.85)-.7)}
    const rows=[0,.05,.17,.38,.68,1].map(t=>run.map(([u,v,l,nu,nv])=>{
      const w=deep*depth(l+.075*t*Math.sin(l*1.9+t*2.3+seed))*(.6+.55*t)
      const h=(top?top(l/s):y1)-slack*Math.pow(Math.abs(Math.sin(l*2.6+seed)),1.5)
      return V(u+nu*w,h+(y0-h)*t,v+nv*w)
    }))
    const c=[color>>16&255,color>>8&255,color&255],dim=run.map(([,,l])=>.50+.62*Math.min(1,Math.max(0,(depth(l)+.7)/1.5)))
    sheet(rows,(i,j)=>c.map(q=>Math.min(255,q*dim[j])),k)
  }
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.BufferAttribute(new Int8Array(nor),3,true))
    g.setAttribute('color',new T.BufferAttribute(new Uint8Array(rgb),3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
    g.setAttribute('kind',new T.BufferAttribute(new Uint8Array(kin),1))
    g.setIndex(pos.length/3>65535?new T.BufferAttribute(new Uint32Array(idx),1):new T.BufferAttribute(new Uint16Array(idx),1))
    const m=new T.Mesh(g,material)
    m.name=name
    return m
  }
  return {put,place,tri,quad,box,sheet,tube,rod,lathe,prism,wall,drape,mesh,get faces(){return idx.length/3}}
}

// 既存の面から多角形の穴を抜く。残る部分は元の頂点の重みで補い、質感と路面の柄を保つ。
// pick は三点の館軸座標を受け、抜く面なら true、くり抜く多角形なら点列、残すなら null を返す。
export function carve(mesh,pick){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index
  if(!p)return 0
  const count=ix?ix.count:p.count,keep=[],extra=[]
  let hit=0
  for(let i=0;i<count;i+=3){
    const f=[0,1,2].map(j=>ix?ix.getX(i+j):i+j)
    const q=f.map(k=>{const [u,v]=plan(p.getX(k),p.getZ(k));return [u,p.getY(k),v]})
    const cut=pick(q)
    if(!cut){keep.push(...f);continue}
    hit++
    if(cut===true)continue
    // 凸な穴の各辺で外側だけを残していく。
    let rest=[[1,0,0],[0,1,0],[0,0,1]]
    const at=w=>[w[0]*q[0][0]+w[1]*q[1][0]+w[2]*q[2][0],w[0]*q[0][2]+w[1]*q[1][2]+w[2]*q[2][2]]
    let area=0
    cut.forEach(([a,b],n)=>{const [c,d]=cut[(n+1)%cut.length];area+=a*d-c*b})
    for(let n=0;n<cut.length&&rest.length>2;n++){
      const [a,b]=cut[n],[c,d]=cut[(n+1)%cut.length]
      const side=w=>{const [x,z]=at(w);return ((c-a)*(z-b)-(d-b)*(x-a))*Math.sign(area)}
      const out=[],inner=[]
      rest.forEach((w,m)=>{
        const e=rest[(m+1)%rest.length],s=side(w),t=side(e)
        if(s<=0)out.push(w)
        if(s>=0)inner.push(w)
        if(s*t<0){const r=s/(s-t),x=w.map((v,l)=>v+(e[l]-v)*r);out.push(x);inner.push(x)}
      })
      if(out.length>2)for(let m=2;m<out.length;m++)extra.push([f,out[0],out[m-1],out[m]])
      rest=inner
    }
  }
  if(!hit)return 0
  let next=p.count
  if(extra.length){
    for(const [name,a] of Object.entries(g.attributes)){
      const size=a.itemSize,old=a.array,wide=new old.constructor(old.length+extra.length*3*size)
      wide.set(old)
      let o=old.length
      for(const [f,...w] of extra)for(const r of w)for(let c=0;c<size;c++){
        const v=r[0]*old[f[0]*size+c]+r[1]*old[f[1]*size+c]+r[2]*old[f[2]*size+c]
        wide[o++]=old instanceof Float32Array?v:name==='venue'?old[f[0]*size+c]:Math.round(v)
      }
      const b=new T.BufferAttribute(wide,size,a.normalized)
      g.setAttribute(name,b)
    }
    for(const _ of extra)keep.push(next++,next++,next++)
  }
  g.setIndex(next>65535?new T.BufferAttribute(new Uint32Array(keep),1):new T.BufferAttribute(new Uint16Array(keep),1))
  return hit
}

// 条件に合う三角形の座標を館の軸で返す。keep でなければ元の面から外す。
export function extract(mesh,pick,keep=false){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index,count=ix?ix.count:p.count,rest=[],out=[]
  for(let i=0;i<count;i+=3){
    const f=[0,1,2].map(j=>ix?ix.getX(i+j):i+j),q=f.map(k=>{const [u,v]=plan(p.getX(k),p.getZ(k));return V(u,p.getY(k),v)})
    const n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])),a=n.length()
    if(a>1e-9&&pick(q,n.y/a,a/2)){out.push(q);if(!keep)continue}
    rest.push(...f)
  }
  if(!keep&&out.length)g.setIndex(p.count>65535?new T.BufferAttribute(new Uint32Array(rest),1):new T.BufferAttribute(new Uint16Array(rest),1))
  return out
}

// 床の欠けを、隣の三角形の素材座標を延ばして埋める。
export function patch(mesh,near,ring,low,high){
  const g=mesh.geometry,p=g.attributes.position,ix=g.index,count=ix?ix.count:p.count
  let best
  for(let i=0;i<count;i+=3){
    const f=[0,1,2].map(j=>ix?ix.getX(i+j):i+j)
    if(f.some(k=>p.getY(k)<low||p.getY(k)>high))continue
    const q=f.map(k=>plan(p.getX(k),p.getZ(k))),d=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(q[1][1]-q[0][1])
    if(Math.abs(d)<.4)continue
    const far=Math.min(...q.map(([u,v])=>Math.hypot(u-near[0],v-near[1])))
    if(!best||far<best.far)best={far,f,q,d}
  }
  if(!best)return false
  const {f,q,d}=best,points=ring.map(([u,v])=>{
    const s=((u-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(v-q[0][1]))/d,t=((q[1][0]-q[0][0])*(v-q[0][1])-(u-q[0][0])*(q[1][1]-q[0][1]))/d
    return [1-s-t,s,t]
  })
  for(const [name,a] of Object.entries(g.attributes)){
    const size=a.itemSize,old=a.array,wide=new old.constructor(old.length+points.length*size)
    wide.set(old)
    let o=old.length
    for(const r of points)for(let c=0;c<size;c++){
      const v=r[0]*old[f[0]*size+c]+r[1]*old[f[1]*size+c]+r[2]*old[f[2]*size+c]
      wide[o++]=old instanceof Float32Array?v:name==='venue'||name==='normal'?old[f[0]*size+c]:Math.round(v)
    }
    g.setAttribute(name,new T.BufferAttribute(wide,size,a.normalized))
  }
  const base=p.count,keep=ix?Array.from(ix.array):Array.from({length:p.count},(_,i)=>i)
  for(let i=2;i<points.length;i++)keep.push(base,base+i,base+i-1)
  g.setIndex(base+points.length>65535?new T.BufferAttribute(new Uint32Array(keep),1):new T.BufferAttribute(new Uint16Array(keep),1))
  return true
}
