// サテライトスタジオ東西の木。樹皮・木肌・切り口・角材の模様と、頂点を共有する丸太・角材の組み立て。
// 模様の種類と色は、木材提供元の現地写真（2025年5月22日）、玉川学園の現地写真（2025年5月9日公開）、竣工写真で照合。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const TAU=Math.PI*2
export const noise=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
export const mix=(a,b,t)=>a+(b-a)*t
export const rgb=(hex,k=1)=>[(hex>>16&255)/255*k,(hex>>8&255)/255*k,(hex&255)/255*k]
const smooth=t=>t*t*(3-2*t)
// 滑らかな揺らぎ。周期 p で一周がつながる
export function wave(x,seed,p=0){const i=Math.floor(x),t=smooth(x-i),k=n=>noise((p?((n%p)+p)%p:n)*1.37+seed*17.31);return mix(k(i),k(i+1),t)*2-1}
// 版面。2048×2048。値は [左, 上, 幅, 高さ, 実寸の幅, 実寸の高さ]（m）
export const size=2048
const cell=(x,y,w,h,W,H)=>[x+6,y+6,w-12,h-12,W,H]
export const wood={
 cedar:cell(0,0,512,1024,.6,1.2),sugi:cell(512,0,512,1024,.5,1.2),grey:cell(1024,0,512,1024,.55,1.2),palm:cell(1536,0,512,1024,.7,1.2),
 cherry:cell(0,1024,512,1024,.6,1.2),strip:cell(512,1024,512,1024,.5,1.2),sawn:cell(1024,1024,512,512,.78,.42),ship:cell(1024,1536,512,512,.36,1.1),
 pale:cell(1536,1024,256,256,1,1),dull:cell(1792,1024,256,256,1,1),fresh:cell(1536,1280,256,256,1,1),ends:cell(1792,1280,256,256,.27,.4),
 beam:cell(1536,1536,512,256,1.6,.24),ply:cell(1536,1792,512,256,1.82,.91)}
