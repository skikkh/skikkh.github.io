// くら寿司 大阪・関西万博店の風除室・待合・客席。近づいたときだけ kura-visit.js から読む。
// 写真は配信しない。標章は線図、文字は写真で読めたものだけを描く。
import {hira,kura,english,seal} from './kura-visit-mark.js'
const tau=Math.PI*2
const oak=0xb58d5c,walnut=0x8a6a4c,pine=0xe0b777,steel=0xb9bab8,navy=0x21263d,blue=0x223088,white=0xf1eee9,black=0x17181b,mat=0x2a3a66
const H=1.52,DECK=.9,FASCIA=1.32

function markPath(c,groups){c.beginPath();for(const g of groups)for(const l of g){for(let i=0;i<l.length;i+=2)i?c.lineTo(l[i],l[i+1]):c.moveTo(l[0],l[1]);c.closePath()}}
function drawMark(c,x,y,w,{ink='#15161a',red='#c3202c',words=false}={}){
 c.save();c.translate(x,y);c.scale(w/690,w/690);c.translate(-18,-14)
 for(const [g,col] of [[[...hira,...kura,...(words?english:[])],ink],[seal,red]]){markPath(c,g);c.fillStyle=col;c.fill('evenodd')}
 c.restore()
}
// 28枚の寿司の並び（公式の待合写真を左から右、上から下へ読んだ種類）
// ま=赤身 ほ=淡い白身 た=玉子 い=白 軍=いくら え=海老 て=細巻 さ=橙の魚
const wall=['まほたいま軍まえ','たまえまほてさま','ま軍さてたまえい','いてほまさ軍たま'].map(r=>[...r])

