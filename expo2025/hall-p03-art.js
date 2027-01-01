// P03 館内の版面。会期中の写真で読めた文字と図柄を描き起こす。写真そのものは使わない。
// 読めない本文は行を作らず、対象名と色面だけに留める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {nations,windows,rooms,ovals,splits,islands,corners,smooth,stage} from './hall-p03-plan.js'

const TAU=Math.PI*2
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(c,p,fill,line,width=1,open=false){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(!open)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
const disc=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
const oval=(c,x,y,a,b,f,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fillStyle=f;c.fill()}
const ring=(c,x,y,r,f,w)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function shade(c,x,y,w,h,stops,flat=false){
 const g=c.createLinearGradient(x,y,flat?x+w:x,flat?y:y+h)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));c.fillStyle=g;c.fillRect(x,y,w,h)
}
function text(c,s,x,y,size,f,{a='center',w='bold',font='sans-serif',max,i=''}={}){
 c.font=`${i}${w} ${size}px ${font}`;c.textAlign=a;c.textBaseline='middle';c.fillStyle=f
 if(max)c.fillText(s,x,y,max);else c.fillText(s,x,y)
}
const star=(c,x,y,r,f,n=5,k=.4,t=-Math.PI/2)=>path(c,Array.from({length:n*2},(_,i)=>{const q=i%2?r*k:r,b=t+i*Math.PI/n;return [x+q*Math.cos(b),y+q*Math.sin(b)]}),f)
function random(seed){let s=seed*7919+17;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
// 稜線。左右端まで届く多角形で山や海岸を描く。
function ridge(c,w,h,y,amp,seed,f,n=14){
 const r=random(seed),p=[[0,h]]
 for(let i=0;i<=n;i++)p.push([w*i/n,y-amp*(.25+.75*r())*(.55+.45*Math.sin(i*1.7+seed))])
 p.push([w,h]);path(c,p,f)
}
function leaf(c,x,y,l,t,w,f){
 const a=Math.cos(t),b=Math.sin(t),q=(u,v)=>[x+a*u-b*v,y+b*u+a*v]
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(...q(l*.5,w),...q(l,0));c.quadraticCurveTo(...q(l*.5,-w),x,y);c.fillStyle=f;c.fill()
}
function palm(c,x,y,s,f='#1d3a24'){
 path(c,[[x-s*.03,y],[x+s*.05,y-s*.95],[x+s*.09,y-s*.95],[x+s*.05,y]],'#5b4632')
 for(let i=0;i<9;i++)leaf(c,x+s*.07,y-s*.95,s*.52,-2.9+i*.36+(i>4?.25:0),s*.07,f)
}
function foliage(c,w,h,n,seed,tones=['#1f5a2c','#2f7a35','#6aa43a','#15421f']){
 const r=random(seed)
 for(let i=0;i<n;i++)leaf(c,r()*w,r()*h,h*(.12+.22*r()),r()*TAU,h*.05,tones[i%tones.length])
}
function hibiscus(c,x,y,r,f){
 for(let i=0;i<5;i++)oval(c,x+r*.5*Math.cos(i*TAU/5),y+r*.5*Math.sin(i*TAU/5),r*.52,r*.36,f,i*TAU/5)
 disc(c,x,y,r*.17,'#f7d64a')
}
function person(c,x,y,h,skin,cloth){
 const w=h*.14
 for(const k of [-1,1])path(c,[[x+k*w*.8,y-h*.72],[x+k*w*1.45,y-h*.5],[x+k*w*1.2,y-h*.3]],null,skin,h*.045,true)
 rect(c,x-h*.028,y-h*.84,h*.056,h*.1,skin)
 path(c,[[x-w*1.05,y],[x-w*.78,y-h*.42],[x-w*1.05,y-h*.72],[x-w*.3,y-h*.78],[x+w*.3,y-h*.78],[x+w*1.05,y-h*.72],[x+w*.78,y-h*.42],[x+w*1.05,y]],cloth)
 rect(c,x-w*.8,y-h*.45,w*1.6,h*.035,'rgba(255,255,255,.55)');rect(c,x-w*.98,y-h*.12,w*1.96,h*.03,'rgba(255,255,255,.4)')
 oval(c,x,y-h*.9,h*.062,h*.082,skin);c.beginPath();c.ellipse(x,y-h*.915,h*.07,h*.085,0,Math.PI*.98,TAU*1.01);c.fillStyle='#1d1512';c.fill()
}
function sea(c,w,h,y,seed){
 shade(c,0,y,w,h-y,['#0c6c9c','#19a7bd','#8fdccf']);const r=random(seed)
 for(let i=0;i<34;i++){const u=r()*w,v=y+(h-y)*r();rect(c,u,v,w*.03+w*.07*r(),1.6,'rgba(255,255,255,.4)')}
}

// 会場の旗。縦横比は 3:2 に揃える。
const bands=(c,w,h,a,flat=true)=>{const t=a.reduce((s,[,k])=>s+k,0);let p=0;for(const [f,k] of a){flat?rect(c,0,p*h/t,w,h*k/t+.6,f):rect(c,p*w/t,0,w*k/t+.6,h,f);p+=k}}
const flags={
 tonga(c,w,h){rect(c,0,0,w,h,'#c10000');rect(c,0,0,w*.42,h*.5,'#fff');rect(c,w*.17,h*.08,w*.08,h*.34,'#c10000');rect(c,w*.1,h*.2,w*.22,h*.1,'#c10000')},
 eswatini(c,w,h){bands(c,w,h,[['#3e5eb9',3],['#ffd900',1],['#b10c0c',8],['#ffd900',1],['#3e5eb9',3]]);for(const y of [.4,.5,.6])rect(c,w*.16,h*y,w*.68,h*.025,'#3e5eb9');oval(c,w*.5,h*.5,w*.23,h*.17,'#fff');c.save();c.beginPath();c.rect(w*.27,0,w*.23,h);c.clip();oval(c,w*.5,h*.5,w*.23,h*.17,'#111');c.restore();for(const x of [.42,.5,.58])rect(c,w*x,h*.44,w*.02,h*.12,x<.5?'#fff':'#111')},
 vanuatu(c,w,h){bands(c,w,h,[['#d21034',1],['#009543',1]]);path(c,[[0,0],[w*.5,h*.4],[w,h*.4],[w,h*.6],[w*.5,h*.6],[0,h]],'#111');path(c,[[0,h*.06],[w*.47,h*.47],[w,h*.47],[w,h*.53],[w*.47,h*.53],[0,h*.94],[0,h*.82],[w*.4,h*.5],[0,h*.18]],'#fdce12');ring(c,w*.15,h*.5,h*.12,'#fdce12',h*.04)},
 guineabissau(c,w,h){rect(c,0,0,w,h*.5,'#fcd116');rect(c,0,h*.5,w,h*.5,'#009e49');rect(c,0,0,w*.33,h,'#ce1126');star(c,w*.165,h*.5,h*.17,'#111')},
 palau(c,w,h){rect(c,0,0,w,h,'#4aadd6');disc(c,w*.45,h*.5,h*.3,'#ffde00')},
 seychelles(c,w,h){const o=[0,h];rect(c,0,0,w,h,'#007a3d');for(const [p,f] of [[[o,[0,0],[w*.333,0]],'#003f87'],[[o,[w*.333,0],[w*.667,0]],'#fcd856'],[[o,[w*.667,0],[w,0],[w,h*.333]],'#d62828'],[[o,[w,h*.333],[w,h*.667]],'#fff']])path(c,p,f)},
 samoa(c,w,h){rect(c,0,0,w,h,'#ce1126');rect(c,0,0,w*.5,h*.5,'#002b7f');for(const [x,y,r] of [[.25,.08,.06],[.17,.2,.06],[.33,.18,.055],[.29,.28,.035],[.25,.42,.07]])star(c,w*x,h*y,h*r,'#fff')},
 bolivia(c,w,h){bands(c,w,h,[['#d52b1e',1],['#f9e300',1],['#007934',1]]);oval(c,w*.5,h*.5,w*.06,h*.12,'#8fb9d6');ring(c,w*.5,h*.5,h*.12,'#b5651d',h*.025)},
 kenya(c,w,h){bands(c,w,h,[['#111',6],['#fff',1],['#b00',6],['#fff',1],['#060',6]]);oval(c,w*.5,h*.5,w*.09,h*.32,'#b00');oval(c,w*.5,h*.5,w*.035,h*.2,'#fff');rect(c,w*.49,h*.18,w*.02,h*.64,'#111')},
 suriname(c,w,h){bands(c,w,h,[['#377e3f',2],['#fff',1],['#b40a2d',4],['#fff',1],['#377e3f',2]]);star(c,w*.5,h*.5,h*.17,'#ecc81d')},
 malawi(c,w,h){bands(c,w,h,[['#111',1],['#ce1126',1],['#339e35',1]]);star(c,w*.5,h*.31,h*.22,'#ce1126',16,.62);rect(c,0,h*.334,w,h*.2,'#ce1126')},
 trinidad(c,w,h){rect(c,0,0,w,h,'#da1a35');path(c,[[0,0],[w*.32,0],[w,h],[w*.68,h]],'#fff');path(c,[[w*.05,0],[w*.27,0],[w*.95,h],[w*.73,h]],'#111')},
 ghana(c,w,h){bands(c,w,h,[['#cf0921',1],['#fcd20f',1],['#006b3d',1]]);star(c,w*.5,h*.5,h*.17,'#111')},
 burundi(c,w,h){rect(c,0,0,w,h,'#ce1126');path(c,[[0,0],[w*.5,h*.5],[0,h]],'#1eb53a');path(c,[[w,0],[w*.5,h*.5],[w,h]],'#1eb53a');for(const p of [[[0,0],[w,h]],[[0,h],[w,0]]])path(c,p,null,'#fff',h*.14,true);disc(c,w*.5,h*.5,h*.27,'#fff');for(const [x,y] of [[.5,.38],[.44,.57],[.56,.57]])star(c,w*x,h*y,h*.07,'#ce1126',6,.58)},
 saintlucia(c,w,h){rect(c,0,0,w,h,'#6cf');path(c,[[w*.5,h*.12],[w*.7,h*.88],[w*.3,h*.88]],'#fff');path(c,[[w*.5,h*.2],[w*.68,h*.88],[w*.32,h*.88]],'#111');path(c,[[w*.5,h*.5],[w*.7,h*.88],[w*.3,h*.88]],'#fcd116')},
 yemen(c,w,h){bands(c,w,h,[['#ce1126',1],['#fff',1],['#111',1]])},
 mauritius(c,w,h){bands(c,w,h,[['#ea2839',1],['#1a206d',1],['#ffd500',1],['#00a551',1]])},
 srilanka(c,w,h){rect(c,0,0,w,h,'#ffbe29');rect(c,w*.05,h*.08,w*.12,h*.84,'#00534e');rect(c,w*.17,h*.08,w*.12,h*.84,'#eb7400');rect(c,w*.34,h*.08,w*.61,h*.84,'#8d153a');const g='#ffbe29';oval(c,w*.63,h*.53,w*.14,h*.11,g);disc(c,w*.51,h*.38,h*.12,g);for(const x of [.53,.59,.69,.74])rect(c,w*x,h*.58,w*.028,h*.2,g);path(c,[[w*.44,h*.24],[w*.46,h*.24],[w*.47,h*.72],[w*.45,h*.72]],g);path(c,[[w*.76,h*.5],[w*.84,h*.28],[w*.87,h*.3],[w*.79,h*.55]],g)},
 kyrgyz(c,w,h){rect(c,0,0,w,h,'#e8112d');star(c,w*.5,h*.5,h*.3,'#ffef00',20,.7);disc(c,w*.5,h*.5,h*.16,'#e8112d');disc(c,w*.5,h*.5,h*.135,'#ffef00');for(const t of [-.5,0,.5]){path(c,[[w*.5-h*.12,h*(.5+t*.12)],[w*.5+h*.12,h*(.5-t*.12)]],null,'#e8112d',h*.016,true)}},
 rwanda(c,w,h){bands(c,w,h,[['#00a1de',2],['#fad201',1],['#20603d',1]]);star(c,w*.8,h*.25,h*.17,'#e5be01',24,.6)},
 comoros(c,w,h){bands(c,w,h,[['#ffc61e',1],['#fff',1],['#ce1126',1],['#3a75c4',1]]);path(c,[[0,0],[w*.47,h*.5],[0,h]],'#3d8e33');disc(c,w*.16,h*.5,h*.2,'#fff');disc(c,w*.2,h*.5,h*.19,'#3d8e33');for(const y of [.36,.45,.55,.64])star(c,w*.2,h*y,h*.045,'#fff')},
 grenada(c,w,h){rect(c,0,0,w,h,'#ce1126');const x=w*.1,y=h*.14,a=w*.8,b=h*.72;path(c,[[x,y],[x+a,y],[x+a/2,y+b/2]],'#fcd116');path(c,[[x,y+b],[x+a,y+b],[x+a/2,y+b/2]],'#fcd116');path(c,[[x,y],[x,y+b],[x+a/2,y+b/2]],'#007a5e');path(c,[[x+a,y],[x+a,y+b],[x+a/2,y+b/2]],'#007a5e');disc(c,w*.5,h*.5,h*.13,'#ce1126');star(c,w*.5,h*.5,h*.11,'#fcd116');for(const u of [.2,.5,.8])for(const v of [.07,.93])star(c,w*u,h*v,h*.05,'#fcd116');oval(c,w*.22,h*.5,w*.03,h*.07,'#fcd116',.6)},
 solomon(c,w,h){rect(c,0,0,w,h,'#215b33');path(c,[[0,0],[w,0],[0,h]],'#0051ba');path(c,[[0,h],[0,h*.94],[w*.94,0],[w,0],[w,h*.06],[w*.06,h]],'#fcd116');for(const [x,y] of [[.1,.14],[.3,.14],[.2,.25],[.1,.36],[.3,.36]])star(c,w*x,h*y,h*.07,'#fff')},
 kosovo(c,w,h){rect(c,0,0,w,h,'#244aa5');path(c,[[.5,.32],[.57,.42],[.64,.52],[.61,.62],[.55,.68],[.49,.8],[.45,.68],[.37,.6],[.36,.5],[.44,.43]].map(([x,y])=>[w*x,h*y]),'#d0a650');for(let i=0;i<6;i++)star(c,w*(.3+.08*i),h*(.24-.05*Math.sin((i+.5)*Math.PI/6)),h*.05,'#fff')},
 png(c,w,h){rect(c,0,0,w,h,'#111');path(c,[[0,0],[w,0],[w,h]],'#ce1126');for(const [x,y,r] of [[.25,.47,.06],[.13,.63,.06],[.37,.61,.06],[.3,.72,.035],[.25,.86,.07]])star(c,w*x,h*y,h*r,'#fff');const y='#fcd116';oval(c,w*.7,h*.32,w*.07,h*.07,y,.5);for(let i=0;i<6;i++)leaf(c,w*.72,h*.32,h*.32,-2.4+i*.42,h*.04,y);leaf(c,w*.68,h*.34,h*.24,2.1,h*.04,y)},
 uganda(c,w,h){bands(c,w,h,[['#111',1],['#fcdc04',1],['#d90000',1],['#111',1],['#fcdc04',1],['#d90000',1]]);disc(c,w*.5,h*.5,h*.165,'#fff');oval(c,w*.5,h*.52,w*.04,h*.06,'#8b8f98');rect(c,w*.47,h*.38,w*.012,h*.13,'#111');star(c,w*.475,h*.38,h*.03,'#fcdc04',8);rect(c,w*.5,h*.56,w*.008,h*.08,'#111')},
 barbados(c,w,h){bands(c,w,h,[['#00267f',1],['#ffc726',1],['#00267f',1]],false);const b='#111';rect(c,w*.49,h*.28,w*.02,h*.46,b);for(const s of [-1,1])path(c,[[w*.5,h*.62],[w*(.5+s*.05),h*.56],[w*(.5+s*.075),h*.34],[w*(.5+s*.1),h*.3],[w*(.5+s*.095),h*.52],[w*.5,h*.69]],b);path(c,[[w*.5,h*.24],[w*.525,h*.36],[w*.475,h*.36]],b)},
 stkitts(c,w,h){rect(c,0,0,w,h,'#c8102e');path(c,[[0,0],[w,0],[0,h]],'#009739');path(c,[[0,h],[0,h*.62],[w*.62,0],[w,0],[w,h*.38],[w*.38,h]],'#ffcd00');path(c,[[0,h],[0,h*.72],[w*.72,0],[w,0],[w,h*.28],[w*.28,h]],'#111');star(c,w*.32,h*.68,h*.12,'#fff',5,.4,-1.9);star(c,w*.68,h*.32,h*.12,'#fff',5,.4,-1.9)},
 nmacedonia(c,w,h){rect(c,0,0,w,h,'#d20000');const y='#ffe600',o=[w*.5,h*.5];for(const [a,b] of [[[0,0],[w*.15,0]],[[w,0],[w*.85,0]],[[0,h],[w*.15,h]],[[w,h],[w*.85,h]],[[w*.44,0],[w*.56,0]],[[w*.44,h],[w*.56,h]],[[0,h*.4],[0,h*.6]],[[w,h*.4],[w,h*.6]]])path(c,[o,a,b],y);disc(c,...o,h*.17,'#d20000');disc(c,...o,h*.14,y)}
}

// 大陸の概形(経度、緯度)。吊り看板の点描地図の下敷き。
const lands=[
 [-6,36,10,37,11,33,20,31,33,31,35,28,39,18,43,12,51,12,48,5,41,-2,39,-8,41,-15,35,-20,33,-26,27,-34,18,-34,14,-22,12,-15,13,-8,9,-1,9,4,4,6,-8,4,-13,9,-17,14,-16,21,-10,30],
 [49,-12,50,-16,47,-25,44,-24,44,-17],
 [-9,37,-9,43,-1,44,-4,48,2,51,8,54,10,58,5,60,12,66,25,71,40,67,60,69,75,73,105,77,140,73,170,70,180,66,163,60,156,51,155,58,140,54,131,43,127,39,129,35,126,35,122,40,119,38,122,31,117,23,108,21,109,12,105,9,100,13,103,2,101,4,98,10,94,17,90,22,80,15,78,8,73,18,67,25,57,26,50,30,56,25,60,22,52,16,43,13,35,28,35,36,27,37,23,37,19,42,13,45,18,40,12,41,8,44,3,42,0,39,-5,36],
 [-5,50,1,51,0,54,-3,58,-6,57,-4,54],[131,31,136,34,141,36,142,41,145,44,141,45,139,39,132,35],
 [95,5,104,-3,106,-6,102,-4],[109,1,115,6,119,5,117,-1,114,-4,110,-2],[105,-6,115,-8,112,-9,106,-8],[119,0,125,1,121,-2,123,-5,120,-5],
 [131,-1,135,-3,141,-3,147,-6,151,-10,146,-8,142,-9,138,-8,134,-4],[120,18,122,17,125,12,126,7,122,8,122,13],[80,9.6,82,8,81,6,80,6.5],
 [114,-22,122,-18,130,-12,136,-12,139,-17,142,-11,146,-19,153,-26,150,-37,141,-38,135,-33,129,-32,118,-35,115,-33],[173,-35,178,-38,175,-41,172,-44,167,-46,171,-42],
 [-168,66,-156,71,-125,70,-95,72,-82,68,-95,60,-82,55,-78,62,-65,60,-56,52,-66,45,-70,42,-76,35,-81,31,-80,25,-84,30,-97,28,-97,20,-90,21,-88,16,-83,14,-83,9,-78,9,-80,7,-86,12,-95,16,-105,20,-112,30,-117,33,-124,42,-124,49,-135,58,-150,60,-165,55],
 [-78,8,-72,12,-62,10,-50,1,-35,-6,-39,-15,-48,-27,-57,-37,-65,-42,-68,-52,-74,-50,-73,-37,-70,-18,-81,-5,-78,1],[-85,22,-75,20,-68,19,-74,18,-78,20]
]
function onLand(x,y){
 for(const p of lands){let k=false
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!==(p[j+1]>y)&&x<p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]))k=!k
  if(k)return true
 }
 return false
}
function region(id){return (c,w,h)=>{
 rect(c,0,0,w,h,'#dcebc4');const [a,b,n,s]=windows[id],m=6.4
 for(let y=26;y<h;y+=m)for(let x=m/2;x<w;x+=m)if(onLand(a+(b-a)*x/w,n+(s-n)*y/h))rect(c,x-2.4,y-2.4,4.8,4.8,'#93bf5f')
 // 上端の三色の円弧
 rect(c,0,0,w,24,'#1d62ad');disc(c,w*.18,28,30,'#8fc31f');disc(c,w*.5,30,34,'#12a5a5');disc(c,w*.82,26,28,'#0c4f9e');rect(c,0,24,w,3,'#dcebc4')
}}
const goals=['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a']

