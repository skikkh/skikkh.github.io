// X03 の版面と、映像に使う手描きのクラゲ。会期写真で読めた文だけを描き、読めない行は位置と濃淡で残す。
import {pen as inkPen} from './outline-pen.js'
import letters from './inside-type.js'
const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
const round='"Hiragino Maru Gothic ProN","Zen Maru Gothic","Yu Gothic",sans-serif'
const hand='"Klee One","Klee","YuKyokasho","Yu Kyokasho N","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif'
const TAU=Math.PI*2

function pen(x){
  const text=(t,a,b,size,{w=600,at='center',c='#1c1d20',f=sans,max}={})=>{
    // 幅を超える行は、字を縦横同じ割合で縮める。
    x.font=`${w} ${size}px ${f}`;if(max){const m=x.measureText(t).width;if(m>max)x.font=`${w} ${(size*max/m).toFixed(1)}px ${f}`}
    x.textAlign=at;x.textBaseline='middle';x.fillStyle=c;x.fillText(t,a,b)
  }
  const bar=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)}
  // 判読できない小さな行。長さの違う短い線の列で、行の位置と濃さだけを伝える。
  const lines=(a,b,w,n,step,h,c,seed=1)=>{x.fillStyle=c/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
  // 館の標章。赤橙の線画のクラゲと小さな館名。
  const mark=(a,b,w)=>{
    x.save();x.translate(a,b);x.scale(w/100,w/100);x.strokeStyle='#d8573a';x.lineWidth=2.6;x.lineCap='round'
    for(let i=0;i<5;i++){x.beginPath();x.moveTo(-48+i*2,-3+i*2.6);x.bezierCurveTo(-34,-14+i*3,-20,-9+i*2,-6-i*2,-2+i*3);x.stroke()}
    x.beginPath();x.arc(-45,-2,2.6,0,TAU);x.fillStyle='#d8573a';x.fill()
    text('クラゲ館',24,0,13,{w:500,c:'#c4553d',f:hand});x.restore()
  }
  return {text,bar,lines,mark}
}

