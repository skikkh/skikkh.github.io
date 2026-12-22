// W03 ガスパビリオンおばけワンダーランドの館内。予約者は右の三角の戸口から1室→2室→3室→4室へ進む。
// 平面はGBRC 2025年7月号の1階平面図（床目地0.5m・柱間3m）、断面は外殻の測量面、什器と版面は会期写真による。
// u=正面に向かって右、v=前庭側、h=仕上げ床からの高さ。推定した寸法は 調査/返却 の資料に分けて記す。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {texture,releaseTexture} from './data.js'
import {boards,atlas,years} from './hall-w03-shapes.js'
const C=.90648964,N=.42222806,X=-125.763,Z=-347.265,F=.584,tau=Math.PI*2
export const toWorld=(u,h,v)=>[X+C*u+N*v,F+h,Z-N*u+C*v]
export const toLocal=(x,z)=>[C*(x-X)-N*(z-Z),N*(x-X)+C*(z-Z)]
// 柱通り v と、外殻の測量断面（世界高1mの足元と棟）。
const V=[14.77,13.3,11.77,10.3,8.77,7.3,5.77,4.3,2.76,1.2,-.24,-1.7,-3.24,-4.7,-6.24,-7.7,-9.24,-10.7,-12.24,-13.7,-15.24,-16.7,-18]
const westBase=[-12.4,-12.25,-13.4,-13.4,-13.3,-13.4,-13.5,-13.5,-13.5,-13.5,-13.5,-13.5,-13.5,-13.4,-13.3,-13.3,-13.3,-13.4,-13.6,-13.5,-13.3,-13.1,-12.9]
const ridge=[[-9.7,11.97],[-8.8,11.86],[-7.8,12.26],[-6.9,14.5],[-6.2,16.6],[-6,16.47],[-6.1,16.11],[-6.2,15.72],[-6.3,15.1],[-6.3,14.6],[-6.4,14.52],[-6.3,14.97],[-6.2,15.4],[-6,15.9],[-5.9,16.27],[-5.7,16.8],[-5.6,16.5],[-5.7,16.12],[-5.9,15.25],[-5.7,15.21],[-5.6,15.26],[-5.9,16.07],[-6,15.9]]
// 足元は高さ0.4mの立ち上がりの内側へ15cm寄せた値
const eastBase=[0,0,5.4,6.1,6.7,7.2,7.6,8.05,8.55,8.55,8.62,8.33,8.12,7.82,7.55,7.15,6.75,6.55,6.4,6.6,6.5,5.8,5.9]
const preWest=[8,7.5,7,7.4,7.9,8.6,9.3,9.5,9.6,9.7,9.7,9.6,9.5,9.3,9.1,8.7,8.2,7.9,7.5,7.1,6.8]
const preEast=[13,13,12.9,13,13.2,13,12.9,13.1,13.3,13.4,13.4,13.2,13,13,13.1,13.1,13.2,13.1,12.9,12.5,13.3]
const preRidge=[[10.8,12.83],[10.35,12.04],[9.9,11.65],[9.6,13.19],[9.35,14.47],[9.75,12.04],[10.15,9.57],[10.65,8.98],[11.1,8.84],[11.65,9.8],[12.1,10.91],[12,9.9],[11.85,8.98],[11.7,9.44],[11.5,9.87],[11.35,13.18],[11.15,16.6],[10.4,14.01],[9.15,10.96],[8.6,10.61],[8.1,9.9]]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t
function at(list,v){
  let i=0;while(i<list.length-2&&V[i+1]>v)i++
  const t=clamp((V[i]-v)/(V[i]-V[i+1]),0,1),a=list[i],b=list[i+1]
  return Array.isArray(a)?a.map((x,k)=>mix(x,b[k],t)):mix(a,b,t)
}
// 膜の内側。測量した外側から、足元で0.42m、棟で0.9m下げる。戻り値は床と棟の点。
function slope(base,top,v,side,gap=.42){
  const b=at(base,v),[u,y]=at(top,v),k=(u-b)/(y-1)
  return [[b-.416*k+side*gap,0],[u+side*gap*.12,y-.9-F]]
}
const along=(line,h)=>{let i=0;while(i<line.length-2&&line[i+1][1]<h)i++;const [a,s]=line[i],[b,t]=line[i+1];return Math.abs(t-s)<.01?b:a+(b-a)*(h-s)/(t-s)}
const last=line=>line[line.length-1]
// 折れた膜の実測断面。行は v と、床の端・折れ点・棟の内側寸法[u,h]。
const kinked=rows=>v=>{let i=0;while(i<rows.length-2&&rows[i+1][0]>v)i++;const a=rows[i],b=rows[i+1],t=clamp((a[0]-v)/(a[0]-b[0]),0,1);return a.slice(1).map((p,j)=>p.map((x,k)=>mix(x,b[j+1][k],t)))}
// ---- 立体の組立
const rgb=hex=>[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255].map(x=>x*x*(.78+.22*x))
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
export const KIND={paint:0,cloth:1,steel:2,floor:3,glow:4,pleat:5,artA:6,artB:7,artC:8,neon:9,duct:10,black:11,pre:12,main:13,wheel:14}
const K=KIND
function builder(){
  const P=[],Q=[],D=[],U=[],M=[],I=[]
  const vertex=(p,n,c,a,b,k)=>{
    const [x,y,z]=toWorld(p[0],p[1],p[2])
    P.push(x,y,z);Q.push(C*n[0]+N*n[2],n[1],-N*n[0]+C*n[2]);D.push(...c);U.push(a,b);M.push(k)
    return M.length-1
  }
  function quad(a,b,c,d,col,k=0,uv=[[0,0],[1,0],[1,1],[0,1]],n){
    const e=typeof col==='number'?rgb(col):col
    n??=unit(cross(sub(b,a),sub(d,a)))
    if(!Number.isFinite(n[0])||!n.some(Boolean))n=unit(cross(sub(c,b),sub(d,b)))
    const i=[a,b,c,d].map((p,j)=>vertex(p,n,e,uv[j][0],uv[j][1],k))
    I.push(i[0],i[1],i[2],i[0],i[2],i[3])
  }
  function tri(a,b,c,col,k=0,uv=[[0,0],[1,0],[1,1]]){
    const n=unit(cross(sub(b,a),sub(c,a))),e=typeof col==='number'?rgb(col):col
    I.push(...[a,b,c].map((p,j)=>vertex(p,n,e,uv[j][0],uv[j][1],k)))
  }
  // 中心・寸法・垂直軸まわりの向きで置く箱
  function box(u,h,v,w,t,d,col,k=0,yaw=0,uv){
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const p=(a,b,e)=>[u+a*w/2*c+e*d/2*s,h+b*t/2,v-a*w/2*s+e*d/2*c]
    for(const [a,b,e,f] of [
      [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
      [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],
      [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])quad(p(...a),p(...b),p(...e),p(...f),col,k,uv)
  }
  function frame(a,b,ref=[0,1,0]){
    const d=unit(sub(b,a));let s=cross(d,ref)
    if(Math.hypot(...s)<.05)s=cross(d,[1,0,0])
    s=unit(s);return [d,s,unit(cross(s,d))]
  }
  function pipe(a,b,r,col,k=2,n=6){
    const [,s,t]=frame(a,b),e=rgb(col),l=Math.hypot(...sub(b,a)),row=[]
    for(let i=0;i<=n;i++){
      const q=i/n*tau,o=add(s.map(x=>x*Math.cos(q)),t,Math.sin(q))
      row.push([vertex(add(a,o,r),o,e,0,3,k),vertex(add(b,o,r),o,e,l,3,k)])
    }
    for(let i=0;i<n;i++)I.push(row[i][0],row[i+1][0],row[i+1][1],row[i][0],row[i+1][1],row[i][1])
  }
  // 山留用リース材のH形鋼。ref は成の方向。フランジのボルト穴は面の座標で描く。
  function beam(a,b,w,h,ref,col=0x8b8d92){
    const d=unit(sub(b,a)),t=unit(add(ref,d,-ref.reduce((s,x,i)=>s+x*d[i],0))),s=unit(cross(d,t)),l=Math.hypot(...sub(b,a))
    const p=(e,x,y)=>add(add(e,s,x),t,y)
    for(const y of [-h/2,h/2]){
      for(const o of [0,-Math.sign(y)*.018])quad(p(a,-w/2,y+o),p(a,w/2,y+o),p(b,w/2,y+o),p(b,-w/2,y+o),col,2,[[0,-1],[0,1],[l,1],[l,-1]])
      for(const x of [-w/2,w/2])quad(p(a,x,y),p(a,x,y-Math.sign(y)*.018),p(b,x,y-Math.sign(y)*.018),p(b,x,y),col,2,[[0,3],[0,3],[l,3],[l,3]])
    }
    quad(p(a,.006,-h/2),p(a,.006,h/2),p(b,.006,h/2),p(b,.006,-h/2),col,2,[[0,3],[0,3],[l,3],[l,3]])
  }
  function tube(u,h,v,r,t,col,k=10,n=20,r2=r,cap=true){
    const e=rgb(col),row=[]
    for(let i=0;i<=n;i++){
      const q=i/n*tau,o=[Math.cos(q),0,Math.sin(q)]
      row.push([vertex([u+o[0]*r,h,v+o[2]*r],o,e,i/n,0,k),vertex([u+o[0]*r2,h+t,v+o[2]*r2],o,e,i/n,1,k)])
    }
    for(let i=0;i<n;i++)I.push(row[i][0],row[i+1][0],row[i+1][1],row[i][0],row[i+1][1],row[i][1])
    if(cap)disc([u,h+t,v],[1,0,0],[0,0,1],r2,col,k===10?0:k,n)
  }
  function disc(o,s,t,r,col,k=0,n=20,r2=r,a=0,b=1){
    const nrm=unit(cross(s,t)),e=typeof col==='number'?rgb(col):col,c=vertex(o,nrm,e,k===14?0:a,k===14?0:b,k),ids=[]
    for(let i=0;i<=n;i++){const q=i/n*tau,x=Math.cos(q),y=Math.sin(q);ids.push(vertex(add(add(o,s,x*r),t,y*r2),nrm,e,k===14?x:a,k===14?y:b,k))}
    for(let i=0;i<n;i++)I.push(c,ids[i],ids[i+1])
  }
  function ring(o,s,t,r0,r1,col,k=0,n=40,uv){
    const nrm=unit(cross(s,t)),e=typeof col==='number'?rgb(col):col,ids=[]
    for(let i=0;i<=n;i++){
      const q=i/n*tau,x=Math.cos(q),y=Math.sin(q),m=uv||[0,0]
      ids.push([vertex(add(add(o,s,x*r0),t,y*r0),nrm,e,m[0],m[1],k),vertex(add(add(o,s,x*r1),t,y*r1),nrm,e,m[0],m[1],k)])
    }
    for(let i=0;i<n;i++)I.push(ids[i][0],ids[i][1],ids[i+1][1],ids[i][0],ids[i+1][1],ids[i+1][0])
  }
  // 緩い曲面。f は [u,h,v]。法線は隣の点から求める。
  function surface(nu,nv,f,col,k=0,a=1,b=1){
    const e=typeof col==='number'?rgb(col):col,g=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const s=i/nu,t=j/nv,p=f(s,t),q=.003
      const n=unit(cross(sub(f(Math.min(1,s+q),t),f(Math.max(0,s-q),t)),sub(f(s,Math.min(1,t+q)),f(s,Math.max(0,t-q)))))
      g.push(vertex(p,n.some(x=>!Number.isFinite(x))||!n.some(Boolean)?[0,1,0]:n,e,s*a,t*b,k))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=j*(nu+1)+i;I.push(g[o],g[o+1],g[o+nu+2],g[o],g[o+nu+2],g[o+nu+1])}
  }
  const ball=(u,h,v,a,b,c,col,k=0,n=14,m=9)=>surface(n,m,(s,t)=>[u+a*Math.sin(t*Math.PI)*Math.cos(s*tau),h+b*Math.cos(t*Math.PI),v+c*Math.sin(t*Math.PI)*Math.sin(s*tau)],col,k)
  // 現地の切り抜き板。版面と同じ輪郭を立体にし、小口と裏も作る。place は板の寸法mを館内座標へ移す。
  function board(name,place,normal,depth=.03,edge=0xe4e8ef,kind){
    const s=boards[name],[aw,ah]=atlas[s.a],pts=s.o.map(([x,y])=>new T.Vector2(x,y))
    const k=kind??(s.a==='a'?K.artA:s.a==='b'?K.artB:K.artC),white=[1,1,1],e=rgb(edge)
    const tri=T.ShapeUtils.triangulateShape(pts,[]),front=pts.map(p=>vertex(place(p.x,p.y,depth),normal,white,(s.x+p.x*s.k)/aw,(s.y+p.y*s.k)/ah,k))
    const back=pts.map(p=>vertex(place(p.x,p.y,0),normal.map(x=>-x),e,0,0,0))
    for(const [a,b,c] of tri){I.push(front[a],front[b],front[c]);I.push(back[a],back[c],back[b])}
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length]
      if(a.distanceTo(b)>.0005)quad(place(a.x,a.y,depth),place(b.x,b.y,depth),place(b.x,b.y,0),place(a.x,a.y,0),e)
    }
  }
  function letters(word,place,normal,depth,col,edge){
    const c=rgb(col)
    for(const glyph of word.glyphs){
      const rings=glyph.map(r=>r.map(([x,y])=>new T.Vector2(x,y))),outer=T.ShapeUtils.area(rings[0]),solid=rings[0],holes=[]
      const fill=(o,h)=>{const pts=[o,...h].flat(),ids=pts.map(p=>vertex(place(p.x,p.y,depth),normal,c,0,0,0));for(const [a,b,e] of T.ShapeUtils.triangulateShape(o,h))I.push(ids[a],ids[b],ids[e])}
      for(const r of rings.slice(1))if(T.ShapeUtils.area(r)*outer<0)holes.push(r)
      fill(solid,holes)
      for(const r of rings)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if(a.distanceTo(b)>.0003)quad(place(a.x,a.y,depth),place(b.x,b.y,depth),place(b.x,b.y,0),place(a.x,a.y,0),edge)}
    }
  }
  function mesh(name,material){
    const g=new T.BufferGeometry()
    for(const [key,list,n] of [['position',P,3],['normal',Q,3],['color',D,3],['uv',U,2],['kind',M,1]])g.setAttribute(key,new T.Float32BufferAttribute(list,n))
    g.setIndex(I);g.computeBoundingSphere();g.computeBoundingBox()
    const m=new T.Mesh(g,material);m.name='W03 '+name;m.userData={group:29,label:''}
    return m
  }
  return {quad,tri,box,pipe,beam,tube,disc,ring,surface,ball,board,letters,mesh,vertex,count:()=>I.length/3}
}
// ---- 材。室ごとの灯具を同じ計算で受ける。昼光は正面のガラス際だけに入る。
const vertex=`
attribute float kind;
varying vec3 P;varying vec2 U;varying vec3 col;varying vec3 toolNormal;varying float surfaceKind;
void main(){
  U=uv;col=color;surfaceKind=kind;
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;toolNormal=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const head=`
varying vec3 P;varying vec2 U;varying vec3 col;varying vec3 toolNormal;varying float surfaceKind;
`+air+`
uniform float captureFloor,clock;
vec3 inside(vec3 p){vec2 q=p.xz-vec2(-125.763,-347.265);return vec3(.90648964*q.x-.42222806*q.y,p.y-.584,.42222806*q.x+.90648964*q.y);}
vec3 turn(vec3 n){return vec3(.90648964*n.x-.42222806*n.z,n.y,.42222806*n.x+.90648964*n.z);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.73,289.17)))*8413.21);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
`
const LAMPS=10
const opaque=head+`
uniform sampler2D artA,artB,artC;
uniform vec3 ready;
uniform vec4 lampP[${LAMPS}],lampC[${LAMPS}],lampD[${LAMPS}];
uniform vec4 lattice;uniform vec2 latticeCount;
uniform vec3 lowAmbient,highAmbient,mood;
uniform vec4 pagePre,pageMain,spin,run;
uniform vec2 digits;uniform vec4 digitRect;
uniform float daylight,stars,latticePower;
vec3 linear(vec3 c){return c*c*(.78+.22*c);}
vec3 neonColor(float t){
  vec3 a=vec3(1.,.10,.12),b=vec3(.06,.95,.82),c=vec3(1.,.93,.20),d=vec3(.88,.92,1.),e=vec3(.10,.46,1.),g=vec3(.12,1.,.24);
  t=fract(t)*6.;float f=smoothstep(.72,1.,fract(t));t=floor(t);
  vec3 x=t<1.?a:t<2.?b:t<3.?c:t<4.?d:t<5.?e:g,y=t<1.?b:t<2.?c:t<3.?d:t<4.?e:t<5.?g:a;
  return mix(x,y,f);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 L=inside(P),view=turn(normalize(cameraPosition-P)),n=normalize(turn(toolNormal));
  if(dot(n,view)<0.)n=-n;
  float k=floor(surfaceKind+.5),gloss=22.,shine=.04;
  vec3 base=col,light=vec3(0.),spec=vec3(0.),own=vec3(0.);
  float px=length(fwidth(L));
  if(k==1.){
    // 裏張りの膜。大きな張りの皺と縫い目だけを近距離で出す。
    float a=L.z*5.3+sin(L.y*1.31+L.z)*1.7,b=L.y*2.1+sin(L.z*2.7)*.9,fade=1.-smoothstep(.02,.16,px);
    n=normalize(n+vec3(.0,.055*cos(b),.075*cos(a)+.035*cos(a*2.7+b))*fade);
    float seam=abs(fract(L.y/1.83+.21)-.5)*1.83;
    base*=.97+.05*noise(vec2(L.z*7.,L.y*7.))-.11*(1.-smoothstep(.006,.006+px,seam))*min(1.,.012/px);
    shine=.03;
  }else if(k==2.){
    // リース鋼材の両縁に100mm間隔で並ぶボルト穴。
    float hole=0.;
    if(abs(U.y)<1.5){
      vec2 q=vec2((fract(U.x*10.)-.5)*.1,(abs(U.y)-.62)*.15);
      hole=(1.-smoothstep(.0105-px*.5,.0125+px*.7,length(q)))*(1.-smoothstep(.012,.045,px));
    }
    base*=(.86+.22*noise(vec2(U.x*3.1,L.y*2.7+L.z)))*(1.-.86*hole);
    gloss=36.;shine=.10*(1.-hole);
  }else if(k==3.){
    // 500mm角の二重床。目地、四隅の固定具、現場の擦れを距離に応じて積分する。
    vec2 q=(L.xz+vec2(.25,.27))/.5,e=abs(fract(q)-.5)*.5,cell=floor(q);
    float g=max(1.-smoothstep(0.,.0032+px,.25-e.x),1.-smoothstep(0.,.0032+px,.25-e.y))*min(1.,.0055/px);
    float bolt=1.-smoothstep(.011,.014+px,length(vec2(.25)-e)-.012);
    float wear=noise(L.xz*3.1)*.6+noise(L.xz*11.7)*.28+noise(L.xz*43.)*.12;
    base*=(.80+.13*hash(cell)+.30*(wear-.5))*(1.-.62*g);
    base=mix(base,vec3(.42),bolt*(1.-smoothstep(.01,.05,px))*.8);
    gloss=58.;shine=.17+.12*(wear-.5);
  }else if(k==4.){
    own=U.y>.5?mood*dot(col,vec3(.4))*U.x:col*U.x;
    base=vec3(.05);
  }else if(k==5.){
    float a=U.x*tau_;
    n=normalize(n+turn(vec3(0.))+vec3(cos(a)*.62*abs(n.z)+0.,0.,cos(a)*.62*abs(n.x)));
    base*=.72+.28*sin(a);
  }else if(k==6.||k==7.||k==8.){
    vec4 t=k==6.?texture2D(artA,U):k==7.?texture2D(artB,U):texture2D(artC,U);
    float ok=k==6.?ready.x:k==7.?ready.y:ready.z;
    vec3 c=mix(vec3(.62,.74,.86),linear(t.rgb),ok);
    if(k==8.){own=c*1.35;base=vec3(.02);shine=.03;}else{base=c;shine=.035;}
  }else if(k==9.){
    // 握り手を回した順路は始点から光が走る。周囲は会期映像と同じ色の移り変わり。
    float id=floor(U.x+.01),rate=id<.5?run.x:id<1.5?run.y:id<2.5?run.z:run.w;
    vec3 c=neonColor(clock*.021+id*.17+floor(clock/24.)*.13);
    float wave=.72+.28*sin((U.y*2.-clock*1.7)*3.1416);
    own=mix(c*1.05,mix(c,vec3(1.),.35)*(1.1+1.6*pow(wave,6.)),rate);
    base=vec3(.5);
  }else if(k==10.){
    float line=sin(L.y*210.)*.5+.5;
    base=vec3(.30,.31,.33)*(.86+.09*line*(1.-smoothstep(.001,.006,px)));gloss=30.;shine=.55;
  }else if(k==11.){
    base*=.90+.2*noise(L.zy*9.);shine=.012;
    if(stars>.01){
      vec2 q=vec2(L.x*.9+L.z*.9+clock*.12,L.y*.95+clock*.05),c=floor(q);
      vec2 o=vec2(hash(c),hash(c+7.3))*.7+.15;
      own+=stars*vec3(.62,.72,1.)*step(.42,hash(c+3.1))*(1.-smoothstep(.02,.055+px,length(fract(q)-o)));
    }
  }else if(k==12.||k==13.){
    vec4 r=k==12.?pagePre:pageMain;
    vec3 c=linear(texture2D(artC,r.xy+vec2(U.x,U.y)*r.zw).rgb);
    if(k==13.&&digits.x>=0.){
      // 装着案内の残り秒数。上辺中央の2桁。
      vec2 q=(U-vec2(.385,.07))/vec2(.165,.19);
      if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
        float d=q.x<.5?digits.x:digits.y;vec2 f=clamp(vec2(fract(q.x*2.),q.y),.04,.96);
        vec3 g=linear(textureLod(artC,digitRect.xy+vec2((d+f.x)*digitRect.z,f.y*digitRect.w),1.).rgb);
        c=mix(c,g,step(.10,max(g.r,max(g.g,g.b))));
      }
    }
    own=mix(vec3(.05,.16,.42),c,ready.z)*(k==12.?1.55:1.05);base=vec3(.02);shine=.05;
  }else if(k==14.){
    float id=floor(col.x*4.+.1),a=id<.5?spin.x:id<1.5?spin.y:id<2.5?spin.z:spin.w,r=length(U);
    float t=atan(U.y,U.x)+a,s=fract(t/6.2831853*3.),w=smoothstep(.0,.03,s)-smoothstep(.70,.73,s);
    float arc=w*(1.-smoothstep(.075,.085+px*4.,abs(r-.52)));
    float tip=step(.70,s)*step(s,.92)*step(abs(r-.52),(.92-s)*.92);
    base=mix(vec3(.93),vec3(.035,.05,.20),max(arc,tip));
    base=mix(base,vec3(.07,.20,.52),smoothstep(.86,.88,r));
  }
  for(int i=0;i<${LAMPS};i++){
    if(lampP[i].w<=0.)continue;
    vec3 d=lampP[i].xyz-L;float r2=dot(d,d);d*=inversesqrt(max(r2,.0001));
    float cone=smoothstep(lampD[i].w,mix(lampD[i].w,1.,.62),dot(-d,lampD[i].xyz));
    vec3 e=mix(lampC[i].rgb,mood*max(lampC[i].r,max(lampC[i].g,lampC[i].b)),lampC[i].w)*cone/(1.+r2*lampP[i].w);
    light+=e*max(0.,dot(n,d)*.94+.06);
    spec+=e*pow(max(0.,dot(n,normalize(d+view))),gloss);
  }
  if(latticePower>0.){
    // 天井格子の灯体。周囲4灯だけを足し、床の円い明かりを保つ。
    vec2 g=(L.xz-lattice.xy)/lattice.zw,b=floor(g);
    for(int i=0;i<4;i++){
      vec2 c=b+vec2(float(i&1),float(i>>1));
      if(min(c.x,c.y)<0.||c.x>=latticeCount.x||c.y>=latticeCount.y)continue;
      vec3 d=vec3(lattice.xy+c*lattice.zw-L.xz,5.55-L.y).xzy;
      float r2=dot(d,d);d*=inversesqrt(max(r2,.0001));
      float cone=smoothstep(.79,.965,d.y),tone=step(.72,hash(c+4.7));
      vec3 e=mix(vec3(.60,.40,1.),vec3(.16,.62,1.),tone)*latticePower*cone/(1.+r2*.035);
      light+=e*max(0.,dot(n,d));
      spec+=e*pow(max(0.,dot(n,normalize(d+view))),gloss);
    }
  }
  float day=(1.-max(night,smoothstep(.0,.7,after)))*(1.-.42*dusk)*daylight;
  light+=day*vec3(.80,.88,1.)*exp(-max(0.,14.6-L.z)*.34)*(.30+.70*max(0.,n.z));
  light+=mix(lowAmbient,highAmbient,n.y*.5+.5);
  float corner=.72+.28*smoothstep(0.,.55,L.y);
  if(k==3.)corner=1.;
  vec3 result=base*light*corner+spec*shine+own;
  gl_FragColor=vec4(haze(clamp(result,0.,8.),P),1.);
}`.replace('tau_','6.2831853')
const clearGlass=head+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),view=normalize(cameraPosition-P);
  float f=pow(max(0.,1.-abs(dot(n,view))),3.);
  vec3 c=mix(atmosphere(reflect(-view,n)),vec3(.05,.09,.18),.45)*(.35+.65*f);
  gl_FragColor=vec4(haze(c,P),.13+.40*f);
}`
// 3室の紗幕と照明の筋。黒地の絵を加算し、幕越しの奥行きを残す。
const veil=head+`
uniform sampler2D artC;
uniform float ready;
uniform vec4 actor[4],place[4];
uniform vec3 mood;uniform vec2 beamsOn;
vec3 linear(vec3 c){return c*c*(.78+.22*c);}
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);
  vec3 c=vec3(0.);
  if(surfaceKind>19.5){
    // 灯体から出る円錐の空気散乱
    float edge=pow(abs(dot(n,view)),2.2);
    c=mood*edge*pow(max(0.,1.-U.y),1.7)*(.75+.25*noise(vec2(P.y*1.7+clock*.2,P.x*1.3)))*beamsOn.x*.16;
  }else{
    float weave=.5+.5*sin(U.x*2600.)*sin(U.y*5600.);
    c=vec3(.0016,.0022,.0045)*(1.+.3*weave)+mood*.006*(1.-U.y);
    vec2 q=vec2(U.x*1.3,(1.-U.y)*3.);
    for(int i=0;i<4;i++){
      // xyは幕の左上からのm、zwは寸法。place.wは幕の番号。
      if(abs(place[i].w-surfaceKind)>.5)continue;
      vec2 e=(q-place[i].xy)/vec2(place[i].z,place[i].z*actor[i].w/actor[i].z*${'ATLAS'});
      vec2 rim=smoothstep(vec2(.004),vec2(.03),min(e,1.-e));
      if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.)c+=linear(texture2D(artC,actor[i].xy+clamp(e,.012,.988)*actor[i].zw,-1.5).rgb)*1.6*ready*rim.x*rim.y;
    }
    if(beamsOn.y>.01){
      // H2の光線は中央の幕の一点へ集まる。画面をまたいで同じ消点を使う。
      vec3 L=inside(P);vec2 r=vec2(L.x+1.4,L.y-2.35);float a=atan(r.y,r.x);
      float ray=smoothstep(.72,.98,abs(sin(a*17.+.6)))*step(r.y,-.02)*smoothstep(.02,.5,length(r));
      c+=vec3(.10,.72,.80)*ray*beamsOn.y*(.45+.25*sin(length(r)*9.-clock*9.))*exp(-length(r)*.16);
    }
  }
  gl_FragColor=vec4(c,1.);
}`
const atlasRatio=(atlas.c[1]/atlas.c[0]).toFixed(6)
const rect=name=>{const s=boards[name],[w,h]=atlas[s.a];return new T.Vector4(s.x/w,s.y/h,s.w*s.k/w,s.h*s.k/h)}
const lamp=(u,h,v,near,r,g,b,follow,du,dh,dv,cone)=>[[u,h,v,near],[r,g,b,follow],[...unit([du,dh,dv]),cone]]
const stage=[ // 3室の5分間。会期映像（2025-07-29公開）425〜725秒の画面を5秒単位で読んだ配色・配役。
  // 秒,灯色,ミッチーの幕,炎の幕,中央,字幕,星
  [0,'blue',1,-1,0,-1,0],[15,'blue',1,3,0,-1,0],[30,'purple',1,3,0,-1,0],[65,'red',1,3,0,-1,0],[80,'purple',1,3,0,-1,0],
  [85,'red',1,3,1,-1,0],[125,'blue',1,3,0,-1,0],[160,'blue',1,3,1,0,0],[175,'blue',0,3,2,0,0],[185,'blue',0,3,3,1,0],
  [197,'blue',1,3,0,-1,0],[240,'blue',1,3,0,2,1],[270,'cyan',1,3,0,3,0],[292,'cyan',1,-1,0,-1,0]]
