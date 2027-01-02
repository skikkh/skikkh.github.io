// 北欧館（P36）の前の植え床。砂利の縁を残し、内側に丈のある草と、枯れた花穂の立つ株を茂らせる。
// 根拠: 協会の360度実写 38-0、38-4。株数と一株ごとの位置は推定。草の形は担当Sの共通の手本。
import * as T from './lib/three.module.min.js'
import {longTuft,turfTuft} from './ext-common-s-turf.js'
const X=58.673305,Z=184.997736,A=.95846419,B=.28521289,front=6.98
const line=[[-1.72,6.13],[-1,5.39],[0,4.67],[1,4.32],[2,4.22],[3,4.36],[4,4.61],[5,4.92],[6,5.17],[7,5.36],[8,5.46],[9,5.46],[10,5.34],[11.05,5.14]]
const back=u=>{for(let i=1;i<line.length;i++)if(u<=line[i][0]){const [a,b]=line[i-1],[c,d]=line[i];return b+(d-b)*(u-a)/(c-a)}return 5.14}
// 枯れた花穂の株。細い茎が分かれ、先に小さな褐色の粒の房がつく。高さ1。
function seedHeads(){
 let s=4177;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),P=[],C=[],J=[]
 const rod=(a,b,w,c)=>{const k=P.length/3,d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),e=new T.Vector3(d.z,0,-d.x);if(e.lengthSq()<1e-4)e.set(1,0,0);e.normalize();const f=e.clone().cross(d)
  for(const [p,t] of [[a,1],[b,.6]])for(let j=0;j<3;j++){const q=j*2.094;P.push(p[0]+w*t*(e.x*Math.cos(q)+f.x*Math.sin(q)),p[1]+w*t*(e.y*Math.cos(q)+f.y*Math.sin(q)),p[2]+w*t*(e.z*Math.cos(q)+f.z*Math.sin(q)));C.push(...c)}
  for(let j=0;j<3;j++){const n=(j+1)%3;J.push(k+j,k+n,k+3+n,k+j,k+3+n,k+3+j)}}
 for(let i=0;i<7;i++){
  const a=i*.9+r(),h=.72+.28*r(),l=.10+.14*r(),x=.10*Math.cos(a),z=.10*Math.sin(a),m=[x+l*.5*Math.cos(a),h*.62,z+l*.5*Math.sin(a)],stem=[.30,.225,.13]
  rod([x*.4,0,z*.4],m,.0055,stem)
  for(let j=0;j<5;j++){
   const q=a+(j-2)*.8+r()*.4,o=.05+.07*r(),t=[m[0]+o*Math.cos(q)+l*.3*Math.cos(a),h*(.86+.14*r()),m[2]+o*Math.sin(q)+l*.3*Math.sin(a)]
   rod(m,t,.0035,stem)
   for(let k=0;k<5;k++){const v=.75+.5*r(),y=t[1]-.05*r(),c=[t[0]+.05*(r()-.5),y,t[2]+.05*(r()-.5)],g=.011+.007*r(),b=P.length/3
    for(const [dx,dy,dz] of [[g,0,0],[-g*.5,0,g*.87],[-g*.5,0,-g*.87],[0,g*1.2,0],[0,-g*1.2,0]]){P.push(c[0]+dx,c[1]+dy,c[2]+dz);C.push(.245*v,.155*v,.095*v)}
    J.push(b,b+3,b+1,b+1,b+3,b+2,b+2,b+3,b,b,b+1,b+4,b+1,b+2,b+4,b+2,b,b+4)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals();return g
}
export function nordicBed(scene,light,ground){
 let s=3607;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const grass=[],heads=[]
 for(let u=-1.2;u<10.9;u+=.21)for(let d=back(u)+.24;d<front-.32;d+=.21){
  const a=u+.12*(r()-.5),b=d+.12*(r()-.5),f=(b-back(a))/(front-back(a))
  // 右の端（u>8.5）は低くまばら、中ほどは丈が高い。前の縁は低い。
  const mid=Math.max(0,Math.min(1,(9.2-a)/3))*Math.max(.35,Math.min(1,(a+2)/2.4)),h=(.22+.34*mid)*(1-.38*f*f)*(.75+.5*r())
  if(r()>.45+.5*mid)continue
  const x=X+A*a-B*b,z=Z+B*a+A*b,y=ground(x,z)
  grass.push([x,y,z,h,r()*6.283])
  if(f<.62&&r()<.30*mid)heads.push([x,y,z,.62+.30*r(),r()*6.283])
 }
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(const [name,geo,list,w] of [['北欧館の前の草',longTuft(true),grass,.42],['北欧館の前の枯れた花穂',seedHeads(),heads,1]]){
  const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([x,y,z,h,a],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(h*w,h,h*w))))
  mesh.name=name;mesh.computeBoundingSphere();scene.add(mesh)
 }
}
// いのちのあかしの中庭、銀杏の根元の丸い土手（garden-spring.js）。色だけだった面に、短い草を隙間なく立てる。
export function springTurf(scene,light,cx=-34.219,cz=2.366,base=0){
 const inner=[[.5,1.55],[.8,1.46],[1.28,1.368],[1.8,1.273],[2.16,1.21],[2.55,1.106],[2.87,1.047],[3.06,.99]],outer=[[3.68,.76],[3.74,.797],[3.838,.785],[3.926,.703],[4.01,.6],[4.115,.433],[4.205,.312],[4.31,.148],[4.40,.04]]
 let s=9341;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),list=[]
 const at=(p,q)=>{for(let i=1;i<p.length;i++)if(q<=p[i][0]){const t=(q-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[i-1][1]+t*(p[i][1]-p[i-1][1])}return p.at(-1)[1]}
 for(const p of [inner,outer])for(let q=p[0][0];q<p.at(-1)[0];q+=.115){
  const n=Math.round(6.283*q/.15)
  for(let i=0;i<n;i++){const a=6.283*(i+.8*r())/n,d=Math.min(p.at(-1)[0],q+.1*r());list.push([cx+d*Math.cos(a),base+at(p,d)-.01,cz+d*Math.sin(a),.09+.12*r()*r()+.03*r(),r()*6.283])}
 }
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 // 約60mより遠くでは、同じ場所と丈のまま、株を半分、葉を6枚にし、その分だけ株の幅を広げて、覆う面積をほぼ同じにする。葉は立体のまま残す
 const make=(geo,rows,w,name)=>{const mesh=new T.InstancedMesh(geo,mat,rows.length);rows.forEach(([x,y,z,h,a],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(w,h,w))));mesh.name=name;mesh.computeBoundingSphere();scene.add(mesh);return mesh}
 const full=make(turfTuft(15),list,.13,'いのちのあかしの中庭の土手の草'),far=make(turfTuft(6),list.filter((_,i)=>i%2===0),.45,'いのちのあかしの中庭の土手の草（離れた形）')
 return {update(p){const out=Math.hypot(p.x-cx,p.y,p.z-cz)>60;full.visible=!out;far.visible=out}}
}
