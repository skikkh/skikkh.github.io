// X07　Inochi-17 正面・左から見える4枚ののれんと壁面の館名。
// 元の黒壁、別に作られた樽、棚と点字誘導路はそのまま残す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const glyph={
 E:[[9,10,1,10,1,0,9,0],[1,5,8,5]],A:[[.3,0,4.4,10,5.6,10,9.7,0],[2,3.4,8,3.4]],
 R:[[1,0,1,10,6.4,10,8.7,9,9.1,6.6,7.6,5,1,5],[5.8,5,9.3,0]],
 T:[[0,10,10,10],[5,10,5,0]],H:[[1,0,1,10],[9,0,9,10],[1,5,9,5]],
 M:[[.6,0,.6,10,5,4.1,9.4,10,9.4,0]],I:[[5,0,5,10]],D:[[1,0,1,10,5,10,8,9,9.4,6.5,9.4,3.5,8,1,5,0,1,0]],
 K:[[1,10,1,0],[9,10,1,4,9,0]],S:[[8.7,8.9,6.6,10,3.2,10,1.2,8.6,1.2,6.7,3.2,5.6,7.4,4.7,8.7,3.3,8.7,1.4,6.9,0,3,0,.9,1]],
 U:[[1,10,1,2.5,2.4,.5,5,0,7.6,.5,9,2.5,9,10]]
}
export function earthShelf(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-66-0')
 if(!base||base.geometry.index.count!==7325*3||meshes.some(m=>m.name==='X07 入口のれん'))return
 const src=base.geometry,p=src.attributes.position
 const x=-53.232033,z=47.4823,s=.84988076,c=.52697502
 for(const id of [6746,6749]){
  const i=src.index.getX(id*3)
  if(Math.abs((p.getX(i)-x)*s+(p.getZ(i)-z)*c)>.006)return
 }
 const P=[],U=[],I=[]
 function quad(k,a,b,d,e){
  const j=P.length/3
  for(const [u,y,v]of [a,b,d,e]){P.push(x+c*u+s*v,y,z+c*v-s*u);U.push(k,0)}
  I.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 幅と高さは写真上の開口との比で推定。取付上端は地図の壁面に戻す。
 const depth=.092
 for(let i=0;i<4;i++){
  const l=.178+.824*i,r=l+.799
  quad(0,[l,2.344,depth],[r,2.344,depth],[r,3.83,depth],[l,3.83,depth])
  quad(0,[l,3.83,depth],[r,3.83,depth],[r,3.83,0],[l,3.83,0])
 }
 function letter(k,ch,cx,y,size,w,d){
  const t=size*.1
  for(const pts of glyph[ch])for(let i=2;i<pts.length;i+=2){
   const ax=cx+t*(pts[i-2]-5),ay=y+t*pts[i-1],bx=cx+t*(pts[i]-5),by=y+t*pts[i+1]
   const f=w*.5/Math.hypot(bx-ax,by-ay),a=(bx-ax)*f,b=(by-ay)*f
   // 相接する線の端だけ延ばす。はみ出す文字は作らない。
   const e=i===2?0:.47,h=i+2===pts.length?0:.47
   quad(k,[ax+b-e*a,ay-a-e*b,d],[bx+b+h*a,by-a+h*b,d],[bx-b+h*a,by+a+h*b,d],[ax-b-e*a,ay+a-e*b,d])
  }
 }
 ;[...'ITADAKI'].forEach((ch,i)=>letter(1,ch,.775+i*.397,3.18,.226,.034,depth+.004))
 ;[...'MASU'].forEach((ch,i)=>letter(1,ch,.404+i*.393,2.755,.225,.034,depth+.004))
 for(const [word,start,y]of [['EARTH',3.073,2.65],['MART',3.112,2.559]]){
  ;[...word].forEach((ch,i)=>letter(1,ch,start+.073*i,y,.056,.009,depth+.004))
 }
 ;[...'EARTH MART'].forEach((ch,i)=>{if(ch!==' ')letter(2,ch,4.921+i*.152,1.431,.149,.026,.008)})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float dusk=max(after,night);
  float dist=length(cameraPosition-P);
  vec3 cloth=vec3(.792,.754,.672)*mix(.73,.49,dusk);
  vec3 ink=vec3(.092,.077,.069);
  vec3 col=cloth;
  if(U.x==1.){
   float fade=P.y<2.7?smoothstep(3.,11.,dist):smoothstep(18.,42.,dist);
   col=mix(ink,cloth,fade);
  }
  if(U.x==2.)col=mix(vec3(.78,.76,.70),vec3(.49,.392,.267),dusk);
  // 217-0・4。深い軒下の上端と左の折込み。文字面と布を一緒に陰に入れる。
  if(U.x<1.5){
   float u=dot(P.xz-vec2(-53.232033,47.4823),vec2(.52697502,-.84988076));
   float eave=1.-smoothstep(3.23,3.83,P.y);
   float left=smoothstep(.178,.49,u);
   float shade=(.52+.48*eave)*(.39+.61*left);
   col*=mix(.23+.55*shade,shade,dusk);
  }
  gl_FragColor=vec4(haze(col,P),1.);
 }`})
 const item=new T.Mesh(geo,mat);item.name='X07 入口のれん';item.userData.group=66
 meshes.push(item)
}
