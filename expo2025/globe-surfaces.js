import * as T from './lib/three.module.min.js'
// PLATEAU の楕円体を含む館。LOD間で中心／半径や分割数が異なる。
// 三角形の全頂点が外殻上のときだけ発光させる。正面から見た円を壁に投影しない。
export function classifyShell(mesh,near){
  const {group}=mesh.userData
  if(group!==81&&group!==76)return
  const [x,y,z,r,limit]=group===81?
    [-275.33687,8.27499,33.21515,5.60049,near?.006:.591]:
    near?[-288.131,7.705,-5.126,9.304,.146]:[-288.059,7.826,-5.242,9.094,.213]
  const geo=mesh.geometry
  const pos=geo.getAttribute('position'),index=geo.getIndex().array
  const mask=new Uint8Array(pos.count)
  for(let i=0;i<pos.count;i++){
    const d=Math.hypot(pos.getX(i)-x,pos.getY(i)-y,pos.getZ(i)-z)
    mask[i]=Math.abs(d-r)<limit?1:0
  }
  // GLSL flat の値は最後の頂点から来る。境界をまたぐ面では発光しない側を最後にする。
  let count=0
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    if(!mask[c])continue
    if(!mask[b]){index[i]=c;index[i+1]=a;index[i+2]=b}
    else if(!mask[a]){index[i]=b;index[i+1]=c;index[i+2]=a}
    else count++
  }
  if(!count)return
  mesh.userData.shellFaces=count
  geo.setAttribute('onShell',new T.BufferAttribute(mask,1))
  mesh.material.uniforms.shellMode.value=1
}

// オランダ館の詳細モデルの球体にだけFRPの継ぎ目を描く。
export const shellJoints=`
 if(emitter>1.5){
   vec3 d=normalize(P-vec3(-275.33687,8.27499,33.21515));
   float a=atan(d.x,d.z)*2.546479+.193;
   float v=asin(clamp(d.y,-1.,1.))*2.546479-.49;
   float j=floor(v),q=fract(v);
   float ax=a+.5*j;
   float s0=abs(fract(ax-.5*q+.5)-.5);
   float s1=abs(fract(ax+.5*q+.5)-.5);
   float px=max(.001,fwidth(a)+fwidth(v));
   float l=min(min(s0,s1)*max(.4,1.-d.y*d.y),min(q,1.-q));
   float cut=(1.-smoothstep(.002,.005+.41*px,l))*min(1.,.021/px);
   vec2 uv=vec2(a*.375,v*.36);
   vec2 mottling=texture2D(grain,uv).rg;
   result*=1.+.256*(mottling.g-.53)+.163*(mottling.r-.49)-.249*cut;
 }`
