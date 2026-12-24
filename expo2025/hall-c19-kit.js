// C19 セルビア共和国館。館の軸に合わせた座標と、館内だけで使う材質・部材の束。
// w は北東の隅から西へ、s は南へ、y は会場の高さ。既存外殻の屋根と壁の線から求めた。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export const FL=5.09,TOP=8.15
const O=[-206.28,-178.10],S=[-.0825,.9966],W=[-.9966,-.0825]
export const place=(w,s,y=FL)=>[O[0]+w*W[0]+s*S[0],y,O[1]+w*W[1]+s*S[1]]
export const local=(x,z)=>[(x-O[0])*W[0]+(z-O[1])*W[1],(x-O[0])*S[0]+(z-O[1])*S[1]]

// 種別は uv.x。0 塗装、1 床、2 発光、3 金属、4 屋外の赤い左官、5 艶のある塗装、6 屋外の舗装
export const PAINT=0,FLOOR=1,GLOW=2,METAL=3,RED=4,GLOSS=5,PAVE=6

const lamp=`
 uniform float captureFloor;
 vec2 site(vec3 p){
  vec2 q=p.xz-vec2(-206.28,-178.10);
  return vec2(dot(q,vec2(-.9966,-.0825)),dot(q,vec2(-.0825,.9966)));
 }
 float cell(vec2 q){
  vec3 h=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
 }
 float soft(vec2 q){
  vec2 i=floor(q),f=fract(q);f*=f*(3.-2.*f);
  return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y);
 }
 // 黒い天井の灯具列から壁の上寄りに落ちる光。来場写真の光だまりの間隔に合わせる。
 vec3 indoor(vec3 base,vec3 n,vec3 p){
  float h=p.y-5.09;
  float wall=1.-smoothstep(.45,.8,abs(n.y));
  float run=dot(p.xz,normalize(vec2(-n.z,n.x)+vec2(.00001)));
  float pool=.5+.5*cos(run*3.42);
  // 曲がる壁は面ごとに向きが変わるので、光だまりを均す。
  vec2 q=site(p);
  if(q.y>23.3&&q.x<4.2||q.x>11.5&&q.y>20.3&&q.y<23.3||q.x>16.55&&q.y<14.||q.x>15.88&&q.y>11.7&&q.y<14.)pool=.62;
  float spot=exp(-pow((h-2.12)/.82,2.))*(.38+.62*pool*pool);
  float side=.50+.17*smoothstep(-.1,1.5,h)+.54*spot;
  float flat_=n.y>0.?.80:.27;
  return base*mix(flat_,side,wall)*vec3(1.035,1.,.948);
 }
`
function shader(body,extra=''){
 return varying+air+extra+lamp+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,after);
  vec3 tint=col;
 `+body+`
  gl_FragColor=vec4(haze(tint,P),1.);
 }`
}
// 床は艶のある濃灰。近い壁の色だけを弱く映す。
const surfaces=`
  float kind=floor(U.x+.5);
  if(kind<.5||kind==3.||kind==5.){
   vec3 base=tint;
   tint=indoor(base,n,P);
   float gloss=kind==5.?.24:kind==3.?.42:.0;
   if(gloss>0.){
    vec3 r=reflect(-eye,n);
    float bar=smoothstep(.72,.985,r.y);
    float rim=pow(1.-max(0.,dot(n,eye)),4.);
    tint+=gloss*(bar*vec3(1.,.96,.88)*.9+rim*.35)*mix(vec3(1.),base*1.4,kind==3.?.6:.0);
   }
  }else if(kind==1.){
   vec2 q=site(P);
   float graze=pow(1.-max(0.,eye.y),3.);
   vec3 glow=vec3(0.);
   float east=exp(-max(0.,q.x-.7)*.82);
   float a=q.y;
   vec3 wallTint=mix(vec3(.05,.14,.34),vec3(.95,.62,.04),smoothstep(3.7,4.5,a));
   wallTint=mix(wallTint,vec3(.42,.47,.25),smoothstep(6.6,7.3,a));
   wallTint=mix(wallTint,vec3(.86,.02,.07),smoothstep(12.6,13.4,a));
   wallTint=mix(wallTint,vec3(.45,.30,.26),smoothstep(14.8,17.6,a));
   wallTint=mix(wallTint,vec3(.0,.30,.95),smoothstep(22.4,24.,a));
   glow+=east*wallTint*step(q.x,6.75);
   float south=26.55-(q.x-4.3)*.462-q.y;
   glow+=exp(-max(0.,south)*.82)*mix(vec3(.0,.30,.95),vec3(.24,.50,.55),smoothstep(3.6,7.,q.x))*step(q.x,12.4);
   if(q.x>8.5&&q.y>5.4&&q.y<22.6)glow+=exp(-max(0.,12.5-q.x)*.9)*vec3(.26,.42,.42)*smoothstep(9.6,11.4,q.y);
   if(q.x>7.6&&q.y<4.9)glow+=vec3(.06,.13,.35)*exp(-max(0.,q.x-7.6)*.5);
   if(q.y>5.4&&q.x>12.5)glow+=vec3(.36,.29,.35)*exp(-max(0.,q.y-5.45)*.34)*.6;
   float grain=soft(P.xz*9.)*.5+soft(P.xz*31.)*.5;
   vec2 seam=abs(fract(vec2(q.x/1.98+.31,q.y/7.4+.12))-.5)*vec2(1.98,7.4);
   float width=.0022+length(cameraPosition-P)*.0011;
   float joint=min(smoothstep(.99-width,.99,seam.x+.0),1.)+smoothstep(3.7-width,3.7,seam.y);
   tint=base_floor*(.86+.28*grain)+glow*(.07+.42*graze);
   tint*=1.-.33*clamp(joint,0.,1.)*.75;
   tint+=vec3(.055,.056,.06)*graze;
  }else if(kind==2.){
   tint*=1.12;
  }else if(kind==4.){
   // 吹抜けの縁で日差しが切れる。縁の五角形は既存屋根の開口。
   vec2 q=site(P);
   float rough=soft(vec2(q.x+q.y,P.y)*23.)+.6*soft(vec2(q.x-q.y,P.y)*67.);
   vec3 base=tint*(.87+.17*rough);
   float up=max(0.,10.6-P.y);
   vec3 ray=sun;
   float lit=max(0.,dot(n,ray));
   if(ray.y>.03){
    vec2 e=site(P+ray*(up/ray.y));
    float inside=min(min(e.x-13.05,e.y-12.5),20.05-e.y);
    inside=min(inside,dot(e-vec2(16.2,12.5),vec2(-.706,.708)));
    inside=min(inside,dot(e-vec2(15.65,20.05),vec2(-.708,-.706)));
    lit*=smoothstep(-.012,.035,inside);
   }else lit=0.;
   float sky=.42+.34*smoothstep(2.6,10.6,P.y)+.12*n.y;
   vec3 day=base*(sky*vec3(.93,.93,.98)+lit*mix(vec3(.95,.90,.80),vec3(1.05,.60,.35),dusk));
   vec3 dark=base*(.13+.50*exp(-(10.6-P.y)*.23))*vec3(1.25,.92,.62);
   tint=mix(day,dark,on);
  }else{
   float rough=soft(P.xz*41.)+.5*soft(P.xz*97.);
   vec3 base=tint*(.86+.18*rough);
   tint=base*mix(vec3(.62)+.42*max(0.,dot(n,sun)),vec3(.20,.185,.17),on);
  }
