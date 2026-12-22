// 西ゲートマーケット棟（建築物205）の西半分。ヤマト運輸 宅配・手荷物預かり西ゲート店と、マネープラザ＆ATMコーナー。
// 公式VR West-11・West-12 の正面を正対化した読取り値（根拠は調査/返却の実写比較.tsv）。
// 店内は公式発表（2025年3月）の写真と、VRの窓越しの位置を組み合わせた。立入りは作らない。
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {yamatoMark,nekosapoMark,cloud,sittingCat,paw,rows,arrow,noEntry,round} from './service-marks.js'
const TAU=2*Math.PI
const steel=0x7a7672,silver=0xa6a29e,charcoal=0x292a30,black=0x1d1e23,fascia=0xa29a90
const low=-.023,cap=3.196,sash=.032
const pitch=1.0165
const amber='#f0a41c',ink='#1f1e20'

function print(b){
  const {cell}=b,C={}
  const orange=(c,w,h)=>{c.fillStyle='#f3f1ec';c.fillRect(0,0,w,h);c.fillStyle=amber;c.fillRect(9,9,w-18,h-18)}
  // 三枚とも同じ版。題は「大阪万博を楽しむコツ！」、吹出しの細字は遠目で判読できない。
  C.tips=cell(360,560,(c,w,h)=>{
    orange(c,w,h);c.fillStyle='#fbfaf6';rounded(c,22,30,w-44,64,8);c.fill()
    line(c,'大阪万博を楽しむ',114,65,20,ink,{weight:700,width:158});line(c,'コツ！',254,60,42,ink,{weight:900,width:104})
    for(const [x,y,s]of [[22,112,0],[136,254,1],[22,402,2]]){
      c.fillStyle='#fbfaf6';rounded(c,x,y,204,130,10);c.fill();rows(c,x+18,y+18,170,2,16,{color:'#4b4a49',t:4})
      c.fillStyle=ink;c.save();c.translate(x+(s===1?92:120),y+66);sittingCat(c,0,0,42,54);c.restore()
      rows(c,x+18,y+116,s===1?150:84,1,10,{t:2.5})
    }
    c.fillStyle='#fff';for(const [x,y]of [[300,150],[318,196],[286,214],[56,300],[92,338],[60,372],[300,420],[262,470],[318,508]]){c.beginPath();c.arc(x,y,4.5,0,TAU);c.fill()}
  },0.92)
  C.hours=cell(380,310,(c,w,h)=>{
    orange(c,w,h);c.fillStyle=ink;c.fillRect(0,40,w,40);line(c,'営業時間のお知らせ',w/2,61,27,'#f5c04a',{weight:700,width:220})
    c.fillStyle='#fbfaf6';c.fillRect(38,92,w-76,186)
    line(c,'Open',98,124,30,ink,{weight:700,width:76});line(c,'9 : 00',256,124,36,ink,{weight:700,width:122})
    line(c,'▼',w/2,156,17,ink);line(c,'Close',98,192,30,ink,{weight:700,width:84});line(c,'21 : 00',250,192,36,ink,{weight:700,width:146})
    line(c,'当日発送  18 : 00 まで',w/2,246,21,ink,{weight:700,width:236})
  })
  C.price=cell(440,660,(c,w,h)=>{
    orange(c,w,h);line(c,'手荷物預かり',w/2,66,46,'#5a4420',{weight:800,width:292})
    c.fillStyle='#fbfaf6';for(const y of [116,220,324]){c.fillRect(26,y,w-52,92)}
    for(const [s,p,y]of [['S','¥700',162],['M','¥1,200',266],['L','¥2,000',370]]){
      line(c,s,62,y-8,44,ink,{weight:800});rows(c,44,y+24,40,1,8,{t:3});c.fillStyle=ink;c.fillRect(100,y-13,50,19);rows(c,104,y-7,42,1,8,{color:'#fff',t:3})
      line(c,p,160,y-5,31,ink,{weight:800,align:'left'});rows(c,160,y+22,96,1,8,{t:2.5})
    }
    // 大きさの例。S=背負い鞄、M=旅行鞄、L=長物と車輪付き。
    c.strokeStyle='#4d4c4b';c.lineWidth=4
    rounded(c,330,134,42,46,14);c.stroke();rounded(c,384,150,28,42,8);c.fillStyle='#e59a33';c.fill()
    c.fillStyle='#38383a';for(const x of [306,328,350])c.fillRect(x,250,18,30);rounded(c,382,242,30,50,5);c.stroke()
    c.beginPath();c.moveTo(322,392);c.lineTo(352,340);c.stroke();c.beginPath();c.arc(392,384,15,0,TAU);c.stroke();c.strokeRect(380,340,26,30)
    rows(c,96,452,w-192,1,12,{color:'#7a5a20',t:3});line(c,'OPEN',w/2,508,32,ink,{weight:800,width:98});line(c,'9:00 - 21:00',w/2,566,45,ink,{weight:800,width:292})
  },0.86)
  C.stamp=cell(250,395,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dfe7ea');g.addColorStop(.7,'#bfdbe6');g.addColorStop(1,'#3d9cc6');c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#1c1b1d';const col=(t,x,y,s)=>[...t].forEach((q,i)=>{if(q==='ー'){c.lineWidth=2.6;c.beginPath();c.moveTo(x,y+i*s-9);c.lineTo(x,y+i*s+9);c.stroke()}else line(c,q,x,y+i*s,25,ink,{weight:600})})
    col('スタンプ',204,36,31);col('再開しました',160,60,31)
    c.strokeStyle='#d85a55';c.lineWidth=4;for(const [x,y,r]of [[66,84,15],[84,110,13],[58,122,14],[80,142,12],[56,152,10]]){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
    line(c,'万博',70,184,24,'#4a5c74',{weight:600});c.fillStyle='#16161a';sittingCat(c,52,268,74,96)
  })
  C.aed=cell(190,270,(c,w,h)=>{
    c.fillStyle='#d23a3c';c.fillRect(0,0,w,210);line(c,'AED',w/2,34,38,'#fff',{weight:900});c.strokeStyle='#fff';c.lineWidth=13;c.beginPath();c.arc(w/2,124,42,0,TAU);c.stroke()
    c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,152);c.lineTo(w/2-26,124);c.arc(w/2-13,113,13,Math.PI,0);c.arc(w/2+13,113,13,Math.PI,0);c.lineTo(w/2+26,124);c.closePath();c.fill();c.fillStyle='#d23a3c';c.beginPath();c.moveTo(w/2+5,102);c.lineTo(w/2-9,126);c.lineTo(w/2+1,126);c.lineTo(w/2-5,144);c.lineTo(w/2+11,119);c.lineTo(w/2+1,119);c.closePath();c.fill()
    line(c,'設置施設',w/2,190,24,'#fff',{weight:700});c.fillStyle='#f3f2ef';c.fillRect(0,220,w,50);rows(c,22,240,w-44,1,10,{t:4})
  })
  C.case=cell(260,410,(c,w,h)=>{
    c.fillStyle='#f3f3f0';c.fillRect(0,0,w,h);c.strokeStyle='#2a2a2c';c.lineWidth=5;c.strokeRect(9,9,w-18,h-18)
    c.fillStyle='#232326';rounded(c,96,42,68,82,8);c.fill();c.lineWidth=6;c.beginPath();c.moveTo(112,42);c.lineTo(112,24);c.lineTo(148,24);c.lineTo(148,42);c.stroke();c.fillStyle='#f3f3f0';for(const x of [114,128,142])c.fillRect(x,56,4,54)
    line(c,'手荷物預かり',w/2,152,28,ink,{weight:700,width:176});rows(c,36,188,w-72,8,21,{color:'#4c4c4e',t:4});yamatoMark(c,108,356,44)
  })
  C.store=cell(1120,150,(c,w,h)=>{line(c,'ヤマト運輸 宅配・手荷物預かり西ゲート店',w/2,48,54,'#dfe0dd',{weight:500,width:w-16});line(c,'YAMATO TRANSPORT Delivery & Baggage storage West Gate Store',w/2,116,28,'#c6c8c6',{weight:500,font:'Arial,sans-serif',width:w-70})})
  C.cats=cell(420,320,(c,w,h)=>{nekosapoMark(c,38,14,318,{left:'#f2b31a',right:'#f2b31a',tail:'#e7e6e2',dark:'#2f3136',light:'#e9ecee'});line(c,'nekosapo',192,262,72,'#d6d8d6',{weight:600,width:348,font:'"Avenir Next",Avenir,"Hiragino Sans",Arial,sans-serif'})})
  C.yamato=cell(340,400,(c,w,h)=>{yamatoMark(c,14,0,310);line(c,'YAMATO',16,280,50,'#c9cbc9',{weight:600,align:'left',width:200,font:'"Avenir Next",Avenir,Arial,sans-serif'});line(c,'TRANSPORT',16,344,50,'#c9cbc9',{weight:600,align:'left',width:300,font:'"Avenir Next",Avenir,Arial,sans-serif'})})
  const door=(ja,en)=>cell(520,130,(c,w,h)=>{c.strokeStyle='#8f9294';c.lineWidth=3;rounded(c,3,3,w-6,h-6,16);c.stroke();line(c,ja,w/2,46,48,'#d2d4d2',{weight:500,width:ja.length*47});line(c,en,w/2,98,25,'#b9bbba',{weight:500,font:'Arial,sans-serif',width:240})})
  C.courier=door('宅配便','Courier service');C.baggage=door('手荷物預かり','Baggage storage')
  const push=left=>cell(210,140,(c,w,h)=>{c.fillStyle='#f4f4f1';c.fillRect(0,0,w,h);line(c,'手動です',w/2,34,31,ink,{weight:700,width:112});c.fillStyle=ink;arrow(c,30,94,w-60,50,left)})
  C.left=push(true);C.right=push(false)
  C.hand=cell(120,180,(c,w,h)=>{c.strokeStyle='#e8a822';c.lineWidth=19;c.lineCap='round';c.beginPath();c.moveTo(25,168);c.lineTo(25,52);c.quadraticCurveTo(25,14,60,14);c.quadraticCurveTo(95,14,95,52);c.lineTo(95,168);c.stroke()})
  C.block=cell(190,150,(c,w,h)=>{c.fillStyle='#eec02c';c.fillRect(0,0,w,h);c.fillStyle='#3a3426';c.fillRect(72,0,46,32);c.fillRect(72,h-32,46,32);c.strokeStyle='#8a6c14';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4)})
  C.flag=cell(320,1040,(c,w,h)=>{
    c.fillStyle='#f0960f';c.fillRect(0,0,w,h*.79);c.fillStyle='#e9eae9';c.fillRect(0,h*.79,w,h)
    ;[...'宅急便'].forEach((q,i)=>{c.save();c.translate(w*.56,h*(.235+.185*i));c.transform(1,-.05,0,1.05,0,0);line(c,q,0,0,190,'#231d18',{weight:900});c.restore()})
    yamatoMark(c,w*.31,h*.83,w*.4);line(c,'ヤマト運輸',w/2,h*.965,33,ink,{weight:700,width:w*.5})
  },0.72)
  // 区画3ののぼり。掲示に半分隠れ、文字は判読できない。見えている枠と印だけを置く。
  C.flagFrames=cell(300,900,(c,w,h)=>{
    c.fillStyle='#d98d1f';c.fillRect(0,0,w,h*.79);c.fillStyle='#e9eae9';c.fillRect(0,h*.79,w,h);c.strokeStyle='#2c251c';c.lineWidth=17
    c.strokeRect(74,300,152,156);c.lineWidth=8;c.strokeRect(96,322,108,112);c.fillStyle='#2c251c';c.fillRect(64,214,172,44);c.beginPath();c.moveTo(60,214);c.lineTo(w/2,168);c.lineTo(240,214);c.closePath();c.fill()
    for(let i=0;i<3;i++)c.strokeRect(92,494+i*74,116,46);yamatoMark(c,84,h*.82,132);rows(c,92,h*.955,120,1,10,{color:'#333',t:7})
  },0.62)
  C.dot=cell(48,48,(c,w)=>{c.fillStyle='#e9ebea';c.beginPath();c.arc(w/2,w/2,w*.42,0,TAU);c.fill()})
  C.money=cell(560,280,(c,w,h)=>{c.fillStyle='rgba(158,180,190,.62)';c.fillRect(0,0,w,h);line(c,'マネープラザ＆',w/2,66,62,ink,{weight:500,width:404});line(c,'ATMコーナー',w/2,150,62,ink,{weight:500,width:356});line(c,'(Money Plaza & ATM Corner)',w/2,220,32,'#2b2b2e',{weight:500,width:440})})
  C.banks=cell(460,515,(c,w,h)=>{
    c.fillStyle='#eef2f1';c.fillRect(0,0,w,h)
    c.strokeStyle='#d2232a';c.lineWidth=11;c.beginPath();c.arc(48,86,25,0,TAU);c.stroke();c.fillStyle='#d2232a';c.beginPath();c.arc(48,86,11,0,TAU);c.fill()
    line(c,'MUFG',88,86,43,'#3a3a3e',{weight:700,align:'left',width:128,font:'Arial,sans-serif'});line(c,'三菱UFJ銀行',244,88,35,'#3a3a3e',{weight:600,align:'left',width:194})
    c.fillStyle='#f08a22';c.fillRect(56,200,66,20);c.fillStyle='#d9342f';c.beginPath();c.moveTo(100,218);c.lineTo(122,218);c.lineTo(88,288);c.lineTo(62,288);c.closePath();c.fill()
    c.strokeStyle='#17924a';c.lineWidth=15;c.beginPath();c.ellipse(82,240,54,44,-.55,.5,3.5);c.stroke();line(c,'セブン銀行',156,248,57,'#17924a',{weight:800,align:'left',width:272})
    c.fillStyle='#f5b81a';c.fillRect(0,362,w,h);c.fillStyle='#f7f6f2';rounded(c,42,378,108,122,18);c.fill();c.strokeStyle='#23231f';c.lineWidth=6;rounded(c,52,388,88,102,14);c.stroke();line(c,'¥$',96,440,42,'#23231f',{weight:800})
    line(c,'MONEY',306,398,36,ink,{weight:900,width:130});line(c,'EXCHANGE',306,446,43,ink,{weight:900,width:240});rows(c,178,480,238,1,9,{color:'#5a4a18',t:4})
  })
  C.pocket=cell(460,280,(c,w,h)=>{c.fillStyle='rgba(166,190,200,.6)';c.fillRect(0,0,w,h);c.strokeStyle=ink;c.lineWidth=7;c.beginPath();c.arc(64,116,20,-.9,4.6);c.stroke();line(c,'pocketchange',98,120,50,ink,{weight:700,align:'left',width:322,font:'"Avenir Next",Avenir,Arial,sans-serif'});line(c,'プリペイドカード販売機',w/2,212,42,ink,{weight:600,width:396});rows(c,72,254,w-144,1,9,{color:'#3f4549',t:3})})
  C.time=cell(320,215,(c,w,h)=>{c.fillStyle='rgba(166,186,196,.66)';c.fillRect(0,0,w,h);line(c,'〈営業時間〉',w/2,46,33,ink,{weight:600,width:176});line(c,'終日 9:00〜22:00',w/2,92,33,ink,{weight:700,width:262});line(c,'(Opening hours)',w/2,144,23,'#2d3033',{weight:500,width:178});line(c,'All day 9:00 - 22:00',w/2,176,23,'#2d3033',{weight:500,width:206})})
  C.guide=cell(370,300,(c,w,h)=>{c.fillStyle='#ecedea';c.fillRect(0,0,w,h);rows(c,82,40,206,1,14,{color:'#c93030',t:8});rows(c,112,66,150,1,10,{color:'#c93030',t:4});rows(c,24,92,w-48,2,14,{t:3});rows(c,30,140,130,3,18,{t:4});rows(c,196,122,140,5,28,{t:5});c.fillStyle='#2a2a2c';for(const [x,y]of [[34,206],[92,212],[300,194]])for(let i=0;i<36;i++)if((i*7+x)%3)c.fillRect(x+i%6*5,y+Math.floor(i/6)*5,4,4)})
  C.nocat=cell(280,230,(c,w,h)=>{c.fillStyle='#e6e8e6';c.fillRect(0,0,w,h);line(c,'クロネコは',w/2,62,30,ink,{weight:600,font:round,width:142});line(c,'ここにはいないよ！',w/2,104,30,ink,{weight:600,font:round,width:240});c.fillStyle='#17171a';sittingCat(c,58,124,28,38);c.fillStyle='#d64034';arrow(c,26,190,54,34,true);rows(c,92,188,160,1,8,{color:'#c4302b',t:7})})
  C.warn=cell(110,190,(c,w,h)=>{c.fillStyle='#eceeee';c.beginPath();c.moveTo(w/2,4);c.lineTo(w-4,96);c.lineTo(4,96);c.closePath();c.fill();c.strokeStyle='#4f79a8';c.lineWidth=5;c.stroke();c.strokeStyle='#4f79a8';c.lineWidth=7;c.beginPath();c.moveTo(48,38);c.lineTo(52,60);c.lineTo(40,82);c.moveTo(52,58);c.lineTo(70,66);c.stroke();c.fillStyle='#e9eae9';c.fillRect(2,120,w-4,46);rows(c,12,138,w-44,1,8,{t:5});c.strokeStyle='#23232a';c.beginPath();c.arc(w-22,143,10,1,5);c.stroke()})
  C.no=cell(100,100,(c,w)=>noEntry(c,w/2,w/2,w*.46))
  C.dream=cell(1180,900,(c,w,h)=>{
    line(c,'nekosapo',w*.52,72,118,'#ffffff',{weight:700,width:372,font:'"Avenir Next",Avenir,"Hiragino Sans",Arial,sans-serif'})
    c.save();const t='#The dreaming world of Kuroneko.',R=330,X=w*.52,Y=480;for(let i=0;i<t.length;i++){const a=(i-(t.length-1)/2)*.0565;c.save();c.translate(X+R*Math.sin(a),Y-R*Math.cos(a));c.rotate(a);line(c,t[i],0,0,32,ink,{weight:600,font:round});c.restore()}c.restore()
    line(c,'#夢見る',w*.52,238,82,ink,{weight:500,font:round,width:240});line(c,'クロネコの世界',w*.52,326,82,ink,{weight:500,font:round,width:430})
    const g=c.createLinearGradient(330,0,900,0);g.addColorStop(0,'#f3b52c');g.addColorStop(.7,'#f2ad4a');g.addColorStop(1,'#eda28c');c.fillStyle=g;cloud(c,326,392,566,320);c.fill()
    line(c,'ここはクロネコの空想の世界。',610,494,23,'#3a2a14',{weight:600,font:round});line(c,'自由気ままに「あったらいいな、こんな宅急便」を考えている',610,526,23,'#3a2a14',{weight:600,font:round,width:452});line(c,'夢見るクロネコの世界を、一緒にのぞいてみよう。',610,558,23,'#3a2a14',{weight:600,font:round,width:372});rows(c,430,590,350,3,20,{color:'#6a4a1c',t:3.4})
    line(c,'PROVIDED by YAMATO TRANSPORT CO., LTD.',600,780,25,ink,{weight:600,font:'Arial,sans-serif',width:330})
  },0.66)
  C.sit=cell(300,320,(c,w,h)=>{c.fillStyle='#17171a';sittingCat(c,6,6,w-12,h-12)})
  C.labels=cell(860,520,(c,w,h)=>{
    // 注意喚起シールの展示。写真で判別できる「もも・いちご」だけを文字にし、他は枠だけにする。
    const words=['','','もも','','','','いちご','',''],tone=['#e6442f','#f4efe4','#f0b32a','#e6442f','#f4efe4','#3d9a58','#e6442f','#e98aa0','#2c6bab'];let k=3
    for(let y=0;y<h;y+=65)for(let x=0;x<w;){const s=x+86>w?w-x:[52,74,60,86][k%4],t=k*5%9;c.fillStyle=tone[t];c.fillRect(x+1.5,y+1.5,s-3,62);c.fillStyle=t===1||t===4?'#e6442f':'#f7f3ea';c.fillRect(x+7,y+8,s-14,k%3?18:9);if(words[k%9]&&s>50)line(c,words[k%9],x+s/2,y+45,19,t===1||t===4?'#c22a20':'#fff',{weight:900,width:s-12});else{c.beginPath();c.arc(x+s/2,y+44,10,0,TAU);c.fill()}x+=s;k++}
  },0.72)
  C.paw=cell(110,100,paw)
  C.seed=cell(420,240,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#38cf6c');g.addColorStop(.7,'#43d987');g.addColorStop(1,'#d56fb4');c.fillStyle=g;cloud(c,6,6,w-12,h-12);c.fill();line(c,'夢のタネ',w*.45,h*.5,62,'#163a22',{weight:600,font:round,width:206})})
  C.tag=cell(560,130,(c,w,h)=>line(c,'#nekosapo',w/2,h/2,104,'#26252b',{weight:700,width:520,font:'"Avenir Next",Avenir,"Hiragino Sans",Arial,sans-serif'}))
  C.key=cell(180,220,(c,w,h)=>{c.fillStyle='#e8e6ee';c.fillRect(0,0,w,h);line(c,'bitkey',w/2,h*.66,36,ink,{weight:700,font:'Arial,sans-serif'});c.fillStyle=ink;c.beginPath();c.moveTo(72,50);c.lineTo(114,74);c.lineTo(72,98);c.closePath();c.fill()})
  return C
}

