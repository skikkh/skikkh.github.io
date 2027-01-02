// レイガーデンと黒い棟（55-1）の間の車道まわり。黒い棟の脇に立つ携帯電話の基地局の柱、レイガーデン前の旗竿4本と白い台。
// 根拠: 協会の360度実写 731（リング内の階段の上）の高精細。黒い棟の南の壁の角と点検口の7点から撮影位置を逆算した（ずれ0.1m以内）。
// 平面の位置は大阪市の2025年の空中写真（誤差0.4m前後）、柱と竿の形は歩行動画 vpPcCDuBP5g の1348〜1352秒でも確かめた。高さの誤差は0.3m前後。
import * as T from './lib/three.module.min.js'
const mast=[324.03,208.32],base=[[297.5,215.1],[306.4,217.65],[306.12,218.6],[297.22,216.05]],tops=12.4
export function rayLaneBlocked(x,z){
 if(x<296||x>342.3||z<207||z>237.3)return false
 for(const [a,b] of [[[330.5,222.3],[335,220.6]],[[335,220.6],[342,237]],[[330.5,222.3],[332.3,226.6]]]){
  const X=b[0]-a[0],Z=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z)))
  if(Math.hypot(x-a[0]-t*X,z-a[1]-t*Z)<.3)return true
 }
 if(Math.hypot(x-mast[0],z-mast[1])<.5)return true
 const u=(x-297.36)*.9614+(z-215.57)*.2752,v=-(x-297.36)*.2752+(z-215.57)*.9614
 return u>-.2&&u<9.5&&Math.abs(v)<.7
}
export function rayLane(scene,light,ground){
 const P=[],C=[],J=[]
 const face=(l,c)=>{const i=P.length/3;for(const p of l){P.push(...p);C.push(...c)}for(let k=2;k<l.length;k++)J.push(i,i+k-1,i+k)}
 const g=(x,z)=>Math.max(0,ground(x,z)||0)
 const lathe=(x,z,rings,c,k=18)=>{for(let r=1;r<rings.length;r++)for(let i=0;i<k;i++){const p=(j,[R,y])=>[x+R*Math.cos(j*2*Math.PI/k),y,z+R*Math.sin(j*2*Math.PI/k)];face([p(i,rings[r-1]),p(i,rings[r]),p(i+1,rings[r]),p(i+1,rings[r-1])],c)}}
 // 向き a の箱。r は柱の芯からの距離、w は幅、d は奥行き
 const box=(x,z,a,r,t,y0,y1,w,d,c)=>{
  const q=(e,f,y)=>{const m=r+d*e,n=t+w*f;return [x+Math.cos(a)*m-Math.sin(a)*n,y,z+Math.sin(a)*m+Math.cos(a)*n]}
  const k=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
  for(let i=0;i<4;i++){const [e,f]=k[i],[m,n]=k[(i+1)%4];face([q(e,f,y0),q(e,f,y1),q(m,n,y1),q(m,n,y0)],c)}
  face(k.map(([e,f])=>q(e,f,y1)).reverse(),c);face(k.map(([e,f])=>q(e,f,y0)),c)
 }
 const black=[.105,.108,.118],panel=[.135,.138,.148],band=[.19,.195,.205],white=[.80,.81,.82],top=[.80,.805,.80]
 // 基地局の黒い柱。約0.37mの柱に太い配線が2本沿い、上に縦長のアンテナが2段ずつ左右へ付く
 {
  const [x,z]=mast,h=g(x,z),y=v=>h+v
  lathe(x,z,[[.30,h],[.30,y(.05)],[.185,y(.06)],[.165,y(9)],[.12,y(9.02)],[.11,y(14.7)],[0,y(14.72)]],black)
  for(const [a,r] of [[2.3,.20],[1.2,.19]])for(const s of [0,.055])lathe(x+(r)*Math.cos(a+s*4),z+(r)*Math.sin(a+s*4),[[.032,y(.2)],[.032,y(10.6)],[0,y(10.62)]],black,8)
  for(let v=1.4;v<10.6;v+=1.55)lathe(x,z,[[.17,y(v-.04)],[.245,y(v-.04)],[.245,y(v+.04)],[.17,y(v+.04)]],band,18)
  for(const [a,y0,y1,w] of [[-.55,12.85,15,.42],[2.55,13.25,14.95,.30],[-.55,10.8,12.45,.40],[2.55,10.9,12.3,.28]]){
   box(x,z,a,.40,0,y(y0),y(y1),w,.17,panel)
   for(const v of [y0+.3,y1-.3])box(x,z,a,.21,0,y(v-.04),y(v+.04),.07,.26,black)
   for(const t of [-.08,.08])box(x,z,a,.36,t,y(y0-.12),y(y0),.03,.03,black)
  }
 }
 // 旗竿の白い台と、先の細い白い竿4本。旗は写真にも動画にも無い
 {
  const low=Math.min(...base.map(p=>g(...p)))-.1,h=Math.max(...base.map(p=>g(...p)))+.55
  for(let i=0;i<4;i++){const a=base[i],b=base[(i+1)%4];face([[a[0],low,a[1]],[a[0],h,a[1]],[b[0],h,b[1]],[b[0],low,b[1]]],white)}
  face(base.map(([x,z])=>[x,h,z]).reverse(),top)
  for(let i=0;i<4;i++){
   const t=(i+.5)/4,x=297.36+8.9*t,z=215.575+2.55*t
   lathe(x,z,[[.13,h],[.13,h+.03],[.075,h+.04],[.07,h+4],[.042,tops-.12],[.018,tops-.1],[.055,tops-.05],[.055,tops],[0,tops+.05]],[.74,.75,.77],14)
  }
 }
 // 館の東の角の、黒い板の囲いと、中の低い棟の白い屋根。平面は空中写真、形は動画の1353〜1356秒。
 // 高さ3.4mは撮影位置から解いた値（3.7m）と人・車の背丈の間。南西の側は金物と階段が写るが、形を読めないので板だけにした
 {
  const wall=(a,b,h,c)=>{
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/.91)),x=(b[1]-a[1])/L*.05,z=(a[0]-b[0])/L*.05
   for(let i=0;i<n;i++){
    const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[l,r]=[q((i+.012)/n),q((i+.988)/n)],y0=Math.min(g(...l),g(...r))+.02
    for(const m of [1,-1])face([[l[0]+x*m,y0,l[1]+z*m],[l[0]+x*m,y0+h,l[1]+z*m],[r[0]+x*m,y0+h,r[1]+z*m],[r[0]+x*m,y0,r[1]+z*m]],c)
    face([[l[0]+x,y0+h,l[1]+z],[l[0]-x,y0+h,l[1]-z],[r[0]-x,y0+h,r[1]-z],[r[0]+x,y0+h,r[1]+z]],band)
    const [e,f]=[q(i/n),q(Math.min(1,(i+.012)/n))];face([[e[0],y0,e[1]],[e[0],y0+h,e[1]],[f[0],y0+h,f[1]],[f[0],y0,f[1]]],black)
   }
  }
  const dark=[.235,.233,.236]
  wall([330.5,222.3],[335,220.6],3.4,dark);wall([335,220.6],[342,237],3.4,dark);wall([330.5,222.3],[332.3,226.6],3.4,dark)
  const roof=[[332.2,224.2],[334.2,223.4],[338.5,234.5],[336.5,235.3]],h=g(335,229)+3.25
  for(let i=0;i<4;i++){const a=roof[i],b=roof[(i+1)%4];face([[a[0],h-.14,a[1]],[a[0],h,a[1]],[b[0],h,b[1]],[b[0],h-.14,b[1]]],white);face([[a[0],.02,a[1]],[a[0],h-.14,a[1]],[b[0],h-.14,b[1]],[b[0],.02,b[1]]],dark)}
  face(roof.map(([x,z])=>[x,h,z]).reverse(),top)
 }
 const G=new T.BufferGeometry()
 G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(J);G.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(G,m);o.name='レイガーデン前の旗竿と基地局の柱';scene.add(o)
}