const list=[]
const slot=(name,w,h,draw)=>list.push({name,w,h,draw})
slot('map_af',192,330,region('af'));slot('map_am',192,330,region('am'));slot('map_as',192,330,region('as'))
for(const n of nations){
 slot('name_'+n.id,192,124,(c,w,h)=>{
  rect(c,0,0,w,h,'#f4f5f3')
  if(n.id==='stkitts'){text(c,'セントクリストファー・',w/2,22,17,'#222',{w:'600',max:178});text(c,'ネービス',w/2,44,18,'#222',{w:'600'});text(c,'Saint Kitts and Nevis',w/2,68,17,'#222',{w:'500',max:180})}
  else{text(c,n.jp,w/2,33,n.jp.length>8?18:25,'#222',{w:'600',max:180});text(c,n.en,w/2,65,21,'#222',{w:'500',max:180})}
  goals.forEach((f,i)=>rect(c,14+(i%9)*18.5,86+(i>8?17:0),15,15,f))
 })
 slot('flag_'+n.id,192,128,(c,w,h)=>flags[n.id](c,w,h))
}

// 入口のサイン
slot('h_tonga',768,176,(c,w,h)=>{rect(c,0,0,w,h,'#141210');shade(c,w*.72,0,w*.28,h,['#2b241d','#4a4036'],true);for(let i=0;i<11;i++)person(c,150+i*46,h,120+24*Math.sin(i*2.1),['#b9774b','#a5683f','#c48a5e'][i%3],['#7a3f22','#241c19','#8c5a2b'][i%3]);text(c,'OUR CHILDREN, OUR FUTURE',w*.44,h*.52,38,'#fff',{w:'800',max:520});text(c,'-子供たちは私たちの未来-',w*.44,h*.72,20,'#f0d23c')})
slot('h_eswatini',640,160,(c,w,h)=>{rect(c,0,0,w,h,'#eeeae0');for(const s of [0,1]){c.save();if(s){c.translate(w,0);c.scale(-1,1)}for(const [k,f] of [[150,'#3e5eb9'],[118,'#ffd900'],[104,'#b10c0c'],[60,'#fff'],[46,'#111']])path(c,[[0,0],[k*1.2,0],[0,k]],f);c.restore()}text(c,'The Kingdom of',w/2,30,30,'#222');rect(c,w/2-88,50,176,36,'#d3222b');text(c,'ESWATINI',w/2,69,27,'#fff');text(c,'WELCOMES YOU',w/2,108,32,'#222');bands2(c,w*.28,146,w*.44,14,['#d3222b','#d3222b','#d3222b','#f3c51c','#3e5eb9'])})
function bands2(c,x,y,w,h,a){a.forEach((f,i)=>rect(c,x+i*w/a.length,y,w/a.length+.5,h,f))}
slot('h_vanuatu',320,600,(c,w,h)=>{rect(c,0,0,w,h,'#17181b');for(let i=0;i<9;i++)ring(c,18+i*36,20,13,'#e9e4d8',4);const x=w/2,y=168;ring(c,x,y,112,'#f2c21a',7);ring(c,x,y,92,'#3a8f45',20);c.save();c.beginPath();c.rect(0,0,w,y);c.clip();ring(c,x,y,92,'#cf2230',20);c.restore();for(let i=0;i<24;i++){const t=i*TAU/24;path(c,[[x+42*Math.cos(t),y+42*Math.sin(t)],[x+76*Math.cos(t+.07),y+76*Math.sin(t+.07)],[x+76*Math.cos(t-.07),y+76*Math.sin(t-.07)]],'#f2c21a')}rect(c,x-84,y-20,168,40,'#17181b');text(c,'VANUATU',x,y+1,35,'#fff',{w:'900',max:158});arcText(c,'RESILIENT HEARTS',x,y,92,-Math.PI/2,1,15,'#fff');arcText(c,'EMPOWERED LIVES',x,y,92,Math.PI/2,-1,15,'#fff');text(c,'WELKAM',x,350,62,'#fff',{w:'900',max:270});text(c,'TO',x,426,62,'#fff',{w:'900'});text(c,'VANUATU',x,502,62,'#fff',{w:'900',max:290})})
function arcText(c,s,x,y,r,mid,dir,size,f){const step=.165*size/15;[...s].forEach((g,i)=>{const t=mid+dir*(i-(s.length-1)/2)*step;c.save();c.translate(x+r*Math.cos(t),y+r*Math.sin(t));c.rotate(t+dir*Math.PI/2);text(c,g,0,0,size,f);c.restore()})}
slot('h_guineabissau',768,128,(c,w,h)=>{rect(c,0,0,w,h,'#17171a');shade(c,0,8,150,86,['#2b7b73','#5fb0a4']);shade(c,w-190,8,190,86,['#5fb0a4','#2b7b73']);shade(c,170,8,390,86,['#4b2a19','#8a4a22','#3d2416'],true);const r=random(4);for(let i=0;i<26;i++)person(c,185+i*14,94,48+30*r(),['#2a1711','#6b3a20'][i%2],['#b5651d','#d08a2e','#3d6b4c','#7d2222'][i%4]);oval(c,75,50,22,34,'#4a2f22');rect(c,30,46,90,8,'#4a2f22');oval(c,w-95,50,20,30,'#4a2f22');text(c,'Republic of Guinea-Bissau',8,112,20,'#fff',{a:'left',i:'italic ',w:'600'});text(c,'ギニアビサウ共和国',w-10,112,20,'#fff',{a:'right'})})
slot('h_palau',768,190,(c,w,h)=>{shade(c,0,0,w,h,['#6fa3cf','#b9cfe0','#f1cfa9']);for(const x of [560,650,735])palm(c,x,h+140,310,'#3c4b22');text(c,'Alii',235,66,40,'#fff',{i:'italic ',font:'cursive',w:'600'});text(c,'Welcome to the Palau Pavilion!',345,118,44,'#fff',{i:'italic ',font:'cursive',w:'600',max:560})})
slot('h_seychelles',768,190,(c,w,h)=>{rect(c,0,0,w,h,'#2f4a86');for(let i=0;i<9;i++)for(let k=1;k<5;k++)ring(c,540+i*28,h+4-(i%2)*14,k*7,'#8a7cc4',2);foliage(c,w*.62,h,120,3);for(let i=0;i<9;i++)disc(c,38+i*22,42+(i%3)*22,15,'#6d9c2e');const r=random(9);for(let i=0;i<16;i++)leaf(c,600+r()*160,r()*h,90,2.2+r(),6,'#4f8f3a');oval(c,270,108,42,58,'#b5613a');oval(c,338,112,42,56,'#d38a4e');oval(c,262,62,48,24,'#26201f');rect(c,226,160,152,30,'#c0693c');rect(c,392,34,122,86,'#b8402f');for(let i=0;i<8;i++)hibiscus(c,408+(i%4)*30,56+(i>3?38:0),11,'#f2e3cf');path(c,[[560,110],[640,62],[690,58],[650,84],[720,100],[640,100]],'#f7f7f3')})
slot('h_samoa',768,128,(c,w,h)=>{shade(c,0,0,w,h,['#e4d6bd','#bfe0dd','#efdfb9']);sea(c,560,92,58,2);ridge(c,330,72,60,22,5,'#5f7d63');palm(c,120,100,86);shade(c,0,92,560,36,['#efdfb9','#d9bf8f']);text(c,'Samoa サモア',14,104,38,'#fff',{a:'left',i:'italic ',w:'800'});rect(c,560,0,208,h,'#1b2360');text(c,'Beautiful',664,34,30,'#fff',{i:'italic ',font:'cursive',w:'600'});text(c,'SAMOA',664,64,28,'#fff',{w:'800'});text(c,'VISIT US: SAMOA.TRAVEL',664,102,15,'#fff')})
slot('h_kenya',768,230,(c,w,h)=>{rect(c,0,0,w,h,'#f0ede6');const x=150,y=74;for(const [r,f] of [[66,'#7d1f1c'],[54,'#111'],[44,'#f0ede6'],[34,'#2e8a45'],[22,'#7d1f1c'],[14,'#2e8a45']])disc(c,x,y,r,f);for(let i=0;i<12;i++)disc(c,x+49*Math.cos(i*TAU/12),y+49*Math.sin(i*TAU/12),4.5,'#f0ede6');text(c,'KENYA',352,78,92,'#17181a',{w:'900',max:240});text(c,'ケニア',590,82,62,'#17181a',{w:'900'});rect(c,0,150,w,80,'#1f8a41');text(c,'LAND OF UNLIMITED POSSIBILITIES　無限の可能性の国',w/2,190,26,'#fff',{max:600})})
slot('m_suriname',640,512,(c,w,h)=>{shade(c,0,0,w,h,['#1f3f86','#5d7fb7','#b0a9b8']);const r=random(6);for(let i=0;i<16;i++)oval(c,r()*w,60+r()*160,60,13,'rgba(255,255,255,.28)');for(const x of [70,110,150,490,530,570])rect(c,x,150,20,330,'#c98f45');for(let k=0;k<3;k++)rect(c,40,140+k*26,560,17,k%2?'#d39f56':'#b97d38');for(let i=0;i<9;i++)path(c,[[230+i*22,170],[205+i*28,66],[218+i*28,66],[243+i*22,170]],'#cf984e');for(const [x,y,k] of [[196,52,1],[256,74,.9],[440,48,1.1]]){const p=(u,v)=>[x+u*k,y+v*k];path(c,[p(-4,0),p(-26,-6),p(-42,2),p(-50,-4)],null,'#e8745a',4,true);path(c,[p(-50,-4),p(-58,2),p(-52,1)],'#241a18');path(c,[p(-8,-2),p(8,-9),p(34,-4),p(12,8)],'#e8745a');path(c,[p(2,-6),p(14,-36),p(40,-44),p(24,-6)],'#d9563f');path(c,[p(14,-36),p(40,-44),p(32,-30)],'#2a1c1a');path(c,[p(32,-2),p(62,2)],null,'#d9563f',3,true)}c.save();c.translate(0,h*.6);foliage(c,w,h*.4,170,8);c.restore()})
slot('m_malawi',512,512,(c,w,h)=>{const n=8,s=w/n,r=random(21),f=['#17171a','#b5202c','#1d6b3c','#efe9dc'];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*s,y=j*s,a=Math.floor(r()*4),b=(a+1+Math.floor(r()*3))%4,k=Math.floor(r()*4);rect(c,x,y,s,s,f[a]);c.save();c.beginPath();c.rect(x,y,s,s);c.clip();if(k===0)disc(c,x,y,s,f[b]);else if(k===1){disc(c,x+s/2,y+s/2,s*.42,f[b]);disc(c,x+s/2,y+s/2,s*.2,f[a])}else if(k===2)path(c,[[x,y],[x+s,y],[x+s,y+s]],f[b]);else{disc(c,x+s,y+s,s,f[b]);disc(c,x+s,y+s,s*.5,f[a])}c.restore()}})
slot('h_trinidad',512,160,(c,w,h)=>{rect(c,0,0,w,h,'#eceae4');text(c,'Trinidad and Tobago',w/2,40,37,'#17181a',{w:'900',max:440});text(c,'The Energy of the Caribbean',w/2,80,37,'#17181a',{w:'900',max:480});text(c,'トリニダード・トバゴ カリブ海のエネルギーの源',w/2,120,21,'#17181a',{max:470})})
// 国の標語の幕。文面は会期中の館内写真で読めた物だけを入れる。読めない欧文の行は空けてある。
const motto=(rows)=>(c,w,h)=>{
 rect(c,0,0,w,h,'#f1eee6');const teal='#12a5a5',blue='#1d62ad',lime='#8fc31f',ink='#1c8f8a'
 const blob=(f,m,q)=>{c.beginPath();c.moveTo(...m);for(const a of q)c.bezierCurveTo(...a);c.closePath();c.fillStyle=f;c.fill()}
 blob(teal,[0,0],[[w*.3,0,w*.7,0,w,0],[w,h*.03,w,h*.05,w*.94,h*.05],[w*.84,h*.055,w*.8,h*.075,w*.66,h*.075],[w*.45,h*.07,w*.45,h*.015,w*.33,h*.02],[w*.16,h*.03,w*.36,h*.15,0,h*.16]])
 blob(lime,[w*.1,h*.03],[[w*.14,h*.005,w*.36,h*.005,w*.38,h*.025],[w*.27,h*.03,w*.3,h*.07,w*.22,h*.11],[w*.24,h*.07,w*.08,h*.06,w*.1,h*.03]])
 blob(blue,[w*.55,0],[[w*.62,h*.035,w*.8,h*.04,w,h*.035],[w,h*.02,w,h*.01,w,0]])
 blob(blue,[w,h*.13],[[w*.7,h*.15,w*.62,h*.21,w,h*.235],[w,h*.21,w,h*.16,w,h*.13]])
 blob(blue,[0,h*.86],[[w*.4,h*.84,w*.02,h*.92,w*.32,h*.92],[w*.72,h*.925,w*.35,h*.955,w*.55,h*.965],[w*.75,h*.975,w*.85,h*.93,w,h*.94],[w,h*.96,w,h*.98,w,h],[w*.6,h,w*.3,h,0,h]])
 blob(lime,[w*.55,h*.965],[[w*.64,h*.92,w*.82,h*.9,w,h*.895],[w,h*.91,w,h*.93,w,h*.94],[w*.86,h*.93,w*.76,h*.975,w*.55,h*.965]])
 for(const [t,x,y,z,dark,max] of rows)text(c,t,x<.5?w*.06:w*.94,h*y,z,dark?'#4a4540':ink,{a:x<.5?'left':'right',w:dark?'500':'600',max})
}
slot('v_png',300,990,motto([['人々に',0,.222,29],['活力を与え、',0,.262,29],['世界に',0,.302,29],['活力を与える',0,.342,29],['Empowering people,',0,.377,22,0,262],['empowering the world',0,.402,22,0,266],['パプアニューギニア',0,.433,15,1],['Papua New Guinea',0,.454,14,1],
 ['グレナダの精神',1,.508,31],['責任を負い、',1,.55,31],['変化を促進する',1,.592,31],['The Grenadian Spirit',1,.632,20],['Taking Responsibility and',1,.656,20,0,262],['Inspiring Change',1,.68,20],['グレナダ',1,.71,15,1],['Grenada',1,.731,14,1]]))
