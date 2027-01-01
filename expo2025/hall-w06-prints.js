// W06 館内の掲示。写真で読めた語だけを文字にし、読めない段落は行の長さと濃さだけを残す。
import {pen as inkPen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const font='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
function sheet(w,h,draw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(inkPen(c.getContext('2d'),letters))
  const t=new T.CanvasTexture(c)
  t.anisotropy=8;t.needsUpdate=true
  return t
}
let seed=7
const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
function pen(c,unit){
  const text=(s,x,y,size,o={})=>{
    c.font=`${o.weight||500} ${size*unit}px ${font}`;c.fillStyle=o.color||'#20233f';c.textAlign=o.align||'left';c.textBaseline='alphabetic'
    c.save();c.translate(x*unit,y*unit)
    const wide=c.measureText(s).width,k=o.width?Math.min(1.35,o.width*unit/wide):1
    c.scale(k,1);c.fillText(s,0,0);c.restore()
  }
  // 判読できない段落。字の密度だけを持つ短い線の並び
  const lines=(x,y,w,rows,pitch,o={})=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
    c.fillStyle=o.color||'#777a7c'
    for(let r=0;r<rows;r++){
      const end=w*(r===rows-1?.3+.5*rnd():.94+.06*rnd())
      for(let p=0;p<end;){const l=pitch*(o.latin?.35+.9*rnd():.52);c.globalAlpha=.45+.4*rnd();void[(x+p)*unit,(y+r*pitch)*unit,Math.max(1,l*unit),Math.max(1,pitch*(o.latin?.36:.52)*unit)];p+=l+pitch*(o.latin?.24:.13)}
    }
    c.globalAlpha=1
  }
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x*unit,y*unit,w*unit,h*unit)}
  const clip=(x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x*unit,y*unit,w*unit,h*unit);c.clip();c.translate(x*unit,y*unit);f(w*unit,h*unit);c.restore()}
  const logo=(x,y,s,color)=>{
    c.save();c.translate(x*unit,y*unit);c.scale(s*unit,s*unit);c.fillStyle=c.strokeStyle=color;c.lineCap='round'
    c.lineWidth=.13;c.beginPath();c.moveTo(.2,.72);c.lineTo(.52,.62);c.moveTo(.55,.6);c.lineTo(.78,.16);c.stroke()
    for(const [a,b,r]of [[.18,.72,.18],[.54,.60,.20],[.80,.13,.12]]){c.beginPath();c.arc(a,b,r,0,7);c.fill()}
    c.globalCompositeOperation='destination-out';c.beginPath();c.arc(.54,.6,.085,0,7);c.fill();c.restore()
  }
  return {text,lines,box,clip,logo}
}
// 掲示写真の内容を示す簡略な図。元写真の転載はしない。
const views={
  piles(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#aab9d0');g.addColorStop(.62,'#dfe3e8');g.addColorStop(.66,'#6c7d97');g.addColorStop(1,'#b09a86');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#4b4d5e';c.fillRect(w*.38,h*.06,w*.05,h*.72);c.fillRect(w*.66,h*.12,w*.045,h*.66);c.fillStyle='#d9643a';c.fillRect(w*.33,h*.74,w*.17,h*.08)},
  grove(c,w,h){c.fillStyle='#6f9a45';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=['#8fb95c','#4f7a34','#a9cc78','#3e6430'][i%4];c.fillRect(w*rnd(),0,w*(.03+.04*rnd()),h)}},
  fibre(c,w,h){c.fillStyle='#1d1e22';c.fillRect(0,0,w,h);const g=c.createLinearGradient(w*.4,0,w,h);g.addColorStop(0,'#1d1e2200');g.addColorStop(.5,'#6f789055');g.addColorStop(1,'#1d1e2200');c.fillStyle=g;c.fillRect(0,0,w,h)},
  kraft(c,w,h){c.fillStyle='#ad9270';c.fillRect(0,0,w,h);c.fillStyle='#c4aa86';c.beginPath();c.moveTo(w,0);c.lineTo(w,h*.8);c.lineTo(w*.2,h);c.closePath();c.fill()},
  lattice(c,w,h,bg='#b9c4d2',line='#8b6a40',n=7){c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=Math.max(1,w*.022);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=w*(i+.5*(j%2))/(n-1),y=h*j/(n-1),r=w*.62/(n-1);c.beginPath();for(let k=0;k<7;k++)c[k?'lineTo':'moveTo'](x+r*Math.sin(k*Math.PI/3),y+r*Math.cos(k*Math.PI/3));c.stroke()}},
  shell(c,w,h,line='#6c7480'){c.fillStyle='#a9bdd4';c.fillRect(0,0,w,h);c.fillStyle='#d7dadb';c.fillRect(0,h*.78,w,h*.22);c.strokeStyle=line;c.lineWidth=Math.max(1,w*.012);for(let i=-6;i<=6;i++){c.beginPath();c.ellipse(w*.5,h*.8,Math.abs(w*.44*i/6),h*.62,0,Math.PI,2*Math.PI);c.stroke();c.beginPath();c.ellipse(w*.5,h*.8,w*.44*Math.cos(i*.2),h*.62*(i+7)/13,0,Math.PI,2*Math.PI);c.stroke()}},
  site(c,w,h){
    // 並べた材の束。写真の内容は判別できる範囲の素材と向きだけを残す
    c.fillStyle='#a8adb0';c.fillRect(0,0,w,h);c.fillStyle='#7c8288';c.fillRect(0,h*.72,w,h*.28)
    for(let b=0;b<3;b++){const a=-.5+rnd(),x=w*(.15+.3*b),y=h*(.35+.4*rnd()),n=5;for(let i=0;i<n;i++){c.strokeStyle=['#c9ad80','#a98a5c','#dcc8a2','#8b714c'][i%4];c.lineWidth=h*.055;c.beginPath();c.moveTo(x-w*.32*Math.cos(a),y-w*.32*Math.sin(a)+i*h*.062);c.lineTo(x+w*.36*Math.cos(a),y+w*.36*Math.sin(a)+i*h*.062);c.stroke()}}
  },
  atoll(c,w,h){c.fillStyle='#2f7f9b';c.fillRect(0,0,w,h);c.fillStyle='#68c0c4';c.beginPath();c.ellipse(w*.5,h*.5,w*.36,h*.42,.6,0,7);c.fill();c.fillStyle='#567a4c';c.beginPath();c.ellipse(w*.5,h*.5,w*.19,h*.33,.6,0,7);c.fill()},
  hall(c,w,h){c.fillStyle='#c9b592';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.strokeStyle=i%2?'#8d6b42':'#eee1c6';c.lineWidth=w*.03;c.beginPath();c.arc(w*.5,h*1.02,h*(.15+.12*i),Math.PI,2*Math.PI);c.stroke()}}
}
const unread='#7c7f80',ink='#1f2340',wall='#dcddd8'
// 建築の解説壁。横8.4m、高さ2.55m
export const panelSize=[8.4,2.55]
export function panelPrint(mobile){
  const W=mobile?1536:3584,u=W/panelSize[0]
  return sheet(W,Math.round(u*panelSize[1]),c=>{
    const {text,lines,box,clip}=pen(c,u)
    box(0,0,...panelSize,wall)
    text('BLUE OCEAN DOME',.12,.42,.25,{weight:700,width:2.45})
    text('建築の特徴｜Features of the  Architecture',1.02,.66,.082,{width:1.46})
    lines(1.02,.70,.62,1,.05)
    c.lineWidth=u*.006
    for(const [x,y,r,col]of [[.30,1.24,.095,'#b98a62'],[.58,1.10,.215,'#8b9194'],[.86,.98,.095,'#b98a62']]){c.strokeStyle=col;c.beginPath();c.arc(x*u,y*u,r*u,0,7);c.stroke();for(let i=-3;i<4;i++){c.globalAlpha=.35;c.beginPath();c.ellipse(x*u,y*u,Math.abs(i)*r*u/4,r*u,0,0,7);c.stroke();c.globalAlpha=1}}
    lines(.22,1.44,.16,3,.03);lines(.48,1.44,.40,3,.03)
    lines(1.02,.90,.84,1,.05,{color:'#3b3e4c'});lines(1.90,.90,.72,1,.05,{color:'#3b3e4c',latin:1})
    lines(1.02,.99,.80,11,.047);lines(1.90,.98,.82,13,.042,{latin:1})
    ;['piles','grove','fibre','kraft'].forEach((n,i)=>{clip(1.02+.437*i,1.62,.413,.50,(w,h)=>views[n](c,w,h));lines(1.02+.437*i,2.145,.2,2,.024)})
    const head=(x,a,b,e,w)=>{text(a,x,.36,.068,{color:'#333645',width:w[2]});text(b,x,.585,.085,{weight:700,width:w[0]});text(e,x,.68,.052,{width:w[1],color:'#33364a'})}
    head(3.02,'竹｜BAMBOO','木よりも成長が早く強い竹','A strong natural material that grows faster than trees',[.86,1.28])
    lines(3.02,.80,.62,7,.046);lines(3.68,.80,.62,10,.041,{latin:1})
    for(let i=0;i<4;i++)clip(3.02+.325*i,1.30,.30,.22,(w,h)=>views.site(c,w,h))
    lines(3.02,1.545,.5,4,.024)
    for(let i=0;i<6;i++)clip(3.02+.435*(i%3),1.70+.30*(i>2),.415,.28,(w,h)=>i===5?views.lattice(c,w,h,'#e8e4d6','#9b7340'):i===4?views.shell(c,w,h,'#7a5d3c'):views.site(c,w,h))
    lines(3.02,2.31,.7,2,.024)
    head(4.52,'CFRP  CARBON FIBER REINFORCED PLASTIC','世界初・カーボンファイバー(CFRP)建築','The world\'s first carbon fiber (CFRP) architecture',[1.18,1.22,1.27])
    lines(4.52,.80,.62,7,.046);lines(5.16,.80,.64,9,.041,{latin:1})
    for(let i=0;i<4;i++)clip(4.52+.325*i,1.30,.30,.32,(w,h)=>{views[i===1?'atoll':'site'](c,w,h);if(i===1){c.fillStyle='#e9eef4';c.fillRect(w*.2,h*.45,w*.6,h*.09)}})
    lines(4.52,1.64,1.1,3,.024)
    clip(4.52,1.76,.64,.54,(w,h)=>views.shell(c,w,h));clip(5.18,1.76,.64,.54,(w,h)=>views.shell(c,w,h,'#4c5258'))
    lines(4.52,2.32,.4,2,.024)
    head(6.0,'紙管｜PAPER TUBE','世界に根付く紙の建築','Architecture from paper, adopted worldwide',[.76,1.12])
    lines(6.0,.80,.60,8,.046);lines(6.62,.80,.62,10,.041,{latin:1})
    for(let i=0;i<6;i++){clip(6.0+.213*i,1.30,.198,.36,(w,h)=>views[i%3===1?'site':'hall'](c,w,h));lines(6.0+.213*i,1.68,.15,3,.022)}
    clip(6.0,1.76,.62,.62,(w,h)=>views.shell(c,w,h,'#59636f'));clip(6.64,1.76,.62,.62,(w,h)=>views.lattice(c,w,h,'#f0ece0','#a67b45',6))
    lines(6.0,2.40,.4,2,.024)
    c.strokeStyle=ink;c.lineWidth=u*.012;c.beginPath();c.moveTo(7.27*u,.10*u);c.lineTo(7.37*u,.26*u);c.lineTo(7.27*u,.42*u);c.stroke()
    text('大阪・関西万博からモルディブへ',7.38,.46,.068,{weight:700,width:.96});text('From Osaka, Japan to the Maldives',7.38,.55,.047,{width:.86})
    lines(7.38,.66,.42,10,.046);lines(7.83,.64,.52,14,.041,{latin:1})
    clip(7.38,1.26,.48,.42,(w,h)=>views.atoll(c,w,h));clip(7.88,1.26,.46,.42,(w,h)=>views.atoll(c,w,h))
    clip(7.38,1.70,.96,.52,(w,h)=>views.shell(c,w,h,'#4b5a5c'))
    lines(7.80,2.27,.16,1,.03,{latin:1})
    ;['ZERI JAPAN','Saraya Co., Ltd.','Tokyo Saraya Co., Ltd.'].forEach((s,i)=>text(s,7.80,2.365+.062*i,.042,{color:'#30333f'}))
  })
}
// 退場通路の壁。横18m分を上下2段に分け、1段を9mとする。
export const exitSize=[18,2.3]
export function exitPrint(mobile){
  const W=mobile?2048:4096,u=W/9,H=Math.round(u*2.3)
  return sheet(W,H*2,c=>{
    c.fillStyle='#262724';c.fillRect(0,0,W,H*2)
    for(let i=0;i<260;i++){c.fillStyle=`rgba(${i%2?'0,0,0':'92,94,86'},${.03+.05*rnd()})`;c.fillRect(W*rnd(),0,1+rnd()*u*.05,H*2)}
    const {text,lines,logo}=pen(c,u)
    // 漂着物。x は左端からの距離、y は上端からの距離
    const at=(s,f)=>{c.save();c.translate((s%9)*u,(s>=9?H:0));c.scale(u,u);f();c.restore()}
    const speck=(x,y,w,h,n,colors,size=.012)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());c.fillStyle=colors[i%colors.length];c.globalAlpha=.5+.5*rnd();c.beginPath();c.ellipse(x+Math.cos(a)*r*w/2,y+Math.sin(a)*r*h/2,size*(.4+rnd()),size*(.3+.5*rnd()),a,0,7);c.fill()}c.globalAlpha=1}
    const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w/2,h/2,0,0,7);c.fill()}
    const stroke=(w,color,f)=>{c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.beginPath();f();c.stroke()}
    at(.35,()=>{stroke(.115,'#596064',()=>{c.moveTo(0,.02);c.lineTo(0,2.18)});speck(0,1.1,.10,2.1,900,['#9aa2a5','#34393c','#737a7d'],.007)})
    at(1.45,()=>{stroke(.078,'#7a5134',()=>{c.moveTo(0,.38);c.lineTo(.01,1.15);c.bezierCurveTo(.03,1.46,.36,1.46,.36,1.15);c.lineTo(.34,.90)});stroke(.028,'#a87a50',()=>{c.moveTo(-.02,.42);c.lineTo(-.01,1.13)});speck(.0,.72,.06,.34,60,['#4d5558','#5c4738'],.012)})
    at(2.75,()=>{oval(-.02,1.16,.20,.30,'#b53a33');for(let i=0;i<6;i++)stroke(.014,'#e6d9cc',()=>{c.moveTo(-.09,1.10+i*.035);c.lineTo(0,1.075+i*.035);c.lineTo(.07,1.10+i*.035)});oval(.07,.88,.12,.34,'#d9b92f');speck(.07,.88,.10,.30,30,['#a98617','#f0d862'],.012)})
    at(3.65,()=>{oval(0,1.10,.17,.27,'#7fa6ae');oval(-.02,1.08,.08,.20,'#a7c6c9')})
    at(4.55,()=>{stroke(.045,'#b4ab98',()=>{c.ellipse(0,1.10,.075,.34,0,0,6.283)});stroke(.012,'#ded8c8',()=>{c.ellipse(-.01,1.09,.08,.35,0,2,4.5)})})
    at(5.35,()=>{oval(0,1.12,.19,.22,'#7f5a30');speck(0,1.12,.18,.21,170,['#c79a57','#4a3219'],.011)})
    at(6.2,()=>{for(let i=0;i<9;i++)stroke(.02,['#c7b24a','#b69a6c','#e0d59a'][i%3],()=>{c.ellipse(.03*Math.sin(i*2),1.10+.02*Math.cos(i),.09+.012*i,.11+.012*i,i*.7,.4*i,.4*i+4.4)});stroke(.035,'#cbc3b0',()=>{c.moveTo(.08,1.18);c.lineTo(.2,1.32)})})
    at(7.35,()=>{c.fillStyle='#c6bfa8';c.beginPath();for(const [x,y]of [[-.02,.42],[.10,.46],[.18,.40],[.20,1.42],[.16,1.52],[.18,1.72],[.04,1.80],[-.10,1.74],[-.06,1.50],[-.08,1.30]])c.lineTo(x,y);c.fill();for(let i=0;i<22;i++){c.fillStyle='#45433a';c.fillRect(-.03,.52+i*.036,.08,.013);c.fillRect(.08,.52+i*.036,.085,.013)}speck(.04,1.6,.2,.3,70,['#ece6d3','#8f8568'],.02)})
    at(8.55,()=>{oval(0,1.08,.18,.62,'#722a26');speck(0,1.08,.17,.60,340,['#c4473d','#35110f','#e0897b'],.013)})
    at(9.45,()=>{stroke(.026,'#d6d23c',()=>{c.moveTo(0,.80);c.lineTo(0,.88)});stroke(.014,'#3f3a45',()=>{c.moveTo(0,.88);c.lineTo(.01,1.18)});for(const k of [-.05,.0,.05])stroke(.017,'#c9c1ae',()=>{c.moveTo(.01,1.16);c.quadraticCurveTo(k,1.25,k*.7,1.36)})})
    at(10.35,()=>{c.fillStyle='#5b8a90';c.beginPath();c.moveTo(-.17,.70);c.bezierCurveTo(-.1,.62,.12,.62,.18,.72);c.lineTo(.17,1.06);c.lineTo(.13,1.46);c.lineTo(.02,1.50);c.lineTo(-.10,1.42);c.closePath();c.fill();oval(0,.80,.27,.26,'#2e5c70');stroke(.02,'#86b0b0',()=>{c.moveTo(-.15,.98);c.lineTo(.02,1.05);c.lineTo(.16,.96)})})
    at(11.4,()=>{oval(0,1.12,.27,.56,'#5a3d3b');speck(0,1.12,.26,.54,420,['#c25a4f','#4a6c8c','#c9c0b4','#27201f'],.013)})
    at(12.6,()=>{c.fillStyle='#8a7048';c.beginPath();for(const [x,y]of [[-.12,.62],[.02,.60],[.17,.74],[.12,1.05],[.21,1.30],[.20,1.62],[.06,1.74],[-.13,1.62],[-.17,1.2],[-.12,.9]])c.lineTo(x,y);c.fill();speck(.02,1.15,.28,1.05,420,['#b59a69','#4f3d23','#d0b985'],.02)})
    at(13.55,()=>{stroke(.013,'#7f9a72',()=>{for(let k=0;k<4;k++)c.ellipse(0,1.12,.03+.026*k,.25,0,0,6.283)});for(let i=-5;i<6;i++)stroke(.010,'#a9bd94',()=>{c.moveTo(-.09*Math.cos(i*.25),1.12+i*.043);c.lineTo(.09*Math.cos(i*.25),1.14+i*.043)})})
    at(14.3,()=>{stroke(.07,'#c26528',()=>{c.moveTo(0,.84);c.lineTo(.02,1.44)});for(let i=0;i<17;i++)stroke(.007,'#e59a55',()=>{c.moveTo(-.03,.86+i*.035);c.lineTo(.05,.87+i*.035)})})
    at(15.1,()=>{c.fillStyle='#2f61b4';c.beginPath();c.roundRect?c.roundRect(-.11,.90,.22,.52,.05):c.rect(-.11,.90,.22,.52);c.fill();stroke(.02,'#86ace0',()=>{c.moveTo(-.06,.98);c.lineTo(-.06,1.30);c.moveTo(-.06,.97);c.lineTo(.06,.97)});c.fillStyle='#172c55';c.fillRect(-.09,1.31,.18,.08)})
    at(15.75,()=>{oval(0,1.13,.08,.09,'#a5523a');oval(0,1.10,.06,.03,'#ddc3a2')})
    at(16.35,()=>{oval(0,1.10,.20,.52,'#3c63a4');speck(0,1.10,.19,.50,150,['#7f9fd2','#223c6c','#b98d5a'],.02);stroke(.014,'#c39a62',()=>{c.moveTo(-.09,1.22);c.lineTo(.09,1.20)})})
    at(16.95,()=>{c.fillStyle='#d8d4c8';c.fillRect(-.025,1.13,.05,.10);c.fillStyle='#c0342e';c.fillRect(-.018,1.09,.036,.04)})
    const note=(s,y,rows,big)=>{const x=s%9,o=(s>=9?2.3:0);logo(x,y+o-(big?.05:0),big?.17:.11,'#e8e8e2');if(big)['BLUE','OCEAN','DOME'].forEach((t,i)=>text(t,x+.16,y+o+.05+.052*i,.044,{color:'#e8e8e2',weight:600}));else lines(x+.11,y+o+.05,.08,3,.02,{color:'#cfcfc8',latin:1});
      if(!rows)return
      lines(x+.14,y+o+.20,.30,rows,.05,{color:'#d5d5ce'});lines(x+.14,y+o+.24+.05*rows,.29,rows,.04,{color:'#b9b9b2',latin:1})}
    note(1.35,1.56,0,true)
    ;[['プラスチックのおかげで',1.82,.050,.56],['生活は簡単・便利になりました。',1.90,.050,.72],['Plastic has made our lives',2.0,.044,.62],['easier, more convenient.',2.06,.044,.56]].forEach(([s,y,z,w])=>text(s,1.60,y,z,{color:'#e9e9e3',width:w}))
    note(4.8,1.60,2);note(7.9,1.66,3);note(10.9,1.66,3);note(13.3,1.62,3);note(15.5,1.60,2)
    lines(8.42,2.3+.92,.42,3,.066,{color:'#ecece6'});lines(8.42,2.3+1.15,.36,3,.058,{color:'#dadad3',latin:1})
  })
}
// 小物の一枚。各範囲は [左,上,幅,高さ]（2048×2048基準）
export const parts={
  total:[0,0,1024,582],change:[1024,0,1024,582],title:[0,600,640,1100],sign:[660,600,420,760],rengoL:[1100,600,300,560],rengoR:[1420,600,300,560],
  back:[1100,1180,620,420],book:[1740,600,290,400],spine:[1740,1020,290,190],price:[660,1380,200,143],lid:[660,1536,420,140],bookB:[1740,1230,180,240],spineB:[1740,1490,290,190],talk:[660,1700,1370,330]
}
export function smallPrint(mobile){
  const S=mobile?1024:2048,k=S/2048
  return sheet(S,S,c=>{
    c.scale(k,k);c.fillStyle='#dddeda';c.fillRect(0,0,2048,2048)
    const p=pen(c,1),area=(n,f)=>{const [x,y,w,h]=parts[n];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(w,h);c.restore()}
    area('total',(w,h)=>{p.box(0,0,w,h,'#eef3f4');p.text('これまでに生産されたプラスチックの総重量',34,74,40,{color:'#1d2224',weight:600});p.text('Total amount of plastic produced',34,122,31,{color:'#1d2224'});c.fillStyle='#050607';c.beginPath();c.arc(430,320,152,0,7);c.fill();
      c.font='700 176px '+font;c.lineWidth=12;c.strokeStyle='#eef3f4';c.fillStyle='#07090a';c.strokeText('8300',385,482);c.fillText('8300',385,482);p.text('Mt',892,482,74,{color:'#07090a',weight:600})})
    area('change',(w,h)=>{p.box(0,0,w,h,'#a9dcea');p.text('プラスチック生産量の変化',34,74,42,{color:'#183342',weight:600});p.text('Changes in plastic production',34,122,31,{color:'#183342'});c.fillStyle='#24507a';c.beginPath();c.ellipse(478,338,172,176,0,0,7);c.fill();p.text('2008',150,330,36,{color:'#1d3b4d'});p.text('2021',770,250,44,{color:'#1d3b4d'});p.text('453',478,512,172,{color:'#eef8fb',weight:700});p.text('Mt',872,512,74,{color:'#17384d',weight:600})})
    area('title',(w,h)=>{p.box(0,0,w,h,'#dfe0dc');['BLUE','OCEAN','DOME'].forEach((s,i)=>p.text(s,i===1?60:63,144+131*i,130,{weight:700,color:'#262b52',width:[376,531,445][i]}))
      p.text('Produced by',350,516,22,{color:'#444854'});['ZERI JAPAN','Saraya Co., Ltd.','Tokyo Saraya Co., Ltd.'].forEach((s,i)=>p.text(s,350,[558,590,621][i],25,{color:'#262b3a',weight:600,width:[162,176,262][i]}))
      p.text('Sponsored by',350,689,22,{color:'#444854'});c.strokeStyle='#33363f';c.lineWidth=2;c.beginPath();for(const [a,b,d,e]of [[352,712,540,712],[352,784,532,784],[364,702,364,790],[526,702,526,790]]){c.moveTo(a,b);c.lineTo(d,e)}c.stroke();c.font='600 62px Georgia,serif';c.fillStyle='#33363f';c.fillText('ZERI',380,770)
      p.text('SARAYA',360,840,32,{weight:800,color:'#22252e',width:146});p.text('レンゴー',545,840,28,{weight:800,color:'#22252e',width:92})})
    area('sign',(w,h)=>{p.box(0,0,w,h,'#eeeeea');c.fillStyle='#34373c';c.font='500 66px "Hiragino Mincho ProN","Yu Mincho",serif';c.textAlign='center';[...'海と山の超純水'].forEach((s,i)=>c.fillText(s,268,92+68*i));c.textAlign='left';['Purify:','A primordial','saltwater tonic'].forEach((s,i)=>p.text(s,48,610+50*i,41,{color:'#3d4045'}))})
    const kraft=(w,h)=>{p.box(0,0,w,h,'#a97b51');for(let i=0;i<60;i++){c.fillStyle='rgba(255,230,190,.04)';c.fillRect(0,h*rnd(),w,2)}}
    area('rengoL',(w,h)=>{kraft(w,h);p.text('レンゴー',26,86,58,{color:'#3d61a8',weight:800,width:200});p.lines(26,128,230,2,46,{color:'#ece7dd'});p.lines(26,226,220,1,22,{color:'#ece7dd',latin:1});p.lines(26,262,220,4,23,{color:'#54402e'});p.lines(26,364,210,5,17,{color:'#54402e',latin:1});p.text('ダンボールはリサイクル',128,520,14,{color:'#ece7dd',weight:700,width:146});p.text('Corrugated Recycles',142,538,13,{color:'#ece7dd',weight:700,width:118})})
    area('rengoR',(w,h)=>{kraft(w,h);c.fillStyle='#cf4a45';c.beginPath();c.moveTo(24,86);c.lineTo(48,44);c.lineTo(72,86);c.fill();p.text('RENGO',78,86,50,{color:'#3d61a8',weight:800,width:200});p.text('セロファンが',24,142,40,{color:'#ece7dd',weight:700,width:206});p.text('海を守る？',24,188,40,{color:'#ece7dd',weight:700,width:180})
      p.text('Can cellophane help protect the ocean?',24,214,16,{color:'#ece7dd',weight:700,width:262});['「透明な紙」と言われるセロファンは','段ボールと同じ木材由来。','海で海藻を育てる種糸や魚の産卵床など','プラスチックに代わり藻場再生に貢献します。'].forEach((s,i)=>p.text(s,24,246+18*i,15,{color:'#54402e',width:[196,138,226,252][i]}))
      ;['Often referred to as transparent paper, cellophane','is derived from wood; just like corrugated board.','It contributes to the regeneration of seaweed beds','by replacing plastic of seed threads for growing','seaweed in the sea and spawning beds for fish.'].forEach((s,i)=>p.text(s,24,320+14*i,11.5,{color:'#54402e',width:[268,254,266,250,240][i]}))})
    area('back',(w,h)=>{kraft(w,h);const head=(x,a,b,u,v)=>{p.text(a,x,58,29,{color:'#f0ece3',weight:700,width:u});p.text(b,x+u+8,58,22,{color:'#f0ece3',weight:600,width:v});c.fillStyle='#f0ece3';c.fillRect(x,66,u+v+8,2)}
      head(30,'紙管原紙','Tube Board',66,68);head(318,'セロファン','Cellophane',72,68)
      ;[['段ボールと同じく古紙使用率98%以上。','何層にも巻かれて強度を高めています。','Equivalent to corrugated board, its recovered paper','utilization rate is 98% or more. Multiple layers are'],['海や土壌での生分解性は国際認証を取得。','水と二酸化炭素に分解され、海ごみになりません。','Its biodegradability in seawater and soil is','internationally certified. It breaks down into water and']].forEach((q,i)=>q.forEach((s,k)=>p.text(s,30+288*i,[84,98,112,122][k],k<2?12:9.5,{color:'#54402e',width:[[146,144,160,154],[152,178,128,164]][i][k]})))
      for(const x of [232,556]){c.fillStyle='#eeebe3';c.beginPath();for(let i=0;i<72;i++){const a=i*Math.PI/36,r=39+1.6*(i%2);c.lineTo(x+r*Math.cos(a),96+r*Math.sin(a))}c.fill();c.fillStyle='#a88b62';c.fillRect(x-17,80,34,33)}
      c.fillStyle='#e3dccf';c.fillRect(544,86,24,20);p.text('段ボール',213,74,9,{color:'#54402e',width:36});p.text('セロファン糸',534,72,9,{color:'#54402e',width:44})})
    area('lid',(w,h)=>{kraft(w,h);p.text('天井をご覧ください',15,42,13,{color:'#4b372a',width:48});p.text('look up at the ceiling',16,50,7.5,{color:'#4b372a',width:36});c.strokeStyle='#4b372a';c.lineWidth=1.3;c.beginPath();c.moveTo(18,30);c.lineTo(15,8);c.moveTo(12,12);c.lineTo(15,8);c.lineTo(18.5,11);c.moveTo(20,54);c.lineTo(25,84);c.stroke()
      p.text('レンゴーの取組みはこちら',290,48,13,{color:'#4b372a',width:70});p.text('Click here for more information about Rengo.',290,56,6.5,{color:'#4b372a',width:68});c.fillStyle='#4b372a';c.beginPath();c.moveTo(365,46);c.lineTo(369,50);c.lineTo(365,54);c.fill()})
    area('book',(w,h)=>{p.box(0,0,w,h,'#101c24');c.fillStyle='#27414c';c.beginPath();c.ellipse(152,186,104,92,0,0,7);c.fill();for(let i=0;i<5;i++){c.strokeStyle=i%2?'#557582':'#16282f';c.lineWidth=5;c.beginPath();c.ellipse(170,180,34+i*11,22+i*9,-.12,0,7);c.stroke()}c.fillStyle='#060a0c';c.beginPath();c.arc(170,180,20,0,7);c.fill();c.fillStyle='#b9cdd0';c.beginPath();c.ellipse(134,254,44,17,.3,0,7);c.fill()
      p.logo(20,140,56,'#eef0ee');['BLUE','OCEAN','DOME'].forEach((s,i)=>p.text(s,20,216+16*i,14,{color:'#eef0ee',weight:700}));c.fillStyle='#eef0ee';c.font='500 17px '+font;[...'海と話そう。'].forEach((s,i)=>c.fillText(s,258,118+19*i));p.text('ZERI JAPAN',20,378,14,{color:'#eef0ee',weight:600})})
    area('spine',(w,h)=>{for(let i=0;i<14;i++){p.box(i*21,0,20,h,'#e6e7e4');c.fillStyle='#1d2b33';c.fillRect(i*21,0,2,h);c.save();c.translate(i*21+14,24);c.rotate(Math.PI/2);c.font='600 12px '+font;c.fillStyle='#2d3339';c.fillText('BLUE OCEAN DOME',0,0);c.restore()}})
area('price',(w,h)=>{p.box(0,0,w,h,'#12100f');p.text('¥2980',34,88,48,{color:'#efece2',weight:600})})
    // もう1種の冊子。黒い上端と青い海の表紙。題名の文字は小さく読めないため入れない。
    const sea=(w,y0,h,n)=>{const g=c.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'#7fa9dc');g.addColorStop(.18,'#2d6ec2');g.addColorStop(.7,'#1b4f9f');g.addColorStop(1,'#5f9ad4');c.fillStyle=g;c.fillRect(0,y0,w,h);for(let i=0;i<n;i++){c.strokeStyle=i%3?'rgba(190,215,240,.35)':'rgba(10,40,95,.4)';c.lineWidth=1.5+3*rnd();c.beginPath();const x=w*rnd(),y=y0+h*rnd(),l=12+40*rnd();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-6-9*rnd(),x+l,y+5*rnd());c.stroke()}}
    area('bookB',(w,h)=>{sea(w,0,h,90);p.box(0,0,w,52,'#0c1118')})
    area('spineB',(w,h)=>{sea(w,34,h-34,0);p.box(0,0,w,44,'#3b3a35');for(let i=0;i<5;i++){c.fillStyle=['rgba(175,205,238,.55)','rgba(20,60,130,.5)','rgba(150,190,232,.45)','rgba(18,55,120,.45)','rgba(195,218,240,.5)'][i];c.fillRect(0,62+25*i,w,9)}for(let i=0;i<24;i++){c.fillStyle='rgba(10,25,50,.55)';c.fillRect(i*12.1,0,1.4,h)}})
    c.fillStyle='#000000';c.fillRect(632,1684,1416,364);// 縦書きの題は時計と反対に90度倒して入れ、映像の材質で起こす
    area('talk',(w,h)=>{p.box(0,0,w,h,'#000000');c.fillStyle='#fff';c.font='700 196px '+font;c.save();c.translate(0,208);c.rotate(-Math.PI/2);c.textAlign='center';[...'海と話そう。'].forEach((s,i)=>c.fillText(s,104,186+226*i));c.restore();['A Conversation','With the Ocean.'].forEach((s,i)=>p.text(s,2,256+58*i,54,{color:'#fff',weight:600,width:[464,486][i]}))})
  })
}
// 展示名の範囲から面のUVを得る
export function uvPart(name){
  const [x,y,w,h]=parts[name],e=1.5
  return (s,t)=>[(x+e+(w-2*e)*s)/2048,1-(y+h-e-(h-2*e)*t)/2048]
}

