// ホールCの外殻と、⑤頭部、⑧⑥⑦⑩⑨⑪（北側の展示）。
import {K,along,front,mul,mix,place,seeded,sheet,track,write,T} from './hall-l05-kit.js'
import {F,at,ats,exitWall,gates,heads as crowns,height,lineB,onLine} from './hall-l05-plan.js'
import {ink,soot,steel,alloy,downlights,spotPair,exitSign,belt} from './hall-l05-west.js'
import {truss,fixture} from './hall-l05-mid.js'
import {grad,halo,poly,line,oval as ell,person,leaves,cloud} from './hall-l05-veil.js'

const pi=Math.PI,sans='"Helvetica Neue",Arial,"Noto Sans JP",sans-serif',black='"Arial Black","Helvetica Neue",sans-serif'
export const white=[.80,.805,.81]
const kawasaki=(x,t,px,py,s,c,w,align='left')=>write(x,t,px,py,s,c,{weight:900,family:black,width:w,align})
// 読めない本文。行の位置と長さだけを残す。
export const bars=(x,a,b,w,n,gap,size,c,rnd)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */x.fillStyle=c;for(let i=0;i<n;i++)void[a,b+i*gap,w*(i===n-1?.45+.3*rnd():.88+.12*rnd()),size]}
export function sea(x,w,h,rnd,coral=true){
 x.fillStyle=grad(x,0,0,0,h,[0,'#35b8e6'],[.45,'#0f7ec6'],[1,'#07316e']);x.fillRect(0,0,w,h)
 for(let i=0;i<26;i++){const a=w*(rnd()*1.2-.1),l=w*(.012+.05*rnd());poly(x,[[a,0],[a+l,0],[a+l*2.4+h*.18,h*.9],[a+h*.16,h*.9]],`rgba(180,240,255,${.05+.12*rnd()})`)}
 for(let i=0;i<9;i++){const y=h*(.80+.02*i);x.beginPath();x.moveTo(0,y);for(let p=0;p<=w;p+=w/14)x.quadraticCurveTo(p+w/28,y+(rnd()-.5)*20,p+w/14,y);x.strokeStyle='rgba(120,220,240,.35)';x.lineWidth=2+3*rnd();x.stroke()}
 if(coral)for(let i=0;i<60;i++)ell(x,w*rnd(),h*(.86+.13*rnd()),8+22*rnd(),6+14*rnd(),['#1c5f86','#e0a44a','#3f8f8a','#c8577e','#1a4f74','#7a5ab0'][i%6],rnd()*3)
 for(let i=0;i<130;i++)ell(x,w*rnd(),h*rnd(),1+4*rnd(),1+4*rnd(),`rgba(210,250,255,${.2+.6*rnd()})`)
}
function flames(x,w,h,rnd){
 // 赤い地に、橙の渦と黄の芯。上へ細くなる舌を重ねる。
 x.fillStyle=grad(x,0,0,0,h,[0,'#a51c10'],[.5,'#d9300f'],[1,'#b3200f']);x.fillRect(0,0,w,h)
 const tongue=(a,b,l,t,c)=>{const e=(rnd()-.5)*l*.9,f=(rnd()-.5)*l*.5;x.beginPath();x.moveTo(a-t,b);x.bezierCurveTo(a-t*1.5,b-l*.35,a+e-t*.5,b-l*.55,a+e+f,b-l);x.bezierCurveTo(a+e+t*.5,b-l*.6,a+t*1.7,b-l*.4,a+t,b);x.quadraticCurveTo(a,b+t*1.1,a-t,b);x.closePath();x.fillStyle=c;x.fill()}
 for(let i=0;i<34;i++)tongue(w*rnd(),h*(.25+.95*rnd()),h*(.24+.26*rnd()),w*(.04+.06*rnd()),['rgba(240,74,14,.72)','rgba(196,30,12,.60)','rgba(252,112,20,.66)'][i%3])
 for(let i=0;i<20;i++)tongue(w*rnd(),h*(.30+.85*rnd()),h*(.16+.20*rnd()),w*(.018+.034*rnd()),i%3?'rgba(255,164,34,.78)':'rgba(255,214,92,.82)')
 for(let i=0;i<26;i++){const a=w*rnd(),b=h*rnd(),l=h*(.05+.09*rnd());x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+l*.7,b-l*.4,a-l*.5,b-l*.9,a+l*.3,b-l*1.5);x.strokeStyle='rgba(255,196,74,.55)';x.lineWidth=1.5+2.5*rnd();x.stroke()}
}
function ripples(x,w,h,rnd){
 x.fillStyle=grad(x,0,0,w,h,[0,'#bfe4f4'],[.5,'#3c86d2'],[1,'#1638a8']);x.fillRect(0,0,w,h)
 for(let i=0;i<150;i++){const a=w*rnd(),b=h*rnd(),l=20+60*rnd();x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+l*.3,b-14,a+l*.7,b+14,a+l,b+(rnd()-.5)*18);x.strokeStyle=i%2?'rgba(240,252,255,.72)':'rgba(16,44,150,.5)';x.lineWidth=2+6*rnd();x.stroke()}
}
export function eastArt(renderer,mobile){
 const a=sheet(3584,3072,renderer,mobile),rnd=seeded(2025)
 // 頭部の内側の湾曲画面。角は丸く切れている。
 const lens=(x,w,h,draw)=>{const r=62;x.beginPath();x.moveTo(r,6);x.quadraticCurveTo(w/2,h*.11,w-r,6);x.quadraticCurveTo(w-4,6,w-4,r);x.quadraticCurveTo(w-18,h/2,w-4,h-r);x.quadraticCurveTo(w-4,h-6,w-r,h-6);x.quadraticCurveTo(w/2,h*.92,r,h-6);x.quadraticCurveTo(4,h-6,4,h-r);x.quadraticCurveTo(18,h/2,4,r);x.quadraticCurveTo(4,6,r,6);x.closePath();x.save();x.clip();draw(x,w,h);x.restore()}
 // 画面の右上に出ている題名の札。報道公開の写真で読めた二種だけ。
 const tag=(x,w,h,a,b,s,e)=>{x.fillStyle='#f5f7f9';x.fillRect(w*a,h*b,w*.19,h*.092);write(x,s,w*(a+.095),h*(b+.042),16,'#232a36',{align:'center',weight:700,width:w*.176});write(x,e,w*(a+.095),h*(b+.068),9,'#232a36',{align:'center',width:w*.12});x.fillStyle='#3658b4';x.fillRect(w*(a+.01),h*(b+.076),w*.10,3)}
 a.cell('頭0',700,430,(x,w,h)=>lens(x,w,h,()=>{x.fillStyle=grad(x,0,0,w,h,[0,'#31420f'],[.6,'#5f8a16'],[1,'#a4c92c']);x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=`rgba(${190+60*rnd()|0},${220+30*rnd()|0},80,${.12+.5*rnd()})`;const s=2+8*rnd();x.fillRect(w*(.34+.66*rnd()),h*rnd(),s,s)}for(let i=0;i<9;i++)cloud(x,w*(.5+.5*rnd()),h*(.2+.6*rnd()),30,'rgba(140,170,90,.6)',rnd)
  ell(x,w*.24,h*.56,w*.15,h*.26,'#7a2e24');ell(x,w*.31,h*.66,w*.085,h*.17,'#f0b48c');poly(x,[[w*.10,h*.50],[w*.30,h*.24],[w*.40,h*.46],[w*.33,h*.52],[w*.28,h*.80],[w*.10,h*.86]],'#86352a');ell(x,w*.34,h*.63,10,16,'#2f8f8a');line(x,[[w*.30,h*.57],[w*.37,h*.56]],'#5a2418',6);ell(x,w*.05,h*.52,28,34,'#a9d63c');poly(x,[[w*.12,h],[w*.18,h*.86],[w*.36,h*.86],[w*.42,h]],'#6cc83a');tag(x,w,h,.64,.075,'3.めぐみが めぐる エネルギー','Environment and Energy')}))
 a.cell('頭1',700,430,(x,w,h)=>lens(x,w,h,()=>{x.fillStyle='#9ed4ee';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=['#e88a5a','#7ab4d8','#f2c0a0','#5a9ac8'][i%4];const l=22+30*rnd(),t=h*(.18+.24*rnd());x.fillRect(w*i/16,t,l,h*.62-t)}for(let i=0;i<5;i++)cloud(x,w*rnd(),h*(.12+.1*rnd()),26,'#fff',rnd)
  x.fillStyle='#4aa8dc';x.fillRect(0,h*.72,w,h*.28);x.fillStyle='#2f86c4';for(let i=0;i<9;i++)ell(x,w*(i+.5)/9,h*.88,w*.08,10,'#3a94d0')
  poly(x,[[w*.12,h*.80],[w*.26,h*.60],[w*.74,h*.60],[w*.88,h*.80],[w*.80,h*.88],[w*.20,h*.88]],'#f7d51d');for(const p of [.40,.60]){ell(x,w*p,h*.70,20,20,'#2b4fa8');ell(x,w*p,h*.70,9,9,'#fff')}poly(x,[[w*.50,h*.64],[w*.47,h*.73],[w*.495,h*.73],[w*.48,h*.80],[w*.53,h*.70],[w*.505,h*.70]],'#f2894a')
  for(const p of [.36,.47,.58]){x.fillStyle='#fdfdf8';x.fillRect(w*p,h*.27,w*.085,h*.30);ell(x,w*(p+.0425),h*.27,w*.0425,12,'#fdfdf8');ell(x,w*(p+.0425),h*.36,22,18,'#2b6fc0');write(x,'H₂',w*(p+.0425),h*.38,17,'#fff',{align:'center'})}
  for(const [p,c] of [[.05,'#f7a81d'],[.80,'#f7d51d']]){poly(x,[[w*p,h*.74],[w*(p-.02),h*.66],[w*(p+.17),h*.66],[w*(p+.15),h*.74]],'#d8543a');x.fillStyle=c;x.fillRect(w*(p+.01),h*.54,w*.12,h*.12)}poly(x,[[w*.74,h*.27],[w*.78,h*.20],[w*.86,h*.20],[w*.91,h*.26]],'#e04a3a');ell(x,w*.82,h*.21,26,12,'#bfe6f4');tag(x,w,h,.655,.07,'1.うごく はこぶ かなえる','Transportation and Mobility')}))
 a.cell('頭2',700,430,(x,w,h)=>lens(x,w,h,()=>{x.fillStyle=grad(x,0,0,0,h,[0,'#6a4a10'],[.6,'#c8a030'],[1,'#8a8a78']);x.fillRect(0,0,w,h);for(let i=0;i<260;i++)ell(x,w*rnd(),h*.62*rnd(),5+9*rnd(),3+5*rnd(),['#e8c84a','#c88a2a','#8a5a1a','#f2dc6a'][i%4],rnd()*3);ell(x,w*.24,h*.48,w*.20,h*.34,'#35c04a');halo(x,w*.20,h*.36,h*.34,[0,'rgba(210,255,200,.9)'],[1,'rgba(120,255,140,0)']);x.fillStyle='#d8dcd6';x.fillRect(0,h*.74,w,h*.10);poly(x,[[0,h],[0,h*.84],[w,h*.80],[w,h]],'#8d9a84');tag(x,w,h,.60,.08,'3.めぐみが めぐる エネルギー','Environment and Energy')}))
 a.cell('頭3',700,430,(x,w,h)=>lens(x,w,h,()=>{x.fillStyle='#e4ecf6';x.fillRect(0,0,w,h);poly(x,[[w*.10,h*.66],[w*.16,h*.42],[w*.40,h*.38],[w*.52,h*.62],[w*.56,h*.76],[w*.10,h*.76]],'#3a9a8a');x.fillStyle='#bfe4ea';x.fillRect(w*.20,h*.46,w*.16,h*.12);for(const p of [.20,.46]){ell(x,w*p,h*.77,30,30,'#2b3238');ell(x,w*p,h*.77,14,14,'#f4c83a')}cloud(x,w*.72,h*.44,64,'#ee9ab8',rnd);cloud(x,w*.70,h*.58,50,'#b89ae0',rnd);x.fillStyle='#c4d2e4';x.fillRect(0,h*.82,w,h*.18)}))
 a.cell('輪',1700,146,(x,w,h)=>{x.fillStyle='#f6f7f6';x.fillRect(0,0,w,h);const c=['#e8483a','#f08a2a','#f2c21d','#3aa85a','#2f8fd0','#6a55b0','#e8483a','#f2a02a','#3aa85a'];for(const o of [w*.06,w*.56]){let p=o;[...'SMART POLE'].forEach((l,i)=>{if(l!==' ')write(x,l,p,86,88,c[i%c.length],{weight:900,family:black});p+=l===' '?28:l==='M'?82:l==='R'||l==='A'?66:60});ell(x,o+122,h*.82,12,8,'#e8483a',.6);write(x,'関西電力送配電',o+146,h*.89,33,'#3b4046')}})
 a.cell('望遠',1180,760,(x,w,h)=>{
  x.fillStyle='#19c3dc';x.fillRect(0,0,w,h);x.fillStyle='#0f8fae';x.fillRect(0,0,w,h*.27)
  write(x,'ミライスコープ',w/2,h*.135,82,'#fff',{align:'center',weight:900});write(x,'Watch the future',w/2,h*.18,25,'#fff',{align:'center'});poly(x,[[w*.36,h*.20],[w*.64,h*.20],[w*.655,h*.222],[w*.64,h*.245],[w*.36,h*.245],[w*.345,h*.222]],'#e8a83a');x.fillStyle='rgba(255,255,255,.75)';x.fillRect(w*.375,h*.214,46,16);write(x,'アバターで未来を体験!',w*.525,h*.236,22,'#fff',{align:'center'})
  for(let i=0;i<7;i++)for(const s of [-1,1])ell(x,w*(.5+s*(.28+.012*i)),h*(.07+.02*i),4,4,'#fff')
  const rock=(a,b,s,c)=>{for(let i=0;i<7;i++){const t=i/7*2*pi;poly(x,[[a,b],[a+Math.cos(t)*s,b+Math.sin(t)*s*.6],[a+Math.cos(t+.9)*s,b+Math.sin(t+.9)*s*.6]],c[i%c.length])}}
  for(const [p,q,s] of [[.16,.36,58],[.33,.42,46],[.48,.36,40],[.66,.41,58],[.84,.34,64]])rock(w*p,h*q,s,['#8d9fc0','#b4c2da','#6f82a8','#c9d4e6'])
  for(let i=0;i<13;i++){const p=w*(.30+.40*i/13),t=h*(.50+.14*rnd());x.fillStyle=['#e8483a','#f0a03a','#2f7fb8','#e6e8ea','#3aa85a'][i%5];x.fillRect(p,t,30,h*.76-t)}poly(x,[[w*.62,h*.70],[w*.66,h*.44],[w*.70,h*.70]],'#e8e4da')
  poly(x,[[0,h*.78],[w*.3,h*.72],[w*.7,h*.72],[w,h*.70],[w,h],[0,h]],'#4a9c4a');rock(w*.90,h*.74,190,['#c4562a','#e0763a','#a8441e','#d8683a']);rock(w*.06,h*.80,130,['#c4562a','#e0763a','#a8441e']);for(let i=0;i<30;i++)person(x,w*(.24+.46*rnd()),h*(.80+.1*rnd()),h*.075,{top:['#e8483a','#f2c21d','#fff','#2f8fd0'][i%4]})
 })
 a.cell('柱絵',250,800,(x,w,h)=>{x.fillStyle='#eef0ee';x.fillRect(0,0,w,h);const rock=(a,b,s,c)=>{for(let i=0;i<8;i++){const t=i/8*2*pi;poly(x,[[a,b],[a+Math.cos(t)*s,b+Math.sin(t)*s*.6],[a+Math.cos(t+.8)*s,b+Math.sin(t+.8)*s*.6]],c[i%c.length])}};rock(w*.62,h*.20,70,['#d6dade','#c2c8cf','#e6e9ec']);rock(w*.3,h*.34,54,['#d6dade','#c2c8cf','#e6e9ec']);rock(w*.7,h*.76,170,['#d86a34','#e88a4a','#c0521e']);poly(x,[[0,h*.90],[w,h*.84],[w,h],[0,h]],'#7ab83a')})
 a.cell('川崎',620,130,(x,w,h)=>kawasaki(x,'Kawasaki',8,h*.80,118,'#f2f3f4',w-16))
 a.cell('川崎赤',620,130,(x,w,h)=>kawasaki(x,'Kawasaki',8,h*.80,118,'#e6231e',w-16))
 a.cell('搭乗口',560,560,(x,w,h)=>{const c='#eef0f1';for(let i=0;i<3;i++)line(x,[[70+i*46,40],[30+i*46,86],[70+i*46,132]],c,17);write(x,'Boarding',190,66,33,c);write(x,'Door',190,100,33,c);write(x,'搭乗口',190,136,33,c);line(x,[[452,34],[452,74],[416,122]],c,10);line(x,[[452,74],[490,122]],c,10);ell(x,452,42,20,28,c);write(x,'ALICE Rail',404,156,27,c);write(x,'Car',330,330,30,c);write(x,'No.',330,362,30,c);write(x,'7',390,366,150,c,{weight:900});x.fillStyle=c;x.fillRect(326,392,150,6);write(x,'Cabin No.',326,436,30,c)})
 a.cell('移動本能',250,760,(x,w,h)=>{[...'移動本能'].forEach((l,i)=>write(x,l,w*.44,170+i*165,150,'#f2f3f4',{align:'center',weight:900,family:'"HGS行書体","Hiragino Mincho ProN","Yu Mincho",serif'}));x.save();x.translate(w*.86,60);x.rotate(pi/2);write(x,'IMPULSE TO MOVE',0,0,30,'#d8dadc',{weight:700,family:sans});x.restore()})
 a.cell('川崎幕',1500,420,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#f6f7f8'],[1,'#dfe4e8']);x.fillRect(0,0,w,h);kawasaki(x,'Kawasaki',w*.60,h*.42,104,'#e6231e',w*.33);for(let i=0;i<60;i++){const a=w*rnd()*.62,b=h*(.62+.3*rnd());poly(x,[[a,h],[a+60*rnd(),b],[a+110+60*rnd(),h]],`rgba(${150+40*rnd()|0},${168+30*rnd()|0},${180+20*rnd()|0},.34)`)}x.save();x.translate(w*.24,h*.80);x.scale(1.25,1.25);line(x,[[-60,-70],[40,-78],[84,-104]],'#22272c',34);for(const [p,q,r,s] of [[-58,-60,-86,6],[-40,-60,-30,6],[52,-64,30,6],[64,-64,96,2]])line(x,[[p,q],[(p+r)/2-12,-30],[r,s]],'#2c3238',13);line(x,[[90,-112],[122,-98]],'#dfe4e8',16);x.restore()})
 a.cell('構想',430,600,(x,w,h)=>{const c='#eef0f1';x.strokeStyle=c;x.lineWidth=4;x.beginPath();x.moveTo(46,6);x.lineTo(w-46,6);x.quadraticCurveTo(w-6,6,w-6,46);x.lineTo(w-6,h-46);x.quadraticCurveTo(w-6,h-6,w-46,h-6);x.lineTo(46,h-6);x.quadraticCurveTo(6,h-6,6,h-46);x.lineTo(6,46);x.quadraticCurveTo(6,6,46,6);x.stroke();line(x,[[150,128],[284,34]],c,5);line(x,[[186,72],[214,50],[244,74]],c,8);line(x,[[186,92],[214,114],[244,88]],c,8);write(x,'ALICE',215,90,20,c,{align:'center'});write(x,'SYSTEM',228,142,17,c,{align:'center'})
  write(x,'CONCEPT 02 : ALICE SYSTEM',w/2,182,22,c,{align:'center'});const l=['Kawasakiが提案する新しい公共交通システムの形。陸・海・空の','モビリティノウハウを結集し考案したALICE Cabinが、乗り換え','ストレスの無い快適で自由な移動を実現。アプリを介し目的地ま','でのルートを設定するだけで全てのモビリティが手配される。'];l.forEach((t,i)=>write(x,t,30,216+i*21,12.6,c,{width:w-60}));bars(x,30,290,w-60,1,20,9,'rgba(238,240,241,.6)',rnd);write(x,'日々の暮らしから旅行まで、ALICE SYSTEMがあなたの',30,328,12.6,c,{width:w-60});write(x,'「移動本能」を満たす。',30,349,12.6,c);bars(x,30,368,w-60,8,16,7,'rgba(238,240,241,.5)',rnd);kawasaki(x,'Kawasaki',w/2-70,h-42,32,c,140)})
 a.cell('車室',300,520,(x,w,h)=>{x.fillStyle='#24328c';x.fillRect(0,0,w,h);const c='#dfe8ff';line(x,[[w*.38,70],[w*.5,46],[w*.62,70],[w*.5,94],[w*.38,70]],c,6);line(x,[[w*.36,130],[w*.5,108],[w*.64,130]],c,8);ell(x,w*.5,176,20,20,c);write(x,'CABIN',w*.17,268,38,c);write(x,'No.',w*.17,300,28,c);write(x,'S7',w*.52,300,70,c,{weight:900});x.strokeStyle=c;x.lineWidth=5;x.strokeRect(w*.18,326,w*.64,96);for(let i=0;i<4;i++)x.fillRect(w*.24+(i%2)*88,340+(i>>1)*42,48,30);line(x,[[w*.36,462],[w*.5,442],[w*.64,462]],c,9);line(x,[[w*.36,486],[w*.5,466],[w*.64,486]],c,9)})
 a.cell('船名',760,96,(x,w,h)=>write(x,'WIND HUNTER',w/2,h*.80,86,'#eef0f2',{align:'center',weight:800,family:sans,width:w-10}))
 // 台の前の銘板。文字は報道公開の写真で読めたまま。
 a.cell('銘板',1000,170,(x,w,h)=>{x.fillStyle='#26282c';x.fillRect(0,0,w,h);const b=w*.375,f='"Rockwell","Clarendon","Georgia",serif';x.fillStyle='#1f5fc0';x.fillRect(0,0,b,h);x.fillStyle='#fff';x.fillRect(b*.345,h*.05,b*.31,h*.90);for(const [t,q,c] of [['M',.18,'#fff'],['O',.50,'#1f5fc0'],['L',.82,'#fff']])write(x,t,b*q,h*.77,112,c,{align:'center',weight:900,family:f});write(x,'WIND HUNTER',b+14,38,33,'#f2f3f4',{weight:800,family:sans})
  const put=(l,q,o)=>l.forEach(([m,n],i)=>{write(x,m,q,64+i*24,14,'#e8eaec',{weight:600});write(x,n,q+o,64+i*24,14,'#e8eaec',{weight:600})});x.fillStyle='#c9ccd0';for(const q of [b+14,b+176,b+336,b+500])x.fillRect(q,50,2,98)
  put([['船　主','商船三井'],['造船所','未来に本気な人'],['船　種','水素生産船'],['竣　工','2030年以降']],b+22,54);put([['全　長','約230m'],['全　幅','約60m'],['帆の高さ','約90m'],['帆の数','12本']],b+184,66)
  const en=(l,q,o)=>l.forEach(([m,n],i)=>{write(x,m,q,60+i*19,10.5,'#e8eaec',{weight:600});write(x,n,q+o,60+i*19,10.5,'#e8eaec',{weight:600})});en([['Owner','Mitsui O.S.K. Lines'],['Ship Builder','People who are serious'],['','about the future'],['Ship Type','Hydrogen production ship'],['Delivery','2030 and beyond']],b+342,62);en([['Length','about 230m'],['Width','about 60m'],['Hight of sails','about 90m'],['Number of sails','12']],b+506,72)})
 // 先頭車体の横の標章、客室の「SLIDE」、床の八角の札。札の読めない字は描かない（未確認。読めたら字を入れる）。
 a.cell('標章',380,320,(x,w,h)=>{const g=x.createLinearGradient(0,h,w,0);g.addColorStop(0,'#2456c8');g.addColorStop(.45,'#5a3cb8');g.addColorStop(1,'#c02a92');const v=x.createLinearGradient(0,h*.16,0,h*.86);v.addColorStop(0,'#c02a92');v.addColorStop(.5,'#7a34b0');v.addColorStop(1,'#2f86d8');line(x,[[14,h-10],[w-14,10]],g,7);line(x,[[w*.32,h*.40],[w*.50,h*.20],[w*.62,h*.40]],v,17);line(x,[[w*.38,h*.62],[w*.50,h*.82],[w*.68,h*.62]],v,17);write(x,'ALICE',w*.5,h*.555,46,'#6a3cb4',{align:'center',weight:700,family:sans})})
 a.cell('台座文字',760,500,(x,w,h)=>{const c='#f1eef2';
  // 斜めの印と二段にずれた題字。来場者の写真で照合。下の説明文は写さない（未確認）。
  x.save();x.transform(1.5,0,-.48,1.5,w*.53,h*.22);write(x,'COR',-6,0,46,c,{align:'right',weight:700,width:112});write(x,'LEO',2,22,46,c,{weight:700,width:108});x.restore()
  x.strokeStyle='#a4cf3c';x.lineWidth=6;for(const [a,b,p,q]of [[-162,8,-124,-52],[-22,42,38,-54],[118,36,150,-14]]){x.beginPath();x.moveTo(w*.53+a*1.5,h*.22+b*1.5);x.lineTo(w*.53+p*1.5,h*.22+q*1.5);x.stroke()}
  write(x,'CONCEPT 01｜CORLEO',w*.53,h*.52,20,c,{align:'center',weight:700});write(x,'Kawasaki',w*.24,h*.86,46,c,{align:'center',weight:800})})
 a.cell('山の画面',220,130,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3f8fc8');g.addColorStop(1,'#bfe0ee');x.fillStyle=g;x.fillRect(0,0,w,h);for(const [l,q] of [[[[0,.62],[.2,.42],[.42,.58],[.66,.36],[1,.56],[1,1],[0,1]],'#33566e'],[[[0,.78],[.3,.62],[.6,.80],[1,.66],[1,1],[0,1]],'#8d9698']]){x.fillStyle=q;x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(a*w,b*h):x.moveTo(a*w,b*h));x.closePath();x.fill()}for(let i=0;i<60;i++){x.fillStyle=i%2?'#b9bfc0':'#5f686c';x.fillRect(w*((i*.618)%1),h*(.74+.25*((i*.383)%1)),7,3)}})
 a.cell('滑',420,84,(x,w,h)=>{const c='#e6e7e8';write(x,'SLIDE',w/2,h*.68,48,c,{align:'center',weight:700,family:sans,width:132});line(x,[[34,20],[8,46],[130,46]],c,6);line(x,[[w-130,46],[w-8,46],[w-34,72]],c,6)})
 for(let k=0;k<2;k++)a.cell('床札'+k,420,270,(x,w,h)=>{const o=(e)=>{const m=e,n=62+e*.4;return [[n,m],[w-n,m],[w-m,n],[w-m,h-n],[w-n,h-m],[n,h-m],[m,h-n],[m,n]]};poly(x,o(2),'rgba(92,90,94,.95)');line(x,[...o(9),o(9)[0]],'#e9eaeb',4);if(!k)write(x,'188,344,380',w/2,62,44,'#eef0f1',{align:'center',family:sans,weight:700,width:w*.62});bars(x,58,82,w-116,6,17,7,'rgba(236,238,240,.72)',rnd);poly(x,[[w*.44,h-26],[w*.50,h-58],[w*.56,h-26]],'#e9eaeb')})
 a.cell('帆印',330,190,(x,w,h)=>{write(x,'WIND',8,74,78,'#1f8f96',{weight:900,family:sans,width:180});write(x,'HUNTER',8,146,72,'#1c2b52',{weight:900,family:sans,width:w-24});x.lineWidth=11;x.strokeStyle='#1c2b52';for(const p of [226,272]){x.beginPath();x.arc(p,46,23,0,2*pi);x.stroke()}line(x,[[246,60],[300,30]],'#e8483a',9);line(x,[[14,172],[60,164],[110,176],[170,164],[230,176],[300,166]],'#1c2b52',10)})
 a.cell('地球',1360,720,(x,w,h)=>{x.fillStyle='#020916';x.fillRect(0,0,w,h);const cx=w*.52,cy=h*.92,r=h*.86;halo(x,cx,cy,r*1.12,[0,'rgba(10,60,150,1)'],[.80,'rgba(16,86,190,1)'],[.885,'rgba(80,190,255,1)'],[.90,'rgba(50,140,255,.6)'],[1,'rgba(0,30,90,0)']);x.save();x.beginPath();x.arc(cx,cy,r*.98,0,2*pi);x.clip();for(let i=0;i<9;i++){const p=[[-.62,-.55],[-.35,-.62],[-.18,-.40],[-.50,-.28],[.18,-.58],[.42,-.44],[.55,-.22],[.05,-.20],[-.05,-.72]][i],l=[];for(let j=0;j<16;j++){const t=j/16*2*pi,d=r*(.10+.10*rnd());l.push([cx+p[0]*r+Math.cos(t)*d*1.4,cy+p[1]*r+Math.sin(t)*d])}poly(x,l,'rgba(24,120,190,.72)');line(x,[...l,l[0]],'rgba(120,230,255,.8)',2)}x.restore();x.save();x.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const p=cx+(rnd()-.5)*r*1.4,q=cy-r*(.2+.6*rnd()),s=cx+(rnd()-.5)*r*1.4,t=cy-r*(.2+.6*rnd());x.beginPath();x.moveTo(p,q);x.quadraticCurveTo((p+s)/2,Math.min(q,t)-r*(.1+.3*rnd()),s,t);x.strokeStyle=i%3?'rgba(90,255,190,.6)':'rgba(160,220,255,.6)';x.lineWidth=2.5;x.stroke();ell(x,s,t,5,5,'rgba(220,255,255,.9)')}x.restore()
  write(x,'以上が、',w*.47,h*.40,36,'#fff');write(x,'船',w*.555,h*.405,66,'#fff',{weight:800});write(x,'で運ばれている',w*.606,h*.40,41,'#fff');write(x,'volume is carried by vessels',w*.50,h*.465,31,'#fff',{weight:600});x.fillStyle='rgba(255,255,255,.55)';x.fillRect(w*.29,h*.372,w*.16,20);x.fillRect(w*.29,h*.448,w*.19,14)})
 for(let k=1;k<5;k++)a.cell('立ち位置'+k,220,150,(x,w,h)=>{x.strokeStyle='#eef0f2';x.lineWidth=5;x.beginPath();x.ellipse(w/2,h/2,w*.47,h*.46,0,0,2*pi);x.stroke();x.beginPath();x.ellipse(w/2,h/2,w*.30,h*.29,0,0,2*pi);x.stroke();write(x,String(k),w/2,h*.62,58,'#eef0f2',{align:'center'});write(x,'STANDING',w/2,h*.16,15,'#eef0f2',{align:'center'});write(x,'POSITION',w/2,h*.93,15,'#eef0f2',{align:'center'})})
 a.cell('世界樹',900,170,(x,w,h)=>{x.shadowColor='#ffe9b8';x.shadowBlur=9;write(x,'In the world tree',w/2,h*.70,120,'#fff8e6',{align:'center',weight:700,family:'"Lucida Calligraphy","Apple Chancery","Segoe Script",cursive',width:w-30});x.shadowBlur=0})
 a.cell('奏',520,110,(x,w,h)=>{x.shadowColor='#ffe9b8';x.shadowBlur=9;write(x,'Kanadevia',w/2,h*.76,92,'#fff8e6',{align:'center',weight:800,family:'"Avenir Next","Futura",sans-serif',width:w-24});x.shadowBlur=0})
 a.cell('海中',1760,440,(x,w,h)=>{sea(x,w,h,rnd);poly(x,[[w*.60,h*.42],[w*.64,h*.52],[w*.68,h*.42],[w*.655,h*.66],[w*.625,h*.66]],'#d8a83a');for(let i=0;i<34;i++)ell(x,w*(.70+.22*rnd()),h*(.68+.12*rnd()),11,6,'#f2a03a');for(let i=0;i<3;i++)ell(x,w*(.46+.09*i),h*(.30+.1*rnd()),22,16,'#3aa88a')})
 a.cell('柱画面',760,520,(x,w,h)=>{sea(x,w,h,rnd);ell(x,w*.5,h*.46,w*.13,h*.085,'#9adcf0');ell(x,w*.5,h*.45,w*.12,h*.065,'#4aa8d8');for(let i=0;i<5;i++)line(x,[[w*(.41+.045*i),h*.52],[w*(.385+.055*i),h*.64]],'#f2d8c0',14);for(const p of [-.05,.05])ell(x,w*(.5+p),h*.45,9,9,'#17364a')})
 a.cell('日特',440,230,(x,w,h)=>{x.shadowColor='#fff2b8';x.shadowBlur=20;for(let i=0;i<3;i++)write(x,'Niterra',w/2,h*.50,104,'#fff6cf',{align:'center',weight:800,family:'"Avenir Next","Verdana",sans-serif'});write(x,'日本特殊陶業',w/2,h*.80,43,'#fff6cf',{align:'center'});x.shadowBlur=0;write(x,'Niterra',w/2,h*.50,104,'#1c2f44',{align:'center',weight:800,family:'"Avenir Next","Verdana",sans-serif'});write(x,'日本特殊陶業',w/2,h*.80,43,'#1c2f44',{align:'center'})})
 a.cell('循環',800,190,(x,w,h)=>{line(x,[[62,150],[26,120],[30,70],[70,26],[78,60]],'#3a9a6a',13);ell(x,58,104,17,17,'#2f7fc0');write(x,'CyclusNiterrium',112,92,82,'#3a3f45',{weight:800,family:sans,width:w-126});write(x,'Niterraの循環型社会実験場',116,152,46,'#9aa0a6',{weight:500,width:w-134})})
 a.cell('水',420,420,(x,w,h)=>ripples(x,w,h,rnd));a.cell('炎',420,420,(x,w,h)=>flames(x,w,h,rnd))
 a.cell('星水',620,560,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#24408f'],[.22,'#3a3f86'],[.55,'#45446a'],[1,'#2b2a35']);x.fillRect(0,0,w,h);for(let i=0;i<150;i++)ell(x,w*rnd(),h*rnd(),1+2.4*rnd(),1+2.4*rnd(),`rgba(230,240,255,${.3+.7*rnd()})`);for(let i=0;i<7;i++)halo(x,w*rnd(),h*.42*rnd(),70+90*rnd(),[0,['rgba(70,110,225,.42)','rgba(120,80,190,.34)','rgba(40,150,190,.26)'][i%3]],[1,'rgba(60,70,160,0)'])})
 a.cell('IHI',240,110,(x,w,h)=>write(x,'IHI',w/2,h*.86,112,'#fffaf0',{align:'center',weight:800,family:'"Rockwell","Clarendon","Georgia",serif'}))
 a.cell('影窓',1120,520,(x,w,h)=>{x.fillStyle='#0c0d12';x.fillRect(0,0,w,h);for(const [p,l,t,b] of [[.02,.09,.30,.86],[.13,.20,.27,.90],[.34,.21,.24,.93],[.56,.42,.19,.97]]){x.fillStyle=grad(x,w*p,0,w*(p+l),0,[0,'#f2e2b4'],[.5,'#fff3cf'],[1,'#e4cf98']);x.fillRect(w*p,h*t,w*l,h*(b-t));for(let i=0;i<l*60;i++){x.fillStyle='rgba(180,150,90,.22)';x.fillRect(w*p+i*w/60,h*t,5,h*(b-t))}x.fillStyle='#14151c';x.fillRect(w*p,h*(t+.09),w*l,7)}
  x.fillStyle='#1c1410';ell(x,w*.245,h*.46,17,20,'#1c1410');poly(x,[[w*.225,h*.50],[w*.265,h*.50],[w*.28,h*.66],[w*.225,h*.68]],'#1c1410');line(x,[[w*.25,h*.66],[w*.31,h*.66],[w*.34,h*.74]],'#1c1410',19);line(x,[[w*.222,h*.52],[w*.222,h*.84]],'#1c1410',7);ell(x,w*.66,h*.38,27,30,'#1c1410');poly(x,[[w*.63,h*.42],[w*.69,h*.44],[w*.70,h*.68],[w*.64,h*.68]],'#1c1410');line(x,[[w*.665,h*.66],[w*.66,h*.94]],'#1c1410',30)})
 a.cell('明るくする',900,170,(x,w,h)=>{write(x,'そんな技術',10,64,50,'#bfe6ff',{width:260});write(x,'地球の未来を明るくする',430,64,42,'#bfe6ff',{width:460});x.fillStyle='rgba(191,230,255,.35)';x.fillRect(282,34,132,24);write(x,'Techn',60,140,44,'#bfe6ff',{weight:600});x.fillRect(196,112,200,20);write(x,"brighten Earth's future.",430,140,40,'#bfe6ff',{weight:600,width:420})})
 a.cell('非常口',220,110,(x,w,h)=>exitSign(x,w,h))
 a.cell('受付札',250,130,(x,w,h)=>{x.fillStyle='#e8a83a';x.fillRect(0,h*.2,w,h*.36);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(18,h*.32,w-36,14);write(x,'関西電力送配電',w/2,h*.90,24,'#3b4046',{align:'center'})})
 return a.finish()
}

// 顔の輪郭を、正中面に平行な板の一枚ずつに切り出す。t は高さの割合、s は中心からの横ずれ。
const curve=list=>t=>{if(t<=list[0][0])return list[0][1];for(let i=1;i<list.length;i++)if(t<=list[i][0]){const [a,b]=list[i-1],[c,d]=list[i],f=(t-a)/(c-a),e=f*f*(3-2*f);return b+(d-b)*e}return list.at(-1)[1]}
const wide=curve([[0,1.56],[.12,1.52],[.19,1.66],[.29,2.06],[.40,2.44],[.50,2.60],[.62,2.68],[.75,2.52],[.85,2.12],[.93,1.48],[.975,.86],[1,.1]])
const depth=curve([[0,2.10],[.10,2.12],[.17,2.36],[.22,2.86],[.35,2.98],[.55,3.10],[.68,3.18],[.80,2.96],[.88,2.50],[.95,1.66],[1,.36]])
const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
function visage(s,t){
 const w=wide(t);if(Math.abs(s)>=w)return null
 const a=Math.abs(s),nose=bump(a,0,.36+.16*bump(t,.42,.05))
 return 3+depth(t)*Math.pow(1-(s/w)**2,.46)+nose*(.62*bump(t,.432,.042)+.36*bump(t,.485,.05)-.10*bump(t,.555,.03)-.05*bump(t,.39,.012))+
  bump(a,0,.66)*(.15*bump(t,.360,.012)+.14*bump(t,.317,.014)-.09*bump(t,.338,.008)-.12*bump(t,.283,.018))+bump(a,0,.85)*.20*bump(t,.237,.030)+
  bump(a,.70,.62)*.15*bump(t,.592,.020)-bump(a,.86,.46)*(.30*bump(t,.545,.026)-.13*bump(t,.530,.010))+bump(a,1.35,.5)*.10*bump(t,.43,.06)
}
export function heads({s,p,g,lights,rect,mobile}){
 const a=onLine(lineB[1],82.6),b=at(964.8,82.6),c=at(964.8,128),d=at(exitWall,128),e=at(exitWall,146),f=at(952.4,146),h=at(952.4,219),i=onLine(lineB[1],219),top=7.4,spots=[]
 // ホールC共通の床・天井・外周。
 s.flat([a,b,c,d,e,f,h,i],F,[.275,.275,.295],K.floor);s.shell(a,b,top,ink);s.shell(b,c,top,ink);s.shell(c,d,top,ink);s.shell(i,h,top,ink)
 // 出口へ曲がる通路の突き当たりと、出口の前室の上。
 const cap=(a,b,y0)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.35),q=i=>{const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;return [u,Math.min(top,height(u,v))+.10,v]};for(let i=0;i<n;i++){const m=q(i),k=q(i+1);if(Math.max(m[1],k[1])>y0+.02)s.face([[m[0],y0,m[2]],[k[0],y0,k[2]],[k[0],Math.max(y0,k[1]),k[2]],[m[0],Math.max(y0,m[1]),m[2]]],ink)}}
 cap(d,e,F);cap(e,f,2.95);cap(c,d,4.5)
 // 回廊の壁は少し内側で終わるため、両端の角をつなぐ。
 s.shell(a,onLine(lineB[1],84.4),top,ink);s.shell(i,onLine(lineB[1],216.8),top,ink)
 // 南西の角は外装の折れが床際で室内へ.6m入り込むので、暗い壁で囲む。
 {const m=[70.10,32.32];s.shell(onLine(lineB[1],214.6),m,top,ink);s.face([[m[0],F,m[1]],[m[0],F,33.04],[m[0],.28,33.04],[m[0],1.95,m[1]]],ink)}
 for(const q of [[a,at(740,82.6),onLine(lineB[1],150)],[at(740,82.6),b,at(964.8,146),onLine(lineB[1],150)],[onLine(lineB[1],150),at(964.8,146),h,i],[c,d,e,at(964.8,146)]])s.lid(q,top,[.012,.012,.016])
 for(let k=0;k<(mobile?8:13);k++){const x=606+(mobile?46:28)*k;if(x>948)break;truss(s,at(x+22,86),[at(x+(x<660?-16:4),0)[0],at(0,206)[1]],Math.min(5.9,height(...at(x,204))-.5),.46,mobile?2.2:1.35)}
 for(const y of [98,140,182])truss(s,at(y>150?606:626,y),at(950,y),6.45,.40,mobile?2.4:1.5)
 for(let k=0;k<10;k++){const q=at(632+34*k,137);fixture(s,q[0],q[1],5.72,k<2?[.6,.35,2.1]:[1.6,1.5,1.35],[0,k%2?1:-1]);spots.push([q,3.3,.20])}
 crowns.forEach(({b:[x,y],f:dir},n)=>{
  const [u,v]=at(x,y),M=place(u,v,dir),H=5.5,card=[.66,.455,.325],edge=[.78,.55,.40],N=mobile?19:29,gap=5.06/(N-1),m=mobile?26:44
  for(let k=0;k<N;k++){
   const o=-2.53+gap*k,out=[];let first=1,last=0
   for(let j=0;j<=m;j++){const t=j/m,z=visage(o,t);if(z!==null){first=Math.min(first,t);last=Math.max(last,t);out.push([z,t*H])}}
   if(out.length<4)continue
   // 内側は画面と座席のために抉る。横の板は顎の高さで終わる。
   const y0=first*H,y1=last*H,back=[],side=Math.abs(o)>1.72
   if(side)for(let j=0;j<=8;j++){const t=1-j/8,yy=y0+(y1-y0)*t;back.push([3.0+.42*Math.abs(t-.5)**2*4-.34*bump(t,.42,.3),yy])}
   else{back.push([2.72,Math.min(y1-.12,4.95)],[2.66,4.42]);for(let j=1;j<=9;j++){const t=j/9*pi/2;back.push([2.72+(1.86+.3*Math.sqrt(1-(o/1.8)**2))*Math.sin(t),2.6+1.72*Math.cos(t)])}back.push([4.62,1.0],[4.52,0])}
   s.plate([...out,...back],.056,(z,h,w)=>M(o+w,h,z),card,[K.card,n],edge)
  }
  // 頭頂をつなぐ横材と、画面を支える黒い鋼材。
  for(const [h0,z] of [[1.1,4.9],[3.0,5.0],[4.4,3.3]])s.rod(M(-1.5,h0,z),M(1.5,h0,z),.022,ink,K.metal,5)
  for(const x of [-1.72,1.72]){s.box(x-.045,x+.045,0,4.5,2.62,2.72,[.018,.018,.022],K.gloss,M);s.rod(M(x*.18,3.18,2.67),M(x*.78,4.5,2.67),.032,[.02,.02,.024],K.gloss,4)}
  s.box(-1.8,1.8,4.42,4.52,2.6,2.74,[.018,.018,.022],K.gloss,M);s.rod(M(-1.7,4.47,2.67),M(-1.7,4.47,.1),.03,soot,K.gloss,4);s.rod(M(1.7,4.47,2.67),M(1.7,4.47,.1),.03,soot,K.gloss,4)
  const S=(x,t,o=0)=>M(-(x*2-1)*1.68,1.12+2.1*t,2.50-.26*(x*2-1)**2-o*-1);p.grid((x,t)=>S(x,t),14,1,[.98,.98,.98],0,(x,t)=>{const r=rect['頭'+n];return [2+r[2]+(r[0]-r[2])*x,r[1]+(r[3]-r[1])*t]})
  // 黒い裏当て。画面と同じ角丸で、縁だけ2cm広い。
  const edgeAt=x=>{const r=.0886,q=Math.min(x,1-x);if(q<r)return [.144*(1-Math.sqrt(q/r))**2,1-.144*(1-Math.sqrt(q/r))**2];const e=(x-r)/(1-2*r)*2;return [.08*e*(1-e/2),1-.11*e*(1-e/2)]}
  s.grid((x,t)=>{const q=(1-Math.cos(pi*x))/2,[a,b]=edgeAt(q);return S(-.006+1.012*q,a-.01+(b-a+.02)*t,.05)},mobile?18:26,1,[.014,.014,.018],K.gloss)
  // 段ボール色の腰掛け三列と、筋の入った床。
  s.box(-1.86,1.86,0,.014,-.16,2.6,[.14,.095,.07],K.wood,M);for(let k=0;k<15;k++)s.box(-1.82+k*.26,-1.76+k*.26,.014,.017,-.14,2.55,[.05,.035,.028],0,M)
  for(const z of [.35,1.05,1.75]){for(let k=0;k<(mobile?12:22);k++){const x=-1.58+k*3.16/(mobile?11:21);s.box(x-.03,x+.03,.014,.40,z-.19,z+.19,[.36,.245,.175],K.card,M)}s.box(-1.62,1.62,.40,.43,z-.20,z+.20,[.42,.29,.21],[K.card,n],M)}
  const P=M(0,0,5.2),Q=M(0,0,1.6),R=M(0,0,7.4);spots.push([[P[0],P[2]],2.7,.62,n%2?[.55,.20,1.05]:[1.0,.42,.26]],[[R[0],R[2]],2.0,.30,n%2?[.95,.40,.26]:[.45,.18,1.05]])
  const A=M(1.6,0,2.3),B=M(-1.6,0,2.3);lights([M(3,0,2.6),M(-3,0,2.6),M(-3,0,-2.4),M(3,0,-2.4)].map(q=>[q[0],q[2]]),{screens:[[[A[0],A[2]],[B[0],B[2]],2,[[.42,.55,.14],[.60,.74,.66],[.58,.50,.22],[.80,.84,.90]][n]]]})
 })
 // 南西の頭部：戸口から見える側の、一枚で滑らかな外板。目・眉・鼻・口は切り抜き。
 {
  const {b:[x,y],f:dir}=crowns[2],[u,v]=at(x,y),M=place(u,v,dir),oval=[];for(let j=0;j<36;j++){const t=j/36*2*pi;oval.push([4.05+1.42*Math.cos(t)*(1+.10*Math.sin(t)),3.05+2.35*Math.sin(t)])}
  s.plate(oval,.07,(z,h,w)=>M(-2.72+w,h,z),[.70,.48,.345],[K.card,2],[.5,.34,.25]);s.plate([[3.4,0],[4.5,0],[4.62,1.2],[3.3,1.2]],.07,(z,h,w)=>M(-2.72+w,h,z),[.66,.455,.325],[K.card,2])
  const cut=(l)=>s.plate(l,.008,(z,h,w)=>M(-2.765+w,h,z),[.05,.03,.028],0),arc=(z,h,w,k,b=.05)=>{const o=[],i=[];for(let j=0;j<=8;j++){const t=j/8-.5;o.push([z+w*t,h+k*(1-4*t*t)+b*(1-4*t*t)]);i.unshift([z+w*t,h+k*(1-4*t*t)-b*.35])}return [...o,...i]}
  cut(arc(3.68,3.62,.62,.09,.05));cut(arc(4.62,3.60,.62,.09,.05));cut(arc(3.72,3.28,.50,.05,.06));cut(arc(4.58,3.27,.50,.05,.06));cut([[4.10,2.98],[4.26,2.50],[4.05,2.42],[4.02,2.56]]);cut([[4.30,2.52],[4.42,2.44],[4.36,2.60]]);cut(arc(4.22,2.02,.66,-.05,.07));cut(arc(4.22,1.70,.40,-.04,.05));cut(arc(3.30,1.55,.5,-.2,.04))
 }
 // 「B から C」側の戸口と裏手の戸。
 for(const x of [664,838,900]){const [u,v]=at(x,82.9);if(x>700)continue;s.box(u-.95,u+.95,F,2.15,v,v+.035,[.05,.05,.058],K.gloss);p.board([u-.33,v+.05],[u+.33,v+.05],2.28,2.60,rect['非常口'],[1.05,1.05,1.05],2)}
 lights([a,b,c,d,e,f,h,i],{spots})
}

