// カタール館の印刷面。写真は使わず、実写から読み取った輪郭・行・文字を線で描き直す。
// 読めない長文は行の数と長さ、濃淡だけを残し、文言は作らない。
const LATIN='"Helvetica Neue",Helvetica,Arial,sans-serif'
const KANA='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
const ARABIC='"Geeza Pro","Noto Sans Arabic","Segoe UI",Tahoma,sans-serif'
const TAU=Math.PI*2
export const PRINT=[2048,3072],VIEW=[2048,1536],CLOTH=[3072,1716]

function dice(seed){let a=seed>>>0;return()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function path(c,pts,close=true){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()}
function shape(c,color,pts){c.fillStyle=color;path(c,pts);c.fill()}
// 角を丸めた閉曲線。色面の境は織物の手描きの輪郭に合わせる。
function soft(c,pts,close=true){
  c.beginPath()
  const n=pts.length,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  if(close){c.moveTo(...mid(pts[n-1],pts[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...pts[i],...mid(pts[i],pts[(i+1)%n]));c.closePath()}
  else{c.moveTo(...pts[0]);for(let i=1;i<n-1;i++)c.quadraticCurveTo(...pts[i],...mid(pts[i],pts[i+1]));c.lineTo(...pts[n-1])}
}
function blob(c,color,x,y,rx,ry,rnd,k=9){
  const pts=[];for(let i=0;i<k;i++){const a=i/k*TAU,r=.76+.42*rnd();pts.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r])}
  c.fillStyle=color;soft(c,pts);c.fill()
}
function write(c,s,x,y,size,family=LATIN,align='left',weight='400',color='#2f2b2b'){
  c.font=weight+' '+size+'px '+family;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color;c.fillText(s,x,y)
}
// 未読の行。字の数・字間・画の濃さだけを線の跡で残す。実在の字にはしない。
function unread(c,x,y,w,size,rnd,color,kana=false){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
  c.fillStyle=color;c.globalAlpha=.78
  const t=Math.max(size*.085,.001)
  for(let a=0;a<w;){
    const q=kana?size*.86:size*(.7+2.1*rnd()),l=Math.min(q,w-a)
    if(kana){
      if(rnd()>.06){
        const n=1+Math.floor(rnd()*3),v=x+a+l*(.25+.45*rnd())
        for(let i=0;i<n;i++)void[x+a+l*.12*rnd(),y-size*(.10+.68*(i+.5*rnd())/n),l*(.55+.32*rnd()),t]
        void[v,y-size*(.62+.2*rnd()),t,size*(.45+.25*rnd())];if(rnd()<.5)void[x+a+l*.8*rnd(),y-size*.42,t,size*.34]
      }
    }else{
      void[x+a,y-t*1.6,l,t*1.25]
      const n=1+Math.floor(l/size*1.9);for(let i=0;i<n;i++){const h=size*(rnd()<.35?.62:.24)*(.8+.4*rnd());void[x+a+l*(i+.7*rnd())/n,y-t-h,t,h]}
      if(rnd()<.6)void[x+a+l*rnd()*.8,y+t*(rnd()<.5?1.2:-7),t*1.3,t*1.3]
    }
    a+=q+(kana?size*.10:size*.36)
  }
  c.globalAlpha=1
}
function star(c,x,y,r,a){
  c.beginPath();for(let i=0;i<10;i++){const q=a+i*TAU/10,l=i%2?r*.42:r;c.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l)}c.closePath();c.fill()
}
function fish(c,x,y,l,a,color){
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=color
  soft(c,[[-l*.5,0],[-l*.12,-l*.17],[l*.36,-l*.1],[l*.5,0],[l*.36,l*.1],[-l*.12,l*.17]]);c.fill()
  path(c,[[-l*.4,0],[-l*.68,-l*.17],[-l*.6,0],[-l*.68,l*.17]]);c.fill();c.restore()
}
function whale(c,x,y,l,a,color){
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=color
  soft(c,[[l*.5,0],[l*.42,-l*.09],[l*.1,-l*.115],[-l*.3,-l*.05],[-l*.47,-l*.02],[-l*.3,l*.045],[l*.1,l*.09],[l*.42,l*.075]]);c.fill()
  path(c,[[l*.12,l*.07],[-.02*l,l*.24],[l*.24,l*.08]]);c.fill();path(c,[[-l*.02,-l*.09],[-l*.12,-l*.19],[-l*.14,-l*.07]]);c.fill()
  path(c,[[-l*.4,0],[-l*.62,-l*.17],[-l*.5,.0],[-l*.57,l*.1]]);c.fill();c.restore()
}