export function printSheet(mobile){
  const S=mobile?1024:2048,canvas=document.createElement('canvas');canvas.width=canvas.height=S
  const x=inkPen(canvas.getContext('2d'),letters),rect={},{text,bar,lines,mark}=pen(x)
  x.scale(S/2048,S/2048)
  // 版面は高い順に、いちばん低いすき間へ詰める。
  // z は、実物の小さい札を小さく描くための倍率。
  const jobs=[],add=(name,w,h,draw,z=1)=>jobs.push({name,w:Math.round(w*z),h:Math.round(h*z),draw:z===1?draw:()=>{x.scale(z,z);draw(w,h)}})
  function settle(){
    let sky=[[4,4,2040]]
    for(const {name,w,h,draw} of jobs.sort((a,b)=>b.h-a.h||b.w-a.w)){
      let best
      for(const [a] of sky){
        if(a+w+6>2048)continue
        const y=Math.max(...sky.filter(([b,,l])=>b<a+w+6&&b+l>a).map(q=>q[1]))
        if(!best||y<best[1])best=[a,y]
      }
      if(!best||best[1]+h>2044)throw Error('版面が収まりません '+name)
      const [px,py]=best,end=px+w+6,next=[]
      for(const [a,y,l] of sky){if(a<px)next.push([a,y,Math.min(l,px-a)]);if(a+l>end)next.push([Math.max(a,end),y,a+l-Math.max(a,end)])}
      next.push([px,py+h+6,w+6]);sky=next.sort((a,b)=>a[0]-b[0])
      x.save();x.translate(px,py);x.beginPath();x.rect(0,0,w,h);x.clip();draw(w,h);x.restore()
      rect[name]=[(px+1)/2048,(py+1)/2048,(w-2)/2048,(h-2)/2048]
    }
  }
  const paper=(w,h,c='#f7f6f2')=>bar(0,0,w,h,c)

  add('sponsor',620,860,(w,h)=>{
    paper(w,h,'#f6f5f1');mark(w*.5,66,150)
    for(const y of [104,250,392,540,690])bar(52,y,w-120,1.6,'#c9c8c4')
    for(const y of [96,242,384,532,682])lines(56,y-6,64,1,6,4,'#a5a5a3',y)
    x.lineWidth=17;x.strokeStyle='#c8232c';x.beginPath();x.arc(108,178,25,0,TAU);x.stroke()
    text('DaiwaHouse',150,180,54,{at:'left',w:700,c:'#231f20',max:290});text('Group',446,181,50,{at:'left',w:400,c:'#231f20',max:128});text('®',578,192,13,{w:400})
    text('DNP',w*.5,306,74,{w:900,c:'#1a3f8f'});text('大日本印刷',w*.5,360,26,{w:600,c:'#2c3c66'})
    x.fillStyle='#1b62ad';x.beginPath();x.moveTo(86,474);x.lineTo(128,430);x.lineTo(128,474);x.fill();x.fillStyle='#d8343a';x.beginPath();x.moveTo(94,482);x.lineTo(136,452);x.lineTo(136,496);x.fill()
    text('東武',182,440,20,{w:700});text('トップ',188,464,20,{w:700});text('ツアーズ',194,488,20,{w:700})
    ;['#e0483b','#eda23a','#58a85a','#3b7fc0'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=4;x.beginPath();x.moveTo(258,478+i*4);x.quadraticCurveTo(330,440+i*7,392,486-i*3);x.stroke()});text('ひかりのくに',324,450,23,{w:600,c:'#c93c36',f:round})
    bar(446,426,76,76,'#143c96');x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.moveTo(458,478);x.quadraticCurveTo(480,452,512,454);x.stroke();x.beginPath();x.moveTo(470,488);x.quadraticCurveTo(488,466,512,464);x.stroke()
    ;[['#43885a',62],['#2f3136',70],['#7c8791',68],['#26324c',66],['#a3a4a5',70],['#8f9091',74]].forEach(([c,l],i)=>lines(66+i*84,574,l,1,8,11,c,i+2))
    ;[['#3a4350',62],['#d8902f',52],['#b4333a',62],['#96453a',64],['#2d3a58',62]].forEach(([c,l],i)=>lines(66+i*88,614,l,1,8,11,c,i+12))
    ;[['#36588a',64],['#4b5561',68],['#27324b',64]].forEach(([c,l],i)=>lines(160+i*108,716,l,1,8,10,c,i+20));lines(166,756,34,2,12,8,'#5b6c80',5)
  })
  add('wave',1000,568,(w,h)=>{
    paper(w,h,'#f4f4f6');x.save();x.beginPath();x.rect(24,22,618,384);x.clip();bar(24,22,618,384,'#ecebec')
    const cx=332,cy=214
    x.lineWidth=1.3
    for(let i=0;i<190;i++){const a=i*2.39996,r=60+300*((i*37)%100)/100;x.strokeStyle=i%3?'#cfcfd2':'#bdbdc1';x.beginPath();x.moveTo(cx+Math.cos(a)*r*.4,cy+Math.sin(a)*r*.32);x.lineTo(cx+Math.cos(a+.12)*r*1.15,cy+Math.sin(a+.12)*r*.82);x.stroke()}
    for(let r=1;r<9;r++)for(let i=0;i<8+r*5;i++){
      const a=TAU*(i+.5*(r%2))/(8+r*5),d=r*42,u=cx+Math.cos(a)*d*1.02,v=cy+Math.sin(a)*d*.66+r*r*.6,s=1.6+r*.95
      x.fillStyle=v>cy+70?['#7d3f8c','#b34a86','#3f3b52'][i%3]:v<cy-20?['#e2742c','#ea8b48'][i%2]:['#6b4632','#39322e','#c4602e'][i%3];x.beginPath();x.ellipse(u,v,s,s*1.12,0,0,TAU);x.fill()
    }
    x.restore();x.fillStyle='rgba(120,196,222,.75)';x.beginPath();x.arc(346,164,24,0,TAU);x.fill();bar(300,96,80,26,'#5f8e88');x.strokeStyle='#e9f3ef';x.lineWidth=2;x.beginPath();x.moveTo(304,110);x.quadraticCurveTo(320,96,340,110);x.quadraticCurveTo(360,122,376,106);x.stroke()
    x.fillStyle='#37332f';x.beginPath();x.arc(222,260,20,0,TAU);x.fill()
    bar(262,296,330,70,'#dfdfe2');text('音楽がひとめで分かるよ',420,306,13,{w:500,c:'#666'});for(let i=0;i<44;i++)bar(270+i*7.2,322,6.4,34,'#fafafa');for(let i=0;i<43;i++)if([0,1,3,4,5].includes(i%7))bar(275+i*7.2,322,4,20,'#33343a')
    bar(334,338,6.4,18,'#e2742c');bar(356,336,6.4,20,'#c632b0');bar(378,336,6.4,20,'#e3d431');bar(406,322,6.4,34,'#36a0d8');bar(420,322,6.4,34,'#2b46b8');bar(428,322,6.4,34,'#c93440')
    x.strokeStyle='#f0a9b2';x.lineWidth=3;x.strokeRect(26,414,612,138);text('音色セレクター',40,430,15,{at:'left',w:700});text('空間の雰囲気を選んでみよう',160,430,13,{at:'left',w:400,c:'#555'})
    ;[['わくわく楽しい','#d673a8'],['可能性','#93b832'],['子どもの\nこころ','#ddd83a'],['いのち','#cf3a2c'],['成長','#4b9b3a'],['創造性','#58b4de'],['探究','#2447b4'],['コミュニ\nケーション','#e19a34']].forEach(([t,c],i)=>{
      const a=40+i*74;x.fillStyle=c;x.beginPath();x.roundRect(a,452,62,80,7);x.fill();if(i===3){x.strokeStyle='#8f2a20';x.lineWidth=3;x.stroke()}
      t.split('\n').forEach((s,j,q)=>text(s,a+31,492+(j-(q.length-1)/2)*15,s.length>5?8.5:12,{c:'#fff',w:700}))})
    x.fillStyle='#4b3a27';x.beginPath();x.roundRect(676,20,240,196,10);x.fill();x.fillStyle='#e0a24a';x.fillRect(676,24,8,188)
    text('クラゲウェーブで現在活躍中のクラゲ',798,40,12.5,{c:'#f3efe6',w:600});x.fillStyle='#b9bfe8';x.beginPath();x.ellipse(826,116,44,40,.3,0,TAU);x.fill();x.fillStyle='#d9dcf4';x.beginPath();x.ellipse(836,108,28,24,.3,0,TAU);x.fill()
    for(let i=0;i<7;i++){x.strokeStyle='#cdd2f0';x.lineWidth=7-i*.5;x.beginPath();x.moveTo(796+i*4,100+i*8);x.quadraticCurveTo(760,96+i*10,742+i*5,106+i*9);x.stroke()}
    text('海遊館',694,180,12,{at:'left',c:'#efe9dc'});text('ミズクラゲ',694,200,16,{at:'left',c:'#fff',w:700})
    text('クラゲウェーブとは',680,238,18,{at:'left',f:hand,w:600})
    ;['「クラゲWAVE」では、クラゲ館を漂う見えな','い6匹のクラゲ達が、クラゲ館大屋根や創造の','木の光や音を奏でる仕組みを紹介しています。','6匹のクラゲ（3匹は水族館からの動画提供','ベース、3匹はsteAmクラゲ）には各々音が割','り当てられています。クラゲたちが絡みあうと','不協和音が！？ぜひ、クラゲたちが生み出す五','感の音楽を楽しんでください。'].forEach((t,i)=>text(t,680,264+i*16.4,11.8,{at:'left',w:400}))
    ;['In "Jellyfish WAVE," six invisible','jellyfish drifting through the Jellyfish','Pavilion create a symphony of light','and sound on the grand roof of the','pavilion and the Tree of Creation.','Three of the jellyfish are based on','video footage provided by the','aquarium, while the other three are','steAm jellyfish. Each jellyfish is','assigned a unique sound, and when','they intertwine, discordant tones','emerge!? Enjoy the multisensory','music created by these jellyfish!'].forEach((t,i)=>text(t,680,404+i*12.4,11.6,{at:'left',w:400}))
  })
  add('counter',360,450,(w,h)=>{paper(w,h);mark(w/2,44,104);text('QRコード',w/2,148,66,{w:700,max:w-44});text('受付',w/2,248,96,{w:700});text('Reception Counter',w/2,350,37,{w:600,max:w-34})},.72)
  add('piano',420,444,(w,h)=>{
    paper(w,h,'#efe4dd');mark(w*.56,50,86);text('ピアノのふたを開けな',34,136,37,{at:'left',w:700,max:w-62});text('いでください。',34,190,37,{at:'left',w:700})
    text('Do not open the piano',34,282,29,{at:'left',w:600});text('without having Authori',34,322,29,{at:'left',w:600});lines(348,317,40,1,8,11,'#8d8681',3);text('the Staff.',34,362,29,{at:'left',w:600})},.74)
  add('line',440,316,(w,h)=>{paper(w,h);mark(w/2,28,84);['ご予約済の方はお手元に','QRコードをご準備いただき','こちらへお並びください。'].forEach((t,i)=>text(t,w/2,78+i*46,34,{w:600,max:412}));text('Reservation holders,',w/2,232,25,{w:500});text('please line up here with QR code.',w/2,266,25,{w:500,max:412})},.84)
  add('arrow',330,392,(w,h)=>{paper(w,h);mark(w/2,30,84);text('受付',w/2,126,104,{w:700});text('Reception Counter',w/2,214,35,{w:600,max:w-34});x.fillStyle='#d3262b';x.beginPath();x.moveTo(w/2,252);x.lineTo(w/2+48,304);x.lineTo(w/2+20,304);x.lineTo(w/2+20,364);x.lineTo(w/2-20,364);x.lineTo(w/2-20,304);x.lineTo(w/2-48,304);x.fill()})
  add('reserve',360,392,(w,h)=>{paper(w,h);mark(w/2,30,84);text('事前予約制',w/2,150,66,{w:800,max:w-28});text('Reservation only',w/2,246,41,{w:600,max:w-34})})
  add('notice',330,330,(w,h)=>{
    paper(w,h);for(let i=0;i<3;i++){const a=70+i*95;x.strokeStyle='#cf2e2c';x.lineWidth=7;x.beginPath();x.arc(a,64,32,0,TAU);x.stroke();x.beginPath();x.moveTo(a-22,42);x.lineTo(a+22,86);x.stroke();bar(a-12,54,24,20,'#33353a');bar(a-4,44,8,10,'#33353a')}
    x.fillStyle='#e8b52c';x.beginPath();x.moveTo(118,108);x.lineTo(152,166);x.lineTo(84,166);x.fill();bar(115,126,6,22,'#2b2b2b');bar(196,112,62,50,'#23252b');lines(30,190,w-60,3,18,9,'#6d6e72',4);lines(30,254,w-60,4,13,6,'#8b8c90',9)},.8)
  // 昇降口の横の三枚組の紙と、列の先頭の札。文面は会期中の来場者写真二枚。三枚目の紙と先頭の英文は読めず空けている（未確認）。
  const ban=(a,b,r,kind)=>{
    if(kind===3){x.fillStyle='#d9a13a';x.strokeStyle='#4a3a22';x.lineWidth=1.6;x.beginPath();x.moveTo(a,b-r);x.lineTo(a+r*1.05,b+r*.8);x.lineTo(a-r*1.05,b+r*.8);x.closePath();x.fill();x.stroke();x.strokeStyle='#2b2b2b';x.lineWidth=r*.16;x.lineCap='round';x.beginPath();x.arc(a,b-r*.28,r*.07,0,TAU);x.moveTo(a,b-r*.1);x.lineTo(a-r*.08,b+r*.25);x.lineTo(a+r*.25,b+r*.5);x.moveTo(a-r*.08,b+r*.25);x.lineTo(a-r*.3,b+r*.55);x.stroke();return}
    if(kind===0){bar(a-r*.3,b-r*.55,r*.6,r*1.1,'#2b2b2e');bar(a-r*.22,b-r*.4,r*.44,r*.75,'#f4f1ee')}
    if(kind===1){bar(a-r*.52,b-r*.28,r*1.04,r*.7,'#2b2b2e');bar(a-r*.2,b-r*.45,r*.4,r*.2,'#2b2b2e');x.fillStyle='#f4f1ee';x.beginPath();x.arc(a,b+r*.06,r*.2,0,TAU);x.fill()}
    if(kind===2){bar(a+r*.08,b-r*.3,r*.4,r*.75,'#2b2b2e');bar(a+r*.26,b-r*.6,r*.06,r*.3,'#2b2b2e');bar(a-r*.55,b,r*.52,r*.14,'#2b2b2e');bar(a-r*.55,b+r*.2,r*.52,r*.22,'#2b2b2e')}
    x.strokeStyle='#c4232b';x.lineWidth=r*.17;x.beginPath();x.arc(a,b,r*.9,0,TAU);x.moveTo(a-r*.62,b-r*.62);x.lineTo(a+r*.62,b+r*.62);x.stroke()
  }
  add('caution',420,891,(w,h)=>{
    paper(w,h);const say=(t,a,b,z=21)=>text(t,a,b,z,{at:'left',w:700}),ruby=(t,a,b)=>text(t,a,b,7.5,{w:600})
    for(let i=0;i<3;i++){x.strokeStyle='#cf9a90';x.lineWidth=1;x.strokeRect(18,14+i*297,384,269);if(i)bar(0,i*297-.5,w,1,'#d2cfca')}
    mark(360,34,62);text('注意事項',206,42,33,{w:700})
    say('◆携帯電話はマナーモードに',26,92);ruby('けいたいでんわ',89,76);say('設定をお願いいたします。',47,124);ruby('せってい',68,109);ruby('ねが',141,109)
    say('◆フラッシュ撮影はご遠慮ください。',26,166);ruby('さつえい',173,150);ruby('えんりょ',257,150)
    say('◆飲食は禁止となります。',26,206);ruby('いんしょく',68,190);ruby('きんし',131,190)
    say('◆地下は暗くなっておりますので',26,244);ruby('ちか',68,229);ruby('くら',120.5,229);say('足元にお気を付けください。',47,272);ruby('あしもと',68,258);ruby('き',141.5,258);ruby('つ',183.5,258)
    ;[108,154,199,246].forEach((b,i)=>ban(384,b,15,i))
    mark(360,331,62);text('Attention',206,344,33,{w:700})
    say('◆Please put your phone on',34,394,20);say('silent mode.',34,416,20);say('◆Please do not use flash.',34,448,20);say('◆Please do not eat and drink.',34,480,20);say('◆Please watch your step, it’s',34,512,20);say('dark inside.',34,534,20)
    ;[396,434,472,510].forEach((b,i)=>ban(384,b,15,i));mark(210,622,62)
  },.5)
  add('head',297,420,(w,h)=>{
    paper(w,h);bar(0,209.5,w,1,'#d2cfca');mark(w/2,24,66);text('受付済みの方',w/2,62,24,{w:700});text('先 頭',w/2,108,46,{w:800})
    mark(236,226,62);text('ネックパスをお持ちの方は',w/2,262,19,{w:700});text('こちらにお並びください',w/2,288,19,{w:700});text('Neck pass holders,',w/2,325,18,{w:600});text('Please make a line here.',w/2,352,18,{w:600})
  },.5)
  add('lamp',900,290,(w,h)=>{paper(w,h,'#fbfaf5');text('いのちの根っこ',330,66,62,{w:400,c:'#5c5a58',f:hand});text('Roots of Life',330,128,31,{w:600,c:'#5c5a58',f:round});text('＜＜＜',150,210,58,{w:500,c:'#6a6867'});text('入口',306,210,56,{w:500,c:'#5c5a58'});text('Entrance',486,212,50,{w:600,c:'#5c5a58',f:round})})
  add('exit',400,236,(w,h)=>{paper(w,h,'#f2f3f4');mark(w/2,28,84);text('出口',w/2,104,84,{w:700,c:'#2b2d31'});text('EXIT',w/2,192,54,{w:700,c:'#2b2d31'})})
  add('mercato',1010,274,(w,h)=>{
    paper(w,h,'#f0eee8');x.fillStyle='#1d3a55'
    const face=`"Chalkboard SE","Marker Felt","Comic Sans MS",${round}`,wide=(s,z)=>{x.font=`800 ${z}px ${face}`;return [...s].reduce((n,c)=>n+x.measureText(c).width*1.04,0)},fit=Math.min(1,(w-104)/(wide('KURAGE',118)+44+wide('Mercato',108)))
    let a=(w-fit*(wide('KURAGE',118)+44+wide('Mercato',108)))/2
    const put=(s,z,dy)=>{const size=z*fit;for(const [i,c] of [...s].entries()){x.save();x.font=`800 ${size}px ${face}`;const l=x.measureText(c).width;x.translate(a+l/2,142+dy+[4,-5,3,-2,5,-4,2][i%7]);x.rotate([-.05,.03,-.02,.05,-.03,.02,.04][i%7]);x.textAlign='center';x.textBaseline='middle';x.fillText(c,0,0);x.restore();a+=l*1.04}}
    put('KURAGE',118,0);a+=44*fit;put('Mercato',108,6)})
  add('listen',480,254,(w,h)=>{const q=x.createLinearGradient(0,0,w,h);q.addColorStop(0,'#6f6e6b');q.addColorStop(1,'#5c5b59');x.fillStyle=q;x.fillRect(0,0,w,h);text('わたしを聴く',w*.49,66,68,{w:500,c:'#f3f2ee',f:round});text('Listen to Myself',w*.47,154,46,{w:500,c:'#efeeea',f:round});code(w-66,h-88,56)})
  function code(a,b,s,k=0){ // 色の升目の案内符号
    bar(a,b,s,s,'#f4f3ee');bar(a+s*.09,b+s*.09,s*.82,s*.82,'#17181c');const c=['#e84f7d','#46b5d9','#f1d23a','#17181c','#f1d23a','#46b5d9','#e84f7d']
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)bar(a+s*(.19+.125*i),b+s*(.19+.125*j),s*.126,s*.126,c[(i*3+j*5+i*j+k)%7])
  }
  add('tag',96,96,()=>code(0,0,96));add('tag2',96,96,()=>code(0,0,96,2))
  add('private',150,40,(w,h)=>{paper(w,h,'#16181d');text('Private',w/2,h/2,24,{w:500,c:'#d8d9dc'})})
  add('fire',420,54,(w,h)=>{paper(w,h,'#17181b');text('消火器　FIRE EXTINGUISHER',w/2,h/2,24,{w:700,c:'#eceded',max:404})})
  add('fireIcon',64,96,(w,h)=>{paper(w,h,'#c8232b');bar(22,34,20,46,'#fff');bar(26,22,12,12,'#fff');bar(14,20,16,5,'#fff');bar(44,28,4,30,'#fff')})
  add('run',260,130,(w,h)=>{paper(w,h,'#eafbef');x.fillStyle='#148a4a';x.fillRect(150,18,84,94);bar(162,28,60,84,'#eafbef');x.strokeStyle='#148a4a';x.lineWidth=13;x.lineCap='round';x.beginPath();x.arc(112,30,8,0,TAU);x.fillStyle='#148a4a';x.fill();for(const q of [[104,48,92,78],[92,78,112,104],[92,78,66,94],[102,52,126,66],[100,52,74,58]]){x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke()}})
  add('press',190,190,(w,h)=>{x.fillStyle='#f4f2ee';x.beginPath();x.arc(95,95,93,0,TAU);x.fill();text('やさしく',95,56,34,{w:700});text('押してね',95,94,34,{w:700});text('Please press',95,130,20,{w:600});text('gently.',95,152,20,{w:600})})
  // 白いピアノに描かれた子どもの絵。実写で見分けられる、クラゲ・傘・魚・虹・顔などの形と色を線で写す。
  const ink=['#d8382f','#2f62b0','#2f8f57','#e58a2c','#7a4aa0','#3aa3bd','#d9558c','#caa52c']
  for(let n=0;n<10;n++)add('kid'+n,96,96,()=>{
    const c=ink[n%8],d=ink[(n*3+2)%8],e=ink[(n*5+4)%8];x.lineCap=x.lineJoin='round';x.lineWidth=5.5;x.strokeStyle=c;x.fillStyle=d
    const path=(q,close)=>{x.beginPath();q.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(close)x.closePath()}
    if(n<5){x.beginPath();x.moveTo(16,50);x.bezierCurveTo(16,6,80,6,80,50);x.closePath();if(n%2===0){x.fill()}x.stroke();for(let i=0;i<4;i++){x.strokeStyle=[c,e][i%2];x.beginPath();x.moveTo(24+i*16,54);x.bezierCurveTo(18+i*16,66,32+i*16,72,22+i*17,88);x.stroke()}x.fillStyle='#26262a';if(n%2){x.beginPath();x.arc(38,36,4,0,TAU);x.arc(58,36,4,0,TAU);x.fill()}else{x.strokeStyle=e;x.beginPath();x.moveTo(26,38);x.lineTo(70,34);x.stroke()}}
    else if(n===5){x.beginPath();x.ellipse(42,48,28,18,0,0,TAU);x.fill();x.stroke();path([[68,48],[88,32],[86,64]],1);x.stroke();x.fillStyle='#26262a';x.beginPath();x.arc(28,44,4,0,TAU);x.fill()}
    else if(n===6)[ink[0],ink[3],ink[2],ink[1]].forEach((q,i)=>{x.strokeStyle=q;x.lineWidth=7;x.beginPath();x.arc(48,74,40-i*8,Math.PI,TAU);x.stroke()})
    else if(n===7){x.beginPath();x.arc(48,48,30,0,TAU);x.stroke();x.fillStyle=c;x.beginPath();x.arc(37,42,4.5,0,TAU);x.arc(59,42,4.5,0,TAU);x.fill();x.beginPath();x.arc(48,50,15,.3,2.8);x.stroke()}
    else if(n===8){x.beginPath();x.moveTo(12,52);x.quadraticCurveTo(48,-8,84,52);x.quadraticCurveTo(72,42,60,52);x.quadraticCurveTo(48,42,36,52);x.quadraticCurveTo(24,42,12,52);x.fill();x.stroke();x.beginPath();x.moveTo(48,50);x.lineTo(48,80);x.quadraticCurveTo(48,90,38,86);x.stroke()}
    else{for(let i=0;i<8;i++){const a=TAU*i/8;x.strokeStyle=ink[i];x.beginPath();x.moveTo(48+Math.cos(a)*12,48+Math.sin(a)*12);x.lineTo(48+Math.cos(a)*34,48+Math.sin(a)*34);x.stroke()}}
  },.9)
  add('orchestra',760,428,(w,h)=>{
    const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2f4a3f');q.addColorStop(.55,'#1b2b2c');q.addColorStop(1,'#10181c');x.fillStyle=q;x.fillRect(0,0,w,h)
    for(let i=0;i<60;i++){const a=(i*137)%w,b=40+(i*91)%(h-80);x.fillStyle=['rgba(98,128,70,.42)','rgba(180,168,90,.30)','rgba(74,104,96,.42)','rgba(140,96,60,.26)'][i%4];x.beginPath();x.ellipse(a,b,16+i%5*9,30+i%7*8,i,0,TAU);x.fill()}
    ;[...'ごちゃまぜオーケストラ'].forEach((c,i)=>text(c,w/2+(i-5)*50,54+(i%2?5:-4),46,{w:700,c:['#9cc3ee','#f0dc78','#ee9dbb','#a6d796','#f2b06a','#c7aee6'][i%6],f:round}))
    x.strokeStyle='rgba(240,236,214,.7)';x.lineWidth=3;for(let i=0;i<9;i++){const a=70+i*78,b=170+Math.sin(i*1.9)*70;x.fillStyle='rgba(244,226,140,.85)';x.beginPath();x.ellipse(a,b,10,7,-.4,0,TAU);x.fill();x.beginPath();x.moveTo(a+9,b-2);x.lineTo(a+9,b-42);x.stroke()}})
  const card=(name,rim,title,sub,draw)=>add(name,176,236,(w,h)=>{
    const shape=()=>{x.beginPath();x.moveTo(w*.5,4);x.bezierCurveTo(w*1.02,4,w*1.04,h*.52,w*.86,h*.70);x.bezierCurveTo(w*.76,h*.80,w*.84,h*.98,w*.70,h*.98);x.lineTo(w*.30,h*.98);x.bezierCurveTo(w*.16,h*.98,w*.24,h*.80,w*.14,h*.70);x.bezierCurveTo(-w*.04,h*.52,-w*.02,4,w*.5,4);x.closePath()}
    shape();x.fillStyle='#fbfaf6';x.fill();x.save();shape();x.clip();x.lineWidth=16;x.strokeStyle=rim;x.globalAlpha=.85;shape();x.stroke();x.globalAlpha=1;draw?.(w,h);x.restore()
    text(title,w/2,h*.665,title.length>5?21:27,{w:800,c:rim,f:round,max:106});if(sub)text(sub,w/2,h*.765,15,{w:700,c:'#555',f:round,max:84})})
  const notes=(c)=>{for(const [a,b] of [[44,52],[128,60],[138,120]]){x.fillStyle=c;x.beginPath();x.ellipse(a,b,7,5,-.4,0,TAU);x.fill();x.fillRect(a+5,b-24,2.6,24)}}
  card('cardBass','#d6589a','Bass','',()=>{notes('#4a4a9a');x.save();x.translate(86,96);x.rotate(.55);x.fillStyle='#b5432c';for(const [a,b,c] of [[0,26,26],[0,-6,19]]){x.beginPath();x.arc(a,b,c,0,TAU);x.fill()}x.fillStyle='#2a201c';x.fillRect(-3.4,-72,6.8,82);x.restore()})
  card('cardTabla','#e07a86','タブラ','Tabla',()=>{for(const [a,r,c] of [[64,27,'#8a5a34'],[116,32,'#6d6e74']]){x.fillStyle=c;x.beginPath();x.roundRect(a-r,76,r*2,56,14);x.fill();x.fillStyle='#efe6d4';x.beginPath();x.ellipse(a,78,r,11,0,0,TAU);x.fill();x.fillStyle='#26221f';x.beginPath();x.ellipse(a,78,r*.42,5,0,0,TAU);x.fill()}notes('#e07a86')})
  card('cardGong','#d7608c','ケンガリ','Kkwaenggwari',()=>{x.fillStyle='#c79a3e';x.beginPath();x.arc(88,92,38,0,TAU);x.fill();x.lineWidth=4;x.strokeStyle='#8d6a22';x.stroke();notes('#7a4aa0')})
  card('cardQuiet','#3f6fb0','しずかに','Be Quiet',()=>{x.strokeStyle='#3f6fb0';x.lineWidth=7;x.beginPath();x.arc(88,86,34,0,TAU);x.stroke();x.beginPath();x.moveTo(74,100);x.lineTo(102,100);x.stroke()})
  card('cardEnburi','#3f8f58','えんぶり','Enburi',()=>{x.fillStyle='#c33a34';x.beginPath();x.moveTo(52,116);x.quadraticCurveTo(88,30,124,116);x.fill();x.fillStyle='#e8c74a';x.beginPath();x.arc(88,92,14,0,TAU);x.fill()})
  card('cardMaracas','#e5b03a','マラカス','',()=>{for(const [a,r,c] of [[66,-.35,'#d43c32'],[112,.35,'#d43c32']]){x.save();x.translate(a,84);x.rotate(r);x.fillStyle=c;x.beginPath();x.ellipse(0,-12,18,24,0,0,TAU);x.fill();x.fillStyle='#2f9a58';x.fillRect(-18,-10,36,8);x.fillStyle='#e3b25a';x.fillRect(-3.5,10,7,44);x.restore()}})
  settle()
  return {canvas,rect}
}

