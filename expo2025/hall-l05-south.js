// ⑫神戸製鋼所、⑭CPコンクリート、⑬水中工事、⑮クボタ、出口の前室。
import {K,along,builder,front,mul,mix,place,seeded,sheet,track,write,T} from './hall-l05-kit.js'
import {F,at,ats,exitDoor,exitU,exitV,exitWall,height,ledArc,lineB,lowWall,onLine,smooth,stage,stools,tall} from './hall-l05-plan.js'
import {ink,soot,steel,alloy,exitSign,openPair,pierced} from './hall-l05-west.js'
import {bars,sea,white} from './hall-l05-east.js'
import {truss} from './hall-l05-mid.js'
import {grad,halo,poly,line,oval as ell,person,leaves,cloud} from './hall-l05-veil.js'

const pi=Math.PI,sans='"Helvetica Neue",Arial,"Noto Sans JP",sans-serif',teal='#0f9c94'
// 畑・林・町並みの遠景。
function farmland(x,w,h,rnd){
 x.fillStyle=grad(x,0,0,0,h*.46,[0,'#2f8ad6'],[.55,'#8cc8ec'],[1,'#e4f2f6']);x.fillRect(0,0,w,h)
 for(let i=0;i<54;i++){const y=h*(.03+.25*rnd());cloud(x,w*rnd(),y,26+44*rnd(),i%4?'rgba(255,255,255,.86)':'rgba(206,218,232,.75)',rnd)}
 const ridge=(y,a,c,n=60)=>{const p=rnd()*9,l=[[0,h]];for(let i=0;i<=n;i++){const t=i/n;l.push([w*t,h*(y-a*(.5+.28*Math.sin(t*11+p)+.16*Math.sin(t*29+p*2)+.10*Math.sin(t*61+p)))])}l.push([w,h]);poly(x,l,c)}
 ridge(.40,.15,'#a9c6d2');ridge(.42,.12,'#86adb0');ridge(.44,.10,'#6b9c8c')
 // 遠くの市街。
 for(let i=0;i<70;i++){const a=w*(.44+.14*rnd()**.9),t=h*(.07+.20*rnd()*(1-Math.abs(a/w-.51)*6));x.fillStyle=['#9db3c4','#c9d6df','#8198ab','#b4c6d2'][i%4];x.fillRect(a,h*.43-t,5+8*rnd(),t);x.fillStyle='rgba(60,84,108,.28)';x.fillRect(a+4,h*.43-t,2,t)}
 for(let i=0;i<120;i++){x.fillStyle=['#f0efe8','#dfe2e0','#c8ced0'][i%3];x.fillRect(w*rnd(),h*(.405+.045*rnd()),7+16*rnd(),3+6*rnd())}
 const tone=['#4c9440','#b5553a','#6faa48','#a84a34','#3d8238','#c8b04e','#86b450','#bb6240'],row=['#377430','#8c3c26','#548a34','#84341f','#2a6428','#a48c34','#689238','#96482c']
 // 丘：稜線へすぼまる曲面に畑を割り付ける。
 const hill=(cx,y0,R,H,cols,rows,k)=>{const P=(a,t)=>[cx+R*a*(1-.38*t),y0-H*Math.sin(t*1.45)*(1-a*a)**.55],cap=[];for(let i=0;i<=40;i++)cap.push(P(-1+i/20,1));poly(x,[[cx-R,y0+h*.05],...cap,[cx+R,y0+h*.05]],'#3f7f3a')
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a0=-.97+1.94*c/cols+.012,a1=-.97+1.94*(c+1)/cols-.012,t0=(r+.06)/rows,t1=(r+.94)/rows,q=[],n=5,z=(c*3+r*5+k)%8;for(let i=0;i<=n;i++)q.push(P(a0+(a1-a0)*i/n,t0));for(let i=n;i>=0;i--)q.push(P(a0+(a1-a0)*i/n,t1));poly(x,q,tone[z]);x.globalAlpha=.55;for(let i=1;i<12;i++){const a=a0+(a1-a0)*i/12;line(x,[P(a,t0),P(a,(t0+t1)/2),P(a,t1)],row[z],1.6)}x.globalAlpha=1
   if((r+c+k)%3===0)for(let i=0;i<9;i++){const p=P(a0+(a1-a0)*i/8,t0);leaves(x,p[0],p[1],6+5*rnd(),['#2a6428','#3d7c34','#1c4c22'],rnd,7)}}}
 hill(w*.15,h*.66,w*.17,h*.30,7,4,0);hill(w*.83,h*.64,w*.19,h*.29,8,4,3);hill(w*.40,h*.60,w*.13,h*.17,7,3,5);hill(w*.62,h*.60,w*.11,h*.16,6,3,1)
 // 手前の平地。奥へ細くなる帯と畝。
 poly(x,[[0,h*.62],[w,h*.60],[w,h],[0,h]],'#3e7c38');const Q=(a,t)=>[w*(.5+(a-.5)*(1+1.25*t)),h*(.61+.40*t**1.25)]
 for(let r=0;r<4;r++)for(let c=0;c<15;c++){const a0=c/15+.003,a1=(c+1)/15-.003,t0=[0,.16,.38,.66][r]+.012,t1=[.16,.38,.66,1][r]-.012,z=(c*5+r*3)%8;if((c===8||c===9)&&r)continue;poly(x,[Q(a0,t0),Q(a1,t0),Q(a1,t1),Q(a0,t1)],tone[z]);x.globalAlpha=.6;for(let i=1;i<18;i++){const a=a0+(a1-a0)*i/18;line(x,[Q(a,t0),Q(a,t1)],row[z],1.2+2.4*t0)}x.globalAlpha=1}
 // 川と岸の岩、木立。
 x.beginPath();x.moveTo(w*.555,h*.60);x.bezierCurveTo(w*.60,h*.70,w*.54,h*.78,w*.62,h);x.lineTo(w*.71,h);x.bezierCurveTo(w*.61,h*.80,w*.64,h*.70,w*.572,h*.60);x.closePath();x.fillStyle='#5aa6d2';x.fill();for(let i=0;i<46;i++){const t=rnd(),a=w*(.56+.09*t*t+(rnd()-.5)*.02*(1+3*t));ell(x,a,h*(.62+.38*t),3+8*t,2+4*t,i%3?'rgba(236,246,250,.75)':'#a89c90')}
 for(let i=0;i<120;i++){const t=rnd()**.7,a=rnd(),p=Q(a,t);if(Math.abs(p[0]/w-.61)<.05)continue;if(i%3&&t>.3)continue;leaves(x,p[0],p[1],6+20*t,['#2c6a2c','#3f8a38','#1d4f22','#5a9e44'],rnd,13)}
 for(let i=0;i<22;i++){const p=Q(rnd(),.03+.2*rnd());x.fillStyle='#f3f1ea';x.fillRect(p[0],p[1]-9,20+18*rnd(),9);x.fillStyle='#a3adb2';x.fillRect(p[0],p[1]-12,24,3)}
 for(const [a,b,k] of [[.10,.84,.8],[.28,.92,1.0],[.885,.88,.9]]){x.save();x.translate(w*a,h*b);x.scale(k,k);x.fillStyle='#34373d';x.fillRect(-40,-32,80,20);poly(x,[[-42,-32],[-30,-42],[34,-42],[42,-32]],'#e0522c');for(const p of [-26,26]){ell(x,p,-8,13,13,'#17191d');ell(x,p,-8,6,6,'#a8aeb4')}x.restore()}
 for(const [a,b,k] of [[.215,.24,.9],[.555,.16,1],[.74,.27,.8]]){x.save();x.translate(w*a,h*b);x.scale(k,k);line(x,[[-24,0],[24,0]],'#22262b',5);line(x,[[-10,3],[-13,18]],'#e0452c',4);line(x,[[10,3],[13,18]],'#e0452c',4);x.fillStyle='#2b2f36';x.fillRect(-9,-5,18,9);for(const p of [-24,24])ell(x,p,-4,14,2.6,'rgba(40,46,54,.8)');x.restore()}
}
// 上空から見た土地。林、区画、町、川。
function aerial(x,w,h,rnd){
 x.fillStyle='#2f6a34';x.fillRect(0,0,w,h);const g=['#5c9a42','#c8b45a','#8cbcd4','#7aa84a','#6e5a44','#a8c868','#4a8a3c','#9ac0c8']
 x.save();x.translate(w*.52,h*.62);x.rotate(-.16);for(let r=-5;r<6;r++)for(let c=-7;c<8;c++){if(rnd()<.10)continue;const a=c*w*.082,b=r*h*.115;x.fillStyle=g[(rnd()*8)|0];x.fillRect(a,b,w*.077,h*.106);for(let i=0;i<9;i++){x.fillStyle='rgba(20,50,20,.16)';x.fillRect(a,b+i*h*.0118,w*.077,2)}}x.restore()
 for(let i=0;i<460;i++){const a=w*rnd()**1.7*.62,b=h*rnd()*(1-a/w*.6);leaves(x,a,b,12+12*rnd(),['#1f4f26','#2c6a30','#3a7c38','#173f1e'],rnd,9)}
 for(let i=0;i<260;i++){const a=w*(.55+.30*rnd()),b=h*(.10+.32*rnd()),s=6+14*rnd();x.fillStyle=['#e4e8ea','#aab6be','#7d8a96','#c8d2d8'][i%4];x.fillRect(a,b,s,s*(.7+.8*rnd()));x.fillStyle='rgba(20,30,40,.4)';x.fillRect(a+s,b+3,4,s)}
 x.beginPath();x.moveTo(w*.86,0);x.bezierCurveTo(w*.95,h*.3,w*.78,h*.5,w*.92,h);x.lineTo(w*.99,h);x.bezierCurveTo(w*.86,h*.52,w*1.02,h*.3,w*.93,0);x.closePath();x.fillStyle='#4f98d0';x.fill();for(let i=0;i<9;i++)line(x,[[w*(.35+.55*rnd()),h*rnd()],[w*(.35+.55*rnd()),h*rnd()]],'rgba(236,236,226,.7)',4)
}
export function southArt(renderer,mobile){
 const a=sheet(3584,3072,renderer,mobile),rnd=seeded(727)
 a.cell('農地',2640,376,(x,w,h)=>farmland(x,w,h,rnd))
 a.cell('球',1220,610,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#0a2f66'],[.5,'#12549c'],[1,'#0a2c60']);x.fillRect(0,0,w,h);for(let i=0;i<340;i++)ell(x,w*rnd(),h*rnd(),6+30*rnd(),1.5+3*rnd(),`rgba(${60+60*rnd()|0},${140+60*rnd()|0},${200+40*rnd()|0},.28)`)
  const blob=(X,Y,a,b,c,p)=>{const l=[];for(let i=0;i<48;i++){const t=i/48*2*pi,d=1+.10*Math.sin(t*3+p)+.07*Math.sin(t*5+p*2)+.035*Math.sin(t*11+p);l.push([X+Math.cos(t)*a*d,Y+Math.sin(t)*b*d])}x.beginPath();l.forEach(([p,q],i)=>{const n=l[(i+1)%48],m=[(p+n[0])/2,(q+n[1])/2];i?x.quadraticCurveTo(p,q,...m):x.moveTo(...m)});x.closePath();x.fillStyle=c;x.fill()}
  const isle=(X,Y,k,p)=>{blob(X,Y,142*k,122*k,'rgba(120,200,226,.55)',p);blob(X,Y,134*k,114*k,'#ece9dc',p);blob(X,Y,127*k,107*k,'#4d8d52',p);for(let i=0;i<70;i++){const t=rnd()*2*pi,d=(.55+.42*rnd());leaves(x,X+Math.cos(t)*118*k*d,Y+Math.sin(t)*98*k*d,6*k,['#2f6f3a','#3f8a44','#68a852'],rnd,7)}
   for(const [r,c,l] of [[96,'#f1f1ec',9],[84,'#8fc4de',5],[72,'#e6e4da',8],[56,'#6aa65a',9],[44,'#f6f6f2',7],[28,'#8fc4de',8],[14,'#ffffff',9]]){x.beginPath();x.ellipse(X,Y,r*k,r*.80*k,0,0,2*pi);x.strokeStyle=c;x.lineWidth=l*k;x.stroke()}for(let i=0;i<14;i++){const t=i/14*2*pi;line(x,[[X+Math.cos(t)*24*k,Y+Math.sin(t)*19*k],[X+Math.cos(t)*100*k,Y+Math.sin(t)*82*k]],'rgba(240,240,234,.75)',2.4*k)}
   const b=[];for(let i=0;i<190;i++){const t=rnd()*2*pi,d=(.12+.86*rnd());b.push([X+Math.cos(t)*110*k*d,Y+Math.sin(t)*88*k*d,3+5*rnd(),4+24*rnd()**2*(1.2-d)])}b.sort((p,q)=>p[1]-q[1]);for(const [p,q,z,t] of b){const c=['#f2f5f5','#c3d0d8','#9fb4c2','#dccdb0','#79b4cc'][(p*7|0)%5];x.fillStyle=c;x.fillRect(p,q-t*k,z*k,t*k);x.fillStyle='rgba(22,38,58,.42)';x.fillRect(p+z*k*.62,q-t*k,z*k*.38,t*k);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(p,q-t*k-1.2,z*k,1.2)}}
  isle(w*.25,h*.50,1,1);isle(w*.75,h*.52,1,4);isle(w*.50,h*.42,.62,2);isle(0,h*.42,.62,6);isle(w,h*.42,.62,6);for(const [p,q,k] of [[.38,.70,.26],[.62,.74,.30],[.12,.20,.28],[.88,.22,.26],[.60,.17,.22]])isle(w*p,h*q,k,p*9)
  for(const [a,b,c,d] of [[.35,.47,.44,.43],[.56,.43,.65,.48],[.85,.47,.95,.43],[.05,.43,.15,.47],[.31,.66,.37,.69],[.66,.72,.70,.66]])line(x,[[w*a,h*b],[w*c,h*d]],'#f0e2c0',4);for(let i=0;i<26;i++){const p=w*rnd(),q=h*(.12+.76*rnd());ell(x,p,q,5,1.8,'#f6fafc');line(x,[[p-5,q],[p-18,q+3]],'rgba(255,255,255,.4)',1.6)}})
 a.cell('夜景',980,640,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#0e5a74'],[.36,'#0d3a56'],[1,'#04121f']);x.fillRect(0,0,w,h);for(let i=0;i<620;i++){const b=h*(.34+.6*rnd()**1.4),s=1.5+4*(b/h);x.fillStyle=['rgba(255,214,130,.85)','rgba(255,150,60,.8)','rgba(230,250,255,.8)','rgba(120,230,240,.75)'][i%4];x.fillRect(w*rnd(),b,s*1.6,s)}for(let i=0;i<60;i++){const p=w*rnd(),q=h*(.38+.36*rnd());x.fillStyle='rgba(6,20,32,.8)';x.fillRect(p,q-30*rnd(),18+20*rnd(),h*.2)}x.save();x.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const y=h*(.52+.46*rnd());x.beginPath();x.moveTo(-10,y);x.bezierCurveTo(w*.3,y-60*rnd()-20,w*.5,y+50,w+10,y-h*.18*rnd());x.strokeStyle=['rgba(70,245,255,.75)','rgba(150,255,255,.5)','rgba(40,190,230,.6)'][i%3];x.lineWidth=2+7*rnd();x.stroke()}x.restore()})
 a.cell('金粉',760,560,(x,w,h)=>{x.fillStyle=grad(x,0,0,w,h,[0,'#5a4a56'],[.55,'#4a3148'],[1,'#7c6a58']);x.fillRect(0,0,w,h);x.save();x.globalCompositeOperation='lighter';for(let i=0;i<1500;i++){const t=rnd(),p=w*(.16+.5*t+.10*Math.sin(t*9)+(rnd()-.5)*.34*(1-t*.5)),q=h*(1-t*.96)+(rnd()-.5)*70,s=1+4*rnd()**3;ell(x,p,q,s,s,`rgba(255,${180+60*rnd()|0},${70+90*rnd()|0},${.25+.7*rnd()})`)}for(let i=0;i<54;i++){const b=h*(.5+.5*rnd()),p=w*rnd();x.beginPath();x.moveTo(p,b);x.quadraticCurveTo(p+40,b-150,p+110*rnd(),b-260*rnd()-40);x.strokeStyle='rgba(255,190,80,.35)';x.lineWidth=2;x.stroke()}x.restore()})
 a.cell('KOBELCO',560,120,(x,w,h)=>write(x,'KOBELCO',w/2,h*.83,112,'#fdfef4',{align:'center',weight:900,family:'"Arial Black","Helvetica Neue",sans-serif',width:w-16}))
 a.cell('壁の絵',1000,340,(x,w,h)=>{const c='#f6fafc';for(const [p,q,s] of [[.10,.20,60],[.24,.14,46]])cloud(x,w*p,h*q,s,c,seeded(5+q*100));const l=(...p)=>line(x,p,c,5);x.strokeStyle=c;x.lineWidth=5;x.strokeRect(w*.66,h*.16,76,40);l([w*.655,h*.29],[w*.75,h*.29],[w*.735,h*.35],[w*.67,h*.35],[w*.655,h*.29]);for(let i=0;i<3;i++){x.strokeRect(w*.545+i*30,h*.17,24,60);ell(x,w*.545+i*30+12,h*.16,12,8,c)}l([w*.53,h*.36],[w*.64,h*.36]);line(x,[[w*.02,h*.52],[w*.62,h*.46],[w*.96,h*.52]],'#cfd8de',5);line(x,[[w*.02,h*.555],[w*.62,h*.50],[w*.96,h*.56]],'#cfd8de',4);for(let i=0;i<9;i++)line(x,[[w*(.08+.1*i),h*.505],[w*(.08+.1*i),h*.56]],'#aab6be',4)
  halo(x,w*.30,h*.72,84,[0,'rgba(60,240,190,.0)'],[.55,'rgba(60,240,190,.95)'],[.72,'rgba(60,240,190,.85)'],[.8,'rgba(60,240,190,0)'],[1,'rgba(60,240,190,0)']);line(x,[[w*.30-26,h*.72+16],[w*.30+4,h*.72-20],[w*.30+28,h*.72+20]],'#8ffbe0',8)})
 a.cell('並行',900,290,(x,w,h)=>{const q=[[60,4],[w-60,4],[w-4,h/2],[w-60,h-4],[60,h-4],[4,h/2]];poly(x,q,'#7a6a60');poly(x,q.map(([a,b])=>[w/2+(a-w/2)*.965,h/2+(b-h/2)*.89]),'#0c0c0e');write(x,'PARALLEL TOUR',w/2,h*.46,82,'#fff',{align:'center',weight:800,family:'"Eurostile","Arial Black",sans-serif',width:w*.68});write(x,'JOURNEY INTO THE POSSIBILITIES OF THE FUTURE',w/2,h*.58,27,'#fff',{align:'center',width:w*.68});poly(x,[[w*.41,h*.70],[w*.59,h*.70],[w*.625,h*.90],[w*.375,h*.90]],'#f6f4ee');x.fillStyle='rgba(60,50,40,.45)';x.fillRect(w*.44,h*.795,w*.12,6)})
 a.cell('白い箱',760,380,(x,w,h)=>{x.fillStyle='#aeb4bc';x.fillRect(0,0,w,h);const m=w*.13,t=h*.20;poly(x,[[0,0],[w,0],[w-m,t],[m,t]],'#8f959d');poly(x,[[0,h],[w,h],[w-m,h-t],[m,h-t]],'#d5d9de');poly(x,[[0,0],[m,t],[m,h-t],[0,h]],'#9aa1a9');poly(x,[[w,0],[w-m,t],[w-m,h-t],[w,h]],'#c2c7cd');x.fillStyle='#b9bfc6';x.fillRect(m,t,w-2*m,h-2*t);for(const [p,q,r] of [[.60,.50,23],[.80,.42,40]]){ell(x,w*p,h*q+r*1.2,r*.9,r*.2,'rgba(70,76,84,.35)');halo(x,w*p,h*q,r,[0,'#fff'],[.9,'#e2e5e8'],[1,'rgba(180,186,194,0)']);for(const e of [-.3,.3])ell(x,w*p+e*r,h*q-r*.1,r*.12,r*.16,'#3a3f46')}})
 a.cell('五面',1300,300,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#3f9fe4'],[1,'#d8eefa']);x.fillRect(0,0,w,h);for(let i=0;i<24;i++)cloud(x,w*rnd(),h*(.1+.4*rnd()),40,'rgba(255,255,255,.85)',rnd);for(let i=0;i<60;i++){const l=16+34*rnd(),t=h*(.25+.4*rnd());x.fillStyle=['#dfe8ee','#9fb8c8','#c8d8e0','#7f9cb0'][i%4];x.fillRect(w*rnd(),t,l,h-t)}for(let i=0;i<9;i++)leaves(x,w*rnd(),h*.95,44,['#4f9a4a','#76b85a'],rnd,24)
  x.fillStyle='#121316';for(let i=1;i<5;i++)x.fillRect(w*i/5-7,0,14,h);x.fillRect(0,0,w,12);x.fillRect(0,h-12,w,12)})
 a.cell('水中文',820,190,(x,w,h)=>{write(x,'未来の水中工事',w/2,h*.55,96,'#2b3f74',{align:'center',weight:800});write(x,'Underwater construction of the future',w/2,h*.82,38,'#2b4a80',{align:'center',weight:600})})
 a.cell('青木',560,90,(x,w,h)=>{poly(x,[[20,70],[52,16],[84,70],[68,70],[52,42],[36,70]],'#233c74');write(x,'青木あすなろ建設',100,64,50,'#24345c',{width:w-110})})
 a.cell('珊瑚',1000,560,(x,w,h)=>{const fan=(a,b,s,c,n)=>{for(let i=0;i<n;i++){let p=a+(rnd()-.5)*s*.3,q=b,t=-pi/2+(rnd()-.5)*1.7;const l=[[p,q]];for(let j=0;j<6;j++){t+=(rnd()-.5)*.6;p+=Math.cos(t)*s*.16;q+=Math.sin(t)*s*.16;l.push([p,q])}line(x,l,c[i%c.length],4+9*rnd());ell(x,p,q,7,7,c[(i+1)%c.length])}};fan(w*.62,h*.98,330,['#e78ab4','#d86a9c','#f2a8c8','#c05a94'],150);fan(w*.86,h*.99,200,['#8a5ac0','#a87ad8','#6a48a8'],60);fan(w*.12,h*.99,210,['#7ad8d0','#4ab0b8','#a8eee0'],36);fan(w*.34,h*.99,170,['#8ab84a','#a8cc5a','#5f9a3c'],44);for(let i=0;i<9;i++)ell(x,w*(.36+.12*rnd()),h*(.90+.06*rnd()),34,24,['#7ac06a','#a8d87a','#5a9ab0'][i%3]);for(const [p,q,s] of [[.80,.28,1.2],[.90,.44,.9],[.74,.52,.8]]){x.save();x.translate(w*p,h*q);x.scale(s,s);ell(x,0,0,50,25,'#f28a2a');poly(x,[[-44,0],[-78,-24],[-78,24]],'#f28a2a');for(const e of [-20,14]){x.fillStyle='#fff';x.fillRect(e-7,-24,14,48)}ell(x,32,-5,5,5,'#111');x.restore()}})
 a.cell('解説',980,360,(x,w,h)=>{x.fillStyle=grad(x,0,0,w,h,[0,'#e2ecf8'],[.4,'#3c64c4'],[1,'#15329c']);x.fillRect(0,0,w,h);const box=(p,q,l,t)=>{x.strokeStyle='#58c4ec';x.lineWidth=4;x.strokeRect(w*p,h*q,w*l,h*t);x.fillStyle='#58c4ec';x.fillRect(w*p+10,h*q+8,w*l*.42,18);bars(x,w*p+10,h*q+38,w*l-22,Math.floor(h*t/19)-2,17,7,'rgba(255,255,255,.72)',rnd)};box(.05,.16,.27,.34);box(.05,.56,.24,.36);box(.70,.16,.26,.34);box(.68,.56,.28,.36);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(w*.06,h*.05,w*.86,13);x.save();x.translate(w*.50,h*.80);x.fillStyle='#f2c22a';x.fillRect(-62,-34,104,34);x.fillRect(-44,-66,70,34);x.fillStyle='#3a3a30';for(let i=0;i<5;i++)ell(x,-50+i*21,-4,8,8,'#7a6414');line(x,[[14,-66],[18,-190]],'#f2c22a',8);line(x,[[18,-190],[-40,-66]],'#f2c22a',2);poly(x,[[-62,-30],[-104,-26],[-108,2],[-66,0]],'#d8a81e');x.restore();x.fillStyle='#fff';x.fillRect(w*.42,h*.18,54,54);for(let i=0;i<60;i++){x.fillStyle='#111';if(rnd()>.4)x.fillRect(w*.42+4+(i%8)*6,h*.18+4+(i>>3)*6,5,5)}})
 a.cell('KOMATSU',330,80,(x,w,h)=>write(x,'KOMATSU',w/2,h*.82,74,'#20308c',{align:'center',weight:900,family:'"Arial Black",sans-serif',width:w-12}))
 a.cell('Kubota',430,130,(x,w,h)=>write(x,'Kubota',w/2,h*.76,118,teal,{align:'center',weight:800,family:'"Avenir Next","Futura",sans-serif',width:w-16}))
 a.cell('Kubota白',230,64,(x,w,h)=>write(x,'Kubota',w/2,h*.76,58,'#eef0f1',{align:'center',weight:800,family:'"Avenir Next","Futura",sans-serif',width:w-10}))
 a.cell('卓',1240,680,(x,w,h)=>aerial(x,w,h,rnd))
 a.cell('操作',300,190,(x,w,h)=>{x.fillStyle='#0e8296';x.fillRect(0,0,w,h);write(x,'アグリAIの起動まで',16,h*.80,23,'#e8fbff');x.fillStyle='#e6f2f4';x.fillRect(w*.52,h*.10,w*.42,h*.48);bars(x,w*.57,h*.24,w*.30,2,22,8,'#4aa8b8',rnd)})
 a.cell('操作2',220,190,(x,w,h)=>{x.fillStyle='#27a05a';x.fillRect(0,0,w,h);write(x,'30',w/2,h*.72,96,'#fff',{align:'center'})})
 a.cell('種文',560,860,(x,w,h)=>{const c='#2e3338';write(x,'未来の種は、',20,60,54,c,{weight:800});write(x,'いまにある。',20,122,54,c,{weight:800});write(x,'We hold the seeds of tomorrow.',20,154,21,c,{weight:600});['野菜も、お米も、小麦も、','今日種をまいたら明日収穫できるものではないように、','農業とはすぐに答えが出るものではありません。','気候変動、食料問題をはじめ、','農業が抱えているさまざまな課題。','それらを解決し、よりよい未来をつくる','その種は「いま」にあります。'].forEach((t,i)=>write(x,t,20,232+i*34,21,c,{weight:600}));bars(x,20,476,330,7,34,11,'rgba(46,51,56,.55)',rnd);bars(x,20,716,360,9,15,5,'rgba(46,51,56,.42)',rnd)})
 a.cell('種箱',1160,620,(x,w,h)=>{x.fillStyle='#f6efc9';x.fillRect(0,0,w,h);const bag=(a,b,c)=>{x.fillStyle=c;x.fillRect(a,b,34,26);line(x,[[a+10,b],[a+10,b-7],[a+24,b-7],[a+24,b]],c,4);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(a+9,b+9,16,8)};for(let r=0;r<11;r++){for(let c=0;c<6;c++)bag(38+c*63,34+r*53,'#14897e');for(let c=0;c<6;c++)bag(w-398+c*63,34+r*53,rnd()<.55?'#14897e':['#e8b49a','#f0c8a8','#c8785a'][(rnd()*3)|0])}
  write(x,'私が育てる、未来の種',w*.5,58,30,'#2e3338',{align:'center'});write(x,'The seeds of the future that I nurture',w*.5,84,16,'#2e3338',{align:'center'});write(x,'幸せなごはん、未来のいのちのために、',w*.5,122,16,'#2e3338',{align:'center'});write(x,'私たちにできることは何でしょう?',w*.5,146,16,'#2e3338',{align:'center'});x.fillStyle='#fff';x.fillRect(w*.41,176,w*.18,392);write(x,'未来の種は、',w*.5,346,26,teal,{align:'center'});write(x,'いまにある。',w*.5,380,26,teal,{align:'center'});bars(x,w*.44,398,w*.11,1,10,5,'rgba(15,156,148,.5)',rnd)})
 a.cell('食',640,760,(x,w,h)=>{x.fillStyle='#101826';x.fillRect(0,0,w,h);for(let i=0;i<7;i++)poly(x,[[w*.02*i,h*.12],[w*.04*i+20,h*.03],[w*.04*i+60,h*.12]],'rgba(80,96,120,.6)');let n=14;for(let r=0;r<5;r++)for(let c=0;c<3;c++){const a=60+c*188,b=80+r*132;x.strokeStyle='#dfe6ee';x.lineWidth=4;x.strokeRect(a,b,160,92);x.fillStyle='#f4efe2';x.fillRect(a+7,b+7,146,78);for(let i=0;i<16;i++)ell(x,a+20+120*rnd(),b+18+56*rnd(),13+8*rnd(),9+6*rnd(),['#d8483a','#5a9a3c','#f0c04a','#c87838','#f4efe2','#8a4a2a'][(rnd()*6)|0]);if(c===0)write(x,String(n--)+'.',a-4,b-9,21,'#dfe6ee',{align:'left'})}})
 a.cell('想像',560,560,(x,w,h)=>{const c='#2e3338';write(x,'そうぞう',w-232,22,13,c,{align:'center',weight:700});write(x,'想像しよう。',w-14,70,50,c,{align:'right',weight:800});write(x,'食と農業の未来を。',w-14,128,50,c,{align:'right',weight:800});write(x,'Imagine the future of food and agriculture.',w-40,156,19,c,{align:'right',weight:600});bars(x,20,176,280,1,20,12,'rgba(46,51,56,.55)',rnd);bars(x,20,226,360,9,30,11,'rgba(46,51,56,.55)',rnd)})
 a.cell('機体札',430,210,(x,w,h)=>{x.fillStyle='#f3f5f4';x.fillRect(0,0,w,h);x.fillStyle=teal;x.fillRect(14,20,8,34);write(x,'汎用プラットフォームロボット Type: V',30,42,19,'#2e3338',{width:w-44});bars(x,30,64,210,7,17,6,'rgba(46,51,56,.55)',rnd);x.fillStyle='#4a3a38';x.fillRect(262,66,150,112);x.fillStyle='#d8482c';x.fillRect(296,108,84,12);x.fillStyle='#22262b';x.fillRect(298,120,80,20);ell(x,310,146,13,13,'#111');ell(x,366,146,13,13,'#111')})
 a.cell('機体札S',430,210,(x,w,h)=>{x.fillStyle='#f3f5f4';x.fillRect(0,0,w,h);x.fillStyle=teal;x.fillRect(14,20,8,34);write(x,'汎用プラットフォームロボット Type: S',30,42,19,'#2e3338',{width:w-44});bars(x,30,64,210,7,17,6,'rgba(46,51,56,.55)',rnd);x.fillStyle='#4a4648';x.fillRect(262,66,150,112);x.fillStyle='#17191d';x.fillRect(304,112,68,20);x.fillStyle='#d8482c';x.fillRect(306,106,64,7);for(const [q,r] of [[302,11],[325,8],[351,8],[374,11]])ell(x,q,148-r*.4,r,r,'#0c0c0e')})
 a.cell('壁の説明',900,560,(x,w,h)=>{const c='#2e3338';x.fillStyle=c;write(x,'プラットフォームロボット',20,52,42,c,{weight:800});write(x,'platform robots',20,80,20,c,{weight:600});bars(x,20,116,300,6,22,8,'rgba(46,51,56,.5)',rnd);for(const [a,b] of [[190,300],[260,470]]){x.fillStyle='#23262b';x.fillRect(a,b,140,34);x.fillStyle='#d8482c';x.fillRect(a,b-13,140,14);for(const p of [24,116])ell(x,a+p,b+42,24,24,'#17191d')}for(let r=0;r<4;r++)for(let k=0;k<2;k++){const a=470+k*214,b=36+r*130;x.fillStyle='#f8faf9';x.fillRect(a,b,200,116);x.strokeStyle='#cfd6d4';x.lineWidth=2;x.strokeRect(a,b,200,116);x.fillStyle=teal;x.fillRect(a+8,b+10,5,20);bars(x,a+20,b+14,104,5,18,6,'rgba(46,51,56,.55)',rnd);ell(x,a+164,b+64,22,22,['#5fae4a','#4a8ab8','#d8b03a','#8a9a9a'][(r+k)%4])}})
 a.cell('まちづくり',820,150,(x,w,h)=>{write(x,'Manufacturing and Urban Development',w/2,54,44,'#e8ebee',{align:'center',width:w-20});write(x,'つよく やさしい まちづくり',w/2,124,56,'#e8ebee',{align:'center',width:w-60})})
 a.cell('腰掛札',330,130,(x,w,h)=>{x.fillStyle='#c9b08a';x.fillRect(0,0,w,h);write(x,'この椅子は CO₂を吸収する',w/2,54,24,'#5a4630',{align:'center'});write(x,'コンクリートで作られています',w/2,94,22,'#5a4630',{align:'center'})})
 a.cell('非常口',220,110,(x,w,h)=>exitSign(x,w,h))
 return a.finish()
}

