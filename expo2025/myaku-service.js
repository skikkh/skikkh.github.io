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
 const P=[],C=[],J=[],U=[],guards=[]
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
  // 5月23日 5203秒、窓側に見える切欠きと折れ。点群で6基とも上端が奥へ退く。
  // 壁に戻る上部・斜めの天板・下向きの開口を同じ断面で、前の箱を置き換える。
  const section=[[.022,5.615],[.167,5.615],[.167,5.082],[.853,5.082],[.853,6.0],[.406,6.414],[.022,6.414]]
  for(let j=0;j<section.length;j++){
   const [d,y]=section[j],[D,Y]=section[(j+1)%section.length]
   const c=[0x404347,0x4a4e55,0x282a2f,0x777e85,0x959a9e,0x828589,0x575c63][j]
   const k=P.length/3
   for(const x of [-.412,.412]){
    point(u+x,y,d,c);point(u+x,Y,D,c)
    point(u+x,5.764,.453,edge);point(u+x,y,d,edge);point(u+x,Y,D,edge)
   }
   J.push(k,k+1,k+6,k,k+6,k+5,k+2,k+3,k+4,k+7,k+9,k+8)
  }
  box(u,6.026,.018,.867,.854,.04,0x505359)
  box(u,5.076,.513,.85,.016,.718,0x303136)
  box(u,5.067,.515,.747,.012,.55,0x1c1e23)
 }
 for(const u of [6.56,7.004,19.276,31.697]){
  if(u>8)box(u,2.395,.211,.087,4.75,.095,pipe)
  else{
   // 5203秒で上端まで見える二本。上の曲がりは壁に戻す。
   let k=-1
   function loop(y,d,r){
    const j=P.length/3
    for(let i=0;i<8;i++){
     const t=i*Math.PI/4,v=.046*Math.cos(t)
     point(u+.046*Math.sin(t),y+v*Math.sin(r),d+v*Math.cos(r),0x272a2d)
     if(k>=0){
      const n=(i+1)%8
      J.push(k+i,k+n,j+n,k+i,j+n,j+i)
     }
    }
    k=j
   }
   loop(.02,.211,0)
   for(let i=0;i<=3;i++){
    const r=i*Math.PI/6
    loop(4.644+.126*Math.sin(r),.085+.126*Math.cos(r),r)
   }
   loop(4.77,-.012,Math.PI/2)
  }
  for(const y of [.49,2.34,4.61])box(u,y,.136,.111,.046,.27,edge)
 }
 for(const u of [.458,1.576]){
  box(u,1.257,.839,.842,2.317,.901,white)
  box(u,.067,.823,.885,.141,.947,edge)
  box(u,2.43,.823,.884,.052,.949,0xbfc0b9)
  box(u,1.573,1.302,.096,.114,.031,edge)
 }
 // 角の白い箱の外側。側板の上端の掛け金、掲示の台紙と下の点検蓋。
 // 写真の文字と図面そのものは再現しない。
 box(.031,2.387,.843,.019,.085,.126,edge)
 box(.032,1.479,.843,.013,.653,.474,0xe8e7e2)
 box(.031,.188,.84,.015,.187,.772,trim)
 box(.021,.188,.84,.009,.17,.752,white)
 for(const [row,w,d]of [[row1,1.054,.783],[row2,.911,.68]]){
  for(const u of row){
   for(const i of [-.32,.32])box(u+w*i,.104,d-.229,.141,.224,.529,edge)
   box(u,.739,d-.214,w,1.05,.435,white)
   box(u,1.283,d-.216,w+.014,.043,.463,0xb5b8b9)
   box(u+w*.298,.747,d+.017,.012,1.008,.023,trim)
   if(row===row1){
    // 5203、5208秒の東寄り5台だけ。円形部の手前に白い囲いと独立した縦材。
    const a=u-w*.073
    box(a,1.13,d+.058,.792,.05,.112,0xe1e1d9)
    for(const dir of [-1,1])box(a+dir*.366,.834,d+.055,.023,.568,.106,white)
    for(let n=-3;n<=3;n++){
     // 低い列の下端は左右ほど短い。円に沿って筐体へ折り返す。
     const k=P.length/3,x=n*.093,y=.746-Math.sqrt(.38*.38-x*x)
     for(const [h,r]of [[1.107,.102],[y+.039,.102],[y,.003]])
      for(const i of [-1,1])point(a+x+i*.006,h,d+r,white,-3+.5*i)
     for(const j of [k,k+2])guards.push(j,j+1,j+3,j,j+3,j+2)
    }
   }
   const k=P.length/3
   for(const [i,j]of rect)point(u-w*.073+.381*i,.746+.381*j,d+.014,0x6e7473,.5+i*.5,.5+j*.5)
   J.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 const g=new T.BufferGeometry()
 for(const [nm,c,n]of [['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(nm,new T.Float32BufferAttribute(c,n))
 const body=J.length
 J.push(...guards)
 g.setIndex(J)
 const m=light.material(0,null,[1,1,1],true)
 const hook='vec3 base=tint*col;'
 m.fragmentShader=m.fragmentShader.replace(hook,hook+`
 if(U.x< -1.5){
  // 遠い・斜めの両方で1画素未満の細い縦材を円形部の色へ寄せる。
  float width=max(fwidth(U.x),.001);
  if(width>1.08)discard;
  base=mix(base,vec3(.45,.465,.46),smoothstep(.47,1.08,width));
 }else if(U.x>=0.){
  float r=length(U-vec2(.5));
  if(r>.5)discard;
  float pixel=max(fwidth(r),.001);
  base=mix(base,vec3(.626,.632,.621),smoothstep(.42,.49,r));
  base*=1.-.22*(1.-smoothstep(.052,.106,r));
 }`)
 const shell=new T.Mesh(g,m)
 // 縦材のみを索引の末尾に置く。影地図、遠い位置、浅い角度で細い繰返しを省く。
 // 東の5台の最近点と視点の角度から、縦材の投影幅を近似する。
 shell.onBeforeRender=(_renderer,_scene,camera,_g,material)=>{
  const eye=camera.matrixWorld.elements,x=eye[12]-281.9,z=eye[14]-48.91
  const u=Math.max(0,Math.abs(a*x+b*z)-2.34),v=a*z-b*x
  const near=material===m&&camera.isPerspectiveCamera&&v>0&&3.48*camera.projectionMatrix.elements[5]*v>u*u+v*v
  g.setDrawRange(0,near?J.length:body)
 }
 shell.userData.group=47;shell.name='添付7 背面の角形装置と配管'
 meshes.push(shell)
}
