// 日本館の南、EXPOホールの付属棟との間にある、バイオガスの設備。J03では床だけにしてあった。
// 位置は大阪市の2025年の空中写真 51357371、形と高さは来場者の動画 XTX2CHgS_SQ の2562〜2577秒（日本館の外周通路の見晴らしから東向き）。
// 動画の撮影位置は、日本館の南の端の壁の角、長さ6mの箱の角、槽の縁から解いた（X400.0、Z123.6、目は設備の床から約5.9m上）。
// 東の端の黒い発電機らしい箱と白い箱は、空中写真の上面しか無いので置かない。銘板と説明板の字も置かない。
import * as T from './lib/three.module.min.js'
import {parts} from './ext-j-yard.js'

export const tanks=[[408.7,125.5,1.94],[414,127.3,1.9],[418.1,126.7,1.5]]
export const top=2.73
const A=17*Math.PI/180,O=[404,127.2],c=Math.cos(A),s=Math.sin(A)
// 局所座標。u=配管の棚に沿って東へ、v=南へ
export const at=(u,v)=>[O[0]+u*c-v*s,O[1]+u*s+v*c]
export const boxes=[[-.1,2.75,6.06,2.3,2.6],[16.6,2.85,7.4,2.2,2.6]] // u,v,長さ,幅,高さ
export const rack={from:0,to:25,wide:2.6,top:2.64,step:3.57}
export const floor=[[400.2,131.4],[401.6,124.6],[409,121.9],[418.6,118.2],[420.3,119.4],[428.2,130.9],[448.8,136],[446.6,144.8],[425,139.3]]
export const wall=[400.03,134.34,Math.atan2(.2847,.9587)]
export const openings=[[16.4,18.1,5.1,7.55],[27.8,29.6,6.6,7.15],[14.1,15.25,4.05,4.35],[6.65,8.6,2.1,4]] // u0,u1,下,上
const ring=(x,z,r,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI*2;return [x+r*Math.cos(t),z+r*Math.sin(t)]})
export const biogasBlocks=[...tanks.map(([x,z,r])=>({points:ring(x,z,r,12),h:3.8})),
 ...boxes.map(([u,v,l,w,h])=>({points:[at(u,v),at(u+l,v),at(u+l,v+w),at(u,v+w),at(u,v)],h})),
 {points:[at(.2,.3),at(24.8,.3)],h:2.6},{points:[[410.7,122.5],[414,120.4]],h:1.7},{points:[[409.2,136.25],[438.96,144.95]],h:1.8}]