slot('v_palau',300,990,motto([['尾根から',1,.355,54],['岩礁まで',1,.42,54],['Ridge to Reef',1,.47,31],['パラオ',1,.503,16,1],['Palau',1,.522,15,1],['ギニアビサウ人の',1,.605,31],['未来社会の実験場',1,.645,31],['LIVING LABORATORY',1,.678,18],['ギニアビサウ',1,.735,17,1],['Guinea Bissau',1,.755,16,1]]))
// トンガの角の衝立。鯨の写真は描かず、海の色と題字だけ。
slot('m_tongasea',768,620,(c,w,h)=>{shade(c,0,0,w,h,['#3d6fc0','#1b2f86','#141d62']);text(c,'KINGDOM OF',w*.41,h*.44,30,'#eef1f8',{font:'serif',w:'600',max:200});text(c,'TONGA',w*.53,h*.525,92,'#eef1f8',{font:'serif',w:'700',max:400})
 path(c,[[w*.62,h*.45],[w*.605,h*.39],[w*.635,h*.41],[w*.65,h*.365],[w*.665,h*.41],[w*.695,h*.39],[w*.68,h*.45]],'#eef1f8')
 text(c,'××× THE TRUE SOUTH PACIFIC ×××',w*.53,h*.61,22,'#eef1f8',{w:'600',max:390})})
slot('h_ghana',640,150,(c,w,h)=>{rect(c,0,0,w,h,'#c9c6bf');c.strokeStyle='#8f8d88';c.lineWidth=3;c.strokeRect(w/2-140,8,280,50);text(c,'GHANA',w/2,35,34,'#4a4a48',{font:'serif',w:'400'});rect(c,0,72,w,5,'#a9a7a1');text(c,'FREEDOM AND JUSTICE',w/2,108,37,'#4b4b49',{font:'serif',w:'400',max:560});rect(c,0,140,w,5,'#a9a7a1')})
slot('h_burundi',512,150,(c,w,h)=>{rect(c,0,0,w,h,'#8f958f');text(c,'ようこそブルンジへ',w/2,54,31,'#3a3d3e',{w:'700'});text(c,'Welcome to BURUNDI',w/2,94,34,'#3a3d3e',{w:'700',max:330})})
slot('h_solomon',640,120,(c,w,h)=>{const r=random(5);for(let y=0;y<h;y+=9)for(let x=-40*r();x<w;){const l=24+80*r();rect(c,x,y,l,8.4,['#16233f','#24406b','#1a3055','#32547f','#101a30'][Math.floor(r()*5)]);x+=l+1}text(c,'Welcome to the Happy Isles,',w/2,40,37,'#d8bd84',{max:560});text(c,'the Solomon Islands',w/2,84,37,'#d8bd84',{max:430})})
const geo=(c,x,s,k)=>{const f=['#1f5b36','#c23a2c','#e8932b','#f1e3c3','#7da23b'];rect(c,x,0,s,s,f[k%5]);const g=f[(k+3)%5];if(k%6===0){leaf(c,x+s/2,s,s,-2,s*.22,g);leaf(c,x+s/2,s,s,-1.1,s*.22,g)}else if(k%6===1){for(let i=0;i<12;i++)path(c,[[x+s/2,s/2],[x+s/2+s*.45*Math.cos(i*TAU/12),s/2+s*.45*Math.sin(i*TAU/12)],[x+s/2+s*.45*Math.cos(i*TAU/12+.2),s/2+s*.45*Math.sin(i*TAU/12+.2)]],g);disc(c,x+s/2,s/2,s*.2,g)}else if(k%6===2){path(c,[[x+s*.46,s*.1],[x+s*.46,s*.65],[x+s*.12,s*.65]],g);path(c,[[x+s*.52,s*.1],[x+s*.88,s*.65],[x+s*.52,s*.65]],g);path(c,[[x+s*.1,s*.72],[x+s*.9,s*.72],[x+s*.74,s*.9],[x+s*.26,s*.9]],g)}else if(k%6===3){oval(c,x+s*.3,s/2,s*.17,s*.4,g);oval(c,x+s*.7,s/2,s*.17,s*.4,g);for(let i=0;i<4;i++){disc(c,x+s*.3,s*(.26+.16*i),s*.045,f[k%5]);disc(c,x+s*.7,s*(.26+.16*i),s*.045,f[k%5])}}else if(k%6===4){path(c,[[x,0],[x+s,0],[x,s]],g);path(c,[[x+s,s*.4],[x+s,s],[x+s*.4,s]],g)}else{for(let i=0;i<4;i++)path(c,Array.from({length:9},(_,j)=>[x+s*j/8,s*(.18+.22*i)+s*.05*Math.sin(j*1.6)]),null,g,s*.07,true)}}
slot('m_grenada',640,64,(c,w,h)=>{for(let i=0;i<10;i++)geo(c,i*64,64.5,i*7+1)})
slot('h_grenada',512,200,(c,w,h)=>{for(let i=0;i<8;i++)geo(c,i*64,64.5,i*7+3);rect(c,0,64,w,h-64,'#f1f0ec');text(c,'GRENADA',w/2,122,82,'#c7212f',{w:'900',max:330});text(c,'PAVILLION',w/2,178,28,'#26272a',{w:'400'})})
slot('h_kyrgyz',512,90,(c,w,h)=>{for(let i=0;i<9;i++)rect(c,0,i*10,w,10,['#6a4c37','#5d412e','#73543e'][i%3]);path(c,[[20,70],[24,36],[50,14],[84,14],[106,36],[110,70]],'#d3202c');path(c,[[42,36],[90,36]],null,'#f3e4d6',5,true);for(const x of [56,76])path(c,[[x,38],[x,62]],null,'#f3e4d6',5,true);text(c,'KYRGYZ REPUBLIC',310,46,38,'#f3efe8',{max:370})})
slot('h_srilanka',512,170,(c,w,h)=>{shade(c,0,0,w,h,['#0b3b3e','#12605f','#0a3438']);const r=random(12);for(let i=0;i<26;i++)path(c,Array.from({length:6},(_,j)=>[r()*60-30+w*(i/26),j*36]),null,'rgba(120,200,185,.35)',1.5,true);text(c,'Sri Lanka',w/2,72,92,'#d8ece4',{font:'cursive',w:'400',i:'italic ',max:380});text(c,"YOU'LL COME BACK FOR MORE",w/2,142,20,'#cfe6de',{w:'400'})})
slot('h_stkitts',448,250,(c,w,h)=>{rect(c,0,0,w,h,'#e9eaea');text(c,'St. Kitts',w/2,62,76,'#9fa9a4',{font:'serif',max:300});text(c,'and Nevis',w/2,138,72,'#9fa9a4',{font:'serif',max:330});text(c,'セントクリストファー・ネービス',w/2,206,30,'#9fa9a4',{max:400})})
slot('h_barbados',640,330,(c,w,h)=>{const r=random(31);for(let i=0;i<7;i++){rect(c,0,i*47.5,w,46,['#16305e','#1d3f77','#122749','#234a86'][i%4]);for(let k=0;k<16;k++)rect(c,r()*w,i*47.5+4+r()*38,60+120*r(),1.5,'rgba(120,170,225,.35)')}const x=150,y=150;for(let i=0;i<12;i++)path(c,[[x,y],[x+62*Math.cos(i*TAU/12-.12),y+62*Math.sin(i*TAU/12-.12)],[x+62*Math.cos(i*TAU/12+.12),y+62*Math.sin(i*TAU/12+.12)]],'#f3f3f0');disc(c,x,y,17,'#16305e');path(c,[[x-9,y+50],[x+9,y+50],[x+26,y+108],[x-26,y+108]],'#f3f3f0');text(c,'BARBADOS',382,136,66,'#f3f3f0',{w:'900',max:290});text(c,'バルバドス',360,196,46,'#f3f3f0',{w:'600'})})
slot('h_yemen',320,90,(c,w,h)=>{rect(c,0,0,w,h,'#f0ece2');text(c,'YEMEN',w/2,47,74,'#23211f',{w:'900',max:290})})
slot('h_mauritius',256,110,(c,w,h)=>{rect(c,0,0,w,h,'#f0efe9');rect(c,44,12,168,38,'#d8bf55');text(c,'MAURITIUS',w/2,32,28,'#fff',{max:150});rect(c,44,60,168,38,'#c03b32');text(c,'モーリシャス',w/2,80,25,'#fff',{max:150})})
slot('m_leopard',640,256,(c,w,h)=>{shade(c,0,0,w,h,['#3a1f86','#4a2ba0','#33207c']);c.fillStyle='#cfc6ee';ridge(c,w,h,215,50,3,'#8f82cf',22);ridge(c,w,h,240,44,8,'#241556',18);const f='#efecf6';oval(c,250,110,120,44,f,.08);oval(c,392,82,44,34,f);oval(c,426,92,20,15,f);for(const x of [372,404])oval(c,x,52,10,11,f);for(const [x,y,t] of [[160,146,.7],[205,158,.35],[330,150,-.4],[370,140,-.7]])oval(c,x,y,54,14,f,t);path(c,[[140,96],[70,110],[24,170],[42,184],[92,136],[146,124]],f);const r=random(3);for(let i=0;i<70;i++){const t=r()*TAU,q=Math.sqrt(r());ring(c,250+112*q*Math.cos(t),110+36*q*Math.sin(t),4.5,'#2a1a52',3)}disc(c,408,78,3.5,'#2a1a52');text(c,'ENDLESS MOUNTAINS,',618,196,27,'#fff',{a:'right'});text(c,'BOUNDLESS POSSIBILITIES',618,228,27,'#fff',{a:'right',max:380})})