// 幕に沿う長さ s（m）と高さ y（m）。北東側・奥・南西側を続けて描く。
export function drawCloth(c,w,h){
  const L=25.76,H=7.2,k=w/L
  for(const row of [0,1]){
    c.save();c.beginPath();c.rect(0,row*h/2,w,h/2);c.clip()
    c.translate(-row*w,row*h/2);c.scale(k,h/2/H);c.translate(0,H);c.scale(1,-1)
    sea(c,row*L-.6,(row+1)*L+.6);c.restore()
  }
}
const S={north:d=>d-2.25,end:u=>25.76-u,south:d=>31.77+22-d}
const patchNorth=[[10.8,3.55,.35,.26],[12.15,3.97,.33,.35],[11.45,2.93,.3,.28],[9.3,2.38,.22,.24],[8.4,2.75,.32,.42],[16.9,1.45,.22,.47],[17.85,1.75,.35,.22],[18.95,1.35,.28,.25],[20.4,4.8,.33,.52],[18.85,4.7,.27,.3],[6.6,3.5,.36,.33],[4.9,2.1,.28,.36],[3.4,3.3,.3,.4]]
const patchSouth=[[21,6.2,.15,.27],[20.15,5.7,.2,.27],[17.55,6.7,.25,.27],[17.65,5.85,.22,.25],[14.6,6.05,.35,.5],[16.2,4.9,.13,.2],[18.5,4.45,.25,.33],[17.65,4.4,.25,.3],[13.05,4.4,.23,.42],[11.95,4.6,.25,.35],[9.3,4.3,.2,.26],[14.55,3.1,.4,.38],[13.5,3.1,.24,.28],[9.7,3.5,.25,.25],[9,3.2,.25,.32],[10.8,2.55,.3,.28],[17,2.35,.48,.5],[18.95,2.15,.33,.5],[14.35,2.35,.15,.22],[13.05,2.1,.25,.33],[11.75,1.65,.38,.28],[9.45,1.8,.2,.25],[20.9,1.85,.3,.28],[7.4,4.7,.3,.36],[6.3,2.7,.34,.4],[4.7,3.9,.26,.34],[3.5,2.1,.3,.3]]
function sea(c,from,to){
  const near=(s,r=1.5)=>s>from-r&&s<to+r
  c.fillStyle='#2c3c92';c.fillRect(from-1,0,to-from+2,7.3)
  let r=dice(1701)
  // 深さの違う青の色面。上ほど暗い。
  const tones=['#26347f','#1b2560','#3549a4','#2a3a8c','#3f58b2','#171f52']
  for(let i=0;i<78;i++){
    const s=r()*52,y=.3+6.9*r(),a=.8+2.3*r(),b=.4+.95*r(),t=Math.min(5,Math.floor(r()*3)+(y>4.6?(r()<.6?3:0):0))
    if(near(s,3.4))blob(c,tones[y>4.4?[0,1,3,5][Math.floor(r()*4)]:[0,2,3,4][Math.floor(r()*4)]],s,y,a,b,r,10);else r()
    void t
  }
  // 裾近くの明るい浅瀬。
  for(let i=0;i<24;i++){const s=1.2+i*2.17+r(),q=.75+.7*r();if(near(s,2.5))blob(c,i%3?'#4763bd':'#3f59b0',s,.75,1.05+.7*r(),q,r,8)}
  whales(c,near)
  coast(c,near)
  // 回遊の破線と鳩目。
  r=dice(88)
  c.lineCap='round'
  for(let i=0;i<46;i++){
    const s=r()*50,y=1.2+5.6*r(),dx=2+4*r(),dy=(r()-.5)*2.6,bow=(r()-.5)*2
    if(!near(s+dx/2,5))continue
    c.strokeStyle=i%4?'rgba(196,210,255,.62)':'rgba(238,226,190,.72)';c.lineWidth=.013
    c.setLineDash(i%3?[.05,.06]:[.016,.085]);soft(c,[[s,y],[s+dx*.33,y+dy*.3+bow],[s+dx*.7,y+dy*.8+bow*.6],[s+dx,y+dy]],false);c.stroke()
  }
  c.setLineDash([])
  for(let i=0;i<760;i++){
    const s=r()*51.5,y=.9+6.1*r(),q=r()
    if(!near(s,.2))continue
    if(q<.42){c.strokeStyle='#d9cda2';c.lineWidth=.011;c.beginPath();c.arc(s,y,.024,0,TAU);c.stroke();c.fillStyle='#0b0f3c';c.beginPath();c.arc(s,y,.014,0,TAU);c.fill()}
    else if(q<.78){c.fillStyle='#e9eeff';star(c,s,y,.022+.022*r(),r()*6)}
    else{c.strokeStyle='rgba(226,233,255,.8)';c.lineWidth=.01;c.beginPath();c.moveTo(s,y);c.lineTo(s+.05+.05*r(),y+.03*(r()-.5));c.stroke()}
  }
  for(let i=0;i<34;i++){
    const s=r()*51,y=1.3+4*r(),n=2+Math.floor(r()*4),a=(r()-.5)*.5
    for(let j=0;j<n;j++){const x=s+(r()-.5)*.5,z=y+(r()-.5)*.24;if(near(s))fish(c,x,z,.13+.07*r(),a+(i%2?Math.PI:0),'#dfe8ff')}
  }
  // 点刺繍の房。実写の位置と大きさ。
  for(const [side,list] of [[S.north,patchNorth],[S.south,patchSouth]])list.forEach(([d,y,a,b],i)=>{const s=side(d);if(near(s))stitches(c,s,y,a,b,i+list.length*7,i%6===5?'#e3d3ae':'#e2e6f6')})
  if(near(S.end(-3.42)))stitches(c,S.end(-3.42),5.78,.24,.28,91,'#e2e6f6')
  if(near(S.end(-.05)))stitches(c,S.end(-.05),3.37,.21,.27,92,'#e2e6f6')
  corals(c,near)
  hem(c,from,to,near)
}
function stitches(c,s,y,a,b,seed,color){
  const r=dice(seed*911+7),phase=r()*6;c.fillStyle=color
  const edge=t=>.93+.07*Math.sin(t*2+phase)+.05*Math.sin(t*3+phase*2)
  for(let v=-b;v<b;v+=.030)for(let u=-a;u<a;u+=.028){
    const x=u+(r()-.5)*.013+(Math.round(v/.03)%2?.014:0),z=v+(r()-.5)*.012,t=Math.atan2(z/b,x/a)
    if(Math.hypot(x/a,z/b)<edge(t)){c.beginPath();c.arc(s+x,y+z,.0112,0,TAU);c.fill()}
  }
}
function whales(c,near){
  // 入口側の上部を群れで横切るジンベエザメ。
  const r=dice(52)
  for(let i=0;i<58;i++){
    const d=2.6+7.9*r(),y=4.05+2.75*r()-.09*Math.max(0,d-8),s=S.north(d);if(!near(s))continue
    whale(c,s,y,.42+.25*r(),Math.PI+.14*(r()-.5),['rgba(63,102,196,.86)','rgba(48,82,178,.86)','rgba(88,128,210,.72)'][i%3])
  }
}
function beadLine(c,pts){
  c.strokeStyle='#eef3ff';c.lineWidth=.036;c.setLineDash([.085,.026]);path(c,pts,false);c.stroke()
  c.setLineDash([.012,.055]);c.lineWidth=.016;path(c,pts.map(([x,y])=>[x,y-.045]),false);c.stroke();c.setLineDash([])
}
function coast(c,near){
  const N=S.north,E=x=>25.76+x // 奥の面は右を正とする x
  // 北東側の浅瀬と陸。
  const top=[[14.7,1.6],[15.05,1.85],[15.6,2.35],[16.1,2.6],[16.25,2.95],[16.75,3.05],[17.4,3.1],[17.9,3.4],[18.2,3.82],[18.35,3.6],[18.42,2.72],[18.6,2.85],[18.85,2.65],[19.15,2.72],[19.6,3.08],[20.2,3.05],[20.6,2.95],[21.1,3.1],[21.35,3.95],[21.5,5.9],[21.72,6.38]].map(([d,y])=>[N(d),y])
  const low=[[22,1.5],[21.6,1.6],[21,1.9],[20.25,1.7],[19.85,1.25],[19,1.5],[18.2,1.85],[17.7,1.85],[17,1.9],[16.3,1.65],[16,1.25],[15.4,1.15],[14.7,1.25]].map(([d,y])=>[N(d),y])
  if(near(17,8)){
    shape(c,'#5b7fcf',[...top,[E(-5.6),6.38],[E(-5.6),1.5],...low])
    shape(c,'#7a9edd',[[16.3,2.3],[17.2,2.55],[17.9,2.9],[18.3,3.1],[18.5,2.35],[19.4,2.5],[20.3,2.55],[21.2,2.6],[21.6,4.2],[22,4],[22,1.5],[21,1.9],[20.2,1.7],[19,1.5],[17,1.9]].map(([d,y])=>[N(d),y]))
    shape(c,'#cfd6ea',[[14.75,1.5],[15.5,1.78],[16.1,2.05],[16.9,2.1],[17.5,2.3],[18.1,2.42],[18.7,2.12],[19.3,2.2],[20,2.15],[20.7,2.35],[21.2,2.15],[21.6,2],[22,1.9],[22,1.5],[21.6,1.6],[21,1.88],[20.25,1.7],[19.85,1.25],[19,1.5],[18.2,1.85],[17,1.9],[16.3,1.65],[16,1.25],[15.4,1.15],[14.7,1.25]].map(([d,y])=>[N(d),y]))
    for(const [d,y,a,b] of [[18.9,2.55,.24,.09],[19.5,2.4,.3,.1],[20.4,2.7,.2,.08],[17.6,2.75,.26,.1],[16.5,2.72,.22,.09]])blob(c,'#4d6dc2',N(d),y,a,b,dice(d*100|0))
    c.strokeStyle='rgba(116,146,214,.55)';c.lineWidth=.008;for(let i=0;i<22;i++){c.beginPath();c.moveTo(N(17.4+i*.09),2.05);c.lineTo(N(17.62+i*.09),2.55);c.stroke()}
  }
  if(near(25.76,6.6)){
    // 奥の壁。半島の沖を扇状に開いた区画と、油田・航路の網。
    const p=l=>l.map(([x,y])=>[E(x),y])
    shape(c,'#6f93d8',p([[-6.29,5.9],[-6.29,4.4],[-4.72,3.95],[-5.3,1.35],[-6.05,1.55]]));shape(c,'#cfd6ea',p([[-6.3,2.0],[-5.42,1.9],[-5.3,1.35],[-6.1,1.5]]))
    shape(c,'#3f5cbb',p([[-6.27,6.33],[-5.6,6.33],[-4.05,5.93],[-4.75,4],[-6.29,4.4]]))
    shape(c,'#6286d2',p([[-4.1,5.93],[-3.12,5.32],[-4.28,1],[-4.95,1.24]]))
    shape(c,'#7fa3e0',p([[-3.95,4.5],[-3.3,4.7],[-3.75,3],[-4.45,3.1]]));shape(c,'#d3daee',p([[-4.72,2.15],[-4.02,1.98],[-4.28,1],[-4.95,1.24]]))
    shape(c,'#4a68c4',p([[-3.02,5.34],[-.05,5.95],[-.42,4],[-.9,2.5],[-1.2,1.35],[-1.85,1.2],[-2.35,2.5]]))
    soft(c,p([[-2.55,3.4],[-1.7,3.75],[-.75,3.55],[-.95,2.4],[-1.2,1.35],[-1.85,1.2],[-2.3,2.4]]));c.fillStyle='#6c90d8';c.fill()
    shape(c,'#4663c0',p([[.05,5.98],[.35,6.25],[2.55,7.02],[3.64,5.12],[3.1,2.5],[2.75,1.3],[1.1,1.15],[.32,2.5],[.17,4.2]]))
    soft(c,p([[.2,4],[.75,3.7],[1.2,4.4],[1.85,4.9],[2.1,6],[2.5,6.6],[2.75,5.6],[3.3,5.2],[3.35,3.6],[2.9,2.2],[2.6,1.35],[1.2,1.25],[.35,2.6]]));c.fillStyle='#6286d2';c.fill()
    shape(c,'#d3daee',p([[1.24,1.75],[2.86,1.86],[2.75,1.3],[1.1,1.15]]));shape(c,'#d3daee',p([[-2.03,1.72],[-1.08,1.84],[-1.2,1.35],[-1.85,1.2]]))
    shape(c,'#5473ca',p([[3.85,5.05],[4.7,4.72],[4.68,4.4],[4.9,4.12],[5.25,4.08],[5.6,4.28],[5.9,4.1],[6.2,2.8],[6.6,1.1],[5.75,.62],[5.1,.98],[4.3,3.8]]))
    shape(c,'#cfd6ea',p([[5.05,1.15],[5.6,1],[6.1,1.5],[6.6,1.48],[7.4,1.35],[8.15,1.3],[8.15,.78],[6.8,.45],[5.7,.4],[5.2,.6]]))
    const r=dice(37)
    for(let i=0;i<26;i++){const x=-2.5+5.7*r(),y=2.4+3.2*r();blob(c,i%2?'#3d59b8':'#83a6e2',E(x),y,.09+.2*r(),.08+.17*r(),r)}
    c.lineWidth=.008
    for(let i=0;i<17;i++){c.strokeStyle='rgba(206,88,110,.72)';c.beginPath();c.moveTo(E(-1.72+.012*i),1.7);c.quadraticCurveTo(E(-1.85+.05*i),3.4,E(-2.95+.16*i),4.9+.045*i);c.stroke()}
    c.beginPath();for(const [a,b,x,y] of [[.55,2.5,2.65,5.55],[.62,2.5,1.75,4.85],[2.75,2.5,2.1,4.1],[-2.02,2.6,-3,4.95]]){c.moveTo(E(a),b);c.quadraticCurveTo(E((a+x)/2+.18),(b+y)/2,E(x),y)}c.stroke()
    c.strokeStyle='rgba(20,18,58,.9)';c.lineWidth=.014;path(c,[[E(1.75),4.62],[E(2.86),5.63],[E(3.37),4.12]],false);c.stroke();path(c,[[E(1.35),5.3],[E(1.75),4.62],[E(2.32),4.1],[E(2.2),4.87],[E(2.86),5.63]],false);c.stroke()
    for(const [x,y,b] of [[-2.7,4.72,0],[-2.75,4.52,0],[-2.6,4.33,0],[-2.38,4.52,1],[-1.88,4.93,0],[-1.62,4.93,0],[-1.4,4.7,0],[-1.52,4.12,0],[-1.52,3.72,0],[-.92,4.04,0],[-.83,3.55,0],[-1.63,5.45,0],[1.83,4.94,1],[1.83,4.79,1],[2.12,4.85,0],[2.2,4.88,1],[2.29,4.16,1],[2.33,4.07,1],[2.76,5.67,0],[2.86,5.64,1],[3.37,4.11,1]]){c.fillStyle=b?'#0c0c2a':'#f4f7ff';c.beginPath();c.arc(E(x),y,.034,0,TAU);c.fill();c.fillRect(E(x),y+.012,.1,.014)}
    c.strokeStyle='rgba(238,243,255,.75)';c.lineWidth=.011;c.setLineDash([.06,.045]);c.beginPath();c.arc(E(1.72),5.02,1.5,0,TAU);c.stroke();c.beginPath();c.arc(E(1.72),4.55,.86,0,TAU);c.stroke();c.setLineDash([])
    // 海域名の小文字は判読できないため行だけを置く。
    for(const [x,y] of [[-4.2,4.35],[-3.9,3.78],[-2.45,4.8],[-2.05,3.2],[-.45,5.05],[.95,5.78],[1.75,5.52],[2.65,5.5],[3.45,5.2],[2.45,4.85],[3.38,4.5],[2.75,4.1],[2.75,3.68],[1.75,4.48],[1.12,4.2],[4.9,3.75],[5.35,2.3]]){c.save();c.translate(E(x)-.13,y);c.scale(1,-1);unread(c,0,0,.27,.05,r,'#ecd9a4');unread(c,.05,.05,.17,.034,r,'#dfe4f5',true);c.restore()}
  }
  if(near(25.76,9))beadLine(c,[...top,[E(-4.05),5.98],[E(-3.1),5.37],[E(-.05),5.97],[E(.35),6.27],[E(2.55),7.05],[E(3.1),6.1],[E(3.65),5.1]])
  if(near(E(5.4),4))beadLine(c,[[E(3.82),5.08],[E(4.7),4.72],[E(4.7),4.42],[E(4.86),4.14],[E(5.15),4.07],[E(5.42),4.26],[E(5.72),4.12],[E(6.2),2.85]])
}
function corals(c,near){
  const r=dice(640)
  const grow=(x,y,a,l,n)=>{if(!n)return;const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();grow(u,v,a-.32-.25*r(),l*.79,n-1);grow(u,v,a+.28+.25*r(),l*.77,n-1)}
  for(const [s,y,h,col] of [[.75,1,.3,'#8a9a4a'],[2.1,.95,.28,'#95a354'],[4.2,.95,.24,'#6f93c8'],[9.2,.8,.22,'#4f8db4'],[34.6,1.1,.26,'#4c8fa6'],[36.4,1.05,.3,'#4a94a4'],[38.8,1.2,.25,'#56a08f'],[41,1.6,.2,'#4c9a9c'],[42.6,1.1,.3,'#38579f'],[48.4,1.1,.3,'#8a9a4a'],[50.2,.95,.27,'#6e88b9']]){
    if(!near(s,2))continue;c.strokeStyle=col;c.lineWidth=.014;for(let j=0;j<3;j++)grow(s+(j-1)*.17,y-.1*r(),Math.PI/2+(j-1)*.22,h,5)
  }
  // 海獣・くらげの輪郭。
  c.strokeStyle='rgba(120,150,226,.75)';c.lineWidth=.013
  for(const [s,y,l] of [[13.2,4.5,.8],[43.6,3.3,.75],[46.3,5.2,.7],[47.6,2.1,.8]])if(near(s)){c.save();c.translate(s,y);soft(c,[[l*.5,.02],[l*.3,-l*.12],[-l*.2,-l*.1],[-l*.55,.03],[-l*.2,l*.11],[l*.05,l*.13],[l*.02,l*.24],[l*.16,l*.12],[l*.36,l*.09]]);c.stroke();c.restore()}
  for(const [s,y] of [[16.6,4.65],[17.5,5.3],[40.4,3.9],[45.2,4.1]])if(near(s)){c.beginPath();c.ellipse(s,y,.2,.13,.3,0,Math.PI);c.stroke();for(let j=0;j<6;j++){soft(c,[[s-.15+j*.06,y-.02],[s-.1+j*.05,y-.2],[s-.2+j*.08,y-.4]],false);c.stroke()}}
}
function hem(c,from,to,near){
  const pts=[[from-1,0]];for(let s=Math.floor(from)-1;s<=to+1.2;s+=.45)pts.push([s,.60+.055*Math.sin(s*.93)+.035*Math.sin(s*2.2)])
  pts.push([to+1.3,0]);c.fillStyle='#232b62';soft(c,pts);c.fill();c.fillStyle='#232b62';c.fillRect(from-1,-.1,to-from+2,.4)
  const label=(s,y,str,size,family)=>{if(!near(s))return;c.save();c.translate(s,y);c.scale(1,-1);c.rotate(-Math.PI/2);write(c,str,0,0,size,family,'left','500','rgba(222,230,255,.82)');c.restore()}
  const flat=(s,y,str,size)=>{if(!near(s))return;c.save();c.translate(s,y);c.scale(1,-1);write(c,str,0,0,size,'italic '+LATIN,'left','400','rgba(228,235,255,.85)');c.restore()}
  // 判読できた凡例。水深、気温、学名。
  label(.55,.66,'0 - 10 メートル',.072,KANA);label(1.02,.66,'10 - 20 メートル',.072,KANA)
  if(near(.7)){c.fillStyle='#7fb6ea';c.beginPath();c.ellipse(.52,.36,.082,.1,0,0,TAU);c.fill();c.fillStyle='#4f86dd';c.beginPath();c.ellipse(1,.36,.092,.095,0,0,TAU);c.fill()}
  c.save();c.font='10px '+LATIN;flat(1.55,1.35,'Caretta caretta',.062);c.restore()
  label(49.75,.66,'20 - 40 متر',.072,ARABIC)
  if(near(49.7)){c.strokeStyle='#5277cf';c.lineWidth=.012;c.setLineDash([.03,.02]);c.beginPath();c.ellipse(49.72,.34,.1,.1,0,0,TAU);c.stroke();c.setLineDash([])}
  label(46.62,.3,'°C',.15,LATIN)
  const r=dice(7)
  for(let i=0;i<92;i++){
    const s=2+i*.52+r()*.2;if(!near(s,.4)||s>49.4&&s<50.1)continue
    c.save();c.translate(s,.70);c.scale(1,-1);c.rotate(-Math.PI/2);unread(c,0,0,.18+.28*r(),.05,r,'rgba(206,216,250,.72)',s<26);c.restore()
    const k=Math.floor(r()*7),y=.33;c.fillStyle='rgba(218,228,255,.86)';c.strokeStyle=c.fillStyle;c.lineWidth=.013
    if(k===0){c.fillStyle='#7ba6e4';c.beginPath();c.ellipse(s,y,.07,.08,0,0,TAU);c.fill()}
    else if(k===1){c.setLineDash([.03,.03]);c.beginPath();c.moveTo(s,y-.12);c.lineTo(s,y+.12);c.stroke();c.setLineDash([])}
    else if(k===2)fish(c,s,y,.16,1.4,c.fillStyle)
    else if(k===3){c.beginPath();c.arc(s,y+.07,.02,0,TAU);c.fill();c.beginPath();c.moveTo(s,y+.05);c.lineTo(s-.01,y-.02);c.lineTo(s-.05,y-.1);c.moveTo(s-.01,y-.02);c.lineTo(s+.05,y-.09);c.moveTo(s-.06,y+.02);c.lineTo(s+.06,y+.03);c.stroke()}
    else if(k===4&&i%3===0){c.fillStyle='#c4526a';c.fillRect(s-.025,y-.06,.05,.11)}
    c.save();c.translate(s-.1,.165);c.scale(1,-1);if(i%3===1)unread(c,0,0,.2,.035,r,'rgba(206,216,250,.6)',s<26);c.restore()
  }
}

