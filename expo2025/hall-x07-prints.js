// 館内の掲示・画面・布や紙の刷り面。会期中の写真と公式映像で読めた文字を描き直し、
// 読めない小さな段落は字を作らず、行の位置・長さ・濃さだけを rows() の線で残す。
import * as T from './lib/three.module.min.js'
import {seeded} from './hall-x07-kit.js'
import {showcase} from './hall-x07-words.js'
import {panels} from './hall-x07-panels.js'

const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif',latin='"Avenir Next","Montserrat","Century Gothic","Segoe UI","Helvetica Neue",Arial,sans-serif',serif='"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho","MS PMincho",serif',brush='"HGGyoshotai","Hiragino Mincho ProN","YuKyokasho","Yu Mincho",serif'
const pi=Math.PI,face=(w,s,f)=>`${w} ${s}px ${f}`
export function makePrints(mobile,renderer){
 const k=mobile?.5:1,cells=[],rnd=seeded(1677)
 const tile=(key,w,h,draw)=>cells.push({key,w,h,draw})
 const say=(g,s,x,y,size,{f=sans,w=500,c='#222',a='left',max,gap=0}={})=>{g.font=face(w,size,f);g.fillStyle=c;g.textAlign=a;g.textBaseline='alphabetic';if('letterSpacing' in g)g.letterSpacing=gap+'px';g.fillText(s,x,y,max);if('letterSpacing' in g)g.letterSpacing='0px'}
 const lines=(g,list,x,y,size,lead,o)=>list.forEach((s,i)=>say(g,s,x,y+i*lead,size,o))
 // 縦書き
 const tate=(g,s,x,y,size,o={})=>[...s].forEach((c,i)=>{const r=/[ー・]/.test(c)&&c==='ー';if(r){g.save();g.translate(x,y+i*size*1.12-size*.36);g.rotate(pi/2);say(g,c,0,size*.36,size,{...o,a:'center'});g.restore()}else say(g,c,x,y+i*size*1.12,size,{...o,a:'center'})})
 // 判読できない段落。字形は作らず、行の長さと濃さだけを残す。
 const rows=(g,x,y,w,n,lead,ink=.4,c='30,30,30',t=.34)=>{for(let i=0;i<n;i++){const e=(i===n-1?.55:.9+.1*rnd())*w;let p=x;while(p<x+e){const l=Math.min(x+e-p,lead*(1.4+3*rnd()));g.fillStyle=`rgba(${c},${ink*(.75+.4*rnd())})`;g.fillRect(p,y+i*lead,l,lead*t);p+=l+lead*.3}}}
 const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const grad=(g,x0,y0,x1,y1,s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q}
 const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const oval=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,2*pi);g.fill()}
 const round=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()}
 // 館の銘。四隅の小さな四角を含む。
 const mark=(g,x,y,s,c,two=false,col)=>{g.save();g.textBaseline='alphabetic';if(two){const p=col||[c,c,c,c,c,c,c,c,c];let z=x;g.font=face(700,s,latin);[...'EARTH'].forEach((e,i)=>{g.fillStyle=p[i];g.fillText(e,z,y);z+=g.measureText(e).width});z=x+s*.42;[...'MART'].forEach((e,i)=>{g.fillStyle=p[5+i];g.fillText(e,z,y+s*.98);z+=g.measureText(e).width});const q=s*.2;fill(g,p[1],x-q*1.2,y-s*.92,q,q);fill(g,p[4],x+s*3.12,y-s*.98,q,q);fill(g,p[5],x-q*1.4,y+s*.72,q,q);fill(g,p[8],x+s*3.16,y+s*.9,q,q)}else{say(g,'EARTH MART',x,y,s,{f:latin,w:700,c,gap:s*.03});g.font=face(700,s,latin);const w=g.measureText('EARTH MART').width+s*.3,q=s*.16;fill(g,c,x-q*1.5,y-s*.84,q,q);fill(g,c,x-q*1.5,y+s*.02,q,q);fill(g,c,x+w,y-s*.84,q,q);fill(g,c,x+w,y+s*.02,q,q)}g.restore()}

 // ── 吊り札。半透明の色板に細い欧文と仮名 ──
 for(const [key,c,e,j,o] of [['札やさい','#14391f','VEGETABLE','やさい',150],['札にく','#4a1216','MEAT','にく',170],['札さかな','#0f3338','FISH','さかな',150],['札はかりうり','#24153a','WEIGH STATION','はかりうり',90],['札れいとう','#123234','FROZEN FOODS','れいとうしょくひん',24],['札すし','#1d1228','SUSHI','すし',186],['札クッキング','#11331f','COOKING STUDIO','クッキングスタジオ',24],['札おかし','#5a2410','SWEETS & SNACKS','おかし',150],['札アース','#0c0c0e','EARTH FOODS','アースフーズ',84]])
  tile(key,288,256,(g,w,h)=>{fill(g,grad(g,0,0,w,h,[[0,c],[1,c]]),0,0,w,h);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,0,w,h*.5);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);say(g,e,22,46,24,{f:latin,c:'#e8e8e6',gap:1});say(g,j,o,h-34,28,{c:'#f0efec',gap:3,max:w-o-10})})
 tile('非常口',192,86,(g,w,h)=>{fill(g,'#0b8f56',0,0,w,h);fill(g,'#e9f6ee',w*.36,8,w*.28,h-16);const x=w*.5,y=h*.5;g.strokeStyle='#0b8f56';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(x+6,y-14);g.lineTo(x-4,y+8);g.lineTo(x-20,y+14);g.moveTo(x-4,y+8);g.lineTo(x+12,y+18);g.lineTo(x+4,y+32);g.moveTo(x+4,y-8);g.lineTo(x+20,y);g.moveTo(x+4,y-8);g.lineTo(x-14,y-4);g.stroke();oval(g,x+12,y-24,7,7,'#0b8f56');poly(g,[[24,y],[46,y-16],[46,y-6],[62,y-6],[62,y+6],[46,y+6],[46,y+16]],'#e9f6ee')})

 // ── プロローグの最後に映る店構え。館の中の様子がガラス越しに見える ──
 tile('店構え',2040,630,(g,w,h)=>{
  const X=v=>(v-1.1)*w/13.35,Y=y=>h-y*h/4.12,box=(v0,v1,y0,y1,c)=>fill(g,c,X(v0),Y(y1),X(v1)-X(v0),Y(y0)-Y(y1))
  fill(g,'#0b0b0c',0,0,w,h)
  // 三段の木の縦格子
  for(const [y0,y1,b] of [[2.55,3.42,1],[1.53,2.53,.74],[.4,1.52,.55]])for(let v=1.1;v<14.45;){const s=.028+.055*rnd(),t=rnd(),edge=Math.min(1,Math.min(v-1.0,14.55-v)/1.6),e=b*(.35+.65*Math.max(.12,edge))*(.7+.45*rnd());const c=t<.4?[44,24,14]:t<.7?[150,104,44]:t<.9?[196,146,66]:[214,176,104];box(v,v+s,y0,y1,`rgb(${c.map(x=>Math.round(x*e)).join(',')})`);v+=s}
  box(1.1,14.45,3.42,4.12,'#0a0c0e');for(let i=0;i<72;i++){const v=1.5+i*.18,d=(v-7.75)*.035;poly(g,[[X(v),Y(3.62)],[X(v)+5,Y(3.62)],[X(v-d*4)+5,Y(3.86)],[X(v-d*4),Y(3.86)]],`rgba(190,196,196,${Math.max(.12,.75-Math.abs(v-7.75)*.1)})`)}box(1.1,14.45,3.88,3.93,'#2a3036');box(1.1,14.45,3.94,4.12,'#1a222a')
  // 窓の奥：瓶棚、食品トレーの壁、野菜の島／家畜の画面、魚群、青い硝子
  box(3.28,5.86,.76,2.52,'#7f9ccf');box(3.3,3.98,1.1,2.46,'#8d9fb8');for(let j=0;j<18;j++)for(let i=0;i<4;i++)box(3.33+i*.11,3.42+i*.11,1.14+j*.07,1.19+j*.07,['#7a3526','#8a5a34','#5c4630','#94502c'][(i+j)%4]);poly(g,[[X(4.03),Y(2.44)],[X(5.24),Y(2.18)],[X(5.24),Y(1.18)],[X(4.03),Y(.98)]],'#b9d2f2');for(let j=0;j<5;j++)for(let i=0;i<8;i++){const v=4.12+i*.142,a=(v-4.03)/1.21,y0=.98+.2*a,y1=2.44-.26*a,y=y0+(y1-y0)*(j+.5)/5;round(g,X(v),Y(y)-14,17,25,5,'#dbe8fa');fill(g,'#6f86a6',X(v)+4,Y(y)-4,9,4)}
  box(5.24,5.84,.8,2.4,'#39506f');poly(g,[[X(4.9),Y(.8)],[X(5.1),Y(1.1)],[X(5.4),Y(1.5)],[X(5.84),Y(1.52)],[X(5.84),Y(.8)]],'#6d5230');for(let i=0;i<60;i++)oval(g,X(5.05+rnd()*.78),Y(.86+rnd()*.6),4+rnd()*5,3+rnd()*4,['#b5652a','#cfd3a6','#8fae4b','#d9e6d0','#c8501f'][i%5])
  box(9.68,12.2,.76,2.52,'#8fb0ea');box(9.68,10.4,1.3,1.8,'#20242c');for(let i=0;i<10;i++)oval(g,X(9.75+rnd()*.6),Y(1.38+rnd()*.32),10+rnd()*9,6+rnd()*4,'#d6cfc2',rnd());box(10.9,11.4,1.2,2.4,'#7c98c6');box(11.45,12.16,.8,2.46,'#2b50ac');for(let i=0;i<120;i++){const t=rnd(),v=10+t*2,y=2.42-.9*Math.pow(t,2)*rnd()-.15*rnd();oval(g,X(v),Y(y),9,2.3,i%3?'#16233c':'#d6e2f6',.3+t)}box(9.7,11.5,.98,1.05,'#8a7a36')
  // 窓枠と庇
  for(const v of [3.02,3.2,4.0,4.74,5.48,9.98,10.72,11.46,12.18,12.3])box(v,v+.055,.74,2.56,'#0d0f12');box(3.02,3.26,.74,2.6,'#0d0f12');box(12.18,12.42,.74,2.6,'#0d0f12');box(3.02,12.4,2.48,2.6,'#101114');poly(g,[[X(2.18),Y(2.94)],[X(13.26),Y(2.94)],[X(13.26),Y(2.8)],[X(12.4),Y(2.56)],[X(3.05),Y(2.56)],[X(2.18),Y(2.8)]],'rgba(14,15,18,.86)');box(2.18,13.26,2.8,2.94,'#15171b');box(2.18,13.26,2.785,2.81,'#4b5662');for(const v of [4.5,6.1,9.2,11.0])poly(g,[[X(v),Y(2.8)],[X(v+.12),Y(2.8)],[X(v+(v<7.7?.35:-.35)),Y(2.56)],[X(v+(v<7.7?.25:-.45)),Y(2.56)]],'#22262c')
  // 木の扉4枚と、中央の縦長の取っ手
  box(5.82,9.7,0,2.76,'#1c1512');for(const [a,e] of [[5.87,6.79],[6.81,7.71],[7.74,8.66],[8.69,9.63]])for(let j=0;j<11;j++){const y=.02+j*.21,t=.86+.14*rnd();box(a,e,y,y+.203,`rgb(${Math.round(196*t)},${Math.round(140*t)},${Math.round(48*t)})`);for(let i=0;i<5;i++)box(a,e,y+.03+i*.035,y+.032+i*.035,'rgba(110,70,16,.16)')}for(const v of [7.63,7.8])box(v,v+.045,.3,2.0,'#17191c')
  // 白く光る館名
  g.save();g.shadowColor='#8fd0ff';g.shadowBlur=16;g.font=face(700,82,latin);g.fillStyle='#bfe2ff';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('EARTH MART',X(7.77),Y(2.98),X(9.72)-X(5.86));g.shadowBlur=0;g.fillStyle='#d9efff';g.fillText('EARTH MART',X(7.77),Y(2.98),X(9.72)-X(5.86));g.restore()
  // 植え込みと白い腰
  for(const [a,e] of [[1.1,5.84],[9.68,14.45]]){box(a,e,0,.4,'#cfd2d6');box(a,e,.0,.17,'#8b8178');box(a,e,.385,.42,'#5b6066');for(let i=0;i<(e-a)*150;i++){const v=a+rnd()*(e-a),l=.12+rnd()*.42,o=(rnd()-.5)*.16;g.strokeStyle=['#1d4a22','#2c6a2c','#4d8f3a','#79a848','#183a1c'][i%5];g.lineWidth=1.5+rnd()*2.6;g.beginPath();g.moveTo(X(v),Y(.41));g.quadraticCurveTo(X(v+o*.3),Y(.41+l*.7),X(v+o),Y(.41+l));g.stroke()}}
  fill(g,grad(g,0,0,w,0,[[0,'rgba(0,0,0,.86)'],[.13,'rgba(0,0,0,.12)'],[.2,'rgba(0,0,0,0)'],[.8,'rgba(0,0,0,0)'],[.87,'rgba(0,0,0,.12)'],[1,'rgba(0,0,0,.86)']]),0,0,w,Y(.42))
 })

 // ── いのちのフロア ──
 for(let i=0;i<4;i++)tile('枯れ草'+i,250,330,(g,w,h)=>{
  const stem=(x,y,a,l,t,d)=>{const e=[x+Math.sin(a)*l,y-Math.cos(a)*l];g.strokeStyle=['#8b7b5c','#a3916d','#6b5e46','#bdab85','#7c7154'][Math.floor(rnd()*5)];g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(a*.6)*l*.6,y-Math.cos(a*.6)*l*.6,...e);g.stroke();if(d>0)for(let k=0;k<4;k++)stem(x+(e[0]-x)*(.32+.2*k),y+(e[1]-y)*(.32+.2*k),a+(rnd()-.5)*1.35,l*(.3+.2*rnd()),Math.max(1.6,t*.56),d-1);else if(rnd()<.5){const c=['#ad9a70','#c6b487','#8d7d5a','#988f62','#a48b60'][Math.floor(rnd()*5)];oval(g,e[0],e[1],1.2+1.3*rnd(),2.4+3.2*rnd(),c,a+(rnd()-.5))}}
  g.lineCap='round';for(let j=0;j<15;j++)stem(w*(.16+.68*rnd()),h,(rnd()-.5)*.78,h*(.5+.42*rnd()),3.2+1.6*rnd(),2)
 })
 tile('瓶の題字',720,110,(g,w,h)=>{fill(g,'#7d7a72',0,0,w,h);say(g,'We eat with our eyes first.',w/2,54,34,{f:latin,w:600,c:'#23221f',a:'center'});say(g,'— Marcus Gavius Apicius',w/2,86,17,{f:latin,c:'#2b2a27',a:'center'})})
 tile('ショーケースの題字',300,402,(g,w,h)=>{fill(g,'#e3e9f6',0,0,w,h)
  g.save();g.beginPath();const c=['#d4481f','#2f7d3a','#e2b21c'],s='いのち';g.font=face(800,31,sans);[...s].forEach((e,i)=>{const x=10+i*31;g.fillStyle=c[2];g.fillText(e,x,160);g.globalCompositeOperation='source-atop';g.globalCompositeOperation='source-over';for(let y=0;y<8;y++)for(let q=0;q<8;q++){if(rnd()<.45){g.save();g.beginPath();g.rect(x+q*4,132+y*4,4,4);g.clip();g.fillStyle=c[(q+y+i)%3];g.fillText(e,x,160);g.restore()}}});g.restore()
  say(g,'の ショーケース',106,160,25,{w:700,c:'#2a2a2e'});say(g,'Showcase of',12,186,17,{f:latin,w:600,c:'#2a2a2e'});say(g,'Lives',116,186,17,{f:latin,w:800,c:'#8a9a1c'})
  say(g,'世界の人々がいただく主な食べものと年間消費量（いのちの数 / 年）',12,212,9.4,{w:600,c:'#2a2a2e',max:w-20});lines(g,['他の雑食性動物と比べても人間が食べる食材の数は圧倒的に多く、','数万種もあると言われています。ここに並んでいるのは、ほんの一部。','私たちは、これだけの種類と数の「いのち」に支えられているのです。'],12,228,8.4,13,{c:'#2a2a2e',max:w-22})
  lines(g,['Major foods consumed by people around','the world and annual consumption (lives/year)'],12,276,9.6,14,{f:latin,w:700,c:'#2a2a2e'});lines(g,['Compared to other omnivorous animals,','the number of foodstuffs that humans eat is by far the largest,','with tens of thousands of species. Those listed here are just a few.','We are supported by so many kinds and numbers of "life".'],12,304,8.2,12.4,{f:latin,w:600,c:'#2a2a2e',max:w-20})})
 // 流れる食品トレーの札。10枚×10段。数が読めなかった品は行の線だけを残す。
 tile('トレーの札',1500,820,g=>{const ink=['#d8b23a','#7fae4a','#4f9ec4','#8fb545','#c8a832'];showcase.forEach(({n,e,c},i)=>{const x=i%10*150,y=Math.floor(i/10)*82
  fill(g,'#f3f5f9',x,y,150,82);['EA','RT','H M','AR','T'].forEach((t,j)=>say(g,t,x+3+[0,17,33,57,74][j],y+14,12,{f:latin,w:700,c:ink[j]}));for(let j=0,p=x+93;p<x+147;j++){const l=1.2+(j*7+i*3)%4*.7;fill(g,'#33363d',p,y+3,l,12);p+=l+1.2+(j*5+i)%3*.7}
  say(g,n,x+3,y+36,15,{w:600,c:'#1f2228',max:142});say(g,e,x+3,y+55,12.6,{f:latin,w:600,c:'#23262c',max:142});if(c)say(g,c,x+3,y+74,14,{f:latin,w:600,c:'#1f2228',max:142});else rows(g,x+3,y+65,92,1,10,.8,'34,37,44',.9)})})
 // 光る台の中の食卓の写真。人物は輪郭だけにとどめ、卓と料理の配置と色を残す。
 for(let i=0;i<13;i++)tile('食卓'+i,204,136,(g,w,h)=>{const tone=[['#8b5b3c','#c08a52','#e2c08a'],['#5d6b52','#9a8a5a','#d8cda4'],['#6b4a4a','#b36a4c','#e8b27a'],['#4c5a68','#8c93a0','#d6d3c8'],['#7a5230','#c4854a','#efd09a']][i%5];fill(g,grad(g,0,0,0,h,[[0,tone[0]],[.55,tone[1]],[1,tone[2]]]),0,0,w,h);poly(g,[[w*.1,h],[w*.26,h*.52],[w*.76,h*.5],[w*.94,h]],i%2?'#b9ab93':'#7f4d2e');for(let j=0;j<4+i%3;j++){const x=w*(.18+j*.62/(3+i%3)),y=h*(.4+.04*((j*3+i)%3));oval(g,x,y,11,13,'rgba(52,36,28,.72)');poly(g,[[x-19,h*.64],[x-13,y+10],[x+13,y+10],[x+19,h*.64]],['#8e3d34','#3f5a7a','#c9b27a','#556a4a'][(i+j)%4])}for(let j=0;j<12;j++){const x=w*(.25+.5*rnd()),y=h*(.62+.3*rnd());oval(g,x,y,10,6,'#eee8dc');oval(g,x,y,7,4,['#b5472c','#d49a3a','#6f8f3c','#7d4a2a','#e8dfc0'][j%5])}fill(g,'rgba(255,255,255,.1)',0,0,w,h);rows(g,w*.56,h-34,w*.38,1,8,.95,'255,255,252',.62);rows(g,w*.56,h-24,w*.4,3,6,.8,'250,250,246')})
 // 和紙に描いた細い格子。横の線は4本ずつ寄った帯が4か所あり、その間は広い。銘板は白抜きの文字に細い輪郭。
 tile('カートの布',660,320,(g,w,h)=>{fill(g,'#f6f8f5',0,0,w,h);for(let i=0;i<=33;i++)fill(g,'#7f8785',Math.min(w-1.5,i*w/33),0,1.5,h);for(const q of [0,.03,.045,.06,.075,.13,.19,.25,.3,.315,.33,.345,.4,.46,.52,.57,.585,.6,.615,.67,.73,.79,.83,.845,.86,.875,.92,.96,.995])fill(g,'#6f7775',0,q*h,w,1.5)})
 tile('カートの銘板',620,150,(g,w,h)=>{fill(g,'#f6f8f5',0,0,w,h);g.strokeStyle='#3f4443';g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);for(const [x,y] of [[-2,0],[2,0],[0,-2],[0,2],[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])say(g,'EARTH MART',w/2+x,108+y,88,{f:latin,w:700,c:'#3a3f3e',a:'center',max:w-44});say(g,'EARTH MART',w/2,108,88,{f:latin,w:700,c:'#fbfcfa',a:'center',max:w-44})})
 const fish=(g,w,h,c,shark)=>{g.fillStyle=c;g.beginPath();g.moveTo(w*.02,h*.52);g.bezierCurveTo(w*.2,h*.2,w*.5,h*.18,w*.82,h*.46);g.lineTo(w*.98,h*.18);g.lineTo(w*.93,h*.52);g.lineTo(w*.98,h*.8);g.lineTo(w*.82,h*.56);g.bezierCurveTo(w*.5,h*.8,w*.2,h*.76,w*.02,h*.52);g.fill();if(shark){g.beginPath();g.moveTo(w*.38,h*.26);g.lineTo(w*.5,h*.0);g.lineTo(w*.52,h*.28);g.fill();g.beginPath();g.moveTo(w*.34,h*.66);g.lineTo(w*.5,h*1);g.lineTo(w*.48,h*.68);g.fill()}}
 tile('鮫',300,120,(g,w,h)=>fish(g,w,h,'#eef3f7',true))
 tile('魚影',420,330,(g,w,h)=>{for(let i=0;i<58;i++){const s=20+rnd()*40;g.save();g.translate(rnd()*w,rnd()*h);g.rotate((rnd()-.5)*.8+(rnd()<.5?pi:0));fish(g,s,s*.4,'#4d5a72',false);g.restore()}})
 tile('色の銘',250,150,(g,w,h)=>mark(g,20,68,62,'#000',true,['#e8833a','#4a8f5a','#5aa0c8','#7fb24a','#63b7c9','#e0b52e','#8ab84a','#5a9fd0','#6fb8c4']))
 tile('床の枠',560,200,(g,w,h)=>{g.strokeStyle='#17171a';g.lineWidth=7;const s='Please enjoy it in this space';g.beginPath();for(const [a,e] of [[8,150],[410,552]]){g.moveTo(a,192);g.lineTo(e,192)}g.moveTo(8,196);g.lineTo(8,150);g.moveTo(552,196);g.lineTo(552,150);g.moveTo(8,54);g.lineTo(8,8);g.lineTo(60,8);g.moveTo(552,54);g.lineTo(552,8);g.lineTo(500,8);g.stroke();say(g,s,280,196,17,{f:latin,w:600,c:'#17171a',a:'center'});for(const [x,a] of [[12,-pi/2],[548,pi/2]]){g.save();g.translate(x,102);g.rotate(a);say(g,s,0,5,8.6,{f:latin,w:600,c:'#17171a',a:'center'});g.restore()}})
 tile('一食入魂',160,170,(g,w,h)=>{fill(g,'#f3f0e6',0,0,w,h);for(const [c,x,y] of [['一',120,62],['食',120,132],['入',52,62],['魂',52,136]]){g.save();g.translate(x,y);g.rotate(-.03);say(g,c,0,0,58,{f:brush,w:800,c:'#1a1714',a:'center'});g.restore()}fill(g,'#b2281e',14,144,16,16)})
 tile('未来の題字',620,86,(g,w,h)=>say(g,'Marketplace of the Future',w/2,58,47,{f:latin,w:500,c:'#f4f4f2',a:'center',max:w-10}))
 tile('床の題字',620,160,(g,w,h)=>{g.save();g.translate(w/2,760);const s='Marketplace of Life',a=.72;g.font=face(500,56,latin);const e=[...s].map(c=>g.measureText(c).width),l=e.reduce((x,y)=>x+y,0);let p=-l/2;[...s].forEach((c,i)=>{const t=(p+e[i]/2)/l*a;g.save();g.rotate(t);say(g,c,0,-690,56,{f:latin,c:'#26262a',a:'center'});g.restore();p+=e[i]});g.restore()})

 // ── 未来のフロア ──
 tile('鮨の画面',300,430,(g,w,h)=>{fill(g,grad(g,0,0,0,h,[[0,'#cfe9c0'],[.5,'#e4f3d8'],[1,'#c9dfb8']]),0,0,w,h);for(let j=0;j<2;j++)for(let i=0;i<22;i++)fill(g,'rgba(120,150,90,.42)',6+i*13.4,28+j*52+18*Math.sin(i/21*pi),8,40)
  // 人物は写実にせず、白衣と所作の輪郭だけを面で示す
  const x=w/2;poly(g,[[x-74,h-30],[x-82,h*.68],[x-56,h*.54],[x-18,h*.485],[x+18,h*.485],[x+56,h*.54],[x+82,h*.68],[x+74,h-30]],'#f3f4f0');oval(g,x,h*.40,27,35,'#c7a184');fill(g,'#c7a184',x-10,h*.46,20,18);poly(g,[[x-16,h*.49],[x,h*.56],[x+16,h*.49]],'#e3e6df');g.strokeStyle='rgba(120,135,120,.6)';g.lineWidth=2;g.beginPath();g.moveTo(x-50,h*.6);g.lineTo(x-30,h*.78);g.moveTo(x+50,h*.6);g.lineTo(x+30,h*.78);g.stroke();oval(g,x-8,h*.81,20,10,'#cfa98c',.2);oval(g,x+12,h*.8,18,9,'#c7a184',-.2)
  fill(g,'#c89a5e',0,h-44,w,44);fill(g,'#e0b679',0,h-44,w,6);round(g,w-66,h-74,50,32,5,'#a67a44');for(let i=0;i<6;i++)fill(g,'#7d5a2e',w-64,h-70+i*5,46,1.4)})
 tile('すきやばし',360,120,(g,w,h)=>{g.fillStyle='rgba(0,0,0,0)';say(g,'SUKIYABASHI JIRO',w/2,58,33,{f:latin,c:'#3a2817',a:'center',max:w-8,gap:2});say(g,'すきやばし次郎',w/2,94,21,{w:600,c:'#3a2817',a:'center',gap:3})})
 tile('すしの端末',150,104,(g,w,h)=>{fill(g,'#070708',0,0,w,h);g.strokeStyle='rgba(230,230,226,.5)';g.lineWidth=1.4;g.strokeRect(10,10,w-20,h-20);oval(g,w*.32,h*.55,22,9,'#e9e2d2');oval(g,w*.32,h*.47,25,9,'#b53a2a');rows(g,w*.56,34,46,5,9,.6,'230,230,226')})
 tile('黒い銘',200,76,(g,w,h)=>mark(g,24,48,26,'#1d1d1f'))
 tile('COOKING PLAY',330,58,(g,w,h)=>say(g,'COOKING PLAY',w/2,44,42,{f:latin,w:700,c:'#ff2f2a',a:'center',max:w-6}))
 tile('COOKING REC',330,58,(g,w,h)=>say(g,'COOKING REC',w/2,44,42,{f:latin,w:700,c:'#ff2f2a',a:'center',max:w-6}))
 tile('調理の矢印',380,58,(g)=>{for(let i=0;i<10;i++)poly(g,[[8+i*37,29],[36+i*37,10],[36+i*37,48]],'#ff3226')})
 tile('白い銘',150,50,(g,w,h)=>{g.clearRect(0,0,w,h);say(g,'EARTH MART',w/2,34,24,{f:latin,w:700,c:'#fff',a:'center',max:w-8})})
 tile('キャラメルの印',110,116,(g,w,h)=>{fill(g,'#e8e6e2',0,0,w,h);g.strokeStyle='#9a9a98';g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.arc(55,58,30+i*4,i*2.1,i*2.1+1.5);g.stroke()}g.beginPath();g.ellipse(55,58,10,18,.5,0,2*pi);g.stroke()})
 // 樽の銘。会期中の写真で見える側だけ。
 const keg=(key,draw)=>tile('樽'+key,230,192,(g,w,h)=>{draw(g,w,h)})
 keg('Glico',(g,w,h)=>{g.font='italic 700 66px "Brush Script MT","Snell Roundhand","Apple Chancery",cursive';g.fillStyle='#b5182c';g.textAlign='center';g.fillText('Glico',w/2,h*.62,w*.86)})
 keg('SEVEN',(g,w,h)=>{const x=w/2-48,y=34;poly(g,[[x,y+30],[x+96,y+30],[x+88,y+118],[x+8,y+118]],'#0d7a4c');poly(g,[[x+14,y],[x+90,y],[x+90,y+16],[x+52,y+92],[x+28,y+92],[x+64,y+22],[x+14,y+22]],'#d8491f');fill(g,'#f1ede0',x,y+52,96,24);say(g,'ELEVEN',x+48,y+72,21,{f:latin,w:800,c:'#a8202c',a:'center',max:90})})
 keg('NICHIREI',(g,w,h)=>{const x=w/2-40;poly(g,[[x,30],[x+22,30],[x+46,86],[x+46,30],[x+78,30],[x+78,118],[x+56,118],[x+30,62],[x+30,118],[x,118]],'#b0182c');say(g,'ニチレイ',w/2,154,26,{w:800,c:'#b0182c',a:'center'})})
 keg('FOODLIFE',(g,w,h)=>{g.strokeStyle='#2a5a9a';g.lineWidth=13;g.beginPath();g.arc(w/2,74,30,.5,4.6);g.stroke();g.strokeStyle='#5aa848';g.beginPath();g.arc(w/2+4,74,30,4.8,6.7);g.stroke();say(g,'FOOD&LIFE',w/2,136,24,{f:latin,w:800,c:'#26303c',a:'center'});say(g,'COMPANIES',w/2,158,19,{f:latin,w:700,c:'#26303c',a:'center'})})
 keg('KANTELE',(g,w,h)=>{say(g,'8',36,112,50,{f:latin,w:800,c:'#a02838'});say(g,'カンテレ',70,110,37,{w:800,c:'#3c3a3c'})})
 keg('協会',(g,w,h)=>{oval(g,w/2,46,15,15,'#4a4a4c');for(let i=0;i<4;i++){oval(g,52,82+i*22,7,7,'#4a4a4c');rows(g,68,76+i*22,112,1,14,.72)}})
 keg('GALILEI',(g,w,h)=>say(g,'GALILEI',w/2,112,46,{f:latin,w:800,c:'#2c3038',a:'center',gap:2,max:w-20}))
 keg('赤青',(g,w,h)=>{g.save();g.beginPath();g.arc(w/2,80,46,0,2*pi);g.clip();for(let i=0;i<8;i++)fill(g,i%2?'#e9e4d8':i<4?'#a8283a':'#2c4470',w/2-50,34+i*12,100,12);g.restore();rows(g,w/2-44,140,88,2,14,.66)})
 tile('梅の樽',330,96,(g,w,h)=>{say(g,'UMEBOSHI',8,44,30,{f:latin,w:600,c:'#4a2c14'});say(g,'BANPAKU-ZUKE',178,44,16,{f:latin,w:600,c:'#4a2c14'});say(g,'2025',40,82,22,{f:latin,c:'#4a2c14'});fill(g,'#4a2c14',106,73,72,2);poly(g,[[178,68],[188,74],[178,80]],'#4a2c14');say(g,'2050',200,82,22,{f:latin,c:'#4a2c14'})})
 tile('梅の説明板',400,300,(g,w,h)=>{say(g,'UMEBOSHI',18,56,32,{f:latin,c:'#f0efec',gap:1});say(g,'BANPAKU-ZUKE',208,56,18,{f:latin,c:'#f0efec'});say(g,'2025',50,92,22,{f:latin,c:'#f0efec'});fill(g,'#f0efec',116,83,90,1.6);say(g,'2050',222,92,22,{f:latin,c:'#f0efec'});rows(g,18,124,w-50,6,16,.62,'232,232,228');rows(g,18,232,w-50,5,11,.5,'232,232,228')})
 const ema=(g,w,h,back)=>{poly(g,[[0,h],[0,h*.15],[w/2,0],[w,h*.15],[w,h]],'#c2181c');poly(g,[[5,h-5],[5,h*.15+5],[w/2,6],[w-5,h*.15+5],[w-5,h-5]],'#f4f1ea');if(back)return;oval(g,w/2-5,h*.84,4.4,4.4,'#cf2a26');say(g,'EXPO 2025',w/2+1,h*.88,7,{f:latin,w:700,c:'#cf2a26'})}
 for(let i=0;i<6;i++)tile('絵馬'+i,112,92,(g,w,h)=>{if(i===5){ema(g,w,h,true);oval(g,w/2,h*.6,26,24,'#e8833a');tate(g,'五福を開く',w/2-14,30,11,{f:brush,w:800});tate(g,'梅花',w/2+14,32,15,{f:brush,w:800});return}ema(g,w,h);for(let j=0;j<3;j++){let x=14+j*3;while(x<w-22){const l=5+9*rnd();g.strokeStyle=['#2a2a30','#5a2a6a','#2a3a6a','#3a3a3a','#6a2a3a'][i];g.lineWidth=1.8;g.beginPath();g.moveTo(x,28+j*13);g.quadraticCurveTo(x+l*.5,28+j*13-7*rnd(),x+l,28+j*13+4*(rnd()-.5));g.stroke();x+=l+3}}})
 tile('絵馬空',112,92,(g,w,h)=>ema(g,w,h))
 tile('梅花五福',170,162,(g,w,h)=>{fill(g,'#f2f0ea',0,0,w,h);tate(g,'梅花',112,54,33,{f:brush,w:800,c:'#141210'});tate(g,'五福を開く',68,40,25,{f:brush,w:800,c:'#141210'});tate(g,'熊野本宮大社宮司 九鬼家隆',28,28,8.8,{f:brush,w:600,c:'#222'})})
 tile('梅の案内',170,152,(g,w,h)=>{fill(g,'#a9a9a8',0,0,w,h);say(g,'UMEBOSHI',26,28,13,{f:latin,w:600});say(g,'BANPAKU-ZUKE',96,28,8,{f:latin,w:600});say(g,'2025 ⟶ 2050',w/2,44,9,{f:latin,a:'center'});rows(g,14,56,64,9,9,.55);rows(g,92,56,64,9,9,.5)})
 tile('絵馬の説明',560,306,(g,w,h)=>{fill(g,'#e6e5e2',0,0,w,h);lines(g,['この絵馬は、熊野本宮大社でご祈祷していただいた後、','万博漬けを配布する2050年まで紀州梅の会で保管します。','25年後に残したい、あなたの願いやメッセージを書いてください。'],w/2,56,18.6,32,{w:500,c:'#1d1d1f',a:'center',max:w-20});lines(g,['After receiving blessings at Kumano Hongu Taisha,','this Ema (wooden plaque) will be safely stored by the Kishū Ume Association until the year 2050,','when the Banpaku-zuke is distributed.','Write your wish or message to be left for the next 25 years.'],w/2,166,13,23,{f:latin,c:'#1d1d1f',a:'center',max:w-14})})
 // ── 物販 ──
 tile('KIOSKU',160,70,(g,w,h)=>{g.strokeStyle='#f1ebe0';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);say(g,'KIOSKU',w/2,48,35,{f:latin,w:800,c:'#f6f1e8',a:'center',max:w-26})})
 tile('矢印の札',380,176,(g,w,h)=>{const p=[[8,82],[128,6],[122,46],[372,62],[362,122],[118,112],[116,168]];poly(g,p,'#b9853f');g.strokeStyle='#17140f';g.lineWidth=6;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*.965+7,y*.93+6):g.moveTo(x*.965+7,y*.93+6));g.closePath();g.stroke();g.save();g.rotate(.06);say(g,'ここでしか買えないものばかりです。',84,78,17.4,{w:700,c:'#1a1510',max:268});say(g,'（ホント）',288,98,15,{w:700,c:'#1a1510'});g.restore()})
 tile('筆談の札',100,128,(g,w,h)=>{fill(g,'#eef0f2',0,0,w,h);fill(g,'#2a66b0',0,h-34,w,34);rows(g,12,16,72,6,12,.55)})
 // ── エピローグ ──
 tile('Welcome',560,94,(g,w,h)=>{fill(g,'#0b0b0c',0,0,w,h);g.font=face(400,42,latin);const a=g.measureText('Welcome to ').width;g.font=face(800,42,latin);const e=g.measureText('EARTH MART').width,x=(w-a-e)/2;say(g,'Welcome to ',x,62,42,{f:latin,w:400,c:'#fff'});say(g,'EARTH MART',x+a,62,42,{f:latin,w:800,c:'#fff'})})
 tile('ごちそうさま',72,110,(g,w,h)=>{fill(g,'#efe2b8',0,0,w,h);tate(g,'ごちそうさま',46,22,12.4,{f:brush,w:700,c:'#231a0c'});fill(g,'#b22a1c',14,82,15,15)})
 tile('お米のキャラメル',290,190,(g,w,h)=>{fill(g,'#e6e5e2',0,0,w,h);for(const [x,s] of [[46,1],[244,-1]]){g.strokeStyle='#8f8f8d';g.lineWidth=3.4;for(let i=0;i<4;i++){g.beginPath();g.arc(x+s*26,95,58-i*5,s>0?pi*(.72+i*.05):-pi*(.28-i*.05),s>0?pi*(1.28-i*.05):pi*(.28-i*.05));g.stroke()}}say(g,'お米のキャラメル',w/2,98,22,{w:700,c:'#1c1c1e',a:'center'});say(g,'Rice Caramel',w/2,120,12,{f:latin,c:'#333',a:'center'})})
 tile('配布の札',110,140,(g,w,h)=>{fill(g,'#ebeae6',0,0,w,h);say(g,'お米のキャラメル',w/2,24,11,{w:700,a:'center'});rows(g,12,36,84,6,10,.5);fill(g,'#1c1c1e',14,102,26,26);for(let i=0;i<30;i++)fill(g,'#ebeae6',15+Math.floor(rnd()*8)*3,103+Math.floor(rnd()*8)*3,3,3);rows(g,48,106,48,3,8,.45)})
 // 卓上へ投影する言葉（透明な地に白い文字）
 tile('投影の問い',370,100,(g,w,h)=>{say(g,'食べるって、なんだろう？',w/2,44,28,{w:600,c:'#fff',a:'center'});say(g,'What does it mean to eat?',w/2,82,26,{f:'"Times New Roman",Times,serif',w:700,c:'#fff',a:'center'})})
 tile('投影の言葉',370,230,(g,w,h)=>{lines(g,['同じテーブルを囲むだけで','何だかみんなが一つになる。','・・・それが、食のちから。'],60,36,20,29,{w:600,c:'#fff'});lines(g,['By coming together around the','same table,','somehow, we all become one.','…That is the power of food.'],60,132,21,27,{f:'"Times New Roman",Times,serif',w:700,c:'#fff'})})
 tile('投影の館名',420,78,(g,w,h)=>{g.font=face(800,64,latin);const s='EARTH MART',c=['#38b8e8','#3ac09a','#8ad04a','#e8e04a','#3ac09a','','#e8d83a','#58c878','#f0d83a','#38b8e8'];g.textAlign='left';let x=6;const f=(w-12)/g.measureText(s).width;g.save();g.scale(f,1);x/=f;[...s].forEach((e,i)=>{g.fillStyle=c[i]||'#fff';g.fillText(e,x,62);x+=g.measureText(e).width});g.restore()})
 // 皿に映る食材7種
 tile('皿の食材',840,120,(g,w,h)=>{const at=i=>i*120+60;let x=at(0);g.save();g.translate(x,60);g.rotate(.3);oval(g,-6,0,34,8,'#eee6c8');for(let i=0;i<7;i++){g.strokeStyle='#8fae3c';g.lineWidth=3;g.beginPath();g.moveTo(24,0);g.lineTo(42,(i-3)*5);g.stroke()}g.restore();x=at(1);oval(g,x,60,18,14,'#f4f3ee');oval(g,x,58,14,10,'#e0a024');x=at(2);oval(g,x,60,26,17,'#4a120c');oval(g,x-6,55,9,4,'rgba(200,90,70,.5)');x=at(3);g.save();g.translate(x,60);fish(g,72,30,'#7d8894',false);g.restore();x=at(4);for(let i=0;i<26;i++)oval(g,x+(rnd()-.5)*38,60+(rnd()-.5)*24,4,2.6,'#efe6cc',rnd()*3);x=at(5);for(let i=0;i<18;i++)oval(g,x+(rnd()-.5)*34,60+(rnd()-.5)*24,9,5,['#2f6a24','#4f8c34','#1f4a1a'][i%3],rnd()*3);x=at(6);round(g,x-24,46,48,30,8,'#8a2c22');for(let i=0;i<5;i++)fill(g,'rgba(240,200,180,.6)',x-20+i*9,48,2.4,26)})
 // 日本列島の見える地球。海岸線は大づかみな形で描く。
 tile('地球',512,512,(g,w,h)=>{const q=g.createRadialGradient(w*.5,h*.5,30,w*.5,h*.5,w*.62);q.addColorStop(0,'#1f5fd0');q.addColorStop(.6,'#1243b4');q.addColorStop(1,'#081f70');fill(g,q,0,0,w,h);const land=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.closePath();g.fill();g.lineWidth=5;g.strokeStyle='rgba(90,150,190,.45)';g.stroke()}
  land([[.62,.3],[.66,.22],[.72,.2],[.78,.25],[.74,.32],[.68,.34]],'#6b7a4c');land([[.66,.36],[.69,.42],[.68,.5],[.66,.57],[.6,.62],[.52,.65],[.44,.68],[.36,.7],[.36,.67],[.44,.64],[.52,.6],[.58,.54],[.62,.46],[.63,.38]],'#75805a');land([[.4,.71],[.47,.7],[.46,.735],[.41,.745]],'#7d8a5a');land([[.31,.7],[.355,.71],[.355,.77],[.32,.81],[.29,.77]],'#748258');land([[.18,.42],[.26,.46],[.29,.56],[.27,.64],[.21,.62],[.18,.52]],'#8b8a62');land([[0,.1],[.3,.05],[.42,.16],[.34,.28],[.24,.36],[.14,.4],[.06,.5],[0,.55]],'#94875e')
  for(let i=0;i<340;i++){const x=rnd()*w,y=rnd()*h,r=5+24*rnd();oval(g,x,y,r*1.8,r*.55,`rgba(240,246,252,${.03+.12*rnd()})`,-.4+.3*Math.sin(x*.02))}})

 panels(tile,{say,lines,tate,rows,fill,grad,poly,oval,round,mark,rnd,latin,serif,brush,sans})

 // 入口の投影と扉は取り付けた瞬間から同じ画像を使う。非常口は後続の室にも必要。
 const front=sheet([cells.find(c=>c.key==='店構え'),{...cells.find(c=>c.key==='非常口')}],2048,k,mobile,renderer)
 front.paint(Infinity)
 return {...sheet(cells.filter(c=>c.key!=='店構え'),4096,k,mobile,renderer),front}
}

