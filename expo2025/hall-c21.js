// C21 セネガル館の館内。平面と高さは2025年8月の全周映像から交会した hall-c21-plan.js の値。
// 解説面の文言は会期中の実写の書き起こし。写真と上映は独自の静止表現で、実写・音・映像は含まない。
import * as T from './lib/three.module.min.js'
import * as P from './hall-c21-plan.js'
import {finish,kit,measure,plate,sheets,slice} from './hall-c21-kit.js'

const H=3.2,Y=P.floorLevel
const C={wall:[.5,.51,.53],dark:[.17,.175,.19],deck:[.3,.32,.345],slate:[.3,.312,.33],yellow:[.94,.76,.13],green:[.03,.46,.24],red:[.74,.13,.17],white:[.84,.85,.86],
  screen:[.55,.55,.56],black:[.075,.075,.085],louver:[.66,.45,.33],shelf:[.8,.62,.42],carpet:[.33,.305,.28],column:[.5,.53,.57],
  sea:[.12,.34,.5],steel:[.62,.65,.68],gold:[.78,.62,.25],straw:[.84,.7,.46],tactile:[.8,.62,.16],ebony:[.12,.085,.07],teak:[.52,.27,.13]}
const white=[1,1,1],back=p=>[...p].reverse(),length=p=>measure(p).at(-1)
function dice(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
// 床を照らす灯の位置 [u,w,取付高さ,強さ]
const lamps=[[22.2,3.6,5,.16],[22.4,6.4,5,.2],[22.3,9.4,5,.2],[22.4,12.4,5,.2],[22.4,15.4,5,.2],[22.1,18.6,5,.18],[20.9,20.2,5,.14],[14.4,4.2,6,.12],[15.6,7.3,6,.2],[17,5,6,.14],
  [14.2,12.4,3.2,.2],[17.2,12.6,3.2,.24],[18.3,14.4,3.2,.26],[17.2,16.4,3.2,.22],[18.4,18.4,3.2,.24],[17.4,19.6,3.2,.14]]

function shell(b,R){
  const {left,right,front,back:rear,roof}=P.room
  // 毛足のむらは約30cm間隔の明度をなめらかにつなぐ。
  const nu=42,nw=66,grain=Array.from({length:(nu+1)*(nw+1)},()=>.93+.14*R())
  for(let j=0;j<nw;j++)for(let i=0;i<nu;i++){
    const u=left+(right-left)*i/nu,p=left+(right-left)*(i+1)/nu,w=front+(rear-front)*j/nw,q=front+(rear-front)*(j+1)/nw,g=(a,c)=>grain[c*(nu+1)+a]
    b.face(C.carpet,[[u,Y,w],[p,Y,w],[p,Y,q],[u,Y,q]],{tone:[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)]})
  }
  for(const [a,c] of P.doors)b.face(C.carpet,[[a,.011,2],[c,.011,2],[c,.011,front],[a,.011,front]])
  const [[a0,a1],[b0,b1]]=P.doors
  for(const [u,v,k,h] of [[left,a0-.42,C.slate,3.42],[a0-.42,a0,C.wall,3.08],[a1,b0,C.wall,3.08],[b1,right,C.wall,3.08]])b.wall(k,slice([[u,front],[v,front]],0,v-u),0,h)
  b.wall(C.dark,[[left,front-.01],[18.4,front-.01],[right,front-.01]],3.08,roof)
  for(const [a,c] of P.doors){for(const u of [a,c])b.wall(C.column,[[u,2],[u,front]],0,3.08);b.face(C.column,[[a,3.08,2],[c,3.08,2],[c,3.08,front],[a,3.08,front]]);b.box(C.black,(a+c)/2,front+.09,3.06,1.9,.2,.16)}
  b.wall(C.dark,[[left,front],[left,7],[left,rear]],0,roof);b.wall(C.dark,[[left,rear],[right,rear]],0,roof)
  b.wall(C.dark,[[right,front],[right,rear]],0,H);b.wall(C.dark,[[right,front],[right,12],[right,rear]],5.85,roof)
  // 右壁の上部は砂丘と天幕、奥が樹林の写真壁。
  const side=[[right-.02,rear],[right-.02,18],[right-.02,15.1],[right-.02,11],[right-.02,7],[right-.02,front]]
  b.print('forest',side,0,6.7,H,5.85,{off:0,tint:[.86,.86,.84]});b.print('dunes',side,6.7,length(side),H,5.85,{off:0,tint:[.92,.88,.84]})
  // 折板の天井、梁、つなぎ、銀色のダクト、灯具の吊り棒。
  for(let u=left,i=0;u<right-.01;u+=.41,i++){const p=Math.min(right,u+.41),h=roof-(i%2?.07:0);b.face(i%2?C.deck:C.deck.map(v=>v*.6),[[u,h,front],[p,h,front],[p,h,rear],[u,h,rear]]);b.face(C.dark,[[p,roof,front],[p,roof-.07,front],[p,roof-.07,rear],[p,roof,rear]])}
  for(let w=3.6;w<rear;w+=3.2){b.box(C.dark,(left+right)/2,w,6.68,right-left,.3,.13);b.box(C.steel,(left+right)/2,w+1.4,6.94,right-left,.06,.06)}
  const tube=(a,c,r)=>b.rod(t=>C.steel.map(v=>v*(.72+.5*Math.abs(Math.sin(t*Math.PI)))),a,c,r,12)
  tube([21.35,6.2,3.1],[21.35,6.2,20.9],.24);tube([22.75,6.42,2.9],[22.75,6.42,21.2],.17);tube([14.2,6.35,2.8],[14.2,6.35,10.6],.22);tube([17.3,6.45,2.8],[17.3,6.45,10.6],.16);tube([21.35,6.2,5.4],[17.3,6.45,5.4],.15);tube([22.75,6.42,14.2],[24.3,6.1,14.2],.14)
  // 中2階へ渡る三本の曲がりダクトと、電路の吊り枠。
  for(let i=0;i<3;i++){const w=8.7+i*.42,p=[[21.2,6.25,w-1.6],[20.9,6.3,w-.6],[20.2,6.3,w],[17.6,6.3,w],[16.9,6.2,w+.5],[16.7,6.05,w+1.3]];for(let k=1;k<p.length;k++)tube(p[k-1],p[k],.13)}
  for(const [u,w,l] of [[19.6,4.2,4.6],[23.7,5,13.5],[13.2,3.2,7]]){for(const o of [-.11,.11])b.box(C.steel,u+o,w+l/2,5.95,.025,.06,l);for(let q=0;q<=l;q+=.55)b.box(C.steel,u,w+q,5.95,.22,.02,.03);for(let q=.3;q<l;q+=1.9)for(const o of [-.12,.12])b.rod(C.steel,[u+o,6,w+q],[u+o,7.1,w+q],.007,3)}
  for(let w=3.5;w<21;w+=.9)for(const [u,y,r] of [[21.35,6.2,.25],[22.75,6.42,.18]])b.rod(C.dark,[u,y+r,w],[u,7.1,w],.008,4)
  const spot=(u,y,w,lean)=>{b.rod(C.black,[u,y+.2,w],[u,y+.08,w],.012,4);b.rod(C.black,[u-lean*.05,y+.09,w],[u+lean*.1,y-.07,w],.045,8);b.lathe(white,u+lean*.104,w,y-.078,[[.036,0],[0,.002]],{n:8})}
  for(const u of [21.9,23.1]){b.box(C.black,u,11.9,5.2,.035,.035,18.6);for(let w=3;w<21;w+=1.55)spot(u,5.02,w+(u>22?.7:0),u>22?1:-1)}
  for(const u of [14.6,17.5]){b.box(C.black,u,6.6,5.6,.035,.035,8);for(let w=3.2;w<10.5;w+=1.5)spot(u,5.42,w,u<15?-1:1)}
}

