// C04 韓国館。館内の部材を区画ごとに一つの形状へまとめる。座標は館の局所系（正面左下が原点、奥が -z）。
import * as T from './lib/three.module.min.js'

export const origin=[160.42825,-244.49483],nx=.4972223,nz=-.8676232
export const toWorld=(x,z)=>[origin[0]+nz*x+nx*z,origin[1]-nx*x+nz*z]
export const toLocal=(x,z)=>{
  const dx=x-origin[0],dz=z-origin[1]
  return [nz*dx-nx*dz,nx*dx+nz*dz]
}
// 素材の番号。陰影側の分岐と同じ並び。
export const M={paint:0,checker:1,concrete:2,tile:3,slat:4,rock:5,metal:6,lamp:7,carpet:8,vent:9,wood:10,leaf:11,mirror:12,plaster:13}
export function noise(x,y=0,z=0){
  const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453
  return s-Math.floor(s)
}
export function dice(seed){
  let s=seed>>>0
  return ()=>{
    s=s+0x6d2b79f5>>>0
    let t=Math.imul(s^s>>>15,1|s)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
const V=(...a)=>new T.Vector3(...a)
const smooth3=(x,y,z)=>{
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z)
  let u=x-a,v=y-b,w=z-c
  u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w)
  const q=(i,j,k)=>noise(a+i,b+j,c+k)
  const l=(p,r,t)=>p+(r-p)*t
  return l(l(l(q(0,0,0),q(1,0,0),u),l(q(0,1,0),q(1,1,0),u),v),l(l(q(0,0,1),q(1,0,1),u),l(q(0,1,1),q(1,1,1),u),v),w)
}
export const rough=(x,y,z)=>smooth3(x,y,z)*.56+smooth3(x*2.1+7,y*2.1,z*2.1)*.29+smooth3(x*4.7,y*4.7+3,z*4.7)*.15

