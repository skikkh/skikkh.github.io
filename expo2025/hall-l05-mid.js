// ホールB（②のキューブ、③④の劇場と遊び場）と、二本目の斜め回廊。
import {K,along,front,mul,mix,place,seeded,sheet,track,write} from './hall-l05-kit.js'
import {F,at,ats,antechamber,antechamberDoor,benches,cubes,gates,height,lineA,lineB,onLine,oval,ovalGates,ovalPoint,platform,seats} from './hall-l05-plan.js'
import {navy,ink,soot,steel,alloy,pierced,openPair,streaks,downlights,spotPair,benchRow,bay,belt,exitSign} from './hall-l05-west.js'
import {grad,halo,poly,line,oval as ell,person,leaves,cloud} from './hall-l05-veil.js'

const pi=Math.PI,gothic='"Avenir Next","Helvetica Neue","Noto Sans JP",sans-serif'
// 黒い組み立て梁。上下弦と斜材を細い棒で通す。
export function truss(s,a,b,y,h=.42,step=1.1,c=[.034,.034,.042],r=.022){
 const q=along(a,b),n=Math.max(2,Math.round(q.l/step))
 for(const o of [-.19,.19]){const p=q.at(0,o),e=q.at(q.l,o);for(const t of [y,y+h])s.rod([p[0],t,p[1]],[e[0],t,e[1]],r,c,K.gloss,5,r,false)}
 for(let i=0;i<n;i++){
  const u=q.l*i/n,v=q.l*(i+1)/n
  for(const o of [-.19,.19]){const p=q.at(u,o),e=q.at(v,o);s.rod([p[0],i%2?y+h:y,p[1]],[e[0],i%2?y:y+h,e[1]],r*.62,c,K.gloss,4,r*.62,false)}
  const p=q.at(u,-.19),e=q.at(u,.19);s.rod([p[0],y,p[1]],[e[0],y,e[1]],r*.6,c,K.gloss,4,r*.6,false)
 }
}
// 梁に吊る灯体。
export function fixture(s,u,v,y,color=[.5,.38,1.5],toward=[0,1]){
 const M=place(u,v,toward,y),a=M(0,0,0),b=M(0,-.24,.12);s.rod(M(0,.2,0),a,.014,soot,0,4);s.rod(a,b,.085,ink,K.gloss,9,.10);s.disc([b[0],b[2]],.07,b[1]-.006,color,K.glow,9)
}
function character(x,cx,cy,s,c='#39d8e6'){
 // 青い網目で描かれた案内役。丸い頭と胴、羽のような腕、上に浮く小片。
 const mesh=(a,b,r,h,t=0)=>{x.save();x.translate(cx+a*s,cy+b*s);x.rotate(t);x.beginPath();x.ellipse(0,0,r*s,h*s,0,0,2*pi);x.fillStyle='rgba(60,205,225,.30)';x.fill();x.lineWidth=s*.022;x.strokeStyle=c;x.stroke();x.clip();x.lineWidth=s*.006;x.strokeStyle='rgba(190,250,255,.8)';for(let i=1;i<7;i++){x.beginPath();x.ellipse(0,0,r*s*i/7,h*s,0,0,2*pi);x.stroke();x.beginPath();x.ellipse(0,0,r*s,h*s*i/7,0,0,2*pi);x.stroke()}x.restore()}
 mesh(0,-.42,.42,.33);mesh(0,.22,.33,.32);mesh(-.06,.66,.20,.20);mesh(.62,.02,.33,.10,.42);mesh(-.52,.06,.26,.09,-.5);mesh(-.05,-.98,.13,.085)
 for(const [a,b,r,h,k] of [[-.25,-.36,.05,.045,'#2fb7d8'],[.27,-.40,.05,.045,'#2fb7d8'],[.03,-.34,.10,.055,'#1f7fc8'],[-.02,.24,.19,.17,'rgba(28,110,200,.72)']]){x.beginPath();x.ellipse(cx+a*s,cy+b*s,r*s,h*s,0,0,2*pi);x.fillStyle=k;x.fill()}
}
// 奥行きのある白い額縁と、その中の場面。
function framed(x,w,h,title,en,draw){
 x.fillStyle='#d9d8d2';x.fillRect(0,0,w,h)
 const m=w*.17,r=w*.83,t=h*.18,b=h*.80
 poly(x,[[0,0],[w,0],[r,t],[m,t]],'#bfc0bd');poly(x,[[0,h],[w,h],[r,b],[m,b]],'#eceae2');poly(x,[[0,0],[m,t],[m,b],[0,h]],'#cfcfca');poly(x,[[w,0],[r,t],[r,b],[w,h]],'#f6efe2')
 x.save();x.beginPath();x.rect(m,t,r-m,b-t);x.clip();x.translate(m,t);draw(x,r-m,b-t);x.restore()
 x.strokeStyle='rgba(70,72,76,.35)';x.lineWidth=2;x.strokeRect(m,t,r-m,b-t)
 write(x,title,w/2,h*.082,w*.036,'#fff',{align:'center'});write(x,en,w/2,h*.12,w*.021,'#fff',{align:'center',weight:600})
}
function street(x,w,h,rnd){
 x.fillStyle=grad(x,0,0,0,h,[0,'#4f97dc'],[.55,'#cfe6f5']);x.fillRect(0,0,w,h)
 for(let i=0;i<7;i++){const l=w*(.10+.08*rnd()),a=w*i/7,t=h*(.10+.30*rnd());x.fillStyle=['#a9b8c4','#c9d2d6','#8ea3b2'][i%3];x.fillRect(a,t,l,h);for(let j=0;j<12;j++){x.fillStyle='rgba(70,100,124,.55)';x.fillRect(a+4,t+8+j*13,l-8,6)}}
 poly(x,[[0,h],[0,h*.80],[w*.52,h*.66],[w,h*.72],[w,h]],'#c6bfb0');for(let i=0;i<9;i++)line(x,[[w*i/8,h],[w*.52+(i-4)*w*.02,h*.67]],'rgba(120,110,96,.5)',1.4)
 leaves(x,w*.84,h*.42,w*.14,['#5fae4a','#8bd062','#3f8a38'],rnd,60);line(x,[[w*.84,h*.80],[w*.84,h*.44]],'#6a5038',5)
 x.fillStyle='#17191d';x.fillRect(w*.56,0,w*.105,h*.84);x.fillStyle='#7fc4e6';x.fillRect(w*.57,h*.20,w*.085,h*.11);x.fillStyle='#e8ecee';x.fillRect(w*.55,h*.62,w*.125,h*.24)
 x.fillStyle='#2f79b8';x.fillRect(0,h*.36,w*.16,h*.30)
 person(x,w*.30,h*.93,h*.50,{skin:'#9a6a48',top:'#a5e03c',low:'#23252b',hair:'#1c140f'});x.fillStyle='#f3f6ee';x.fillRect(w*.30-h*.085,h*.93-h*.36,h*.17,h*.03);line(x,[[w*.30-h*.13,h*.70],[w*.30-h*.17,h*.95]],'#d8b25a',4)
 person(x,w*.90,h*.84,h*.22,{top:'#4a5560',low:'#2b2f36'})
}
function clinic(x,w,h,rnd){
 x.fillStyle='#35241a';x.fillRect(0,0,w,h);for(let i=0;i<12;i++){x.fillStyle=i%2?'#4d3424':'#3e2a1d';x.fillRect(w*i/12,0,w/12,h)}
 x.fillStyle='#161d28';x.fillRect(w*.56,h*.08,w*.40,h*.62);for(let i=0;i<30;i++){x.fillStyle='rgba(255,214,130,.8)';x.fillRect(w*(.57+.37*rnd()),h*(.12+.5*rnd()),4,5)}
 poly(x,[[w*.44,0],[w*.52,0],[w*.84,h*.98],[w*.06,h*.98]],'rgba(60,220,170,.42)')
 x.save();x.globalAlpha=.9;ell(x,w*.44,h*.80,w*.16,h*.045,'#1f8f74');poly(x,[[w*.32,h*.80],[w*.36,h*.52],[w*.48,h*.50],[w*.54,h*.78]],'#29a889');person(x,w*.44,h*.86,h*.42,{skin:'#9fe8cc',top:'#d5fff0',low:'#6cd0b0',hair:'#3b8f78'});x.restore()
 const pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push([w*(.06+.88*t),h*(.93-.05*rnd()-.24*Math.exp(-((t-.30)**2)*180)-.15*Math.exp(-((t-.62)**2)*150))])}line(x,pts,'#eafff6',3);for(let i=0;i<5;i++)line(x,[[w*.05,h*(.70+.06*i)],[w*.95,h*(.70+.06*i)]],'rgba(160,255,220,.22)',1)
}
function museum(x,w,h,rnd){
 x.fillStyle='#4a443f';x.fillRect(0,0,w,h);poly(x,[[0,h],[0,h*.78],[w,h*.72],[w,h]],'#8a3f2f')
 const pic=(a,b,l,t,c)=>{x.fillStyle='#b98c3e';x.fillRect(a-7,b-7,l+14,t+14);x.fillStyle=c;x.fillRect(a,b,l,t);for(let i=0;i<30;i++){x.fillStyle=['#7fb0d8','#e8d9a0','#5f8f4a','#d87a3a'][i%4];x.globalAlpha=.55;x.fillRect(a+rnd()*l*.9,b+rnd()*t*.9,l*.16,t*.07)}x.globalAlpha=1}
 pic(w*.06,h*.14,w*.20,h*.24,'#8a5a34');pic(w*.42,h*.10,w*.28,h*.30,'#a8cfe6');pic(w*.80,h*.10,w*.22,h*.36,'#d9762f')
 const ghost=(a,b,s,c)=>{x.save();x.globalAlpha=.86;ell(x,a,b,s*.5,s*.36,c);ell(x,a,b+s*.55,s*.36,s*.42,c);ell(x,a-s*.52,b+s*.5,s*.20,s*.09,c,.6);ell(x,a+s*.52,b+s*.5,s*.20,s*.09,c,-.6);x.restore()}
 ghost(w*.12,h*.46,w*.10,'#7fe08c');ghost(w*.30,h*.40,w*.10,'#a884f0');ghost(w*.90,h*.52,w*.09,'#f07fb2')
 person(x,w*.47,h*.97,h*.56,{skin:'#c99a78',top:'#f4f4f0',low:'#7d8286'});person(x,w*.74,h*.95,h*.48,{skin:'#f0c69a',top:'#ffe27a',low:'#e48ab4',hair:'#f0d860'})
}
function office(x,w,h,rnd){
 x.fillStyle='#d8d9d6';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='#5b6a5c';x.fillRect(w*(.06+.235*i),h*.12,w*.20,h*.44);leaves(x,w*(.16+.235*i),h*.36,w*.10,['#3f6b3c','#6b9a54','#2d4f2e'],rnd,40);line(x,[[w*(.16+.235*i),h*.12],[w*(.16+.235*i),h*.56]],'#e9e9e6',4)}
 poly(x,[[0,h],[0,h*.80],[w,h*.70],[w,h]],'#8f8c86')
 for(let i=0;i<4;i++){const a=w*(.14+.24*i),b=h*(.90-.03*i);x.fillStyle='#eceae4';x.fillRect(a-w*.10,b-h*.17,w*.20,h*.03);x.fillStyle='#3a3f46';x.fillRect(a-w*.05,b-h*.29,w*.10,h*.11);person(x,a+w*.07,b,h*.38,{top:['#e0b84a','#4f86b8','#d8d4ca','#c55a4a'][i],low:'#3b3d44',pose:2});line(x,[[a+w*.07,b],[a+w*.07,b+h*.06]],'#2b2d31',6)}
}
function parlour(x,w,h,rnd){
 x.fillStyle='#4a2d1c';x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.fillStyle=i%2?'#5c3a24':'#50311e';x.fillRect(w*i/9,0,w/9,h*.6)}poly(x,[[0,h],[0,h*.78],[w,h*.74],[w,h]],'#3a2417')
 ell(x,w*.36,h*.12,w*.07,h*.02,'#ffeab8');x.fillStyle='#6b4327';x.fillRect(0,h*.60,w*.56,h*.05);for(let i=0;i<7;i++)ell(x,w*(.05+.07*i),h*.595,w*.024,h*.013,['#d8a04a','#c75a3a','#7e9c4a','#efe6d2'][i%4])
 person(x,w*.24,h*.86,h*.52,{skin:'#8a5a3a',top:'#b8433a',low:'#30242a',pose:2});person(x,w*.72,h*.94,h*.52,{skin:'#d8a274',top:'#ffe04a',low:'#ffe04a',hair:'#5b3420',pose:1})
 for(const a of [.60,.86])line(x,[[w*a,0],[w*a,h*.5]],'#efe9d8',5);character(x,w*.13,h*.36,w*.15)
}
export function midArt(renderer,mobile){
 const a=sheet(3072,2048,renderer,mobile),rnd=seeded(905),S=490
 a.cell('箱0',S,S,(x,w,h)=>framed(x,w,h,'','',(x,w,h)=>parlour(x,w,h,rnd)))
 a.cell('箱1',S,S,(x,w,h)=>framed(x,w,h,'新しい移動や物流 − 幸せが交わる道','New transportation and logistics − The road to happiness',(x,w,h)=>street(x,w,h,rnd)))
 a.cell('箱2',S,S,(x,w,h)=>framed(x,w,h,'自宅での遠隔診療','',(x,w,h)=>clinic(x,w,h,rnd)))
 a.cell('箱3',S,S,(x,w,h)=>framed(x,w,h,'','',(x,w,h)=>museum(x,w,h,rnd)))
 a.cell('箱4',S,S,(x,w,h)=>framed(x,w,h,'','',(x,w,h)=>office(x,w,h,rnd)))
 a.cell('箱5',S,S,(x,w,h)=>{framed(x,w,h,'さあ みんなで遊ぼう!','',(x,w,h)=>{x.fillStyle='#8c6a48';x.fillRect(0,0,w,h);x.fillStyle='#d9c9a8';x.fillRect(0,0,w*.62,h*.55);x.fillStyle='#5b4530';x.fillRect(0,h*.72,w,h*.28);x.fillStyle='#e9e2d2';x.fillRect(w*.1,h*.50,w*.5,h*.06)});character(x,w*.36,h*.50,w*.40)})
 a.cell('会議',1040,620,(x,w,h)=>{
  const dots=[[.565,.115,.034,'#f0702c'],[.655,.10,.022,'#2b5cc0'],[.655,.20,.038,'#c8402c'],[.60,.235,.017,'#2b5cc0'],[.245,.20,.020,'#f2c23a'],[.33,.395,.028,'#f2c23a'],[.41,.405,.022,'#ef8fb4'],[.49,.42,.03,'#f2c23a'],[.60,.40,.026,'#ef8fb4']]
  for(const [p,q,r,c] of dots)ell(x,w*p,h*q,w*r,w*r,c)
  write(x,'Mirai',w*.235,h*.205,w*.125,'#20242b',{family:gothic});write(x,'Meeting',w*.235,h*.375,w*.125,'#20242b',{family:gothic})
  write(x,'HITACHI',w*.03,h*.80,w*.112,'#23262c',{weight:800,family:'"Helvetica Neue",Arial,sans-serif',width:w*.45})
  write(x,'Tomorrow, Together',w*.565,h*.665,w*.030,'#23306a',{weight:600,family:gothic});x.save();x.translate(w*.56,h*.815);x.transform(1,0,-.14,1,0,0);write(x,'KDDI',0,0,w*.118,'#1c2f7c',{weight:900,family:'"Arial Black","Helvetica Neue",sans-serif',width:w*.30});x.restore()
 })
 a.cell('劇場名',560,96,(x,w,h)=>write(x,'Mirai Theater',w/2,h*.72,76,'#2a2d33',{align:'center',family:gothic,weight:600}))
 a.cell('変えられる',1000,330,(x,w,h)=>{write(x,'未来は自分たちで変えられる',w/2,h*.36,66,'#23262c',{align:'center',weight:600});write(x,'HITACHI',w*.20,h*.82,62,'#23262c',{weight:800,family:'"Helvetica Neue",Arial,sans-serif',width:w*.30});x.save();x.translate(w*.56,h*.82);x.transform(1,0,-.14,1,0,0);write(x,'KDDI',0,0,66,'#1c2f7c',{weight:900,family:'"Arial Black","Helvetica Neue",sans-serif',width:w*.22});x.restore()})
 // 劇場の三面。中央は案内役の人物、左右は青い顔。
 const drape=(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#16337f'],[.7,'#2c5fc4'],[1,'#173a8c']);x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const p=w*rnd();x.fillStyle=`rgba(${120+80*rnd()|0},${170+60*rnd()|0},255,${.05+.18*rnd()})`;x.fillRect(p,h*.1*rnd(),1+7*rnd(),h*(.5+.4*rnd()))}for(let i=0;i<26;i++)line(x,[[w*.5+(i-13)*w*.02,h*.80],[w*(i/25)*1.4-w*.2,h]],'rgba(150,200,255,.28)',2)}
 a.cell('幕中',1000,480,(x,w,h)=>{drape(x,w,h);x.save();x.translate(w*.5,h*.98);x.scale(h*.0019,h*.0019)
  poly(x,[[-86,0],[-120,-150],[-70,-216],[70,-216],[120,-150],[86,0]],'#e4eef4');poly(x,[[-120,-150],[-70,-216],[-30,-214],[-46,0],[-88,0]],'#ee5a5e');poly(x,[[120,-150],[70,-216],[30,-214],[46,0],[88,0]],'#ee5a5e');line(x,[[-110,-130],[-140,-60],[-46,-70]],'#ee5a5e',42);line(x,[[110,-130],[140,-60],[46,-70]],'#ee5a5e',42);ell(x,-40,-70,24,18,'#f3c9a4');ell(x,40,-70,24,18,'#f3c9a4')
  for(let i=0;i<4;i++)ell(x,0,-190+44*i,6,6,'#6aa8d8');ell(x,0,-282,62,66,'#f6d2b0');poly(x,[[-66,-290],[-62,-352],[0,-378],[62,-352],[66,-290],[40,-312],[-40,-312]],'#1d1a22');poly(x,[[-70,-330],[-50,-384],[0,-398],[54,-382],[70,-332],[0,-350]],'#2d62c4');line(x,[[-72,-330],[-104,-316]],'#e4574f',14)
  line(x,[[-34,-282],[-22,-290],[-10,-282]],'#241a1a',5);line(x,[[10,-282],[22,-290],[34,-282]],'#241a1a',5);line(x,[[-18,-254],[0,-244],[18,-254]],'#a83a3a',5);ell(x,-38,-262,10,7,'#f0a08c');ell(x,38,-262,10,7,'#f0a08c');x.restore()})
 a.cell('幕左',900,480,(x,w,h)=>{drape(x,w,h);const cx=w*.52,cy=h*.50,r=h*.40;halo(x,cx-r*.3,cy-r*.3,r*1.7,[0,'rgba(150,210,255,.7)'],[1,'rgba(60,120,255,0)']);x.save();x.beginPath();x.arc(cx,cy,r,0,2*pi);x.clip();x.fillStyle=grad(x,cx-r,cy-r,cx+r,cy+r,[0,'#bfe2ff'],[.5,'#5aa2ec'],[1,'#1c4fa8']);x.fillRect(cx-r,cy-r,2*r,2*r)
  for(const d of [-.32,.34]){ell(x,cx+d*r,cy-.10*r,r*.17,r*.07,'#e6f4ff');ell(x,cx+d*r,cy-.10*r,r*.07,r*.065,'#123a70');line(x,[[cx+(d-.20)*r,cy-.30*r],[cx+d*r,cy-.36*r],[cx+(d+.20)*r,cy-.29*r]],'rgba(20,60,130,.55)',6)}line(x,[[cx+.03*r,cy-.06*r],[cx-.06*r,cy+.24*r],[cx+.08*r,cy+.27*r]],'rgba(20,70,150,.5)',6);ell(x,cx,cy+.50*r,r*.22,r*.06,'#2f6cc0');x.restore()})
 a.cell('幕右',900,480,(x,w,h)=>{drape(x,w,h);const cx=w*.48,cy=h*.50,r=h*.41,v=[[-.45,-.8],[.05,-1],[.5,-.82],[.78,-.35],[.72,.2],[.45,.7],[.05,1],[-.35,.82],[-.66,.35],[-.76,-.25],[-.25,-.35],[.25,-.4],[.05,.05],[.0,.35],[-.2,.55],[.3,.5],[-.42,.05],[.52,-.05]].map(([p,q])=>[cx+p*r,cy+q*r]),t=[[0,1,10],[1,11,10],[1,2,11],[2,3,11],[3,17,11],[3,4,17],[4,5,15],[4,15,17],[5,6,15],[6,14,15],[6,7,14],[7,8,14],[8,16,14],[8,9,16],[9,0,10],[9,10,16],[10,11,12],[10,12,16],[11,17,12],[12,17,15],[12,15,13],[12,13,16],[13,14,16],[13,15,14]];for(const [i,j,k] of t){const g=.45+.55*rnd();poly(x,[v[i],v[j],v[k]],`rgb(${150*g+60|0},${185*g+50|0},${225*g+30|0})`)}ell(x,cx-.30*r,cy-.16*r,r*.10,r*.05,'#2f4f86');ell(x,cx+.36*r,cy-.18*r,r*.10,r*.05,'#2f4f86')})
 a.cell('前室幕',760,440,(x,w,h)=>{x.fillStyle='#e9edf0';x.fillRect(0,0,w,h);write(x,'Mirai Theater',w*.12,h*.42,46,'#2b2f36',{family:gothic});['Society has continued to change.','It will surely keep changing in the future.','Here you can encounter technologies that will change a new future.'].forEach((t,i)=>write(x,t,w*.12,h*(.55+.085*i),19,'#3c4149',{family:gothic,weight:600}))})
 // 遊び場の布幕と縦型の画面。
 a.cell('遊び場',1500,600,(x,w,h)=>{
  x.fillStyle=grad(x,0,0,0,h,[0,'#eef0ea'],[.6,'#cfe2ea'],[1,'#5aa0d0']);x.fillRect(0,0,w,h)
  for(let i=0;i<46;i++){const l=26+44*rnd(),p=w*rnd(),t=h*(.12+.34*rnd());x.fillStyle=`rgba(${110+60*rnd()|0},${165+40*rnd()|0},${205+30*rnd()|0},.42)`;x.fillRect(p,t,l,h*.62-t);for(let r=0;r<12;r++){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(p+4,t+7+r*14,l-8,6)}}
  for(let i=0;i<7;i++){const p=w*(.07+.14*i);poly(x,[[p,h*.08],[p+w*.16,h*.44],[p+w*.13,h*.46]],'rgba(255,250,214,.55)')}
  const cart=(p,q,s,c)=>{x.fillStyle=c;x.fillRect(p,q,s*1.5,s*.7);x.fillStyle='#fff';x.fillRect(p+s*1.05,q+s*.12,s*.36,s*.28);ell(x,p+s*.34,q+s*.76,s*.15,s*.15,'#333');ell(x,p+s*1.16,q+s*.76,s*.15,s*.15,'#333')}
  for(let i=0;i<6;i++)cart(w*(.05+.052*i),h*.60,38,['#f2b43a','#d8543a','#4a86c8','#f2b43a','#e8e4da','#c8483c'][i]);cart(w*.72,h*.27,70,'#e8c23a');cart(w*.80,h*.29,64,'#8a78b8');cart(w*.86,h*.62,44,'#d8483a');cart(w*.90,h*.47,30,'#4f9a5a')
  for(let i=0;i<30;i++)person(x,w*(.04+.92*rnd()),h*(.40+.26*rnd()),h*.12,{top:['#d8543a','#f2b43a','#4a86c8','#5aa86a','#e88ab0'][i%5],low:['#3a4250','#6a5a4a'][i%2],pose:i%3})
  for(let i=0;i<12;i++)ell(x,w*rnd(),h*(.10+.5*rnd()),9,9,['#f2d23a','#5ab8e8','#ee7a9a','#7ac86a'][i%4])
  for(let i=0;i<20;i++)cloud(x,w*rnd(),h*(.86+.12*rnd()),40,'rgba(255,255,255,.5)',rnd)
  x.fillStyle='rgba(244,245,238,.62)';x.fillRect(w*.33,h*.05,w*.36,h*.40)
  write(x,'HITACHI',w*.345,h*.18,62,'#23262c',{weight:800,family:'"Helvetica Neue",Arial,sans-serif',width:w*.17});write(x,'Tomorrow, Together',w*.558,h*.092,19,'#23306a',{weight:600,family:gothic});x.save();x.translate(w*.555,h*.188);x.transform(1,0,-.14,1,0,0);write(x,'KDDI',0,0,66,'#1c2f7c',{weight:900,family:'"Arial Black","Helvetica Neue",sans-serif',width:w*.105});x.restore()
  write(x,'Mirai Arcade',w*.505,h*.285,54,'#23262c',{align:'center',family:gothic});write(x,'Play for the future!',w*.505,h*.35,29,'#23262c',{align:'center',family:gothic,weight:600});write(x,'未来を遊べ!',w*.505,h*.405,27,'#23262c',{align:'center',weight:600})
 })
 for(let k=0;k<3;k++)a.cell('遊具'+k,228,400,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#e9f4fa'],[.4,['#a9d8ec','#cfe8f0','#f0dcd6'][k]],[1,'#4fb0d8']);x.fillRect(0,0,w,h);for(let i=0;i<5;i++)poly(x,[[w*(.2*i-.1),h*.30],[w*(.2*i+.08),h*(.14+.06*rnd())],[w*(.2*i+.28),h*.30]],'#7fb88a');for(let i=0;i<40;i++){x.fillStyle=['#f4f1ea','#e8785a','#f2c44a','#6aa8d8','#7ab86a'][i%5];x.fillRect(w*rnd()*.9,h*(.28+.40*rnd()),8+12*rnd(),6+10*rnd())}for(let i=0;i<9;i++)line(x,[[0,h*(.72+.03*i)],[w,h*(.71+.03*i)]],'rgba(255,255,255,.4)',2);if(k){/* 遊び方の画面。来場者の写真（2025年3月）で読めた文 */x.fillStyle='rgba(255,255,255,.88)';x.fillRect(12,h*.12,w-24,h*.66);const t=(s,y,z,c)=>write(x,s,w/2,h*y,z,c,{align:'center',weight:700,width:w-50});t('君たちの手で',.20,27,'#d9489c');t('未来をつくろう！',.28,27,'#d9489c');t('Shape the future with your own hands!',.33,9.5,'#b83a90');x.fillStyle='#a9cdea';x.fillRect(20,h*.36,w-40,h*.13);t('操作方法は簡単！',.40,13,'#fff');t('ターゲットに同じ色のボールをぶつけよう！',.44,11,'#fff');t('Operation is simple! Hit the same color ball to the target!',.475,7,'#2f6fb0');for(const [n,X] of [['1',.18],['2',.56]]){ell(x,w*X,h*.55,8,8,'#2f6fd0');write(x,n,w*X,h*.563,12,'#fff',{align:'center'})}for(const [X,Y,r,c] of [[.3,.64,17,'#e0468c'],[.2,.73,8,'#9ccb3a'],[.3,.73,8,'#e0468c'],[.4,.73,8,'#4a90d8']])ell(x,w*X,h*Y,r,r,c)}else{x.fillStyle='#fff';x.fillRect(w*.34,h*.90,w*.32,h*.045);write(x,'START',w/2,h*.934,17,'#2f86c0',{align:'center'})}})
 a.cell('端末',150,100,(x,w,h)=>{x.fillStyle='#10131a';x.fillRect(0,0,w,h);x.fillStyle='#dfe7ef';x.fillRect(8,8,w-16,h-16);for(let i=0;i<3;i++)ell(x,w*(.36+.14*i),h*.5,6,6,'#3a6fd0')})
 a.cell('案内',190,470,(x,w,h)=>{x.fillStyle=grad(x,0,0,0,h,[0,'#1c5fd0'],[1,'#0d2f78']);x.fillRect(0,0,w,h);for(let i=0;i<8;i++)rnd()
  // 会期の写真で読めた文。下の館内の写真は描いていない（未確認）。
  const say=(t,y,z,X=13)=>write(x,t,X,y,z,'#fbfdff',{weight:700});[['受付を済まされた',38],['お客様はまずは❶プロローグへ',62],['入場いただきます。',86],['プロローグでのガイダンス後',128],['スタッフの誘導に従い',152],['❷メインシアターへ',176],['お進みください。',200]].forEach(([t,y])=>say(t,y,12.4))
  ;[['1.After completing registration,',222],['customers will first enter the Prologue.',235,19],['2.Then, please follow the staff\'s instructions',248],['to proceed to the Main Theater.',261,19]].forEach(([t,y,X])=>say(t,y,8,X))})
 a.cell('立て札',300,210,(x,w,h)=>{x.fillStyle='#e6e6e8';x.fillRect(0,0,w,h);const c=(t,y,z,k)=>write(x,t,w/2,y,z,k,{align:'center',weight:600,width:w-24});c('未来の都市',46,30,'#2b2d3c');c('参加型シアター受付',90,30,'#2b2d3c');c('〈事前に予約が必要です〉',130,22,'#c23a34');c('Reception for ticket holders with theater.',172,13,'#2b2d3c');c('〈Reservations are required〉',191,13,'#c23a34')})
 a.cell('非常口',220,110,(x,w,h)=>exitSign(x,w,h))
 return a.finish()
}

export function hallB({s,p,g,lights,rect,mobile}){
 const NW=onLine(lineA[1],82.6),NE=onLine(lineB[0],82.6),SE=onLine(lineB[0],219),SW=onLine(lineA[1],219),room=[NW,NE,SE,SW],spots=[],screens=[],top=8.7
 s.flat(room,F,[.5,.5,.52],K.carpet);s.shell(NW,NE,top,ink);s.shell(SW,SE,top,ink);for(const [q,l,y] of [[NW,lineA[1],84.4],[NE,lineB[0],84.4],[SW,lineA[1],216.8],[SE,lineB[0],216.8]])s.shell(q,onLine(l,y),top,ink);
 // 斜め回廊側の壁は8.4mまでなので、天井との間を塞ぐ。
 s.shell(NE,SE,top+.04,ink,0,8.3);
 // 南東の角は外装の折れが床際で室内へ.6m入り込むので、暗い壁で囲む。
 {const m=[62.52,32.32];s.shell(m,onLine(lineB[0],214.6),top,ink);s.face([[m[0],F,m[1]],[m[0],F,33.04],[m[0],.28,33.04],[m[0],1.95,m[1]]],ink)}
 s.lid(room,top,[.011,.011,.016])
 for(let i=0;i<7;i++){const a=at(322+30*i,86),b=at(326+30*i,206);truss(s,a,[b[0],b[1]],Math.min(6.5,height(...b)-.6),.45,mobile?1.8:1.1);if(i%2===0)fixture(s,at(322+30*i,130)[0],at(0,130)[1],6.35)}
 for(let i=0;i<4;i++)truss(s,at(306+8*i,96+32*i),at(526-6*i,96+32*i),6.95,.4,mobile?1.8:1.2)
 // 入口の、裾に灯を並べた暗い幕。
 {
  const l=ats([[327,162],[330,159.6],[334,158.6],[339,160.4],[352,187]]),q=track(l),N=Math.ceil(q.length/(mobile?.12:.06))
  s.grid((x,y)=>{const t=x*q.length,z=q.at(t,.05*Math.sin(t*2*pi/.24)+.015*Math.sin(t*9));return [z[0],F+.05+y*5,z[1]]},N,2,[.030,.040,.070],K.velvet)
  for(let i=0;i<7;i++)for(const o of [-.13,.13]){const a=q.at(q.length*(i+.25)/7,o),b=q.at(q.length*(i+.75)/7,o);s.bar(a,b,F+.02,F+.045,.03,[1.5,1.36,1.0],K.glow)}
  spots.push([q.at(q.length*.7,-.7),1.2,.12],[q.at(q.length*.7,.7),1.2,.12])
 }
 // キューブ。上下の黒い枠、下端の灯、三面の画面と東の点検面。
 cubes.forEach((c,i)=>{
  const v=ats(c),m=v.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]),grow=(e)=>v.map(([a,b])=>{const l=Math.hypot(a-m[0],b-m[1]);return [m[0]+(a-m[0])*(l+e)/l,m[1]+(b-m[1])*(l+e)/l]})
  const lo=.30,hi=3.52
  s.prism(grow(-.22),F,lo,[.02,.02,.024],0);s.prism(grow(.012),lo-.10,lo,[.022,.022,.026],K.gloss);s.prism(grow(.012),hi,hi+.10,[.022,.022,.026],K.gloss)
  // 上の辺を左右に見る順で面を貼る：0 北、1 東、2 南、3 西。
  for(const [a,b,e] of [[1,0,0],[2,1,1],[3,2,2],[0,3,3]]){
   const A=grow(0)[a],B=grow(0)[b]
   if(e===1){s.wall(A,B,lo,hi,[.62,.62,.63]);const q=along(A,B);for(const t of [.62,.98])s.bar(q.at(q.l*t-.01,-.012),q.at(q.l*t+.01,-.012),lo+.05,lo+2.1,.01,[.3,.3,.32]);continue}
   const n=['箱'+[0,1,2,3][i],0,'箱'+[5,4,3,1][i],'箱'+[0,1,2,3][i]][e]
   p.board(A,B,lo,hi,rect[n],[.90,.90,.90],2);screens.push([A,B,3.1,i===2?[.30,.42,.34]:[.44,.42,.38]])
  }
  const w=grow(-.02);for(let k=0;k<4;k++)s.bar(w[k],w[(k+1)%4],lo-.135,lo-.105,.03,[1.55,1.25,1.22],K.glow)
  spots.push([m,2.9,.30,[1,.82,.84]])
 })
 // 受付：白い台、張り出した壁と文字、縦長の案内。
 {
  const x=397.2,y0=86,y1=113.4,h=4.55,white=[.80,.80,.80],q=ats(antechamber)
  s.box(at(x,0)[0],at(399.7,0)[0],F,h,at(0,y0)[1],at(0,y1)[1],white)
  s.box(at(386.8,0)[0],at(390.8,0)[0],F,1.03,at(0,90)[1],at(0,107.4)[1],[.84,.84,.84],K.gloss);s.box(at(386.6,0)[0],at(391,0)[0],1.03,1.08,at(0,89.6)[1],at(0,107.8)[1],[.93,.93,.93],K.gloss)
  const u=at(x,0)[0]-.02,b=(l,r,y,t,n,c,e)=>p.board([u,at(0,l)[1]],[u,at(0,r)[1]],y,t,rect[n],c,e);b(88.6,112.2,1.58,4.04,'会議',[1.25,1.25,1.25],0)
  s.box(u-.10,u-.02,F,2.02,at(0,86.6)[1],at(0,90.6)[1],ink,K.gloss);p.board([u-.105,at(0,86.9)[1]],[u-.105,at(0,90.3)[1]],.25,1.92,rect['案内'],[1,1,1],2)
  // 受付の立て札。場所と大きさは写真1枚からの推定。
  {const X=at(385.2,0)[0],z0=at(0,103.4)[1],z1=at(0,106.8)[1],m=(z0+z1)/2;p.board([X-.012,z0],[X-.012,z1],1.36,1.78,rect['立て札'],[1,1,1],0);s.box(X-.010,X,1.36,1.78,Math.min(z0,z1),Math.max(z0,z1),[.80,.80,.81]);s.rod([X+.012,F,m],[X+.012,1.60,m],.012,ink,0,8);s.disc([X+.012,m],.14,F+.012,ink,0,20)}
  belt(s,ats([[381.6,94],[381.6,103],[383.4,111]]));for(const [a,c] of [[94,103],[103,111]])s.wall(at(a===94?381.6:381.6,a),at(c===111?383.4:381.6,c),F+.86,F+.92,[.72,.07,.09],K.wool)
  spots.push([at(393,100),2.4,1.25],[at(393,121),1.9,.8])
  // 前室。六角の白い壁、映写面、立ち位置の印。
  const [d0,d1]=antechamberDoor,wall=[.62,.625,.63],hh=4.3,t=x=>x
  const run=(a,b,cut)=>{const l=along(a,b);pierced(s,a,b,hh,.16,wall,cut||[],0,[.44,.445,.45])}
  run(q[0],q[5],[[along(q[0],at(399.5,d0)).l,along(q[0],at(399.5,d1)).l,2.32]]);run(q[5],q[4]);run(q[4],at(449.6,151.25));run(at(460.4,135),q[2]);run(q[2],q[1]);run(q[1],q[0])
  run(at(449.6,151.25),at(460.4,135),[[.30,3.0,2.4]])
  p.board([at(399.5,0)[0]-.10,at(0,113.8)[1]],[at(399.5,0)[0]-.10,at(0,129.2)[1]],2.58,3.04,rect['劇場名'],[1.2,1.2,1.2])
  s.flat(q,F+.004,[.17,.172,.18],K.floor);s.lid(q,hh,[.05,.05,.055])
  const c0=at(408,90.6),c1=at(452,90.6);s.bar([c0[0]-.05,c0[1]-.03],[c1[0]+.05,c1[1]-.03],1.12,3.98,.05,ink);p.board(c0,c1,1.16,3.94,rect['前室幕'],[.92,.92,.92],2)
  lights(q,{screens:[[c0,c1,2.8,[.80,.82,.84]]],spots:[[at(428,120),4.4,.22]]})
  for(let r=0;r<5;r++)for(let i=0;i<7;i++){const [a,b]=at(411+5.8*i,108.6+4.6*r);s.box(a,a+.62,F+.004,F+.0065,b,b+.035,[.8,.8,.8])}
  for(let r=0;r<4;r++)for(let i=0;i<9;i++)s.disc(at(413+4.2*i,133+4.4*r),.035,F+.0066,[.8,.8,.8],0,8)
 }
 // 楕円の劇場。
 {
  const ring=(a,b,n=64)=>Array.from({length:n+1},(_,i)=>at(...ovalPoint(a+(b-a)*i/n)))
  const wallH=6.1,dark=[.030,.031,.040],spans=[[ovalGates[0][1],ovalGates[1][0]+2*pi],[ovalGates[1][1],ovalGates[0][0]]]
  const theatre=ring(0,2*pi,72).slice(0,-1);s.flat(theatre,F+.004,[.085,.085,.13],K.wool);s.lid(ats([[455,88],[573,88],[573,184],[455,184]]),6.6,[.010,.010,.015])
  for(const [a,b] of spans){const l=ring(a,b),n=track(l);s.ribbon(l,F,wallH,dark);s.ribbon(l.map((q,i)=>n.at(n.s[i],-.16)),F,wallH,[.10,.10,.115])}
  for(const [a,b] of ovalGates){s.ribbon(ring(a,b,8),2.36,wallH,dark);for(const t of [a,b]){const q=at(...ovalPoint(t));s.box(q[0]-.07,q[0]+.07,F,2.36,q[1]-.07,q[1]+.07,[.12,.12,.14])}}
  // 中央の反った幕と、左右の壁に沿う二面。
  const arc=(l,y,h,n,c)=>{const q=track(l);p.ribbon(l,y,h,c,0,(x,t)=>{const r=rect[n];return [2+r[0]+(r[2]-r[0])*x,r[1]+(r[3]-r[1])*t]},1,.35)}
  const mid=track(ats([[549,110],[553.4,117],[556.4,126],[557.4,136],[556,146],[551.6,156],[544,166.4]]))
  // 客席から見て左が北。
  const Lc=mid.at(0),Rc=mid.at(mid.length);arc(Array.from({length:22},(_,i)=>mid.at(mid.length*i/21)),.95,4.55,'幕中',[1,1,1])
  s.ribbon(Array.from({length:22},(_,i)=>mid.at(mid.length*i/21,-.10)),.80,4.66,ink,K.gloss);s.ribbon(Array.from({length:22},(_,i)=>mid.at(mid.length*i/21,.012)),4.55,4.62,ink);s.ribbon(Array.from({length:22},(_,i)=>mid.at(mid.length*i/21,.012)),.86,.95,ink)
  const side=(a,b,n)=>{const l=Array.from({length:26},(_,i)=>at(...ovalPoint(a+(b-a)*i/25,.965)));arc(l,.62,5.12,n,[.95,.95,.95]);s.ribbon(l,5.12,5.20,ink);s.ribbon(l,.54,.62,ink);return l}
  const l=side(-1.86,-.58,'幕左'),r=side(.50,1.30,'幕右')
  lights(theatre,{screens:[[mid.at(0),mid.at(mid.length),3.4,[.24,.36,.86]],[l[0],l.at(-1),4.2,[.20,.36,.86]],[r[0],r.at(-1),4.2,[.24,.38,.86]]],spots:[[at(505,132),6.4,.55,[.30,.12,.72]],[at(480,134),4,.05]]})
  // 舞台の黒い段。
  {const e=ats(platform);s.prism(e,F,.62,[.02,.02,.026],K.gloss,[.035,.035,.045],K.floor)}
  // 腰掛け：紫に照る座面、三色の縁、卓上の端末。
  for(const [a,b] of seats){
   const q=along(at(...a),at(...b));s.bar(q.at(0),q.at(q.l),F,.43,.46,[.022,.022,.028]);s.bar(q.at(0),q.at(q.l),.43,.47,.52,[.16,.13,.26],K.wool)
   for(const [y,c] of [[.405,[.05,.30,.52]],[.42,[.10,.46,.28]],[.435,[.62,.55,.08]]])s.bar(q.at(0,-.262),q.at(q.l,-.262),y,y+.010,.012,c,[K.glow,0])
   for(const t of [.2,.5,.8]){const c=q.at(q.l*t),M=place(c[0],c[1],[1,0],.47);p.sheet([M(-.13,.012,-.09),M(.13,.012,-.09),M(.13,.012,.09),M(-.13,.012,.09)],rect['端末'],[.62,.62,.66],2);s.box(-.14,.14,0,.010,-.10,.10,[.03,.03,.035],K.gloss,M)}
  }
  for(let i=0;i<4;i++){truss(s,at(470+24*i,98),at(470+24*i,172),5.75,.4,mobile?1.8:1.2);fixture(s,at(474+24*i,120)[0],at(0,120)[1],5.6,[.7,.35,2.1],[1,0]);fixture(s,at(474+24*i,150)[0],at(0,150)[1],5.6,[.35,.5,2.1],[1,0])}
 }
 // Mirai Arcade。裾が手前へ流れる布幕、三台の縦型画面と長椅子。
 for(const [x0,x1,y] of [[411.4,452.6,197.6],[455,494.6,199]]){
  const a=at(x0,y),b=at(x1,y),w=b[0]-a[0],fold=t=>t<.30?.55*(1-t/.30)**2:0,sag=x=>.16*Math.sin(x*pi)
  const M=(x,t)=>[a[0]+w*x,F+.05+3.52*t-sag(x)*t*.4,a[1]+.36-.34*Math.sin(x*pi)-fold(t)*-1-.1]
  p.grid(M,20,10,[1.2,1.2,1.2],0,(x,t)=>{const r=rect['遊び場'];return [r[0]+(r[2]-r[0])*(1-x),r[1]+(r[3]-r[1])*t]})
  s.rod([a[0]-.05,3.66,a[1]-.05],[b[0]+.05,3.66,b[1]-.05],.03,alloy,K.metal,6);for(const e of [a[0]-.04,b[0]+.04])s.rod([e,F,a[1]-.07],[e,3.66,a[1]-.07],.03,soot,K.metal,6)
  for(let k=0;k<3;k++){
   const c=[a[0]+w*(.36+.14*k),a[1]-.10],P=place(c[0],c[1],[(k-1)*-.10,-1]);s.box(-.40,.40,0,1.96,-.18,.10,[.018,.018,.022],K.gloss,P)
   p.sheet(front(P,-.35,.35,.34,1.86,.108),rect['遊具'+k],[.95,.95,.95],2);screens.push([[P(.35,0,.12)[0],P(.35,0,.12)[2]],[P(-.35,0,.12)[0],P(-.35,0,.12)[2]],1.5,[.62,.74,.80]])
  }
  s.box(a[0]+w*.25,a[0]+w*.75,F,.44,a[1]-1.72,a[1]-1.28,[.035,.035,.042],K.wool);spots.push([[a[0]+w*.5,a[1]-.9],2.7,.34])
 }
 // 裏手の控え室と、白い案内壁。
 s.box(at(401,0)[0],at(409.6,0)[0],F,4.4,at(0,200)[1],at(0,216)[1],[.06,.06,.07]);s.box(at(410,0)[0],at(496,0)[0],F,3.9,at(0,199.8)[1],at(0,216)[1],[.022,.022,.027])
 {const a=at(496.4,203.4),b=at(535.6,203.4);s.bar([a[0],a[1]+.09],[b[0],b[1]+.09],F,3.7,.14,[.80,.80,.80]);p.board(at(533,202.95),at(501,202.95),1.32,3.16,rect['変えられる'],[1.2,1.2,1.2]);spots.push([at(516,198.6),2.6,.8])}
 // 裏手の戸と誘導灯。
 for(const x of [337,398,524]){const [u,v]=at(x,82.9);s.box(u-.95,u+.95,F,2.15,v,v+.035,[.05,.05,.058],K.gloss);s.box(u-.012,u+.012,F,2.15,v+.035,v+.04,[.012,.012,.014]);p.board([u-.33,v+.05],[u+.33,v+.05],2.28,2.60,rect['非常口'],[1.05,1.05,1.05],2)}
 for(const [x,y,r,e] of [[330,125,3.4,.13],[364,170,3.4,.10],[352,105,3.2,.10],[430,178,4,.08],[480,180,4,.08],[528,188,4,.14],[322,196,3,.08]])spots.push([at(x,y),r,e])
 lights(room,{screens,spots,days:[]})
}

