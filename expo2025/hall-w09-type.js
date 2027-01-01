// W09 館内の掲示。写真で読めた文だけを描き直し、読めない本文は行数と濃淡を帯で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const SIZE=2048,sans='"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Malgun Gothic","Apple SD Gothic Neo",sans-serif'
// 漢字の読みは写真と同じ位置に小さく振る。書式は [漢字|よみ]。
const ammonite=[
  'アンモライトは、[約|やく]7,500[万年前|まんねんまえ]の[白亜紀|はくあき]に[生息|せいそく]していたプラセンチセラス(Placenticeras)',
  '[属|ぞく]の[一種|いっしゅ]のアンモナイトの[化石|かせき]です。[化石|かせき]になる[過程|かてい]で[地層|ちそう]に加わった大きな[圧力|あつりょく]と[収縮|しゅうしゅく]に',
  'よって[押|お]し[潰|つぶ]されたため、アンモナイトの[殻|から]には[複雑|ふくざつ]な[亀裂|きれつ]が[生|しょう]じました。その[亀裂|きれつ]に[地層中|ちそうちゅう]の',
  '[豊富|ほうふ]な[炭酸|たんさん]カルシウムなどの[鉱物|こうぶつ]が[入|はい]り[込|こ]み、[蓄積|ちくせき]して[結晶化|けっしょうか]することで、[鮮|あざ]やかな[虹色|にじいろ]の',
  '[干渉効果|かんしょうこうか]を[生|しょう]じます。この[特殊|とくしゅ]なアンモナイトの[化石|かせき]は、[現在|げんざい]のカナダ、アルバータ[州|しゅう]に',
  '[住|す]むブラックフット[族|ぞく]によって、[古|ふる]くから[知|し]られていました。[彼|か]らはこの[不思議|ふしぎ]で[美|うつく]しい[石|いし]',
  'をバッファローの[毛皮|けがわ]で[包|つつ]み、[神|かみ]に[捧|ささ]げて[狩|か]りの[儀式|ぎしき]に[使|つか]ったと[伝|つた]えられています。その[後|ご]、',
  '1908[年|ねん]にカナダ[国立地理調査団|こくりつちりちょうさだん]によってアルバータ[州|しゅう]のセント・メリーズ[川|がわ]の[地層|ちそう]から',
  '[再発見|さいはっけん]されました。[世界中|せかいじゅう]のアンモナイトの[化石|かせき]の[中|なか]でも[特出|とくしゅつ]した[光学効果|こうがくこうか]を[持|も]っている',
  'という[理由|りゆう]から、「アンモライト（Ammolite）」と[呼|よ]ばれています。',
  'ここでは、[世界最大級|せかいさいだいきゅう]のアンモライトを[含|ふく]む[三点|さんてん]のアンモライトを[展示|てんじ]しています。']
