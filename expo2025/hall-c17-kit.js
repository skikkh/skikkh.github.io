// C17 の館内だけで使う面の組立てと材質。座標は館内の (a, 高さ, d) で渡し、最後に会場座標へ移す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {X,Z,C,S,F} from './hall-c17-plan.js'
const {PI,sin,cos,hypot,ceil,max,min,abs,round}=Math
export const M={flat:0,plaster:1,plank:2,wood:4,metal:5,glow:6,print:7,screen:8,water:9,cloth:10,cane:11,frost:12,dark:13,leaf:14,marble:15,carve:16,clay:17,bulbs:18,stone:19,carpet:20,lattice:21,tile:22,glass:23,shade:24,gem:25,crate:26,gild:27}
class Grow{
  constructor(Type,n){this.a=new Type(n);this.n=0;this.Type=Type}
  room(k){if(this.n+k>this.a.length){const b=new this.Type(max(this.a.length*2,this.n+k));b.set(this.a);this.a=b}}
  done(){return this.a.slice(0,this.n)}
}
export function builder(slots,solid,clear){
  let P,N,K,U,H,I,room=0,frame=null,fine=1
  // 携帯では小さな回転体・球・管の分割だけを粗くする。輪郭の大きい物はそのまま。
  const cut=(n,r,least)=>fine<1&&r<.16?max(least,round(n*fine)):n
  const meshes=[]
  function reset(){P=new Grow(Float32Array,98304);N=new Grow(Int8Array,98304);K=new Grow(Uint8Array,131072);U=new Grow(Float32Array,65536);H=new Grow(Uint8Array,131072);I=new Grow(Uint32Array,131072)}
  reset()
  const put=(p)=>{
    let [a,y,d]=p
    for(let f=frame;f;f=f.up){const [m,o]=[f.m,f.o];[a,y,d]=[m[0]*a+m[1]*y+m[2]*d+o[0],m[3]*a+m[4]*y+m[5]*d+o[1],m[6]*a+m[7]*y+m[8]*d+o[2]]}
    return [a,y,d]
  }
  const turn=(n)=>{
    let [a,y,d]=n
    for(let f=frame;f;f=f.up){const m=f.r;[a,y,d]=[m[0]*a+m[1]*y+m[2]*d,m[3]*a+m[4]*y+m[5]*d,m[6]*a+m[7]*y+m[8]*d]}
    return [a,y,d]
  }
  function point(p,n,u,v,c,s,power=.5,x=0,z=0){
    const [a,y,d]=put(p),i=P.n/3
    let [e,g,h]=turn(n);const l=127/(hypot(e,g,h)||1)
    P.room(3);N.room(3);U.room(2);K.room(4);H.room(4)
    P.a[P.n++]=X-a*C+(d-21.6)*S;P.a[P.n++]=y+F;P.a[P.n++]=Z+a*S+(d-21.6)*C
    N.a[N.n++]=round((-e*C+h*S)*l);N.a[N.n++]=round(g*l);N.a[N.n++]=round((e*S+h*C)*l)
    U.a[U.n++]=u;U.a[U.n++]=v
    K.a[K.n++]=c>>16;K.a[K.n++]=c>>8&255;K.a[K.n++]=c&255;K.a[K.n++]=round(min(1,power)*255)
    H.a[H.n++]=s;H.a[H.n++]=room;H.a[H.n++]=round(x);H.a[H.n++]=round(z)
    return i
  }
  function tri(...v){I.room(v.length);for(const i of v)I.a[I.n++]=i}
  const cross=(p,q,r)=>{const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],d=r[0]-p[0],e=r[1]-p[1],f=r[2]-p[2];return [b*f-c*e,c*d-a*f,a*e-b*d]}
  // 四隅を周回順に渡す。uv を省くと実寸(m)。
  function quad(p,q,r,s,c,m=0,o={}){
    let n=cross(p,q,r);if(hypot(...n)<1e-9)n=cross(p,r,s)
    const w=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),h=hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2])
    const [u0,v0,u1,v1]=o.uv||[o.u||0,o.v||0,(o.u||0)+w,(o.v||0)+h],e=o.power,x=o.x,z=o.z
    const i=point(p,n,u0,v0,c,m,e,x,z);point(q,n,u1,v0,c,m,e,x,z);point(r,n,u1,v1,c,m,e,x,z);point(s,n,u0,v1,c,m,e,x,z)
    tri(i,i+1,i+2,i,i+2,i+3)
  }
  function box(a,b,y,h,d,e,c,m=0,o={}){
    quad([a,y,d],[b,y,d],[b,h,d],[a,h,d],c,m,o)
    quad([b,y,e],[a,y,e],[a,h,e],[b,h,e],c,m,o)
    quad([a,y,e],[a,y,d],[a,h,d],[a,h,e],c,m,o)
    quad([b,y,d],[b,y,e],[b,h,e],[b,h,d],c,m,o)
    quad([a,h,d],[b,h,d],[b,h,e],[a,h,e],o.top??c,o.topM??m,o)
    if(y>.03||o.under)quad([a,y,e],[b,y,e],[b,y,d],[a,y,d],c,m,o)
  }
  // 壁を通り抜ける開口 [始め,終わり,下端,上端] を除いて張る。
  function wall(a,d,b,e,y,h,c,m,holes=[],o={}){
    const L=hypot(b-a,e-d),at=(t,v)=>[a+(b-a)*t/L,v,d+(e-d)*t/L]
    const xs=[...new Set([0,L,...holes.flatMap(q=>[max(0,q[0]),min(L,q[1])])])].sort((p,q)=>p-q)
    for(let i=1;i<xs.length;i++){
      const l=xs[i-1],r=xs[i];if(r-l<1e-5)continue
      const cuts=holes.filter(q=>q[0]<r-1e-5&&q[1]>l+1e-5).map(q=>[q[2],q[3]]).sort((p,q)=>p[0]-q[0])
      let base=y
      for(const [u,v] of [...cuts,[h,h]]){
        if(u-base>1e-4)quad(at(l,base),at(r,base),at(r,u),at(l,u),c,m,{...o,uv:[l,base,r,u],z:o.z??round((h-y)*20)})
        base=max(base,v)
      }
    }
  }
  // 筒・壺などの回転体。prof は下から上へ [半径,高さ]。lobes があれば縦溝を付ける。
  function lathe(a,y,d,prof,n,c,m=0,o={}){
    const from=o.from??0,to=o.to??2*PI,flute=o.flute||0,depth=o.depth||0
    if(!flute)n=cut(n,max(...prof.map(v=>v[0]))*2,5)
    let run=0
    for(let j=1;j<prof.length;j++){
      const [r,h]=prof[j-1],[s,k]=prof[j],len=hypot(s-r,k-h);if(len<1e-6)continue
      const slope=(q)=>{if(q<1||q>=prof.length)return null;const u=prof[q][0]-prof[q-1][0],v=prof[q][1]-prof[q-1][1],l=hypot(u,v);return l<1e-6?null:[v/l,-u/l]}
      const now=slope(j),mix=(q)=>q&&q[0]*now[0]+q[1]*now[1]>.72?[q[0]+now[0],q[1]+now[1]]:now
      const A=mix(slope(j-1)),B=mix(slope(j+1)),base=P.n/3
      const col=prof[j][2]??c,mat=prof[j][3]??m
      for(let i=0;i<=n;i++){
        const t=from+(to-from)*i/n,f=1-depth*abs(sin(t*flute/2)),x=sin(t),z=-cos(t)
        point([a+x*r*f,y+h,d+z*r*f],[x*A[0],A[1],z*A[0]],i/n*(o.wrap??2*PI*max(r,s)),run,col,mat,o.power,o.x,o.z)
        point([a+x*s*f,y+k,d+z*s*f],[x*B[0],B[1],z*B[0]],i/n*(o.wrap??2*PI*max(r,s)),run+len,col,mat,o.power,o.x,o.z)
        if(i)tri(base+i*2-2,base+i*2,base+i*2+1,base+i*2-2,base+i*2+1,base+i*2-1)
      }
      run+=len
    }
  }
  const post=(a,d,r,y,h,n,c,m=0,o={})=>lathe(a,0,d,[[r,y],[r,h],[0,h]],n,c,m,o)
  function ball(p,r,s,c,m=0,o={}){
    const [rx,ry,rz]=Array.isArray(r)?r:[r,r,r],small=fine<1&&max(rx,ry,rz)<.05;s=cut(s,max(rx,ry,rz),5)
    const rows=max(small?3:4,s>>1),base=P.n/3,rough=o.rough||0
    for(let j=0;j<=rows;j++)for(let i=0;i<=s;i++){
      const v=PI*j/rows,t=2*PI*i/s,x=sin(v)*sin(t),y=-cos(v),z=-sin(v)*cos(t)
      const k=rough?1+rough*sin(7.3*x+3.1*y+(o.seed||0))*sin(6.1*z-4.7*y+1.7*(o.seed||0)):1
      point([p[0]+x*rx*k,p[1]+y*ry*k,p[2]+z*rz*k],[x/rx,y/ry,z/rz],i/s,j/rows,c,m,o.power,o.x,o.z)
      if(i&&j){const q=base+j*(s+1)+i;tri(q-s-2,q-s-1,q,q-s-2,q,q-1)}
    }
  }
  // 管。r は数値か、点ごとの半径の配列。
  function tube(points,r,n,c,m=0,o={}){
    n=cut(n,Array.isArray(r)?r[0]:r,3);const base=P.n/3;let ref=null,run=0
    for(let j=0;j<points.length;j++){
      const p=points[j],a=points[max(0,j-1)],b=points[min(points.length-1,j+1)]
      let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=hypot(...t)||1;t=t.map(v=>v/l)
      if(!ref)ref=abs(t[1])>.9?[1,0,0]:[0,1,0]
      const k=ref[0]*t[0]+ref[1]*t[1]+ref[2]*t[2];let u=ref.map((v,i)=>v-t[i]*k);const q=hypot(...u)||1;u=u.map(v=>v/q);ref=u
      const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],R=Array.isArray(r)?r[j]:r
      if(j)run+=hypot(p[0]-points[j-1][0],p[1]-points[j-1][1],p[2]-points[j-1][2])
      for(let i=0;i<=n;i++){
        const h=2*PI*i/n+(o.turn||0),e=[0,1,2].map(z=>u[z]*cos(h)+w[z]*sin(h))
        point([p[0]+e[0]*R,p[1]+e[1]*R,p[2]+e[2]*R],e,run,i/n*2*PI*R,c,m,o.power,o.x,o.z)
        if(i&&j){const z=base+j*(n+1)+i;tri(z-n-2,z-n-1,z,z-n-2,z,z-1)}
      }
    }
  }
  const rod=(p,q,r,c,m=0,n=5,o)=>tube([p,q],r,n,c,m,o)
  function beam(p,q,w,h,c,m=0,o={}){
    const dx=q[0]-p[0],dz=q[2]-p[2],l=hypot(dx,dz)||1,x=dz/l*w/2,z=-dx/l*w/2,g=h/2
    const A=[[p[0]+x,p[1]-g,p[2]+z],[p[0]-x,p[1]-g,p[2]-z],[p[0]-x,p[1]+g,p[2]-z],[p[0]+x,p[1]+g,p[2]+z]]
    const B=[[q[0]+x,q[1]-g,q[2]+z],[q[0]-x,q[1]-g,q[2]-z],[q[0]-x,q[1]+g,q[2]-z],[q[0]+x,q[1]+g,q[2]+z]]
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],B[i],B[j],A[j],c,m,o)}
    quad(A[0],A[1],A[2],A[3],c,m,o);quad(B[1],B[0],B[3],B[2],c,m,o)
  }
  // 弧の壁。t=0 が弧の頂点。way=1 で奥側、-1 で手前側へふくらむ。
  function arc(ca,cd,r,t0,t1,y,h,c,m,o={}){
    const n=o.n||ceil(abs(t1-t0)*r/.28),way=o.way??1,L=r*(t1-t0),base=P.n/3,cut=o.uv
    for(let i=0;i<=n;i++){
      const t=t0+(t1-t0)*i/n,x=sin(t),z=cos(t)*way
      const u=cut?cut[0]+(cut[2]-cut[0])*i/n:L*i/n
      point([ca+x*r,y,cd+z*r],[x,0,z],u,cut?cut[1]:y,c,m,o.power,o.x,o.z??round((h-y)*20))
      point([ca+x*r,h,cd+z*r],[x,0,z],u,cut?cut[3]:h,c,m,o.power,o.x,o.z??round((h-y)*20))
      if(i)tri(base+i*2-2,base+i*2,base+i*2+1,base+i*2-2,base+i*2+1,base+i*2-1)
    }
  }
  function ring(ca,cd,y,r0,r1,t0,t1,c,m=0,o={}){
    const n=o.n||max(6,ceil(abs(t1-t0)*r1/.24)),way=o.way??1,base=P.n/3
    for(let i=0;i<=n;i++){
      const t=t0+(t1-t0)*i/n,x=sin(t),z=cos(t)*way
      for(const r of [r0,r1]){
        const uv=o.uv?[o.uv[0]+(o.uv[2]-o.uv[0])*(.5+.5*x*r/r1),o.uv[1]+(o.uv[3]-o.uv[1])*(.5+.5*z*r/r1)]:o.along?[t*r1,r]:[ca+x*r,cd+z*r]
        point([ca+x*r,y,cd+z*r],[0,1,0],...uv,c,m,o.power,o.x,o.z)
      }
      if(i)tri(base+i*2-2,base+i*2,base+i*2+1,base+i*2-2,base+i*2+1,base+i*2-1)
    }
  }
  // 弧に沿う箱。r0<r1、上面と小口も張る。
  function curb(ca,cd,r0,r1,t0,t1,y,h,c,m,o={}){
    arc(ca,cd,r0,t0,t1,y,h,c,m,o);arc(ca,cd,r1,t0,t1,y,h,c,m,o)
    ring(ca,cd,h,r0,r1,t0,t1,o.top??c,o.topM??m,{...o,along:1});if(y>.03)ring(ca,cd,y,r0,r1,t0,t1,c,m,{...o,along:1})
    if(abs(t1-t0)<6.2)for(const t of [t0,t1]){const x=sin(t),z=cos(t)*(o.way??1);quad([ca+x*r0,y,cd+z*r0],[ca+x*r1,y,cd+z*r1],[ca+x*r1,h,cd+z*r1],[ca+x*r0,h,cd+z*r0],c,m)}
  }
  // 輪郭 [x,y] を厚みのある板にする。現在の枠の -d を正面にする。
  function plate(poly,d0,d1,c,m=0,o={}){
    const v=poly.map(([x,y])=>new T.Vector2(x,y)),holes=(o.holes||[]).map(h=>h.map(([x,y])=>new T.Vector2(x,y)))
    const all=[...v,...holes.flat()],faces=T.ShapeUtils.triangulateShape(v,holes)
    for(const [z,n] of o.single?[[d0,-1]]:[[d0,-1],[d1,1]]){
      const base=P.n/3;for(const q of all)point([q.x,q.y,z],[0,0,n],q.x,q.y,c,m,o.power,o.x,o.z)
      for(const f of faces)tri(base+f[0],base+f[1],base+f[2])
    }
    if(!o.single)for(const loop of [v,...holes])for(let i=0;i<loop.length;i++){const p=loop[i],q=loop[(i+1)%loop.length];quad([p.x,p.y,d0],[q.x,q.y,d0],[q.x,q.y,d1],[p.x,p.y,d1],o.edge??c,m,o)}
  }
  // 画集の一枚を平らに張る。
  function sheet(name,a,y,d,w,h,yaw=0,m=M.print,o={}){
    const s=slots[name];if(!s)throw Error('館内の図柄がありません '+name)
    const x=cos(yaw)*w/2,z=sin(yaw)*w/2,tilt=o.tilt||0,ta=sin(yaw)*tilt,td=-cos(yaw)*tilt
    quad([a-x-ta,y-h/2,d-z-td],[a+x-ta,y-h/2,d+z-td],[a+x+ta,y+h/2,d+z+td],[a-x+ta,y+h/2,d-z+td],o.c??0xffffff,m,{power:.5,...o,uv:o.flip?[s[2],s[1],s[0],s[3]]:s})
  }
  // 布。上端を固定し、裾へ向けて襞を広げる。top/bottom は横幅。
  function drape(name,a,y,d,top,bottom,h,yaw,o={}){
    const s=slots[name],nx=o.nx||18,ny=o.ny||8,folds=o.folds??5,deep=o.deep??.05,base=P.n/3,ca=cos(yaw),sa=sin(yaw)
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,w=bottom+(top-bottom)*(o.curve?(1-(1-v)**o.curve):v),x=(u-.5)*w+(o.lean||0)*(1-v)
      const z=-(deep*(.35+.65*(1-v)))*(.5+.5*sin(u*folds*2*PI+1.2*sin(v*2+u*3)))-(o.belly||0)*sin(v*PI)
      const slope=-deep*folds*PI/w*cos(u*folds*2*PI)
      point([a+ca*x-sa*z,y-h*(1-v)-(o.sag||0)*sin(u*PI)*v,d+sa*x+ca*z],[ca*slope+sa,0,sa*slope-ca],s?s[0]+(s[2]-s[0])*u:x,s?s[1]+(s[3]-s[1])*v:v*h,o.c??0xffffff,s?M.print:M.cloth,o.power??.5,1)
      if(i&&j){const q=base+j*(nx+1)+i;tri(q-nx-2,q-nx-1,q,q-nx-2,q,q-1)}
    }
  }
  function at(a,y,d,yaw,fn,o={}){
    const k=o.scale||1,cy=cos(yaw),sy=sin(yaw),cp=cos(o.pitch||0),sp=sin(o.pitch||0),cr=cos(o.roll||0),sr=sin(o.roll||0)
    // 先に傾き(roll,pitch)、最後に向き(yaw)。yaw=0 で正面が -d、PI/2 で +a を向く。
    const A=[cy,0,-sy,0,1,0,sy,0,cy],B=[1,0,0,0,cp,-sp,0,sp,cp],D=[cr,-sr,0,sr,cr,0,0,0,1]
    const mul=(p,q)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>p[i*3]*q[j]+p[i*3+1]*q[3+j]+p[i*3+2]*q[6+j]))
    const r=mul(mul(A,B),D),old=frame
    // scale は一様な倍率か、[横,高さ,奥行き]。
    const z=Array.isArray(k)?k:[k,k,k]
    frame={m:r.map((v,i)=>v*z[i%3]),r,o:[a,y,d],up:old};fn();frame=old
  }
  // 奥行き d0 の面で前後を入れ替えて置く。
  function mirror(d0,fn){const old=frame,m=[1,0,0,0,1,0,0,0,-1];frame={m,r:m,o:[0,0,2*d0],up:old};fn();frame=old}
  function emit(name,transparent=false){
    if(!I.n)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(P.done(),3));g.setAttribute('normal',new T.BufferAttribute(N.done(),3,true))
    g.setAttribute('uv',new T.BufferAttribute(U.done(),2));g.setAttribute('color',new T.BufferAttribute(K.done(),4,true));g.setAttribute('hall',new T.BufferAttribute(H.done(),4))
    const count=P.n/3;g.setIndex(new T.BufferAttribute(count<65536?Uint16Array.from(I.done()):I.done(),1));g.computeBoundingSphere()
    const mesh=new T.Mesh(g,transparent?clear():solid());mesh.name='C17 '+name;mesh.userData.group=32;if(transparent)mesh.renderOrder=3
    meshes.push(mesh);reset();return mesh
  }
  return {meshes,emit,detail(v){fine=v},at,mirror,quad,box,wall,lathe,post,ball,tube,rod,beam,arc,ring,curb,plate,sheet,drape,point,tri,slots,room:v=>{room=v},count:()=>I.n/3}
}
// 区画ごとの灯。x は灯の座標と照射角、k は色と減衰。
export function lampTable(rooms){
  const data=new Float32Array(16*16*4)
  // 写真の白い壁は黄に寄りすぎない。灯の色味を、室ごとの割合で中間色へ戻す。
  const calm=(c,t)=>{const m=(c[0]+c[1]+c[2])/3;return c.map(v=>v+(m-v)*t)}
  rooms.forEach((r,j)=>{
    const t=r.calm??.42
    r.lamps.slice(0,7).forEach(([a,y,d,cone,k,fall],i)=>{data.set([a,y,d,cone],(j*16+i*2)*4);data.set([...calm(k,t),fall],(j*16+i*2+1)*4)})
    data.set([...calm(r.ambient,t*.7),r.daylight||0],(j*16+14)*4);data.set([r.wash||0,min(7,r.lamps.length),r.top||4.6,0],(j*16+15)*4)
  })
  const t=new T.DataTexture(data,16,16,T.RGBAFormat,T.FloatType)
  t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true
  return t
}
const head=`attribute vec4 hall; flat varying vec4 kind; varying vec3 facing; varying float power;
`
export const vertexShader=head+vert.replace('U=uv;','U=uv;kind=hall;facing=normal;').replace('toolNormal=','power=color.a;\n  toolNormal=')
const common=`
uniform float captureFloor;
uniform sampler2D c17Print;
uniform highp sampler2D c17Lamp;
flat varying vec4 kind; varying vec3 facing; varying float power;
float hash2(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*4375.5453);}
float value2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.,1.)),f.x),f.y);}
float line2(float x,float w){float a=abs(fract(x-.5)-.5),e=max(fwidth(x),.0005);return 1.-smoothstep(w-e*.5,w+e,a);}
vec3 place17(vec3 p){vec2 o=p.xz-vec2(-161.69934845,-216.758606);return vec3(-dot(o,vec2(.8825245,-.47026643)),p.y-.07,dot(o,vec2(.47026643,.8825245))+21.6);}
vec3 turn17(vec3 n){return vec3(-dot(n.xz,vec2(.8825245,-.47026643)),n.y,dot(n.xz,vec2(.47026643,.8825245)));}
`
export const fragmentShader=varying+air+common+`
float relief(vec2 u){
  // 木彫の帯。1単位ごとに円花、間に小花と縁の連珠。
  vec2 q=fract(u)-.5;float r=length(q),t=atan(q.y,q.x);
  float h=.55*smoothstep(.44,.40,r);
  h-=.34*smoothstep(.028,.0,abs(r-.335));
  h+=.22*smoothstep(.31,.27,r)*(.55+.45*abs(cos(t*6.)));
  h-=.25*smoothstep(.022,.0,abs(r-.19));
  h+=.35*smoothstep(.10,.05,r);
  vec2 c=abs(q)-.5;float k=length(c);
  h+=.36*smoothstep(.13,.07,k)*(.6+.4*cos(4.*atan(c.y,c.x)));
  return h;
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 q=place17(P),V=normalize(cameraPosition-P),N=normalize(facing);
  if(dot(N,V)<0.)N=-N;
  vec3 n=turn17(N);
  float s=kind.x;int zone=int(kind.y+.5);
  vec3 base=col;
  float shine=0.,gloss=24.,emit=0.,bump=0.;
  vec3 light=vec3(0.),spark=vec3(0.);
  if(s==1.){
    // 土壁風の左官。粗い骨材と塗りむら。
    float m=value2(U*1.7)*.5+value2(U*6.3)*.3+value2(U*23.)*.2;
    float g=value2(U*95.)-.5;
    base*=.90+.17*m+.07*g*(1.-smoothstep(.004,.02,fwidth(U.x)));
  }else if(s==2.){
    // 板張り。U は実寸、kind.z=1 で3枚ごとに向きを替える寄木。
    vec2 w=U;
    if(kind.z>.5){vec2 cell=floor(U/.96);if(mod(cell.x+cell.y,2.)>.5)w=U.yx;}
    float row=floor(w.y/.16),x=w.x+hash2(vec2(row,3.))*.96;
    float id=hash2(vec2(row,floor(x/.96)));
    float grain=value2(vec2(w.x*3.+id*17.,w.y*74.))*.6+value2(vec2(w.x*11.,w.y*210.+id*9.))*.4;
    base*=.91+.12*id+.20*(grain-.5);
    base*=1.-.22*max(line2(w.y/.16,.010),line2(x/.96,.002));
    shine=.34;gloss=36.;
  }else if(s==4.){
    float grain=value2(vec2(U.x*2.4,U.y*31.))*.55+value2(vec2(U.x*7.,U.y*116.))*.45;
    base*=.86+.28*grain;shine=.16;gloss=26.;
  }else if(s==5.){shine=1.2;gloss=70.;
  }else if(s==27.){float g=value2(U*vec2(46.,46.))-.5;base*=.94+.32*g;shine=1.;gloss=44.;
  }else if(s==10.){base*=.88+.13*sin(U.x*2600.)*sin(U.y*2600.)*(1.-smoothstep(.0004,.002,fwidth(U.x)))+.10*value2(U*9.);
  }else if(s==11.){
    // 籐の透かし編み。孔の部分は後ろを見せる。
    vec2 w=U/.022;float far=smoothstep(.12,.5,fwidth(w.x));
    vec2 e=abs(fract(w)-.5);float hole=smoothstep(.17,.23,.5-max(e.x,e.y))*smoothstep(.60,.44,e.x+e.y+.12);
    if(kind.z>.5){base=mix(base,base*.42,hole*(1.-far));base=mix(base,base*.80,far);}
    else{if(hole>.5&&far<.5)discard;base*=.95;}
    base*=.92+.12*value2(U*40.);
  }else if(s==12.){
    float strand=value2(vec2(U.x*160.,U.y*3.))*.5+value2(vec2(U.x*47.,U.y*1.4))*.5;
    base*=.84+.25*strand;shine=.22;
  }else if(s==14.){
    float mid=abs(U.x-.5);base*=.84+.34*U.y;base=mix(base,base*1.32+vec3(.03),1.-smoothstep(.012,.05,mid));
    base*=.93+.15*sin(U.y*44.+mid*30.)*.5+.07;shine=.12;
  }else if(s==15.){
    float v=value2(U*vec2(1.5,7.5)+value2(U*2.1)*1.5),w=value2(U*vec2(6.,46.));
    base*=mix(.50,1.,smoothstep(.20,.55,v*.72+w*.28))*(.86+.2*w);shine=.30;gloss=60.;
  }else if(s==16.){
    vec2 e=vec2(.012,0.);float h=relief(U);
    bump=(relief(U+e.yx)-relief(U-e.yx))*1.4-(relief(U+e.xy)-relief(U-e.xy))*.45;
    float near=1.-smoothstep(.03,.16,fwidth(U.x)+fwidth(U.y));
    base*=.72+.34*h;bump*=near;
  }else if(s==17.){base*=.76+.36*value2(U*14.)+.13*value2(U*52.);
  }else if(s==19.){base*=.80+.28*value2(U*8.)+.14*value2(U*39.);
  }else if(s==20.){base*=.86+.22*hash2(floor(U*vec2(210.,210.)))*(1.-smoothstep(.002,.012,fwidth(U.x)))+.07*value2(U*1.6);
  }else if(s==22.){
    vec2 w=U/.6;base*=.92+.11*hash2(floor(w));base*=1.-.45*max(line2(w.x,.006),line2(w.y,.006));shine=.2;gloss=50.;
  }else if(s==25.){base*=.68+.62*value2(q.xz*61.+q.y*37.);shine=.7;gloss=18.;
  }else if(s==26.){base*=.9+.16*value2(U*vec2(4.,40.));shine=.1;
  }else if(s==7.){vec4 t=texture2D(c17Print,U);if(kind.w>.5&&t.a<.5)discard;base*=t.rgb;if(kind.z>1.5)shine=.25;
  }else if(s==13.){base*=.8+.3*value2(U*3.);}
  // 灯。区画ごとの表から読む。
  vec4 fill=texelFetch(c17Lamp,ivec2(14,zone),0),setup=texelFetch(c17Lamp,ivec2(15,zone),0);
  int count=int(setup.y+.5);
  light=fill.rgb*(.80+.20*n.y+.07*n.z);
  vec3 vq=turn17(V);
  for(int i=0;i<7;i++){
    if(i>=count)break;
    vec4 a=texelFetch(c17Lamp,ivec2(i*2,zone),0),k=texelFetch(c17Lamp,ivec2(i*2+1,zone),0);
    vec3 r=a.xyz-q;float d2=dot(r,r);vec3 l=r/sqrt(d2);
    float pool=a.w<-.5?1.:smoothstep(a.w,a.w+(1.-a.w)*.55,l.y);
    float power17=pool/(1.+d2*k.w);
    light+=k.rgb*power17*max(0.,dot(n,l)*.86+.14);
    if(shine>0.)spark+=k.rgb*power17*pow(max(0.,dot(n,normalize(l+vq))),gloss);
  }
  // 壁の上のスポットが作る山形の明るみ。左官の壁だけに落とす。
  if(s==1.&&abs(n.y)<.3){
    float top=setup.z,drop=max(0.,top-q.y),span=1.55;
    float x=(fract(U.x/span)-.5)*span;
    float cone=exp(-x*x/(.05+.16*drop*drop))*smoothstep(.0,.45,drop)/(1.+.34*drop*drop);
    light+=setup.x*cone*vec3(1.24,1.04,.80);
    light*=1.-.17*smoothstep(.55,.0,q.y);
  }
  light+=bump*light*.8;
  float day17=(1.-night)*(1.-.75*after)*fill.a*exp(-max(0.,q.z)*.33);
  light+=vec3(.92,.97,1.03)*day17*(.45+.55*max(0.,-n.z));
  vec3 lit=base*light;
  if(s==5.||s==27.){
    vec3 r=reflect(-vq,n);
    float env=.20+.95*smoothstep(-.1,.95,r.y+.22*sin(r.x*7.+r.z*3.))+.35*smoothstep(.75,1.,sin(r.x*9.+q.x*1.7)*sin(r.z*8.));
    lit=base*(light*.42+env*(.30+.62*dot(light,vec3(.333))));
  }
  lit+=spark*shine*mix(vec3(1.),base,s==5.||s==27.?.7:.15);
  if(s==6.)lit=col*power*2.;
  if(s==8.){
    vec3 t=texture2D(c17Print,U).rgb;
    lit=t*col*power*2.;lit+=pow(max(0.,1.-abs(dot(N,V))),3.)*light*.05;
  }
  if(s==9.){
    // 水路は光を仕込んだ水色の面。細かな波紋だけを動かす。
    vec2 w=U*5.4;float t=time*.36;
    float a=value2(w+vec2(t,.4*t)),b=value2(w*1.9-vec2(.6*t,t)+a*1.8),c=value2(w*4.3+b*2.2);
    float rip=pow(1.-abs(2.*b-1.),6.)*.75+pow(1.-abs(2.*c-1.),9.)*.32;
    lit=mix(vec3(.045,.36,.40),vec3(.20,.75,.75),b)*(.62+.55*a)*power*2.+vec3(.62,.93,.90)*rip*.5*power*2.;
    lit+=spark*.4;
  }
  if(s==18.){
    // 縁に並ぶ豆電球。
    vec2 w=U/.055;vec2 e=fract(w)-.5;float a=max(fwidth(w.x),fwidth(w.y));
    float dot18=1.-smoothstep(.24-min(.2,a*.5),.30+a,length(e));
    lit=mix(base*light,vec3(1.36,1.14,.80),mix(dot18,.27,smoothstep(.5,1.4,a)));
  }
  if(s==21.){
    // 舞台の前面。三方向の細い桟が六角形と三角形を作る透かし板を、後ろから照らす。kind.z=1 は消灯した板。
    vec2 w=U/.105;float a=w.x,b=dot(w,vec2(.5,.8660254)),c=dot(w,vec2(-.5,.8660254)),e=max(fwidth(w.x),fwidth(w.y));
    float gap=min(min(abs(fract(a)-.5),abs(fract(b)-.5)),abs(fract(c)-.5));
    float bars=mix(1.-smoothstep(.095,.13+e,gap),.50,smoothstep(.30,.95,e));
    vec3 back=kind.z>.5?vec3(.030,.024,.019):vec3(1.25,1.03,.62);
    lit=mix(back,vec3(.115,.082,.056)*(light+.3),bars);
  }
  lit=mix(lit,.80+(1.-exp(-(lit-.80)*2.6))*.2,step(.80,lit));
  gl_FragColor=vec4(haze(lit,P),1.);
}`
// ガラスと、床に置いた物の接地影。影は頂点色の濃さを使う。
export const clearShader=varying+air+common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 V=normalize(cameraPosition-P),N=normalize(facing);
  if(kind.x==24.){
    float r=kind.z>.5?length(U):max(abs(U.x),abs(U.y));
    float a=power*(1.-smoothstep(.45,1.,r))*(kind.z>.5?1.:1.-smoothstep(.5,1.,min(abs(U.x),abs(U.y))*.6));
    gl_FragColor=vec4(vec3(.05,.028,.018),a);return;
  }
  float rim=pow(1.-abs(dot(N,V)),3.);
  int zone=int(kind.y+.5);vec3 fill=texelFetch(c17Lamp,ivec2(14,zone),0).rgb;
  vec4 t=vec4(col,0.);
  if(kind.z>.5)t=texture2D(c17Print,U);
  float a=kind.z>.5?mix(power,1.,t.a*.9):power;
  vec3 k=kind.z>.5?mix(col*(fill+.42),t.rgb*(fill+.5),t.a):col*(fill+.42);
  gl_FragColor=vec4(haze(k+rim*.25*(fill+.3),P),sat(a+rim*.34));
}`
export function materials(light,print,lamp){
  const shared={c17Print:{value:print},c17Lamp:{value:lamp}}
  const make=(fragment,more)=>new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...shared},vertexShader,fragmentShader:fragment,...more})
  return {solid:()=>make(fragmentShader),clear:()=>make(clearShader,{transparent:true,depthWrite:false})}
}