export function kuraRoom(T,kit,env,{at,plan,posts,belts,boards}){
 const {fill,words,dot,shape,jp,latin}=kit,mobile=env.mobile,serif='Georgia,"Times New Roman",serif'
 const {ceil:CEIL,dark:DARK}=plan,[doorX,doorW]=plan.door,[innerX,innerW]=plan.inner
 const names=['マラビ','サーモンカルパッチョ','ボクスティ','ルカイマット','マラコフ','鴨トリュフソース','パパロティ','サンデーロースト','タリアータ']
 const dish=(c,x,y,r,i)=>{
  dot(c,x,y,r*1.5,r,'#f4f5f6');dot(c,x,y,r*1.36,r*.88,'#fff')
  const tones=['#c9743a','#e08a72','#d9b25c','#a8552c','#e2a24d','#7a3a2a','#c98d4e','#8a4a30','#b34a3a']
  dot(c,x-r*.25,y,r*.55,r*.42,tones[i%9]);dot(c,x+r*.4,y-r*.08,r*.42,r*.36,tones[(i*4+3)%9]);dot(c,x+r*.1,y+r*.3,r*.3,r*.16,i%3?'#6f9a45':'#e8d9b0')
 }
 const site={at,key:'27',id:'169',doors:[plan.door,plan.inner]}
 const store={
  lamp:()=>[1.04,.955,.83],
  print(cell){
   // 店の文字はすべて実店舗の写真で読めた文言
   cell('touch',360,236,(c,w,h)=>{
    fill(c,0,0,w,h,'#eef3f4')
    for(let i=0;i<9;i++){const x=8+(i%3)*84,y=8+Math.floor(i/3)*58;fill(c,x,y,80,54,'#fff');dish(c,x+44,y+22,18,i);fill(c,x,y+39,80,15,'#241a16');words(c,names[i],x+40,y+50,9.5,'#fff',{align:'center',max:76})}
    fill(c,8,184,122,13,'#b8272d');fill(c,134,184,122,13,'#b8272d');words(c,'前へ',69,194,10,'#fff',{align:'center'});words(c,'次へ',195,194,10,'#fff',{align:'center'})
    ;['おすすめ','価格','にぎり','軍艦巻き物','サイドメニュー','デザートドリンク','注文履歴'].forEach((t,i)=>{fill(c,8+i*36,202,34,26,i?'#fbfaf5':'#8f8a42');words(c,t,25+i*36,219,7,i?'#333':'#fff',{align:'center',max:31})})
    fill(c,264,8,88,40,'#fff');words(c,'投入皿数',268,18,8,'#333');words(c,'0皿',272,40,17,'#222');words(c,'Game  Win',312,18,7,'#444');words(c,'0',330,40,16,'#222')
    fill(c,264,52,88,132,'#fff');fill(c,264,52,88,5,'#c0242c');words(c,'約70種類',308,78,16,'#d02a2e',{align:'center',weight:800});words(c,'大集結した',308,94,11,'#333',{align:'center'});words(c,'世界のメニュー！',308,108,10,'#333',{align:'center'})
    fill(c,268,132,80,14,'#d13a35');words(c,'大使館おすすめ',308,143,10,'#fff',{align:'center'});fill(c,268,149,80,14,'#3266b8');words(c,'メッセージ',308,160,10,'#fff',{align:'center'})
    fill(c,264,206,88,24,'#c22a2c');words(c,'お会計を確認',308,222,12,'#fff',{align:'center'})
   })
   cell('worldA',520,300,(c,w,h)=>world(c,w,h,['アジア　Asia','アジア　Asia','アジア　Asia'],0))
   cell('worldB',520,300,(c,w,h)=>world(c,w,h,['欧州　Europe','欧州　Europe','欧州/北欧　Europe'],4))
   function world(c,w,h,heads,seed){
    fill(c,0,0,w,h,'#fdfdfc');c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,16);c.quadraticCurveTo(w*.6,34,w*.32,12);c.quadraticCurveTo(w*.12,2,0,18);c.fillStyle='#2f6db4';c.fill()
    c.beginPath();c.moveTo(0,h);c.lineTo(w,h);c.lineTo(w,h-22);c.quadraticCurveTo(w*.7,h-4,w*.42,h-22);c.quadraticCurveTo(w*.2,h-34,0,h-16);c.fillStyle='#c3202c';c.fill()
    for(let r=0;r<3;r++){words(c,'●'+heads[r],16,40+r*84,9,'#222');for(let i=0;i<4;i++){const x=48+i*84,y=68+r*84;dish(c,x,y,20,i+r*4+seed);fill(c,x-38,y-26,16,10,['#c62b2f','#1d4f9b','#2b7a43','#e2b13a'][(i+r+seed)%4]);fill(c,x-38,y+24,60,2,'#a9a9a4')}}
    words(c,'EXPO2025',420,58,8,'#c3202c',{align:'center'});words(c,'回転ベルトは、',428,92,22,'#1d1d1f',{align:'center',weight:700,max:150});words(c,'世界を一つに。',428,122,22,'#1d1d1f',{align:'center',weight:700,max:150})
    words(c,'The conveyor belt can unite the world as one.',428,136,6.5,'#444',{align:'center',max:150});words(c,'くら寿司で世界のメニューを味わおう！',428,152,8.5,'#222',{align:'center',max:150})
    dot(c,378,196,24,24,'#2467b0');words(c,'全',378,184,8,'#fff',{align:'center'});words(c,'70',378,203,18,'#fff',{align:'center',weight:800});words(c,'種類',378,214,7,'#fff',{align:'center'})
    words(c,'ALL320円',456,198,20,'#c3202c',{align:'center',weight:800,max:100});words(c,'320yen each (tax included)',456,212,6.5,'#333',{align:'center',max:100})
    drawMark(c,48,h-18,17,{ink:'#fff',red:'#fff'})
   }
   cell('gift',520,300,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);for(const [t,k] of [[0,'#f4a9c8'],[.5,'#fbe8f1'],[1,'#a9cdf0']])g.addColorStop(t,k);c.fillStyle=g;c.fillRect(0,0,w,h)
    words(c,'～回転レーンでプレゼントが届く！～',230,30,17,'#5a2a6a',{align:'center',max:400});words(c,'プレゼント',34,86,42,'#e0356e',{weight:900,line:'#fff',width:6});words(c,'システム',256,86,42,'#2f6db4',{weight:900,line:'#fff',width:6});words(c,'Gift System',40,108,13,'#5a2a6a')
    words(c,'映像と音と共にスペシャルメニューをお届け！',230,142,17,'#33244a',{align:'center',max:410})
    for(let i=0;i<3;i++){fill(c,18+i*138,160,130,96,'#fff');fill(c,18+i*138,160,130,20,'#2f6db4');words(c,'❶❷❸'[i],26+i*138,176,15,'#fff');for(let j=0;j<4;j++)fill(c,28+i*138,192+j*10,90-j*14,4,'#8a8f98');fill(c,60+i*138,232,50,18,'#c7ddea')}
    for(let i=0;i<4;i++){fill(c,440,14+i*70,70,64,'#fff');dish(c,475,44+i*70,20,i+2)}
   })
   cell('goods',520,300,(c,w,h)=>{
    fill(c,0,0,w,h,'#eef6fb');fill(c,0,0,w,8,'#c3202c');words(c,'～くら寿司でしか手に入らない！～',260,28,14,'#2f3a55',{align:'center'});words(c,'オリジナルグッズ好評販売中！',268,66,31,'#cf2b30',{align:'center',weight:900,max:440})
    for(let r=0;r<2;r++)for(let i=0;i<3;i++){const x=16+i*166,y=86+r*92;fill(c,x,y,158,84,'#fff');fill(c,x,y,158,12,'#8fc4e4')}
    fill(c,34,110,30,42,'#2e63ab');dot(c,120,134,20,14,'#8c9f49');fill(c,204,108,34,46,'#d43b38');words(c,'KURA',221,134,11,'#fff',{align:'center'});fill(c,268,116,26,36,'#f0f0ee')
    fill(c,366,106,52,52,'#f4efe6');drawMark(c,376,116,30);dot(c,452,132,17,17,'#fff');dot(c,452,132,12,8,'#d43b38')
    for(let i=0;i<6;i++){fill(c,24+i*52,202,46,40,['#efb6c8','#54a2d0','#c93a36','#e9d7b4','#c93a36','#2f6db4'][i]);words(c,'KURA',47+i*52,226,10,'#fff',{align:'center'})}
    dot(c,392,218,15,15,'#cde3ef');dot(c,456,220,13,17,'#cb3a3a');words(c,'★ご購入はタッチパネルから！　Please order from the touch panel.',16,288,13,'#c3202c',{max:480})
   })
   cell('till',250,150,(c,w,h)=>{fill(c,0,0,w,h,'#dfe9f2');drawMark(c,84,28,82)})
   cell('screen',420,236,(c,w,h)=>{fill(c,0,0,w,h,'#fafcff');drawMark(c,150,54,124)})
   cell('takeout',300,170,(c,w,h)=>{fill(c,0,0,w,h,'#2f7fc4');fill(c,0,0,w,24,'#eaf4fb');words(c,'便利にご予約！',10,18,14,'#2a5fa0');words(c,'スマホで',14,76,42,'#fff',{weight:900});words(c,'お持ち帰り',14,124,38,'#fff',{weight:900,max:200});dot(c,254,88,34,34,'#eef4f8');dot(c,254,92,24,15,'#d2483e');fill(c,0,146,w,24,'#e8483c');words(c,'お土産にもぴったり！',10,163,15,'#fff')})
   cell('kioskA',260,150,(c,w,h)=>{fill(c,0,0,w,h,'#f8f8f6');fill(c,0,0,w,30,'#c62a30');for(let i=0;i<5;i++)fill(c,16,46+i*18,[190,214,150,206,120][i],7,'#8f8a86')})
   cell('kioskB',260,170,(c,w,h)=>{fill(c,0,0,w,h,'#eef2f4');fill(c,14,18,w-28,42,'#fff');for(let i=0;i<2;i++)fill(c,28,28+i*14,150-i*50,6,'#7d8790');fill(c,24,82,96,54,'#2f6db4');fill(c,140,82,96,54,'#c62a30')})
   const stand=(c,w,h,top,en,arrow,sub)=>{fill(c,0,0,w,h,'#fbfaf6');words(c,top,w/2,52,37,'#1b1b1d',{align:'center',weight:700,face:'"Hiragino Mincho ProN","Yu Mincho",serif',max:w-16});words(c,en,w/2,74,15,'#333',{align:'center'});c.save();c.translate(w/2,130);c.scale(arrow,1);shape(c,[[-34,-6],[8,-6],[8,-24],[36,0],[8,24],[8,6],[-34,6]],'#1b1b1d');c.restore();words(c,sub,w/2,196,14,'#333',{align:'center',max:w-14})}
   cell('guide',136,300,(c,w,h)=>stand(c,w,h,'ご案内','Guide',-1,'Guide'))
   cell('reception',136,300,(c,w,h)=>stand(c,w,h,'受　付','Reception',1,'Self Check-in'))
   cell('doorText',300,470,(c,w)=>{
    drawMark(c,68,8,164,{ink:'#f5f5f2',red:'#f5f5f2'})
    words(c,'一皿',96,196,36,'#f5f5f2',{align:'right',weight:800});words(c,'150',102,198,56,'#f5f5f2',{weight:900,face:latin});words(c,'円~',196,196,30,'#f5f5f2',{weight:800});words(c,'(税込)',198,166,13,'#f5f5f2');words(c,'10:00~21:00',w/2,240,30,'#f5f5f2',{align:'center',weight:600});words(c,'但し入店は20:30迄',w/2,268,20,'#f5f5f2',{align:'center'})
   })
   cell('price',300,440,(c,w,h)=>{
    fill(c,0,0,w,h,'#f8f8f6');fill(c,0,0,w,14,'#c8242e');words(c,'一皿',16,86,38,'#1d1e22',{weight:800});words(c,'150',86,92,70,'#1d1e22',{weight:900,face:latin,max:122});words(c,'(税込)',232,48,15,'#1d1e22');words(c,'円～',212,90,40,'#1d1e22',{weight:800,max:78})
    words(c,'one plate 150yen (tax included)',w/2,116,14,'#444',{align:'center'});fill(c,18,138,w-36,17,'#c8242e');words(c,'営業時間 / Business hours',w/2,151,11,'#fff',{align:'center'})
    words(c,'10:00 ～ 21:00',w/2,200,36,'#1d1e22',{align:'center',weight:800,max:260});words(c,'※入店は 20:30 まで',w/2,230,19,'#1d1e22',{align:'center'});words(c,'(10:00AM ～ 9:00PM)',w/2,258,19,'#333',{align:'center'});words(c,'(Last entry: 8:30 PM)',w/2,277,12,'#333',{align:'center'})
    fill(c,18,294,126,14,'#2f6db4');fill(c,158,294,124,14,'#2f6db4');for(let i=0;i<20;i++){const x=24+(i%4)*29+(i>11?(i%2)*0+136:0),y=318+Math.floor((i%12)/4)*20;fill(c,x,y,24,14,['#c62a30','#2f6db4','#2f8a4c','#e08a2e','#444'][i%5])}
    words(c,'Please note that electronic money services not available.',w/2,414,9,'#333',{align:'center',max:260});fill(c,0,h-10,w,10,'#2f6db4')
   })
   cell('banner',372,440,(c,w,h)=>{fill(c,0,0,w,h,'#f6f5f3');words(c,'回転',w/2,126,104,'#d5303a',{align:'center',weight:900,max:226});words(c,'寿司',w/2,246,104,'#515258',{align:'center',weight:900,max:226});words(c,'JAPANESE',w/2,332,56,'#6d6e73',{align:'center',weight:700,face:latin,max:300});words(c,'REVOLVING',w/2,378,52,'#cf343d',{align:'center',weight:700,face:latin,max:312});words(c,'SUSHI BAR',w/2,424,52,'#6d6e73',{align:'center',weight:700,face:latin,max:312})})
   cell('cup',150,96,(c,w,h)=>{fill(c,0,0,w,h,'#f5f5f2');drawMark(c,6,14,62);c.save();c.translate(112,50);emblem2d(c,31,'#17181b','#f5f5f2');c.restore()})
   function emblem2d(c,r,ink,paper){dot(c,0,0,r,r,ink);dot(c,0,0,r*.72,r*.72,paper);for(const s of [-1,1])shape(c,chevron.map(([x,y])=>[x*s*r*.66,y*r*.66]),ink)}
   cell('toilet',190,60,(c)=>{shape(c,[[4,30],[24,12],[24,23],[44,23],[44,37],[24,37],[24,48]],'#f4f4f1');for(const [x,k] of [[78,0],[112,1],[146,2]]){dot(c,x,13,6,6,'#f4f4f1');if(k===1)shape(c,[[x,20],[x+13,44],[x-13,44]],'#f4f4f1');else fill(c,x-7,21,14,20,'#f4f4f1');fill(c,x-6,42,4,12,'#f4f4f1');fill(c,x+2,42,4,12,'#f4f4f1');if(k===2){c.beginPath();c.arc(x,44,11,0,tau);c.strokeStyle='#f4f4f1';c.lineWidth=3;c.stroke()}}})
   cell('card',90,120,(c,w,h)=>{fill(c,0,0,w,h,'#f4f1ea');fill(c,0,0,w,8,'#c8242e');fill(c,0,h-12,w/2,12,'#2f6db4');fill(c,w/2,h-12,w/2,12,'#c8242e');dish(c,45,58,20,3);fill(c,10,18,40,6,'#c8242e');fill(c,10,28,60,5,'#555');fill(c,10,88,50,7,'#c8242e')})
   cell('board',130,110,(c,w,h)=>{fill(c,0,0,w,h,'#101a33');for(let i=0;i<5;i++){fill(c,10,14+i*19,46,9,i%2?'#3f79c4':'#5aa0d8');fill(c,66,14+i*19,[50,36,44,30,48][i],9,'#d5dde8')}})
   for(let n=1;n<=68;n++)cell('n'+n,58,34,(c,w,h)=>{words(c,String(n).padStart(2,'0'),w/2,28,31,'#fff',{align:'center',weight:700,face:serif})})
  },
  build(k){build(k)}
 }
 const chevron=[[-.97,0],[-.1,.82],[-.13,.27],[-.4,0],[-.13,-.27],[-.1,-.82]]

 function build(k){
  const {quad,tri,box,card,tube,post,within,shadow,pane,film,moving,autoDoor,random}=k
  const wood=(l,r,b,h,f,e,tone=walnut,skip='')=>box(l,r,b,h,f,e,tone,25,skip)
  const plank=(l,r,b,h,f,e,skip='')=>box(l,r,b,h,f,e,pine,26,skip)
  const {left,right,front,back,pitch,near,deep}=plan,y0=.03
  // 標章の線図を任意の面へ置く。place(x,y,z) は画素(右,下)と浮きから店の座標へ。
  const v2=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push(new T.Vector2(l[i],l[i+1]));return o}
  function glyph(groups,place,tone,kind=0,thick=0){
   for(const g of groups){
    const [o,...h]=g.map(v2),all=[o,...h].flat()
    for(const t of T.ShapeUtils.triangulateShape(o,h))tri(...t.map(i=>place(all[i].x,all[i].y,thick)),tone,kind)
    if(thick)for(const l of [o,...h])for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];quad(place(a.x,a.y,0),place(b.x,b.y,0),place(b.x,b.y,thick),place(a.x,a.y,thick),tone,kind)}
   }
  }
  const text=(n,x,y,d,w,h)=>film(x-w/2,x+w/2,y,y+h,d,'n'+n)

  // ---- 床・壁・天井 ----
  quad([left,y0,front],[right,y0,front],[right,y0,back],[left,y0,back],0xa8a39c,23)
  const wallTone=0xa27a58
  quad([left,y0,front],[13.5,y0,front],[13.5,CEIL,front],[left,CEIL,front],wallTone,25)
  // 裏の高窓。外側と同じ3組・各5枚。u=13.33 の樋より先は事務側。
  const banks=[[-3.12,1.63],[2.58,7.33],[8.29,13.04]],lo=3.47,hi=4.17
  quad([left,y0,back],[14.3,y0,back],[14.3,lo,back],[left,lo,back],wallTone,25)
  quad([left,hi,back],[14.3,hi,back],[14.3,CEIL,back],[left,CEIL,back],wallTone,25)
  for(const [a,b] of [[left,-3.12],[1.63,2.58],[7.33,8.29],[13.04,14.3]])quad([a,lo,back],[b,lo,back],[b,hi,back],[a,hi,back],wallTone,25)
  for(const [a,b] of banks){
   quad([a,lo,back+.1],[b,lo,back+.1],[b,hi,back+.1],[a,hi,back+.1],0xeef4fb,20)
   quad([a,lo,back],[b,lo,back],[b,lo,back+.1],[a,lo,back+.1],0xe9e6df)
   for(let i=0;i<=5;i++){const x=a+(b-a)*i/5;box(x-.03,x+.03,lo,hi,back+.02,back+.09,0xdfe0de,0,'k')}
   for(const y of [lo,hi-.05])box(a,b,y,y+.05,back+.02,back+.09,0xdfe0de,0,'k')
  }
  // 提灯の壁。奥の一列だけ腰壁が木目（カウンター席の写真）。
  const lanternWall=(b,h,f,e,tone,kind)=>quad([left,b,e],[left,b,f],[left,h,f],[left,h,e],tone,kind)
  lanternWall(y0,CEIL,front,back,0xe3e4e6,30)
  within(left,16.55,Math.PI/2,()=>wood(0,3.45,y0,1.52,-.03,0,walnut,'k'))
  // 木目の天井と、一段下がった黒い帯
  quad([left,CEIL,front],[right,CEIL,front],[right,CEIL,back],[left,CEIL,back],0xb07a45,27)
  const [s0,s1]=plan.strip,end=left+.02
  quad([end,DARK,s0],[right,DARK,s0],[right,DARK,s1],[end,DARK,s1],0x372e27,28)
  quad([12.7,DARK,front],[right,DARK,front],[right,DARK,s0],[12.7,DARK,s0],0x372e27,28)
  for(const [a,b] of [[[end,s0],[12.7,s0]],[[12.7,s0],[12.7,front]],[[end,s1],[right,s1]],[[end,s0],[end,s1]]])quad([a[0],DARK,a[1]],[b[0],DARK,b[1]],[b[0],CEIL,b[1]],[a[0],CEIL,a[1]],0x2c251f)
  // 提灯の壁ぎわに下がる黒い幕板。奥の円はここで半分に切れる。
  box(end,end+.05,DARK-.33,DARK,s0,s1,0x26231f,0,'t');quad([end+.052,DARK-.33,s0],[end+.052,DARK-.33,s1],[end+.052,DARK,s1],[end+.052,DARK,s0],0x26231f,35)
  const disc=(x,y,d,r0,r1,tone,kind,n=mobile?40:72)=>{for(let i=0;i<n;i++){const a=tau*i/n,b=tau*(i+1)/n,p=(r,t)=>[x+r*Math.cos(t),y,d+r*Math.sin(t)];r0?quad(p(r0,a),p(r0,b),p(r1,b),p(r1,a),tone,kind):tri([x,y,d],p(r1,a),p(r1,b),tone,kind)}}
  // 天井の皿。白い円、細い輪、中央の紋、三方の標章。壁を越える部分は表示側で切る。
  const R=plan.disc
  for(const [i,turns] of [[0,[128,8,248]],[1,[-55,62,180]],[2,[120,0,240]]]){
   const x=plan.discs[i],c=(plan.lanes[1][0]+plan.lanes[1][1])/2,y=DARK
   disc(x,y-.004,c,0,R,0xf2efe8,28)
   disc(x,y-.007,c,R*.895,R*.925,blue,28);disc(x,y-.007,c,R*.316,R*.456,blue,28)
   for(const s of [-1,1]){const q=chevron.map(([a,b])=>[x+b*R*.29,y-.007,c+a*s*R*.29]);tri(q[0],q[1],q[2],blue,28);tri(q[0],q[2],q[3],blue,28);tri(q[0],q[3],q[4],blue,28);tri(q[0],q[4],q[5],blue,28)}
   for(const t of turns){
    const a=t*Math.PI/180,o=[Math.cos(a),Math.sin(a)],r=[-o[1],o[0]],m=.00185*(R/4)
    glyph([...hira,...kura,...seal],(px,py)=>{const s=(px-345)*m,u=R*.67-(py-272)*m;return [x+o[0]*u+r[0]*s,y-.008,c+o[1]*u+r[1]*s]},blue,28)
   }
  }
  // 天井の照明・空調・点検口
  const lamp=(x,d,y,r=.055)=>{disc(x,y-.006,d,r,r*1.35,0xcfcac0,1,10);disc(x,y-.004,d,0,r,0xfff3d8,4,10)}
  for(let x=-5;x<12.5;x+=1.9)for(const d of [1.1,2.9,4.6,15.6,17.4,19.2])lamp(x+(d*3.7%1),d,CEIL)
  for(let x=-5.2;x<19.6;x+=2.4)for(const d of [6.4,8.6,11.6,13.9])lamp(x+(d*2.3%.8),d,DARK-.004)
  for(const x of [13.9,15.6,17.3,19])for(const d of [3.6,4.8])lamp(x,d,DARK)
  const aircon=(x,d,y,tone,turn=0)=>within(x,d,turn,()=>{box(-.48,.48,y-.05,y,-.48,.48,tone,0,'t');for(let i=0;i<6;i++)box(-.3,.3,y-.056,y-.05,-.26+i*.09,-.215+i*.09,0x1c1b1a,0,'t');for(const s of [-1,1]){box(-.4,.4,y-.06,y-.05,s*.42-.035,s*.42+.035,0x2b2c30,0,'t');box(s*.42-.035,s*.42+.035,y-.06,y-.05,-.34,.34,0x2b2c30,0,'t')}})
  const hatch=(x,d,y,tone)=>{for(const s of [-1,1]){box(x-.24,x+.24,y-.004,y,d+s*.23-.01,d+s*.23+.01,tone,0,'t');box(x+s*.23-.01,x+s*.23+.01,y-.004,y,d-.24,d+.24,tone,0,'t')}}
  for(const x of [9.9,-1.9])for(const d of [6.9,13]){aircon(x,d,DARK,0x3a3836);hatch(x-1.12,d+(d<10?.45:-.45),DARK,0xe4e2dc)}
  aircon(18.2,8.1,DARK,0x3a3836);hatch(18.05,9.2,DARK,0xe4e2dc)
  for(const x of [9,3,-3])for(const d of [2.9,17.4])aircon(x,d,CEIL,0xb98a58)

  // ---- 回転レーン ----
  const lanes=plan.lanes,travel=3.8
  const cups=(x,d,y,n=4)=>{box(x-n*.045,x+n*.045,y,y+.012,d-.09,d+.09,oak,25,'b');for(let r=0;r<2;r++)for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=x-(n-1)*.043+i*.086,b=d-.045+j*.09,v=y+.012+r*.088;tube([a,v,b],[a,v+.082,b],.036,0xf3f3f0,8,mobile?5:8,r===1,.039);const [l,t,rr,bb]=k.page.cells.cup,h=(l+rr)/2,cell=(i+r)%2?[l,t,h,bb]:[h,t,rr,bb],s=j?1:-1;quad([a-s*-.03,v+.012,b+s*.0405],[a-s*.03,v+.012,b+s*.0405],[a-s*.03,v+.07,b+s*.0405],[a-s*-.03,v+.07,b+s*.0405],0xffffff,7,cell)}}
  const ball=(x,y,d,r,tone)=>k.ball(x,y,d,r,tone,8,r,mobile?5:8)
  const capsules=(x,d,y)=>{
   const w=.36,f=.17,h=.26,tones=[0xf2e08a,0xf6f0e2,0xf3c3c8,0xbfe0b4,0xf7efe0,0xf5d47e]
   // 底に敷き詰め、中央だけ二段に重なる
   for(let i=0;i<(mobile?7:19);i++){const up=i>13,c=up?i-14:i%7,r=up?0:i/7|0;ball(x-(up?.17:.29)+c*.092+((i*37)%5-2)*.006,y+.045+(up?.062:0),d+(mobile||up?0:r?.065:-.065)+((i*23)%5-2)*.008,.041,tones[(i*5+r)%6])}
   for(const s of [-1,1]){pane(x-w,x+w,y,y+h,d+s*f,0xf4fbff);quad([x+s*w,y,d-f],[x+s*w,y,d+f],[x+s*w,y+h,d+f],[x+s*w,y+h,d-f],0xf4fbff,10)}
   quad([x-w,y+h,d-f],[x+w,y+h,d-f],[x+w,y+h,d+f],[x-w,y+h,d+f],0xf4fbff,10)
   for(const s of [-1,1])for(const t of [-1,1])box(x+s*w-.003,x+s*w+.003,y,y+h,d+t*f-.003,d+t*f+.003,0xe6f0f4,1,'tb')
   box(x+.24,x+.31,y,y+.07,d-.05,d+.05,0x202124)
  }
  // 抗菌寿司カバー。軸 a と面内の2軸から、皿・覆い・黒い受けを組む。
  function cover(o,a,b,c,r,kind,{base=true,n=mobile?8:14,grow=1}={}){
   const p=(u,v,w)=>[0,1,2].map(i=>o[i]+a[i]*u+b[i]*v+c[i]*w),ring=(u,q,i)=>p(u,q*Math.cos(tau*i/n),q*Math.sin(tau*i/n))
   const lathe=(rows,tone,kind)=>{for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)quad(ring(...rows[j-1],i),ring(...rows[j-1],i+1),ring(...rows[j],i+1),ring(...rows[j],i),tone,kind)}
   if(base)lathe([[0,r*1.02],[.018,r*1.1],[.03,r*1.02],[.034,r*.7]],0x1b1c20,8)
   lathe([[.036,0],[.036,r*.66],[.044,r*.86]],0xf5f5f2,8);lathe([[.044,r*.86],[.046,r*.93]],0x2f6db4,8)
   sushi(kind,p,r*grow)
   const dome=mobile?[[.045,.98],[.4,.86],[.72,.5],[.86,.0]]:[[.045,.98],[.22,.96],[.45,.84],[.66,.62],[.8,.32],[.86,0]]
   lathe(dome.map(([u,q])=>[u*r+.036,q*r]),0xf2f8fb,16)
   if(!base)lathe([[.038,r*.98],[.05,r*1.02],[.06,r*.98]],0xf4f6f6,16)
  }
  let fine=3 // 壁の見本は3段、流れる皿は2段の丸み
  const blob=(p,u,v,w,a,b,h,tone,kind=8,n=mobile?6:fine>2?10:8)=>{if(fine<3)n=Math.min(n,8);const m=fine,f=(j,i)=>{const t=Math.PI/2*j/m,q=tau*i/n;return p(u+h*Math.sin(t),v+a*Math.cos(t)*Math.cos(q),w+b*Math.cos(t)*Math.sin(q))};for(let j=0;j<m;j++)for(let i=0;i<n;i++)quad(f(j,i),f(j,i+1),f(j+1,i+1),f(j+1,i),tone,kind)}
  function sushi(kind,p,r){
   const s=r/.11,two=(tone,stripe,lift=0)=>{for(const w of [-1,1]){blob(p,.038,0,w*.024*s,.036*s,.017*s,.026*s,0xf6f2e6);blob(p,.05*s+lift,0,w*.024*s,.05*s,.021*s,.02*s,tone);if(stripe)for(let i=-1;i<2;i++)blob(p,.064*s,i*.026*s,w*.024*s,.006*s,.019*s,.009*s,stripe,8,6)}}
   if(kind==='ま')two(0xc4242c);else if(kind==='た')two(0xf0c02c);else if(kind==='い')two(0xf4f3ee);else if(kind==='さ')two(0xf07a2e,0xf7ab6c);else if(kind==='え')two(0xf3e3d2,0xe8803c);else if(kind==='ほ')two(0xf0d9c0,0xe2a988)
   else if(kind==='て')for(let i=0;i<6;i++){const a=tau*i/6,q=.043*s,v=q*Math.cos(a),w=q*Math.sin(a);tube(p(.038,v,w),p(.075*s,v,w),.019*s,0x1c201d,8,8,false);blob(p,.07*s,v,w,.017*s,.017*s,.005*s,0xf4f1e6,8,8);blob(p,.075*s,v,w,.007*s,.007*s,.004*s,0xc82a30,8,6)}
   else if(kind==='軍')for(const w of [-1,1]){tube(p(.038,-.026*s,w*.026*s),p(.038,.026*s,w*.026*s),.02*s,0x1d241f,8,8);for(let i=0;i<7;i++)blob(p,.055*s,(-.03+i*.01)*s,(w*.026+(i%2?.007:-.007))*s,.008*s,.008*s,.009*s,0xef6a22,8,5);blob(p,.055*s,.03*s,w*.026*s,.012*s,.014*s,.008*s,0x6fa04a,8,6)}
   else{blob(p,.04,-.01,0,.05*s,.04*s,.03*s,0xb9713a);blob(p,.045,.035*s,.015,.024*s,.024*s,.022*s,0x7fa04a)}
  }
  const kinds=['ま','さ','料','た','え','料','い','ほ']
  for(const [lk,[a,b]] of lanes.entries()){
   const mid=(a+b)/2,e=near-.05
   for(const s of [-1,1]){
    const f=s<0?a:b,z=v=>f-s*v // z(0)=客席側の面、正は内側
    const strip=(y,h,v,tone,kind,l=left,r=e)=>quad([l,y,z(v)],[r,y,z(v)],[r,h,z(v)],[l,h,z(v)],tone,kind)
    const flat=(y,v,w,tone,kind)=>quad([left,y,z(v)],[e,y,z(v)],[e,y,z(w)],[left,y,z(w)],tone,kind)
    strip(y0,.72,0,walnut,25);strip(.72,DECK,.0,0x9d9c98,1);flat(DECK,0,.05,steel,1)
    flat(DECK-.012,.05,.37,0x2a2b2e,8);flat(DECK,.37,.42,steel,1)
    // 上段の直行レーン。金属の縁と棚。
    strip(1.1,1.155,.03,steel,1);flat(1.155,.03,.24,0xd2d1cc,1);flat(1.1,.03,.24,0x8f8e8a,1)
    // 波板の光る背面
    strip(DECK,1.1,.425,0xfff0cc,21);strip(1.155,FASCIA,.425,0xfff0cc,21)
    // 上の木製の箱と灯り
    strip(FASCIA,H,0,walnut,25);flat(FASCIA,0,.43,0x77716a,0);flat(FASCIA-.004,.3,.36,0xffe9bf,4);flat(1.096,.17,.21,0xffe9bf,4)
    for(let i=0;i<20;i++){const x=near-.475-i*.95;if(x<left+.1)break;box(x-.045,x+.045,FASCIA+.09,FASCIA+.16,z(.0)-(s<0?.004:0),z(.0)+(s<0?0:.004),0x0d0d0f,0,s<0?'k':'f')}
    // 流れる寿司。端の先は表示側で切る。
    fine=2
    moving(3,s,()=>{
     const n=Math.ceil((e-left+travel*2)/travel)
     for(let j=-1;j<n;j++)for(let i=0;i<(mobile?4:8);i++){
      const x=left+j*travel+(mobile?i*.95:Math.floor(i/2)*.95+(i%2)*.27)+.3
      if(x<left-travel||x>e+travel)continue
      cover([x,DECK-.008,z(.21)],[0,1,0],[0,0,1],[1,0,0],.105,kinds[(i*(mobile?2:1)+lk*3+(s>0?4:0))%8],{n:mobile?8:12})
      if(!mobile&&i%2===0){const m=x+.135;quad([m-.035*s*-1,DECK+.02,z(.21)],[m+.035*s*-1,DECK+.02,z(.21)],[m+.035*s*-1,DECK+.13,z(.21)],[m-.035*s*-1,DECK+.13,z(.21)],0xffffff,7,'card');box(m-.05,m+.0,DECK+.005,DECK+.03,z(.21)-.02,z(.21)+.02,0x2f6db4,8,'b');box(m,m+.05,DECK+.005,DECK+.03,z(.21)-.02,z(.21)+.02,0xc8242e,8,'b')}
     }
    })
    fine=3
   }
   for(let x=near-1.4;x>left;x-=pitch)post(x,mid,DECK,FASCIA,.035,steel,1)
   quad([left,H,a],[e,H,a],[e,H,b],[left,H,b],walnut,25)
   for(let x=near-.55,i=0;x>left+.4;x-=.95,i++){if(i%2)capsules(x,mid,H);else{cups(x,mid-.13,H);if(!mobile)cups(x-.06,mid+.15,H,5)}}
  }

  // ---- ボックス席 ----
  const screenKind=5
  function seat(l,r){
   wood(l,r,y0,.37,0,deep-.02,walnut,'bk')
   box(l,r,.37,.41,0,deep-.02,oak,25,'bk');quad([l+.035,.413,.04],[r-.035,.413,.04],[r-.035,.413,deep-.04],[l+.035,.413,deep-.04],mat,24)
  }
  function booth(row,i){
   const n=row.first+row.step*i,start=row.near??near,xc=start-pitch*(i+.5),turn=row.side>0?Math.PI:0,edge=row.k+row.side*deep
   within(xc,edge,turn,()=>{
    const q=pitch/2,flip=row.side>0?-1:1 // 入口側(+x)がどちらか
    for(const s of [-1,1])seat(s<0?-q+.035:.45,s<0?-.45:q-.035)
    // 通路側の低い見切りと卓
    box(-.37,.37,.68,.735,.1,deep,oak,25);box(-.05,.05,y0,.68,.3,.345,steel,1,'tb');box(-.3,.3,y0+.0,y0+.03,.3,.345,steel,1)
    for(const s of [-1,1])box(s*.4-.012,s*.4+.012,.1,.125,.3,deep-.05,steel,1)
    // 卓端の返却口・注文端末・給湯
    box(.03,.33,.735,.86,deep-.09,deep-.005,steel,1,'k');box(.07,.29,.765,.835,deep-.095,deep-.09,0x3a3b3d,1,'k')
    within(-.17,deep-.2,.12,()=>{box(-.165,.165,.755,.985,0,.022,0x151619,8);card(0,.772,-.002,.3,.197,'touch',screenKind);box(-.06,.06,.735,.76,.0,.09,0x151619,0)})
    box(.35,.38,.9,.99,deep-.13,deep,0x141518,8);tube([.365,.985,deep-.12],[.365,.985,deep-.2],.016,0x141518,8,8)
    // 上の画面2台
    for(const [s,cell] of [[-1,(i+row.first)%4<2?'worldA':'worldB'],[1,i%3===1?'goods':'gift']])within(s*.62,deep-.1,-s*.1,()=>{box(-.275,.275,1.2,1.53,0,.03,0x101114,8);card(0,1.215,-.002,.525,.3,cell,screenKind)})
   })
   // 入口から見て奥側の仕切り。番号は入口を向く面の通路寄り。
   const x=start-pitch*(i+1),a=row.side>0?row.k:edge+.02,b=row.side>0?edge-.02:row.k
   wood(x-.035,x+.035,y0,H,a,b)
   within(x+.036,row.side>0?b-.11:a+.11,Math.PI/2,()=>film(-.075,.075,H-.15,H-.06,-.002,'n'+n))
  }
  for(const row of plan.rows)for(let i=0;i<(row.count??10);i++)booth(row,i)
  // 列の入口側の端。中央の島は一枚の木の壁で、画面と番号札が付く。
  const bar=(txt,x,d,y)=>{ // 縦に「21 - 30」と並ぶ黒い切り文字
   within(x,d,Math.PI/2,()=>{film(-.09,.09,y+.13,y+.235,-.012,'n'+txt[0],0x26262a);box(-.012,.012,y+.095,y+.115,-.012,0,0x26262a,8,'k');film(-.09,.09,y-.02,y+.085,-.012,'n'+txt[1],0x26262a)})
  }
  const row=(a,b)=>wood(near-.03,near+.04,y0,H+.01,a,b)
  for(const i of [0,2,4])row(plan.rows[i].k-deep,plan.rows[i+1].k+deep)
  for(const [n,d]of [[[1,10],2.04],[[11,20],6.01],[[21,30],8.06],[[40,31],12.03],[[41,50],14.09],[[51,54],18.06]])bar(n,near+.05,d,H-.36)
  // 島の端の画面と、下の荷物棚（内覧日の写真にある移動棚）
  within(near+.05,9.31,Math.PI/2,()=>{box(-.38,.38,1.03,1.47,-.03,.0,0x111215,8);card(0,1.05,-.032,.72,.4,'screen',screenKind)})
  for(const [f,e]of plan.shelves){box(near+.06,near+.34,.86,.9,f,e,oak,25);for(let i=0;i<3;i++){const d=f+i*(e-f-.03)/2;box(near+.06,near+.34,.08,.86,d,d+.03,oak,25)}for(const y of [.08,.47])box(near+.06,near+.34,y,y+.025,f,e,oak,25);for(const d of [f+.1,e-.1])box(near+.12,near+.28,.03,.08,d-.02,d+.02,0x2a2a2c,8)}

  // ---- カウンター席 55〜68 ----
  {
   const {near:a,far:b,k:f,deep:g,seats,first}=plan.counter,w=(a-b)/seats
   box(b,a,.7,.75,f,f+g,oak,25);wood(b,a,y0,.7,f+.02,f+.04,walnut,'b')
   for(let i=0;i<seats;i++){
    const x=a-w*(i+.5)
    within(x,f+g,Math.PI,()=>{
     within(-.12,g-.13,.1,()=>{box(-.15,.15,.765,.975,0,.02,0x151619,8);card(0,.78,-.002,.27,.18,'touch',screenKind);box(-.05,.05,.75,.77,0,.08,0x151619)})
     box(.08,.3,.752,.756,g-.21,g-.03,0x6f6e6a,1);box(.32,.35,.9,.98,g-.12,g,0x141518,8);tube([.335,.975,g-.12],[.335,.975,g-.18],.015,0x141518,8,8)
     // 椅子。角材の枠、紺の座、下段の荷物棚、背の番号。
     for(const s of [-1,1]){box(s*.21-.02,s*.21+.02,y0,.9,-.15,-.105,oak,25,'b');box(s*.21-.02,s*.21+.02,y0,.43,.25,.295,oak,25,'b');box(s*.21-.018,s*.21+.018,.4,.44,-.11,.25,oak,25)}
     box(-.19,.19,.445,.475,-.12,.29,mat,24);box(-.19,.19,.4,.44,.25,.29,oak,25);box(-.19,.19,.4,.44,-.15,-.11,oak,25)
     box(-.19,.19,.18,.2,-.12,.27,oak,25);box(-.19,.19,.8,.87,-.142,-.112,oak,25);box(-.19,.19,.6,.64,-.142,-.112,oak,25)
     film(-.04,.04,.81,.86,-.1435,'n'+(first+i))
    })
   }
  }

  // ---- 提灯 ----
  for(const d of plan.lanes.map(l=>(l[0]+l[1])/2))within(left,d,Math.PI/2,()=>{
   const z=-.44,y=2.79,rows=(mobile?[[-1,.5],[-.83,.8],[-.42,1],[.42,1],[.83,.8],[1,.5]]:[[-1,.46],[-.95,.66],[-.82,.86],[-.58,.97],[0,1],[.58,.97],[.82,.86],[.95,.66],[1,.46]]).map(([a,b])=>[a*.57,b*.415])
   for(let i=1;i<rows.length;i++)tube([0,y+rows[i-1][0],z],[0,y+rows[i][0],z],rows[i-1][1],0xfff3dc,29,mobile?14:28,false,rows[i][1])
   for(const s of [-1,1])tube([0,y+s*.57,z],[0,y+s*.67,z],.19,0x141416,8,20)
   box(-.02,.02,y-.8,y+.8,-.04,-.01,0x141416,8);for(const v of [-.8,.8])box(-.018,.018,y+v-.012,y+v+.012,z,-.01,0x141416,8);for(const s of [-1,1])box(-.018,.018,y+s*.735-.075,y+s*.735+.075,z-.015,z+.015,0x141416,8)
   // 円筒面へ回り込ませた標章（正面側）
   const m=.00112,wrap=(px,py,o)=>{const a=(px-345)*m/.415,rr=.419+o;return [rr*Math.sin(a),y+.03-(py-272)*m,z-rr*Math.cos(a)]}
   glyph([...hira,...kura],(a,b)=>wrap(a,b,.0),0x17181b,31);glyph(seal,(a,b)=>wrap(a,b,.002),0xc3202c,31)
  })
  for(const d of [1.3,18.9])within(left,d,Math.PI/2,()=>{box(-.28,.28,2.2,2.68,-.06,0,0x101114,8);card(0,2.22,-.062,.52,.44,'board',screenKind)})

  // ---- 風除室 ----
  const [vx,vr,vk]=plan.vestibule,vt=2.95
  const paper=0xf0ece5
  // 内壁は戸枠の脇まで回し、外壁の裏側を見せない。
  const vf=.1
  quad([vx,y0,vk],[vx,y0,vf],[vx,vt,vf],[vx,vt,vk],paper,30);quad([vr,y0,vf],[vr,y0,vk],[vr,vt,vk],[vr,vt,vf],paper,30)
  quad([vx,vt,vf],[vr,vt,vf],[vr,vt,vk],[vx,vt,vk],paper,30)
  for(const [a,b]of [[vx,13.64],[17.67,vr]])quad([a,y0,vf],[b,y0,vf],[b,vt,vf],[a,vt,vf],paper,30)
  for(const [f,e] of [[vk,vk+.1]]){
   const l=innerX-innerW/2-.06,r=innerX+innerW/2+.06,t=2.33
   box(vx-.12,l,y0,DARK,f,e,paper,30);box(r,right,y0,DARK,f,e,paper,30);box(l,r,t,DARK,f,e,paper,30)
  }
  box(vx-.12,vx,y0,DARK,front,vk,paper,30);quad([vx,vt,front],[vx,DARK,front],[right,DARK,front],[right,vt,front],0x1d1e22)
  within(0,vk+.01,0,()=>autoDoor(innerX,innerW,2.25,2,{tone:0x35322f}))
  within(vx,front,Math.PI/2,()=>{ // 廃漁具を再利用した立体標章（正対写真の寸法）
   const m=.002375,p=(px,py,o)=>[(px-20)*m+.58,2.19-(py-17)*m,-o]
   glyph([...hira,...kura,...english],p,0x2b2c2e,32,.018);glyph(seal,(a,b,o)=>p(a,b,o?o+.004:.0),0xc2121c,8,.022)
  })
  // 隠し扉の目地、受付の案内板、掲示
  for(const x of [14.26,15.12])box(x-.003,x+.003,y0,2.12,vk-.004,vk,0xb8b2a9);box(14.26,15.12,2.114,2.12,vk-.004,vk,0xb8b2a9)
  const easel=(x,d,rot,cell)=>within(x,d,rot,()=>{for(const s of [-1,1])plank(s*.215-.018,s*.215+.018,y0,1.36,-.018,.018);plank(-.2,.2,1.3,1.34,-.014,.014);plank(-.2,.2,.42,.46,-.014,.014);box(-.195,.195,.46,1.3,-.008,.008,0xf6f4ee,0);card(0,.46,-.0095,.39,.84,cell,2);plank(-.27,.27,y0,y0+.03,-.17,.17);shadow(0,0,.34,.24)})
  easel(15.62,vk-.24,0,'reception');easel(plan.sign[0],plan.sign[1],Math.PI/2,'guide')
  for(const [x,tone] of [[13.92,0x3a70b4],[14.07,0x3a70b4]])box(x-.055,x+.055,1.36,1.5,vk-.006,vk,0xe9e9e4,8,'k'),box(x-.05,x+.05,1.44,1.495,vk-.008,vk-.006,tone,8,'k')

  // ---- 外の自動扉と FIX ----
  const dl=13.62,dr=17.69,head=2.2,frame=0x2a2623
  within(0,.03,0,()=>{
   autoDoor(doorX,doorW,head,1,{tone:frame})
   box(dl,dr,head+.08,head+.2,-.07,.12,frame,1);for(const x of [dl,doorX-doorW/2,doorX,doorX+doorW/2,dr])box(x-.03,x+.03,head+.2,2.93,-.045,.07,frame,1)
   box(dl,dr,2.9,2.96,-.05,.08,frame,1);for(const x of [dl,dr])box(x-.03,x+.03,.0,2.93,-.045,.09,frame,1,'b')
   pane(dl,dr,head+.2,2.9,.01)
   for(const [a,b] of [[dl+.03,doorX-doorW/2-.03],[doorX+doorW/2+.03,dr-.03]]){box(a,b,.02,.11,-.04,.06,frame,1);pane(a,b,.11,head,.01);film((a+b)/2-.4,(a+b)/2+.4,.62,1.87,-.004,'doorText')}
  })
  quad([dl,y0-.004,-.05],[dr,y0-.004,-.05],[dr,y0-.004,.25],[dl,y0-.004,.25],0x55524e,1)

  // ---- 待合 ----
  const [n0,n1,nx,nb]=plan.niche
  const side=(f,e,x,b,h,tone=0xe2dfdb,kind=30)=>quad([x,b,f],[x,b,e],[x,h,e],[x,h,f],tone,kind),pier=10.85
  side(vk+.1,n0,nx,y0,DARK);side(n1,pier,nx,y0,DARK);side(n0,n1,nb,y0,DARK,0xe6e3df,34)
  for(const d of [n0,n1])quad([nx,y0,d],[nb,y0,d],[nb,DARK,d],[nx,DARK,d],0xdedbd7,30)
  box(nx+.03,nx+.09,DARK-.1,DARK-.02,n0+.05,n1-.05,0xfff1d6,4,'t');box(nx,nx+.02,DARK-.14,DARK,n0,n1,0xe3e0dc,30)
  // 8列4段の寿司カバー
  const [cd,cg,cy,cr]=plan.covers
  for(let r=0;r<4;r++)for(let i=0;i<8;i++)cover([nb-.02,cy-r*cr,cd+(3.5-i)*cg],[-1,0,0],[0,.5,-.866],[0,-.866,-.5],.155,wall[r][i],{base:false,n:mobile?10:18,grow:1.42})
  const bench=(l,r,f,e)=>{ // 国産の間伐材。長手の板と鋼の脚。
   const along=e-f>r-l,w=along?r-l:e-f,m=Math.max(4,Math.round(w/.125)),s=w/m
   for(let i=0;i<m;i++)along?plank(l+i*s+.006,l+(i+1)*s-.006,.42,.47,f,e):plank(l,r,.42,.47,f+i*s+.006,f+(i+1)*s-.006)
   const len=along?e-f:r-l,c=Math.max(2,Math.round(len/1.3)+1)
   for(let i=0;i<c;i++){const p=.12+(len-.24)*i/(c-1);for(const q of [.06,w-.06]){const [x,d]=along?[l+q,f+p]:[l+p,f+q];box(x-.016,x+.016,y0,.42,d-.016,d+.016,steel,1,'tb')}along?box(l+.06,r-.06,.36,.385,f+p-.012,f+p+.012,steel,1):box(l+p-.012,l+p+.012,.36,.385,f+.06,e-.06,steel,1)}
   k.shadow((l+r)/2,(f+e)/2,(r-l)*.62,(e-f)*.56)
  }
  for(const [l,r,f,e] of plan.benches)bench(l,r,f,e)
  // 受付機の柱
  {
   const [l,r,f,e]=plan.pillar
   box(l,r,y0,2.45,f,e,pine,26);box(l,r,y0,.1,f-.004,e+.004,steel,1)
   within(r,(f+e)/2,Math.PI/2,()=>{for(const [y,h,w,cell] of [[1.86,.36,.58,'kioskA'],[1.52,.26,.42,'kioskB'],[1.02,.3,.44,'kioskB']]){box(-w/2-.02,w/2+.02,y-.02,y+h+.02,-.02,.0,0x111215,8);card(0,y,-.022,w,h,cell,screenKind)}box(-.05,.05,1.39,1.46,-.012,0,0x1c1d20,8);box(-.12,.12,.86,.9,-.03,0,0xd9d6cf,8)})
  }
  // 受付・会計台（廃プラスチックの板）と紺の壁
  {
   const [l,r,f,e,t]=plan.till,[nl,nk]=plan.navy
   box(l,r,y0,t,f,e,0xe6e3dc,22,'b');box(l+.02,r,y0,.09,f-.003,f,steel,1,'k')
   quad([nl,y0,nk],[right,y0,nk],[right,DARK,nk],[nl,DARK,nk],navy,33);quad([nl,y0,back],[nl,y0,nk],[nl,CEIL,nk],[nl,CEIL,back],wallTone,25)
   box(15.33,17.41,2.24,3.53,nk-.06,nk,0x15161a,8);card(16.37,2.28,nk-.062,2.0,1.21,'screen',screenKind)
   box(18.65,19.57,3.07,3.69,nk-.05,nk,0x15161a,8);card(19.11,3.1,nk-.052,.86,.56,'takeout',screenKind)
   film(14.42,14.72,1.98,2.075,nk-.004,'toilet')
   // 紺の引戸。細い金物の取っ手が三本。
   box(18.44,19.72,y0,2.37,nk-.03,nk,0x141a33,33);for(const x of [18.5,18.98,19.36])box(x-.008,x+.008,y0+.1,2.0,nk-.036,nk-.03,steel,1);box(18.4,19.76,2.33,2.4,nk-.05,nk,0x2a3158,33)
   side(pier,nk,20.12,y0,DARK,0xc9c5c0);quad([nx,y0,pier],[20.12,y0,pier],[20.12,DARK,pier],[nx,DARK,pier],0xd6d3ce,30)
   for(const x of [15.2,16.1,17.05,18])within(x,f+.3,0,()=>{
    const y=t-.9,q=(a,b,h,g,c,d,tone)=>box(a,b,h+y,g+y,c,d,tone,8)
    q(.0,.3,.905,1.2,.02,.12,0xecebe6);quad([.0,.93+y,-.0],[.3,.93+y,-.0],[.3,1.19+y,.06],[.0,1.19+y,.06],0xe5e4df,8);quad([.02,.95+y,-.003],[.28,.95+y,-.003],[.28,1.175+y,.052],[.02,1.175+y,.052],0xffffff,screenKind,'till')
    q(-.2,-.04,1.06,1.24,-.02,.16,0xeceae5);q(-.17,-.07,1.09,1.2,-.024,-.02,0x1c1d21);q(-.15,-.09,.9,1.06,.04,.1,0xe2e0da);q(-.27,-.21,.93,1.09,-.05,-.02,0x1f2b4a);q(-.26,-.22,.9,.95,-.02,.04,0xdad8d2)
   })
  }

  // ---- 店先の可動物（305-0・305-1・来場写真） ----
  const aboard=(x,d,cell)=>within(x,d,0,()=>{for(const s of [-1,1])within(0,s*.0,s<0?0:Math.PI,()=>{quad([-.3,.1,-.17],[.3,.1,-.17],[.3,1.12,-.02],[-.3,1.12,-.02],0xffffff,2,cell);for(const t of [-1,1])tube([t*.31,.02,-.18],[t*.31,1.15,-.015],.014,0xc9cbca,1,6);for(const [y,q] of [[.09,-.17],[1.13,-.018]])tube([-.31,y,q],[.31,y,q],.014,0xc9cbca,1,6)});box(-.24,.24,.02,.17,-.1,.1,0x1c1d1f,8);shadow(0,0,.42,.3)})
  aboard(boards[0][0],boards[0][1],'price')
  // 壁へ立て掛けた「回転寿司」の幕。上端が壁ぎわ、下端は地面から少し浮く。
  {
   const [c,,w]=boards[1],[l,r]=[c-w/2+.02,c+w/2-.02],lo=[.3,-.8],hi=[2.95,-.28]
   quad([l,lo[0],lo[1]],[r,lo[0],lo[1]],[r,hi[0],hi[1]],[l,hi[0],hi[1]],0xffffff,2,'banner')
   quad([r,lo[0],lo[1]+.006],[l,lo[0],lo[1]+.006],[l,hi[0],hi[1]+.006],[r,hi[0],hi[1]+.006],0xe9e7e2)
   for(const [y,d]of [lo,hi])tube([l-.07,y,d],[r+.07,y,d],.013,0xb9bbba,1,6)
   for(const x of [l+.12,r-.12]){tube([x,.02,-.87],[x,hi[0],hi[1]+.03],.012,0xb9bbba,1,6);tube([x,hi[0]-.1,hi[1]+.03],[x,.02,-.24],.012,0xb9bbba,1,6)}
   shadow(c,-.55,w*.55,.42)
  }
  for(const [x,d] of posts){post(x,d,.0,.02,.17,0xc7c8c7,1,.16,mobile?10:18);post(x,d,.02,.95,.026,0xc7c8c7,1);post(x,d,.84,.96,.036,0x1a1b1d,8);shadow(x,d,.26,.26)}
  for(const [n,[a,b]]of belts.entries()){const [p,q]=[posts[a],posts[b]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];for(const [u,v,s,t] of [[p,m,0,.03],[m,q,.03,0]])quad([u[0],.87-s,u[1]],[v[0],.87-t,v[1]],[v[0],.92-t,v[1]],[u[0],.92-s,u[1]],n<3?0x2a68b8:0x1c1d22)}
 }

 const made=kit.storeKit(T,env,site,store)
 patch(made.parts,plan)
 const [solid,clear]=made.parts,gap=solid.material.uniforms.doorGap.value
 solid.name='K169 くら寿司 館内';clear.name='K169 くら寿司 館内のガラスと接地影'
 for(const m of made.parts){m.userData={group:27,kuraRoom:true};m.frustumCulled=true}
 const slide=[0,0];let run=0
 function update(x,k,dt){
  // 2枚の自動扉。人が前後1.6m以内に来たら開く。
  for(const [i,[c,w],line] of [[0,plan.door,.05],[1,plan.inner,plan.vestibule[2]]]){
   const open=Math.abs(x-c)<w/2+.9&&Math.abs(k-line)<1.9?w/2-.1:0,max=dt*1.2
   slide[i]+=Math.max(-max,Math.min(max,open-slide[i]))
  }
  run=(run+dt*.05)%3.8
  gap.set(slide[0],slide[1],run,0)
 }
 update(plan.door[0],-9,0)
 return {parts:made.parts,update,stats:made.stats}
}

