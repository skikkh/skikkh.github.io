// フューチャーライフヴィレッジのトイレ3棟（24-4、5、7）の離れて見る形。近くの形と同じ寸法と色で、生け垣は箱だけにする。
// 元の離れて見る形は、窓も木の屋根も無い黒い箱に白い軒だった。
import * as T from './lib/three.module.min.js'
import {along,buildPart,side,length} from './wind-forms.js'
import {portals,shrubs} from './village-north.js'

const span=(p,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.min(1,Math.max(0,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v)));return Math.hypot(p[0]-a[0]-u*t,p[1]-a[1]-v*t)}
const zones=[[[9.24,26.34],[3.7,28.2],5.35],[[6.88,34.99],[1.2,34.3],5.45],[[-1.2,24.3],[-.3,28.2],2.6]]
// 3棟の壁と屋根だけ。床（高さ5cm以下）は残す。
export const oldPart=t=>Math.max(...t.map(p=>p[1]))>.05&&zones.some(([a,b,r])=>t.every(p=>span(along(p[0],p[2]),a,b)<r))
const greens=[0x394f22,0x616d30,0x412222,0x4e5927,0x2a3922]
export function farGeometry(){
  const part=buildPart();portals(part,true)
  for(const [p,q,w,h,types]of shrubs){
    const l=length(p,q),f=side(p,q),n=types.length/2
    part.bar(p,q,0,.087,w,0x8b8a87)
    for(let i=0;i<n;i++)for(const j of [0,1])part.bar(f(l*i/n),f(l*(i+1)/n),j?.1:.1+(h-.1)/2,j?.1+(h-.1)/2:h,w*.86,greens[types[i*2+j]])
  }
  const g=part.mesh(null,'').geometry,C=g.attributes.color,n=C.count
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n),1))
  return g
}
export function villageToiletFar(lo,light,scene){
  let removed=0
  for(const m of lo){
    const I=m.geometry?.index,P=m.geometry?.attributes.position;if(!I?.array||!P?.array)continue
    const a=I.array,o=m.position;let hit=0
    for(let i=0;i<a.length;i+=3){
      if(a[i]===a[i+1])continue
      if(oldPart([0,1,2].map(k=>[P.getX(a[i+k])+o.x,P.getY(a[i+k])+o.y,P.getZ(a[i+k])+o.z]))){a[i+1]=a[i+2]=a[i];hit++}
    }
    if(hit){I.needsUpdate=true;removed+=hit}
  }
  const m=new T.Mesh(farGeometry(),light.material(10,null,[1,1,1],true,false,24))
  m.name='ヴィレッジ北のトイレの離れて見る形';m.userData.group=24;m.userData.removed=removed;lo.push(m);scene.add(m)
}