// 室内。窓からの見え方だけを対象にする。壁は手前を暗く、点灯後は公式写真の明るさへ寄せる。
function interior(b,C){
  const {room,print,P,on}=b,back=-6.2,top=3.06
  const wash=[.78,.78,1.06,1.06]
  on(.33,.66,1)
  room.slab(.468,14.1,.012,back,-.02,0x8f8b87)
  on(.42,.84)
  // 案内の橙の線。入口から右へ回り、奥の間へ向かう。
  const path=[[4.5,-.5],[4.55,-1.6],[4.9,-2.7],[5.8,-3.3],[8.4,-3.42],[12.2,-3.1],[13.6,-2.0]]
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z),m=.15*(v-z)/l,n=-.15*(u-x)/l
    room.quad(P(x+m,.017,z+n),P(u+m,.017,v+n),P(u-m,.017,v-n),P(x-m,.017,z-n),0xd9562a)
  }
  for(let i=0;i<12;i++){
    const u=6.9+i*.62,z=-2.35+.16*(i%2)+.05*i,s=.15,q=(a,d)=>P(u+a,.02,z+d)
    print(C.paw,[q(-s,s),q(-s,-s),q(s,-s),q(s,s)],{outside:false})
  }
  on(.36,.72)
  room.slab(.468,23.55,top,back,-.02,0xe6e2de)
  on(.42,.86)
  // 奥の黄色い壁。左に注意喚起シール、右に受付。
  room.panel(.468,1.55,0,top,back,0xe9e6e1,wash);room.panel(1.55,13.96,0,2.62,back,0xf2b920,wash);room.panel(1.55,13.96,2.62,top,back,0xded4c8)
  room.side(.468,0,top,back,-.02,0xe4e2de)
  // 区画の境で窓際へ出る白い柱型。
  room.box(8.37,8.5,.012,top,-.24,-.02,0xe9ebe6);room.box(8.5,9.68,.012,top,-.3,-.02,0xdedcd8)
  // 展示台と受付台。
  on(.4,.78,3);room.box(2.35,5.7,.88,.925,-5.98,-5.36,0xc39a68)
  on(.3,.5);for(const u of [2.4,4.0,5.62])room.box(u,u+.05,.012,.88,-5.95,-5.4,0x222226);room.box(2.42,5.62,.72,.88,-5.94,-5.9,0x222226)
  on(.4,.8,3);room.box(8.9,13.4,1.0,1.045,-4.62,-3.82,0xcfa772)
  on(.36,.62);room.box(8.98,13.32,.012,1.0,-4.5,-3.92,0x3f474a)
  on(.42,.8);for(const [u,w,y,h]of [[9.25,.42,.55,.92],[9.95,.3,.5,.93],[10.7,.44,.56,.93],[11.6,.3,.52,.92]])room.panel(u,u+w,y,h,-3.914,0xcfd6cf)
  // 台上の端末・書類受け・消毒液。
  on(.36,.62);for(const [u,w,h]of [[9.3,.3,.24],[10.55,.34,.31],[11.5,.22,.2],[12.5,.36,.28]])room.box(u,u+w,1.045,1.045+h,-4.35,-4.16,0x34383c)
  on(.42,.8);for(const u of [9.8,9.92,10.04,10.16])room.lathe(u,-4.1,[[.032,1.045],[.032,1.17],[.012,1.2],[.012,1.25],[0,1.255]],0xc9402f,8)
  print(C.labels,[2.75,5.25,1.28,2.36,back+.01],{outside:false})
  on(.5,.95);print(C.cats,[9.85,10.85,1.62,2.38,back+.02],{outside:false,tint:0xf2f1ee});print(C.yamato,[11.35,12.1,1.5,2.36,back+.02],{outside:false})
  // 窓際の低い仕切り。白い上枠と角の金物。
  on(.46,.8);for(const [l,r]of [[2.63,3.39],[5.74,6.55]]){room.box(l,r,1.108,1.126,-.13,-.112,0xe2e5e3);room.box(l,l+.014,.12,1.11,-.13,-.112,0xc2c7c6);room.box(l-.012,l+.035,1.01,1.055,-.135,-.105,0xdcdfde);room.box(l-.012,l+.035,.14,.185,-.135,-.105,0xdcdfde)}
  // 間仕切り。左面に世界の題と座る猫、開口の向こうが淡い色の部屋。
  const pale=(l,r)=>[.92,1,1.04,.96].map(k=>k*(l===r?1:1))
  room.quad(P(13.96,0,back),P(13.96,0,-2.5),P(13.96,2.5,-2.5),P(13.96,2.5,back),0xc9bfda,pale(0,1))
  room.panel(13.96,14.26,0,2.5,-2.5,0xf0eff2);room.box(13.96,14.26,2.42,2.62,back,-.03,0xe9e3ec)
  on(.44,.9);print(C.dream,[P(13.95,.52,back+.25),P(13.95,.52,-2.62),P(13.95,2.42,-2.62),P(13.95,2.42,back+.25)],{outside:false})
  on(.44,.8);print(C.sit,[P(13.93,.02,-3.42),P(13.93,.02,-2.56),P(13.93,1.02,-2.56),P(13.93,1.02,-3.42)],{outside:false})
  // 夢の間。床と壁は水色から薄紫へ。
  on(.42,.86)
  const strip=[[14.1,0xc6b6dc],[17.4,0xd8b9dd],[20.6,0xb9c3e8],[23.55,0xa5dbe0]]
  for(let i=1;i<4;i++){const [l,p]=strip[i-1],[r]=strip[i];room.panel(Math.max(l,14.26),r,0,top,back,p,wash);room.slab(l,r,.012,back,-.02,p,[.9,.9,.98,.98])}
  for(const [u,z,a,d,t]of [[15.6,-2.5,.85,.5,0xe2b6cc],[17.8,-3.6,1.1,.55,0xa9cfe6],[19.6,-1.5,.9,.4,0xdcb7dc],[21.2,-4,1.2,.6,0xe3bacb]]){
    const n=20;for(let i=0;i<n;i++){const q=k=>P(u+a*Math.cos(k*TAU/n)*(1+.12*Math.sin(3*k*TAU/n)),.016,z+d*Math.sin(k*TAU/n));room.quad(P(u,.016,z),q(i+1),q(i),P(u,.016,z),t)}
  }
  room.quad(P(23.55,0,-.02),P(23.55,0,back),P(23.55,top,back),P(23.55,top,-.02),0xa8dbdc,[1,.9,1,1.08]);room.panel(23.55,23.7,.012,top,-.02,0x8fcdc9)
  on(.46,.9,4);for(const [u,y,r,t]of [[15.1,1.75,.33,0xb9e4d6],[16.2,1.05,.2,0x67d495],[16.55,2.2,.4,0xd9c8ea],[19.4,1.9,.34,0xf0c64a],[21.1,1.15,.24,0x8edbd0],[22.6,1.1,.3,0xf3cd3a]])room.disc(u,y,r,back+.03,.03,t,26)
  on(.8,1.0);print(C.seed,[21.1,22.42,1.66,2.36,back+.08],{outside:false})
  // 奥の壁の立体雲と「#nekosapo」。
  on(.46,.92);for(const [z,y,r]of [[-4.7,2.0,.32],[-4.35,2.14,.36],[-3.95,2.1,.34],[-3.6,1.95,.29],[-4.4,1.82,.33],[-3.95,1.78,.31],[-3.35,1.55,.16],[-3.15,1.3,.12],[-3.4,1.24,.1]])room.ball(23.5,y,z,.2,r,r,0xc9c6e2)
  print(C.tag,[P(23.27,1.86,-4.85),P(23.27,1.86,-3.45),P(23.27,2.18,-3.45),P(23.27,2.18,-4.85)].map(q=>q),{outside:false})
  // 猫耳の受取箱。黒い枠、上に画面、下に淡い扉。
  for(const u of [16.95,18.05,20.25]){
    on(.34,.58);room.plate([[u-.31,.012,u+.31,.012,u+.31,1.98,u+.3,2.12,u+.17,2.03,u-.17,2.03,u-.3,2.12,u-.31,1.98]],back+.01,.13,0x3f3f47)
    room.panel(u-.22,u+.22,1.42,1.8,back+.145,0x17171c);on(.6,1.05,2);print(C.key,[u+.02,u+.19,1.45,1.77,back+.15],{outside:false})
    on(.44,.88);room.panel(u-.22,u+.22,.42,1.24,back+.146,0xd9cfe6);room.box(u-.17,u-.13,.72,1.0,back+.146,back+.175,0x1d1d21)
  }
  // 巨大クロネコ。West-11の影では頭が窓側の左、伏せた体が右奥へ伸びる。
  on(.17,.33);const fur=0x26262c
  room.ball(22.3,.44,-2.55,1.02,.62,.86,fur,20,11).ball(21.72,.86,-2.12,.5,.72,.5,fur,18,11).ball(21.45,1.46,-1.9,.45,.39,.42,fur,18,11)
  room.ball(23.0,.4,-2.0,.42,.42,.6,fur,14,8).ball(21.06,.2,-1.62,.46,.19,.22,fur,14,8).ball(21.52,.2,-1.18,.46,.19,.22,fur,14,8).ball(21.2,1.37,-1.68,.18,.13,.18,fur,12,7).ball(21.55,.42,-1.85,.66,.5,.62,fur,16,9)
  for(const [u,z]of [[21.66,-1.62],[21.36,-2.2]])room.ball(u,1.83,z,.12,.13,.09,fur,10,7)
  on(.5,.95);for(const [u,z]of [[21.27,-1.53],[21.05,-1.79]]){room.ball(u,1.52,z,.055,.062,.055,0xd9a92a,12,8);room.ball(u-.03,1.52,z+.03,.03,.04,.03,0x111114,8,6)}
  // ダウンライトと空調の吹出し。
  on(1,1.55,2);for(const u of [1.6,3.7,5.8,7.9,10,12.1,15.2,17.4,19.6,21.8])for(const z of [-1.5,-4.1])room.slab(u-.055,u+.055,top-.006,z-.055,z+.055,0xfff3da)
  on(.36,.66);for(const [u,z]of [[3.0,-1.1],[7.9,-1.35],[11.2,-1.6],[20.2,-1.5],[22.9,-1.2]]){room.box(u-.5,u+.5,top-.03,top-.004,z-.28,z+.28,0xf0efec);for(const s of [-1,1])room.box(u-.44,u+.44,top-.036,top-.03,z+s*.2-.022,z+s*.2+.022,0x3b3d3f)}
  // ATMコーナー。機器の配置は確認できず、壁・床・天井だけを置く。
  on(.34,.74);room.slab(23.7,26.95,.012,-3.4,-.02,0xa4a29e).slab(23.7,26.95,2.9,-3.4,-.02,0xe4e3df).panel(23.7,26.95,0,2.9,-3.4,0xd8d8d5,wash).side(23.7,0,2.9,-3.4,-.02,0xdcdcd9).side(26.95,0,2.9,-3.4,-.02,0xdcdcd9)
  on(1,1.5,2);for(const u of [24.5,26.1])room.slab(u-.6,u+.6,2.894,-1.7,-1.62,0xf4f7ff)
}

