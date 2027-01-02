// 海側の休憩所と円形の広場の間の通路にある、草の島の地面。縁を赤茶の木片が囲む。草と若木は ext-wind-beds.js の「海側の島」が受け持つ。
// 輪郭は大阪市の2025年の空中写真（誤差0.3m前後）、木片の幅と盛り上がりは協会の360度実写 311-0・4 と 282-2・3 から。
// ごみ箱、消火用具、日よけは、それぞれの担当の部品で北西側に並ぶ。ここでは作らない。
import * as T from './lib/three.module.min.js'
import {turf} from './arena-back-finish.js'
const C=[-772,-484]
const rim=[[-769.33,-488.17],[-768.73,-487.17],[-768.73,-485.33],[-769.27,-483.33],[-769.83,-481.83],[-771.5,-480.93],[-773.17,-480.33],[-774.67,-479.53],[-775.57,-479.93],[-775.4,-481.33],[-774.6,-482.27],[-773.73,-481.73],[-772.93,-481.33],[-772,-482.83],[-771,-484.33],[-770.4,-485.33],[-771.47,-486.17],[-770.67,-487.67]].map(([x,z])=>[x-C[0],z-C[1]])
function smooth(p,n){
  const o=[],m=p.length
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){
    const t=k/n,[a,b,c,d]=[p[(i+m-1)%m],p[i],p[(i+1)%m],p[(i+2)%m]]
    o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
  }
  return o
}
export function seaIsland(scene,light,ground,mobile){
  const root=new T.Group();root.name='海側の通路の植え込みの島';scene.add(root)
  const line=smooth(rim,4),m=line.length,base=ground(...C)
  // 内側へ d だけ寄せた輪郭。
  const inset=d=>line.map((p,i)=>{const a=line[(i+m-1)%m],b=line[(i+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d]})
  const shape=(rows,tone,cap)=>{
    const P=[],K=[],I=[]
    for(const [q,y]of rows)for(const [x,z]of q){P.push(x+C[0],base+y,z+C[1]);K.push(...tone)}
    for(let j=1;j<rows.length;j++)for(let i=0;i<m;i++){const a=(j-1)*m+i,b=(j-1)*m+(i+1)%m,c=j*m+(i+1)%m,d=j*m+i;I.push(a,b,c,a,c,d)}
    if(cap){const o=(rows.length-1)*m;for(const [a,b,c]of T.ShapeUtils.triangulateShape(rows.at(-1)[0].map(p=>new T.Vector2(...p)),[]))I.push(o+a,o+b,o+c)}
    // 上を向くよう、面ごとに向きをそろえる。
    for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];if((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2])<0)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
    g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g
  }
  const outer=inset(0),mid=inset(.24),core=inset(.42)
  const soil=light.material(5,null,[1,1,1],true),lawn=turf(light)
  const under=new T.Mesh(shape([[outer,.012],[inset(.05),.03],[mid,.045]],[.50,.39,.36]),soil);under.name='木片の下'
  const bed=new T.Mesh(shape([[inset(.2),.03],[core,.07]],[.30,.40,.18],true),lawn);bed.name='草の地面'
  // 木片。平たいかけらを重ねて散らし、一部は敷石の上へこぼれる。
  let s=4601;const r=()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
  const chip=new T.BoxGeometry(1,1,1),n=mobile?1500:5200,bits=new T.InstancedMesh(chip,light.material(5,null,[1,1,1]),n),o=new T.Object3D(),tone=new T.Color()
  chip.deleteAttribute('uv');chip.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(48),2))
  const tones=[[.72,.59,.57],[.64,.50,.47],[.80,.69,.67],[.53,.41,.39],[.76,.64,.62]]
  for(let i=0;i<n;i++){
    const k=Math.floor(r()*m),t=r(),d=r()<.07?-.16*r():.29*r(),a=outer[k],b=outer[(k+1)%m],p=mid[k],q=mid[(k+1)%m],e=d/.24
    const x=(a[0]+(b[0]-a[0])*t)*(1-e)+(p[0]+(q[0]-p[0])*t)*e,z=(a[1]+(b[1]-a[1])*t)*(1-e)+(p[1]+(q[1]-p[1])*t)*e
    o.position.set(x+C[0],base+(d<0?.006:.03+.02*r()),z+C[1]);o.rotation.set((r()-.5)*.7,r()*6.283,(r()-.5)*.7);o.scale.set(.025+.04*r(),.006+.006*r(),.012+.018*r());if(mobile)o.scale.multiplyScalar(1.7)
    o.updateMatrix();bits.setMatrixAt(i,o.matrix);bits.setColorAt(i,tone.setRGB(...tones[Math.floor(r()*5)]))
  }
  bits.computeBoundingSphere();bits.name='木片';root.add(under,bed,bits)
  return {update(p){const d=Math.hypot(p.x-C[0],p.z-C[1],p.y);root.visible=d<260;bits.visible=d<(mobile?14:30)}}
}
