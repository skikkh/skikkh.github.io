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
