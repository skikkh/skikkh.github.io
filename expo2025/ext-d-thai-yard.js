// タイ館の前庭。灰色の板と仮の箱だった所を、桃色がかった縁の花壇4つ、木彫りの象3頭、結び目の像、白い鳥かご形の飾りにする。
// 花壇の輪郭と象の位置・大きさは、会場の形状データに元からある板と箱の値。空中写真（大阪市、2025年）の縁とも一致した。
// 形と色は協会の360度実写 660-1、662-0・4、756-3 と、歩行動画（YouTube UNreDSyWEkE の6〜42秒）。草の種類は近似。
// 台、鳥かご形の飾り、案内台の位置と大きさは、660・662・486の方位の交点。象の背丈は660・662・664で測った（箱の値より約1.25倍高い）。
import * as T from './lib/three.module.min.js'
import {field} from './ext-d-grass-field.js'
import {thaiKnots,thaiBowl} from './ext-d-thai-knot.js'
const areas=[[-21,-297,-8,-287.6],[-34,-295,-28.6,-285.5],[-22.6,-288,-17.4,-275],[-15.6,-284.5,-4,-271.5]]
const rand=i=>()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)
const mixin=(m,at,add)=>{m.fragmentShader=m.fragmentShader.replace(at,add+at);return m}
const size=l=>Math.abs(l.reduce((a,p,i)=>{const q=l[(i+1)%l.length];return a+p[0]*q[1]-q[0]*p[1]},0))
// 元の板の上面の縁を取り出し、板と仮の像を畳む。
function takeSlabs(scene){
 const mesh=scene.children.find(m=>m.userData.group===205),g=mesh?.geometry,p=g?.attributes.position,I=g?.index?.array
 if(!I||p.count!==51185)return null
 const rings=[],drop=[]
 for(const [a,b,c,d]of areas){
  const edges=new Map(),name=i=>p.getX(i).toFixed(2)+','+p.getZ(i).toFixed(2)
  for(let t=0;t<I.length;t+=3){
   const v=[I[t],I[t+1],I[t+2]];if(v[0]===v[1]||v[1]===v[2])continue
   if(!v.every(i=>{const x=p.getX(i),z=p.getZ(i);return x>a&&x<c&&z>b&&z<d}))continue
   const y=v.map(i=>p.getY(i)),low=Math.min(...y),high=Math.max(...y)
   if(high>.2)drop.push(t)
   if(high-low<.03&&low>.3&&high<.8)for(let e=0;e<3;e++){
    const A=name(v[e]),B=name(v[(e+1)%3]);if(A===B)continue
    if(edges.has(B+'|'+A))edges.delete(B+'|'+A);else edges.set(A+'|'+B,1)
   }
  }
  const next=new Map([...edges.keys()].map(s=>s.split('|')));let best=[]
  while(next.size){let q=next.keys().next().value;const l=[];while(next.has(q)){l.push(q.split(',').map(Number));const n=next.get(q);next.delete(q);q=n}if(size(l)>size(best))best=l}
  rings.push(best)
 }
 if(rings.some(r=>r.length<3))return null
 for(const t of drop)I[t+1]=I[t+2]=I[t]
 g.index.needsUpdate=true
 return rings
}
// 等間隔に打ち直し、符号つき面積をそろえる。
function even(ring,step){
 let area=0;ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];area+=p[0]*q[1]-q[0]*p[1]})
 const R=area<0?ring.slice().reverse():ring,o=[]
 R.forEach((p,i)=>{const q=R[(i+1)%R.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/step));for(let k=0;k<n;k++)o.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])})
 return o
}
const inset=(R,w)=>R.map((p,i)=>{
 const a=R[(i-1+R.length)%R.length],b=R[(i+1)%R.length],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...u)||1,m=Math.hypot(...v)||1
 const n=[-u[1]/l-v[1]/m,u[0]/l+v[0]/m],k=Math.hypot(...n)||1,c=Math.max(.45,k/2)
 return [p[0]+n[0]/k*w/c,p[1]+n[1]/k*w/c]
})
export const within=(R,x,z)=>{let k=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
export const near=(R,x,z)=>{let k=9;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));k=Math.min(k,Math.hypot(x-a-u*t,z-b-v*t))}return k}
function shape(P,C,I,N){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 if(I)g.setIndex(I);if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));else g.computeVertexNormals()
 return g
}
const TOP=.56,WIDE=.40,SOIL=.44
function beds(root,rings,light,ground){
 const P=[],C=[],I=[],soilP=[],soilC=[],soilI=[]
 const quad=(a,b,c,d,t)=>{const n=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)C.push(...t);I.push(n,n+1,n+2,n,n+2,n+3)}
 for(const ring of rings){
  const R=even(ring,.9),a=inset(R,.018),b=inset(R,WIDE-.018),c=inset(R,WIDE),n=R.length
  for(let i=0;i<n;i++){
   const j=(i+1)%n,g=k=>ground(R[k][0],R[k][1])-.03,at=(r,k,y)=>[r[k][0],y,r[k][1]]
   // 成形した塊ごとのわずかな色の差
   const s=.95+.10*(((i*37)%11)/10),t=[.66*s,.50*s,.435*s]
   quad(at(R,i,g(i)),at(R,i,TOP-.018),at(R,j,TOP-.018),at(R,j,g(j)),t)
   quad(at(R,i,TOP-.018),at(a,i,TOP),at(a,j,TOP),at(R,j,TOP-.018),t)
   quad(at(a,i,TOP),at(b,i,TOP),at(b,j,TOP),at(a,j,TOP),t)
   quad(at(b,i,TOP),at(c,i,TOP-.018),at(c,j,TOP-.018),at(b,j,TOP),t)
   quad(at(c,i,TOP-.018),at(c,i,SOIL-.06),at(c,j,SOIL-.06),at(c,j,TOP-.018),t)
   // 塊の継ぎ目
   const u=R[j][0]-R[i][0],v=R[j][1]-R[i][1],l=Math.hypot(u,v),e=.0035,w=[.24,.17,.15]
   const J=(r,k,y,q)=>[r[k][0]+u/l*q,y,r[k][1]+v/l*q],ox=v/l*.0015,oz=-u/l*.0015,O=q=>[q[0]+ox,q[1],q[2]+oz]
   quad(O(J(R,i,g(i),-e)),O(J(R,i,TOP-.016,-e)),O(J(R,i,TOP-.016,e)),O(J(R,i,g(i),e)),w)
   quad(J(a,i,TOP+.0015,-e),J(b,i,TOP+.0015,-e),J(b,i,TOP+.0015,e),J(a,i,TOP+.0015,e),w)
  }
  const from=soilP.length/3
  for(const p of c){soilP.push(p[0],SOIL,p[1]);soilC.push(.150,.122,.098)}
  for(const t of T.ShapeUtils.triangulateShape(c.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=t.map(i=>c[i]),f=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1]);soilI.push(from+t[0],from+t[f>0?1:2],from+t[f>0?2:1])
  }
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 mixin(m,'float lambert=sat(dot(n,sun));',`{
   vec2 slip=abs(n.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   base*=.93+.15*texture2D(grain,slip*.37).g+.07*(texture2D(grain,slip*3.9).r-.5);
   base*=mix(.80,1.,smoothstep(.0,.16,P.y));
 }
 `)
 const kerb=new T.Mesh(shape(P,C,I),m);kerb.name='タイ館前庭・花壇の縁';kerb.castShadow=true;root.add(kerb)
 const s=light.material(5,null,[1,1,1],true)
 mixin(s,'float lambert=sat(dot(n,sun));','base*=.62+.76*texture2D(grain,P.xz*1.31).g;\n ')
 const soil=new T.Mesh(shape(soilP,soilC,soilI,soilP.map((v,i)=>i%3===1?1:0)),s);soil.name='タイ館前庭・花壇の土';root.add(soil)
}
// 根元から外へ開く葉の束。lodは0が近い形、1が中、2が遠い形。どれも同じ葉から間引く
export function tuft(seed,count,wide,reach,tones,edge,lod=0){
 const r=rand(seed),P=[],N=[],C=[]
 for(let i=0;i<count;i++){
  const a=i*2.39996,b=a+(r()-.5)*1.1,root=.32*Math.sqrt(r()),l=reach*(.6+.6*r()),up=.5+.5*r(),c=Math.cos(b),s=Math.sin(b),w=wide*(.7+.6*r()),tone=tones[Math.floor(r()*tones.length)],g=.85+.3*r()
  const L=[0,.36,.72,1].map(t=>[root*Math.cos(a)+c*l*t**1.25,up*(1.55*t-.75*t*t*(1.1+.5*(1-up))),root*Math.sin(a)+s*l*t**1.25]),W=[.6,1,.72,.05]
  if(lod){
   const step=lod===1?3:8,grow=lod===1?2.3:4.6;if(i%step)continue
   const v=(k,q)=>{const p=L[k];P.push(p[0]-s*w*grow*W[k]*q,p[1],p[2]+c*w*grow*W[k]*q);N.push(c*.4,.86,s*.4);const f=(.55+.5*k/3)*g,t=edge?tone.map((x,j)=>x*.6+edge[j]*.4):tone;C.push(t[0]*f,t[1]*f,t[2]*f)}
   if(lod===1)for(const [a0,b0]of [[0,1],[1,3]]){v(a0,-1);v(b0,-1);v(a0,1);v(a0,1);v(b0,-1);v(b0,1)}
   else{v(0,-1);v(2,-1);v(0,1);v(0,1);v(2,-1);v(3,1)}
   continue
  }
  const put=(k,q,t)=>{const p=L[k];P.push(p[0]-s*w*W[k]*q,p[1],p[2]+c*w*W[k]*q);N.push(c*.4,.86,s*.4);const f=(.55+.5*k/3)*g;C.push(t[0]*f,t[1]*f,t[2]*f)}
  for(let k=0;k<3;k++)for(const [u,v]of edge?[[-1,-.45],[-.45,.45],[.45,1]]:[[-1,1]]){
   const t=edge&&(u<-.9||v>.9)?edge:tone
   put(k,u,t);put(k+1,u,t);put(k,v,t);put(k,v,t);put(k+1,u,t);put(k+1,v,t)
  }
 }
 return shape(P,C,null,N)
}
function greens(root,rings,light){
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const kinds=[0,1,2].map(lod=>[
  tuft(511,58,.011,.55,[[.30,.40,.15],[.37,.45,.17],[.24,.35,.13]],undefined,lod),
  tuft(512,46,.016,.52,[[.25,.37,.20],[.30,.42,.24]],[.66,.70,.55],lod),
  tuft(513,30,.055,.62,[[.13,.29,.09],[.17,.35,.11],[.21,.39,.13]],undefined,lod),
  tuft(514,40,.045,.50,[[.36,.30,.09],[.40,.16,.07],[.22,.33,.10],[.45,.38,.12]],undefined,lod)])
 const items=kinds[0].map(()=>[]),r=rand(90211)
 rings.forEach((ring,b)=>{
  const R=even(ring,.5),xs=R.map(p=>p[0]),zs=R.map(p=>p[1])
  for(let x=Math.min(...xs);x<Math.max(...xs);x+=.30)for(let z=Math.min(...zs);z<Math.max(...zs);z+=.30){
   const X=x+(r()-.5)*.26,Z=z+(r()-.5)*.26,d=near(R,X,Z),k=r(),q=r(),a=r()*6.283
   if(!within(R,X,Z)||d<WIDE+.13)continue
   const bowl=b===0?Math.hypot(X+15.95,Z+292.2):9;if(bowl<1.40)continue
   const patch=Math.sin(X*1.7+b)*Math.cos(Z*1.3-b*2),lawn=b===2||b===3
   const type=lawn?(d<1.1&&patch>.62?1:0):patch>.42?2:patch<-.45?1:b===0&&q<.35?3:0
   if(k>[.86,.7,.36,.34][type])continue
   const h=[.24,.26,.46,.44][type]*(.75+.5*q)*(lawn?.42:bowl<2.3?.5:1),w=[.30,.38,.55,.46][type]*(.8+.4*k)
   items[type].push([X,Z,w,h,a])
  }
 })
 const u=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 items.forEach((L,i)=>{
  if(!L.length)return
  field(root,'タイ館前庭・'+['細い草','斑入りの葉','広い葉','色づく葉'][i],kinds.map(q=>q[i]),leaf,L,([x,z,w,h,a],t)=>t.compose(at.set(x,SOIL-.01,z),u.setFromAxisAngle(up,a),size.set(w*1.7,h*1.5,w*1.7)),240)
 })
}
// 管と帯をまとめて積む道具
function kit(){
 const P=[],C=[],I=[]
 return {P,C,I,
  tube(points,radius,tone,sides=7,closed=false){
   const n=points.length,from=P.length/3,v=points.map(p=>new T.Vector3(...p));let side=new T.Vector3(.31,.17,.93)
   for(let i=0;i<n;i++){
    const a=v[closed?(i-1+n)%n:Math.max(0,i-1)],b=v[closed?(i+1)%n:Math.min(n-1,i+1)],t=b.clone().sub(a).normalize()
    side=side.clone().sub(t.clone().multiplyScalar(side.dot(t)));if(side.lengthSq()<1e-6)side.set(t.y,-t.x,0);side.normalize()
    const up=t.clone().cross(side),r=Array.isArray(radius)?radius[i]:radius
    for(let k=0;k<sides;k++){const e=k*2*Math.PI/sides,q=v[i].clone().addScaledVector(side,r*Math.cos(e)).addScaledVector(up,r*Math.sin(e));P.push(q.x,q.y,q.z);C.push(...tone)}
   }
   for(let i=0;i<(closed?n:n-1);i++)for(let k=0;k<sides;k++){const a=from+i*sides+k,b=from+i*sides+(k+1)%sides,c=from+((i+1)%n)*sides+k,d=from+((i+1)%n)*sides+(k+1)%sides;I.push(a,b,c,b,d,c)}
  },
  lathe(x,z,rows,sides,flat){
   const from=P.length/3
   rows.forEach(([r,y,t])=>{for(let k=0;k<sides;k++){const e=k*2*Math.PI/sides;P.push(x+r*Math.cos(e),y,z+r*Math.sin(e));C.push(...t)}})
   for(let i=0;i<rows.length-1;i++)for(let k=0;k<sides;k++){const a=from+i*sides+k,b=from+i*sides+(k+1)%sides,c=a+sides,d=b+sides;I.push(a,c,b,b,c,d)}
  }}
}
const navy=[.115,.185,.320],lime=[.40,.52,.12],white=[.74,.75,.76],orange=[.68,.20,.035],clay=[.42,.17,.085],blue=[.095,.140,.250],panel=[.030,.170,.420]
function ornaments(root,light){
 const k=kit(),X=-15.9,Z=-292.3
 thaiBowl(k,X,Z,SOIL,lime,white)
 thaiKnots(k,X,Z,navy,lime)
 // 台の北に立つ案内台。傾いた青い板、紺の脚、脚の間に黄緑の結び目の飾り。板の細かい字は読めないので描かない
 {const lx=-14.15,lz=-294.60,a=281*Math.PI/180,c=Math.cos(a),s=Math.sin(a),at=(u,h,v)=>[lx+c*u-s*v,h,lz+s*u+c*v]
  const box=(u0,u1,v0,v1,h0,h1,tone)=>{const q=[[u0,h0[0],v0],[u1,h0[1],v0],[u1,h0[1],v1],[u0,h0[0],v1],[u0,h1[0],v0],[u1,h1[1],v0],[u1,h1[1],v1],[u0,h1[0],v1]];for(const F of [[4,7,6,5],[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){const n=k.P.length/3;for(const i of F){k.P.push(...at(...q[i]));k.C.push(...tone)}k.I.push(n,n+1,n+2,n,n+2,n+3)}}
  box(-.13,.10,-.17,.17,[1.17,.90],[1.185,.915],panel);box(-.125,-.075,.095,.165,[1.182,1.123],[1.187,1.128],lime)
  box(.085,.100,-.17,.17,[.74,.74],[.90,.90],navy);for(const v of [-.155,.155])box(.085,.100,v-.015,v+.015,[SOIL-.03,SOIL-.03],[.74,.74],navy)
  for(const [v,h,r,t]of [[-.075,.665,.036,.3],[.035,.700,.034,1.4],[.105,.670,.036,2.2],[.030,.610,.036,.9],[.100,.585,.030,2.9]]){const o=[];for(let j=0;j<12;j++){const e=j*Math.PI/6,q=r*(1+.28*Math.cos(3*(e-t)));o.push(at(.092,h+q*Math.sin(e),v+q*Math.cos(e)))}k.tube(o,.0065,lime,5,true)}
  k.tube([[-.105,.645],[-.120,.590],[-.085,.545],[-.03,.56],[.03,.575],[.07,.62],[.14,.64]].map(([v,h])=>at(.092,h,v)),.0065,lime,5);k.tube([[-.14,.70],[-.05,.63],[.02,.66],[.08,.63],[.14,.54]].map(([v,h])=>at(.092,h,v)),.009,navy,5)}
 // 白い骨の鳥かご。伏せた椀の形の骨、首に色の縄、頭に白い丸い束。[x, z, 半径, 骨の高さ, 縄の幅, 頭の高さ, 色]
 for(const [x,z,R,H,W,D,neck]of [[-12.36,-292.94,.67,.52,.22,.17,blue],[-12.70,-291.60,.68,.62,.24,.18,blue],[-14.10,-290.35,.70,.78,.25,.22,orange],[-17.95,-293.0,.45,.48,.18,.15,orange],[-18.88,-293.75,.37,.44,.16,.15,lime]]){
  const y=SOIL,n=20,rc=.105+.02*(R-.4)/.3
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
   k.tube([0,.12,.28,.46,.64,.82,1].map(t=>{const e=t*Math.PI/2;return [rc+(R-rc)*Math.sin(e),H*Math.cos(e)]}).concat([[rc,H+W+.01]]).sort((p,q)=>q[1]-p[1]).map(([r,h])=>[x+c*r,y+h,z+s*r]),.0125,white,5)
  }
  // 頭。14本の骨が縄の上へ抜け、丸く曲がって中央で集まる。間は抜けている
  for(let i=0;i<14;i++){const a=i*Math.PI/7,c=Math.cos(a),s=Math.sin(a);k.tube([[1,-.02],[1.02,.30],[1,.55],[.86,.80],[.55,.95],[.06,1]].map(([r,h])=>[x+c*rc*r,y+H+W+D*h,z+s*rc*r]),.0125,white,5)}
  const turns=Math.max(4,Math.round(W/.036));for(let i=0;i<turns;i++){const h=y+H+W*(i+.5)/turns,o=[];for(let j=0;j<20;j++)o.push([x+(rc+.012)*Math.cos(j*Math.PI/10),h,z+(rc+.012)*Math.sin(j*Math.PI/10)]);k.tube(o,W/turns*.54,neck,6,true)}
  const o=[];for(let j=0;j<28;j++)o.push([x+R*Math.cos(j*Math.PI/14),y+.02,z+R*Math.sin(j*Math.PI/14)]);k.tube(o,.0125,white,5,true)
  for(const [u,v]of R<.5?[[0,0]]:[[-.22,-.12],[.20,-.18],[.03,.24]]){
   k.lathe(x+u,z+v,[[.02,y,clay],[.115,y,clay],[.155,y+.21,clay],[.175,y+.215,clay],[.175,y+.26,clay],[.15,y+.26,clay],[.14,y+.22,[.11,.085,.07]],[.01,y+.225,[.11,.085,.07]]],16)
   for(let i=0;i<8;i++){const a=i*2.4,h=.16+.05*(i%3),t=[[.22,.33,.09],[.42,.27,.07],[.30,.38,.10]][i%3],n=k.P.length/3,c=Math.cos(a),s=Math.sin(a);for(const [d,e,w]of [[.02,.24,.0],[.10,.24+h*.8,.035],[.19,.24+h,.0],[.10,.24+h*.8,-.035]]){k.P.push(x+u+c*d-s*w,y+e,z+v+s*d+c*w);k.C.push(...t)}k.I.push(n,n+1,n+2,n,n+2,n+3)}
  }
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(shape(k.P,k.C,k.I),m);o.name='タイ館前庭・結び目の像と鳥かご形の飾り';o.castShadow=true;root.add(o)
}
// 木彫りの象。丸い塊をなめらかにつないだ体を、寄せ木の平たい面が残る粗さで面にする。寸法は長さ4.32m、高さ2.17mの一頭の値。
function elephant(){
 const parts=[],cap=(a,b,ra,rb)=>parts.push([0,a,b,ra,rb]),egg=(c,r)=>parts.push([1,c,r])
 egg([-.62,1.27,0],[1.22,.63,.66]);egg([-1.32,1.22,0],[.62,.62,.60]);egg([.22,1.30,0],[.60,.60,.60])
 cap([.42,1.42,0],[.98,1.62,0],.42,.40);egg([1.10,1.66,0],[.42,.45,.41]);egg([1.08,1.90,0],[.31,.27,.33]);egg([1.30,1.40,0],[.30,.32,.31]);parts.push([2])
 const trunk=[[1.42,1.48,0,.215],[1.60,1.16,0,.185],[1.62,.78,0,.142]]
 for(let i=0;i<trunk.length-1;i++)cap(trunk[i].slice(0,3),trunk[i+1].slice(0,3),trunk[i][3],trunk[i+1][3])
 for(const s of [-1,1]){
  cap([.36,1.05,.36*s],[.40,.55,.37*s],.27,.205);cap([.40,.55,.37*s],[.36,.10,.37*s],.205,.215);cap([.36,.10,.37*s],[.38,.02,.37*s],.225,.225)
  cap([-1.36,1.02,.35*s],[-1.24,.56,.37*s],.32,.205);cap([-1.24,.56,.37*s],[-1.36,.10,.37*s],.205,.21);cap([-1.36,.10,.37*s],[-1.34,.02,.37*s],.225,.225)
 }
 cap([-1.86,1.48,0],[-2.02,1.10,0],.05,.04);cap([-2.02,1.10,0],[-2.00,.62,0],.035,.05)
 const soft=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25}
 const field=(x,y,z)=>{
  let d=9
  for(const [t,a,b,ra,rb]of parts){
   let e,soften=.13
   // 額から鼻の付け根へ下がる、縁の立った平らな面
   if(t===2){const h=((x-1.28)*.42-(y-2.04)*.90)/.9864,o=((x-1.28)*.90+(y-2.04)*.42)/.9932;e=Math.max(Math.abs(z)-.25+.08*Math.max(0,Math.min(1,h)),Math.abs(o)-.10,Math.abs(h-.5)-.5);soften=.03}
   else if(t){const X=(x-a[0])/b[0],Y=(y-a[1])/b[1],Z=(z-a[2])/b[2],k=Math.hypot(X,Y,Z);e=(k-1)*Math.min(...b)*1.05}
   else{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],h=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/(u*u+v*v+w*w)));e=Math.hypot(x-a[0]-u*h,y-a[1]-v*h,z-a[2]-w*h)-ra-(rb-ra)*h}
   d=soft(d,e,soften)
  }
  return d
 }
 const S=.072,x0=-2.2,y0=-.02,z0=-1.12,nx=61,ny=32,nz=32,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k)
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=j===0?.05:field(x0+i*S,y0+j*S,z0+k*S)
 const V=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let n=0,a=0,b=0,c=0;const f=[];for(let q=0;q<8;q++)f.push(F[id(i+(q&1),j+(q>>1&1),k+(q>>2))])
  if(f.every(v=>v<0)||f.every(v=>v>=0))continue
  for(let q=0;q<8;q++)for(const e of [1,2,4])if(!(q&e)&&f[q]<0!==f[q|e]<0){const t=f[q]/(f[q]-f[q|e]);a+=(q&1)+(e===1?t:0);b+=(q>>1&1)+(e===2?t:0);c+=(q>>2)+(e===4?t:0);n++}
  V[id(i,j,k)]=P.length/3;P.push(x0+(i+a/n)*S,y0+(j+b/n)*S,z0+(k+c/n)*S)
 }
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const f=F[id(i,j,k)]<0
  for(const [e,p,q]of [[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]]){
   if(f===F[id(i+e[0],j+e[1],k+e[2])]<0)continue
   const g=(a,b)=>V[id(i-p[0]*a-q[0]*b,j-p[1]*a-q[1]*b,k-p[2]*a-q[2]*b)],a=g(0,0),b=g(1,0),c=g(1,1),d=g(0,1)
   f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
 // くぼみほど暗く。耳の付け根、脚の間、あごの下が読めるようにする。
 const n=g.attributes.normal,shade=new Float32Array(P.length/3)
 for(let i=0;i<shade.length;i++){let q=0;for(const l of [.09,.22])q+=Math.max(0,Math.min(1,field(P[3*i]+n.getX(i)*l,P[3*i+1]+n.getY(i)*l,P[3*i+2]+n.getZ(i)*l)/l));shade[i]=.42+.29*q}
 g.setAttribute('shade',new T.BufferAttribute(shade,1))
 return g
}
// 象ごとの中心X, Z, 向き(cos, sin), 長さ, 幅, 足元, 頭の高さ（thai-ends.js の値）
// 頭の高さと、小さい2頭の長さ・幅は実写から。最後の値は牙の有無
const herd=[[-13.55,-275.74,-.744,-.668,4.32,1.72,.5563,2.95,1],[-20.355,-283.73,.261,-.965,3.75,1.52,.61686,2.47,0],[-20.395,-280.455,.630,-.777,2.25,1.02,.61686,1.68,0]]
// 耳。付け根から後ろへ寝た、縁の薄い丸い板
function ears(){
 const P=[],C=[],I=[],n=22,m=12
 for(const g of [-1,1]){
  const from=P.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
   const f=-Math.PI/2+Math.PI*j/m,e=i*2*Math.PI/n,u=.39*Math.cos(f)*Math.cos(e),w=.052*Math.cos(f)*Math.sin(e)+.05*(1-Math.cos(u*2.6)),v=.46*Math.sin(f)-.16*Math.max(0,-u)
   P.push(.74+.72*u+.69*w,1.61+v,g*(.60-.69*u+.72*w));C.push(1,1,1)
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=from+j*n+i,b=from+j*n+(i+1)%n,c=a+n,d=b+n;g>0?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
 }
 // 耳の中央の、色の濃い四角い当て板
 for(const g of [-1,1]){const n=P.length/3;for(let j=0;j<3;j++)for(let i=0;i<3;i++){const u=-.13+.11*i,v=-.13+.13*j,w=.060+.05*(1-Math.cos(u*2.6));P.push(.74+.72*u+.69*w,1.62+v,g*(.60-.69*u+.72*w));C.push(.76,.76,.76)}
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=n+j*3+i;g>0?I.push(a,a+3,a+1,a+1,a+3,a+4):I.push(a,a+1,a+3,a+1,a+4,a+3)}}
 // 鼻の先。下へ細くなり、前脚の側へ巻く
 const k=kit();k.tube([[1.62,.86,0],[1.61,.70,0],[1.57,.52,0],[1.49,.35,0],[1.37,.22,0],[1.22,.165,0],[1.09,.20,0],[1.03,.30,0],[1.07,.39,0],[1.16,.40,0],[1.20,.33,0]],[.140,.132,.115,.098,.084,.074,.066,.058,.052,.047,.040],[1,1,1],12)
 const f=P.length/3;P.push(...k.P);C.push(...k.C);for(const i of k.I)I.push(f+i)
 return shape(P,C,I)
}
function elephants(scene){
 const old=scene.getObjectByName('C12 入口の装飾');if(!old)return
 const g=elephant(),p=g.attributes.position,n=g.attributes.normal,P=[],N=[],C=[],U=[],I=[]
 const tusk=kit();for(const s of [-1,1])tusk.tube([[1.36,1.32,.21*s],[1.58,1.12,.29*s],[1.84,1.02,.35*s],[2.08,1.06,.37*s],[2.26,1.18,.34*s]],[.062,.058,.048,.034,.010],[1,1,1],9)
 const eyes=kit();for(const s of [-1,1])eyes.lathe(1.34,.335*s,[[.001,1.60,[0,0,0]],[.034,1.63,[0,0,0]],[.001,1.66,[0,0,0]]],8)
 const tg=shape(tusk.P,tusk.C,tusk.I),eg=shape(eyes.P,eyes.C,eyes.I),hg=ears()
 for(const [x,z,c,s,l,b,y,top,tusks]of herd){
  const kx=l/4.32,ky=(top-y)/2.17,kz=b/1.72
  for(const [a,e,tone,q0]of [[p,n,[.75,.475,.262],g],[hg.attributes.position,hg.attributes.normal,[.70,.443,.245],hg],[tg.attributes.position,tg.attributes.normal,[.80,.66,.43],tg],[eg.attributes.position,eg.attributes.normal,[.035,.025,.02],eg]]){if(q0===tg&&!tusks)continue
   const from=P.length/3,index=q0.index.array
   for(let i=0;i<a.count;i++){
    const u=a.getX(i)*kx,h=a.getY(i)*ky,r=a.getZ(i)*kz,nu=e.getX(i)/kx,nr=e.getZ(i)/kz,nh=e.getY(i)/ky,q=Math.hypot(nu,nr,nh)||1
    P.push(x+u*c-r*s,y+h-.05,z+u*s+r*c);N.push((nu*c-nr*s)/q,nh/q,(nu*s+nr*c)/q);const k=a===p?g.attributes.shade.getX(i):q0===hg?hg.attributes.color.getX(i):1;C.push(tone[0]*k,tone[1]*k,tone[2]*k);U.push(a.getY(i)/2.17,a.getX(i))
   }
   for(const i of index)I.push(from+i)
  }
 }
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I)
 old.geometry.dispose();old.geometry=o;old.castShadow=true;old.material.side=T.DoubleSide
 if(old.material.fragmentShader)old.material.fragmentShader=old.material.fragmentShader.replace('result+=power*vec3(1.,.535,.193)*U.y*','result+=power*vec3(1.,.535,.193)*')
 // 継ぎ目と木目。来場者の写真（2025-06-20 晴れ、10-05 曇り）で、木目は上下に走り、継ぎ目は大きな板の境だけ。
 mixin(old.material,'float lambert=sat(dot(n,sun));',`if(base.b<base.r*.44&&base.r>.1){
   /* 大きな曲げ板の継ぎ目と、上下に走る細かい木目 */
   float tall=U.x*2.17,run=U.y*.95+.10*sin(tall*2.2),part=floor(run);
   float far=length(cameraPosition-P),pixel=max(far*.0016,.0045);
   float seam=min(min(abs(tall-.80),abs(tall-.34)),abs(fract(run)-.5)*1.05);
   float tone=fract(sin(dot(vec2(part,step(.80,tall)+step(.34,tall)),vec2(12.99,78.23)))*43758.5),q=P.x*1.3+P.z*.8;
   float ring=texture2D(grain,vec2(tall*.16,q*1.9+tone*3.)).g*.55+texture2D(grain,vec2(tall*.33,q*5.3)).r*.45;
   base*=(.95+.10*tone)*(.70+.60*mix(ring,.5,smoothstep(10.,45.,far)));
   base*=1.-.42*(1.-smoothstep(.0015,.0015+pixel,seam))*min(1.,.006/pixel);
 }
 `)
}
export function thaiYard(scene,light,ground){
 const rings=takeSlabs(scene);if(!rings)return
 const root=new T.Group();root.name='タイ館の前庭';scene.add(root)
 beds(root,rings,light,ground);greens(root,rings,light);ornaments(root,light);elephants(scene)
}
