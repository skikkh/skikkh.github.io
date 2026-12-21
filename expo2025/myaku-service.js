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
 const body=J.length
 // 5月23日 5208秒、東側から見た掲示。上の二段と下の図を別枠とし、本文は行別に濃淡を保つ。
 function notice(){
  const quad=(depth,color,x0,y0,x1,y1,x2,y2,x3,y3)=>{
   const k=P.length/3
   for(const [x,t]of [[x0,y0],[x1,y1],[x2,y2],[x3,y3]])point(.024-depth*.00065,1.801-t*.00461,1.073-x*.00460,color)
   J.push(k,k+2,k+1,k,k+3,k+2)
  }
  const draw=(z,col,x,y,w,h)=>quad(z,col,x,y,x+w,y,x+w,y+h,x,y+h)
  draw(0,0xf2eee8,0,0,100,70)
  draw(0,0xf2efeb,0,72,100,68)
  const ink=[0,0xb0aca9,0x716e6c,0x39363a]
  const levels='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
  for(const [x,y,w,seq] of [
   [7,5,80,'05554lpkEk0k0kkkF4004FkAkgkkkk4ppl44kkkkkkll0klGq'],
   [7,11,84,'005lll5lllpFFGFl50ll5l5lp4lkll4l1lllllkklllllFFFlll'],
   [7,17,56,'gklllll000kllFFFFFFFpFpllllllllBl0'],
   [7,23,83,'AkgkkEAkkgkVkEkkEkkkg00AAgEkkkkEkkkkkkkkEUEEEEUUEEk'],
   [7,28,15,'FllFkl000'],
   [7,40,83,'FFkAk000kk1l0AAkEkkk0kkAAg00gBgAAkgggg0gkkkkgglGFgg'],
   [7,46,84,'lllFk00000lBkFBklkkkAZVFVFFFZZFl00AEEkkFVVVEEZZVAkk'],
   [7,52,26,'kkkFAkkgFkgAAAg0'],
   [12,57,38,'FFFFFFkkp0kkA.ZEkEEZZZF'],
   [12,63,69,'FFVZFZ.VZVFVk00kFkkkkFBkkkFFAEZZZVFVZZVBkk']
  ]){
   for(let row=0;row<3;row++){
    const tone=i=>levels.indexOf(seq[i])>>(4-2*row)&3
    for(let i=0;i<seq.length;){
     let j=i+1
     while(j<seq.length&&tone(j)===tone(i))j++
     if(tone(i))draw(1,ink[tone(i)],x+w*i/seq.length,y-1.84+row*1.22,w*(j-i)/seq.length-.07,1.21)
     i=j
    }
   }
  }
  // 図の外周と色分け。縮尺と凡例の語句は断定しない。
  draw(1,0x334846,3,74,20,7)
  draw(2,0xbdc2b5,4,76,16,3)
  draw(1,0x215449,23,75,23,2.2)
  const green=0x325b51
  quad(1,green,3,90,32,86,44,110,3,117)
  quad(2,0x79a595,4,91,16,89,17,94,4,96)
  quad(2,0x649789,19,89,30,87,32,93,21,95)
  quad(2,0xbac4b6,5,98,27,94,30,101,8,109)
  quad(2,0x679484,29,95,36,97,38,104,32,100)
  quad(2,green,4,112,42,108,45,130,4,129)
  quad(3,0x7fb0a0,8,113,35,103,41,110,18,123)
  quad(3,0x4d8474,4,113,11,116,17,129,6,127)
  quad(5,0x781328,19,122,38,110,44,118,23,130)
  quad(3,green,43,109,63,119,60,130,34,129)
  quad(4,0x85a596,44,116,57,120,55,126,42,123)
  quad(4,0x560e1b,58,120,63,119,61,129,56,129)
  quad(4,0x6b9d8a,39,125,48,127,46,129,35,128)
  // 右上の青空と建物の帯、下の小図2枚、最下行。
  draw(1,0x1d2e4c,46,74,51,22)
  quad(2,0x426499,47,76,94,75,96,82,48,81)
  quad(3,0x9facc1,76,81,84,76,90,78,86,81)
  draw(2,0x26272b,47,84,50,12)
  draw(3,0x4f4348,72,86,23,2)
  draw(3,0x52474a,77,89,3,6)
  draw(3,0x61494d,93,89,2,6)
  draw(1,0x969590,46,96,51,6)
  draw(1,0xd4adb0,76,102,21,11)
  draw(2,0x83555c,76,102,2,10)
  draw(2,0x6b454b,94,102,2,10)
  draw(1,0xbba5a2,62,112,12,1.6)
  draw(1,0xb77b84,76,117,21,13)
  quad(2,0x743538,76,117,93,118,95,123,84,121)
  quad(2,0x863d47,76,127,91,124,95,127,76,130)
  draw(1,0xd0b6b6,12,132,61,6)
 }
 notice()
 const printed=J.length
 const g=new T.BufferGeometry()
 for(const [nm,c,n]of [['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(nm,new T.Float32BufferAttribute(c,n))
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
  const dx=eye[12]-289.10,dz=eye[14]-51.02
  const show=material===m&&dx*a+dz*b>0&&dx*dx+dz*dz+(eye[13]-1.48)**2<100
  g.setDrawRange(0,near?J.length:show?printed:body)
 }
 shell.userData.group=47;shell.name='添付7 背面の角形装置と配管'
 meshes.push(shell)
}