// 展示の壁面
slot('m_tapa',512,300,(c,w,h)=>{rect(c,0,0,w,h,'#c9d2d3');for(let k=0;k<4;k++){const x=6+k*127,r=random(k+3);rect(c,x,4,119,h-8,'#c08a45');rect(c,x+7,11,105,h-22,'#5b3217');for(let j=0;j<5;j++){const y=18+j*52;for(let i=0;i<5;i++)person(c,x+20+i*20,y+44,28+14*r(),'#d9a35e',['#a26a30','#d9a35e','#8a4f22'][i%3]);path(c,[[x+10,y+46],[x+108,y+46]],null,'#d9a35e',2,true)}ridge(c,1,1,0,0,1,'#000',1)}})
slot('m_cliff',384,300,(c,w,h)=>{rect(c,0,0,w,h,'#1c2c33');sea(c,w,h,40,6);shade(c,0,40,w,h-40,['rgba(12,30,42,.8)','rgba(20,45,55,.55)']);path(c,[[0,0],[250,0],[214,70],[168,110],[176,170],[110,224],[92,300],[0,300]],'#2f3a2c');path(c,[[190,90],[240,130],[214,190],[140,250],[120,300],[176,300],[250,214],[290,150]],'rgba(235,242,243,.75)');text(c,"'EUA IS.",300,40,24,'#e6ebec',{w:'600'})})
slot('m_portrait',200,256,(c,w,h)=>{shade(c,0,0,w,h,['#7a2f22','#c5583b','#4b2219']);rect(c,82,150,36,34,'#93552f');oval(c,100,112,40,52,'#a9663c');oval(c,100,78,46,28,'#2a1711');for(const k of [-1,1]){oval(c,100+k*16,108,7.5,4,'#f3ece2');disc(c,100+k*16,108,3.4,'#1c100b');path(c,[[100+k*7,99],[100+k*17,95],[100+k*26,99]],null,'#2a1711',3,true)}path(c,[[100,108],[94,126],[104,127]],null,'#7d4423',2.5,true);path(c,[[84,139],[92,146],[108,146],[116,139],[108,142],[92,142]],'#7a2f28');path(c,[[30,256],[44,186],[100,168],[156,186],[170,256]],'#d8b48a');for(let i=0;i<7;i++)hibiscus(c,58+i*14,184+8*Math.sin(i),9,['#d62c4a','#f2efe6'][i%2])})
slot('m_mask',256,360,(c,w,h)=>{shade(c,0,0,w,h,['#3f9c93','#6cc0b4','#2c7d76']);path(c,[[60,360],[70,190],[96,90],[150,60],[190,92],[196,190],[170,280],[176,360]],'#6d706f');for(let i=0;i<8;i++)path(c,[[82+i*13,80],[78+i*15,30]],null,'#85898a',7,true);oval(c,132,170,46,70,'#8c8f8e');for(const x of [114,152])oval(c,x,160,12,5,'#2d3233');path(c,[[132,160],[124,206],[142,206]],'#5d6160');oval(c,133,230,18,7,'#3a3f40')})
slot('m_palau',512,300,(c,w,h)=>{rect(c,0,0,w,h,'#1386b0');rect(c,36,10,440,92,'#f3f1ea');text(c,'Palau has been safeguarding its culture and heritage for thousands of years,',w/2,28,13,'#3b3a38',{font:'serif',w:'400',max:420});text(c,'even through multiple occupations and two world wars.',w/2,46,13,'#3b3a38',{font:'serif',w:'400',max:420});text(c,'パラオは複数の占領時代や二度の世界大戦を乗り越え、',w/2-20,66,12,'#3b3a38',{w:'400',font:'serif'});text(c,'何千年もの間その文化と遺産を守り続けてきました。',w/2+20,83,12,'#3b3a38',{w:'400',font:'serif'});for(let i=0;i<17;i++)hibiscus(c,42+i*27,104+7*Math.sin(i*.9),14,['#e02f6b','#f39a1f','#d42a36','#f5d13b'][i%4]);const p=['#3d7a45','#4b9ac4','#c49a5c','#7a5236','#6ba2b5','#8b8f7a'];for(let i=0;i<8;i++){const x=40+(i%4)*112,y=138+(i>3?78:0);rect(c,x,y,98,64,'#0f6d91');shade(c,x+4,y+4,90,56,[p[i%6],p[(i+2)%6]]);path(c,[[x+4,y+60],[x+30,y+34],[x+52,y+46],[x+74,y+28],[x+94,y+60]],p[(i+3)%6])}})
slot('m_travel',384,256,(c,w,h)=>{rect(c,0,0,w,h,'#1386b0');rect(c,14,14,w-28,h-28,'#f3f1ea');text(c,'旅行情報',36,42,24,'#1d3e7a',{a:'left'});text(c,'TRAVEL',170,42,26,'#1d3e7a',{a:'left'});for(const [x,y,r] of [[300,80,9],[308,104,12],[296,130,16],[312,158,8],[302,184,6],[318,206,4]])oval(c,x,y,r*.7,r,'#d8a24a',.4);path(c,[[150,176],[196,120],[262,110]],null,'#1d3e7a',2,true);path(c,[[262,110],[250,106],[252,116]],'#1d3e7a')})
slot('m_bridge',384,256,(c,w,h)=>{shade(c,0,0,w,h,['#cfd6da','#b7a79c','#59454b']);path(c,[[210,256],[262,20],[274,20],[326,256],[312,256],[268,60],[224,256]],'#3f4247');for(let i=0;i<13;i++)for(const s of [-1,1])path(c,[[268,30+i*9],[268+s*(40+i*16),256]],null,'#50535a',1.6,true);rect(c,0,206,w,8,'#4a4d54');rect(c,296,48,42,28,'#fff');disc(c,317,62,8,'#c8102e')})
slot('m_ocean',512,256,(c,w,h)=>{shade(c,0,0,w,h,['#1a4aa6','#1f63c4','#123a86'],true);for(let i=1;i<7;i++)ring(c,150,128,i*30,'rgba(210,230,255,.35)',1.5);for(let i=0;i<24;i++)path(c,[[150,128],[150+190*Math.cos(i*TAU/24),128+190*Math.sin(i*TAU/24)]],null,'rgba(210,230,255,.16)',1,true);for(const [x,y,a,b] of [[180,96,26,10],[212,130,18,8],[160,170,30,9],[130,120,10,16],[236,176,12,7]])oval(c,x,y,a,b,'#7fb2ea',.5);arcText(c,'SEYCHELLES',150,128,108,-1.57,1,17,'#e6f0ff');text(c,'INDIAN OCEAN',150,238,16,'#e6f0ff');const r=random(4);for(let i=0;i<60;i++)leaf(c,300+r()*210,r()*h,14,r()*6,3,'rgba(190,220,255,.55)')})
slot('m_tradition',512,256,(c,w,h)=>{shade(c,0,0,w,h,['#f3a21f','#fcd25c','#e8661f'],true);const r=random(8);for(let i=0;i<22;i++)oval(c,r()*w,r()*150,46,13,'rgba(255,240,190,.35)');text(c,'Call of Tradition',w/2,72,64,'#2a1a14',{font:'cursive',i:'italic ',w:'400',max:450});for(let i=0;i<8;i++)person(c,40+i*62,h,104+20*Math.sin(i*2),['#4b2a1c','#6e4128'][i%2],['#c03a2b','#2f6d9c','#e7c14b','#f0ece4'][i%4])})
slot('m_pledge',384,130,(c,w,h)=>{rect(c,0,0,w,h,'#dcd9cf');text(c,'YOUR PLEDGE',w/2,28,30,'#4d8a3c');text(c,'SUSTAINABLE',w/2,64,44,'#4d8a3c',{w:'900',max:320});text(c,'FUTURE!',w/2,102,32,'#4d8a3c',{w:'900'});leaf(c,316,34,34,-1,9,'#6fae48');leaf(c,316,34,30,-.2,9,'#4d8a3c')})
slot('m_tribe',320,220,(c,w,h)=>{shade(c,0,0,w,h,['#9b9b99','#4d4d4c','#1e1e1e']);const r=random(2);for(let i=0;i<80;i++)leaf(c,r()*w,r()*110,34,r()*6,6,['#6f6f6e','#373736','#8a8a89'][i%3]);for(let i=0;i<4;i++)person(c,70+i*60,h,150-14*(i%2),'#2b2a29',['#c9c6bf','#5e5d5b'][i%2])})
slot('m_vanuatu',256,256,(c,w,h)=>{rect(c,0,0,w,h,'#cfc3a4');rect(c,8,8,w-16,h-16,'#f0ece0');for(const [x,y,s] of [['TORBA',40,0],['SANMA',72,0],['PENAMA',84,1],['MALAMPA',112,1],['SHEFA',150,0],['TAFEA',214,1]])text(c,x,s?146:92,y,12,'#26231f',{a:s?'left':'right'});for(let i=0;i<16;i++)oval(c,104+i*2.6+8*Math.sin(i*2),34+i*13,6,8,'#8bb1cb');text(c,'VANUATU',200,132,25,'#c6303a',{w:'900',max:88});disc(c,52,200,34,'#17181b');ring(c,52,200,34,'#c6303a',3);path(c,[[30,206],[44,190],[62,194],[68,210],[52,222],[36,220]],'#f2c21a');disc(c,206,56,28,'#17181b');text(c,'VANUATU',206,57,9,'#f2c21a')})
slot('m_redband',512,48,(c,w,h)=>{rect(c,0,0,w,h,'#b3202c');for(let i=0;i<32;i++){path(c,[[i*16,40],[i*16+8,26],[i*16+16,40]],null,'#e9a9a2',2,true);path(c,[[i*16+8,6],[i*16+13,13],[i*16+8,20],[i*16+3,13]],null,'#e9a9a2',1.6)}})
slot('m_rock',512,300,(c,w,h)=>{shade(c,0,0,w,h,['#3f74b9','#8db6dd','#d8e3ea']);const r=random(17);for(let i=0;i<14;i++)oval(c,r()*w,20+r()*110,60,14,'rgba(255,255,255,.55)');path(c,[[0,300],[40,210],[130,128],[250,92],[360,126],[460,214],[512,300]],'#a88a72');for(let i=0;i<20;i++)path(c,[[60+i*21,300],[110+i*15,160+18*Math.sin(i)]],null,'rgba(80,60,50,.35)',2,true);rect(c,0,0,w,14,'#c3202e')})
slot('m_invest',512,200,(c,w,h)=>{rect(c,0,0,w,h,'#f1f0ec');rect(c,10,10,200,22,'#a51c2a');text(c,'INVESTMENT OPPORTUNITIES',110,21,14,'#fff',{max:190});rect(c,280,10,150,22,'#a51c2a');text(c,'KEY MILESTONES',355,21,14,'#fff');rect(c,280,126,150,22,'#a51c2a');text(c,'ENGAGE WITH US',355,137,14,'#fff');['農業','情報通信','観光','鉱業','エネルギー'].forEach((s,i)=>text(c,s,18,56+i*24,16,'#2c2a28',{a:'left',w:'500'}));oval(c,180,110,40,60,'#c4413b');oval(c,180,70,18,22,'#4b2a1c');rect(c,0,192,w,8,'#a51c2a')})
slot('m_bolivia',256,170,(c,w,h)=>{rect(c,0,0,w,h,'#c9c7c0');const y=42;rect(c,56,20,40,44,'#c8302c');rect(c,64,30,24,8,'#f2d24a');rect(c,64,46,24,8,'#f2d24a');rect(c,106,20,40,44,'#e7b52c');ring(c,126,y,12,'#5b4a33',6);rect(c,156,20,40,44,'#3f8a50');star(c,176,y,17,'#f2d24a',8,.5);text(c,'BOLIVIA',w/2,112,56,'#1d2a52',{w:'900',max:220})})
slot('m_weave',256,128,(c,w,h)=>{const f=['#d42a5c','#2b56b5','#f0b429','#2f9a55','#7a2a86','#e8622a','#f1ede2'];for(let y=0;y<h;y+=4)rect(c,0,y,w,4,f[(y/4*3+(y>60?2:0))%7]);for(let i=0;i<16;i++)for(const y of [28,84])path(c,[[i*16+8,y],[i*16+15,y+8],[i*16+8,y+16],[i*16+1,y+8]],f[(i+2)%7])})
slot('m_canopy',384,192,(c,w,h)=>{const f=['#c9dfe6','#f0c93c','#d9477a','#58a65c','#4076c4','#f3f1ea','#8b4fa3','#e8832b'];const r=random(14);for(let i=0;i<8;i++)for(let j=0;j<4;j++){rect(c,i*48,j*48,48,48,f[Math.floor(r()*8)]);const g=f[Math.floor(r()*8)];if((i+j)%3===0)path(c,[[i*48+24,j*48+4],[i*48+44,j*48+24],[i*48+24,j*48+44],[i*48+4,j*48+24]],g);else for(let k=0;k<3;k++)rect(c,i*48,j*48+6+k*15,48,6,g)}})
slot('m_kenyamap',200,280,(c,w,h)=>{rect(c,0,0,w,h,'#2f9a48');rect(c,10,10,w-20,h-20,'#f3f1ea');path(c,[[66,70],[104,60],[150,76],[146,134],[158,168],[122,206],[60,160]],'#d2703a');path(c,[[66,70],[104,60],[102,120],[62,132]],'#3f8f4e');path(c,[[102,120],[146,134],[158,168],[122,206]],'#c23a2c');path(c,[[24,40],[44,34],[56,60],[42,92],[32,66]],'#333');text(c,'KENYA',100,238,30,'#26231f',{w:'900'})})
slot('m_coffee',320,300,(c,w,h)=>{shade(c,0,0,w,h,['#e8a13a','#6fa23c','#3f8f3c'],true);const r=random(7);for(let i=0;i<60;i++)leaf(c,r()*170,r()*h,46,r()*6,10,['#3f7a2f','#8ab13c'][i%2]);for(let i=0;i<34;i++)disc(c,r()*150,170+r()*120,8,'#c5302a');oval(c,92,112,40,50,'#6b3a22');oval(c,92,72,50,24,'#c0322c');path(c,[[82,130],[92,137],[104,130]],null,'#fff',5,true);path(c,[[168,56],[300,56],[316,96],[300,136],[168,136]],'#f3f1ea');text(c,'Kenya coffee,',232,76,20,'#2f6d34',{w:'700'});text(c,'where every cup',232,98,18,'#2f6d34',{w:'700'});text(c,'is a journey',232,119,18,'#2f6d34',{w:'700'})})
slot('m_touch',200,320,(c,w,h)=>{rect(c,0,0,w,h,'#12151c');for(let i=0;i<6;i++){const x=56+(i%2)*88,y=60+Math.floor(i/2)*92;ring(c,x,y,32,'#e6e9ee',2);if(i%3===0){path(c,[[x-14,y+12],[x,y-16],[x+14,y+12]],null,'#e6e9ee',2)}else if(i%3===1)ring(c,x,y,14,'#e6e9ee',2);else rect(c,x-14,y-9,28,18,'#4a5160')}})
slot('h_suriname',320,80,(c,w,h)=>{rect(c,0,0,w,h,'#e9e8e4');text(c,'SURINAME',w/2,42,54,'#26282b',{font:'serif',max:300})})
slot('m_monkey',320,200,(c,w,h)=>{shade(c,0,0,w,h,['#3f9a3c','#7cc04a','#1f5a2c']);foliage(c,w,h,50,5);path(c,[[0,160],[320,140],[320,166],[0,190]],'#5b3f2a');oval(c,170,118,44,36,'#d98a2b',-.3);disc(c,210,76,24,'#e9e2cf');oval(c,210,64,24,14,'#2c241d');for(const x of [202,218])disc(c,x,76,3.6,'#1c1712');oval(c,212,86,8,6,'#3d2c22');path(c,[[132,130],[70,160],[44,196]],null,'#c4761f',12,true)})
slot('m_frieze',512,64,(c,w,h)=>{const f=['#b5202c','#1d6b3c','#efe9dc'];rect(c,0,0,w,h,'#17171a');for(let i=0;i<16;i++){const x=i*32+16;if(i%4===0){ring(c,x,32,12,f[0],5);disc(c,x,32,4,f[2])}else if(i%4===1){leaf(c,x,56,46,-1.9,9,f[1]);leaf(c,x,56,46,-1.2,9,f[1])}else if(i%4===2)for(let k=0;k<4;k++)path(c,[[x-12,14+k*12],[x+12,14+k*12]],null,f[2],3,true);else{disc(c,x,20,9,f[0]);disc(c,x,44,9,f[1])}}})
slot('m_energy',512,100,(c,w,h)=>{rect(c,0,0,w,h,'#d5d3cd');text(c,'Experience the Energy!',w/2,40,46,'#17181a',{w:'900',max:470});text(c,'このパワー、いざ体験しよう!',w/2,80,23,'#17181a')})
slot('m_investtt',400,86,(c,w,h)=>{rect(c,0,0,w,h,'#d5d3cd');text(c,'Invest in T&T',w/2,45,48,'#17181a',{w:'900'})})
slot('m_carnival',256,300,(c,w,h)=>{shade(c,0,0,w,h,['#2a1c56','#a3216a','#f0702a']);const r=random(6),f=['#f2c21a','#e02f6b','#28b3c4','#8f3fc0','#f0702a'];for(let i=0;i<46;i++)leaf(c,128,130,60+90*r(),r()*TAU,9,f[i%5]);oval(c,128,150,24,58,'#7a4128');oval(c,128,86,17,22,'#7a4128');for(const s of [-1,1])path(c,[[128+s*18,120],[128+s*80,62],[128+s*88,70],[128+s*22,142]],'#7a4128')})
slot('m_cocoa',384,240,(c,w,h)=>{shade(c,0,0,w,h,['#8c6f74','#b99a92','#5f4648']);const r=random(9);for(let i=0;i<5;i++)oval(c,70+i*64,60+30*Math.sin(i*2),44,30,'rgba(230,210,205,.45)',.4);path(c,[[90,150],[250,110],[320,156],[150,214]],'#6d3a26');path(c,[[90,150],[150,214],[150,226],[90,166]],'#4b2417');path(c,[[150,214],[320,156],[320,170],[150,226]],'#582c1c');for(let i=0;i<40;i++)disc(c,110+r()*190,130+r()*60,2.4,'#3c1d12')})
slot('m_bamboo',200,400,(c,w,h)=>{shade(c,0,0,w,h,['#c9d95c','#7ea32f','#3f5f1c']);for(let i=0;i<14;i++)path(c,[[100+(i-7)*16,400],[100+(i-7)*30,200],[100+(i-7)*58,-10]],null,['#5f7f22','#9db63c','#476217'][i%3],6,true)})
slot('m_hummingbird',200,400,(c,w,h)=>{shade(c,0,0,w,h,['#8fa03c','#c9b84a','#5b6c25']);oval(c,96,230,44,96,'#2f8f5a',.35);oval(c,124,122,32,34,'#1f9a8f');path(c,[[146,112],[196,84],[150,124]],'#1f2a24');disc(c,132,116,5,'#111');for(let i=0;i<9;i++)leaf(c,88,190,150,1.7+i*.07,9,['#2a7f86','#3fae6a'][i%2]);path(c,[[60,300],[30,390],[76,380],[96,316]],'#1c5f57')})
slot('m_country',512,110,(c,w,h)=>{rect(c,0,0,w,h,'#cdb58e');text(c,'A Country of',w/2,20,27,'#2b2721');text(c,'Possibilities and Empowerment',w/2,52,29,'#2b2721',{max:470});text(c,'可能性とエンパワーメントの国',w/2,88,25,'#2b2721')})
slot('m_ict',400,110,(c,w,h)=>{rect(c,0,0,w,h,'#cdb58e');text(c,'Information',w/2,20,25,'#2b2721');text(c,'Communication Technology',w/2,50,25,'#2b2721',{max:370});text(c,'情報通信技術',w/2,86,25,'#2b2721')})
// マラウイの縦幕と湖の年表。実写で読めた見出しと年代だけを入れ、本文は書かない
slot('m_trade',190,500,(c,w,h)=>{
 rect(c,0,0,w,h,'#f1efe8');rect(c,0,58,w,172,'#dcdcc6');rect(c,0,56,w,3,'#1f4a3a');disc(c,w/2,58,31,'#f6f5ef');ring(c,w/2,58,31,'#4a4c48',3);ring(c,w/2,58,21,'#4a4c48',1.5);path(c,[[86,72],[88,50],[100,42],[108,52],[100,66],[96,74]],'#2f5a40');disc(c,102,68,7,'#c23a2f')
 text(c,'TRADE',w/2,146,46,'#1f4a3a',{w:'600',max:158});text(c,'Opportunities',w/2+8,180,25,'#c8322b',{font:'cursive',max:140});path(c,[[28,206],[80,196],[166,197],[80,201]],'#c8322b');text(c,'ENJOY ORGANIC PRODUCTS FROM',w/2,256,12,'#3a4a42',{max:166});text(c,'THE WARM HEART OF AFRICA',w/2,274,12,'#3a4a42',{max:156})
 for(const [x,y,a,b,f,g] of [[36,322,50,44,'#2e2219','#6b4226'],[92,336,54,34,'#2a2320','#120f10'],[44,370,44,34,'#d8c7a0','#8a5a30'],[92,374,42,46,'#c9602a','#e0a02f'],[138,384,34,30,'#a84a22','#7a2f1a'],[50,408,40,32,'#e6dcc4','#c9a25a'],[130,418,40,30,'#d9c9a4','#4f7a3a']]){rect(c,x,y,a,b,f);oval(c,x+a/2,y+b*.58,a*.3,b*.26,g)}
 rect(c,0,474,w,8,'#1f4a3a')
})
slot('m_lake',680,345,(c,w,h)=>{
 rect(c,0,0,w,h,'#f4f5f1');rect(c,0,124,w,221,'#d3e2ea');path(c,[[0,250],[120,226],[260,262],[420,224],[560,258],[680,232],[680,345],[0,345]],'#c4d6d2');text(c,'DEVELOPMENTAL ASPECT OF LAKE MALAWI',w/2,38,27,'#25643c',{w:'700',max:512});rect(c,80,72,530,1.5,'#7f9fc0');text(c,'マラウイ湖の開発的側面',w/2,92,21,'#1f5a9c',{w:'700'})
 const X=i=>66+i*110,b='#2f6fc0';for(let i=0;i<6;i++){const x=X(i),up=i%2===0;path(c,up?[[x-52,250],[x-52,140],[x+54,140],[x+54,334]]:[[x-56,334],[x+54,334],[x+54,140]],null,b,3,true);const y=up?140:334;disc(c,x,y,10,b);text(c,String(i+1),x,y,13,'#fff',{w:'700'})}
 const E=[['120 MILLION','YEARS AGO','1億2千万年前'],['25 TO 30 MILLION','YEARS AGO','2千5百万年前~3千万年前'],['50,000 TO 10,000','YEARS AGO','5万年前~1万年前'],['1000 TO 3,000','YEARS AGO','1千年前~3千年前'],['1000 TO 3,000','YEARS AGO','1千年前~3千年前'],['16th CENTURY','','16世紀']]
 E.forEach(([a,d,j],i)=>{const x=X(i),up=i%2===0,en=up?290:158,jp=up?162:300;text(c,a,x,en,11,'#3b4a52',{w:'700',max:98});if(d)text(c,d,x,en+13,11,'#3b4a52',{w:'700',max:98});text(c,j,x,jp,11,'#274f78',{w:'700',max:98})
  c.save();c.translate(x,234);c.rotate([-.07,.12,-.02,.1,-.06,.05][i]);rect(c,-44,-32,88,64,'#fbfaf6');rect(c,-39,-27,78,54,['#5a3a22','#0f1a33','#cdbf9c','#8f9aa0','#d8d4c8','#3f7a35'][i]);c.beginPath();c.rect(-39,-27,78,54);c.clip()
  if(i===0){path(c,[[-34,8],[-14,-8],[8,-6],[30,-20]],null,'#d9b98a',5,true);for(let k=0;k<6;k++)path(c,[[-16+k*6,-6],[-18+k*6,14]],null,'#d9b98a',2,true)}
  if(i===1){disc(c,0,0,25,'#24599a');path(c,[[-6,-20],[12,-14],[10,2],[2,20],[-6,6],[-14,-4]],'#8a6a3a')}
  if(i===2)for(let k=0;k<5;k++){path(c,[[-28+k*13,12-k*4],[-22+k*13,2-k*4],[-14+k*13,6-k*4]],null,'#a8542c',3,true)}
  if(i===3){path(c,[[-22,8],[22,8],[14,14],[-14,14]],'#1d1a18');path(c,[[-4,8],[-2,-12],[4,8]],'#1d1a18');path(c,[[-2,-8],[18,-20]],null,'#1d1a18',2,true)}
  if(i===4){for(let k=0;k<4;k++)path(c,[[-32+k*11,16],[-28+k*11,-18],[-22+k*11,16]],'#4a2a1c');for(let k=0;k<5;k++)path(c,[[14+k*5,-14],[14+k*5,16]],null,'#5a3a28',2,true)}
  if(i===5)for(let k=0;k<4;k++){oval(c,-26+k*18,2,5,17,'#e0c23f',.15);leaf(c,-26+k*18,18,34,-1.9+k*.2,6,'#2c5f28')}
  c.restore();disc(c,x,203,5,'#c8322b')})
})
slot('m_empower',320,92,(c,w,h)=>{rect(c,0,0,w,h,'#4a3626');text(c,'Empowering',w/2,16,17,'#efe3c8');text(c,'Ghana Through Technology',w/2,38,17,'#efe3c8',{max:290});text(c,'テクノロジーをガーナの力に',w/2,68,19,'#efe3c8',{max:290})})
slot('m_explore',400,90,(c,w,h)=>{rect(c,0,0,w,h,'#cdb58e');text(c,'Explore a Nation Called Ghana',w/2,28,26,'#2b2721',{max:370});text(c,'ガーナという国を知ろう',w/2,64,26,'#2b2721')})
slot('m_made',300,90,(c,w,h)=>{rect(c,0,0,w,h,'#cbb796');text(c,'Made-in-Ghana Products',w/2,28,22,'#2b2721',{max:270});text(c,'メイド・イン・ガーナ製品',w/2,62,22,'#2b2721',{max:270})})
slot('m_akwaaba',320,150,(c,w,h)=>{rect(c,0,0,w,h,'#f3f1ec');path(c,[[0,110],[120,140],[230,150],[0,150]],'#cf0921');path(c,[[0,124],[110,146],[200,150],[0,150]],'#fcd20f');path(c,[[0,138],[70,150],[0,150]],'#006b3d');text(c,'Akwaaba!',104,52,38,'#1e1c1a',{font:'cursive',i:'italic ',w:'500',max:180});text(c,'Welcome!',104,86,20,'#1e1c1a',{w:'500'});person(c,256,150,124,'#6b3a22','#e8b52a')})
slot('m_zigzag',320,96,(c,w,h)=>{rect(c,0,0,w,h,'#ece6d8');for(let k=0;k<5;k++)path(c,Array.from({length:21},(_,i)=>[i*16,12+k*20+(i%2?-8:8)]),null,['#1c1a18','#a3302a','#1c1a18','#7a4a22','#a3302a'][k],8,true)})
slot('m_tanganyika',384,300,(c,w,h)=>{shade(c,0,0,w,h,['#8bb9dc','#e2ebef']);ridge(c,w,h,120,46,9,'#5d7a68');ridge(c,w,h,138,26,4,'#3f6048');shade(c,0,138,w,162,['#4e86bf','#274f8f']);text(c,'TANGANYIKA LAKE',w/2,274,20,'#d03a2e')})
slot('m_provinces',200,260,(c,w,h)=>{rect(c,0,0,w,h,'#e8a26c');text(c,'ADMINISTRATIVE DIVISION OF BURUNDI',w/2,28,12,'#3a2a20',{max:184});path(c,[[60,90],[104,70],[118,112],[66,128]],'#f2d43a');path(c,[[104,70],[156,84],[150,150],[118,112]],'#3a9b4e');path(c,[[66,128],[118,112],[150,150],[96,168]],'#5b3a86');path(c,[[66,128],[96,168],[84,226],[48,180]],'#d2432f');path(c,[[96,168],[150,150],[132,206],[84,226]],'#e87f2c')})
slot('m_pitons',640,300,(c,w,h)=>{shade(c,0,0,w,h,['#2f7fb8','#8fc3dd','#dfeaea']);path(c,[[20,220],[110,70],[160,30],[206,82],[270,170],[320,220]],'#3f5a63');path(c,[[160,30],[206,82],[270,170],[320,220],[200,220]],'#2f4850');path(c,[[290,220],[380,120],[430,72],[474,118],[560,196],[620,220]],'#4b6970');path(c,[[430,72],[474,118],[560,196],[620,220],[450,220]],'#38545b');shade(c,0,216,w,84,['#2b7da6','#1d5d8d']);text(c,'SAINT LUCIA',w*.47,74,70,'#e7dcc4',{w:'700',max:440})})
slot('m_faces',512,300,(c,w,h)=>{shade(c,0,0,w,h,['#1c5fae','#2b3a63','#8c2a2a'],true);for(const [x,s] of [[70,1.15],[190,.95]]){oval(c,x,150,62*s,86*s,'#5b3322');oval(c,x,76,62*s,38*s,'#1a1210');for(const k of [-1,1])oval(c,x+k*24*s,140,11,6,'#f0e9df');path(c,[[x-26*s,190],[x,204],[x+26*s,190],[x,196]],'#f4efe6')}const r=random(8),f=['#e0322c','#f2c21a','#2f9a55','#f2f0ea','#2f6fc0','#f07c22'];for(let i=0;i<120;i++)leaf(c,390+r()*70-35,170+r()*110,60+70*r(),-2.8+2.5*r(),10,f[i%6]);oval(c,392,160,26,34,'#6b3c26')})
slot('m_swell',512,96,(c,w,h)=>{shade(c,0,0,w,h,['#1b6fa8','#0f4a80','#0b335e']);const r=random(3);for(let i=0;i<70;i++){const x=r()*w,y=r()*h;path(c,[[x,y],[x+18,y-5],[x+40,y]],null,'rgba(190,225,240,.55)',1.6,true)}})
slot('m_engraved',512,528,(c,w,h)=>{
 rect(c,0,0,w,h,'#b18e70');const r=random(12);for(let i=0;i<520;i++)rect(c,r()*w,r()*h,2+4*r(),1.6+2*r(),i%3?'rgba(92,62,42,.2)':'rgba(236,214,184,.3)')
 const l='#4c3323',L=(p,k=2.6,f)=>path(c,p,f,l,k,true),cv=(p,k=2.6)=>{c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=l;c.lineWidth=k;c.stroke()},half=(x,y,q,k)=>L(Array.from({length:25},(_,i)=>[x-q*Math.cos(i*Math.PI/24),y-q*Math.sin(i*Math.PI/24)]),k)
 // 丸屋根と星形の格子
 half(256,168,150,3.4);half(256,168,136,2.6);half(256,168,122,2.4);for(let j=0;j<5;j++){const x=256+(j-2)*50,y=112+Math.abs(j-2)*18;for(let i=0;i<6;i++){const a=i*TAU/6+.52,q=(t,u)=>[x+u*Math.cos(t),y+u*Math.sin(t)];L([[x,y],q(a-.52,17),q(a,29),q(a+.52,17),[x,y]],2)}}
 // 段状の街並みと窓
 L([[0,96],[34,96],[34,84],[62,84],[62,128],[104,128],[104,150],[150,150],[150,214]],3);L([[14,206],[14,136],[78,136],[78,158],[132,158],[132,206]],2.6);for(let i=0;i<9;i++){c.strokeStyle=l;c.lineWidth=2;c.strokeRect(24+(i%5)*23,168+(i>4?20:0),7,11)}for(let i=0;i<6;i++)L([[0,216+i*7],[60,208+i*8],[128,222+i*6],[168,238+i*4]],2)
 // 三角の光
 L([[256,150],[96,372]],4);L([[256,150],[424,392]],4);L([[256,172],[128,356]],2.4);L([[256,172],[398,382]],2.4);for(let i=0;i<9;i++){L([[334+i*9,96+i*5],[334+i*9,262+i*13]],2)}
 // 冠の人物
 path(c,[[202,340],[214,318],[240,306],[240,286],[272,286],[272,306],[300,318],[314,342],[322,446],[196,446]],'#bd9a7b',l,3.4);oval(c,256,250,25,33,'#c3a182');ring(c,256,250,29,l,2);for(let i=0;i<13;i++){const a=Math.PI*(1.08+i*.07);path(c,[[256+27*Math.cos(a),244+30*Math.sin(a)],[256+37*Math.cos(a),244+42*Math.sin(a)]],null,l,3,true)}half(256,240,38,3);half(256,238,27,2.4);for(let i=0;i<8;i++)oval(c,256+9*Math.cos(i*TAU/8),190+9*Math.sin(i*TAU/8),4,7,l,i*TAU/8+1.57);disc(c,256,190,3,'#c3a182')
 for(const k of [-1,1]){L([[256+k*5,240],[256+k*11,237],[256+k*18,240]],2.4);oval(c,256+k*11,246,5,2.6,l);cv([256+k*40,236,256+k*66,218,256+k*74,262,256+k*48,262],2.6);cv([256+k*50,286,256+k*84,268,256+k*88,310,256+k*58,302],2.6)}L([[256,244],[253,260],[259,261]],2);L([[248,270],[256,273],[264,270]],2.4);for(let i=0;i<8;i++)disc(c,234+i*6.3,281+7*Math.sin(i*Math.PI/7),2.2,l)
 // 胸元の枝葉
 for(const [x,y,t,n] of [[256,436,-1.9,.9],[256,436,-1.2,.9],[250,404,-2.4,.6],[264,404,-.7,.6],[256,420,-1.55,1.1]]){const X=x+92*n*Math.cos(t),Y=y+92*n*Math.sin(t);L([[x,y],[X,Y]],3);for(let i=1;i<6;i++){const u=x+(X-x)*i/6,v=y+(Y-y)*i/6;leaf(c,u,v,20,t+.8,5,l);leaf(c,u,v,20,t-.8,5,l)}}
 // 左の竜血樹と環のある角、右の珈琲の実と大葉
 for(let i=0;i<13;i++){const a=-2.9+i*.24,X=70+78*Math.cos(a),Y=338+84*Math.sin(a);cv([66,392,66,356,(70+X)/2,(338+Y)/2+14,X,Y],3);for(const k of [-.3,.3])L([[(66+X)/2,(352+Y)/2],[X+16*Math.cos(a+k*2),Y+16*Math.sin(a+k*2)]],2)}cv([44,528,52,440,58,420,62,380],4);cv([92,528,84,440,82,420,78,380],4);cv([92,366,104,290,166,262,222,276],3);cv([104,388,126,312,172,288,224,292],3);for(let i=0;i<11;i++){const t=i/10;L([[98+122*t,340-68*Math.sin(t*1.6)],[108+116*t,362-72*Math.sin(t*1.55)]],2)}
 for(let i=0;i<17;i++){const x=444+22*((i%4)-1.2)+((i>>2)%2)*10,y=196+(i>>2)*20;disc(c,x,y,10,'#b9967a');ring(c,x,y,10,l,2.4);disc(c,x,y,2,l)}for(const [x,y,t,q] of [[420,170,-.6,86],[430,300,.3,92],[404,316,1.3,86],[470,320,1.9,84],[24,470,-.9,70],[30,500,-.2,74]]){const a=Math.cos(t),b=Math.sin(t),m=(u,v)=>[x+a*u-b*v,y+b*u+a*v];cv([x,y,...m(q*.3,20),...m(q*.7,18),...m(q,0)],2.8);cv([x,y,...m(q*.3,-20),...m(q*.7,-18),...m(q,0)],2.8);L([[x,y],m(q,0)],2);for(let i=1;i<6;i++){L([m(q*i/7,0),m(q*(i+1)/7,10)],1.8);L([m(q*i/7,0),m(q*(i+1)/7,-10)],1.8)}}
 // 下段の街と衣の襞
 L([[120,528],[120,488],[160,488],[160,466],[226,466],[226,480],[300,480],[300,528]],3);L([[150,466],[150,448],[196,448],[196,466]],2.6);for(let i=0;i<8;i++){c.strokeStyle=l;c.lineWidth=2;c.strokeRect(130+i*21,498,8,14)}for(let i=0;i<8;i++)cv([330+i*12,356+i*4,352+i*10,420,330+i*13,470,308+i*20,528],2.4);for(let i=0;i<7;i++)L([[340,372+i*22],[432,392+i*20]],1.4)
})
slot('m_stained',256,220,(c,w,h)=>{rect(c,0,0,w,h,'#3d2618');const f=['#e8622a','#2f9a55','#f2c21a','#2b6fb5','#c8302c'],r=random(5);for(let i=0;i<14;i++)for(let j=0;j<6;j++){const x=10+i*18.5,y=16+j*36+(i%2)*16;oval(c,x,y,8,12,f[Math.floor(r()*5)],.4*(i%3-1));ring(c,x,y,13,'#6b452b',2.4)}})
slot('m_shurfa',256,340,(c,w,h)=>{rect(c,0,0,w,h,'#eeece6');text(c,'アルショルファ',90,54,25,'#1f1d1b',{max:160});text(c,'الشُّرفة',208,24,24,'#1f1d1b',{w:'700'});const f=['#a9774b','#6b93b5','#3f7f9c','#b58a5a','#7f8f56','#c49a6a'];for(let j=0;j<5;j++)for(let i=0;i<3;i++){const x=22+i*74,y=82+j*50;shade(c,x,y,58,42,[f[(i+j*2)%6],f[(i*2+j+3)%6]]);if((i+j)%2)for(let k=0;k<4;k++)rect(c,x+6+k*13,y+12+5*(k%2),10,30-5*(k%2),'#8a5f3c');else ridge2(c,x,y,58,42,f[(i+j+1)%6])}})
function ridge2(c,x,y,w,h,f){path(c,[[x,y+h],[x+w*.25,y+h*.5],[x+w*.45,y+h*.7],[x+w*.7,y+h*.35],[x+w,y+h*.75],[x+w,y+h]],f)}
slot('m_carved',256,220,(c,w,h)=>{rect(c,0,0,w,h,'#efede7');for(const [x,y,a,b] of [[10,10,70,90],[92,10,72,60],[176,10,70,90],[10,112,70,98],[92,82,72,128],[176,112,70,98]]){rect(c,x,y,a,b,'#d6d2c8');for(let i=6;i<a-6;i+=12)for(let j=6;j<b-6;j+=12){path(c,[[x+i+6,y+j],[x+i+12,y+j+6],[x+i+6,y+j+12],[x+i,y+j+6]],(i+j)%24?'#aaa59a':'#8f897d')}}})
slot('m_medallion',300,96,(c,w,h)=>{rect(c,0,0,w,h,'#f0ede6');text(c,'アルメドマーク',78,48,20,'#1f1d1b',{max:140});text(c,'アルヌーラ',222,48,20,'#1f1d1b',{max:120})})
slot('m_tanab',300,96,(c,w,h)=>{rect(c,0,0,w,h,'#f0ede6');text(c,'アルトナブ',78,48,20,'#1f1d1b',{max:140});text(c,'アルシャークス',222,48,20,'#1f1d1b',{max:130})})
slot('m_mauritius',512,256,(c,w,h)=>{shade(c,0,0,w,h,['#3f7fb5','#e9b48a','#c9cfd0']);ridge(c,w,h,120,64,6,'#3f5666');path(c,[[300,130],[350,50],[388,44],[430,130]],'#33485a');sea(c,w,h,128,5);rect(c,50,40,130,30,'#d8bf55');text(c,'MAURITIUS',115,56,21,'#fff');rect(c,50,76,130,30,'#c03b32');text(c,'モーリシャス',115,92,19,'#fff')})
slot('m_aquarium',384,180,(c,w,h)=>{shade(c,0,0,w,h,['#2a35ff','#1b22d8','#0b0f7d']);const r=random(11);for(let i=0;i<26;i++){const x=20+r()*344,y=112+r()*50;for(let k=0;k<6;k++)oval(c,x+20*r()-10,y+22*r()-11,8+9*r(),6+8*r(),['#3b46b8','#5a49c9','#2f8fb5','#7a59d0','#1c2a7d'][i%5])}for(let i=0;i<8;i++){const x=40+i*42,y=40+36*r();oval(c,x,y,10,5,['#f2c21a','#3ad0ff','#e8622a'][i%3]);path(c,[[x-9,y],[x-17,y-5],[x-17,y+5]],['#f2c21a','#3ad0ff','#e8622a'][i%3])}rect(c,0,164,w,16,'#dfe6f2')})
slot('m_lanka',256,320,(c,w,h)=>{shade(c,0,0,w,h,['#0d4f7a','#137a9a','#0a3a63']);text(c,'Sri Lanka',w/2,34,38,'#cfe9ee',{font:'cursive',i:'italic ',w:'400'});oval(c,130,170,30,86,'#0a2f52',.35);path(c,[[104,240],[70,284],[120,262]],'#0a2f52');path(c,[[160,150],[210,170],[162,182]],'#0a2f52');for(let k=0;k<5;k++)path(c,Array.from({length:15},(_,i)=>[i*19,276+k*10+7*Math.sin(i*.8+k*.5)]),null,'#e6f3f5',2,true)})
slot('m_tea',256,200,(c,w,h)=>{shade(c,0,0,w,h,['#a9d28a','#4d9a3f','#2f6f2c']);for(let k=0;k<11;k++)path(c,Array.from({length:9},(_,i)=>[i*32,40+k*15+10*Math.sin(i*.7+k*.4)]),null,k%2?'#6fb04a':'#2f6f2c',7,true);rect(c,60,16,136,54,'rgba(20,70,40,.85)');text(c,'CEYLON TEA',w/2,43,21,'#fff')})
const scroll=(c,x,y,s,f,w)=>{for(const k of [-1,1])for(const m of [-1,1]){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+k*s*.1,y+m*s*.5,x+k*s*.5,y+m*s*.5,x+k*s*.42,y+m*s*.22);c.bezierCurveTo(x+k*s*.36,y+m*s*.06,x+k*s*.2,y+m*s*.14,x+k*s*.25,y+m*s*.27);c.strokeStyle=f;c.lineWidth=w;c.stroke()}}
slot('m_feltbw',384,384,(c,w,h)=>{rect(c,0,0,w,h,'#cfc3ad');for(let i=0;i<3;i++)for(let j=0;j<3;j++)scroll(c,64+i*128,64+j*128,128,'#1d1a18',15)})
slot('m_feltred',384,200,(c,w,h)=>{rect(c,0,0,w,h,'#c8301f');for(let i=0;i<4;i++)for(let j=0;j<2;j++)scroll(c,48+i*96,50+j*100,96,j%2?'#f0a03a':'#f3c98a',5);for(let i=0;i<48;i++)rect(c,i*8,186,4,14,'#8c1a18')})
slot('m_shyrdak',384,300,(c,w,h)=>{rect(c,0,0,w,h,'#e07a28');rect(c,20,20,w-40,h-40,'#a81f24');for(let i=0;i<4;i++)for(let j=0;j<3;j++)scroll(c,62+i*87,64+j*86,82,'#e8a03a',8);for(let i=0;i<24;i++){path(c,[[i*16,20],[i*16+8,4],[i*16+16,20]],'#8c1a18');path(c,[[i*16,h-20],[i*16+8,h-4],[i*16+16,h-20]],'#8c1a18')}})
slot('m_suzani',256,256,(c,w,h)=>{rect(c,0,0,w,h,'#1f2a5c');for(let i=0;i<3;i++)for(let j=0;j<3;j++){scroll(c,44+i*84,44+j*84,82,'#f0902c',11);disc(c,44+i*84,44+j*84,8,'#c8302c')}})
slot('m_rwanda',512,96,(c,w,h)=>{const f=['#e9a227','#2f6fb0','#5d9a3c','#f1ede0'],r=random(2);for(let i=0;i<16;i++)for(let j=0;j<3;j++){const x=i*32,y=j*32,a=Math.floor(r()*3),k=(i*3+j)%6;rect(c,x,y,32,32,f[a]);const g=f[3];if(k===0)ring(c,x+16,y+16,9,g,4);else if(k===1)star(c,x+16,y+16,13,g,8,.5);else if(k===2){path(c,[[x+4,y+26],[x+16,y+6],[x+28,y+26]],null,g,4)}else if(k===3){leaf(c,x+16,y+28,24,-2,5,g);leaf(c,x+16,y+28,24,-1.1,5,g)}else if(k===4)for(let n=0;n<3;n++)rect(c,x+5+n*9,y+6,5,20,g);else{disc(c,x+16,y+12,6,g);rect(c,x+8,y+20,16,6,g)}}})
slot('m_imigongo',200,200,(c,w,h)=>{rect(c,0,0,w,h,'#efeae0');for(let k=0;k<7;k++){path(c,[[100,100-14*k-6],[100+14*k+6,100],[100,100+14*k+6],[100-14*k-6,100]],null,k%3===2?'#a3302a':'#171515',7)}for(const [x,y] of [[0,0],[200,0],[0,200],[200,200]])for(let k=1;k<5;k++)ring(c,x,y,k*13,'#171515',6)})
slot('m_beach',512,200,(c,w,h)=>{shade(c,0,0,w,h,['#9fd0e8','#e7dcc0']);sea(c,w,h*.42,20,4);shade(c,0,70,w,h-70,['#e9c98d','#d49a4e']);path(c,Array.from({length:14},(_,i)=>[i*40,78+7*Math.sin(i)]),null,'#fff',7,true);const r=random(6);for(let i=0;i<16;i++)person(c,r()*w,96+r()*60,15,'#3a2a22',['#c03a2b','#2f6d9c','#f0ece4'][i%3]);for(let i=0;i<7;i++)leaf(c,512,0,190,2+i*.18,9,'#2a3d22')})
slot('m_healing',200,260,(c,w,h)=>{shade(c,0,0,w,h,['#1c4a2c','#0f2f1c']);text(c,'グレナダへようこそ',14,22,13,'#e9efe6',{a:'left',w:'500'});text(c,'EXPERIENCE',14,48,21,'#fff',{a:'left',w:'500'});text(c,'NATURES HEALING',14,74,21,'#fff',{a:'left',max:172});shade(c,0,150,w,110,['#204a2c','#3f7a3c']);rect(c,86,150,28,82,'#dfe9ea');oval(c,100,236,56,12,'#8fb7b5')})
slot('m_wellness',200,260,(c,w,h)=>{shade(c,0,0,w,h,['#17351f','#0f2415']);text(c,'グレナダへようこそ',14,22,13,'#e9efe6',{a:'left',w:'500'});text(c,'PREMIER',14,46,21,'#fff',{a:'left',w:'500'});text(c,'HEALTH &',14,72,24,'#fff',{a:'left'});text(c,'WELLNESS HUB',14,98,24,'#fff',{a:'left',max:172});shade(c,0,160,w,100,['#6d5b45','#8a7355']);oval(c,110,190,16,20,'#6b3a22');path(c,[[74,260],[84,214],[136,214],[148,260]],'#ece9e2')})
slot('m_family',200,260,(c,w,h)=>{shade(c,0,0,w,h,['#8a3f24','#b5653a']);text(c,'FAMILY',14,40,24,'#fff',{a:'left',w:'500'});text(c,'SECURITY AND',14,68,24,'#fff',{a:'left',max:172});text(c,'MOBILITY',14,96,24,'#fff',{a:'left'});disc(c,100,214,82,'#e8dcc8');for(const [x,s,f] of [[60,90,'#2f6d9c'],[104,100,'#e7c14b'],[146,84,'#c0392b']])person(c,x,260,s,'#8a5a3a',f)})
slot('m_dancers',384,200,(c,w,h)=>{shade(c,0,0,w,h,['#3a2a2a','#6b4a44']);for(let i=0;i<9;i++){person(c,30+i*41,h,166-8*(i%2),'#c99a7a',i%2?'#efe9e0':'#a3222c');rect(c,18+i*41,h-92,25,12,i%2?'#a3222c':'#1c1a1a')}})
slot('m_newborn',320,220,(c,w,h)=>{rect(c,0,0,w,h,'#eeeeec');for(const [x,y,a,b] of [[8,8,148,96],[164,8,148,96],[8,112,148,100],[164,112,148,100]]){shade(c,x,y,a,b,['#0f1f4a','#c58a3a']);for(let i=0;i<9;i++)rect(c,x+6+i*16,y+b*.55-10*(i%3),11,b*.45+10*(i%3),'#1a1c2b')}text(c,'NEWBORN',82,184,28,'#f0c35a',{w:'900'});for(const x of [200,240,280]){disc(c,x,66,17,'#2f4f86');rect(c,x-1,30,3,24,'#d8d8d4')}})
slot('m_reef',512,256,(c,w,h)=>{shade(c,0,0,w,h,['#5a4fb0','#a9a0dd','#2f6fbf']);const r=random(3);for(let i=0;i<14;i++)oval(c,r()*w,40+r()*50,60,17,'rgba(255,255,255,.6)');ridge(c,w,h,110,26,2,'#3b5a8c');sea(c,w,h,112,8);for(const [x,y,a,b] of [[120,186,90,16],[330,166,120,13],[430,216,70,14]])oval(c,x,y,a,b,'#3f8f55');text(c,'PAPUA NEW GUINEA',w-14,28,22,'#fff',{a:'right',max:240})})
slot('m_uganda',320,170,(c,w,h)=>{rect(c,0,0,w,h,'#eee9df');text(c,'EXPLORE',w/2,24,24,'#26231f',{w:'500'});text(c,'UGANDA',w/2,58,44,'#26231f',{w:'900',max:220});text(c,'THE PEARL OF AFRICA',w/2,88,14,'#26231f',{w:'500'});for(const [x,f] of [[12,'#3f7a3c'],[116,'#8a6a3c'],[220,'#5b7f9c']]){shade(c,x,104,88,58,[f,'#2a3a22']);oval(c,x+44,142,18,22,'#2b2522')}})
slot('m_barbmap',200,340,(c,w,h)=>{shade(c,0,0,w,h,['#141c4a','#2458b0','#1a2f6b']);text(c,'BARBADOS',w/2,24,26,'#fff',{w:'800'});text(c,'バルバドス',w/2,50,17,'#fff');path(c,[[84,66],[116,78],[138,130],[132,180],[104,194],[72,170],[62,116]],'#6fb04a');path(c,[[84,66],[116,78],[108,130],[72,150],[62,116]],'#d0a24a');rect(c,18,220,60,112,'#b5404a');rect(c,34,196,28,30,'#b5404a');disc(c,48,236,10,'#f0ede2');person(c,142,340,130,'#6b3c26','#d0282c');oval(c,142,218,17,10,'#f3f1ec')})
slot('m_barbados',384,216,(c,w,h)=>{shade(c,0,0,w,h,['#5fa9dc','#cfe6f0']);rect(c,0,150,w,66,'#cfc7b8');for(const [x,a,f] of [[0,120,'#e9c94a'],[128,96,'#f0ede4'],[232,152,'#7fc4c9']]){rect(c,x,74,a,96,f);path(c,[[x-8,74],[x+a/2,38],[x+a+8,74]],'#b5b0a8');for(let i=0;i<3;i++)rect(c,x+14+i*a*.28,96,a*.16,40,'#4a5a63')}text(c,'Barbados is Life',w/2,150,40,'#fff',{max:320});text(c,'バルバドスこそ人生',w/2,190,28,'#fff')})
slot('m_skopje',320,200,(c,w,h)=>{rect(c,0,0,w,h,'#e7e3da');rect(c,6,6,190,188,'#17171a');const r=random(4);for(let i=0;i<46;i++){const x=16+r()*160,y=16+r()*160;rect(c,x,y,6+20*r(),4+14*r(),'#e9e7e1')}ring(c,96,104,44,'#e9e7e1',6);rect(c,206,6,108,90,'#a3222c');for(let i=0;i<4;i++)rect(c,216+i*24,22+(i%2)*14,14,50,'#f0ece4');rect(c,206,104,108,90,'#2b2b2d');for(let i=0;i<5;i++)rect(c,212+i*20,136-10*(i%2),15,58,'#b9b7b1')})
slot('m_aquaculture',320,110,(c,w,h)=>{shade(c,0,0,w,h,['#0f7f8c','#0b5f74']);text(c,'INVEST IN',w/2,34,30,'#fff',{w:'800'});text(c,'AQUACULTURE',w/2,76,36,'#fff',{w:'900',max:280})})
slot('m_ttlogo',256,220,(c,w,h)=>{rect(c,0,0,w,h,'#f1efe9');const f=['#d6304a','#2f9a8f','#e8872b','#5d9a3c','#3a7fc0'];for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=20+i*84,y=28+j*54;star(c,x,y,12,f[(i+j*2)%5],10,.5);text(c,(i+j)%2?'tobago':'trinidad',x+16,y,13,f[(i+j*2+2)%5],{a:'left',max:52})}})
slot('m_kenyashop',256,170,(c,w,h)=>{rect(c,0,0,w,h,'#c9342c');disc(c,128,54,34,'#f1efe9');disc(c,128,54,24,'#1f8a41');disc(c,128,54,12,'#111');text(c,'MADE IN KENYA',128,108,25,'#fff',{max:220});text(c,'TOURISM',128,144,28,'#fff',{w:'900'})})