export function hallSouth({s,p,g,lights,rect,mobile}){
 const room=[onLine(lineB[1],143),at(952.6,143),at(952.6,219),onLine(lineB[1],219)],spots=[],screens=[]
 kobelco();parallel();underwater();kubota()
 {const a=at(712,140.4),b=at(738,140.4);s.bar([a[0],a[1]],[b[0],b[1]],4.62,5.35,.06,[.05,.052,.06],K.gloss);p.board([a[0]+.1,a[1]+.035],[b[0]-.1,b[1]+.035],4.66,5.30,rect['まちづくり'],[1.0,1.0,1.0],2);p.board([b[0]-.1,a[1]-.035],[a[0]+.1,a[1]-.035],4.66,5.30,rect['まちづくり'],[1.0,1.0,1.0],2);s.box(a[0],b[0],4.60,4.62,a[1]-.05,a[1]+.05,[1.9,1.8,1.55],K.glow);for(const u of [a[0]+.4,b[0]-.4])s.rod([u,5.35,a[1]],[u,6.4,a[1]],.012,steel,0,4)}
 lights(room,{spots,screens})

 // ⑫ 神戸製鋼所。街を映す球、青い光の輪、白い曲面壁と八の字の窓。
 function kobelco(){
  s.flat(ats([[675.6,144.4],[716.4,144.4],[716.4,153.6],[709,160],[708.6,168],[718,176.4],[730,176],[739,184],[738.6,195.6],[727,203],[716,198.6],[705,197.4],[697,199.5],[686,198.6],[677.6,191]]),F+.003,[.062,.066,.078],K.floor)
  s.ribbon(smooth(ats([[676,186.6],[684,190.4],[694,190],[704,190.6],[714,195.4]])),F+.004,F+.012,[.4,.8,1.7],K.glow)
  const c=at(688,159),O=place(c[0],c[1]),blue=[.58,.62,.72];s.lathe(O,[[1.65,.03],[1.63,.07],[1.47,.80],[1.43,.86],[1.24,.86],[1.04,.67]],blue,K.gloss,56);s.lathe(O,[[1.63,0],[1.70,.03]],[1.45,1.30,.66],K.glow,56);s.lathe(O,[[1.04,.675],[0,.66]],[.72,.55,.26],K.chrome,40)
  const rnd=seeded(31);for(let i=0;i<(mobile?60:170);i++){const a=rnd()*2*pi,r=.99*Math.sqrt(rnd());s.disc([c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)],.008+.014*rnd(),F+.684,[1.5,1.15,.5],K.glow,4)}
  s.rod(O(0,.64,0),O(0,1.06,0),.060,[.62,.64,.67],K.metal,14,.085);const R=rect['球'],r=.81,cy=1.80;p.grid((x,t)=>{const a=x*2*pi+pi*.5,b=(t-.5)*pi;return O(r*Math.cos(b)*Math.cos(a),cy+r*Math.sin(b),r*Math.cos(b)*Math.sin(a))},40,22,[.95,.95,.95],0,(x,t)=>[2+R[0]+(R[2]-R[0])*x,R[1]+(R[3]-R[1])*t])
  {const M=place(c[0],c[1],[-1,-.14]),k=rect['KOBELCO'],z=y=>1.63-.16*(y-.07)/.73;p.sheet([M(.47,.21,z(.21)+.010),M(-.47,.21,z(.21)+.010),M(-.47,.44,z(.44)+.010),M(.47,.44,z(.44)+.010)],k,[1.55,1.6,1.4],2);s.face([M(.55,.15,z(.15)-.004),M(-.55,.15,z(.15)-.004),M(-.55,.50,z(.50)-.004),M(.55,.50,z(.50)-.004)],[.045,.05,.06],K.gloss);for(const [a,b,m,n] of [[-.57,.57,.13,.155],[-.57,.57,.495,.52],[-.57,-.545,.13,.52],[.545,.57,.13,.52]])s.face([M(b,m,z(m)+.006),M(a,m,z(m)+.006),M(a,n,z(n)+.006),M(b,n,z(n)+.006)],[.30,.33,.40],K.metal)}
  for(const [x,y,h,r,e] of [[690.3,159,3.06,1.37,.17],[699.4,167.6,3.2,.66,0],[701.3,182.4,3.2,.78,0]]){const q=at(x,y),o=Array.from({length:41},(_,i)=>[q[0]+r*Math.cos(i/40*2*pi),h-e*Math.cos(i/40*2*pi),q[1]+r*Math.sin(i/40*2*pi)]);s.pipe(o,.030,[.12,.70,1.75],K.glow,6);for(let i=0;i<3;i++)s.rod(o[i*13],[o[i*13][0],6.2,o[i*13][2]],.004,steel,0,3)}
  // 背の高い曲面壁。外側に金色の粒の映像。
  const G=rect['金粉'],wallT=smooth(tall,.25),qt=track(wallT);p.ribbon(wallT.map((q,i)=>qt.at(qt.s[i],.09)),F+.02,4.32,[.95,.95,.95],0,(x,t)=>[2+G[0]+(G[2]-G[0])*x,G[1]+(G[3]-G[1])*t]);s.ribbon(wallT.map((q,i)=>qt.at(qt.s[i],-.09)),F,4.32,[.62,.60,.60],K.gloss);s.ribbon(wallT.map((q,i)=>qt.at(qt.s[i],0)),4.30,4.34,[.7,.7,.72],0)
  for(const t of [0,qt.length]){const a=qt.at(t,.09),b=qt.at(t,-.09);s.wall(a,b,F,4.32,[.66,.66,.68],K.gloss)}
  // 夜の街の弧の画面。
  const arc=smooth(ledArc,.22),qa=track(arc),N=rect['夜景'];p.ribbon(arc.map((q,i)=>qa.at(qa.s[i],.06)),F+.10,4.25,[1,1,1],0,(x,t)=>[2+N[0]+(N[2]-N[0])*x,N[1]+(N[3]-N[1])*t]);s.ribbon(arc.map((q,i)=>qa.at(qa.s[i],-.10)),F,4.32,ink,K.gloss);screens.push([qa.at(0,.1),qa.at(qa.length,.1),4,[.10,.38,.46]],[qt.at(qt.length*.1,.12),qt.at(qt.length*.9,.12),4,[.40,.28,.22]])
  // 白い壁。西へ向かって低くなり、八の字にくり抜く。
  const low=smooth(lowWall,.12),q=track(low),L=q.length,top=x=>x<.2?.05:Math.min(3.74,.06+3.7*Math.sin(Math.min(1,(x-.2)/5.6)*pi/2)**.72),holes=[[4.45,1.96,.93],[6.05,2.10,.86]],inside=(x,y,e=0)=>holes.some(([a,b,r])=>(x-a)**2+(y-b)**2<(r+e)**2)||Math.abs(x-5.25)<.42&&Math.abs(y-2.03)<.52+e
  const pale=[.70,.735,.80],nx=mobile?54:110,ny=mobile?16:32
  // 北側（観覧側）が負の側。
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=L*i/nx,b=L*(i+1)/nx,m=(a+b)/2,y=t=>F+(top(m)-F)*t,y0=y(j/ny),y1=y((j+1)/ny);if(inside(m,(y0+y1)/2,.02))continue;const A=q.at(a),B=q.at(b),t0=F+(top(a)-F)*j/ny,t1=F+(top(b)-F)*j/ny,t2=F+(top(b)-F)*(j+1)/ny,t3=F+(top(a)-F)*(j+1)/ny;s.face([[A[0],t0,A[1]],[B[0],t1,B[1]],[B[0],t2,B[1]],[A[0],t3,A[1]]],pale,K.gloss)}
  s.ribbon(low.map((_,i)=>q.at(q.s[i],-.02)),x=>top(x)-.012,x=>top(x)+.05,[.86,.88,.92],K.gloss)
  // 窓の縁。輪郭に沿う幅のある帯と、奥への見込み。
  const rim=[];for(let i=0;i<=80;i++){const t=i/80*2*pi,o=[5.25,2.03],d=[Math.cos(t),Math.sin(t)];let k=.2;while(k<2.4&&inside(o[0]+d[0]*k,o[1]+d[1]*k))k+=.012;rim.push([o[0]+d[0]*k,o[1]+d[1]*k,d])}
  for(let i=1;i<rim.length;i++){const [a,b,d]=rim[i-1],[c,e,f]=rim[i],P=(x,y,o)=>{const z=q.at(x,o);return [z[0],y,z[1]]};s.face([P(a-d[0]*.02,b-d[1]*.02,-.014),P(c-f[0]*.02,e-f[1]*.02,-.014),P(c+f[0]*.15,e+f[1]*.15,-.012),P(a+d[0]*.15,b+d[1]*.15,-.012)],[.84,.86,.90],K.gloss);s.face([P(a,b,-.01),P(c,e,-.01),P(c,e,.62),P(a,b,.62)],[.30,.33,.40],K.gloss)}
  // 窓の奥：管とレールを張り巡らせた球の機械。
  const M=(x,y,o)=>{const z=q.at(x,o);return [z[0],y,z[1]]};for(let i=0;i<10;i++){const a=3.3+.4*i;s.face([M(a,.7,.70),M(a+.4,.7,.70),M(a+.4,3.3,.70),M(a,3.3,.70)],[.018,.020,.030])}
  const tone=[[.62,.64,.68],[.62,.64,.68],[.44,.46,.52],[.80,.42,.16],[.20,.55,.62]];for(let i=0;i<(mobile?70:190);i++){const x=3.4+3.7*rnd(),y=.95+2.2*rnd(),o=.14+.46*rnd(),v=i%3;s.rod(M(x,y,o),v===0?M(x,Math.min(3.2,y+.3+.8*rnd()),o):v===1?M(x+.3+.8*rnd(),y+(rnd()-.5)*.22,o+(rnd()-.5)*.2):M(x+(rnd()-.5)*.3,y,Math.min(.66,o+.3)),.007+.010*rnd(),tone[i%5],K.metal,5,undefined,false)}
  for(let i=0;i<(mobile?14:38);i++){const x=3.5+3.4*rnd(),y=1.1+1.9*rnd(),o=.16+.4*rnd(),c=[[1.5,.55,.2],[.2,1.5,1.2],[1.5,.6,1.1],[.4,.8,2.0],[1.6,1.5,1.2]][i%5];if(i%2)s.orb(M(x,y,o),.022+.02*rnd(),[.75,.77,.80],K.chrome,8);else{const a=M(x,y,o),b=M(x+.14+.16*rnd(),y+.10,o);s.face([a,[b[0],a[1],b[2]],b,[a[0],b[1],a[2]]],c,K.glow)}}
  for(let i=0;i<4;i++){const x=3.7+i*.85,y=1.5+.5*(i%2),o=.34,n=26,ring=Array.from({length:n+1},(_,j)=>M(x+.24*Math.cos(j/n*2*pi),y+.24*Math.sin(j/n*2*pi),o));s.pipe(ring,.010,[.72,.74,.78],K.metal,5);for(let j=0;j<6;j++)s.rod(ring[j*4],M(x,y,o),.004,[.6,.62,.66],K.metal,3)}
  spots.push([q.at(5.2,.35),1.2,.75,[.70,.66,.72]])
  // 壁面の絵と雲、右下の砂山と白い掘削機。
  {const r=rect['壁の絵'];p.grid((x,t)=>{const a=3.0+5.6*x,z=q.at(8.7-(a-3.0)*1,-.02);return [z[0],2.62+1.0*t*Math.min(1,(top(8.7-(a-3))-2.62)/1.05),z[1]]},24,1,[1.15,1.15,1.2],0,(x,t)=>[r[2]+(r[0]-r[2])*(1-x),r[1]+(r[3]-r[1])*t])}
  {const e=at(681.6,190.4),O=place(e[0],e[1],[.3,-1]),snow=[.66,.70,.78];s.grid((x,t)=>{const a=x*2*pi,w=.98*t,n=.05*Math.sin(a*7+t*9)+.04*Math.sin(a*13);return O(w*Math.cos(a)*(1+n),Math.max(0,.62*(1-t)**1.25+n*(1-t)),w*Math.sin(a)*.86*(1+n))},30,7,snow,K.stone,null,true);for(let i=0;i<34;i++){const a=rnd()*2*pi,w=.35+.6*rnd();s.box(-.03,.03+.04*rnd(),0,.05,-.03,.03,snow,K.stone,(x,y,z)=>O(w*Math.cos(a)+x,.55*(1-w)**1.2+y,.86*w*Math.sin(a)+z))}
   const X=place(e[0]-.05,e[1]-.02,[.95,-.3],F+.34);for(const x of [-.26,.26]){s.box(x-.085,x+.085,0,.17,-.40,.40,snow,K.gloss,X);for(const z of [-.38,.38])s.rod(X(x-.085,.085,z),X(x+.085,.085,z),.085,snow,K.gloss,10)}s.box(-.30,.30,.18,.46,-.38,.30,snow,K.gloss,X);s.box(-.28,-.02,.46,.74,-.06,.30,snow,K.gloss,X);const boom=[[.12,.40,.28],[.12,1.02,.62],[.12,.70,1.10],[.12,.34,1.02]];for(let i=1;i<4;i++)s.rod(X(...boom[i-1]),X(...boom[i]),.055,snow,K.gloss,4,.045);s.lathe((x,y,z)=>X(.12+y-.16,.26+x*.9,1.0+z*.9),[[.16,0],[.16,.32]],snow,K.gloss,9,.62)}
  // 曲面の台と、光る透明な街。
  {const a0=7.6,a1=12.4,n=22,edge=Array.from({length:n+1},(_,i)=>{const t=i/n;return q.at(a0+(a1-a0)*t,-.12-.86*Math.sin(Math.min(1,t*1.25)*pi*.5)*(t<.86?1:1-(t-.86)/.14*.55))}),in0=Array.from({length:n+1},(_,i)=>q.at(a0+(a1-a0)*i/n,-.02));s.ribbon(edge,F,.93,[.66,.70,.78],K.gloss);s.ribbon(edge,.93,.955,[.20,1.0,1.25],K.glow);for(let i=0;i<n;i++)s.face([edge[i],edge[i+1],in0[i+1],in0[i]].map(([u,v])=>[u,.95,v]),[.80,.86,.92],K.gloss)
   for(let i=0;i<(mobile?26:64);i++){const t=.06+.88*rnd(),k=.14+.68*rnd(),i0=Math.min(n-1,Math.floor(t*n)),e=edge[i0],b=in0[i0],u=e[0]+(b[0]-e[0])*k,v=e[1]+(b[1]-e[1])*k,w=.035+.05*rnd(),h=.07+.34*rnd()*(.4+k);g.box(u-w,u+w,.955,.955+h,v-w,v+w,[.70,.95,1.05],[0,.20]);s.box(u-w,u+w,.955,.963,v-w,v+w,[.24,1.05,1.3],K.glow);if(i%4===0)s.box(u-w*.6,u+w*.6,.965,.965+h*.7,v-w*.6,v+w*.6,[.62,.72,.80],K.gloss)}
   const m=in0[n>>1];spots.push([[m[0],m[1]-.6],1.1,.85,[.35,.75,.95]])}
  {const a=q.at(12.9,-.03),b=q.at(11.5,-.03);p.board(a,b,2.02,2.32,rect['KOBELCO'],[1.6,1.6,1.45],2);for(let i=0;i<14;i++){const x=11.3+1.5*rnd(),y=2.5+1.0*rnd(),z=q.at(x,-.05),w=.05+.08*rnd();s.box(z[0]-w,z[0]+w,y,y+w*2,z[1]-.05,z[1]+.03,[.56,.60,.68],K.gloss)}}
  spots.push([at(694,176),4.2,.62,[.16,.34,.92]],[at(708,188),3.4,.60,[.18,.38,.95]],[at(684,148),3.0,.30,[.20,.36,.70]],[at(728,188),3.0,.34,[.5,.62,.75]],[c,1.9,.75])
 }

 // ⑭ CPコンクリートコンソーシアム。六角の板を張った門と、五面の車窓。
 function parallel(){
  const x0=at(716.6,0)[0],x1=at(743.2,0)[0],y=at(0,153.8)[1],back=at(0,170.4)[1],w=x1-x0,gate=[at(725.4,0)[0],at(734.8,0)[0]],h=3.42,taupe=[.56,.49,.445],dark=[.045,.044,.05]
  // 開口は上隅を落とした台形。
  const mid=(gate[0]+gate[1])/2,mouth=[[-1.34,F],[-1.28,2.02],[-.84,2.58],[.84,2.58],[1.28,2.02],[1.34,F]].map(([a,b])=>[mid+a,b]),outer=[[x0,F],[x0,h],[x1,h],[x1,F]]
  for(const z of [y,y+.30])s.plate([...outer,...mouth.slice().reverse()],.03,(a,b,c)=>[a,b,z-c],z===y?taupe:dark,z===y?K.stone:0);for(let i=1;i<mouth.length;i++){const a=mouth[i-1],b=mouth[i];s.face([[a[0],a[1],y-.03],[b[0],b[1],y-.03],[b[0],b[1],y+.32],[a[0],a[1],y+.32]],[.26,.32,.44],K.metal)}
  // 板の目地。菱形と六角の大きな板を、左右対称に細い溝で割り付ける。
  const seam=[[[.20,2.94],[1.02,2.94]],[[0,3.20],[.20,2.94],[.50,2.47],[0,1.99],[.34,1.48],[0,1.02]],[[.50,2.47],[.94,2.92]],[[.50,2.47],[.78,2.09],[1.20,2.56]],[[.78,2.09],[1.16,1.62]],[[.78,2.09],[.34,1.48],[.90,1.02],[1.18,1.34]],[[.90,1.02],[.62,.45],[0,1.02]],[[.62,.45],[1.12,.24]],[[.62,.45],[.30,F]]]
  for(const l of seam)for(const m of [u=>x0+u*.76,u=>x1-u*.76])for(let i=1;i<l.length;i++)s.rod([m(l[i-1][0]),l[i-1][1],y-.030],[m(l[i][0]),l[i][1],y-.030],.010,[.045,.038,.035],0,4,.010,false)
  // 開口を縁取る厚い黒い枠。
  for(let i=1;i<mouth.length;i++){const a=mouth[i-1],b=mouth[i];s.rod([a[0],a[1],y-.02],[b[0],b[1],y-.02],.075,[.035,.036,.042],K.gloss,4)}
  p.board([x1-.74,y-.105],[x0+.74,y-.105],2.67,3.41,rect['並行'],[1.0,1.0,1.0],2);s.bar([x0+1.06,y-.070],[x1-1.06,y-.070],2.73,3.36,.05,[.09,.085,.085],K.gloss)
  s.box(x0-.02,x1+.02,3.44,5.02,y+.02,y+.75,[.045,.046,.05],K.gloss);for(const [a,b,c,d] of [[x0-.02,x1+.02,3.44,3.52],[x0-.02,x1+.02,4.94,5.02],[x0-.02,x0+.07,3.44,5.02],[x1-.07,x1+.02,3.44,5.02]])s.box(a,b,c,d,y-.06,y+.03,[.62,.64,.62],K.gloss);p.board([x1-.07,y-.005],[x0+.07,y-.005],3.52,4.94,rect['白い箱'],[.72,.72,.72],2);screens.push([[x1,y-.1],[x0,y-.1],1.4,[.42,.44,.47]])
  // 案内の板は、門に向かって右（西）。
  s.box(mid-1.96,mid-1.44,1.00,2.04,y-.05,y-.02,[.05,.05,.055],K.gloss);s.face([[mid-1.48,1.04,y-.056],[mid-1.92,1.04,y-.056],[mid-1.92,2.00,y-.056],[mid-1.48,2.00,y-.056]],[.52,.58,.60],K.glow)
  // 内部：暗い船室、五枚の車窓、六角の腰掛け。
  const a=[x0+.05,y+.3],b=[x1-.05,y+.3],c=[x1-.05,back],d=[x0+.05,back],room=[a,b,c,d];s.flat(room,F+.004,[.115,.112,.12],K.floor);s.flat(room,3.30,[.03,.03,.035]);s.wall(b,c,F,3.3,dark,K.gloss);s.wall(c,d,F,3.3,dark,K.gloss);s.wall(d,a,F,3.3,dark,K.gloss)
  const five=Array.from({length:11},(_,i)=>{const t=i/10;return [d[0]+.35+(c[0]-d[0]-.7)*t,back-.10-.42*(2*t-1)**2]}).reverse(),V=rect['五面'];p.ribbon(five,1.10,2.22,[1,1,1],0,(x,t)=>[2+V[0]+(V[2]-V[0])*x,V[1]+(V[3]-V[1])*t]);const qf=track(five);for(const [m,n] of [[1.02,1.10],[2.22,2.30]])s.ribbon(five.map((_,i)=>qf.at(qf.s[i],.02)),m,n,[.09,.09,.10],K.gloss)
  for(const [m,n] of [[a,d],[b,c]])s.box(m[0]-.03,m[0]+.03,1.0,1.03,m[1]+.3,n[1]-.3,[.35,.65,1.5],K.glow)
  stools.forEach(([x,z],i)=>{const o=at(x,z),hexa=Array.from({length:6},(_,k)=>[o[0]+.215*Math.cos(k*pi/3+.2*i),o[1]+.215*Math.sin(k*pi/3+.2*i)]);s.prism(hexa,F,.455,[.55,.50,.46],K.stone);for(let k=0;k<6;k++){const e=hexa[k],f=[o[0]+(e[0]-o[0])*.76,o[1]+(e[1]-o[1])*.76];s.disc(f,.018,.458,[.36,.34,.32],0,8)}p.sheet([[o[0]-.105,.459,o[1]+.045],[o[0]+.105,.459,o[1]+.045],[o[0]+.105,.459,o[1]-.045],[o[0]-.105,.459,o[1]-.045]],rect['腰掛札'],[1.2,1.2,1.2])})
  lights(room,{screens:[[qf.at(0),qf.at(qf.length),1.1,[.55,.70,.80]]],spots:[[at(730,163),2,.10]]});spots.push([at(730,150),2.4,.5])
 }

 // ⑬ 青木あすなろ建設・小松製作所。海中を映す二面の壁と、水中を進む作業機。
 function underwater(){
  const x0=at(743.9,0)[0],x1=at(772,0)[0],y0=at(0,145.2)[1],y1=at(0,205.6)[1],top=5.1,sea1=(a,b)=>p.face([[a[0],F,a[1]],[b[0],F,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]],[1,1,1],0,[[-2,0],[-2,0],[-2,0],[-2,0]])
  s.bar([x0-.12,y0],[x0-.12,y1],F,top+.04,.2,ink);s.bar([x0,y1+.12],[x1,y1+.12],F,top+.04,.2,ink);sea1([x0,y1],[x0,y0]);sea1([x1,y1],[x0,y1]);screens.push([[x0+.05,y1],[x0+.05,y0],4.6,[.10,.42,.60]],[[x1,y1-.05],[x0,y1-.05],4.6,[.10,.42,.60]])
  p.board([x0+.012,y0+5.6],[x0+.012,y0+2.35],2.35,3.10,rect['水中文'],[1,1,1],2);p.board([x0+.010,y0+3.9],[x0+.010,y0+.15],F+.02,2.12,rect['珊瑚'],[.95,.95,.95],4);p.board([x1-.4,y1-.012],[x1-2.3,y1-.012],2.55,2.86,rect['青木'],[1,1,1],2)
  s.flat([[x0,y0],[x1+.6,y0],[x1+.6,at(0,184)[1]],[x0,at(0,184)[1]]],F+.003,[.03,.10,.20],K.water)
  // 三角の面でできた青い台。
  const base=ats([[744,183.4],[764,180.6],[772,186],[772,205.4],[744,205.4]]),m=[at(757,0)[0],at(0,196)[1]],h=.40,up=base.map(([a,b])=>[m[0]+(a-m[0])*.86,m[1]+(b-m[1])*.84]);for(let i=0;i<5;i++){const j=(i+1)%5;s.face([[base[i][0],F,base[i][1]],[base[j][0],F,base[j][1]],[up[j][0],h,up[j][1]],[up[i][0],h,up[i][1]]],i%2?[.045,.13,.62]:[.035,.10,.50],K.gloss)}s.flat(up,h,[.040,.115,.56],K.gloss)
  const rnd=seeded(9);for(let i=0;i<22;i++){const a=up[(rnd()*5)|0],b=up[(rnd()*5)|0];if(a===b)continue;const t=rnd(),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],d=[m[0]+(rnd()-.5)*2.4,m[1]+(rnd()-.5)*2];s.rod([c[0],h+.004,c[1]],[d[0],h+.004,d[1]],.010,[.32,.72,1.6],K.glow,4,.010,false)}for(let i=0;i<5;i++){const j=(i+1)%5;s.rod([up[i][0],h,up[i][1]],[up[j][0],h,up[j][1]],.012,[.30,.68,1.5],K.glow,4,.012,false)}
  // 傾けた解説板。
  {const a=at(747.6,182),b=at(759.4,180.2),n=[-.14,-1];p.sheet([[b[0]+n[0]*.62,.17,b[1]+n[1]*.62],[a[0]+n[0]*.62,.17,a[1]+n[1]*.62],[a[0],.47,a[1]+.02],[b[0],.47,b[1]+.02]],rect['解説'],[1.05,1.05,1.05],2);s.face([[a[0]+n[0]*.62,F,a[1]+n[1]*.62],[b[0]+n[0]*.62,F,b[1]+n[1]*.62],[b[0]+n[0]*.62,.165,b[1]+n[1]*.62],[a[0]+n[0]*.62,.165,a[1]+n[1]*.62]],[.03,.09,.42],K.gloss)}
  dozer(m[0]-.35,m[1]+.05,h);spots.push([m,2.6,1.05,[1.30,.98,.56]],[at(757,178),1.7,.55,[1.25,.80,.42]],[at(776,196),1.5,.45,[1.25,.80,.42]],[at(757,164),3,.16,[.12,.40,.80]])
  // 梁の上で青く照る、三角の鏡片の集まり。
  {const q=seeded(46),c=[x0+2.9,y0+4.6];for(let i=0;i<26;i++){const a=q()*2*pi,l=1.15*Math.sqrt(q()),o=[c[0]+l*Math.cos(a)*1.25,5.80+.34*q(),c[1]+l*Math.sin(a)],t=q()*2*pi,w=.16+.15*q();s.face([0,1,2].map(k=>{const g=t+k*2.1;return [o[0]+w*Math.cos(g),o[1]+(q()-.5)*.16,o[2]+w*Math.sin(g)]}),[[.04,.34,1.10],[.06,.62,1.45],[.02,.14,.62],[.10,.95,1.60]][i%4],K.glow)}}
  // 奥の黒い布と吊り灯。
  for(let i=0;i<3;i++)truss(s,[x0-.2,y0+1.2+3.2*i],[x1+.5,y0+1.2+3.2*i],5.35,.38,mobile?1.6:.9,[.30,.31,.33],.024)
 }
 function dozer(u,v,h){
  // z が前（東のバケット側）。機体は前下がりに傾く。
  const O=place(u,v,[1,.06],h),k=-.115,M=(x,y,z)=>O(x,(y+.30)*Math.cos(k)+z*Math.sin(k),z*Math.cos(k)-(y)*Math.sin(k)),amber=[1.02,.500,.032],shade=[.80,.392,.028],iron=[.20,.20,.215],glass=[.020,.030,.055],lime=[1.05,1.35,.12]
  for(const x of [-.93,.93]){
   const loop=[];for(const [z,y,r,a,b] of [[1.18,.40,.38,pi/2,-pi/2],[-1.42,.46,.44,-pi/2,-3*pi/2]])for(let i=0;i<=8;i++){const t=a+(b-a)*i/8;loop.push([z+r*Math.cos(t),y+r*Math.sin(t)])}
   const q=track([...loop,loop[0]]),n=mobile?26:44;s.plate(loop.map(([z,y])=>[z*.985,.03+y*.96]),.34,(z,y,w)=>M(x+w,y,z),shade,K.gloss)
   for(let i=0;i<n;i++){const t=q.length*(i+.5)/n,[z,y]=q.at(t),[dz,dy]=q.dir(t),P=(a,b,c)=>M(x+a,y+dy*c+dz*b,z+dz*c-dy*b);s.box(-.27,.27,-.018,.022,-.050,.050,amber,K.gloss,P);s.box(-.27,.27,.022,.060,-.010,.010,shade,K.gloss,P)}
   for(let i=0;i<5;i++)s.rod(M(x-.20,.14,-1.12+i*.50),M(x+.20,.14,-1.12+i*.50),.12,shade,K.metal,12);s.rod(M(x+Math.sign(x)*.18,.46,-1.42),M(x+Math.sign(x)*.24,.46,-1.42),.30,shade,K.gloss,20);s.box(x-.10,x+.10,.36,.52,-1.0,.86,amber,K.gloss,M)
  }
  // 車体：後ろの機関室、横の暗い窓、丸みのある前の覆い。
  const hull=(w,list,c,kd=K.gloss)=>s.plate(list,w,(z,y,x)=>M(x,y,z),c,kd);hull(1.20,[[-1.62,.72],[-1.66,1.62],[-1.40,1.78],[-.62,1.80],[-.58,.72]],amber);hull(1.02,[[-.60,.72],[-.60,1.70],[.62,1.56],[.70,.72]],amber);hull(.96,[[.60,.66],[.60,1.60],[.98,1.52],[1.18,1.24],[1.20,.66]],amber)
  for(const x of [-.516,.516]){s.plate([[-.50,.98],[-.50,1.55],[.46,1.45],[.50,.98]],.012,(z,y,w)=>M(x+w,y,z),glass,K.gloss);for(let i=0;i<4;i++)s.box(x*1.165-.004,x*1.165+.004,1.10+i*.13,1.14+i*.13,-1.52,-.74,[.10,.13,.30],K.gloss,M)}
  for(const x of [-.40,.40])s.pipe([[x*1.5,1.74,-1.5],[x*1.5,1.80,-.66],[x*1.28,1.69,.0],[x*1.2,1.58,.62]].map(q=>M(...q)),.026,lime,K.glow,5);s.grid((x,t)=>M((x-.5)*.82,.74+.48*t,1.205+.02*Math.sin(x*pi)),2,2,[.18,.15,.07],K.metal);for(let i=0;i<9;i++)s.box(-.40+i*.095,-.385+i*.095,.76,1.20,1.215,1.23,shade,K.gloss,M);s.box(-.34,.34,1.27,1.31,1.13,1.20,lime,K.glow,M);p.sheet([M(.27,1.36,1.085),M(-.27,1.36,1.085),M(-.27,1.47,1.03),M(.27,1.47,1.03)],rect['KOMATSU'],[1,1,1])
  // 直立する吸気塔と張り綱。
  s.rod(M(0,1.70,-1.10),M(.02,4.55,-1.10-.48),.125,amber,K.gloss,16);s.lathe((x,y,z)=>M(x,1.78+y,-1.11+z),[[.22,0],[.22,.10],[.13,.13]],shade,K.gloss,16);for(const [x,z] of [[-.55,-.2],[.55,-.2],[-.5,-1.6],[.5,-1.6]])s.rod(M(x,1.72,z),M(.02,4.2,-1.52),.010,[.55,.40,.08],K.metal,4,.010,false)
  // 腕、油圧の筒、前の排土爪。
  for(const x of [-.72,.72]){const e=Math.sign(x);s.rod(M(x,.52,.55),M(x,.34,1.92),.095,amber,K.gloss,4,.085);s.rod(M(x*.62,1.52,.52),M(x*.72,1.02,1.28),.066,amber,K.gloss,12);s.rod(M(x*.72,1.02,1.28),M(x*.92,.56,1.94),.034,[.72,.74,.77],K.metal,10);s.rod(M(x*.9,.72,.72),M(x*.95,.50,1.62),.050,shade,K.gloss,10);s.rod(M(x-.13*e,.36,1.92),M(x+.13*e,.36,1.92),.10,[.30,.45,.80],K.metal,12)}
  const W=1.28,cup=t=>{const a=-.35+2.5*t;return [2.22+.10-.62*Math.sin(a)*.72+.18,.52-.62*Math.cos(a)*.86+.08]};s.grid((x,t)=>{const [z,y]=cup(t);return M((x*2-1)*W,y,z)},6,12,amber,K.gloss);s.grid((x,t)=>{const [z,y]=cup(t);return M((x*2-1)*W,y+.035,z+.03)},6,12,shade,K.gloss)
  for(const e of [-1,1])s.plate([...Array.from({length:11},(_,i)=>cup(i/10)),[2.72,1.02],[2.95,.20]],.045,(z,y,w)=>M(e*W+w,y,z),amber,K.gloss);for(let i=0;i<7;i++){const x=-W+.12+i*(2*W-.24)/6,[z,y]=cup(0);s.box(x-.055,x+.055,y-.03,y+.03,z-.06,z+.20,[.42,.30,.08],K.metal,M)}
 }

 // ⑮ クボタ。白い建屋、雲を映す船底形の天蓋、農地の大画面、卓、二台の機体。
 function kubota(){
  const pale=[.74,.75,.76],U=x=>at(x,0)[0],V=y=>at(0,y)[1],X0=U(787.4),X1=U(934.2),bk=V(197.8)
  s.flat(ats([[787,146.4],[952.4,146.4],[952.4,212],[787,212]]),F+.003,[.55,.555,.555],K.floor)
  // 袖壁。先端は丸い柱、内側は斜めに奥へ。
  for(const [o,i0,i1,x] of [[787.4,791.4,804.4,789.4],[934.2,929.4,918.8,931.8]]){const list=ats([[i0,157.4],[i1,181]]),sgn=o<800?1:-1;s.wall([U(o),V(157)],[U(o),V(210)],F,5.0,pale);s.wall(list[0],list[1],F,5.0,pale);const n=14,c=at(x,157.4),w=Math.abs(U(i0)-U(o))/2,cap=Array.from({length:n+1},(_,k)=>{const a=pi+pi*k/n;return [c[0]+w*Math.cos(a),c[1]+w*1.3*Math.sin(a)]});s.ribbon(cap,F,5.0,pale);s.wall(list[1],[U(i1)-sgn*.95,V(182)],F,5.0,mul(pale,.9));if(sgn<0)s.wall([U(i1)-sgn*.95,V(182)],[U(i1)-sgn*.95,bk],F,5.0,mul(pale,.9))}
  // 奥の大画面と上下の白い見切り。
  const l=U(799.6),r=U(923.8);s.wall([l,bk],[r,bk],F,.86,pale);s.wall([l,bk],[r,bk],4.02,5.0,mul(pale,.55));s.box(l,r,.80,.86,bk-.10,bk,[.82,.83,.84],K.gloss);p.board([r-.02,bk-.03],[l+.02,bk-.03],.88,4.0,rect['農地'],[.95,.95,.95],2);screens.push([[r,bk-.1],[l,bk-.1],3.0,[.42,.56,.50]])
  // 正面の白い梁と文字。
  s.box(X0,X1,4.52,5.32,V(155.4),V(158.4),[.80,.81,.82],K.gloss);p.board([U(806),V(155.4)-.012],[U(793.4),V(155.4)-.012],4.66,5.20,rect['Kubota'],[1.35,1.35,1.35]);s.flat(ats([[787.4,157],[934.2,157],[934.2,198],[787.4,198]]),5.30,[.10,.10,.11])
  // 船底形の天蓋。両端へ向かって持ち上がる。
  const hull=(x,t)=>{const e=Math.sin(Math.min(1,Math.min(x,1-x)*3.6)*pi/2)**.8,a=pi*.02+pi*.86*t;return [U(798)+(U(928)-U(798))*x,4.96-1.42*e*Math.sin(a)**.85,V(168.6)-(V(168.6)-V(156.6))*Math.cos(a)*(.35+.65*e)]};p.grid(hull,mobile?26:52,14,[.95,.95,.95],0,(x,t)=>[-3,.25+.5*t]);screens.push([[U(925),V(166)],[U(801),V(166)],1.6,[.40,.55,.66]])
  // 舞台と、下端の間接光、床の光の筋。
  const st=ats(stage);s.prism(st,.20,.36,[.86,.86,.84],K.gloss,[.78,.775,.75],K.wool);const m=st.reduce((a,b)=>[a[0]+b[0]/st.length,a[1]+b[1]/st.length],[0,0]);for(let i=0;i<st.length;i++){const a=st[i],b=st[(i+1)%st.length],q=along(a,b);if(q.l<.2||a[1]>V(197)&&b[1]>V(197))continue;s.wall(q.at(0,-.12),q.at(q.l,-.12),F,.20,[1.25,1.22,.95],K.glow)}
  for(const [cx,cy,n] of [[827,192,9],[811,195,8]])for(let i=0;i<n;i++){const a=at(cx,cy);s.face([[a[0]-1.0+.17*i,.364,a[1]+.35],[a[0]-.94+.17*i,.364,a[1]+.35],[a[0]-.10+.17*i,.364,a[1]-.95],[a[0]-.16+.17*i,.364,a[1]-.95]],[.95,.96,.92],K.glow)}
  robot(at(819.4,188.6),[.97,-.22]);typeS(at(902.4,187.6),[.34,-.94]);mirror()
  for(const [x,y,k,f] of [[826.8,178,'機体札',[.2,-1]],[896.8,180.6,'機体札S',[.12,-1]]]){const o=at(x,y),M=place(o[0],o[1],f,.36);s.box(-.30,.30,0,.05,-.15,.15,pale,K.gloss,M);p.sheet([M(.29,.06,.15),M(-.29,.06,.15),M(-.29,.19,-.13),M(.29,.19,-.13)],rect[k],[1.2,1.2,1.2]);s.face([M(.29,.05,-.14),M(-.29,.05,-.14),M(-.29,.185,-.14),M(.29,.185,-.14)],pale,K.gloss)}
  // 卓。北側が手前、奥へわずかに上がる大きな画面。
  const a=U(842.8),b=U(880.4),n=V(163.4),e=V(183.4),h=(v)=>.80+.20*(v-n)/(e-n);s.prism([[a,n],[b,n],[b,e],[a,e]],F,.72,[.72,.73,.73],K.gloss,null);for(const q of [[[a,n],[b,n]],[[b,n],[b,e]],[[b,e],[a,e]],[[a,e],[a,n]]])s.face([[q[0][0],.70,q[0][1]],[q[1][0],.70,q[1][1]],[q[1][0],h(q[1][1]),q[1][1]],[q[0][0],h(q[0][1]),q[0][1]]],[.80,.81,.81],K.gloss)
  const P=(u,v,o=0)=>[u,h(v)+o,v];s.face([P(a,n),P(b,n),P(b,e),P(a,e)],[.80,.81,.81],K.gloss);p.sheet([P(b-.10,n+.66,.004),P(a+.10,n+.66,.004),P(a+.10,e-.10,.004),P(b-.10,e-.10,.004)].map(q=>q),rect['卓'],[.92,.92,.92],2);screens.push([[b,n+.4],[a,n+.4],1.2,[.24,.34,.24]])
  for(let i=0;i<5;i++){const u=b-.75-i*1.30,k=i%2?'操作2':'操作',w=i%2?.24:.34;p.sheet([P(u+w,n+.12,.005),P(u-w,n+.12,.005),P(u-w,n+.54,.005),P(u+w,n+.54,.005)],rect[k],[.95,.95,.95],2)}
  // 西の袖：食の表示盤と文。東の袖：種の棚と文。
  {const q=along(at(791.6,157.8),at(804.2,180.6)),L=q.l;s.bar(q.at(L*.36,-.03),q.at(L*.97,-.03),.62,2.72,.05,[.03,.04,.06],K.gloss);p.board(q.at(L*.965,-.062),q.at(L*.365,-.062),.66,2.68,(R=>[R[0],R[1],R[2],R[3]])(rect['食']),[1,1,1],2);p.board(q.at(L*.33,-.02),q.at(L*.02,-.02),.95,2.35,rect['想像'],[1.2,1.2,1.2]);screens.push([q.at(L*.9,-.1),q.at(L*.4,-.1),1.6,[.20,.18,.14]])}
  {const q=along(at(928.9,157.8),at(919,180.6)),L=q.l;p.board(q.at(L*.03,.02),q.at(L*.31,.02),.62,2.62,rect['種文'],[1.2,1.2,1.2]);s.bar(q.at(L*.35,.035),q.at(L*.99,.035),.70,2.26,.07,[.90,.86,.66],K.gloss);p.board(q.at(L*.352,.075),q.at(L*.988,.075),.72,2.24,rect['種箱'],[1.12,1.12,1.10],2);screens.push([q.at(L*.36,.1),q.at(L*.98,.1),1.5,[.92,.88,.68]])}
  // 東の袖の外側：機体の説明の壁と、裏手の戸。
  p.board([U(934.2)+.015,V(200)],[U(934.2)+.015,V(181)],.62,2.72,rect['壁の説明'],[1.2,1.2,1.2]);s.box(U(934.2),U(934.2)+.03,F,2.1,V(203.4),V(208.6),[.66,.67,.68],K.gloss);s.shell(at(952.4,146),at(952.4,219),7.42,[.60,.61,.62]);spots.push([at(943,190),2.6,.8],[at(943,164),2.6,.6])
  spots.push([at(819,186),2.8,1.05],[at(861,158),3.6,.62],[at(906,186),2.8,.7],[at(805,168),2.6,.55],[at(912,168),2.6,.75],[at(870,150),4.4,.55],[at(812,150),4,.5],[at(925,150),4,.5])
 }
 // 大画面の西端に接する黒い鏡面。画面と舞台の続きを左右逆に、奥行き2mまで暗く置く。
 function mirror(){
  const U=x=>at(x,0)[0],V=y=>at(0,y)[1],bk=V(197.8),n=V(182),m=U(804.4)-.95,e=U(787.4)+.05,w=m-e,R=rect['農地'],L=U(923.8)-U(799.6),cut=(a,b)=>[R[2]-(R[2]-R[0])*a/L,R[1],R[2]-(R[2]-R[0])*b/L,R[3]],dim=[.62,.62,.62]
  p.board([m,bk-.03],[e,bk-.03],.88,4.0,cut(0,w),dim,2);p.board([e,bk-.03],[e,n],.88,4.0,cut(w,w+bk-n),mul(dim,.8),2)
  for(const [a,b] of [[[m,bk],[e,bk]],[[e,bk],[e,n]]]){s.wall(a,b,F,.88,[.40,.41,.42]);s.wall(a,b,4.0,5.0,[.20,.20,.21])}
  s.flat([[m,n],[m,bk],[e,bk],[e,n]],.358,[.42,.42,.405],K.wool);s.wall([m,n],[m,bk],F,.36,[.07,.07,.075],K.gloss)
  g.face([[m,.36,n],[m,.36,bk-.04],[m,5.0,bk-.04],[m,5.0,n]],[.05,.055,.06],[0,.10])
  for(const v of [n+.01,(n+bk)/2,bk-.05])s.box(m-.008,m+.006,.36,5.0,v-.006,v+.006,[.02,.02,.022],K.gloss)
 }
 // 四輪の自走機（Type: V）。車体の側面は輪郭を抜いた板を重ね、タイヤは一つずつ溝を起こす。
 function robot([u,v],f){
  const M=place(u,v,f,.36),hull=[.125,.121,.135],metal=[.78,.79,.81],red=[1.12,.175,.022]
  const side=[[-1.66,1.02],[-1.72,1.30],[-1.58,1.44],[1.30,1.46],[1.46,1.39],[1.50,1.12],[1.46,.95],[1.18,1.00],[.92,1.14],[.66,1.12],[.40,.60],[-.40,.60],[-.68,1.10],[-1.00,1.14],[-1.24,1.0]]
  for(const x of [-.74,.74])s.plate(side,.12,(z,y,e)=>M(x+e,y,z),hull,K.gloss,mul(hull,1.25));s.plate(side.map(([z,y])=>[z*.97,Math.max(.68,y-.02)]),1.36,(z,y,e)=>M(e,y,z),mul(hull,.55),K.gloss)
  // 上面：中央は黒い通し、両側は外へ下がる外板。先端は前照灯へ細くなる。
  const crown=z=>1.70-.045*Math.max(0,z-.6)**2-.05*Math.max(0,-z-.9)**2;s.grid((t,q)=>{const z=1.46-3.0*q;return M((t-.5)*.86,crown(z)-.02*(2*t-1)**2,z)},6,14,[.050,.051,.056],K.gloss)
  for(const x of [-1,1]){s.grid((t,q)=>{const z=1.50-3.10*t,w=Math.min(1,Math.min(t*5,(1-t)*7)+.25);return M(x*(.42+.40*q),crown(z)-.245*q**1.15*(.55+.45*w)-.05*(1-w),z)},16,5,red,K.gloss);for(const [m,n] of [[.62,.63]])s.grid((t,q)=>{const z=1.50-3.10*(m+(n-m)*t);return M(x*(.425+.395*q),crown(z)-.245*q**1.15+.004,z)},2,4,[.30,.045,.01],K.gloss);s.pipe([[x*.815,1.405,1.47],[x*.825,1.450,1.10],[x*.825,1.445,-.3],[x*.815,1.40,-1.58]].map(q=>M(...q)),.017,[2.0,2.0,1.95],K.glow,5)
   // 前照灯は外板の先から斜めに下がる細い面。
   s.face([M(x*.826,1.43,1.30),M(x*.826,1.39,1.50),M(x*.60,1.33,1.525),M(x*.60,1.375,1.515)],[2.1,2.1,2.05],K.glow)
   {const [l,r]=x>0?[-1.52,-.98]:[-.98,-1.52];p.sheet([M(x*.804,1.20,l),M(x*.804,1.20,r),M(x*.804,1.34,r),M(x*.804,1.34,l)],rect['Kubota白'],[1.2,1.2,1.2])}
   s.box(x*.806-.004,x*.806+.004,.84,.90,-.36,.36,[.10,.10,.11],K.gloss,M);for(let i=0;i<4;i++)s.box(x*.806-.004,x*.806+.004,.66+i*.045,.68+i*.045,-.30,.30,[.10,.10,.11],K.gloss,M)
   // 格子の両脇で、屋根から下端まで続く太い枠。
   s.plate([[1.10,1.64],[1.30,1.70],[1.54,1.62],[1.68,1.42],[1.74,1.12],[1.74,.70],[1.66,.55],[1.50,.55],[1.44,.92],[1.40,1.30]],.17,(z,y,w)=>M(x*.455+w,y,z),mul(hull,1.15),K.gloss,mul(hull,1.5));s.grid((t,q)=>{const z=1.32-2.7*q;return M(x*(.37+.17*t),crown(z)+.016-.03*t,z)},2,10,mul(hull,1.1),K.gloss)}
  // 正面の縦の格子と円い印、下の受け。
  const rib=[.30,.255,.235],gap=[.085,.070,.066];s.box(-.37,.37,.62,1.52,1.40,1.60,[.045,.044,.048],K.gloss,M)
  for(let i=0;i<13;i++){const x=-.36+i*.0555,b=.05*Math.sin(i/12*pi),c=i%2?gap:rib;s.box(x,x+.042,.98,1.56,1.58+b,1.64+b,c,K.gloss,M);s.box(x,x+.042,1.56,1.60,1.00,1.62,c,K.gloss,(a,y,z)=>M(a,crown(z)+(y-1.58)*.5+.012,z))}
  s.rod(M(0,1.30,1.66),M(0,1.30,1.71),.075,[.80,.80,.81],K.metal,18,.068);s.rod(M(0,1.30,1.705),M(0,1.30,1.714),.052,[.12,.115,.12],K.gloss,16);s.box(-.37,.37,.68,.96,1.58,1.70,mul(hull,.9),K.gloss,M);s.box(-.27,.27,.72,.92,1.70,1.715,mul(hull,1.2),K.gloss,M)
  for(const [x,z] of [[-.98,1.08],[.98,1.08],[-.98,-1.12],[.98,-1.12]]){
   const r=.56,w=.40,e=Math.sign(x),A=(a,y,c)=>M(x+a,r+y,z+c),n=mobile?12:18;s.lathe((a,y,c)=>A(y-w/2,a,c),[[.30,0],[r*.80,.02],[r*.90,.09],[r*.90,w-.09],[r*.80,w-.02],[.30,w]],[.030,.030,.032],K.gloss,24)
   for(let i=0;i<n;i++)for(const q of [-1,1]){const g=(i+(q>0?.5:0))/n*2*pi,c=Math.cos(g),d=Math.sin(g),B=(a,y,b)=>A(a,c*(r*.88+y)-d*b,d*(r*.88+y)+c*b);s.box(q>0?.0:-w*.52,q>0?w*.52:0,0,.070,-.052,.052,[.036,.036,.038],K.gloss,B)}
   s.rod(A(e*.10,0,0),A(e*(w/2+.02),0,0),.29,metal,K.metal,24,.24);s.rod(A(e*(w/2+.02),0,0),A(e*(w/2+.035),0,0),.12,[.16,.15,.16],K.gloss,18);for(let i=0;i<12;i++){const g=i/12*2*pi;s.rod(A(e*(w/2+.012),.25*Math.cos(g),.25*Math.sin(g)),A(e*(w/2-.012),.47*Math.cos(g),.47*Math.sin(g)),.012,metal,K.metal,4,.010,false)}
   s.rod(M(x*.62,1.16,z),A(-e*.10,0,0),.055,[.10,.10,.11],K.metal,8);s.rod(M(x*.70,1.10,z*.86),A(-e*.12,.16,0),.030,metal,K.metal,8)
  }
 }
 // 八輪の自走機（Type: S）。角の大きい車輪4つで立ち、内側の小さい車輪4つは少し浮く。
 // 側面は写真、車幅と両端の面は写っていないため推定で無地にとどめる。寸法も写真からの見積もり。
 function typeS([u,v],f){
  const M=place(u,v,f,.36),black=[.050,.051,.060],dark=[.028,.028,.032],red=[1.12,.175,.022]
  const ring=(a,b,y,c=.10)=>[[-a,-b+c],[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c]].map(([x,z])=>M(x,y,z)),skin=(l,c,k=K.gloss)=>{for(let j=1;j<l.length;j++)for(let i=0;i<8;i++){const n=(i+1)%8;s.face([l[j-1][i],l[j-1][n],l[j][n],l[j][i]],c,k)}}
  // 下ほど狭い黒い車体、橙の外板、平たい蓋。
  const base=ring(.47,.28,.645,.05),top=ring(.665,.33,1.110);skin([base,ring(.80,.415,.750),ring(.835,.436,.785),ring(.84,.44,.955)],black);s.face(base,dark);skin([ring(.835,.436,.955),ring(.820,.428,1.000),ring(.735,.380,1.075)],red);skin([ring(.735,.380,1.075),top],[.10,.105,.105]);s.face(top,[.085,.092,.090],K.gloss)
  const loop=ring(.846,.446,.957);s.pipe([...loop,loop[0]],.011,[2.0,2.0,1.95],K.glow,5)
  for(const x of [-1,1])s.face([M(x*.838,.950,.34),M(x*.745,.950,.442),M(x*.765,.890,.441),M(x*.838,.905,.35)],[1.7,1.7,1.66],K.glow)
  p.sheet([M(.145,.790,.447),M(-.145,.790,.447),M(-.145,.871,.447),M(.145,.871,.447)],rect['Kubota白'],[1.25,1.25,1.25])
  // 中央の台枠。
  s.box(-.30,.30,.50,.645,-.24,.24,dark,K.gloss,M);s.box(-.24,.24,.445,.485,-.20,.20,black,K.metal,M)
  const hole=(x,y,z,r,w,n,big)=>{const e=Math.sign(z),A=(a,b,c)=>M(x+a,y+b,z+c*e);s.lathe((a,b,c)=>A(a,c,b-w/2),[[r*.45,0],[r*.84,.01],[r*.93,.04],[r*.93,w-.04],[r*.84,w-.01],[r*.60,w]],[.030,.030,.032],K.gloss,big?22:18)
   for(let i=0;i<n;i++)for(const q of [0,1]){const t=(i+q*.5)/n*2*pi,c=Math.cos(t),d=Math.sin(t),k=big?.026:.012,h=r*.91,B=(a,b,o)=>{const j=o*(big?.32:0)*(q?-1:1);return A(c*(h+b)-d*(a+j),d*(h+b)+c*(a+j),o)};s.box(-(big?.022:.013),big?.022:.013,0,k,q?0:-w*.5,q?w*.5:0,[.036,.036,.038],K.gloss,B)}
   s.rod(A(0,0,w*.30),A(0,0,w/2+.012),r*.72,black,K.gloss,24,r*.68);s.rod(A(0,0,w/2+.010),A(0,0,w/2+.020),big?r*.50:r*.44,mul(black,1.35),K.gloss,22)
   if(big)for(let i=0;i<4;i++)s.pipe(Array.from({length:6},(_,j)=>{const t=(i+.5)*pi/2-.50+j*.20;return A(Math.cos(t)*r*.575,Math.sin(t)*r*.575,w/2+.014)}),.0065,[.78,.79,.81],K.metal,4)}
  const n=mobile?9:14;for(const z of [-1,1]){for(const x of [-1,1]){
    hole(x*.82,.235,z*.42,.235,.20,n,true);hole(x*.295,.292,z*.42,.172,.12,n+4,false)
    // 斜めの柱、腕、吊りばね。
    const P=(l,w,c,o)=>s.plate(l.map(([a,b])=>[x*a,b]),w,(a,b,e)=>M(a,b,z*o+e),c,K.gloss);P([[.56,.66],[.29,.66],[.21,.50],[.37,.46]],.05,black,.30);P([[.77,.60],[.68,.64],[.46,.43],[.555,.367],[.81,.47]],.05,black,.27)
    s.rod(M(x*.79,.50,z*.27),M(x*.82,.235,z*.32),.032,dark,K.gloss,8);s.rod(M(x*.46,.42,z*.27),M(x*.295,.292,z*.36),.034,dark,K.gloss,8);s.rod(M(x*.62,.76,z*.30),M(x*.80,.55,z*.29),.016,dark,K.metal,6)
    s.rod(M(x*.62,.73,z*.33),M(x*.605,.66,z*.33),.018,[.95,.16,.03],K.gloss,8);s.rod(M(x*.605,.66,z*.33),M(x*.50,.46,z*.33),.013,[.30,.30,.32],K.metal,6)}
   s.pipe([[-.80,.98],[-.865,.90],[-.855,.78],[-.80,.64],[-.78,.52]].map(([a,b])=>M(a,b,z*.24)),.011,dark,K.gloss,5)}
 }
}

