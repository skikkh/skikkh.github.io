// 館内の印刷面と映像面。読めた題字・標語・注意書きだけを文字で描き、読めない本文は行と濃淡に留める。
// 上映は場面の印象を静止画で独自に描き、人物の顔や元映像の複製は使わない。
export const R={
 orn:[0,0,640,128],deskOrn:[708,0,256,128],yurt:[0,132,1024,220],valance:[0,356,512,92],foot:[516,356,508,92],
 opp:[1030,0,620,180],legacy:[1030,184,520,170],bold:[1030,358,620,200],logo:[1660,0,388,560],
 lives:[0,452,300,96],floor:[304,452,230,110],
 bannerK:[0,570,300,980],bannerA:[304,570,300,980],bannerB:[608,570,300,980],bannerR:[912,570,300,980],
 history:[1220,570,820,250],peace:[1220,824,820,250],innov:[1220,1078,820,250],rows:[1220,1332,820,200],scale:[1220,1536,820,250],impact:[1220,1790,820,250],
 notice:[0,1556,320,210],plate:[0,1772,320,270],board:[324,1556,320,480],entry:[648,1556,300,262],doc:[952,1556,262,180],sea:[952,1740,262,200],guide:[648,1822,300,216],
 brunei:[0,2050,760,500]
}
export const S={
 map:[0,0,900,500],find:[904,0,280,490],menu:[1188,0,280,490],film:[1472,0,280,490],wine:[1756,0,290,290],tablet:[1756,294,290,200],
 yurt:[0,504,1400,440],alem:[1404,504,640,250],grid:[1404,758,188,140],city:[1596,758,440,186],
 led:[0,948,1240,396],church:[1244,948,360,360],roads:[1608,948,440,440],world:[1244,1312,360,146],names:[0,1348,1240,110],lab:[1608,1392,436,66],
 mosque:[0,1462,680,490],forest:[684,1462,680,490],facet:[1368,1462,680,490]
}
export const inkSize=[2048,2560],screenSize=[2048,2048]
const kai='"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif'
const thin='"Avenir Next Condensed","Segoe UI","Noto Sans",'+kai
const script='"Snell Roundhand","Segoe Script","Brush Script MT",cursive'
const geo='Futura,"Avenir Next","Century Gothic",'+kai
// 国土の輪郭（経度・緯度）。Natural Earth 1:50m相当の概形を手で間引いた値。
export const kazakh=[[46.8,48.4],[47.1,49.2],[46.8,49.35],[48.2,49.9],[48.7,50.6],[50.8,51.7],[52.3,51.5],[53.4,51.5],[54.5,50.9],[55.7,50.55],[56.5,51.05],[57.5,50.9],[58.6,51.05],[59.5,50.55],[61.4,50.8],[61.6,51.4],[60,51.9],[61,52.6],[62.1,53],[61.2,53.3],[61.3,54],[65.2,54.35],[68.2,55],[70.8,55.3],[71.2,54.2],[73.4,53.45],[74.4,53.6],[76.5,54.2],[77.9,53.3],[80,50.8],[81.4,50.9],[83.4,51],[85.2,49.6],[87.3,49.1],[86.8,48.5],[85.7,48.4],[85.5,47.05],[83,47.2],[82.3,45.5],[80,44.9],[80.8,43.2],[80.2,42.2],[79.1,42.8],[75.8,42.9],[74.2,43.2],[73.4,42.6],[71,42.3],[70.9,42],[69.1,41.4],[68.2,40.7],[66.7,41.2],[66,42],[66.1,43],[64.9,43.7],[62,43.5],[61.1,44.4],[58.5,45.6],[56,45],[56,41.3],[54.9,41.9],[53.9,42.4],[52.5,41.8],[52.4,42.9],[51.3,43.2],[50.9,44.5],[53,45.3],[53.1,46.8],[51.2,47],[49.2,46.4],[48.5,46.6],[47,48]]
export const armenia=[[43.5,41.1],[43.8,41.2],[44.2,41.2],[44.6,41.25],[45,41.3],[45.2,41.05],[45.6,40.85],[45.4,40.6],[45.9,40.3],[45.6,40],[46,39.7],[46.5,39.55],[46.4,39.2],[46.55,38.9],[46.1,38.85],[46,39.3],[45.8,39.6],[45.3,39.6],[45,39.75],[44.8,39.7],[44.4,39.95],[44.1,40],[43.65,40.1],[43.7,40.5],[43.55,40.8]]
// 0〜1の枠へ。経度は緯度の余弦で縮める。
export function fit(shape,x,y,w,h){
 const a=shape.map(p=>p[0]),b=shape.map(p=>p[1]),x0=Math.min(...a),x1=Math.max(...a),y0=Math.min(...b),y1=Math.max(...b)
 return shape.map(([i,j])=>[x+w*(i-x0)/(x1-x0),y+h*(y1-j)/(y1-y0)])
}
function tools(c){
 let seed=8351
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function path(p,fill,line,close=true){
   c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
   if(fill){c.fillStyle=fill;c.fill()}
   if(line){c.strokeStyle=line[0];c.lineWidth=line[1];c.lineJoin='round';c.lineCap='round';c.stroke()}
 }
 function text(s,x,y,size,fill,font=kai,weight=400,align='left',max){
   c.font=weight+' '+size+'px '+font;c.fillStyle=fill;c.textAlign=align;c.textBaseline='alphabetic'
   if(max)c.fillText(s,x,y,max);else c.fillText(s,x,y)
 }
 // 読めない本文。行の位置と長さ、字の詰まりだけを残し、字にならない短い画を並べる。
 function lines(x,y,w,n,step,h,fill,last=.6){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
   c.fillStyle=fill
   for(let i=0;i<n;i++){
     const e=i===n-1?w*last:w-rnd()*w*.05,v=y+i*step,k=h*.17
     for(let u=0;u+h*.8<e;){
       const d=h*(.62+rnd()*.3),q=rnd()
       void[x+u,v+(q>.4?0:h*.3),d,k];void[x+u+d*(q>.5?.42:.05),v,k,h];void[x+u+(q>.7?d*.2:0),v+h*(.55+.27*q),d*.8,k]
       u+=d+h*(rnd()>.9?.7:.2)
     }
   }
 }
 function circle(x,y,r,fill,line){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2)
   if(fill){c.fillStyle=fill;c.fill()}
   if(line){c.strokeStyle=line[0];c.lineWidth=line[1];c.stroke()}
 }
 // 隣の図柄へ掛からないよう、割り当てた矩形の中だけに描く
 function within([x,y,w,h],draw){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw(x,y,w,h);c.restore()}
 return {c,rnd,rect,path,text,lines,circle,within}
}
// 三本ずつ交わるシャニラク。国旗と館章に共通する円の意匠。
function shanyrak(t,x,y,r,col,w,ring=w*1.5){
 const {c}=t
 t.circle(x,y,r,null,[col,ring])
 c.strokeStyle=col;c.lineWidth=w
 for(const s of [-1,1])for(const i of [-1,0,1]){
   const o=i*r*.2
   c.beginPath()
   const a=[x-r*.7*1+(-o)*.7,y-s*r*.7+s*(-o)*-.7],b=[x+r*.7+(-o)*.7,y+s*r*.7+s*(-o)*-.7]
   c.moveTo(a[0],a[1]);c.quadraticCurveTo(x-o*1.05,y+s*o*1.05-r*.1,b[0],b[1]);c.stroke()
 }
}
// 羊の角を対にした渦。幅と向きを変えて壁の帯、天幕、受付台に使う。
function horn(c,x,y,s,flip=1,turn=1){
 c.beginPath()
 for(let i=0;i<=26;i++){
   const a=i/26*Math.PI*1.75,r=s*(1-.72*i/26)
   const p=[x+flip*(s-r*Math.cos(a)),y-turn*r*Math.sin(a)]
   i?c.lineTo(...p):c.moveTo(...p)
 }
 c.stroke()
}
function ornament(t){
 const {c}=t
 // 金色の連続帯。山と谷に交互に渦が付き、間に三葉が入る。
 const [x,y,w,h]=R.orn
 c.strokeStyle='#fff';c.lineCap='round';c.lineJoin='round'
 for(let k=0;k<2;k++){
   const a=x+k*w/2,b=w/2
   c.lineWidth=14
   c.beginPath();c.moveTo(a,y+h*.86);c.bezierCurveTo(a+b*.2,y+h*.86,a+b*.24,y+h*.14,a+b*.5,y+h*.14)
   c.bezierCurveTo(a+b*.76,y+h*.14,a+b*.8,y+h*.86,a+b,y+h*.86);c.stroke()
   c.lineWidth=12
   horn(c,a+b*.34,y+h*.62,h*.17,1,1);horn(c,a+b*.66,y+h*.62,h*.17,-1,1)
   horn(c,a+b*.16,y+h*.36,h*.17,-1,-1);horn(c,a+b*.84,y+h*.36,h*.17,1,-1)
   for(const [u,v,s] of [[.5,.42,1],[0,.55,-1]])t.path([[a+b*u,y+h*(v-.17)],[a+b*u+9,y+h*v],[a+b*u,y+h*(v+.17)],[a+b*u-9,y+h*v]],'#fff')
 }
 // 受付台の飾り。中央で交わる帯が左右でハート形に開き、中に三葉の矢、上下に渦と葉先を置く。
 const [q,r,m,n]=R.deskOrn,X=q+m/2,Y=r+n/2
 c.lineWidth=9
 for(const s of [-1,1])for(const d of [-1,1]){
   c.beginPath();c.moveTo(X-s*16,Y-d*9);c.bezierCurveTo(X+s*22,Y+d*12,X+s*52,Y+d*56,X+s*92,Y+d*56);c.bezierCurveTo(X+s*132,Y+d*56,X+s*134,Y+d*10,X+s*100,Y+d*11);c.stroke()
   t.path([[X+s*99,Y+d*13],[X+s*106,Y+d*26],[X+s*99,Y+d*42],[X+s*92,Y+d*26]],'#fff')
   c.lineWidth=6;c.beginPath();c.moveTo(X+s*3,Y+d*22);c.bezierCurveTo(X+s*4,Y+d*52,X+s*34,Y+d*50,X+s*31,Y+d*34);c.bezierCurveTo(X+s*28,Y+d*22,X+s*14,Y+d*28,X+s*19,Y+d*36);c.stroke()
   t.path([[X+s*4,Y+d*47],[X+s*34,Y+d*48],[X+s*58,Y+d*60],[X+s*30,Y+d*57],[X,Y+d*55]],'#fff');c.lineWidth=9
 }
 for(const s of [-1,1]){t.path([[X+s*50,Y],[X+s*66,Y-8],[X+s*70,Y-20],[X+s*77,Y-7],[X+s*102,Y],[X+s*77,Y+7],[X+s*70,Y+20],[X+s*66,Y+8]],'#fff')}
}
function feltBand(t){
 const {c}=t,dark='#2a1713',cloth='#e9e6df'
 // 白い天幕に焦茶の帯。上向きの大きな角と、上辺から下がる三葉が交互に並ぶ。
 const [x,y,w,h]=R.yurt
 t.rect(x,y,w,h,cloth);t.rect(x,y+h-16,w,16,dark)
 for(let k=0;k<4;k++){
   const m=x+w/8+k*w/4,p=w/8
   for(const s of [-1,1]){
     // 裾へ広がる腕
     c.beginPath();c.moveTo(m,y+4);c.bezierCurveTo(m+s*p*.34,y+h*.2,m+s*p*.55,y+h*.62,m+s*p*.985,y+h*.86)
     c.bezierCurveTo(m+s*p*.7,y+h*.85,m+s*p*.62,y+h*.78,m+s*p*.5,y+h*.62);c.bezierCurveTo(m+s*p*.34,y+h*.42,m+s*p*.2,y+h*.3,m,y+h*.24)
     c.closePath();c.fillStyle=dark;c.fill()
     c.strokeStyle=dark;c.lineWidth=17;c.lineCap='round'
     horn(c,m+s*p*.05,y+h*.6,p*.25,s,1)
     c.beginPath();c.arc(m+s*p*.3,y+h*.66,p*.27,s>0?-.2:Math.PI+.2,s>0?Math.PI*.95:Math.PI*.05,s<0);c.stroke()
   }
   c.beginPath();c.moveTo(m,y+h*.12);c.lineTo(m,y+h*.72);c.lineWidth=12;c.stroke()
   const g=x+k*w/4
   for(const e of [g,k?null:x+w]){
     if(e===null)continue
     for(const s of [-1,1]){c.lineWidth=15;horn(c,e+s*2,y+h*.16,p*.22,s,-1)}
     t.path([[e,y+h*.04],[e+15,y+h*.36],[e,y+h*.62],[e-15,y+h*.36]],dark)
   }
 }
 const [a,b,d,e]=R.valance
 c.fillStyle=dark
 for(let i=0;i<8;i++){
   const l=a+i*d/8,g=d/8
   c.beginPath();c.moveTo(l,b);c.lineTo(l+g,b);c.lineTo(l+g,b+e*.36);c.quadraticCurveTo(l+g*.79,b+e*.36,l+g*.75,b+e*.68)
   c.quadraticCurveTo(l+g*.7,b+e*.98,l+g*.5,b+e*.98);c.quadraticCurveTo(l+g*.3,b+e*.98,l+g*.25,b+e*.68)
   c.quadraticCurveTo(l+g*.21,b+e*.36,l,b+e*.36);c.closePath();c.fill()
 }
 const [i,j,m,n]=R.foot
 t.rect(i,j,m,n,cloth);t.rect(i,j,m,9,dark);t.rect(i,j+n-9,m,9,dark)
 c.strokeStyle=dark;c.lineWidth=9
 for(let k=0;k<4;k++){
   const q=i+m/8+k*m/4
   for(const s of [-1,1]){horn(c,q+s*3,j+n*.56,16,s,1);horn(c,q+s*36,j+n*.42,13,s,-1)}
   c.beginPath();c.moveTo(q-m/8,j+n*.74);c.quadraticCurveTo(q-m/16,j+n*.86,q,j+n*.72);c.quadraticCurveTo(q+m/16,j+n*.86,q+m/8,j+n*.74);c.stroke()
 }
}
function golds(t){
 const {c}=t
 let [x,y,w]=R.opp
 t.text('Connecting',x+8,y+48,50,'#fff',script,700);t.text('Opportunities',x+4,y+140,86,'#fff','"Trebuchet MS",'+thin,700,'left',w-10)
 ;[x,y,w]=R.legacy
 t.text('Connecting',x+8,y+46,48,'#fff',script,700);t.text('The Legacy',x+4,y+136,90,'#fff','"Trebuchet MS",'+thin,700,'left',w-10)
 ;[x,y,w]=R.bold
 t.text('KAZAKHSTAN',x+w/2,y+82,74,'#fff',geo,500,'center',w-130)
 c.strokeStyle='#fff';c.lineWidth=7
 for(const s of [-1,1])for(const d of [-1,1])horn(c,x+w/2+s*264,y+56+d*14,13,s,d)
 t.text('BORN BOLD',x+w/2,y+184,100,'#fff',geo,700,'center',w-8)
 ;[x,y,w]=R.logo
 t.text('KAZAKHSTAN',x+w/2,y+56,56,'#fff',geo,600,'center',w-8);t.text('PAVILION',x+w/2,y+98,30,'#fff',geo,500,'center')
 shanyrak(t,x+w/2,y+282,150,'#fff',11,15)
 t.text('EXPO 2025',x+w/2,y+492,44,'#fff',geo,600,'center');t.text('OSAKA',x+w/2,y+534,34,'#fff',geo,500,'center')
 ;[x,y,w]=R.lives
 t.text('LIVES',x+w/2,y+82,88,'#fff','"Trebuchet MS",'+thin,700,'center',w-8)
 ;[x,y,w]=R.floor
 c.beginPath();c.ellipse(x+w/2,y+55,w/2-3,52,0,0,Math.PI*2);c.fillStyle='#14161a';c.fill()
 t.text('入口',x+w/2,y+56,40,'#f1f1ee',kai,600,'center');t.text('ENTRANCE',x+w/2,y+84,20,'#f1f1ee',kai,600,'center')
}
// 天井から下がる国名の幕。上は会場共通の円弧模様と世界地図、下に国旗。
function banner(t,r,jp,en,place,sdgs,flag){
 const {c}=t,[x,y,w,h]=r
 t.rect(x,y,w,h,'#f3f4f5');t.rect(x,y,w,64,'#d7cdec')
 for(const [u,q,col] of [[40,64,'#69b795'],[110,0,'#9f8fd4'],[190,64,'#1f52b0'],[262,0,'#b89be0']]){
   c.beginPath();c.arc(x+u,y+q,38,q?Math.PI:0,q?Math.PI*2:Math.PI);c.fillStyle=col;c.fill()
 }
 // 点描の地図。国の周辺だけを拡大した向きと、位置を示す輪と縦線。
 const [land,px,py]=place
 c.fillStyle='#8db6dd'
 for(let i=0;i<w/7;i++)for(let j=0;j<62;j++){
   const u=i*7+3,v=j*7+74
   if(land(u/w,(v-70)/436))c.fillRect(x+u-2.4,y+v-2.4,4.8,4.8)
 }
 const a=x+px*w,b=y+70+py*436
 for(let k=1;k<4;k++)for(let i=0;i<20+k*8;i++){const g=i/(20+k*8)*Math.PI*2;t.circle(a+Math.cos(g)*k*13,b+Math.sin(g)*k*13,1.9,'#2b66bd')}
 t.rect(a-1.6,b,3.2,y+508-b,'#2b62b8');t.rect(x,y+506,w,4,'#2b62b8');t.circle(a,b,8,'#e42b2d')
 t.text(jp,x+w/2,y+586,jp.length>7?24:jp.length>5?45:47,'#17191d',kai,500,'center',w-28);t.text(en,x+w/2,y+632,en.length>14?29:34,'#17191d',kai,700,'center',w-24)
 const n=Math.min(5,sdgs.length),s=30,left=x+w/2-(Math.min(6,sdgs.length+1)*s)/2
 sdgs.forEach((d,i)=>{
   const q=left+(i%5)*s,p=y+668+Math.floor(i/5)*(s+3)
   t.rect(q,p,s-3,s-3,d);t.rect(q+4,p+3,3,5,'#fff');t.rect(q+8,p+13,11,8,'rgba(255,255,255,.85)')
 })
 for(let i=0;i<12;i++){
   const g=i*Math.PI/6,q=left+(n<5||sdgs.length===5?n:sdgs.length%5)*s+14,p=y+681+(sdgs.length>5?33:0)
   c.beginPath();c.arc(q,p,9,g,g+.42);c.strokeStyle=['#e5243b','#dda63a','#4c9f38','#26bde2','#fcc30b','#a21942','#fd6925','#19486a','#0a97d9','#56c02b','#00689d','#dd1367'][i];c.lineWidth=5;c.stroke()
 }
 flag(x,y+760,w,220)
}
// 幕に描く範囲の陸地の概形（0〜1）。
const inside=(poly,x,y)=>{let r=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++)if((poly[i][1]>y)!==(poly[j][1]>y)&&x<(poly[j][0]-poly[i][0])*(y-poly[i][1])/(poly[j][1]-poly[i][1])+poly[i][0])r=!r;return r}
const afroEurasia=[[[-.02,.02],[.98,.02],[1.02,.42],[.9,.52],[.84,.62],[.78,.5],[.7,.47],[.66,.52],[.63,.44],[.56,.43],[.6,.5],[.52,.56],[.47,.45],[.42,.4],[.35,.41],[.3,.36],[.2,.34],[.12,.3],[-.02,.27]],
 [[-.02,.44],[.1,.4],[.26,.41],[.37,.44],[.43,.55],[.53,.6],[.47,.7],[.42,.8],[.37,.93],[.3,1],[.24,.97],[.2,.8],[.17,.68],[.08,.64],[-.02,.62]],[[.47,.78],[.52,.74],[.51,.86],[.47,.9]]]