// 上映の一場面を思わせる静止画。映像の複製ではない。
const scene=(n,fn)=>slot('s_'+n,256,144,fn)
scene('sea',(c,w,h)=>{shade(c,0,0,w,h,['#4fb4ea','#d8f0f3']);ridge(c,w,h,70,30,3,'#4d7d58');sea(c,w,h,72,1);shade(c,0,126,w,18,['#f0dfb4','#e4c98e'])})
scene('reef',(c,w,h)=>{shade(c,0,0,w,h,['#2fc3dc','#0b6fa8','#073c6b']);const r=random(5);for(let i=0;i<24;i++)oval(c,r()*w,118+r()*26,16,12,['#c4567a','#e8a03a','#5a8f7a','#7a59b0'][i%4]);for(let i=0;i<14;i++){const x=r()*w,y=20+r()*80;oval(c,x,y,8,4,['#f7d64a','#f3f6f8','#ff8a3c'][i%3]);path(c,[[x-7,y],[x-13,y-4],[x-13,y+4]],'#f3f6f8')}})
scene('forest',(c,w,h)=>{shade(c,0,0,w,h,['#bfe08a','#4d9a3f','#17401f']);foliage(c,w,h,90,6)})
scene('fall',(c,w,h)=>{shade(c,0,0,w,h,['#5a8f4a','#2f5f2f']);foliage(c,w,h,46,2);rect(c,112,8,34,104,'#eaf4f6');rect(c,122,8,6,104,'#c3dde4');oval(c,128,120,70,18,'#7fc0c9')})
scene('coast',(c,w,h)=>{shade(c,0,0,w,h,['#3f8fd0','#cfe7ef']);sea(c,w,h,60,7);path(c,[[0,144],[0,66],[60,58],[96,84],[70,110],[120,144]],'#3f7a3c');path(c,[[96,84],[104,92],[84,114],[132,144],[120,144],[70,110]],'#f0e2bd')})
scene('savanna',(c,w,h)=>{shade(c,0,0,w,h,['#f0a03a','#f7dc8f','#a8813c']);disc(c,196,50,16,'#fff3c4');rect(c,58,60,5,50,'#3a2a1c');oval(c,60,56,40,11,'#3f4a22');for(const x of [130,164]){oval(c,x,104,16,10,'#5b4a40');disc(c,x+16,98,7,'#5b4a40');for(const k of [-9,-3,5,11])rect(c,x+k,108,3.4,16,'#5b4a40')}})
scene('city',(c,w,h)=>{shade(c,0,0,w,h,['#6fa9dc','#dfe9ee']);const r=random(9);for(let i=0;i<18;i++){const a=24+60*r();rect(c,i*15,130-a,13,a,['#c9cfd6','#8f9aa8','#b58a6a'][i%3])}rect(c,0,126,w,18,'#4d7d4a')})
scene('people',(c,w,h)=>{shade(c,0,0,w,h,['#7fc0e8','#f0dfb0']);for(let i=0;i<8;i++)person(c,18+i*32,h,86+16*Math.sin(i*2),['#6b3c26','#8a5636'][i%2],['#d42a3a','#f0b429','#2f7fc0','#3f9a55'][i%4])})
scene('bird',(c,w,h)=>{shade(c,0,0,w,h,['#3f9a3c','#9ad05a']);foliage(c,w,h,26,8);oval(c,132,78,28,16,'#c8302c',-.5);disc(c,154,56,11,'#c8302c');path(c,[[162,52],[182,56],[163,61]],'#f0b429');for(let i=0;i<4;i++)leaf(c,112,92,54,2.3+i*.15,6,['#2b6fb5','#f0b429'][i%2]);rect(c,60,102,150,6,'#5b3f2a')})
scene('sunset',(c,w,h)=>{shade(c,0,0,w,h,['#5a2a4a','#f0702a','#fbd06a']);disc(c,128,84,17,'#fff0c0');shade(c,0,88,w,56,['#d8662a','#4a2338']);palm(c,46,130,96,'#1c1420');palm(c,218,136,78,'#1c1420')})
scene('river',(c,w,h)=>{shade(c,0,0,w,h,['#8fc4ea','#e4efdf']);rect(c,0,50,w,94,'#3f7f3c');path(c,[[110,50],[126,50],[160,86],[96,116],[150,144],[60,144],[40,112],[120,84]],'#7fb7d6')})
scene('drum',(c,w,h)=>{shade(c,0,0,w,h,['#8fc4e6','#dfe9d8','#7fa35a']);ridge(c,w,h,74,24,4,'#4f7d45');for(let i=0;i<6;i++){const x=26+i*41;person(c,x,h-4,104-6*(i%2),'#5a3320',i%2?'#c8202b':'#efe9e0');path(c,[[x-15,h-52],[x+15,h-52],[x+11,h-8],[x-11,h-8]],'#8a4b2a');oval(c,x,h-52,15,5,'#ecdcb8')}})
scene('dance',(c,w,h)=>{shade(c,0,0,w,h,['#2b3f7a','#8a4a6a','#e9a05a']);rect(c,0,116,w,28,'#5a3a2c');for(let i=0;i<5;i++){const x=30+i*49,y=126-3*(i%2),f=['#e8b429','#d8344a','#2f9a7a'][i%3];person(c,x,y,92,'#7a4a2e',f);path(c,[[x-9,y-40],[x+9,y-40],[x+24,y],[x-24,y]],f);for(const k of [-1,1])path(c,[[x+k*10,y-66],[x+k*20,y-84-6*(i%2)]],null,'#7a4a2e',4,true);ring(c,x,y-72,6,'#fff3d0',2)}})
scene('market',(c,w,h)=>{shade(c,0,0,w,h,['#9fcbe0','#e8dcc0']);rect(c,0,96,w,48,'#b98a5a');for(let i=0;i<8;i++){path(c,[[i*32,18],[i*32+32,18],[i*32+36,50],[i*32+4,50]],i%2?'#f1ece0':'#d8443a')}for(let i=0;i<4;i++)person(c,34+i*62,112,72,['#5a3320','#7a4a2e'][i%2],['#2f7fc0','#e9b43a','#3f9a55','#a03a7a'][i]);const r=random(4);for(let i=0;i<6;i++){const x=22+i*42;oval(c,x,122,20,11,'#8a5a30');for(let j=0;j<9;j++)disc(c,x-14+28*r(),116-7*r(),5,['#e8872b','#d8344a','#8fb83a','#f0cf3a'][i%4])}})
scene('village',(c,w,h)=>{shade(c,0,0,w,h,['#7fbbe0','#e4eedd']);ridge(c,w,h,72,36,7,'#4a7a4a');rect(c,0,84,w,60,'#7fa04a');path(c,[[90,144],[120,92],[136,92],[170,144]],'#d9b98a');for(const [x,y,k] of [[46,112,1.1],[196,108,1],[128,98,.6]]){rect(c,x-22*k,y-22*k,44*k,28*k,'#b98a5c');rect(c,x-6*k,y-12*k,12*k,18*k,'#4a3022');path(c,[[x-32*k,y-20*k],[x,y-52*k],[x+32*k,y-20*k]],'#8a6a3c')}palm(c,92,124,74);palm(c,238,130,84)})
scene('boat',(c,w,h)=>{shade(c,0,0,w,h,['#5fb0e2','#f3e3c4']);ridge(c,w,h,80,18,8,'#5a8a78');sea(c,w,h,80,9);path(c,[[84,104],[182,104],[168,120],[98,120]],'#6b3f24');rect(c,130,26,4,78,'#4a3022');path(c,[[136,28],[136,98],[188,98]],'#f4efe2');path(c,[[128,36],[128,98],[92,98]],'#e6dcc6');for(const x of [116,150])person(c,x,106,24,'#6b3c26','#d8344a')})
scene('church',(c,w,h)=>{shade(c,0,0,w,h,['#2f86d8','#a9d6f0']);rect(c,0,104,w,40,'#c98a5a');for(let i=0;i<9;i++)path(c,[[i*30-6,112],[i*30+10,96],[i*30+28,112]],'#c2562f');rect(c,84,54,88,66,'#f3efe4');for(const x of [80,150]){rect(c,x,30,26,90,'#faf7ee');path(c,[[x-3,30],[x+13,10],[x+29,30]],'#d9d2c0');rect(c,x+8,38,10,16,'#7f8a92');rect(c,x+8,66,10,14,'#7f8a92')}path(c,[[106,54],[128,38],[150,54]],'#faf7ee');rect(c,118,88,20,32,'#6a4630');disc(c,128,70,9,'#8a949a');for(const x of [30,212])oval(c,x,112,26,17,'#3f7d3a')})
scene('happy',(c,w,h)=>{rect(c,0,0,w,h,'#f6f7f4');path(c,[[0,0],[104,0],[70,26],[62,66],[30,82],[0,130]],'#d8e021');path(c,[[256,70],[256,144],[96,144],[128,122],[186,128],[214,92]],'#1f5fc4');text(c,'幸せの島',150,44,28,'#1f9a7a');text(c,'THE HAPPY',152,74,17,'#1f9a7a');text(c,'ISLES',152,93,17,'#1f9a7a');text(c,'ソロモン',152,114,10,'#26302c',{w:'500'});text(c,'Solomon Islands',152,127,9,'#26302c',{w:'500'})})
slot('s_barbados',256,144,(c,w,h)=>{shade(c,0,0,w,h,['#4fb4ea','#f0dfb4']);sea(c,w,h,64,3);rect(c,0,112,w,32,'#efdcae');palm(c,200,130,92)})

