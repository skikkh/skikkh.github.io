// 「宴」の棟（30-2）の屋根の奥の面と、北西の軒。元の形は、奥に0.88mの段と、軒に1.4mの立ち上がりがあった。
// 実物は棟の包み1本から北西の軒まで続く1枚の斜面で、軒に立ち上がりは無い（来場者の写真 2025-08-31 と、大阪市の2025年の空中写真）。
// 寸法は写真1枚の立ち位置を棟の角7点から解いて読んだ（検査/立ち位置.py、読む.py。誤差は約10cm）。折り目の間隔は手前の5山の平均で60cm。
// 山の高さ15cmは折板の一般の寸法で、推定。色は元の屋根と同じ値のまま。
import {registerPart,part} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
// a は正面の線に沿った幅、b は奥行き。原点は正面の東の角。
const O=[-185.56,-294.29],AX=[-.91092,.41254],BX=[-.41254,-.91092]
export const plan=(a,b)=>[O[0]+AX[0]*a+BX[0]*b,O[1]+AX[1]*a+BX[1]*b]
export const CAP=10.9,PITCH=.60,RISE=.15
// 山の頂の高さ。奥の面は写真、手前の面は元の屋根のすぐ上。
export const crest=b=>b<CAP?9.86+.021*b:10.0-.055*(b-11.2)
// 北西の軒と、北の短い辺（会場座標の角3点を a,b に直した値）。
const W=[18.63,20.52],N=[4.25,29.49]
export const rear=a=>a<N[0]?N[1]:N[1]+(W[1]-N[1])*(a-N[0])/(W[0]-N[0])
export const COLOR=[.898,.924,.937]
registerPart('宴の折板',`
      {float utAt=dot(P.xz-vec2(${O}),vec2(${AX}))/${PITCH.toFixed(2)},utPx=max(fwidth(utAt),.0005),utSeam=abs(fract(utAt+.5)-.5);
      base=vec3(${COLOR})*.93*(.96+.07*texture2D(grain,vec2(utAt*.19,dot(P.xz,vec2(${BX}))*.043)).r);
      // 山の頂のはぜ（板のかみ合わせ）の細い影。
      base*=1.-.34*clamp((.016+.5*utPx-abs(utSeam-.045))/utPx,0.,1.);gloss=.10;}`)
