// W09 館内の形状と材質。部屋ごとに一つの連結メッシュにまとめ、照明は部屋の器具位置から各画素で求める。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
const tau=2*Math.PI,V=(...a)=>new T.Vector3(...a)
export const LAMPS=14
export const rgb=k=>typeof k==='number'?[(k>>16)/255,(k>>8&255)/255,(k&255)/255]:k
// 仕上げ番号。シェーダー側の分岐と同じ。
export const fin={plain:0,vault:1,floor:2,wood:3,bark:4,metal:5,soil:6,membrane:7,strata:8,glow:9,flute:10,print:11,lit:12,shelf:13,fossil:14,relief:15,cable:16,leaf:17,gravel:18,ember:19,
  space:20,garden:21,cube:22,voyage:23,forest:24,vessel:25,scan:26,dream:27,pulse:28,heart:29,sky:30,ocean:31,portrait:32,window:33,liquid:34,rootglass:35,wave:36,cobble:37}
export function mesher(){
  const pos=[],nor=[],col=[],uv=[],kind=[],ix=[]
  let m=null
  const a=V(),b=V(),c=V(),n=V()
  function put(p,q,k,u,f){
    a.set(p[0],p[1],p[2]);b.set(q[0],q[1],q[2])
    if(m){a.applyMatrix4(m);b.transformDirection(m)}
    pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);col.push(k[0],k[1],k[2]);uv.push(u?u[0]:0,u?u[1]:0);kind.push(f)
    return pos.length/3-1
  }
  // 局所座標。xは会場のX軸からZ軸へyaw回した向き、zはその右手側。
  function at(x=0,y=0,z=0,yaw=0,roll=0,pitch=0,scale=1){
    m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(pitch,-yaw,roll,'YXZ')),V(scale,scale,scale))
    return api
  }
  const world=()=>{m=null;return api}
  function face(p,k,f=0,u){
    k=rgb(k)
    a.set(...p[0]);b.set(...p[1]).sub(a);c.set(...p[2]).sub(a);n.crossVectors(b,c)
    for(let i=3;n.lengthSq()<1e-14&&i<p.length;i++)n.crossVectors(b,c.set(...p[i]).sub(a))
    n.normalize()
    const q=[n.x,n.y,n.z],first=p.map((v,i)=>put(v,q,k,u?.[i],f))
    for(let i=2;i<first.length;i++)ix.push(first[0],first[i-1],first[i])
  }
  function box(x,y,z,w,h,d,k,f=0,turn=0){
    const s=Math.sin(turn),o=Math.cos(turn),q=(u,v,t)=>[x+o*u-s*t,y+v,z+s*u+o*t]
    w/=2;h/=2;d/=2
    const u=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>[i*2*w,j*2*h]),e=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>[i*2*d,j*2*h]),t=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>[i*2*w,j*2*d])
    face([q(-w,-h,d),q(w,-h,d),q(w,h,d),q(-w,h,d)],k,f,u);face([q(w,-h,-d),q(-w,-h,-d),q(-w,h,-d),q(w,h,-d)],k,f,u)
    face([q(w,-h,d),q(w,-h,-d),q(w,h,-d),q(w,h,d)],k,f,e);face([q(-w,-h,-d),q(-w,-h,d),q(-w,h,d),q(-w,h,-d)],k,f,e)
    face([q(-w,h,d),q(w,h,d),q(w,h,-d),q(-w,h,-d)],k,f,t);face([q(-w,-h,-d),q(w,-h,-d),q(w,-h,d),q(-w,-h,d)],k,f,t)
  }
  // 曲面。u方向nu、v方向nvに分割し、隣接点の差から滑らかな法線を作る。
  function grid(nu,nv,fn,k,f=0,mapped,loop=false,keep){
    const P=[],color=typeof k==='function'?k:null,base=color?null:rgb(k)
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(fn(i/nu,j/nv))
    const w=nu+1,id=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const l=loop?P[j*w+(i-1+nu)%nu]:P[j*w+Math.max(0,i-1)],r=loop?P[j*w+(i+1)%nu]:P[j*w+Math.min(nu,i+1)]
      const d=P[Math.max(0,j-1)*w+i],t=P[Math.min(nv,j+1)*w+i],p=P[j*w+i]
      a.set(r[0]-l[0],r[1]-l[1],r[2]-l[2]);b.set(t[0]-d[0],t[1]-d[1],t[2]-d[2]);n.crossVectors(a,b)
      if(n.lengthSq()<1e-14)n.set(0,1,0);else n.normalize()
      id.push(put(p,[n.x,n.y,n.z],color?rgb(color(i/nu,j/nv,p)):base,mapped?mapped(i/nu,j/nv,p):[i/nu,j/nv],f))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const q=[id[j*w+i],id[j*w+i+1],id[j*w+w+i+1],id[j*w+w+i]]
      if(keep&&!keep(P[j*w+i],P[j*w+i+1],P[j*w+w+i+1],P[j*w+w+i]))continue
      ix.push(q[0],q[1],q[2],q[0],q[2],q[3])
    }
  }
  const lathe=(x,z,profile,k,f=0,seg=24,from=0,to=tau,mapped)=>grid(seg,profile.length-1,(u,v)=>{
    const [r,y]=profile[Math.round(v*(profile.length-1))],t=from+(to-from)*u
    return [x+r*Math.cos(t),y,z+r*Math.sin(t)]
  },k,f,mapped,to-from>tau-.001)
  const drum=(x,y,z,r,h,k,f=0,seg=18,top=r)=>{
    lathe(x,z,[[r,y],[top,y+h]],k,f,seg)
    disc(x,y+h,z,top,k,f,seg)
  }
  const disc=(x,y,z,r,k,f=0,seg=24)=>{
    const p=Array.from({length:seg},(_,i)=>[x+r*Math.cos(-i*tau/seg),y,z+r*Math.sin(-i*tau/seg)])
    face(p,k,f,p.map(v=>[(v[0]-x)/r*.5+.5,(v[2]-z)/r*.5+.5]))
  }
  const orb=(x,y,z,rx,ry,rz,k,f=0,nu=14,nv=9)=>grid(nu,nv,(u,v)=>{
    const t=tau*u,s=Math.PI*(v-.5)
    return [x+rx*Math.cos(t)*Math.cos(s),y+ry*Math.sin(s),z+rz*Math.sin(t)*Math.cos(s)]
  },k,f,null,true)
  function bar(p,q,r,k,f=fin.metal,seg=6,r2=r){
    const A=V(...p),D=V(...q).sub(A),l=D.length()
    if(l<1e-5)return
    D.divideScalar(l)
    const X=V(0,1,0);if(Math.abs(D.y)>.9)X.set(1,0,0)
    X.cross(D).normalize()
    const Y=D.clone().cross(X)
    grid(seg,1,(u,v)=>{const t=tau*u,w=r+(r2-r)*v;return A.clone().addScaledVector(D,l*v).addScaledVector(X,w*Math.cos(t)).addScaledVector(Y,w*Math.sin(t)).toArray()},k,f,(u,v)=>[u*tau*r,v*l],true)
  }
  function cord(points,r,k,f=0,seg=8,rows=points.length*4){
    const line=new T.CatmullRomCurve3(points.map(p=>V(...p))),size=typeof r==='function'?r:()=>r
    const total=line.getLength()
    let X=V(.31,.92,.17)
    const frames=Array.from({length:rows+1},(_,i)=>{
      const D=line.getTangent(i/rows)
      X=X.clone().addScaledVector(D,-X.dot(D)).normalize()
      return [line.getPoint(i/rows),X,D.clone().cross(X)]
    })
    grid(seg,rows,(u,v)=>{const [p,x,y]=frames[Math.round(v*rows)],w=size(v),t=tau*u;return p.clone().addScaledVector(x,w*Math.cos(t)).addScaledVector(y,w*Math.sin(t)).toArray()},k,f,(u,v)=>[u,v*total],true)
  }
  function plate(poly,y,k,f=0,down=false,mapped){
    const pts=poly.map(p=>new T.Vector2(p[0],p[1])),flat=T.ShapeUtils.isClockWise(pts)?[...poly].reverse():poly
    const tri=T.ShapeUtils.triangulateShape(flat.map(p=>new T.Vector2(p[0],p[1])),[]),c1=rgb(k),q=[0,down?-1:1,0]
    const id=flat.map(p=>put([p[0],y,p[1]],q,c1,mapped?mapped(p):[p[0],p[1]],f))
    for(const [i,j,l]of tri)down?ix.push(id[i],id[j],id[l]):ix.push(id[i],id[l],id[j])
  }
  // 鉛直の壁片。上端は数値または (x,z) から求める。
  function slab(p,q,t,lo,hi,k,f=0,side=0,ends=true){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.002)return
    const u=[(q[0]-p[0])/l,(q[1]-p[1])/l],h=t/2,parts=typeof hi==='function'?Math.max(1,Math.ceil(l/1.2)):1
    const top=(x,z)=>typeof hi==='function'?Math.max(lo+.02,hi(x,z)):hi
    for(let i=0;i<parts;i++){
      const s=l*i/parts,e=l*(i+1)/parts
      const A=[p[0]+u[0]*s,p[1]+u[1]*s],B=[p[0]+u[0]*e,p[1]+u[1]*e]
      const side=g=>[[A[0]-g*h*u[1],A[1]+g*h*u[0]],[B[0]-g*h*u[1],B[1]+g*h*u[0]]]
      const [a1,b1]=side(1),[a2,b2]=side(-1),ta=top(...A),tb=top(...B)
      if(side>=0)face([[a1[0],lo,a1[1]],[b1[0],lo,b1[1]],[b1[0],tb,b1[1]],[a1[0],ta,a1[1]]],k,f,[[s,lo],[e,lo],[e,tb],[s,ta]])
      if(side<=0)face([[b2[0],lo,b2[1]],[a2[0],lo,a2[1]],[a2[0],ta,a2[1]],[b2[0],tb,b2[1]]],k,f,[[e,lo],[s,lo],[s,ta],[e,tb]])
      if(!ends)continue
      face([[a1[0],ta,a1[1]],[b1[0],tb,b1[1]],[b2[0],tb,b2[1]],[a2[0],ta,a2[1]]],k,0)
      if(i===0)face([[a2[0],lo,a2[1]],[a1[0],lo,a1[1]],[a1[0],ta,a1[1]],[a2[0],ta,a2[1]]],k,f)
      if(i===parts-1)face([[b1[0],lo,b1[1]],[b2[0],lo,b2[1]],[b2[0],tb,b2[1]],[b1[0],tb,b1[1]]],k,f)
    }
  }
  // 開口の上部。profile(t) は幅方向-1〜1に対する開口高さ。両面と内側の小口を続けて作る。
  function lintel(p,q,t,profile,hi,k,f=0,side=0,edge=null,edgeF=0,n=22){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],h=t/2
    const top=(x,z)=>typeof hi==='function'?hi(x,z):hi
    const spot=(i,g)=>{const s=l*(1-Math.cos(Math.PI*i/n))/2;return [p[0]+u[0]*s-g*h*u[1],p[1]+u[1]*s+g*h*u[0],s]}
    for(let i=0;i<n;i++){
      const a1=spot(i,1),b1=spot(i+1,1),a2=spot(i,-1),b2=spot(i+1,-1),ya=profile(a1[2]/l*2-1),yb=profile(b1[2]/l*2-1),ta=top(a1[0],a1[1]),tb=top(b1[0],b1[1])
      if(side>=0)face([[a1[0],ya,a1[1]],[b1[0],yb,b1[1]],[b1[0],tb,b1[1]],[a1[0],ta,a1[1]]],k,f,[[a1[2],ya],[b1[2],yb],[b1[2],tb],[a1[2],ta]])
      if(side<=0)face([[b2[0],yb,b2[1]],[a2[0],ya,a2[1]],[a2[0],ta,a2[1]],[b2[0],tb,b2[1]]],k,f,[[b1[2],yb],[a1[2],ya],[a1[2],ta],[b1[2],tb]])
      if(edge!==null)face([[a2[0],ya,a2[1]],[b2[0],yb,b2[1]],[b1[0],yb,b1[1]],[a1[0],ya,a1[1]]],edge,edgeF)
    }
  }
  // 正面から見た矩形。rightは会場XZの単位ベクトル。
  function sign(x,y,z,right,w,h,rect,k=0xffffff,f=fin.print,lean=0){
    const [rx,rz]=right,o=V(rx,0,rz),up=V(-rz*Math.sin(lean),Math.cos(lean),rx*Math.sin(lean))
    const q=(i,j)=>[x+o.x*i*w/2+up.x*j*h/2,y+up.y*j*h/2,z+o.z*i*w/2+up.z*j*h/2],[u0,v0,u1,v1]=rect||[0,0,1,1]
    face([q(-1,-1),q(1,-1),q(1,1),q(-1,1)],k,f,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
  }
  // 面のない頂点と潰れた三角形を除き、使う頂点だけを詰める。
  function geometry(){
    const map=new Int32Array(pos.length/3).fill(-1),used=[],tri=[]
    for(let i=0;i<ix.length;i+=3){
      const [p,q,r]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3]
      a.set(pos[q]-pos[p],pos[q+1]-pos[p+1],pos[q+2]-pos[p+2]);b.set(pos[r]-pos[p],pos[r+1]-pos[p+1],pos[r+2]-pos[p+2])
      if(c.crossVectors(a,b).lengthSq()<1e-19)continue
      for(const v of [p/3,q/3,r/3]){if(map[v]<0){map[v]=used.length;used.push(v)}tri.push(map[v])}
    }
    const pick=(from,n)=>{const out=new Float32Array(used.length*n);used.forEach((v,i)=>{for(let j=0;j<n;j++)out[i*n+j]=from[v*n+j]});return out}
    const g=new T.BufferGeometry()
    for(const [name,from,n]of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2],['finish',kind,1]])g.setAttribute(name,new T.BufferAttribute(pick(from,n),n))
    g.setIndex(tri)
    g.computeBoundingSphere();g.computeBoundingBox()
    return g
  }
  const api={at,world,face,box,grid,lathe,drum,disc,orb,bar,cord,plate,slab,lintel,sign,geometry,get count(){return ix.length/3}}
  return api
}

