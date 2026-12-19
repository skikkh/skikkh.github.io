// C01 / 11-2。11-5 の正面入口と11-0 のルクセンブルク館から独立した中庭側。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function nepalCourt(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-11-0')
 if(!m||meshes.some(o=>o.name==='C01 中庭窓'))return
 const g=m.geometry,I=g.index.array,p=g.attributes.position
 const cuts=[3798,3799,3802],doors=[3951,3952,3955,3956,4034,4035,4036,4037]
 const wall=[215.0770569,-161.8961487,.84091611,.5411655]
 const door=[229.95169,-187.82686,.80617315,-.59167968]
 const vertex=(i,[x,z,s,c])=>[(p.getX(i)-x)*c-(p.getZ(i)-z)*s,p.getY(i),(p.getX(i)-x)*s+(p.getZ(i)-z)*c]
 if(I.length<4038*3)return
 for(const t of cuts.concat(doors)){
  const isDoor=t>3900
  if(I[t*3]===I[t*3+1])return
  for(let k=0;k<3;k++){
   const [u,h,d]=vertex(I[t*3+k],isDoor?door:wall)
   if(Math.abs(d)>.009||u<-.01||u>(isDoor?4.77:27.97)||h>(isDoor?2.49:6.43))return
  }
 }
 const P=[],U=[],J=[]
 let basis=wall
 function quad(k,a,b,c,d){
  const [X,Z,s,r]=basis,i=P.length/3
  for(const [x,y,z]of [a,b,c,d]){P.push(X+r*x+s*z,y,Z+r*z-s*x);U.push(k,0)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 function front(k,l,r,y,h,z){quad(k,[l,y,z],[r,y,z],[r,h,z],[l,h,z])}
 function bead(k,l,r,y,h,z,w){
  front(k,l,r,y,h,w)
  for(const x of [l,r])quad(k,[x,y,z],[x,y,w],[x,h,w],[x,h,z])
  for(const t of [y,h])quad(k,[l,t,z],[r,t,z],[r,t,w],[l,t,w])
 }
 // 旧窓だけを切り取り、残りの煉瓦面の全属性を同じ三角形内で補間する。
 const props=Object.entries(g.attributes),extra=props.map(()=>[]),refs=[]
 function point(i){
  const [x,y]=vertex(i,wall)
  return [x,y,...props.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))]
 }
 function slice(poly,j,b,sign){
  const out=[]
  for(let k=0;k<poly.length;k++){
   const a=poly[k],d=poly[(k+1)%poly.length],f=(a[j]-b)*sign,h=(d[j]-b)*sign
   if(f>=0)out.push(a)
   if(f*h<0)out.push(a.map((v,i)=>v+(d[i]-v)*f/(f-h)))
  }
  return out
 }
 function keep(poly){
  if(poly.length<3)return
  const base=p.count+extra[0].length/props[0][1].itemSize
  for(const [j,t]of poly.entries()){
   let k=2
   props.forEach(([,a],i)=>{for(let h=0;h<a.itemSize;h++)extra[i].push(t[k++])})
   if(j>1)refs.push(base,base+j-1,base+j)
  }
 }
 const ranges=[[10.207,12.908],[13.54,16.224],[16.864,19.55],[20.15,22.866]]
 for(const i of cuts){
  let poly=[0,1,2].map(k=>point(I[i*3+k]))
  keep(slice(poly,1,4.374,-1));keep(slice(poly,1,6.219,1))
  poly=slice(slice(poly,1,4.374,1),1,6.219,-1)
  for(const [l,r]of ranges){keep(slice(poly,0,l,-1));poly=slice(poly,0,r,1)}
  keep(poly)
 }
 for(const [l,r]of ranges){
  const t=4.374,h=6.219
  for(const x of [l,r-.046])bead(0,x,x+.046,t,h,-.053,.012)
  for(const y of [t,h-.049])bead(0,l+.046,r-.046,y,y+.049,-.053,.012)
  bead(0,l-.005,r+.005,h,h+.027,-.007,.075)
  for(let j=0;j<3;j++){
   const a=l+(r-l)*j/3,b=l+(r-l)*(j+1)/3
   front(1,a+(j?.028:.046),b-(j===2?.046:.028),t+.049,h-.049,-.049)
   // NAMASTE ねぱーる 図8。大枠の中央にも細い縦桟、上窓に横桟。
   const mid=(a+b)*.5
   bead(2,mid-.018,mid+.018,t+.049,h-.049,-.048,.005)
   bead(0,a+(j?.028:.046),b-(j===2?.046:.028),5.405,5.433,-.047,.004)
   if(j>0)bead(2,a-.028,a+.028,t+.049,h-.049,-.052,.009)
  }
 }
 // 連続する赤い垂れ幕。窓の範囲内だけに留め、店舗表示や下の出入口には触れない。
 const l0=ranges[0][0],l1=ranges.at(-1)[1]
 bead(0,l0,l1,4.335,4.374,-.003,.103)
 for(let i=0;i<280;i++){
  const u=l0+(l1-l0)*i/280,v=l0+(l1-l0)*(i+1)/280
  const fold=j=>.118+.019*(j%2)+.006*Math.sin(.43*j)
  const drop=j=>4.147+.012*Math.sin(j*.47)+.008*(j%2)
  quad(5,[u,drop(i),fold(i)],[v,drop(i+1),fold(i+1)],[v,4.345,.101],[u,4.345,.101])
  quad(6,[u,drop(i)-.011,fold(i)],[v,drop(i+1)-.011,fold(i+1)],[v,drop(i+1),fold(i+1)],[u,drop(i),fold(i)])
 }
 basis=door
 for(const l of [0,3.857]){
  const r=l+.895,d=l?.004:0
  for(const x of [l,r-.047])bead(3,x,x+.047,.102,2.476,d,d+.029)
  for(const y of [.102,2.026,2.413])bead(3,l+.047,r-.047,y,y+.063,d,d+.029)
  for(let j=0;j<3;j++){
   const x=l+.047+j*.283
   front(1,x,x+.235,2.089,2.413,d+.002)
   if(j<2)bead(3,x+.235,x+.283,2.089,2.413,d,d+.029)
  }
  front(4,l+.047,r-.047,.165,2.026,d+.002)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(J)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  vec3 color=U.x<.5?vec3(.219,.156,.112):U.x<2.5?vec3(.617,.502,.375):vec3(.17,.108,.077);
  if(U.x>4.5)color=U.x>5.5?vec3(.68,.416,.157):vec3(.716,.039,.063);
  float dusk=max(after,night);
  color*=mix(.725+.34*max(dot(n,sun),0.),.34+.53*exp(-.26*P.y),dusk);
  if(U.x==1.||U.x==4.){
   float edge=pow(1.-abs(dot(n,v)),3.);
   color=mix(vec3(.205,.178,.16)*(U.x==4.?.62:1.)*(1.-.41*dusk),atmosphere(reflect(-v,n)),.09+.37*edge);
  }
  // 上部4組の窓のうち、庇の下と下枠に沿うガラス面だけ接触陰。
  if(U.x==1.&&P.y>4.374&&P.y<6.219){
   float d=min(P.y-4.423,6.17-P.y);
   color*=.78+.22*smoothstep(0.,.084,d);
  }
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const mesh=new T.Mesh(geo,mat);mesh.name='C01 中庭窓';mesh.userData.group=11
 const next=Array.from(I)
 for(const i of cuts.concat(doors))next[i*3+1]=next[i*3+2]=next[i*3]
 props.forEach(([key,a],i)=>{
  const array=new a.array.constructor(a.array.length+extra[i].length)
  array.set(a.array);array.set(extra[i],a.array.length)
  g.setAttribute(key,new T.BufferAttribute(array,a.itemSize,a.normalized))
 })
 g.setIndex(next.concat(refs))
 meshes.push(mesh)
}