const asiaPacific=[[[.1,.02],[1,.02],[.98,.14],[.8,.18],[.76,.27],[.7,.2],[.6,.22],[.58,.34],[.5,.42],[.45,.52],[.4,.46],[.34,.42],[.28,.52],[.2,.38],[.06,.34],[.02,.12]],
 [[.72,.24],[.79,.2],[.8,.28],[.73,.33]],[[.42,.55],[.5,.52],[.52,.62],[.45,.64]],[[.32,.52],[.42,.66],[.38,.67],[.3,.57]],[[.55,.4],[.6,.43],[.58,.52],[.54,.46]],[[.68,.6],[.82,.62],[.84,.68],[.72,.67]],
 [[.5,.78],[.62,.7],[.68,.73],[.74,.69],[.84,.83],[.8,.95],[.68,.92],[.52,.94]]]
const over=list=>(x,y)=>list.some(p=>inside(p,x,y))
function banners(t){
 const {c}=t
 banner(t,R.bannerK,'カザフスタン','Kazakhstan',[over(afroEurasia),.62,.22],['#fcc30b','#3f7e44','#4fb860','#19486a'],(x,y,w,h)=>{
   t.rect(x,y,w,h,'#22aecb')
   for(let i=0;i<24;i++){const a=i*Math.PI/12;t.path([[x+w/2+Math.cos(a-.05)*34,y+92+Math.sin(a-.05)*34],[x+w/2+Math.cos(a)*47,y+92+Math.sin(a)*47],[x+w/2+Math.cos(a+.05)*34,y+92+Math.sin(a+.05)*34]],'#ffd21f')}
   t.circle(x+w/2,y+92,31,'#ffd21f')
   for(const s of [-1,1])t.path([[x+w/2,y+158],[x+w/2+s*46,y+143],[x+w/2+s*78,y+104],[x+w/2+s*60,y+134],[x+w/2+s*30,y+147]],'#ffd21f')
   c.strokeStyle='#ffd21f';c.lineWidth=3.4
   for(let i=0;i<9;i++)for(const s of [-1,1])horn(c,x+14+s*1.5,y+16+i*23,6,s,i%2?1:-1)
 })
 banner(t,R.bannerA,'アルメニア','Armenia',[over(afroEurasia),.52,.26],['#c5192d','#fd6925','#fd9d24','#00689d','#19486a'],(x,y,w,h)=>{
   for(const [i,k] of ['#e3151b','#143f94','#f6a61c'].entries())t.rect(x,y+h*i/3,w,h/3+1,k)
 })
 banner(t,R.bannerB,'ブルネイ・ダルサラーム','Brunei Darussalam',[over(asiaPacific),.44,.56],['#3f7e44','#c5192d','#ff3a21','#a21942','#fcc30b','#fd9d24','#bf8b2e','#19486a'],(x,y,w,h)=>{
   t.rect(x,y,w,h,'#f4d413')
   t.path([[x,y+34],[x+w,y+124],[x+w,y+176],[x,y+86]],'#f7f7f5');t.path([[x,y+86],[x+w,y+176],[x+w,y+214],[x,y+124]],'#17171a')
   // 国章は小さく、月・翼・傘と両手の輪郭だけを赤で示す。
   const m=x+w/2,n=y+128,red='#cf2130'
   c.strokeStyle=red;c.lineWidth=9;c.beginPath();c.arc(m,n-4,42,.35,Math.PI-.35);c.stroke()
   t.rect(m-3,n-62,6,80,red);t.path([[m-28,n-38],[m,n-60],[m+28,n-38]],red);t.path([[m,n-84],[m+9,n-64],[m-9,n-64]],red)
   for(const s of [-1,1]){t.path([[m+s*8,n+2],[m+s*36,n-14],[m+s*34,n+4]],red);t.path([[m+s*62,n+30],[m+s*56,n-24],[m+s*70,n-46],[m+s*74,n+28]],red)}
   t.path([[m-52,n+44],[m,n+58],[m+52,n+44],[m+44,n+60],[m,n+72],[m-44,n+60]],red)
 })
 // 幕の裏。白地上部の青い行と、下の青地・白縁の境だけが読める。文面は未読のため描かない。
 const [x,y,w,h]=R.bannerR
 t.rect(x,y,w,h,'#eef1f4');t.lines(x+44,y+70,212,4,44,20,'#4f74b4',.8)
 c.beginPath();c.moveTo(x,y+430);c.bezierCurveTo(x+90,y+390,x+120,y+520,x+190,y+470);c.bezierCurveTo(x+240,y+440,x+260,y+520,x+w,y+500);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle='#2a63b4';c.fill()
 c.beginPath();c.moveTo(x+60,y+h);c.bezierCurveTo(x+40,y+800,x+180,y+830,x+210,y+720);c.bezierCurveTo(x+240,y+650,x+300,y+690,x+w,y+640);c.lineTo(x+w,y+h);c.closePath();c.fillStyle='#4f9ad2';c.fill()
}
// アルメニアの柱ごとの縦書き風の題字。壁では左へ倒し、本文は水平に組む。ここでは題字と本文を分けて描く。
function walls(t){
 const w='#eceae4',g='#c9c7c1'
 for(const [r,jp,am,en] of [[R.history,'歴史と文化','Պատմություն և մշակույթ','History & Culture'],[R.peace,'平和の交差点','','Crossroads of Peace'],[R.innov,'革新','',''],[R.scale,'規模','Ծավալում','Scale'],[R.impact,'','','Impact']]){
   const [x,y]=r
   if(jp)t.text(jp,x+6,y+58,46,g,kai,300)
   if(am)t.text(am,x+6,y+128,54,g,'"Noto Sans Armenian","Arial Unicode MS","Segoe UI",sans-serif',400,'left',800)
   if(en)t.text(en,x+4,y+222,96,w,thin,500,'left',806)
 }
 const [x,y]=R.rows
 for(const [i,n] of [5,6,6].entries())t.lines(x+4+i*276,y+6,256,n*2+2,13,8,'#e4e2db',.55)
 }
