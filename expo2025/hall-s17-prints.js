// S17 コモンズ-E 万博漫画展（2025年6月）の掲示、名札、壁画。寸法と文言は会期中の映像・写真から起こす。
// 出展作品、既存キャラクター、来場作家の直筆は複製しない。作品面は色調だけを拾った独自の抽象図とする。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'

const gothic='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'
const brush='"YuKyokasho","Yu Kyokasho","Klee One","Hiragino Mincho ProN",serif'

// 会場の並び順（入口の右手から反時計回り）。[作品名, 作家名, 横長, 地色, 色調…, 図柄]
export const works=[
 ['天照','高河ゆん',0,'#e8571f',['#f7f1e6','#1d1c26','#e0bf3c'],'rays'],
 ['真名 ーMANAー','士貴智志',0,'#f8f1de',['#1f2a45','#c8461d','#d9c79a'],'streams'],
 ['ある侍','さくらのふみ',0,'#5b2a24',['#e79a2d','#d9b483','#2c1f3d'],'embers'],
 ['Girl S','若木民喜',0,'#2a3aa8',['#e2541c','#cfe0c9','#17171f'],'disc'],
 ['','藤沢とおる',1,'#fbfaf5',['#7a5aa6','#a9a7cf','#c9b6dc'],'streams'],
 ['唐紅','黒田 bb',0,'#d8331a',['#141319','#f2ece2','#26359a'],'rays'],
 ['牡丹大夫','山田恵庸',0,'#fbf3ec',['#ef8f97','#4f9a55','#c5372c'],'petals'],
 ['戦場の夕暮れ','瀬尾公治',0,'#6a4f7c',['#f0a23a','#d9cbe6','#2a1e2c'],'disc'],
 ['騎射．流鏑馬','渡辺みちお',1,'#f4e2b8',['#c94a35','#7f95ab','#d79a33'],'embers'],
 ['築城の想い','六田 登',0,'#d1431f',['#fbf0e4','#4a2a22','#8b2316'],'embers'],
 ['カゲマンの影武者','山根青鬼',0,'#fbf6ea',['#d8606a','#1b1a1d','#e2b33e'],'bands'],
 ['にらみ','山田ゴロ',0,'#2f57c4',['#e9e6df','#1b1a1f','#c3352b','#3f8c4a'],'bands'],
 ['爛漫浮世之絵流（らんまんうきよのえる）','三浦みつる',0,'#2d5cb0',['#e1502d','#f0a7ab','#cfe0d8'],'waves'],
 ['初陣','ビッグ錠',0,'#fbf3e4',['#5a87a8','#c9883a','#f0b8a8'],'petals'],
 ['サイバーパンク超サムライ','バロン吉元',0,'#1a1a1c',['#e8e6e0','#7c7b78','#3a78c0'],'streams'],
 ['源氏物語','花村えい子',0,'#d5e3a0',['#9ec7e2','#9a4aa0','#2a2530'],'petals'],
 ['浪花武士（なにわぶし）','新田たつお',0,'#f0c98c',['#2e4f9a','#7dbf86','#d9502d'],'disc'],
 ['瀧夜叉姫 失われし郷国をふりかえる','永野のりこ',0,'#6f9c8c',['#f4e06a','#d04a35','#f7efd9'],'disc'],
 ['','倉田よしみ',1,'#f4c3bd',['#4b7f86','#c8382e','#e8d3a0'],'petals'],
 ['コブラ対サラマンダー','寺沢武一',0,'#17151b',['#e0661f','#3b3a45','#b12f1c'],'embers'],
 ['巴御前','志賀公江',0,'#d2a43a',['#f6f1e2','#6f8a48','#b82f45'],'petals'],
 ['冬の旅','里中満智子',0,'#8d8598',['#f1e8c6','#d9862c','#e9e9ee'],'disc'],
 ['タンクタンクロー','阪本牙城',0,'#f5c51e',['#e25a1c','#fbf8f0','#1a191b'],'bands'],
 ['ぬばたまの夜渡る','小島 功',1,'#5b6b52',['#d9b65a','#a9c8bb','#1b1a1e'],'streams'],
 ['カルガモ様のお通り！','クミタ・リュウ',0,'#d9dc5b',['#4aa0c8','#6fae4f','#a5608f'],'waves'],
 ['南総里見八犬伝','木村直巳',0,'#e8661e',['#f4c33a','#f7f2ea','#22283a'],'rays'],
 ['孔雀王','荻野 真',0,'#2a2622',['#e8cf7a','#d14a2c','#3f6a4d'],'embers'],
 ['サムライ','ウノ・カマキリ',0,'#2c2a30',['#f7cf1c','#6f6a4f','#b7b2a8'],'disc'],
 ['荒岩 歌舞伎風','うえやまとち',0,'#fbf7ee',['#c9602d','#5aa79a','#e7b23e'],'bands'],
 ['ひょぼくれ文左','石川サブロウ',0,'#a6d86a',['#2c3e35','#f3f2ea','#33476b'],'bands'],
 ['竹取物語','いがらしゆみこ',1,'#9cc4e6',['#f3b7c4','#7fb67f','#e8a23c'],'petals'],
 ['ひみつのアッコちゃん','赤塚不二夫',0,'#f4e07a',['#8cbf6a','#e8622a','#f4a9a0'],'petals']
]