function displays(b){
  const S=P.sections
  // 右の波打つ壁。版面と投影面が交互に続く。見る側から左→右は奥→手前。
  for(const [key,k] of [['overview',[.15,.145,.145]],['film1',C.screen],['deal',[.09,.21,.17]],['film2',C.screen],['teranga',C.yellow],['health',[.66,.16,.16]],['red',C.red]]){
    const path=P.aisle(...S[key]),view=back(path),l=length(view)
    b.wall(k,path,0,H);b.bridge(C.dark,path,path.map(([,w])=>[P.room.right,w]),H)
    if(key==='film1'||key==='film2')b.print(key==='film1'?'film0':'film1',view,.03,l-.03,1.2,2.45,{glow:1.02,rows:2})
    else if(key!=='red')b.print(key,view,0,l,.02,H-.01,{tint:[1.04,1.04,1.04]})
  }
  const far=back(P.film3)
  b.wall(C.screen,P.film3,0,H);b.print('film2',far,.02,length(far)-.02,1.2,2.45,{glow:1.02,rows:2});b.wall(C.red,[...P.redEnd,[21.95,P.room.back]],0,H)
  b.cap(C.dark,[[24.42,20.1],...P.film3.slice(1),...P.redEnd.slice(1),[21.95,21.8],[24.6,21.8],[24.6,20.1]],H)
  // 国旗色の歓迎壁と、続く黄色い曲面。
  const f=P.flagWall,fl=length(f)
  ;[C.dark,C.green,C.yellow,C.red].forEach((k,i)=>b.wall(k,slice(f,[0,1,1.98,2.95][i],[1,1.98,2.95,fl][i]),0,H))
  b.relief('welcome',f,fl-2.49,fl-.02,2.07,3.13,{side:[.62,.64,.66]});b.relief('greeting',f,1.8,3.28,.91,1.21,{front:[.09,.09,.09],side:[.05,.05,.05],depth:.03,layers:4})
  const star=Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5+.5),r=i%2?.1:.27;return [2.5+r*Math.cos(a),1.55+r*Math.sin(a)]}),on=(s,y,o)=>{const [[u,w]]=slice(f,s,s+.001,o);return [u,y,w]}
  for(let i=0;i<10;i++){const p=star[i],q=star[(i+1)%10];b.face(C.green,[on(2.5,1.55,.065),on(...p,.065),on(...q,.065)]);b.face(C.green.map(v=>v*.6),[on(...p,.01),on(...q,.01),on(...q,.065),on(...p,.065)])}
  const tree=P.baobab,tl=length(tree)
  b.wall(C.yellow,tree,0,H);b.print('baobab',tree,.03,tl-.02,.45,2.73,{tint:[.94,.94,.95]})
  b.relief('vision',tree,1.32,3.17,1.73,2.56,{front:[.96,.96,.95],side:[.42,.43,.42],depth:.035});b.relief('nation',tree,1.3,3.15,1.1,1.76,{depth:.012,layers:3,off:.02,side:white})
  // 展示の島の裏側。海の面、サン・ルイの大判、陳列台。
  const sea=back(P.oceanWall),lv=back(P.saintLouis),ll=length(lv)
  b.wall(C.sea,P.oceanWall,0,H);b.print('ocean',sea,0,length(sea),0,H,{off:.006,tint:[.9,.95,1]})
  b.print('board',sea,.05,1.52,.93,2.08,{off:.035,tint:[.8,.82,.84]});for(const [a,c,y,h] of [[.04,1.54,.915,.015],[.04,1.54,2.08,.015],[.04,.055,.93,1.15],[1.52,1.54,.93,1.15]])b.wall(C.steel,slice(sea,a,c,.04),y,y+h,{rows:1})
  // 床から立つ黒い手の飾り。太い軸の上で五本の指が開く。
  const [hu,hw]=P.hand;b.lathe(C.ebony,hu,hw,0,[[.13,0],[.12,.03],[.05,.06],[.045,.5],[.035,.9],[.05,1.22],[.07,1.36]],{n:10});for(const [o,y,r] of [[-.15,1.5,.022],[-.08,1.62,.024],[0,1.66,.025],[.08,1.6,.023],[.15,1.46,.02]]){b.rod(C.ebony,[hu,1.33,hw+o*.35],[hu,1.33+(y-1.33)*.55,hw+o*.9],r);b.rod(C.ebony,[hu,1.33+(y-1.33)*.55,hw+o*.9],[hu,y,hw+o*.8],r*.8)}
  b.wall(C.wall,P.saintLouis,0,H);b.print('louis',lv,.02,ll-.02,1.25,3.07);b.print('qr',lv,ll-.5,ll-.18,1.02,1.34,{off:.03})
  b.wall(C.yellow,[P.baobab.at(-1),P.saintLouis.at(-1)],0,H)
  b.cap(C.yellow,[...P.flagWall,...P.baobab.slice(1),...back(P.saintLouis),P.oceanWall[0]],H)
  // 官邸の図の凸面と、裏の大会案内。
  const pl=length(P.palace),dl=length(P.drum)
  b.wall(C.green,P.palace,0,H);b.print('palace',P.palace,.06,pl-.06,.36,2.94);b.wall(C.yellow,P.drum,0,H);b.print('drum',P.drum,.32,dl-.32,1.5,3)
  b.wall(C.yellow,[P.palace.at(-1),P.drum[0]],0,H);b.wall(C.yellow,[P.drum.at(-1),P.palace[0]],0,H);b.cap(C.yellow,[...P.palace,...P.drum],H)
  for(const {inner,outer} of [P.lintelShop,P.lintelBack]){for(const p of [inner,outer])b.wall(C.yellow,p,2.5,H);b.bridge(C.yellow,inner,outer,2.5);b.bridge(C.yellow,inner,outer,H)}
  // 奥の緑の壁、曲面の投影面、職員用の扉。
  const gl=P.greenWall,sl=length(P.film4)
  b.wall(C.green,gl,0,3.24);b.print('painting',gl,.47,3.07,.95,2.7,{off:.02});b.wall(C.screen,P.film4,0,3.24);b.print('film3',P.film4,.03,sl-.03,1.05,2.5,{glow:1.02,rows:2});b.wall(C.green,P.greenEnd,0,3.24)
  b.wall(C.wall.map(v=>v*.8),[[19.5,21.77],[21.95,21.77]],0,H);b.wall(C.wall.map(v=>v*.95),[[20.39,21.74],[21.78,21.74]],0,2.5);for(const u of [20.36,21.81])b.box(C.steel,u,21.73,0,.06,2.56,.06);b.box(C.steel,21.085,21.73,2.5,1.5,.06,.06);b.rod(C.steel,[20.55,1.02,21.66],[20.72,1.02,21.66],.014)
  const sign=(u,w,y)=>{b.box(C.white,u,w,y,.38,.31,.06);for(const o of [-.035,.035])b.wall(white,o<0?[[u-.18,w+o],[u+.18,w+o]]:[[u+.18,w+o],[u-.18,w+o]],y+.01,y+.3,{map:plate('exit'),glow:1.05,rows:1})}
  sign(21.08,21.45,2.6);sign(17.02,2.36,3.3);sign(19.72,2.36,3.3)
  b.wall(C.white,[[P.room.left,14.53],[15.87,14.53]],0,3.3);b.wall(C.dark,[[14.46,14.5],[15.5,14.5]],0,2.25);b.print('wolof',[[P.room.left,14.53],[14.4,14.53]],1.35,1.85,1.52,2.07,{off:.03})
  // 左の大きな投影面と前の低い台、その奥の織物。
  const gore=[[P.room.left+.02,2.24],[P.room.left+.02,5],[P.room.left+.02,8],[P.room.left+.02,10.85]]
  b.print('goree',gore,0,length(gore),.18,6.6,{off:0,glow:.96,rows:2});b.box([.23,.235,.25],P.room.left+.5,6.55,0,1,.18,8.6)
  b.wall([.62,.58,.52],[[P.room.left+.02,10.95],[P.room.left+.02,14.5]],0,3.3);b.print('tapestry',[[P.room.left+.02,11.22],[P.room.left+.02,13.9]],.25,2.45,.61,2.82,{off:.03})
  // 正面壁の内側。受付脇の布の作品と、出口脇の国土の図。
  const near=[[24.6,2.2],[12.26,2.2]]
  b.print('patchwork',near,.3,2.77,1.64,2.97,{off:.035});b.wall(C.green,slice(near,.27,2.8,.02),1.61,3,{rows:1});b.print('leaflet',near,.42,.64,1.08,1.4,{off:.02});b.print('leaflet',near,.7,.92,1.08,1.4,{off:.02})
  b.print('newdeal',near,9.05,11.8,.77,3.37,{off:.012})
}

