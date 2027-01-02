// 休憩所4の柱、床の点字、札、立て看板（411番と410番の実写、2025年9月の来場者の写真2種）。
// 元の柱は網まで12〜44cm届いていなかった。十字の羽根4枚は、鋼板2枚が隙間を空けて並ぶ。上の高さは網の測量に合わせる。
// Wi-Fiの札の小さい字と絵、立て看板の本文、点字の案内台の中身は読み取れないので描かない。
import * as T from './lib/three.module.min.js'
import {record,plate,outline} from './ext-l-ink.js'
import {hillSteel} from './ext-d-hill-rest.js'
import {LEVEL} from './ext-d-hill-level.js'
const E=[.9952,.0975],S=[-.0975,.9952] // 羽根の向き（東と南）
// 中心X, Z, 網の底の高さ, 元の面の数, 網を受ける輪
export const columns=[[86.395,-121.25,3.47,34,1],[90.24,-112.85,3.34,34,1],[89.507,-130.275,3.34,34,0],[81.303,-113.05,2.48,34,0]]
export function hillColumns(scene,light,ground){
 const root=new T.Group();root.name='休憩所4・柱と札';root.userData.folded=0
 for(const m of scene.children){
  if(m.userData.group!==204||!m.geometry?.index?.array)continue
  const p=m.geometry.attributes.position,I=m.geometry.index.array;let k=0
  const near=i=>columns.some(([x,z,top])=>Math.hypot(p.getX(i)-x,p.getZ(i)-z)<1&&p.getY(i)<top+.1&&p.getY(i)>-.1)
  for(let t=0;t<I.length;t+=3)if(near(I[t])&&near(I[t+1])&&near(I[t+2])){I[t+1]=I[t+2]=I[t];k++}
  if(k)m.geometry.index.needsUpdate=true
  root.userData.folded+=k
 }
 if(root.userData.folded!==columns.reduce((s,c)=>s+c[3],0))console.error('休憩所4の柱: 元の面の数が違います',root.userData.folded)
 const shell=()=>{const p=[],c=[],I=[];return {
  quad(a,b,d,e,k){const i=p.length/3;p.push(...a,...b,...d,...e);for(let j=0;j<4;j++)c.push(...k);I.push(i,i+1,i+2,i,i+2,i+3)},
  add(P,F,k){const i=p.length/3;for(const v of P){p.push(...v);c.push(...k)}for(const f of F)I.push(i+f)},
  mesh(name,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;root.add(o);return o}}}
 const steel=shell(),fine=shell(),W=[1,1,1],dark=[.035,.036,.038],pale=[.50,.51,.52]
 const at=(c,d,s,r,o,y)=>[c[0]+d[0]*r+s[0]*o,y,c[1]+d[1]*r+s[1]*o]
 const base=[]
 for(const c of columns){
  const y0=Math.min(...[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].map(([a,b])=>ground(c[0]+a*E[0]+b*S[0],c[1]+a*E[1]+b*S[1])))-.05,y1=c[2]-.02,H=.05,G=.009,D=.035
  base.push(y0+.05)
  for(const [d,s]of[[E,S],[S,[-E[0],-E[1]]],[[-E[0],-E[1]],[-S[0],-S[1]]],[[-S[0],-S[1]],E]]){
   const R=y=>.805-(.805-.125)*(y-y0)/(y1-y0),f=(r,o,y)=>at(c,d,s,r,o,y),r0=R(y0),r1=R(y1)
   for(const q of[-1,1]){
    const o=(a,b,e,g)=>q>0?steel.quad(a,b,e,g,W):steel.quad(g,e,b,a,W)
    o(f(r0,q*H,y0),f(H,q*H,y0),f(H,q*H,y1),f(r1,q*H,y1))          // 外の面
    o(f(r0,q*G,y0),f(r0,q*H,y0),f(r1,q*H,y1),f(r1,q*G,y1))        // 端の見付
    o(f(r0-D,q*G,y0),f(r0,q*G,y0),f(r1,q*G,y1),f(r1-D,q*G,y1))    // 隙間の内側
    o(f(r1,q*G,y1),f(r1,q*H,y1),f(H,q*H,y1),f(H,q*G,y1))
   }
   fine.quad(f(r0-D,-G,y0),f(r0-D,G,y0),f(r1-D,G,y1),f(r1-D,-G,y1),dark) // 隙間の底
   // 隙間をつなぐ短い板。約40cmおき
   for(let y=y0+.22;y<y1-.1;y+=.40){const h=.028;fine.quad(f(R(y-h)-.004,-G,y-h),f(R(y-h)-.004,G,y-h),f(R(y+h)-.004,G,y+h),f(R(y+h)-.004,-G,y+h),pale)}
   // 入隅の細い切れ目。向こうの光が白い点線に見える
   for(let y=y0+.42;y<y1-.12;y+=.40){const n=[d[0]+s[0],d[1]+s[1]],t=[d[0]-s[0],d[1]-s[1]],k=H+.0035,P=(w,v)=>[c[0]+n[0]*k+t[0]*w,v,c[1]+n[1]*k+t[1]*w];fine.quad(P(.0035,y-.035),P(-.0035,y-.035),P(-.0035,y+.035),P(.0035,y+.035),pale)}
  }
  if(c[4]){ // 網の鉄筋を受ける輪
   const N=36,K=8,P=[],F=[];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*2*Math.PI/N,b=j*2*Math.PI/K,r=.52+.026*Math.cos(b);P.push([c[0]+r*Math.cos(a),c[2]+.025+.026*Math.sin(b),c[1]+r*Math.sin(a)]);const u=((i+1)%N)*K,v=i*K,e=(j+1)%K;F.push(v+j,v+e,u+j,v+e,u+e,u+j)}
   fine.add(P,F,[.16,.17,.175])
  }
 }
 // 床の点字。鋼の棒4本の線と、丸い鋲の面（411番を真上から見た図で測った）
 const lay=(x,z,h=.004)=>[x,ground(x,z)+h,z],metal=[.40,.405,.41],stud=[.74,.74,.735]
 const bars=(pts)=>{
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const P=t=>{let i=1;while(i<pts.length-1&&L[i]<t)i++;const a=pts[i-1],b=pts[i],f=(t-L[i-1])/(L[i]-L[i-1]),l=L[i]-L[i-1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,-(b[1]-a[1])/l,(b[0]-a[0])/l]}
  for(let t=0;t<L.at(-1)-.05;t+=.30){const u=Math.min(t+.286,L.at(-1)),A=P(t+1e-4),B=P(u)
   for(let j=0;j<4;j++){const o=(j-1.5)*.074,w=.0135,q=(p,s,h)=>lay(p[0]+p[2]*(o+s),p[1]+p[3]*(o+s),h),a=q(A,-w,.007),b=q(A,w,.007),d=q(B,w,.007),e=q(B,-w,.007)
    fine.quad(a,b,d,e,metal);fine.quad(q(A,-w-.005,.001),a,e,q(B,-w-.005,.001),dark);fine.quad(b,q(A,w+.005,.001),q(B,w+.005,.001),d,dark)}}
 }
 const dots=(x,z,ax,nu,nv,skip)=>{const a=ax*Math.PI/180,c=Math.cos(a),s=Math.sin(a),p=.056;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){if(skip?.(i,j))continue;const u=(i-(nu-1)/2)*p,v=(j-(nv-1)/2)*p,X=x+u*c-v*s,Z=z+u*s+v*c,y=ground(X,Z),P=[[X,y+.007,Z]],F=[];for(let k=0;k<8;k++){const h=k*Math.PI/4;P.push([X+.0125*Math.cos(h),y+.001,Z+.0125*Math.sin(h)]);F.push(0,1+(k+1)%8,1+k)}fine.add(P,F,stud)}}
 bars([[90.79,-111.50],[90.60,-109.0],[90.42,-106.38]])
 bars([[89.93,-105.60],[88.6,-105.64],[86.79,-105.80],[85.75,-105.95],[85.17,-106.03],[84.55,-106.33],[83.93,-106.76]])
 dots(90.99,-111.83,-4,10,11)
 dots(90.17,-105.93,-3,10,10,(i,j)=>i<5&&j<5)
 dots(83.62,-106.97,35,10,10)
 // 札。c:柱の番号、d:羽根、s:面の向き
 const sheet=(w,h,px,draw)=>{const v=document.createElement('canvas');v.width=px;v.height=Math.round(px*h/w);const g=record(v);g.textBaseline='alphabetic';g.textAlign='left';draw(g,v.height);return v}
 const stick=(name,p,r,w,h,px,draw,tint=[.62,.61,.585],back=true)=>{ // p:左上、r:横の向き。厚さ3mmの板と輪郭の字
  const n=[-r[1],r[0]],f=(a,y,o)=>[p[0]+r[0]*a+n[0]*o,p[1]-y,p[2]+r[1]*a+n[1]*o]
  if(back){fine.quad(f(0,h,.004),f(w,h,.004),f(w,0,.004),f(0,0,.004),tint);fine.quad(f(0,h,0),f(0,h,.004),f(0,0,.004),f(0,0,0),tint);fine.quad(f(w,h,.004),f(w,h,0),f(w,0,0),f(w,0,.004),tint);fine.quad(f(0,0,.004),f(w,0,.004),f(w,0,0),f(0,0,0),tint);fine.quad(f(0,h,0),f(w,h,0),f(w,h,.004),f(0,h,.004),tint)}
  if(draw)plate(root,sheet(w,h,px,draw),light,{at:f(0,0,.0055),right:[r[0]*w,0,r[1]*w],down:[0,-h,0],name:'休憩所4・'+name})
 }
 const onFin=(i,d,r,s,y,w)=>{const c=columns[i];return [c[0]+d[0]*r+s[0]*.0505,y,c[1]+d[1]*r+s[1]*.0505]}
 const west=[-E[0],-E[1]],fig='#1b5a99',red='#b3202c',ink='#2e2e30'
 const wifi=g=>{ // 青い地に、電波の弧3本
  const arc=(r,t)=>{const a=Math.PI/4*1.12,x=Math.sin(a),y=Math.cos(a),o=r+t/2,q=r-t/2;return `M${500-o*x} ${640-o*y}A${o} ${o} 0 0 1 ${500+o*x} ${640-o*y}L${500+q*x} ${640-q*y}A${q} ${q} 0 0 0 ${500-q*x} ${640-q*y}Z`}
  for(const [r,t]of[[450,78],[315,78],[180,78]])outline(g,arc(r,t),'#e9edf0')
 }
 const BLUE=[.020,.260,.520]
 stick('ワイファイの札（東）',onFin(1,west,.300,S,LEVEL+1.625,0),E,.15,.16,1000,wifi,BLUE)
 stick('ワイファイの札（西）',onFin(3,E,.085,S,base[3]+1.555,0),E,.15,.16,1000,wifi,BLUE)
 const man='M155 87a34 34 0 1 0 .1 0ZM112 165Q65 165 65 212V352Q65 366 79 366Q93 366 93 352V222H100V566Q100 586 122 586Q147 586 147 566V390H163V566Q163 586 188 586Q210 586 210 566V222H217V352Q217 366 231 366Q245 366 245 352V212Q245 165 198 165Z'
 const woman='M155 87a34 34 0 1 0 .1 0ZM118 165Q82 165 74 200L48 338Q46 352 58 354Q70 356 74 344L98 236L62 424H112V566Q112 586 130 586Q149 586 149 566V424H161V566Q161 586 180 586Q198 586 198 566V424H248L212 236L236 344Q240 356 252 354Q264 352 262 338L236 200Q228 165 192 165Z'
 const paper=[.70,.69,.665]
 stick('女性用トイレの札',onFin(1,west,.445,S,LEVEL+1.44,0),E,.385,.265,1000,g=>{outline(g,woman,red);g.fillStyle=ink;g.font='400 112px sans-serif';g.fillText('女性用トイレ',284,350,660);g.font='400 112px sans-serif';g.fillText('Women',430,482,360)},paper)
 stick('矢印の札',onFin(1,west,.445,S,LEVEL+1.17,0),E,.385,.125,1000,g=>outline(g,'M180 115H770V50L930 165L770 280V215H180Z',red),paper)
 // 男性用トイレの札（戸の左）。高さは411番で測った
 {const M=[71.2760415,-112.202827,.00451563765,-.0505671531],v=295.7-.21/.05077,u=24;stick('男性用トイレの札',[M[0]+M[2]*u-M[3]*v-.0*E[0]+S[0]*.0745,LEVEL+1.445,M[1]+M[3]*u+M[2]*v+S[1]*.0745],[.996,.089],.42,.29,1000,g=>{outline(g,man,fig);g.fillStyle=ink;g.font='400 103px sans-serif';g.fillText('男性用トイレ',284,354,619);g.font='400 110px sans-serif';g.fillText('Men',474,482,226)},paper)}
 // 点字の案内台。柱の東の羽根から前へ傾いて出る鋼の箱
 {const c=columns[1],f=(r,o,y)=>at(c,E,S,r,o,y),a=.075,b=.345,q=[[a,.05,.94],[b,.05,.94],[b,.15,.94],[a,.15,.94],[a,.05,1.115],[b,.05,1.115],[b,.15,1.035],[a,.15,1.035]].map(([r,o,y])=>f(r,o,LEVEL+y));for(const k of[[3,2,6,7],[0,3,7,4],[2,1,5,6],[7,6,5,4],[1,2,3,0]])steel.quad(...k.map(i=>q[i]),W)}
 // 柱に留めた、線の太い鋼の図記号4つ（女性、おむつ替え、車いす、男性）
 {const c=columns[1],mark=(y,d)=>plate(root,sheet(.085,.10,850,g=>outline(g,d,'#33363a')),light,{at:at(c,E,S,.078,.056,LEVEL+y),right:[E[0]*.085,0,E[1]*.085],down:[0,-.10,0],name:'休憩所4・柱の図記号'})
  const ring=(x,y,r,t)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}ZM${x-r+t} ${y}A${r-t} ${r-t} 0 1 0 ${x+r-t} ${y}A${r-t} ${r-t} 0 1 0 ${x-r+t} ${y}Z`
  const bar=(...P)=>P.slice(1).map((b,i)=>{const a=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*20,(b[0]-a[0])/l*20];return `M${a[0]+n[0]} ${a[1]+n[1]}L${b[0]+n[0]} ${b[1]+n[1]}L${b[0]-n[0]} ${b[1]-n[1]}L${a[0]-n[0]} ${a[1]-n[1]}Z`}).join('')
  mark(1.65,ring(425,170,85,38)+bar([425,255],[290,640],[560,640],[425,255])+bar([370,640],[370,900])+bar([480,640],[480,900]))
  mark(1.52,ring(560,170,85,38)+bar([560,255],[560,640],[230,640])+bar([120,760],[730,760])+ring(260,520,60,34))
  mark(1.395,ring(380,130,75,36)+bar([380,205],[380,480],[610,480],[690,760])+ring(400,640,220,40))
  mark(1.285,ring(425,170,85,38)+bar([425,255],[425,620])+bar([425,330],[270,520])+bar([425,330],[580,520])+bar([425,620],[330,900])+bar([425,620],[520,900]))
 }
 // 黒い立て看板と、灰色の水入りの重し（柱の南西）
 {const x=80.58,z=-112.39,y=ground(x,z),r=E,n=S,w=.225,h=.90,t=.17,f=(a,v,o)=>[x+r[0]*a+n[0]*o,y+v,z+r[1]*a+n[1]*o],K=[.018,.018,.020],leaf=(q)=>{const o=v=>q*(t-(t-.02)*v/h),F=(a0,a1,v0,v1)=>{const A=[f(a0,v0,o(v0)),f(a1,v0,o(v0)),f(a1,v1,o(v1)),f(a0,v1,o(v1))],B=[f(a0,v0,o(v0)-q*.022),f(a1,v0,o(v0)-q*.022),f(a1,v1,o(v1)-q*.022),f(a0,v1,o(v1)-q*.022)];const P=q>0?[A,B]:[B,A];fine.quad(...P[0],K);fine.quad(P[1][1],P[1][0],P[1][3],P[1][2],K);for(const [i,j]of[[0,3],[2,1],[3,2],[1,0]])fine.quad(P[0][i],P[0][j],P[1][j],P[1][i],K)};F(-w,w,.07,h);F(-w,-w+.045,0,.07);F(w-.045,w,0,.07)}
  leaf(1);leaf(-1)
  const a=f(-w,h,.02),b=f(-w,.07,t-(t-.02)*.07/h),m=(p,k)=>[p[0]+n[0]*k,p[1],p[2]+n[1]*k],A=m(a,.0025),B=m(b,.0025)
  plate(root,sheet(.45,.86,1000,g=>{g.fillStyle='#d9d9d6';g.font='700 62px sans-serif';g.fillText('Important Notice for Visitors',62,905,880)}),light,{at:A,right:[r[0]*2*w,0,r[1]*2*w],down:[B[0]-A[0],B[1]-A[1],B[2]-A[2]],name:'休憩所4・立て看板の見出し'})
  const N=20,P=[],F=[];for(let i=0;i<=6;i++)for(let j=0;j<N;j++){const e=i*Math.PI/12,g=j*2*Math.PI/N,q=v=>Math.sign(v)*Math.abs(v)**.55;P.push(f(.16*q(Math.cos(g))*Math.cos(e)**.5+.02,.26*Math.sin(e)**.6+.005,.135*q(Math.sin(g))*Math.cos(e)**.5))}
  for(let i=0;i<6;i++)for(let j=0;j<N;j++){const p=i*N+j,q=i*N+(j+1)%N;F.push(p,p+N,q,q,p+N,q+N)}
  fine.add(P,F,[.24,.25,.26])
 }
 // 祈祷室の前室にある、円い台と黒い鉢（奥の右）
 {const M=[71.2760415,-112.202827,.00451563765,-.0505671531],to=(u,v)=>[M[0]+M[2]*u-M[3]*v,M[1]+M[3]*u+M[2]*v],[x,z]=to(208.5,243.3)
  const lathe=(R,k)=>{const N=20,P=[],F=[];for(const [r,y]of R)for(let j=0;j<N;j++){const a=j*2*Math.PI/N;P.push([x+r*Math.cos(a),LEVEL+y,z+r*Math.sin(a)])}for(let i=0;i<R.length-1;i++)for(let j=0;j<N;j++){const p=i*N+j,q=i*N+(j+1)%N;F.push(p,p+N,q,q,p+N,q+N)}fine.add(P,F,k)}
  lathe([[.165,.03],[.135,.40],[.001,.40]],[.36,.345,.325]);lathe([[.09,.40],[.165,.50],[.185,.545],[.170,.545],[.10,.43],[.001,.43]],[.014,.014,.016])
 }
 // 祈祷室の札と、もう1つの入口の札、上のレモンの絵（410番。もう1つの入口の札の字は読めないので描かない）
 {const M=[71.2760415,-112.202827,.00451563765,-.0505671531],to=(u,v)=>[M[0]+M[2]*u-M[3]*v,M[1]+M[3]*u+M[2]*v],e=[.996,.089],n=[-.089,.996]
  const [x,z]=to(189,221.4);stick('祈祷室の札',[x-e[0]*.09+n[0]*.0745,LEVEL+1.32,z-e[1]*.09+n[1]*.0745],e,.18,.18,1000,g=>{g.fillStyle='#4b443e';g.font='700 118px sans-serif';g.fillText('祈祷室',120,300,360);g.fillText('（男性用）',60,440,590);g.font='700 88px sans-serif';g.fillText('Prayer Room',120,640,560);g.fillText('(for men)',120,750,400)},[.55,.52,.50])
  const [a,b]=to(186.2,302);stick('もう1つの入口の札',[a-n[0]*.09-e[0]*.0745,LEVEL+1.32,b-n[1]*.09-e[1]*.0745],n,.18,.18,0,null,[.55,.52,.50])
  // 平らな屋根。壁の外形どおりで、青みのある灰色（空中写真と、元の屋根の画像）
  const L=[[24,266],[145,266],[145,302],[225,302],[225,257],[189,257],[189,212],[490,212],[490,377],[406,377],[406,305],[364,305],[364,341],[281,341],[281,387],[61,387],[61,341],[24,341]].map(q=>to(...q)),R=new T.ExtrudeGeometry(new T.Shape(L.map(([x,z])=>new T.Vector2(x,-z))),{depth:.017,bevelEnabled:false});R.rotateX(-Math.PI/2).translate(0,LEVEL+2.590,0)
  const roof=new T.Mesh(R,light.material(9,null,[.40,.44,.445]));roof.name='休憩所4・平らな屋根';roof.castShadow=true;root.add(roof)
  const [p,q]=to(175,302);plate(root,sheet(.46,.24,1000,g=>{
   const leaf=(x,y,a,l,w)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>`${x+u*c-v*s} ${y+u*s+v*c}`;outline(g,`M${P(0,0)}Q${P(l*.45,-w)} ${P(l,0)}Q${P(l*.45,w)} ${P(0,0)}Z`,'#2f7a4c')}
   outline(g,'M300 330Q520 210 800 190L804 212Q530 232 312 350Z','#5b4636');leaf(420,290,-1.9,190,62);leaf(520,255,.7,200,62);leaf(610,225,-1.5,190,62);leaf(690,215,.6,190,60);leaf(800,200,-.5,180,60);leaf(790,205,.9,170,55);leaf(330,330,-2.5,170,55)
   outline(g,'M210 300Q290 280 330 350Q350 440 260 470Q230 500 200 480Q120 470 110 390Q120 310 210 300Z','#e0b21c')
  }),light,{at:[p-n[0]*.23-e[0]*.0745,LEVEL+2.42,q-n[1]*.23-e[1]*.0745],right:[n[0]*.46,0,n[1]*.46],down:[0,-.24,0],name:'休憩所4・入口の上のレモン'})
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const so=steel.mesh('休憩所4・鋼板の柱',m);hillSteel([so]);if(!m.fragmentShader.includes('hillSteel'))console.error('休憩所4の柱: 鋼板の塗りが付きません')
 const q=light.material(9,null,[1,1,1],true);q.side=T.DoubleSide;fine.mesh('休憩所4・柱と床と札の細部',q)
 root.userData.base=base;scene.add(root);return root
}
