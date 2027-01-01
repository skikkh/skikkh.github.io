// 待機室、ホールA（①の幕）、一本目の斜め回廊。
import {K,along,builder,mul,mix,place,seeded,sheet,track,write,tint} from './hall-l05-kit.js'
import {F,at,ats,benches,door,front,frontTop,gates,height,lineA,lineB,lobbyDoor,onLine,screenEast,screenWest,cubes,oval,ovalPoint,antechamber,heads} from './hall-l05-plan.js'
import {VEIL} from './hall-l05-veil.js'

const pi=Math.PI
export const navy=[.052,.080,.190],ink=[.014,.016,.021],soot=[.026,.028,.034],steel=[.47,.49,.52],alloy=[.66,.68,.71]
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'

// 館内図。東（出口）を上にした向きで、設計図の線をそのまま縮める。
export function hallMap(x,px,py,k,lit){
 const q=([a,b])=>[px+(b-83)*k,py+(982-a)*k]
 const path=(list,close)=>{x.beginPath();list.forEach((p,i)=>{const [a,b]=q(p);i?x.lineTo(a,b):x.moveTo(a,b)});if(close)x.closePath()}
 const L=(f,y)=>[f(y),y]
 path([[153,32],[982,32],[982,219],[177,219]],true);x.fillStyle='#05080f';x.fill()
 const halls={A:[[154,83],L(lineA[0],83),L(lineA[0],219),[177,219]],B:[L(lineA[1],83),L(lineB[0],83),L(lineB[0],219),L(lineA[1],219)],C:[L(lineB[1],83),[964,83],[964,128],[982,128],[982,219],L(lineB[1],219)]}
 for(const n of lit){path(halls[n],true);x.fillStyle='#1c4f9c';x.fill()}
 x.strokeStyle='#8fd2f2';x.lineWidth=Math.max(1.1,k*2.6);x.lineJoin='round'
 path([[153,32],[982,32],[982,219],[177,219]],true);x.stroke()
 for(const f of [...lineA,...lineB]){path([L(f,83),L(f,219)]);x.stroke()}
 path([[153,83],[964,83],[964,128],[982,128]]);x.stroke()
 x.lineWidth=Math.max(.8,k*1.5)
 for(const l of [[[237,32],[257,82]],[[400,32],[400,82]],[[520,32],[520,82]],[[692,32],[692,82]],[[806,32],[806,82]],[[790,84],[811,126]],[[853,84],[853,122]],[[934,84],[934,117]],[[675,144],[675,210]],[[743,145],[743,210]],[[787,146],[787,210]],[[952,146],[952,218]]]){path(l);x.stroke()}
 for(const c of cubes){path(c,true);x.stroke()}
 path(antechamber,true);x.stroke()
 path(Array.from({length:40},(_,i)=>ovalPoint(i/40*2*pi)),true);x.stroke()
 for(const {b:[a,b],f} of heads){const c=q([a+f[0]*20,b+f[1]*20]);x.beginPath();x.arc(c[0],c[1],13*k,0,2*pi);x.stroke()}
 const curve=(list)=>{x.beginPath();list.forEach((p,i)=>{const a=p[0]/.176+177,b=p[1]/.1741+29.5,[c,d]=q([a,b]);i?x.lineTo(c,d):x.moveTo(c,d)});x.stroke()}
 x.lineWidth=Math.max(1.2,k*2.6);curve(screenWest);curve(screenEast)
 return q
}
const ball=(x,[a,b],r,t)=>{x.beginPath();x.arc(a,b,r,0,2*pi);x.fillStyle='#e59a2c';x.fill();if(t)write(x,t,a,b+r*.38,r*1.15,'#fff',{align:'center'})}
export function exitSign(x,w,h){
 x.fillStyle='#12a05a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(w*.60,h*.14,w*.28,h*.72);x.fillStyle='#12a05a';x.fillRect(w*.63,h*.18,w*.22,h*.68)
 x.strokeStyle='#fff';x.lineWidth=h*.12;x.lineCap='round';const l=(...p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a*w,b*h):x.moveTo(a*w,b*h));x.stroke()}
 l([.42,.40],[.38,.62],[.50,.72],[.46,.88]);l([.38,.62],[.27,.74],[.16,.72]);l([.42,.40],[.55,.50]);l([.42,.40],[.29,.50]);x.beginPath();x.arc(w*.47,h*.24,h*.10,0,2*pi);x.fillStyle='#fff';x.fill()
}

