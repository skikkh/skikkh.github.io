// 4店の掲示と看板。会期写真で判読できた文字と、配色・図柄の並びだけを描き起こす。写真は使わない。
// 読めない文は行の長さと濃淡で残し、人物・キャラクター・絵画の写しは描かない。
const TAU=Math.PI*2
const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',kr='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif'
const mincho='"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif',latin='Arial,Helvetica,sans-serif',hand='"Comic Sans MS","Chalkboard SE","Marker Felt",cursive'
export const SHEET=2048
export function canvasPen(g){
  const path=(p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
  return {
    cell(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);fn();g.restore()},
    rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)},
    oval(c,x,y,a,b=a,r=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()},
    ring(c,t,x,y,a,b=a){g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.stroke()},
    poly(c,p){g.fillStyle=c;path(p);g.closePath();g.fill()},
    line(c,t,p){g.strokeStyle=c;g.lineWidth=t;g.lineCap=g.lineJoin='round';path(p);g.stroke()},
    text(t,x,y,size,color,{w=9999,font=jp,weight=700,align='center',outline=0,turn=0}={}){
      g.save();g.translate(x,y);if(turn)g.rotate(turn)
      g.font=weight+' '+size+'px '+font;g.textAlign=align;g.textBaseline='middle'
      if(outline){g.strokeStyle=color;g.lineWidth=outline;g.lineJoin='round';g.strokeText(t,0,0,w)}
      else{g.fillStyle=color;g.fillText(t,0,0,w)}
      g.restore()
    },
  }
}
export function drawSheet(pen){
  const {rect,oval,ring,poly,line,text}=pen,areas={},cells=[]
  const cell=(name,w,h,fn)=>cells.push([name,w,h,fn])
  // 読めない行。長さと濃さだけを残す。
  function lines(c,x,y,w,n,step,t=3){for(let i=0;i<n;i++)rect(c,x,y+i*step,w*(.62+.38*Math.abs(Math.sin(i*2.7+x))),t)}
  const bits=(n,fn)=>{for(let i=0;i<n;i++)fn(i,Math.sin(i*12.9898)*43758.5453%1,Math.sin(i*78.233)*12543.123%1)}
  function chicken(x,y,r,dark){
    oval('#f3ece2',x,y,r,r*.94);oval(dark?'#7c1d14':'#b4531c',x,y,r*.84,r*.77)
    bits(17,(i,a,b)=>{oval(dark?['#9d2417','#c0392a','#7e160f'][i%3]:['#d77a2b','#ec9d43','#b9561f'][i%3],x+a*r*.62,y+b*r*.56,r*.21,r*.17,a*3);oval(dark?'#e0664b':'#f7c274',x+a*r*.62-r*.05,y+b*r*.56-r*.06,r*.06,r*.04,a)})
  }
  function bowl(x,y,r,i){
    oval('#1b1614',x,y,r,r*.78);oval(['#d9a24a','#caa15d','#b8752e','#e3c37e'][i%4],x,y,r*.86,r*.64)
    for(let k=-3;k<4;k++)line('#fbf2dc',r*.09,[[x-r*.55,y+k*r*.13],[x-r*.1,y+k*r*.13+r*.07*Math.sin(k*2+i)],[x+r*.5,y+k*r*.12]])
    const t=['#8c4a26','#d98a35','#e9b45c','#6a3a22','#e58f3e','#f2d38c','#a3602f','#dd7c2c'][i%8]
    oval(t,x-r*.14,y-r*.1,r*.46,r*.32,.3);oval('#f6d9a4',x-r*.2,y-r*.17,r*.17,r*.09,.3)
    bits(9,(k,a,b)=>oval(k%2?'#5d9a3a':'#8fbf55',x+r*.34+a*r*.17,y+r*.17+b*r*.13,r*.055,r*.04))
  }
  function glass(x,y,w,h,c,top){
    poly('#dfe8ea',[[x-w*.5,y-h*.5],[x+w*.5,y-h*.5],[x+w*.37,y+h*.5],[x-w*.37,y+h*.5]])
    poly(c,[[x-w*.44,y-h*.32],[x+w*.44,y-h*.32],[x+w*.33,y+h*.46],[x-w*.33,y+h*.46]])
    oval(top,x,y-h*.34,w*.46,h*.09);poly('#ffffff66',[[x-w*.36,y-h*.28],[x-w*.24,y-h*.28],[x-w*.2,y+h*.4],[x-w*.28,y+h*.4]])
  }
  const title=(t,x,y,s,w,turn=-.05,c='#fdfcf6')=>{text(t,x+2,y+3,s,'#22181388',{font:hand,w,turn});text(t,x,y,s,c,{font:hand,w,turn})}
  // ── インドカレーの店の窓。左からビールとサモサ、店名、ナン、右にチャイ、ラッシー。
  cell('beer',214,480,(w,h)=>{
    rect('#17110f',0,0,w,h);oval('#c4642c',112,64,104,52,.16);oval('#e08a45',98,52,60,26,.2);oval('#f0b071',84,46,26,10,.2)
    poly('#7a4a22',[[24,212],[44,212],[48,262],[62,296],[62,410],[8,410],[8,296],[20,262]]);rect('#e8c04a',9,322,52,46);rect('#2c1a12',9,296,52,10)
    poly('#eab53b',[[86,196],[190,204],[172,372],[98,366]]);poly('#f7dc84',[[96,206],[116,208],[118,356],[104,354]]);poly('#fbf6e6',[[84,166],[194,174],[190,212],[86,204]])
    poly('#d9a453',[[70,470],[122,372],[158,468]]);poly('#bb7f35',[[122,372],[186,392],[204,466],[158,468]]);poly('#ecc98a',[[96,440],[122,392],[134,440]])
    title('Tandoori',108,26,27,170);title('Chicken',118,52,27,150);title('Draft',96,166,31,110);title('Beer',146,194,31,110)
    title('Indian',62,316,24,96);title('Beer',52,342,24,90);title('Samosa',62,456,28,120)
  })
  cell('naan',214,480,(w,h)=>{
    rect('#1a1713',0,0,w,h);oval('#c53a2c',150,24,17,15);oval('#3e6b35',182,48,17,14);oval('#efe3cd',112,170,112,58,-.08);oval('#e9c176',116,162,96,45,-.08)
    bits(20,(i,a,b)=>oval(i%3?'#c98b3d':'#f7e3b0',116+a*84,162+b*34,7,4.5,a));poly('#f3d98d',[[34,54],[78,66],[70,132],[44,140]]);poly('#e2b04e',[[8,40],[82,34],[80,70],[14,76]])
    oval('#f2ede2',104,336,112,70);oval('#c8552a',106,332,98,58);bits(18,(i,a,b)=>oval(i%2?'#e98d4c':'#a93d1d',106+a*74,332+b*38,13,8,a*2));line('#f8e0bd',4,[[54,322],[92,304],[140,316],[164,342]])
    rect('#38444a',0,392,w,88);bits(8,(i,a,b)=>oval('#b3261d',150+i*9,466+a*8,8,8));title('Cheese',142,48,31,118);title('naan',164,78,31,90);title('Seafood butter',102,418,25,190);title('masala curry',98,446,25,176)
  })
  cell('lassi',214,480,(w,h)=>{
    rect('#38b5c4',0,0,w,h);title('Lassi',72,32,44,134,-.03);title('Shake',142,76,42,132,-.03)
    bits(6,(i,a,b)=>oval(['#d8202c','#7c3a9c','#f0b322'][i%3],158+i%3*18,112+(i>2)*18,10,9))
    glass(64,170,104,120,'#eda63a','#f6c667');glass(158,232,96,150,'#e8b9b6','#a8202c');glass(64,322,98,150,'#e8ead9','#f4f3e6');glass(158,392,94,152,'#eccfc7','#b3202a')
    oval('#33231b',44,440,34,26);oval('#c4a184',44,438,20,14);title('Mango lassi',62,234,17,104);title('Strawberry',156,322,17,92);title('Plain',62,404,17,60)
  })
  cell('chai',214,250,(w,h)=>{rect('#a5763f',0,0,w,h);bits(9,(i,a,b)=>rect('#8d6031',0,i*29,w,3));glass(48,176,70,150,'#cfa36a','#e7cfa1');glass(154,186,84,130,'#d9cfb4','#f5efe0');for(let i=0;i<4;i++)oval('#fbf6e8',154,122-i*13,32-i*7,11);title('Masala Chai',104,26,32,196);title('Soft Serve',118,58,29,164);title('Ice Cream',134,87,29,140)})
  cell('shopname',210,210,(w,h)=>{
    rect('#dfeaf0',0,0,w,h)
    for(let i=0;i<24;i++){const a=i*TAU/24,r=i%2?64:73;poly('#5b2a1b',[[105+34*Math.cos(a-.09),86+34*Math.sin(a-.09)],[105+r*Math.cos(a),86+r*Math.sin(a)],[105+34*Math.cos(a+.09),86+34*Math.sin(a+.09)]]);oval('#5b2a1b',105+r*Math.cos(a),86+r*Math.sin(a),3.4)}
    ring('#5b2a1b',5,105,86,46);ring('#5b2a1b',2.5,105,86,37);for(let i=0;i<8;i++)ring('#7b3f28',3,105+22*Math.cos(i*TAU/8),86+22*Math.sin(i*TAU/8),9);oval('#5b2a1b',105,86,10);oval('#dfeaf0',105,86,5)
    text('インドカレーの店',105,188,23,'#2b211d',{w:190,weight:800})
  })
  cell('hours',120,84,(w,h)=>{rect('#f4f2ee',0,0,w,h);text('営業時間',60,16,15,'#2c2928');text('9:00〜21:00',60,42,21,'#2c2928',{w:108,font:latin});lines('#c0433c',16,64,88,1,1,6)})
  cell('wifi',64,84,(w,h)=>{rect('#1f6fbd',0,0,w,h);for(let i=1;i<4;i++)line('#f3f8fc',5,Array.from({length:9},(_,k)=>{const a=-2.36+k*.196;return [32+i*9*Math.cos(a),46+i*9*Math.sin(a)]}));oval('#f3f8fc',32,46,4.5);rect('#dbe9f5',10,60,44,7);rect('#dbe9f5',16,71,32,5)})
  cell('menu',330,210,(w,h)=>{
    rect('#ecebe7',0,0,w,h);for(const s of [0,1]){const X=10+s*160;rect(s?'#faf8f4':'#9ec6cb',X,10,150,190);rect('#554b47',X+45,17,60,8)
      for(let j=0;j<4;j++)for(let i=0;i<(s?2:3);i++){const u=X+(s?39+i*72:27+i*48),v=48+j*42;if(s)rect('#efe4d2',u-32,v-17,64,34);oval(['#b54a24','#d9883a','#8c5a2f','#c93f2a'][(i+j*2+s)%4],u,v,s?25:19,13);oval('#efc476',u-5,v-3,8,5)}}
  })
  cell('low',300,176,(w,h)=>{rect('#c98b3e',0,0,w,h);oval('#f2e6cb',70,92,66,58);oval('#dba34a',70,90,54,45);oval('#f1efe6',214,92,78,66);oval('#b8301f',214,92,65,54);bits(12,(i,a,b)=>oval(i%2?'#dd6b3e':'#8d1f14',214+a*46,92+b*36,12,8,a));bits(10,(i,a,b)=>oval('#6fa04a',142+a*16,40+i*12,9,5,a))})
  // ── カレー店の壁の額と掛け布。絵柄は色と配置だけを取る。
  cell('lotus',330,186,(w,h)=>{
    for(let i=0;i<19;i++)rect(['#0e1c3f','#14305f','#1d4a83','#2a6b9d','#1a3d74','#101f47'][Math.min(5,Math.floor(i/3.2))],0,i*10,w,10)
    bits(26,(i,a,b)=>oval(['#1f5a78','#174a5e','#2b7a86','#3e2c78'][i%4],165+a*160,128+b*42,30,8,a*.2));bits(30,(i,a,b)=>oval('#79b8dc66',165+a*160,46+b*44,4,2.5))
    for(let i=-3;i<4;i++)poly(i%2?'#f3a9bd':'#f7cfd4',[[206,126],[206+i*17-9,94+Math.abs(i)*9],[206+i*23,68+Math.abs(i)*17],[206+i*17+9,94+Math.abs(i)*9]]);oval('#f5cf67',206,112,9,6)
    rect('#0a1330',109,0,2,h);rect('#0a1330',219,0,2,h)
  })
  cell('chilli',150,150,(w,h)=>{rect('#1d1a1f',0,0,w,h);for(let i=0;i<5;i++)line('#c8241b',9,[[28+i*8,44+i*5],[34+i*9,84+i*3],[56+i*8,122-i*5]]);oval('#e8842b',92,74,29,25);oval('#f6b354',88,69,15,12);oval('#a81d18',124,56,11);bits(12,(i,a,b)=>oval('#4c8a3a',104+a*30,108+b*22,8,4,a*2))})
  cell('spice',150,150,(w,h)=>{rect('#2f2c31',0,0,w,h);for(let i=0;i<5;i++){line('#b89a75',6,[[74,132],[34+i*21,62]]);oval(['#e9a51f','#d8571c','#c93a20','#9a5a2e','#6e9440'][i],32+i*21,48+Math.abs(i-2)*7,15,13)}bits(16,(i,a,b)=>oval(i%2?'#4f8a36':'#8db454',75+a*46,112+b*22,9,4,a*3))})
  cell('small',76,104,(w,h)=>{rect('#3b211d',0,0,w,h);bits(9,(i,a,b)=>oval(['#b9523a','#e4c7a0','#7d2b24'][i%3],38+a*24,52+b*36,11,8,a*2))})
  cell('cloth',240,300,(w,h)=>{rect('#b98a72',0,0,w,h);bits(64,(i,a,b)=>oval(['#d9a98c66','#8c4a4488','#e7c9a966','#5d4b5e77','#c9704e77'][i%5],120+a*122,150+b*150,38,22,a*3));rect('#2a2020',0,0,w,9);rect('#2a2020',0,h-9,w,9)})
  // ── ソウル Live！
  const spread=(t,x,y,s,c,glow,w,o)=>{for(const [k,a]of [[.30,'16'],[.21,'24'],[.13,'40']])text(t,x,y,s,glow+a,{font:kr,weight:900,w,outline:s*k});text(t,x,y,s,c,{font:kr,weight:900,w,outline:o})}
  cell('seoul',780,250,(w,h)=>{spread('서울 라이브!',390,88,136,'#7ef3ff','#00aef0',700,5.5);for(const [k,a]of [[15,'20'],[9,'44']])text('SEOUL LIVE !',390,206,62,'#ff2f92'+a,{font:latin,weight:400,w:450,outline:k});text('SEOUL LIVE !',390,206,62,'#ff8cc4',{font:latin,weight:400,w:450,outline:2.6})})
  cell('hello',640,150,()=>spread('안녕하세요~!',320,76,112,'#fff04a','#ffd800',600,5))
  cell('gangnam',300,220,(w,h)=>{
    for(const [t,c]of [[17,'#10d98526'],[10,'#10d98555'],[4,'#8dffcb']])line(c,t,[[12,12],[288,12],[288,206],[12,206],[12,12]])
    for(const [k,a]of [[12,'#28c8ff30'],[3.2,'#9beaff']])text('강남역',150,56,62,a,{font:kr,weight:800,w:200,outline:k})
    text('Gangnam Stn',150,113,37,'#f7ffff',{font:latin,weight:700,w:250});text('100m',88,164,42,'#f7ffff',{font:latin,weight:700,w:120})
    poly('#ff3b3b',[[160,153],[236,153],[236,142],[272,164],[236,186],[236,175],[160,175]])
  })
  cell('cheers',250,56,()=>{for(const [k,a]of [[11,'#ff4a2a40'],[2.6,'#ff9a7a']])text('짠 - 짠 - 짠',125,28,33,a,{font:kr,weight:800,w:225,outline:k})})
  function pill(name,w,c,glow,no,t,left){cell(name,w,92,(W,h)=>{
    const a=left?46:14,b=W-(left?14:46),arc=(x,s)=>Array.from({length:9},(_,i)=>[x+s*30*Math.sin(i*Math.PI/8),46-30*Math.cos(i*Math.PI/8)])
    const p=[...arc(b-30,1),...arc(a+30,-1).reverse(),arc(b-30,1)[0]];for(const [k,q]of [[17,glow+'26'],[10,glow+'55'],[4,c]])line(q,k,p)
    ring('#ffffff',3,a+72,46,15);text(no,a+72,47,22,'#ffffff',{font:latin});text(t,(a+b)/2+26,47,30,'#ffffff',{font:kr,weight:800,w:b-a-130})
    const d=left?-1:1,z=left?a:b;line('#ffffff',5,[[z,46],[z+d*28,46]]);line('#ffffff',5,[[z+d*18,37],[z+d*30,46],[z+d*18,55]])
  })}
  pill('line4',380,'#8be7ff','#12a8f0','4','명동',true);pill('line2',400,'#8dffd0','#0fd98a','2','을지로입구',false)
  cell('entrance',240,64,(w,h)=>{rect('#c5202b',0,0,w,h);text('ENTRANCE',120,20,20,'#fbeeee',{font:latin});text('入口',120,46,21,'#fbeeee')})
  cell('caption',280,58,(w,h)=>{rect('#bd2430',0,0,w,h);rect('#f2c9c9',64,15,152,8);rect('#f2c9c9',88,34,104,8)})
  cell('super',220,220,(w,h)=>{rect('#1a7bd6',0,0,w,h);for(const [a,b]of [[1,1],[-1,1],[1,-1],[-1,-1]])for(const k of [0,1])line('#d9ecfb',7,[[110+a*(74-k*0),110+b*(78)],[110+a*98,110+b*98]]);oval('#f5f9fd',110,110,76,88);text('행복',110,76,62,'#c5202e',{font:kr,weight:900,w:112});text('슈퍼',110,144,62,'#c5202e',{font:kr,weight:900,w:112})})
  cell('jokbal',290,220,(w,h)=>{rect('#d5204c',0,0,w,h);oval('#fbf7f3',145,42,66,25);lines('#a8243d',104,34,82,2,13,6);for(const [c,o]of [['#f7fbf5',15],['#12924a',0]])text('인생족발',145,120,68,c,{font:kr,weight:900,w:252,outline:o});rect('#fbe6ea',28,177,102,13);rect('#fbe6ea',150,177,112,13)})
  cell('chimaek',210,220,(w,h)=>{rect('#eef3fb',0,0,w,110);rect('#5cb03c',0,110,w,110);text('강남',105,62,70,'#1f2a33',{font:kr,weight:700,w:160});rect('#c03040',128,102,72,15);text('치킨',62,160,47,'#fbfff6',{font:kr,weight:800,w:92});text('맥주',150,184,44,'#fbfff6',{font:kr,weight:800,w:88});rect('#ccecff',118,140,60,11)})
  cell('diner',220,220,(w,h)=>{oval('#28a5dc',110,110,109);text('서울식당',110,86,49,'#f8fdff',{font:kr,weight:900,w:168});rect('#c62f4a',42,117,136,20);rect('#f6dfe3',50,123,118,7);text('5m',142,158,24,'#f8fdff',{font:latin});poly('#f8fdff',[[56,178],[88,162],[84,174],[164,174],[164,181],[56,181]])})
  cell('dakgang',262,300,(w,h)=>{rect('#efd9c4',0,0,w,h);chicken(131,118,104,true);rect('#4a2620',86,240,90,16);lines('#4a262088',70,266,122,2,13,5)})
  cell('fried',262,300,(w,h)=>{rect('#efd9c4',0,0,w,h);chicken(131,118,104,false);rect('#4a2620',86,240,90,16);lines('#4a262088',70,266,122,2,13,5)})
  cell('mug',190,268,(w,h)=>{rect('#eab527',0,0,w,h);ring('#22180f',9,136,140,26,34);rect('#eab527',56,92,82,118);line('#22180f',8,[[52,92],[58,214],[132,214],[138,92]]);bits(12,(i,a,b)=>oval('#fbf4df',95+a*38,86+b*12,14,11));for(let i=0;i<5;i++)rect('#22180f',68,116+i*18,54+(i%2)*6,9);rect('#22180f',52,24,86,9)})
  cell('round',190,268,(w,h)=>{rect('#efe5da',0,0,w,h);chicken(95,104,74,false);rect('#30211d',52,206,86,11);rect('#30211d',62,226,66,11);rect('#d7552a',18,14,54,7)})
  cell('set',250,268,(w,h)=>{rect('#ecd6cd',0,0,w,h);rect('#c23a33',75,12,100,14);for(let i=0;i<9;i++){const X=46+i%3*79,Y=66+Math.floor(i/3)*70;oval('#f8f2ea',X,Y,31,25);oval(['#b9341f','#dd9238','#7e2a1c','#e4bb67'][i%4],X,Y,23,17);rect('#5d3b35',X-22,Y+30,44,5)}})
  cell('screenA',270,152,(w,h)=>{rect('#e9eef7',0,0,w,h);chicken(52,42,35,false);chicken(138,46,40,true);bits(4,(i)=>oval(['#e5c26a','#c9472d','#e9b545','#97b45a'][i],50+i*56,118,22,13));rect('#c5303a',186,16,66,8);lines('#73798a',190,34,62,5,12,4)})
  cell('screenB',270,152,(w,h)=>{rect('#e9eef7',0,0,w,h);for(let i=0;i<6;i++){const X=46+i%3*89,Y=44+(i>2)*68;oval(['#c4362a','#e8cf58','#d88a35'][i%3],X,Y,30,19);lines('#73798a',X-28,Y+25,56,2,7,3)}})
  // 縁の色、図柄の配置、題字の位置だけを取った昔風の貼り紙。人物の部分は色の塊に置き換える。
  const olds=[['#e3cfae','#a34a2b'],['#24405f','#d8d6c6'],['#f0a071','#7a3c25'],['#dcd2bc','#38566d'],['#7f2620','#efd8a8'],['#8fb8cf','#2c3a52'],['#d5c39c','#5d7a48'],['#c79f63','#a32a20'],['#efe4d1','#c43c2a'],['#3f5b3f','#e8dcb8']]
  olds.forEach(([a,b],i)=>cell('old'+i,150,204,(w,h)=>{
    rect(a,0,0,w,h);rect(b,6,6,w-12,3);rect(b,6,h-9,w-12,3);rect(b,6,6,3,h-12);rect(b,w-9,6,3,h-12);rect(b,30,18,90,i%2?14:22)
    if(i===2||i===7){oval('#f7ecd8',75,118,52,37);chicken(75,114,38,i===7)}else bits(7+i%3,(k,p,q)=>oval([b,'#efe3cc','#6b5446','#c9854f'][k%4]+'cc',75+p*42,112+q*42,20,14,p*3))
    rect(b,38,172,74,6);rect(b,48,184,54,4)
  }))
  // ── 讃岐うどん
  const sign=(w,h)=>rect('#dd4a45',0,0,w,h)
  cell('udonL',300,88,(w,h)=>{sign(w,h);text('UDON',150,46,57,'#fff8f3',{font:'Georgia,"Times New Roman",serif',weight:900,w:180})})
  cell('udonJ',300,88,(w,h)=>{sign(w,h);text('うどん',150,46,58,'#fff8f3',{font:mincho,weight:900,w:170})})
  cell('step',120,120,(w,h)=>{rect('#f2eeea',0,0,w,h);poly('#cf5247',[[60,16],[88,46],[74,46],[74,78],[46,78],[46,46],[32,46]]);rect('#cf5247',40,86,40,8);rect('#cf5247',44,99,32,6)})
  cell('panel',800,240,(w,h)=>{
    rect('#1c1614',0,0,w,h);rect('#e9e2d3',7,7,w-14,h-14);bits(46,(i,a,b)=>line('#cbb99655',1.4,[[400+a*390,120+b*110],[400+a*390+b*22,120+b*110+a*12]]))
    const col=(t,x,y,s,c,f=mincho,k=1.06)=>[...t].forEach((q,i)=>text(q,x,y+i*s*k,s,c,{font:f,weight:900}))
    col('うどんで人を',746,34,31,'#17120f');col('幸せにしたい！',702,34,27,'#17120f');col('匠うどん',648,32,22,'#b03a2c');col('麺のこだわり',620,32,22,'#b03a2c')
    ;['国産小麦を使用し、','讃岐うどんらしいコシ、','なめらかなのど越し、','もちもち感を生み出しました。','一本一本丁寧に包丁で','きりだしています。'].forEach((t,i)=>col(t,586-i*21,30,13.5,'#3a322c'))
    ;['真っ白な小麦粉に','大きな想いを込めて','何度も何度も','幾重に練り上げ'].forEach((t,i)=>col(t,236-i*45,28+(i%2)*10,20,'#17120f'))
  })
  cell('brush',420,190,(w,h)=>{rect('#1c1614',0,0,w,h);rect('#f0ebe0',5,5,w-10,h-10);for(let i=0;i<9;i++){let y=22;for(let j=0;y<162;j++){const X=392-i*44,q=Math.abs(Math.sin(i*5.1+j*2.3)),t=9+q*9;line('#2a2421',2.2+q*2.4,[[X-8+q*5,y],[X+7-q*3,y-2+q*4]]);line('#2a2421',1.6+(1-q)*2,[[X+2-q*6,y-4],[X-4+q*5,y+t*.55]]);if(q>.4)line('#2a2421',2.4,[[X-6,y+t*.5],[X+8,y+t*.4+q*3]]);y+=t+6}}})
  for(let i=0;i<8;i++)cell('board'+i,186,124,(w,h)=>{rect('#241d1a',0,0,w,h);bowl(93,50,64,i);rect('#efe9de',0,96,w,28);oval('#241d1a',18,110,8);lines('#4b423d',36,103,112,2,9,4)})
  cell('ice',420,150,(w,h)=>{
    rect('#dbe5e4',0,0,w,h);for(let i=0;i<30;i++)rect('#c8d6d6',i*14,0,6,h)
    ;[['贅沢いちご','#dd7f86'],['宇治抹茶','#96a83f'],['濃厚バニラ','#f0d6a0'],['チョコレート','#5b362a'],['あっさり柚','#ecd668']].forEach(([t,c],i)=>{const X=92+i*72;text(t,X,20,12,'#2f2a27',{w:66});poly('#f7f4ee',[[X-23,94],[X+23,94],[X+17,132],[X-17,132]]);oval(c,X,80,23,21);oval('#ffffff44',X-7,72,7,5)})
    rect('#f4f1ea',8,10,34,130);[...'シングル'].forEach((t,i)=>text(t,33,22+i*12,10,'#2f2a27'));[...'ダブル'].forEach((t,i)=>text(t,18,22+i*12,10,'#2f2a27'));text('500',25,98,12,'#2f2a27',{font:latin});text('800',25,122,12,'#2f2a27',{font:latin})
  })
  // ── 韓国市場の棚と平台
  cell('buldak',470,140,(w,h)=>{rect('#c4161f',0,0,w,h);rect('#1c1010',0,0,w,9);text('samyang',58,22,17,'#fff3ee',{font:latin});for(const [c,o]of [['#2a0a0a',14],['#fff6ea',0]])text('ブルダック',196,96,58,c,{w:206,weight:900,outline:o,turn:-.08});poly('#241816',[[288,92],[320,54],[424,44],[462,72],[420,116],[322,122]]);bits(26,(i,a,b)=>line(i%2?'#e8792a':'#c74a18',5,[[375+a*54,82+b*24],[375+a*54+18*b,82+b*24+13],[375+a*54+26,82+b*18]]))})
  cell('freetop',230,64,(w,h)=>{rect('#b7c4cd',0,0,w,h);text('FREETOP',118,36,40,'#24425f',{font:latin,weight:900,w:196})})
  for(const [n,a,b,t]of [['maximY','#f2c40f','#c5161d','모카골드 마일드'],['maximR','#c9171f','#fff2df','오리지날']])cell(n,120,156,(w,h)=>{rect(a,0,0,w,h);text('Maxim',60,34,33,n==='maximY'?'#c5161d':'#fff7ea',{font:latin,weight:900,w:104});text(t,60,60,14,b,{font:kr,w:100});oval('#fbf3e4',60,112,28,12);poly('#fbf3e4',[[32,112],[88,112],[78,140],[42,140]]);oval('#5a2d18',60,112,22,8);text('100',98,144,17,'#fff7ea',{font:latin})})
  cell('margaret',230,104,(w,h)=>{rect('#e27a1c',0,0,w,h);text('마가렛트',84,44,40,'#fff6e2',{font:kr,weight:900,w:146});oval('#e9b765',186,58,32,30);bits(12,(i,a,b)=>oval('#c98a3b',186+a*22,58+b*20,4,3));rect('#7c3411',18,76,104,7)})
  cell('oreo',130,84,(w,h)=>{rect('#1351a5',0,0,w,h);text('OREO',65,34,33,'#f8fbff',{font:latin,weight:900,w:104});oval('#201c1d',98,62,17,14);oval('#f4efe6',98,60,17,5);rect('#f0c42e',8,58,46,15)})
  cell('ring',130,156,(w,h)=>{rect('#2d8f3c',0,0,w,h);rect('#e9f2e2',0,0,w,9);rect('#e9f2e2',0,h-9,w,9);oval('#1d3f93',65,54,54,26,-.12);text('양파링',65,54,34,'#fdfcf2',{font:kr,weight:900,w:96,turn:-.1});for(const [X,Y]of [[42,112],[84,106],[70,132]])ring('#e8b868',9,X,Y,17,12)})
  cell('price',96,56,(w,h)=>{rect('#b9372f',0,0,w,h);rect('#fbfaf5',4,4,w-8,h-8);lines('#4b4a4d',16,16,58,1,1,4);text('¥',30,38,21,'#b9372f',{font:latin});lines('#b9372f',42,35,38,1,1,6)})
  // 高い順に棚へ詰める。
  let x=3,y=3,row=0
  for(const [name,w,h,fn]of cells.sort((a,b)=>b[2]-a[2]||b[1]-a[1])){
    if(x+w>SHEET-3){x=3;y+=row+4;row=0}
    if(y+h>SHEET-3)throw Error('掲示の面積が足りません '+name)
    pen.cell(x,y,w,h,()=>fn(w,h))
    areas[name]=[(x+.6)/SHEET,1-(y+h-.6)/SHEET,(x+w-.6)/SHEET,1-(y+.6)/SHEET]
    x+=w+4;row=Math.max(row,h)
  }
  return {areas,used:y+row}
}