function gallery(b){
  const u=20.33,w=10.95,{left,back:rear}=P.room
  const face=[[left,w],[16,w],[u,w]],side=[[u,w],[u,16.6]]
  b.wall(C.white,face,3.45,6.9);b.wall(C.white,side,3.45,6.9);b.wall(C.white,[[u,16.6],[u,rear]],3.25,3.75)
  b.print('birds',face,.09,3.77,4.05,6.25);b.print('goree',face,3.77,7.24,4.05,6.25,{crop:[0,.04,1,.9]});b.print('monument',side,.45,5.05,3.8,5.95)
  for(const y of [4.15,4.5,4.8])b.rod(C.steel,[u,y,16.65],[u,y,rear],.018);for(let q=16.7;q<rear;q+=1.25)b.rod(C.steel,[u,3.75,q],[u,4.82,q],.02)
  b.face(C.black,[[left,3.44,w],[u,3.44,w],[u,3.44,rear],[left,3.44,rear]]);b.face(C.white,[[left,3.44,w],[u,3.44,w],[u,3.44,w+.12],[left,3.44,w+.12]])
  // 木の細い梁は奥行方向に約17cm間隔。閉鎖区画の上では手前で止まる。
  for(let q=left+.1;q<u-.05;q+=.17){const e=q<15.87?14.53:rear;b.box(C.louver,q,(w+.14+e)/2,3.24,.045,.1,e-w-.14)}
  for(const [a,c] of lamps.slice(10))b.lathe(white,a,c,3.225,[[.036,0],[0,.004]],{n:10})
  for(const [a,c] of P.columns){b.lathe(C.column,a,c,0,[[.28,0],[.28,.12],[.26,.14],[.115,.142],[.115,1.6],[.115,3.44]],{n:18})}
}

