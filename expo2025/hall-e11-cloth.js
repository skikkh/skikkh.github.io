// 白い襞の壁。帯状の布を約0.2m間隔で縦に吊り、手前の縁を波打たせる。
// 07_007・03_003・03_004・07_008 の波を読み、床際は細かく、目の高さから上は大きくする。
import * as T from './lib/three.module.min.js'
import {O,lining,rad,PI,sin,cos,gates,mouth,ports} from './hall-e11-plan.js'
import {K,turn} from './hall-e11-parts.js'
const wave=[[0,.125],[.35,.155],[.8,.24],[1.4,.37],[2.2,.53],[3,.6]],upper=[[0,.34],[.5,.46],[1.2,.58],[9,.6]],top=[[0,.4],[.6,.56],[9,.6]]
const between=(l,k)=>{for(let i=1;i<l.length;i++)if(k<=l[i][0]){const [a,b]=l[i-1],[c,d]=l[i];return b+(d-b)*(k-a)/(c-a)}return l.at(-1)[1]}
function ribbon(y,Y,list,seed,per,cols){
 const pos=[],uv=[],idx=[];let h=0,phase=seed*2.4,k=0
 const rows=[]
 while(h<Y-y){rows.push([h,phase]);const w=between(list,h)*(1+.11*sin(seed*5.1+h*2.7));h+=w/per;phase+=2*PI/per}
 rows.push([Y-y,phase])
 for(const [q,f] of rows){
  const w=between(list,q),A=.026+.062*Math.min(1,w/.5),d=.115+.045*Math.min(1,w/.4)+.012*sin(f*.5+seed),r=lining(y+q)
  for(let c=0;c<=cols;c++){
   const s=c/cols,m=A*Math.pow(s,1.35)*sin(f-.9*(1-s))+.016*s*sin(q*1.9+seed*3)-.03*(1-s)
   pos.push(-(r-.004-d*s),y+q+(s*.018*cos(f)),m);uv.push(K.cloth,s)
  }
  if(k){const a=(k-1)*(cols+1);for(let c=0;c<cols;c++)idx.push(a+c,a+c+1,a+c+cols+2,a+c,a+c+cols+2,a+c+cols+1)}
  k++
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
const blocked=(t,y)=>gates.find(g=>{const d=(t-g.t)*g.way;return y<g.head-.1&&d>mouth[0]-.12&&d<mouth[1]+.12})||ports.find(p=>y<p.h-.1&&Math.abs(t-p.t)<p.w/2/lining(1)/rad+.14)
export function cloth(material,mobile){
 const out=[],gap=mobile?.3:.205,kinds=mobile?2:3,m=new T.Matrix4(),q=new T.Matrix4(),s=new T.Matrix4()
 // [名前, 下, 上, 波, 角度の範囲, 縁の分割]。舞台側は継ぎ目が高い。戸口の上は短い帯で埋める。
 const zones=[
  ['回廊の襞・下',0,2.985,wave,t=>Math.abs(t)<92,mobile?1:2,0],['回廊の襞・上',3.015,6.75,upper,t=>Math.abs(t)<92,1,0],
  ['舞台側の襞・下',0,5.18,wave,t=>Math.abs(t)>=92,1,0],['舞台側の襞・上',5.22,8.1,top,t=>Math.abs(t)>=92,1,0],
  ['搬入口の上の襞',2.9,5.18,upper,t=>Math.abs(t)>=92,1,p=>!p.teal],['戸口の上の襞',2.24,5.18,upper,t=>Math.abs(t)>=92,1,p=>p.teal]
 ]
 for(const [name,y,Y,list,inside,cols,over] of zones){
  const n=Math.round(2*PI*lining((y+Y)/2)/gap),groups=Array.from({length:kinds},()=>[])
  for(let i=0;i<n;i++){
   const t=-180+(i+.5)*360/n,hit=blocked(t,0);if(!inside(t)||(over?!hit||!over(hit):y<2.7&&hit))continue
   groups[(i*7+(i>>2))%kinds].push([t+.09*sin(i*2.3),sin(i*12.9)>0?1:-1,i])
  }
  groups.forEach((list2,k)=>{
   if(!list2.length)return
   const mesh=new T.InstancedMesh(ribbon(y,Y,list,k+y,mobile?5:cols>1?8:5,cols),material,list2.length)
   list2.forEach(([t,f,i],j)=>{
    m.makeTranslation(O[0],0,O[1]).multiply(q.makeRotationY(t*rad-turn)).multiply(s.makeScale(1,1,f*(1+.13*sin(i*4.7))))
    mesh.setMatrixAt(j,m)
   })
   mesh.computeBoundingSphere();mesh.name='E11 '+name+(k+1);mesh.userData.corridor=name.startsWith('回廊');out.push(mesh)
  })
 }
 return out
}
