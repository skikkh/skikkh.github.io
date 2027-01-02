// ポーランド館の東の前庭の細部。壁沿いの木の長椅子、黒い台に木の桟の長椅子2台、画面の付いた案内柱、点字ブロック。
// 協会の360度実写 877（立ち位置 -150.7,53.6）と878（-133.5,55.3）の2地点から位置を読んだ（差は0.6m以内）。
// 案内柱の字と図記号、長椅子の端の図記号は読めないので描かない。長椅子の台と桟の色は実写1種類だけが根拠。
import {workbench} from './facility-kit.js'
import {along,plantRows} from './ext-f-plants.js'

// 壁沿いの長椅子の手前の縁。約2mずつ4台が弧に沿って並ぶ。
const edge=[[-137.1,62.52],[-138.3,62.50],[-139.35,62.48],[-140.4,62.62],[-141.5,62.95],[-142.5,63.38],[-143.55,63.92],[-144.4,64.36],[-145.25,64.82]]
const wall=[[0,2],[2,4],[4,6],[6,8]],deep=.45,seat=.45
// 黒い台の長椅子: 近い端、遠い端
const street=[[[-138.75,58.56],[-140.45,59.14]],[[-142.68,59.55],[-144.25,60.24]]]
const post=[-141.62,59.4],turn=(346-90)*Math.PI/180
const quad=(a,b,w0,w1)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],p=(q,w)=>[q[0]+n[0]*w,q[1]+n[1]*w];return [p(a,w0),p(b,w0),p(b,w1),p(a,w1),p(a,w0)]}
export const frontBlocks=[
 ...wall.flatMap(([i,j])=>[{points:quad(edge[j],edge[i],0,-deep),h:seat}]),
 ...street.map(([a,b])=>({points:quad(a,b,-.22,.22),h:.45})),
 {points:quad([post[0]-.29,post[1]+.07],[post[0]+.29,post[1]-.07],-.08,.08),h:2.13}]
