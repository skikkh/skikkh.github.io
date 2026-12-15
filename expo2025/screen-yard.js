// 24-2。06OC95673Bで別々に測定した奥壁、機器、手前の格子。
// 既存の躯体は左壁端（測量 -4.148m）を -4.809m に合わせる。
import * as T from './lib/three.module.min.js'
export function screenYard({l,h,b,t,box,metal,pieces,holes,finish}){
 const grid=new T.BoxGeometry(),rods=pieces(10,grid)
 const solid=pieces(9),bar=(x,X,y,Y,z,Z,c=0x62696c)=>box(x,X,y,Y,z,Z,c,metal)
 const body=(x,X,y,Y,z,Z,c)=>box(x,X,y,Y,z,Z,c,solid)
 const shift=l+4.148
 holes.push([l-.004,h+.004,b-.004,t+.004])
 body(l,h,b,t,-.984,-.931,0x747b7e)
 body(l,h,2.894,t,-.931,-.001,0x858988)
 // 上端の小さな出。標記は読めないので追加しない。
 for(const x of [-3.77,-2.32,-.775,1.04,1.797,2.225]){
  bar(x+shift-.059,x+shift+.059,2.558,2.673,-.931,-.842,0x858a8d)
 }
 for(const [a,e,levels]of [
  [-2.53,-1.394,[.294,.414,.558,.702,.774,.912,1.044]],
  [.303,1.425,[.246,.384,.522,.654,.78,.894,1.032]]
 ]){
  const f=a+shift,g=e+shift
  body(f,g,.165,1.103,-.931,-.508,0x757c7c)
  for(const x of [f,g-.033])bar(x,x+.033,.165,1.103,-.508,-.398,0x8a9091)
  for(const y of levels)metal((f+g)/2,y,-.451,g-f-.066,.026,.135,0x8d9292,0,-.316)
 }
 // 前面は柱芯間隔約2m。水平、垂直の測量ピークはそれぞれ約123、40mm。
 const wire=0x5a6263,post=0x6d7375
 const rise=x=>.0042*(x-l)
 for(const center of [-3.172,-1.172,.828,2.844]){
  const x=center+shift,y=1.786+rise(x)
  bar(x-.029,x+.029,b,y,-.251,-.195,post)
  metal(x,y+.205,-.088,.057,.473,.052,post,0,.572)
 }
 for(let x=shift-5.072;x<h;x+=.03965){
  if(x>l+.004&&x<h-.004)box(x-.0027,x+.0027,b,1.788+rise(x),-.209,-.203,wire,rods)
 }
 const roll=Math.atan(.0042)
 for(let j=0;j<15;j++){
  const y=.004+j*.124
  rods((l+h)/2,y+rise(h)/2,-.2,h-l,.006,.006,wire,0,0,roll)
 }
 for(const [y,z]of [[1.89,-.119],[2.018,-.046],[2.146,.026]]){
  rods((l+h)/2,y+rise(h)/2,z,h-l,.009,.009,wire,0,0,roll)
 }
 bar(2.17+shift,2.58+shift,1.56,1.828,-.203,-.18,0x939694)
 // 影の最小画素は近距離で37mm。細線だけを深度パスから外す。
 // 実体は全ての通常視点に残し、支柱・表示・機器は本来の影を残す。
 const root=finish()
 const mesh=root.children.find(o=>o.geometry===grid)
 // 網目が一画素を切るときだけ、投影した線幅に応じて金属の寄与を減らす。
 const m=mesh.material
 m.side=T.FrontSide
 m.transparent=true
 m.depthWrite=false
 m.fragmentShader='#define main wireSurface\n'+m.fragmentShader+`
 #undef main
 void main(){
  wireSurface();
  vec2 span=fwidth(U);
  gl_FragColor.a=clamp(1./max(1.,max(span.x,span.y)),.13,1.);
 }`
 mesh.onBeforeRender=(_renderer,_scene,camera,geometry,material)=>{
  if(camera.isOrthographicCamera&&material.isMeshDepthMaterial)geometry.setDrawRange(0,0)
 }
 mesh.onAfterRender=()=>grid.setDrawRange(0,Infinity)
 return {root,holes}
}

// 地形の判定だけでは左側の網を通り抜ける。奥壁から格子の手前までだけを補う。
export function screenYardBlocked(x,z){
 const a=x+578.82424057,c=z+661.56129174
 if(Math.abs(a)>5||Math.abs(c)>4)return false
 const u=.83102745*a+.55623141*c,v=-.55623141*a+.83102745*c
 return u>=-4.8089&&u<=2.8673&&v>=-.984&&v<.012
}