// 共用の案内
slot('n_touch',192,128,(c,w,h)=>{rect(c,0,0,w,h,'#f4f5f6');path(c,[[0,0],[70,0],[0,52]],'#1d62ad');path(c,[[w,h],[w-70,h],[w,h-52]],'#d3222b');ring(c,w/2,44,24,'#d3222b',6);path(c,[[w/2-17,27],[w/2+17,61]],null,'#d3222b',6,true);oval(c,w/2,48,8,11,'#26272a');text(c,'展示品に触らないで下さい',w/2,88,14,'#26272a',{max:170});text(c,'Please do not touch the exhibits',w/2,107,11,'#26272a',{w:'500',max:172})})
slot('n_exit',160,80,(c,w,h)=>{rect(c,0,0,w,h,'#fbfffb');rect(c,8,8,64,64,'#128a46');disc(c,44,22,6,'#fff');path(c,[[40,30],[24,40],[28,45],[40,39],[38,52],[24,64],[30,68],[47,56],[58,64],[62,58],[50,46],[52,36],[62,42],[65,37],[52,28]],'#fff');path(c,[[88,40],[110,20],[110,32],[148,32],[148,48],[110,48],[110,60]],'#128a46')})
slot('n_wc',384,96,(c,w,h)=>{rect(c,0,0,w,h,'#3b3e42');const man=(x,f)=>{disc(c,x,22,8,f);rect(c,x-9,33,18,28,f);rect(c,x-8,60,7,24,f);rect(c,x+1,60,7,24,f)},woman=(x,f)=>{disc(c,x,22,8,f);path(c,[[x-7,33],[x+7,33],[x+15,64],[x-15,64]],f);rect(c,x-7,64,6,20,f);rect(c,x+1,64,6,20,f)};man(40,'#3f7fd6');rect(c,68,14,2,68,'#d8dadc');woman(98,'#e0405a');disc(c,156,22,8,'#f4f5f6');ring(c,160,62,18,'#f4f5f6',5);path(c,[[156,32],[156,54],[176,54],[182,78]],null,'#f4f5f6',6,true);text(c,'トイレ',246,34,30,'#f4f5f6');text(c,'Toilet',246,68,24,'#f4f5f6',{w:'500'});path(c,[[366,48],[340,26],[340,40],[318,40],[318,56],[340,56],[340,70]],'#f4f5f6')})
slot('n_aed',96,96,(c,w,h)=>{rect(c,0,0,w,h,'#d3222b');oval(c,34,38,16,15,'#fff');oval(c,62,38,16,15,'#fff');path(c,[[20,44],[76,44],[48,74]],'#fff');path(c,[[52,26],[38,48],[48,48],[42,66],[60,42],[50,42]],'#d3222b');text(c,'AED',48,86,16,'#fff')})
slot('n_function',300,110,(c,w,h)=>{rect(c,0,0,w,h,'#44474b');text(c,'コモンズ-A',w/2,26,25,'#f4f5f6');text(c,'ファンクションスペース',w/2,56,23,'#f4f5f6',{max:280});text(c,'Commons-A Function Space',w/2,86,17,'#f4f5f6',{w:'500',max:280})})
// 館内案内図。配置の数値から描くため、館内の区画と必ず同じになる。
slot('n_map',1000,760,(c,w,h)=>{
 rect(c,0,0,w,h,'#ecebe7');text(c,'コモンズ-A館',26,40,36,'#4a4b4d',{a:'left'});text(c,'COMMONS-A',26,78,28,'#4a4b4d',{a:'left'});text(c,'PAVILION',26,110,28,'#4a4b4d',{a:'left'})
 const k=8.9,m=([u,d])=>[690-d*k-4,h-34-u*k+14],g='#6fa53a',b='#1f7fc4'
 c.strokeStyle='#6b6a68';c.lineWidth=5;c.strokeRect(...m([75.3,48.9]),48.9*k,75.3*k)
 rect(c,...m([75.3,48.9]),6.9*k,75.3*k,'#b9b8b5');rect(c,...m([47.7,48.9]),6.9*k,18.2*k,'#fff')
 const tag=(p,t,f)=>text(c,String(t),...m(p),17,f)
 for(const id in rooms){const r=rooms[id],q=(s,t)=>[r.o[0]+r.r[0]*s+r.f[0]*t,r.o[1]+r.r[1]*s+r.f[1]*t];path(c,[q(0,0),q(r.w,0),q(r.w,r.l),q(0,r.l)].map(m),'#f8f8f4',g,3.4);tag(q(r.w/2,r.l/2),id,g)}
 for(const id in ovals){path(c,smooth(ovals[id]).map(m),'#f8f8f4',g,3.4);path(c,splits[id].map(m),null,g,3.4,true)}
 for(const [p,t] of [[[61.4,25.2],24],[[55.2,25.4],25],[[42.4,25.4],26],[[33.6,25.4],27],[[21.4,25.5],28],[[16.6,24.4],29]])tag(p,t,g)
 for(const o of islands){path(c,smooth(o.edge).map(m),'#f8f8f4',b,3);for(const s of o.walls)path(c,s.map(m),null,b,5,true);for(const t in o.marks)tag(o.marks[t],t,b)}
 for(const o of corners){path(c,o.pts.map(m),'#f8f8f4',b,3);path(c,o.mid.map(m),null,b,3,true);const [u,d]=o.mid[0],s=Math.sign(o.pts[0][0]-u);tag([u+s*1.05,d-3],o.ids[0],b);tag([u-s*1.05,d-3],o.ids[1],b)}
 const [x,y]=m(stage.c);ring(c,x,y,stage.r*k,'#6b6a68',3);text(c,'センター',x,y-10,10,'#333');text(c,'ステージ',x,y+3,10,'#333');text(c,'現在位置',x,y+43,12,'#d3222b');path(c,[[x-6,y+34],[x+6,y+34],[x,y+25]],'#d3222b')
 for(const u of [47.9,27.4])path(c,[[...m([u,-.4])],[m([u,-.4])[0]+14,m([u,-.4])[1]-8],[m([u,-.4])[0]+14,m([u,-.4])[1]+8]],'#6b6a68')
 rect(c,744,20,236,28,g);text(c,'メインエリア MAIN AREA',862,35,17,'#fff',{max:220});rect(c,770,51,210,24,b);text(c,'アイランドエリア ISLAND AREA',875,64,13,'#fff',{max:200})
 nations.forEach((n,i)=>{const v=88+i*22.9;text(c,String(n.main),742,v,14,g);text(c,n.jp,856,v,12,'#26272a',{max:98,a:'right'});text(c,n.en,864,v,10,'#26272a',{a:'left',w:'500',max:86});text(c,String(n.island),968,v,14,b)})
})