function canvas(w,h){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el
}
function texture(el){
 const t=new T.CanvasTexture(el)
 t.flipY=false;t.anisotropy=8
 t.addEventListener('dispose',()=>{el.width=el.height=1})
 return t
}
function random(seed){
 let s=seed*7919+13
 return ()=>{s=(s*16807)%2147483647;return s/2147483647}
}
// 行の折返し。日本語は一字ずつ、欧文は語ごと。戻り値は次の行のy。
function flow(c,text,x,y,width,line,indent=0){
 const units=/^[\x20-\x7e’–~]+$/.test(text)?text.split(/(?<= )/):Array.from(text)
 let row='',at=x+indent
 for(const unit of units){
  if(row&&c.measureText(row+unit).width>width-(at-x)&&!'、。」）'.includes(unit)){
   c.fillText(row,at,y);y+=line;row='';at=x
  }
  row+=unit
 }
 if(row)c.fillText(row,at,y)
 return y+line
}
const font=(c,size,face=gothic,weight='')=>{c.font=(weight?weight+' ':'')+size+'px '+face}

function logo(c,x,y,w){
 // 赤い日輪、二段の欧文、筆書きの一字、和文。右端の甲冑の挿絵は複製しない。
 const s=w/300
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle='#c8193a';c.beginPath();c.arc(30,136,30,0,7);c.fill()
 c.strokeStyle='#fff';c.lineWidth=2.8;c.beginPath();c.moveTo(2,149);c.bezierCurveTo(19,140,32,160,59,146);c.stroke()
 c.fillStyle='#17161a';c.textAlign='left';c.textBaseline='alphabetic'
 font(c,60,'"Arial Rounded MT Bold","Hiragino Maru Gothic ProN",'+gothic,'bold')
 c.fillText('MANGA',31,70,146);c.fillText('JAPAN',34,124,140)
 font(c,106,brush,'bold');c.fillText('和',194,86,106)
 font(c,34,brush,'bold');c.fillText('万博漫画展',62,166,146)
 c.restore()
}
function corners(c,w,h){
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
 c.fillStyle='#fafbfc';c.fillRect(0,0,w,h)
 c.fillStyle='#1e63b4'
 c.beginPath();c.ellipse(0,h*.2,w*.09,h*.24,0,0,7);c.fill()
 c.beginPath();c.ellipse(w,h*.12,w*.06,h*.2,0,0,7);c.fill()
 c.fillStyle='#d3dde0';c.beginPath();c.ellipse(w*.24,h*.05,w*.17,h*.06,-.35,0,7);c.fill()
 c.fillStyle='#d8263a';c.beginPath();c.ellipse(w,h,w*.21,h*.27,0,0,7);c.fill()
 c.restore()
}
function notice(c,w,h,small,main,english){
 corners(c,w,h)
 c.textAlign='center';c.fillStyle='#1c2430'
 font(c,h*.1,gothic,'bold');c.fillText(small,w/2,h*.2)
 font(c,h*.165,gothic,'bold');main.forEach((t,i)=>c.fillText(t,w/2,h*(.4+.19*i),w*.84))
 c.fillStyle='#1e63a8';font(c,h*.092,gothic,'bold')
 english.forEach((t,i)=>c.fillText(t,w/2,h*(.775+.115*i),w*.8))
}
function castle(c,x,y,w,h,tone){
 // 天守の輪郭のみ。会場の壁画と掲示の背景に共通する城の外形を簡略化。
 c.save();c.translate(x,y);c.scale(w/100,h/100);c.fillStyle=tone
 for(const [t,b,a,e] of [[4,20,36,64],[24,40,28,72],[44,62,18,82],[66,84,8,92]]){
  c.beginPath();c.moveTo(a+9,t);c.lineTo(e-9,t);c.lineTo(e+4,b);c.lineTo(e-7,b);c.lineTo(e-8,b+7);c.lineTo(a+8,b+7);c.lineTo(a+7,b);c.lineTo(a-4,b);c.closePath();c.fill()
 }
 c.restore()
}
function poster(c,w,h){
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#8ec8ee');g.addColorStop(.55,'#e8f3f7');g.addColorStop(1,'#d9e6ea')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 castle(c,w*.42,h*.1,w*.55,h*.42,'#7a8791')
 c.textAlign='center';c.fillStyle='#1b61ae'
 font(c,w*.082,gothic,'bold');c.fillText('大阪・関西万博',w*.59,h*.075);font(c,w*.066,gothic,'bold');c.fillText('EXPO2025',w*.59,h*.13)
 c.fillStyle='#d3213a';font(c,w*.2,mincho,'bold');c.fillText('漫 画 展',w/2,h*.79)
 font(c,w*.058,mincho,'bold');c.fillText('「侍の武士道」と「姫の優雅さと勇気」',w/2,h*.885,w*.93)
 c.fillStyle='#1758a6';c.fillRect(0,h*.945,w,h*.055)
 c.fillStyle='#fff';font(c,w*.044);c.fillText('展示期間　2025.4.13（日）〜10.13（月）',w/2,h*.982,w*.9)
}
function monitor(c,w,h){
 c.fillStyle='#e9eef7';c.fillRect(0,0,w,h)
 c.fillStyle='#1f5fd0';c.fillRect(0,0,w,h*.135)
 c.fillStyle='#e0202e';c.beginPath();c.moveTo(0,0);c.lineTo(w*.335,0);c.lineTo(w*.362,h*.068);c.lineTo(w*.335,h*.135);c.lineTo(0,h*.135);c.fill()
 c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic'
 font(c,h*.082,gothic,'bold');c.fillText('5⁄9',w*.022,h*.1);c.fillText('〜',w*.142,h*.1);c.fillText('10⁄13',w*.19,h*.1)
 font(c,h*.034);c.fillText('Fri',w*.1,h*.1);c.fillText('Mon',w*.3,h*.1)
 c.textAlign='right';font(c,h*.041,gothic,'bold');c.fillText('本日のイベント情報　Today’s event information',w*.975,h*.087)
 c.textAlign='left';c.fillStyle='#1b1d24';font(c,h*.054,gothic,'bold');c.fillText('漫画展',w*.035,h*.217)
 c.fillStyle='#1c5fb8';font(c,h*.04,gothic,'bold');c.fillText('EXPO Manga Exhibit',w*.035,h*.268)
 c.fillStyle='#303542';c.fillRect(w*.035,h*.297,w*.535,2)
 font(c,h*.036,gothic,'bold');c.fillStyle='#d8202e';c.fillText('▶',w*.035,h*.357);c.fillText('▶',w*.2,h*.357)
 c.fillStyle='#1b1d24';c.fillText('9:00〜18:00',w*.06,h*.357);c.fillText('常設展示スペース',w*.225,h*.357)
 c.fillStyle='#1c5fb8';font(c,h*.031);c.fillText('Permanent Exhibition space',w*.385,h*.357,w*.19)
 c.fillStyle='#fbfcfe';c.fillRect(w*.028,h*.4,w*.553,h*.57)
 c.fillStyle='#22242c';font(c,h*.0345)
 let y=flow(c,'「EXPO2025 大阪・関西万博」にて、日本文化を象徴する「漫画」の魅力を発信する「万博漫画展」が開催されます。侍と姫をモチーフに、現代の著名漫画家が日本の歴史と精神文化を描いた作品が展示しています。昭和から令和まで30名以上の漫画家による多彩な作品が集結し、日本の漫画文化の深さと広がりを体感できます。和の心と漫画の融合をぜひお楽しみください。',w*.045,h*.455,w*.52,h*.047)
 c.fillStyle='#1c5fb8';font(c,h*.0208);y+=h*.008
 y=flow(c,'At EXPO 2025 Osaka, Kansai Japan, the World Expo Manga Exhibition will be held to showcase the appeal and creativity of manga, a symbol of Japanese culture.',w*.045,y,w*.505,h*.0268)
 flow(c,'The exhibition features works by well-known modern manga artists, inspired by the themes of samurai and princesses, expressing Japan’s history and spiritual traditions. Over 30 manga artists from the Showa to Reiwa eras will showcase a wide range of works, allowing visitors to experience the depth and diversity of Japanese manga culture. Enjoy the unique blend of traditional Japanese spirit and the art of manga.',w*.045,y,w*.505,h*.0268)
 c.save();c.translate(w*.612,h*.175);c.beginPath();c.rect(0,0,w*.352,h*.79);c.clip();poster(c,w*.352,h*.79);c.restore()
}
function statement(c,w,h){
 c.fillStyle='#f5f6f7';c.fillRect(0,0,w,h)
 c.fillStyle='#2a2b30';c.textAlign='center';font(c,w*.051,mincho);c.fillText('万博漫画展開催を迎えて',w/2,h*.09)
 c.textAlign='left';font(c,w*.0236,mincho)
 let y=h*.178
 const x=w*.085,W=w*.83,L=h*.0292
 for(const t of [
  '“Manga”「漫画」は、今や世界中の人々の誰しもが日本を表すキーワードとして挙げるような、我が国の誇る文化の一つとなっております。私たちは、開催を迎えた「EXPO2025 大阪・関西万博」の期間中、この日本文化を代表する漫画が持つ表現力と創造性を世界に向け発信し、さらなる日本文化への理解と共感を極みへと導くプロジェクトとして、万博漫画展を企画いたしました。',
  '当該漫画展のモチーフは、二つ。一つは、日本の歴史と精神文化を象徴する「侍」。そしてもう一つは、その「侍」と対をなし表裏一体の存在として誇り輝く「姫」です。世界的にも著名な現代の絵師である漫画家の先生方が、その天才的な感性と卓越した画力によって、これら日本古来の歴史と伝統の真髄を描いていただくことで、現代文化と融合させた至高の芸術作品群が生まれました。',
  'この展示では、昭和のレジェンド漫画家から平成・令和の若手漫画家まで、総勢30名以上の作品が一堂に会しました。時代を超えて受け継がれてきた日本の漫画文化の軌跡をたどりながら、その奥深さと多様性に触れていただければ幸いです。',
  'ぜひ、ここでしか味わえない日本の「和の心」と漫画文化の融合をお楽しみください。そして、作品の一つひとつに込められた情熱と想いを感じながら、漫画が持つ無限の可能性に心を躍らせていただければと思います。',
  'どうぞごゆっくりと、日本が誇る漫画文化の世界をご堪能ください。'])y=flow(c,t,x,y,W,L,w*.0236)+h*.0175
 c.textAlign='right';font(c,w*.0275,mincho);c.fillText('万博漫画展実行委員会',w*.915,h*.925);c.fillText('実行委員長 松澤 建',w*.915,h*.963)
}
function art(c,w,h,[,,,ground,tones,form],seed){
 const r=random(seed+3),g=c.createLinearGradient(0,0,w*.35,h)
 g.addColorStop(0,ground);g.addColorStop(1,tones[0])
 c.fillStyle=ground;c.fillRect(0,0,w,h);c.globalAlpha=.55;c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=1
 const pick=i=>tones[i%tones.length]
 if(form==='rays')for(let i=0;i<26;i++){
  const a=i/26*6.283;c.strokeStyle=pick(i);c.lineWidth=1+3*r();c.beginPath();c.moveTo(w*.5+w*.17*Math.cos(a),h*.42+w*.17*Math.sin(a));c.lineTo(w*.5+w*Math.cos(a),h*.42+w*Math.sin(a));c.stroke()
 }
 if(form==='streams')for(let i=0;i<17;i++){
  c.strokeStyle=pick(i);c.lineWidth=1.5+5*r();const y=h*(.1+.8*r())
  c.beginPath();c.moveTo(-4,y);c.bezierCurveTo(w*.3,y-h*.35*r(),w*.6,y+h*.4*r(),w+4,y+h*(.4*r()-.2));c.stroke()
 }
 if(form==='embers')for(let i=0;i<64;i++){
  c.fillStyle=pick(i);c.globalAlpha=.35+.5*r();c.beginPath();c.ellipse(w*r(),h*(1-r()*r()),2+9*r(),1+4*r(),r()*3,0,7);c.fill()
 }
 if(form==='petals')for(let i=0;i<34;i++){
  const x=w*r(),y=h*r(),s=4+11*r();c.fillStyle=pick(i);c.globalAlpha=.6
  for(let j=0;j<5;j++){const a=j*1.257+i;c.beginPath();c.ellipse(x+s*.6*Math.cos(a),y+s*.6*Math.sin(a),s*.55,s*.34,a,0,7);c.fill()}
 }
 if(form==='disc'){
  c.fillStyle=pick(0);c.beginPath();c.arc(w*(.35+.3*r()),h*.36,w*.25,0,7);c.fill()
  for(let i=1;i<9;i++){c.fillStyle=pick(i);c.globalAlpha=.55;c.beginPath();c.moveTo(0,h);c.lineTo(0,h*(.98-.055*i));c.quadraticCurveTo(w*r(),h*(.9-.09*i),w,h*(.99-.05*i));c.lineTo(w,h);c.fill()}
 }
 if(form==='bands')for(let i=0;i<11;i++){
  c.fillStyle=pick(i);c.globalAlpha=.8;c.save();c.translate(w*.5,h*(.08+.09*i));c.rotate(-.5+.16*r());c.fillRect(-w,-h*.022,w*2,h*(.018+.032*r()));c.restore()
 }
 if(form==='waves')for(let i=0;i<9;i++){
  c.strokeStyle=pick(i);c.lineWidth=5;c.beginPath();for(let x=-8;x<=w+8;x+=6)c.lineTo(x,h*(.2+.09*i)+7*Math.sin(x*.09+i*1.7));c.stroke()
 }
 c.globalAlpha=1
}
function tomoe(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()
 c.fillStyle='#fbf8ee'
 for(let i=0;i<3;i++){
  const a=i*2.094
  c.beginPath();c.arc(x+r*.42*Math.cos(a),y+r*.42*Math.sin(a),r*.25,0,7);c.fill()
  c.strokeStyle='#fbf8ee';c.lineWidth=r*.15;c.beginPath();c.arc(x,y,r*.62,a,a+1.5);c.stroke()
 }
}
function crest(c,x,y,r,ink,paper){
 // 五瓜に唐花。花弁五つと内側の五弁。
 c.fillStyle=ink;for(let i=0;i<5;i++){const a=i*1.2566-1.5708;c.beginPath();c.arc(x+r*.56*Math.cos(a),y+r*.56*Math.sin(a),r*.43,0,7);c.fill()}
 c.fillStyle=paper;for(let i=0;i<5;i++){const a=i*1.2566-1.5708;c.beginPath();c.arc(x+r*.53*Math.cos(a),y+r*.53*Math.sin(a),r*.29,0,7);c.fill()}
 c.fillStyle=ink;for(let i=0;i<5;i++){const a=i*1.2566-.94;c.beginPath();c.ellipse(x+r*.3*Math.cos(a),y+r*.3*Math.sin(a),r*.24,r*.12,a,0,7);c.fill()}
 c.beginPath();c.arc(x,y,r*.12,0,7);c.fill()
}

