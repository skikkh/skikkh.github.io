// 中央南西の植え込みの株。根元から外へ開く細長い葉の束を、帯や縁に沿って並べる。
// 株の数、葉の向きと色は描画近似。葉は夏の緑で、ほかの植え込みとそろえる。
import * as T from './lib/three.module.min.js'
export function random(seed){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
function tuft(seed,count,wide,reach,tones,droop=1){
 const r=random(seed),P=[],N=[],C=[]
 for(let i=0;i<count;i++){
  const a=i*2.39996,b=a+(r()-.5)*1.2,root=.6*Math.sqrt(r()),y=.05+.72*Math.sqrt(r())*(1-.45*root)*droop,len=reach*(.7+.7*r()),up=len*(.3+.9*r())
  const o=[root*Math.cos(a),y,root*Math.sin(a)],c=Math.cos(b),s=Math.sin(b),w=wide*(.7+.6*r())
  const m=[o[0]+c*len*.5,Math.min(1,y+up*.7),o[2]+s*len*.5],t=[o[0]+c*len,Math.min(1.04,y+up),o[2]+s*len]
  const tone=tones[Math.floor(r()*tones.length)],f=(.5+.55*y)*(.85+.3*r())
  const put=p=>{P.push(...p);N.push(c*.35,.9,s*.35);C.push(tone[0]*f,tone[1]*f,tone[2]*f)}
  put(o);put([m[0]-s*w,m[1],m[2]+c*w]);put([m[0]+s*w,m[1],m[2]-c*w])
  put([m[0]-s*w,m[1],m[2]+c*w]);put(t);put([m[0]+s*w,m[1],m[2]-c*w])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 return g
}
const green=[[.17,.25,.10],[.21,.29,.12],[.14,.21,.09]]
const kinds={
 grass:()=>tuft(8101,46,.013,.62,[[.24,.33,.13],[.28,.36,.16],[.20,.29,.11]],.12),
 shrub:()=>tuft(8102,120,.032,.17,green),
 silver:()=>tuft(8103,110,.024,.17,[[.36,.42,.33],[.42,.47,.39],[.30,.37,.27]]),
 // 白っぽい銀葉の低木と、明るい穂の草（877-0、877-2）
 sage:()=>tuft(8105,150,.022,.24,[[.62,.70,.58],[.70,.77,.66],[.50,.58,.46]]),
 reed:()=>tuft(8106,54,.012,.62,[[.42,.52,.22],[.50,.58,.28],[.34,.44,.18]],.12),
 // 明るい緑の丸い葉の低木（878）
 leafy:()=>tuft(8107,150,.036,.17,[[.34,.44,.17],[.40,.49,.22],[.28,.37,.14]]),
 cover:()=>tuft(8104,60,.030,.24,[[.19,.27,.10],[.23,.31,.12],[.17,.24,.10]],.6)}
const shapes={}
// rows: {grass:[[x,z,幅,高さ]],...}
export function plantRows(scene,light,ground,rows,name,range=95){
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),r=random(7919)
 for(const [kind,list]of Object.entries(rows)){
  if(!list.length)continue
  const mesh=new T.InstancedMesh(shapes[kind]??=kinds[kind](),leaf,list.length)
  list.forEach(([x,z,w,h],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,ground(x,z)+.03,z),q.setFromAxisAngle(up,r()*6.283),new T.Vector3(w,h,w))))
  mesh.computeBoundingSphere();mesh.name=name+' '+kind;scene.add(mesh)
 }
}
// 折れ線の帯に、種類の並びを繰り返して株を散らす。
export function along(line,width,step,mix,seed){
 const r=random(seed),rows={}
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
  for(let d=step/2;d<l;d+=step)for(let e=-width/2+step/2;e<=width/2;e+=step){
   const x=a[0]+u*(d+(r()-.5)*step*.6)-v*(e+(r()-.5)*step*.5),z=a[1]+v*(d+(r()-.5)*step*.6)+u*(e+(r()-.5)*step*.5)
   const pick=mix[Math.floor(r()*mix.length)];(rows[pick[0]]??=[]).push([x,z,pick[1]*(.8+.4*r()),pick[2]*(.75+.5*r())])
  }
 }
 return rows
}