const moods={blue:[.03,.09,1.],purple:[.42,.05,1.],red:[1.,.03,.02],cyan:[.03,.32,1.]}
const LOW=3.45 // 1室から2室へ抜ける低い天井
// ---- 歩行。二重床の高さは一定、戸口の外は前庭の傾斜へつなぐ。
const stations=[]
for(let r=0;r<6;r++)for(let c=0;c<6;c++)stations.push([-9.6+2.5*c,-3-2.5*r])
const ducts2=[[-11.78,-4.72],[-11.78,-7.71],[-11.78,-10.7],[-11.78,-13.7],[-11.78,-16.7],[-9.74,-17.62],[2.76,-17.62],[5.23,-2.74],[5.23,-5.73]]
const ducts=[...ducts2,[6.24,3.3],[-2.27,.33],[2.76,.33],[-6.05,10.28],[-6.05,7.27],[-6.05,4.28],[-4.77,13.79],[-5.0,12.78],[9.26,-9.72],[9.26,-11.2],[11.73,-9.72],[11.73,-11.2],[11.73,-14.23]]
const wheels=[[-11.5,10.55],[-11.5,8.0],[-11.5,5.62],[-11.5,3.55]]
const apron=v=>v>14.609?.521+Math.max(0,24.91-v)*.0062:F
const doors=[[-10.13,14.66,.80],[-7.2,14.66,.80],[2.39,15.07,.84],[11.27,15.02,.76]]
const within=(u,v,a,b,c,d)=>u>=a&&u<=b&&v>=c&&v<=d
export function walk(u,v){
  // 三つの戸口。開いた扉の間と、その前の三角の庇の下。
  if(v>=14.2){
    for(const [c,z,w] of doors)if(Math.abs(u-c)<=w&&v<=z+1.28)return apron(v)
    if(within(u,v,-11.2,-4.9,15.92,17.5)||within(u,v,1.35,3.6,16.33,17.4)||within(u,v,10.35,12.2,16.28,19.3))return apron(v)
    if(within(u,v,-11.8,-4.1,14.2,15.92)||within(u,v,.7,4.2,14.2,16.33)||within(u,v,9.7,12.9,14.2,16.28))return false
    return undefined
  }
  if(v<-18.2)return undefined
  const front=v>11.78
  // 外へ出た谷の砂利や設備は既存の判定に任せる。
  if(front&&(u>-2.6&&u<-1.4||u>5.2&&u<7.4))return undefined
  if(u<at(westBase,v)-.1||u>at(preEast,Math.max(v,-15.2))+.1)return undefined
  if(ducts.some(([a,b])=>Math.hypot(u-a,v-b)<.36))return false
  // 1室と、奥で左へ折れて2室へ入る戸口
  const a=v>-12.45?at(preWest,v)+.42+.42:6.5,b=at(preEast,Math.max(v,-15.2))-.42-.48
  if(v>-14.95&&u>=a&&u<=b){
    if(v>9.1&&v<14&&(Math.abs(u-(at(preWest,v)+1.0))<.09))return false
    return F
  }
  if(u>5.5&&u<=6.55&&v>-14.86&&v<-12.8)return F
  // 2室。機器台、足元の箱、後方の卓は通れない。
  if(v<-.52){
    const west=along(slope(westBase,ridge,v,1),1.75)+.42
    const east=v<-12.1?5.72:along(slope(eastBase,ridge,v,-1),1.75)-.42
    if(u<west||u>east||v<-17.72)return false
    if(within(u,v,3.2,5.72,-17.9,-16.75))return false
    for(const [s,t] of stations)if(within(u,v,s-1.03,s-.32,t-.30,t+1.05))return false
    return F
  }
  // 2室と3室の間仕切りの両開き戸
  if(v<.24)return u>=3.52&&u<=4.92?F:false
  // 3室と4室の間の戸口
  if(v>.42&&v<2.02&&u>=-7.05&&u<=-4.8)return F
  if(u>-5.05&&!front){
    const east=along(slope(eastBase,ridge,v,-1),1.75)-.42
    return u<=east&&v<=9.45?F:false
  }
  // おばけストア
  if(u>-1.4&&front){
    if(within(u,v,-.2,3.55,12.72,14.2)&&u>=mix(-.2,1.5,clamp((v-13.1)/1.2,0,1))&&u<=3.0)return F
    return false
  }
  // 4室。左右の展示壁、握り手の台、中央の展示台、炎の箱と注意札をよける。
  if(u<=-5.3&&v>.42){
    if(within(u,v,-9.72,-8.48,4.5,6.28)||within(u,v,-9.38,-8.86,6.28,7.1))return false
    if(within(u,v,-9.35,-7.95,13.42,14.2))return false
    if(wheels.some(([,z])=>u<-10.74&&Math.abs(v-z)<.42))return false
    const east=v<11.55?-6.98:-6.72,west=v>12.3?along(slope(westBase,ridge,v,1),1.75)+.38:-11.3
    return u>=west&&u<=east?F:false
  }
  return false
}
export function hallFloor(x,z,eye){
  if(x< -148||x> -100||z< -372||z> -314)return undefined
  if(Number.isFinite(eye)&&(eye-1.67>F+1.5||eye-1.67< -1.2))return undefined
  const [u,v]=toLocal(x,z)
  if(u< -14||u>14||v< -18.3||v>19.4)return undefined
  return walk(u,v)
}
// ---- 各室
// 通り芯の間で膜が斜めに折れる面。[室内の向き, 三角形の3点[u,世界Y,v]]。内壁はこの面の12cm内側に収める。
const folds=[
  [1,[-12.41,.9,14.76],[-9.84,12.08,14.96],[-7.96,11.88,12.03]],[1,[-12.41,.9,14.76],[-7.96,11.88,12.03],[-13.5,.91,11.69]],
  [-1,[2.43,4.28,-17.55],[2.6,4.21,-18.23],[-5.53,15.21,-15.01]],[-1,[2.6,4.21,-18.23],[-6.2,16.98,-18.23],[-5.53,15.21,-15.01]],[-1,[3.48,4.53,-15.29],[2.43,4.28,-17.55],[-5.53,15.21,-15.01]],
  [-1,[2.43,4.28,-17.55],[2.6,4.21,-18.23],[2.6,3.9,-18.23]],[-1,[2.43,4.28,-17.55],[2.6,3.9,-18.23],[2.43,3.9,-17.55]],[-1,[3.48,4.53,-15.29],[2.43,4.28,-17.55],[2.43,3.9,-17.55]],[-1,[3.48,4.53,-15.29],[2.43,3.9,-17.55],[3.48,3.9,-15.29]],
  [-1,[6.55,.99,-11.86],[-5.92,15.29,-12.1],[-5.5,17.27,-9]],[-1,[3.75,4.21,-12.01],[6.55,.99,-11.86],[6.04,1.59,-11.99]],[-1,[6.55,.99,-11.86],[6.55,.4,-11.86],[6.04,1.59,-11.99]],[-1,[6.55,.99,-11.86],[6.04,1.59,-11.99],[-5.92,15.29,-12.1]],
  [-1,[7.42,10.3,-15.21],[9.07,10.99,-12.33],[13.03,.75,-12.38]],[-1,[7.42,10.3,-15.21],[13.03,.75,-12.38],[13.3,.75,-15.23]]]
