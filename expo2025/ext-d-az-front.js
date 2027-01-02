// アゼルバイジャン館の正面の左にある銀色の旗竿と国旗、案内の立て札。
// 根拠: 撮影者の違う写真3枚（Wikimedia Commons の Expo 2025 Azerbaijan Pavilion 01、20250831、アゼルバイジャン館expo2025）。位置は2枚の視線の交点（誤差約1m）。
// 国旗の図柄は既にある国旗の作図を使う。立て札の文字は読めないので無地。
import * as T from './lib/three.module.min.js'
import {poleCloths} from './pavilion-cloth.js'
const POLE=[83.34,-234.32],STAND=[83.25,-238.02],TOP=9.9
export function azFront(scene,light,ground){
 const P=[],C=[],I=[]
 const face=(l,c)=>{const i=P.length/3;for(const p of l){P.push(...p);C.push(...c)}for(let k=2;k<l.length;k++)I.push(i,i+k-1,i+k)}
 const lathe=([x,z],rings,c,n=18)=>{for(let r=1;r<rings.length;r++)for(let j=0;j<n;j++){const p=(k,[R,y])=>[x+R*Math.cos(k*2*Math.PI/n),y,z+R*Math.sin(k*2*Math.PI/n)];face([p(j,rings[r-1]),p(j,rings[r]),p(j+1,rings[r]),p(j+1,rings[r-1])],c)}}
 const metal=[.60,.615,.63],h=Math.max(0,ground(...STAND)||0)
 // 竿は水盤の中から立つ。上ほど細く、頂に平たい滑車の覆い
 lathe(POLE,[[.13,.02],[.13,.10],[.088,.12],[.080,4],[.050,TOP-.12],[.035,TOP-.10],[.035,TOP-.06],[.085,TOP-.04],[.080,TOP+.03],[.045,TOP+.08],[0,TOP+.09]],metal)
 lathe(STAND,[[.15,h],[.15,h+.012],[.02,h+.03],[.016,h+1.10]],metal,14)
 // 札は正面（北）を向く。面の右方向 a、手前 d
 const a=[-.98690190,-.16132155],d=[.16132155,-.98690190],q=(s,y,t)=>[STAND[0]+a[0]*s+d[0]*t,h+y,STAND[1]+a[1]*s+d[1]*t],w=.155,y0=1.06,y1=1.45,t=.012,board=[.62,.56,.47]
 face([q(-w,y0,t),q(w,y0,t),q(w,y1,t),q(-w,y1,t)],board);face([q(w,y0,-t),q(-w,y0,-t),q(-w,y1,-t),q(w,y1,-t)],metal)
 for(const [m,n]of [[[-w,y0],[-w,y1]],[[-w,y1],[w,y1]],[[w,y1],[w,y0]],[[w,y0],[-w,y0]]])face([q(...m,t),q(...n,t),q(...n,-t),q(...m,-t)],metal)
 // 石の帯の外の縁に沿う、赤い綱の列。柱の間は約1.8m（撮影者4人の昼の写真）
 const red=[.58,.041,.068],post=[...Array(9)].map((_,i)=>{const v=2.6-1.81*i,u=-4.30,x=69.757835-.16132155*u-.98690190*v,z=-234.61142+.98690190*u-.16132155*v;return [x,z,Math.max(-.02,Math.min(.06,ground(x,z)||0))+.014]})
 for(const [x,z,y] of post)lathe([x,z],[[.16,y],[.16,y+.012],[.03,y+.035],[.021,y+.05],[.021,y+.845],[.036,y+.85],[.036,y+.90],[.030,y+.915],[0,y+.93]],metal,14)
 for(let i=1;i<post.length;i++){
  if(i===6)continue // 並ぶ列の入口
  const A=post[i-1],B=post[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/l,(B[1]-A[1])/l]
  const ring=k=>{const f=k/14,x=A[0]+(B[0]-A[0])*f,z=A[1]+(B[1]-A[1])*f,y=A[2]+(B[2]-A[2])*f+.86-.40*4*f*(1-f),s=-.40*4*(1-2*f)/l,m=Math.hypot(1,s);return [...Array(6)].map((_,j)=>{const c=Math.cos(j*Math.PI/3)*.018,e=Math.sin(j*Math.PI/3)*.018;return [x-t[1]*c-t[0]*s/m*e,y+e/m,z+t[0]*c-t[1]*s/m*e]})}
  for(let k=0;k<14;k++){const p=ring(k),q=ring(k+1);for(let j=0;j<6;j++)face([p[j],p[(j+1)%6],q[(j+1)%6],q[j]],red)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const mat=light.material(9,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='アゼルバイジャン館・旗竿と立て札と綱';scene.add(m)
 // [旗種, 竿側上端, 高さ, 外端への水平成分 x,z, 垂れ]
 const f=poleCloths(light,'アゼルバイジャン館・国旗',[['az',POLE[0],TOP-.33,POLE[1],1.5,2.35,.35,.95]]);scene.add(f)
}
