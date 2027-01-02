// インドネシア館の舞台の奥。壁のくぼみの両脇に立つヤシのような株と、足元の低い株。
// 位置と丈: 協会の360度実写530（くぼみの角を基準に方位を読み、くぼみの前の館の奥から57〜60mに置いた。誤差は約0.3m）。左は丈約2.2m、右は約1.75m。
// 並びは読売テレビの動画（2025年10月6日10時ごろ、480秒）でも同じ。種類は未確認。
import * as T from './lib/three.module.min.js'
import {bush} from './ext-c-indonesia-lane.js'
export const at=(u,d)=>[-124.228-.88621*u-.46329*d,-194.357+.46329*u-.88621*d]
export const FLOOR=.8
// [u, d, 丈, 幅, 種類(0ヤシ 1低い株 2花の付く低い株)]
export const plants=[[-4.49,58.75,2.2,0.75,0],[-4.2,58.2,1.8,0.6,0],[-2.64,57,1.65,0.55,0],[-2.54,57.3,1.3,0.4,0],[-5.63,59.75,0.5,0.5,2],[-5.31,59.6,0.62,0.55,1],[-4.83,59.45,0.72,0.6,2],[-4.49,59.25,0.6,0.5,1],[-2.77,57.6,0.78,0.5,2],[-2.46,57.8,0.6,0.45,1]]
function dice(s){return()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296}}
// 根元から弧を描いて開く葉柄に、細長い小葉が左右に並ぶ。丈1、広がり1の比。
function palm(seed){
 const r=dice(seed),P=[],N=[],C=[]
 for(let i=0;i<26;i++){
  const a=i*2.39996+r()*.5,c=Math.cos(a),s=Math.sin(a),out=.25+.55*r(),top=1-.45*r()*out,on=t=>[c*out*t**1.7,top*Math.sin(t*1.75)/Math.sin(1.4)*.985,s*out*t**1.7],g=.75+.4*r()
  for(let k=3;k<=16;k++)for(const e of [-1,1]){
   const t=k/16,o=on(t),q=on(Math.min(1,t+.05)),l=.24*Math.sin(Math.PI*Math.min(.97,t*.85+.12)),x=q[0]-o[0],y=q[1]-o[1],z=q[2]-o[2],f=1/Math.max(.001,Math.hypot(x,y,z)),tip=[o[0]-e*s*l+x*f*l*.6,o[1]+y*f*l*.45-.05,o[2]+e*c*l+z*f*l*.6],w=.026
   const m=[(o[0]+tip[0])/2,(o[1]+tip[1])/2+.02,(o[2]+tip[2])/2],L=[m[0]+c*w,m[1],m[2]+s*w],R=[m[0]-c*w,m[1],m[2]-s*w]
   for(const v of [o,L,R,L,tip,R]){P.push(...v);N.push(c*.3,.88,s*.3);C.push(.44*g*(.55+.6*v[1]),.62*g*(.55+.6*v[1]),.28*g*(.55+.6*v[1]))}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 return g
}
export function indonesiaRecess(scene,light){
 const [X,Z]=at(-3.8,57),leaf=light.material(5,null,[1,1,1],true),far=new T.LOD(),near=new T.Group();leaf.side=T.DoubleSide
 plants.forEach(([u,d,h,w,kind],i)=>{
  const g=kind?bush(511+i*13):palm(907+i*29),m=new T.Mesh(g,leaf),[x,z]=at(u,d)
  // 赤い花は小さな葉の先だけに付く。
  if(kind===2){const c=g.attributes.color,p=g.attributes.position;for(let k=0;k<c.count;k+=6)if(p.getY(k)>.62&&k%42===0)for(let j=0;j<6;j++)c.setXYZ(k+j,.62,.24,.20)}
  m.position.set(x-X,FLOOR,z-Z);m.scale.set(w,h,w);m.rotation.y=i*1.7;m.name='インドネシア館の舞台の奥の株';near.add(m)
 })
 far.position.set(X,0,Z);far.addLevel(near,0);far.addLevel(new T.Object3D(),120);far.name='インドネシア館の舞台の奥の植え込み';scene.add(far)
}
