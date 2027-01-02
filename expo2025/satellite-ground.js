// サテライトスタジオ東の苫と地面。稲わらの段、木片の島、コンクリート、軒先の砕石、柱元の丸い基礎。
// 稲わらの段数・房の垂れ・下に見えるコンクリートの立上りは竣工写真、木片の大きさと散らばりは会期中の現地写真に合わせる。
import * as T from './lib/three.module.min.js'
import {noise,mix,rgb,timber,woodMaterial,printWood} from './satellite-timber.js'
const TAU=Math.PI*2
// 版面の位置と、その実寸（m）
export const soil={chip:[8,8,1000,1000,1,1],slab:[1024,8,500,500,2.4,2.4],gravel:[1536,8,500,500,.95,.95],flake:[1024,524,240,120,.06,.03],plain:[1280,524,60,60,1,1],blade:[1356,524,40,200,.02,.3],straw:[8,1024,1320,1016,1.45,1.1],wisp:[1340,1024,700,1016,.75,1.1]}
export function groundAtlas(c){
 let n=1
 const r=()=>noise(n++*1.271+11),pick=l=>l[Math.floor(r()*l.length)%l.length]
 c.clearRect(0,0,2048,2048)
 const into=(k,fill,draw)=>{const [x,y,w,h]=soil[k];c.save();c.beginPath();c.rect(x-6,y-6,w+12,h+12);c.clip();if(fill){c.fillStyle=fill;c.fillRect(x-6,y-6,w+12,h+12)}c.translate(x,y);draw(w,h);c.restore()}
 const tile=(w,h,x,y,m,f)=>{for(const a of [0,x<m?w:x>w-m?-w:null])for(const b of [0,y<m?h:y>h-m?-h:null])if(a!==null&&b!==null){c.save();c.translate(x+a,y+b);f();c.restore()}}
 const poly=(q,f)=>{c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()}
 c.lineCap='round'
 // 木片。25〜60mmの薄い裂片が重なる。日焼けした灰茶と新しい黄みの両方が混じる
 const wood=['#d8bb8e','#c9a878','#e4cda6','#b99467','#cfae80','#a98861','#dcc49b','#c2a07a','#b49a7c','#ead7b4','#9c7b57']
 into('chip','#8a6c4c',(w,h)=>{
  for(let i=0;i<3400;i++){
   const x=r()*w,y=r()*h,g=r()*TAU,l=11+r()*r()*26+r()*8,b=4+r()*8,f=pick(wood),late=i/3400,q=[[-l,-b*(.4+.5*r())],[-l*(.2+.4*r()),-b],[l*.7,-b*(.7+.3*r())],[l,-b*.2],[l*.86,b*(.4+.4*r())],[0,b],[-l*.8,b*(.5+.4*r())]]
   const lines=[0,1,2].map(()=>[(r()-.5)*b*1.4,r()>.5]),s=r()
   tile(w,h,x,y,48,()=>{c.rotate(g);const a=2.6,dx=a*Math.cos(.8-g),dy=a*Math.sin(.8-g);poly(q.map(([u,v])=>[u+dx,v+dy]),'rgba(44,29,18,.62)');poly(q,f);if(late<.5)poly(q,'rgba(66,46,30,.22)')
    c.save();c.clip();for(const [v,d]of lines){c.strokeStyle=d?'rgba(110,74,42,.36)':'rgba(255,243,216,.42)';c.lineWidth=1+s;c.beginPath();c.moveTo(-l,v);c.lineTo(l,v+1);c.stroke()}c.restore()})
  }
 })
 // 金ごて仕上げのコンクリート。大きなむらと細かな気泡
 into('slab','#d9d9d6',(w,h)=>{
  for(let i=0;i<130;i++){const x=r()*w,y=r()*h,a=26+r()*86,b=a*(.3+.5*r()),g=r()*3,q=c.createRadialGradient(0,0,0,0,0,1),k=r()>.5;q.addColorStop(0,k?'rgba(255,255,255,.17)':'rgba(120,124,128,.13)');q.addColorStop(1,k?'rgba(255,255,255,0)':'rgba(120,124,128,0)');tile(w,h,x,y,120,()=>{c.rotate(g);c.scale(a,b);c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,TAU);c.fill()})}
  for(let i=0;i<900;i++){const x=r()*w,y=r()*h;c.fillStyle=pick(['rgba(96,98,100,.22)','rgba(255,255,255,.4)','rgba(128,122,112,.18)']);c.fillRect(x,y,1+r(),1+r())}
 })
 // 軒先の砕石
 into('gravel','#5b5f65',(w,h)=>{
  for(let i=0;i<760;i++){const x=r()*w,y=r()*h,a=7+r()*9,g=r()*TAU,f=pick(['#8b9097','#9ea3aa','#777c84','#b1b5bb','#6a6f77','#a5a9af']),q=Array.from({length:7},(_,j)=>{const t=j/7*TAU,m=.72+.36*r();return [a*m*Math.cos(t),a*.74*m*Math.sin(t)]})
   tile(w,h,x,y,24,()=>{c.rotate(g);const dx=2.4*Math.cos(.8-g),dy=2.4*Math.sin(.8-g);poly(q.map(([u,v])=>[u+dx,v+dy]),'rgba(12,14,18,.7)');poly(q,f);poly(q.map(([u,v])=>[u*.5-dx*.8,v*.5-dy*.8]),'rgba(226,230,236,.2)')})}
 })
 into('flake','#d3b182',(w,h)=>{for(let i=0;i<60;i++){const y=r()*h;c.strokeStyle=pick(['rgba(122,82,46,.24)','rgba(255,243,216,.42)','rgba(92,60,34,.16)']);c.lineWidth=1+r()*3;c.beginPath();c.moveTo(-6,y);c.lineTo(w+6,y+(r()-.5)*12);c.stroke()}})
 into('plain','#ffffff',()=>{})
 into('blade','#c3a469',(w,h)=>{for(let i=0;i<16;i++){const x=r()*w;c.strokeStyle=pick(['rgba(110,82,44,.4)','rgba(244,226,176,.5)']);c.lineWidth=1+r()*4;c.beginPath();c.moveTo(x,-6);c.lineTo(x+(r()-.5)*8,h+6);c.stroke()}})
 // 稲わら一段。上は密で、下へ向かって束ごとに長さを変えて細くほどける
 const hue=['#b98a55','#caa06a','#a67845','#d6b17c','#94693d','#b28250','#c4955c','#8f6a45','#ad8f6b','#cda771','#83603b','#a28462']
 const straw=(k,count,solid,thin)=>into(k,null,(w,h)=>{
  if(solid){c.fillStyle='#9a7850';c.fillRect(-6,-6,w+12,h*solid)}
  const m=Math.round(w/11),reach=Array.from({length:m},(_,i)=>.88+.07*noise(i*3.3+w)+.05*noise(Math.floor(i/7)*2.1+w)),lean=Array.from({length:m},(_,i)=>(noise(i*5.7+w)-.5)*18+(noise(Math.floor(i/9)*4.3+w)-.5)*22)
  for(let i=0;i<count;i++){
   const x=r()*w,j=Math.floor(x/w*m)%m,late=i/count,e=h*Math.min(.985,reach[j]-.46*r()*r()+.05*r()),top=solid?-20+h*r()*.62:h*(.05+.5*r()),d=lean[j]*(.6+.8*r())+(r()-.5)*(thin?70:26)
   if(e<top+50)continue
   const f=pick(hue),b=(.7+r()*1.1)*(thin?.9:1)
   for(const o of [0,w,-w]){if(x+o<-90||x+o>w+90)continue
    if(!thin&&r()>.72){c.strokeStyle='rgba(96,70,42,.22)';c.lineWidth=b+1.4;c.beginPath();c.moveTo(x+o+1.6,top);c.quadraticCurveTo(x+o+d*.25+1.6,(top+e)/2,x+o+d+1.6,e-14);c.stroke()}
    c.strokeStyle=f;c.lineWidth=b*1.25;c.beginPath();c.moveTo(x+o,top);c.quadraticCurveTo(x+o+d*.25,(top+e)/2,x+o+d*.8,mix(top,e,.86));c.stroke()
    c.lineWidth=b*.8;c.beginPath();c.moveTo(x+o+d*.72,mix(top,e,.8));c.lineTo(x+o+d*(1+.12*late),e);c.stroke()}
  }
 })
 straw('straw',9200,.5,false);straw('wisp',900,0,true)
}
const inside=(p,u,v)=>{let yes=false;for(let a=p.at(-1),i=0;i<p.length;i++){const b=p[i];if((a[1]>v)!==(b[1]>v)&&u<a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]))yes=!yes;a=b}return yes}
const gap=(p,u,v)=>{let m=1e9;for(let a=p.at(-1),i=0;i<p.length;i++){const b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(u-a[0]-t*dx,v-a[1]-t*dz));a=b}return m}
// 模様の一枚ごとに切り分けて敷く
export function lay(B,poly,y,tex,hue,vary=.04,size=null){
 const [,,,,S0,T0]=B.cells[tex],S=size||S0,U=size||T0,pts=poly.map(p=>new T.Vector2(...p)),c=B.cells[tex]
 const cut=(p,i,k,s)=>{const o=[];p.forEach((a,j)=>{const b=p[(j+1)%p.length],x=(a[i]-k)*s,z=(b[i]-k)*s;if(x>=0)o.push(a);if(x*z<0){const t=x/(x-z);o.push([mix(a[0],b[0],t),mix(a[1],b[1],t)])}});return o}
 for(const id of T.ShapeUtils.triangulateShape(pts,[])){
  const t=id.map(i=>poly[i]),b=(i,z)=>[Math.floor(Math.min(...t.map(p=>p[i]))/z),Math.floor(Math.max(...t.map(p=>p[i]))/z)],[l,r]=b(0,S),[m,n]=b(1,U)
  for(let i=l;i<=r;i++)for(let j=m;j<=n;j++){
   let p=cut(t,0,i*S,1);p=cut(p,0,(i+1)*S,-1);p=cut(p,1,j*U,1);p=cut(p,1,(j+1)*U,-1)
   if(p.length<3)continue
   let area=0;p.forEach((a,k)=>{const q=p[(k+1)%p.length];area+=a[0]*q[1]-a[1]*q[0]});if(Math.abs(area)<1e-7)continue
   const fx=noise(i*13+j*37)>.5&&tex==='chip',st=p.map(([u,v])=>{const s=u/S-i,q=v/U-j;return fx?[1-s,1-q]:[s,q]})
   B.plate(p.map(([u,v])=>[u,y,v]),[0,1,0],tex,st,rgb(hue,1-vary/2+vary*noise(i*7+j*3)))
  }
 }
}
// 段を重ねた稲わら。w(横,高さ,壁からの出)、holes は [左,右,下,上]
function straw(B,w,l,r,holes,top,bottom,seed){
 const rows=8,pitch=(top-bottom)/rows,drop=pitch*2.75,o=w(0,0,0),q=w(0,0,1),n=[q[0]-o[0],0,q[2]-o[2]]
 const split=list=>[...new Set(list.map(x=>+x.toFixed(4)))].sort((a,b)=>a-b)
 function strip(tex,Y,len,from,wide,push,wash,over){
  const c=B.cells[tex],share=Math.min(1,wide/c[4]),x0=(1-share)*noise(seed*5+from*7+Y),a=Math.max(l,from),b=Math.min(r,from+wide);if(b-a<.01)return
  const flip=noise(seed*3+Y*17+from*9)>.5,S=split([a,(a+b)/2,b,...holes.flatMap(([L,R])=>[L,R]).filter(x=>x>a&&x<b)]),H=split((over?[0,.3,.65,1]:[0,.28,.62,1]).map(t=>Y-len*t).concat(holes.flatMap(([,,e,E])=>[e,E]).filter(y=>y<Y&&y>Y-len)))
  const out=h=>{const t=Math.min(1,Math.max(0,(Y-h)/len));return .012+push*Math.pow(t,.72)*(1-.16*t*t)},dark=h=>over?wash:wash*(.92+.08*Math.min(1,Math.max(0,((Y-h)/len-.38)/.36)))
  const seen=new Map(),vert=(s,y)=>{const k=s+','+y;if(!seen.has(k)){const x=(s-from)/wide;seen.set(k,B.add(w(s,Math.max(y,.014),out(y)),B.unit([n[0],(out(y-.02)-out(y+.02))/.04,n[2]]),c[0]+c[2]*(x0+share*(flip?1-x:x)),c[1]+c[3]*Math.min(1,(Y-y)/len),rgb(0xf2e0d0,dark(y))))}return seen.get(k)}
  for(let i=0;i+1<S.length;i++)for(let j=0;j+1<H.length;j++){
   const m=(S[i]+S[i+1])/2,k=(H[j]+H[j+1])/2
   if(holes.some(([L,R,e,E])=>m>L&&m<R&&k>e&&k<E))continue
   const [p,q,t,u]=[vert(S[i],H[j]),vert(S[i+1],H[j]),vert(S[i+1],H[j+1]),vert(S[i],H[j+1])];B.tri(p,q,t,p,t,u)
  }
 }
 for(let k=0;k<=rows;k++){
  const Y=k?top-(k-1)*pitch-.02:top+.02,len=Math.min(k?drop:drop*.62,Y-bottom);if(len<.2)continue
  for(const [tex,wide,push,over]of [['straw',.86,.052,false],['wisp',.7,.074,true]]){
   const from=l-noise(seed+k*7.7+(over?3:0))*wide
   for(let i=0;from+i*wide<r;i++)strip(tex,Y+(k?(noise(seed*1.7+i*9.1+k*3.3)-.5)*(over?.26:.10):0),Math.min(len*(over?.8:1),Y-bottom+.02),from+i*wide,wide,push*(.7+.5*noise(seed*3+i*5.7+k)),.96+.06*noise(seed+k*5+i*3),over)
  }
 }
}
// 木片の島の輪郭。測量の頂点を通る長い辺は残し、角だけを丸める
function rounded(p,fixed){
 for(let k=0;k<2;k++)p=p.flatMap((b,i)=>{const a=p.at(i-1),c=p[(i+1)%p.length];if(fixed(b))return [b];const cut=o=>{const L=Math.hypot(o[0]-b[0],o[1]-b[1]),t=Math.min(.27,.32/L);return [mix(b[0],o[0],t),mix(b[1],o[1],t)]};return [cut(a),cut(c)]})
 return p
}
// 木片と散ったわら。島の中は重なりの凹凸、外側は歩かれて散った分
function scatter(B,yard,rooms,feet){
 let made=0,n=1;const r=()=>noise(n++*2.137+5)
 const tone=[0xf2e2c4,0xd9bd92,0xffeed2,0xc3a27a,0xe6cfa8,0xad8c66,0xf6e3bd]
 const flake=(u,v,y,k)=>{
  const g=r()*TAU,l=.011+r()*r()*.024+r()*.006,b=.005+r()*.0075,e=[Math.cos(g),Math.sin(g)],tilt=(r()-.5)*k,roll=(r()-.5)*k*1.4,p=(s,t)=>[u+e[0]*s-e[1]*t,y+.002+Math.abs(tilt)*l+Math.abs(roll)*b+s*tilt+t*roll,v+e[1]*s+e[0]*t]
  const q=[[-l,-b*.6],[l*.5,-b],[l,-b*.15],[l*.72,b*.8],[-l*.7,b]]
  B.plate(q.map(([s,t])=>p(s,t)),[0,1,0],'flake',q.map(([s,t])=>[.5+s/l*.48,.5+t/b*.46]),rgb(tone[Math.floor(r()*tone.length)],.86+.2*r()));made++
 }
 for(const p of yard){
  const U=p.map(q=>q[0]),V=p.map(q=>q[1]),[a,b,c,d]=[Math.min(...U),Math.max(...U),Math.min(...V),Math.max(...V)],near=p.some(([u,v])=>u>.7&&v<-.7&&Math.hypot(u,v)<11),area=(b-a)*(d-c)
  for(let i=0,m=Math.round(area*(near?95:26));i<m;i++){const u=mix(a,b,r()),v=mix(c,d,r());if(inside(p,u,v)&&!feet.some(([x,z,R])=>Math.hypot(u-x,v-z)<R))flake(u,v,.026,.55)}
  // 縁から外へ散った木片
  for(let i=0;i<p.length;i++){const s=p[i],t=p[(i+1)%p.length],L=Math.hypot(t[0]-s[0],t[1]-s[1]);for(let j=0,m=L*(near?5:2);j<m;j++){const k=r(),w=r()*r()*.62+.02,x=mix(s[0],t[0],k),z=mix(s[1],t[1],k),h=[(t[1]-s[1])/L,-(t[0]-s[0])/L];for(const g of [1,-1]){const u=x+h[0]*w*g,v=z+h[1]*w*g;if(!inside(p,u,v)){if(!inside(rooms,u,v)&&!yard.some(o=>o!==p&&inside(o,u,v)))flake(u,v,.0135,.12);break}}}}
 }
 return made
}
export function satelliteGround(H,light,{deck,yard,gravel,rooms,walls,feet,lids}){
 const B=timber(H,soil),still=q=>gap(rooms,...q)<.16||gap(deck,...q)<.3||gravel.some(g=>gap(g,...q)<.16)
 yard=yard.map(p=>rounded(p,still))
 lay(B,deck,.012,'slab',0xf4f4f2,.05)
 for(const p of yard)lay(B,p,.024,'chip',0xffeadb,.08)
 for(const p of gravel)lay(B,p,.027,'gravel',0xffffff,.06)
 // 島の縁の細い見切り。建物と砕石に接する側には入れない
 const edge=rgb(0x4a4c4d)
 for(const p of yard)for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
  if(L<.02||gap(rooms,...m)<.14||gravel.some(g=>gap(g,...m)<.08||inside(g,...m))||yard.some(o=>o!==p&&gap(o,...m)<.05))continue
  const n=[(b[1]-a[1])/L*.003,-(b[0]-a[0])/L*.003],q=(o,s,y)=>[o[0]+n[0]*s,y,o[1]+n[1]*s]
  for(const s of [-1,1])B.face([q(a,s,.008),q(b,s,.008),q(b,s,.031),q(a,s,.031)],[n[0]*s/.003,0,n[1]*s/.003],'plain',edge,{fit:[.5,.5]})
  B.face([q(a,-1,.031),q(b,-1,.031),q(b,1,.031),q(a,1,.031)],[0,1,0],'plain',edge,{fit:[.5,.5]})
 }
 // 柱元の丸い基礎。側面と天端
 for(const [u,v,R]of feet){
  const m=40,p=(i,y,k=R)=>[u+k*Math.cos(i/m*TAU),y,v+k*Math.sin(i/m*TAU)]
  lay(B,Array.from({length:m},(_,i)=>{const q=p(i,0);return [q[0],q[2]]}),.041,'slab',0xf0f0ee,.02)
  for(let i=0;i<m;i++){const g=(i+.5)/m*TAU;B.face([p(i,.004,R+.004),p(i+1,.004,R+.004),p(i+1,.041),p(i,.041)],[Math.cos(g),.1,Math.sin(g)],'slab',rgb(0xcfd0cf),{at:[i/m,.4]})}
 }
 // 植え込みの丸い蓋
 for(const [u,v,R]of lids){const m=26,p=(k,i,y)=>[u+R*k*Math.cos(i/m*TAU),y,v+R*k*Math.sin(i/m*TAU)];B.plate(Array.from({length:m},(_,i)=>p(1,i,.04)),[0,1,0],'plain',Array.from({length:m},()=>[.5,.5]),rgb(0xd5d5d2));B.plate(Array.from({length:m},(_,i)=>p(.86,i,.0405)),[0,1,0],'plain',Array.from({length:m},()=>[.5,.5]),rgb(0xb4b5b3));B.plate(Array.from({length:m},(_,i)=>p(.8,i,.041)),[0,1,0],'plain',Array.from({length:m},()=>[.5,.5]),rgb(0xdbdbd8))}
 const flakes=scatter(B,yard,rooms,feet)
 // 苫と、その下に見えるコンクリートの立上り
 let k=0
 for(const [w,l,r,holes,top=4.1]of walls){
  straw(B,w,l,r,holes,top,.075,++k*17.3)
  const n=B.sub(w(0,0,1),w(0,0,0));let s=l;const gates=holes.filter(h=>h[2]<0).sort((a,b)=>a[0]-b[0])
  for(const [a,b]of [...gates,[r,r]]){if(a>s+.02)B.face([w(s,0,.008),w(a,0,.008),w(a,.2,.008),w(s,.2,.008)],n,'slab',rgb(0xbfc1c1),{at:[.3,.3]});s=Math.max(s,b)}
  // 根元に落ちたわら
  for(let i=0,m=(r-l)*7;i<m;i++){const q=noise(k*31+i*1.7),x=mix(l,r,noise(k*13+i*2.3));if(gates.some(g=>x>g[0]&&x<g[1]))continue
   const c=w(x,0,.06+q*q*.5),g=noise(i*5.1+k)*TAU,L=.06+.13*noise(i*3.7+k),e=[Math.cos(g)*L,Math.sin(g)*L],h=.0022,y=.031+.012*noise(i*9.1)
   B.face([[c[0]-e[0]-e[1]/L*h,y,c[2]-e[1]+e[0]/L*h],[c[0]+e[0]-e[1]/L*h,y+.006,c[2]+e[1]+e[0]/L*h],[c[0]+e[0]+e[1]/L*h,y+.006,c[2]+e[1]-e[0]/L*h],[c[0]-e[0]+e[1]/L*h,y,c[2]-e[1]-e[0]/L*h]],[0,1,0],'blade',rgb(0xffffff,.85+.3*q),{fit:[1,1],turn:true})}
 }
 const f=x=>x.toFixed(6)
 const mat=woodMaterial(light,new T.Texture(),.0045,`  {
  vec2 q=P.xz-vec2(${f(H[0])},${f(H[1])});
  vec2 loc=vec2(dot(q,vec2(${f(H[2])},${f(H[3])})),dot(q,vec2(${f(-H[3])},${f(H[2])})));
  float far=length(loc),roofed=1.-smoothstep(8.8,10.6,far),bay=smoothstep(.2,2.,loc.x)*smoothstep(.2,2.,-loc.y)*(1.-smoothstep(7.5,11.5,far));
  result+=base*(vec3(.33,.32,.30)*roofed*(1.-.75*hayOn)+vec3(.10,.108,.12)*bay)*(1.-after)*(1.-power)*(1.-vis*.6);
  result+=base*vec3(.86,.56,.29)*power*.62*bay;
  }`,[.84,.97],true)
 // わらと木片だけ。黄色みを抑え、軒下の照り返しを弱くする。扉との比を、協会の360度実写46（夕方の日陰）と来場者の写真（2025年8月の夜）の2つで取った
 if(mat.fragmentShader)mat.fragmentShader='float hayOn=0.;\n'+mat.fragmentShader.replace(')),base,0.840)*0.970;',')),base,0.840)*0.970;\n      hayOn=smoothstep(.04,.16,base.r-base.b);base*=mix(vec3(1.),mix(vec3(.75,.79,.99),vec3(.75,.83,.96),smoothstep(.5,.9,n.y)),hayOn);')
 const mesh=B.mesh('サテライトスタジオ東・苫と敷材',mat);printWood([mesh],groundAtlas)
 return {mesh,flakes,count:B.count()}
}