export function hallNorth({s,p,g,lights,rect,mobile}){
 const room=[onLine(lineB[1],82.6),at(964.8,82.6),at(964.8,128),at(exitWall,128),at(exitWall,146),onLine(lineB[1],146)],spots=[],screens=[]
 smartPole();kawasakiHall();ship();worldTree();niterra();ihi()
 lights(room,{spots,screens})

 // ⑧ 関西電力送配電。白い柱、曲面の書き割り、頭上の輪、人工芝。
 function smartPole(){
  const back=ats([[703.8,103.4],[702.2,99],[698.6,95.2],[694,93.7],[689.4,95.2],[685.8,99],[684.2,103.4]]),R=rect['望遠']
  s.flat(ats([[680.4,95],[707.6,95],[707.6,110.4],[680.4,110.4]]),F+.02,[.21,.40,.075],K.turf);s.prism(ats([[680.4,109.9],[707.6,109.9],[707.6,110.4],[680.4,110.4]]),F,F+.022,[.2,.2,.2])
  // 南から見て左が西。
  const l=back.slice().reverse(),q=track(l),n=28,fine=Array.from({length:n+1},(_,i)=>q.at(q.length*i/n));p.ribbon(fine,F+.02,2.95,[1.25,1.25,1.25],0,(x,t)=>[R[0]+(R[2]-R[0])*x,R[1]+(R[3]-R[1])*t*.73]);p.ribbon(Array.from({length:n+1},(_,i)=>q.at(q.length*i/n,.12)),2.88,3.95,[1.25,1.25,1.25],0,(x,t)=>[R[0]+(R[2]-R[0])*x,R[1]+(R[3]-R[1])*(.73+.27*t)])
  s.ribbon(Array.from({length:n+1},(_,i)=>q.at(q.length*i/n,.12)),2.84,2.89,[.05,.38,.47]);s.ribbon(Array.from({length:n+1},(_,i)=>q.at(q.length*i/n,-.06)),F,3.95,[.10,.11,.12])
  for(const [x,d] of [[682.6,.55],[705.2,-.55]]){const [u,v]=at(x,103.8),M=place(u,v,[d,1]);s.box(-.52,.52,0,4.35,-.20,.20,white,K.gloss,M);p.sheet(front(M,-.51,.51,.02,4.33,.206),rect['柱絵'],[1.2,1.2,1.2])}
  // 輪は外周に文字、内側は白く光る。
  const [cx,cy]=at(694,107),O=place(cx,cy,[0,1]),r=1.72,k=rect['輪'];p.grid((x,t)=>{const a=x*2*pi+pi*.30;return O(r*Math.cos(a),4.95+.92*t,r*Math.sin(a))},56,1,[1.02,1.02,1.02],0,(x,t)=>[2+k[0]+(k[2]-k[0])*x,k[1]+(k[3]-k[1])*t])
  s.grid((x,t)=>{const a=x*2*pi;return O(1.42*Math.cos(a),4.95+.92*t,1.42*Math.sin(a))},48,1,[.92,.94,.95],K.glow,null,true);for(const y of [4.95,5.87])s.grid((x,t)=>{const a=x*2*pi,w=1.42+.30*t;return O(w*Math.cos(a),y,w*Math.sin(a))},48,1,[.86,.87,.88],K.glow)
  // 輪の下に吊る、面の立った雲。写真で形を確かめた正面側の二つだけ。
  const rnd=seeded(8);for(const [x,z,k,l] of [[1.05,1.28,1,[[-.52,-.05,.34,.24],[-.12,.06,.40,.31],[.30,.02,.38,.27],[.62,-.06,.24,.17]]],[-1.12,1.02,.84,[[-.42,-.02,.34,.24],[.04,.05,.42,.30],[.46,-.03,.30,.21]]]]){for(const [a,b,p,q] of l)s.facet(O,[x+a*k,4.56+b*k,z+.10*(rnd()-.5)],[p*k,q*k,p*k*.82],[2.3,2.2,2.02],K.matte,rnd,1,.26);for(const a of [-.4,.35])s.rod(O(x+a*k,4.72,z),O(x+a*k,5.0,z*.98),.004,steel,0,3)}
  for(let i=0;i<6;i++){const a=i*pi/3;s.rod(O(1.6*Math.cos(a),5.87,1.6*Math.sin(a)),O(1.6*Math.cos(a),7.2,1.6*Math.sin(a)),.008,steel,K.metal,4)}
  {const [u,v]=at(678.3,111.3);s.box(u-.30,u+.30,F,1.03,v-.47,v+.47,white,K.gloss);p.board([u-.305,v-.36],[u-.305,v+.36],.62,.94,rect['受付札'],[1.1,1.1,1.1]);s.box(u-.12,u+.10,1.03,1.045,v-.16,v+.12,[.03,.03,.034],K.gloss)}
  // 芝の上の、街を映す台。
  {const [u,v]=at(694,97.6);s.prism([[u-.9,v-.20],[u+.9,v-.20],[u+1.05,v+.28],[u-1.05,v+.28]],F,.92,[.10,.55,.64],K.gloss,[.55,.62,.60],K.gloss)}
  spots.push([at(694,104),2.6,1.25],[at(694,118),2.8,.45])
 }

 // ⑥ 川崎重工。ALICE の先頭と客室、CORLEO、「移動本能」。
 function kawasakiHall(){
  const wallY=at(0,88.4)[1],dark=[.055,.056,.062];s.bar([at(707.8,0)[0],wallY-.10],[at(740.6,0)[0],wallY-.10],F,5.1,.2,dark)
  p.board([at(718.4,0)[0],wallY+.01],[at(733.2,0)[0],wallY+.01],3.98,4.54,rect['川崎'],[1.35,1.35,1.35]);p.board([at(720.6,0)[0],wallY+.01],[at(733.4,0)[0],wallY+.01],1.55,3.80,rect['搭乗口'],[1.3,1.3,1.3]);p.board([at(734.6,0)[0],wallY+.01],[at(739.8,0)[0],wallY+.01],1.15,3.95,rect['移動本能'],[1.35,1.35,1.35])
  // 白い大画面。
  const l0=[at(741,0)[0],wallY],l1=[at(788.6,0)[0],wallY];s.bar([l0[0],wallY-.09],[l1[0],wallY-.09],F,4.75,.16,ink);p.board(l0,l1,F+.12,4.66,rect['川崎幕'],[.88,.88,.88],2);screens.push([l0,l1,4.4,[.66,.68,.70]])
  // 床の灰色の仕上げ。
  s.flat(ats([[708,89],[789,89],[809.8,126],[809.8,127.2],[708,127.2]]),F+.003,[.34,.33,.345],K.floor)
  // 先頭車体。z は後ろの壁から先端へ。断面は角の丸い四角、先端で絞る。
  const [u,v0]=at(718.2,90.4),L=6.55,M=place(u,v0,[0,1]),nose=z=>Math.max(0,(z-(L-2.7))/2.7)
  const half=z=>1.52-.40*nose(z)**2.1,roof=z=>2.98-.62*nose(z)**1.7,low=z=>.16+.30*nose(z)**2.5
  const shell=(a,z)=>{const n=2/5.2,c=Math.cos(a),q=Math.sin(a),h=(roof(z)-low(z))/2;return M(half(z)*Math.sign(c)*Math.abs(c)**n,low(z)+h+h*Math.sign(q)*Math.abs(q)**n,z)}
  s.grid((x,t)=>shell(x*2*pi,L*t),mobile?28:44,mobile?14:26,(x,t)=>{const up=Math.max(0,Math.sin(x*2*pi)),n=nose(L*t);return mix([.50,.55,.66],[.40,.25,.72],Math.min(1,up*.85*(.35+.65*t)+n*.55))},K.gloss,null,true)
  // 前面の黒い窓と、縁を回る白い灯。
  const fr=(x,y)=>M(half(L)*.92*x*(1-.10*(1-y)),low(L)+.10+(roof(L)-low(L)-.16)*y,L-.02+.34*y-.30*x*x),glassy=[.018,.02,.028];s.grid((x,t)=>fr(x*2-1,t),16,10,glassy,K.gloss)
  s.grid((x,t)=>{const a=x*2*pi;const o=shell(a,L),c=fr(Math.max(-1,Math.min(1,Math.cos(a)*1.28)),Math.max(0,Math.min(1,.5+Math.sin(a)*.66)));return o.map((w,i)=>w+(c[i]-w)*t)},40,2,[.36,.28,.62],K.gloss)
  // 前照灯：窓の縁に沿う幅のある長い面、顎へ回り込む短い面、屋根の肩を後ろへ走る細い面。どれも黒い縁の中にある。
  const skin=(a,z,o)=>{const n=2/5.2,c=Math.cos(a),q=Math.sin(a),h=(roof(z)-low(z))/2;return M((half(z)+o)*Math.sign(c)*Math.abs(c)**n,low(z)+h+(h+o)*Math.sign(q)*Math.abs(q)**n,z)},lamp=[2.2,2.15,2.0]
  for(const e of [-1,1]){
   const strip=(f,n,wide,c,k,o)=>s.grid((x,t)=>f((x-.5)*wide,t,o),2,n,c,k),bar=(w,t,o)=>{const y=.17+.80*t,q=fr(e*(.905+w),y);return [q[0]+e*.0,q[1],q[2]+.035+o]},turn=(a,b,z0,z1)=>(w,t,o)=>{const g=a+(b-a)*t+w;return skin(e>0?g:pi-g,z0+(z1-z0)*t,o)}
   strip(bar,8,.150,glassy,K.gloss,0);strip(bar,8,.105,lamp,K.glow,.010)
   const chin=turn(-.150*pi,-.300*pi,L-.03,L-.44),brow=turn(.215*pi,.196*pi,L-.03,L-1.20);strip(chin,8,.30,glassy,K.gloss,.006);strip(chin,8,.17,lamp,K.glow,.016);strip(brow,10,.24,glassy,K.gloss,.006);strip(brow,10,.115,lamp,K.glow,.016)
  }
  // 車体の東面の標章。
  {const q=z=>[u+half(z)+.022,v0+z];p.board(q(5.12),q(4.42),1.52,2.11,rect['標章'],[1.15,1.15,1.15])}
  // 下へ張り出す濃紺の台。
  s.grid((x,t)=>{const a=pi*x,w=1.05+.62*t**1.4;return M(w*Math.cos(a),.46*(1-t),L-1.55+(.95+.72*t**1.4)*Math.sin(a))},24,5,[.05,.10,.21],K.gloss)
  // 横へせり出した客室 S7。東が窓。
  {
   const cx=at(727.4,0)[0],w=1.62,z0=1.05,z1=4.15,C=place(cx,v0,[0,1]),r=.17,ring=(e=0)=>{const o=[];for(const [a,b,t] of [[w-r,2.42-r,0],[-(w-r)+1.3,2.42-r,1],[-(w-r)+1.3,.14+r,2],[w-r,.14+r,3]])for(let i=0;i<=4;i++){const g=(t+i/4)*pi/2;o.push([a+(r+e)*Math.cos(g),b+(r+e)*Math.sin(g)])}return o},o=ring(),pale=[.56,.60,.66]
   s.grid((x,t)=>{const q=o[Math.round(x*o.length)%o.length];return C(-q[0]+.0,q[1],z0+(z1-z0)*t)},o.length,1,(x)=>pale,K.gloss,null,true)
   s.plate(o.map(([a,b])=>[-a,b]),.02,(a,b,d)=>C(a,b,z1+d),[.21,.19,.20],K.gloss);s.plate(o.map(([a,b])=>[-a,b]),.02,(a,b,d)=>C(a,b,z0+d),pale,K.gloss)
   // 東面：黒い帯と窓、奥の座席。
   const east=cx+w-.005,Z=z=>v0+z;s.wall([east+.004,Z(z0+.04)],[east+.004,Z(z1-.04)],.80,1.86,[.016,.017,.022],K.gloss)
   const hole=[Z(z0+.55),Z(z1-.38)];s.box(east-.9,east+.006,.90,1.78,hole[0],hole[1],[.50,.47,.42],K.wool);s.wall([east+.007,hole[0]],[east+.007,hole[1]],.90,1.78,[.62,.58,.50],K.wool)
   for(const z of [.35,.98,1.62]){const c=hole[0]+z+.12;s.box(east+.009,east+.013,.92,1.52,c-.21,c+.21,[.64,.60,.55],K.wool);s.box(east+.014,east+.017,1.36,1.54,c-.16,c+.16,[.18,.30,.52],K.wool);s.box(east+.012,east+.016,.92,1.08,c-.26,c+.26,[.52,.50,.48],K.wool)}
   for(const z of [.6,1.5])s.box(east+.009,east+.012,1.68,1.72,hole[0]+z-.18,hole[0]+z+.18,[1.7,1.65,1.5],K.glow);g.wall([east+.03,hole[0]],[east+.03,hole[1]],.90,1.78,[.50,.58,.62],[0,.10])
   p.board([east+.02,Z(z1-.07)],[east+.02,Z(z1-.35)],1.62,1.845,[...rect['車室'].slice(0,1),rect['車室'][1]+(rect['車室'][3]-rect['車室'][1])*.40,rect['車室'][2],rect['車室'][1]+(rect['車室'][3]-rect['車室'][1])*.56],[1.1,1.1,1.1],2);p.board([east+.02,Z(z0+2.0)],[east+.02,Z(z0+1.25)],.38,.54,rect['川崎'],[.12,.12,.13])
   // 南の面：構想の説明板。
   const q=C(-w+.86,0,0);p.board([q[0]-.42,Z(z1)+.035],[q[0]+.42,Z(z1)+.035],1.02,2.12,rect['構想'],[1.25,1.25,1.25]);p.board([q[0]-.40,Z(z1)+.035],[q[0]+.40,Z(z1)+.035],.28,.44,rect['滑'],[1.25,1.25,1.25]);s.box(q[0]-.62,q[0]+.62,.965,.972,Z(z1)+.011,Z(z1)+.018,[.03,.03,.034])
   // 後ろの乗降口。白い縁と紫の床、開いた客室の入口。
   s.pipe([[east-.04,F,Z(z0-.10)],[east-.04,2.42,Z(z0-.10)],[east-.04,2.42,wallY+.05]],.075,[.80,.80,.82],K.gloss,6);s.flat([[east-1.3,wallY+.02],[east+.02,wallY+.02],[east+.02,Z(z0-.05)],[east-1.3,Z(z0-.05)]],F+.008,[.21,.15,.27],K.wool)
   s.box(east-1.36,east-1.30,F,2.40,wallY+.02,Z(z0),[.035,.045,.10],K.gloss);for(const z of [.25,.55])s.box(east-1.295,east-1.285,.3,2.1,wallY+z,wallY+z+.035,[.16,.22,1.9],K.glow);p.board([east-1.28,wallY+.72],[east-1.28,wallY+.12],1.0,2.02,rect['車室'],[1,1,1],2)
  }
  // 客室の東の通路の床。八角の札と二重の矢羽根が交互に並び、奥の乗降口を指す。
  for(let k=0;k<6;k++){const x=at(740.4,0)[0],z=at(0,118.6)[1]-.80*k;if(k%2===0)p.sheet([[x-.38,F+.007,z+.245],[x+.38,F+.007,z+.245],[x+.38,F+.007,z-.245],[x-.38,F+.007,z-.245]],rect['床札'+(k?1:0)],[1.1,1.1,1.1]);else for(const o of [-.075,.075])for(const e of [-1,1])s.face([[x,F+.007,z+o-.12],[x+e*.22,F+.007,z+o+.03],[x+e*.22,F+.007,z+o+.085],[x,F+.007,z+o-.065]],[.82,.82,.84])}
  // 頭上の線状灯具。
  for(const [x,n] of [[716,4],[727,4]])for(let k=0;k<n;k++){const c=at(x+k*2.7,0)[0],z0=at(0,96)[1]+(k%2)*.12,z1=z0+2.1,y=4.05+.08*k;s.box(c-.17,c+.17,y,y+.03,z0,z1,soot,K.metal);for(const o of [-.09,.09])s.box(c+o-.018,c+o+.018,y-.03,y-.004,z0+.08,z1-.08,[2.0,1.95,1.75],K.glow);s.rod([c,y,z0+.3],[c,6.4,z0+.3],.008,steel,0,4)}
  corleo();spots.push([at(727,118),2.7,.75],[at(753,112),2.5,.95],[at(738,104),2,.55],[at(720,134),2.4,.4])
 }
 // 四脚で歩く乗り物 CORLEO と多面体の台。頭と台の文字の面は南を向く。
 // 形は公式写真（attr_6）と6月の動画の側面・正面から起こした。寸法は人との比較による見積もり。
 function corleo(){
  const base=[[748.4,98.2],[757.8,98.2],[761.4,104],[761.4,118.6],[757.8,124.8],[748.4,124.8],[744.8,118.6],[744.8,104]],P=(x,y,h)=>{const q=at(x,y);return [q[0],h,q[1]]},top=.58,lo=.20,ink2=[.045,.043,.050],stone=[.205,.188,.210]
  // 縁の低い立ち上がり、角の三角の面、四方の斜面、平らな天面。
  const c=[[747.88,100.24],[758.32,100.24],[758.32,119.6],[747.88,119.6]],t=[[750,101.6],[756.2,101.6],[756.2,116],[750,116]],S=i=>P(...base[i],lo),A=i=>P(...c[i],.425),T4=i=>P(...t[i],top)
  for(let i=0;i<8;i++){const j=(i+1)%8;s.face([P(...base[i],F),P(...base[j],F),S(j),S(i)],ink2,K.gloss)}
  s.face([S(7),S(0),A(0)],ink2,K.gloss);s.face([S(1),S(2),A(1)],ink2,K.gloss);s.face([S(3),S(4),A(2)],ink2,K.gloss);s.face([S(5),S(6),A(3)],ink2,K.gloss)
  for(const q of [[S(0),S(1),A(1),T4(1),T4(0),A(0)],[S(2),S(3),A(2),T4(2),T4(1),A(1)],[S(4),S(5),A(3),T4(3),T4(2),A(2)],[S(6),S(7),A(0),T4(0),T4(3),A(3)]])s.face(q,stone,K.gloss)
  s.face([T4(0),T4(1),T4(2),T4(3)],stone,K.gloss)
  // 南の斜面の文字と、東の上の小さな画面。
  const slope=(x,y,o=0)=>P(x,y,lo+(124.8-y)*.38/8.8+o);p.sheet([slope(749,123.8,.004),slope(757.2,123.8,.004),slope(756.0,117,.004),slope(750.2,117,.004)],rect['台座文字'],[1.25,1.22,1.25],2)
  {const l=[[755.0,118.2],[756.5,118.2],[756.5,116.9],[755.0,116.9]],h=[.045,.045,.085,.085],q=(o)=>l.map(([x,y],i)=>slope(x,y,h[i]+o)),u=q(0),d=l.map(([x,y])=>slope(x,y));for(let i=0;i<4;i++){const j=(i+1)%4;s.face([d[i],d[j],u[j],u[i]],[.02,.02,.022],K.gloss)}s.face(u,[.02,.02,.022],K.gloss);p.sheet([[755.12,118.08],[756.38,118.08],[756.38,117.02],[755.12,117.02]].map(([x,y],i)=>slope(x,y,h[i]+.006)),rect['山の画面'],[1.05,1.05,1.05],2)}
  const o=at(753.1,111),M=place(o[0],o[1],[0,1],top),coal=[.026,.024,.029],pale=[.60,.63,.68],brown=[.155,.108,.085],tan=[.36,.275,.225],green=[.16,1.15,.26],steel2=[.55,.57,.60]
  const oval=(m,r,cl,kd=K.gloss)=>s.grid((x,y)=>{const a=x*2*pi,b=(y-.5)*pi;return M(m[0]+r[0]*Math.cos(b)*Math.cos(a),m[1]+r[1]*Math.sin(b),m[2]+r[2]*Math.cos(b)*Math.sin(a))},12,7,cl,kd,null,true)
  // z に沿って断面（中心の高さ、半幅、半高）をつなぐ外装。
  const loft=(l,cl,n=.72,kd=K.gloss)=>s.grid((x,y)=>{const g=y*(l.length-1),i=Math.min(l.length-2,g|0),k=g-i,[z,m,w,h]=l[i].map((v,j)=>v+(l[i+1][j]-v)*k),a=x*2*pi,C=Math.cos(a),D=Math.sin(a);return M(w*Math.sign(C)*Math.abs(C)**n,m+h*Math.sign(D)*Math.abs(D)**n,z)},16,(l.length-1)*2,cl,kd,null,true)
  const face=(l,cl,kd=K.gloss)=>s.face(l.map(q=>M(...q)),cl,kd),both=(l,cl,kd)=>{face(l,cl,kd);face(l.map(([x,y,z])=>[-x,y,z]).reverse(),cl,kd)}
  // 胸から肩の白い外装と、前面の黒い格子・緑の三本線。
  loft([[.47,.87,.05,.05],[.45,.86,.16,.13],[.36,.86,.245,.20],[.15,.90,.275,.24],[-.08,.95,.245,.21],[-.28,.99,.16,.13],[-.34,1.0,.05,.05]],pale)
  face([[.095,.92,.485],[-.095,.92,.485],[-.115,.78,.475],[-.06,.655,.40],[.06,.655,.40],[.115,.78,.475]],coal);for(let i=0;i<3;i++){const x=-.046+i*.046;face([[x+.011,.885,.492],[x-.011,.885,.492],[x*.86-.009,.782,.486],[x*.86+.009,.782,.486]],green,K.glow);face([[x*.86+.009,.782,.486],[x*.86-.009,.782,.486],[x*.72-.005,.710,.443],[x*.72+.005,.710,.443]],green,K.glow)}
  for(let i=0;i<3;i++)both([[.135,.925-i*.042,.452-i*.002],[.225,.940-i*.040,.402],[.222,.918-i*.040,.404],[.135,.900-i*.042,.456]],coal)
  // 黒い風防は左右の角が高い。両脇に白い刃のような縁。
  const g0=[0,1.00,.475],g1=[.145,1.03,.39],g2=[.165,1.270,.240],g3=[0,1.215,.310],g4=[.205,1.395,-.03],g5=[0,1.335,.01],g6=[.170,1.13,.02],glass=[.030,.018,.034];both([g0,g1,g2,g3],glass);both([g3,g2,g4,g5],glass);both([g1,g6,g4,g2],glass);both([g5,g4,g6,[0,1.12,.02]],glass)
  both([[.05,1.035,.490],[.172,1.080,.405],[.266,1.265,-.04],[.208,1.140,.0]],pale);both([[.05,.985,.485],[.205,1.135,.02],[.20,1.06,-.02],[.12,.965,.44]],pale);both([[.165,1.02,.40],[.275,1.005,.33],[.262,1.055,.02],[.215,1.11,.05]],pale)
  oval([0,1.045,-.06],[.16,.095,.26],pale)
  // 赤茶の座面、後ろの白い覆い、間の淡い茶の骨組みと黒い駆動部。
  loft([[-.14,1.135,.05,.03],[-.24,1.135,.10,.045],[-.42,1.095,.135,.045],[-.58,1.105,.12,.040],[-.68,1.150,.06,.022]],[.27,.080,.060],.9);loft([[-.52,1.02,.04,.03],[-.70,1.035,.17,.055],[-.98,1.010,.235,.070],[-1.20,.930,.185,.055],[-1.31,.870,.06,.025]],pale)
  s.plate([[-.06,.84],[-.10,.66],[-.40,.61],[-.80,.69],[-1.06,.84],[-1.02,.97],[-.55,1.0],[-.25,.95]],.27,(z,y,w)=>M(w,y,z),tan,K.gloss);s.plate([[-.46,.945],[-.94,.945],[-.86,.775],[-.58,.700],[-.44,.76]],.30,(z,y,w)=>M(w,y,z),coal,K.gloss)
  // 前後の肢。前面は茶、背面は白。関節の外側に緑の円い印。
  const limb=(a,b,w0,w1,d0,d1)=>{const y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(y,z),f=[-y/l*1,z/l*1],[ny,nz]=f[1]*0+(-y/l)>0||z/l>0?[z/l,-y/l]:[-z/l,y/l],sec=k=>{const m=[0,1,2].map(i=>a[i]+(b[i]-a[i])*k),bulge=1+.16*Math.sin(Math.min(1,k*1.5)*pi),w=(w0+(w1-w0)*k)*bulge,d=(d0+(d1-d0)*k)*bulge;return [[-.55,1],[.55,1],[1,.35],[1,-.45],[.5,-1],[-.5,-1],[-1,-.45],[-1,.35]].map(([p0,q0])=>[m[0]+p0*w,m[1]+q0*d*ny,m[2]+q0*d*nz])},r=[0,.35,.7,1].map(sec);for(let i=1;i<4;i++)for(let j=0;j<8;j++){const n=(j+1)%8;face([r[i-1][j],r[i-1][n],r[i][n],r[i][j]],j<2||j===7?brown:pale)}face(r[3],coal);face(r[0],pale)}
  const badge=(x,y,z,r,e,w)=>{s.rod(M(x-e*w,y,z),M(x+e*w,y,z),r,pale,K.gloss,16);s.rod(M(x+e*w,y,z),M(x+e*(w+.006),y,z),r*.62,coal,K.gloss,14);s.rod(M(x+e*(w+.006),y,z),M(x+e*(w+.010),y,z),r*.52,green,K.glow,14)}
  for(const e of [-1,1]){
   const d=e>0?.12:0,x=e*.315,k=[x,.40,-.13+d],a=[x,.105,.24+d],h=[e*.30,.86,.06+d*.3];oval([e*.30,.88,.06],[.105,.185,.170],pale);badge(e*.345,.92,.05,.075,e,.062);limb([h[0],h[1]-.08,h[2]],k,.070,.055,.115,.075);badge(k[0],k[1],k[2],.080,e,.070);limb(k,a,.052,.036,.070,.044)
   const D=e>0?.18:0,kk=[e*.285,.46,-1.09+D],aa=[e*.285,.105,-1.20+D*.8],hh=[e*.265,.86,-1.0+D*.3];oval([e*.262,.90,-1.0+D*.2],[.095,.165,.150],pale);badge(e*.300,.93,-1.0+D*.2,.062,e,.060);limb([hh[0],hh[1]-.06,hh[2]],kk,.064,.052,.105,.072);badge(kk[0],kk[1],kk[2],.076,e,.066);limb(kk,aa,.050,.036,.074,.046)
   for(const q of [a,aa]){for(const w of [-.034,.034])oval([q[0]+w,.040,q[2]+.09],[.033,.042,.125],coal);oval([q[0],.085,q[2]+.055],[.062,.040,.085],pale);badge(q[0],q[1],q[2],.036,e,.050)}
   // 前脚の後ろのばね、座面脇の円い継ぎ手、足置き。
   s.rod(M(e*.165,.84,-.25),M(e*.165,.56,-.17),.016,steel2,K.metal,6);for(let i=0;i<7;i++){const q=i/6;s.rod(M(e*.165,.80-.21*q,-.239+.060*q),M(e*.165,.788-.21*q,-.236+.060*q),.034,coal,K.gloss,9)}
   badge(e*.185,.985,-.27,.050,e,.030);limb([e*.19,.98,-.27],[e*.20,.76,-.20],.022,.016,.036,.020);s.box(Math.min(e*.18,e*.36),Math.max(e*.18,e*.36),.515,.530,-.27,-.09,steel2,K.metal,M)
  }
 }

 // ⑦ 商船三井。斜めの大画面と、円筒帆を並べた模型船。
 function ship(){
  const a=at(789.6,88.6),b=at(810.6,126),q=along(a,b);s.bar(q.at(0,-.12),q.at(q.l,-.12),F,5.15,.2,ink);p.board(q.at(.05,.01),q.at(q.l-.05,.01),F+.12,5.05,rect['地球'],[1,1,1],2);screens.push([q.at(0,.02),q.at(q.l,.02),4.8,[.08,.28,.58]])
  const e=at(787,111),dir=[.246,.97],M=place(e[0],e[1],dir),navyBlue=[.028,.050,.125]
  // 銀の手すり。
  const rail=(t,y,k=1)=>M(1.24*k*Math.cos(t),y,2.95*k*Math.sin(t)),ring=Array.from({length:33},(_,i)=>rail(i/32*2*pi,.80));s.pipe(ring,.020,[.70,.72,.75],K.metal,7);for(let i=0;i<9;i++){const t=(i+.5)/9*2*pi;s.rod(rail(t,0,.86),rail(t,.80),.028,[.045,.046,.052],K.gloss,4);s.box(-.09,.09,0,.012,-.09,.09,[.06,.06,.066],K.gloss,(x,y,z)=>{const c=rail(t,y,.86);return [c[0]+x,c[1],c[2]+z]})}
  // 黒い台と鏡板。
  s.box(-.42,.42,0,.22,-1.95,2.42,[.02,.02,.024],K.gloss,M);for(let i=0;i<5;i++)for(const x of [-.36,.36])s.box(x-.012,x+.012,.22,.86,-1.72+i*.70,-1.12+i*.70,[.10,.18,.32],K.chrome,M)
  // 船体。z+ が船首。
  const beam=z=>.58*Math.sqrt(Math.max(0,1-Math.max(0,(z-1.15)/1.335)**2))*(z<-2.0?1-(-2.0-z)*.5:1),deck=z=>1.44+.05*Math.max(0,z)**2*.4
  s.grid((x,t)=>{const z=-2.42+4.9*t,w=beam(z),k=x*2-1,n=Math.sign(k)*Math.abs(k)**.55;return M(n*w,deck(z)-(1-Math.abs(k)**2.4)*(.60-.44*Math.min(1,Math.max(0,(z-.75)/.95))),z)},18,26,navyBlue,K.gloss)
  s.grid((x,t)=>{const z=-2.42+4.9*t;return M((x*2-1)*beam(z),deck(z)+.012,z)},6,26,[.040,.066,.15],K.gloss);s.pipe(Array.from({length:14},(_,i)=>{const z=.7+i/13*1.76;return M(-beam(z)-.006,deck(z)-.07,z)}),.017,[.20,.70,1.6],K.glow,5);s.pipe(Array.from({length:14},(_,i)=>{const z=.7+i/13*1.76;return M(beam(z)+.006,deck(z)-.07,z)}),.017,[.20,.70,1.6],K.glow,5)
  // 帆：太い白い筒と節の輪。船首寄りほど大きく見える二列。
  const mast=(x,z,h,r,sign)=>{const y=deck(z);s.rod(M(x,y,z),M(x,y+.17,z),r*.92,[.018,.02,.026],K.gloss,16,r*.56);const P=(a,h,c)=>M(x+a,y+h,z+c);s.lathe(P,[[r,.17],[r,.17+h]],[.86,.855,.83],K.gloss,20);s.lathe(P,[[0,.17+h],[r,.17+h]],[.55,.55,.54],K.gloss,20);for(const k of [.06,.34,.62])s.lathe(P,[[r+.004,.17+h*k-.012],[r+.022,.17+h*k],[r+.004,.17+h*k+.012]],[.92,.915,.89],K.gloss,20)
   // 標章は船首の側を向く。
   if(sign){const R=rect['帆印'];p.grid((a,t)=>{const g=pi/2+(a-.5)*1.7;return M(x+(r+.008)*Math.cos(g),y+.17+h*(.68+.24*t),z+(r+.008)*Math.sin(g))},8,1,[1.2,1.2,1.2],0,(a,t)=>[R[0]+(R[2]-R[0])*a,R[1]+(R[3]-R[1])*t])}}
  // 銘板のとおり12本。左右一対が六組、同じ列にそろう。
  for(let i=0;i<6;i++)for(const x of [-.36,.36])mast(x,-1.94+i*.66,1.26+.045*i,.170+.006*i,i===5)
  // 先頭の帆の間の丸い開口、船首の下の推進器と両側の脚、台の先の銘板。
  {
   const O=(a,h,b)=>M(a*.92,deck(1.02)+h,1.02+b);s.lathe(O,[[.25,.016],[0,.016]],[.004,.004,.006],0,24);s.lathe(O,[[.31,.0],[.30,.085],[.275,.10],[.25,.085],[.245,.016]],[.050,.075,.15],K.gloss,28)
   const bronze=[.70,.57,.36],y=.58,z=2.00;s.rod(M(0,y,z-.30),M(0,y,z+.10),.045,bronze,K.metal,12);s.rod(M(0,y,z+.10),M(0,y,z+.24),.045,bronze,K.metal,12,.006);s.rod(M(0,1.30,z-.22),M(0,y,z-.22),.030,bronze,K.metal,8)
   for(let k=0;k<3;k++){const a=pi/2+k*2*pi/3,c=Math.cos(a),d=Math.sin(a);s.grid((t,q)=>{const l=.035+.225*q,w=(t-.5)*(.050+.085*Math.sin(Math.min(1,q*1.12)*pi*.78));return M(c*l-d*w,y+d*l+c*w,z+.02+(t-.5)*(.085-.045*q))},3,6,bronze,K.metal)}
   for(const x of [-.37,.37])s.plate([[1.40,.22],[1.80,.22],[1.98,1.30],[1.45,1.28]],.055,(b,h,w)=>M(x+w,h,b),navyBlue,K.gloss)
   s.box(-.52,.52,0,.22,2.16,2.54,[.02,.02,.024],K.gloss,M);s.prism([[-.51,2.36],[.51,2.36],[.51,2.53],[-.51,2.53]],.22,.235,[.02,.02,.024],K.gloss,[.02,.02,.024],K.gloss,M);s.face([M(.51,.225,2.53),M(-.51,.225,2.53),M(-.51,.385,2.39),M(.51,.385,2.39)],[.02,.02,.024],K.gloss);for(const x of [-.51,.51])s.face([M(x,.225,2.53),M(x,.385,2.39),M(x,.225,2.36)],[.02,.02,.024],K.gloss);s.face([M(-.51,.225,2.36),M(.51,.225,2.36),M(.51,.385,2.39),M(-.51,.385,2.39)],[.02,.02,.024],K.gloss);p.sheet([M(.50,.232,2.532),M(-.50,.232,2.532),M(-.50,.380,2.402),M(.50,.380,2.402)],rect['銘板'],[1.3,1.3,1.3])
  }
  for(const side of [-1,1]){const R=rect['船名'],z0=-1.5,z1=.62,o=t=>{const z=side>0?z0+(z1-z0)*t:z1+(z0-z1)*t;return [z,side*(beam(z)*.985+.012)]};p.grid((x,t)=>{const [z,w]=o(x);return M(w*(1-.10*(1-t)),deck(z)-.30+.19*t,z)},8,1,[1.3,1.3,1.3],0,(x,t)=>[R[0]+(R[2]-R[0])*x,R[1]+(R[3]-R[1])*t])}
  // 立ち位置と足元の機器。
  for(const [k,x,y] of [[1,772,121],[2,770.4,112.6],[3,770.4,104.4],[4,771.6,96.6]]){const [u,v]=at(x,y),r=rect['立ち位置'+k];p.sheet([[u-.36,F+.007,v-.52],[u-.36,F+.007,v+.52],[u+.36,F+.007,v+.52],[u+.36,F+.007,v-.52]],r,[1.05,1.05,1.05])}
  for(const [x,z] of [[.75,-1.6],[.82,.3],[-.75,-1.2],[-.80,1.0]])s.box(x-.12,x+.12,0,.24,z-.14,z+.14,[.025,.025,.03],K.gloss,M);spots.push([at(787,111),2.4,1.0],[at(772,110),2.2,.55])
 }

 // ⑩ カナデビア。黒い鏡に囲まれ、三角の鏡片と光の線で組んだ木。
 function worldTree(){
  const x0=819,x1=849.6,y0=90,y1=125.6,top=5.3,dark=[.018,.019,.023],A=at(x0,y0),B=at(x1,y0),C=at(x1,y1),D=at(x0,y1)
  s.wall(A,B,F,top,dark,K.black);s.wall([B[0],B[1]],[C[0],at(0,121.4)[1]],F,top,dark,K.black);s.bar([B[0]+.18,B[1]],[B[0]+.18,at(0,121.4)[1]],F,top+.1,.34,[.70,.70,.71],K.gloss)
  s.flat([A,B,C,D],top,dark,K.black);s.flat([A,B,C,D],F+.004,[.030,.032,.038],K.flow)
  for(let i=1;i<4;i++){const u=A[0]+(B[0]-A[0])*i/4;s.box(u-.004,u+.004,F,top,A[1],A[1]+.006,[.004,.004,.005]);}
  // 白い縁取りの門。角を落とした枠。
  const rim=(P,w)=>{const h=[[0,0],[0,3.05],[.95,top-.05],[w-.95,top-.05],[w,3.05],[w,0]];for(let i=1;i<h.length;i++){const a=P(...h[i-1]),b=P(...h[i]);s.rod(a,b,.115,[.80,.80,.80],K.gloss,4)}};rim((t,h)=>[D[0]+t,F+h,D[1]],C[0]-D[0]);rim((t,h)=>[D[0],F+h,A[1]+t],D[1]-A[1])
  const n=along(A,B);p.board(n.at(.5,.02),n.at(4.9,.02),2.86,3.66,rect['世界樹'],[1.5,1.42,1.25],2);p.board([B[0]-.02,A[1]+1.4],[B[0]-.02,A[1]+4.1],3.92,4.46,rect['奏'],[1.5,1.42,1.25],2);screens.push([n.at(.5,.05),n.at(4.9,.05),.5,[1.0,.94,.80]])
  // 台：四角を45度回した黒い鏡面の箱。南面に小さな映像。
  const box=ats([[831,106.4],[837.6,113],[831,119.6],[824.4,113]]),m=at(831,113);s.prism(box,F,2.25,[.030,.031,.036],K.chrome,[.02,.02,.024]);for(let i=0;i<4;i++){const a=box[i];s.rod([a[0],F,a[1]],[a[0],2.25,a[1]],.012,[.16,.16,.17],K.metal,4)}
  {const q=along(box[2],box[3]);p.board(q.at(.35,-.012),q.at(1.25,-.012),1.25,2.0,rect['星水'],[.7,.9,.85],2)}
  // 幹から天井へ広がる三角の網。
  const rnd=seeded(63),rows=[[2.27,.62,8],[2.78,.74,8],[3.30,.66,9],[3.85,.98,10],[4.40,1.55,12],[4.88,2.15,13],[5.24,2.72,14]].map(([y,r,c],i)=>Array.from({length:c},(_,j)=>{const a=(j+.5*(i%2))/c*2*pi+(rnd()-.5)*.24,w=r*(1+(rnd()-.5)*.30);return [m[0]+w*Math.cos(a),Math.min(5.27,y+(rnd()-.5)*.26),m[1]+w*Math.sin(a),a]}))
  const edges=new Set(),edge=(a,b)=>{const k=[a,b].map(q=>q.map(x=>x.toFixed(2)).join()).sort().join('|');if(edges.has(k))return;edges.add(k);s.rod(a,b,.013,rnd()<.62?[1.9,1.82,1.62]:[.10,.10,.11],rnd()<.62?K.glow:K.metal,4,.013,false)}
  const tri=(a,b,c)=>{const e=[a,b,c].map(q=>q.slice(0,3));edge(e[0],e[1]);edge(e[1],e[2]);edge(e[2],e[0]);if(rnd()<.80){const g=e[0].map((_,i)=>(e[0][i]+e[1][i]+e[2][i])/3);s.face(e.map(q=>q.map((x,i)=>g[i]+(x-g[i])*.86)),mul([.30,.31,.34],.6+.8*rnd()),K.chrome)}}
  for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];let j=0,k=0;while(j<a.length||k<b.length){const A0=a[j%a.length],B0=b[k%b.length];if(k/b.length<j/a.length||j>=a.length){tri(A0,B0,b[(k+1)%b.length]);k++}else{tri(A0,B0,a[(j+1)%a.length]);j++}}}
  const lamps=[];for(const [x,y] of [[823,95],[832,94],[843,96],[845,108],[823,107],[842,121],[828,123]])lamps.push(at(x,y));for(const [u,v] of lamps){s.disc([u,v],.10,top-.02,[2.3,2.2,1.9],K.glow,14);s.disc([u,v],.15,top-.012,[.05,.05,.055],K.metal,14);spots.push([[u,v],1.3,.32])}spots.push([m,2.6,.42,[.95,.90,.80]])
 }

 // ⑨ 日本特殊陶業。白い舞台、帯状の画面、輪の模様、三つの円卓、画面を巻いた円柱。
 function niterra(){
  const x0=853.8,x1=921.4,back=at(0,92.6)[1],edge=at(0,107.6)[1],l=at(x0,0)[0],r=at(x1,0)[0],pale=[1.12,1.125,1.14]
  s.box(l,r,F,1.03,back,edge,pale,K.gloss);s.box(l,r,1.03,1.045,back,edge,[.86,.865,.87],K.gloss);s.box(l,r,3.12,5.05,back,back+.62,pale,K.gloss);s.wall([l+.02,edge],[l+.02,back],1.045,5.05,pale,K.gloss);s.box(l-.06,l+.10,F,5.05,back,at(0,122.4)[1],pale,K.gloss)
  p.board([l+.62,back+.02],[r-1.5,back+.02],1.06,3.08,rect['海中'],[1,1,1],2);s.wall([r-1.5,back+.02],[r,back+.5],1.045,3.12,pale);s.box(l+.06,l+.62,1.045,3.12,back,back+.04,ink);screens.push([[l+.6,edge-.05],[r-1.5,edge-.05],2.0,[.16,.46,.66]])
  p.board([l+4.35,back+.635],[l+6.75,back+.635],3.52,4.78,rect['日特'],[1.6,1.55,1.35],2);spots.push([[l+5.5,back+1.5],1.4,.5])
  // 画面の前に据えた三つの装置の模型。正面の写真から大きさと形を起こした。奥行きは不明で、薄く見積もる。
  {
   const b0=l+.62,wide=r-1.5-b0,put=(t,y)=>place(b0+wide*t,back+.03,[0,1],y),grey=[.66,.645,.67],dark=[.05,.05,.055],lilac=[1.30,1.22,1.46],pink=[1.15,.10,1.25]
   // 中：六角の屋根を三段に重ね、桃色の穴と斜めの帯が光る。
   {
    const M=put(.445,1.90),R=[[0,-.470],[.17,-.325],[.315,-.135],[.216,-.025],[.315,.110],[.216,.220],[.315,.320],[.232,.467],[.05,.475]],P=(i,k)=>{const a=k*pi/3,[q,y]=R[i];return [q*Math.cos(a),y,.20+q*.62*Math.sin(a)]},at3=(A,B,C,D,x,t)=>A.map((_,j)=>(A[j]*(1-x)+B[j]*x)*(1-t)+(D[j]*(1-x)+C[j]*x)*t)
    for(let i=1;i<R.length;i++)for(let k=0;k<6;k++){const f=[P(i-1,k),P(i-1,k+1),P(i,k+1),P(i,k)].filter((q,j,a)=>a.findIndex(o=>Math.hypot(o[0]-q[0],o[1]-q[1],o[2]-q[2])<1e-6)===j);if(f.length>2)s.face(f.map(q=>M(...q)),mul(lilac,i%2?.86:1),K.gloss)
     if(k<3&&i>1&&i<8){const [A,B,C,D]=[P(i-1,k),P(i-1,k+1),P(i,k+1),P(i,k)],mid=k===1,hole=(x,t,w,h)=>s.face(Array.from({length:9},(_,j)=>{const g=j/9*2*pi,q=at3(A,B,C,D,x+w*Math.cos(g),t+h*Math.sin(g));return M(q[0]*1.012,q[1],.20+(q[2]-.20)*1.03)}),pink,K.glow)
      if(!(mid&&i>2&&i<7))for(const x of [.27,.73])hole(x,.5,.13,.26)
      if(mid&&i>2&&i<7){const e=t=>.12+.62*(i-3+t)/4,q=[[e(0),0],[e(0)+.24,0],[e(1)+.24,1],[e(1),1]].map(([x,t])=>at3(A,B,C,D,x,t));s.face(q.map(q=>M(q[0]*1.01,q[1],.20+(q[2]-.20)*1.035)),pink,K.glow)}}}
    for(const [x,h] of [[-.05,.125],[0,.155],[.05,.115]])s.rod(M(x,.46,.20),M(x*1.25,.47+h,.20),.034,lilac,K.gloss,5,.004);for(const x of [-.13,.13])s.box(x-.032,x+.032,-.45,-.30,.02,.12,dark,K.gloss,M)
   }
   // 西：丸みのある三角の窓に横桟が並ぶ灰色の箱。
   {
    const M=put(.088,2.22);s.box(-.375,.375,-.35,.35,.02,.17,grey,K.gloss,M);s.box(-.168,-.160,-.35,.35,.17,.174,[.12,.12,.13],0,M);const o=e=>Array.from({length:30},(_,i)=>{const a=i/30*2*pi,q=(.232+e)*(1+.075*Math.cos(3*a+pi));return [.085+q*Math.cos(a),q*Math.sin(a)]});s.plate(o(.026),.02,(x,y,w)=>M(x,y,.176+w),[.03,.03,.034],K.gloss);s.plate(o(0),.012,(x,y,w)=>M(x,y,.190+w),[.36,.33,.35],K.gloss)
    for(let i=0;i<11;i++){const y=-.195+i*.039,L=o(-.006),x=[];L.forEach(([a,b],j)=>{const [c,d]=L[(j+1)%30];if(b>y!==d>y)x.push(a+(c-a)*(y-b)/(d-b))});if(x.length>1)s.box(Math.min(...x),Math.max(...x),y-.010,y+.010,.197,.212,[.92,.88,.90],K.matte,M)}
    for(const x of [.17,-.15])s.box(x-.05,x+.05,.35,.48,.05,.13,dark,K.gloss,M);s.box(.0,.12,-.50,-.35,.05,.13,dark,K.gloss,M)
   }
   // 東：灰色の塊を互い違いに積み、間に黄色い横線が光る。
   {
    const M=put(.922,2.24);for(const [x,y,w,h] of [[.17,.25,.25,.33],[-.19,.31,.20,.25],[.17,-.13,.25,.30],[-.17,-.06,.22,.27],[.0,-.38,.18,.12]])s.box(x-w/2,x+w/2,y-h/2,y+h/2,.04,.18,grey,K.gloss,M);s.box(-.06,.06,-.36,.44,.02,.10,dark,K.gloss,M);for(let i=0;i<8;i++){const y=-.30+i*.088,o=i%2?.05:-.05;s.box(o-.17,o+.17,y-.011,y+.011,.182,.194,[1.6,1.45,.18],K.glow,M)}
   }
  }
  // 灰色の輪。壁の面から僅かに起こす。
  const arc=(cx,cy,R,w,a,b,z)=>{const n=30;for(let i=0;i<n;i++){const t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;s.face([[cx+R*Math.cos(t),cy+R*Math.sin(t),z],[cx+R*Math.cos(u),cy+R*Math.sin(u),z],[cx+(R-w)*Math.cos(u),cy+(R-w)*Math.sin(u),z],[cx+(R-w)*Math.cos(t),cy+(R-w)*Math.sin(t),z]],[.74,.75,.77])}},z=back+.628
  arc(r-2.5,3.13,1.55,.24,.02,pi-.02,z);arc(r-2.5,3.13,1.02,.20,.02,pi-.02,z);arc(l+1.5,5.0,1.45,.24,pi+.1,2*pi-.1,z);arc(l+9.0,5.0,1.0,.2,pi+.1,2*pi-.1,z)
  for(const u of [l+1.2,r-2.6]){s.box(u,u+.66,.26,.72,edge+.002,edge+.012,[.34,.35,.37],0);for(let i=0;i<9;i++)s.box(u+.03+i*.07,u+.055+i*.07,.28,.70,edge+.013,edge+.018,[.62,.63,.65])}
  // 舞台前の明るい床と円卓。
  s.flat(ats([[854,107.7],[934,107.7],[934,127],[854,127]]),F+.003,[.60,.60,.635],K.floor)
  for(const [x,y,R,h] of [[889.6,112.4,.44,.80],[897.4,112.6,.42,.92],[893,108.9,.36,1.08]]){const P=place(...at(x,y));s.lathe(P,[[R*.86,0],[R*.88,.05],[R,h-.05],[R,h]],[.84,.845,.85],K.gloss,28);s.lathe(P,[[R,h],[R*.93,h+.012],[R*.90,h+.012]],[.80,.80,.80],K.gloss,28);s.lathe(P,[[R*.90,h+.010],[0,h+.010]],[.07,.10,.13],K.gloss,28);s.lathe(P,[[R*.52,h+.012],[R*.50,h+.014],[R*.42,h+.011]],[.55,.60,.64],K.metal,24);g.lathe(P,[[R*.92,h+.03],[0,h+.03]],[.55,.70,.78],[0,.10],24)}
  {const c=at(893,111.8),n=30,ring=Array.from({length:n+1},(_,i)=>{const a=i/n*2*pi;return [c[0]+1.42*Math.cos(a),F+.42,c[1]+1.0*Math.sin(a)]});s.pipe(ring,.024,[.88,.88,.89],K.gloss,6);for(let i=0;i<8;i++){const q=ring[Math.floor((i+.5)*n/8)];s.rod([q[0],F,q[2]],q,.02,[.88,.88,.89],K.gloss,6)}}
  // 円柱と湾曲画面。
  const O=at(925.4,107),R=1.13,cyl=(rad,y0,y1,a,b,k)=>(x,t)=>{const g=a+(b-a)*x;return [O[0]+rad*Math.cos(g),y0+(y1-y0)*t,O[1]+rad*Math.sin(g)]};s.grid(cyl(R,F,5.05,0,2*pi),40,1,pale,K.gloss,null,true)
  // 南西から見て左が西側。
  const a0=pi*.98,a1=pi*.34,k=rect['柱画面'];p.grid(cyl(R+.02,2.12,3.92,a0,a1),22,1,[1,1,1],0,(x,t)=>[2+k[0]+(k[2]-k[0])*x,k[1]+(k[3]-k[1])*t]);const w=rect['循環'];p.grid(cyl(R+.012,1.42,2.02,a0-.10,a1+.10),18,1,[1.15,1.15,1.15],0,(x,t)=>[w[0]+(w[2]-w[0])*x,w[1]+(w[3]-w[1])*t])
  screens.push([[O[0]-1.2,O[1]+.35],[O[0]-.2,O[1]+1.25],1.7,[.10,.40,.74]]);s.box(at(921,0)[0],at(934.4,0)[0],F,5.05,back,at(0,100)[1],pale,K.gloss)
  spots.push([at(880,116),3.2,1.05],[at(905,118),3.0,1.0],[at(893,111),1.6,.6],[at(872,98),3.0,.75],[at(898,98),3.0,.75],[at(860,112),2.2,.5]);for(let i=0;i<7;i++){const q=at(860+9*i,109);s.orb([q[0],5.35,q[1]],.09,[1.15,.62,.95],K.glow,9)}
 }

 // ⑪ IHI。斜めの正面に、水と炎の立方体の門。奥に暗い映写の部屋。
 function ihi(){
  const A=at(934.4,117.6),B=at(964.6,127.6),q=along(A,B),d0=1.78,d1=3.32,top=5.0,h=2.5
  p.board(q.at(0,.02),q.at(d0,.02),F,top,rect['星水'],[.9,.9,.9],2);p.board(q.at(d1,.02),q.at(q.l,.02),F,top,rect['炎'],[.95,.95,.95],2)
  {const r=rect['星水'],m=r[1]+(r[3]-r[1])*.52;p.board(q.at(d0,.02),q.at(d1,.02),h,top,[r[0],m,r[2],r[3]],[.9,.9,.9],2)}
  s.bar(q.at(0,-.09),q.at(d0,-.09),F,top+.03,.16,ink);s.bar(q.at(d1,-.09),q.at(q.l,-.09),F,top+.03,.16,ink);s.bar(q.at(d0,-.09),q.at(d1,-.09),h,top+.03,.16,ink)
  // 手前へ突き出た枠：左と上は水、右は炎。
  const o0=.05,o1=.62,box=(m,n,y0,y1,r)=>{const a=q.at(m,o1),b=q.at(n,o1),c=q.at(m,o0),e=q.at(n,o0);p.board(a,b,y0,y1,rect[r],[1,1,1],2);p.board(c,a,y0,y1,rect[r],[.85,.85,.85],2);p.board(b,e,y0,y1,rect[r],[.85,.85,.85],2);for(const y of [y0,y1])p.sheet([[a[0],y,a[1]],[b[0],y,b[1]],[e[0],y,e[1]],[c[0],y,c[1]]],rect[r],[.9,.9,.9],2)}
  box(d0-.52,d0-.02,F+.95,h+1.02,'水');box(d0-.02,d1+.02,h+.10,h+1.02,'水');box(d1+.02,d1+.56,F,h+1.02,'炎')
  s.bar(q.at(d0,.34),q.at(d0+.16,.34),F,h+.10,.5,ink);s.bar(q.at(d1-.16,.34),q.at(d1,.34),F,h+.10,.5,ink);s.bar(q.at(d0,.34),q.at(d1,.34),h-.32,h+.10,.5,ink);p.board(q.at(d0+.44,.605),q.at(d1-.44,.605),h-.26,h+.03,rect['IHI'],[1.6,1.5,1.35],2)
  screens.push([q.at(d1,.7),q.at(q.l,.7),3.6,[1.05,.42,.10]],[q.at(0,.7),q.at(d0,.7),3.6,[.10,.22,.46]])
  // 内部の部屋。
  const a=at(934.6,83.4),b=at(964.4,83.4),room=[a,b,B,A];s.flat(room,F+.004,[.055,.055,.065],K.wool);s.lid(room,4.6,[.012,.012,.016]);s.shell(a,b,4.6,[.085,.087,.10]);s.shell(b,B,4.6,[.085,.087,.10]);s.shell(a,A,4.6,[.085,.087,.10]);for(const [m,n] of [[0,d0],[d1,q.l]])s.shell(q.at(m,-.19),q.at(n,-.19),4.6,[.06,.062,.072])
  s.shell(q.at(d0,-.19),q.at(d1,-.19),4.6,[.06,.062,.072],0,h);p.board([a[0]+.12,a[1]+.03],[b[0]-.05,b[1]+.03],.85,3.35,rect['影窓'],[.95,.95,.95],2);p.board([a[0]+.03,at(0,112)[1]],[a[0]+.03,at(0,92)[1]],1.1,1.78,rect['明るくする'],[1,1,1],2)
  for(const y of [103.2,106.6,110,113.4])for(const [m,n] of [[941.4,946.6],[949.6,956.6]]){const c=at(m,y),e=at(n,y);s.box(c[0],e[0],F,.42,c[1]-.17,c[1]+.17,[.05,.05,.058],K.wool)}
  lights(room,{screens:[[[a[0],a[1]+.1],[b[0],b[1]+.1],2.3,[.62,.55,.40]]],spots:[[at(950,108),3,.03]]})
 }
}
