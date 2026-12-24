// C20　館内座標と部材の組立。a=正面に向かって右、c=外向き、奥は負。単位はm。
import * as T from './lib/three.module.min.js'
export const O=[-206.18493,-152.87009],N0=-.0794468,N1=.9968391
export const world=(a,c)=>[O[0]+N1*a+N0*c,O[1]-N0*a+N1*c]
export const local=(x,z)=>{const u=x-O[0],v=z-O[1];return [N1*u-N0*v,N0*u+N1*v]}
export const AX=6.2,CH=.02
export const cA=i=>-5.95-1.58*(i-1)
export const feet=[0,2.45,2.66,2.77,2.7,2.47,2,1.48,1.5,1.55,2.13,2.63,2.9]
export const tops=[0,5.35,5.3,5.28,5.09,4.87,4.5,4.15,4.1,4.1,4.72,5.25,5.45]
// 部材の芯。足元から先端へ、上ほど内へ入る。
// 上端の三割はほぼ直線で寄り合う。
export const bow=(B,H,y)=>{
 const t=Math.min(1,Math.max(0,y/H))
 if(t<.68)return .2+(B-.2)*Math.pow(1-Math.pow(t,2.1),.75)
 const s=(t-.68)/.32
 return .2+(B-.2)*((2*s*s*s-3*s*s+1)*.6428-(s*s*s-2*s*s+s)*.3818-(s*s*s-s*s)*.832)
}
export const K={paint:0,wood:1,floor:2,light:3,print:4,screen:5,metal:6,cloth:7,board:8,deck:9,black:10,stage:11,ply:12,wicker:13,hide:14,moss:15,gloss:16,weave:17,veil:18,glass:19}
const hex={}
const rgbOf=k=>hex[k]||(hex[k]=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)))
export function kit(area,W,H){
 let pos=[],nor=[],rgb=[],uv=[],sur=[],idx=[],n=0
 const m=new T.Matrix4(),stack=[],v=new T.Vector3(),q=new T.Matrix4(),e=new T.Euler()
 let turn=new T.Matrix3().setFromMatrix4(m)
 const put=(p,nx,ny,nz,k,u,w,kind,aux)=>{
  v.set(p[0],p[1],p[2]).applyMatrix4(m);pos.push(v.x,v.y,v.z)
  v.set(nx,ny,nz).applyMatrix3(turn).normalize();nor.push(v.x*127,v.y*127,v.z*127,0)
  rgb.push(k[0],k[1],k[2],255);uv.push(u,w);sur.push(kind,aux)
  return n++
 }
 const self={
  // 原点と向きを変えて組む
  at(x,y,z,fn,ry=0,rx=0,rz=0,s=1){
   stack.push(m.clone());q.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ'));q.setPosition(x,y,z)
   m.multiply(q);if(s!==1)m.scale(v.set(s,s,s))
   turn=new T.Matrix3().setFromMatrix4(m);fn();m.copy(stack.pop());turn=new T.Matrix3().setFromMatrix4(m)
  },
  // 四点は表から見て反時計回り
  quad(p,k,kind=0,t,aux=0){
   const [a,b,c,d]=p,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2]
   let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx
   if(nx*nx+ny*ny+nz*nz<1e-16){const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2];nx=uy*z-uz*y;ny=uz*x-ux*z;nz=ux*y-uy*x}
   if(!t){const l=Math.hypot(ux,uy,uz),h=Math.hypot(wx,wy,wz);t=l>=h?[[0,0],[l,0],[l,h],[0,h]]:[[0,0],[0,l],[h,l],[h,0]]}
   const r=rgbOf(k),i=n
   p.forEach((s,j)=>put(s,nx,ny,nz,r,t[j][0],t[j][1],kind,aux))
   idx.push(i,i+1,i+2,i,i+2,i+3)
  },
  tri(a,b,c,k,kind=0,aux=0){self.quad([a,b,c,c],k,kind,[[0,0],[.1,0],[.1,.1],[0,.1]],aux)},
  // skip は省く面。x- x+ y- y+ z- z+ を l r b t k f で指定
  box(x0,x1,y0,y1,z0,z1,k,kind=0,skip='',aux=0){
   const s=f=>!skip.includes(f)
   if(s('f'))self.quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],k,kind,0,aux)
   if(s('k'))self.quad([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],k,kind,0,aux)
   if(s('l'))self.quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],k,kind,0,aux)
   if(s('r'))self.quad([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],k,kind,0,aux)
   if(s('t'))self.quad([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],k,kind,0,aux)
   if(s('b'))self.quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],k,kind,0,aux)
  },
  // 中心と寸法で置く箱
  bar(x,y,z,w,h,d,k,kind=0,skip='',aux=0){self.box(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,k,kind,skip,aux)},
  // 版下の一枚。+z を向く
  print(key,x0,x1,y0,y1,z,kind=K.print,k='#ffffff',crop){
   let [x,y,w,h]=area[key];if(crop){x+=w*crop[0];y+=h*crop[1];w*=crop[2];h*=crop[3]}
   const u0=(x+.6)/W,u1=(x+w-.6)/W,t1=1-(y+.6)/H,t0=1-(y+h-.6)/H
   self.quad([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],k,kind,[[u0,t0],[u1,t0],[u1,t1],[u0,t1]])
  },
  spot(key,u,t){const [x,y,w,h]=area[key];return[(x+.6+(w-1.2)*u)/W,1-(y+h-.6-(h-1.2)*t)/H]},
  // 版下を曲面へ割る。f(u,v)→点
  sheet(key,f,nu,nv,kind=K.print,k='#ffffff'){
   self.grid(f,nu,nv,k,kind,(u,t)=>self.spot(key,u,t))
  },
  grid(f,nu,nv,k,kind=0,t=(u,w)=>[u,w],aux=0,shade){
   const base=n,r=rgbOf(k),d=.004
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,w=j/nv,p=f(u,w),a=f(Math.min(1,u+d),w),b=f(Math.max(0,u-d),w),c=f(u,Math.min(1,w+d)),e=f(u,Math.max(0,w-d))
    const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],X=c[0]-e[0],Y=c[1]-e[1],Z=c[2]-e[2]
    let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;if(nx*nx+ny*ny+nz*nz<1e-20)ny=1
    const [g,h]=t(u,w);put(p,nx,ny,nz,shade?shade(u,w,r):r,g,h,kind,aux)
   }
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=base+i+j*(nu+1);idx.push(o,o+1,o+nu+2,o,o+nu+2,o+nu+1)}
  },
  // 回転体。[半径,高さ] の並び
  lathe(x,z,prof,s,k,kind=0,aux=0,flat=0){
   for(let j=0;j<prof.length-1;j++){
    const [r0,y0]=prof[j],[r1,y1]=prof[j+1],b=n,r=rgbOf(k),l=Math.hypot(r1-r0,y1-y0)||1,ny=(r0-r1)/l,nr=(y1-y0)/l
    for(let i=0;i<=s;i++){const t=i/s*2*Math.PI,c=Math.sin(t),d=Math.cos(t),w=6.283*Math.max(r0,r1)*i/s
     put([x+c*r0,y0,z+d*r0],c*nr,ny,d*nr,r,y0,w,kind,aux);put([x+c*r1,y1,z+d*r1],c*nr,ny,d*nr,r,y1,w,kind,aux)}
    for(let i=0;i<s;i++){const o=b+i*2;if(r0>1e-5)idx.push(o,o+2,o+1);if(r1>1e-5)idx.push(o+1,o+2,o+3)}
   }
  },
  cyl(x,z,y0,y1,r,s,k,kind=0,aux=0){self.lathe(x,z,[[r,y0],[r,y1],[0,y1]],s,k,kind,aux)},
  ball(x,y,z,rx,ry,rz,k,kind=0,s=8,t=5,aux=0){
   const b=n,r=rgbOf(k)
   for(let j=0;j<=t;j++)for(let i=0;i<=s;i++){const f=j/t*Math.PI,g=i/s*2*Math.PI,A=Math.sin(f)*Math.sin(g),B=-Math.cos(f),C=Math.sin(f)*Math.cos(g);put([x+rx*A,y+ry*B,z+rz*C],A/rx,B/ry,C/rz,r,i/s,j/t,kind,aux)}
   for(let j=0;j<t;j++)for(let i=0;i<s;i++){const o=b+i+j*(s+1);if(j)idx.push(o,o+1,o+s+2);if(j<t-1)idx.push(o,o+s+2,o+s+1)}
  },
  // 折れ線に沿う丸材。半径は数か関数
  tube(p,r,s,k,kind=0,cap=false,aux=0){
   const b=n,c=rgbOf(k),R=typeof r==='function'?r:()=>r,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
   let len=0
   for(let j=0;j<p.length;j++){
    const f=p[Math.max(0,j-1)],g=p[Math.min(p.length-1,j+1)]
    A.set(g[0]-f[0],g[1]-f[1],g[2]-f[2]).normalize()
    if(!j){B.set(0,1,0);if(Math.abs(A.y)>.9)B.set(1,0,0)}
    B.addScaledVector(A,-B.dot(A)).normalize();C.crossVectors(A,B)
    if(j)len+=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1],p[j][2]-p[j-1][2])
    const l=R(j/(p.length-1))
    for(let i=0;i<=s;i++){const t=i/s*2*Math.PI,x=Math.cos(t),y=Math.sin(t),nx=B.x*x+C.x*y,ny=B.y*x+C.y*y,nz=B.z*x+C.z*y
     put([p[j][0]+nx*l,p[j][1]+ny*l,p[j][2]+nz*l],nx,ny,nz,c,len,6.283*l*i/s,kind,aux)}
   }
   for(let j=0;j<p.length-1;j++)for(let i=0;i<s;i++){const o=b+i+j*(s+1);idx.push(o,o+s+2,o+s+1,o,o+1,o+s+2)}
   if(cap)for(const j of [0,p.length-1]){const o=b+j*(s+1);for(let i=1;i<s-1;i++)idx.push(o,o+(j?i:i+1),o+(j?i+1:i))}
  },
  // 平面図形の押出し。p は [x,z] の並び、上から見て反時計回り
  slab(p,y0,y1,k,kind=0,side=kind,sk=k,aux=0){
   const f=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,-z)),[]),b=n,r=rgbOf(k)
   for(const [x,z]of p)put([x,y1,z],0,1,0,r,x,z,kind,aux)
   const area2=p.reduce((s,[x,z],i)=>{const [X,Z]=p[(i+1)%p.length];return s+x*-Z- X*-z},0)
   for(const [i,j,l]of f){const [A,B,C]=[p[i],p[j],p[l]],s=(B[0]-A[0])*-(C[1]-A[1])+(B[1]-A[1])*(C[0]-A[0]);s>0?idx.push(b+i,b+j,b+l):idx.push(b+i,b+l,b+j)}
   for(let i=0;i<p.length;i++){let A=p[i],B=p[(i+1)%p.length];if(area2<0)[A,B]=[B,A];self.quad([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],sk,side,0,aux)}
  },
  // 立面図形の押出し。p は [x,y]、+z を向く
  plate(p,z0,z1,k,kind=0,t){
   self.at(0,0,0,()=>self.slab(p.map(([x,y])=>[x,-y]),z0,z1,k,kind),0,Math.PI/2)
  },
  get count(){return n},get triangles(){return idx.length/3},
  build(){
   const g=new T.BufferGeometry(),I=n>65535?Uint32Array:Uint16Array
   // 位置は館内座標で組み、最後に会場の向きへ置く
   const p=new Float32Array(pos),r=new Int8Array(nor.length)
   for(let i=0;i<p.length;i+=3){const a=p[i],c=p[i+2];[p[i],p[i+2]]=world(a,c)}
   for(let i=0;i<r.length;i+=4){const a=nor[i],c=nor[i+2];r[i]=Math.round(N1*a+N0*c);r[i+1]=Math.round(nor[i+1]);r[i+2]=Math.round(-N0*a+N1*c)}
   g.setAttribute('position',new T.BufferAttribute(p,3))
   g.setAttribute('normal',new T.BufferAttribute(r,4,true))
   g.setAttribute('color',new T.BufferAttribute(new Uint8Array(rgb),4,true))
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
   g.setAttribute('trade',new T.BufferAttribute(new Uint8Array(sur),2))
   g.setIndex(new T.BufferAttribute(new I(idx),1))
   g.computeBoundingSphere();g.computeBoundingBox()
   pos=nor=rgb=uv=sur=idx=null
   return g
  }
 }
 return self
}
