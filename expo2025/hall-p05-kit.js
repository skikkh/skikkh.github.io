// P05 の造形を一つの頂点列へまとめる。色・材の種別・焼き込みの明るさを頂点に持ち、描画は少数の呼び出しに抑える。
import * as T from './lib/three.module.min.js'
export const tau=2*Math.PI
export const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
export const plus=(p,q,t=1)=>[p[0]+t*q[0],p[1]+t*q[1],p[2]+t*q[2]]
export const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
export const unit=p=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]}
export const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
export function kit(glow,light=false){
 // 携帯では丸い物の分割だけを減らす。形と位置は変えない。
 const round=n=>light?Math.max(5,Math.ceil(n*.68)):n
 const P=[],N=[],U=[],F=[],L=[],I=[]
 // glow(点,法線) は部屋ごとの灯具から求めた明るさ。発光面と印刷の明るさは shade で固定する。
 function point(p,n,color,kind,u=0,v=0,shade){
  const l=shade===undefined?glow(p,n):Array.isArray(shade)?shade:[shade,shade,shade]
  P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);U.push(u,v)
  F.push(color>>16,color>>8&255,color&255,kind)
  for(const q of l)L.push(Math.max(0,Math.min(255,Math.round(q*102))))
  return P.length/3-1
 }
 // 四隅は手前から見て左下、右下、右上、左上。大きい受光面は約45cmで分ける。
 function quad(a,b,c,d,color,kind=0,o={}){
  const n=o.n||unit(cross(sub(b,a),sub(d,a))),[u0,v0,u1,v1]=o.uv||[0,0,1,1],cell=o.cell||.45
  const flat=o.shade!==undefined&&!o.cell,span=(p,q)=>flat?1:Math.max(1,Math.min(40,Math.ceil(Math.hypot(...sub(p,q))/cell)))
  const nx=Math.max(span(a,b),span(d,c)),ny=Math.max(span(a,d),span(b,c)),first=P.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const s=i/nx,t=j/ny
   point(lerp(lerp(a,b,s),lerp(d,c,s),t),n,color,kind,u0+(u1-u0)*s,v0+(v1-v0)*t,o.shade)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const k=first+j*(nx+1)+i
   I.push(k,k+1,k+nx+2,k,k+nx+2,k+nx+1)
  }
 }
 // 向きを持つ直方体。u,v,w は互いに直交する半径ベクトル。
 function brick(m,u,v,w,color,kind=0,o={}){
  const at=(i,j,k)=>[0,1,2].map(q=>m[q]+i*u[q]+j*v[q]+k*w[q])
  const f=(p,q,r,s)=>quad(p,q,r,s,color,kind,o)
  f(at(-1,-1,1),at(1,-1,1),at(1,1,1),at(-1,1,1))
  f(at(1,-1,-1),at(-1,-1,-1),at(-1,1,-1),at(1,1,-1))
  f(at(1,-1,1),at(1,-1,-1),at(1,1,-1),at(1,1,1))
  f(at(-1,-1,-1),at(-1,-1,1),at(-1,1,1),at(-1,1,-1))
  f(at(-1,1,1),at(1,1,1),at(1,1,-1),at(-1,1,-1))
  if(!o.sit)f(at(-1,-1,-1),at(1,-1,-1),at(1,-1,1),at(-1,-1,1))
 }
 // 中心の a,c と下端 y、幅・高さ・奥行。turn は上から見た回転。
 function box(a,y,c,w,h,d,color,kind=0,turn=0,o={}){
  const s=Math.sin(turn),k=Math.cos(turn)
  brick([a,y+h/2,c],[k*w/2,0,-s*w/2],[0,h/2,0],[s*d/2,0,k*d/2],color,kind,o)
 }
 function bar(p,q,w,h,color,kind=0,o={}){
  const d=sub(q,p),l=Math.hypot(...d);if(l<1e-5)return
  const n=unit(d),s=unit(Math.abs(n[1])>.95?cross([1,0,0],n):cross([0,1,0],n)),v=cross(n,s)
  brick(lerp(p,q,.5),s.map(x=>x*w/2),v.map(x=>x*h/2),d.map(x=>x/2),color,kind,o)
 }
 // 太さの変わる管。人形の腕、房飾り、吊りひもに使う。
 function tube(points,radius,color,kind=0,sides=6,o={}){
  sides=round(sides)
  const r=i=>typeof radius==='function'?radius(i/(points.length-1)):radius
  const first=P.length/3
  for(let i=0;i<points.length;i++){
   const d=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]))
   const s=unit(Math.abs(d[1])>.95?cross([1,0,0],d):cross([0,1,0],d)),v=cross(d,s),q=r(i)
   for(let j=0;j<=sides;j++){
    const t=tau*j/sides,n=[0,1,2].map(k=>s[k]*Math.cos(t)+v[k]*Math.sin(t))
    point(plus(points[i],n,q),n,typeof color==='function'?color(i/(points.length-1)):color,kind,(o.u0||0)+(o.uv?(o.uv[2]-o.uv[0])*j/sides+o.uv[0]:0),o.uv?o.uv[1]+(o.uv[3]-o.uv[1])*i/(points.length-1):0,o.shade)
   }
  }
  const m=sides+1
  for(let i=0;i<points.length-1;i++)for(let j=0;j<sides;j++){const k=first+i*m+j;I.push(k,k+1,k+m+1,k,k+m+1,k+m)}
 }
 // 縦軸の回転体。profile は [半径,高さ]、oval は前後のつぶれ。
 function lathe(a,y,c,profile,color,kind=0,sides=14,o={}){
  if(typeof color!=='function')sides=round(sides)
  const first=P.length/3,oval=o.oval||1,turn=o.turn||0,s=Math.sin(turn),k=Math.cos(turn),m=sides+1
  const low=profile[0][1],high=profile.at(-1)[1]
  for(let i=0;i<profile.length;i++){
   const [r,h]=profile[i],p=profile[Math.max(0,i-1)],q=profile[Math.min(profile.length-1,i+1)]
   const dr=q[0]-p[0],dh=q[1]-p[1],l=Math.hypot(dr,dh)||1
   for(let j=0;j<=sides;j++){
    const t=tau*j/sides,x=Math.sin(t),z=Math.cos(t),px=r*x,pz=r*z*oval
    const nx=x*dh/l,nz=z*dh/l/oval,w=(h-low)/(high-low||1)
    const n=unit([nx*k+nz*s,-dr/l,-nx*s+nz*k])
    const uv=o.uv?[o.uv[0]+(o.uv[2]-o.uv[0])*j/sides,o.uv[1]+(o.uv[3]-o.uv[1])*w]:[j/sides,w]
    point([a+px*k+pz*s,y+h,c-px*s+pz*k],n,typeof color==='function'?color(w,j/sides):color,kind,uv[0],uv[1],o.shade)
   }
  }
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<sides;j++){const v=first+i*m+j;I.push(v,v+1,v+m+1,v,v+m+1,v+m)}
 }
 function ball(a,y,c,r,color,kind=0,stretch=[1,1,1],sides=10,o={}){
  sides=round(sides)
  const first=P.length/3,rows=Math.max(4,Math.round(sides*.6)),m=sides+1
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
   const f=Math.PI*i/rows,t=tau*j/sides,n=[Math.sin(f)*Math.sin(t),-Math.cos(f),Math.sin(f)*Math.cos(t)]
   point([a+r*stretch[0]*n[0],y+r*stretch[1]*n[1],c+r*stretch[2]*n[2]],unit(n.map((v,k)=>v/stretch[k])),color,kind,j/sides,i/rows,o.shade)
  }
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){const v=first+i*m+j;I.push(v,v+1,v+m+1,v,v+m+1,v+m)}
 }
 // 円弧の壁。inward は中心側を見せる面。横のUVは観覧者から見て左→右へ進める。
 function arc(center,r0,r1,t0,t1,y0,y1,color,kind=0,o={}){
  const steps=Math.max(2,Math.ceil(Math.abs(t1-t0)*Math.max(r0,r1)/(o.cell||.24))),rows=o.shade!==undefined?1:Math.max(1,Math.ceil((y1-y0)/.45))
  const first=P.length/3,[u0,v0,u1,v1]=o.uv||[0,0,1,1],flat=y0===y1
  for(let j=0;j<=(flat?1:rows);j++)for(let i=0;i<=steps;i++){
   const t=t0+(t1-t0)*i/steps,w=j/(flat?1:rows),r=flat?r0+(r1-r0)*w:r0,d=[Math.cos(t),Math.sin(t)],g=o.inward?-1:1
   point([center.a+r*d[0],y0+(y1-y0)*w,center.c+r*d[1]],flat?[0,o.down?-1:1,0]:[g*d[0],0,g*d[1]],color,kind,u0+(u1-u0)*i/steps,v0+(v1-v0)*w,o.shade)
  }
  for(let j=0;j<(flat?1:rows);j++)for(let i=0;i<steps;i++){const k=first+j*(steps+1)+i;I.push(k,k+1,k+steps+2,k,k+steps+2,k+steps+1)}
 }
 function fan(points,color,kind=0,o={}){
  const n=o.n||[0,1,0],first=P.length/3
  for(const p of points)point(p,n,color,kind,p[0],p[2],o.shade)
  for(let i=2;i<points.length;i++)I.push(first,first+i-1,first+i)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  // 法線と明るさは4バイト単位に揃える。
  const count=P.length/3,side=new Int8Array(count*4),lumen=new Uint8Array(count*4)
  for(let i=0;i<count;i++){for(let k=0;k<3;k++){side[i*4+k]=Math.round(N[i*3+k]*127);lumen[i*4+k]=L[i*3+k]}lumen[i*4+3]=255}
  g.setAttribute('normal',new T.Int8BufferAttribute(side,4,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('finish',new T.Uint8BufferAttribute(F,4))
  g.setAttribute('lumen',new T.Uint8BufferAttribute(lumen,4,true))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere()
  return g
 }
 return {point,quad,brick,box,bar,tube,lathe,ball,arc,fan,geometry,size:()=>[P.length/3,I.length/3]}
}
// 壁の左端から右端への距離 u、高さ y、手前への張り出し o で位置を示す。
export function plane([p,q]){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),ua=(q[0]-p[0])/l,uc=(q[1]-p[1])/l,n=[-uc,0,ua]
 const at=(u,y,o=0)=>[p[0]+u*ua-o*uc,y,p[1]+u*uc+o*ua]
 const turn=Math.atan2(-uc,ua)
 return {at,l,n,turn,u:[ua,0,uc],
  panel(k,u0,u1,y0,y1,o,color,kind=0,more={}){k.quad(at(u0,y0,o),at(u1,y0,o),at(u1,y1,o),at(u0,y1,o),color,kind,{n,...more})},
  slab(k,u0,u1,y0,y1,o0,o1,color,kind=0,more={}){
   k.brick(at((u0+u1)/2,(y0+y1)/2,(o0+o1)/2),[ua*(u1-u0)/2,0,uc*(u1-u0)/2],[0,(y1-y0)/2,0],[-uc*(o1-o0)/2,0,ua*(o1-o0)/2],color,kind,more)
  },
  stroke(k,points,w,o0,o1,color,kind=0,more={}){
   // 折れの角度に見合う分だけ端を延ばし、曲線の縁を滑らかにつなぐ。
   const reach=i=>{
    const p=points[i-1],q=points[i],r=points[i+1];if(!p||!r)return 0
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]),b=Math.atan2(r[1]-q[1],r[0]-q[0]),d=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))
    return Math.min(.5,.5*Math.tan(Math.min(1.5,d/2)))*w
   }
   for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[z,v]=points[i],d=Math.hypot(z-x,v-y);if(d<1e-5)continue
    const s=(z-x)/d,t=(v-y)/d,f=reach(i-1),g=reach(i),cx=(x+z)/2+s*(g-f)/2,cy=(y+v)/2+t*(g-f)/2,half=(d+f+g)/2
    k.brick(at(cx,cy,(o0+o1)/2),[ua*s*half,t*half,uc*s*half],[-ua*t*w/2,s*w/2,-uc*t*w/2],[-uc*(o1-o0)/2,0,ua*(o1-o0)/2],color,kind,more)
   }
  }}
}
