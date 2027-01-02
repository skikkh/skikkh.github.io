// 水辺の北にある白い波板屋根の2棟（88群など）を囲む、黒に近いアスファルト。
// 大阪市の2025年の空中写真では、通りの骨材舗装 (155,169,175) に対して (50,55,65) 前後と、はっきり暗い。範囲の誤差は約1m。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const yard=[[-144.5,96.6],[-139,97.3],[-106,106.6],[-104.4,107],[-104,143.8],[-146.9,131.5],[-153.8,128.8],[-150.8,120.4],[-146.9,106.5]]
// 棟の足元。館内の床に重ねない。
const halls=[[[-145.6,109.6],[-107.4,120.7],[-111,136.4],[-149.8,123]],[[-137,98.7],[-107.2,107.6],[-109.5,115.5],[-139.5,107.2]]]
export function southYard(scene,light,ground){
 const v=r=>r.map(p=>new T.Vector2(...p)),all=[yard,...halls].flat(),P=[],U=[],C=[],J=[]
 const put=(x,z,k)=>{P.push(x,ground(x,z)+.008,z);U.push(11+x*.001,z);C.push(...k);return P.length/3-1}
 // 地面の起伏に沿うよう、約3m以下の三角形に分ける。
 const cut=(a,b,c,n)=>{
  const l=[[a,b],[b,c],[c,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])),i=l.indexOf(Math.max(...l))
  if(n&&l[i]>3){const [p,q,r]=[[a,b,c],[b,c,a],[c,a,b]][i],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];cut(p,m,r,n-1);cut(m,q,r,n-1);return}
  const up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]),t=[.269,.280,.291]
  J.push(...(up>0?[a,b,c]:[a,c,b]).map(p=>put(...p,t)))
 }
 for(const f of T.ShapeUtils.triangulateShape(v(yard),halls.map(v)))cut(...f.map(i=>all[i]),9)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float roadFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;
    float roadStain=.6*texture2D(grain,turned*.0231).g+.4*texture2D(grain,turned.yx*.0587).r-.47;
    base*=1.+(1.-roadFar)*(.05*(grit-.548)+(.20*(noise2(P.xz*83.)-.5)+.12*(noise2(turned*37.)-.5))*(1.-smoothstep(.006,.03,fwidth(P.x)+fwidth(P.z))))+.24*roadStain;`)
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const road=new T.Mesh(g,m);road.name='水辺の北の棟を囲むアスファルト';scene.add(road)
}