function sheet(cells,W,k,mobile,renderer){
 // ── 詰め合わせ ──
 // 高い面から順に、空いた長方形のうち上端が最も低い所へ置く。free は [左,上,幅,高さ] の並び。
 const pad=4;let free=[[0,0,W+pad,1e5]],end=0
 for(const c of [...cells].sort((a,b)=>b.h-a.h||b.w-a.w)){
  const w=c.w+pad,h=c.h+pad;let at=null,s=0;for(const [x,y,a,b] of free)if(a>=w&&b>=h){const k=y*1e4+a-w;if(!at||k<s){at=[x,y];s=k}}
  const [x,y]=at,X=x+w,Y=y+h,next=[];c.x=x;c.y=y;end=Math.max(end,Y)
  for(const f of free){const [p,q,a,b]=f;if(p>=X||p+a<=x||q>=Y||q+b<=y){next.push(f);continue}if(p<x)next.push([p,q,x-p,b]);if(p+a>X)next.push([X,q,p+a-X,b]);if(q<y)next.push([p,q,a,y-q]);if(q+b>Y)next.push([p,Y,a,q+b-Y])}
  free=next.filter((f,i)=>!next.some((g,j)=>j!==i&&g[0]<=f[0]&&g[1]<=f[1]&&g[0]+g[2]>=f[0]+f[2]&&g[1]+g[3]>=f[1]+f[3]&&(j<i||g.some((v,k)=>v!==f[k]))))
 }
 const H=Math.ceil(end/64)*64,canvas=document.createElement('canvas');canvas.width=W*k;canvas.height=H*k
 const g=canvas.getContext('2d',{willReadFrequently:false}),rects={}
 for(const c of cells){rects[c.key]=[(c.x+.75)/W,1-(c.y+c.h-.75)/H,(c.x+c.w-.75)/W,1-(c.y+.75)/H]}
 // 1枚ずつ描く。接近中の画面を止めないよう、呼び出し側が小分けに進める。
 let next=0
 const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.anisotropy=mobile?2:Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1)
 const paint=limit=>{const t=performance.now();while(next<cells.length&&performance.now()-t<limit){const c=cells[next++];g.save();g.setTransform(k,0,0,k,c.x*k,c.y*k);g.beginPath();g.rect(0,0,c.w,c.h);g.clip();g.lineCap='butt';g.lineJoin='miter';c.draw(g,c.w,c.h);g.restore()}return next>=cells.length}
 return {texture,rect:k=>rects[k],paint,size:[W*k,H*k],list:cells.map(c=>[c.key,c.w,c.h]),canvas}
}
