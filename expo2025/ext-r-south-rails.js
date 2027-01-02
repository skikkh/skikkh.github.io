// 南西と南の、階段から屋上へ出る渡り廊下の手すり。元の3Dは網の面だけで、枠と支柱が無かった。
// 折れ点は測量の網（timber.dat の200番）の上端から。形はほかの渡り廊下と同じ（ext-r-landing-rails.js）。この2か所を近くで写した実写は無いので推定。
import * as T from './lib/three.module.min.js'
import {landingRails} from './ext-r-landing-rails.js'
const Y=12.526
// [外側の折れ線, 階段側の折れ線]。点は x, 床の高さ, z。内周側の端は半径318.35mで、その先の入口は ext-r-passages.js。
const runs=[
  [[[-240.154,Y,235.970],[-242.804,Y,233.325],[-237.745,Y,228.255],[-229.811,12.464,220.308]],[[-237.966,Y,233.774],[-238.471,Y,233.264],[-235.600,Y,230.394],[-227.702,12.464,222.488]]],
  [[[77.369,Y,327.677],[73.731,Y,328.575],[72.024,Y,321.616],[69.339,12.464,310.710]],[[76.629,Y,324.664],[75.934,Y,324.837],[74.966,Y,320.891],[72.295,12.464,310.037]]]
]
export function southRails(scene,light){
  const material=light.material(5,null,[1,1,1],true)
  for(const [i,pair]of runs.entries()){
    const xyz=[],normal=[],rgb=[],index=[],color=new T.Color()
    const quad=(p,hex,n)=>{
      const k=xyz.length/3;color.setHex(hex)
      for(const v of p){xyz.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b)}
      // 面の表が法線の側を向くようにそろえる。
      const a=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(n)>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]
      index.push(...a.map(j=>k+j))
    }
    // 床は2本の折れ線の間。歩く側は、相手の線に近い側。
    const between=(x,z)=>{
      const near=line=>Math.min(...line.slice(1).map((b,j)=>{const a=line[j],u=b[0]-a[0],w=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*w)/(u*u+w*w)));return Math.hypot(x-a[0]-t*u,z-a[2]-t*w)}))
      return near(pair[0])<3.6&&near(pair[1])<3.6&&near(pair[0])+near(pair[1])<4.4
    }
    for(const line of pair){
      const height=(x,z)=>{
        let best=[1e9,0]
        for(let j=1;j<line.length;j++){
          const a=line[j-1],b=line[j],u=b[0]-a[0],w=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*w)/(u*u+w*w)))
          const e=Math.hypot(x-a[0]-t*u,z-a[2]-t*w);if(e<best[0])best=[e,a[1]+t*(b[1]-a[1])]
        }
        return best[1]
      }
      landingRails(quad,(x,z,h=0)=>new T.Vector3(x,height(x,z)+h,z),between)(line.map(p=>[p[0],p[2]]))
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name='大屋根リング・渡り廊下の手すり '+(i?'南':'南西');
    // 細い部材なので、110mより遠い所では描かない（網の面は残る）。
    const lod=new T.LOD(),c=g.boundingSphere.center;lod.position.copy(c);m.position.copy(c).negate();lod.addLevel(m,0);lod.addLevel(new T.Object3D(),110);scene.add(lod)
  }
}