export function hallPrints(){
 const width=2048,height=2432,el=canvas(width,height),c=pen(el.getContext('2d'),letters),regions={}
 let x=0,y=0,row=0
 function add(name,w,h,draw){
  if(x+w+6>width){x=0;y+=row;row=0}
  if(y+h+6>height)throw Error('コモンズ-Eの版面が入りきりません '+name)
  c.save();c.translate(x+3,y+3);c.beginPath();c.rect(0,0,w,h);c.clip();c.textBaseline='alphabetic';draw(c,w,h);c.restore()
  regions[name]=[(x+3.5)/width,(y+3.5)/height,(x+w+2.5)/width,(y+h+2.5)/height]
  x+=w+6;row=Math.max(row,h+6)
 }
 add('statement',660,960,statement)
 add('monitor',896,504,monitor)
 add('poster',300,424,poster)
 // 上の段の空きへ戸の掲示を詰める。
 const save=[x,y,row];x=666;y=510;row=0
 const shelf=(name,w,h,draw)=>{
  c.save();c.translate(x+3,y+3);c.beginPath();c.rect(0,0,w,h);c.clip();c.textBaseline='alphabetic';draw(c,w,h);c.restore()
  regions[name]=[(x+3.5)/width,(y+3.5)/height,(x+w+2.5)/width,(y+h+2.5)/height];x+=w+6
 }
 shelf('stamp',300,212,(c,w,h)=>notice(c,w,h,'コモンズEには',['スタンプは','ございません'],['There is no stamp in','commons-E']))
 shelf('toilet',300,212,(c,w,h)=>notice(c,w,h,'コモンズEには',['トイレは','ございません'],['There is no toilet in','commons-E']))
 shelf('hours',300,212,(c,w,h)=>{
  corners(c,w,h);c.textAlign='center';c.fillStyle='#1c2430';font(c,21,gothic,'bold');c.fillText('万博漫画展の営業時間は',w/2,46)
  c.fillStyle='#c9203a';font(c,28,gothic,'bold');c.fillText('9:00〜18:00',w*.35,82,168);c.fillStyle='#1c2430';font(c,16,gothic,'bold');c.fillText('となります。',w*.79,82,84)
  c.fillStyle='#1e63a8';font(c,20,gothic,'bold');c.fillText('The operating hours for',w/2,122);c.fillText('Banpaku Manga Exhibition',w/2,147,240);c.fillText('are 9:00~18:00',w/2,176)
 })
 shelf('entrance',300,212,(c,w,h)=>{
  c.fillStyle='#fafbfc';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#1c2430';font(c,38,gothic,'bold');c.fillText('入口専用',w/2,104)
  c.fillStyle='#1e5fa6';font(c,31,gothic,'bold');c.fillText('Entrance Only',w/2,156)
 })
 x=666;y=728
 shelf('logo',360,236,(c,w,h)=>{c.fillStyle='#fafafa';c.fillRect(0,0,w,h);logo(c,30,33,300)})
 shelf('exit',256,128,(c,w,h)=>{
  c.fillStyle='#eafff1';c.fillRect(0,0,w,h);c.fillStyle='#0b9a55';c.fillRect(8,8,w-16,h-16)
  c.fillStyle='#f3fff7';c.fillRect(w*.55,22,56,h-44);c.fillStyle='#0b9a55';c.beginPath();c.arc(150,38,10,0,7);c.fill()
  c.strokeStyle='#0b9a55';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(150,54);c.lineTo(142,74);c.lineTo(156,92);c.moveTo(142,74);c.lineTo(126,96);c.moveTo(150,56);c.lineTo(168,66);c.stroke()
  c.fillStyle='#f3fff7';c.beginPath();c.moveTo(38,64);c.lineTo(74,38);c.lineTo(74,54);c.lineTo(112,54);c.lineTo(112,74);c.lineTo(74,74);c.lineTo(74,90);c.fill()
 })
 shelf('seminar',210,236,(c,w,h)=>{
  c.fillStyle='#2d2a2f';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#f3f1ee';c.lineWidth=4;c.strokeRect(62,40,66,46);c.beginPath();c.arc(147,52,9,0,7);c.stroke()
  c.beginPath();c.moveTo(134,102);c.lineTo(134,80);c.quadraticCurveTo(147,60,160,80);c.lineTo(160,102);c.moveTo(136,76);c.lineTo(112,62);c.stroke()
  for(const i of [0,1,2]){c.beginPath();c.arc(72+32*i,116,7,0,7);c.stroke();c.beginPath();c.arc(72+32*i,142,12,3.14,6.283);c.stroke()}
  c.textAlign='center';font(c,21,gothic,'bold');c.fillText('セミナースペース',w/2,180);font(c,16);c.fillText('Seminar Space',w/2,205)
 })
 shelf('stop',120,236,(c,w,h)=>{c.fillStyle='#d8321f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';font(c,48,gothic,'bold');for(const [i,t]of Array.from('立入禁止').entries())c.fillText(t,w/2,52+54*i)})
 shelf('shrine',52,236,(c,w,h)=>{
  // 祓い具の柄に読める「大貞八幡 薦神社」。
  c.fillStyle='#9a6235';c.fillRect(0,0,w,h);tomoe(c,w/2,22,12,'#b8492c');c.fillStyle='#3a2417';c.textAlign='center';font(c,17,mincho,'bold')
  c.fillText('大貞',w/2,60);c.fillText('八幡',w/2,80);font(c,30,mincho,'bold');for(const [i,t]of Array.from('薦神社').entries())c.fillText(t,w/2,122+38*i)
 })
 shelf('qr',84,84,(c,w,h)=>{
  // 位置検出の三隅だけを再現。中のデータは読めないため、読み取れる符号を作らない。
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#8f9092';c.fillRect(8,8,w-16,h-16)
  for(const [a,b]of [[8,8],[w-30,8],[8,h-30]]){c.fillStyle='#fff';c.fillRect(a-2,b-2,26,26);c.fillStyle='#19191b';c.fillRect(a,b,22,22);c.fillStyle='#fff';c.fillRect(a+3,b+3,16,16);c.fillStyle='#19191b';c.fillRect(a+6,b+6,10,10)}
 })
 ;[x,y,row]=save
 x=2048
 for(const [i,w] of works.entries())add('card'+i,250,110,(c,W,H)=>{
  c.fillStyle='#f4f4f3';c.fillRect(0,0,W,H);c.fillStyle='#34343a';c.textAlign='center'
  if(w[0]){font(c,19,mincho);c.fillText(w[0],W/2,49,W*.9);font(c,18,mincho);c.fillText(w[1],W/2,82)}
  else{font(c,19,mincho);c.fillText(w[1],W/2,72)}
 })
 x=2048
 for(const [i,w] of works.entries()){
  const [a,b]=w[2]?[176,122]:[122,176]
  add('art'+i,a,b,(c,W,H)=>art(c,W,H,w,i))
 }
 const about=(name,title,kana,lines)=>add(name,200,300,(c,w,h)=>{
  c.fillStyle='#f3f1ea';c.fillRect(0,0,w,h);c.fillStyle='#35333a';c.textAlign='center';font(c,18,mincho);c.fillText(title,w/2,48,w*.88);font(c,10,mincho);kana.forEach((t,i)=>c.fillText(t,w/2,68+16*i,w*.86))
  // 本文は手元の写真で読み切れない。lines は確認できた行数の控え（未確認）。
  c.fillStyle='#c6c3bd';
 })
 about('cardFur','熊毛植黒糸威具足',['くまげうえくろいとおどしぐそく'],9)
 about('cardHelmet','白檀塗合子形兜',['びゃくだんぬりごうすなりかぶと','通称「如水の赤合子」（じょすいのあかごうす）'],8)
 about('cardGold','金陀美具足 〜 金溜塗具足',['きんだみぐそく　　　きんためぬりぐそく'],9)
 add('sanrio',200,64,(c,w,h)=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,w,h);c.fillStyle='#35333a';c.textAlign='center';font(c,13,mincho);c.fillText('岡村透子',w/2,20);font(c,10,mincho);c.fillText('©2025 SANRIO CO., LTD.',w/2,38);})
 // 提灯の胴を一周する版面。前が紋、背が「祇園祭」。
 const lamp=(name,front)=>add(name,256,110,(c,w,h)=>{
  c.fillStyle='#f4efe0';c.fillRect(0,0,w,h);c.fillStyle='#ded6c2';for(let j=6;j<h;j+=8)c.fillRect(0,j,w,1.6)
  const text=X=>{c.fillStyle='#1d1a1b';c.textAlign='center';font(c,29,brush,'bold');for(const [i,t]of Array.from('祇園祭').entries())c.fillText(t,X,37+30*i)}
  if(front==='text'){text(w/2);crest(c,20,h/2,30,'#1d1a1b','#f4efe0')}
  else{if(front==='tomoe')tomoe(c,w/2,h/2,34,'#c8242c');else crest(c,w/2,h/2,38,'#1d1a1b','#f4efe0');text(20)}
 })
 lamp('lampTomoe','tomoe');lamp('lampCrest','crest');lamp('lampText','text')
 add('memo',84,150,(c,w,h)=>{
  // 壁の貼り紙。上の数行と下の図の位置だけを確認できる。
  c.fillStyle='#e9e9e7';c.fillRect(0,0,w,h);c.fillStyle='#b9bbbd';for(let i=0;i<5;i++)c.fillRect(12,14+11*i,i===4?34:60,4);c.fillStyle='#c9c4bb';c.fillRect(12,78,60,56)
 })
 add('white',12,12,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h)})
 add('flag',120,300,(c,w,h)=>{c.fillStyle='#c81d2b';c.fillRect(0,0,w,h);c.fillStyle='#f6efe9';for(const j of [38,56,74])c.fillRect(0,j,w,9);crest(c,w/2,166,34,'#f6efe9','#c81d2b')})
 add('kamon',120,120,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d6ab43';c.beginPath();c.arc(60,60,57,0,7);c.fill();c.strokeStyle='#8a6420';c.lineWidth=4;c.beginPath();c.arc(60,60,50,0,7);c.stroke();crest(c,60,60,42,'#8a6420','#d6ab43')})
 add('fuji',120,120,(c,w,h)=>{
  // 箱正面の銅色の丸紋。三方へ渦を巻く藤の房。
  c.clearRect(0,0,w,h);c.fillStyle='#c4683f';c.beginPath();c.arc(60,60,58,0,7);c.fill();c.strokeStyle='#4a190f';c.lineWidth=3;c.beginPath();c.arc(60,60,52,0,7);c.stroke();c.lineCap='round'
  for(let i=0;i<3;i++)for(let k=0;k<4;k++){
   c.lineWidth=4.2-.6*k;c.beginPath()
   for(let j=0;j<=14;j++){const t=j/14,a=i*2.094+k*.44+2.3*t,q=7+3*k+(38-3*k)*t;c.lineTo(60+q*Math.cos(a),60+q*Math.sin(a))}
   c.stroke()
  }
 })
 add('scroll',420,72,(c,w,h)=>{
  c.fillStyle='#15120f';c.fillRect(0,0,w,h);c.strokeStyle='#a83238';c.lineWidth=9;c.lineCap='round'
  for(const s of [-1,1]){
   const X=v=>w/2+s*v
   c.beginPath();c.moveTo(X(4),20);c.quadraticCurveTo(X(34),2,X(56),24);c.quadraticCurveTo(X(66),50,X(36),52);c.quadraticCurveTo(X(16),52,X(6),44);c.moveTo(X(30),36);c.lineTo(X(58),36);c.stroke()
   c.beginPath();c.moveTo(X(118),52);c.quadraticCurveTo(X(140),58,X(150),34);c.quadraticCurveTo(X(170),12,X(182),34);c.quadraticCurveTo(X(184),50,X(166),46);c.stroke()
   c.fillStyle='#a08448';c.beginPath();c.arc(X(88),35,20,0,7);c.fill();c.fillStyle='#1d1612';c.beginPath();c.arc(X(88),35,12,0,7);c.fill()
  }
 })
 return {texture:texture(el),regions}
}

