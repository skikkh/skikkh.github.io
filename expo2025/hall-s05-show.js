// S05 の上映壁・トンネルの絵・展示ケースの銘板。上映は一場面を参照した独自の静止表現で、案内役の人物は描かない。
import {art,noise,mincho,gothic,latin,flowerColors} from './hall-s05-print.js'
const tau=Math.PI*2
// 上映壁の展開。左の側壁の後ろから正面、右の側壁の後ろまでを一枚につなぐ。
export const strip=[6.55,.7965,4.44,.7965,6.55],showSize=[strip.reduce((a,b)=>a+b),3.17]
function arch(p,x,y,w,h,c,s){
 const {g}=p,r=w/2;g.beginPath();g.moveTo(x-r,p.Y(y));g.lineTo(x-r,p.Y(y+h-r));g.arc(x,p.Y(y+h-r),r,Math.PI,tau);g.lineTo(x+r,p.Y(y));g.closePath()
 if(s){g.strokeStyle=c;g.lineWidth=s;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function show(p){
 const {g,W,H}=p,front=strip[0]+strip[1],mid=W/2
 g.fillStyle=p.linear(0,0,W,0,[[0,'#d8dba2'],[.22,'#d9cfb2'],[.34,'#dfcdbb'],[.5,'#d8c2b0'],[.66,'#dccbb9'],[.8,'#d3d3a6'],[1,'#cdd694']]);g.fillRect(0,0,W,H)
 g.fillStyle=p.linear(0,1.5,0,0,[[0,'rgba(226,150,176,0)'],[1,'rgba(224,140,176,.78)']]);g.fillRect(0,0,W,H)
 for(let i=0;i<520;i++){g.fillStyle=i%2?'rgba(120,96,74,.07)':'rgba(255,250,236,.12)';g.beginPath();g.ellipse(W*noise(i),p.Y(H*noise(i+700)),.03+.07*noise(i+90),.012+.03*noise(i+33),3*noise(i+5),0,tau);g.fill()}
 // 斜めの光の筋
 for(let i=0;i<7;i++)p.poly([[mid-.4+i*.05,2.4],[mid-3.6+i*.32,.75-i*.02],[mid-3.45+i*.38,.7-i*.02]],'rgba(255,244,214,.16)')
 // 正面の石の迫り枠と付け柱。幅は正面壁の三分の二、頂部は壁の上端近くまで届く。
 arch(p,mid,.42,2.94,2.6,'#b08d7b');for(const [w,h,c]of [[2.88,2.57,'#e2cfc0'],[2.72,2.49,'#b8937e'],[2.64,2.45,'#ecd9cb'],[2.42,2.34,'#c4a28f'],[2.34,2.3,'#dcc4b4'],[2.14,2.2,'#b18c78']])arch(p,mid,.42,w,h,c)
 arch(p,mid,.42,2.06,2.16,p.linear(mid,2.5,mid,.4,[[0,'#cdb9a4'],[.55,'#dcc7ae'],[1,'#e6d2b8']]))
 for(const s of [-1,1]){const x=mid+s*1.25;p.rect(x-.2,.42,.4,1.28,'#d9c1b1');for(const u of [-.14,-.07,0,.07,.14])p.rect(x+u-.008,.56,.016,1.02,'#b99885');p.rect(x-.24,1.68,.48,.06,'#ecdacb');p.rect(x-.22,1.6,.44,.045,'#b08c79');p.rect(x-.24,.42,.48,.1,'#cfb09d')}
 for(const r of [.62,.52])p.flower(mid+.02,1.5,r,'rgba(196,150,88,.5)',.007);p.flower(mid+.02,1.5,.44,flowerColors)
 for(const [x,y,s]of [[-.62,2.18,.12],[.5,2.3,.06],[-.7,.72,.16],[.78,.8,.15]]){for(let i=0;i<14;i++){const a=i*tau/14;p.line([[mid+x+s*.35*Math.cos(a),y+s*.35*Math.sin(a)],[mid+x+s*Math.cos(a),y+s*Math.sin(a)]],'rgba(224,170,72,.8)',.007)}}
 // 左右の側壁の窓。外の景色は国土を主題にした描き下ろし。
 const window=(x,i)=>{
  arch(p,x,.98,1.2,1.52,'#c9a894');arch(p,x,1.0,1.12,1.47,'#ead7c8');arch(p,x,1.02,1.02,1.4,'#b99583')
  g.save();g.beginPath();const r=.46;g.moveTo(x-r,p.Y(1.05));g.lineTo(x-r,p.Y(1.9));g.arc(x,p.Y(1.9),r,Math.PI,tau);g.lineTo(x+r,p.Y(1.05));g.closePath();g.clip()
  if(i===0)art.village(p,x-r,1.05,2*r,1.34);else if(i===1){art.desert(p,x-r,1.05,2*r,1.34,'#4c86cf','#d8812f');p.poly([[x-r,1.72],[x-.1,1.93],[x+.18,1.78],[x+r,1.86],[x+r,1.5],[x-r,1.5]],'#c26a27')}
  else if(i===2){art.desert(p,x-r,1.05,2*r,1.34,'#7fb4de','#5b8a35');for(let j=0;j<34;j++)p.circle(x-r+2*r*noise(j+4),1.1+.62*noise(j+44),.03+.03*noise(j),j%2?'#3f6d2a':'#77a03e');for(const q of [0,.11,.22])g.beginPath(),g.moveTo(x-.38+q,p.Y(1.05)),g.quadraticCurveTo(x-.12+q,p.Y(1.6),x+.4,p.Y(1.72+q*.12)),g.strokeStyle='#d9d2c4',g.lineWidth=.028,g.stroke()}
  else{art.desert(p,x-r,1.05,2*r,1.34,'#5e9bd6','#2f7fae');for(let j=0;j<16;j++)p.rect(x-r+j*.06,1.6+.04*noise(j),.05,.08+.1*noise(j+8),j%2?'#eef0ee':'#d8d9d6')}
  g.restore()
  for(const s of [-1,1]){p.rect(x+s*.56-.06,1.0,.12,.86,'#dcc4b3');p.rect(x+s*.56-.08,1.82,.16,.05,'#efdfd2')}p.rect(x-.68,.92,1.36,.09,'#e5cfbf');p.rect(x-.64,.86,1.28,.05,'#b08d7b')
 }
 window(3.35,0);window(4.75,1);window(W-4.75,2);window(W-3.35,3)
 g.fillStyle='rgba(110,72,62,.35)';for(const x of [strip[0],front,W-front,W-strip[0]])g.fillRect(x-.012,0,.024,H)
}
export const wallCell=[1.05,2.12],roofCell=[1.05,1.2],tunnelSize=[6.3,3.32]
function clipBox(p,x,y,w,h,fn){p.g.save();p.g.beginPath();p.g.rect(x,p.Y(y+h),w,h);p.g.clip();fn();p.g.restore()}
function tunnel(p){
 const {g}=p,[w,h]=wallCell,[,rh]=roofCell
 const cell=(i,fn)=>clipBox(p,i*w,0,w,h,()=>fn(i*w)),roof=(i,fn)=>clipBox(p,i*w,h,w,rh,()=>fn(i*w,h))
 cell(0,x=>{ // 岩絵。タッシリ・ナジェールの弓を引く人物を、線と面で写し取る。
  g.fillStyle=p.linear(0,h,0,0,[[0,'#cdb79a'],[.3,'#c98a55'],[.7,'#bd6a35'],[1,'#8f4527']]);g.fillRect(x,p.Y(h),w,h)
  for(let i=0;i<420;i++){g.fillStyle=['rgba(94,38,18,.25)','rgba(240,190,140,.24)','rgba(150,74,36,.25)'][i%3];g.beginPath();g.ellipse(x+w*noise(i),p.Y(h*noise(i+300)),.012+.03*noise(i+8),.008+.015*noise(i+4),4*noise(i),0,tau);g.fill()}
  p.poly([[x,h],[x+w,h],[x+w,1.72],[x+.86,1.58],[x+.78,1.38],[x+.52,1.48],[x+.25,1.33],[x+.1,1.62],[x,1.66]],'rgba(214,208,200,.8)')
  for(const [q,s]of [[.42,1],[.86,.72]]){const c='#7d2112',X=x+q,B=q<.5?.14:.42;p.poly([[X-.13*s,B+.62*s],[X-.05*s,B+.9*s],[X+.05*s,B+.9*s],[X+.11*s,B+.6*s],[X+.07*s,B+.3*s],[X+.1*s,B],[X+.02*s,B],[X-.01*s,B+.3*s],[X-.06*s,B],[X-.13*s,B]],c);p.line([[X,B+.9*s],[X,B+1.02*s]],c,.05*s);p.circle(X,B+1.06*s,.05*s,c);p.line([[X-.08*s,B+.82*s],[X-.25*s,B+.86*s],[X-.24*s,B+.66*s],[X-.08*s,B+.62*s]],c,.034*s);p.line([[X+.06*s,B+.82*s],[X+.2*s,B+.72*s],[X+.33*s,B+.8*s]],c,.03*s)}
  // 岩肌の粒を人物の上にも重ね、顔料がかすれた面にする
  for(let i=0;i<620;i++){g.fillStyle=['rgba(206,128,76,.5)','rgba(120,40,20,.4)','rgba(226,170,120,.36)'][i%3];g.beginPath();g.ellipse(x+.1+.95*noise(i+61),p.Y(1.3*noise(i+803)),.005+.013*noise(i+31),.004+.008*noise(i+17),4*noise(i+2),0,tau);g.fill()}
  p.lines(['アルジェリアは長い歴史を通じて、生命の','神聖さを照らし続けてきました。'],x+.07,1.93,.052,.066,{f:mincho,w:700,c:'#4a3f39',max:.93});p.lines(['Through the years, Algeria illuminates','the sacredness of life.'],x+.07,1.79,.042,.05,{f:latin,w:600,c:'#4a3f39'})
 })
 cell(1,x=>{ // ティムガッドの門と石畳
  g.fillStyle=p.linear(0,h,0,1,[[0,'#2f63b8'],[.6,'#79a7dc'],[1,'#d9dfe4']]);g.fillRect(x,p.Y(h),w,h);for(let i=0;i<14;i++)p.line([[x+w*noise(i),1.25+.8*noise(i+20)],[x+w*noise(i)+.4,1.32+.8*noise(i+20)]],'rgba(240,244,248,.3)',.02+.04*noise(i))
  p.poly([[x,1.0],[x+w,1.02],[x+w,.86],[x,.86]],'#a98a5c');g.fillStyle=p.linear(0,1.0,0,0,[[0,'#b79f72'],[1,'#cdb987']]);p.poly([[x+.42,.93],[x+.6,.93],[x+w,.28],[x+w,0],[x,0],[x,.2]],g.fillStyle)
  for(let i=0;i<34;i++){const t=(i/34)**1.7,y=.93-t*.93;p.line([[x+.42-t*.45,y],[x+.6+t*.55,y-.015*noise(i)]],'rgba(92,70,40,.65)',.003+.006*t)}
  const s='#b88748',d='#7a5428';p.rect(x+.24,.92,.5,.52,s);p.rect(x+.22,1.42,.54,.05,'#cf9d5a');arch(p,x+.49,.92,.2,.36,'#d8dfe4');arch(p,x+.49,.92,.24,.4,d,.02);for(const u of [.29,.36,.63,.7]){p.rect(x+u-.014,.93,.028,.42,'#d1a262');p.rect(x+u-.022,1.34,.044,.03,'#e0b877')}
  for(const [u,v,q]of [[.14,.72,.86],[.07,.6,.42],[.82,.7,.5],[.89,.64,.44],[.96,.55,.4],[1.03,.46,.38]])p.rect(x+u-.026,v,.052,q,u<.5?'#9a6e35':'#b3854a'),p.rect(x+u+.008,v,.018,q,'#74501f')
 })
 cell(2,x=>{ // 夕方の斜張橋（コンスタンティーヌ）
  g.fillStyle=p.linear(0,h,0,.8,[[0,'#b6aeb5'],[.5,'#d9b98d'],[1,'#e9b765']]);g.fillRect(x,p.Y(h),w,h);for(let i=0;i<8;i++){g.fillStyle='rgba(238,200,150,.55)';g.beginPath();g.ellipse(x+.1+.12*i,p.Y(1.58-.04*i+.05*noise(i)),.12,.04,0,0,tau);g.fill()}
  p.poly([[x,.95],[x+.3,1.02],[x+.7,1.12],[x+w,1.18],[x+w,0],[x,0]],'#7b6a3c');p.poly([[x,.7],[x+.5,.86],[x+w,.95],[x+w,0],[x,0]],'#4e4a30');p.line([[x,.14],[x+w,.8]],'#8d8176',.05);p.line([[x,.18],[x+w,.83]],'#d6c5a4',.008)
  for(const [u,b,t]of [[.48,.48,1.66],[.84,.7,1.34]]){p.rect(x+u-.016,b-.3,.032,t-b+.3,'#6a5b53');for(let i=1;i<12;i++)for(const s of [-1,1]){const q=s*i*.03*(t-b)*.85;p.line([[x+u,t-i*.028],[x+u+q,b+q*.63+.03]],'rgba(236,222,200,.7)',.0028)}}for(let i=0;i<24;i++)p.rect(x+w*i/24,.1+.028*i,.01,.05,'#2c2722')
 })
 cell(3,x=>{ // 馬上の人
  g.fillStyle=p.linear(0,h,0,0,[[0,'#b9b8c0'],[.32,'#c9bdb6'],[.5,'#d09a63'],[.68,'#bf6a28'],[1,'#8f4517']]);g.fillRect(x,p.Y(h),w,h);art.dots(p,x,0,w,.6,120,'#7c3b14',6,.006)
  const X=x+.52,k='#3b2018',at=v=>v.map(([a,b])=>[X+a,b])
  for(const v of [[[.16,.8],[.21,.72],[.2,.62],[.218,.598],[.186,.598],[.184,.7],[.135,.76]],[[-.14,.78],[-.17,.68],[-.2,.6],[-.19,.492],[-.218,.48],[-.226,.6],[-.192,.7],[-.186,.8]]])p.poly(at(v),'#2c1711')
  p.poly(at([[-.18,.92],[-.216,.84],[-.228,.7],[-.2,.61],[-.193,.75],[-.17,.86]]),'#24120d')
  p.poly(at([[-.17,.92],[-.08,.932],[.05,.92],[.09,.95],[.15,1.05],[.2,1.12],[.212,1.152],[.226,1.115],[.252,1.07],[.297,.985],[.281,.963],[.24,.985],[.214,1.0],[.2,.92],[.187,.84],[.156,.79],[.157,.68],[.15,.6],[.156,.5],[.172,.474],[.134,.474],[.13,.6],[.12,.7],[.108,.77],[.02,.764],[-.08,.785],[-.1,.74],[-.084,.66],[-.11,.6],[-.1,.49],[-.084,.474],[-.126,.474],[-.136,.6],[-.126,.67],[-.162,.76],[-.187,.84]]),k)
  p.poly(at([[-.11,.9],[-.108,1.02],[-.072,1.13],[-.03,1.182],[.03,1.17],[.07,1.1],[.1,1.0],[.085,.92],[.05,.8],[.022,.735],[0,.8],[-.035,.885]]),'#e3d5bd');p.poly(at([[-.108,1.0],[-.05,1.12],[-.03,1.0],[-.04,.89],[-.11,.9]]),'#c9b799');p.circle(X+.004,1.21,.026,'#7d4c31');p.poly(at([[-.032,1.2],[-.03,1.24],[0,1.258],[.03,1.238],[.028,1.222],[-.006,1.216],[-.012,1.18]]),'#efe6d4');p.line(at([[.05,1.06],[.13,1.0],[.24,1.0]]),'#5b3a26',.006)
  p.lines(['アルジェリアの物語は、輝きに満ちた瞬間','で紡がれています。'],x+.09,1.86,.048,.062,{f:mincho,w:700,c:'#2a2422',max:.88});p.text('Algeria’s story is about moments of great light.',x+.09,1.735,.036,{f:latin,w:500,c:'#2a2422',max:.9})
 })
 cell(4,x=>{ // 風車。上部の三行は撮影資料で潰れて読めないため、濃淡だけを置く。
  g.fillStyle=p.linear(0,h,0,0,[[0,'#cfc7d6'],[.3,'#b9c0de'],[.5,'#2d63c4'],[1,'#e2e6ec']]);g.fillRect(x,p.Y(h),w,h);p.poly([[x,1.36],[x+.3,1.5],[x+.55,1.34],[x+.8,1.52],[x+w,1.4],[x+w,.95],[x+.6,.8],[x,.98]],'#2458bd')
  for(let i=0;i<16;i++){g.fillStyle='rgba(240,243,248,.7)';g.beginPath();g.ellipse(x+w*noise(i+7),p.Y(.5*noise(i+70)+.18),.2,.1,0,0,tau);g.fill()}
  for(const [u,v,s]of [[.7,1.28,.62],[.25,.72,.24]]){p.line([[x+u,0],[x+u,v]],'#eceff2',.022*s+.004);for(let i=0;i<3;i++){const a=.55+i*tau/3;p.poly([[x+u,v+.012*s],[x+u+s*.42*Math.cos(a),v+s*.42*Math.sin(a)],[x+u+.02*s,v-.02*s]],'#f4f6f8')}p.circle(x+u,v,.022*s+.004,'#d9dde2')}
  p.unread(x+.1,1.84,.6,.05,'#332f3a',2);p.unread(x+.1,1.775,.3,.05,'#332f3a',4);p.unread(x+.1,1.71,.62,.034,'#443f4c',3)
 })
 cell(5,x=>{ // 大モスクの塔の夜景と、右の説明
  g.fillStyle=p.linear(0,h,0,0,[[0,'#04060e'],[.7,'#071023'],[1,'#0b1122']]);g.fillRect(x,p.Y(h),w,h)
  const X=x+.76;p.rect(X-.042,.42,.084,1.18,'#c9b060');for(let i=0;i<22;i++)p.rect(X-.036,.45+i*.052,.072,.024,i%2?'#6f5c26':'#f0dc95');p.rect(X-.03,1.6,.06,.12,'#6fb7d8');p.line([[X,1.72],[X,1.82]],'#a9d8ee',.008);g.fillStyle='#d9622d';g.fillRect(x+.46,p.Y(.5),.55,.08);g.beginPath();g.arc(x+.55,p.Y(.5),.05,Math.PI,tau);g.fillStyle='#efc678';g.fill();for(let i=0;i<120;i++)p.circle(x+.4+.65*noise(i),.42*noise(i+11),.003+.003*noise(i+2),['#f3c25c','#6fa7f0','#f08a46'][i%3])
  p.rect(x,0,.4,h,'#0a0a0c');for(const [i,s]of ['アルジェリアの中心部、','山々が空に触れる場所に、','遺産と伝統の光が','永遠に輝いています。'].entries())p.text(s,x+.21,1.59-i*.045,.0235,{f:mincho,w:700,c:'#f1f1ee',a:'center',max:.27});for(const [i,s]of ['In the heart of Algeria,','where the mountains kiss','the sky, the light of heritage','and tradition shines eternal.'].entries())p.text(s,x+.21,1.39-i*.031,.0185,{f:latin,w:600,c:'#e4e4e0',a:'center',max:.27})
  for(const [u,v,a,q]of [[.12,1.74,0,1],[.3,1.74,0,-1],[.04,1.55,Math.PI,-1],[.38,1.55,Math.PI,1],[.04,1.33,0,-1],[.38,1.33,0,1],[.12,1.19,Math.PI,-1],[.3,1.19,Math.PI,1]])p.shard(x+u,v,.06,a,'#dcc64a',q)
 })
 roof(0,(x,y)=>{g.fillStyle='#282422';g.fillRect(x,p.Y(y+rh),w,rh);p.poly([[x+.38,y+.32],[x+.5,y+.55],[x+.92,y+.82],[x+.98,y+.72],[x+.64,y+.4],[x+.46,y+.26]],'#7a5a3e');for(let i=0;i<9;i++)p.line([[x+.46+i*.04,y+.34+i*.035],[x+.52+i*.045,y+.5+i*.035]],'#4c3423',.006);p.poly([[x+.33,y+.3],[x+.4,y+.46],[x+.55,y+.5],[x+.6,y+.42],[x+.5,y+.36],[x+.5,y+.24]],'#b9785a');p.line([[x+.42,y+.4],[x+.52,y+.42]],'#8d523a',.008)})
 roof(1,(x,y)=>{g.fillStyle=p.linear(0,y+rh,0,y,[[0,'#8f8f96'],[.5,'#a59d9c'],[1,'#b5561f']]);g.fillRect(x,p.Y(y+rh),w,rh);p.poly([[x,y],[x+w,y],[x+w,y+.62],[x+.8,y+.44],[x+.5,y+.32],[x+.2,y+.2]],'#b65322');p.line([[x+.26,y+.22],[x+.18,y+.5],[x+.32,y+.68],[x+.6,y+.62],[x+.78,y+.42]],'#8a4323',.13);art.dots(p,x,y,w,.42,60,'#6d2f12',3,.007)})
 roof(2,(x,y)=>{g.fillStyle='#4b3310';g.fillRect(x,p.Y(y+rh),w,rh);for(let i=0;i<11;i++){p.poly([[x+i*.1,y],[x+i*.1+.055,y],[x+.52+i*.012,y+.75],[x+.5+i*.012,y+.75]],i%2?'#a77b26':'#6d4a13');p.line([[x,y+rh-i*.05],[x+.52,y+.74]],'#c99a3a',.006)}for(let i=0;i<22;i++)p.circle(x+w*noise(i+2),y+rh*noise(i+22),.012,'#f4cf73')})
 roof(3,(x,y)=>{g.fillStyle=p.linear(x,0,x+w,0,[[0,'#8b8a92'],[1,'#d4d0d4']]);g.fillRect(x,p.Y(y+rh),w,rh);p.poly([[x+.1,y+.3],[x+.75,y+.72],[x+.82,y+.6],[x+.2,y+.2]],'#e9ebef');p.rect(x+.34,y+.38,.26,.1,'#39426c');p.unread(x+.37,y+.42,.18,.03,'#dfe4f1',2);p.poly([[x+.55,y+.72],[x+.9,y+.9],[x+w,y+.75],[x+w,y+.4],[x+.75,y+.45]],'#b98f86')})
 roof(4,(x,y)=>{g.fillStyle='#4f2a22';g.fillRect(x,p.Y(y+rh),w,rh);for(let i=0;i<170;i++){g.fillStyle=i%2?'rgba(172,84,56,.5)':'rgba(52,26,26,.5)';g.beginPath();g.ellipse(x+w*noise(i),p.Y(y+rh*noise(i+61)),.09,.02,.7,0,tau);g.fill()}})
 roof(5,(x,y)=>{g.fillStyle='#20232c';g.fillRect(x,p.Y(y+rh),w,rh);for(let i=0;i<13;i++){p.line([[x+i*.085,y],[x+.2+i*.06,y+rh]],'#8b8e98',.004);p.line([[x,y+i*.09],[x+w,y+.12+i*.08]],'#8b8e98',.004)}})
}
function screen(p){
 // 展示室の画面の待受。白から橙・赤へ抜ける上部と、黄・緑の下部。
 const {g,W,H}=p;g.fillStyle=p.linear(0,H,0,0,[[0,'#f0a43c'],[.25,'#f1c667'],[.45,'#f3efe2'],[.66,'#dfe2ee'],[.86,'#c5cf8a'],[1,'#d9bd45']]);g.fillRect(0,0,W,H)
 p.glow(W*.92,H*.93,.72,[[0,'rgba(226,34,16,1)'],[.5,'rgba(236,78,20,.86)'],[1,'rgba(240,150,40,0)']]);p.glow(W*.95,H*.08,.78,[[0,'rgba(12,124,72,1)'],[.5,'rgba(52,150,90,.75)'],[1,'rgba(120,180,120,0)']])
 p.text('アルジェリアの光',W/2,H*.57,.128,{f:mincho,w:800,c:'#26201c',a:'center',max:.88});p.text('を発見しましょう',W/2,H*.515,.107,{f:mincho,w:700,c:'#26201c',a:'center',max:.74});p.text('Discover the Lights of Algeria',W/2,H*.475,.047,{f:latin,w:500,c:'#26201c',a:'center',max:.68})
 p.shard(W*.8,H*.95,.1,.2,'#fff');p.shard(W*.93,H*.87,.12,-1,'#fff');p.shard(W*.17,H*.93,.05,2,'#f6e6d0');p.ring(W*.66,H*.78,.05,.012,'#f7dcb8');p.ring(W*.55,H*.82,.038,.01,'#f7dcb8')
 for(const [x,y,r]of [[.2,.1,.15],[.06,.17,.09]])p.poly([[0,1],[.62,.46],[.62,-.46],[0,-1],[-.62,-.46],[-.62,.46]].map(([a,b])=>[W*x+a*r,H*y+b*r]),'rgba(248,246,232,.82)');for(const [x,y,r]of [[.66,.14,.045],[.8,.3,.03],[.3,.33,.05]])p.circle(W*x,H*y,r,'rgba(250,248,220,.6)')
}
// 銘板は一枚の版に並べ、位置を labelCells で渡す。
export const labelSize=[1.02,.62]
export const labelCells={stone:[.01,.4,.33,.2],imzad:[.35,.4,.33,.2],jewel:[.69,.4,.32,.2],tier1:[.01,.3,1,.055],tier2:[.01,.21,1,.075],tier3:[.01,.115,1,.075],tier4:[.01,.02,1,.075]}
function labels(p){
 p.g.fillStyle='#1b1d24';p.g.fillRect(0,0,p.W,p.H)
 for(const k of ['stone','imzad','jewel']){const [x,y,w,h]=labelCells[k];p.rect(x,y,w,h,'#e9e4d2');p.line([[x+.008,y+.008],[x+w-.008,y+.008],[x+w-.008,y+h-.008],[x+.008,y+h-.008]],'#c79a55',.0012,true)}
 const k='#4b4a46',c=(s,x,y,h,o={})=>p.text(s,x,y,h,{w:500,c:k,a:'center',...o}),e={f:latin,w:500,c:'#6a6862'}
 ;['人類のゆりかごである、','先史時代の遺跡','「アイン・ブーシェリット」','の240万年前の石器'].forEach((s,i)=>c(s,.175,.55-i*.0205,.0165));c('2.4 million year old stone tools from',.175,.467,.0095,e);c('Ain Boucherit, a cradle of humanity',.175,.455,.0095,e)
 c('女性だけが奏でる一本弦の楽器、',.515,.53,.0175);c('「イムザッド」',.515,.507,.0175);c('The Imzad, a single-stringed instrument',.515,.48,.0105,e);c('played only by women',.515,.467,.0105,e)
 c('銀と珊瑚の宝飾品',.85,.51,.0185);c('Silver and coral jewellery',.85,.482,.0115,e)
 const row=(q,list)=>{const [x,y,w,h]=labelCells[q];list.forEach((t,i)=>{const X=x+w*(i+.5)/list.length;t.forEach((s,j)=>s&&c(s,X,y+h-.014-j*.0145,j<2?.0115:.0088,{c:'#dfe3e8',f:j<2?gothic:latin,max:.23}));if(!t.length)for(let j=0;j<4;j++)p.unread(X-.07,y+h-.016-j*.0145,.13,.009,'#aab2bd',i+j)})}
 row('tier1',[[],[],[]])
 row('tier2',[['ルヴァロワ尖頭器（柄付き）','約4万5000〜3万年前｜槍先','Stemmed Levallois point','45-30 KYA | Spear point'],['ムステリアン尖頭器','約30万〜4万年前｜槍先','Mousterian point','300-40 KYA | Spear point'],['ルヴァロワ石核','約14万5000〜3万年前｜剥片石核','Levallois core','145-30 KYA | Flake core'],['細石刃石核','後期旧石器時代','Blade core','Upper Paleo']])
 row('tier3',[[],['粉砕用石器','新石器時代｜食物粉砕用','Grinding tool','Neolithic | Grinding food'],['カプサ型石刃','後期石器時代｜切断用石刃','Capsian Blade'],[]]);row('tier4',[[],[],[],[]])
}
function drum(p){
 // イムザドの胴。黄土の皮に赤と緑の帯、菱形、渦を左右対称に描く。
 const {g}=p,X=.3,Y=.3,red='#a5301e',green='#3c5a35',ochre='#d9a953';g.fillStyle='#2a2320';g.fillRect(0,0,.6,.6)
 p.circle(X,Y,.292,red);p.circle(X,Y,.268,green);p.circle(X,Y,.262,ochre)
 g.save();g.beginPath();g.arc(X,p.Y(Y),.262,0,tau);g.clip()
 for(const s of [-1,1]){for(const [r,c]of [[.33,red],[.31,'#e2b75f'],[.295,green],[.28,red]])p.circle(X+s*.36,Y,r-.06,c,.014);for(let j=-2;j<=2;j++){p.poly([[X+s*.13,Y+j*.09+.045],[X+s*.17,Y+j*.09],[X+s*.13,Y+j*.09-.045],[X+s*.09,Y+j*.09]],j%2?green:red);p.poly([[X+s*.13,Y+j*.09+.022],[X+s*.15,Y+j*.09],[X+s*.13,Y+j*.09-.022],[X+s*.11,Y+j*.09]],ochre)}for(const v of [-.15,.02,.16]){p.circle(X+s*.215,Y+v,.026,red);for(let i=0;i<8;i++)p.circle(X+s*.215+.032*Math.cos(i*tau/8),Y+v+.032*Math.sin(i*tau/8),.007,red);p.circle(X+s*.215,Y+v,.011,'#e8c777');p.circle(X+s*.06,Y+v*1.1,.02,red,.006)}}
 for(const [w,c]of [[.075,red],[.058,green],[.045,ochre]])p.rect(X-w/2,0,w,.6,c);for(let i=0;i<9;i++)p.poly([[X,.05+i*.062],[X+.016,.08+i*.062],[X,.11+i*.062],[X-.016,.08+i*.062]],i%2?red:green);g.restore()
 for(const s of [-1,1])p.circle(X+s*.07,Y+.16,.022,'#100d0c')
}
function signs(p){
 // 誘導灯、矢印の行灯。
 p.g.fillStyle='#0b0b0c';p.g.fillRect(0,0,p.W,p.H);p.rect(.01,.01,.27,.25,'#e9f7ef');const c='#0c9a57';p.poly([[.035,.14],[.11,.2],[.11,.16],[.2,.16],[.2,.12],[.11,.12],[.11,.08]],c);p.line([[.22,.055],[.26,.055],[.26,.11],[.22,.11]],c,.007,true);p.circle(.245,.09,.008,c)
 p.circle(.42,.135,.105,'#f6f8fa');p.line([[.45,.185],[.4,.135],[.45,.085]],'#17191b',.024);p.circle(.42,.135,.088,'#17191b',.008)
}
export const showSizes={show:showSize,tunnel:tunnelSize,screen:[1,2.2],labels:labelSize,drum:[.6,.6],signs:[.55,.27]}
export const showDrawings={show,tunnel,screen,labels,drum,signs}