export function corridorB({s,p,g,lights,rect,mobile}){
 const W=lineB[0],E=lineB[1],north=83.4,south=217.8,a=onLine(W,north),b=onLine(W,south),c=onLine(E,north),d=onLine(E,south),room=[a,c,onLine(E,219),onLine(W,219)],spots=[],top=8.4
 s.flat([a,c,onLine(E,219.6),onLine(W,219.6)],F,[.60,.605,.60],K.paver)
 const L=(f,py)=>along(onLine(f,north),onLine(f,py)).l,cw=[[L(W,gates.bHall[1]),L(W,gates.bHall[2]),3.02]],ce=[[L(E,gates.bC[1]),L(E,gates.bC[2]),3.02]]
 const qw=pierced(s,a,b,top,.36,navy,cw,0,ink),qe=pierced(s,c,d,top,.36,ink,ce,0,navy),n=mobile?64:112
 streaks(s,a,b,-.184,.10,4.5,seeded(301),n,cw);streaks(s,c,d,.184,.10,4.5,seeded(733),n,ce)
 for(const [q,[m,e,t],o] of [[qw,cw[0],-1],[qe,ce[0],1]]){s.bar(q.at(m-.05,o*.24),q.at(e+.05,o*.24),t,t+.16,.12,[.09,.095,.10],K.metal);openPair(s,q,m,e,t,-o,[.045,.05,.065])}
 s.shell(a,c,top,navy);{const m=[(a[0]+c[0])/2,a[1]+.03];for(const x of [-.92,.92])s.box(m[0]+x-.88,m[0]+x+.88,F,2.2,m[1],m[1]+.04,[.05,.06,.12],K.gloss);p.board([m[0]-.33,m[1]+.09],[m[0]+.33,m[1]+.09],2.36,2.68,rect['非常口'],[1.05,1.05,1.05],2)}
 const reach=199;s.lid([a,c,onLine(E,reach),onLine(W,reach)],top,[.030,.034,.052])
 {
  const y=6.2,path=[88,118,150,176,196].map(py=>{const l=onLine(W,py),r=onLine(E,py),u=(l[0]+r[0])/2,v=(l[1]+r[1])/2;return [u,Math.min(y,height(u,v)-.8),v]})
  for(let i=1;i<path.length;i++)s.rod(path[i-1],path[i],.375,[.050,.054,.066],K.gloss,16)
  for(const q of path){s.lathe((x,h,z)=>[q[0]+x,q[1]+h,q[2]+z],[[.39,-.03],[.39,.03]],[.09,.095,.1],K.metal,16);s.rod([q[0],q[1]+.37,q[2]],[q[0],height(q[0],q[2]),q[2]],.012,steel,K.metal,4)}
 }
 const view=bay(s,g,W,E)
 benches.slice(8).forEach(l=>benchRow(s,l))
 for(const py of [100,122,144,166,190,206]){const u=onLine(W,py),v=onLine(E,py);spotPair(s,u[0]+.30,u[1],Math.min(4.75,height(...u)-.6),[1,-.25]);spotPair(s,v[0]-.30,v[1],Math.min(4.75,height(...v)-.6),[-1,.25]);spots.push([[u[0]+1.2,u[1]],1.4,.34],[[v[0]-1.2,v[1]],1.4,.34])}
 const w0=view.point(0,1.2),w1=view.point(1,1.2)
 lights(room,{spots,days:[[[w1[0],w1[2]],[w0[0],w0[2]],3.1]]})
}