// 壁画。横11.2m（u=5.5〜16.7）、縦4.13m（床上0.07〜4.20m）。
export const muralSize={u0:5.5,u1:16.7,y0:.07,y1:4.2}
export function hallMural(){
 const W=2048,H=756,el=canvas(W,H),c=pen(el.getContext('2d'),letters),{u0,u1,y0,y1}=muralSize
 const X=u=>(u-u0)/(u1-u0)*W,Y=y=>(y1-y)/(y1-y0)*H,S=W/(u1-u0)
 // 6月の正面写真の画素を、床と白板上端の高さから壁の座標へ移す。
 const M=([x,y])=>[X(5.6+(x-1288)/205),Y((805-y)/205)]
 function area(points,fill){c.fillStyle=fill;c.beginPath();points.forEach((p,i)=>{const q=M(p);i?c.lineTo(...q):c.moveTo(...q)});c.closePath();c.fill()}
 function line(points,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>{const q=M(p);i?c.lineTo(...q):c.moveTo(...q)});c.stroke()}
 let g=c.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#1c62b4');g.addColorStop(.45,'#3f8fd0');g.addColorStop(1,'#5fb2dc')
 c.fillStyle=g;c.fillRect(0,0,W,H)
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 // 屋根。上辺から下辺へ瓦の筋を引き、軒先に白い漆喰と垂木の並びを置く。
 function tiles(a,b,p,q,n,tone='#4a4f56'){
  area([a,b,q,p],tone)
  for(let i=0;i<=n;i++){line([mix(a,b,i/n),mix(p,q,i/n)],i%2?'rgba(20,22,26,.55)':'rgba(170,174,178,.34)',1.5)}
  line([mix(a,p,.93),mix(b,q,.93)],'rgba(24,24,26,.6)',2)
 }
 function eaves(points,depth=7){
  line(points,'#e2dfd5',4.4)
  for(let i=1;i<points.length;i++){const [a,b]=[points[i-1],points[i]],n=Math.max(3,Math.round((b[0]-a[0])/6.5));for(let j=0;j<n;j++){const [x,y]=mix(a,b,(j+.5)/n);line([[x,y+3],[x-1.4,y+3+depth]],j%2?'#cfcabb':'#54504a',2.4)}}
 }
 function boards(points,tone,n){
  area(points,tone);const [a,b,q,p]=points
  for(let i=1;i<n;i++)line([mix(a,b,i/n),mix(p,q,i/n)],i%2?'rgba(12,12,13,.5)':'rgba(150,140,128,.2)',1.5)
 }
 // 石垣と水際。大小の石を不規則に重ね、中央の明るみと裾の暗がりを付ける。
 const r=random(17),bank=[[1262,470],[1640,455],[1800,462],[1950,462],[2000,446],[2050,428],[2205,448],[2232,500],[2310,602],[2372,637],[2372,805],[1262,805]]
 area(bank,'#26262a')
 c.save();c.beginPath();bank.forEach((p,i)=>{const q=M(p);i?c.lineTo(...q):c.moveTo(...q)});c.closePath();c.clip()
 function stone(x,y,w,h){
  const tone=66+66*r()-Math.max(0,y-545)*.42,turn=r()*.7-.35,[a,b]=M([x,y]),k=S/205
  for(const [dx,dy,m,f] of [[1.2,1.5,1,.45],[0,0,1,1],[-.8,-1,.62,1.16]]){
   c.fillStyle=`rgb(${Math.min(190,tone*f)|0},${Math.min(190,tone*f*.99)|0},${Math.min(196,tone*f*1.04)|0})`;c.beginPath()
   for(let j=0;j<7;j++){const t=j/7*6.283+.4,p=Math.cos(t)*w*k*.5*(.84+.24*Math.sin(j*2.7+x)),q=Math.sin(t)*h*k*.5*(.84+.24*Math.cos(j*3.1+y));const X1=a+dx+m*(p*Math.cos(turn)-q*Math.sin(turn)),Y1=b+dy+m*(p*Math.sin(turn)+q*Math.cos(turn));j?c.lineTo(X1,Y1):c.moveTo(X1,Y1)}
   c.closePath();c.fill()
  }
 }
 for(let i=0;i<620;i++)stone(1262+1110*r(),432+210*r(),9+9*r(),7+6*r())
 for(let y=446;y<640;){const row=12+8*r();for(let x=1262-14*r();x<2380;){const w=14+25*r()*r()+6*r();stone(x+w/2,y+row/2+4*r()-2,w,row*(.85+.4*r()));x+=w*.98}y+=row*.96}
 {const [p,q]=M([1775,520]),z=c.createRadialGradient(p,q,4,p,q,190*S/205);z.addColorStop(0,'rgba(226,230,236,.30)');z.addColorStop(1,'rgba(226,230,236,0)');c.fillStyle=z;c.fillRect(0,0,W,H)}
 g=c.createLinearGradient(0,M([0,560])[1],0,H);g.addColorStop(0,'rgba(30,28,30,0)');g.addColorStop(.3,'rgba(34,29,28,.8)');g.addColorStop(.42,'#251e1b');g.addColorStop(.72,'#2b2220');g.addColorStop(1,'#2a2430')
 c.fillStyle=g;c.fillRect(0,M([0,560])[1],W,H)
 for(let i=0;i<260;i++){const [a,b]=M([1262+1110*r(),618+34*r()*r()]);c.fillStyle=`rgba(206,196,176,${.12+.4*r()})`;c.fillRect(a,b,1.5+4*r(),1.2)}
 // 水面に映る空。縁はさざ波で細かく崩れる。
 area([[2372,640],[2372,805],[2252,805],[2272,752],[2300,700],[2336,655]],'#5f7186')
 for(let i=0;i<150;i++){const y=650+152*r(),edge=2372-122*(y-640)/165,[a,b]=M([edge-12+26*r(),y]);c.fillStyle=r()<.5?'#5f7186':'#2c2830';c.fillRect(a,b,5+13*r(),1.5)}
 for(let i=0;i<90;i++){const y=660+142*r(),edge=2372-122*(y-640)/165,[a,b]=M([edge+(2372-edge)*r(),y]);c.fillStyle=`rgba(188,205,226,${.1+.22*r()})`;c.fillRect(a,b,4+10*r(),1.2)}
 c.restore()
 const wood='#2b2827',plaster='#d2cfc5'
 // 左端の塀と二重櫓
 area([[1262,325],[1345,330],[1412,345],[1412,470],[1262,470]],'#55565a');area([[1325,346],[1402,346],[1398,418],[1325,416]],'#a3a29d')
 tiles([1262,292],[1300,300],[1262,322],[1352,334],9);line([[1262,324],[1352,336]],plaster,3)
 area([[1412,330],[1640,322],[1638,470],[1408,470]],'#4a4b4e')
 for(let i=0;i<26;i++)line([[1414+8.8*i,336],[1411+8.8*i,468]],i%2?'rgba(20,20,22,.35)':'rgba(190,190,186,.16)',1.6)
 {const [p,q]=M([1585,372]),z=c.createRadialGradient(p,q,2,p,q,86*S/205);z.addColorStop(0,'rgba(232,233,232,.4)');z.addColorStop(1,'rgba(232,233,232,0)');c.fillStyle=z;c.fillRect(p-90,q-90,180,180)}
 boards([[1410,226],[1614,222],[1610,276],[1406,288]],wood,24);area([[1514,226],[1568,224],[1568,254],[1514,256]],plaster);for(let i=0;i<7;i++)line([[1519+7.4*i,227],[1519+7.4*i,254]],'#4a4642',2.2)
 tiles([1408,256],[1608,250],[1345,326],[1700,309],34);area([[1405,240],[1470,262],[1462,300],[1398,312]],'#575b60');line([[1408,240],[1466,268],[1440,306]],plaster,3.4)
 eaves([[1343,328],[1430,331],[1540,325],[1702,310]])
 tiles([1447,138],[1556,108],[1378,217],[1668,204],28);area([[1556,112],[1488,184],[1632,190]],'#5b5e61');area([[1556,126],[1512,176],[1606,181]],'#b5b1a6');line([[1484,188],[1556,110],[1640,194]],plaster,4)
 line([[1444,137],[1556,107]],'#c9c6bc',3.4);area([[1550,110],[1557,92],[1564,110]],'#33363a');area([[1441,138],[1447,122],[1454,136]],'#33363a')
 eaves([[1376,219],[1450,224],[1560,216],[1670,205]])
 // 木立と塀
 for(let i=0;i<240;i++){const x=1690+166*r(),y=316+66*r(),[a,b]=M([x,y]),bare=x<1770;c.fillStyle=bare?(i%2?'rgba(106,92,72,.7)':'rgba(140,122,94,.5)'):(i%3?'#3d4430':'#5d6340');c.beginPath();c.arc(a,b,bare?1+1.6*r():2+3.4*r(),0,7);c.fill()}
 boards([[1636,384],[1962,424],[1952,462],[1640,457]],'#353235',40);tiles([1640,364],[1962,404],[1636,376],[1964,417],44);line([[1636,378],[1964,419]],plaster,4)
 tiles([1962,384],[2030,366],[1954,402],[2034,384],8);line([[1954,404],[2034,386]],plaster,3);boards([[1958,406],[2034,390],[2036,440],[1960,456]],'#343134',8)
 // 天守。下の層から順に、板壁、屋根、破風を重ねる。
 boards([[2040,392],[2240,392],[2232,450],[2036,442]],'#2d2a2b',22)
 tiles([1858,352],[2228,346],[1824,386],[2264,390],42);eaves([[1822,388],[1930,384],[2050,380],[2160,386],[2266,392]])
 boards([[1868,322],[2212,314],[2216,350],[1864,354]],wood,38);for(let i=0;i<5;i++)area([[2082+24*i,322],[2094+24*i,322],[2094+24*i,340],[2082+24*i,340]],'#8d877b')
 tiles([1892,292],[2186,264],[1820,350],[2260,345],42);eaves([[1818,352],[1930,344],[2050,338],[2150,342],[2262,347]])
 boards([[1930,262],[2152,248],[2154,276],[1926,292]],wood,26)
 area([[1952,240],[1884,324],[2062,292]],'#4a4e54');area([[1952,252],[1900,318],[2040,292]],plaster);boards([[1925,296],[1986,286],[1996,300],[1912,314]],'#5a554e',9);line([[1880,328],[1952,238],[2066,294]],plaster,5.4)
 tiles([1928,222],[2146,212],[1900,250],[2196,264],30);area([[2104,208],[2062,252],[2166,256]],'#4a4e54');area([[2106,216],[2082,248],[2148,251]],'#bab6aa');line([[2060,256],[2104,206],[2170,258]],plaster,3.6);eaves([[1898,252],[1980,248],[2070,254],[2198,266]],6)
 boards([[1942,202],[2116,196],[2120,220],[1938,226]],'#383330',18)
 area([[1940,176],[2108,170],[2108,202],[1940,208]],plaster);for(let i=0;i<6;i++)area([[1952+26*i,182],[1967+26*i,182],[1967+26*i,201],[1952+26*i,201]],'#55514b')
 line([[1936,206],[2136,196]],'#8a8478',2.4);line([[1936,196],[1936,212]],'#8a8478',2);line([[2136,186],[2136,204]],'#8a8478',2)
 tiles([1986,100],[2068,124],[1922,180],[2134,158],22);area([[1986,104],[1928,180],[2048,172]],'#4a4e54');area([[1986,118],[1944,174],[2030,168]],plaster);line([[1922,184],[1986,100],[2052,174]],plaster,5.2);line([[1986,99],[2068,122]],'#c9c6bc',3.4)
 eaves([[2050,172],[2134,160]],5);area([[1980,102],[1986,84],[1993,102]],'#33363a');area([[2062,122],[2069,106],[2076,124]],'#33363a')
 // 空の艶と薄い雲
 for(const [a,b,w] of [[1700,165,95],[2215,170,105],[2330,500,120],[1890,140,70]]){
  const [p,q]=M([a,b]),z=c.createRadialGradient(p,q,1,p,q,w*S/205);z.addColorStop(0,'rgba(228,236,255,.2)');z.addColorStop(1,'rgba(235,240,255,0)');c.fillStyle=z;c.fillRect(p-w*2,q-w*2,w*4,w*4)
 }
 c.fillStyle='#f6f6f2';c.textAlign='center';c.textBaseline='middle';font(c,.46*S,brush,'bold')
 for(const [i,t] of Array.from('中津城').entries())c.fillText(t,X(10.35+.68*i),Y(3.6))
 // 作家が書き込む白い面。直筆の絵と署名は複製せず、館の題字までを描く。
 c.fillStyle='#e9e8e4';c.fillRect(X(11.7),Y(2.48),W,H)
 logo(c,X(13.19),Y(2.28),1.21*S)
 return texture(el)
}
