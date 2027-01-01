// P30の文字・掲示・画面。写真は貼らず、読めた文言と図形を描画時に組む。各面は最初に近づいた時だけ描く。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {decades,rings,creed,thanks,partners,panels,poster,sdg,agencies,land} from './hall-p30-text.js'
const JP='"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif'
const EN='"Noto Sans","Helvetica Neue",Arial,"Noto Sans JP","Hiragino Sans",sans-serif'
const SERIF='"Times New Roman",Times,serif'
const tau=2*Math.PI,half1=Math.PI/2
export const blue='#1f87c4'
// 名前: [幅, 高さ, 描画]。座標は設計寸法。携帯では半分の解像度にする。
const sheets={relief:[1280,1024,relief],timeline:[2560,1372,timeline],floor:[1536,1536,floorPlan],signs:[2048,1536,signs],exhibit:[2880,1800,exhibit],screens:[1024,1024,screens],land:[512,256,earth]}
export function printSet(mobile){
 const list=new Map(),queue=[]
 for(const [name,[w,h,draw]] of Object.entries(sheets)){
  const k=mobile&&name!=='land'?.5:1
  // 手前の展示から順に描く。準備前の面は画像を空にして先送りする。
  const tex=new T.CanvasTexture()
  tex.flipY=false;tex.anisotropy=mobile?4:8;tex.version=0
  if(name==='land')tex.wrapS=T.RepeatWrapping
  list.set(name,tex)
  queue.push([name,()=>{
   const c=document.createElement('canvas')
   c.width=w*k;c.height=h*k
   const ctx=pen(c.getContext('2d'),letters)
   ctx.scale(k,k);draw(ctx,w,h);tex.image=c;tex.needsUpdate=true
  }])
 }
 return {
  map:name=>list.get(name),
  size:name=>sheets[name].slice(0,2),
  // 1フレーム1枚ずつ描く。近い部屋の面を優先する。
  next(first){
   if(!queue.length)return false
   let i=queue.findIndex(([name])=>first.includes(name));if(i<0)i=0
   queue.splice(i,1)[0][1]();return true
  },
  dispose(){queue.length=0;for(const t of list.values()){t.dispose();if(t.image)t.image.width=t.image.height=1}list.clear()}
 }
}
function text(c,value,x,y,size,{fill,font=EN,weight=400,align='left',width=0,style=''}={}){
 if(fill)c.fillStyle=fill
 c.font=`${style} ${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='alphabetic'
 if(!width){c.fillText(value,x,y);return}
 const k=Math.min(1.25,width/Math.max(1,c.measureText(value).width))
 c.save();c.translate(x,y);c.scale(k,1);c.fillText(value,0,0);c.restore()
}
// 幅いっぱいまで伸ばして揃える。大きい文字壁の各行に使う。
function fit(c,value,x,y,w,h,font=EN){
 c.save();c.font=`700 100px ${font}`;c.textAlign='left';c.textBaseline='alphabetic'
 const m=c.measureText(value);c.translate(x,y);c.scale(w/m.width,h/72);c.fillText(value,0,0);c.restore()
}
function wrap(c,value,x,y,w,size,lead,opt={}){
 c.font=`${opt.style||''} ${opt.weight||400} ${size}px ${opt.font||EN}`
 const words=/[ぁ-ん一-龠]/.test(value)?value.match(/[A-Za-z0-9,.’“”:&-]+|./gu):value.split(/(?<= )/)
 let line=''
 for(const word of words){
  if(line&&c.measureText(line+word).width>w){text(c,line.trimEnd(),x,y,size,opt);y+=lead;line=word.trimStart()}else line+=word
 }
 if(line){text(c,line,x,y,size,opt);y+=lead}
 return y
}
const plate=(c,fill,x,y,w,h,r=0)=>{c.fillStyle=fill;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
// 方位図法の世界地図・経緯線・左右の枝。北極が中心、南緯60度まで。
export function emblem(c,x,y,R,color,line=1){
 c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=color
 const at=(lon,lat)=>{const r=(90-lat)/150*R,a=lon*Math.PI/180;return [r*Math.sin(a),r*Math.cos(a)]}
 for(const row of land){
  c.beginPath()
  for(let i=0;i<row.length;i+=2)c.lineTo(...at(row[i],row[i+1]))
  c.closePath();c.fill()
 }
 c.lineWidth=R*.024*line
 for(let i=1;i<=5;i++){c.beginPath();c.arc(0,0,R*i/5,0,tau);c.stroke()}
 for(let i=0;i<8;i++){const a=i*tau/8;c.beginPath();c.moveTo(.08*R*Math.cos(a),.08*R*Math.sin(a));c.lineTo(R*Math.cos(a),R*Math.sin(a));c.stroke()}
 for(const s of [-1,1]){
  c.lineWidth=R*.035;c.beginPath()
  for(let i=0;i<=24;i++){const t=-.16+i*.107,r=R*(1.24+.02*Math.sin(t));c.lineTo(s*r*Math.sin(t),r*Math.cos(t))}
  c.stroke()
  for(let i=0;i<13;i++)for(const e of [-1,1]){
   const t=.24+i*.172,r=R*(1.25+e*.075)
   c.save();c.translate(s*r*Math.sin(t),r*Math.cos(t));c.rotate(-s*(t-Math.PI/2)*1+s*e*-.42+(s<0?Math.PI:0))
   c.beginPath();c.ellipse(0,0,R*.135,R*.043,0,0,tau);c.fill();c.restore()
  }
 }
 c.restore()
}
// 円の中の鳩と上辺の葉。会期の投影・掲示に共通する標章の輪郭。
function dove(c,x,y,R,color,ground,accent){
 c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=R*.07
 c.beginPath();c.arc(0,0,R,0,tau);c.stroke()
 c.fillStyle=color
 c.beginPath();c.moveTo(-.74*R,-.1*R);c.bezierCurveTo(-.72*R,.5*R,-.32*R,.72*R,.06*R,.7*R)
 c.bezierCurveTo(.5*R,.68*R,.66*R,.3*R,.62*R,-.02*R);c.lineTo(.84*R,-.08*R);c.lineTo(.6*R,-.2*R)
 c.bezierCurveTo(.5*R,-.32*R,.3*R,-.26*R,.27*R,-.06*R);c.bezierCurveTo(.2*R,.16*R,-.12*R,.12*R,-.2*R,-.12*R)
 c.bezierCurveTo(-.24*R,-.3*R,-.34*R,-.42*R,-.46*R,-.5*R);c.bezierCurveTo(-.44*R,-.32*R,-.5*R,-.16*R,-.74*R,-.1*R);c.fill()
 for(let i=0;i<9;i++){
  const a=-Math.PI*(.18+i*.08);c.fillStyle=accent?sdg[i*2%17]:color
  c.beginPath();c.ellipse(.8*R*Math.cos(a),.8*R*Math.sin(a),.1*R,.036*R,a+Math.PI/2,0,tau);c.fill()
 }
 c.restore()
}
function logo(c,x,y,h,color,{accent=false,ja=false}={}){
 dove(c,x+h/2,y+h/2,h*.47,color,null,accent)
 const u=x+h*1.13
 if(ja)text(c,'国連パビリオン',u,y+h*.15,h*.16,{fill:color,font:JP,weight:600,width:h*1.42})
 text(c,'UN PAVILION',u,y+h*.42,h*.28,{fill:color,weight:700,width:h*1.72})
 text(c,'EXPO 2025 | OSAKA | KANSAI',u,y+h*.59,h*.12,{fill:color,weight:600,width:h*1.72})
 c.fillStyle=color;c.fillRect(u,y+h*.65,h*1.72,h*.014)
 text(c,'United for a Better Future',u,y+h*.82,h*.15,{fill:color,style:'italic',width:h*1.72})
}
function sdgRing(c,x,y,r,R,gap=.035){
 for(let i=0;i<17;i++){
  c.fillStyle=sdg[i];c.beginPath()
  const a=-Math.PI/2+i*tau/17+gap,b=-Math.PI/2+(i+1)*tau/17-gap
  c.arc(x,y,R,a,b);c.arc(x,y,r,b,a,true);c.closePath();c.fill()
 }
}
// 赤が文字の高さ、緑が生成り色の立体文字、青が円い窪みの範囲。
function relief(c,W,H){
 c.fillStyle='#000';c.fillRect(0,0,W,H)
 // 円は壁の中央やや右。左右の大きい行は、円の縁までの幅に合わせて字を組む。
 const cx=648,cy=318,rx=392,ry=492,edge=y=>rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2))
 c.fillStyle='#f00'
 // 左上の3行はアラビア語。鮮明に読めないため字を作らず空けておく。
 let y=150
 for(const [s,k] of creed.left){const h=k*62;y+=h+9;fit(c,s,22,y,cx-34-22-edge(y-h/2),h)}
 y=62
 for(const [i,[s,k]] of creed.right.entries()){
  const h=k*50;y+=h+7
  const x=cx+34+edge(y-h/2);fit(c,s,x,y,W-20-x,h,i<3?JP:EN)
 }
 // 円の内側だけを小文字で満たす。
 c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.clip()
 c.fillStyle='#d00';c.font='600 25px '+EN;c.textAlign='left'
 const run=creed.run.repeat(3)
 for(let i=0,k=0;i<29;i++){c.fillText(run.slice(k,k+92),cx-rx,26+i*28);k=(k+61)%creed.run.length}
 c.restore()
 c.fillStyle='#f00';fit(c,creed.last,22,884,W-44,46,JP)
 c.fillStyle='#ff0'
 fit(c,'GIFTSHOP',22,950,112,23);fit(c,'ギフトショップ',22,984,112,22,JP)
 fit(c,'EXHIBITION',W-162,950,140,25);fit(c,'展示',W-70,988,48,25,JP)
 for(let i=0;i<26;i++){c.beginPath();c.arc(204+i*32,944,5,0,tau);c.fill()}
}
// 1列は512×686（実物の幅と高さの比）。最も古い列だけ幅が2列分ある。
export const decadeCell=i=>[(i%5)*512,Math.floor(i/5)*686,i===8?1024:512,686]
function timeline(c,W,H){
 c.fillStyle='#02040a';c.fillRect(0,0,W,H)
 const pale='#efe9d2',tight=(value,x,y,size,opt,room)=>{c.font=`${opt.weight||400} ${size}px ${opt.font||EN}`;text(c,value,x,y,size,c.measureText(value).width>room?{...opt,width:room}:opt)}
 for(const [i,[title,events,years,people,members]] of decades.entries()){
  const [X,Y,w,h]=decadeCell(i),wide=w>512
  c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();c.translate(X,Y)
  c.strokeStyle='#2a2e37';c.lineWidth=2;c.strokeRect(1,1,w-2,h-2)
  text(c,title,wide?26:33,54,35,{fill:pale,weight:800})
  const lines=events.reduce((n,[,ja,en])=>n+ja.split('|').length*18+en.split('|').length*15,0),gap=Math.min(34,(296-lines)/(events.length-1))
  let y=94
  for(const [year,ja,en] of events){
   for(const [k,v] of year.split('|').entries())text(c,v,88,y+k*21,21,{fill:pale,weight:800,align:'right'})
   text(c,'›',95,y,22,{fill:pale,weight:700})
   for(const v of ja.split('|')){tight(v,113,y,15.5,{fill:pale,font:JP,weight:600},w-133);y+=18}
   for(const v of en.split('|')){tight(v.replace('§','|'),113,y-2,13.2,{fill:pale},w-133);y+=15}
   y+=gap
  }
  const x0=wide?102:110,x1=wide?540:470
  if(years){
   const two=years[0].length,mid=two?(x0+x1)/2:x0+12
   text(c,'•',x0-16,406,15,{fill:pale});text(c,'国連諸機関の設立年',x0,406,14,{fill:pale,font:JP,weight:600});text(c,'Founding Years of UN Entities',x0,421,12,{fill:pale})
   c.fillStyle=pale;c.fillRect(x0,430,x1-x0,1.8);c.fillRect(x0,522,x1-x0,1.8)
   const row=k=>447+k*17,dots=(a,b,y)=>{if(b-a<6)return;c.fillStyle='#8f8b7c';for(let u=a+3;u<b-2;u+=4)c.fillRect(u,y-3,1.6,1.6)}
   const agency=(en,ja,ink)=>{c.font=`400 11px ${EN}`;const a=c.measureText(en).width;c.font=`400 10px ${JP}`;return [a,c.measureText(ja).width]}
   for(const [k,[ja,en,n]] of years[0].entries()){
    const y=row(k),[a,b]=agency(en,ja),e=mid-46,room=e-a-6-x0;text(c,n,mid-12,y,12.5,{fill:'#eda52e',weight:700,align:'right'});text(c,en,e,y,11,{fill:pale,align:'right'});tight(ja,x0,y,10,{fill:pale,font:JP},room);dots(x0+Math.min(b,room),e-a,y)
   }
   for(const [k,[n,en,ja]] of years[1].entries()){
    const y=row(k),[a,b]=agency(en,ja),e=mid+46,room=x1-e-a-6;text(c,n,mid+12,y,12.5,{fill:'#eda52e',weight:700});text(c,en,e,y,11,{fill:pale});tight(ja,b>room?e+a+6:x1-b,y,10,{fill:pale,font:JP},room);dots(e+a,x1-Math.min(b,room),y)
   }
   c.strokeStyle='#5ea8c4';c.lineWidth=2
   for(let k=0;k<8;k++){c.beginPath();c.moveTo(mid-5,436+k*10.5);c.lineTo(mid,442+k*10.5);c.lineTo(mid+5,436+k*10.5);c.stroke()}
  }
  text(c,'•',x0-16,552,15,{fill:pale});text(c,'世界の人口',x0,552,14.5,{fill:pale,font:JP,weight:600});text(c,'World Population',x0,567,12.5,{fill:pale})
  text(c,people,x0,597,29,{fill:pale,weight:500,width:184})
  const g=c.createLinearGradient(x0,0,x0+184,0)
  for(const [t,k] of [[0,'#f0b23a'],[.13,'#f0b23a'],[.17,'#7ea6e6'],[.72,'#86aee0'],[.77,'#7fd08c'],[.9,'#b8dd58'],[1,'#e6dc4c']])g.addColorStop(t,k)
  plate(c,g,x0,607,184,11,5.5)
  const mark=[['アフリカ','Africa','#f0b23a'],['アジア・オセアニア','Asia & Oceania','#7ea6e6'],['ヨーロッパ','Europe','#7fd08c'],['中南米','Latin America & Caribbean','#e6dc4c'],['北米','Northern America','#f0b23a']]
  for(const [k,[ja,en,tone]] of mark.entries()){
   const u=x0+[0,54,146,0,128][k],v=636+(k>2?26:0)
   c.fillStyle=tone;c.fillRect(u,v-9,3,20);text(c,ja,u+7,v,9.4,{fill:pale,font:JP});text(c,en,u+7,v+10.5,8.6,{fill:pale})
  }
  const u=wide?470:402,v=602
  c.strokeStyle=pale;c.lineWidth=2.6
  c.beginPath();c.arc(u,v,57,Math.PI*.95,Math.PI*.05);c.stroke();c.beginPath();c.arc(u,v,57,Math.PI*.27,Math.PI*.73);c.stroke()
  text(c,String(members),u,v+8,36,{fill:'#f1ac31',weight:700,align:'center'})
  text(c,'国連加盟国の数',u,v+28,14,{fill:pale,font:JP,weight:600,align:'center'});text(c,'Number of UN Member States',u,v+42,10.5,{fill:pale,align:'center'})
  c.restore()
 }
}
// 床の環。画像の上が奥、左が左側の壁。文字は外から中心を見て読める向き。
function floorPlan(c,W){
 const ink='#2467b8',R=W/2
 c.fillStyle='#dcdee2';c.fillRect(0,0,W,W)
 c.translate(R,R)
 emblem(c,0,8,R*.158,ink,.8)
 const radii=[.262,.405,.56,.715,.868,.965]
 c.strokeStyle=c.fillStyle=ink
 c.lineWidth=R*.012;c.beginPath();c.arc(0,0,R*radii[0],0,tau);c.stroke()
 for(const [i,row] of rings.entries()){
  const outer=i===4,r=R*radii[i+1],size=R*(outer?.05:.047-.003*i)
  const spans=[]
  for(const [k,[angle,name,ja]] of row.entries()){
   const mid=Math.PI+angle*Math.PI/180,near=[-1,1].map(s=>{const o=row[(k+s+row.length)%row.length][0];return ((s*(o-angle)+720)%360||360)*Math.PI/180})
   spans.push([mid,arc(c,name,r,mid,size,800,EN)])
   if(ja)arc(c,ja,r-R*.052,mid,R*.024,500,JP,Math.min(...near)*.96)
  }
  spans.sort((a,b)=>a[0]-b[0])
  c.lineWidth=R*(outer?.012:.0065)
  for(let k=0;k<spans.length;k++){
   const [m,s]=spans[k],[n,e]=spans[(k+1)%spans.length]
   const from=m+s/2+.025,to=(k+1<spans.length?n:n+tau)-e/2-.025
   if(to>from){c.beginPath();c.arc(0,0,r+size*.12,from,to);c.stroke()}
  }
 }
 c.strokeStyle='#c6c9ce';c.lineWidth=1.5
 for(const t of [-.34,.34]){c.beginPath();c.moveTo(t*W,-R);c.lineTo(t*W,R);c.stroke();c.beginPath();c.moveTo(-R,t*W);c.lineTo(R,t*W);c.stroke()}
}
function arc(c,value,r,mid,size,weight,font,most=9){
 c.font=`${weight} ${size}px ${font}`;c.textAlign='center';c.textBaseline='middle'
 const glyphs=[...value],bare=glyphs.map(g=>c.measureText(g).width),k=Math.min(1,most*r/bare.reduce((a,b)=>a+b,0)),w=bare.map(v=>v*k),all=w.reduce((a,b)=>a+b,0)/r
 let t=mid-all/2
 for(const [i,g] of glyphs.entries()){
  const a=t+w[i]/r/2;t+=w[i]/r
  c.save();c.rotate(a+Math.PI/2);c.translate(0,-r);c.scale(k,1);c.fillText(g,0,0);c.restore()
 }
 return all
}
export const cells={
 header:[0,0,1280,430],pillar:[1290,0,300,960],banner:[0,440,1280,520],counter:[0,970,900,330],door:[910,970,560,150],lamp:[1600,0,440,440],
 goal:[1600,450,440,440],bell:[1600,900,220,300],bubbleA:[1290,1130,300,200],bubbleB:[1600,1210,300,200],award:[910,1130,370,370],gacha:[0,1310,440,150],exit:[450,1310,120,70],
 books:[450,1390,440,100],goods:[1290,1340,300,180],tiles:[1600,1420,430,104],safety:[1830,900,100,140],wifi:[1940,900,100,100],icoca:[1830,1050,100,70],es:[1940,1010,100,60],zeros:[1830,1130,90,70],people:[1930,1080,110,60]
}
function signs(c,W,H){
 c.fillStyle='#fff';c.fillRect(0,0,W,H)
 const cell=(name,draw)=>{const [x,y,w,h]=cells[name];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()}
 const cream='#f3dccb'
 cell('header',(w,h)=>{
  plate(c,blue,0,0,w,h)
  for(const [dx,k] of [[5,'#14639a'],[0,cream]]){text(c,'8 Decades of Impact',100+dx,258+dx,90,{fill:k,weight:800,width:845});text(c,'国連創設80年の歩み',100+dx,356+dx,66,{fill:k,font:JP,weight:700,width:600})}
 })
 cell('pillar',(w,h)=>{
  plate(c,blue,0,0,w,h);emblem(c,w/2,92,52,'#bfe2f2',.8)
  let y=196
  for(const [s,k,b] of thanks){const jp=/[ぁ-ん]/.test(s);text(c,s,w/2,y,19*k,{fill:'#d9ecf4',font:jp?JP:SERIF,weight:b?700:500,align:'center',width:s?Math.min(268,s.length*(jp?16:8.6)*k):0});y+=30*Math.max(.8,k)}
 })
 cell('banner',(w,h)=>{
  // 5枚の吊り布。左の1〜2枚に館名、右の3枚に特別展の題。
  plate(c,'#f1f0ec',0,0,w,h)
  const navy='#1d5f96'
  logo(c,58,188,120,navy,{accent:true,ja:true});text(c,'人類は団結したとき最も強くなる。',60,340,20,{fill:'#9aa8b4',font:JP,width:390})
  dove(c,640,360,54,'#b9cddb');dove(c,1130,140,92,'#2e78ad',null,true)
  text(c,'2025',760,130,58,{fill:navy,weight:600});text(c,'May-October',760,172,36,{fill:navy,weight:600})
  text(c,'SPECIAL',610,268,108,{fill:navy,weight:800,width:470});text(c,'EXHIBITIONS',762,340,66,{fill:navy,weight:700,width:430})
  for(let i=1;i<5;i++){c.fillStyle='#141619';c.fillRect(i*w/5-6,0,12,h)}
 })
 cell('counter',(w,h)=>{
  plate(c,'#2b93cd',0,0,w,h)
  c.font='600 13px '+EN
  const lines=creed.run.repeat(4)
  for(const [word,y,k] of [['UNITED',150,150],['NATIONS',306,150]]){
   const mask=document.createElement('canvas');mask.width=w;mask.height=k
   const m=mask.getContext('2d')
   m.fillStyle='#d9eef8';m.font='800 170px '+EN;m.textBaseline='alphabetic'
   const wide=m.measureText(word).width;m.save();m.translate(24,k-8);m.scale((w-48)/wide,.98);m.fillText(word,0,0);m.restore()
   m.globalCompositeOperation='source-in';m.fillStyle='rgba(152,206,232,.62)';m.fillRect(0,0,w,k)
   m.globalCompositeOperation='source-atop';m.fillStyle='#f4fbff';m.font='600 13px '+EN
   for(let i=0;i<10;i++)m.fillText(lines.slice(i*47,i*47+150),4,14+i*15)
   c.drawImage(mask,0,y-k);mask.width=mask.height=1
  }
 })
 cell('door',(w,h)=>{plate(c,'#d3d6db',0,0,w,h);text(c,'国連と私たちの暮らし',w/2,68,52,{fill:'#8d9299',font:JP,weight:700,align:'center'});text(c,'UNITED NATIONS IN YOUR LIFE',w/2,122,33,{fill:'#8d9299',weight:800,align:'center'})})
 cell('lamp',(w,h)=>{
  // 公式映像10.5秒の静止場面。淡い花弁の羽根の上に白い鳩が重なる。
  plate(c,'#0a63cf',0,0,w,h)
  const g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);g.addColorStop(0,'#35c4f5');g.addColorStop(.62,'#1aa2ee');g.addColorStop(1,'#0b55c4');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(const [r,a,o] of [[205,'#64d8ff',8],[192,'#2d8df0',3],[182,'#59cbff',6],[168,'#3fa4f2',3],[158,'#56c4fb',4]]){c.strokeStyle=a;c.lineWidth=o;c.beginPath();c.arc(w/2,h/2,r,0,tau);c.stroke()}
  for(let i=0;i<9;i++){const a=i*tau/9+.2;c.fillStyle=i%2?'#6fd6f8':'#49b9f3';c.beginPath();c.moveTo(w/2,h/2);c.arc(w/2,h/2,i%2?138:122,a,a+.46);c.lineTo(w/2,h/2);c.fill()}
  dove(c,w/2,h/2,112,'#ffffff')
 })
 cell('goal',(w,h)=>{plate(c,'#ffffff',0,0,w,h);sdgRing(c,w/2,h/2,102,214)})
 cell('bell',(w,h)=>{
  plate(c,'#f5f3ea',0,0,w,h);text(c,'国連平和の鐘',w/2,36,24,{fill:'#242a30',font:JP,weight:700,align:'center'})
  // 掲示の写真2点は鐘と鐘楼の線描だけ。小さい本文は読めないため置かない。
  for(const [x,y,ww,hh] of [[20,58,82,104],[118,58,82,104],[20,178,180,96]])plate(c,'#d8d9cd',x,y,ww,hh)
  c.fillStyle='#46513f';c.beginPath();c.moveTo(44,82);c.quadraticCurveTo(61,64,78,82);c.lineTo(84,142);c.lineTo(38,142);c.fill()
  c.fillStyle='#8a4a34';c.beginPath();c.moveTo(48,222);c.lineTo(110,192);c.lineTo(172,222);c.fill();for(const x of [62,100,116,154])c.fillRect(x,222,6,42)
 })
 const bubble=(name,draw)=>cell(name,(w,h)=>{plate(c,'#f2f1ed',0,0,w,h);draw(w,h)})
 bubble('bubbleA',(w,h)=>{wave(c,70,98,42,'#2b5d9c');text(c,'WORLD TSUNAMI',126,84,21,{fill:'#2a4a78',weight:800,width:160});text(c,'AWARENESS DAY',126,110,21,{fill:'#2a4a78',weight:800,width:160});text(c,'5 NOVEMBER',126,130,13,{fill:'#2a4a78'})})
 bubble('bubbleB',(w,h)=>{emblem(c,64,88,30,'#1c5b96');text(c,'UNDRR',116,106,52,{fill:'#1c4f87',weight:500,width:164});text(c,'UN Office for Disaster Risk Reduction',26,146,14,{fill:'#1c4f87',width:252})})
 cell('award',(w,h)=>{
  plate(c,'#27b0c4',0,0,w,h)
  for(const [i,name] of partners.entries()){
   const x=(i%3+.5)*w/3,y=(Math.floor(i/3)+.5)*h/3
   const g=c.createLinearGradient(x,y-50,x,y+50);g.addColorStop(0,'#2a93b2');g.addColorStop(1,'#7cdde4');c.fillStyle=g;c.fillRect(x-w/6,y-h/6,w/3,h/3)
   for(const [k,s] of name.split('|').entries())text(c,s,x,y-8+k*12-(name.includes('|')?4:0),12.5,{fill:'#dff6f8',weight:700,align:'center',width:Math.min(98,s.length*7)})
   dove(c,x-24,y+28,7,'#113f52');text(c,'UN PAVILION',x-13,y+31,8,{fill:'#113f52',weight:800,width:46})
  }
 })
 cell('gacha',(w,h)=>{plate(c,'#1482bd',0,0,w,h);logo(c,100,26,88,'#e7f5fb')})
 cell('exit',(w,h)=>{plate(c,'#0f9a55',0,0,w,h);c.fillStyle='#f4fff7';c.beginPath();c.arc(48,18,7,0,tau);c.fill();c.lineWidth=7;c.strokeStyle='#f4fff7';c.lineCap='round'
  for(const row of [[46,28,40,44],[40,44,52,54,46,66],[40,44,28,52,18,50],[45,30,58,38,68,34],[44,30,32,34,26,42]]){c.beginPath();for(let i=0;i<row.length;i+=2)c.lineTo(row[i],row[i+1]);c.stroke()}
  c.fillRect(80,12,26,50);plate(c,'#0f9a55',85,17,16,45)})
 cell('books',(w,h)=>{for(let i=0;i<6;i++){plate(c,['#1b63ad','#f1efe6','#2f94c4','#e9e3d0','#1a3f78','#d8e4ea'][i],i*w/6,0,w/6-2,h);c.fillStyle=['#fff','#2a5d94','#fff','#b1552f','#fff','#24689a'][i];c.fillRect(i*w/6+10,16,48,7);c.fillRect(i*w/6+10,28,36,4);emblem(c,i*w/6+36,64,12,c.fillStyle)}})
 cell('goods',(w,h)=>{plate(c,'#f2ece0',0,0,w,h);logo(c,18,40,96,'#1b5f97',{accent:true})})
 cell('tiles',(w,h)=>{for(let i=0;i<17;i++){const x=(i%9)*w/9,y=i>8?h/2:0;plate(c,sdg[i],x,y,w/9-1,h/2-1);text(c,String(i+1),x+4,y+20,18,{fill:'#fff',weight:800})}})
 cell('safety',(w,h)=>{plate(c,'#f7f7f3',0,0,w,h);c.fillStyle='#128a52';c.fillRect(38,14,24,64);c.fillRect(18,34,64,24);text(c,'安全第一',50,112,20,{fill:'#20252a',font:JP,weight:700,align:'center'})})
 cell('wifi',(w,h)=>{plate(c,'#f5f7f8',0,0,w,h);c.strokeStyle=c.fillStyle='#15181c';c.lineWidth=9;for(const r of [18,34,50]){c.beginPath();c.arc(28,66,r,-Math.PI/2,0);c.stroke()}c.beginPath();c.arc(30,62,8,0,tau);c.fill();text(c,'WIFI',56,94,18,{weight:800})})
 cell('icoca',(w,h)=>{plate(c,'#fff',0,0,w,h);plate(c,'#2ab3bf',8,2,84,32,3);text(c,'ICOCA',50,24,18,{fill:'#fff',weight:700,align:'center'});plate(c,'#d9dcda',8,37,84,31,3);c.fillStyle='#58b947';c.fillRect(8,37,38,31);text(c,'Suica',13,64,11,{fill:'#fff',weight:700})})
 cell('es',(w,h)=>{plate(c,'#f4f7f6',0,0,w,h);text(c,'ES',50,48,50,{fill:'#2b8f86',weight:800,align:'center'})})
 cell('zeros',(w,h)=>{plate(c,'#4b4749',0,0,w,h);for(let i=0;i<3;i++)text(c,'0',45,22+i*22,22,{fill:'#d83a2e',weight:700,align:'center'})})
 cell('people',(w,h)=>{plate(c,'#fbfbfb',0,0,w,h);for(const [i,k] of ['#2b7fc0','#2b7fc0','#d6402e','#2f9c56'].entries()){const x=14+i*27;c.fillStyle=k;c.beginPath();c.arc(x,16,7,0,tau);c.fill();c.fillRect(x-7,25,14,28)}})
}
function wave(c,x,y,R,color){
 c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=R*.07;c.beginPath();c.arc(0,0,R,0,tau);c.stroke();c.clip()
 for(const [u,v,r] of [[-.25,.35,.62],[.45,.5,.5],[-.7,.75,.4]])for(let k=1;k<5;k++){c.beginPath();c.arc(u*R,v*R,r*R*k/4,Math.PI*.95,Math.PI*2.25);c.stroke()}
 c.restore()
}
export const sheetsOf={title:0,risk:1,infra:2,colombia:3,sendai:4,head:5,intro:6,whatif:7,barbados:8,infraJa:9,about:10,tsunami:11,everybody:12,somalia:13,japan:14,didyou:15,law:16}
export const panelCell=name=>{const i=sheetsOf[name];return [(i%6)*480+2,Math.floor(i/6)*600+2,476,596]}
// 太字（*…*）と行頭・行末の約物を扱う流し込み。draw が偽なら高さだけを返す。
const noStart='、。，．・：；）」』】？！…ーぁぃぅぇぉっゃゅょァィゥェォッャュョ%',noEnd='（「『【('
function pieces(value){
 const out=[];let bold=false
 for(const part of value.split('*')){
  for(const t of part.match(/[A-Za-z0-9À-ž$,.’“”:;&%()\/!?'–-]+ ?|\s|./gu)||[]){
   const last=out[out.length-1]
   if(last&&last.bold===bold&&(noStart.includes(t[0])||noEnd.includes(last.t[last.t.length-1])))last.t+=t
   else out.push({t,bold})
  }
  bold=!bold
 }
 return out
}
function flow(c,paras,x,y,w,size,fill,draw=true,heavy=false,italic=false){
 const jp=v=>/[ぁ-んァ-ヶ一-龠]/.test(v)
 for(const para of paras){
  const face=jp(para)?JP:EN,k=jp(para)?.95:1,lead=size*(jp(para)?1.42:1.3)
  let u=0
  for(const {t,bold} of pieces(para)){
   c.font=`${italic?'italic':''} ${bold||heavy?700:400} ${size*k}px ${face}`;c.textAlign='left';c.textBaseline='alphabetic'
   const wide=c.measureText(t).width,bare=c.measureText(t.trimEnd()).width
   if(u&&u+bare>w){u=0;y+=lead}
   if(!u&&!t.trim())continue
   if(draw){c.fillStyle=fill;c.fillText(t,x+u,y)}
   u+=wide
  }
  y+=lead+size*.62
 }
 return y-size*.62
}
// 決めた高さに入る最大の字で組む。
function fill(c,paras,x,y,w,bottom,color,most=13,opt=[]){
 let s=most;while(s>7&&flow(c,paras,x,y+s,w,s,color,false,...opt)-s>bottom)s-=.25
 return flow(c,paras,x,y+s,w,s,color,true,...opt)
}
function person(c,x,y,s,skin,cloth,top,scarf=false){
 c.fillStyle=cloth;c.beginPath();c.ellipse(x,y+s*1.75,s*1.25,s*1.2,0,Math.PI,tau);c.fill()
 if(scarf){c.fillStyle=top;c.beginPath();c.ellipse(x,y+s*.25,s*.86,s*1.2,0,0,tau);c.fill()}
 c.fillStyle=skin;c.beginPath();c.ellipse(x,y,s*.56,s*.72,0,0,tau);c.fill()
 if(!scarf){c.fillStyle=top;c.beginPath();c.ellipse(x,y-s*.3,s*.6,s*.5,0,Math.PI,tau);c.fill()}
}
function leaves(c,x,y,w,h,n,size){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=0;i<n;i++){c.fillStyle=['#47833a','#5d9a45','#386d30'][i%3];c.beginPath();c.ellipse(x+(i*73.7)%w,y+(i*151.3)%h,size,size*.42,i,0,tau);c.fill()}c.restore()}
// 写真の欄は、写っている物の配置と色だけを写した簡略図にする。顔や細部は作らない。
const pictures={
 everybody(c,w,h){const y=h*.72;plate(c,'#8fa4b4',24,y,w-24,h-y);for(const [x,s] of [[80,30],[452,26]])person(c,x,y+52,s,'#9a6a4a','#27458f','#1f1a18');for(const [x,s] of [[176,40],[290,38],[392,38]])person(c,x,y+70,s,'#a87450','#e8ecf2','#1f1a18')},
 intro(c,w,h){const y=h*.6;plate(c,'#6f93b8',40,y,140,146);c.fillStyle='#b58a52';c.beginPath();c.moveTo(40,y+92);c.lineTo(92,y+66);c.lineTo(150,y+16);c.lineTo(180,y+22);c.lineTo(180,y+110);c.lineTo(40,y+110);c.fill();plate(c,'#d3a766',40,y+104,140,42)
  plate(c,'#c9cdd2',192,y,w-216,h-y-24);plate(c,'#5b2b1e',192,y,w-216,74);c.fillStyle='#8c3f28';for(const [x,k] of [[204,96],[300,110]])for(const u of [0,72]){c.fillRect(x+u,y+18,12,k)}plate(c,'#7a3423',196,y+10,98,14);plate(c,'#7a3423',292,y+14,110,16);person(c,246,y+72,20,'#5b3a2b','#d8402c','#241a18');person(c,346,y+84,25,'#5b3a2b','#a8262c','#1d1614');plate(c,'#8fc3dc',332,y+88,28,14,4)},
 infra(c,w,h){const x=w*.55,y=h*.60;plate(c,'#9fb7cd',x,y,w-x,h-y-26);for(const [u,v,r] of [[.2,.16,.2],[.55,.2,.24],[.82,.34,.2]]){c.fillStyle='#e2e8ec';c.beginPath();c.ellipse(x+(w-x)*u,y+(h-y)*v,(w-x)*r,16,0,0,tau);c.fill()}
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){const v=y+92+(i>3?20:0)-(i<4?18:0)+j*30;if(v<h-28){plate(c,j%2?'#43495f':'#4c536b',x+i*24.5,v,23,Math.min(28,h-26-v));c.strokeStyle='#2b3042';c.lineWidth=1.5;c.strokeRect(x+i*24.5,v,23,Math.min(28,h-26-v))}}},
 infraJa(c,w,h){const y=h*.72;plate(c,'#c9d3d4',24,y,300,h-y);leaves(c,24,y,300,h-y,60,13);person(c,150,y+72,44,'#7a5138','#1d2c5e','#2b62b0');plate(c,'#d9e23c',112,h-26,86,12)},
 colombia(c,w,h){const x=170,y=h*.655;plate(c,'#2f5a2a',x,y,w-x,h-y);leaves(c,x,y,w-x,h-y,150,17);c.fillStyle='#dfe0e2';c.beginPath();c.ellipse(x+88,h-28,62,92,.2,0,tau);c.fill();c.strokeStyle='#8c5a40';c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(x+116,h-86);c.lineTo(x+214,h-100);c.moveTo(x+112,h-46);c.lineTo(x+216,h-62);c.stroke();c.fillStyle='#8c5a40';c.beginPath();c.arc(x+94,y+58,27,0,tau);c.fill();c.fillStyle='#ece5d6';c.beginPath();c.ellipse(x+86,y+38,60,12,-.14,0,tau);c.ellipse(x+84,y+25,31,21,0,0,tau);c.fill()},
 barbados(c,w,h){const y=h*.66,H=h-y-14
  plate(c,'#6f9cc6',20,y,240,H);plate(c,'#e4ebf0',20,y+H*.18,240,H*.2);plate(c,'#1c93a0',20,y+H*.52,240,H*.3);c.fillStyle='#c9c1b0';c.beginPath();c.moveTo(20,y+H);c.lineTo(70,y+H*.74);c.lineTo(200,y+H*.74);c.lineTo(260,y+H);c.fill();plate(c,'#4a4d50',90,y+H*.82,86,H*.14)
  c.strokeStyle='#20262a';c.lineWidth=5;c.beginPath();c.moveTo(96,y);c.lineTo(108,y+H*.76);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(178,y+H*.2);c.lineTo(178,y+H*.76);c.moveTo(168,y+H*.76);c.lineTo(174,y+H*.2);c.moveTo(188,y+H*.76);c.lineTo(182,y+H*.2);c.stroke()
  for(const [x,k] of [[150,'#9fd02c'],[164,'#d92f5c'],[188,'#8a7038']]){plate(c,k,x-6,y+H*.58,12,22,3);plate(c,'#23262a',x-6,y+H*.58+22,12,20);c.fillStyle='#5a3b2a';c.beginPath();c.arc(x,y+H*.55,5.5,0,tau);c.fill()}
  plate(c,'#5d8c36',268,y,220,70);leaves(c,268,y+4,216,62,46,9);for(let i=0;i<8;i++){const x=286+i*25;plate(c,['#8ad13a','#d8dcd8','#d63b52','#b43a44','#6f6b62','#2f7fa8','#3b8c6c','#9a7a35'][i],x-5,y+24,10,18,2);plate(c,'#24282a',x-5,y+42,10,18);c.fillStyle='#4e3324';c.beginPath();c.arc(x,y+19,5,0,tau);c.fill()}},
 somalia(c,w,h){const y=h*.815,H=92;c.save();c.beginPath();c.rect(24,y,232,H);c.clip();plate(c,'#3e6a3a',24,y,232,H);for(const [x,s,k] of [[42,24,'#7a1f6a'],[84,26,'#d9a21c'],[134,31,'#e6b32c'],[180,22,'#c0392b'],[198,16,'#7b2f8a'],[236,26,'#e8742c']])person(c,x,y+40,s,'#5d3d2c',k,k,true);c.restore()},
 didyou(c,w,h){
  plate(c,'#4f86bd',270,70,238,150);text(c,'WCDRR',400,96,22,{fill:'#22406e',weight:700,align:'center'});plate(c,'#cfd2d4',270,160,238,22);for(let i=0;i<12;i++)person(c,288+i*19,140,8,'#a57a5c','#1d2430','#1c1a1a');plate(c,'#1d1c22',270,182,238,58);for(let i=0;i<16;i++){c.fillStyle=['#2e2b30','#5a2430','#3b4048','#6e6358'][i%4];c.beginPath();c.arc(280+i*15,196+(i%3)*14,9,0,tau);c.fill()}
  const y=h*.5;plate(c,'#120e14',24,y,236,h-y-24);c.fillStyle='#b8652a';c.beginPath();c.moveTo(24,h-24);c.lineTo(24,h-96);c.lineTo(260,h-120);c.lineTo(260,h-24);c.fill()
  c.lineCap='round';c.lineWidth=5;for(const [k,p] of [['#f0b02c',[70,y+90,90,y-10,190,y-6,232,y+130]],['#d32c86',[34,y+190,70,y+60,170,y+20,240,y+96]]]){c.strokeStyle=k;c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.stroke()}
  for(const [x,Y,k] of [[88,h-104,'#e0672a'],[112,h-78,'#5b2d9a'],[190,h-92,'#2fae86']]){c.fillStyle=k;c.beginPath();c.moveTo(x,Y-36);c.lineTo(x+36,Y+34);c.lineTo(x-36,Y+34);c.fill();c.fillStyle='#d8a27e';c.beginPath();c.arc(x,Y-46,8,0,tau);c.fill();c.strokeStyle='#d8a27e';c.lineWidth=4;c.beginPath();c.moveTo(x,Y-30);c.lineTo(x+30,Y-22);c.stroke()}}
}
function exhibit(c,W,H){
 c.fillStyle='#1b3c94';c.fillRect(0,0,W,H)
 const white='#eff1f8',ink='#20262e'
 for(const [name,p] of Object.entries(panels)){
  const cell=panelCell(name),w=508,h=636
  c.save();c.beginPath();c.rect(...cell);c.clip();c.translate(cell[0],cell[1]);c.scale(cell[2]/w,cell[3]/h)
  const g=c.createLinearGradient(0,h,w*.8,0);g.addColorStop(0,'#13806f');g.addColorStop(.36,'#12509d');g.addColorStop(.7,'#1a35a4');g.addColorStop(1,'#3c2ca4');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='rgba(128,44,170,.62)';c.beginPath();c.moveTo(w,h*.04);c.lineTo(w,h*.3);c.lineTo(w*.66,h*.36);c.fill()
  if(name==='title'){
   const q=poster;c.fillStyle='#2b2f9c';c.fillRect(0,0,w,h);const t=c.createLinearGradient(0,h*.5,w*.8,0);t.addColorStop(0,'#1b8c78');t.addColorStop(1,'#2a4f9c');c.fillStyle=t;c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.2);c.lineTo(w*.4,h*.86);c.lineTo(0,h*.82);c.fill()
   for(const [i,s] of q.head.entries())text(c,s,54,112+i*56,50,{fill:white,weight:700})
   text(c,q.sub[0],54,214,29,{fill:white});text(c,q.sub[1],54,246,18,{fill:white,weight:600})
   for(const [i,s] of q.ja.entries())text(c,s,54,330+i*52,43,{fill:white,font:JP,weight:700,width:i?390:255})
   text(c,q.jaSub[0],54,430,22,{fill:white,font:JP,width:372});text(c,q.jaSub[1],54,464,18,{fill:white,font:JP})
   for(const [i,k] of ['#d83a3f','#c33a92','#e06a35','#2f9f8a'].entries()){c.fillStyle=k;c.fillRect(236+i*29,566,29,7)}
   text(c,'10 YEAR ANNIVERSARY',236,558,13,{fill:white,width:116});text(c,'SENDAI FRAMEWORK',236,591,14,{fill:white,weight:700,width:116})
   emblem(c,392,576,17,white);text(c,'UNDRR',416,586,27,{fill:white,width:74})
   c.restore();continue
  }
  const M=24,half=218,right=w-M-half,full=!p.ja&&/^(sendai|infra|infraJa)$/.test(name)
  let a=48,b=48
  for(const s of name==='head'?[]:p.en.split('|')){const size=/[ぁ-ん]/.test(s)?(name==='sendai'?20:23):name==='sendai'?20:name==='somalia'?18:21;c.font=`${p.italic?'italic':''} 700 ${size}px ${/[ぁ-ん]/.test(s)?JP:EN}`;const wide=c.measureText(s).width,room=full?w-2*M:half;text(c,s,M,a,size,{fill:white,weight:700,font:/[ぁ-ん]/.test(s)?JP:EN,style:p.italic?'italic':'',width:wide>room?room:0});a+=size*1.24}
  for(const s of p.ja?p.ja.split('|'):[]){c.font=`700 20px ${JP}`;text(c,s,right,b,20,{fill:white,font:JP,weight:700,width:c.measureText(s).width>half?half:0});b+=25}
  let top=Math.max(a,b)-4
  if(p.lead){fill(c,[p.lead[0]],M,top,half,top+34,white,12.5,[true]);fill(c,[p.lead[1]],right,top,half,top+34,white,12.5,[true]);top+=46}
  const floor=h*(p.room||.9)
  if(name==='sendai'){
   fill(c,p.enText,M,top+6,150,h*.80,white,12)
   const X=344,Y=378,R=158,tones=['#8fc23e','#e8842c','#c5262f']
   for(const [i,[k,state,en,ja]] of p.targets.entries()){
    const s=-Math.PI/2+i*tau/7,e=s+tau/7,m=(s+e)/2;c.fillStyle=tones[state];c.beginPath();c.arc(X,Y,R,s,e);c.arc(X,Y,42,e,s,true);c.fill()
    c.fillStyle='#17356f';c.beginPath();c.moveTo(X+44*Math.cos(s),Y+44*Math.sin(s));c.lineTo(X+(R-22)*Math.cos(s-.035),Y+(R-22)*Math.sin(s-.035));c.lineTo(X+(R-22)*Math.cos(s+.035),Y+(R-22)*Math.sin(s+.035));c.fill()
    c.fillStyle='#f5f2ea';c.beginPath();c.arc(X,Y,R-11,s+.07,e-.07);c.arc(X,Y,48,e-.13,s+.13,true);c.fill()
    const u=X+101*Math.cos(m),v=Y+101*Math.sin(m)-10;for(const [j,q] of en.split('|').entries()){c.font=`700 7.4px ${SERIF}`;text(c,q,u,v+j*8.6-8,7.4,{fill:ink,weight:700,font:SERIF,align:'center',width:Math.min(82,c.measureText(q).width)})}
    const n=en.split('|').length;for(const [j,q] of ja.split('|').entries())text(c,q,u,v+n*8.6+j*8.4-6,6.8,{fill:ink,font:JP,align:'center',width:Math.min(80,[...q].length*6.8)})
    text(c,k,X+(R-22)*Math.cos(s+.17),Y+(R-22)*Math.sin(s+.17)+4,12,{fill:ink,font:SERIF,align:'center'})
    const f=X+R*.96*Math.cos(e-.24),r=Y+R*.96*Math.sin(e-.24);c.fillStyle='#f5f2ea';c.beginPath();c.arc(f,r,9.5,0,tau);c.fill();c.fillStyle=tones[state];c.beginPath();c.arc(f,r,8,0,tau);c.fill();text(c,['✓','⧗','!'][state],f,r+4.5,12,{fill:'#fff',weight:800,align:'center'})
   }
   c.fillStyle='#f5f2ea';c.beginPath();c.arc(X,Y,41,0,tau);c.fill();c.lineWidth=4;for(const [i,k] of ['#2f9f8a','#c5262f','#7a2b8c','#e8842c'].entries()){c.strokeStyle=k;c.beginPath();c.arc(X,Y,31,i*half1-half1,i*half1);c.stroke()}
   text(c,'SENDAI',X,Y-14,8,{fill:'#1c3f78',weight:700,align:'center'});text(c,'7',X,Y+18,36,{fill:'#1c3f78',weight:800,align:'center'})
   plate(c,'#aeb6c2',150,548,230,70,8);text(c,'Target status  ターゲットの進捗状況',160,562,9,{fill:ink,font:JP,weight:600})
   for(const [i,[en,ja]] of p.legend.entries()){c.fillStyle=tones[i];c.beginPath();c.arc(166,575+i*15,5.5,0,tau);c.fill();text(c,en,176,579+i*15,9.5,{fill:ink,weight:700});text(c,ja,246,579+i*15,8.4,{fill:ink,font:JP,width:i===2?126:0})}
   for(const [i,k] of ['#d83a3f','#c33a92','#e06a35','#2f9f8a'].entries()){c.fillStyle=k;c.fillRect(396+i*22,578,22,5)}
   text(c,'10 YEAR ANNIVERSARY',396,572,10,{fill:white,width:88});text(c,'SENDAI FRAMEWORK',396,596,10.5,{fill:white,weight:700,width:88})
   c.restore();continue
  }
  if(name==='head'){
   // 肖像写真の欄は、紺の背広の輪郭だけを置く。
   plate(c,'#8aa9c4',M,86,112,170);c.save();c.beginPath();c.rect(M,86,112,170);c.clip();person(c,80,150,36,'#a3785a','#2a3150','#2a2a2c');c.restore()
   text(c,p.en,152,72,21,{fill:white,weight:700});fill(c,p.enText,152,88,w-176,246,white,13)
   text(c,p.jaHead,152,284,20,{fill:white,font:JP,weight:700,width:w-176});fill(c,p.jaText,152,300,w-176,452,white,13)
   plate(c,'#c9cfe0',10,474,w-20,112);for(const [i,[t,v]] of p.strip.entries()){const X=i?right-10:M;text(c,t,X,496,14,{fill:ink,font:i?JP:EN,weight:700,width:i?half-14:half-10});fill(c,[v],X,504,half-14,580,ink,12)}
   c.restore();continue
  }
  if(name==='intro')top=20
  const heads=name==='somalia'?48:top
  let end=fill(c,p.enText,M,top+4,half,name==='somalia'?h*.80:floor,white,13,[false,!!p.italic])
  if(p.jaText)end=Math.max(end,fill(c,p.jaText,right,(name==='somalia'?heads+120:top)+4,half,floor,white,13))
  if(p.low){text(c,p.low[0],right,280,21,{fill:white,font:JP,weight:700});fill(c,p.low.slice(1),right,296,half,h-24,white,13)}
  if(name==='risk'){
   const Y=h*.72;for(const [i,[en,ja,k]] of p.hex.entries()){const X=78+i*116;hexagon(c,X,Y,52,41,k);text(c,en,X,Y-1,12,{fill:ink,weight:700,align:'center',width:en.length>10?66:0});text(c,ja,X,Y+15,11.5,{fill:ink,font:JP,align:'center'});if(i)text(c,'×',X-58,Y+7,22,{fill:white,weight:800,align:'center'})}
   text(c,'=',394,Y+66,44,{fill:white,weight:800,align:'center'});c.fillStyle=white;c.fillRect(26,Y+54,336,4)
   hexagon(c,450,Y+52,50,38,'#cf2b33');c.fillStyle='#c62a31';c.beginPath();c.moveTo(450,Y+22);c.lineTo(462,Y+42);c.lineTo(438,Y+42);c.fill();text(c,p.sum[0],450,Y+60,17,{fill:ink,weight:800,align:'center'});text(c,p.sum[1],450,Y+77,13,{fill:ink,font:JP,align:'center'})
   const long=(m,k)=>{c.fillStyle=k;c.beginPath();for(const [u,v] of [[34+m,Y+102],[66+m*.4,Y+70+m],[322-m*.4,Y+70+m],[354-m,Y+102],[322-m*.4,Y+134-m],[66+m*.4,Y+134-m]])c.lineTo(u,v);c.fill()}
   long(0,'#5f87a8');long(9,'#17408c');long(13,'#f1ece2');text(c,p.base[0],194,Y+101,13,{fill:ink,weight:700,align:'center'});text(c,p.base[1],194,Y+117,11.5,{fill:ink,font:JP,align:'center'})
  }
  if(p.know){
   const about=name==='about',X=about?0:M,Y=h*(p.room+.02),Q=about?272:w-2*M;plate(c,'#aaa5b2',X,Y,Q,h-Y-(about?36:20))
   plate(c,'#1f55a5',about?Q-52:X+12,Y+14,38,38,4);text(c,'i',about?Q-33:X+31,Y+45,32,{fill:'#d9dce6',weight:800,align:'center'})
   if(about){text(c,p.know[0],16,Y+36,18,{fill:ink,weight:800});fill(c,p.know.slice(1,3),16,Y+46,200,Y+134,ink,12);text(c,p.know[3],16,Y+162,16,{fill:ink,font:JP,weight:800});fill(c,p.know.slice(4),16,Y+172,Q-32,h-50,ink,12)}
   else{text(c,p.know[0],X+14,Y+78,18,{fill:ink,weight:800});fill(c,[p.know[1]],X+14,Y+88,206,h-30,ink,13);text(c,p.know[2],right-8,Y+78,18,{fill:ink,font:JP,weight:800})}
  }
  if(p.more){
   plate(c,'#c4d8c8',280,h*.5,w-296,h*.44);text(c,'Want to know more?',296,h*.5+28,15,{fill:ink,weight:700,style:'italic'});text(c,'さらに知りたい方は',296,h*.5+48,14,{fill:ink,font:JP,weight:700})
   for(const [i,[s,j,u]] of p.more.entries()){const Y=h*.5+80+i*49;text(c,s,296,Y,11,{fill:ink,style:'italic'});if(j)text(c,j,296,Y+13,10,{fill:ink,font:JP});text(c,u,296,Y+(j?26:13),10.5,{fill:ink,weight:700,width:u.length>26?184:0})}
  }
  if(name==='tsunami'){c.save();c.beginPath();c.rect(0,h*.78,w,h*.22);c.clip();c.strokeStyle='#27a3b0';c.lineWidth=5;for(const [X,Y,r] of [[90,h-50,88],[196,h-24,66],[40,h-6,58]])for(let k=1;k<6;k++){c.beginPath();c.arc(X,Y,r*k/5,Math.PI*.9,Math.PI*2.2);c.stroke()}c.restore();wave(c,356,h-46,24,white);text(c,'WORLD TSUNAMI',388,h-52,14,{fill:white,weight:800,width:100});text(c,'AWARENESS DAY',388,h-37,14,{fill:white,weight:800,width:100});text(c,'5 NOVEMBER',388,h-23,9.5,{fill:white})}
  if(name==='japan'){emblem(c,404,h-34,17,white);text(c,'UNDRR',428,h-24,27,{fill:white,width:70})}
  pictures[name]?.(c,w,h)
  c.restore()
 }
}
function hexagon(c,x,y,R,r,k){for(const [s,f] of [[R,k],[r,'#f3eee4']]){c.fillStyle=f;c.beginPath();for(let i=0;i<6;i++)c.lineTo(x+s*Math.cos(i*tau/6),y+s*Math.sin(i*tau/6));c.fill()}}
export const views={monitor:[0,924,176,100],touch:[0,0,1024,448],wall:[0,456,640,360],table:[648,456,370,220],show:[648,684,370,130]}
// 円盤形ホログラムの年号。上段は年表の写真で読めた数字。
export const years=['1949','1965','1969','1989','2008','2025','1959','1996']
export const yearCell=i=>[(i%8)*128,824,128,96]
function screens(c,W,H){
 c.fillStyle='#01030a';c.fillRect(0,0,W,H)
 let x=0,y=0,w=1024,h=448
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1234');g.addColorStop(1,'#14306f');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<420;i++){c.fillStyle=`rgba(200,225,255,${.25+(i*37%60)/100})`;c.fillRect((i*397)%w,(i*241+(i*i)%97)%h,1.6,1.6)}
 // 左右に並ぶ青い球と機関の略称。各機関の標章そのものは描かない。
 const spots=[[70,70,30],[150,48,34],[232,74,38],[322,52,46],[436,74,56],[560,66,54],[700,58,54],[846,82,66],[66,262,30],[142,284,34],[222,256,38],[306,300,42],[402,268,50],[524,292,58],[668,262,60],[822,292,66],[104,390,32],[250,392,40],[404,394,46],[620,392,52]]
 for(const [i,[u,v,r]] of spots.entries()){
  const s=c.createRadialGradient(u-r*.3,v-r*.4,r*.1,u,v,r);s.addColorStop(0,'#8ad8ff');s.addColorStop(.6,'#2d8fe6');s.addColorStop(1,'#1450b8');c.fillStyle=s;c.beginPath();c.arc(u,v,r,0,tau);c.fill()
  const words=agencies[i].split(' ');for(const [k,s] of words.entries())text(c,s,u,v+r*(.12+(k-(words.length-1)/2)*.42),r*.42,{fill:'#fff',weight:800,align:'center',width:Math.min(r*1.6,s.length*r*.34)})
 }
 text(c,'国連と私たちの暮らし',150,170,34,{fill:'#fff',font:JP,weight:500});text(c,'UNITED NATIONS IN YOUR LIFE',196,210,32,{fill:'#fff',weight:800})
 c.restore()
 ;[x,y,w,h]=views.wall
 g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#152d86');g.addColorStop(.6,'#1a66a8');g.addColorStop(1,'#169a94');c.fillStyle=g;c.fillRect(x,y,w,h)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle='rgba(170,226,236,.36)';c.lineWidth=3
 for(let k=0;k<9;k++){c.beginPath();for(let u=0;u<=w;u+=16)c.lineTo(x+u,y+h*.74+k*13+22*Math.sin(u*.011+k*.35));c.stroke()}
 emblem(c,x+138,y+136,50,'#fff');text(c,'UNDRR',x+224,y+168,92,{fill:'#fff',weight:500,width:300});text(c,'UN Office for Disaster Risk Reduction',x+76,y+228,28,{fill:'#fff',width:468});c.restore()
 ;[x,y,w,h]=views.table
 c.fillStyle='#d3e9ea';c.fillRect(x,y,w,h);emblem(c,x+78,y+92,32,'#1c4f8c');text(c,'UNDRR',x+134,y+114,62,{fill:'#1c4078',weight:500,width:194});text(c,'UN Office for Disaster Risk Reduction',x+42,y+156,18,{fill:'#1c4078',width:286})
 ;[x,y,w,h]=views.show
 c.fillStyle='#000';c.fillRect(x,y,w,h);logo(c,x+20,y+12,104,'#e6f2f6')
 for(const [i,s] of years.entries()){
  const [u,v,ww,hh]=yearCell(i);c.fillStyle='#01020a';c.fillRect(u,v,ww,hh)
  c.strokeStyle='rgba(208,226,255,.7)';c.lineWidth=1.4;for(const q of [16,hh-16]){c.beginPath();c.ellipse(u+ww/2,v+q,46,8,0,0,tau);c.stroke()}
  text(c,s,u+ww/2,v+59,33,{fill:'#f4f8ff',weight:800,align:'center'});c.fillStyle='#e8f0ff';c.fillRect(u+110,v+32,3,32)
 }
 {const [x,y,ww,hh]=views.monitor;plate(c,'#0c2f43',x,y,ww,hh);emblem(c,x+40,y+42,15,'#7fe0ee');text(c,'UNDRR',x+64,y+54,32,{fill:'#7fe0ee',width:92});text(c,'UN Office for Disaster Risk Reduction',x+88,y+76,8.4,{fill:'#7fe0ee',align:'center'})}
}
function earth(c,W,H){
 c.fillStyle='#000';c.fillRect(0,0,W,H);c.fillStyle='#fff'
 for(const row of land){c.beginPath();for(let i=0;i<row.length;i+=2)c.lineTo((row[i]+180)/360*W,(90-row[i+1])/180*H);c.fill()}
 c.fillRect(0,H*.93,W,H*.07)
}
