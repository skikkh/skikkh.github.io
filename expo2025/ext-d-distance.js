// 離れた時だけ粗い形に替える（区域D）。近くの形、位置、色は変えない。
// 粗い形は、頂点を step（m）の升ごとに1点へ寄せて、つぶれた面と重なった面を捨てて作る。面の色は元の面の平均。
import * as T from './lib/three.module.min.js'
export function coarse(g,step){
 const p=g.attributes.position,c=g.attributes.color,o3=g.attributes.normal,ix=g.index?.array,n=ix?ix.length:p.count,id=new Int32Array(p.count),cell=new Map(),sum=[]
 for(let i=0;i<p.count;i++){
  const k=Math.round(p.getX(i)/step)+','+Math.round(p.getY(i)/step)+','+Math.round(p.getZ(i)/step);let j=cell.get(k)
  if(j===undefined){cell.set(k,j=sum.length);sum.push([0,0,0,0])}
  const s=sum[j];s[0]+=p.getX(i);s[1]+=p.getY(i);s[2]+=p.getZ(i);s[3]++;id[i]=j
 }
 const P=[],N=[],C=[],seen=new Set(),q=[0,0,0]
 for(let i=0;i<n;i+=3){
  const v=[0,1,2].map(k=>ix?ix[i+k]:i+k),t=v.map(e=>id[e])
  if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue
  const low=t.indexOf(Math.min(...t)),key=t[low]+','+t[(low+1)%3]+','+t[(low+2)%3];if(seen.has(key))continue;seen.add(key)
  const w=t.map(e=>sum[e].slice(0,3).map(x=>x/sum[e][3])),a=w[1].map((x,k)=>x-w[0][k]),b=w[2].map((x,k)=>x-w[0][k])
  let m=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let l=Math.hypot(...m);if(l<1e-6)continue
  // 面の表の向きは元の形の向きに合わせる（頂点の並びと向きが逆の面を持つ部品がある）
  if(o3&&m[0]*(o3.getX(v[0])+o3.getX(v[1])+o3.getX(v[2]))+m[1]*(o3.getY(v[0])+o3.getY(v[1])+o3.getY(v[2]))+m[2]*(o3.getZ(v[0])+o3.getZ(v[1])+o3.getZ(v[2]))<0)l=-l
  if(c)for(let k=0;k<3;k++)q[k]=(c.array[v[0]*c.itemSize+k]+c.array[v[1]*c.itemSize+k]+c.array[v[2]*c.itemSize+k])/3
  for(const e of w){P.push(...e);N.push(m[0]/l,m[1]/l,m[2]/l);C.push(...q)}
 }
 const o=new T.BufferGeometry();for(const [k,e]of [['position',P],['normal',N],['color',C]])o.setAttribute(k,new T.Float32BufferAttribute(e,3))
 o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));o.computeBoundingSphere();return o
}
// items は {o:形, r:替える距離, step:升}。step が無ければ離れると描かない。距離は形の外接球の表面から測る。
export function farCut(scene,items){
 const eye=new T.Vector3(),at=new T.Vector3(),before=scene.onBeforeRender
 for(const e of items){
  if(e.o.isInstancedMesh)e.o.computeBoundingSphere();else e.o.geometry.computeBoundingSphere()
  const s=e.o.isInstancedMesh?e.o.boundingSphere:e.o.geometry.boundingSphere;e.o.updateWorldMatrix(true,false)
  e.c=at.copy(s.center).applyMatrix4(e.o.matrixWorld).toArray();e.s=s.radius;e.near=e.o.geometry;if(e.step)e.far=coarse(e.near,e.step);e.on=true
 }
 scene.onBeforeRender=function(renderer,root,camera,target){
  before.call(this,renderer,root,camera,target)
  if(!camera.isPerspectiveCamera)return
  eye.setFromMatrixPosition(camera.matrixWorld)
  for(const e of items){
   const on=Math.hypot(eye.x-e.c[0],eye.y-e.c[1],eye.z-e.c[2])-e.s<e.r+(e.on?4:0)
   if(on===e.on)continue
   e.on=on;if(e.far)e.o.geometry=on?e.near:e.far;else e.o.visible=on
  }
 }
}
// [形の名前, 替える距離, 升]。瓦の屋根と木彫りの象は、粗くすると瓦の並びと色が変わって見えたので入れない
const rows=[['タイ館前庭・結び目の像と鳥かご形の飾り',150,.12],['タイ館の東の植え込み・縁と野菜形の飾り',150,.16],
 ['タイ館前の舞台・飾り綱と照明の塔',150,.12],['森の西の事務棟・窓枠と配管',200,.22],['森の北東の事務棟・窓枠と配管',200,.22]]
export function trimFar(scene){
 const items=[];for(const [name,r,step]of rows){const o=scene.getObjectByName(name);if(o?.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position.array)items.push({o,r,step});else console.warn('遠い形を作れない',name)}
 farCut(scene,items);return items
}