// 映像用。上段は会期写真のクラゲの色と形に合わせた手描き風、下二段は題字。
export function seaArt(mobile){
  const S=mobile?512:1024,canvas=document.createElement('canvas');canvas.width=canvas.height=S
  const x=inkPen(canvas.getContext('2d'),letters),{text}=pen(x);x.scale(S/1024,S/1024)
  const cell=(n,draw)=>{x.save();x.translate(n%4*256+128,Math.floor(n/4)*256+128);x.beginPath();x.rect(-126,-126,252,252);x.clip();x.lineCap='round';draw();x.restore()}
  const dome=(w,h,y=0)=>{x.beginPath();x.moveTo(-w,y);x.bezierCurveTo(-w,y-h*1.3,w,y-h*1.3,w,y);x.bezierCurveTo(w*.6,y+h*.22,-w*.6,y+h*.22,-w,y);x.closePath()}
  const legs=(n,w,y,l,c,b=2.4,dash=[])=>{x.setLineDash(dash);for(let i=0;i<n;i++){const a=-w+2*w*(i+.5)/n;x.strokeStyle=c[i%c.length];x.lineWidth=b;x.beginPath();x.moveTo(a,y);x.bezierCurveTo(a+10*Math.sin(i*2),y+l*.35,a-12*Math.cos(i*3),y+l*.7,a+6*Math.sin(i),y+l*(.8+.2*Math.sin(i*5)));x.stroke()}x.setLineDash([])}
  cell(0,()=>{ // 橙の髪、青緑の体、赤い口
    x.rotate(-.2);legs(9,70,26,40,['rgba(84,214,206,.9)'],1.8)
    x.beginPath();x.moveTo(-104,30);x.quadraticCurveTo(-88,-60,10,-78);x.quadraticCurveTo(84,-50,66,48);x.quadraticCurveTo(-20,52,-104,30);x.fillStyle='rgba(38,190,184,.96)';x.fill()
    x.beginPath();x.moveTo(-34,-74);x.quadraticCurveTo(70,-116,100,2);x.quadraticCurveTo(40,-34,-34,-52);x.closePath();x.fillStyle='#e8823a';x.fill();x.strokeStyle='#ffc27c';x.lineWidth=2.4;for(let i=0;i<9;i++){x.beginPath();x.moveTo(-24+i*7,-80+i*1.4);x.quadraticCurveTo(10+i*9,-66+i*4,-8+i*12,-48+i*5);x.stroke()}
    for(let i=0;i<6;i++){x.strokeStyle='#e9bf6d';x.lineWidth=2;x.beginPath();x.moveTo(70+i*6,-18+i*3);x.quadraticCurveTo(88+i*4,16,80+i*5,48);x.stroke()}
    x.strokeStyle='#ef4e4a';x.lineWidth=13;x.beginPath();x.moveTo(-14,2);x.quadraticCurveTo(6,30,40,22);x.stroke()})
  cell(1,()=>{legs(8,64,18,72,['rgba(214,232,120,.95)','rgba(250,250,240,.8)'],2.4,[4,6]);dome(88,72,14);x.fillStyle='#b9cf3e';x.fill();x.save();dome(88,72,14);x.clip();x.strokeStyle='#6f9a2c';x.lineWidth=5;for(let i=-9;i<10;i++){x.beginPath();x.moveTo(i*17-40,40);x.lineTo(i*17+34,-80);x.stroke()}x.restore();dome(88,72,14);x.strokeStyle='#eef3a4';x.lineWidth=4;x.stroke()})
  cell(2,()=>{legs(11,84,16,86,['rgba(255,255,255,.95)','rgba(255,208,190,.9)'],2.2,[3,7]);dome(106,78,12);x.fillStyle='#e8906f';x.fill();x.save();dome(106,78,12);x.clip();for(let i=0;i<9;i++){x.fillStyle=['#f3b48c','#dd6b4c','#c9cf6a','#f4d9b2'][i%4];x.beginPath();x.moveTo(0,-84);x.lineTo(-120+i*27,40);x.lineTo(-104+i*27,40);x.fill()}x.strokeStyle='#e2532e';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.arc(-70+i*20,-14+(i%2)*14,9,0,TAU);x.stroke()}x.restore();dome(106,78,12);x.strokeStyle='#ffe3cf';x.lineWidth=4;x.stroke()})
  cell(3,()=>{legs(13,70,14,60,['#f56fb0','#ffb3d6'],3.4);dome(82,88,16);x.fillStyle='#d2257c';x.fill();x.save();dome(82,88,16);x.clip();x.strokeStyle='#ff8cc4';x.lineWidth=4;for(let i=-7;i<8;i++){x.beginPath();x.moveTo(i*4,-76);x.quadraticCurveTo(i*13,-30,i*12,40);x.stroke()}x.restore();dome(82,88,16);x.strokeStyle='#ffc4df';x.lineWidth=4;x.stroke()})
  cell(4,()=>{legs(9,72,16,74,['rgba(196,230,150,.95)','rgba(250,250,240,.8)'],2.6,[6,5]);dome(94,74,14);x.fillStyle='#4f9f56';x.fill();x.save();dome(94,74,14);x.clip();for(let i=0;i<6;i++){x.strokeStyle=['#e9e56e','#f7f6ea','#a6d65c'][i%3];x.lineWidth=6;x.beginPath();for(let j=0;j<40;j++){const a=j*.33,r=2+j*.62;x.lineTo(-70+i*28+Math.cos(a)*r,-20+(i%2)*16+Math.sin(a)*r)}x.stroke()}x.restore();dome(94,74,14);x.strokeStyle='#f1f4c4';x.lineWidth=4;x.stroke()})
  cell(5,()=>{legs(18,52,-24,142,['rgba(255,190,170,.9)','rgba(255,232,220,.85)','rgba(240,140,120,.9)'],2.6);dome(66,58,-26);const q=x.createRadialGradient(0,-60,6,0,-46,72);q.addColorStop(0,'#ffe6d2');q.addColorStop(.55,'#f08c6c');q.addColorStop(1,'#d8503f');x.fillStyle=q;x.fill();x.strokeStyle='rgba(255,226,206,.9)';x.lineWidth=2.4;for(let i=-5;i<6;i++){x.beginPath();x.moveTo(i*2,-84);x.quadraticCurveTo(i*12,-60,i*12,-22);x.stroke()}})
  cell(6,()=>{legs(22,82,14,26,['rgba(230,250,248,.8)'],1.6);dome(96,76,10);x.fillStyle='rgba(168,208,210,.46)';x.fill();x.strokeStyle='rgba(240,255,252,.95)';x.lineWidth=3;x.stroke();for(let i=0;i<4;i++){x.beginPath();x.ellipse(-39+i*26,-24,11,8.5,0,0,TAU);x.stroke()}x.strokeStyle='rgba(224,246,244,.5)';x.lineWidth=1.6;for(let i=-8;i<9;i++){x.beginPath();x.moveTo(i*3,-60);x.lineTo(i*11.4,12);x.stroke()}})
  const title=(y,a,b)=>{let s=512-[...a].length*37;[...a].forEach((c,i)=>{x.save();x.translate(s+37+i*74,y-34+[3,-6,2,5,-3][i%5]);x.rotate([.03,-.04,.05,-.02][i%4]);text(c,0,0,72,{w:400,c:'#fff',f:hand});x.restore()});text(b,512,y+54,58,{w:400,c:'#fff',f:hand,max:980})}
  title(640,'クラゲたちといのちの旅へ','A Journey of Life with Jellyfish');title(896,'わたしを祝う','Celebrate Myself')
  return canvas
}

