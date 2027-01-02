// サウジアラビア館の前庭の床。なめらかな砂色のコンクリートで、目地は見えない。リング側の歩道（粒の見える茶色い舗装）との境に、黒い細い見切りが通る。
// 仕上げと見切り: 協会の360度実写 RL-in30・31・32（朝）と、来場者の写真（Wikimedia Commons。曇りの上から、夕方の地上）。範囲: 大阪市の空中写真（昼）と RL-in31 を真上からの図に直した物で、縁は中心から302.4m。
// 色: 東どなりの通路（スペイン館の西の通路）と同じ仕上げに見えるので同じ値にする。白い石の天端との比が、曇りの写真と空中写真で合う。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {floorShape} from './ext-d-hill-rest.js'
const R=302.45,from=-73.1,to=-107.4,cream=[.70,.668,.632],arc=(x,r=R)=>[x*r/R,-Math.sqrt(R*R-x*x)*r/R]
const edge=Array.from({length:36},(_,i)=>arc(from+(to-from)*i/35))
const court=[...edge,[-107.3,-281.6],[-103.7,-272.4],[-99.5,-261.5],[-97.5,-256],[-61.9,-256],[-63,-259],[-64.8,-266],[-66.3,-272],[-68.5,-279],[-69.8,-283],[-70,-284.2],[-70.95,-287.2],[-72,-291.4]]
export function saudiFloor(scene,light,ground){
 const root=new T.Group();root.name='サウジアラビア館の前庭の床';scene.add(root)
 const g=floorShape(court,ground,1.5,.010),n=g.attributes.position.count
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*n).map((_,i)=>cream[i%3]),3))
 const m=accessMaterials(light).pavement,was='base*=.784+.167*aggregate.g+.246*grit+.091*coarse;'
 m.fragmentShader=m.fragmentShader.replace(was,`
    float sfAway=length(cameraPosition-P); // saudiFloor
    base*=1.+(1.-smoothstep(4.,20.,sfAway))*.07*(grit-.548)+.07*(texture2D(grain,mat2(.906,.423,-.423,.906)*P.xz*.047).g-.47);`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const o=new T.Mesh(g,m);o.name='サウジアラビア館の前庭の床・砂色の床';o.receiveShadow=true;root.add(o)
 // 黒い見切り。幅6cm
 const P=[],C=[],I=[]
 edge.forEach(([x])=>{for(const r of [R-.005,R+.055]){const [a,b]=arc(x,r);P.push(a,ground(a,b)+.016,b);C.push(.05,.05,.053)}})
 for(let i=0;i<edge.length-1;i++){const a=2*i;I.push(a,a+1,a+2,a+1,a+3,a+2)}
 const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(P,3));s.setAttribute('color',new T.Float32BufferAttribute(C,3));s.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 s.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));s.setIndex(I)
 const k=light.material(9,null,[1,1,1],true);k.side=T.DoubleSide;k.polygonOffset=true;k.polygonOffsetFactor=-4;k.polygonOffsetUnits=-20
 const e=new T.Mesh(s,k);e.name='サウジアラビア館の前庭の床・黒い見切り';e.receiveShadow=true;root.add(e)
 root.updateMatrixWorld(true)
}
