// C17 の展示品と調度。寸法は写真で隣り合う人・壁・台との比から求めた推定値。
import {M} from './hall-c17-kit.js'
const {PI,sin,cos,max}=Math
const wood=0x9a5a30,dark=0x5b3420,brass=0xc9a04c,silver=0xb9b5ac,steel=0xb8bcc0,black=0x1c1a19,cream=0xd9cdb8,leafy=0x3f7a3a
export const seeded=(s)=>()=>(s=(s*16807)%2147483647)/2147483647
const bend=(pts,n=10)=>{const out=[];for(let i=0;i<=n;i++){const t=i/n,k=pts.length-1;let q=pts.map(p=>[...p]);for(let j=k;j>0;j--)for(let i=0;i<j;i++)q[i]=q[i].map((v,z)=>v+(q[i+1][z]-v)*t);out.push(q[0])}return out}

// 接地影。円と四角の二種。
export function shadow(s,a,d,rx,rz=rx,yaw=0,power=.5,round=true,y=.006){
  s.at(a,y,d,yaw,()=>s.quad([-rx,0,-rz],[rx,0,-rz],[rx,0,rz],[-rx,0,rz],0xffffff,M.shade,{uv:[-1,-1,1,1],power,x:round?1:0}))
}
function leaf(k,p,yaw,rise,len,wide,color){
  // 中肋で折れた葉。二枚の面で反りを付ける。
  k.at(p[0],p[1],p[2],yaw,()=>{
    const y=sin(rise)*len,z=-cos(rise)*len,m=[0,y*.62,z*.52],t=[0,y*(rise>.2?.88:.6)-len*.12,z]
    k.quad([0,0,0],[-wide*.5,m[1]+wide*.16,m[2]],t,m,color,M.leaf,{uv:[.5,0,.02,1]});k.quad([0,0,0],[wide*.5,m[1]+wide*.16,m[2]],t,m,color,M.leaf,{uv:[.5,0,.98,1]})
  })
}
export function pot(k,a,d,r,h,color=0xa4573a,y=0,mat=M.clay){
  k.lathe(a,y,d,[[0,.01],[r*.72,.01],[r*.95,h*.8],[r*1.06,h*.82],[r*1.06,h],[r*.9,h],[r*.86,h*.86],[0,h*.86]],16,color,mat)
  k.lathe(a,y,d,[[r*.86,h*.87],[0,h*.89]],12,0x3b2a1e,M.clay)
}
export function plant(k,a,d,o={}){
  const {kind='broad',r=.2,h=.32,size=1,seed=5,y=0,color=0xa4573a}=o,q=seeded(seed)
  if(h)pot(k,a,d,r,h,color,y,o.mat)
  const top=y+h*.87
  if(kind==='broad')for(let i=0;i<15;i++){
    const t=i*2.4,H=(.35+.65*q())*size,R=(.10+.24*q())*size,p=[a+sin(t)*R,top+H,d-cos(t)*R]
    k.tube(bend([[a+sin(t)*.03,top,d-cos(t)*.03],[a+sin(t)*R*.3,top+H*.7,d-cos(t)*R*.3],p],4),.007*size+.002,4,0x57773a);leaf(k,p,t,.12+.5*q(),(.30+.16*q())*size,(.13+.05*q())*size,[0x2f6a34,0x3d7d3b,0x4a8a45][i%3])
  }else if(kind==='fern')for(let i=0;i<22;i++){
    const t=i*2.4,L=(.42+.32*q())*size,H=(.26+.3*q())*size,s=bend([[a,top,d],[a+sin(t)*L*.4,top+H*1.5,d-cos(t)*L*.4],[a+sin(t)*L,top+H*.2,d-cos(t)*L]],6)
    k.tube(s,s.map((_,j)=>(.0065-.0006*j)*size+.0008),3,0x4c7a34)
    for(let j=1;j<s.length;j++)for(const z of [-1,1])leaf(k,s[j],t+z*1.05,.02,.19*size*(1.22-j/s.length),.072*size,i%2?0x4b8c3d:0x397433)
  }else if(kind==='sword')for(let i=0;i<13;i++){const t=i*2.4;leaf(k,[a+sin(t)*r*.5,top,d-cos(t)*r*.5],t,1.25+.2*q(),(.5+.35*q())*size,.075*size,i%2?0x40703e:0x6b8f4a)}
  else for(let i=0;i<30;i++){const t=i*2.4,H=(.08+.5*q())*size,R=(.05+.23*q())*size;leaf(k,[a+sin(t)*R,top+H,d-cos(t)*R],t,.2+.7*q(),.13*size,.075*size,[0x3a7a36,0x4e8f41,0x2e6631][i%3])}
}
export function trough(k,a0,a1,d0,d1,h,seed=3,y=0,size=.8){
  k.box(a0,a1,y,y+h,d0,d1,0x8a4a28,M.wood);const long=max(a1-a0,d1-d0),n=Math.max(2,Math.round(long/.42))
  for(let i=0;i<n;i++){const t=(i+.5)/n;plant(k,a1-a0>d1-d0?a0+(a1-a0)*t:(a0+a1)/2,a1-a0>d1-d0?(d0+d1)/2:d0+(d1-d0)*t,{kind:['fern','bush','broad'][(i+seed)%3],h:0,y:y+h,size,seed:seed*13+i*7+1})}
}
// 菩提樹。気根が束になった幹、枝、尖った葉。
export function bodhi(k,a,d,mobile){
  const q=seeded(97),bark=0xcdb48c
  for(let i=0;i<13;i++){const t=i*2*PI/13+q()*.3,R=.30+.12*q();k.tube(bend([[a+sin(t)*R*1.35,.0,d-cos(t)*R],[a+sin(t)*R*.7,.55,d-cos(t)*R*.6],[a+sin(t+.5)*R*.5,1.35,d-cos(t+.5)*R*.45],[a+sin(t+.7)*R*.9,2.25,d-cos(t+.7)*R*.8]],8),[.12,.10,.085,.075,.07,.07,.075,.07,.05],7,i%3?bark:0xb89d74,M.clay)}
  k.lathe(a,0,d,[[.36,0],[.27,.6],[.24,1.5],[.3,2.3],[.05,2.5]],12,0xa58a62,M.clay,{flute:9,depth:.18})
  const tips=[]
  for(let i=0;i<17;i++){const t=(i/17-.5)*3.3+q()*.2,L=.65+1.20*q(),e=[a+sin(t)*L*1.10,2.42+.35*q()+1.35*q(),max(.52,d+cos(t)*L*.62+.15)];k.tube(bend([[a+sin(t)*.2,2.0,d+cos(t)*.12],[a+sin(t)*L*.4,2.7,d+cos(t)*L*.3],e],6),[.06,.052,.045,.038,.03,.022,.012],6,bark,M.clay);tips.push(e)}
  const n=mobile?900:1700,colors=[0x9a8f48,0x7f7e3c,0xb08d48,0xb67c3a,0x9c5a2e,0x6c7236,0xc09a55]
  for(let i=0;i<n;i++){
    const e=tips[i%tips.length],t=q()*2*PI,u=q()*2-1,r=.66*Math.cbrt(q()),p=[e[0]+sin(t)*r*Math.sqrt(1-u*u)*1.15,e[1]+u*r*.72,e[2]+cos(t)*r*Math.sqrt(1-u*u)*.8]
    if(p[2]<.47)continue
    const s=.135+.065*q(),yaw=q()*6.28,pitch=-.5-1.1*q()
    k.at(p[0],p[1],p[2],yaw,()=>{const c=colors[q()*7|0];for(const x of [-1,1]){const i=k.point([0,0,0],[x*.3,.2,-1],.5,0,c,M.leaf);k.point([x*s*.34,s*.05,.016],[x*.3,.2,-1],.5+x*.34,.05,c,M.leaf);k.point([x*s*.50,-s*.34,.022],[x*.3,.2,-1],.5+x*.48,.35,c,M.leaf);k.point([x*s*.26,-s*.82,.014],[x*.3,.2,-1],.5+x*.26,.7,c,M.leaf);k.point([0,-s*1.30,.03],[x*.3,.2,-1],.5,1,c,M.leaf);k.tri(i,i+1,i+2,i,i+2,i+3,i,i+3,i+4)}},{pitch})
  }
  // 枝から下がる祈りの短冊。文字は読めない。
  for(let i=0;i<26;i++){const e=tips[i%tips.length],x=e[0]+(q()-.5)*.6,z=max(.6,e[2]+(q()-.2)*.5),y=e[1]-.55-.35*q();k.rod([x,y+.13,z],[x,y+.42,z],.0025,0xb59a6a,0,3);k.at(x,y,z,q()*6,()=>k.box(-.028,.028,-.13,.13,-.003,.003,0xc99c62,M.wood))}
}
// 彫り込みの円花。壁や柱に付く同心の輪と花弁。
export function rosette(k,x,y,z,r,c=0x9c6238,n=16){
  if(n<13){k.at(x,y,z,0,()=>k.lathe(0,0,0,[[r,0],[r*.94,r*.16],[r*.74,r*.06],[r*.60,r*.17],[r*.38,r*.07],[r*.17,r*.24],[0,r*.25]],n,c,M.gild),{pitch:-PI/2});return}
  k.at(x,y,z,0,()=>k.lathe(0,0,0,[[r,0],[r*.98,r*.13],[r*.82,r*.16],[r*.78,r*.05],[r*.62,r*.04],[r*.58,r*.17],[r*.42,r*.20],[r*.38,r*.07],[r*.22,r*.10],[r*.16,r*.24],[0,r*.28]],n,c,M.gild,{flute:n>14?12:0,depth:.06}),{pitch:-PI/2})
}
export function pillar(k,a,d,h){
  const c=0x84452f,b=0x733a28,g=0x965039
  k.at(a,0,d,0,()=>{
    k.box(-.36,.36,0,.10,-.36,.36,b,M.wood);k.box(-.32,.32,.10,.52,-.32,.32,c,M.wood)
    for(const t of [0,PI/2,PI,-PI/2])k.at(0,0,0,t,()=>{k.box(-.26,.26,.16,.46,-.345,-.32,g,M.wood);rosette(k,0,.31,-.345,.115,c,12);for(const s of [-1,1])k.plate([[s*.10,.18],[s*.24,.18],[s*.24,.44],[s*.16,.34]],-.36,-.345,c,M.wood)})
    k.box(-.35,.35,.52,.58,-.35,.35,b,M.wood)
    k.lathe(0,0,0,[[.31,.58],[.33,.64],[.27,.70],[.30,.76],[.31,.82],[.25,.88]],20,c,M.wood);k.lathe(0,0,0,[[.24,.88],[.31,.98],[.29,1.06],[.225,1.10]],24,g,M.wood,{flute:16,depth:.16})
    k.lathe(0,0,0,[[.205,1.10],[.195,h-1.05]],32,c,M.wood,{flute:32,depth:.13})
    for(const y of [1.42,1.98,2.62])if(y<h-1.2){k.lathe(0,0,0,[[.20,y],[.222,y+.02],[.222,y+.06],[.20,y+.08]],20,g,M.wood)}
    k.lathe(0,0,0,[[.20,h-1.05],[.25,h-1.0],[.25,h-.94],[.20,h-.90],[.31,h-.72],[.33,h-.66],[.24,h-.60]],24,g,M.wood,{flute:16,depth:.10})
    k.box(-.28,.28,h-.60,h-.48,-.28,.28,c,M.wood)
    for(const t of [0,PI/2,PI,-PI/2])k.at(0,0,0,t,()=>k.plate([[.22,h-.48],[.30,h-.45],[.38,h-.30],[.52,h-.22],[.58,h-.10],[.58,h],[0,h],[0,h-.48]],-.09,.09,b,M.wood))
    k.box(-.34,.34,h-.10,h,-.34,.34,c,M.wood)
  },{scale:[.80,1,.80]})
}
export function basinAndCanals(k){
  const rim=0xb4622c,w=0x2a9aa0,p=.62
  // 円形の水盤：外側の環の水面、木の縁、内側の水面、中央の鉢。
  k.ring(0,4.9,.045,0,.86,0,2*PI,w,M.water,{power:p});k.curb(0,4.9,.86,1.02,0,2*PI,0,.16,rim,M.wood);k.ring(0,4.9,.045,1.02,1.42,0,2*PI,w,M.water,{power:p});k.curb(0,4.9,1.42,1.76,0,2*PI,0,.13,rim,M.wood)
  for(const [n,f] of [[2.62,3.2],[6.62,9.34]]){k.quad([-.40,.02,n],[.40,.02,n],[.40,.02,f],[-.40,.02,f],w,M.water,{power:p});for(const s of [-1,1])k.box(s>0?.40:-.50,s>0?.50:-.40,0,.055,n,f,rim,M.wood)}
  k.lathe(0,0,4.9,[[.10,.05],[.22,.09],[.31,.19],[.29,.20],[.18,.13],[0,.11]],20,0xb08d4c,M.gild);for(let i=0;i<5;i++)k.ball([.13*sin(i*1.3),.165,4.9+.13*cos(i*1.3)],[.045,.018,.045],7,[0xe6b53c,0xf0ead8,0xd7702d][i%3])
}
export function elephant(k,a,y,d,yaw,s=1,c=silver,trim=0x77736a,mat=M.gild){
  k.at(a,y,d,yaw,()=>{
    k.ball([0,.36,0],[.15,.165,.25],16,c,mat);k.ball([0,.45,-.26],[.105,.125,.115],14,c,mat)
    for(const x of [-.085,.085])for(const z of [-.16,.16])k.lathe(x,0,z,[[.062,0],[.062,.02],[.05,.05],[.052,.12],[.066,.27],[.06,.34]],10,c,mat)
    // 上げた鼻、牙、耳、尾。
    k.tube(bend([[0,.46,-.34],[0,.30,-.47],[0,.38,-.62],[0,.62,-.56],[0,.68,-.47]],10),[.052,.05,.046,.042,.038,.034,.031,.028,.025,.023,.02],8,c,mat)
    for(const x of [-1,1]){k.tube(bend([[x*.055,.39,-.33],[x*.10,.33,-.44],[x*.07,.40,-.52]],5),[.014,.013,.011,.009,.006,.003],5,0xe8e0cf);k.at(x*.095,.48,-.215,x*.55,()=>k.plate([[0,.10],[x*.10,.115],[x*.155,.04],[x*.14,-.08],[x*.08,-.14],[x*.01,-.09]],-.008,.008,c,mat));k.ball([x*.082,.50,-.335],.012,6,black)}
    k.tube(bend([[0,.40,.24],[0,.30,.31],[0,.18,.27]],5),[.014,.012,.01,.009,.014,.018],5,c,mat)
    for(const z of [-.09,.02,.13])k.at(0,.36,z,0,()=>k.lathe(0,0,0,[[.153,-.012],[.172,0],[.153,.012]],18,trim,mat,{from:PI*.5,to:PI*1.5}),{pitch:-PI/2})
    k.ball([0,.53,.02],[.10,.02,.14],12,trim,mat);k.ball([0,.565,-.26],[.03,.02,.04],8,trim,mat)
  },{scale:s})
}
export function peacock(k,a,y,d,yaw,s=1){
  const c=0x8f8871,t=0x5a5242
  k.at(a,y,d,yaw,()=>{
    k.box(-.30,.32,.05,.085,-.10,.10,0xa9a083,M.gild);for(const x of [-.25,.27])k.box(x-.025,x+.025,0,.05,-.08,.08,black,M.wood)
    k.ball([.02,.33,0],[.155,.115,.10],14,c,M.gild);k.tube(bend([[-.09,.37,0],[-.22,.44,0],[-.10,.58,0],[-.16,.66,0]],8),[.075,.066,.056,.048,.04,.036,.034,.036,.04],9,c,M.gild)
    k.ball([-.165,.67,0],[.042,.036,.034],10,c,M.gild);k.tube([[-.20,.67,0],[-.27,.65,0]],[.018,.004],6,brass,M.gild);for(let i=0;i<4;i++)leaf(k,[-.15+.012*i,.70,0],-PI/2+i*.5,1.2,.07,.03,c)
    for(const x of [-.02,.05]){k.rod([x,.24,0],[x-.02,.10,0],.017,t,M.gild,6);k.box(x-.075,x+.01,.085,.10,-.03,.03,t,M.gild)}
    // 渦を重ねた大きな尾羽。
    k.plate([[.10,.34],[.22,.28],[.32,.34],[.34,.46],[.30,.56],[.335,.66],[.29,.78],[.20,.83],[.11,.79],[.08,.70],[.12,.62],[.17,.66],[.15,.72],[.20,.74],[.23,.68],[.19,.58],[.12,.50],[.08,.42]],-.022,.022,0xb8ac86,M.gild,{edge:t})
    for(let i=0;i<9;i++)k.ball([.33-.035*sin(i*.55),.36+i*.052,0],[.03,.026,.03],7,t,M.gild);for(let i=0;i<7;i++)k.ball([-.03+i*.035,.36-.018*i,-.088],[.028,.026,.02],6,t,M.gild)
  },{scale:s})
}
export function ewer(k,a,y,d,yaw,s=1){
  const c=0xb7b2a0,t=0x54402e
  k.at(a,y,d,yaw,()=>{
    k.lathe(0,0,0,[[.075,0],[.085,.015],[.05,.045],[.06,.085,t],[.15,.17,t],[.165,.215,t],[.155,.235],[.095,.255],[.068,.275],[.066,.34],[.075,.35],[.098,.365],[.10,.40],[.085,.42],[.062,.455],[.075,.465],[.05,.50],[.055,.51],[.022,.55],[.028,.56],[0,.62]],22,c,M.gild)
    k.tube(bend([[-.12,.19,0],[-.24,.16,0],[-.14,.34,0],[-.25,.40,0],[-.26,.44,0]],9),[.022,.022,.02,.019,.018,.017,.016,.015,.016,.02],7,c,M.gild);k.ball([-.265,.445,0],[.032,.02,.018],7,c,M.gild)
    k.tube(bend([[.13,.19,0],[.30,.18,0],[.16,.36,0],[.27,.41,0]],9),.017,7,c,M.gild);for(let i=0;i<9;i++){const q=i*2*PI/9;k.ball([sin(q)*.155,.175,-cos(q)*.155],[.02,.028,.02],6,c,M.gild)}
  },{scale:s})
}
export function conchGanesha(k,a,y,d,s=1){
  const c=0xb8643c
  k.at(a,y,d,0,()=>{
    k.at(0,.16,0,0,()=>k.ball([0,0,0],[.17,.14,.13],16,c,M.clay,{rough:.03}),{roll:-.35});k.tube([[-.13,.09,0],[-.22,.07,-.01],[-.25,.10,0]],[.055,.035,.012],8,c,M.clay)
    k.plate([[.04,.22],[.13,.24],[.20,.38],[.185,.18],[.10,.10]],-.055,.055,c,M.clay)
    k.ball([-.02,.29,-.04],[.085,.10,.075],12,c,M.clay);k.ball([-.02,.41,-.05],[.065,.065,.06],12,c,M.clay);k.tube(bend([[-.02,.41,-.10],[-.03,.32,-.14],[.03,.26,-.12]],6),[.026,.024,.022,.019,.016,.013,.01],7,c,M.clay)
    for(const x of [-1,1])k.at(-.02+x*.055,.42,-.045,x*.4,()=>k.ball([x*.035,0,0],[.045,.055,.012],8,c,M.clay));k.lathe(-.02,.46,-.05,[[.06,0],[.062,.02],[.045,.04],[.048,.06],[.03,.08],[.032,.10],[.012,.13],[.014,.14],[0,.17]],12,c,M.clay)
  },{scale:s})
}
export function vintageCar(k,a,y,d,yaw,s=1){
  const c=0xb5572c
  k.at(a,y,d,yaw,()=>{
    for(const x of [-.17,.16])for(const z of [-.10,.10])k.at(x,.055,z,0,()=>k.lathe(0,-.018,0,[[0,0],[.055,0],[.055,.036],[0,.036]],14,c,M.clay),{pitch:PI/2})
    k.box(-.24,.23,.07,.10,-.10,.10,c,M.clay);k.box(-.22,-.05,.10,.19,-.065,.065,c,M.clay);k.box(-.055,.21,.10,.20,-.09,.09,c,M.clay);for(const x of [-.05,.03,.115,.20])for(const z of [-.082,.082])k.box(x-.008,x+.008,.20,.285,z-.008,z+.008,c,M.clay)
    k.plate([[-.075,.285],[.23,.285],[.22,.305],[.15,.318],[0,.318],[-.06,.305]],-.10,.10,c,M.clay);for(const z of [-.105,.105])for(const [x,w] of [[-.17,.09],[.16,.085]])k.tube(bend([[x-w,.09,z],[x,.165,z],[x+w,.09,z]],6),.012,5,c,M.clay);k.box(-.265,-.25,.07,.095,-.11,.11,c,M.clay)
  },{scale:s})
}
export function vessel(k,a,y,d,kind,s=1,c=0xa9683c,mat=M.clay){
  const p={wide:[[.06,0],[.13,.03],[.17,.10],[.16,.16],[.105,.20],[.10,.22],[.135,.245],[.125,.25],[.085,.215]],neck:[[.05,0],[.12,.04],[.145,.11],[.12,.17],[.06,.205],[.055,.26],[.095,.29],[.085,.295],[.045,.26]],jar:[[.05,0],[.09,.03],[.105,.12],[.085,.19],[.045,.22],[.04,.27],[.06,.285],[0,.285]],bottle:[[.03,0],[.075,.03],[.09,.09],[.07,.15],[.028,.18],[.024,.30],[.04,.315],[0,.315]],bowl:[[.04,0],[.05,.012],[.11,.055],[.125,.09],[.115,.09],[.04,.03],[0,.03]],lamp:[[.07,0],[.02,.03],[.018,.18],[.07,.20],[.075,.22],[.02,.225],[.012,.29],[0,.31]]}[kind]
  k.lathe(a,y,d,p.map(([r,h])=>[r*s,h*s]),14,c,mat)
}
// 立像・坐像の簡潔な量塊。細部を読めない小像に使う。
export function figurine(k,a,y,d,h,c=brass,o={}){
  const mat=o.mat??M.gild,n=o.n||8,s=h
  k.at(a,y,d,o.yaw||0,()=>{
    if(!o.bare)k.lathe(0,0,0,[[.19*s,0],[.19*s,.05*s],[.15*s,.08*s],[.17*s,.13*s],[0,.13*s]],n+2,c,mat)
    if(o.seated){k.ball([0,.24*s,0],[.22*s,.10*s,.15*s],n,c,mat);k.ball([0,.42*s,0],[.12*s,.17*s,.09*s],n,c,mat)}
    else{for(const x of [-.045,.045])k.tube([[x*s,.13*s,0],[x*s*1.2,.36*s,-.015*s],[x*s,.55*s,0]],[.035*s,.045*s,.06*s],6,c,mat);k.ball([0,.62*s,0],[.10*s,.13*s,.07*s],n,c,mat)}
    const top=o.seated?.66:.82
    k.ball([0,top*s,0],[.065*s,.075*s,.065*s],n,c,mat);k.lathe(0,(top+.05)*s,0,[[.07*s,0],[.045*s,.06*s],[.02*s,.11*s],[0,.14*s]],n,c,mat)
    for(const x of [-1,1])k.tube([[x*.10*s,(top-.13)*s,0],[x*.17*s,(top-.26)*s,-.02*s],[x*(o.raise&&x>0?.15:.09)*s,(o.raise&&x>0?top+.08:top-.30)*s,-.09*s]],[.03*s,.026*s,.02*s],5,c,mat)
    if(o.halo)k.at(0,(top-.1)*s,.05*s,0,()=>k.lathe(0,0,0,[[.30*s,0],[.33*s,.02*s],[.30*s,.04*s]],16,c,mat),{pitch:PI/2})
  })
}
// 棚に多数並ぶ小像。台座・胴・頭・冠の輪郭を一つの回転体で表し、前後につぶす。
export function trinket(k,a,y,d,h,c,o={}){
  const p=o.seated?[[.23,0],[.23,.06],[.16,.10],[.26,.18],[.12,.30],[.17,.50],[.065,.60],[.10,.70],[.07,.82],[0,1]]:[[.16,0],[.16,.05],[.09,.09],[.12,.34],[.075,.50],[.14,.65],[.05,.72],[.08,.81],[.05,.91],[0,1]]
  k.lathe(a,y,d,p.map(([r,t])=>[r*h,t*h]),6,c,o.mat??M.gild)
  // 腕は左右へ張り出した薄い面で表す。
  const t=o.seated?.5:.64;for(const x of [-1,1])k.quad([a+x*h*.10,y+h*t,d],[a+x*h*.25,y+h*(t-.12),d-h*.03],[a+x*h*.16,y+h*(t-(o.halo?-.16:.26)),d-h*.09],[a+x*h*.12,y+h*(t-.08),d-h*.03],c,o.mat??M.gild)
}
// モヘンジョダロの踊り子像の写し。腰に手を当て片脚を曲げた細身の立像。
export function dancer(k,a,y,d,yaw,s=1){
  const c=0x2a2523,m=M.gild
  k.at(a,y,d,yaw,()=>{
    k.lathe(0,0,0,[[.24,0],[.24,.07],[0,.07]],18,0xe2dfd8);k.lathe(0,.07,0,[[.19,0],[.19,.05],[0,.05]],16,c,M.flat)
    k.tube(bend([[-.07,.12,-.01],[-.10,.42,-.03],[-.05,.62,0],[-.045,.80,0]],7),[.034,.036,.042,.05,.055,.062,.068,.07],8,c,m);k.tube(bend([[.13,.12,-.09],[.12,.40,-.13],[.15,.62,-.09],[.05,.80,0]],7),[.034,.036,.042,.05,.054,.06,.066,.07],8,c,m)
    k.ball([0,.83,0],[.115,.085,.08],12,c,m);k.tube([[0,.86,0],[.01,.98,0],[0,1.12,-.01],[0,1.22,0],[0,1.29,0]],[.095,.075,.09,.075,.036],10,c,m);k.ball([.005,1.375,-.01],[.062,.085,.07],12,c,m);k.ball([-.045,1.335,.050],[.042,.05,.036],9,c,m)
    for(const x of [-.036,.04])k.ball([x,1.11,-.07],[.026,.026,.02],7,c,m)
    k.tube([[-.10,1.19,0],[-.25,1.06,.02],[-.115,.88,-.06]],[.032,.028,.022],7,c,m);k.tube([[.10,1.19,0],[.17,.97,-.01],[.17,.72,-.10]],[.036,.036,.026],7,c,m);for(let i=0;i<9;i++)k.lathe(.115+.007*i,1.15-.045*i,-.001*i,[[.044,0],[.047,.012],[.044,.024]],8,0x3a322d,m)
    for(let i=0;i<9;i++){const t=(i/8-.5)*2.2;k.ball([sin(t)*.07,1.20-.05*cos(t),-.075*cos(t)],.012,5,0x3a322d,m)}
  },{scale:s})
}
export function stoneHead(k,a,y,d,yaw,s=1){
  const c=0xc9a273,m=M.stone
  k.at(a,y,d,yaw,()=>{
    k.box(-.19,.19,0,.10,-.15,.15,black,M.wood);k.lathe(0,.10,0,[[.08,0],[.085,.07]],12,c,m);k.ball([0,.33,0],[.135,.18,.145],18,c,m)
    k.ball([0,.31,-.142],[.022,.045,.03],8,c,m);k.ball([0,.245,-.128],[.045,.012,.022],8,0xb08a5c,m);k.ball([0,.228,-.126],[.036,.011,.02],8,0xb08a5c,m);for(const x of [-1,1]){k.ball([x*.055,.335,-.122],[.033,.011,.016],8,0xb08a5c,m);k.tube(bend([[x*.02,.37,-.137],[x*.055,.385,-.135],[x*.10,.36,-.10]],4),.007,5,c,m);k.ball([x*.135,.30,.01],[.022,.075,.035],8,c,m);k.ball([x*.14,.21,.01],[.03,.03,.03],8,c,m)}
    for(let i=0;i<13;i++){const t=(i/12-.5)*2.9;k.ball([sin(t)*.137,.425-.01*Math.abs(t),-cos(t)*.137],[.021,.021,.018],6,c,m)}
    k.lathe(0,.42,.01,[[.15,0],[.158,.03],[.148,.05],[.158,.13],[.165,.17],[.15,.20],[.10,.215],[0,.22]],20,c,m,{flute:20,depth:.08});rosette(k,0,.525,-.155,.05,c,12)
  },{scale:s})
}
export function rug(k,name,a,d,w,h,yaw=0,y=.012){const u=k.slots[name];k.at(a,y,d,yaw,()=>k.quad([-w/2,0,-h/2],[w/2,0,-h/2],[w/2,0,h/2],[-w/2,0,h/2],0xffffff,M.print,{uv:u}))}
export function frame(k,name,a,y,d,w,h,yaw=0,o={}){
  k.at(a,y,d,yaw,()=>{const c=o.color??0x2b2019,t=o.t??.028,z=o.deep??.03;for(const s of [-1,1]){k.box(s>0?w/2:-w/2-t,s>0?w/2+t:-w/2,-h/2-t,h/2+t,-z,0,c,o.mat??M.wood);k.box(-w/2,w/2,s>0?h/2:-h/2-t,s>0?h/2+t:-h/2,-z,0,c,o.mat??M.wood)}
    if(name)k.sheet(name,0,0,-.008,w,h,0,o.led?M.screen:M.print,{power:o.power??.5})},{pitch:o.pitch||0,roll:o.roll||0})
}
// 透かし彫りの太い額。何も入れずに布を通して掛ける。
export function carvedFrame(k,a,y,d,w,h,yaw=0,c=0x3a2519){
  k.at(a,y,d,yaw,()=>{const t=.075;for(const s of [-1,1]){k.box(s>0?w/2-t:-w/2,s>0?w/2:-w/2+t,-h/2,h/2,-.035,0,c,M.carve);k.box(-w/2,w/2,s>0?h/2-t:-h/2,s>0?h/2:-h/2+t,-.035,0,c,M.carve)}
    const beads=(n,f)=>{for(let i=0;i<n;i++){const [x,y]=f((i+.5)/n);k.ball([x,y,-.036],[.026,.026,.016],6,0x57392a,M.wood)}};for(const s of [-1,1]){beads(Math.round(h/.07),v=>[s*(w/2-t/2),(v-.5)*h]);beads(Math.round(w/.07),v=>[(v-.5)*w,s*(h/2-t/2)])}})
}
export function sofa(k,a,d,yaw,w,o={}){
  const c=o.color??0xcfc7b8,h=o.h||.42
  k.at(a,0,d,yaw,()=>{for(const x of [-w/2+.08,w/2-.08])for(const z of [-.30,.30])k.post(x,z,.022,0,.14,8,o.leg??0x8a5a34,M.wood);k.box(-w/2,w/2,.14,h-.06,-.40,.40,c,M.cloth);const n=max(1,Math.round(w/.72));for(let i=0;i<n;i++){const l=-w/2+w*i/n+.012,r=l+w/n-.024;k.box(l,r,h-.06,h+.05,-.42,.22,c,M.cloth);k.quad([l,h+.03,.20],[r,h+.03,.20],[r,h+.45,.34],[l,h+.45,.34],c,M.cloth)}
    k.box(-w/2,w/2,.14,h+.46,.34,.42,c,M.cloth);if(!o.open)for(const s of [-1,1])k.box(s>0?w/2:-w/2-.10,s>0?w/2+.10:-w/2,.14,h+.20,-.40,.42,c,M.cloth)
    ;(o.pads||[]).forEach(([x,name,z=0],i)=>k.at(x,h+.24,.14-z,(i%3-1)*.12,()=>{const s=k.slots[name];k.quad([-.2,-.2,-.05],[.2,-.2,-.05],[.2,.2,-.05],[-.2,.2,-.05],0xffffff,M.print,{uv:s});for(const y of [-1,1])k.quad([-.2,y*.2,-.05],[.2,y*.2,-.05],[.2,y*.2,.05],[-.2,y*.2,.05],0xb9ab95,M.cloth);for(const x of [-1,1])k.quad([x*.2,-.2,-.05],[x*.2,.2,-.05],[x*.2,.2,.05],[x*.2,-.2,.05],0xb9ab95,M.cloth)},{pitch:-.18}))})
}
export function armchair(k,a,d,yaw,name,c=0xd8b13e){
  k.at(a,0,d,yaw,()=>{for(const x of [-.27,.27])for(const z of [-.25,.27])k.post(x,z,.02,0,.17,7,dark,M.wood);k.box(-.31,.31,.17,.44,-.33,.27,c,M.cloth);const back=[],s=name&&k.slots[name];for(let i=0;i<=8;i++){const t=(i/8-.5)*2.7;back.push([sin(t)*.40,.06+cos(t)*.28,.56+.30*max(0,cos(t))])}
    for(let i=1;i<back.length;i++){const p=back[i-1],q=back[i];const u=s&&[s[0]+(s[2]-s[0])*(i-1)/8,s[1],s[0]+(s[2]-s[0])*i/8,s[3]];k.quad([p[0],.20,p[1]],[q[0],.20,q[1]],[q[0]*1.04,q[2],q[1]+.05],[p[0]*1.04,p[2],p[1]+.05],s?0xffffff:c,s?M.print:M.cloth,u?{uv:u}:{});k.quad([p[0]*.84,.42,p[1]*.8],[q[0]*.84,.42,q[1]*.8],[q[0]*1.04,q[2],q[1]+.05],[p[0]*1.04,p[2],p[1]+.05],s?0xffffff:c,s?M.print:M.cloth,u?{uv:u}:{})}
    // 柄の布は座面と前面にも続く。
    if(s){k.quad([-.31,.442,-.33],[.31,.442,-.33],[.31,.442,.27],[-.31,.442,.27],0xffffff,M.print,{uv:s});k.quad([-.31,.17,-.332],[.31,.17,-.332],[.31,.44,-.332],[-.31,.44,-.332],0xffffff,M.print,{uv:[s[0],s[1],s[2],s[1]+(s[3]-s[1])*.45]})}})
}
export function roundTable(k,a,d,r,h,c=0xe9e5dd,o={}){
  k.lathe(a,0,d,[[0,h-.035],[r-.02,h-.035],[r,h-.025],[r,h-.006],[r-.008,h],[0,h]],36,c,o.mat??M.marble,{wrap:4});k.lathe(a,0,d,[[r*.52,0],[r*.52,.018],[.09,.035],[.055,.06],[.055,h-.035]],22,o.base??0xc9c9c6,M.metal)
}
export function chair(k,a,d,yaw,c=cream){
  // ホールの椅子。黒い枠に生成りの座と背。
  k.at(a,0,d,yaw,()=>{for(const x of [-.25,.25]){k.beam([x,0,-.22],[x,.66,-.20],.028,.028,black);k.beam([x,0,.25],[x,.80,.24],.028,.028,black);k.beam([x,.66,-.24],[x,.66,.26],.045,.025,black)}k.box(-.235,.235,.40,.47,-.24,.21,c,M.cloth);k.quad([-.235,.52,.215],[.235,.52,.215],[.235,.82,.27],[-.235,.82,.27],c,M.cloth);k.quad([-.235,.52,.25],[.235,.52,.25],[.235,.82,.30],[-.235,.82,.30],0xc4b69e,M.cloth);k.quad([-.235,.82,.27],[.235,.82,.27],[.235,.82,.30],[-.235,.82,.30],c,M.cloth)})
}
export function beltPosts(k,pts,c=0x2a49a6){
  pts.forEach(([a,d],i)=>{k.lathe(a,0,d,[[.16,0],[.155,.015],[.05,.035],[.027,.05],[.027,.88],[.034,.885],[.034,.96],[0,.965]],14,steel,M.metal);if(i&&pts[i][2]!==0){const [u,v]=pts[i-1],n=8;for(let j=0;j<n;j++){const s=(t)=>[u+(a-u)*t,.925-.05*sin(PI*t),v+(d-v)*t],p=s(j/n),q=s((j+1)/n);k.quad([p[0],p[1]-.025,p[2]],[q[0],q[1]-.025,q[2]],[q[0],q[1]+.025,q[2]],[p[0],p[1]+.025,p[2]],c,M.cloth)}}})
}
// チャンドラヤーン3号の着陸機の模型と探査車。
export function lander(k,a,y,d,yaw,s=1){
  const g=0xc4873a,m=M.gild,t=0xd2a566
  k.at(a,y,d,yaw,()=>{
    const y0=.26,y1=.50,w=.20;k.box(-w,w,y0,y1,-w,w,g,m);k.box(-w*1.18,w*1.18,y1,y1+.012,-w*1.18,w*1.18,t,m);k.box(-w*1.06,w*1.06,y0-.014,y0,-w*1.06,w*1.06,g,m)
    k.lathe(0,y1+.012,0,[[.085,0],[.088,.05],[.082,.085],[.062,.115],[.03,.135],[0,.14]],20,g,m);k.lathe(0,y1+.012,0,[[.10,0],[.10,.012],[.086,.014]],20,t,m)
    for(const [x,z] of [[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]){k.lathe(x,y1+.012,z,[[.022,0],[.022,.03],[.03,.034],[.03,.05],[0,.05]],10,g,m);k.rod([x*1.12,y0+.06,z*1.12],[x*1.3,y0+.10,z*1.3],.012,g,m)}
    for(const x of [.03,.055,.08])k.rod([x,y1,.12],[x+.01,y1+.26,.13],.006,t,m,5);k.rod([.06,y1+.24,.13],[.17,y1,.17],.004,t,m,4);k.ball([.07,y1+.27,.13],.016,7,g,m)
    // 斜めの太陽電池板。
    const u=k.slots.solar;for(const z of [-1]){k.quad([-.185,y0-.03,z*(w+.045)],[.02,y0-.03,z*(w+.045)],[.02,y1-.01,z*(w+.012)],[-.185,y1-.01,z*(w+.012)],0xffffff,M.print,{uv:u,x:2})}k.quad([-w-.05,y0-.03,.18],[-w-.05,y0-.03,-.18],[-w-.012,y1-.01,-.18],[-w-.012,y1-.01,.18],0xffffff,M.print,{uv:u,x:2});k.quad([w+.05,y0-.03,.18],[w+.05,y0-.03,-.18],[w+.012,y1-.01,-.18],[w+.012,y1-.01,.18],0xffffff,M.print,{uv:u,x:2})
    // 四本脚と皿形の接地部、噴射口。
    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const f=[x*.37,.022,z*.37];k.rod([x*.17,y0+.07,z*.17],f,.012,t,m,7);k.rod([x*.06,y0,z*.19],[x*.29,.10,z*.29],.007,t,m,5);k.rod([x*.19,y0,z*.06],[x*.29,.10,z*.29],.007,t,m,5);k.lathe(f[0],0,f[2],[[.042,0],[.046,.012],[.022,.024],[0,.03]],12,g,m);k.lathe(x*.09,y0-.075,z*.09,[[.034,0],[.026,.03],[.011,.06],[.014,.075]],10,0x8a6a2c,m)}
    // 開いた格納口と斜路、その先の探査車。
    k.box(.035,.155,y0+.02,y1-.03,-w-.004,-w+.002,0x141210);for(const x of [.04,.15])k.beam([x,y0+.005,-w],[x,.02,-.62],.012,.022,g,m);k.quad([.046,y0,-w],[.144,y0,-w],[.144,.018,-.61],[.046,.018,-.61],t,m);const slope=(z)=>.018+(y0-.018)*(z+.61)/(.61-w)+.004;for(const [n,p,q,c] of [['check',-.58,-.50],['solar',-.49,-.41],['check',-.40,-.33]])k.quad([.052,slope(p),p],[.138,slope(p),p],[.138,slope(q),q],[.052,slope(q),q],0xffffff,M.print,{uv:k.slots[n]})
    k.at(.095,.0,-.74,0,()=>{for(const x of [-.05,.05])for(const z of [-.06,0,.06])k.at(x,.022,z,0,()=>k.lathe(0,-.009,0,[[0,0],[.022,0],[.022,.018],[0,.018]],10,g,m),{roll:PI/2});k.box(-.042,.042,.038,.062,-.066,.066,g,m);k.quad([-.052,.082,-.07],[.052,.066,-.07],[.052,.066,.07],[-.052,.082,.07],0xffffff,M.print,{uv:k.slots.solar});k.rod([0,.06,-.05],[0,.115,-.05],.004,t,m,4)})
  },{scale:s})
}
// 橙と灰の準高速列車の模型。前頭部は流線形に絞る。
export function train(k,a,y,d,yaw,L){
  k.at(a,y,d,yaw,()=>{
    k.box(-L/2-.04,L/2+.04,0,.035,-.085,.085,0xeceae3);for(const z of [-.038,.038])k.box(-L/2,L/2,.05,.062,z-.004,z+.004,0x33363a,M.metal);for(let i=0;i<L/.055;i++)k.box(-L/2+i*.055,-L/2+i*.055+.018,.035,.05,-.06,.06,0xa3a5a4)
    const n=3,g=.012,w=.048,y0=.078,y1=.198,l=(L-.2)/n,u=k.slots.train
    for(let i=0;i<n;i++){const x=-L/2+.10+i*l+g,X=x+l-2*g;for(const s of [-1,1]){const r=(i===n-1)?[u[2],u[1],u[0],u[3]]:u;k.quad([x,y0,s*w],[X,y0,s*w],[X,y1-.018,s*w],[x,y1-.018,s*w],0xffffff,M.print,{uv:s<0?r:[r[0],r[1],r[2],r[3]],x:2});k.quad([x,y1-.018,s*w],[X,y1-.018,s*w],[X,y1,s*w*.62],[x,y1,s*w*.62],0x565c64,M.metal)}
      k.quad([x,y1,-w*.62],[X,y1,-w*.62],[X,y1,w*.62],[x,y1,w*.62],0x6a7078,M.metal);for(let j=0;j<4;j++)k.box(x+.05+j*(l-.14)/4,x+.10+j*(l-.14)/4,y1,y1+.008,-.022,.022,0x3a3e44);for(const e of [x,X])k.quad([e,y0,-w],[e,y0,w],[e,y1,w*.7],[e,y1,-w*.7],0x25282c)
      for(const e of [x+.05,X-.05])for(const z of [-.038,.038])for(const f of [-.017,.017])k.at(e+f,.075,z,0,()=>k.lathe(0,-.004,0,[[0,0],[.013,0],[.013,.008],[0,.008]],8,0x2a2c2f,M.metal),{pitch:PI/2})}
    for(const s of [-1,1]){const at=(t,h,z)=>[s*(L/2-.10+t*.105),h,z],rows=[0,.35,.7,.92,1].map(t=>[t,y1-(y1-.105)*t**2.1,w*(1-.42*t**2.4)]);for(let i=1;i<rows.length;i++){const [t,h,z]=rows[i-1],[q,H,Z]=rows[i];for(const e of [-1,1])k.quad(at(t,y0-.008,e*z),at(q,y0-.008,e*Z),at(q,H,e*Z*.72),at(t,h,e*z*.66),0xdf5a1b,M.metal);k.quad(at(t,h,-z*.66),at(q,H,-Z*.72),at(q,H,Z*.72),at(t,h,z*.66),i>1&&i<4?0x15191e:0xdf5a1b,M.metal)}const [t,h,z]=rows[4];k.quad(at(t,y0-.008,-z),at(t,y0-.008,z),at(t,h,z*.72),at(t,h,-z*.72),0xdf5a1b,M.metal)}
  })
}
// 橋の模型。形式ごとの骨組みを金属の細材で組む。
export function bridge(k,kind,a,y,d,yaw,L,label){
  k.at(a,y,d,yaw,()=>{
    const m=M.gild,c={howrah:0xd2ac55,chenab:0xa9a394,nagpur:0xb56a4c,sudarshan:0xb9a46a,dhola:0xc8c6bd,bogibeel:0xc3c1b8,ajanta:0xc7c0a6}[kind],z=.045,r=.0045,both=f=>{for(const s of [-1,1])f(s*z)}
    k.box(-L/2-.05,L/2+.05,0,.045,-.10,.10,black,M.wood);if(label)k.sheet(label,0,.024,-.102,.17,.034);const b=.045
    if(kind==='howrah'){both(e=>{const top=x=>b+.10+.16*Math.exp(-(((Math.abs(x)-L*.33)/(L*.10))**2))-.02*0,n=22;for(let i=0;i<n;i++){const p=-L/2+L*i/n,q=-L/2+L*(i+1)/n;k.rod([p,top(p),e],[q,top(q),e],r,c,m,4);k.rod([p,b+.05,e],[q,top(q),e],r*.7,c,m,3);k.rod([q,b+.05,e],[q,top(q),e],r*.7,c,m,3)}k.beam([-L/2,b+.05,e],[L/2,b+.05,e],.008,.012,c,m);for(const x of [-L*.33,L*.33])k.beam([x,b,e],[x,b+.26,e],.014,.014,c,m)});k.box(-L/2,L/2,b+.044,b+.052,-z,z,c,m)}
    else if(kind==='chenab'){both(e=>{const n=16,ar=t=>b+.20*sin(PI*t);for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,x=t=>-L*.38+L*.76*t;k.rod([x(p),ar(p),e],[x(q),ar(q),e],r,c,m,4);k.rod([x(p),ar(p)+.022,e],[x(q),ar(q)+.022,e],r,c,m,4);k.rod([x(p),ar(p),e],[x(q),ar(q)+.022,e],r*.6,c,m,3);k.rod([x(q),ar(q)+.022,e],[x(q),b+.245,e],r*.7,c,m,3)}});k.box(-L/2,L/2,b+.245,b+.257,-z*1.1,z*1.1,c,m);for(const x of [-.47,-.42,.42,.47])k.beam([x*L,b,0],[x*L,b+.245,0],.014,.03,c,m)}
    else if(kind==='sudarshan'){for(const s of [-1,1])both(e=>{const x=s*L*.44;k.beam([x,b,e*1.1],[x,b+.34,e*.5],.014,.014,c,m);for(let i=1;i<14;i++){k.rod([x,b+.33-i*.012,e*.55],[x-s*i*L*.028,b+.075,e],.0018,c,m,3)}});k.box(-L/2,L/2,b+.06,b+.075,-z,z,c,m);for(let i=0;i<9;i++)k.box(-L*.46+i*L*.115-.006,-L*.46+i*L*.115+.006,b,b+.06,-.03,.03,c,m)}
    else{const H=kind==='nagpur'?.11:.10,base=kind==='dhola'?b+.12:b+.07;for(let i=0;i<=(kind==='dhola'?7:2);i++){const x=-L*.44+L*.88*i/(kind==='dhola'?7:2);k.box(x-.012,x+.012,b,base,-.035,.035,c,m);if(kind==='dhola')k.box(x-.018,x+.018,b,b+.018,-.07,.07,c,m)}
      k.box(-L/2,L/2,base,base+.012,-z*1.2,z*1.2,c,m);if(kind!=='dhola'){both(e=>{for(let i=0;i<12;i++){const p=-L*.46+L*.92*i/12,q=p+L*.92/12;k.rod([p,base+.01,e],[(p+q)/2,base+H,e],r,c,m,4);k.rod([(p+q)/2,base+H,e],[q,base+.01,e],r,c,m,4)}});k.box(-L/2,L/2,base+H,base+H+.014,-z*1.2,z*1.2,c,m);if(kind==='nagpur')for(const x of [-.36,-.12,.12,.36])k.tube(bend([[x*L,base+H,-.04],[x*L,base+H+.11,-.04],[x*L,base+H+.11,.04],[x*L,base+H,.04]],8),.0045,5,c,m)}else both(e=>k.box(-L/2,L/2,base+.012,base+.03,e*1.2-.003,e*1.2+.003,c,m))}
  })
}
// 鉱物標本。種類ごとの色と、塊・針状・板状の三つの晶癖。
export function minerals(k,a,y,d,R){
  const kinds=[[0x6f8f5a,'lump'],[0xd8c0c4,'lump'],[0xeee4e4,'spike'],[0x8fb0c4,'spike'],[0xc9925a,'lump'],[0xe0c91f,'lump'],[0x94818a,'lump'],[0xe9e2cf,'plate'],[0xd9b98a,'lump'],[0x4e5a4c,'spike'],[0x5a4462,'lump'],[0xc97f2f,'plate'],[0x9a938a,'lump'],[0x55605e,'lump']]
  const one=(x,z,s,[c,h],j)=>{if(h==='lump'){k.ball([x,y+s*.36,z],[s*.95,s*.55,s*.78],10,c,M.gem,{rough:.26,seed:j*3.7});for(let i=0;i<9;i++){const t=i*2.4+j,r=s*(.35+.45*((i*.618)%1));k.ball([x+sin(t)*r,y+s*(.46+.22*((i*.37)%1)),z-cos(t)*r*.8],[s*.30,s*.24,s*.28],6,c,M.gem,{rough:.35,seed:i+j*1.9})}}else if(h==='plate')for(let i=0;i<3;i++)k.at(x,y,z,j+i,()=>k.plate([[-s,0],[s*.8,0],[s,s*.5],[s*.2,s*1.1],[-s*.7,s*.8]],-s*.18,s*.18,c,M.gem),{pitch:-.5+i*.4});else for(let i=0;i<26;i++){const t=i*2.4,u=.3+.7*((i*.618)%1);k.at(x,y+s*.2,z,t,()=>k.lathe(0,0,0,[[s*.09,0],[s*.08,s*.7],[0,s*.95]],5,c,M.gem),{pitch:u*1.25})}}
  for(let i=0;i<14;i++){const t=i*2*PI/14;one(a+sin(t)*R*.74,d-cos(t)*R*.74,R*(.115+.036*((i*7)%3)),kinds[i],i)}
  for(let i=0;i<8;i++){const t=i*2*PI/8+.3;one(a+sin(t)*R*.43,d-cos(t)*R*.43,R*(.080+.026*(i%3)),kinds[(i*5+3)%14],i+20)}
  for(let i=0;i<120;i++){const u=i/120,t=i*2.39996,p=Math.acos(1-u);k.at(a,y+R*.03,d,t,()=>k.lathe(0,R*.06,0,[[R*.022,0],[R*.018,R*.15],[0,R*.20]],5,0xe4d5c6,M.gem),{pitch:p})}
}
export function trackLight(k,a,y,d,yaw=0,tilt=.6){
  k.rod([a,y,d],[a,y-.08,d],.012,black,M.flat,5);k.at(a,y-.13,d,yaw,()=>{k.lathe(0,-.09,0,[[.034,0],[.04,.16],[.03,.18],[0,.18]],10,black);k.lathe(0,-.088,0,[[.03,0],[0,.002]],10,0xfff0d2,M.glow,{power:.62})},{pitch:-tilt})
}
// 座布団。正面に図柄、縁は無地。
export function pad(k,x,y,z,yaw,name,h=.2,c=0xb9ab95,pitch=-.18){
  const s=k.slots[name];k.at(x,y,z,yaw,()=>{k.quad([-h,-h,-.05],[h,-h,-.05],[h,h,-.05],[-h,h,-.05],0xffffff,M.print,{uv:s});for(const y of [-h,h])k.quad([-h,y,-.05],[h,y,-.05],[h,y,.05],[-h,y,.05],c,M.cloth);for(const x of [-h,h])k.quad([x,-h,-.05],[x,h,-.05],[x,h,.05],[x,-h,.05],c,M.cloth)},{pitch})
}
// 舞台の右奥に立つ透明な演台。2025年8月13日の上映時の写真による。
export function lectern(k,s,a,y,d,yaw){
  const c=0xe3edee,edge=0xcfdcdd
  s.at(a,y,d,yaw,()=>{s.box(-.24,.24,0,.014,-.17,.17,c,M.glass,{power:.24});for(const x of [-.105,.105])s.box(x-.02,x+.02,.014,.96,-.02,.02,c,M.glass,{power:.26});s.box(-.105,.105,.40,.412,-.02,.02,c,M.glass,{power:.24});s.at(0,1.0,0,0,()=>s.box(-.27,.27,-.006,.006,-.19,.19,c,M.glass,{power:.30}),{pitch:-.36})})
  // 切り口の明るい縁だけは不透明な細材にする。
  k.at(a,y,d,yaw,()=>{for(const z of [-.17,.17])k.rod([-.24,.014,z],[.24,.014,z],.003,edge,M.metal,3);for(const x of [-.125,-.085,.085,.125])k.rod([x,.014,-.02],[x,.96,-.02],.0025,edge,M.metal,3);k.at(0,1.0,0,0,()=>{for(const z of [-.19,.19])k.rod([-.27,.007,z],[.27,.007,z],.0035,edge,M.metal,3);for(const x of [-.27,.27])k.rod([x,.007,-.19],[x,.007,.19],.0035,edge,M.metal,3)},{pitch:-.36})})
}
// 真鍮の灯火台。節のある軸、五つの口の油皿、上端に開いた飾り。
export function oilLamp(k,a,y,d,s=1){
  const c=0xc79a45,m=M.gild;k.at(a,y,d,0,()=>{
    k.lathe(0,0,0,[[.125,0],[.13,.018],[.10,.045],[.055,.07],[.062,.095],[.026,.125],[.022,.27],[.042,.295],[.042,.31],[.022,.335],[.020,.50],[.040,.525],[.040,.54],[.020,.565],[.020,.68],[.05,.705],[.115,.735],[.122,.755],[.03,.748],[.017,.79],[.032,.815],[.032,.83],[.012,.855],[.012,.88],[0,.90]],18,c,m)
    for(let i=0;i<5;i++){const t=i*2*PI/5;k.tube([[sin(t)*.10,.742,-cos(t)*.10],[sin(t)*.155,.758,-cos(t)*.155]],[.022,.006],5,c,m);k.tube(bend([[0,.86,0],[sin(t+.6)*.055,.885,-cos(t+.6)*.055],[sin(t+.6)*.06,.955,-cos(t+.6)*.06]],4),[.012,.013,.012,.008,.002],5,c,m)}
  },{scale:s})
}
// 白い管の物掛け。上の枠に肩掛けを何枚も重ねて掛ける。
export function foldRack(k,a,d,yaw){
  const c=0xf1f1ed,j=0xb9c1c5,w=.40,z=.24,h=1.06;k.at(a,0,d,yaw,()=>{
    for(const x of [-w,w])for(const e of [-z,z]){k.rod([x,0,e*1.12],[x,h,e],.017,c,M.flat,8);for(const y of [.025,.44,h-.015])k.lathe(x,y-.03,e*(1.12-.12*y/h),[[.024,0],[.024,.06],[0,.06]],8,j,M.flat)}
    for(const x of [-w,w]){k.rod([x,h,-z],[x,h,z],.017,c,M.flat,8);k.rod([x,.44,-z*1.07],[x,.44,z*1.07],.015,c,M.flat,7)}for(const e of [-z,z])k.rod([-w,h,e],[w,h,e],.017,c,M.flat,8);k.rod([-w,.44,z*1.07],[w,.44,z*1.07],.013,c,M.flat,7)
    const cloth=(name,x,e,yaw,top,bottom,len,o={})=>k.drape(name,x,h+.022,e,top,bottom,len,yaw,{deep:.045,folds:3,nx:14,ny:6,...o})
    cloth('stoleBeige',w+.02,.02,PI/2,.42,.36,.80);cloth('stoleBeige',w-.02,.02,-PI/2,.42,.34,.46);cloth('stoleBeige',.15,-z-.02,0,.44,.30,.30,{belly:.03})
    cloth('stoleBrown',-.17,-z-.022,0,.36,.50,.66,{deep:.08,folds:4,lean:-.05});cloth('stoleBrown',-.17,-z+.03,PI,.36,.42,.52);cloth('stoleBrown',-w-.02,.03,-PI/2,.34,.30,.58)
    k.quad([-.36,h+.03,-z-.03],[.40,h+.03,-z-.03],[.40,h+.03,-z+.03],[-.36,h+.03,-z+.03],0x8f805f,M.cloth);k.quad([w-.04,h+.03,-z],[w+.04,h+.03,-z],[w+.04,h+.03,z],[w-.04,h+.03,z],0xd4c49a,M.cloth)
  })
}
// 楕円の鏡を載せた三本脚の小卓。黒い木に白い象嵌の点が並ぶ。
export function vanityMirror(k,a,d,yaw){
  const c=0x33201a,i=0xe9dfc9;k.at(a,0,d,yaw,()=>{
    for(let j=0;j<3;j++){const t=j*2*PI/3+.4,p=bend([[sin(t)*.17,.725,-cos(t)*.17],[0,.52,0],[0,.30,0],[sin(t)*.22,.01,-cos(t)*.22]],9);k.tube(p,.015,6,c,M.wood);for(const q of [1,3,6,8])k.ball([p[q][0]+sin(t)*.013,p[q][1],p[q][2]-cos(t)*.013],.006,5,i,M.flat)}
    k.lathe(0,.33,0,[[.03,0],[.036,.02],[.03,.04]],10,c,M.wood);k.lathe(0,.72,0,[[0,0],[.195,0],[.21,.012],[.21,.048],[.195,.06],[0,.06]],26,c,M.wood);for(let j=0;j<22;j++){const t=j*2*PI/22;k.ball([sin(t)*.21,.75,-cos(t)*.21],.0075,5,i,M.flat)}k.lathe(0,.781,0,[[.165,0],[.158,.001]],26,i,M.flat)
    k.lathe(0,.78,0,[[.075,0],[.06,.015],[.022,.035],[.018,.085],[.03,.11]],12,c,M.wood)
    const oval=(rx,ry,n)=>Array.from({length:n+1},(_,j)=>{const t=j*2*PI/n;return [sin(t)*rx,1.15-cos(t)*ry,0]});k.tube(oval(.152,.222,26),.027,7,c,M.wood);k.plate(oval(.138,.208,26).slice(0,-1).map(([x,y])=>[x,y]),-.006,.012,0xdfe7ea,M.metal,{edge:c});for(const [x,y] of oval(.152,.222,24).slice(1))k.ball([x,y,-.026],.007,5,i,M.flat)
    k.plate([[-.045,1.385],[.045,1.385],[.022,1.42],[0,1.47],[-.022,1.42]],-.012,.012,c,M.wood)
  })
}
// 丸く包む形の長椅子。細い黒い脚。
export function shellSofa(k,a,d,yaw,w,c=0xb8ad9b,pads=[]){
  k.at(a,0,d,yaw,()=>{const R=w/2,D=.42,n=18,rim=[]
    for(const x of [-.62,.62])for(const z of [-.24,.24])k.rod([x*R,.22,z*.8],[x*R*1.18,0,z*1.25],.012,0x191919,M.metal,6)
    k.at(0,0,0,0,()=>k.lathe(0,0,0,[[.40,.20],[.47,.24],[.485,.32],[.46,.385],[0,.40]],30,c,M.cloth),{scale:[w,1,D*2]})
    for(let i=0;i<=n;i++){const t=(i/n-.5)*4.1,e=.5+.5*cos(t*.75);rim.push([sin(t)*R,cos(t)*D,.42+.36*e])}
    for(let i=1;i<=n;i++){const [x,z,y]=rim[i-1],[u,v,h]=rim[i],o={u:i*.1};k.quad([x*.97,.24,z*.97],[u*.97,.24,v*.97],[u*1.05,h,v*1.12],[x*1.05,y,z*1.12],c,M.cloth,o);k.quad([x*.84,.37,z*.72],[u*.84,.37,v*.72],[u*.94,h,v*.92],[x*.94,y,z*.92],c,M.cloth,o);k.quad([x*.94,y,z*.92],[u*.94,h,v*.92],[u*1.05,h,v*1.12],[x*1.05,y,z*1.12],c,M.cloth,o)}
    for(const [x,name] of pads)pad(k,x,.58,.14,x*-.35,name,.19,0x9d9a88,-.24)
  })
}
// 椰子の殻と縄の工芸。殻から出た縄を右端で束ねる。
export function coconuts(k,a,y,d,yaw){
  k.at(a,y,d,yaw,()=>{const h=0xb39a76,end=[.36,.052,.0];[[-.34,-.06,0x4a2a1c],[-.27,.05,0x55301f],[-.20,-.08,0x3d2118],[-.12,.07,0xb08b58],[-.06,-.03,0x7a5130],[.04,.05,0xc09a62]].forEach(([x,z,c],i)=>{k.ball([x,.046,z],[.047,.043,.043],10,c,M.wood);k.ball([x-.036,.05,z],[.016,.026,.026],8,0x1d120d,M.flat);k.tube(bend([[x+.035,.046,z],[x+.13,.035,z],[.24,.03+.012*(i%3),z*.7],end],6),[.028,.017,.013,.013,.013,.014,.018],6,h,M.cloth)});k.ball(end,[.05,.032,.036],8,h,M.cloth)})
}
// 伏せた牛の真鍮像。
export function nandi(k,a,y,d,yaw,s=1){
  const c=0xa98a45,t=0x7c6330,m=M.gild;k.at(a,y,d,yaw,()=>{k.box(-.085,.085,0,.022,-.16,.15,t,m);k.ball([0,.085,.035],[.072,.066,.115],12,c,m);k.ball([0,.145,-.035],[.034,.034,.038],9,c,m);k.tube([[0,.10,-.05],[0,.15,-.10]],[.05,.036],9,c,m);k.ball([0,.17,-.122],[.034,.036,.044],10,c,m);k.ball([0,.156,-.162],[.021,.02,.022],8,c,m);for(const x of [-1,1]){k.tube(bend([[x*.018,.20,-.115],[x*.045,.225,-.115],[x*.03,.25,-.12]],4),[.009,.008,.007,.005,.002],5,c,m);k.ball([x*.043,.175,-.108],[.018,.009,.012],6,c,m);k.tube([[x*.055,.06,-.05],[x*.06,.034,-.12],[x*.035,.03,-.15]],[.024,.018,.014],6,c,m);k.tube([[x*.062,.055,.08],[x*.08,.035,.03]],[.034,.02],6,c,m)}for(let i=0;i<9;i++){const q=(i/8-.5)*2.6;k.ball([sin(q)*.048,.125-.018*cos(q),-.075-.035*cos(q)],.008,5,t,m)}},{scale:s})
}
// 金具を打った小箱。
export function jewelBox(k,a,y,d,yaw,s=1){
  const c=0x4c2418,b=brass;k.at(a,y,d,yaw,()=>{k.box(-.09,.09,.012,.085,-.06,.06,c,M.wood);k.plate([[-.09,.088],[.09,.088],[.074,.125],[-.074,.125]],-.06,.06,c,M.wood);for(const x of [-.086,.074])k.box(x,x+.012,.01,.09,-.063,.063,b,M.gild);k.box(-.018,.018,.055,.10,-.066,-.058,b,M.gild);k.tube(bend([[-.03,.125,0],[0,.16,0],[.03,.125,0]],5),.005,5,b,M.gild);for(const x of [-.08,.08])for(const z of [-.05,.05])k.ball([x,.008,z],.009,5,b,M.gild)},{scale:s})
}
// 案内の立て札。白い伸縮柱の横棒に、紙を金具で二枚留める。
export function guideStand(k,s,a,d,yaw){
  k.at(a,0,d,yaw,()=>{const c=0xeeeeea;k.lathe(0,0,0,[[.17,0],[.17,.02],[.03,.035]],20,c,M.flat);k.rod([0,.03,0],[0,1.14,0],.017,c,M.flat,9);k.lathe(0,1.12,0,[[.024,0],[.026,.05],[.018,.07]],10,c,M.flat);k.rod([0,1.18,0],[0,1.62,0],.013,c,M.flat,9);k.rod([-.40,1.585,0],[.40,1.585,0],.009,c,M.flat,7)
    for(const [x,name] of [[-.23,'guideShop'],[.23,'guideFood']]){k.box(x-.152,x+.152,1.125,1.565,-.004,.002,0xf4f3ee,M.flat,{under:1});k.sheet(name,x,1.345,-.006,.297,.42);for(const e of [-.10,.10]){k.box(x+e-.014,x+e+.014,1.545,1.585,-.014,.01,0x232323);k.tube(bend([[x+e-.010,1.585,0],[x+e,1.635,0],[x+e+.010,1.585,0]],4),.0015,3,0x3a3a3a,M.metal)}}})
  shadow(s,a,d,.24)
}
export const palette={wood,dark,brass,silver,steel,black,cream,leafy}
export {bend}
