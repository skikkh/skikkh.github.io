// P03 館内の部品と材質。頂点色と描き起こした版面だけを使い、実写画像は持たない。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {axis,world} from './hall-p03-plan.js'

// 仕上げの種類。uv.x を負にして材質番号を渡す。
export const K={paint:1,lamp:2,floor:3,plank:4,bone:5,carpet:6,deck:7,metal:8,leaf:9,slate:10,tile:11,grass:12,wave:13,walnut:14,stone:15,cloth:16}
const rgb=c=>Array.isArray(c)?c:[c>>16&255,c>>8&255,c&255]

export function kit(slots,mobile){
 const parts=new Map(),solids=[],glassy=[]
 let F={o:[0,0],r:[1,0],f:[0,1]},buf
 function part(id,range=0){
  if(!parts.has(id))parts.set(id,{pos:[],nor:[],col:[],uv:[],ix:[],range})
  buf=parts.get(id)
 }
 const place=(s,q)=>[F.o[0]+F.r[0]*s+F.f[0]*q,F.o[1]+F.r[1]*s+F.f[1]*q]
 function frame(o,r,f,fn){const old=F;F={o,r,f};fn();F=old}
 // 内側の枠から外側の枠を続けて使う。
 function inner(s,q,yaw,fn){
  const o=place(s,q),c=Math.cos(yaw),n=Math.sin(yaw)
  const r=[F.r[0]*c+F.f[0]*n,F.r[1]*c+F.f[1]*n],f=[F.f[0]*c-F.r[0]*n,F.f[1]*c-F.r[1]*n]
  frame(o,r,f,fn)
 }
 const xyz=([s,y,q])=>{const [u,d]=place(s,q),[x,z]=world(u,d);return [x,y,z]}
 function raw(target,p,color,uv){
  let nx=0,ny=0,nz=0
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])
  }
  const l=Math.hypot(nx,ny,nz)
  if(!(l>1e-9))return
  const c=rgb(color),j=target.pos.length/3
  for(let i=0;i<p.length;i++){
   target.pos.push(p[i][0],p[i][1],p[i][2]);target.nor.push(nx/l,ny/l,nz/l);target.col.push(c[0],c[1],c[2])
   if(typeof uv==='number')target.uv.push(-uv,0)
   else target.uv.push(uv[i][0],uv[i][1])
   if(i>1)target.ix.push(j,j+i-1,j+i)
  }
 }
 const poly=(p,color,uv=K.paint)=>raw(buf,p.map(xyz),color,uv)
 // 中心 s,q・床からの高さ y・幅 w・奥行 l・高さ h の箱
 function box(s,q,y,w,l,h,color,kind=K.paint,yaw=0){
  const c=Math.cos(yaw),n=Math.sin(yaw)
  const v=(a,b,t)=>[s+c*a*w/2-n*b*l/2,y+t*h,q+n*a*w/2+c*b*l/2]
  const e=[[-1,-1],[1,-1],[1,1],[-1,1]]
  poly(e.map(([a,b])=>v(a,b,1)),color,kind)
  if(y>.06)poly(e.map(([a,b])=>v(a,b,0)),color,kind)
  for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];poly([v(...a,0),v(...b,0),v(...b,1),v(...a,1)],color,kind)}
 }
 // 2点を結ぶ壁。t は厚さ
 function wall(s0,q0,s1,q1,y0,y1,t,color,kind=K.paint,solid=true){
  const L=Math.hypot(s1-s0,q1-q0)
  box((s0+s1)/2,(q0+q1)/2,y0,L,t,y1-y0,color,kind,Math.atan2(q1-q0,s1-s0))
  if(solid&&y0<1.8)solids.push({a:place(s0,q0),b:place(s1,q1),h:t/2})
 }
 function lathe(s,q,y,profile,color,seg=10,kind=K.paint){
  for(let i=0;i<profile.length-1;i++){
   const [r0,h0]=profile[i],[r1,h1]=profile[i+1]
   for(let j=0;j<seg;j++){
    const a=j*2*Math.PI/seg,b=(j+1)*2*Math.PI/seg
    const p=[[s+r0*Math.cos(a),y+h0,q+r0*Math.sin(a)],[s+r0*Math.cos(b),y+h0,q+r0*Math.sin(b)],[s+r1*Math.cos(b),y+h1,q+r1*Math.sin(b)],[s+r1*Math.cos(a),y+h1,q+r1*Math.sin(a)]]
    poly(r1<.0005?p.slice(0,3):r0<.0005?p.slice(1):p,color,kind)
   }
  }
 }
 const cyl=(s,q,y,r0,r1,h,color,seg=10,kind=K.paint)=>lathe(s,q,y,[[r0,0],[r1,h],[0,h]],color,seg,kind)
 function ball(s,y,q,rx,ry,rz,color,seg=8,kind=K.paint){
  const rows=Math.max(3,seg>>1)
  const v=(i,j)=>{const a=i*Math.PI/rows-Math.PI/2,b=j*2*Math.PI/seg;return [s+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(a),q+rz*Math.cos(a)*Math.sin(b)]}
  for(let i=0;i<rows;i++)for(let j=0;j<seg;j++){
   const p=[v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)]
   poly(i===0?[p[0],p[2],p[3]]:i===rows-1?p.slice(0,3):p,color,kind)
  }
 }
 function rod(a,b,r,color,kind=K.metal,seg=4,r1=r){
  const d=[0,1,2].map(i=>b[i]-a[i]),L=Math.hypot(...d);if(L<1e-6)return
  const w=d.map(v=>v/L),h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0]
  const cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  let e=cr(w,h);const m=Math.hypot(...e);e=e.map(v=>v/m);const g=cr(w,e)
  const v=(o,j,k)=>{const t=(j+.5)*2*Math.PI/seg;return [0,1,2].map(i=>o[i]+k*(e[i]*Math.cos(t)+g[i]*Math.sin(t)))}
  for(let j=0;j<seg;j++)poly([v(a,j,r),v(a,j+1,r),v(b,j+1,r1),v(b,j,r1)],color,kind)
 }
 // 左手系の枠では手前の向きが反転する。
 const side=()=>F.r[0]*F.f[1]-F.r[1]*F.f[0]<0?-1:1
 // 版面。a は見る人の左下、b は右下。off だけ手前へ出す。
 function print(slot,a,b,y0,y1,{lit=false,off=.014,crop=[0,0,1,1],tint=0xffffff}={}){
  const o=slots[slot];if(!o)throw Error('版面がありません '+slot)
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=side(),x=(b[1]-a[1])/L*off*k,z=-(b[0]-a[0])/L*off*k
  const [l,t,r,m]=crop,base=(lit?10:0)+2*o.page
  const U=v=>base+o.u0+(o.u1-o.u0)*v,V=v=>o.v0+(o.v1-o.v0)*v
  poly([[a[0]+x,y0,a[1]+z],[b[0]+x,y0,b[1]+z],[b[0]+x,y1,b[1]+z],[a[0]+x,y1,a[1]+z]],tint,[[U(l),V(m)],[U(r),V(m)],[U(r),V(t)],[U(l),V(t)]])
 }
 // 曲面や屋根の形に合わせた自由な版面
 function sheet(slot,pts,uv,{lit=false,tint=0xffffff}={}){
  const o=slots[slot];if(!o)throw Error('版面がありません '+slot)
  const base=(lit?10:0)+2*o.page
  poly(pts,tint,uv.map(([a,b])=>[base+o.u0+(o.u1-o.u0)*a,o.v0+(o.v1-o.v0)*b]))
 }
 function screen(slot,a,b,y0,y1,off=.05){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=side(),x=(b[1]-a[1])/L*k,z=-(b[0]-a[0])/L*k,m=.022
  box((a[0]+b[0])/2+x*off*.5,(a[1]+b[1])/2+z*off*.5,y0-m,L+2*m,off,y1-y0+2*m,0x101215,K.metal,Math.atan2(b[1]-a[1],b[0]-a[0]))
  print(slot,a,b,y0,y1,{lit:true,off:off+.004})
 }
 function pane(pts,strength=1){glassy.push({p:pts.map(xyz),c:Math.round(80*strength)})}
 function vitrine(s,q,y,w,l,h,yaw=0){
  const c=Math.cos(yaw),n=Math.sin(yaw),v=(a,b,t)=>[s+c*a*w/2-n*b*l/2,y+t*h,q+n*a*w/2+c*b*l/2]
  const e=[[-1,-1],[1,-1],[1,1],[-1,1]]
  pane(e.map(([a,b])=>v(a,b,1)))
  for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];pane([v(...a,0),v(...b,0),v(...b,1),v(...a,1)]);rod(v(...a,0),v(...a,1),.006,0xd9dde0)}
 }
 const block=(s,q,w,l,yaw=0)=>{
  const c=Math.cos(yaw),n=Math.sin(yaw)
  solids.push({a:place(s-c*w/2,q-n*w/2),b:place(s+c*w/2,q+n*w/2),h:l/2})
 }
 const round=(s,q,r)=>solids.push({a:place(s,q),r})
 function meshes(light,textures){
  const out=[]
  for(const [id,o] of parts){
   if(!o.ix.length)continue
   const m=new T.Mesh(geometry(o),solid(light,textures))
   m.name='P03 館内 '+id;m.userData.group=19;m.userData.range=o.range;out.push(m)
  }
  const g={pos:[],nor:[],col:[],uv:[],ix:[]}
  for(const {p,c} of glassy)raw(g,p,[c,c,c],K.paint)
  if(g.ix.length){
   const m=new T.Mesh(geometry(g),clear(light));m.name='P03 館内 展示ケースの透明板';m.userData.group=19;m.userData.range=0;m.renderOrder=3;out.push(m)
  }
  return out
 }
 return {part,frame,inner,place,poly,box,wall,lathe,cyl,ball,rod,print,sheet,screen,pane,vitrine,block,round,meshes,solids,parts,mobile}
}

