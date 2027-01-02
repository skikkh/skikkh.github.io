// 西ゲートの店舗棟の端、芝の広場の裏の棟、よしもと館の裏の棟、風の広場の店の端に残っていた、粗い写真を貼っただけの面を素材で作り直す。
// 形と寸法は元の面のまま。素材は協会の360度実写から: 926-4（割り石の壁）、928-1（店舗棟の端の黒い縦畝の壁）、567-1（白い板の壁）。
// 34-5の壁、41-3の北側、41-1の壁は写る資料が無いので、元の写真面の平均の明るさにそろえた。26-0の黒は歩行動画 m1eemoXK1sg の505秒と516秒の同じ造りの店舗棟で確かめた。屋根は空中写真の銀色の折板と白い板。
// 店舗棟の軒裏は、360度実写 929-4・932-3 と歩行動画 m1eemoXK1sg の200秒・230秒のどちらでも黒い。
import {band,eastBlue,eastRed,midBlue,midOrange} from './ext-b-shop-ribbon.js'
import * as T from './lib/three.module.min.js'
import {courses,skin,nextHall,backSheds,ring,shed} from './ext-b-next-hall.js'
import {dressingHouse} from './ext-b-dressing.js'
import {warehouses,clearPlan} from './ext-b-warehouses.js'
import {pavilionSkin} from './ext-b-pavilion.js'
import {clothRoof} from './ext-b-cloth-roof.js'
import {stall,stallWood,stallBoards} from './ext-b-stall.js'
import {pasonaRear,DRESS} from './ext-b-pasona-rear.js'
const S=(x0,z0,x1,z1,d)=>{const l=Math.hypot(x1-x0,z1-z0),o=[-(z1-z0)/l*d,(x1-x0)/l*d];return [[x0,z0],[x1,z1],[x1+o[0],z1+o[1]],[x0+o[0],z0+o[1]]]}
const market=(x,z,a,b,w,d0,d1)=>[[-w,d0],[w,d0],[w,d1],[-w,d1]].map(([u,d])=>[x-b*u+a*d,z+a*u+b*d])
// [平面、上端、壁の素材、壁の色、屋根の色、屋根の畝の向き(東西成分,南北成分)、店の正面の向き]
const STONE=[.374,.37,.376],BLACK=[.121,.122,.124],SOFFIT=[.31,.31,.313],SHADE=[.062,.063,.066],PALE=[.76,.775,.785],SHEET=[.717,.73,.715]
// 壁の色が null の棟は、別の部品が新しい壁を立て終えているので、裏に残る元の壁を消すだけにする。
// 店舗棟の正面の硝子（離れて見る形）。uは棟の中心から、向かって左が正の距離。近くで見る形を16m手前から見た並びと明るさに合わせた無地の割り付けで、写真は使わない。
// 種類: 曇り=白い膜を貼った硝子、暖=灯りのある店、茶・緑=暗い店、扉=黒い扉、棚=上が白く下が色とりどりの棚、木=上が生成りで下が板。
const FRONTS={
 '-462.411':{d:7.75,pane:1.05,bays:[[27.2,19.1,'曇り'],[18,9.45,'曇り'],[8.5,5.3,'曇り'],[5.3,3.15,'扉'],[3.15,-.05,'曇り'],[-1.05,-8.3,'暖'],[-9.35,-17.8,'茶'],[-20,-25.1,'緑'],[-25.1,-26.9,'白']]},
 '-538.737':{d:8.07,pane:1.24,bays:[[48,39.7,'黒'],[39.7,1.2,'生成り'],[1.2,-26.8,'棚'],[-26.8,-29.6,'緑'],[-29.6,-36.4,'棚'],[-36.4,-41,'暖'],[-41,-47.96,'店']]}
}
const GLAZE={曇り:[[.2,3.2,[.348,.362,.376]]],暖:[[.2,1,[.30,.27,.27]],[1,2.4,[.52,.44,.36]],[2.4,3.2,[.37,.335,.33]]],茶:[[.2,1.2,[.335,.30,.29]],[1.2,3.2,[.46,.425,.39]]],緑:[[.2,3.2,[.35,.37,.385]]],白:[[.05,2.9,[.64,.65,.67]]],扉:[[.05,2.5,[.12,.125,.135]],[2.5,3.2,[.40,.13,.13]]],
 棚:[[.2,2.1,[.50,.465,.505]],[2.1,3.2,[.786,.782,.811]]],生成り:[[.2,2.1,[.50,.455,.475]],[2.1,3.2,[.755,.715,.665]]],店:[[.2,1.1,[.52,.46,.42]],[1.1,2.2,[.72,.65,.57]],[2.2,3.2,[.52,.39,.42]]],黒:[[.05,3.2,BLACK]]}
