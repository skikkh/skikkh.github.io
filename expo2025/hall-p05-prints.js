// P05 の版面。設計・施工会社、協会、2025年6月の来場者写真で読めた文言だけを描く。
// 読めない小文字は行の位置と濃淡に留め、二次元コードは枠と濃度だけを残す（読み取り不可）。映像面は実映像ではなく独自の静止画。
const JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
const EN='"Fira Sans","Trebuchet MS","Hiragino Sans","Noto Sans JP",sans-serif'
const W=4096,H=2048,tau=2*Math.PI
export function prints(mobile){
 const cells=[]
 // 図柄の面は表示寸法に合わせて縮め、文字の面は原寸を保つ。
 const ratio={nazca:.7,sky:.45,welcome:.72,history:.7,future:.92,path:.85,culinary:.85,coffee:.8,mural:.92,andes:.85,tomb:.6,foodsign:.85,board:.9,cloth1:.8,cloth2:.85,cloth3:.8,cloth4:.8,dancer:.85,marinera:.75,breast:.85,potato:.7,avocado:.7,cup:.7,cacao:.7,grain:.6,lime:.65,sushi:.65,ceviche:.75,pisco:.75,perubox:.8,peruja:.75,tvPisco:.75,tvCoffee:.8,tvFood:.85,folk:.7,horse:.6,retablo:.8,ulluchu:.85,tGusto:.85,tFlavour:.85}
 const cell=(name,iw,ih,draw)=>{const s=ratio[name]||1;cells.push({name,iw,ih,s,w:Math.round(iw*s),h:Math.round(ih*s),draw})}
 const rect=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const poly=(c,p,k,w)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(w){c.lineWidth=w;c.strokeStyle=k;c.lineJoin='round';c.lineCap='round';c.stroke()}else{c.closePath();c.fillStyle=k;c.fill()}}
 const disk=(c,x,y,r,k,s=1)=>{c.beginPath();c.ellipse(x,y,r,r*s,0,0,tau);c.fillStyle=k;c.fill()}
 // 端末の書体で横幅が変わるため、版面の端を越える行だけを縮める。
 let span=0
 const text=(c,t,x,y,s,k,o={})=>{
  c.font=(o.b??700)+' '+s+'px '+(o.en?EN:JP);c.textAlign=o.at||'left';c.fillStyle=k
  const room=o.w||(o.at==='center'?2*Math.min(x,span-x):o.at==='right'?x:span-x)-6
  room>24?c.fillText(t,x,y,room):c.fillText(t,x,y)
 }
 const lines=(c,a,x,y,s,h,k,o={})=>a.forEach((t,i)=>text(c,t,x,y+i*h,s,k,o))
 const random=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const rows=(c,x,y,w,n,h,k,seed=5)=>{const r=random(seed);for(let i=0;i<n;i++){let u=0;const e=w*(i===n-1?.55:.93+.07*r());while(u<e){const l=3+r()*9;c.globalAlpha=.35+.4*r();rect(c,x+u,y+i*h,Math.min(l,e-u),h*.42,k);u+=l+2}}c.globalAlpha=1}
 const code=(c,x,y,s,k,bg)=>{rect(c,x,y,s,s,bg);const u=s/25,r=random(77);c.globalAlpha=.62;for(let i=1;i<24;i++)for(let j=1;j<24;j++)if(r()<.47)rect(c,x+i*u,y+j*u,u,u,k);c.globalAlpha=1;for(const [i,j] of [[1,1],[17,1],[1,17]]){rect(c,x+i*u,y+j*u,7*u,7*u,k);rect(c,x+(i+1)*u,y+(j+1)*u,5*u,5*u,bg);rect(c,x+(i+2)*u,y+(j+2)*u,3*u,3*u,k)}}
 // 国の標章。左下から立ち上がる線が三巻きし、中心から横線で小文字へ続く。
 const logo=(c,x,y,s,k)=>{
  const p=[[-.40,.98],[-.47,.62],[-.52,.3]]
  for(let i=0;i<=74;i++){const t=Math.PI*(1.02+i/74*4.95),q=.52-.405*i/74;p.push([q*Math.cos(t),q*.97*Math.sin(t)])}
  p.push([.12,.02],[.62,.02]);poly(c,p.map(([u,v])=>[x+u*s,y+v*s]),k,s*.085)
  c.save();c.translate(x+.6*s,y);c.scale(s,s);c.lineWidth=.078;c.strokeStyle=k;c.lineCap=c.lineJoin='round';c.beginPath()
  c.moveTo(0,.02);c.bezierCurveTo(.2,.02,.3,-.1,.2,-.15);c.bezierCurveTo(.08,-.18,.03,.17,.2,.18);c.bezierCurveTo(.32,.18,.4,-.02,.44,-.14)
  c.bezierCurveTo(.44,-.02,.43,.1,.42,.17);c.bezierCurveTo(.46,0,.54,-.14,.66,-.12);c.moveTo(.76,-.13);c.bezierCurveTo(.7,.1,.74,.2,.84,.16);c.bezierCurveTo(.94,.1,.98,-.02,1,-.13);c.bezierCurveTo(.97,.04,.98,.19,1.12,.12);c.moveTo(.93,-.3);c.lineTo(1.03,-.42);c.stroke();c.restore()
 }
 const stair=(c,x,y,s,k)=>{for(let i=0;i<4;i++)rect(c,x+i*s,y+i*s,s,(4-i)*s,k)}
 const clip=(c,w,h)=>{c.beginPath();c.rect(0,0,w,h);c.clip()}

 // 円形映像室。蜘蛛の地上絵を下から見上げるように、左右対称の多重線で描く。
 // 点列をなめらかにつなぐ線。
 const curve=(c,p,k,w)=>{c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const e=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2],a=i===1?p[0]:[(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2];c.bezierCurveTo(a[0]+(p[i][0]-a[0])*2/3,a[1]+(p[i][1]-a[1])*2/3,e[0]+(p[i][0]-e[0])*2/3,e[1]+(p[i][1]-e[1])*2/3,...e)}c.lineWidth=w;c.strokeStyle=k;c.lineCap=c.lineJoin='round';c.stroke()}
 cell('nazca',2016,452,(c,w,h)=>{
  const k='rgba(255,253,244,.94)',m=w*.5
  for(const s of [-1,1]){
   const X=d=>m+s*d
   // 前脚。四重の折れを内側へ戻し、隣の線と端でつなぐ。
   for(let i=0;i<4;i++){const d=i*45;curve(c,[[X(213-d*.86),-10],[X(206-d*.8),52],[X(272-d*1.06),112-i*9],[X(258-d),168-i*19],[X(150-d*.62),180-i*22],[X(96-i*17),214-i*25]],k,7.4)}
   for(const i of [0,2])curve(c,[[X(96-i*17),214-i*25],[X(60-i*14),222-i*24],[X(58-i*13),200-i*24],[X(79-i*17),189-i*25]],k,7.4)
   // 後脚。胴から水平に出て外で下へ折れる。
   for(let i=0;i<5;i++){const d=i*62,y=252+i*29;curve(c,[[X(34+i*4),y],[X(180-i*18),y-6],[X(405-d),y+2],[X(462-d*1.02),y+46-i*4],[X(505-d*1.02),380+i*6],[X(545-d*1.04),470]],k,7.4)}
   for(const i of [0,2])curve(c,[[X(34+i*4),252+i*29],[X(8+i*4),256+i*29],[X(8+i*4),278+i*29],[X(38+i*4),281+i*29]],k,7.4)
   curve(c,[[X(16),404],[X(92),382],[X(182),398],[X(214),436],[X(204),470]],k,7.4)
  }
  curve(c,[[m-14,-8],[m-20,90],[m-10,190],[m-16,300],[m-30,462]],'rgba(255,253,244,.62)',8)
  curve(c,[[60,h*.93],[250,h*.5],[430,h*.3],[640,-10]],'rgba(255,252,240,.34)',9);curve(c,[[90,h],[330,h*.55],[560,h*.22],[690,-10]],'rgba(255,252,240,.26)',7)
  poly(c,[[1500,-6],[1700,h*.3],[2016,h*.42]],'rgba(255,252,240,.38)',9);poly(c,[[1590,h*.5],[2016,h*.86],[2016,h*.6]],'rgba(240,240,232,.2)');poly(c,[[1590,h*.5],[1820,h*.56],[2010,h*.61]],'rgba(255,252,240,.4)',6)
  // 右上の行程図。色ごとの階段と山形だけを小さく置く。
  const q=['#3f67d8','#e2b83b','#3aa0c8','#e0762e','#c33b57','#b9489b','#e9e6dc','#4f9e54','#d7c33a'];for(let i=0;i<9;i++){const x=1392+i*40,y=88-i*7;poly(c,[[x,y+18],[x+9,y+18],[x+9,y+9],[x+18,y+9],[x+18,y],[x+27,y+9],[x+36,y+9]],q[i],4);if(i%2)poly(c,[[x+4,y+30],[x+14,y+18],[x+24,y+30]],q[(i+3)%9],3.4)}
 })
 cell('sky',470,470,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8d8168');g.addColorStop(.45,'#c7b992');g.addColorStop(1,'#e6dcc0');rect(c,0,0,w,h,g)
  const r=random(31);for(let i=0;i<240;i++){c.globalAlpha=.035+.05*r();const x=r()*w,y=r()*h;disk(c,x,y,30+r()*80,(x+y)/900>r()?'#fff6dc':'#776a56',.32+.2*r())}c.globalAlpha=1
 })
 const weave=(c,w,h,a)=>{rect(c,0,0,w,h,a[0]);const s=h/2.4;for(let i=-1;i<6;i++)for(let j=-1;j<4;j++){const x=(i+(j&1)*.5)*s*1.5,y=j*s*.62+s*.2
  for(let q=0;q<5;q++){const z=s*(.74-q*.15);poly(c,[[x-z,y],[x,y-z*.82],[x+z,y],[x,y+z*.82]],a[1+q%4])}
  rect(c,x-s*.09,y-s*.03,s*.18,s*.06,a[0]);rect(c,x-s*.03,y-s*.09,s*.06,s*.18,a[0]);rect(c,x-s*.025,y-s*.025,s*.05,s*.05,a[3])}
  c.globalAlpha=.16;for(let y=0;y<h;y+=4)rect(c,0,y,w,1.4,'#160d0b');for(let x=0;x<w;x+=5)rect(c,x,0,1.1,h,'#ffeccc');c.globalAlpha=1}
 // 歓迎の映像。北海岸の神殿壁画の菱形と、階段形の生き物の列を描き起こした一場面。
 cell('welcome',760,424,(c,w,h)=>{
  const dark='#1d1514',red='#a83a2b',sky='#a9cbd9',ochre='#c98a33',bone='#e7d9c2';rect(c,0,0,w,h,dark)
  const X=268,Y=214,dia=(x,y,a,b)=>[[x-a,y],[x,y-b],[x+a,y],[x,y+b]]
  const ring=(x,y,a,b,k,l)=>{c.beginPath();dia(x,y,a,b).forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.lineWidth=l;c.strokeStyle=k;c.lineJoin='miter';c.stroke()}
  // 外の帯。左は交差、右上は斜めの青と赤。
  for(const [k,l,o]of[[red,38,0],[sky,13,-19],[sky,9,17]])for(const y of[-1,1])poly(c,[[-40,Y+y*(o-10)-y*170],[74,Y+y*o*.2],[-40,Y+y*(o+10)+y*170]].map(([u,v])=>[u+Math.abs(o)*.6,v]),k,l)
  poly(c,[[430,-60],[800,150]],red,40);poly(c,[[470,-68],[820,130]],sky,26);poly(c,[[540,-70],[840,98]],red,30);poly(c,[[392,-56],[790,172]],'#5b2820',8)
  poly(c,[[520,500],[800,300]],red,34);poly(c,[[560,500],[800,334]],sky,18)
  // 階段形の生き物。目と二本の脚、山形の囲み。
  const beast=(x,y,z,t,k=ochre)=>{c.save();c.translate(x,y);c.rotate(t);c.scale(z,z);const e=(l,p)=>poly(c,p,k,l)
   poly(c,[[-46,-8],[-46,-22],[-34,-22],[-34,-34],[-20,-34],[-20,-44],[20,-44],[20,-34],[34,-34],[34,-22],[46,-22],[46,-8],[34,-8],[34,4],[14,4],[14,-4],[-14,-4],[-14,4],[-34,4],[-34,-8]],k)
   e(9,[[-8,0],[-8,44]]);e(9,[[8,0],[8,44]]);e(9,[[-22,4],[-46,30],[-20,56]]);e(9,[[22,4],[46,30],[20,56]])
   for(const s of[-1,1]){poly(c,[[s*6,-20],[s*28,-28],[s*26,-12],[s*10,-10]],'#7c2a22');disk(c,s*17,-19,6,bone,.8);disk(c,s*17,-19,2.4,'#2a1b1a')}
   poly(c,[[-70,-4],[-70,-60],[70,-60],[70,-4]],k,7);c.restore()}
  const d=Math.atan2(168,150)
  for(const [t,q]of[[.18,1],[.5,1],[.82,1]]){beast(X-190+190*t-14,Y-206*t-24,.62,-d,ochre);beast(X-190+190*t-14,Y+206*t+24,.62,-d+Math.PI*.5+.12,'#b2742c')}
  beast(X+118,Y-168,.92,d*.62,ochre);beast(X+232,Y-92,1.08,d*.62,'#d3943a');beast(X+112,Y+176,.92,Math.PI-d*.62,'#a8682a');beast(X+226,Y+104,1.05,Math.PI-d*.62,'#b9752d');beast(X+358,Y+4,1.2,Math.PI*.5,'#a45f27');beast(X+440,Y-120,1.05,d*.6,'#8d5324');beast(X+440,Y+150,1,Math.PI-d*.62,'#7d4a22')
  // 中央の菱形と顔。
  poly(c,dia(X,Y,196,206),dark);ring(X,Y,186,196,ochre,5);poly(c,dia(X,Y,178,190),red);poly(c,dia(X,Y,148,158),sky)
  for(let i=0;i<18;i++){const t=tau*i/18,u=Math.cos(t),v=Math.sin(t),x=X+72*u,y=Y+80*v,n=t+1.5;curve(c,[[x,y],[x+20*u,y+20*v],[x+30*u+9*Math.cos(n),y+30*v+9*Math.sin(n)],[x+20*u+15*Math.cos(n),y+20*v+15*Math.sin(n)],[x+15*u+7*Math.cos(n),y+15*v+7*Math.sin(n)]],'#2b2324',7)}
  disk(c,X,Y,74,'#2b2324',1.12);disk(c,X,Y-4,67,red,1.1);disk(c,X,Y+34,56,bone,.62);disk(c,X,Y+34,50,red,.58)
  for(const s of[-1,1]){disk(c,X+s*31,Y-28,29,'#2b2324');disk(c,X+s*31,Y-28,25,bone);disk(c,X+s*31,Y-28,18,'#6fa9c4');disk(c,X+s*31,Y-28,9,'#1b1717');disk(c,X+s*82,Y-2,14,red);disk(c,X+s*82,Y-2,8,bone);disk(c,X+s*82,Y+28,13,red);disk(c,X+s*82,Y+28,7,bone);disk(c,X+s*42,Y+36,13,bone);disk(c,X+s*42,Y+36,7,red)}
  poly(c,[[X-12,Y-24],[X+12,Y-24],[X+20,Y+10],[X-20,Y+10]],'#c98c5c');disk(c,X-9,Y+7,4,'#5b201b');disk(c,X+9,Y+7,4,'#5b201b')
  rect(c,X-34,Y+24,68,20,bone);for(let i=0;i<9;i++)rect(c,X-34+i*8,Y+24,2,20,'#6b2620');rect(c,X-34,Y+33,68,2.6,'#6b2620');for(const s of[-1,1])poly(c,[[X+s*27,Y+22],[X+s*17,Y+22],[X+s*22,Y+52]],'#f5ecd8')
  for(const [x,y]of[[X,Y-122],[X,Y+120],[X-112,Y],[X+112,Y]]){disk(c,x,y,19,ochre,.8);disk(c,x-7,y-2,4.6,bone);disk(c,x+7,y-2,4.6,bone);rect(c,x-8,y+6,16,4,dark)}
  // 剥落と、奥行きの暗がり。
  const r=random(44);for(let i=0;i<420;i++){c.globalAlpha=.1+.16*r();const x=r()*w,y=r()*h;poly(c,[[x,y],[x+3+r()*9,y+r()*4],[x+r()*7,y+2+r()*6]],r()<.5?'#120c0c':'#d9b98c')}c.globalAlpha=1
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(12,8,8,.1)');g.addColorStop(.45,'rgba(12,8,8,0)');g.addColorStop(1,'rgba(12,8,8,.5)');rect(c,0,0,w,h,g)
 })
 cell('history',760,496,(c,w,h)=>{weave(c,w,h,['#5f3a1c','#c9954c','#a8462e','#e5c887','#7c4a26'])})
 cell('future',410,496,(c,w,h)=>{
  rect(c,0,0,w,h,'#07080d');const x=w*.54,y=h*.33;for(let i=0;i<30;i++){const t=tau*i/30;disk(c,x+98*Math.cos(t),y+98*Math.sin(t),9,'#d7a23e')}disk(c,x,y,88,'#c48d2f');disk(c,x,y,72,'#2f5f63');disk(c,x,y,28,'#e2b65a');poly(c,[[x-20,y+58],[x-12,y+12],[x+12,y+12],[x+20,y+58]],'#d9a748');for(const s of [-1,1])disk(c,x+s*45,y+6,14,'#d9a748')
  text(c,'DR. WALTER ALVA',38,h*.71,21,'#f5f3ec',{en:1});lines(c,['Archaeologist and researcher. Discoverer','of the Royal Tombs of Sipan and former','director of the museum dedicated to this','finding.'],38,h*.765,15.5,20,'#eceae2',{en:1,b:600})
 })
 cell('path',760,400,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7d9152');g.addColorStop(1,'#49702f');rect(c,0,0,w,h,g);const r=random(12);c.globalAlpha=.35;for(let i=0;i<2600;i++)rect(c,r()*w,r()*h,2+r()*6,1.5+r()*2,r()<.5?'#a5b36d':'#2f5525');c.globalAlpha=1
  poly(c,[[0,52],[190,96],[430,150],[600,246],[760,330],[760,0],[0,0]],'rgba(151,131,142,.62)');for(let i=0;i<190;i++){const t=i/190,x=t*760,y=52+t*70+190*t*t;disk(c,x,y+r()*9,3+r()*4,['#c7c4b6','#9d9a90','#e4e0d2'][i%3],.7)}
  poly(c,[[352,170],[380,120],[408,170]],'#fff');poly(c,[[330,170],[353,140],[372,170]],'#fff');poly(c,[[388,170],[408,138],[432,170]],'#fff');rect(c,360,106,40,8,'#fff');text(c,'Ecomuseo',380,192,17,'#fff',{at:'center',en:1});text(c,'CHACHAPOYA',380,214,22,'#fff',{at:'center',en:1})
  text(c,'チャチャポヤの文化的景観エコミュージアム',380,256,20,'#fff',{at:'center'});text(c,'小熊のファンの伝説',380,284,20,'#fff',{at:'center'})
 })
 const medal=(c,x,y,r)=>{for(let i=0;i<22;i++){const t=tau*i/22;disk(c,x+r*Math.cos(t),y+r*Math.sin(t),r*.13,'#e6cf78')}disk(c,x,y,r*.95,'#d8bb58');disk(c,x,y,r*.7,'#f3ecd2');disk(c,x,y,r*.46,'#7fae74')
  text(c,'WINNER',x,y+r*.72,r*.33,'#6a5522',{at:'center',en:1})}
 cell('culinary',900,460,(c,w,h)=>{
  rect(c,0,0,w,h,'#e0129b');lines(c,['Peru has been chosen as the "World\'s Leading','Culinary Destination" for the twelfth time,','according to the World Travel Awards.'],w/2,72,37,48,'#fff',{at:'center',en:1,b:600})
  const years=['Peru 2019','Peru 2021','Peru 2022','Peru 2023','Peru 2024'];years.forEach((t,i)=>{const x=118+i*166;medal(c,x,272,48);lines(c,["World's Leading",'Culinary Destination:',t],x,352,15,19,'#fff',{at:'center',en:1})})
 })
 const bean=(c,x,y,s,k)=>{c.save();c.translate(x,y);c.strokeStyle=k;c.lineWidth=s*.055;c.beginPath();c.roundRect(-s*.42,-s*.62,s*.84,s*1.24,s*.2);c.stroke();c.save();c.beginPath();c.roundRect(-s*.42,-s*.62,s*.84,s*.72,s*.2);c.clip();for(let i=0;i<7;i++){c.beginPath();c.ellipse(0,-s*.18,s*(.1+i*.075),s*(.17+i*.09),.6,0,tau);c.stroke()}c.restore();c.restore()}
 cell('coffee',620,364,(c,w,h)=>{rect(c,0,0,w,h,'#ec0f9c');bean(c,266,182,150,'#fff');rect(c,206,196,120,70,'#ec0f9c');text(c,'Coffees',266,224,32,'#fff',{at:'center',en:1,w:112});text(c,'from Peru',266,252,25,'#fff',{at:'center',en:1,w:112});lines(c,['unique','specialities'],346,172,26,30,'#fff',{en:1})})
 // 吊り行灯と左右の縦行灯。料理の写真の転載はせず、確認した題材を描き起こす。
 const heap=(c,w,h,n,seed,ks,r0,r1,s=1)=>{const r=random(seed);for(let i=0;i<n;i++){const x=r()*w,y=r()*h,q=r0+r()*(r1-r0),k=ks[Math.floor(r()*ks.length)];disk(c,x+2,y+4,q,'rgba(15,8,10,.45)',s);disk(c,x,y,q,k,s);c.globalAlpha=.4;disk(c,x-q*.3,y-q*.35*s,q*.28,'#fff',s);c.globalAlpha=1}}
 cell('potato',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#251a14');heap(c,w,h,46,4,['#4a2338','#6d3a31','#c98a35','#e1b03a','#38242f','#87513b'],14,30,.72)})
 cell('avocado',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#6f4b2a');for(const [x,y,s]of[[64,70,1],[148,92,.95],[92,162,1.05]]){disk(c,x,y,46*s,'#2f4a22',1.12);disk(c,x,y,40*s,'#c9d36d',1.12);disk(c,x,y,32*s,'#eee79a',1.1);disk(c,x+3,y+9,16*s,'#7c4b26')}})
 cell('cup',210,210,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fae52');g.addColorStop(.6,'#40702f');rect(c,0,0,w,h,g);rect(c,0,138,w,72,'#6a4128');disk(c,104,152,62,'#ece7dc',.26);poly(c,[[62,92],[146,92],[134,148],[74,148]],'#fbf7ee');disk(c,104,92,42,'#fff',.25);disk(c,104,92,36,'#3d2012',.22);c.lineWidth=8;c.strokeStyle='#fbf7ee';c.beginPath();c.arc(148,116,15,-1.2,1.6);c.stroke()})
 cell('cacao',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#5a3320');for(const [x,y,a]of[[60,66,.5],[140,78,.7],[92,142,.45],[166,150,.8]]){c.save();c.translate(x,y);c.rotate(a);disk(c,0,0,58,'#b86a2c',.46);for(let i=-2;i<3;i++){c.beginPath();c.ellipse(0,i*8,54-4*i*i,4,0,0,tau);c.fillStyle=i%2?'#d89245':'#8d4a20';c.fill()}c.restore()}})
 cell('grain',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#9b7a45');heap(c,w,h,520,6,['#d8bd7c','#b28b4a','#efdfae','#8e6732'],4,8,.8)})
 cell('lime',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#4c7d2b');heap(c,w,h,34,8,['#7fb23b','#9bc84d','#5e9a2e'],20,32);disk(c,120,136,44,'#e6efb6');disk(c,120,136,38,'#b9d56e');for(let i=0;i<8;i++){const t=tau*i/8;poly(c,[[120,136],[120+38*Math.cos(t),136+38*Math.sin(t)]],'#eef6cf',4)}})
 cell('sushi',210,210,(c,w,h)=>{rect(c,0,0,w,h,'#191a20');for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=28+i*52,y=28+j*52;disk(c,x,y,22,'#11181a');disk(c,x,y,18,'#f1eee4');disk(c,x,y,8,['#e08b3d','#82a64b','#d34f44'][(i+2*j)%3])}})
 cell('ceviche',160,400,(c,w,h)=>{rect(c,0,0,w,h,'#dfe9e6');const r=random(14);for(let i=0;i<24;i++){const x=r()*w,y=r()*h;c.lineWidth=7+r()*7;c.strokeStyle=['#c8527f','#e8a7bf','#f7f2ec','#b23c6b'][i%4];c.beginPath();c.arc(x,y,20+r()*30,r()*6,r()*6+2.5);c.stroke()}for(let i=0;i<22;i++)disk(c,r()*w,90+r()*110,8+r()*8,i%3?'#4b8f3a':'#d6392c',.6)})
 cell('pisco',160,400,(c,w,h)=>{rect(c,0,0,w,h,'#d81a9d');['ピ','ス','コ'].forEach((t,i)=>text(c,t,w/2,118+i*110,88,'#fff',{at:'center'}))})
 cell('perubox',440,180,(c,w,h)=>{rect(c,0,0,w,h,'#e3149b');logo(c,150,78,82,'#fff')})
 cell('peruja',300,140,(c,w,h)=>{rect(c,0,0,w,h,'#d8163c');text(c,'ペルー',w/2,94,72,'#ffe9ea',{at:'center'})})

 // 記念撮影壁。構図・登場物・配色は施工写真と来場者写真、線は描き起こし。
 cell('mural',1008,634,(c,w,h)=>{
  rect(c,0,0,w,h,'#2f7f9f');rect(c,0,0,w,h*.3,'#256f93')
  for(const [x,y,s]of[[356,160,34],[770,126,52],[590,234,92],[190,162,24]]){disk(c,x,y,s,'#e9eee9',.32);disk(c,x-s*.55,y+s*.08,s*.55,'#e9eee9',.4);disk(c,x+s*.4,y-s*.1,s*.5,'#e9eee9',.5)}
  poly(c,[[0,400],[40,360],[130,338],[230,372],[300,430],[300,470],[0,470]],'#a5503a');poly(c,[[700,430],[790,352],[880,330],[1008,320],[1008,470],[700,470]],'#a5503a')
  rect(c,0,430,w,110,'#3f9bc6');for(let i=0;i<30;i++)rect(c,(i*173)%w,440+(i*37)%90,46,2,'rgba(255,255,255,.35)')
  poly(c,[[270,500],[318,392],[352,360],[388,410],[430,330],[474,262],[498,252],[530,300],[566,380],[610,428],[650,520]],'#466b37');poly(c,[[474,262],[498,252],[520,330],[560,430],[590,520],[500,520],[480,400]],'#33552d')
  poly(c,[[270,500],[318,392],[352,360],[372,430],[380,520]],'#567d3e');poly(c,[[380,500],[430,470],[500,455],[560,480],[620,520],[620,634],[380,634]],'#8d7a34')
  for(const [x,y]of[[300,520],[380,532]]){poly(c,[[x-44,y],[x-8,y-74],[x+36,y]],'#a68f6d');rect(c,x-36,y,66,42,'#b9a07c')}
  for(let j=0;j<4;j++)for(let i=0;i<9;i++)rect(c,300+i*34+(j&1)*15,566+j*18,30,14,['#7d8d5a','#95a26a','#667748'][(i+j)%3])
  poly(c,[[0,356],[18,352],[24,390],[70,392],[72,356],[58,366],[34,366],[4,430],[0,634],[72,634],[82,470],[70,420]],'#c78358');poly(c,[[6,440],[66,440]],'#8a4e30',4);poly(c,[[8,500],[64,500]],'#8a4e30',4);disk(c,26,404,5,'#6b3823');disk(c,52,404,5,'#6b3823')
  c.lineWidth=3;c.strokeStyle='#efd9bd';for(let i=0;i<7;i++){c.beginPath();c.moveTo(64+i*18,372);c.lineTo(64+i*18,356);c.lineTo(76+i*18,356);c.stroke()}
  poly(c,[[82,634],[94,520],[136,462],[196,462],[240,520],[286,634]],'#7a4a8c');for(let i=0;i<7;i++)poly(c,[[92+i*6,622-i*22],[160,560-i*14],[262-i*6,622-i*22]],['#e2a13d','#4aa38b','#d9566a','#efe0b9'][i%4],7)
  disk(c,162,430,34,'#b26d49',1.1);disk(c,162,392,42,'#30384f',.34);rect(c,140,352,44,34,'#30384f');poly(c,[[132,420],[126,520]],'#241a1a',11);poly(c,[[192,420],[200,520]],'#241a1a',11);disk(c,151,430,3.6,'#241514');disk(c,175,430,3.6,'#241514');poly(c,[[80,634],[130,560],[200,560],[284,634]],'#22314e')
  poly(c,[[508,634],[492,520],[510,450],[560,438],[596,470],[606,560],[600,634]],'#25262b');disk(c,534,454,42,'#25262b');disk(c,548,464,20,'#d9c9a5',.8);disk(c,520,440,6,'#e8d6ae');disk(c,552,438,6,'#e8d6ae');poly(c,[[560,500],[600,470],[612,482],[574,520]],'#25262b')
  poly(c,[[592,390],[600,352],[612,350],[616,376],[640,380],[648,420],[636,476],[780,478],[796,520],[790,624],[772,624],[766,556],[676,556],[664,624],[646,624],[636,540],[604,500]],'#ecd9b4');for(let i=0;i<9;i++)disk(c,650+i*15,530+(i%3)*11,7,'#c78a4f');for(let i=0;i<4;i++)rect(c,664+i*22,486,20,44,['#d64a3c','#e6a83c','#3f8fa8','#7a4a8c'][i]);disk(c,622,398,4,'#231512');poly(c,[[606,440],[640,440],[634,490],[616,490]],'#3f8fa8');for(let i=0;i<5;i++)disk(c,684+i*22,606,15,i%2?'#e2452f':'#c9271f',.7)
  poly(c,[[680,476],[690,430],[676,404],[702,418],[716,404],[718,440],[740,478]],'#53504d')
  poly(c,[[786,634],[806,540],[830,560],[846,520],[866,560],[892,530],[908,634]],'#a8552e');poly(c,[[780,616],[920,616],[934,634],[770,634]],'#5d92b0')
  text(c,'prom',72,58,36,'#fff',{en:1});text(c,'perú',72,88,36,'#fff',{en:1});poly(c,[[42,64],[56,26],[66,64]],'#fff');text(c,'無限の可能性を秘めた国',326,60,33,'#fff');text(c,'Infinite Possibilities',326,88,21,'#fff',{en:1});logo(c,910,48,38,'#fff')
 })
 cell('dancer',300,330,(c,w,h)=>{
  poly(c,[[56,40],[104,64],[150,92],[208,120],[268,150],[290,176],[256,182],[214,176],[236,214],[222,248],[170,240],[206,268],[214,300],[182,326],[128,306],[96,270],[106,220],[128,206],[84,196],[30,160],[8,120],[18,104],[60,138],[120,158],[130,128],[92,100],[48,70]],'#e8562f')
  poly(c,[[118,118],[186,122],[230,170],[196,214],[132,206],[112,160]],'#f0a33a');for(let i=0;i<9;i++)poly(c,[[168,166],[168+44*Math.cos(tau*i/9),166+38*Math.sin(tau*i/9)]],i%2?'#d33f2a':'#efd9a3',8);disk(c,168,166,17,'#f2c84f')
  poly(c,[[106,220],[150,232],[196,262],[182,300],[130,286],[104,256]],'#3f8a5a');for(let i=0;i<5;i++)disk(c,126+i*14,250+i*8,6,'#f0c04a');disk(c,236,86,36,'#e06a34');for(let i=0;i<11;i++)poly(c,[[236,86],[236+58*Math.cos(tau*i/11),86+54*Math.sin(tau*i/11)]],['#d9402c','#efb542','#3f8fa8'][i%3],9);disk(c,236,86,25,'#efe3c8');disk(c,226,82,4,'#2a1b18');disk(c,245,82,4,'#2a1b18');poly(c,[[226,98],[246,98]],'#b32c25',5);disk(c,52,42,17,'#3b86a6')
 })
 cell('condor',230,120,(c,w,h)=>{poly(c,[[2,8],[50,18],[96,48],[140,64],[196,62],[224,56],[226,76],[190,84],[150,92],[110,112],[70,104],[86,82],[46,66],[14,40]],'#17181b');for(let i=0;i<6;i++)poly(c,[[10+i*12,14+i*7],[60+i*13,56+i*6]],'#3c3f45',3);disk(c,196,68,15,'#f1eee7',.8);disk(c,214,64,9,'#c98275',.8)})
 cell('marinera',360,560,(c,w,h)=>{
  poly(c,[[150,190],[176,130],[246,120],[300,150],[322,220],[318,300],[250,330],[170,300]],'#efe7d6');for(let i=0;i<9;i++)poly(c,[[160+i*18,140],[156+i*20,310]],'#2d3b63',9);disk(c,214,82,33,'#9a5a3c',1.1);poly(c,[[180,72],[190,30],[238,28],[250,72]],'#efe7d6');for(let i=0;i<5;i++)rect(c,192+i*11,34,6,34,'#23345c');poly(c,[[158,178],[66,190],[36,166],[30,182],[64,212],[160,216]],'#9a5a3c')
  poly(c,[[236,232],[188,250],[150,310],[166,322],[204,300],[206,372],[310,372],[318,306],[344,322],[354,292],[316,250],[276,236]],'#f7f1e6');for(let i=0;i<6;i++){c.lineWidth=2.5;c.strokeStyle='#4a4f5c';c.beginPath();c.arc(222+i*15,262,9,0,Math.PI);c.stroke()}
  poly(c,[[206,366],[312,366],[356,470],[340,508],[236,520],[120,512],[34,462],[2,368],[20,344],[90,370],[160,360]],'#e2502f');for(let i=0;i<13;i++)poly(c,[[236-i*4,372],[336-i*27,508-Math.max(0,i-6)*22]],'#b93622',4);disk(c,246,200,31,'#a8674a',1.1);poly(c,[[214,200],[220,168],[256,160],[282,182],[280,206],[258,180],[232,184]],'#231a1d');disk(c,276,186,11,'#d6392c');rect(c,262,506,14,46,'#a8674a');rect(c,302,500,14,52,'#a8674a')
 })
 cell('board',460,850,(c,w,h)=>{
  rect(c,0,0,w,h,'#ede6d7');text(c,'無限の可能性を秘めた国',30,62,31,'#cf2a22');text(c,'Infinite Posibilities',30,94,22,'#cf2a22',{en:1})
  const p=[[[0,.2],[.4,0],[1,.3],[.7,1],[.3,.8]],[[0,1],[.1,.2],[.3,.5],[.5,0],[.9,.4],[1,1]],[[.1,.3],[.2,0],[.3,.4],[.9,.45],[.9,1],[.75,1],[.7,.7],[.4,.7],[.35,1],[.2,1]],[[.45,0],[.6,.1],[.7,.4],[1,.75],[.5,.9],[0,.6],[.35,.35]],[[.3,0],[.7,0],[.72,1],[.28,1]],[[0,1],[.3,.4],[.5,0],[.8,.5],[1,1]],[[.3,1],[.25,.4],[.4,.1],[.5,.3],[.65,.1],[.7,1]],[[.3,.1],[.55,0],[.7,.3],[1,.5],[.75,1],[.3,.9],[0,.5]],[[.4,0],[.6,0],[.7,.4],[1,1],[0,1],[.3,.4]],[[.3,.1],[.7,.1],[.8,.6],[1,1],[0,1],[.2,.6]],[[0,.2],[.2,.6],[.4,.1],[.5,.55],[.8,.1],[1,.4],[.8,1],[.2,1]],[[0,0],[.5,.5],[1,.6],[.6,.9],[.2,.6]]],q=['#d9532e','#6f7d3f','#c99a58','#c93a2c','#b97750','#466b37','#77543d','#a5764d','#7a4a8c','#26262b','#c0592c','#1b1c20']
  p.forEach((a,i)=>{const x=30+(i%4)*106,y=122+Math.floor(i/4)*216;poly(c,a.map(([u,v])=>[x+u*62+8,y+v*72]),q[i]);rows(c,x,y+88,92,1,9,'#cf2a22',i+3);rows(c,x,y+102,92,4,8.5,'#3a3330',i+9);rows(c,x,y+144,92,1,9,'#cf2a22',i+20);rows(c,x,y+158,92,5,7.5,'#6a625c',i+31)})
  code(c,w-140,h-84,50,'#2b2724','#ede6d7');code(c,w-78,h-84,50,'#2b2724','#ede6d7');rows(c,30,h-80,70,3,12,'#cf2a22',5)
 })
 cell('notice',150,110,(c,w,h)=>{rect(c,0,0,w,h,'#cd2420');rows(c,12,14,120,2,11,'#fff2ec',3);for(let i=0;i<4;i++)code(c,10+i*34,56,28,'#fff','#cd2420')})
 // 雪山の壁面。衣装の背後に巻く一枚もの。
 cell('andes',1200,520,(c,w,h)=>{
  // 岩の稜と雪面を、重ねた起伏の傾きから塗り分ける。
  const n=128,r=random(19),g=Float32Array.from({length:n*n},r),v=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),p=x-i,q=y-j,a=p*p*(3-2*p),b=q*q*(3-2*q),f=(u,o)=>g[((o%n+n)%n)*n+(u%n+n)%n];return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b}
  const crest=(x,y)=>{let s=0,a=.5,k=1;for(let i=0;i<5;i++){s+=a*(1-Math.abs(2*v(x*k+i*17,y*k+i*31)-1));a*=.52;k*=2.1}return s}
  const peak=x=>.13+Math.min(1,Math.abs(x-.635)*(x<.635?2.5:2.05))*.62-.11*Math.exp(-(((x-.86)*13)**2))+.045*(crest(x*22,3)-.6)*2
  const ridge=x=>.58-.05*Math.exp(-(((x-.13)*9)**2))+.1*Math.max(0,x-.3)+.09*(crest(x*30,9)-.6)
  {const g=c.createLinearGradient(0,0,0,h*.72);g.addColorStop(0,'#182250');g.addColorStop(.55,'#4a5a94');g.addColorStop(1,'#8f97c2');rect(c,0,0,w,h,g)}
  // 小さな画素面へ描いてから広げ、升目を見せない。
  const X=mobile?300:600,Y=mobile?130:260,sheet=document.createElement('canvas');sheet.width=X;sheet.height=Y;const o=sheet.getContext('2d'),d=o.createImageData(X,Y)
  for(let i=0;i<X;i++){const a=(i+.5)/X,crown=peak(a),near=ridge(a),top=Math.min(crown,near);for(let j=0;j<Y;j++){const b=(j+.5)/Y,q=(j*X+i)*4;if(b<top-.004)continue
   const high=b<near,e=crest(a*13+b*4,b*9),f=crest(a*13+b*4+.07,b*9+.05),fine=v(a*150,b*70),side=high?Math.tanh((a-.64+.1*(b-crown))*16):0,light=Math.max(0,Math.min(1,.46+4.6*(f-e)+.2*side+.24*(fine-.5)))
   const field=.6*v(a*6+3,b*5)+.4*v(a*17,b*13),low=!high&&b>near+.1&&b<.93+.07*Math.sin(a*11),mask=low?field+.32-Math.max(0,b-.8)*1.1-(a>.93?.3:0):high?field*.8+.46*light+(b-crown<.1?.12:0)-.32:field*.5+.4*light-.28,t=Math.max(0,Math.min(1,(mask-.44)*9))
   const rock=[20,24,40].map((k,m)=>k+light*[74,82,112][m]*(.7+.6*fine)),snow=[126,136,190].map((k,m)=>k+(.22+.78*light)*[118,106,62][m]);for(let m=0;m<3;m++)d.data[q+m]=rock[m]+(snow[m]-rock[m])*t;d.data[q+3]=Math.min(255,(b-top+.004)*Y*255*.5)}}
  o.putImageData(d,0,0);c.imageSmoothingEnabled=true;c.drawImage(sheet,0,0,w,h)
  text(c,'風の子供たち',w*.26,h*.17,66,'#eef0f4');text(c,'Children of the Wind',w*.26,h*.27,38,'#eef0f4',{en:1});lines(c,['アラナ・マウリシオ、「若き創造者たち','の世界へ」コンテストの優勝者。'],w*.26,h*.36,19,25,'#eef0f4');lines(c,['Alana Mauricio, winner of the','"Young creators for the world" contest.'],w*.26,h*.45,14,18,'#eef0f4',{en:1})
 })
 // 壁へ重ねる文字。地は透明。
 const ink='#f5e9e6'
 cell('tWelcome',230,300,c=>{logo(c,62,62,62,'#fff');text(c,'ペルーへ',12,166,46,'#fff');text(c,'ようこそ',12,212,46,'#fff');text(c,'Welcome to',12,248,31,'#fff',{en:1});text(c,'Peru',12,280,31,'#fff',{en:1})})
 cell('tGateway',420,170,c=>{text(c,'無限の可能性への',6,46,48,'#e04a22');text(c,'扉を開こう',6,94,48,'#e04a22');text(c,'Gateway to Infinite',6,130,34,'#e04a22',{en:1});text(c,'Possibilities',6,163,34,'#e04a22',{en:1})})
 cell('tWishes',420,110,c=>{text(c,'ペルーに幸運を',210,52,54,'#f0dcc4',{at:'center'});text(c,'Good wishes for Peru',210,96,37,'#f0dcc4',{at:'center',en:1})})
 cell('tPath',200,150,c=>{text(c,'未来に',4,44,46,'#ff9a5c');text(c,'続く道',4,90,46,'#ff9a5c');text(c,'Path to the',4,120,28,'#ff9a5c',{en:1});text(c,'future',4,145,28,'#ff9a5c',{en:1})})
 cell('tJourney',430,190,c=>{const m=['10001','01010','10101','01010','10101','01010'];m.forEach((r,j)=>[...r].forEach((v,i)=>v==='1'&&rect(c,4+i*28,6+j*28,28,28,'#cbb9bd')));text(c,'聖なる時間を',182,46,39,'#d8c8cb');text(c,'旅する',182,90,39,'#d8c8cb');text(c,'Journey Through',182,128,29,'#d8c8cb',{en:1});text(c,'Sacred Time',182,160,29,'#d8c8cb',{en:1})})
 const emblem=(c,x,y,s,k)=>{for(const [i,j]of[[0,0],[-1,1],[1,1],[0,2],[-1,2.9],[1,2.9],[-.5,3.9],[.5,3.9],[0,4.9],[-1,4.9],[1,4.9]])poly(c,[[x+i*s,y+j*s-s],[x+i*s+s*.72,y+j*s],[x+i*s,y+j*s+s],[x+i*s-s*.72,y+j*s]],k)}
 cell('tDiscover',470,180,c=>{emblem(c,48,34,22,ink);text(c,'ディスカバーペルー：',112,48,39,ink);text(c,'高品質なペルー製品',112,92,39,ink);text(c,'Peru Unveiled:',112,130,28,ink,{en:1});text(c,'A Showcase of Excellence',112,162,28,ink,{en:1})})
 cell('tFlavour',430,260,c=>{for(let i=0;i<7;i++){rect(c,215-(i+1)*13,6+i*13,13,13,ink);rect(c,215+i*13,6+i*13,13,13,ink);if(i>3)rect(c,215-(i-3)*13,6+i*13,(i-3)*26,13,ink)}text(c,'伝統と融合：',215,142,42,ink,{at:'center'});text(c,'ペルーの風味',215,186,42,ink,{at:'center'});text(c,'Tradition and Fusion:',215,218,26,ink,{at:'center',en:1});text(c,'The Flavors of Peru',215,246,26,ink,{at:'center',en:1})})
 cell('tGusto',420,300,c=>{text(c,'ペルームーチョグスト',210,48,41,ink,{at:'center'});text(c,'Perú',54,142,84,ink,{en:1,b:500});text(c,'mucho',138,196,58,ink,{en:1,b:500});text(c,'gusto',150,268,92,ink,{en:1,b:500});poly(c,[[52,158],[300,150]],ink,11);c.lineWidth=9;c.strokeStyle=ink;c.beginPath();c.ellipse(330,146,34,24,0,0,tau);c.stroke();disk(c,330,146,11,ink);for(let i=-2;i<3;i++)disk(c,330+i*17,106+i*i*2,5,ink)})
 cell('tPeru',300,150,c=>{text(c,'ペルー',150,78,82,'#fff',{at:'center'});text(c,'PERU',150,134,50,'#fff',{at:'center',en:1})})
 cell('tJapan',300,150,c=>{text(c,'日本',150,78,82,'#fff',{at:'center'});text(c,'JAPAN',150,134,50,'#fff',{at:'center',en:1})})
 cell('tAlpaca',240,150,c=>{poly(c,[[24,140],[24,70],[16,30],[30,6],[42,30],[42,62],[96,66],[100,140],[84,140],[80,100],[46,100],[42,140]],ink);text(c,'ALPACA',112,64,34,ink,{en:1});text(c,'DEL PERÚ',112,92,24,ink,{en:1})})
 cell('tLord',330,190,c=>{text(c,'シパン王',4,64,72,'#ddd3d5');text(c,'The Lord',4,118,52,'#ddd3d5',{en:1});text(c,'of Sipan',4,172,52,'#ddd3d5',{en:1})})
 cell('tSacred',440,430,c=>{const k='#cfc8c8';lines(c,['シパン王は、6世紀から7世紀にかけてモチェ文化の','高位の支配者でした。当時、現在ランバイェケとし','て知られる地域を統治していました。','彼の地位と権威は世襲によるもので、古代ペルーの','多くの社会集団や政治組織と同様、神々の子孫とさ','れる高貴な家系の一員として、その権力を支えてい','たとされています。'],4,22,17.6,26,k,{b:600});lines(c,['The Lord of Sipan was a high-ranking dignitary of the','Moche culture who ruled between the 6th and 7th','centuries A.D. His status and authority were inherited','and he should have integrated the sacred caste of elite','people that in almost all the formations of ancient Peru','supported their power as descendants of the divinities.'],10,234,16,22,k,{en:1,b:600});text(c,'スキャンしてね',352,392,15,k,{at:'right'});text(c,'SCAN ME',352,412,14,k,{at:'right',en:1});code(c,368,366,62,'#2a2526','#b9b0ae')})
 cell('tOld',520,500,c=>{const k='#d8cfd6';text(c,'古シパン王',4,40,38,k);text(c,'The Old Lord of Sipan',4,74,27,k,{en:1});lines(c,['埋葬基壇の別の区画で、考古学者たちは「古シパン王」と名付けら','れた、さらに古い時代の高位の人物の墓を発見しました。','この墓は、規模こそ小さいものの、最初に発見されたシパン王の墓','と同様に、豪華で精緻に造られていました。地位や権力を象徴する','数々の埋葬品も、後の時代のシパン王のものとよく似ていました。','古シパン王は、のちに分化していく政治と宗教の両方の役割を担っ','ていた人物です。近年のDNA分析により、古シパン王とシパン王','が血縁関係にある、同じ王族の出身であったことが明らかになりま','した。'],4,106,16.6,23,k,{b:600});lines(c,['In another Funeral Platform section, the archaeologists','discovered an older elite burial called The Old Lord of Sipan.','Many of the symbols of rank and power were like who would','have been their successor. When Old Lord of Sipan was alive, he','carried out political and religious functions that later parted.','Recently, DNA analysis is demonstrating that both, Old Lord of','Sipan and Lord of Sipan belonged to a single elite family.'],4,336,17.4,23,k,{en:1,b:600})})
 cell('tFound',520,360,c=>{const k='#d8cfd6';text(c,'発見',4,42,41,k);text(c,'The Discovery',4,76,30,k,{en:1});lines(c,['1987年、ワルテル・アルバ氏率いるペルー人考古学者グル','ープが、シパン王の墓を発見しました。','この出来事により、古代ペルーの支配者が秘めていた神秘性','と壮麗さが、現代に初めてその姿を現しました。','この発見は、20世紀を代表する最も重要な考古学的発見のひ','とつとされています。'],4,108,18.4,24,k,{b:600});lines(c,['In 1987 Peruvian archaeologists discovered the tomb of the Lord','of Sipan, for the first time a ruler of ancient Peru showed the','world today all its mystery and majesty, this discovery consi-','dered among the greatest archaeological discoveries of the','twentieth century.'],4,264,17.6,22,k,{en:1,b:600})})
 cell('tomb',700,400,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#9a7440');g.addColorStop(1,'#d8b06a');rect(c,0,0,w,h,g);const r=random(41);for(let j=0;j<11;j++)for(let i=0;i<13;i++){const x=i*58+(j&1)*26-20,y=j*38;poly(c,[[x,y],[x+50,y-7],[x+54,y+26],[x+4,y+33]],['#caa061','#b98d4e','#dcb87a','#a87d43'][Math.floor(r()*4)])}
  poly(c,[[196,84],[470,66],[520,300],[250,360]],'#2b2019');poly(c,[[224,104],[448,90],[490,284],[272,334]],'#e8e2d2');poly(c,[[330,212],[440,194],[470,270],[356,300]],'#9c4433');disk(c,316,158,25,'#c99a56');for(let i=0;i<9;i++)disk(c,300+i*14,184+(i%3)*9,8,['#d7b356','#5c8f8d','#b5573f'][i%3]);for(const s of [0,1])for(let i=0;i<8;i++)poly(c,s?[[500+i*11,96-i*2],[548+i*11,318-i*3],[556+i*11,316-i*3],[508+i*11,95-i*2]]:[[96+i*12,120-i*3],[150+i*12,368-i*3],[159+i*12,366-i*3],[105+i*12,118-i*3]],i%2?'#efe7d4':'#cfc4ab')
 })
 // 工芸壁の二つの解説。写真の改行と字下げに合わせる。
 cell('amauta',700,1016,(c,w,h)=>{
  rect(c,0,0,w,h,'#e3bdb9');const k='#26383c',l=38,m=372
  lines(c,['ペルー工芸のアマ','ウタ: 祖先の伝統','を受け継ぐ守り手'],l,66,35,43,k,{w:322});lines(c,['The Amautas of Peruvian','Handicrafts: Guardians of','Ancestral Traditions'],l,190,24,31,k,{en:1,w:322})
  lines(c,['ペルー工芸のアマウタは、ペルーの民芸の','祖先から受け継がれた伝統を守り、次世代','へと伝えています。彼らは卓越した職人技と','生涯にわたる芸術への献身により、ペルー','政府から正式に認定されています。','','**「アマウタ」**という言葉はケチュア語に由','来し、インカ時代にさかのぼります。この称','号は、貴族に教育を施す尊敬される教師た','ちに与えられました。時を経て、その名は知','恵の象徴となり、ペルーの文化的アイデンテ','ィティの礎となっています。','','Artesanías del Perú ブランドは、装飾品、衣','類、実用工芸品など、手作りの民芸品の品質','と卓越性を広めています。それぞれの作品','は、文化遺産、環境への配慮、そして持続可','能な生産の実践を体現しており、消費者と','市場の双方に価値をもたらします。'],l,294,14.4,18.5,k,{b:500,w:322})
  lines(c,["The Amautas of Peruvian Handicrafts preserve","and pass down the ancestral traditions of Peru's","folk art. They are officially recognized by the","Peruvian government for their outstanding","craftsmanship and lifelong dedication to their art.",'','The term "Amauta", of Quechua origin, dates back','to the Inca era. It was used to refer to the','esteemed teachers responsible for educating the','nobility. Over time, the title has become a symbol',"of wisdom and a pillar of Peru's cultural identity.",'','The Artesanías del Perú brand promotes','traditional craftsmanship, showcasing the','quality and excellence of decorative pieces,','clothing, and functional crafts. Each creation','embodies cultural heritage, environmental','responsibility, and sustainable production','practices—values that benefit both consumers','and markets alike.'],l,664,12.6,16.1,k,{en:1,b:500,w:322})
  lines(c,['キープ: インカ帝','国の主要な記録シ','ステム'],m,66,35,43,k);lines(c,['Quipu: The Primary','Recording System of the','Inca Empire'],m,190,24,31,k,{en:1})
  lines(c,['キープは、インカ帝国およびペルー・アンデス','地方のさまざまな文化で使用された重要な','記録ツールであり、人口統計、暦、貢納などの','重要な情報を記録するために用いられました','。これは、三次元的かつ数値的、統計的な文字','体系と考えられています。','','キープは主に2つの要素で構成されていまし','た。最初の要素は、多くの場合さまざまな色の','水平な主縄であり、そこから複数の垂直な縄','が吊り下げられていました。これらの吊り下げ','られた縄には、複雑な結び目のシステムを通','じて情報が符号化されていました。縄の色、ね','じれの方向、結び目の間隔が、それぞれのキ','ープの意味と機能を決定していました。'],m,294,14.4,18.5,k,{b:500})
  lines(c,['The quipu was an essential recording tool used by','the Incas and various cultures of the Peruvian','Andes to document demographic data, calendars,','tributes, and other vital information. It is considered','a three-dimensional, numerical, and statistical form','of writing.','','A quipu typically consisted of two main','components: a horizontal primary cord, often in','various colors, from which multiple hanging cords','extended. These hanging cords carried encoded','information through a complex system of knots. The','colors of the cords, the direction of their twists, and','the spacing between the knots all contributed to the','meaning and function of the quipu.'],m,590,12.6,16.1,k,{en:1,b:500})
  poly(c,[[m,960],[m+14,912],[m+40,912],[m+54,960],[m+36,960],[m+36,950],[m+18,950],[m+18,960]],'#d8272d');text(c,'ARTESANÍAS',m+62,934,27,'#d8272d',{en:1,w:132});text(c,'DEL PERÚ',m+62,960,23,'#d8272d',{en:1});code(c,w-116,896,70,k,'#e3bdb9')
 })
 cell('jewel',440,676,(c,w,h)=>{
  rect(c,0,0,w,h,'#0d0c12');const k='#c9c5cc';text(c,'ペルーの宝飾芸術と伝統',26,46,21,k)
  lines(c,['ペルーは、古代文明の発祥地であり、金や銀の主要生産国として、何千年','にもわたる豊かな宝飾文化を誇っています。今日では、職人とデザイナー','の協働によってこの伝統が受け継がれ、新たな可能性が広がっています。','知識、技術、資源を融合させることで、クラフトマンシップと革新性が高','まり、ペルーのジュエリーは国際的な存在感と名声を高めています。','','一つひとつの作品には、時を超えた芸術の系譜が映し出されており、美し','さと意味の完璧な調和が実現されています。モチェ、チムー、インカとい','った古代文化の宝物にインスピレーションを受けたジュエリーは、力、知','恵、そして品格を呼び起こします。有機的な質感と幾何学的なフォルムの','融合は、プレ・コロンビア時代の名匠たちの遺産を讃え、自然の柔らかさ','とペルーの大地の力強さの調和を表現しています。','','金や銀といった貴金属は、古来より神聖さと聖なるものとの繋がりの象徴','とされてきました。これらのジュエリーにおいては、太陽の光が宝石を照','らすように輝き、この地の豊かさと自然の多様性、そしてその歴史に敬意','を表しています。'],26,80,11.2,16.6,k,{b:500,w:388})
  lines(c,['Peru, the cradle of ancient civilizations and a leader in gold and silver','production, boasts a rich jewelry-making heritage spanning millennia. Today,','this legacy thrives with new opportunities through collaboration between','artisans and designers. By merging knowledge, techniques, and resources, this','synergy enhances the craftsmanship and innovation of Peruvian jewelry,','boosting its global presence and prestige.','','Each piece reflects an artistic lineage that transcends time, achieving a perfect','balance between beauty and meaning. Inspired by the treasures of ancient','cultures such as the Mochica, Chimu, and Inca, the creations evoke power,','wisdom, and distinction. The fusion of organic textures with geometric shapes','honors the legacy of pre-Columbian master goldsmiths, capturing the harmony','between the softness of nature and the solidity of the Peruvian landscape.','','Precious metals, such as gold and silver, have been symbols of divinity and','connection to the sacred since time immemorial. In these pieces, the rays of the','sun seem to illuminate the gemstones, paying homage to the wealth and natural','diversity that define this land and its history.'],26,374,10.6,14.6,k,{en:1,b:500,w:388})
  text(c,'The Art and Heritage of Peruvian Jewelry',w-24,656,17,k,{en:1,at:'right'})
 })
 // 食品棚の行灯、札、卓上の案内
 cell('foodsign',1000,164,(c,w,h)=>{rect(c,0,0,250,h,'#1546c8');text(c,'PISCO',125,76,58,'#fff',{at:'center',en:1,w:190});text(c,'SPIRIT OF PERU',125,102,20,'#fff',{at:'center',en:1});text(c,'ペルーの蒸留ピスコ',125,144,22,'#fff',{at:'center'})
  rect(c,250,0,270,h,'#dc3aae');bean(c,330,62,74,'#fff');text(c,'Coffees',330,82,15,'#fff',{at:'center',en:1});lines(c,['unique','specialities'],374,56,19,22,'#fff',{en:1});text(c,'ペルー産コーヒー',385,144,24,'#fff',{at:'center'})
  rect(c,520,0,480,h,'#ee8a45');c.lineWidth=9;c.strokeStyle='#fff';c.beginPath();c.arc(712,42,24,.6,4.5,true);c.arc(712,88,24,-1.5,2.6);c.stroke();lines(c,['Super','Foods','Peru'],756,40,32,33,'#fff',{en:1});text(c,'スーパーフード',760,150,27,'#fff',{at:'center'})})
 cell('tvPisco',220,220,(c,w,h)=>{rect(c,0,0,w,h,'#2c5a78');heap(c,w,h,70,51,['#4b2a63','#6b3b86','#2f5f2a','#86a64a'],8,17);poly(c,[[86,60],[120,60],[112,120],[126,190],[78,190],[94,120]],'rgba(214,236,240,.8)')})
 cell('tvCoffee',260,190,(c,w,h)=>{rect(c,0,0,w,h,'#2f7a37');heap(c,w,h,90,52,['#3f963f','#256b2b','#69b34c'],10,22,.6);heap(c,w*.6,h*.5,26,53,['#c4312a','#e2562f'],6,9);})
 cell('tvFood',260,190,(c,w,h)=>{rect(c,0,0,w,h,'#c9c0ad');const r=random(55),k=['#5a2c6e','#d6842d','#e8d9a6','#3f7f3a','#b8362b','#f0ead9','#2f4f9b'];for(let i=0;i<22;i++){const x=18+(i%6)*45,y=26+Math.floor(i/6)*46,q=15+r()*6;disk(c,x,y,q+3,'#f7f3ea',.8);disk(c,x,y,q,k[i%7],.8);for(let j=0;j<7;j++)disk(c,x+(r()-.5)*q,y+(r()-.5)*q*.8,3,k[(i+1)%7])}})
 ;[['card1','ジャイアントコーン'],['card2','レッドキヌア'],['card3','ホワイトキヌア'],['card4','ブラックキヌア'],['card5','ペルー産コーヒー']].forEach(([n,t])=>cell(n,130,54,(c,w,h)=>{rect(c,0,0,w,h,'#f4f1ea');text(c,t,w/2,34,15,'#2b2625',{at:'center',w:118})}))
 ;[['qr1','#d63a2a','Super Foods Peru'],['qr2','#24305e','PISCO SPIRIT OF PERU'],['qr3','#e0702c','Super Foods'],['qr4','#dd4b9f','Coffees from Peru']].forEach(([n,k,t])=>cell(n,100,132,(c,w,h)=>{rect(c,0,0,w,h,k);text(c,t,w/2,26,14,'#fff',{at:'center',en:1,w:88});code(c,28,48,46,'#2a2424','#fff');rows(c,16,106,68,2,9,'#fff',7)}))
 cell('touch',170,120,(c,w,h)=>{rect(c,0,0,w,h,'#f1ecec');text(c,'お手を触れない',w/2,36,20,'#2a2527',{at:'center'});text(c,'でください',w/2,64,20,'#2a2527',{at:'center'});text(c,'Please do not touch',w/2,96,15,'#2a2527',{at:'center',en:1})})
 for(const [n,k]of[['info1','#c23a2f'],['info2','#c04a86'],['info3','#8a3a55']])cell(n,110,150,(c,w,h)=>{rect(c,0,0,w,h,'#f3eceb');poly(c,[[20,140],[24,62],[32,40],[28,24],[44,14],[58,26],[54,42],[62,62],[66,140]],k);disk(c,43,24,11,'#e4c3a5');rows(c,74,18,28,14,8,'#6e6266',4)})
 cell('nft',260,360,(c,w,h)=>{rect(c,0,0,w,h,'#efe6ec');rect(c,6,6,w-12,h-12,'#1f7fc4');for(const x of [32,58,84,110,160,182,200])text(c,'＊',x,26,14,'#f3d33c',{at:'center'});text(c,'スタンプをNFTで',w/2,52,27,'#fff',{at:'center',w:220});text(c,'もらおう!',24,82,27,'#fff');text(c,'Powered by SBI GROUP',140,80,10,'#fff',{en:1});rect(c,24,94,w-48,206,'#d8262c');rect(c,28,98,w-56,198,'#f5edf2');code(c,46,112,168,'#2a2226','#f5edf2');rect(c,98,166,66,58,'#f5edf2');lines(c,['GET','THE','STAMP!'],101,184,15,17,'#d8262c',{en:1});text(c,'Get the stamp as NFT!',w/2,330,22,'#fff',{at:'center',en:1,w:222});text(c,'ペルー館 Peru Pavilion',26,348,9,'#fff')})
 cell('exit',150,75,(c,w,h)=>{rect(c,0,0,w,h,'#0e9a5b');rect(c,82,8,54,60,'#f3fff6');poly(c,[[60,22],[74,26],[88,42],[76,46],[66,38],[56,52],[34,62],[30,56],[48,46],[52,30],[38,34],[34,28]],'#f3fff6');disk(c,72,16,7,'#f3fff6')})
 // 衣装と布。写真で確認した段・ジグザグ・顔文様・渦の配列。
 const zig=(c,y,w,a,n,k,t)=>{const p=[];for(let i=0;i<=n;i++)p.push([w*i/n,y+(i&1?a:-a)]);for(let i=n;i>=0;i--)p.push([w*i/n,y+t+(i&1?a:-a)]);poly(c,p,k)}
 cell('cloth1',300,360,(c,w,h)=>{rect(c,0,0,w,h,'#241d20');const k=['#b3202b','#ece2d8','#1c181b','#d06d70','#a01b28','#efe6dc'];for(let i=0;i<17;i++)zig(c,i*22-6,w,6,20,k[i%6],19)})
 cell('cloth2',300,360,(c,w,h)=>{const bw=w/4,bh=h/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const d=(i+j)&1,x=i*bw,y=j*bh,b=d?'#17161a':'#ece4da',f=d?'#ece4da':'#17161a';rect(c,x,y,bw,bh,b);const X=x+bw/2,Y=y+bh/2;for(const s of[-1,1]){poly(c,[[X+s*6,Y-20],[X+s*26,Y-24],[X+s*28,Y-10],[X+s*8,Y-8]],f,4);rect(c,X+s*17-4,Y-19,8,7,'#b3202b')}rect(c,X-4,Y-26,8,30,'#c0252f');poly(c,[[X-24,Y+16],[X-10,Y+10],[X+12,Y+10],[X+24,Y+18],[X+10,Y+26],[X-12,Y+26]],'#b3202b');rect(c,X-14,Y+16,28,3,f)}})
 cell('cloth3',300,360,(c,w,h)=>{rect(c,0,0,w,h,'#151316');for(const [y,t]of[[16,12],[44,46],[108,12],[136,46],[200,12],[230,50],[300,12],[326,30]])rect(c,0,y,w,t,'#b41f2c');for(const y of[67,159,255,341])for(let i=0;i<6;i++){c.lineWidth=5;c.strokeStyle='#151316';c.beginPath();c.arc(25+i*50,y,12,.4,5.4);c.stroke();poly(c,[[37+i*50,y+4],[62+i*50,y-9]],'#151316',5)}})
 cell('cloth4',300,240,(c,w,h)=>{const k=['#17151a','#b3202b','#ece4da','#17151a','#d06d70','#ece4da','#a01b28'];for(let i=0;i<12;i++)zig(c,i*22-8,w,3,14,k[i%7],18)})
 ;[['scarf1','#bf2050','#e9a4b6'],['scarf2','#c22d7e','#f0b64f'],['scarf3','#4d3a73','#d5cde4']].forEach(([n,a,b],q)=>cell(n,120,220,(c,w,h)=>{rect(c,0,0,w,h,a);for(let i=0;i<9;i++)rect(c,4+i*13,0,q===1?5:3,h,i%2?b:'#2a1a2b');if(q!==1)for(let j=0;j<8;j++)poly(c,[[60,8+j*27],[80,20+j*27],[60,32+j*27],[40,20+j*27]],j%2?'#f3e9dd':b)}))
 cell('retablo',210,360,(c,w,h)=>{rect(c,0,0,w,h,'#c22a33');rect(c,8,8,w-16,h-16,'#f1ead9');for(const s of[-1,1]){c.lineWidth=4;c.strokeStyle='#4f7d34';c.beginPath();c.moveTo(w/2+s*20,h*.96);c.bezierCurveTo(w/2+s*80,h*.7,w/2+s*20,h*.4,w/2+s*46,h*.06);c.stroke();for(let i=0;i<9;i++){c.save();c.translate(w/2+s*(44+14*Math.sin(i*1.1)),h*(.1+i*.1));c.rotate(s*(.6+i%2));disk(c,0,0,18,'#7fae45',.45);c.restore()}for(const y of[.06,.95])disk(c,w/2+s*54,h*y,16,'#cf2f3a',1.1)}for(let i=0;i<8;i++){const t=tau*i/8;disk(c,w/2+34*Math.cos(t),h*.5+34*Math.sin(t),19,'#cf2f3a')}disk(c,w/2,h*.5,18,'#e8b23c')})
 cell('folk',360,220,(c,w,h)=>{rect(c,0,0,w,h,'#23160f');const r=random(63),k=['#c33a2f','#e0b13d','#3c74a8','#efe5d2','#4b8a4a','#a34b86'];for(let i=0;i<24;i++){const x=10+i*14.5,y=196-(i%3)*10;rect(c,x-6,y-34,12,36,k[i%6]);disk(c,x,y-42,7,'#c48a62');rect(c,x-8,y-52,16,5,k[(i+2)%6])}for(let i=0;i<60;i++)disk(c,r()*w,20+r()*110,3+r()*4,k[i%6])})
 cell('horse',240,200,(c,w,h)=>{rect(c,0,0,w,h,'#2c1c1c');const r=random(71),k=['#d6742d','#c23a2f','#e0b13d','#6f8e3f','#efe0c0'];for(let i=0;i<46;i++){const x=r()*w,y=r()*h,q=k[i%5];for(let j=0;j<6;j++)disk(c,x+9*Math.cos(tau*j/6),y+9*Math.sin(tau*j/6),6,q);disk(c,x,y,4.5,'#f0d070')}})
 const metal=(c,w,h,a='#c9962f')=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f3d98a');g.addColorStop(.4,a);g.addColorStop(.7,'#8a611e');g.addColorStop(1,'#e2b85a');rect(c,0,0,w,h,g)}
 cell('breast',320,300,(c,w,h)=>{metal(c,w,h,'#b8862c');const r=random(81);for(let j=0;j<18;j++)for(let i=0;i<20;i++){c.globalAlpha=.35;rect(c,16+i*14.6,16+j*13.4,13,12,r()<.5?'#7b581e':'#d9af52');c.globalAlpha=1}for(let i=0;i<22;i++)for(const y of[7,h-34,h-20])disk(c,8+i*14.6,y,5.5,'#f0d27e');for(let j=0;j<19;j++)for(const x of[7,w-7])disk(c,x,8+j*14,5.5,'#f0d27e');disk(c,160,62,30,'#dcae4b');for(let i=0;i<18;i++)disk(c,160+38*Math.cos(tau*i/18),62+34*Math.sin(tau*i/18),5,'#f5dc93');disk(c,150,56,5,'#2f6f78');disk(c,170,56,5,'#2f6f78');rect(c,150,72,20,5,'#5c3d16');poly(c,[[136,104],[184,104],[198,176],[122,176]],'#c4923a');poly(c,[[126,112],[84,82],[70,44],[88,42],[104,76],[134,96]],'#d9ad50');poly(c,[[194,112],[236,82],[250,44],[232,42],[216,76],[186,96]],'#d9ad50');rect(c,72,60,22,16,'#2f6f78');rect(c,226,60,22,16,'#2f6f78');for(const s of[-1,1])poly(c,[[160+s*8,176],[160+s*40,190],[160+s*36,232],[160+s*62,244],[160+s*18,250],[160+s*20,204]],'#d9ad50')})
 for(const [n,k]of[['ear1','#3d6f72'],['ear2','#2b4f63']])cell(n,150,150,(c)=>{for(let i=0;i<34;i++)disk(c,75+66*Math.cos(tau*i/34),75+66*Math.sin(tau*i/34),7.6,'#e9c767');disk(c,75,75,60,'#b98a34');disk(c,75,75,52,k);if(n==='ear1'){rect(c,64,52,22,46,'#e0b85c');disk(c,75,42,13,'#e9c767');for(const s of[-1,1])disk(c,75+s*28,74,8,'#e0b85c')}else poly(c,[[42,92],[60,60],[82,48],[104,58],[92,72],[106,96],[78,84],[62,100]],'#d8b160')})
 cell('ulluchu',220,300,(c,w,h)=>{disk(c,110,82,56,'#d2a03a',.9);for(let i=0;i<13;i++){const t=Math.PI*(1.02+i/12*.96);disk(c,110+76*Math.cos(t),76+62*Math.sin(t),10,'#ecc96c')}for(const s of[-1,1]){disk(c,110+s*84,86,15,'#c08e33',1.4);disk(c,110+s*22,74,13,'#f1dca0');disk(c,110+s*22,74,6,'#22403f');poly(c,[[110+s*30,142],[110+s*84,150],[110+s*98,198],[110+s*82,204],[110+s*66,172],[110+s*34,176]],'#c79536');poly(c,[[110+s*10,206],[110+s*44,212],[110+s*40,262],[110+s*70,280],[110+s*26,288],[110+s*14,246]],'#c79536')}rect(c,88,98,44,16,'#5b3b16');for(let i=0;i<5;i++)rect(c,91+i*8.4,100,6,11,'#efe4c6');poly(c,[[74,132],[146,132],[154,214],[66,214]],'#b9862f');for(let i=0;i<7;i++)disk(c,84+i*9,142,6,'#f0d27e');rect(c,70,184,80,11,'#3d6f72')})
 cell('warrior',120,220,(c)=>{poly(c,[[38,34],[60,6],[82,34],[78,58],[42,58]],'#e2b85a');disk(c,60,60,22,'#c79536');disk(c,52,58,4,'#22403f');disk(c,68,58,4,'#22403f');poly(c,[[38,82],[82,82],[90,142],[30,142]],'#b9862f');for(let i=0;i<5;i++)rect(c,34+i*11,122,8,18,'#ecc96c');poly(c,[[82,90],[108,112],[104,128],[78,108]],'#c79536');poly(c,[[38,90],[14,112],[22,126],[44,108]],'#c79536');poly(c,[[40,142],[56,142],[52,206],[34,210]],'#c79536');poly(c,[[64,142],[82,142],[84,206],[66,210]],'#c79536');poly(c,[[8,60],[112,196]],'#ecc96c',5)})
 cell('mask',120,120,(c)=>{for(let i=0;i<20;i++)disk(c,60+50*Math.cos(tau*i/20),60+50*Math.sin(tau*i/20),8,'#ecc96c');disk(c,60,60,45,'#cf9d3a');for(const s of[-1,1]){disk(c,60+s*17,50,9,'#f5e3ae');disk(c,60+s*17,50,4,'#3a2a12')}poly(c,[[60,54],[52,74],[68,74]],'#a87a2a');rect(c,42,82,36,9,'#5b3b16')})

 // 高さの列（16px単位）へ、低い所から詰める。
 const unit=16,sky=new Array(W/unit).fill(0),spots={}
 for(const o of [...cells].sort((p,q)=>q.h-p.h||q.w-p.w)){
  const n=Math.ceil((o.w+8)/unit);let best=1e9,at=-1
  for(let i=0;i+n<=sky.length;i++){let y=0;for(let j=i;j<i+n;j++)y=Math.max(y,sky[j]);if(y<best){best=y;at=i}}
  if(at<0||best+o.h+8>H)throw Error('ペルー館の版面が入りません '+o.name+' '+best)
  o.x=at*unit+4;o.y=best+4;for(let j=at;j<at+n;j++)sky[j]=best+o.h+8
  spots[o.name]=[(o.x+1)/W,1-(o.y+o.h-1)/H,(o.x+o.w-1)/W,1-(o.y+1)/H]
 }
 const canvas=document.createElement('canvas'),scale=mobile?.5:1
 canvas.width=W*scale;canvas.height=H*scale
 const c=canvas.getContext('2d');c.scale(scale,scale)
 for(const o of cells){c.save();c.translate(o.x,o.y);clip(c,o.w,o.h);c.scale(o.w/o.iw,o.h/o.ih);span=o.iw;o.draw(c,o.iw,o.ih);c.restore()}
 return {canvas,spots,used:cells.reduce((s,o)=>s+o.w*o.h,0)/(W*H),count:cells.length}
}
