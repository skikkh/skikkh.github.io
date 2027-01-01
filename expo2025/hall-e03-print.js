// NTTパビリオン館内の印字。会期中の写真で読めた文だけを描き直す。写真そのものは使わない。
// 版面の割付はDOMなしで決まり、描画は最初に館へ近づいたときに1回だけ行う。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
export const sheet=[2048,4096]
const wanted={
  z1:[860,900],z2:[1100,1290],logo:[1130,330],film:[1130,330],journey:[800,190],
  zone1:[1000,330],zone2:[1100,300],zone3:[1180,300],scan:[1000,390],
  go2:[430,300],go3:[430,300],expo:[620,230],us:[820,230],
  powered:[420,46],perfume:[620,220],
  tag0:[420,34],tag1:[420,34],tag2:[420,34],tag3:[420,34],tag4:[420,34],tag5:[420,34],tag6:[420,34],
  year0:[130,34],year1:[130,34],year2:[130,34],year3:[130,34],year4:[130,34],year5:[130,34],year6:[190,34],
  digits:[620,96],howto:[940,520],pad:[150,190],hot:[430,56],police:[430,150],
  inochi:[430,820],calling:[470,104],touch:[430,760],desk:[430,560],mark:[250,80],exit:[200,100]
}
// 欄の左上。4pxの余白を挟み、重なりのない配置を先に求めて固定した。
const place={
  z2:[4,4],logo:[4,1304],z1:[1114,4],howto:[4,1644],inochi:[1144,914],touch:[1584,914],film:[4,2174],
  desk:[1584,1684],zone3:[4,2514],scan:[4,2824],zone2:[4,3224],zone1:[1014,2824],us:[1144,2254],
  journey:[1194,2494],digits:[954,1744],expo:[954,1850],police:[1144,2090],go2:[1114,3164],
  perfume:[1114,3474],calling:[1194,2694],go3:[1554,3164],exit:[1674,2694],hot:[4,3534],mark:[1744,3474],
  tag1:[444,3534],pad:[874,3534],tag0:[444,3578],powered:[4,3600],tag3:[434,3622],tag6:[4,3656],
  tag5:[434,3666],tag4:[4,3700],tag2:[1034,3704],year0:[954,1644],year5:[954,1688],year2:[954,2090],
  year3:[1884,2694],year1:[1884,2738],year6:[1744,3564],year4:[1744,3608]
}
export const cells=Object.fromEntries(Object.entries(wanted).map(([name,size])=>[name,[...place[name],...size]]))
// シェーダー用。左下原点の (u,v,幅,高さ)。
export const cellUV=name=>{
  const [x,y,w,h]=cells[name]
  return [x/sheet[0],1-(y+h)/sheet[1],w/sheet[0],h/sheet[1]]
}
export const aspect=name=>cells[name][2]/cells[name][3]

const latin='"Futura","Jost","Century Gothic","Avenir Next",sans-serif'
const japanese='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
const slab='"Rockwell","Roboto Slab","Courier New",serif'

