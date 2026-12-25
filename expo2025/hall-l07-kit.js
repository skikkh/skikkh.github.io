import * as T from './lib/three.module.min.js'
import {inset} from './dome-shell.js'
import {air,vert,varying} from './light.js'
// ジュニアSDGsキャンプ（サステナドーム）の寸法。単位m、X東・Z南・Y上。
// 外殻は建物44の断面13段を楕円で当てはめた値。最大残差0.21m。資料の23.2×18.2×5.45mと合う。
const cx=-719.93,cz=-304.25,dc=Math.cos(24*Math.PI/180),ds=Math.sin(24*Math.PI/180),long=1.26
const table=[[0,5.42],[1.7,5.3],[2.8,5.1],[3.5,4.9],[4.55,4.5],[5.5,4],[6.25,3.5],[6.83,3],[7.36,2.5],[7.8,2],[8.1,1.5],[8.5,1],[8.76,.6],[8.97,.3],[9.2,0]]
export function shellRadius(x,z){
 const a=x-cx,b=z-cz
 return Math.hypot(dc*a+ds*b,(dc*b-ds*a)/long)
}
export function outerHeight(r){
 for(let i=1;i<table.length;i++){
  const [a,h]=table[i-1],[b,k]=table[i]
  if(r<=b)return h+(k-h)*(r-a)/(b-a)
 }
 return -(r-9.2)*1.4
}
// 躯体167mmと吹付け33mm。断面図（No.16 壁の断面構成）の厚さを内側へ取る。
// 上に行くほど殻の中心が北東へ0.3mほど寄る実測の偏りと、天窓の高さ4.26mに合わせる。
export function inner(x,z){
 const r=shellRadius(x,z),k=Math.max(0,Math.min(1,(8.7-r)/2.4)),s=k*k*(3-2*k)
 return outerHeight(shellRadius(x-.24*s,z+.22*s)+.17)-.12-.13*s
}
export const dome=(r,t)=>{const u=r*Math.cos(t),v=long*r*Math.sin(t);return [cx+dc*u-ds*v,cz+ds*u+dc*v]}
export const center=[cx,cz]
export const floorY=.015
// 東アーチの既設座標。lx は外から見て右、lz は外向き。
export const gate=(lx,lz)=>[-710.8302+lz,-306.0856-lx]
export const lip=x=>[2.526-.242*x*x,.07-.104*(10.56-x*x)]
// 風除室のガラス面。奥の白い壁の左端から、アーチの南の脚元まで。
export const glassA=gate(-2.56,inset(-2.56)),glassB=gate(-3.23,-.12)
const gx=glassB[0]-glassA[0],gz=glassB[1]-glassA[1],gl=Math.hypot(gx,gz)
export const glassLength=gl
export const glassAt=(d,n=0)=>[glassA[0]+(gx*d-gz*n)/gl,glassA[1]+(gz*d+gx*n)/gl]
// 正なら風除室側（南）。
export const glassSide=(x,z)=>(gx*(z-glassA[1])-gz*(x-glassA[0]))/gl
// 有孔板の壁。館内側の面と風除室側の面。
export const partition={face:-714.12,back:-714,open:[-302.55,-300.6],end:-300.3,turn:[-714.78,-297.8],head:2.1}
// 西の設備庭に面した既設の切断面。館内側に収まる線。
const west=[[-729.67,-302.05],[-728.96,-302.65],[-727.4,-304.82],[-726.05,-306.92],[-725.38,-309.42],[-724.88,-312.06],[-724.94,-312.77]]
export const westWall=west.slice(1,-1).map(([x,z])=>[x+.15,z])
export function westSide(x,z){
 if(z>-302.05||z<-313)return 9
 for(let i=1;i<west.length;i++){
  const [a,b]=west[i-1],[c,d]=west[i]
  if(z<=b&&z>=d)return x-(a+(c-a)*(z-b)/(d-b))-.14
 }
 return 9
}
// アーチの奥の屋外。この範囲には内側の殻と館内の床を作らない。
export const recess=(x,z)=>Math.max(-713.98-x,glassSide(x,z),(-306.0856-3.25)-z)
// モニター正面を基準にした展示の座標。u は見る人から右、w は手前。
export const facing=22*Math.PI/180
export const hatch=[-723.87,-305.9]
const nx=Math.cos(facing),nz=Math.sin(facing)
const mx=hatch[0]+1.11*nx+.04*nz,mz=hatch[1]+1.11*nz-.04*nx
export const show=(u,w)=>[mx+nz*u+nx*w,mz-nx*u+nz*w]
export const showLocal=(x,z)=>{const a=x-mx,b=z-mz;return [nz*a-nx*b,nx*a+nz*b]}
export const showFrame=(u,w,turn=0)=>frame(show(u,w),turn)
// 向き turn（度）は展示の正面からの回転。right と out は平面の単位ベクトル。
function frame([x,z],turn=0){
 const a=facing+turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 return {x,z,right:[s,-c],out:[c,s]}
}
export function towards([x,z],[a,b]){
 const l=Math.hypot(a-x,b-z),c=(a-x)/l,s=(b-z)/l
 return {x,z,right:[s,-c],out:[c,s]}
}
export const at=(f,u,y,w)=>[f.x+f.right[0]*u+f.out[0]*w,y+floorY,f.z+f.right[1]*u+f.out[1]*w]
export const tone=hex=>[hex>>16&255,hex>>8&255,hex&255].map(v=>(v/255)**2.2)