// 店舗キットの素材に、この店だけの材質と流れるレーンを加える。
function patch(parts,plan){
 const swap=(s,a,b)=>{if(!s.includes(a))throw new Error('店舗キットの差し込み位置がありません '+a.slice(0,40));return s.replace(a,b)}
 for(const {material:m} of parts){
  m.vertexShader=swap(m.vertexShader,'finish.y<1.5?doorGap.x:doorGap.y','finish.y<1.5?doorGap.x:finish.y<2.5?doorGap.y:doorGap.z')
  m.vertexShader=swap(m.vertexShader,'layer=finish.x;','layer=finish.x;belt=step(2.5,finish.y);')
  m.vertexShader=swap(m.vertexShader,'varying float layer;','varying float layer,belt;')
  m.fragmentShader=swap(m.fragmentShader,'varying float layer;','varying float layer,belt;')
  m.fragmentShader=swap(m.fragmentShader,'int k=int(layer+.5);',`int k=int(layer+.5);if(belt>.5&&(q.x>${(plan.near+.04).toFixed(3)}||q.x<${(plan.left+.01).toFixed(3)})||q.x<${(plan.left-.005).toFixed(3)}&&q.y>.3)discard;`)
 }
 parts[1].material.fragmentShader=swap(swap(parts[1].material.fragmentShader,'alpha=.34+.3*rim;lit=col*col*E*1.15;','alpha=.13+.55*rim;lit=col*mix(.88,.97,rim)*mix(1.,.5,on*(1.-indoor));'),'if(indoor>.5||shopSide)scene=lamp*.34;','if(indoor>.5||shopSide)scene=lamp*.62;')
 const m=parts[0].material,swapIn=(a,b)=>{m.fragmentShader=swap(m.fragmentShader,a,b)}
 const [cd,cg,cy,cr]=plan.covers.map(v=>v.toFixed(3)),axis=plan.lanes.map(l=>((l[0]+l[1])/2).toFixed(2)),[west,east]=[plan.left,plan.near].map(v=>v.toFixed(2)),top=plan.dark.toFixed(2),west2=plan.discs[2].toFixed(2),mid=((plan.lanes[1][0]+plan.lanes[1][1])/2).toFixed(3),wide=plan.disc.toFixed(2)
 swapIn('void main(){',`
float softS(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(grainS(i),grainS(i+vec2(1.,0.)),f.x),mix(grainS(i+vec2(0.,1.)),grainS(i+1.),f.x),f.y);}
// 木目。g.x が木口方向、g.y が長手。細かい筋は離れると平均色へ戻す。平均は1。
float timber(vec2 g,float t,float amp){
 float band=softS(vec2(g.x*7.+t*19.,g.y*.55+t*7.)),vein=softS(vec2(g.x*38.+band*3.+t*31.,g.y*1.3+t*11.)),thin=softS(vec2(g.x*170.,g.y*5.+t*3.));
 vein=mix(vein,.5,smoothstep(.45,1.5,fwidth(g.x*38.)));thin=mix(thin,.5,smoothstep(.4,1.3,fwidth(g.x*170.)));
 return 1.-amp+amp*(1.15*band+.5*vein+.35*thin);
}
void main(){`)
 // この店の写真に合わせた照度。壁・床・天井とも明るさの差が小さい、温白色の均等な照明。
 swapIn('vec3 lit=base*base*E;',`
 vec3 inside=vec3(1.,.972,.932)*(abs(n.y)<.5?.87+.05*dot(n.xz,vec2(.8,.6)):n.y>0.?.97:.85);
 inside+=vec3(.05,.065,.085)*(1.-on)*exp(-.6*q.y);
 vec3 outside=vec3(mix(.705+.339*max(0.,dot(n,sun)),.263,on))+vec3(.34,.27,.17)*on*exp(-.45*abs(q.y))*(.75+.25*n.y);
 vec3 F=mix(outside,inside,indoor);
 vec3 lit=base*F;`)
 swapIn('if(k==5)lit=base*base*mix(1.,1.32,on)+E*.02;','if(k==5)lit=base*.96+.012;')
 swapIn('gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),1.);',`
 if(k>=20){
  float dist=length(cameraPosition-P),fine=exp(-.16*dist);
  bool level=abs(n.y)>.7,facesX=abs(n.x*storeSite.z+n.z*storeSite.w)>.7;
  float s=facesX?q.y:q.x;
  if(k==20){
   vec3 sky=mix(vec3(.90,.95,1.),vec3(.03,.04,.07),on);lit=sky*(.86+.14*smoothstep(3.4,4.2,P.y));
  }else if(k==21){
   // 上から照らされた波板。下ほど暗い。
   float rib=mix(sin(s*130.),0.,smoothstep(.25,.9,fwidth(s*130.)/3.14)),h=P.y<1.12?(P.y-.9)/.2:(P.y-1.155)/.165;
   lit=base*mix(vec3(.70,.62,.51),vec3(1.02,1.,.97),smoothstep(-.1,.8,h))*(1.+.04*rib);
  }else if(k==22){
   // 廃プラスチックを散らした白い板。青・青緑・黄の小片は薄い。
   vec2 g=level?q:vec2(s,P.y);
   for(int i=0;i<3;i++){
    float size=i==0?.030:i==1?.046:.072;vec2 c=floor(g/size),f=fract(g/size)-.5;float r=grainS(c+float(i)*31.),t=grainS(c*1.7+9.);
    f+=(vec2(r,t)-.5)*.5;float a=t*6.28;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;
    float d=smoothstep(.05,-.05,max(abs(f.x),abs(f.y)*2.9)-.08-.24*r)*step(.36,t);
    vec3 chip=r<.34?vec3(.36,.50,.70):r<.62?vec3(.45,.62,.60):r<.76?vec3(.78,.74,.46):r<.82?vec3(.70,.44,.42):vec3(.56,.61,.66);
    lit=mix(lit,chip*F,d*.70*mix(.55,1.,fine));
   }
   vec2 j=abs(fract(level?vec2(.5):vec2((s-14.6)/1.74,(P.y-.03)/.5))-.5);
   lit*=1.-.13*step(.4985,max(j.x,j.y*.9966))*(level?0.:1.);
  }else if(k==23){
   // 灰色の塩ビタイル。目地と色むらは弱い。
   vec2 t=vec2(q.x/.92,q.y/.46);t.x+=mod(floor(t.y),2.)*.5;vec2 c=floor(t),f=fract(t);
   lit=base*F*(.955+.075*grainS(c+3.)+.07*(softS(q*2.6)-.5)+.05*(softS(q*9.)-.5)*fine);
   float w=max(fwidth(t.x)*.92,.0025);lit*=1.-.07*(1.-smoothstep(0.,w,min(f.x*.92,f.y*.46)))*fine;
   lit+=vec3(.05,.047,.042)*(.3+rim*3.);
  }else if(k==24){
   // 畳風の織り。紺の細い畝。
   float a=(level?q.x:s)*210.,b=q.y*210.,px=max(fwidth(a),fwidth(b));
   float v=mix(sin(a)*.5+.5,.5,smoothstep(.8,2.6,px))*.6+mix(sin(b*.5)*.5+.5,.5,smoothstep(.8,2.6,px))*.4;
   lit=base*F*(.80+.40*v);
  }else if(k==25||k==26||k==27){
   // 立つ面は縦、水平の面は長手へ木目を流す。
   vec2 g=level?(k==27?vec2(q.y,q.x):vec2(q.x,q.y)):vec2(s,P.y);
   float wide=k==27?.13:k==26?.125:.9,cell=floor(g.x/wide),t=grainS(vec2(cell,k==27?floor(g.y/1.8+cell*.37):2.));
   lit=base*F*(timber(g,t,k==26?.17:k==27?.15:.24)+.05*(t-.5));
   if(k==26){vec2 c=vec2(cell,floor(g.y/.62+t*3.)),h=vec2(fract(g.x/wide)-.5,(fract(g.y/.62+t*3.)-.5)*4.6)-(vec2(grainS(c),grainS(c+7.))-.5)*vec2(.5,2.6);lit*=1.-.42*step(.55,grainS(c+3.))*(1.-smoothstep(.04,.1,length(h)))*mix(.4,1.,fine);}
   if(k==27||k==25&&!level)lit*=1.-.1*(1.-smoothstep(0.,max(.004,fwidth(g.x)),abs(fract(g.x/wide)*wide)))*fine;
   lit+=F*.03*rim;
  }else if(k==28){
   // 艶のある天井。客席の灯りと光る背面が細く映る。
   float t=max(0.,(P.y-1.2)/max(.05,-R.y));vec3 w=P+R*t;vec2 h=w.xz-storeSite.xy;vec2 m=vec2(dot(h,storeSite.zw),dot(h,vec2(storeSite.w,-storeSite.z)));
   float lane=exp(-7.*abs(m.y-${axis[0]}))+exp(-7.*abs(m.y-${axis[1]}))+exp(-7.*abs(m.y-${axis[2]}));lane*=step(${west},m.x)*step(m.x,${east})*step(R.y,-.02);
   lit+=vec3(1.,.93,.82)*((.03+.5*rim)*.32*lane+.02*rim);
  }else if(k==29){
   // 灯の入った提灯。細い竹ひごの節と、上の口元の濃い灯り色。
   float r=P.y*34.,rib=.5+.5*cos(r*6.283);rib=mix(rib,.5,smoothstep(.25,.8,fwidth(r)));
   lit=base*mix(vec3(.90,.88,.85),vec3(.97,.80,.55),smoothstep(3.02,3.36,P.y))*(.90+.13*rib)*(.86+.17*face);
  }else if(k==30||k==34){
   // 壁を上から照らす灯り。提灯の壁は一様で、待合の壁だけ山形の照り返しが並ぶ。
   float down=max(0.,${top}-P.y);
   if(q.x<${west}+.3)lit=base*F*(.86+.10*smoothstep(1.2,3.6,P.y));
   else if(k==30){
    float w=.05+.24*down,d=abs(fract(s+.13)-.5)/w;
    lit=base*F*(.79+(level?.08:.42*exp(-1.1*d*d)*exp(-.75*down)));
   }else{
    lit=base*F*(.84+.30*exp(-.7*down))*mix(vec3(1.),vec3(1.03,.99,.93),exp(-.8*down));
    // 並んだカバーの下へ落ちる影
    vec2 c=vec2((${cd}-q.y)/${cg}+3.5,(${cy}-.17-P.y)/${cr}),i=vec2(clamp(floor(c.x+.5),0.,7.),clamp(floor(c.y+.5),0.,3.)),e=(c-i)*vec2(${cg},${cr})/vec2(.12,.23);
    lit*=1.-.34*exp(-dot(e,e));
   }
  }else if(k==35){
   // 奥の壁ぎわの艶のある幕板。天井の円がそのまま映り、下ほど沈む。
   vec3 w=P+R*((${top}-P.y)/max(.02,R.y));vec2 h=w.xz-storeSite.xy;float d=length(vec2(dot(h,storeSite.zw),dot(h,vec2(storeSite.w,-storeSite.z)))-vec2(${west2},${mid}))/${wide};
   float ring=step(.895,d)*step(d,.925)+step(.316,d)*step(d,.456);
   vec3 mirror=mix(vec3(.17,.15,.13),mix(vec3(.95,.93,.89),vec3(.133,.188,.533),ring),1.-smoothstep(.99,1.,d));
   lit=mix(base,mirror,mix(.10,.82,clamp((P.y-${top}+.33)/.33,0.,1.)))*F;
  }else if(k==31){lit=base*.9;
  }else if(k==32){
   // 漁網・ロープを固めた黒い板の粒
   lit=base*F*(.72+.6*grainS(floor(vec2(s,P.y)*190.))*fine+.3*(1.-fine));
  }else if(k==33){lit=base*F*(.96+.06*grainS(floor(vec2(s,P.y)*60.)))+.012*rim;}
 }
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),1.);`)
}
