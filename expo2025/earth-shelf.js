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
 // 217-0・4。下・中・上段の軒裏の測点をつなぎ、木口と下面を別の面にする。
 for(const [l,r,y,d,h,w] of [[-.891,10.319,2.449,5.241,.219,.31],[-.386,9.813,3.353,4.74,.181,.183],[.26,9.163,4.104,4.095,.208,.221]]){
  const at=(u,a,v)=>[u,y+a,d-.00234*(u-l)+v]
  const point=(j,n)=>{
   const u=l+(r-l)*j/n
   const base=-h+.012*Math.sin(17.7*u)+.009*Math.cos(39.2*u)
   const tip=.021+.011*Math.sin(u*29.)
   return [at(u,0,0),at(u,base,tip),at(u,base+.041,-w),at(u,0,-w)]
  }
  const n=Math.ceil((r-l)/.087)
  let past=point(0,n)
  quad(4,...past)
  for(let j=1;j<=n;j++){
   const next=point(j,n)
   for(let k=0;k<3;k++)quad(k===0?3:4,past[k],next[k],next[k+1],past[k+1])
   past=next
  }
  quad(4,...past)
 }
 // 公式217-0・4。入口両側の列と左側の折返し。誘導帯の横断と通行判定の追加はしない。
 const posts=[[3.931,5.442],[4.045,4.176],[3.985,2.838],[3.997,1.043],[6.259,4.404],[6.261,2.955],[6.187,1.125],[2.575,5.64],[2.354,4.323],[.586,4.289],[.363,5.524]]
 for(const [u,d]of posts){
  const start=P.length/3
  let h=0
  for(const [rad,y]of [[.159,-.008],[.159,.021],[.026,.041],[.026,.87],[.048,.87],[.048,.964],[.002,.964]]){
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5,r=u+rad*Math.cos(a),w=d+rad*Math.sin(a)
    P.push(x+c*r+s*w,y,z+c*w-s*r)
    U.push(5,0)
    if(h){
     const l=start+(h-1)*10+j,t=start+(h-1)*10+(j+1)%10
     I.push(l,l+10,t,t,l+10,t+10)
    }
   }
   h++
  }
  for(let j=1;j<9;j++)I.push(start+60,start+61+j,start+60+j)
 }
 for(const [a,b]of [[0,1],[1,2],[2,3],[4,5],[5,6],[7,8],[9,10]]){
  const [u,d]=posts[a],[r,w]=posts[b]
  quad(6,[u,.886,d],[r,.886,w],[r,.94,w],[u,.94,d])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  float fibreWidth=fwidth(dot(P.xz,vec2(.526975,-.849881))*226.+P.y*27.);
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
  if(U.x>4.5){col=(U.x<5.5?vec3(.078,.074,.088):vec3(.047,.04,.058))*mix(1.,.46,dusk);}else if(U.x>2.5){
   float u=dot(P.xz-vec2(-53.232033,47.4823),vec2(.526975,-.849881));
   float freq=u*226.+P.y*27.;
   float grain=sin(freq)*.064+sin(freq*1.933)*.045;
   float tuft=sin(37.*u+P.y*2.)*.086+sin(91.*u)*.048;
   float cut=1.-smoothstep(.65,3.1,fibreWidth);
   float edge=U.x<3.5?1.:.67;
   col=vec3(.353,.249,.178)*edge*(1.+tuft+grain*cut)*mix(1.,.37,dusk);
  }
  gl_FragColor=vec4(haze(col,P),1.);
 }`})
 const item=new T.Mesh(geo,mat);item.name='X07 入口のれん';item.userData.group=66
 meshes.push(item)
}
