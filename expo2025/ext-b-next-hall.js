// ガンダムの館の西隣の棟（34群）。粗い縦目の濃い灰色の外壁、張り出した黒い軒、鋼板の戸と小庇、雨樋。
// 協会の360度実写 962-4・962-3。元の面は淡い硝子のように光っていたため、平面形と高さはそのままに外壁を重ねる。
// 角の座標は元の面から。軒の厚み0.5mと張り出し0.38m、戸の幅0.9mと高さ4.1mは写真の角度から逆算（誤差0.1〜0.2m）。北東と北西の面は写真に写らず、同じ外壁と推定。
import * as T from './lib/three.module.min.js'
export const ring=[[-360.49,-231.25],[-353.38,-226.56],[-327.57,-265.67],[-339.18,-273.33],[-346.37,-262.44],[-354.02,-250.85],[-349.51,-247.88]]
const H=8.38,WALL=[.316,.315,.316],EAVE=[.105,.108,.11],STEEL=[.316,.325,.329],PIPE=[.079,.08,.081],PALE=[.70,.715,.72]
let grainTex
// 縦に流れる粗い塗り肌。1枚で横2.4m、縦3.2m。
function rough(){
 if(grainTex)return grainTex
 const w=128,h=128,a=new Uint8Array(w*h*4),hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
 const noise=(x,y,m,n)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),q=(c,d)=>hash((c%m+m)%m,(d%n+n)%n)
  return (q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=.74+.20*noise(x/2,y/16,64,8)+.14*noise(x/5.12+7,y/32,25,4)+.10*(hash(x,y)-.5)
  const i=(y*w+x)*4,k=Math.max(0,Math.min(255,v*235));a[i]=a[i+1]=a[i+2]=k;a[i+3]=255
 }
 const t=grainTex=new T.DataTexture(a,w,h)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
