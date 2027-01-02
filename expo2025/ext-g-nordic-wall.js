// 北欧館（P36）の前庭の待ち列（黒いベルト式の仕切り）と、正面の枠の板。
// 根拠: 協会の360度実写 38（全周）。正面の枠の四辺と縁の線で撮影位置を解き（残差5画素、1600画素幅）、支柱の足と頭の画素から、正面の横桟の面を基準に右 u・通路側 d（m）で位置を逆算した。
// 1本ごとの位置の誤差は0.5m前後。草や縁に隠れた3本（u=-2.4、4.8、18.35）は間隔からの推定。並びの向き、本数、折り返しは写真に合わせた。歩行の当たり判定は足さない。
import * as T from './lib/three.module.min.js'
const X=58.673305,Z=184.997736,A=.95846419,B=.28521289
const top=.97
// 横桟の前の長い列、その内側、縁の左の曲がり、左の腰掛けの前、右の空地の折り返し。
export const lanes=[
 [[-4.57,1.28],[-2.4,1.2],[-.27,1.15],[2.1,1.15],[4.5,1.1],[6.4,.8],[8.6,.9],[10.5,1.1],[12.65,1.93]],
 [[4.8,2],[6.95,2.35],[9.7,2],[12.5,2.95]],
 [[-4.57,1.28],[-4.87,2.34],[-4.95,3.75],[-4.1,5.15],[-3.2,5.3],[-1.76,5.4],[-.8,4.75],[-.74,3.15]],
 [[-2.95,7.12],[-4.43,7.31],[-5.92,7.22]],
 [[15.4,2.65],[15.05,4.57],[15,6.87]],
 [[16.32,2.56],[16,4.38],[15.68,6.72]],
 [[18.04,6.25],[16.87,6.42],[17.43,4.47]],
 [[18.04,6.25],[18.35,3.9],[18.67,1.58]]
]
function parts(ground){
 const P=[],C=[],J=[]
 const at=(u,d)=>[X+A*u-B*d,Z+B*u+A*d]
 const ring=(x,y,z,r,c,n)=>{const k=P.length/3;for(let i=0;i<n;i++){const a=i*2*Math.PI/n;P.push(x+r*Math.cos(a),y,z+r*Math.sin(a));C.push(...c)}return k}
 // 断面を下から積む。角の立つ所は同じ高さで輪を2つ置く。
 const turn=(x,y,z,list,n)=>{for(let j=1;j<list.length;j++){const [r0,h0,c]=list[j-1],[r1,h1]=list[j],a=ring(x,y+h0,z,r0,c,n),b=ring(x,y+h1,z,r1,c,n)
  for(let i=0;i<n;i++){const k=(i+1)%n;J.push(a+i,b+i,a+k,a+k,b+i,b+k)}}}
 const iron=[.205,.205,.212],rim=[.27,.27,.275],band=[.175,.172,.178],seen=new Set()
 for(const lane of lanes){
  const p=lane.map(([u,d])=>{const [x,z]=at(u,d);return [x,ground(x,z),z]})
  for(const [x,y,z] of p){
   const id=x.toFixed(2)+z.toFixed(2);if(seen.has(id))continue;seen.add(id)
   turn(x,y,z,[[.168,.002,rim],[.168,.012,iron],[.150,.026,iron],[.045,.040,iron],[.030,.052,iron],[.0205,.055,iron],[.0205,.875,iron],[.031,.878,rim],[.031,.962,iron],[.024,top,iron],[.001,top+.001,iron]],14)
  }
  for(let i=1;i<p.length;i++){
   const [x0,y0,z0]=p[i-1],[x1,y1,z1]=p[i],l=Math.hypot(x1-x0,z1-z0),e=[(x1-x0)/l,(z1-z0)/l],n=8,o=.031
   // 幅48mmの帯。中央がわずかにたるむ。表と裏の2面。
   for(const side of [1,-1]){
    const k=P.length/3
    for(let j=0;j<=n;j++){const t=j/n,s=o+(l-2*o)*t,sag=.022*4*t*(1-t),y=y0+(y1-y0)*t+.945-sag
     for(const h of [0,-.048]){P.push(x0+e[0]*s-e[1]*.0009*side,y+h,z0+e[1]*s+e[0]*.0009*side);C.push(...band)}}
    for(let j=0;j<n;j++){const q=k+2*j;side>0?J.push(q,q+1,q+2,q+2,q+1,q+3):J.push(q,q+2,q+1,q+2,q+3,q+1)}
   }
  }
 }
 return [P,C,J]
}
// 正面の枠（奥行2.30mの面、幅1.11m）。元の形 b59 の外周と内周の折れ点。縁に沿った板を5列に割り、折れ点で留めに切る。
// 根拠: 協会の360度実写 38 と、来場者と設計紹介の写真3件（統合.md）。どれも横桟より明るい、日に焼けた灰茶。
// 列の数は38の右の枠の足元を拡大して数えた。継ぎ目の位置と板ごとの濃淡は推定。
const outer=[[-8.35,.26],[-8.35,4.25],[-5.34,12.5],[.42,17.08],[5.93,17.08],[11.8,12.44],[14.75,4.32],[14.75,.26]]
const inner=[[-7.24,.26],[-7.24,4.01],[-4.4,11.82],[.74,15.91],[5.65,15.91],[10.82,11.82],[13.64,4.04],[13.64,.26]]
function boards(){
 const P=[],C=[],J=[],D=2.312,tone=[.335,.325,.31],rows=5,fine=4
 let q=2741;const r=()=>((q=(Math.imul(1664525,q)+1013904223)>>>0)/4294967296)
 for(let i=1;i<outer.length;i++){
  const L=Math.hypot(outer[i][0]-outer[i-1][0],outer[i][1]-outer[i-1][1])
  const point=(t,f)=>{const m=(p,k)=>p[i-1][k]+(p[i][k]-p[i-1][k])*t,u=m(outer,0)+(m(inner,0)-m(outer,0))*f,y=m(outer,1)+(m(inner,1)-m(outer,1))*f;return [X+A*u-B*D,y,Z+B*u+A*D]}
  for(let j=0;j<rows;j++){
   const f0=(j+.018)/rows,f1=(j+.982)/rows
   for(let a=0;a<L-.05;){
    let b=a+1.5+2.3*r();if(L-b<.9)b=L
    const shade=.90+.22*r(),warm=.03*(r()-.5),n=Math.max(2,Math.ceil((b-a)/.24)),k=P.length/3
    // 長さ方向に流れる木目。列ごとの濃さは板の端まで続き、途中の汚れだけがゆるく変わる。
    const grain=Array.from({length:fine+1},()=>.90+.20*r());let stain=0
    for(let v=0;v<=n;v++){
     stain=.7*stain+.10*(r()-.5)
     const t=(a+(b-a)*v/n+(v===0&&a>0?.003:v===n&&b<L?-.003:0))/L
     for(let w=0;w<=fine;w++){P.push(...point(t,f0+(f1-f0)*w/fine));const c=shade*grain[w]*(1+stain+.05*(r()-.5));C.push(tone[0]*c*(1+warm),tone[1]*c,tone[2]*c*(1-warm))}
    }
    for(let v=0;v<n;v++)for(let w=0;w<fine;w++){const m=k+v*(fine+1)+w;J.push(m,m+1,m+fine+1,m+1,m+fine+2,m+fine+1)}
    a=b
   }
  }
 }
 // 面の向きを通路側へそろえる
 const at=k=>new T.Vector3(P[3*k],P[3*k+1],P[3*k+2]),e=at(J[1]).sub(at(J[0])),g=at(J[2]).sub(at(J[0]))
 if(e.cross(g).dot(new T.Vector3(-B,0,A))<0)for(let k=0;k<J.length;k+=3)[J[k+1],J[k+2]]=[J[k+2],J[k+1]]
 return [P,C,J]
}
function solid(scene,light,name,[P,C,J]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(C.map(v=>Math.round(Math.min(1,v)*255)),3,true))
 g.setIndex(new T.Uint16BufferAttribute(J,1));g.computeVertexNormals();g.computeBoundingSphere()
 const mesh=new T.Mesh(g,light.material(5,null,[1,1,1],true));mesh.name=name;scene.add(mesh)
 return mesh
}
export function nordicFront(scene,light,ground){
 solid(scene,light,'北欧館の前の待ち列の仕切り',parts(ground))
 solid(scene,light,'北欧館の正面の枠の板',boards())
}
