// ロボット＆モビリティステーションの棟（47群、P14・P15の並び）の外壁。協会の360度実写 Hikari-02（168-1）、Hikari-06（172-2/3）で、
// 店先と西の壁が同じ濃い灰色の細い割り肌の板だと確認した。元の3Dは西と裏が薄茶色だった。
// 形はそのままに、店先を除く三方の壁を貼り替える。東の裏も600-0で同じ板と確認。北の裏だけは写真に写らず、同じと推定。
import * as T from './lib/three.module.min.js'

const A=[262.2,14.2],u=[.9563,.2924],v=[-.2924,.9563],L=36.6,D=26.8
// 168-0（店先）、172-3（西）、600-0（東の裏）のどれでも、床の舗装に対して無彩色かわずかに暖かい灰色。日光の色はT04で直したので、青みは足さない。
const TINT=[1.09,1.07,1.04]
let slab
// 高さ約3.5cm、長さ20〜45cmの横長の板が不ぞろいに並ぶ、2.56×1.12mのくり返し。
function split(){
 if(slab)return slab
 const w=256,h=128,a=new Uint8Array(w*h*4)
 let s=4711
 const r=()=>(s=(s*48271)%2147483647)/2147483647
 for(let y=0;y<h;y+=4){
  let x=Math.floor(r()*40),end=x+w
  while(x<end){
   const n=Math.min(end-x,20+Math.floor(r()*26)),tone=108+30*(r()-.5)+(r()>.9?12:0)
   for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const k=4*((y+j)*w+(x+i)%w),q=tone*(j?1:.80)*(i?1:.88)+5*(r()-.5)
    for(let c=0;c<3;c++)a[k+c]=q*TINT[c];a[k+3]=255
   }
   x+=n
  }
 }
 slab=new T.DataTexture(a,w,h)
 slab.wrapS=slab.wrapT=T.RepeatWrapping
 slab.magFilter=T.LinearFilter;slab.minFilter=T.LinearMipmapLinearFilter
 slab.generateMipmaps=true;slab.anisotropy=8;slab.needsUpdate=true
 return slab
}
// scene を渡すと、離れて見るときの軽い形を同じ色にそろえる。
export function mobilityWalls(meshes,light,scene){
 const name='ロボット＆モビリティステーション 灰色の壁'
 if(meshes.some(m=>m.name===name))return
 const P=[],U=[],V=[],front=[]
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==47)continue
  const label=m.userData.label||''
  if(!scene&&label&&!label.startsWith('3-47'))continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(Math.max(t[0][1],t[1][1],t[2][1])>7.7)continue
   const q=t.map(([x,,z])=>[(x-A[0])*u[0]+(z-A[1])*u[1],(x-A[0])*v[0]+(z-A[1])*v[1]])
   if(!q.every(([a,d])=>a> -.5&&a<L+.5&&d> -.5&&d<D+.5))continue
   const e=t[1].map((n,k)=>n-t[0][k]),f=t[2].map((n,k)=>n-t[0][k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
   if(l<1e-6||Math.abs(y)>.2*l)continue
   const na=(x*u[0]+z*u[1])/l,nd=(x*v[0]+z*v[1])/l
   const side=na<-.9&&q.every(([a])=>Math.abs(a)<.4)||na>.9&&q.every(([a])=>Math.abs(a-L)<.4)
   // 店先の柱の間の壁。168-0・1 では三方と同じ割り肌の石が、軒の下から足元まで張ってある（扉の奥まった面は黒い板のまま）。
   const shop=nd<-.9&&q.every(([,d])=>Math.abs(d-.8)<.25)&&Math.max(t[0][1],t[1][1],t[2][1])<3.7
   if(!side&&!shop&&!(nd>.9&&q.every(([,d])=>Math.abs(d-D)<.4)))continue
   const id=venue?.getX(I[i])||0
   if(shop)front.push(P.length/3,P.length/3+1,P.length/3+2)
   t.forEach((n,k)=>{P.push(...n);U.push((side?q[k][1]:q[k][0])/2.56,n[1]/1.12);V.push(id)})
   cut.push(i)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!P.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 // 軒下は日が当たらないので、日なた向けの青みを抜く。
 if(front.length){
  const near=g.clone(),shade=light.material(0,split(),undefined,false,true,47),out=new Set(front)
  near.setIndex(front);g.setIndex([...g.index.array].filter(i=>!out.has(i)))
  shade.fragmentShader=shade.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;','if(mapped)base=texture2D(tex,U).rgb;')
  const e=new T.Mesh(near,shade);e.name=name+'（店先）';e.userData.group=47
  meshes.push(e);if(scene)scene.add(e)
 }
 const m=new T.Mesh(g,light.material(0,split(),undefined,false,true,47))
 m.name=name;m.userData.group=47
 meshes.push(m);if(scene)scene.add(m)
}
