// E05 三菱未来館の館内。半地下の待合、展示階、二室の上映室、企業展示、先端の三角の床、退場路。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {F1,F2,PIT,world,local,bowl,entry,lift,lamps,hex,slant,floor} from './hall-e05-plan.js'
import {body,nets,screens} from './hall-e05-form.js'
import {sheet,pack,surfaces,emblem} from './hall-e05-print.js'
const N=v=>Number(v).toFixed(5)
const [ox,oz]=world(0,0),[ax,az]=world(1,0),E=[ax-ox,az-oz]
// 実測の外殻から、床・壁・開口だけを張り替える。対象は建物番号97の、館の輪郭の内側にある面だけ。
export function clearShell(meshes){
 const holes=[[-5.6,-2.9,F1-.25,F1+2.85],[3,5.76,F1-.25,F1+2.85]],added=[];let removed=0
 for(const m of [...meshes]){
  if(m.name==='E05 表架構'){const stub=stopBeams(m);if(stub)added.push(stub);continue}
  const g=m.geometry,venue=g?.attributes.venue
  if(m.userData.group!==46||!venue||!g.index)continue
  const p=g.attributes.position,I=g.index.array,names=Object.keys(g.attributes),out=names.map(()=>[]);let count=0
  for(let t=0;t<I.length;t+=3){
   const ids=[I[t],I[t+1],I[t+2]]
   if(ids[0]===ids[1]||ids.some(i=>venue.getX(i)!==97))continue
   const q=ids.map(i=>{const [u,v]=local(p.getX(i),p.getZ(i));return [u,p.getY(i),v]})
   const max=k=>Math.max(...q.map(a=>a[k])),min=k=>Math.min(...q.map(a=>a[k]))
   if(min(0)<-1||max(0)>69||Math.abs(max(2))>19)continue
   const a=q[1].map((v,k)=>v-q[0][k]),b=q[2].map((v,k)=>v-q[0][k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1,flat=Math.abs(n[1]/l)
   const inner=max(0)<54.2
   const drop=inner&&(max(1)<=2.05||flat>.9&&max(1)<=5.1||flat<.2&&max(1)<=5.9&&(min(2)>6.4&&max(2)<6.8||min(2)>-6.8&&max(2)<-6.4)||flat<.2&&min(1)>6.1&&max(1)<=9.6&&min(2)>6.4&&max(2)<6.8)
   const end=min(0)>13.4&&max(0)<13.7&&flat<.2&&min(1)<F1+2.85
   if(!drop&&!end)continue
   if(!drop){
    // 先端側の妻壁だけは元の材質のまま、二つの開口の外側を残す。
    const vertex=i=>({y:p.getY(i),v:local(p.getX(i),p.getZ(i))[1],data:names.map(k=>{const s=g.attributes[k];return Array.from({length:s.itemSize},(_,j)=>s.array[(s.isInterleavedBufferAttribute?s.data.stride*i+s.offset:i*s.itemSize)+j])})})
    let pieces=[ids.map(vertex)]
    for(const h of holes)pieces=pieces.flatMap(s=>outside(s,h,names))
    for(const s of pieces)for(let i=2;i<s.length;i++)for(const w of [s[0],s[i-1],s[i]]){w.data.forEach((d,k)=>out[k].push(...d));count++}
   }
   I[t+1]=I[t+2]=I[t];removed++
  }
  g.index.needsUpdate=true
  if(!count)continue
  const cut=new T.BufferGeometry()
  names.forEach((k,i)=>{const s=g.attributes[k];cut.setAttribute(k,new T.BufferAttribute(new s.array.constructor(out[i]),s.itemSize,s.normalized))})
  cut.setIndex([...Array(count).keys()]);cut.computeBoundingSphere()
  const wall=new T.Mesh(cut,m.material);wall.name='E05 先端側の妻壁';wall.userData.group=46;wall.renderOrder=m.renderOrder;wall.onBeforeRender=m.onBeforeRender
  added.push(wall)
 }
 meshes.push(...added)
 // 退場口に掛かる菱形金網を、開口の手前で止める。
 const net=meshes.find(m=>m.name==='E05 折板');let gate=0
 if(net){
  const p=net.geometry.attributes.position,q=net.geometry.attributes.uv,X=514.410461,Z=-17.280861,cs=.687526,sn=.72616,u=11.22,d=-.082
  for(let i=0;i<p.count;i++){
   if(q.getX(i)<1.5||q.getY(i)<15)continue
   const [,v]=local(p.getX(i),p.getZ(i));if(v<1)continue
   p.setXYZ(i,X+cs*u-sn*d,p.getY(i)<3?1.9656-.003079*u:5.063878-.086243*u,Z+sn*u+cs*d);q.setY(i,u);gate++
  }
  if(gate){p.needsUpdate=q.needsUpdate=true}
 }
 return {removed,added,gate}
}
// 三角の屋根を支える三本の梁は、外殻の箱の中まで伸びている。妻壁の裏で止め、上映室へ出さない。
function stopBeams(m){
 const g=m.geometry,p=g.attributes.position,I=g.index.array,names=Object.keys(g.attributes),out=names.map(()=>[]);let count=0
 for(let t=0;t<I.length;t+=3){
  const ids=[I[t],I[t+1],I[t+2]];if(ids[0]===ids[1])continue
  const q=ids.map(i=>{const [u,v]=local(p.getX(i),p.getZ(i));return {u,v,y:p.getY(i),data:names.map(k=>{const s=g.attributes[k];return Array.from({length:s.itemSize},(_,j)=>s.array[i*s.itemSize+j])})}})
  if(!q.some(a=>a.u>13.9&&a.u<23)||q.some(a=>a.u>23||Math.abs(a.v)>6||a.y<9.6||a.y>10.5))continue
  const s=side(q,'u',13.62,-1,names);I[t+1]=I[t+2]=I[t]
  for(let i=2;i<s.length;i++)for(const w of [s[0],s[i-1],s[i]]){w.data.forEach((d,k)=>out[k].push(...d));count++}
 }
 if(!count)return
 g.index.needsUpdate=true
 const cut=new T.BufferGeometry();names.forEach((k,i)=>cut.setAttribute(k,new T.BufferAttribute(new g.attributes[k].array.constructor(out[i]),g.attributes[k].itemSize,g.attributes[k].normalized)))
 cut.setIndex([...Array(count).keys()]);cut.computeBoundingSphere()
 const stub=new T.Mesh(cut,m.material);stub.name='E05 妻壁で止めた梁';stub.userData.group=46;stub.renderOrder=m.renderOrder;stub.onBeforeRender=m.onBeforeRender
 return stub
}
function mix(a,b,t,names){return {y:a.y+(b.y-a.y)*t,v:a.v+(b.v-a.v)*t,data:a.data.map((d,k)=>names[k]==='venue'?d:d.map((x,j)=>x+(b.data[k][j]-x)*t))}}
function side(poly,key,limit,sign,names){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],p=(a[key]-limit)*sign,q=(b[key]-limit)*sign;if(p>=0)out.push(a);if((p>=0)!==(q>=0))out.push(mix(a,b,p/(p-q),names))}
 return out.length>2?out:[]
}
function outside(poly,[a,b,c,d],names){
 const out=[];let rest=poly
 for(const [key,limit,sign] of [['v',a,-1],['v',b,1],['y',c,-1],['y',d,1]]){const s=side(rest,key,limit,sign,names);if(s.length)out.push(s);rest=side(rest,key,limit,-sign,names);if(!rest.length)break}
 return out
}
// 半地下の輪郭。入口階段の区間だけ、階段の上端まで真っすぐ伸ばす。
export function outline(steps=96){
 const list=[],x0=entry.x0-.2,x1=entry.x1+.2,top=entry.top-.08;let was=null
 for(let i=0;i<=steps;i++){
  const t=i/steps*2*Math.PI,[x,z]=world(bowl.u+bowl.a*Math.cos(t),bowl.b*Math.sin(t)),on=z<-15&&x>x0&&x<x1
  if(was!==null&&on!==was){
   const edge=Math.abs(x-x0)<Math.abs(x-x1)?x0:x1,p=list.at(-1),k=on?(edge-p[0])/(x-p[0]):0
   const q=on?[edge,p[1]+(z-p[1])*k]:null
   if(on)list.push(q,[edge,Math.min(top,q[1])]);else list.push([edge,Math.min(top,z)],[edge,z])
  }
  if(i<steps)list.push(on?[x,Math.min(z,top)]:[x,z]);was=on
 }
 return list.filter((p,i)=>Math.hypot(p[0]-list[(i+1)%list.length][0],p[1]-list[(i+1)%list.length][1])>.004)
}
const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2}
function clip(poly,tri){
 let out=poly;const s=Math.sign(area(tri))
 for(let k=0;k<3&&out.length;k++){
  const a=tri[k],b=tri[(k+1)%3],d=p=>s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),next=[]
  for(let i=0;i<out.length;i++){const p=out[i],q=out[(i+1)%out.length],m=d(p),n=d(q);if(m>=0)next.push(p);if((m>=0)!==(n>=0))next.push([p[0]+(q[0]-p[0])*m/(m-n),p[1]+(q[1]-p[1])*m/(m-n)])}
  out=next
 }
 return out.length>2?Math.abs(area(out)):0
}
// 地面の三角形のうち輪郭に掛かるものだけを、外周の頂点を保って張り直す。面積が合わなければ何もしない。
export function openGeometry(geometry,rim){
 const p=geometry.attributes.position,I=geometry.index.array,hit=[],keep=[]
 for(let t=0;t<I.length;t+=3){
  const tri=[0,1,2].map(k=>[p.getX(I[t+k]),p.getY(I[t+k])])
  if(Math.abs(area(tri))>1e-9&&clip(rim,tri)>1e-5)hit.push(t);else keep.push(I[t],I[t+1],I[t+2])
 }
 if(!hit.length)return null
 const edges=new Map()
 for(const t of hit)for(let k=0;k<3;k++){const a=I[t+k],b=I[t+(k+1)%3];if(edges.get(b)?.has(a)){edges.get(b).delete(a)}else{if(!edges.has(a))edges.set(a,new Set());edges.get(a).add(b)}}
 const loops=[]
 for(const [start,set] of edges)while(set.size){
  const loop=[start];let at=[...set][0];set.delete(at)
  while(at!==start){loop.push(at);const next=edges.get(at);if(!next?.size)return null;const to=[...next][0];next.delete(to);at=to}
  loops.push(loop)
 }
 const at=i=>[p.getX(i),p.getY(i)],size=l=>Math.abs(area(l.map(at)));loops.sort((a,b)=>size(b)-size(a))
 const base=p.count,flat=[...loops.flat(),...rim.map((_,i)=>base+i)],V=q=>new T.Vector2(...q)
 const faces=T.ShapeUtils.triangulateShape(loops[0].map(i=>V(at(i))),[...loops.slice(1).map(l=>l.map(i=>V(at(i)))),rim.map(V)])
 const xy=i=>i<base?at(i):rim[i-base],index=[...keep];let sum=0
 for(const f of faces){let q=f.map(i=>flat[i]);const s=area(q.map(xy));if(Math.abs(s)<1e-9)continue;if(s<0)q=[q[0],q[2],q[1]];sum+=Math.abs(s);index.push(...q)}
 const want=size(loops[0])-loops.slice(1).reduce((s,l)=>s+size(l),0)-Math.abs(area(rim))
 if(Math.abs(sum-want)>Math.max(.05,want*1e-5))return null
 const next=new T.BufferGeometry()
 for(const [name,s] of Object.entries(geometry.attributes)){
  const a=new s.array.constructor((base+rim.length)*s.itemSize);a.set(s.array)
  rim.forEach(([x,y],i)=>{const v=name==='normal'?[0,0,1]:[x,y,0];for(let k=0;k<s.itemSize;k++)a[(base+i)*s.itemSize+k]=v[k]??0})
  next.setAttribute(name,new T.BufferAttribute(a,s.itemSize,s.normalized))
 }
 next.setIndex(index);next.computeBoundingSphere();next.computeBoundingBox()
 return next
}
function openSite(scene){
 const undo=[],swap=(mesh,geometry)=>{const old=mesh.geometry;mesh.geometry=geometry;undo.push(()=>{if(mesh.geometry===geometry)mesh.geometry=old;geometry.dispose()})}
 const land=scene.getObjectByName('夢洲の地面'),sea=scene.children.find(m=>m.isMesh&&m.material?.uniforms?.impactMap&&m.position.y<-1&&m.geometry.index)
 const cut=land&&openGeometry(land.geometry,outline().map(([x,z])=>[x,-z]))
 if(!cut)return ()=>{}
 swap(land,cut)
 if(sea){
  // 島の下に続く海面のうち、館の直下に掛かる粗い升だけを外す。
  const g=sea.geometry,p=g.attributes.position,I=g.index.array,index=[]
  for(let t=0;t<I.length;t+=3){const x=[0,1,2].map(k=>p.getX(I[t+k])),z=[0,1,2].map(k=>p.getZ(I[t+k]));if(Math.max(...x)>512&&Math.min(...x)<580&&Math.max(...z)>-28&&Math.min(...z)<14)continue;index.push(I[t],I[t+1],I[t+2])}
  const next=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))next.setAttribute(name,a.clone());next.setIndex(index);if(g.boundingSphere)next.boundingSphere=g.boundingSphere.clone();swap(sea,next)
 }
 return ()=>undo.splice(0).forEach(f=>f())
}
const rate=1.285,pitchY=(F2-F1)/22,pitchV=2*lift.v/22
const common=`
uniform float captureFloor;
uniform vec2 lampAt[14];
const float LOW=${N(F1)},UP=${N(F2)},PIT=${N(PIT)};
vec2 plan(vec2 p){vec2 d=p-vec2(${N(ox)},${N(oz)});return vec2(dot(d,vec2(${N(E[0])},${N(E[1])})),dot(d,vec2(${N(-E[1])},${N(E[0])})));}
vec3 turned(vec3 r){return vec3(dot(r.xz,vec2(${N(E[0])},${N(E[1])})),r.y,dot(r.xz,vec2(${N(-E[1])},${N(E[0])})));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float value(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return value(p)*.55+value(p*2.17+7.)*.29+value(p*4.61+3.)*.16;}
// 細い目地は画素の幅まで広げ、細かすぎる距離では平均の濃さへ寄せる。
float joint(float x,float pitch,float w){float d=abs(fract(x/pitch+.5)-.5)*pitch,f=fwidth(x);return (1.-smoothstep(w,w+max(f,.0015),d))*min(1.,2.6*w/max(f,.0001)+.12);}
float daylight(){return 1.-.965*max(after,night)-.30*dusk*(1.-max(after,night));}
// 菱形の床の外へどれだけ出ているか。床の下ほど暗い。
float rimLight(vec2 q){float d=.8905*abs(q.y)-.4553*min(q.x,67.1-q.x);return smoothstep(-6.2,1.2,d);}
float tubes(vec2 q){float s=0.;for(int i=0;i<14;i++){vec2 d=q-lampAt[i];s+=1./(1.+1.1*dot(d,d));}return s;}
`
const frag=`
vec3 downlights(vec2 q){
 vec2 g=q*vec2(1.,1.)/vec2(1.62,1.7)+vec2(.31,.5),c=(fract(g)-.5)*vec2(1.62,1.7);
 float r=length(c),e=clamp(fwidth(q.x),.012,.05); // 三角形の境目で微分が跳ねても縞を広げない
 vec3 col=vec3(.80,.805,.80)*(.80+.11*exp(-r*2.2));
 col=mix(col,vec3(1.75,1.76,1.72),1.-smoothstep(.066,.066+e,r));
 col=mix(col,vec3(.52),(1.-smoothstep(.004,.004+e,abs(r-.083)))*.5);
 for(int i=0;i<5;i++){vec2 o=i==0?vec2(21.6,-3.2):i==1?vec2(24.6,2.6):i==2?vec2(27.4,-1.2):i==3?vec2(21.8,3.9):vec2(25.4,-4.1);vec2 h=i<3?vec2(.72,.13):vec2(.34);
  vec2 d=abs(q-o)-h;float k=1.-smoothstep(0.,e,max(d.x,d.y));float slat=.5+.5*cos((i<3?q.y-o.y:max(abs(q.x-o.x),abs(q.y-o.y)))*(i<3?100.:74.));col=mix(col,mix(vec3(.10),vec3(.66),slat),k*.86);}
 return col;
}
// 鏡張りの面。部屋の床・天井・向かいの壁へ一度だけ視線を追う。
vec3 mirrored(vec3 p,vec3 r){
 float best=1e3;vec3 c=vec3(.03);
 if(r.y>0.001){float t=(LOW+3.-p.y)/r.y;best=t;c=downlights(p.xz+r.xz*t);}
 else if(r.y<-.001){float t=(LOW-p.y)/r.y;best=t;vec2 q=p.xz+r.xz*t;c=vec3(.40,.405,.40)*(.86+.1*value(q*3.));}
 vec4 w[6];w[0]=vec4(-.4798,-.8774,-5.2372,0.);w[1]=vec4(.4807,-.8769,17.0476,0.);w[2]=vec4(.4807,.8769,17.0476,1.);w[3]=vec4(-.4798,.8774,-5.2372,0.);w[4]=vec4(1.,0.,29.74,2.);w[5]=vec4(-1.,0.,-16.4,0.);
 for(int i=0;i<6;i++){float d=dot(r.xz,w[i].xy);if(d<.0001)continue;float t=(w[i].z-dot(p.xz,w[i].xy))/d;if(t<.03||t>best)continue;best=t;vec3 h=p+r*t;
  float y=h.y-LOW;c=vec3(.024,.026,.028);c+=vec3(.9)*(1.-smoothstep(.02,.07,abs(y-2.93)));
  if(w[i].w>1.5&&abs(h.z)<2.6&&abs(y-1.8)<.94)c=mix(vec3(.02,.05,.42),vec3(.12,.44,.93),exp(-h.z*h.z*.9));
  if(w[i].w>.5&&w[i].w<1.5)c=vec3(.33,.345,.36)*(.7+.3*cos(h.x*147.));}
 return c;
}
float strips(float u,float first,float pitch){float d=mod(u-first+pitch*.5,pitch)-pitch*.5;return exp(-abs(d)*3.6);}
void main(){
 if(P.y<captureFloor)discard;
 vec3 view=cameraPosition-P,n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
 view=normalize(view);
 vec2 q=plan(P.xz);vec3 m=turned(n),L=vec3(q.x,P.y,q.y);
 int k=int(U.x+.5),room=int(U.y+.5);
 vec3 c=col;float gloss=0.,dayk=daylight(),dark=1.-dayk;
 vec2 wall=vec2(abs(m.x)>.7?L.z:L.x,L.y),ground=abs(m.y)>.6?L.xz:wall;
 if(k==8){gl_FragColor=vec4(haze(c*(room==0||room==6?mix(.74,1.,dark):1.),P),1.);return;}
 if(k==15){vec3 r=turned(reflect(-view,n));vec3 g=mirrored(L,r)*(.40+.42*pow(1.-abs(dot(n,view)),3.));g=mix(g,vec3(.012),joint(wall.x,1.19,.002)*.8);gl_FragColor=vec4(g+.006,1.);return;}
 if(k==16){gl_FragColor=vec4(downlights(L.xz),1.);return;}
 if(k==1){
  // 押出成形の外装板。縦0.6m、横は一枚ずつ段がずれる。掻き跡と白い斑。
  float col1=floor(wall.x/.61),shift=mod(col1*1.37,3.)*.31;
  float j=max(joint(wall.x,.61,.0045),joint(wall.y+shift,1.82,.0035)*step(wall.y,LOW+1.));
  float fine=value(wall*vec2(95.,52.)),spot=smoothstep(.735,.80,fbm(wall*vec2(9.,17.)+hash(vec2(col1,3.))*9.));
  float near=1.-smoothstep(.004,.021,fwidth(wall.x));c*=.93+.09*hash(vec2(col1,1.))+.17*(fine-.5)*near;c=mix(c,vec3(.75,.69,.57),spot*.47*near);c*=1.-.56*j;
 }else if(k==2){c*=.86+.22*fbm(q*1.1)+.05*(value(q*31.)-.5);c*=1.-.32*max(joint(q.x+.3,4.7,.003),joint(q.y+.4,4.4,.003));gloss=.62;}
 else if(k==3){gloss=.5;c*=.82+.2*value(vec2(L.x*7.+L.z*5.,L.y*.8));}
 else if(k==4){float g=fbm(q*2.1);c*=.80+.32*g+.24*(value(q*38.)-.5)*(1.-smoothstep(.01,.06,fwidth(q.x)));c=mix(c,vec3(.36,.27,.155),smoothstep(.55,.72,fbm(q*.46+4.))*.38);}
 else if(k==5){vec2 g=q*24.;float s=hash(floor(g+.35*vec2(value(g*.7),value(g*.7+9.))));float a=1.-smoothstep(.15,.7,fwidth(g.x));c*=mix(1.,.35+1.5*s*s+.2*(value(g*3.)-.5),a);}
 else if(k==6){c*=.86+.16*fbm(L.xy*6.+L.z*5.);c=mix(c,c*vec3(.83,.72,.55),.35*value(q*3.));}
 else if(k==7){float along=abs(m.y)>.7?L.x*3.+L.z:L.y;vec2 g=abs(m.y)>.7?vec2(L.x+L.z,L.x-L.z):vec2(wall.x,L.y);float layer=floor(g.y/.034);c*=.82+.22*hash(vec2(layer,2.))+.16*(value(vec2(g.x*4.,g.y*96.))-.5);c*=1.-.3*joint(g.y,.034,.0012);gloss=.08;}
 else if(k==9){float g=value(q*82.)*.5+value(q*39.+5.)*.5;c*=.76+.50*g;c*=1.-.35*max(joint(q.x,1.82,.004),joint(q.y,.91,.004));}
 else if(k==10){c*=1.-.6*joint(wall.x,.6,.005);c*=.9+.12*hash(vec2(floor(wall.x/.6),4.));gloss=.10;}
 else if(k==11)gloss=.16;
 else if(k==12){gloss=.36;c*=.9+.12*value(L.xz*vec2(3.,21.));}
 else if(k==13){vec2 g=ground*vec2(29.,29.);g=vec2(g.x+g.y,g.x-g.y);vec2 cell=fract(g)-.5;float odd=mod(floor(g.x)+floor(g.y),2.);cell=odd>.5?cell.yx:cell;float bump=(1.-smoothstep(.06,.17,abs(cell.x)))*(1.-smoothstep(.3,.42,abs(cell.y)));c*=1.+.34*bump*(1.-smoothstep(.2,.8,fwidth(g.x)));gloss=.3;}
 else if(k==17){c*=.95+.08*fbm(q*2.);c*=1.-.2*max(joint(q.x,.6,.0018),joint(q.y,.6,.0018));gloss=.3;}
 else if(k==18||k==19){c*=.6+.55*step(.5,fract(q.x*92.))*(1.-smoothstep(.2,.8,fwidth(q.x*92.)))+.2;gloss=.2;}
 else if(k==20){c*=.88+.15*fbm(ground*1.7)+.09*(value(ground*61.)-.5)*(1.-smoothstep(.01,.05,fwidth(ground.x)));}
 else if(k==21){c*=.93+.09*value(L.xz*41.);}
 else if(k==22){c*=.72+.42*value(vec2(q.x*4.,q.y*2.));}
 vec3 E=vec3(0.);
 if(room==0){
  // 先端の床。外殻の下端より外だけに直射。灯は夕方以降の実写の色。
  float cover=step(0.,67.1-q.x)*(1.-rimLight(q)),sunny=max(0.,dot(n,sun))*(m.y>.4||q.x<14.?lightAt(P,n):1.);
  E=dayk*(vec3(.50,.52,.55)*(.72+.28*n.y)*(1.-.30*cover)+vec3(.82,.77,.68)*sunny*(1.-.42*cover));
  E+=dark*(vec3(.42,.27,.105)*cover*step(LOW-.8,L.y)+vec3(.055,.066,.085));
 }else if(room==1){
  float r=rimLight(q),t=tubes(q);
  float inside=1.-smoothstep(0.,1.,max(0.,.8905*abs(q.y)-.4553*min(q.x,67.1-q.x))*.9);
  E=dayk*(mix(vec3(.23,.24,.245),vec3(.62,.63,.63),r)*(.7+.3*m.y*step(0.,m.y)+.1)+vec3(.78,.73,.63)*max(0.,dot(n,sun))*(1.-inside)*lightAt(P,n));
  E+=vec3(.46,.475,.47)*t*(m.y>.5?1.:.55)*mix(.86,.92,dark)*(1.-.45*smoothstep(PIT+2.2,LOW,L.y))+dark*.012;
 }else if(room==2){float h=smoothstep(PIT,LOW+1.,L.y);E=mix(vec3(.30,.31,.315)*(.55+.45*dayk),vec3(.74,.73,.69),h*h);E+=vec3(.14)*max(0.,-m.x)*(1.-h)*dayk;}
 else if(room==3){float y=clamp((L.y-LOW)/3.,0.,1.);E=vec3(.70,.71,.71)*(.72+.38*y*y);E+=vec3(.03,.08,.24)*exp(-.3*max(0.,29.7-q.x))*step(0.,m.x+.3);}
 else if(room==4){float s=0.;for(int i=0;i<3;i++){vec2 d=q-vec2(27.05+float(i)*1.7,6.36);s+=1./(1.+2.3*dot(d,d));}
  E=L.y>UP-.2?vec3(.10,.105,.12)+dayk*vec3(.42)*(exp(-abs(q.y+6.6)*1.1)+exp(-abs(q.y-6.6)*1.1)):vec3(.19,.18,.165)+vec3(.95,.84,.67)*s*.62;}
 else if(room==5){float a=exp(-.55*length(vec2(q.y+6.6,(L.y-UP-1.2)*.8))),b=exp(-.55*length(vec2(q.y-6.6,(L.y-UP-1.2)*.8))),g=exp(-.6*length(vec2(q.y+6.6,(L.y-LOW-1.2)*.8)));
  E=vec3(.36,.50,.64)+dayk*vec3(.82,.86,.88)*(a+b+g);if(k==22)E+=vec3(.75,.80,.42)*.55;
  if(k==18||k==19)E+=vec3(.05,.78,.32)*smoothstep(.82,.99,abs(m.y))*(1.-smoothstep(.01,.045,fract(abs(q.y+3.7)/${N(pitchV)}+(k==18?-1.:1.)*fract(time*${N(rate)}))*${N(pitchV)}))*2.;}
 else if(room==6){
  float edge=smoothstep(6.4,9.8,abs(q.y)),b=L.y>UP-.3?0.:1.;
  E=dayk*mix(vec3(.74,.745,.73),vec3(1.16,1.17,1.15),edge*.78)*(.82+.18*m.y);
  if(m.z<-.5&&q.y>-7.)E+=vec3(1.1,.76,.38)*(b>.5?strips(q.x,22.45,1.8)*smoothstep(LOW+1.6,LOW+2.3,L.y):strips(q.x,16.2,2.4)*(1.-smoothstep(1.,1.9,abs(L.y-UP-1.35))))*mix(.24,.58,dark);
  E+=dark*vec3(.18,.135,.075)*(.65+.35*edge);
 }else{float d=q.x<34.?L.z+4.9:4.9-L.z;E=vec3(.14,.15,.165)+vec3(.13,.135,.155)*exp(-.21*max(0.,d));if(k==21)E+=.40+.12*m.y;}
 vec3 o=c*E;
 if(gloss>0.){
  vec3 r=reflect(-view,n);float fres=.04+.96*pow(1.-clamp(dot(n,view),0.,1.),5.);
  float amount=gloss*(k==2||k==17?fres*1.6+.015:.14);vec3 sheen=E*.62;
  if(k==3||k==12){float f=.5+.5*dot(r,normalize(vec3(.31,.72,-.62)));sheen=E*(1.9*pow(f,7.)+.25);amount=gloss*.62;}
  if(k==2&&room==1&&r.y>0.){
   // 投光器は床に縦長く伸びて映る。
   vec3 R=turned(r);float glow=0.;for(int i=0;i<14;i++){vec2 d=lampAt[i]-L.xz;float t=max(.01,dot(d,R.xz)/max(.0001,dot(R.xz,R.xz)));vec2 miss=L.xz+R.xz*t-lampAt[i];float y=L.y+R.y*t-PIT-.88;glow+=exp(-dot(miss,miss)*(26./(1.+.12*t)))*(1.-smoothstep(.5,.9,abs(y)));}
   sheen+=vec3(1.3)*glow;amount=max(amount,.10+.42*fres);
  }
  if(k==17){vec3 R=turned(r);if(R.y>.01)sheen=downlights(L.xz+R.xz*(LOW+3.-L.y)/R.y)*.9;amount=.05+.5*fres;}
  o+=sheen*amount*(k==3||k==12?c+.15:vec3(1.));
 }
 gl_FragColor=vec4(haze(o,P),1.);
}`
const printed=`
uniform sampler2D tex;
void main(){
 if(P.y<captureFloor)discard;
 vec4 t=texture2D(tex,U);if(col.g>.5&&t.a<.42)discard;
 float dayk=daylight(),dark=1.-dayk;vec3 n=normalize(toolNormal);if(dot(n,cameraPosition-P)<0.)n=-n;
 vec2 q=plan(P.xz);bool sideOut=col.b>.5;
 float out1=sideOut?mix(.23,.70,rimLight(q)):P.y>PIT+3.&&q.y<-6.&&q.x>23.?.86:.80;
 vec3 E=vec3(.95,.97,1.)*out1*dayk+dark*(sideOut?vec3(.13,.14,.15):vec3(.55,.46,.33));
 vec3 c=t.rgb*mix(E,vec3(1.),step(.001,col.r))*max(col.r,step(col.r,.001));
 gl_FragColor=vec4(haze(c,P),1.);
}`
const wide=`
uniform sampler2D tex;
void main(){
 if(P.y<captureFloor)discard;
 // 上映の合間の表示。五つに折れた灰色の面と、縦軸で回る章。映像本編は再配布しない。
 float s=U.x,t=mod(U.y,20.);float band=t/1.83,i=floor(band),f=fract(band);
 float tone=.020+.050*smoothstep(.05,1.,1.-f)*(.7+.3*hash(vec2(i,2.)));
 float centre=exp(-pow((s-5.57)/4.6,2.));
 vec3 c=tone*mix(vec3(.55,.72,1.12),vec3(1.12,1.09,.93),centre)*(1.+.25*sin(i*2.1));
 c*=1.-.06*max(joint(s,.5,.001),joint(t,.5,.001));
 float a=time*.62,w=cos(a),scale=max(abs(w),.022);vec2 q=vec2((s-5.57)/(1.05*scale)+.5,(t-4.32)/1.86+.5);
 if(min(q.x,q.y)>0.&&max(q.x,q.y)<1.){vec4 e=texture2D(tex,vec2(w<0.?1.-q.x:q.x,q.y));vec3 ink=e.rgb*1.35;if(w<0.)ink=mix(vec3(.66,.12,.86),ink,.42);c=mix(c,ink,e.a);}
 vec2 ship=vec2(s-5.57-2.3*sin(time*.23),t-6.6-.5*cos(time*.31));float wing=max(abs(ship.x)*1.7+ship.y,-ship.y-.05*step(abs(ship.x),.05)*3.);c=mix(c,vec3(.72,.76,.86),(1.-smoothstep(.13,.16,wing))*step(-.12,ship.y));
 gl_FragColor=vec4(c,1.);
}`
const webbing=`
void main(){
 if(P.y<captureFloor)discard;
 vec2 g=vec2(U.x+U.y,U.x-U.y)*17.;vec2 px=max(vec2(.011),fwidth(g)),d=abs(fract(g+.5)-.5);
 vec2 w=mix(1.-smoothstep(vec2(.03),.055+min(.33*px,vec2(.4)),d),vec2(.09),smoothstep(.33,1.3,px));
 float dark=1.-daylight();gl_FragColor=vec4(haze(mix(vec3(.31,.32,.33),vec3(.11,.09,.06),dark),P),.86*max(w.x,w.y));
}`
export function installHall({meshes,light,renderer,mobile}){
 const shell=clearShell(meshes),[outer,inner]=body(mobile)
 const [ux,uz]=world(0,-pitchV),[dx,dz]=world(0,pitchV)
 const uniforms={...light.uniforms,lampAt:{value:lamps.map(v=>new T.Vector2(...v))},
  rise:{value:new T.Vector3(ux-ox,pitchY,uz-oz)},fall:{value:new T.Vector3(dx-ox,pitchY,dz-oz)}}
 const anchor='world=modelMatrix*world;';if(!vert.includes(anchor))throw Error('E05 頂点処理の前提が変わりました')
 const moving='uniform vec3 rise,fall;uniform float time;\n'+vert.replace(anchor,anchor+`
  // 踏段は一枚分だけ動いて元へ戻る。上端は櫛板の高さで平らになる。
  if(abs(uv.x-18.)<.1)world.xyz+=rise*fract(time*${N(rate)});
  if(abs(uv.x-19.)<.1)world.xyz+=fall*(1.-fract(time*${N(rate)}));
  if(abs(uv.x-18.5)<.6)world.y=min(world.y,${N(F2-.012)});`)
 const solid=()=>new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms,vertexShader:moving,fragmentShader:varying+air+shade+common+frag})
 const make=(name,b,mat,colors)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.P,3));if(b.N)g.setAttribute('normal',new T.Float32BufferAttribute(b.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.U,2))
  if(b.C)g.setAttribute('color',new T.Float32BufferAttribute(b.C,3));g.setIndex(b.I);if(!b.N)g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name=name;m.userData.group=46;meshes.push(m);return m
 }
 const ground=make('E05 半地下と退場路',outer,solid()),rooms=make('E05 館内の各室',inner,solid())
 const web=make('E05 手すりの菱形金網',nets(),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms,vertexShader:vert,fragmentShader:varying+air+common+webbing}))
 web.material.forceSinglePass=true
 const list=sheet(mobile),width=mobile?2048:4096,height=pack(list,width)
 const blank=()=>{const t=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);t.needsUpdate=true;return t}
 const own=[blank(),blank()],atlas={value:own[0]},sign={value:own[1]}
 const prints=make('E05 展示と案内の印字',surfaces(list,width,height),new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{...uniforms,tex:atlas},vertexShader:vert,fragmentShader:varying+air+common+printed}))
 const wall=make('E05 上映室の曲面映像',screens(),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,tex:sign},vertexShader:vert,fragmentShader:varying+air+common+wide}))
 prints.visible=wall.visible=false
 let restore=null,canvas=null,context=null,next=0,done=false,closed=false
 function finish(target,source){const t=new T.CanvasTexture(source);t.colorSpace=T.SRGBColorSpace;t.anisotropy=mobile?2:4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;own.push(t);target.value=t}
 function paint(all){
  if(done||closed)return
  if(!canvas){canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;context=pen(canvas.getContext('2d'),letters)}
  const end=all?list.length:Math.min(list.length,next+3)
  for(;next<end;next++){const p=list[next];context.save();context.translate(p.x,p.y);context.beginPath();context.rect(0,0,p.W,p.H);context.clip();p.draw(context,p.W,p.H);context.restore()}
  if(next<list.length)return
  finish(atlas,canvas)
  const e=document.createElement('canvas');e.width=e.height=mobile?384:768;emblem(pen(e.getContext('2d'),letters),e.width,e.height);finish(sign,e)
  done=true
 }
 return {
  floor,
  update(camera){
   if(closed)return
   const scene=ground.parent;if(scene&&!restore)restore=openSite(scene)
   const [u,v]=local(camera.position.x,camera.position.z),d=Math.hypot(Math.max(0,Math.abs(u-33.55)-33.55),Math.max(0,Math.abs(v)-17.2)),within=d<.5&&camera.position.y<13
   if(d<46)paint(within)
   rooms.visible=d<110
   prints.visible=done&&d<70
   web.visible=d<60
   // 上映室は二階にいる間と、出入口越しに見える距離だけ描く。
   wall.visible=done&&within&&camera.position.y>F2-.4
  },
  dispose(){
   if(closed)return;closed=true
   restore?.();for(const t of own)t.dispose()
   if(canvas)canvas.width=canvas.height=0
   canvas=context=null
  },
  shell
 }
}
