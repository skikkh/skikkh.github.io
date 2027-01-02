// 西側の棟の離れて見る形。粗い写真を貼った面を外し、近くで見る形と同じ形と素材から作る。
// よしもと館の球と丘、パソナ館の貝殻は、近くで見る形の頂点をまとめて軽くし、同じ材質をそのまま使う（色と柄は近景と同じ）。
// WASSE（ワッセ）は messe.js・ext-b-wasse-shell.js の寸法から、少ない面で組み直す。
// 屋根の色は大阪市の2025年の空中写真、壁は協会の360度実写 567-1・569-2・573-4 と照らした近景の値に合わせる。
import * as T from './lib/three.module.min.js'
import {courses,skin} from './ext-b-next-hall.js'
import {lines} from './ext-b-reclad.js'
const area=x=>x< -310&&x>= -560
function eachTri(m,test,out){
 const x=m.geometry?.index,q=m.geometry?.attributes?.position;if(!x?.array||!q?.array)return
 const I=x.array;let hit=0
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||I[i]===I[i+2])continue
  const t=[0,1,2].map(k=>[q.getX(I[i+k]),q.getY(I[i+k]),q.getZ(I[i+k])])
  if(!t.every(p=>area(p[0]))||!test(t))continue
  // 三角形の数と並びは残し、面だけをつぶす。sills.js・waraii.js が数と並びを確かめるため。
  I[i+1]=I[i+2]=I[i];hit=1;out?.push(t)
 }
 if(hit)x.needsUpdate=true
}
const normal=t=>{const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)}
const mark=(m,key)=>{m.userData.group=+key;m.name='西側の離れて見る形 '+m.name;return m}
const plain=l=>/^2-/.test(l||'')
// 写真面を外す。sills() より前に呼ぶ。
const hull=[]
export function westFarClear(byGroup){
 for(const m of byGroup['80'].lo)if(plain(m.userData.label))eachTri(m,()=>true)
 for(const m of byGroup['40'].lo)if(plain(m.userData.label))eachTri(m,()=>true);else if(!m.userData.label)eachTri(m,t=>Math.max(...t.map(p=>p[1]))>1)
 for(const m of byGroup['41'].lo)if(m.userData.label==='2-1-0')eachTri(m,()=>true,hull)
}
// 残った小さな写真面も素材へ替える。棟ごとの作り直し（westWallsFar）の後に呼ぶ。
export const W55=[-433,-225]
export function westFarRest(byGroup,light,scene){
 for(const key of ['26','34','41','44','86','90']){
  const lo=byGroup[key]?.lo;if(!lo)continue
  const rest=[];for(const m of lo)if(plain(m.userData.label))eachTri(m,()=>true,rest)
  if(!rest.length)continue
  const sets={near:[skin(+key),skin(+key)],box:[skin(+key),skin(+key)]}
  for(const t of rest){
   // 西ゲート施設 東棟2（W55）は、224m以内なら立体の外装が出る。元の箱はその1m前後外にあるので、近くでは描かない。
   const [wall,roof]=sets[key==='34'&&t.every(p=>p[0]<-400&&p[0]>-462&&p[2]<-213&&p[2]>-252)?'box':'near']
   const n=normal(t),low=Math.max(...t.map(p=>p[1]))<.35
   if(low&&Math.abs(n[1])>.6)continue
   if(Math.abs(n[1])>.6){
    // 屋外舞台の白い膜の大屋根（真上の空中写真で白一色）と、ほかの銀色の屋根。
    const stage=key==='41'&&Math.max(...t.map(p=>p[1]))>9
    roof.quad(n[1]<0?[.50,.51,.52]:stage?[.86,.875,.885]:[.673,.68,.672],...t,t[2],t.concat([t[2]]).flatMap(p=>[(p[0]*.958+p[2]*.286)/.9,p[2]/4]))
   }else{const h=Math.hypot(n[0],n[2])||1;wall.quad([.56,.565,.575],...t,t[2],t.concat([t[2]]).flatMap(p=>[(-p[0]*n[2]+p[2]*n[0])/h/.9,p[1]/.72]))}
  }
  for(const [where,[wall,roof]]of Object.entries(sets))for(const [s,k]of [[wall,'壁'],[roof,'屋根']]){const m=mark(s.mesh(light.material(10,lines('panel'),[1,1,1],true,false,+key),'残り '+k,0),key);if(where==='box')m.onBeforeRender=(r,root,camera)=>{const e=camera.matrixWorld.elements;m.geometry.setDrawRange(0,Math.hypot(e[12]-W55[0],e[13],e[14]-W55[1])<220?0:Infinity)};if(m.geometry.index.count){lo.push(m);scene.add(m)}}
 }
}
// 近い頂点をまとめて軽くする。形の代表点は平均。
function lighter(src,cell){
 const g=src.geometry,p=g.attributes.position,c=g.attributes.color,I=g.index.array,map=new Map(),id=new Int32Array(p.count),P=[],C=[],N=[]
 for(let i=0;i<p.count;i++){
  const k=Math.round(p.getX(i)/cell)+','+Math.round(p.getY(i)/cell)+','+Math.round(p.getZ(i)/cell)
  let j=map.get(k);if(j===undefined){map.set(k,j=N.length);N.push(0);P.push(0,0,0);C.push(0,0,0)}
  id[i]=j;N[j]++;P[3*j]+=p.getX(i);P[3*j+1]+=p.getY(i);P[3*j+2]+=p.getZ(i)
  if(c){C[3*j]+=c.getX(i);C[3*j+1]+=c.getY(i);C[3*j+2]+=c.getZ(i)}
 }
 for(let j=0;j<N.length;j++)for(let k=0;k<3;k++){P[3*j+k]/=N[j];C[3*j+k]/=N[j]}
 const J=[],seen=new Set()
 for(let i=0;i<I.length;i+=3){
  const a=id[I[i]],b=id[I[i+1]],d=id[I[i+2]];if(a===b||b===d||a===d)continue
  const k=[a,b,d].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);J.push(a,b,d)
 }
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));if(c)o.setAttribute('color',new T.Float32BufferAttribute(C,3))
 o.setIndex(J);o.computeVertexNormals()
 const m=new T.Mesh(o,src.material);m.name=src.name;src.updateWorldMatrix(true,false);src.matrixWorld.decompose(m.position,m.quaternion,m.scale)
 return m
}
const TWIN={40:[],41:[]}
// 入口のそばで近景の部品だけが出る間は、離れて見る形を隠す。
export function farTwin(key,near){for(const m of TWIN[key])m.geometry.setDrawRange(0,near?0:Infinity)}
const PARTS=[['球面膜と裾の返し',40,.95],['左右の丘',40,1.1],['客用通路の側壁',40,.8],['貝の螺旋と四つの開口',41,.75],['頭部の膜、片持ちの先端と隆起した六本の縁',41,.7],['袖の入隅から曲面を回る化粧額縁',41,.3]]
// sills() の後に呼ぶ。
export function westFarShapes(byGroup,light,scene){
 const found=[];scene.traverse(o=>{const r=o.isMesh&&PARTS.find(p=>p[0]===o.name);if(r)found.push([o,r])})
 for(const [o,[,key,cell]]of found){const m=mark(lighter(o,cell),key);TWIN[key].push(m);byGroup[key].lo.push(m);scene.add(m)}
 // 開口の奥が空の外へ抜けないよう、元の殻を内側へ縮めた暗い内壁を置く。
 if(hull.length){
  const q=skin(41),f=p=>[-395+(p[0]+395)*.95,p[1]*.95,-112+(p[2]+112)*.95]
  // 輪の内側を向く面は、縮めると表へ出るので使わない。輪の中心は空中写真の(-395,-112)。
  for(const t of hull)if(Math.max(...t.map(p=>p[1]))<6.6&&(n=>n[0]*(t[0][0]+395)+n[2]*(t[0][2]+112)>0)(normal(t)))q.quad([.33,.325,.315],...t.map(f),f(t[2]))
  const m=mark(q.mesh(light.material(10,null,[1,1,1],true,false,41),'貝殻の内側',0),41);TWIN[41].push(m);byGroup['41'].lo.push(m);scene.add(m);hull.length=0
 }
 wasseFar(byGroup['80'].lo,light,scene)
}
function wasseFar(lo,light,scene){
 const L=72.829,F=-6.412,B=-64.578,W=(u,y,v)=>[-350.07+.2852*u+.9585*v,y,-46.25-.9585*u+.2852*v]
 const roof=z=>10.943+(z-F)*(10.943-9.088)/(F-B),low=z=>roof(z)-1.7,out=.8
 const S={stone:skin(80),panel:skin(80),deck:skin(80),plain:skin(80)}
 const STONE=[.374,.37,.376],SILVER=[.62,.645,.665],DARK=[.111,.112,.113],ROOF=[.369,.385,.384]
 // 面。uvは材質の目地の幅に合わせた横と縦の距離。
 const face=(k,c,a,b,d,e,uv)=>S[k].quad(c,W(...a),W(...b),W(...d),W(...e),uv)
 const wall=(k,c,u0,v0,u1,v1,y0,y1,w)=>{const l=Math.hypot(u1-u0,v1-v0)/w;face(k,c,[u0,y0,v0],[u1,y0,v1],[u1,y1,v1],[u0,y1,v0],[0,y0/.72,l,y0/.72,l,y1/.72,0,y1/.72])}
 const box=(c,u0,u1,y0,y1,v0,v1)=>{face('plain',c,[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]);face('plain',c,[u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0]);face('plain',c,[u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1]);face('plain',c,[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0]);face('plain',c,[u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0]);face('plain',c,[u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1])}
 wall('stone',STONE,-L,0,0,0,-.03,6.54,2.4);wall('stone',STONE,-L,F+.01,0,F+.01,6.45,low(F),2.4)
 for(const [u,s]of [[0,1],[-L,-1]]){
  const p=[u,-.03,0],q=[u,-.03,B],r=[u,6.52,0],t=[u,6.52,B],x=[u,6.45,F],y=[u,6.45,B],z=[u,low(B)+.02,B],w=[u,low(F)+.02,F],n=64.578/.9,m=-F/.9
  if(s>0){face('panel',SILVER,p,q,t,r,[0,0,n,0,n,9,0,9]);face('panel',SILVER,x,y,z,w,[m,9,n,9,n,12,m,12])}
  else{face('panel',SILVER,q,p,r,t,[n,0,0,0,0,9,n,9]);face('panel',SILVER,y,x,w,z,[n,9,m,9,m,12,n,12])}
 }
 wall('panel',[.249,.247,.25],0,B,-L,B,-.03,low(B)+.02,.9)
 // 下の段の屋根と、勾配のついた大屋根。
 face('plain',[.285,.3,.302],[-L,6.54,0],[0,6.54,0],[0,6.54,F],[-L,6.54,F])
 face('deck',ROOF,[-L-out,roof(F+out)+.07,F+out],[out,roof(F+out)+.07,F+out],[out,roof(B-out)+.07,B-out],[-L-out,roof(B-out)+.07,B-out],[0,0,74.4,0,74.4,15,0,15])
 // 外へ傾いた黒い軒。
 const a=[[-L,F],[0,F],[0,B],[-L,B]],b=[[-L-out,F+out],[out,F+out],[out,B-out],[-L-out,B-out]]
 for(let i=0;i<4;i++){const j=(i+1)%4;face('plain',DARK,[a[i][0],low(a[i][1]),a[i][1]],[a[j][0],low(a[j][1]),a[j][1]],[b[j][0],roof(b[j][1])+.07,b[j][1]],[b[i][0],roof(b[i][1])+.07,b[i][1]])}
 // 正面の白い庇、出入口、裏の二つの搬入口。
 face('panel',[.80,.80,.785],[-72.6,3.80,.1],[-.08,3.80,.1],[-.08,4.36,4.12],[-72.6,4.36,4.12],[0,0,24,0,24,1,0,1])
 face('plain',[.56,.565,.56],[-72.6,4.17,4.12],[-.08,4.17,4.12],[-.08,3.62,.1],[-72.6,3.62,.1])
 box([.74,.74,.725],-72.6,-.08,4.17,4.42,4.09,4.15);for(const u of [-72.6,-.08])face('plain',[.74,.74,.725],[u,3.62,.1],[u,4.17,4.12],[u,4.36,4.12],[u,3.80,.1])
 for(const c of [-69.35,-45.35,-27.4,-3.35])box([.115,.13,.15],c-2.74,c+2.74,0,3.04,0,.05)
 for(const u of [-54.4,-18.37]){box([.62,.62,.60],u-6.13,u+6.13,4.89,5.04,-66.9,B-.02);box([.34,.345,.35],u-3.6,u+3.6,0,4.4,B-.12,B-.02)}
 for(const [k,s]of Object.entries(S)){const m=mark(s.mesh(light.material(10,k==='stone'?courses():k==='plain'?null:lines(k),[1,1,1],true,false,80),'WASSE '+k,0),80);lo.push(m);scene.add(m)}
}
