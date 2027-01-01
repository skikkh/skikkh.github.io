import{air}from"./piece-GVHU4CVU.js";import"./piece-OL4KRDFD.js";import{inside_type_default,pen}from"./piece-QHBNLGLN.js";import"./piece-SOILGYMO.js";import"./piece-42O5ET72.js";import"./piece-A77SPRIR.js";import*as T2 from"./lib/three.module.min.js";var board=2048;var print={moon:[0,0,1700,96],well:[0,104,1120,300],kindness:[1130,104,900,130],rain:[1130,240,760,130],sieve:[0,424,1e3,330],fear:[1130,376,700,130],water:[0,760,520,620],land:[530,760,420,560],human:[960,760,420,190],links:[1400,760,640,300],exit:[960,960,300,150],menu:[0,1392,1900,650],store:[1010,512,270,236],cafe:[1290,512,270,236],oman:[1568,512,480,236],stamp:[960,1122,260,72],open:[1228,1122,170,92],push:[1406,1122,70,70],notice:[960,1206,262,122],bin:[1482,1122,150,130],candy:[1640,1122,128,96],post:[1776,1122,128,96],badge:[1912,1122,128,96],pouch:[1640,1226,128,96],mochi:[1776,1226,128,96],date:[1912,1226,128,96]};var sans='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';var arabic='"Geeza Pro","Noto Naskh Arabic","Segoe UI",Arial,sans-serif';function lettering(scale=1){const canvas=document.createElement("canvas");canvas.width=canvas.height=board*scale;const c=pen(canvas.getContext("2d"),inside_type_default);c.scale(scale,scale);c.fillStyle="#fff";function text(t,x,y,w,size,align="left",font=sans,weight="600"){c.font=weight+" "+size+"px "+font;c.textAlign=align;c.textBaseline="alphabetic";c.fillText(t,x,y,w)}text("濁りなき 心の水にすむ月は 波もくだけて 光とぞなる",8,72,1684,68);text("في كلِّ أرضٍ بئرٌ تحلمُ بالحديقة",1108,238,1096,150,"right",arabic,"700");text("“There is a well that dreams of the garden in every land.”",12,326,700,27,"left",sans,"500");text("Zahir Al Ghafri, Omani Poet",12,360,420,27,"left",sans,"500");text("عنوان مجموعة شعرية",1108,328,330,27,"right",arabic,"500");text("زاهر الغافري، شاعر عماني (1956 - 2024)",1108,362,420,27,"right",arabic,"500");text("情けは人の為ならず",1138,204,884,92);text("雨垂れ石を穿つ",1138,340,744,98);text("تتغطّى بمنخل",838,600,820,176,"right",arabic,"700");text("The truth is like the sky: it cannot be hidden.",14,702,760,31,"left",sans,"500");text("Omani Proverb",14,742,260,31,"left",sans,"500");text("おそろしからず",1138,476,684,92);text("الماء",260,930,480,190,"center",arabic,"700");text("水",260,1130,220,190,"center");text("Water",260,1318,430,168,"center");text("الأرض",740,910,380,150,"center",arabic,"700");text("大地",740,1080,360,150,"center");text("Land",740,1250,300,140,"center");text("الإنسان",1170,890,390,130,"center",arabic,"700");text("عُمان: روابط ممتدة",1410,838,600,72,"left",arabic,"600");text("オマーン : ひろがる絆",1410,934,610,60,"left",sans,"500");text("Oman: Extended Links",1410,1024,600,58,"left",sans,"500");c.lineCap="round";c.lineJoin="round";c.strokeStyle="#fff";const line=(w,...p)=>{c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};c.fillRect(1120,972,96,126);c.beginPath();c.arc(1050,992,13,0,7);c.fill();line(20,[1046,1014],[1030,1050]);line(12,[1044,1016],[1076,1034],[1094,1022]);line(12,[1040,1016],[1012,1024],[1e3,1044]);line(13,[1032,1050],[1062,1068],[1058,1094]);line(13,[1028,1050],[1016,1078],[988,1082]);shopSigns(c,text);return canvas}function shopSigns(c,text){const gold2="#7d5f22",crimson2="#c1121f",ink="#17171a";const shape=(fill,p,close=true)=>{c.beginPath();p.forEach((a,i)=>a.length===4?c.quadraticCurveTo(...a):i?c.lineTo(...a):c.moveTo(...a));if(close)c.closePath();c.fillStyle=fill;c.fill()};const curve=(w,p,col=gold2)=>{c.beginPath();p.forEach((a,i)=>a.length===4?c.quadraticCurveTo(...a):i?c.lineTo(...a):c.moveTo(...a));c.lineWidth=w;c.strokeStyle=col;c.stroke()};const disc=(fill,x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=fill;c.fill()};const mark=(x,y,s,fill)=>{c.inkShapes=1;shape(fill,[[x,y+s],[x+s*.86,y+s*.86,x+s*.9,y],[x+s,y],[x+s,y+s]]);shape(fill,[[x+s*1.13,y],[x+s*2.05,y],[x+s*2.05,y+s],[x+s*1.13,y+s]]);c.inkShapes=0};c.fillStyle="#fff";text("المتجر",1272,572,170,66,"right",arabic,"700");text("売店",1272,672,120,48,"right");text("Retail Store",1272,724,196,38,"right");text("المقهى",1298,572,170,66,"left",arabic,"700");text("カフェ",1298,672,130,46);text("Café",1298,724,90,40);shape("#fff",[[1012,609],[1040,606,1042,566],[1051,566],[1051,601],[1272,601],[1272,609]]);shape("#fff",[[1558,609],[1530,606,1528,566],[1519,566],[1519,601],[1298,601],[1298,609]]);c.beginPath();c.arc(1686,628,108,2.9,6.24);c.lineWidth=5;c.strokeStyle="#fff";c.stroke();shape("#fff",[[1692,738],[1730,732,1734,662],[1746,662],[1746,738]]);text("EXPO",1758,682,62,27);text("2025",1758,711,62,27);text("OSAKA",1758,739,62,27);text("SULTANATE OF",1828,682,214,31);text("OMAN",1828,739,214,68,"left",sans,"700");text("STAMP",966,1183,248,74,"left",sans,"700");c.fillStyle="#d8b07c";c.fillRect(1228,1122,170,92);c.fillStyle="#8d2f17";text("OPEN",1313,1185,142,50,"center",'"Rockwell","Courier New",serif',"700");c.fillStyle="#f3f1ec";c.fillRect(1406,1122,70,70);c.fillStyle=ink;text("押す",1441,1155,46,22,"center");text("PUSH",1441,1180,42,15,"center");c.fillStyle="#fbdde2";text("こちらは",962,1244,54,15);text("受け渡し口",1018,1246,150,31,"left",sans,"700");text("です。",1171,1244,48,15);text("ご注文は店内でお願い致します。",962,1296,256,18);text("Please Order Inside",962,1320,140,13);c.fillStyle="#f6f3f1";c.fillRect(1482,1122,150,130);c.fillStyle=ink;disc(ink,1562,1149,6);curve(9,[[1561,1159],[1561,1180]],ink);curve(5,[[1560,1163],[1546,1172]],ink);curve(4,[[1530,1176],[1534,1198],[1547,1198],[1551,1176]],ink);curve(5,[[1558,1180],[1556,1199]],ink);curve(5,[[1564,1180],[1567,1199]],ink);c.beginPath();c.arc(1556,1172,37,0,7);c.lineWidth=6;c.strokeStyle="#d3202a";c.stroke();curve(6,[[1530,1146],[1582,1198]],"#d3202a");const card=(key,...rows)=>{const[x,y,w,h]=print[key];c.fillStyle="#f4e9e6";c.fillRect(x,y,w,h);for(const[a,b,i,j]of[[x+5,y+5,1,1],[x+w-5,y+5,-1,1],[x+5,y+h-5,1,-1],[x+w-5,y+h-5,-1,-1]])curve(2,[[a,b+j*20],[a,b],[a+i*26,b]],"#cda349");for(const[t,v,size,col=ink]of rows){c.fillStyle=col;text(t,x+w/2,y+v,w-16,size,"center",'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',"600")}};card("candy",["Frankincense Candy",26,14,"#a83a3a"],["Handy Pack",50,14,"#a83a3a"],["¥1,200",80,20]);card("post",["オマーンパビリオン限定",26,12,"#c0392b"],["POST CARD",53,17],["¥200",82,20]);card("badge",["オマーンパビリオン限定",24,12,"#c0392b"],["缶バッジ",44,15],["Tin Badge",61,13],["¥500",85,20]);card("pouch",["Luban Hojari Medium",28,13,"#34508a"],["Handcrafted Pouch",46,13,"#34508a"],["¥35,700",80,17]);card("mochi",["ハルワ餅",34,20],["¥650",62,20]);card("date",["デーツのケーキ",28,13],["ラズィーズ ルブ タマル",50,14],["¥650",80,18]);c.save();c.translate(0,2042);c.rotate(-Math.PI/2);shape("#eceaf0",[[0,14],[0,0,14,0],[636,0],[650,0,650,14],[650,806],[600,848,566,902],[528,960,522,1118],[522,1190,560,1300],[602,1410,602,1540],[602,1680,560,1770],[500,1880,356,1900],[24,1900],[0,1900,0,1876]]);mark(26,34,27,crimson2);c.fillStyle=crimson2;text("SULTANATE OF",26,76,58,10);text("OMAN",26,98,58,23,"left",sans,"700");text("EXPO 2025 OSAKA",26,108,58,7);c.fillStyle=gold2;text("café menu",106,84,306,56,"left",sans,"700");shape(gold2,[[30,146],[50,122],[412,122],[412,170],[50,170]]);c.fillStyle="#fff";text("ご注文は店内にて。",54,155,158,20);text("Please Order Inside",218,155,184,19);const head=(t,y)=>{c.fillStyle=ink;text(t,26,y,200,33,"left",sans,"700");curve(1.6,[[24,y+17],[408,y+17]],"#b59b5c")};const item=(y,ja,en,price,at,...notes)=>{c.fillStyle=ink;text(ja,26,y,250,17);text(en,26,y+22,230,15);for(const[t,v]of price)text(t,404,y+at+v,86,23,"right");notes.forEach((t,i)=>text(t,26,y+50+16*i,372,11,"left",sans,"400"))};const best=(x,y)=>{disc(crimson2,x,y,26,14);c.fillStyle="#fff";text("おすすめ品",x,y+4,42,10,"center")};const small=(t,y)=>{c.fillStyle=ink;text(t,312,y,62,13,"right")};head("Coffee",238);item(294,"カフワ（オマーン・コーヒー）","KAHWA (Omani Coffee)",[["¥750",0],["¥800",24]],-14,"カルダモンやクローブのスパイスの香りが広がる","個性的な味わいのコーヒー。");small("Hot",281);small("Iced",305);best(250,264);item(401,"オマーン・ルヴァン・ラテ","Omani Luban Latte",[["¥900",0]],3,"コーヒーにオマーン産のフランキンセンスが香るラテ。");small("Hot/Iced",404);item(497,"オマーン・デーツ・ラテ","Omani Dates Latte",[["¥900",0]],3,"コーヒーにオマーンで愛されている","デーツシロップが入ったラテ。");small("Hot/Iced",500);head("Tea",634);item(690,"オマーン・ルヴァン・アイスティー","Omani Luban Iced Tea",[["¥850",0]],0,"オマーン産フランキンセンスの爽やかな香りに癒される味わいが","特徴のアイスティー。");head("Others",826);item(878,"ローズ・ヨーグルト・スムージー","Rose Yogurt Smoothie",[["¥850",0]],2);item(958,"ローズソフトクリーム","Rose Soft Ice Cream",[["¥800",0]],4);item(1041,"ザクロジュース","Pomegranate Juice",[["¥750",0]],6);head("Sweets",1144);item(1194,"ハルワ餅","Halwa Mochi",[["¥650",0]],36,"オマーンの伝統的なデザート「ハルワ」をお餅で包んだ大福餅。",'Traditional Omani dessert "Halwa" wrapped in soft mochi rice cake.');best(160,1211);item(1302,"ハルワ タマル タリーヤ","Dates Soft Cookie",[["¥650",0]],14,"砂糖不使用。デーツの自然な甘みと贅沢なカシューナッツ入りの","ソフト焼き菓子。","Soft baked treat made without sugar,","using the natural sweetness of dates and topped with rich","cashew nuts.");item(1444,"ラズィーズ ルブ タマル","Dates Cake",[["¥650",0]],36,"カルダモンとシナモンの香りが広がる、デーツの風味豊かなケーキ。","Dates cake with the aromatic flavors of cardamom and cinnamon.");item(1552,"ラズィーズ ルブ ティーン","Fig Cake",[["¥650",0]],36,"甘酸っぱくてジューシーなイチジクを使ったケーキ。","Sweet and tangy fig cake.");for(const[x,y,a]of[[74,1680,40],[118,1722,46]]){disc("#6b4128",x,y,a*1.1,a*.9,.4);disc("#2b1a18",x,y,a*.32,a*.24,.3);for(const q of[.6,2.6,4.6])curve(6,[[x+a*.55*Math.cos(q-.4),y+a*.5*Math.sin(q-.4)],[x+a*.86*Math.cos(q),y+a*.72*Math.sin(q),x+a*.55*Math.cos(q+.5),y+a*.5*Math.sin(q+.5)]],"#cf9f5f")}shape("#51301f",[[258,1734],[274,1790],[320,1806,366,1790],[384,1734]]);disc("#744528",321,1732,64,34);disc("#2b1a18",321,1728,18,11);for(const q of[-36,34])curve(6,[[321+q,1722],[321+q*1.25,1734,321+q,1744]],"#cf9f5f");c.fillStyle=ink;text("ハルワ タマル タリーヤ",98,1796,150,13,"center");text("Dates Soft Cookie",98,1814,130,12,"center");text("ラズィーズ ルブ タマル",321,1832,150,13,"center");text("Dates Cake",321,1850,90,12,"center");curve(5,[[520,70],[506,62,509,52],[522,46,520,30],[523,8]]);curve(5,[[530,70],[544,62,541,52],[528,46,530,30],[527,8]]);curve(5,[[492,82],[525,64,558,82],[556,104],[592,150,566,190],[528,218,484,190],[458,150,494,104],[492,82]]);curve(4,[[492,84],[525,98,558,84]]);curve(5,[[492,130],[486,92,424,96]]);curve(4,[[484,146],[474,106,424,96]]);curve(6,[[560,98],[604,68,612,104],[606,140,574,146]]);curve(4,[[506,172],[500,142,526,146],[546,152,530,172],[518,186,548,186]]);for(const[x,y,a]of[[424,218,20],[472,240,24]]){curve(4,[[x-a,y],[x,y+9,x+a,y],[x+a*.7,y+a*1.7],[x,y+a*2,x-a*.62,y+a*1.7],[x-a,y]]);curve(3,[[x-a,y],[x,y-9,x+a,y]])}curve(3,[[418,200],[404,184,420,172],[434,160,424,146]]);curve(3,[[430,200],[420,186,432,174]]);c.save();c.translate(446,360);c.rotate(Math.PI/2);c.fillStyle=crimson2;text("café",0,0,410,176,"left",sans,"700");c.restore();c.restore()}var etch={columns:14,width:3584,height:910,split:432};function etching(scale=1){const canvas=document.createElement("canvas");canvas.width=etch.width*scale;canvas.height=etch.height*scale;const c=pen(canvas.getContext("2d"),inside_type_default);c.scale(scale,scale);c.fillStyle="#000";c.fillRect(0,0,etch.width,etch.height);c.lineCap="round";c.lineJoin="round";let seed=1517;const r=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;const tau=Math.PI*2;const X=(k,a)=>(etch.columns-1-k+a)*256,U=b=>b*etch.split,L=b=>etch.split+b*(etch.height-etch.split);const ink=a=>`rgba(255,255,255,${a})`;function stroke(w,a,dash=[]){c.lineWidth=w;c.strokeStyle=ink(a);c.setLineDash(dash);c.stroke();c.setLineDash([])}function path(p,w=1.6,a=.8,dash){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));stroke(w,a,dash)}function dot(x,y,s=1.3,a=.8){c.fillStyle=ink(a);c.beginPath();c.arc(x,y,s,0,tau);c.fill()}function ring(x,y,s,w=1.5,a=.7,dash){c.beginPath();c.arc(x,y,s,0,tau);stroke(w,a,dash)}function rings(x,y,s,n){for(let i=1;i<=n;i++)ring(x,y,s*i/n,2.2,.72,[.1,4.6]);dot(x,y,2.4,.9)}function spiral(x,y,s,turn,dir=1,a0=0){const N=Math.round(turn*132);for(let i=0;i<N;i++){const t=(i+r()*.6)/N,a=a0+dir*t*turn*tau,q=s*(.05+.95*Math.pow(t,.86)),h=s*(.055+.125*t);for(let j=0;j<2;j++){const w=q-h*(.1+.62*j)+h*.2*r(),b=a+dir*(.62+.35*r()),u=x+w*Math.cos(a),v=y+w*Math.sin(a),l=h*(.55+.5*r());path([[u,v],[u+l*Math.cos(b),v+l*Math.sin(b)]],1.15,(.34+.5*r())*(j?.72:1))}if(i%2)dot(x+(q+h*.72)*Math.cos(a),y+(q+h*.72)*Math.sin(a),1.15+.6*r(),.75)}for(const z of[0,-.055,-.11]){const p=[];for(let i=0;i<=90;i++){const t=i/90,a=a0+dir*t*turn*tau,q=s*(.05+.95*Math.pow(t,.86))+s*z*t;p.push([x+q*Math.cos(a),y+q*Math.sin(a)])}path(p,1.7,.72,[.1,3.7])}}function jelly(x,y,s,tail=1){for(let i=-7;i<=7;i++){const t=i/7,p=[];for(let j=0;j<=10;j++){const v=j/10;p.push([x+s*t*Math.sin(Math.PI*(.12+.4*v)),y-s*.82*Math.cos(Math.PI*.5*v)*Math.sqrt(Math.max(0,1-t*t*.55))])}path(p,1.9,.74,[.1,3.2]);path([[x+s*t*.98,y],[x+s*t*(.9+.08*r()),y+s*tail*(.75+.5*r())]],1.5,.58,[.1,3.9])}for(let i=0;i<120;i++)dot(x+s*(r()*2-1)*.92,y+s*(r()*1.5-.72),1.1,.5)}function shell(x,y,s,flat2=1){for(let i=-5;i<=5;i++){const p=[];for(let j=0;j<=14;j++){const v=-1+j/7,h=Math.sqrt(Math.max(0,1-v*v));p.push([x+s*h*i/5.4,y+s*v*flat2])}path(p,2,.66,[.1,4])}for(let i=0;i<150;i++){const a=r()*tau,q=s*Math.sqrt(r());dot(x+q*Math.cos(a),y+q*Math.sin(a)*flat2,1.2,.45)}}function burst(x,y,s,n=22){for(let i=0;i<n;i++){const a=i*tau/n+r()*.1,h=s*(.68+.32*r());path([[x+s*.12*Math.cos(a),y+s*.12*Math.sin(a)],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.4,.66);for(const g of[.45,.65,.84])for(const z of[-.34,.34])path([[x+h*g*Math.cos(a),y+h*g*Math.sin(a)],[x+h*(g+.17)*Math.cos(a+z*.55),y+h*(g+.17)*Math.sin(a+z*.55)]],1,.55)}rings(x,y,s*.18,2)}function flower(x,y,s){for(let k=0;k<3;k++)for(let i=0;i<12;i++){const a=(i+.5*(k%2))*tau/12,q=s*(.36+.27*k),w=s*.12;c.beginPath();c.arc(x+q*Math.cos(a),y+q*Math.sin(a),w,0,tau);stroke(1.5,.72)}rings(x,y,s*.23,3)}function frond(x,y,len,a,n=11){const p=[];for(let i=0;i<=n;i++){const t=i/n,b=a+.22*Math.sin(t*2.4),u=x+len*t*Math.cos(b),v=y+len*t*Math.sin(b),h=len*.25*Math.sin(Math.PI*(.16+.8*t));p.push([u,v]);if(i)for(const z of[-1,1]){const g=b+z*.82,X1=u+h*Math.cos(g),Y1=v+h*Math.sin(g);c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+h*.62*Math.cos(g-z*.42),v+h*.62*Math.sin(g-z*.42),X1,Y1);c.quadraticCurveTo(u+h*.62*Math.cos(g+z*.42),v+h*.62*Math.sin(g+z*.42),u,v);stroke(1.3,.72)}}path(p,1.7,.8)}function starStem(x,y,h){path([[x,y],[x+h*.1,y-h]],1.1,.5);for(let i=1;i<6;i++){const u=x+h*.1*i/5,v=y-h*i/5;for(let j=0;j<8;j++){const a=j*tau/8;path([[u,v],[u+h*.085*Math.cos(a),v+h*.085*Math.sin(a)]],1.2,.74)}}}function wing(x,y,s,a){for(let i=0;i<150;i++){const t=r(),b=a+(t-.5)*1,h=s*(.35+.65*Math.sin(t*Math.PI))*(.55+.5*r()),g=.25+.7*r(),z=b+.5*(r()-.5);path([[x+h*g*Math.cos(b),y+h*g*Math.sin(b)],[x+(h*g+7+9*r())*Math.cos(z),y+(h*g+7+9*r())*Math.sin(z)]],1,.22+.4*r(),r()<.5?[.1,3]:[])}}function streaks(k,y0,y1,a,n,len=17){for(let i=0;i<n;i++){const x=X(k,r()),y=y0+(y1-y0)*r(),h=len*(.4+r());path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.6,.3+.5*r(),[.1,4])}}function dome(k,a0,a1,b,h){for(let j=0;j<16;j++){const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push([X(k,a0+(a1-a0)*t),U(1)-(U(1)-U(b))*Math.sin(Math.PI*t)*(1-j/16)*h])}path(p,1.5,.36,[.1,4.4])}}for(let i=0;i<17e3;i++)dot(r()*etch.width,r()*etch.height,.5+r()*1.15,.14+r()*.5);for(let i=0;i<9500;i++){const x=r()*etch.width,y=r()*etch.height,a=.9*Math.sin(x*.0061+1.3*Math.sin(y*.011))+.8*Math.cos(y*.0083-x*.0021)-.35,w=.5+.5*Math.sin(x*.0127+2.2*Math.sin(y*.0093));if(r()>.25+.75*w)continue;const h=4+13*r();path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],.9+.7*r(),.16+.42*r()*w,r()<.5?[.1,3.6]:void 0)}spiral(X(0,.74),U(.36),134,3.1,1,.4);jelly(X(0,1),U(.52),36,1.5);spiral(X(0,.58),U(.78),96,2.7,-1,2);jelly(X(0,.24),U(.93),40,.4);for(let j=0;j<5;j++)ring(X(0,1),L(.03),34+j*15,2,.62,[.1,4.4]);burst(X(0,.39),L(.28),70,30);burst(X(0,.39),L(.28),46,19);for(const[a,b,s]of[[.31,.51,58],[.85,.5,60],[.2,.76,58],[.57,.68,62],[.92,.8,56],[.22,.95,54],[.62,.96,58]])rings(X(0,a),L(b),s,9);spiral(X(1,.8),U(.2),84,2.8,1,2.6);jelly(X(1,.55),U(.36),46,.75);for(let i=0;i<150;i++){const a=-.5+i*.0262,q=84+9*r();path([[X(1,.54)+q*Math.cos(a),U(.36)+q*Math.sin(a)],[X(1,.54)+(q+19)*Math.cos(a+.26),U(.36)+(q+19)*Math.sin(a+.26)]],1.2,.4+.45*r())}for(let i=0;i<64;i++){const t=i/63,x=X(1,.03)+74*t,y=U(.33)-96*t;for(const z of[-1,1])path([[x,y],[x+z*(8+15*Math.sin(t*3))-6,y-16-6*r()]],1.1,.55)}wing(X(1,.42),U(.85),104,-2.72);wing(X(1,.48),U(.85),118,-.52);dome(1,.02,.98,.86,1);for(const[a,b,s]of[[.56,.1,66],[.3,.31,70],[.86,.31,66]]){burst(X(1,a),L(b),s,28);burst(X(1,a),L(b),s*.62,17)}for(const a of[.2,.55,.88])rings(X(1,a),L(.92),50,8);const smooth=t=>t*t*(3-2*t),wx=t=>X(5,.42)+t*(X(2,.46)-X(5,.42)),mid=t=>U(.67-.2*smooth(Math.min(1,t*1.3)));const half=t=>U(.022+.135*Math.pow(Math.sin(Math.min(1,t*1.22)*Math.PI/2),1.5)),at=(t,q)=>[wx(t),mid(t)+q*half(t)];const run=(q,a=0,b=1)=>Array.from({length:49},(_,i)=>at(a+(b-a)*i/48,q));path(run(-1,0,.985),2.4,.95);path(run(1,0,.8),1.5,.6);const[hx,hy]=at(1,0),hh=half(1);c.beginPath();c.moveTo(...at(.985,-1));c.quadraticCurveTo(hx+15,hy-hh,hx+17,hy-hh*.5);c.quadraticCurveTo(hx+19,hy+hh*.45,hx+4,hy+hh*.74);c.quadraticCurveTo(hx-20,hy+hh*.86,...at(.8,.8));stroke(2.4,.95);for(let j=0;j<11;j++)for(let i=0;i<74;i++){const t=.03+.9*(i+.5*(j%2))/74+.004*r(),q=-.94+j*.115,[x,y]=at(t,q),w=4.4+3.2*t;c.beginPath();for(let m=0;m<=6;m++){const a=m*tau/6+.4;m?c.lineTo(x+w*Math.cos(a),y+w*.62*Math.sin(a)):c.moveTo(x+w*Math.cos(a),y+w*.62*Math.sin(a))}stroke(1.15,.86-.062*j)}for(let j=0;j<7;j++)path(run(.28+.11*j,.06,.78),1,.42,[.1,4.5]);for(let i=0;i<34;i++){const t=.86+.13*r(),q=-.7+1.2*r(),a=r()*3;const[x,y]=at(t,q);path([[x,y],[x+24*Math.cos(a),y+15*Math.sin(a)]],1.1,.6)}path([at(.985,.93),at(.9,1.06),at(.8,1),at(.72,.86)],3.2,.96);path([at(.97,1.03),at(.88,1.16),at(.79,1.08)],1.8,.8);{const[x,y]=at(.715,.52);ring(x,y,5,2,.95);dot(x,y,2,1);path([[x-9,y-6],[x,y-9],[x+9,y-5]],1.3,.8)}for(const[a,z]of[[.56,1],[.63,.75]]){const[x,y]=at(a,.9);for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+j*4,y);c.quadraticCurveTo(x-22*z+j*4,y+26*z,x-62*z+j*7,y+48*z);stroke(1.6,.86-.1*j)}c.beginPath();c.moveTo(x-62*z,y+48*z);c.quadraticCurveTo(x-20*z,y+52*z,x+18,y+4);stroke(1.6,.8)}for(const[ex,ey]of[[-.42,.6],[-.26,.94]])for(let j=0;j<9;j++){const[x,y]=at(0,-1+j*.25);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X(5,.14),U(.7)+j*1.5,X(5,ex+.45)-18+j*3.4,U(ey)+j*3.1);stroke(1.35,.82-.04*j)}for(let i=0;i<54;i++){const k=3+2*r();ring(X(Math.floor(k),r()),U(.02+.2*r()),5+13*r(),1.5,.62)}for(let i=0;i<760;i++){const x=X(2,.02+.96*r()),y=U(.02+.93*r()),a=Math.atan2(y-U(.6),x-X(2,-.55)),h=10+34*r()*r();if(x<X(2,.46)&&Math.abs(y-U(.47))<62)continue;path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.2+.9*r(),.3+.55*r(),r()<.6?[.1,3.8]:[])}streaks(3,U(.62),U(.97),-.5,150,20);streaks(4,U(.6),U(.98),-.6,120);for(let i=0;i<6;i++)path([[X(4,.32)+i*5,U(.95)-i*6],[X(4,.46)+i*4,U(.78)-i*3]],2.4,.7);frond(X(2,.06),L(.12),150,-.32,9);frond(X(2,.52),L(.04),84,.24,7);for(const[a,b,h]of[[.12,.62,92],[.3,.52,86],[.55,.6,104],[.76,.55,88],[.92,.66,82]])starStem(X(2,a),L(b),h);for(const[a,b]of[[.18,.8],[.5,.76],[.82,.84]])flower(X(2,a),L(b),39);for(let j=0;j<7;j++){const p=[];for(let i=0;i<=30;i++)p.push([X(2,i/30),L(.99)-26*j*.55-44*Math.sin(Math.PI*i/30)]);path(p,2.6,.7,[.1,6.4])}for(let i=0;i<34;i++)starStem(X(2,.04+.92*r()),L(.24+.42*r()),34+26*r());for(let j=0;j<2;j++)for(let i=0;i<=15;i++){const t=i/15,x=X(2,0)+t*430,y=L(.86-.2*Math.sin(t*2.1))+j*34;dot(x,y,4.6-j,.9);if(i)path([[x-28,L(.86-.2*Math.sin((i-1)/15*2.1))+j*34],[x-14,y+7],[x,y]],1.6,.75);if(!j)for(const z of[-1,1])path([[x,y],[x+z*8,y-13]],1.4,.75)}for(let j=0;j<8;j++)for(let i=0;i<34;i++){const x=X(2,(i+.5*(j%2))/34),y=L(.99)-j*9;if(y>L(.86-.2*Math.sin((x-X(2,0))/430*2.1))+44)dot(x,y,1.7,.75)}const ox=X(3,.55),oy=L(.42);for(const z of[-1,1]){for(let j=0;j<3;j++)path([[ox+z*(9+j*2.4),oy-29],[ox+z*(17+j*2),oy-88],[ox+z*(32+j*1.6),oy-176]],1.7,.92);for(let j=0;j<11;j++)path([[ox+z*(9+j*.9),oy-33-j*6],[ox+z*(16+j*.9),oy-36-j*6]],1.4,.8);c.beginPath();c.moveTo(ox+z*17,oy-19);c.quadraticCurveTo(ox+z*44,oy-43,ox+z*58,oy-27);c.quadraticCurveTo(ox+z*40,oy-9,ox+z*17,oy-10);stroke(2,.9);path([[ox+z*19,oy-24],[ox+z*17,oy+8],[ox+z*9,oy+49],[ox,oy+56]],2,.92);path([[ox+z*16,oy-2],[ox+z*9,oy+3]],3,.95);path([[ox+z*9,oy+41],[ox+z*3,oy+45]],2.4,.95)}for(let i=0;i<9;i++){const q=-1+i/4;path([[ox+q*15,oy-24],[ox+q*13,oy+4],[ox+q*7,oy+40]],1,.55,[4,3])}for(let i=0;i<13;i++){const q=i/12;path([[ox-12+24*q,oy-30+5*Math.sin(q*9)],[ox-9+18*q,oy-14]],1.5,.8)}for(let i=0;i<30;i++){const t=i/29;c.beginPath();c.moveTo(ox-17+8*t,oy-4+50*t);c.quadraticCurveTo(ox-44+20*t,oy+22+42*t,ox-78+46*t,oy+34+46*t);c.quadraticCurveTo(ox-104+62*t,oy+62+40*t,ox-92+66*t,oy+118+20*r());stroke(1.15,.42+.36*r(),i%3?[]:[.1,3.4])}for(let i=0;i<13;i++)path([[ox+9-i*.6,oy+44+i*5],[ox+16-i*.9,oy+82+i*5],[ox+10-i*2,oy+118+i*2]],1.15,.5);frond(X(3,.14),L(.78),160,-1.42,12);for(let j=0;j<5;j++)for(let i=0;i<17;i++)ring(X(3,(i+.5*(j%2))/17),L(.8)+j*15+7*Math.sin(i*.6),5.2,1.7,.7);rings(X(4,.2),L(.24),39,6);flower(X(4,.2),L(.24),46);for(let i=0;i<6;i++){const y=L(.12+.075*i);path([[X(4,.55),y],[X(4,.78),y-5]],6,.6);dot(X(4,.8),y-5,5,.94)}for(let j=0;j<9;j++)for(let i=0;i<8;i++)ring(X(4,.24+.5*((i+.5*(j%2))/8)),L(.54)+j*17,6.4,1.8,.66);for(let i=0;i<9;i++)path([[X(4,.32),L(.99)],[X(4,.32)+(i-4)*12,L(.88)],[X(4,.32)+(i-4)*4,L(.8)]],1.5,.7);for(const[a,b,s]of[[.28,.22,54],[.62,.42,60],[.22,.68,46],[.72,.86,50]])rings(X(6,a),U(b),s,8);for(const[a,b,s]of[[.32,.2,48],[.7,.36,43],[.3,.58,50],[.74,.78,46]])flower(X(6,a),L(b),s);rings(X(5,.7),U(.13),40,6);flower(X(5,.28),U(.9),44);flower(X(5,.66),L(.32),42);rings(X(5,.26),L(.64),40,6);flower(X(5,.72),L(.86),36);for(let i=0;i<46;i++){const x=X(6,0)+r()*512,y=L(r());ring(x,y,3+6*r(),1.3,.55);if(i%3===0)rings(x+18*r(),y+14*r(),8+7*r(),2)}for(let i=0;i<70;i++){const x=X(2,r()),y=L(.1+.62*r()),h=6+5*r();for(let j=0;j<6;j++){const a=j*tau/6+i;path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.1,.4+.4*r())}}for(let i=0;i<240;i++){const x=X(1,0)+r()*512,y=L(.36+.6*r()),a=-1.1+.5*r(),h=5+9*r();path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.2,.25+.4*r())}for(let i=0;i<44;i++){const x=X(4,.02)+r()*250,y=L(.04+.9*r());dot(x,y,2.6,.7)}for(let i=0;i<62;i++){const a=.12+1.5*i/61;path([[X(10,.3),U(-.02)],[X(10,.3)+300*Math.cos(a),U(-.02)+(180+130*r())*Math.sin(a)]],1.1,.4,[2,5])}for(const[k,a,b,s]of[[10,.5,.53,62],[9,.18,.36,50]]){for(let j=0;j<7;j++){c.beginPath();c.ellipse(X(k,a),U(b),s*(1-j*.07),s*.7*(1-j*.07),-.14,Math.PI*.92,Math.PI*2.06);stroke(1.7,.76,[.1,3.8])}path([[X(k,a)-s,U(b)+12],[X(k,a)-s*.2,U(b)+s*.62],[X(k,a)+s*.52,U(b)+s*.5],[X(k,a)+s*1.02,U(b)+8]],1.9,.84);path([[X(k,a)+s*.3,U(b)+6],[X(k,a)+s*.7,U(b)+14],[X(k,a)+s*.92,U(b)+3]],2.2,.85)}for(let j=0;j<9;j++){const p=[];for(let i=0;i<=30;i++){const t=i/30;p.push([X(11,.02+t*.9),U(.3+.42*t*t)-60*Math.sin(Math.PI*t)+j*7])}path(p,1.5,.58,[2,4])}for(let j=0;j<46;j++){const p=[];for(let i=0;i<9;i++){const t=(j+i*.4)/46;p.push([X(10,0)+t*690,U(.84)-34*Math.sin(t*5.6)+j%6*8-i*1.5])}path(p,2,.66)}shell(X(8,.4),U(.42),30,.8);for(const z of[-1,1])path([[X(8,.4)+z*18,U(.42)-20],[X(8,.4)+z*31,U(.42)-42],[X(8,.4)+z*40,U(.42)-68]],3,.8);streaks(9,U(.04),U(.96),1.36,250);streaks(8,U(.04),U(.96),.5,250);shell(X(10,.86),L(.36),49,1.12);ring(X(10,.86),L(.36),50,2.2,.9);for(let j=0;j<8;j++)path([[X(9,.05)+j*13,L(.2+.04*j)],[X(9,.94),L(.36+.06*j)]],2.6,.74,[.1,6.6]);for(let i=0;i<9;i++)frond(X(8,.56),L(.9),170+20*r(),-2.45+i*.23,8);return canvas}import*as T from"./lib/three.module.min.js";var pose={x:-164.45718384,z:16.68708038,c:.99990455577,s:-.01381572259};var room={west:2.45,glass:8.1,screen:8.2,mirror:-4.6,part:-21.1,film:-21.3,north:-41,ceiling:4.95,plinth:.22,rail:2.42,top:4.45,entry:[-8.3,-5.3],leave:[-25.3,-22.3],door:2.35,pass:[4.3,6.4],passTop:2.84};var shop={west:-5.6,east:-.12,back:-39.3,door:-35.09,bar:-32.14,rear:-30.12,inner:-3.42,floor:.012,porch:{front:-5.71,back:-3.555,north:-34.97,south:-32.26,top:2.45},low:2.86,high:3.25,step:-3.5,cafe:2.62,niche:{a:-5.25,b:-1.6,top:2.58,r:.5},arch:{a:-38.7,b:-37.77,top:2.5,r:.465},counter:{u:-2.05,d:-38.05,half:.72,r:.48},panel:{u:-3.33,y:1.77,r:.85}};var f=n=>{const s=String(+n.toFixed(6)),t=/[.e]/.test(s)?s:s+".";return n<0?`(${t})`:t};var rect=([x,y,w,h])=>`vec4(${[x/board,1-(y+h)/board,w/board,h/board].map(f).join(",")})`;var common=`
 uniform float captureFloor;
 uniform sampler2D grain,s15Print,s15Etch;
 varying vec3 P,Q;
 varying vec2 panel;
 varying vec4 paint;
 vec3 local15(vec3 w){
   vec2 r=w.xz-vec2(${f(pose.x)},${f(pose.z)});
   return vec3(${f(pose.c)}*r.x-${f(pose.s)}*r.y,w.y,${f(pose.s)}*r.x+${f(pose.c)}*r.y);
 }
 vec3 turn15(vec3 v){return vec3(${f(pose.c)}*v.x-${f(pose.s)}*v.z,v.y,${f(pose.s)}*v.x+${f(pose.c)}*v.z);}
 float floor15(float d){return .502+.0052*(clamp(d,-46.27,-1.93)+1.93);}
 float hash15(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise15(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash15(i),hash15(i+vec2(1.,0.)),u.x),mix(hash15(i+vec2(0.,1.)),hash15(i+vec2(1.,1.)),u.x),u.y);
 }
 float cloud15(vec2 p){return .53*noise15(p)+.27*noise15(p*2.03+7.1)+.13*noise15(p*4.11+3.7)+.07*noise15(p*8.3+1.9);}
 float line15(float x,float w){float d=max(fwidth(x),.0001);return 1.-smoothstep(w,w+d,abs(x));}
 // 回廊の東壁から上映室へ抜ける隠し扉の目地。遠くでは薄めて途切れとちらつきを防ぐ。
 float seam15(float d,float h){
   float w=max(fwidth(d),fwidth(h)),up=max(line15(d+37.4,.004),max(line15(d+36.35,.004),line15(d+35.25,.004)))*step(h,2.384);
   return max(up,line15(h-2.38,.004)*step(-37.4,d)*step(d,-35.25))*min(1.,.010/max(w,.0001));
 }
 // 天井ガラスを流れる水。上の一点の明暗を、光の進む向きに床と壁へ延ばす。
 float water15(vec2 p){
   float t=time*.55;
   vec2 q=p+.11*vec2(noise15(p*3.1+vec2(0.,t)),noise15(p*2.7-vec2(t,4.)));
   float a=noise15(q*vec2(8.8,14.6)+vec2(.3*t,t)),b=noise15(q*vec2(15.,26.)-vec2(t*.4,t*1.4));
   float far=length(fwidth(p))*15.;
   return mix(smoothstep(.34,.75,a*.62+b*.38),.47,smoothstep(.45,1.5,far));
 }
`;var shows=`
 // 写真の床の水紋。青地に白い輪郭が巻く。
 vec3 marble15(vec2 p,float fine){
   float t=time*.09;
   vec2 a=vec2(cloud15(p*.55+vec2(t,2.)),cloud15(p*.55+vec2(5.2,-t)));
   vec2 b=vec2(noise15(p*1.3+4.2*a+t),noise15(p*1.3+4.2*a+vec2(8.3,2.8)));
   float n=cloud15(p*(1.05+fine)+3.1*b);
   float ridge=pow(1.-abs(2.*n-1.),7.);
   float pale=smoothstep(.54,.75,n)*smoothstep(.36,.72,a.x);
   vec3 col=mix(vec3(.012,.012,.105),vec3(.075,.105,.70),smoothstep(.26,.63,n));
   col=mix(col,vec3(.31,.55,.90),pale);
   col+=vec3(.46,.61,.63)*ridge*smoothstep(.38,.65,b.y)*.72;
   vec2 cell=floor(p*7.),spot=fract(p*7.)-.5;
   float h=hash15(cell);
   col+=vec3(.68,.75,.86)*step(.93,h)*(1.-smoothstep(.03,.11,length(spot+.3*vec2(h*9.-8.7,.2))));
   return col;
 }
 // 発光壁と床投影の交替。白紫→薄緑→青の順は写真、秒数は動画の目測で約90秒。
 float glow15(){float t=fract(time/90.+.49);return .06+.94*smoothstep(.12,.16,t)*(1.-smoothstep(.83,.88,t));}
 vec3 tone15(){
   float t=fract(time/90.+.49);
   vec3 a=vec3(.80,.80,1.02),b=vec3(.85,.95,.86),c=vec3(.58,.72,1.06);
   return mix(mix(a,b,smoothstep(.36,.44,t)),c,smoothstep(.59,.67,t));
 }
 vec3 etch15(vec2 dy){
   float x=(${f(room.mirror)}-dy.x)/${f((room.mirror-room.part)/14)};
   float lower=step(dy.y,${f(room.rail)});
   float v=lower>.5?(dy.y-${f(room.plinth)})/${f(room.rail-room.plinth)}*.525275:.525275+(dy.y-${f(room.rail)})/${f(room.top-room.rail)}*.474725;
   vec2 at=vec2(1.-x/14.,clamp(v,0.,1.));
   // 刻みの周りに回る光は、粗い段の画素で近似する。
   float ink=min(1.,texture2D(s15Etch,at).r*1.15+.55*textureLod(s15Etch,at,2.6).r+.35*textureLod(s15Etch,at,4.4).r);
   float all=glow15(),alone=step(1.,x)*step(x,2.)*(1.-lower)*(1.-all);
   // 消灯の間は、鏡から二列目の上段だけが藤色に残る。
   float on=max(all,alone*.80);vec3 tone=mix(tone15(),vec3(.80,.76,1.05),step(all,alone*.80));
   // 小口から光が入り、端ほど地が明るい。
   float edge=lower>.5?v/.525275:(v-.525275)/.474725;
   float side=abs(fract(x)-.5)*2.;
   float bright=.20+.24*pow(edge,5.)+.16*pow(1.-edge,4.)+.09*pow(side,6.);
   vec3 col=tone*on*(bright*vec3(.60,.65,.80)+1.18*pow(ink,.82));
   col+=(1.-on)*(vec3(.012,.016,.045)+ink*vec3(.025,.033,.07));
   float mull=1.-smoothstep(.022,.030,min(fract(x),1.-fract(x)));
   float bar=1.-smoothstep(.012,.02,abs(dy.y-${f(room.rail)}));
   return mix(col,vec3(.012,.013,.018),max(mull,bar));
 }
 float slot15(vec2 p,float u,float pitch,float len,float w){
   float z=(fract(p.y/pitch)-.5)*pitch,x=p.x-u;
   float inside=step(abs(z),len*.5)*step(abs(x),w*.5);
   float rim=1.-step(abs(z),len*.5-.018)*step(abs(x),w*.5-.016);
   return inside*(rim>.5?.8:.22+.5*step(.52,fract(x/.0145)));
 }
 // 上映室の床。写真は暗い地に細い水色の縁取りと白い粒が散る。
 vec3 ripple15(vec2 p){
   float t=time*.05;
   vec2 a=vec2(cloud15(p*.8+vec2(t,0.)),cloud15(p*.8+vec2(5.2,-t)));
   vec2 b=p*5.2+3.6*a;b+=.9*vec2(noise15(b*1.7),noise15(b*1.7+9.));
   float n=cloud15(b),wide=cloud15(p*.42+3.)-.5,m=n+.42*wide;
   vec3 col=mix(vec3(.040,.040,.078),vec3(.080,.070,.45),smoothstep(.24,.47,m));
   col=mix(col,vec3(.19,.27,.74),smoothstep(.49,.71,m));
   float w=max(fwidth(n),.0008),thin=min(1.,.022/w);
   float rim=(1.-smoothstep(.005,.013+w,abs(n-.575)))+.6*(1.-smoothstep(.004,.010+w,abs(n-.445)));
   col+=vec3(.27,.52,.70)*rim*thin*smoothstep(.40,.60,a.y);
   for(int i=0;i<2;i++){
     vec2 g=p*(i==0?6.3:2.6),c=floor(g);float h=hash15(c+float(i)*31.);
     vec2 o=vec2(hash15(c+5.3),hash15(c+2.9))*.7+.15;
     col+=vec3(.66,.72,.84)*step(i==0?.80:.86,h)*(1.-smoothstep(.05,.11,length(fract(g)-o)))*min(1.,.3/max(.0001,length(fwidth(g))));
   }
   return col;
 }
 vec3 film15(vec2 p){
   vec2 q=p*vec2(.19,.27);
   float n=cloud15(q*2.2+vec2(time*.012,0.)+1.6*cloud15(q*1.7+3.));
   vec3 col=mix(vec3(.018,.032,.115),vec3(.080,.135,.375),smoothstep(.24,.70,n));
   col+=vec3(.13,.21,.36)*pow(smoothstep(.48,.83,n),1.5);
   for(int i=0;i<2;i++){
     float k=i==0?2.3:5.1;vec2 g=p*k,c=floor(g);float h=hash15(c+float(i)*19.);
     vec2 o=vec2(hash15(c+3.1),hash15(c+8.7))*.7+.15;
     float s=(i==0?.075:.062)*(.55+.45*sin(time*1.1+h*40.));
     col+=mix(vec3(.35,.86,.70),vec3(.75,.85,1.),step(.86,h))*step(.68,h)*(1.-smoothstep(s*.35,s,length(fract(g)-o)));
   }
   return col;
 }
 vec3 word15(vec3 col,vec2 p,vec2 centre,float high,vec4 at,float ratio,float power,float pixel){
   float level=max(0.,log2(max(.0001,pixel*at.w*2048./high)));
   // 画面の座標は北へ増えるので、見る側からは左向き。文字は戻して読む。
   vec2 q=vec2(centre.x-p.x,p.y-centre.y)/vec2(high*ratio,high)+.5;
   if(q.x<-.12||q.x>1.12||q.y<-.12||q.y>1.12)return col;
   float ink=0.,halo=0.;
   if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)ink=textureLod(s15Print,at.xy+q*at.zw,level).a;
   for(int i=0;i<8;i++){
     float a=float(i)*.7854;vec2 r=q+vec2(cos(a)/ratio,sin(a))*.022;
     if(r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.)halo+=textureLod(s15Print,at.xy+r*at.zw,level).a;
   }
   return mix(col+vec3(.33,.25,.36)*halo*.125*power,vec3(1.12,1.04,.98),ink*power);
 }
 // 東の長い面は南端から北へ、北の妻面は東の角から西へ続く一枚の画面。
 vec3 screen15(vec2 p){
   vec3 col=film15(p);
   float pixel=max(length(dFdx(p)),length(dFdy(p)));
   col=word15(col,p,vec2(7.4,2.62),1.92,${rect(print.water)},${f(print.water[2]/print.water[3])},1.,pixel);
   col=word15(col,p,vec2(11.6,3.18),.52,${rect(print.human)},${f(print.human[2]/print.human[3])},.56,pixel);
   col=word15(col,p,vec2(14.7,2.55),1.74,${rect(print.land)},${f(print.land[2]/print.land[3])},1.,pixel);
   vec2 m=p-vec2(10.9,3.75);float along=dot(m,normalize(vec2(1.,-.86)));
   float away=dot(m,normalize(vec2(.86,1.)));
   col+=vec3(.75,.8,1.)*exp(-abs(away)*95.)*smoothstep(-.02,1.15,along)*step(along,1.2);
   return col;
 }
 vec3 roomFloor15(vec3 q){
   float on=glow15(),far=${f(room.glass)}-q.x;
   vec3 lit=tone15()*(.50*exp(-far*.19)+.06)*vec3(.74,.77,.86);
   float patchy=.22+.62*smoothstep(.40,.62,cloud15(q.xz*.42+vec2(time*.02,1.7)));
   vec3 col=lit*on+marble15(q.xz*1.35,.35)*patchy*(1.08-on);
   col*=.92+.16*texture2D(grain,q.xz*1.7).g;
   float a=slot15(q.xz,4.35,2.4,1.02,.13)+slot15(q.xz+vec2(0.,1.2),7.62,2.4,1.05,.045);
   return mix(col,vec3(.17,.18,.23)*(.35+on*a),step(.01,a)*.72);
 }
 vec3 dark15(vec3 q){return vec3(.013,.014,.022)+tone15()*glow15()*.045*exp(-(${f(room.glass)}-q.x)*.2)+(1.-glow15())*vec3(.012,.018,.075);}
`;var store=`
 // 赤い塗り壁。玄関は外光と軒灯、店内は天井の灯で照らす。
 float lamp15(vec2 at,vec2 pitch,float up){vec2 r=(fract(at/pitch+.5)-.5)*pitch;return 1./(1.+1.7*(dot(r,r)+up*up));}
 vec3 light15(vec3 q,vec3 N,float e){
   if(q.x<-5.7){
     float lit=max(0.,dot(N,turn15(sun)));
     return mix((.70+.46*lit*(1.-.35*dusk))*vec3(1.,.985,.96),vec3(.30,.29,.29),e);
   }
   if(q.x<${f(shop.porch.back+.02)}&&q.z>${f(shop.porch.north-.02)}&&q.z<${f(shop.porch.south+.02)}){
     float t=smoothstep(-3.4,-5.9,q.x),h=clamp(q.y/2.45,0.,1.);
     vec3 day=(.74+.24*t+.10*(1.-h)*max(0.,.6-N.y))*vec3(1.,.985,.97);
     float down=lamp15(vec2(q.x+4.2,q.z+33.62),vec2(9.,.93),2.45-q.y);
     return mix(day,vec3(.25),e)+down*mix(.18,.84,e)*vec3(1.,.93,.83);
   }
   float top=q.z<${f(shop.door)}?(q.x<${f(shop.step)}?${f(shop.low)}:${f(shop.high)}):${f(shop.cafe)};
   float a=lamp15(q.xz+vec2(.42,.35),vec2(1.36,1.28),max(.62,top-q.y));
   return (.56+.74*a+.10*max(0.,N.y))*vec3(1.,.955,.90);
 }
 // 壁龕の縁までの距離。内側が正。
 float arch15(vec2 p,float half0,float top,float r){
   vec2 q=vec2(abs(p.x)-(half0-r),p.y-(top-r));
   return r-length(max(q,0.))-min(max(q.x,q.y),0.);
 }
 vec3 slate15(vec2 p,float edge){
   vec2 a=p*vec2(1.25,1.9);a+=.7*vec2(noise15(p*1.7+3.),noise15(p*1.3+11.));
   float n=cloud15(a*1.5),m=cloud15((a+vec2(.035,.06))*1.5);
   // 割れ肌の段と、上からの灯が作る陰影。
   float ledge=smoothstep(.47,.50,n)-smoothstep(.47,.50,m)+.6*(smoothstep(.60,.62,n)-smoothstep(.60,.62,m));
   vec3 col=mix(vec3(.40,.345,.318),vec3(.63,.555,.515),smoothstep(.28,.72,n));
   col*=.92+1.7*(n-m)+.20*ledge+.13*(noise15(p*46.)-.5);
   float x=fract((p.x+3.93)/.96)*.96;
   col*=1.-.82*max(line15(x-.004,.004),line15(x-.39,.004));
   return col*(.60+.80*exp(-edge*4.6))+vec3(1.,.97,.90)*.62*exp(-edge*34.);
 }
 // 喫茶の奥。ヘアラインの金属板に、弧の灯と波打つ光が映る。
 vec3 sheet15(vec2 p){
   float hair=noise15(vec2(p.x*3.,p.y*420.))*.5+noise15(vec2(p.x*9.,p.y*190.))*.5;
   float h=smoothstep(1.1,2.6,p.y);
   vec3 col=mix(vec3(.56,.22,.32),vec3(.50,.33,.41),h);
   col=mix(col,vec3(.73,.33,.50),.6*exp(-pow((p.y-1.56-.05*sin(p.x*2.1))/.17,2.)));
   col=mix(col,vec3(.40,.05,.08),.65*exp(-pow((p.y-2.05)/.17,2.)));
   col*=.88+.24*hair;
   for(int i=0;i<4;i++){
     float j=float(i),y=2.31+.052*j+.030*sin(p.x*(2.2+.35*j)+j*1.9)+.012*sin(p.x*5.3+j);
     float w=max(fwidth(p.y),.0022);
     col+=vec3(1.,.93,.78)*(exp(-pow((p.y-y)/(w*1.4),2.))*.62+.12*exp(-abs(p.y-y)*48.))*smoothstep(-2.75,-3.2,p.x);
   }
   vec2 c=p-vec2(${f(shop.panel.u)},${f(shop.panel.y)});
   float edge=${f(shop.panel.r)}-(c.x>0.?(c.y>0.?length(c):c.x):max(0.,c.y));
   if(c.x>-.02)col+=vec3(.86,.90,1.)*(.95*exp(-max(0.,edge)*38.)+.33*exp(-max(0.,edge)*6.));
   return col*(1.-.35*line15(fract((p.x+4.18)/1.22+.5)-.5,.0012));
 }
`;var main=`
 vec3 metal15(vec3 N,vec3 V,vec3 base,float e){
   vec3 r=reflect(-V,N);
   float up=smoothstep(-.35,.8,r.y);
   vec3 sky=mix(vec3(.62,.69,.77),vec3(.11,.12,.15),e);
   vec3 env=mix(vec3(.32,.30,.30)*(1.-.45*e),sky,up)+.14*sin(r.x*9.+r.y*13.)*(1.-.5*e);
   return base*(.34+.82*env)+.24*pow(1.-abs(dot(N,V)),4.);
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(cross(dFdx(Q),dFdy(Q)));
  vec3 eye=local15(cameraPosition),V=normalize(eye-Q);
  if(dot(N,V)<0.)N=-N;
  float k=floor(paint.w+.5),e=max(night,smoothstep(.12,.89,after));
  vec3 base=paint.rgb/255.,col=base;
  vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
  vec3 grit=texture2D(grain,face*.9).rgb;
  float h=Q.y-floor15(Q.z);
  vec3 ray=turn15(sun);
  if(k==9.){
    // 斜路の先。水天井の外なので、日向と天空光だけ。
    col=base*mix((.62+.52*max(0.,dot(N,ray))*(1.-.35*dusk))*vec3(1.,.99,.97),vec3(.30,.29,.29),e)*(.93+.12*grit.g);
  }else if(k==1.||k==2.){
    // 回廊。日向は水を通った光、日陰は天空光。夜は上端の灯で水影を映す。
    float t=(5.3-Q.y)/max(.05,ray.y),top=(6.4-Q.y)/max(.05,ray.y);
    float across=Q.x+ray.x*top;
    float open=smoothstep(-.05,.07,across)*(1.-smoothstep(2.02,2.14,across))*step(.03,ray.y);
    vec2 above=Q.xz+ray.xz*t;
    float incidence=max(0.,dot(N,ray));
    float shimmer=water15(above);
    float sky=.76+.17*clamp(h/4.7,0.,1.)+(k==2.?.10:0.);
    vec3 day=base*(sky*vec3(.95,.985,1.03)+open*(k==2.?incidence*(.16+.80*shimmer):(.35+.9*incidence)*(.20+.50*shimmer))*vec3(1.08,1.02,.92)*(1.-.35*dusk));
    float lamp=.5+.5*cos((Q.z+10.6)*6.2832/2.2);
    float pool=k==2.?.42+.30*lamp:.24+.46*lamp*smoothstep(.2,4.4,h);
    float moving=water15(vec2(Q.x*1.1+(k==2.?0.:h*.25),Q.z)*.92);
    vec3 dark=base*(pool*vec3(.80,.77,.74)+(k==2.?.33:.12)*moving*vec3(.79,.87,1.));
    col=mix(day,dark,e);
    if(k==1.){
      // 塗り壁の細かい凹凸と、二段目の継ぎ目。
      col*=.955+.09*grit.g+.024*(cloud15(face*vec2(.9,2.3))-.5);
      col*=1.-.055*line15(h-2.42,.004)-.10*exp(-h*7.)-.10*smoothstep(4.35,4.72,h);
      if(Q.x>1.5)col*=1.-.72*seam15(Q.z,h);
    }else if(k==2.){
      vec2 p=Q.xz*vec2(170.);
      float speck=noise15(p)*.6+noise15(p*2.1)*.4,shown=1.-smoothstep(.25,1.1,length(fwidth(p)));
      col*=.93+.16*grit.r+.40*(speck-.5)*shown;
      col*=1.-.10*line15(Q.x-1.045,.0016);
      col*=1.-.17*exp(-min(Q.x,2.09-Q.x)*12.);
    }
  }else if(k==3.){
    col=metal15(N,V,base,e);
  }else if(k==4.){
    col=base*(.72+.28*abs(N.y))*(.8+.3*grit.g)*mix(1.,.62,e);
  }else if(k==5.){
    col=base*1.5;
  }else if(k==6.||k==7.){
    // 切文字。写真では壁と同じ灰で、小口が暗く下に影が落ちる。
    vec4 ink=texture2D(s15Print,panel);
    if(ink.a<.42)discard;
    float hung=.76+.15*clamp(h/4.7,0.,1.);
    col=base*(k==6.?hung*1.09:hung*.60)*mix(vec3(1.),vec3(.52,.51,.50),e);
  }else if(k==8.){
    col=mix(base,vec3(.95),texture2D(s15Print,panel).a)*1.12;
  }else if(k==22.){
    if(texture2D(s15Print,panel).a<.42)discard;
    col=base*mix(1.,.5,e);
  }else if(k==10.){
    col=roomFloor15(Q);
  }else if(k==11.){
    col=etch15(vec2(Q.z,h));
    // 面の映り込み。床の投影が下段に沈んで見える。
    vec3 d=reflect(-V,vec3(-1.,0.,0.));
    if(d.y<-.02){vec3 q=Q+d*((floor15(Q.z)-Q.y)/d.y);if(q.x>${f(room.west)})col+=.16*roomFloor15(q)*(1.-glow15());}
  }else if(k==12.){
    col=dark15(Q)*(.8+.4*grit.g);
  }else if(k==13.){
    // 鏡。箱形の室内を折り返した視線で求め、同じ仕上げを読む。
    vec3 d=reflect(-V,vec3(0.,0.,-1.));
    float a=.0052,down=(floor15(Q.z)-Q.y)/min(-.0001,d.y-a*d.z),up=(floor15(Q.z)+${f(room.ceiling)}-Q.y)/max(.0001,d.y-a*d.z);
    float tx=d.x>0.?(${f(room.glass)}-Q.x)/max(.0001,d.x):(${f(room.west)}-Q.x)/min(-.0001,d.x);
    float tz=(${f(room.part)}-Q.z)/min(-.0001,d.z),tf=d.y-a*d.z<0.?down:up;
    float t=min(tx,min(tz,tf));vec3 q=Q+d*t;float y=q.y-floor15(q.z);
    if(t==tf)col=d.y-a*d.z<0.?roomFloor15(q):vec3(.012,.013,.018);
    else if(t==tx&&d.x>0.)col=y<${f(room.plinth)}||y>${f(room.top)}?vec3(.018):etch15(vec2(q.z,y));
    else if(t==tz&&q.x>${f(room.pass[0])}&&q.x<${f(room.pass[1])}&&y<${f(room.passTop)})col=.7*film15(vec2(19.7+${f(room.screen)}-q.x,y));
    else col=dark15(q);
    float joint=max(line15(fract(Q.x/1.413-.734+.5)-.5,.0016),line15(h-3.,.0025));
    col=col*vec3(.83,.86,.88)*(1.-.75*joint);
  }else if(k==14.){
    col=screen15(vec2(panel.x,h));
  }else if(k==15.){
    // 上映室の床。暗い絨毯に細かい水面の投影。
    col=ripple15(Q.xz)*(.9+.2*grit.g);
    float a=slot15(Q.xz,4.35,2.4,1.02,.13)+slot15(Q.xz+vec2(0.,1.2),7.74,2.4,1.05,.045);
    col=mix(col,vec3(.09,.10,.20)*(.4+a),step(.01,a)*.7);
  }else if(k==16.){
    // 画面と床からの青い照り返しを受ける灰色の壁。
    col=base*(vec3(.205,.21,.275)+vec3(.07,.10,.25)*exp(-h*.6))*(.93+.14*grit.g);
    if(abs(N.x)>.65)col*=1.-.72*seam15(Q.z,h);
  }else if(k==17.){
    col=base*(.55+.65*abs(N.z))+vec3(.004,.007,.032);
  }else if(k==18.){
    col=base*(.4+.6*max(0.,N.y))*(.85+.3*texture2D(grain,Q.xz*4.+Q.yy).g)+ripple15(Q.xz)*.22*max(0.,N.y);
  }else if(k==19.){
    // 床の吹出し。乳白の枠と、流れ方向の細い桟。
    float bars=step(.45,fract((panel.x-.5)*7.));
    float rim=1.-step(.15,panel.x)*step(panel.x,.85)*step(.025,panel.y)*step(panel.y,.975);
    col=mix(vec3(.115,.12,.125)+.24*bars,vec3(.74,.73,.68),rim)*mix(1.,.5,e);
  }else if(k==20.){
    // 小室の縦型端末。映像の内容は写真で判読できず、暗い画面とする。
    float fres=pow(1.-abs(dot(N,V)),4.);
    col=vec3(.030,.026,.034)+vec3(.075,.018,.027)*smoothstep(.35,1.,panel.y)+.3*fres;
  }else if(k==21.){
    col=base*(.70+.24*abs(N.y)+.1*grit.g)*mix(1.,.55,e);
  }
  else if(k==23.){
    // 小室。戸口寄りの丸い天井灯が床と壁を照らす。
    vec3 to=vec3(-3.3,2.40,-19.15)-Q;float far=dot(to,to);
    float fall=(.25+.75*abs(dot(N,normalize(to))))/(.55+far*.62);
    col=base*(.24+2.05*fall)*mix(vec3(1.),vec3(1.05,.98,.88),.6)*(.92+.16*grit.g);
  }else if(k==24.){
    // 庇の鏡面の枠。真下の斜路、脇の植え込み、赤い外壁、空を映す。
    vec3 d=reflect(-V,N);
    vec3 seen;
    if(d.y>-.02)seen=atmosphere(vec3(${f(pose.c)}*d.x+${f(pose.s)}*d.z,max(.02,d.y),-${f(pose.s)}*d.x+${f(pose.c)}*d.z));
    else{
      float down=-Q.y/d.y,ew=d.x>0.?(2.09-Q.x)/max(.0001,d.x):1e4,sw=d.z<0.?-Q.z/min(-.0001,d.z):1e4;
      vec3 q=Q+d*down;float lit=mix(.95,.34,e);
      vec3 crimson=vec3(.62,.055,.10)*lit;
      float bush=cloud15(q.xz*2.4);
      vec3 plants=mix(vec3(.07,.085,.05),vec3(.27,.31,.17),smoothstep(.34,.66,bush))*lit;
      seen=q.x>-.1&&q.x<2.2&&q.z<11.9?crimson:q.x<-.1&&q.x>-5.?plants:vec3(.46,.46,.47)*lit;
      if(ew>.0&&ew<down&&Q.z+d.z*ew<6.04)seen=crimson*.8;
      if(sw>.0&&sw<down&&Q.x+d.x*sw<0.&&Q.x+d.x*sw>-1.6)seen=crimson*.8;
    }
    float seam=line15(fract(Q.z/2.1+.13)-.5,.0012);
    // 磨き仕上げのわずかな曇りで、映り込みは少し灰に寄る。
    seen=mix(seen,vec3(dot(seen,vec3(.3,.55,.15))),.38);
    col=base*seen*.92*(1.-.5*seam)+.05;
  }else if(k==34.){
    // 塗り壁の細かい凹凸。
    float skin=noise15(face*92.)*(1.-smoothstep(.25,1.1,length(fwidth(face*92.))));
    col=base*light15(Q,N,e)*(.93+.08*grit.g+.07*skin);
  }else if(k==35.){
    float north=step(.65,abs(N.z));
    vec2 p=vec2(mix(Q.z,Q.x,north),Q.y);
    float edge=north>.5?arch15(vec2(p.x-${f((shop.niche.a+shop.niche.b)/2)},p.y),${f((shop.niche.b-shop.niche.a)/2)},${f(shop.niche.top)},${f(shop.niche.r)})
      :arch15(vec2(p.x-${f((shop.arch.a+shop.arch.b)/2)},p.y),${f((shop.arch.b-shop.arch.a)/2)},${f(shop.arch.top)},${f(shop.arch.r)});
    col=slate15(p,max(0.,edge));
  }else if(k==36.){
    col=sheet15(Q.xy);
  }else if(k==37.){
    // 印刷物。地の色ごと文字の画像から読み、外形の外は抜く。
    vec4 ink=texture2D(s15Print,panel);
    if(ink.a<.5)discard;
    col=ink.rgb/max(.5,ink.a)*base*min(vec3(1.),light15(Q,N,e)*1.22);
  }else if(k==38.){
    // 磨いた金属の切文字。向かいの赤い壁と外の明るさを映す。
    if(texture2D(s15Print,panel).a<.42)discard;
    float band=smoothstep(.10,.36,noise15(Q.zy*vec2(5.3,1.7)+V.xz*2.3+5.));
    col=mix(vec3(.47,.045,.06),vec3(.90,.87,.84),band)*mix(1.,.55,e);
  }else if(k==39.){
    // 銅色の腰板。縦の細かい磨き目。
    float hair=noise15(vec2((Q.x+Q.z)*420.,Q.y*3.))*(1.-smoothstep(.3,1.3,length(fwidth(Q.xz*420.))));
    float glow=pow(max(0.,1.-abs(dot(N,V))),2.);
    vec3 r=reflect(-V,N);
    // 向かいの赤い壁と明るい床が、ぼやけて縦に映る。
    float soft=smoothstep(.25,.75,noise15(vec2(r.x*3.1+Q.x*1.3,2.)+r.z));
    col=base*light15(Q,N,e)*(.80+.28*soft+.07*(hair-.5))+(glow+.22*soft)*vec3(.21,.075,.085)*(.55+.45*smoothstep(.1,.8,Q.y));
  }else if(k==40.){
    // 店内の床。0.6m角の石目タイル。
    vec2 tile=floor(Q.xz/.6),at=fract(Q.xz/.6);
    float n=cloud15(Q.xz*1.9+tile*3.7),joint=max(line15(min(at.x,1.-at.x)*.6,.0014),line15(min(at.y,1.-at.y)*.6,.0014));
    col=mix(vec3(.49,.44,.42),vec3(.70,.645,.61),n)*(.95+.08*hash15(tile))*light15(Q,N,e)*(1.-.32*joint)*(.95+.1*grit.g);
    col+=vec3(.11,.012,.018)*pow(1.-max(0.,V.y),3.);
  }else if(k==41.){
    // 店内の品と設え。
    col=base*light15(Q,N,e)*(.80+.24*abs(N.y)+.05*abs(N.x));
  }else if(k==42.){
    // 冷蔵の陳列台。青白い灯に、横に渡した針金の棚が浮く。
    float wire=line15(fract(panel.y*3.)-.5,.03),post=line15(fract(panel.x*22.)-.5,.05);
    col=vec3(.012,.022,.034)+vec3(.07,.22,.34)*pow(panel.y,2.)+vec3(.42,.50,.54)*(wire+.35*post*step(.30,fract(panel.y*3.))*step(fract(panel.y*3.),.52));
  }
  gl_FragColor=vec4(haze(col,P),1.);
 }`;var glass=`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(local15(cameraPosition)-Q);
  if(dot(N,V)<0.)N=-N;
  float e=max(night,smoothstep(.12,.89,after)),k=floor(paint.w+.5);
  float edge=pow(1.-abs(dot(N,V)),4.);
  vec3 r=reflect(-V,N);
  vec3 world=vec3(${f(pose.c)}*r.x+${f(pose.s)}*r.z,abs(r.y),-${f(pose.s)}*r.x+${f(pose.c)}*r.z);
  vec3 col=atmosphere(world);float alpha;
  if(k==30.){
    // 水膜。両縁ほど泡が濃く、中央は薄い流れ。
    float foam=water15(Q.xz*vec2(.92,.62)+vec2(0.,time*.22));
    float rim=exp(-min(Q.x,2.09-Q.x)*19.);
    vec3 drop=mix(vec3(.73,.82,.91),vec3(.20,.23,.29),e);
    col=mix(col*.8,drop,.35+.5*foam);
    alpha=.10+.17*foam+.38*rim*(.5+.5*foam)+.38*edge;
  }else if(k==33.){
    // 消灯中だけ見える映写機の光。薄い霧の中で、根元ほど明るい。
    float side=1.-pow(abs(panel.x*2.-1.),2.),off=1.-glow15();
    float grainy=.62+.38*noise15(vec2(panel.x*7.+paint.x,panel.y*2.-time*.05));
    col=paint.rgb/255.;alpha=off*side*grainy*.46*exp(-panel.y*2.0)*smoothstep(0.,.03,panel.y);
  }else if(k==32.){
    vec4 ink=texture2D(s15Print,panel);
    float soft=ink.a;for(int i=0;i<6;i++){float a=float(i)*1.0472;soft+=texture2D(s15Print,panel+vec2(cos(a),sin(a))*.0032).a;}
    col=vec3(.05,.055,.06);alpha=soft*.040;
  }else if(k==34.){
    // 店内の硝子棚。空は映らず、小口だけが濃い。
    alpha=.17+.42*edge;
    col=paint.rgb/255.*(1.+.55*edge);
  }else{
    alpha=.10+.48*edge;
    col=mix(paint.rgb/255.,col,.45+.5*edge);
  }
  gl_FragColor=vec4(haze(col,P),alpha);
 }`;var vertex=`
 attribute vec4 finish;
 varying vec3 P,Q;
 varying vec2 panel;
 varying vec4 paint;
 void main(){
  Q=position;panel=uv;paint=finish;
  P=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`;function finishes(light,letters,etched){const uniforms={...light.uniforms,s15Print:{value:letters},s15Etch:{value:etched}};const solid=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:air+common+shows+store+main,side:T.DoubleSide});const clear=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:air+common+shows+glass,side:T.DoubleSide,transparent:true,depthWrite:false});clear.forceSinglePass=true;return{solid,clear}}var south=-1.93;var north=-46.27;var width=2.09;var level=d=>d>11.87?Math.max(0,.214*(13.5-d)/1.63):d>3.84?.214+(11.87-d)*.0359:.502+.0052*(Math.max(north,Math.min(south,d))-south);var toLocal=(x,z)=>{const a=x-pose.x,b=z-pose.z;return[pose.c*a-pose.s*b,pose.s*a+pose.c*b]};var toWorld=(u,d)=>[pose.x+pose.c*u+pose.s*d,pose.z-pose.s*u+pose.c*d];var seats=Array.from({length:6},(_,i)=>[3.25,-27.2-2.2*i]);function open(base,eaves){if(eaves){const g=eaves.geometry,[frame,pane]=g.groups;if(g.index.count!==276||g.groups.length!==2||frame.start!==0||frame.count!==264||frame.materialIndex!==0||pane.start!==264||pane.count!==12||pane.materialIndex!==1)return null}const{index,attributes:{position:p,venue:v}}=base.geometry,I=index.array,found={壁:[],床:[],天井:[],屋根:[],欄間:[],庇:[],店の扉:[],受渡し口:[]};for(let i=0;i<I.length;i+=3){if(I[i]===I[i+1]||v&&v.getX(I[i])!==36)continue;let key;const y=[],u=[],d=[];for(let j=0;j<3;j++){const k=I[i+j],[a,b]=toLocal(p.getX(k),p.getZ(k));u.push(a);d.push(b);y.push(p.getY(k))}const lo=Math.min(...y),hi=Math.max(...y);if(lo>5.42&&hi<5.99&&Math.min(...u)>-.27&&Math.max(...u)<2.4&&Math.min(...d)>south-.02&&Math.max(...d)<8.39){found.庇.push(i);continue}if(hi<2.48&&Math.max(...u)<-3.52&&Math.min(...u)>-5.75){if(d.every(a=>Math.abs(a-shop.porch.north)<.03)&&Math.min(...u)>-5.33){found.店の扉.push(i);continue}if(d.every(a=>Math.abs(a-shop.porch.south)<.03)){found.受渡し口.push(i);continue}}if(Math.min(...u)<-.02||Math.max(...u)>width+.02||Math.min(...d)<north-.02||Math.max(...d)>south+.02)continue;const long=Math.max(...d)-Math.min(...d);if(Math.min(...u)>width-.02){if(long>40&&hi<3.5)key="壁"}else if(Math.max(...u)<.02)continue;else if(long>40){if(hi<.52)key="床";else if(lo>5.15&&hi<5.46)key="天井";else if(lo>5.78&&hi<5.99)key="屋根"}else if(long<.03&&lo>3.8)key="欄間";if(key)found[key].push(i)}if(found.壁.length!==2||found.床.length!==2||found.天井.length!==2||found.屋根.length!==2||found.欄間.length!==8||found.庇.length!==(eaves?6:18)||found.店の扉.length!==2||found.受渡し口.length!==8)return null;if(eaves)found.庇.length=0;for(const i of Object.values(found).flat())I[i+1]=I[i+2]=I[i];index.needsUpdate=true;return found}function batch(){const P=[],U=[],F=[],I=[];function quad(a,b,c,d,col,k,uv){const j=P.length/3;[a,b,c,d].forEach((v,i)=>{P.push(...v);F.push(col[0],col[1],col[2],k);U.push(uv?uv[2*i]:0,uv?uv[2*i+1]:0)});I.push(j,j+1,j+2,j,j+2,j+3)}function box(u0,u1,y0,y1,d0,d1,col,k){quad([u0,y0,d0],[u1,y0,d0],[u1,y1,d0],[u0,y1,d0],col,k);quad([u0,y0,d1],[u1,y0,d1],[u1,y1,d1],[u0,y1,d1],col,k);quad([u0,y0,d0],[u0,y0,d1],[u0,y1,d1],[u0,y1,d0],col,k);quad([u1,y0,d0],[u1,y0,d1],[u1,y1,d1],[u1,y1,d0],col,k);quad([u0,y0,d0],[u1,y0,d0],[u1,y0,d1],[u0,y0,d1],col,k);quad([u0,y1,d0],[u1,y1,d0],[u1,y1,d1],[u0,y1,d1],col,k)}function wall(u,a,b,h0,h1,col,k,uv){quad([u,level(a)+h0,a],[u,level(b)+h0,b],[u,level(b)+h1,b],[u,level(a)+h1,a],col,k,uv)}function slab(l,r,a,b,h,col,k){quad([l,level(a)+h,a],[r,level(a)+h,a],[r,level(b)+h,b],[l,level(b)+h,b],col,k)}function rail(u0,u1,a,b,h0,h1,col,k){wall(u0,a,b,h0,h1,col,k);wall(u1,a,b,h0,h1,col,k);slab(u0,u1,a,b,h0,col,k);slab(u0,u1,a,b,h1,col,k)}function rod(o,len,rad,axis,col,k,n=10){const at=(t,q)=>{const a=Math.cos(q)*rad,b=Math.sin(q)*rad,v=axis===0?[t,a,b]:axis===1?[a,t,b]:[a,b,t];return v.map((x,i)=>x+o[i])};const j=P.length/3;const put=v=>{P.push(...v);F.push(col[0],col[1],col[2],k);U.push(0,0)};put(at(0,0).map((x,i)=>i===axis?o[i]:o[i]));put(o.map((x,i)=>i===axis?x+len:x));for(let i=0;i<n;i++){const q=i*2*Math.PI/n;put(at(0,q));put(at(len,q))}for(let i=0;i<n;i++){const a=j+2+2*i,b=j+2+2*((i+1)%n);I.push(a,b,b+1,a,b+1,a+1,j,a,b,j+1,a+1,b+1)}}function pouf(u,d,y,a,h,b,col,k){const j=P.length/3,n=20,m=9,round=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);for(let i=0;i<=m;i++){const t=Math.PI*(i/m-.5);for(let q=0;q<n;q++){const s=2*Math.PI*q/n;P.push(u+a*round(Math.cos(t),.55)*round(Math.cos(s),.62),y+h*.5*(1+round(Math.sin(t),.55)),d+b*round(Math.cos(t),.55)*round(Math.sin(s),.62));F.push(...col,k);U.push(0,0)}}for(let i=0;i<m;i++)for(let q=0;q<n;q++){const a0=j+i*n+q,b0=j+i*n+(q+1)%n;I.push(a0,b0,b0+n,a0,b0+n,a0+n)}}function mesh(material,name,y){const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(P,3));g.setAttribute("uv",new T2.Float32BufferAttribute(U,2));g.setAttribute("finish",new T2.Uint8BufferAttribute(F,4));g.setIndex(I);g.computeBoundingSphere();const m=new T2.Mesh(g,material);m.name="S15 "+name;m.userData.group=67;m.matrix.set(pose.c,0,pose.s,pose.x,0,1,0,y,-pose.s,0,pose.c,pose.z,0,0,0,1);m.matrixAutoUpdate=false;return m}return{quad,box,wall,slab,rail,rod,pouf,mesh}}var grey=[158,161,163];var dim=[96,99,103];var steel=[186,190,194];var black=[17,17,19];var red=[190,24,45];var white=[222,222,218];var mirror=[206,209,212];var spark=[205,224,255];var paving=[176,177,176];function canopy(g,clear,eaves){if(eaves){for(const[a,b]of[[.194,5.974],[6.092,8.101]])clear.quad([0,5.473,a],[2.088,5.473,a],[2.088,5.473,b],[0,5.473,b],white,30);eaves.geometry.groups.pop();return}const low=5.44,high=5.97,front=8.37,inside2=front-.32,east=6.04,l=-.25,r=2.38;for(const[a,b,c,d]of[[l,0,0,front],[width,r,east,front],[0,width,inside2,front]])g.box(a,b,low,high,c,d,mirror,24);for(const[u,b]of[[0,0],[width,east]])g.quad([u,low,south],[u,low,b],[u,high+.01,b],[u,high+.01,south],red,21);for(const[u,s]of[[0,1],[width,-1]]){g.box(u+s*.004,u+s*.085,low-.03,low+.05,south,inside2,black,4);g.box(u+s*.085,u+s*.1,low-.034,low+.01,south,inside2,steel,3)}for(const d of[1.4,4.7])g.box(.1,width-.1,low-.004,low+.012,d-.008,d+.008,steel,3);clear.quad([.02,low+.02,south],[width-.02,low+.02,south],[width-.02,low+.02,inside2],[.02,low+.02,inside2],white,30)}function raised(g,clear,side2,at,len,h0,region2){const[x,y,w,h]=region2,high=len*h/w,dir=side2==="西"?-1:1,b=at+dir*len;const uv=[x/board,1-(y+h)/board,(x+w)/board,1-(y+h)/board,(x+w)/board,1-y/board,x/board,1-y/board];const U=off=>side2==="西"?.02+off:width-.02-off;const put=(m,off,k,drop=0)=>m.quad([U(off),level(at)+h0-drop,at],[U(off),level(b)+h0-drop,b],[U(off),level(b)+h0+high-drop,b],[U(off),level(at)+h0+high-drop,at],grey,k,uv);put(clear,.002,32,.016);for(let i=0;i<6;i++)put(g,.003+.003*i,7);put(g,.021,6)}function corridor(g,clear){const top=4.64,sky=4.935,{entry,leave,door}=room;g.slab(0,width,north,south,.001,paving,2);g.quad([-.08,.216,11.87],[2.23,.216,11.87],[2.23,.004,13.5],[-.08,.004,13.5],paving,9);for(const u of[-.08,2.23])g.quad([u,-.02,11.87],[u,.216,11.87],[u,.004,13.5],[u,-.02,13.5],paving,9);g.wall(.02,south,north,0,top,grey,1);const e=width-.02;for(const[a,b]of[[south,entry[1]],[entry[0],leave[1]],[leave[0],north]])g.wall(e,a,b,0,door,grey,1);g.wall(e,south,north,door,top,grey,1);for(const[u,s2]of[[0,1],[width,-1]]){g.rail(u+s2*.012,u+s2*.1,south-.36,north+.39,4.6,4.77,black,4);g.wall(u+s2*.008,south,north,top,5.5,red,21);for(let i=0;i<19;i++){const d2=-4-2.2*i;g.rod([u+s2*.13,level(d2)+4.52,d2-.09],.18,.042,2,black,4,8)}}for(const d2 of[-10.6,-18,-25.35,-32.7,-40])g.rod([.08,level(d2)+4.84,d2],width-.16,.026,0,steel,3);g.box(.03,.15,level(-17)+4.38,level(-17)+4.52,-17.1,-16.95,white,21);for(let i=0;i<20;i++){const d2=-3.55-2.1*i,y2=level(d2)+.004;g.quad([.11,y2,d2+.5],[.225,y2,d2+.5],[.225,y2,d2-.5],[.11,y2,d2-.5],white,19,[0,0,1,0,1,1,0,1])}g.box(.02,.027,level(-23.2),level(-23.2)+2.3,-23.85,-22.6,[58,60,64],4);for(const d2 of[-23.87,-22.58])g.box(.02,.045,level(d2),level(d2)+2.33,d2-.022,d2+.022,dim,4);g.box(.02,.045,level(-23.2)+2.3,level(-23.2)+2.34,-23.87,-22.58,dim,4);g.box(.02,.13,level(-22.4)+2.52,level(-22.4)+2.62,-22.45,-22.35,white,21);g.box(e-.012,e,level(-11.8)+2.86,level(-11.8)+3.62,-12.95,-10.85,[196,196,190],4);for(let i=0;i<15;i++)g.box(e-.018,e-.012,level(-11.8)+2.9+i*.048,level(-11.8)+2.918+i*.048,-12.92,-10.88,dim,4);for(const[a,b,low,mid,sign]of[[south,south-.36,3.47,3.97,1],[north+.39,north,3.33,3.88,-1]]){const c=(a+b)/2,y2=level(c),up=y2+sky;g.box(0,width,low,mid,b-.006,a+.006,steel,3);g.box(0,width,up-.05,y2+5.48,b,a,steel,3);clear.quad([.02,mid,c],[width-.02,mid,c],[width-.02,up-.05,c],[.02,up-.05,c],[168,190,200],31);for(const[l,r]of[[.03,.57],[1.52,2.06]]){clear.quad([l,y2+.03,c],[r,y2+.03,c],[r,low-.03,c],[l,low-.03,c],[168,190,200],31);for(const u of[l,r])g.box(u-.016,u+.016,y2,low,c-.02,c+.02,steel,3);g.box(l,r,y2,y2+.05,c-.02,c+.02,steel,3)}g.box(.88,1.21,low+.21,low+.27,sign>0?a+.006:a+.006,a+.03,black,4)}const s=print.exit,uv=[s[0]/board,1-(s[1]+s[3])/board,(s[0]+s[2])/board,1-(s[1]+s[3])/board,(s[0]+s[2])/board,1-s[1]/board,s[0]/board,1-s[1]/board];const y=3.45,d=north+.39+.04;g.quad([.72,y,d],[1.12,y,d],[1.12,y+.2,d],[.72,y+.2,d],[0,137,86],8,uv);clear.slab(.03,width-.03,south-.36,north+.39,sky,white,30);raised(g,clear,"西",-9.1,3.25,1.4,print.moon);raised(g,clear,"西",-14.1,1.72,1.2,print.well);raised(g,clear,"西",-41.2,1.5,1.5,print.kindness);raised(g,clear,"東",-12.3,1.25,1.47,print.rain);raised(g,clear,"東",-32.9,1.35,1.04,print.sieve);raised(g,clear,"東",-34.95,1.1,1.32,print.fear);for(const[a,b]of[entry,leave]){g.slab(e,room.west,a,b,.002,dim,4);g.slab(e,room.west,a,b,door,dim,4);for(const d2 of[a,b])g.quad([e,level(d2),d2],[room.west,level(d2),d2],[room.west,level(d2)+door,d2],[e,level(d2)+door,d2],dim,4)}for(let i=0;i<5;i++){const u=2.125+i*.062,y2=level(entry[0]);g.box(u,u+.036,y2+.012,y2+door-.01,entry[0],entry[0]+.1,[118,121,126],4);g.box(u+.036,u+.062,y2,y2+door,entry[0],entry[0]+.03,[52,38,31],4);g.quad([u,y2+.006,entry[0]],[u+.018,y2+.006,entry[0]],[u+.018,level(entry[1])+.006,entry[1]],[u,level(entry[1])+.006,entry[1]],steel,3)}for(let i=0;i<14;i++){const a=leave[0]+i*.04,b=a+.04,l=i%2?2.13:2.42,r=i%2?2.42:2.13,y2=level(a);g.quad([l,y2+.01,a],[r,y2+.01,b],[r,y2+door-.02,b],[l,y2+door-.02,a],[16,16,20],17)}}function side(g,u,a,b,gap,high,col,k){for(const[p,q]of[[a,gap[1]],[gap[0],b]])g.wall(u,p,q,0,room.door,col,k);g.wall(u,a,b,room.door,high,col,k)}function partition(g,d,l,r,high,col,k){const y=level(d),[a,b]=room.pass,t=room.passTop;for(const[p,q,m,n]of[[l,a,0,high],[b,r,0,high],[a,b,t,high]])g.quad([p,y+m,d],[q,y+m,d],[q,y+n,d],[p,y+n,d],col,k)}function crystal(g){const{west,glass:glass2,mirror:mirror2,part,ceiling,plinth,rail,top,pass,passTop}=room;g.slab(west,glass2,part,mirror2,.001,black,10);g.slab(west,glass2,part,mirror2,ceiling,black,12);g.wall(glass2,mirror2,part,plinth,top,black,11);g.wall(glass2,mirror2,part,top,ceiling,black,12);g.rail(glass2-.07,glass2+.02,mirror2,part,0,plinth,[11,12,15],4);g.rail(glass2-.03,glass2-.001,mirror2,part,rail-.013,rail+.013,[11,12,15],4);for(let i=0;i<=14;i++){const d=mirror2+(part-mirror2)*i/14,w=i===0?.06:.03;g.box(glass2-.05,glass2,level(d)+plinth,level(d)+top,d-w,Math.min(mirror2-.001,d+w),[11,12,15],4)}g.quad([west,level(mirror2),mirror2],[glass2,level(mirror2),mirror2],[glass2,level(mirror2)+ceiling,mirror2],[west,level(mirror2)+ceiling,mirror2],black,13);side(g,west,mirror2,part,room.entry,ceiling,black,12);partition(g,part,west,glass2,ceiling,black,12);for(const u of pass)g.quad([u,level(part),part],[u,level(part),room.film],[u,level(part)+passTop,room.film],[u,level(part)+passTop,part],black,4);for(const h of[.002,passTop])g.quad([pass[0],level(part)+h,part],[pass[1],level(part)+h,part],[pass[1],level(part)+h,room.film],[pass[0],level(part)+h,room.film],black,4);for(let i=0;i<8;i++){const d=-5.8-2.02*i,y=level(d)+4.58;g.box(5.05,5.37,y,y+.17,d-.2,d+.2,black,4);g.rod([5.21,y+.17,d],.21,.02,1,black,4,6);g.rod([5.21,y-.02,d],.03,.034,1,spark,5,10);for(const z of[-.62,.62])g.rod([6.9,y+.23,d+z*.5],.02,.016,1,spark,5,6)}}function beams(clear){for(let i=0;i<8;i++){const d=-5.8-2.02*i,y=level(d)+4.56,u=5.21;for(let j=0;j<11;j++){const q=j*2.399+i*.7,r=1.1+1.9*((j*7+i*3)%11)/11,w=.16+.05*(j%4),a=u+r*Math.cos(q)*.9,b=Math.max(room.part+.1,Math.min(room.mirror-.1,d+r*Math.sin(q))),du=-Math.sin(q)*w,dd=Math.cos(q)*w,low=level(d)+.05,tint2=j%3===0?[190,214,205]:j%3===1?[120,140,232]:[168,190,240];clear.quad([u,y,d],[u,y,d],[Math.min(room.glass-.1,a+du),low,b+dd],[a-du,low,b-dd],tint2,33,[0,0,1,0,1,1,0,1])}}}function cinema(g){const{west,screen,film,north:end,pass,passTop,leave}=room,high=4.62,long=film-end;g.slab(west,screen,end,film,.001,black,15);g.slab(west,screen,end,film,high,[9,9,11],4);g.quad([screen,level(film)+.03,film],[screen,level(end)+.03,end],[screen,level(end)+high+.01,end],[screen,level(film)+high+.01,film],black,14,[0,0,long,0,long,1,0,1]);const y=level(end),tail=long+screen-west;g.quad([screen,y+.03,end],[west,y+.03,end],[west,y+high+.01,end],[screen,y+high+.01,end],black,14,[long,0,tail,0,tail,1,long,1]);g.box(screen-.03,screen,level(film),level(end)+.035,end,film,black,4);g.box(west,screen,y,y+.035,end,end+.03,black,4);side(g,west,film,end,leave,high,grey,16);partition(g,film,west,screen,high,grey,16);const f2=level(film);for(const[a,b]of[[pass[0]-1.05,pass[0]],[pass[1],pass[1]+1.05]])g.box(a,b,f2+.01,f2+passTop-.01,film-.055,film-.01,[150,152,155],16);for(const[u,d]of seats)g.pouf(u,d,level(d)+.004,.36,.42,.72,[26,26,33],18);for(let i=0;i<8;i++){const d=-22.9-2.25*i,b=level(d)+high;g.rod([4.55,b-.34,d],.13,.19,1,[23,23,26],4,18);g.rod([4.55,b-.345,d],.006,.15,1,[44,44,49],4,18);g.rod([4.55,b-.21,d],.21,.018,1,black,4,6);g.box(5.5,5.86,b-.33,b-.14,d-1.27,d-.89,[30,30,34],4);g.rod([5.86,b-.24,d-1.08],.03,.045,0,spark,5,10);g.rod([5.68,b-.14,d-1.08],.14,.018,1,black,4,6);g.box(5.02,5.14,b-.19,b-.12,d-.3,d-.12,[142,144,150],4)}for(const u of[4.55,5.68])g.rail(u-.02,u+.02,film,end,high-.07,high-.03,black,4)}function links(g){const l=-4.52,r=-.53,a=-20.01,b=-18.33,h=2.51,dark=[25,20,23];g.quad([-4.95,.012,-19.6],[r,.012,-19.6],[r,.012,-18.72],[-4.95,.012,-18.72],[120,120,121],23);g.quad([l,.013,a],[r,.013,a],[r,.013,b],[l,.013,b],[120,120,121],23);g.quad([l,h,a],[r,h,a],[r,h,b],[l,h,b],dark,23);for(const d of[a,b])g.quad([l,0,d],[r,0,d],[r,h,d],[l,h,d],dark,23);g.quad([r,0,a],[r,0,b],[r,h,b],[r,h,a],dark,23);for(const u of[-3.65,-2.6,-1.55]){g.box(u-.3,u+.3,.72,1.96,a,a+.06,black,4);g.quad([u-.275,.745,a+.062],[u+.275,.745,a+.062],[u+.275,1.935,a+.062],[u-.275,1.935,a+.062],black,20,[0,0,1,0,1,1,0,1])}g.rod([-3.3,h-.03,-19.15],.03,.075,1,[255,236,205],5,14);const[x,y,w,t]=print.links;g.quad([-4.962,1.5,-18.67],[-4.962,1.5,-18.05],[-4.962,1.79,-18.05],[-4.962,1.79,-18.67],[236,232,228],22,[x/board,1-(y+t)/board,(x+w)/board,1-(y+t)/board,(x+w)/board,1-y/board,x/board,1-y/board])}var crimson=[205,22,38];var stone=[62,58,58];var bronze=[128,104,82];var gold=[205,160,72];var cream=[238,226,212];var navy=[27,31,52];var oak=[196,152,98];var full=[255,255,255];var brushed=[186,150,154];var tint=[92,26,34];var edge=[74,112,102];var alloy=[196,178,178];var region=(key,turn)=>{const[x,y,w,h]=print[key],l=x/board,r=(x+w)/board,a=1-(y+h)/board,b=1-y/board;return turn?[r,a,r,b,l,b,l,a]:[l,a,r,a,r,b,l,b]};var toWest=(g,u,a,b,y0,y1,col,k,uv)=>g.quad([u,y0,a],[u,y0,b],[u,y1,b],[u,y1,a],col,k,uv);var toNorth=(g,d,a,b,y0,y1,col,k,uv)=>g.quad([b,y0,d],[a,y0,d],[a,y1,d],[b,y1,d],col,k,uv);var flat=(g,y,a,b,c,d,col,k)=>g.quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],col,k);function alcove(g,at,from,to,high,{a,b,top,r},deep){const steps=9,edge2=[[a,b,0],[a,b,top-r]];for(let i=1;i<=steps;i++){const q=i*Math.PI/2/steps,x=r*(1-Math.cos(q));edge2.push([a+x,b-x,top-r+r*Math.sin(q)])}const face=(p,q,y0,y1,z=0,k=34)=>g.quad(at(p,y0,z),at(q,y0,z),at(q,y1,z),at(p,y1,z),crimson,k);face(from,a,0,high);face(b,to,0,high);face(a,b,top,high);for(let i=0;i<edge2.length-1;i++){const[l,m,y]=edge2[i],[p,q,t]=edge2[i+1];g.quad(at(l,y,deep),at(m,y,deep),at(q,t,deep),at(p,t,deep),full,35);for(const[s,e,c]of[[l,p,a],[m,q,b]]){g.quad(at(s,y,0),at(s,y,deep),at(e,t,deep),at(e,t,0),crimson,34);if(i)g.quad(at(c,y,0),at(s,y,0),at(e,t,0),at(c,t,0),crimson,34)}}g.quad(at(a+r,top,0),at(b-r,top,0),at(b-r,top,deep),at(a+r,top,deep),crimson,34);g.quad(at(a,shop.floor,0),at(b,shop.floor,0),at(b,shop.floor,deep),at(a,shop.floor,deep),full,40)}function island(g,u,d,half,r,y0,y1,col,k,top,under){const n=9,P=[];for(const s of[1,-1])for(let i=0;i<=n;i++){const q=-Math.PI/2+i*Math.PI/n;P.push([u+s*(half+r*Math.cos(q)),d+s*r*Math.sin(q)])}for(let i=0;i<P.length;i++){const[a,b]=P[i],[c,e]=P[(i+1)%P.length];if(col)g.quad([a,y0,b],[c,y0,e],[c,y1,e],[a,y1,b],col,k);if(top&&i<n){const[p,q]=P[2*n-i],[v,w]=P[2*n+1-i];for(const y of under?[y0,y1]:[y1])g.quad([a,y,b],[c,y,e],[p,y,q],[v,y,w],top,41)}}}function porch(g,clear){const{front,back,north:n,south:s,top}=shop.porch,face=back-.008,sill=1.04,head=2.4,left=-3.76,right=-5.03;toWest(g,face,n,s,0,top,crimson,34);toNorth(g,n+.008,front+.004,-5.3,0,top,crimson,34);flat(g,top-.008,front+.004,back,n,s,crimson,34);for(const d of[-34.55,-33.62,-32.69]){g.rod([-4.2,top-.014,d],.008,.052,1,[255,246,226],5,12);g.rod([-4.2,top-.012,d],.006,.062,1,white,41,12)}for(const[key,a]of[["store",-34.405],["cafe",-33.265]])for(const[off,k,col]of[[.004,37,[70,8,14]],[.009,37,[70,8,14]],[.014,38,full]])toWest(g,face-off,a,a+.45,1.635-(k===37?.004:0),2.028-(k===37?.004:0),col,k,region(key));for(const[d,a]of[[s,front],[shop.bar,shop.west]]){const h=d===s?top:shop.cafe,e=d===s?back:shop.inner;toNorth(g,d,a,right,0,h,crimson,34);toNorth(g,d,left,e,0,h,crimson,34);toNorth(g,d,right,left,0,sill,crimson,34);toNorth(g,d,right,left,head,h,crimson,34)}for(const u of[left,right])g.quad([u,sill,s],[u,sill,shop.bar],[u,head,shop.bar],[u,head,s],crimson,34);flat(g,head,right,left,s,shop.bar,black,4);g.box(right,left,head-.045,head,s-.012,s+.03,black,4);g.box(right-.02,-4.02,sill-.035,sill+.015,s-.27,shop.bar+.06,crimson,34);for(let i=0;i<5;i++){const u=-3.8-.043*i,a=s-.36,b=s-.005,y02=.99,y12=head-.03;for(const[m,q]of[[a,a+.045],[b-.045,b]])g.box(u-.017,u+.017,y02,y12,m,q,alloy,41);for(const[m,q]of[[y02,y02+.06],[y12-.06,y12]])g.box(u-.017,u+.017,m,q,a+.045,b-.045,alloy,41);for(const y of[y02-.012,y12])g.box(u-.019,u+.019,y,y+.012,a,b,black,41);if(i===4||i===0)clear.quad([u,y02+.06,a+.045],[u,y02+.06,b-.045],[u,y12-.06,b-.045],[u,y12-.06,a+.045],[168,190,200],31)}toWest(g,-3.996,s-.3,s-.075,1.065,1.255,full,37,region("bin"));toNorth(g,s-.006,-5.692,-5.052,.52,2.39,full,37,region("menu",true));toNorth(g,s-.004,-4.67,-4.27,.6,.786,full,37,region("notice"));for(const u of[-4.6,-4.76]){g.box(u-.07,u+.07,sill+.015,sill+.22,s-.21,s-.05,[28,26,28],41);g.box(u-.06,u+.06,sill+.22,sill+.25,s-.13,s-.06,[232,232,236],41);for(let i=0;i<5;i++)g.box(u-.05+.022*i,u-.04+.022*i,sill+.1,sill+.245-.008*(i%3),s-.225,s-.215,u<-4.7?[232,146,40]:[214,120,112],41)}for(let i=0;i<6;i++)g.rod([-4.47+.012*(i%3),sill+.015,s-.16+.014*i],.23+.012*(i%2),.005,1,[205,30,36],41,5);g.rod([-4.93,sill+.015,s-.13],.19,.065,1,[44,34,38],41,12);g.rod([-4.18,sill+.015,shop.bar-.02],.25,.05,1,[36,33,38],41,12);g.rod([-4.14,sill+.015,s-.15],.006,.075,1,[176,170,164],3,14);const gate=-35.03,low=2.26,rail=2.365,pull=(u,d,axis)=>{for(const z of[-.045,.045]){const at=axis?[u+z,.93,d]:[u,.93,d+z];g.rod(at,.64,.012,1,steel,3,8);for(const y of[.96,1.54])axis?g.rod([u-.045,y,d],.09,.009,0,steel,3,6):g.rod([u,y,d-.045],.09,.009,2,steel,3,6)}};for(const[a,b]of[[-5.3,-5.296],[-3.559,back]])for(const d of[n,shop.door])g.box(a,b,0,top,Math.min(d,gate),Math.max(d,gate),crimson,34);g.box(-5.3,back,rail,top,shop.door,n,crimson,34);for(const u of[-4.78,-4.36])g.rod([u,2.41,n],.035,.024,2,steel,3,12);for(const[y02,y12,col]of[[low,rail,brushed],[.012,.11,[112,104,106]]]){g.box(-5.292,-4.432,y02,y12,gate-.02,gate+.02,col,3);g.box(-3.68,-3.64,y02,y12,n+.02,n+.88,col,3)}clear.quad([-5.292,.11,gate],[-4.432,.11,gate],[-4.432,low,gate],[-5.292,low,gate],tint,31);clear.quad([-3.66,.11,n+.02],[-3.66,.11,n+.88],[-3.66,low,n+.88],[-3.66,low,n+.02],tint,31);pull(-4.5,gate,false);pull(-3.66,n+.81,true);toWest(g,-3.712,-34.575,-34.325,1.515,1.65,full,37,region("open"));toWest(g,-3.668,-34.235,-34.145,1.645,1.735,full,37,region("push"));for(const[a,b]of[[-34.56,-34.45],[-34.34,-34.45]])g.quad([-3.711,1.65,a],[-3.711,1.655,a],[-3.7,1.765,b],[-3.7,1.76,b],[60,44,36],41);g.quad([-5.32,.017,-34.9],[-3.86,.017,-34.9],[-3.86,.017,-34.02],[-5.32,.017,-34.02],[47,49,57],41);const o=front-.095,l=-31.6,r=-31.28,i0=-31.565,i1=-31.335,y0=.89,y1=1.3;for(const[a,b,c,e]of[[l,r,0,y0],[l,r,y1,2.33],[l,i0,y0,y1],[i1,r,y0,y1]])toWest(g,o,a,b,c,e,crimson,34);for(const d of[l,r])g.quad([o,0,d],[front,0,d],[front,2.33,d],[o,2.33,d],crimson,34);g.quad([o,2.33,l],[front,2.33,l],[front,2.33,r],[o,2.33,r],crimson,34);toWest(g,front-.006,i0,i1,y0,y1,[150,18,34],34);for(const d of[i0,i1])g.quad([o,y0,d],[front,y0,d],[front,y1,d],[o,y1,d],crimson,34);for(const y of[y0,y1])flat(g,y,o,front,i0,i1,crimson,34);toWest(g,o-.004,-31.455,-31.365,1.9,2.27,full,37,region("stamp",true));toWest(g,front-.012,-31.47,-31.38,1.2,1.292,[214,176,160],41);toWest(g,front-.012,-31.468,-31.378,1.1,1.19,[240,222,222],41);g.box(o-.01,front-.01,y0,y0+.018,-31.51,-31.37,black,41);g.box(o+.012,front-.02,y0+.018,y0+.15,-31.475,-31.4,crimson,34);g.box(o+.008,o+.012,y0+.03,y0+.1,-31.472,-31.403,white,41)}function goods(g,clear){const pack=(u2,y,d2)=>{g.box(u2-.055,u2+.055,y,y+.018,d2-.042,d2+.042,[196,36,34],41);g.box(u2-.056,u2+.056,y+.002,y+.0195,d2-.02,d2+.02,cream,41)};const jar=(u2,y,d2,r,h2,col)=>{g.rod([u2,y,d2],h2*.72,r,1,col,41,10);g.rod([u2,y+h2*.72,d2],h2*.28,r*.55,1,col,41,8)};const label=(key,u2,y,d2,w=.12)=>{g.quad([u2-w/2,y+.02,d2],[u2+w/2,y+.02,d2],[u2+w/2,y+.02+w*.75,d2-.03],[u2-w/2,y+.02+w*.75,d2-.03],full,37,region(key));g.rod([u2,y,d2-.012],.03,.022,1,gold,41,8)};const z=shop.back;for(const y of[1.81,1.47,1.15,.84]){clear.box(shop.niche.a+.12,shop.niche.b-.09,y-.009,y,z-.11,z+.13,edge,34);for(let u2=-4.89;u2<-1.7;u2+=.96)for(const a of[u2,u2+.386])if(a<-1.7)g.box(a-.006,a+.006,y-.03,y-.01,z-.115,z+.09,black,41)}g.box(-4.24,-3.96,1.81,1.97,z-.07,z+.06,[196,128,40],41);g.box(-4.22,-3.98,1.835,1.945,z+.06,z+.063,[122,42,28],41);jar(-3.61,1.81,z,.05,.17,[204,132,36]);jar(-3.43,1.81,z,.056,.18,[74,38,26]);g.box(-3.26,-3.14,1.81,1.9,z+.02,z+.026,cream,41);jar(-2.49,1.81,z,.042,.18,[206,92,28]);g.box(-2.13,-1.95,1.81,2,z-.03,z+.04,[150,34,26],41);g.box(-2.1,-1.98,1.84,1.93,z+.04,z+.043,cream,41);g.box(-4.24,-3.96,1.47,1.63,z-.06,z+.05,[188,88,84],41);g.box(-4.2,-4,1.5,1.6,z+.05,z+.053,[222,176,92],41);g.box(-2.42,-2.3,1.47,1.56,z+.02,z+.026,cream,41);g.box(-2.12,-2.02,1.47,1.6,z-.02,z+.04,[70,26,24],41);for(const u2 of[-3.78,-3.62,-3.46]){g.rod([u2,1.15,z],.15,.062,1,navy,41,10);g.rod([u2,1.3,z],.045,.044,1,navy,41,10);g.rod([u2,1.292,z],.01,.05,1,gold,41,10);g.box(u2-.034,u2+.034,1.235,1.242,z+.06,z+.064,gold,41)}label("pouch",-3.96,1.15,z+.1,.13);for(const[u2,w,col]of[[-4.3,.24,[120,48,30]],[-2.56,.18,cream],[-2.28,.15,[222,190,180]],[-2,.16,cream]])g.box(u2-w/2,u2+w/2,1.15,1.15+w*.55,z-.05,z+.05,col,41);for(const[u2,col]of[[-4.36,[52,60,96]],[-4.12,[150,60,52]],[-3.2,[88,42,30]],[-2.2,[196,150,120]]]){g.box(u2-.1,u2+.1,.84,.95,z-.06,z+.06,black,41);g.box(u2-.085,u2+.085,.95,.985,z-.05,z+.05,col,41)}for(const y of[1.81,1.49,1.13])clear.box(shop.east-.12,shop.east+.1,y-.009,y,shop.arch.a+.04,shop.arch.b-.04,edge,34);g.box(shop.east-.06,shop.east+.05,1.81,1.95,-38.62,-38.3,[206,158,86],41);g.box(shop.east-.05,shop.east+.05,1.49,1.55,-38.56,-38.36,[170,32,34],41);g.box(shop.east-.05,shop.east+.05,1.55,1.59,-38.54,-38.4,[196,60,50],41);for(const d2 of[-38.48,-38.28,-38.08])g.box(shop.east-.03,shop.east+.03,1.13,1.25,d2-.06,d2+.06,cream,41);const{u,d}=shop.counter,t=.925,h=1.165;for(let i=0;i<3;i++)for(let j=0;j<6;j++)pack(u+.02+.125*j,t+.018*((i+j)%2),d+.2+.095*i);label("candy",u-.1,t,d+.4);g.rod([u+.98,t,d+.12],.035,.19,1,gold,41,18);for(let i=0;i<13;i++){const q=i*2.4,r=.045*Math.sqrt(i);g.rod([u+.98+r*Math.cos(q),t+.03+.004*(i%3),d+.12+r*Math.sin(q)],.01,.034,1,i%4?[202,30,36]:[226,92,84],41,8)}label("badge",u+.8,t,d+.33,.14);g.box(u-.56,u-.22,t,t+.05,d+.2,d+.42,oak,41);for(let i=0;i<6;i++)g.box(u-.54+.05*i,u-.505+.05*i,t+.05,t+.075,d+.23,d+.39,i%2?[186,40,40]:cream,41);g.quad([u-.92,t,d+.26],[u-.72,t,d+.34],[u-.7,t+.3,d+.16],[u-.9,t+.3,d+.08],[182,28,34],41);for(let i=0;i<5;i++)g.box(u-.52,u-.3,h+.025*i,h+.022+.025*i,d-.16,d+.02,i%2?cream:[226,206,196],41);for(const[a,col]of[[-.12,[204,196,192]],[.02,[232,170,176]],[.16,cream],[.3,[176,200,196]]])g.quad([u+a-.055,h,d+.05],[u+a+.055,h,d+.05],[u+a+.055,h+.14,d],[u+a-.055,h+.14,d],col,41);label("post",u+.46,h,d+.08);for(const a of[.62,.7])g.rod([u+a,h,d-.02],.045,.036,1,[196,24,32],41,12)}function store2(g,clear){const{west:w,east:e,back:b,door:o,bar:bar2,rear,inner,floor:y,low,high,step,cafe,porch:p}=shop;flat(g,y,w,e,b,o,full,40);flat(g,y,inner,e,o,bar2,full,40);flat(g,y,-5.3,p.back,o,p.north,full,40);flat(g,y,w,e,bar2,rear,[190,186,190],41);alcove(g,(s,h,z)=>[s,h,b-z],w,e,high,shop.niche,.12);alcove(g,(s,h,z)=>[e+z,h,s],b,o,high,shop.arch,.1);toWest(g,w,b,o,0,low,crimson,34);toNorth(g,o,w,-5.3,0,low,crimson,34);toNorth(g,o,-5.3,p.back,p.top,low,crimson,34);toNorth(g,o,p.back,inner,0,high,crimson,34);toNorth(g,o,step,e,cafe,high,crimson,34);toWest(g,step,b,o,low,high,crimson,34);flat(g,low,w,step,b,o,crimson,34);flat(g,high,step,e,b,o,crimson,34);flat(g,cafe,inner,e,o,bar2,crimson,34);toWest(g,inner,o,bar2,0,cafe,crimson,34);toWest(g,e,o,rear,0,cafe,crimson,34);for(const[a,c,l,m]of[[-.99,-.972,0,2.33],[-.19,-.172,0,2.33],[-.99,-.172,2.33,2.348]])g.box(a,c,l,m,b,b+.012,[96,10,22],34);g.box(-1.21,-1.11,1.56,1.74,b,b+.012,white,41);for(const[u2,d2]of[[-3.94,-38],[-3.72,-37],[-3.94,-36]]){g.rod([u2,low-.16,d2],.13,.035,1,black,41,10);g.rod([u2,low-.166,d2],.006,.028,1,[255,244,224],5,10)}for(const[u2,d2]of[[-2.7,-36.2],[-1,-36.2],[-2.7,-37.6],[-1,-37.6]]){g.rod([u2,high-.01,d2],.01,.055,1,white,41,12);g.rod([u2,high-.014,d2],.006,.043,1,[255,244,224],5,12)}g.box(-1.87,-.84,high-.008,high,-38.7,-38.58,black,41);const{u,d,half,r}=shop.counter;island(g,u,d,half,r-.05,y,.11,black,41);island(g,u,d,half,r-.012,.11,.885,bronze,39);island(g,u,d,half,r,.885,.925,stone,41,stone);island(g,u-.1,d-.08,.52,.26,1.14,1.165,stone,41,stone,true);for(const a of[-.62,.42])for(const z of[-.2,.04])g.rod([u+a,.925,d+z],.215,.018,1,black,41,8);g.rod([u-.62,.76,d+r+.045],1.24,.012,0,[118,100,92],3,8);for(const a of[-.58,.58])g.rod([u+a,.76,d+r-.02],.07,.009,2,[118,100,92],3,6);goods(g,clear)}function bar(g){const{west:w,east:e,rear,bar:front,inner,cafe:h,panel,floor}=shop,edge2=panel.u+panel.r,n=9;flat(g,h,w,e,front,rear,crimson,34);toWest(g,w,front,rear,0,h,crimson,34);g.quad([w,0,rear],[edge2,0,rear],[edge2,h,rear],[w,h,rear],full,36);let l=edge2,y=panel.y;toNorth(g,rear-.18,edge2,e,0,y,crimson,34);g.quad([l,0,rear-.18],[l,0,rear],[l,y,rear],[l,y,rear-.18],crimson,34);for(let i=1;i<=n;i++){const q=i*Math.PI/2/n,m=panel.u+panel.r*Math.cos(q),t=panel.y+panel.r*Math.sin(q);g.quad([e,y,rear-.18],[l,y,rear-.18],[m,t,rear-.18],[e,t,rear-.18],crimson,34);g.quad([l,y,rear-.18],[l,y,rear],[m,t,rear],[m,t,rear-.18],crimson,34);l=m;y=t}toNorth(g,rear-.012,-3.905,-2.785,1.72,2.27,full,37,region("oman"));g.box(inner,-3.28,0,h,-32.78,-32.24,crimson,34);g.box(inner,-3,floor,.9,-33.46,-32.8,[166,24,38],41);g.box(inner,-2.985,.9,.93,-33.475,-32.79,stone,41);g.box(-3.34,-3.1,.93,1.25,-33.32,-32.98,[242,232,230],41);g.quad([-3.097,.932,-32.98],[-3.097,.932,-33.24],[-3.097,1.03,-33.14],[-3.097,1.248,-32.98],[206,22,42],41);for(const u of[-3.29,-3.15])for(const[a2,b2,c2,e2]of[[-.05,1.25,-.03,1.32],[-.03,1.32,0,1.345],[0,1.345,.03,1.32],[.03,1.32,.05,1.25]])g.quad([u,b2,-33.15+a2],[u+.007,b2,-33.15+a2],[u+.007,e2,-33.15+c2],[u,e2,-33.15+c2],[176,52,58],41);const a=-32.34,b=-31.72,top=.98;g.box(inner,e,floor,top-.03,a+.03,b,[40,36,38],41);g.box(inner,-2.34,top-.03,top,a,b,stone,41);g.box(-1.16,e,top-.03,top,a,b,stone,41);g.box(-2.34,-1.16,top-.05,top+.012,a-.012,b,[14,14,17],41);toNorth(g,a-.014,-2.31,-1.19,.16,top-.07,full,42,[0,0,1,0,1,1,0,1]);g.box(-3.02,-2.8,top+.09,top+.27,a+.24,a+.27,[24,24,27],41);g.box(-2.95,-2.87,top,top+.1,a+.24,a+.3,[24,24,27],41);g.box(-2.74,-2.56,top+.1,top+.17,a+.14,a+.17,[20,26,34],41);toNorth(g,a+.138,-2.72,-2.58,top+.115,top+.155,[44,104,128],5);g.box(-2.68,-2.62,top,top+.1,a+.13,a+.18,white,41);g.quad([-2.96,top+.01,a+.08],[-2.8,top+.01,a+.08],[-2.8,top+.04,a+.21],[-2.96,top+.04,a+.21],[22,22,26],41);const tray=(u,y2,w2,kind)=>{g.box(u-w2/2,u+w2/2,y2,y2+.05,a+.08,a+.4,oak,41);for(let i=0;i<2;i++)for(let j=0;j<Math.floor(w2/.075);j++){const x=u-w2/2+.045+.075*j,z2=a+.16+.15*i;if(kind)g.rod([x,y2+.05,z2],.034,.034,1,[240,234,230],41,8);else{g.box(x-.012,x+.012,y2+.05,y2+.135,z2-.055,z2+.055,[226,204,162],41);toNorth(g,z2-.057,x-.012,x+.012,y2+.08,y2+.11,[198,30,38],41)}}};tray(-2.08,top+.012,.38,1);tray(-1.62,top+.012,.44,0);tray(-.86,top,.44,0);for(const[key,x]of[["mochi",-2.06],["date",-1.6]])toNorth(g,a+.05,x-.075,x+.075,top+.03,top+.142,full,37,region(key));const c=rear-.62,k=.9,z=c+.1;g.box(w,-2.52,floor,k-.03,c+.02,rear-.01,[70,68,72],41);g.box(w,-2.52,k-.03,k,c,rear-.01,[34,32,35],41);for(const u of[-3.1,-3.72,-4.34,-4.96])g.box(u-.004,u+.004,.1,k-.05,c+.014,c+.02,black,41);g.box(-2.88,-2.56,k,1.7,z,rear-.06,[150,146,150],41);g.box(-2.86,-2.58,1.52,1.68,z-.006,z,[26,26,30],41);g.box(-2.78,-2.66,1.3,1.42,z-.09,z,[222,220,220],41);for(const u of[-3.06,-3.24]){g.box(u-.07,u+.07,k,1.42,z+.06,rear-.1,[30,30,34],41);g.box(u-.035,u+.035,1.28,1.36,z+.052,z+.06,[72,120,170],41);g.rod([u,k+.06,z+.02],.17,.05,1,[196,196,198],41,10)}g.box(-3.62,-3.46,k,1.32,z+.1,z+.32,[34,33,36],41);g.rod([-3.54,1.32,z+.21],.2,.075,1,[52,42,38],41,12);g.rod([-3.54,1.52,z+.21],.02,.085,1,black,41,12);g.box(-4.14,-3.74,k+.04,1.36,z+.04,z+.42,[146,142,146],3);g.box(-4.16,-3.72,k,k+.05,z-.02,z+.44,[26,26,30],41);g.box(-4.02,-3.86,1.27,1.34,z+.032,z+.04,[52,92,122],5);for(const u of[-4.04,-3.84])g.rod([u,1.13,z-.07],.12,.018,2,black,41,6);for(let i=0;i<4;i++)g.rod([-4.08+.095*i,1.36,z+.2],.1,.036,1,[222,212,204],41,8);for(const[u,h2]of[[-4.3,.34],[-4.38,.3],[-4.46,.33]])g.rod([u,k,z+.16],h2,.04,1,[226,206,200],41,10);g.rod([-4.68,k+.02,z+.2],.44,.105,1,[172,168,172],3,18);g.rod([-4.68,k+.46,z+.2],.03,.11,1,black,41,18);g.rod([-4.68,k+.09,z+.06],.05,.022,2,black,41,10);g.box(-5.26,-4.9,k-.002,k+.004,z+.02,z+.36,[120,118,122],3);g.rod([-5.08,k,z+.42],.24,.011,1,steel,3,8);g.rod([-5.08,k+.24,z+.27],.15,.01,2,steel,3,8);for(const[u,d]of[[-2.45,-30.95],[-3.85,-30.85],[-4.85,-30.75],[-2.3,-32.6],[-1,-32.6],[-1,-33.9],[-2.3,-33.9]]){g.box(u-.12,u+.12,h-.006,h,d-.06,d+.06,black,41);for(const x of[-.06,.06])g.rod([u+x,h-.012,d],.008,.038,1,[255,246,228],5,10)}g.box(-4,-3.76,h-.008,h,-31.35,-31.17,white,41);for(let i=0;i<6;i++)g.box(-3.98,-3.78,h-.011,h-.007,-31.335+.027*i,-31.325+.027*i,[70,60,62],41);g.rod([-3,h-.012,-31.35],.012,.11,1,[226,220,222],41,18);g.rod([-2.3,h-.05,-31],.05,.045,1,[232,230,232],41,12)}var inside=(u,d,[l,r,a,b])=>u>=l&&u<=r&&d>=a&&d<=b;var ways=[[.32,1.77,-2.02,13.5],[.76,1.33,-2.42,-1.86],[.27,1.82,-45.72,-2.36],[.76,1.33,-46.42,-45.68],[.27,1.82,-58.1,-46.36],[-4.95,.3,-51.4,-46.8],[1.8,2.75,-7.92,-5.58],[2.7,7.76,-20.85,-4.88],[4.58,6.12,-21.62,-20.8],[2.7,7.9,-40.74,-21.6],[1.8,2.75,-24.45,-22.58]];var shut=[[-.45,8.95,-58.7,6.35],[-.12,.34,3.8,12.6],[1.75,2.3,3.8,12.6],[-.3,2.4,-60.2,-58]];var sales=[[-6.15,-3.95,-34.68,-32.88],[-4.26,-3.86,-35.62,-34.6],[-5.34,-.4,-39,-35.38],[-2.76,-.4,-35.5,-32.62],[-3.14,-2.7,-35.5,-33.72]];var mass=[[-6.4,0,-37.28,-34.97],[-5.79,0,-39.74,-37.28],[-3.56,0,-35,-32.2],[-5.71,0,-32.26,-30.01]];function parlour(u,d){if(u>0||d<-39.8||d>-29.95)return;for(const way of sales)if(inside(u,d,way)){const{counter:c}=shop;if(d<-36&&Math.hypot(Math.max(0,Math.abs(u-c.u)-c.half),d-c.d)<c.r+.2)return false;return shop.floor}for(const area of mass)if(inside(u,d,area))return false;if(inside(u,d,[-5.71,-3.5,-34.98,-32.25]))return false}function footing(x,z,eye){const[u,d]=toLocal(x,z);if(u<-6.75||u>9||d<-60.2||d>13.6||Number.isFinite(eye)&&eye>4.6)return;if(d>-20.2&&d<-18.1&&u<-.45){if(inside(u,d,[-4.32,-.75,-19.72,-18.55])||inside(u,d,[-5.4,-4.2,-19.38,-18.94]))return .012;return u>-4.98?false:void 0}const sale=parlour(u,d);if(sale!==void 0)return sale;for(const way of ways)if(inside(u,d,way)){if(d<-21.3&&u>1.9){for(const[a,b]of seats)if(Math.abs(u-a)<.56&&Math.abs(d-b)<.92)return false}if(u<0&&d<-46)return .271+.0212*u;return level(d)}for(const area of shut)if(inside(u,d,area))return false}function installHall({meshes,light,mobile}){const base=meshes.find(m=>m.userData.label==="3-67-0"),y=base?.position.y||0;if(!base)throw Error("S15 の建物が見つかりません");const eaves=meshes.find(m=>m.name==="S15 通路入口の透明庇");if(!open(base,eaves))throw Error("S15 の回廊の面が想定と異なります");const image=canvas=>{const t=new T2.CanvasTexture(canvas);t.anisotropy=mobile?2:8;return t};const letters=image(lettering(mobile?.5:1)),etched=image(etching(mobile?.5:1));const make=()=>finishes(light,letters,etched);const hallway=batch(),clear=batch(),rooms=batch(),annex=batch(),haze=batch();corridor(hallway,clear);canopy(hallway,clear,eaves);crystal(rooms);cinema(rooms);beams(haze);links(annex);const sale=batch(),panes=batch();porch(sale,panes);store2(sale,panes);bar(sale);const A=make(),B=make(),C=make(),D=make();C.clear.dispose();const parts=[hallway.mesh(A.solid,"水天井の回廊",y),rooms.mesh(B.solid,"発光壁と上映室",y),annex.mesh(C.solid,"ひろがる絆",y),clear.mesh(A.clear,"水膜とガラス",y),haze.mesh(B.clear,"映写の光",y),sale.mesh(D.solid,"売店と喫茶",y),panes.mesh(D.clear,"売店の硝子",y)];const inner=parts[1],shaft=parts[4],trade=parts[5],glazing=parts[6];inner.visible=shaft.visible=false;meshes.push(...parts);return{floor:footing,update(camera){const p=camera.position,[u,d]=toLocal(p.x,p.z);inner.visible=u>-.6&&u<9&&d>-60&&d<14&&p.y<5.6;shaft.visible=inner.visible&&u>room.west-1&&d>-42&&d<-3;trade.visible=glazing.visible=u<.1||p.y>6},dispose(){letters.dispose();etched.dispose()}}}export{installHall,toLocal,toWorld};
