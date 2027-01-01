// P08 館内の印刷と画面。単位はm、各版の左上が原点。会期写真の図柄と文字を描き起こし、写真は貼らない。
// 読めない解説文は行の長さと濃淡だけを残し、文章を作らない。画面は独自の静止画。
import {pen as inkPen} from './outline-pen.js'
import letters from './inside-type.js'
const tau=Math.PI*2
const cream='#f0d6a0',ink='#17151c',red='#a81f2b',green='#2f9a58',blue='#2c50a8',orange='#e39a45',gold='#ecc77e',ochre='#efa94b'
const sans='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif',mincho='"Times New Roman",serif',hand='"Bradley Hand","Segoe Print","Comic Sans MS",cursive'
export function atlas(scale=1){
 const size=2048*scale,pages=[],parts={},all=[]
 // 版ごとの画素密度(px/m)を変え、文字の多い版を細かくする。
 function plate(name,w,h,density,paint){
  const W=Math.ceil(w*density),H=Math.ceil(h*density)
  if(W>2044||H>2044||parts[name])throw Error('版を確認してください '+name)
  all.push({W,H,density,w,h,paint,part:parts[name]={w,h}})
 }
 // 背の高い順に棚へ詰める。
 function pack(){
  for(const o of [...all].sort((a,b)=>b.H-a.H||b.W-a.W)){
   let row
   for(const p of pages)if(row=p.rows.find(r=>r.h>=o.H&&r.x+o.W+4<=2048)){row.page=p;break}
   if(!row){
    let p=pages.find(p=>p.y+o.H+4<=2048)
    if(!p)pages.push(p={y:0,rows:[],list:[]})
    p.rows.push(row={x:0,y:p.y,h:o.H,page:p});p.y+=o.H+4
   }
   o.x=row.x+2;o.y=row.y+2;row.x+=o.W+4;row.page.list.push(o)
   o.part.page=pages.indexOf(row.page);o.part.uv=[(o.x+.5)/2048,(o.y+.5)/2048,(o.x+o.W-.5)/2048,(o.y+o.H-.5)/2048]
  }
 }
 function paint(i){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size
  const c=inkPen(canvas.getContext('2d'),letters)
  for(const p of pages[i].list){
   c.save();c.scale(scale,scale);c.translate(p.x,p.y);c.beginPath();c.rect(0,0,p.W,p.H);c.clip()
   c.scale(p.density,p.density);p.paint(brush(c),p.w,p.h);c.restore()
  }
  return canvas
 }
 return {plate,pack,paint,parts,pages}
}
function brush(c){
 let seed=771
 const rnd=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const pen=(f,s,w=.01)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 const disk=(x,y,r,f,s,w)=>{c.beginPath();c.arc(x,y,r,0,tau);pen(f,s,w)}
 const path=(pts,f,s,w,close=true)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();pen(f,s,w)}
 const grad=(x,y,u,v,...k)=>{const g=c.createLinearGradient(x,y,u,v);k.forEach((e,i)=>g.addColorStop(i/(k.length-1),e));return g}
 // h は文字の高さ(m)。小さいフォント指定で丸められないよう100倍で組んで縮める。
 function text(t,x,y,h,f=ink,{align='left',weight=700,font=sans,width}={}){
  c.save();c.translate(x,y);c.scale(h/100,h/100);c.font=weight+' 100px '+font
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=f
  if(width){const w=c.measureText(t).width*h/100;c.scale(width/w,1)}
  c.fillText(t,0,0);c.restore()
 }
 // 未読の解説。行の長さと段落の間隔だけを写す。
 function lines(x,y,w,h,n,f='rgba(235,235,238,.8)',gaps=[]){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
  const s=h/n
  for(let i=0;i<n;i++)if(!gaps.includes(i)){
   let u=x;const end=x+w*(gaps.includes(i+1)?.42+.4*rnd():.93+.07*rnd())
   while(u<end){const k=Math.min(end-u,s*(.6+2.6*rnd()));void[u,y+i*s+s*.24,k,s*.46,f];u+=k+s*.3}
  }
 }
 function flower(x,y,r,petal,heart='#1b1a22',n=11,ring='#f5e6c4'){
  for(let i=0;i<n;i++){
   const a=i*tau/n,p=r*Math.sin(Math.PI/n)*1.12
   c.beginPath();c.ellipse(x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*.3,p*.92,a,0,tau);pen(petal,ink,r*.045)
  }
  disk(x,y,r*.6,petal);disk(x,y,r*.55,ring,ink,r*.035)
  for(let i=0;i<20;i++)disk(x+Math.cos(i*tau/20)*r*.46,y+Math.sin(i*tau/20)*r*.46,r*.03,ink)
  disk(x,y,r*.36,heart)
 }
 function star(x,y,r,f=blue){for(let i=0;i<18;i++){const a=i*tau/18;c.beginPath();c.ellipse(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.38,r*.07,a,0,tau);pen(null,f,r*.05)}disk(x,y,r*.22,f)}
 function leaf(x,y,l,a){
  c.save();c.translate(x,y);c.rotate(a)
  for(const [k,f] of [[1,red],[.8,ink],[.72,green]]){c.beginPath();c.moveTo(l*(1-k)*.5,0);c.quadraticCurveTo(l*.5,-l*.42*k,l*(.5+k*.5),0);c.quadraticCurveTo(l*.5,l*.42*k,l*(1-k)*.5,0);pen(f,ink,l*.012)}
  path([[l*.16,0],[l*.84,0]],null,ink,l*.014,false)
  for(let i=1;i<6;i++)for(const s of [-1,1])path([[l*(.14+i*.11),0],[l*(.2+i*.11),s*l*.12]],null,ink,l*.008,false)
  c.restore()
 }
 // 尾の細い滴形。大きいものは内側に花と点列を重ねる。
 const tear=k=>{
  c.beginPath();c.moveTo(1.62*k+.0*(1-k),.98*k)
  c.bezierCurveTo(1.12*k,.62*k,1.12*k,-.92*k,0,-k);c.bezierCurveTo(-.62*k,-k,-k,-.56*k,-k,0)
  c.bezierCurveTo(-k,.62*k,-.5*k,k,.02*k,k);c.bezierCurveTo(.62*k,k,.92*k,.7*k,1.62*k,.98*k);c.closePath()
 }
 const edge=(k,t)=>{
  const b=(p,q,r,s,u)=>{const v=1-u;return v*v*v*p+3*v*v*u*q+3*v*u*u*r+u*u*u*s}
  const seg=[[1.62,.98,1.12,.62,1.12,-.92,0,-1],[0,-1,-.62,-1,-1,-.56,-1,0],[-1,0,-1,.62,-.5,1,.02,1],[.02,1,.62,1,.92,.7,1.62,.98]],i=Math.min(3,Math.floor(t*4)),u=t*4-i,s=seg[i]
  return [k*b(s[0],s[2],s[4],s[6],u),k*b(s[1],s[3],s[5],s[7],u)]
 }
 function paisley(x,y,s,a,style=0,mirror=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*mirror,s)
  if(style===2){ // 小さい滴
   tear(1);pen(red,ink,.03);tear(.74);pen(green,ink,.03);tear(.44);pen(ink);tear(.3);pen(red)
   for(let i=0;i<46;i++){const [u,v]=edge(1.12,i/46);disk(u,v,.018,ink)}
  }else if(style===3){tear(1);pen(orange);tear(.72);pen('#d5dcae');for(let i=0;i<46;i++){const [u,v]=edge(1.14,i/46);disk(u,v,.018,ink)}}
  else{
   const black=style===1
   if(black)for(let i=0;i<64;i++){const [u,v]=edge(1.06,i/64);disk(u,v,.06,green)}
   tear(1);pen(black?gold:green,ink,.016)
   if(!black)for(let i=0;i<88;i++){const p=edge(1,i/88),q=edge(.93,i/88);path([p,q],null,ink,.008,false)}
   tear(.92);pen(black?blue:red,ink,.012)
   for(let i=0;i<(black?40:80);i++){const [u,v]=edge(.855,i/(black?40:80));disk(u,v,black?.036:.011,black?(i%2?gold:red):'#fbf0d8')}
   tear(.79);pen(black?orange:orange,ink,.012);tear(.68);pen(black?red:'#f1f0e2',ink,.03)
   for(let i=0;i<52;i++){const [u,v]=edge(.735,i/52);disk(u,v,.023,ink)}
   tear(.6);pen(black?'#1c1920':blue,ink,.012)
   flower(-.16,-.08,.27,black?blue:green,red,12)
   for(const [u,v,r,k] of [[.26,.12,.12,orange],[.16,.36,.1,red],[-.12,.39,.09,ochre],[.46,.4,.07,red]])flower(u,v,r,k,red,9)
  }
  c.restore()
 }
 // 尾が巻く大柄。円を中心線に沿って重ね、外側から順に内側へ縮める。
 const spine=[[0,0,1],[.35,.2,.98],[.72,.55,.85],[.98,.98,.64],[1,1.4,.46],[.82,1.72,.3],[.55,1.8,.17],[.3,1.68,.05]],curl=[]
 for(let i=0;i<spine.length-1;i++)for(let j=0;j<12;j++){const t=j/12;curl.push(spine[i].map((v,k)=>v+(spine[i+1][k]-v)*t))}
 const rims={}
 function rim(o,gap){ // 外形からoだけ外の点を等間隔に拾う
  if(rims[o])return rims[o]
  const out=[]
  for(const [x,y,r] of curl)if(r+o>.02)for(let j=0;j<40;j++){const a=j*tau/40,u=x+cosine(a)*(r+o),v=y+Math.sin(a)*(r+o);if(curl.every(([p,q,k])=>Math.hypot(u-p,v-q)>k+o-.012)&&out.every(([p,q])=>Math.hypot(u-p,v-q)>gap))out.push([u,v])}
  return rims[o]=out
 }
 const cosine=Math.cos
 function boteh(x,y,s,a=0,mirror=1,kind=0){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*mirror,s)
  const fillIn=(o,f)=>{for(const [u,v,r] of curl)if(r-o>.004)disk(u,v,r-o,f)}
  for(const [u,v] of rim(.06,.12))disk(u,v,.066,kind?blue:green)
  fillIn(-.02,ink);fillIn(0,'#e3ad5b');fillIn(.07,ink);fillIn(.085,kind?'#7e2128':'#2b4699')
  for(const [u,v] of rim(-.165,.155)){disk(u,v,.052,'#f0dfb4');disk(u,v,.026,red)}
  fillIn(.245,ink);fillIn(.265,'#f2e8cf');fillIn(.31,ink);for(const [u,v] of rim(-.335,.07))disk(u,v,.014,'#f2e8cf')
  fillIn(.36,'#cf8a3c');fillIn(.41,kind?'#a32a30':'#1a171d')
  if(kind){leaf(.02,.42,.72,-1.25);leaf(.05,.42,.62,-.55);leaf(-.02,.4,.6,-2.05);for(const [u,v] of [[.42,-.12],[.5,.18],[.62,.48]]){c.beginPath();for(let i=0;i<26;i++){const t=i/26*5,q=.12-.018*t;c.lineTo(u+Math.cos(t)*q,v+Math.sin(t)*q)}pen(null,gold,.03)}}
  else{
   disk(-.12,0,.46,'#efe2c4');for(let i=0;i<26;i++)disk(-.12+Math.cos(i*tau/26)*.42,Math.sin(i*tau/26)*.42,.02,ink)
   disk(-.12,0,.375,'#a9232c');disk(-.12,0,.3,'#efe2c4');disk(-.12,0,.265,'#2b4699');flower(-.12,0,.2,'#f3ead2',red,7)
   for(const [u,v,q,k] of [[.42,-.16,.15,'#e8d9b5'],[.3,.42,.15,'#d9c34e'],[.66,.28,.13,'#3b57a8'],[.72,.66,.15,'#e6dcc6'],[.98,.92,.1,'#d9c34e'],[1.0,1.2,.075,'#c64a3a']])flower(u,v,q,k,red,7)
  }
  c.restore()
 }
 // 点列を滑らかに閉じた形で塗る。
 function smooth(pts,f,s,w){c.beginPath();const n=pts.length,m=i=>{const p=pts[i%n],q=pts[(i+1)%n];return [(p[0]+q[0])/2,(p[1]+q[1])/2]};c.moveTo(...m(n-1));pts.forEach((p,i)=>c.quadraticCurveTo(...p,...m(i)));c.closePath();pen(f,s,w)}
 // 街路図。傾いた街区と太い道路。
 function streets(x,y,w,h){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(x,y,w,h,'#e5e9f0');c.translate(x+w/2,y+h/2);c.rotate(-.34)
  const R=Math.hypot(w,h)/2+.2,q=.17;for(let i=-Math.ceil(R/q);i<R/q;i++)for(let j=-Math.ceil(R/q);j<R/q;j++){const k=rnd(),u=i*q+(j%3?0:.03),v=j*q*.8;if(k<.34)path([[u,v],[u+q*(.6+.25*rnd()),v+.01],[u+q*(.62+.2*rnd()),v+q*.6],[u+.01,v+q*(.45+.2*rnd())]],k<.12?'#a9bddb':'#c4d1e5');else if(k<.6)path([[u,v+q*.35],[u+q,v+q*.35+(rnd()-.5)*.05]],null,'#c5cedc',.007,false)}
  for(let i=0;i<6;i++){let u=-R,v=(rnd()-.5)*2*R;const pts=[[u,v]];while(u<R)pts.push([u+=.2+rnd()*.3,v+=(rnd()-.5)*.3]);path(i%2?pts:pts.map(([a,b])=>[b,a]),null,i<3?'#4c6aa9':'#aebbd0',i<3?.017:.024,false)}
  c.restore()
 }
 function swirl(x,y,s,f=blue,mirror=1){
  c.save();c.translate(x,y);c.scale(s*mirror,s)
  for(const [w,k] of [[.42,ink],[.36,f],[.12,'#f3e4c0']]){c.beginPath();for(let i=0;i<=44;i++){const t=i/44*5.4,r=1-.15*t;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.lineCap='round';pen(null,k,w)}
  for(let i=0;i<34;i++){const t=i/34*5.2,r=1.34-.13*t;disk(Math.cos(t)*r,Math.sin(t)*r,.055,ink)}
  c.restore()
 }
 // 星座のように点を線で結ぶ図柄
 function net(pts,links,w=.012){
  const k=[ink,'#2a7f86',red,ochre]
  links.forEach(([a,b],i)=>path([pts[a],pts[b]],null,k[i%4],w,false));pts.forEach(([x,y])=>disk(x,y,w*1.9,ink))
 }
 const waves=(x,y,s,f=blue)=>{for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=16;i++)c.lineTo(x+i*s/16,y+j*s*.2+Math.sin(i*1.35)*s*.045);pen(null,f,s*.04)}}
 // 巻貝の標章。羽根状の殻と中心の渦。
 // 国の観光標章。濃紺の渦と、赤・黄・緑・青へ移る羽根。
 function shell(x,y,s){
  const ramp=[[200,72,48],[217,140,62],[213,196,96],[146,178,96],[76,154,116],[48,152,156],[46,140,190],[44,108,178],[42,78,154],[38,56,124]],n=30
  const at=(a,q)=>[x+s*(Math.cos(a)*q+.0),y+s*(Math.sin(a)*q+.02)]
  for(let i=0;i<n;i++){
   const t=i/(n-1),a=-.86-t*5.2,R=1-.36*Math.max(0,t-.45)/.55,I=t<.18?R-.07-t*1.75:R-.385-(t-.18)*.2,g=.2
   const v=t*(ramp.length-1),m=Math.min(ramp.length-2,Math.floor(v)),k='rgb('+ramp[m].map((e,c)=>Math.round(e+(ramp[m+1][c]-e)*(v-m))).join(',')+')'
   c.beginPath();c.moveTo(...at(a+.3,R));c.quadraticCurveTo(...at(a+.12,R*.99),...at(a+.02,I));c.lineTo(...at(a+.02-g*.86,I));c.quadraticCurveTo(...at(a-.06,R*.82),...at(a+.3,R));c.closePath();pen(k)
  }
  disk(x+s*.12,y,s*.4,'#26397f')
  c.beginPath();for(let i=0;i<60;i++){const t=i/59,a=.9+t*8.4,q=.4*(1-t*.86);c.lineTo(x+s*(.12+Math.cos(a)*q),y+s*Math.sin(a)*q)}c.lineCap='round';pen(null,'#eef4f2',s*.055)
 }
 function brand(x,y,s,f='#1f2838'){shell(x,y,s);text('MOZAMBIQUE',x,y+s*1.42,s*.42,f,{align:'center',weight:400,font:mincho,width:s*2.6})}
 // EXPO 2025 OSAKA の線画の標章。中央が低い左右対称の網。
 function mesh(x,y,s,f=ink){
  const a=[[-1,-.5],[-.72,-.86],[-.5,-.42],[-.86,.02],[-.6,.42],[-.3,.02],[-.14,.38],[0,.1]],p=[...a,...a.slice(0,7).map(([u,v])=>[-u,v])].map(([u,v])=>[x+u*s,y+v*s])
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])<s*.66)path([p[i],p[j]],null,f,s*.014,false)
  p.forEach(q=>disk(...q,s*.026,f))
 }
 function expo(x,y,s,f=ink){
  mesh(x+s*.5,y,s*.44,f);text('MOÇAMBIQUE',x,y+s*.44,s*.15,f,{weight:600,width:s*1.02});text('EXPO 2025 OSAKA',x,y+s*.6,s*.12,f,{weight:500,width:s*1.02})
  text('EMPOWERING LIVES, EDUCATION AND WORK',x,y+s*.72,s*.046,f,{width:s*1.02});text('USING ARTIFICIAL INTELLIGENCE AND ROBOTICS',x,y+s*.785,s*.046,f,{width:s*1.02})
 }
 return {c,rect,pen,disk,path,grad,text,lines,flower,star,leaf,paisley,swirl,net,waves,shell,brand,mesh,expo,rnd,boteh,smooth,streets,cos:Math.cos}
}
// 地図。入口壁の写真を正面化した輪郭(幅・高さとも0～1)。
const country=[[.97,.0],[.93,.02],[.79,.07],[.72,.055],[.62,.1],[.55,.075],[.39,.1],[.33,.12],[.36,.22],[.43,.27],[.46,.34],[.43,.41],[.37,.4],[.36,.33],[.38,.28],[.32,.24],[.2,.26],[.0,.34],[.02,.4],[.19,.43],[.23,.52],[.22,.6],[.17,.65],[.15,.72],[.1,.75],[.12,.85],[.17,.9],[.18,.97],[.25,1],[.29,.985],[.29,.93],[.27,.905],[.49,.87],[.57,.8],[.55,.73],[.49,.66],[.49,.6],[.57,.54],[.72,.48],[.86,.4],[.96,.31],[1,.22],[.98,.12]]
const africa=[[.13,.0],[.36,.02],[.55,.05],[.72,.08],[.8,.2],[.86,.33],[1,.34],[.93,.45],[.8,.58],[.78,.7],[.68,.8],[.62,.93],[.5,1],[.43,.93],[.38,.75],[.4,.6],[.33,.47],[.2,.45],[.06,.42],[0,.28],[.05,.12]]
const fit=(p,x,y,w,h)=>p.map(([a,b])=>[x+a*w,y+b*h])
// 立体で起こす国土の輪郭。地図壁の版と同じ座標(m)。
export const outline=()=>fit(country,3.81,.86,1.3,2)
export function artwork(scale){
 const book=atlas(scale),{plate}=book
 // --- 受付側の隔壁。扉側(d=2.1)が左。写真の正面化で位置を合わせた。
 plate('地図壁',6.45,3.31,300,(b,w,h)=>{
  const {rect,text,flower,leaf,paisley,net,path,disk,waves}=b
  rect(0,0,w,h,cream)
  leaf(.02,.5,.5,-.85);flower(.52,.3,.2,ochre);flower(.92,.2,.19,green,red);flower(1.33,.14,.2,green,red);flower(1.74,.07,.2,red)
  net([[.72,.55],[.86,.82],[1.02,.6],[1.2,.62],[1.42,.42],[1.5,.72],[2.02,.42],[1.62,.98]],[[0,1],[2,3],[3,4],[4,5],[5,6],[5,7]])
  text('モザンビークへようこそ',.252,1.513,.17,'rgba(96,66,30,.45)',{weight:800,width:1.46});text('モザンビークへようこそ',.24,1.5,.17,ink,{weight:800,width:1.46});text('WELCOME TO MOZAMBIQUE',.24,1.69,.075,ink,{width:1.02});text('BEM-VINDO A MOÇAMBIQUE',.24,1.83,.075,ink,{width:1.02})
  flower(.1,2.98,.11,green,red);flower(.36,2.98,.13,red);flower(.66,2.87,.18,green,orange);flower(1.03,2.56,.19,ochre);flower(1.42,2.4,.21,red)
  leaf(1.12,3.2,.44,-2.1);leaf(1.12,3.2,.44,-1.02);paisley(1.86,2.86,.38,-2.55,0);paisley(2.72,3.2,.34,.55,2,-1);flower(3.42,3.24,.15,ochre);flower(3.92,3.27,.14,green,red)
  net([[.64,2.5],[.84,2.62],[.9,2.36],[1.0,2.24],[3.52,2.98],[3.6,3.2],[4.2,3.12],[4.72,3.18],[5.1,3.05]],[[0,1],[1,2],[2,3],[4,5],[6,7],[7,8]])
  path(fit(africa,2.62,1.42,.92,1.06),'#cdb08b','#b1916d',.008);rect(3.26,2.18,.07,.16,red);path([[3.33,2.22],[3.75,2.2]],null,'#927b60',.006,false)
  b.c.save();b.c.beginPath();fit(africa,2.62,1.42,.92,1.06).forEach(([x,y],i)=>i?b.c.lineTo(x,y):b.c.moveTo(x,y));b.c.closePath();b.c.clip()
  for(const q of [[[.0,.3],[.2,.2],[.24,.0]],[[.2,.2],[.42,.26],[.46,.03]],[[.42,.26],[.64,.24],[.66,.07]],[[.64,.24],[.7,.34],[.86,.33]],[[.12,.44],[.16,.28],[.2,.2]],[[.26,.46],[.28,.3],[.42,.26]],[[.34,.47],[.4,.36],[.54,.38],[.64,.24]],[[.54,.38],[.6,.46],[.72,.44],[.7,.34]],[[.72,.44],[.84,.46],[.92,.45]],[[.4,.6],[.52,.6],[.56,.5],[.6,.46]],[[.52,.6],[.62,.64],[.7,.56],[.72,.44]],[[.7,.56],[.8,.58]],[[.38,.74],[.5,.74],[.52,.6]],[[.5,.74],[.6,.72],[.62,.64]],[[.6,.72],[.68,.8]],[[.44,.92],[.5,.82],[.5,.74]],[[.5,.82],[.6,.84],[.66,.8]],[[.06,.4],[.1,.34]],[[.17,.45],[.2,.37]]])path(fit(q,2.62,1.42,.92,1.06),null,'#a98c69',.006,false)
  b.c.restore()
  const m=fit(country,3.81,.86,1.3,2);path(m.map(([x,y])=>[x+.035,y+.05]),'rgba(98,66,38,.35)');path(m,'#aa1826',ink,.075);path(m,'#b01a28')
  for(const p of [[[.36,.22],[.62,.27],[.98,.22]],[[.62,.1],[.62,.27],[.72,.48]],[[.43,.41],[.55,.42],[.72,.48]],[[.22,.6],[.36,.52],[.49,.6]],[[.23,.52],[.36,.52],[.43,.41]],[[.15,.72],[.34,.7],[.55,.73]],[[.34,.7],[.36,.9]]])path(fit(p,3.81,.86,1.3,2),null,'#6f0f19',.009,false)
  disk(4.09,2.77,.034,'#fff','#1f3f80',.012)
  const k={align:'center'}
  text('モザンビーク',4.42,.36,.17,red,{...k,weight:800,width:.86});text('インド洋の真珠',4.42,.56,.125,ink,{...k,weight:300});text('地平線が広がる場所—',3.98,.7,.058);text('そして、空に限界はない!',4.36,.785,.058)
  text('Mozambique',3.72,.9,.11,red,{align:'right'});text('The Pearl of the Indian Ocean',3.72,1.01,.072,ink,{align:'right',weight:400});text('Where horizons expand...',3.4,1.12,.042,ink,{align:'right'});text('...and the sky is the limit!',3.72,1.2,.042,ink,{align:'right'})
  text('Moçambique',5.22,.72,.13,red);text('A Pérola do Oceano Índico',5.22,.86,.085,ink,{weight:400,width:1.08});text('Onde os horizontes se expandem...',5.22,.98,.044);text('...e o céu é o limite!',5.75,1.06,.044)
  for(let i=0;i<12;i++){const x=5.36+(i%6)*.034,y=1.2+(i>5?.08:0);disk(x,y,.011,'#c39c6a');rect(x-.009,y+.012,.018,.05,'#c39c6a')}
  text('34',5.6,1.27,.12,red);text('million',5.77,1.22,.05,red,{weight:500});text('inhabitants',5.77,1.28,.05,red,{weight:500});text('人口－3400万人　Population',5.4,1.38,.045,ink,{weight:500})
  c_pie(b,5.66,1.62);text('大陸域',5.45,1.57,.05,ink,{align:'right'});text('Continental Space',5.45,1.65,.045,ink,{align:'right'});text('海洋域',5.87,1.57,.05,ink,{weight:400});text('Maritime Space',5.87,1.65,.045,ink,{weight:400})
  text('気候',5.3,1.83,.045,ink,{weight:400});text('湿潤熱帯',5.2,1.9,.05);disk(5.5,1.86,.045,null,red,.01);text('Climate',5.62,1.83,.045,ink,{weight:400});text('Humid Tropical',5.62,1.9,.045)
  text('公用語',5.12,2.07,.045,ink,{weight:400});text('ポルトガル語',5.02,2.14,.05);disk(5.44,2.1,.05,null,red,.01);text('Official Language',5.56,2.07,.045,ink,{weight:400});text('Portuguese',5.56,2.14,.045)
  for(const [n,t,y] of [['800,000 km²','大陸域の面積　Area of Continental Space',2.36],['572,000 km²','海洋域の面積　Area of Maritime Space',2.62],['1.372 km²','総面積　Total Area',2.86]]){text(n,5.3,y,.1,red,{align:'center'});text(t,5.3,y+.095,.046,ink,{align:'center'})}
  disk(4.42,2.9,.055,null,'#2f6b9a',.018);b.star(4.42,2.9,.035,ink);text('首都－マプト',4.52,2.88,.046);text('Capital – Maputo City',4.52,2.95,.046,ink,{weight:400});b.lines(4.6,3.02,.26,.1,4,'rgba(60,45,40,.6)')
  for(const [x,y] of [[5.16,1.3],[5.02,1.5],[4.86,1.72],[4.8,1.82],[4.72,1.95],[4.6,2.12],[4.6,2.5],[4.58,2.62],[4.28,2.8]])waves(x,y,.12)
 })
 // --- 出口側の面。小さい本文は写真で読めないため行だけを残す。
 plate('見送り壁',6.45,3.31,130,(b,w,h)=>{
  b.rect(0,0,w,h,cream);b.leaf(.28,.98,1.02,-1.18);b.swirl(.62,1.02,.16,blue);b.flower(1.14,.36,.22,ochre);b.flower(1.72,.33,.21,green,red);b.flower(2.32,.36,.22,red);b.flower(2.95,.34,.2,ochre);b.leaf(3.3,1.0,.38,-1.5)
  b.net([[1.3,.75],[1.55,.93],[1.9,.72],[2.2,.88],[3.7,.6],[4.1,.42]],[[0,1],[1,2],[2,3],[4,5]])
  b.lines(.62,1.18,1.15,.36,2,'rgba(35,28,34,.86)');b.lines(.62,1.9,.95,.22,2,'rgba(45,36,40,.8)');b.lines(.62,2.32,1.05,.22,2,'rgba(45,36,40,.8)')
  b.text('どこまでも',2.55,1.05,.21,ink,{weight:800});b.text('広がる水平線をその目で',2.55,1.36,.21,ink,{weight:800});b.text('Expanding Horizons',2.55,1.86,.2,ink,{font:hand,weight:500})
  for(let i=0;i<7;i++)b.flower(2.7+i*.52,2.98-(i%2)*.1-i*.05,.19,[red,green,ochre][i%3],i%2?red:'#1b1a22');b.paisley(6.1,2.2,.32,-1.4,0)
 })
 plate('階段壁',4.82,6.9,150,(b,w,h)=>{
  // 左が奥(d=4.9)、右が通り側。高さ6.98mから床まで。
  b.rect(0,0,w,h,cream);b.boteh(.76,5.34,.47,0,1,0);b.boteh(2.02,4.18,.46,-1.15,1,1);b.boteh(.72,3.95,.25,2.2,-1,1)
  b.boteh(1.05,1.55,.5,2.5,1,0);b.paisley(3.35,1.45,.62,-2.5,0);b.boteh(3.25,3.1,.4,.5,-1,0);b.paisley(2.5,2.55,.4,-.4,0,-1);b.paisley(3.3,5.35,.6,2.6,0);b.paisley(4.35,5.95,.44,-.4,0,-1);b.boteh(4.3,4.3,.3,-.3,1,1)
  b.paisley(.04,4.55,.24,-1.4,0);b.paisley(1.68,5.1,.2,-2.2,0);b.paisley(.24,2.6,.26,-.5,2,-1);b.paisley(.35,1.9,.3,-1.2,3);b.paisley(2.35,6.2,.3,.3,2)
  for(const [x,y,k,f] of [[1.12,4.44,.12,green],[.15,4.09,.12,red],[1.68,5.45,.13,ochre],[.62,2.9,.13,green],[1.75,3.0,.14,green],[2.5,4.95,.12,ochre],[2.85,5.95,.13,green],[3.95,2.35,.13,green],[4.45,.7,.16,red],[2.35,.5,.18,green]])b.flower(x,y,k,f,red,10)
  b.star(.7,4.42,.13);b.star(1.55,2.42,.16);b.star(2.75,4.55,.13);b.star(4.15,5.0,.14);b.star(1.8,6.5,.13)
  b.net([[.36,4.49],[.68,4.57],[.24,4.7],[1.12,4.65],[1.29,4.25],[1.48,4.8],[1.62,4.6],[.21,5.85],[.64,5.95],[1.35,1.0+1.1],[1.05,2.52],[1.9,2.44],[2.3,1.85],[2.42,1.1],[2.9,3.75],[3.1,4.35],[3.55,2.4]],[[0,1],[1,2],[1,3],[3,4],[3,5],[5,6],[7,8],[9,10],[9,11],[11,12],[12,13],[14,15],[14,16]])
 })
 plate('資源の壁',2.6,3.9,190,(b,w,h)=>{
  b.rect(0,0,w,h,'#d8bd58');b.rect(0,0,w,.95,'#dedad3')
  for(const [x,y,r,k] of [[.1,.72,.13,ochre],[.12,1.1,.16,red],[.13,1.5,.16,green],[.14,1.95,.18,ochre],[.16,2.42,.19,green]])b.flower(x,y+.8,r,k,red,10)
  b.net([[.3,1.3],[.42,1.18],[.34,1.75],[.5,1.62],[.4,2.15],[.52,2.02]],[[0,1],[2,3],[4,5]])
  b.text('THERE IS NO WASTE',.55,2.22,.19,ink,{font:hand,weight:600,width:1.62});b.text('無駄はありません',.56,2.45,.125,ink,{weight:400})
  b.text('THERE ARE RESOURCES',.55,2.78,.19,ink,{font:hand,weight:600,width:1.8});b.text('リソースはあります',.56,3.01,.125,ink,{weight:400})
 })
 plate('目の作品',1.15,.42,200,(b,w,h)=>{
  b.rect(0,0,w,h,'#8d8c88');for(let i=0;i<900;i++)b.rect(b.rnd()*w,b.rnd()*h,.02,.012,['#d9d8d2','#5b5753','#2c292b','#b5a693'][i&3])
  for(const x of [.31,.84]){b.path([[x-.25,.23],[x-.1,.1],[x+.08,.09],[x+.25,.22],[x+.08,.33],[x-.1,.33]],'#ddd4c4',ink,.03);b.disk(x,.21,.105,'#7a4a24',ink,.02);b.disk(x,.21,.045,ink);b.path([[x-.27,.12],[x-.08,.03],[x+.12,.03],[x+.27,.1]],null,ink,.035,false)}
 })
 // --- 大きな肖像と写真群の灰色の壁。左が奥(d=12)、右が階段側(d=4.9)。
 plate('肖像壁',7.1,3.31,250,(b,w,h)=>{
  const {c,rect,text,disk,path,rnd}=b
  rect(0,0,w,h,'#c5c2ca');text('どこまでも広がる水平線',.42,.4,.19,ink,{weight:800,width:1.4});text('をその目で',.42,.62,.19,ink,{weight:800});text('EXPANDING HORIZONS',.42,.8,.085,ink,{width:.98})
  const tile=(x,y,u,v,f)=>rect(x,y,u,v,f)
  tile(1.05,1.62,.62,.78,b.grad(0,1.62,0,2.4,'#3f8fd1','#9fd3e6','#e9e2cd'));for(let i=0;i<16;i++)rect(1.05+rnd()*.45,1.84+rnd()*.4,.17,.012,'rgba(255,255,255,.65)')
  tile(1.22,1.36,.42,.24,ink);for(let i=0;i<3;i++)b.swirl(1.32+i*.12,1.48,.05,gold);tile(1.52,1.12,.6,.24,'#5c1f2a');for(let i=0;i<5;i++)disk(1.6+i*.11,1.24,.045,i%2?gold:'#1c1a20')
  tile(1.68,1.36,.74,1.02,'#191d30');b.lines(1.73,1.42,.3,.88,24);b.lines(2.08,1.42,.3,.88,22,'rgba(235,235,238,.8)',[7,15])
  tile(2.42,.46,.78,.92,b.grad(2.4,.4,3.2,1.4,'#0f3c50','#1e6a78','#0b2c3a'));path([[2.55,.85],[2.72,.68],[2.98,.68],[3.1,.8],[3.02,.96],[2.74,.99]],'#6b7a4e','#25331f',.02);disk(2.55,.76,.055,'#7d8a5c')
  tile(2.44,1.38,.5,.9,'#10321f');for(let i=0;i<22;i++)b.leaf(2.47+rnd()*.38,1.44+rnd()*.76,.15,rnd()*6)
  tile(3.0,1.3,.3,.3,b.grad(0,1.3,0,1.6,'#d86a25','#3c1d1a'));tile(3.0,1.62,.32,.5,'#dfe8ec');disk(3.16,1.78,.075,'#6b4029');rect(3.08,1.86,.17,.2,'#9fd0d8');rect(3.09,1.79,.14,.05,'#cfe5e6')
  tile(3.32,1.02,.5,.34,'#20386f');rect(3.4,1.1,.12,.19,'#dddfe4');disk(3.63,1.16,.055,'#5e3a28')
  tile(3.34,1.38,.2,.76,'#234b32');disk(3.44,1.52,.055,'#24140f');rect(3.4,1.58,.09,.3,'#e4e8dc');tile(3.55,1.36,.3,.34,'#e3b173');rect(3.62,1.45,.05,.22,'#4a3022');rect(3.73,1.48,.05,.19,'#793a2a')
  tile(3.56,1.72,.31,.24,'#35529c');for(let i=0;i<5;i++)path([[3.6+i*.05,1.78],[3.63+i*.05,1.84],[3.6+i*.05,1.9]],null,'#c4d2f2',.009,false);tile(3.56,1.96,.31,.34,b.grad(0,1.96,0,2.3,'#e29a37','#c06f22'));rect(3.63,2.1,.17,.02,ink);rect(3.62,2.08,.05,.01,ink);rect(3.76,2.08,.05,.01,ink)
  tile(3.58,2.3,.28,.24,'#237a63');for(let i=0;i<4;i++)path([[3.62+i*.05,2.36],[3.65+i*.05,2.42],[3.62+i*.05,2.48]],null,'#a8d9c4',.009,false)
  tile(3.02,2.14,.52,.28,b.grad(0,2.14,0,2.42,'#e2963b','#a14e1f'));for(let i=0;i<3;i++){c.beginPath();c.ellipse(3.13+i*.15,2.33,.05,.032,0,0,tau);b.pen('#241612')}
  tile(1.05,2.42,.17,.24,'#4d7fae');tile(1.24,2.42,.3,.4,'#dce3df');disk(1.38,2.54,.06,'#6a4530');rect(1.31,2.6,.15,.22,'#4e8a7a');tile(1.66,2.4,.2,.24,'#7b1f29');tile(1.86,2.4,.16,.24,orange);tile(2.02,2.4,.18,.26,ink);b.flower(2.11,2.53,.07,gold)
  tile(3.0,2.44,.2,.3,'#e0a23c');tile(3.22,2.44,.36,.34,ink);disk(3.4,2.61,.13,null,gold,.018);disk(3.4,2.61,.075,null,gold,.014);tile(2.86,.38,.2,.2,orange);tile(2.88,.7,.33,.3,ink)
  portrait(b)
 })
 // --- 奥壁
 plate('奥壁',11.95,5.05,150,(b,w,h)=>{
  const {rect,flower,leaf,paisley,net,text}=b,y=v=>5.12-v
  rect(0,0,w,h,cream);leaf(.1,y(4.95),.85,1.2);leaf(.2,y(5.05),.95,.12);[[1.5,4.98,.27,red],[2.15,5.03,.25,green],[2.75,5.03,.25,green],[3.36,5.01,.25,'#a5437a'],[3.93,5.01,.25,'#349173'],[5.5,5.03,.2,ochre],[.7,4.26,.3,ochre]].forEach(([u,v,r,k])=>flower(u,y(v),r,k,k===red||k===ochre?'#1b1a22':red))
  paisley(4.46,y(5),.15,.4,2);paisley(5.02,y(5.04),.15,-.6,2,-1);leaf(6.6,y(5.14),.4,1.95);leaf(6.68,y(5.14),.4,1.1)
  net([[4.85,.5],[4.98,.32],[5.12,.52],[5.7,.36],[5.95,.18],[6.1,.36],[6.4,.28]],[[0,1],[1,2],[3,4],[4,5],[5,6]])
  text('どこまでも広がる水平線をその目で',5.2,y(4.18),.33,'#231c1c',{weight:600,width:3.78});text('Expanding Horizons',5.2,y(3.78),.36,'#231c1c',{font:hand,weight:500,width:2.4})
  net([[6.5,1.88],[6.52,2.05],[8.0,1.9],[8.1,2.05],[8.7,1.82],[8.95,2.02],[9.2,1.85],[9.35,1.55],[9.75,1.6],[10,1.4],[10.05,1.75]],[[0,1],[2,3],[4,5],[5,6],[7,8],[8,9],[8,10]])
  flower(9.62,y(3.24),.24,green,red);flower(10.35,y(3.5),.33,red);leaf(9.95,y(3.05),.4,-.5);flower(11.4,y(3.62),.3,ochre);paisley(11.62,y(4.7),.52,2.5,1);paisley(11.55,y(3.2),.4,-1.3,0)
  for(const [v,k] of [[2.42,green],[1.87,red],[1.37,green],[.93,red],[.41,green]])flower(4.95,y(v),.22,k,k===red?'#1b1a22':red)
  net([[4.42,2.55],[4.5,2.8],[4.78,2.68],[4.45,3.2],[4.62,3.08],[4.72,3.35],[4.4,4.12],[4.62,4.02]],[[0,1],[1,2],[3,4],[4,5],[6,7]])
  paisley(2.72,y(1.18),.26,-1.55,2);flower(3.16,y(.91),.27,red);flower(3.62,y(.74),.2,ochre);paisley(2.92,y(.5),.34,-2.75,1,-1);leaf(3.52,y(.12),.42,-.62);leaf(3.52,y(.12),.42,-2.3)
  b.expo(.86,y(2.36),1.12,'#231c1c');b.path([[2.29,y(2.58)],[4.19,y(2.58)],[4.19,5.05],[2.29,5.05]],null,'#c5a877',.014,false);b.path([[3.24,y(2.58)],[3.24,5.05]],null,'#b79a6b',.012,false);text('STAFF ONLY',3.6,y(1.73),.045);b.disk(3.33,y(1.05),.035,'#34302f')
 })
 plate('海の画',2.58,2.42,170,(b,w,h)=>{
  const {rect,rnd,c}=b;rect(0,0,w,h,b.grad(0,0,0,1.35,'#2867a6','#5c9ccd','#bcd6e2'))
  for(let i=0;i<190;i++){const low=i>40;c.beginPath();c.ellipse(rnd()*w*(low?1:.4)+(low?0:1),low?1.02+rnd()*.24:.36+rnd()*.22,.05+rnd()*.2,.015+rnd()*.05,0,0,tau);b.pen(`rgba(${low?'248,246,240':'235,240,246'},${.1+rnd()*.22})`)}
  rect(0,1.3,w,h,b.grad(0,1.3,0,h,'#27527f','#1b3f70','#0f2a55'));for(let i=0;i<1300;i++){const y=1.3+Math.pow(rnd(),.7)*1.12,s=(y-1.2);rect(rnd()*w,y,s*.12,s*.011,rnd()>.5?'rgba(132,173,205,.4)':'rgba(8,22,50,.42)')}
  b.lines(.14,.92,.42,.6,17,'rgba(12,14,22,.0)');rect(.14,.86,.44,.68,'rgba(17,17,24,.95)');b.lines(.18,.9,.36,.6,17)
 })
 plate('乱流の板',2.6,2.42,170,(b,w,h)=>{
  b.rect(0,0,w,h,'#dcb98e');for(let i=0;i<240;i++)b.rect(0,b.rnd()*h,w,.003,'rgba(150,104,62,.2)')
  for(const [x,y,r,k] of [[.14,2.1,.12,red],[.36,2.24,.13,red],[.62,2.3,.11,ochre],[.88,2.33,.1,green],[2.22,2.24,.14,green],[1.96,2.32,.1,red]])b.flower(x,y,r,k);b.leaf(2.5,2.3,.4,-1.9);b.leaf(2.34,1.92,.3,-.7)
  b.rect(.28,.38,2,1.17,'#17171b');b.lines(.32,.44,.42,1.02,26);b.lines(1.82,.44,.42,1.02,24);b.rect(.8,.42,.96,1.07,'#dfe9cf')
  const g=[1.06,1.28,1.5];b.disk(1.0,.72,.07,null,ink,.012);for(let i=0;i<3;i++){b.c.beginPath();b.c.ellipse(1.0,.72,.09,.035,i*1.05,0,tau);b.pen(null,ink,.009)}b.path(fit(country,1.2,.62,.14,.27),ink);for(let i=0;i<4;i++)b.rect(1.5+i*.05,.86-i*.04,.035,.05+i*.04,[red,ochre,green,blue][i]);b.disk(1.28,1.26,.08,null,ink,.03);b.path([[1.05,.9],[1.05,1.18],[1.17,1.24]],null,ink,.008,false);b.path([[1.55,.98],[1.42,1.16]],null,ink,.008,false)
 })
 plate('奥帯',6.72,.56,280,(b,w,h)=>{
  const {rect,text}=b;rect(0,0,w,h,'#17161d');rect(0,.4,2.6,.16,'#4168b4');rect(2.6,.4,2.7,.16,'#9e2531');rect(5.3,.4,1.42,.16,'#2c6d62')
  chevrons(b,.1,.2,5);text('地球の青さを体感できる場所',.52,.14,.13,gold,{weight:800,width:1.52});text('SIGHTING THE BLUE PLANET',.52,.29,.066,'#f0e3c2',{width:1.4});eye(b,2.28,.2,.14)
  text('未来につなぐプロセスのためのイノベーション　INNOVATION OF HERITAGE PROCESSES',.16,.48,.056,'#fff',{width:2.2});text('大海原で発生する海洋乱流',2.92,.14,.13,gold,{weight:800,width:1.45});text('TURBULENCE ON THE HIGH SEAS',2.92,.29,.066,'#f0e3c2',{width:1.42})
  for(let i=0;i<3;i++)b.swirl(4.78+i*.17,.2-(i%2)*.05,.075,orange);spiral(b,6.05,.22,.2)
 })
 plate('航海壁',10.8,2.58,150,(b,w,h)=>{
  // 左が奥角(d=22.85)、柱はd=12.6。中央の消失点から青白い門が続く背景。
  const {rect,path,c,rnd}=b;rect(0,0,w,h,'#090c1b');rect(0,0,4.05,h,'#0a1430');const g=c.createRadialGradient(1.6,1.1,.1,1.6,1.1,2.5);g.addColorStop(0,'rgba(20,66,170,.75)');g.addColorStop(1,'rgba(6,10,26,0)');rect(0,0,4.05,h,g)
  for(let i=0;i<4;i++){c.beginPath();c.ellipse(1.28,2.18,.5-i*.11,.15-i*.034,0,0,tau);b.pen(null,'#8fd6ff',.012)}rect(1.08,.7,.4,1.45,b.grad(0,.7,0,2.15,'rgba(70,150,255,0)','rgba(120,205,255,.75)'));for(let i=0;i<70;i++)b.disk(1.28+(rnd()-.5)*.8,.6+rnd()*1.5,.007+rnd()*.012,'rgba(170,225,255,.8)')
  const vx=6.9,vy=1.62;rect(4.05,0,w,h,b.grad(4.05,0,w,0,'#0b1b56','#141a5e','#0c0f24'));path([[4.05,h],[w,h],[vx+.4,vy],[vx-.4,vy]],b.grad(0,vy,0,h,'#1a35a6','#0c1b62'))
  for(let i=0;i<13;i++){const t=Math.pow(.78,i),p=(u,v)=>[vx+u*t,vy+v*t];for(const s of [-1,1]){const x=s*3.6,q=s*2.75;for(const [k,l] of [['rgba(40,96,240,.35)',.24],['rgba(120,180,255,.6)',.1],['#eaf4ff',.045]]){path([p(q*.86,-1.75),p(x*1.1,-.35),p(q*1.05,.82)],null,k,l*t,false);path([p(q*1.05,.82),p(q*1.3,.72)],null,k,l*t,false)}path([p(q*1.05,.84),p(q*.7,1.75)],null,'rgba(90,150,255,.4)',.09*t,false)}}
  rect(1.7,.32,1.9,1.18,'#4a6b46');b.lines(1.78,.38,1.7,.16,3,'rgba(240,245,235,.85)');for(let i=0;i<90;i++)b.disk(1.84+rnd()*.95,.72+rnd()*.44,.012,'#a7d06f');b.path([[2.95,1.3],[3.15,1.2],[3.3,.9],[3.5,.86]],null,'#f0ecd2',.014,false);rect(1.84,1.34,.95,.05,b.grad(1.84,0,2.79,0,'#e8efd0','#274627'))
 })
 plate('航海帯',10.8,.63,185,(b,w,h)=>{
  const {rect,text,disk}=b;rect(0,0,w,h,'#17161d');rect(0,.45,4.05,.18,'#2c6d62');rect(4.05,.45,w,.18,'#d8954a')
  text('波頭に乗って',1.02,.16,.16,gold,{weight:800});text('ON THE CREST OF THE WAVE',1.02,.35,.072,'#f0e3c2',{width:1.34});spiral(b,.4,.3,.26);spiral(b,3.42,.3,.26)
  text('最先端の健康とウェルネスを体験',.6,.535,.066,'#fff',{width:1.05});text('ADVANCED HEALTH AND WELLNESS',1.8,.535,.066,'#fff',{width:1.18})
  for(const x of [4.42,7.2,9.8]){for(let i=0;i<34;i++)disk(x+Math.cos(i*tau/34)*.3,.28+Math.sin(i*tau/34)*.3,.018,gold);disk(x,.28,.265,orange);for(const r of [.21,.15])for(let i=0;i<26;i++)disk(x+Math.cos(i*tau/26)*r,.28+Math.sin(i*tau/26)*r,.011,ink);disk(x,.28,.1,'#5c2a22');disk(x,.28,.05,'#c5402e')}
  for(const x of [4.88,7.9]){text('さあ、航海に出かけよう',x,.15,.17,gold,{weight:800,width:1.38});text('BOARDING',x,.34,.085,'#f0e3c2',{width:.74})}
  for(const [x,y] of [[4.16,1.5],[7.62,1.7]]){text('社会に影響力をもたらすイノベーション',x,.54,.075,ink,{weight:800,width:1.1});text('INNOVATION FOR SOCIAL IMPACT',x+1.22,.54,.078,ink,{weight:800,width:1.32})}
  for(let i=0;i<11;i++)b.path([[6.78+i*.055,.6],[6.83+i*.055,.48],[6.86+i*.055,.48],[6.81+i*.055,.6]],'#f7e3bd')
 })
 // --- 左壁。左が手前(d=13.62)、右が奥(d=22.9)。
 plate('青い星の壁',9.3,2.5,170,(b,w,h)=>{
  const {rect,path,disk,rnd}=b,x=d=>d-13.62
  // 農地の空撮風の帯
  for(let i=0;i<9;i++){rect(i*.155,0,.155,.85,['#b2602f','#4f7332','#8a8a3e','#c17a3c','#3d6a2c','#a2733a'][i%6]);for(let j=0;j<22;j++)rect(i*.155+(j%3)*.05,j*.039,.02,.026,'rgba(35,60,20,.4)')}
  path([[0,.85],[1.4,.72],[1.4,1.5],[0,1.25]],'#c99a3f');path([[0,1.25],[1.4,1.5],[1.4,h],[0,h]],'#7b7a34');for(let i=0;i<26;i++)path([[.05+i*.05,1.35],[-.1+i*.06,h]],null,i%3?'rgba(60,82,30,.7)':'rgba(180,120,50,.7)',.018,false)
  b.streets(1.33,0,2,h)
  rect(3.33,0,w,h,'#14265c');rect(3.33,0,1.1,h,'#0e1730');for(let i=0;i<8;i++)for(let j=0;j<18;j++)disk(5.0+i*.17,.08+j*.14,.046,'#0d1a44','#1c3478',.01);rect(4.42,0,.62,h,'#121a30')
  for(let i=0;i<4;i++){b.c.beginPath();b.c.ellipse(4.74,1.78,.36-i*.08,.26-i*.055,0,0,tau);b.pen(null,'#5fa6df',.016)}
  rect(6.5,0,1.1,h,'#12204e');rect(7.6,0,w,h,b.grad(0,0,0,h,'#8fc0d8','#2c5d95','#0f2658'));for(let i=0;i<260;i++)rect(7.6+rnd()*1.7,.9+rnd()*1.6,.2,.008,'rgba(120,180,220,.35)')
 })
 plate('青い星の帯',9.3,.6,210,(b,w,h)=>{
  const {rect,text}=b;rect(0,0,w,h,'#17161d');rect(0,.42,w,.18,'#4168b4');eye(b,.62,.22,.2);eye(b,.26,.28,.14);chevrons(b,1.12,.2,5);text('地球の青さを体感できる場所',1.62,.15,.17,gold,{weight:800,width:1.62});text('SIGHTING THE BLUE PLANET',1.62,.33,.085,'#f0e3c2',{width:1.55});text('SIGHTING THE BLUE PLANET',3.75,.2,.18,gold,{width:2.5});chevrons(b,6.5,.2,5,-1)
  text('環境保全と気候変動レジリエンス',.05,.475,.055,'#fff',{width:.9});text('ENVIRONMENTAL PRESERVATION AND RESILIENCE TO CLIMATE CHANGE',.05,.55,.04,'#fff',{width:1.28});text('スマートでサステナブルな都市の実現',1.72,.475,.06,'#fff',{width:1.05});text('SMART AND SUSTAINABLE CITIES',1.92,.55,.042,'#fff',{width:.68})
  text('社会に影響力をもたらすイノベーション',4.6,.475,.06,'#fff',{width:1.05});text('INNOVATION FOR SOCIAL IMPACT',4.75,.55,.042,'#fff',{width:.72});for(const x of [3.7,5.85])for(let i=0;i<10;i++)b.path([[x+i*.07,.57],[x+.05+i*.07,.46],[x+.09+i*.07,.46],[x+.04+i*.07,.57]],'rgba(240,245,255,.75)')
  text('最先端の健康とウェルネスを体験',6.62,.475,.06,'#fff',{width:.86});text('ADVANCED HEALTH AND WELLNESS',6.72,.55,.042,'#fff',{width:.68});eye(b,7.72,.2,.18);eye(b,8.04,.26,.13);eye(b,8.28,.3,.09);text('コスト削減に革新を',7.98,.475,.06,'#fff',{width:.62});text('INNOVATION FOR LESS EXPENSIVE AND MORE RESPONSIBLE PROCESSES',7.66,.55,.04,'#fff',{width:1.32})
 })
 plate('枠の題字',3.2,.42,330,(b,w,h)=>{b.rect(0,0,w,h,'#15141a');b.text('地球の青さを体感できる場所',w/2,.15,.25,gold,{align:'center',weight:800,width:2.42});b.text('SIGHTING THE BLUE PLANET',w/2,.33,.075,'#f0e3c2',{align:'center',width:1.7})})
 // 名札。写真で読めた表記だけを使う。
 for(const [k,a,e] of [['ステン','ステンモズ','STENMOZ'],['クレイトン','クレイトン・ミシャキ','CLEITON MICHAQUE'],['カリスト','ジョベンツォ・カリスト','JUVÊNCIO CALISTO'],['モズ','モズドゥージ','MozDudes'],['RCST','RCSTテック','RCST - TECH'],['海館','海の博物館','SEA MUSEUMS / MUSEUS DO MAR'],['パディ','カルロス・パディ','CARLOS PADEIRO'],['アリ','フェレルミノ・アリ','FELERMINO ALI'],['ジュニア','ジョアヨ・ヘゴ・ジュニア','JOÃO RÊGO JR.'],['海洋','モザンビーク海洋学研究所','OCEANOGRAPHIC INSTITUTE OF MOZAMBIQUE']])
  plate('名札'+k,.62,.085,420,(b,w,h)=>{b.rect(0,0,w,h,'#131318');b.path([[0,h-.006],[w*.86,h-.006],[w-.006,h-.03],[w-.006,.01]],null,'#e6e9ef',.009,false);b.text(a,.02,.037,.034,'#fff',{width:.27});b.text(e,.31,.037,.029,'#fff',{width:.28})})
 for(const k of ['一','二','三'])plate('解説'+k,.42,.66,420,(b,w,h)=>{
  b.path([[.0,.03],[.03,0],[w-.06,0],[w,.06],[w,h*.4],[w-.03,h*.45],[w-.03,h],[0,h]],'#121217');b.path([[w-.006,.08],[w-.006,h*.4],[w-.036,h*.45],[w-.036,h-.006],[w*.45,h-.006],[w*.4,h-.03],[.01,h-.03]],null,'#e9ecf2',.01,false)
  b.lines(.025,.025,w-.09,.25,11,'rgba(236,238,242,.85)',[4])
  if(k==='三'){b.text('“Youth is the lifeblood of the nation” – said Samora Machel, the',.025,.31,.0155,'#fff',{width:w-.09});b.text("country's first President, in the 1980s.",.025,.33,.0155,'#fff');b.lines(.025,.35,w-.09,.24,13,'rgba(236,238,242,.85)',[5])}
  else b.lines(.025,.31,w-.09,.28,15,'rgba(236,238,242,.85)',[6])
 })
 plate('解説横',.66,.3,400,(b,w,h)=>{b.path([[0,0],[w*.47,0],[w*.49,.03],[w*.53,.03],[w*.55,0],[w,0],[w,h],[0,h]],'#121217');b.lines(.02,.03,w*.42,.24,11);b.lines(w*.55,.03,w*.42,.24,11,'rgba(235,235,238,.8)',[5])})
 screens(plate)
 // --- 演台・受付・敷物・店・木札
 plate('受付の柄',4.15,.86,190,(b,w,h)=>{b.rect(0,0,w,h,cream);b.paisley(.8,.44,.34,-.2,0,-1);b.paisley(2.0,.42,.33,2.6,1);b.paisley(3.25,.46,.33,-2.5,0);b.paisley(1.42,.35,.13,-1.3,2);b.paisley(2.72,.55,.13,-1.2,2);b.star(1.45,.68,.1);b.star(3.82,.6,.1);for(const [x,y,k] of [[.2,.2,ochre],[.25,.7,green],[2.6,.2,green],[3.95,.22,red]])b.flower(x,y,.1,k,red);b.net([[1.1,.12],[1.3,.2],[1.6,.1],[1.12,.78],[1.28,.66],[2.45,.75],[2.62,.7],[3.7,.35],[3.85,.2]],[[0,1],[1,2],[3,4],[5,6],[7,8]],.009)})
 plate('受付の正面',2.66,.86,190,(b,w,h)=>{b.rect(0,0,w,h,cream);b.swirl(.3,.34,.2,blue);b.paisley(1.72,.46,.36,Math.PI-.2,0);b.paisley(2.46,.38,.13,-1.3,2);b.star(2.38,.72,.1);for(const [x,y,k] of [[.62,.24,green],[.58,.66,ochre],[2.5,.76,green]])b.flower(x,y,.09,k,red);b.net([[.7,.5],[.95,.62],[1.12,.5],[2.12,.16],[2.3,.3]],[[0,1],[1,2],[3,4]],.009)})
 for(const k of ['甲','乙','丙'])plate('台の柄'+k,1.1,.96,180,(b,w,h)=>{b.rect(0,0,w,h,'#f1d490');b.leaf(.02,.4,.3,-.5);b.leaf(.02,.4,.3,.6);b.flower(.08,.78,.13,green,red);b.swirl(.36,.78,.08,orange);b.flower(.66,.86,.09,ochre);b.flower(.88,.86,.09,red);const y=k==='乙'?.12:0;b.net([[.5,.32+y],[.62,.38+y],[.75,.36+y],[.93,.24+y],[.98,.08+y],[.5,.44+y]],[[0,1],[1,2],[2,3],[3,4],[1,5]],.007)})
 plate('敷物の柄',1.8,1.2,190,(b,w,h)=>{b.rect(0,0,w,h,'#f2dba5');b.paisley(.55,.6,.42,-.2,0,-1);b.paisley(1.38,.62,.36,2.7,1);b.flower(.95,.22,.14,green,red);b.flower(1.02,.98,.13,red);b.paisley(.2,.2,.12,.3,2);b.star(1.6,.18,.1);b.net([[.1,1.05],[.35,1.1],[.7,1.05],[1.2,.12],[1.4,.2]],[[0,1],[1,2],[3,4]],.01)})
 plate('店の左壁',3,3.22,150,(b,w,h)=>{b.rect(0,0,w,h,cream);b.paisley(.95,.42,.5,.25,0,-1);b.paisley(2.0,.45,.44,-2.4,0);b.paisley(.52,1.25,.42,.1,1,-1);b.paisley(1.42,1.42,.55,Math.PI-.4,0);b.paisley(1.1,2.12,.24,-1.2,3);b.paisley(1.86,2.0,.26,-1.3,2);b.flower(.4,2.3,.17,ochre);b.flower(1.7,2.72,.16,green,red);b.swirl(.32,2.72,.1,ink);b.swirl(.7,2.75,.1,ink,-1);b.net([[.1,.25],[.38,.12],[.7,.22],[2.2,2.45],[2.42,2.6],[2.2,2.8]],[[0,1],[1,2],[3,4],[4,5]])})
 plate('店の右壁',3.4,3.22,180,(b,w,h)=>{b.rect(0,0,w,h,cream);b.paisley(.62,.42,.3,-.3,1,-1);b.paisley(1.05,.2,.08,-1,2);b.flower(.14,.16,.07,ochre);b.net([[.8,.1],[1.3,.2],[1.6,.14],[1.75,.08],[1.02,1.6],[1.35,1.58],[1.5,1.72]],[[0,1],[1,2],[2,3],[4,5],[5,6]],.009);b.flower(1.65,.22,.06,ochre);b.flower(1.88,.18,.07,ochre);b.text('モザンビーク特産品ショップ',1.62,.42,.16,'#272229',{weight:800,width:1.6});b.text('MOZAMBIQUE RETAIL SHOP',1.62,.6,.075,'#272229',{width:.98});b.paisley(2.56,1.06,.21,.1,2,1);b.swirl(3.3,1.1,.2,blue);b.flower(2.86,1.6,.31,red);b.flower(3.12,2.3,.28,ochre)})
 // 木の輪切り。中央の12枚に館内の表示名を一字ずつ載せる。
 plate('年輪',2,.5,300,(b,w,h)=>{
  const {disk,path,rnd,smooth}=b
  ;[['#2c1a14','#a99684','#cbbba9','#6b574b'],['#32180f','#c9743a','#e0a062','#7a3b1c'],['#1f0f0c','#7c2417','#a63a22','#3c0f0b'],['#2a1510','#93502f','#b97a4c','#4f2716']].forEach(([bark,mid,light,crack],n)=>{
   const x=.25+n*.5,wob=Array.from({length:26},()=>.93+rnd()*.07),ring=(r,e=1)=>wob.map((v,i)=>[x+Math.cos(i*tau/26)*r*(1+(v-.965)*e*2),.25+Math.sin(i*tau/26)*r*(1+(v-.965)*e*2)])
   smooth(ring(.242),bark);smooth(ring(.216),light);for(let i=0;i<11;i++)smooth(ring(.205-i*.018,.8),i%2?mid:light,crack,.0035)
   disk(x+.01,.25,.02,crack);for(let i=0;i<9;i++){const a=rnd()*tau,q=.08+rnd()*.12;path([[x+Math.cos(a)*.03,.25+Math.sin(a)*.03],[x+Math.cos(a+.08)*q*.6,.25+Math.sin(a+.08)*q*.6],[x+Math.cos(a)*q,.25+Math.sin(a)*q]],null,crack,.005,false)}
   if(!n)for(let i=0;i<26;i++){const a=rnd()*tau,q=.05+rnd()*.13;disk(x+Math.cos(a)*q,.25+Math.sin(a)*q,.008+rnd()*.016,'rgba(96,80,72,.5)')}
  })
 })
 plate('輪切りの文字',4.5,.4,200,(b,w,h)=>{[...'MOÇAMBICÁRIO'].forEach((t,i)=>b.text(t,[6.96,7.42,7.85,8.2,8.56,8.93,9.17,9.63,10.09,10.42,10.68,11.03][i]-6.74,.215,.32,'#fff',{align:'center',weight:800}))})
 plate('街の床',2.2,2.1,150,(b,w,h)=>b.streets(0,0,w,h))
 for(const [k,f] of [['紋',null]])plate(k,1.2,1.2,330,b=>{b.rect(0,0,1.2,1.2,'#e4dfd6');b.brand(.6,.48,.36)})
 plate('帆',6.9,5.95,120,(b,w,h)=>{
  const {c,text,flower,paisley,leaf,net}=b;b.path([[.85,5.4],[1.47,4.96],[4.74,2.02],[6.17,.72],[6.62,.3],[6.55,.67],[6.42,1.28],[6.36,1.97],[6.36,2.72],[6.48,3.6],[6.78,4.9],[6.23,4.7],[5.31,4.55],[3.76,4.62],[2.44,4.85],[1.5,5.25]],'#b9dfe9')
  text('MOZAMBIQUE',3.94,3.37,.29,'#5d6068',{weight:700,width:1.88});text('EMPOWERING LIVES',3.98,3.59,.17,'#666a72',{weight:500,width:1.34})
  for(const [x,y,r,k] of [[4.57,2.53,.19,ochre],[4.13,2.98,.2,green],[3.19,4.08,.12,red],[4.16,4.0,.2,red],[4.63,4.12,.19,ochre],[5.2,4.36,.2,green],[5.73,4.46,.19,red],[6.11,4.08,.2,red],[6.2,4.5,.2,green]])flower(x,y,r,k,k===red?'#f4ead2':red)
  paisley(3.75,3.22,.17,-1.35,3);paisley(3.68,3.8,.2,-1.75,2);paisley(2.71,4.4,.17,-1.5,2);b.boteh(3.76,4.12,.17,.3,1,0);leaf(4.55,4.52,.26,-.7);leaf(4.55,4.52,.26,-2.0)
  net([[4.74,2.3],[5.0,2.47],[5.14,2.3],[4.65,3.02],[4.68,2.84],[4.9,2.9],[4.95,4.14],[5.11,4.04],[5.35,4.04],[5.73,3.74],[5.95,3.85],[6.17,3.84]],[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11]],.008);b.path([[.85,5.4],[1.47,4.96],[4.74,2.02],[6.17,.72],[6.62,.3],[6.55,.67],[6.42,1.28],[6.36,1.97],[6.36,2.72],[6.48,3.6],[6.78,4.9],[6.23,4.7],[5.31,4.55],[3.76,4.62],[2.44,4.85],[1.5,5.25]],'rgba(185,223,233,.5)')
 })
 plate('座り過ぎの札',.42,.3,520,(b,w,h)=>{b.rect(0,0,w,h,'#eddcae');b.flower(.37,.03,.025,red);b.flower(.4,.07,.018,ochre);b.flower(.03,.25,.03,ochre);b.net([[.06,.27],[.1,.24],[.15,.27]],[[0,1],[1,2]],.004);b.text('休憩所ではありません',w/2,.07,.036,ink,{align:'center',weight:500});b.text('ゆずりあってご利用ください',w/2,.113,.019,ink,{align:'center',weight:500});b.text('Please avoid staying for',w/2,.165,.027,ink,{align:'center',weight:500});b.text('too long in this boat',w/2,.205,.027,ink,{align:'center',weight:500})})
 // 実写のつづり(exibition)と行をそのまま写す。
 plate('分岐の札',.62,.42,620,(b,w,h)=>{b.rect(0,0,w,h,'#d0ae74');b.path([[.298,0],[.298,h]],null,'#2f4a3a',.003,false)
  const t=(s,x,y,z,o={})=>b.text(s,x,y,z,ink,{align:'center',weight:500,...o})
  t('1階のメイン展示へ',.14,.104,.034,{weight:800,width:.262});t('そのまま並ばずにお進みください',.142,.145,.019,{weight:800,width:.268});b.path([[.006,.123],[.278,.123]],null,'#3f5a86',.002,false)
  t('Main exibition',.148,.318,.022);t('on the 1st floor',.152,.341,.022);t('(please proceed directly)',.152,.363,.016)
  t('2階シアターへ',.462,.094,.034,{weight:800,width:.204});t('モザンビークの5分程の紹介映像',.458,.138,.019,{weight:800,width:.275});t('（混雑時は5分ごとに28名様ずつご案内）',.458,.16,.015,{weight:700,width:.275});b.path([[.353,.114],[.567,.114]],null,'#a63a34',.002,false)
  t('5min video on 2nd floor',.454,.305,.021);t('about Mozambique',.453,.327,.021);t('(when crowded, 28people every',.453,.348,.015);t('5minutes when crowded)',.453,.367,.015)
  for(const [x,s,y,k] of [[.124,-1,.244,'#3f5a86'],[.482,1,.237,'#a63a34']])b.path([[x-s*.076,y-.008],[x+s*.036,y-.008],[x+s*.036,y-.024],[x+s*.076,y],[x+s*.036,y+.024],[x+s*.036,y+.008],[x-s*.076,y+.008]],ink,k,.002)
  b.paisley(.575,.03,.022,.4,0);b.paisley(.612,.015,.012,.2,1);b.net([[.04,.385],[.075,.392],[.09,.415],[.108,.397],[.14,.415]],[[0,1],[1,2],[2,3],[3,4]],.0022);b.flower(.047,.408,.013,red);b.flower(.09,.405,.008,ochre)})
 plate('誘導灯',.36,.2,260,(b,w,h)=>{b.rect(0,0,w,h,'#eefbf1');b.rect(.03,.03,.14,.14,'#0b9a5c');b.path([[.06,.15],[.09,.1],[.08,.07],[.12,.07]],null,'#fff',.018,false);b.disk(.11,.05,.013,'#fff');b.path([[.33,.1],[.2,.1]],null,'#0b9a5c',.022,false);b.path([[.19,.1],[.25,.06],[.25,.14]],'#0b9a5c')})
 plate('触れない札',.2,.28,300,(b,w,h)=>{b.rect(0,0,w,h,'#f4f1e6');b.disk(.1,.09,.055,null,'#b63b2c',.012);b.path([[.062,.052],[.138,.128]],null,'#b63b2c',.012,false);b.text('DO NOT',.1,.18,.028,ink,{align:'center'});b.text('TOUCH',.1,.212,.028,ink,{align:'center'});b.text('触らないでください',.1,.245,.015,ink,{align:'center'})})
 plate('布袋',.36,.4,420,(b,w,h)=>{b.rect(0,0,w,h,'#ecd08a');b.boteh(.16,.23,.085,.3,1,0);b.boteh(.29,.09,.05,2.4,-1,1);b.paisley(.06,.07,.045,-.6,2);b.paisley(.31,.31,.05,2.2,3);b.paisley(.05,.35,.04,1.2,2);b.flower(.21,.05,.028,'#c5282c');b.flower(.24,.37,.025,'#e08a2c')})
 plate('スカーフ',.17,1.06,300,(b,w,h)=>{const {c,rect,text}=b;rect(0,0,w,h,'#c21f31');rect(0,.8,w,.045,'#1c1a1d');rect(0,.845,w,.05,'#2e8a4c');rect(0,.895,w,.03,'#f0d44a');rect(0,.925,w,.06,'#c21f31');for(let i=0;i<12;i++)rect(.003+i*.0142,.985,.008,.075,i%2?'#c21f31':'#a31626');c.save();c.translate(.088,.76);c.rotate(-Math.PI/2);text('MOÇAMBIQUE',0,0,.13,'#17151a',{weight:800,width:.74});c.restore()})
 plate('仮面',.17,.44,330,(b,w,h)=>{const {c,disk,path,smooth,rect}=b,m=w/2;smooth([[m,.004],[w-.012,.05],[w-.008,.2],[w-.03,.36],[m,.436],[.03,.36],[.008,.2],[.012,.05]],'#a92d26','#1a1213',.006);smooth([[m,.1],[w-.035,.13],[w-.035,.24],[w-.05,.33],[m,.375],[.05,.33],[.035,.24],[.035,.13]],'#18120f');for(let i=0;i<5;i++)disk(.035+i*.025,.06,.007,'#eadcae');for(const s of [-1,1]){path([[m+s*.012,.185],[m+s*.034,.172],[m+s*.048,.188],[m+s*.032,.198]],'#eee4cf');disk(m+s*.031,.186,.006,'#17100e');for(let i=0;i<6;i++)disk(m+s*.069,.13+i*.04,.0045,'#eadcae')}path([[m-.008,.17],[m+.008,.17],[m+.013,.255],[m-.013,.255]],'#4a2a1b');smooth([[m-.03,.3],[m,.288],[m+.03,.3],[m,.322]],'#a92d26','#eee4cf',.004);path([[.04,.115],[m,.09],[w-.04,.115]],null,'#e2b34a',.008,false)})
 plate('小旗',.22,.15,260,(b,w,h)=>{['#009639','#ffffff','#1d1b1e','#ffffff','#fce100'].forEach((k,i)=>b.rect(0,[0,.046,.052,.098,.104][i],w,[.046,.006,.046,.006,.046][i],k));b.path([[0,0],[.09,.075],[0,.15]],'#d21034');b.star(.028,.075,.02,'#fce100')})
 book.pack()
 return book
}
function c_pie(b,x,y){for(const [a,e,k] of [[Math.PI/2+.44,Math.PI*1.5+.02,'#b01a28'],[Math.PI*1.5+.02,Math.PI*2.5+.44,'#2f5bb0']]){b.c.beginPath();b.c.moveTo(x,y);b.c.arc(x,y,.11,a,e);b.c.closePath();b.pen(k)}b.text('57%',x-.055,y,.038,'#fff',{align:'center'});b.text('43%',x+.055,y,.038,'#fff',{align:'center'})}
function chevrons(b,x,y,n,s=1){for(let i=0;i<n;i++)b.path([[x+.06*i+(s>0?.04:0),y-.05],[x+.06*i+(s>0?0:.04),y],[x+.06*i+(s>0?.04:0),y+.05]],null,'#dfe5f2',.009,false)}
function eye(b,x,y,r){for(const [k,f] of [[1,'#5d86cf'],[.72,'#f3ecd8'],[.5,'#e2bd72'],[.3,'#15141a']]){b.c.beginPath();b.c.ellipse(x,y,r*k,r*k*.78,-.35,0,tau);b.pen(f)}}
function spiral(b,x,y,r){for(const [w,k] of [[.2,'#e8d6ab'],[.12,'#2c6d62']]){b.c.beginPath();for(let i=0;i<=50;i++){const t=i/50*7,q=r*(1-t*.12);b.c.lineTo(x+Math.cos(t+2.4)*q,y+Math.sin(t+2.4)*q)}b.c.lineCap='round';b.pen(null,k,r*w)}for(let i=0;i<30;i++){const a=i*tau/30;b.disk(x+Math.cos(a)*r*1.17,y+Math.sin(a)*r*1.17,r*.035,'#e8d6ab')}}
// 頭に布を巻き、顔に白い点描を施した女性の大きな印刷。人物写真の複製はせず、形と配色だけを描く。
// 肖像。写真Cから測った頭巾・顔・首飾りの位置へ、独自の面と線で描く。
function portrait(b){
 const {c,smooth,disk,path,rnd,grad}=b
 smooth([[4.55,3.5],[4.62,3.12],[4.92,2.92],[5.4,3.14],[5.86,2.9],[6.2,3.08],[6.34,3.5]],'#1b1315')
 smooth([[4.98,2.3],[4.95,2.75],[4.72,3.08],[5.36,3.32],[6.0,3.04],[5.74,2.72],[5.74,2.3]],grad(4.8,0,5.95,0,'#7a4a31','#5a3323','#382016'))
 const face=[[4.74,1.5],[4.76,1.95],[4.86,2.3],[5.06,2.58],[5.34,2.74],[5.6,2.6],[5.82,2.3],[5.95,1.9],[5.98,1.48],[5.72,1.12],[5.38,1.04],[5.0,1.14]]
 smooth(face,null);c.save();c.clip();const g=c.createRadialGradient(5.26,1.72,.08,5.34,1.85,.86);g.addColorStop(0,'#b98261');g.addColorStop(.42,'#9a6245');g.addColorStop(.78,'#6d3f2a');g.addColorStop(1,'#46281b');c.fillStyle=g;c.fillRect(4.6,.9,1.5,2)
 for(const [x,y,u,v,k] of [[5.11,1.66,.17,.1,'rgba(58,30,20,.42)'],[5.7,1.67,.15,.1,'rgba(48,24,16,.45)'],[5.0,2.06,.17,.13,'rgba(214,160,122,.28)'],[5.76,2.04,.12,.13,'rgba(190,134,98,.22)'],[5.46,2.5,.17,.09,'rgba(205,150,112,.25)'],[5.47,1.78,.045,.24,'rgba(222,170,132,.4)'],[5.47,1.99,.09,.06,'rgba(222,170,132,.35)'],[5.36,1.24,.4,.12,'rgba(200,146,108,.25)']])for(let i=6;i>0;i--){c.beginPath();c.ellipse(x,y,u*i/6*1.25,v*i/6*1.25,0,0,tau);c.fillStyle=k.replace(/[.\d]+\)$/,m=>parseFloat(m)/3.2+')');c.fill()}
 // 白い化粧の点。額の帯と、向かって左の頬へ密に置く。
 for(let i=0;i<880;i++){const x=4.72+rnd()*1.26,y=1.1+rnd()*1.5,left=x<5.36,eye=Math.hypot((x-5.11)/.17,(y-1.69)/.08)<1||Math.hypot((x-5.7)/.16,(y-1.7)/.08)<1||y>2.1&&y<2.36&&x>5.16&&x<5.74;if(eye||!(left||y<1.5||rnd()<.22))continue;disk(x,y,.0045+rnd()*(left?.0105:.006),`rgba(243,232,214,${.45+rnd()*.5})`)}
 for(let k=0;k<3;k++)for(let i=0;i<24;i++)disk(4.86+i*.044,1.36+.055*k-.2*Math.sin((i+1)/25*Math.PI),.011,'#f0e4cf')
 c.restore()
 for(const [x,y,s] of [[5.11,1.7,1],[5.7,1.71,.94]]){smooth([[x-.13*s,y+.01],[x-.05,y-.05],[x+.05,y-.05],[x+.13*s,y+.012],[x+.04,y+.045],[x-.05,y+.042]],'#ede4da');disk(x+.01,y-.002,.042,'#2a1610');disk(x+.01,y-.002,.02,'#0c0808');disk(x+.025,y-.018,.009,'#fff')
  c.beginPath();c.moveTo(x-.14*s,y+.016);c.quadraticCurveTo(x-.02,y-.085,x+.14*s,y+.01);b.pen(null,'#1d0f0b',.02);c.beginPath();c.moveTo(x-.12*s,y+.03);c.quadraticCurveTo(x,y+.075,x+.12*s,y+.03);b.pen(null,'rgba(46,22,14,.55)',.008);c.beginPath();c.moveTo(x-.17*s,y-.11);c.quadraticCurveTo(x-.02,y-.19,x+.17*s,y-.115);c.lineCap='round';b.pen(null,'rgba(38,20,14,.72)',.03)}
 for(const x of [5.4,5.56]){c.beginPath();c.ellipse(x,2.035,.03,.014,x<5.5?.3:-.3,0,tau);b.pen('#2a130d')}c.beginPath();c.moveTo(5.35,1.99);c.quadraticCurveTo(5.34,2.07,5.42,2.055);c.moveTo(5.61,1.99);c.quadraticCurveTo(5.62,2.07,5.54,2.055);b.pen(null,'rgba(52,25,16,.6)',.012)
 smooth([[5.2,2.2],[5.34,2.155],[5.46,2.175],[5.57,2.155],[5.72,2.2],[5.6,2.34],[5.46,2.385],[5.31,2.335]],'#7c3b34');smooth([[5.24,2.205],[5.46,2.195],[5.68,2.205],[5.58,2.29],[5.46,2.31],[5.33,2.285]],'#f4efe6');for(const x of [5.34,5.4,5.46,5.52,5.58])path([[x,2.2],[x,2.295]],null,'rgba(120,100,92,.35)',.004,false)
 for(const [x,y,u,v] of [[5.08,2.08,5.14,2.34],[5.8,2.06,5.78,2.34]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(x<5.5?-.03:.04),(y+v)/2,u,v);b.pen(null,'rgba(50,25,16,.38)',.014)}
 // 頭巾。黄・橙の布の重なりと、黒い葉の柄、右の結び目。
 const wrap=[[4.72,1.78],[4.45,1.5],[4.36,1.1],[4.48,.72],[4.85,.47],[5.35,.34],[5.8,.36],[6.24,.56],[6.54,.98],[6.6,1.42],[6.5,1.78],[6.42,2.16],[6.16,2.08],[6.08,1.76],[6.02,1.46],[5.82,1.2],[5.44,1.1],[5.04,1.2],[4.82,1.46]]
 smooth(wrap,null);c.save();c.clip();c.fillStyle=grad(4.4,.4,6.5,2,'#c9701f','#e2a02c','#d98a22','#a84a16');c.fillRect(4.2,.2,2.6,2.1)
 for(let i=0;i<150;i++){const x=4.3+rnd()*2.3,y=.3+rnd()*1.8;path([[x,y],[x+(rnd()-.5)*.2,y+rnd()*.1],[x+(rnd()-.5)*.3,y+.04+rnd()*.13]],null,rnd()<.5?'rgba(150,48,14,.6)':'rgba(246,206,86,.7)',.009+rnd()*.012,false)}
 const frond=(x,y,l,a,k)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(l,l);for(const m of [-1,1])for(let i=0;i<7;i++){const t=i/7;c.beginPath();c.moveTo(t,0);c.quadraticCurveTo(t+.16,m*.13*(1.2-t*.6),t+.34,m*.34*(1.1-t*.8));c.quadraticCurveTo(t+.22,m*.08,t+.06,0);b.pen(i%3===1?k:'#15110f','#15110f',.012)}path([[-.1,0],[1.1,0]],null,'#15110f',.035,false);c.restore()}
 for(const [x,y,l,a,k] of [[4.62,1.4,.42,-1.2,'#7d9a3c'],[4.75,.98,.42,-.6,'#e9bf3f'],[5.1,1.02,.44,-.95,'#6f9440'],[5.35,.98,.46,-.35,'#e9bf3f'],[5.05,.68,.4,-.2,'#e9bf3f'],[5.75,1.02,.44,-.75,'#7d9a3c'],[5.95,1.35,.4,-.9,'#e9bf3f'],[5.6,.62,.42,.15,'#e9bf3f'],[6.15,1.05,.4,-.4,'#e9bf3f'],[6.12,1.75,.36,-1.1,'#7d9a3c'],[6.3,1.95,.36,-1.3,'#e9bf3f'],[4.5,1.0,.36,-1.35,'#e9bf3f'],[6.0,.6,.36,.7,'#7d9a3c'],[6.32,1.42,.34,-1.0,'#e9bf3f']])frond(x,y,l,a,k)
 for(const q of [[4.5,1.42,4.9,.86,5.75,.95],[4.62,1.62,5.0,1.0,5.9,1.24],[4.7,.62,5.6,.6,6.2,1.3],[5.6,.4,6.3,.78,6.16,1.7],[5.98,1.5,6.3,1.4,6.52,1.1],[6.12,1.95,6.24,1.6,6.5,1.5]]){c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[2],q[3],q[4],q[5]);b.pen(null,'rgba(70,26,8,.4)',.045);c.beginPath();c.moveTo(q[0],q[1]-.035);c.quadraticCurveTo(q[2],q[3]-.035,q[4],q[5]-.035);b.pen(null,'rgba(255,224,130,.35)',.02)}
 c.restore();smooth(wrap,null,'rgba(48,20,8,.75)',.014)
 // 首飾りと、茶とベージュの房。
 for(let i=0;i<27;i++){const t=i/26;disk(4.86+t*.98,2.9+Math.sin(t*Math.PI)*.2,.028,'#efe9df','#a99d92',.005)}
 for(const [x,y,n,u] of [[5.86,2.5,9,.02],[4.6,2.86,6,-.03]])for(let i=0;i<n;i++){smooth([[x-.06+u*i,y+i*.092],[x+u*i,y-.045+i*.092],[x+.065+u*i,y+i*.092],[x+.01+u*i,y+.055+i*.092]],i%2?'#d9b48b':'#a8693f','#5b3420',.006)}
}
// 画面はすべて独自の静止画。人物の話す映像は輪郭も含めて再現しない。
function screens(plate){
 plate('画面旅',1.24,.7,220,(b,w,h)=>{b.rect(0,0,w,h,'#e8eef2');b.text('♻ Material Reutilizado',.07,.08,.045,red,{weight:500});b.rect(.1,.13,.09,.07,'#fff');b.text('Fibra',.22,.19,.055,red);b.text('de carbono',.385,.19,.055,'#6c7178',{weight:400});b.path([[.12,.22],[.12,.55],[.6,.55]],null,'#8c9198',.004,false);drone(b,.72,.4,.2)})
 plate('画面車',1.24,.7,220,(b,w,h)=>{b.rect(0,0,w,h,'#e8eef2');b.text('♻ Material Reutilizado',.07,.08,.045,red,{weight:500});b.text('Rodas',.2,.18,.055,red);b.text('Reutilizadas',.4,.18,.055,'#6c7178',{weight:400});b.path([[.3,.42],[.42,.34],[.78,.33],[.92,.42],[.94,.52],[.28,.54]],'#c01f2c',ink,.008);b.path([[.44,.35],[.5,.27],[.72,.27],[.78,.34]],'#24262c');for(const x of [.42,.82]){b.disk(x,.55,.065,'#26262a');b.disk(x,.55,.03,'#a9adb2')}})
 plate('画面木琴',1.24,.7,220,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,w,h,'#4aa0d8','#c7e2ee'));for(let i=0;i<14;i++)b.rect(.16+i*.068,.3-i*.005,.05,.26+i*.006,i%2?'#a5562c':'#7d3a1e');b.path([[.13,.38],[1.12,.32]],null,'#eee',.012,false);b.path([[.13,.5],[1.12,.5]],null,'#eee',.012,false);for(let i=0;i<6;i++)b.path([[.25+i*.15,.1],[.29+i*.15,.3]],null,'#dcdfe4',.014,false)})
 plate('画面記号',1.24,.7,240,(b,w,h)=>{b.rect(0,0,w,h,'#f4f6f7');b.expo(.36,.19,.55,'#4a4c52')})
 plate('画面海',1.24,.7,200,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,0,h,'#3aa9b8','#2f97a6','#57bba9'));for(let i=0;i<240;i++)b.rect(b.rnd()*w,b.rnd()*h,.06,.004,'rgba(220,245,240,.25)');b.path([[.52,.38],[.74,.3],[.8,.33],[.58,.42]],'#f3f4f1','#3b5a86',.012);b.rect(.62,.33,.07,.03,'#2c4f8a')})
 plate('画面試合',1.24,.7,220,(b,w,h)=>{b.rect(0,0,w,h,'#a76d30');['#d9572f','#5f9f56','#e3b63c'].forEach((k,i)=>b.rect(i*w/3,0,w/3,.1,k));b.rect(0,.1,w,.09,'#1c1b1f');b.text('Nivel 1',w/2,.145,.06,'#fff',{align:'center'});b.path([[.12,.3],[1.12,.3],[1.2,.62],[.04,.62]],'#dba04a','#8a5320',.012);for(let j=0;j<4;j++)for(let i=0;i<8;i++){b.c.beginPath();b.c.ellipse(.21+i*.118+(i-3.5)*.004*j,.355+j*.07,.042,.024,0,0,tau);b.pen('#7d4a1c','#f1c06b',.005)}})
 plate('画面稲',.5,.88,220,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,0,h,'#b9dc6c','#5fa138'));for(let i=0;i<70;i++){const x=b.rnd()*w;b.path([[x,h],[x+(b.rnd()-.5)*.25,b.rnd()*.5]],null,i%2?'#3f8328':'#d6d168',.008,false)}b.rect(.19,.42,.16,.32,'#1b1c20');b.rect(.2,.44,.14,.28,'#eef3ee');b.rect(.215,.47,.11,.1,'#7fb24e');b.lines(.215,.59,.11,.1,4,'#76808a')})
 plate('画面水槽',.98,.58,260,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,0,h,'#1a6f80','#0f4d62','#4f6e54'));for(let i=0;i<26;i++){const x=b.rnd()*w;b.path([[x,h],[x+.03,h-.12-b.rnd()*.18],[x-.02,h-.2-b.rnd()*.2]],null,'#3f8a52',.014,false)}for(let i=0;i<30;i++)b.disk(b.rnd()*w,h-.02-b.rnd()*.06,.02+b.rnd()*.02,i%2?'#6f8f79':'#48695f');b.path([[.3,.29],[.4,.23],[.56,.23],[.68,.28],[.78,.22],[.76,.36],[.66,.32],[.52,.36],[.38,.35]],'#efe6e2','#b9555a',.006);for(const x of [.42,.52,.6])b.disk(x,.28,.025,'#d9525c');b.disk(.35,.285,.008,ink)})
 plate('画面柄',1.24,.7,200,(b,w,h)=>{b.rect(0,0,w,h,'#f3dfac');b.paisley(.45,.35,.24,-.2,0,-1);b.paisley(.98,.34,.2,2.6,1);b.flower(.12,.15,.08,red);b.flower(1.12,.6,.07,green,red)})
 plate('画面農地',1.24,.7,200,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,0,h,'#8fc4e0','#cfe3c6'));b.path([[0,.32],[.4,.26],[.9,.3],[w,.27],[w,h],[0,h]],'#5f9c3f');for(let i=0;i<20;i++)b.path([[i*.066,h],[.4+i*.022,.31]],null,'#3e7a2e',.01,false);drone(b,.7,.2,.12)})
 plate('画面健康',1.24,.7,200,(b,w,h)=>{b.rect(0,0,w,h,'#123248');for(let i=0;i<9;i++)b.disk(.62+.42*Math.cos(i*.7),.35+.25*Math.sin(i*.7),.04,null,'#58c3d6',.008);b.path([[.1,.38],[.38,.38],[.44,.2],[.52,.55],[.58,.3],[.62,.38],[1.14,.38]],null,'#b9f3e4',.014,false)})
 plate('投影一',3,1.62,120,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,0,h,'#bfe0e8','#5cc0c6','#1f8f9c'));b.path([[0,1.15],[.9,.95],[2,1.15],[3,.98],[3,h],[0,h]],'#efe0b8');for(let i=0;i<90;i++)b.rect(b.rnd()*w,.55+b.rnd()*.5,.2,.01,'rgba(255,255,255,.4)');b.path([[1.7,.66],[2.3,.66],[2.18,.8],[1.82,.8]],'#5a3a28');b.path([[1.98,.66],[1.98,.18],[2.34,.58]],'#f5f1e4')})
 plate('投影二',2.6,1.5,120,(b,w,h)=>{b.rect(0,0,w,h,'#f0d79d');b.paisley(.8,.72,.5,-.2,0,-1);b.paisley(1.95,.75,.45,2.6,1);b.flower(1.35,.3,.17,green,red);b.flower(1.4,1.2,.16,red);b.star(2.35,.25,.14)})
 plate('大画面',3.18,1.62,130,(b,w,h)=>{b.rect(0,0,w,h,b.grad(0,0,w,h,'#0b4f9c','#126fc2','#1b8fd0'));b.path([[1.3,0],[w,0],[w,.42],[2.6,.33],[1.9,.16]],'#7aa77a');b.path([[1.2,.02],[1.95,.24],[2.65,.42],[w,.52]],null,'#e8efe2',.05,false);for(let i=0;i<150;i++)b.rect(b.rnd()*w,b.rnd()*h,.08,.004,'rgba(200,230,250,.18)');b.path([[.2,1.42],[.62,1.28],[.66,1.35],[.28,1.5]],'#f7f8f6','#c4d2dd',.01);for(const [x,y] of [[1.72,.72],[2.0,.76],[2.5,.8]])b.path([[x,y],[x+.09,y-.02],[x+.08,y+.02]],'#fff')})
 plate('映像室',3.76,2.12,190,(b,w,h)=>{b.rect(0,0,w,h,'#eef7f7');b.brand(w/2,.78,.42);b.text('VISITMOZAMBIQUE.GOV.MZ',w/2,1.72,.07,'#5c6166',{align:'center',weight:500})})
}
function drone(b,x,y,s){for(const k of [-1,1])for(const q of [-.35,.35]){b.path([[x,y],[x+k*s,y+q*s]],null,'#2c2e33',s*.07,false);b.c.beginPath();b.c.ellipse(x+k*s,y+q*s-.01,s*.42,s*.06,0,0,tau);b.pen('rgba(80,86,94,.55)')}b.rect(x-s*.24,y-s*.13,s*.48,s*.27,'#24262b');b.disk(x,y+s*.2,s*.08,'#50555c')}
