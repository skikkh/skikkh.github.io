// マレーシア館の前の四角い看板。ぼやけた画像を外し、紺の板、14の先を持つ星の印、館名を、輪郭の面で描く。画像は使わない。
// 形は来場者の4K動画（春、晴れた昼、4270〜4286秒）を板の正面へ直して測った。板の形と位置は元の立体のまま。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
// 色は、カメラの違う2つの資料（春の4K動画と、2025年5月の報道写真）で、隣の白い立体文字を0.8として割った値の間。
const NAVY=[.011,.020,.108],BLUE=[.33,.58,.81],RED=[.56,.030,.045],GOLD=[.80,.53,.075],WHITE=[.80,.80,.80]
// 板の左端からの横と、地面からの高さ（m）。青い半分。赤は軸で折り返す。
const AXIS=.557,WIDE=.0225
const star=[[.357,1.216,.432,1.037,.263,1.092,.391,.975,.429,.970,.465,.919,.539,.932],[.357,1.216,.488,1.101,.488,.995,.543,.941],[.488,.995,.429,.976,.220,.934,.399,.896,.247,.776,.411,.827,.512,.854],[.465,.919,.438,.840,.411,.829,.330,.650,.475,.787,.463,.580,.546,.766,.512,.854,.543,.929]]
const crown=[[.483,1.281,.557,1.099,.631,1.281,.631,1.075,.557,1.027,.483,1.075,.483,1.281],[.557,1.027,.557,.935]]
// 板の正面。x に沿ってわずかに北へ振れる。
const X0=234.535,Z0=-108.590,K=.0847,LEN=Math.hypot(1,K),front=(u,y,q)=>[X0+(u-q*K)/LEN,y,Z0+(u*K+q)/LEN]
export function malaysiaBoard(ring,light){
 const name='マレーシア館 前の四角い看板'
 const src=ring.find(m=>m.userData.group===103&&m.userData.label==='signs'),title=ring.find(m=>m.name==='マレーシア館名の正面')
 if(!src||!title||ring.some(m=>m.name===name))return console.error('E10 前の看板の元が見つからない')
 const p=src.geometry.attributes.position,I=src.geometry.index.array,P=[],C=[],cut=[]
 const tri=(a,b,c,rgb)=>{P.push(...a,...b,...c);C.push(...rgb,...rgb,...rgb)}
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
  if(!t.every(([x,y,z])=>{const d=z-Z0-(x-X0)*K;return x>234.5&&x<235.72&&y>.28&&y<1.41&&d>-.092&&d<.014}))continue
  cut.push(i);tri(...t,NAVY)
 }
 if(cut.length<40||cut.length>70)return console.error('E10 前の看板の面の数が違う '+cut.length)
 for(const i of cut)I[i+1]=I[i+2]=I[i]
 src.geometry.index.needsUpdate=true
 // 太さのそろった線。端と角は丸い。
 const flat=(list,rgb,q)=>tri(...list.map(([u,y])=>front(u,y,q)),rgb)
 const stroke=(line,rgb,q,flip)=>{
  const at=[];for(let i=0;i<line.length;i+=2)at.push([flip?2*AXIS-line[i]:line[i],line[i+1]])
  const r=WIDE/2,N=14
  for(const [x,y]of at)for(let k=0;k<N;k++){const a=2*Math.PI*k/N,b=2*Math.PI*(k+1)/N;flat([[x,y],[x+r*Math.cos(a),y+r*Math.sin(a)],[x+r*Math.cos(b),y+r*Math.sin(b)]],rgb,q)}
  for(let i=1;i<at.length;i++){
   const [a,b]=[at[i-1],at[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*r,y=(b[0]-a[0])/l*r
   const A=[a[0]-x,a[1]-y],B=[b[0]-x,b[1]-y],D=[b[0]+x,b[1]+y],E=[a[0]+x,a[1]+y];flat([A,B,D],rgb,q);flat([A,D,E],rgb,q)
  }
 }
 for(const l of star){stroke(l,RED,.004,true);stroke(l,BLUE,.005)}
 for(const l of crown)stroke(l,GOLD,.006)
 // 館名は、隣の立体の英字と同じ書体。その正面の輪郭を縮めて使う。
 const w=title.geometry.attributes.position,J=title.geometry.index.array
 for(let i=0;i<J.length;i+=3){
  const t=[J[i],J[i+1],J[i+2]];if(t.some(j=>w.getY(j)<.76))continue
  flat(t.map(j=>[.05+(w.getX(j)-235.951)/4.16*.972,.378+(w.getY(j)-.785)/.601*.152]),WHITE,.005)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals()
 g.setIndex([...Array(P.length/3).keys()])
 const mat=light.material(0,null,[1,1,1],true)
 const m=new T.Mesh(g,mat);m.name=name;ring.push(m)
}

// 館の前の濃い灰色のなめらかな床。元は会場の明るい敷石が硝子の前まで続いていた。
// 前の縁は大阪市の2025年の空中写真、濃さは空中写真（日なた）と協会の360度実写 177番（夕方の日陰）で隣の敷石と比べた。
const FRONT=[[205.4,-110.35],[208,-110.3],[212,-110],[216,-109.6],[220,-109.1],[225,-108.75],[230,-108.4],[230,-111.3],[231.6,-113.2],[229.5,-115.6],[224.15,-122.3],[216.73,-122.97],[205.4,-120.35]]
export function malaysiaFloor(ring,light){
 const name='マレーシア館の前の濃い床'
 if(ring.some(m=>m.name===name))return
 const P=[],C=[],U=[],I=[]
 for(const [x,z]of FRONT){P.push(x,.012,z);C.push(.306,.311,.324);U.push(.02,10)}
 for(const [i,j,k]of T.ShapeUtils.triangulateShape(FRONT.map(q=>new T.Vector2(...q)),[])){
  const [q,r,s]=[FRONT[i],FRONT[j],FRONT[k]],up=(r[1]-q[1])*(s[0]-q[0])-(r[0]-q[0])*(s[1]-q[1])
  I.push(i,...(up>0?[j,k]:[k,j]))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const mat=accessMaterials(light).pavement;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-4
 const m=new T.Mesh(g,mat);m.name=name;ring.push(m)
}

// 離れて見る形の楕円の舞台。元は白く飛んだ画像の面なので、近い形（hall-p02.js）と同じ色の台を2cm外側にかぶせる。
export function malaysiaStage(meshes,light,scene){
 const P=[],C=[],a=4.54,b=3.06,n=40,c=.995993,s=.0894,top=[.385,.345,.315],rim=[.30,.25,.215]
 const at=(i,y,k=1)=>{const t=i/n*2*Math.PI,u=a*k*Math.cos(t),v=b*k*Math.sin(t);return [218.006+u*c-v*s,y,-114.875+u*s+v*c]}
 const tri=(rgb,...q)=>{for(const p of q){P.push(...p);C.push(...rgb)}}
 for(let i=0;i<n;i++){tri(top,at(0,.185,0),at(i+1,.185),at(i,.185));tri(rim,at(i,0),at(i,.185),at(i+1,.185));tri(rim,at(i,0),at(i+1,.185),at(i+1,0))}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals()
 g.setIndex([...Array(P.length/3).keys()])
 const mat=light.material(0,null,[1,1,1],true)
 const m=new T.Mesh(g,mat);m.name='マレーシア館 舞台（離れて見る形）';m.userData.group=13;meshes.push(m);if(scene)scene.add(m)
}