function tuck([u,h],v){
  for(const [s,a,b,c] of folds){
    const y=h+F,d=(b[1]-a[1])*(c[2]-a[2])-(c[1]-a[1])*(b[2]-a[2]),p=((y-a[1])*(c[2]-a[2])-(c[1]-a[1])*(v-a[2]))/d,q=((b[1]-a[1])*(v-a[2])-(y-a[1])*(b[2]-a[2]))/d
    if(p<-.01||q<-.01||p+q>1.01)continue
    const edge=a[0]+p*(b[0]-a[0])+q*(c[0]-a[0])+s*.12
    if(Math.abs(u-edge)<1.5&&s*(u-edge)<0)u=edge
  }
  return [u,h]
}
const creased=(a,b)=>folds.some(([,...t])=>Math.min(...t.map(p=>p[2]))<a&&Math.max(...t.map(p=>p[2]))>b)
function membrane(B,line,from,to,col,kind,low=0,high=1){
  for(let i=0;i<V.length-1;i++){
    const top=Math.min(V[i],from),end=Math.max(V[i+1],to)
    if(top-end<.02)continue
    const fold=creased(top,end),cuts=fold?6:1
    for(let n=0;n<cuts;n++){
      const a=mix(top,end,n/cuts),b=mix(top,end,(n+1)/cuts)
      const p=line(a),q=line(b),m=p.length-1,N1=Math.max(fold?12:4,m*3),f=(l,t,v)=>{const i=Math.min(m-1,Math.floor(t*m)),k=t*m-i;return tuck([mix(l[i][0],l[i+1][0],k),mix(l[i][1],l[i+1][1],k)],v)}
      for(let j=0;j<N1;j++){
        const s=mix(low,high,j/N1),t=mix(low,high,(j+1)/N1),[c,d,e,g]=[f(p,s,a),f(q,s,b),f(q,t,b),f(p,t,a)]
        B.quad([...c,a],[...d,b],[...e,b],[...g,a],col,kind)
      }
    }
  }
}
// 斜め柱と、膜を縁から引く白い綱。綱は近くで読める通りだけに付ける。
function rafter(B,line,v,side,col,rope=true,size=.30,top=1){
  const l=line(v),d=[l[1][0]-l[0][0],l[1][1]-l[0][1]],q=Math.hypot(...d),nrm=[side*d[1]/q,-side*d[0]/q]
  const a=[l[0][0]+nrm[0]*.2,.02,v],b=[mix(l[0][0],l[1][0],top)+nrm[0]*.2,l[1][1]*top,v]
  B.beam(a,b,size,size,[nrm[0],nrm[1],0],col)
  B.box(a[0],.02,v,.42,.04,.42,0x73767c,2,0,[[0,3],[0,3],[1,3],[1,3]])
  if(!rope)return
  const n=Math.floor(q*top/.34)
  for(const s of [-1,1])for(let i=1;i<n;i++){
    const t=i/n*top,e=(i+1)/n*top,o=i%2?.158:.245,r=i%2?.245:.158
    B.pipe([mix(l[0][0],l[1][0],t)+nrm[0]*.05,l[1][1]*t,v+s*o],[mix(l[0][0],l[1][0],e)+nrm[0]*.05,l[1][1]*e,v+s*r],.006,0xc9ccd4,0,3)
  }
}
const floorQuads=(B,rows,col)=>{for(let i=0;i<rows.length-1;i++){const [v,a,b]=rows[i],[w,c,d]=rows[i+1];B.quad([a,0,v],[b,0,v],[d,0,w],[c,0,w],col,3)}}
function vent(B,u,v){ // 床吹出口。輪と放射の桟
  B.disc([u,.003,v],[1,0,0],[0,0,1],.105,0x3a3c40,0,18)
  B.ring([u,.006,v],[1,0,0],[0,0,1],.088,.108,0x9da0a5,2,22,[0,3]);B.ring([u,.006,v],[1,0,0],[0,0,1],.036,.05,0x9da0a5,2,16,[0,3])
  for(let i=0;i<8;i++){const a=i/8*tau;B.box(u+.068*Math.cos(a),.006,v+.068*Math.sin(a),.04,.004,.006,0x9da0a5,2,-a,[[0,3],[0,3],[1,3],[1,3]])}
}
function can(B,u,h,v,du,dh,dv,gain,col,follow=0,r=.105){ // 灯体・首・発光面
  const d=unit([du,dh,dv]),o=[u,h,v],t=add(o,d,.24)
  B.pipe(o,t,r,0x15161b,0,12);B.pipe([u,h+.02,v],[u,h+.26,v],.014,0x202127,0,5)
  const s=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),e=cross(d,s)
  B.disc(add(o,d,.236),s,e,r*.86,col,K.glow,14,r*.86,gain,follow)
}
function doorway(B,G,c,z,half,h,floor){ // 外開きの両開きガラス戸。開場中の90度開き。
  for(const s of [-1,1]){
    const u=c+s*half,w=half-.02
    for(const [y,t] of [[.07,.14],[h-.05,.10]])B.box(u,floor+y,z+w/2,.045,t,w,0x50545c,2,0,[[0,3],[0,3],[1,3],[1,3]])
    for(const o of [.03,w-.03])B.box(u,floor+h/2,z+o,.05,h,.06,0x50545c,2,0,[[0,3],[0,3],[1,3],[1,3]])
    G.quad([u,floor+.14,z+.06],[u,floor+.14,z+w-.06],[u,floor+h-.1,z+w-.06],[u,floor+h-.1,z+.06],0xffffff)
    for(const o of [-.06,.06])B.pipe([u+o,floor+.55,z+w-.16],[u+o,floor+1.75,z+w-.16],.016,0xb9bcc2,10,8)
    B.box(u,floor+h/2,z,.09,h,.12,0x5a5e66,2,0,[[0,3],[0,3],[1,3],[1,3]])
  }
  B.box(c,floor+h+.05,z,half*2+.1,.1,.14,0x5a5e66,2,0,[[0,3],[0,3],[1,3],[1,3]])
}
function preShow(B,G,V2){
  const left=v=>slope(preWest,preRidge,v,1),right=v=>slope(preEast,preRidge,v,-1)
  const rows=[];for(const v of V)if(v>-12.3)rows.push([Math.min(v,14.9),left(v)[0][0],right(v)[0][0]])
  rows.unshift([15.02,8.4,12.9]);floorQuads(B,rows,0x8d8f92)
  floorQuads(B,[[-12.05,6.1,right(-12.24)[0][0]],[-15.24,6.15,right(-15.24)[0][0]]],0x8d8f92)
  membrane(B,left,14.9,-12.1,0xdfe2ec,1);membrane(B,right,14.9,-15.24,0xdfe2ec,1)
  // 奥の折れ曲がり。左は高さ4.0mの低い天井の下を2室へ抜ける。
  membrane(B,left,-12.1,-15.24,0xcfd3e2,1,LOW/(preRidge[18][1]-.9-F),1)
  B.quad([6.15,LOW,-12.08],[along(left(-12.1),LOW)+.05,LOW,-12.08],[along(left(-15.24),LOW)+.05,LOW,-15.24],[6.15,LOW,-15.24],0x3a3d47,11)
  const l=left(-12.1);B.quad([6.15,0,-12.1],[l[0][0],0,-12.1],[along(l,LOW),LOW,-12.1],[6.15,LOW,-12.1],0xaeb3c4,0)
  // 突き当たりは青い襞の幕。右に換気円筒が立つ。
  const e=right(-15.24),w=left(-15.24),top=w[1][1]
  B.quad([6.15,0,-15.24],[e[0][0],0,-15.24],[e[1][0],e[1][1],-15.24],[w[1][0],top,-15.24],0xbfc4d8,1)
  B.surface(130,1,(s,t)=>[mix(6.2,Math.min(12.4,along(e,t*3.9)-.12),s),t*3.9,-15.0+.055*Math.sin(s*tau*31)],0xb9c0dc,K.pleat,31,1)
  for(let i=0;i<V.length;i+=2)if(V[i]>-15.3&&V[i]<14.5){
    const v=V[i];rafter(B,right,v,-1,0x777a82,true,.28,.84)
    if(v>-12){
      rafter(B,left,v,1,0x777a82,true,.28,.84)
      const h=4.05;B.beam([along(left(v),h)+.2,h,v],[along(right(v),h)-.2,h,v],.18,.18,[0,1,0],0x7b7e86)
    }
  }
  for(let i=2;i<V.length-4;i+=4){ // 交差する引張材
    for(const f of [left,right]){const a=f(V[i]),b=f(V[i+2]);if(V[i+2]<-12)continue
      B.pipe([a[0][0],.1,V[i]],[along(b,5.2),5.2,V[i+2]],.011,0x8d909a,2,5);B.pipe([b[0][0],.1,V[i+2]],[along(a,5.2),5.2,V[i]],.011,0x8d909a,2,5)}
  }
  // 桁の中央から棒で吊る同じ内容の画面。65型相当は写真の桁長からの換算。
  for(const v of [8.77,2.76,-3.24,-9.24]){
    const u=(along(left(v),3)+along(right(v),3))/2,h=2.86,a=-.055
    B.pipe([u,3.3,v],[u,4.0,v],.03,0x6d7078,2,8);B.box(u,h,v-.045,1.50,.88,.05,0x0a0b10,0)
    const q=(x,y)=>[u+x*.735,h+y*.415*Math.cos(a),v+.017+y*.415*Math.sin(-a)]
    B.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),0xffffff,K.pre,[[0,1],[1,1],[1,0],[0,0]])
    B.quad([u+.735,h-.415,v-.075],[u-.735,h-.415,v-.075],[u-.735,h+.415,v-.075],[u+.735,h+.415,v-.075],0x101116,0)
  }
  for(let i=0;i<10;i++){vent(B,9.23,13.8-.5*i);vent(B,12.24,13.8-.5*i)}
  for(let i=0;i<10;i++)vent(B,11.24,7.78-1.5*i)
  // 左の壁際を仕切る黒い鎖と、膜を照らし上げる足元灯。
  let old
  for(let i=0;i<4;i++){
    const v=13.4-1.4*i,u=at(preWest,v)+1.0
    B.tube(u,0,v,.13,.025,0x2a2b30,0,16);B.pipe([u,.02,v],[u,.93,v],.018,0xb5b7bd,10,8);B.ball(u,.95,v,.026,.026,.026,0xb5b7bd,0,8,5)
    if(old)for(let j=0;j<12;j++){const p=t=>[mix(old[0],u,t),.88-.22*4*t*(1-t),mix(old[1],v,t)];B.pipe(p(j/12),p((j+1)/12),.010,0x1b1c22,0,4)}
    old=[u,v]
  }
  for(const v of [12.4,7,1.4,-4.2,-9.9])for(const [f,s] of [[left,1],[right,-1]]){
    const u=f(v)[0][0]+s*.20;B.box(u,.06,v,.11,.08,.62,0x202127,0);B.quad([u-.04,.104,v-.28],[u+.04,.104,v-.28],[u+.04,.104,v+.28],[u-.04,.104,v+.28],0xffffff,K.glow,[[2.6,1],[2.6,1],[2.6,1],[2.6,1]])
  }
  for(const v of [6.1,-.4])can(B,(along(left(v),5.4)+along(right(v),5.4))/2,5.4,v,0,-1,-.25,2.2,0x9fb4ff,1)
  // 戸口まわり。既存の三角の枠の内側だけを開ける。
  const f=.584-F+.0;doorway(B,G,11.27,15.02,.93,2.34,f)
  B.quad([left(14.9)[0][0]-.1,0,14.93],[10.30,0,14.93],[10.30,2.4,14.93],[along(left(14.9),2.4)-.1,2.4,14.93],0xcfd3dd,0)
  B.quad([12.24,0,14.93],[right(14.9)[0][0]+.1,0,14.93],[along(right(14.9),2.4)+.1,2.4,14.93],[12.24,2.4,14.93],0xcfd3dd,0)
  const a=left(14.9),b=right(14.9)
  B.tri([along(a,2.4),2.4,14.93],[10.36,2.4,14.93],[11.37,10.3,14.93],0xcfd3dd,1);B.tri([along(a,2.4),2.4,14.93],[11.37,10.3,14.93],[a[1][0],a[1][1],14.93],0xcfd3dd,1)
  B.tri([12.2,2.4,14.93],[along(b,2.4),2.4,14.93],[b[1][0],b[1][1],14.93],0xcfd3dd,1);B.tri([12.2,2.4,14.93],[b[1][0],b[1][1],14.93],[11.37,10.3,14.93],0xcfd3dd,1)
  G.tri([10.36,2.45,14.99],[12.2,2.45,14.99],[11.37,10.3,14.99],0xffffff)
  for(const [u,v] of ducts.slice(17))B.tube(u,0,v,.15,1.8,0xc7cad1)
}
function mainRoom(B,G){
  const west=v=>slope(westBase,ridge,v,1),east=v=>slope(eastBase,ridge,v,-1)
  const rows=V.filter(v=>v<-.2).map(v=>[Math.max(v,-17.95),west(v)[0][0],v<-12?6.15:east(v)[0][0]]);floorQuads(B,rows,0x9a9ca2)
  membrane(B,west,-.24,-17.95,0x15171f,11);membrane(B,east,-.24,-12.1,0x15171f,11)
  const cut=LOW/(ridge[19][1]-.9-F);membrane(B,east,-12.1,-17.95,0x15171f,11,cut*.92,1)
  const lid=v=>tuck([along(east(v),LOW),LOW],v)[0]-.1
  for(const [a,b] of [[-12.1,-15.3],[-15.3,-17.55],[-17.55,-17.95]])B.quad([lid(a),LOW,a],[6.15,LOW,a],[6.15,LOW,b],[lid(b),LOW,b],0x15171f,11)
  const r=east(-12.1),near=-12.1;B.quad([Math.min(6.15,r[0][0]),0,near],[6.15,0,near],[6.15,LOW,near],[along(r,LOW),LOW,near],0x15171f,11);B.tri([Math.min(6.15,r[0][0]),0,near],[along(r,LOW),LOW,near],[along(r,2),2,near],0x15171f,11)
  // 平面図にある、二重の膜の端を包む厚い袖壁。膜の傾きに沿わせ、2室と1室のどちらから見ても縁を隠す。
  for(let j=0;j<8;j++){
    const [h,k]=[j,j+1].map(n=>LOW*1.02*n/8),x=y=>along(r,y)-.30,w=y=>Math.min(x(y),6.15)
    B.quad([x(h),h,-11.78],[x(h)+.44,h,-11.78],[x(k)+.44,k,-11.78],[x(k),k,-11.78],0x15171f,11);B.quad([x(h),h,-12.24],[x(h),h,-11.78],[x(k),k,-11.78],[x(k),k,-12.24],0x15171f,11)
    B.quad([w(h),h,-12.24],[6.15,h,-12.24],[6.15,k,-12.24],[w(k),k,-12.24],0x15171f,11)
  }
  // 1室からの戸口。黒い襞幕を左右へ寄せる。
  const wall=(a,b,l,h)=>B.quad([6.15,l,a],[6.15,l,b],[6.15,h,b],[6.15,h,a],0x15171f,11)
  wall(near,-12.62,0,LOW);wall(-15.02,-17.95,0,LOW);wall(-12.62,-15.02,2.5,LOW)
  for(const s of [-12.66,-14.98])B.surface(26,1,(t,h)=>[6.06+.05*Math.sin(t*tau*5),h*2.5,s+(s>-13?-1:1)*t*.30],0x1b1d28,K.pleat,5,1)
  B.box(6.15,2.55,-13.82,.16,.12,2.5,0x2a2c33,0)
  // 前後の壁。前方は来場者が向く間仕切りで、右寄りに変形五角形の投影面。
  const end=(v,s)=>{const a=west(v),b=east(v),c=[a[1][0],a[1][1],v],d=[b[1][0],b[1][1],v];return [[a[0][0],0,v],[b[0][0],0,v],d,c]}
  const q=end(-17.95);B.quad(q[0],[Math.min(q[1][0],6.15),0,-17.95],q[2],q[3],0x14161e,11);B.quad([4,0,-17.94],[6.15,0,-17.94],[6.15,LOW,-17.94],[along(east(-17.95),LOW),LOW,-17.94],0x14161e,11)
  partition(B,-.32,west(-.24),east(-.24),0x12141c,11,3.28,5.15,2.35)
  const screen=[[.30,5.24],[4.90,5.74],[5.86,2.40],[1.42,1.96],[0,2.68]].map(([x,h])=>[-.02-x,h])
  const p=screen.map(([u,h])=>[u,h,-.42]),m=(u,h)=>[(-.02-u)/5.86,(5.74-h)/3.78]
  for(let i=1;i<4;i++)B.tri(p[0],p[i],p[i+1],0xffffff,K.main,[m(...screen[0]),m(...screen[i]),m(...screen[i+1])])
  for(let i=0;i<5;i++){const a=p[i],b=p[(i+1)%5];B.beam([a[0],a[1],-.385],[b[0],b[1],-.385],.09,.05,[0,0,1],0x9da2b4)}
  // 間仕切りの闇に光る目
  for(const [x,h] of [[-3.7,4.28],[-4.64,2.96],[-3.64,2.18],[4.4,4.4],[6.3,2.5]])for(const s of [-.075,.075])B.disc([-2.88-x+s,h,-.345],[1,0,0],[0,1,0],.052,0xcfd8ff,K.glow,14,.052,.75,0)
  // 斜め柱、水平梁、波板の設備架台、格子管と灯体
  for(let i=10;i<V.length;i+=2){
    const v=Math.max(V[i],-17.8)+(i===10?-.18:0),a=west(v),b=east(v)
    rafter(B,west,v,1,0x5d606c,false);if(v>-12)rafter(B,i>10?east:w=>{const [a,b]=east(w);return [[a[0]-.25,0],b]},v,-1,0x5d606c,false);else B.beam([along(b,LOW)-.75,LOW+.1,v],[b[1][0]-.25,b[1][1]*.92,v],.3,.3,[1,0,0],0x5d606c)
    for(const h of [5.95])B.beam([along(a,h)+.2,h,v],[along(b,h)-.68,h,v],.25,.3,[0,1,0],0x656875)
    if(i<20)for(const [f,k] of [[west,1],[east,-1]])if(f===west||V[i+2]>-12){const c=f(V[i+2]);B.pipe([f(v)[0][0]+k*.05,.1,v],[along(c,5.6),5.6,V[i+2]],.012,0x70747f,2,5);B.pipe([c[0][0]+k*.05,.1,V[i+2]],[along(f(v),5.6),5.6,v],.012,0x70747f,2,5)}
  }
  for(const u of [-8.8,-5.9,-3,-.1]){B.beam([u-.62,6.42,-.5],[u-.62,6.42,-17.8],.15,.2,[0,1,0],0x656875)
    for(let j=0;j<5;j++)B.box(u-.24+.12*j,6.36+(j%2?.05:0),-9.1,.12,.012,17,0x747887,2,0,[[0,3],[0,3],[1,3],[1,3]])}
  for(let i=0;i<12;i++){const v=-1.2-1.46*i,a=along(west(v),5.75)+.4,b=along(east(v),5.75)-.4;B.pipe([a,5.72,v],[b,5.72,v],.024,0x3a3d47,2,6)}
  for(const u of [-9.3,-7.9,-5.1,-3.7,-.9,.5])B.pipe([u,5.77,-.6],[u,5.77,-17.7],.024,0x3a3d47,2,6)
  for(let c=0;c<5;c++)for(let j=0;j<5;j++)can(B,Math.min(-9.2+2.8*c,along(east(-2.5-3.2*j),6.1)-.55),5.66,-2.5-3.2*j,0,-1,0,5.2,(Math.sin((c+4.7)*41.73+(j+4.7)*289.17)*8413.21)%1>.72?0x8fe0ff:0xcabaff)
  // 体験位置。白輪、立ち位置の丸、機器台、荷物箱。前からA〜F、右から1〜6。
  for(const [i,[u,v]] of stations.entries()){
    B.ring([u,.004,v],[1,0,0],[0,0,1],1.02,1.20,0xf2f2f6,0,52);B.disc([u,.004,v],[1,0,0],[0,0,1],.062,0xf2f2f6,0,16)
    plinth(B,u-.68,v+.32,i)
  }
  B.box(4.46,.52,-17.02,2.3,1.04,.42,0x23263a,0);B.box(4.46,1.06,-17.02,2.36,.05,.5,0x101218,0)
  for(let i=0;i<3;i++){ // 装着しない人の「バケルフレーム」。おばけ形の枠と受け台
    const u=5.26-.8*i;B.board('g'+(i+1),(x,y,d)=>[u-.13+x,.82-y,-16.808+d],[0,0,1],.004,0x23263a)
    B.ball(u,1.30,-17.02,.17,.11,.035,0xeef0f5,0,16,8);for(const s of [-1,1])B.pipe([u+s*.13,1.36,-17.02],[u+s*.19,1.46,-17.02],.035,0xeef0f5,0,8)
    B.box(u,1.30,-16.985,.17,.095,.012,0x2a55b8,K.glow,0,[[.5,0],[.5,0],[.5,0],[.5,0]])
    for(const s of [-.1,.1])B.box(u+s,1.12,-17.02,.03,.09,.09,0xe7e9f0,0)
  }
  B.surface(60,1,(t,h)=>[mix(3.25,5.95,t),h*2.7,-17.8+.05*Math.sin(t*tau*15)],0x1a1c28,K.pleat,15,1)
  exitSign(B,[5.9,3.0,-17.7],[0,0,1],1);exitSign(B,[4.2,2.95,-.45],[0,0,-1],0);exitSign(B,[-10.9,2.6,-.45],[0,0,-1],1)
  for(const [u,v] of ducts2)B.tube(u,0,v,.15,1.8,0xc7cad1)
  for(const v of [-3.2,-6.2,-9.2,-12.2,-15.2])for(const s of [-.05,.05]){const u=along(west(v),1.95)+.22;B.disc([u,1.95,v+.12+s],[0,0,-1],[0,1,0],.026,0xfff4d4,K.glow,10,.026,9,0)}
  // 後方の休み席と、機器の映像を見せる小画面
  for(const v of [-14.6,-16.2]){B.box(-10.6,.22,v,.5,.36,1.2,0x202338,0);B.box(-10.6,.03,v,.42,.06,1.1,0x0d0e13,0)}
  B.tube(-9.95,0,-15.4,.17,.02,0x1a1b20,0,16);B.pipe([-9.95,.02,-15.4],[-9.95,1.02,-15.4],.018,0x1a1b20,0,8);B.box(-9.95,1.16,-15.4,.05,.27,.42,0x15161b,0)
  B.quad([-9.98,1.05,-15.59],[-9.98,1.05,-15.21],[-9.98,1.27,-15.21],[-9.98,1.27,-15.59],0xffffff,K.main,[[0,1],[1,1],[1,0],[0,0]])
}
function plinth(B,u,v,i){
  const a=0xc9cbd6,b=0x16171d
  B.box(u,.47,v,.42,.88,.70,a,0);B.box(u,.02,v,.38,.05,.64,0x3b3d46,0)
  B.quad([u-.22,.92,v+.37],[u+.22,.92,v+.37],[u+.22,1.0,v-.37],[u-.22,1.0,v-.37],b,0)
  for(const s of [-1,1])B.box(u+s*.215,.965,v,.018,.07,.76,b,0)
  B.box(u,.93,v+.375,.44,.07,.02,b,0);B.box(u,1.01,v-.375,.44,.07,.02,b,0)
  for(const h of [.20,.40,.60])for(const s of [-1,1]){B.box(u,h,v-s*.352,.22,.085,.006,0x121319,0)}
  const s=boards['tag'+i];if(s)B.board('tag'+i,(x,y,d)=>[u-.211-d,.80-y,v-.17+x],[-1,0,0],.001,a)
  // 白い頭部装着具と手元の置き皿、床へ下がる配線
  if(i%3!==1){B.ball(u,1.045,v-.05,.115,.055,.085,0xe9ebf1,0,12,7);B.ring([u,1.05,v+.09],[1,0,0],[0,.35,.94],.095,.118,0xdadde6,0,18)}
  for(let j=0;j<6;j++){const t=j/6,e=(j+1)/6,q=t=>[u-.215-.05*Math.sin(t*Math.PI),.92-.70*t,v-.18+.24*Math.sin(t*3)];B.pipe(q(t),q(e),.006,0x101116,0,4)}
  const x=u+.02,z=v+.56 // 荷物箱
  for(const [du,dv,w,d] of [[0,-.14,.36,.012],[0,.14,.36,.012],[-.18,0,.012,.28],[.18,0,.012,.28]])B.box(x+du,.15,z+dv,w,.28,d,0xe3e5ec,0)
  B.box(x,.02,z,.35,.012,.27,0xe3e5ec,0)
}
function partition(B,v,west,east,col,kind,a,b,h,side=1){ // 戸口を抜いた前後方向の壁
  const l=west,r=east,L=[l[0][0],0,v],R=[r[0][0],0,v],top=[(l[1][0]+r[1][0])/2,Math.max(l[1][1],r[1][1]),v]
  const uL=along(l,h),uR=along(r,h)
  B.quad(L,[a,0,v],[a,h,v],[uL,h,v],col,kind)
  if(b<r[0][0])B.quad([b,0,v],R,[Math.max(b,uR),h,v],[b,h,v],col,kind)
  B.quad([uL,h,v],[uR,h,v],[r[1][0],r[1][1],v],[l[1][0],l[1][1],v],col,kind)
  B.tri([l[1][0],l[1][1],v],[r[1][0],r[1][1],v],top,col,kind)
}
function exitSign(B,p,f,arrow){ // 緑地の誘導灯。文字のない矢印と人形だけを作る。
  const r=[f[2],0,-f[0]],q=(x,y,d=.03)=>[p[0]+r[0]*x+f[0]*d,p[1]+y,p[2]+r[2]*x+f[2]*d]
  const g=[.02,.62,.20],put=(a,b,c,d,col,gain,o)=>B.quad(q(a,b,o),q(c,b,o),q(c,d,o),q(a,d,o),col,K.glow,[[gain,0],[gain,0],[gain,0],[gain,0]])
  B.box(p[0],p[1],p[2],Math.abs(r[0])*.44+.04,.23,Math.abs(r[2])*.44+.04,0xd5d8dc,0)
  put(-.2,-.1,.2,.1,arrow?[.9,1,.9]:g,.9,.032)
  const c=arrow?g:[1,1,1]
  put(-.02,-.012,.13,.012,c,.9,.036)
  for(const s of [-1,1])B.quad(q(-.13,0,.036),q(-.13,s*.012,.036),q(-.05,s*.07,.036),q(-.03,s*.05,.036),c,K.glow,[[.9,0],[.9,0],[.9,0],[.9,0]])
}
const strips=[1.7,.15,-1.4,-2.95,-4.5]
// 3室の前面は庭側へ低く傾く。外殻の測量高（世界Y）を [v, u方向の並び] で持ち、0.45m内側に張る。
const frontU=[-5.2,-4.4,-3.6,-2.8,-2,-1.2,-.4,.6,1.6,2.6,3.6,4.6,5.4]
const frontRoof=[[11.72,[4.61,3.12,2.9,2.68,5.19,7.85,8.96,7.58,6.2,4.82,3.44,2.06,1.03]],[11.36,[5.87,4.8,4.57,5.64,8.3,10.1,8.99,7.61,6.24,4.86,3.49,2.24,1.23]],[11,[7.13,6.47,6.25,8.74,11.24,10.13,9.03,7.65,6.27,4.95,3.7,2.44,1.44]],
  [10.65,[8.36,8.1,9.11,11.76,11.27,10.17,9.06,7.69,6.4,5.15,3.89,2.64,1.63]],[10.3,[9.94,9.72,12.13,12.41,11.31,10.2,9.11,7.86,6.6,5.35,4.09,2.84,1.83]],[9.95,[11.57,12.49,13.55,12.45,11.34,10.31,9.31,8.05,6.8,5.54,4.29,3.03,2.03]],
  [9.35,[15,14.71,13.67,12.66,11.66,10.65,9.65,8.39,7.14,5.88,4.63,3.37,2.37]]]
