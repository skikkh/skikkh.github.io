import * as T from './lib/three.module.min.js'
const {hypot,cos,sin,PI,max,min,abs,ceil}=Math
export const mix=(a,b,t)=>a+(b-a)*t
export const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
export {cross,unit}
// 色・材の番号・部屋の番号を頂点に持たせ、1つの描画へまとめる。
export function builder(){
  const pos=[],nor=[],col=[],uv=[],idx=[]
  let paint=[1,1,1],kind=0,room=1
  function use(c,k=0,r=room){paint=c;kind=k;room=r;return api}
  function vertex(p,n,t){
    pos.push(...p);nor.push(...n);col.push(...paint);uv.push(...(t||[kind,room]))
    return pos.length/3-1
  }
  function poly(points,n,coords){
    if(!n)n=unit(cross(points[1].map((v,i)=>v-points[0][i]),points[2].map((v,i)=>v-points[0][i])))
    const j=pos.length/3
    points.forEach((p,i)=>vertex(p,n,coords?.[i]))
    for(let i=2;i<points.length;i++)idx.push(j,j+i-1,j+i)
  }
  // 滑らかな法線を持つ格子面
  function sheet(nu,nv,at,keep){
    const j=pos.length/3
    for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){const [p,n,t]=at(a/nu,b/nv);vertex(p,n,t)}
    for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){
      if(keep&&!keep((a+.5)/nu,(b+.5)/nv))continue
      const q=j+a*(nv+1)+b;idx.push(q,q+nv+1,q+1,q+1,q+nv+1,q+nv+2)
    }
  }
  function tube(points,r,sides=6,loop=false){
    const n=points.length
    let side=null
    const rings=[]
    for(let i=0;i<n;i++){
      const a=points[loop?(i+n-1)%n:max(0,i-1)],b=points[loop?(i+1)%n:min(n-1,i+1)]
      const d=unit(b.map((v,k)=>v-a[k]))
      if(!side)side=unit(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0]))
      else{const t=side[0]*d[0]+side[1]*d[1]+side[2]*d[2];side=unit(side.map((v,k)=>v-t*d[k]))}
      const up=cross(d,side),ring=[]
      for(let j=0;j<sides;j++){
        const q=2*PI*j/sides,m=side.map((v,k)=>v*cos(q)+up[k]*sin(q))
        ring.push(vertex(points[i].map((v,k)=>v+m[k]*r),m))
      }
      rings.push(ring)
    }
    for(let i=0;i<(loop?n:n-1);i++)for(let j=0;j<sides;j++){
      const a=rings[i],b=rings[(i+1)%n],k=(j+1)%sides
      idx.push(a[j],b[j],a[k],a[k],b[j],b[k])
    }
  }
  function box(c,half,turn=0){
    const s=sin(turn),t=cos(turn),at=(x,y,z)=>[c[0]+x*half[0]*t-z*half[2]*s,c[1]+y*half[1],c[2]+x*half[0]*s+z*half[2]*t]
    const f=(a,n)=>poly(a.map(p=>at(...p)),[n[0]*t-n[2]*s,n[1],n[0]*s+n[2]*t])
    f([[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[1,0,0]);f([[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]],[-1,0,0])
    f([[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[0,1,0]);f([[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]],[0,-1,0])
    f([[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[0,0,1]);f([[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[0,0,-1])
  }
  // 鉛直の回転体。profile は [半径,高さ]
  function lathe(u,v,profile,sides=20,scale=1){
    for(let i=1;i<profile.length;i++){
      const [r,y]=profile[i-1],[q,h]=profile[i],l=hypot(q-r,h-y)||1,ny=(r-q)/l,nr=(h-y)/l
      sheet(sides,1,(a,b)=>{const t=a*2*PI,w=mix(r,q,b);return [[u+w*cos(t),mix(y,h,b),v+w*sin(t)*scale],[nr*cos(t),ny,nr*sin(t)]]})
    }
  }
  function ball(c,r,seg=12,stretch=[1,1,1]){
    sheet(seg,ceil(seg/2),(a,b)=>{const t=a*2*PI,q=b*PI-PI/2,n=[cos(q)*cos(t),sin(q),cos(q)*sin(t)];return [n.map((v,i)=>c[i]+v*r*stretch[i]),n]})
  }
  // 三角形を陰関数の正の側だけ残して切る。球どうしと通路の取り合いに使う。
  function clipped(points,normals,fns){
    let p=points.map((v,i)=>[v,normals[i]])
    for(const f of fns){
      const d=p.map(q=>f(q[0])),out=[]
      if(d.every(v=>v>=0))continue
      for(let i=0;i<p.length;i++){
        const j=(i+1)%p.length
        if(d[i]>=0)out.push(p[i])
        if((d[i]>=0)!==(d[j]>=0)){const t=d[i]/(d[i]-d[j]);out.push([lerp(p[i][0],p[j][0],t),lerp(p[i][1],p[j][1],t)])}
      }
      p=out
      if(p.length<3)return
    }
    const j=pos.length/3
    for(const [a,n] of p)vertex(a,n)
    for(let i=2;i<p.length;i++)idx.push(j,j+i-1,j+i)
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3))
    g.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3))
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
    g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(idx):new Uint16Array(idx),1))
    g.computeBoundingSphere()
    return g
  }
  const api={use,poly,sheet,tube,box,lathe,ball,clipped,geometry,get size(){return idx.length/3},get current(){return [paint,kind,room]}}
  return api
}
// 乱数は形の並びを毎回同じにするためだけに使う。
export function seeded(n){
  return ()=>{n=n+0x6d2b79f5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}
