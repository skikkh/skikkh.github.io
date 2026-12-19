// 台帳085。列の入口の赤い壁と外側の折返しの間。側面と鼻先は元の形状を残す。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
export function omanEnds(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-67-0')
 const name='S15 通路入口の透明庇'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue:v}}=base.geometry,I=index.array
 if(I.length!==20165*3)return
 const x=-164.45718384,z=16.68708038,s=-.01381572259,c=.99990455577
 const P=[],C=[],J=[],drop=[]
 const bottom=5.445,top=5.969
 for(const [j,Y] of [[10452,top],[10869,bottom]]){
  for(let k=j*3;k<(j+6)*3;k+=3){
   if(I[k]===I[k+1]||I[k]===I[k+2])return
   for(const i of [I[k],I[k+1],I[k+2]]){
    const a=p.getX(i)-x,b=p.getZ(i)-z,u=c*a-s*b,d=s*a+c*b
    if(u<-.253||u>2.384||d< -1.934||d>8.371||Math.abs(p.getY(i)-Y)>.002)return
   }
   drop.push(k)
  }
 }
 function quad(color,...pts){
  const i=P.length/3
  for(const [u,y,d]of pts){
   P.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d)
   C.push(...color)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const upper=[.68,.695,.705],under=[.425,.452,.489],rim=[.483,.502,.541]
 function flat(L,R,A,B,y,col){
  quad(col,[L,y,A],[L,y,B],[R,y,B],[R,y,A])
 }
 function strip(L,R,A,B){
  flat(L,R,A,B,top,upper)
  flat(L,R,B,A,bottom,under)
 }
 // 両端の壁の位置が奥行方向に約6m違う。中央を閉じていた上下面だけを抜く。
 strip(-.251,0,0,8.369);strip(2.088,2.382,6.036,8.369)
 strip(0,2.088,-1.932,.194);strip(0,2.088,5.974,6.092);strip(0,2.088,8.101,8.369)
 for(const [a,b]of [[.194,5.974],[6.092,8.101]]){
  quad(rim,[0,bottom,a],[2.088,bottom,a],[2.088,top,a],[0,top,a])
  quad(rim,[0,bottom,b],[0,top,b],[2.088,top,b],[2.088,bottom,b])
  quad(under,[0,bottom,a],[0,top,a],[0,top,b],[0,bottom,b])
  quad(under,[2.088,bottom,b],[2.088,top,b],[2.088,top,a],[2.088,bottom,a])
 }
 // S15外観2・859-4。透明部の長辺に沿う黒い見切りと薄い銀色の受け。
 for(const [a,b]of [[.194,5.974],[6.092,8.101]])for(const l of [0,2.088]){
  const t=l===0?1:-1,m=l+t*.064,n=l+t*.088
  flat(Math.min(l,m),Math.max(l,m),b,a,5.433,[.041,.043,.044])
  flat(Math.min(m,n),Math.max(m,n),b,a,5.457,under)
  for(const [u,low,high,col]of [[m,5.433,5.457,under],[n,5.457,5.473,rim]]){
   const [h,k]=l===0?[b,a]:[a,b]
   quad(col,[u,low,h],[u,high,h],[u,high,k],[u,low,k])
  }
 }
 // S15外観2。右袖の二つの黒い突出部。機能や発光は未特定。
 for(const u of [2.92,3.91]){
  const a=u-.068,b=u+.068,y=4.024,h=4.122,z=6.04,t=6.24
  const dark=[.029,.027,.027]
  quad(dark,[a,y-.052,t],[b,y-.052,t],[b,h-.052,t],[a,h-.052,t])
  for(const x of [a,b])quad(dark,[x,y,z],[x,y-.052,t],[x,h-.052,t],[x,h,z])
  for(const v of [y,h])quad(dark,[a,v,z],[b,v,z],[b,v-.052,t],[a,v-.052,t])
 }
 const split=J.length
 for(const [a,b]of [[.194,5.974],[6.092,8.101]])flat(0,2.088,a,b,5.473,upper)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(v.getX(I[drop[0]])),1))
 geometry.setIndex(J);geometry.computeVertexNormals()
 geometry.addGroup(0,split,0)
 geometry.addGroup(split,J.length-split,1)
 const frame=light.material(0,null,[1,1,1],true,true,67)
 const pane=new T.ShaderMaterial({
  uniforms:light.uniforms,transparent:true,vertexShader:vert,side:T.DoubleSide,depthWrite:false,
  fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 view=normalize(P-cameraPosition);
    float edge=pow(1.-abs(view.y),4.);
    vec3 sky=atmosphere(normalize(vec3(view.x,abs(view.y),view.z)));
    vec3 c=mix(vec3(.39,.425,.447)*(1.-.84*night),sky,.47);
    gl_FragColor=vec4(haze(c,P),.27+.39*edge);
   }`
 })
 pane.forceSinglePass=true
 frame.addEventListener('dispose',()=>pane.dispose())
 const m=new T.Mesh(geometry,[frame,pane])
 m.userData.group=67;m.name=name
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}


// S15。859-3とOman News Agencyの正面で確認した、手前の英字と一段奥のアラビア文字。
// timber の同じ壁内にある縦書きと赤い下地は変更しない。
export function omanName(ring,light){
 const m=ring.find(o=>o.userData.group===103)
 if(!m||m.geometry.index.count!==168627||ring.some(o=>o.name==='S15 赤い袖壁の金属文字'))return
 const {index,attributes:{position:p}}=m.geometry,I=index.array
 const drop=[],pos=[],uv=[],counts=[0,0,0,0]
 for(let j=15592*3;j<18000*3;j+=3){
  let l=Infinity,h=-Infinity
  for(let k=j;k<j+3;k++){
   const i=I[k],d=p.getZ(i)-.013815*(p.getX(i)+174)
   l=Math.min(l,d);h=Math.max(h,d)
  }
  const english=h>35.195&&h<35.22&&l>35.163
  if(!english&&!(h>34.61&&h<34.625&&l>34.578))continue
  const cap=l>(english?35.195:34.61)
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x< -172.23||x> -169.63||y<.74||y>1.44||z<34.63||z>35.27)return
   pos.push(x,y,z);uv.push(cap?1:0,0)
  }
  counts[(english?0:2)+(cap?0:1)]++
  drop.push(j)
 }
 if(counts.join()!=='275,590,181,382')return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 const mat=new T.ShaderMaterial({vertexShader:vert,uniforms:light.uniforms,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P);
  // 点群・モデルの丸めによる表面の法線の乱れは平面ごとに除く。
  vec3 n=U.x>.5?normalize(vec3(-.013815,0.,1.)):normalize(cross(dFdx(P),dFdy(P)));
  vec3 r=reflect(-v,n);
  float on=max(night,smoothstep(.15,.8,after));
  float edge=pow(1.-clamp(abs(dot(v,n)),0.,1.),4.);
  vec3 sky=atmosphere(normalize(vec3(r.x,max(.015,r.y),r.z)));
  vec3 ground=vec3(.515,.509,.482)*(.98-.705*on);
  vec3 env=mix(ground,sky,smoothstep(-.16,.27,r.y));
  vec3 alloy=vec3(.98,.883,.73);
  float gloss=pow(max(0.,dot(r,sun)),61.);
  vec3 face=env*mix(alloy,vec3(.977),.32+.55*edge);
  face+=alloy*(.106+.72*gloss)*(1.-.84*on);
  vec3 side=vec3(.86,.574,.245)*(.81+.19*n.y)*(1.-.8*on)+.31*env;
  gl_FragColor=vec4(haze(mix(side,face,U.x),P),1.);
 }`})
 const sign=new T.Mesh(g,mat)
 sign.name='S15 赤い袖壁の金属文字'
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;ring.push(sign)
}