function projector(b,u,w,y,turn){
  const c=Math.cos(turn),s=Math.sin(turn),at=(a,d,h)=>[u+c*a-s*d,h,w+s*a+c*d]
  b.box(C.black,u,w,y,.62,.2,.5,turn);b.rod([.2,.24,.3],at(.12,.2,y+.09),at(.12,.26,y+.09),.05,10)
  b.rod(C.black,at(-.68,0,y+.32),at(.68,0,y+.32),.024);for(const a of [-.2,.2])b.rod(C.black,at(a,0,y+.17),at(a,0,y+.32),.014,4)
  for(const a of [-.6,.6]){const [p,,q]=at(a,.03,0);b.box(C.black,p,q,y+.02,.13,.25,.15,turn)}
  for(const a of [-.55,.55])b.rod(C.steel,at(a,0,y+.33),at(a*.8,-.3,Math.min(6.7,y+3)),.012,4)
}

function counters(b,R){
  const cloth=plate('kente'),flower=plate('tile'),leaflet=plate('leaflet')
  // 赤い円形の腰掛け。座面を四つに分ける明るい縫い目。
  const {u,w,r,h}=P.bench
  b.lathe(C.black,u,w,0,[[r-.1,0],[r-.1,.07]],{n:32});b.lathe(C.red,u,w,.07,[[r,0],[r,h-.11],[r-.02,h-.08],[r-.06,h-.07],[0,h-.066]],{n:36});for(const t of [.35,1.92])b.box([.93,.62,.62],u,w,h-.003,2*r-.1,.006,.012,t)
  b.box(C.yellow,14.1,2.5,0,1.75,.42,.4)
  const band=(line,half)=>{const n=line.map((p,i)=>{const a=line[Math.max(0,i-1)],c=line[Math.min(line.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [(c[1]-a[1])/l,-(c[0]-a[0])/l]});return [line.map(([a,c],i)=>[a+half*n[i][0],c+half*n[i][1]]),line.map(([a,c],i)=>[a-half*n[i][0],c-half*n[i][1]])]}
  const desk=(line,half,top,map)=>{
    const [p,q]=band(line,half),ring=[...p,...back(q),p[0]]
    b.wall(C.black,ring,0,.1);for(let i=1;i<ring.length;i++){const l=Math.hypot(ring[i][0]-ring[i-1][0],ring[i][1]-ring[i-1][1]),n=Math.max(1,Math.round(l/.46));if(!map){b.wall(C.black,[ring[i-1],ring[i]],.1,top-.05);continue}for(let k=0;k<n;k++){const m=t=>[ring[i-1][0]+(ring[i][0]-ring[i-1][0])*t,ring[i-1][1]+(ring[i][1]-ring[i-1][1])*t];for(const j of [0,1])b.wall([.74,.7,.64],[m(k/n),m((k+1)/n)],.1+(top-.15)*j/2,.1+(top-.15)*(j+1)/2,{map,rows:1})}}
    const [m,o]=band(line,half+.025),edge=[...m,...back(o),m[0]];b.wall([.13,.13,.14],edge,top-.05,top,{rows:1});b.cap([.16,.16,.17],edge.slice(0,-1),top)
  }
  desk(P.kiosk.line,P.kiosk.half,1,cloth);desk(P.reception,.3,.92,null);desk(P.backDesk,.26,1,cloth)
  // 入口の受付：編み蓋の壺、三色の飾り、冊子、花柄の台と国旗の卓上旗。
  b.lathe((j)=>[[.55,.16,.12],[.9,.55,.15],[.16,.3,.5],C.straw,C.straw,C.straw][j]||C.straw,23.55,3.62,.92,[[.1,0],[.15,.07],[.15,.15],[.13,.17],[.21,.175],[.04,.33],[0,.36]],{n:16})
  b.lathe((j)=>[C.green,C.yellow,C.red,C.sea][j]||C.red,23.18,3.36,.92,[[.075,0],[.055,.11],[.035,.21],[.03,.27],[0,.31]],{n:12})
  b.box([.9,.92,.94],22.9,3.02,.92,.3,.012,.21,.7);b.box(white,22.35,2.72,0,.46,1.12,.44,0,{map:flower});b.box(C.black,22.35,2.72,1.12,.5,.03,.48)
  for(const o of [-.12,.1]){b.lathe(C.black,22.35+o,2.72,1.15,[[.035,0],[.03,.02],[.004,.022],[.004,.3]],{n:8});[C.green,C.yellow,C.red].forEach((k,i)=>b.wall(k,[[22.355+o+i*.05,2.72],[22.405+o+i*.05,2.725]],1.35,1.45,{rows:1}))}
  // 奥の受付：画面、鍵盤、青い椅子。
  b.box(C.black,14.15,12.78,1.0,.2,.02,.16,.6);b.rod(C.black,[14.15,1.02,12.78],[14.15,1.16,12.78],.018);b.box(C.black,14.15,12.78,1.13,.5,.32,.035,.5);b.box([.2,.21,.22],13.8,12.6,1.0,.36,.02,.13,.45)
  for(const [a,c] of [[13.35,13.4],[12.95,12.95]]){b.lathe(C.black,a,c,0,[[.24,0],[.03,.05],[.03,.42]],{n:10});b.box([.14,.25,.46],a,c,.42,.46,.07,.44,.4);b.box([.14,.25,.46],a-.16,c+.16,.52,.42,.42,.06,.75)}
  for(const [a,c,t] of [[17.72,9,.5],[17.95,9.3,.8],[18.3,9.86,1.1]])b.box(white,a,c,1.0,.15,.012+.03*R(),.21,t,{map:leaflet})
}

function shop(b,R){
  // 大会案内の曲面に沿う三段の棚。上段は左寄り、下二段は端まで続く。
  const dl=length(P.drum),at=(s,o)=>slice(P.drum,s,s+.001,o)[0],cloth=plate('kente'),weave=plate('scarf'),many=plate('cloth')
  for(const [y,from,to,d] of [[.36,.4,5.4,.4],[.7,.3,5.5,.46],[1.0,.3,3.7,.42]]){const p=slice(P.drum,from,to,.004),q=slice(P.drum,from,to,d);b.bridge(C.shelf,p,q,y);b.bridge(C.shelf,p,q,y-.045);b.wall(C.shelf.map(v=>v*.9),q,y-.045,y,{rows:1});for(const e of [0,-1])b.wall(C.shelf,[p.at(e),q.at(e)],y-.045,y,{rows:1})}
  const tones=[[.75,.2,.14],[.9,.6,.14],[.14,.36,.5],[.12,.42,.26],[.86,.8,.68],[.4,.16,.3]]
  const hat=(s,o,y)=>{const [u,w]=at(s,o);b.lathe(white,u,w,y,[[.19,0],[.13,.03],[.105,.05],[.095,.13],[0,.145]],{n:14,map:cloth})}
  const drum=(s,o,y,k=1)=>{const [u,w]=at(s,o);b.lathe((j)=>[C.teak,C.teak,tones[0],[.88,.82,.68]][j]||C.teak,u,w,y,[[.07*k,0],[.045*k,.13*k],[.1*k,.24*k],[.105*k,.28*k],[0,.281*k]],{n:12})}
  const figure=(s,o,y,k,h)=>{const [u,w]=at(s,o);b.lathe(k,u,w,y,[[.042,0],[.03,.02],[.034,h*.35],[.028,h*.62],[.014,h*.7],[.024,h*.8],[.02,h*.93],[0,h]],{n:8})}
  const basket=(s,o,y,r=.13)=>{const [u,w]=at(s,o);b.lathe((j,i)=>j%2?C.straw:tones[(i+j)%3===0?0:4],u,w,y,[[r*.7,0],[r*.95,.04],[r,.08],[r*.92,.12],[r*.86,.125],[r*.7,.02]],{n:16})}
  const stack=(s,o,y,n,map)=>{const [u,w]=at(s,o),t=R()*.4;for(let i=0;i<n;i++)b.box([.95,.95,.95],u,w,y+i*.032,.3,.03,.22,t,{map})}
  const fan=(s,y,r)=>{for(let i=0;i<16;i++){const g=k=>{const a=Math.PI*2*k/16;const [u,w]=at(s+r*Math.cos(a),.06+.02*(k%2));return [u,y+r*Math.sin(a),w]},[u,w]=at(s,.05);b.face(tones[i%2?2:1],[[u,y,w],g(i),g(i+1)])}}
  for(const s of [.7,1.12])hat(s,.24,1.0);b.print('scarf',P.drum,.62,1.22,1.12,1.44,{off:.05});b.print('sale',P.drum,1.35,1.83,1.14,1.43,{off:.03})
  for(let i=0;i<9;i++)figure(1.45+i*.13,.12+.13*(i%2),1.0,i%3?C.teak:C.ebony,(i%4?.17:.34)+.1*R());drum(2.75,.2,1.0);drum(3.02,.28,1.0,.8);fan(3.35,1.24,.19);basket(2.45,.3,1.0,.1)
  for(let i=0;i<5;i++)stack(.6+i*.42,.25,.7,2+i%3,[cloth,many,weave][i%3]);for(let i=0;i<4;i++)basket(2.7+i*.34,.26,.7,.1+.02*(i%2))
  // 右端の低い棚：白と赤の円い編物、立像、籠、舟の絵。
  {const n=24,c=4.25,y=1.03;for(let i=0;i<n;i++)for(const [q,r,k] of [[0,.14,C.red],[.14,.29,[.9,.87,.8]]]){const g=(e,z)=>{const a=e*2*Math.PI/n,[u,w]=at(c+z*Math.cos(a),.05);return [u,y+z*Math.sin(a),w]};b.face(k.map(v=>v*(i%2?1:.94)),q?[g(i,q),g(i+1,q),g(i+1,r),g(i,r)]:[g(i,0),g(i,r),g(i+1,r)])}}
  figure(4.3,.27,.7,C.ebony,.36);basket(4.8,.25,.7,.15);b.print('boat',P.drum,4.98,5.44,.72,1.28,{off:.06});for(let i=0;i<7;i++)figure(3.72+i*.06,.33,.7,tones[i%6],.09)
  for(let i=0;i<11;i++)(i%3===2?basket(.65+i*.44,.22,.36,.13):i%3?stack(.65+i*.44,.22,.36,3,[many,cloth][i%2]):hat(.65+i*.44,.22,.36))
  // 弧の陳列台。黒い台に赤い敷布、装身具の盆、手前を透明板の枠が囲む。
  const f=P.caseFront,g=P.saintLouis;b.wall(C.black,f,0,.74);b.wall(C.black,[f[0],g[0]],0,.74);b.wall(C.black,[f.at(-1),g.at(-1)],0,.74);b.bridge([.62,.1,.12],f,g,.74)
  const mix=(t,k)=>{const i=Math.min(f.length-2,Math.floor(t*(f.length-1))),e=t*(f.length-1)-i,m=(a)=>[a[i][0]+(a[i+1][0]-a[i][0])*e,a[i][1]+(a[i+1][1]-a[i][1])*e],a=m(f),c=m(g);return [a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k]}
  const rim=Array.from({length:15},(_,i)=>mix(i/14,.03));b.wall(C.steel,rim,.99,1.004,{rows:1});for(const i of [0,4,7,10,14])b.rod(C.steel,[rim[i][0],.74,rim[i][1]],[rim[i][0],1,rim[i][1]],.006,4)
  for(let i=0;i<8;i++){const [u,w]=mix(.13+i*.105,.62),t=.35+i*.09;b.box(i%3===1?[.7,.08,.12]:C.black,u,w,.745,.27,.05,.2,t);for(let q=0;q<12;q++){const x=(q%4-1.5)*.058,y=((q>>2)-1)*.055;b.lathe(q%3?C.gold:C.steel,u+x*Math.cos(t)-y*Math.sin(t),w+x*Math.sin(t)+y*Math.cos(t),.795,[[.017,0],[.017,.012],[.008,.012]],{n:7})}}
  for(let i=0;i<46;i++){const [u,w]=mix(.1+.8*R(),.18+.2*R());b.lathe(i%4?C.gold:C.steel,u,w,.745,[[.02+.014*R(),0],[.024,.012],[.012,.014]],{n:7})}
  // 衣類の掛け棒。肩から裾へ広がる立体を一着ずつ並べる。
  const dye=[[.12,.14,.26],[.68,.36,.15],[.22,.34,.55],[.58,.12,.2],[.76,.7,.58],[.1,.1,.12],[.2,.42,.36]]
  P.racks.forEach(([p,q],r)=>{
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.atan2(q[1]-p[1],q[0]-p[0]),e=[Math.cos(t),Math.sin(t)],n=[-e[1],e[0]],o=(k,d,h)=>[p[0]+e[0]*k+n[0]*d,h,p[1]+e[1]*k+n[1]*d]
    b.rod(C.gold,o(0,0,1.62),o(l,0,1.62),.014);for(const k of [0,l]){b.rod(C.gold,o(k,0,.06),o(k,0,1.62),.014);b.rod(C.gold,o(k,-.24,.05),o(k,.24,.05),.014)}
    const count=Math.round(l/.085)
    for(let i=1;i<count;i++){
      const k=l*i/count,c=dye[(i*3+r*2+(i>>2))%7],hem=.5+.16*((i*7)%5)/4,d=.024
      b.rod(C.steel,o(k,0,1.62),o(k,0,1.53),.004,3)
      const s=[[.05,1.53],[.21,1.46],[.27,1.12],[.19,1.14],[.21,hem],[-.21,hem],[-.19,1.14],[-.27,1.12],[-.21,1.46],[-.05,1.53]]
      for(const z of [-d,d])for(const poly of [[0,1,8,9],[1,2,3,8],[8,3,6,7],[3,4,5,6]])b.face(c,poly.map(j=>o(k+z,...s[j])))
      s.forEach((v,j)=>{const x=s[(j+1)%10];b.face(c.map(a=>a*.8),[o(k-d,...v),o(k-d,...x),o(k+d,...x),o(k+d,...v)])})
    }
  })
}

function guidance(b){
  // 案内台。枠付きの板を手前へ傾け、細い柱と円い台座で支える。
  P.stands.forEach(([u,w],i)=>{
    b.lathe(C.black,u+.06,w,0,[[.17,0],[.16,.02],[.02,.03],[.017,.98]],{n:16})
    const q=(a,h,o)=>[u-.05+h*.17+o*-.93,.97+h*.39,w-a*.31+o*.0+0],[x,y]=[1.045,.03]
    const fr=(s,t)=>q(s*x,t<.5?-y:1+y,0),bk=(s,t)=>{const v=fr(s,t);return [v[0]+.03,v[1]-.012,v[2]]}
    const c=[[-1,0],[1,0],[1,1],[-1,1]];b.face(C.black,c.map(v=>fr(...v)));b.face(C.black,c.map(v=>bk(...v)));for(let k=0;k<4;k++)b.face(C.black,[fr(...c[k]),fr(...c[(k+1)%4]),bk(...c[(k+1)%4]),bk(...c[k])])
    const m=plate('stand'+i);b.face([1.05,1.05,1.05],[q(-1,0,.006),q(1,0,.006),q(1,1,.006),q(-1,1,.006)],{map:[m(0,0),m(1,0),m(1,1),m(0,1)]})
  })
  // 点字の誘導帯。入口から受付前へ折れる。
  for(let q=2.3;q<4.3;q+=.3){b.box(C.tactile,19.72,q+.15,Y,.29,.004,.294);for(const d of [-.09,-.03,.03,.09])b.box(C.tactile,19.72+d,q+.15,Y+.004,.024,.004,.27)}
  for(let q=19.87;q<22.4;q+=.3){b.box(C.tactile,q,4.45,Y,.294,.004,.29);for(const d of [-.09,-.03,.03,.09])b.box(C.tactile,q,4.45+d,Y+.004,.27,.004,.024)}
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){const u=22.6+i*.3,w=4.3+j*.3;b.box(C.tactile,u,w,Y,.294,.004,.294);for(let k=0;k<25;k++)b.box(C.tactile,u+(k%5-2)*.056,w+((k/5|0)-2)*.056,Y+.004,.022,.004,.022)}
  // 通路と物販の境の赤い帯。
  for(const [a,c] of [P.rope[0],P.rope.at(-1)])b.lathe(C.black,a,c,0,[[.17,0],[.15,.02],[.03,.035],[.025,.94],[.032,.95],[0,.96]],{n:14})
  b.wall(C.red,P.rope,.84,.89,{rows:1})
  projector(b,23.7,6,3.02,Math.PI/2);projector(b,23.7,11.2,3.02,Math.PI/2);projector(b,22.85,20.2,3.08,.75);projector(b,17.86,19.95,2.98,-.35)
  // 扉は外へ90度開いた位置。金具、引手、縦の小窓を付ける。
  for(const [a,c] of P.doors)for(const [e,s] of [[a+.105,1],[c-.105,-1]]){
    const w=2-.03-P.leaf/2;b.box([.33,.35,.39],e,w,.02,.05,2.96,P.leaf)
    for(const o of [-1,1]){b.box([.1,.13,.18],e+o*.0265,.99,1.19,.005,.6,.13);b.rod(C.steel,[e+o*.075,.96,.9],[e+o*.075,1.34,.9],.013);for(const y of [.98,1.32])b.rod(C.steel,[e+o*.03,y,.9],[e+o*.075,y,.9],.01,4)}
    b.rod(C.steel,[e+s*.03,2.86,1.6],[e+s*.2,2.98,1.97],.014)
  }
}

// 庇側の常駐部材のうち、C21の二つの開口をふさぐ戸と背板だけを読込中に畳む。枠・敷居と両隣の戸は残す。
export function openDoors(scene,undo){
  const group=scene.getObjectByName('庇と入口　C20')
  if(!group)return false
  const m=new T.Matrix4(),none=new T.Matrix4().makeScale(0,0,0)
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh||!mesh.instanceMatrix.array)continue
    let changed=false
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);const [x,y,z]=[m.elements[12],m.elements[13],m.elements[14]]
      if(z<-2.45||z>-1.82||y<.03||y>2.97)continue
      const door=P.doors.find(([a,c])=>x>a&&x<c)
      if(!door||Math.min(x-door[0],door[1]-x)<.075)continue
      undo.push([mesh,i,m.clone()]);mesh.setMatrixAt(i,none);changed=true
    }
    if(changed)mesh.instanceMatrix.needsUpdate=true
  }
  return true
}

export function installHall({meshes,light,mobile}){
  const base=meshes.find(m=>m.userData.label==='3-36-0')
  if(!base)throw Error('C21の建物を確認できません')
  const b=kit(base.position.y,lamps),R=dice(36021)
  shell(b,R);displays(b);gallery(b);counters(b,R);shop(b,R);guidance(b)
  const maps=sheets(mobile),hall=b.mesh(finish(light,maps),'C21 セネガル館の館内',base.userData.group)
  meshes.push(hall)
  const undo=[]
  let opened=false
  return {
    floor:P.floor,
    update(){if(!opened&&hall.parent)opened=openDoors(hall.parent,undo)},
    dispose(){
      for(const [mesh,i,m] of undo)if(mesh.instanceMatrix.array){mesh.setMatrixAt(i,m);mesh.instanceMatrix.needsUpdate=true}
      undo.length=0;opened=false
      for(const t of Object.values(maps)){t.dispose();t.image.width=t.image.height=0}
    }
  }
}
