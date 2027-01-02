// EXPOアリーナ「Matsuri」の舞台（44-0）と、その裏の棟（44-1）。青くにじんだ写真の面を、実物の黒い骨組みと板に替える。
// 協会の360度実写 324〜327・335〜337・341（晴れの昼、向きと距離の違う8地点）と、大阪市の2025年の空中写真（屋根）。
// 壁、軒裏、張り出しは黒。屋根は濃い灰色の折板。左右の大画面は中央の画面と同じ、薄い藤色の点いた面だけを出す。
// 画面に映る公式の記号、ミャクミャク、催事の映像は作らない（文字と絵の担当へ渡す）。
import * as T from './lib/three.module.min.js'
const NAME='EXPOアリーナの舞台 '
const pose=[-797.72516712,-368.5915151,.55595099,-.83121507]
// 棟の座標。u は客席から見て右、v は客席側。
const local=(x,z)=>{const a=x-pose[0],b=z-pose[1];return [a*pose[3]-b*pose[2],a*pose[2]+b*pose[3]]}
const place=(u,v)=>[pose[0]+u*pose[3]+v*pose[2],pose[1]-u*pose[2]+v*pose[3]]
const within=(u,v,y)=>u>-49&&u<10&&v>-47&&v<14&&y>-.2&&y<16
const screens=[[-42.54,-31.02,3.862,10.376,1.183],[-7.84,3.694,3.813,10.307,1.222]]
let folds
function fold(){
 if(folds)return folds
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){const t=i/n,v=235*(t<.06?.55:t<.14?1.22:t<.5?1.04:t<.56?.7:.86);a.set([v,v,v,255],i*4)}
 folds=new T.DataTexture(a,n,1);folds.wrapS=T.RepeatWrapping;folds.magFilter=T.LinearFilter;folds.minFilter=T.LinearMipmapLinearFilter
 folds.generateMipmaps=true;folds.anisotropy=8;folds.needsUpdate=true
 return folds
}
const mats=new WeakMap()
const pool=light=>{let m=mats.get(light);if(!m)mats.set(light,m={});return m}
export const stageBoard=light=>pool(light).board??=light.material(10,null,[.082,.084,.092])
// 点いた大画面。中央の画面（arena-stage.js）と同じ計算。
export function stageScreen(light){
 const o=pool(light);if(o.led)return o.led
 const m=light.material(5,null,[1,1,1]),hook='if(any(isnan(result))'
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace(hook,`
    float stageView=pow(abs(dot(n,view)),.54);
    vec3 stageTone=mix(vec3(.727,.733,.797),vec3(.860,.838,.906),max(night,after));
    result=mix(vec3(.097,.102,.117),stageTone,.52+.47*stageView);
    `+hook)
 return o.led=m
}
// 裏の棟（v=-39.25、u=-44.8〜6.1、高さ7.8m）の海側の壁。会場のドローン空撮（2025年10月14日、晴れの昼）から、
// 壁の両端と高さを基準に窓と設備の位置を計算した（誤差0.3m前後）。1階の右寄りの窓は字幕に隠れるため、見えた2枚だけ。
const WALL=-39.27,TOP=[5.1,6.6],LOW=[1.2,2.9]
const windows=[...[4.25,2.27,.3,-3.28,-5.19,-6.98,-10.99,-12.78,-14.51,-16.11,-18.09,-19.81,-24.87,-26.85,-30.73,-32.46,-34.19,-35.98,-37.83,-39.56,-41.28,-42.95].map(u=>[u,TOP]),
 ...[4.25,2.27,-3.28,-5.13,-6.98,-10.74,-12.66,-14.51,-25.06,-27.03,-41.28,-42.95].map(u=>[u,LOW])]
