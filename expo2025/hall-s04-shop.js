// S04 の物販。昼の映像145〜169秒に写る棚、会計台、建築模型、壁の木彫を立体で置く。
import {K} from './hall-s04-build.js'
import {counter,tower} from './hall-s04-route.js'
import {sheet} from './hall-s04-exhibits.js'
const terra=[.77,.57,.47],inner=[.85,.65,.45],edge=[.68,.49,.4],white=[.92,.915,.89]
const cloths=[[.72,.17,.16],[.33,.47,.55],[.78,.56,.4],[.2,.31,.46],[.45,.53,.42],[.62,.33,.44],[.3,.27,.25],[.8,.71,.48]]
function dice(seed){let s=seed;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
// 棚の一列。axis=0 は a 方向、1 は d 方向へ並ぶ。front は棚の前面の向き。
function bay(k,axis,from,to,back,front,{low=.86,high=2.3,rows=[1.32,1.8],top=2.92}={}){
 const at=(u,y,v)=>axis?[v,y,u]:[u,y,v],box=(kind,c,u0,y0,v0,u1,y1,v1,p=0)=>k.span(kind,c,...at(u0,y0,v0),...at(u1,y1,v1),p)
 const f=back+(front-back),s=Math.sign(front-back)
 box(K.veneer,terra,from,.02,back,to,low,f);box(K.veneer,terra,from,high,back,to,top,f);box(K.veneer,inner,from,low,back,to,high,back+s*.02)
 for(const u of [from,to])box(K.veneer,edge,u-.013,.02,back,u+.013,top,f+s*.012)
 for(const y of [low,...rows,high]){
  box(K.veneer,edge,from,y-.028,back,to,y,f-(y<high?s*.02:0))
  if(y>low)box(K.glow,[1,.86,.6],from+.03,y-.042,f-s*.07,to-.03,y-.03,f-s*.055,1.25)
  // 棚板の左右には四分円の側板がつく。
  if(y<high)for(const u of [from+.02,to-.02]){const pts=[[f-s*.02,y]];for(let i=0;i<=6;i++){const t=i/6*Math.PI/2;pts.push([f-s*(.02+.17*Math.sin(t)),y+.17*(1-Math.cos(t))])}pts.push([back+s*.02,y+.17],[back+s*.02,y]);k.face(K.veneer,edge,pts.map(([v,h])=>at(u,h,v)))}
 }
 // 下の開き戸と上の袋戸の目地。
 for(const u of [(from+to)/2])box(K.plain,[.35,.23,.18],u-.003,.05,f,u+.003,low-.04,f+s*.004)
 return {at,box,f,s}
}
function folded(k,at,u,y,v,n,r,w=.2){for(let i=0;i<n;i++)k.span(K.check,cloths[Math.floor(r()*8)],...at(u-w/2+.008*r(),y+i*.034,v-.12),...at(u+w/2-.008*r(),y+i*.034+.031,v+.12),.1+.8*r())}
function garment(k,at,u,y,v,l,c,w=.42){
 // 肩を細くした服。棚と直交する向きに掛かり、裾が少し揺れる。
 const p=[];for(let i=0;i<=5;i++){const t=i/5,h=w*(.42+.58*Math.min(1,t*2.6));p.push([0,1,2,3].map(j=>at(u+.016*Math.sin(j*2+i),y-l*t,v+(j/3-.5)*h)))}
 k.mesh(K.cloth,c,p);k.mesh(K.cloth,c.map(q=>q*.86),p.map(row=>row.map((q,j)=>{const o=at(.03,0,0);return [q[0]+o[0],q[1],q[2]+o[2]]})))
 k.tube(K.plain,white,[at(u+.015,y+.09,v),at(u+.015,y,v)],.004,4)
}
export function shop(k,p,g){
 const {span,box,tube,lathe,ball}=k,r=dice(211)
 // 左の長い棚（工芸の通路から続く壁）。首飾り、籠、木彫、布袋。
 for(let i=0;i<6;i++){
  const from=.8+i*1.02,b=bay(k,1,from,from+1.02,35.98,35.57),m=from+.51,v=35.77
  if(i%3===0)for(const [y,n] of [[.86,2],[1.32,2]])for(let j=0;j<n;j++){const d=m-.22+.44*j;box(K.cloth,[.13,.12,.12],35.79,y+.17,d,.02,.3,.32,0,0,0,-.28);span(K.veneer,inner,35.7,y,d-.17,35.85,y+.02,d+.17);for(let q=0;q<4;q++){tube(K.silver,[.8,.78,.72],Array.from({length:7},(_,t)=>[35.74+.06*Math.abs(t-3)/3,y+.12+.17*Math.abs(t-3)/3,d-.12+.075*q+.022*(t-3)/3]),.0026,4);ball(K.gold,[.84,.65,.3],[35.735,y+.115,d-.12+.075*q],[.006,.011,.008],6,4)}}
  if(i%3===1){for(let j=0;j<3;j++)lathe(K.straw,[.78,.62,.38],[v,.86+.03*j,m-.15],[[.12,0],[.17,.035],[.175,.045],[.12,.012]],22,1,.9);for(const [d,s] of [[m+.24,1],[m-.24,.8]])lathe(K.straw,[.72,.53,.3],[v,1.32,d],[[.07,0],[.11,.07],[.125,.13],[.118,.132],[.1,.06],[.001,.02]].map(q=>q.map(t=>t*s)),18,1,.8);for(let j=0;j<4;j++)lathe(K.veneer,[.5,.3,.17],[v,1.8,m-.3+.2*j],[[.05,0],[.03,.03],[.045,.08],[.055,.13],[.03,.19],[.012,.26],[.001,.3]],12)}
  if(i%3===2){for(let j=0;j<4;j++)k.prism(K.cloth,cloths[(j*3+i)%8],[[35.68,m-.34+.2*j],[35.86,m-.34+.2*j],[35.86,m-.22+.2*j],[35.68,m-.22+.2*j]],1.32,1.52+.03*(j%2));for(const o of [-.25,.05,.3])folded(k,b.at,m+o,.86,v,4,r);for(let j=0;j<5;j++)box(K.hol,cloths[(j+3)%8],v,1.94,m-.32+.15*j,.17,.27,.05,0,0,0,.12)}
 }
 // 正面外壁の内側と右の袖。上の壁に渦を巻いた木彫。
 for(let i=0;i<3;i++){const from=32.57+i*.985,b=bay(k,0,from,from+.985,.37,.76),m=from+.49;for(let j=0;j<3;j++)sheet(p,'print'+['','2','3'][(i+j)%3],[[m+.16-.27*j+.22,.9,.62],[m-.02-.27*j+.22,.9,.62],[m-.02-.27*j+.22,1.15,.56],[m+.16-.27*j+.22,1.15,.56]]);folded(k,b.at,m-.2,1.32,.56,5,r);folded(k,b.at,m+.16,1.32,.56,4,r);for(let j=0;j<3;j++)box(K.straw,[.72,.55,.32],m-.28+.26*j,1.92,.56,.2,.2,.12,.1*j,.8)}
 span(K.plaster,[.93,.85,.7],31.78,2.92,.36,36,5.25,.4);span(K.veneer,terra,32.5,.02,.4,32.56,2.92,2.03);span(K.plaster,[.29,.295,.3],31.72,0,2,32.55,4.2,2.06);span(K.plaster,[.93,.85,.7],32.5,2.92,.4,32.55,5.25,2.03)
 // 下の渦から細い炎が左右に揺れて立ち上がる、クメールの木彫。
 const s=[];for(let i=0;i<=44;i++){const t=i/44,a=-.5*Math.PI-t*3.6*Math.PI,q=.03+.125*t;s.push([34.05+q*Math.cos(a),3.2+q*Math.sin(a),.455])}
 for(let i=1;i<=40;i++){const t=i/40;s.push([34.05+.145*Math.cos(t*Math.PI*5.2+1.57)*Math.pow(1-t,.75),3.325+.74*t,.455])}
 tube(K.veneer,[.56,.39,.22],s,s.map((_,i)=>i<45?.012+.014*i/44:.026*(1-(i-44)/43)),8);lathe(K.veneer,[.56,.39,.22],[34.05,4.05,.455],[[.018,0],[.024,.02],[.009,.05],[.012,.07],[.001,.16]],10)
 for(const [i,a] of [33.0,33.34,35.35].entries()){box(K.plain,[.1,.09,.08],a,3.13,.47,.25,.34,.02,0,0,.12);sheet(p,'frame0',[[a+.105,2.97,.505],[a-.105,2.97,.505],[a-.105,3.27,.47],[a+.105,3.27,.47]])}
 // 黒灰の壁の画面と額、会計台。台の前に色違いの格子布を掛ける。
 box(K.plain,[.05,.05,.055],32.53,2.1,1.2,.05,.44,.74);tube(K.plain,[.06,.06,.06],[[32.565,1.9,1.35],[32.57,1.2,1.33],[32.57,.3,1.38]],.005,5)
 box(K.plain,[.3,.2,.14],32.14,2.04,2.07,.47,.66,.025);sheet(p,'poster',[[32.36,1.73,2.086],[31.92,1.73,2.086],[31.92,2.35,2.086],[32.36,2.35,2.086]])
 const [a0,d0,a1,d1]=counter;span(K.veneer,[.82,.66,.47],a0,.94,d0,a1,.99,d1);for(const a of [a0+.07,a1-.07])for(const d of [d0+.07,d1-.07])tube(K.plain,white,[[a,.02,d],[a,.94,d]],.025,10)
 for(let i=0;i<8;i++){const a=a0+.13+i*.19;k.mesh(K.check,cloths[[7,2,4,1,2,0,5,0][i]],Array.from({length:6},(_,j)=>[0,1,2,3].map(m=>[a-.08+.054*m,.93-.142*j,d1+.018+.012*Math.sin(m*2.1+i+j*.5)])),.1+.12*i);for(let m=0;m<8;m++)tube(K.plain,cloths[[7,2,4,1,2,0,5,0][i]],[[a-.075+.022*m,.225,d1+.02],[a-.077+.022*m,.16,d1+.024]],.003,3)}
 box(K.veneer,[.31,.19,.13],a1-.32,1.33,2.98,.46,.66,.03,0,0,-.2);sheet(p,'cards',[[a1-.12,1.03,3.075],[a1-.52,1.03,3.075],[a1-.52,1.62,2.955],[a1-.12,1.62,2.955]]);span(K.veneer,[.4,.25,.17],a1-.57,.99,2.88,a1-.07,1.05,3.12)
 for(let i=0;i<4;i++)box(K.plain,[[.87,.45,.55],[.8,.8,.82],[.2,.2,.24],[.86,.52,.6]][i],a0+.36+.035*i,1.08+.01*i,2.9,.02,.17,.24,0,0,0,-.35);box(K.plain,[.06,.06,.065],a0+.12,1.1,2.86,.2,.15,.012,.3,0,-.25)
 for(const [i,a] of [a0+.72,a0+.9].entries())sheet(p,i?'print3':'print2',[[a+.07,1.0,3.06],[a-.07,1.0,3.06],[a-.07,1.17,3.02],[a+.07,1.17,3.02]])
 // 仕切り壁側の本と版画。裏壁側は服、鞄、畳んだ布。
 for(let i=0;i<3;i++){const from=3.42+i*1.04,b=bay(k,1,from,from+1.04,29.27,29.62),m=from+.52
  for(const [j,y] of [.86,1.32,1.8].entries())for(let q=0;q<3;q++){const d=m-.3+.3*q,n=['print','print2','print3'][(i+j+q)%3];span(K.plain,white,29.39,y,d-.075,29.42,y+.235,d+.075);sheet(p,n,[[29.424,y+.004,d-.074],[29.424,y+.004,d+.074],[29.424,y+.234,d+.074],[29.424,y+.234,d-.074]])}
  if(i<2)for(let q=0;q<4;q++)lathe(K.plain,[.68,.52,.36],[29.44,2.3-.47,m-.33+.09*q],[[.035,0],[.035,.4],[.001,.4]],12)
 }
 for(let i=0;i<2;i++){
  const from=29.66+i*.8,b=bay(k,0,from,from+.44,6.98,6.62);folded(k,b.at,from+.13,.86,6.8,5,r,.18);folded(k,b.at,from+.32,.86,6.8,4,r,.17);folded(k,b.at,from+.13,1.32,6.8,5,r,.18);folded(k,b.at,from+.32,1.32,6.8,3,r,.17);folded(k,b.at,from+.22,1.8,6.8,4,r,.3)
  // 棚の間の洋服掛け。
  span(K.veneer,terra,from+.44,2.3,6.62,from+.8,2.92,6.98);tube(K.silver,[.7,.7,.7],[[from+.44,2.16,6.8],[from+.8,2.16,6.8]],.012,8);for(let q=0;q<6;q++)garment(k,b.at,from+.485+.052*q,2.06,6.8,.72+.16*((q*7+i)%3)+(i?.35:0),i?[[.6,.12,.17],[.7,.18,.16],[.13,.4,.27],[.13,.13,.12],[.17,.17,.16],[.72,.71,.66]][q]:[[.88,.87,.84],[.35,.42,.48],[.82,.82,.79],[.4,.13,.24],[.72,.6,.44],[.1,.12,.17]][q],.34);span(K.veneer,terra,from+.44,.02,6.62,from+.8,.5,6.98)
 }
 building(k,g)
}
// 黄色く光る高層建築の模型。水平の床と灰色の竪の筋、足元の芝と低い透明覆い。
function building(k,g){
 const {span,box,ball}=k,[a0,d0,a1,d1]=tower,m=(a0+a1)/2
 span(K.plain,white,a0,.02,d0,a1,.72,d1);span(K.moss,[.33,.6,.13],a0+.02,.72,d0+.02,a1-.02,.735,d1-.02);for(const d of [d0+.1,d0+.24])span(K.plain,[.75,.74,.7],a0+.02,.736,d-.013,a1-.02,.74,d+.013)
 for(let i=0;i<14;i++)ball(K.moss,[.13,.28,.09],[a0+.05+.038*i,.76,i%2?d0+.05:d0+.17],[.014,.022,.014],6,5)
 const w=.17,z=d1-.21,y=.735
 span(K.glow,[1,.8,.12],m-w,y,z-.16,m+w,2.52,z+.16,.98)
 for(let i=0;i<=44;i++)span(K.plain,[.6,.57,.42],m-w-.006,y+i*.04,z-.166,m+w+.006,y+i*.04+.007,z+.166)
 for(const u of [-1,-.62,-.24,.24,.62,1])for(const s of [-1,1])span(K.plain,[.6,.6,.62],m+u*w-.007,y,z+s*.166-.006,m+u*w+.007,2.55,z+s*.166+.006)
 for(const s of [-1,1])for(const v of [-.6,0,.6])span(K.plain,[.6,.6,.62],m+s*(w+.006)-.006,y,z+v*.16-.007,m+s*(w+.006)+.006,2.55,z+v*.16+.007)
 span(K.moss,[.2,.42,.1],m-w-.02,1.68,z-.18,m+w+.02,1.71,z+.18)
 const p=[[a0+.01,d0+.01],[a1-.01,d0+.01],[a1-.01,d1-.01],[a0+.01,d1-.01]];for(let i=0;i<4;i++){const [a,b]=p[i],[c,d]=p[(i+1)%4],q=[[a,.72,b],[c,.72,d],[c,1.12,d],[a,1.12,b]];g.face(0,[.66,.76,.7],q,q.map(()=>[0,.06]));k.tube(K.plain,[.62,.7,.62],[[a,1.12,b],[c,1.12,d]],.004,4)}
}
