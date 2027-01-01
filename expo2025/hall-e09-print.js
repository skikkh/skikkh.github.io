// E09 館内の版面。公式写真と来場者写真で読めた文だけを組み直し、読めない行は濃淡の線に留める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const serif='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',latin='"Bodoni 72","Playfair Display",Georgia,"Times New Roman",serif'
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
// [x,y,幅,高さ] 2048角
export const cells={
 bandEn:[0,0,2048,96],bandJp:[0,100,1536,96],sub:[0,200,1536,150],credit:[0,354,1536,84],
 y2020:[8,448,250,1000],y2159:[266,448,250,1000],fall:[524,448,250,1000],marry:[782,448,250,1000],
 du:[1040,448,250,1000],ali:[1298,448,250,1000],goals:[1556,448,250,1000],
 gandhi:[8,1456,384,490],woolf:[400,1456,384,490],start:[792,1456,300,490],type:[1100,1456,300,490]
}
export function prints(){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas');cv.width=cv.height=2048
 const g=pen(cv.getContext('2d'),letters);if(!g)return null
 g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.textBaseline='alphabetic'
 const sheet=(k,color)=>{const [x,y,w,h]=cells[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.fillStyle=color;g.fillRect(0,0,w,h);g.fillStyle='#2b2c33';return [w,h]}
 const line=(t,x,y,size,family,o={})=>{g.font=`${o.weight||400} ${size}px ${family}`;g.textAlign=o.align||'left';g.fillText(t,x,y,o.wide)}
 // 判読できない本文は、文字を作らず行の長さと濃さだけを残す。
 const rows=(x,y,w,n,step,ink='#8b8c92')=>{g.fillStyle='#2b2c33'/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
 sheet('bandEn','#f3f1ec')
 line('By 2050, climate change may push up to 158 million more women and girls into extreme poverty ($2.15 per day).',60,62,42,latin,{wide:1930});g.restore()
 sheet('bandJp','#f3f1ec')
 rows(40,28,560,4,12,'#77787c');line('で暮らす「極度の貧困」に陥る可能性がある。',620,68,46,serif,{wide:890});g.restore()
 // 以下二枚は文字の形だけを使う。
 sheet('sub','#000');g.fillStyle='#fff'
 line('私が生まれたのはハルツーム、別名「象の鼻」。',768,58,50,sans,{align:'center',weight:600})
 line("I was born in Khartoum, the elephant's trunk,",768,124,55,'"Avenir Next","Montserrat",Arial,sans-serif',{align:'center',weight:700});g.restore()
 sheet('credit','#000');g.fillStyle='#fff'
 line('データ提供：UN WOMEN・国連経済社会局「ジェンダー・スナップショット2024」',10,38,34,sans,{weight:600,wide:1500})
 line('DATA FROM THE GENDER SNAPSHOT 2024, UN WOMEN AND DEPARTMENT OF ECONOMIC AND SOCIAL AFFAIRS',10,72,22,'"Avenir Next Condensed",Arial,sans-serif',{weight:600,wide:1500});g.restore()
 const rule=y=>{g.fillStyle='#4a4b57';g.fillRect(0,y,250,3);g.fillStyle='#2b2c33'}
 sheet('y2020','#f1eff4')
 line('4月22日',22,182,34,serif);line('22ND',22,240,32,latin);line('APRIL',22,280,32,latin);rule(330)
 line('スーダン、',22,392,20,serif);line('女性器切除を犯罪化',22,418,20,serif)
 ;['SUDAN','CRIMINALIZES','FEMALE GENITAL','MUTILATION'].forEach((t,i)=>line(t,22,474+i*25,21,latin));rule(588)
 g.save();g.translate(116,950);g.rotate(-Math.PI/2);line('2020',0,0,128,latin);g.restore();g.restore()
 sheet('y2159','#f1eff4')
 ;['このままでは、','ジェンダーギャップを','なくすまでに','134年かかります。'].forEach((t,i)=>line(t,20,130+i*30,21,serif))
 ;['BASED ON CURRENT','DATA, IT WILL TAKE','134 YEARS','TO CLOSE','THE GLOBAL','GENDER GAP'].forEach((t,i)=>line(t,20,300+i*31,22,latin,{wide:222}));rule(500)
 line('2159',125,606,56,latin,{align:'center'});g.restore()
 sheet('fall','#e6eff3')
 ;[...'七転び八起き'].forEach((t,i)=>line(t,125,290+i*39,36,serif,{align:'center'}))
 line('FALL SEVEN TIMES,',26,672,21,latin);line('STAND UP EIGHT.',26,700,21,latin);line('JAPANESE PROVERB',226,740,16,latin,{align:'right'});g.restore()
 sheet('marry','#c3a1ea')
 {const wash=g.createLinearGradient(0,0,250,1000);wash.addColorStop(0,'#c9b1f2');wash.addColorStop(.5,'#b796e8');wash.addColorStop(1,'#cba9f0');g.fillStyle=wash;g.fillRect(0,0,250,1000);g.fillStyle='#352a55'}
 rule(330);rule(612)
 ;['このままでは、','児童婚をなくすまでに','300年かかる'].forEach((t,i)=>line(t,20,396+i*28,21,serif))
 ;['AT CURRENT','PROGRESS, IT WILL','TAKE 300 YEARS','TO END CHILD','MARRIAGE'].forEach((t,i)=>line(t,20,482+i*25,21,latin,{wide:214}));g.restore()
 // 人物の写真は貼らず、円の中を無地の胸像に置き換える。
 const name=(k,tint,text)=>{sheet(k,tint);g.fillStyle='#fbfafc';g.beginPath();g.arc(125,170,80,0,7);g.fill()
  g.save();g.clip();g.fillStyle='#5b5566';g.beginPath();g.ellipse(125,152,27,34,0,0,7);g.fill();g.beginPath();g.ellipse(125,256,64,62,0,0,7);g.fill();g.restore()
  g.fillStyle='#2f2b4a';for(const [t,y,s,f] of text)line(t,125,y,s,f,{align:'center',wide:232});g.restore()}
 name('du','#c9c7e2',[['杜心童',362,24,serif],['XINTONG DU',398,24,latin],['VoiceChanger CEO',476,20,latin],['兼 創業者',506,21,serif],['「サポーター」タイプ',574,20,serif],['中国',604,20,serif],['Founder and CEO of',688,20,latin],['VoiceChanger',716,20,latin],['Advocate, China',786,20,latin]])
 name('ali','#c6abe9',[['ラムラ・アリ',400,24,serif],['RAMLA ALI',438,24,latin],['プロボクサー',520,21,serif],['人道主義者',560,21,serif],['Sisters Club 創設者',602,20,serif],['Professional Boxer,',674,19,latin],['Humanitarian and Founder',700,19,latin],['of Sisters Club',726,19,latin],['「ビジョナリー」タイプ',832,21,serif],['ソマリア',872,21,serif],['Visionary, Somalia',922,20,latin]])
 // 国連の目標の札。図案は写さず、確認できた番号と地色だけ。
 sheet('goals','#f4f4f2')
 ;[[1,40,20,'#e5243b'],[2,122,20,'#dda63a'],[3,122,104,'#4c9f38'],[4,186,104,'#c5192d'],[6,186,188,'#26bde2'],[7,40,560,'#fcc30b'],[8,186,560,'#a21942'],[9,40,640,'#fd6925'],[10,40,722,'#dd1367'],[11,104,722,'#fd9d24'],[12,168,722,'#bf8b2e'],[13,104,804,'#3f7e44'],[14,168,804,'#0a97d9'],[15,40,880,'#56c02b'],[16,104,880,'#00689d'],[17,168,880,'#19486a']].forEach(([n,x,y,color])=>{g.fillStyle=color;g.fillRect(x,y,58,70);g.fillStyle='#fff';line(String(n),x+5,y+20,17,sans,{weight:700})})
 g.fillStyle='#ff3a21';line('5',122,206,17,sans,{weight:700})
 rows(40,300,176,8,14);g.fillStyle='#e5243b';line('EQUAL IS GREATER',125,440,16,latin,{align:'center'});rows(40,462,176,6,13);g.restore()
 sheet('gandhi','#e9f1f4')
 line('未来は、今私たちが',84,166,21,serif);line('何を為すかにかかっている。',84,196,21,serif);line('マハトマ・ガンジー',330,234,13,serif,{align:'right'})
 ;['THE FUTURE DEPENDS','ON WHAT WE DO','IN THE PRESENT.'].forEach((t,i)=>line(t,84,336+i*25,18,latin));line('MAHATMA GANDHI',330,412,12,latin,{align:'right'});g.restore()
 sheet('woolf','#e9eef0')
 ;['女性のわたしに、祖国はない。','女性のわたしに、祖国は要らない。','女性のわたしには、全世界が祖国なのだ。'].forEach((t,i)=>line(t,36,110+i*30,18,serif,{wide:318}))
 line('ヴァージニア・ウルフ',348,220,12,serif,{align:'right'})
 ;['AS A WOMAN I HAVE NO COUNTRY.','AS A WOMAN I WANT NO COUNTRY.','AS A WOMAN, MY COUNTRY IS','THE WHOLE WORLD.'].forEach((t,i)=>line(t,36,320+i*26,17,latin,{wide:318}))
 line('FROM THREE GUINEAS, 1938',348,428,10,latin,{align:'right'});line('VIRGINIA WOOLF',348,444,10,latin,{align:'right'});g.restore()
 const button=(t,y,f)=>{g.strokeStyle='#2b2c33';g.lineWidth=1.5;g.strokeRect(112,y,76,32);line(t,150,y+23,18,f,{align:'center'})}
 sheet('start','#eceff0')
 ;['私たちの誰もがチェンジメイカーとなり、','変革の旅に参加することが','できるはずです。'].forEach((t,i)=>line(t,150,50+i*21,14,serif,{align:'center',wide:282}))
 ;['あなたが','どんなタイプのチェンジメイカーか、','クイズに答えて見てみましょう。'].forEach((t,i)=>line(t,150,128+i*21,14,serif,{align:'center',wide:282}))
 button('開始',196,serif);g.fillRect(0,250,300,1.5)
 ;['EVERYBODY CAN BE A PART OF','THIS JOURNEY OF CHANGE','','TAKE THIS QUIZ TO SEE WHAT TYPE OF','CHANGE AGENT YOU COULD BE'].forEach((t,i)=>line(t,150,300+i*21,13,latin,{align:'center',wide:282}))
 button('START',420,latin);g.restore()
 sheet('type','#eceff0')
 ;['あなたは','「ビジョナリー」','タイプです。'].forEach((t,i)=>line(t,150,72+i*32,24,serif,{align:'center'}));g.fillRect(0,196,300,1.5)
 ;['あなたはカリスマ性にあふれ、','社会の変革をリードする象徴的な存在。','','左手にあるスクリーンで、','「サポーター」、「フレンド」、','「コネクター」、「ビジョナリー」','タイプのチェンジメイカーを','ご紹介します。'].forEach((t,i)=>line(t,150,300+i*21,14,serif,{align:'center',wide:286}));g.restore()
 const tex=new T.CanvasTexture(cv);tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 return tex
}
