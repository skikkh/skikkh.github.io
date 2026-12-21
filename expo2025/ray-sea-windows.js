// E12ラウンジ海側。平面図の斜辺と元モデルの窓面40三角形を照合。
import * as T from './lib/three.module.min.js'
import {rayGlass} from './ray-front.js'
export function raySeaWindows({meshes,local,info}){
 const g=meshes.find(m=>m.userData.label==='3-57-0')?.geometry;if(!g?.index)return
 const ix=g.index.array,p=g.attributes.position,chosen=[],ground=[],high=[]
 for(let j=0;j<ix.length;j+=3){
  const t=[0,1,2].map(k=>local(p,ix[j+k]))
  const a=new T.Vector3(...t[0]),b=new T.Vector3(...t[1]),c=new T.Vector3(...t[2]),area=new T.Triangle(a,b,c).getArea()
  const sea=t.every(q=>Math.abs(q[2]-.893*q[0]+27)<.07&&q[1]>=5.7&&q[1]<=13.1&&q[0]>=20.5&&q[0]<=32.5)&&area>1.2
  const side=t.every(q=>q[0]>31.8&&q[0]<32.5&&q[2]>1.8&&q[2]<10.8&&q[1]>=5.7&&q[1]<13.1)&&area>10
  if(sea||side)chosen.push([j,t])
  if(((j/3>=506&&j/3<=513)||(j/3>=689&&j/3<=710))&&t.every(q=>q[1]>=12.6&&q[1]<=15.6)&&area>.35)high.push([j,t])
  if(j/3>=780&&j/3<=830&&t.every(q=>Math.abs(q[2]-.893*q[0]+27)<.07&&q[1]>=-.1&&q[1]<=5.25&&q[0]>=20.5&&q[0]<=32.5))ground.push([j,t])
 }
 if(chosen.length!==42)return
 const a=[20.64,4.586,-8.60],b=[32.36,4.586,1.89],c=[32.36,5.73,1.89],d=[20.64,5.73,-8.60]
 info.raySeaTriangles=chosen.flatMap(([,t])=>t.flat()).concat(...a,...b,...c,...c,...d,...a)
 if(high.length===30){info.raySeaTriangles.push(...high.flatMap(([,t])=>t.flat()));for(const [j] of high)ix[j+1]=ix[j+2]=ix[j]}
 for(const [j] of chosen)ix[j+1]=ix[j+2]=ix[j]
 if(ground.length===51){
  const at=(u,y)=>[u,y,.893*u-27+.03],a=at(26.53,-.02),b=at(32.36,-.02),c=at(32.36,4.586),d=at(26.53,4.586)
  info.rayGroundCurtain=[...a,...b,...c,...a,...c,...d];for(const [j] of ground)ix[j+1]=ix[j+2]=ix[j]
 }
 g.index.needsUpdate=true
}

export function raySeaPane(info,light){
 if(!info.raySeaTriangles)return null
 const pane=rayGlass(info,light);if(!pane)return null
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(info.raySeaTriangles,3))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(info.raySeaTriangles.length/3).fill(info.venue),1));geo.computeVertexNormals()
 pane.geometry.dispose();pane.geometry=geo;pane.name='E12 ラウンジ海側の窓'
 return pane
}

// 実写に見える１階の薄いカーテンを幾何学的な縦ひだで表現。写真は使わない。
export function rayGroundCurtain(info,light){
 const p=info.rayGroundCurtain;if(!p)return null
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(info.venue),1));geo.computeVertexNormals()
 const m=light.material(5,null,[.74,.75,.70],false,true,57);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  vec2 r77=P.xz-vec2(286.008,253.556);float u77=dot(r77,vec2(-.88448605,.46656664));
  float fold77=u77*5.;float aa77=fwidth(fold77);float detail77=1.-smoothstep(.25,.8,aa77);
  result*=1.+.055*cos(fold77*6.2831853)*detail77;
  if(any(isnan(result))`)
 const mesh=new T.Mesh(geo,m);mesh.name='E12 一階海側のカーテン';return mesh
}
