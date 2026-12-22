// C02の前面で、規格型枠の重ね継ぎ、見切り、既存の立体館名を除く足元の線灯を個別に取り出す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const place=(x,y,z)=>[192.891+.86015*x+.51004*z,y,-201.804+.51004*x-.86015*z]
export function luxFrame(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-11-0')
 if(!src||src.geometry.index.count!==7097*3)return
 const g=src.geometry,a=g.index.array,p=g.attributes.position
 const pos=[],uv=[],idx=[],removed=[]
 function quad(id,l,r,s,t){
  const k=pos.length/3
  for(const q of [l,r,s,t]){pos.push(...q);uv.push(id,0)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 for(const [face,x,z,w,n,east,foot,count=2] of [
  [5990,14.683,9.079,6.374,6,0,1],[6078,8.309,7.275,3.901,4,0,1],
  [5936,4.407,11.929,5.451,5,0,1],[5903,17.371,-10.972,10.882,7,1,1],
  [6023,14.683,4.472,4.607,6,1,1,3],[6028,16.465,-.09,4.562,5,1,1],
  [6052,8.309,9.079,4.607,6,-1,1,4],
  [5965,16.465,4.472,1.782,5,0,0]
 ]){
  const at=(u,y,d)=>east?place(x+d*east,y,z+u*east):place(x-u,y,z+d)
  const b=at(0,0,0)
  for(let j=face*3;j<face*3+count*3;j++){
   const k=a[j],dx=p.getX(k)-b[0],dz=p.getZ(k)-b[2]
   if(Math.abs(east?.86015*dx+.51004*dz:.51004*dx-.86015*dz)>.008)return
  }
  for(let j=0;j<count;j++)removed.push((face+j)*3)
  function segment(kind,l,r,lo,hi,out,depth){
   if(face===6052&&hi<=3.73){if(l>=1.804)return;r=Math.min(1.804,r)}
   const q=(u,h,d)=>at(u,h,d)
   const R=[q(l,lo,out),q(r,lo,out),q(r,hi,out),q(l,hi,out)]
   quad(kind,...R)
   if(!depth)return
   const B=[q(l,lo,out-depth),q(r,lo,out-depth),q(r,hi,out-depth),q(l,hi,out-depth)]
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(1,R[j],R[k],B[k],B[j])}
  }
  const top=[0,0,0,0,3.717,4.63,5.52,6.411][n],step=(top-.135)/n
  segment(1,0,w,-.025,.135,0,0)
  if(foot)segment(2,.016,w-.016,.082,.148,.032,.034)
  for(let row=0;row<n;row++){
   const lo=.135+row*step,hi=lo+step
   // 元立面の赤線・青線の組が各段で半枚ずれる。
   const origin=(n-1-row)%2?.39:1.292
   const joints=[0]
   for(let u=origin-.20;u<w-.02;u+=1.79)joints.push(u)
   joints.push(w)
   for(let j=1;j<joints.length;j++){
    const l=joints[j-1],r=joints[j],f=(j%2)*.011
    segment(0,l,r,lo,hi,f,.016)
    for(const [k,u]of [[3,l+.2],[4,l+.57]]){
     if(u+.025>=r||j===1)continue
     segment(k,u-.024,u+.024,lo+.045,hi-.044,f+.003,.003)
    }
   }
   segment(1,0,w,hi-.043,hi+.006,.048,.05)
   for(let u=.2;u<w-.048;u+=.895)segment(1,u-.036,u+.036,hi-.066,hi+.018,.067,.019)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,smoothstep(.15,.8,after));
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  // 会期映像20秒の型枠は、日の当たる舗装224に対し(21,31,35)〜(47,68,74)の緑みの黒。空の青は膜屋根に遮られて弱い。
  vec3 color=vec3(.096,.131,.142);
  if(U.x>.5)color=vec3(.178,.193,.221);
  if(U.x>2.5)color=U.x<3.5?vec3(.635,.178,.25):vec3(.131,.397,.689);

  color*=.72+.36*max(0.,dot(n,sun))+.09*pow(1.-abs(dot(n,v)),3.);
  // 濃色の型枠に映る空、膜下からの返り、基礎に沿う電球色。
  vec3 R=reflect(-v,n);
  float face=pow(1.-abs(dot(n,v)),3.);
  vec3 env=atmosphere(R);
  if(U.x<.5){
    env=mix(env,vec3(dot(env,vec3(.3,.59,.11)))*vec3(.93,1.04,1.03),.72*(1.-on));
    color+=env*(.058+.217*face)*(.35+.65*smoothstep(-.25,.17,R.y));
    color+=vec3(.056,.061,.062)*pow(max(0.,R.y),8.);
  }
  float court=1.-smoothstep(3.5,10.,dot(P.xz-vec2(192.891,-201.804),vec2(.86015,.51004)));
  vec3 bounce=mix(vec3(.021,.05,.212),vec3(.19,.025,.12),court);
  color=mix(color,color*vec3(.245,.239,.331)+vec3(.143,.084,.036)*exp(-3.3*P.y)
     +bounce*(.26+.48*face)*smoothstep(.35,5.2,P.y),on);
  if(U.x>1.5&&U.x<2.5)color=mix(vec3(.48,.45,.39),vec3(2.7,2.26,1.52),on);
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const m=new T.Mesh(geo,mat)
 m.userData.group=11;m.name='C02 外壁'
 for(const j of removed)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true;meshes.push(m)
}

// 既存の膜だけを分離。青く見える正面と中庭側の赤い照り返し。STDM 夜景と WyuyGVx_cTA 20.76秒。
export function luxRoof(ring,light){
 const src=ring.find(m=>m.userData.group===101&&m.userData.label==='signs')
 if(!src||src.geometry.index.count!==46251*3)return
 const g=src.geometry,p=g.attributes.position,a=g.index.array
 const idx=[],removed=[]
 const at=k=>new T.Vector3().fromBufferAttribute(p,a[k])
 for(let f=26219;f<=37902;f++){
  const j=f*3,l=at(j),r=at(j+1),t=at(j+2)
  if(Math.min(l.y,r.y,t.y)<5)continue
  if(l.x<174||l.x>215||l.z< -211||l.z> -164)return
  const n=r.sub(l).cross(t.sub(l))
  if(n.lengthSq()<.0004||Math.abs(n.normalize().y)<=.35)continue
  idx.push(a[j],a[j+1],a[j+2]);removed.push(j)
 }
 if(removed.length<8700||removed.length>8750)return
 // ナイトウハウス竣工写真。膜の11頂部の基部は各24頂点の二重輪。
 // 元の山形に合わせ外側12点に沿って暗い縁と小口を設ける。
 const crowns=[[188.067,-176.187,10.794],[179.931,-176.415,10.744],[191.422,-170.273,10.591],
 [184.743,-183.484,10.294],[196.524,-178.745,9.851],[202.712,-195.732,9.584],
 [195.511,-187.748,9.588],[204.002,-186.808,9.476],[196.592,-204.066,9.304],
 [191.196,-194.343,9.179],[209.106,-197.206,9.109]]
 const bands=[],tri=[]
 const points=new Set(a.subarray(26219*3,37903*3))
 for(const [x,z,h] of crowns){
  const outer=new Map()
  for(const i of points){
   if(Math.abs(p.getY(i)-h)>.045)continue
   const X=p.getX(i)-x,Z=p.getZ(i)-z,r=Math.hypot(X,Z)
   if(r<.525||r>.56)continue
   outer.set(X+','+Z,[X,Z,Math.atan2(Z,X)])
  }
  const loop=[...outer.values()].sort((a,b)=>a[2]-b[2])
  if(loop.length!==12)continue
  const start=bands.length/3
  for(const [X,Z] of loop){
   for(const [k,y] of [[1.075,-.063],[1.075,.061],[.879,.061]])
    bands.push(x+X*k,h+y,z+Z*k)
  }
  for(let i=0;i<12;i++)for(let k=0;k<2;k++){
   const l=start+i*3+k,r=start+((i+1)%12)*3+k
   tri.push(l,l+1,r,r,l+1,r+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',p);geo.setAttribute('uv',g.attributes.uv);geo.setIndex(idx)
 const weight=new Uint8Array(p.count)
 for(const i of new Set(idx)){
  for(const [x,z,h] of crowns){
   const r=Math.hypot(p.getX(i)-x,p.getZ(i)-z),height=p.getY(i)-h
   if(r<.55&&height>-.06)weight[i]=Math.max(weight[i],height>.7?52:221)
  }
 }
 geo.setAttribute('crownWash',new T.Uint8BufferAttribute(weight,1,true))
 const mat=light.material(0,src.material.uniforms.tex.value)
 mat.vertexShader='attribute float crownWash; varying float vCrown;\n'+mat.vertexShader.replace('U=uv;', 'U=uv; vCrown=crownWash;')
 mat.fragmentShader='varying float vCrown;\n'+mat.fragmentShader
 const marker='gl_FragColor=vec4(clamp(haze(result,P)'
 if(!mat.fragmentShader.includes(marker))return
 mat.fragmentShader=mat.fragmentShader.replace(marker,`
  vec3 tilt=normalize(cross(dFdx(P),dFdy(P)));
  float spread=.57+.29*abs(tilt.y)+.12*smoothstep(7.,11.6,P.y);
  vec2 luxP=P.xz-vec2(192.891,-201.804);
  vec2 luxUV=vec2(dot(luxP,vec2(.86015,.51004)),dot(luxP,vec2(-.51004,.86015)));
  float below=1.-smoothstep(-.2,.15,tilt.y);
  float warm=(1.-smoothstep(1.7,11.,luxUV.x))*(1.-smoothstep(4.,12.,luxUV.y));
  float rim=1.-smoothstep(4.,11.,luxUV.y);
  vec3 lower=mix(vec3(.074,.201,.91),vec3(1.,.023,.256),warm);
  vec3 upper=mix(vec3(.186,.316,.47),vec3(.43,.37,.662),rim*.6);
  vec3 tint=mix(upper,lower,below);
  result=mix(result,tint*spread+result*.21,max(night,smoothstep(.15,.8,after)));
  result+=vec3(.29,.294,.47)*vCrown*vCrown*max(night,smoothstep(.15,.8,after));
  `+marker)
 const m=new T.Mesh(geo,mat);m.name='C02 屋根膜'
 for(const j of removed)a[j+1]=a[j+2]=a[j]
 if(tri.length){
  const frame=new T.BufferGeometry()
  frame.setAttribute('position',new T.Float32BufferAttribute(bands,3));frame.setIndex(tri)
  frame.computeVertexNormals()
  const edge=new T.Mesh(frame,light.material(10,null,[.127,.137,.162]))
  edge.name='C02 屋根膜の頂部の輪';edge.userData.group=101
  m.add(edge)
 }
 g.index.needsUpdate=true;ring.push(m)
}