`
export function finishes(light){
 const make=(body,extra,uniforms={})=>new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,...uniforms},fragmentShader:shader(body,extra)})
 return {
  solid:()=>make(surfaces.replace('base_floor','tint')),
  // 印刷面は壁の色に版を重ねる。輝度は壁と同じ灯具で決め、投影の範囲だけ uv の外で明るさを持たせる。
  print:(map,gain=0)=>make(`
   vec4 ink=texture2D(sheet,U);
   vec3 base=tint*(1.-ink.a)+ink.rgb;
   tint=mix(indoor(base,n,P),base*1.06,lift);
  `,'uniform sampler2D sheet;uniform float lift;',{sheet:{value:map},lift:{value:gain}})
 }
}

export function batch(){
 const pos=[],nor=[],C=[],uv=[],ix=[]
 const v=new T.Vector3(),m3=new T.Matrix3(),hue=new T.Color()
 function rgb(c){
  if(Array.isArray(c))return c
  hue.set(c);hue.convertLinearToSRGB()
  return [hue.r,hue.g,hue.b]
 }
 // 点は [w,s,y]。面の向きは材質側で視点へ向ける。
 function face(color,points,kind=PAINT,coords){
  const c=rgb(color),p=points.map(q=>place(...q)),j=pos.length/3
  const a=v.fromArray(p[1]).sub(new T.Vector3().fromArray(p[0])).clone()
  let n=new T.Vector3()
  for(let i=2;i<p.length&&n.lengthSq()<1e-12;i++)n.crossVectors(a,new T.Vector3().fromArray(p[i]).sub(new T.Vector3().fromArray(p[0])))
  n.normalize()
  p.forEach((q,i)=>{
   pos.push(...q);nor.push(n.x,n.y,n.z);C.push(...c)
   if(coords)uv.push(...coords[i]);else uv.push(kind,0)
   if(i>1)ix.push(j,j+i-1,j+i)
  })
 }
 const wall=(color,a,b,y0,y1,kind,coords)=>face(color,[[a[0],a[1],y0],[b[0],b[1],y0],[b[0],b[1],y1],[a[0],a[1],y1]],kind,coords)
 // three の形状を世界座標へ焼き込む
 function add(geo,matrix,color,kind=PAINT){
  const c=rgb(color),p=geo.attributes.position,n=geo.attributes.normal,j=pos.length/3
  m3.getNormalMatrix(matrix)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,i).applyMatrix3(m3).normalize();nor.push(v.x,v.y,v.z)
   C.push(...c);uv.push(kind,0)
  }
  if(geo.index)for(const i of geo.index.array)ix.push(j+i)
  else for(let i=0;i<p.count;i++)ix.push(j+i)
  geo.dispose()
 }
 function mesh(material,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='C19 '+name;m.userData.group=36
  return m
 }
 return {face,wall,add,mesh,get count(){return ix.length/3}}
}

// 壁に向かって左の端 a から右の端 b へ。x 右、y 床から上、z 手前。
export function plane(a,b,floor=FL){
 const l=new T.Vector3(...place(a[0],a[1],floor)),r=new T.Vector3(...place(b[0],b[1],floor))
 const x=r.clone().sub(l),width=x.length();x.normalize()
 const y=new T.Vector3(0,1,0),z=x.clone().cross(y)
 const base=new T.Matrix4().makeBasis(x,y,z).setPosition(l)
 const at=(u,h,d=0,turn=null)=>{
  const m=base.clone().multiply(new T.Matrix4().makeTranslation(u,h,d))
  if(turn)m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn)))
  return m
 }
 const ground=(u,d=0)=>{const p=new T.Vector3(u,0,d).applyMatrix4(base);return local(p.x,p.z)}
 const site=m=>[...local(m.x,m.z),m.y]
 return {at,width,ground,base,site}
}

// 壁面座標の部材
export function craft(b,face){
 const at=face.at
 const box=(color,x,y,z,w,h,d,kind,turn=0)=>b.add(new T.BoxGeometry(w,h,d),at(x,y,z,[0,0,turn]),color,kind)
 const rod=(color,x,y,z,r,l,kind,turn=[0,0,0],r2=r,n=14)=>b.add(new T.CylinderGeometry(r2,r,l,n),at(x,y,z,turn),color,kind)
 const disc=(color,x,y,z,r,l,kind,n=28)=>rod(color,x,y,z,r,l,kind,[Math.PI/2,0,0],r,n)
 const ball=(color,x,y,z,r,kind,n=16)=>b.add(new T.SphereGeometry(r,n,Math.round(n*.65)),at(x,y,z),color,kind)
 const ring=(color,x,y,z,r,tube,kind,n=40,k=8)=>b.add(new T.TorusGeometry(r,tube,k,n),at(x,y,z),color,kind)
 const arc=(color,x,y,z,r,tube,from,sweep,kind,n=30)=>b.add(new T.TorusGeometry(r,tube,7,n,sweep),at(x,y,z,[0,0,from]),color,kind)
 function tube(color,points,r,kind,closed=false,k=7){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p[1],p[2]??.03)),closed,'catmullrom',.35)
  b.add(new T.TubeGeometry(line,Math.max(8,points.length*6),r,k,closed),face.base,color,kind)
 }
 // 折れ線に沿う帯（壁画の縁取りの軌道）。幅と出を持つ。
 function band(color,points,width,depth,z=0,closed=false,kind=GLOSS){
  const p=points.map(q=>new T.Vector2(q[0],q[1])),n=p.length,L=[],R=[]
  for(let i=0;i<n;i++){
   const a=p[closed?(i+n-1)%n:Math.max(0,i-1)],c=p[closed?(i+1)%n:Math.min(n-1,i+1)]
   const u=p[i].clone().sub(a),v=c.clone().sub(p[i])
   if(u.lengthSq()<1e-9)u.copy(v);if(v.lengthSq()<1e-9)v.copy(u)
   u.normalize();v.normalize()
   const t=u.clone().add(v);if(t.lengthSq()<1e-4)t.copy(v);t.normalize()
   const k=Math.min(2,1/Math.max(.35,t.dot(v)))*width/2
   L.push([p[i].x-t.y*k,p[i].y+t.x*k]);R.push([p[i].x+t.y*k,p[i].y-t.x*k])
  }
  const g=new T.BufferGeometry(),pos=[],e=closed?n:n-1
  const quad=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d)
  for(let i=0;i<e;i++){
   const j=(i+1)%n,f=z+depth
   quad([...R[i],f],[...R[j],f],[...L[j],f],[...L[i],f])
   quad([...L[i],z],[...L[i],f],[...L[j],f],[...L[j],z])
   quad([...R[i],f],[...R[i],z],[...R[j],z],[...R[j],f])
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
  b.add(g,face.base,color,kind)
 }
 function plate(color,shape,x,y,z,depth,kind,turn=0,curveSegments=10){
  b.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments}),at(x,y,z,[0,0,turn]),color,kind)
 }
 // 紙片のように壁へ沿う印刷。uv は紙面の左上原点の矩形 [x,y,w,h]（0〜1）
 function print(p,color,x,y,w,h,z,[u,t,du,dv]){
  const m=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,c])=>new T.Vector3(a,c,z).applyMatrix4(face.base))
  const q=m.map(o=>[...local(o.x,o.z),o.y])
  p.face(color,q,0,[[u,1-t-dv],[u+du,1-t-dv],[u+du,1-t],[u,1-t]])
 }
 return {...face,box,rod,disc,ball,ring,arc,tube,band,plate,print}
}
export const shape=points=>{const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
export {T}
