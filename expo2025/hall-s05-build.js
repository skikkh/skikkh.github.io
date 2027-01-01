// S05 館内の部品を局所座標（a, y, c）で組み、照明込みの材質を作る。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {origin,normal,toWorld} from './hall-s05-plan.js'
export function batch(){
 const pos=[],C=[],uv=[],ix=[]
 const put=([a,y,c],k,t)=>{const [x,z]=toWorld(a,c);pos.push(x,y,z);C.push(...k);uv.push(...(t||[0,0]));return pos.length/3-1}
 function face(k,points,coords){
  const j=pos.length/3;points.forEach((p,i)=>put(p,k,coords?.[i]))
  for(let i=2;i<points.length;i++)ix.push(j,j+i-1,j+i)
 }
 // 壁。p から q へ、見る側の左から右に渡す。uv は版面の左下が 0,0。
 function wall(k,p,q,y0,y1,t=[0,0,1,1]){
  face(k,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[[t[0],t[1]],[t[2],t[1]],[t[2],t[3]],[t[0],t[3]]])
 }
 function slab(k,a0,a1,c0,c1,y){face(k,[[a0,y,c0],[a1,y,c0],[a1,y,c1],[a0,y,c1]],[[0,0],[1,0],[1,1],[0,1]])}
 // 底面の四隅を回した箱。yaw は a 軸から c 軸へ。
 function box(k,a,y,c,w,h,d,yaw=0){
  const s=Math.sin(yaw),t=Math.cos(yaw),P=(i,j,l)=>{const u=i*w/2,v=l*d/2;return [a+u*t-v*s,y+j*h/2,c+u*s+v*t]}
  for(const [q,r,m]of [[[-1,-1,1],[1,-1,1],[0,1]],[[1,-1,-1],[-1,-1,-1],[0,1]],[[1,-1,1],[1,-1,-1],[0,1]],[[-1,-1,-1],[-1,-1,1],[0,1]]])face(k,[P(...q),P(...r),P(r[0],1,r[2]),P(q[0],1,q[2])])
  face(k,[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)]);face(k,[P(-1,-1,1),P(-1,-1,-1),P(1,-1,-1),P(1,-1,1)])
 }
 // なめらかな回転体。輪切り rows=[[t,r]] を p から q の軸に沿って置く。
 function turn(k,p,q,rows,n=12,cap=true){
  const d=new T.Vector3(...q).sub(new T.Vector3(...p)),l=d.length();d.normalize()
  const u=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),v=d.clone().cross(u),rings=[]
  for(const [t,r]of rows){const ring=[];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,m=r*Math.cos(a),o=r*Math.sin(a);ring.push(put([p[0]+d.x*l*t+u.x*m+v.x*o,p[1]+d.y*l*t+u.y*m+v.y*o,p[2]+d.z*l*t+u.z*m+v.z*o],k,[i/n,t]))}rings.push(ring)}
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=rings[j-1][i],b=rings[j-1][(i+1)%n],e=rings[j][(i+1)%n],f=rings[j][i];ix.push(a,b,e,a,e,f)}
  if(cap)for(const t of [0,rows.length-1]){const [s,r]=rows[t];if(r<.001)continue;const pts=[];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,m=r*Math.cos(a),o=r*Math.sin(a);pts.push([p[0]+d.x*l*s+u.x*m+v.x*o,p[1]+d.y*l*s+u.y*m+v.y*o,p[2]+d.z*l*s+u.z*m+v.z*o])}face(k,pts)}
 }
 const pipe=(k,p,q,r,n=8)=>turn(k,p,q,[[0,r],[1,r]],n)
 function tube(k,pts,r,n=7){for(let i=1;i<pts.length;i++)pipe(k,pts[i-1],pts[i],r,n)}
 function ball(k,p,r,n=8){const rows=[];for(let i=0;i<=n;i++){const t=i*Math.PI/n;rows.push([(1-Math.cos(t))/2,r*Math.sin(t)])}turn(k,[p[0],p[1]-r,p[2]],[p[0],p[1]+r,p[2]],rows,n+2,false)}
 // 石器。打ち欠いた面が残るよう、丸みを頂点ごとに崩して面を割る。
 function rock(k,p,[w,h,d],seed,rough=.2,tip=0,n=11,m=8){
  const hash=i=>{const t=Math.sin(i*91.7+seed*37.3)*43758.5;return t-Math.floor(t)},at=(i,j)=>{
   i%=n;const t=j*Math.PI/m,a=i*2*Math.PI/n+.3*hash(j+40),q=1-rough*hash(i+j*n),s=j===0||j===m?0:Math.sin(t)*q,narrow=1-tip*(.5-.5*Math.cos(t))
   return [p[0]+w/2*s*narrow*Math.cos(a),p[1]+h/2*(1-Math.cos(t))*(1-rough*.2*hash(i+90)*(s?1:0)),p[2]+d/2*s*narrow*Math.sin(a)]}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const g=.9+.16*hash(i*3+j*17),K=k.map(v=>v*g);if(j>0)face(K,[at(i,j),at(i+1,j),at(i+1,j+1)]);if(j<m-1)face(K,[at(i,j),at(i+1,j+1),at(i,j+1)])}
 }
 // 水平な鏡の像。高さ y の面で上下に返した同じ部材を加える。
 function reflect(y){const n=pos.length/3,m=ix.length;for(let i=0;i<n;i++){pos.push(pos[i*3],2*y-pos[i*3+1],pos[i*3+2]);C.push(...C.slice(i*3,i*3+3));uv.push(uv[i*2],uv[i*2+1])}for(let i=0;i<m;i+=3)ix.push(ix[i]+n,ix[i+2]+n,ix[i+1]+n)}
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 return {face,wall,slab,box,turn,pipe,tube,ball,rock,reflect,geometry,get count(){return ix.length/3},get data(){return {pos,ix}}}
}
const f=v=>{const s=String(+v.toFixed(5));return /[.e]/.test(s)?s:s+'.'}
export const v3=v=>`vec3(${v.map(f).join(',')})`
// 局所座標での照明。lamp は狙いを持つスポット、pane は床に映る発光面。
const kit=`
uniform float captureFloor;
vec3 toHall(vec3 d){return vec3(dot(d.xz,vec2(${f(normal[1])},${f(-normal[0])})),d.y,dot(d.xz,vec2(${f(normal[0])},${f(normal[1])})));}
float grain(vec2 pos){vec3 h=fract(vec3(pos.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z)-.5;}
float lamp(vec3 L,vec3 N,vec3 p,vec3 aim,float inner,float outer){
 vec3 d=p-L;float r=length(d);d/=max(r,.001);
 float c=dot(-d,normalize(aim-p));
 return max(0.,dot(N,d))*smoothstep(outer,inner,c)/(.3+.42*r*r);
}
float speck(vec3 p){vec3 q=floor(p);return fract(sin(dot(q,vec3(12.99,78.23,37.72)))*43758.55);}
float glowFrom(vec3 L,vec3 N,vec3 p,float reach){vec3 d=p-L;float r=length(d);return (.35+.65*max(0.,dot(N,d/max(r,.001))))/(1.+r*r*reach);}
float pane(vec3 o,vec3 r,vec3 c,vec2 size,float sideways){
 float along=mix(r.z,r.x,sideways),t=mix(c.z-o.z,c.x-o.x,sideways)/(abs(along)<.0001?.0001:along);
 if(t<0.)return 0.;
 vec3 q=o+r*t-c;vec2 e=abs(vec2(mix(q.x,q.z,sideways),q.y))-size;float soft=.05+.11*t;
 return (1.-smoothstep(-soft,soft,e.x))*(1.-smoothstep(-soft*1.6,soft*1.6,e.y));
}
`
// body は tint（色）と、局所の位置 L・法線 N・視線 E、夜の度合い on を使って色を決める。
export function material(light,body,{map,extra='',transparent=false,uniforms={},side=T.DoubleSide}={}){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side,transparent,depthWrite:!transparent,
  uniforms:{...light.uniforms,...(map?{sheet:map}:{}),...uniforms},
  fragmentShader:varying+air+kit+(map?'uniform sampler2D sheet;\n':'')+extra+`
  void main(){
   if(P.y<captureFloor)discard;
   vec3 L=toHall(P-vec3(${f(origin[0])},0.,${f(origin[1])}));
   vec3 eye=normalize(cameraPosition-P);
   vec3 gn=normalize(toolNormal);if(dot(gn,eye)<0.)gn=-gn;
   vec3 N=toHall(gn),E=toHall(eye),tint=col;
   float on=max(night,after),alpha=1.;
   ${body}
   gl_FragColor=vec4(haze(tint,P),alpha);
  }`})
 return m
}
// 版面を一枚ずつ遅れて描く。離れている間は 1 画素の平均色だけを持つ。
export function sheets(renderer,mobile){
 const list=[],flat=(c,a=255)=>{const t=new T.DataTexture(new Uint8Array([...c,a]),1,1);t.needsUpdate=true;return t}
 const cap=Math.min(4096,renderer?.capabilities?.maxTextureSize||4096)
 function sheet(name,size,ppm,paint,average=[120,118,112],clear=false){
  const uniform={value:flat(average,clear?0:255)},item={name,uniform,ready:false,draw(){
   if(item.ready||typeof document==='undefined')return
   item.ready=true
   const k=Math.min(ppm*(mobile?.52:.86),cap/Math.max(...size)),canvas=document.createElement('canvas')
   canvas.width=Math.max(2,Math.round(size[0]*k));canvas.height=Math.max(2,Math.round(size[1]*k))
   const ctx=pen(canvas.getContext('2d',{alpha:clear}),letters);if(!ctx)return
   ctx.scale(canvas.width/size[0],canvas.height/size[1]);paint(ctx,...size)
   const t=new T.CanvasTexture(canvas);t.anisotropy=mobile?4:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
   // 転送後は描画元のメモリを返す。
   t.onUpdate=()=>{t.onUpdate=null;canvas.width=canvas.height=1}
   uniform.value.dispose();uniform.value=t
  }}
  list.push(item);return uniform
 }
 return {sheet,list,next(){const i=list.find(q=>!q.ready);i?.draw();return !!i},dispose(){for(const i of list)i.uniform.value.dispose()}}
}
