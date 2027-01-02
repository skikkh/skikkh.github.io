// 静けさの森の北の道の縁。角ばった花崗岩の石垣3つ、石の長椅子6台、敷石の縁の小石と土と草。
// 実写は協会358〜360番と374番。位置は ext-d-plant-lines.js。屋外アートは別のファイル（ext-d-hidden-plants.js）で、どちらか片方だけでも動く。
import * as T from './lib/three.module.min.js'
import {tuft} from './ext-d-thai-yard.js'
import {store,mul,gravelMaterial} from './ext-d-small-blocks.js'
import {field} from './ext-d-grass-field.js'
import {walls,benches,south,north,west} from './ext-d-plant-lines.js'
const seeded=n=>()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
// 曲がった岸の線。面の向きを、隣の線分との間でなめらかにつなぐ。内側（陸）は進む向きの右
function curve(w){
 const P=w.whole,L=[0];for(let i=1;i<w.line.length;i++)L.push(L[i-1]+Math.hypot(w.line[i][0]-w.line[i-1][0],w.line[i][1]-w.line[i-1][1]))
 const N=w.line.map((_,i)=>{const j=i+w.from,a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]})
 const at=s=>{let i=0;while(i<L.length-2&&L[i+1]<s)i++;const t=Math.min(1,Math.max(0,(s-L[i])/(L[i+1]-L[i]))),m=(p,q)=>p+(q-p)*t,a=w.line[i],b=w.line[i+1];let n=[m(N[i][0],N[i+1][0]),m(N[i][1],N[i+1][1])];const l=Math.hypot(...n);n=[n[0]/l,n[1]/l];return {p:[m(a[0],b[0]),m(a[1],b[1])],n,h:m(w.h[i],w.h[i+1]),a:Math.atan2(-n[0],n[1])}}
 return {at,length:L.at(-1)}
}
export function along(w){
 if(w.whole)return curve(w)
 const L=[0];for(let i=1;i<w.line.length;i++)L.push(L[i-1]+Math.hypot(w.line[i][0]-w.line[i-1][0],w.line[i][1]-w.line[i-1][1]))
 const at=s=>{let i=0;while(i<L.length-2&&L[i+1]<s)i++;const t=Math.min(1,Math.max(0,(s-L[i])/(L[i+1]-L[i]))),a=w.line[i],b=w.line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(n[1]<0)n=mul(n,-1);return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],n,h:w.h[i]+(w.h[i+1]-w.h[i])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])}}
 return {at,length:L.at(-1)}
}
// 石の色。茶と灰が半々ほど。来場者の写真（初夏、昼）と協会358番（秋、夕方）で、敷石に対する比をそろえた
const tones=[[.60,.50,.43],[.64,.55,.48],[.54,.45,.385],[.57,.54,.50],[.63,.59,.54],[.52,.50,.47]]
// 長椅子が占める、石垣の線の上の範囲
const taken=w=>{const {at,length}=along(w),out=[];for(const b of benches){let lo=99,hi=-1;for(let s=0;s<=length;s+=.05){const q=at(s).p,[u,v]=b,l=Math.hypot(v[0]-u[0],v[1]-u[1]),t=((q[0]-u[0])*(v[0]-u[0])+(q[1]-u[1])*(v[1]-u[1]))/l;if(t>-.06&&t<l+.06&&Math.hypot(q[0]-u[0]-(v[0]-u[0])*t/l,q[1]-u[1]-(v[1]-u[1])*t/l)<.5){lo=Math.min(lo,s);hi=Math.max(hi,s)}}if(hi>lo)out.push([lo,hi])}
 // 隣り合う長椅子は1つの区間にまとめる
 out.sort((a,b)=>a[0]-b[0]);return out.reduce((m,x)=>{const e=m.at(-1);if(e&&x[0]-e[1]<.3)e[1]=Math.max(e[1],x[1]);else m.push([...x]);return m},[])}