function geometry(o){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(o.pos),3))
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(o.nor),3))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(o.col),3,true))
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(o.uv),2))
 g.setIndex(new T.BufferAttribute(o.pos.length/3>65535?new Uint32Array(o.ix):new Uint16Array(o.ix),1))
 g.computeBoundingSphere()
 return g
}

const frameCode=`
 vec3 inHall(vec3 p){
  vec2 q=p.xz-vec2(${axis[0]},${axis[1]});
  return vec3(dot(q,vec2(${axis[2]},${axis[3]})),p.y,dot(q,vec2(${axis[3]},-${axis[2]})));
 }`

function solid(light,textures){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,leaf0:{value:textures[0]},leaf1:{value:textures[1]},leaf2:{value:textures[2]}},
  fragmentShader:varying+air+frameCode+`
 uniform float captureFloor;
 uniform sampler2D leaf0,leaf1,leaf2;
 float seed(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
 }
 float soft(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),mix(seed(i+vec2(0.,1.)),seed(i+vec2(1.,1.)),f.x),f.y);
 }
 // 画素より細かい粒は平均の明るさへ寄せ、歩行中のちらつきを防ぐ。
 float speck(vec2 p){
  vec2 a=fwidth(p);return mix(seed(floor(p)),.5,smoothstep(.3,.95,max(a.x,a.y)));
 }
 float joint(float x,float w){
  float a=max(.0008,fwidth(x)),d=abs(fract(x+.5)-.5);
  return (1.-smoothstep(w,w+a,d))*(1.-smoothstep(.25,.7,a));
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 view=cameraPosition-P,eye=normalize(view),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  vec3 L=inHall(P);
  float nu=abs(dot(n.xz,vec2(${axis[2]},${axis[3]}))),level01=abs(n.y);
  float run=nu>.7?L.z:L.x;
  float on=max(night,after),day=1.-on;
  vec2 q=vec2(fract(max(U.x,0.)),U.y);
  vec3 a=texture2D(leaf0,q).rgb,b=texture2D(leaf1,q).rgb,e=texture2D(leaf2,q).rgb;
  float mode=U.x,lamp=0.,gloss=.0;
  vec3 c=col;
  if(mode>-.5){
   float page=floor(mod(mode,10.)*.5+.001);
   vec3 ink=page<.5?a:page<1.5?b:e;
   c*=ink;
   if(mode>9.5)lamp=1.;
  }else{
   float k=floor(.5-mode);
   vec2 g=vec2(L.x,L.z);
   if(k<1.5)c*=.985+.03*speck(vec2(run,L.y)*90.);
   else if(k<2.5)lamp=1.;
   else if(k<3.5){c*=.955+.05*soft(g*.7)+.035*soft(g*9.);gloss=.4;}
   else if(k<4.5){
    float w=g.y/.15,r=floor(w),t=g.x/1.2+seed(vec2(r,3.));
    c*=.86+.2*seed(vec2(r,floor(t)))+.05*sin(g.x*3.+32.*soft(vec2(g.x*.8,g.y*9.)));
    c*=1.-.3*max(joint(w,.012),joint(t,.0016));gloss=.24;
   }else if(k<5.5){
    // 矢羽根。0.42m の帯ごとに斜めの板を反転する。
    float band=floor(g.x/.42),s=mod(band,2.)*2.-1.,t=(g.y+s*(fract(g.x/.42)-.5)*.42)/.12;
    c*=.84+.24*seed(vec2(band,floor(t)))+.04*sin(g.x*41.+g.y*37.);
    c*=1.-.3*max(joint(t,.014),joint(g.x/.42,.006));gloss=.2;
   }else if(k<6.5)c*=.88+.2*speck(g*150.)+.04*soft(g*3.);
   else if(k<7.5){
    // 折板。高低差の代わりに斜面の明暗を付ける。
    float t=fract(L.x/.5);
    c*=1.5+.75*smoothstep(.05,.2,t)*(1.-smoothstep(.62,.78,t))-.4*joint(L.x/.5,.02);
   }else if(k<8.5)gloss=.4;
   else if(k<9.5)c*=.62+.5*soft(vec2(P.x*13.+P.y*9.,P.z*13.-P.y*11.))+.3*speck(vec2(P.x*70.+P.y*31.,P.z*70.+P.y*53.));
   else if(k<10.5){
    // ソロモン館の積層した青い石板
    float r=floor(L.y/.052),w=run/.62+seed(vec2(r,7.));
    float t=seed(vec2(r,floor(w)));
    c*=mix(vec3(.62,.66,.8),vec3(1.1,1.08,1.),t)+.18*soft(vec2(run*7.,L.y*61.));
    c*=1.-.45*max(joint(L.y/.052,.05),joint(w,.006));
   }else if(k<11.5){
    vec2 t=g/.3;c*=.82+.27*seed(floor(t))+.1*soft(g*7.);
    c*=1.-.3*max(joint(t.x,.018),joint(t.y,.018));
   }else if(k<12.5)c*=.64+.55*speck(g*60.)+.24*soft(g*5.);
   else if(k<13.5){
    float r=soft(g*1.9+vec2(time*.05,0.)),w=smoothstep(.55,.6,r)-smoothstep(.6,.72,r);
    c=mix(c*(.7+.5*soft(g*4.)),vec3(.93,.96,1.),.75*w);lamp=.55;
   }else if(k<14.5){
    float w=run/.19,top01=smoothstep(.6,.8,level01);c*=mix(.76+.34*seed(vec2(floor(w),2.)),.95,top01)+.13*soft(mix(vec2(run*34.,L.y*1.6),vec2(L.x*5.,L.z*34.),top01));
    c*=1.-.35*joint(w,.012)*(1.-top01);
   }else if(k<15.5)c*=.88+.14*soft(vec2(run,L.y)*4.)+.09*soft(vec2(run*2.,L.y*2.)*17.);
   else c*=.84+.2*speck(vec2(run,L.y+L.z)*170.);
  }
  // 電灯照明が主。壁は上端の照明器具から 1.7m 間隔で弧状に明るい。
  float shine=.63+.27*max(n.y,0.)-.17*max(-n.y,0.)+.06*nu;
  float wall01=1.-level01;
  float beam=exp(-14.*pow(abs(fract(run/1.7)-.5),2.));
  shine+=wall01*(1.-smoothstep(3.3,4.6,L.y))*(.05+.25*beam*smoothstep(.1,3.2,L.y));
  shine*=1.-.2*wall01*(1.-smoothstep(0.,.42,L.y));
  shine*=1.-.24*smoothstep(4.4,6.9,L.y);
  // 正面のガラス面からの昼光。奥へ 9m ほどで消える。
  float reach=smoothstep(24.,33.,L.x)*(1.-smoothstep(43.,52.,L.x))*exp(-max(L.z,0.)*.17)*day;
  float toward=abs(dot(n.xz,vec2(${axis[3]},-${axis[2]})));
  vec3 tone=vec3(1.022,1.,.955)*shine+vec3(.34,.4,.47)*reach*(.45+.55*max(level01*step(0.,n.y),toward));
  vec3 r=c*tone;
  if(gloss>0.){
   vec3 m=reflect(-eye,n);
   float f=pow(1.-max(0.,dot(n,eye)),3.);
   if(m.y>.03&&level01>.8){
    vec3 h=inHall(P+m*((5.4-P.y)/m.y));
    vec2 z=vec2(fract(h.x/3.6)-.5,fract(h.z/4.1)-.5)*vec2(3.6,4.1);
    // 磨き床の細かい凹凸で、器具の像は視線方向へ伸びて柔らかくなる。
    float bar=(1.-smoothstep(.25,1.15,abs(z.x)))*(1.-smoothstep(.0,.95,abs(z.y)));
    r+=gloss*(.1+.34*f)*bar*vec3(1.,.97,.88);
    r=mix(r,vec3(.3,.31,.32)+vec3(.5,.57,.63)*reach,gloss*f*.45);
   }else r+=gloss*pow(max(0.,dot(m,normalize(vec3(.2,1.,.15)))),12.)*vec3(.5,.47,.4);
  }
  r=mix(r,c*(mode>-.5?1.06:1.75),lamp);
  gl_FragColor=vec4(haze(r,P),1.);
 }`})
}

function clear(light){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms},
  fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  float f=pow(1.-abs(dot(n,eye)),3.);
  gl_FragColor=vec4(haze(vec3(.8,.86,.88),P),col.r*(.13+.75*f));
 }`})
 m.forceSinglePass=true
 return m
}