// 暗い場面の絵。会期写真に写る、太い根が重なり合って這う海の底。左右がつながる一枚で、一周に三回並べる。
export function rootArt(mobile){
  const W=2048,H=512,s=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=W*s;canvas.height=H*s
  const x=inkPen(canvas.getContext('2d'),letters);x.scale(s,s)
  let seed=4201;const f=()=>(seed=seed*16807%2147483647)/2147483647
  const deep=x.createLinearGradient(0,0,0,H);deep.addColorStop(0,'#10242a');deep.addColorStop(.5,'#0a141b');deep.addColorStop(1,'#0c1a20');x.fillStyle=deep;x.fillRect(0,0,W,H)
  const tones=[[40,104,104],[56,116,84],[36,78,122],[66,64,128],[92,112,80],[28,88,100],[58,92,120]]
  const ribbon=(p,w,scale,shift,style)=>{ // 先細りの帯。左右の端をまたぐ分は隣にも描く。
    const L=[],Q=[]
    p.forEach(([a,b],i)=>{const [c,d]=p[Math.min(p.length-1,i+1)],[e,g]=p[Math.max(0,i-1)],l=Math.hypot(c-e,d-g)||1,n=[-(d-g)/l,(c-e)/l],r=w*(1-.88*i/p.length),k=r*scale,o=r*shift;L.push([a+n[0]*(o+k),b+n[1]*(o+k)]);Q.push([a+n[0]*(o-k),b+n[1]*(o-k)])})
    const xs=p.map(q=>q[0]),lo=Math.min(...xs)-w*2,hi=Math.max(...xs)+w*2
    x.fillStyle=style
    for(const o of [-W,0,W]){if(hi+o<0||lo+o>W)continue;x.beginPath();L.forEach(([a,b],i)=>i?x.lineTo(a+o,b):x.moveTo(a+o,b));for(let i=Q.length-1;i>=0;i--)x.lineTo(Q[i][0]+o,Q[i][1]);x.closePath();x.fill()}
  }
  const limb=(u,v,a,w,l,c,n)=>{
    const p=[[u,v]];let t=a,bend=(f()-.5)*.05
    for(let i=0;i<l/10;i++){bend=bend*.92+(f()-.5)*.07;t+=bend;u+=Math.cos(t)*10;v+=Math.sin(t)*10;p.push([u,v])}
    const tone=(k,b)=>c.map(q=>Math.round(Math.min(255,q*k+b))).join(',')
    ribbon(p,w,1.28,0,'rgba(3,8,11,.72)');ribbon(p,w,1,0,`rgb(${tone(.62,0)})`);ribbon(p,w,.55,-.22,`rgba(${tone(1,8)},.75)`)
    for(const [o,k] of [[-.55,.07],[-.2,.09],[.12,.06],[.5,.08]])ribbon(p,w,k,o,`rgba(${tone(1.45,46)},.62)`)
    if(n)for(let i=0,m=2+Math.floor(f()*3);i<m;i++){const j=Math.floor(p.length*(.2+.7*f())),[e,g]=p[j],q=p[Math.min(p.length-1,j+1)];limb(e,g,Math.atan2(q[1]-g,q[0]-e)+(f()<.5?-1:1)*(.45+.7*f()),w*(.34+.24*f()),l*(.4+.3*f()),f()<.6?c:tones[Math.floor(f()*7)],n-1)}
  }
  for(let i=0;i<34;i++){const top=f()<.42,u=f()*W;limb(u,top?-20:H+20,(top?1:-1)*(Math.PI/2+(f()-.5)*1.7),13+17*f(),330+330*f(),tones[Math.floor(f()*7)],2)}
  // 遠くの小さなクラゲと泡。
  for(let i=0;i<120;i++){const a=f()*W,b=f()*H,r=4+13*f()*f();x.strokeStyle=`rgba(226,244,240,${(.35+.5*f()).toFixed(2)})`;x.lineWidth=1.2;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke();x.beginPath();x.arc(a,b,r*.55,0,TAU);x.stroke();if(r>8)for(let j=0;j<4;j++){x.beginPath();x.moveTo(a-r*.6+j*r*.4,b+r*.8);x.quadraticCurveTo(a-r*.9+j*r*.5,b+r*1.7,a-r*.5+j*r*.36,b+r*2.5);x.stroke()}}
  for(let i=0;i<420;i++){x.fillStyle=`rgba(240,248,246,${(.25+.6*f()).toFixed(2)})`;const r=.7+1.3*f();x.beginPath();x.arc(f()*W,f()*H,r,0,TAU);x.fill()}
  return canvas
}
