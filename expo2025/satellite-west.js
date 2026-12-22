// サテライトスタジオ西（S73）。公式VR Shinpo-31・34・35・41・42、2025年8月20日の来場写真、竣工写真、木材提供元の写真、
// 2025年6月21日夜の公開放送の写真で照合。(u,v)は棟の座標、単位m。正面はv負。左からカンテレ・朝日放送・テレビ大阪。
import * as T from './lib/three.module.min.js'
import {halls,noise,mix,rgb,sheet,wall,panel,box,limb,flat,printed,lazy,interior,panes,erase,grain,materials} from './satellite-studios.js'
import {westAtlas,westCells,westSize} from './satellite-west-prints.js'
// 公式VRの撮影点の路面は、棟の足元より0.46〜0.63m高い（広場がくぼむ）。棟は足元の地面に合わせた既設の高さを保つ。
const cut=(p,i,k,s)=>{const o=[];p.forEach((a,j)=>{const b=p[(j+1)%p.length],x=(a[i]-k)*s,z=(b[i]-k)*s;if(x>=0)o.push(a);if(x*z<0){const t=x/(x-z);o.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});return o}
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2
// 下見板。元の壁の三角形を板幅ごとに切り、下端を手前へ出す。板は約2.6mで継ぐ。
function clad(B,w,tris,hue,{holes=[],lift=.012,base=.48,pitch=.174,seed=1,vary=.16,c=grain.plank}={})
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
     const tone=rgb(hue,1-vary/2+vary*noise(k*11+i*5+seed)),lane=Math.floor(noise(k*7+i*3+seed)*3)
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
function drip(l,r,top,mid,deep){
 const o=[[l,top]],n=36
 for(let i=0;i<=n;i++){const t=i/n,e=Math.min(1,Math.min(t,1-t)/.05);o.push([mix(l,r,t),mix(top-(top-mid)*.55,mid+deep*Math.cos(t*Math.PI*6),Math.sqrt(1-(1-e)**2))])}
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
 const old=erase(meshes,label,tests)
 if(!old||!old(local))return
 const E=westCells,D=grain
 const P=sheet(H,...westSize,E.white),M=sheet(H,1024,1024,[D.slab[0]+90,D.slab[1]+90,40,40]),R=sheet(H,...westSize,E.white),L=sheet(H,...westSize,E.white),V=sheet(H,8,8,[2,2,2,2])
 const plate=rgb(0xffffff),white=rgb(0xe6e7e6),frame=rgb(0xe9eaea),dark=rgb(0x24252a),steel=rgb(0xb9bbbb)
 const w=faces.map(([,n,d])=>wall(n,d))
 // 正面。窓は左、右、下、上
 const windows=[[-6.79,-4.14,1.5,3.08],[-1.33,1.35,1.5,3.07],[4.18,6.76,1.52,3.05]],spans=[[-8.3,-2.65],[-2.65,2.82],[2.82,8.3]]
 const signs=[[-3.41,1.476,.594,.426,E.ktv],[2.02,1.47,.614,.426,E.abc],[7.53,1.46,.614,.436,E.tvo]]
 for(let i=0;i<3;i++){
  const W=w[i],[l,r,y,Y]=windows[i],B=i===1?L:R
  clad(M,W,found[i],0xe6b28a,{holes:[[l,r,y,Y]],seed:i*9+1})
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
  for(const z of [-1.7,-4])box(B,W,A0+.7,B0-.7,3.36,3.41,z,z+.12,rgb(0xf0ede2,1.2))
  limb(B,W(A0+.2,3.18,-2.9),W(B0-.2,3.18,-2.9),.16,.16,0xb6babb,null,{sides:12})
 }
 // カンテレの窓: 灰緑の幕、二羽の図、両脇の顔。来場写真で読めた位置
 {const W=w[0],[l,r,y,Y]=windows[0];for(let i=0;i<30;i++){const a=mix(l,r,i/30),b=mix(l,r,(i+1)/30);R.quad(W(a,y,-.5),W(b,y,-.5),W(b,Y,-.5),W(a,Y,-.5),rgb(0xa9b9ae,.92+.1*(i%2)))}
  panel(R,W,-5.86,-5.28,2.42,2.67,-.05,plate,E.pair);panel(R,W,-6.62,-6.2,2.2,2.72,-.05,plate,E.face);panel(R,W,-4.98,-4.32,2.12,2.9,-.05,plate,E.face)
  for(const [a,b,h]of [[-6.42,-6.37,1.76],[-5.66,-5.6,1.74],[-4.72,-4.64,1.8]])box(R,W,a,b,1.55,h,-.3,-.24,rgb(0x8c2b2c))}
 {const W=w[2],[l,r,y,Y]=windows[2];for(let i=0;i<30;i++){const a=mix(l,r,i/30),b=mix(l,r,(i+1)/30);R.quad(W(a,y,-.42),W(b,y,-.42),W(b,Y,-.42),W(a,Y,-.42),rgb(0x9db3a2,.92+.1*(i%2)))}
  panel(R,W,5.18,5.42,1.58,1.75,-.06,rgb(0xe9ebea))}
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
  clad(M,W,found[i],0xd3b698,{holes:[[l-.03,r+.03,y-.01,Y+.03]],seed:i*13})
  panel(P,W,l-.03,r+.03,y-.01,Y+.03,o-.004,rgb(0x2a2b30));for(const [a,b]of [[l,m-.006],[m+.006,r]])box(P,W,a,b,y,Y,o,o+.012,rgb(0x46484f))
  box(P,W,m+.08,m+.115,1.62,1.82,o+.012,o+.02,steel);box(P,W,m+.1,m+.24,1.72,1.742,o+.04,o+.06,steel)
  for(const h of [1.0,2.0,3.0])for(const x of [l+.005,r-.03])box(P,W,x,x+.025,h,h+.13,o+.012,o+.026,rgb(0x55565c))
  box(P,W,s,s+.36,2.29,2.65,o+.012,o+.02,plate,E.door(k),dark)
  const t=i===4?1.42:s;box(P,W,t,t+cw,2.27-ch-(i===4?-.18:0),2.27-(i===4?-.18:0),o+.012,o+.02,plate,cell,dark)
 }
 // 分電盤、屋外機、外灯
 {const s=wall([.9712,.2382],-.87);box(P,s,-9.14,-7.46,.36,2.6,.02,.47,rgb(0xc9c7b8));for(const x of [-8.6,-8.02])box(P,s,x-.004,x+.004,.42,2.54,.47,.474,rgb(0x85847a));for(let i=0;i<3;i++)box(P,s,-7.98+i*.17,-7.86+i*.17,1.9,2.2,.47,.478,rgb(0x2a2c30))
  const a=w[3];for(const x of [-2.62,-1.74]){box(P,a,x,x+.8,.5,1.16,.18,.5,rgb(0xe3e4e0));for(let i=0;i<8;i++)box(P,a,x+.08,x+.52,.58+i*.066,.6+i*.066,.5,.506,rgb(0xa9aba8))}
  const lamp=p=>{const [u,y,v]=p;limb(P,[u,y-.07,v],[u,y+.05,v],.075,.07,0xd7d8d6,null,{end:0xb9bbba,sides:16})}
  lamp(w[4](-.43,3.11,.09));lamp(w[3](-5.95,3.09,.09));lamp(s(-8.2,3.12,.09));lamp(wall([.9712,.2382],-6.17)(-10,3.12,.09))}
 // 裏の塀。板8段、丸太3本、競輪と名称の板
 {const f=wall([.8356,.5493],9.59),l=-11.29,r=-5.9
  clad(M,f,[[[l,.38],[r,.38],[r,1.66]],[[l,.38],[r,1.66],[l,1.66]]],0xb5a9a1,{base:.38,pitch:.16,lift:.01,seed:77,vary:.26,c:D.log});box(M,f,l,r,.4,1.66,-.05,.004,rgb(0x8d827a),D.log)
  for(const x of [-10.7,-8.7,-6.55])limb(M,f(x,.3,.42),f(x,.3,-.85),.33,.31,0xb5aca0,D.log,{end:0x8a857d,sides:16,ragged:.05,seed:Math.abs(x*3)})
  for(const [x,b]of [[-10.7,.42],[-8.7,.42],[-6.55,.42]]){const n=16;for(let i=0;i<n;i++){const g=i/n*Math.PI*2,h=(i+1)/n*Math.PI*2,p=a=>f(x+.32*Math.cos(a),.3+.32*Math.sin(a),b+.001);M.tri(f(x,.3,b+.001),p(g),p(h),rgb(0x8b867e))}}
  box(P,f,-11.2,-10.77,1.17,1.60,.03,.046,plate,E.keirin,steel);box(P,f,-10.74,-10.01,1.45,1.6,.03,.046,plate,E.name,steel)}
 // 水辺の広場。淡い土色の床、縁石、壁際の砕石、丸太の腰掛け12本
 flat(M,ground,.012,0xcfb7a0,D.slab,1.2,.05);for(const [i,[a,b]]of spans.entries())flat(M,[[a,0],[b,0],[b,1.05],[a,1.05]].map(([s,d])=>{const p=w[i](s,0,d);return [p[0],p[2]]}),.02,0xf4eee6,D.stone,.9,.05,1.5)
 for(let i=0;i<kerb.length-1;i++){const [a,b]=[kerb[i],kerb[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*.06,-(b[0]-a[0])/l*.06];M.quad([a[0]-n[0],.024,a[1]-n[1]],[b[0]-n[0],.024,b[1]-n[1]],[b[0]+n[0],.024,b[1]+n[1]],[a[0]+n[0],.024,a[1]+n[1]],rgb(0xd5d3ce))}
 // 丸太。両端を面取りし、皮をむいた淡い木肌。cap は銀色の薄板で上半分を巻く範囲（軸方向 -1〜1）
 const trunk=(u,v,deg,len,r,y,seed,cap=null,hue=0xdcc5b0,dull=0xb7a48f)=>{
  const g=deg*Math.PI/180,c=Math.cos(g),s=Math.sin(g),h=len/2,e=.13/h,m=Math.max(1,Math.round(len/.8)),sides=14
  const at=[[-1,.72],[-1+e,1]];for(let i=1;i<m;i++)at.push([mix(-1+e,1-e,i/m),1]);if(cap&&cap[0]>-1)at.push([cap[0],1]);if(cap&&cap[1]<1)at.push([cap[1],1]);at.push([1-e,1],[1,.72]);at.sort((a,b)=>a[0]-b[0])
  const ring=([t,k],j)=>Array.from({length:sides+1},(_,q)=>{const i=q%sides,a=(i+.5)/sides*Math.PI*2,w=r*k*(1+.05*(noise(seed*31+i*7+j*3)-.5)),x=Math.cos(a),z=Math.sin(a);return {p:[u+c*h*t-s*w*x,y+w*z,v+s*h*t+c*w*x],n:[-s*x,z,c*x],k:.88+.2*noise(seed*17+i+j*5)}})
  const R=at.map(ring)
  for(let j=0;j+1<R.length;j++)for(let i=0;i<sides;i++){
   const q=[R[j][i+1],R[j][i],R[j+1][i],R[j+1][i+1]],lid=cap&&(at[j][0]+at[j+1][0])/2>cap[0]&&(at[j][0]+at[j+1][0])/2<cap[1]&&(q[0].n[1]+q[1].n[1])/2>-.05,b=lid?D.slab:D.log
   M.quad(...q.map(o=>o.p),q.map(o=>lid?rgb(0xdde1e4,.94+(o.k-.88)*.5):rgb(hue,o.k)),[b[0]+b[2]*i/sides,b[1]+(j%2)*b[3]/2,b[2]/sides,b[3]/2],q.map(o=>o.n))
  }
  for(const [E,f]of [[R[0],1],[R.at(-1),-1]]){const o=[u-f*c*h,y,v-f*s*h];for(let i=0;i<sides;i++){const [a,b]=f>0?[E[i+1],E[i]]:[E[i],E[i+1]];M.tri(o,a.p,b.p,rgb(dull,.92+.16*noise(seed+i)))}}
 }
 stools.forEach(([u,v,deg,len,cap],i)=>{const r=.215+.03*noise(i*3);trunk(u,v,deg,len,r,r*.86,i+20,cap)})
 footings.forEach(([u,v,deg,len,dia,,cap],i)=>trunk(u,v,deg,len,dia/2-.003,dia/2-.03,i+50,cap?[-1,1]:null))
 // 三脚の足は既設では地面から0.29m浮く。丸太を接地させ、柱と斜材を足元まで延ばす
 tripods.forEach(([u,v,deg,,...legs],i)=>{
  trunk(u,v,deg,2.13,.358,.345,i+80,[-1,1]);limb(M,[u,.62,v],[u,3.7,v],.121,.119,0xd2c6ba,D.log,{sides:12,seed:i+90});limb(M,[u,3.7,v],[u,3.86,v],.119,.03,0xbfb1a3,D.log,{sides:12,seed:i+90})
  for(const [x,z,X1,Z1]of legs){const k=(X1-x)/1.45,o=(Z1-z)/1.45;limb(M,[x-k*.3,.45,z-o*.3],[X1+k*.06,2.26,Z1+o*.06],.055,.052,0xc8b9aa,D.log,{sides:8,seed:i+95})}
 })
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
 const signsMesh=P.mesh('サテライトスタジオ西・掲示と建具',printed(light,ink)),quiet=R.mesh('サテライトスタジオ西・窓の内側',interior(light,ink,0)),onair=L.mesh('サテライトスタジオ西・朝日放送の放送席',interior(light,ink,1))
 const stage=M.mesh('サテライトスタジオ西・下見板と広場',printed(light,new T.Texture()))
 lazy([signsMesh,quiet,onair],...westSize,westAtlas);lazy([stage],1024,1024,materials)
 old(local,true)
 meshes.push(signsMesh,stage,quiet,onair,panes(light,'サテライトスタジオ西・窓ガラス',V))
}
// 起点の正面3面と背面3面の三角形の数。一致しなければ何も変えない
const counts=[51,44,67,30,27,14]
// 広場の外形。公式VR3地点の舗装の縁を地面と交差させた点。誤差は約0.3m、背面側は約0.6m
const ground=[[12.3,-.7],[11.4,-2.4],[10.2,-4.6],[9.2,-7.2],[8.2,-8.4],[5.3,-10.95],[4.1,-11.43],[.2,-11.43],[-6.35,-10.1],[-9.05,-7.3],[-10.9,-5.55],[-11.96,-4.3],[-11.93,4],[-11.2,9.4],[-5.7,13.3],[2.5,15],[5.05,11.44],[8.9,6.2],[9.9,0]]
const kerb=[...ground.slice(0,16)]
// 丸太の中心、向き(度)、長さ、薄板の範囲。通行図の障害物から取り、公式VR3地点で照合
const stools=[[-.02,-9.91,82,1.4,[-1,-.45]],[-2.73,-9.35,91,1.76],[-5.2,-8.81,66,1.9,[-1,1]],[7.15,-8.47,139,1.6,[-1,1]],[-.17,-6.75,71,1.6,[-1,1]],[-7.59,-6.62,47,1.6],[8.88,-6.63,163,1.95],[4.88,-6.33,128,1.3,[-1,1]],[-4.51,-5.82,67,1.45],[2.41,-5.37,77,1.55],[-1.67,-4.84,60,1.9],[9.77,-4.45,162,1.9]]
// 土台の丸太。中心、向き、長さ、太さ、外す三角形の数、薄板の有無
const footings=[[6.534,3.693,15.2,3.08,.75,154],[1.819,-.648,16.8,1.4,.63,156],[-7.972,.706,14.4,2.42,.58,168],[-6.751,-.964,12.4,1.4,.62,172],[7.457,-1.061,15.2,1.39,.6,150],[-3.987,-.248,16.4,1.39,.62,160],[-9.152,5.164,14.5,2.42,.59,168],[-9.576,6.808,14.5,2.42,.59,168],[7.493,1.163,14.4,2.42,.59,168],[5.982,-1.439,14.7,1.39,.59,150],[.424,-1.015,14.3,1.39,.6,162],[4.465,-1.817,13.3,1.39,.61,156],[7.102,2.75,15,2.43,.6,172],[-.945,-1.365,12.7,1.4,.62,158],[-8.396,2.283,14.4,2.42,.59,168],[6.376,5.638,14.3,2.42,.59,168],[5.987,7.289,14.4,2.42,.59,168],[-8.353,3.384,13.8,3.08,.75,156,1],[-5.383,-.608,14.2,1.39,.59,170],[-10.553,8.543,14.8,1.39,.59,170],[-8.958,8.928,14,1.21,.59,170],[2.85,-.546,-75.6,1.39,.59,162],[-2.955,-.145,-75.3,1.39,.59,164],[-2.61,-1.594,-75.1,1.39,.59,174],[3.196,-1.995,-75.2,1.39,.59,176],[8.65,-.391,-76.1,1.39,.59,168],[-8.36,-1.246,-75.4,1.39,.59,174]]
// 三脚。柱、足の丸太の向き、外す三角形の数、斜材の高さ0.75mと2.2mの位置
const tripods=[[10.64,-1.3,32.2,194,[11.37,-.84,10.79,-1.2],[9.88,-1.78,10.46,-1.42]],[-10.29,-3.71,88.2,196,[-10.336,-4.68,-10.3,-3.99],[-10.264,-2.75,-10.3,-3.44]],[4.52,-10.21,-5,194,[5.39,-10.266,4.7,-10.23],[3.62,-10.13,4.31,-10.2]]]
export function satelliteWest(key,meshes,light){if(key==='88')west(meshes,light)}