export function biogas(scene,light){
 const q=parts(),{frame,box,tube,quad}=q
 // 灰色と黒は、J03で実写と空中写真の2つで確かめた値。
 const zinc=[.6,.605,.612],lead=[.44,.445,.453],pale=[.52,.525,.533],dark=[.205,.207,.217],coal=[.1,.1,.106]
 const world=frame(0,0,0),f=frame(O[0],O[1],A),pipe=(a,b,r,k=zinc,n=8)=>tube(a,b,r,k,n)
 const path=(L,r,k,n)=>{for(let i=1;i<L.length;i++)pipe(L[i-1],L[i],r,k,n)}
 const open=(x,z,own)=>tanks.some(t=>(t[0]!==own[0])&&Math.hypot(t[0]-own[0],t[1]-own[1])<6&&((x-own[0])*(t[0]-own[0])+(z-own[1])*(t[1]-own[1]))/Math.hypot(t[0]-own[0],t[1]-own[1])>1.05)
 // 円い槽。縦の板の継ぎ目、天端の縁、上の床、手すり。
 for(const [x,z,r]of tanks){
  const n=36,R=ring(x,z,r,n),K=ring(x,z,r+.05,n)
  for(let i=0;i<n;i++){
   const [a,b]=[R[i],R[i+1]],[d,e]=[K[i],K[i+1]]
   quad([[b[0],.12,b[1]],[a[0],.12,a[1]],[a[0],top-.09,a[1]],[b[0],top-.09,b[1]]],i%2?zinc:[.57,.575,.582])
   quad([[e[0],top-.12,e[1]],[d[0],top-.12,d[1]],[d[0],top,d[1]],[e[0],top,e[1]]],pale)
   if(i%2===0){const h=K[i+2];quad([[d[0],top,d[1]],[e[0],top,e[1]],[h[0],top,h[1]],[x,top,z]],pale)}
   quad([[e[0],0,e[1]],[d[0],0,d[1]],[d[0],.12,d[1]],[e[0],.12,e[1]]],lead)
   // 縦の折り目
   const t=(i+.5)/n*Math.PI*2,o=[x+(r+.012)*Math.cos(t),z+(r+.012)*Math.sin(t)];pipe([o[0],.14,o[1]],[o[0],top-.12,o[1]],.011,lead,3)
  }
  const m=Math.round(r*7),H=ring(x,z,r-.04,m)
  for(let i=0;i<m;i++){const a=H[i],b=H[i+1];if(open((a[0]+b[0])/2,(a[1]+b[1])/2,[x,z]))continue;pipe([a[0],top,a[1]],[a[0],3.8,a[1]],.022,zinc,6);for(const y of [3.28,3.8])pipe([a[0],y,a[1]],[b[0],y,b[1]],.022,zinc,6)}
  // 天端の点検口、弁、立ち上がりの管
  const g=frame(x,z,A);box(g,-.55,.35,top,top+.12,-.75,-.25,zinc)
  for(const [u,v,h]of [[-.9,.1,.75],[.5,.45,.6],[.85,-.2,.85]]){pipe(g(u,top,v),g(u,top+h,v),.05,zinc,8);pipe(g(u,top+h*.55,v),g(u,top+h*.7,v),.1,lead,8);pipe(g(u,top+h,v),g(u,top+h+.03,v),.12,dark,8)}
  path([g(.5,top+.55,.45),g(r+.18,top+.55,.45),g(r+.18,.35,.45)],.045,zinc,8)
 }
 // 槽と槽の間の床。1つ目と2つ目は広くつながる
 for(let i=1;i<tanks.length;i++){const a=tanks[i-1],b=tanks[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),w=i<2?1.45:1,x0=Math.sqrt(a[2]**2-w*w)-.05,x1=l-Math.sqrt(b[2]**2-w*w)+.05
  box(g,x0,x1,top-.1,top+.004*i,-w,w,pale)
  for(const v of [-w,w]){for(const y of [3.28,3.8])pipe(g(x0,y,v),g(x1,y,v),.022,zinc,6);pipe(g((x0+x1)/2,top,v),g((x0+x1)/2,3.8,v),.022,zinc,6)}}
 // 1つ目の槽の北の、籠の付いた梯子
 {const [x,z,r]=tanks[0],t=-1.38,g=frame(x+(r+.5)*Math.cos(t),z+(r+.5)*Math.sin(t),t)
  for(const v of [-.21,.21])pipe(g(-.24,.1,v),g(-.24,3.8,v),.022,zinc,6)
  for(let y=.35;y<3.7;y+=.3)pipe(g(-.24,y,-.21),g(-.24,y,.21),.013,zinc,5)
  const hoop=y=>Array.from({length:9},(_,i)=>{const w=-1.95+i*3.9/8;return g(.08+.5*Math.cos(w),y,.5*Math.sin(w))})
  for(let y=1.1;y<3.9;y+=.67)path(hoop(y),.017,zinc,5)
  const lo=hoop(1.1),hi=hoop(3.78);for(const i of [1,3,5,7])pipe(lo[i],hi[i],.014,zinc,5)}
 // 1つ目の槽の手前の弁箱と曲がった管
 {const [x,z,r]=tanks[0],t=-2.75,g=frame(x+r*Math.cos(t),z+r*Math.sin(t),t);box(g,-.02,.34,1.95,2.3,-.2,.2,zinc);pipe(g(.17,2.3,0),g(.17,2.5,0),.03,zinc,6);pipe(g(.17,2.5,0),g(.17,2.53,0),.13,lead,10);path([g(.34,2.1,.05),g(.62,2.1,.05),g(.74,2,.05),g(.76,1.85,.05),g(.76,.2,.05)],.075,zinc,10)}
 // 配管の棚。柱、梁、筋、黒い足
 const {to,wide,step}=rack,yt=rack.top
 for(const v of [0,wide]){box(f,0,to,yt-.1,yt,v-.04,v+.04,zinc);box(f,0,to,1.72,1.79,v-.03,v+.03,zinc)}
 for(let u=0;u<=to+.01;u+=step)for(const v of [0,wide]){box(f,u-.05,u+.05,0,yt,v-.05,v+.05,zinc);pipe(f(u,0,v),f(u,.05,v),.17,coal,12)}
 for(let u=0;u<=to;u+=step/3){box(f,u-.03,u+.03,yt-.08,yt-.01,0,wide,zinc);box(f,u-.025,u+.025,1.73,1.78,0,wide,zinc)}
 for(const v of [1.62,2.1])box(f,0,to,yt-.05,yt+.01,v-.025,v+.025,zinc)
 // 棚の上の平らな板の帯と、太い白い管、細い管
 box(f,-.1,to,yt+.02,yt+.13,.68,1.45,pale)
 for(let u=1.7;u<to;u+=1.8)box(f,u,u+.012,yt+.13,yt+.134,.68,1.45,lead)
 pipe(f(-.15,2.92,.36),f(to,2.92,.36),.2,zinc,14)
 for(let u=1.2;u<to;u+=2.4)pipe(f(u,2.92,.36),f(u+.07,2.92,.36),.225,lead,14)
 path([f(-.15,2.92,.36),f(-.36,2.92,.45),f(-.45,2.92,.66),f(-.45,2.92,1.35),f(-.42,2.8,1.62),f(-.36,2.5,2),f(-.34,2.2,2.35)],.2,zinc,14)
 for(const [v,y,r]of [[.15,1.86,.05],[.36,1.85,.04],[.6,1.87,.06],[1.7,1.86,.05],[1.95,1.84,.035],[2.2,1.87,.06],[2.4,1.84,.03]])pipe(f(.05,y,v),f(to-.1,y,v),r,v===.6?pale:zinc,8)
 // 太い管が入る箱と、上の丸い覆い
 box(f,-.62,-.1,1.75,2.3,2.32,2.85,zinc);{const k=9,C=(i,v)=>{const t=i/k*Math.PI/2;return f(-.6+.42*Math.sin(t),2.32+.42*Math.cos(t)-.02,v)}
  for(let i=0;i<k;i++){quad([C(i,2.4),C(i,2.8),C(i+1,2.8),C(i+1,2.4)],zinc);quad([C(i+1,2.4),C(i+1,2.8),C(i,2.8),C(i,2.4)],zinc)}}
 // 波板の箱2つ
 for(const [u,v,l,w,h]of boxes){
  box(f,u,u+l,.14,h-.06,v,v+w,pale)
  for(const y of [.14,h-.12])box(f,u-.02,u+l+.02,y,y+.12,v-.02,v+w+.02,zinc)
  for(const a of [u-.02,u+l-.1])for(const b of [v-.02,v+w-.1])box(f,a,a+.12,0,h+.01,b,b+.12,zinc)
  for(let a=u+.2;a<u+l-.25;a+=.28){box(f,a,a+.13,.26,h-.12,v-.032,v,pale);box(f,a,a+.13,.26,h-.12,v+w,v+w+.032,pale);box(f,a,a+.13,h,h+.022,v+.1,v+w-.1,pale)}
  // 西の面の両開きの扉と、縦の棒
  box(f,u-.03,u-.02,.28,h-.14,v+w/2-.008,v+w/2+.008,dark);for(const b of [.35,.8,1.4,1.85])pipe(f(u-.06,.28,v+b),f(u-.06,h-.14,v+b),.018,lead,6)
 }
 // 北の列。ろ過の円筒と管が並ぶ台。奥の高い列も同じ作り
 const row=(x,z,x1,z1,n,h)=>{const L=Math.hypot(x1-x,z1-z),g=frame(x,z,Math.atan2(z1-z,x1-x))
  box(g,0,L,0,.08,-.75,.1,zinc)
  for(let i=0;i<n;i++)for(const v of [-.18,-.55]){const u=.25+i*(L-.5)/(n-1);pipe(g(u,.35,v),g(u,h-.2,v),.11,zinc,8);pipe(g(u,h-.2,v),g(u,h-.1,v),.13,lead,8);pipe(g(u,.08,v),g(u,.35,v),.03,zinc,5)}
  for(const [y,v]of [[h,-.18],[h,-.55],[.25,-.36],[h*.56,.04]])pipe(g(.05,y,v),g(L-.05,y,v),.045,zinc,7)
  for(let u=.05;u<L;u+=(L-.1)/3-.001)for(const v of [-.72,.06])box(g,u-.025,u+.025,.08,h+.06,v-.025,v+.025,zinc)}
 row(410.7,122.5,414,120.4,7,1.68);row(417.4,121.3,420.2,125.2,6,2.4)
 // 2つ目と3つ目の槽の北の、手すりの付いた角い床
 {const g=frame(415.2,122.4,Math.atan2(4,2.3)),W=4.4,D=1.9;box(g,0,W,2.6,top+.012,0,D,pale)
  for(const u of [.05,W/2])for(const v of [.05,D-.05])box(g,u-.05,u+.05,0,2.6,v-.05,v+.05,zinc)
  for(const y of [3.28,3.8]){pipe(g(0,y,0),g(W,y,0),.022,zinc,6);pipe(g(0,y,0),g(0,y,D),.022,zinc,6)}
  for(let i=0;i<=5;i++)pipe(g(W*i/5,top,0),g(W*i/5,3.8,0),.022,zinc,6)}
 // 箱と箱の間の白い筒と、低い手すり
 pipe([416.7,0,135.6],[416.7,1.7,135.6],.38,pale,16);pipe([416.7,1.7,135.6],[416.7,1.76,135.6],.42,zinc,16);quad([[416.4,1.761,135.3],[416.4,1.761,135.9],[417,1.761,135.9],[417,1.761,135.3]],zinc)
 {const g=f;for(const y of [.55,1.1])path([g(7,y,3),g(9.6,y,3),g(9.6,y,4.6)],.022,zinc,6);for(const [u,v]of [[7,3],[8.3,3],[9.6,3],[9.6,4.6]])pipe(g(u,0,v),g(u,1.1,v),.022,zinc,6)}
 // EXPOホールの付属棟の壁に沿う、段の上の手すり
 {const L=31,g=frame(409.2,136.25,Math.atan2(15.2,52));box(g,0,L,0,.7,-.1,.1,zinc);for(const y of [1.25,1.8])pipe(g(0,y,0),g(L,y,0),.022,zinc,6);for(let u=0;u<=L;u+=1.55)pipe(g(u,.7,0),g(u,1.8,0),.022,zinc,5)}
 // EXPOホールの付属棟の黒い壁の、縦長の窓、小窓、換気口、両開きの扉。壁の面は3Dの壁と同じ線
 {const g=frame(wall[0],wall[1],wall[2]),hole=(u0,u1,y0,y1)=>{const o=.055;box(g,u0,u1,y0,y1,-.02,0,coal)
   for(const [a,b,c,d]of [[u0-o,u0,y0-o,y1+o],[u1,u1+o,y0-o,y1+o],[u0,u1,y1,y1+o],[u0,u1,y0-o,y0]])box(g,a,b,c,d,-.06,0,dark)}
  for(const w of openings.slice(0,2))hole(...w)
  {const [a,b,y0,y1]=openings[0];box(g,(a+b)/2-.03,(a+b)/2+.03,y0,y1,-.05,0,dark);box(g,a,b,(y0+y1)/2-.03,(y0+y1)/2+.03,-.045,0,dark)}
  {const [a,b,y0,y1]=openings[2];for(const u of [a,b-.4]){box(g,u,u+.4,y0,y1,-.16,0,dark);for(let y=y0+.05;y<y1-.04;y+=.07)box(g,u+.03,u+.37,y,y+.02,-.175,-.16,coal)}}
  {const [a,b,y0,y1]=openings[3];hole(a,b,y0,y1);const m=(a+b)/2;box(g,a+.02,m-.006,y0,y1-.02,-.045,-.02,dark);box(g,m+.006,b-.02,y0,y1-.02,-.045,-.02,dark);box(g,m+.06,m+.1,y0+.85,y0+1.05,-.09,-.045,zinc)}}
 const mesh=q.mesh(light,'日本館の南のバイオガスの設備');scene.add(mesh)
 // 床。J03の床の形に、壁との間の三角を足して敷き直す。淡いクリーム色は、動画と空中写真の両方で見える。
 const pos=[],index=[];for(const [x,z]of floor)pos.push(x,.0135,z)
 for(const [a,b,d]of T.ShapeUtils.triangulateShape(floor.map(p=>new T.Vector2(...p)),[])){const [p,g,r]=[floor[a],floor[b],floor[d]],up=(g[1]-p[1])*(r[0]-p[0])-(g[0]-p[0])*(r[1]-p[1])>0;index.push(a,up?b:d,up?d:b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 const mat=light.material(17,null,[.66,.645,.59]);mat.polygonOffset=true;mat.polygonOffsetFactor=-8;mat.polygonOffsetUnits=-94
 const pad=new T.Mesh(g,mat);pad.name='バイオガスの設備の床';scene.add(pad)
 return mesh
}
