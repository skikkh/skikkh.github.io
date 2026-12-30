// S16-1 壁の絵、看板、表示、皿や人形の絵付け。写真で読めた文字だけを書き、読めない行は長さと密度だけを線で置く。
// 値は [幅px, 高さpx, 描く関数, 画布での倍率]
const {PI,sin,cos,max,min}=Math
const JP='"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif',EN='Montserrat,"Avenir Next","Helvetica Neue",Arial,sans-serif'
const red='#d6283b',yellow='#f0bf2c',teal='#3f9f86',coral='#df4a55',ink='#33363a',line='#4a4c50'
const fill=(c,w,h,k)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
function say(c,s,x,y,px,k=ink,{bold=600,align='left',font=JP,wide}={}){c.fillStyle=k;c.font=`${bold} ${px}px ${font}`;c.textAlign=align;c.textBaseline='middle';wide?c.fillText(s,x,y,wide):c.fillText(s,x,y)}
// 読めない小さな字の行
function rows(c,x,y,w,n,gap,k='#6d6f72',h=2){c.fillStyle=k;for(let i=0;i<n;i++)c.fillRect(x,y+i*gap,w*(i===n-1?.62:.93+.07*((i*7)%3)/2),h)}
// しずく形。丸い頭 (x,y,r) から angle の向きへ尖る。
function drop(c,x,y,r,angle,len,k,bend=.25){
 c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=k;c.beginPath();c.arc(0,0,r,PI*.42,PI*1.58);const a=[r*cos(PI*1.58),r*sin(PI*1.58)]
 c.bezierCurveTo(r*.95,-r*1.0,len*.62,-r*(.35+bend),len,-r*bend*1.6);c.bezierCurveTo(len*.66,r*.35,r*.9,r*.95,r*cos(PI*.42),r*sin(PI*.42));c.closePath();c.fill();c.restore()
}
const oval=(c,x,y,a,b,k,t=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fill()}
const ring=(c,x,y,a,b,k,w=2,t=0,s=0,e=2*PI)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(x,y,a,b,t,s,e);c.stroke()}
function curve(c,p,k=line,w=2,close){c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const [x,y]=p[i],[u,v]=p[i+1];c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)}c.lineTo(...p[p.length-1]);if(close)c.closePath();c.stroke()}
const arc=(c,s,x,y,r,a,px,k,o={})=>{const step=a/(s.length-1);[...s].forEach((t,i)=>{const e=-a/2+step*i;c.save();c.translate(x-r*sin(-e),y+r*cos(e));c.rotate(-e);say(c,t,0,0,px,k,{align:'center',...o});c.restore()})}
// 手書き風の店名と、下の結び目の飾り
function logo(c,x,y,s,k='#fff',sub=true){
 c.save();c.translate(x,y);c.scale(s/100,s/100);const p=(q,w=5.4)=>curve(c,q,k,w)
 p([[2,31],[8,8],[10,7],[17,27],[19,27],[28,6],[30,8],[34,31]]);p([[41,13],[41.5,22],[42,31]]);p([[60,2],[53,1],[50,8],[53,16],[58,23],[56,32],[49,33],[47,30]])
 p([[67,8],[67,20],[67,32]]);p([[80,9],[73,17],[68,20],[76,24],[84,36],[88,44]]);p([[97,17],[90,14],[85,21],[88,30],[94,29],[97,22],[97,15],[97,26],[99,31]])
 p([[88,44],[76,48],[62,43],[48,38],[28,33],[8,35],[1,42],[8,51],[24,51],[42,46],[60,39],[80,34],[98,38],[101,46],[92,53],[72,53],[60,50]],4.6)
 c.restore()
 if(sub)arc(c,'KITCHEN & BAR',x+s*.5,y-s*.62,s*1.36,.74,s*.082,k,{font:EN,bold:600})
}
function qr(c,x,y,s,k='#273043'){c.fillStyle='#fff';c.fillRect(x,y,s,s);c.fillStyle=k;const n=17,d=s/(n+2);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const f=(a,b)=>i>=a&&i<a+5&&j>=b&&j<b+5,e=f(0,0)?[0,0]:f(12,0)?[12,0]:f(0,12)?[0,12]:null;const on=e?(max(Math.abs(i-e[0]-2),Math.abs(j-e[1]-2))!==1):((i*7+j*13+i*j*3)%5<2);if(on)c.fillRect(x+(i+1)*d,y+(j+1)*d,d+.3,d+.3)}}
function wheel(c,x,y,s,k){c.strokeStyle=c.fillStyle=k;c.lineWidth=s*.09;c.lineCap='round';c.beginPath();c.arc(x+s*.02,y+s*.12,s*.27,-.3,PI*1.18);c.stroke();oval(c,x-s*.08,y-s*.40,s*.075,s*.075,k);c.beginPath();c.moveTo(x-s*.07,y-s*.26);c.lineTo(x-s*.04,y+.06*s);c.lineTo(x+s*.2,y+.06*s);c.lineTo(x+s*.30,y+s*.34);c.stroke();c.beginPath();c.moveTo(x-.06*s,y-.11*s);c.lineTo(x+.15*s,y-.11*s);c.stroke()}
const person=(c,x,y,s,k,skirt)=>{oval(c,x,y-s*.40,s*.09,s*.09,k);c.fillStyle=k;c.beginPath();skirt?(c.moveTo(x-s*.09,y-s*.27),c.lineTo(x+s*.09,y-s*.27),c.lineTo(x+s*.20,y+s*.12),c.lineTo(x-s*.20,y+s*.12)):c.rect(x-s*.14,y-s*.27,s*.28,s*.38);c.fill();for(const d of [-1,1])c.fillRect(x+d*s*.065-s*.045,y+s*.05,s*.09,s*.40)}
const arrow=(c,x,y,r,left,k,bg)=>{oval(c,x,y,r,r,k);c.save();c.translate(x,y);if(!left)c.scale(-1,1);c.fillStyle=bg;c.beginPath();c.moveTo(-r*.66,0);c.lineTo(-r*.02,-r*.56);c.lineTo(-r*.02,-r*.23);c.lineTo(r*.58,-r*.23);c.lineTo(r*.58,r*.23);c.lineTo(-r*.02,r*.23);c.lineTo(-r*.02,r*.56);c.closePath();c.fill();c.restore()}
// 木の板の地
function wood(c,w,h,k='#dcb981'){fill(c,w,h,k);let s=9;for(let y=0;y<h;y+=h/7){s=(s*37)%101;c.fillStyle=`rgba(${s%2?'120,80,30':'255,240,205'},${.05+s/1400})`;c.fillRect(0,y,w,h/7)}c.strokeStyle='rgba(130,90,40,.13)';c.lineWidth=1;for(let y=2;y<h;y+=5){c.beginPath();c.moveTo(0,y+(y*7)%3);c.lineTo(w,y+(y*5)%4);c.stroke()}}
// 来館者の案内役ミシュカ。帽子、口ひげ、赤い服。
function miska(c,x,y,s,wave=true){
 c.save();c.translate(x,y);c.scale(s,s);const o='#3a2422'
 c.lineWidth=2.4;c.strokeStyle=o;c.lineJoin='round'
 const shape=(k,f)=>{c.fillStyle=k;c.beginPath();f();c.closePath();c.fill();c.stroke()}
 shape('#c22a3d',()=>{c.moveTo(-28,-2);c.bezierCurveTo(-44,24,-42,70,-34,84);c.lineTo(36,84);c.bezierCurveTo(44,60,42,24,28,-2)})
 shape('#2a2326',()=>{c.moveTo(-24,84);c.lineTo(-24,98);c.lineTo(-3,98);c.lineTo(0,86);c.lineTo(4,98);c.lineTo(26,98);c.lineTo(26,84)})
 if(wave){shape('#c22a3d',()=>{c.moveTo(26,6);c.bezierCurveTo(48,12,54,-14,52,-38);c.lineTo(68,-38);c.bezierCurveTo(74,-4,62,34,34,34)});shape('#f1c9a0',()=>{c.ellipse(60,-48,10,12,.2,0,2*PI)});curve(c,[[74,-66],[80,-72]],o,2.4);curve(c,[[80,-56],[89,-58]],o,2.4);curve(c,[[64,-70],[65,-79]],o,2.4)}
 else shape('#c22a3d',()=>{c.moveTo(28,4);c.bezierCurveTo(52,20,54,48,46,62);c.lineTo(34,58)})
 shape('#c22a3d',()=>{c.moveTo(-28,4);c.bezierCurveTo(-52,20,-54,48,-46,62);c.lineTo(-34,58)})
 shape('#f1c9a0',()=>{c.ellipse(0,-26,29,31,0,0,2*PI)})
 shape('#4b2a22',()=>{c.moveTo(-29,-32);c.bezierCurveTo(-34,-14,-26,-4,-24,-2);c.lineTo(-21,-30)});shape('#4b2a22',()=>{c.moveTo(29,-32);c.bezierCurveTo(34,-14,26,-4,24,-2);c.lineTo(21,-30)})
 shape('#c22a3d',()=>{c.moveTo(-31,-42);c.bezierCurveTo(-46,-74,-14,-84,0,-76);c.bezierCurveTo(16,-86,46,-72,31,-42);c.quadraticCurveTo(0,-52,-31,-42)});shape('#e6b23a',()=>{c.moveTo(-31,-42);c.quadraticCurveTo(0,-54,31,-42);c.lineTo(30,-35);c.quadraticCurveTo(0,-46,-30,-35)})
 for(const e of [-11,11]){oval(c,e,-28,5.6,7.4,'#fff');oval(c,e+1,-27,3.6,5.4,'#241a18')}
 oval(c,0,-18,4,3,'#e2a37e');c.fillStyle='#2f1d1a';c.beginPath();c.moveTo(0,-13);c.bezierCurveTo(8,-19,20,-13,26,-19);c.bezierCurveTo(22,-3,8,-5,0,-9);c.bezierCurveTo(-8,-5,-22,-3,-26,-19);c.bezierCurveTo(-20,-13,-8,-19,0,-13);c.fill()
 for(const e of [-19,19])oval(c,e,-14,4.5,3.4,'rgba(222,90,90,.55)')
 c.fillStyle='#e6b23a';c.fillRect(-36,42,74,8);c.strokeRect(-36,42,74,8);for(const y of [12,27,62])oval(c,1,y,3.6,3.6,'#e6b23a')
 c.restore()
}
const petal=(c,x,y,a,l,w,k)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=k;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,-w,l*.8,-w,l,0);c.bezierCurveTo(l*.8,w*.7,l*.3,w*.6,0,0);c.fill();c.restore()}
const crest=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);oval(c,-6,-3,9,8,'#cf2f42');petal(c,-10,-2,.7,17,6,'#cf2f42');oval(c,6,0,9,7,'#3f9f86');petal(c,9,-2,2.2,16,6,'#3f9f86');c.restore()}
const pack=(...e)=>e
export const art={
 sign:pack(330,400,(c,w,h)=>{fill(c,w,h,'#2f3135');logo(c,68,72,194);say(c,'ミシュカ',w/2,284,46,'#fff',{align:'center',bold:700});arc(c,'キッチン&バー',w/2,-330,662,.215,24,'#fff',{bold:700})}),
 liftSign:pack(200,500,(c,w,h)=>{wood(c,w,h);const k='#22252a';arrow(c,w/2,76,45,true,k,'#dcb981');c.strokeStyle=k;c.lineWidth=7;c.beginPath();c.roundRect(w/2-39,150,78,92,12);c.stroke();person(c,w/2-14,204,52,k);for(const [y,d]of [[178,-1],[206,1]]){c.fillStyle=k;c.beginPath();c.moveTo(w/2+18,y+d*11);c.lineTo(w/2+29,y-d*8);c.lineTo(w/2+7,y-d*8);c.fill()}
  c.strokeStyle=k;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(w/2-18,300);c.lineTo(w/2-18,364);c.moveTo(w/2+20,274);c.lineTo(w/2+20,364);c.stroke();c.lineWidth=5;for(const d of [-11,0,11]){c.beginPath();c.moveTo(w/2-18+d,272);c.lineTo(w/2-18+d,294);c.stroke()}c.beginPath();c.arc(w/2-18,294,11,0,PI);c.stroke();petal(c,w/2+16,320,-PI/2,50,14,k)
  say(c,'Elevator',26,398,15,k,{font:EN});say(c,'エレベーター',26,416,11,k);say(c,'Miska Kitchen & Bar',26,444,15,k,{font:EN,wide:150});say(c,'ミシュカ キッチン&バー',26,463,11.5,k)}),
 hours:pack(300,420,(c,w,h)=>{hours(c,w,h);c.fillStyle='#d9b79c';c.beginPath();c.roundRect(24,216,w-48,150,10);c.fill();c.save();c.clip();c.fillStyle='#efd9c8';c.fillRect(24,216,w-48,62);c.fillStyle='#c79a77';c.fillRect(24,300,w-48,80);for(const [x,y,r]of [[92,326,30],[158,312,26],[218,322,30]]){oval(c,x,y,r,r*.42,'#f4f0ea');oval(c,x,y-3,r*.55,r*.22,'#a7683c')}c.fillStyle='#26301f';c.fillRect(204,232,15,62);oval(c,142,268,10,14,'#efe6d6');c.fillStyle='#22252a';c.fillRect(134,246,16,14);c.restore();arrow(c,w/2,388,11,false,'#f2f4ee','#2f6f66');rows(c,w/2-12,406,24,1,4,'#dfe8e2',5)}),
 hoursSmall:pack(120,164,(c,w,h)=>{c.save();c.scale(w/300,w/300);hours(c,300,410);c.restore();c.fillStyle='#d9b79c';c.fillRect(10,88,w-20,62)}),
 intercom:pack(56,84,(c,w,h)=>{fill(c,w,h,'#c9cbca');c.fillStyle='#34373b';c.fillRect(12,12,32,22);oval(c,28,60,8,8,'#6b6e70');oval(c,28,60,5,5,'#dfe1e0')}),
 floors1:pack(170,216,(c,w,h)=>floors(c,w,h,2)),floors2:pack(170,216,(c,w,h)=>floors(c,w,h,1)),
 // 上に一般用の上下、水色の車いす印の下に車いす用の上下（写真 洪実04）。地上は上りだけ。
 call2:pack(52,280,(c,w,h)=>calls(c,w,h,[[112,1],[146,-1],[218,1],[254,-1]])),call1:pack(52,280,(c,w,h)=>calls(c,w,h,[[128,1],[234,1]])),
 at1:pack(52,56,(c,w,h)=>{fill(c,w,h,'#120d0c');say(c,'1',w/2,h/2,34,'#ff5a35',{align:'center',font:EN})}),at2:pack(52,56,(c,w,h)=>{fill(c,w,h,'#120d0c');say(c,'2',w/2,h/2,34,'#ff5a35',{align:'center',font:EN})}),
 braille:pack(90,40,(c,w,h)=>{fill(c,w,h,'#55534e');for(let i=0;i<22;i++)oval(c,10+(i%11)*7,13+((i/11)|0)*9,1.7,1.7,'#8f8c84')}),
 chair:pack(64,64,(c,w,h)=>{fill(c,w,h,'#2c74b8');wheel(c,w/2,h/2,50,'#fff')}),
 monitor:pack(300,520,(c,w,h)=>{fill(c,w,h,'#2f7d58');c.save();c.globalAlpha=.55;for(let i=0;i<9;i++)petal(c,w*.72,h*.42,i*PI*2/9,170,34,'#25694a');for(let i=0;i<6;i++)petal(c,30,h*.9,-1.7+i*.35,150,22,'#25694a');c.restore();say(c,'MENU / メニュー',w/2,30,21,'#fff',{align:'center'});c.fillStyle='#fbfaf7';c.beginPath();c.roundRect(38,56,w-76,400,6);c.fill();
  for(const [y,k,m]of [[66,'#c65a2c','#e8b36a'],[262,'#d8c24a','#6c8d3a']]){c.fillStyle='#74777e';c.fillRect(46,y,w-92,142);oval(c,w/2,y+78,86,44,'#f3f2ef');oval(c,w/2,y+76,60,28,'#e4e2de');oval(c,w/2,y+68,38,18,k);oval(c,w/2-10,y+60,18,11,m);oval(c,w/2+16,y+64,13,8,'#e9e0c8');oval(c,w/2+4,y+54,8,6,'#4f7d3a');rows(c,80,y+154,w-160,1,8,'#55585c',3);rows(c,98,y+168,w-196,1,8,'#55585c',4)}
  c.fillStyle='#fff';c.beginPath();c.roundRect(w/2-46,474,92,30,4);c.fill();crest(c,w/2-30,489,.62);say(c,'HUNGARY',w/2-14,490,12,'#243a72',{font:EN,bold:800})}),
 drops:pack(300,185,(c,w,h)=>{fill(c,w,h,'#fff');drop(c,62,72,24,1.2,86,yellow,.05);drop(c,186,84,70,.86,142,red,.22);oval(c,246,62,26,26,'#eda53a')}),
 welcome:pack(300,230,(c,w,h)=>{fill(c,w,h,'#fdfcfa');say(c,'いらっしゃいませ！',w/2,34,20,ink,{align:'center',bold:700});say(c,'係の者がご案内いたしますので',w/2,64,12.5,ink,{align:'center'});say(c,'こちらでお待ちください。',w/2,83,12.5,ink,{align:'center'});say(c,'WELCOME!',w/2,110,12.5,ink,{align:'center',font:EN,bold:700});say(c,'Please wait here to be seated.',w/2,125,10,ink,{align:'center',font:EN});say(c,'Thank you.',w/2,138,7.5,ink,{align:'center',font:EN});qr(c,w/2-25,148,50);say(c,'MENU / メニュー',w/2,207,9,ink,{align:'center'});
  for(let i=0;i<4;i++)petal(c,2,228-i*6,-1.35+i*.3,92-i*9,17,[teal,red,red,teal][i]);for(const [x,s]of [[28,.20],[272,.20]]){c.save();c.translate(x,34);c.beginPath();c.arc(0,-5,17,0,2*PI);c.clip();miska(c,0,7,s*1.6,false);c.restore()}c.save();c.beginPath();c.rect(205,150,95,80);c.clip();miska(c,252,216,.62,false);c.restore()}),
 pay:pack(76,96,(c,w,h)=>{fill(c,w,h,'#f4f2ec');c.fillStyle='#2f6f66';c.fillRect(0,0,w,12);const k=['#1c3f94','#d9402f','#e89a2a','#2c74b8','#3aa35c','#6d6f72','#1f9ad6','#b2203a','#254d9c','#e0b12c','#4d8f3c','#30343a'];for(let i=0;i<12;i++){c.fillStyle='#fff';c.fillRect(6+(i%3)*22,18+((i/3)|0)*19,20,15);c.fillStyle=k[i];c.fillRect(8+(i%3)*22,22+((i/3)|0)*19,16,7)}}),
 hanging:pack(600,100,(c,w,h)=>{wood(c,w,h,'#d3aa70');const k='#24272c';arrow(c,46,h/2,31,true,k,'#d3aa70');arrow(c,w-46,h/2,31,false,k,'#d3aa70');say(c,'Miska Bar',94,36,27,k,{font:EN});say(c,'ミシュカ バー',94,68,18.5,k);say(c,'Miska Kitchen',250,36,27,k,{font:EN,wide:168});say(c,'ミシュカ キッチン',250,68,18.5,k);wheel(c,440,54,44,k);person(c,468,54,48,k);person(c,494,54,48,k,true)}),
 toilet:pack(230,96,(c,w,h)=>{wood(c,w,h,'#d3aa70');const k='#24272c';wheel(c,36,52,46,k);person(c,68,50,50,k);person(c,98,50,50,k,true);say(c,'Toilet',126,36,26,k,{font:EN});say(c,'お手洗い',126,66,19,k)}),
 menuFrame:pack(96,140,(c,w,h)=>{fill(c,w,h,'#c79a63');c.fillStyle='#f3efe6';c.fillRect(7,7,w-14,h-14);rows(c,18,24,60,14,7.5,'#77736c',2)}),
 hydrant:pack(140,44,(c,w,h)=>{fill(c,w,h,'#bf2430');say(c,'消火栓',w/2,h/2+1,27,'#fff',{align:'center',bold:700,wide:110})}),
 extinguisher:pack(34,160,(c,w,h)=>{fill(c,w,h,'#bf2430');[...'消火器'].forEach((t,i)=>say(c,t,w/2,64+i*30,23,'#fff',{align:'center',bold:700}));c.fillStyle='#fff';c.fillRect(11,14,12,26);c.fillRect(14,8,6,7)}),
 faces:pack(256,384,(c,w,h)=>{fill(c,w,h,'#a02331');for(let j=0;j<8;j++)for(let i=0;i<5;i++){const x=(i+.5+(j%2?.5:0))*w/5%w,y=(j+.5)*h/8,s=20,k=(i*3+j*5)%4;c.save();c.globalAlpha=.80;oval(c,x,y,s*.72,s,'#8b1b29');ring(c,x,y,s*.72,s,'#c65a60',1.3);for(const e of [-7,7]){ring(c,x+e,y-5,3.2,k%2?2.2:3.2,'#dc8f8c',1.3);oval(c,x+e,y-5,1.3,1.3,'#dc8f8c')}c.strokeStyle='#dc8f8c';c.lineWidth=1.4;c.beginPath();k<2?(c.moveTo(x-9,y+6),c.quadraticCurveTo(x-4,y+1,x,y+5),c.quadraticCurveTo(x+4,y+1,x+9,y+6)):(c.moveTo(x-6,y+9),c.quadraticCurveTo(x,y+(k===2?14:5),x+6,y+9));c.stroke();if(k!==1){c.fillStyle='#8b1b29';c.beginPath();c.moveTo(x-15,y-13);c.quadraticCurveTo(x,y-34,x+15,y-13);c.closePath();c.fill();c.strokeStyle='#c65a60';c.stroke()}c.restore()}}),
 miska:pack(560,348,(c,w,h)=>{
  // 左が段の上、右が扉の側。木の「1」はこの右に別に付ける。
  fill(c,w,h,'#fff');c.save();c.globalAlpha=.10;drop(c,262,92,44,1.0,170,'#8a8f94',.1);c.restore();drop(c,342,284,52,.17,206,red,-.24);miska(c,446,184,.80);say(c,'SZIA!',232,98,19,teal,{font:EN,bold:700});say(c,'こんにちは！',256,126,18,ink,{bold:700});say(c,'ハンガリーパビリオン',258,145,9,ink);say(c,'マスコットキャラクターの',258,157,9,ink);say(c,'ミシュカです。',258,169,9,ink);say(c,'HELLO!',256,194,20,ink,{font:EN,bold:700});say(c,"I'm Miska, the mascot of",256,212,9.5,ink,{font:EN});say(c,'the Hungarian Pavilion.',256,224,9.5,ink,{font:EN})
  // 線描の水差し
  c.save();c.translate(22,14);curve(c,[[72,50],[64,58],[74,68],[72,84],[54,110],[48,146],[60,186],[84,192],[108,186],[118,146],[108,110],[94,84],[94,66],[104,54],[86,48],[72,50]],line,1.8);curve(c,[[96,74],[124,72],[132,104],[112,126]],line,1.8);for(const y of [104,126,166])curve(c,[[54,y],[84,y+6],[112,y]],line,1.3);for(let i=0;i<6;i++){ring(c,60+i*9.6,146+(i%2)*4,4,6,line,1.1);oval(c,62+i*9,116,1.8,1.8,line);ring(c,64+i*8,175,3,3,line,1)}for(const [x,y,u,v]of [[62,40,54,30],[74,36,72,24],[88,36,92,25]])curve(c,[[x,y],[u,v]],line,1.8);c.restore()}),
 flower:pack(560,470,(c,w,h)=>{fill(c,w,h,'#fff');for(let i=0;i<6;i++)petal(c,166+i*4,214-i*2,-2.25+i*.27,150-Math.abs(i-2.5)*18,17,coral);petal(c,96,330,-1.42,230,24,teal);petal(c,206,356,-1.86,150,20,teal);drop(c,376,312,62,-2.05,168,yellow,.16);drop(c,452,404,50,-1.05,104,'#cf4550',.16);rows(c,262,250,58,5,10,'#5f6266',2.2);rows(c,500,344,54,4,10,'#5f6266',2.6);rows(c,500,392,50,4,9,'#5f6266',2)}),
 hussar:pack(700,500,(c,w,h)=>{fill(c,w,h,'#fff');drop(c,120,22,52,.25,140,teal,.1);drop(c,336,84,92,.62,206,teal,.22);drop(c,480,34,70,.18,190,yellow,.05);oval(c,612,112,48,52,red);say(c,'ユサール',334,140,17,red,{bold:700});say(c,'HUSSAR',338,162,16,yellow,{font:EN,bold:800});say(c,'私たちはヒーローが大好きです！',306,212,11.5,ink,{bold:700});rows(c,306,228,120,3,8,'#6d6f72',2);say(c,'WE LOVE HEROES!',306,264,15,ink,{font:EN,bold:700});rows(c,306,280,130,3,8,'#6d6f72',2);figure(c,160,120,1,false);figure(c,560,126,.98,true)}),
 olympic:pack(640,384,(c,w,h)=>{fill(c,w,h,'#fff');drop(c,28,34,32,.42,92,yellow,.1);for(let i=0;i<17;i++){const t=i*2.4,q=8.4*Math.sqrt(i);oval(c,132+q*cos(t),66+q*sin(t),6,6,yellow)}rows(c,66,110,74,5,8,'#5f6266',2.2);curve(c,[[206,70],[236,130],[262,196],[330,268]],red,6);for(let i=0;i<7;i++){const f=i/6,x=208+f*92,y=84+f*150;petal(c,x,y,2.55-f*.35,58+16*sin(f*PI),13,red);petal(c,x,y,.35+f*.5,44+16*sin(f*PI),12,red)}drop(c,372,150,46,.95,128,teal,.16);drop(c,392,120,15,.4,40,yellow,.05);rows(c,430,206,64,4,8,'#5f6266',2);oval(c,540,248,42,46,yellow);curve(c,[[520,262],[536,240],[556,250]],line,1.6);drop(c,606,168,16,1.1,46,teal,.1);drop(c,604,214,12,2.4,34,red,.1)}),
 vitamin:pack(614,414,(c,w,h)=>{fill(c,w,h,'#fff');for(let i=0;i<4;i++)petal(c,96,148,-2.0+i*.30,112-Math.abs(i-1.5)*14,17,coral);petal(c,146,214,-1.72,176,17,teal);petal(c,172,224,-1.36,150,13,teal);rows(c,122,166,52,5,8,'#5f6266',2);drop(c,356,164,72,2.42,186,yellow,.2);say(c,'ビタミンC',384,132,17,coral,{align:'center',bold:700});say(c,'VITAMIN C',392,152,14,teal,{align:'center',font:EN,bold:800});curve(c,[[318,178],[338,164],[352,180],[374,168],[388,184]],line,1.6);for(const [x,y]of [[318,178],[352,180],[388,184]])ring(c,x,y,5,5,line,1.4);rows(c,268,244,76,5,8,'#5f6266',2);say(c,'15',488,172,20,line,{font:EN,bold:700});oval(c,524,170,15,17,yellow);for(const d of [-6,0,6])curve(c,[[516,170+d],[532,166+d]],line,1.4);c.save();c.globalAlpha=.09;drop(c,548,232,54,2.0,110,'#8a8f94',.1);c.restore();rows(c,496,194,74,3,7,'#5f6266',1.8);say(c,'これから彼らを紹介しますね！',494,222,9.5,ink,{bold:700,wide:114});rows(c,496,234,96,3,7,'#5f6266',1.8);say(c,'COME WITH ME!',494,264,13,ink,{font:EN,bold:700});rows(c,496,275,84,2,7,'#5f6266',1.8);oval(c,30,214,20,12,yellow,.6)}),
 cube:pack(860,538,(c,w,h)=>{
  // 左半分は下り口（西）の立方体、右半分は上り口（東）の色のしずく。下の白い戸は別の立体。
  fill(c,w,h,'#fff');drop(c,212,172,106,.03,404,yellow,.10);oval(c,232,124,40,44,red,.2);c.save();c.translate(412,226);c.rotate(-.09);say(c,'ルービックキューブ',0,0,26,red,{align:'center',bold:700,wide:190});say(c,"RUBIK'S CUBE",10,32,24,teal,{align:'center',font:EN,bold:800});c.restore();oval(c,118,352,16,21,yellow);drop(c,178,376,34,-.42,104,teal,.18)
  const o=[196,236],u=[19,5],v=[-14,11],t=[3,22];c.strokeStyle=line;c.lineWidth=2;for(let i=0;i<=3;i++)for(const [a,b]of [[u,t],[v,t],[u,v]]){c.beginPath();c.moveTo(o[0]+a[0]*i,o[1]+a[1]*i);c.lineTo(o[0]+a[0]*i+b[0]*3,o[1]+a[1]*i+b[1]*3);c.stroke();c.beginPath();c.moveTo(o[0]+b[0]*i,o[1]+b[1]*i);c.lineTo(o[0]+b[0]*i+a[0]*3,o[1]+b[1]*i+a[1]*3);c.stroke()}curve(c,[[134,262],[126,284],[136,306]],line,1.8);curve(c,[[270,250],[284,276],[272,304]],line,1.8)
  say(c,'建築学者ルビク・エルネーが考案したルービックキューブは',292,352,8.6,ink,{wide:220});say(c,'世界中愛されていて、今年51歳になります。',292,365,8.6,ink,{wide:164});say(c,"51 years old this year, the Rubik's cube is also the",292,381,8.6,ink,{font:EN,wide:220});say(c,'invention of an ingenious Hungarian, Ernő Rubik.',292,393,8.6,ink,{font:EN,wide:208})
  drop(c,636,330,80,.30,214,teal,.2);rows(c,600,318,86,4,10,'#e6efe9',2.4);oval(c,700,166,28,26,teal);drop(c,790,478,44,2.85,150,red,.2)}),
 animals:pack(1000,647,(c,w,h)=>{
  // 左が2階の待合側、右が下の踊り場側。高さ468が2階の床。
  fill(c,w,h,'#fff');c.save();c.scale(.78,1.015);beasts(c);c.restore();drop(c,268,112,52,1.06,150,teal,.14);say(c,'マンガリッツァ豚',272,108,14,'#fff',{align:'center',bold:700,wide:92});say(c,'MANGALICA PIG',276,126,12,yellow,{align:'center',font:EN,bold:800,wide:88});drop(c,284,196,24,.72,86,yellow,.1);drop(c,372,186,28,1.95,92,'#cf4550',.1);rows(c,288,252,86,7,8,'#5f6266',2);say(c,'灰色牛',66,262,27,coral,{bold:700});say(c,'GREY CATTLE',60,292,21,teal,{font:EN,bold:800,wide:126})
  say(c,'コルバース',352,316,15,teal,{bold:700});say(c,'SAUSAGES',350,335,14,'#d9a51f',{font:EN,bold:800});for(let i=0;i<5;i++)petal(c,452,392,-2.2+i*.42,70,9,yellow);for(let i=0;i<4;i++)curve(c,[[438+i*18,300],[424+i*18,340],[444+i*18,384],[432+i*18,424]],line,1.8);rows(c,480,360,62,6,8,'#5f6266',2)
  drop(c,640,360,72,1.12,186,red,.16);say(c,'フルーツブランデー',650,366,14,yellow,{align:'center',bold:700,wide:112});say(c,'FRUIT BRANDY',660,386,13,teal,{align:'center',font:EN,bold:800});for(const x of [770,806])curve(c,[[x,320],[x-5,344],[x-14,362],[x-14,410],[x+18,410],[x+20,364],[x+10,346],[x+8,320],[x,320]],line,1.8);rows(c,748,436,92,6,9,'#5f6266',2);miska(c,898,440,.62);drop(c,908,292,24,1.75,78,yellow,.1);oval(c,900,330,10,13,red);drop(c,752,566,26,-.95,82,teal,.1)}),
 castle:pack(260,336,(c,w,h)=>{fill(c,w,h,'#fff');drop(c,118,18,30,.6,80,red,.1);let y=214;for(const [a,b]of [[74,34],[60,26],[47,24],[34,22],[21,20]]){c.strokeStyle='#8c6a3c';c.lineWidth=1.8;c.strokeRect(140-a,y-b,a*2,b);curve(c,[[140-a-13,y-b+5],[140-a,y-b-4],[140,y-b-11],[140+a,y-b-4],[140+a+13,y-b+5]],'#8c6a3c',2);for(let x=140-a+8;x<140+a-4;x+=12)c.strokeRect(x,y-b+8,5,b*.42);y-=b+8}curve(c,[[62,216],[54,250],[226,250],[218,216]],'#8c6a3c',2);rows(c,14,262,74,3,9,'#5f6266',2.4);drop(c,176,306,26,-.55,84,teal,.1);miska(c,184,300,.24,false)}),
 tulip:pack(420,428,(c,w,h)=>{fill(c,w,h,'#fff');petal(c,84,240,-1.5,170,24,teal);for(let i=0;i<4;i++)petal(c,196,196,-2.1+i*.36,132,18,coral);petal(c,262,340,-1.55,206,34,teal);oval(c,300,300,40,72,red,.12);for(let i=-1;i<2;i++)petal(c,300,262,-PI/2+i*.4,74,18,red);c.fillStyle='#fff';c.globalAlpha=.85;oval(c,304,290,12,16,'#f1c9a0');c.globalAlpha=1;rows(c,176,250,60,7,11,'#5f6266',2.6)}),
 teal:pack(1500,372,(c,w,h)=>wallArt(c,w,h)),tealRear:pack(620,392,(c,w,h)=>rearArt(c,w,h)),
 head:pack(168,60,(c,w,h)=>{fill(c,w,h,'#efe2c4');for(const x of [0,w])oval(c,x,20,44,34,'#efe2c4');const m=w/2;for(const d of [-1,1]){oval(c,m+d*20,31,10,8,'rgba(226,92,76,.9)');oval(c,m+d*10,22,5.6,4.6,'#fff');oval(c,m+d*9,22.5,3,3.6,'#1c1b1a');curve(c,[[m+d*17,15],[m+d*10,12],[m+d*4,17]],'#1c1b1a',2.6);c.fillStyle='#1c1b1a';c.beginPath();c.moveTo(m,35);c.quadraticCurveTo(m+d*9,29,m+d*22,38);c.quadraticCurveTo(m+d*24,46,m+d*17,43);c.quadraticCurveTo(m+d*8,42,m,40);c.fill()}oval(c,m,29,3,3.4,'#e6c9a0')}),
 pitcher:pack(128,96,(c,w,h)=>{fill(c,w,h,'#f0e6d4');c.fillStyle='#17181c';c.fillRect(0,0,w,20);const m=w/2;for(const d of [-1,1]){oval(c,m+d*7,30,1.8,2.2,'#17181c');oval(c,m+d*13,35,3.4,3,'#c96a4e');curve(c,[[m,37],[m+d*5,35],[m+d*9,39]],'#17181c',2.2)}for(let i=0;i<5;i++){const x=(i+.5)*w/5;curve(c,[[x-10,48],[x-12,70],[x-8,94]],'#17181c',1.8);for(let j=0;j<5;j++)oval(c,x+3+3*cos(j*1.257),74+4*sin(j*1.257),2,2.4,'#b8593c');oval(c,x+3,74,1.5,1.7,'#5f7a35');for(let j=0;j<4;j++)oval(c,x-5,52+j*10,1.2,1.4,'#17181c')}})
}
// 人形の胴。地の色4種、前の飾り2種
;['#2c8a55','#c8433f','#1b5b48','#ead9b2'].forEach((k,i)=>{for(const j of [0,1])art['body'+i+j]=[144,60,(c,w,h)=>{fill(c,w,h,k);const m=w/2,g=['#174f38','#e39a3a','#2f9a84','#1f6f52'][i];c.fillStyle=g;if(j){for(let y=0;y<3;y++)for(const d of [-1,1])oval(c,m+d*6,16+y*12,2.8,2.8,g)}else if(i%2){for(let y=0;y<3;y++){c.fillRect(m-11,14+y*12,22,3.2);oval(c,m-12,15.6+y*12,2.8,2.8,g);oval(c,m+12,15.6+y*12,2.8,2.8,g)}}else c.fillRect(m-4,8,8,44);c.fillStyle='rgba(20,30,28,.18)';c.fillRect(0,0,w,3)}]})
// 大きな色面の絵は、文字の多い板より粗く焼く。
for(const [n,k]of Object.entries({teal:.92,animals:.74,hussar:.84,cube:.78,olympic:.78,vitamin:.95,flower:.7,tealRear:.55,tulip:.76,castle:.8,faces:.8,drops:.8,miska:.95}))art[n][3]=k
function calls(c,w,h,list){fill(c,w,h,'#8d8f8d');c.fillStyle='#141619';c.fillRect(0,0,w,92);for(const [y,t]of list){oval(c,w/2,y,14,14,'#2b2d30');oval(c,w/2,y,12,12,'#4b4e52');c.fillStyle='#f2f2ee';c.beginPath();c.moveTo(w/2,y-7*t);c.lineTo(w/2+6,y+5*t);c.lineTo(w/2-6,y+5*t);c.fill()}c.fillStyle='#5b8fb8';c.fillRect(w/2-10,172,20,20);wheel(c,w/2,182,16,'#fff')}
function hours(c,w,h){fill(c,w,h,'#2f6f66');say(c,'Opening Hours',22,32,22,'#fff',{font:EN,bold:700,wide:148});say(c,'営業時間',20,70,35,'#fff',{bold:700,wide:144});say(c,'Monday to Sunday　月曜日〜日曜日',20,104,9.6,'#fff');say(c,'13:00〜19:00',20,130,26,'#fff',{bold:700,wide:154});say(c,'ラストオーダー：18時15分　Last order: 18:15',20,154,8.2,'#fff',{wide:160});rows(c,20,168,132,2,7,'#cfe0d8',2.2);rows(c,20,184,118,2,5,'#a9c9bf',1.5);logo(c,206,24,72);say(c,'ミシュカ',242,102,15,'#fff',{align:'center',bold:700});say(c,'キッチン&バー',242,119,8.5,'#fff',{align:'center'});qr(c,226,136,34);say(c,'メニュー',242,178,6,'#fff',{align:'center'});say(c,'MENU',242,188,7,'#fff',{align:'center',font:EN})}
function floors(c,w,h,here){wood(c,w,h);const k='#2a2c30';c.strokeStyle=k;c.lineWidth=2.6;c.beginPath();c.roundRect(16,14,30,30,4);c.stroke();person(c,27,30,20,k);c.fillStyle=k;for(const [y,d]of [[23,-1],[34,1]]){c.beginPath();c.moveTo(39,y+d*4.5);c.lineTo(43,y-d*3);c.lineTo(35,y-d*3);c.fill()}
 [['03F','Community Center','コミュニティセンター'],['02F','Miska Kitchen & Bar','ミシュカ キッチン&バー'],['01F','Exhibition Area & Shop','展示エリアとショップ']].forEach(([n,a,b],i)=>{const y=78+i*48;c.fillStyle=k;c.beginPath();c.roundRect(12,y-11,32,20,9);i===here?c.fill():c.stroke();say(c,n,28,y,11.5,i===here?'#e6c691':k,{align:'center',font:EN,bold:700});say(c,a,49,y-5,10.6,k,{font:EN,wide:110});say(c,b,49,y+8.5,8.2,k,{wide:104})})}