export class Mold{
  constructor(zone){
    this.zone=zone
    this.p=[];this.n=[];this.c=[];this.m=[];this.u=[];this.i=[]
    this.frame=null
    this.normalFrame=new T.Matrix3()
    this.v=V()
  }
  // 以後の部材を、置き場所と向きを与えた小座標で組む。
  at(x,y,z,yaw=0,draw,pitch=0,roll=0,scale=1){
    const before=this.frame
    const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')),V(scale,scale,scale))
    this.frame=before?before.clone().multiply(m):m
    this.normalFrame.getNormalMatrix(this.frame)
    draw(this)
    this.frame=before
    if(before)this.normalFrame.getNormalMatrix(before)
  }
  vertex(x,y,z,a,b,c,k,kind=0,gain=1,u=0,w=0){
    const v=this.v.set(x,y,z)
    if(this.frame)v.applyMatrix4(this.frame)
    this.p.push(v.x,v.y,v.z)
    v.set(a,b,c)
    if(this.frame)v.applyMatrix3(this.normalFrame)
    v.normalize()
    this.n.push(v.x,v.y,v.z)
    this.c.push((k>>16)/255,(k>>8&255)/255,(k&255)/255)
    this.m.push(kind,gain,this.zone)
    this.u.push(u,w)
    return this.p.length/3-1
  }
  quad(a,b,c,d,k,kind=0,gain=1,uv=[0,0,1,0,1,1,0,1]){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]
    const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]
    const s=[a,b,c,d].map((q,i)=>this.vertex(...q,...n,k,kind,gain,uv[i*2],uv[i*2+1]))
    this.i.push(s[0],s[1],s[2],s[0],s[2],s[3])
  }
  tri(a,b,c,k,kind=0,gain=1){
    const n=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(V(c[0]-a[0],c[1]-a[1],c[2]-a[2]))
    this.i.push(...[a,b,c].map(q=>this.vertex(...q,n.x,n.y,n.z,k,kind,gain)))
  }
  // 中心と寸法で置く直方体。uv は長い辺をメートルで持たせる。
  box(x,y,z,w,h,d,k,kind=0,gain=1,yaw=0,pitch=0,roll=0){
    const draw=()=>{
      const a=w/2,b=h/2,c=d/2
      const q=(p0,p1,p2,p3,l,t)=>this.quad(p0,p1,p2,p3,k,kind,gain,[0,0,l,0,l,t,0,t])
      q([-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c],w,h)
      q([a,-b,-c],[-a,-b,-c],[-a,b,-c],[a,b,-c],w,h)
      q([a,-b,c],[a,-b,-c],[a,b,-c],[a,b,c],d,h)
      q([-a,-b,-c],[-a,-b,c],[-a,b,c],[-a,b,-c],d,h)
      q([-a,b,c],[a,b,c],[a,b,-c],[-a,b,-c],w,d)
      q([-a,-b,-c],[a,-b,-c],[a,-b,c],[-a,-b,c],w,d)
    }
    this.at(x,y,z,yaw,draw,pitch,roll)
  }
  // 端点を指定する丸棒・円錐台。
  rod(a,b,r,k,kind=6,{end=r,sides=10,caps=true,gain=1}={}){
    const up=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=up.length()
    up.normalize()
    const side=Math.abs(up.y)<.9?V(0,1,0).cross(up).normalize():V(1,0,0).cross(up).normalize()
    const other=up.clone().cross(side)
    const start=this.p.length/3
    for(let i=0;i<=sides;i++){
      const t=i/sides*2*Math.PI,c=Math.cos(t),s=Math.sin(t)
      const n=[side.x*c+other.x*s,side.y*c+other.y*s,side.z*c+other.z*s]
      this.vertex(a[0]+n[0]*r,a[1]+n[1]*r,a[2]+n[2]*r,...n,k,kind,gain,i/sides,0)
      this.vertex(b[0]+n[0]*end,b[1]+n[1]*end,b[2]+n[2]*end,...n,k,kind,gain,i/sides,h)
      if(i<sides){const j=start+2*i;this.i.push(j,j+2,j+3,j,j+3,j+1)}
    }
    if(caps)for(const [p,n,l] of [[a,-1,r],[b,1,end]]){
      if(l<.003)continue
      const m=this.vertex(...p,up.x*n,up.y*n,up.z*n,k,kind,gain)
      for(let i=0;i<=sides;i++){
        const t=i/sides*2*Math.PI,c=Math.cos(t)*l,s=Math.sin(t)*l
        this.vertex(p[0]+side.x*c+other.x*s,p[1]+side.y*c+other.y*s,p[2]+side.z*c+other.z*s,up.x*n,up.y*n,up.z*n,k,kind,gain)
        if(i<sides)n>0?this.i.push(m,m+1+i,m+2+i):this.i.push(m,m+2+i,m+1+i)
      }
    }
  }
  // 回転体。[半径,高さ] の並び。
  lathe(profile,k,kind=0,sides=20,gain=1){
    const start=this.p.length/3,w=sides+1
    profile.forEach(([r,y],j)=>{
      const a=profile[Math.max(0,j-1)],b=profile[Math.min(profile.length-1,j+1)]
      const nr=b[1]-a[1],ny=a[0]-b[0]
      for(let i=0;i<=sides;i++){
        const t=i/sides*2*Math.PI,c=Math.cos(t),s=Math.sin(t)
        this.vertex(r*c,y,r*s,c*nr,ny,s*nr,k,kind,gain,i/sides,y)
      }
    })
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<sides;i++){
      const a=start+j*w+i
      this.i.push(a,a+w,a+w+1,a,a+w+1,a+1)
    }
  }
  disc(x,y,z,r,k,kind=0,sides=24,gain=1){
    const m=this.vertex(x,y,z,0,1,0,k,kind,gain,0,0)
    for(let i=0;i<=sides;i++){
      const t=i/sides*2*Math.PI,c=Math.cos(t),s=Math.sin(t)
      this.vertex(x+r*c,y,z+r*s,0,1,0,k,kind,gain,c,s)
      if(i<sides)this.i.push(m,m+2+i,m+1+i)
    }
  }
  floor(x0,x1,z0,z1,y,k,kind,gain=1){
    this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],k,kind,gain,[x0,z1,x1,z1,x1,z0,x0,z0])
  }
  ceiling(x0,x1,z0,z1,y,k,kind=0,gain=1){
    this.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],k,kind,gain,[x0,z0,x1,z0,x1,z1,x0,z1])
  }
  // 開口 [始点,終点,上端] を抜いた壁。面の表は side 側。厚みのある見込みも付ける。
  wall(axis,at,from,to,top,k,side,holes=[],kind=0,depth=0,bottom=0){
    const [a,b]=from<to?[from,to]:[to,from]
    const face=(s,e,y0,y1)=>{
      if(e-s<.002||y1-y0<.002)return
      const p=axis==='x'?(t,y)=>[at,y,t]:(t,y)=>[t,y,at]
      const uv=[s,y0,e,y0,e,y1,s,y1],flip=axis==='x'?side>0:side<0
      if(flip)this.quad(p(e,y0),p(s,y0),p(s,y1),p(e,y1),k,kind,1,[e,y0,s,y0,s,y1,e,y1])
      else this.quad(p(s,y0),p(e,y0),p(e,y1),p(s,y1),k,kind,1,uv)
    }
    let last=a
    for(const [s,e,h] of holes.slice().sort((p,q)=>p[0]-q[0])){
      face(last,s,bottom,top);face(s,e,h,top);last=e
      if(depth){
        const m=at-side*depth/2,q=(t,l)=>axis==='x'?this.box(m,h/2,t,depth,h,l,k,kind):this.box(t,h/2,m,l,h,depth,k,kind)
        q(s-.004,.008);q(e+.004,.008)
        axis==='x'?this.box(m,h+.004,(s+e)/2,depth,.008,e-s,k,kind):this.box((s+e)/2,h+.004,m,e-s,.008,depth,k,kind)
      }
    }
    face(last,b,bottom,top)
  }
  // 欠けた岩。正二十面体を細分し、三角形ごとの面で荒さを見せる。
  boulder(x,y,z,w,h,d,seed,k,{detail=2,yaw=0,rough:amp=.34,kind=5}={}){
    const g=new T.IcosahedronGeometry(1,detail),a=g.attributes.position
    const c=Math.cos(yaw),s=Math.sin(yaw),start=this.p.length/3
    for(let i=0;i<a.count;i++){
      let u=a.getX(i),v=a.getY(i),q=a.getZ(i)
      const r=1+amp*(rough(u*1.6+seed*3.1,v*1.6+seed,q*1.6)-.5)*2
      // 平らな割れ面を二方向に与える
      const cut=Math.min(1,.78/Math.max(.01,Math.abs(u*.6+q*.8)),.86/Math.max(.01,Math.abs(v*.94+u*.34)))
      u*=r*cut*w/2;v*=r*cut*h/2;q*=r*cut*d/2
      this.vertex(x+u*c+q*s,Math.max(y+v,-.02),z-u*s+q*c,(u/w/w)*c+(q/d/d)*s,v/h/h,-(u/w/w)*s+(q/d/d)*c,k,kind)
      if(i%3===2)this.i.push(start+i-2,start+i-1,start+i)
    }
    g.dispose()
  }
  // 輪郭を持つ板石。上面は少し不陸、側面は割れ肌。
  slab(points,thick,top,side,seed){
    const o=points.map(([x,z],i)=>[x+.02*(noise(i,seed)-.5),z+.02*(noise(seed,i)-.5)])
    const shape=o.map(p=>new T.Vector2(...p))
    if(T.ShapeUtils.isClockWise(shape)){shape.reverse();o.reverse()}
    const h=i=>thick/2+.014*(noise(i,seed,4)-.5)
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(shape,[])){
      const q=(i,y)=>[o[i][0],y,o[i][1]]
      this.tri(q(a,h(a)),q(c,h(c)),q(b,h(b)),top,5)
      this.tri(q(a,-thick/2),q(b,-thick/2),q(c,-thick/2),side,5)
    }
    for(let i=0;i<o.length;i++){
      const j=(i+1)%o.length,m=noise(i,seed,8)*.08-.02
      const a=o[i],b=o[j],ax=a[0]*(1+m),az=a[1]*(1+m),bx=b[0]*(1+m),bz=b[1]*(1+m)
      this.tri([a[0],h(i),a[1]],[bx,0,bz],[ax,0,az],side,5)
      this.tri([a[0],h(i),a[1]],[b[0],h(j),b[1]],[bx,0,bz],side,5)
      this.tri([ax,0,az],[bx,0,bz],[b[0],-thick/2,b[1]],side,5)
      this.tri([ax,0,az],[b[0],-thick/2,b[1]],[a[0],-thick/2,a[1]],side,5)
    }
  }
  tuft(x,y,z,r,h,count,color,seed,width=.022){
    const f=dice(seed)
    for(let i=0;i<count;i++){
      const a=f()*6.283,b=f()*r,t=h*(.55+.6*f()),bend=(.18+.5*f())*t
      const px=x+Math.cos(a)*b*.5,pz=z+Math.sin(a)*b*.5
      const ex=px+Math.cos(a)*bend,ez=pz+Math.sin(a)*bend
      const w=width*(.6+.8*f()),sx=-Math.sin(a)*w,sz=Math.cos(a)*w
      const k=Array.isArray(color)?color[Math.floor(f()*color.length)]:color
      const mx=(px*.45+ex*.55),mz=(pz*.45+ez*.55),my=y+t*.72
      this.tri([px-sx*.5,y,pz-sz*.5],[px+sx*.5,y,pz+sz*.5],[mx+sx,my,mz+sz],k,11)
      this.tri([px-sx*.5,y,pz-sz*.5],[mx+sx,my,mz+sz],[mx-sx,my,mz-sz],k,11)
      this.tri([mx-sx,my,mz-sz],[mx+sx,my,mz+sz],[ex,y+t*(.86+.2*f()),ez],k,11)
    }
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
    g.setAttribute('ink',new T.Float32BufferAttribute(this.c,3))
    g.setAttribute('finish',new T.Float32BufferAttribute(this.m,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2))
    g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1))
    g.computeBoundingSphere()
    return g
  }
}