// 出口の前室と、開いた東の戸。壁の仕上げは鮮明な資料がなく、無地にとどめる。
export function exitRoom({s,p,g,lights,rect,mobile}){
 const A=at(952.8,146),B=at(exitWall,146),H=at(exitWall,219),I=at(952.8,219),x=B[0],u=exitU,[v0,v1]=exitV,mid=(v0+v1)/2,wall=[.56,.565,.57],frame=[.60,.61,.62],top=3.36,lo=.045,hi=2.30,spots=[],room=[A,B,H,I]
 s.flat([[A[0],A[1]-.08],[B[0],B[1]-.08],H,I],F+.002,[.33,.33,.335],K.floor);s.flat([[x-.01,v0],[u+.05,v0],[u+.05,v1],[x-.01,v1]],F+.002,[.30,.30,.305],K.floor);s.lid(room,3.35,[.42,.425,.43])
 // 通路側は黒、前室側は明るい灰。戸は前室へ開いて壁に付く。
 const d0=at(exitDoor[0],0)[0]-A[0],d1=at(exitDoor[1],0)[0]-A[0],north=pierced(s,A,B,top,.16,ink,[[d0,d1,2.45]],0,wall);openPair(s,north,d0,d1,2.42,1,[.62,.63,.64],.16)
 s.shell(I,A,top,wall);s.shell(I,H,top,wall);s.shell(B,[x,v0],top,wall);s.shell([x,v1],H,top,wall);s.shell([x,v0],[x,v1],top,wall,0,2.38)
 for(const v of [v0,v1])s.wall([x,v],[u-.04,v],F,2.38,wall);s.face([[x,2.38,v0],[x,2.38,v1],[u-.04,2.38,v1],[u-.04,2.38,v0]],wall)
 // 戸口：実測した幅に、上枠・方立と外へ開いた四枚の葉。
 for(const v of [v0,mid,v1])s.box(u-.10,u+.05,0,hi+.06,v-.045,v+.045,frame,K.metal);s.box(u-.10,u+.05,hi,hi+.09,v0,v1,frame,K.metal);s.box(u-.10,u+.05,0,lo,v0,v1,[.40,.41,.42],K.metal)
 // 外した既設の面のうち、開口の両脇に残る低い三角を同じ位置で塞ぐ。
 s.face([[u,-.02,v0-.70],[u,-.02,v0],[u,.76,v0]],[.66,.67,.68]);s.face([[u,-.02,v1],[u,-.02,v1+.12],[u,.76,v1]],[.66,.67,.68])
 for(const hinge of [v0+.05,mid-.05,mid+.05,v1-.05]){const l=(v1-v0)/4-.05,x0=u+.05,x1=u+.05+l;for(const [a,b,c,d] of [[x0,x1,.02,.12],[x0,x1,hi-.10,hi-.01],[x0,x0+.07,.02,hi-.01],[x1-.07,x1,.02,hi-.01],[x0,x1,.98,1.04]])s.box(a,b,c,d,hinge-.02,hinge+.02,frame,K.metal);g.face([[x0+.07,.12,hinge],[x1-.07,.12,hinge],[x1-.07,hi-.10,hinge],[x0+.07,hi-.10,hinge]],[.52,.62,.66],[0,.16]);s.rod([x1-.12,.86,hinge+.05],[x1-.12,1.22,hinge+.05],.013,alloy,K.metal,6)}
 // 誘導灯：戸口の上は天井から吊り、通路側は戸の上。
 {const e=x-.62;s.box(e-.02,e+.02,2.44,2.80,mid-.36,mid+.36,[.80,.82,.81],K.gloss);p.board([e-.025,mid-.34],[e-.025,mid+.34],2.45,2.79,rect['非常口'],[1.05,1.05,1.05],2);p.board([e+.025,mid+.34],[e+.025,mid-.34],2.45,2.79,rect['非常口'],[1.05,1.05,1.05],2)}
 p.board(north.at((d0+d1)/2+.34,-.10),north.at((d0+d1)/2-.34,-.10),2.58,2.92,rect['非常口'],[1.05,1.05,1.05],2)
 for(const [a,b] of [[958,154],[968,156],[958,168],[966,182],[958,194],[968,208]]){const q=at(a,b);s.disc(q,.075,3.335,[2.1,2.05,1.9],K.glow,12);s.disc(q,.10,3.343,[.6,.6,.6],0,12);spots.push([q,1.9,.62])}
 lights([A,B,[x,v0],[u+.1,v0],[u+.1,v1],[x,v1],H,I],{spots,days:[[[x,v0],[x,v1],1.05]]})
}
