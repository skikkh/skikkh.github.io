// 住友館の裏の木の事務棟（建物46群、X 412〜444・Z -11〜1、高さ6.5m）と、その南の灰色の倉庫2棟（X 415〜438・Z 13〜27）。
// 協会の360度実写 152-0・152-4・157-3・157-4 では、事務棟は合板張りの2階建てで、焦げ茶の軒と胴差し、黒枠の窓がある。
// 倉庫は縦に継ぎ目の通る明るい灰色の板張り。元の3Dはどちらも紺色の無地の箱だった。
// この2棟はウーマンズ パビリオン（E09）の奥の棟で、近景は women-house.js が作り直すため、離れて見る軽い形だけを直す。
// 事務棟の壁と屋根は会場の測量点群（床から、北の軒6.5m・南の軒6.15m、壁は北50.2・南57.65、北の軒の出0.95m）。
// 板、帯、窓、灯の高さは実写152・157を正面に直した図。実写の床から5.72mが板の上端、2.73〜3.07mが帯で、点群の面の高さと0.1m以内で合う。
// 窓の横の位置は元の3Dの測量値（設備・交通 214）で、点群の色と実写にも合う。南面は実写が無い。西面の窓は未確認。
import * as T from './lib/three.module.min.js'
const deg=Math.PI/180,c=Math.cos(8*deg),s=Math.sin(8*deg)
// 事務棟の軸: a は長手（東向き）、b は手前から奥（南向き）。
const at=(a,b)=>[a*c+b*s,-a*s+b*c]
const W=408.85,E=440.3,N=49.25,S=58.42 // 元の粗い形の範囲。取り外しだけに使う
export const office={W:408.87,E:440.35,N:50.2,S:57.65,wood:5.72,band:[2.73,3.07],eaveN:[49.25,6.5],eaveS:[58.5,6.15]}
// 板の色。測量点群のカメラと実写152で、床と比べた色味が赤1.18〜1.36・青0.72〜0.77。元の値は1.13・0.86だった
const PLY=[1,.745,.545]
const BROWN=[.215,.175,.155],RIB=[.165,.135,.12],BLACK=[.12,.115,.115],GLASS=[.30,.34,.38],GREY=[.60,.62,.645],SEAM=[.33,.345,.365]
const sheds=[[424.58,13.46,437.82,27.16,9.1],[414.87,13.55,422.92,27.42,9.7]]
const rough=t=>t.every(([x,y,z])=>{
 const u=x*c-z*s,v=x*s+z*c
 return y<6.4&&u>W-6&&u<E+1.6&&v>45.9&&v<65.5||y<10.6&&sheds.some(([x0,z0,x1,z1])=>x>x0-2&&x<x1+2&&z>z0-2&&z<z1+.5)
})
export function annexWalls(meshes,light,scene){
 const name='住友館の裏の事務棟と倉庫の外壁'
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[];let id=0,count=0
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==46||!scene&&m.userData.label!=='3-46-0')continue
  const cut=[]
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   const x=(t[0][0]+t[1][0]+t[2][0])/3,z=(t[0][2]+t[1][2]+t[2][2])/3
   if(x<404||x>447||z< -16||z>28)continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
   // 離れて見る軽い形は、壁が数mずれて間引かれている。屋根ごと外して、下で正しい位置に作り直す。
   if(scene&&l>1e-6&&rough(t)){id=g.attributes.venue?.getX(I[i])||id;cut.push(i);count++;continue}
   const a=x*c-z*s,b=x*s+z*c,top=Math.max(t[0][1],t[1][1],t[2][1])
   // 近くで見る形の屋根（測量値5.37〜5.65m）も外す。残すと新しい軒の下に棚のように出る。
   if(!scene&&l>1e-6&&Math.abs(ny)>.3*l&&t.every(([X,Y,Z])=>Y>5&&Y<5.8&&X*c-Z*s>W-1&&X*c-Z*s<E+1&&X*s+Z*c>48.9&&X*s+Z*c<S+1)){id=g.attributes.venue?.getX(I[i])||id;cut.push(i);count++;continue}
   if(l<1e-6||Math.abs(ny)>.3*l)continue
   const wood=top<5.8&&a>W-.3&&a<E+.3&&b>N-.8&&b<S+.7&&t.every(q=>{const u=q[0]*c-q[2]*s,v=q[0]*s+q[2]*c;return u>W-.4&&u<E+.4&&v>N-.9&&v<S+.8})
   const shed=scene&&sheds.some(([x0,z0,x1,z1,h])=>top<h+.5&&t.every(q=>q[0]>x0-.15&&q[0]<x1+.15&&q[2]>z0-.15&&q[2]<z1+.35))
   if(!wood&&!shed)continue
   id=g.attributes.venue?.getX(I[i])||id
   cut.push(i);count++
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!count)return
 const tri=(...q)=>{for(const v of q)P.push(...v)}
 // 外を向く四角。p,q は外から見て左右の足元。
 const quad=(p,q,y0,y1,k)=>{
  const A=[p[0],y0,p[1]],B=[q[0],y0,q[1]],D=[q[0],y1,q[1]],F=[p[0],y1,p[1]]
  tri(A,B,D,A,D,F);for(let i=0;i<6;i++){C.push(...k);V.push(id)}
 }
 // 壁から d だけ出た箱（前と左右と上下）。
 const slab=(f,u0,u1,y0,y1,d,k)=>{
  const a=f(u0,d),b=f(u1,d),a0=f(u0,0),b0=f(u1,0)
  quad(a,b,y0,y1,k);quad(a0,a,y0,y1,k);quad(b,b0,y0,y1,k)
  for(const [y,o] of [[y1,0],[y0,1]]){const r=[[a[0],y,a[1]],[b[0],y,b[1]],[b0[0],y,b0[1]],[a0[0],y,a0[1]]];if(o)r.reverse();tri(r[0],r[1],r[2],r[0],r[2],r[3]);for(let i=0;i<6;i++){C.push(...k.map(v=>v*.9));V.push(id)}}
 }
 const shade=i=>1+.055*(((i*.618034)%1)-.5)+.035*(((i*.381966+.3)%1)-.5)
 // 事務棟。面ごとに、外から見て左を0とする横の座標。
 const low=(a,w=.82)=>[a,a+w,1.18,2.62],high=(a,w=.82)=>[a,a+w,4.15,5.4]
 const O=office,roofY=b=>O.eaveN[1]+(O.eaveS[1]-O.eaveN[1])*(b-O.eaveN[0])/(O.eaveS[0]-O.eaveN[0])
 const faces=[ // [面, 幅, 窓, 灯, 人の目に近い面か]
  [(u,d)=>at(O.E+d,O.S-u),O.S-O.N,[high(.85,1.07),high(5.81,.68)],[[6.95,3.08]],true],                     // 東
  [(u,d)=>at(O.E-u,O.N-d),O.E-O.W,[low(.67),low(3.06),high(3.0,1.07),high(7.93,.68)],[[.4,4.95],[7.2,5]],true], // 北
  [(u,d)=>at(O.W-d,O.N+u),O.S-O.N,[],[],false],
  [(u,d)=>at(O.W+u,O.S+d),O.E-O.W,[[.59,1.55,.32,2.07],...[2.99,5.42,11.46,13.85,22.21,26.99].map(a=>low(a)),...[.6,5.41,13.84,15.88,19.79,29.39].map(a=>high(a))],[],false] // 南
 ]
 let tick=0
 for(const [f,L,windows,lamps,near] of faces){
  // 板は約2.4m幅。その中に幅10〜18cmの挽き板の筋が縦に通る。表の2面は筋を途中で継ぐ。
  const n=Math.round(L/2.4),w=L/n,pitch=near?.14:.4,m=Math.round(L/pitch)
  for(const [y0,y1] of [[.04,O.band[0]],[O.band[1],O.wood]]){
   let u=0
   for(let i=0;i<m;i++){
    const v=i===m-1?L:(i+1+.5*((i*.618034+tick*.31)%1-.5))*L/m,r=(tick*.754877)%1,cutY=near&&i%2?y0+(y1-y0)*(.2+.6*r):y1
    for(const [p,q] of cutY<y1?[[y0,cutY],[cutY,y1]]:[[y0,y1]]){
     const k=1+1.25*(shade(tick++)-1)-((tick*.569840)%1>.93?.055:0),e=(tick*.381966)%1-.5
     quad(f(u,0),f(v,0),p,q,PLY.map((c,j)=>c*k*(1+[0,.02,.05][j]*e)))
    }
    u=v
   }
   for(let i=1;i<n;i++)slab(f,i*w-.007,i*w+.007,y0,y1,.005,[.56,.39,.28])
  }
  // 胴差しの帯と、壁の上端から屋根まで。折板の細かい縦の山。
  slab(f,-.03,L+.03,O.band[0],O.band[1],.035,BROWN)
  slab(f,0,L,O.wood,O.wood+.45,.02,BROWN)
  if(near)for(let i=0,k=Math.round(L/.2);i<k;i++)quad(f((i+.1)*L/k,.037),f((i+.5)*L/k,.037),O.band[0],O.band[1],RIB)
  slab(f,0,L,-.02,.04,.02,[.36,.355,.35])
  for(const [u0,u1,y0,y1] of windows){
   slab(f,u0,u1,y0,y1,.03,GLASS)
   for(const [p,q,r,t] of [[u0-.05,u1+.05,y1-.02,y1+.06],[u0-.05,u1+.05,y0-.06,y0+.02],[u0-.05,u0+.03,y0,y1],[u1-.03,u1+.05,y0,y1],[(u0+u1)/2-.025,(u0+u1)/2+.025,y0,y1]])slab(f,p,q,r,t,.07,BLACK)
  }
  for(const [u,y] of lamps)slab(f,u,u+.2,y,y+.18,.17,BLACK)
 }
 // 南東の角の竪樋
 slab(faces[0][0],-.1,-.02,0,O.wood,.08,BLACK)
 // 南へ下がる片流れの屋根。上面、軒の裏、四方の鼻隠し。
 {
  const a0=O.W-.12,a1=O.E+.12,[b0]=O.eaveN,[b1]=O.eaveS,T=.33,V3=(a,b,y)=>{const [x,z]=at(a,b);return [x,y,z]}
  const face4=(p,q,r,t,k)=>{tri(p,q,r,p,r,t);for(let i=0;i<6;i++){C.push(...k);V.push(id)}}
  const n=Math.round((a1-a0)/.5),w=(a1-a0)/n,Y0=roofY(b0),Y1=roofY(b1)
  for(let i=0;i<n;i++)for(const [p,q,k] of [[0,.44,[.33,.33,.345]],[.44,.5,[.25,.25,.265]]]){const u=a0+i*w+p/.5*w,v=a0+i*w+q/.5*w;face4(V3(u,b0,Y0),V3(u,b1,Y1),V3(v,b1,Y1),V3(v,b0,Y0),k)}
  face4(V3(a0,b0,Y0-T),V3(a1,b0,Y0-T),V3(a1,O.N,roofY(O.N)-T),V3(a0,O.N,roofY(O.N)-T),RIB)
  face4(V3(a0,O.S,roofY(O.S)-T),V3(a1,O.S,roofY(O.S)-T),V3(a1,b1,Y1-T),V3(a0,b1,Y1-T),RIB)
  const edge=(p,q,lo,hi,step)=>{ // 鼻隠し。p→q は外から見て左から右
   const L=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.round(L/step)*2
   for(let i=0;i<m;i++){const g=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],[A,B]=[g(i/m),g((i+1)/m)];face4(V3(...A,lo(A[1])),V3(...B,lo(B[1])),V3(...B,hi(B[1])),V3(...A,hi(A[1])),i%2?RIB:BROWN)}
  }
  const under=b=>b<O.N?roofY(b)-T:Math.min(O.wood,roofY(b)-T)
  edge([a1,b1],[a1,b0],under,roofY,.25);edge([a0,b0],[a0,b1],under,roofY,.25)
  edge([a1,b0],[a0,b0],b=>roofY(b)-T,roofY,.25);edge([a0,b1],[a1,b1],b=>roofY(b)-T,roofY,.5)
 }
 // 倉庫。約0.9mごとの細い継ぎ目と、3枚ごとの柱の線。
 if(scene)for(const [x0,z0,x1,z1,h] of sheds)for(const [f,L] of [[(u,d)=>[x1+d,z1-u],z1-z0],[(u,d)=>[x1-u,z0-d],x1-x0],[(u,d)=>[x0-d,z0+u],z1-z0],[(u,d)=>[x0+u,z1+d],x1-x0]]){
  const n=Math.round(L/.92),w=L/n,K=x1>430?2:3
  for(let i=0;i<n;i++){
   const k=1+.45*(shade(tick++)-1);quad(f(i*w,0),f((i+1)*w,0),-.03,h,GREY.map(v=>v*k))
   if(i)slab(f,i*w-(i%K?.007:.03),i*w+(i%K?.007:.03),0,h-.2,i%K?.006:.03,i%K?[.47,.485,.505]:SEAM)
  }
  slab(f,-.06,L+.06,h-.22,h+.03,.09,SEAM)
 }
 for(const [r,y,k] of (scene?sheds:[]).map(([x0,z0,x1,z1,h])=>[[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],h,[.56,.575,.59]])){
  const [p,q,v,w]=r.map(([x,z])=>[x,y,z]);tri(p,v,q,p,w,v);for(let i=0;i<6;i++){C.push(...k);V.push(id)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V.map(()=>id),1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,46))
 m.name=name;m.userData.group=46
 meshes.push(m)
 if(scene)scene.add(m)
}