export function polandFront(scene,light,ground){
 const kit=workbench(scene,light,'ポーランド館の東の前庭の長椅子と案内柱',-141,61,9,ground)
 const wood=[0xc29a72,0xb89069,0xcaa37b],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 for(const [i,j]of wall){
  const g=ground(...edge[i+1])
  for(let k=i;k<j;k++){
   const a=k===i?mix(edge[k],edge[k+1],.012):edge[k],b=k===j-1?mix(edge[k],edge[k+1],.988):edge[k+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
   // 天板は長手の板3枚。奥（壁の側）へ並べる。
   for(let q=0;q<3;q++){const w=(q+.5)*deep/3,s=n[1]>0?1:-1,o=p=>[p[0]+n[0]*w*s,p[1]+n[1]*w*s];kit.strip(o(a),o(b),g+seat-.045,g+seat,deep/3-.004,wood[q])}
   // 箱の脚は両端から少し内側に1つずつ。
   const m=mix(a,b,k===i?.36:.64),s=n[1]>0?1:-1,c=[m[0]+n[0]*s*deep*.52,m[1]+n[1]*s*deep*.52]
   kit.box(c[0],g+(seat-.045)/2,c[1],.50,seat-.045,deep-.05,Math.atan2(b[1]-a[1],b[0]-a[0]),0xb89069)
  }
 }
 // 台は片側が下へすぼまる鋼板の箱、上に木の桟3本。端の約0.25mは黒い板。
 for(const [a,b]of street){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],g=ground(...mix(a,b,.5))
  const at=(t,w,y)=>[a[0]+u[0]*t+n[0]*w,g+y,a[1]+u[1]*t+n[1]*w]
  // 道の側（nの負の向きが北なら負）へすぼまる
  const s=n[1]<0?1:-1,P=[],F=[]
  const V=[at(0,-.22*s,0),at(0,.10*s,0),at(0,.22*s,.40),at(0,-.22*s,.40),at(l,-.22*s,0),at(l,.10*s,0),at(l,.22*s,.40),at(l,-.22*s,.40)]
  for(const [i,j,k,m]of[[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7]]){const o=P.length;P.push(V[i],V[j],V[k],V[m]);F.push(...(s>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))}
  kit.surface(P,F,0x4c4e4c)
  const yaw=Math.atan2(u[1],u[0])
  for(const w of[-.147,0,.147]){const p=at((l+.27)/2,w,.425);kit.box(p[0],p[1],p[2],l-.27,.05,.132,yaw,0xa87a58)}
  const p=at(.13,0,.42);kit.box(p[0],p[1],p[2],.24,.04,.44,yaw,0x2c2e30)
 }
 {// 案内柱。両端は銀色の細い縁、広い面は黒く、上に画面、その下に抜けた窓。
  const g=ground(...post),c=Math.cos(turn),s=Math.sin(turn),e=[-s,c]
  // 広い面の向きは方位346度（道の側）。eは面に沿う向き。
  const f=[Math.sin(346*Math.PI/180),-Math.cos(346*Math.PI/180)],r=[-f[1],f[0]],yaw=Math.atan2(r[1],r[0])
  const part=(u,d,y0,y1,w,t,col,kind)=>kit.box(post[0]+r[0]*u+f[0]*d,g+(y0+y1)/2,post[1]+r[1]*u+f[1]*d,w,y1-y0,t,yaw,col,kind)
  part(0,0,0,.985,.52,.13,0x25272b);part(0,0,1.21,2.13,.52,.13,0x25272b)
  part(-.215,0,.985,1.21,.09,.13,0x25272b);part(.215,0,.985,1.21,.09,.13,0x25272b)
  part(.03,.067,1.32,2.0,.33,.006,0x5d646c);part(0,0,2.13,2.145,.58,.15,0xb9bcbe,'鋼板')
  for(const k of[-1,1]){part(k*.275,0,0,2.13,.03,.15,0xc4c7c9,'鋼板')
   for(const [y0,y1]of[[.12,.72],[1.28,2.02]])part(k*.2915,0,y0,y1,.004,.018,0xf1f3f4)}
 }
 // 点字ブロック（30cm角）。道の縁から案内柱へ。色は会場共通の値。
 const slab=(p,a,dot)=>{const [x,z]=p,y=ground(x,z),c=Math.cos(a),q=Math.sin(a);kit.box(x,y+.032,z,.297,.016,.297,a,0xb29372)
  if(dot)for(const i of[-.1,-.033,.033,.1])for(const j of[-.1,-.033,.033,.1])kit.box(x+c*i-q*j,y+.042,z+q*i+c*j,.026,.006,.026,a,0xb99a78)
  else for(const w of[-.105,-.035,.035,.105])kit.box(x-q*w,y+.042,z+c*w,.27,.006,.022,a,0xb99a78)}
 {const a=[-141.98,57.72],b=[-141.5,59.1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.round(l/.3)
  for(let i=0;i<n;i++){const p=mix(a,b,(i+.5)/n);slab(p,yaw,i===0||i===n-1);if(i===0)for(const k of[-.3,.3])slab([p[0]-Math.sin(yaw)*k,p[1]+Math.cos(yaw)*k],yaw,true)}}
 // 黒い台の長椅子の下の、植え込みから続く土
 kit.slab([[-138.75,58.12],[-140.35,58.78],[-140.55,59.42],[-138.95,59.05]],-.03,.03,0x4c443b)
 kit.end()
 // 道ぞいの植え込み。東は明るい緑の低木と草、西は銀葉の低木（878）。
 plantRows(scene,light,ground,along([[-137.35,58.43],[-135.95,58.22]],.82,.24,[['leafy',.42,.62],['reed',.42,.62],['leafy',.38,.5],['cover',.40,.32]],4204),'ポーランド館の道ぞいの低木')
 plantRows(scene,light,ground,along([[-138.75,58.68],[-137.35,58.43]],.82,.26,[['sage',.46,.95],['reed',.44,.7],['leafy',.38,.5],['sage',.42,.75],['cover',.40,.32]],4205),'ポーランド館の道ぞいの銀葉')
}