export function woodAtlas(c){
 let n=1
 const r=()=>noise(n++*1.618+3),pick=l=>l[Math.floor(r()*l.length)%l.length]
 c.fillStyle='#8a7a68';c.fillRect(0,0,size,size)
 const into=(k,fill,draw)=>{const [x,y,w,h]=wood[k];c.save();c.beginPath();c.rect(x-6,y-6,w+12,h+12);c.clip();c.fillStyle=fill;c.fillRect(x-6,y-6,w+12,h+12);c.translate(x,y);draw(w,h);c.restore()}
 // 四辺をまたぐ図形は反対側にも描き、繰り返しの継ぎ目を出さない
 const tile=(w,h,x,y,m,f)=>{for(const a of [0,x<m?w:x>w-m?-w:null])for(const b of [0,y<m?h:y>h-m?-h:null])if(a!==null&&b!==null){c.save();c.translate(x+a,y+b);f();c.restore()}}
 const blob=(pts,fill)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
 const line=(pts,hue,w)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=hue;c.lineWidth=w;c.stroke()}
 c.lineCap=c.lineJoin='round'
 // 厚い樹皮。縦に割れた板が重なり、割れ目は深く暗い
 into('cedar','#4b3f35',(w,h)=>{
  const plate=(hue,a0,a1,b0,b1,lit)=>{const x=r()*w,y=r()*h,a=a0+r()*a1,b=b0+r()*b1,f=pick(hue),d=(r()-.5)*7,q=Array.from({length:12},(_,j)=>{const g=j/12*TAU,m=.76+.3*r();return [a*m*Math.cos(g)+d*Math.sin(g),b*m*Math.sin(g)]})
   tile(w,h,x,y,120,()=>{blob(q.map(([u,v])=>[u+2.4,v+3]),'rgba(26,19,14,.72)');blob(q,f);if(lit)blob(q.map(([u,v])=>[u*.55-a*.2,v*.8]),'rgba(222,208,188,.17)')})
   for(let j=0;j<3;j++){const u=(r()-.5)*a*1.3,v=(r()-.5)*b,l=12+r()*38,t=pick(['rgba(30,22,16,.55)','rgba(30,22,16,.38)','rgba(228,214,194,.24)']);tile(w,h,x,y,120,()=>line([[u,v-l/2],[u+(r()-.5)*3,v],[u,v+l/2]],t,1+r()*1.5))}}
  for(let i=0;i<360;i++)plate(['#66594d','#5c5045','#70624f','#61554a'],5,9,28,80,false)
  for(let i=0;i<520;i++)plate(['#85776a','#77695c','#94857a','#6d6054','#9a8a78','#81705f','#8c7763'],4,7,20,74,true)
  for(let i=0;i<170;i++){const x=r()*w,y=r()*h,l=3+r()*9;tile(w,h,x,y,14,()=>line([[-l,0],[l,(r()-.5)*4]],'rgba(24,18,14,.6)',1.5))}
 })
 // 杉皮。赤茶の細い繊維が縦に長く続き、ところどころ毛羽立つ
 into('sugi','#5a3e30',(w,h)=>{
  const hue=['#8a6450','#a37e67','#6e4b3a','#b59580','#5a3b2d','#94735f','#7d5644','#a88a78']
  for(let i=0;i<620;i++){const x=r()*w,y=r()*h,l=60+r()*230,d=(r()-.5)*9,f=pick(hue),k=1.6+r()*r()*8;tile(w,h,x,y,150,()=>line([[0,-l/2],[d,0],[d*.4,l/2]],f,k))}
  for(let i=0;i<120;i++){const x=r()*w,y=r()*h,l=40+r()*170;tile(w,h,x,y,110,()=>line([[0,-l/2],[(r()-.5)*5,0],[0,l/2]],'rgba(33,20,14,.62)',1.4+r()*2.4))}
  for(let i=0;i<60;i++){const x=r()*w,y=r()*h;tile(w,h,x,y,40,()=>line([[0,-14],[5+r()*7,2],[3,20]],'rgba(214,186,164,.6)',1.6))}
 })
 // 皮をむいて風雨にさらした木肌
 into('grey','#c0b09b',(w,h)=>{
  for(let i=0;i<520;i++){const x=r()*w,y=r()*h,l=70+r()*330,f=pick(['rgba(122,106,88,.2)','rgba(245,236,220,.3)','rgba(92,78,64,.13)','rgba(176,142,104,.24)','rgba(148,136,124,.24)']),k=.8+r()*4;tile(w,h,x,y,210,()=>line([[0,-l/2],[(r()-.5)*7,0],[0,l/2]],f,k))}
  for(let i=0;i<9;i++){const x=r()*w,y=r()*h,l=180+r()*420,q=Array.from({length:8},(_,j)=>[(r()-.5)*5,-l/2+l*j/7]);tile(w,h,x,y,300,()=>{line(q,'rgba(48,36,27,.85)',1.4+r()*1.5);line(q.map(([a,b])=>[a+2,b]),'rgba(250,240,224,.35)',1)})}
  for(let i=0;i<5;i++){const x=40+r()*(w-80),y=60+r()*(h-120),a=7+r()*8;for(let j=5;j>0;j--){c.beginPath();c.ellipse(x,y,a*(.5+j*.34),a*(.7+j*.52),0,0,TAU);c.strokeStyle='rgba(98,76,56,'+(.5-j*.06)+')';c.lineWidth=1.5;c.stroke()}c.beginPath();c.ellipse(x,y,a*.72,a,0,0,TAU);c.fillStyle='#6b5340';c.fill()}
  for(let i=0;i<90;i++){const x=r()*w,y=r()*h;c.fillStyle='rgba(74,58,44,.42)';c.fillRect(x,y,1.5+r()*2,1.5+r()*3)}
 })
 // カナリーヤシ。葉の落ちた跡が水平の段になり、縦に細かく割れる
 into('palm','#6a5746',(w,h)=>{
  const rows=26,p=h/rows
  for(let j=0;j<rows;j++){const y0=j*p,wob=x=>Math.sin(x/w*TAU*2+j*1.9)*4+Math.sin(x/w*TAU*5+j)*2.5
   for(let i=0;i<34;i++){const x=(i+r()*.6)/34*w,d=9+r()*11,f=pick(['#9c866f','#8a735d','#b3a08a','#7c6653','#a5907a']),q=[[-d,p*.12],[-d*.3,p*.02+r()*3],[d*.6,p*.08],[d,p*.3],[d*.7,p*.74],[0,p*.82+r()*4],[-d*.8,p*.7]].map(([a,b])=>[a,b+wob(x)]);tile(w,h,x,y0,30,()=>blob(q,f))}
   const edge=k=>Array.from({length:21},(_,i)=>[i/20*w,y0+p*.92+wob(i/20*w)+k])
   line(edge(0),'rgba(29,20,14,.85)',5);line(edge(-5),'rgba(226,212,192,.33)',2.4)}
  for(let i=0;i<430;i++){const x=r()*w,y=r()*h,l=4+r()*15;tile(w,h,x,y,16,()=>line([[0,-l/2],[(r()-.5)*4,l/2]],'rgba(26,18,13,.62)',1+r()*1.7))}
 })
 // 桜など滑らかな樹皮。横向きの皮目と白い地衣
 into('cherry','#75675b',(w,h)=>{
  for(let i=0;i<420;i++){const x=r()*w,y=r()*h,a=12+r()*50,b=5+r()*22,f=pick(['rgba(54,44,37,.22)','rgba(150,136,122,.2)','rgba(92,76,64,.25)','rgba(120,96,80,.2)']);tile(w,h,x,y,60,()=>{c.beginPath();c.ellipse(0,0,a,b,(r()-.5)*.5,0,TAU);c.fillStyle=f;c.fill()})}
  for(let i=0;i<330;i++){const x=r()*w,y=r()*h,l=5+r()*22;tile(w,h,x,y,26,()=>line([[-l,(r()-.5)*2],[l,0]],pick(['rgba(42,32,26,.6)','rgba(176,160,142,.42)','rgba(58,44,36,.5)']),1.2+r()*2.2))}
  for(let i=0;i<24;i++){const x=r()*w,y=r()*h,l=30+r()*110;tile(w,h,x,y,80,()=>line([[0,-l/2],[(r()-.5)*16,0],[(r()-.5)*9,l/2]],'rgba(30,22,17,.7)',2+r()*2.6))}
 })
 // 皮をはいだばかりの橙色の材。白太と赤身の筋、残った甘皮
 into('strip','#c79f73',(w,h)=>{
  for(let i=0;i<560;i++){const x=r()*w,y=r()*h,l=60+r()*300,f=pick(['rgba(150,96,54,.26)','rgba(238,206,160,.38)','rgba(112,72,44,.2)','rgba(214,150,92,.32)','rgba(146,112,82,.26)']),k=1+r()*5;tile(w,h,x,y,190,()=>line([[0,-l/2],[(r()-.5)*6,0],[0,l/2]],f,k))}
  for(let i=0;i<46;i++){const x=r()*w,y=r()*h,l=26+r()*120,k=2+r()*8;tile(w,h,x,y,90,()=>line([[0,-l/2],[(r()-.5)*6,0],[0,l/2]],'rgba(84,56,38,.42)',k))}
  for(let i=0;i<12;i++){const x=r()*w,y=r()*h,l=120+r()*260;tile(w,h,x,y,200,()=>line([[0,-l/2],[(r()-.5)*5,0],[0,l/2]],'rgba(52,33,22,.8)',1.5+r()*1.4))}
  for(let i=0;i<4;i++){const x=40+r()*(w-80),y=80+r()*(h-160);c.beginPath();c.ellipse(x,y,9,15,0,0,TAU);c.fillStyle='#7a4d30';c.fill();for(let j=1;j<5;j++){c.beginPath();c.ellipse(x,y,9+j*5,15+j*9,0,0,TAU);c.strokeStyle='rgba(134,86,50,.4)';c.lineWidth=1.5;c.stroke()}}
 })
 // 大屋根リングの集成材。ひき板4枚、柾目と板目、雨だれの染み
 into('sawn','#d9b48b',(w,h)=>{
  for(let k=0;k<4;k++){const y0=k*h/4,H=h/4;c.save();c.beginPath();c.rect(-6,y0-(k?0:6),w+12,H+(k===3?6:0));c.clip();c.fillStyle=pick(['#dcb890','#d4ab7f','#e2c19b','#cfa67a']);c.fillRect(-6,y0-6,w+12,H+12)
   const cx=w*(.2+.6*r()),bow=r()>.45
   for(let i=0;i<24;i++){const y=y0+r()*H,l=pick(['rgba(158,104,62,.3)','rgba(246,224,190,.4)','rgba(142,88,50,.2)']),k2=.8+r()*2;if(bow&&i<13){c.beginPath();c.ellipse(cx,y0+H/2,30+i*24,4+i*4.4,0,0,TAU);c.strokeStyle='rgba(152,98,58,.34)';c.lineWidth=1.5;c.stroke()}else line([[-6,y],[w*.3,y+(r()-.5)*5],[w*.7,y+(r()-.5)*5],[w+6,y]],l,k2)}
   if(r()>.3){const x=30+r()*(w-60),y=y0+H*(.25+.5*r());c.beginPath();c.ellipse(x,y,8+r()*5,6+r()*3,0,0,TAU);c.fillStyle='#8d5a38';c.fill();c.strokeStyle='rgba(120,74,44,.6)';c.lineWidth=2;c.stroke()}
   c.restore();line([[-6,y0],[w+6,y0]],'rgba(92,60,36,.55)',1.6)}
  for(let i=0;i<9;i++){const x=w*(.1+.8*r());line([[x,0],[x+(r()-.5)*10,h*(.2+.6*r())]],'rgba(126,60,30,.2)',5+r()*11)}
 })
 // 船で使われた古い角材
 into('ship','#6f6356',(w,h)=>{
  for(let i=0;i<360;i++){const x=r()*w,y=r()*h,l=60+r()*260,f=pick(['rgba(40,34,29,.3)','rgba(170,158,142,.24)','rgba(60,50,42,.34)','rgba(134,116,98,.28)']),k=1+r()*4.4;tile(w,h,x,y,190,()=>line([[0,-l/2],[(r()-.5)*5,0],[0,l/2]],f,k))}
  for(let i=0;i<7;i++){const x=r()*w,y=r()*h,l=140+r()*330;tile(w,h,x,y,250,()=>line([[0,-l/2],[(r()-.5)*6,0],[(r()-.5)*4,l/2]],'rgba(18,14,11,.9)',2+r()*2.6))}
  for(const [x,y]of [[130,150],[370,330]])for(let j=0;j<5;j++){c.beginPath();c.ellipse(x,y,10+j*9,20+j*17,0,0,TAU);c.strokeStyle=j?'rgba(34,27,22,.36)':'#2f2721';c.lineWidth=j?2:12;c.stroke()}
 })
 // 切り口。年輪と放射状の割れ
 const rings=(k,base,ring,core)=>into(k,base,(w,h)=>{const x=w/2,y=h/2,R=w/2
  for(let i=0;i<34;i++){const a=R*(i+.6)/33;c.beginPath();c.ellipse(x+(33-i)*.35,y+(33-i)*.22,a,a*(.96+.03*r()),0,0,TAU);c.strokeStyle=ring;c.lineWidth=.8+r()*1.8;c.stroke()}
  c.beginPath();c.ellipse(x+8,y+6,R*.5,R*.48,0,0,TAU);c.fillStyle=core;c.fill()
  for(let i=0;i<11;i++){const g=r()*TAU,a=R*(.08+.3*r()),b=R*(.45+.5*r()),m=(a+b)/2;line([[x+a*Math.cos(g),y+a*Math.sin(g)],[x+m*Math.cos(g+.05),y+m*Math.sin(g+.05)],[x+b*Math.cos(g),y+b*Math.sin(g)]],'rgba(44,30,20,.7)',1+r()*2.4)}
  c.beginPath();c.ellipse(x,y,R*.985,R*.985,0,0,TAU);c.strokeStyle='rgba(52,38,28,.75)';c.lineWidth=R*.05;c.stroke()})
 rings('pale','#dcc4a0','rgba(140,100,64,.34)','rgba(186,130,84,.26)');rings('dull','#a49a8d','rgba(78,68,58,.4)','rgba(98,84,72,.28)');rings('fresh','#d99d5c','rgba(150,86,38,.42)','rgba(176,92,36,.3)')
 // 集成材の木口
 into('ends','#bd9a76',(w,h)=>{for(let k=0;k<4;k++){const y0=k*h/4,H=h/4,cx=w*(.1+.8*r()),cy=y0+H*(r()>.5?1.7:-.7);c.save();c.beginPath();c.rect(-6,y0,w+12,H);c.clip();c.fillStyle=pick(['#bf9c78','#ae8b68','#c9a885','#a88668']);c.fillRect(-6,y0,w+12,H);for(let i=1;i<20;i++){c.beginPath();c.ellipse(cx,cy,i*9,i*8.4,0,0,TAU);c.strokeStyle='rgba(96,64,40,.4)';c.lineWidth=1.7;c.stroke()}c.restore();line([[-6,y0],[w+6,y0]],'rgba(60,40,26,.7)',1.6)}
  for(let i=0;i<6;i++){const x=r()*w,y=r()*h;line([[x,y],[x+(r()-.5)*10,y+20+r()*36]],'rgba(38,26,18,.72)',1.4)}})
 // 屋根の梁。米松の赤みのある柾目
 into('beam','#b27a55',(w,h)=>{for(let i=0;i<190;i++){const y=r()*h,f=pick(['rgba(142,82,44,.26)','rgba(238,190,140,.28)','rgba(116,62,32,.18)','rgba(212,140,88,.3)']);line([[-6,y],[w*.35,y+(r()-.5)*7],[w*.7,y+(r()-.5)*7],[w+6,y]],f,.8+r()*2.6)}
  for(let i=0;i<4;i++){const x=40+r()*(w-80),y=30+r()*(h-60);c.beginPath();c.ellipse(x,y,9,6,0,0,TAU);c.fillStyle='#74412a';c.fill();for(let j=1;j<4;j++){c.beginPath();c.ellipse(x,y,9+j*12,6+j*4,0,0,TAU);c.strokeStyle='rgba(122,70,38,.36)';c.lineWidth=1.6;c.stroke()}}})
 // 野地の構造用合板。板目と、釘が抜けた列
 into('ply','#a98a68',(w,h)=>{for(let i=0;i<110;i++){const y=r()*h;line([[-6,y],[w*.25,y+(r()-.5)*26],[w*.55,y+(r()-.5)*26],[w*.8,y+(r()-.5)*20],[w+6,y]],pick(['rgba(140,88,46,.26)','rgba(236,204,158,.3)','rgba(118,72,38,.18)']),1+r()*4)}
  for(let i=0;i<5;i++){const x=r()*w,y=r()*h;c.beginPath();c.ellipse(x,y,8,5,0,0,TAU);c.fillStyle='#7f4f2e';c.fill()}
  for(const x of [w*.25,w*.5,w*.75])for(let i=0;i<9;i++)for(const d of [-4,4]){c.fillStyle='rgba(38,24,15,.85)';c.fillRect(x+d+(r()-.5)*3,h*(i+.5)/9+(r()-.5)*4,2.6,2.6)}
  line([[-6,1],[w+6,1]],'rgba(56,36,22,.8)',3);line([[1,-6],[1,h+6]],'rgba(56,36,22,.8)',3)})
}
// 頂点を共有する面の集まり
export function timber([X,Z,dx,dz],cells=wood){
 const pos=[],nor=[],uv=[],col=[],idx=[]
 const world=(u,y,v)=>[X+dx*u-dz*v,y,Z+dz*u+dx*v]
 function add(p,n,s,t,c){const i=pos.length/3;pos.push(...world(...p));nor.push(dx*n[0]-dz*n[2],n[1],dz*n[0]+dx*n[2]);uv.push(s/size,1-t/size);col.push(...c);return i}
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)}
 // 格子の面。at(j,i) が点、s(i)・t(j) が模様の実寸座標（m）。一周する面は wrap。
 function skin(rows,cols,at,{tex,s,t,hue,wrap=false,out=1}){
  const p=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>at(j,wrap?i%cols:i)))
  const N=(j,i)=>{const l=wrap?(i-1+cols)%cols:Math.max(0,i-1),r=wrap?(i+1)%cols:Math.min(cols,i+1),a=sub(p[j][r],p[j][l]),b=sub(p[Math.min(rows,j+1)][i],p[Math.max(0,j-1)][i]);return unit(cross(b,a)).map(x=>x*out)}
  const c=cells[tex],seen=new Map(),ns=p.map((_,j)=>p[j].map((_,i)=>N(j,wrap?i%cols:i)))
  const vert=(j,i,a,b)=>{const k=((j*4096+i)*64+(a&7)*8)+(b&7);let v=seen.get(k);if(v===undefined){const x=s(i)/c[4]-a,y=t(j)/c[5]-b;v=add(p[j][i],ns[j][i],c[0]+c[2]*Math.min(1,Math.max(0,x)),c[1]+c[3]*(1-Math.min(1,Math.max(0,y))),hue(j,i));seen.set(k,v)}return v}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=Math.floor((s(i)+s(i+1))/2/c[4]),b=Math.floor((t(j)+t(j+1))/2/c[5]),q=[vert(j,i,a,b),vert(j,i+1,a,b),vert(j+1,i+1,a,b),vert(j+1,i,a,b)]
   if(out>0)idx.push(q[0],q[2],q[1],q[0],q[3],q[2]);else idx.push(q[0],q[1],q[2],q[0],q[2],q[3])
  }
 }
 // 切り口。輪の内側を扇で埋める
 function cut(ring,normal,tex,hue,lift=0){
  const c=cells[tex],m=ring.reduce((a,p)=>a.map((x,i)=>x+p[i]/ring.length),[0,0,0]).map((x,i)=>x+normal[i]*lift)
  const e=unit(cross(normal,Math.abs(normal[1])>.8?[1,0,0]:[0,1,0])),f=cross(normal,e),R=Math.max(...ring.map(p=>Math.hypot(...sub(p,m))))||1
  const tx=p=>{const d=sub(p,m);return [c[0]+c[2]*(.5+.5*(d[0]*e[0]+d[1]*e[1]+d[2]*e[2])/R),c[1]+c[3]*(.5+.5*(d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/R)]}
  const o=add(m,normal,...tx(m),hue),v=ring.map(p=>add(p,normal,...tx(p),hue)),n=ring.length
  for(let i=0;i<n;i++){const [a,b]=[v[i],v[(i+1)%n]],w=cross(sub(ring[i],m),sub(ring[(i+1)%n],m)),up=w[0]*normal[0]+w[1]*normal[1]+w[2]*normal[2]>0;idx.push(o,up?a:b,up?b:a)}
 }
 // 四角い面。模様は実寸で切り出す
 function face(q,normal,tex,hue,{at=[0,0],turn=false,fit=null}={}){
  const c=cells[tex],L=Math.hypot(...sub(q[1],q[0])),H=Math.hypot(...sub(q[3],q[0])),W=fit?fit[0]:(turn?H:L)/c[4],V=fit?fit[1]:(turn?L:H)/c[5],w=Math.min(1,W),h=Math.min(1,V),x=at[0]*(1-w),y=at[1]*(1-h)
  const t=turn?[[x,y],[x,y+h],[x+w,y+h],[x+w,y]]:[[x,y+h],[x+w,y+h],[x+w,y],[x,y]],k=Array.isArray(hue[0])?hue:[hue,hue,hue,hue]
  const v=q.map((p,i)=>add(p,normal,c[0]+c[2]*t[i][0],c[1]+c[3]*t[i][1],k[i])),n=cross(sub(q[1],q[0]),sub(q[3],q[0])),up=n[0]*normal[0]+n[1]*normal[1]+n[2]*normal[2]>0
  if(up)idx.push(v[0],v[1],v[2],v[0],v[2],v[3]);else idx.push(v[0],v[2],v[1],v[0],v[3],v[2])
 }
 // 平らな多角形。st は各点の模様の位置（0〜1）
 function plate(points,normal,tex,st,hue){const c=cells[tex],v=points.map((p,i)=>add(p,normal,c[0]+c[2]*st[i][0],c[1]+c[3]*st[i][1],hue));for(let i=1;i+1<v.length;i++){const w=cross(sub(points[i],points[0]),sub(points[i+1],points[0])),up=w[0]*normal[0]+w[1]*normal[1]+w[2]*normal[2]>0;idx.push(v[0],up?v[i]:v[i+1],up?v[i+1]:v[i])}}
 // 角材。中心、長さ方向 a（水平の角度）、長さL・幅W・高さ y〜Y。面ごとに模様の位置を変える
 function block([u,v],a,L,W,y,Y,{tex='sawn',end='ends',hue=rgb(0xffffff),endHue=hue,seed=1,turn=false,bevel=.004}={}){
  const e=[Math.cos(a),0,Math.sin(a)],f=[-Math.sin(a),0,Math.cos(a)],p=(l,w,h)=>[u+e[0]*l+f[0]*w,h,v+e[2]*l+f[2]*w],l=L/2,w=W/2,k=i=>noise(seed*13.7+i*3.1),b=bevel
  const tone=(i,h=hue)=>h.map(x=>x*(.93+.13*k(i+9))),at=i=>[k(i),k(i+20)]
  for(const s of [-1,1]){
   face(s>0?[p(l-b,w,y+b),p(-l+b,w,y+b),p(-l+b,w,Y-b),p(l-b,w,Y-b)]:[p(-l+b,-w,y+b),p(l-b,-w,y+b),p(l-b,-w,Y-b),p(-l+b,-w,Y-b)],f.map(x=>x*s),tex,tone(s+2),{at:at(s+2),turn})
   face(s>0?[p(l,-w+b,y+b),p(l,w-b,y+b),p(l,w-b,Y-b),p(l,-w+b,Y-b)]:[p(-l,w-b,y+b),p(-l,-w+b,y+b),p(-l,-w+b,Y-b),p(-l,w-b,Y-b)],e.map(x=>x*s),end,tone(s+5,endHue),{at:at(s+5)})
   const h=s>0?Y:y;face([p(-l+b,-w+b,h),p(l-b,-w+b,h),p(l-b,w-b,h),p(-l+b,w-b,h)],[0,s,0],tex,tone(s+8),{at:at(s+8),turn})
   // 面取り
   const d=hue.map(x=>x*.82);for(const t of [-1,1]){const n=unit([f[0]*s,t,f[2]*s]),H=t>0?Y:y;face([p(-l+b,s*w,H-t*b),p(l-b,s*w,H-t*b),p(l-b,s*(w-b),H),p(-l+b,s*(w-b),H)],n,tex,d,{fit:[.5,.02]});const m=unit([e[0]*t+f[0]*s,0,e[2]*t+f[2]*s]);face([p(t*(l-b),s*w,y+b),p(t*l,s*(w-b),y+b),p(t*l,s*(w-b),Y-b),p(t*(l-b),s*w,Y-b)],m,tex,d,{fit:[.02,.8]})
    const g=unit([e[0]*s,t,e[2]*s]);face([p(s*l,-w+b,H-t*b),p(s*l,w-b,H-t*b),p(s*(l-b),w-b,H),p(s*(l-b),-w+b,H)],g,end,d,{fit:[.5,.02]})}
  }
 }
 function mesh(name,mat){
  const g=new T.BufferGeometry(),n=pos.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(nor,x=>Math.round(x*127)),3,true));g.setAttribute('uv',new T.BufferAttribute(Uint16Array.from(uv,x=>Math.round(Math.min(1,Math.max(0,x))*65535)),2,true))
  g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(col,x=>Math.round(Math.min(1,Math.max(0,x))*255)),3,true));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(idx):new Uint16Array(idx),1));g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name=name;return m
 }
 return {world,cells,add,tri:(...v)=>idx.push(...v),skin,cut,face,plate,block,mesh,cross,sub,unit,count:()=>idx.length/3}
}
// 木の材質。模様の明暗を凹凸として法線へ返し、金物の艶は付けない
// 会場の光は地面に近い面を一律に暗くする。地面そのものを敷く時は floor を真にして戻す
export function woodMaterial(light,tex,relief=.011,extra='',tone=[.72,.82],floor=false){
 const mat=light.material(10,tex,[1,1,1],true)
 if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('metal*(kind==10?1.56:.87)','metal*0.').replace('      base*=printLayer.rgb;',`      printLayer.rgb/=max(printLayer.a,.4);
${floor?'      occ/=.63+.37*smoothstep(.0,.43,P.y);\n':''}      base*=printLayer.rgb;
      base=mix(vec3(dot(base,vec3(.3,.59,.11))),base,${tone[0].toFixed(3)})*${tone[1].toFixed(3)};
      {
        float grainHeight=dot(printLayer.rgb,vec3(.3,.59,.11))*${relief.toFixed(4)}*(1.-smoothstep(5.,16.,dist));
        vec2 slope=vec2(dFdx(grainHeight),dFdy(grainHeight));
        vec3 px=dFdx(P),py=dFdy(P),r1=cross(py,n),r2=cross(n,px);
        float det=dot(px,r1);
        vec3 bent=abs(det)*n-sign(det)*(slope.x*r1+slope.y*r2);
        if(dot(bent,bent)>1e-20)n=normalize(mix(n,normalize(bent),.86));
      }`).replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',extra+'\n  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);')
 return mat
}
// 見える時だけ一度描き、転送後に下絵を手放す。携帯では半分の解像度にする
export function printWood(meshes,draw=woodAtlas){
 const tex=meshes[0].material.uniforms.tex.value,small=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,k=small?.5:1
 for(const m of meshes){
  m.onBeforeRender=(_r,_s,_c,_g,mat)=>{
   if(mat!==m.material||tex.image)return
   const paper=document.createElement('canvas');paper.width=paper.height=size*k
   const c=paper.getContext('2d');c.scale(k,k);draw(c);tex.image=paper;tex.anisotropy=8;fixedPrint(tex);tex.needsUpdate=true
  }
  m.userData.paint=[size,size,draw]
 }
 meshes[0].material.addEventListener('dispose',()=>tex.dispose())
}
