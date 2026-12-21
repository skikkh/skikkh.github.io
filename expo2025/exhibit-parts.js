import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
// 館ごとに床、展示、吊り材をまとめる。配信用画像・外部テクスチャは不要。
export function exhibitParts(meshes,base,light,pose,group){
 const [x,z,c,s]=pose,parts=[]
 const xyz=(u,y,d)=>[x+c*u-s*d,y+base.position.y,z-s*u-c*d]
 function add(geo,material,name,range=48,count=0){
  const m=count?new T.InstancedMesh(geo,material,count):new T.Mesh(geo,material)
  m.name=(group===52?'P26 ':'S12 ')+name;m.userData.group=group
  geo.computeBoundingSphere()
  meshes.push(m);parts.push([m,range])
  return m
 }
 function material(shader,uniforms={}){
  return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},
   fragmentShader:varying+air+`
   uniform float captureFloor;
   float grain(vec2 pos){
    vec3 h=fract(vec3(pos.xyx)*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z)-.5;
   }
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal);
    vec3 eye=normalize(cameraPosition-P);
    if(dot(n,eye)<0.)n=-n;
    float on=max(night,after);
    vec3 tint=col;
   `+shader+`
    gl_FragColor=vec4(haze(tint,P),1.);
   }`})
 }
 function batch(){
  const pos=[],C=[],uv=[],ix=[]
  function face(color,points,coords){
   const j=pos.length/3
   for(let i=0;i<points.length;i++){
    pos.push(...xyz(...points[i]));C.push(...color);uv.push(...(coords?.[i]||[0,0]))
    if(i>=2)ix.push(j,j+i-1,j+i)
   }
  }
  function panel(color,a,b,bottom,top,uv){
   face(color,[[a[0],bottom,a[1]],[b[0],bottom,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],uv)
  }
  function strip(color,a,b,y,w,h=0,uv){
   const dx=b[0]-a[0],dz=b[1]-a[1],f=.5*w/Math.hypot(dx,dz)
   const v=[a,b,b,a].map(([u,d],i)=>[u+(i<2?1:-1)*f*dz,d-(i<2?1:-1)*f*dx])
   face(color,v.map(([u,d])=>[u,y+h,d]),uv)
   if(h)for(let j=0;j<4;j++)panel(color,v[j],v[(j+1)%4],y,y+h)
  }
  function geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ix);g.computeVertexNormals()
   return g
  }
  const mesh=(name,mat,range)=>add(geometry(),mat,name,range)
  return {face,strip,panel,mesh,geometry}
 }
 // 更新は区画の読込中のみ。窓の裏の面は外装が遠景に戻るまで残す。
 meshes.exhibitView=p=>{
  const a=p.x-x,b=p.z-z,u=c*a-s*b,d=-s*a-c*b
  const distance=Math.hypot(Math.max(0,Math.abs(u)-8),Math.max(0,-d,d-(group===52?41:15)),Math.max(0,p.y-7))
  for(const [m,r] of parts)m.visible=distance<r
 }
 return {xyz,add,batch,material}
}
