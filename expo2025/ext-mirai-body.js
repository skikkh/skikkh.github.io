// 三菱未来館（46-9）の本体。協会の360度実写 East-060〜062 で、半透明の外皮の奥と上に見える本体は明るい木色、
// 元の3Dは紺色で空を映していた。形はそのままに、本体の立つ面だけを貼り替える。外皮、床下、屋根、館内には触れない。
import * as T from './lib/three.module.min.js'

// 色は、実写154とwood.jpの昼の写真（P1199928、晴れ）の、床で割った比 1:.91:.80 に合わせた。
const TIMBER=[.735,.672,.60]
// 離れた形の外皮。元の (.70,.70,.705) は、近くの形より暗く青緑に見えた。近くの形の見え方に合わせた。
const SKIN=[.875,.805,.80]
// 離れて見る形の外皮の、奥ににじむ木の骨。位置は近くで見る形（mother-ribs.js）と同じ18区画と7区画、横材4〜5段。
const BONE=[.80,.72,.69]
const edge=q=>u=>{for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[r,h]=q[i];if(u<=r||i===q.length-1)return b+(h-b)*(u-a)/(r-a)}}
export const skins=[
 {at:(u,d)=>[551.785828-.99230012*u-.12385663*d,-21.944029+.12385663*u-.99230012*d],w:37.66514,n:18,hi:edge([[0,9.39378],[22.01614,10.3779],[37.66514,11.04487]]),lo:edge([[0,1.39629],[1.23524,1.42158],[34.72723,4.809],[37.66514,5.06388]]),rails:[[3.39,0,5],[4.92,0,13],[6.44,0,18],[7.98,0,18],[9.51,8,18]],slope:-.0178},
 {at:(u,d)=>[514.410461+.687526*u-.72616*d,-17.280861+.72616*u+.687526*d],w:15.05,n:7,hi:u=>11.044874-.00301*u,lo:u=>5.063878-.086243*u,rails:[[5.77,0,7],[7.31,0,7],[8.85,0,7]],slope:.017}]
export function frame(P,C,V){
 for(const f of skins){
  // 実際の面より外に出す量。離れた形の面は、測った面から数cmずれている。
  let out=0
  for(let i=0;i<P.length;i+=3){
   const o=f.at(0,0),e=f.at(1,0),g=f.at(0,1),x=P[i]-o[0],z=P[i+2]-o[1],u=x*(e[0]-o[0])+z*(e[1]-o[1]),d=x*(g[0]-o[0])+z*(g[1]-o[1])
   if(u>-.5&&u<f.w+.5&&Math.abs(d)<.5)out=Math.max(out,d)
  }
  out+=.04
  const id=V[0]||0,quad=(a,b,y)=>{ // y: 左下、右下、右上、左上
   const q=[[a,y[0]],[b,y[1]],[b,y[2]],[a,y[3]]].map(([u,h])=>{const [x,z]=f.at(u,out);return [x,h,z]})
   for(const k of [0,1,2,0,2,3]){P.push(...q[k]);C.push(...BONE);V.push(id)}
  }
  const bay=f.w/f.n
  for(let j=0;j<=f.n;j++){const a=Math.max(0,j*bay-.077),b=Math.min(f.w,j*bay+.077);quad(a,b,[f.lo(a)+.15,f.lo(b)+.15,f.hi(b)-.14,f.hi(a)-.14])}
  for(const [y,s,e] of f.rails)quad(s*bay,e*bay,[y+f.slope*s*bay-.057,y+f.slope*e*bay-.057,y+f.slope*e*bay+.057,y+f.slope*s*bay+.057])
 }
}
// scene を渡すと、離れて見るときの軽い形を直す。軽い形には外皮が別にないため、外皮の面は半透明板の色にする。
export function miraiBody(meshes,light,scene){
 const name='E05 本体の木色の壁'
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[]
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==46||!scene&&m.userData.label!=='3-46-0')continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   const x=(t[0][0]+t[1][0]+t[2][0])/3,z=(t[0][2]+t[1][2]+t[2][2])/3
   if(x<514||x>578.2||z< -22.4||z>10.6||Math.max(t[0][1],t[1][1],t[2][1])<2.1)continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
   if(l<1e-6||Math.abs(ny)>.3*l)continue
   // 本体は約20度、外皮は約-7度と45度を向く。隣の店舗（約50度）は選ばない。
   const turn=Math.atan2(nx,-nz)*180/Math.PI,off=a=>Math.abs((turn-a+495)%90-45)
   const body=off(20)<4&&x>524&&x<575&&z> -19.6&&z<7.6
   const skin=Math.abs(turn+7)<4||Math.abs(turn-173)<4||x<551&&off(46.5)<2.5
   if(!body&&!skin)continue
   const rgb=body||!scene?TIMBER:SKIN,id=venue?.getX(I[i])||0
   for(const q of t){P.push(...q);C.push(...rgb);V.push(id)}
   cut.push(i)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!P.length)return
 if(scene)frame(P,C,V)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,46))
 m.name=name;m.userData.group=46
 meshes.push(m)
 if(scene)scene.add(m)
}
