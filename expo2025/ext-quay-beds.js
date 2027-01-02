// ウォータープラザの台（高さ約0.9m）の陸側に並ぶ植え込み。西5か所、東6か所。以前は端から端まで階段だった。
// 位置と張り出しは大阪市の2025年の空中写真（1画素約0.4m）、階段の幅は観覧席の通路の芯に合わせた。
// 並び、手すり、斜面の芝、松と低木の別は協会の360度実写 49-0〜4・50-1（東）、897-0・4、898-0〜4（西）。
// 株の数、枝ぶり、葉の向きと色は描画近似。葉は夏の緑で、ほかの木とそろえる。
import * as T from './lib/three.module.min.js'
import {random} from './measured-canopy.js'

const west=[[-126.8,-118.5],[-117.2,-108.9],[-107.6,-99.3],[-98,-89.6],[-88.3,-80.3]]
const east=[[76.2,84.5],[85.9,94.9],[96.2,105.3],[106.6,115.6],[116.9,126],[127.3,136.3]]
export const quayBedRanges=[...west,...east]
// 台の上の階段。植え込みの間だけに残る。
export const quayStairs=[[-129,-126.8],[-118.5,-117.2],[-108.9,-107.6],[-99.3,-98],[-89.6,-88.3],
 [74.9,76.2],[84.5,85.9],[94.9,96.2],[105.3,106.6],[115.6,116.9],[126,127.3],[136.3,138.25]]
export const bedFront=11.3,bedEdge=2.1