const coolers=[.05,-25.7,-27.43,-32.92,-34.46,-36,-38.16,-39.7,-40.6]
export function backWall(emit){
 const P=[],N=[],C=[],U=[]
 const face=(q,n,c)=>{for(const i of [0,1,2,0,2,3]){const [x,z]=place(q[i][0],q[i][2]);P.push(x,q[i][1],z);N.push(pose[3]*n[0]+pose[2]*n[2],n[1],-pose[2]*n[0]+pose[3]*n[2]);C.push(...c);U.push(0,.5)}}
 // l<r は u、f<b は v。海側（-v）、上、左右の面だけ。
 const box=(l,r,y,h,f,b,c)=>{
  face([[r,y,f],[l,y,f],[l,h,f],[r,h,f]],[0,0,-1],c);face([[l,h,f],[l,h,b],[r,h,b],[r,h,f]],[0,1,0],c)
  face([[l,y,f],[l,y,b],[l,h,b],[l,h,f]],[-1,0,0],c);face([[r,y,b],[r,y,f],[r,h,f],[r,h,b]],[1,0,0],c)
 }
 const frame=[.70,.71,.715],pane=[.43,.465,.50],pale=[.70,.70,.69],grey=[.50,.51,.52],dark=[.06,.063,.07],fan=[.17,.175,.185]
 for(const [u,[y,h]]of windows){
  const l=u-1.7,r=u;box(l,r,y,h,WALL-.05,WALL+.02,frame)
  for(const [a,b]of [[l+.05,l+.83],[l+.87,r-.05]])face([[b,y+.05,WALL-.056],[a,y+.05,WALL-.056],[a,h-.05,WALL-.056],[b,h-.05,WALL-.056]],[0,0,-1],pane)
 }
 for(const u of coolers){
  box(u-.92,u,.12,1.5,WALL-.95,WALL-.55,pale)
  for(const y of [.2,.86])face([[u-.12,y,WALL-.957],[u-.72,y,WALL-.957],[u-.72,y+.56,WALL-.957],[u-.12,y+.56,WALL-.957]],[0,0,-1],fan)
 }
 // 白い箱2つと、壁の制御盤2面。
 box(.25,3.45,.1,2.45,WALL-3,WALL-1.2,pale);box(-22.3,-20.35,.1,2.45,WALL-2.6,WALL-1.2,pale)
 for(const u of [-23.4,-24.2])box(u-.7,u,1.2,2.9,WALL-.24,WALL,grey)
 // 煙突のように屋根まで上がる太い排気の管と、2階の床の高さの見切り。
 const pipe=(q,w)=>{const [u,y,v]=q,[e,h,k]=w,n=8,R=.17,V=Math.abs(h-y)>.1
  for(let i=0;i<n;i++){const A=[i,i+1].map(j=>[Math.cos(j*Math.PI/4)*R,Math.sin(j*Math.PI/4)*R]),m=[(A[0][0]+A[1][0])/2/R,(A[0][1]+A[1][1])/2/R],o=(p,a)=>V?[p[0]+a[0],p[1],p[2]+a[1]]:[p[0]+a[0],p[1]+a[1],p[2]]
   face([o(q,A[0]),o(w,A[0]),o(w,A[1]),o(q,A[1])],V?[m[0],0,m[1]]:[m[0],m[1],0],pale)}}
 pipe([-29.1,.3,WALL-.35],[-29.1,8.15,WALL-.35]);pipe([-29.1,8.15,WALL-.52],[-29.1,8.15,WALL+.5])
 box(-44.8,6.1,3.9,3.98,WALL-.03,WALL,dark)
 // 屋根の棟の淡い押さえ。
 box(-44.7,6,7.8,7.9,-31.5,-31.34,grey)
 // 構内と海沿いの道を分ける黒い塀（高さ2m）。位置は空中写真の舗装の端。
 box(-53.8,6,0,2,-45.76,-45.7,dark);face([[-53.8,0,-45.69],[6,0,-45.69],[6,2,-45.69],[-53.8,2,-45.69]],[0,0,1],dark)
 for(let u=-53.7;u<6;u+=2.4)box(u,u+.07,0,2.02,-45.8,-45.65,dark)
 emit(P,N,C,U)
}
export function stageShell(meshes,light,scene){
 if(meshes.some(m=>m.name.startsWith(NAME)))return
 const P=[],N=[],C=[],U=[],v=[]
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(m.name||!p?.array||!I||m.isInstancedMesh||!m.material?.uniforms)continue
  // 無地の面は、明るいクリーム色のまま残っていた軒裏だけを替える。
  const plain=!m.material.uniforms.tex?.value
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2])continue
   let ok=true;const t=[]
   for(let k=0;k<3&&ok;k++){const j=I[i+k],x=p.getX(j),y=p.getY(j),z=p.getZ(j),[a,b]=local(x,z);ok=within(a,b,y);t.push([x,y,z])}
   if(!ok)continue
   const [a,b,c]=t,e=b.map((q,k)=>q-a[k]),f=c.map((q,k)=>q-a[k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   if(plain&&!(n[1]<-.5*l&&Math.min(a[1],b[1],c[1])>2))continue
   I[i+1]=I[i+2]=I[i];cut++
   if(l<1e-7)continue
   // 屋根は空中写真で、舞台の上が外周の敷石の半分ほどの明るさ、裏の棟はそれより暗い。
   const up=n[1]/l,roof=up>.6,col=roof?(local(a[0],a[2])[1]>-20?[.35,.37,.392]:[.318,.333,.354]):up<-.6?[.055,.057,.062]:[.088,.09,.098]
   for(const q of t){
    const [s,w]=local(q[0],q[2])
    P.push(...q);N.push(n[0]/l,up,n[2]/l);C.push(...col)
    // 折板は、屋根は棟から客席へ、壁は縦に通す。
    U.push((roof||Math.abs(n[0]*pose[2]+n[2]*pose[3])>.7*l?s:w)/.45,.5)
   }
  }
  if(cut)g.index.needsUpdate=true
 }
 if(!P.length)return
 const make=(P,N,C,U,mat,name)=>{
  const g=new T.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
  set('position',P,3);set('normal',N,3);if(C)set('color',C,3);set('uv',U,2)
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3),1));g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name=NAME+name;m.userData.group=44;meshes.push(m);if(scene)scene.add(m)
 }
 make(P,N,C,U,light.material(10,fold(),[1,1,1],true),'黒い板と屋根')
 backWall((P,N,C,U)=>make(P,N,C,U,light.material(5,null,[1,1,1],true),'裏の棟の窓と設備'))
 // 離れて見る形には部品が付かないので、大画面の面もここで置く。
 if(scene){
  const Q=[],M=[],V=[]
  // 中央は、遠景の箱が庇の先まで詰まっているので、その前の面に置く。
  for(const [l,r,b,t,d=1.6]of [...screens.map(q=>q.slice(0,4)),[-26.703,-11.703,2.755,10.755,6.56]])for(const [s,h]of [[l,b],[r,t],[l,t],[l,b],[r,b],[r,t]]){const [x,z]=place(s,d);Q.push(x,h,z);M.push(pose[2],0,pose[3]);V.push(0,.5)}
  make(Q,M,null,V,stageScreen(light),'大画面')
 }
}
