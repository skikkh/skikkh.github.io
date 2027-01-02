// 団体休憩所 西の海側の生け垣。細い線だけだった低木を、会場共通の手本（ext-common-s-shrub.js）の株に替える。
// 高さ0.7〜0.9m、葉の重なりは協会の360度実写 287-0・3、288-0 に合わせた。樹種は特定していない。
import * as T from './lib/three.module.min.js'
import {shrubTuft} from './ext-common-s-shrub.js'
let shapes
// 葉の材質。9番は門の金物の番号で、夜は柱の投光を一面に受ける。葉では、その分を外構の部品（5番）と同じ足元の弱い照り返しに替える。
export function leafSkin(light){
  const material=light.material(9,null,[1,1,1],true),lit='fixtures=base*mix(incandescent,ivory,.47)*(.50+.35*rim+.33*row*focus);'
  if(!material.fragmentShader.includes(lit))throw Error('門の投光の式が変わりました')
  material.fragmentShader=material.fragmentShader.replace(lit,'fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);')
  material.side=T.DoubleSide;return material
}
export function seaHedge(meshes,light,title,at,list,mobile){
  shapes??=[shrubTuft(0),shrubTuft(1)]
  const [X,Z,c,s]=at,place=list.flatMap(([u,v,a,f,h,k],i)=>{
    // 一株の脇に、裾をふさぐ低い株をもう一つ。実物は地面の近くまで葉が詰まっている。
    const p=(u,v,...o)=>[X+c*u-s*v,Z+s*u+c*v,...o]
    return [p(u,v,a,.46+.14*f,.36+.42*h,k),p(u+.2,v+(i%2?.24:-.24),a+2.1,.44+.10*f,.26+.24*h,k*.94)]
  })
  const material=leafSkin(light)
  const q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),z=new T.Vector3(),m=new T.Matrix4(),tone=new T.Color()
  // 近くの株だけ細かい葉。遠くは粗い葉。
  const far=new T.InstancedMesh(shapes[0],material,place.length),room=Math.min(place.length,mobile?20:80),near=new T.InstancedMesh(shapes[1],material,room)
  for(const o of [far,near])o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count*3).fill(1),3)
  const cols=place.map(r=>r[5]*(.94+.12*Math.abs(Math.sin(r[0]*3.1))))
  let lx=1e9,lz=1e9
  const fill=(x,z0)=>{
    lx=x;lz=z0
    const order=place.map((r,i)=>[(r[0]-x)**2+(r[1]-z0)**2,i]).sort((a,b)=>a[0]-b[0])
    let a=0,b=0
    for(const [d,i]of order){
      const r=place[i],close=a<room&&d<(mobile?49:100),o=close?near:far,j=close?a++:b++
      o.setMatrixAt(j,m.compose(p.set(r[0]-X,0,r[1]-Z),q.setFromAxisAngle(up,r[2]),z.set(r[3],r[4],r[3])));o.setColorAt(j,tone.setRGB(cols[i],cols[i],cols[i]*.96))
    }
    near.count=a;far.count=b
    for(const o of [near,far]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
  }
  fill(1e6,1e6)
  for(const o of [far,near]){o.position.set(X,0,Z);o.name=title+' 生け垣';meshes.push(o)}
  far.computeBoundingSphere();near.frustumCulled=false
  far.onBeforeRender=(r,s0,camera)=>{const e=camera.matrixWorld.elements;if(!camera.isPerspectiveCamera)return;if((e[12]-lx)**2+(e[14]-lz)**2>1.5)fill(e[12],e[14])}
}
