// 花の回廊。床まで届く側列と、通路の頭上で止まる中央列。091507・091351、IMG_8820。
import * as T from './lib/three.module.min.js'
import {rooms,toWorld,origin,normal,level as Y} from './hall-s03-plan.js'
import {petals} from './hall-s03-light.js'
const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
// 72cm分の蔓。細い茎、五弁の白い花、淡緑の葉。
function segment(random,florets,fine){
 const P=[],N=[],C=[],I=[],L=.72
 const tri=(pts,n,c)=>{const k=P.length/3;for(const p of pts){P.push(...p);N.push(...n);C.push(...c)}for(let i=2;i<pts.length;i++)I.push(k,k+i-1,k+i)}
 for(let s=0;s<3;s++){const a=s/3*tau,b=(s+1)/3*tau,r=.0018;tri([[r*Math.cos(a),0,r*Math.sin(a)],[r*Math.cos(b),0,r*Math.sin(b)],[r*Math.cos(b),-L,r*Math.sin(b)],[r*Math.cos(a),-L,r*Math.sin(a)]],[Math.cos(a+1),0,Math.sin(a+1)],[.34,.36,.22])}
 for(let i=0;i<florets;i++){
  const y=-(i+.5)/florets*L,a=i*2.4+random()*.8,o=.018+.02*random(),d=V(Math.cos(a),.2-.5*random(),Math.sin(a)).normalize(),c=V(d.x*o,y,d.z*o)
  const u=V(0,1,0).cross(d).normalize(),v=d.clone().cross(u),r=.026+.010*random(),w=.9+.1*random()
  for(let k=0;k<5;k++){
   const t=k/5*tau+a,e=.4,p=(q,l,z)=>c.clone().addScaledVector(u,l*Math.cos(q)).addScaledVector(v,l*Math.sin(q)).addScaledVector(d,z).toArray()
   const col=[.95*w,.96*w,.92*w],n=d.toArray()
   fine?tri([c.toArray(),p(t-e,r*.68,.004),p(t,r*1.12,.009),p(t+e,r*.68,.004)],n,col):tri([c.toArray(),p(t-e*1.2,r*.95,.005),p(t+e*1.2,r*.95,.005)],n,col)
  }
  if(i%4===1){const q=c.clone().addScaledVector(d,.028),n=v.toArray();tri([c.toArray(),q.clone().addScaledVector(u,.007).toArray(),c.clone().addScaledVector(d,.05).toArray(),q.clone().addScaledVector(u,-.007).toArray()],n,[.52,.62,.33])}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I)
 return g
}
export function jasmine(light,random,mobile,windows){
 const [a0,a1,c0,c1,top]=rooms.jasmine,items=[]
 const step=mobile?.15:.105
 const put=(a,c,low,tone)=>{
  const sway=random()*tau,lean=.012+.02*random()
  for(let y=top-.03,j=0;y>low;y-=.7,j++)items.push([a+lean*Math.sin(sway+j*1.3),y,c+lean*Math.cos(sway+j),random()*tau,Math.min(1,(y-low)/.7+.12),tone])
 }
 for(let c=c1-.12;c>c0+.02;c-=step)for(const side of [-1,1])for(let r=0;r<3;r++){
  if(r===1&&random()<.16)continue
  const a=side<0?a0+.1+r*.17+.05*random():a1-.1-r*.17-.05*random(),z=c+(random()-.5)*step
  put(a,z,Y+.12+.5*random()**2+(r===2?.28*random():0),random())
 }
 // 頭上の列は通路の端ほど長く、中央は人の頭より上で切れる。
 for(let c=c1-.2;c>c0+.05;c-=step*1.55)for(let i=0;i<6;i++){const a=16.42+i*.212+(random()-.5)*.1;put(a,c+(random()-.5)*.14,Y+2.36+.42*random()-(Math.abs(a-16.95)>.42?.2:0),random())}
 // 売店側の縁に下がる短い列
 for(let i=0;i<20;i++)put(a0+.08+i*.12,c0+.03,i<4||i>15?Y+.3+.5*random():Y+2.45+.3*random(),random())
 const m=new T.InstancedMesh(segment(random,mobile?12:17,!mobile),petals(light),items.length)
 const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=V(),p=V(),k=new T.Color(),turn=Math.atan2(normal[0],normal[1])
 items.forEach(([a,y,c,t,h,tone],i)=>{
  const [x,z]=toWorld(a,c)
  m.setMatrixAt(i,M.compose(p.set(x,y,z),q.setFromEuler(e.set(0,t+turn,0)),s.set(1,h,1)))
  // 灯りの近さと房の色味。淡緑、乳白、わずかな桃色。
  const lit=.80+.26*Math.max(0,1-Math.abs(y-3.2)/2.4)+.16*Math.exp(-Math.abs(c+3.4)*.6),v=tone<.06?[1.1,.76,.58]:tone<.13?[1.06,.93,.86]:tone<.5?[.94,1,.93]:[1,1,1]
  m.setColorAt(i,k.setRGB(v[0]*lit,v[1]*lit,v[2]*lit))
 })
 m.name='S03　花の回廊の垂れ飾り';m.computeBoundingSphere()
 return [m]
}