const frontFolds=[[[-.28,8.79,11.97],[-5.93,16.91,8.85],[-2.44,1.25,12.01]],[[-5.93,16.91,8.85],[-4.57,1.24,12.13],[-2.44,1.25,12.01]]]
function postShow(B,W){
  const east=v=>slope(eastBase,ridge,v,-1),part=-5.2
  const line=v=>{const [a,b]=east(v);return [a,[part,b[1]*(part-a[0])/(b[0]-a[0])]]}
  const rows=V.filter(v=>v<11.8&&v>-.3).map(v=>[Math.min(v,11.72),part,line(v)[0][0]]);rows.unshift([11.72,part,5.4]);floorQuads(B,rows,0x85878d)
  membrane(B,line,9.62,-.16,0x13151d,11)
  const inner=(j,i)=>Math.max(0,frontRoof[j][1][i]-F-.45),end=frontRoof.length-1
  const under=(u,h,v)=>{
    for(const [a,b,c] of frontFolds){const d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]),p=((u-a[0])*(c[2]-a[2])-(c[0]-a[0])*(v-a[2]))/d,q=((b[0]-a[0])*(v-a[2])-(u-a[0])*(b[2]-a[2]))/d;if(p>-.08&&q>-.08&&p+q<1.08)h=Math.min(h,a[1]+p*(b[1]-a[1])+q*(c[1]-a[1])-F-.8)}
    return [u,Math.max(0,h),v]
  }
  for(let j=0;j<end;j++)for(let i=0;i<frontU.length-1;i++){
    const f=(s,t)=>under(mix(frontU[i],frontU[i+1],s),mix(mix(inner(j,i),inner(j,i+1),s),mix(inner(j+1,i),inner(j+1,i+1),s),t),mix(frontRoof[j][0],frontRoof[j+1][0],t))
    for(let n=0;n<3;n++)for(let m=0;m<3;m++)B.quad(f(n/3,m/3),f(n/3,(m+1)/3),f((n+1)/3,(m+1)/3),f((n+1)/3,m/3),0x13151d,11)
  }
  for(let j=0;j<end;j++)B.quad([5.4,0,frontRoof[j][0]],[5.4,0,frontRoof[j+1][0]],[5.4,inner(j+1,12),frontRoof[j+1][0]],[5.4,inner(j,12),frontRoof[j][0]],0x13151d,11)
  B.quad([5.4,0,9.36],[line(9.36)[0][0]+.1,0,9.36],[5.45,inner(end,12)+.1,9.36],[5.4,inner(end,12)+.1,9.36],0x13151d,11)
  for(let i=0;i<frontU.length-1;i++)B.quad([frontU[i],0,11.71],[frontU[i+1],0,11.71],[frontU[i+1],inner(0,i+1)+.25,11.71],[frontU[i],inner(0,i)+.25,11.71],0x12141b,11)
  for(let i=0;i<frontU.length-1;i++)B.quad([frontU[i],inner(end,i)-.1,9.36],[frontU[i+1],inner(end,i+1)-.1,9.36],[frontU[i+1],inner(end,i+1)+.35,9.36],[frontU[i],inner(end,i)+.35,9.36],0x13151d,11)
  // 4室との間仕切り。戸口は v 0.28〜2.15。
  const high=v=>{if(v<=frontRoof[end][0])return line(v)[1][1];let j=0;while(j<end-1&&frontRoof[j+1][0]>v)j++;return mix(inner(j,0),inner(j+1,0),clamp((frontRoof[j][0]-v)/(frontRoof[j][0]-frontRoof[j+1][0]),0,1))}
  const wall=(a,b,l)=>B.quad([part,l,a],[part,l,b],[part,high(b),b],[part,high(a),a],0x13151d,11)
  for(let j=0;j<end;j++)wall(frontRoof[j][0],frontRoof[j+1][0],0)
  for(const [a,b] of [[9.4,8.77],[8.77,7.3],[7.3,5.77],[5.77,4.3],[4.3,2.76],[2.76,2.15]])wall(a,b,0)
  wall(.28,-.16,0);wall(2.15,.28,2.4)
  B.quad([-5.46,.004,.26],[-5.46,.004,2.17],[-5.16,.004,2.17],[-5.16,.004,.26],0x777a80,2) // 戸口の沓摺
  const e=line(-.2);partition(B,-.16,[[part,0],[part,e[1][1]]],e,0x13151d,11,3.28,5.15,2.35)
  for(let i=4;i<=8;i+=2){
    const v=V[i];rafter(B,line,v,-1,0x4b4f5c,false,.30,.93)
    B.beam([part+.05,5.6,v],[along(line(v),5.6)-.4,5.6,v],.25,.3,[0,1,0],0x545867)
  }
  for(let i=4;i<8;i+=2){const a=line(V[i]),b=line(V[i+2]);B.pipe([a[0][0]-.05,.1,V[i]],[along(b,5.4),5.4,V[i+2]],.012,0x5b5f6c,2,5);B.pipe([b[0][0]-.05,.1,V[i+2]],[along(a,5.4),5.4,V[i]],.012,0x5b5f6c,2,5)}
  // 天井の二本の架台と、演出用の灯体群
  for(const u of [-3.1,.6]){
    for(const s of [-.22,.22])B.beam([u+s,5.85,.3],[u+s,5.85,10.6],.1,.16,[0,1,0],0x5f6475)
    for(let j=0;j<12;j++)B.box(u,5.85,.7+.86*j,.5,.05,.06,0x5f6475,2,0,[[0,3],[0,3],[1,3],[1,3]])
  }
  B.pipe([-5.1,5.35,9.7],[2.3,5.35,9.7],.03,0x4b4f5c,2,7)
  for(let i=0;i<8;i++){const u=-2.05+.36*i;B.box(u,5.28,5.0,.2,.14,.24,0x15161b,0);B.pipe([u,5.18,5.0],[u-.05,4.86,5.18],.085,0x15161b,0,10);B.disc([u-.05,4.857,5.182],[1,0,0],unit([0,.3,.95]),.07,0xffffff,K.glow,12,.07,5,1)}
  // 紗幕5枚。高さ3mの枠から吊り、床際の青い灯を幕の間に見せる。幅・間隔は会期映像からの推定。
  for(const [i,u] of strips.entries()){
    const a=(2-i)*.055,s=Math.sin(a),c=Math.cos(a),v=10.62-.09*(i-2)*(i-2)
    const q=(x,h)=>[u-x*c,h,v-x*s]
    W.quad(q(-.65,1.2),q(.65,1.2),q(.65,4.2),q(-.65,4.2),0xffffff,i,[[0,0],[1,0],[1,1],[0,1]])
    B.pipe(q(-.67,4.22),q(.67,4.22),.018,0x2a2c33,2,6);B.pipe(q(-.67,1.19),q(.67,1.19),.012,0x2a2c33,2,6)
    for(const x of [-.55,.55])B.pipe(q(x,4.22),[Math.min(2.25,Math.max(-5.05,q(x,0)[0])),5.35,9.72],.004,0x444754,2,4)
  }
  for(const u of [2.62,.92,-.62,-2.18,-3.72,-4.98]){B.box(u,.07,11.25,.30,.10,.22,0x15161b,0);B.quad([u-.12,.124,11.17],[u+.12,.124,11.17],[u+.12,.124,11.33],[u-.12,.124,11.33],0xffffff,K.glow,[[3.4,1],[3.4,1],[3.4,1],[3.4,1]])}
  // 空気中の光の筋
  for(const [a,b] of [[-1.6,-3.6],[-.8,-1.2],[.2,1.7]]){
    const o=[a,4.86,5.18],p=[b,.1,3.2],n=18,d=unit(sub(p,o)),s=unit(cross(d,[0,0,1])),t=cross(d,s)
    W.surface(n,1,(x,y)=>{const q=x*tau,r=mix(.07,.85,y);return add(add(add(o,sub(p,o),y),s,r*Math.cos(q)),t,r*Math.sin(q))},0xffffff,20,1,1)
  }
  for(const [u,v] of ducts.slice(9,12))B.tube(u,0,v,.15,1.8,0x9da1ab)
  exitSign(B,[part+.05,2.75,1.2],[1,0,0],1)
  doorLeaf(B,4.21,-.24,.93,2.3);sideDoor(B,part-.06,1.215,.93,2.3)
}
function doorLeaf(B,c,v,w,h){for(const s of [-1,1]){B.box(c+s*w,h/2,v+.5,.05,h,.92,0x202229,0);B.pipe([c+s*(w-.05),.95,v+.82],[c+s*(w-.05),1.2,v+.82],.013,0xb9bcc2,10,7);B.box(c+s*(w+.04),h/2,v,.10,h,.24,0x2c2e36,0)}B.box(c,h+.05,v,w*2+.18,.10,.24,0x2c2e36,0)}
function sideDoor(B,u,c,w,h){for(const s of [-1,1]){B.box(u-.42,h/2,c+s*w,.88,h,.05,0xd3d6dc,0);B.pipe([u-.74,.95,c+s*(w-.05)],[u-.74,1.2,c+s*(w-.05)],.013,0xb9bcc2,10,7);B.box(u,h/2,c+s*(w+.04),.24,h,.10,0xc3c6cd,0)}B.box(u,h+.05,c,.24,.10,w*2+.18,0xc3c6cd,0)}
// 光る輪の配置。実写の左（前庭側）から右（奥）への順。x,yは板の左上からのm、rは半径、最後が握り手の系統。
export const circles=[[.42,1.62,.27,0],[1.22,.72,.42,0],[1.52,1.58,.25,0],[2.12,1.18,.27,0],[2.66,1.48,.24,0],[3.18,.74,.37,1],[3.30,1.62,.24,1],[4.05,1.10,.26,1],[3.95,1.72,.22,1],[4.62,1.28,.23,2],[4.82,1.80,.22,2],[5.18,.72,.34,2],[5.48,1.36,.23,2],[6.08,.66,.21,2],[6.02,1.22,.22,2],[6.46,1.37,.19,2],[6.93,.68,.33,3],[7.12,1.42,.21,3],[7.56,.80,.24,3],[7.72,1.38,.25,3],[8.42,1.06,.26,3]]
const links=[[0,1],[0,2],[1,3],[2,3],[3,4],[5,7],[6,7],[6,8],[7,9],[9,12],[9,10],[10,12],[11,12],[11,13],[13,14],[12,14],[13,17],[16,17],[17,18],[15,17],[18,20],[19,20],[8,9]]
function goalWall(B){
  // 左の壁。輪の間の線と発光する縁も板から浮かせる。
  const u0=-11.72,v0=12.0,top=2.46,put=(x,y,d)=>[u0+d,top-y,v0-x],n=[1,0,0]
  B.board('goal',(x,y,d)=>put(x,y,d),n,.035);B.board('goal2',(x,y,d)=>put(x+5.1,y,d),n,.035)
  B.board('goalHead',(x,y,d)=>put(x+2.72,y-.62,d+.05),n,.03)
  const arc=(x,y,r,t,id)=>{
    const m=48
    for(let i=0;i<m;i++){
      const a=i/m*tau,b=(i+1)/m*tau,q=(z,e)=>put(x+Math.cos(z)*r,y+Math.sin(z)*r,e)
      const o=(z,e)=>put(x+Math.cos(z)*(r+t),y+Math.sin(z)*(r+t),e),uv=[[id,a/tau],[id,b/tau],[id,b/tau],[id,a/tau]]
      B.quad(q(a,.062),q(b,.062),o(b,.062),o(a,.062),0xffffff,K.neon,uv,n)
      B.quad(o(a,.036),o(b,.036),o(b,.062),o(a,.062),0xffffff,K.neon,uv);B.quad(q(a,.036),q(b,.036),q(b,.062),q(a,.062),0xffffff,K.neon,uv)
    }
  }
  for(const [x,y,r,id] of circles)arc(x,y,r,.022,id)
  const wheelAt=[[1.45,1.96],[4.0,1.96],[6.38,1.96],[8.45,1.96]]
  const line=(a,b,id)=>{
    const [x,y]=a,[p,q]=b,l=Math.hypot(p-x,q-y),dx=(p-x)/l,dy=(q-y)/l,s=(a[2]||0)+.02,e=l-(b[2]||0)-.02
    const at=(t,o,d)=>put(x+dx*t-dy*o,y+dy*t+dx*o,d),uv=[[id,0],[id,l],[id,l],[id,0]]
    if(e<=s)return
    B.quad(at(s,-.011,.055),at(e,-.011,.055),at(e,.011,.055),at(s,.011,.055),0xffffff,K.neon,uv,n)
    for(const o of [-.011,.011])B.quad(at(s,o,.036),at(e,o,.036),at(e,o,.055),at(s,o,.055),0xffffff,K.neon,uv)
  }
  for(const [a,b] of links)line(circles[a],circles[b],circles[a][3])
  for(const [i,c] of [[0,2],[1,8],[2,15],[3,19]])line([wheelAt[i][0],wheelAt[i][1]-.33],circles[c],i)
  // 回して順路を光らせる握り手。胴は水平の円筒、台は水色。
  for(const [i,[,z]] of wheels.entries()){
    B.box(-11.50,.44,z,.42,.88,.34,0x9fdadf,0);B.box(-11.50,.03,z,.38,.06,.30,0x5f9dae,0)
    const n1=28,r=.20,h=.88
    for(let j=0;j<n1;j++){
      const a=j/n1*tau,b=(j+1)/n1*tau,p=(q,e)=>[e,h+r*Math.sin(q),z+r*Math.cos(q)]
      B.quad(p(a,-11.68),p(b,-11.68),p(b,-11.24),p(a,-11.24),0x8fd6dc,0);B.quad(p(a,-11.24),p(b,-11.24),p(b,-11.20),p(a,-11.20),0x2f6fc0,0)
    }
    B.disc([-11.198,h,z],[0,0,-1],[0,1,0],.20,[(i+.5)/4,0,0],K.wheel,32)
    B.pipe([-11.20,h-.02,z-.13],[-11.08,h-.02,z-.13],.017,0x1a1c26,0,9)
  }
  for(const [j,x,y] of [[0,8.95,.07],[1,9.3,.03],[2,8.5,.02],[4,7.9,.05],[3,9.62,.12]])B.board('pal'+j,(a,b,d)=>[u0-.10+d,top-y+.20-b,v0-x-a],n,.012)
}
function exhibit(B,G){
  const west=v=>slope(westBase,ridge,v,1,.25),part=-5.42
  const top0=at(ridge,8.9)[1]-.9-F,cut89=Math.min(12.8,top0),bent=kinked([[14.77,[-2.9,0],[-9.5,10.1],[-9.68,11.0]],[14.5,[-3.0,0],[-9.05,9.3],[-9.45,10.4]],[14,[-3.25,0],[-8.3,7.4],[-9.1,10.3]],[13.3,[-3.8,0],[-6.95,4.55],[-8.7,10.2]],[12.5,[-4.4,0],[-5.55,1.7],[-8.12,10.1]],
    [11.77,[part,0],[part,4.0],[-7.75,10.7]],[11,[part,0],[part,6.6],[-7.3,11.8]],[10.3,[part,0],[part,8.9],[-6.85,12.9]],[8.9,[part,0],[part,cut89-.05],[along(west(8.9),cut89),cut89]]])
  // 手前の三角屋根の右面。奥では垂直な間仕切りへ移る。
  const east=v=>v>8.9?bent(v):[[part,0],[part,12.75],[part,12.8]]
  const cap=v=>{const w=west(v),e=east(v),h=last(e)[1],t=clamp(h/w[1][1],0,1);return [w,e,[along(w,t*w[1][1]),t*w[1][1]]]}
  const rows=V.filter(v=>v>-.3).map(v=>[Math.min(v,14.62),west(v)[0][0],east(v)[0][0]]);floorQuads(B,rows,0x8b8c8d)
  membrane(B,west,14.6,-.16,0xd9dbe2,1);membrane(B,east,14.6,8.9001,0xd9dbe2,1)
  const wall=(a,b,l)=>B.quad([part,l,a],[part,l,b],[part,12.8,b],[part,12.8,a],0xc9ccd4,0)
  wall(8.9,2.15,0);wall(2.15,.28,2.4);wall(.28,-.16,0)
  // 棟から間仕切り上端までの残り。断面の形が切り替わる v 8.9 で必ず分ける。
  const seams=[14.6,...V.filter(v=>v<14.6&&v>-.16),-.16];seams.splice(seams.findIndex(v=>v<8.9),0,8.9001,8.8999)
  for(let i=0;i<seams.length-1;i++)for(let n=0;n<5;n++){
    if(seams[i]-seams[i+1]<.01)continue
    const a=mix(seams[i],seams[i+1],n/5),b=mix(seams[i],seams[i+1],(n+1)/5),p=tuck(cap(a)[2],a),q=tuck(cap(b)[2],b),e=last(east(a)),f=last(east(b))
    B.quad([p[0]-.12,p[1]-.05,a],[q[0]-.12,q[1]-.05,b],[f[0]+.12,f[1]-.05,b],[e[0]+.12,e[1]-.05,a],0xb8bcc8,1)
  }
  const e=west(-.16);B.quad([e[0][0],0,-.14],[part,0,-.14],[part,12.8,-.14],[along(e,12.8),12.8,-.14],0xe2ded6,0)
  const bentRafter=v=>{const [a,b,c]=east(v);rafter(B,()=>[a,b],v,-1,0x7f828a,true);B.beam([b[0]-.22,b[1],v],[mix(b[0],c[0],.86)-.2,mix(b[1],c[1],.86),v],.3,.3,[-1,0,0],0x7f828a)}
  for(let i=2;i<=10;i+=2){
    const v=i===10?.12:V[i];rafter(B,west,v,1,0x7f828a,true,.30,v>8.9?.90:.97)
    if(v>8.9)bentRafter(v)
    for(const h of i===10?[5.95]:[4.9,7.4])B.beam([along(west(v),h)+.2,h,v],[v>8.9?along(east(v),h)-.2:part,h,v],.22,.26,[0,1,0],0x8b8e95)
  }
  rafter(B,west,14.35,1,0x7f828a,true,.30,.88);rafter(B,v=>[east(v)[0],east(v)[1]],14.35,-1,0x7f828a,true,.30,.92)
  for(let i=0;i<10;i+=2){const a=west(V[i]),b=west(V[i+2]);B.pipe([a[0][0]+.05,.1,V[i]],[along(b,6),6,V[i+2]],.012,0x777a83,2,5);B.pipe([b[0][0]+.05,.1,V[i+2]],[along(a,6),6,V[i]],.012,0x777a83,2,5)}
  goalWall(B)
  // 右の壁。2025年から2050年までの連続板と、出口側の炎の箱。
  const u1=-6.52,k=.935,wallAt=(v0,top,s=1)=>(x,y,d)=>[u1-d,top-y*s,v0+x*s]
  B.board('right',wallAt(4.42,2.46,k),[-1,0,0],.035);B.board('right2',wallAt(4.42+4.4*k,2.46,k),[-1,0,0],.035)
  // 板の上端からはみ出して立つ年号。側面は濃い同系色。
  const place=wallAt(4.42,2.46,k);for(const [word,x,y,col,side] of [['2025',.42,.17,0x2746b4,0x182a6e],['2050',6.66,.17,0x3f9a62,0x245c3a]])B.letters(years[word],(a,b,d)=>place(x+a,y+b,d+.035),[-1,0,0],.045,col,side)
  B.board('energyHead',(x,y,d)=>[u1-.05-d,2.86-y,6.15+x],[-1,0,0],.03)
  B.board('pavilion',wallAt(2.42,2.94),[-1,0,0],.035)
  for(const v of [2.8,3.9,4.9,6.4,8,9.6,11.1]){B.box(u1+.12,1.1,v,.10,2.2,.06,0x8b8f99,0);B.box(u1+.34,.03,v,.55,.06,.07,0x8b8f99,0)}
  B.quad([u1-.052,2.46-1.12*k-.31*k,4.42+1.10*k],[u1-.052,2.46-1.43*k,4.42+1.63*k],[u1-.052,2.46-1.12*k,4.42+1.63*k],[u1-.052,2.46-1.12*k,4.42+1.10*k],0xdfeaf2,K.glow,[[.55,0],[.55,0],[.55,0],[.55,0]])
  B.board('clip',(x,y,d)=>[u1-.054-d,2.46-1.12*k-y*.94,4.42+1.10*k+x*.94],[-1,0,0],.002,0x20222a,K.artB)
  B.box(u1-.05,1.17,4.30,.05,.16,.24,0xc9ced6,10) // SPACECOOL の実物見本
  // 突き当たり。星形の表題と、立体を重ねた「化けろ、CO2！」
  const back=(u,top)=>(x,y,d)=>[u+x,top-y,-.10+d]
  B.board('future',back(-10.66,5.6),[0,0,1],.04)
  const cu=-11.6,ct=3.42,base=back(cu,ct);B.board('co2',(x,y,d)=>base(x,y,d+.05),[0,0,1],.04)
  for(const [name,s] of Object.entries(boards))if(name.startsWith('cut-'))B.board(name,(x,y,d)=>base(x+s.px,y+s.py,d+.09+s.lift),[0,0,1],.022,s.edge??0x23262e)
  for(const [x,y] of boards.co2.balls)B.ball(cu+x,ct-y,.085,.052,.052,.05,0xf4f5f8,0,14,9)
  for(const [x,y,w,h] of [boards.co2.screen]){const p=(a,b)=>[cu+x+a*w,ct-y-b*h,.071];B.quad(p(0,1),p(1,1),p(1,0),p(0,0),0x0b1020,K.glow,[[1,0],[1,0],[1,0],[1,0]]);B.board('factoryClip',(a,b,d)=>[cu+x+a,ct-y-b,.073+d],[0,0,1],.002,0x0b1020,K.artB)}
  // 炎をのぞく箱。丸窓の奥に暗い箱と青い炎。
  const f=12.02;B.box(-5.98,1.12,f+.62,.72,2.24,1.24,0x1d2457,0)
  B.board('flame',(x,y,d)=>[-6.345-d,2.3-y,f+x],[-1,0,0],.012,0x1d2457);B.board('flameHead',(x,y,d)=>[-6.40-d,2.82-y,f+.02+x],[-1,0,0],.03)
  const wy=2.3-boards.flame.hole[1],wz=f+boards.flame.hole[0]
  for(let j=0;j<26;j++){const a=j/26*tau,b=(j+1)/26*tau,p=(q,x,r)=>[x,wy+r*Math.sin(q),wz+r*Math.cos(q)];B.quad(p(a,-6.40,.088),p(b,-6.40,.088),p(b,-6.36,.088),p(a,-6.36,.088),0xe9ebf2,0);B.quad(p(a,-6.40,.072),p(b,-6.40,.072),p(b,-6.40,.09),p(a,-6.40,.09),0xf4f5f8,0)}
  B.disc([-6.372,wy,wz],[0,0,1],[0,1,0],.074,0x02030a,K.glow,22,.074,.2,0)
  B.quad([-6.376,wy-.052,wz-.066],[-6.376,wy-.052,wz+.066],[-6.376,wy-.032,wz+.066],[-6.376,wy-.032,wz-.066],0x3a12ff,K.glow,[[.8,0],[.8,0],[.8,0],[.8,0]])
  B.tri([-6.378,wy-.05,wz-.010],[-6.378,wy-.05,wz+.010],[-6.378,wy+.018,wz],0x22c6d8,K.glow,[[1.5,0],[1.5,0],[1.5,0]])
  B.tube(-6.66,0,11.72,.14,.02,0xb9bcc2,10,18);B.pipe([-6.66,.02,11.72],[-6.66,1.15,11.72],.02,0xb9bcc2,10,9);B.board('stop',(x,y,d)=>[-6.68-d,1.45-y,11.57+x],[-1,0,0],.012)
  // 中央の白い展示台と、手前の透明箱の台
  B.box(-9.1,.50,5.36,1.0,.84,.86,0xe4e6ec,0);B.box(-9.1,1.02,5.36,.96,.16,.78,0xeef0f4,0);B.box(-9.1,1.30,5.70,.92,.36,.05,0xeef0f4,0)
  for(const [a,b] of [[-.42,-.35],[.42,-.35],[-.42,.35],[.42,.35]])B.ball(-9.1+a,.05,5.36+b,.04,.045,.04,0x23252c,0,8,5)
  for(const s of [-.34,.34])B.quad([-9.1+s-.09,1.03,4.95],[-9.1+s+.09,1.03,4.95],[-9.1+s+.09,1.06,4.95],[-9.1+s-.09,1.06,4.95],0x55585f,0)
  B.board('touch',(x,y,d)=>[-9.6-d,.86-y,5.22+x],[-1,0,0],.004);B.board('touch',(x,y,d)=>[-8.6+d,.86-y,5.5-x],[1,0,0],.004)
  B.box(-9.12,.49,6.68,.36,.98,.34,0xe9ebf0,0)
  const c=[-9.12,1.14,6.68];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])G.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[c[0]+a*.17-b*s*.17,c[1]+t*.16,c[2]+b*.16+a*s*.16]),0xffffff)
  B.surface(14,8,(s,t)=>[c[0]-.13+.26*s,c[1]-.10+.13*Math.abs(Math.sin(s*9+t*4))*(1-.4*t),c[2]-.11+.22*t+.02*Math.sin(s*17)],0xdfe3ea,10)
  mitchyBalloon(B,-9.0,2.62,8.15)
  storeCase(B,G,-8.66,13.82)
  for(let i=0;i<10;i++){vent(B,-10.78,11.3-i);vent(B,-9.28,11.3-i)}
  for(const [u,v] of ducts.slice(12,17))B.tube(u,0,v,.15,1.8,0xc7cad1)
  for(const [u,h,v,a,b,d] of [[-10.35,4.62,8.77,-.55,-.8,-.1],[-7.0,4.62,8.77,.4,-.85,0],[-10.5,4.62,5.77,-.5,-.8,0],[-6.6,4.62,5.77,.25,-.9,0],[-10.5,4.62,2.76,-.55,-.8,0],[-7.4,4.62,2.76,.3,-.8,-.4],[-9.0,4.62,2.76,0,-.8,-.6]])can(B,u,h,v,a,b,d,3.4,0xdfe6ff)
  for(const v of [6.6,1.0]){const u=along(west(v),2.7)+.25;can(B,u,2.7,v,.55,.75,-.2,3.2,0xb48cff,0,.085)}
  exitSign(B,[along(west(9.6),3.3)+.25,3.3,9.6],[1,0,0],1);exitSign(B,[-8.66,4.05,14.35],[0,0,-1],0)
  shopfront(B,G,west(14.6),east(14.6))
}
function shopfront(B,G,a,b){ // 4室の正面。左右の開き戸と中央の嵌め殺し、上は三角のガラス。
  const z=14.66,h=3.768,y=.584-F,top=9.165
  doorway(B,G,-10.13,z,.90,2.36,y);doorway(B,G,-7.2,z,.90,2.36,y)
  const rail=(p,q,w=.07)=>B.beam(p,q,w,.10,[0,0,1],0x62666e)
  rail([-9.14,y,z],[-9.14,y+h,z]);rail([-8.18,y,z],[-8.18,y+h,z]);rail([-11.08,y+2.42,z],[-6.27,y+2.42,z]);rail([-11.08,y+.04,z],[-6.27,y+.04,z],.05)
  for(const [p,q,l,t] of [[-9.1,-8.22,.08,2.38],[-11.06,-9.18,2.48,h-.04],[-9.1,-8.22,2.48,h-.04],[-8.14,-6.28,2.48,h-.04]])G.quad([p,y+l,z],[q,y+l,z],[q,y+t,z],[p,y+t,z],0xffffff)
  G.tri([-11.1,h+.05,z-.07],[-6.25,h+.05,z-.07],[-9.863,top,z-.07],0xffffff)
  const w=t=>[mix(-11.1,-9.863,t),mix(-6.25,-9.863,t)]
  for(const t of [.30,.62]){const [p,q]=w(t);rail([p,mix(h,top,t),z-.08],[q,mix(h,top,t),z-.08],.06)}
  // 既存の三角枠と内膜の間
  const f=14.60,p=[a[1][0],a[1][1],f]
  B.quad([a[0][0],0,f],[-11.1,0,f],[-11.1,h,f],[along(a,h),h,f],0xcfd2da,1);B.tri([along(a,h),h,f],[-11.1,h,f],[-9.863,top,f],0xcfd2da,1);B.tri([along(a,h),h,f],[-9.863,top,f],p,0xcfd2da,1)
  B.quad([-6.25,0,f],[b[0][0],0,f],[along(b,h),h,f],[-6.25,h,f],0xcfd2da,1);B.tri([-6.25,h,f],[along(b,h),h,f],p,0xcfd2da,1);B.tri([-6.25,h,f],p,[-9.863,top,f],0xcfd2da,1)
}
function mitchyBalloon(B,u,h,v){ // 吊り下げた大きなミッチー。輪郭は公式記録の正面写真、裏は来場写真。
  const R=(t)=>t<.62?.93+.03*Math.sin(t*4):.93*Math.sqrt(Math.max(0,1-((t-.62)/.38)**2)),H=2.25
  B.surface(40,26,(s,t)=>{const q=s*tau,r=Math.max(.001,R(t));return [u+r*Math.sin(q),h+t*H,v+r*.94*Math.cos(q)]},[.70,.92,.94],0)
  B.disc([u,h+.012,v],[1,0,0],[0,0,1],.955,[.62,.70,.76],0,40,.9);B.ring([u,h+.004,v],[1,0,0],[0,0,1],.9,.975,[.75,.85,.9],0,40)
  for(const s of [-1,1])B.surface(16,12,(a,t)=>{
    const q=a*tau,w=.25*Math.sin(Math.min(1,t*1.18+.08)*Math.PI*.86+.2),x=.78+t*.72,y=s<0?1.05+.55*t*t+.1*t:.92-.10*t+.12*t*t
    return [u+s*x+s*w*.25*Math.sin(q),h+y+w*Math.sin(q)*(s<0?.8:1),v+w*.8*Math.cos(q)]},[.66,.90,.94],0)
  // 前庭側の顔。二つの目と針金の眼鏡、傾いた黒い帽子
  for(const x of [-.125,.095])B.ball(u+x,h+1.60,v+.86,.062,.062,.03,0x16181f,0,14,9)
  for(const x of [-.40,.42])for(let i=0;i<44;i++){const q=a=>[u+x+.44*Math.cos(a),h+1.62+.44*Math.sin(a),v+.98+.05*Math.cos(a*2)];B.pipe(q(i/44*tau),q((i+1)/44*tau),.012,0xc8ccd4,10,6)}
  B.surface(24,8,(s,t)=>{const q=s*tau,r=.30*Math.sin(t*Math.PI/2);return [u+.18+r*Math.sin(q),h+2.18+.34*Math.cos(t*Math.PI/2),v+r*Math.cos(q)]},0x1a1c23,0);B.disc([u+.18,h+2.19,v],[1,.06,0],[0,0,1],.44,0x1a1c23,0,30)
  for(const [x,z] of [[-.5,0],[.5,0],[0,.45]])B.pipe([u+x*.6,h+2.05,v+z*.6],[u,6.6,v],.006,0x9a9ea8,2,5)
  for(const x of [-.9,.9])B.beam([u+x,5.4,v-.6],[u+x,7.0,v-.6],.06,.06,[0,0,1],0xc9ccd2);for(const y of [5.4,6.2,7.0])B.beam([u-.93,y,v-.6],[u+.93,y,v-.6],.06,.06,[0,0,1],0xc9ccd2)
}
function storeCase(B,G,u,v){ // 出口際のグッズ見本台。現地の「この建物を出てすぐ左」の案内に合わせる。
  B.box(u,.52,v,.92,1.04,.46,0x9fd4ec,0);B.board('storeCase',(x,y,d)=>[u+.46-x,1.04-y,v-.232-d],[0,0,-1],.004,0x9fd4ec)
  B.box(u,1.32,v+.2,.88,.52,.03,0xdfe3ea,0);for(const [h,z] of [[1.06,-.12],[1.20,.0],[1.34,.1]])B.box(u,h,v+z,.86,.02,.14,0x25379c,0)
  for(const [a,b,w] of [[-.45,-.2,.4],[.45,-.2,.4]])G.quad([u+a,1.05,v-.22],[u+a,1.05,v+.2],[u+a,1.6,v+.2],[u+a,1.6,v-.22],0xffffff);G.quad([u-.45,1.05,v-.22],[u+.45,1.05,v-.22],[u+.45,1.6,v-.22],[u-.45,1.6,v-.22],0xffffff)
  plush(B,u+.33,1.07,v-.12,.13);plush(B,u-.05,1.35,v+.08,.10)
  for(let i=0;i<9;i++)B.box(u-.34+.085*i,1.13+(i%2)*.13,v-.12+(i%2)*.12,.07,.10,.012,[0xe8eef5,0x7ec4e6,0xf0c94a,0xd987a8,0x3557b8][i%5],0)
  B.board('storeTop',(x,y,d)=>[u+.42-x,1.98-y,v+.18-d],[0,0,-1],.01,0x2b3f9e)
}
function plush(B,u,h,v,s){B.surface(12,8,(a,t)=>{const q=a*tau,r=t<.55?.92-.06*t:.89*Math.sqrt(Math.max(0,1-((t-.55)/.45)**2));return [u+s*.5*r*Math.sin(q),h+s*t*1.15,v+s*.46*r*Math.cos(q)]},0xf2f3f6,0);B.ball(u+s*.08,h+s*1.17,v,s*.2,s*.12,s*.2,0x1b1c22,0,9,5);for(const x of [-.10,.08])B.ball(u+x*s,h+s*.72,v+s*.44,s*.035,s*.035,s*.02,0x16181f,0,6,4)}
function shop(B,G){
  const west=kinked([[14.98,[.75,0],[1.25,3.6],[2.05,8.6]],[14.5,[.55,0],[1.0,3.6],[1.74,8.5]],[14,[.1,0],[.55,3.7],[1.34,8.2]],[13.5,[-.55,0],[.25,3.5],[.94,8.0]],[13,[-1.1,0],[-.2,3.7],[.54,7.7]],[12.5,[-1.65,0],[-.6,4.2],[.14,7.4]],[11.86,[-2.4,0],[-1.3,4.4],[-.38,7.2]]])
  const east=kinked([[14.98,[3.85,0],[3.2,3.6],[2.05,8.6]],[14.5,[3.95,0],[3.35,1.4],[1.74,8.5]],[14,[4.15,0],[2.6,2.4],[1.34,8.2]],[13.5,[4.45,0],[1.85,3.55],[.94,8.0]],[13,[4.65,0],[1.1,5.0],[.54,7.7]],[12.5,[4.85,0],[.5,6.2],[.14,7.4]],[11.86,[5.05,0],[.1,6.7],[-.38,7.2]]])
  const vs=[14.98,14.5,14,13.5,13,12.5,11.86];floorQuads(B,vs.map(v=>[v,west(v)[0][0],east(v)[0][0]]),0x909194)
  for(let i=0;i<vs.length-1;i++)for(const f of [west,east])for(let j=0;j<2;j++){const p=f(vs[i]),q=f(vs[i+1]);B.quad([...p[j],vs[i]],[...q[j],vs[i+1]],[...q[j+1],vs[i+1]],[...p[j+1],vs[i]],0xe9eaee,1)}
  const w=west(11.86),e=east(11.86);B.quad([w[0][0],0,11.86],[e[0][0],0,11.86],[...e[1],11.86],[...w[1],11.86],0xf0f0f2,0);B.tri([...w[1],11.86],[...e[1],11.86],[...w[2],11.86],0xf0f0f2,0)
  for(const [f,s] of [[east,-1],[west,1]]){const [a,b]=f(13.45);rafter(B,()=>[a,b],13.45,s,0x7f828a,true,.24,.94)}
  // 奥の黒い棚。上段にぬいぐるみ、下は小物の列。商品名は写真で読めないため書かない。
  for(const x of [-1.3,-.2,.9,2.0,3.1]){for(const z of [11.96,12.34])B.pipe([x,0,z],[x,1.92,z],.016,0x15161a,0,6)}
  for(const h of [.18,.62,1.06,1.48,1.90])B.box(.9,h,12.15,4.42,.025,.42,0x1a1b20,0)
  const tones=[0xe9eef6,0x79c2e4,0xf1f3f6,0x3557b8,0xd987a8,0xf0c94a,0x5fae7c,0xcfe6f2]
  for(let r=0;r<4;r++)for(let i=0;i<30;i++){const x=-1.21+.146*i,k=(i*7+r*13)%8,hh=[.24,.2,.27,.22][r];B.box(x,[.20,.64,1.08,1.50][r]+hh/2,12.17+.02*(i%3),.118,hh,.2,tones[k],0);if(k%2===0)B.box(x,[.20,.64,1.08,1.50][r]+hh*.62,12.28+.02*(i%3),.07,hh*.3,.006,0x4a80cf,0)}
  for(let i=0;i<12;i++)plush(B,-1.08+.36*i,1.92,12.14,.24+(i%4===0?.08:0))
  B.board('storeSign',(x,y,d)=>[.25+x,2.98-y,11.89+d],[0,0,1],.03,0x2b52a8)
  // 右の会計台と茶色の菓子箱の積み上げ
  B.box(3.6,.46,13.05,.55,.92,1.15,0xe7e9ee,0);B.box(3.6,.94,13.05,.6,.04,1.2,0xd2d5dc,0);B.box(3.6,1.10,12.85,.05,.26,.34,0x16181e,0);B.quad([3.57,1.0,12.70],[3.57,1.0,13.0],[3.57,1.21,13.0],[3.57,1.21,12.70],0x6aa1d8,K.glow,[[.8,0],[.8,0],[.8,0],[.8,0]])
  for(let i=0;i<5;i++)for(let j=0;j<3-(i>2?i-2:0);j++)B.box(3.72,1.0+.115*j,12.35+.13*i,.12,.11,.12,(i+j)%2?0x4a2c1c:0x583524,0)
  for(const [u,v] of [[.6,13.0],[2.0,13.0]])can(B,u,3.1,v,0,-.85,-.5,4,0xfff4e2)
  doorway(B,G,2.39,15.07,1.0,2.42,.582-F);const y=2.46
  G.tri([1.24,y,15.02],[3.54,y,15.02],[2.334,8.4,15.02],0xffffff);B.beam([1.24,y,15.05],[3.54,y,15.05],.09,.12,[0,0,1],0x62666e)
  const a=west(14.95),b=east(14.95),p=[...last(a),14.95]
  B.quad([a[0][0],0,14.95],[1.34,0,14.95],[1.34,y,14.95],[along(a,y),y,14.95],0xdcdee4,1);B.tri([along(a,y),y,14.95],[1.24,y,14.95],p,0xdcdee4,1)
  B.quad([3.44,0,14.95],[b[0][0],0,14.95],[along(b,y),y,14.95],[3.44,y,14.95],0xdcdee4,1);B.tri([3.54,y,14.95],[along(b,y),y,14.95],p,0xdcdee4,1)
}
// ---- 取付
export function buildRooms(){
  const glass=builder(),scrim=builder(),rooms={pre:builder(),main:builder(),post:builder(),panel:builder(),shop:builder()}
  preShow(rooms.pre,glass);mainRoom(rooms.main,glass);postShow(rooms.post,scrim);exhibit(rooms.panel,glass);shop(rooms.shop,glass)
  return {rooms,glass,scrim}
}
const setups={
  pre:{low:[.018,.016,.17],high:[.014,.012,.11],day:.22,lamps:[
    lamp(8.6,.12,12.4,.05,.2,.2,1.5,1,.25,1,0,-.1),lamp(12.4,.12,7,.05,.2,.2,1.6,1,-.25,1,0,-.1),lamp(9.6,.12,7,.05,.2,.2,1.3,1,.2,1,0,-.1),
    lamp(9.9,.12,1.4,.05,.2,.2,1.5,1,.2,1,0,-.1),lamp(12.6,.12,1.4,.05,.2,.2,1.4,1,-.2,1,0,-.1),lamp(9.6,.12,-4.2,.05,.2,.2,1.5,1,.2,1,0,-.1),lamp(12.4,.12,-4.2,.05,.2,.2,1.5,1,-.2,1,0,-.1),
    lamp(12.3,.12,-9.9,.05,.2,.2,1.5,1,-.2,1,0,-.1),lamp(8.6,.12,-9.9,.05,.2,.2,1.3,1,.2,1,0,-.1),lamp(9.2,4.6,-12.6,.06,.2,.2,2.0,1,0,-1,-.25,.3)]},
  main:{low:[.022,.018,.12],high:[.30,.25,1.30],day:0,lattice:1,lamps:[lamp(-2.9,3.9,-1.4,.05,.16,.18,.42,0,0,-.35,-1,-.2)]},
  post:{low:[.004,.005,.020],high:[.008,.010,.035],day:0,lamps:[
    ...[2.62,.92,-.62,-2.18,-3.72,-4.98].map(u=>lamp(u,.16,11.2,.10,.3,.3,3.6,1,0,1,.10,.55)),lamp(-.8,4.9,5.2,.05,.3,.3,.9,1,0,-1,-.5,.2),lamp(-1.4,2.6,10.2,.12,.10,.24,.38,0,0,-.3,-1,-.2)]},
  panel:{low:[.17,.18,.25],high:[.24,.25,.33],day:.95,lamps:[
    lamp(-9.2,4.6,8.77,.035,1.5,1.5,1.55,0,-.62,-.75,-.05,.35),lamp(-9.2,4.6,4.2,.035,1.5,1.5,1.55,0,-.62,-.75,0,.35),lamp(-8.6,4.6,9.6,.035,1.5,1.5,1.55,0,.5,-.8,.05,.35),
    lamp(-8.6,4.6,5.4,.035,1.5,1.5,1.55,0,.5,-.8,0,.35),lamp(-8.8,4.6,2.9,.04,1.7,1.65,1.55,0,0,-.5,-.85,.3),lamp(-9.4,4.6,10.6,.05,.10,.24,2.6,0,0,-1,0,.80),
    lamp(-9.0,1.2,10.8,.05,.18,.75,.95,0,0,.8,-.6,.35),lamp(-11.9,2.7,6.6,.04,.75,.28,1.5,0,.45,.85,0,.45),lamp(-11.9,2.7,1.0,.04,.60,.24,1.4,0,.45,.85,0,.45),lamp(-6.2,4.9,13,.05,.3,.5,1.7,0,-.2,.9,.1,.3)]},
  shop:{low:[.42,.42,.43],high:[.60,.60,.60],day:.9,lamps:[lamp(.6,3.1,13,.05,1.5,1.42,1.3,0,0,-.8,-.55,.3),lamp(2.0,3.1,13,.05,1.5,1.42,1.3,0,0,-.8,-.55,.3)]}
}
const wrap=value=>({value})
export function installHall({meshes,light,renderer,mobile}){
  const {rooms,glass,scrim}=buildRooms(),blank=new T.DataTexture(new Uint8Array([120,150,190,255]),1,1);blank.needsUpdate=true
  const shared={artA:wrap(blank),artB:wrap(blank),artC:wrap(blank),ready:wrap(new T.Vector3()),clock:wrap(0),pagePre:wrap(rect('title')),pageMain:wrap(rect('logo')),
    spin:wrap(new T.Vector4()),run:wrap(new T.Vector4()),digits:wrap(new T.Vector2(-1,-1)),digitRect:wrap(rect('digits'))}
  shared.digitRect.value.z/=10
  const moodPre=wrap(new T.Vector3(...moods.blue)),moodPost=wrap(new T.Vector3(...moods.blue)),stars=wrap(0),zero=wrap(0),own=[]
  const names={pre:'1室 通路と案内画面',main:'2室 体験位置と投影面',post:'3室 紗幕の部屋',panel:'4室 化ける展示',shop:'おばけストア'}
  for(const [key,B] of Object.entries(rooms)){
    const s=setups[key],list=Array.from({length:LAMPS},(_,i)=>s.lamps[i]||[[0,0,0,0],[0,0,0,0],[0,-1,0,1]])
    const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,vertexShader:vertex,fragmentShader:opaque,uniforms:{...light.uniforms,...shared,
      lampP:wrap(list.map(l=>new T.Vector4(...l[0]))),lampC:wrap(list.map(l=>new T.Vector4(...l[1]))),lampD:wrap(list.map(l=>new T.Vector4(...l[2]))),
      lattice:wrap(new T.Vector4(-9.2,-15.3,2.8,3.2)),latticeCount:wrap(new T.Vector2(5,5)),latticePower:wrap(s.lattice?2.4:0),
      lowAmbient:wrap(new T.Vector3(...s.low)),highAmbient:wrap(new T.Vector3(...s.high)),mood:key==='pre'?moodPre:moodPost,daylight:wrap(s.day),stars:key==='post'?stars:zero}})
    own.push(B.mesh(names[key],material))
  }
  const pane=glass.mesh('戸口と上部のガラス',new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,vertexShader:vertex,fragmentShader:clearGlass,uniforms:{...light.uniforms,clock:shared.clock}}))
  pane.material.forceSinglePass=true;pane.renderOrder=3
  const actor=wrap([rect('mitchy'),rect('ember'),rect('kingLine'),rect('line0')]),place=wrap([0,1,2,3].map(()=>new T.Vector4(0,0,1,-9))),beamsOn=wrap(new T.Vector2(1,0)),ready=wrap(0)
  const gauze=scrim.mesh('3室 紗幕と光の筋',new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vertex,fragmentShader:veil.replace('ATLAS',atlasRatio),
    uniforms:{...light.uniforms,artC:shared.artC,ready,clock:shared.clock,actor,place,beamsOn,mood:moodPost}}))
  gauze.material.forceSinglePass=true;gauze.renderOrder=4
  own.push(pane,gauze);meshes.push(...own)
  // 版面は館の近景と同時に要求し、館を離れたら自分の要求だけを解放する。
  let live=true;const jobs=[]
  if(typeof document!=='undefined')for(const [key,slot,axis] of [['hall-w03-right','artA','x'],['hall-w03-walls','artB','y'],['hall-w03-media','artC','z']]){
    const job=texture(key);jobs.push([key,job])
    job.then(t=>{if(!live)return;if(!mobile&&t.anisotropy<8)t.anisotropy=8;shared[slot].value=t;shared.ready.value[axis]=1;if(axis==='z')ready.value=1}).catch(e=>{if(live)console.warn('W03の版面を取得できません '+key,e?.name)})
  }
  const nearTo=wheels.map(()=>0),seen={last:null}
  function update(camera,seconds){
    const p=camera.position
    if(Math.abs(p.x+125)>75||Math.abs(p.z+348)>75)return
    const [u,v]=toLocal(p.x,p.z),dt=seen.last===null?0:clamp(seconds-seen.last,0,.1);seen.last=seconds
    shared.clock.value=seconds%3600
    // 奥の室は戸口が見える隣の室からだけ描く。外からは4室・売店・1室だけを描く。
    const inside=u>-14&&u<14&&v>-18.4&&v<14.7&&p.y<17,far=!inside&&v<14
    const inPre=u>6.3&&(v>-12||u>6.9),inMain=v<-.24&&!inPre,inPost=!inPre&&!inMain&&u>-5.31&&v<11.75
    const show=[!far&&(!inside||inPre||inMain||inPost),inside&&(inMain||inPre&&v<-7||inPost||u<-5.3&&v<4),inside&&(inPost||inMain||u<-5.3),!far&&(!inside||!inPre&&(!inMain||v>-2)&&!(u>-1.6&&v>11.75)),!far&&(!inside||u>-3&&v>11.75&&u<6)]
    own.slice(0,5).forEach((m,i)=>{m.visible=show[i]});gauze.visible=show[2];pane.visible=!far
    // 1室: 題名と案内の三場面。場面の順は会期映像、保持秒数は推定。
    const a=seconds%46,page=a<14?'title':a<30?'welcome':'guide',e=page==='title'?0:1,m=moodPre.value
    shared.pagePre.value.copy(rect(page))
    const c=moods.blue.map((x,i)=>mix(x,[.38,.06,1][i],e)),r=1-Math.exp(-dt*1.4);m.set(mix(m.x,c[0],r),mix(m.y,c[1],r),mix(m.z,c[2],r))
    // 2室: 題名と、装着までの残り秒数。94は会期写真の値を開始値にした。
    const b=seconds%134,left=Math.max(0,94-Math.floor(b-40))
    shared.pageMain.value.copy(rect(b<40?'logo':'count'));shared.digits.value.set(b<40?-1:Math.floor(left/10),b<40?-1:left%10)
    // 3室
    const s=seconds%300;let q=stage[0];for(const x of stage)if(x[0]<=s)q=x
    const g=moodPost.value,h=moods[q[1]],f=1-Math.exp(-dt*2.2);g.set(mix(g.x,h[0],f),mix(g.y,h[1],f),mix(g.z,h[2],f))
    stars.value=mix(stars.value,q[6],f);beamsOn.value.y=q[4]>=2?1:0
    const bob=.05*Math.sin(seconds*1.9),flick=.02*Math.sin(seconds*7.3)
    place.value[0].set(.17+.06*Math.sin(seconds*.7),1.0+bob,.95,q[2]);place.value[1].set(.32,1.15+flick,.66,q[3])
    actor.value[2].copy(rect(q[4]===3?'methane':'kingLine'));place.value[2].set(.05,q[4]===3?.45:.35,1.2,q[4]?2:-9)
    if(q[5]>=0)actor.value[3].copy(rect('line'+q[5]));place.value[3].set(.06,.52,1.18,q[5]<0?-9:3)
    // 4室: 握り手の前に立つと回り始め、線の光が順に走る。
    wheels.forEach(([,z],i)=>{
      const on=u>-11.4&&u<-9.75&&Math.abs(v-z)<.75&&p.y<4?1:0;nearTo[i]=mix(nearTo[i],on,1-Math.exp(-dt*(on?2.4:.7)))
      shared.run.value.setComponent(i,nearTo[i]);shared.spin.value.setComponent(i,(shared.spin.value.getComponent(i)+dt*nearTo[i]*3.1)%tau)
    })
  }
  return {floor:hallFloor,update,meshes:own,dispose(){
    if(!live)return
    live=false
    for(const s of ['artA','artB','artC'])shared[s].value=blank
    for(const [key,job] of jobs)releaseTexture(key,job)
    blank.dispose()
  }}
}
