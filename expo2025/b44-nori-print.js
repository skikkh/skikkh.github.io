// のり結びの掲示とのれんの文字。会期中の写真で読めた語だけを描き、読めない行は細い線、商品や人物は色と輪郭だけにする。
// 写真そのものは使わない。draw(c, 幅, 高さ) は紙の左上を原点とする。
const {PI,cos,sin,max,min}=Math
const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Noto Sans JP","Yu Gothic",sans-serif'
const serif='"Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP","Yu Mincho",serif'
const seed=n=>()=>(n=(n*16807)%2147483647)/2147483647
const fill=(c,w,h,k)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
function text(c,s,x,y,size,k,{face=sans,bold=600,align='center',wide=0,gap=0}={}){
 c.font=`${bold} ${size}px ${face}`;c.fillStyle=k;c.textAlign=align;c.textBaseline='middle'
 if(gap){
  const list=[...s],ws=list.map(e=>c.measureText(e).width),all=ws.reduce((a,b)=>a+b,0)+gap*(list.length-1)
  let u=align==='center'?x-all/2:x;c.textAlign='left';list.forEach((e,i)=>{c.fillText(e,u,y);u+=ws[i]+gap});return
 }
 if(wide)c.fillText(s,x,y,wide);else c.fillText(s,x,y)
}
const down=(c,s,x,y,size,step,k,o)=>[...s].forEach((e,i)=>text(c,e==='ー'?'丨':e,x,y+i*step,size,k,o))
const lines=(c,x,y,w,n,step,k,t=1.6)=>{c.strokeStyle=k;c.lineWidth=t;for(let i=0;i<n;i++){c.beginPath();c.moveTo(x,y+i*step);c.lineTo(x+w*(i%3===2?.68:1),y+i*step);/* 読めない行。文字に見せかけないため描かない（未確認） */}}
const oval=(c,x,y,a,b,k,r=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);c.fill()}
const poly=(c,p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function crumbs(c,x,y,a,b,n,list,r,s){const f=seed(s);for(let i=0;i<n;i++){const t=2*PI*f(),d=Math.sqrt(f());oval(c,x+a*d*cos(t),y+b*d*sin(t),r*(.6+.8*f()),r*(.5+.6*f()),list[Math.floor(f()*list.length)],f()*PI)}}
function stroke(c,p,w0,w1=w0){
 // 点列をなめらかに結び、始めと終わりで太さを変える筆の線。
 const at=(i,t)=>{const g=j=>p[max(0,min(p.length-1,j))],[a,b,d,e]=[g(i-1),g(i),g(i+1),g(i+2)];return [0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t))}
 // w0 が配列なら点ごとの太さ。数なら縦の線を太く、横の線を細くする筆の癖を付ける。
 const n=(p.length-1)*10,list=Array.isArray(w0);for(let i=0;i<=n;i++){const j=min(p.length-2,Math.floor(i/10)),t=i/10-j,[x,y]=at(j,t),[u,v]=at(j,t+.05),r=(list?w0[j]+(w0[j+1]-w0[j])*t:(w0+(w1-w0)*i/n)*(.72+.92*Math.abs(v-y)/(Math.hypot(u-x,v-y)||1)))/2;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
}
// ---- のれんと壁の筆文字。5月の写真の字形を線でなぞった。 ----
const brush=[
 [[[312,252],[322,266],[312,292],[290,318],[270,327],[258,306],[266,268],[296,240],[340,232],[376,248],[389,286],[372,328],[332,364],[292,387],[252,392]],[12,17,17,14,11,15,17,14,14,20,25,22,16,12,8]],
 [[[470,302],[452,340],[434,381],[456,358],[482,336]],13,7],[[[520,290],[520,342],[494,404],[460,440],[430,464]],14,6],
 [[[719,158],[708,196],[676,228],[646,247],[650,262],[682,262],[712,238]],11,9],[[[712,238],[694,272],[656,298],[630,312],[650,320],[702,318]],10,10],
 [[[718,286],[728,308],[732,336]],13,11],[[[636,352],[620,384],[590,412]],13,7],[[[668,350],[660,398],[636,446]],13,9],[[[692,350],[698,372],[704,396]],11,10],
 [[[756,264],[830,257],[912,246]],8,13],[[[858,144],[846,220],[818,305]],16,10],[[[766,322],[820,318],[870,302]],8,12],
 [[[768,360],[754,396],[734,428]],13,11],[[[768,362],[848,350],[838,390],[820,424],[768,420]],9,9],
 [[[962,277],[1006,274],[1040,246],[1036,232],[1018,250],[992,306],[980,352],[1004,384],[1042,376],[1070,336],[1082,286],[1104,322],[1142,344],[1190,326]],[9,9,8,8,10,16,22,27,26,18,9,18,22,10]]
]
const dots=[[[1133,240],[1111,278],[1154,270]],[[1186,210],[1164,246],[1201,238]]]
function script(c,k){c.save();c.translate(-238,-132);c.fillStyle=k;c.inkShapes=1;for(const [p,a,b]of brush)stroke(c,p,a,b);for(const p of dots)poly(c,p,k);c.inkShapes=0;c.restore()}
export const sign=k=>(c,w,h)=>{c.save();c.scale(w/974,h/444);script(c,k);c.font=`600 40px ${sans}`;text(c,'NORI',222,410,40,k,{gap:17});text(c,'MUSUBI',528,410,40,k,{gap:19});c.restore()}
export const wallWord=(c,w,h)=>{c.save();c.scale(w/974,h/330);script(c,'#1c1b1d');c.restore()}
export const panel=(jp,en)=>(c,w,h)=>{text(c,en,w/2,h*.10,h*.15,'#f6eeee',{bold:500,gap:h*.012});text(c,jp,w/2,h*.60,h*.72,'#f6eeee',{face:serif,bold:500})}
// ---- 店先の掲示 ----
function bib(c,x,y,s){
 oval(c,x,y,s*.62,s*.70,'#57504c');oval(c,x,y-s*.34,s*.42,s*.40,'#efe9df');oval(c,x,y-s*.74,s*.17,s*.15,'#57504c')
 text(c,'TAKE',x,y+s*.20,s*.27,'#f3eee6',{bold:700});text(c,'OUT',x,y+s*.48,s*.27,'#f3eee6',{bold:700})
 c.strokeStyle='#57504c';c.lineWidth=s*.07;for(const [u,d]of[[-1.28,0],[1.28,1]]){c.beginPath();c.moveTo(x+u*s,y-s*.35);c.lineTo(x+u*s+(d?-.1:.1)*s,y+s*.62);c.stroke();if(d)oval(c,x+u*s+.03*s,y-s*.52,s*.14,s*.23,'#57504c',.15);else for(const e of[-.09,0,.09]){c.lineWidth=s*.035;c.beginPath();c.moveTo(x+(u+e)*s,y-s*.72);c.lineTo(x+(u+e*.8)*s,y-s*.3);c.stroke()}}
}
export function takeout(c,w,h){
 fill(c,w,h,'#eee7db');text(c,'\\ やっています /',w*.5,h*.045,h*.036,'#3e3835')
 bib(c,w*.48,h*.175,h*.105);oval(c,w*.86,h*.115,w*.105,h*.062,'#a53a3e');['通常メニューも','お気軽に','ご相談ください'].forEach((s,i)=>text(c,s,w*.86,h*(.092+.023*i),h*.017,'#f3eee6',{wide:w*.165}))
 lines(c,w*.08,h*.345,w*.84,1,1,'#8b8178',1.4);text(c,'おすすめテイクアウトメニュー',w*.5,h*.345,h*.024,'#5b524c',{bold:500})
 for(const [x,y,n]of[[.10,.46,3],[.21,.41,5],[.31,.47,7],[.20,.52,9]]){oval(c,w*x+w*.02,h*y,w*.085,h*.040,'#e9d9b0');crumbs(c,w*x+w*.02,h*y,w*.07,h*.03,34,['#d9a441','#c77f33','#6f8f3c','#e6c872','#8d4a2b'],w*.013,n)}
 c.fillStyle='#d9d3cc';c.fillRect(w*.43,h*.395,w*.27,h*.095);oval(c,w*.565,h*.45,w*.085,h*.034,'#f2f0ec');for(const u of[.53,.565,.60])poly(c,[[w*u,h*.415],[w*(u-.035),h*.465],[w*(u+.035),h*.465]],'#26282a')
 oval(c,w*.84,h*.50,w*.105,h*.040,'#e7e0d5');crumbs(c,w*.84,h*.50,w*.085,h*.029,46,['#9a5a35','#c98f55','#6d3d26','#d8b487'],w*.014,21)
 lines(c,w*.08,h*.578,w*.84,1,1,'#8b8178',1.4)
 for(const [s,x,y,a]of[['ライスバーガー各種',.23,.378,.26],['明太ポータマ',.12,.402,.15],['牛カルビ',.365,.402,.10],['淡路藻塩のおむすび各種',.565,.508,.26],['大森屋自慢の',.80,.378,.20],['有明産一番摘み海苔！',.82,.402,.27],['THE 大阪！',.83,.438,.18],['OSAKA 粉もんセット',.84,.556,.24]])text(c,s,w*x,h*y,h*.018,'#3e3835',{bold:500,wide:w*a})
 for(const [s,y]of[['TAKE OUT',.685],['OK!',.875]]){text(c,s,w*.5+3,h*y+3,h*.155,'#6b2a26',{bold:900,wide:w*.94});text(c,s,w*.5,h*y,h*.155,'#cf3f31',{bold:900,wide:w*.94})}
}
function cone(c,x,y,s,k,shade,cup='#d99a4b'){
 poly(c,[[x-s*.42,y],[x+s*.42,y],[x+s*.13,y+s*1.0],[x-s*.13,y+s*1.0]],cup)
 for(let i=0;i<5;i++){const u=i/4,r=s*(.54-.40*u);oval(c,x+s*.03*sin(i*2),y-s*(.05+.86*u),r,s*.17*(1-.35*u),i%2?shade:k);oval(c,x-r*.12,y-s*(.10+.86*u),r*.86,s*.11*(1-.35*u),k)}
 oval(c,x+s*.05,y-s*1.08,s*.06,s*.14,k,.3)
}
export function softcream(c,w,h){
 fill(c,w,h,'#dfe0da');c.save();c.beginPath();c.rect(0,0,w,h*.25);c.clip();oval(c,w*.50,h*.16,w*.62,h*.15,'#f1ebdd');oval(c,w*.40,h*.10,w*.52,h*.07,'#fbf7ec');oval(c,w*.62,h*.20,w*.5,h*.06,'#e2d8c4');c.restore()
 c.fillStyle='#5b7295';c.fillRect(0,h*.25,w,h*.125);text(c,'生乳ミルク Milk',w*.40,h*.292,h*.040,'#f4f5f6',{bold:500});text(c,'700円',w*.40,h*.343,h*.040,'#f4f5f6',{bold:500})
 c.fillStyle='#e9e8e2';c.fillRect(0,h*.375,w,h*.185);text(c,'ソフトクリーム',w*.5,h*.445,h*.077,'#35332f',{bold:500});text(c,'~ Softcream ~',w*.5,h*.518,h*.043,'#4a4742',{face:serif,bold:500})
 const g=c.createLinearGradient(0,h*.56,0,h);g.addColorStop(0,'#7ea13f');g.addColorStop(1,'#4d7029');c.fillStyle=g;c.fillRect(0,h*.56,w,h*.44)
 crumbs(c,w*.72,h*.72,w*.27,h*.10,130,['#5f8a2f','#7fa84a','#94bb5c','#46691f'],w*.028,5);cone(c,w*.29,h*.80,h*.155,'#a9bd63','#7d9a3f','#d8945a')
 text(c,'特撰抹茶',w*.72,h*.87,h*.045,'#f3f3ea',{bold:500});text(c,'"Matcha"Green tea',w*.72,h*.912,h*.030,'#e6ead8',{face:serif,bold:500,wide:w*.40});text(c,'800円',w*.72,h*.955,h*.040,'#f3f3ea',{bold:500})
}
const bowl=(c,x,y,a,b,s,k=['#5d3a22','#7c4d2b','#e2b45c','#efe0b0','#46301f'])=>{oval(c,x,y,a,b,'#e8e8e6');oval(c,x,y-b*.08,a*.86,b*.80,'#3d2a1d');crumbs(c,x,y-b*.12,a*.72,b*.62,48,k,a*.10,s);poly(c,[[x-a*.05,y-b*.85],[x-a*.42,y+b*.05],[x+a*.30,y+b*.05]],'#f3efe2')}
export function curry(c,w,h){
 fill(c,w,h,'#f0ead6');c.fillStyle='#e4ebcb';c.fillRect(0,h*.25,w,h*.62);crumbs(c,w*.5,h*.56,w*.55,h*.32,90,['#d3e0ae','#c0d692','#ecf0d8'],w*.05,3)
 text(c,'炙りチーズの',w*.34,h*.065,h*.066,'#4a4b63',{bold:500});text(c,'おにのりカレー',w*.60,h*.145,h*.066,'#4a4b63',{bold:500})
 c.save();c.translate(w*.60,h*.275);c.rotate(-.13);text(c,'万博限定メニュー！',0,0,h*.068,'#d33a31',{bold:900});c.restore()
 for(const [x,y,s]of[[.27,.47,2],[.73,.47,4],[.27,.71,6],[.73,.71,8]]){bowl(c,w*x,h*y,w*.185,h*.078,s);lines(c,w*(x-.17),h*(y+.105),w*.34,1,1,'#6c5c4a',2)}
 c.fillStyle='#f3efe4';c.fillRect(0,h*.88,w,h*.12);text(c,'創作カレー！',w*.62,h*.94,h*.072,'#c93a30',{bold:900})
}
export function ice(c,w,h){ // かき氷の札
 fill(c,w,h,'#e8eef2');text(c,'かき氷',w*.56,h*.15,h*.17,'#c8352f',{bold:900});lines(c,w*.10,h*.28,w*.5,3,h*.045,'#5d7f9c',1.5)
 for(const [x,y,k]of[[.29,.56,'#cf4a4d'],[.70,.52,'#69a9cf']]){poly(c,[[w*(x-.17),h*y],[w*(x+.17),h*y],[w*(x+.08),h*(y+.17)],[w*(x-.08),h*(y+.17)]],'#c9dce6');oval(c,w*x,h*(y-.05),w*.17,h*.10,'#f4f7f9');oval(c,w*x,h*(y-.08),w*.13,h*.07,k)}
 for(const [x,y]of[[.10,.80],[.55,.80],[.10,.90],[.55,.90]]){c.fillStyle='#c5423d';c.fillRect(w*x,h*y,w*.34,h*.07)}
}
function crest(c,x,y,r){ // 会社の紋章は写さず、金の輪と赤い点だけにする。
 c.strokeStyle='#b98a3b';c.lineWidth=r*.16;c.beginPath();c.arc(x,y,r,PI*1.08,PI*1.92);c.stroke();oval(c,x,y+r*.05,r*.52,r*.40,'#b58a45');oval(c,x+r*.25,y-r*.1,r*.18,r*.14,'#b9443a')
}
export function beer(c,w,h){ // 垂れ幕
 fill(c,w,h,'#efece4');c.save();c.translate(w/2,h*.44);const s="KIRIN'S PRIME BREW";[...s].forEach((e,i)=>{c.save();c.rotate((i-(s.length-1)/2)*.150);text(c,e,0,-h*.30,h*.066,'#a9802f',{bold:700});c.restore()});c.restore()
 crest(c,w*.5,h*.36,h*.15);c.fillStyle='#c98a2c';c.fillRect(w*.10,h*.545,w*.80,h*.145);text(c,'KIRIN BEER',w*.5,h*.62,h*.115,'#fbf6e8',{bold:800,wide:w*.72})
 text(c,'一番搾り',w*.5,h*.775,h*.135,'#24211f',{bold:900});lines(c,w*.28,h*.885,w*.44,2,h*.045,'#a18a68',1.4)
}
export function beerSheet(c,w,h){ // 左から3枚目の窓
 fill(c,w,h,'#efeee8');const g=c.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,'#f1efe2');g.addColorStop(.45,'#ecd36a');g.addColorStop(1,'#e2b030');c.fillStyle=g;c.fillRect(0,0,w,h*.55)
 crest(c,w*.5,h*.30,h*.12);c.fillStyle='#d58f26';c.fillRect(0,h*.50,w,h*.15);text(c,'KIRIN BEER',w*.5,h*.576,h*.105,'#fbf6e8',{bold:800,wide:w*.82});text(c,'一番搾り',w*.5,h*.76,h*.165,'#24211f',{bold:900});lines(c,w*.24,h*.905,w*.52,2,h*.035,'#8b8780',1.5)
}
export function streamer(c,w,h){ // 縦の旗
 fill(c,w,h,'#ecd24c');crest(c,w*.5,h*.065,w*.24);oval(c,w*.5,h*.125,w*.05,h*.012,'#d9862f')
 ;[['一',.20],['番',.325],['搾',.455],['り',.585]].forEach(([e,y])=>text(c,e,w*.5,h*y,w*.60,'#2b2a29',{bold:900}))
 poly(c,[[w*.16,h*.72],[w*.84,h*.72],[w*.80,h*.985],[w*.20,h*.985]],'#e89b2f');oval(c,w*.5,h*.72,w*.36,h*.034,'#f7f2e4');c.fillStyle='#f4eedd';c.fillRect(w*.16,h*.72,w*.68,h*.075);crumbs(c,w*.5,h*.89,w*.26,h*.075,20,['#f2b750','#dd7f26','#f7cf74'],w*.05,7)
}
export function sausage(c,w,h){
 fill(c,w,h,'#efe6da');c.strokeStyle='#c9a77c';c.lineWidth=w*.028;c.beginPath();c.moveTo(w*.60,h*.38);c.lineTo(w*.52,h*.97);c.stroke()
 for(const [x,y,r]of[[.62,.24,.20],[.58,.60,.18]]){for(let i=0;i<6;i++)oval(c,w*x+w*r*.62*cos(i*PI/3),h*y+w*r*.62*sin(i*PI/3),w*r*.44,w*r*.40,i%2?'#d1776d':'#c96a60');oval(c,w*x,h*y,w*r*.42,w*r*.40,'#dd9185')}
 down(c,'万博花ソーセージ串',w*.17,h*.09,h*.088,h*.102,'#b8332d',{bold:900})
}
export const transom=s=>(c,w,h)=>{ // 欄間の「か」「き」
 fill(c,w,h,'#eceff0');for(const [x,y,k]of[[.12,.74,'#cf5a5c'],[.86,.70,'#79b0d2'],[.88,.20,'#e2c25c']]){oval(c,w*x,h*y,w*.085,h*.13,k);oval(c,w*x,h*(y+.12),w*.075,h*.05,'#c9d9e2')}
 text(c,s,w*.5,h*.52,h*.86,'#28478f',{bold:900})
}
export const flag=(c,w,h)=>{ // 氷の旗。赤い字と青い波
 fill(c,w,h,'#eef0f1');text(c,'氷',w*.5,h*.36,h*.56,'#d5342c',{bold:900})
 c.fillStyle='#2a3f92';c.beginPath();c.moveTo(0,h*.80);for(let i=0;i<=24;i++)c.lineTo(w*i/24,h*(.79+.035*sin(i*.9)));c.lineTo(w,h);c.lineTo(0,h);c.fill()
 for(const [x,y,r]of[[.16,.72,.09],[.33,.77,.07],[.68,.75,.08],[.86,.71,.09]]){c.strokeStyle='#2a3f92';c.lineWidth=h*.028;c.beginPath();c.arc(w*x,h*y,w*r,PI*.8,PI*2.4);c.stroke()}
 c.strokeStyle='#eef0f1';c.lineWidth=h*.012;for(const y of[.87,.92,.97]){c.beginPath();for(let i=0;i<=24;i++)c[i?'lineTo':'moveTo'](w*i/24,h*(y+.018*sin(i*.9+y*9)));c.stroke()}
}
export const paper=s=>(c,w,h)=>{fill(c,w,h,'#eceae6');text(c,s,w*.5,h*.52,min(h*.52,w*.86/s.length),'#1f1f21',{bold:500})}
export const arrow=(c,w,h)=>{fill(c,w,h,'#ece9e4');c.strokeStyle='#cf4a45';c.lineWidth=h*.15;c.beginPath();c.moveTo(w*.94,h*.5);c.lineTo(w*.18,h*.5);c.moveTo(w*.44,h*.14);c.lineTo(w*.13,h*.5);c.lineTo(w*.44,h*.86);c.stroke()}
export const open=(c,w,h)=>{fill(c,w,h,'#3c2d2b');down(c,'OPEN',w*.5,h*.16,w*.52,h*.225,'#ece6df',{face:serif,bold:500})}
export const banner=(c,w,h)=>{fill(c,w,h,'#a63c33');down(c,'大森屋のおむすび専門店',w*.36,h*.44,w*.17,h*.030,'#f1e6de',{face:serif,bold:600})}
// ---- 右端と左端の2枚組。上に白黒のおむすび、中に6品の写真、下に竹。 ----
export function rice(c,w,h){
 fill(c,w,h,'#c9c7c3');crumbs(c,w*.5,h*.16,w*.6,h*.2,60,['#bdbbb7','#d6d4d0','#aaa8a5'],w*.05,11);oval(c,w*.52,h*.86,w*.62,h*.20,'#b7afa4');oval(c,w*.52,h*.84,w*.57,h*.17,'#cfc8bc')
 const f=seed(17);for(const [x,s]of[[.86,.92],[.34,1]]){
  poly(c,[[w*(x-.02),h*(.60-.50*s)],[w*(x+.24*s),h*.80],[w*(x-.30*s),h*.72]],'#e9e7e3');for(let i=0;i<70;i++)oval(c,w*(x+.05+.17*f()),h*(.30+.46*f()),w*.013,h*.008,f()>.5?'#f6f5f2':'#d8d6d2',f()*3)
  poly(c,[[w*(x-.30*s),h*(.30)],[w*(x+.07*s),h*(.44)],[w*(x+.13*s),h*.86],[w*(x-.28*s),h*.72]],'#2d2e2f');for(let i=0;i<60;i++)oval(c,w*(x-.27*s+.36*s*f()),h*(.42+.34*f()),w*.012,h*.006,f()>.5?'#3b3c3c':'#232425',f()*3)
 }
}
const cut=(w,h,x,y)=>[w*(x+.01),h*(y+.012),w*.48,h*.255]
export const dishes=side=>(c,w,h)=>{
 fill(c,w,h,'#3a302c')
 for(let i=0;i<6;i++){
  const x=(i%2)*.5,y=Math.floor(i/2)/3,[l,t,a,b]=cut(w,h,x,y),u=l+a/2,v=t+b/2
  if(!side){ // 盆の定食
   c.fillStyle='#e8e4dc';c.fillRect(l,t,a,b);poly(c,[[l+a*.10,t+b*.22],[l+a*.90,t+b*.22],[l+a*.96,t+b*.92],[l+a*.04,t+b*.92]],'#c9a06a')
   oval(c,l+a*.24,t+b*.62,a*.12,b*.18,'#4b2c22');oval(c,l+a*.24,t+b*.60,a*.09,b*.12,'#8d5b38');c.fillStyle=i%2?'#efece6':'#b43a35';c.fillRect(l+a*.44,t+b*.42,a*.42,b*.40)
   crumbs(c,l+a*.65,t+b*.62,a*.17,b*.15,26,['#e7cf7a','#6f8d3d','#f1eee6','#c66a3c','#dfe3c6'],a*.03,31+i);for(const e of[.30,.40])oval(c,l+a*e,t+b*.30,a*.035,b*.07,'#54616c')
  }else{ // 一品
   const k=i===1?'#5c93c4':i===5?'#e6e2dc':'#d9b271';c.fillStyle=k;c.fillRect(l,t,a,b)
   if(i===5)for(const [e,q]of[[.16,'#f0ece2'],[.33,'#dc8d8f'],[.50,'#e9a7a8'],[.67,'#8fae58'],[.84,'#c3d19a']])cone(c,l+a*e,t+b*.56,b*.27,q,'#d9d3c8')
   else{oval(c,u,v,a*.30,b*.34,i===0?'#2f3a55':'#efe9dc');crumbs(c,u,v,a*.23,b*.25,44,[['#8f4a2c','#c07b41','#d9b98a'],['#d98b4e','#f0dfbf','#5f7a3a'],['#c98a3c','#a86a2a','#dcae62'],['#e8c65a','#f0d882','#d6a93c'],['#7f9a45','#d9dfb0','#3a3a35']][i],a*.045,41+i)}
  }
  c.fillStyle=side?'#27407a':'#24352c';c.fillRect(l,h*(y+.268),a,h*.052);lines(c,l+a*.05,h*(y+.286),a*.55,2,h*.017,'#e4e3dc',1.5)
 }
}
export function bamboo(c,w,h){const f=seed(23);let x=0;while(x<w){const a=w*(.030+.018*f()),g=c.createLinearGradient(x,0,x+a,0);const k=f();g.addColorStop(0,'#8f7a3a');g.addColorStop(.35,k>.5?'#d3bd74':'#c8b064');g.addColorStop(1,'#a28b46');c.fillStyle=g;c.fillRect(x,0,a+1,h);c.fillStyle='#86703a';for(let y=h*f();y<h;y+=h*(.35+.3*f()))c.fillRect(x,y,a,2);x+=a}}
export const big=(s,k='#786a24')=>(c,w,h)=>text(c,s,w*.5,h*.53,h*.98,k,{face:serif,bold:900})
export const word=(s,k,o)=>(c,w,h)=>text(c,s,w*.5,h*.54,h*.72,k,{face:serif,bold:600,gap:w*.022,...o})
// ---- 右の壁 ----
// 4月の壁の写真（出典は統合.md）を、両脇の額の角で正面向きに直して読んだ座標。1マス1.4mm。
const smooth=p=>p.flatMap(([x,y],i)=>{const [u,v]=p[(i+1)%p.length];return [[x*.8+u*.2,y*.8+v*.2],[x*.2+u*.8,y*.2+v*.8]]})
const roof=[[390,18],[433,65],[475,20],[775,322],[685,322],[468,78],[458,90],[520,170],[480,170],[433,122],[392,170],[350,170],[411,92],[398,78],[195,322],[98,322]]
const kusu=[
 [[274,244],[305,237],[340,242],[362,266],[351,315],[348,450],[348,592],[336,613],[312,620],[290,611],[278,580],[267,529],[287,536],[290,480],[290,300]],
 [[218,316],[250,324],[290,318],[350,315],[386,312],[405,332],[403,364],[386,383],[350,386],[290,383],[247,383],[224,350]],
 [[291,383],[255,445],[180,539],[215,536],[260,506],[294,478]],[[347,384],[404,430],[404,468],[376,479],[346,449]],
 [[400,348],[420,351],[456,371],[462,440],[460,592],[449,612],[430,618],[410,606],[390,584],[401,550],[401,470]],
 [[460,240],[490,207],[515,197],[541,209],[561,238],[546,262],[546,350],[489,350],[487,262],[464,253]],
 [[408,287],[440,296],[490,290],[545,282],[600,277],[623,294],[632,320],[616,343],[590,345],[545,344],[492,349],[457,353],[430,336],[414,312]],
 [[440,367],[490,367],[545,369],[590,351],[616,341],[641,357],[654,382],[641,406],[600,411],[530,410],[494,410],[452,401]],
 [[581,368],[641,368],[654,382],[641,420],[641,592],[629,616],[600,629],[577,619],[559,600],[543,569],[560,566],[581,567]],
 [[491,430],[545,430],[544,592],[518,606],[494,592]],[[452,465],[588,460],[588,495],[452,497]],[[452,513],[588,510],[588,540],[490,545],[452,545]],
 [[452,390],[494,408],[517,433],[517,467],[490,466],[452,430]],[[588,390],[588,425],[545,463],[513,467],[513,433],[536,408]]
]
export function mark(c,w,h){ // 屋号紋。山形2本と「楠」
 c.save();c.scale(w/681,h/614);c.translate(-96,-16);poly(c,roof,'#17242e');for(const p of kusu)poly(c,smooth(p),'#17242e');c.restore()
}
// 結びの帯の中心線。片端は縦の帯の下、もう片端は左下の帯の下に隠れる1本で、5つの輪を順に通る。
const cord=[[590,1096],[545,1101],[440,1111],[340,1120],[290,1132],[240,1160],[195,1207],[166,1260],[161,1310],[172,1370],[205,1435],[262,1482],[340,1499],[415,1485],[470,1440],[505,1385],[528,1325],[553,1270],[575,1210],[595,1150],[612,1080],[619,1010],[616,955],[606,905],[587,868],[550,822],[500,795],[437,787],[370,800],[315,838],[278,895],[264,960],[272,1020],[297,1083],[335,1130],[385,1170],[440,1205],[490,1245],[540,1275],[610,1290],[660,1278],[705,1250],[745,1207],[775,1155],[787,1095],[775,1025],[740,965],[680,925],[610,914],[540,930],[485,973],[445,1015],[415,1060],[397,1112],[382,1170],[372,1230],[370,1300],[380,1365],[410,1430],[450,1468],[500,1490],[555,1498],[630,1480],[690,1430],[722,1365],[727,1310],[712,1250],[680,1187],[632,1142],[575,1095],[520,1050],[470,1012],[425,976],[370,937],[320,914],[270,905],[220,917],[165,945],[120,1000],[97,1060],[97,1120],[115,1180],[155,1235],[210,1272],[270,1286],[330,1288],[370,1288]]
// 交わりで上になる側。後に書いた物ほど上。
const above=[[80.8,83.3],[70.3,73],[12.7,15],[53.8,56.7],[37,39],[64.8,67.2],[46.8,49.2],[29,31.3],[18.6,21],[.95,4.6]]
export function knot(c,w,h){ // 壁の結び。赤い線3本と白い間2本の帯
 const at=t=>{const i=min(cord.length-2,Math.floor(t)),f=t-i,q=n=>cord[max(0,min(cord.length-1,i+n))],[a,b,d,e]=[q(-1),q(0),q(1),q(2)];return [0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*f+(2*a[k]-5*b[k]+4*d[k]-e[k])*f*f+(3*b[k]-a[k]-3*d[k]+e[k])*f*f*f))}
 const run=(a,b)=>{const n=max(6,Math.ceil((b-a)*5));for(const [t,k]of[[98,'#c4283a'],[74,'#f1efec'],[12,'#c4283a']]){c.strokeStyle=k;c.lineWidth=t;c.lineCap='butt';c.beginPath();for(let i=0;i<=n;i++){const p=at(a+(b-a)*i/n);i?c.lineTo(...p):c.moveTo(...p)}c.stroke()}}
 c.save();c.scale(w/790,h/814);c.translate(-47,-737);run(0,cord.length-1);for(const e of above)run(...e);c.restore()
}
const frame=(c,w,h,k)=>{fill(c,w,h,k);return seed(9)}
export function lady(c,w,h){ // 左右の額は古いビールの広告画。人の顔は写さず色の面だけにする。
 frame(c,w,h,'#7f7a45');oval(c,w*.50,h*.20,w*.30,h*.17,'#231d18');oval(c,w*.33,h*.27,w*.15,h*.13,'#c99a72');poly(c,[[w*.20,h*.42],[w*.72,h*.36],[w*1.0,h*.62],[w,h],[0,h],[0,h*.55]],'#5b4a38');crumbs(c,w*.70,h*.56,w*.26,h*.16,70,['#8d6a45','#a07f55','#4b4233','#6f4a3a'],w*.035,13)
 c.fillStyle='#2a1a12';c.fillRect(w*.50,h*.66,w*.15,h*.30);c.fillRect(w*.545,h*.58,w*.06,h*.10);c.fillStyle='#c9b27a';c.fillRect(w*.50,h*.76,w*.15,h*.11)
}
export function toast(c,w,h){frame(c,w,h,'#2f5a5e');oval(c,w*.66,h*.36,w*.21,h*.12,'#191a1d');oval(c,w*.58,h*.40,w*.11,h*.085,'#d3a889');poly(c,[[w*.34,h*.60],[w*.80,h*.54],[w,h],[w*.20,h]],'#22303a');c.strokeStyle='#d3a889';c.lineWidth=w*.07;c.beginPath();c.moveTo(w*.42,h*.62);c.lineTo(w*.30,h*.28);c.stroke();poly(c,[[w*.20,h*.08],[w*.34,h*.08],[w*.32,h*.24],[w*.23,h*.24]],'#e0a23a');c.save();c.translate(w*.62,h*.92);c.rotate(-.12);text(c,'キリンビール',0,0,h*.066,'#ecdfc0',{bold:900});c.restore()}
// ---- 左の壁 ----
export function jug(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a98a5c');g.addColorStop(1,'#77542f');c.fillStyle=g;c.fillRect(0,0,w,h);lines(c,w*.3,h*.27,w*.4,2,h*.03,'#e8dcc2',2);oval(c,w*.72,h*.57,w*.22,h*.17,'#5d2f1d');oval(c,w*.72,h*.55,w*.17,h*.12,'#87472a');c.fillStyle='#d98d2c';c.fillRect(w*.20,h*.42,w*.32,h*.44);c.fillStyle='#f0e7d2';c.fillRect(w*.19,h*.34,w*.34,h*.12);c.strokeStyle='#e0b46a';c.lineWidth=w*.05;c.strokeRect(w*.07,h*.52,w*.14,h*.22)}
export function whisky(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6d6aa3');g.addColorStop(.6,'#8f95bd');g.addColorStop(1,'#a8aec6');c.fillStyle=g;c.fillRect(0,0,w,h);poly(c,[[w*.40,h*.62],[w*.72,h*.36],[w,h*.60],[w,h*.66]],'#5f6d9b');poly(c,[[w*.62,h*.45],[w*.72,h*.36],[w*.82,h*.45]],'#e9ebf1');lines(c,w*.12,h*.06,w*.7,3,h*.045,'#ecebf4',2);c.fillStyle='#b06a2a';c.fillRect(w*.16,h*.44,w*.26,h*.42);c.fillRect(w*.24,h*.28,w*.10,h*.18);c.fillStyle='#1f1c1d';c.fillRect(w*.235,h*.24,w*.11,h*.08);c.fillStyle='#ead9b8';c.fillRect(w*.18,h*.56,w*.22,h*.16);c.fillStyle='#d9c68e';c.fillRect(w*.52,h*.58,w*.20,h*.28);c.fillStyle='#e9e6df';c.fillRect(0,h*.90,w,h*.10)}
export const notice=(c,w,h)=>{fill(c,w,h,'#ebe8e2');oval(c,w*.56,h*.55,w*.22,h*.12,'#c23a35')}
// ---- 会計台と厨房 ----
export const exit=(c,w,h)=>{ // 誘導灯の絵。緑の面、白い出口、走る人
 fill(c,w,h,'#19a57c');c.fillStyle='#f3fbf6';c.fillRect(w*.24,h*.07,w*.52,h*.86);c.strokeStyle=c.fillStyle='#19a57c';oval(c,w*.44,h*.21,w*.062,h*.062,'#19a57c')
 for(const [t,p]of[[.13,[[.47,.32],[.54,.55]]],[.075,[[.47,.33],[.33,.36],[.26,.28]]],[.075,[[.50,.33],[.64,.40],[.70,.31]]],[.095,[[.53,.55],[.40,.70],[.28,.84]]],[.095,[[.55,.55],[.68,.67],[.86,.66]]]]){c.lineWidth=w*t;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(w*x,h*y):c.moveTo(w*x,h*y));c.stroke()}
}
export const pickup=(c,w,h)=>{fill(c,w,h,'#f0eeea');text(c,'受渡口',w*.5,h*.38,h*.44,'#1e1e20',{bold:600});text(c,'Pick up Your Order',w*.5,h*.78,h*.21,'#2a2a2c',{bold:600,wide:w*.86})}
export const laver=(c,w,h)=>{fill(c,w,h,'#e9e8c9');text(c,'有明海産 一番摘み焼き海苔',w*.5,h*.10,h*.105,'#2f3b2c',{wide:w*.90});lines(c,w*.24,h*.21,w*.52,4,h*.052,'#59604a',1.5);c.fillStyle='#c9a87a';c.fillRect(w*.36,h*.46,w*.53,h*.48);poly(c,[[w*.52,h*.66],[w*.78,h*.55],[w*.85,h*.72],[w*.60,h*.84]],'#1d2422');lines(c,w*.12,h*.50,w*.18,5,h*.075,'#59604a',1.6)}
export const special=(c,w,h)=>{fill(c,w,h,'#ece6dc');c.fillStyle='#33302f';c.fillRect(w*.47,0,w*.53,h);for(const [x,y,s]of[[.23,.40,3],[.23,.70,5],[.74,.30,7],[.74,.58,9]])bowl(c,w*x,h*y,w*.17,h*.085,s);lines(c,w*.06,h*.14,w*.34,3,h*.045,'#7d4a34',2);lines(c,w*.55,h*.10,w*.38,3,h*.04,'#e6dfd2',2);lines(c,w*.55,h*.76,w*.38,4,h*.05,'#e6dfd2',1.6)}
export const card=n=>(c,w,h)=>{fill(c,w,h,n?'#e9e3c2':'#efedea');for(let i=0;i<8;i++){oval(c,w*(i%2?.70:.16),h*(.20+.19*Math.floor(i/2)),w*.075,h*.045,['#b9763b','#6f8a3e','#8a4b2c','#d2a64c'][i%4]);lines(c,w*(i%2?.52:.26),h*(.17+.19*Math.floor(i/2)),w*.17,3,h*.030,'#7a7265',1.3)}}
export const black=(c,w,h)=>{ // 壁の黒い品書き。左右2列のおむすび
 fill(c,w,h,'#35343a');text(c,'おむすび',w*.24,h*.08,h*.075,'#e9e6e0',{face:serif})
 for(let i=0;i<11;i++){const x=i<5?.12:.60,y=i<5?.24+i*.165:.09+(i-5)*.165;for(const e of[0,.115]){oval(c,w*(x+e),h*(y+e*.12),w*.058,h*.052,'#ece8e0',e?-.5:.5);oval(c,w*(x+e),h*(y+e*.12),w*.026,h*.022,['#d08a4a','#3a332e','#b9603c','#8a5a34','#dca06a'][i%5])}lines(c,w*(x+.20),h*(y-.03),w*.15,2,h*.035,'#cfccc6',1.4);c.fillStyle='#d9d6d0';c.fillRect(w*(x+.27),h*(y+.045),w*.075,2)}
}
export const white=(c,w,h)=>{ // 白い品書き。4列
 fill(c,w,h,'#dedbd8');for(let j=0;j<4;j++){const x=.02+j*.247;lines(c,w*x,h*.09,w*.13,1,1,'#4b4644',3);for(let i=0;i<4;i++){const y=.22+i*.20;lines(c,w*(x+.01),h*y,w*.15,3,h*.045,'#8b8682',1.3);if(j<2||i===1){oval(c,w*(x+(i%2?.19:.05)),h*(y+.035),w*.032,h*.062,'#4b2f22');oval(c,w*(x+(i%2?.205:.065)),h*(y+.045),w*.020,h*.040,'#c98b4e')}}}
 c.fillStyle='#37343a';c.fillRect(w*.905,h*.38,w*.075,h*.44)
}
export const buttons=(c,w,h)=>{fill(c,w,h,'#17181a');for(let i=0;i<14;i++)oval(c,w*(.22+.28*(i%3)),h*(.10+.185*Math.floor(i/3)),w*.105,h*.066,['#b8323a','#e9ebec','#2f6f52','#3f79a8','#d8dadb'][i%5])}
export const box=(c,w,h)=>{fill(c,w,h,'#b98b57');c.fillStyle='#a67845';c.fillRect(0,h*.46,w,h*.05);c.fillStyle='#eceae6';c.fillRect(w*.30,h*.16,w*.30,h*.24);c.fillStyle='#5c4630';for(const x of[.08,.80])c.fillRect(w*x,h*.12,w*.11,h*.16)}
export const drinks=(c,w,h)=>{fill(c,w,h,'#1d2224');for(let j=0;j<4;j++){c.fillStyle='#9aa4a6';c.fillRect(0,h*(.235+j*.25),w,h*.012);for(let i=0;i<9;i++){c.fillStyle=[['#5b4632','#6d5238'],['#a8353a','#b9464a'],['#5a7f45','#7c9c58'],['#456f43','#88a35d']][j][i%2];c.fillRect(w*(.03+i*.107),h*(.065+j*.25),w*.075,h*.17)}}}
export const laverBox=(c,w,h)=>{fill(c,w,h,'#4b4744');for(let j=0;j<4;j++)for(let i=0;i<9;i++)poly(c,[[w*(i+.5+(j%2)*.4)/9.4,h*(j+.15)/4],[w*(i+.15+(j%2)*.4)/9.4,h*(j+.85)/4],[w*(i+.85+(j%2)*.4)/9.4,h*(j+.85)/4]],'#dcd7cd')}
export const stand=(c,w,h)=>{fill(c,w,h,'#2f6fae');oval(c,w*.5,h*.40,w*.30,h*.17,'#eef1f3');oval(c,w*.5,h*.40,w*.17,h*.095,'#2f6fae');lines(c,w*.18,h*.70,w*.64,3,h*.08,'#dfe8ef',2)}
export const tab=s=>(c,w,h)=>{fill(c,w,h,'#2c2524');c.save();c.translate(w*.5,h*.06);c.rotate(PI/2);text(c,s,0,0,w*.42,'#d8d2cb',{bold:500,align:'left',gap:w*.05});c.restore()}