const vertex=`
attribute float finish;
varying vec3 P,col,toolNormal;
varying vec2 U;
varying float F;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;U=uv;F=finish;
  col=color;
  toolNormal=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const head='varying vec3 P,col,toolNormal;\nvarying vec2 U;\nvarying float F;\n'+air+`
uniform float captureFloor;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float smoothNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
float cloudy(vec2 p){return smoothNoise(p)*.533+smoothNoise(p*2.03+7.1)*.267+smoothNoise(p*4.11+3.7)*.133+smoothNoise(p*8.3)*.067;}
float line(float x,float w){float d=abs(fract(x+.5)-.5),a=max(.0004,fwidth(x));return 1.-smoothstep(w,w+a,d);}
vec3 cells(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float k=h1(i+g);float d=length(g+vec2(k,h1(i+g+19.7))*.8+.1-f);if(d<a){b=a;a=d;id=k;}else if(d<b)b=d;}return vec3(a,b-a,id);}
vec3 rainbow(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
`
const paint=`
uniform sampler2D letters;
uniform vec4 lampAt[${LAMPS}],lampTo[${LAMPS}];
uniform vec3 lampTint[${LAMPS}],fill,floorBounce;
uniform int zone;
uniform float outdoor;
uniform vec4 gate[4];
uniform vec2 gateSize[4];
// 一続きの膜を室ごとに切り分ける。三区画と四つの開口の中へは垂らさない。
bool elsewhere(){
  if(zone==1){
    // 歴史の部屋の口と、前室を収める箱の部分だけ内張りを切る。
    vec2 t=P.xz-vec2(-378.5,-128.5),c=P.xz-vec2(-388.97,-141.07);
    if(dot(t,vec2(.5495,.8355))>-7.6&&abs(dot(t,vec2(.8355,-.5495)))<2.8&&P.y<4.28)return true;
    return dot(c,vec2(-.388003,-.921658))>-4.03&&abs(dot(c,vec2(-.921658,.388003)))<3.26&&P.y<5.41;
  }
  float R=length(P.xz-vec2(-393.6,-113.7)),west=-401.+.172*(P.z+99.5);
  if(zone==5){
    vec2 q=P.xz-vec2(-394.2,-93.8);float a=.9588*q.x+.284*q.y,b=.9588*q.y-.284*q.x;
    if(P.y<4.34-.8*clamp(a-13.7,0.,2.)&&b>(a<0.?.7-.19*(a+4.4):a<8.?-.42-.437*a:a<15.15?-.31-.585*a:9.))return true;
    return !(R<11.4||(P.z>-112.1&&P.x>-392.)||(P.z>-107.&&P.x>west));
  }
  if(zone==3)return R<11.4||P.z>-112.1||dot(P.xz-vec2(-383.7,-120.5),vec2(.5993,.8005))<.0;
  float end=-115.93-.115*(P.x+405.1);
  if(zone==9)return R<11.4||P.x>west+.2||P.z<end;
  if(zone==10){
    if(R<11.4||P.z>end||P.x>-396.)return true;
    for(int i=0;i<4;i++){
      vec4 g=gate[i];vec2 q=P.xz-g.xy;float a=dot(q,g.zw)/gateSize[i].x,b=abs(q.x*g.w-q.y*g.z);
      if(a>0.&&a<1.&&b<3.4&&P.y<2.78+(gateSize[i].y-2.92)*sqrt(max(0.,1.-pow(2.*a-1.,2.))))return true;
    }
  }
  return false;
}
// 上映は動画を再生せず、色と図形の印象を残した一場面にとどめる。
vec3 picture(int k,vec2 u){
  vec3 c=vec3(0.);
  if(k==20){
    vec2 p=(u-.5)*vec2(1.78,1.);float r=length(p-vec2(-.33,.06));
    float fire=cloudy(p*7.)*.6+cloudy(p*19.)*.4;
    c=mix(vec3(.012,.014,.05),vec3(.27,.1,.34),smoothstep(.43,.78,cloudy(p*2.3+4.)));
    c+=vec3(1.,.86,.71)*step(.9965,h1(floor(p*230.)))*.9;
    c=mix(c,mix(vec3(.95,.17,.03),vec3(1.5,1.13,.55),smoothstep(.36,.68,fire)),1.-smoothstep(.255,.263,r));
    c+=vec3(1.,.31,.07)*.42*exp(-11.*max(0.,r-.26));
    vec2 q=p-vec2(.41,-.04);float a=atan(q.y*2.1,q.x),e=length(q*vec2(1.,2.1));
    float hull=(1.-smoothstep(.012,.03,abs(e-.31)))+(1.-smoothstep(.006,.014,abs(e-.21)));
    c=mix(c,vec3(.15,.16,.21)*(.6+.8*step(.42,fract(a*7.))),min(1.,hull));
    c+=vec3(.31,.78,1.)*(1.-smoothstep(.004,.012,abs(e-.245)))*.86;
  }else if(k==21){
    float hill=.33+.07*sin(u.x*5.1+.7)+.03*sin(u.x*13.);
    c=mix(vec3(.6,.85,1.),vec3(.12,.42,.92),smoothstep(.35,1.,u.y));
    c=mix(c,vec3(1.),smoothstep(.53,.74,cloudy(u*vec2(4.2,5.6)+3.))*.93);
    float field=cloudy(u*vec2(31.,42.)),dots=step(.63,h1(floor(u*vec2(140.,84.))));
    vec3 grass=mix(vec3(.19,.49,.15),vec3(.56,.77,.23),field);
    grass=mix(grass,mix(vec3(.94,.43,.72),vec3(1.,.87,.49),h1(floor(u*vec2(140.,84.))+3.)),dots*smoothstep(.36,.0,u.y)*.8);
    c=mix(c,grass,1.-smoothstep(hill,hill+.008,u.y));
    vec2 s=(u-vec2(.55,.39))*vec2(3.3,6.);float shell=1.-smoothstep(.88,.93,length(s*vec2(.66+.3*u.x,1.)));
    c=mix(c,vec3(.98,.95,.99)*(.77+.23*line(atan(s.y,s.x)*2.7,.44)),shell);
    vec2 t=(u-vec2(.86,.53))*vec2(1.78,1.);
    c=mix(c,mix(vec3(.87,.33,.62),vec3(1.,.74,.88),cloudy(u*40.)),1.-smoothstep(.09,.115,length(t)+.03*cloudy(u*30.)));
  }else if(k==22){
    vec2 p=u*vec2(1.,1.);float t=time*.013;
    vec3 a=cells(p*1.9+vec2(t,-t*.4)),b=cells(p*4.7+11.);
    vec3 deep=mix(vec3(.012,.055,.14),vec3(.01,.27,.25),cloudy(p*.8+2.));
    c=deep+vec3(.19,.05,.33)*smoothstep(.5,.8,cloudy(p*.7+9.));
    c+=mix(vec3(.05,.95,.73),vec3(.98,.81,.15),step(.52,a.z))*(1.-smoothstep(.03,.055,abs(a.x-.19-.08*a.z)))*1.15;
    c+=mix(vec3(.96,.55,.11),vec3(.12,.8,.96),step(.45,a.z))*(1.-smoothstep(.055,.085,a.x));
    c+=mix(vec3(.2,.9,.62),vec3(.95,.86,.36),b.z)*(1.-smoothstep(.06,.1,b.x))*.63;
    c+=vec3(.8,1.,.93)*step(.985,h1(floor(p*46.)))*.8;
  }else if(k==23){
    float x=(u.x-.5)*6.4,y=u.y;
    c=mix(vec3(.83,.92,1.),vec3(.18,.46,.9),smoothstep(.3,1.,y));
    c=mix(c,vec3(1.),smoothstep(.5,.75,cloudy(vec2(x*1.3,y*5.)+2.))*.85);
    float side=smoothstep(.55,2.1,abs(x)),terrace=.32+.42*side;
    float floors=fract((y-.08*side*x*x*.09)*13.);
    vec3 deck=mix(vec3(.93,.95,.94),vec3(.35,.45,.5),smoothstep(.44,.5,floors));
    deck=mix(deck,vec3(.27,.5,.2)*(.7+.6*cloudy(vec2(x*9.,y*40.))),smoothstep(.76,.82,floors)*.95);
    c=mix(c,deck,step(y,terrace)*step(.42,abs(x)));
    vec3 lawn=mix(vec3(.31,.52,.17),vec3(.58,.71,.32),cloudy(vec2(x*8.,y*30.)));
    vec2 block=vec2(x/(.42-y+.12),1.2/(.42-y+.12));
    lawn=mix(lawn,vec3(.72,.7,.62)*(.72+.3*h1(floor(block*vec2(3.,2.)))),smoothstep(.31,.27,abs(x)*.42/(.5-y))*step(.1,min(fract(block.x*3.),fract(block.y*2.))));
    c=mix(c,lawn,1.-smoothstep(.27,.285,y));
    float van=step(abs(x-.05),.32)*step(.25,y)*step(y,.52)+step(abs(x+.31),.12)*step(.25,y)*step(y,.4);
    c=mix(c,mix(vec3(.96),vec3(.2,.32,.37),step(.3,y)*step(.34,fract(x*5.3))*step(y,.47)),min(1.,van));
  }else if(k==24){
    float v=cloudy(u*vec2(5.,2.2)),w=cloudy(u*vec2(17.,9.)+4.);
    c=mix(vec3(.06,.17,.05),vec3(.4,.67,.21),smoothstep(.35,.69,v));
    c=mix(c,vec3(.83,.95,.9),smoothstep(.59,.73,w)*step(.4,u.y));
    c*=.76+.4*line(u.x*3.+v*2.,.23);
  }else if(k==25){
    vec2 p=(u-.5)*vec2(1.6,1.);float w=cloudy(p*5.);
    c=mix(vec3(.36,.02,.045),vec3(.86,.18,.2),w);
    float v=min(abs(p.y-.12*sin(p.x*5.)-.05),abs(p.x+.16+.2*sin(p.y*4.1)));
    c=mix(c,vec3(.99,.5,.45),1.-smoothstep(.018,.055,v));
    c=mix(c,vec3(.94),1.-smoothstep(.0,.006,max(abs(p.y+.03-p.x*.32)-.013,abs(p.x-.24)-.31)));
    c=mix(c,vec3(.17,.74,.93),1.-smoothstep(.042,.05,length(p-vec2(-.065,-.05))));
  }else if(k==26){
    vec2 p=(u-.5)*vec2(1.,1.6);
    float r=length(p*vec2(1.3,1.)-vec2(0.,.06)),v=cells(p*4.2+3.).y;
    c=vec3(.012,.045,.075)+vec3(.05,.55,.53)*exp(-9.*r*r);
    c+=vec3(.35,1.,.87)*(1.-smoothstep(.015,.05,v))*exp(-4.*r*r)*.9;
    c+=vec3(1.,.27,.21)*(1.-smoothstep(.008,.022,abs(p.x-.12*sin(p.y*5.))))*step(p.y,.33);
  }else if(k==27){
    c=mix(vec3(.21,.24,.62),vec3(.82,.6,.94),u.y);
    c=mix(c,vec3(1.,.94,.99),smoothstep(.47,.7,cloudy(u*vec2(3.6,4.4)+1.7)));
    vec2 p=(u-vec2(.52,.45))*vec2(1.7,3.2);
    c=mix(c,vec3(.99,.74,.72),1.-smoothstep(.27,.33,length(p*vec2(.62,1.4))+.06*sin(p.x*9.)));
  }else if(k==28){
    float x=u.x*5.,s=fract(x)-.5,y=.5+.27*exp(-900.*s*s)-.09*exp(-500.*(s-.06)*(s-.06))+.04*exp(-120.*(s-.2)*(s-.2));
    c=vec3(.93,.96,.98)-.09*max(line(u.x*20.,.02),line(u.y*10.,.02));
    c=mix(c,vec3(.08,.31,.73),1.-smoothstep(.006,.016,abs(u.y-y)));
  }else if(k==30){
    c=mix(vec3(.68,.88,1.),vec3(.12,.42,.86),u.y);
    c=mix(c,vec3(1.),smoothstep(.44,.7,cloudy(u*vec2(4.,5.)+6.)));
  }else if(k==31){
    vec2 p=u-.5;float g=abs(p.y+.07*sin(p.x*8.));
    c=vec3(.008,.02,.055)+vec3(.05,.33,.77)*exp(-19.*g)+vec3(.3,.77,1.)*(1.-smoothstep(.0,.012,abs(p.y-.11*sin(p.x*9.+1.))))*.7;
    float hex=max(line(u.x*13.+u.y*7.5,.012),max(line(u.x*13.-u.y*7.5,.012),line(u.y*15.,.012)));
    c+=vec3(.12,.31,.52)*hex*.55;
    c+=vec3(.7,.9,1.)*(1.-smoothstep(.003,.009,abs(length(p*vec2(3.2,1.))-.34)))*.5;
  }
  return c;
}
void main(){
  if(P.y<captureFloor)discard;
  int f=int(F+.5);
  if((f==1||zone==1&&f==7)&&elsewhere())discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  bool behind=f==1&&dot(n,eye)>0.;
  if(dot(n,eye)<0.)n=-n;
  vec3 base=col,glow=vec3(0.);
  float gloss=.05,shine=18.,on=max(night,after);
  if(f==1||f==7){
    // 1.9m前後の膜の張り合わせ。縫い目の盛り上がりと弱い皺だけを付ける。
    float seam=abs(fract(U.x)-.5),w=fwidth(U.x);
    base*=.955+.06*cloudy(P.xz*1.7+P.y)-.13*(1.-smoothstep(.006,.014+w,.5-seam));
    n=normalize(n+vec3(.05*sin(U.x*6.2832),0.,.05*cos(U.x*6.2832)));
    gloss=.13;shine=30.;
  }else if(f==2){
    base*=.955+.09*cloudy(P.xz*5.);gloss=.16;shine=44.;
  }else if(f==3){
    float g=cloudy(vec2(U.x*2.1,U.y*37.)),r=smoothNoise(vec2(U.x*.7,U.y*9.));
    base*=.79+.24*g+.12*r;gloss=.07;
  }else if(f==4||f==15){
    vec2 s=f==4?vec2(U.x*9.,U.y*4.6):P.xy*4.7+P.z*3.1;
    vec3 k=cells(s);float pit=smoothstep(.34,.12,k.x)*step(.31,k.z);
    base*=(.83+.25*cloudy(s*.8))*(1.-.73*pit);gloss=.1;
  }else if(f==5){
    base*=.87+.17*smoothNoise(P.xz*31.+P.y*27.);gloss=.42;shine=38.;
  }else if(f==6){
    float a=cloudy(P.xy*1.9+P.z*2.3),b=cloudy(P.zy*7.3+P.x*5.);
    base*=.52+.51*a+.35*b;
    n=normalize(n+.5*(vec3(cloudy(P.xy*6.1),cloudy(P.zx*6.7),cloudy(P.yz*5.9))-.5));
    float star=step(.976,h1(floor(P.xy*38.)+floor(P.z*38.)*7.))*step(length(fract(P*38.)-.5),.46);
    glow+=mix(vec3(.04,.62,.23),vec3(.8,.43,.05),h1(floor(P.xz*3.)))*star*.34;gloss=.02;
  }else if(f==8){
    // 幹の内側。下から黒い基底、化石層、褐色の地層、電子基板、黒と金の板、黄の蜜蜂の層、色玉、赤い線材。
    float y=P.y,a=U.x;vec2 s=vec2(a*13.,y*3.);
    float wave=.05*sin(a*17.)+.04*cloudy(vec2(a*21.,y));
    float yy=y+wave;vec3 c;
    if(yy<.86){c=vec3(.045,.047,.055)*(1.+1.7*step(.8,cloudy(s*2.3)));gloss=.36;}
    else if(yy<2.15){vec3 k=cells(s*2.1);float spiral=.5+.5*sin(k.x*46.+k.z*20.);c=mix(vec3(.37,.32,.26),vec3(.68,.61,.5),cloudy(s*3.));c=mix(c,vec3(.77,.69,.55)*(.45+.6*spiral),smoothstep(.33,.27,k.x)*step(.45,k.z));}
    else if(yy<3.35){float m=cloudy(s*1.6);c=mix(vec3(.63,.5,.27),vec3(.74,.3,.24),smoothstep(.41,.57,m));c=mix(c,vec3(.31,.43,.45),smoothstep(.61,.69,cloudy(s*1.3+8.)));c*=.75+.45*cloudy(s*7.);}
    else if(yy<4.45){vec2 g=vec2(a*72.,y*11.);float id=h1(floor(g));c=mix(vec3(.04,.19,.13),vec3(.16,.45,.35),id);c=mix(c,vec3(.71,.75,.72),step(.83,id));c*=.62+.5*step(.12,min(fract(g.x),fract(g.y)));c+=vec3(.68,.59,.21)*line(g.x*3.,.09)*step(.55,h1(floor(g)+5.))*.5;gloss=.42;}
    else if(yy<5.15){vec2 g=vec2(a*44.,y*7.4);float id=h1(floor(g));c=mix(vec3(.03,.026,.023),vec3(.5,.35,.07),step(.62,id));c+=vec3(.7)*step(.95,id);c*=.4+.7*step(.07,min(fract(g.x),fract(g.y)));gloss=.66;}
    else if(yy<6.0){c=vec3(.97,.74,.09)*(.78+.3*abs(sin(a*36.)));c=mix(c,vec3(.12,.08,.02),step(.93,h1(floor(vec2(a*130.,y*20.)))));glow+=c*.42;}
    else if(yy<6.8){vec3 k=cells(vec2(a*42.,y*8.));c=mix(vec3(.8,.79,.74),mix(vec3(.22,.33,.68),vec3(.88,.42,.17),step(.5,fract(k.z*7.))),step(.36,k.z))*(1.1-1.3*k.x);gloss=.4;}
    else{float r=cells(vec2(a*37.,y*7.+a*20.)).y;c=mix(vec3(.72,.05,.03),vec3(1.,.36,.13),smoothstep(.16,.02,r));glow+=c*.31;}
    base=c;
    glow+=vec3(1.,.95,.8)*(1.-smoothstep(.011,.022,abs(yy-2.17)))*1.2;
  }else if(f==9){glow=col*1.55;base=vec3(0.);
  }else if(f==10){
    // 溝彫りの柱。暗い廊下では溝の線だけが水色に光る。
    float r=abs(sin(U.x*12.566));base*=.65+.35*r;glow+=col*vec3(.35,.72,.8)*(1.-smoothstep(.05,.21,r))*(zone==4?1.:.2);
  }else if(f==11){
    vec4 t=texture2D(letters,U);base=t.rgb*col;glow+=t.rgb*col*(1.-t.a);
  }else if(f==12){
    vec3 t=texture2D(letters,U).rgb;base=vec3(.02);glow+=t*col*1.18;
  }else if(f==13){glow=vec3(.3,.055,.75)*(.3+.6*cloudy(P.xy*3.+P.z));base=vec3(.42,.25,.62);gloss=.5;
  }else if(f==14){
    // アンモライト。琥珀褐色の殻に不ぞろいの亀裂が走り、角度の合う鱗片だけ緑・赤・紫に光る。
    vec2 w=U*vec2(8.,5.)+1.1*vec2(cloudy(U*5.),cloudy(U*5.+9.));vec3 k=cells(w);float grain=cloudy(U*41.);
    vec3 shell=mix(vec3(.23,.1,.045),vec3(.74,.47,.24),.65*cloudy(U*7.+3.)+.4*k.z)*(.55+.75*grain);
    float show=smoothstep(.47,.66,cloudy(U*2.7+eye.xz*.8+col.x))*(.35+.65*k.z);
    vec3 play=rainbow(.12+.62*k.z+.35*dot(n,eye)+.2*cloudy(U*13.))*vec3(1.,.93,.5)*(.4+.95*grain);
    base=mix(shell,play,show*.86)*(.38+.62*smoothstep(.015,.075,k.y));glow+=base*(.16+.26*show);gloss=.9;shine=70.;
  }else if(f==16){base*=.6;gloss=.3;
  }else if(f==17){base*=.6+.7*h1(floor(P.xy*23.)+P.z*3.);glow+=base*.16;
  }else if(f==18){vec3 k=cells(P.xz*16.);base*=.55+.62*k.z;base*=.5+.7*smoothstep(.0,.09,k.y);
  }else if(f==19){
    // 幹の外側。透光板と細い目地、内側の赤い光むら。
    vec2 g=vec2(U.x*13.,U.y*9.);float seam=min(min(fract(g.x),1.-fract(g.x))*.6,min(fract(g.y),1.-fract(g.y)));
    float lit=.42+.75*cloudy(vec2(U.x*21.,P.y*1.1))+.35*step(.7,h1(floor(g)));
    base=col*(.35+.65*smoothstep(.015,.05,seam));glow+=col*vec3(1.,.55,.4)*lit*smoothstep(.02,.07,seam)*.66;gloss=.33;
  }else if(f==35){
    // 幹を囲む八角形の光る床。板の下に根が透ける。
    vec2 p=P.xz-vec2(-384.047,-134.788);float a=atan(p.y,p.x),r=length(p);
    float root=min(abs(sin(a*7.+1.7*cloudy(p*1.6))),abs(sin(a*11.+2.6*cloudy(p*2.3+5.))));
    float vein=1.-smoothstep(.05,.05+.36/r,root);
    float pane=max(line(a*1.27324+.5,.012),1.-smoothstep(.01,.03,abs(r-2.3)));
    glow+=mix(vec3(.55,.83,.96),vec3(.13,.05,.04),vein*.88)*(1.-.8*pane)*.82;base=vec3(.1);gloss=.7;shine=70.;
  }else if(f==36){
    vec3 t=picture(31,U);glow=t*col;base=vec3(.1,.11,.12);
  }else if(f==37){
    vec2 q=vec2(dot(P.xz,vec2(.96,.28)),dot(P.xz,vec2(-.28,.96)))*3.1;q.x+=.5*mod(floor(q.y),2.);
    float edge=min(min(fract(q.x),1.-fract(q.x)),min(fract(q.y),1.-fract(q.y)));
    base*=(.6+.55*h1(floor(q)))*smoothstep(.02,.12,edge);glow+=base*.34;
  }else if(f==29){glow=col*(1.02+.2*sin(time*7.1)*exp(-3.*fract(time*1.13)));base=col*.4;
  }else if(f==32){
    // 人物の肖像写真は配布素材でないため複製しない。額装と明暗の配分だけを残す。
    vec2 p=(U-.5)*vec2(1.,1.25);float head=length((p-vec2(0.,.12))*vec2(1.28,1.))-.165,neck=max(abs(p.x)-.062,abs(p.y+.09)-.12),suit=length((p-vec2(0.,-.6))*vec2(.86,1.))-.43,hair=max(head-.014,.2-p.y-.75*abs(p.x));
    base=mix(vec3(.6,.55,.47)*(1.15-.5*length(p-vec2(-.1,.2))),vec3(.15,.13,.115),smoothstep(.012,-.012,suit));
    base=mix(base,vec3(.72,.67,.59),smoothstep(.01,-.01,max(suit,abs(p.x)-.36*(p.y+.36)))*step(p.y,-.1));
    base=mix(base,vec3(.56,.45,.36)*(1.05-1.3*max(0.,p.x)),smoothstep(.012,-.012,min(head,neck)));
    base=mix(base,vec3(.14,.115,.1),smoothstep(.014,-.014,hair));
    base*=.9+.17*cloudy(U*9.);glow+=base*.26;
  }else if(f==33){base=vec3(.02,.024,.03);gloss=1.1;shine=90.;glow+=atmosphere(reflect(-eye,n))*.05*(1.-on);
  }else if(f==34){glow=vec3(.86,.035,.018)*(.62+.5*pow(1.-abs(dot(n,eye)),1.4))*(.8+.35*smoothstep(1.,1.7,P.y));base=vec3(.35,.01,.01);gloss=.6;shine=70.;
  }else if(f>=20){glow=picture(f,U)*col*1.12;base=vec3(.02);gloss=.12;}
  vec3 light=fill*(.8+.2*n.y)+floorBounce*(.5-.5*n.y),spark=vec3(0.);
  for(int i=0;i<${LAMPS};i++){
    vec4 lamp=lampAt[i];if(lamp.w<=0.)break;
    vec3 d=lamp.xyz-P;float q=dot(d,d);d*=inversesqrt(q);
    float cone=lampTo[i].w>-1.?smoothstep(lampTo[i].w,min(1.,lampTo[i].w+.22),dot(-d,lampTo[i].xyz)):1.;
    float a=dot(n,d),power=cone/(1.+q*lamp.w);
    light+=lampTint[i]*power*max(0.,a*.86+.14);
    spark+=lampTint[i]*power*pow(max(0.,dot(n,normalize(d+eye))),shine)*step(0.,a);
  }
  // 半屋外の回廊だけ、昼は空と舗装の照り返しを足す。
  light+=outdoor*(1.-on)*(vec3(.52,.55,.6)+vec3(.3,.27,.24)*sat(dot(n,sun)*.5+.5));
  if(f==8)light=vec3(dot(light,vec3(.08,.5,.42)))*vec3(1.07,1.,.92);
  // 外形の継ぎ目から見える内張りの裏は、室内灯ではなく外光で照らす。
  if(behind){base=vec3(.86,.85,.82);spark=vec3(0.);light=(1.-on)*(vec3(.44,.47,.52)+vec3(.42,.39,.34)*sat(dot(n,sun)))+on*vec3(.045,.05,.07);}
  vec3 tint=base*light+spark*gloss*(.35+.65*base)+glow;
  gl_FragColor=vec4(haze(tint*mix(1.,.86,on),P),1.);
}`
const clear=`
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  float edge=pow(1.-abs(dot(n,eye)),3.),on=max(night,after);
  vec3 tint=col*(.35+.8*edge)+atmosphere(reflect(-eye,n*sign(dot(n,eye))))*.05*(1.-on);
  float scratch=line(U.x*1.7+U.y*.4,.003)*.04;
  gl_FragColor=vec4(haze(tint+scratch,P),clamp(F+.42*edge,0.,.9));
}`
// 一般面は全室で同じプログラム。違いはランプの表と領域番号だけにする。
export function surface(light,zone,{lamps,fill=[.1,.1,.1],bounce=[.02,.02,.02],outdoor=0},letters,gates){
  const at=[],to=[],tint=[]
  for(let i=0;i<LAMPS;i++){
    const [x=0,y=0,z=0,r=0,g=0,b=0,k=0,dx=0,dy=0,dz=0,c=-2]=lamps[i]||[],l=Math.hypot(dx,dy,dz)||1
    at.push(new T.Vector4(x,y,z,k));to.push(new T.Vector4(dx/l,dy/l,dz/l,c));tint.push(V(r,g,b))
  }
  const value=v=>({value:v})
  return new T.ShaderMaterial({vertexShader:vertex,vertexColors:true,side:T.DoubleSide,fragmentShader:head+paint,
    uniforms:{...light.uniforms,lampAt:value(at),lampTo:value(to),lampTint:value(tint),fill:value(V(...fill)),floorBounce:value(V(...bounce)),zone:value(zone),outdoor:value(outdoor),letters,...gates}})
}
export function crystal(light){
  const m=new T.ShaderMaterial({vertexShader:vertex,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fragmentShader:head+clear,uniforms:{...light.uniforms}})
  m.forceSinglePass=true
  return m
}
