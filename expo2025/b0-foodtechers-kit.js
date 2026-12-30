// 4台の面を積む道具と材質。外の光と影は会場共通の材質を使い、車内の灯りと黒い塗装の映り込みだけを足す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const {sin,cos,hypot,abs,max,PI}=Math,TAU=2*PI
const tone=new Map()
export const rgb=c=>{if(Array.isArray(c))return c;if(!tone.has(c)){const v=parseInt(c.slice(1),16);tone.set(c,[v>>16,v>>8&255,v&255].map(x=>x/255))}return tone.get(c)}
// 色は共通材質の約束どおり表示の値のまま渡す。lamp は [昼に車内へ回る光, 車内灯, 映り込み]。
export const M=(c,gloss=0,day=0,lamp=0)=>({c:rgb(c),l:[day,lamp,gloss]})
export const white=[.998,.002]
const output='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
export function paint(light,map){
 const mat=light.material(10,map,[1,1,1],true)
 mat.vertexShader='attribute vec3 lamp;\nvarying vec3 lit;\n'+mat.vertexShader.replace('U=uv;','U=uv;lit=lamp;')
 mat.fragmentShader='varying vec3 lit;\n'+mat.fragmentShader.replace(output,`
  if(lit.z>.001){
   vec3 rayF=reflect(-view,n);
   vec3 envF=mix(vec3(.36,.355,.35)*(1.-.93*power),atmosphere(rayF),smoothstep(-.06,.20,rayF.y));
   result=mix(result,envF,lit.z*(.05+.72*pow(1.-sat(dot(n,view)),4.)));
  }
  result+=base*(vec3(.40,.42,.44)*lit.x*(1.-power)+vec3(1.,.94,.84)*lit.y*mix(.42,1.,power));
  `+output)
 return mat
}
// 透ける面。uv.y が0なら窓の硝子、1なら後部の透明な垂れ幕。
export function clear(light){
 const m=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal),view=normalize(cameraPosition-P);
   if(dot(n,view)<0.)n=-n;
   float dark=max(night,smoothstep(.14,.79,after)),edge=pow(1.-clamp(dot(n,view),0.,1.),4.);
   vec3 ray=reflect(-view,n),env=mix(vec3(.30,.30,.29)*(1.-dark*.9),atmosphere(ray),smoothstep(-.10,.22,ray.y));
   float fold=.5+.5*sin(U.x*46.+1.7*sin(U.x*13.)),film=step(.5,U.y);
   vec3 sheet=mix(vec3(.70,.72,.73),vec3(.11,.12,.15),dark)*(.72+.42*fold);
   vec3 c=mix(env,sheet,film*(1.-.6*edge));
   float a=mix(.09+.62*edge,.40+.28*fold+.3*edge,film);
   gl_FragColor=vec4(haze(c,P),min(a,.92));
  }`})
 m.forceSinglePass=true;m.allowOverride=false
 return m
}
// 車の座標 [s,y,w] で面を積む。pose を替えると会場の座標（中心からの差）へ直して書く。
export function builder(mobile){
 const pos=[],nor=[],uv=[],col=[],lamp=[],ix=[]
 let P=[0,0,1,0]
 const api={
  mobile,get count(){return ix.length/3},tri(a,b,c){ix.push(a,b,c)},
  pose(x=0,z=0,d=[1,0]){P=[x,z,d[0],d[1]];return api},
  v(p,n,m,t=white){
   const [x,z,a,b]=P
   pos.push(x+p[0]*a-p[2]*b,p[1],z+p[0]*b+p[2]*a);nor.push(n[0]*a-n[2]*b,n[1],n[0]*b+n[2]*a)
   uv.push(t[0],t[1]);col.push(...m.c);lamp.push(...m.l)
   return pos.length/3-1
  },
  // 4点は面の表から見て反時計回り。法線は形から出す。
  quad(p,m,t){
   const u=[0,1,2].map(k=>p[1][k]-p[0][k]),v=[0,1,2].map(k=>p[3][k]-p[0][k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;n=n.map(x=>x/l)
   const i=p.map((q,j)=>api.v(q,n,m,t?.[j]));ix.push(i[0],i[1],i[2],i[0],i[2],i[3])
  },
  box(s0,s1,y0,y1,w0,w1,m,skip=''){
   const f={
    s:[[s0,y0,w0],[s0,y0,w1],[s0,y1,w1],[s0,y1,w0]],S:[[s1,y0,w1],[s1,y0,w0],[s1,y1,w0],[s1,y1,w1]],
    y:[[s0,y0,w0],[s1,y0,w0],[s1,y0,w1],[s0,y0,w1]],Y:[[s0,y1,w1],[s1,y1,w1],[s1,y1,w0],[s0,y1,w0]],
    w:[[s1,y0,w0],[s0,y0,w0],[s0,y1,w0],[s1,y1,w0]],W:[[s0,y0,w1],[s1,y0,w1],[s1,y1,w1],[s0,y1,w1]]}
   for(const k in f)if(!skip.includes(k))api.quad(f[k],m)
  },
  // 中心 o、寸法 [長さ,高さ,奥行き]、床の上の向き yaw と前後の傾き tip を持つ箱。
  slab(o,[l,h,d],m,yaw=0,tip=0){
   const c=cos(yaw),s=sin(yaw),C=cos(tip),S=sin(tip),at=(x,y,z)=>{const Y=y*C-z*S,Z=y*S+z*C;return [o[0]+x*c+Z*s,o[1]+Y,o[2]-x*s+Z*c]}
   const e=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([x,y,z])=>at(x*l/2,y*h/2,z*d/2))
   for(const f of [[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]])api.quad(f.map(i=>e[i]),m)
  },
  tube(a,b,r,m,n=8,r2=r,cap=false){
   const d=[0,1,2].map(k=>b[k]-a[k]),l=hypot(...d)||1,q=d.map(x=>x/l),g=abs(q[1])>.9?[1,0,0]:[0,1,0]
   let s=[q[1]*g[2]-q[2]*g[1],q[2]*g[0]-q[0]*g[2],q[0]*g[1]-q[1]*g[0]];const k=hypot(...s);s=s.map(x=>x/k)
   const w=[s[1]*q[2]-s[2]*q[1],s[2]*q[0]-s[0]*q[2],s[0]*q[1]-s[1]*q[0]],first=pos.length/3
   for(let i=0;i<=n;i++){const e=TAU*i/n,u=[0,1,2].map(k=>cos(e)*s[k]+sin(e)*w[k]);api.v([0,1,2].map(k=>a[k]+r*u[k]),u,m);api.v([0,1,2].map(k=>b[k]+r2*u[k]),u,m)}
   for(let i=0;i<n;i++){const j=first+2*i;ix.push(j,j+1,j+3,j,j+3,j+2)}
   if(cap)for(const [c,R,f] of [[a,r,-1],[b,r2,1]]){const o=api.v(c,q.map(x=>x*f),m),h=o+1;for(let i=0;i<=n;i++){const e=TAU*i/n;api.v([0,1,2].map(k=>c[k]+R*(cos(e)*s[k]+sin(e)*w[k])),q.map(x=>x*f),m)}for(let i=0;i<n;i++)f>0?ix.push(o,h+i+1,h+i):ix.push(o,h+i,h+i+1)}
  },
  // 回転体。axis 'y' は床の上の物、'w' は車輪（profile の2つ目は窓口側が負の奥行き）。
  lathe(o,profile,m,n=18,axis='y'){
   const first=pos.length/3,c=profile.length
   for(let j=0;j<c;j++){
    const [r,h]=profile[j],a=profile[max(0,j-1)],b=profile[Math.min(c-1,j+1)];let x=b[1]-a[1],y=a[0]-b[0];const l=hypot(x,y)||1;x/=l;y/=l
    const k=Array.isArray(m)?m[j]:m
    for(let i=0;i<=n;i++){const e=TAU*i/n,p=cos(e),q=sin(e);axis==='y'?api.v([o[0]+p*r,o[1]+h,o[2]+q*r],[p*x,y,q*x],k):api.v([o[0]+p*r,o[1]+q*r,o[2]+h],[p*x,q*x,y],k)}
   }
   for(let j=0;j<c-1;j++)for(let i=0;i<n;i++){const k=first+j*(n+1)+i;ix.push(k,k+n+1,k+n+2,k,k+n+2,k+1)}
  },
  // [s,y] の輪郭を w の向きへ押し出す。side を付けると両側の面も張る。
  extrude(outline,w0,w1,m,side=true,rim=true){
   const V=outline.map(q=>new T.Vector2(...q)),ccw=T.ShapeUtils.area(V)>0
   if(side){const f=T.ShapeUtils.triangulateShape(V,[]);for(const [w,z] of [[w0,-1],[w1,1]]){const i=outline.map(q=>api.v([q[0],q[1],w],[0,0,z],m));for(const t of f)(z>0)===ccw?ix.push(i[t[0]],i[t[1]],i[t[2]]):ix.push(i[t[0]],i[t[2]],i[t[1]])}}
   if(rim)for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],[p,q]=ccw?[a,b]:[b,a];api.quad([[p[0],p[1],w1],[p[0],p[1],w0],[q[0],q[1],w0],[q[0],q[1],w1]].reverse(),m)}
  },
  // 印刷面。o は左上、a は右、b は下へ向かう辺。e は印刷表の一区画。
  print(e,o,a,b,m){
   if(!e)throw Error('印刷面がありません')
   const g=(i,j)=>[0,1,2].map(k=>o[k]+a[k]*i+b[k]*j),t=(i,j)=>[e.x+e.w*i,e.y-e.h*j]
   api.quad([g(0,1),g(1,1),g(1,0),g(0,0)],m,[t(0,1),t(1,1),t(1,0),t(0,0)])
  },
  geometry(){
   const g=new T.BufferGeometry(),F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n),B=(a,n,k)=>{const o=new Uint8Array(a.length);for(let i=0;i<a.length;i++)o[i]=Math.round(255*Math.min(1,Math.max(0,a[i]/k)));return new T.BufferAttribute(o,n,true)}
   g.setAttribute('position',F(pos,3));g.setAttribute('normal',F(nor,3));g.setAttribute('uv',F(uv,2));g.setAttribute('color',B(col,3,1));g.setAttribute('lamp',F(lamp,3))
   g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere()
   return g
  }
 }
 return api
}
