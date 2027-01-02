// 未来の都市（25-0）の折り重なる白い膜。ぼやけた外壁の写真を外し、同じ折り面に白い膜、折り目の細い黒い目地、際の白い押さえを付ける。
// 協会の360度実写 264-3、270-2・3・4、271-0・4、272-0・1（Kaze-19、25〜27）で、膜の色、折り目ごとの目地と押さえを確かめた。
// 折り面の位置と傾きは元の形のまま。斜めの大きな窓は暗いガラスにする（白い桟は3列、約1.15mごと。Kaze-17・22から）。
// 屋根の白は大阪市の2025年の空中写真から。海側と妻の平らな面は近くの写真がなく、同じ白い膜とした推定。
import * as T from './lib/three.module.min.js'
import {surface} from './wind-street.js'
const NAME='未来の都市 白い膜',WHITE=[.82,.82,.812],PANE=[.15,.18,.225]
const normal=t=>{
 const e=t[1].map((v,k)=>v-t[0][k]),f=t[2].map((v,k)=>v-t[0][k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
 return l<1e-6?null:n.map(v=>v/l)
}
// 膜の昼と夜の色は、歩道側の折れ（wind-street.js）と同じ計算を使う。uv は (-2.5,8) が膜、(0,0) が頂点の色のまま。
const CLOTH=[-2.5,8]
// 遠景の裾は下1.16mが垂直の帯。近景の裾（future-feet.js）と同じ式で、折り面の傾きのまま足元まで伸ばす。
const FX=-685.678,FZ=-562.339,s=-.55374,b=.83269
function foot([x,y,z]){
 const u=b*(x-FX)-s*(z-FZ),d=s*(x-FX)+b*(z-FZ),h=Math.max(0,1.16-y)*.48
 const r=Math.max(0,Math.min(1,1+u*.61))*h*Math.max(0,Math.min(1,(d+26.1)/2)),f=Math.max(0,Math.min(1,1+d*.6))*h*Math.max(0,Math.min(1,(u+24.33)/2))
 return [x+b*r+s*f,y,z-s*r+b*f]
}
export function futureSkin(meshes,light,scene){
 if(meshes.some(m=>m.name===NAME))return
 const P=[],N=[],C=[],V=[],U=[],tris=[]
 for(const mesh of [...meshes]){
  const g=mesh.geometry,p=g?.attributes?.position,I=g?.index?.array,id=g?.attributes?.venue
  if(!p?.array||!id||mesh.isInstancedMesh||mesh.userData.group!==25)continue
  if(!mesh.material.uniforms?.tex?.value&&mesh.name!=='L05 白い外装の裾')continue
  if(!I){
   // 店内を開くときに切り分けられた面。表示の切り替えは店内の側が行うので、面はそのまま、色だけを替える。
   if(id.getX(0)!==110)continue
   const pane=/ガラス/.test(mesh.name),c=[],w=[]
   for(let i=0;i<p.count;i+=3){
    const t=[0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]),n=normal(t)
    // 窓の右脇で、隣の折れの面までガラスに分けられている三角形は白い膜へ戻す。
    const glass=pane&&!t.every(q=>{const v=-(q[0]+685.7)*.5538+(q[2]+562.3)*.8327;return v> -26.2&&v< -23.3})
    const fold=n&&!glass&&n[1]>.2&&n[1]<.86
    for(let k=0;k<3;k++){c.push(...(glass?PANE:WHITE));w.push(...(fold?CLOTH:[0,0]))}
    if(fold)tris.push([t,n])
   }
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(w,2))
   if(!g.attributes.normal)g.computeVertexNormals()
   mesh.material=pane?light.material(5,null,[1,1,1],true):surface(light);continue
  }
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||id.getX(I[i])!==110)continue
   let t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(scene&&t.every(q=>q[1]<1.17))t=t.map(foot)
   const n=normal(t);if(!n)continue
   const fold=n[1]>.2&&n[1]<.86
   for(const q of t){P.push(...q);N.push(...n);C.push(...WHITE);V.push(110);U.push(...(fold?CLOTH:[0,0]))}
   if(fold)tris.push([t,n]);I[i+1]=I[i+2]=I[i];cut++
  }
  if(cut)g.index.needsUpdate=true
 }
 if(!P.length)return
 const strip=(a,b,n,w,shift,out,c)=>{
  const d=b.map((v,k)=>v-a[k]),l=Math.hypot(...d);d.forEach((_,k)=>d[k]/=l)
  const s=[n[1]*d[2]-n[2]*d[1],n[2]*d[0]-n[0]*d[2],n[0]*d[1]-n[1]*d[0]]
  const at=(p,u)=>p.map((v,k)=>v+s[k]*(shift+u*w/2)+n[k]*out),Q=[at(a,-1),at(b,-1),at(b,1),at(a,-1),at(b,1),at(a,1)]
  // 外から見える向きにそろえる。
  const e=Q[1].map((v,k)=>v-Q[0][k]),f=Q[2].map((v,k)=>v-Q[0][k]),z=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]
  for(const q of z>0?Q:[Q[0],Q[2],Q[1],Q[3],Q[5],Q[4]]){P.push(...q);N.push(...n);C.push(...c);V.push(110);U.push(0,0)}
 }
 if(!scene){
  // 折り目。二面が15度以上で折れる、上下に走る辺へ目地と押さえを置く。
  const edges=new Map(),key=q=>q.map(v=>Math.round(v*40)).join()
  for(const [t,n]of tris)for(let k=0;k<3;k++){
   const a=t[k],b=t[(k+1)%3],A=key(a),B=key(b),s=A<B?A+'/'+B:B+'/'+A
   edges.has(s)?edges.get(s).push(n):edges.set(s,Object.assign([n],{a,b}))
  }
  for(const e of edges.values()){
   if(e.length<2)continue
   const [m,n]=e,l=Math.hypot(...e.a.map((v,k)=>v-e.b[k]))
   if(m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>.966||l<.35||Math.abs(e.a[1]-e.b[1])<.35*l)continue
   const w=m.map((v,k)=>v+n[k]),r=Math.hypot(...w);w.forEach((_,k)=>w[k]/=r)
   strip(e.a,e.b,w,.013,0,.045,[.42,.42,.43])
  }
 }
 // 斜めの大きな窓。近景は桟だけ、遠景は暗いガラスも置く。[y, 左のV, 右のV] を下から並べ、U は面の傾きから出す。
 const n=[.767,.389,.510],bar=[.77,.78,.79]
 for(const [rows,step,flat]of [[[[.27,-31.47,-25.56],[.8,-31.38,-25.45],[10.6,-29.35,-23.38]],1.148,true],[[[2.38,-69.95,-64.81],[10.54,-72.22,-67.07]],1.166,false],[[[.1,-69.45,-65.19],[2.3,-69.45,-65.19]],2.2,false]]){
  const u=y=>flat?Math.min(0,-.445*(y-.8)):-.21-.5*Math.max(0,y-2.38),low=rows[0][0],top=rows.at(-1)[0]
  const at=(f,y)=>{let i=0;while(i<rows.length-2&&y>rows[i+1][0])i++;const [a,b]=[rows[i],rows[i+1]],h=(y-a[0])/(b[0]-a[0]),l=a[1]+(b[1]-a[1])*h,r=a[2]+(b[2]-a[2])*h,v=l+(r-l)*f,q=u(y);return [-685.7+q*.8327-v*.5538,y,-562.3+q*.5538+v*.8327]}
  if(!scene&&!flat)continue
  const cuts=rows.map(r=>r[0])
  if(scene)for(let i=1;i<cuts.length;i++){
   const q=[at(0,cuts[i-1]),at(1,cuts[i-1]),at(1,cuts[i]),at(0,cuts[i])].map(p=>p.map((v,k)=>v+n[k]*.12)),z=normal(q),w=z[0]*n[0]+z[1]*n[1]+z[2]*n[2]>0?q:q.reverse()
   for(const k of [0,1,2,0,2,3]){P.push(...w[k]);N.push(...n);C.push(...PANE);V.push(110);U.push(0,0)}
  }
  const out=scene?.16:.07
  for(let i=0;i<4;i++)for(let k=1;k<cuts.length;k++)strip(at(i/3,cuts[k-1]),at(i/3,cuts[k]),n,i%3?.085:.17,0,out,bar)
  const m=Math.round((top-low)/step);for(let i=0;i<=m;i++)strip(at(0,low+(top-low)*i/m),at(1,low+(top-low)*i/m),n,i%m?.085:.17,0,out+.005,bar)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeBoundingSphere()
 const mesh=new T.Mesh(g,surface(light));mesh.name=NAME;mesh.userData.group=25;meshes.push(mesh);if(scene)scene.add(mesh)
}
