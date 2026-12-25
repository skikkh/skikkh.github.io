// C09 用の形状の組立て。全部材を館座標の一つの頂点列にまとめ、材の種類を頂点に持たせる。
import * as T from './lib/three.module.min.js'
export const kind={matte:0,glow:1,floor:2,carpet:3,metal:4,cloth:5,print:6,screen:7,ware:8,lacquer:9,pool:10,city:11,globe:12,ring:13,star:14,scale:15,upper:16}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
export function form(){
  const pos=[],nor=[],uv=[],ink=[],ix=[]
  function vertex(p,n,col,k,u=0,v=0){
    pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(u,v);ink.push(col[0],col[1],col[2],k)
    return pos.length/3-1
  }
  // 反時計回り a,b,c,d。法線は (b-a)×(d-a)。
  function quad(a,b,c,d,col,k=0,t=[0,0,1,0,1,1,0,1]){
    const n=unit(cross(sub(b,a),sub(d,a)))
    const j=vertex(a,n,col,k,t[0],t[1]);vertex(b,n,col,k,t[2],t[3]);vertex(c,n,col,k,t[4],t[5]);vertex(d,n,col,k,t[6],t[7])
    ix.push(j,j+1,j+2,j,j+2,j+3)
  }
  function box(x0,x1,y0,y1,z0,z1,col,k=0,skip=''){
    if(!skip.includes('w'))quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,k)
    if(!skip.includes('e'))quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,k)
    if(!skip.includes('n'))quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,k)
    if(!skip.includes('s'))quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,k)
    if(!skip.includes('t'))quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col,k)
    if(!skip.includes('b'))quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,k)
  }
  // 任意方向の角材・丸材。
  function bar(a,b,w,h,col,k=0){
    const d=unit(sub(b,a)),s=unit(cross(Math.abs(d[1])>.99?[1,0,0]:[0,1,0],d)),t=cross(d,s)
    const at=(p,i,j)=>[0,1,2].map(q=>p[q]+s[q]*w*i+t[q]*h*j)
    const A=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
    for(let i=0;i<4;i++){const m=A[i],n=A[(i+1)%4];quad(at(a,...m),at(a,...n),at(b,...n),at(b,...m),col,k)}
    quad(...A.slice().reverse().map(m=>at(a,...m)),col,k);quad(...A.map(m=>at(b,...m)),col,k)
  }
  function tube(points,r,col,k=0,sides=10,closed=false){
    const n=points.length,base=pos.length/3
    let prev=[0,1,0]
    for(let i=0;i<n;i++){
      const p=points[i],a=points[closed?(i-1+n)%n:Math.max(0,i-1)],b=points[closed?(i+1)%n:Math.min(n-1,i+1)]
      const d=unit(sub(b,a));let s=cross(prev,d)
      if(Math.hypot(...s)<.05)s=cross([1,0,.2],d)
      s=unit(s);const t=cross(d,s);prev=t
      const R=typeof r==='function'?r(i/(n-1)):r
      for(let j=0;j<=sides;j++){
        const q=2*Math.PI*j/sides,v=[0,1,2].map(e=>s[e]*Math.cos(q)+t[e]*Math.sin(q))
        vertex([0,1,2].map(e=>p[e]+v[e]*R),v,col,k,j/sides,i/(n-1))
      }
    }
    const last=closed?n:n-1
    for(let i=0;i<last;i++)for(let j=0;j<sides;j++){
      const a=base+i*(sides+1)+j,b=base+(i+1)%n*(sides+1)+j
      ix.push(a,a+1,b+1,a,b+1,b)
    }
  }
  // 回転体。profileは[半径, 高さ]の列。折れ目は同じ点を2度書いて分ける。
  function lathe(cx,cy,cz,profile,col,k=8,sides=40,paint){
    const smooth=profile.map((p,i)=>{
      const a=profile[Math.max(0,i-1)],b=profile[Math.min(profile.length-1,i+1)]
      const same=q=>q[0]===p[0]&&q[1]===p[1]
      const s=same(a)?p:a,e=same(b)?p:b
      return unit([e[1]-s[1],-(e[0]-s[0]),0])
    })
    const base=pos.length/3
    profile.forEach(([r,y],i)=>{
      for(let j=0;j<=sides;j++){
        const q=2*Math.PI*j/sides,c=Math.cos(q),s=Math.sin(q),n=smooth[i]
        vertex([cx+r*c,cy+y,cz+r*s],[n[0]*c,n[1],n[0]*s],paint?paint(i/(profile.length-1),j/sides):col,k,j/sides,i/(profile.length-1))
      }
    })
    for(let i=0;i<profile.length-1;i++){
      if(profile[i][0]===profile[i+1][0]&&profile[i][1]===profile[i+1][1])continue
      for(let j=0;j<sides;j++){
        const a=base+i*(sides+1)+j,b=a+sides+1
        ix.push(a,b,b+1,a,b+1,a+1)
      }
    }
  }
  // 任意の格子面。at(u,v)は位置、法線は差分から求める。
  function sheet(nu,nv,at,col,k=5,map=(u,v)=>[u,v]){
    const base=pos.length/3,e=.002
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,p=at(u,v)
      const slope=(u,v)=>unit(cross(sub(at(Math.min(1,u+e),v),at(Math.max(0,u-e),v)),sub(at(u,Math.min(1,v+e)),at(u,Math.max(0,v-e)))))
      let n=slope(u,v)
      // 円の中心のように一辺が潰れる所は、少し内側の向きを使う。
      if(Math.hypot(...n)<.5)n=slope(u+(.5-u)*.04,v+(.5-v)*.04)
      vertex(p,n,typeof col==='function'?col(u,v):col,k,...map(u,v))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const a=base+j*(nu+1)+i,b=a+nu+1
      ix.push(a,a+1,b+1,a,b+1,b)
    }
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('ink',new T.Float32BufferAttribute(ink,4))
    g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
    g.computeBoundingSphere();g.computeBoundingBox()
    return g
  }
  return {vertex,quad,box,bar,tube,lathe,sheet,geometry,index:ix,get count(){return pos.length/3}}
}
