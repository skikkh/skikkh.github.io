// 西ゲートの東棟1（W56、建築物44-10）の近景。案内所、公式MAPの窓、迷子／ベビーセンター、応急手当所と、前の広場の傘・長椅子・テント。
// 公式VR West-01・08・09（開場前の無人時）を、点群実測の方立から解いて寸法にした（平均0.1〜0.2°）。
// 室内は窓越しに見える範囲だけで、奥行は推定。判読できない文は行の位置だけを示す。
import {serviceKit,frame,line} from './service-kit.js'
import {rows} from './service-marks.js'
import {westFront} from './family-centres.js'
const TAU=2*Math.PI,{cos,sin,PI}=Math
// 枠の原点は正面の窓の面。u は family-centres.js と同じで、右の翼の外壁は z=-9.08。
export const place=[-504.5403,-226.1921,.831954,.554844]
// 長椅子の中心 u,z と長手の向き。壁沿い8台と、傘のまわり11台。
export const benches=[
  [-16,.62,0],[-13.4,.62,0],[-10.55,.62,0],[-8.7,.62,0],[-5.6,.62,0],[-3.3,.7,0],[-1.45,.6,0],[.8,.6,0],
  [-11.3,6.5,0],[-11,4.95,0],[-13.4,4.4,1.5],[-9.55,5.3,1.6],[-8.2,6.6,-.05],
  [-6.55,5.2,1.55],[-5.35,3.3,0],[-3.15,4.8,1.6],[-1.5,4.3,1.65],[-.6,6,-.05],[.95,4.9,1.5]
]
// 傘の台座の中心 u,z と一辺。閉じた傘、開いた傘2基、四連の傘。
export const stands=[[-11.6,4,1.16,0],[-5.6,4.3,1.16,0],[.04,4.2,1.16,0],[16.3,-3.3,1.2,.15]]
export const tent=[9.2,12.2,-6.35,-.5]
const pane=(l,w)=>Array.from({length:l.length-1},(_,i)=>[l[i]+w,l[i+1]-w])
const bays=[
  [-27.72,-26.5,-25.27,-24.07,-22.88,-21.68,-20.5],
  [-18.45,-17.71,-16.83,-15.94,-15.02,-14.12,-13.24,-12.35,-11.56],
  [-7.66,-6.84,-5.93,-5.06,-4.16,-3.3,-2.39,-1.47,-.69],
  [1.28,2.55,3.66,4.78,5.99,7.04,8.26]
]
const sash=0xb8b1a9,W=-9.08
// 厚い木の板3枚を黒い脚に載せた長椅子。壁沿いは太い脚、広場側は細い枠の脚。
export function plank(k,[u,z,a],thick,tall=.452){
  const e=tall/.452;
  const at=(i,j)=>[u+cos(a)*i-sin(a)*j,z+sin(a)*i+cos(a)*j],bar=(i,j,p,q,y,t,hex)=>k.turned(...at(i,j),p,q,y*e,t*e,a,hex),iron=0x2c2b2e,g=thick?.1:.035
  for(let j=-1;j<=1;j++)bar(0,j*.152,1.8,.146,.385,.452,[0xc4a084,0xcba88c,0xbf9a7d][j+1])
  for(const i of [-1,1]){const x=i*(thick?.66:.74);for(const j of [-1,1])bar(x,j*.19,g,.04,.03,.385,iron);bar(x,0,g,.42,0,.035,iron);bar(x,0,g,.42,.35,.385,iron)}
}
function prints(b){
  const C={},white='#d5e3e0',ink='#171b1c',paper='#dfe3e6'
  const sheet=(w,h,draw)=>b.cell(w,h,(c)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);draw(c,w,h)})
  // 窓に1枚ずつ貼った手作りの見出し。
  const big=(w,h,t,hex,s)=>b.cell(w,h,c=>{c.fillStyle='#dadde0';c.fillRect(0,0,w,h);line(c,t,w/2,h*.53,s,hex,{weight:400,width:w*.94})},.8)
  C.ver=big(540,200,'Ver 2','#6d6064',170);C.a=big(432,280,'公式','#a3384c',190);C.b=big(590,265,'MAP','#8f3a52',240);C.c=big(462,280,'販売','#a3384c',200);C.d=big(570,218,'200円','#6f858f',185)
  // 白い印。上の丸に絵、下に小さな丸3つ、右に縦書きの名称、左は判読できない細い列。
  const mark=(name,draw)=>b.cell(360,1370,c=>{
    const disc=(x,y,r)=>{c.fillStyle=white;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle=c.strokeStyle=ink}
    disc(180,178,172);draw(c)
    for(const [x,y]of [[92,452],[268,452],[268,636]]){disc(x,y,84);c.beginPath();c.ellipse(x,y,34,42,0,0,TAU);c.fill()}
    const n=[...name],p=580/n.length
    n.forEach((t,i)=>{const y=750+p*(i+.5);if('ー／'.includes(t)){c.save();c.translate(268,y);c.rotate(PI/2);line(c,t,0,0,Math.min(82,p*1.08),white,{weight:600});c.restore()}else line(c,t,268,y,Math.min(82,p*1.08),white,{weight:600})})
    c.save();c.translate(170,752);c.rotate(PI/2);rows(c,0,0,560,1,1,{t:20,color:white});c.restore()
  },.5)
  C.info=mark('サービス施設',c=>{c.beginPath();c.arc(180,96,27,0,TAU);c.fill();c.fillRect(142,144,64,22);c.fillRect(158,144,48,122);c.fillRect(134,258,94,22)})
  C.child=mark('迷子／ベビーセンター',c=>{
    c.beginPath();c.arc(180,104,30,0,TAU);c.fill();c.lineCap='round';c.lineWidth=26;c.beginPath();c.moveTo(166,158);c.lineTo(112,214);c.moveTo(194,158);c.lineTo(248,214);c.stroke()
    c.beginPath();c.moveTo(150,142);c.lineTo(210,142);c.lineTo(244,268);c.lineTo(116,268);c.closePath();c.fill();c.fillRect(148,262,24,44);c.fillRect(188,262,24,44)
  })
  C.close=b.cell(430,316,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);c.fillStyle='#3c4c55';c.fillRect(20,34,w-40,78);rows(c,54,64,320,1,1,{t:18,color:'#b8c6cc'});line(c,'CLOSE',w/2,180,104,'#4f6877',{weight:700,font:'Arial,sans-serif',width:370});rows(c,60,262,310,1,1,{t:9})})
  C.badge=sheet(445,298,(c,w)=>{c.fillStyle='#5b6266';c.fillRect(205,52,42,62);c.fillRect(190,70,76,18);rows(c,70,168,300,1,1,{t:10});rows(c,96,214,250,1,1,{t:7})})
  C.torn=sheet(445,300,(c,w,h)=>{c.fillStyle='#b7ccd2';c.fillRect(0,0,w,h*.42);rows(c,60,92,290,2,30,{t:9,color:'#6b7e88'});rows(c,60,184,320,3,28,{t:6})})
  C.icons=sheet(317,214,(c)=>{c.fillStyle='#4a4f52';for(const [x,y]of [[92,48],[186,48],[92,130],[186,130]]){c.fillRect(x,y,46,46);c.fillStyle=paper;c.fillRect(x+16,y+14,14,18);c.fillStyle='#4a4f52'}})
  C.ban=sheet(218,426,(c)=>{c.strokeStyle='#b93945';c.lineWidth=18;c.beginPath();c.moveTo(48,48);c.lineTo(170,196);c.moveTo(170,48);c.lineTo(48,196);c.stroke();c.fillStyle='#777d82';c.fillRect(80,80,58,90);rows(c,30,250,160,2,24,{t:8,color:'#b96a72'});rows(c,30,326,160,3,24,{t:5})})
  C.long=b.cell(464,920,(c,w,h)=>{for(const [y,t]of [[0,290],[300,300],[610,310]]){c.fillStyle='#d9e8ea';c.fillRect(0,y,w,t);rows(c,46,y+40,w-92,5,t/6.6,{t:7,color:'#8fa0a6'})}},.6)
  C.stack=b.cell(484,850,(c,w)=>{for(const [x,y,s,t]of [[0,0,484,300],[0,312,433,238],[0,614,434,236]]){c.fillStyle='#d9e8ea';c.fillRect(x,y,s,t);rows(c,40,y+38,s-80,Math.round(t/60),46,{t:7,color:'#8fa0a6'})}},.6)
  C.sheets=b.cell(970,960,(c)=>{for(const [x,y,s,t]of [[472,0,462,350],[30,376,356,272],[470,350,494,330],[0,626,490,332],[500,668,356,250]]){c.fillStyle='#c9d2d3';c.fillRect(x,y,s,t);c.strokeStyle='#8c9799';c.lineWidth=3;c.strokeRect(x+2,y+2,s-4,t-4);rows(c,x+34,y+34,s-68,Math.round(t/44),36,{t:6,color:'#8b9698'})}},.6)
  C.strip=b.cell(314,920,(c,w,h)=>{c.fillStyle='#ccd6d8';c.fillRect(0,0,w,h);c.save();c.translate(214,60);c.rotate(PI/2);rows(c,0,0,800,1,1,{t:44,color:'#6d8791'});c.restore()},.5)
  // 外壁の黒い盤。白い細字は判読できない。
  C.plate=b.cell(808,496,(c,w,h)=>{c.fillStyle='#111318';c.fillRect(0,0,w,h);rows(c,44,60,150,1,1,{t:14,color:'#b9bec6'});for(const y of [196,336])rows(c,56,y,420,1,1,{t:6,color:'#6a6f7a'});rows(c,56,424,460,1,1,{t:8,color:'#7a7f8a'});c.fillStyle='#8a8f98';c.fillRect(606,96,44,30);c.fillRect(500,234,60,18);c.fillRect(620,212,70,20)})
  // 応急手当所の印。黒地に白い枠と、丸の中の十字。名称の行は判読できない。
  C.aid=b.cell(404,278,(c,w,h)=>{c.fillStyle='#15171c';c.fillRect(0,0,w,h);c.fillStyle='#e7e9ec';c.fillRect(62,18,280,178);c.fillStyle='#1b2a38';c.beginPath();c.arc(202,107,74,0,TAU);c.fill();c.fillStyle='#e7e9ec';c.fillRect(186,60,32,94);c.fillRect(155,91,94,32);rows(c,60,226,286,1,1,{t:22,color:'#e7e9ec'})})
  C.rules=sheet(426,292,(c)=>{rows(c,110,48,210,1,1,{t:9});c.fillStyle='#3b3c3e';for(const x of [92,208,330]){c.beginPath();c.arc(x,158,32,0,TAU);c.fill();c.fillRect(x-20,172,40,40)}rows(c,60,248,310,1,1,{t:6})})
  C.memo=sheet(520,372,(c,w,h)=>{rows(c,70,322,190,1,1,{t:8})})
  return C
}
// 窓越しの室。奥と左右の壁、床、天井。
function room(b,l,r,depth,hex,day,night){
  const {room:q,on}=b
  on(day,night);q.panel(l,r,.02,2.66,-depth,hex,[.6,.6,1,1]);q.side(l,.02,2.66,-depth,-.12,hex,[.6,.6,1,1]);q.side(r,.02,2.66,-depth,-.12,hex,[.6,.6,1,1])
  q.slab(l,r,.02,-depth,-.12,0x6f7072);q.slab(l,r,2.66,-depth,-.12,0x8d8d8c)
}
// 膜1枚。中央が高く、角と辺の中ほどへ下がる。表と裏で色を分ける。
function sail(b,u,z,a,half,top,corner,mid,cap=.16){
  const {skin:s,P}=b,at=(x,y,h)=>P(u+cos(a)*x-sin(a)*y,h,z+sin(a)*x+cos(a)*y),n=8,ring=[]
  for(let i=0;i<n;i++){const x=Math.round(cos(i*PI/4)),y=Math.round(sin(i*PI/4));ring.push([x,y,i%2?corner:mid])}
  for(let i=0;i<n;i++){
    const [x,y,h]=ring[i],[p,q,k]=ring[(i+1)%n],c=cap/half
    // 骨と骨の間はわずかにたるむ。
    const bend=(x+p)/2*.5*half,by=(y+q)/2*.5*half,m=(top+(h+k)/2)/2-.035
    for(const [d,hex]of [[0,0xe9ebee],[-.014,0xc9c4c0]]){
      const A=at(x*c*half,y*c*half,top+d),B=at(p*c*half,q*c*half,top+d),D=at(x*half,y*half,h+d),E=at(p*half,q*half,k+d),M=at(bend,by,m+d)
      const t=(e,f)=>d?s.quad(f,e,M,M,hex):s.quad(e,f,M,M,hex)
      t(B,A);t(A,D);t(D,E);t(E,B)
    }
  }
  s.quad(at(-cap,cap,top+.05),at(cap,cap,top+.05),at(cap,-cap,top+.05),at(-cap,-cap,top+.05),0xf0f1f3)
  for(let i=0;i<n;i++){const [x,y]=ring[i],[p,q]=ring[(i+1)%n];s.quad(at(x*cap,y*cap,top),at(p*cap,q*cap,top),at(p*cap,q*cap,top+.05),at(x*cap,y*cap,top+.05),0xdcdde0)}
  return {at,ring}
}
function ribs(b,u,z,hub,tip,{at,ring},half,top,r=.016){
  const {skin:s}=b,L=(x,y,h)=>{const a=at(x,y,h),d=[a[0]-b.O[0],a[2]-b.O[1]];return [d[0]*b.R[0]+d[1]*b.R[1],h,d[0]*b.F[0]+d[1]*b.F[1]]}
  for(const [x,y,h]of ring){
    const e=(k,d=.05)=>L(x*half*k,y*half*k,top+(h-top)*k-d)
    s.tube([L(x*.1,y*.1,top-.05),e(.985,.035)],r,0x202025,5);s.tube([L(x*.06,y*.06,hub),e(tip)],r*.8,0x202025,5)
  }
}
function base(b,[u,z,w,a]){
  const {skin:s}=b,h=w/4
  for(const i of [-1,1])for(const j of [-1,1])s.turned(u+cos(a)*i*h-sin(a)*j*h,z+sin(a)*i*h+cos(a)*j*h,w/2-.02,w/2-.02,.03,.35,a,0x232327)
  s.turned(u,z,w-.1,w-.1,.35,.362,a,0x2b2b30);s.turned(u,z+w/2+.004,.12,.012,.12,.2,a,0xb9bbc0)
}
function canopies(b){
  const {skin:s}=b,[shut,left,right,four]=stands,post=0x1d1d22
  for(const k of stands)base(b,k)
  // 閉じた傘。絞った布のひだと、紐で留めた裾。
  {
    const [u,z]=shut;s.tube([[u,.3,z],[u,3.9,z]],.055,post,10)
    const n=14,ring=(y,r,f)=>Array.from({length:n},(_,i)=>{const t=i*TAU/n,q=r*(1+(i%2?f:-f));return [u+q*cos(t),y+(y<1.6?.13*sin(i*2.3):0),z+q*sin(t)]})
    const levels=[[1.32,.24,.3],[1.62,.17,.2],[2.1,.33,.16],[2.3,.32,.14],[3.2,.24,.12],[3.86,.11,.05],[3.95,.02,0]].map(v=>ring(...v))
    for(let j=1;j<levels.length;j++)for(let i=0;i<n;i++){const e=(i+1)%n,P=q=>b.P(...q);s.quad(P(levels[j-1][e]),P(levels[j-1][i]),P(levels[j][i]),P(levels[j][e]),i%2?0xe2ddda:0xcfc8c4)}
    s.lathe(u,z,[[.05,3.92],[.06,4.0],[.001,4.06]],0xc9c6c4,8)
  }
  // 開いた傘2基。左右の角の高さの見え方から、向きと一辺を求めた。
  for(const [k,a]of [[left,.105],[right,-.244]]){
    const [u,z]=k,f=sail(b,u,z,a,2.33,3.14,2.56,2.68);s.tube([[u,.3,z],[u,3.08,z]],.055,post,12);ribs(b,u,z,2.16,.52,f,2.33,3.12);s.lathe(u,z,[[.055,2.05],[.1,2.08],[.1,2.2],[.055,2.23]],post,10)
    s.box(u-.02,u+.02,.72,.98,z+.055,z+.062,0xc6c9ce)
  }
  // 四連の傘。中央の太い柱から4本の腕が斜めに上がり、小さな膜を1枚ずつ支える。
  {
    const [u,z,,a]=four,at=(x,y)=>[u+cos(a)*x-sin(a)*y,z+sin(a)*x+cos(a)*y];s.tube([[u,.3,z],[u,2.44,z]],.07,post,12);s.lathe(u,z,[[.07,2.02],[.12,2.06],[.12,2.42],[.03,2.46]],post,12)
    for(const i of [-1,1])for(const j of [-1,1]){
      const [p,q]=at(1.53*i,1.53*j),[v,w]=at(.62*i,.62*j),[g,h]=at(1.15*i,1.15*j)
      s.tube([[u,2.36,z],[v,2.38,w],[g,2.3,h],[p,2.36,q]],.036,post,6);s.tube([[p,2.3,q],[p,2.92,q]],.024,post,6)
      const f=sail(b,p,q,a,1.5,2.9,2.3,2.38,.12);ribs(b,p,q,2.4,.5,f,1.5,2.88,.011)
    }
  }
}
function marquee(b){
  const {skin:s,P}=b,[l,r,k,f]=tent,white=0xe4e5e9,top=2.02,peak=3.06,m=(l+r)/2,d=1.45
  const q=(...p)=>s.quad(...p.map(v=>P(...v)),0xe9eaee)
  q([l,top,f],[r,top,f],[m,peak,f-d],[m,peak,f-d]);q([r,top,k],[l,top,k],[m,peak,k+d],[m,peak,k+d]);q([r,top,f],[r,top,k],[m,peak,k+d],[m,peak,f-d]);q([l,top,k],[l,top,f],[m,peak,f-d],[m,peak,k+d])
  s.panel(l,r,top-.25,top,f+.012,white);s.side(l-.012,top-.25,top,k,f,white);s.side(r+.012,top-.25,top,k,f,white);s.panel(l,r,top-.25,top,k-.012,white)
  // 幕。留め具の間で上端がたるみ、裾にひだが寄る。
  const curtain=(a,c,seed)=>{
    const len=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.round(len*6),ux=(c[0]-a[0])/len,uz=(c[1]-a[1])/len
    const pt=(i,j)=>{const t=i/n*len,h=j/3,sag=.075*Math.abs(sin(t/1.45*PI)),y=.03+(1.76-sag-.03)*h,w=(.02+.05*(1-h))*sin(t*7.3+seed)+(.045*(1-h))*sin(t*2.6+seed*2);return [a[0]+ux*t-uz*w,y,a[1]+uz*t+ux*w]}
    for(let i=0;i<n;i++)for(let j=0;j<3;j++)s.quad(P(...pt(i,j)),P(...pt(i+1,j)),P(...pt(i+1,j+1)),P(...pt(i,j+1)),0xe4e5e9)
  }
  curtain([l,f],[r,f],.4);curtain([r,f],[r,k+.35],1.7);curtain([l,k],[l,f],3.1)
  for(const [u,z]of [[l,f],[r,f],[r,k],[l,k],[r,(f+k)/2-.05]]){s.tube([[u,.02,z],[u,top-.05,z]],.022,0xa9acb2,6)}
  for(const [u,z]of [[r+.14,f+.02],[r+.16,k+.05]]){s.box(u-.13,u+.13,.02,.2,z-.12,z+.12,0x55605a);s.box(u-.1,u+.1,.2,.24,z-.02,z+.02,0x3a4340)}
  // 奥の角に置かれた青と白の柱形標示。
  s.box(r-.05,r+.32,.0,.04,k+.42,k+.79,0x1567a8);for(const [p,h,t,w,hex]of [[.13,.04,.1,.24,0x1f78bd],[.1,.24,.075,.4,0xdfe6ea],[.075,.4,.05,.56,0x1f78bd],[.05,.56,.03,.68,0xdfe6ea]])s.lathe(r+.135,k+.6,[[p,h],[t,w]],hex,14)
}
export function familyWest(meshes,light,mobile){
  const b=serviceKit(meshes,light,'西ゲート 東棟1',frame(...place),{kind:5,size:1600,mobile}),{skin:s,room:q,glass,print,on}=b,C=prints(b),inside={outside:false}
  bays.forEach((m,k)=>{
    const door=k===0||k===3,n=m.length-1
    pane(m,.023).forEach(([l,r],i)=>{
      const leaf=door&&(i===2||i===3)
      // 欄間の内枠。両端だけ太い区画と、すべて太い区画がある。
      if(!door||i===0||i===n-1){
        for(const [a,c]of [[l,l+.055],[r-.055,r]])s.box(a,c,2.155,2.67,-.05,.012,sash);s.box(l+.055,r-.055,2.155,2.21,-.05,.012,sash);s.box(l+.055,r-.055,2.615,2.67,-.05,.012,sash)
        glass(l+.055,r-.055,2.21,2.615,-.03,{mirror:.8,film:.1,tint:0x33383b})
      }else glass(l,r,2.153,2.672,-.03,{mirror:.8,film:.1,tint:0x33383b})
      if(leaf){
        s.box(l,l+.075,.02,2.02,-.045,.02,sash);s.box(r-.075,r,.02,2.02,-.045,.02,sash);s.box(l+.075,r-.075,1.95,2.02,-.045,.02,sash);s.box(l+.075,r-.075,.02,.35,-.045,.02,sash)
        glass(l+.075,r-.075,.35,1.95,-.02,{mirror:.62,film:.12,tint:0x2a2f31})
      }else glass(l,r,.05,2.025,-.03,{mirror:.62,film:k===1?.2:.12,tint:k===1?0x17191b:0x2a2f31})
    })
  })
  // 扉の取っ手と、自動扉の両脇にある低い柵。
  for(const d of [-1,1])s.box(4.78+d*.055-.012,4.78+d*.055+.012,.9,1.32,.02,.07,0xc2bcb2)
  for(const [l,r]of [[-26.42,-25.35],[-22.8,-21.75]])s.box(l,r,.86,.885,.05,.075,0x9b9da0);for(const u of [-26.42,-25.35,-22.8,-21.75])s.box(u-.012,u+.012,.02,.89,.05,.075,0x9b9da0)
  // 案内所。左の壁は外が見える窓で、正面から斜めに見ると明るい。
  room(b,-27.92,-19.7,7,0x55585b,.42,.85)
  on(1.02,.07,2);for(const [y,h,hex]of [[.32,.95,0x8f979b],[.95,2.0,0xb9c3c7],[2.14,2.58,0xd5dfe4]])q.side(-27.9,y,h,-6.6,-1.6,hex)
  on(.5,.6);for(let i=0;i<6;i++)q.box(-27.89,-27.82,.1,2.62,-6.6+i*1,-6.54+i*1,0x66625d);q.box(-27.89,-27.82,2.0,2.14,-6.6,-1.6,0x66625d)
  on(.55,.8);q.box(-26.6,-21.2,.02,1.02,-6.2,-5.6,0x3c3f43);q.box(-26.7,-21.1,1.02,1.06,-6.25,-5.5,0x8d8f90);q.panel(-27.7,-26.95,.28,.86,-.1,0x8e1730)
  on(1.5,1.7,2);for(const [u,z]of [[-26,-2.2],[-24,-2.2],[-22,-2.2],[-26,-4.6],[-24,-4.6],[-22,-4.6]])q.box(u-.07,u+.07,2.64,2.655,z-.07,z+.07,0xfff1d6)
  // 中央の2室。
  room(b,-18.7,-11.4,6,0x2c2d31,.34,.8);room(b,-7.9,-.5,6,0x34363a,.36,.8);on(1.6,1.7,2);q.box(-14.9,-13.7,2.6,2.63,-3.2,-3.05,0xffe9c4);q.box(-4.8,-3.6,2.6,2.63,-3.2,-3.05,0xffe9c4)
  on(.55,.8);q.box(-12.35,-11.8,.42,.47,-1.3,-.75,0x5d4136);q.box(-12.35,-11.8,.47,.95,-1.34,-1.28,0x5d4136);for(const u of [-12.32,-11.86])q.box(u,u+.04,.02,.42,-1.3,-.76,0x33261f)
  for(const [l,r]of [[-4.95,-3.75],[-2.95,-1.75]]){q.box(l,r,.68,.72,-1.5,-.8,0xc3cdca);for(const u of [l+.05,r-.09])q.box(u,u+.04,.02,.68,-1.45,-.85,0x55595b)}
  // 迷子／ベビーセンター。腰高の青灰色の衝立と奥の灯。
  room(b,1.1,8.45,8,0x3a3f42,.36,.85);on(.62,.85);q.box(1.95,3.12,.05,1.12,-1.35,-1.28,0x59676e);q.box(3.17,3.95,.05,1.12,-1.35,-1.28,0x59676e);q.box(5.2,6.9,.02,.72,-5.4,-4.7,0x3b3532);on(1.7,1.7,2);q.box(7.1,7.55,2.04,2.09,-7.95,-7.88,0xffe2b8)
  // 掲示。公式MAPの見出しはガラスの内側から貼る。
  on(.9,.8);print(C.ver,[-6.8,-6.03,1.79,2.02,-.045],inside);for(const [c,l,r,y]of [['a',-5.86,-5.24,1.63],['b',-5.04,-4.2,1.64],['c',-4.08,-3.415,1.63],['d',-3.27,-2.455,1.715]])print(C[c],[l,r,y,2.02,-.045],inside)
  print(C.badge,[1.493,1.938,1.575,1.872,-.045],inside);print(C.torn,[2.003,2.448,1.574,1.878,-.045],inside);print(C.icons,[2.066,2.383,1.26,1.473,-.045],inside)
  const tilt=(c,l,r,y,h,z,d)=>print(c,[b.P(l,y-d,z),b.P(r,y+d,z),b.P(r-.02,h+d,z),b.P(l-.02,h-d,z)],inside)
  tilt(C.close,3.148,3.577,1.285,1.6,-.045,.012);tilt(C.close,-22.737,-22.257,1.23,1.57,-.045,-.014)
  print(C.ban,[6.319,6.537,1.54,1.966,-.045],inside);print(C.torn,[6.54,6.955,1.59,1.865,-.044],inside)
  print(C.stack,[-17.62,-17.127,1.21,2.02,-.045],inside);print(C.long,[-16.657,-16.193,1.135,2.02,-.045],inside);print(C.long,[-12.24,-11.768,1.104,2.02,-.045],inside)
  print(C.sheets,[-26.33,-25.36,1.077,2.01,-.045],inside);print(C.strip,[-27.69,-27.43,.869,1.792,-.045],inside)
  on(1,.92);print(C.child,[7.587,7.927,.65,1.945,-.024]);print(C.info,[-21.275,-20.935,.65,1.945,-.024])
  // 外壁の盤、縦の灯、読取り器、床ぎわの見切り。
  on(.9,.55);print(C.plate,[-20.389,-19.581,1.098,1.594,.045]);s.box(-20.394,-19.576,1.093,1.599,0,.043,0x111318);s.box(-18.74,-18.64,1.145,1.232,0,.03,0xb9bcc2)
  on(1.02,1.55,2);for(const u of [-19.41,.283]){q.box(u-.07,u+.07,1.82,2.42,.03,.1,0xf2f5f7);s.box(u-.04,u+.04,1.84,2.4,0,.03,0x8b8e93)}
  s.box(-28.04,-27.76,.0,.12,0,.02,0x2b2c2f);for(const [l,r]of [[-20.46,-18.49],[-11.52,-7.7],[-.65,1.24],[8.3,8.68]])s.box(l,r,.0,.12,0,.02,0x2b2c2f)
  for(const u of [-18.98,-9.6,.62])s.tube([[u,2.76,.05],[u,.12,.05]],.035,0x35363a,8)
  // 応急手当所の扉。上は黒い幕、下はすりガラスで、内側の灯がにじむ。
  const D=W-.012;on(.78,1.05);q.panel(19.43,20.42,.29,1.75,D-.012,0xaab5ac,[1.08,1.08,.8,.8]);on(.3,.3);q.panel(19.43,20.42,1.75,1.995,D-.012,0x0b0c0e)
  on(.9,.85);q.panel(19.43,19.7,1.25,1.4,D-.006,0xd9dcde);glass(19.43,20.42,.29,1.995,D+.004,{mirror:.4,film:.02})
  print(C.aid,[19.71,20.112,1.316,1.592,D+.012]);print(C.rules,[19.705,20.131,.941,1.233,D+.012])
  s.box(19.34,19.365,.85,1.32,W+.01,W+.05,0xc2bcb2);s.box(19.24,21.62,2.26,2.285,W-.02,W+.03,0x8d887f);s.box(20.6,21.53,.02,.06,W-.02,W+.012,0xa7a3a3)
  s.box(18.804,18.967,1.139,1.266,W,W+.035,0xd9dadd);s.box(18.85,18.92,1.18,1.225,W+.035,W+.04,0x25272b);for(const u of [11.55,12.26])s.box(u-.05,u+.05,.43,.53,W,W+.05,0xc3c5ca)
  on(1.0,1.6,2);q.box(19.566,20.182,2.567,2.679,W+.02,W+.1,0xf4f6f7);s.box(9,19.24,.0,.1,W,W+.02,0x26272a);s.box(21.62,28.44,.0,.1,W,W+.02,0x26272a)
  // 棟の右の側面に貼られた白い紙。
  on(.9,.5);print(C.memo,[b.P(8.685,1.311,-.08),b.P(8.685,1.311,-.6),b.P(8.685,1.674,-.6),b.P(8.685,1.674,-.08)])
  benches.forEach((v,i)=>plank(s,v,i<8))
  canopies(b);marquee(b)
  // 左の側面の窓。外からは映り込みが強い。
  const [ox,,oz]=b.P(-28.075,0,0);b.aim(frame(ox,oz,-place[3],place[2]))
  for(let i=0;i<4;i++){const l=-6.577+i*1.25;glass(l,l+1.2,.05,2.025,-.01,{mirror:1.1,film:.2,tint:0x5b6266});glass(l,l+1.2,2.153,2.672,-.01,{mirror:1.1,film:.2,tint:0x5b6266})}
  b.done()
  const far=westFront.far,own=meshes[meshes.length-1]
  if(far){far.visible=false;own.geometry.addEventListener('dispose',()=>{far.visible=true})}
}