// カタール半島。1824年と2025年の地図、案内図、各展示の小地図に共通の輪郭（0〜1、上が北）。
export const PENINSULA=[[.50,1],[.58,.985],[.62,.93],[.66,.88],[.68,.80],[.70,.74],[.76,.71],[.78,.65],[.77,.58],[.74,.54],[.75,.49],[.70,.45],[.67,.40],[.69,.34],[.73,.28],[.76,.24],[.78,.18],[.74,.10],[.67,.03],[.60,0],[.40,0],[.30,.03],[.27,.10],[.24,.18],[.25,.28],[.22,.36],[.24,.42],[.30,.45],[.27,.49],[.32,.52],[.36,.49],[.38,.55],[.35,.60],[.40,.66],[.39,.74],[.42,.83],[.45,.92]]
function peninsula(c,x,y,w,h){path(c,PENINSULA.map(([a,b])=>[x+(a-.5)*w,y-(b-.5)*h]))}

export const cells={
  table:[0,0,2048,600],english:[740,600,480,460],japanese:[1230,600,300,460],arabic:[1540,600,500,460],general:[740,1070,640,450],
  info:[1390,1070,60,450],exit:[1460,1070,200,110],touch:[1460,1190,120,120],notes:[1670,1070,378,450],center:[0,600,720,930],
  floorText:[1290,1980,12,12],labels:[0,1530,1280,470]
}
export const plate=i=>[(i%4)*512,2010+Math.floor(i/4)*340,512,340]
const HALLS=[['01','خور العديد','ホール・アル・アダイト自然保護区','Khor Al-Udaid'],['02','مسيعيد والوكرة','メサイード&アル・ワクラ','Mesaieed & Al Wakrah'],['03','كورنيش الدوحة والميناء القديم','ドーハ旧港&コーニッシュ',"Doha's Old Port & Corniche"],['04','اللؤلؤة ولوسيل','ザ・パール&ルサイル','The Pearl & Lusail'],['05','الخور والذخيرة','アル・ホール&アル・タキーラ','Al Khor & Al Thakhira'],['06','رأس لفان والفويريط','ラス・ラファン&フワイリット','Ras Laffan & Fuwairit'],['07','الشمال','アル・シャマール','Al Shamal'],['08','جزر','群島','Islands'],['09','محمية الريم','アル・リーム生物圏保護区','Al Reem Reserve'],['10','رأس ابروق','ラス・アブルーク','Ras Abrouq'],['11','دخان وأم باب','ドゥハーン&ウム・バブ','Dukhan & Umm Bab'],['12','سلوى وأبو سمرة','サルワ&アブ・サムラ','Salwa & Abu Samra']]
function noTouch(c,x,y,r,color){
  c.strokeStyle=color;c.fillStyle=color;c.lineWidth=r*.09;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(x-r*.3+i*r*.17,y+r*.1);c.lineTo(x-r*.36+i*r*.2,y-r*(.42+.12*Math.sin(i+.7)));c.stroke()}
  c.beginPath();c.moveTo(x-r*.36,y+r*.05);c.lineTo(x-r*.24,y+r*.5);c.lineTo(x+r*.26,y+r*.5);c.lineTo(x+r*.52,y);c.lineTo(x+r*.28,y+r*.1);c.stroke()
  c.beginPath();c.moveTo(x-r*.7,y+r*.7);c.lineTo(x+r*.7,y-r*.7);c.stroke()
}
export function drawPrints(c,w,h){
  c.clearRect(0,0,w,h);c.save();c.scale(w/PRINT[0],h/PRINT[1])
  table(c);intro(c);general(c)
  const r=dice(19)
  // 案内の縦文字。
  let [x,y,cw,ch]=cells.info;'INFORMATION'.split('').forEach((s,i)=>write(c,s,x+cw/2,y+38+i*39.5,34,LATIN,'center','700','#fffdf4'))
  ;[x,y,cw,ch]=cells.exit;c.fillStyle='#eafff4';c.fillRect(x,y,cw,ch);c.fillStyle='#12a06a';c.fillRect(x+6,y+6,cw-12,ch-12);c.fillStyle='#f2fff9';c.fillRect(x+112,y+18,56,74)
  c.fillStyle='#12a06a';c.beginPath();c.arc(x+128,y+32,8,0,TAU);c.fill();c.strokeStyle='#12a06a';c.lineWidth=9;c.beginPath();c.moveTo(x+128,y+44);c.lineTo(x+122,y+62);c.lineTo(x+138,y+80);c.moveTo(x+122,y+62);c.lineTo(x+108,y+80);c.moveTo(x+110,y+50);c.lineTo(x+144,y+54);c.stroke()
  c.strokeStyle='#f2fff9';c.lineWidth=8;c.beginPath();c.moveTo(x+92,y+55);c.lineTo(x+32,y+55);c.moveTo(x+52,y+36);c.lineTo(x+32,y+55);c.lineTo(x+52,y+74);c.stroke()
  ;[x,y,cw,ch]=cells.touch;noTouch(c,x+60,y+60,48,'#4a4c4e')
  // 導入通路の奥、白い三言語の説明。判読できる長さがなく、行組みだけを置く。
  ;[x,y,cw,ch]=cells.notes
  for(let i=0;i<8;i++)unread(c,x+6+[0,14,4,22,30,10,40,26][i],y+34+i*30,118-[0,14,4,22,30,10,40,26][i],19,r,'#f3ecd8')
  c.save();c.translate(x+140,y+16);c.rotate(Math.PI/2);[[120,1],[132,1],[0,0],[104,1],[134,1],[128,1],[112,1],[0,0],[146,1],[138,1],[140,1],[142,1],[60,1]].forEach(([l,on],i)=>on&&unread(c,0,-i*9.4,l,8.4,r,'#f3ecd8',true));c.restore()
  for(let i=0;i<13;i++)unread(c,x+272,y+26+i*15,96-[0,4,18,6,2,14,8,0,10,30,4,12,40][i],9,r,'#f3ecd8')
  // 伝統衣装の足元と壁の短い説明。文言は未判読。
  ;[x,y,cw,ch]=cells.floorText
  // 床の長い説明は描かない（未確認）。
  ;[x,y,cw,ch]=cells.labels
  drawLabels(c,x,y)
  motif(c)
  // 窓01の板だけは「ウダイド」。案内図の「アダイト」は実物の表記のまま。
  HALLS.forEach((o,i)=>hallPlate(c,i?o:[o[0],o[1],'ホール・アル・ウダイド自然保護区',o[3]],i))
  c.restore()
}
// 衣装と道具の札。会期中の4K映像で読めた、物の名前と短い題だけを入れる。
// 写真の長い説明（8枚）は書き写さず、板も置かない。日本語は実物の表記のまま（外套の札も「女性のドレス」）。
export const LABELS={
  spoon:['ملعقة تقديم الطعام (ملاس)','サービングスプーン（マラス）','Serving Spoon (Malas)'],pot:['إبريق القهوة (الدلة)','コーヒーポット（ダラー）','Coffee Pot (Dallah)'],cups:['أكواب قهوة (فنجان)','コーヒーカップ（フィンジャン）','Coffee Cups (Finjan)'],
  milfa:['غطاء الرأس (ملفع)','ヘッドカバー（ミルファ）','Head Cover (milfa)'],face:['غطاء الوجه (البطولة)','フェイスカバー（バトゥーラ）','Face Cover (Battoulah)'],cloak:['العباءة (الدفّة)','女性のドレス（ダラア）','Cloak (daffah)'],dress:['ملابس نسائية (دراعة)','女性のドレス（ダラア）','Women Dress (Darra’a)'],
  mortar:['الهاون ويد الهاون (المدقة)','乳鉢（ハワン）と乳棒（ヤダル・ハワン）','Mortar (Hawan) and Pestle (Yadal-Hawan)'],harees:['قدر الهريس','ハリーズポット','Harees Pot'],
  clip:['مشبك لأنف الغواص (فطام)','ダイバーズノーズクリップ（ファタム）','Divers Nose Clip (Fatam)'],finger:['واقي الأصابع (الخبط)','指プロテクター（カバト）','Finger Protector (Khabat)'],luwzar:['ملابس رجالية (الوزار)','男性用インナーウェア（ルーザー）','Men’s Undergarment (Luwzar)'],
  qhutra:['غطاء الرأس (غترة)','ヘッドカバー（クトラ）','Head Covering (Qhutra)'],fanela:['قميص (فانيله)','Tシャツ（ファンエラ）','T-shirt (Fanela)'],sieves:['مناخل اللؤلؤ (طاسة)','真珠ふるい（タサ）','Pearling Sieves (Tasah)'],net:['سلة المحار (الديين)','オイスターネット（ディイエン）','Oyster Net (Diyeen)'],
  dhows:['مراكب شراعية على ساحل الدوحة','ドーハの海岸に停泊するダウ船','Dhows on the coast of Doha','جون ويلكينسون','ジョン・ウィルキンソン','John Wilkinson'],
  crew:['طاقم الغوص بحثًا عن اللؤلؤ على متن قارب شراعي تقليدي','伝統的なダウ船で真珠採りをする乗組員','Pearl diving crew on a traditional dhow','متحف قطر الوطني','カタール国立博物館','National Museum of Qatar'],
  merchant:['تاجر لؤلؤ قطري يفحص لؤلؤاته في الدوحة','ドーハで真珠を検査をするカタールの真珠商人','A Qatari pearl merchant examines his pearls in Doha','متحف قطر الوطني','カタール国立博物館','National Museum of Qatar']
}
// 札の枠。寸法は m、1mあたり1200画素。
export const labelBox=k=>{const i=Object.keys(LABELS).indexOf(k),long=i>15;return {at:long?[(i-16)*280,390,270,78]:[(i%5)*256,Math.floor(i/5)*96,252,90],size:long?[.225,.065]:[.21,.075]}}
function drawLabels(c,x,y){
  const ink='#39393a'
  for(const k in LABELS){
    const {at:[a,b,w,h]}=labelBox(k),t=LABELS[k],m=x+a+w/2,put=(s,v,size,font,slant='')=>{c.font=slant+'500 '+size+'px '+font;c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(s,m,y+b+v,w-4)}
    if(t.length<4){put(t[0],19,13.8,ARABIC);put(t[1],44,13.8,KANA);put(t[2],69,13.8,LATIN)}
    else{put(t[0],10,8.8,ARABIC);put(t[3],20,7.8,ARABIC,'italic ');put(t[1],35,8.8,KANA);put(t[4],46,7.8,KANA,'italic ');put(t[2],61,9.2,LATIN);put(t[5],72,8.2,LATIN,'italic ')}
  }
}
function table(c){
  // 沿岸地図の台。左が1824年、右が2025年。xは中央からの割合、yは手前からの割合。
  const X=a=>1024+a*1024,Y=b=>600-b*600,p=l=>l.map(([a,b])=>[X(a/3.36),Y(b/2.446)]),r=dice(2025)
  c.fillStyle='#c9c4ce';c.fillRect(0,0,2048,600)
  for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(255,255,255,.14)':'rgba(96,88,108,.13)';c.fillRect(r()*2048,r()*600,2.4,2)}
  shape(c,'#dcd6e0',p([[-3.2,2.42],[-2.6,2.2],[-2.35,2],[-2.1,1.9],[-2.05,1.7],[-1.9,1.55],[-1.75,1.35],[-1.6,1.15],[-1.45,1.2],[-1.1,1.15],[-.85,1],[-.66,1],[-.66,.05],[-1.95,.05],[-2.05,.5],[-2.12,1.1],[-2.3,1.5],[-2.42,1.2],[-2.5,1.35],[-2.7,1.62],[-3,1.9]]))
  shape(c,'#a19ea8',p([[-2.72,2.44],[-2.6,2.2],[-2.35,2],[-2.1,1.9],[-2.05,1.7],[-1.9,1.55],[-1.75,1.35],[-1.6,1.15],[-1.45,1.2],[-1.42,1.34],[-1.35,1.12],[-1.1,1.15],[-.85,1],[-.66,1],[-.66,1.7],[-.75,1.9],[-1.1,1.85],[-1.25,2.1],[-1.6,2.3],[-1.72,2.44]]))
  shape(c,'#87848f',p([[-1.6,2.3],[-1.25,2.1],[-1.1,1.85],[-.75,1.9],[-.7,1.72],[-.95,1.78],[-1.15,1.8],[-1.38,2.05],[-1.66,2.2]]))
  shape(c,'#b3aeb9',p([[-3.4,2.3],[-3.18,2.15],[-3,1.9],[-2.98,1.6],[-2.86,1.4],[-2.78,1.18],[-2.62,1.08],[-2.6,1.5],[-2.76,1.7],[-2.72,1.95],[-3.02,2.2],[-3.2,2.44],[-3.4,2.44]]))
  const pen=p([[-2.42,.93],[-2.45,1.1],[-2.42,1.3],[-2.35,1.45],[-2.3,1.5],[-2.2,1.42],[-2.12,1.25],[-2.1,1.05],[-2.12,.85],[-2.08,.65],[-2,.5],[-2.05,.35],[-2.1,.2]])
  c.strokeStyle='#4b4852';c.lineWidth=1.6;path(c,pen,false);c.stroke();c.fillStyle='#fff'
  for(let i=1;i<pen.length;i++)for(let j=0;j<5;j++){const t=j/5,x=pen[i-1][0]*(1-t)+pen[i][0]*t+(r()-.5)*8,y=pen[i-1][1]*(1-t)+pen[i][1]*t+(r()-.5)*6;c.beginPath();c.arc(x,y,2.1+.9*r(),0,TAU);c.fill()}
  // 漁場名の列。細字は未判読なので短い行だけにする。
  for(let i=0;i<230;i++){const a=-2+1.3*r(),b=.06+1.75*r();if(b<1.25-.42*(a+2)||b<.95){const q=p([[a,b]])[0];unread(c,q[0],q[1],9+10*r(),4.6,r,'#4c4650')}}
  for(let i=0;i<34;i++){const q=p([[-3+.7*r(),1.5+.7*r()]])[0];unread(c,q[0],q[1],8+9*r(),4.6,r,'#4c4650')}
  c.strokeStyle='#3b3840';c.lineWidth=2.4;for(const [a,b,e,f] of [[-1.58,1.59,-1.4,1.48],[-.98,1.3,-.8,1.3]]){const [m,n]=p([[a,b],[e,f]]);c.beginPath();c.moveTo(...m);c.lineTo(...n);c.stroke()}
  const cx=X(-2.93/3.36);write(c,'1824',cx,268,15,LATIN,'center','700','#29252b');unread(c,cx-19,284,38,7,r,'#3b3740')
  write(c,'歴史的地図',cx,295,7.4,KANA,'center','500','#29252b');write(c,'Historical Maps',cx,304,7.4,LATIN,'center','500','#29252b')
  ;[62,78,54,80,38].forEach((l,i)=>unread(c,cx-l/2,319+i*7.6,l,6,r,'#3b3740'))
  ;['ハリーファ・ビン・モハンマド・ビン・ラシッド・アル＝アシリの地図と','（第2版、1994年　カタール国立博物館）','およびJ.M.ガイとG.B.ブルックス海軍中尉による','海岸の三角測量調査に基づく','（1824年　大英図書館）','アラビア湾の真珠採集地と水深の複合地図'].forEach((s,i)=>write(c,s,cx,372+i*8.4,5.1,KANA,'center','400','#2f2b31'))
  ;['Composite map of pearl diving beds and depths of the Arabian Gulf',"Based on Khalifa bin Mohammed bin Rashid Al Asiri's map",'(Second Edition, 1994 – National Museum of Qatar)','and the Trigonometrical Survey of the Gulf','by Lieutenants J.M. Guy & G.B. Brucks','(1824 – British Library)'].forEach((s,i)=>write(c,s,cx,434+i*8.4,5.9,LATIN,'center','400','#2f2b31'))
  // 2025年側。
  shape(c,'#ddd8e2',p([[.66,2.1],[1.25,2.44],[2,2.44],[2.15,2.05],[2.1,1.85],[2.45,1.65],[2.4,1.3],[2.35,1],[2,.55],[1.6,.3],[1.25,.1],[.9,.1],[.66,.2]]))
  shape(c,'#9b98a4',p([[1.75,2.44],[1.85,2.2],[2.12,2.02],[2.1,1.75],[2.3,1.5],[2.5,1.22],[2.6,.98],[2.8,1.1],[3,1.35],[3.36,1.5],[3.36,1.98],[3.05,2.02],[2.7,2.15],[2.5,2.44]]))
  shape(c,'#e9e4ec',p([[2.55,2.3],[2.75,2.15],[3.05,2.02],[3.36,1.95],[3.36,2.44],[2.6,2.44]]));shape(c,'#a8a4b0',p([[.66,2.35],[.9,2.36],[1.2,2.3],[1.22,2.1],[1.05,2.02],[.95,2.2],[.7,2.24]]));shape(c,'#a5a1ad',p([[.66,1.45],[.72,1.2],[.9,.95],[1,.4],[1.15,.15],[.98,.12],[.86,.6],[.76,1.02],[.66,1.15]]))
  for(let i=0;i<24;i++){const q=p([[1.7+1.55*r(),.05+.55*r()]])[0];blob(c,i%2?'#a7a3ae':'#e6e1ea',q[0],q[1],20+36*r(),6+15*r(),r)}
  c.strokeStyle='#48444e';c.lineWidth=1.8
  for(const l of [[[1.27,2.44],[1.17,2],[1.08,1.6],[1,1.3],[1.04,1.18]],[[1.75,2.3],[2.1,1.9],[2.37,1.0],[1.98,.55],[1.88,.5],[1.85,.36],[1.5,.27]],[[.76,1.02],[.84,.8],[.9,.45],[1,.12],[1.15,.09],[1.27,.14]],[[1.48,.62],[2.2,1.07]],[[1.45,.8],[1.85,1.13]],[[1.45,1.4],[1.74,1.9]],[[1.5,1.38],[1.76,1.7]]]){path(c,p(l),false);c.stroke()}
  shape(c,'#d3ced7',p([[1.02,.25],[.99,.5],[.98,.8],[1.02,1.02],[1.1,1.18],[1.17,1.4],[1.3,1.52],[1.4,1.44],[1.44,1.3],[1.47,1.15],[1.42,.95],[1.45,.78],[1.44,.55],[1.38,.4],[1.27,.17],[1.1,.12]]))
  for(const q of [[[1.08,.94],[1.05,1.06],[1.16,1.3],[1.24,1.28],[1.22,1.1],[1.13,.98]],[[1.08,.14],[1.27,.17],[1.38,.4],[1.34,.48],[1.2,.35]]]){shape(c,'#b7a9b1',p(q));c.fillStyle='#e7dfe5';for(let i=0;i<70;i++){const t=r(),k=Math.floor(r()*q.length),a=q[k],b=q[(k+2)%q.length],z=p([[a[0]*t+b[0]*(1-t),a[1]*t+b[1]*(1-t)]])[0];c.fillRect(z[0],z[1],3,2.4)}}
  c.strokeStyle='#fbf8ff';c.lineWidth=3;path(c,p([[1.0,.75],[1.42,.52]]),false);c.stroke();path(c,p([[2.86,.64],[2.95,.56]]),false);c.stroke()
  for(let i=0;i<52;i++){const q=p([[1.35+1.15*r(),.35+1.7*r()]])[0];unread(c,q[0],q[1],9+13*r(),4.4,r,'#5a5560')}
  // 2025年の地図の地名。会期中の映像で確実に読めた字だけ。場所は地理からの推定。
  for(const [x,y,al,...l] of [[1420,212,'center','الشمال','アル・シャマール','Al Shamal'],[1445,250,'right','فويرط','Fuwairit'],[1474,275,'left','رأس لفان','ラス・ラファン','Ras Laffan'],[1381,290,'center','محمية الريم','Al Reem Reserve'],[1476,297,'left','الذخيرة','Al Thakhira'],[1476,318,'left','الخور','アル・ホール','Al Khor'],[1468,363,'left','لوسيل','ルサイル','Lusail'],[1454,396,'right','الدوحة','ドーハ','Doha'],[1470,424,'left','الوكرة','アル・ワクラ','Al Wakrah'],[1318,372,'right','دخان','ドゥカーン','Dukhan']])l.forEach((s,i)=>write(c,s,x,y+i*5.2,4.4,i?i===l.length-1?LATIN:KANA:ARABIC,al,'400','#2f2b31'))
  // 海の管と線に沿う札。
  for(const [[a,b],[e,f],...l] of [[[1.45,.8],[1.85,1.13],'液化天然ガスラインと石油パイプライン','Liquefied Natural Gas Line and Oil Pipeline'],[[1.45,1.4],[1.74,1.9],'液化天然ガスラインと石油パイプライン','Liquefied Natural Gas Line and Oil Pipeline'],[[1.48,.62],[2.2,1.07],'光ファイバーケーブル','Fiber Optic Cables']]){const [m,n]=p([[a,b],[e,f]]);c.save();c.translate((m[0]+n[0])/2+(n[0]-m[0])*.08,(m[1]+n[1])/2+(n[1]-m[1])*.08);c.rotate(Math.atan2(n[1]-m[1],n[0]-m[0]));l.forEach((s,i)=>write(c,s,0,-8+i*5.2,4.4,i?LATIN:KANA,'center','400','#2f2b31'));c.restore()}
  const rx=X(2.98/3.36);write(c,'2025',rx,268,15,LATIN,'center','700','#29252b');unread(c,rx-19,284,38,7,r,'#3b3740');write(c,'الخرائط الحديثة',rx,284,7,ARABIC,'center','400','#29252b');write(c,'現在の地図',rx,295,7.4,KANA,'center','500','#29252b');write(c,'Modern Map',rx,304,7.4,LATIN,'center','500','#29252b')
  ;[78,86].forEach((l,i)=>unread(c,rx-l/2,326+i*8,l,6,r,'#3b3740'));unread(c,rx-27,356,54,5.6,r,'#3b3740',true);write(c,'海、陸、海岸線の地質図',rx,356,5.1,KANA,'center','400','#2f2b31')
  write(c,'未来のカタールを構想するためのナビゲーションツール',rx,364.5,5.1,KANA,'center','400','#2f2b31');write(c,'2025年',rx,373,5.1,KANA,'center','400','#2f2b31')
  ;['Sea, land, and coastline map','A navigational tool for envisioning the future of','Qatar, 2025'].forEach((q,i)=>write(c,q,rx,394+i*8.4,5.9,LATIN,'center','400','#2f2b31'))
  // 中央の三言語。
  const g=c.createLinearGradient(0,0,0,600);g.addColorStop(0,'#9a97a2');g.addColorStop(.105,'#9f9ca7');g.addColorStop(.38,'#b3b0bb');g.addColorStop(.885,'#cbc7d2');g.addColorStop(1,'#cfcbd6');c.fillStyle=g;c.fillRect(X(-.66/3.36),0,X(.66/3.36)-X(-.66/3.36),600)
}
function intro(c){
  let [x,y,w,h]=cells.center,r=dice(5)
  const ground=c.createLinearGradient(0,y,0,y+h);ground.addColorStop(0,'#9f9ca7');ground.addColorStop(.35,'#b3b0bb');ground.addColorStop(1,'#cbc7d2');c.fillStyle=ground;c.fillRect(x,y,w,h)
  // 台の中央文。英文だけ判読。アラビア語と日本語は行の長さを実写に合わせる。
  ;[600,610,618,250,632,625,640,270].forEach((l,i)=>unread(c,x+360-l/2,y+40+i*30,l,20,r,'#37343c'))
  ;[646,642,628,664,656,668,688,592].forEach((l,i)=>unread(c,x+360-l/2,y+342+i*36,l,24,r,'#37343c',true))
  ;["The coastline has always been at the foundation of Qatar's identity, shaping",'its history and future vision. For centuries, communities settled along the sea,','drawing their livelihood from the coastline. The sea provided sustenance','through pearling and fishing. As new industries emerged, the nation','transformed into a global hub for trade and diplomacy.','Today, more than 90% of the population lives near the sea. Preserving the','coastline – home to archeological sites, futuristic cityscapes, industrial',"complexes vital to Qatar's economy, pristine landscapes, and precious","ecological habitats – reflects Qatar's commitment to shaping meaningful",'spaces where people can live, work, and thrive.'].forEach((s,i)=>write(c,s,x+w/2,y+656+i*26,18.4,LATIN,'center','500','#302d35'))
  ;[x,y]=cells.english;['From the','Coastline,','We Progress'].forEach((s,i)=>write(c,s,x+44,y+160+i*68,66,LATIN,'left','500','#fff'))
  ;[x,y]=cells.japanese;['海岸から','私たちは','前進する'].forEach((s,i)=>s.split('').forEach((q,j)=>write(c,q,x+214-i*64,y+146+j*64,58,KANA,'center','500','#fff')))
  ;[x,y]=cells.arabic;write(c,'من خط الساحل،',x+478,y+182,74,ARABIC,'right','700','#fff');write(c,'نمضي قدمًا',x+478,y+296,74,ARABIC,'right','700','#fff')
}
function general(c){
  const [x,y,w,h]=cells.general,ink='#29292b',r=dice(3)
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  write(c,'ساحل قطر',x+148,y+92,25,ARABIC,'center','400',ink);write(c,'カタールの海岸線',x+148,y+128,23,KANA,'center','500',ink);write(c,"Qatar's Coastline",x+148,y+162,25,LATIN,'center','500',ink)
  ;['اكتشف الوجهات المتنوعة والغنية على طول ساحل قطر،','ودورها المهم في تشكيل هوية البلاد ورؤيتها'].forEach((s,i)=>write(c,s,x+148,y+232+i*15,10.4,ARABIC,'center','400',ink))
  ;['カタールのアイデンティティとビジョンを形成してきた、','豊かで多様な海岸線を巡りましょう'].forEach((s,i)=>write(c,s,x+148,y+272+i*14,9.4,KANA,'center','400',ink))
  ;["Discover the rich and diverse destinations along Qatar's",'Coastline, and their important role in shaping the',"country's identity and vision"].forEach((s,i)=>write(c,s,x+148,y+310+i*13.5,10,LATIN,'center','400',ink))
  // 12区画の割付図。
  c.fillStyle='#8c8881';c.fillRect(x+372,y+84,128,222);c.fillStyle='#f3efe6'
  const bay=(pts,n,a,b)=>{c.fillStyle='#f6f2ea';path(c,pts);c.fill();write(c,n,a,b,9.5,LATIN,'center','500',ink)}
  const half=(px,py,s,n)=>{c.fillStyle='#f6f2ea';c.beginPath();c.moveTo(px,py-20);c.quadraticCurveTo(px+s*26,py-20,px+s*26,py);c.quadraticCurveTo(px+s*26,py+20,px,py+20);c.closePath();c.fill();write(c,n,px+s*11,py+4,9.5,LATIN,'center','500',ink)}
  ;[['10',178],['11',224],['12',270]].forEach(([n,q])=>half(x+372,y+q,1,n));[['03',178],['02',224],['01',270]].forEach(([n,q])=>half(x+500,y+q,-1,n))
  ;[['07',420],['06',452]].forEach(([n,q])=>{c.fillStyle='#f6f2ea';c.beginPath();c.moveTo(x+q-15,y+84);c.quadraticCurveTo(x+q-15,y+116,x+q,y+116);c.quadraticCurveTo(x+q+15,y+116,x+q+15,y+84);c.closePath();c.fill();write(c,n,x+q,y+102,9.5,LATIN,'center','500',ink)})
  bay([[x+376,y+84],[x+404,y+84],[x+403,y+106],[x+396,y+115],[x+388,y+111]],'08',x+394,y+102);bay([[x+468,y+84],[x+496,y+84],[x+484,y+111],[x+477,y+115],[x+469,y+106]],'05',x+478,y+102)
  bay([[x+372,y+89],[x+391,y+132],[x+390,y+146],[x+380,y+152],[x+372,y+152]],'09',x+381,y+142);bay([[x+500,y+89],[x+481,y+132],[x+482,y+146],[x+492,y+152],[x+500,y+152]],'04',x+491,y+142)
  c.fillStyle='#f3efe6';peninsula(c,x+436,y+222,104,178);c.fill();c.fillStyle='#151515'
  PENINSULA.forEach(([a,b],i)=>{if(i%3===1&&b>.05){c.beginPath();c.arc(x+436+(a-.5)*104,y+222-(b-.5)*178,2.4,0,TAU);c.fill()}})
  const name=(o,a,b,al)=>{write(c,o[1],a,b,9,ARABIC,al,'400',ink);if(o[2])write(c,o[2],a,b+11,7.6,KANA,al,'400',ink);write(c,o[3],a,b+21,8.4,LATIN,al,'400',ink)}
  name(HALLS[8],x+330,y+120,'center');name(HALLS[9],x+330,y+168,'center');name(HALLS[10],x+330,y+214,'center');name(HALLS[11],x+330,y+260,'center');name(HALLS[7],x+366,y+46,'center');name(HALLS[6],x+418,y+46,'center')
  for(const [i,b] of [[3,130],[2,168],[1,214],[0,260]])name(HALLS[i],x+566,y+b,'center')
  c.save();c.translate(x+462,y+34);c.scale(.86,1);name(HALLS[5],0,0,'left');c.restore();c.save();c.translate(x+540,y+74);c.scale(.86,1);name(HALLS[4],0,0,'left');c.restore()
  write(c,'أنت هنا',x+530,y+298,8.4,ARABIC,'center','400',ink);write(c,'現在地',x+530,y+309,7.6,KANA,'center','400',ink);write(c,'You are here',x+530,y+320,8.4,LATIN,'center','400',ink);shape(c,ink,[[x+496,y+307],[x+505,y+300],[x+505,y+314]])
  write(c,'الخريطة العامة',x+330,y+306,9.4,ARABIC,'center','400',ink);write(c,'案内図',x+330,y+319,8.6,KANA,'center','400',ink);write(c,'General Map',x+330,y+331,9.4,LATIN,'center','400',ink)
  ;[[70,'التراث','遺産','Heritage'],[196,'الطبيعة','自然','Nature'],[318,'الثقافة','文化','Culture'],[440,'الضيافة','ホスピタリティ','Hospitality'],[562,'الصناعة','産業','Industry']].forEach(([a,s,t,u])=>{if(s)write(c,s,x+a,y+412,11,ARABIC,'center','400',ink);if(t)write(c,t,x+a,y+425,9.4,KANA,'center','400',ink);if(u)write(c,u,x+a,y+437,10,LATIN,'center','400',ink);else unread(c,x+a-20,y+(s?428:414),40,9,r,'#4c4a48',true)})
  c.restore()
}
function motif(c){
  // 発光壁の細線。珪藻・卵・甲殻類・海藻の輪郭。
  c.save();c.translate(1312,1530);c.beginPath();c.rect(0,0,728,470);c.clip();const r=dice(404);c.strokeStyle='#fff';c.lineWidth=1.5
  for(let i=0;i<15;i++){
    const x=30+670*r(),y=24+420*r(),k=i%5,s=20+22*r();c.save();c.translate(x,y);c.rotate(r()*6)
    if(k===0){for(let j=0;j<22;j++){c.beginPath();c.arc((r()-.5)*s*1.5,(r()-.5)*s*2.3,2.6+1.8*r(),0,TAU);c.stroke()}}
    else if(k===1){soft(c,[[0,-s],[s*.42,-s*.5],[s*.36,s*.4],[0,s*1.1],[-s*.36,s*.4],[-s*.42,-s*.5]]);c.stroke();for(let j=-4;j<5;j++){c.beginPath();c.moveTo(-s*.36,j*s*.19);c.lineTo(-s*.95,j*s*.25);c.moveTo(s*.36,j*s*.19);c.lineTo(s*.95,j*s*.25);c.stroke()}}
    else if(k===2){c.beginPath();c.ellipse(0,-s*.42,s*.27,s*.36,0,0,TAU);c.stroke();c.beginPath();c.ellipse(0,s*.42,s*.27,s*.36,0,0,TAU);c.stroke()}
    else if(k===3){let a=0,b=0;c.beginPath();c.moveTo(0,0);for(let j=0;j<11;j++){a+=9+7*r();b+=(r()-.5)*22;c.lineTo(a,b);if(j%3===1){c.lineTo(a+12,b-20);c.moveTo(a,b)}}c.stroke()}
    else{for(let j=0;j<13;j++){c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(j*.483)*s*.8,Math.sin(j*.483)*s*.8);c.stroke()}c.beginPath();c.arc(0,0,s*.36,0,TAU);c.stroke()}
    c.restore()
  }
  c.restore()
}
// 各展示の沿岸線（0〜1、手前が下）。実写の折れ方に合わせる。
export const SHORE=[
  [[.30,.52],[.36,.55],[.35,.62],[.43,.60],[.47,.50],[.56,.47],[.60,.55],[.67,.52],[.72,.42],[.86,.36],[.97,.33]],[[.06,.60],[.18,.56],[.30,.57],[.36,.50],[.44,.52],[.52,.47],[.60,.52],[.70,.53],[.84,.50],[.97,.49]],
  [[.28,.98],[.27,.72],[.33,.60],[.42,.55],[.50,.63],[.58,.60],[.66,.70],[.80,.66],[.95,.72]],[[.12,.66],[.24,.62],[.34,.70],[.40,.60],[.52,.62],[.62,.70],[.78,.74],[.92,.78]],
  [[.04,.46],[.18,.50],[.30,.62],[.40,.56],[.50,.36],[.62,.42],[.72,.60],[.84,.58],[.97,.62]],[[.03,.30],[.16,.33],[.22,.52],[.34,.56],[.48,.60],[.62,.72],[.78,.80],[.97,.82]],
  [[.02,.50],[.14,.47],[.24,.42],[.38,.42],[.52,.44],[.66,.50],[.80,.52],[.97,.60]],[[.22,.52],[.27,.49],[.30,.52]],[[.02,.46],[.16,.50],[.28,.55],[.42,.44],[.56,.50],[.70,.46],[.84,.56],[.98,.62]],
  [[.02,.62],[.12,.60],[.20,.52],[.28,.44],[.40,.40],[.52,.44],[.66,.46],[.80,.44],[.98,.52]],[[.02,.60],[.20,.55],[.38,.52],[.56,.50],[.74,.50],[.98,.52]],[[.02,.50],[.12,.62],[.17,.40],[.34,.36],[.5,.38]]]
