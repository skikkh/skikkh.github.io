// 風の広場マーケットプレイスの外壁（26-1 H棟、26-3 物販棟、26-4 G棟）。
// 協会の360度実写 Kaze-72〜77で、壁は約0.18mごとに縦の継ぎ目がある濃い灰色の金属板、軒の裏と先は黒だと確認した。
// 元の形のまま面を貼り替え、近景にだけ高窓・換気口・壁の器具を足す。店先の硝子、建具、店内には触れない。
import * as T from './lib/three.module.min.js'
import {splitWall} from './ext-w-wind-alley.js'
import {windGable} from './ext-wind-gable.js'
import {windFronts} from './ext-wind-fronts.js'

const PITCH=.18
// 棟ごとの原点と向き。u は壁に沿い、v は u から時計回りに直角。
const H={x:-602.88,z:-470.985,a:.55919,b:-.82904},G={x:-629.745,z:-499.57,a:-.55919,b:.82904},S={x:-617.211531,z:-450.541747,a:-.3519297,b:.93602644}
const at=(o,x,z)=>[(x-o.x)*o.a+(z-o.z)*o.b,(x-o.x)*-o.b+(z-o.z)*o.a]
const inside=([u,v],l,r,b,t)=>u>l&&u<r&&v>b&&v<t
// G棟の硝子は南東の面の東側と、北西の店先の下だけ。物販棟は下の窓を見分けられないため、店先より上だけを替える。
function wallOf(x,y,Y,z){
 let q=at(H,x,z)
 if(inside(q,-25.2,26.1,-8.9,10.8))return Y>3.13||q[1]> -7.6||q[0]>17.45
 q=at(G,x,z)
 if(inside(q,-15,10.6,-20.6,18.6))return Y>3.13||q[0]< -6.45||q[1]> -19.9&&q[0]<9.9
 q=at(S,x,z)
 // 北東の壁は店先が無い。窓（高さ2.1〜3.1m）の下の三角形も同じ板にする。上だけだと、斜めに切れた青い面が残る。
 return inside(q,-3,52,-20,8.3)&&(Y>3.13||Y<2.3&&Math.abs(q[1]+15.8-(q[0]-5.9)*.232)<.5)
}
const eaveOf=(x,z)=>inside(at(H,x,z),-24.9,17.8,-11.9,-8.2)||inside(at(G,x,z),-7.1,13.7,-20.6,21.6)||inside(at(S,x,z),-3,52,7.9,13)

