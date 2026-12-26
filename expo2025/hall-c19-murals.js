// C19 の四つの壁画。来場写真を正面に直し、読み取った輪郭・部材の位置を線と面で描き起こす。
// 座標は壁の左上から 200 で 1m。細密な銅版画風の線は、線の向きと密度だけを写した簡略。
export const MURAL=[2048,3552]
const K=1.45,ROW=888
// 壁の幅（m）と版の行
export const panels={yellow:[0,6.1],red:[1,6.2],blue:[2,6.2],white:[3,7.0]}
export const part=(name,x0=0,x1=1)=>{const [row,w]=panels[name],W=w*200*K/MURAL[0];return [x0*W,row*ROW/MURAL[1],(x1-x0)*W,612*K/MURAL[1]]}
const adr=(x,y)=>[x*.6116+258.4,(y-130)*.6116],wh=(x,y)=>[(x-65)*.647,(y-335)*.647]
const mapped=(f,p)=>p.map(q=>f(...q))
const YE='#e2b200',RE='#d5122c',BL='#1560d8'
// 浮き出しの部材。[色, 点列, 幅, 出, 閉じるか]
export const relief={
 yellow:{
  bands:[
   [YE,[[80,118],[553,118],[556,95],[572,64],[597,53],[623,64],[638,92],[642,124],[662,136],[684,128],[1050,128],[1062,140],[1108,140],[1118,172],[1150,174],[1190,192],[1214,240],[1208,290],[1180,324],[1142,332],[1164,362],[1174,432],[1200,440],[1202,490],[1178,500],[1170,527],[730,527],[700,518],[640,514],[624,504],[582,503],[580,481],[530,481],[526,492],[514,494],[510,513],[62,518],[53,500],[62,462],[30,392],[20,305],[30,215],[42,176],[40,160]],10,.035],
   [YE,[[35,276],[38,340],[50,400],[74,466]],7,.03],
   ['#a8681f',[[52,528],[60,562],[104,584],[400,580],[442,560],[482,538],[540,530],[590,560],[640,577],[840,579],[890,548]],13,.026],
   ['#a86f28',[[164,180],[114,184],[82,216],[80,280],[94,344],[134,386],[216,404]],15,.026],
   ['#a86f28',[[350,206],[396,168],[440,156],[600,156]],14,.026],
   ['#a86f28',[[300,440],[318,482],[370,498],[430,488],[468,440],[470,346],[492,312],[536,304]],14,.026]
  ],
  discs:[['#8d6f55',597,95,42,.05],['#f4b61a',692,454,20,.05],['#f4b61a',1113,390,29,.05],['#f4b61a',606,520,16,.05],['#f4b61a',1141,250,11,.05],['#f4b61a',560,235,12,.05],['#d99b1d',38,461,12,.05]],
  rings:[['#b9b87c',253,212,91,3],['#c4c28c',617,350,81,4],['#8fa39d',470,217,27,3],['#dcae10',905,330,187,7],['#a9b3a6',178,270,53,4],['#a9b3a6',278,350,79,5],['#3b3a34',403,275,54,5],['#7f6d58',38,461,27,3]]
 },
 red:{
  bands:[
   [RE,[[94,150],[360,150]],7,.03],[RE,[[122,152],[152,178],[338,178],[362,186],[366,204],[340,212]],9,.026],
   ['#c4142c',[[92,118],[500,119],[504,126]],4,.026],
   [RE,mapped(adr,[[462,345],[540,360],[620,430],[700,470],[780,475],[870,440],[960,370],[1060,320],[1150,335],[1240,400],[1320,460],[1400,470],[1510,470],[1490,560],[1470,600],[1490,680],[1530,700]]),6,.036],
   ['#d9243a',[[540,258],[590,272],[628,320],[636,380],[618,440],[574,490],[520,510],[462,508]],6,.034],['#f2eee6',[[540,264],[586,279],[620,325],[628,380],[611,436],[569,482],[518,502],[464,501]],3,.036],
   [RE,[[95,458],[116,492],[404,498]],7,.034],['#eceae2',[[56,446],[102,458],[124,489],[186,497]],6,.032],['#eceae2',[[196,503],[226,513],[330,513],[346,488],[408,486]],5,.032],
   [RE,[[49,170],[50,450]],3,.02],[RE,[[88,268],[73,300],[74,340],[88,370]],8,.03],
   ['#c4142c',[[74,476],[48,510],[52,560],[84,590],[258,592],...mapped(adr,[[240,1100],[330,1060],[420,1025],[500,1030],[590,950],[650,895],[705,885]])],15,.022],
   ['#c4142c',mapped(adr,[[570,915],[660,985],[760,1040],[1400,1040]]),15,.022],['#c4142c',mapped(adr,[[500,1030],[580,1080],[960,1090],[1030,1050],[1140,935]]),15,.022]
  ],
  steps:[['#d5122c',[258,148],[362,148],[408,205],[482,205]],['#d5122c',[540,202],[644,202],[702,263],[818,263]],['#d5122c',[573,391],[402,391],[338,462],[295,462]]],
  discs:[['#a49b98',50,137,40,.05],['#e9e6dc',503,150,37,.045]],
  rings:[['#b02033',50,137,41,3],['#c01c30',...adr(1498,1022),58,5]]
 },
 blue:{
  bands:[
   [BL,[[0,78],[514,86],[516,476],[0,504]],9,.04],[BL,[[570,124],[590,200],[594,290],[570,380],[512,462]],7,.05],
   [BL,[[316,283],[700,289],[590,492]],6,.055],[BL,[[516,170],[664,176]],6,.05],
   [BL,[[516,88],[600,92],[606,72],[622,50],[652,48],[672,64],[680,92],[700,112],[830,108],[1000,116],[1098,106],[1102,138],[1190,136],[1224,160]],9,.036],
   [BL,[[520,466],[552,466],[556,490],[600,496],[640,506],[760,500],[1010,520],[1060,452],[1150,440],[1224,470]],9,.036],
   ['#c9c8c0',[[585,416],[735,406]],20,.03],['#d6d3cc',[[945,348],[1016,424]],9,.05],['#d6d3cc',[[1030,350],[938,432]],9,.054],['#d6d3cc',[[740,336],[768,424],[808,470]],9,.05],['#cfe2e4',[[826,340],[776,410]],8,.052],['#d6d3cc',[[986,190],[986,232]],8,.05],['#d6d3cc',[[818,168],[926,168]],5,.03],['#d6d3cc',[[846,130],[904,122]],9,.05]
  ],
  discs:[[BL,700,289,17,.075],[BL,665,176,11,.07],[BL,577,505,17,.06],[BL,768,424,20,.07],[BL,1067,167,11,.06]],
  rings:[['#cfcdc0',240,283,78,9],['#c3c4ba',240,283,150,13],['#c6c1b3',483,172,48,5],['#cfc3b6',640,78,32,4],['#bdb9b2',740,178,63,5],['#8f8b86',1095,235,66,6]]
 },
 white:{
  bands:[
   ['#8d9396',mapped(wh,[[85,525],[365,530],[420,555],[500,530],[720,545],[790,520],[860,500],[930,530],[1010,590],[1110,590],[1190,545],[1270,560],[1340,605],[1420,610],[1500,575],[1600,550],[1810,548],[1832,580],[1840,710],[1870,730],[1970,735],[1985,760],[1985,1130],[1620,1150],[1230,1140],[1130,1085],[1000,1055],[860,1070],[850,1130],[85,1135],[85,525]]),7,.036],
   ['#e9e9e2',mapped(wh,[[180,600],[260,640],[330,660],[420,650],[520,640],[640,660],[700,700]]),8,.026],['#e9e9e2',mapped(wh,[[1040,640],[1080,720],[1160,740],[1230,700],[1300,720]]),8,.026],
   ['#3d6db3',mapped(wh,[[430,920],[470,870],[560,848],[650,860],[720,890]]),7,.034],['#d9a92b',mapped(wh,[[130,830],[190,836],[232,880],[240,950]]),7,.034],['#3d6db3',mapped(wh,[[112,846],[180,852],[216,892],[222,960]]),6,.034],
   ['#d7899a',mapped(wh,[[850,800],[900,790],[950,820],[960,880]]),9,.034],['#e9e9e2',mapped(wh,[[260,1000],[380,1040],[520,1030],[640,970],[760,960]]),9,.026],['#e9e9e2',mapped(wh,[[330,1080],[480,1096],[640,1080],[800,1040]]),7,.026]
  ],
  discs:[],rings:[['#9ba1a3',...wh(150,540),43,3]]
 }
}
// 「Tap to watch!」の円盤 [x,y,半径,縁の色]
export const taps={
 red:[[975,770],[1158,670],[1335,765]].map(p=>[...adr(...p),50]),
 blue:[[788,302,54],[887,364,51],[987,306,54],[1090,372,54]],
 white:[[1330,845],[1500,945],[1675,845],[1840,942]].map(p=>[...wh(...p),52])
}
export function murals(g){
 const latin='"Avenir Next","Poppins","Century Gothic","Helvetica Neue",sans-serif',kana='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
 const path=(p,close)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()}
 const soft=(p,close)=>{
  const n=p.length;g.beginPath()
  if(close){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.moveTo(...m(p[n-1],p[0]));for(let i=0;i<n;i++)g.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));g.closePath()}
  else{g.moveTo(...p[0]);for(let i=1;i<n-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[n-1])}
 }
 const area=(c,p,s,w=1.4,smooth)=>{(smooth?soft:path)(p,1);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
 const line=(c,p,w=1.4,smooth=1)=>{(smooth?soft:path)(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const disc=(c,x,y,r,s,w=1.4,q=r)=>{g.beginPath();g.ellipse(x,y,r,q,0,0,7);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
 const rect=(c,x,y,w,h,s,lw=1.2)=>{if(c){g.fillStyle=c;g.fillRect(x,y,w,h)}if(s){g.strokeStyle=s;g.lineWidth=lw;g.strokeRect(x,y,w,h)}}
 const within=(shape,draw)=>{g.save();shape();g.clip();draw();g.restore()}
 const rings=(c,x,y,r,step=4,w=.8,r0=step,q=1)=>{g.strokeStyle=c;g.lineWidth=w;for(let i=r0;i<r;i+=step){g.beginPath();for(let k=0;k<=30;k++){const a=k*.2094,d=i*(1+.03*Math.sin(a*3+i*.3));g[k?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d*q)}g.stroke()}}
 // 面に沿う刻線
 const flow=(c,x0,y0,x1,y1,step,f,w=.7)=>{g.strokeStyle=c;g.lineWidth=w;for(let y=y0;y<y1;y+=step){g.beginPath();for(let x=x0;x<=x1;x+=14)g[x>x0?'lineTo':'moveTo'](x,y+f(x,y));g.stroke()}}
 const pipe=(p,w,base,dark,light,n=4)=>{line(dark,p,w+3);line(base,p,w);for(let i=1;i<n;i++){g.save();g.translate(0,(i/n-.5)*w);line(i%2?light:dark,p,.9);g.restore()}}
 const words=(rows,x,y,size,c,max,align='left')=>{g.fillStyle=c;g.textAlign=align;rows.forEach(([t,ja,b],i)=>{g.font=`${b?700:600} ${size}px ${ja?kana:latin}`;g.fillText(t,x,y+i*size*1.24,max)});g.textAlign='left'}
 const facade=(x,y,w,h,cols,rows,wall,glass,ink='#5a4a42')=>{rect(wall,x,y,w,h,ink);const a=w/cols,b=h/rows;for(let j=0;j<rows;j++){line(ink,[[x,y+j*b],[x+w,y+j*b]],.8,0);for(let i=0;i<cols;i++)rect(glass,x+i*a+a*.2,y+j*b+b*.22,a*.6,b*.58,ink,.7)}}
 const puff=(x,y,s,c,ink)=>{for(let i=0;i<9;i++){const a=i*2.4,r=(9+(i*5)%7)*s;const px=x+Math.cos(a)*20*s*(1+i%3*.45),py=y+Math.sin(a)*8*s;disc(c,px,py,r,ink,.9);g.beginPath();g.arc(px,py,r*.55,a,a+4);g.stroke()}}
 const ridge=(p,y,c,ink)=>{area(c,[[p[0][0],y],...p,[p.at(-1)[0],y]],ink,1);p.forEach(([a,b],i)=>{if(i&&i<p.length-1&&b<p[i-1][1]&&b<p[i+1][1])for(let k=1;k<6;k++)line(ink,[[a,b],[a+(k-3)*7,b+(y-b)*(.3+k*.09)]],.7,0)})}
 const tree=(x,y,r,h,c,ink)=>{pipe([[x,y],[x+3,y+h*.5],[x-3,y+h]],r*.28,c,ink,'#d6dcd6',3);disc(c,x,y,r,ink,1,r*.72);for(let i=0;i<18;i++){const a=i*2.4,d=r*.85*Math.sqrt(i/18);disc(null,x+Math.cos(a)*d,y+Math.sin(a)*d*.68,r*.14,ink,.6)}}
 // 肖像は、髪・服・眼鏡の有無だけを写した線画。似顔の精度は持たない。
 const person=(x,y,s,{hair='#2b2422',skin='#cbb091',coat='#4a4340',long,glasses,cap,beard,collar,child})=>{
  g.save();g.translate(x,y);g.scale(s,s);const ink='#2a211d'
  area(coat,[[-26,44],[-23,26],[-8,18],[8,18],[23,26],[26,44]],ink,1)
  if(long)area(hair,[[-14,-14],[-4,-23],[8,-22],[15,-12],[18,24],[8,28],[-10,28],[-18,22]],ink,.8,1)
  rect(skin,-4.5,8,9,13,null);area(skin,[[-10,-10],[0,-16],[10,-10],[10,4],[5,13],[-5,13],[-10,4]],ink,1,1)
  if(beard)area(hair,[[-9,2],[-4,5],[4,5],[9,2],[7,13],[0,17],[-7,13]],null,1,1)
  if(cap){area(coat,[[-12,-10],[-10,-20],[0,-24],[10,-20],[12,-10]],ink,1);line(ink,[[-15,-9],[15,-9]],2.4,0)}
  else area(hair,[[-11,-3],[-13,-14],[-3,-23],[9,-20],[12,-10],[10,-4],[6,-12],[-4,-13]],null,1,1)
  line(ink,[[-7,-3.4],[-2.5,-3.6]],1.1,0);line(ink,[[2.5,-3.6],[7,-3.4]],1.1,0);disc(ink,-4.6,-.6,1.1);disc(ink,4.6,-.6,1.1)
  if(glasses){disc(null,-4.8,-.5,3.8,ink,1);disc(null,4.8,-.5,3.8,ink,1);line(ink,[[-1,-.8],[1,-.8]],1,0)}
  line(ink,[[0,-1],[1.3,4],[-.6,4.6]],.8,0);line(ink,[[-3.2,8.4],[0,9.2],[3.2,8.4]],1.1)
  if(collar)area('#ded6c8',[[-8,18],[0,25],[8,18],[10,24],[0,34],[-10,24]],ink,.8);g.restore()
 }
 const label=(x,y,w,rows,size=6.6,c='#e4cf95')=>{rect(c,x,y,w,rows.length*size*1.24+5,'#8c7a4d',.5);words(rows,x+3,y+size+1,size,'#2d261a',w-6)}
 const tap=(x,y,r,ring,glow)=>{
  disc('#171717',x+3,y+3,r+1);disc(ring,x,y,r,'#33302e',2);rings('#00000055',x,y,r,3,.7,r*.78);disc(glow[0],x,y,r*.76,'#2a2624',1.5);rings('#0000003a',x,y,r*.74,4,.7,8)
  const q=g.createRadialGradient(x,y,2,x,y,r*.38);q.addColorStop(0,glow[1]);q.addColorStop(.45,glow[1]);q.addColorStop(.62,'#ffffff');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.beginPath();g.arc(x,y,r*.4,0,7);g.fill()
  for(let j=0;j<4;j++)for(let i=0;i<7-j%2;i++)disc('#1e1a18',x-9+i*3+(j%2)*1.5,y+r*.42+j*2.7,.9)
  const around=(t,from,to,size,font)=>{g.font=`600 ${size}px ${font}`;g.fillStyle=glow[2];g.textAlign='center';[...t].forEach((k,i)=>{const a=from+(to-from)*(i/(t.length-1));g.save();g.translate(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52);g.rotate(a+Math.PI/2);g.fillText(k,0,0);g.restore()});g.textAlign='left'}
  around('Tap to watch!',-1.15,.62,5.6,latin);around('タップして視聴!',2.55,4.3,5.4,kana)
 }
 const row=(name,draw)=>{
  const [r,w]=panels[name];g.save();g.beginPath();g.rect(0,r*ROW,w*200*K,612*K);g.clip();g.translate(0,r*ROW);g.scale(K,K);g.lineCap='round';g.lineJoin='round';draw(w*200);g.restore()
 }
 const outline=(name,i=0,smooth)=>()=>{const p=relief[name].bands[i][1];(smooth?soft:path)(p,1)}

 row('yellow',W=>{
  const ink='#57402f'
  const sky=g.createLinearGradient(0,0,0,130);sky.addColorStop(0,'#cfa888');sky.addColorStop(1,'#a3856d');rect(sky,0,0,W,140);rect('#6d4b32',0,130,W,482)
  ridge([[60,70],[105,56],[150,22],[196,60],[238,20],[290,84],[330,104]],120,'#b98f70',ink);ridge([[330,104],[360,78],[385,96],[420,68],[470,104]],120,'#a7826a',ink)
  ridge([[470,112],[520,60],[560,40],[610,50],[680,30],[750,44],[812,74]],124,'#8d705d',ink);ridge([[800,96],[840,64],[890,40],[940,70],[990,36],[1040,56],[1110,24],[1170,60],[1220,44]],124,'#9a7a65',ink)
  disc('#a5846a',726,72,28,ink);rings(ink,726,72,28,5);disc('#8f6e57',692,74,20,ink);tree(26,66,40,90,'#8a7a6c',ink)
  for(let i=0;i<7;i++)rect(i%2?'#7d5a3d':'#5b3e2a',0,180+i*42,44,40,'#3d2a1d')
  area('#d8ab1a',[[1010,94],[1220,84],[1220,150],[1120,142],[1060,112]],'#8a6a10');flow('#46301f',0,536,W,612,7,(x,y)=>6*Math.sin(x*.012+y*.4))
  for(const [x,y,r]of [[95,560,38],[290,556,30],[510,582,26],[980,572,42],[1130,560,46]]){disc('#7a573a',x,y,r,'#3d2a1d');rings('#3d2a1d',x,y,r,5)}
  // 内側の庭
  within(outline('yellow'),()=>{
   rect('#4f6a78',0,60,W,480);flow('#2c4452',0,120,W,530,6,(x,y)=>9*Math.sin(x*.011+y*.05));flow('#8aa7ad',0,123,W,530,18,(x,y)=>9*Math.sin(x*.011+y*.05))
   for(let i=0;i<7;i++)rect(i%2?'#90a6a4':'#40596a',44,136+i*13,116,8,'#2c3e48',.6)
   area('#c9b44a',[[110,210],[190,230],[230,330],[200,400],[260,430],[290,470],[200,470],[130,440],[90,400],[100,320]],null,1,1)
   pipe([[60,470],[150,436],[240,448],[340,470],[430,462],[500,440],[540,470]],40,'#7e9ea6','#314b57','#c3d4d2',9);pipe([[600,506],[680,470],[760,490],[850,500]],30,'#7e9ea6','#314b57','#c3d4d2',7)
   tree(76,296,40,150,'#5d7c8c','#26404d');tree(118,330,22,70,'#5d7c8c','#26404d');tree(120,462,30,54,'#4d6a78','#22363f')
   area('#6c94c4',[[140,392],[156,366],[180,362],[204,388],[196,402]],'#3a567c')
   for(const [x,y,r]of [[180,335,24],[240,250,30]]){disc('#8aa3a5',x,y,r,'#35505c');rings('#35505c',x,y,r,4)}
   for(const [a,b,c,d]of [[352,412,456,412],[484,452,680,452],[548,122,548,230],[700,206,700,318],[486,250,486,440]])pipe([[a,b],[(a+c)/2,(b+d)/2],[c,d]],13,'#9cbcc4','#2f4854','#dbe7e5',3)
   pipe([[640,260],[640,190],[670,160],[704,178],[708,260]],12,'#8fa9a8','#2f4854','#d6e2dd',4);pipe([[720,390],[700,440],[760,466],[820,470]],10,'#8b6f4d','#3f2f20','#c7a878',3)
   for(let i=0;i<9;i++)line('#d1a93a',[[490+i*3,160+i*9],[530+i*3,190+i*6],[545,220]],2)
   for(let i=0;i<18;i++)disc(i%3?'#c7b48e':'#8f7350',364+(i*17)%52,336+(i*11)%46,6,'#4b3a28',.8)
   disc('#c9c98a',253,212,92,'#6d6a43',2);rings('#7c7a4c',253,212,92,5,.9)
   for(const [x,y]of [[206,160],[196,178],[212,182],[190,198],[214,200]]){disc('#2f8d63',x,y,9,'#17442f');disc('#d2553b',x,y,3.4)}
   disc('#56704e',246,236,20,'#2b3a28');area('#2f8b45',[[224,192],[236,176],[262,178],[270,192],[256,200],[236,200]],'#1a4c26',1,1);line('#4b3a28',[[246,200],[246,220]],3)
   for(const [x,y]of [[282,144],[280,178],[282,206],[314,178]])disc('#a9c7ae',x,y,9,'#4b6650',1,5);line('#d5cf98',[[281,146],[281,206]],2,0);line('#d5cf98',[[314,184],[314,244]],2,0);line('#b98c1f',[[242,270],[262,268],[278,250],[280,236]],5)
   for(const [x,y,r,t]of [[178,270,52,262],[278,350,78,332]]){
    disc('#8fae9c',x,y,r,'#2f4a40',2);within(()=>{g.beginPath();g.arc(x,y,r,0,7)},()=>{
     for(let i=0;i<7;i++)disc('#c5d5c4',x-r*.5+i*r*.17,y-r*.62+(i%2)*6,r*.13);rect('#1f9b78',x-r,t+12,r*2,r*2);flow('#5fd0a8',x-r,t+20,x+r,y+r,9,a=>2*Math.sin(a*.1),.6)
     area('#8d8a72',[[x-r*.6,t+12],[x-r*.1,t-r*.35],[x+r*.05,t-r*.35],[x+r*.62,t+12]],'#4d4a3b');for(let i=0;i<8;i++)line('#4d4a3b',[[x,t-r*.3],[x-r*.5+i*r*.14,t+10]],.7,0);area('#c5b67e',[[x-r*.5,y+r],[x,y+r*.72],[x+r*.8,y+r*.4],[x+r,y+r]],null,1,1)
     for(let i=0;i<(r>60?5:14);i++)r>60?area('#d8522f',[[x-50+i*9,y+18+(i*13)%30],[x-40+i*9,y+12+(i*13)%30],[x-30+i*9,y+20+(i*13)%30],[x-42+i*9,y+25+(i*13)%30]],'#7b2917',.7,1):disc('#d2563c',x-18+(i*11)%40,y+22+(i*7)%16,5,'#7b2917',.6)
    })
   }
   area('#b3ac92',[[262,330],[298,262],[304,244],[322,244],[326,266],[344,328]],'#4d4a3b');for(let i=0;i<9;i++)line('#5b5745',[[312,250],[268+i*9,328]],.8,0)
   disc('#23231d',403,275,50);rings('#5d5b48',403,275,50,5);disc('#4c7a52',403,277,24,'#1f2e1f');line('#36b04c',[[372,254],[392,246],[416,256]],6);line('#e4b420',[[403,275],[398,298]],2.4,0)
   disc('#9db3ac',470,217,27,'#38525c');rings('#38525c',470,217,26,4.4);disc('#8ca6a8',523,278,18,'#38525c');rings('#38525c',523,278,17,4)
   disc('#d2c493',327,432,30,'#5c4c30');disc('#7a4f36',327,432,17,'#40281a');rings('#c59c78',327,432,17,4);line('#c99a30',[[352,440],[430,466]],2,0);for(let i=0;i<6;i++)line('#c99a30',[[385,466],[385+13*Math.cos(i*1.05),466+13*Math.sin(i*1.05)]],1.5,0)
   disc('#d8d6a0',617,350,82,'#77764a',2);rings('#99976a',617,350,82,5,1);line('#a19b5e',[[617,270],[617,350]],5,0);disc('#c9ab4d',617,350,5);line('#b9b58a',[[619,432],[619,502]],3,0)
   within(()=>{g.beginPath();g.arc(905,330,187,0,7)},()=>{
    rect('#64786c',715,140,380,380);for(const [x,y,r]of [[850,190,74],[985,290,86],[770,390,44],[960,190,40],[870,300,60]]){disc('#74897a',x,y,r,'#3a4c43');rings('#33443b',x,y,r,5)}
    pipe([[930,170],[900,230],[930,290],[960,360],[940,430]],46,'#a9b79c','#4a5b4e','#d1d8bc',8);puff(990,220,.8,'#a9b79c','#46584b');disc('#c9cf9f',945,378,24,'#5f6a4a')
    for(let i=0;i<4;i++){const p=[[820,187],[783,220],[838,235],[795,272]][i];disc('#cfd6a0',...p,8,'#59603c');if(i)line('#d6dbc0',[[[820,187],[783,220],[838,235]][i-1],p],2,0)}
    rect('#cfcf8a',745,346,123,6,'#6b6b3c');rect('#cfcf8a',780,270,38,6,'#6b6b3c');area('#c9cc8c',[[756,346],[772,330],[784,346]],'#6b6b3c');line('#a9c4c0',[[738,308],[770,334]],3,0)
    g.font=`800 25px ${latin}`;g.fillStyle='#dcae10';g.save();g.translate(846,324);g.rotate(Math.PI/2);g.textAlign='center';g.fillText('ME',0,0,42);g.fillText('OO',0,30,42);g.restore();g.textAlign='left'
    rect('#c5cc97',810,417,198,12,'#5c6440');area('#9db4ae',[[820,500],[850,452],[905,438],[960,452],[1000,500]],'#3c5049');for(let i=0;i<15;i++)line('#3c5049',[[905,520],[826+i*12,458-Math.sin(i*.21)*16]],1,0)
   })
   disc('#5f7f92',1140,250,64,'#22343f');rings('#a9c0c8',1140,250,64,7,1);for(let i=0;i<6;i++)rect('#6f7f78',1070+i*18,420-i%3*16,16,80,'#33423c');pipe([[1100,390],[1086,430],[1092,500]],14,'#7e9ea6','#314b57','#c3d4d2',3)
  })
  disc('#3a2a12',45,134,34);for(let i=0;i<70;i++){const a=i*2.4,r=27*Math.sqrt(i/70);disc(['#4b4f8a','#7b6f9e','#2d3468','#b6b2cc'][i%4],45+Math.cos(a)*r,134+Math.sin(a)*r,2.6)}
 })

 row('red',W=>{
  const ink='#5b4039',sky=g.createLinearGradient(0,0,0,190);sky.addColorStop(0,'#d8c3ab');sky.addColorStop(1,'#a88f80');rect(sky,0,0,W,260);rect('#6a4b40',0,250,W,362)
  for(let k=0;k<4;k++)line('#937463',[[640+k*40,96+k*9],[760,70+k*9],[900,100+k*10],[1080,60+k*9],[1240,80+k*9]],1.2)
  puff(228,58,1.5,'#b98f7e',ink);puff(446,68,1.5,'#b9a093',ink);puff(560,50,1.2,'#c0a596',ink);puff(1000,38,1,'#b88a78',ink);puff(330,30,1,'#c3a797',ink)
  facade(720,70,70,34,6,2,'#b99c89','#6b5047');for(let i=0;i<8;i++)line(ink,[[346,140],[346+Math.cos(-2.6+i*.3)*30,96+Math.sin(-2.6+i*.3)*30]],1.3,0);line(ink,[[346,98],[346,160]],4,0)
  ridge([[1080,150],[1130,70],[1165,52],[1200,110],[1240,150]],250,'#b06045',ink);tree(...adr(1550,350),42,110,'#c98a72',ink);ridge(mapped(adr,[[1440,700],[1500,520],[1540,470],[1590,640],[1605,720]]),440,'#8d4a3a',ink)
  // 左の岩と谷
  area('#4b4a46',[[0,250],[34,212],[50,246],[60,310],[46,360],[58,420],[34,470],[0,480]],ink,1,1);for(let i=0;i<9;i++)line('#7b746a',[[4+i*4,260+i*9],[16+i*3,330],[8+i*4,440]],.8)
  for(let i=0;i<9;i++){disc('#54685c',24+(i*23)%60,232+(i*31)%70,15,'#26322c');rings('#26322c',24+(i*23)%60,232+(i*31)%70,14,4)}
  area('#d8d4c4',[[92,126],[500,126],[620,190],[818,262],[818,330],[640,330],[600,500],[90,500],[60,440],[60,300]],null)
  flow('#b2ab99',70,140,640,500,9,(x,y)=>4*Math.sin(x*.02+y))
  for(let i=0;i<10;i++){disc('#6f8478',130+i*13,170+(i*17)%40,13,'#33443c');rings('#33443c',130+i*13,170+(i*17)%40,12,4)}
  disc('#e6e2d2',118,302,60,ink,1.6,40);disc(null,118,292,46,ink,1,22);for(let i=0;i<4;i++)line(ink,[[62,318+i*8],[180,318+i*8]],1)
  area('#cf8d62',[[92,440],[110,412],[202,408],[216,434]],ink);facade(98,436,114,52,6,2,'#d7ad8b','#6a4a3c');area('#d9cfba',[[90,392],[136,340],[178,364],[176,406],[98,414]],ink);facade(96,382,74,28,5,1,'#cdbfa6','#5f5147')
  facade(392,136,78,62,4,3,'#e5ddcb','#7d8c90');facade(362,226,62,70,4,3,'#c9a57e','#6f4c38');rect('#c0703f',418,252,30,56,ink);rect('#d6d0be',474,186,68,144,ink);for(let i=0;i<9;i++)line('#9b9482',[[480+i*7,190],[480+i*7,326]],1,0)
  for(const x of [224,250])rect('#dedac9',x,152,13,338,ink);for(let i=0;i<20;i++)line(ink,[[238,160+i*16],[250,160+i*16]],1,0);rect('#ece8d8',220,268,112,9,ink);rect('#e3dfce',205,334,170,16,ink)
  pipe([[84,164],[160,226],[230,296],[262,320]],22,'#e6e1cf',ink,'#bfb8a4',5);pipe([[228,232],[270,246],[300,280],[350,288],[396,276]],15,'#ece8da',ink,'#bdb7a5',4);disc(null,262,330,70,'#d9d4c4',14);disc(null,262,330,79,ink,1.2);disc(null,262,330,61,ink,1.2);disc(null,264,324,48,RE,10)
  pipe([[340,316],[390,300],[424,256],[470,252],[520,268],[566,296],[604,340],[604,400],[568,452]],22,'#a6a29c','#4a4440','#d6d2ca',6)
  area(RE,[[252,232],[302,190],[330,190],[330,270],[322,270],[322,232]],null);disc('#3c3c44',307,214,13,'#e8e4d8',2)
  rect('#cbc3b0',370,330,200,62,ink);for(let i=0;i<24;i++)line('#a89f8b',[[376+i*8,334],[376+i*8,390]],.8,0);rect('#ece6d6',388,394,176,88,ink);rect('#3d3a38',394,432,14,50,ink);facade(424,408,112,50,4,1,'#e7e2d3','#8a8478');for(let i=0;i<9;i++)rect('#b39a78',430+i*11,440,7,13,ink,.6)
  for(let i=0;i<14;i++)area(['#eef0e8','#5aa7c2','#e4c14a','#3e7d9b','#f3f1e6'][i%5],[[560+i*9,230+(i*13)%40],[588+i*9,236+(i*17)%46],[570+i*10,262+(i*13)%44]],'#4c6470',.7)
  for(let i=0;i<4;i++)line(['#c4142c','#f2eee6'][i%2],[[520,368+i*8],[600,360+i*7],[720,330+i*6]],3)
  // 右の台地と街
  area('#9d8f84',mapped(adr,[[560,500],[800,520],[960,470],[1400,480],[1470,600],[1470,860],[1240,940],[960,960],[760,890],[640,800]]),ink,2);flow('#7c6d63',610,240,1160,500,8,(x,y)=>5*Math.sin(x*.015+y*.1))
  facade(...adr(905,545),58,86,3,4,'#b9705a','#4f3a35');facade(...adr(1020,565),60,120,4,6,'#8d4f45','#2c2220');facade(...adr(1235,560),32,180,2,8,'#7a3a35','#d9b78c');facade(...adr(790,810),60,84,3,3,'#a9604d','#3b2c28');facade(...adr(930,850),86,62,5,3,'#c9b199','#5a463d')
  for(const [x,y,w]of [[985,560,16],[1205,640,14],[1440,650,20]]){const [a,b]=adr(x,y);rect('#b0151f',a,b,w,150,ink)}
  {const [x,y]=adr(1065,405);rect('#cfc6a4',x,y,113,80,ink);within(()=>{g.beginPath();g.rect(x,y,113,80)},()=>person(x+76,y+46,1.15,{cap:1,coat:'#6d6a50',glasses:1}));label(x-46,y+18,74,[['Miško Plavi'],['ミシュコ・プラヴィ',1],['Serbian musician,'],['composer and arranger'],['セルビアの音楽家、',1],['作曲家、編曲家',1]],5.8)}
  {const [x,y]=adr(1280,485);rect('#a99a76',x,y,104,94,ink);rect(null,x+8,y+8,88,78,ink);within(()=>{g.beginPath();g.rect(x,y,104,94)},()=>person(x+68,y+52,1.25,{coat:'#4c4a3c',hair:'#6d675e'}));label(x-26,y+22,72,[['Dragan Stojković Pixi'],['ドラガン・ストイコビッチ・ピクシ',1],['Serbian football player,'],['selector and manager'],['セルビアのサッカー選手、',1],['セレクター、マネージャー',1]],5.6)}
  {const [x,y]=adr(720,575);g.save();g.translate(x,y);g.rotate(-.07);rect('#d9cfb2',0,0,95,98,ink);within(()=>{g.beginPath();g.rect(0,0,95,98)},()=>person(58,56,1.4,{long:1,coat:'#8d2430'}));label(-36,24,62,[['Milica Mandić'],['ミリツァ・マンディッチ',1],['Serbian taekwondo'],['athlete'],['セルビアの',1],['テコンドー選手',1]],5.6);g.restore()}
  {const [x,y]=adr(1140,870);rect('#c4b79b',x,y,92,56,ink);flow('#8d7f66',x+4,y+6,x+88,y+52,5,()=>0)}
  flow('#4b3329',300,540,W,612,7,(x,y)=>7*Math.sin(x*.011+y*.3));for(const [x,y,r]of [[486,590,30],[1190,470,34],[640,570,24],[1200,330,40]]){disc('#9a6a4c',x,y,r,'#4b3329');rings('#4b3329',x,y,r,4)}
  facade(80,500,110,64,8,2,'#a85a33','#4b2418');ridge([[700,585],[760,560],[830,540],[930,585]],600,'#b98d5d','#4b3329')
  // 車輪
  {const [x,y]=adr(1498,1022);disc('#2a2322',x,y,56);rings('#a79a92',x,y,52,6,1.6);disc('#d9d2c7',x,y,9)}
  for(const [x,y,r]of taps.red)tap(x,y,r,'#5b4238',['#77594d','#e2422a','#e9e2d6'])
 })

 row('blue',W=>{
  const ink='#42403c',sky=g.createLinearGradient(0,0,0,120);sky.addColorStop(0,'#d9a98f');sky.addColorStop(1,'#b8988a');rect('#b28a78',0,0,W,612);rect(sky,0,0,W,130)
  for(let i=0;i<5;i++){g.beginPath();g.arc(330,150,150-i*16,Math.PI,0);g.strokeStyle=['#c59a86','#5a66b4','#caa590','#d8b7a3','#a07d6e'][i];g.lineWidth=13;g.stroke();g.beginPath();g.arc(330,150,157-i*16,Math.PI,0);g.strokeStyle='#6e5247';g.lineWidth=1;g.stroke()}
  disc('#a98472',348,48,20,'#6e5247');for(const [x,y,r]of [[505,68,10],[30,50,34],[697,108,10],[640,78,32]]){disc('#c39d88',x,y,r,'#6e5247',2);rings('#6e5247',x,y,r,6)}
  facade(840,36,240,70,12,2,'#c49f8b','#a17d6c','#7d5f52');for(let i=0;i<26;i++)line('#7d5f52',[[706+i*7,34+i*1.5],[706+i*7,46+i*1.5]],3,0);facade(1090,30,150,74,7,3,'#bd9683','#94705f','#7d5f52')
  line('#7d5f52',[[505,68],[556,22],[556,68]],3,0);line('#7d5f52',[[540,24],[586,30]],5,0);flow('#8b6555',0,500,W,612,8,(x,y)=>10*Math.sin(x*.008+y*.2)+x*.02)
  area('#1b2747',[[60,520],[240,560],[420,530],[486,480],[470,530],[380,580],[230,590],[110,566]],null,1,1)
  const inner=()=>{const p=relief.blue.bands;path([[0,78],[514,86],...p[4][1],...p[5][1].slice().reverse(),[516,476],[0,504]],1)}
  within(inner,()=>{
   rect('#8f9a96',0,60,W,470);flow('#566461',0,80,W,520,5,(x,y)=>7*Math.sin(x*.009+y*.03),.7);for(let i=0;i<44;i++)line('#6d746f',[[528+i*16,120],[526+i*16,500]],.9,0)
   for(let i=0;i<6;i++)pipe([[0,120+i*66],[60,100+i*66],[110,130+i*66],[90,180+i*66]],20,'#b9c1b6','#4b5753','#dfe4d8',5)
   pipe([[10,250],[60,140],[150,96],[260,90],[380,120],[440,200],[430,330]],34,'#aeb6aa','#414c49','#d7dcd0',6);disc('#b9bfb2',240,283,164,ink,2);disc('#66716d',240,283,137,ink,1.5)
   for(let i=0;i<16;i++){const a=i*.393;line(i%3?'#a7b1ab':'#5e93b2',[[240+Math.cos(a)*88,283+Math.sin(a)*88],[240+Math.cos(a+.1)*137,283+Math.sin(a+.1)*137]],9,0);line('#39423f',[[240+Math.cos(a)*88,283+Math.sin(a)*88],[240+Math.cos(a+.1)*137,283+Math.sin(a+.1)*137]],1,0)}
   disc('#cfcdc0',240,283,88,ink,2);disc('#b9ae96',240,283,66,ink,1.5);rings('#8f866f',240,283,64,4,.6)
   pipe([[310,250],[420,236],[520,236],[640,250],[760,270]],44,'#9aa9b4','#4b5a66','#d2dbe0',9);pipe([[330,330],[460,350],[600,330],[700,350]],32,'#9aa9b4','#4b5a66','#d2dbe0',7)
   for(let i=0;i<9;i++)facade(362+(i*37)%104,312+(i*23)%74,24,54,2,5,['#d2b45a','#c98e4e','#b7693f','#d9c37a'][i%4],'#5d3d22','#4a3320');rect('#4a7fc4',472,304,26,30,'#223a5e');rect('#c83c3c',479,310,12,14);disc(null,176,136,13,'#b33a3a',5)
   disc('#c6c1b3',483,172,53,ink,2);disc('#a9a594',483,172,42,ink);rings('#7f7b69',483,172,41,3.4)
   disc('#9aa09a',700,289,44,ink);rings('#5a605c',700,289,44,6);area('#c4d6d8',[[560,120],[640,140],[676,190],[590,210]],ink);rect('#5fb3cf',655,108,16,20,ink)
   for(let i=0;i<7;i++)rect(['#7fa0aa','#adb5ad','#8d948f'][i%3],1006+i*22,150,14,350,ink,.8);for(const x of [896,908,920])rect('#8fb0b8',x,120,8,60,ink,.8)
   disc('#bdb9b2',740,178,70,ink,2);disc('#5f7683',740,178,57,ink);rings('#41545f',740,178,56,4);within(()=>{g.beginPath();g.arc(740,178,57,0,7)},()=>person(752,194,1.25,{long:1,hair:'#6a5543',coat:'#2f2b2b'}))
   rect('#d0ccc3',812,170,116,82,ink,2);rect('#a6a093',818,176,104,70,ink);within(()=>{g.beginPath();g.rect(818,176,104,70)},()=>person(880,212,1.2,{long:1,hair:'#b99c74',glasses:1,coat:'#6a5a50'}))
   rect('#c9c4ba',930,128,118,92,ink,2);rect('#a59f93',936,134,106,80,ink);within(()=>{g.beginPath();g.rect(936,134,106,80)},()=>person(1002,176,1.35,{long:1,coat:'#cfc6b8',collar:1}))
   disc('#6b6864',1095,235,72,ink,2);disc('#57534f',1095,235,60,ink);rings('#3d3a37',1095,235,58,4);within(()=>{g.beginPath();g.arc(1095,235,59,0,7)},()=>person(1098,244,1.35,{beard:1,glasses:1,coat:'#3c3a35'}))
   label(682,166,46,[['Aleksandra Barać'],['アレクサンドラ・バラッチ',1],['Serbian medical'],['scientist'],['セルビアの医学者',1]],5.4);label(800,208,56,[['Magdalena Đorđević'],['マグダレナ・ジョルジェビッチ',1],['Serbian physicist'],['セルビアの物理学者',1]],5.8);label(926,166,58,[['Mirjana Rajlić-Stojanović'],['ミルヤナ・ラジリッチ',1],['ストヤノビッチ',1],['Serbian Biochemical'],['scientist'],['セルビアの生化学者',1]],5.6);label(1026,240,54,[['Oskar Marko',0,1],['オスカー・マルコ',1],['Serbian IT scientist'],['セルビアのIT科学者',1]],6)
   pipe([[590,416],[740,406]],30,'#b9b8b0',ink,'#e2e0d8',3);disc('#5b5a56',592,416,6);disc('#5b5a56',730,407,6);for(let i=0;i<12;i++)rect('#33312f',880+i*9,462,5,34);area('#cfe2e4',[[700,440],[716,432],[714,456],[702,458]],ink)
  })
  for(const [x,y,r]of taps.blue)tap(x,y,r,'#c0bab0',['#5d5752','#1c62e0','#e4e9f2'])
 })

 row('white',W=>{
  const ink='#7d8184';rect('#b7b9ba',0,0,W,612)
  for(let j=0;j<8;j++)flow(j%2?'#8f9396':'#a5a9ab',0,8+j*14,W,20+j*14,6,(x)=>14*Math.sin(x*.008+j*.9)+8*Math.sin(x*.021+j))
  for(const [x,y,r]of [[180,60,40],[470,46,54],[760,70,44],[1010,40,56],[1290,60,46]]){disc('#c3c5c6',x,y,r,ink);rings(ink,x,y,r,5)}
  puff(330,54,1.2,'#c9cbcc',ink);puff(900,60,1.1,'#c9cbcc',ink);flow('#8f9396',0,530,W,612,6,(x,y)=>9*Math.sin(x*.01+y*.1))
  within(outline('white'),()=>{
   rect('#c2d2c8',0,100,W,440);flow('#9ab0a6',0,110,W,530,9,(x,y)=>12*Math.sin(x*.009+y*.02));for(let i=0;i<10;i++)area(['#d3e0d7','#b2c8be','#dde6de'][i%3],[[40+i*130,180+(i*53)%160],[120+i*130,150+(i*37)%180],[170+i*128,230+(i*41)%170],[90+i*130,290+(i*47)%160]],'#7ea394',1.2,1)
   const at=(x,y)=>wh(x,y)
   // 遊び場の石畳、斜面、滑走路の等高線
   const quadGrid=(p,n,m,c)=>{area(c,p,ink,1.6);const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let i=1;i<n;i++)line(ink,[L(p[0],p[1],i/n),L(p[3],p[2],i/n)],.9,0);for(let i=1;i<m;i++)line(ink,[L(p[0],p[3],i/m),L(p[1],p[2],i/m)],.9,0)}
   quadGrid(mapped(at,[[350,800],[620,690],[850,800],[600,930]]),8,7,'#e3ebe2');quadGrid(mapped(at,[[640,640],[800,590],[900,640],[740,700]]),5,3,'#d2e2d8')
   for(let i=0;i<9;i++)line(i%2?'#f1f4ee':ink,mapped(at,[[95,880+i*9],[230,900+i*8],[340,1010+i*9],[230,1090+i*4],[110,1080+i*5]]),2.4)
   for(let i=0;i<8;i++)line(i%2?'#eef3ec':ink,mapped(at,[[300,1100-i*9],[520,1110-i*10],[760,1010-i*9],[900,960-i*7]]),2.2)
   for(let i=0;i<9;i++)line(i%2?'#eef3ec':ink,mapped(at,[[900+i*9,570],[960+i*9,650],[930+i*10,740],[1040+i*9,800],[1120+i*8,900]]),2.2)
   for(let i=0;i<7;i++)line(i%2?'#dfe9e0':ink,mapped(at,[[1240+i*10,620],[1290+i*10,700],[1400+i*8,640],[1480+i*8,590]]),2)
   for(let i=0;i<6;i++)area('#eef1ea',mapped(at,[[640+i*26,1060+i*4],[664+i*26,1050+i*4],[676+i*26,1072+i*4],[652+i*26,1082+i*4]]),ink,1)
   for(const [x,y]of [[330,600],[420,580],[520,590],[760,610]]){const [a,b]=at(x,y);rect('#e9ede6',a-14,b-5,28,10,ink);line(ink,[[a-10,b+5],[a-10,b+13]],1.6,0);line(ink,[[a+10,b+5],[a+10,b+13]],1.6,0)}
   {const [x,y]=at(260,725);area('#e8ebe2',[[x-58,y],[x,y-34],[x+58,y],[x,y+34]],ink,1.6);area('#8fb9ad',[[x-38,y],[x,y-22],[x+38,y],[x,y+22]],ink);for(const [a,b]of [[-46,24],[46,24],[-46,-24],[46,-24]])disc('#d3dcd2',x+a,y+b,9,ink)}
   {const [x,y]=at(540,740);tree(x,y-30,46,96,'#5f9479','#2c5443')}{const [x,y]=at(720,760);tree(x,y,26,60,'#79ab8c','#2c5443')}{const [x,y]=at(1060,700);tree(x,y,30,64,'#79ab8c','#2c5443')}
   pipe(mapped(at,[[840,900],[900,860],[960,850],[1000,890]]),26,'#dfa0ac','#7d525c','#f1cfd4',4);pipe(mapped(at,[[90,1000],[180,980],[300,1010],[420,1000]]),20,'#dfe6dd',ink,'#f4f6f0',4)
   for(const p of [[620,1000],[700,1030],[780,1000]]){const [x,y]=at(...p);disc('#e3e8de',x,y,17,ink);rings(ink,x,y,16,5)}
   {const [x,y]=at(150,540);disc('#f0f1ea',x,y,42,ink);for(let i=0;i<12;i++)line(ink,[[x+Math.cos(i*.5236)*32,y+Math.sin(i*.5236)*32],[x+Math.cos(i*.5236)*38,y+Math.sin(i*.5236)*38]],2,0);line('#33383b',[[x,y],[x+15,y-20]],3,0);line('#33383b',[[x,y],[x-8,y+16]],3,0)}
   const kid=(x0,y0,x1,y1,o,rows,lx,ly,lw)=>{const [a,b]=at(x0,y0),[c,d]=at(x1,y1);rect('#e9ebe5',a-4,b-4,c-a+8,d-b+8,ink,2);rect('#c3d3cb',a,b,c-a,d-b,ink);within(()=>{g.beginPath();g.rect(a,b,c-a,d-b)},()=>person((a+c)/2,(b+d)/2+2,(d-b)/62,o));label(a+lx,b+ly,lw,rows,6.4,'#f0f2ec')}
   kid(1620,575,1812,700,{long:1,hair:'#8a6a48',coat:'#d8899a'},[['Ana Milenković'],['アナ・ミレンコビッチ',1],['5 years old'],['5歳',1]],-38,48,68)
   {const [x,y]=at(1510,710);disc('#e9ebe5',x,y,62,ink,2);disc('#c3d3cb',x,y,54,ink);within(()=>{g.beginPath();g.arc(x,y,54,0,7)},()=>person(x,y+6,1.35,{hair:'#5b4530',coat:'#4f7fae'}));label(x-72,y+22,82,[['Viktor Lav Veličković'],['ヴィクトル・ラヴ・ヴェリチコビッチ',1],['11 years old'],['11歳',1]],6.2,'#f0f2ec')}
   kid(1175,945,1385,1090,{hair:'#7a5a3a',coat:'#c9a23a'},[['Ernest Kon'],['エルネスト・コン',1],['6 years old'],['6歳',1]],-40,50,62)
   {const [a,b]=at(1785,735),[c,d]=at(1960,860);rect('#dfe5de',a,b,c-a,d-b,ink,2);for(let i=1;i<6;i++)line(ink,[[a+(c-a)*i/6,b],[a+(c-a)*i/6,d]],1,0);for(let i=1;i<4;i++)line(ink,[[a,b+(d-b)*i/4],[c,b+(d-b)*i/4]],1,0)}
  })
  for(const [x,y,r]of taps.white)tap(x,y,r,'#d3d7d2',['#a9bfb4','#59b48e','#3e4b46'])
 })
}

// ---- 一階の飲食の壁の線画 ----
// 実物は作家の手描き。人物・顔・手書きの文は写さず、描かれた範囲、題材（枝、町並み、石蹴り、流れる線）と線の密度だけを合わせた別の線。
const INK='#1d1a19'
const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const trace=(g,p,w)=>{
 g.strokeStyle=INK;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...p[0])
 for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)
 g.lineTo(...p.at(-1));g.stroke()
}
// 根元から先へ細る枝。左右の輪郭を描き、途中から小枝を出す。小枝には葉が互い違いに付く。
const twig=(g,rnd,x,y,a,len,leaf,inside,w=1.1)=>{
 const p=[[x,y]],n=Math.max(3,Math.round(len/11));let bend=(rnd()-.5)*.5
 for(let i=0;i<n;i++){bend+=(rnd()-.5)*.5;a+=bend*.45;x+=Math.cos(a)*len/n;y+=Math.sin(a)*len/n;if(!inside(x,y))break;p.push([x,y])
  if(rnd()<leaf){const t=a+(i%2?1:-1)*(.5+rnd()*.6),l=5+rnd()*7,q=[x+Math.cos(t)*l,y+Math.sin(t)*l],m=[x+Math.cos(t+.55)*l*.6,y+Math.sin(t+.55)*l*.6],o=[x+Math.cos(t-.55)*l*.6,y+Math.sin(t-.55)*l*.6];trace(g,[[x,y],m,q],.9);trace(g,[q,o,[x,y]],.9)}
 }
 if(p.length>1)trace(g,p,w);return p
}
const limb=(g,rnd,x,y,a,len,wide,inside,{shoots=9,reach=.5,leaf=.7,curl=.3}={})=>{
 const n=9,C=[[x,y,a]];let bend=(rnd()-.5)*.2
 for(let i=0;i<n;i++){bend+=(rnd()-.5)*curl;a+=bend*.5;x+=Math.cos(a)*len/n;y+=Math.sin(a)*len/n;C.push([x,y,a])}
 const side=k=>C.map(([u,v,t],i)=>{const r=wide*Math.pow(1-i/(n+.6),.8)+.6;return [u-Math.sin(t)*r*k,v+Math.cos(t)*r*k]})
 trace(g,side(1),1.5);trace(g,side(-1),1.5)
 if(wide>5)for(const k of [-.35,.3])trace(g,side(k).slice(0,6),.9)
 for(let i=0;i<shoots;i++){const [u,v,t]=C[2+Math.floor((n-2)*(i+rnd())/shoots)]??C[n];twig(g,rnd,u,v,t+(i%2?1:-1)*(.45+rnd()*.7),len*reach*(.55+rnd()*.7),leaf,inside)}
 return C
}
const house=(g,rnd,x,y,w,h,rows=2)=>{
 const j=()=>(rnd()-.5)*2.2
 trace(g,[[x,y],[x+j(),y-h/2],[x+j(),y-h]],1.4);trace(g,[[x+w,y],[x+w+j(),y-h/2],[x+w+j(),y-h]],1.4);trace(g,[[x-3,y-h],[x+w/2,y-h-w*.32-3*rnd()],[x+w+3,y-h]],1.4);trace(g,[[x,y-h],[x+w/2,y-h+j()],[x+w,y-h]],1.2)
 const n=Math.max(1,Math.round(w/11))
 for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const a=x+(i+.3)*w/n,b=y-h+(r+.28)*h/rows,q=w/n*.42,t=h/rows*.45;trace(g,[[a,b],[a+q,b+j()*.4],[a+q,b+t],[a+j()*.4,b+t],[a,b]],1)}
}
export const sketches={
 // 西の壁。左右の幹と張り出す枝、小屋、縄梯子、吊り縄
 forest(g,w,h){
  const rnd=dice(19),inside=(x,y)=>x>6&&x<w-6&&y>6&&y<h*.92
  // 二本の幹
  for(const [x,y,a,l,k]of [[.45,.66,-1.72,.56,17],[.93,.70,-1.75,.50,13]])limb(g,rnd,w*x,h*y,a,h*l,k,inside,{shoots:12,reach:.26,curl:.14})
  for(const [x,y,a,l,k]of [[.40,.37,-2.75,.40,8],[.385,.27,-2.45,.34,6],[.39,.30,-.62,.36,8],[.42,.47,2.86,.42,8],[.415,.45,-.12,.36,7],[.86,.34,-2.6,.30,6],[.885,.47,3.3,.34,6],[.91,.58,-.4,.10,5],[.37,.20,-2.0,.22,5],[.375,.21,-.8,.28,5]])limb(g,rnd,w*x,h*y,a,w*l,k,inside,{shoots:15,reach:.42})
  // 小屋
  const X=w*.60,Y=h*.47,W=w*.17,H=h*.17
  trace(g,[[X,Y],[X,Y-H]],1.6);trace(g,[[X+W,Y],[X+W,Y-H]],1.6);trace(g,[[X-12,Y-H+4],[X+W*.45,Y-H*1.75],[X+W*.5,Y-H*1.78]],1.6);trace(g,[[X+W*.5,Y-H*1.78],[X+W+14,Y-H+4]],1.6);trace(g,[[X-10,Y],[X+W/2,Y+3],[X+W+12,Y]],1.6)
  for(let i=1;i<7;i++)trace(g,[[X,Y-H*i/7],[X+W/2,Y-H*i/7+2],[X+W,Y-H*i/7]],.9)
  for(const q of [[.28,.18,.28,.70],[.28,.70,.74,.70],[.74,.70,.74,.18],[.74,.18,.28,.18]])trace(g,[[X+W*q[0],Y-H*q[1]],[X+W*q[2],Y-H*q[3]]],1.4)
  for(let i=0;i<9;i++)trace(g,[[X+W*.30+i*5,Y-H*.68],[X+W*.30+i*5+rnd()*5,Y-H*.45],[X+W*.30+i*5,Y-H*.20]],.9)
  // 床下の柱と垂れる蔓
  for(const x of [.61,.68,.77])for(const d of [0,7])trace(g,[[w*x+d,h*.47],[w*x+d+(rnd()-.5)*5,h*.58],[w*x+d,h*.70]],1.3)
  for(let i=0;i<20;i++)twig(g,rnd,w*(.58+.36*rnd()),h*(.47+.04*rnd()),1.57+(rnd()-.5)*.3,h*(.10+.14*rnd()),.35,inside,.9)
  // 縄梯子と吊り縄
  const P=t=>[w*(.50-.17*t),h*(.55+.30*t)]
  for(const d of [0,24])trace(g,[0,.25,.5,.75,1].map(t=>{const [x,y]=P(t);return [x+d+(rnd()-.5)*4,y]}),1.5)
  for(let i=0;i<17;i++){const [x,y]=P(i/16);trace(g,[[x,y],[x+12,y+2],[x+24,y]],1.2)}
  for(const [x,a,b]of [[.13,.46,.62],[.21,.44,.80],[.28,.44,.78]])trace(g,[[w*x,h*a],[w*x+(rnd()-.5)*5,h*(a+b)/2],[w*x+(rnd()-.5)*6,h*b]],1.4)
  trace(g,[[w*.19,h*.80],[w*.245,h*.805],[w*.30,h*.785]],1.8)
  // 足元の石と草
  for(let i=0;i<40;i++){const x=w*(.02+.44*rnd()),y=h*(.83+.06*rnd()),q=8+rnd()*22;trace(g,[[x,y],[x+q*.2,y-q*.3],[x+q*.8,y-q*.28],[x+q,y]],1.1)}
  for(let i=0;i<26;i++)twig(g,rnd,w*(.42+.24*rnd()),h*(.82+.15*rnd()),-1.57+(rnd()-.5)*1.8,h*(.05+.05*rnd()),.5,()=>true,1)
 },
 // 奥の壁。斜めに伸びる太い幹と、横へ広がる梢。同色の扉の割れ目も線で入れる。
 tree(g,w,h){
  const rnd=dice(7),inside=(x,y)=>x>5&&x<w-5&&y>5&&y<h*.56
  for(const [x,y,a,l,k]of [[.40,.50,-2.35,.40,9],[.46,.48,-1.95,.34,10],[.52,.48,-1.5,.36,10],[.58,.49,-1.05,.36,9],[.62,.51,-.62,.38,8],[.38,.47,-2.85,.36,6],[.64,.46,-.22,.34,6],[.30,.30,-2.95,.26,4],[.68,.26,-.18,.28,4],[.34,.20,-2.6,.28,4],[.62,.17,-.5,.28,4],[.26,.40,3.0,.24,4]])limb(g,rnd,w*x,h*y,a,w*l,k,inside,{shoots:17,reach:.46})
  // 幹の裾は指のように分かれて垂れる
  for(let i=0;i<9;i++){const x=w*(.38+i*.032),d=(i-4)*7;for(const k of [0,8])trace(g,[[x+k,h*.45],[x+k+(rnd()-.5)*12,h*.50],[x+k+d*.5,h*.555],[x+d+k*.3,h*(.61+.03*rnd())]],1.4)}
  for(const q of [[.318,.97,.318,.546],[.318,.546,.66,.546],[.66,.546,.66,.97]])trace(g,[[w*q[0],h*q[1]],[w*q[2],h*q[3]]],1.3)
  const low=(x,y)=>x>4&&x<w*.62&&y>h*.72&&y<h-4
  for(const [x,a,l]of [[.03,-.35,.30],[.10,-.6,.30],[.22,-.75,.30],[.34,-.9,.24]])limb(g,rnd,w*x,h*.96,a,w*l,3,low,{shoots:12,reach:.42})
 },
 // 酒の台の北の壁。細い枝が降りかかる。
 bough(g,w,h){
  const rnd=dice(41),inside=(x,y)=>x>5&&x<w-5&&y>5&&y<h*.74
  for(const [x,y,a,l,k]of [[.58,.50,-1.75,.80,9],[.62,.46,-1.15,.58,7],[.54,.44,-2.35,.60,7],[.66,.34,-.6,.40,5],[.50,.30,-2.75,.46,5],[.60,.24,-1.3,.34,4],[.52,.20,-2.2,.38,4]])limb(g,rnd,w*x,h*y,a,w*l,k,inside,{shoots:15,reach:.44,leaf:.4})
  for(let i=0;i<26;i++)twig(g,rnd,w*(.08+.84*rnd()),h*(.34+.14*rnd()),1.57+(rnd()-.5)*.5,h*(.10+.14*rnd()),.15,inside,.9)
  const foot=(x,y)=>x>4&&x<w-4&&y>h*.62&&y<h-3
  for(const [x,a]of [[.46,-1.5],[.52,-1.1],[.40,-2.0]])limb(g,rnd,w*x,h*.98,a,w*.36,4,foot,{shoots:7,reach:.5,leaf:.2})
 },
 // 奥の壁の石蹴り。升と数字だけを読める形で残し、周りの手書き文は濃淡に留める。
 hop(g,w,h){
  const rnd=dice(3),sq=(x,y,a,b,t)=>{trace(g,[[x,y],[x+a/2,y+rnd()*2],[x+a,y]],1.6);trace(g,[[x+a,y],[x+a+rnd()*2,y+b/2],[x+a,y+b]],1.6);trace(g,[[x+a,y+b],[x+a/2,y+b+rnd()*2],[x,y+b]],1.6);trace(g,[[x,y+b],[x-rnd()*2,y+b/2],[x,y]],1.6)
   g.fillStyle=INK;g.font='400 24px "Bradley Hand","Comic Sans MS","Segoe Print",cursive';g.textAlign='center';g.fillText(t,x+a/2,y+b/2+9)}
  const c=w/2,u=44
  sq(c-u/2,h-u-16,u,u,'1');sq(c-u/2,h-2*u-16,u,u,'2');sq(c-u*1.12,h-3*u-16,u*1.12,u,'3');sq(c,h-3*u-16,u*1.12,u,'4');sq(c-u/2,h-4*u-16,u,u,'5');sq(c-u*1.12,h-5*u-16,u*1.12,u,'6');sq(c,h-5*u-16,u*1.12,u,'7')
  g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.arc(c,h-5*u-16,u*1.12,Math.PI,Math.PI*2);g.stroke()
  g.globalAlpha=.55
  for(let k=0;k<3;k++)for(let a=3.3;a<6.1;a+=.10+.05*rnd()){const q=u*1.12+14+k*12,x=c+Math.cos(a)*q,y=h-5*u-16+Math.sin(a)*q;trace(g,[[x-3,y+2],[x,y-3*rnd()],[x+3,y+2]],1)}
  for(const [x,y,n]of [[8,150,5],[w-60,148,5],[8,206,8],[w-62,236,7]])for(let i=0;i<n;i++)for(let a=0;a<44+12*rnd();a+=5+4*rnd())trace(g,[[x+a,y+i*9],[x+a+2,y+i*9-3-2*rnd()],[x+a+4,y+i*9]],.9)
  g.globalAlpha=1
 },
 // 東の壁。流れる線の下に連なる町並みと塔
 town(g,w,h){
  const rnd=dice(27)
  for(let i=0;i<7;i++){const y=h*(.05+.05*i),p=[];for(let x=.10;x<=1;x+=.09)p.push([w*x,y+Math.sin(x*9+i*1.3)*h*.05+h*.05*(1-x)]);trace(g,p,1.3)}
  for(let r=0;r<5;r++){let x=w*(.36+.02*r);const y=h*(.42+.075*r);while(x<w*.99){const a=16+rnd()*22,b=20+rnd()*24;house(g,rnd,x,y+(rnd()-.5)*10,Math.min(a,w*.995-x),b,2);x+=a+rnd()*7}}
  const X=w*.70,Y=h*.44
  for(const [a,b,c]of [[13,0,.16],[10,.16,.27],[7,.27,.35]]){trace(g,[[X-a,Y-h*b],[X-a,Y-h*c]],1.5);trace(g,[[X+a,Y-h*b],[X+a,Y-h*c]],1.5);trace(g,[[X-a-3,Y-h*c],[X,Y-h*c-2],[X+a+3,Y-h*c]],1.5)}
  trace(g,[[X-7,Y-h*.35],[X-4,Y-h*.40],[X,Y-h*.43]],1.4);trace(g,[[X,Y-h*.43],[X+4,Y-h*.40],[X+7,Y-h*.35]],1.4)
  // 左へほどける渦と巻き毛のような線
  for(let i=0;i<58;i++){const t=i/58,a=1.9+t*2.9,q=h*(.40+.10*rnd()),x=w*.24+Math.cos(a)*q*1.1,y=h*.50+Math.sin(a)*q,r=7+rnd()*11,p=[];for(let k=0;k<9;k++)p.push([x+Math.cos(k*.8+i)*r*(1-k*.08),y+Math.sin(k*.8+i)*r*(1-k*.08)]);trace(g,p,1.2)}
  for(let i=0;i<9;i++)trace(g,[[w*(.30+.02*i),h*(.20+.03*i)],[w*(.36+.03*i),h*(.34+.02*i)],[w*(.42+.05*i),h*(.70-.01*i)],[w*(.62+.04*i),h*(.76+.015*rnd())]].map(([x,y])=>[Math.min(w-4,x),y]),1.2)
  for(let i=0;i<12;i++){const x=w*(.55+.035*i);trace(g,[[x,h*.74],[x+20,h*(.80+.06*rnd())],[x+46,h*.75]].map(([a,b])=>[Math.min(w-4,a),b]),1.2)}
 },
 // 窪みの南の壁。二段の町並みと、その下の流れ
 river(g,w,h){
  const rnd=dice(5)
  for(let i=0;i<4;i++)trace(g,[0,.25,.5,.75,1].map(t=>[w*t,h*(.05+.06*i+.05*Math.sin(t*5+i))]),1.3)
  for(const y of [.40,.60]){let x=3;while(x<w-14){const a=13+rnd()*15;house(g,rnd,x,h*y,Math.min(a,w-4-x),13+rnd()*13,1);x+=a+3}trace(g,[[2,h*y+3],[w/2,h*y+5],[w-2,h*y+2]],1.4)}
  for(let i=0;i<16;i++)trace(g,[[w*(.02+.05*i),h*(.64+.02*rnd())],[w*(.10+.05*i),h*(.78+.1*rnd())],[w*(.30+.04*i),h*(.90-.05*rnd())],[w*Math.min(.98,.40+.06*i),h*(.68+.03*rnd())]],1.2)
 }
}