// 窓の板の地名札。会期中の映像で確実に読めた字だけ。[中央x, 上端y, アラビア語, 日本語, 英語…]。空の欄は未確認。
// 札は映像と同じ側の、それぞれの玉の横に置く（会期中の映像 271〜442秒の12面と見比べた）。字の大きさも題字との比を映像に合わせた。
const PLACES=[
  [[400,179,"","ウィンターキャンプ","Winter Camps"]],
  [[67,176,"مدينة مسيعيد الصناعية","メサイード工業都市","Mesaieed Industrial City"],[155,192,"ميناء حمد - منشأة الأمن الغذائي الاستراتيجي","ハマド港 - 戦略的食料安全保障施設","Hamad Port - Strategic Food Security Facility"],[212,217,"ميناء حمد - محطة الحاويات","ハマド港 - コンテナターミナル","Hamad Port - Container Terminal"],[242,187,"منطقة أم الحول الحرة","ウム・アル・ホール経済特区","Umm Al Houl Free Zone"],[319,184,"سوق الوكرة والميناء القديم","アル・ワクラ・スーク&旧港","Al Wakrah Souq & Old Port"],[382,183,"منطقة راس بوفنطاس الحرة","","Ras Bufontas Free Zone"],[451,203,"مطار حمد الدولي","ハマド国際空港","Hamad International Airport"]],
  [[145,199,"ملعب 974","スタジアム974","Stadium 974"],[242,197,"ميناء الدوحة القديم","旧ドーハ港","Old Doha Port"],[133,114,"مترو الدوحة","","Doha Metro"],[321,252,"","","Doha Cruise Terminal"],[247,96,"متحف الفن الإسلامي","イスラム美術館","Museum of Islamic Art"],[162,150,"متحف قطر الوطني","","National Museum of Qatar"],[192,80,"سوق واقف","","Souq Waqif"],[248,82,"","","Qatar National Theatre"],[438,222,"الخليج الغربي","ウェストベイ","West Bay"]],
  [[173,211,"اللؤلؤة","ザ・パール","The Pearl"],[266,165,"متحف لوسيل","ルサイル博物館","Lusail Museum"],[263,88,"ملعب لوسيل","ルサイル・スタジアム","Lusail Stadium"],[311,152,"مدينة لوسيل","ルサイルシティ","Lusail City"]],
  [[194,203,"مدينة الخور","アル・ホール市","Al Khor City"],[329,206,"جزيرة أم الفار","ウム・アルファール島","Um Alfar Island"],[428,178,"غابات المانغروف في الذخيرة","アル・タキーラ・マングローブの森","Al Thakhira Mangrove Reserve"],[322,236,"الشعاب المرجانية","サンゴ礁","Coral Reefs"]],
  [[268,185,"محمية رأس لفان الطبيعية","ラス・ラファン自然保護区","Ras Laffan Nature Reserve"],[407,137,"منتجع فويرط الشاطئي","フワイリット・カイトビーチ","Fuwairit Kite Beach"]],
  [[53,188,"جزيرة أم تيس","ウム・タイス島","Umm Tays Island"],[154,217,"منتجع زلال الصحي","","Zulal Wellness Resort"],[166,243,"","ラス・ラケン島","Ras Raken Island"],[221,203,"قرية الجميل التراثية","アル・ジュマイル遺産村","Al Jumail Heritage Village"],[308,142,"","","Shadows Travelling on the Sea of the Day","by Olafur Eliasson"],[350,183,"موقع الزبارة للتراث العالمي","アル・ズバラ世界遺産","Al Zubarah World Heritage Site"]],
  [[83,199,"جزيرة جنان","","Jinan Island"],[246,175,"جزيرة العالية","アル・アーリヤ島","Al Aaliyah Island"],[233,268,"جزيرة السافلية","アル・サフィヤ島","Al Safliya Island","25.34°N, 51.58°E"],[368,298,"جزيرة شراعوه","シュラアワ島","Shura Awa Island","25.03°N, 52.23°E"],[271,135,"فشت الديبل","ファシュト・アル・ディバール","Fasht Al Dibal"],[301,216,"حقل الشاهين","アルシャヒーンフィールド","Al Shaheen Field"],[365,217,"تجمع أسماك قرش الحوت","","Whale Shark Congregation"]],
  [[269,190,"محمية الريم للمحيط الحيوي","アル・リーム生物圏保護区","Al Reem Bio Sphere Reserve"]],
  [[215,159,"شرق غرب / غرب شرق - ريتشارد سيرا","リチャード・セラによる「イースト・ウエスト / ウエスト・イースト」","East-West / West-East Sculpture by Richard Serra"],[266,134,"تشكيلات الصخور في زكريت","ゼクリートの岩の形成","Zekreet Rock Formations"]],
  [[182,210,"شاطئ دخان","ドゥハーンビーチ","Dukhan Beach"],[421,175,"محجر أم باب","ウム・バブ採石場","Umm Bab Quarry"],[383,193,"شاطئ أم باب","","Umm Bab Beach"]],
  [[198,167,"منتجع وفلل هيلتون شاطئ سلوى","ヒルトン サルワ ビーチ リゾート","Hilton Salwa Beach Resort"],[273,217,"منطقة تجمع الأطوم البحري","ジュゴンの群生","Dugong Congregation"]]]