// 線描の人物。左は肋骨服の騎兵、右は太刀をかざす武者。
function figure(c,x,y,s,samurai){
 c.save();c.translate(x,y);c.scale(s,s);const p=(q,w=1.9)=>curve(c,q,line,w)
 if(samurai){
  p([[-20,8],[-34,-20],[-12,-6]]);p([[20,8],[34,-20],[12,-6]]);p([[-26,16],[-20,-4],[0,-12],[20,-4],[26,16],[34,26],[20,22]]);p([[-26,16],[-34,26],[-20,22]]);p([[-15,14],[-15,34],[0,44],[15,34],[15,14]]);for(const d of [-1,1])oval(c,d*6,20,1.8,1.8,line);p([[-8,32],[0,28],[8,32]])
  for(let i=0;i<5;i++){p([[-30-i*3,52+i*13],[0,58+i*13],[30+i*3,52+i*13]]);p([[-46,48+i*10],[-34,52+i*10],[-28,46+i*10]]);p([[46,48+i*10],[34,52+i*10],[28,46+i*10]])}p([[-30,44],[-34,112],[0,120],[34,112],[30,44]])
  p([[-44,92],[-58,64],[-62,26]]);p([[-54,30],[-72,20]]);p([[-62,26],[-66,-30],[-46,-86],[-20,-114]],2.4);p([[-68,26],[-73,-30],[-52,-90],[-20,-114]],2.4);p([[-34,112],[-56,196],[-20,204],[0,130],[24,204],[58,196],[34,112]]);for(let i=0;i<4;i++)p([[-42+i*3,134+i*17],[-20,140+i*17],[-6,132+i*17]]),p([[42-i*3,134+i*17],[20,140+i*17],[6,132+i*17]]);p([[-46,200],[-52,260],[-70,268],[-34,268],[-26,204]]);p([[46,200],[50,260],[74,268],[34,268],[26,204]])
 }else{
  p([[-18,-6],[-18,-46],[0,-54],[20,-46],[18,-6]]);p([[-20,-6],[0,2],[22,-6]]);p([[4,-54],[18,-82],[32,-66],[18,-50]]);oval(c,0,-28,6,6,yellow);p([[-15,2],[-15,20],[0,32],[15,20],[15,2]]);for(const d of [-1,1]){oval(c,d*6,8,1.8,1.8,line);p([[0,19],[d*8,16],[d*13,21]])}
  p([[-26,40],[-42,54],[-40,118],[0,126],[36,118],[38,54],[24,40],[0,36],[-26,40]]);for(let i=0;i<6;i++){p([[-26,52+i*11],[0,56+i*11],[24,52+i*11]]);oval(c,-26,52+i*11,2.2,2.2,line);oval(c,24,52+i*11,2.2,2.2,line)}
  p([[36,54],[62,66],[76,50],[84,18]]);p([[42,84],[70,84],[92,56],[96,22]]);p([[-42,54],[-64,90],[-52,122],[-38,116]]);p([[62,18],[88,2],[118,10],[110,26],[84,24],[62,18]]);p([[96,8],[126,-4],[140,10]])
  p([[-40,118],[-50,200],[-38,262],[-8,262],[0,150],[14,262],[48,262],[46,200],[36,118]]);p([[-52,122],[-84,190],[-92,258],[-74,272]],2.4);p([[-46,126],[-74,190],[-82,250],[-74,272]],2.4);p([[-38,262],[-60,276],[-6,276]]);p([[14,262],[10,276],[66,276],[48,262]])
 }
 c.restore()
}
// 灰色牛の背に巻き毛の豚と鶏。待合の「2」の横から踊り場側へ向く。
function beasts(c){
 const p=(q,w=2.4)=>curve(c,q,line,w)
 p([[14,460],[24,380],[20,300],[30,240],[90,214],[200,208],[262,196],[282,214]]);p([[282,214],[300,170],[330,150]]);p([[262,200],[240,166],[262,132]]);p([[282,214],[310,206],[322,232],[318,268],[330,292],[310,308],[292,296],[280,262],[262,236]]);oval(c,300,238,3.4,4.4,line);oval(c,318,292,2.6,2.6,line);oval(c,306,300,2.6,2.6,line);ring(c,312,296,17,13,'#e9a3a0',2)
 p([[262,236],[250,290],[222,330],[214,460]]);p([[250,350],[258,460]]);p([[96,350],[104,460]]);p([[60,372],[70,460]]);p([[96,350],[150,372],[222,330]]);p([[310,308],[312,330],[304,352]])
 p([[60,214],[46,160],[70,112],[130,92],[196,94],[240,122],[258,150],[252,180],[226,196]]);p([[226,196],[214,208]]);p([[196,94],[206,72],[222,92]]);ring(c,252,160,13,11,'#e9a3a0',2);oval(c,226,136,3,3.6,line);oval(c,222,160,10,8,'rgba(233,120,110,.5)')
 for(let i=0;i<26;i++){const x=70+(i*37)%140,y=112+(i*23)%84;ring(c,x,y,6,5,line,1.7,0,.4,5.2)}
 p([[90,94],[76,62],[84,30],[70,14],[92,20],[104,4],[112,24],[128,40],[150,34],[166,14],[172,46],[150,80],[120,94]]);oval(c,96,34,2.4,2.8,line);p([[78,34],[66,40],[80,42]]);p([[112,60],[128,72],[148,58]])
}
// 店内の東の長い壁。左が厨房側、右が緑の戸の側。
function wallArt(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a6f6b');g.addColorStop(.45,'#4a7371');g.addColorStop(1,'#2e5d60');fill(c,w,h,g)
 const pale='rgba(126,176,166,.42)',wh='rgba(236,240,232,.88)',L=(q,k=wh,lw=2)=>curve(c,q,k,lw)
 // 淡い波としずく
 c.fillStyle=pale;c.beginPath();c.moveTo(0,300);c.bezierCurveTo(260,190,420,330,640,270);c.bezierCurveTo(820,220,960,250,1100,214);c.bezierCurveTo(1240,190,1390,240,1500,200);c.lineTo(1500,232);c.bezierCurveTo(1390,280,1230,216,1100,240);c.bezierCurveTo(940,282,820,250,650,300);c.bezierCurveTo(420,368,250,224,0,336);c.fill()
 oval(c,1330,96,128,88,pale);drop(c,1010,250,32,.9,90,pale,.1);drop(c,700,166,54,2.4,130,pale,.2);drop(c,300,120,60,.7,150,pale,.2);petal(c,110,320,-.9,130,30,pale)
 // 右端の国の輪郭と、トカイの瓶
 L([[1330,58],[1352,34],[1398,24],[1440,30],[1476,14],[1498,26],[1490,62],[1460,92],[1420,108],[1392,96],[1356,104],[1330,86],[1330,58]]);L([[1236,122],[1236,176],[1218,204],[1218,300],[1262,300],[1262,204],[1246,176],[1246,122],[1236,122]]);say(c,'トカイ',1186,250,12,wh);say(c,'TOKAJ',1160,270,14,wh,{font:EN});say(c,'1737',1226,270,13,wh,{font:EN})
 say(c,'フランス王ルイ15世が「王様のワ',1284,186,14,'#fff',{bold:700,wide:200});rows(c,1284,200,190,1,8,'#e6eae2',4);say(c,'Hungary is the proud home',1284,226,13,'#fff',{font:EN,wide:180});say(c,'Tokaj–Hegyalja.',1284,243,13,'#fff',{font:EN});rows(c,1284,258,176,2,12,'#e6eae2',4)
 for(let i=0;i<22;i++)ring(c,1142+((i*29)%46),24+((i*17)%74),7,7,wh,1.4)
 // 乾杯のグラス、瓶詰、葉
 for(const [x,t]of [[1088,-.18],[1118,.18]]){c.save();c.translate(x,262);c.rotate(t);L([[-10,-34],[-11,-8],[0,0],[11,-8],[10,-34],[-10,-34]]);L([[0,0],[0,30]]);L([[-9,32],[9,32]]);c.restore()}
 L([[1000,134],[1002,122],[1030,122],[1032,134],[1040,150],[1036,216],[996,216],[992,150],[1000,134]]);rows(c,1052,150,72,5,9,'#dfe5dd',2.4);rows(c,880,170,86,5,9,'#dfe5dd',2.4)
 ring(c,900,120,34,30,wh);ring(c,900,120,22,19,wh,1.4);for(let i=0;i<9;i++){const x=760+i*4;L([[x,250-i*9],[x-18+(i%2)*38,240-i*10]])}L([[758,262],[780,200],[800,150]]);rows(c,700,220,64,5,9,'#dfe5dd',2.4)
 // 線路のように刻む大きな弧
 for(const r of [150,170])ring(c,470,96,r*1.2,r,wh,2,0,-.2,2.3);for(let i=0;i<26;i++){const t=-.2+i*.1;L([[470+180*cos(t),96+150*sin(t)],[470+204*cos(t),96+170*sin(t)]],wh,1.4)}
 for(let i=0;i<5;i++)petal(c,330,220,-2.5+i*.42,96,17,'rgba(140,186,176,.55)');for(const [x,y]of [[560,70],[590,88],[620,74]]){ring(c,x,y,13,9,wh,1.6);L([[x-13,y],[x-13,y+8],[x+13,y+8],[x+13,y]],wh,1.4)}rows(c,560,120,70,4,9,'#dfe5dd',2.4)
 // 左端の大きな葉と焼き菓子
 for(let i=0;i<5;i++)petal(c,96,250,-2.3+i*.40,124,26,'rgba(140,186,176,.6)');for(const [x,y]of [[172,96],[206,112]]){ring(c,x,y,20,14,wh,1.8);L([[x-20,y+4],[x,y+15],[x+20,y+4]],wh,1.6)}rows(c,160,146,60,2,9,'#dfe5dd',2.6);rows(c,228,176,64,6,9,'#dfe5dd',2.4)
 c.fillStyle='#c9382f';c.fillRect(846,232,11,8)
}
function rearArt(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#55706b');g.addColorStop(1,'#2e5d60');fill(c,w,h,g);const pale='rgba(126,176,166,.42)';for(let i=0;i<6;i++)petal(c,470,300,-2.7+i*.42,170,34,pale);drop(c,190,110,66,.6,170,pale,.2);oval(c,60,210,52,70,pale);c.fillStyle=pale;c.beginPath();c.moveTo(0,330);c.bezierCurveTo(200,270,360,360,620,300);c.lineTo(620,330);c.bezierCurveTo(360,392,200,300,0,362);c.fill()}
