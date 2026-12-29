// 共用階段と2階2店の形状で共に使う小さな道具。色は写真の画面色を渡し、convenience-kit.js の室内光から塗りの値を逆算する。
export const floor=4.1
export function paint(r,g,b,up=0,metal=false){
 const lit=.831+.22*up,E=[1.04*lit,.975*lit,.86*lit]
 return [r,g,b].reduce((s,v,i)=>s<<8|Math.round(255*Math.min(1,Math.max(0,metal?(v/E[i]-.03)/1.04:v/E[i])**(1/1.12))),0)
}
// 自ら光る面（種別4）。昼の画面でこの色になる値。
export const glow=(r,g,b)=>[r,g,b].reduce((s,v)=>s<<8|Math.round(255*Math.min(1,Math.sqrt(v/1.25))),0)
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
// 床・天井。多角形を耳切りで三角形にする。
export function plate(k,list,y,tone,kind=0){
 const p=list.map(q=>q.slice());let s=0
 for(let i=0;i<p.length;i++){const [a,b]=[p[i],p[(i+1)%p.length]];s+=a[0]*b[1]-b[0]*a[1]}
 if(s<0)p.reverse()
 let guard=0
 while(p.length>2&&guard++<900){
  let cut=-1
  for(let i=0;i<p.length;i++){
   const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],z=cross(a,b,c)
   if(Math.abs(z)<1e-9){cut=i;break}
   if(z<0)continue
   if(p.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0))continue
   k.tri([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],tone,kind);cut=i;break
  }
  if(cut<0)break
  p.splice(cut,1)
 }
}
// 折れ線に沿う壁
export function wall(k,list,b,h,tone,kind=0,close=false){
 for(let i=0;i<list.length-(close?0:1);i++){const p=list[i],q=list[(i+1)%list.length];k.quad([p[0],b,p[1]],[q[0],b,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],typeof tone==='function'?tone(i):tone,kind)}
}
export const inFrame=(k,f,draw)=>k.within(f.x,f.d,f.rot,draw)
export const ringAt=(x,d,r,n,from=0,to=2*Math.PI)=>Array.from({length:n+1},(_,i)=>{const t=from+(to-from)*i/n;return [x+r*Math.cos(t),d+r*Math.sin(t)]})
// 円環の面。内側と外側の半径が違う天井や卓に使う。
export function annulus(k,x,d,r0,r1,y0,y1,tone,kind,n,from,to){
 const a=ringAt(x,d,r0,n,from,to),b=ringAt(x,d,r1,n,from,to)
 for(let i=0;i<n;i++)k.quad([a[i][0],y0,a[i][1]],[a[i+1][0],y0,a[i+1][1]],[b[i+1][0],y1,b[i+1][1]],[b[i][0],y1,b[i][1]],tone,kind)
}
export function disc(k,x,d,r,y,tone,kind,n,cell,squash=1){
 const p=ringAt(x,d,r,n),uv=(c,i)=>{const t=2*Math.PI*i/n;return [(c[0]+c[2])/2+(c[2]-c[0])*.49*Math.cos(t),(c[1]+c[3])/2+(c[3]-c[1])*.49*Math.sin(t)]}
 for(let i=0;i<n;i++)k.tri([x,y,d],[p[i][0],y,d+(p[i][1]-d)*squash],[p[i+1][0],y,d+(p[i+1][1]-d)*squash],tone,kind,cell&&[[(cell[0]+cell[2])/2,(cell[1]+cell[3])/2],uv(cell,i),uv(cell,i+1)])
}
// 天井灯。大きさは器具の見え方で、光だまりは描かない。
export const lamp=(k,x,d,y,r=.05,tone=0xfff0d6)=>disc(k,x,d,r,y-.006,tone,4,k.mobile?5:8)
// 同じ乱数列を毎回返す。店の商品の並びに使う乱数は進めない。
export function dice(seed){let s=seed;return ()=>{s=s*16807%2147483647;return s/2147483647}}
// 三角や台形の石を不揃いに貼った床
export function shards(k,list,inside,y,size,tones,seed){
 const r=dice(seed),xs=list.map(p=>p[0]),ds=list.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),d0=Math.min(...ds),d1=Math.max(...ds),n=Math.ceil((x1-x0)/size),m=Math.ceil((d1-d0)/size),g=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)g.push([x0+(i+(i&&i<n?(r()-.5)*.62:0))*size,d0+(j+(j&&j<m?(r()-.5)*.62:0))*size])
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const a=g[j*(n+1)+i],b=g[j*(n+1)+i+1],c=g[(j+1)*(n+1)+i+1],e=g[(j+1)*(n+1)+i],flip=r()<.5
  for(const t of flip?[[a,b,c],[a,c,e]]:[[a,b,e],[b,c,e]]){
   const tone=tones[Math.floor(r()*tones.length)],mx=(t[0][0]+t[1][0]+t[2][0])/3,md=(t[0][1]+t[1][1]+t[2][1])/3
   if(inside(mx,md))k.tri(...t.map(p=>[p[0],y,p[1]]),tone,8)
  }
 }
}
export function within(list,x,d){let hit=false;for(let i=0,j=list.length-1;i<list.length;j=i++){const [a,b]=list[i],[c,e]=list[j];if((b>d)!==(e>d)&&x<(c-a)*(d-b)/(e-b)+a)hit=!hit}return hit}
// 窓の内側の枠と硝子。a は壁沿い、b は室内へ。
export function innerWindow(k,xs,b,head,t,tone,{near=.03,far=.09,w=.028,glass=true}={}){
 for(const x of xs)k.box(x-w,x+w,b,t,near,far,tone,1,'tb')
 const l=xs[0]-w,r=xs.at(-1)+w
 for(const [y,h] of [[b,b+.06],[head-.03,head+.03],[t-.05,t]])k.box(l,r,y,h,near,far-.01,tone,1,'lr')
 if(glass)k.pane(l,r,b+.06,t-.05,near-.005)
}