// 既存の外殻から直方体の範囲だけを除く。範囲を横切る三角形は切り分け、残る側を返す。
export function subtract(position,index,boxes){
  const hidden=[],left=[]
  const get=i=>[position[3*i],position[3*i+1],position[3*i+2]]
  function split(poly,axis,at,sign){
    const inside=[],outside=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],s=(a[axis]-at)*sign,t=(b[axis]-at)*sign
      if(s>=0)inside.push(a);else outside.push(a)
      if((s>0&&t<0)||(s<0&&t>0)){
        const k=s/(s-t),p=a.map((v,j)=>v+(b[j]-v)*k)
        p[axis]=at;inside.push(p);outside.push(p)
      }
    }
    return [inside,outside]
  }
  for(let i=0;i<index.length;i+=3){
    if(index[i]===index[i+1]&&index[i]===index[i+2])continue
    const tri=[get(index[i]),get(index[i+1]),get(index[i+2])]
    let pieces=[tri],touched=false
    for(const [lo,hi] of boxes){
      const next=[]
      for(const poly of pieces){
        let miss=false
        for(let a=0;a<3;a++){
          let l=1e9,h=-1e9
          for(const p of poly){l=Math.min(l,p[a]);h=Math.max(h,p[a])}
          if(h<lo[a]||l>hi[a])miss=true
        }
        if(miss){next.push(poly);continue}
        let rest=poly
        const kept=[]
        for(let a=0;a<3&&rest.length>2;a++)for(const [at,sign] of [[lo[a],1],[hi[a],-1]]){
          const [inside,outside]=split(rest,a,at,sign)
          if(outside.length>2)kept.push(outside)
          rest=inside
          if(rest.length<3)break
        }
        if(rest.length>2){next.push(...kept);touched=true}
        else next.push(poly)
      }
      pieces=next
    }
    if(!touched)continue
    hidden.push(i)
    for(const poly of pieces)for(let j=1;j<poly.length-1;j++)left.push(...poly[0],...poly[j],...poly[j+1])
  }
  return {hidden,left:new Float32Array(left)}
}
