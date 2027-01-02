// 北の店舗棟（1-1）と、リング北のサービス施設・診療所（1-4）の、縦の折り目の黒い金属板。
// 近景の形は service-north.js、visitor-ring-north.js、ext-ring-markets.js のまま、材質だけを共通の金属板（ext-w-metal.js）へ替える。
// 折り目の間隔は、協会の360度実写の元の細かさの画像で数えた。690-0は幅1.62mの窓を物差しに0.144m、694-0は長さ14.7mの壁に約100山で0.147m。
import {metalMaterial,metalSheet,finish} from './ext-w-metal.js'
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
const PITCH=.147,RIB=[.172,.160,.160],SHAPE={pitch:PITCH,depth:.014,mouth:.225,floor:.175}
// 名前、軒裏の高さと出（軒の下の壁だけ陰にする向きを n で持つ）
const kits=[['北サービス施設 折板',[2.97,.9],[-.28703,.95792]],['リング北診療所 折板',[2.912,1.394],[.95792,.28703]]]
export function northMetal(meshes,light){
 let done=0
 for(const [name,eave,f]of kits)for(const m of meshes){
  if(m.name!==name)continue
  const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,N=p.count,uv=new Float32Array(N*2),col=new Float32Array(N*3)
  for(let i=0;i<N;i+=3){
   const x=n.getX(i),z=n.getZ(i),l=Math.hypot(x,z)||1
   const low=Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<eave[0]+.02&&(x*f[0]+z*f[1])/l>.9
   for(let k=i;k<i+3;k++){uv[2*k]=(p.getX(k)*z/l-p.getZ(k)*x/l)/PITCH;uv[2*k+1]=finish.rib+(low?.2:0);col.set(RIB,3*k)}
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3))
  m.material=metalMaterial(light,{...SHAPE,eave});done++
 }
 const clad=meshes.find(m=>m.name==='リングサイドの外壁 1 縦波')
 if(clad){
  const g=clad.geometry,u=g.attributes.uv,c=g.attributes.color
  // 元は三角形ごとに波の向きを取っていて、長い壁で波がずれた。壁の向きを棟の二方向にそろえて測り直す。
  const p=g.attributes.position,I=g.index.array,C=.95794036,S=.28696737
  for(let i=0;i<I.length;i+=3){
   const [a,b,d]=[I[i],I[i+1],I[i+2]],e=[p.getX(b)-p.getX(a),p.getY(b)-p.getY(a),p.getZ(b)-p.getZ(a)],f=[p.getX(d)-p.getX(a),p.getY(d)-p.getY(a),p.getZ(d)-p.getZ(a)]
   const x=e[1]*f[2]-e[2]*f[1],z=e[0]*f[1]-e[1]*f[0],nu=x*C+z*S,nv=z*C-x*S,along=Math.abs(nv)>Math.abs(nu)
   for(const k of [a,b,d]){
    const X=p.getX(k),Z=p.getZ(k),q=along?(X*C+Z*S)*Math.sign(nv):-(Z*C-X*S)*Math.sign(nu)
    u.setXY(k,q/PITCH,finish.rib);c.setXYZ(k,...RIB)
   }
  }
  clad.material=metalMaterial(light,SHAPE);done++
  // 写真で足元が見える二つの壁の、白いコンクリートの基礎と、板の下端との間の暗いすき間（694-0、692-1）。
  const walls=[[[117.9,-324.8],[132,-320.6]],[[252.3,-299.8],[244.2,-272.7]]]
  for(const [[a,b],[x,z]]of walls){
   const l=Math.hypot(x-a,z-b),s=(x-a)/l,t=(z-b)/l,k=metalSheet((q,v)=>[a+s*q-t*v,b+t*q+s*v],{pitch:PITCH})
   k.box([.47,.47,.46],finish.stone,0,l,-.02,.15,-.05,.035);k.box([.012,.012,.014],finish.stone,0,l,.15,.18,-.05,.004)
   const m=k.mesh(clad.material,'北の店舗棟 基礎');m.userData.group=1;meshes.push(m)
  }
 }
 if(done!==3)console.error('E08 金属板の差し替え',done,'/ 3')
}
// 離れて見る形と、外形だけの近景。写真のままの立つ面のうち、店舗棟の裏・両端・店先の上の幕板と、サービス施設棟の四面を同じ金属板へ替える。
// 店舗棟の店先の硝子の並び（下の3m）は、開口ごとの照合が済んでいないため元のまま残す。
const MARKET=[182.858,-305.846,.95794036,.28696737],HALL=[241.42,-249.06,.95792,.28703]
export function northMetalFar(meshes,light,scene){
 const P=[],C=[],U=[],J=[];let own=0;const undo=[]
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==1||!m.material.uniforms?.mapped?.value)continue
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(t.some(q=>q[0]<115||q[0]>285||q[2]>-238||q[2]<-341||q[1]>5.4))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],h=Math.hypot(x,z),low=Math.min(t[0][1],t[1][1],t[2][1])
   if(h<1e-7||Math.abs(y)>.2*h)continue
   const at=([X,,Z],o)=>[(X-o[0])*o[2]+(Z-o[1])*o[3],(Z-o[1])*o[2]-(X-o[0])*o[3]]
   const inside=(o,l,r,b,f)=>t.every(q=>{const [u,v]=at(q,o);return u>l&&u<r&&v>b&&v<f})
   const hall=inside(HALL,-.4,30,-48.3,1.3),market=!hall&&inside(MARKET,-69,69,-15.7,15.9)
   if(!hall&&!market)continue
   // 面ごとのわずかな傾きで波がずれないよう、棟の二方向にそろえる。
   const along=x*MARKET[2]+z*MARKET[3],over=z*MARKET[2]-x*MARKET[3],flat=Math.abs(over)>Math.abs(along)
   const nx=flat?-MARKET[3]*Math.sign(over):MARKET[2]*Math.sign(along),nz=flat?MARKET[2]*Math.sign(over):MARKET[3]*Math.sign(along),front=-nx*MARKET[3]+nz*MARKET[2]
   if(market&&front>.7&&low<2.9)continue
   const o=P.length/3
   for(const q of t){P.push(...q);C.push(...RIB);U.push((q[0]*nz-q[2]*nx)/PITCH,finish.rib)}
   J.push(o,o+1,o+2);undo.push([g,i,I[i+1],I[i+2]]);I[i+1]=I[i+2]=I[i];cut++
  }
  if(cut){g.index.needsUpdate=true;own+=cut}
 }
 if(own<60){for(const [g,i,a,b]of undo){g.index.array[i+1]=a;g.index.array[i+2]=b;g.index.needsUpdate=true}console.error('E08 離れて見る形の壁が見つからない '+own);return}
 // サービス施設棟の窓と扉。位置は近景（service-north.js）と同じ。
 const pane=(o,l,r,b,t,c)=>{
  const i=P.length/3,q=(u,y)=>[o[0]+u*o[2]-.03*o[3],y,o[1]+u*o[3]+.03*o[2]]
  for(const v of [q(l,b),q(r,b),q(r,t),q(l,t)]){P.push(...v);C.push(...c);U.push(0,finish.paint)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const west=[241.42,-249.06,-.28703,.95792],glass=[.03,.034,.04]
 for(const u of [-11.246,-9.371,-7.496,-5.621,-3.746,-16.88])pane(west,u,u+1.62,.912,2.604,glass)
 for(const [l,r]of [[4.035,5.665],[11.68,13.295],[13.555,15.17]])pane(HALL,l,r,.912,2.604,glass)
 pane(HALL,7.8,8.89,.02,2.2,[.19,.18,.18])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,metalMaterial(light,{...SHAPE,eave:[0,0]}));m.name='北の店舗棟 離れて見る金属板';m.userData.group=1;meshes.push(m);if(scene)scene.add(m)
}
shells.push(['1',northMetalFar])