// 積んだ面を、大きさの違う多角形に隙間なく割る（重みつきの分割）。段がそろわず、大きい石の間に小さい石がはさまる
function cells(s0,s1,top,r,big,low){
 const P=[];for(let i=0;i<9000;i++){const R=i<300?big*(.85+.4*r()):i<2400?big*(.55+.28*r()):big*(.30+.14*r()),s=s0+r()*(s1-s0),t=-.04+r()*1.1;if((low&&i<300&&t>big*.8)||t>top(s)-R*.6||s-s0<R*.5||s1-s<R*.5)continue;if(P.every(p=>Math.hypot((p[0]-s)*.82,p[1]-t)>(p[2]+R)*.86))P.push([s,t,R])}
 return P.map((p,i)=>{
  const turn=r()*6.283,n=7;let v=[...Array(n)].map((_,j)=>{const a=turn+(j+.6*(r()-.5))/n*6.283,q=p[2]*(1.5+.3*r());return [p[0]+q*Math.cos(a)*1.2,p[1]+q*Math.sin(a)]})
  const cut=(nx,ny,e)=>{const out=[],f=q=>(q[0]-p[0])*nx+(q[1]-p[1])*ny-e;for(let k=0;k<v.length;k++){const a=v[k],b=v[(k+1)%v.length],u=f(a),w=f(b);if(u<=0)out.push(a);if(u*w<0){const m=u/(u-w);out.push([a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m])}}v=out}
  for(let j=0;j<P.length;j++){if(j===i)continue;const o=P[j],dx=o[0]-p[0],dy=o[1]-p[1],l=Math.hypot(dx,dy);if(l>1.6)continue;cut(dx/l,dy/l,(l*l+p[2]*p[2]-o[2]*o[2])/(2*l)-.007-.008*r())}
  cut(0,-1,p[1]+.06);cut(0,1,top(p[0])+.10-p[1]);cut(-1,0,p[0]-s0+.02);cut(1,0,s1-p[0]+.02)
  return {p,v}}).filter(c=>c.v.length>2)
}
const LEAN=.72,cosL=Math.cos(LEAN),sinL=Math.sin(LEAN)
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
// 割れ肌のうねり。位置だけで決まるので、隣の面との間に隙間が開かない
const rough=([x,y,z])=>.55*Math.sin(x*23+y*9)*Math.sin(y*27+z*13)+.45*Math.sin(x*51+z*33)*Math.sin(y*47-x*19)
// 石1つ。多角形の柱を、縁の欠けと大きな割れ面の平面で順に切った塊。面は平らで稜線が立つ
function block(k,{p,v},place,r,near){
 const tone=mul(tones[Math.floor(r()*tones.length)],.92+.16*r()),R=p[2],D=Math.min(.30,R*(.62+.3*r())),B=-.26,n=v.length,c=[v.reduce((q,x)=>q+x[0],0)/n,v.reduce((q,x)=>q+x[1],0)/n,0]
 let area=0;for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n];area+=a[0]*b[1]-a[1]*b[0]}if(area<0)v=[...v].reverse()
 let F=[v.map(([x,y])=>[x,y,D]),[...v].reverse().map(([x,y])=>[x,y,B]),...v.map((a,i)=>{const b=v[(i+1)%n];return [[a[0],a[1],B],[b[0],b[1],B],[b[0],b[1],D],[a[0],a[1],D]]})]
 const slice=(N,q)=>{const e=dot(N,q),G=[],rim=[];for(const f of F){const o=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],u=dot(N,a)-e,w=dot(N,b)-e;if(u<=1e-6)o.push(a);if((u>1e-6&&w<-1e-6)||(u<-1e-6&&w>1e-6)){const m=u/(u-w),x=a.map((g,j)=>g+(b[j]-g)*m);o.push(x);rim.push(x)}else if(Math.abs(u)<=1e-6)rim.push(a)}if(o.length>2)G.push(o)}
  if(rim.length<3)return;const m=[0,1,2].map(j=>rim.reduce((s,x)=>s+x[j],0)/rim.length),X=unit(cross(Math.abs(N[2])<.9?[0,0,1]:[1,0,0],N)),Y=cross(N,X),cap=rim.map(x=>{const d=sub(x,m);return [Math.atan2(dot(d,Y),dot(d,X)),x]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter((x,i,A)=>Math.hypot(...sub(x,A[(i+1)%A.length]))>1e-5);if(cap.length>2)G.push(cap);F=G}
 // 大きな割れ面
 for(let i=0,m=2+Math.floor(r()*2);i<m;i++){const a=r()*6.283,g=.25+.50*r();slice(unit([Math.cos(a)*g,Math.sin(a)*g,1]),[c[0]-Math.cos(a)*R*.25*r(),c[1]-Math.sin(a)*R*.25*r(),D*(.80+.14*r())])}
 // 縁の欠け。辺ごとに深さと傾きが違う
 for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.03)continue;const o=[(b[1]-a[1])/l,-(b[0]-a[0])/l],g=.55+.9*r(),w=Math.min(R*.30,.016+.06*r()*r());slice(unit([o[0],o[1],g]),[a[0]-o[0]*w,a[1]-o[1]*w,D*(.52+.35*r())])}
 for(const f of F){const N=unit(f.reduce((s,a,i)=>{const b=f[(i+1)%f.length];return [s[0]+(a[1]-b[1])*(a[2]+b[2]),s[1]+(a[2]-b[2])*(a[0]+b[0]),s[2]+(a[0]-b[0])*(a[1]+b[1])]},[0,0,0]));if(N[2]<-.9)continue
  const q=mul(tone,.95+.10*r()),amp=near?.005:0,P=x=>{const d=amp*rough(x);return place(x[0]+N[0]*0,x[1],x[2]+d)}
  // 長い辺は必ず真ん中で割る。辺だけで決まるので、隣の面とずれない
  const half=(a,b)=>near&&Math.hypot(...sub(a,b))>(near===true?.085:near)?a.map((w,j)=>(w+b[j])/2):null
  const tri=(a,b,g)=>{let x=half(a,b),y=half(b,g),z=half(g,a);if(x&&y&&z){tri(a,x,z);tri(x,b,y);tri(z,y,g);tri(x,y,z);return}
   for(let i=0;i<3&&!x&&(y||z);i++){[a,b,g]=[b,g,a];[x,y,z]=[y,z,x]}
   if(!x)return k.tri(P(a),P(g),P(b),q,q,q)
   tri(a,x,g);tri(x,b,g)}
  for(let i=1;i<f.length-1;i++)tri(f[0],f[i],f[i+1])}
 return 1
}
export function masonry(w,index){
 const {at,length}=along(w),sit=taken(w),near=store(),far=store();let count=0,x=0;const spans=[];for(const [l,h] of sit){spans.push([x,l-.03,0]);spans.push([l-.03,h+.03,.52]);x=h+.03}spans.push([x,length,0])
 spans.forEach(([a,b,step],i)=>{if(b-a<.2)return
  const r=seeded(4021+index*97+i*13),hh=s=>at(Math.min(length,Math.max(0,s))).h,top=s=>(hh(s)+.05*Math.sin(s*3.1+index)+.04*Math.sin(s*7.3))/cosL*.80
  const place=(s,t,d)=>{const q=at(Math.min(length,Math.max(0,s))),over=s<0?s:s>length?s-length:0,back=.16+step+t*sinL*.9-d*cosL;return [q.p[0]+q.n[0]*back+Math.cos(q.a)*over,(w.base||0)+t*cosL+d*sinL,q.p[1]+q.n[1]*back+Math.sin(q.a)*over]}
  for(const c of cells(a,b,top,r,w.big||.225,!!w.big)){const seed=Math.floor(r()*1e6);count+=block(near,c,place,seeded(seed),w.split||true);block(far,c,place,seeded(seed),false)}
  // 石の間から見える奥の土
  const dark=[.26,.22,.18],n=Math.ceil((b-a)/.25);for(const k of [near,far])for(let j=0;j<n;j++){const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n,A=Math.max(0,top(u)-.10),B=Math.max(0,top(v)-.10);k.quad(place(u,-.05,-.06),place(u,A,-.06),place(v,B,-.06),place(v,-.05,-.06),dark,dark)}
 })
 return {near:near.geometry(),far:far.geometry(),count}
}
// 石垣の奥の土。石の上端の高さから、奥の地面へつなぐ
function soil(k,w,ground){
 const {at,length}=along(w),n=Math.ceil(length/.22),m=6,tone=[.40,.335,.265],sit=taken(w),from=s=>.62+(sit.some(([l,h])=>s>l-.12&&s<h+.12)?.52:0)
 const Y=(q,s,x,z,t)=>{const low=ground(x,z),e=Math.min(1,Math.min(s,length-s)/1.35);return Math.max(low,low+Math.max(0,q.h*.80-low)*e*(1-t*t*t))}
 const V=(i,j)=>{const s=length*i/n,q=at(s),t=j/m,b=from(s)+t*w.deep,x=q.p[0]+q.n[0]*b,z=q.p[1]+q.n[1]*b;return [x,Y(q,s,x,z,t)+(t<1?.012:-.05),z]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const c=mul(tone,.9+.2*((i*7+j*13)%5)/5);k.quad(V(i,j),V(i,j+1),V(i+1,j+1),V(i+1,j),c,c)}
 return (s,b)=>{const q=at(s),t=Math.max(0,(b-from(s))/w.deep),x=q.p[0]+q.n[0]*b,z=q.p[1]+q.n[1]*b;return [x,z,Y(q,s,x,z,t)]}
}
// 花崗岩の長椅子。上の面は平らに磨かれ、縁を小さく面取りし、側面は割った肌のまま
function bench(k,[a,b,d,h],ground,seed){
 const r=seeded(seed*331+7),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];let n=[-u[1],u[0]];if(n[1]<0)n=mul(n,-1)
 const tone=tones[3],P=(s,q,y)=>[a[0]+u[0]*s+n[0]*q,y,a[1]+u[1]*s+n[1]*q],low=Math.min(ground(...a),ground(...b))-.06,e=.014
 const ring=[[0,0],[l,0],[l,d],[0,d]],edge=[];for(let i=0;i<4;i++){const [s,q]=ring[i],[t,v]=ring[(i+1)%4],m=Math.max(2,Math.round(Math.hypot(t-s,v-q)/.16));for(let j=0;j<m;j++)edge.push([s+(t-s)*j/m,q+(v-q)*j/m,j===0])}
 const M=5,out=edge.map(([s,q,corner])=>[...Array(M+1)].map((_,j)=>{const f=j===M?0:(corner?.008:.022)*(r()-.25);return P(s+(s<=0?-f:s>=l?f:0),q+(q<=0?-f:q>=d?f:0),low+(h-e-low)*j/M)}))
 const top=edge.map(([s,q])=>P(Math.min(l-e,Math.max(e,s)),Math.min(d-e,Math.max(e,q)),h)),c=P(l/2,d/2,h)
 for(let i=0;i<edge.length;i++){const j=(i+1)%edge.length
  for(let m=0;m<M;m++){const t=mul(tone,.92+.14*r());k.quad(out[i][m],out[i][m+1],out[j][m+1],out[j][m],t,t)}
  const w=mul(tone,1.06);k.quad(out[i][M],top[i],top[j],out[j][M],w,w);k.tri(c,top[j],top[i],tone,tone,tone)}
}
// 敷石は幅7.5cmの列で並び、縁で列ごとに出入りする。列の法線は東から南へ16度（担当Gの実測）
const A=16*Math.PI/180,ROW=.075,nx=Math.cos(A),nz=Math.sin(A),lx=Math.sin(A),lz=-Math.cos(A)
export function edgeRows(line,seed){
 const r=seeded(seed),out=[],K=([x,z])=>x*nx+z*nz
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],p=K(a)/ROW,q=K(b)/ROW;for(let k=Math.ceil(p);k<q;k++){const t=(k-p)/(q-p);out.push({x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,stone:a[2],cut:(r()-.5)*.20})}}
 return out
}
// wide は、石の足元まで小石が敷かれ、手前に草が無い所（374番）
function verge(g,rows,sign,deep,ground,grass,big,r,wide){
 const white=[.56,.52,.475],earth=[.40,.335,.265],dx=lx*sign,dz=lz*sign,U=[0,.14,.32,.60,deep]
 const Y=(x,z,u,stone)=>{const low=ground(x,z);return low+.016+(stone?0:.05*Math.min(1,Math.max(0,(u-.14)/.4))*(low<.05?1:.3))}
 // 地面が盛り上がる手前で小石を止める。斜面に小石を貼らない
 const reach=(x,z)=>{const low=ground(x,z);let u=.3;while(u<.9&&ground(x+dx*(u+.1),z+dz*(u+.1))<low+(wide?.14:.06))u+=.1;return u}
 let k=0;for(const q of rows){
  // 南の縁の大きな株。高さ0.6〜0.8mで、葉の先が敷石へかぶさる（358〜360番）
  if(sign<0&&!q.stone&&--k<0){k=7+Math.floor(5*r());for(const u of [.34+.14*r(),.98+.25*r()]){const x=q.x+dx*u,z=q.z+dz*u;big.push([x,z,ground(x,z)-.02,.86+.24*r(),r()*6.283])}}
  const D=q.stone===2?.17+.08*r():q.stone?reach(q.x,q.z):.42,p=(u,s)=>{const x=q.x+dx*u+nx*ROW*s,z=q.z+dz*u+nz*ROW*s;return [x,Y(x,z,u,q.stone),z]}
  const L=U.filter(u=>u<D).concat(D);L[0]=q.cut
  for(let i=1;i<L.length;i++){const f=.88+.24*r(),c=mul(q.stone?white:i<2?mul(earth,1.25):earth,f);const a=p(L[i-1],-.5),b=p(L[i],-.5),e=p(L[i],.5),h=p(L[i-1],.5);sign<0?g.quad(a,b,e,h,c,c):g.quad(h,e,b,a,c,c)}
  // 茂みの前の細い小石。すぐ後ろから株が茂り、葉の先が小石へかぶさる（374番）
  if(q.stone===2){if(--k<0){k=3+Math.floor(3*r());for(const u of [.42+.12*r(),.85+.25*r()]){const x=q.x+dx*u,z=q.z+dz*u;big.push([x,z,ground(x,z)-.02,.66+.26*r(),r()*6.283])}}for(const u of [.28+.1*r(),.5+.7*r()]){const x=q.x+dx*u,z=q.z+dz*u;grass.push([x,z,ground(x,z)-.01,.7+.5*r(),r()*6.283])}}
  // 小石が止まる盛り上がりには、裸の斜面を残さず草を植える
  if(!wide&&q.stone&&D<.85&&r()<.5){const u=D+.05+(.95-D)*r(),x=q.x+dx*u,z=q.z+dz*u;grass.push([x,z,ground(x,z)-.01,.8+.5*r(),r()*6.283])}
  if(!q.stone)for(let u=.10+.09*r();u<deep;u+=.42+.4*r())if(r()<.62){const x=q.x+dx*u,z=q.z+dz*u;grass.push([x,z,Y(x,z,u,0)-.01,(u<.3?.66:1.25)*(.75+.5*r()),r()*6.283])}
 }
}
// 種類9の素材は東西のゲートの屋根用で、夜はどこでも灯りに照らされた色になる。ここには灯りが無いので外す
export const dark=m=>{const at='fixtures=base*mix(incandescent,ivory,.47)*(.50+.35*rim+.33*row*focus);';if(!m.fragmentShader.includes(at))throw Error('種類9の夜の灯りの式を確認してください');m.fragmentShader=m.fragmentShader.replace(at,'fixtures=vec3(0.);')}
export function stoneMaterial(light){
 // 花崗岩の粒と、手のひらほどの濃淡。離れると消す
 const stoneMat=light.material(9,null,[1,1,1],true),mark='float lambert=sat(dot(n,sun));'
 stoneMat.fragmentShader=stoneMat.fragmentShader.replace('void main(){','float wallHash(vec3 p){return fract(sin(dot(p,vec3(41.31,289.17,113.5)))*43758.5453);}\nvoid main(){').replace(mark,`{float kW=1.-smoothstep(.3,1.,length(fwidth(P))/.008);
  base*=(.74+.52*texture2D(grain,(P.xz+P.yy*vec2(.7,1.3))*1.7).g)*(.86+.28*texture2D(grain,(P.zx+P.yy*vec2(1.3,.6))*.37).g);
  if(kW>.01){float aW=wallHash(floor(P/.007)),bW=wallHash(floor(P/.019)+5.);base*=mix(1.,(.80+.40*aW)*(.90+.20*bW),kW);}}
  ${mark}`)
 dark(stoneMat);return stoneMat
}
export function plantWalls(scene,light,ground){
 const root=new T.Group();root.name='静けさの森の北の道の縁と石垣';scene.add(root)
 const Q=new T.Quaternion(),at=new T.Vector3(),size=new T.Vector3()
 const stoneMat=stoneMaterial(light)
 const stones=walls.map((w,i)=>{const g=masonry(w,i),m=w.line[Math.floor(w.line.length/2)],lod=new T.LOD();lod.name=w.name;lod.position.set(m[0],0,m[1])
  for(const [q,d] of [[g.near,0],[g.far,24]]){q.translate(-m[0],0,-m[1]);const o=new T.Mesh(q,stoneMat);o.name=w.name+'の石';o.castShadow=o.receiveShadow=true;lod.addLevel(o,d,.05)}
  lod.addLevel(new T.Object3D(),150,.05);lod.updateMatrix();root.add(lod);return g.count})
 const earth=gravelMaterial(light),grass=[],big=[],r=seeded(9173)
 dark(earth)
 // 小石は2cmほど。石の間は細い影にする
 earth.fragmentShader=earth.fragmentShader.replace('P.xz/.034','P.xz/.024').replace('mix(.42,1.,gapB)','mix(.66,1.,gapB)')
 earth.vertexShader=earth.vertexShader.replace(/\}\s*$/,'  gl_Position.z-=.008;\n}')
 walls.forEach((w,i)=>{const k=store(),top=soil(k,w,ground),{length}=along(w),o=new T.Mesh(k.geometry(),stoneMat);o.name=w.name+'の奥の土';o.receiveShadow=true;root.add(o)
  for(let j=0;j<length*w.deep*26;j++){const s=.15+r()*(length-.3),b=.70+r()*(w.deep-.36),q=top(s,b);if(taken(w).some(([l,h])=>s>l-.15&&s<h+.15)&&b<1.45)continue;grass.push([q[0],q[1],q[2]-.01,.7+.6*r(),r()*6.283])}})
 for(const [name,from,to] of [['石の長椅子4台',0,4],['北西の石の長椅子2台',4,6]]){const b=store();benches.slice(from,to).forEach((q,i)=>bench(b,q,ground,from+i+1));const seat=new T.Mesh(b.geometry(),stoneMat);seat.name=name;seat.castShadow=seat.receiveShadow=true;root.add(seat)}
 const counts=[]
 for(const [name,line,sign,deep,seed] of [['南',south,-1,1.45,71],['北',north,1,1.25,72],['北西',west,-1,1.3,73]]){const g=store(),rows=edgeRows(line,seed);verge(g,rows,sign,deep,ground,grass,big,r,line===west);counts.push(rows.length);const m=new T.Mesh(g.geometry(),earth);m.name='敷石の'+name+'の縁の小石と土';m.receiveShadow=true;root.add(m)}
 // 長椅子の座面と、その手前に草をかぶせない
 const free=([x,z])=>!benches.some(([a,b,d])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),p=(b[0]-a[0])/l,q=(b[1]-a[1])/l,f=(x-a[0])*p+(z-a[1])*q,g=Math.abs((z-a[1])*p-(x-a[0])*q);return f>-.12&&f<l+.12&&g<d+.22}),clear=grass.filter(free)
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const up=new T.Vector3(0,1,0),lay=([x,z,y,s,a],m)=>m.compose(at.set(x,y,z),Q.setFromAxisAngle(up,a),size.set(.46*s,.50*s,.46*s))
 field(root,'道の縁と石垣の奥の草',[0,1,2].map(l=>tuft(823,44,.015,.8,[[.42,.52,.19],[.50,.59,.24],[.55,.59,.28]],undefined,l)),leaf,clear,lay,170)
 field(root,'道の縁の大きな株',[0,1,2].map(l=>tuft(829,110,.011,.9,[[.42,.52,.19],[.50,.59,.24],[.40,.50,.20]],undefined,l)),leaf,big,([x,z,y,s,a],m)=>m.compose(at.set(x,y,z),Q.setFromAxisAngle(up,a),size.set(.74*s,.92*s,.74*s)),170)
 root.userData.count={stones,grass:clear.length,big:big.length,rows:counts}
 root.updateMatrixWorld(true);return root
}
