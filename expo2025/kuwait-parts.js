// P27。模型の正面軸。座標は右、上、前庭方向の順。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const c=.95252088,s=-.30447328
export const x0=99.24571991,z0=26.77737045
export const location27=(x,z)=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
export const turn=Math.PI*2
export function parts27(meshes,light,base){
 let P=[],C=[],U=[],J=[]
 // 細工の局所座標に2軸必要な面だけ第5成分で材質内の位置も渡す。
 function vertex(paint,[x,y,z,v=0,kind=paint[3]||0]){
  P.push(x0+x*c+z*s,y,z0-x*s+z*c)
  C.push(paint[0],paint[1],paint[2])
  U.push(kind,v)
 }
 function face(paint,...points){
  const i=P.length/3
  for(const point of points)vertex(paint,point)
  for(let k=2;k<points.length;k++)J.push(i,i+k-1,i+k)
 }
 function box(mat,x,y,z,w,h,d){
  const a=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
  const b=a.map(([u,v])=>[u,y-h/2,v]),t=a.map(([u,v])=>[u,y+h/2,v])
  face(mat,...t);face(mat,...b)
  for(let i=0;i<4;i++)face(mat,b[i],t[i],t[(i+1)%4],b[(i+1)%4])
 }
 // 同じ曲面の隣接四辺形は頂点を共有する。
 function grid(mat,n,m,f){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=P.length/3
   vertex(mat,f(i/n,j/m,i,j))
   if(i&&j)J.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 }
 function beam(mat,a,b,r,k=6,end=r){
  const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  const v=new T.Vector3(0,1,0)
  if(Math.abs(n.y)>.97)v.set(1,0,0)
  v.cross(n).normalize()
  const w=n.clone().cross(v)
  grid(mat,k,1,(t,h)=>{
   const p=h?b:a,l=h?end:r
   const u=l*Math.cos(turn*t),q=l*Math.sin(turn*t)
   return [p[0]+v.x*u+w.x*q,p[1]+v.y*u+w.y*q,p[2]+v.z*u+w.z*q]
  })
 }
 function ball(mat,x,y,z,w,h=w,d=w,n=16,m=10){
  grid(mat,n,m,(u,v)=>{
   const l=Math.sin(Math.PI*v)
   return [x+w*l*Math.cos(turn*u),y+h*Math.cos(Math.PI*v),z+d*l*Math.sin(turn*u)]
  })
 }
 function finish(name,range,body,glass=false){
  if(!J.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,vertexColors:true,
   transparent:glass,depthWrite:!glass,side:T.DoubleSide,fragmentShader:varying+air+`
    uniform float captureFloor;
    float grain27(vec2 uv){
     vec3 a=fract(vec3(uv.xyx)*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
    }
    void main(){
     if(P.y<captureFloor)discard;
     vec2 q=P.xz-vec2(99.24572,26.77737);
     float x=dot(q,vec2(.952521,.304473)),z=dot(q,vec2(-.304473,.952521));
     float y=P.y,k=U.x,late=max(after,night);
     vec3 V=normalize(cameraPosition-P);
     vec3 N=cross(dFdx(P),dFdy(P));
     N*=inversesqrt(max(.00000000001,dot(N,N)));
     float glint=pow(1.-sat(dot(N,V)),3.);
     float diffuse=sat(.5+.5*dot(N,sun));
     float opacity=1.;
     vec3 rgb=col;
     `+body+`
     gl_FragColor=vec4(haze(rgb,P),opacity);
    }`})
  const m=new T.Mesh(g,mat)
  m.name='P27 '+name;m.position.copy(base.position);m.userData.group=52
  const eye=new T.Vector3(),count=J.length
  m.onBeforeRender=(_r,_s,camera)=>{
   eye.setFromMatrixPosition(camera.matrixWorld)
   g.setDrawRange(0,g.boundingBox.distanceToPoint(eye)<range?count:0)
  }
  meshes.push(m)
  P=[];C=[];U=[];J=[]
 }
 return {face,box,grid,beam,ball,finish}
}