const boards={
  ammonite:[880,800,g=>{
    g.back('#0b0908');g.text('アンモライト',44,70,46,'#f2e6da',700,4)
    ammonite.forEach((v,i)=>g.ruby(v,40,136+i*46,20.5,'#efe3d8',600,800))
    g.text('Ammolite',44,690,42,'#f2e6da',700,4);g.rows(44,722,780,3,18,'#b9aea4',.45)
  }],
  life:[520,760,g=>{
    g.back('#1a0403');g.text('生命進化の樹',44,96,58,'#ffe9dd',700,4)
    g.rows(46,138,300,1,26,'#f3cfc0',.6);g.rows(46,196,424,9,28,'#f3cfc0',.5);g.rows(46,482,424,8,24,'#e8bba9',.4)
  }],
  welcome:[1024,576,g=>{
    const c=g.c,v=c.createLinearGradient(0,0,0,576);v.addColorStop(0,'#081238');v.addColorStop(.55,'#1d3f95');v.addColorStop(1,'#0b1a4c');c.fillStyle=v;c.fillRect(0,0,1024,576)
    for(let i=0;i<70;i++){const a=i*2.39996,r=17*Math.sqrt(i+3);c.beginPath();c.arc(512+r*Math.cos(a)*2.2,288+r*Math.sin(a)*1.4,1.5+i%4,0,7);c.fillStyle=`rgba(${150+i%5*20},${205+i%3*20},255,${.18+.5*(i%7)/7})`;c.fill()}
    g.text('WELCOME TO',512,258,62,'#f5f9ff',300,9,'center');g.text('NATUREVERSE',512,356,96,'#ffffff',800,7,'center')
  }],
  expand:[760,650,g=>{
    g.back('#fff');const k='#4a4f52'
    g.ruby('[日常生活|にちじょうせいかつ]とテクノロジーの[融合|ゆうごう]',46,86,30,k,400,520);g.text('Fusion of technology and everyday life.',48,122,17,k,400)
    g.ruby('[生活|せいかつ][空間|くうかん]を[拡張|かくちょう]するわたし',46,216,54,k,400,660);g.text('My living space expanded.',48,274,29,k,400)
    g.text('拓展生活空间的我　생활 공간을 확장하는 나',48,318,26,k,400)
    ;['[空間|くうかん]の[制約|せいやく]を[超|こ]えて、[働|はたら]いたり、[誰|だれ]かを[助|たす]けたりすることができる[未来|みらい]。','[遠隔技術|えんかくぎじゅつ]は、“もうひとりのわたしがいたら”を[実現|じつげん]し、','[活躍|かつやく]できる[場所|ばしょ]を[拡|ひろ]げます。'].forEach((v,i)=>g.ruby(v,48,404+i*42,21,k,400,650))
    ;['A future where you can transcend the limits of space to work and help others.','Remote technology will expand the places you can be active,','and make “another you” a reality.'].forEach((v,i)=>g.text(v,48,534+i*28,18,k,400))
  }],
  health:[760,650,g=>{
    g.back('#fff');const k='#4b4641'
    g.rows(46,52,420,1,44,k,.4);g.text('My health w',46,150,34,k,400);g.rows(250,134,190,1,24,k,.4)
    g.text('被安心守护的我　지켜보',46,200,30,k,400);g.rows(400,184,130,1,20,k,.35)
    ;['[小型|こがた]センサーや[非接触型|ひせっしょくがた]センサーが、','24[時間|じかん]わたしの[暮|く]らしを[見守|みまも]ってくれる[未来|みらい]。','[眠|ねむ]っているときも、[働|はたら]いているときも、スポー','わたしよりも[早|はや]くからだの[異常|いじょう]にきづき、[知|し]ら'].forEach((v,i)=>g.ruby(v,46,284+i*48,25,k,400,560))
    g.rows(596,366,96,2,48,k,.35)
    ;['A future where you are protected by vital sensors m','your health 24 hours a day.','Whether asleep, at work, or playing sports, the sens','any abnormality in your body before you do and noti'].forEach((v,i)=>g.text(v,46,490+i*31,21,k,400));g.rows(566,476,120,1,16,k,.35);g.rows(560,538,120,2,31,k,.35)
  }],
  // 腰に補助具を付けた人台の横の壁。題は来場者の写真で読めた。本文と韓国語の題は字がつぶれているので空ける（未確認）。
  regain:[900,330,g=>{
    g.back('#fff');const k='#4b4641'
    g.ruby('[脳神経系|のうしんけいけい]とテクノロジーの[融合|ゆうごう]',40,74,34,k,400,560);g.text('Fusion of the brain and nervous system with technology.',42,110,18,k,400)
    g.ruby('[身体|しんたい][機能|きのう]が[改善|かいぜん]・[再生|さいせい]するわたし',40,206,60,k,400,820);g.text('My physical function improving and regenerating.',42,262,33,k,400)
    g.text('身体机能得到改善和再生的我',42,306,28,k,400)
  }],
  trybed:[1000,470,g=>{
    g.back('#fff');const k='#5d5572'
    g.ruby('さあ、あなたも[未来|みらい]のベッドを[体験|たいけん]してみよう。',30,70,36,k,500,900);g.text('Now, you can experience the bed of the future.',32,108,21,k,500);g.rows(32,124,540,1,16,k,.4)
    ;['01','02','03'].forEach((v,i)=>{const x=34+i*326;g.text(v,x,222,44,k,300);g.rows(x+66,196,176,2,18,k,.4)
      const c=g.c;c.strokeStyle='#8d86a8';c.lineWidth=2.5;c.beginPath();c.ellipse(x+130,366,104,42,-.12,0,7);c.stroke();c.fillStyle='#9c95b6'
      c.save();c.translate(x+124,346);c.rotate([-0.1,.5,1.35][i]);c.beginPath();c.arc(0,-44,11,0,7);c.fill();c.lineWidth=17;c.lineCap='round';c.strokeStyle='#9c95b6';c.beginPath();c.moveTo(0,-22);c.lineTo(0,14);if(i<1){c.lineTo(28,18);c.lineTo(32,50)}else c.lineTo(4,64);c.stroke();c.restore()})
  }],
  sleeptech:[1000,620,g=>{
    g.back('#fff');const k='#5d5572',c=g.c
    g.ruby('[未来|みらい]の[眠|ねむ]りをかなえる[技術|ぎじゅつ]',34,70,34,k,500,600);g.text('Technology for Future Sleep',36,106,20,k,500);g.rows(36,122,360,1,15,k,.4);g.rows(36,168,420,8,20,k,.38)
    c.strokeStyle='#77709b';c.lineWidth=4
    ;[[620,110],[850,110],[850,360],[560,390],[300,420]].forEach(([x,y],i)=>{c.beginPath()
      if(i===0)for(let j=0;j<9;j++){const a=j*.698;c.moveTo(x+18*Math.cos(a),y+18*Math.sin(a));c.lineTo(x+38*Math.cos(a),y+38*Math.sin(a))}
      else if(i===1){c.arc(x,y,30,0,7);c.moveTo(x+12,y);c.arc(x,y,12,0,7);c.moveTo(x+36,y-24);c.lineTo(x+52,y-38)}
      else if(i===2){c.roundRect?.(x-44,y-28,88,56,16);for(const d of [-20,0,20]){c.moveTo(x+d,y-16);c.lineTo(x+d,y+16)}}
      else if(i===3){c.moveTo(x,y+30);c.bezierCurveTo(x-62,y-10,x-28,y-46,x,y-16);c.bezierCurveTo(x+28,y-46,x+62,y-10,x,y+30)}
      else for(let j=0;j<3;j++)c.arc(x,y+20,14+j*12,Math.PI*1.2,Math.PI*1.8)
      c.stroke();g.rows(x-86,y+58,172,4,17,k,.36)})
  }],
  sleepname:[400,560,g=>{g.back('#f4f3f8');const k='#3d3a4c';g.text('未来の眠り',40,98,50,k,600,2);g.text('Future Sleep',42,150,32,k,500);g.text('未来的睡眠',42,200,28,k,500);g.text('미래의 수면',42,244,28,k,500);g.rows(42,292,310,9,24,k,.36)}],
  contest:[1500,360,g=>{
    g.back('#17181c');g.text('みんなの万博　アイデアコンテスト',750,104,76,'#f7f8fb',800,2,'center');g.text('入賞アイデア・事業プラン発表',750,172,46,'#f7f8fb',700,2,'center')
    ;['誰もが健康でイキイキと活躍できる社会(『ありがとう』が響き合う新しい世界)の実現に向けて、','「からだ」「こころ」「きずな」をテーマに、実現したい世界についての夢やアイデア・事業プランを募集しました。'].forEach((v,i)=>g.text(v,750,240+i*46,26,'#eef0f4',500,0,'center'))
  }],
  exit:[340,150,g=>{g.back('#eef8f0');g.text('EXIT',36,106,82,'#13864c',800,3);const c=g.c;c.fillStyle='#13864c';c.beginPath();c.moveTo(316,75);c.lineTo(272,40);c.lineTo(272,62);c.lineTo(236,62);c.lineTo(236,88);c.lineTo(272,88);c.lineTo(272,110);c.fill()}],
  cyberdyne:[420,80,g=>{g.back('#fff');g.text('CYBERDYNE',210,60,56,'#2e74b7',800,3,'center')}],
  asahi:[420,80,g=>{g.back('#fff');g.text('ASAHI INTECC',210,57,46,'#1d3f86',800,1,'center')}],
  obayashi:[300,80,g=>{g.back('#fff');g.text('大林組',150,60,54,'#25282c',700,6,'center')}],
  awaji:[620,250,g=>{const c=g.c,v=c.createLinearGradient(0,0,620,250);v.addColorStop(0,'#4db1cf');v.addColorStop(.5,'#f0eadb');v.addColorStop(1,'#e07c4a');c.fillStyle=v;c.fillRect(0,0,620,250)
    for(let i=0;i<9;i++){c.fillStyle=['#cf3f35','#2f7f5c','#e9b83c','#2e5e95'][i%4];c.fillRect(8+i*68,i%2?8:176,60,60)}
    c.fillStyle='rgba(255,255,255,.93)';c.fillRect(48,70,524,108);g.text('淡路島西海岸',310,152,78,'#d93b32',900,2,'center')}],
  arrow:[128,128,g=>{g.back('#efe6f2');const c=g.c;c.strokeStyle='#4b3b56';c.lineWidth=12;c.beginPath();c.moveTo(100,64);c.lineTo(30,64);c.moveTo(58,34);c.lineTo(28,64);c.lineTo(58,94);c.stroke()}],
  hand:[200,320,g=>{g.back('#f4f5f6');const c=g.c;c.strokeStyle='#2c3f7d';c.lineWidth=10;c.beginPath();c.arc(100,98,70,0,7);c.stroke();c.fillStyle='#2c3f7d'
    c.beginPath();c.roundRect?.(72,94,56,46,14);for(let i=0;i<4;i++)c.roundRect?.(72+i*14.5,56+(i%3?0:9),11,54,5);c.roundRect?.(56,98,20,12,5);c.fill();c.beginPath();c.moveTo(50,49);c.lineTo(150,147);c.stroke();g.rows(34,206,132,4,22,'#434852',.42)}],
  tip:[220,300,g=>{g.back('#f7f6f2');g.rows(24,30,172,2,28,'#454545',.6);g.rows(24,106,172,8,21,'#555',.36)}]
}
// 幹の板に読めた語。
export const words=['Self-Aware','Sensory','GAFA','LLM','Tim Berners-Lee','Eyes','AI']
words.forEach((v,i)=>{boards['word'+i]=[380,84,g=>{g.back('#fff');g.text(v,190,60,48,'#2b0502',600,1,'center')}]})
// 入賞者の掲示。写真の色面と行の配置だけを残す。応募者名と本文は読めない。
const covers=['#7fae86','#2d86d6','#e9eaee','#d8cfc6','#9ed3a8','#f1c14a','#7bb6d8']
covers.forEach((v,i)=>{boards['entry'+i]=[230,280,g=>{
  g.back('#e5372c');const c=g.c;c.fillStyle='#fbfbf9';c.fillRect(14,14,202,252);c.fillStyle='#585062';c.fillRect(150,14,66,112);c.fillStyle='#f5f5f7';c.fillRect(158,56,50,56);c.fillStyle=i%2?'#d8392e':'#2162bd';c.fillRect(174,20,36,12)
  c.fillStyle=v;c.fillRect(14,14,136,112);c.fillStyle='rgba(255,255,255,.62)'
  if(i===1){c.fillStyle='#d9b583';c.fillRect(14,92,136,34);c.fillStyle='#6d4024';c.fillRect(52,58,46,24);c.fillRect(94,42,10,26);c.fillRect(56,78,6,30);c.fillRect(88,78,6,30)}
  else if(i===4){c.fillStyle='#1b7a55';for(let j=0;j<4;j++){c.beginPath();c.arc(52+j*17,36,7,0,7);c.fill()}c.fillStyle='#d6dde4';c.beginPath();c.ellipse(92,92,40,22,.6,0,7);c.fill()}
  else{c.beginPath();c.arc(52+i*7,70,24+i*2,0,7);c.fill();c.fillRect(88,44,44,14)}
  g.rows(24,138,130,1,17,'#26262a',.75);g.rows(24,166,86,5,18,'#4a4a4e',.42);g.rows(122,166,84,5,18,'#8a8a90',.34)
}]})
// 棚組みで固定配置する。位置は描画環境がなくても決まる。大判の面は見る距離に合わせて縮める。
const zoom={life:.56,welcome:.6,expand:.82,health:.8,regain:.36,trybed:.72,sleeptech:.68,sleepname:.62,contest:.72,awaji:.6,ammonite:.9}
words.forEach((v,i)=>{zoom['word'+i]=.5})
const places={}
{
  let x=0,y=0,row=0
  const sized=Object.entries(boards).map(([n,[w,h]])=>[n,[w,h].map(v=>Math.round(v*(zoom[n]||1)))])
  for(const [name,[w,h]]of sized.sort((a,b)=>b[1][1]-a[1][1])){
    if(x+w>SIZE){x=0;y+=row+6;row=0}
    places[name]=[x,y,w,h];x+=w+6;row=Math.max(row,h)
  }
  if(y+row>SIZE)throw Error('掲示の面積を超えました '+(y+row))
}
export const rect=name=>{const [x,y,w,h]=places[name];return [(x+1)/SIZE,1-(y+h-1)/SIZE,(x+w-1)/SIZE,1-(y+1)/SIZE]}
export const ratio=name=>places[name][3]/places[name][2]
export const extent=places
export function lettering(renderer,mobile){
  if(typeof document==='undefined'){
    const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);t.needsUpdate=true
    return t
  }
  const canvas=document.createElement('canvas'),scale=mobile?.6:1
  canvas.width=canvas.height=Math.round(SIZE*scale)
  const c=pen(canvas.getContext('2d'),letters)
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
  for(const [name,[x,y]]of Object.entries(places)){
    const [w,h]=boards[name],s0=scale*(zoom[name]||1)
    c.save();c.setTransform(s0,0,0,s0,x*scale,y*scale);c.beginPath();c.rect(0,0,w,h);c.clip()
    const font=(s,n)=>{c.font=n+' '+s+'px '+sans}
    const text=(v,a,b,s,k,n=400,gap=0,align='left')=>{
      font(s,n);c.fillStyle=k;c.textBaseline='alphabetic'
      const g=[...v],l=g.reduce((o,q)=>o+c.measureText(q).width+gap,-gap),limit=align==='center'?w-24:w-a-14,q=Math.min(1,limit/l)
      c.save();c.translate(align==='center'?a-l*q/2:a,b);c.scale(q,1)
      if(gap){let o=0;for(const t of g){c.fillText(t,o,0);o+=c.measureText(t).width+gap}}else c.fillText(v,0,0)
      c.restore()
    }
    const ruby=(v,a,b,s,k,n,limit)=>{
      const parts=v.split(/(\[[^\]]+\])/).filter(Boolean).map(t=>t[0]==='['?t.slice(1,-1).split('|'):[t])
      font(s,n);const wide=parts.map(([t])=>c.measureText(t).width),l=wide.reduce((o,q)=>o+q,0),q=Math.min(1,limit/l)
      c.save();c.translate(a,b);c.scale(q,1);c.fillStyle=k;let o=0
      parts.forEach(([t,r],i)=>{
        font(s,n);c.fillText(t,o,0)
        if(r){font(s*.43,n);const u=c.measureText(r).width,z=Math.min(1,(wide[i]+s*.5)/u);c.save();c.translate(o+(wide[i]-u*z)/2,-s*.98);c.scale(z,1);c.fillText(r,0,0);c.restore()}
        o+=wide[i]
      })
      c.restore()
    }
    // 判読できない本文。文字には見せず、行の長さと濃さだけを写す。
    const rows=(a,b,l,n,step,k,alpha)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
    boards[name][2]({c,text,ruby,rows,back:k=>{c.fillStyle=k;c.fillRect(0,0,w,h)}})
    c.restore()
  }
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1)
  return t
}