function hallPlate(c,o,i){
  const [x,y,w,h]=plate(i),r=dice(i+60),right=i>7||i===4||i===5,ink='#2b2e31'
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
  c.fillStyle='rgba(74,82,87,.22)';soft(c,[...SHORE[i].map(([a,b])=>[a*w,h-b*h]),[w,h*.9],[w*.5,h*.8],[0,h*.9]]);c.fill()
  c.strokeStyle=ink;c.lineWidth=4.2;c.lineJoin='round'
  path(c,SHORE[i].flatMap(([a,b],k,l)=>{const q=l[k+1]||[a,b],out=[];for(let j=0;j<4;j++)out.push([(a+(q[0]-a)*j/4+(r()-.5)*.014)*w,h-(b+(q[1]-b)*j/4+(r()-.5)*.025)*h]);return out}),false);c.stroke()
  c.strokeStyle='rgba(53,58,62,.5)';c.lineWidth=1.2;c.setLineDash([9,5,2,5]);c.beginPath();c.moveTo(w*.02,h*.38);c.quadraticCurveTo(w*.4,h*.78,w*.98,h*.55);c.stroke();c.setLineDash([])
  // 半島の小地図と現在位置。
  const mx=right?w*.93:w*.055;c.fillStyle='rgba(140,147,150,.92)';peninsula(c,mx,h*.80,64,112);c.fill();c.strokeStyle='#33383b';c.lineWidth=2.6;c.setLineDash([5,3]);peninsula(c,mx,h*.80,64,112);c.stroke();c.setLineDash([])
  const q=[[.66,.12],[.74,.4],[.76,.6],[.74,.7],[.66,.86],[.6,.95],[.46,.97],[.8,.85],[.42,.68],[.24,.5],[.22,.36],[.3,.08]][i];c.fillStyle='#4a1416';c.beginPath();c.arc(mx+(q[0]-.5)*64,h*.80-(q[1]-.5)*112,7,0,TAU);c.fill()
  // 側面の窓は奥行が浅いので、実物で正しい字形になるよう縦だけ伸ばす。
  const a=right?w*.845:w*.145,al=right?'right':'left',tall=i>3&&i<8?1:1.26,put=(q,v,...o)=>{c.save();c.translate(a,h*v);c.scale(1,tall);write(c,q,0,0,...o);c.restore()}
  put(o[0],.715,36,LATIN,al,'500',ink);put(o[1],.782,13,ARABIC,al,'400',ink);if(o[2])put(o[2],.848,12,KANA,al,'400',ink);else unread(c,a,h*.832,150,14,r,ink,true);put(o[3],.918,14,LATIN,al,'500',ink)
  noTouch(c,right?w*.41:w*(i===7?.60:i?.655:.70),h*.86,15,ink)
  // 小見出しと説明。細字は未判読。
  for(let j=0;j<7;j++){const [m,n]=SHORE[i][Math.min(SHORE[i].length-1,1+j)],u=m*w,v=h-n*h+16;for(let k=0;k<3;k++)unread(c,u-24,v+k*8,38+18*r(),6.4,r,'#494e52',k===1)}
  for(const [u,v,...l] of PLACES[i]){c.save();c.translate(u,v);c.scale(1,tall);let k=0;l.forEach((s,j)=>{if(s)write(c,s,0,4.4+5.6*k++,4.4,j?j===1?KANA:LATIN:ARABIC,'center','400','#2b2e31')});c.restore()}
  c.restore()
}

