// 共用階段と2階2店の印刷面。店Pの1枚の残りに、横長の1区画としてまとめて入れる。
// 文字は写真で読めたものだけ。読めない説明文は濃淡の線に留め、映像の計測値や時刻は書かない。
import {fill,words,shape,dot,curve,latin} from './convenience-kit.js?v=171a'
import {dice} from './b84-dining-kit.js?v=230a'
const W=2040,H=262
const sheet={
 land:[0,0,700,150],end:[704,0,190,150],sky:[898,0,150,150],tunaA:[1052,0,300,73],tunaB:[1052,77,300,73],ring:[1356,0,684,62],forest:[1356,66,300,40],
 logo:[0,154,330,108],kindai:[334,154,470,108],intro:[808,154,90,108],plate:[902,154,216,50],rescue:[902,208,120,54],board:[1660,66,150,196],title:[1356,110,300,52],terminal:[1122,154,100,70]
}
const clear=(c,w,h)=>{c.clearRect(0,0,w,h);fill(c,0,0,w,h,'rgba(255,255,255,.012)')}
const lines=(c,x,y,w,h,n,color)=>{for(let i=0;i<n;i++)fill(c,x,y+h*i/n,w*(i%3===2?.7:1),h/n*.4,color)}
function sky(c,x,y,w,h,top,low){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,low);c.fillStyle=g;c.fillRect(x,y,w,h)}
// 雪を残した稜線
function peaks(c,w,base,tall,r,step,rock,snow){
 const p=[];for(let x=-step;x<=w+step;x+=step)p.push([x,base-tall*(.35+.65*Math.abs(Math.sin(x/w*5.1+1.3))*(.55+.45*r()))])
 shape(c,[[0,base+40],...p,[w,base+40]],rock)
 for(let i=1;i<p.length-1;i++){const [x,y]=p[i];for(let j=0;j<3;j++){const a=x+(r()-.5)*step*1.2,z=y+tall*(.06+.34*r());shape(c,[[x,y],[a+step*.18,z],[a-step*.1,z+tall*.13]],snow)}}
}
function wood(c,x,y,w,h,r,tones,n,size){for(let i=0;i<n;i++){const u=x+w*r(),v=y+h*r();dot(c,u,v,size*(.6+r()),size*(.8+r()),tones[Math.floor(r()*tones.length)])}}
// 会期前後の写真で共通して読める構図だけ: 青空、残雪の稜線、林、白桃色の河原と青い流れ、手前の草と黄色い花
function land(c,w,h,seed,near){
 const r=dice(seed);sky(c,0,0,w,h*.5,'#1767c8','#8fc6ee');peaks(c,w,h*.36,h*.2,r,h*.13,'#6f7fae','#eef2fb')
 wood(c,0,h*.33,w,h*.13,r,['#3f7a3a','#2f6432','#5c9545'],w/3|0,h*.03)
 for(let i=0;i<w/11;i++){const x=w*r(),t=h*(.16+.2*r());fill(c,x,h*.6-t*.8,1.6,t*.8,'#7c6a4c');wood(c,x-t*.16,h*.6-t,t*.34,t*.72,r,['#2c5d2c','#417a33','#6ba346','#1f4a26'],16,h*.022)}
 shape(c,[[0,h*.63],[w*.55,h*.55],[w,h*.52],[w,h*.6],[0,h*.74]],'#cbb0c4');shape(c,[[0,h*.67],[w*.55,h*.575],[w,h*.54],[w,h*.585],[0,h*.8]],'#3f9fc6')
 for(let i=0;i<40;i++){const x=w*r();fill(c,x,h*(.71-.13*x/w)+h*.05*r(),10+16*r(),1.1,'rgba(214,240,250,.7)')}
 fill(c,0,h*.78,w,h*.22,'#4f8f36');shape(c,[[0,h*.74],[w*.5,h*.6],[w,h*.585],[w,h],[0,h]],'#5d9d3c')
 for(let i=0;i<w*1.5;i++){const x=w*r(),y=h*(.72-.1*x/w+.3*r());fill(c,x,y,1.2,h*(.03+.05*r()),['#3e7f2c','#7dbb4a','#a5cf5c'][i%3])}
 for(let i=0;i<w*near;i++){const x=w*r(),y=h*(.8+.18*r());dot(c,x,y,h*.011,h*.009,i%5?'#f2d32f':'#fff3a8')}
 if(!near){shape(c,[[0,h],[0,h*.86],[w*.6,h*.72],[w,h*.66],[w,h*.72],[w*.4,h*.9],[w*.16,h]],'#3f9fc6')}
}
// 天井の円形映像。青空と、縁から差し込む葉
function crown(c,w,h){
 const r=dice(8437);sky(c,0,0,w,h,'#2f86da','#5fb0ea');for(let i=0;i<9;i++)dot(c,w*(.3+.4*r()),h*(.3+.4*r()),w*.12,h*.045,'rgba(255,255,255,.22)')
 for(const [a,n] of [[.5,150],[2.2,130],[3.7,170],[5.2,150]])for(let i=0;i<n;i++){const t=a+(r()-.5)*1.05,q=.5-.24*r()*r();dot(c,w*(.5+q*Math.cos(t)),h*(.5+q*Math.sin(t)),1.5+2.2*r(),1.2+1.6*r(),['#2f7030','#4f973a','#83bd4f','#1f5528'][i%4],r()*3)}
}
// 横長の画面の魚影。背と腹の塗り分け、三日月形の尾だけの簡潔な形
function fish(c,x,y,s,dir,back='#17456f',belly='#a9d8ea'){
 const at=(u,v)=>[x+dir*u*s,y+v*s]
 shape(c,[at(-.5,.02),at(-.3,-.1),at(.05,-.15),at(.36,-.07),at(.47,0),at(.36,.05),at(0,.13),at(-.3,.08)],belly);shape(c,[at(-.5,0),at(-.3,-.1),at(.05,-.15),at(.36,-.07),at(.47,0),at(.1,-.02),at(-.3,-.01)],back)
 shape(c,[at(.44,0),at(.6,-.2),at(.54,0),at(.6,.19)],back);shape(c,[at(.02,-.14),at(.14,-.26),at(.12,-.13)],back);shape(c,[at(.08,.12),at(.18,.24),at(.15,.1)],back);shape(c,[at(-.22,.02),at(-.02,.1),at(-.1,.03)],back)
}
function sea(c,w,h,list,seed){
 sky(c,0,0,w,h,'#2ba0d6','#0d5fa4');const r=dice(seed);for(let i=0;i<34;i++)fill(c,w*r(),h*r(),20+46*r(),1,'rgba(205,240,255,.28)')
 for(const [x,y,s,d] of list)fish(c,w*x,h*y,h*s,d)
 for(const x of [1/3,2/3])fill(c,w*x-.8,0,1.6,h,'#07243d')
}
function ring(c,w,h){
 sky(c,0,0,w,h,'#8fdcf2','#3aa6dd')
 for(let i=0;i<6;i++){const x=w*(i+.5)/6;fish(c,x-h*.75,h*.5,h*.62,-1,'#2f6f9d','#d2eff6');fish(c,x+h*.75,h*.5,h*.62,1,'#2f6f9d','#d2eff6')}
}
// 受付の酒棚の帯状の映像: 若い林
function grove(c,w,h){const r=dice(5113);fill(c,0,0,w,h,'#2f7a35');for(let i=0;i<150;i++){const x=w*r();fill(c,x,0,1+1.6*r(),h,['#1f5d2a','#5da84c','#8fce66','#17471f'][i%4])}wood(c,0,0,w,h*.45,r,['#69b552','#a2da78','#2f7a35'],140,2.4);fill(c,0,h*.9,w,h*.1,'#5a4a2c')}
// 曲面壁の切文字。提供社の書体は標準書体の文字に置き換え、図案は描かない。
function logo(c,w,h){
 clear(c,w,h);const white='#f3f8fb',grey='rgba(104,112,120,.6)',blue='#2f93c4',put=(s,x,y,size,color,o={})=>{words(c,s,x-1.6,y+2.2,size,grey,{align:'center',weight:600,...o});words(c,s,x,y,size,color,{align:'center',weight:600,...o})}
 ;[...'高原レストラン'].forEach((s,i)=>put(s,w*.29+i*w*.068,h*.14,h*.115,white));put('水',w*.33,h*.5,h*.36,white,{weight:500});put('空',w*.67,h*.5,h*.36,white,{weight:500})
 ;[...'SUIKUU'].forEach((s,i)=>put(s,w*.33+i*w*.068,h*.66,h*.12,white,{face:latin}))
 put('水と生きる',w*.25,h*.8,h*.075,blue);put('SUNTORY',w*.25,h*.94,h*.125,white,{face:latin,weight:800});put('空気で答えを出す会社',w*.74,h*.8,h*.058,blue);put('DAIKIN',w*.76,h*.94,h*.125,white,{face:latin,weight:800})
}
function fishMark(c,x,y,s,color){
 // 「魚」を縦に崩した印。線の本数と角度だけを写す。
 const l=(a,z=s*.05)=>curve(c,a.map(([u,v])=>[x+u*s,y+v*s]),color,z)
 l([[-.02,-.5],[-.26,-.26]]);l([[-.02,-.5],[.14,-.33],[.02,-.33]]);l([[-.24,-.2],[.24,-.2],[0,.2],[-.24,-.2]]);l([[0,-.2],[0,.2]],s*.035);l([[-.18,-.1],[.18,-.1]],s*.035);l([[0,.14],[-.16,.46]]);l([[0,.14],[.18,.5]]);l([[-.2,.26],[-.1,.36]])
}
function kindai(c,w,h){
 clear(c,w,h);const ink='#2c2b2a';fishMark(c,w*.055,h*.52,h*.8,ink)
 words(c,'近大卒の魚 と 紀州の恵み',w*.48,h*.24,h*.17,ink,{align:'center',weight:500,max:w*.46});words(c,'近畿大学水産研究所',w*.49,h*.66,h*.4,ink,{align:'center',weight:400,max:w*.74})
 words(c,'サントリー×近畿大学 産学連携・理念協業プロジェクト',w*.49,h*.88,h*.13,ink,{align:'center',weight:400,max:w*.66})
 fill(c,w*.93,h*.3,h*.24,h*.24,'#b3262c');for(const a of [-1,1])curve(c,[[w*.93+h*.12,h*.42],[w*.93+h*(.12+.09*a),h*.33,w*.93+h*(.12+.07*a),h*.45]],'#fff',1.4)
}
// 地図の板。題だけを書き、小さな説明と地名は線、列島は粗い輪郭に留める。
function board(c,w,h){
 fill(c,0,0,w,h,'#eef0f2');words(c,'近畿大学水産研究所マップ',w/2,h*.09,h*.05,'#33322f',{align:'center',weight:600,max:w*.62});words(c,'Map of Aquaculture Research Institute, Kindai University',w/2,h*.125,h*.02,'#55534e',{align:'center',face:latin,weight:500,max:w*.56})
 lines(c,w*.08,h*.2,w*.24,h*.025,2,'#55534e');lines(c,w*.08,h*.25,w*.32,h*.06,5,'#8b8983');lines(c,w*.08,h*.33,w*.27,h*.05,3,'#55534e');lines(c,w*.08,h*.4,w*.32,h*.06,5,'#8b8983')
 const land='#8d8778',at=l=>l.map(([x,y])=>[w*x,h*y])
 shape(c,at([[.64,.27],[.72,.31],[.82,.35],[.78,.4],[.7,.41],[.62,.44],[.58,.42],[.64,.38]]),land);shape(c,at([[.61,.45],[.66,.47],[.65,.55],[.61,.62],[.55,.655],[.47,.665],[.43,.71],[.38,.67],[.27,.69],[.2,.7],[.25,.66],[.38,.635],[.48,.6],[.56,.56]]),land);shape(c,at([[.31,.7],[.39,.69],[.37,.73],[.31,.735]]),land);shape(c,at([[.19,.71],[.27,.71],[.27,.78],[.22,.8],[.2,.76]]),land)
 c.beginPath();c.ellipse(w*.7,h*.78,w*.2,h*.125,0,0,7);c.strokeStyle='#6a6b86';c.lineWidth=1.4;c.stroke();shape(c,at([[.6,.69],[.72,.7],[.8,.75],[.8,.83],[.74,.88],[.66,.83],[.6,.77]]),land)
 for(const [x,y] of [[.1,.8],[.42,.63],[.5,.84],[.62,.88],[.74,.92],[.84,.8]]){dot(c,w*x,h*y,1.6,1.6,'#2b2a28');lines(c,w*x-10,h*y+3,20,4,2,'#77756f')}
}
function intro(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0f2f6b');g.addColorStop(1,'#1d58b0');c.fillStyle=g;c.fillRect(0,0,w,h);words(c,'近畿大学水産研究所について',w/2,h*.13,h*.075,'#e9f1ff',{align:'center',max:w*.84})
 for(const x of [.08,.55]){lines(c,w*x,h*.2,w*.37,h*.1,4,'rgba(220,232,255,.75)');lines(c,w*x,h*.34,w*.37,h*.22,9,'rgba(200,216,248,.5)')}
 for(const x of [.08,.38,.68])fill(c,w*x,h*.62,w*.25,h*.14,'#9fa6ad');c.beginPath();c.roundRect(w*.4,h*.82,w*.52,h*.12,h*.06);c.strokeStyle='#4fa3e6';c.lineWidth=2.4;c.stroke()
}
function terminal(c,w,h){fill(c,0,0,w,h,'#dfe5ea');fill(c,0,0,w,h*.16,'#3b6f9c');for(let i=0;i<6;i++)fill(c,w*(.06+.31*(i%3)),h*(.26+.34*(i>>1>>0?1:0)),w*.26,h*.26,'#b9c7d3')}
const draws={
 land:(c,w,h)=>land(c,w,h,2741,.02),end:(c,w,h)=>land(c,w,h,9203,.9),sky:crown,tunaA:(c,w,h)=>sea(c,w,h,[[.2,.46,.95,-1],[.52,.6,.7,-1],[.72,.38,.42,-1],[.86,.72,.6,-1]],311),tunaB:(c,w,h)=>sea(c,w,h,[[.32,.5,1.15,-1],[.66,.66,.8,-1],[.9,.3,.5,-1]],977),
 ring,forest:grove,logo,kindai,intro,board,terminal,
 plate:(c,w,h)=>{fill(c,0,0,w,h,'#c4ccd2');words(c,'KINDAI UNIVERSITY',w/2,h*.67,h*.46,'#4b5a66',{align:'center',face:latin,weight:700,max:w*.9})},
 rescue:(c,w,h)=>{fill(c,0,0,w,h,'#1d1d1f');words(c,'避難器具',w/2,h*.48,h*.36,'#fff',{align:'center',weight:700,max:w*.86});words(c,'Rescue Equipment',w/2,h*.82,h*.2,'#fff',{align:'center',face:latin,weight:600,max:w*.86})},
 title:(c,w,h)=>{clear(c,w,h);words(c,'KINDAI UNIVERSITY',w/2,h*.42,h*.4,'#3a3a38',{align:'center',face:latin,weight:500,max:w*.56});words(c,'AQUACULTURE RESEARCH INSTITUTE',w/2,h*.9,h*.4,'#3a3a38',{align:'center',face:latin,weight:500,max:w*.96})}
}
// 残りが足りないときは縮めて入れ、それも無理なら null を返す（呼び出し側は無地で塗る）。店の組み立ては止めない。
export function sheetCells(page){
 for(const [w,h] of [[W,H],[W,150],[1020,131],[1020,75]]){
  try{
   page.cell('dining'+w+'x'+h,w,h,c=>{c.save();c.scale(w/W,h/H);for(const id in sheet){const [x,y,a,b]=sheet[id];c.save();c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);draws[id](c,a,b);c.restore()}c.restore()})
   const [l,t,r,b]=page.cells['dining'+w+'x'+h],put=(x,y)=>[l+(r-l)*x/W,t+(b-t)*y/H],e=1.2
   return {scale:w/W,...Object.fromEntries(Object.entries(sheet).map(([id,[x,y,a,z]])=>[id,[...put(x+e,y+e),...put(x+a-e,y+z-e)]]))}
  }catch(error){if(!/印刷面が不足/.test(error?.message))throw error}
 }
 return null
}