const P0=(b,u,z)=>b.P(u,3.18,z)
function facade(b,C){
  const {skin,print,glass,on}=b
  const mull=(x,a=.026,z=.112,t=steel)=>skin.box(x-a,x+a,low,cap,-.03,z,t,{top:false,bottom:false})
  function pipe(x){
    skin.tube([[x,.02,.25],[x,3.18,.25]],.033,black,8)
    for(const y of [.32,1.02,1.72,2.42,3.0])skin.box(x-.008,x+.008,y-.008,y+.008,.1,.25,black,{top:true})
  }
  function bay(l,from,to,doors){
    for(let j=from;j<=to;j++)mull(l+pitch*j)
    for(let j=from;j<to;j++){
      const a=l+pitch*j+.026,e=l+pitch*(j+1)-.026,d=doors===j||doors+1===j
      skin.box(a,e,2.542,2.614,-.02,.104,steel);skin.box(a,e,low,d?.02:.075,-.02,.096,steel);skin.box(a,e,3.09,cap,-.02,.12,0x4a474a)
      glass(a,e,2.614,3.09,sash)
      if(d){
        skin.box(a,e,.012,.33,.0,.07,silver);skin.box(a,e,2.44,2.542,0,.07,silver);const w=.072
        skin.box(a,a+w,.33,2.44,0,.07,silver);skin.box(e-w,e,.33,2.44,0,.07,silver);glass(a+w,e-w,.33,2.44,.03)
      }else glass(a,e,.075,2.542,sash)
    }
  }
  bay(.468,0,8,3);bay(9.565,0,8,-9)
  // 区画5。左端の1枚分は窓ではなく溝付きの濃い面で、柱から続く。
  skin.box(18.653,19.7,low,cap,0,.163,charcoal);for(let u=18.72;u<19.69;u+=.096)skin.box(u-.013,u+.013,low,cap,.163,.178,0x303138,{top:false,bottom:false})
  bay(18.653,1,5,-9)
  for(const x of [.44,2.501,6.567,8.655,9.53,12.6145,14.6475,17.74,19.72,22.719,26.82])pipe(x)
  // ATM側の自動引戸と幕板。
  skin.box(23.735,26.785,2.5,cap,-.03,.13,fascia).box(23.735,26.785,2.94,2.955,.13,.137,0x827b73);skin.box(24.62,24.9,2.575,2.635,.13,.2,0x24252a);skin.box(24.635,24.885,2.59,2.624,.2,.203,0xd8d7cf)
  for(const [a,e]of [[23.76,24.75],[24.765,25.755]]){
    const w=.105;skin.box(a,e,.015,.345,.0,.075,fascia).box(a,e,2.4,2.5,0,.075,fascia).box(a,a+w,.345,2.4,0,.075,fascia).box(e-w,e,.345,2.4,0,.075,fascia);glass(a+w,e-w,.345,2.4,.036)
    skin.lathe(a+.16,.08,[[.018,.09],[.018,.1]],0x807a74,8)
  }
  skin.box(25.755,25.86,low,2.5,-.03,.11,fascia).box(26.735,26.785,low,2.5,-.03,.11,fascia).box(25.86,26.735,low,.12,-.03,.1,fascia);glass(25.86,26.735,.12,2.5,sash)
  skin.box(23.7,26.8,low,.012,-.05,.16,0x6b6864)
  // 手動扉の引手・錠・沓摺。
  for(const x of [4.455,4.615]){skin.tube([[x,.87,.07],[x,.875,.125],[x,.9,.135],[x,1.31,.135],[x,1.335,.125],[x,1.34,.07]],.016,0xc4c3c0,8)}
  skin.box(4.58,4.655,.64,.85,.07,.112,black);skin.box(3.54,5.53,low,.012,-.05,.14,0x6b6864)
  for(const x of [4.32,4.78])skin.lathe(x,.074,[[.02,.07],[.02,.075]],0x89857f,8)
  // 柱の投光器。
  for(const x of [9.1,18.95]){skin.box(x-.04,x+.04,2.56,2.66,.17,.2,black);skin.tube([[x,2.6,.2],[x,2.6,.27],[x+.09,2.585,.36]],.03,black,8);skin.tube([[x+.05,2.592,.32],[x+.16,2.565,.45]],[.05,.062],0x24262b,10)}
  // 足元。扉前の溝蓋と、管の根元の鋼板。
  for(const [l,r]of [[3.4,5.7],[22.9,25.95]]){skin.slab(l,r,.012,.19,.42,0x3a3b3e);for(let u=l+.03;u<r-.02;u+=.05)skin.slab(u,u+.022,.016,.2,.41,0x8b8a88)}
  for(const u of [2.501,6.567,8.95,10.1,12.6145,14.6475,18.1,19.4,22.5,26.95])skin.slab(u-.28,u+.28,.014,.2,.68,0x7f8b8e)

  // 棟の軒裏は黒く、4.55m間隔で小さな下向き灯が並ぶ（West-11・12の4灯の方向から位置を計算）。
  skin.quad(P0(b,-27.2,0),P0(b,-27.2,2.93),P0(b,27.3,2.93),P0(b,27.3,0),0x26272c)
  on(.7,1.7,2);for(let i=-6;i<6;i++){const u=2.53+4.55*i,n=12;for(let k=0;k<n;k++){const q=j=>b.P(u+.045*Math.cos(j*TAU/n),3.176,1.47+.045*Math.sin(j*TAU/n));b.room.quad(b.P(u,3.176,1.47),q(k),q(k+1),b.P(u,3.176,1.47),0xfff0d2)}}

  // 掲示。明るさは庇の陰の昼と、店内灯が透ける夜。
  on(.74,.66)
  const g=.036,put=(c,l,r,y,h,z=g)=>print(c,[l,r,y,h,z])
  put(C.aed,.893,1.107,1.98,2.285);put(C.tips,1.741,2.152,1.8,2.43);put(C.case,1.796,2.096,.726,1.198)
  put(C.store,3.62,5.44,2.665,2.885);put(C.cats,2.72,3.2,1.6,1.97);put(C.yamato,5.96,6.29,1.57,1.965)
  put(C.block,3.94,4.12,1.41,1.56);put(C.courier,3.69,4.35,.985,1.15);put(C.left,4.17,4.38,1.15,1.29);put(C.stamp,5.02,5.31,1.68,2.14);put(C.hand,5.085,5.195,1.405,1.585);put(C.right,4.75,4.96,1.15,1.29);put(C.baggage,4.8,5.47,.98,1.145)
  put(C.tips,6.92,7.33,1.75,2.39);put(C.hours,6.92,7.33,1.35,1.685);put(C.price,7.86,8.37,1.615,2.38)
  put(C.tips,10.78,11.19,1.78,2.42);put(C.tips,15.84,16.25,1.78,2.42)
  for(const u of [1.12,1.77,2.07,2.8,3.1,3.36,3.87,4.17,4.98,5.28,5.78,6.11,6.42,6.97,7.27,7.94,8.25])put(C.dot,u-.016,u+.016,1.294,1.326)
  for(let j=0;j<13;j++){const l=j<8?9.565+pitch*j:18.653+pitch*(j-7);if(j<12)for(const u of [.32,.7])put(C.dot,l+u-.016,l+u+.016,1.294,1.326)}
  put(C.money,25.94,26.62,1.87,2.2);put(C.banks,26.03,26.53,1.31,1.87);put(C.pocket,26.03,26.53,.88,1.21);put(C.time,24.12,24.46,1.51,1.735,.042);put(C.guide,24.09,24.49,1.19,1.51,.042);put(C.nocat,23.86,24.14,.96,1.19,.042);put(C.warn,23.875,23.97,1.22,1.385,.042)
  for(const u of [24.68,25.66])put(C.no,u-.047,u+.047,.85,.944,.08)

  // のぼり。白い注水台座と、傾いた旗。区画3は窓の内側、区画4も窓の内側に立つ。
  const flag=(c,p,base,pole)=>{
    on(.62,.8);print(c,p,{outside:false});on(.44,.8);b.room.tube(pole,.012,0xeeefec,8)
    b.room.lathe(base[0],base[1],[[.2,.012],[.225,.05],[.21,.11],[.12,.15],[.03,.17],[.03,.24]],0xe9ecea,18)
  }
  const {P}=b
  flag(C.flagFrames,[P(1.2,.4,-.34),P(1.93,.48,-.34),P(1.98,2.36,-.4),P(1.4,2.36,-.4)],[1.02,-.42],[[1.05,.2,-.42],[1.22,1.2,-.4],[1.38,2.42,-.42]])
  flag(C.flag,[P(9.92,.36,-.2),P(10.43,.36,-.2),P(10.33,2.18,-.24),P(9.88,2.18,-.24)],[10.5,-.3],[[10.48,.2,-.27],[10.43,1.3,-.24],[10.35,2.25,-.25]])
  on(.44,.8);b.room.tube([[9.86,2.22,-.25],[10.4,2.24,-.25]],.008,0xeeefec,6)
}

