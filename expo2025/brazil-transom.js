import {record,outline,within} from './ext-l-ink.js'
// 台帳066。既設の brazil-bay.js がガラス25面を交換した後の上段表示と左右の金物。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'

// 元の立面を幅17.15mに合わせて読み取った切文字。館名と投影は対象外。
function inscription(){
 const cv=document.createElement('canvas')
 cv.width=1793;cv.height=145
 const ctx=record(cv)
 ctx.strokeStyle='white';ctx.lineJoin='miter';ctx.lineWidth=6.1;ctx.lineCap='square'
 // 我々の存在の真意とは。
 const no='M3 122V72L16 54H86V109L75 125H51M16 122L64 55M3 122H16'
 const glyphs=[
  [0,'M92 38L128 23M117 29V122H104M93 58H186M94 91L133 78M145 22L181 124M168 26L177 50M180 69L146 122'],
  [0,'M319 36L285 97M307 61H360L333 110M315 95L343 124'],
  [416,no],
  [0,'M604 38H703M642 23L606 87M622 68V125M648 56H690L671 80V125H652M635 86H703'],
  [0,'M739 39H834M787 23L740 88M755 68V125M803 56V124M776 79H832M772 125H837'],
  [936,no],
  [0,'M1078 37H1168M1124 26V52M1094 94V52H1153V94ZM1094 66H1153M1094 80H1153M1075 107H1172M1100 117L1088 127M1149 117L1162 127'],
  [0,'M1317 25V35M1277 36H1358M1269 55H1368M1299 37L1306 54M1337 37L1330 54M1286 96V66H1351V96ZM1286 81H1351M1284 110L1270 122M1298 108V126H1344M1322 108L1332 116M1347 110L1364 127'],
  [0,'M1417 49L1441 85M1487 54L1420 102V126H1492'],
  [0,'M1590 40L1586 126M1604 61H1666M1644 39V124H1604L1615 101H1632L1662 127M1700 115A10.5 10.5 0 1 1 1679 115A10.5 10.5 0 1 1 1700 115Z']
 ]
 for(const [x,path]of glyphs){
  ctx.save();ctx.translate(x,0);outline(ctx,path,'#ffffff',{wide:6.1});ctx.restore()
 }
 const texture=new T.CanvasTexture(cv)
 texture.anisotropy=4
 return texture
}
export function brazilTransom(meshes,light){
 const name='P26 ガラス上段の表示と扉金物'
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 // 同じ区画の先行処理で面順が変わる。25面の交換に成功した子から夜間照明区画を引き継ぐ。
 const bay=base?.getObjectByName('外装066')
 if(!bay||meshes.some(m=>m.name===name))return
 const venue=bay.children.find(m=>m.geometry?.attributes.venue)?.geometry.attributes.venue
 if(!venue)return
 const P=[],C=[],U=[],J=[]
 const x=109.868526,z=84.299022,s=-.29804293,c=.95455247
 let swing=0,axis=0
 function quad(t,...q){
  const i=P.length/3
  for(let [u,y,d]of q){
   if(swing)[u,d]=[axis+swing*(d+.002),swing*(axis-u)-.002]
   P.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d)
   C.push(...t);U.push((u+9.4)/16.3,1-(6.18-y)*110/145)
  }
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 const edge=[.455,.457,.443],face=[.69,.68,.659],hinge=[.421,.433,.431]
 function box(u,y,w,h,d,e,t,back=false){
  const l=u-w/2,r=u+w/2,b=y-h/2,k=y+h/2
  const a=[l,b,e],v=[r,b,e],m=[r,k,e],n=[l,k,e]
  quad(t,a,v,m,n)
  quad(edge,[l,b,d],a,n,[l,k,d]);quad(edge,v,[r,b,d],[r,k,d],m)
  quad(edge,[l,b,d],[r,b,d],v,a);quad(edge,n,m,[r,k,d],[l,k,d])
  if(back)quad(edge,[r,b,d],[l,b,d],[l,k,d],[r,k,d])
 }
 for(const [a,b]of [[-7.2562,-4.3376],[1.7017,4.6203]]){
  const mid=(a+b)/2
  for(const dir of [-1,1]){
   const u=mid+dir*.154
   // 上下の框に取り付く縦棒。中央のガラスには接しない。
   swing=dir;axis=mid+dir*((b-a)/2-.31)
   box(u,1.593,.037,3.064,.054,.095,face,true)
   for(const y of [.095,3.087])box(u,y,.036,.048,-.002,.054,face)
   swing=0
   for(const y of [.246,.574,1.627,2.668,2.984])box(mid+dir*((b-a)/2-.31),y,.026,.189,-.002,.023,hinge)
  }
 }
 const split=J.length
 // 表示は薄い平らなもの。支柱の手前へはみ出さないようガラスごとに端を切る。
 const edges=[-9.4,-7.2562,-4.3376,-1.3169,1.7017,4.6203,6.9]
 for(let i=1;i<edges.length;i++){
  const l=edges[i-1]+.017,r=edges[i]-.017,d=-.036
  quad(face,[l,4.929,d],[r,4.929,d],[r,6.061,d],[l,6.061,d])
 }
 const geometry=new T.BufferGeometry()
 for(const [attr,values,size]of [['position',P,3],['color',C,3],['uv',U,2]])geometry.setAttribute(attr,new T.Float32BufferAttribute(values,size))
 geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(0)),1))
 geometry.setIndex(J);geometry.computeVertexNormals()
 geometry.addGroup(0,split,0);geometry.addGroup(split,J.length-split,1)
 const metal=light.material(0,null,[1,1,1],true,true,52)
 const ink=inscription()
 const text=new T.ShaderMaterial({
  uniforms:{...light.uniforms,ink:{value:ink}},transparent:true,depthWrite:false,
  vertexShader:vert,side:T.FrontSide,
  fragmentShader:varying+air+shade+`
   uniform float captureFloor;
   uniform sampler2D ink;
   void main(){
    if(P.y<captureFloor)discard;
    float a=texture2D(ink,U).a;
    if(a<.006)discard;
    float v=.69+.20*lightAt(P,normalize(toolNormal))-.16*night;
    // 11-4で昼の文字はガラスより明るい白。日没後は従前の投影時の透過感を保つ。
    v=mix(.938+.055*lightAt(P,normalize(toolNormal)),v,max(night,after));
    gl_FragColor=vec4(haze(vec3(.98,1.,1.)*v,P),a);
   }`
 })
 within(text,'ink',ink.image)
 metal.addEventListener('dispose',()=>{text.dispose();ink.dispose()})
 const m=new T.Mesh(geometry,[metal,text])
 m.name=name;m.userData.group=52;meshes.push(m)
}