export function batch(){
 const pos=[],nor=[],col=[],uv=[]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 function normal(a,b,c){
  const u=sub(b,a),v=sub(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1
  return n.map(k=>k/l)
 }
 // kind は面の仕上げ番号。文字や映像の面では coords に画像座標を渡す。
 function tri(a,b,c,color,kind=0,normals,coords){
  const n=normals||[0,0,0].map(()=>normal(a,b,c))
  if(!normals){const f=n[0];n[0]=n[1]=n[2]=f}
  ;[a,b,c].forEach((p,i)=>{pos.push(...p);nor.push(...n[i]);col.push(...(Array.isArray(color[0])?color[i]:color));uv.push(...(coords?coords[i]:[kind,0]))})
 }
 function quad(a,b,c,d,color,kind=0,coords,normals){
  tri(a,b,c,color,kind,normals&&[normals[0],normals[1],normals[2]],coords&&[coords[0],coords[1],coords[2]])
  tri(a,c,d,color,kind,normals&&[normals[0],normals[2],normals[3]],coords&&[coords[0],coords[2],coords[3]])
 }
 function box(f,u,U,y,Y,w,V,color,kind=0,skip=''){
  const p=(a,b,c)=>at(f,a,b,c)
  quad(p(u,y,V),p(U,y,V),p(U,Y,V),p(u,Y,V),color,kind)
  if(!skip.includes('b'))quad(p(U,y,w),p(u,y,w),p(u,Y,w),p(U,Y,w),color,kind)
  quad(p(u,y,w),p(u,y,V),p(u,Y,V),p(u,Y,w),color,kind)
  quad(p(U,y,V),p(U,y,w),p(U,Y,w),p(U,Y,V),color,kind)
  quad(p(u,Y,V),p(U,Y,V),p(U,Y,w),p(u,Y,w),color,kind)
  if(!skip.includes('u'))quad(p(u,y,w),p(U,y,w),p(U,y,V),p(u,y,V),color,kind)
 }
 // 側面の輪郭 [[w,y],…] を幅方向へ押し出す。左右の側板も張る。
 function profile(f,u,U,points,color,kind=0){
  for(let i=0;i<points.length;i++){
   const [a,b]=points[i],[c,d]=points[(i+1)%points.length]
   quad(at(f,u,b,a),at(f,U,b,a),at(f,U,d,c),at(f,u,d,c),color,kind)
   if(i>0&&i<points.length-1)for(const x of [u,U])tri(at(f,x,points[0][1],points[0][0]),at(f,x,b,a),at(f,x,d,c),color,kind)
  }
 }
 // 軸 a→b の円筒。r は半径、hole を渡すと管になる。
 function tube(a,b,r,color,kind=0,steps=18,hole=0,cap=true,R=r){
  const d=sub(b,a),l=Math.hypot(...d),k=d.map(v=>v/l),up=Math.abs(k[1])>.9?[1,0,0]:[0,1,0]
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  let s=cross(k,up);const m=Math.hypot(...s);s=s.map(v=>v/m);const t=cross(s,k)
  const n=i=>{const g=2*Math.PI*i/steps;return [0,1,2].map(j=>s[j]*Math.cos(g)+t[j]*Math.sin(g))}
  const P=(o,g,q)=>[0,1,2].map(j=>o[j]+g[j]*q)
  for(let i=0;i<steps;i++){
   const g=n(i),h=n(i+1)
   quad(P(a,g,r),P(b,g,R),P(b,h,R),P(a,h,r),color,kind,null,[g,g,h,h])
   if(hole){
    const I=g.map(v=>-v),J=h.map(v=>-v)
    quad(P(a,g,hole),P(b,g,hole),P(b,h,hole),P(a,h,hole),color,kind,null,[I,I,J,J])
    for(const o of [a,b])quad(P(o,g,hole),P(o,g,r),P(o,h,r),P(o,h,hole),color,kind)
   }else if(cap){tri(a,P(a,g,r),P(a,h,r),color,kind);tri(b,P(b,g,R),P(b,h,R),color,kind)}
  }
 }
 // 円板。画像の円 [中心x,中心y,半径x,半径y] を渡すと印刷面になる。
 function disc(c,right,up,r,color,kind=0,cell,steps=32){
  const p=i=>{const g=2*Math.PI*i/steps;return [[0,1,2].map(j=>c[j]+r*(right[j]*Math.cos(g)+up[j]*Math.sin(g))),cell&&[cell[0]+cell[2]*Math.cos(g),cell[1]+cell[3]*Math.sin(g)]]}
  for(let i=0;i<steps;i++){const [a,A]=p(i),[b,B]=p(i+1);tri(c,a,b,color,kind,null,cell&&[[cell[0],cell[1]],A,B])}
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeBoundingSphere()
  return g
 }
 return {pos,nor,col,uv,tri,quad,box,profile,tube,disc,geometry}
}
// f(x,z)≧0 の側だけを残す。三角形ごとに辺上の交点を取る。
export function clip(triangles,f){
 const out=[]
 for(const t of triangles){
  const v=t.map(p=>f(p[0],p[2]))
  if(v.every(k=>k>=0)){out.push(t);continue}
  if(v.every(k=>k<0))continue
  const poly=[]
  for(let i=0;i<3;i++){
   const a=t[i],b=t[(i+1)%3],p=v[i],q=v[(i+1)%3]
   if(p>=0)poly.push(a)
   if(p>=0!==q>=0){const k=p/(p-q);poly.push(a.map((n,j)=>n+(b[j]-n)*k))}
  }
  for(let i=2;i<poly.length;i++)out.push([poly[0],poly[i-1],poly[i]])
 }
 return out
}
export function divide(triangles,test,times){
 for(;times--;){
  const next=[]
  for(const t of triangles){
   if(!test(t)){next.push(t);continue}
   const m=(a,b)=>a.map((v,i)=>(v+b[i])/2),[a,b,c]=t,p=m(a,b),q=m(b,c),r=m(c,a)
   next.push([a,p,r],[p,b,q],[r,q,c],[p,q,r])
  }
  triangles=next
 }
 return triangles
}

// 館内の光。会期中の写真で位置が分かる天窓、発光する箱、壁画裏と管の裏の電球色、映像面を分けて計算する。
const F=(...v)=>'vec3('+v.map(k=>k.toFixed(4)).join(',')+')'
export function roomLight(lamps,spot,wash){
 return `
 uniform float captureFloor;
 float cell(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float lump(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(cell(i),cell(i+vec3(1,0,0)),f.x),mix(cell(i+vec3(0,1,0)),cell(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(cell(i+vec3(0,0,1)),cell(i+vec3(1,0,1)),f.x),mix(cell(i+vec3(0,1,1)),cell(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 vec2 plan(vec3 p){vec2 q=p.xz-vec2(${mx.toFixed(4)},${mz.toFixed(4)});return vec2(dot(q,vec2(${nz.toFixed(6)},${(-nx).toFixed(6)})),dot(q,vec2(${nx.toFixed(6)},${nz.toFixed(6)})));}
 vec3 glowBox(vec3 q,vec3 n){float r=dot(q,q);return vec3(1.,.985,.95)*.36*(.30+.70*max(dot(n,q/sqrt(r+.02)),0.))/(r*1.15+.55);}
 vec3 room(vec3 p,vec3 n,float dayPart){
  vec3 l=vec3(.47,.468,.455)*(.80+.20*n.y);
  vec3 s=${F(hatch[0],4.35,hatch[1])}-p;float d=max(dot(s,s),.05);
  l+=vec3(.93,1.,1.05)*dayPart*2.6*max(dot(n,s/sqrt(d)),0.)*smoothstep(.0,.55,s.y/sqrt(d))/(d+1.6);
  ${lamps.map(p=>`l+=glowBox(${F(...p)}-p,n);`).join('\n  ')}
  vec3 t=${F(...spot)}-p;float away=length(t.xz);
  l+=vec3(1.05,.97,.80)*.95*(1.-smoothstep(.86,.95,away))*step(p.y,1.6)*max(n.y,.12);
  // 鹿島の管の裏の帯灯。床面近くの曲面を電球色で照らす。
  vec2 k=p.xz-vec2(${wash[0].toFixed(3)},${wash[1].toFixed(3)});
  l+=vec3(1.,.55,.30)*.62*exp(-dot(k,k)*.11)*exp(-max(p.y-.45,0.)*1.75)*(.45+.55*max(-dot(n.xz,normalize(k+vec2(.001))),0.));
  return l;
 }`
}
export function roomMaterial(light,shared,body,extra={},options={},head=''){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...extra},...options,
  fragmentShader:varying+air+shared+Object.keys(extra).map(k=>` uniform sampler2D ${k};
`).join('')+head+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,after),dayPart=1.-.94*on,dist=length(cameraPosition-P);
  vec3 tint=col;float alpha=1.;
  ${body}
  gl_FragColor=vec4(haze(tint,P),alpha);
 }`})
}
