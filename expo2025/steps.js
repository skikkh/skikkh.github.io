// P23 の54段・踊り場、手すりの笠木と鋼製の網。上昇する経路では段の高さも利用する。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {air,vert,varying} from './light.js'
const V=(...p)=>new T.Vector3(...p)
export function staircase(root,near,light,{tread,rim,rails}){
 const q=new T.Group()
 q.name='外階段、展望テラスと踊り場'
 root.add(q)
 let pos=[],rgb=[],uv=[]
 const c=new T.Color()
 function vertex(a,dy,hex,u=0,v=0){
   pos.push(a[0],a[1]+dy,a[2]);uv.push(u,v)
   c.setHex(hex).convertLinearToSRGB()
   rgb.push(c.r,c.g,c.b)
 }
 function build(m,name){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.computeVertexNormals();geo.computeBoundingSphere()
   const obj=new T.Mesh(geo,m)
   obj.name=name
   q.add(obj)
   pos=[];rgb=[];uv=[]
   return obj
 }
 const steel=light.material(10,null,[1,1,1])
 const deck=light.material(10,null,[1,1,1],true)
 const frame=batch(q,steel)
 const fine=batch(near,steel)
 const handle=batch(q,steel,new T.CylinderGeometry(.5,.5,1,10))
 const edge=0x975344,bright=0xbd7563,shade=0x68392f
 for(const t of tread){
   for(const p of t)vertex(p,0,0x634840)
   for(const p of t.slice().reverse())vertex(p,-.093,0x794739)
 }
 for(const [p,r] of rim){
   const side=0x974837
   vertex(p,0,side);vertex(r,0,side);vertex(r,-.093,side)
   vertex(r,-.093,side);vertex(p,-.093,side);vertex(p,0,side)
   const a=V(...p),b=V(...r),len=a.distanceTo(b)
   if(Math.abs(len-2)<.014||Math.abs(len-1.82)<.014){
     fine.bar(a,b,.011,0xa6977a,.018)
   }
 }
 build(deck,'踏板と段鼻')
 const posts=new Map()
 function below(x,a){return V(x.x,Math.max(0,x.y-a),x.z)}
 // 一枚板に塞がれていた手すりに支柱、幅木、メッシュ、笠木、側桁を分けて通す。
 for(const [s,t] of rails){
   let a=V(...s),b=V(...t),length=a.distanceTo(b)
   if(b.y<a.y)[a,b]=[b,a]
   if(b.y-a.y>1.4&&a.y>2.1)light.rig.line(below(a,.23).toArray(),below(b,.23).toArray(),[1.72,1.17,.751],3.4,.582)
   const count=Math.max(1,Math.ceil(length/1.51))
   const gap=.106,span=1.061
   for(let j=0;j<=count;j++){
     const p=a.clone().lerp(b,j/count)
     const key=[p.x,p.y,p.z].map(v=>Math.round(v*1000)).join(',')
     if(!posts.has(key)){
       frame.bar(below(p,.017),below(p,1.265),.051,edge)
       posts.set(key,p)
     }
   }
   handle.bar(a,b,.058,bright)
   frame.bar(below(a,gap),below(b,gap),.028,bright,.029)
   frame.bar(below(a,span),below(b,span),.039,shade,.039)
   frame.bar(below(a,1.213),below(b,1.213),.096,edge,.219)
   frame.bar(below(a,1.313),below(b,1.313),.126,bright,.013)
   frame.bar(below(a,1.112),below(b,1.112),.126,bright,.013)
   for(const [p,u,v] of [[s,0,gap],[s,0,span],[t,length,span],[t,length,span],[t,length,gap],[s,0,gap]])vertex(p,-v,0x984e3a,u,v)
 }
 // 踏板下に見える三角の補剛、外部階段を受ける円柱
 for(const [u,v] of [[2,10],[7,9],[16,19]]){
   const a=V(...rails[u][0]),b=V(...rails[u][1]),c=V(...rails[v][0]),d=V(...rails[v][1])
   if(a.distanceTo(c)>a.distanceTo(d)){const old=c.clone();c.copy(d);d.copy(old)}
   for(let k=0;k<7;k++){
     const pa=below(a.clone().lerp(b,k/7),1.296),pb=below(c.clone().lerp(d,k/7),1.296)
     frame.bar(pa,pb,.067,bright,.069)
     fine.bar(pa,below(c.clone().lerp(d,(k+1)/7),1.296),.047,0x98533d)
   }
 }
 for(const [x,z,y] of [[152.91,115.59,2.974],[156.64,118.01,8.51],[160.62,121.1,5.51],[156.54,124.03,8.49]]){
   handle(x,y/2,z,.224,y,.224,0x883e30)
   frame(x,.029,z,.367,.058,.369,0x5c4137)
 }
 const screen=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,
   vertexShader:vert,uniforms:light.uniforms,fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
     if(P.y<captureFloor)discard;
     vec2 q=U/.043;
     float frequency=max(fwidth(q.x),fwidth(q.y));
     vec2 cell=abs(fract(q+.5)-.5);
     float wire=1.-smoothstep(.015,.049,min(cell.x,cell.y));
     wire=mix(wire,.119,smoothstep(.13,1.11,frequency));
     gl_FragColor=vec4(haze(mix(vec3(.39,.187,.121),vec3(.253,.162,.109),after),P),.807*wire);
   }`})
 build(screen,'手すりの網')
 frame.add();handle.add();const details=fine.add()
 return {group:q,details}
}