// 映像の地球に使う陸の配置。経緯度の折れ線を緯度経度の一枚に描く。
const land=[
[[-17,15],[-16,28],[-6,35],[10,37],[20,32],[32,31],[36,22],[43,12],[51,12],[41,-3],[40,-15],[35,-24],[27,-34],[18,-34],[12,-17],[13,-4],[8,4],[-8,5]],
[[-9,37],[-9,43],[-1,44],[-4,48],[5,53],[8,57],[12,55],[21,55],[28,60],[22,64],[14,56],[6,59],[14,68],[28,71],[42,67],[60,69],[73,72],[105,77],[140,73],[180,68],[178,63],[163,60],[156,52],[155,59],[140,57],[141,52],[131,43],[127,35],[122,40],[118,38],[122,31],[117,23],[109,21],[108,12],[104,10],[100,13],[104,1],[98,8],[97,17],[90,22],[80,15],[77,8],[72,20],[66,25],[57,26],[50,30],[57,23],[52,16],[43,13],[35,28],[36,36],[27,37],[26,41],[19,42],[23,37],[13,45],[18,40],[12,38],[9,44],[0,38]],
[[-168,66],[-156,71],[-128,70],[-95,72],[-82,68],[-94,59],[-80,52],[-78,62],[-64,58],[-56,52],[-66,45],[-75,39],[-81,31],[-80,25],[-84,30],[-97,27],[-97,20],[-88,21],[-83,10],[-78,8],[-90,14],[-105,20],[-113,30],[-123,38],[-124,48],[-135,58],[-150,60],[-165,55]],
[[-78,8],[-62,10],[-50,0],[-35,-6],[-39,-18],[-48,-27],[-58,-38],[-66,-46],[-68,-55],[-74,-50],[-71,-30],[-70,-18],[-81,-5]],
[[114,-22],[122,-18],[130,-12],[137,-12],[139,-17],[142,-11],[146,-19],[153,-27],[150,-37],[140,-38],[131,-31],[116,-35]],
[[-45,60],[-20,70],[-20,81],[-55,82],[-68,76],[-52,68]],[[96,5],[106,-6],[104,-2],[98,2]],[[109,1],[117,7],[118,1],[115,-4],[110,-3]],[[131,-1],[141,-3],[150,-10],[138,-8]],
[[130,31],[131,34],[137,35],[140,35],[142,39],[140,40],[137,37],[132,35]],[[140,42],[145,43],[142,45]],[[44,-25],[47,-25],[50,-16],[49,-12],[44,-17]],[[167,-46],[174,-41],[178,-38],[173,-35],[172,-44]],[[-5,50],[1,51],[-2,56],[-5,58]],[[120,18],[122,14],[126,7],[121,9]],[[120,-3],[125,1],[121,1],[122,-5]],
[[-180,-78],[-150,-76],[-100,-73],[-65,-65],[-60,-74],[-20,-73],[30,-69],[90,-66],[140,-66],[170,-72],[180,-78],[180,-90],[-180,-90]]]
const dry=[[[-15,18],[-12,30],[10,34],[32,30],[37,18],[20,15],[0,15]],[[36,30],[48,29],[58,22],[45,13]],[[118,-21],[137,-19],[143,-28],[125,-31]],[[56,38],[75,45],[105,44],[92,38]]]
export function earthPrint(mobile){
  const W=mobile?512:1024,H=W/2
  const t=sheet(W,H,c=>{
    c.fillStyle='#000';c.fillRect(0,0,W,H)
    const shape=(ring,color)=>{c.fillStyle=color;c.beginPath();ring.forEach(([a,b],i)=>c[i?'lineTo':'moveTo']((a+180)/360*W,(90-b)/180*H));c.closePath();c.fill()}
    land.forEach((r,i)=>shape(r,i===land.length-1||i===5?'#ff0000':'#00ff00'));dry.forEach(r=>shape(r,'#00ffff'))
  })
  // 経度の継ぎ目に縮小画像の線を出さない
  if(t){t.generateMipmaps=false;t.minFilter=T.LinearFilter}
  return t
}
// 半球に映る2場面。公式写真の構図を目で追い、線と面で描き起こした。左が鯨の目、右がプラスチックの塊。
export function filmPrint(mobile){
  const S=mobile?512:1024
  return sheet(S*2,S,c=>{
    c.fillStyle='#000000';c.fillRect(0,0,S*2,S);seed=71
    // 位置は半球の中心を原点、半径を1とする。写真上の座標から直した値。
    const at=(x,y)=>[(x-445)/370,(y-425)/387]
    const scene=(i,f)=>{c.save();c.translate(S*(i+.5),S*.5);c.scale(S*.5,S*.5);c.beginPath();c.arc(0,0,1,0,6.2832);c.clip();f();c.restore()}
    const trace=(pts,close)=>{
      c.beginPath();const p=pts.map(q=>at(...q)),n=p.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
      if(close){const m=mid(p[n-1],p[0]);c.moveTo(...m);p.forEach((q,i)=>c.quadraticCurveTo(...q,...mid(q,p[(i+1)%n])));c.closePath()}
      else{c.moveTo(...p[0]);for(let i=1;i<n-1;i++)c.quadraticCurveTo(...p[i],...(i===n-2?p[n-1]:mid(p[i],p[i+1])))}
    }
    const line=(pts,w,color,alpha=1)=>{c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.globalAlpha=alpha;c.lineWidth=w/370;trace(pts);c.stroke();c.globalAlpha=1}
    // 幅を変えて重ね、境目をぼかした帯
    const band=(pts,w,color,k=7)=>{for(let i=0;i<k;i++)line(pts,w*(1.35-i*.9/k),color,.16+.10*i/k)}
    const move=(pts,x,y,s=1)=>pts.map(([a,b])=>[445+(a-445)*s+x,425+(b-425)*s+y])
    scene(0,()=>{
      c.fillStyle='#184257';c.fillRect(-1,-1,2,2)
      band([[180,200],[330,110],[480,90],[640,120],[760,240]],150,'#3f86a2',9);band([[110,330],[230,300],[330,260]],90,'#1f5a73')
      // 目を囲む向きに流れる皮膚の細かな筋
      const flow=[[250,330],[380,215],[520,150],[660,170],[770,270],[815,400]]
      for(let i=0;i<520;i++){const s=1+.42*rnd(),t=rnd()*4,k=Math.floor(t),q=move(flow,-30*rnd(),-150*rnd()*rnd()-6,s),a=q[k],b=q[k+1],u=.08+.22*rnd();line([a,[(a[0]*(1-u*.5)+b[0]*u*.5),(a[1]*(1-u*.5)+b[1]*u*.5)-2],[a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u]],.8+2.2*rnd(),rnd()<.5?'#86bfd2':'#071c27',.10+.22*rnd())}
      // 剥がれた皮膚の縁
      c.fillStyle='#62a3bb';c.globalAlpha=.55;trace([[250,95],[400,45],[525,48],[515,72],[400,115],[345,145],[305,190],[290,246],[268,222],[250,160]],true);c.fill();c.globalAlpha=1
      line([[525,50],[515,72],[400,115],[345,145],[305,190],[290,246],[268,222],[250,160]],3.4,'#0a2532',.9)
      // 上瞼の深い影と、その下の明るい襞
      const lid=[[285,335],[400,280],[485,212],[600,190],[700,250],[765,350],[782,440]]
      band(move(lid,4,0),44,'#020608',9);line(lid,17,'#010304');band([[385,365],[455,275],[560,232],[660,262],[730,345],[757,430]],46,'#4d93af',8);line([[405,345],[470,268],[560,236],[650,262],[715,335]],4,'#8ec6d8',.65)
      for(let i=0;i<4;i++)line(move([[398,372],[462,290],[560,246],[655,275],[722,352],[748,432]],i*3,i*9-4),2.2,'#0b2a38',.6)
      // 左下へ重なる襞
      for(let i=5;i>=0;i--){const q=[[118,470],[190,412],[275,398],[350,442],[440,560]],m=move(q,i*9,i*32,1-i*.02);band(m,40,i%2?'#2c6a84':'#3d7f99',7);line(move(m,0,-17),6,'#04121a',.9);line(move(m,2,-9),3,'#83bccd',.5)}
      band([[330,390],[385,470],[450,540]],16,'#0a2430');line([[350,385],[400,470],[452,540]],3,'#7fb5c6',.5)
      // 目
      const eye=(x,y,rx,ry,color)=>{const p=at(x,y);c.fillStyle=color;c.beginPath();c.ellipse(p[0],p[1],rx/370,ry/387,0,0,6.2832);c.fill()}
      eye(592,402,146,124,'#04090d')
      band([[372,400],[425,492],[520,558],[640,566],[735,515],[792,460]],52,'#3f84a0',8);band([[455,398],[498,488],[590,522],[680,500],[728,430]],33,'#8ec4d4',8)
      line([[462,402],[505,480],[592,508],[672,488],[718,430]],6,'#dff1f5',.8);line([[420,440],[470,520],[590,548],[690,520],[760,452]],5,'#06141c',.9)
      for(let i=0;i<14;i++)line([[374+i*7,402-i*.4],[380+i*7.6,424+i*2.4],[392+i*8,446+i*3.8]],1.8,i%2?'#0a2632':'#a9d5e0',.65)
      eye(590,400,112,102,'#5c9db8');eye(590,400,103,95,'#0a1d2a');eye(589,401,94,90,'#2a5f86');eye(587,400,85,84,'#04080c')
      for(let i=0;i<9;i++){eye(616-i*.6,338-i*.4,34-i*2.7,24-i*1.8,i<4?'#5f8fa2':i<7?'#c9e0e6':'#ffffff')}
      for(const [y,a]of [[384,.35],[397,.5],[410,.3]])line([[560,y+6],[612,y],[660,y+5]],7,'#1d4663',a)
      line([[462,342],[520,300],[590,294],[660,318],[706,380]],5,'#9bcbdb',.7)
      // 目と腹の間の暗部
      band([[430,520],[505,596],[600,634],[700,628],[770,560]],58,'#010406',9);band([[505,585],[620,606],[735,570]],10,'#4a8ca6',5)
      // 白い腹と放射状の溝
      const belly=[[205,590],[262,560],[350,558],[430,582],[500,630],[580,662],[660,655],[718,640],[720,668],[690,722],[600,778],[500,812],[400,815],[305,785],[245,722],[212,655]]
      c.fillStyle='#a9d0da';trace(belly,true);c.fill();c.fillStyle='#e9f5f7';trace(move(belly,3,5,.95),true);c.fill()
      const core=[402,622];for(const q of [[[340,590],[262,592]],[[330,612],[232,632]],[[338,650],[240,690]],[[350,690],[270,752]],[[366,720],[318,790]],[[388,720],[372,812]],[[402,720],[440,812]],[[440,720],[540,800]],[[452,700],[600,770]],[[470,690],[660,735]],[[482,672],[700,702]],[[470,640],[712,668]]]){line([core,...q],13,'#8db9c5',.22);line([core,...q],2.6,'#5e8d9a',.85)}
      line([[208,592],[262,560],[350,556],[432,580],[502,628],[582,660],[662,653],[716,638]],6,'#050f14',.75)
      for(let i=0;i<150;i++){const a=2.1+2.2*rnd(),r=.6+.42*rnd();c.globalAlpha=.25+.6*rnd();c.fillStyle='#b9dbe4';c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),.002+.005*rnd()*rnd(),0,6.3);c.fill()}
      c.globalAlpha=1;c.strokeStyle='#cfe8ee';c.lineWidth=.007;c.beginPath();c.ellipse(-.92,-.16,.034,.045,0,0,6.3);c.stroke()
      // 半球の縁へ向かう落ち込み
      c.strokeStyle='#000000';c.lineWidth=.02;for(let i=0;i<15;i++){c.globalAlpha=.05+.045*i;c.beginPath();c.arc(0,0,.72+.0195*i,0,6.2832);c.stroke()}c.globalAlpha=1
    })
    scene(1,()=>{
      const edge=[[-.45,-.90],[-.05,-.94],[.40,-.84],[.62,-.60],[.86,-.38],[.95,-.12],[.90,.22],[.84,.55],[.52,.78],[.22,.90],[-.18,.95],[-.42,.78],[-.66,.62],[-.80,.34],[-.95,.06],[-.84,-.28],[-.62,-.62]]
      const within=(x,y,k)=>{let v=false;for(let i=0,j=edge.length-1;i<edge.length;j=i++){const [a,b]=edge[i].map(q=>q*k),[p,q]=edge[j].map(q=>q*k);if((b>y)!==(q>y)&&x<a+(p-a)*(y-b)/(q-b))v=!v}return v}
      const tones=['#d8d9d6','#b9bcbb','#a8362c','#c4473a','#6d1c18','#8c2620','#1f8a4c','#176b3b','#d0762c','#2d62a8','#3fa3ad','#d9c9c4','#50201c','#1b2a26']
      c.fillStyle='#0c0605';c.beginPath();edge.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*.93,y*.93));c.fill()
      const total=mobile?5200:15000
      for(let i=0;i<total;i++){
        const x=-1+2*rnd(),y=-1+2*rnd(),spread=1+.05*rnd()*rnd();if(!within(x,y,spread))continue
        // 右側は影。左と中央の塊が明るい。
        const shade=Math.min(1,Math.max(.10,.95-1.15*Math.max(0,x-.12+.22*y)+.25*Math.sin(x*7+y*4))),big=rnd()<.05,s=(big?.024+.030*rnd():.005+.015*rnd()),a=rnd()*6.283,k=Math.floor(rnd()*tones.length)
        c.globalAlpha=Math.min(1,shade*(.55+.6*rnd()));c.fillStyle=x>.42&&k<2?tones[4]:tones[k];c.beginPath()
        const n=3+Math.floor(rnd()*3);for(let j=0;j<n;j++){const b=a+j*6.283/n,r=s*(.45+.8*rnd());c[j?'lineTo':'moveTo'](x+r*Math.cos(b)*1.3,y+r*Math.sin(b))}c.fill()
        if(big&&rnd()<.7){c.fillStyle='#ffffff';c.globalAlpha=shade*.7;c.beginPath();c.ellipse(x-s*.2,y-s*.25,s*.32,s*.12,a,0,6.3);c.fill()}
      }
      for(const [x,y,r]of [[.26,.14,.075],[.20,-.44,.035],[-.42,-.82,.03],[-.18,-.52,.03]])for(let i=0;i<26;i++){c.fillStyle='#ffffff';c.globalAlpha=.16+.3*rnd();c.beginPath();c.ellipse(x+r*(rnd()-.5)*1.5,y+r*(rnd()-.5)*2.4,r*.34*rnd()+.004,r*.5*rnd()+.004,rnd()*3,0,6.3);c.fill()}
      c.globalAlpha=1
    })
  })
}