// 閉場時の白いコーン三本と青白のバー。壁から0.6m以内で、通路の幅は変えない。
function cones(b){
  const {skin}=b
  const cone=(u,z)=>{skin.turned(u,z,.38,.38,.012,.04,.5,0xd9d9d6);skin.turned(u,z,.36,.36,.04,.075,.62,0x26272b);skin.lathe(u,z,[[.155,.075],[.15,.12],[.118,.15],[.034,.69],[.026,.71],[0,.712]],0xe6e8e8,18)}
  cone(23.62,.62);cone(26.02,.62);cone(26.88,.52)
  const at=t=>[26.02+.86*t,.665+.0*t,.62-.1*t]
  skin.tube([at(0),at(1)],.017,0xe8e9ea,8);for(const t of [.22,.62])skin.tube([at(t),at(t+.12)],.0185,0x2360b4,8)
}

export function gateWest(meshes,light,mobile){
  const shell=meshes.find(m=>m.name==='一般施設205')
  if(!shell||meshes.some(m=>m.name.startsWith('西ゲート 宅配')))return
  const b=serviceKit(meshes,light,'西ゲート 宅配・手荷物預かり',frame(-461.7147,-172.9532,-.98878098,-.14937262),{venue:shell.geometry.attributes.venue.getX(0),slot:44,mobile})
  const C=print(b)
  interior(b,C);facade(b,C);cones(b);b.done()
}