export function printSheet(scale=1){
  const canvas=document.createElement('canvas')
  canvas.width=sheet[0]*scale;canvas.height=sheet[1]*scale
  const g=pen(canvas.getContext('2d'),inkLetters)
  g.scale(scale,scale)
  g.fillStyle='#000';g.fillRect(0,0,...sheet)
  const on=(name,draw)=>{
    const [x,y,w,h]=cells[name]
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
    g.fillStyle='#fff';g.strokeStyle='#fff';g.textBaseline='alphabetic';g.textAlign='left'
    draw(w,h);g.restore()
  }
  // 1行を指定幅に合わせて字間で割り付ける。
  function text(s,x,y,size,width=0,font=japanese,weight=500){
    g.font=weight+' '+size+'px '+font
    const chars=[...s],natural=chars.map(c=>g.measureText(c).width)
    const sum=natural.reduce((a,b)=>a+b,0)
    if(!width){g.fillText(s,x,y);return sum}
    const gap=chars.length>1?(width-sum)/(chars.length-1):0
    if(gap<-size*.12){g.save();g.translate(x,y);g.scale(width/sum,1);g.fillText(s,0,0);g.restore();return width}
    let at=x
    chars.forEach((c,i)=>{g.fillText(c,at,y);at+=natural[i]+gap})
    return width
  }
  const center=(s,cx,y,size,width,font,weight)=>{
    g.font=(weight||500)+' '+size+'px '+(font||japanese)
    const w=width||g.measureText(s).width
    text(s,cx-w/2,y,size,width||0,font,weight)
  }
  const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}

  // ロゴの字形。角の丸みと、Aの中の円、Rの脚を写真の比率から起こした。
  const strokes={
    P:'M15,130V34Q15,15 34,15H60A24,24 0 0 1 60,63H52',
    A:'M15,130V48A33,33 0 0 1 81,48V130',
    R:'M15,130V34Q15,15 34,15H58A22,22 0 0 1 60,59H56M62,60L78,130',
    L:'M15,15V66Q15,85 34,85H76',
    E:'M130,15H40Q15,15 15,40V60Q15,85 40,85H130M28,50H64',
    T:'M-30,15H76M46,15V130',
    V:'M6,-20L44,96M78,15L50,96'
  }
  function letter(c,x,y,size,frame){
    g.save();g.inkShapes=1;g.translate(x,y);g.scale(size/100,size/100)
    if(frame){
      g.lineWidth=2.2
      g.strokeRect(-3,-3,102,106);g.beginPath();g.ellipse(48,50,60,62,0,0,Math.PI*2);g.stroke()
    }
    if(c==='·')dot(48,50,frame?12:17)
    else{
      g.beginPath();g.rect(0,0,c==='E'?92:100,100);g.clip()
      g.lineWidth=29;g.lineCap=g.lineJoin='round'
      g.stroke(Object.assign(new Path2D(strokes[c]),{d:strokes[c]}))
      if(c==='A')dot(48,49,14.5)
    }
    g.inkShapes=0;g.restore()
  }
  function brand(frame){
    const size=118,pitch=138
    for(let i=0;i<8;i++){
      letter('PARALLEL'[i],14+i*pitch,18,size,frame)
      letter('·TRAVEL·'[i],14+i*pitch,18+size+34,size,frame)
    }
  }
  on('logo',()=>brand(false))
  on('film',()=>brand(true))
  on('powered',()=>{text('POWERED BY',0,34,28,205,latin);text('IOWN',250,35,34,150,'"Times New Roman",serif')})
  on('journey',()=>{
    text('時空を超える旅へ',60,70,56,680,japanese,600)
    text('A Journey Across Time and Space',0,160,40,800,'"DIN Condensed","Bahnschrift","Arial Narrow",sans-serif')
  })
  on('z1',()=>{
    text('ZONE',14,96,86,390,latin);dot(500,66,10);text('1',586,96,84,0,'"Rockwell","Bodoni 72",serif')
    text('コミュニケーションの進化と，超えられない隔たり．',14,196,33,770,japanese,600)
    text('テクノロジーの向こう側にある，感情や感覚とは．',14,246,33,740,japanese,600)
    text('The evolution of communication, and the distances we still cannot cross.',14,310,23,732,latin,500)
    text("What emotions and sensations lie beyond technology's reach?",14,346,23,640,latin,500)
    dot(24,400,10)
    ;['手紙に始まり、電報、電話、そしてインターネット。','通信技術の発達によって、距離を超えて','さまざまな人とコミュニケーションができるようになった私たち。',
      'それでも、本当の意味で私たちはつながったのだろうか。','言葉にできない気持ちは。映像では表せない感覚は。','一緒にいれば感じられるはずの、気配、空気、心の機微は。',
      '次世代情報通信基盤 IOWN とともに、','私とあなたと世界のまじわりを、新しい次元へ。']
      .forEach((s,i)=>text(s,14,462+i*28,18.5,[...s].length*20))
    ;['From letters to telegrams, telephones and then the internet.',"With advances in communication technology, we're now able to communicate with people across distances.",
      'And still, we wonder: are we truly connected?',"What about the feelings we can't express in words? The sensations that images can't convey?",
      'What about the subtleties of presence, atmosphere, and heart we feel when we are together?',
      'Together with IOWN, our next-generation information and communications infrastructure,','You, me, and the world come together in a new dimension.']
      .forEach((s,i)=>text(s,14,702+i*23,15.5,0,latin,600))
  })
  on('z2',()=>{
    text('ZONE',14,96,88,480,latin);dot(612,64,11);text('2',710,98,94,0,'"Bodoni 72","Times New Roman",serif',600)
    ;['もしも隔たりを超えられるとしたら．','時間と空間がひとつになった時，','そこにはあたらしい感覚が生まれていく．']
      .forEach((s,i)=>text(s,14,194+i*58,40,[...s].length*45,japanese,600))
    text('What if we could cross the distances between us?',14,382,28,0,latin,500)
    text('When time and space merge into one, new sensations are born.',14,428,28,0,latin,500)
    dot(27,492,13)
    // 右端が写真の外にある2行は、読めた所までで止める。
    ;['2025 年の NTT パビリオンと 1970 年の電気通信館。','ふたつの“万博会場”の時間と空間を自由にいきかう IOWN を使った世界初のパフォーマン',
      'スペシャルパフォーマーに Perfume を迎え、2025 年 4 月に','夢洲と万博記念公園をつないで行われたライブパフォーマンスを空間まるごと伝送。',
      'ライブの再現映像ではなく、３人の三次元のデータから、','振動、照明、演出すべてを時間を超えて追体験いただきました。',
      'それを可能にしたのが、3D 点群スキャン、3D カメラ、触覚振動伝送、空間同期技術。',
      'さまざまなテクノロジーを駆使することで、時空の隔たりを超えて「私たち」がひとつに','IOWN による未来のコミュニケーションです。']
      .forEach((s,i)=>text(s,14,566+i*44,23.5))
    ;['The 2025 NTT Pavilion and the 1970 Telecommunications Pavilion.',"The world's first performance using IOWN, moving freely between the time and space of two Expo venues.",
      'Featuring special performers Perfume, we transmit the full spatial experience of their live performance',
      "from April 2025 connecting Yumeshima and the Expo '70 Commemorative Park.",'This is not simply video footage of a live performance.',
      "Using three-dimensional data of the three performers we've enabled you to experience the vibrations,",
      'production elements across time.','3D point cloud scanning, 3D cameras, haptic vibration transmission,']
      .forEach((s,i)=>text(s,i===6?190:i===7?360:14,980+i*36,19.5,0,latin,500))
  })
  on('zone1',w=>{
    center('ZONE',w/2-54,50,50,230,latin);dot(w/2+96,33,7);text('1',w/2+130,51,50,0,'"Rockwell",serif')
    center('コミュニケーションの進化と，超えられない隔たり．',w/2,118,37,980,japanese,600)
    center('テクノロジーの向こう側にある，感情や感覚とは．',w/2,174,37,940,japanese,600)
    center('The evolution of communication, and the distances we still cannot cross.',w/2,228,23,760,latin)
    center("What emotions and sensations lie beyond technology's reach?",w/2,262,23,640,latin)
    center('PARALLEL · TRAVEL',w/2,314,30,330,latin,800)
  })
  on('zone2',w=>{
    center('ZONE',w/2-54,48,48,230,latin);dot(w/2+96,32,7);text('2',w/2+130,50,52,0,'"Bodoni 72","Times New Roman",serif',600)
    center('もしも隔たりを超えられるとしたら，',w/2,112,36,560,japanese,600)
    center('時間と空間がひとつになった時，そこにはあたらしい感覚が生まれていく．',w/2,166,34,1090,japanese,600)
    center('What if we could cross the distances between us? When time and space merge into one, new sensations are born.',w/2,214,20,1010,latin)
    center('PARALLEL · TRAVEL',w/2,274,28,300,latin,800)
  })
  // 860〜870秒のコマで読めた後半だけ。左にある前半の文は未読のため置かない。
  on('zone3',w=>{
    center('ZONE',w/2-54,52,52,240,latin);dot(w/2+100,34,7);text('3',w/2+134,53,50,0,'"Bodoni 72","Times New Roman",serif',600)
    center('あらゆる制約から解き放たれる自分．',w/2,122,42,760,japanese,600)
    center('新しい「私たち」の可能性と出会おう．',w/2,182,42,790,japanese,600)
    center('the self is freed from every constraint. Let’s discover the possibilities of a new “us”',w/2,232,24,1000,latin)
    center('PARALLEL · TRAVEL',w/2,286,28,300,latin,800)
  })
  on('scan',w=>{
    dot(w/2-440,64,9);dot(w/2+440,64,9)
    center('スキャンコーナー',w/2,88,78,800,japanese,500)
    center('Scan Stations',w/2,178,50,410,latin)
    center('先頭の３名さま カメラ前にお越しください',w/2,274,41,900,japanese,500)
    center('The first 3 people, please come to each station.',w/2,346,32,760,latin)
  })
  const arrow=()=>{
    // 左向きの点線矢印
    for(let i=0;i<13;i++)dot(52+i*28,46,7)
    for(const [x,y]of [[30,46],[42,28],[42,64],[58,12],[58,80]])dot(x,y,8)
  }
  on('go2',()=>{arrow();text('Please move to',28,140,34,0,latin,700);text('ZONE',28,204,60,250,latin,600);dot(312,184,7);text('2',346,205,58,0,'"Bodoni 72",serif',700);text('へお進みください',28,270,42,374,japanese,600)})
  on('go3',()=>{text('Please move to',28,140,34,0,latin,700);text('ZONE',28,204,60,250,latin,600);dot(312,184,7);text('3',346,205,58,0,'"Bodoni 72",serif',700);text('へお進みください',28,270,42,374,japanese,600)})
  on('expo',()=>{text('EXPO1970',8,96,100,600,'"DIN Alternate","Bahnschrift",sans-serif',700);text('OSAKA, SUITA',8,196,78,600,'"DIN Alternate","Bahnschrift",sans-serif',700)})
  on('us',w=>{center('新しい「私たち」へ',w/2,86,78,780,japanese,600);center('Toward a new “us”',w/2,186,60,640,latin)})
  // サインの筆跡は複製せず、内容と日付だけを活字で示す。
  on('perfume',w=>{center('Perfume',w/2,120,96,360,'"Snell Roundhand","Savoye LET",cursive',400);center('2025.4.2',w*.8,46,30,120,latin)})
  ;['LETTERPRESS PRINTING','MORSE TELEGRAPH','ROTARY DIAL PHONE','PUSH-BUTTON PHONE','CELL PHONE','SMARTPHONE','CAVE PAINTING']
    .forEach((s,i)=>on('tag'+i,()=>text(s,2,28,30,Math.min(414,[...s].length*20.4),slab,800)))
  ;['1400s','1832','1933','1969','1987','2007'].forEach((s,i)=>on('year'+i,()=>text(s,2,28,30,s.length*21,slab,800)))
  // 洞窟壁画の年代は上2桁が反射で判読できない。末尾の桁だけを残す。
  on('year6',()=>text(',000 B.C.',34,28,30,150,slab,800))
  on('digits',()=>{[...'0123456789:'].forEach((c,i)=>center(c,28+i*56,80,88,0,'"DIN Alternate","Avenir Next",sans-serif',300))})
  on('mark',()=>nttMark(10,8,230,'#fff'))

  function nttMark(x,y,w,ink){
    g.save();g.translate(x,y);g.scale(w/245,w/245);g.strokeStyle=g.fillStyle=ink;g.lineWidth=8.5
    g.beginPath();g.ellipse(39,37,35,35,0,0,Math.PI*2);g.stroke()
    g.beginPath();g.ellipse(39,20,12,15,0,0,Math.PI*2);g.stroke()
    g.font='900 59px Arial,sans-serif';g.scale(1.23,1);g.fillText('NTT',73,60,125);g.restore()
  }
  // せかいがきこえる伝話の案内。全項目の番号・題は夜間の接写で読めた。
  on('howto',(w,h)=>{
    const cream='#f3e8cf',teal='#127a86',ink='#33302c'
    g.fillStyle=cream;g.fillRect(0,0,w,h);g.fillStyle=teal;g.fillRect(0,0,236,h)
    g.fillStyle='#fff3da'
    const narrow='"DIN Condensed","Bahnschrift","Arial Narrow",sans-serif'
    text('HOW TO USE',36,62,46,170,narrow,700);text('せかいが',38,106,26,98,japanese,700);text('きこえる伝話',38,140,26,146,japanese,700)
    text('“Denwa” for listening to',38,176,20,156,narrow,500);text('the universe',48,198,20,82,narrow,500)
    ;[[['受話器を','耳にあてよう。'],'Hold receiver to ear.'],[['聴きたいタイトルを','選ぼう。'],'Select desired title.'],[['番号を','プッシュしよう。','たとえば「#396」'],'Press the number.','#397 as an example.']]
      .forEach(([ja,...en],i)=>{
        const y=226+i*76
        g.fillStyle='#e8ddc2';g.beginPath();g.roundRect(48,y,60,56,4);g.fill()
        g.strokeStyle=teal;g.lineWidth=2.4;g.beginPath()
        if(i===0){g.arc(80,y+24,13,.8,5.2);g.moveTo(90,y+18);g.lineTo(94,y+34);g.lineTo(84,y+44)}
        if(i===1)for(let q=0;q<4;q++){g.moveTo(56,y+13+q*10);g.lineTo(100,y+13+q*10)}
        if(i===2)for(let q=0;q<9;q++)g.rect(68+q%3*8,y+12+Math.floor(q/3)*8,5,5)
        g.stroke()
        g.fillStyle='#fff3da';g.font='700 13px '+japanese
        g.fillStyle='#e8ddc2';dot(46,y+6,8);g.fillStyle=teal;g.fillText(i+1,42,y+11);g.fillStyle='#fff3da'
        ja.forEach((s,q)=>text(s,118,y+12+q*15,12,0,japanese,700));en.forEach((s,q)=>text(s,122,y+(ja.length>2?56:44)+q*13,13,0,narrow))
      })
    text('それぞれ日本語版・英語版をご用意しています。',44,474,8.6);text('Both Japanese and English versions are available.',44,488,8.6,0,narrow)
    const items=[['#000','#001','世界のはじまり','The Beginning','#e2552b'],['#396','#397','春','Spring','#f3c23b'],['#490','#491','大雨','Summer Showers','#a9a9b4'],['#420','#421','お願い','A Favor','#e05a34'],['#810','#811','マルチタスク','Multitasking','#1c7e86'],
      ['#279','#280','運命','Fate','#f3c23b'],['#720','#721','宇宙人','Space Aliens','#ee6a34'],['#566','#567','カミナリ','Thunder','#23564f'],['#373','#374','裏側','The Other Side','#a9a9b4'],['#408','#409','グッドナイト','Good Night','#dd5730']]
    items.forEach(([a,b,ja,en,c],i)=>{
      const x=266+Math.floor(i/5)*340,y=24+(i%5)*96
      g.fillStyle=c;dot(x+34,y+38,34);emblem(i,x+34,y+38)
      g.fillStyle=ink;text(a,x+82,y+30,33,58,narrow,600);text(b,x+82,y+68,33,58,narrow,600)
      g.fillRect(x+146,y+19,30,1.6);g.fillRect(x+146,y+57,30,1.6)
      text(ja,x+184,y+29,25,Math.min(132,[...ja].length*26),japanese,700);text(en,x+184,y+68,27,0,narrow,500)
    })
    text('協力：一般社団法人サウンドアーカイブスジャパン',668,506,8.4);text('Supported by SOUND ARCHIVES JAPAN',812,516,7.6,0,narrow)
    g.fillStyle=ink
  })
  function emblem(i,x,y){
    g.save();g.translate(x,y);g.lineWidth=3;g.lineCap='round'
    const p=(d,fill,stroke)=>{const q=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(q)}if(stroke){g.strokeStyle=stroke;g.stroke(q)}}
    if(i===0){p('M0,-26L6,-12L20,-20L14,-5L28,0L14,6L20,20L5,13L0,27L-6,13L-20,20L-14,5L-28,0L-14,-6L-19,-20L-5,-12Z','#1f5a5c');p('M0,-14L5,-5L14,0L5,6L0,14L-5,6L-14,0L-5,-5Z','#f6ead0')}
    if(i===1)for(let k=0;k<5;k++){g.rotate(Math.PI*.4);p('M0,-4C-11,-10 -8,-24 0,-20C8,-24 11,-10 0,-4Z','#d9482c')}
    if(i===2){p('M-24,2A24,20 0 0 1 24,2L12,-2L0,2L-12,-2Z','#1f6b62');p('M-12,-2A12,19 0 0 1 12,-2L0,2Z','#f1c545');p('M0,0V24Q0,30 -7,27','','#2b2b2b')}
    if(i===3){p('M-26,6L-22,-3L-12,-6L-5,-14H12L20,-5L26,0V10H-26Z','#e8d06b','#2b2b2b');g.fillStyle='#2b2b2b';dot(-14,11,6);dot(15,11,6)}
    if(i===4){p('M-24,0Q-12,-18 0,-10Q12,-18 24,0Q12,20 0,19Q-12,20 -24,0Z','#d9553a');p('M-17,1Q0,-8 17,1Q0,12 -17,1Z','#3b1614')}
    if(i===5)p('M-28,12C10,26 28,-18 6,-24C-16,-28 -18,14 28,10','','#b0522a')
    if(i===6){p('M4,-2L-4,30H22Z','#f6d95c');g.save();g.rotate(-.24);p('M-27,0A27,8 0 1 0 27,0A27,8 0 1 0 -27,0Z','#8f8a55','#2b2b2b');p('M-12,-4A12,11 0 0 1 12,-4Z','#c7bd77','#2b2b2b');g.restore()}
    if(i===7)p('M4,-30L-6,-8L5,-4L-10,14L2,14L-8,30','','#f2e27c')
    if(i===8){p('M-15,-14V22H15V-14Z','#f0c93f','#2b2b2b');p('M-15,-14A15,7 0 1 0 15,-14A15,7 0 1 0 -15,-14Z','#1f5a52','#2b2b2b')}
    if(i===9){p('M-24,-4L0,-26L24,-4V26H-24Z','#23423f');p('M-15,4L0,-10L15,4V26H-15Z','#e2643a');p('M-6,2H6V22H-6Z','#f3cf52')}
    g.restore()
  }
  on('pad',(w,h)=>{
    g.fillStyle='#d9d5c8';g.fillRect(0,0,w,h)
    ;[...'123456789*0#'].forEach((c,i)=>{
      const x=12+i%3*44,y=12+Math.floor(i/3)*43
      g.fillStyle='#8d8b82';g.fillRect(x+2,y+3,38,34);g.fillStyle='#f3f1e8';g.fillRect(x,y,38,34)
      g.fillStyle=c==='*'?'#c23a30':c==='#'?'#2b7fae':'#262626';center(c,x+19,y+27,27,0,latin,700)
    })
  })
  on('hot',(w,h)=>{g.fillStyle='#f5cf1e';g.fillRect(0,0,w,h);g.fillStyle='#231f1c';center('高温注意　Hot!',w/2,41,36,250,japanese,800)
    for(const x of [34,w-34]){g.beginPath();g.moveTo(x,10);g.lineTo(x+20,46);g.lineTo(x-20,46);g.fill()}})
  on('police',(w,h)=>{
    g.fillStyle='#c9c9c4';g.fillRect(0,0,w,h);g.fillStyle='#35332f';g.fillRect(8,8,w-16,h-16)
    g.fillStyle='#c8372c';dot(70,h/2,40);g.fillStyle='#e8e2d6';dot(70,h/2,17)
    text('警察',134,56,25,0,japanese,700);text('火事',134,92,23,0,japanese,700);text('救急',134,124,23,0,japanese,700)
    g.fillStyle='#ff6a4d';text('110',214,58,42,0,latin,700);text('119',214,116,42,0,latin,700)
  })
  on('inochi',(w,h)=>{
    text('いのち',94,72,46,174,japanese,500);text('ふれあう',90,126,46,232,japanese,500);text('伝話',88,180,46,106,japanese,500)
    center('いのち動的平衡館と',w/2+4,252,24,230,japanese,700);center('触感でつながりあっています。',w/2-4,282,24,334,japanese,700)
    center('Connect with the Dynamic Equilibrium of Life Pavilion',w/2,310,14.5,360,latin,600);center('through the sense of touch.',w/2,330,14.5,186,latin,600)
    g.lineWidth=2.4;g.lineCap='round'
    const icon=d=>g.stroke(new Path2D(d))
    dot(58,374,13);icon('M80,378a11,11 0 1 1 1,18L84,430M70,396L66,420L82,428L90,452M84,400L104,446')
    icon('M166,432H254L262,474M176,424Q202,408 232,412L262,404M214,404L262,398M178,410l-6,-8M186,406l-3,-9')
    icon('M318,430a19,19 0 1 0 30,-8M332,430L356,414L384,444M340,436L372,466M304,452a30,30 0 0 0 22,16M352,392a26,26 0 0 1 18,20')
    center('相手に声をかけよう',78,482,11.5,104,japanese,700);center('Say hello.',78,498,11,0,latin,600)
    center('机にふれて振動を送ろう',212,498,11.5,130,japanese,700);center("Let's touch the desk.",212,514,11,0,latin,600)
    center('聴診器を胸に当てて',350,494,11.5,112,japanese,700);center('鼓動を伝えよう',350,509,11.5,86,japanese,700);center("Let's send your heartbeat.",356,525,10.5,138,latin,600)
    center('電話から伝話へ',w/2,586,24,206,japanese,500)
    g.save();g.translate(w/2,672);g.fillStyle='#fff'
    dot(-62,-12,60);dot(62,18,60);g.beginPath();g.moveTo(-18,-54);g.lineTo(106,60);g.lineTo(18,60);g.lineTo(-106,-54);g.fill()
    g.strokeStyle='#000';g.lineWidth=4;g.beginPath();g.moveTo(-104,-54);g.lineTo(-4,38);g.moveTo(4,-32);g.lineTo(104,60);g.stroke();g.restore()
    center('powered by IOWN',w/2,786,25,232,latin,600)
  })
  on('calling',(w,h)=>{g.fillStyle='#eef4ff';g.fillRect(0,0,w,h);g.fillStyle='#5b6470';center('ふれあう通信中',w/2+24,68,40,300,japanese,600)
    g.strokeStyle='#5b6470';g.lineWidth=5;g.beginPath();g.arc(76,46,16,.5,2.6);g.arc(98,46,9,-1,1);g.stroke()})
  // 相手側の映像は写さず、画面の案内文と、向こう側に人が来る位置の淡い影だけにする。
  on('touch',(w,h)=>{
    const b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,'#5f7f8c');b.addColorStop(.62,'#7d98a0');b.addColorStop(1,'#3b4a4f')
    g.fillStyle=b;g.fillRect(0,0,w,h)
    g.fillStyle='rgba(222,236,240,.5)';g.beginPath();g.ellipse(214,410,58,72,0,0,7);g.fill();g.beginPath();g.ellipse(214,660,142,180,0,0,7);g.fill()
    g.fillStyle='#e2483c';dot(36,46,11);text('LIVE TOUCH',56,58,34,196,latin,700)
    g.fillStyle='#fff';text('いのち動的平衡館とつながっています。',26,100,21,366,japanese,700);text('あなたの鼓動を伝えることもできます。',26,130,21,356,japanese,700)
  })
  on('desk',(w,h)=>{
    g.fillStyle='#7fae1c';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=3.2
    dot(194,64,17);dot(228,66,17);center('いのち',w/2,120,26,96);center('ふれあう伝話',w/2,152,26,176)
    for(const s of [-1,1]){
      g.save();g.translate(w/2+s*92,340);g.scale(s*1.12,1.12)
      g.stroke(new Path2D('M-34,58Q-42,18 -34,-4V-46a8,8 0 0 1 16,0V-14V-62a8,8 0 0 1 16,0V-14V-58a8,8 0 0 1 16,0V-8V-40a8,8 0 0 1 16,0V20Q28,62 12,64H-22Q-32,64 -34,58M-34,18L-52,-4a8,8 0 0 1 12,-10L-34,-8'))
      g.restore();center('ふれる',w/2+s*92,360,15,0,japanese,700)
    }
    center('いのち動的平衡館と触感でつながりあっています。',w/2,486,17,376,japanese,700)
    center('Connect with the Dynamic Equilibrium of Life Pavilion through the sense of touch.',w/2,512,11,390,latin,500)
  })
  on('exit',(w,h)=>{g.fillStyle='#0d8a4e';g.fillRect(0,0,w,h);g.fillStyle='#e9fff2';dot(70,24,11);g.lineWidth=13;g.lineCap='round';g.strokeStyle='#e9fff2'
    g.stroke(new Path2D('M72,42L84,62L66,88M84,62L104,80M72,44L50,58M76,44L98,50'));g.fillRect(120,14,56,72);g.fillStyle='#0d8a4e';g.beginPath();g.moveTo(166,50);g.lineTo(140,30);g.lineTo(140,70);g.fill()})
  return canvas
}
