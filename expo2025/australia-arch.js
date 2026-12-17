// 台帳036。開口の内側、見上げた壁にある二連器具。外側アーチの形と演出はそのまま。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'
export function australiaArch(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-31-0')
 const name='C15 軒下の二連器具'
 if(!base||meshes.some(m=>m.name===name))return
 const g=base.geometry,{position:p}=g.attributes,I=g.index.array
 if(I.length!==9725*3)return
 const x=-102.96172333,z=-254.71366882,c=-.99433920747,s=.10625133529
 for(const [k,u,y]of [[0,2.75,7.526],[1,25.487,7.525],[2,2.095,13.952]]){
  const i=I[9149*3+k]
  if(Math.hypot(x+c*u-p.getX(i),z-s*u-p.getZ(i),y-p.getY(i))>.006)return
 }
 const P=[],C=[],J=[]
 function quad(t,...pts){
  const i=P.length/3
  for(const [u,y,d]of pts){
   P.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d)
   C.push(...t)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const back=[.235,.216,.212],side=[.267,.262,.265],dark=[.184,.17,.19],lens=[.84,.804,.75]
 function unit(x,y,w,h,d,on){
  // 組の向かって右側だけに、夜の資料で明るい長方形が見える。
  const a=[x-w,y-h,-.006],b=[x+w,y-h,-.006],e=[x+w,y+h,-.006],f=[x-w,y+h,-.006]
  const w2=w-.019,m=[x-w2,y-h+.032,d-.086],n=[x+w2,y-h+.032,d-.086]
  const j=[x+w2,y+h-.026,d],k=[x-w2,y+h-.026,d]
  quad(back,a,b,n,m);quad(side,b,e,j,n);quad(side,e,f,k,j);quad(side,f,a,m,k)
  if(!on){quad(dark,m,n,j,k);return}
  const at=(a,b)=>[x+a*(w2-.041),m[1]+(k[1]-m[1])*b,m[2]+(k[2]-m[2])*b]
  const r=at(-1,.224),t=at(1,.224),u=at(1,.767),v=at(-1,.767)
  quad(dark,m,n,t,r);quad(dark,n,j,u,t);quad(dark,j,k,v,u);quad(dark,k,m,r,v)
  quad(lens,r,t,u,v)
 }
 // 左端は点群で器具の出を読めない。確認できた2組目以降の7組だけ。
 for(const [l,r,d,e]of [
  [9.19,9.807,.326,.39],[11.16,11.798,.328,.41],[13.02,13.65,.317,.427],
  [14.862,15.50,.305,.41],[16.84,17.46,.32,.395],[18.68,19.31,.312,.38],[20.66,21.283,.323,.39]
 ]){
  unit(l,7.734,.304,.142,d,false)
  unit(r,7.783,.286,.19,e,true)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geometry.setIndex(J);geometry.computeVertexNormals()
 const mat=new T.ShaderMaterial({
  vertexShader:vert,vertexColors:true,uniforms:light.uniforms,side:T.DoubleSide,
  fragmentShader:varying+air+shade+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    float on=max(night,after);
    vec3 n=normalize(toolNormal);
    vec3 c=col*mix(.52+.31*lightAt(P,n),.31,on);
    c+=step(.7,col.r)*vec3(1.53,.87,.64)*on;
    gl_FragColor=vec4(haze(c,P),1.);
   }`
 })
 const m=new T.Mesh(geometry,mat)
 m.name=name;m.userData.group=31;meshes.push(m)
}