// 1面の折板。山は a が間隔の整数倍の所。
export function folds(b0,b1,lo=.16,hi=18.2){
 const P=[],F=[],row=[]
 for(let i=Math.floor(lo/PITCH);i<=Math.ceil(hi/PITCH);i++)for(const [s,y] of [[-.06,0],[.06,0],[.20,-RISE],[.40,-RISE]]){const a=i*PITCH+s;if(a>lo&&a<hi)row.push([a,y])}
 const end=a=>{const i=(a/PITCH%1+1)%1*PITCH,d=Math.min(i,PITCH-i);return -RISE*Math.min(1,Math.max(0,(d-.06)/.14))}
 row.unshift([lo,end(lo)]);row.push([hi,end(hi)])
 for(const [a,y] of row){const e=b1??rear(a)+.10;for(const b of [b0,e]){const [x,z]=plan(a,b);P.push([x,crest(b===b0?b0+(b0===CAP?1e-6:0):b)+y,z])}}
 for(let i=0;i<row.length-1;i++){const k=i*2;F.push(k,k+1,k+2,k+2,k+1,k+3)}
 const [A,B,C]=F.slice(0,3).map(i=>P[i]);if((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])<0)for(let i=0;i<F.length;i+=3)[F[i+1],F[i+2]]=[F[i+2],F[i+1]]
 return [P,F]
}
export function feastRoof(scene,light,ground){
 const kit=workbench(scene,light,'宴の屋根の折板と軒',-198,-303,24,ground)
 kit.surface(...folds(0.02,CAP+.05),0xe8eaea,'宴の折板');kit.surface(...folds(CAP,null),0xe8eaea,'宴の折板')
 // 4点の面。並びを向き out にそろえる。
 const quad=(q,c,k,out)=>{const u=q[1].map((v,i)=>v-q[0][i]),v=q[2].map((t,i)=>t-q[0][i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];kit.surface(q,n[0]*out[0]+n[1]*out[1]+n[2]*out[2]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2],c,k)}
 const pt=(a,b,y)=>{const [x,z]=plan(a,b);return [x,y,z]},up=[0,1,0],front=[-BX[0],0,-BX[1]],white=0xdfe2e1
 // 棟の包み。手前の面より高く、山のすき間に影が見える。
 const c0=CAP-.28,c1=CAP+.16,cy=crest(CAP+1e-6)+.03
 quad([pt(.16,c0,cy),pt(18.3,c0,cy),pt(18.3,c1,cy),pt(.16,c1,cy)],white,'普通',up);quad([pt(.16,c0,cy),pt(18.3,c0,cy),pt(18.3,c0,cy-.07),pt(.16,c0,cy-.07)],white,'普通',front)
 // 東西の立ち上がりの内側。屋根が下がった分だけ元の面の下にすき間ができ、元の面は夜に明るく光るので、板で覆う。
 for(const [a,e] of [[.27,N[1]],[18.14,W[1]+.2]])kit.strip(plan(a,.1),plan(a,e),8.6,10.315,.12,0xc4c8c5,'宴の板')
 kit.strip(plan(.2,.27),plan(18.2,.27),9.5,10.315,.12,0xc4c8c5,'宴の板')
 // 北西と北の壁の上の端。軒の高さに沿って斜めに止め、山形の切り口の下に見切りを付ける。
 const edge=(p,q)=>{
  const A=plan(...p),B=plan(...q),L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L];let n=[t[1],-t[0]];if(n[0]*BX[0]+n[1]*BX[1]<0)n=n.map(v=>-v)
  const ya=crest(p[1])-RISE,yb=crest(q[1])-RISE,at=(C,o,y)=>[C[0]+n[0]*o,y,C[1]+n[1]*o],out=[n[0],0,n[1]]
  quad([at(A,.062,8.6),at(B,.062,8.6),at(B,.062,yb),at(A,.062,ya)],0xd8d8d1,'宴の板',out)
  quad([at(A,.10,ya-.14),at(B,.10,yb-.14),at(B,.10,yb),at(A,.10,ya)],0xc4c8c5,'普通',out);quad([at(A,-.25,ya),at(B,-.25,yb),at(B,.10,yb),at(A,.10,ya)],0xc4c8c5,'普通',up)
  quad([at(A,-.25,8.6),at(B,-.25,8.6),at(B,-.25,yb),at(A,-.25,ya)],0xc4c8c5,'普通',out.map(v=>-v))
 }
 edge(N,W);edge([-.04,29.5],N)
 const item=kit.end();for(const m of item.group.children)if(m.name==='宴の折板'||m.name==='宴の板')part(m.material,m.name)
 return item
}
// 元の段、奥の屋根、北西と北の壁を面の並びから外す。描かないだけにすると、消えた屋根の影が新しい屋根に残る。
// 壁の下の段は ext-c-backs.js の板が、上の端はこのファイルの板が受け持つ。
const local=([x,y,z])=>[(x-O[0])*AX[0]+(z-O[1])*AX[1],(x-O[0])*BX[0]+(z-O[1])*BX[1],y]
const slant=(()=>{const d=[W[0]-N[0],W[1]-N[1]],l=Math.hypot(...d);return [d[1]/l,-d[0]/l]})()
const inner=([a,b])=>Math.min(N[1]-b,(a-N[0])*slant[0]+(b-N[1])*slant[1])
export function gone(tri){
 const q=tri.map(local);if(q.some(([a,b])=>a<-.5||a>19.1||b<10.8||b>30.2))return false
 const top=Math.max(...q.map(v=>v[2]));if(top<8.86)return false
 if(q.every(v=>Math.abs(inner(v))<.45))return true
 const wide=Math.max(...q.map(v=>v[0]))-Math.min(...q.map(v=>v[0]))
 return wide>1&&q.every(v=>v[2]>8.86&&v[2]<10.25)
}
const done=new WeakSet()
export function feastCut(m){
 const g=m.geometry,P=g?.attributes?.position,I=g?.index;if(!P?.array||I&&!I.array||done.has(g))return 0
 done.add(g);m.updateWorldMatrix?.(true,false);const E=m.matrixWorld.elements,N3=I?I.count:P.count;let n=0
 const read=i=>{const k=I?I.getX(i):i,x=P.getX(k),y=P.getY(k),z=P.getZ(k);return [E[0]*x+E[4]*y+E[8]*z+E[12],E[1]*x+E[5]*y+E[9]*z+E[13],E[2]*x+E[6]*y+E[10]*z+E[14]]}
 for(let i=0;i<N3;i+=3){const a=read(i);if(a[0]>-184||a[0]<-212||a[2]>-294||a[2]<-323)continue
  if(!gone([a,read(i+1),read(i+2)]))continue
  n++;if(I){const k=I.getX(i);I.setX(i+1,k);I.setX(i+2,k)}else for(const j of [1,2])P.setXYZ(i+j,P.getX(i),P.getY(i),P.getZ(i))
 }
 if(n)(I||P).needsUpdate=true
 return n
}