// 夜の灯り。[暖かさ0〜1, 強さ]。強さが負の面は、面の色のまま光る。近い形を20時に同じ立ち位置で撮った明るさに合わせた。
const GLOW={曇り:[1,.47],暖:[1,.335],茶:[.35,.315],緑:[.4,.25],白:[.08,.385],棚:[.08,.385],生成り:[.85,.39],店:[.35,.32]}
const LIT=`if(U.y!=0.)result+=(U.y<0.?base*-U.y:mix(vec3(.92,1.,.97),vec3(1.,.76,.34),U.x)*U.y)*power;
  `
function shopGlass(light,key){
 const m=light.material(10,null,[1,1,1],true,false,key),a='if(any(isnan(result))'
 if(!m.fragmentShader.includes(a))throw Error('店の灯りの差し込み先がありません')
 m.fragmentShader=m.fragmentShader.replace(a,LIT+a);return m
}
function storefront(q,[x,z],a,b,{d,pane,bays}){
 const e=[-b,a],o=[a,b],p=[x,z],put=(c,u0,u1,y0,y1,k,g2=[0,0])=>{const g=(u,y)=>[p[0]+e[0]*u+o[0]*k,y,p[1]+e[1]*u+o[1]*k];q.quad(c,g(u1,y0),g(u0,y0),g(u0,y1),g(u1,y1),[...g2,...g2,...g2,...g2])}
 put(BLACK,-bays[0][0]-.6,bays[0][0]+.6,-.02,3.42,d)
 for(const [l,r,kind]of bays){
  for(const [y0,y1,c]of GLAZE[kind]){
   if(kind!=='棚'&&kind!=='生成り'||y1>2.2){put(c,r,l,y0,y1,d+.02,kind==='扉'||kind==='黒'?[0,0]:GLOW[kind]);continue}
   // 棚に並ぶ品。遠くでは色の粒になるので、段と幅の違う面だけで表す。
   const n=Math.round((l-r)/.31);put(BLACK,r,l,y0,y1,d+.012);for(let i=0;i<n;i++)for(let j=0;j<4;j++){const h=Math.sin(i*12.9+j*78.2+x)*43758.5,f=h-Math.floor(h),s=[[1.16,.82,.83],[.84,.94,1.15],[1.18,1.15,.90],[.88,1.04,.97],[1.02,1.02,1.03]][Math.floor(f*5)];put(c.map((v,k)=>v*s[k]),r+(l-r)*i/n,r+(l-r)*(i+1)/n,y0+(y1-y0)*j/4+.05,y0+(y1-y0)*(j+1)/4,d+.02,[0,-.18-.35*f])}
  }
  const n=Math.max(1,Math.round((l-r)/pane));if(kind!=='黒'&&kind!=='白')for(let i=0;i<=n;i++){const u=r+(l-r)*i/n;put(BLACK,u-.035,u+.035,.05,3.2,d+.035)}
  if(kind==='棚'||kind==='生成り'||kind==='店')put(BLACK,r,l,2.36,2.43,d+.035)
 }
 // 硝子に貼ってある波線。近い形と同じ点を使う。
 if(x===-462.411)for(const [c,set]of [[[.133,.408,.557],[...eastBlue,midBlue]],[[.525,.157,.153],eastRed],[[.851,.584,.165],[midOrange]]])for(const line of set)band(line,.05,18).forEach((v,i,all)=>{
  if(!i)return;const g=([u,y])=>[p[0]-e[0]*u+o[0]*(d+.03),y,p[1]-e[1]*u+o[1]*(d+.03)],w=all[i-1];q.quad(c,g(w[1]),g(v[1]),g(v[0]),g(w[0]),Array(4).fill([0,-.25]).flat())
 })
}
const JOBS={
 34:[[ring,8.7,'panel',null,[.673,.68,.672],[.55,.835]],[shed,4.4,'panel',null,null],[[[-396.3,-223.8],[-384.7,-240.4],[-431.1,-271.9],[-443.2,-254.9]],4.7,'stone',STONE,SHEET,[.834,.552]],[[[-382.2,-244],[-372.9,-258.1],[-419.6,-289.2],[-428.9,-275]],4.7,'rib',[.263,.262,.263],SHEET,[.834,.552]],
  // 裏の低い棟とその渡り。屋根は空中写真の銀色の折板。壁は写る資料が無いので、元の写真面（近景310㎡と遠景277㎡）の平均の明るさの灰色。
  [[[-341.8,-269.8],[-339.2,-273.6],[-336.2,-272.8],[-332.6,-278.7],[-328.8,-279.4],[-321.5,-274.4],[-326.7,-266.6],[-327.5,-265.4]],4.75,'panel',[.205,.207,.21],SHEET,[.834,.552]]],
 44:[[[[-528.9,-241],[-517.9,-257.6],[-470.2,-225.8],[-481.2,-209]],4.7,'stone',[.205,.20,.20],SHEET,[.834,.552]],
  [market(-462.411,-168.344,.14937,-.98878,27.5,-7.72,7.74),5.6,'rib',BLACK,[.179,.178,.179],[.989,.149],[.14937,-.98878]],
  [market(-538.737,-179.418,.1479,-.989,48.25,-8.05,8.06),5.6,'rib',BLACK,[.179,.178,.179],[.989,.149],[.1479,-.989]]],
 26:[[[[-541,-492.1],[-551.3,-499],[-568,-474.2],[-557.6,-467.4]],4.4,'rib',[.158,.157,.158],SHEET,[.55,.835]],[[[-568.8,-473.3],[-558.1,-466.2],[-559.8,-463.7],[-570.5,-470.8]],4.4,'rib',[.158,.157,.158],SHEET,[.55,.835]]],
 86:[[[[-352.7,55.2],[-351.1,54.5],[-344.6,56.4],[-341.6,57.5],[-341.6,63.9],[-344,64],[-348.8,62.4],[-352.7,59.9]],3.35,'none',stallWood,[.80,.81,.815],[.286,-.958]],
  [[[-374.2,82],[-373,81.9],[-371.2,83.2],[-371.6,84.1],[-374.2,83.4]],2.7,'panel',PALE,[.80,.81,.815],[.286,-.958]],[[[-398,73],[-394.5,74.4],[-394.5,75.5],[-398,74.6]],3.4,'panel',PALE,SHEET,[.286,-.958]]],
 41:[[DRESS,5.95,'panel',null,null],[S(-366.9,-80.3,-342.9,-73,-23.5),13.2,'panel',PALE,[.80,.81,.815],[.286,-.958]],[S(-366.9,-80.3,-336.4,-71,14),13.2,'panel',PALE,[.80,.81,.815],[.286,-.958]],
  // 楽屋の北の外廊下と西の階段、その東の低い囲い、パソナ館の裏の角の袖、西の平屋の低い屋根。
  [[[-377.7,-79],[-356.5,-72.9],[-356.8,-71.6],[-376.2,-73],[-377.7,-73.3]],5.6,'panel',[.56,.565,.575],[.583,.59,.586],[.286,-.958]],
  [[[-349.4,-78.4],[-342,-78.6],[-337.9,-77],[-340.7,-63.4],[-340.7,-60.4],[-346.1,-60.6],[-346.3,-73],[-349.4,-75.4]],4.6,'panel',[.495,.50,.51],[.583,.59,.586],[.286,-.958]],
  [[[-391.6,-76.8],[-389.6,-76.4],[-389.6,-75.2],[-391.6,-75.6]],6,'panel',[.56,.55,.535],[.496,.5,.494],[.286,-.958]],
  [[[-433.2,-69.2],[-421.6,-65.4],[-421.6,-64.4],[-433.2,-68]],2.8,'panel',[.385,.39,.395],SHEET,[.286,-.958]]]
}
const TEX={}
// 横1目の断面の明るさを並べた細い画像。rib=0.2mピッチの縦畝、panel=0.9mごとの目地、deck=0.5mピッチの折板。
export function lines(type){
 if(TEX[type])return TEX[type]
 const w=64,h=4,a=new Uint8Array(w*h*4)
 for(let x=0;x<w;x++){
  const u=x/w,f=(u*(type==='rib'?4:type==='deck'?2:1))%1
  const v=type==='glass'?(u<.05?.45:.95):type==='panel'?(u<.022?.55:u<.04?1.04:.97):type==='rib'?(f<.14?.55:f<.26?1.12:f<.82?.95:.76):(f<.28?.72:f<.42?.86:f<.86?1.02:.84)
  for(let y=0;y<h;y++){const i=(y*w+x)*4;a[i]=a[i+1]=a[i+2]=Math.min(255,v*225);a[i+3]=255}
 }
 const t=TEX[type]=new T.DataTexture(a,w,h)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
const WIDTH={slat:1.92,glass:1.8,stone:2.4,rib:.8,panel:.9,deck:1}
export function reclad(key,meshes,light,far){
 const name='西側の棟の外壁 '+key,base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,out={},shops=new Set()
 for(const [plan,top,type,wall,roof,run,shop]of JOBS[key]){
  clearPlan(meshes,plan,top,t=>{
   const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)
   if(l<1e-7)return true
   const high=Math.max(...t.map(p=>p[1]));if(Math.abs(n[1])/l>.6&&high<.3)return n[1]<0
   const flat=Math.abs(n[1])/l>.6;if(!(flat?roof:wall))return true
   if(type==='none')return true
   // 店の正面の硝子は、近くで見る形では店の部品が受け持つ。離れて見る形だけ storefront の割り付けで描く。
   const under=n[1]/l<-.6;if(under&&!wall)return true
   const front=shop&&!flat&&high<3.6&&(n[0]*shop[0]+n[2]*shop[1])/l>.9;if(front&&!far)return false
   if(front){shops.add(shop);return true}
   const k=under?'panel':flat?'deck':type,q=out[k]||(out[k]=skin(+key)),h=Math.hypot(n[0],n[2])||1,a=flat?[-run[1],run[0]]:[-n[2]/h,n[0]/h],b=flat?run:null,w=WIDTH[k]
   const uv=t.flatMap(p=>[(p[0]*a[0]+p[2]*a[1])/w,flat?(p[0]*b[0]+p[2]*b[1])/4:p[1]/(k==='slat'?1.6:.72)])
   // 屋根と同じ高さにある下面は、上から透けてちらつくので6cm下げる。
   const f=under?t.map(p=>[p[0],p[1]-.06,p[2]]):t
   q.quad(under?(shop?SHADE:SOFFIT):flat?roof:wall,...f,f[2],[...uv,uv[4],uv[5]])
   return true
  })
 }
 if(shops.size){const q=out.lit=skin(+key);for(const [plan,,,,,,shop]of JOBS[key])if(shops.has(shop)){const at=Object.keys(FRONTS).map(Number).find(x=>plan.some(p=>p[0]<x)&&plan.some(p=>p[0]>x)),c=at===-462.411?[at,-168.344]:[at,-179.418];storefront(q,c,...shop,FRONTS[at])}}
 for(const [k,q]of Object.entries(out)){
  const m=q.mesh(k==='lit'?shopGlass(light,+key):light.material(10,k==='stone'?courses():k==='slat'?stallBoards():lines(k),[1,1,1],true,false,+key),name+' '+k,id)
  meshes.push(m)
 }
}
// パソナ館の裏の棟の屋上に残る小さな設備の箱。空中写真と567-1で白に近い灰色の空調機。
function roofUnits(meshes,light){
 const name='裏の棟の屋上の設備',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0];if(!base||meshes.some(m=>m.name===name))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,q=skin(41);let n=0
 clearPlan(meshes,[[-404,-101],[-362,-101],[-362,-73],[-404,-73]],16,t=>{
  if(Math.min(...t.map(p=>p[1]))<5.9)return false
  q.quad([.63,.65,.67],...t,t[2],t.concat([t[2]]).flatMap(p=>[(p[0]*.958+p[2]*.286)/.9,p[1]/.72]));n++;return true
 })
 if(n)meshes.push(q.mesh(light.material(10,lines('panel'),[1,1,1],true,false,41),name,id))
}
// 棟ごとの作り直しで拾えなかった小さな写真面（軒の帯、設備の箱、硝子の奥の細い面）を、その棟の壁と同じ素材に替える。
const REST={34:[.263,.262,.263],44:[.205,.20,.20],26:[.158,.157,.158],41:[.58,.575,.565]}
function leftovers(key,meshes,light){
 if(!REST[key])return
 const name='西側の棟の残りの面 '+key,base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0];if(!base||meshes.some(m=>m.name===name))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,q=skin(+key);let n=0
 // 西ゲートの店の棟は長い1枚の面が区域の境をまたぐので、その棟の範囲を足す。
 const areas=[[[-559.7,-520],[-310.3,-520],[-310.3,140],[-559.7,140]]];if(key==='44')areas.push([[-590,-200],[-480,-200],[-480,-160],[-590,-160]])
 for(const area of areas)clearPlan(meshes,area,20,t=>{
  const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...c)
  if(l<1e-7)return true
  const h=Math.hypot(c[0],c[2])||1,a=[-c[2]/h,c[0]/h],up=Math.abs(c[1])/l>.7
  q.quad(REST[key],...t,t[2],[...t,t[2]].flatMap(p=>[(up?p[0]:p[0]*a[0]+p[2]*a[1])/.9,(up?p[2]:p[1])/.72]));n++;return true
 })
 if(n)meshes.push(q.mesh(light.material(10,lines('panel'),[1,1,1],true,false,+key),name,id))
}
// 近くで見る形。棟ごとの作り直しを済ませてから、残りの面を替える。
export function westWalls(key,meshes,light,far){
 if(key==='34'){nextHall(meshes,light);backSheds(meshes,light);pavilionSkin(meshes,light,far)}
 if(key==='41'){dressingHouse(meshes,light);pasonaRear(meshes,light)}
 if(key==='86'||key==='90'||key==='41')warehouses(key,meshes,light)
 if(JOBS[key])reclad(key,meshes,light,far)
 if(key==='86')stall(meshes,light)
 if(key==='41')roofUnits(meshes,light)
 if(!far||meshes.exteriorOnly)leftovers(key,meshes,light)
 // 布の屋根は、周りの平屋の棟を済ませてから。
 if(key==='86')clothRoof(meshes,light,far)
}
// 離れて見る軽い形にも同じ物を使う。
export function westWallsFar(byGroup,light,scene){
 for(const key of ['34','41','86','90','44','26']){
  const lo=byGroup[key]?.lo;if(!lo)continue
  const n=lo.length;westWalls(key,lo,light,true);if(lo.length>n)scene.add(...lo.slice(n))
 }
}
