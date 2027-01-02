// Better Co-Being（49-0、館の番号76）の丘。斜面は落ち葉の混じる土と下草、中央は白っぽい砂利、低い台は白い塗装。
// 根拠: 建築の紹介記事の完成時の写真（designboom 2025-06-04、地上2枚と真上4枚。真上は開幕前の冬）。葉の色は会場の夏の緑にそろえた。
import * as T from './lib/three.module.min.js'
import {applySkin} from './ext-g-skins.js'
import {turfTuft,longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
const label='3-49-0',key='texture2D(tex,U).rgb'
const near=(r,g,b,w)=>`distance(${key},vec3(${[r,g,b].map(v=>(v/255).toFixed(4)).join(',')}))<${w}`
const skin={scale:.1,venues:[76],plane:'P.xz',areas:[
 [`${key}.g-${key}.r>-.02&&${key}.g-${key}.b>.10`,'forest',[[.40,.34,.255],[.27,.34,.155]],.02],
 [`${near(163,155,135,'.07')}`,'gravel',[[.60,.605,.62]],.03],
 [`${near(141,133,116,'.07')}`,'gravel',[[.60,.605,.62]],.03],
 [`${near(226,232,235,'.035')}`,'paint',[[.80,.82,.83]],.14],
 [`${near(239,239,239,'.05')}`,'paint',[[.84,.845,.85]],.14],
 [`${near(107,80,42,'.07')}`,'paint',[[.42,.315,.165]],.1],
 [`${near(222,222,222,'.05')}`,'paint',[[.80,.81,.82]],.16]]}
// 斜面の画像の範囲（緑の四角3つ、画像の幅を1とした割合）
const slope=[[.209,.858,.287,1],[.294,.784,.368,.892],[.416,.924,.475,1]]
// 草の生える所（ext-g-skins.js の skinTurfAt と同じ式）。草の束を、塗りの草の所へ集める
const turfAt=(x,z)=>.95+Math.sin(.83*x+1.7*Math.sin(.57*z+1))+Math.sin(1.07*z+1.9*Math.sin(.66*x+2))+.7*Math.sin(2.3*x+1.4*z+1.6*Math.sin(1.9*z-.8*x))+.5*Math.sin(4.1*z-2.9*x+1.4*Math.sin(3.7*x))
export function coBeingNear(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label===label);if(!base)return
 applySkin(meshes,label,skin)
 // 下草。短い草、丈のある草の株、低木を斜面の面積に応じて立てる。株ごとの位置と数は推定。
 const g=base.geometry,p=g.attributes.position,u=g.attributes.uv,h=g.attributes.venue,I=g.index.array,o=base.position
 let s=4979;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const kinds=[['短い下草',turfTuft(9),mobile?8:22,()=>[.30,.08+.15*r()*r()],[.95,.80,1.10]],['丈のある下草',longTuft(false,true),mobile?.5:1.5,()=>[.20+.12*r(),.22+.24*r()],[1,1,1]],['低木',shrubTuft(0),mobile?.05:.10,()=>[.28+.22*r(),.35+.40*r()],[1,1,1]]].map(k=>({k,list:[],rest:0}))
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3()
 for(let i=0;i<I.length;i+=3){
  const [a,b,c]=[I[i],I[i+1],I[i+2]];if(a===b||h&&Math.round(h.getX(a))!==76)continue
  const x=(u.getX(a)+u.getX(b)+u.getX(c))/3,y=(u.getY(a)+u.getY(b)+u.getY(c))/3
  if(!slope.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]))continue
  A.fromBufferAttribute(p,a);B.fromBufferAttribute(p,b);C.fromBufferAttribute(p,c)
  N.crossVectors(B.clone().sub(A),C.clone().sub(A));const area=N.length()/2;if(area<1e-5||N.y<.5*2*area)continue
  for(const e of kinds){e.rest+=area*e.k[2];while(e.rest>=1){e.rest--;let v=r(),w=r();if(v+w>1){v=1-v;w=1-w}
   const X=A.x+(B.x-A.x)*v+(C.x-A.x)*w+o.x,Y=A.y+(B.y-A.y)*v+(C.y-A.y)*w+o.y,Z=A.z+(B.z-A.z)*v+(C.z-A.z)*w+o.z
   if(e.k[0]!=='低木'&&turfAt(X+.37*Y,Z+.21*Y)<0&&r()>.12)continue
   e.list.push([X,Y,Z,...e.k[3](),r()*6.283])}}
 }
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(const {k:[name,geo,,,tint],list} of kinds){
  if(!list.length)throw Error('Better Co-Beingの斜面が見つかりません')
  const mat=light.material(5,null,tint,true);mat.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([x,y,z,w,t,a],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y-.02,z),q.setFromAxisAngle(up,a),new T.Vector3(w,t,w))))
  mesh.name='Better Co-Beingの'+name;mesh.userData.group=49;mesh.computeBoundingSphere();meshes.push(mesh)
 }
}
