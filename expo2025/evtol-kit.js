// 空飛ぶクルマ(飛行機体)の共通道具。three.js は引数 T で受け取る。単位 m、+X 前、+Y 上、+Z 右。
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
// 単調3次補間。[[x,値],...] から関数を作る
export function curve(pts){
  const p=[...pts].sort((a,b)=>a[0]-b[0]),n=p.length,h=[],d=[],m=[]
  for(let i=0;i<n-1;i++){h[i]=p[i+1][0]-p[i][0];d[i]=(p[i+1][1]-p[i][1])/h[i]}
  m[0]=d[0];m[n-1]=d[n-2]
  for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}}
  return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++
    const t=(x-p[i][0])/h[i],t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p[i][1]+(t3-2*t2+t)*h[i]*m[i]+(3*t2-2*t3)*p[i+1][1]+(t3-t2)*h[i]*m[i+1]}
}
// 輪の列から面を張る。rings[i][j]=[x,y,z]。closed は輪が閉じるか、cap は両端の蓋、uv(i,j,p) は任意
// 表の向きは輪の中心から外向きに自動でそろえる。inward で内向き
export function loft(T,rings,{closed=true,cap=[false,false],uv=null,inward=false,color=null}={}){
  let sg=0;for(let i=0;i<rings.length-1;i++){const r=rings[i],q=rings[i+1],n=r.length,c=[0,0,0];for(const p of r)for(let w=0;w<3;w++)c[w]+=p[w]/n
    for(let j=0;j<(closed?n:n-1);j++){const p=r[j],d=r[(j+1)%n],b=q[j],u=b.map((v,w)=>v-p[w]),v=d.map((v,w)=>v-p[w]),o=p.map((v,w)=>v-c[w]);sg+=(u[1]*v[2]-u[2]*v[1])*o[0]+(u[2]*v[0]-u[0]*v[2])*o[1]+(u[0]*v[1]-u[1]*v[0])*o[2]}}
  const flip=(sg<0)!==inward
  const m=rings.length,n=rings[0].length,pos=[],uvs=[],idx=[],nor=[],col=[]
  const at=(i,j)=>rings[clamp(i,0,m-1)][closed?(j+n)%n:clamp(j,0,n-1)],cols=closed?n+1:n
  for(let i=0;i<m;i++)for(let j=0;j<cols;j++){
    const p=at(i,j);pos.push(p[0],p[1],p[2])
    let a=at(i-1,j),b=at(i+1,j),c=at(i,j-1),d=at(i,j+1),ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2]
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z);if(l<1e-12){x=0;y=1;z=0;l=1}
    const s=flip?-1:1;nor.push(s*x/l,s*y/l,s*z/l);if(uv)uvs.push(...uv(i,j,p));if(color)col.push(...color(i,j,p))
  }
  for(let i=0;i<m-1;i++)for(let j=0;j<cols-1;j++){const a=i*cols+j,b=a+cols;flip?idx.push(a,a+1,b,b,a+1,b+1):idx.push(a,b,a+1,b,b+1,a+1)}
  for(const e of[0,1])if(cap[e]){
    const r=e?m-1:0,k=pos.length/3,c=[0,0,0];for(let j=0;j<n;j++)for(let q=0;q<3;q++)c[q]+=rings[r][j][q]/n
    const o=rings[e?m-2:1],q=[0,0,0];for(let j=0;j<n;j++)for(let w=0;w<3;w++)q[w]+=o[j][w]/n
    const d=c.map((v,w)=>v-q[w]),l=Math.hypot(...d)||1,N=d.map(v=>v/l)
    pos.push(...c);nor.push(...N);if(uv)uvs.push(...uv(r,0,c));if(color)col.push(...color(r,0,c))
    for(let j=0;j<cols;j++){pos.push(...at(r,j).slice(0,3));nor.push(...N);if(uv)uvs.push(...uv(r,j,at(r,j)));if(color)col.push(...color(r,j,at(r,j)))}
    for(let j=0;j<cols-1;j++)(!!e===flip)?idx.push(k,k+1+j,k+2+j):idx.push(k,k+2+j,k+1+j)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));if(color)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g
}
// 左右反転した写し(z を裏返す)
export function mirror(g){
  const o=g.clone(),p=o.attributes.position,n=o.attributes.normal;for(let i=0;i<p.count;i++){p.setZ(i,-p.getZ(i));n.setZ(i,-n.getZ(i))}
  const x=o.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}return o
}
// 形状をまとめる。[[geometry, Matrix4|null, color|null],...]
export function merge(T,list){
  const pos=[],nor=[],col=[],idx=[],uvs=[];let hasC=false,hasU=list.every(([g])=>g.attributes.uv)
  const v=new T.Vector3(),N=new T.Matrix3(),c=new T.Color()
  for(let [g,m,k] of list){
    const base=pos.length/3,p=g.attributes.position,n=g.attributes.normal,gc=g.attributes.color,neg=m&&m.determinant()<0;if(m)N.getNormalMatrix(m);if(k!=null){c.set(k);hasC=true}else if(gc)hasC=true
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);if(m)v.applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i);if(m)v.applyMatrix3(N).normalize();nor.push(v.x,v.y,v.z)
      k!=null?col.push(c.r,c.g,c.b):gc?col.push(gc.getX(i),gc.getY(i),gc.getZ(i)):col.push(1,1,1);if(hasU)uvs.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i))
    }
    const x=g.index?g.index.array:[...Array(p.count).keys()];for(let i=0;i<x.length;i+=3)neg?idx.push(base+x[i],base+x[i+2],base+x[i+1]):idx.push(base+x[i],base+x[i+1],base+x[i+2])
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  if(hasC)g.setAttribute('color',new T.Float32BufferAttribute(col,3));if(hasU)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);return g
}
// 超楕円の輪。中心(cy,cz)、半高 h、半幅 w、指数 e
export function ring(x,cy,h,w,e=2,n=48,cz=0,slant=0){
  const r=[];for(let j=0;j<n;j++){const a=j/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),y=Math.sign(s)*Math.abs(s)**(2/e)*h,z=Math.sign(c)*Math.abs(c)**(2/e)*w;r.push([x+slant*y,cy+y,cz+z])}return r
}
// 2点間の棒。幅 a(まわり方向)、厚み b、角の丸い断面
export function bar(T,p,q,a,b,{e=4,n=16,a2=a,b2=b,up=[0,1,0]}={}){
  const P=new T.Vector3(...p),Q=new T.Vector3(...q),d=Q.clone().sub(P).normalize(),s=new T.Vector3().crossVectors(d,new T.Vector3(...up));if(s.lengthSq()<1e-6)s.set(0,0,1);s.normalize();const u=new T.Vector3().crossVectors(s,d)
  const mk=(o,w,h)=>Array.from({length:n},(_,j)=>{const t=j/n*Math.PI*2,c=Math.cos(t),k=Math.sin(t),X=Math.sign(c)*Math.abs(c)**(2/e)*w/2,Y=Math.sign(k)*Math.abs(k)**(2/e)*h/2;return[o.x+s.x*X+u.x*Y,o.y+s.y*X+u.y*Y,o.z+s.z*X+u.z*Y]})
  return loft(T,[mk(P,a,b),mk(Q,a2,b2)],{cap:[true,true]})
}
// 曲がった管
export const tube=(T,pts,r,seg=32,rad=10)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,rad,false)
// 回転体。[[軸方向位置, 半径],...] を +X 軸まわりに
export function lathe(T,prof,n=40){return loft(T,prof.map(([x,r])=>Array.from({length:n},(_,j)=>{const a=j/n*Math.PI*2;return[x,Math.sin(a)*r,Math.cos(a)*r]})),{})}
// 翼型の輪(上面から下面へ一周)。前縁 xL、後縁 xT、厚み t(m)
export function foil(xL,xT,t,{camber=.02,n=22,te=.004}={}){
  const c=xL-xT,k=t/c,out=[],y=s=>5*k*(.2969*Math.sqrt(s)-.126*s-.3516*s*s+.2843*s**3-.1036*s**4),m=s=>camber*4*s*(1-s)
  for(let i=0;i<=n;i++){const s=(1+Math.cos(i/n*Math.PI))/2;out.push([xL-c*s,(m(s)+y(s))*c+te/2*s])}
  for(let i=1;i<=n;i++){const s=(1-Math.cos(i/n*Math.PI))/2;out.push([xL-c*s,(m(s)-y(s))*c-te/2*s])}
  return out
}
// 線だけの字形(高さ10、下向き y)。実機の文字を見て引いた近似
const G={N:['M0 10V0L5 10V0',5],0:['M2.6 0C4.3 0 5.2 1.4 5.2 5C5.2 8.6 4.3 10 2.6 10C.9 10 0 8.6 0 5C0 1.4 .9 0 2.6 0Z',5.2],1:['M0 2.4L2.2 0V10',2.4],2:['M.2 2.7C.3 .9 1.3 0 2.6 0C4 0 5 1 5 2.6C5 3.9 4.3 4.9 3.3 6.1L.1 10H5.2',5.2],4:['M3.9 10V0L0 7.3H5.4',5.4],5:['M4.8 0H1L.6 4.5C1.2 3.9 2 3.7 2.7 3.7C4.4 3.7 5.2 5 5.2 6.8C5.2 8.8 4.2 10 2.6 10C1.3 10 .4 9.3 0 8.2',5.2],7:['M0 0H5L1.8 10',5],8:['M2.6 0C4 0 4.8 .9 4.8 2.4C4.8 3.9 3.8 4.7 2.6 4.7C1.4 4.7 .4 3.9 .4 2.4C.4 .9 1.2 0 2.6 0ZM2.6 4.7C4.2 4.7 5.2 5.7 5.2 7.4C5.2 9.1 4.2 10 2.6 10C1 10 0 9.1 0 7.4C0 5.7 1 4.7 2.6 4.7Z',5.2],9:['M5 3.2C5 5 4 6.3 2.5 6.3C1 6.3 0 5 0 3.2C0 1.3 1 0 2.5 0C4 0 5 1.3 5 3.2C5 6 4 8.3 2.2 10',5],
J:['M3.8 0V7.3C3.8 9 3 10 1.8 10C.9 10 .2 9.5 -.1 8.7',3.8],X:['M0 0L5 10M5 0L0 10',5],E:['M4.4 0H0V10H4.4M0 4.8H3.9',4.4],P:['M0 10V0H2.6C4.2 0 5 1.1 5 2.8C5 4.5 4.2 5.6 2.6 5.6H0',5],R:['M0 10V0H2.6C4.2 0 5 1.1 5 2.8C5 4.5 4.2 5.6 2.6 5.6H0M2.6 5.6L5 10',5],I:['M0 0V10',0],M:['M0 10V0L3.2 6.5L6.4 0V10',6.4],T:['M0 0H5.4M2.7 0V10',5.4],A:['M0 10L2.9 0L5.8 10M1 6.9H4.8',5.8],L:['M0 0V10H4.2',4.2],F:['M4.4 0H0V10M0 4.8H3.9',4.4],O:['M2.9 0C4.7 0 5.8 1.7 5.8 5C5.8 8.3 4.7 10 2.9 10C1.1 10 0 8.3 0 5C0 1.7 1.1 0 2.9 0Z',5.8],Y:['M0 0L2.8 5.2L5.6 0M2.8 5.2V10',5.6],S:['M5 1.8C4.6 .7 3.8 0 2.6 0C1.1 0 .2 .9 .2 2.4C.2 5.6 5.2 4.2 5.2 7.5C5.2 9 4.2 10 2.6 10C1.2 10 .3 9.3 0 8.1',5.2],K:['M0 0V10M5 0L0 5.8M1.8 3.9L5.2 10',5.2],D:['M0 0H2C4.4 0 5.6 1.8 5.6 5C5.6 8.2 4.4 10 2 10H0Z',5.6],V:['M0 0L2.8 10L5.6 0',5.6],o:['M2.5 3.6C4 3.6 5 4.9 5 6.8C5 8.7 4 10 2.5 10C1 10 0 8.7 0 6.8C0 4.9 1 3.6 2.5 3.6Z',5],b:['M0 0V10M0 6.8C0 4.9 1.1 3.6 2.6 3.6C4.1 3.6 5.1 4.9 5.1 6.8C5.1 8.7 4.1 10 2.6 10C1.1 10 0 8.7 0 6.8',5.1],y:['M0 3.6L2.6 9.6M5.2 3.6L2.4 10.8C1.9 12.2 1.2 13 0 12.9',5.2],p:['M0 13V3.6M0 6.8C0 4.9 1.1 3.6 2.6 3.6C4.1 3.6 5.1 4.9 5.1 6.8C5.1 8.7 4.1 10 2.6 10C1.1 10 0 8.7 0 6.8',5.1],' ':['',2.6]}
// (x,y) は左下。h は字の高さ、w は全幅(省略可)、b は線の太さ(高さ比)
export function text(c,s,x,y,h,{w=null,b=.13,gap=2,skew=0,color='#000',cap='butt',join='miter'}={}){
  const k=h/10;let L=0;for(const g of s)L+=(G[g]?.[1]??5)+gap;L-=gap;const f=w?(w-b*h)/(L*k):1
  c.save();c.translate(x+b*h/2*(w?1:0),y-h);c.transform(1,0,-skew,1,skew*h,0);c.scale(k,k);c.lineWidth=b*10;c.strokeStyle=color;c.lineCap=cap;c.lineJoin=join;c.miterLimit=6
  c.translate(0,b*5);const V=1-b;let o=0
  for(const g of s){const q=G[g]??['M0 0H4V10H0Z',4],P=new Path2D();P.addPath(new Path2D(q[0]),{a:f,b:0,c:0,d:V,e:o*f,f:0});c.stroke(P);o+=q[1]+gap}
  c.restore();return L*k
}
// 滑らかな閉曲線
export function blob(c,pts,close=true){
  const n=pts.length,g=i=>pts[(i+n)%n];c.beginPath();c.moveTo(...g(0))
  for(let i=0;i<(close?n:n-1);i++){const a=close||i?g(i-1):g(i),b=g(i),d=g(i+1),e=close||i<n-2?g(i+2):g(i+1);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}
  if(close)c.closePath()
}
export function canvasTex(T,w,h,draw,{srgb=true,aniso=8}={}){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t
}
// 場面に環境が無いときの空の映り込み(正距円筒)。night 0..1
export function skyEnv(T,night=0){
  const W=256,H=128,d=new Uint16Array(W*H*4),F=v=>T.DataUtils.toHalfFloat(v)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const e=(y+.5)/H*Math.PI-Math.PI/2,a=(x+.5)/W*Math.PI*2,s=Math.sin(e);let r,g,b
    if(s>0){const t=s**.45;r=mix(.92,.20,t);g=mix(.98,.38,t);b=mix(1.05,.78,t);const cl=.5+.5*Math.sin(a*3+1.2*Math.sin(a*2)+e*5),q=smooth(.45,.95,cl)*smooth(.02,.3,s)*smooth(1,.55,s)*.75;r=mix(r,1.15,q);g=mix(g,1.15,q);b=mix(b,1.15,q)}
    else{const t=clamp(-s*3);r=mix(.42,.16,t);g=mix(.435,.165,t);b=mix(.45,.17,t)}
    const su=Math.cos(e)*Math.cos(.86)*Math.cos(a-2.3)+s*Math.sin(.86),q=su>.995?30:su>.97?(su-.97)*30:0;r+=q;g+=q*.96;b+=q*.88
    const k=mix(1,.045,night),i=(y*W+x)*4;d[i]=F(r*k);d[i+1]=F(g*k);d[i+2]=F(b*k*mix(1,1.4,night));d[i+3]=F(1)
  }
  const t=new T.DataTexture(d,W,H,T.RGBAFormat,T.HalfFloatType);t.mapping=T.EquirectangularReflectionMapping;t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t
}
export function disposeAll(root){const s=new Set;root.traverse(o=>{if(o.geometry)s.add(o.geometry);for(const m of[].concat(o.material??[])){s.add(m);for(const k in m)if(m[k]?.isTexture)s.add(m[k])}});for(const x of s)x.dispose?.();root.removeFromParent()}
// 窓の縁を滑らかにする: 抜き型(白+透明)を r 画素だけぼかす。Safari(サファリ)は canvas の filter が使えないため重ね描きで行う
export function soften(c,w,h,r=1.5){const t=document.createElement('canvas');t.width=w;t.height=h;const q=t.getContext('2d');q.globalCompositeOperation='lighter';q.globalAlpha=1/9;for(const x of[-r,0,r])for(const y of[-r,0,r])q.drawImage(c.canvas,x,y);c.globalCompositeOperation='copy';c.drawImage(t,0,0);c.globalCompositeOperation='source-over'}