// 台の松の根元 [X, Z, 高さ, 茂り方, 床の高さ]。木の形は ext-common-s-trees.js の pineGrove（会場共通の松）が置く。
export const quayPines=[[],[]]
// 低木と芝の株 [x, y, z, 幅, 丈, 向き, 明るさ, 色味]。会場共通の形で ext-common-s-bed.js が置く。西は約1.2mの茂み、東は約0.6m。
export const quayPlants=[]
// 茂みの上に出る花の穂と萼。幅と高さは株の大きさに対する割合。
function blooms(seed,n,w,h,c){
 const r=random(seed),P=[],N=[],C=[]
 for(let i=0;i<n;i++){
  const a=r()*6.283,q=.8*Math.sqrt(r()),x=q*Math.cos(a),z=q*Math.sin(a),y=.80+.2*r()*(1-.5*q)
  for(const [u,v] of [[1,0],[0,1]])for(const p of [[-w,0],[w,0],[0,h]]){P.push(x+u*p[0],y+p[1],z+v*p[0]);N.push(0,1,0);C.push(...c)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 return g
}
export function quayBeds(scene,light,xyz,back,high,low){
 const root=new T.Group();root.name='ウォータープラザの台の植え込み';scene.add(root)
 const P=[],C=[],J=[]
 const face=(points,c)=>{const k=P.length/3;for(const p of points){P.push(p.x,p.y,p.z);C.push(...c)}for(let i=1;i<points.length-1;i++)J.push(k,k+i,k+i+1)}
 const foot=back+6*.387,turf=[.21,.27,.13],soil=[.17,.155,.13],stone=[.633,.630,.622]
 const height=v=>v<=back?high+.02:high+.02+(low-high)*(v-back)/(foot-back)
 for(const [l,r] of quayBedRanges){
  // 端は台の縁までで芝の斜面だけ。中ほどは台へ張り出し、角がとがる。
  face([[l+bedEdge-.5,back],[l+bedEdge+.3,bedFront],[r-bedEdge-.3,bedFront],[r-bedEdge+.5,back]].map(([u,v])=>xyz(u,v,high+.02)),soil)
  face([[l,back],[r,back],[r,foot],[l,foot]].map(([u,v])=>xyz(u,v,height(v))),turf)
  for(const u of [l,r])face([xyz(u,back,high+.02),xyz(u,foot,low+.02),xyz(u,foot,-.2),xyz(u,back,-.2)],stone)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
 const paint=light.material(5,null,[1,1,1],true);paint.side=T.DoubleSide
 const ground=new T.Mesh(g,paint);ground.name='植え込みの土と芝の斜面';root.add(ground)
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const shapes={tall:blooms(7101,5,.028,.12,[.40,.37,.50]),low:blooms(7102,6,.075,.09,[.58,.22,.27])}
 quayPlants.length=0
 for(const list of quayPines)list.length=0
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(const [side,beds] of [['西',west],['東',east]]){
  const rows={tall:[],low:[],grass:[],turf:[]},r=random(side==='西'?7201:7202),k=random(side==='西'?7301:7302)
  const add=(kind,u,v,w,h)=>{const p=xyz(u,v,height(v)-.03);rows[kind].push([p.x,p.y,p.z,w,h,k()*6.283,.86+.24*k(),.95+.12*k()])}
  beds.forEach(([l,e],i)=>{
   const a=l+bedEdge,b=e-bedEdge
   // 前の版の抽選の数だけ進め、松の位置を変えない。
   for(let u=a;u<=b;u+=side==='西'?.95:.62)for(let v=bedFront+.45;v<back+.9;v+=side==='西'?.85:.55)for(let n=0;n<5;n++)r()
   for(let u=l+.2;u<e-.1;u+=.42)for(let n=u<a||u>b?4:2;n--;)for(let q=0;q<5;q++)r()
   const step=side==='西'?.44:.37
   for(let u=a-.42;u<=b+.42;u+=step)for(let v=bedFront+.12;v<back+.95;v+=step){
    // 台へ張り出す角は斜めに落ちる。
    const x=u+(k()-.5)*.24,z=v+(k()-.5)*.24,cut=v<back?.8*(back-v)/(back-bedFront):0
    if(x<l+bedEdge-.5+cut||x>e-bedEdge+.5-cut)continue
    if(side==='西')add('tall',x,z,.48+.14*k(),.98+.34*k());else add('low',x,z,.32+.12*k(),.44+.26*k())
   }
   // 斜面の芝の層。茂みの下へ少し潜らせ、縁まで覆う。所々に丈の伸びた株を混ぜる。
   for(let u=l+.1;u<e-.06;u+=.2)for(let v=u<a-.2||u>b+.2?back+.08:back+.62;v<foot-.03;v+=.2){
    const x=u+(k()-.5)*.13,z=v+(k()-.5)*.13;add('turf',x,z,.15+.03*k(),.10+.07*k())
    if(k()<.05)add('grass',x,z,.16+.06*k(),.13+.08*k())
   }
   const trees=i%2?[1.3,4.6,7.1]:[1.5,6.2]
   trees.forEach((d,j)=>{
    const u=l+d+(r()-.5)*.6,q=back+.15+(r()-.5)*.7
    // 端では台の縁が back にあるので、幹を芝の斜面の側へ出す（実写49-1）。
    const v=u<a+.3||u>b-.3?Math.max(q,back+.34):q,p=xyz(u,v,height(v)),top=5.4+1.7*r()
    quayPines[side==='西'?0:1].push([p.x,p.z,top,0,p.y-.03])
   })
  })
  for(const kind of ['tall','low']){
   const list=rows[kind];if(!list.length)continue
   const mesh=new T.InstancedMesh(shapes[kind],leaf,list.length)
   list.forEach(([x,y,z,w,h,a],k)=>mesh.setMatrixAt(k,m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(w,h,w))))
   mesh.computeBoundingSphere();mesh.name=side+'の植え込みの花';root.add(mesh)
  }
  quayPlants.push({name:side+'の植え込みの低木',kind:'shrub',rows:side==='西'?rows.tall:rows.low},{name:side+'の植え込みの芝',kind:'turf',rows:rows.turf},{name:side+'の植え込みの伸びた芝',kind:'grass',rows:rows.grass})
 }
}
