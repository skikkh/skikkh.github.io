import{air,varying,vert,wrap}from"./piece-BGZQROOH.js";import"./piece-OL4KRDFD.js";import"./piece-SOILGYMO.js";import"./piece-42O5ET72.js";import{inside_type_default,pen}from"./piece-ZLAFKS4Y.js";import"./piece-A77SPRIR.js";import*as T3 from"./lib/three.module.min.js";import*as T from"./lib/three.module.min.js";var sheet=[2048,4096];var wanted={z1:[860,900],z2:[1100,1290],logo:[1130,330],film:[1130,330],journey:[800,190],zone1:[1e3,330],zone2:[1100,300],zone3:[1180,300],scan:[1e3,390],go2:[430,300],go3:[430,300],expo:[620,230],us:[820,230],powered:[420,46],perfume:[620,220],tag0:[420,34],tag1:[420,34],tag2:[420,34],tag3:[420,34],tag4:[420,34],tag5:[420,34],tag6:[420,34],year0:[130,34],year1:[130,34],year2:[130,34],year3:[130,34],year4:[130,34],year5:[130,34],year6:[190,34],digits:[620,96],howto:[940,520],pad:[150,190],hot:[430,56],police:[430,150],inochi:[430,820],calling:[470,104],touch:[430,760],desk:[430,560],mark:[250,80],exit:[200,100]};var place={z2:[4,4],logo:[4,1304],z1:[1114,4],howto:[4,1644],inochi:[1144,914],touch:[1584,914],film:[4,2174],desk:[1584,1684],zone3:[4,2514],scan:[4,2824],zone2:[4,3224],zone1:[1014,2824],us:[1144,2254],journey:[1194,2494],digits:[954,1744],expo:[954,1850],police:[1144,2090],go2:[1114,3164],perfume:[1114,3474],calling:[1194,2694],go3:[1554,3164],exit:[1674,2694],hot:[4,3534],mark:[1744,3474],tag1:[444,3534],pad:[874,3534],tag0:[444,3578],powered:[4,3600],tag3:[434,3622],tag6:[4,3656],tag5:[434,3666],tag4:[4,3700],tag2:[1034,3704],year0:[954,1644],year5:[954,1688],year2:[954,2090],year3:[1884,2694],year1:[1884,2738],year6:[1744,3564],year4:[1744,3608]};var cells=Object.fromEntries(Object.entries(wanted).map(([name,size])=>[name,[...place[name],...size]]));var cellUV=name=>{const[x,y,w,h]=cells[name];return[x/sheet[0],1-(y+h)/sheet[1],w/sheet[0],h/sheet[1]]};var latin='"Futura","Jost","Century Gothic","Avenir Next",sans-serif';var japanese='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif';var slab='"Rockwell","Roboto Slab","Courier New",serif';function printSheet(scale=1){const canvas=document.createElement("canvas");canvas.width=sheet[0]*scale;canvas.height=sheet[1]*scale;const g=pen(canvas.getContext("2d"),inside_type_default);g.scale(scale,scale);g.fillStyle="#000";g.fillRect(0,0,...sheet);const on=(name,draw)=>{const[x,y,w,h]=cells[name];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.fillStyle="#fff";g.strokeStyle="#fff";g.textBaseline="alphabetic";g.textAlign="left";draw(w,h);g.restore()};function text(s,x,y,size,width=0,font=japanese,weight=500){g.font=weight+" "+size+"px "+font;const chars=[...s],natural=chars.map(c=>g.measureText(c).width);const sum=natural.reduce((a,b)=>a+b,0);if(!width){g.fillText(s,x,y);return sum}const gap=chars.length>1?(width-sum)/(chars.length-1):0;if(gap<-size*.12){g.save();g.translate(x,y);g.scale(width/sum,1);g.fillText(s,0,0);g.restore();return width}let at=x;chars.forEach((c,i)=>{g.fillText(c,at,y);at+=natural[i]+gap});return width}const center=(s,cx,y,size,width,font,weight)=>{g.font=(weight||500)+" "+size+"px "+(font||japanese);const w=width||g.measureText(s).width;text(s,cx-w/2,y,size,width||0,font,weight)};const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};const strokes={P:"M15,130V34Q15,15 34,15H60A24,24 0 0 1 60,63H52",A:"M15,130V48A33,33 0 0 1 81,48V130",R:"M15,130V34Q15,15 34,15H58A22,22 0 0 1 60,59H56M62,60L78,130",L:"M15,15V66Q15,85 34,85H76",E:"M130,15H40Q15,15 15,40V60Q15,85 40,85H130M28,50H64",T:"M-30,15H76M46,15V130",V:"M6,-20L44,96M78,15L50,96"};function letter(c,x,y,size,frame2){g.save();g.inkShapes=1;g.translate(x,y);g.scale(size/100,size/100);if(frame2){g.lineWidth=2.2;g.strokeRect(-3,-3,102,106);g.beginPath();g.ellipse(48,50,60,62,0,0,Math.PI*2);g.stroke()}if(c==="·")dot(48,50,frame2?12:17);else{g.beginPath();g.rect(0,0,c==="E"?92:100,100);g.clip();g.lineWidth=29;g.lineCap=g.lineJoin="round";g.stroke(Object.assign(new Path2D(strokes[c]),{d:strokes[c]}));if(c==="A")dot(48,49,14.5)}g.inkShapes=0;g.restore()}function brand(frame2){const size=118,pitch=138;for(let i=0;i<8;i++){letter("PARALLEL"[i],14+i*pitch,18,size,frame2);letter("·TRAVEL·"[i],14+i*pitch,18+size+34,size,frame2)}}on("logo",()=>brand(false));on("film",()=>brand(true));on("powered",()=>{text("POWERED BY",0,34,28,205,latin);text("IOWN",250,35,34,150,'"Times New Roman",serif')});on("journey",()=>{text("時空を超える旅へ",60,70,56,680,japanese,600);text("A Journey Across Time and Space",0,160,40,800,'"DIN Condensed","Bahnschrift","Arial Narrow",sans-serif')});on("z1",()=>{text("ZONE",14,96,86,390,latin);dot(500,66,10);text("1",586,96,84,0,'"Rockwell","Bodoni 72",serif');text("コミュニケーションの進化と，超えられない隔たり．",14,196,33,770,japanese,600);text("テクノロジーの向こう側にある，感情や感覚とは．",14,246,33,740,japanese,600);text("The evolution of communication, and the distances we still cannot cross.",14,310,23,732,latin,500);text("What emotions and sensations lie beyond technology's reach?",14,346,23,640,latin,500);dot(24,400,10);["手紙に始まり、電報、電話、そしてインターネット。","通信技術の発達によって、距離を超えて","さまざまな人とコミュニケーションができるようになった私たち。","それでも、本当の意味で私たちはつながったのだろうか。","言葉にできない気持ちは。映像では表せない感覚は。","一緒にいれば感じられるはずの、気配、空気、心の機微は。","次世代情報通信基盤 IOWN とともに、","私とあなたと世界のまじわりを、新しい次元へ。"].forEach((s,i)=>text(s,14,462+i*28,18.5,[...s].length*20));["From letters to telegrams, telephones and then the internet.","With advances in communication technology, we're now able to communicate with people across distances.","And still, we wonder: are we truly connected?","What about the feelings we can't express in words? The sensations that images can't convey?","What about the subtleties of presence, atmosphere, and heart we feel when we are together?","Together with IOWN, our next-generation information and communications infrastructure,","You, me, and the world come together in a new dimension."].forEach((s,i)=>text(s,14,702+i*23,15.5,0,latin,600))});on("z2",()=>{text("ZONE",14,96,88,480,latin);dot(612,64,11);text("2",710,98,94,0,'"Bodoni 72","Times New Roman",serif',600);["もしも隔たりを超えられるとしたら．","時間と空間がひとつになった時，","そこにはあたらしい感覚が生まれていく．"].forEach((s,i)=>text(s,14,194+i*58,40,[...s].length*45,japanese,600));text("What if we could cross the distances between us?",14,382,28,0,latin,500);text("When time and space merge into one, new sensations are born.",14,428,28,0,latin,500);dot(27,492,13);["2025 年の NTT パビリオンと 1970 年の電気通信館。","ふたつの“万博会場”の時間と空間を自由にいきかう IOWN を使った世界初のパフォーマン","スペシャルパフォーマーに Perfume を迎え、2025 年 4 月に","夢洲と万博記念公園をつないで行われたライブパフォーマンスを空間まるごと伝送。","ライブの再現映像ではなく、３人の三次元のデータから、","振動、照明、演出すべてを時間を超えて追体験いただきました。","それを可能にしたのが、3D 点群スキャン、3D カメラ、触覚振動伝送、空間同期技術。","さまざまなテクノロジーを駆使することで、時空の隔たりを超えて「私たち」がひとつに","IOWN による未来のコミュニケーションです。"].forEach((s,i)=>text(s,14,566+i*44,23.5));["The 2025 NTT Pavilion and the 1970 Telecommunications Pavilion.","The world's first performance using IOWN, moving freely between the time and space of two Expo venues.","Featuring special performers Perfume, we transmit the full spatial experience of their live performance","from April 2025 connecting Yumeshima and the Expo '70 Commemorative Park.","This is not simply video footage of a live performance.","Using three-dimensional data of the three performers we've enabled you to experience the vibrations,","production elements across time.","3D point cloud scanning, 3D cameras, haptic vibration transmission,"].forEach((s,i)=>text(s,i===6?190:i===7?360:14,980+i*36,19.5,0,latin,500))});on("zone1",w=>{center("ZONE",w/2-54,50,50,230,latin);dot(w/2+96,33,7);text("1",w/2+130,51,50,0,'"Rockwell",serif');center("コミュニケーションの進化と，超えられない隔たり．",w/2,118,37,980,japanese,600);center("テクノロジーの向こう側にある，感情や感覚とは．",w/2,174,37,940,japanese,600);center("The evolution of communication, and the distances we still cannot cross.",w/2,228,23,760,latin);center("What emotions and sensations lie beyond technology's reach?",w/2,262,23,640,latin);center("PARALLEL · TRAVEL",w/2,314,30,330,latin,800)});on("zone2",w=>{center("ZONE",w/2-54,48,48,230,latin);dot(w/2+96,32,7);text("2",w/2+130,50,52,0,'"Bodoni 72","Times New Roman",serif',600);center("もしも隔たりを超えられるとしたら，",w/2,112,36,560,japanese,600);center("時間と空間がひとつになった時，そこにはあたらしい感覚が生まれていく．",w/2,166,34,1090,japanese,600);center("What if we could cross the distances between us? When time and space merge into one, new sensations are born.",w/2,214,20,1010,latin);center("PARALLEL · TRAVEL",w/2,274,28,300,latin,800)});on("zone3",w=>{center("ZONE",w/2-54,52,52,240,latin);dot(w/2+100,34,7);text("3",w/2+134,53,50,0,'"Bodoni 72","Times New Roman",serif',600);center("あらゆる制約から解き放たれる自分．",w/2,122,42,760,japanese,600);center("新しい「私たち」の可能性と出会おう．",w/2,182,42,790,japanese,600);center("the self is freed from every constraint. Let’s discover the possibilities of a new “us”",w/2,232,24,1e3,latin);center("PARALLEL · TRAVEL",w/2,286,28,300,latin,800)});on("scan",w=>{dot(w/2-440,64,9);dot(w/2+440,64,9);center("スキャンコーナー",w/2,88,78,800,japanese,500);center("Scan Stations",w/2,178,50,410,latin);center("先頭の３名さま カメラ前にお越しください",w/2,274,41,900,japanese,500);center("The first 3 people, please come to each station.",w/2,346,32,760,latin)});const arrow=()=>{for(let i=0;i<13;i++)dot(52+i*28,46,7);for(const[x,y]of[[30,46],[42,28],[42,64],[58,12],[58,80]])dot(x,y,8)};on("go2",()=>{arrow();text("Please move to",28,140,34,0,latin,700);text("ZONE",28,204,60,250,latin,600);dot(312,184,7);text("2",346,205,58,0,'"Bodoni 72",serif',700);text("へお進みください",28,270,42,374,japanese,600)});on("go3",()=>{text("Please move to",28,140,34,0,latin,700);text("ZONE",28,204,60,250,latin,600);dot(312,184,7);text("3",346,205,58,0,'"Bodoni 72",serif',700);text("へお進みください",28,270,42,374,japanese,600)});on("expo",()=>{text("EXPO1970",8,96,100,600,'"DIN Alternate","Bahnschrift",sans-serif',700);text("OSAKA, SUITA",8,196,78,600,'"DIN Alternate","Bahnschrift",sans-serif',700)});on("us",w=>{center("新しい「私たち」へ",w/2,86,78,780,japanese,600);center("Toward a new “us”",w/2,186,60,640,latin)});on("perfume",w=>{center("Perfume",w/2,120,96,360,'"Snell Roundhand","Savoye LET",cursive',400);center("2025.4.2",w*.8,46,30,120,latin)});["LETTERPRESS PRINTING","MORSE TELEGRAPH","ROTARY DIAL PHONE","PUSH-BUTTON PHONE","CELL PHONE","SMARTPHONE","CAVE PAINTING"].forEach((s,i)=>on("tag"+i,()=>text(s,2,28,30,Math.min(414,[...s].length*20.4),slab,800)));["1400s","1832","1933","1969","1987","2007"].forEach((s,i)=>on("year"+i,()=>text(s,2,28,30,s.length*21,slab,800)));on("year6",()=>text(",000 B.C.",34,28,30,150,slab,800));on("digits",()=>{[..."0123456789:"].forEach((c,i)=>center(c,28+i*56,80,88,0,'"DIN Alternate","Avenir Next",sans-serif',300))});on("mark",()=>nttMark(10,8,230,"#fff"));function nttMark(x,y,w,ink){g.save();g.translate(x,y);g.scale(w/245,w/245);g.strokeStyle=g.fillStyle=ink;g.lineWidth=8.5;g.beginPath();g.ellipse(39,37,35,35,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(39,20,12,15,0,0,Math.PI*2);g.stroke();g.font="900 59px Arial,sans-serif";g.scale(1.23,1);g.fillText("NTT",73,60,125);g.restore()}on("howto",(w,h)=>{const cream="#f3e8cf",teal="#127a86",ink="#33302c";g.fillStyle=cream;g.fillRect(0,0,w,h);g.fillStyle=teal;g.fillRect(0,0,236,h);g.fillStyle="#fff3da";const narrow='"DIN Condensed","Bahnschrift","Arial Narrow",sans-serif';text("HOW TO USE",36,62,46,170,narrow,700);text("せかいが",38,106,26,98,japanese,700);text("きこえる伝話",38,140,26,146,japanese,700);text("“Denwa” for listening to",38,176,20,156,narrow,500);text("the universe",48,198,20,82,narrow,500);[[["受話器を","耳にあてよう。"],"Hold receiver to ear."],[["聴きたいタイトルを","選ぼう。"],"Select desired title."],[["番号を","プッシュしよう。","たとえば「#396」"],"Press the number.","#397 as an example."]].forEach(([ja,...en],i)=>{const y=226+i*76;g.fillStyle="#e8ddc2";g.beginPath();g.roundRect(48,y,60,56,4);g.fill();g.strokeStyle=teal;g.lineWidth=2.4;g.beginPath();if(i===0){g.arc(80,y+24,13,.8,5.2);g.moveTo(90,y+18);g.lineTo(94,y+34);g.lineTo(84,y+44)}if(i===1)for(let q=0;q<4;q++){g.moveTo(56,y+13+q*10);g.lineTo(100,y+13+q*10)}if(i===2)for(let q=0;q<9;q++)g.rect(68+q%3*8,y+12+Math.floor(q/3)*8,5,5);g.stroke();g.fillStyle="#fff3da";g.font="700 13px "+japanese;g.fillStyle="#e8ddc2";dot(46,y+6,8);g.fillStyle=teal;g.fillText(i+1,42,y+11);g.fillStyle="#fff3da";ja.forEach((s,q)=>text(s,118,y+12+q*15,12,0,japanese,700));en.forEach((s,q)=>text(s,122,y+(ja.length>2?56:44)+q*13,13,0,narrow))});text("それぞれ日本語版・英語版をご用意しています。",44,474,8.6);text("Both Japanese and English versions are available.",44,488,8.6,0,narrow);const items=[["#000","#001","世界のはじまり","The Beginning","#e2552b"],["#396","#397","春","Spring","#f3c23b"],["#490","#491","大雨","Summer Showers","#a9a9b4"],["#420","#421","お願い","A Favor","#e05a34"],["#810","#811","マルチタスク","Multitasking","#1c7e86"],["#279","#280","運命","Fate","#f3c23b"],["#720","#721","宇宙人","Space Aliens","#ee6a34"],["#566","#567","カミナリ","Thunder","#23564f"],["#373","#374","裏側","The Other Side","#a9a9b4"],["#408","#409","グッドナイト","Good Night","#dd5730"]];items.forEach(([a,b,ja,en,c],i)=>{const x=266+Math.floor(i/5)*340,y=24+i%5*96;g.fillStyle=c;dot(x+34,y+38,34);emblem(i,x+34,y+38);g.fillStyle=ink;text(a,x+82,y+30,33,58,narrow,600);text(b,x+82,y+68,33,58,narrow,600);g.fillRect(x+146,y+19,30,1.6);g.fillRect(x+146,y+57,30,1.6);text(ja,x+184,y+29,25,Math.min(132,[...ja].length*26),japanese,700);text(en,x+184,y+68,27,0,narrow,500)});text("協力：一般社団法人サウンドアーカイブスジャパン",668,506,8.4);text("Supported by SOUND ARCHIVES JAPAN",812,516,7.6,0,narrow);g.fillStyle=ink});function emblem(i,x,y){g.save();g.translate(x,y);g.lineWidth=3;g.lineCap="round";const p=(d,fill,stroke)=>{const q=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(q)}if(stroke){g.strokeStyle=stroke;g.stroke(q)}};if(i===0){p("M0,-26L6,-12L20,-20L14,-5L28,0L14,6L20,20L5,13L0,27L-6,13L-20,20L-14,5L-28,0L-14,-6L-19,-20L-5,-12Z","#1f5a5c");p("M0,-14L5,-5L14,0L5,6L0,14L-5,6L-14,0L-5,-5Z","#f6ead0")}if(i===1)for(let k=0;k<5;k++){g.rotate(Math.PI*.4);p("M0,-4C-11,-10 -8,-24 0,-20C8,-24 11,-10 0,-4Z","#d9482c")}if(i===2){p("M-24,2A24,20 0 0 1 24,2L12,-2L0,2L-12,-2Z","#1f6b62");p("M-12,-2A12,19 0 0 1 12,-2L0,2Z","#f1c545");p("M0,0V24Q0,30 -7,27","","#2b2b2b")}if(i===3){p("M-26,6L-22,-3L-12,-6L-5,-14H12L20,-5L26,0V10H-26Z","#e8d06b","#2b2b2b");g.fillStyle="#2b2b2b";dot(-14,11,6);dot(15,11,6)}if(i===4){p("M-24,0Q-12,-18 0,-10Q12,-18 24,0Q12,20 0,19Q-12,20 -24,0Z","#d9553a");p("M-17,1Q0,-8 17,1Q0,12 -17,1Z","#3b1614")}if(i===5)p("M-28,12C10,26 28,-18 6,-24C-16,-28 -18,14 28,10","","#b0522a");if(i===6){p("M4,-2L-4,30H22Z","#f6d95c");g.save();g.rotate(-.24);p("M-27,0A27,8 0 1 0 27,0A27,8 0 1 0 -27,0Z","#8f8a55","#2b2b2b");p("M-12,-4A12,11 0 0 1 12,-4Z","#c7bd77","#2b2b2b");g.restore()}if(i===7)p("M4,-30L-6,-8L5,-4L-10,14L2,14L-8,30","","#f2e27c");if(i===8){p("M-15,-14V22H15V-14Z","#f0c93f","#2b2b2b");p("M-15,-14A15,7 0 1 0 15,-14A15,7 0 1 0 -15,-14Z","#1f5a52","#2b2b2b")}if(i===9){p("M-24,-4L0,-26L24,-4V26H-24Z","#23423f");p("M-15,4L0,-10L15,4V26H-15Z","#e2643a");p("M-6,2H6V22H-6Z","#f3cf52")}g.restore()}on("pad",(w,h)=>{g.fillStyle="#d9d5c8";g.fillRect(0,0,w,h);[..."123456789*0#"].forEach((c,i)=>{const x=12+i%3*44,y=12+Math.floor(i/3)*43;g.fillStyle="#8d8b82";g.fillRect(x+2,y+3,38,34);g.fillStyle="#f3f1e8";g.fillRect(x,y,38,34);g.fillStyle=c==="*"?"#c23a30":c==="#"?"#2b7fae":"#262626";center(c,x+19,y+27,27,0,latin,700)})});on("hot",(w,h)=>{g.fillStyle="#f5cf1e";g.fillRect(0,0,w,h);g.fillStyle="#231f1c";center("高温注意　Hot!",w/2,41,36,250,japanese,800);for(const x of[34,w-34]){g.beginPath();g.moveTo(x,10);g.lineTo(x+20,46);g.lineTo(x-20,46);g.fill()}});on("police",(w,h)=>{g.fillStyle="#c9c9c4";g.fillRect(0,0,w,h);g.fillStyle="#35332f";g.fillRect(8,8,w-16,h-16);g.fillStyle="#c8372c";dot(70,h/2,40);g.fillStyle="#e8e2d6";dot(70,h/2,17);text("警察",134,56,25,0,japanese,700);text("火事",134,92,23,0,japanese,700);text("救急",134,124,23,0,japanese,700);g.fillStyle="#ff6a4d";text("110",214,58,42,0,latin,700);text("119",214,116,42,0,latin,700)});on("inochi",(w,h)=>{text("いのち",94,72,46,174,japanese,500);text("ふれあう",90,126,46,232,japanese,500);text("伝話",88,180,46,106,japanese,500);center("いのち動的平衡館と",w/2+4,252,24,230,japanese,700);center("触感でつながりあっています。",w/2-4,282,24,334,japanese,700);center("Connect with the Dynamic Equilibrium of Life Pavilion",w/2,310,14.5,360,latin,600);center("through the sense of touch.",w/2,330,14.5,186,latin,600);g.lineWidth=2.4;g.lineCap="round";const icon=d=>g.stroke(new Path2D(d));dot(58,374,13);icon("M80,378a11,11 0 1 1 1,18L84,430M70,396L66,420L82,428L90,452M84,400L104,446");icon("M166,432H254L262,474M176,424Q202,408 232,412L262,404M214,404L262,398M178,410l-6,-8M186,406l-3,-9");icon("M318,430a19,19 0 1 0 30,-8M332,430L356,414L384,444M340,436L372,466M304,452a30,30 0 0 0 22,16M352,392a26,26 0 0 1 18,20");center("相手に声をかけよう",78,482,11.5,104,japanese,700);center("Say hello.",78,498,11,0,latin,600);center("机にふれて振動を送ろう",212,498,11.5,130,japanese,700);center("Let's touch the desk.",212,514,11,0,latin,600);center("聴診器を胸に当てて",350,494,11.5,112,japanese,700);center("鼓動を伝えよう",350,509,11.5,86,japanese,700);center("Let's send your heartbeat.",356,525,10.5,138,latin,600);center("電話から伝話へ",w/2,586,24,206,japanese,500);g.save();g.translate(w/2,672);g.fillStyle="#fff";dot(-62,-12,60);dot(62,18,60);g.beginPath();g.moveTo(-18,-54);g.lineTo(106,60);g.lineTo(18,60);g.lineTo(-106,-54);g.fill();g.strokeStyle="#000";g.lineWidth=4;g.beginPath();g.moveTo(-104,-54);g.lineTo(-4,38);g.moveTo(4,-32);g.lineTo(104,60);g.stroke();g.restore();center("powered by IOWN",w/2,786,25,232,latin,600)});on("calling",(w,h)=>{g.fillStyle="#eef4ff";g.fillRect(0,0,w,h);g.fillStyle="#5b6470";center("ふれあう通信中",w/2+24,68,40,300,japanese,600);g.strokeStyle="#5b6470";g.lineWidth=5;g.beginPath();g.arc(76,46,16,.5,2.6);g.arc(98,46,9,-1,1);g.stroke()});on("touch",(w,h)=>{const b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,"#5f7f8c");b.addColorStop(.62,"#7d98a0");b.addColorStop(1,"#3b4a4f");g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle="rgba(222,236,240,.5)";g.beginPath();g.ellipse(214,410,58,72,0,0,7);g.fill();g.beginPath();g.ellipse(214,660,142,180,0,0,7);g.fill();g.fillStyle="#e2483c";dot(36,46,11);text("LIVE TOUCH",56,58,34,196,latin,700);g.fillStyle="#fff";text("いのち動的平衡館とつながっています。",26,100,21,366,japanese,700);text("あなたの鼓動を伝えることもできます。",26,130,21,356,japanese,700)});on("desk",(w,h)=>{g.fillStyle="#7fae1c";g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle="#fff";g.lineWidth=3.2;dot(194,64,17);dot(228,66,17);center("いのち",w/2,120,26,96);center("ふれあう伝話",w/2,152,26,176);for(const s of[-1,1]){g.save();g.translate(w/2+s*92,340);g.scale(s*1.12,1.12);g.stroke(new Path2D("M-34,58Q-42,18 -34,-4V-46a8,8 0 0 1 16,0V-14V-62a8,8 0 0 1 16,0V-14V-58a8,8 0 0 1 16,0V-8V-40a8,8 0 0 1 16,0V20Q28,62 12,64H-22Q-32,64 -34,58M-34,18L-52,-4a8,8 0 0 1 12,-10L-34,-8"));g.restore();center("ふれる",w/2+s*92,360,15,0,japanese,700)}center("いのち動的平衡館と触感でつながりあっています。",w/2,486,17,376,japanese,700);center("Connect with the Dynamic Equilibrium of Life Pavilion through the sense of touch.",w/2,512,11,390,latin,500)});on("exit",(w,h)=>{g.fillStyle="#0d8a4e";g.fillRect(0,0,w,h);g.fillStyle="#e9fff2";dot(70,24,11);g.lineWidth=13;g.lineCap="round";g.strokeStyle="#e9fff2";g.stroke(new Path2D("M72,42L84,62L66,88M84,62L104,80M72,44L50,58M76,44L98,50"));g.fillRect(120,14,56,72);g.fillStyle="#0d8a4e";g.beginPath();g.moveTo(166,50);g.lineTo(140,30);g.lineTo(140,70);g.fill()});return canvas}var F=.03;var spec=[[394.55,-164.68,-5,.04,.43,8,6.84],[404.53,-187.29,19.65,.015,.08,9.75,8.43],[418.8,-166.01,38.85,1.52,1.22,8,4.86]];var wings=spec.map(([x,z,deg,ox,oz,h,H])=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{c,s,x:x+ox*c-oz*s,z:z+ox*s+oz*c,h,H}});var world=(f,u,v)=>[f.x+u*f.c-v*f.s,f.z+u*f.s+v*f.c];var local=(f,x,z)=>[(x-f.x)*f.c+(z-f.z)*f.s,(z-f.z)*f.c-(x-f.x)*f.s];var along=([x,z],[X,Z])=>{const d=Math.hypot(X-x,Z-z);return{c:(X-x)/d,s:(Z-z)/d,x,z,length:d}};var flat={c:1,s:0,x:0,z:0};function kit(){const xyz=[],nor=[],rgb=[],uv=[],ids=[];let f=flat,zone=5,base=0;const A=new T.Vector3,B=new T.Vector3;const pt=([u,y,v])=>[f.x+u*f.c-v*f.s,y+base,f.z+u*f.s+v*f.c];function put(p,m,c,a,b){xyz.push(...p);nor.push(...m);rgb.push(c>>16&255,c>>8&255,c&255);uv.push(a,b);return xyz.length/3-1}const code=type=>(zone*20+type)*100+50;function quad(a,b,c,d,ink,type=0,st=null){const p=[a,b,c,d].map(pt);A.set(p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]);B.set(p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]);A.cross(B);if(A.lengthSq()<1e-14){B.set(p[3][0]-p[0][0],p[3][1]-p[0][1],p[3][2]-p[0][2]);A.set(p[2][0]-p[0][0],p[2][1]-p[0][1],p[2][2]-p[0][2]).cross(B)}A.normalize();const m=[A.x,A.y,A.z],k=code(type);const i=p.map((q,j)=>put(q,m,ink,k+(st?st[j][0]:0),st?st[j][1]:0));ids.push(i[0],i[1],i[2],i[0],i[2],i[3])}function box2(u,U,y,Y,v,V,ink,type=0,skip=""){const q=(a,b,c)=>[a?U:u,b?Y:y,c?V:v];if(!skip.includes("下"))quad(q(0,0,0),q(1,0,0),q(1,0,1),q(0,0,1),ink,type);if(!skip.includes("上"))quad(q(0,1,0),q(0,1,1),q(1,1,1),q(1,1,0),ink,type);quad(q(0,0,0),q(0,1,0),q(1,1,0),q(1,0,0),ink,type);quad(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),ink,type);quad(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),ink,type);quad(q(1,0,0),q(1,1,0),q(1,1,1),q(1,0,1),ink,type)}const plate=(u,U,v,V,y,ink,type=0)=>quad([u,y,v],[U,y,v],[U,y,V],[u,y,V],ink,type);function tube(points,r,ink,type=6,n2=8,cap=true){const P=points.map(q=>new T.Vector3(...pt(q))),k=code(type);let prior=null;const rings=P.map((p,i)=>{const t=(P[i+1]||p).clone().sub(P[i-1]||p).normalize();const e=prior?prior.clone().addScaledVector(t,-prior.dot(t)).normalize():new T.Vector3(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0).cross(t).normalize();prior=e;const g=t.clone().cross(e),R=Array.isArray(r)?r[i]:r;return Array.from({length:n2},(_,j)=>{const a=j/n2*Math.PI*2,m=e.clone().multiplyScalar(Math.cos(a)).addScaledVector(g,Math.sin(a));return put([p.x+m.x*R,p.y+m.y*R,p.z+m.z*R],m.toArray(),ink,k,0)})});for(let i=1;i<rings.length;i++)for(let j=0;j<n2;j++){const q=(j+1)%n2,a=rings[i-1],b=rings[i];ids.push(a[j],b[j],b[q],a[j],b[q],a[q])}if(cap)for(const ring of[rings[0],rings.at(-1)])for(let j=1;j<n2-1;j++)ids.push(ring[0],ring[j],ring[j+1])}const bar=(a,b,r,ink,type=6,n2=6)=>tube([a,b],r,ink,type,n2);function lathe([u,y,v],steps,ink,type=0,n2=14){const k=code(type);let last=null;steps.forEach(([h,r],i)=>{const[h0,r0]=steps[Math.max(0,i-1)],[h1,r1]=steps[Math.min(steps.length-1,i+1)];const w=Math.hypot(h1-h0,r1-r0)||1,ny=-(r1-r0)/w,nr=(h1-h0)/w;const ring=Array.from({length:n2},(_,j)=>{const a=j/n2*Math.PI*2,m=[Math.cos(a),Math.sin(a)];const N=[(m[0]*f.c-m[1]*f.s)*nr,ny,(m[0]*f.s+m[1]*f.c)*nr];return put(pt([u+m[0]*r,y+h,v+m[1]*r]),N,ink,k,0)});if(last)for(let j=0;j<n2;j++){const q=(j+1)%n2;ids.push(last[j],ring[j],ring[q],last[j],ring[q],last[q])}last=ring})}const disc=(u,y,v,r,ink,type=0,n2=16)=>{for(let j=0;j<n2;j++){const a=j/n2*2*Math.PI,b=(j+1)/n2*2*Math.PI;quad([u,y,v],[u+r*Math.cos(a),y,v+r*Math.sin(a)],[u+r*Math.cos(b),y,v+r*Math.sin(b)],[u,y,v],ink,type)}};function rounded(u,U,y,Y,v,V,r,ink,type=13,n2=4,open=false){const path=[];for(const[cx,cy,a]of[[U-r,Y-r,0],[u+r,Y-r,1],[u+r,y+r,2],[U-r,y+r,3]])for(let i=0;i<=n2;i++){const t=(a+i/n2)*Math.PI/2;path.push([cx+r*Math.cos(t),cy+r*Math.sin(t),Math.cos(t),Math.sin(t)])}const k=code(type),turn=(a,b)=>[a*f.c,b,a*f.s];path.forEach((p,i)=>{const q=path[(i+1)%path.length];const m=turn(p[2],p[3]),w=turn(q[2],q[3]);const a=put(pt([p[0],p[1],v]),m,ink,k,0),b=put(pt([q[0],q[1],v]),w,ink,k,0),c=put(pt([q[0],q[1],V]),w,ink,k,0),d=put(pt([p[0],p[1],V]),m,ink,k,0);ids.push(a,b,c,a,c,d)});if(!open)for(const d of[v,V])for(let i=1;i<path.length-1;i++)quad([path[0][0],path[0][1],d],[path[i][0],path[i][1],d],[path[i+1][0],path[i+1][1],d],[path[0][0],path[0][1],d],ink,type)}function print(name,topLeft,topRight,bottomRight,bottomLeft,ink=16777215,type=5){const[x,y,w,h]=cellUV(name);quad(topLeft,topRight,bottomRight,bottomLeft,ink,type,[[x*40,y+h],[(x+w)*40,y+h],[(x+w)*40,y],[x*40,y]])}function within(frame2,z,run2,up=0){const old=[f,zone,base];f=frame2;zone=z;base=up;run2();[f,zone,base]=old}function turned(u,v,deg,run2,y=0){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const[x,z]=world(f,u,v);within({x,z,c:f.c*c-f.s*s,s:f.s*c+f.c*s},zone,run2,base+y)}function mesh(material,name){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Uint8BufferAttribute(rgb,3,true));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(xyz.length/3>65535?new T.Uint32BufferAttribute(ids,1):new T.Uint16BufferAttribute(ids,1));g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;return m}return{quad,box:box2,plate,tube,bar,lathe,disc,rounded,print,within,turned,mesh,code,get count(){return ids.length/3},data:{xyz,nor,rgb,uv,ids}}}var caseTop=1;function showcase(k,g,kind,light){const ink=1908261;for(const u of[-.33,.33])for(const v of[-.245,.245])k.box(u-.018,u+.018,0,.83,v-.018,v+.018,ink,0,"上下");k.box(-.35,.35,.82,.985,-.265,.265,ink);k.box(-.365,.365,.985,caseTop,-.28,.28,4866612,7);if(kind===2||kind===3)for(let i=0;i<7;i++){const a=i/6*Math.PI*2;k.box((i?.018*Math.cos(a):0)-.005,(i?.018*Math.cos(a):0)+.005,.905+(i?.018*Math.sin(a):0)-.005,.905+(i?.018*Math.sin(a):0)+.005,-.268,-.265,526346,3)}const U=.335,V=.255,Y=1.4;g.quad([-U,caseTop,-V],[U,caseTop,-V],[U,Y,-V],[-U,Y,-V],16777215);g.quad([-U,caseTop,V],[U,caseTop,V],[U,Y,V],[-U,Y,V],16777215);for(const s of[-1,1])g.quad([s*U,caseTop,-V],[s*U,caseTop,V],[s*U,Y,V],[s*U,Y,-V],16777215);g.quad([-U,Y,-V],[U,Y,-V],[U,Y,V],[-U,Y,V],16777215);for(const s of[-1,1])for(const t of[-1,1])g.box(s*U-.0025,s*U+.0025,caseTop,Y,t*V-.0025,t*V+.0025,13218959,1,"上下");for(const s of[-1,1]){g.box(-U,U,Y-.0025,Y+.0025,s*V-.0025,s*V+.0025,13218959,1);g.box(s*U-.0025,s*U+.0025,Y-.0025,Y+.0025,-V,V,13218959,1)}k.turned(0,0,0,()=>[letterpress,telegraph,dial,push,flip,slate][kind](k,light),caseTop)}function tilted(k,w,h,d,lean,y0,ink,type=7,v0=0){const c=Math.cos(lean),s=Math.sin(lean);const at=(u,a,b)=>[u,y0+a*s+b*c,v0+a*c-b*s];const q=(u,a,b)=>at(u,a,b),x=w/2;k.quad(q(-x,0,d),q(x,0,d),q(x,h,d),q(-x,h,d),ink,type);k.quad(q(-x,0,0),q(-x,h,0),q(x,h,0),q(x,0,0),ink,type);for(const e of[-x,x])k.quad(q(e,0,0),q(e,0,d),q(e,h,d),q(e,h,0),ink,type);for(const a of[0,h])k.quad(q(-x,a,0),q(x,a,0),q(x,a,d),q(-x,a,d),ink,type);return at}function letterpress(k){const at=tilted(k,.3,.25,.022,1.03,.02,12873772,7,-.075);for(let i=0;i<9;i++)for(let j=0;j<7;j++){const u=-.124+i*.0305,a=.02+j*.031;const p=(x,y,b)=>at(u+x,a+y,b);k.quad(p(0,0,.03),p(.023,0,.03),p(.023,.022,.03),p(0,.022,.03),14256702,7);k.quad(p(0,0,.022),p(.023,0,.022),p(.023,0,.03),p(0,0,.03),9194012,7);k.quad(p(0,0,.022),p(0,0,.03),p(0,.022,.03),p(0,.022,.022),9194012,7)}k.box(-.16,.16,0,.02,-.1,.09,2300951,7);for(const s of[-.1,.1])k.bar([s,.02,.075],[s,.19,.055],.006,2761504,7);for(const[u,v,c]of[[.215,-.06,11884330],[.215,.03,4860956]])k.lathe([u,0,v],[[0,.022],[.045,.026],[.047,.021],[.012,.018]],c,7,12)}function telegraph(k){k.box(-.095,.095,0,.022,-.055,.055,7223835,7);k.box(-.085,.085,.022,.032,-.046,.046,9063460,7);const brass=14132289;k.box(-.055,.02,.032,.04,-.018,.018,brass,7);for(const v of[-.016,.016])k.bar([-.01,.036,v],[-.01,.074,v],.0045,brass,7);k.bar([-.01,.066,-.02],[-.01,.066,.02],.004,brass,7);k.tube([[-.07,.06,0],[-.02,.068,0],[.035,.064,0],[.066,.058,0]],[.0045,.006,.0055,.004],brass,7,8);k.lathe([.068,.052,0],[[0,.01],[.01,.017],[.018,.016],[.022,.004]],1774866,7,14);k.lathe([-.062,.04,0],[[0,.006],[.014,.006],[.016,.012],[.022,.012]],brass,7,12);for(const v of[-.028,.028]){k.lathe([.045,.032,v],[[0,.013],[.03,.013],[.031,.006]],8007452,7,12);k.lathe([-.075,.032,v],[[0,.006],[.016,.006],[.017,.01],[.023,.01]],brass,7,10)}}function handset(k,p,q,ink,rise=.03){const m=p.map((a,i)=>(a+q[i])/2);k.tube([p,[p[0]*.8+m[0]*.2,m[1]+rise*.72,p[2]*.8+m[2]*.2],[m[0],m[1]+rise,m[2]],[q[0]*.8+m[0]*.2,m[1]+rise*.72,q[2]*.8+m[2]*.2],q],[.017,.014,.0125,.014,.017],ink,7,10);for(const e of[p,q])k.lathe([e[0],e[1]-.024,e[2]],[[0,.021],[.004,.027],[.018,.026],[.03,.014]],ink,7,14)}function cord(k,p,q,ink,turns=11,r=.009){const list=[];for(let i=0;i<=turns*6;i++){const t=i/(turns*6),a=i/6*Math.PI*2,sag=Math.sin(t*Math.PI);list.push([p[0]+(q[0]-p[0])*t+sag*.05,Math.max(r+.003,p[1]+(q[1]-p[1])*t-sag*.03+r*Math.cos(a)),p[2]+(q[2]-p[2])*t+r*Math.sin(a)-sag*.03])}k.tube(list,.0028,ink,7,4,false)}function wedge(k,w,d,front,back,topW,topD,ink){const b=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2]];const t=[[-topW/2,front,-topD/2],[topW/2,front,-topD/2],[topW/2,back,topD/2+.01],[-topW/2,back,topD/2+.01]];for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(b[i],b[j],t[j],t[i],ink,7)}k.quad(...t,ink,7)}function dial(k,light){const ink=light?14997693:1644567,ring=light?16050898:14266967;wedge(k,.215,.205,.05,.104,.15,.085,ink);k.box(-.075,.075,.1,.122,.022,.052,ink,7);handset(k,[-.105,.142,.036],[.105,.142,.036],ink);const n2=[0,.7,-.714],c=[0,.052,-.071],at=(a,r,h)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)*.714+n2[1]*h,c[2]+r*Math.sin(a)*.7+n2[2]*h];k.tube([at(0,0,0),at(0,0,.01)],.046,ring,7,24);k.tube([at(0,0,.01),at(0,0,.013)],.017,light?13155747:15261120,7,16);for(let i=0;i<10;i++){const a=.5+i*.5,p=at(a,.033,.0102),q=at(a,.033,.011);k.tube([p,q],.0068,light?7169883:2104343,7,8)}cord(k,[-.1,.03,.05],[-.11,.115,.036],light?14273712:2499102)}function push(k,light){const ink=light?13093840:15327177;wedge(k,.225,.225,.026,.07,.215,.205,ink);handset(k,[-.078,.064,-.075],[-.078,.092,.08],ink,.026);const up=v=>.03+(v+.105)*.205;for(let i=0;i<12;i++){const u=-.022+i%3*.027,v=-.07+Math.floor(i/3)*.022;k.box(u,u+.02,up(v),up(v)+.007,v,v+.015,light?5527647:16249314,7)}for(let i=0;i<8;i++){const v=-.072+i*.0125;k.box(.07,.094,up(v),up(v)+.004,v,v+.008,i%3?12169629:11553333,7)}k.box(-.024,.094,up(.045),up(.045)+.012,.042,.082,2502699,7);cord(k,[-.1,.02,-.09],[-.078,.05,-.092],ink,9);if(light)k.bar([.098,.06,.09],[.108,.25,.1],.003,12172480,7)}function flip(k){k.lathe([0,0,0],[[0,.038],[.008,.038],[.009,.012],[.03,.01]],2762273,7,16);const a=tilted(k,.05,.098,.017,1.18,.028,14208955,7,-.022);for(let i=0;i<12;i++){const u=-.016+i%3*.0125,y=.02+Math.floor(i/3)*.013;k.quad(a(u,y,.018),a(u+.009,y,.018),a(u+.009,y+.008,.018),a(u,y+.008,.018),9143153,7)}const b=tilted(k,.05,.09,.013,1.44,.12,13616818,7,.016);k.quad(b(-.018,.026,.0135),b(.018,.026,.0135),b(.018,.074,.0135),b(-.018,.074,.0135),16184029,7);k.bar([-.026,.12,.012],[.026,.12,.012],.009,12037529,7);k.tube([[.024,.206,.02],[.052,.17,0],[.06,.09,-.03],[.054,.012,-.055],[.02,.006,-.075]],.003,1841689,7,5)}function slate(k){k.box(-.045,.045,0,.012,-.03,.04,2367774,7);const a=tilted(k,.061,.115,.0116,1.18,.012,2763308,7,-.02);k.quad(a(-.026,.02,.0122),a(.026,.02,.0122),a(.026,.098,.0122),a(-.026,.098,.0122),658189,13);k.tube([a(0,.01,.0116),a(0,.01,.0126)],.0058,6052439,7,14)}function glassesTray(k){k.box(-.62,.62,0,.8,-.3,.3,1513243);k.box(-.66,.66,.795,.815,-.33,.33,1842209);for(const o of[-.62,.02]){const y=.815;k.box(o,o+.6,y,y+.012,-.29,.29,12171444);for(const u of[o,o+.594])k.box(u,u+.012,y,y+.075,-.29,.29,1315863);for(const v of[-.29,-.176,-.062,.052,.166,.28])k.box(o,o+.606,y,y+.075,v-.005,v+.007,1315863);for(let r=0;r<5;r++)for(let i=0;i<4;i++){const u=o+.078+i*.142,v=-.236+r*.114;for(const s of[-1,1]){k.tube([[u+s*.034,y+.034,v-.004],[u+s*.034,y+.034,v+.001]],.024,2500651,13,10);k.bar([u+s*.062,y+.04,v],[u-s*.05,y+.03,v+.026],.0032,1052690,13,4)}k.bar([u-.012,y+.04,v],[u+.012,y+.04,v],.004,1052690,13,4)}}}function spotCooler(k,zone=0){k.box(-.22,.22,.06,.98,-.24,.24,14276300,zone);k.box(-.235,.235,.98,1.1,-.25,.25,10139316,zone);for(let i=0;i<9;i++)k.box(-.17,.17,.36+i*.058,.385+i*.058,-.246,-.238,9342342,zone);for(const u of[-.17,.17])for(const v of[-.19,.19])k.bar([u-.012,.03,v],[u+.012,.03,v],.03,3881787,0,8)}function booth(k,g,colour){const teal=1341578,w=.235,d=.21,Y=.8;k.rounded(-w,w,0,Y,-d,d,.055,teal,13,4,true);k.quad([-w+.02,.02,-d+.012],[w-.02,.02,-d+.012],[w-.02,Y-.02,-d+.012],[-w+.02,Y-.02,-d+.012],15130315,0);k.quad([-w+.012,.02,-d],[w-.012,.02,-d],[w-.012,Y-.02,-d],[-w+.012,Y-.02,-d],teal,13);for(const s of[-1,1])k.quad([s*(w-.016),.03,-d+.01],[s*(w-.016),.03,d-.02],[s*(w-.016),Y-.03,d-.02],[s*(w-.016),Y-.03,-d+.01],15130315,0);k.box(-w+.012,w-.012,.032,.045,-d+.012,d-.012,12170925,6);k.box(-w+.012,w-.012,Y-.045,Y-.032,-d+.012,d-.012,16183780,0);k.box(-.17,.17,Y-.05,Y-.045,-.02,.1,16774882,3);const v=d+.006;for(const s of[-1,1])k.box(s*(w-.03)-.014,s*(w-.03)+.014,.055,Y-.05,v-.02,v+.008,1513755,13);k.box(-w+.018,w-.018,Y-.076,Y-.048,v-.02,v+.008,1513755,13);k.box(-w+.018,w-.018,.048,.074,v-.02,v+.008,12040632,6);g.quad([-w+.04,.07,v],[w-.04,.07,v],[w-.04,Y-.07,v],[-w+.04,Y-.07,v],16777215);k.print("howto",[-.196,Y-.08,v+.01],[.196,Y-.08,v+.01],[.196,Y-.297,v+.01],[-.196,Y-.297,v+.01]);k.print("hot",[-.15,.072,v+.0105],[.15,.072,v+.0105],[.15,.037,v+.0105],[-.15,.037,v+.0105]);if(colour===1614750){const y=.046;const p=(u,h,z)=>[u,y+h,z];k.quad(p(-.1,0,.11),p(.1,0,.11),p(.075,.1,-.02),p(-.075,.1,-.02),colour,13);k.quad(p(-.1,0,-.11),p(.1,0,-.11),p(.075,.1,-.06),p(-.075,.1,-.06),colour,13);k.quad(p(-.075,.1,-.02),p(.075,.1,-.02),p(.075,.1,-.06),p(-.075,.1,-.06),colour,13);for(const s of[-1,1])k.quad(p(s*.1,0,.11),p(s*.1,0,-.11),p(s*.075,.1,-.06),p(s*.075,.1,-.02),colour,13);k.print("pad",p(-.042,.086,-5e-4),p(.042,.086,-5e-4),p(.046,.016,.0905),p(-.046,.016,.0905));k.tube([p(-.112,.112,-.04),p(-.09,.136,-.04),p(0,.143,-.04),p(.09,.136,-.04),p(.112,.112,-.04)],[.026,.018,.016,.018,.026],colour,13,10);const coil=[];for(let i=0;i<=70;i++){const t=i/70,a=i*.95;coil.push(p(-.112-.045*Math.sin(t*3.1)+.008*Math.cos(a),.09-.075*t+.006*Math.sin(a),0+.085*t+.006*Math.sin(a)))}k.tube(coil,.0036,colour,13,4,false)}else{const y=.05,x=.118;k.rounded(-x,x,y,y+.15,-.12,.085,.018,colour,13);k.quad([-x+.004,y+.146,.085],[x-.004,y+.146,.085],[x-.012,y+.315,.02],[-x+.012,y+.315,.02],colour,13);k.quad([-x+.012,y+.315,.02],[x-.012,y+.315,.02],[x-.012,y+.322,-.11],[-x+.012,y+.322,-.11],colour,13);k.quad([-x+.012,y+.322,-.11],[x-.012,y+.322,-.11],[x-.004,y+.146,-.12],[-x+.004,y+.146,-.12],colour,13);for(const s of[-1,1])k.quad([s*(x-.004),y+.146,.085],[s*(x-.004),y+.146,-.12],[s*(x-.012),y+.322,-.11],[s*(x-.012),y+.315,.02],colour,13);const face=(u,t,e=.002)=>[u,y+.146+.169*t,.085-.065*t+e];k.print("pad",face(.012,.86),face(.092,.86),face(.092,.32),face(.012,.32));k.quad(face(-.088,.8),face(-.02,.8),face(-.02,.62),face(-.088,.62),14605264,6);k.print("police",[-.078,y+.105,.0865],[.078,y+.105,.0865],[.078,y+.05,.0865],[-.078,y+.05,.0865]);k.box(-.05,-.036,y+.322,y+.392,-.075,-.05,colour,13);k.box(.036,.05,y+.322,y+.392,-.075,-.05,colour,13);k.box(-.05,.05,y+.322,y+.345,-.075,-.055,colour,13);k.tube([[-x-.03,y+.05,.05],[-x-.036,y+.1,.035],[-x-.038,y+.19,.012],[-x-.036,y+.28,-.012],[-x-.03,y+.32,-.02]],[.022,.017,.0155,.017,.022],colour,13,10)}k.bar([-w+.02,.33,v+.02],[w-.01,.43,v+.02],.0035,1382170,13,5)}function telephones(k,g){const pole=1909814;k.tube([[0,0,0],[0,.98,0]],.056,pole,13,16);k.lathe([0,0,0],[[0,.085],[.012,.085],[.014,.056]],pole,13,16);k.box(-.05,.05,.8,.86,.05,.06,13225168,6);for(const s of[-1,1]){const end=s<0?.78:.98,x=.92,arc2=[[0,.6,0],[s*(x-.16),.6,0]];for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;arc2.push([s*(x-.16+.16*Math.sin(a)),.6+.16*(1-Math.cos(a)),0])}arc2.push([s*x,end,0]);k.tube(arc2,.044,pole,13,12)};[[-.92,.78,1614750,-9],[0,.98,15785034,0],[.92,.98,12066598,9]].forEach(([u,y,c,turn])=>k.turned(u,0,-turn,()=>g.turned(u,0,-turn,()=>booth(k,g,c),y),y))}function touchStation(k){const green=8104730,edge=6458640;k.box(-.48,.48,0,2.16,-.18,.18,green,13);k.box(-.55,.55,2.16,2.46,-.22,.26,edge,13);k.print("calling",[-.46,2.41,.262],[.46,2.41,.262],[.46,2.21,.262],[-.46,2.21,.262]);k.box(-.36,.36,.8,2.02,.18,.186,1316890,13);k.print("touch",[-.32,1.99,.188],[.32,1.99,.188],[.32,.86,.188],[-.32,.86,.188]);k.print("mark",[-.42,2.12,.1815],[-.27,2.12,.1815],[-.27,2.072,.1815],[-.42,2.072,.1815],16777215,4);k.box(-.42,.42,.78,.94,.18,.94,green,13);k.box(-.4,.4,0,.78,.62,.9,edge,13);k.print("desk",[-.36,.942,.28],[.36,.942,.28],[.36,.942,.92],[-.36,.942,.92]);k.box(-.035,.035,.94,1.27,.27,.3,1711134,13);k.lathe([.422,.86,.74],[[0,0],[.001,.03]],12172735,6,12);k.tube([[.43,.86,.74],[.5,.7,.76],[.51,.44,.78],[.42,.28,.8],[.33,.42,.93],[.36,.8,.95],[.33,.95,.86]],.0075,6276654,13,6)}function chiller(k){k.box(-.24,.24,.02,1.02,-.24,.24,14473419,12);k.box(-.25,.25,1.02,1.2,-.25,.25,1534584,13);k.box(-.12,.04,.16,.32,.241,.244,16053488,12);k.tube([[0,1.2,0],[0,1.32,0],[-.05,1.42,.01],[-.16,1.47,.03]],.085,1534584,13,14);const hose=[],r=[];for(let i=0;i<=26;i++){const t=i/26;hose.push([-.14-.46*t,1.46+.05*Math.sin(t*3.1)-.16*t*t,.03+.05*t]);r.push(.088+.01*(i%2))}k.tube(hose,r,15329247,12,14)}function noticeStand(k){k.rounded(-.33,.33,.05,1.24,-.022,.022,.05,1382171,13);k.print("inochi",[-.285,1.17,.0235],[.285,1.17,.0235],[.285,.083,.0235],[-.285,.083,.0235]);k.box(-.31,.31,0,.05,-.2,.24,1053205,13);for(const u of[-.17,-.06]){const ring=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*1.75-.4;ring.push([u,1.235+.045*Math.cos(a),.05*Math.sin(a)])}k.tube(ring,.013,13674099,13,8)}}function parasol(k){k.lathe([0,0,0],[[0,.38],[.05,.385],[.09,.36],[.1,.05]],14868698,12,24);k.tube([[0,.09,0],[0,2.72,0]],.026,2369324,13,10);k.tube([[0,.09,0],[0,.55,0]],.038,10330533,6,10);const e=1.42,y=2.28,top2=2.78,white=15789798;const rim=[];for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,m=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));rim.push([e*Math.cos(a)/m,y,e*Math.sin(a)/m])}rim.forEach((p,i)=>{const q=rim[(i+1)%8];k.quad([0,top2,0],p,q,[0,top2,0],white,12);k.quad(p,q,[q[0],y-.12,q[2]],[p[0],y-.12,p[2]],white,12);k.bar([0,top2-.05,0],[p[0]*.98,y+.01,p[2]*.98],.01,2369324,13,5);k.bar([0,2.05,0],[p[0]*.5,(top2+y)/2-.03,p[2]*.5],.008,2369324,13,5)})}var wall=4671313;var black=1184278;var leaf=13224402;var frame=9145236;var top=2.42;var doors=[[0,2,-7.5,-3.05],[0,2,2.95,6.65],[1,0,-6.3,-2.1],[1,1,4.98,8.2],[2,3,-7.7,-5.4],[2,2,5.38,7.48,2.55]];var paths={ab:{west:[[394.62,-180.4],[395.94,-172.63]],east:[[399.97,-178.5],[400.88,-173.12]],roof:2.55},bc:{west:[[410.94,-176.15],[415.51,-172.33]],east:[[412.44,-180.37],[418.21,-175.55]],roof:2.39}};var office=along([422.59,-177.05],[436.39,-179.53]);var phones={u:3.06,v:1.27};var station={u:6.2,v:.62};var cases=Array.from({length:12},(_,i)=>{const k=i%6,a=7.178-2.7-1.6*k;return i<6?{kind:k,u:a,v:6.35,deg:0,light:false}:{kind:k,u:6.35,v:a,deg:-90,light:true}});var seats=[[-2.7,-1.5,.45],[-1.5,-.2,1.2],[.1,-2.3,.45],[.35,-.6,1.2],[-2.6,1.5,1.2],[-.9,2,.45],[2.1,-2.4,1.2],[2.3,.3,.45],[1.2,1.4,.45],[-.4,3.5,1.2]];var chain=[[.2,5.25],[1.2,5.25],[2.2,5.25],[3.2,5.25]];var arc=(cu,cv,R,a,b,n2)=>Array.from({length:n2+1},(_,i)=>{const t=a+(b-a)*i/n2;return[cu+R*Math.sin(t),cv+R*Math.cos(t),t]});var rails=[arc(-1.35,-7.53,9.43,-.684,.684,22),arc(-1.35,-7.53,11.58,-.509,-.268,7),arc(-1.35,-7.53,11.58,.268,.509,7)];var scanners=[-2.2,0,2.2];var scanV=1.9;var belts=[[[-3.35,3.15],[-1.7,3.15],[0,3.15],[1.7,3.15],[3.35,3.15]]];function run(k,axis,a,b,t0,t1,Y,ink,holes=[],y0=0){const put=(p,q,y,Z)=>{if(q-p>.002&&Z-y>.002)axis==="u"?k.box(p,q,y,Z,t0,t1,ink):k.box(t0,t1,y,Z,p,q,ink)};let at=a;for(const[p,q,h]of holes){put(at,p,y0,Y);put(p,q,h,Y);at=q}put(at,b,y0,Y)}function slant(k,[u,v],[U,V],y,Y,ink){k.quad([u,y,v],[U,y,V],[U,Y,V],[u,Y,v],ink)}function door(k,u,v,deg,w=.93){k.turned(u,v,deg,()=>{k.box(0,w,F+.01,top-.03,-.022,.022,leaf);for(const s of[-1,1]){k.box(w-.15,w-.115,.92,1.62,s*.052-.01,s*.052+.01,1118484,6);for(const y of[.97,1.55])k.box(w-.145,w-.12,y,y+.03,Math.min(0,s*.05),Math.max(0,s*.05),1118484,6);k.box(w-.16,w-.105,.8,.87,s*.026-.004,s*.026+.004,2236966,6)}k.bar([.06,top-.1,.045],[.42,top-.1,.045],.018,7829373,6,6)})}function exitDoor(k,u,v,deg,w,glass){k.turned(u,v,deg,()=>{k.box(0,w,F+.01,2.53,-.022,.022,14868698);for(const s of[-1,1]){if(glass)k.box(w-.3,w-.16,.45,1.56,s*.023-.002,s*.023+.002,1118484,6);k.bar([w-.09,.54,s*.062],[w-.09,1.37,s*.062],.012,10132126,6,8);for(const y of[.66,1.25])k.bar([w-.09,y,0],[w-.09,y,s*.062],.009,10132126,6,6)}})}function lineLamp(k,u,v,deg,y,len=.62){k.turned(u,v,deg,()=>{k.box(-len/2-.02,len/2+.02,y,y+.05,-.045,.045,1710623);k.box(-len/2,len/2,y-.004,y,-.036,.036,7301788,3);const n2=Math.round(len/.055);for(let i=0;i<n2;i++)k.box(-len/2+.055*i+.012,-len/2+.055*i+.046,y-.008,y-.004,-.024,.024,16184063,3)})}function spot(k,u,y,v,deg,lit=16773327){k.turned(u,v,deg,()=>{k.bar([0,.45,0],[0,.16,0],.012,1710621,6,5);k.box(-.1,.1,.1,.16,-.012,.012,1579035);k.tube([[0,.1,-.1],[0,0,0],[0,-.1,.1]],[.055,.075,.085],1579035,0,12);k.tube([[0,-.102,.102],[0,-.108,.108]],.066,lit,3,12);for(const s of[-1,1]){k.quad([s*.085,-.05,.15],[s*.085,-.15,.05],[s*.17,-.27,.15],[s*.17,-.15,.27],1381656);k.quad([-.08,-.1+s*.075,.1+s*.075],[.08,-.1+s*.075,.1+s*.075],[.12,-.2+s*.13,.2+s*.13],[-.12,-.2+s*.13,.2+s*.13],1381656)}},y)}function moving(k,u,y,v,deg){k.turned(u,v,deg,()=>{k.box(-.16,.16,.3,.42,-.11,.11,1710622);for(const s of[-1,1])k.box(s*.145-.02,s*.145+.02,-.06,.3,-.05,.05,2039588);k.tube([[0,.1,-.12],[0,0,0],[0,-.14,.17]],[.08,.12,.1],2236968,13,14);k.tube([[0,-.142,.172],[0,-.15,.181]],.075,11122922,14,14);k.bar([-.05,.42,0],[-.05,.58,0],.018,4868688,6,5)},y)}function projector(k,u,y,v,ink=13224396){k.box(u-.3,u+.3,y,y+.24,v-.27,v+.27,ink,13);k.tube([[u+.1,y+.12,v+.27],[u+.1,y+.12,v+.36]],.062,1381658,13,12);for(const a of[-.24,.24])for(const b of[-.2,.2])k.bar([u+a,y+.24,v+b],[u+a,y+.85,v+b],.012,3487034,6,5)}function strip(k,points,y,Y,s0,type,ink=16777215){let s=s0;for(let i=1;i<points.length;i++){const[a,b]=[points[i-1],points[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);k.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],ink,type,[[s,y],[s+d,y],[s+d,Y],[s,Y]]);s+=d}}var film=(k,p,q,s,t,y,Y)=>k.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],16777215,1,[[s,y],[t,y],[t,Y],[s,Y]]);function first(k,g){k.plate(-8,8,-8,8,F,5657950,2);run(k,"v",-7.96,7.6,-7.9,-7.6,3.25,wall);run(k,"u",-7.6,-2.9,-7.24,-7.06,3.25,wall,[[-7.5,-5.5,top],[-5,-3.05,top]]);k.box(-5.5,-5,0,top,-7.96,-7.24,frame);k.box(-7.6,-7.5,0,top,-7.96,-7.24,frame);k.box(-3.05,-2.9,0,3.25,-7.96,-4.9,wall);k.box(-7.6,-2.9,top,top+.12,-7.96,-7.24,frame);door(k,-7.48,-7.3,-83);door(k,-5.52,-7.3,-97);door(k,-4.98,-7.3,-83);door(k,-3.07,-7.3,-97);run(k,"u",-4.95,-2.9,-5.05,-4.9,3.25,wall);k.plate(-7.6,-2.9,-7.06,-4.9,3.2,4868692);k.plate(-7.6,-4.95,-4.9,6.6,3.2,4868692);k.box(-7.6,-4.95,3.12,3.2,-2.35,-2.29,2302762);k.box(-7.6,-4.95,3.12,3.2,.3,.36,2302762);k.box(-7.6,-4.95,3.12,3.2,2.63,2.69,2302762);for(const v of[-6.2,-4,-1.4,1.2,3.7,5.7])lineLamp(k,-6.28,v,90,3.13);run(k,"u",-7.6,-4.95,6.6,6.75,3.25,wall);k.print("logo",[-5.25,2.02,6.592],[-7.3,2.02,6.592],[-7.3,1.42,6.592],[-5.25,1.42,6.592],wall,4);k.print("powered",[-5.9,1.32,6.592],[-6.65,1.32,6.592],[-6.65,1.24,6.592],[-5.9,1.24,6.592],wall,4);k.print("journey",[-5.4,1.14,6.592],[-7.15,1.14,6.592],[-7.15,.86,6.592],[-5.4,.86,6.592],wall,4);spot(k,-6.28,3,5.35,0,15262463);run(k,"v",-5.05,7.6,-4.95,-4.45,5.3,2500140,[[4.6,6.5,2.6]]);run(k,"u",-4.45,7.6,-4.9,-4.4,5.3,2500140,[[3.9,6.2,2.5]]);run(k,"u",-4.45,7.9,7.42,7.6,5.3,black);run(k,"v",-8,7.6,7.6,7.9,5.3,2500140);k.box(7.42,7.6,0,5.3,-4.4,7.42,black);k.plate(-4.95,7.6,-4.9,7.6,5.2,black);for(let i=0;i<5;i++){k.box(-4.45,7.45,4.4,4.47,-3.2+i*2.4,-3.14+i*2.4,2434346,6);k.box(-3.3+i*2.4,-3.24+i*2.4,4.47,4.54,-4.4,7.42,2434346,6)}for(let i=0;i<8;i++)k.bar([-4.4,4.62,-4+i*1.5],[7.4,4.62,-4+i*1.5],.024,3816e3,6,6);const S=.2,E=3.6;film(k,[-4.45,7.35],[6.55,7.35],11.628,.628,S,E);for(let i=0;i<10;i++){const p=i/10*Math.PI/2,q=(i+1)/10*Math.PI/2;film(k,[6.55+.8*Math.sin(p),6.55+.8*Math.cos(p)],[6.55+.8*Math.sin(q),6.55+.8*Math.cos(q)],.6283-.8*p,.6283-.8*q,S,E)}film(k,[7.35,6.55],[7.35,-4.4],-.628,-11.578,S,E);const edge=[[-4.45,7.33],[6.55,7.33],...Array.from({length:10},(_,i)=>{const t=(i+1)/10*Math.PI/2;return[6.55+.78*Math.sin(t),6.55+.78*Math.cos(t)]}),[7.33,-4.4]];strip(k,edge,0,S,0,0,789519);strip(k,edge,E,E+.06,0,0,1842208);const band=(p,q,s,t)=>k.quad(p[0],p[1],q[1],q[0],1776415,8,[[s,0],[s,1],[t,1],[t,0]]);const at=(a,d,y)=>[7.178-a,y,7.35-d],bt=(a,d,y)=>[7.35-d,y,7.178-a];for(const f of[at,bt]){const o=f===at?1:-1;band([f(1.8,1.6,4.16),f(1.8,2.6,3.9)],[f(10.4,1.6,4.16),f(10.4,2.6,3.9)],1.8*o,10.4*o);band([f(1.8,2.6,3.9),f(1.8,2.6,4.16)],[f(10.4,2.6,3.9),f(10.4,2.6,4.16)],1.8*o,10.4*o);for(const a of[2,5,8,10.3])k.bar(f(a,2.1,4.02),f(a,2.1,4.42),.014,3881792,6,5)}for(const c of cases){k.turned(c.u,c.v,c.deg,()=>g.turned(c.u,c.v,c.deg,()=>showcase(k,g,c.kind,c.light),F),F);const d=c.deg?[c.u-1.15,c.v]:[c.u,c.v-1.15];spot(k,d[0],3.72,d[1],c.deg);k.turned(d[0],d[1],c.deg,()=>k.box(.38,.62,3.66,3.9,-.12,.12,1579035,13))}for(const[u,v]of[[-2,-2.2],[1.2,-2.4],[-1.4,1],[2.2,.9]])spot(k,u,4.22,v,-45,14674687);for(const[u,v,w]of seats)k.turned(u,v,-45,()=>{k.rounded(-w/2,w/2,.015,.45,-.225,.225,.02,2829106,0,2);k.box(-w/2+.03,w/2-.03,0,.03,-.2,.2,526346)},F);chain.forEach(([u,v],i)=>{k.lathe([u,F,v],[[0,.15],[.02,.15],[.045,.05],[.05,.016],[.86,.016],[.9,.032],[.93,0]],14606050,13,14);if(!i)return;const p=chain[i-1],list=[];for(let j=0;j<=12;j++){const t=j/12;list.push([p[0]+(u-p[0])*t,F+.84-.26*4*t*(1-t),v])}for(let j=1;j<list.length;j++)k.bar(list[j-1],list[j],j%2?.011:.007,15132394,13,5)});k.plate(.18,7.6,-7.06,-4.9,3.3,2105382);k.box(.18,.3,0,3.3,-7.96,-4.9,wall);run(k,"u",.3,7.6,-7.24,-7.06,3.35,wall,[[2.95,5,top],[5.45,6.65,top]]);k.box(2.83,2.95,0,top,-7.96,-7.24,frame);k.box(5,5.45,0,top,-7.96,-7.24,frame);k.box(6.65,6.77,0,top,-7.96,-7.24,frame);k.box(2.83,6.77,top,top+.12,-7.96,-7.24,frame);door(k,2.97,-7.04,97,1);door(k,4.98,-7.04,84,1);door(k,5.47,-7.04,97,1.14);for(const u of[1.2,2.4,3.6,4.8,6])lineLamp(k,u,-5.95,0,3.22,.5);k.box(.42,2.42,.82,2.22,-7.06,-7.045,3421244);k.print("z1",[.42,2.2,-7.042],[2.42,2.2,-7.042],[2.42,.84,-7.042],[.42,.84,-7.042],3421244,4);k.plate(3,6.6,-7.98,-7.1,F+.006,1710621)}function second(k,g){const o=[-1.35,1.2],R=7.9,Y=6.3,D2=Math.PI/180;k.plate(-9.75,9.75,-9.75,9.75,F,3487036,2);k.plate(-9.4,9.4,-6,9.5,Y,black);const curved=(a,b,y,ink=2236968)=>{const n3=Math.max(2,Math.ceil(Math.abs(b-a)/4));for(const r of[R,R+.16]){const p2=arc(...o,r,a*D2,b*D2,n3);for(let i=1;i<p2.length;i++)slant(k,p2[i-1],p2[i],y,Y,ink)}for(const t of[a,b]){const p2=arc(...o,R,t*D2,t*D2,1)[0],q=arc(...o,R+.16,t*D2,t*D2,1)[0];slant(k,p2,q,y,Y,ink)}if(y>1){const p2=arc(...o,R,a*D2,b*D2,n3),q=arc(...o,R+.16,a*D2,b*D2,n3);for(let i=1;i<p2.length;i++)k.quad([p2[i-1][0],y,p2[i-1][1]],[p2[i][0],y,p2[i][1]],[q[i][0],y,q[i][1]],[q[i-1][0],y,q[i-1][1]],ink)}};curved(-123.9,-37,0);curved(-37,-6.9,3);curved(-6.9,43.5,0);curved(43.5,66.9,3);curved(66.9,123.9,0);const N=30,A=.5411,c=[-1.35,7.8];const p=i=>{const t=-A+2*A*i/N;return[c[0]+12.9*Math.sin(t),c[1]-12.9*Math.cos(t),12.9*t]};for(let i=0;i<N;i++){const a=p(i),b=p(i+1);film(k,a,b,a[2],b[2],.15,4.75);slant(k,a,b,0,.15,723726);slant(k,a,b,4.75,Y,1052692);const q=[[a[0]+(c[0]-a[0])*.004,a[1]+(c[1]-a[1])*.004],[b[0]+(c[0]-b[0])*.004,b[1]+(c[1]-b[1])*.004]];slant(k,q[0],q[1],4.72,4.8,2763312)}for(const line of rails){for(const y of[.24,.5,.76])k.tube(line.map(([u,v])=>[u,F+y,v]),.012,10132128,6,6);k.tube(line.map(([u,v])=>[u,F+1,v]),.024,3421242,13,8);line.forEach(([u,v],i)=>{if(i%3===0||i===line.length-1){k.bar([u,F,v],[u,F+1,v],.019,3881794,6,8);k.lathe([u,F,v],[[0,.06],[.012,.06],[.014,.02]],3881794,6,10)}})}for(const[u,v]of arc(-1.35,-7.53,12.55,-.42,.42,14))k.box(u-.016,u+.016,F+.001,F+.006,v-.016,v+.016,15330559,3);for(let i=0;i<9;i++)k.box(-6.875+1.375*i,-6.825+1.375*i,5.33,5.38,-3.2,5.05,16052968,11);for(let i=0;i<7;i++)k.box(-6.875,4.175,5.33,5.38,-3.225+1.375*i,-3.175+1.375*i,16052968,11);for(const v of[-2.55,.35,3.1,5.6])for(const y of[5.62,5.95])k.bar([-8.2,y,v],[5.6,y,v],.025,3816001,6,6);for(const u of[-6,-3.2,.5,3.4])k.bar([u,6.12,-4],[u,6.12,7],.025,3816001,6,6);for(let i=0;i<9;i++){const u=-6.4+i*1.262,v=-2.25+.032*(u+1.35)**2;moving(k,u,4.92,v,i%2?168:192)}projector(k,-4.3,4.62,.8);projector(k,1.6,4.62,.8);for(const[u,v]of[[-6.9,2.6],[4.2,2.6],[-6.2,-1.2],[3.6,-1.2]]){k.box(u-.17,u+.17,4.55,5.15,v-.16,v+.16,1315864,13);k.bar([u,5.15,v],[u,5.9,v],.018,3816001,6,6)}const e=3881796;run(k,"v",7.45,9.45,-6.42,-6.3,3.05,e);run(k,"v",9,9.45,-2.1,-1.98,3.05,e);k.plate(-6.3,-2.1,7.4,9.75,3,2105382);k.box(-4.42,-4.08,0,top,9.32,9.71,frame);k.box(-6.42,-6.3,0,top,9.4,9.71,frame);k.box(-2.1,-1.98,0,top,9.4,9.71,frame);k.box(-6.42,-1.98,top,3,9.35,9.71,e);door(k,-6.28,9.74,82,.9);door(k,-4.44,9.74,97,.9);door(k,-4.06,9.74,82,.95);door(k,-2.12,9.74,97,.95);for(const u of[-5.3,-3.2])lineLamp(k,u,8.8,0,2.92,.5);const P=arc(...o,R,43.5*D2,43.5*D2,1)[0],Q=arc(...o,R,66.9*D2,66.9*D2,1)[0];slant(k,Q,[6,4],0,3.2,e);slant(k,[6,4],[7,5],0,3.2,e);slant(k,[7,5],[7,2.05],0,3.2,e);run(k,"u",7,9.5,1.95,2.05,3.2,e);run(k,"v",2.05,4.86,9.35,9.5,3.2,e);run(k,"u",8.5,9.71,4.86,4.98,3.2,e);run(k,"u",8.5,9.71,8.2,8.32,3.2,e);slant(k,P,[5.25,8.2],0,3.2,e);run(k,"u",5.25,8.5,8.2,8.32,3.2,e);k.quad([4,3.1,8.3],[4,3.1,2],[9.75,3.1,2],[9.75,3.1,8.3],2105382);k.box(8.42,8.56,0,top,6.95,7.25,frame);k.box(8.42,9.71,top,3.1,4.98,8.2,e);door(k,8.56,5,8,.96);door(k,8.56,6.93,-7,.96);door(k,8.56,8.18,-7,.92);const w=[Math.SQRT1_2,Math.SQRT1_2],n2=[-.0088,.0088],z=(t,y)=>[6.08+w[0]*t*1.27+n2[0],y,4.08+w[1]*t*1.27+n2[1]];k.print("z2",z(0,2.24),z(1,2.24),z(1,.72),z(0,.72),2894900,4);k.quad([9.342,2.13,2.45],[9.342,2.13,4.55],[9.342,1.14,4.55],[9.342,1.14,2.45],9605792);k.print("perfume",[9.338,2.08,2.55],[9.338,2.08,4.45],[9.338,1.2,4.45],[9.338,1.2,2.55],5592415,4);lineLamp(k,8.2,3.3,90,3.02,.5);lineLamp(k,7.4,6.6,90,3.02,.5)}function third(k,g){const e=3421243,Y=4.7;k.plate(-8,8,-8,8,F,3816002,2);k.plate(-7.9,7.9,-7.7,7.9,Y,black);run(k,"v",-5.4,7.9,-7.9,-7.6,Y,e);run(k,"u",-7.9,5.5,-7.75,-7.5,Y,e);k.box(-7.96,-7.2,0,top,-5.4,-5.28,frame);k.box(-7.96,-7.2,top,Y,-7.75,-5.28,e);k.box(-7.96,-7.2,0,top,-7.82,-7.7,frame);door(k,-7.22,-7.68,8,1.1);door(k,-7.22,-5.42,-8,1.1);run(k,"u",-7.6,-5,-4.95,-4.8,Y,e);run(k,"v",-7.5,-4.9,-3.05,-2.9,Y,e);run(k,"v",-4.9,-2.8,-3.1,-2.95,Y,e);run(k,"v",-4.95,-2.9,-5.1,-4.95,Y,e);k.plate(-7.2,-3.05,-7.5,-4.9,3.4,2105382);k.plate(-5,-3.05,-4.9,-2.9,3.4,2105382);run(k,"v",-4.95,-2.9,4.95,5.1,Y,e);run(k,"v",-4.9,-2.8,2.95,3.1,Y,e);run(k,"v",-7.5,-4.9,2.75,2.9,Y,e);run(k,"u",5,7.6,-4.95,-4.8,Y,e);run(k,"v",-7.96,7.9,7.6,7.9,Y,e);k.plate(2.9,7.6,-7.5,-4.9,3.4,2105382);k.plate(3.05,5,-4.9,-2.9,3.4,2105382);run(k,"u",5.3,7.9,-7.28,-7.12,Y,e,[[5.38,7.48,2.55]]);k.box(5.3,5.38,0,2.55,-7.99,-7.12,14868698);k.box(7.48,7.6,0,2.55,-7.99,-7.12,14868698);k.box(5.3,7.6,2.55,2.67,-7.99,-7.12,14868698);exitDoor(k,5.4,-7.14,-84,1.03,false);exitDoor(k,7.46,-7.14,-96,1.03,true);for(const[u,v,d]of[[-6.4,-6.2,90],[-4.4,-6.2,90],[-4,-3.9,0],[4,-3.9,0],[4.2,-6.2,90],[6.4,-6.2,90]])lineLamp(k,u,v,d,3.32,.5);run(k,"u",-7.9,7.9,7.6,7.75,Y,e);const S=.25,E=3.6;film(k,[7.45,7.45],[-7.45,7.45],-7.45,7.45,S,E);film(k,[7.45,-2.85],[7.45,7.45],-17.75,-7.45,S,E);film(k,[5.1,-2.85],[7.45,-2.85],-20.1,-17.75,S,E);film(k,[-7.45,7.45],[-7.45,-2.85],7.45,17.75,S,E);film(k,[-7.45,-2.85],[-5.1,-2.85],17.75,20.1,S,E);const edge=[[5.1,-2.84],[7.44,-2.84],[7.44,7.44],[-7.44,7.44],[-7.44,-2.84],[-5.1,-2.84]];strip(k,edge,0,S,0,0,855312);strip(k,edge,E,4.16,0,0,5394522);strip(k,edge,4.16,Y,0,0,black);k.box(-3,3.1,0,3.6,-2.28,-2.2,14473954);k.box(-3,3.1,3.6,Y,-2.8,-2.2,black);k.box(-3,-2.9,0,3.6,-2.8,-2.28,e);k.box(3,3.1,0,3.6,-2.8,-2.28,e);k.plate(-3,3.1,-2.2,-.7,F+.004,9407896);scanners.forEach((u,i)=>k.turned(u,scanV,180,()=>{k.box(-.225,.225,0,1.95,-.175,.175,1315864,13);k.box(-.18,.18,1.48,1.86,.175,.182,16775920,3);k.box(-.205,.205,1.46,1.88,.17,.176,2763312);k.tube([[0,1.37,.17],[0,1.37,.186]],.026,460554,13,16);k.box(-.03,.03,1.34,1.4,.17,.178,3487035,13);k.quad([-.175,1.24,.181],[.175,1.24,.181],[.175,.6,.181],[-.175,.6,.181],16777215,1,[[-.42+1.52*i,2.4],[.42+1.52*i,2.4],[.42+1.52*i,.44],[-.42+1.52*i,.44]]);k.box(-.19,.19,.585,1.255,.174,.18,2368554)},F));g.quad([2.6,.93,2.5],[-2.6,.93,2.5],[-2.6,3.6,2.5],[2.6,3.6,2.5],16777215,2,[[-2.6,.93],[2.6,.93],[2.6,3.6],[-2.6,3.6]]);k.box(-2.68,2.68,.8,.93,2.46,2.54,1052692);k.box(-2.68,2.68,3.6,3.68,2.45,2.55,1776416);for(const s of[-2.64,2.64])k.box(s-.03,s+.03,.93,3.6,2.47,2.53,1513243);for(const u of[-2.2,0,2.2])k.bar([u,3.68,2.5],[u,4.12,2.5],.016,3816001,6,6);for(const line of belts)line.forEach(([u,v],i)=>{k.lathe([u,F,v],[[0,.17],[.012,.17],[.035,.05],[.04,.027],[.92,.027],[.93,.04],[.99,.04],[1,0]],5592412,6,14);if(i){const p=line[i-1];k.quad([p[0]+.04,F+.94,p[1]],[u-.04,F+.94,v],[u-.04,F+.89,v],[p[0]+.04,F+.89,p[1]],986899)}});for(const v of[-.8,2.5,5.2])for(const d of[0,.32]){k.bar([-7.4,4.12,v+d],[7.4,4.12,v+d],.024,4934482,6,6);if(!d)for(let i=0;i<24;i++)k.bar([-7.3+i*.635,4.12,v],[-6.98+i*.635,4.12,v+.32],.01,4539724,6,4)}for(const u of[-4.9,4.9])for(const d of[0,.32]){k.bar([u+d,4.26,-2.7],[u+d,4.26,7.3],.024,4934482,6,6);if(!d)for(let i=0;i<16;i++)k.bar([u,4.26,-2.6+i*.62],[u+.32,4.26,-2.3+i*.62],.01,4539724,6,4)}for(const[u,v]of[[-3.6,3.4],[0,3.4],[3.6,3.4],[-3,.6],[3,.6]])projector(k,u,3.82,v,2763312);for(const u of[-2.2,0,2.2])spot(k,u,4.02,-.2,180,16775922)}function awning(k,{west,east,roof},cloth=14474970){const[a,b]=west,[c,d]=east;const wallAt=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);k.quad([p[0],.02,p[1]],[q[0],.02,q[1]],[q[0],roof,q[1]],[p[0],roof,p[1]],cloth,9,[[0,0],[L,0],[L,roof],[0,roof]])};wallAt(a,b);wallAt(c,d);k.quad([a[0],F,a[1]],[c[0],F,c[1]],[d[0],F,d[1]],[b[0],F,b[1]],9276812,10);const W=Math.hypot(c[0]-a[0],c[1]-a[1]),V=Math.hypot(d[0]-b[0],d[1]-b[1]);k.quad([a[0],roof,a[1]],[c[0],roof,c[1]],[d[0],roof,d[1]],[b[0],roof,b[1]],cloth,9,[[0,0],[W,0],[V,1],[0,1]]);for(const[p,q]of[[a,b],[c,d]]){const n2=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.8));k.bar([p[0],roof-.04,p[1]],[q[0],roof-.04,q[1]],.035,14079699,6,8);for(let i=0;i<=n2;i++){const t=i/n2,u=p[0]+(q[0]-p[0])*t,v=p[1]+(q[1]-p[1])*t;k.bar([u,F,v],[u,roof-.04,v],.03,14079699,6,8)}}const m=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.8);for(let i=0;i<=m;i++){const t=i/m;k.bar([a[0]+(b[0]-a[0])*t,roof-.05,a[1]+(b[1]-a[1])*t],[c[0]+(d[0]-c[0])*t,roof-.05,c[1]+(d[1]-c[1])*t],.026,14079699,6,6)}}var tables=[2.2,4.5].map(u=>({u,v:-.52,frame:along(...paths.ab.west)}));function corner(k,g){const L=office.length,H=6.1,D2=13.8,ink=15132128;k.quad([0,0,0],[L,0,0],[L,H,0],[0,H,0],ink,12);k.quad([0,0,-D2],[L,0,-D2],[L,H,-D2],[0,H,-D2],ink,12);for(const u2 of[0,L])k.quad([u2,0,0],[u2,0,-D2],[u2,H,-D2],[u2,H,0],ink,12);k.quad([0,H,0],[L,H,0],[L,H,-D2],[0,H,-D2],13158596,12);for(let i=0;i<=15;i++)k.box(i*L/15-.018,i*L/15+.018,.12,H-.12,0,.018,13882061,12);k.box(0,L,H-.16,H+.06,0,.06,14211026,12);k.box(0,L,3.02,3.12,0,.03,13882061,12);k.box(0,L,0,.12,0,.03,9144966,12);{const half=5.98,post=.25,gap=.03,seam=11446947,cover=14737112,frame2=15000541;const slab2=(v2,V,y,Y,out,c)=>k.box(L,L+out,y,Y,Math.min(v2,V),Math.max(v2,V),c,12);for(const[from,to,n2]of[[0,-half+gap/2,6],[-half-gap/2,-D2,8]]){const w=(from-to-2*post)/n2;slab2(from,from-post,.12,H,.03,frame2);slab2(to+post,to,.12,H,.03,frame2);for(const[y,Y]of[[0,.14],[2.9,3.2],[H-.27,H]])slab2(from-post,to+post,y,Y,.03,frame2);for(const y of[2.89,3.2,H-.28,.14])slab2(from-post,to+post,y,y+.012,.004,seam);for(let i=0;i<=n2;i++){const v2=from-post-i*w,half2=i&&i<n2?.025:0;if(half2)slab2(v2-half2,v2+half2,.14,H-.27,.012,cover);for(const e of half2?[-half2-.006,half2+.006]:[0])slab2(v2+e-.006,v2+e+.006,.14,H-.27,.004,seam)}}slab2(-half+gap/2,-half-gap/2,.12,H,.002,9407622);for(const v2 of[-half+.14,-half-.14])for(const y of[3.25,3.33])slab2(v2-.035,v2+.035,y,y+.045,.034,5591630)}k.bar([2.05,.1,.075],[2.05,H-.1,.075],.038,14868956,12,10);for(const y of[.7,2.2,3.7,5.2])k.box(2,2.1,y,y+.03,0,.08,12171444,6);k.box(.38,1.84,.92,2.12,.012,.05,12040374,6);k.quad([.44,.98,.052],[1.78,.98,.052],[1.78,2.06,.052],[.44,2.06,.052],14275524,12);for(let i=0;i<14;i++)k.box(.45+i*.095,.49+i*.095,.99,2.05,.052,.058,13222578,12);k.box(1.1,1.12,.98,2.06,.05,.07,12040374,6);k.quad([0,.034,.03],[L,.034,.03],[L,.034,.62],[0,.034,.62],11052187,10);k.box(0,L,0,.06,.62,.68,10131859,12);const{u,v}=phones;k.turned(u,v,0,()=>g.turned(u,v,0,()=>telephones(k,g),F),F);k.turned(station.u,station.v,0,()=>touchStation(k),F);k.turned(7.65,.95,0,()=>chiller(k),F);k.turned(4.95,1.2,0,()=>noticeStand(k),F);k.turned(7.1,2.35,0,()=>parasol(k),F)}var obstacles=[{u:7.65,v:.95,r:.42},{u:4.95,v:1.2,r:.46},{u:7.1,v:2.35,r:.5}];function build(k,g){const both=(f,z,run2)=>k.within(f,z,()=>g.within(f,z,()=>run2(k,g)));both(wings[0],1,first);both(wings[1],2,second);both(wings[2],3,third);k.within({c:1,s:0,x:0,z:0},4,()=>{awning(k,paths.ab);awning(k,paths.bc)});for(const t of tables)k.within(t.frame,4,()=>k.turned(t.u,t.v,0,()=>glassesTray(k),F));k.within(along(...paths.ab.west),4,()=>k.turned(1.15,-.34,180,()=>spotCooler(k,0),F));both(office,5,corner)}import*as T2 from"./lib/three.module.min.js";var n=v=>{const s=String(+v.toFixed(6));return/[.e]/.test(s)?s:s+"."};var cell=name=>"vec4("+cellUV(name).map(n).join(",")+")";var shows={1:[[1,12,[.2,.21,.26],0],[2,8,[.1,.1,.11],0],[3,26,[.16,.19,.24],0],[4,16,[.27,.3,.36],0],[5,10,[.28,.28,.3],0],[6,18,[.4,.26,.52],0],[7,10,[.34,.28,.36],0],[1,8,[.2,.21,.26],0],[8,18,[.26,.28,.29],0]],2:[[2,12,[.26,.25,.21],.1],[1,12,[.13,.13,.12],0],[3,12,[.2,.3,.36],.12],[4,22,[.42,.43,.42],1],[5,46,[.17,.24,.62],.55],[6,14,[.2,.26,.55],.4],[7,12,[.12,.12,.12],.2],[9,6,[.2,.23,.3],.35]],3:[[1,30,[.6,.58,.66],0],[6,12,[.52,.5,.58],0],[2,26,[.54,.53,.6],0],[3,20,[.3,.3,.31],0],[4,14,[.1,.26,.6],0],[5,22,[.3,.31,.32],0]]};var common=`
uniform sampler2D printE03;
uniform vec3 stageA,stageB,stageC;
uniform vec3 glowA,glowB,glowC;
uniform float lines;
float eRnd(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float eSoft(vec2 p){
  vec2 i=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  float a=mix(eRnd(i),eRnd(i+vec2(1.,0.)),f.x);
  float b=mix(eRnd(i+vec2(0.,1.)),eRnd(i+vec2(1.,1.)),f.x);
  return mix(a,b,f.y);
}
float eCloud(vec2 p){
  return .52*eSoft(p)+.27*eSoft(p*2.07+9.1)+.14*eSoft(p*4.3+3.7)+.07*eSoft(p*8.9+1.9);
}
// 線幅wの中心線。画素pxより細い線は濃さを落としてちらつきを抑える。
float eLine(float d,float w,float px){
  return (1.-smoothstep(w,w+px,abs(d)))*min(1.,(w*2.+px*.35)/(px+.0001));
}
float eInk(vec2 q,vec2 centre,float width,vec4 cell,float px){
  float ratio=cell.w*${n(sheet[1])}/(cell.z*${n(sheet[0])});
  vec2 r=(q-centre)/vec2(width,width*ratio)+.5;
  if(r.x<.0||r.y<.0||r.x>1.||r.y>1.)return 0.;
  float lod=log2(max(1.,px*cell.z*${n(sheet[0])}/width));
  return textureLod(printE03,cell.xy+r*cell.zw,min(lod,4.)).r;
}
// 縦書きに90度回した札
float eTag(vec2 q,vec2 centre,float height,vec4 cell,float px){
  return eInk(vec2(q.y-centre.y,centre.x-q.x),vec2(0.,0.),height,cell,px);
}
float eCap(vec2 p,vec2 a,vec2 b,float r){
  vec2 d=b-a;
  float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);
  return length(p-a-d*h)-r;
}
float eFill(float d,float px){return 1.-smoothstep(-px*.5,px*.5+.002,d);}
// 岩肌とも樹影とも見える無彩の粒の流れ
vec3 eRock(vec2 q,float t,float px){
  vec2 w=q+vec2(eCloud(q*.7+2.),eCloud(q*.7+17.))*1.3;
  float big=smoothstep(.40,.74,eCloud(w*.62+vec2(t*.012,0.)));
  float strand=eSoft(vec2(w.x*7.+w.y*3.,w.y*2.2)*2.)*eSoft(vec2(w.y*9.-w.x*4.,w.x*2.4+t*.05)*1.7);
  float grit=smoothstep(.62,.99,eRnd(floor(q*46.)+floor(t*2.)))*step(px,.03);
  float v=big*(.13+1.05*strand+.32*grit)+.035;
  return v*vec3(.83,.86,1.);
}
`;var film1=`
vec3 eFilmA(vec2 q,float px){
  float mode=stageA.x,t=stageA.y;
  float a=abs(q.x);
  vec3 c=vec3(.012,.012,.017);
  if(mode<1.5){
    c+=eRock(q,t,px)*smoothstep(.2,3.4,a+abs(q.y-1.9)*.8);
    float logo=eInk(q,vec2(0.,1.98),2.9,${cell("film")},px);
    float name=eInk(q,vec2(0.,1.30),1.06,${cell("powered")},px);
    c+=vec3(.50,.52,.62)*exp(-q.x*q.x*.34-(q.y-1.9)*(q.y-1.9)*1.1)*.24;
    c=mix(c,vec3(1.,1.,.98),max(logo,name));
  }else if(mode<2.5){
    float body=eInk(q,vec2(0.,1.95),2.95,${cell("zone1")},px);
    c=mix(c,vec3(1.,.985,.94),body*smoothstep(0.,1.6,t));
  }else if(mode<3.5){
    // 角から外側へ、活版印刷からスマートフォンまでの年表と、間を結ぶ糸。左右の壁で同じ。
    float k=clamp(floor((a-2.7)/1.6+.5),0.,5.);
    float x=2.7+1.6*k;
    vec4 tag=k<.5?${cell("tag0")}:k<1.5?${cell("tag1")}:k<2.5?${cell("tag2")}:k<3.5?${cell("tag3")}:k<4.5?${cell("tag4")}:${cell("tag5")};
    vec4 year=k<.5?${cell("year0")}:k<1.5?${cell("year1")}:k<2.5?${cell("year2")}:k<3.5?${cell("year3")}:k<4.5?${cell("year4")}:${cell("year5")};
    vec2 turned=vec2(q.x,q.y);
    float side=q.x<0.?-1.:1.;
    float ink=eTag(turned,vec2(side*x,2.80),1.24,tag,px)+eTag(turned,vec2(side*x,1.80),.38,year,px);
    ink+=eTag(turned,vec2(side*1.18,2.62),1.24,${cell("tag6")},px)+eTag(turned,vec2(side*1.18,1.72),.54,${cell("year6")},px);
    float core=length(vec2(a-x,q.y-2.10));
    float dots=eFill(core-.034,px)+.35*exp(-core*core*90.);
    float col0=length(vec2(a-1.18,fract((q.y-2.1)/.46+.5)*.46-.23));
    float col1=length(vec2(a-.42,fract((q.y-2.1)/.46+.5)*.46-.23));
    dots+=(eFill(min(col0,col1)-.017,px)+.3*exp(-min(col0*col0,col1*col1)*420.))*step(.4,q.y);
    c+=vec3(.95,.97,1.)*min(1.,ink+dots);
    float g=floor((a-2.7)/1.6);
    if(g>-.5&&g<4.5){
      float u=fract((a-2.7)/1.6);
      float env=sin(u*3.14159);
      float veil=0.;
      for(int i=0;i<13;i++){
        float f=float(i);
        float r=eRnd(vec2(f+3.,g*7.+1.));
        float low=.17*env*sin(u*(5.+r*3.)+f*.54+t*(.5+.2*r));
        float high=(.42+.52*eRnd(vec2(g+4.,side+5.)))*pow(env,1.4)*(.45+.62*r)*(1.+.13*sin(t*.7+f*.4))+.07*env*sin(u*9.+f+t);
        float y=2.10+(f<6.5?low:high);
        float slope=.35+env*.9;
        veil+=eLine((q.y-y)/sqrt(1.+slope*slope),.0028,px);
      }
      c+=vec3(.66,.72,.79)*min(1.2,veil*.62);
    }
  }else if(mode<4.5){
    // 上下に分かれて流れる銀の波
    float w=q.y+.62*(eCloud(vec2(q.x*.33+t*.06,q.y*.4))-.5)*2.+.16*sin(q.x*.8+t*.23);
    float band=max(smoothstep(.26,1.25,w-2.2),smoothstep(.10,1.05,1.75-w));
    float fold=eCloud(vec2(q.x*.42-t*.05,w*2.1));
    float hair=pow(.5+.5*sin(w*52.+fold*26.+q.x*1.3),6.);
    float broad=pow(.5+.5*sin(w*8.+fold*13.),4.);
    c+=band*(vec3(.80,.88,1.)*(.55*hair*broad+.52*broad*fold+.07));
  }else if(mode<5.5){
    float r=length((q-vec2(0.,1.9))*vec2(.86,1.));
    float warp=eCloud(vec2(atan(q.y-1.9,q.x)*2.+4.,r*.7))*1.7;
    float ring=pow(.5+.5*sin(r*20.-t*1.4+warp*3.),3.);
    float cut=pow(.5+.5*sin(r*57.+warp*9.),4.);
    c+=vec3(.67,.70,.73)*(ring*(.32+.44*cut))*smoothstep(.02,.26,r)*(1.-smoothstep(5.,11.,r)*.6);
    c+=vec3(.95)*exp(-r*r*46.);
  }else if(mode<6.5){
    vec2 w=q+1.1*vec2(eCloud(q*.8+t*.04),eCloud(q*.8+12.-t*.03));
    float one=1.-abs(2.*eSoft(w*vec2(2.2,2.8)+t*.05)-1.);
    float two=1.-abs(2.*eSoft(w*vec2(5.1,4.6)-t*.04)-1.);
    float thread=pow(one,7.)+.8*pow(two,8.);
    float hue=smoothstep(.36,.66,eCloud(w*.9+5.));
    vec3 dye=mix(vec3(.24,.58,.86),vec3(.88,.18,.56),hue);
    c+=dye*(.16+1.05*thread)+vec3(.8,.72,.95)*pow(one*two,9.)*.9;
  }else if(mode<7.5){
    vec2 d=q-vec2(0.,1.9);
    float r=length(d);
    float ray=atan(d.y,d.x);
    float spoke=pow(eSoft(vec2(ray*46.,r*.6-t*1.6)),3.)+pow(eSoft(vec2(ray*17.+3.,r*1.1-t*2.2)),4.);
    vec3 tint=mix(vec3(.72,.86,.92),vec3(.92,.55,.68),step(.55,eSoft(vec2(ray*31.,2.))));
    c+=tint*spoke*smoothstep(.12,1.6,r)*1.5+vec3(.62,.62,.68)*exp(-r*r*2.1)*eSoft(d*21.);
  }else{
    c+=eRock(q*1.1+4.,t,px)*vec3(.95,1.03,1.)*1.1*smoothstep(.5,2.1,length(q-vec2(0.,1.95)));
    float guide=eInk(q,vec2(0.,2.02),1.46,${cell("go2")},px);
    c+=vec3(.36,.42,.42)*exp(-q.x*q.x*1.4-(q.y-2.)*(q.y-2.)*2.)*.2;
    c=mix(c,vec3(1.),guide*(.80+.20*sin(t*2.6)));
  }
  return c*stageA.z;
}
`;var film2=`
vec4 eDancer(vec2 p,float t,float id){
  if(abs(p.x)>.72||p.y<-.05||p.y>1.95)return vec4(0.);
  float beat=t*3.4+id*1.9;
  float sway=.045*sin(beat);
  float px=.008;
  vec2 b=p-vec2(sway,0.);
  float knee=.07*sin(beat*.5+id);
  float leg=min(eCap(p,vec2(-.11-knee*.5,.06),vec2(-.06+sway,.80),.042),eCap(p,vec2(.12+knee,.06),vec2(.06+sway,.80),.042));
  float boot=leg;
  float hem=mix(.225,.115,smoothstep(.72,1.02,b.y));
  float dress=max(abs(b.x)-mix(hem,.145,smoothstep(1.02,1.3,b.y)),abs(b.y-1.02)-.31);
  float lift=.5+.5*sin(beat*.5+id*2.1);
  vec2 left=vec2(-.42-.08*lift,1.05+.62*lift);
  vec2 right=vec2(.40+.10*(1.-lift),1.02+.55*(1.-lift));
  float arm=min(eCap(b,vec2(-.13,1.27),left,.035),eCap(b,vec2(.13,1.27),right,.035));
  float hand=min(length(b-left),length(b-right))-.045;
  float head=length((b-vec2(0.,1.45))*vec2(1.12,1.))-.088;
  float hair=max(length((b-vec2(0.,1.45))*vec2(1.,.92))-.108,-(b.y-1.385));
  float hat=length((b-vec2(.03,1.565+.18*(b.x-.03)))*vec2(.52,1.6))-.075;
  vec3 teal=vec3(.17,.53,.58)*(.72+.42*smoothstep(-.2,.2,b.x));
  vec4 o=vec4(0.);
  o=mix(o,vec4(.75,.60,.53,1.),eFill(leg,px));
  o=mix(o,vec4(.90,.92,.92,1.),eFill(boot,px)*step(p.y,.24));
  o=mix(o,vec4(teal,1.),eFill(min(arm,dress),px));
  o=mix(o,vec4(teal*.60,1.),eFill(dress,px)*(.5+.5*cos(b.x*92.))*step(b.y,.96));
  o=mix(o,vec4(.77,.62,.55,1.),max(eFill(hand,px),eFill(head,px)));
  o=mix(o,vec4(.10,.075,.075,1.),eFill(hair,px)*(1.-eFill(head+.018,px)*step(b.y,1.49)));
  o=mix(o,vec4(teal*1.16,1.),eFill(hat,px));
  return o;
}
// 舞台の床。奥行zと横位置Xへ戻し、線の太さは距離に応じて画素で支える。
float eDeck(vec2 q,float eye,float pitch,float broad,float front,float back,float px){
  float k=11.;
  float drop=eye-q.y;
  if(drop<.02)return 0.;
  float z=eye*k/drop;
  float X=q.x*z/k;
  if(abs(X)>broad||z<front||z>back)return 0.;
  float fx=px*z/k;
  float fz=min(2.,z*z/(eye*k)*px);
  float gx=abs(fract(X/pitch+.5)-.5)*pitch;
  float gz=abs(fract(z/pitch+.5)-.5)*pitch;
  return max(eLine(gx,.021,fx),eLine(gz,.021,fz));
}
vec3 eTroupe(vec3 c,vec2 q,float t,float depth){
  float k=11./(11.+depth);
  for(int i=0;i<3;i++){
    float f=float(i)-1.;
    float zoom=k*(i==1?.93:1.);
    vec2 foot=vec2((f*1.42+.16*sin(t*.4+f))*zoom,1.6-1.6*zoom);
    vec4 d=eDancer((q-foot)/zoom,t,f+2.);
    c=mix(c,d.rgb,d.a);
  }
  return c;
}
vec3 eFilmB(vec2 q,float px){
  float mode=stageB.x,t=stageB.y;
  vec3 c=vec3(.010,.011,.015);
  if(mode<1.5){
    float body=eInk(q,vec2(0.,2.55),6.4,${cell("zone2")},px);
    c=mix(c,vec3(1.,.97,.86),body*smoothstep(0.,1.6,t));
  }else if(mode<2.5){
    // 白い枠が奥へ重なる導入。中央には観覧席のカメラ像が出る。人は点の列だけで示す。
    float d=max(abs(q.x)/6.75,abs(q.y-2.42)/2.22);
    float ring=fract(d*21.-t*.35);
    c+=vec3(.93,.89,.76)*eLine((ring-.5)/21.*2.3,.011,px)*step(.63,d);
    if(d<.62){
      c=vec3(.018,.036,.10)+vec3(.02,.06,.20)*exp(-dot(q-vec2(-.8,2.6),q-vec2(-.8,2.6))*.18);
      vec2 g=q*1.7;
      vec2 id=floor(g);
      vec2 at=fract(g)-.5-vec2(eRnd(id)-.5,eRnd(id+7.)-.5)*.5;
      float seat=step(.38,eRnd(id+3.))*step(q.y,2.75);
      c+=vec3(.13,.27,.55)*seat*(eFill(length(at*vec2(1.,1.15)-vec2(0.,.12))-.11,px*2.)+.6*eFill(length(at*vec2(.7,1.4)+vec2(0.,.24))-.17,px*2.));
      c+=vec3(.7,.8,1.)*seat*eFill(length(at-vec2(.0,.12))-.016,px*2.);
    }
  }else if(mode<3.5){
    c=mix(vec3(.012,.075,.10),vec3(.02,.028,.045),smoothstep(0.,4.7,q.y));
    for(int i=0;i<2;i++){
      float f=float(i);
      vec2 g=(q+vec2(t*(.05+.03*f),t*.03))*(2.1+2.7*f);
      vec2 id=floor(g);
      float r=eRnd(id+f*31.);
      vec2 at=fract(g)-.5-vec2(eRnd(id+5.)-.5,eRnd(id+11.)-.5)*.7;
      float size=.035+.12*r*r;
      c+=vec3(.95,.55,.40)*step(.44,r)*(1.-smoothstep(size*.75,size+px*2.,length(at)))*(.25+.7*eRnd(id+17.));
    }
    float beam=pow(eSoft(vec2(q.x*7.,t*.12)),13.)*smoothstep(.2,1.2,q.y);
    c+=vec3(.90,.93,.70)*beam;
    float word=eInk(q,vec2(.1,2.55),4.4,${cell("expo")},px);
    c=mix(c,vec3(1.,.94,.82),word*smoothstep(.5,2.2,t));
  }else if(mode<4.5){
    // 白い格子の部屋。床・天井・側面を奥へ延ばす。
    float k=11.;
    vec3 ray=vec3(q.x,q.y-1.9,k);
    float tx=6.2/max(.001,abs(ray.x));
    float ty=ray.y>0.?2.75/max(.001,ray.y):1.9/max(.001,-ray.y);
    float tz=26./k;
    float m=min(tz,min(tx,ty));
    vec3 hit=ray*m;
    float w=px*m*1.2;
    float gx=abs(fract(hit.x/1.24+.5)-.5)*1.24;
    float gy=abs(fract((hit.y+1.9)/1.1625+.5)-.5)*1.1625;
    float gz=abs(fract(hit.z/1.375+.5)-.5)*1.375;
    float wz=w*(1.+m*1.6);
    float g=m==tx?max(eLine(gy,.028,w),eLine(gz,.028,wz)):m==ty?max(eLine(gx,.028,w),eLine(gz,.028,wz)):max(eLine(gx,.028,w),eLine(gy,.028,w));
    c+=vec3(.97,.98,.95)*g*(m==tz?.0:1.)*exp(-(m-1.)*.42);
    c=eTroupe(c,q,t,2.2);
  }else if(mode<6.5){
    // 青い舞台。床の格子、両脇の灯具、弧を描く構造材と破片。
    float cold=.5+.5*sin(t*.11);
    vec3 key=mix(vec3(.03,.18,.62),vec3(.20,.08,.55),cold);
    c+=key*(.10+.42*pow(sat(q.y/4.7),2.2))*(.55+.6*eCloud(q*vec2(.5,.8)+t*.03));
    if(mode<5.5){
      float arch=q.y-3.62-.034*q.x*q.x+.05*sin(q.x*2.);
      c+=vec3(.55,.70,.95)*eLine(arch,.012,px)+vec3(.32,.42,.70)*eLine(arch-.23,.008,px);
      float web=abs(fract(q.x*.9+.5)-.5)*1.1-abs(arch-.115)*.9;
      c+=vec3(.30,.44,.74)*eLine(web,.008,px)*step(abs(arch-.115),.115);
      vec2 g=vec2(q.x*.8+floor(q.y*2.)*.37,q.y*2.);
      vec2 id=floor(g);
      vec2 at=fract(g)-.5;
      float r=eRnd(id+2.);
      float chip=eCap(at,vec2(-.34,(r-.5)*.5),vec2(.30,(eRnd(id+9.)-.5)*.6),.004);
      c+=vec3(.42,.58,.86)*eLine(chip,.004,px*1.4)*step(.52,r)*smoothstep(2.6,4.2,abs(q.x))*step(.5,q.y);
    }else{
      for(int i=0;i<13;i++){
        float f=float(i);
        float z=.55+.75*eRnd(vec2(f,3.));
        vec2 at=vec2((eRnd(vec2(f,1.))-.5)*12.6,1.1+2.9*eRnd(vec2(f,2.)));
        if(abs(at.x)<1.9)at.x+=at.x<0.?-2.:2.;
        vec2 r=abs(q-at)-vec2(.80,.40)*z;
        float box=max(r.x,r.y);
        if(box<0.){
          c=vec3(.045,.07,.26)*z;
          c+=vec3(.95)*eInk(q,at,1.2*z,${cell("logo")},px)+vec3(.35,.46,.9)*eLine(box,.012,px);
        }
      }
    }
    float deck=eDeck(q,1.6,.72,3.96,11.15,20.5,px);
    c=mix(c,vec3(.012,.016,.05),step(q.y,1.6*(1.-11./20.5))*step(abs(q.x)*(1.6/max(.02,1.6-q.y)),3.96)*step(1.6*(1.-11./11.15),q.y));
    c+=mix(vec3(.50,.66,1.),vec3(.98),.35)*deck;
    for(int i=0;i<2;i++){
      float side=float(i)*2.-1.;
      float d=length((q-vec2(side*3.35,1.62))*vec2(.8,1.));
      c+=vec3(.62,.70,1.)*(exp(-d*d*42.)*1.7+exp(-d*2.2)*.24);
    }
    float shaft=pow(sat(cos(q.x*1.55+(q.y-5.)*.16*sin(t*.35))),26.);
    c+=key*shaft*smoothstep(1.,4.7,q.y)*1.1;
    c=eTroupe(c,q,t,1.1);
  }else if(mode<7.5){
    float guide=eInk(q,vec2(2.9,2.42),2.0,${cell("go3")},px);
    c=mix(c,vec3(.98,.93,.78),guide);
  }else{
    // 開演前後。暗い面に格子の線だけがうっすら残る。
    float g=max(eLine(abs(fract(q.x/1.375+.5)-.5)*1.375,.010,px),eLine(abs(fract((q.y-.15)/1.15+.5)-.5)*1.15,.010,px));
    c+=vec3(.25,.28,.32)*g;
  }
  return c*stageB.z;
}
`;var film3=`
// 顔のない来場者の輪郭。服の色と姿勢だけを変える。
vec4 eGuest(vec2 p,float id,float t,float px){
  if(abs(p.x)>.62||p.y<0.||p.y>1.86)return vec4(0.);
  float high=.93+.09*eRnd(vec2(id,7.));
  p.y/=high;
  float wide=.18+.045*eRnd(vec2(id,2.));
  float legs=min(eCap(p,vec2(-.09,.07),vec2(-.075,.86),.072),eCap(p,vec2(.09,.07),vec2(.075,.86),.072));
  float torso=max(abs(p.x)-wide*mix(.94,1.,smoothstep(.85,1.3,p.y)),abs(p.y-1.13)-.29);
  torso=min(torso,eCap(p,vec2(-wide*.62,1.36),vec2(wide*.62,1.36),.075));
  float raise=step(.72,eRnd(vec2(id,5.)));
  vec2 hand=mix(vec2(wide+.10,.78),vec2(wide+.26,1.52),raise);
  float arms=min(eCap(p,vec2(-wide,1.34),vec2(-wide-.09,.78),.045),eCap(p,vec2(wide,1.34),hand,.045));
  float head=length((p-vec2(0.,1.60))*vec2(1.22,1.))-.125;
  float hair=max(length((p-vec2(0.,1.625))*vec2(1.12,1.))-.140,-(p.y-1.60)*1.1);
  float hue=eRnd(vec2(id,3.));
  vec3 top=hue<.22?vec3(.86,.85,.82):hue<.44?vec3(.16,.17,.21):hue<.62?vec3(.31,.42,.62):hue<.8?vec3(.62,.60,.57):vec3(.55,.26,.27);
  vec3 low=eRnd(vec2(id,4.))<.55?vec3(.15,.16,.20):vec3(.42,.39,.35);
  vec4 o=vec4(0.);
  o=mix(o,vec4(low,1.),eFill(legs,px));
  o=mix(o,vec4(.88,.88,.87,1.),eFill(legs,px)*step(p.y,.09));
  o=mix(o,vec4(top*(.86+.2*smoothstep(-.2,.2,p.x)),1.),eFill(min(torso,arms),px));
  o=mix(o,vec4(.70,.58,.51,1.),max(eFill(head,px),eFill(length(p-hand)-.05,px)));
  o=mix(o,vec4(.17,.14,.13,1.),eFill(hair,px)*step(1.55,p.y));
  return o;
}
float eDigit(vec2 q,vec2 at,float value,float px){
  vec4 strip=${cell("digits")};
  vec4 one=vec4(strip.x+strip.z*value/11.071,strip.y,strip.z/11.071,strip.w);
  return eInk(q,at,.58,one,px);
}
vec3 ePanels(vec2 q,float px,float t,float bend){
  vec3 wall=vec3(.105,.103,.117);
  float pitch=1.52;
  float id=floor(q.x/pitch+.5);
  vec2 p=vec2(q.x-id*pitch,q.y-.42);
  vec2 w=p;
  if(bend>0.){
    float grow=bend*smoothstep(0.,1.,eRnd(vec2(id,9.))+bend*.6);
    w.x+=grow*.15*sin(p.y*7.+t*.8+id)*eCloud(p*2.4+id+t*.15);
    w.y+=grow*.34*(eCloud(vec2(p.x*9.,id+t*.10))-.5)*smoothstep(1.3,.1,p.y);
  }
  float edge=max(abs(w.x)-.69,abs(w.y-1.30)-1.30);
  float drip=bend*.26*pow(eSoft(vec2(p.x*9.+id*5.,3.)),2.)*step(p.y,.4);
  vec3 c=mix(wall,vec3(.70,.67,.755)*(.86+.18*smoothstep(-.7,.6,p.x)),eFill(edge+drip,px));
  vec2 f=w-vec2(0.,.10);
  vec4 shade=eGuest(f+vec2(.13,-.015),id,t,.10);
  c*=1.-.26*shade.a;
  vec4 guest=eGuest(f,id,t,px);
  return mix(c,guest.rgb,guest.a);
}
vec3 eFilmC(vec2 q,float px){
  float mode=stageC.x,t=stageC.y;
  vec3 c;
  if(mode<1.5||mode>5.5){
    c=ePanels(q,px,t,0.);
    if(mode<1.5){
      // 案内の残り時間。壁に沿って大きく横断する。
      float rest=max(0.,100.-t);
      float s=floor(rest);
      float h=floor(fract(rest)*100.);
      float x=q.x-fract(t*.013)*18.+9.;
      vec2 r=vec2(x,q.y);
      float v=eDigit(r,vec2(-3.4,1.72),0.,px)+eDigit(r,vec2(-2.4,1.72),floor(s/60.),px)+eDigit(r,vec2(-1.6,1.72),10.,px);
      float sec=mod(s,60.);
      v+=eDigit(r,vec2(-.7,1.72),floor(sec/10.),px)+eDigit(r,vec2(.3,1.72),mod(sec,10.),px)+eDigit(r,vec2(1.1,1.72),10.,px);
      v+=eDigit(r,vec2(2.0,1.72),floor(h/10.),px)+eDigit(r,vec2(3.0,1.72),mod(h,10.),px);
      c=mix(c,vec3(1.),min(1.,v)*.92);
    }else{
      float body=eInk(q,vec2(0.,1.98),7.6,${cell("zone3")},px);
      c=mix(c*.62,vec3(1.),body*smoothstep(0.,1.4,t));
    }
  }else if(mode<2.5){
    c=ePanels(q,px,t,smoothstep(0.,16.,t));
    for(int i=0;i<9;i++){
      float f=float(i);
      vec2 at=vec2((eRnd(vec2(f,1.))-.5)*30.,.4+3.*eRnd(vec2(f,2.)));
      float r=.35+1.9*eRnd(vec2(f,3.))+.2*sin(t*.3+f);
      c+=vec3(.62,.62,.66)*eLine(length(q-at)-r,.004,px)*smoothstep(2.,6.,t);
    }
  }else if(mode<3.5){
    // 白黒の線と粒
    c=vec3(.03);
    float grit=smoothstep(.56,.76,eCloud(q*1.3+3.))*smoothstep(.46,.86,eSoft(q*13.));
    c+=vec3(.60)*grit;
    for(int i=0;i<15;i++){
      float f=float(i);
      float ang=3.14159*eRnd(vec2(f,4.));
      float off=(eRnd(vec2(f,5.))-.5)*22.;
      float d=(q.x-off)*sin(ang)-(q.y-1.8)*cos(ang);
      c+=vec3(.52,.52,.53)*eLine(d+.1*sin(t*.2+f),.0045,px);
    }
    vec2 hub=q-vec2(-4.6,1.7);
    float spin=atan(hub.y,hub.x);
    c+=vec3(.50)*pow(eSoft(vec2(spin*24.,2.)),3.)*smoothstep(2.4,.1,length(hub));
    float word=eInk(q,vec2(1.3,2.0),6.2,${cell("us")},px);
    c=mix(c,vec3(.98),word*smoothstep(8.,10.,t));
  }else if(mode<4.5){
    vec2 w=q*.62+vec2(eCloud(q*.5+t*.05),eCloud(q*.5+7.-t*.04))*2.1;
    float a=1.-abs(2.*eSoft(w*1.3)-1.);
    float b=eCloud(w*1.1+4.);
    c=vec3(.006,.035,.21)+vec3(.02,.17,.66)*b*b*1.5+vec3(.30,.66,.95)*pow(a,7.)*(.35+b);
  }else{
    // 声の波形。細い棒の列が横へ流れる。
    c=mix(vec3(.105,.125,.118),vec3(.20,.205,.215),smoothstep(2.6,3.6,q.y));
    float pitch=.165;
    float id=floor(q.x/pitch);
    float amp=.05+.95*pow(eSoft(vec2(id*.16-t*1.1,2.)),3.)*(.5+.5*eSoft(vec2(id*.9,t*3.)));
    float bar=max(abs(fract(q.x/pitch)-.5)*pitch-.027,abs(q.y-1.85)-amp);
    c=mix(c,vec3(.93,.95,.93),eFill(bar,px));
    float pop=eFill(bar+.012,px)*step(.80,eRnd(vec2(id,6.)));
    c=mix(c,vec3(.30,.83,.88),pop);
  }
  return c*stageC.z;
}
`;var rooms=`
uniform float captureFloor;
uniform float thickness;
vec2 eTurn(vec2 p,vec2 at,vec2 r,vec2 o){
  p-=at;
  return vec2(dot(p,r),dot(p,vec2(-r.y,r.x)))-o;
}
vec2 inA(vec3 p){return eTurn(p.xz,vec2(394.55,-164.68),vec2(.996194698,-.087155743),vec2(.04,.43));}
vec2 inB(vec3 p){return eTurn(p.xz,vec2(404.53,-187.29),vec2(.941764,.336273),vec2(.015,.08));}
vec2 inC(vec3 p){return eTurn(p.xz,vec2(418.8,-166.01),vec2(.778791,.627284),vec2(1.52,1.22));}
vec2 dirA(vec3 n){return vec2(dot(n.xz,vec2(.996194698,-.087155743)),dot(n.xz,vec2(.087155743,.996194698)));}
vec2 dirB(vec3 n){return vec2(dot(n.xz,vec2(.941764,.336273)),dot(n.xz,vec2(-.336273,.941764)));}
vec2 dirC(vec3 n){return vec2(dot(n.xz,vec2(.778791,.627284)),dot(n.xz,vec2(-.627284,.778791)));}

// 黒い床に映る画面。視線を折り返し、幕の面との交点で同じ映像を引く。
vec3 mirrorA(vec3 R,vec2 p){
  vec2 d=dirA(R);
  float a=d.x>.001?(7.33-p.x)/d.x:99.;
  float b=d.y>.001?(7.33-p.y)/d.y:99.;
  float m=min(a,b);
  float y=R.y*m;
  if(m>40.||y<.2||y>3.6)return glowA*.05;
  float s=a<b?-(.628+6.55-p.y-d.y*m):(.628+6.55-p.x-d.x*m);
  if(abs(s)>11.7)return glowA*.04;
  return eFilmA(vec2(s,y),.045);
}
vec3 mirrorB(vec3 R,vec2 p){
  vec2 d=dirB(R);
  vec2 o=p-vec2(-1.35,7.8);
  float a=dot(d,d);
  float b=dot(o,d);
  float h=b*b-a*(dot(o,o)-166.41);
  if(h<0.||a<.0001)return vec3(0.);
  float m=(-b+sqrt(h))/a;
  vec2 q=o+d*m;
  float y=R.y*m;
  float ang=atan(q.x,-q.y);
  if(abs(ang)>.5415||y<.15||y>4.75)return glowB*.03;
  return eFilmB(vec2(ang*12.9,y),.05);
}
vec3 lightA(vec3 n,vec2 p,float h){
  if(p.x<-4.7||p.y<-4.65){
    // 入口側の通路と出口前室。天井の線形灯が壁を淡い紫に洗う。
    float run=p.y<-4.65&&p.x>-4.5?p.x:p.y;
    float pool=.62+.38*cos(run*2.62);
    float wash=.30+.55*exp(-abs(h-2.0)*.8)*pool+.22*sat(n.y);
    return vec3(.72,.68,.92)*(wash*1.38+.16);
  }
  vec2 m=dirA(n);
  float dE=7.35-p.x;
  float dS=7.35-p.y;
  vec3 e=glowA*((.34+.66*sat(m.x+.25))/(1.+.05*dE*dE)+(.34+.66*sat(m.y+.25))/(1.+.05*dS*dS))*2.0;
  vec2 c=p-vec2(1.6,1.7);
  e+=vec3(.50,.55,.66)*exp(-dot(c,c)*.105)*(.16+.84*sat(n.y))*smoothstep(4.6,3.2,h);
  return e+vec3(.062,.064,.080);
}
vec3 lightB(vec3 n,vec2 p,float h){
  vec2 m=dirB(n);
  float r=length(p-vec2(-1.35,1.2));
  float d=max(.3,p.y+4.9);
  vec3 e=glowB*(.36+.64*sat(-m.y+.35))/(1.+.018*d*d)*1.7;
  vec2 c=p-vec2(-1.35,3.2);
  e+=vec3(.30,.34,.40)*exp(-dot(c,c)*.05)*(.2+.8*sat(n.y))*(1.-.75*step(.2,stageB.x)*step(stageB.x,7.5));
  if(r>7.8)e+=vec3(.24,.22,.27)*(.5+.5*exp(-abs(h-2.1)));
  return e+vec3(.052,.052,.066);
}
vec3 lightC(vec3 n,vec2 p,float h){
  vec2 m=dirC(n);
  float w=1./(1.+.06*(p.x+7.4)*(p.x+7.4));
  float e=1./(1.+.06*(p.x-7.4)*(p.x-7.4));
  float s=1./(1.+.06*(p.y-7.4)*(p.y-7.4));
  vec3 L=glowC*((.35+.65*sat(-m.x+.2))*w+(.35+.65*sat(m.x+.2))*e+(.35+.65*sat(m.y+.2))*s)*.86;
  // 撮影用の白い壁と正面の面光源
  float booth=exp(-.22*(p.y+1.2)*(p.y+1.2))*smoothstep(4.4,2.6,abs(p.x));
  L+=vec3(.62,.60,.66)*booth*(.35+.65*sat(-m.y+.35));
  if(p.y<-3.1)L+=vec3(.42,.41,.47)*(.42+.5*exp(-abs(h-2.2)*.9));
  return L+vec3(.052,.052,.062);
}
`;var main=`
void main(){
  if(P.y<captureFloor)discard;
  float code=floor(U.x*.01);
  float s=U.x-code*100.-50.;
  float zone=floor(code*.05+.001);
  float type=code-zone*20.;
  // 版面の縮小段階は画面上の傾きから。斜めから読む掲示もにじませない。
  vec2 slopeX=dFdx(U)*vec2(.025,1.);
  vec2 slopeY=dFdy(U)*vec2(.025,1.);
  vec3 V=normalize(cameraPosition-P);
  vec3 N=normalize(toolNormal);
  if(dot(V,N)<0.)N=-N;
  float dark=max(night,smoothstep(.1,.93,after));
  float px=max(.0004,length(P-cameraPosition)*pxAngle/max(.16,abs(dot(V,N))));
  vec2 a=inA(P);
  vec2 b=inB(P);
  vec2 d=inC(P);
  float h=P.y-.03;
  float fresnel=pow(1.-sat(dot(V,N)),5.);
  vec3 L=zone<1.5?lightA(N,a,h):zone<2.5?lightB(N,b,h):zone<3.5?lightC(N,d,h):vec3(0.);
  if(zone>3.5&&zone<4.5){
    // 棟間の幕屋。昼は白い布越しの外光、夜は低い灯り。
    L=mix(vec3(.80,.82,.84)*(.66+.34*sat(N.y)),vec3(.50,.47,.42)*(.62+.38*sat(N.y)),dark);
  }else if(zone>4.5){
    L=mix(vec3(.50,.53,.58)+vec3(.52,.49,.44)*sat(dot(N,sun))*(1.-.7*rain),vec3(.17,.165,.17)+vec3(.12,.10,.07)*exp(-.6*h),dark);
  }
  if(zone>4.5){
    // 電話の箱の天井灯。夜は中だけが暖かく照らされる。
    vec2 q=eTurn(P.xz,vec2(422.59,-177.05),vec2(.98423,-.17688),vec2(3.06,1.27));
    float side=abs(q.x)<.46?0.:sign(q.x);
    q.x-=side*.92;
    q=vec2(q.x*.98769-q.y*side*.15643,q.x*side*.15643+q.y*.98769);
    float up=h-(side<-.5?.78:.98);
    if(abs(q.x)<.222&&q.y>-.2&&q.y<.204&&up>.02&&up<.785)L+=vec3(1.05,.80,.46)*(.40+.42*smoothstep(0.,.78,up))*mix(.16,1.,dark);
  }
  // 開いた扉の周りだけ、外の光が差し込む。
  float open=zone<1.5?1.-smoothstep(-7.9,-7.12,a.y):zone<2.5?max(smoothstep(9.3,9.8,b.y),smoothstep(8.45,9.6,b.x)*step(4.8,b.y)):zone<3.5?max((1.-smoothstep(-7.95,-7.2,d.x))*step(d.y,-5.2),(1.-smoothstep(-7.95,-7.2,d.y))*step(5.4,d.x)):0.;
  L=mix(L,mix(vec3(.66,.68,.70),vec3(.21,.195,.19),dark)*(.72+.28*abs(N.y)),open*.85);
  vec3 c=col*L;
  if(type<.5){
    float grain=eSoft(P.xz*37.+P.yy*vec2(41.,29.));
    c*=.95+.10*grain;
    c+=L*fresnel*.05;
  }else if(type<1.5){
    c=zone<1.5?eFilmA(vec2(s,U.y),px):zone<2.5?eFilmB(vec2(s,U.y),px):eFilmC(vec2(s,U.y),px);
  }else if(type<2.5){
    vec3 R=reflect(-V,N);
    vec2 f=zone<1.5?a:zone<2.5?b:d;
    float grain=eSoft(P.xz*23.)*.6+eSoft(P.xz*71.)*.4;
    c*=.90+.20*grain;
    float seam=0.;
    if(zone<1.5&&a.x>-4.6&&a.y>-4.6){
      vec2 rough=(vec2(eSoft(P.xz*5.),eSoft(P.xz*5.+19.))-.5)*.012;
      R.xz+=rough;
      c+=mirrorA(R,a)*(.17+.70*fresnel);
    }else if(zone>1.5&&zone<2.5){
      vec2 tile=abs(fract((b-vec2(-1.35,-1.94))/1.375+.5)-.5)*1.375;
      float front=1.-smoothstep(9.36,9.46,length(b-vec2(-1.35,-7.53)));
      seam=max(eLine(tile.x,.011,px),eLine(tile.y,.011,px));
      c+=mirrorB(R,b)*mix(.05+.32*fresnel,.15+.74*fresnel,front);
      c=mix(c,mix(c*.25,vec3(.92,.93,1.),lines),seam*front);
    }else if(zone>2.5){
      c+=glowC*(.03+.26*fresnel);
    }else{
      vec2 slab=abs(fract(f/vec2(.6,.6)+.5)-.5)*.6;
      c*=1.-.30*max(eLine(slab.x,.0025,px),eLine(slab.y,.0025,px));
      c+=vec3(.36,.34,.52)*fresnel*.30;
    }
  }else if(type<3.5){
    c=col;
  }else if(type<4.5){
    // 板や紙の印字。スポットを受ける白文字。
    vec4 q=textureGrad(printE03,vec2(s*.025,U.y),slopeX,slopeY);
    c=mix(c,vec3(.94,.93,.96)*(zone<1.5?vec3(.86,.86,1.):vec3(1.))*max(.42,min(1.,dot(L,vec3(.55)))),q.r);
  }else if(type<5.5){
    vec4 q=textureGrad(printE03,vec2(s*.025,U.y),slopeX,slopeY);
    c=q.rgb*col*(zone>4.5?mix(.92,.80,dark):.92);
  }else if(type<6.5){
    vec3 R=reflect(-V,N);
    float glint=pow(sat(.5+.5*R.y),3.);
    c=c*.72+L*(.10+.34*glint+.5*fresnel)*mix(vec3(1.),col,.6);
  }else if(type<7.5){
    // 展示ケースの中。真上やや前から琥珀色の絞ったスポット。
    vec2 q=dirA(N);
    float key=sat(N.y*.82+.30)+.34*sat(-max(q.x,q.y)*.9+.1);
    c=col*(vec3(1.10,.80,.40)*key*1.08+L*.5)+vec3(.9,.66,.32)*pow(sat(dot(reflect(-V,N),normalize(vec3(-.3,.93,-.2)))),22.)*.38;
  }else if(type<8.5){
    // 天井際の帯。大小の抜きから、発光する小窓が見える。
    vec2 g=vec2(s*2.1,U.y*4.6);
    vec2 id=floor(g);
    float r=eRnd(id+3.);
    vec2 at=abs(fract(g)-.5-vec2(eRnd(id+5.)-.5,eRnd(id+8.)-.5)*.22);
    vec2 size=vec2(.20+.22*eRnd(id+1.),.22+.2*r);
    float hole=step(.30,r)*eFill(max(at.x-size.x,at.y-size.y)*.3,px);
    float on=stageA.x>2.5&&stageA.x<4.5?1.:stageA.x<1.5?step(.82,eRnd(id+floor(time*.25))):0.;
    vec3 pane=mix(vec3(.93,.80,.62),vec3(.70,.82,.90),eRnd(id+13.))*(.55+.5*eSoft(fract(g)*5.+id*3.));
    c=mix(c+vec3(.022,.022,.027),mix(vec3(.010),pane,on),hole);
  }else if(type<9.5){
    // 白い布の縦ひだ
    // 位相は世界座標から取り、面の割り方で途切れないようにする。
    vec2 run=abs(N.y)>.5?(P.x<408.?vec2(.942,.335):vec2(.335,-.942)):normalize(vec2(-N.z,N.x));
    float fold=.5+.5*sin(dot(P.xz,run)*41.9);
    c*=.80+.26*fold;
    c+=L*.05*fold;
  }else if(type<10.5){
    // 灰色の平板舗装。濃淡の違う板を混ぜる。
    vec2 g=mat2(.996,.087,-.087,.996)*P.xz/vec2(.60,.30);
    g.x+=.5*mod(floor(g.y),2.);
    vec2 id=floor(g);
    vec2 e=abs(fract(g)-.5);
    float tone=eRnd(id);
    c*=(tone>.86?1.55:.84+.22*tone)*(.90+.20*eSoft(P.xz*64.));
    c*=1.-.42*max(eLine((.5-e.x)*.60,.003,px),eLine((.5-e.y)*.30,.003,px));
  }else if(type<11.5){
    c=mix(col*.055+L*.05,vec3(1.,.99,.95),lines*.96);
  }else if(type<12.5){
    // 屋外の塗装板
    c*=.965+.07*eSoft(P.xz*3.+P.yy*vec2(1.3,.7));
    vec3 sheen=atmosphere(reflect(-V,N));
    c+=sheen*fresnel*.22*(1.-dark*.7);
  }else if(type<13.5){
    // 電話機や樹脂の艶
    vec3 R=reflect(-V,N);
    float hot=pow(sat(dot(R,normalize(vec3(.22,.90,.36)))),34.);
    c=c+L*(hot*.55+fresnel*.22);
  }else{
    c=col*(.30+.70*lines)+vec3(.10,.10,.12)*(1.-lines);
  }
  gl_FragColor=vec4(haze(max(c,vec3(0.)),P),1.);
}
`;var pane=`
void main(){
  if(P.y<captureFloor)discard;
  float code=floor(U.x*.01);
  float s=U.x-code*100.-50.;
  float zone=floor(code*.05+.001);
  float type=code-zone*20.;
  vec3 V=normalize(cameraPosition-P);
  vec3 N=normalize(toolNormal);
  if(dot(V,N)<0.)N=-N;
  float px=max(.0004,length(P-cameraPosition)*pxAngle/max(.16,abs(dot(V,N))));
  float f=pow(1.-sat(dot(V,N)),4.);
  float dark=max(night,smoothstep(.1,.93,after));
  vec3 c;
  float alpha;
  if(type<.5){
    vec3 around=zone<1.5?glowA*1.5+vec3(.10,.08,.05):zone<3.5?glowC:mix(atmosphere(reflect(-V,N)),vec3(.12,.12,.13),dark);
    c=around*(.55+.45*f)+vec3(.03);
    alpha=.055+.55*f;
  }else if(type<1.5){
    // アクリルの小口
    c=col*(.35+dot(glowA,vec3(.7)))+vec3(.12,.10,.07);
    alpha=.42;
  }else{
    // 吊り下げの透過LED。細かな灯具の列と、撮影案内の文字。
    vec2 g=vec2(s,U.y);
    vec2 cell=abs(fract(g/vec2(.13,.13)+.5)-.5)*.13;
    float dot0=eFill(length(cell)-.006,px)*min(1.,.02/px);
    float bar=eLine(abs(fract(g.x/.65+.5)-.5)*.65,.006,px);
    float body=stageC.x<1.5?eInk(g,vec2(0.,2.79),3.95,${cell("scan")},px)*step(0.,dot(V.xz,vec2(.627284,-.778791))):0.;
    c=vec3(.055,.055,.062)+vec3(.30)*dot0+vec3(.05)*bar;
    c=mix(c,vec3(.84,.95,.80),body);
    alpha=max(.40+.18*f,max(body,max(dot0*.8,bar*.7)));
  }
  gl_FragColor=vec4(haze(c,P),alpha);
}
`;function materials(light){const own={printE03:wrap(null),stageA:wrap(new T2.Vector3(1,0,1)),stageB:wrap(new T2.Vector3(9,0,1)),stageC:wrap(new T2.Vector3(1,0,1)),glowA:wrap(new T2.Vector3(.2,.2,.26)),glowB:wrap(new T2.Vector3(.2,.23,.3)),glowC:wrap(new T2.Vector3(.6,.58,.66)),lines:wrap(0),pxAngle:wrap(.0011)};const options={uniforms:{...light.uniforms,...own},vertexShader:vert,vertexColors:true,side:T2.DoubleSide,allowOverride:false};const head=varying+air+"uniform float pxAngle;"+common;const declared=(source,...names)=>names.reduce((s,k)=>new RegExp("uniform float[^;]*\\b"+k+"\\b").test(air)?s.replace("uniform float "+k+";\n",""):s,source);const solid=new T2.ShaderMaterial({...options,fragmentShader:head+film1+film2+film3+declared(rooms,"thickness","captureFloor")+main});const clear=new T2.ShaderMaterial({...options,transparent:true,depthWrite:false,fragmentShader:head+declared(rooms.slice(0,rooms.indexOf("vec2 eTurn")),"thickness","captureFloor")+pane});clear.forceSinglePass=true;return{own,solid,clear}}var D=Math.PI/180;var box=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];var curve=(cu,cv,R,a,b,step=5)=>{const n2=Math.max(1,Math.ceil(Math.abs(b-a)/step)),p=[];for(let i=0;i<=n2;i++){const t=(a+(b-a)*i/n2)*D;p.push([cu+R*Math.sin(t),cv+R*Math.cos(t)])}return p};var swing=(u,v,deg,w)=>[[u,v],[u+w*Math.cos(deg*D),v+w*Math.sin(deg*D)]];var plans=[{rooms:[box(-7.6,-2.95,-9.2,-4.95),box(-7.6,-4.95,-5.1,6.6),box(-5.1,-4.3,4.6,6.5),box(-4.45,7.35,-4.4,7.35),box(3.9,6.2,-5.1,-4.2),box(.3,7.6,-7.2,-4.9),box(2.95,6.65,-9.2,-6.9)],lines:[[[-7.6,-8],[-7.6,6.6],[-4.9,6.6]],[[-7.6,-7.15],[-7.5,-7.15],[-7.5,-8]],[[-5.5,-8],[-5.5,-7.1],[-5,-7.1],[-5,-8],[-5.5,-8]],[[-3.05,-8],[-3.05,-5.02],[-4.95,-5.02],[-4.95,4.6],[-4.45,4.6],[-4.45,-4.4],[3.9,-4.4],[3.9,-4.9],[.3,-4.9],[.3,-7.08],[2.95,-7.08],[2.95,-8]],[[-4.95,6.6],[-4.95,6.5],[-4.45,6.5],[-4.45,7.35],[6.55,7.35],[7.12,7.12],[7.35,6.55],[7.35,-4.4],[6.2,-4.4],[6.2,-4.9],[7.6,-4.9],[7.6,-7.08],[6.65,-7.08],[6.65,-8]],[[5,-8],[5,-7.08],[5.45,-7.08],[5.45,-8],[5,-8]],swing(-7.48,-7.3,-83,.93),swing(-5.52,-7.3,-97,.93),swing(-4.98,-7.3,-83,.93),swing(-3.07,-7.3,-97,.93),swing(2.97,-7.04,97,1),swing(4.98,-7.04,84,1),swing(5.47,-7.04,97,1.14),chain],things:[...cases.map(c=>({u:c.u,v:c.v,w:c.deg?.27:.36,d:c.deg?.36:.27,a:0})),...seats.map(([u,v,w])=>({u,v,w:w/2,d:.225,a:-45}))]},{rooms:[box(-6.3,-2.1,6.9,9.8),box(-6.95,-1.45,9.75,11),{circle:[-1.35,1.2,7.98]},[[3.6,7.2],[5.4,4],[6,4],[7,5],[7,2.05],[9.35,2.05],[9.35,4.9],[11,4.9],[11,8.2],[4.9,8.2]]],lines:[curve(-1.35,1.2,7.95,-123.9,-37),curve(-1.35,1.2,7.95,-6.9,43.5),curve(-1.35,1.2,7.95,66.9,123.9),curve(-1.35,7.8,12.9,149,211,3),[[-6.3,7.5],[-6.3,9.75],[-7.2,9.75]],[[-2.1,9],[-2.1,9.75],[-1.2,9.75]],[[-4.42,9.75],[-4.42,9.32],[-4.08,9.32],[-4.08,9.75],[-4.42,9.75]],swing(-6.28,9.74,82,.9),swing(-4.44,9.74,97,.9),swing(-4.06,9.74,82,.95),swing(-2.12,9.74,97,.95),[[5.92,4.3],[6.1,4.32],[6,4],[7,5],[7,2.05],[9.35,2.05],[9.35,4.9],[8.5,4.9],[9.75,4.98]],[[4.1,6.95],[5.25,8.2],[9.75,8.2]],[[8.42,6.95],[8.56,6.95],[8.56,7.25],[8.42,7.25]],swing(8.56,5,8,.96),swing(8.56,6.93,-7,.96),swing(8.56,8.18,-7,.92),...rails],things:[]},{rooms:[box(-9.2,-7,-7.7,-5.4),box(-7.6,-3.05,-7.5,-4.95),box(-4.95,-3.1,-5.1,-2.1),box(-7.45,7.45,-2.85,7.45),box(3.1,4.95,-5.1,-2.1),box(2.9,7.6,-7.2,-4.95),box(5.6,7.5,-9.2,-7)],lines:[[[-8,-7.7],[-7.9,-7.5],[-3.05,-7.5],[-3.05,-4.9],[-3.1,-4.9],[-3.1,-2.2],[3.1,-2.2],[3.1,-4.9],[2.9,-4.9],[2.9,-7.2],[5.6,-7.2],[5.6,-8]],[[-8,-5.38],[-7.2,-5.38],[-7.2,-4.92],[-5,-4.9],[-5,-2.85],[-7.45,-2.85],[-7.45,7.45],[7.45,7.45],[7.45,-2.85],[5,-2.85],[5,-4.9],[7.6,-4.9],[7.6,-7.15],[7.5,-7.15],[7.5,-8]],swing(-7.22,-7.68,8,1.1),swing(-7.22,-5.42,-8,1.1),swing(5.62,-7.3,-82,.92),swing(7.48,-7.3,-98,.92),...belts,[[-2.65,2.5],[2.65,2.5]]],things:scanners.map(u=>({u,v:scanV,w:.225,d:.19,a:0}))}];var segments=lines=>lines.flatMap(l=>l.slice(1).map((q,i)=>{const p=l[i],x=q[0]-p[0],y=q[1]-p[1];return[p[0],p[1],x,y,x*x+y*y||1]}));for(const p of plans)p.walls=segments(p.lines);var near=(walls,u,v,r)=>{r*=r;for(const[a,b,x,y,l]of walls){const t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/l)),p=u-a-t*x,q=v-b-t*y;if(p*p+q*q<r)return true}return false};var inside=(poly,u,v)=>{if(poly.circle){const[a,b,r]=poly.circle;return(u-a)**2+(v-b)**2<r*r}let odd=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[c,d]=poly[j];if(b>v!==d>v&&u<(c-a)*(v-b)/(d-b)+a)odd=!odd}return odd};var touches=({u,v,w,d,a},x,y,r)=>{const c=Math.cos(a*D),s=Math.sin(a*D),p=Math.abs((x-u)*c+(y-v)*s)-w,q=Math.abs((y-v)*c-(x-u)*s)-d;return Math.hypot(Math.max(0,p),Math.max(0,q))<r};var body=.2;var tents=Object.values(paths).map(({west,east})=>({poly:[west[0],west[1],east[1],east[0]],walls:segments([west,east])}));function level(x,z,eye,ground){if(!(x>383&&x<438&&z>-206&&z<-150)||eye>4||eye<-1)return;for(let i=0;i<3;i++){const f=wings[i],[u2,v2]=local(f,x,z),reach=Math.max(Math.abs(u2),Math.abs(v2));if(i===0&&v2>-11.11&&v2<-9.1&&u2>-6.885&&u2<-6.12)return ground(x,z);if(i===2&&v2>-13.32&&v2<-9.1&&u2>6.62&&u2<7.18)return ground(x,z);if(reach>f.h+1.3)continue;const p=plans[i];if(p.rooms.some(r=>inside(r,u2,v2))){if(near(p.walls,u2,v2,body)||p.things.some(o=>touches(o,u2,v2,body)))return false;if(reach<=f.h)return F;if(!tents.some(t=>inside(t.poly,x,z)))return tents.some(t=>near(t.walls,x,z,.22))?false:ground(x,z)}else if(reach<=f.h+body)return false}for(const t of tents){if(near(t.walls,x,z,.22))return false;if(!inside(t.poly,x,z))continue;if(t===tents[0])for(const q of tables){const[u2,v2]=local(q.frame,x,z);if(touches({u:q.u,v:q.v,w:.66,d:.33,a:0},u2,v2,body))return false}if(t===tents[0]){const[u2,v2]=local(tables[0].frame,x,z);if(touches({u:1.15,v:-.34,w:.24,d:.26,a:0},u2,v2,body))return false}return F}const[u,v]=local(office,x,z);if(u>-.2&&u<office.length+.2&&v>-14&&v<.24)return false;if(Math.abs(u-phones.u)<1.35&&Math.abs(v-phones.v)<.42)return false;if(Math.abs(u-station.u)<.72&&v>.2&&v<station.v+1.1)return false;for(const o of obstacles)if((u-o.u)**2+(v-o.v)**2<o.r*o.r)return false}var faceAt=(f,side,w,d)=>[[w,d],[d,-w],[-w,-d],[-d,w]][side];function facade(light){const xyz=[],nor=[],rgb=[],uv=[],ids=[];const sides=new Map;for(const[w,f,a,b,t=top]of doors){const key=w+"/"+f;if(!sides.has(key))sides.set(key,{w,f,holes:[]});sides.get(key).holes.push(f===2?[-b,-a,t]:f===1?[-b,-a,t]:[a,b,t])}for(const{w,f,holes}of sides.values()){const o=wings[w],n2=[0,1,2,3].map(i=>[[0,1],[1,0],[0,-1],[-1,0]][i])[f];const N=[n2[0]*o.c-n2[1]*o.s,0,n2[0]*o.s+n2[1]*o.c];const rect=(p,q,y,Y)=>{if(q-p<.001)return;const at=xyz.length/3;for(const[s2,h]of[[p,y],[q,y],[q,Y],[p,Y]]){const[x,z]=world(o,...faceAt(o,f,s2,o.h));xyz.push(x,h,z);nor.push(...N);rgb.push(226,224,218);uv.push(0,0)}ids.push(at,at+1,at+2,at,at+2,at+3)};holes.sort((a,b)=>a[0]-b[0]);let s=-o.h;for(const[a,b,t]of holes){rect(s,a,0,o.H);rect(a,b,t,o.H);s=b}rect(s,o.h,0,o.H)}const g=new T3.BufferGeometry;g.setAttribute("position",new T3.Float32BufferAttribute(xyz,3));g.setAttribute("normal",new T3.Float32BufferAttribute(nor,3));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setAttribute("color",new T3.Uint8BufferAttribute(rgb,3,true));g.setIndex(ids);g.computeBoundingSphere();const m=light.material(9,null,[1,1,1],true),before="if(any(isnan(result))";m.userData.tubes=true;m.fragmentShader=m.fragmentShader.replace(before,"result+=power*base*vec3(.162,.147,.131);\n"+before);const mesh=new T3.Mesh(g,m);mesh.name="NTTパビリオン 扉を開いた外壁";return mesh}function openWalls(primary){const g=primary.geometry,p=g.attributes.position,I=g.index,saved=[];if(!I?.array?.length||!p.array?.length)return null;const wanted2=[...new Set(doors.map(([w,f])=>w+"/"+f))].map(k=>k.split("/").map(Number));for(let i=0;i<I.count;i+=3){const v=[I.getX(i),I.getX(i+1),I.getX(i+2)];for(const[w,f]of wanted2){const o=wings[w],n2=[[0,1],[1,0],[0,-1],[-1,0]][f];if(!v.every(j=>{const y=p.getY(j);if(Math.abs(y)>.003&&Math.abs(y-o.H)>.003)return false;const[a,b]=local(o,p.getX(j),p.getZ(j));return Math.abs(a*n2[0]+b*n2[1]-o.h)<.003&&Math.abs(Math.abs(a*n2[1]-b*n2[0])-o.h)<.003}))continue;saved.push([i,...v]);break}}if(saved.length!==2*wanted2.length)return null;const write=open=>{for(const[i,a,b,c]of saved){I.setX(i,a);I.setX(i+1,open?a:b);I.setX(i+2,open?a:c)}I.needsUpdate=true};write(true);return()=>write(false)}function installHall({meshes,light,renderer,mobile,terrainMap}){const{own,solid,clear}=materials(light),added=[];const solids=new Map,clears=new Map;const split=map=>{let now=null;const route={};const pick=z=>{if(!map.has(z))map.set(z,kit());return map.get(z)};for(const name of["quad","box","plate","tube","bar","lathe","disc","rounded","print","turned"])route[name]=(...a)=>now[name](...a);route.within=(f,z,run2,up)=>{const old=now;now=pick(z);now.within(f,z,run2,up);now=old};return route};build(split(solids),split(clears));const titles=["","ZONE1 通信の歴史","ZONE2 空間伝送","ZONE3 もうひとりの自分","棟間の幕屋","伝話の広場と事務所棟"];for(const[z,k]of solids)added.push(k.mesh(solid,"NTTパビリオン "+titles[z]));for(const[z,k]of clears)if(k.count)added.push(k.mesh(clear,"NTTパビリオン "+titles[z]+" 透明板"));const front=facade(light);front.visible=false;meshes.push(...added,front);const ground=(x,z)=>terrainMap.ground(x,z);let restore=null,looked=false,sheet2=null,gone=false;const size=new T3.Vector2,target=new T3.Vector3;const parts=[1,2,3].map(z=>({z,list:shows[z],total:shows[z].reduce((s,r)=>s+r[1],0),from:null,seen:-99,stage:own["stage"+"ABC"[z-1]].value,glow:own["glow"+"ABC"[z-1]].value,f:wings[z-1]}));let last=null;function update(camera,seconds){if(gone)return;if(!looked&&front.parent){let root=front;while(root.parent)root=root.parent;const primary=root.getObjectByName("NTTパビリオン　3棟と幕")?.getObjectByName("白い外壁、テンション架構と地際灯");looked=true;restore=primary&&openWalls(primary);front.visible=!!restore}const p=camera.position;if(Math.hypot(p.x-409,p.z+177)>70||p.y>60)return;if(!sheet2){sheet2=new T3.CanvasTexture(printSheet(mobile?.5:1));sheet2.generateMipmaps=true;sheet2.minFilter=T3.LinearMipmapLinearFilter;sheet2.anisotropy=mobile?4:8;own.printE03.value=sheet2}if(renderer.getDrawingBufferSize)renderer.getDrawingBufferSize(size);else size.set(renderer.domElement.width,renderer.domElement.height);own.pxAngle.value=2*Math.tan(camera.fov*D/2)/Math.max(1,size.y);const still=seconds===last,step=last===null?0:Math.min(.2,Math.max(0,seconds-last));last=seconds;for(const o of parts){const[u,v]=local(o.f,p.x,p.z),here=Math.max(Math.abs(u),Math.abs(v))<o.f.h+.2&&p.y<6;if(here){if(o.from===null||seconds-o.seen>12||seconds<o.from)o.from=seconds;o.seen=seconds}if(still&&here)o.from=seconds-seconds%o.total;let t=o.from===null?0:Math.max(0,seconds-o.from)%o.total,k=0;while(k<o.list.length-1&&t>=o.list[k][1])t-=o.list[k++][1];const[id,length,glow,lit]=o.list[k],fade=o.from===null||still?1:Math.min(1,.12+t/.8,.12+(length-t)/.6);o.stage.set(id,t,fade);target.set(...glow).multiplyScalar(.35+.65*fade);const pulse=o.z===2&&id===5?.82+.18*Math.sin(seconds*6.8)*Math.sin(seconds*.9):1;target.multiplyScalar(pulse);const rate=step?1-Math.exp(-step*5):1;o.glow.lerp(target,rate);if(o.z===2)own.lines.value+=(lit-own.lines.value)*rate}}return{floor:(x,z,eye)=>level(x,z,eye,ground),update,dispose(){gone=true;restore?.();restore=null;own.printE03.value=null;sheet2?.dispose();sheet2=null}}}export{installHall,level};
