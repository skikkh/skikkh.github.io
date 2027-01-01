// L08 の掲示。来場写真で文言を読めたものだけを描き直す。書体は近いものへの置き換え。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'

const W=1024,H=1536,pale='#e4e3dd',grey='#8b8c91'
const latin='"Gill Sans","Gill Sans MT","Gill Sans Nova",Optima,"Hiragino Sans","Noto Sans JP",sans-serif'
const kana='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
// 体験記の本文と10月11日の掲示の写真を突き合わせた全11項目。
export const rituals=[
  ['RESET','Take a shower and reset yourself.','シャワーを浴びて身体を清める。'],
  ['REMIND','Smell the scent and remind yourself.','香りを通じて記憶の旅に出る。'],
  ['SAUNA I','Feel the nature in the sauna.','自然の循環を観察する。'],
  ['COLD BATH I','Cool down with the sea.','海を想う。'],
  ['SOUND BATH I','Don’t think...Feel.','音を浴び、身を委ね、宙へ。'],
  ['REMEMBER','Breathe together, Re-member again.','共鳴する呼吸。'],
  ['SAUNA II','Reborn.','生まれ変わる。'],
  ['COLD BATH II','Cool down under the rain.','雨を想う。'],
  ['BLOSSOM','Bless life.','命を祝福する。'],
  ['SOUND BATH II','Get your senses back.','元の気に戻る。'],
  ['RECONNECT','Oneness - Be one with everything.','地球共感覚。自分とつながり、人とつながり、地球とつながる。']
]
// 図版の中の位置 [左,上,幅,高さ]。
export const areas={board:[0,0,720,1040],shop:[0,1050,1000,200],supporters:[0,1260,420,270],stamp:[430,1260,330,270],title:[730,0,290,150],maker:[730,170,200,44]}
export const coords=name=>{const [x,y,w,h]=areas[name],l=(x+1)/W,r=(x+w-1)/W,t=1-(y+1)/H,b=1-(y+h-1)/H;return [[l,b],[r,b],[r,t],[l,t]]}

