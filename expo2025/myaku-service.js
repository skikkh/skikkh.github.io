// 検品062。5/23 1:26:43の背面と南東隅。白い交換器と上部の角形フード。向き・寸法は点群の断面。
// P14西端の用途が確認できない設備・扉の前・仮設の列整理は増やさない。
import * as T from './lib/three.module.min.js'
const a=.958534,b=.284978
const row1=[5.275,6.476,7.61,8.735,9.872],row2=[19.795,20.783,21.771,22.759]
export function myakuServiceBlocked(x,z){
 if(x<266||x>291||z<41.3||z>53)return false
 const u=(296.75-x)*a+(25.39-z)*b,d=(296.75-x)*b-(25.39-z)*a-25.89
 return d>-.07&&(u>-.18&&u<2.23&&d<1.517||u>4.52&&u<10.62&&d<1.01||u>19.11&&u<23.427&&d<.931)
}
export function myakuService(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-47-0')
 if(src?.geometry.attributes.position.count!==32070||meshes.some(m=>m.name==='添付7 背面の角形装置と配管'))return
 const P=[],C=[],J=[],U=[]
 function point(x,h,d,c,s=-1,t=0){
  P.push(296.75-a*x-b*(25.89+d),h,25.39-b*x+a*(25.89+d))
  C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
  U.push(s,t)
 }
 const rect=[[-1,-1],[1,-1],[1,1],[-1,1]]
 function box(u,y,d,w,h,l,c){
  let k=P.length/3
  for(const r of [-.5,.5])for(const [i,j]of rect)point(u+w*.5*i,y+h*.5*j,d+l*r,c)
  J.push(k,k+1,k+2,k,k+2,k+3,k+4,k+5,k+6,k+4,k+6,k+7)
  for(let j=0;j<4;j++){
   const k1=j+k,k2=k+(j+1)%4
   J.push(k1,k2,k1+4,k1+4,k2,k2+4)
  }
 }
 const white=0xd2d2c8,edge=0x676c71,trim=0x999d9d,pipe=0x393d3e
 // 位置は壁からの出。中央背面の立ち上がりは上下の連続を確認できた範囲だけ。
 for(const u of [.842,11.115,12.92,23.78,25.44,35.86]){
  box(u,5.858,.417,.824,1.005,.779,edge)
  box(u,6.357,.411,.852,.043,.815,trim)
  box(u,5.339,.433,.826,.033,.766,0x2c2e31)
  box(u,5.391,.811,.819,.119,.045,0x484748)
  for(const i of [-.358,.358])box(u+i,5.13,.052,.048,.41,.095,pipe)
 }
 for(const u of [6.56,7.004,19.276,31.697]){
  box(u,2.395,.211,.087,4.75,.095,pipe)
  for(const y of [.49,2.34,4.61])box(u,y,.136,.111,.046,.27,edge)
 }
 for(const u of [.458,1.576]){
  box(u,1.257,.839,.842,2.317,.901,white)
  box(u,.067,.823,.885,.141,.947,edge)
  box(u,2.43,.823,.884,.052,.949,0xbfc0b9)
  box(u,1.573,1.302,.096,.114,.031,edge)
 }
 for(const [row,w,d]of [[row1,1.054,.783],[row2,.911,.68]]){
  for(const u of row){
   for(const i of [-.32,.32])box(u+w*i,.104,d-.229,.141,.224,.529,edge)
   box(u,.739,d-.214,w,1.05,.435,white)
   box(u,1.283,d-.216,w+.014,.043,.463,0xb5b8b9)
   box(u+w*.298,.747,d+.017,.012,1.008,.023,trim)
   const k=P.length/3
   for(const [i,j]of rect)point(u-w*.073+.381*i,.746+.381*j,d+.014,0x6e7473,.5+i*.5,.5+j*.5)
   J.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 const g=new T.BufferGeometry()
 for(const [nm,c,n]of [['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(nm,new T.Float32BufferAttribute(c,n))
 g.setIndex(J)
 const m=light.material(0,null,[1,1,1],true)
 const hook='vec3 base=tint*col;'
 m.fragmentShader=m.fragmentShader.replace(hook,hook+`
 if(U.x>=0.){
  float r=length(U-vec2(.5));
  if(r>.5)discard;
  float pixel=max(fwidth(r),.001);
  base=mix(base,vec3(.626,.632,.621),smoothstep(.42,.49,r));
  base*=1.-.22*(1.-smoothstep(.052,.106,r));
 }`)
 const shell=new T.Mesh(g,m)
 shell.userData.group=47;shell.name='添付7 背面の角形装置と配管'
 meshes.push(shell)
}
