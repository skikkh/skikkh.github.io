// いのちのあかし（棟50-0 森の集会所）の北の入口前にある、円い植え込みの島。低木と細葉の草。
// 道の縁の割石と、島に咲く白い詰草の花も置く。石の帯は来場者の写真（2025年9月、南から見下ろした1枚）で、位置は空中写真の植え床の縁。
// 根拠: 会場の空中写真（中心 X-35.7、Z-31.7、東西3.1m、南北2.8m）と、来場者の写真（2025年8月）。株の並びは近似、種類は未確認。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
// 石の帯の折れ線（会場座標m）。西の植え床の東の縁と、建物の南西の角にある植え床の南の縁
const edges=[[[-41.6,3.4],[-41.4,.4],[-40.7,-1.8],[-39.3,-3.7]],[[-37.6,-6.0],[-36.6,-5.35],[-34.9,-5.2]]]
export const isle=[-35.7,-31.7,1.55,1.4]
export function dialogueIsle(scene,light){
 let s=50031;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,[X,Z,A,B]=isle
 const rows=(n,edge,make)=>Array.from({length:n},(_,i)=>{const a=i*2.39996,d=edge*Math.sqrt((i+.5)/n);return [X+A*d*Math.cos(a)+.08*(r()-.5),Z+B*d*Math.sin(a)+.08*(r()-.5),...make(d)]})
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 const put=(name,geo,list)=>{
  const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([x,z,w,h],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,-.02,z),q.setFromAxisAngle(up,i*2.4),new T.Vector3(w,h,w))))
  mesh.name=name;mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;scene.add(mesh)
 }
 // 縁は丈の低い草、内側は膝の高さの低木。
 put('いのちのあかしの島の低木',shrubTuft(0),rows(22,.72,d=>[.26+.08*r(),.62-.22*d+.12*r()]))
 put('いのちのあかしの島の草',longTuft(false),rows(120,.98,()=>[.34+.1*r(),.24+.12*r()]))
 // 割石と花は一つの網にまとめる
 const P=[],C=[],add=(geo,x,y,z,a,b,c,turn,tone)=>{const p=geo.attributes.position,cs=Math.cos(turn),sn=Math.sin(turn),jag=new Map()
  for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),k=jag.get(key)||jag.set(key,.78+.4*r()).get(key),u=p.getX(i)*a*k,v=p.getZ(i)*c*k;P.push(x+u*cs-v*sn,y+p.getY(i)*b*k,z+u*sn+v*cs);C.push(...tone)}}
 const rock=new T.IcosahedronGeometry(1,0),ball=new T.OctahedronGeometry(1,0)
 for(const line of edges)for(let i=0;i+1<line.length;i++){const [a,b]=line[i],[c,d]=line[i+1],L=Math.hypot(c-a,d-b),nx=(d-b)/L,nz=(a-c)/L
  for(let t=0;t<L;t+=.13+.09*r())for(let j=0;j<2;j++){const w=.07+.075*r(),o=(j-.5)*.2+.1*(r()-.5),g=.40+.17*r(),x=a+(c-a)*t/L+nx*o,z=b+(d-b)*t/L+nz*o;add(rock,x,w*.35,z,w*1.25,w*.8,w,r()*6.28,[g,g*1.005,g*1.01])}}
 for(let i=0;i<46;i++){const a=Math.PI*(1.02+1.05*r()),d=.35+.5*r();add(ball,X+A*d*Math.cos(a),.58-.30*d+.1*r(),Z+B*d*Math.sin(a),.021,.018,.021,r()*3,[.80,.81,.76])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals()
 const m2=new T.Mesh(g,light.material(17,null,[1,1,1],true));m2.name='いのちのあかしの庭の割石と花';m2.castShadow=m2.receiveShadow=true;m2.matrixAutoUpdate=false;scene.add(m2)
}