function cards(t){
 const {c}=t
 let [x,y,w,h]=R.notice
 t.rect(x,y,w,h,'#f4f5f5')
 t.path([[x,y],[x+92,y],[x+70,y+22],[x+30,y+30],[x+16,y+62],[x,y+82]],'#d8343f');t.path([[x+w,y],[x+w-70,y],[x+w-44,y+26],[x+w-22,y+60],[x+w,y+74]],'#2459a8')
 t.path([[x,y+h],[x,y+h-66],[x+28,y+h-40],[x+52,y+h]],'#2459a8');t.path([[x+w,y+h],[x+w,y+h-70],[x+w-34,y+h-44],[x+w-88,y+h]],'#d8343f')
 t.circle(x+w/2,y+70,34,null,['#d2262d',8]);t.path([[x+w/2-22,y+48],[x+w/2+22,y+92]],null,['#d2262d',7],false)
 t.path([[x+w/2-12,y+88],[x+w/2-10,y+62],[x+w/2-3,y+50],[x+w/2+4,y+66],[x+w/2+14,y+70],[x+w/2+10,y+90]],'#4b4e55')
 t.text('展示品に触らないで下さい',x+w/2,y+140,22,'#222529',kai,600,'center');t.text('Please do not touch the exhibits',x+w/2,y+168,17,'#222529',kai,600,'center')
 ;[x,y,w,h]=R.board
 t.rect(x,y,w,h,'#f2f2f1')
 t.text('Commons-F（3カ国）',x+w/2,y+42,29,'#191a1c',kai,700,'center',300);t.text('カザフスタン・アルメニア・ブルネイ',x+w/2,y+68,15,'#191a1c',kai,500,'center',290)
 t.text('全３ヵ国見る',x+16,y+116,31,'#191a1c',kai,700);t.rect(x+16,y+122,180,3,'#191a1c');t.rect(x+36,y+130,140,26,'#b8bac0');t.text('待ち時間あり',x+42,y+151,21,'#191a1c',kai,700)
 t.text('Kazakhstan first,',x+106,y+182,17,'#303236',kai,500,'center');t.text('then Armenia & Brunei',x+112,y+205,17,'#303236',kai,500,'center');t.text('Wait in queue',x+108,y+228,17,'#303236',kai,500,'center')
 const arrow=(a,b,s)=>t.path([[a,b],[a+s*34,b-27],[a+s*34,b-9],[a+s*66,b-9],[a+s*66,b+52],[a+s*46,b+52],[a+s*46,b+9],[a+s*34,b+9],[a+s*34,b+27]],'#17181a')
 arrow(x+236,y+130,1)
 const f=(i,a,b,u,v)=>{
   if(i===0){t.rect(a,b,u,v,'#24a9cb');t.circle(a+u/2,b+v/2,v*.22,'#f6d02b')}
   if(i===1)['#d92229','#20468f','#eea62b'].forEach((k,j)=>t.rect(a,b+v*j/3,u,v/3+.5,k))
   if(i===2){t.rect(a,b,u,v,'#f2d31c');t.path([[a,b+v*.16],[a+u,b+v*.56],[a+u,b+v*.8],[a,b+v*.4]],'#f6f6f4');t.path([[a,b+v*.4],[a+u,b+v*.8],[a+u,b+v],[a,b+v*.58]],'#1a1a1c');t.circle(a+u/2,b+v*.52,v*.2,null,['#c9282f',5])}
 }
 for(let i=0;i<3;i++)f(i,x+14+i*100,y+244,92,48)
 t.rect(x+10,y+306,300,2,'#26282b')
 t.text('アルメニアとブルネイ',x+184,y+338,22,'#191a1c',kai,700,'center',220);t.text('２か国のみ見る',x+184,y+364,21,'#191a1c',kai,700,'center');t.rect(x+122,y+370,124,20,'#b8bac0');t.text('待ち時間なし',x+184,y+386,17,'#191a1c',kai,700,'center')
 t.text('Armenia & Brunei only',x+186,y+408,15,'#303236',kai,500,'center');t.text('No waiting time.',x+186,y+426,15,'#303236',kai,500,'center')
 arrow(x+12,y+348,1);f(1,x+82,y+434,86,42);f(2,x+180,y+434,86,42)
 ;[x,y,w,h]=R.entry
 t.rect(x,y,w,h,'#f1f1ef');t.path([[x+8,y+12],[x+30,y+20],[x+46,y+64],[x+34,y+108],[x+12,y+134]],'#1b4576');t.path([[x+w-64,y+h],[x+w-44,y+h-40],[x+w-16,y+h-64],[x+w,y+h-70],[x+w,y+h]],'#c4222c')
 t.text('入口',x+w/2+8,y+126,92,'#1d2329',kai,600,'center');t.text('ENTRANCE',x+w/2,y+196,34,'#16304e',kai,700,'center')
 // 円卓の資料。地域図は国の塗り分けの配置、紙面は段組みだけを残す。
 ;[x,y,w,h]=R.sea
 t.rect(x,y,w,h,'#f7f3ec')
 for(const [p,k] of [[[[20,18],[150,10],[196,34],[150,54],[96,48],[40,60]],'#f0d02c'],[[[52,58],[92,50],[110,74],[88,104],[60,86]],'#d9432f'],[[[96,84],[122,74],[132,96],[108,104]],'#3ba0d8'],[[[118,48],[140,60],[142,96],[132,98],[126,70]],'#58ae58'],[[[84,106],[96,112],[112,138],[104,142]],'#b34f9b'],[[[60,124],[128,162],[124,170],[62,134]],'#8fbf33'],[[[146,124],[178,108],[182,134],[158,144]],'#79b72f'],[[[150,118],[176,104],[180,110],[156,124]],'#b34f9b'],[[[196,58],[212,70],[206,98],[196,82]],'#e88f2c'],[[[128,176],[220,182],[216,190],[130,184]],'#8fbf33']])t.path(p.map(([a,b])=>[x+a,y+b]),k)
 for(const [s,a,b] of [['ミャンマー',34,54],['ベトナム',148,80],['ブルネイ',182,102],['マレーシア',112,122],['シンガポール',30,188]])t.text(s,x+a,y+b,11,'#24262a',kai,600)
 ;[x,y,w,h]=R.doc
 t.rect(x,y,w,h,'#f8f5f0');t.rect(x+16,y+20,62,66,'#e8a33a');t.lines(x+92,y+24,150,9,8,3,'#8d8a87');t.lines(x+16,y+104,226,7,9,3.2,'#97938f');t.rect(x+160,y+128,70,38,'#8f6d4c')
 ;[x,y,w,h]=R.guide
 t.rect(x,y,w,h,'#cfe2ec');t.path([[x+20,y+18],[x+140,y+8],[x+160,y+58],[x+94,y+92],[x+36,y+66]].map(p=>p),'#eee0a0');t.path([[x+146,y+120],[x+208,y+92],[x+214,y+134],[x+162,y+150]],'#e6c93a');t.lines(x+182,y+30,96,6,11,3.6,'#77848f')
 ;[x,y,w,h]=R.plate
 t.rect(x,y,w,h,'#50535a');t.lines(x+24,y+34,190,8,17,5,'#d4d4d1');t.rect(x+232,y+34,64,64,'#1b1d20');t.lines(x+24,y+196,150,3,17,5,'#b9b9b6')
}
function brunei(t){
 let [x,y,w]=R.brunei
 const f='"Arial Black","Helvetica Neue",'+kai
 t.text('BRUNEI',x+w/2,y+130,142,'#fff',f,900,'center',w-40);t.text('DARUSSALAM',x+w/2,y+224,84,'#fff',f,800,'center',w-40)
 t.text('ブルネイ',x+w/2,y+356,128,'#fff',kai,800,'center',w-120);t.text('ダルサラーム',x+w/2,y+466,94,'#fff',kai,800,'center',w-70)
}
export function drawInk(c){
 const t=tools(c)
 t.within([0,0,1024,132],()=>ornament(t));t.within([0,132,1024,316],()=>feltBand(t));golds(t);banners(t);walls(t);cards(t);brunei(t)
}
function kazakhScreens(t){
 const {c}=t
 let [x,y,w,h]=S.map
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 // 起伏を付けた国土図。州名は読めたものだけ。
 const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#5f7f72');g.addColorStop(.45,'#b3a37c');g.addColorStop(.75,'#8f9b7a');g.addColorStop(1,'#c9d3cd')
 c.fillStyle=g;c.fillRect(x,y,w,h)
 for(let i=0;i<900;i++){
   const a=x+t.rnd()*w,b=y+t.rnd()*h,l=8+t.rnd()*24,q=t.rnd()*3
   t.path([[a,b],[a+l*Math.cos(q),b+l*.5*Math.sin(q)]],null,[i%3?'rgba(238,232,205,.24)':'rgba(47,63,50,.27)',2+t.rnd()*3],false)
 }
 for(let i=0;i<13;i++){
   let a=x+w*t.rnd(),b=y+h*t.rnd();const p=[[a,b]]
   for(let j=0;j<16;j++){a+=t.rnd()*40-12;b+=t.rnd()*34-17;p.push([a,b])}
   t.path(p,null,['rgba(240,226,176,.66)',2.2],false)
 }
 for(const [s,u,v,z] of [['Astana',.565,.3,34],['West Kazakhstan',.045,.27,21],['Region',.085,.32,21],['Aktobe Region',.27,.42,20],['Atyrau Region',.055,.48,20],['Turkestan Region',.5,.79,19]])t.text(s,x+w*u,y+h*v,z,'#f4f3ea','Georgia,'+kai,600)
 t.circle(x+w*.63,y+h*.345,6,'#fff')
 c.restore()
 // 天幕の横長画面。館章の円盤を中心に光の糸と粒が両側へ流れる。
 ;[x,y,w,h]=S.yurt
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 const b=c.createLinearGradient(x,y,x,y+h);b.addColorStop(0,'#3a2d2a');b.addColorStop(.6,'#4a3626');b.addColorStop(1,'#2b1f1b');c.fillStyle=b;c.fillRect(x,y,w,h)
 const cx=x+w*.52,cy=y+h*.55
 for(const [s,e,k] of [[-1,.3,8],[-1,.78,8],[1,.2,9],[1,.82,9]])for(let i=0;i<k;i++){
   c.beginPath();c.moveTo(cx+s*70,cy-6+i*1.6);c.bezierCurveTo(cx+s*w*.18,cy+(e-.55)*h*.1,cx+s*w*.3,y+h*(1.1-e)+i*5,cx+s*w*.53,y+h*e+i*5.4)
   c.strokeStyle='rgba(255,'+(186+i*4)+',92,'+(.42+.06*i)+')';c.lineWidth=2.1;c.stroke()
 }
 for(let i=0;i<620;i++){
   const a=t.rnd()*Math.PI*2,r=130+Math.pow(t.rnd(),.7)*250
   t.circle(cx+Math.cos(a)*r*1.35,cy+Math.sin(a)*r*.72,1+t.rnd()*2.6,'rgba(255,'+(205+t.rnd()*50|0)+',150,'+(.35+.6*t.rnd())+')')
 }
 for(let i=6;i;i--)t.circle(cx,cy,118+i*9,'rgba(255,178,44,.09)')
 t.circle(cx,cy,118,'#f4b51d');t.circle(cx,cy,101,'#e0930e');shanyrak(t,cx,cy,96,'#f5efcf',9,8)
 c.restore()
 // 三つの縦画面。アーチ形の額と操作の案内。
 for(const [r,k] of [[S.find,0],[S.film,1]]){
   ;[x,y,w,h]=r
   t.rect(x,y,w,h,'#10201f');c.strokeStyle='rgba(120,176,120,.6)';c.lineWidth=3
   for(const s of [-1,1])for(const i of [0,1]){horn(c,x+w/2+s*(w/2-26),y+34+i*406,14,-s,i?1:-1)}
   const m=x+w/2,a=w*.43
   c.beginPath();c.arc(m,y+a+22,a,Math.PI,0);c.lineTo(m+a,y+330);c.lineTo(m-a,y+330);c.closePath()
   const s=c.createLinearGradient(x,y+20,x,y+330);s.addColorStop(0,k?'#2d64b4':'#3f97c9');s.addColorStop(.6,k?'#e6a75c':'#a9d9e6');s.addColorStop(1,k?'#23435f':'#4e8c8e');c.fillStyle=s;c.fill()
   if(k)for(let i=0;i<11;i++)t.rect(m-a+8+i*21,y+330-(58+((i*37)%71)),15,58+((i*37)%71),i%3?'#1c3550':'#31587a')
   else {
     // 球形の曲面ガラス建築の印象
     const q=y+204,r=100
     t.circle(m,q,r,'#cfe9ee')
     for(let i=-6;i<7;i++){
       const e=i/7,l=r*Math.sqrt(1-e*e)
       c.beginPath();c.ellipse(m,q+r*e,l,l*.17,0,0,Math.PI);c.strokeStyle='#6fa9ba';c.lineWidth=2;c.stroke()
       for(let j=0;j<11;j++){const z=(j+.5*(i&1))/11*2-1,u=m+l*Math.sin(z*1.5),f=i===6?0:r*Math.sqrt(1-((i+1)/7)**2);t.path([[u,q+r*e+l*.17*Math.cos(z*1.5)],[m+f*Math.sin((z+.09)*1.5),q+r*(i+1)/7+f*.17*Math.cos((z+.09)*1.5)]],null,['rgba(79,137,156,.75)',1.6],false)}
     }
     t.path([[m-62,q+34],[m,q+58],[m+66,q+30],[m+52,q+86],[m-46,q+88]],'rgba(38,84,104,.42)')
     t.rect(m-a,y+298,a*2,32,'#b9c9c4');for(let i=0;i<17;i++)t.circle(m-a+8+i*14,y+300+(i*5)%7,7+(i%3)*2,['#5f9a4f','#86b562','#47803f'][i%3])
   }
   t.text('カザフスタンを見つけよう',m,y+366,19,'#f3f6f0',kai,600,'center',w-20);t.text('Find Kazakhstan',m,y+390,19,'#f3f6f0',kai,600,'center')
   t.circle(m,y+430,17,null,['#8fd04a',5]);t.text('TOUCH HERE',m,y+470,14,'#dfe8dd',kai,600,'center')
 }
 ;[x,y,w,h]=S.menu
 t.rect(x,y,w,h,'#17302f');for(let i=0;i<7;i++)t.rect(x,y+i*70,w,36,i%2?'rgba(214,178,63,.33)':'rgba(66,122,136,.36)')
 t.text('カザフスタン',x+24,y+46,24,'#f7f7f2',kai,700);t.text('未来はすでにここにある',x+24,y+76,19,'#f7f7f2',kai,600,'left',230)
 for(const [i,s] of ['ユーラシア|の自然の宝','カザフ犬種|草原の誇り'].entries()){
   t.rect(x+20,y+110+i*112,240,98,'rgba(240,246,244,.17)');t.rect(x+28,y+120+i*112,78,76,i?'#e4ecea':'#8c6a45')
   s.split('|').forEach((v,j)=>t.text(v,x+122,y+152+i*112+j*25,18,'#fbfbf7',kai,600))
 }
 t.path([[x+52,y+292],[x+66,y+262],[x+82,y+270],[x+88,y+296]],'#4d5355');t.lines(x+28,y+356,220,3,20,6,'rgba(238,242,235,.72)');t.circle(x+140,y+448,14,null,['#8fd04a',4])
 ;[x,y,w,h]=S.alem
 const q=c.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#33424f');q.addColorStop(1,'#56666f');c.fillStyle=q;c.fillRect(x,y,w,h)
 t.text('ALEM',x+w*.4,y+112,104,'#f4f6f7',kai,800,'center');t.text('Astana Life Ex-Situ Machine',x+w*.4,y+158,29,'#f4f6f7',kai,500,'center')
 c.strokeStyle='#b8c4cb';c.lineWidth=2;c.beginPath();c.moveTo(x+36,y+128);c.lineTo(x+36,y+182);c.lineTo(x+112,y+182);c.moveTo(x+400,y+182);c.lineTo(x+476,y+182);c.lineTo(x+476,y+128);c.stroke()
 t.text('Heart Center Foundation & University Medical Center',x+20,y+230,16,'#dfe5e8',kai,500)
 t.rect(x+584,y+190,42,46,'#eef1f2');for(let i=0;i<120;i++)t.rect(x+586+(i%11)*3.6,y+193+((i*7)%12)*3.4,3,3,i%3?'#33424f':'#eef1f2')
}
function armenianScreens(t){
 const {c}=t
 let [x,y,w,h]=S.led
 t.rect(x,y,w,h,'#15171b')
 t.text('Armenia',x+w*.072,y+h*.63,176,'#e9ebec',thin,300,'left',w*.42);t.circle(x+w*.522,y+h*.49,5,'#e9ebec');t.text('アルメニア',x+w*.55,y+h*.63,64,'#c9cdd0',kai,200,'left',w*.3)
 // 円卓1。教会の映像の場面と日本語字幕。
 ;[x,y,w,h]=S.church
 const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#5fb9df');g.addColorStop(.5,'#cfe8ea');g.addColorStop(.62,'#9bb469');g.addColorStop(1,'#6b8d3f');c.fillStyle=g;c.fillRect(x,y,w,h)
 t.path([[x,y+206],[x+90,y+150],[x+150,y+186],[x+240,y+128],[x+w,y+200],[x+w,y+240],[x,y+240]],'#7f98a4')
 t.rect(x+96,y+176,164,84,'#c48d62');t.path([[x+90,y+178],[x+178,y+146],[x+266,y+178]],'#9b6747');t.rect(x+152,y+104,52,50,'#cf9a6c');t.path([[x+144,y+106],[x+178,y+48],[x+212,y+106]],'#a4694a')
 for(const u of [112,170,232])t.rect(x+u,y+204,14,34,'#5c3a2b')
 for(let i=0;i<46;i++)t.circle(x+t.rnd()*w,y+262+t.rnd()*96,2+t.rnd()*4,i%3?'#7aa14c':'#c14b5c')
 t.text('西暦301年',x+w/2,y+282,22,'#fff',kai,700,'center');t.text('アルメニアはキリスト教を',x+w/2,y+306,16,'#fff',kai,600,'center');t.text('国教とした',x+w/2,y+328,16,'#fff',kai,600,'center')
 // 円卓2。国境の稜線と都市を結ぶ道。
 ;[x,y,w,h]=S.roads
 t.rect(x,y,w,h,'#3b3a36')
 for(let i=0;i<60;i++){const a=x+t.rnd()*w,b=y+t.rnd()*h;t.path([[a,b],[a+18+t.rnd()*30,b+t.rnd()*20-10]],null,['rgba(96,93,84,.6)',4],false)}
 const edge=fit(armenia,x+66,y+56,270,250)
 t.path(edge,'rgba(110,104,90,.5)',['#f5f2e2',3.4])
 const hub=[[104,84],[152,116],[140,172],[186,150],[214,196],[258,232],[300,270],[238,132],[118,132]]
 for(const [a,b,k] of [[0,1,'#e8dc6a'],[1,2,'#5fd6d0'],[1,3,'#f4f4ee'],[3,4,'#e8dc6a'],[4,5,'#f4f4ee'],[5,6,'#5fd6d0'],[3,7,'#c861cf'],[2,8,'#e8dc6a'],[2,4,'#5fd6d0']]){
   const p=hub[a],q=hub[b],m=[(p[0]+q[0])/2+t.rnd()*26-13,(p[1]+q[1])/2+t.rnd()*26-13]
   t.path([p,m,q].map(v=>[x+v[0],y+v[1]]),null,[k,3.4],false)
 }
 for(const p of hub)t.circle(x+p[0],y+p[1],5.5,'#fff')
 t.path([[x+330,y+120],[x+366,y+186],[x+350,y+246],[x+392,y+300]],null,['#5fc9c6',3],false);t.path([[x+20,y+320],[x+150,y+330],[x+260,y+356],[x+350,y+346]],null,['#8a867a',4],false)
 t.text('Contributing to',x+w/2,y+338,18,'#fff',kai,700,'center');t.text('Regional Peace and Stability',x+w/2,y+360,18,'#fff',kai,700,'center',290);t.text('地域の平和と安定への貢献',x+w/2,y+386,18,'#fff',kai,700,'center')
 ;[x,y,w,h]=S.city
 t.rect(x,y,w,h,'#24231f')
 t.text('Armenia',x+20,y+44,30,'#fff',kai,700);t.text('Your Next Business',x+20,y+76,22,'#fff',kai,600);t.text('Destination',x+20,y+102,22,'#fff',kai,600);t.text('アルメニア',x+20,y+138,24,'#fff',kai,600);t.text('あなたのビジネスが飛躍する場所',x+20,y+168,19,'#fff',kai,600)
 // 円卓4。等高線と谷に映る収穫の色。
 ;[x,y,w,h]=S.wine
 t.rect(x,y,w,h,'#4b4a45')
 for(let i=0;i<13;i++){c.beginPath();for(let a=0;a<=40;a++){const q=a/40*Math.PI*2,r=(18+i*13)*(1+.13*Math.sin(3*q+i*.4)+.07*Math.sin(5*q)),p=[x+196+r*Math.cos(q)*.9,y+206+r*Math.sin(q)*.7];a?c.lineTo(...p):c.moveTo(...p)}c.strokeStyle='rgba(148,144,130,.75)';c.lineWidth=2;c.stroke()}
 t.path([[x,y],[x+w,y],[x+w,y+70],[x+210,y+104],[x+130,y+92],[x+60,y+136],[x,y+120]],'#b8533a');t.path([[x+20,y],[x+150,y],[x+120,y+60],[x+40,y+74]],'#e79a48');t.path([[x+150,y+10],[x+w,y],[x+w,y+48],[x+210,y+70]],'#6a8d46')
 t.text('Rich Winemaking',x+14,y+104,19,'#fff',kai,700);t.text('Heritage',x+14,y+126,19,'#fff',kai,700)
 ;[x,y,w,h]=S.tablet
 const e=c.createLinearGradient(x,y,x+w,y+h);e.addColorStop(0,'#f3dc62');e.addColorStop(1,'#d9c83e');c.fillStyle=e;c.fillRect(x,y,w,h);t.rect(x+132,y+88,26,22,'#fff')
 ;[x,y,w,h]=S.world
 t.text('2027',x+10,y+40,38,'#fff',geo,800);t.text('Since then it has spread worldwide,',x+10,y+62,14,'#fff',kai,700);t.text('with centers in multiple countries around the world.',x+10,y+80,14,'#fff',kai,700,'left',340)
 t.text('それ以来、世界各地に広がり、',x+10,y+106,15,'#fff',kai,600);t.text('世界中の複数の国にセンターが設けられています。',x+10,y+126,15,'#fff',kai,600,'left',340)
 ;[x,y,w,h]=S.names
 // 2025年9月の動画で読めた拠点と年。七行ずつに分けて置く。
 const place=[
   ['#e2ffdf','#c45cf0',['Active','Paris 2018','Tirana 2020','Berlin 2020','Kyiv 2021','Lyon 2022','Coimbra 2023','Mannheim 2024','Marseille 2024','Lisbon 2024','Hirschaid 2025','Takasaki 2025','Los Angeles 2025']],
   ['#f1fbe4','#d9ffe9',['Planned','Lüdenscheid 2025','Buenos Aires 2025','Amsterdam 2025','Essen 2025','Saarbrücken 2025','Kutaisi 2025','Astana 2026','Montevideo 2026','Düsseldorf 2026','Frankfurt 2026','Köln 2026','Bilbao 2026']],
   ['#f1fbe4','',['Braga 2026','Luanda 2026','Málaga 2027']],
   ['#d6e8ff','#ffffff',['Future','Caleta Olivia 2026','Ushuaia 2026','Barcelona 2026','Bengaluru 2026','Mumbai 2026','Pittsburgh 2027','São Paulo 2027','Tunis 2027','Chișinău 2027']]]
 let q=x
 for(const [ink,dot,list] of place)for(let a=0;a<list.length;a+=7,q+=176)for(const [i,s] of list.slice(a,a+7).entries()){
   const head=dot&&a+i===0;if(head)t.circle(q+5,y+8,4.5,dot)
   t.text(s,q+(head?14:16),y+12+i*15,12.5,ink,geo,head?800:700,'left',154)
 }
 ;[x,y,w,h]=S.lab
 t.rect(x,y,w,h,'#2f2e2b');t.text('In workshops, they work in teams on hands-on projects,',x+6,y+15,14,'#8ff0de',kai,600,'left',424);t.text('led by workshop leaders who are industry professionals.',x+6,y+31,14,'#8ff0de',kai,600,'left',424)
 t.text('ワークショップでは、その道の専門家であるリーダーの指導の',x+6,y+47,13,'#8ff0de',kai,600,'left',424);t.text('もと、実践的なプロジェクトにチームで取り組みます。',x+6,y+62,13,'#8ff0de',kai,600,'left',424)
 ;[x,y,w,h]=S.grid
 t.rect(x,y,w,h,'#7d9b56');t.circle(x+44,y+48,40,'#a5bf75');t.circle(x+142,y+88,46,'#5e8143')
 t.text('+200%',x+w/2,y+46,42,'#fff',geo,800,'center',w-12);t.text('Excellent Grades',x+w/2,y+70,19,'#fff',kai,700,'center');t.text('in School',x+w/2,y+92,19,'#fff',kai,700,'center');t.text('学校では+200%の優秀な成績',x+w/2,y+118,13,'#fff',kai,700,'center',w-10)
}
function bruneiScreens(t){
 const {c}=t
 let [x,y,w,h]=S.mosque
 let g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#3a8bc6');g.addColorStop(.6,'#b5dbe8');g.addColorStop(.61,'#4f93b0');g.addColorStop(1,'#2c6687');c.fillStyle=g;c.fillRect(x,y,w,h)
 for(let i=0;i<26;i++)t.circle(x+40+t.rnd()*600,y+60+t.rnd()*120,16+t.rnd()*34,'rgba(255,255,255,.2)')
 const dome=(m,b,r,k='#e2a93a')=>{c.beginPath();c.moveTo(m-r,b);c.bezierCurveTo(m-r*1.25,b-r*.95,m-r*.3,b-r*1.2,m,b-r*1.72);c.bezierCurveTo(m+r*.3,b-r*1.2,m+r*1.25,b-r*.95,m+r,b);c.closePath();c.fillStyle=k;c.fill()}
 t.rect(x+150,y+214,380,86,'#f0eee6');t.rect(x+262,y+168,156,60,'#f7f5ee');dome(x+340,y+170,64)
 for(const u of [176,236,444,504]){t.rect(x+u-17,y+186,34,40,'#f4f2ea');dome(x+u,y+188,17)}
 for(const u of [112,568]){t.rect(x+u-12,y+108,24,192,'#f3f1e8');t.rect(x+u-18,y+150,36,8,'#dcd8c8');t.rect(x+u-9,y+90,18,20,'#f6f4ec');dome(x+u,y+92,12)}
 for(let i=0;i<15;i++){const u=x+162+i*25;c.beginPath();c.arc(u+7,y+254,7,Math.PI,0);c.lineTo(u+14,y+296);c.lineTo(u,y+296);c.closePath();c.fillStyle='#8aa2ab';c.fill()}
 for(let i=0;i<60;i++)t.rect(x+100+t.rnd()*480,y+306+t.rnd()*120,20+t.rnd()*60,2.5,'rgba(244,238,220,.4)')
 t.text("Jame' Asr Hassanil Bolkiah Mosque",x+w/2,y+h-34,27,'#fff',kai,600,'center')
 // 熱帯雨林。遠くまで続く樹海から、一本の大木の樹冠が抜き出る。
 ;[x,y,w,h]=S.forest
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#a9c6da');g.addColorStop(.3,'#dfe8ea');g.addColorStop(.36,'#8fa89c');g.addColorStop(1,'#3f6a35');c.fillStyle=g;c.fillRect(x,y,w,h)
 for(let i=0;i<22;i++){c.beginPath();c.ellipse(x+t.rnd()*w,y+22+t.rnd()*96,40+t.rnd()*70,9+t.rnd()*13,0,0,Math.PI*2);c.fillStyle='rgba(255,255,255,.3)';c.fill()}
 t.path([[x,y+158],[x+120,y+146],[x+260,y+154],[x+420,y+142],[x+560,y+152],[x+w,y+146],[x+w,y+200],[x,y+200]],'#7f9d97')
 for(let i=0;i<520;i++){const v=t.rnd(),r=5+v*20;t.circle(x+t.rnd()*w,y+172+v*(h-180),r,['#4b7340','#5c8748','#39602f','#6f9a52'][i%4])}
 t.path([[x+318,y+h],[x+330,y+360],[x+262,y+262],[x+334,y+330],[x+346,y+230],[x+356,y+326],[x+436,y+254],[x+366,y+366],[x+378,y+h]],'#8c7657')
 for(let i=0;i<640;i++){
   const q=t.rnd()*Math.PI*2,r=Math.sqrt(t.rnd()),u=x+342+Math.cos(q)*r*212,v=y+226+Math.sin(q)*r*126-(1-r)*34,z=6+t.rnd()*13,l=(y+350-v)/250
   c.beginPath();c.ellipse(u,v,z,z*.62,t.rnd()*3,0,Math.PI*2);c.fillStyle=l>.62?['#9cc65c','#86b54c','#acd06a'][i%3]:l>.34?['#6ea342','#5d9239','#7db04d'][i%3]:['#40722e','#4e8335','#376528'][i%3];c.fill()
 }
 t.text('Ulu Temburong',x+w/2,y+h-62,28,'#fff',kai,600,'center');t.text('National Park',x+w/2,y+h-28,28,'#fff',kai,600,'center')
 c.restore()
 // 礼拝堂内部の多面体装飾の印象
 ;[x,y,w,h]=S.facet
 t.rect(x,y,w,h,'#6b4b35')
 // 格子の節をずらした続きの面。面ごとに明るさを変え、暗い目地で区切る。
 const cols=['#f3ead9','#e2cdb0','#c9a47e','#fbf6ea','#b48a64','#ead9bd','#d8bd9c']
 for(let k=0;k<2;k++){
   const m=x+w*(k?.6:0),q=[4,7],pt=[]
   for(let j=0;j<=q[1];j++)for(let i=0;i<=q[0];i++){const e=i&&i<q[0]?t.rnd()-.5:0,f=j&&j<q[1]?t.rnd()-.5:0;pt.push([m+w*.4*(i+e*.72)/q[0],y+h*(j+f*.72)/q[1]])}
   for(let j=0;j<q[1];j++)for(let i=0;i<q[0];i++){
     const o=j*(q[0]+1)+i,v=[pt[o],pt[o+1],pt[o+q[0]+2],pt[o+q[0]+1]],n=(i*5+j*3+k*2)%7,mid=[0,1].map(z=>v.reduce((r,p)=>r+p[z],0)/4)
     if((i+j)%3)t.path(v,cols[n],['#5a4030',3]);
     else v.forEach((p,z)=>t.path([p,v[(z+1)%4],mid],cols[(n+z*2)%7],['#5a4030',3]))
   }
 }
 t.rect(x+w*.4,y,w*.2,h,'#8d6242');t.rect(x+w*.445,y,w*.014,h,'#e8d3ab');t.rect(x+w*.55,y,w*.012,h,'#d6b887')
}
export function drawScreens(c){const t=tools(c);kazakhScreens(t);armenianScreens(t);bruneiScreens(t)}