function wedges(c,x,y,r,n,half,inner,{outline=false,point=false,turn=0}={}){
  for(let i=0;i<n;i++){
    const m=-Math.PI/2+i/n*Math.PI*2+turn
    c.beginPath()
    if(point){c.moveTo(x+Math.cos(m)*inner,y+Math.sin(m)*inner);c.arc(x,y,r,m-half,m+half)}
    else{c.arc(x,y,r,m-half,m+half);c.arc(x,y,inner,m+half*.55,m-half*.55,true)}
    c.closePath();outline?c.stroke():c.fill()
  }
}
function icon(c,i,x,y){
  const fan=(X,o)=>wedges(c,X,y,21,10,.2,9,o)
  if(i===0){for(const [a,b] of [[0,-15],[-9,-4],[9,-4],[-16,9],[0,8],[16,9]]){c.beginPath();c.moveTo(x+a,y+b-6);c.lineTo(x+a+4,y+b+4);c.lineTo(x+a-4,y+b+4);c.closePath();c.fill()}}
  else if(i===1){c.beginPath();for(const [k,p] of [[-4,-21],[8,-13],[-5,-4],[9,4],[0,21],[-4,8],[-9,3],[1,-3],[-9,-12]].entries())k?c.lineTo(x+p[0],y+p[1]):c.moveTo(x+p[0],y+p[1]);c.closePath();c.fill()}
  else if(i===2||i===10)fan(x)
  else if(i===3)wedges(c,x,y,21,6,.3,6,{turn:.52})
  else if(i===4||i===9){fan(x+(i===4?-9:9));c.lineWidth=1;fan(x+(i===4?17:-17),{outline:true})}
  else if(i===5)for(let k=0;k<6;k++){const a=k*Math.PI/3;c.beginPath();for(const [j,q] of [[21,a-.25],[21,a+.2],[10,a+.42]].entries())j?c.lineTo(x+Math.cos(q[1])*q[0],y+Math.sin(q[1])*q[0]):c.moveTo(x+Math.cos(q[1])*q[0],y+Math.sin(q[1])*q[0]);c.closePath();c.fill()}
  else if(i===6)wedges(c,x,y,21,10,.27,11)
  else if(i===7)wedges(c,x,y,21,6,.22,5)
  else wedges(c,x,y,21,10,.13,1,{point:true})
}
function draw(c){
  const text=(s,x,y,size,{color=pale,font=latin,weight=300,align='left',space=0,max}={})=>{c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';if('letterSpacing' in c)c.letterSpacing=space+'px';max?c.fillText(s,x,y,max):c.fillText(s,x,y)}
  c.fillStyle='#ffffff';c.fillRect(0,0,W,H)
  // 儀式の一覧。
  c.fillStyle=grey;c.fillRect(...areas.board)
  text('EXPERIMENTAL',360,92,44,{align:'center',space:3});text('SAUNA RITUAL',360,144,44,{align:'center',space:3})
  text('Experimental sauna rituals that combine traditional sauna experiences with innovative storytelling elements.',360,186,15,{align:'center',weight:400,max:620})
  text('伝統的なサウナ体験にストーリー性のある革新的な要素を組み合わせた実験的なサウナリチュアル。',360,208,13,{align:'center',font:kana,weight:400,max:620})
  rituals.forEach(([name,en,ja],i)=>{
    const y=268+i*67;c.fillStyle=c.strokeStyle=pale;icon(c,i,122,y)
    text(String(i+1),198,y+9,27,{align:'center'});text(name,228,y+9,27,{space:1.5});text(en,452,y-3,14.5,{weight:400,max:250});text(ja,452,y+16,13,{font:kana,weight:400,max:250})
  })
  c.fillStyle=pale;wedges(c,360,1000,14,10,.2,6);text('TAIYO TSUBOMI',360,1026,8,{align:'center',weight:400})
  // 売り場の見出し。
  c.fillStyle=grey;c.fillRect(...areas.shop);text('OFFICIAL SHOP',500,1176,82,{align:'center',space:6,color:'#f0f0ec'})
  // 協力の札は判読できた名称だけ。下段の小さな行は未収録。
  c.fillStyle='#f6f6f3';c.fillRect(...areas.supporters);c.fillStyle=grey;c.fillRect(0,1260,420,44)
  c.fillStyle=pale;wedges(c,140,1282,11,10,.2,5);text('TAIYO TSUBOMI',160,1282,15,{weight:400,space:1});text('EXPERIMENTAL SAUNA RITUAL',160,1294,8,{weight:400})
  text('supported by',210,1322,12,{align:'center',weight:400,color:'#77787c'})
  text('MakMax',210,1366,36,{align:'center',weight:700,color:'#20447c'});text('TAIYO KOGYO CORP.',210,1386,14,{align:'center',weight:400,color:'#33353a'})
  text('Otsuka',210,1428,27,{align:'center',weight:400,color:'#2f6bab'});c.fillStyle='#c5281f';c.fillRect(70,1450,54,30)
  text('HARVIA',97,1470,11,{align:'center',weight:700,color:'#ffffff'});text('新日本ウエックス株式会社',262,1472,17,{align:'center',font:kana,weight:600,color:'#33353a'})
  // 押印台の札。絵柄のある下半分は再現しない。
  const [x,y,w,h]=areas.stamp;c.fillStyle='#fbfbf8';c.fillRect(x,y,w,h);c.fillStyle='#5f9136';c.fillRect(x+22,y+20,w-44,48);c.strokeStyle='#222';c.lineWidth=3;c.strokeRect(x+22,y+20,w-44,150)
  text('L08',x+w/2,y+57,36,{align:'center',weight:700,color:'#fff'});text('万博サウナ「太陽のつぼみ」',x+w/2,y+110,22,{align:'center',font:kana,weight:700,color:'#1d1d1f',max:270});text('EXPO SAUNA “TAIYO’s TSUBOMI”',x+w/2,y+146,16,{align:'center',weight:600,color:'#1d1d1f',max:270})
  c.fillStyle='#4d4f55';c.fillRect(...areas.title);text('TAIYO TSUBOMI',875,80,32,{align:'center',space:2});text('EXPERIMENTAL SAUNA RITUAL',875,106,15,{align:'center',weight:400})
  c.fillStyle='#6f6d69';c.fillRect(...areas.maker);text('HARVIA',830,203,31,{align:'center',weight:700,color:'#e8e6e0'})
}
export function printed(){
  if(typeof document==='undefined'){const t=new T.DataTexture(new Uint8Array([139,140,145,255]),1,1);t.needsUpdate=true;return t}
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
  draw(pen(canvas.getContext('2d'),letters))
  const t=new T.CanvasTexture(canvas);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
  fixedPrint(t)
  return t
}