let plate
function seams(){
 if(plate)return plate
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){
  const t=i/n,v=t<.05?.66:t<.1?.84:t<.16?1.07:1
  a.set([v*56,v*58,v*62,255],i*4)
 }
 plate=new T.DataTexture(a,n,1)
 plate.wrapS=T.RepeatWrapping
 plate.magFilter=T.LinearFilter
 plate.minFilter=T.LinearMipmapLinearFilter
 plate.generateMipmaps=true
 plate.anisotropy=8
 plate.needsUpdate=true
 return plate
}
function layer(){
 const P=[],C=[],U=[],V=[],J=[]
 return {
  P,
  put(q,rgb,venue,uv){
   const i=P.length/3
   for(const p of q){P.push(...p);C.push(...rgb);V.push(venue);U.push(uv?uv(p):0,.5)}
   for(let k=2;k<q.length;k++)J.push(i,i+k-1,i+k)
  },
  mesh(material,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
   g.setIndex(J);g.computeVertexNormals()
   const m=new T.Mesh(g,material)
   m.name=name;m.userData.group=26
   return m
  }
 }
}
// scene を渡すと、離れて見るときの軽い形を同じ色にそろえる。
export function windShopWalls(meshes,light,scene){
 const name='風の広場の店舗棟 金属板の壁'
 if(meshes.some(m=>m.name===name))return
 const wall=layer(),trim=layer(),edge={}
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==26)continue
  const label=m.userData.label||''
  if(!scene&&label&&label!=='3-26-0')continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   const x=(t[0][0]+t[1][0]+t[2][0])/3,z=(t[0][2]+t[1][2]+t[2][2])/3
   if(x< -656||x> -578||z< -523||z> -399)continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
   if(l<1e-6)continue
   const y=Math.min(t[0][1],t[1][1],t[2][1]),Y=Math.max(t[0][1],t[1][1],t[2][1]),id=venue?.getX(I[i])||0
   if(y>2.55&&Y<3.25&&eaveOf(x,z)){trim.put(t,ny/l<-.5?[.15,.15,.156]:[.2,.2,.206],id);cut.push(i);continue}
   if(Math.abs(ny)>.3*l||!wallOf(x,y,Y,z))continue
   const h=Math.hypot(nx,nz),tx=-nz/h,tz=nx/h
   // 近景だけ、トイレの入口の口を抜く。遠い形は抜かない（中が無いため）。
   for(const part of scene?[t]:splitWall(t))wall.put(part,[1,1,1],id,q=>((q[0]-H.x)*tx+(q[2]-H.z)*tz)/PITCH)
   cut.push(i)
   // 器具を付ける二つの面の実際の傾きを、面の両端から取る。
   for(const [key,o,face]of [['H',H,-8.6],['G',G,-20.3]]){
    for(const q of t){
     const [u,v]=at(o,q[0],q[2])
     if(Math.abs(v-face)>.24||(nx*o.b-nz*o.a)/h<.99)continue
     const w=edge[key]||=[[u,v],[u,v]];w.id=id
     if(u<w[0][0])w[0]=[u,v];if(u>w[1][0])w[1]=[u,v]
    }
   }
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!wall.P.length)return
 if(!scene)for(const [key,o]of [['H',H],['G',G]]){
  const w=edge[key]
  if(!w||w[1][0]-w[0][0]<6)continue
  const v=u=>w[0][1]+(w[1][1]-w[0][1])*(u-w[0][0])/(w[1][0]-w[0][0])
  const pt=(u,y,d)=>{const q=v(u)-d;return [o.x+u*o.a-q*o.b,y,o.z+u*o.b+q*o.a]}
  // 壁の外から見て反時計回り。外は v の負の側。
  const box=(rgb,l,r,b,t,d,e)=>{
   const put=(q,k=1)=>trim.put(q,rgb.map(n=>n*k),w.id)
   put([pt(r,b,e),pt(r,t,e),pt(l,t,e),pt(l,b,e)].reverse())
   put([pt(l,b,d),pt(l,b,e),pt(l,t,e),pt(l,t,d)].reverse(),.9);put([pt(r,b,d),pt(r,b,e),pt(r,t,e),pt(r,t,d)],.9)
   put([pt(l,t,d),pt(l,t,e),pt(r,t,e),pt(r,t,d)].reverse());put([pt(l,b,d),pt(l,b,e),pt(r,b,e),pt(r,b,d)],.6)
  }
  const sash=[.78,.765,.755],blind=[.76,.755,.735]
  const band=(l,r,b,t,n)=>{
   box(blind,l,r,b,t,0,.02)
   for(const y of [b,t-.06])box(sash,l,r,y,y+.06,.02,.07)
   for(let i=0;i<=n;i++){const c=l+(r-l)*i/n,k=i&&i<n?.045:.035;box(sash,Math.max(l,c-k),Math.min(r,c+k),b+.06,t-.06,.02,.07)}
  }
  if(key==='G'){
   band(-12,-7.31,2.12,2.98,5)
   box([.72,.72,.73],-7.2,-7,1.92,2.11,0,.12)
  }else{
   band(23.13,25.34,2.17,2.8,3)
   box([.2,.2,.205],21.5,22.15,2.2,2.87,0,.02)
   for(const y of [2.2,2.82])box(sash,21.5,22.15,y,y+.05,.02,.07)
   for(const u of [21.5,22.1])box(sash,u,u+.05,2.25,2.82,.02,.07)
   for(let i=0;i<11;i++)box([.66,.66,.665],21.55,22.1,2.265+i*.05,2.292+i*.05,.02,.055)
  }
 }
 if(scene)windFronts((q,rgb)=>trim.put(q,rgb,trim.id||0))
 if(!scene&&edge.G)windGable((q,rgb)=>trim.put(q,rgb,edge.G.id))
 for(const m of [wall.mesh(light.material(0,seams(),undefined,false,true,26),name),trim.mesh(light.material(0,null,[1,1,1],true,true,26),'風の広場の店舗棟 軒と建具')]){
  meshes.push(m)
  if(scene)scene.add(m)
 }
}