// ---- 展示窓の背景・映像・小画像 ----
export const scene=i=>[(i%4)*512,Math.floor(i/4)*288,512,288]
export const picture=i=>[1024+(i%4)*256,864+Math.floor(i/4)*144,256,144]
export const screenCell=[0,864,1024,576]
export function drawViews(c,w,h){
  c.save();c.scale(w/VIEW[0],h/VIEW[1])
  for(let i=0;i<12;i++){const [x,y,a,b]=scene(i);c.save();c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);panorama(c,i);c.restore()}
  let [x,y,a,b]=screenCell;c.save();c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);film(c);c.restore()
  for(let i=0;i<16;i++){[x,y,a,b]=picture(i);c.save();c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);memory(c,i);c.restore()}
  c.restore()
}
function fade(c,y0,y1,...cols){const g=c.createLinearGradient(0,y0,0,y1);cols.forEach((q,i)=>g.addColorStop(i/(cols.length-1),q));c.fillStyle=g;c.fillRect(0,y0,512,y1-y0+1)}
function ripple(c,r,y0,y1,n,col){c.fillStyle=col;for(let i=0;i<n;i++){const t=r(),y=y0+(y1-y0)*t*t;c.fillRect(r()*540-14,y,8+46*t*r()+10,.7+1.6*t)}}
function tower(c,x,y,w,h,face,side,r){
  c.fillStyle=face;c.fillRect(x,y-h,w,h);c.fillStyle=side;c.fillRect(x+w*.62,y-h,w*.38,h);c.fillStyle='rgba(20,34,58,.34)'
  for(let j=3;j<h-2;j+=4.2)c.fillRect(x+1,y-h+j,w-2,1.3);if(r()<.4){c.fillStyle=face;c.fillRect(x+w*.4,y-h-h*.12,1.8,h*.12)}
}
function tree(c,x,y,s,r,dark){c.fillStyle=['#22402a','#2d5232','#38623a','#1c3524'][Math.floor(r()*4)];if(dark)c.fillStyle='#1c3524';c.beginPath();c.ellipse(x,y,s*(1+.5*r()),s*(.55+.3*r()),0,0,TAU);c.fill()}
function dune(c,r,y0,y1,n,cols){for(let i=0;i<n;i++){const t=r(),y=y0+(y1-y0)*t;c.globalAlpha=.10+.22*r();c.fillStyle=cols[Math.floor(r()*cols.length)];c.beginPath();c.ellipse(r()*512,y,14+68*t*r()+10,.8+4.2*t*r(),(r()-.5)*.12,0,TAU);c.fill()}c.globalAlpha=1}
function panorama(c,i){
  const r=dice(1000+i*77);c.fillStyle=['#d6a98c','#2d8c9b','#c9c2ae','#48999b','#8a9a80','#86bcb2','#c99a72','#1d7772','#b69a80','#c5a27a','#c08a5f','#a8825c'][i];c.fillRect(0,0,512,288)
  if(i===0){
    fade(c,0,40,'#a9bdc9','#dfe3df');fade(c,40,288,'#d9cbb9','#d6a98c','#b97f66');shape(c,'#8fb4bb',[[0,50],[250,44],[420,54],[300,62],[60,66],[0,64]])
    dune(c,r,46,288,150,['#f0ddc7','#a8674f','#8f5a48','#e8c3a4']);const g=c.createLinearGradient(0,70,150,288);g.addColorStop(0,'#5d9b95');g.addColorStop(1,'#1f6c5f');c.fillStyle=g;soft(c,[[-20,70],[70,86],[150,120],[120,170],[190,215],[110,250],[90,310],[-20,300]]);c.fill()
    // 潮の引いた浅瀬。砂の縁取りを先に置き、枝分かれする水路を細らせながら重ねる。
    const lines=[],creek=(x,y,a,l,q)=>{if(q<1)return;const pts=[[x,y]];for(let k=0;k<5;k++){a+=(r()-.5)*.8;x+=Math.cos(a)*l;y+=Math.sin(a)*l*.42;pts.push([x,y]);if(k===2)creek(x,y,a+(r()<.5?-.8:.8),l*.72,q-2)}lines.push([pts,q]);creek(x,y,a-.42,l*.78,q-1.3);creek(x,y,a+.46,l*.76,q-1.6)}
    creek(505,86,2.92,30,6.4);creek(500,140,3.05,28,6);creek(470,206,3.2,24,5)
    c.lineCap='round';for(const [w,o,col] of [[3.4,3.2,'rgba(126,74,54,.55)'],[1.9,0,'#2f8f8c'],[.55,-.8,'rgba(126,196,190,.7)']])for(const [pts,q] of lines){c.strokeStyle=col;c.lineWidth=q*w*.55;soft(c,pts.map(([x,y])=>[x,y+o]),false);c.stroke()}
  }else if(i===1){
    fade(c,0,46,'#a8bfd0','#c3cfd6');fade(c,46,288,'#5da0b8','#2d8c9b','#1b7a82','#0f6a68');ripple(c,r,48,288,240,'rgba(220,240,238,.13)')
    const arc=(o,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-10,190+o);c.quadraticCurveTo(150,118+o,300,140+o);c.quadraticCurveTo(430,158+o,520,196+o);c.stroke()}
    arc(4,11,'#7b5b49');arc(0,8,'#c39c7c');c.strokeStyle='#c39c7c';c.lineWidth=6;c.beginPath();c.moveTo(200,126);c.lineTo(300,82);c.lineTo(470,92);c.lineTo(492,122);c.stroke()
    for(let k=0;k<7;k++)for(let j=0;j<22;j++){const x=258+j*10+k*3,y=96+k*5.6;if(x<482-(k>4?24:0)){c.fillStyle=r()<.82?'#eef0ec':'#48555c';c.fillRect(x,y,6.4,2.1)}}
    for(let j=0;j<58;j++){const x=r()*512,y=150+52*Math.pow(Math.abs(x-250)/260,1.6)+16*r()+(r()<.25?-30:0);c.fillStyle=['#8a5b40','#a5714d','#5f4336','#d0a981'][j%4];c.beginPath();c.ellipse(x,y,5+4*r(),1.7+r(),(r()-.5),0,TAU);c.fill();c.fillRect(x-.5,y-6,1,6)}
  }else if(i===2){
    fade(c,0,128,'#8fa5cc','#c6cfdf','#d9dbdc');for(let j=0;j<44;j++){const x=j*12.4-14,h=36+66*r()*(1-.35*Math.abs(j-20)/22);tower(c,x,142,8+7*r(),h,['#5d7390','#7288a4','#3d5478','#90a1b3','#a0a49f'][j%5],['#34476a','#495d7d','#263a5c','#66788d','#777b78'][j%5],r)}
    c.fillStyle='#4a6288';soft(c,[[96,142],[93,80],[104,46],[115,80],[112,142]]);c.fill();c.strokeStyle='#dfe7ef';c.lineWidth=5;c.beginPath();c.arc(262,112,30,-1.25,1.25);c.stroke()
    c.fillStyle='#c9c2ae';c.fillRect(0,138,512,60);for(let j=0;j<150;j++)tree(c,r()*512,144+50*r(),3+5*r(),r);shape(c,'#e7e4da',[[142,168],[172,132],[216,132],[262,168]]);c.fillStyle='#8d9098';for(let k=0;k<8;k++)for(let j=0;j<11+k;j++)c.fillRect(172-k*3.6+j*4.4,134+k*4.2,2.4,2)
    for(let j=0;j<22;j++){c.fillStyle=j%3?'#e9e4d8':'#cdc4b2';c.fillRect(280+230*r(),150+34*r(),14+22*r(),5+7*r())}
    fade(c,198,288,'#2f958f','#16797a','#0e5f63');c.fillStyle='#cfc3a5';soft(c,[[-10,196],[120,190],[260,204],[400,192],[520,206],[520,196],[-10,186]]);c.fill();ripple(c,r,204,288,100,'rgba(214,240,236,.16)');for(let j=0;j<50;j++)tree(c,60+420*r(),190+10*r(),4+3*r(),r)
  }else if(i===3){
    fade(c,0,70,'#aebdc9','#d6d3c9');fade(c,70,288,'#c9bfa9','#48999b','#2c8f94','#1f7f86');for(let j=0;j<70;j++)tower(c,r()*512,78+12*r(),4+5*r(),8+24*r()*(r()<.3?1.7:1),'#a3abb3','#7f8b98',r)
    c.strokeStyle='#8d99a4';c.lineWidth=4;c.beginPath();c.arc(420,62,20,.2,2.9);c.stroke();for(const [a,b,e,f] of [[180,96,520,110],[150,124,520,146],[230,170,470,190]]){c.fillStyle='#d9c9a8';soft(c,[[a,b],[(a+e)/2,b-9],[e,f],[e,f+14],[(a+e)/2,b+13],[a,b+10]]);c.fill();for(let j=0;j<38;j++){c.fillStyle=j%3?'#efe6d2':'#c9ab86';c.fillRect(a+(e-a)*r(),b-4+16*r(),6+7*r(),4+4*r())}}
    c.fillStyle='#2d8e95';c.beginPath();c.ellipse(110,196,74,28,0,0,TAU);c.fill();for(let j=0;j<40;j++){c.fillStyle='#f3f3ee';c.fillRect(56+110*r(),184+26*r(),6,1.8)}
    for(let j=0;j<54;j++){const a=r()*TAU,x=106+(92+34*r())*Math.cos(a),y=206+(36+22*r())*Math.sin(a);tower(c,x,y+18,10+8*r(),24+46*r(),['#cdb79a','#b99c7c','#d9c8ae'][j%3],['#94795e','#80664f','#a58d72'][j%3],r)}
    for(let j=0;j<60;j++)tree(c,20+230*r(),238+40*r(),3+3*r(),r);c.fillStyle='#e5d6b5';soft(c,[[270,214],[380,204],[470,226],[420,262],[300,258]]);c.fill();for(let j=0;j<20;j++){c.fillStyle=j%2?'#c49a72':'#efe4cc';c.fillRect(300+110*r(),216+30*r(),13,8)}
  }else if(i===4){
    fade(c,0,72,'#b9c6d2','#e6cdc0','#e3d3c6');fade(c,72,288,'#b7a795','#7f927b','#5b7a63');c.fillStyle='#d8c4ad';soft(c,[[-10,76],[200,72],[520,82],[520,92],[180,90],[-10,96]]);c.fill()
    const land=(pts)=>{c.fillStyle='#1f3b29';soft(c,pts);c.fill();c.save();soft(c,pts);c.clip();for(let j=0;j<420;j++){const y=84+204*r();tree(c,r()*512,y,1.4+(y-70)*.024,r)}c.restore()}
    land([[-10,88],[200,84],[420,92],[520,100],[380,120],[160,112],[-10,122]]);c.fillStyle='#6fa6a4';soft(c,[[-10,146],[120,126],[270,140],[390,118],[520,104],[520,132],[430,150],[330,190],[380,240],[330,300],[210,300],[260,220],[170,176],[-10,196]]);c.fill()
    c.strokeStyle='#d9ccb2';c.lineWidth=5;soft(c,[[-10,198],[160,180],[252,222],[205,300]],false);c.stroke();soft(c,[[520,136],[432,156],[340,192],[388,240],[340,300]],false);c.stroke();land([[-10,206],[150,190],[236,224],[190,300],[-10,300]]);land([[520,150],[430,166],[354,196],[404,240],[356,300],[520,300]]);ripple(c,r,140,230,60,'rgba(235,246,240,.2)')
  }else if(i===5){
    fade(c,0,78,'#9dbccb','#bcd2d5');fade(c,78,128,'#2f8f9c','#46a4a6','#6cb8b1');c.fillStyle='#e6c9ae';soft(c,[[-10,132],[200,122],[380,126],[520,150],[520,200],[420,166],[220,150],[-10,166]]);c.fill();fade(c,176,288,'#97bdb0','#7bb2a8','#6aa69d')
    c.fillStyle='#dcbfa4';soft(c,[[-10,152],[230,142],[400,158],[520,190],[520,240],[430,186],[240,166],[-10,186]]);c.fill();c.fillStyle='rgba(83,167,163,.75)';soft(c,[[-10,196],[160,178],[330,190],[470,232],[520,280],[520,300],[-10,300]]);c.fill();dune(c,r,132,270,60,['#f1dcc4','#8bbdb0','#c99f82']);ripple(c,r,80,124,60,'rgba(233,246,244,.25)')
    for(const [x,y,q] of [[160,196,0],[352,205,1],[48,168,0],[262,178,1],[410,112,0]]){c.strokeStyle=q?'#2a4a56':'#20262a';c.lineWidth=3;c.beginPath();c.arc(x,y-14,7,3.4,6);c.stroke();c.lineWidth=.7;c.beginPath();c.moveTo(x,y-20);c.lineTo(x+3,y);c.stroke();c.fillStyle='#20262a';c.fillRect(x+2,y-4,2,5)}
  }else if(i===6){
    fade(c,0,62,'#8fa9bd','#b4c4c8');fade(c,62,112,'#3b8696','#4b979d','#77afa8');fade(c,112,288,'#c99a72','#b67d58','#a06b4b');dune(c,r,112,288,240,['#dfb68d','#8a5a40','#754a35','#c98f66','#6f6148']);for(let j=0;j<150;j++){c.fillStyle='#5c4936';c.fillRect(r()*512,118+150*r()*r(),1.6+3*r(),1+r())}
    const wall=(pts,w)=>{c.strokeStyle='#e0b991';c.lineWidth=w;path(c,pts,false);c.stroke();c.strokeStyle='rgba(74,46,34,.6)';c.lineWidth=w*.4;path(c,pts.map(([x,y])=>[x,y+w*.7]),false);c.stroke()};wall([[146,186],[128,160],[172,138],[300,134],[318,150],[262,184],[146,186]],3.6);for(let j=0;j<44;j++){c.fillStyle=j%2?'#dcb288':'#87583f';c.fillRect(160+116*r(),144+34*r(),5+8*r(),1.8)}
  }else if(i===7){
    fade(c,0,66,'#8ba6bb','#b9c6cb');fade(c,66,84,'#2f7884','#3a8a90');fade(c,84,288,'#37938d','#1d7772','#115d5c','#0c4b4d');c.fillStyle='#ead9bb';soft(c,[[-10,78],[180,74],[520,80],[520,96],[380,106],[300,150],[262,214],[236,150],[150,112],[-10,98]]);c.fill();c.fillStyle='rgba(142,196,180,.7)';soft(c,[[236,150],[262,236],[300,150],[284,196],[262,226],[246,196]]);c.fill()
    for(let j=0;j<12;j++){const x=118+j*17+8*r(),y=94+9*r();c.fillStyle='#7b6248';shape(c,'#8b6f50',[[x-8,y],[x,y-7],[x+8,y]]);c.fillRect(x-.7,y,1.4,8)}for(let j=0;j<60;j++)tree(c,r()*140,80+8*r(),2,r);for(let j=0;j<170;j++){const y=112+176*r(),x=r()*512;c.strokeStyle='rgba(18,84,82,.35)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+(x<262?20:-20)*r(),y+14*r());c.stroke()}
  }else if(i===8){
    fade(c,0,40,'#a9b6bd','#c6c5bc');fade(c,40,288,'#a18f7d','#b69a80','#c7a68a');c.fillStyle='#4e93a4';soft(c,[[-10,58],[210,52],[520,50],[520,86],[330,104],[270,128],[236,190],[170,224],[60,300],[-10,300],[-10,240],[120,190],[196,140],[170,96],[-10,86]]);c.fill();c.fillStyle='#26424f';soft(c,[[-10,250],[110,204],[196,164],[220,186],[130,240],[60,300],[-10,300]]);c.fill()
    for(let j=0;j<34;j++){c.strokeStyle=['rgba(104,68,52,.5)','rgba(234,210,184,.5)','rgba(76,60,54,.4)'][j%3];c.lineWidth=2+6*r();const y=118+j*6;soft(c,[[250+20*r(),y+20],[330,y-16+22*r()],[430,y+20*r()],[530,y+28*r()-6]],false);c.stroke();soft(c,[[-10,110+j*3],[80,104+j*2.6],[170,112+j*1.6]],false);if(j<16)c.stroke()}
  }else if(i===9){
    fade(c,0,92,'#8f8b86','#b7a78f','#cdb28d');shape(c,'#a88258',[[120,92],[170,80],[260,76],[330,82],[360,74],[512,82],[512,102],[120,100]]);fade(c,96,288,'#c39a68','#b98c58','#a87a49');dune(c,r,98,288,220,['#dcb581','#8d6339','#a17646','#e2c08f']);for(let j=0;j<60;j++){c.fillStyle='#76563a';c.fillRect(r()*512,112+60*r(),2+3*r(),1.3)}
    shape(c,'#5a3423',[[90,60],[107,60],[109,116],[94,116]]);shape(c,'#4a281b',[[440,20],[502,12],[486,246],[430,238]]);shape(c,'#70402a',[[440,20],[448,19],[438,239],[430,238]]);shape(c,'rgba(60,46,48,.62)',[[430,238],[486,246],[330,196],[252,176]]);shape(c,'rgba(60,46,48,.5)',[[94,116],[109,116],[44,110]])
  }else if(i===10){
    fade(c,0,150,'#b7a998','#d0b79b','#d9b48d');dune(c,r,120,160,20,['#c69b72']);const rock=(pts,a)=>{shape(c,'#a5673f',pts);c.save();path(c,pts);c.clip();for(let j=0;j<a;j++){c.fillStyle=['rgba(205,140,92,.4)','rgba(92,50,32,.36)','rgba(228,170,118,.34)'][j%3];const x=r()*512,y=20+268*r();c.fillRect(x,y,4+22*r(),2+5*r());c.fillRect(x,y,1.6,8+22*r())}c.restore()}
    fade(c,150,288,'#c08a5f','#a86f49','#8c5939');rock([[44,150],[60,120],[84,108],[150,110],[166,140],[204,200],[180,240],[20,232],[0,190]],320);rock([[206,134],[216,122],[238,122],[246,140]],20);rock([[318,300],[322,170],[350,110],[372,60],[420,34],[470,12],[520,0],[520,300]],620);rock([[0,232],[120,214],[230,232],[330,220],[340,300],[0,300]],300)
    const acacia=(x,y,s)=>{c.strokeStyle='#4b3526';c.lineWidth=1.8*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+2*s,y-18*s);c.lineTo(x-16*s,y-30*s);c.moveTo(x+2*s,y-18*s);c.lineTo(x+20*s,y-31*s);c.stroke();c.fillStyle='#5f5a3a';soft(c,[[x-34*s,y-30*s],[x-10*s,y-41*s],[x+22*s,y-40*s],[x+36*s,y-31*s],[x+8*s,y-28*s]]);c.fill()};acacia(114,110,1);acacia(226,123,.5);for(let j=0;j<16;j++)tree(c,r()*300,160+90*r(),4+4*r(),r)
  }else{
    fade(c,0,34,'#8e979e','#b3a896');fade(c,34,288,'#a8825c','#b17d4e','#a86f41','#9b6338');dune(c,r,36,288,320,['#c99b6a','#7c4f30','#d3a878','#8e5c37','#5f3f2a']);for(let j=0;j<240;j++){c.fillStyle='#573a28';c.fillRect(r()*512,40+110*r(),1.4+2*r(),1)}
    for(const [x,y,w] of [[120,136,30],[168,128,34],[222,124,40],[286,120,46],[350,114,38]]){shape(c,'#5d4a3c',[[x,y],[x+w,y-4],[x+w,y+3],[x,y+8]]);shape(c,'#8d7762',[[x,y],[x+w,y-4],[x+w-3,y-6],[x+3,y-2]])}for(let j=0;j<120;j++){const x=130+350*r(),y=158+34*r()+.02*(x-300);c.fillStyle=j%2?'#5f3c26':'#d49f6b';c.fillRect(x,y,5+15*r(),2+4*r())}
  }
}
function film(c){
  // 三段の横長画面。上は蜃気楼の浜、中は沖の海、下は砂州の空撮を思わせる静止した色面。
  const r=dice(4096);let g=c.createLinearGradient(0,0,0,188);[[0,'#dfe3e6'],[.42,'#cfc8c4'],[.66,'#a88c84'],[.82,'#6d5f78'],[.92,'#1d4fae'],[1,'#1f86d8']].forEach(q=>g.addColorStop(...q));c.fillStyle=g;c.fillRect(0,0,1024,190)
  for(let i=0;i<260;i++){c.globalAlpha=.10+.22*r();c.fillStyle=['#ffffff','#8d7f86','#c9a797','#5d5670'][i%4];const y=176*r();c.fillRect(1024*r()-60,y,60+260*r(),1+2.4*r())}c.globalAlpha=1
  g=c.createLinearGradient(0,192,0,382);[[0,'#2b9fc4'],[.45,'#1784bd'],[.8,'#0e63a8'],[1,'#5b3a36']].forEach(q=>g.addColorStop(...q));c.fillStyle=g;c.fillRect(0,192,1024,192)
  for(let i=0;i<620;i++){c.globalAlpha=.12+.2*r();c.fillStyle=i%2?'#7fe0ea':'#0a4b92';const y=194+168*r();c.fillRect(1024*r(),y,8+40*r(),1.1)}c.globalAlpha=1;c.fillStyle='#4c3a3e';soft(c,[[-10,356],[260,340],[520,352],[760,364],[1040,372],[1040,392],[-10,392]]);c.fill();c.strokeStyle='#8fe3f0';c.lineWidth=2;for(let i=0;i<5;i++){soft(c,[[60+i*120,372-3*i],[360+i*90,352+i*3],[760+i*50,362+i*2]],false);c.stroke()}
  c.fillStyle='#2ec1dd';c.fillRect(0,384,1024,192);const sand=(pts,col)=>{c.fillStyle=col;soft(c,pts);c.fill()};sand([[180,470],[330,404],[640,392],[1040,396],[1040,560],[760,566],[430,552],[250,520]],'#f0e6da');sand([[420,470],[560,428],[720,440],[860,424],[960,470],[820,500],[620,506]],'#d08a50');sand([[520,472],[640,452],[760,470],[680,490]],'#f6efe4');sand([[-10,540],[160,556],[420,588],[-10,588]],'#7de0ea');sand([[760,556],[900,520],[1040,512],[1040,588],[800,588]],'#3cc6dd')
  for(let i=0;i<70;i++){c.globalAlpha=.16+.2*r();c.strokeStyle=['#fffaf2','#a55f35','#61d3e2'][i%3];c.lineWidth=1+3*r();const y=404+150*r();soft(c,[[220+500*r(),y],[400+380*r(),y-12+24*r()],[640+380*r(),y+16*r()]],false);c.stroke()}c.globalAlpha=1
}
function memory(c,i){
  // 衣装の両脇に並ぶ発光写真。浜・船・漁の構図だけを面で描く。
  const r=dice(i+300);c.fillStyle='#d5dedd';c.fillRect(0,0,256,144);let g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,'#cfe0e2');g.addColorStop(.45,'#e4e7df');g.addColorStop(1,'#c9bea7');c.fillStyle=g;c.fillRect(0,0,256,144)
  const boat=(x,y,s)=>{c.fillStyle='#4a3a30';soft(c,[[x-30*s,y-8*s],[x-20*s,y+5*s],[x+18*s,y+5*s],[x+32*s,y-12*s],[x+18*s,y-4*s],[x-18*s,y-3*s]]);c.fill();c.fillRect(x-2*s,y-36*s,2*s,34*s)}
  const k=i%8
  if(i<8){
    if(k===0){for(let j=0;j<150;j++){c.fillStyle=j%2?'#c7b18f':'#8f7e6a';c.fillRect(40+210*r(),10+130*r(),3+5*r(),2+3*r())}shape(c,'#a9cdd0',[[0,0],[70,0],[40,70],[60,144],[0,144]])}
    else if(k===1){shape(c,'#86b4b6',[[0,56],[256,50],[256,74],[90,96],[0,86]]);for(let j=0;j<34;j++){c.fillStyle=j%2?'#c7ad8a':'#a68a6a';c.fillRect(20+230*r(),46+7*r(),9,6)}}
    else if(k===2||k===3){shape(c,'#9fc3c3',[[0,54],[256,54],[256,70],[0,74]]);boat(70,86,1.1);boat(150,78,.8);if(k===3)shape(c,'#a38163',[[200,20],[256,14],[256,144],[208,120]])}
    else if(k===4){for(let j=0;j<7;j++){c.fillStyle='#2e2a2b';c.beginPath();c.ellipse(150+13*j,88+3*r(),4,12,0,0,TAU);c.fill()}boat(60,72,.6)}
    else if(k===5){shape(c,'#b89f7c',[[60,40],[256,30],[256,92],[60,88]]);c.fillStyle='#5a4a3c';c.fillRect(110,56,14,32);c.fillRect(180,52,16,36);for(let j=0;j<5;j++){c.fillStyle='#2e2a2b';c.beginPath();c.ellipse(66+12*j,100,4,12,0,0,TAU);c.fill()}}
    else{boat(120,90,1.4);boat(210,70,.6)}
  }else{
    g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,'#5e8c86');g.addColorStop(1,'#1f5a58');c.fillStyle=g;c.fillRect(0,0,256,144);for(let j=0;j<60;j++){c.fillStyle='rgba(214,236,228,.25)';c.fillRect(256*r(),144*r(),12+18*r(),1.6)}
    if(k===0){c.fillStyle='#7b4c37';soft(c,[[100,144],[86,84],[104,52],[128,30],[152,52],[170,84],[158,144]]);c.fill();c.strokeStyle='#e7dcc0';c.lineWidth=5;c.beginPath();c.ellipse(138,112,38,17,0,0,TAU);c.stroke()}
    else if(k===1){c.fillStyle='#6f4030';soft(c,[[-10,20],[70,34],[96,96],[60,120],[-10,110]]);c.fill();c.strokeStyle='#dfd1ae';c.lineWidth=2;for(let j=0;j<6;j++){c.beginPath();c.moveTo(70,40+j*5);c.lineTo(230,54+j*9);c.stroke()}for(let j=0;j<7;j++){c.fillStyle='#4a2d23';c.beginPath();c.arc(130+18*j,84+16*r(),4.6,0,TAU);c.fill()}}
    else if(k===2){c.strokeStyle='#e9ddc0';c.lineWidth=3;for(let j=0;j<5;j++){c.beginPath();c.moveTo(20+30*j,0);c.lineTo(110+16*j,144);c.stroke()}c.fillStyle='#8c5a42';c.beginPath();c.ellipse(120,76,26,13,.6,0,TAU);c.fill()}
    else if(k===3){c.fillStyle='#d9e0de';c.fillRect(0,0,256,60);boat(130,112,2);for(let j=0;j<13;j++){c.fillStyle=j%3?'#eef0ea':'#5c4a42';c.beginPath();c.ellipse(76+9*j,78,4,11,0,0,TAU);c.fill()}}
    else if(k===4){c.fillStyle='#5c4538';c.fillRect(0,86,256,58);c.strokeStyle='#e4d8bd';c.lineWidth=2.4;for(let j=0;j<8;j++){c.beginPath();c.moveTo(30+26*j,0);c.lineTo(130,100);c.stroke()}}
    else{c.fillStyle='#9c9d97';c.fillRect(0,0,256,144);c.fillStyle='#4b4c4a';soft(c,[[80,144],[70,80],[110,50],[150,84],[170,144]]);c.fill();c.fillStyle='#d8d8d0';c.beginPath();c.arc(110,42,16,0,TAU);c.fill()}
  }
}
