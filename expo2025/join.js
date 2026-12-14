import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
export const V=(...a)=>new T.Vector3(...a)
export const forward=V(0,0,1)
export function attach(S,name,geo,mat){
  if(!geo.attributes.normal)geo.computeVertexNormals()
  const m=new T.Mesh(geo,mat)
  m.name=name;S.g.add(m)
  return m
}
// 原形の稜線を共有し、薄い折り返しや尖った頂部は面法線のままにする。
export function parts(S,faces){
  for(const [name,[mm,idx]]of Object.entries(S.surfaces)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(mm.map(v=>v*.001),3))
    g.setIndex(idx)
    if(!faces[name])throw Error('仕上げ未指定 '+S.key+' '+name)
    attach(S,S.key+'　'+name,g,faces[name])
  }
}
export function sheet(S,points,mat,height=0,caption=''){
  const geo=new T.BufferGeometry()
  let p,idx=[]
  if(height===0){
    p=points.flat()
    for(let i=2;i<points.length;i++)idx.push(0,i-1,i)
  }else{
    p=points.flatMap(([x,y,z])=>[x,y,z,x,y-height,z])
    const a=points.map(([x,y,z])=>new T.Vector2(x,z))
    for(const [i,j,k]of T.ShapeUtils.triangulateShape(a,[]))idx.push(i*2,j*2,k*2,k*2+1,j*2+1,i*2+1)
    for(let i=0;i<p.length/3;i+=2){
      const j=(i+2)%(p.length/3)
      idx.push(i,j,i+1,i+1,j,j+1)
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx)
  return attach(S,caption,geo,mat)
}
export function brushed(S,rgb=[.8,.81,.84],base='',shine='',id=5,colors=false){
  const m=S.light.material(id,null,rgb,colors)
  const [a,b]=S.n
  const t='vec2 dPl=P.xz-vec2('+[S.x,S.z].map(x=>x.toFixed(6))+');vec2 pPl=vec2(dot(dPl,vec2('+b.toFixed(8)+','+(-a).toFixed(8)+')),dot(dPl,vec2('+a.toFixed(8)+','+b.toFixed(8)+')));vec3 localP=vec3(pPl.x,P.y,pPl.y);'
  // 専用の仕上げでは種類が固定される。壁、路面、水面などの別経路をシェーダー最適化で除く。
  const f=m.fragmentShader.replace('uniform int kind;','const int kind='+id+';')
    .replace('uniform bool mapped;','const bool mapped=false;')
  m.fragmentShader=f.replace('float lambert=sat(dot(n,sun));',t+base+'\nfloat lambert=sat(dot(n,sun));')
    .replace('if(any(isnan(result))',shine+'\nif(any(isnan(result))')
  if(!m.fragmentShader.includes('vec3 localP='))throw Error('外装を移植できません')
  return m
}
export function panes(S,c=[.16,.21,.28],alpha=.28){
  const m=brushed(S,c,'','result+=atmosphere(reflect(-view,n))*(.49+.16*pow(1.-sat(dot(view,n)),4.))*(1.-.83*power);',5)
  m.fragmentShader=m.fragmentShader.replace('vec4(clamp(haze(result,P),0.,16.),1.)','vec4(clamp(haze(result,P),0.,16.),'+alpha.toFixed(2)+'+.36*pow(1.-sat(dot(view,n)),3.))')
  m.depthWrite=false;m.transparent=true;m.forceSinglePass=true
  return batch(S.g,m)
}
// 連続する立面軸を共有できるよう、区間上の器具と窓を同じ座標で指定。
export function axis(S,x,z,bx,bz){
  const len=Math.hypot(bx-x,bz-z),c=(bx-x)/len,s=(bz-z)/len,a=-Math.atan2(s,c)
  const p=(u,y,v=0)=>V(x+c*u-s*v,y,z+s*u+c*v)
  const put=(fn,u,y,v,w,h,d,k,a2=0,rx=0,rz=0)=>{
    const t=p(u,y,v)
    fn(t.x,y,t.z,w,h,d,k,a+a2,rx,rz)
  }
  const face=V(-s,0,c)
  const print=(str,u,y,v,w,h,d=.06,mat)=>S.print(str,p(u,y,v),face,w,h,d,mat)
  const beam=(u,y,v,l,color,r,f,[dx,dy,dz],day=0)=>{
    const l1=p(u-l/2,y,v),l2=p(u+l/2,y,v)
    const [nx,nz]=S.n
    const tx=c*dx-s*dz,tz=c*dz+s*dx
    S.light.rig.line(S.world(l1.x,y,l1.z),S.world(l2.x,y,l2.z),color,r,f,0,[nz*tx+nx*tz,dy,-nx*tx+nz*tz],day)
  }
  return {len,p,put,beam,print,face,box:put.bind(null,S.box),metal:put.bind(null,S.metal),lens:put.bind(null,S.lens),pipe:put.bind(null,S.pipe)}
}
export function meshBatch(S,mat,geo=new T.BoxGeometry()){
  const put=batch(S.g,mat,geo)
  const add=put.add
  put.add=()=>{const m=add();if(!m.count)S.g.remove(m);return m}
  return put
}
// 一枚目からのピッチを積算し、踏面・勾配の変化位置では別に高さを決める。
export function studs(S,x,z,y,cols=2,rows=1,yaw=0,c=0xc9cbcc){
  const nx=cols*5,nz=rows*5,s=Math.sin(yaw),a=Math.cos(yaw)
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const u=.06*(i-(nx-1)*.5),v=.06*(j-(nz-1)*.5)
    S.pipe(x+u*a+v*s,y+.0038,z+v*a-u*s,.027,.008,.027,c)
  }
}
export function guiding(S,x,z,y,n,yaw=0,col=0xdfa643){
  const s=Math.sin(yaw),a=Math.cos(yaw)
  for(let i=0;i<n;i++){
    const v=.3*(i-(n-1)*.5)
    S.box(x+v*s,y+.003,z+v*a,.3,.006,.3,col,yaw)
    for(let j=0;j<4;j++){
      const u=.075*(j-1.5)
      S.box(x+u*a+v*s,y+.009,z+v*a-u*s,.029,.008,.263,0xe9b847,yaw)
    }
  }
}