// 3枚の版面へ詰める。入り切らない場合は全体を縮める。
export const drawings=list
export function pack(items=list,size=2048,pages=3){
 const order=[...items].sort((a,b)=>b.h-a.h||b.w-a.w)
 for(let k=1;k>.4;k-=.03){
  const slots={},shelf=[];let ok=true
  for(const o of order){
   const w=Math.ceil(o.w*k)+6,h=Math.ceil(o.h*k)+6
   let s=shelf.find(s=>h<=s.h&&s.x+w<=size)
   if(!s){
    let page=0,y=0
    for(;page<pages;page++){y=shelf.filter(s=>s.page===page).reduce((a,s)=>a+s.h,0);if(y+h<=size)break}
    if(page===pages){ok=false;break}
    s={page,y,h,x:0};shelf.push(s)
   }
   slots[o.name]={page:s.page,x:s.x+3,y:s.y+3,w:w-6,h:h-6,k,o};s.x+=w
  }
  if(ok){
   for(const n in slots){const s=slots[n];s.u0=(s.x+1.3)/size;s.u1=(s.x+s.w-1.3)/size;s.v0=(s.y+1.3)/size;s.v1=(s.y+s.h-1.3)/size}
   return {slots,size,k}
  }
 }
 throw Error('P03 の版面が入りません')
}
export function artwork(renderer,mobile){
 const {slots,size,k}=pack(),scale=mobile?.5:1,canvases=[]
 for(let i=0;i<3;i++){
  const el=document.createElement('canvas');el.width=el.height=size*scale
  const c=pen(el.getContext('2d',{alpha:false}),letters)
  if(!c)throw Error('P03 の版面を作れません')
  c.fillStyle='#8a8a88';c.fillRect(0,0,el.width,el.height)
  for(const n in slots){
   const s=slots[n];if(s.page!==i)continue
   c.save();c.scale(scale,scale)
   c.beginPath();c.rect(s.x-3,s.y-3,s.w+6,s.h+6);c.clip()
   c.translate(s.x,s.y);c.scale(k*s.w/(s.o.w*k),k*s.h/(s.o.h*k))
   s.o.draw(c,s.o.w,s.o.h);c.restore()
  }
  canvases.push(el)
 }
 const textures=canvases.map(el=>{
  const t=new T.CanvasTexture(el);t.flipY=false;t.anisotropy=mobile?2:8
  // 転送後は展開元を手放す。
  t.onUpdate=()=>{t.onUpdate=null;if(!renderer?.isWebGPURenderer)el.width=el.height=1}
  return t
 })
 return {slots,textures,dispose(){for(const t of textures){t.onUpdate=null;t.dispose()}for(const el of canvases)el.width=el.height=1}}
}
