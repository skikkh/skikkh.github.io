// サテライトスタジオ西（S73）。公式VR Shinpo-31・34・35・41・42、2025年8月20日の来場写真、竣工写真、木材提供元の写真、
// 2025年6月21日夜の公開放送の写真で照合。(u,v)は棟の座標、単位m。正面はv負。左からカンテレ・朝日放送・テレビ大阪。
import * as T from './lib/three.module.min.js'
import {halls,noise,mix,rgb,sheet,wall,panel,box,limb,flat,printed,lazy,interior,panes,erase,grain,materials,satelliteStudios} from './satellite-studios.js'
import {westAtlas,westCells,westSize} from './satellite-west-prints.js'
import {kantele,tvosaka,rig} from './satellite-sets.js'
import {log,ramp,yard,builders,finish} from './satellite-west-house.js'
// 公式VRの撮影点の路面は、棟の足元より0.46〜0.63m高い（広場がくぼむ）。棟は足元の地面に合わせた既設の高さを保つ。
const cut=(p,i,k,s)=>{const o=[];p.forEach((a,j)=>{const b=p[(j+1)%p.length],x=(a[i]-k)*s,z=(b[i]-k)*s;if(x>=0)o.push(a);if(x*z<0){const t=x/(x-z);o.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});return o}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
// 下見板。元の壁の三角形を板幅ごとに切り、下端を手前へ出す。板は約2.6mで継ぐ。
function clad(B,w,tris,hue,{holes=[],lift=.012,base=.48,pitch=.174,seed=1,vary=.16,c=grain.plank,aged=null}={})
{
 for(let t of tris){
  if(area(t)<0)t=[...t].reverse()
  let parts=[t]
  for(const [l,r,y,Y]of holes)parts=parts.flatMap(p=>{
   const m=cut(cut(p,0,l,1),0,r,-1)
   return [cut(p,0,l,-1),cut(p,0,r,1),m.length?cut(m,1,y,-1):[],m.length?cut(m,1,Y,1):[]]
  }).filter(p=>p.length>2&&Math.abs(area(p))>1e-5)
  for(const p of parts){
   const ys=p.map(q=>q[1]),a=Math.floor((Math.min(...ys)-base)/pitch+1e-6),b=Math.ceil((Math.max(...ys)-base)/pitch-1e-6)
   for(let k=a;k<b;k++){
    const y=base+k*pitch,band=cut(cut(p,1,y,1),1,y+pitch,-1);if(band.length<3)continue
    const off=noise(k*3.7+seed)*2.6,xs=band.map(q=>q[0]),i0=Math.floor((Math.min(...xs)-off)/2.6),i1=Math.floor((Math.max(...xs)-off)/2.6)
    for(let i=i0;i<=i1;i++){
     const s0=off+i*2.6,q=cut(cut(band,0,s0,1),0,s0+2.6,-1);if(q.length<3||Math.abs(area(q))<1e-6)continue
     const shade=1-vary/2+vary*noise(k*11+i*5+seed),old=aged?Math.min(1,Math.max(0,1.05-(y-.5)/2.1))*(.55+.45*noise(k*5+i*9+seed)):0,tone=old?rgb(hue,shade).map((x,z)=>mix(x,rgb(aged,shade)[z],old)):rgb(hue,shade),lane=Math.floor(noise(k*7+i*3+seed)*3)
     const at=([s,h])=>{const e=(h-y)/pitch;return w(s,h,lift+.019*(1-e))},uv=([s,h])=>[c[0]+c[2]*(lane+.06+.88*(h-y)/pitch)/3,c[1]+c[3]*Math.min(1,Math.max(0,(s-s0)/2.6))]
     const n=B.normal(w(0,0,0),w(1,0,0),w(0,1,-.1))
     for(let m=1;m+1<q.length;m++){const t=[q[0],q[m],q[m+1]];B.raw(t.map(at),n,t.map(uv),[tone,tone,tone])}
     // 板の下端の小口
     for(let m=0;m<q.length;m++){const g=q[m],h=q[(m+1)%q.length];if(Math.abs(g[1]-y)<1e-4&&Math.abs(h[1]-y)<1e-4&&Math.abs(g[0]-h[0])>.01)B.quad(w(g[0],y,lift-.012),w(h[0],y,lift-.012),w(h[0],y,lift+.019),w(g[0],y,lift+.019),rgb(hue,.6))}
    }
   }
  }
 }
}
const fan=p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>p[i]))
// 窓下の白い塗り。両端を丸め、三つの垂れを作る。
function drip(l,r,top,mid,deep,waves=3){
 const o=[[l,top]],n=36
 for(let i=0;i<=n;i++){const t=i/n,e=Math.min(1,Math.min(t,1-t)/.05);o.push([mix(l,r,t),mix(top-(top-mid)*.55,mid+deep*Math.cos(t*Math.PI*2*waves),Math.sqrt(1-(1-e)**2))])}
 o.push([r,top]);return o
}
const swell=(l,r,y,f)=>{const o=[[l,y]],n=30;for(let i=0;i<=n;i++){const t=i/n;o.push([mix(l,r,t),y+Math.max(.004,f(t))])}o.push([r,y]);return o}
function west(meshes,light){
 const H=halls['88'],[X,Z,dx,dz,label]=H
 const local=(x,y,z)=>[dx*(x-X)+dz*(z-Z),y,dx*(z-Z)-dz*(x-X)]
 const F=[.2505,-.9681],G=[.2438,-.9698],A=[-.2551,.9669],B2=[-.2382,.9712],C2=[-.2167,.9762]
 // 名称、法線、距離、右向きの範囲、三角形の数
 const faces=[['カンテレ',F,2.957,-8.4,-2.6],['朝日放送',F,1.213,-2.7,2.86],['テレビ大阪',G,-.613,2.8,8.36],
  ['裏・大阪',A,9.182,-6.2,-.68],['裏・朝日',B2,7.373,-.9,2.8],['裏・カンテレ',C2,5.752,2.62,6.1]]
 const found=faces.map(()=>[])
 const tests=faces.map(([,n,d,l,r],i)=>[t=>{
  if(!t.every(([u,y,v])=>Math.abs(n[0]*u+n[1]*v-d)<.03&&y>.43&&y<4.4&&n[1]*u-n[0]*v>l&&n[1]*u-n[0]*v<r))return false
  found[i].push(t.map(([u,y,v])=>[n[1]*u-n[0]*v,y]));return true
 },counts[i]])
 // 樹皮の濃い土台27本と三脚の足3本の位置。同じ場所へ皮をむいた丸太を置く
 const inside=(u,v,deg,len,dia,low,high)=>{const g=deg*Math.PI/180,c=Math.cos(g),s=Math.sin(g);return t=>t.every(([x,y,z])=>Math.abs((x-u)*c+(z-v)*s)<len/2+.03&&Math.abs((z-v)*c-(x-u)*s)<dia/2+.03&&y>low&&y<high)}
 for(const [u,v,deg,len,dia,n]of footings)tests.push([inside(u,v,deg,len,dia,-.1,dia>.7?.76:.6),n])
 for(const [u,v,deg,n]of tripods)tests.push([inside(u,v,deg,2.13,.72,.25,1.05),n])
 // 両妻の壁。[法線, 距離, 右向きの範囲, 上限, 三角形の数]。段違いの袖壁は白い波模様の入った既設の板目を残す
 const sides=flanks.map(([n,d,l,r,top,count])=>{const t=[];tests.push([q=>{if(!q.every(([u,y,v])=>Math.abs(n[0]*u+n[1]*v-d)<.024&&y>.43&&y<top&&n[1]*u-n[0]*v>l&&n[1]*u-n[0]*v<r))return false;t.push(q.map(([u,y,v])=>[n[1]*u-n[0]*v,y]));return true},count]);return {w:wall(n,d),t}})
 // 屋根の上面。円環の管は面が小さいので入らない
 const slopes=[];tests.push([q=>{
  if(!q.every(p=>p[1]>2.6&&Math.hypot(p[0],p[2])<13.2))return false
  const e=q[1].map((x,i)=>x-q[0][i]),f=q[2].map((x,i)=>x-q[0][i]),c=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],A=Math.hypot(...c)
  if(A<.6||c[1]/A<.6)return false;slopes.push([q,c.map(x=>x/A)]);return true},roofCount])
 // 軒先と妻側の鼻隠し。既設の面は残し、見つけた面へ風化した板を重ねる
 const eaves=[];tests.push([q=>{
  if(!q.every(p=>p[1]>2.62&&Math.hypot(p[0],p[2])<13.2))return false
  const e=q[1].map((x,i)=>x-q[0][i]),f=q[2].map((x,i)=>x-q[0][i]),c=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],A=Math.hypot(...c)
  if(A<.12||Math.abs(c[1]/A)>.12)return false
  const long=[0,1,2].map(k=>q[(k+1)%3].map((x,i)=>x-q[k][i])).sort((a,b)=>Math.hypot(...b)-Math.hypot(...a)),L=Math.hypot(...long[0]),h=A/L
  // 壁の上端にも同じ細さの三角形がある。壁と同じ平面の面は軒先ではない
  if([...faces.map(f=>[f[1],f[2]]),...flanks].some(([n,d])=>q.every(([u,,v])=>Math.abs(n[0]*u+n[1]*v-d)<.024)))return false
  if(h>.26&&h<.33&&L>.8)eaves.push([q,c.map(x=>x/A),long[1].map(x=>x/Math.hypot(...long[1]))]);return false},0])
 const old=erase(meshes,label,tests)
 if(!old||!old(local))return
 const E=westCells,D=grain
 const P=sheet(H,...westSize,E.white),M=sheet(H,1024,1024,[D.slab[0]+90,D.slab[1]+90,40,40]),R=sheet(H,...westSize,E.white),L=sheet(H,...westSize,E.white),V=sheet(H,8,8,[2,2,2,2])
 const plate=rgb(0xffffff),white=rgb(0xe6e7e6),frame=rgb(0xe9eaea),dark=rgb(0x24252a),steel=rgb(0xb9bbbb)
 const w=faces.map(([,n,d])=>wall(n,d))
 // 横葺きの屋根。働き幅は竣工写真144の段数（軒から棟まで約28段）から約0.23m
 for(const [q,N]of slopes){const l=Math.hypot(N[0],N[2]),e=[N[2]/l,0,-N[0]/l],f=[N[1]*e[2]-N[2]*e[1],N[2]*e[0]-N[0]*e[2],N[0]*e[1]-N[1]*e[0]],o=q[0],up=f[1]>0?1:-1,h0=o[1]/Math.abs(f[1])
  const W=(s,h,d=0)=>o.map((x,i)=>x+e[i]*s*up+f[i]*up*(h-h0)+N[i]*d);const t=q.map(p=>{const v=p.map((x,i)=>x-o[i]);return [up*(v[0]*e[0]+v[2]*e[2]),h0+up*(v[0]*f[0]+v[1]*f[1]+v[2]*f[2])]});clad(M,W,[t],0x565a5e,{base:0,pitch:.23,lift:.012,vary:.16,seed:Math.round(o[0]*3),c:D.slab})}
 for(const [q,N,g]of eaves){
  let e=g,f=[N[1]*e[2]-N[2]*e[1],N[2]*e[0]-N[0]*e[2],N[0]*e[1]-N[1]*e[0]];if(f[1]<0){e=e.map(x=>-x);f=f.map(x=>-x)}
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],t=q.map(p=>[dot(p,e),dot(p,f)]),k=dot(q[0],N),y=Math.min(...t.map(p=>p[1])),Y=Math.max(...t.map(p=>p[1])),W=(s,h,d=0)=>e.map((x,i)=>x*s+f[i]*h+N[i]*(k+d))
  clad(M,W,[t],0xb9ada1,{base:y,pitch:Y-y+.001,lift:.006,vary:.22,seed:Math.round(k*7)+3,c:D.log})
 }
 // 両妻の下見板と白い弧
 sides.forEach(({w:W,t},i)=>clad(M,W,t,0xe0a68c,{aged:0xe4ccb4,seed:i*7+61}))
 for(const [i,s,y,r]of [[0,-1.86,-1.247,3.714],[1,5.365,-1.373,3.954]]){const o=[],a=Math.asin((.484-y)/r);for(let k=0;k<=40;k++){const g=mix(a,Math.PI-a,k/40);o.push([s+r*Math.cos(g),y+r*Math.sin(g)])}clad(M,sides[i].w,fan(o),0xe4e4e1,{lift:.018,seed:i+51,vary:.05,c:D.slab})}
 // 正面。窓は左、右、下、上
 const windows=[[-6.79,-4.14,1.5,3.08],[-1.33,1.35,1.5,3.07],[4.18,6.76,1.52,3.05]],spans=[[-8.3,-2.65],[-2.65,2.82],[2.82,8.3]]
 const signs=[[-3.41,1.476,.594,.426,E.ktv],[2.02,1.47,.614,.426,E.abc],[7.53,1.46,.614,.436,E.tvo]]
 for(let i=0;i<3;i++){
  const W=w[i],[l,r,y,Y]=windows[i],B=i?L:R
  clad(M,W,found[i],0xe4ab92,{aged:0xead2bb,holes:[[l,r,y,Y]],seed:i*9+1})
  clad(M,W,fan(drip(l-.02,r+.02,y-.02,1.09,.05)),0xe4e4e1,{lift:.018,seed:i+31,vary:.05,c:D.slab})
  const [a,b]=spans[i];clad(M,W,fan(swell(a+.35,b-.5,.482,t=>.055+.05*Math.cos(t*Math.PI*5.2+.6))),0xe4e4e1,{lift:.018,seed:i+41,vary:.05,c:D.slab})
  // 両端の縦板。上端はその位置の壁の高さ
  const roof=x=>{let t=0;for(const q of found[i])for(let j=0;j<3;j++){const [a,b]=[q[j],q[(j+1)%3]];if((a[0]-x)*(b[0]-x)<=0&&Math.abs(a[0]-b[0])>1e-6)t=Math.max(t,mix(a[1],b[1],(x-a[0])/(b[0]-a[0])))}return t}
  {const xs=found[i].flat().map(q=>q[0]),lo=Math.min(...xs),hi=Math.max(...xs);for(const x of [lo+.005,hi-.105]){const t=Math.min(roof(x+.01),roof(x+.09));if(t>1)box(M,W,x,x+.1,.47,t-.01,.0,.05,rgb(0xe9c39a),D.plank)}}
  // 白い窓枠、水切り、ガラス
  for(const [p,q,h,k]of [[l-.01,r+.01,Y-.075,Y+.012],[l-.01,r+.01,y-.02,y+.06],[l-.01,l+.075,y,Y],[r-.075,r+.01,y,Y]])box(P,W,p,q,h,k,-.09,.052,frame)
  box(P,W,l-.02,r+.02,y-.036,y-.012,.0,.075,frame)
  V.quad(W(l+.06,y+.05,-.03),W(r-.06,y+.05,-.03),W(r-.06,Y-.06,-.03),W(l+.06,Y-.06,-.03),[1,1,1])
  // 楕円の局名板。中心、半径
  const [cx,cy,rx,ry,cell]=signs[i],n=64,g=k=>k/n*Math.PI*2,at=(k,d,m=1)=>W(cx+rx*m*Math.cos(g(k)),cy+ry*m*Math.sin(g(k)),d),t=k=>[cell[0]+cell[2]*(.5+.496*Math.cos(g(k))),cell[1]+cell[3]*(.5-.496*Math.sin(g(k)))]
  for(let k=0;k<n;k++){P.tri(W(cx,cy,.078),at(k,.078),at(k+1,.078),plate,[[cell[0]+cell[2]/2,cell[1]+cell[3]/2],t(k),t(k+1)]);P.quad(at(k,.045),at(k+1,.045),at(k+1,.078),at(k,.078),rgb(0xc9ccd0))}
  // 室内。板壁、床、天井のダクト。竣工写真086の仕上げ
  const board=0xbfa77f,s=k=>rgb(board,k),o=-.1,O=-5.6,A0=a+.14,B0=b-.14,h0=.55,h1=3.5
  const q=(p,m,z,k,c1,c2)=>B.quad(p,m,z,k,[c1,c1,c2,c2])
  q(W(A0,h0,O),W(B0,h0,O),W(B0,h1,O),W(A0,h1,O),s(.66),s(.86));q(W(A0,h0,o),W(A0,h0,O),W(A0,h1,O),W(A0,h1,o),s(.6),s(.82));q(W(B0,h0,O),W(B0,h0,o),W(B0,h1,o),W(B0,h1,O),s(.6),s(.82))
  B.quad(W(A0,h0,o),W(B0,h0,o),W(B0,h0,O),W(A0,h0,O),rgb(0xa9aaa8,.7));B.quad(W(A0,h1,O),W(B0,h1,O),W(B0,h1,o),W(A0,h1,o),s(.8))
  for(const [p,m,k,K]of [[A0,l,h0,h1],[r,B0,h0,h1],[l,r,h0,y],[l,r,Y,h1]])B.quad(W(m,k,o),W(p,k,o),W(p,K,o),W(m,K,o),s(.5))
  B.quad(W(l,y+.055,-.09),W(r,y+.055,-.09),W(r,y+.055,-.42),W(l,y+.055,-.42),rgb(0xd9d9d5,.9))
  limb(B,W(A0+.2,3.18,-2.9),W(B0-.2,3.18,-2.9),.16,.16,0xb6babb,null,{sides:12})
 }
 // カンテレとテレビ大阪の室内セット
 kantele(R,w[0],windows[0],[-8.16,-2.79]);tvosaka(L,w[2],windows[2],[2.96,8.16]);rig(L,w[1],-2.51,2.68)
 // 朝日放送の窓。左右の切抜き、窓台の人形3体、放送卓。卓とマイクは6月21日の公開放送の写真。人物は置かない
 {const W=w[1],[l,r,y]=windows[1],b=y+.055
  panel(L,W,l+.13,l+.55,b,b+.52,-.06,plate,E.myaku);panel(L,W,r-.72,r-.17,b,b+.8,-.06,plate,E.ebissy)
  for(const x of [-.36,.0,.36]){limb(L,W(x,b,-.24),W(x,b+.1,-.24),.05,.045,0x2f63b0,null,{end:0x2f63b0,sides:10});for(let i=0;i<8;i++){const g=i/8*Math.PI*2,c=W(x+.055*Math.cos(g),b+.115+.055*Math.sin(g),-.24),e=W(x+.055*Math.cos(g),b+.115+.055*Math.sin(g),-.2);limb(L,c,e,.024,.024,0xc92f37,null,{end:0xc92f37,sides:8})}}
  // 窓の両脇の白い書割。縁は雲形、青と赤の大きな面
  const cloud=(cx,cy,k,d,hue)=>{const n=40,f=i=>{const g=i/n*Math.PI*2,m=1+.12*Math.abs(Math.sin(g*4));return W(cx+k*.5*m*Math.cos(g),cy+k*.62*m*Math.sin(g),d)};for(let i=0;i<n;i++)L.tri(W(cx,cy,d),f(i),f(i+1),rgb(hue))}
  for(const s of [-1,1]){const x=s*1.42;box(L,W,Math.min(x,x+s*.55),Math.max(x,x+s*.55),.6,3.1,-.62,-.58,rgb(0xefefed));cloud(s*1.32,2.25,.62,-.575,0xf4f4f2)}
  cloud(1.62,2.92,1.0,-.7,0x1d63c8);cloud(1.8,1.35,1.05,-.68,0xcf2f2a);cloud(-1.75,2.95,.95,-.7,0x1d63c8);box(L,W,-1.3,1.3,.6,1.44,-.66,-.62,rgb(0xe4e6ea))
  const z=-1.65,top=1.29;box(L,W,-.95,.95,top-.035,top,z-.45,z+.45,rgb(0xe7e8ea));for(const a of [-.86,.86])for(const c of [-.38,.38])box(L,W,a-.02,a+.02,.56,top-.03,z+c-.02,z+c+.02,steel)
  for(const [x,c,X1,c1,hue]of [[-.3,.02,-.52,.05,0xe7c52c],[.08,-.06,.36,-.02,0xd3292b],[.3,.28,.58,.2,0x2450b4]]){
   limb(L,W(x,top,z+c),W(x,top+.022,z+c),.075,.07,0x1d1e21,null,{end:0x1d1e21,sides:18})
   const p=[[x,top+.02],[x+(X1-x)*.05,top+.2],[mix(x,X1,.3),top+.29],[mix(x,X1,.62),top+.3]];for(let i=1;i<p.length;i++)limb(L,W(p[i-1][0],p[i-1][1],z+mix(c,c1,(i-1)/3)),W(p[i][0],p[i][1],z+mix(c,c1,i/3)),.0075,.0075,0xa9acad,null,{sides:7})
   limb(L,W(mix(x,X1,.5),top+.292,z+c1),W(X1,top+.335,z+c1),.014,.02,0x2a2b2e,null,{sides:9})
   const e=[X1+(X1>x?.03:-.03),top+.34];for(let i=0;i<6;i++){const g=-Math.PI/2+i*Math.PI/6,h=g+Math.PI/6;limb(L,W(e[0],e[1]+.036*Math.sin(g),z+c1),W(e[0],e[1]+.036*Math.sin(h),z+c1),Math.max(.002,.036*Math.cos(g)),Math.max(.002,.036*Math.cos(h)),hue,null,{sides:12})}
  }
  for(const [x,c,g]of [[-.62,-.08,.1],[-.5,.16,-.2],[.5,-.18,.16],[.12,.2,-.05],[-.12,.3,.1]]){const p=(a,b)=>W(x+a*Math.cos(g)-b*Math.sin(g),top+.003,z+c+a*Math.sin(g)+b*Math.cos(g));L.quad(p(-.105,.148),p(.105,.148),p(.105,-.148),p(-.105,-.148),rgb(0xf6f6f3))}
  box(L,W,-.13,-.05,top,top+.1,z-.02,z+.06,rgb(0x3c3336));box(L,W,.4,.74,top,top+.06,z+.24,z+.36,rgb(0xf2f2f0));limb(L,W(-.55,top,z+.34),W(-.55,top+.19,z+.34),.034,.034,0x9ec7d6,null,{end:0xdce9ee,sides:14});limb(L,W(.0,top,z-.2),W(.0,top+.22,z-.2),.032,.02,0xbfe0ef,null,{end:0xf0f2f2,sides:12})
  for(const s of [-1,1]){box(L,W,s*1.22-.23,s*1.22+.23,1.0,1.06,z-.24,z+.22,rgb(0x7b2949));box(L,W,s*1.42-.03,s*1.42+.03,1.06,1.5,z-.22,z+.2,rgb(0x7b2949));limb(L,W(s*1.22,.56,z),W(s*1.22,1,z),.03,.03,0x2a2b2e,null,{sides:8})}}
 // 背面。黒い両開き扉、S73の札と局名札。左から大阪・朝日・カンテレ
 const doors=[[3,-5.65,-3.06,-5.24,2,E.tvoDoor,.16,.08],[4,.12,2.57,.45,1,E.abcDoor,.4,.13],[5,2.86,4.94,4.16,0,E.ktvDoor,.36,.1]]
 for(const [i,l,r,s,k,cell,cw,ch]of doors){
  const W=w[i],y=.737,Y=3.286,m=(l+r)/2,o=-.03
  clad(M,W,found[i],0xdcb095,{holes:[[l-.03,r+.03,y-.01,Y+.03]],seed:i*13})
  panel(P,W,l-.03,r+.03,y-.01,Y+.03,o-.004,rgb(0x2a2b30));for(const [a,b]of [[l,m-.006],[m+.006,r]])box(P,W,a,b,y,Y,o,o+.012,rgb(0x46484f))
  box(P,W,m+.08,m+.115,1.62,1.82,o+.012,o+.02,steel);box(P,W,m+.1,m+.24,1.72,1.742,o+.04,o+.06,steel)
  for(const h of [1.0,2.0,3.0])for(const x of [l+.005,r-.03])box(P,W,x,x+.025,h,h+.13,o+.012,o+.026,rgb(0x55565c))
  box(P,W,s,s+.36,2.29,2.65,o+.012,o+.02,plate,E.door(k),dark)
  const t=i===4?1.42:s;box(P,W,t,t+cw,2.27-ch-(i===4?-.18:0),2.27-(i===4?-.18:0),o+.012,o+.02,plate,cell,dark)
 }
 // 屋外機の上の白い塗り分け。上は水平、下は雲形（現地写真P1188485）
 clad(M,w[3],fan(drip(-2.93,-1.14,1.76,.78,.12,2)),0xe4e4e1,{lift:.018,seed:57,vary:.05,c:D.slab})
 // 分電盤、屋外機、外灯
 {const s=wall([.9712,.2382],-.87);box(P,s,-9.14,-7.46,.36,2.6,.02,.47,rgb(0xc9c7b8));for(const x of [-8.6,-8.02])box(P,s,x-.004,x+.004,.42,2.54,.47,.474,rgb(0x85847a));for(let i=0;i<3;i++)box(P,s,-7.98+i*.17,-7.86+i*.17,1.9,2.2,.47,.478,rgb(0x2a2c30))
  const a=w[3];for(const x of [-2.62,-1.74]){box(P,a,x,x+.8,.5,1.16,.18,.5,rgb(0xe3e4e0));
   // 丸い吹出口。暗い奥、同心の輪6本、放射の骨16本（現地写真P1188485）
   const at=(g,k,d)=>a(x+.32+k*Math.cos(g),.83+k*Math.sin(g),d),n=28,q=i=>i/n*Math.PI*2
   for(let i=0;i<n;i++){P.tri(a(x+.32,.83,.503),at(q(i),.275,.503),at(q(i+1),.275,.503),rgb(0x3d4041))
    for(let k=0;k<6;k++){const m=.045+k*.045;P.quad(at(q(i),m,.51),at(q(i),m+.012,.51),at(q(i+1),m+.012,.51),at(q(i+1),m,.51),rgb(0xc9cbc7))}}
   for(let i=0;i<16;i++){const g=i/16*Math.PI*2,e=.004;P.quad(at(g-e/.05,.05,.508),at(g-e/.275,.275,.508),at(g+e/.275,.275,.508),at(g+e/.05,.05,.508),rgb(0xbfc1bd))}
   box(P,a,x+.62,x+.624,.52,1.14,.5,.503,rgb(0xa9aba8))}
  const lamp=p=>{const [u,y,v]=p;limb(P,[u,y-.07,v],[u,y+.05,v],.075,.07,0xd7d8d6,null,{end:0xb9bbba,sides:16})}
  lamp(w[4](-.43,3.11,.09));lamp(w[3](-5.95,3.09,.09));lamp(s(-8.2,3.12,.09));lamp(wall([.9712,.2382],-6.17)(-10,3.12,.09))}
 let feet=[]
 // 裏の塀。板8段、丸太3本、競輪と名称の板
 { // 会場共通の標識データに同じ塀の元の形が残るため、その面（厚さ0.15m）を板と裏板で包む位置へ合わせる
  const f=wall([.8055,.5926],9.815),l=-10.4,r=-4.5,low=.37,top=1.89
  clad(M,f,[[[l,low],[r,low],[r,top]],[[l,low],[r,top],[l,top]]],0xe6dccf,{base:low,pitch:.19,lift:.01,seed:77,vary:.26,c:D.log});box(M,f,l,r,low+.02,top,-.19,.004,rgb(0xb3a89c),D.log)
  feet=[[-10,9.92,8.7],[-8.33,9.93,8.58],[-6.31,9.93,8.58]].map(([x,a,b])=>[f(x,.3,a-9.815),f(x,.3,b-9.815)])
  // 建物側の裏面と、控えの柱・筋かい2組
  const h=wall([-.8055,-.5926],-9.64);clad(M,h,[[[-r,low],[-l,low],[-l,top]],[[-r,low],[-l,top],[-r,top]]],0xc4b9ac,{base:low,pitch:.19,lift:.006,seed:78,vary:.2,c:D.log})
  for(const s of [8.32,6.31]){box(M,h,s-.085,s+.085,.45,top-.01,-.01,.085,rgb(0xb7ab9d),D.log);limb(M,h(s,.5,.69),h(s,1.74,-.04),.105,.105,0xb7ab9d,D.log,{sides:8,seed:s})}
  box(P,f,l+.09,l+.52,1.39,1.82,.03,.046,plate,E.keirin,steel);box(P,f,l+.55,l+1.28,1.67,1.82,.03,.046,plate,E.name,steel)}
 // 壁と丸太の間の支え棒21本。既設の細い面を、明るい角材で包む
 for(const [i,[u,y,v,U,Y,V]]of sticks.entries()){const k=.03/Math.hypot(U-u,Y-y,V-v);limb(M,[u-(U-u)*k,y-(Y-y)*k,v-(V-v)*k],[U+(U-u)*k,Y+(Y-y)*k,V+(V-v)*k],.052,.05,0xe8c8a0,D.plank,{end:0xd9b98f,sides:4,seed:i+140})}
 // 水辺の広場。淡い土、縁石、壁際の砕石、丸太の腰掛け12本、土台27本、三脚の足3本
 const site=builders(H)
 yard(site.G,ground,spans.map(([a,b],i)=>[w[i],a,b]))
 for(let i=0;i<kerb.length-1;i++){const [a,b]=[kerb[i],kerb[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*.06,-(b[0]-a[0])/l*.06];M.quad([a[0]-n[0],.024,a[1]-n[1]],[b[0]-n[0],.024,b[1]-n[1]],[b[0]+n[0],.024,b[1]+n[1]],[a[0]+n[0],.024,a[1]+n[1]],rgb(0xd5d3ce))}
 stools.forEach(([u,v,deg,len,wide,high,cap],i)=>log(site.B,site.S,u,v,deg,len+.09,wide*.55+.014,high/2,i+20,{lid:cap,hue:i%3?0xd2c8bb:0xc1b8ac,squash:high/wide*1.01,bevel:.17}))
 // 塀を支える丸太3本
 feet.forEach(([a,b],i)=>log(site.B,site.S,(a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(b[2]-a[2],b[0]-a[0])*180/Math.PI,1.44,.47,.28,i+120,{hue:0xc8beb1,bevel:.12,squash:.94}))
 footings.forEach(([u,v,deg,len,dia,,cap],i)=>log(site.B,site.S,u,v,deg,len,dia/2-.003,dia/2-.03,i+50,{lid:cap?[-1,1]:null,hue:i%4?0xe2d6c6:0xcfc2b2}))
 // 三脚の足は既設では地面から0.29m浮く。丸太を接地させ、柱と斜材を足元まで延ばす
 tripods.forEach(([u,v,deg,,...legs],i)=>{
  log(site.B,site.S,u,v,deg,2.13,.365,.345,i+80,{lid:[-1,1],bevel:.3});limb(M,[u,.62,v],[u,3.7,v],.121,.119,0xd2c6ba,D.log,{sides:12,seed:i+90});limb(M,[u,3.7,v],[u,3.86,v],.119,.03,0xbfb1a3,D.log,{sides:12,seed:i+90})
  for(const [x,z,X1,Z1]of legs){const k=(X1-x)/1.45,o=(Z1-z)/1.45;limb(M,[x-k*.3,.45,z-o*.3],[X1+k*.06,2.26,Z1+o*.06],.055,.052,0xc8b9aa,D.log,{sides:8,seed:i+95})}
 })
 // 裏の斜路2か所
 ramp(site.B,site.G,w[3],-5.58,-2.68,.06,2.95,.757,.445);ramp(site.B,site.G,w[4],-.16,5.22,.05,2.57,.757,.523)
 // 円環の飾り4組。管と直交する面に、三枚の色円板と四本爪のステンレス板
 for(const [k,deg]of [-39,-58,-78.5,-95].entries()){
  const g=deg*Math.PI/180,R0=11.13,cu=.611,cv=.297,c=Math.cos(g),s=Math.sin(g),at=(a,h,t=0)=>[cu+c*(R0+a)-s*t,4.011+h,cv+s*(R0+a)+c*t]
  const face=(p,t,hue)=>{for(const q of fan(p))P.tri(...q.map(([a,h])=>at(a,h,t)),rgb(hue))}
  const round=(a,h,rx,ry,t,hue)=>face(Array.from({length:22},(_,i)=>{const e=i/22*Math.PI*2;return [a+rx*Math.cos(e),h+ry*Math.sin(e)]}),t,hue)
  round(-.12,.34,.17,.17,.004,0xb9c76a);round(.12,.42,.2,.23,-.004,0x8fbfce);round(.2,.24,.12,.1,.008,0xe0806f)
  for(const t of [-.03,.03])face([[-.24,-.16],[-.24,.0],[-.17,.1],[.17,.1],[.24,.0],[.24,-.16],[.27,-.46],[.16,-.27],[.09,-.5],[0,-.27],[-.09,-.5],[-.16,-.27],[-.27,-.46]],t,0xc4c7c9)
  limb(P,at(0,0,-.05),at(0,0,.05),.172,.172,0xb9bcbe,null,{sides:20})
 }
 const ink=new T.Texture()
 const signsMesh=P.mesh('サテライトスタジオ西・掲示と建具',printed(light,ink)),quiet=R.mesh('サテライトスタジオ西・カンテレの室内',interior(light,ink,.12,.5)),onair=L.mesh('サテライトスタジオ西・朝日放送とテレビ大阪の室内',interior(light,ink,1,.42))
 const stage=M.mesh('サテライトスタジオ西・下見板と広場',printed(light,new T.Texture()))
 lazy([signsMesh,quiet,onair],...westSize,westAtlas);lazy([stage],1024,1024,materials)
 old(local,true)
 const flat276=meshes.findIndex(m=>m.name==='一般施設276');if(flat276>=0){const [m]=meshes.splice(flat276,1);m.geometry.dispose();m.material.dispose()}
 meshes.push(signsMesh,stage,quiet,onair,...finish(site,light),panes(light,'サテライトスタジオ西・窓ガラス',V))
}
// 起点の正面3面と背面3面の三角形の数。一致しなければ何も変えない
const counts=[51,44,67,30,27,14]
const flanks=[[[.9714,.2373],8.36,-7.6,3,7,53],[[-.9675,-.2527],8.311,.6,11.1,7,86]]
const roofCount=32
// 広場の外形。公式VR3地点の舗装の縁を地面と交差させた点。誤差は約0.3m、背面側は約0.6m
const ground=[[12.3,-.7],[11.4,-2.4],[10.2,-4.6],[9.2,-7.2],[8.2,-8.4],[5.3,-10.95],[4.1,-11.43],[.2,-11.43],[-6.35,-10.1],[-9.05,-7.3],[-10.9,-5.55],[-11.96,-4.3],[-11.93,4],[-11.2,9.4],[-5.7,13.3],[2.5,15],[5.05,11.44],[8.9,6.2],[9.9,0]]
const kerb=[...ground.slice(0,16)]
// 丸太の中心、向き(度)、長さ、薄板の範囲。通行図の障害物から取り、公式VR3地点で照合
// 支え棒。下端と上端
const sticks=[[7.84,0.7,4.05,7.65,1.14,4.01],[1.43,0.38,-1.05,1.4,1.01,-0.9],[-8.99,0.55,0.44,-8.75,1.14,0.52],[-6.23,0.43,-1.09,-6.27,1.02,-0.97],[7.06,0.44,-1.42,7.02,1.02,-1.28],[-4.37,0.4,-0.63,-4.42,1.03,-0.5],[-2.38,0.53,-1.91,-2.09,1.16,-1.83],[-10.16,0.55,4.91,-9.92,1.16,4.98],[8.58,0.52,1.43,8.3,1.15,1.37],[6.05,0.43,-1.68,6.02,1.02,-1.53],[0.56,0.36,-1.29,0.53,1.02,-1.13],[4.99,0.42,-1.94,4.96,1.02,-1.8],[8.17,0.5,3.15,7.88,1.14,3.07],[3.38,0.53,-2.22,3.66,1.17,-2.14],[-0.38,0.33,-1.55,-0.44,1.03,-1.39],[-9.41,0.55,2.03,-9.16,1.16,2.09],[7.47,0.52,5.91,7.19,1.17,5.85],[7.07,0.52,7.56,6.8,1.14,7.49],[-9.63,0.71,3.08,-9.44,1.22,3.14],[-8.16,0.53,-1.48,-7.87,1.17,-1.4],[-5.27,0.43,-0.84,-5.29,1.02,-0.72],[-10.67,.51,6.52,-10.33,1.25,6.615]]
// 2026-12-31 協会の実写894と空中写真で、5本の大きさと向き、縁に近い2本の位置を直した。
const stools=[[-.08,-9.92,86.6,1.47,.49,.5,[-1,-.45]],[-2.72,-9.42,88,1.47,.5,.5],[-5.25,-8.83,68.3,1.82,.61,.62,[-1,1]],[7.1,-8.36,133.1,1.47,.5,.5,[-1,1]],[-.12,-6.73,78.6,1.47,.49,.5,[-1,1]],[-7.58,-6.67,46.7,1.47,.5,.5],[7.99,-6.98,121,1.47,.5,.5],[4.78,-6.41,126.4,1.47,.5,.5,[-1,1]],[-4.56,-5.87,63.4,1.48,.5,.59],[2.42,-5.37,83.2,1.47,.49,.5],[-1.68,-4.87,72,1.47,.5,.5],[9.21,-4.44,107,1.47,.5,.5]]
// 土台の丸太。中心、向き、長さ、太さ、外す三角形の数、薄板の有無
const footings=[[6.534,3.693,15.2,3.08,.75,154],[1.819,-.648,16.8,1.4,.63,156],[-7.972,.706,14.4,2.42,.58,168],[-6.751,-.964,12.4,1.4,.62,172],[7.457,-1.061,15.2,1.39,.6,150],[-3.987,-.248,16.4,1.39,.62,160],[-9.152,5.164,14.5,2.42,.59,168],[-9.576,6.808,14.5,2.42,.59,168],[7.493,1.163,14.4,2.42,.59,168],[5.982,-1.439,14.7,1.39,.59,150],[.424,-1.015,14.3,1.39,.6,162],[4.465,-1.817,13.3,1.39,.61,156],[7.102,2.75,15,2.43,.6,172],[-.945,-1.365,12.7,1.4,.62,158],[-8.396,2.283,14.4,2.42,.59,168],[6.376,5.638,14.3,2.42,.59,168],[5.987,7.289,14.4,2.42,.59,168],[-8.353,3.384,13.8,3.08,.75,156,1],[-5.383,-.608,14.2,1.39,.59,170],[-10.553,8.543,14.8,1.39,.59,170],[-8.958,8.928,14,1.21,.59,170],[2.85,-.546,-75.6,1.39,.59,162],[-2.955,-.145,-75.3,1.39,.59,164],[-2.61,-1.594,-75.1,1.39,.59,174],[3.196,-1.995,-75.2,1.39,.59,176],[8.65,-.391,-76.1,1.39,.59,168],[-8.36,-1.246,-75.4,1.39,.59,174]]
// 三脚。柱、足の丸太の向き、外す三角形の数、斜材の高さ0.75mと2.2mの位置
const tripods=[[10.64,-1.3,32.2,194,[11.37,-.84,10.79,-1.2],[9.88,-1.78,10.46,-1.42]],[-10.29,-3.71,88.2,196,[-10.336,-4.68,-10.3,-3.99],[-10.264,-2.75,-10.3,-3.44]],[4.52,-10.21,-5,194,[5.39,-10.266,4.7,-10.23],[3.62,-10.13,4.31,-10.2]]]
export function satelliteWest(key,meshes,light,nav){if(key==='88')west(meshes,light);satelliteStudios(key,meshes,light,nav)}
