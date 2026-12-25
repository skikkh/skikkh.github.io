// S15 オマーン館。会期中の写真で読めた文字と、刻線ガラスの図柄を描き起こす。
// 読めなかった言葉は作らない。未収録の箇所は 調査/返却/親への報告.md に残す。
export const board=2048
// [x, y, 幅, 高さ]
export const print={
 moon:[0,0,1700,96],well:[0,104,1120,300],kindness:[1130,104,900,130],
 rain:[1130,240,760,130],sieve:[0,424,1000,330],fear:[1130,376,700,130],
 water:[0,760,520,620],land:[530,760,420,560],human:[960,760,420,190],
 links:[1400,760,640,300],exit:[960,960,300,150],
 cinema:[0,1390,2048,650]
}
const sans='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
const arabic='"Geeza Pro","Noto Naskh Arabic","Segoe UI",Arial,sans-serif'
export function lettering(scale=1){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=board*scale
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 c.fillStyle='#fff'
 function text(t,x,y,w,size,align='left',font=sans,weight='600'){
  c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='alphabetic'
  c.fillText(t,x,y,w)
 }
 // 西壁。写真は「濁りなき 心の水にすむ月は」以降が斜めで、道元の歌と字形を照合した。
 text('濁りなき 心の水にすむ月は 波もくだけて 光とぞなる',8,72,1684,68)
 // 西壁。正面と斜めの写真で全文を確認。
 text('في كلِّ أرضٍ بئرٌ تحلمُ بالحديقة',1108,238,1096,150,'right',arabic,'700')
 // 上の行は板の左上を原点とする。区画の上端 104 から字の下がりまでを含む。
 text('“There is a well that dreams of the garden in every land.”',12,326,700,27,'left',sans,'500')
 text('Zahir Al Ghafri, Omani Poet',12,360,420,27,'left',sans,'500')
 text('عنوان مجموعة شعرية',1108,328,330,27,'right',arabic,'500')
 text('زاهر الغافري، شاعر عماني (1956 - 2024)',1108,362,420,27,'right',arabic,'500')
 text('情けは人の為ならず',1138,204,884,92)
 text('雨垂れ石を穿つ',1138,340,744,98)
 // 東壁。右端が写真の外で、先頭の語は縦画の端しか見えない。読めた二語だけを、写真の位置のまま置く。
 text('تتغطّى بمنخل',838,600,820,176,'right',arabic,'700')
 text('The truth is like the sky: it cannot be hidden.',14,702,760,31,'left',sans,'500')
 text('Omani Proverb',14,742,260,31,'left',sans,'500')
 text('おそろしからず',1138,476,684,92)
 // 上映の導入場面の三語。
 text('الماء',260,930,480,190,'center',arabic,'700')
 text('水',260,1130,220,190,'center')
 text('Water',260,1318,430,168,'center')
 text('الأرض',740,910,380,150,'center',arabic,'700')
 text('大地',740,1080,360,150,'center')
 text('Land',740,1250,300,140,'center')
 text('الإنسان',1170,890,390,130,'center',arabic,'700')
 // ひろがる絆の小室。戸口の右の三行。
 text('عُمان: روابط ممتدة',1410,838,600,72,'left',arabic,'600')
 text('オマーン : ひろがる絆',1410,934,610,60,'left',sans,'500')
 text('Oman: Extended Links',1410,1024,600,58,'left',sans,'500')
 // 避難口の図記号。人と戸口。
 c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff'
 const line=(w,...p)=>{c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 c.fillRect(1120,972,96,126)
 c.beginPath();c.arc(1050,992,13,0,7);c.fill()
 line(20,[1046,1014],[1030,1050])
 line(12,[1044,1016],[1076,1034],[1094,1022]);line(12,[1040,1016],[1012,1024],[1000,1044])
 line(13,[1032,1050],[1062,1068],[1058,1094]);line(13,[1028,1050],[1016,1078],[988,1082])
 return canvas
}
// 刻線ガラス。南端（鏡の際）を0とし、北へ14列。1列256、下段478・上段432。
export const etch={columns:14,width:3584,height:910,split:432}
export function etching(scale=1){
 const canvas=document.createElement('canvas')
 canvas.width=etch.width*scale;canvas.height=etch.height*scale
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 c.fillStyle='#000';c.fillRect(0,0,etch.width,etch.height)
 c.lineCap='round';c.lineJoin='round'
 let seed=1517
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const tau=Math.PI*2
 // 列内の比率から画布の座標へ。東向きの視線では北が左。
 const X=(k,a)=>(etch.columns-1-k+a)*256,U=b=>b*etch.split,L=b=>etch.split+b*(etch.height-etch.split)
 const ink=a=>`rgba(255,255,255,${a})`
 function stroke(w,a,dash=[]){c.lineWidth=w;c.strokeStyle=ink(a);c.setLineDash(dash);c.stroke();c.setLineDash([])}
 function path(p,w=1.6,a=.8,dash){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));stroke(w,a,dash)}
 function dot(x,y,s=1.3,a=.8){c.fillStyle=ink(a);c.beginPath();c.arc(x,y,s,0,tau);c.fill()}
 function ring(x,y,s,w=1.5,a=.7,dash){c.beginPath();c.arc(x,y,s,0,tau);stroke(w,a,dash)}
 function rings(x,y,s,n){for(let i=1;i<=n;i++)ring(x,y,s*i/n,2.2,.72,[.1,4.6]);dot(x,y,2.4,.9)}
 // 羽毛状の毛を外へ立てた渦。腕は帯になり、毛と点の列が重なる。
 function spiral(x,y,s,turn,dir=1,a0=0){
  const N=Math.round(turn*132)
  for(let i=0;i<N;i++){
   const t=(i+r()*.6)/N,a=a0+dir*t*turn*tau,q=s*(.05+.95*Math.pow(t,.86)),h=s*(.055+.125*t)
   for(let j=0;j<2;j++){
    const w=q-h*(.1+.62*j)+h*.2*r(),b=a+dir*(.62+.35*r()),u=x+w*Math.cos(a),v=y+w*Math.sin(a),l=h*(.55+.5*r())
    path([[u,v],[u+l*Math.cos(b),v+l*Math.sin(b)]],1.15,(.34+.5*r())*(j?.72:1))
   }
   if(i%2)dot(x+(q+h*.72)*Math.cos(a),y+(q+h*.72)*Math.sin(a),1.15+.6*r(),.75)
  }
  for(const z of [0,-.055,-.11]){const p=[];for(let i=0;i<=90;i++){const t=i/90,a=a0+dir*t*turn*tau,q=s*(.05+.95*Math.pow(t,.86))+s*z*t;p.push([x+q*Math.cos(a),y+q*Math.sin(a)])}path(p,1.7,.72,[.1,3.7])}
 }
 // くらげ形の体。上は筋のある丸い笠、下は細い点の列が垂れる。
 function jelly(x,y,s,tail=1){
  for(let i=-7;i<=7;i++){
   const t=i/7,p=[];for(let j=0;j<=10;j++){const v=j/10;p.push([x+s*t*Math.sin(Math.PI*(.12+.40*v)),y-s*.82*Math.cos(Math.PI*.5*v)*Math.sqrt(Math.max(0,1-t*t*.55))])}
   path(p,1.9,.74,[.1,3.2])
   path([[x+s*t*.98,y],[x+s*t*(.9+.08*r()),y+s*tail*(.75+.5*r())]],1.5,.58,[.1,3.9])
  }
  for(let i=0;i<120;i++)dot(x+s*(r()*2-1)*.92,y+s*(r()*1.5-.72),1.1,.5)
 }
 // 筋の入った球と、棘のある外周。
 function shell(x,y,s,flat=1){
  for(let i=-5;i<=5;i++){
   const p=[];for(let j=0;j<=14;j++){const v=-1+j/7,h=Math.sqrt(Math.max(0,1-v*v));p.push([x+s*h*i/5.4,y+s*v*flat])}
   path(p,2,.66,[.1,4])
  }
  for(let i=0;i<150;i++){const a=r()*tau,q=s*Math.sqrt(r());dot(x+q*Math.cos(a),y+q*Math.sin(a)*flat,1.2,.45)}
 }
 function burst(x,y,s,n=22){
  for(let i=0;i<n;i++){
   const a=i*tau/n+r()*.1,h=s*(.68+.32*r())
   path([[x+s*.12*Math.cos(a),y+s*.12*Math.sin(a)],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.4,.66)
   for(const g of [.45,.65,.84])for(const z of [-.34,.34])path([[x+h*g*Math.cos(a),y+h*g*Math.sin(a)],[x+h*(g+.17)*Math.cos(a+z*.55),y+h*(g+.17)*Math.sin(a+z*.55)]],1,.55)
  }
  rings(x,y,s*.18,2)
 }
 function flower(x,y,s){
  for(let k=0;k<3;k++)for(let i=0;i<12;i++){
   const a=(i+.5*(k%2))*tau/12,q=s*(.36+.27*k),w=s*.12
   c.beginPath();c.arc(x+q*Math.cos(a),y+q*Math.sin(a),w,0,tau);stroke(1.5,.72)
  }
  rings(x,y,s*.23,3)
 }
 function frond(x,y,len,a,n=11){
  const p=[]
  for(let i=0;i<=n;i++){
   const t=i/n,b=a+.22*Math.sin(t*2.4),u=x+len*t*Math.cos(b),v=y+len*t*Math.sin(b),h=len*.25*Math.sin(Math.PI*(.16+.8*t));p.push([u,v])
   if(i)for(const z of [-1,1]){
    const g=b+z*.82,X1=u+h*Math.cos(g),Y1=v+h*Math.sin(g)
    c.beginPath();c.moveTo(u,v)
    c.quadraticCurveTo(u+h*.62*Math.cos(g-z*.42),v+h*.62*Math.sin(g-z*.42),X1,Y1)
    c.quadraticCurveTo(u+h*.62*Math.cos(g+z*.42),v+h*.62*Math.sin(g+z*.42),u,v);stroke(1.3,.72)
   }
  }
  path(p,1.7,.8)
 }
 function starStem(x,y,h){
  path([[x,y],[x+h*.1,y-h]],1.1,.5)
  for(let i=1;i<6;i++){const u=x+h*.1*i/5,v=y-h*i/5;for(let j=0;j<8;j++){const a=j*tau/8;path([[u,v],[u+h*.085*Math.cos(a),v+h*.085*Math.sin(a)]],1.2,.74)}}
 }
 function wing(x,y,s,a){for(let i=0;i<150;i++){const t=r(),b=a+(t-.5)*1.0,h=s*(.35+.65*Math.sin(t*Math.PI))*(.55+.5*r()),g=.25+.7*r(),z=b+.5*(r()-.5);path([[x+h*g*Math.cos(b),y+h*g*Math.sin(b)],[x+(h*g+7+9*r())*Math.cos(z),y+(h*g+7+9*r())*Math.sin(z)]],1,.22+.4*r(),r()<.5?[.1,3]:[])}}
 function streaks(k,y0,y1,a,n,len=17){for(let i=0;i<n;i++){const x=X(k,r()),y=y0+(y1-y0)*r(),h=len*(.4+r());path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.6,.3+.5*r(),[.1,4])}}
 function dome(k,a0,a1,b,h){for(let j=0;j<16;j++){const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push([X(k,a0+(a1-a0)*t),U(1)-(U(1)-U(b))*Math.sin(Math.PI*t)*(1-j/16)*h])}path(p,1.5,.36,[.1,4.4])}}
 // 全面の細かい点。写真では余白にも途切れず続く。
 for(let i=0;i<17000;i++)dot(r()*etch.width,r()*etch.height,.5+r()*1.15,.14+r()*.5)
 for(let i=0;i<9500;i++){
  const x=r()*etch.width,y=r()*etch.height,a=.9*Math.sin(x*.0061+1.3*Math.sin(y*.011))+.8*Math.cos(y*.0083-x*.0021)-.35,w=.5+.5*Math.sin(x*.0127+2.2*Math.sin(y*.0093))
  if(r()>.25+.75*w)continue
  const h=4+13*r();path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],.9+.7*r(),.16+.42*r()*w,r()<.5?[.1,3.6]:undefined)
 }
 // 0列 鏡に半面が映り、向かい合う二つの渦になる。
 spiral(X(0,.74),U(.36),134,3.1,1,.4);jelly(X(0,1),U(.52),36,1.5);spiral(X(0,.58),U(.78),96,2.7,-1,2);jelly(X(0,.24),U(.93),40,.4)
 for(let j=0;j<5;j++)ring(X(0,1),L(.03),34+j*15,2,.62,[.1,4.4])
 burst(X(0,.39),L(.28),70,30);burst(X(0,.39),L(.28),46,19)
 for(const [a,b,s]of [[.31,.51,58],[.85,.5,60],[.2,.76,58],[.57,.68,62],[.92,.80,56],[.22,.95,54],[.62,.96,58]])rings(X(0,a),L(b),s,9)
 // 1列 笠を抱く渦、毛の翼、三つの放射花。
 spiral(X(1,.8),U(.2),84,2.8,1,2.6);jelly(X(1,.55),U(.36),46,.75)
 for(let i=0;i<150;i++){const a=-.5+i*.0262,q=84+9*r();path([[X(1,.54)+q*Math.cos(a),U(.36)+q*Math.sin(a)],[X(1,.54)+(q+19)*Math.cos(a+.26),U(.36)+(q+19)*Math.sin(a+.26)]],1.2,.4+.45*r())}
 for(let i=0;i<64;i++){const t=i/63,x=X(1,.03)+74*t,y=U(.33)-96*t;for(const z of [-1,1])path([[x,y],[x+z*(8+15*Math.sin(t*3))-6,y-16-6*r()]],1.1,.55)}
 wing(X(1,.42),U(.85),104,-2.72);wing(X(1,.48),U(.85),118,-.52)
 dome(1,.02,.98,.86,1)
 for(const [a,b,s]of [[.56,.1,66],[.3,.31,70],[.86,.31,66]]){burst(X(1,a),L(b),s,28);burst(X(1,a),L(b),s*.62,17)}
 for(const a of [.2,.55,.88])rings(X(1,a),L(.92),50,8)
 // 2～5列 マッコウクジラ。右が頭、左が尾。
 const smooth=t=>t*t*(3-2*t),wx=t=>X(5,.42)+t*(X(2,.46)-X(5,.42)),mid=t=>U(.67-.20*smooth(Math.min(1,t*1.3)))
 const half=t=>U(.022+.135*Math.pow(Math.sin(Math.min(1,t*1.22)*Math.PI/2),1.5)),at=(t,q)=>[wx(t),mid(t)+q*half(t)]
 const run=(q,a=0,b=1)=>Array.from({length:49},(_,i)=>at(a+(b-a)*i/48,q))
 path(run(-1,0,.985),2.4,.95);path(run(1,0,.80),1.5,.6)
 const [hx,hy]=at(1,0),hh=half(1)
 c.beginPath();c.moveTo(...at(.985,-1));c.quadraticCurveTo(hx+15,hy-hh,hx+17,hy-hh*.5);c.quadraticCurveTo(hx+19,hy+hh*.45,hx+4,hy+hh*.74);c.quadraticCurveTo(hx-20,hy+hh*.86,...at(.80,.80));stroke(2.4,.95)
 // 背の網目。頭へ寄るほど大きく、腹側へ薄れる。
 for(let j=0;j<11;j++)for(let i=0;i<74;i++){
  const t=.03+.90*(i+.5*(j%2))/74+.004*r(),q=-.94+j*.115,[x,y]=at(t,q),w=4.4+3.2*t
  c.beginPath();for(let m=0;m<=6;m++){const a=m*tau/6+.4;m?c.lineTo(x+w*Math.cos(a),y+w*.62*Math.sin(a)):c.moveTo(x+w*Math.cos(a),y+w*.62*Math.sin(a))}stroke(1.15,.86-.062*j)
 }
 for(let j=0;j<7;j++)path(run(.28+.11*j,.06,.78),1,.42,[.1,4.5])
 for(let i=0;i<34;i++){const t=.86+.13*r(),q=-.7+1.2*r(),a=r()*3;const [x,y]=at(t,q);path([[x,y],[x+24*Math.cos(a),y+15*Math.sin(a)]],1.1,.6)}
 // 下顎、目、胸びれ。
 path([at(.985,.93),at(.90,1.06),at(.80,1.0),at(.72,.86)],3.2,.96);path([at(.97,1.03),at(.88,1.16),at(.79,1.08)],1.8,.8)
 {const [x,y]=at(.715,.52);ring(x,y,5,2,.95);dot(x,y,2,1);path([[x-9,y-6],[x,y-9],[x+9,y-5]],1.3,.8)}
 for(const [a,z]of [[.56,1],[.63,.75]]){const [x,y]=at(a,.9);for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+j*4,y);c.quadraticCurveTo(x-22*z+j*4,y+26*z,x-62*z+j*7,y+48*z);stroke(1.6,.86-.1*j)}c.beginPath();c.moveTo(x-62*z,y+48*z);c.quadraticCurveTo(x-20*z,y+52*z,x+18,y+4);stroke(1.6,.8)}
 // 尾びれ。二枚に開く。
 for(const [ex,ey]of [[-.42,.60],[-.26,.94]])for(let j=0;j<9;j++){const [x,y]=at(0,-1+j*.25);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X(5,.14),U(.70)+j*1.5,X(5,ex+.45)-18+j*3.4,U(ey)+j*3.1);stroke(1.35,.82-.04*j)}
 for(let i=0;i<54;i++){const k=3+2*r();ring(X(Math.floor(k),r()),U(.02+.2*r()),5+13*r(),1.5,.62)}
  // 頭の先から扇形に開く光条。上ほど急で、下は水平に近い。
 for(let i=0;i<760;i++){
  const x=X(2,.02+.96*r()),y=U(.02+.93*r()),a=Math.atan2(y-U(.60),x-X(2,-.55)),h=10+34*r()*r();if(x<X(2,.46)&&Math.abs(y-U(.47))<62)continue
  path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.2+.9*r(),.3+.55*r(),r()<.6?[.1,3.8]:[])
 }
 streaks(3,U(.62),U(.97),-.5,150,20);streaks(4,U(.6),U(.98),-.6,120)
 for(let i=0;i<6;i++)path([[X(4,.32)+i*5,U(.95)-i*6],[X(4,.46)+i*4,U(.78)-i*3]],2.4,.7)
 // 2列下段 枝葉と星形の花、点の弧。
 frond(X(2,.06),L(.12),150,-.32,9);frond(X(2,.52),L(.04),84,.24,7)
 for(const [a,b,h]of [[.12,.62,92],[.3,.52,86],[.55,.6,104],[.76,.55,88],[.92,.66,82]])starStem(X(2,a),L(b),h)
 for(const [a,b]of [[.18,.8],[.5,.76],[.82,.84]])flower(X(2,a),L(b),39)
 for(let j=0;j<7;j++){const p=[];for(let i=0;i<=30;i++)p.push([X(2,i/30),L(.99)-26*j*.55-44*Math.sin(Math.PI*i/30)]);path(p,2.6,.7,[.1,6.4])}
 for(let i=0;i<34;i++)starStem(X(2,.04+.92*r()),L(.24+.42*r()),34+26*r())
 for(let j=0;j<2;j++)for(let i=0;i<=15;i++){
  const t=i/15,x=X(2,0)+t*430,y=L(.86-.2*Math.sin(t*2.1))+j*34;dot(x,y,4.6-j,.9)
  if(i)path([[x-28,L(.86-.2*Math.sin((i-1)/15*2.1))+j*34],[x-14,y+7],[x,y]],1.6,.75);if(!j)for(const z of [-1,1])path([[x,y],[x+z*8,y-13]],1.4,.75)
 }
 for(let j=0;j<8;j++)for(let i=0;i<34;i++){const x=X(2,(i+.5*(j%2))/34),y=L(.99)-j*9;if(y>L(.86-.2*Math.sin((x-X(2,0))/430*2.1))+44)dot(x,y,1.7,.75)}
 // 3列下段 正面を向くオリックス。長い二本の角。
 const ox=X(3,.55),oy=L(.42)
 for(const z of [-1,1]){
  for(let j=0;j<3;j++)path([[ox+z*(9+j*2.4),oy-29],[ox+z*(17+j*2),oy-88],[ox+z*(32+j*1.6),oy-176]],1.7,.92)
  for(let j=0;j<11;j++)path([[ox+z*(9+j*.9),oy-33-j*6],[ox+z*(16+j*.9),oy-36-j*6]],1.4,.8)
  c.beginPath();c.moveTo(ox+z*17,oy-19);c.quadraticCurveTo(ox+z*44,oy-43,ox+z*58,oy-27);c.quadraticCurveTo(ox+z*40,oy-9,ox+z*17,oy-10);stroke(2,.9)
  path([[ox+z*19,oy-24],[ox+z*17,oy+8],[ox+z*9,oy+49],[ox,oy+56]],2,.92);path([[ox+z*16,oy-2],[ox+z*9,oy+3]],3,.95)
  path([[ox+z*9,oy+41],[ox+z*3,oy+45]],2.4,.95)
 }
 for(let i=0;i<9;i++){const q=-1+i/4;path([[ox+q*15,oy-24],[ox+q*13,oy+4],[ox+q*7,oy+40]],1,.55,[4,3])}
 for(let i=0;i<13;i++){const q=i/12;path([[ox-12+24*q,oy-30+5*Math.sin(q*9)],[ox-9+18*q,oy-14]],1.5,.8)}
 // 斜め左へ続く胴。毛の線を首から背、前脚へ流す。
 for(let i=0;i<30;i++){
  const t=i/29;c.beginPath();c.moveTo(ox-17+8*t,oy-4+50*t);c.quadraticCurveTo(ox-44+20*t,oy+22+42*t,ox-78+46*t,oy+34+46*t)
  c.quadraticCurveTo(ox-104+62*t,oy+62+40*t,ox-92+66*t,oy+118+20*r());stroke(1.15,.42+.36*r(),i%3?[]:[.1,3.4])
 }
 for(let i=0;i<13;i++)path([[ox+9-i*.6,oy+44+i*5],[ox+16-i*.9,oy+82+i*5],[ox+10-i*2,oy+118+i*2]],1.15,.5)
 frond(X(3,.14),L(.78),160,-1.42,12)
 for(let j=0;j<5;j++)for(let i=0;i<17;i++)ring(X(3,(i+.5*(j%2))/17),L(.8)+j*15+7*Math.sin(i*.6),5.2,1.7,.7)
 // 4列下段 輪花、櫛形の灯、蜂の巣状の粒。
 rings(X(4,.2),L(.24),39,6);flower(X(4,.2),L(.24),46)
 for(let i=0;i<6;i++){const y=L(.12+.075*i);path([[X(4,.55),y],[X(4,.78),y-5]],6,.6);dot(X(4,.8),y-5,5,.94)}
 for(let j=0;j<9;j++)for(let i=0;i<8;i++)ring(X(4,.24+.5*((i+.5*(j%2))/8)),L(.54)+j*17,6.4,1.8,.66)
 for(let i=0;i<9;i++)path([[X(4,.32),L(.99)],[X(4,.32)+(i-4)*12,L(.88)],[X(4,.32)+(i-4)*4,L(.8)]],1.5,.7)
 // 5・6列 重なる輪花。
 for(const [a,b,s]of [[.28,.22,54],[.62,.42,60],[.22,.68,46],[.72,.86,50]])rings(X(6,a),U(b),s,8)
 for(const [a,b,s]of [[.32,.2,48],[.7,.36,43],[.3,.58,50],[.74,.78,46]])flower(X(6,a),L(b),s)
 rings(X(5,.7),U(.13),40,6);flower(X(5,.28),U(.9),44);flower(X(5,.66),L(.32),42);rings(X(5,.26),L(.64),40,6);flower(X(5,.72),L(.86),36)
 for(let i=0;i<46;i++){const x=X(6,0)+r()*512,y=L(r());ring(x,y,3+6*r(),1.3,.55);if(i%3===0)rings(x+18*r(),y+14*r(),8+7*r(),2)}
 for(let i=0;i<70;i++){const x=X(2,r()),y=L(.1+.62*r()),h=6+5*r();for(let j=0;j<6;j++){const a=j*tau/6+i;path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.1,.4+.4*r())}}
 for(let i=0;i<240;i++){const x=X(1,0)+r()*512,y=L(.36+.6*r()),a=-1.1+.5*r(),h=5+9*r();path([[x,y],[x+h*Math.cos(a),y+h*Math.sin(a)]],1.2,.25+.4*r())}
 for(let i=0;i<44;i++){const x=X(4,.02)+r()*250,y=L(.04+.9*r());dot(x,y,2.6,.7)}
 // 8～11列 公式ブログの写真で、光条の下に丸い体が二つ並ぶ区間。
 for(let i=0;i<62;i++){const a=.12+1.5*i/61;path([[X(10,.3),U(-.02)],[X(10,.3)+300*Math.cos(a),U(-.02)+(180+130*r())*Math.sin(a)]],1.1,.4,[2,5])}
 for(const [k,a,b,s]of [[10,.5,.53,62],[9,.18,.36,50]]){
  for(let j=0;j<7;j++){c.beginPath();c.ellipse(X(k,a),U(b),s*(1-j*.07),s*.7*(1-j*.07),-.14,Math.PI*.92,Math.PI*2.06);stroke(1.7,.76,[.1,3.8])}
  path([[X(k,a)-s,U(b)+12],[X(k,a)-s*.2,U(b)+s*.62],[X(k,a)+s*.52,U(b)+s*.5],[X(k,a)+s*1.02,U(b)+8]],1.9,.84)
  path([[X(k,a)+s*.3,U(b)+6],[X(k,a)+s*.7,U(b)+14],[X(k,a)+s*.92,U(b)+3]],2.2,.85)
 }
 for(let j=0;j<9;j++){const p=[];for(let i=0;i<=30;i++){const t=i/30;p.push([X(11,.02+t*.9),U(.3+.42*t*t)-60*Math.sin(Math.PI*t)+j*7])}path(p,1.5,.58,[2,4])}
 for(let j=0;j<46;j++){const p=[];for(let i=0;i<9;i++){const t=(j+i*.4)/46;p.push([X(10,0)+t*690,U(.84)-34*Math.sin(t*5.6)+(j%6)*8-i*1.5])}path(p,2,.66)}
 shell(X(8,.4),U(.42),30,.8);for(const z of [-1,1])path([[X(8,.4)+z*18,U(.42)-20],[X(8,.4)+z*31,U(.42)-42],[X(8,.4)+z*40,U(.42)-68]],3,.8)
 streaks(9,U(.04),U(.96),1.36,250);streaks(8,U(.04),U(.96),.5,250)
 // 筋のある実、破線の流れ、葉の群れ。
 shell(X(10,.86),L(.36),49,1.12);ring(X(10,.86),L(.36),50,2.2,.9)
 for(let j=0;j<8;j++)path([[X(9,.05)+j*13,L(.2+.04*j)],[X(9,.94),L(.36+.06*j)]],2.6,.74,[.1,6.6])
 for(let i=0;i<9;i++)frond(X(8,.56),L(.9),170+20*r(),-2.45+i*.23,8)
 // 7・12・13列は全景写真がなく、点の地のみ。
 return canvas
}
