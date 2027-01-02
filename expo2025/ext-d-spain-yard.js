// スペイン館の前庭。舗装の中の二つの草の植え床、銀色の旗竿3本と垂れた旗。
// 植え床の輪郭は大阪市の2025年の空中写真（1画素約0.4m）、草の姿と旗竿は協会の360度実写 487-1、486-1。
// 旗は487-1の撮影時に揚がっていた3枚。左端は黄と赤の縞で、旗の名は未確認。株の位置と草の種類は近似。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {floorShape} from './ext-d-hill-rest.js'
import {tuft,within,near} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
const beds=[
 [[-43.6,-294.7],[-35.5,-296],[-34.7,-288.4],[-36.3,-288.3],[-36.6,-292.9],[-43.2,-292]],
 [[-67.7,-290],[-59.3,-291.8],[-59.5,-288.3],[-64.8,-287.7],[-64.1,-286],[-65.7,-285.6]]]
function grass(root,light,ground){
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    vec2 bark=mat2(.829,.559,-.559,.829)*P.xz;
    base=vec3(.250,.192,.158)*(.72+.42*texture2D(grain,bark*2.3).g+.22*texture2D(grain,bark*.31).b);`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 let seed=90217;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const lists=[[],[],[],[]]
 beds.forEach((ring,b)=>{
  const g=floorShape(ring,ground,.6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.006)
  const o=new T.Mesh(g,m);o.name='スペイン館前・植え床の土 '+(b+1);root.add(o)
  const X=ring.map(q=>q[0]),Z=ring.map(q=>q[1])
  for(let z=Math.min(...Z);z<Math.max(...Z);z+=.36)for(let x=Math.min(...X);x<Math.max(...X);x+=.36){
   const a=x+(r()-.5)*.3,c=z+(r()-.5)*.3,k=r(),patch=.5+.5*Math.sin(a*1.1+c*.7)*Math.cos(c*1.7-a*.4)
   if(!within(ring,a,c)||near(ring,a,c)<.16||k>.80)continue
   const kind=k<.36?(patch>.45?0:1):k<.60?(patch>.62?2:1):k<.75?0:3
   lists[kind].push([a,c,[.36,.27,.30,.24][kind]*(.8+.5*r()),[.66,.38,.74,.40][kind]*(.75+.5*r()),r()*6.283])
  }
 })
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 const shapes=(...q)=>[0,1,2].map(lod=>tuft(...q,undefined,lod)),kinds=[['明るい緑の草',shapes(701,46,.020,1,[[.27,.41,.12],[.35,.48,.17],[.40,.47,.19]])],['濃い緑の株',shapes(702,40,.036,1,[[.17,.27,.11],[.22,.34,.14],[.28,.37,.17]])],
  ['枯れ色の穂の草',shapes(703,44,.013,.8,[[.52,.44,.27],[.45,.42,.25],[.36,.40,.19]])],['銀色がかった葉',shapes(704,32,.034,.9,[[.38,.43,.32],[.44,.48,.38],[.31,.38,.26]])]]
 kinds.forEach(([name,shape],k)=>{field(root,'スペイン館前・'+name,shape,leaf,lists[k],([x,z,w,h,a],t)=>t.compose(at.set(x,ground(x,z),z),Q.setFromAxisAngle(up,a),size.set(w*1.5,h*1.35,w*1.5)),240)})
}
// 旗竿3本。位置は協会の360度実写 662 と 664 の方位の交点。
function poles(scene,root,light,ground){
 // 元の細い竿（0.2〜0.3m横にある）は畳む。二重に立つのを防ぐ
 const old=scene.children.find(m=>m.userData.group===207),p=old?.geometry?.attributes.position,I=old?.geometry?.index?.array,near=i=>[[-37.75,-296.5],[-39.24,-296.26],[-40.72,-295.98]].some(([x,z])=>Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.3)
 if(I){for(let t=0;t<I.length;t+=3)if(near(I[t])&&near(I[t+1])&&near(I[t+2])&&Math.max(p.getY(I[t]),p.getY(I[t+1]),p.getY(I[t+2]))>.2)I[t+1]=I[t+2]=I[t];old.geometry.index.needsUpdate=true}
 const found=[[-37.64,-296.41],[-39.13,-296.21],[-40.60,-295.95]].map(([x,z])=>({x,z,n:1,y:9.75}))
 const metal=light.material(9,null,[.78,.79,.80]),cloth=light.material(9,null,[1,1,1],true);cloth.side=T.DoubleSide
 const red=[.60,.055,.05],yellow=[.88,.60,.06],blue=[.025,.055,.26]
 // 東の旗は、実写 662・664 で青い布。紋は読めないので描かない（前は縞の旗にしていた）
 const plain=[.030,.150,.360],flags=[()=>plain,(u,v)=>v<.25||v>.75?red:yellow,(u,v)=>{const a=Math.atan2((v-.5),(u-.5)*1.5),d=Math.hypot(v-.5,(u-.5)*1.5);return Math.abs(d-.32)<.05&&Math.cos(a*12)>.45?yellow:blue}]
 found.sort((a,b)=>b.x/b.n-a.x/a.n).slice(0,3).forEach((q,k)=>{
  const x=q.x/q.n,z=q.z/q.n,b=ground(x,z),h=q.y-b
  const add=(geo,y)=>{const o=new T.Mesh(geo,metal);o.position.set(x,y,z);o.name='スペイン館前の旗竿';o.castShadow=true;root.add(o)}
  add(new T.CylinderGeometry(.052,.082,h,18),b+h/2);add(new T.CylinderGeometry(.17,.17,.035,24),b+.017);add(new T.CylinderGeometry(.10,.115,.07,24),b+.065);add(new T.CylinderGeometry(.075,.115,.022,20),q.y+.044);add(new T.CylinderGeometry(.115,.085,.033,20),q.y+.016);add(new T.CylinderGeometry(.088,.088,.03,16),q.y-2.20)
  // 風のない時の垂れた旗
  const P=[],C=[],I=[],n=30,m=22,H=2.0,L=3.0
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=i/n,v=j/m,fold=Math.sin(u*15+v*1.3+k)*.075*(.35+u)+.02*Math.sin(v*9+u*5),reach=.06+.20*Math.sin(Math.min(1,u*1.6)*1.57)*(1-.35*v)+.05*Math.sin(u*9+k*2)
   P.push(x-reach*.92-fold*.38,q.y-.18-v*H*(1-.28*u)-u*L*.92*(1-.40*v),z+reach*.38-fold*.92);C.push(...flags[k](u,v))
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;I.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(P,3));f.setAttribute('color',new T.Float32BufferAttribute(C,3));f.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));f.setIndex(I);f.computeVertexNormals()
  const o=new T.Mesh(f,cloth);o.name='スペイン館前の垂れた旗 '+(k+1);o.castShadow=true;root.add(o)
 })
}
export function spainYard(scene,light,ground){
 const root=new T.Group();root.name='スペイン館の前庭';scene.add(root)
 grass(root,light,ground);poles(scene,root,light,ground)
}
