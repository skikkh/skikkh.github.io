// 092 ブルガリア館。入口の扉と外側の白い格子の奥にある窓。既存の格子や文字には触れない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
// 開扉写真でも中央に方立が残る。左右の扉・ガラス・押縁を一緒に引き込む。
// 距離は操作用の補間。開閉秒数や検知器の実仕様を表すものではない。
function doorShader(source){
 return source.replace('  P=world.xyz;', `
  vec2 offset=world.xz-vec2(-286.45,15.12);
  vec2 across=vec2(.07565,.997132);
  float depth=dot(offset,vec2(.997132,-.07565));
  if(depth>.28&&depth<.37&&world.y<2.8){
   vec2 pos=cameraPosition.xz-vec2(-286.45,15.12);
   float reach=length(vec2(max(0.,abs(dot(pos,across)-1.86)-1.24),dot(pos,vec2(.997132,-.07565))-.315));
   float opening=(1.-smoothstep(.98,2.62,reach))*(1.-smoothstep(2.8,4.3,cameraPosition.y));
   float shift=(dot(offset,across)<1.86?-1.26:1.26)*opening;
   world.x+=across.x*shift;world.z+=across.y*shift;
  }
  P=world.xyz;`)
}
export function bulgariaSash(meshes,light){
 const name='S12 白い格子の奥の窓と扉'
 const base=meshes.find(m=>m.userData.label==='3-77-0')
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,venue}}=base.geometry,I=index.array
 if(I.length!==8130*3)return
 const origin=-286.45,z=15.12,s=-.997132,c=.07565,k=c*c+s*s
 const ids=[8050,8051,8052,8053,8054,8055,8108,8109,8126,8127]
 const point=(i,j)=>{
  const k=I[i*3+j],x=p.getX(k)-origin,b=p.getZ(k)-z
  return [c*x-s*b,p.getY(k),s*x+c*b,uv.getX(k),uv.getY(k)]
 }
 for(const id of ids){
  if(I[id*3]===I[id*3+1])return
  for(let j=0;j<3;j++){
   const [x,y,d]=point(id,j)
   if(Math.abs(d+(id<8108?.0054:.308))>.002||x< -7.026||x>7.132||y<.268||y>6.645)return
  }
 }
 const P=[],U=[],J=[],panes=[]
 // 元面の矩形を窓ごとに区切る。外周は元の合わせ位置とUVを保持。
 const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
 function grid(A,B,D,xCuts,yCuts,recess){
  const xs=[A[0],...xCuts,B[0]],ys=[A[1],...yCuts,D[1]]
  const at=(u,y,w=0)=>{
   const a=mix(A,B,(u-A[0])/(B[0]-A[0]))
   const h=(y-A[1])/(D[1]-A[1])
   const v=a.map((x,i)=>x+h*(D[i]-A[i]))
   const d=v[2]-w
   return [origin+(c*v[0]+s*d)/k,v[1]+base.position.y,z+(-s*v[0]+c*d)/k,v[3],v[4]]
  }
  function quad(...corners){
   const j=P.length/3
   for(const [x,y,b,u,v]of corners){P.push(x,y,b);U.push(u,v)}
   J.push(j,j+1,j+2,j,j+2,j+3)
  }
  for(let j=1;j<ys.length;j++){
   const a=ys[j-1],b=ys[j]
   if(j%2){quad(at(xs[0],a),at(xs.at(-1),a),at(xs.at(-1),b),at(xs[0],b));continue}
   for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i],edge=[[l,a],[r,a],[r,b],[l,b]],face=edge.map(t=>at(...t))
    if(i%2){quad(...face);continue}
    const inset=edge.map(([u,y])=>at(u,y,recess))
    panes.push(inset.map(q=>q.slice(0,3)))
    for(let k=0;k<4;k++){const m=(k+1)%4;quad(face[k],face[m],inset[m],inset[k])}
   }
  }
 }
 const a=point(8051,0),b=point(8052,1),e=point(8051,2),f=point(8052,2)
 const cut=(x,r)=>mix(x,r,(e[1]-x[1])/(r[1]-x[1]))
 const l=cut(a,point(8054,1)),r=cut(b,point(8053,1))
 // 横材の上下は現地モデルの正射投影で読む。下3段のうち中央2列は入口用に空ける。
 const left=[-7.002,-5.45,-5.22,-3.65,-3.43,-1.86,-1.64,-.069]
 const right=[3.794,5.302,5.545,7.089]
 const low=[.414,1.183,1.3,2.063,2.186,2.946]
 grid(a,point(8051,1),l,left,low,.032)
 grid(point(8052,0),b,f,right,low,.032)
 grid(l,r,point(8054,1),[...left,.174,1.717,1.967,3.509,...right],[3.096,3.837,3.967,4.712,4.865,5.615,5.775,6.503],.032)
 // 扉は正面より約30cm奥。左右で元のUVが別の区画にある。
 const doors=J.length
 for(const j of [8108,8126]){
  const L=point(j+1,2),R=point(j,0)
  grid(L,R,point(j,2),j===8108?[L[0]+.185,R[0]-.119]:[L[0]+.076,R[0]-.202],[.435,1.326,1.48,2.355],.027)
 }
 // 遠くでは幅3cmの見込みが細い縞になりやすい。窓面からの離れが増したら扉を除く既存6面の表示に戻す。
 const close=J.length
 for(const i of ids.slice(0,6))for(let j=0;j<3;j++){
  const k=I[i*3+j]
  J.push(P.length/3)
  P.push(p.getX(k),p.getY(k)+base.position.y,p.getZ(k));U.push(uv.getX(k),uv.getY(k))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[8051*3])),1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,base.material.uniforms.tex.value,undefined,false,true,77))
 m.material.vertexShader=doorShader(m.material.vertexShader)
 // 入口写真の灰白色の戸框。庇下でもガラスの暗さとは分かれている。
 const exitColor='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 m.material.fragmentShader=m.material.fragmentShader.replace(exitColor,`
  float leafDepth=dot(P.xz-vec2(-286.45,15.12),vec2(.997132,-.07565));
  if(leafDepth>.28&&leafDepth<.37&&P.y<2.8)
   result=mix(result,vec3(.754,.746,.706),.76*(1.-max(night,after)));
  `+exitColor)
 g.setDrawRange(0,close)
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  const eye=camera.matrixWorld.elements,x=eye[12]-origin,t=eye[14]-z
  const near=Math.hypot(Math.max(0,Math.abs(c*x-s*t)-7.13),s*x+c*t,Math.max(0,eye[13]-6.64))<51
  if(near)g.setDrawRange(0,close)
  else g.setDrawRange(doors,J.length-doors)
 }
 m.name=name;m.userData.group=77
 for(const i of ids)I[i*3+1]=I[i*3+2]=I[i*3]
 index.needsUpdate=true;meshes.push(m)
 entranceBeads(meshes,light,panes,base,origin,z,c,s,k)
}

// S12 外観0・6・7・10。戸の四つのガラスと押縁を区別。
// 左右で框幅が異なるため、既存gridの実頂点から建具を組み立てる。
function entranceBeads(meshes,light,panes,base,origin,z,c,s,k){
 if(panes.length!==4+6*3+8*4)return
 const xyz=[],uv=[],ix=[]
 function add(pts,kind){
  const offset=xyz.length/3
  for(const pt of pts){xyz.push(...pt);uv.push(kind,0)}
  ix.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 for(const pane of panes){
  const [a,b,,d]=pane.map(q=>new T.Vector3(...q))
  const du=b.clone().sub(a),dv=d.clone().sub(a)
  const w=du.length(),h=dv.length()
  if(h<.82){add(pane,4);continue}
  if(w<1.3||w>1.4||h<.85||h>.91)return
  du.normalize();dv.normalize()
  const normal=new T.Vector3().crossVectors(du,dv).normalize()
  if(normal.x>-.99)return
  // 前縁は既存框を越えずに納める。幅は会期正面写真の比率から近似。
  const rim=(inset,out)=>[[inset,inset],[w-inset,inset],[w-inset,h-inset],[inset,h-inset]].map(
    ([x,y])=>a.clone().addScaledVector(du,x).addScaledVector(dv,y).addScaledVector(normal,out).toArray())
  const edge=rim(0,.024),bevel=rim(.019,.012),seal=rim(.026,.009)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   add([edge[j],edge[k],bevel[k],bevel[j]],0)
   add([bevel[j],bevel[k],seal[k],seal[j]],1)
  }
  add(seal,2)
 }
 // S12外観0・10。入口脇の太い見付けと横材を、奥の窓や前列の細材から分ける。
 // b77の区画境界で分割。奥行き・見付けは写真比率からの近似。
 const pt=(u,y,d)=>[origin+(c*u+s*d)/k,y+base.position.y,z+(-s*u+c*d)/k]
 function rail(l,r,a,b,front){
  const ring=d=>[pt(l,a,d),pt(r,a,d),pt(r,b,d),pt(l,b,d)]
  const face=ring(front),back=ring(-.007)
  add(face,3)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   add([back[i],back[j],face[j],face[i]],3)
  }
 }
 for(const u of [-5.335,-3.54,-1.75,.052,1.842,3.65,5.423]){
  const bottom=u>0&&u<3.7?3.086:.27
  rail(u-.054,u+.054,bottom,6.64,.103)
 }
 for(const y of [.344,1.242,2.124,3.021,3.902,4.789,5.695,6.572]){
  const min=y<3.09
  for(const [a,b] of (min?[[-7.024,-.038],[3.77,7.13]]:[[-7.024,7.13]]))
   rail(a,b,y-.043,y+.043,.064)
 }
 // 庇下の左右は二枚戸の外枠。開口を狭めず既存縦框内に収める。
 for(const u of [.052,3.678])rail(u-.062,u+.062,.27,2.795,.108)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,transparent:true,side:T.DoubleSide,vertexShader:doorShader(vert),fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 v=normalize(cameraPosition-P);
  vec3 r=reflect(-v,n);
  float grazing=pow(1.-clamp(dot(v,n),0.,1.),5.);
  float on=max(night,smoothstep(.13,.89,after));
  vec3 c;
  if(U.x>2.5&&U.x<3.5){
   float shade=.68+.18*n.y+.14*max(dot(n,sun),0.);
   // 既設の投光帯と同じ境界にそろえる。上側ほど照度が下がる。
   float u=dot(P.xz-vec2(-286.45,15.12),vec2(.07565,.997132));
   vec3 band=mix(vec3(.70,.745,.76),vec3(.13,.60,.24),smoothstep(-3.17,-1.89,u));
   band=mix(band,vec3(.74,.09,.085),smoothstep(1.96,3.13,u));
   float up=.56+.62*(1.-smoothstep(.24,7.88,P.y));
   // 4月29日の夜の映像2.00秒。投光は足元から見付けの正面に当たり、見込みと室内側は室内の桃色の照り返しだけ。戸口まわりも弱い。
   float front=smoothstep(.25,.85,dot(n.xz,vec2(-.997132,.07565)));
   float portal=smoothstep(-.35,.1,u)*(1.-smoothstep(3.6,4.05,u))*(1.-smoothstep(2.7,3.3,P.y));
   vec3 spill=vec3(.36,.135,.185)*(.62+.38*shade);
   c=mix(vec3(.82,.823,.804)*shade,mix(spill,band*up*(.49+.25*shade)+spill*.22,front*(1.-.72*portal)),on);
  }else if(U.x>1.5){
   float outside=smoothstep(-.3,.12,dot(cameraPosition.xz-vec2(-286.45,15.12),vec2(-.997132,.07565)));
   float ground=smoothstep(.01,.153,-r.y);
   vec3 paving=mix(vec3(.467,.514,.553),vec3(.107,.09,.125),on);
   vec3 reflected=mix(mix(vec3(.155,.182,.191),vec3(.066,.084,.121),on),atmosphere(r),smoothstep(.0,.45,r.y));
   reflected=mix(reflected,paving,ground);
   c=mix(vec3(.36,.39,.45),reflected,outside);
   float pane=step(3.5,U.x);
   float tint=mix(.692,.14,on)+.131*ground*(1.-on);
   c=mix(c,c*vec3(.43,.475,.54),outside*(1.-on)*(.93-.48*ground)*(.69+.26*pane));
   tint+=.048*pane*(1.-on);
   float alpha=mix(.1,tint+.36*grazing,outside);
   float farView=smoothstep(31.,50.,length(cameraPosition-P));
   gl_FragColor=vec4(haze(c,P),mix(min(alpha,.89),1.,farView));
   return;
  }else if(U.x>.5)c=vec3(.033,.036,.038)*(.97-.53*on);
  else c=vec3(.53,.55,.56)*(.62+.28*n.y+.22*max(0.,dot(n,sun)))*(1.-.72*on);
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 mat.forceSinglePass=true
 const obj=new T.Mesh(geo,mat)
 obj.name='S12 入口二枚戸の押縁とガラス'
 obj.userData.group=77
 meshes.push(obj)
}
