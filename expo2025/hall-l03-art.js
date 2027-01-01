// L03の印刷物と画面。文字は公式発表と会期中の写真で読めたものを組み直す。写真の画素は使わない。
// 読めない本文は行の位置と濃さだけを残し、架空の文章で埋めない。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {themes,projects,ribbonOrder} from './hall-l03-text.js'
const sans='"Clarimo UD PE","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
const latin='"Source Sans 3","Clarimo UD PE","Helvetica Neue","Hiragino Sans",Arial,sans-serif'
export function canvasTexture(w,h,draw,mobile,alpha=false){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const p=pen(canvas.getContext('2d',{alpha}),inkLetters);draw(p,w,h)
 const t=new T.Texture(canvas);t.anisotropy=mobile?4:8;fixedPrint(t);t.needsUpdate=true
 return t
}
function words(p,s,x,y,size,{weight=500,color='#222',align='left',family=sans,width=0,lead=1.28}={}){
 if(size<2){p.save();p.translate(x,y);p.scale(.001,.001);words(p,s,0,0,size*1000,{weight,color,align,family,width:width*1000,lead});p.restore();return y+(s.split('\n').length-1)*size*lead}
 p.fillStyle=color;p.textAlign=align;p.textBaseline='alphabetic';p.font=`${weight} ${size}px ${family}`
 for(const [i,line]of s.split('\n').entries()){
  const m=width?p.measureText(line).width:0
  p.save();p.translate(x,y+i*size*lead);if(m>width)p.scale(width/m,1);p.fillText(line,0,0);p.restore()
 }
 return y+(s.split('\n').length-1)*size*lead
}
function wrap(p,s,x,y,size,width,o={}){
 if(size<2){p.save();p.translate(x,y);p.scale(.001,.001);const e=wrap(p,s,0,0,size*1000,width*1000,o);p.restore();return y+e/1000}
 p.font=`${o.weight??500} ${size}px ${o.family??sans}`
 const parts=/[぀-ヿ一-鿿]/.test(s)?[...s]:s.split(/(?<= )/);let line='',lines=[]
 for(const c of parts){if(p.measureText(line+c).width>width&&line){lines.push(line);line=c}else line+=c}
 lines.push(line);return words(p,lines.join('\n'),x,y,size,o)
}
const box=(p,x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
const poly=(p,v,c)=>{p.fillStyle=c;p.beginPath();v.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill()}
// 読み取れなかった本文。行数・行送り・段の幅だけを写真に合わせる。
function rows(p,x,y,w,n,step,size,c='rgba(70,72,78,.62)'){p.fillStyle=c/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
// 型抜き書体の題字。写真で確認した縦の切れ目を各字へ入れる。
function stencil(p,s,x,y,size,width=0,ink='#1b1a20'){
 if(size<2||width){
  const k=size<2?1000:1,n=stencilWidth(p,s,size*k),f=width?Math.min(1,width*k/n):1
  p.save();p.translate(x+(width?(width-n*f/k)/2:0),y);p.scale(f/k,1/k);stencil(p,s,0,0,size*k,0,ink);p.restore();return x+n*f/k
 }
 const f=`900 ${size}px "DIN Alternate","DIN Condensed","Helvetica Neue",Arial,sans-serif`
 const cut={B:.34,E:.34,S:.5,T:.5,P:.34,R:.34,A:.5,C:.55,I:0}
 for(const c of s){
  p.font=f;p.textAlign='left';p.textBaseline='alphabetic'
  const w=c===' '?size*.3:p.measureText(c).width
  if(c!==' '){
   p.save();p.beginPath()
   const k=cut[c],g=size*.045
   if(k){const u=x+w*k;p.rect(x-size,y-size*1.2,u-g/2-x+size,size*1.5);p.rect(u+g/2,y-size*1.2,size*2,size*1.5);p.clip()}
   p.fillStyle=ink;p.fillText(c,x,y);p.restore()
  }
  x+=w+size*.07
 }
 return x
}
const stencilWidth=(p,s,size)=>{p.font=`900 ${size}px "DIN Alternate","DIN Condensed","Helvetica Neue",Arial,sans-serif`;return [...s].reduce((n,c)=>n+(c===' '?size*.3:p.measureText(c).width)+size*.07,-size*.07)}
function badge(p,x,y,s){
 p.fillStyle='#f4f5f7';p.beginPath();p.roundRect(x,y,s,s,s*.11);p.fill()
 for(const [i,[t,c]]of [['TEAM','#8b8f98'],['EXPO','#c9242f'],['2025','#1f5da8']].entries())words(p,t,x+s/2,y+s*(.36+i*.235),s*.235,{weight:600,color:c,align:'center',family:latin,width:s*.7})
}
// 円柱の上部を回る段付きの斜帯。SDGs MAGAZINE 2025/8、制作会社の完成予想図の正面とリボン側、2025/7/13の近接から読んだ。
// [左下端の周長x, 下端y, 横幅, 色, 幅が広がるy]。yは上端から。傾きは45°。x=2.4〜3.0は写真がなく、帯を置かない。
const strips=[[.248,1.078,.045,'#dde5cf',.555],[.33,.615,.05,'#dbdbe1',.24],[1.158,.649,.045,'#e9e9cd',.30],[1.17,.515,.06,'#d9dae6',.33],[1.428,.741,.05,'#d5d6e4',.55],
 [3.05,.50,.10,'#93c352',.44],[3.10,.56,.055,'#3f8bd2',.25],[.05,.61,.045,'#46a544',.10],[3.09,.84,.06,'#8044a4',.12],[.394,.675,.06,'#e5693a',.182],[.879,.31,.05,'#e5693a',-1],[.83,.609,.06,'#e2bb3a',-1],
 [.53,.997,.07,'#3b3a93',.361],[.879,.907,.06,'#2f86c4',.2],[1.14,.62,.042,'#c93a6d',.155],[1.473,.411,.05,'#3f9a3f',.122],[1.928,.426,.06,'#df5a3c',.1],[1.736,.657,.07,'#3b3a93',.264],[2.09,.64,.055,'#c93a6d',.2]]
export function columnWrap(p,w,h){
 const L=Math.PI,H=3.3,S=w/L,V=h/H
 box(p,0,0,w,h,'#f3f3f3');p.save();p.scale(S,V)
 for(const [x,y,t,c,step]of strips)for(const o of [0,-L]){
  const at=(d,v)=>[x+o+d+y-v,v],e=Math.max(0,step)
  poly(p,[at(0,y),at(t,y),at(t,e),at(0,e)],c)
  if(step>0)poly(p,[at(-t*1.1,step),at(t,step),at(t,0),at(-t*1.1,0)],c)
 }
 p.restore()
 // 足元の網点。上へ向かって粒が小さくなる。
 for(let j=0;j<24;j++)for(let i=0;i<150;i++){const r=(1-j/24)*.0062*S;p.fillStyle=['#e7a08d','#92c9b2','#a4b9e0','#d9c56e'][(i>>4)%4];p.beginPath();p.arc((i+(j&1)*.5)/150*w,h-(j+.5)*.0145*V,r,0,7);p.fill()}
 p.save();p.scale(S,V)
 // 入口から正対する面。u=.25が中心。
 let x=.36;const k=.165
 {const n=stencilWidth(p,'PRACTICES',165),f=Math.min(1,945/n);p.save();p.translate(x,0);p.scale(f/1000,.001);stencil(p,'BEST',0,1600,165);stencil(p,'PRACTICES',0,1790,165);p.restore()}
 words(p,'ベストプラクティスとは、世界の重要な課題を解決する良質な\nプロジェクトを発信するプログラムです。\n大阪・関西万博のテーマは「いのち輝く未来社会のデザイン」です。\n大阪・関西万博のベストプラクティスには、このテーマを体現する\nプロジェクトが選ばれました。',x-.01,2.04,.031,{weight:500,color:'#2a2a2e',lead:1.62,width:.95})
 words(p,'“Best Practices” is a programme that disseminates high- quality projects that\nsolve important global issues.\nThe theme of Expo 2025 Osaka, Kansai, Japan is “Designing Future Society for\nOur Lives”. Projects that embody this theme were selected as the Best Practices\nfor Expo 2025 Osaka, Kansai, Japan .',x-.01,2.38,.0235,{weight:500,color:'#3a3a3e',family:latin,lead:1.35,width:.93})
 // リボンの配布板。白い縁の面に四列、中央下に案内文。
 const X=1.36,Y=1.02,W=.72,HH=1.66
 box(p,X-.02,Y-.02,W+.04,HH+.04,'#d9dadd');box(p,X,Y,W,HH,'#f8f8f7')
 for(let c=0;c<4;c++)for(let r=0;r<18;r++){
  if((c===1||c===2)&&r>9&&r<14||c===3&&false)continue
  const n=ribbonOrder[(r+c*2)%8],t=themes[projects[n][0]],a=X+.03+c*.172,b=Y+.03+r*.089
  poly(p,[[a,b],[a+.152,b],[a+.134,b+.048],[a,b+.048]],t[3])
  p.fillStyle='rgba(255,255,255,.8)';p.beginPath();p.roundRect(a+.005,b+.004,.128,.0085,.004);p.fill()
  words(p,'MESSAGE  '+projects[n][5].split(' (')[0],a+.008,b+.0106,.0062,{weight:700,color:'#333',width:.11})
  if(projects[n][7])wrap(p,projects[n][7],a+.006,b+.0205,.0064,.135,{weight:700,color:'#fff',lead:1.12})
 }
 words(p,'あなたが実現したい未来は？\n気になるリボンを\nご自由にお取りください',X+.36,Y+1.0,.028,{weight:800,color:'#1f1f22',align:'center',width:.33,lead:1.5})
 words(p,'What future do you want?\nFeel free to take the ribbon you like.\n※おひとり様1本まで  *one ribbon per person',X+.36,Y+1.145,.0165,{weight:600,color:'#28282c',align:'center',width:.32,lead:1.5})
 p.restore()
}
// 展示パネルの前板。500×2000mm、下端は右が低い。
export const plate={w:.5,h:2,left:1.70}
export function panel(p,i,w,h,small=false){
 const [k,catchJ,catchE,nameJ,nameE,team,area,msgJ,msgE,tag]=projects[i],[tj,te,top,deep]=themes[k],s=w/500
 p.save();p.beginPath();p.rect(0,0,w,h);p.clip();p.scale(s,h/2000)
 const g=p.createLinearGradient(0,0,0,2000);g.addColorStop(0,top);g.addColorStop(.36,deep);g.addColorStop(.86,deep);g.addColorStop(1,deep)
 box(p,0,0,500,2000,deep);p.fillStyle=g;p.fillRect(0,1560,500,440)
 poly(p,[[0,0],[500,0],[500,440],[0,250]],top)
 // 境の網点。粒の間隔はJICAの近接写真の縁に合わせる。
 if(!small)for(let r=0;r<7;r++)for(let c=0;c<42;c++){const x=c*12+(r&1)*6,y=250+x*.38-34+r*10;p.fillStyle=deep;p.beginPath();p.arc(x,y,1.2+r*.75,0,7);p.fill()}
 if(!small)for(let r=0;r<128;r++)for(const x of [6,17,483,494]){p.fillStyle='rgba(255,255,255,.34)';p.beginPath();p.arc(x+(r&1)*4,470+r*11,2.5,0,7);p.fill()}
 const n=tj.split('\n').length
 words(p,tj,470,106,33,{weight:500,color:'#fff',align:'right',lead:1.3,width:420})
 words(p,te,470,106+n*43,20,{weight:600,color:'#fff',align:'right',family:latin,lead:1.2,width:400})
 const lines=catchJ.split('\n').length,start=(catchE?560:640)-(lines-1)*22
 const end=words(p,catchJ,30,start,37,{weight:800,color:'#fff',lead:1.28,width:430})
 if(catchE)words(p,catchE,30,end+38,25,{weight:700,color:'#fff',family:latin,lead:1.17,width:430})
 box(p,24,752,452,1000,'#fbfbfa');box(p,24,1600,452,120,'#fbfbfa')
 poly(p,[[24,752],[168,752],[146,796],[24,796]],deep)
 if(tag)words(p,tag,34,771,17,{weight:700,color:'#fff',lead:1.05,width:112});else rows(p,34,764,82,2,14,6,'rgba(255,255,255,.8)')
 words(p,team,178,782,17,{weight:500,color:'#333',width:286})
 p.strokeStyle=deep;p.lineWidth=3;const nl=nameJ.split('\n').length,el=nameE?nameE.split('\n').length:1,bh=34+nl*29+el*20
 p.strokeRect(38,808,424,bh)
 const q=words(p,nameJ,52,842,23,{weight:700,color:'#26262a',width:396,lead:1.26})
 if(nameE)words(p,nameE,52,q+25,17,{weight:500,color:'#333',family:latin,lead:1.2,width:396});else rows(p,52,q+14,300,1,10,7)
 let y=808+bh+26
 rows(p,40,y,410,4,16,6);y+=78
 p.setLineDash([3,6]);p.lineWidth=2.4;p.beginPath();p.moveTo(40,y);p.lineTo(460,y);p.stroke();p.setLineDash([]);y+=18
 rows(p,40,y,268,Math.floor((1455-y)/14),14,5)
 // 四枚の写真の位置と平均の濃さ。内容は再現していない。
 for(let j=0;j<4;j++){const yy=y+4+j*98;if(yy+84<1490){box(p,326,yy,132,84,['#7d7a72','#8b7763','#6f7f73','#83797b'][(i+j)%4]);box(p,326,yy+52,132,32,'rgba(38,36,36,.35)')}}
 words(p,'<活動地域／Area>',40,1500,14,{weight:600,color:'#333'});words(p,area,40,1520,15,{color:'#333',width:260})
 p.strokeStyle=deep;p.lineWidth=3;p.beginPath();p.moveTo(52,1552);p.lineTo(38,1552);p.lineTo(38,1690);p.lineTo(462,1690);p.lineTo(462,1552);p.lineTo(208,1552);p.stroke()
 words(p,'MESSAGE',60,1562,30,{weight:700,color:'#2c2c30',family:latin,width:138})
 if(msgJ){const e=wrap(p,msgJ,54,1592,15.5,392,{weight:600,color:'#2b2b2f',lead:1.3});if(msgE)wrap(p,msgE,54,e+20,12,392,{color:'#444',family:latin,lead:1.15})}
 else rows(p,54,1584,386,5,18,6)
 // QRの位置と大きさ。読み取り可能な符号は作らない。
 box(p,410,1706,46,46,'#fff');for(const [a,b]of [[413,1709],[440,1709],[413,1736]]){box(p,a,b,13,13,'#26262a');box(p,a+3,b+3,7,7,'#fff');box(p,a+5,b+5,3,3,'#26262a')}
 p.restore()
}
// 看板・画面を一枚にまとめる。値は[x,y,幅,高さ]、2048角。
export const cells={title:[0,0,1024,150],main:[0,160,1024,576],caption:[0,746,640,360],lobby:[0,1116,640,360],letters:[0,1486,1024,190],touch:[1040,0,400,711],stand:[1450,0,400,320],area:[1450,330,400,250],
 hint:[1450,590,400,86],plate:[1450,686,200,30],arrow:[1040,722,400,172],numbers:[1040,904,300,400],card:[1860,0,180,250],stamp:[1860,260,180,200]}
const inCell=(p,k,f)=>{const [x,y,w,h]=cells[k];p.save();p.beginPath();p.rect(x,y,w,h);p.clip();p.translate(x,y);f(w,h);p.restore()}
function diagonals(p,w,h,scale=1){
 const c=['#4a3f9f','#d7d9e2','#2a7fc4','#7a3b9b','#e2348f','#3fa648','#c9cf3f','#3a3a9e','#e8772e','#2f8b46']
 c.forEach((k,i)=>{const x=w*(-.05+i*.115),y=h*(.36+(i%3)*.06),l=h*(.42+(i%4)*.05),t=9*scale+(i%3)*4*scale;poly(p,[[x,y],[x+l*.8,y-l],[x+l*.8+t*2,y-l],[x+t*1.6,y+t*.4]],k)})
}
export function signs(p,W){
 p.scale(W/2048,W/2048);p.clearRect(0,0,2048,2048)
 inCell(p,'title',()=>{badge(p,8,14,122);words(p,'"TEAM EXPO Pavilion"',160,107,103,{weight:650,color:'#eceeed',family:latin,width:842})})
 // ステージの大画面。2025/7/13に映っていた説明。人物とキャラクターの絵、中央の密画は除く。
 inCell(p,'main',(w,h)=>{box(p,0,0,w,h,'#f6f6fb')
  words(p,'What’ s',42,78,46,{weight:600,color:'#c9242f',family:latin});words(p,'「TEAM EXPO 2025」プログラム',228,72,28,{weight:600,color:'#27459c'})
  badge(p,896,22,98)
  words(p,'つくろう。みんなで。',146,162,38,{weight:600,color:'#27459c',width:330});words(p,'EXPO',478,162,40,{weight:600,color:'#c9242f',family:latin});words(p,'2025',612,162,40,{weight:600,color:'#27459c',family:latin})
  words(p,'TEAM EXPO 2025：誰もが参画できる万博の新しい',152,204,25,{weight:600,color:'#27459c',width:612});words(p,'カタチ',768,204,25,{weight:700,color:'#c9242f'})
  words(p,'みんながつくるワクワクが、きっと未来の社会を変える！',80,284,24,{weight:600,color:'#20222b',width:620})
  words(p,'社会課題の解決やSDGsの達成に向けた活動、\n世界向けて取り組みを発信したい企業など、\n「TEAM EXPO 2025」プログラムは\n自分たちがワクワクする未来に向けたアクションを\n共に創っていく',80,346,24,{weight:600,color:'#20222b',width:560,lead:1.31})
  words(p,'参加型プログラムです。',248,472,33,{weight:700,color:'#c9242f'})
  p.save();p.translate(860,392);for(const [r,c]of [[104,'#e9edf4'],[96,'#f6f6fb']]){p.fillStyle=c;p.beginPath();p.ellipse(0,0,r*1.18,r*1.28,0,0,7);p.fill()}p.restore()
  words(p,'つくろう。\nみんなで。',860,372,32,{weight:800,color:'#27459c',align:'center',lead:1.2});words(p,'EXPO 2025',860,442,22,{weight:700,color:'#27459c',align:'center',family:latin})})
 // 字幕装置。2025年6月の登壇写真で読めた行だけ。
 inCell(p,'caption',(w,h)=>{box(p,0,0,w,h,'#050507');words(p,'Powered by\nTOPPAN',10,15,11,{color:'#d9d9d9',family:latin,lead:1.05});words(p,'Please note that the accuracy of the translation results is not guaranteed',330,15,9,{color:'#d9d9d9',family:latin,width:300})
  words(p,'どちらかだったんですけれどもこ\nこにわたしたちの技術で新しく\n発行人口のタンパク質食料を\n作って食べるとこれを納豆菌\nの粉と書いて金粉と呼んでい\nて金文というブランド名で今食\n品をお出ししています。',10,62,22,{weight:600,color:'#f2f2f2',lead:1.36,width:302});words(p,'をどこでやっているのかと言いま\nすとこちら冒頭に申し上げた山\n形県の鶴岡市です。この',10,276,22,{weight:600,color:'#f2f2f2',lead:1.36,width:302});words(p,'山形',242,336,22,{weight:700,color:'#e9dc3a'})
  words(p,'eating so far. It was either\nanimal-based or plant-\nbased. Here, with our\ntechnology, we can create\nand eat a protein food\nwith a newly issued\npopulation.\nThis is called Kinbun. It’s a\nbrand name.\nWe are serving food now.',330,58,23,{weight:600,color:'#f2f2f2',family:latin,lead:1.28,width:300});words(p,'Where do they do that?',330,352,23,{weight:600,color:'#e9dc3a',family:latin,width:290})
  box(p,320,24,2,330,'#77787c')})
 inCell(p,'lobby',(w,h)=>{box(p,0,0,w,h,'#fafafa');diagonals(p,w,h*.62,1.6);stencil(p,'BEST PRACTICES',40,262,58,w-80);words(p,'ベストプラクティス',w/2,312,30,{weight:700,align:'center',color:'#26262a'})})
 inCell(p,'letters',w=>{const n=stencilWidth(p,'BEST PRACTICES',100);p.save();p.scale(w/n*.985,1);stencil(p,'BEST PRACTICES',4,86,100);p.restore();words(p,'ベストプラクティス',w/2,160,46,{weight:700,align:'center',color:'#1b1a20'})
  const c=['#e2552d','#e8772e','#e9a52f','#77797f','#5a5d64','#3f6fb4','#2f9a57','#c9242f'];for(const s of [0,1])c.forEach((k,i)=>{const x=(s?w-168:8)+i*20;poly(p,[[x,122],[x+12,122],[x+12,164],[x,164-(i%3)*4]],k)})})
 inCell(p,'touch',(w,h)=>{box(p,0,0,w,h,'#f6f8fb');diagonals(p,w,h*.42,1)
  const g=p.createLinearGradient(0,h*.33,0,h*.7);g.addColorStop(0,'#d7dbe6');g.addColorStop(.45,'#c6cfdb');g.addColorStop(1,'#eef2f6');p.fillStyle=g;p.fillRect(0,h*.34,w,h*.36)
  // 画面内の案内絵。放射する帯、円柱、両側のパネルの色だけ。
  for(let i=0;i<9;i++){poly(p,[[200,h*.36],[i*50-6,h*.34],[i*50+16,h*.34]],['#7a3b9b','#ddd23b','#fff','#e2348f','#fff','#2f9a57','#fff','#2a3b9c','#7a3b9b'][i])}
  ;[0,1,1,2].forEach((k,i)=>poly(p,[[6+i*30,h*.45+i*5],[30+i*30,h*.45+i*5],[30+i*30,h*.6-i*7],[6+i*30,h*.585-i*7]],themes[k][3]));[3,3,4,4].forEach((k,i)=>poly(p,[[280+i*30,h*.465-i*5],[304+i*30,h*.465-i*5],[304+i*30,h*.575+i*8],[280+i*30,h*.56+i*8]],themes[k][3]));box(p,184,h*.37,34,h*.23,'#f4f4f4')
  words(p,'ベストプラクティス',w-24,h*.275,31,{weight:500,color:'#df8a2b',align:'right'});words(p,'画面にタッチしてご覧ください',w-20,h*.312,16,{weight:700,color:'#2b2b30',align:'right'})
  for(const [i,[x,y,r]]of [[70,150,48],[262,60,42],[118,360,58],[212,430,72],[176,540,66],[330,392,46],[330,610,46],[96,655,44]].entries()){p.fillStyle='#fff';p.beginPath();p.arc(x,y,r+3,0,7);p.fill();p.fillStyle=['#8f9a90','#73879b','#9b7b66','#6c6a64','#8a8d8f','#a08a80','#d5d8dc','#9ba0a4'][i];p.beginPath();p.arc(x,y,r,0,7);p.fill()}
  p.fillStyle='#df8a2b';p.beginPath();p.arc(352,h*.488,27,0,7);p.fill();for(const d of [-8,0,8])box(p,340,h*.488+d-1.5,24,3,'#fff')
  stencil(p,'BEST PRACTICES',w-184,h*.955,18,170);p.strokeStyle='#444';p.lineWidth=1.5;p.beginPath();p.roundRect(18,h*.945,78,22,11);p.stroke();words(p,'ENGLISH',57,h*.968,14,{weight:600,align:'center',family:latin})})
 inCell(p,'stand',(w,h)=>{box(p,0,0,w,h,'#fbfbf8');words(p,'自由にご見学ください\nPlease feel free to look around.',w/2,40,24,{weight:700,align:'center',lead:1.2,color:'#26402f',width:330});words(p,'世界の課題の解決のための取り組みを学ぼう',w/2,104,17,{weight:600,align:'center',color:'#333',width:350})
  stencil(p,'BEST PRACTICES',22,160,46,w-44);words(p,'ベストプラクティス',w/2,194,25,{weight:700,align:'center'});for(let i=0;i<7;i++){const c=themes[i][3];p.save();p.translate(72+i*42,262);p.rotate(-.62);box(p,-30,-8,60,15,c);p.restore()}})
 inCell(p,'area',(w,h)=>{box(p,0,0,w,h,'#fafafa');stencil(p,'BEST PRACTICES',22,62,46,w-44);words(p,'Exhibition Area',w/2,112,38,{weight:700,align:'center',family:latin});words(p,'ベストプラクティス展示',w/2,154,29,{weight:700,align:'center',width:350});for(let i=0;i<9;i++){const x=34+i*38,c=themes[i%8][3];poly(p,[[x+18,178],[x+28,178],[x+12,203],[x+28,228],[x+18,228],[x,203]],c)}})
 inCell(p,'hint',(w,h)=>{box(p,0,0,w,h,'#f7f5ee');words(p,'画面をタッチして操作してください\nプロジェクトの詳細を確認できます',88,30,20,{weight:700,lead:1.2,color:'#222',width:300});words(p,'Please touch the screen to check the details of the project.',88,72,12,{color:'#333',family:latin,width:298});p.strokeStyle='#222';p.lineWidth=3;p.beginPath();p.moveTo(30,24);p.lineTo(52,46);p.lineTo(46,68);p.moveTo(52,46);p.lineTo(70,52);p.stroke()})
 // 出展台の画面。読めた題字と旗・山影の大きな面だけを残した静止表現。
 inCell(p,'arrow',(w,h)=>{box(p,0,0,w,h,'#f7f6f3');words(p,'‹',10,112,120,{weight:500,color:'#26262a',family:latin});stencil(p,'BEST',62,66,62,150);stencil(p,'PRACTICES',62,122,58,318);words(p,'ベストプラクティス',62,154,22,{weight:700,color:'#26262a'})})
 inCell(p,'numbers',(w,h)=>{box(p,0,0,w,h,'#f0efeb');for(const [i,x]of [58,160].entries())for(let j=0;j<7;j++)words(p,String(i+1),x,54+j*49,30,{weight:500,color:'#5a5d62',family:latin})})
 inCell(p,'plate',(w,h)=>{box(p,0,0,w,h,'#c9c8c2');words(p,'THEAR',62,23,20,{weight:500,color:'#333',family:latin});for(let i=0;i<16;i++)box(p,140+(i%4)*4.4,6+(i>>2)*4.4,3,3,'#333')})
 inCell(p,'card',(w,h)=>{box(p,0,0,w,h,'#fbfbfb');box(p,0,34,w,28,'#7fb53a');words(p,'L03\nベストプラクティス',w/2,54,17,{weight:700,align:'center',color:'#222',lead:1.75,width:160});poly(p,[[w,0],[w,130],[w-26,60],[w-60,0]],'#c9242f');poly(p,[[0,h],[60,h],[20,h-34],[0,h-90]],'#1f69ba')})
 inCell(p,'stamp',(w,h)=>{box(p,0,0,w,h,'#1d3557');words(p,'Get\nthe STAMP\nby NFC !',w/2,40,24,{weight:800,color:'#fff',align:'center',family:latin});box(p,58,110,64,64,'#fff')})
}