// 外形を外へdだけ広げた角。
function spread(d){
 const n=ring.length
 return ring.map((p,i)=>{
  const a=ring[(i+n-1)%n],b=ring[(i+1)%n],e=[p[0]-a[0],p[1]-a[1]],f=[b[0]-p[0],b[1]-p[1]],k=Math.hypot(...e),l=Math.hypot(...f)
  const m=[-e[1]/k,e[0]/k],q=[-f[1]/l,f[0]/l],s=1+m[0]*q[0]+m[1]*q[1]
  return [p[0]+(m[0]+q[0])*d/s,p[1]+(m[1]+q[1])*d/s]
 })
}
export function skin(group=34){
 const P=[],C=[],U=[],J=[]
 const quad=(rgb,a,b,c,d,uv)=>{const i=P.length/3;for(const p of [a,b,c,d]){P.push(...p);C.push(...rgb)}U.push(...(uv||[0,0,0,0,0,0,0,0]));J.push(i,i+1,i+2,i,i+2,i+3)}
 // 壁に沿う箱。pは壁の始点、eは壁の向き、oは外向き。s0〜s1、y0〜y1、奥行きd0〜d1。
 const box=(rgb,p,e,o,s0,s1,y0,y1,d0,d1)=>{
  const g=(s,y,d)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d]
  quad(rgb,g(s0,y0,d1),g(s1,y0,d1),g(s1,y1,d1),g(s0,y1,d1));quad(rgb,g(s1,y0,d1),g(s1,y0,d0),g(s1,y1,d0),g(s1,y1,d1))
  quad(rgb,g(s0,y0,d0),g(s0,y0,d1),g(s0,y1,d1),g(s0,y1,d0));quad(rgb,g(s0,y1,d1),g(s1,y1,d1),g(s1,y1,d0),g(s0,y1,d0));quad(rgb,g(s0,y0,d0),g(s1,y0,d0),g(s1,y0,d1),g(s0,y0,d1))
  quad(rgb,g(s1,y0,d0),g(s0,y0,d0),g(s0,y1,d0),g(s1,y1,d0))
 }
 const mesh=(mat,name,venue)=>{const g=new T.BufferGeometry(),n=P.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1));g.setIndex(J);g.computeVertexNormals()
  const m=new T.Mesh(g,mat);m.name=name;m.userData.group=group;return m}
 return {quad,box,mesh}
}
export function nextHall(meshes,light){
 const name='ガンダムの館の西隣の棟'
 const base=meshes.find(m=>m.userData.group===34&&m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0
 const clad=skin(),trim=skin(),n=ring.length,w=spread(.015),lo=spread(.02),mid=spread(.27),out=spread(.38),inn=spread(-.3)
 const low=8,top=8.5,flat=(p,y)=>[p[0],y,p[1]]
 let run=0
 for(let i=0;i<n;i++){
  const j=(i+1)%n,a=w[i],b=w[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=run/2.4,v=(run+l)/2.4;run+=l
  // 粗い塗り肌は南西を向く2面だけ。ほかの面は同じ灰色のなめらかな塗装（高精細の962-4）。
  if(i===0||i===5)clad.quad(WALL,flat(a,-.03),flat(b,-.03),flat(b,low),flat(a,low),[u,0,v,0,v,low/3.2,u,low/3.2])
  else trim.quad([.244,.245,.246],flat(a,-.03),flat(b,-.03),flat(b,low),flat(a,low))
  // 軒の下面、鼻先、笠木。鼻先の上下に細い見切り。
  trim.quad(EAVE,flat(lo[i],low-.05),flat(lo[j],low-.05),flat(mid[j],low-.05),flat(mid[i],low-.05))
  trim.quad([.09,.092,.094],flat(mid[i],low-.05),flat(mid[j],low-.05),flat(mid[j],low+.1),flat(mid[i],low+.1))
  trim.quad(EAVE,flat(mid[i],low+.1),flat(mid[j],low+.1),flat(out[j],low+.1),flat(out[i],low+.1))
  trim.quad([.132,.135,.139],flat(out[i],low+.1),flat(out[j],low+.1),flat(out[j],top),flat(out[i],top))
  trim.quad([.148,.15,.151],flat(out[i],top),flat(out[j],top),flat(inn[j],top),flat(inn[i],top))
  trim.quad(EAVE,flat(inn[j],top),flat(inn[i],top),flat(inn[i],H-.05),flat(inn[j],H-.05))
  const e=[(b[0]-a[0])/l,(b[1]-a[1])/l],o=[-e[1],e[0]]
  trim.box([.179,.18,.179],a,e,o,0,l,-.03,.16,0,.022)
  trim.box(EAVE,out[i],e,o,0,Math.hypot(out[j][0]-out[i][0],out[j][1]-out[i][1]),top-.07,top+.012,0,.018)
 }
 const side=i=>{const a=w[i],b=w[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l];return [a,e,[-e[1],e[0]],l]}
 // 正面。鋼板の戸、枠、把手、上の箱形の小庇、照明の縦棒、右端の雨樋。
 {
  const [p,e,o,l]=side(0),b=(c,...k)=>trim.box(c,p,e,o,...k)
  b([.222,.225,.229],.52,1.52,0,4.14,0,.035);b(STEEL,.58,1.46,.02,4.08,.03,.05)
  b([.2,.205,.21],.60,1.44,2.085,2.105,.05,.054)
  b(PIPE,1.33,1.38,.92,1.14,.05,.10);for(const y of [.35,1.15,1.9])b([.438,.44,.44],.565,.595,y,y+.12,.045,.066)
  b([.269,.275,.279],.43,1.61,4.1,4.72,0,.28);b(EAVE,.41,1.63,4.72,4.75,0,.30)
  b(PALE,.10,.17,3.9,4.95,.0,.07)
  b(PIPE,l-.22,l-.11,0,low,.05,.16);for(const y of [.5,2.3,4.1,5.9,7.6])b([.137,.14,.142],l-.25,l-.08,y,y+.05,0,.17)
  b([.34,.35,.365],1.86,2.0,3.98,4.1,0,.12);b([.31,.31,.313],1.12,1.3,7.42,7.5,0,.16)
  // 樋は軒下で斜めに折れ、下寄りに継手がある。
  b(PIPE,l-.24,l-.09,3.15,3.75,.05,.19)
 }
 // 西の面。換気の口、奥の縦長のがらり、足元の白い盤。面の始点は奥側。
 {
  const [p,e,o,l]=side(6),b=(c,...k)=>trim.box(c,p,e,o,...k)
  for(const [s,y]of [[7.4,4.75],[9.6,4.9],[12.2,5.0]]){b([.127,.13,.128],l-s-.11,l-s+.11,y,y+.22,0,.07);b([.211,.21,.21],l-s-.13,l-s+.13,y+.22,y+.25,0,.12)}
  b(EAVE,l-18.4,l-17.6,5.9,7.2,0,.05);for(let k=0;k<9;k++)b([.2,.2,.201],l-18.36,l-17.64,5.96+k*.135,5.99+k*.135,.05,.075)
  b(PALE,l-4.1,l-3.2,.12,2.85,.25,.8);b([.4,.42,.44],l-4.14,l-3.16,0,.12,.2,.85);b([.5,.52,.53],l-3.665,l-3.645,.15,2.8,.8,.806)
 }
 // 正面の前の白い平屋の仮設棟。空中写真で中心(-359.2,-223.9)、約4.6m×2.2m。高さは962-4の角度から約3m。
 {
  const e=[.834,.5505],o=[-.5505,.834],p=[-359.2,-223.9],b=(c,...k)=>trim.box(c,p,e,o,...k)
  b(PALE,-2.3,2.3,.1,2.88,-1.1,1.1);b([.4,.41,.42],-2.32,2.32,0,.1,-1.12,1.12);b([.80,.81,.80],-2.48,2.48,2.88,3.03,-1.28,1.28)
  for(let s=-1.84;s<2;s+=.92)for(const d of [-1.106,1.1])b([.56,.575,.585],s-.008,s+.008,.12,2.86,d,d+.006)
 }
 meshes.push(clad.mesh(light.material(10,rough(),[1,1,1],true),name+' 外壁',id),trim.mesh(light.material(10,null,[1,1,1],true),name+' 金物',id))
}

// 割り石を薄く積んだ壁。1枚で横2.4m、縦0.72mに8段。段ごとに長さと濃さが違う。
let stoneTex
export function courses(){
 if(stoneTex)return stoneTex
 const w=128,h=64,a=new Uint8Array(w*h*4),rnd=n=>{const v=Math.sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v)}
 for(let r=0;r<8;r++){
  const cut=[0];while(cut[cut.length-1]<w)cut.push(cut[cut.length-1]+14+Math.floor(rnd(r*31+cut.length)*24))
  for(let y=0;y<8;y++)for(let x=0;x<w;x++){
   let k=0;while(cut[k+1]<=x)k++
   const v=(.70+.30*rnd(r*57+k*7+.5))*(y===0?.66:y===7?1.06:1)*(x===cut[k]?.72:1)*(.94+.12*rnd(x*3.7+(r*8+y)*131.3)),i=((r*8+y)*w+x)*4,q=Math.min(255,v*225)
   a[i]=a[i+1]=a[i+2]=q;a[i+3]=255
  }
 }
 const t=stoneTex=new T.DataTexture(a,w,h)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
export const along=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l];return [a,e,[-e[1],e[0]],l]}
// 芝の広場の北西の棟の東の端。上は割り石の帯、その下は奥まった同じ割り石と明るい柱。高精細の962-3。
// 帯の高さ3.6〜5.15mと柱の位置は写真の角度から。帯の張り出し0.35mは影の出方からの推定。
function stoneEnd(clad,trim){
 const [p,e,o,l]=along([-395.82,-224.14],[-384.99,-240.42]),g=(s,y,d)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d],b=(c,...k)=>trim.box(c,p,e,o,...k)
 const face=(s0,s1,y0,y1,d0,d1)=>{const q=Math.hypot(s1-s0,d1-d0);clad.quad([.374,.37,.376],g(s0,y0,d0),g(s1,y0,d1),g(s1,y1,d1),g(s0,y1,d0),[0,y0/.72,q/2.4,y0/.72,q/2.4,y1/.72,0,y1/.72])}
 face(-.3,l+.1,3.6,5.15,.35,.35);face(l+.1,l+.1,3.6,5.15,.35,-.2);face(-.3,-.3,3.6,5.15,-.2,.35)
 trim.quad(EAVE,g(-.3,3.6,0),g(l+.1,3.6,0),g(l+.1,3.6,.35),g(-.3,3.6,.35))
 b([.197,.195,.198],-.32,l+.12,5.15,5.19,-.22,.37);trim.quad([.2,.205,.22],g(l+.1,4.3,-.2),g(-.3,4.3,-.2),g(-.3,5.15,-.2),g(l+.1,5.15,-.2))
 clad.quad([.27,.275,.295],g(0,-.03,.018),g(l,-.03,.018),g(l,3.6,.018),g(0,3.6,.018),[0,0,l/2.4,0,l/2.4,5,0,5])
 b([.047,.048,.05],.02,.23,.1,3.55,.018,.03)
 for(const s of [.27,1.07,3.03,4.77,6.57,8.39,10.3,12.19,14.21,16.06,18.01,l-.05])b([.50,.51,.53],s-.035,s+.035,-.03,3.6,.018,.09)
 b([.167,.165,.168],0,l,-.03,.12,.018,.05)
}
// 荷さばきの上屋。四方が開いた鉄骨に、緩い波板の屋根と蛍光灯が3列。962-3・4。平面は元の面、屋根の上端3.85mは写真の角度から。
export const shed=[[-382.06,-242.69],[-372.35,-236.2],[-364.12,-248.52],[-373.83,-255.01]]
// 平面形の辺から5cm以内に3点とも載り、高さtop以下で縦に立つ面だけを元の形から外す。
export function cutWalls(meshes,plan,edges,top){
 for(const m of meshes){
  const x=m.geometry?.index,q=m.geometry?.attributes?.position;if(!x||!q||m.isInstancedMesh)continue
  const I=x.array,sides=edges.map(n=>along(plan[n],plan[(n+1)%plan.length]));let hit=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2])continue
   const on=sides.map(()=>true);let lo=99,hi=-99
   for(let k=0;k<3;k++){
    const j=I[i+k],X=q.getX(j),Y=q.getY(j),Z=q.getZ(j);lo=Math.min(lo,Y);hi=Math.max(hi,Y)
    sides.forEach(([p,e,o,l],n)=>{const s=(X-p[0])*e[0]+(Z-p[1])*e[1];if(Math.abs((X-p[0])*o[0]+(Z-p[1])*o[1])>.05||s<-.05||s>l+.05)on[n]=false})
   }
   if(hi>top||hi-lo<.3||!on.some(Boolean))continue
   I[i+2]=I[i+1]=I[i];hit=1
  }
  if(hit)x.needsUpdate=true
 }
}
function openShed(meshes,trim){
 cutWalls(meshes,shed,[0,1,2,3],3.65)
 const STEELY=[.142,.142,.145],LAMP=[1,1,1]
 for(let n=0;n<4;n++){
  const [p,e,o,l]=along(shed[n],shed[(n+1)%4]),b=(c,...k)=>trim.box(c,p,e,o,...k)
  b(STEELY,-.02,l+.02,3.02,3.42,-.22,-.06);b([.19,.19,.192],-.02,l+.02,3.40,3.44,-.30,.0);b([.19,.19,.192],-.02,l+.02,3.0,3.03,-.26,-.02)
  const m=Math.max(2,Math.round(l/5))
  for(let i=0;i<m;i++){const s=Math.min(l-.2,Math.max(.2,l*i/m));b(STEELY,s-.1,s+.1,-.03,3.42,-.24,-.04);b([.24,.245,.26],s-.16,s+.16,-.03,.03,-.3,.02)}
  for(let s=.8;s<l-.4;s+=1.6)b([.105,.105,.11],s-.05,s+.05,3.10,3.62,-.05,.03)
 }
 {
  // 波板。山のピッチ0.33m、軒先で山と谷が見える。東西の縁は板金で包む。
  const [p,e,o,l]=along(shed[1],shed[2]),w=Math.hypot(shed[0][0]-shed[1][0],shed[0][1]-shed[1][1]),g=(s,y,d)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d]
  const n=Math.round((l+.5)/.33),R=[.585,.59,.587]
  for(let i=0;i<n;i++){
   const s=-.25+(l+.5)*i/n,t=(l+.5)/n,k=[[s,3.64],[s+t*.3,3.64],[s+t*.42,3.74],[s+t*.88,3.74],[s+t,3.64]]
   for(let j=0;j<4;j++){
    const [a,y]=k[j],[c,z]=k[j+1];trim.quad(R,g(a,y,.3),g(c,z,.3),g(c,z+.08,-w-.3),g(a,y+.08,-w-.3))
    trim.quad([.084,.085,.092],g(c,z-.01,.3),g(a,y-.01,.3),g(a,y+.07,-w-.3),g(c,z+.07,-w-.3))
   }
  }
  const [q,f,u,m]=along(shed[0],shed[1]);trim.box([.545,.55,.546],q,f,u,-.3,m+.3,3.60,3.85,.0,.3);
  const [r,h,v,c]=along(shed[2],shed[3]);trim.box([.545,.55,.546],r,h,v,-.3,c+.3,3.60,3.85,.0,.3)
  for(const d of [2.2,5.6,9])for(let s=1;s<l-1;s+=1.85){trim.box([.6,.61,.62],p,e,o,s-.02,s+1.27,3.09,3.14,-d-.06,-d+.06);trim.box(LAMP,p,e,o,s,s+1.25,3.055,3.09,-d-.035,-d+.035)}
 }
}
export function backSheds(meshes,light){
 const name='芝の広場の裏の棟',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,clad=skin(),trim=skin()
 openShed(meshes,trim);stoneEnd(clad,trim)
 meshes.push(clad.mesh(light.material(10,courses(),[1,1,1],true),name+' 外壁',id),trim.mesh(light.material(10,null,[1,1,1],true),name+' 金物',id))
}