// 壁画。色面を重ね、人物は淡黄の一本線で描く。
function mural(x,w,h,rnd){
 const P=(c,...l)=>{x.beginPath();x.moveTo(l[0][0]*w,l[0][1]*h);for(let i=1;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];x.quadraticCurveTo(a[0]*w,a[1]*h,(a[0]+b[0])/2*w,(a[1]+b[1])/2*h)}x.closePath();x.fillStyle=c;x.fill()}
 x.fillStyle='#2d6c86';x.fillRect(0,0,w,h)
 P('#7d5a48',[.10,.34],[.20,.02],[.27,.02],[.40,.34],[.24,.40]);P('#17405a',[0,.12],[.12,.06],[.34,.20],[.52,.10],[.70,.18],[1,.08],[1,.46],[.5,.5],[0,.44])
 P('#8fb5ae',[.16,.33],[.23,.05],[.33,.30],[.25,.40]);P('#1f3f4c',[0,.30],[.10,.20],[.16,.34],[.10,.48],[0,.50])
 P('#dcd9a0',[0,.20],[.05,.13],[.12,.20],[.06,.30],[0,.31]);P('#e6d89a',[.02,.46],[.08,.40],[.14,.50],[.10,.60],[0,.60]);P('#b9592c',[0,.40],[.06,.36],[.13,.42],[.16,.52],[.04,.48])
 P('#d9dba6',[.68,.12],[.76,.05],[.88,.08],[.97,.18],[.92,.30],[.80,.26],[.72,.30]);P('#12313c',[.82,.05],[.86,.22],[.95,.34],[.99,.28],[.90,.14],[.88,.02]);P('#17485a',[.60,.30],[.66,.02],[.70,.02],[.68,.24],[.76,.34])
 P('#16323b',[0,.56],[.22,.50],[.46,.56],[.60,.50],[.86,.54],[1,.48],[1,.78],[.7,.84],[.4,.76],[0,.82]);P('#5d4f48',[0,.62],[.14,.52],[.30,.62],[.26,.80],[.10,.92],[0,.90])
 P('#c2652f',[.34,.56],[.42,.50],[.52,.56],[.49,.66],[.38,.64]);P('#3f8fc4',[.42,.68],[.50,.62],[.62,.66],[.66,.76],[.56,.82],[.46,.80]);P('#cfe0cf',[.60,.72],[.70,.64],[.80,.74],[.76,.90],[.66,.94])
 P('#6b4636',[0,.86],[.2,.78],[.42,.86],[.56,.94],[.5,1.02],[0,1.02]);P('#a5613a',[.40,.90],[.52,.82],[.66,.92],[.62,1.02],[.42,1.02]);P('#1d4d4b',[.76,.80],[.9,.70],[1,.76],[1,1.02],[.74,1.02])
 for(let i=0;i<30;i++){x.beginPath();x.ellipse((.55+.2*rnd())*w,(.08+.28*rnd())*h,.012*w,.009*h,rnd()*3,0,2*pi);x.fillStyle=['#e07a34','#c8542c','#e9b04a'][i%3];x.fill()}
 x.strokeStyle='#f3e7b4';x.lineWidth=h*.0072;x.lineCap=x.lineJoin='round'
 const C=(ox,oy,s,...runs)=>{for(const l of runs){x.beginPath();l.forEach(([a,b],i)=>{const X=(ox+a*s*h/w)*w,Y=(oy+b*s)*h;if(!i)x.moveTo(X,Y);else{const p=l[i-1];x.quadraticCurveTo((ox+p[0]*s*h/w)*w+(b-p[1])*s*h*.10,(oy+p[1]*s)*h-(a-p[0])*s*h*.10,X,Y)}});x.stroke()}}
 const head=(a,b,r)=>Array.from({length:13},(_,i)=>[a+r*Math.cos(i/12*2*pi),b+r*1.25*Math.sin(i/12*2*pi)])
 // 立つ女神、果実を取る人、寄り添う人々、手前に座る人、犬・猫・鳥。
 C(.225,.34,.30,head(0,-.72,.09),[[-.07,-.60],[-.24,-.54],[-.42,-.30],[-.38,-.62],[-.44,-.70]],[[.07,-.60],[.24,-.54],[.42,-.30],[.40,-.62],[.46,-.70]],[[-.24,-.54],[-.16,-.10],[-.22,.10],[-.16,.62],[-.30,.68]],[[.24,-.54],[.16,-.10],[.22,.10],[.16,.62],[.30,.68]],[[-.20,.06],[0,.14],[.20,.06]],[[0,.14],[.02,.62]],[[-.14,-.80],[0,-.94],[.14,-.80]])
 C(.32,.42,.24,head(0,-.62,.09),[[-.10,-.52],[-.20,-.10],[-.16,.62]],[[.10,-.52],[.20,-.10],[.18,.62]],[[-.16,.62],[.18,.62]])
 C(.585,.40,.40,head(.0,-.52,.10),[[-.10,-.42],[-.24,-.66],[-.06,-.88],[.02,-.92]],[[.10,-.42],[.26,-.66],[.08,-.88],[.0,-.92]],[[-.18,-.36],[-.13,.10],[-.20,.38],[-.10,1.18],[-.18,1.24]],[[.18,-.36],[.13,.10],[.20,.38],[.06,1.18],[.14,1.24]],[[-.20,.20],[0,.28],[.20,.20]],[[0,.34],[-.01,1.1]])
 C(.70,.52,.36,head(.02,-.36,.10),[[-.08,-.28],[-.28,-.10],[-.16,-.46],[.04,-.50],[.24,-.36]],[[-.18,-.10],[-.14,.40],[-.24,1.0],[-.10,1.06]],[[.16,-.20],[.22,.30],[.14,1.0],[.26,1.06]],[[0,.4],[.02,1.0]])
 C(.765,.36,.26,head(-.04,-.52,.10),[[-.14,-.40],[-.24,.02],[-.20,.66]],[[.08,-.42],[.24,-.04],[.20,.66]],[[-.2,-.06],[.04,-.28],[.02,-.42]],[[-.2,.66],[.2,.66]])
 C(.05,.78,.36,head(-.06,-.42,.11),[[-.16,-.28],[-.34,.10],[-.30,.44]],[[.06,-.28],[.24,.06],[.34,.36],[.10,.44],[-.30,.44]],[[.24,.06],[.02,.22],[.10,.36]],[[-.10,-.08],[.06,-.04]])
 C(.35,.84,.30,head(.0,-.36,.11),[[-.12,-.24],[-.30,.12],[-.34,.40],[.24,.44],[.36,.24],[.10,.06]],[[.12,-.22],[.26,.06],[-.02,-.12],[-.06,-.24]])
 C(.86,.80,.36,head(-.06,-.40,.10),head(.24,-.44,.10),[[-.16,-.28],[-.32,.10],[-.20,.48],[.10,.50]],[[.06,-.26],[.16,.02],[.10,.50]],[[.34,-.30],[.48,.04],[.42,.50],[.10,.50]],[[-.10,-.06],[.10,-.20],[.02,-.32]])
 C(.96,.70,.34,head(.04,-.42,.10),[[-.06,-.30],[-.20,.08],[-.12,.60]],[[.12,-.30],[.24,.10],[.2,.60]])
 C(.20,.74,.24,[[-.36,.38],[-.30,.0],[-.14,-.10],[-.12,-.40],[-.02,-.26],[.12,-.34],[.10,-.16],[.22,-.04],[.12,.04],[.30,.36],[-.36,.38]],[[-.3,.1],[-.48,.0],[-.5,-.16]])
 C(.415,.62,.14,[[-.5,.0],[-.30,-.12],[-.22,-.36],[-.06,-.30],[.0,-.02],[.34,-.06],[.52,-.2],[.40,.16],[0,.28],[-.24,.10],[-.4,.02]],[[0,.28],[.02,.46]])
 for(const a of [.435,.485])C(a,.90,.16,head(-.2,-.10,.14),[[-.08,-.02],[.20,-.16],[.44,.10],[.30,.40],[-.2,.36],[-.26,.06]],[[-.30,-.22],[-.28,-.38],[-.18,-.26]])
 const t=['我々は','どこから来たのか','我々は何者か','我々はどこへ行くのか'];t.forEach((s,i)=>write(x,s,w*.435,h*(.245+.056*i),h*.043,'#fff',{align:'center',weight:800}))
 write(x,"D'où venons-nous ?  Que sommes-nous ?  Où allons-nous ?",w*.435,h*.472,h*.027,'#fff',{align:'center',weight:600});write(x,'Where Do We Come From?  What Are We?  Where Are We Going?',w*.435,h*.508,h*.027,'#fff',{align:'center',weight:600})
}
export function westArt(renderer,mobile){
 const a=sheet(2048,2048,renderer,mobile),rnd=seeded(411)
 a.cell('壁画',1900,860,(x,w,h)=>mural(x,w,h,rnd))
 a.cell('B',900,760,(x,w,h)=>{
  // 右端が戸口側。白い縦線、館内図、見出し。
  const k=.60,px=610,py=196,q=hallMap(x,px,py,k,'B')
  write(x,'Society 5.0 の生活発見',556,96,39,'#fff',{align:'right',weight:800});write(x,'Discover Life in Society 5.0',556,126,22,'#fff',{align:'right',weight:600})
  write(x,'OUT ▲',px+82,py-12,24,'#fff',{align:'center'});write(x,'▲ IN',px+70,py+530,24,'#fff',{align:'center'})
  const row=(y,jp,en,c,n,s=33)=>{write(x,jp,n?536:536,y,s,c,{align:'right'});write(x,en,536,y+20,s*.52,c,{align:'right',weight:600});if(n)ball(x,[570,y-6],18,n)}
  row(262,'Society 5.0 と未来の都市','Society 5.0 and the Future City','#f0a63c','2',30);row(332,'株式会社 日立製作所','Hitachi, Ltd.','#fff','',25);row(396,'KDDI株式会社','KDDI Corporation','#fff','',25);row(484,'未来との対話','Dialogue with the Future','#f0a63c','1',32);row(552,'コモン展示01','Common Exhibition 01','#fff','',22)
  ball(x,q([515,135]),17,'2');ball(x,q([392,150]),17,'1')
  for(const [n,p] of [['C',800],['B',455],['A',230]]){const y=q([p,150])[1];write(x,'Hall',px+128,y+8,25,'#69c6f2',{weight:600,width:43});write(x,n,px+176,y+8,42,'#69c6f2',{weight:700})}
  const c=q([334,176]);x.fillStyle='#b4283c';x.fillRect(px-26,c[1]-12,66,25);write(x,'現在地',px+7,c[1]+7,18,'#fff',{align:'center'});x.beginPath();x.moveTo(c[0]+6,c[1]-13);x.lineTo(c[0]+20,c[1]+12);x.lineTo(c[0]-8,c[1]+12);x.fillStyle='#d4344a';x.fill()
  const tiny=(t,a,b,al)=>{const p=q([a,b]);write(x,t,p[0],p[1],8.5,'#fff',{align:al,weight:600})}
  tiny('株式会社 IHI',946,70,'right');tiny('日本特殊陶業株式会社',912,70,'right');tiny('カナデビア株式会社',880,70,'right');tiny('株式会社クボタ',868,140,'left');tiny('川崎重工業株式会社',745,70,'right');tiny('関西電力送配電株式会社',712,70,'right');tiny('株式会社 神戸製鋼所',690,150,'left');tiny('コモン展示02',640,100,'left');tiny('テーマ展示',235,118,'left')
  x.fillStyle='#eef4fa';x.save();x.translate(846,150);x.rotate(-.028);x.fillRect(0,0,7,600);x.restore()
 })
 a.cell('B字',200,240,(x,w,h)=>write(x,'B',w/2,h*.92,276,'#eef0f2',{align:'center',weight:800}))
 a.cell('一覧',820,760,(x,w,h)=>{
  const k=.70,px=60,py=66,q=hallMap(x,px,py,k,'')
  write(x,'OUT ▲',px+70,py-16,22,'#fff',{align:'center'});write(x,'▲ IN',px+66,py+610,22,'#fff',{align:'center'})
  for(const p of [[944,100],[888,96],[866,190],[832,104],[760,190],[746,104],[708,104],[708,160],[632,140],[516,134],[392,150],[232,130]])ball(x,q(p),12)
  x.fillStyle='#c02a3c';const c=q([178,60]);x.fillRect(c[0]-46,c[1]-9,40,18)
  const hall=(n,y,t)=>{write(x,'Hall',212,y,27,'#4fb4ea',{weight:600,width:45});write(x,n,262,y,58,'#4fb4ea',{weight:700});if(t){write(x,'Society 5.0 の生活発見',330,y-12,26,'#fff');write(x,'Discover Life in Society 5.0',330,y+9,14,'#fff',{weight:600})}}
  hall('C',88,false);hall('B',430,true);hall('A',590,false)
  // 判読できない行は、確認できた行の位置と長さだけを淡い帯で残す。
  const bar=(a,b,l,s=8,c='rgba(226,236,248,.62)')=>{x.fillStyle=c/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
  const item=(a,b,rows,o)=>{x.beginPath();x.arc(a,b,13,0,2*pi);x.fillStyle=o?'#2f9ad8':'#2f9ad8';x.fill();bar(a+26,b-7,o||120,10,'rgba(96,190,236,.78)');rows.forEach((l,i)=>bar(a+26,b+14+i*21,l))}
  bar(330,56,196,13);bar(330,78,150,6);item(344,124,[138,104,126,92]);item(344,232,[132,108,120,140]);item(560,136,[132,108]);item(560,192,[128,142,116,98]);item(560,322,[120,96]);item(344,482,[88,70]);item(560,482,[92,74]);item(344,566,[96])
  for(let i=0;i<3;i++){x.beginPath();x.arc(344,664+i*30,9,0,2*pi);x.fillStyle='#9aa3ad';x.fill();bar(366,659+i*30,[186,206,170][i])}
  x.save();x.translate(20,10);x.rotate(.012);x.fillStyle='#f2f5f8';x.fillRect(0,0,6,740);x.restore()
 })
 a.cell('金文',620,210,(x,w,h)=>{write(x,'私たちは',w/2,58,47,'#ffe9a6',{align:'center',weight:800});write(x,'幸せになるために生きている',w/2,118,45,'#ffe9a6',{align:'center',weight:800});write(x,'We live to be happy',w/2,182,43,'#ffe9a6',{align:'center',weight:700})})
 a.cell('画面左',470,340,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9fc6dc');g.addColorStop(1,'#dfeef5');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fbfdfe';for(const [a,b,r,s] of [[.50,.38,.15,.24],[.50,.78,.22,.30],[.30,.66,.09,.22],[.70,.60,.09,.26]]){x.beginPath();x.ellipse(a*w,b*h,r*w*.8,s*h,0,0,2*pi);x.fill()}x.fillStyle='#7fa6bc';x.fillRect(.44*w,.34*h,.12*w,.07*h)})
 a.cell('画面右',600,340,(x,w,h)=>{x.fillStyle='#1796c8';x.fillRect(0,0,w,h);x.fillStyle='#0d6f9d';x.fillRect(0,0,w,46);for(let i=0;i<7;i++){x.fillStyle=i%2?'rgba(255,255,255,.28)':'rgba(255,255,255,.72)';x.fillRect(48,70+i*36,w*(.42+.30*rnd()),i%2?7:12)}x.fillStyle='#eaf6fb';x.fillRect(w*.66,72,w*.28,h*.32);x.fillRect(w*.66,h*.62,w*.13,h*.26);x.fillRect(w*.81,h*.62,w*.13,h*.26)})
 a.cell('非常口',220,110,(x,w,h)=>exitSign(x,w,h))
 a.cell('矢印',96,96,(x,w,h)=>{x.fillStyle='#e9f4ec';x.fillRect(0,0,w,h);x.strokeStyle='#12914f';x.lineWidth=14;x.beginPath();x.moveTo(76,48);x.lineTo(22,48);x.moveTo(44,24);x.lineTo(20,48);x.lineTo(44,72);x.stroke()})
 return a.finish()
}

// 横縞の壁紙。長い帯を壁に沿って重ね、端は地の紺へ溶かす。
export function streaks(s,a,b,off,y0,y1,rnd,count,cut=[],lean=.012){
 const q=along(a,b),palette=[[.10,.20,.47],[.15,.36,.68],[.25,.56,.80],[.44,.76,.91],[.72,.89,.96],[.025,.045,.13],[.075,.13,.33]]
 for(let i=0;i<count;i++){
  const y=y0+(y1-y0)*Math.pow(rnd(),1.12),w=.018+.17*rnd()**2.6,l=q.l*(.18+.8*rnd()),x0=Math.max(0,(q.l-l)*rnd()*1.15-.05*l),x1=Math.min(q.l,x0+l),c=palette[(rnd()*palette.length)|0],e=Math.min((x1-x0)*.3,1.8),d=off+Math.sign(off)*(.003+.0004*i)
  const spans=[[x0,x0+e,navy,c],[x0+e,x1-e,c,c],[x1-e,x1,c,navy]]
  for(const [m,n,g,h] of spans){
   let list=[[m,n]]
   for(const [p,r,top] of cut)if(y-w<top)list=list.flatMap(([m,n])=>n<=p||m>=r?[[m,n]]:[[m,Math.min(n,p)],[Math.max(m,r),n]].filter(([m,n])=>n-m>.01))
   for(const [f,t] of list){
    const k=x=>mix(g,h,(x-m)/Math.max(.001,n-m)),A=q.at(f,d),B=q.at(t,d),z=x=>y+lean*(x-q.l/2)*(y-1.2)*.55
    s.face([[A[0],z(f)-w/2,A[1]],[B[0],z(t)-w/2,B[1]],[B[0],z(t)+w/2,B[1]],[A[0],z(f)+w/2,A[1]]],[k(f),k(t),k(t),k(f)].map(c=>c.slice()),0)
   }
  }
 }
}
// 開口のある厚い壁。cuts=[[始,終,高さ],…]
export function pierced(s,a,b,h,w,c,cuts,k=0,other=c){
 const q=along(a,b),marks=[0,...cuts.flatMap(([m,n])=>[m,n]),q.l]
 for(const [o,g] of [[-w/2,c],[w/2,other]]){
  for(let i=0;i<marks.length;i+=2)if(marks[i+1]-marks[i]>.01)s.shell(q.at(marks[i],o),q.at(marks[i+1],o),h,g,k)
  for(const [m,n,t] of cuts)s.shell(q.at(m,o),q.at(n,o),h,g,k,t)
 }
 for(const [m,n,t] of cuts){
  for(const x of [m,n])s.wall(q.at(x,-w/2),q.at(x,w/2),F,t,other,k)
  const A=q.at(m,-w/2),B=q.at(n,-w/2),C=q.at(n,w/2),D=q.at(m,w/2);s.face([[A[0],t,A[1]],[B[0],t,B[1]],[C[0],t,C[1]],[D[0],t,D[1]]],other,k)
 }
 return q
}
// 両開き戸。葉を壁へ平らに開いた状態。side は葉が付く側。
export function openPair(s,q,m,n,t,side,c,w=.36){
 const l=(n-m)/2
 for(const [x,d] of [[m,-1],[n,1]]){
  const a=q.at(x+d*.03,side*(w/2+.05)),b=q.at(x+d*l,side*(w/2+.05));s.bar(a,b,F+.01,t-.02,.045,c,K.gloss)
  const g=q.at(x+d*(l-.1),side*(w/2+.10));s.rod([g[0],F+.88,g[1]],[g[0],F+1.22,g[1]],.013,alloy,K.metal,6)
 }
}
// 天井の丸い灯具。下向きの灯は分布図へも配る。
export function downlights(s,list,y,spots,power=.5,r=.055,size=1.7){
 for(const [u,v] of list){const h=Math.min(y,height(u,v)-.03);s.disc([u,v],r,h-.012,[2.2,2.1,1.9],K.glow,10);s.disc([u,v],r*1.6,h-.006,ink,0,12);spots.push([[u,v],size,power])}
}
export function spotPair(s,u,v,y,toward){
 for(const d of [-.13,.13]){const M=place(u,v,toward,y),a=M(d,0,0),b=M(d*1.5,-.16,.19);s.rod(M(d,.16,0),a,.012,soot,0,5);s.rod(a,b,.052,ink,K.gloss,9);s.rod(b,b.map((x,i)=>x+(b[i]-a[i])*.03),.044,[2.4,2.2,1.9],K.glow,9)}
}
export function belt(s,list,h=.94){
 list.forEach((p,i)=>{
  s.lathe(place(...p),[[.17,0],[.17,.012],[.05,.03],[.024,.045],[.024,h],[.03,h+.02],[0,h+.03]],alloy,K.metal,12)
  if(i)s.wall(list[i-1],p,F+h-.075,F+h-.03,[.26,.28,.32],K.wool)
 })
}
// 波形の腰掛け。芯線に沿う角丸のコンクリートを、短い単位ごとに切る。
export function benchRow(s,list,w=.50,h=.42,c=[.60,.595,.575]){
 const q=track(list),n=Math.max(1,Math.round(q.length/.62))
 for(let i=0;i<n;i++){
  const a=q.length*i/n+.012,b=q.length*(i+1)/n-.012,r=.045
  const ring=[[-w/2+.02,0],[-w/2,.07],[-w/2,h-r],[-w/2+r*.3,h-r*.3],[-w/2+r,h],[w/2-r,h],[w/2-r*.3,h-r*.3],[w/2,h-r],[w/2,.07],[w/2-.02,0]]
  s.grid((x,y)=>{const j=Math.round(x*(ring.length-1)),[o,k]=ring[j],g=q.at(a+(b-a)*y,o);return [g[0],F+k,g[1]]},ring.length-1,4,c,K.stone)
  for(const e of [a,b])s.face(ring.map(([o,k])=>{const g=q.at(e,o);return [g[0],F+k,g[1]]}),mul(c,.86),K.stone)
 }
}
// 傾斜した外壁の大きな窓。桟と、外が見えるガラス。
export function bay(s,g,left,right,cols=3,first=2.3,rise=1.296){
 const edge=(f,y)=>{let py=205;for(let i=0;i<12;i++){const [u,v]=onLine(f,py);py+=(front(u,y)-.05-v)/.1741*.9}return onLine(f,py)}
 const point=(t,y)=>{const a=edge(left,y),b=edge(right,y);return [a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t]}
 const rows=[F+.02,first];while(rows.at(-1)<10.4)rows.push(rows.at(-1)+rise)
 const top=y=>{const a=point(.5,y);return y<height(a[0],a[2]-.4)+.3}
 const use=rows.filter(top)
 for(let i=1;i<use.length;i++){
  for(let c=0;c<=cols;c++)s.rod(point(c/cols,use[i-1]),point(c/cols,use[i]),c%cols?.028:.05,[.10,.105,.115],K.metal,4)
  for(let c=0;c<cols;c++)g.face([point(c/cols,use[i-1]),point((c+1)/cols,use[i-1]),point((c+1)/cols,use[i]),point(c/cols,use[i])],[.55,.70,.78],[0,.05])
 }
 use.forEach((y,i)=>s.rod(point(0,y),point(1,y),i<2?.045:.03,[.10,.105,.115],K.metal,4))
 return {point,rows:use}
}

export function lobby({s,p,g,lights,rect,mobile}){
 const NW=door(34.95,-4.66),SW=door(25.45,-4.66),NE=at(235.4,31.2),SE=at(256.2,75.6),S0=at(171.6,81.4),S1=at(260,81.4),room=[NW,NE,SE,at(260,81.4),S0,SW],top=8.6,spots=[]
 s.flat(room,F,[.50,.505,.50],K.wool)
 // 戸のある西の壁。開口の上は暗い塗り壁。
 const west=along(door(25.45,-4.66),door(34.95,-4.66)),cuts=[[27.70-25.45,29.64-25.45,2.16],[29.99-25.45,31.91-25.45,2.16]]
 pierced(s,west.at(0),west.at(west.l),top,.12,[.035,.037,.045],cuts)
 s.shell(SW,S0,top,ink)
 // 北の壁：低い側は紺の横縞、上は黒。
 s.shell(NW,NE,3.18,[.040,.047,.078]);const lift=.0;s.shell([NW[0],NW[1]+lift],[NE[0],NE[1]+lift],top,ink,0,3.18)
 {
  const n=along(NW,NE),rnd=seeded(77),blue=[[.11,.33,.62],[.25,.53,.72],[.40,.62,.70],[.10,.20,.44]]
  for(let i=0;i<34;i++){const y=i<9?2.18+.5*rnd():.35+1.0*rnd(),l=2+6.4*rnd(),x=(n.l-l)*rnd(),w=.018+.055*rnd(),c=blue[(rnd()*4)|0],d=.006+.0005*i,z=[.040,.047,.078]
   for(const [m,e,a,b] of [[x,x+l*.35,z,c],[x+l*.35,x+l,c,z]]){const A=n.at(m,d),B=n.at(e,d);s.face([[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+w,B[1]],[A[0],y+w,A[1]]],[a,b,b,a].map(q=>q.slice()),0)}}
  // 二面の案内モニター。
  const m=n.l*.56;for(const [o,e,r] of [[m-1.02,m-.02,'画面左'],[m+.02,m+1.30,'画面右']]){const a=n.at(o,.07),b=n.at(e,.07);s.bar(n.at(o-.02,.035),n.at(e+.02,.035),1.97,2.73,.066,ink,K.gloss);p.board(a,b,2.0,2.7,rect[r],[.86,.9,.94],2)}
  lights(room,{screens:[[n.at(m-1,.1),n.at(m+1.3,.1),.7,[.30,.62,.78]]]})
 }
 // 壁画の斜めの壁。
 s.shell(NE,SE,top,ink);s.shell(SE,S1,top,ink);const e=along(NE,SE),m0=.42,m1=e.l-.55
 s.bar(e.at(m0-.02,.02),e.at(m1+.02,.02),1.05,4.52,.034,[.10,.13,.16]);p.board(e.at(m0,.045),e.at(m1,.045),1.08,4.49,rect['壁画'],[1.5,1.5,1.46])
 for(const t of [.16,.4,.62,.85]){const q=e.at(e.l*t,1.2);spots.push([q,1.5,.85]);s.rod([q[0],5.9,q[1]],[q[0]+.1,5.72,q[1]+.02],.05,ink,K.gloss,8)}
 // 南の壁：館内一覧とホールAへの戸。
 const n=along(at(172,81.4),at(260,81.4)),a0=at(lobbyDoor[0],0)[0]-n.at(0)[0],a1=at(lobbyDoor[1],0)[0]-n.at(0)[0]
 const wall=pierced(s,n.at(0),n.at(n.l),top,.2,navy.map(x=>x*.55),[[a0,a1,2.45]],0,ink)
 openPair(s,wall,a0,a1,2.42,-1,[.04,.05,.075],.2)
 // 一覧は待機室側（北）から読む。東が左。
 p.board(at(195.6,80.75),at(175.4,80.75),.42,3.78,rect['一覧'],[1.15,1.15,1.15])
 spots.push([at(185,77.4),1.5,.85],[at(205,76.4),1.3,.35])
 // 紺のひだカーテン。
 {
  const l=ats([[190,69.4],[236,69.4],[238.4,70],[239.6,71],[240.2,75.4],[257,75.4]]),q=track(l),N=Math.ceil(q.length/(mobile?.12:.06))
  s.grid((x,y)=>{const t=x*q.length,o=.055*Math.sin(t*2*pi/.235)+.018*Math.sin(t*2*pi/.61+.6),z=q.at(t,o*(1-.25*y));return [z[0],F+.03+y*5,z[1]]},N,2,[.042,.062,.128],K.velvet)
  s.ribbon(l,5.02,5.09,[.06,.06,.065],K.metal)
  for(const x of [190,213,236])s.rod([at(x,69.4)[0],F,at(x,69.4)[1]+.10],[at(x,69.4)[0],5.06,at(x,69.4)[1]+.10],.03,soot,K.metal,6)
 }
 belt(s,ats([[190,57.5],[199,57.5],[208,57.5],[217,57.5],[226,57.5]]))
 // 受付の机。
 {const [a,b]=at(173.9,37.6),[c,d]=at(183,40.6);s.box(a,c,F+.70,F+.735,b,d,[.63,.50,.34],K.wood);for(const x of [a+.03,c-.05])s.box(x,x+.025,F,F+.70,b+.03,d-.03,[.25,.26,.28],K.metal);s.box(a+.06,c-.08,F+.30,F+.70,b+.03,b+.05,[.55,.44,.30],K.wood)}
 s.lid(room,top,[.013,.014,.018])
 const dots=[];for(let i=0;i<5;i++)for(let j=0;j<3;j++)dots.push(at(186+12*i+6*(j%2),41+13*j))
 downlights(s,dots,7.6,spots,.42,.06,2.1)
 for(let i=0;i<4;i++){const [u,v]=at(184+16*i,34);s.rod([u,6.6,v-.3],[u,6.6,v+7.6],.022,soot,0,4)}
 p.board(at(lobbyDoor[1]-3.4,81.05),at(lobbyDoor[0]+3.4,81.05),2.62,2.92,rect['非常口'],[1.05,1.05,1.05],2)
 lights(room,{spots,days:[[west.at(cuts[0][0]),west.at(cuts[1][1]),.55]]})
}

export function hallA({s,p,g,lights,rect,mobile}){
 const NE=onLine(lineA[0],82.6),SE=onLine(lineA[0],219),room=[at(153.4,82.6),NE,SE,at(177.4,219)],spots=[],top=9.2
 // 裏手の壁は待機室からの戸口で切る。待機室側の壁との約0.1mの隙間は、側面と上面でつなぐ。
 {const l=at(lobbyDoor[0],82.6),r=at(lobbyDoor[1],82.6),h=2.45,v=at(0,81.4)[1]+.1;s.shell(room[0],l,top,ink);s.shell(r,room[1],top,ink);s.shell(l,r,top,ink,0,h);for(const e of [l,r])s.wall([e[0],v],e,F,h,ink);s.face([[l[0],h,v],[r[0],h,v],[r[0],h,r[1]],[l[0],h,l[1]]],ink);s.face([[l[0],F+.002,v-.22],[r[0],F+.002,v-.22],[r[0],F+.002,r[1]+.03],[l[0],F+.002,l[1]+.03]],[.05,.05,.055])}
 s.shell(room[3],room[2],top,ink);s.shell(NE,onLine(lineA[0],84.4),top,ink);s.shell(SE,onLine(lineA[0],216.8),top,ink);s.shell(room[0],room[3],top,ink)
 // 西寄りで天井が下がる所は、裏手の壁との継ぎ目に暗い帯を重ねる。
 {const v=room[0][1]+.012,q=i=>{const u=-.4+i*.35;return [u,Math.min(top,height(u,v)),v]};for(let i=0;i<10;i++){const m=q(i),k=q(i+1);s.face([[m[0],m[1]-.12,v],[k[0],k[1]-.12,v],[k[0],k[1]+.06,v],[m[0],m[1]+.06,v]],ink)}}
 s.lid(room,top,[.010,.011,.014])
 // 紗の継ぎ目の黒い帯、上端のレール、裾の重り。
 for(const l of [screenWest,screenEast]){
  const q=track(l),n=Math.round(q.length/1.3)
  s.ribbon(l,F+VEIL.high,F+VEIL.high+.07,[.03,.031,.035],0);s.ribbon(l,F+.005,F+.05,[.05,.052,.056],0)
  for(let i=0;i<=n;i++){const t=q.length*i/n,d=q.dir(t),P=q.at(t),M=place(P[0],P[1],[-d[1],d[0]]);s.box(-.036,.036,0,VEIL.high+.05,-.016,.016,[.014,.015,.018],0,M)}
 }
 // 骨組みと小さな作業灯。
 const free=(a,b,y)=>{const l=[];for(let i=0;i<=60;i++){const p=[a[0]+(b[0]-a[0])*i/60,a[1]+(b[1]-a[1])*i/60];if(height(...p)>y+.18)l.push(p)}return l.length>4?[l[0],l.at(-1)]:null}
 for(let i=0;i<6;i++){const y=7.4,l=free(at(162+24*i,86),at(178+24*i,214),y);if(l)s.rod([l[0][0],y,l[0][1]],[l[1][0],y,l[1][1]],.045,[.022,.023,.027],0,4)}
 for(let i=0;i<7;i++){const y=7.25,l=free(at(154,92+18*i),at(258+8*i,92+18*i),y);if(l)s.rod([l[0][0],y,l[0][1]],[l[1][0],y,l[1][1]],.032,[.022,.023,.027],0,4)}
 for(const [x,y] of [[206,104],[246,116],[232,150],[198,166],[238,184],[270,180]]){const [u,v]=at(x,y);s.disc([u,v],.03,7.05,[1.6,1.6,1.7],K.glow,6)}
 // 出口の黒い前室と金色の文。
 const lobby=ats([[284,175.4],[298.5,185],[302,185.8],[306.6,183]]);s.ribbon(lobby,F,5,[.012,.013,.016],0)
 const a=onLine(lineA[0],147.4),b=onLine(lineA[0],161.4),d=along(a,b);p.board(d.at(0,.235),d.at(d.l,.235),1.72,2.56,rect['金文'],[1.18,1.08,.80],2)
 for(const [arc,l] of [[9,screenWest],[30,screenWest],[42,screenWest],[14,screenEast]]){const q=track(l),c=q.at(arc,l===screenWest?-.05:.05),e=q.at(arc+.2,l===screenWest?-.05:.05);p.board(l===screenWest?e:c,l===screenWest?c:e,F+.08,F+.27,rect['矢印'],[.75,.8,.76],2)}
 lights(room,{spots:[[at(290,166),1.4,.05]]})
}

export function corridorA({s,p,g,lights,rect,mobile}){
 const W=lineA[0],E=lineA[1],north=83.4,south=217.8,a=onLine(W,north),b=onLine(W,south),c=onLine(E,north),d=onLine(E,south),room=[a,c,onLine(E,219),onLine(W,219)],spots=[],top=9.9
 s.flat([a,c,onLine(E,219.6),onLine(W,219.6)],F,[.60,.605,.60],K.paver)
 const L=(f,py)=>along(onLine(f,north),onLine(f,py)).l
 const cw=[[L(W,gates.aHall[1]),L(W,gates.aHall[2]),3.02]],ce=[[L(E,gates.aB[1]),L(E,gates.aB[2]),3.02]]
 // 壁は along の右手（-）側が西の面。西壁は東面、東壁は西面が回廊側。
 const qw=pierced(s,a,b,top,.36,navy,cw,0,ink),qe=pierced(s,c,d,top,.36,ink,ce,0,navy)
 const rnd=seeded(18),n=mobile?64:112
 streaks(s,a,b,-.184,.10,4.5,rnd,n,cw);streaks(s,c,d,.184,.10,4.5,seeded(53),n,ce)
 // 開口の上の暗い庇と、壁へ開いた葉。
 for(const [q,[m,e,t],o] of [[qw,cw[0],-1],[qe,ce[0],1]]){s.bar(q.at(m-.05,o*.24),q.at(e+.05,o*.24),t,t+.16,.12,[.09,.095,.10],K.metal);openPair(s,q,m,e,t,-o,[.045,.05,.065])}
 s.shell(a,c,top,navy);{const m=[(a[0]+c[0])/2,a[1]+.03];for(const x of [-.92,.92])s.box(m[0]+x-.88,m[0]+x+.88,F,2.2,m[1],m[1]+.04,[.05,.06,.12],K.gloss);p.board([m[0]-.33,m[1]+.09],[m[0]+.33,m[1]+.09],2.36,2.68,rect['非常口'],[1.05,1.05,1.05],2)}
 const reach=195.6;s.lid([a,c,onLine(E,reach),onLine(W,reach)],top,[.030,.034,.052])
 // 中央の太いダクトと吊り金具。
 {
  const y=6.7,path=[88,120,150,180,197].map(py=>{const l=onLine(W,py),r=onLine(E,py);return [(l[0]+r[0])/2+.1,Math.min(y,height((l[0]+r[0])/2,(l[1]+r[1])/2)-.8),(l[1]+r[1])/2]})
  for(let i=1;i<path.length;i++)s.rod(path[i-1],path[i],.375,[.050,.054,.066],K.gloss,16)
  for(const q of path){s.lathe((x,h,z)=>[q[0]+x,q[1]+h,q[2]+z],[[.39,-.03],[.39,.03]],[.09,.095,.1],K.metal,16);s.rod([q[0],q[1]+.37,q[2]],[q[0],height(q[0],q[2]),q[2]],.012,steel,K.metal,4)}
 }
 const view=bay(s,g,W,E)
 benches.slice(0,8).forEach(l=>benchRow(s,l))
 for(const py of [100,122,144,166,190,206]){const u=onLine(W,py),v=onLine(E,py);spotPair(s,u[0]+.30,u[1],Math.min(4.75,height(...u)-.6),[1,.25]);spotPair(s,v[0]-.30,v[1],Math.min(4.75,height(...v)-.6),[-1,-.25]);spots.push([[u[0]+1.2,u[1]],1.4,.34],[[v[0]-1.2,v[1]],1.4,.34])}
 // ホールBの案内。戸口の北側（左）に掲げる。
 {
  const e=L(E,gates.aB[1]),x=.30,w=3.55,l=qe.at(e-x-w,.192),r=qe.at(e-x,.192);p.board(l,r,.58,3.58,rect['B'],[1.2,1.2,1.2])
  for(let i=0;i<5;i++){const m=e-x-w*(1-.80),q0=qe.at(m-.30,.205+.011*i),q1=qe.at(m+.24,.205+.011*i);p.board(q0,q1,3.04,3.68,rect['B字'],i===4?[1.25,1.25,1.25]:[.55,.56,.58])}
  spots.push([qe.at(e-1.6,.9),1.6,.8])
 }
 // 消火器の箱と、裏方の戸。
 {const q=qe.at(L(E,196),.25);s.box(q[0]-.12,q[0]+.12,F,F+.72,q[1]-.14,q[1]+.14,[.72,.09,.08],K.gloss)}
 const w0=view.point(0,1.2),w1=view.point(1,1.2)
 lights(room,{spots,days:[[[w1[0],w1[2]],[w0[0],w0[2]],3.1]]})
}
