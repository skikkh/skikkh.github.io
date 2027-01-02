// バーレーン館の吹き抜けの上の、一段高い白い天窓。
// 形: 設計者の断面図A（ArchDaily 1029138）。両端は屋根が約1.1mかけて0.45〜0.55m上がり、その上に厚さ約0.1mの面が載る。
// 位置と幅: 大阪市の2025年の空中写真（白い長方形、奥行き7.0〜20.0m、幅4.6m）。断面図の位置と1m以内で一致。
// 裏面（北西）の木の枠と斜材: 設計者の東西立面図。階の高さと窓、板の幅は会場の既存の立体と一致する。色は会場の木組みと同じ値。
// 座標は bahrain-frame.js と同じ、正面左上を原点にした（右、上、奥）。
import * as T from './lib/three.module.min.js'
// 小口と立ち上がりの色は、離れて見る形の隣の屋根（ext-g-far5.js）と同じ値。独自の色は決めていない。
const X=110.2301178,Z=178.87380981,S=.66705858,C=.74500527
// 奥行き、天窓の上面の高さ
const top=[[7,13.04],[8.86,12.74],[10.71,12.47],[12.57,12.24],[14.43,12.05],[16.29,11.99],[18.14,12],[20,12.05]]
// 屋根の高さ（本体の屋根の表と同じ値を間引いたもの）
const roof=[[4.8,12.69],[5.71,12.5],[6.62,12.33],[7.53,12.16],[8.44,12.01],[9.35,11.87],[10.26,11.74],[12.08,11.53],[13.9,11.38],[15.73,11.29],[17.55,11.25],[19.37,11.28],[20.28,11.31],[21.19,11.36],[22.1,11.42]]
const level=d=>{const i=Math.max(1,roof.findIndex(p=>p[0]>=d)),[a,h]=roof[i-1],[b,k]=roof[i];return h+(k-h)*(d-a)/(b-a)}
const L=3.99,R=8.63,lip=.05,thick=.1,run=1.1
const white=[.86,.86,.84],edge=[.83,.83,.82],curb=edge
export function bahrainRoof(scene,light,lo){
 const name='P34 吹き抜けの上の天窓'
 if(scene.getObjectByName(name))return
 rear(scene,light,lo)
 const P=[],K=[],I=[]
 const face=(q,c)=>{
  const j=P.length/3
  for(const [u,y,d] of q){P.push(C*u-S*d,y,-S*u-C*d);K.push(...c)}
  I.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 上の面は2間ごとに分け、間に細い目地を残す。
 for(let i=1;i<top.length;i++){
  const [a,h]=top[i-1],[b,k]=top[i],g=.02,s=(k-h)/(b-a)
  const A=a+(i>1?g:-lip),B=b-(i<top.length-1?g:-lip),y=d=>h+(d-a)*s
  face([[L-lip,y(A),A],[R+lip,y(A),A],[R+lip,y(B),B],[L-lip,y(B),B]],white)
  if(i<top.length-1)face([[L-lip,k-.015,b-g],[R+lip,k-.015,b-g],[R+lip,k-.015,b+g],[L-lip,k-.015,b+g]],edge)
  // 小口と、その下の立ち上がり
  face([[L-lip,h-thick,a],[L-lip,h,a],[L-lip,k,b],[L-lip,k-thick,b]],edge)
  face([[R+lip,k-thick,b],[R+lip,k,b],[R+lip,h,a],[R+lip,h-thick,a]],edge)
  face([[L,level(a)-.05,a],[L,h-thick,a],[L,k-thick,b],[L,level(b)-.05,b]],curb)
  face([[R,level(b)-.05,b],[R,k-thick,b],[R,h-thick,a],[R,level(a)-.05,a]],curb)
 }
 for(const [d,y,s] of [[7,13.04,-1],[20,12.05,1]]){
  const e=d+s*lip,f=d+s*run,b=y-.13,w=(q,c)=>face(s<0?q:q.slice().reverse(),c)
  w([[L-lip,y-thick,e],[R+lip,y-thick,e],[R+lip,y,e],[L-lip,y,e]],edge)
  w([[L,level(f)+.01,f],[R,level(f)+.01,f],[R,b,d],[L,b,d]],curb)
  w([[L,b,d],[R,b,d],[R,y,d],[L,y,d]],curb)
  const l=level(d)-.05
  w([[L,l,d],[L,level(f)-.05,f],[L,level(f)+.01,f],[L,b,d]],curb)
  w([[R,b,d],[R,level(f)+.01,f],[R,level(f)-.05,f],[R,l,d]],curb)
 }
 return mesh(scene,light,P,K,I,name)
}
// 裏面。中央の板壁に縦の親柱と、各階で外の上隅から中央の下へ下りる斜材。左右は窓で、地上階は扉と欄間。
function rear(scene,light,lo){
 const P=[],K=[],I=[],D=35.325,wood=[.47,.335,.225],dark=[.267,.255,.25]
 const quad=(q,c)=>{const j=P.length/3;for(const [u,y,d] of q){P.push(C*u-S*d,y,-S*u-C*d);K.push(...c)}I.push(j,j+1,j+2,j,j+2,j+3)}
 // (u,y) の2点を結ぶ角材。裏から見える面と両脇だけを作る。
 const bar=([u,y],[v,z],w,out=.06,k=1)=>{
  const l=Math.hypot(v-u,z-y),a=-(z-y)/l*w/2,b=(v-u)/l*w/2,c=wood.map(x=>x*k),d=D+out
  const q=[[u+a,y+b],[v+a,z+b],[v-a,z-b],[u-a,y-b]]
  quad(q.map(([x,h])=>[x,h,d]),c)
  for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];quad([[...m,D-.02],[...n,D-.02],[...n,d],[...m,d]],c)}
 }
 const floors=[0,2.87,5.73,8.6,13.76],[l,p,q,e]=[2.31,3.85,8.75,10.29],mid=(p+q)/2
 for(let i=0;i<4;i++){
  const a=floors[i]+(i?.07:0),b=floors[i+1]-.07
  bar([mid,a],[mid,b],.10,.05)
  bar([p+.1,b],[mid-.07,a+.06],.09,.045,.93);bar([q-.1,b],[mid+.07,a+.06],.09,.045,.93)
  if(i)bar([l,floors[i]],[e,floors[i]],.12)
 }
 for(const u of [l,p,q,e])bar([u,0],[u,13.76],.12,.065)
 bar([l,13.88],[e,13.88],.22,.065)
 for(const [a,b] of [[l,p],[q,e]]){bar([a,11.18],[b,11.18],.10,.05);bar([a,2.24],[b,2.24],.07,.05)}
 mesh(scene,light,P,K,I,'P34 裏面の木の枠と斜材')
 // 離れて見る形は裏が板1枚だったので、窓の面を足す。近くの形が出ると一緒に消える。
 const shell=lo?.find(o=>o.userData.group===59&&o.userData.label==='2-2-0')
 if(!shell)return
 P.length=K.length=I.length=0
 for(const [a,b] of [[l,p],[q,e]])for(let i=0;i<4;i++){const y=floors[i],z=floors[i+1];quad([[b,y,D+.01],[a,y,D+.01],[a,z,D+.01],[b,z,D+.01]],dark)}
 mesh(shell,light,P,K,I,'P34 遠景の裏の窓')
}
function mesh(parent,light,P,K,I,name){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('color',new T.Float32BufferAttribute(K,3))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true))
 m.name=name;m.position.set(X,0,Z);parent.add(m)
 return m
}
