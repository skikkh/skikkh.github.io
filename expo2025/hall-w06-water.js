// ドームAの水の展示。箱に並ぶ鹿おどし7台、撥水の傾斜板、池、源の皿、S字の川、流れ板、海の円盤を高低順に組む。
// 位置と高さは2025年4月9日の写真6枚と竣工写真を同時に解いた値。手前の皿で約0.05m、奥の皿で0.1〜0.2mの幅がある。
import {baseA,A,glassA,levelA,polar,place} from './hall-w06-plan.js'
import {batch,finish,smoothRing,ribbon} from './hall-w06-kit.js'
const rad=Math.PI/180,enamel=[.875,.885,.885],under=[.60,.63,.64],leg=[.80,.82,.82],bracket=[.82,.83,.825],bolt=[.13,.115,.10]
const slope=24.2,dir=[Math.cos(slope*rad),Math.sin(slope*rad)],across=[-dir[1],dir[0]]
// 板は s=高い端からの距離、t=中心線からの横。箱は s<0 の側に続く。
export const board={high:[.733,2.461],top:2.128,low:1.88,length:3.05,half:1.035,box:{h:2.115,depth:.474,half:1.02,shift:-.067}}
const onBoard=(s,t)=>[board.high[0]-dir[0]*s+across[0]*t,board.high[1]-dir[1]*s+across[1]*t]
const boardHeight=s=>board.top+(board.low-board.top)*s/board.length
// 鹿おどし7台の横位置と、硝子管の軸
const spouts=Array.from({length:7},(_,i)=>(i-3)*.263)
const pivot={s:-.135,h:.062}
const plates={
  lake0:{h:1.82,ring:[[-1.39,-.02],[-1.22,.02],[-1.15,.16],[-1.34,.70],[-1.72,1.50],[-2.02,2.02],[-2.20,2.20],[-2.42,2.24],[-2.60,2.05],[-2.72,1.62],[-2.81,1.31],[-2.89,1.07],[-2.89,.90],[-2.80,.72],[-2.49,.57],[-2.03,.44],[-1.78,.31],[-1.53,.07]]},
  lake1:{h:1.745,ring:[[-2.84,.37],[-2.73,.41],[-2.65,.51],[-2.55,.66],[-2.50,.95],[-2.63,1.17],[-2.79,1.31],[-2.96,1.28],[-3.09,1.23],[-3.21,1.12],[-3.27,.99],[-3.29,.85],[-3.24,.67],[-3.09,.54],[-2.94,.42]]},
  source:{h:1.64,ring:[[-1.57,-.88],[-1.66,-.64],[-1.86,-.5],[-2.12,-.47],[-2.34,-.35],[-2.57,-.07],[-2.67,.2],[-2.72,.43],[-2.87,.58],[-3.06,.55],[-3.17,.29],[-3.15,-.13],[-3.03,-.49],[-2.84,-.82],[-2.6,-1.07],[-2.33,-1.24],[-2.08,-1.32],[-1.83,-1.3],[-1.65,-1.13]]},
  river:{h:1.499,grade:[-.009,0],ring:[[1.70,-1.72],[1.75,-1.56],[1.70,-1.38],[1.60,-1.15],[1.42,-.94],[1.20,-.83],[1.04,-.86],[.97,-1.0],[.82,-.93],[.62,-.83],[.42,-.87],[.27,-1.06],[.2,-1.32],[.14,-1.54],[.03,-1.76],[-.11,-1.86],[-.21,-1.82],[-.26,-1.68],[-.21,-1.5],[-.06,-1.18],[.06,-.86],[.12,-.61],[.07,-.38],[-.1,-.21],[-.35,-.1],[-.68,-.1],[-.87,-.23],[-1.02,-.46],[-1.19,-.59],[-1.42,-.6],[-1.66,-.52],[-1.92,-.56],[-2.04,-.74],[-1.96,-.96],[-1.78,-1.1],[-1.56,-1.18],[-1.33,-1.2],[-1.1,-1.14],[-.98,-.98],[-.88,-.77],[-.7,-.64],[-.5,-.64],[-.34,-.79],[-.3,-.95],[-.33,-1.17],[-.44,-1.4],[-.56,-1.64],[-.63,-1.84],[-.62,-2],[-.55,-2.18],[-.42,-2.29],[-.26,-2.33],[-.07,-2.3],[.08,-2.2],[.22,-2.02],[.33,-1.8],[.43,-1.52],[.54,-1.37],[.64,-1.33],[.77,-1.4],[.88,-1.57],[.99,-1.79],[1.14,-1.91],[1.35,-1.92],[1.56,-1.86]]},
  small:{h:1.655,round:[-3.35,.78,.315]},
  round:{h:1.173,round:[-1.385,-2.495,.805]},
  sea:{h:.87,round:[1.78,.28,1.28]},
  front:{h:1.046,ring:[[.87,-3.19],[.9,-3.07],[.88,-2.94],[.84,-2.81],[.75,-2.71],[.61,-2.63],[.42,-2.58],[.28,-2.59],[.1,-2.63],[-.08,-2.67],[-.26,-2.65],[-.43,-2.61],[-.62,-2.57],[-.82,-2.60],[-.95,-2.76],[-.94,-2.98],[-.82,-3.17],[-.65,-3.32],[-.44,-3.46],[-.25,-3.57],[-.08,-3.63],[.08,-3.67],[.24,-3.68],[.38,-3.66],[.53,-3.59],[.66,-3.5],[.78,-3.36]]},
  crescent:{h:.959,grade:[-.012,-.025],ring:[[2.39,-1.05],[2.08,-1.01],[1.86,-1.09],[1.78,-1.24],[1.85,-1.38],[2.03,-1.44],[2.22,-1.54],[2.34,-1.76],[2.4,-2.01],[2.38,-2.21],[2.31,-2.42],[2.21,-2.54],[2.06,-2.64],[1.86,-2.67],[1.63,-2.66],[1.42,-2.61],[1.21,-2.57],[1.02,-2.57],[.84,-2.62],[.68,-2.74],[.61,-2.95],[.66,-3.17],[.78,-3.32],[1,-3.45],[1.17,-3.48],[1.37,-3.48],[1.61,-3.42],[1.83,-3.32],[2.07,-3.18],[2.26,-3.02],[2.41,-2.85],[2.52,-2.71],[2.61,-2.55],[2.69,-2.34],[2.72,-2.1],[2.71,-1.85],[2.67,-1.52],[2.58,-1.24]]}
}
// 流れ板 [X,Y,幅,高さ]。川の舌の下から円盤の縁へ下る。
const chute=[[1.42,-1.42,.34,1.468],[1.30,-1.18,.48,1.452],[1.08,-.88,.60,1.412],[.93,-.55,.60,1.342],[.84,-.18,.54,1.244],[.83,.18,.46,1.142],[.89,.54,.36,1.036],[1.01,.86,.24,.938],[1.11,1.06,.12,.888]]
const hole={sea:[1.78,.28],round:[-1.35,-2.6],small:[-3.37,.77],lake1:[-3.17,.88]}
const circle=(X,Y,r,n)=>Array.from({length:n},(_,i)=>[X+r*Math.cos(i*2*Math.PI/n),Y+r*Math.sin(i*2*Math.PI/n)])
const area=q=>q.reduce((s,p,i)=>{const r=q[(i+1)%q.length];return s+p[0]*r[1]-r[0]*p[1]},0)/2
const covers=(q,X,Y)=>{let k=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[c,d]=q[j];if((b>Y)!==(d>Y)&&X<a+(c-a)*(Y-b)/(d-b))k=!k}return k}
// 縁から内側へ寄せた位置を等間隔に取る
function inset(ring,d,step){
  const n=ring.length,sg=Math.sign(area(ring)),q=ring.map((p,i)=>{const a=ring[(i+n-1)%n],b=ring[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]-sg*(b[1]-a[1])/l*d,p[1]+sg*(b[0]-a[0])/l*d]})
  const run=[0];for(let i=1;i<=n;i++)run.push(run[i-1]+Math.hypot(q[i%n][0]-q[i-1][0],q[i%n][1]-q[i-1][1]))
  const m=Math.max(3,Math.round(run[n]/step)),out=[]
  for(let k=0,i=1;k<m;k++){const s=run[n]*k/m;while(run[i]<s)i++;const t=(s-run[i-1])/(run[i]-run[i-1]||1),a=q[i-1],b=q[i%n];out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
  return out
}
// 皿の輪郭と面の高さ。立体と検査が同じ点を使う。grade は図の右・手前へ1m進む間の上がり。
export const outlines=mobile=>Object.fromEntries(Object.entries(plates).map(([k,{h,grade:[gx,gy]=[0,0],ring,round}])=>[k,{h,level:(X,Y)=>h+gx*X+gy*Y,ring:round?circle(...round,mobile?40:72):smoothRing(ring,mobile?2:4)}]))
export function basin(mobile){
  const G=batch(A,baseA),D=batch(A,baseA),W=batch(A,baseA),L=batch(A,baseA),six=mobile?5:8,shape=outlines(mobile)
  const post=(X,Y,h,r=.0125)=>{if(Math.hypot(X,Y)<glassA-.06)G.tube(leg,[X,0,Y],[X,h,Y],r,mobile?5:7)}
  const beam=(a,b,w,t,c=bracket)=>{const d=[b[0]-a[0],b[2]-a[2]],l=Math.hypot(...d)||1,u=[-d[1]/l*w/2,d[0]/l*w/2],q=(p,k,y)=>[p[0]+u[0]*k,p[1]+y,p[2]+u[1]*k];for(const [k0,y0,k1,y1]of [[-1,t/2,1,t/2],[1,-t/2,-1,-t/2],[1,t/2,1,-t/2],[-1,-t/2,-1,t/2]])G.face(c,[q(a,k0,y0),q(b,k0,y0),q(b,k1,y1),q(a,k1,y1)]);for(const p of [a,b])G.face(c,[q(p,-1,-t/2),q(p,1,-t/2),q(p,1,t/2),q(p,-1,t/2)])}
  // 池の底。斜路の側面が水盤を囲む。
  G.slab([.69,.715,.715],circle(0,0,glassA,64),.004,0)
  const rim=Array.from({length:76},(_,i)=>polar(glassA-.012,124+261*i/75))
  G.wall([.80,.815,.81],rim,0,(i,p)=>levelA(p[0]*1.02,p[1]*1.02)+.004)
  // 傾斜板。撥水の突起は面の材質で作り、板だけを別の面にする。
  const {length,half,box}=board,c=[onBoard(0,-half),onBoard(length,-half),onBoard(length,half),onBoard(0,half)]
  const along=p=>(board.high[0]-p[0])*dir[0]+(board.high[1]-p[1])*dir[1],side=p=>(p[0]-board.high[0])*across[0]+(p[1]-board.high[1])*across[1]
  D.slab(enamel,c,p=>boardHeight(along(p)),.014,[.70,.72,.715],p=>[along(p),side(p)])
  for(const [a,b]of [[[.012,-half+.03],[.012,half-.03]],[[length-.07,-half+.08],[length-.07,half-.08]],...[-.86,0,.86].map(t=>[[.03,t],[length-.07,t]])]){const p=onBoard(...a),q=onBoard(...b);beam([p[0],boardHeight(a[0])-.029,p[1]],[q[0],boardHeight(b[0])-.029,q[1]],.045,.030,[.70,.72,.715])}
  for(const t of [-.86,.86])[.12,.80,1.49,2.18,2.70].forEach((s,i,all)=>{const [X,Y]=onBoard(s,t);if(i&&!covers(shape.lake0.ring,X,Y))post(X,Y,boardHeight(s)-.04,.014);if(i>1&&i<4){const [U,V]=onBoard(all[i-1],t);beam([X,1.165,Y],[U,1.165,V],.022,.022)}})
  // 鹿おどしを載せる箱。天端は板の高い端に続き、床際は細く沈む。
  {const [X,Y]=onBoard(-.006-box.depth/2,box.shift);G.box([.868,.874,.868],X,.012+(box.h-.012)/2,Y,box.depth,box.h-.012,box.half*2,slope);G.box([.10,.10,.10],X,.007,Y,box.depth-.03,.014,box.half*2-.03,slope)
    for(const t of [-.8,-.3,.3,.8])for(const h of [.35,1.1,1.85]){const [U,V]=onBoard(-.48,box.shift+t);G.tube([.72,.73,.725],[U,h,V],[U+dir[0]*.004,h,V+dir[1]*.004],.008,6,.008,true)}}
  spouts.forEach((t,i)=>{
    const at=(s,y,o=0)=>{const [X,Y]=onBoard(s,t+o);return [X,box.h+y,Y]},tag=[(i+1)/10,0,0]
    // 逆U管。根元の黒い穴から立ち上がり、口の真上へ折り返す。
    L.pipe([0,0,0],[at(-.012,0,.028),at(-.012,.154,.028),at(-.016,.163,.022),at(-.024,.163,.006),at(-.028,.154,0),at(-.028,.117,0)],.0048,six)
    G.slab([.06,.06,.06],Array.from({length:10},(_,k)=>onBoard(-.012+.013*Math.cos(k*Math.PI/5),t+.028+.009*Math.sin(k*Math.PI/5))),box.h+.001,0)
    // 傾く硝子管。斜めに切った口、軸の輪、細くなる胴、丸い尻。回転は材質の側で与える。
    const body=[[.163,.0145,.017],[.10,.0145,0],[.004,.0145,0],[-.004,.0168,0],[-.018,.0168,0],[-.026,.0142,0],[-.10,.0105,0],[-.158,.0072,0],[-.172,.0094,0],[-.185,.0096,0],[-.196,.0062,0],[-.200,.0004,0]],n=mobile?8:14
    L.grid(n,body.length-1,(u,v)=>{const [a,r,cut]=body[Math.round(v*(body.length-1))],f=u*2*Math.PI;return at(pivot.s+a-cut*Math.sin(f),pivot.h+r*Math.sin(f),r*Math.cos(f))},tag,(u,v)=>{const [a,r,cut]=body[Math.round(v*(body.length-1))],f=u*2*Math.PI;return [a-cut*Math.sin(f),r*Math.sin(f)]})
    for(const [s,o,h]of [[-.135,-.021,.071],[-.135,.021,.071],[-.176,.004,.046]])G.tube([.87,.875,.87],at(s,0,o),at(s,h,o),.0045,six,.0045,true)
    // 尻が当たる金属の棒。白い管で浮かせ、両端をねじで留める。
    const part=(s,y,o,w,h,d,c)=>{const p=at(s,y,o);G.box(c,p[0],p[1],p[2],w,h,d,slope)}
    part(-.305,.0006,0,.160,.001,.112,[.52,.53,.53]);part(-.305,.0012,0,.156,.001,.108,[.85,.855,.85]);part(-.305,.0019,0,.104,.001,.074,[.60,.615,.61])
    part(-.318,.0175,0,.172,.013,.034,[.50,.515,.525])
    for(const s of [-.262,-.374]){G.tube([.88,.885,.88],at(s,.0062,-.027),at(s,.0062,.027),.0048,six,.0048,true);for(const o of [-.021,.021]){G.tube([.62,.63,.63],at(s,.002,o),at(s,.036,o),.0022,5);G.tube([.55,.56,.56],at(s,.033,o),at(s,.0375,o),.0046,6,.0046,true)}}
    // 板の上端の角材
    {const p=onBoard(.15,t);G.box([.80,.815,.815],p[0],boardHeight(.15)+.008,p[1],.034,.018,.043,slope)}
    W.tube([0,.2,(i*.618)%1],at(-.028,.118),at(-.026,.072),.0028,5,.0022)
    // 口が下がった間だけ板へ流れ、角材で二手に分かれる水
    const N=mobile?8:14;W.grid(N,2,(u,v)=>{const s=.034+.40*u,[X,Y]=onBoard(s,t+(v-.5)*.16);return [X,boardHeight(s)+.004,Y]},[(i+1)/10,.6,0],(u,v)=>[.40*u,2*v-1])
  })
  {const a=.30,b=length-.02,e=.985,q=[[a,-e],[b,-e],[b,e],[a,e]];W.face([0,.3,0],q.map(([s,t])=>{const [X,Y]=onBoard(s,t);return [X,boardHeight(s)+.004,Y]}),q,[0,1,0])}
  // 皿。下は細い受け板、黒いねじ、脚。脚は下の段の皿を避ける。
  const order=Object.entries(shape)
  for(const [name,{level,ring}]of order){
    G.slab(enamel,ring,p=>level(...p),.012,[.80,.815,.82])
    const wide={sea:.92,round:.62,front:.62,crescent:.60,small:.55,lake0:.72,lake1:.46,source:.60,river:.46}[name]
    const nodes=inset(ring,name==='sea'?.34:.085,wide),below=order.filter(([k,p])=>p.level(...ring[0])<level(...ring[0])-.01)
    nodes.forEach(([X,Y],i)=>{
      const h=level(X,Y),y=h-.066
      G.tube(bolt,[X,h-.012,Y],[X,y-.008,Y],.0055,5)
      const [U,V]=nodes[(i+1)%nodes.length];if(Math.hypot(U-X,V-Y)<1.1)beam([X,y,Y],[U,level(U,V)-.066,V],.032,.012)
      if(!below.some(([k,p])=>covers(p.ring,X,Y)))post(X,Y,y)
    })
  }
  // 源の皿を受ける角形鋼と、太い脚
  {const y=1.548,q=[[-3.085,.43],[-3.02,-.36],[-2.70,-.52],[-2.88,.43]];q.forEach((p,i)=>{const r=q[(i+1)%4];beam([p[0],y,p[1]],[r[0],y,r[1]],.044,.044,[.78,.795,.79]);if(!covers(shape.small.ring,...p))post(...p,y-.02,.019)})}
  // 流れ板と、その下の角形の桁
  {
    const f=ribbon(chute),k=mobile?5:9,N=chute.length*k;let len=0
    for(let i=1;i<chute.length;i++)len+=Math.hypot(chute[i][0]-chute[i-1][0],chute[i][1]-chute[i-1][1])
    const cap=t=>{const e=(1-t)*len/(chute.at(-1)[2]*.5);return e<1?Math.sqrt(Math.max(.0004,1-(1-e)**2)):1},at=(t,s,y=0)=>{const p=f(t,(2*s-1)*cap(t));return [p[0],p[1]+y,p[2]]}
    G.grid(N,4,(t,s)=>at(t,s),enamel);G.grid(N,1,(t,s)=>at(t,1-s,-.012),under);for(const e of [0,1])G.grid(N,1,(t,s)=>at(t,e,-.012*s),[.80,.815,.82])
    W.grid(N,2,(t,s)=>at(.10+.895*t,.5+(s-.5)*.13/f.width(.10+.895*t),.004),[.02,0,.27],(t,s)=>[.9*t*len,2*s-1])
    const a=[1.44,1.372,-1.52],b=[.80,1.05,.12],mid=t=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)
    beam(a,b,.044,.056,[.80,.81,.805])
    for(const t of [.20,.52,.84]){const p=mid(t),q=at(.13+.62*t,.5);G.tube(bolt,[p[0]+.05,p[1]+.015,p[2]],[p[0]+.05,q[1]-.02,p[2]],.0055,5);beam([p[0]-.07,p[1]+.036,p[2]+.02],[p[0]+.10,p[1]+.036,p[2]-.02],.034,.012)}
    for(const t of [.22,.60])for(const o of [-.075,.075]){const p=mid(t);if(!covers(shape.sea.ring,p[0]+o,p[2]-o*.4)){post(p[0]+o,p[2]-o*.4,p[1]-.03,.011);beam([p[0]+o,p[1]-.036,p[2]-o*.4],[p[0],p[1]-.036,p[2]],.02,.012)}}
  }
  // 小円盤の水を下の円盤へ運ぶ溝形の樋
  {const q=[[-3.33,1.612,.52],[-3.13,1.565,-1.40],[-1.76,1.205,-1.80]]
    for(let i=1;i<3;i++){const [a,b]=[q[i-1],q[i]],d=[b[0]-a[0],b[2]-a[2]],l=Math.hypot(...d),u=[-d[1]/l*.021,d[0]/l*.021],e=(p,k,y)=>[p[0]+u[0]*k,p[1]+y,p[2]+u[1]*k]
      for(const [k0,y0,k1,y1]of [[-1,0,1,0],[-1,0,-1,.022],[1,0,1,.022],[-1.12,-.004,1.12,-.004],[-1.12,-.004,-1.12,.022],[1.12,-.004,1.12,.022]])G.face(bracket,[e(a,k0,y0),e(b,k0,y0),e(b,k1,y1),e(a,k1,y1)])
      W.grid(mobile?8:16,1,(t,s)=>{const p=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t);return e(p,(2*s-1)*.8,.004)},[0,0,.2*i],(t,s)=>[t*l+i*3,2*s-1])}
    for(const [X,Y,h]of [[-3.13,-1.36,1.55],[-3.04,-1.43,1.53],[-3.21,-.62,1.57]])post(X,Y,h,.011)}
  // 円盤の下の曲がった排水管
  {const [X,Y]=hole.sea,h=.858,p=Array.from({length:7},(_,i)=>{const a=Math.PI*i/6;return [X-.07+.07*Math.cos(a),h-.20-.07*Math.sin(a),Y-.02*i/6]});G.pipe([.72,.74,.735],[[X,h,Y],...p,[X-.14,h-.13,Y-.02],[X-.24,h-.12,Y-.05],[X-.62,h-.12,Y-.20]],.017,six);G.tube(bolt,[X-.26,h-.17,Y-.055],[X-.26,h-.07,Y-.055],.006,5)}
  // 水溜まり、筋、落水、排水孔
  const pool=(X,Y,h,a,rx,ry,phase)=>W.face([.5,.1,phase],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[X+Math.cos(a)*u*rx-Math.sin(a)*v*ry,h+.004,Y+Math.sin(a)*u*rx+Math.cos(a)*v*ry]),[[-1,-1],[1,-1],[1,1],[-1,1]],[0,1,0])
  const stream=(pts,h,wide,phase,swell=0)=>{const rise=typeof h==='function'?h:()=>h,f=ribbon(pts.map(p=>[...p,wide*2,0])),N=pts.length*(mobile?4:7);let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);W.grid(N,2,(t,s)=>{const p=f(t,2*s-1);return [p[0],rise(p[0],p[2])+.004,p[2]]},[swell,0,phase],(t,s)=>[t*len,2*s-1])}
  const {lake0,lake1,source,river,sea,round,small}=shape
  pool(-2.34,1.08,lake0.h,(slope+90)*rad,.40,.25,.1);stream([[-2.50,1.00],[-2.68,.93],[-2.885,.85]],lake0.h,.05,.30,.01)
  // 池1は縁近くまで満ちる
  {const q=lake1.ring,m=[-2.90,.86];W.grid(q.length,3,(u,v)=>{const p=q[Math.round(u*q.length)%q.length],k=[0,.5,.86,.955][Math.round(v*3)];return [m[0]+(p[0]-m[0])*k,lake1.h+.005,m[1]+(p[1]-m[1])*k]},[.4,0,.35],(u,v)=>[[0,.5,.86,1][Math.round(v*3)],u*6])}
  stream([[-2.93,.33],[-2.96,.12],[-2.93,-.14],[-2.82,-.42],[-2.58,-.70],[-2.26,-.88],[-1.94,-.95],[-1.66,-.93]],source.h,.075,.13,.02)
  stream([[-1.68,-.92],[-1.36,-.98],[-1.08,-.91],[-.90,-.58],[-.64,-.33],[-.32,-.29],[-.09,-.44],[-.05,-.78],[-.17,-1.14],[-.35,-1.5],[-.48,-1.85],[-.42,-2.12],[-.2,-2.18],[.02,-2.05],[.18,-1.7],[.33,-1.28],[.55,-1.07],[.8,-1.12],[.95,-1.4],[1.13,-1.7],[1.42,-1.74],[1.59,-1.58],[1.46,-1.36],[1.29,-1.10],[1.16,-.86]],river.level,.10,.42,.09)
  stream([[1.12,1.05],[1.34,1.19],[1.55,1.30],[1.68,1.34],[1.80,1.29],[1.94,1.22],[2.05,1.08],[2.10,.88],[2.13,.68],[2.13,.50],[2.10,.32]],sea.h,.065,.33);stream([[2.02,.40],[2.03,.24],[1.99,.10],[1.93,-.02]],sea.h,.04,.61)
  for(const [X,Y,a,rx,ry]of [[-.15,.09,.4,.13,.075],[-.20,-.20,.7,.11,.05],[-.05,-.27,1.2,.09,.035],[.08,.15,.2,.05,.04],[.16,.06,.9,.055,.045],[.04,-.12,.3,.028,.02],[-.09,-.05,.1,.024,.018],[.22,-.14,.5,.03,.02]])pool(hole.sea[0]+X,hole.sea[1]+Y,sea.h,a,rx,ry,Math.abs(X*3+Y))
  // 皿に残る水滴
  for(const [h,list]of [[lake0.h,[[-2.62,1.55,.013],[-2.55,1.72,.010],[-2.40,1.86,.016],[-2.30,2.02,.012],[-2.66,1.36,.011],[-2.45,1.62,.008]]],[source.h,[[-2.98,.24,.022],[-2.85,.27,.018],[-3.02,.02,.016],[-2.84,-.02,.024],[-2.96,-.30,.019]]],[small.h,[[-3.28,.70,.011],[-3.45,.84,.012]]],[round.h,[[-1.62,-2.02,.016],[-1.48,-2.35,.012],[-1.20,-2.42,.011]]],[sea.h,[[1.28,1.06,.014],[1.36,1.02,.010],[1.44,1.10,.012],[1.40,.92,.009],[1.52,.98,.011]]]])list.forEach(([X,Y,r],i)=>pool(X,Y,h,i*1.7,r*1.3,r,(i*.37)%1))
  const fall=(X,Y,h0,h1,phase,r=.0055)=>{W.tube([0,.2,phase],[X,h0,Y],[X+.008,h1,Y-.006],r,6,r*.62);pool(X,Y,h1,.3,.075,.055,phase)}
  fall(-2.895,.845,lake0.h,lake1.h+.004,.2);fall(-2.87,.335,lake1.h,source.h,.4);fall(-1.60,-.93,source.h,river.level(-1.60,-.93),.6);fall(1.145,-.85,river.level(1.145,-.85),1.41,.8,.004);fall(1.125,1.075,.885,sea.h,.15,.004);fall(-1.755,-1.805,1.205,round.h,.9,.004)
  G.box([.05,.055,.06],hole.sea[0],sea.h+.0015,hole.sea[1],.036,.003,.024,35);G.box([.05,.055,.06],hole.round[0],round.h+.0015,hole.round[1],.034,.003,.024,20);G.box([.05,.055,.06],hole.small[0],small.h+.0015,hole.small[1],.022,.003,.016,60);G.box([.05,.055,.06],hole.lake1[0],lake1.h+.0062,hole.lake1[1],.014,.002,.014,10)
  return {solid:G,board:D,water:W,glass:L}
}
// 鹿おどしの1周。水が満ちると口が下がり、空くと尻が金属の棒へ戻る。写真で確かめたのは上がった角度と下がった角度で、間隔は未確認。
const cycle=`
float beat(float i){return fract(time/(7.2+.55*sin(i*2.4))+fract(i*.618));}
float lean(float i){
  float p=beat(i),down=smoothstep(.700,.735,p)*(1.-smoothstep(.835,.862,p)),k=max(p-.862,0.);
  return mix(.155,-.236,down)-.010*down*step(.735,p)*exp(-(p-.735)*70.)*sin((p-.735)*260.)-step(.862,p)*.030*exp(-k*55.)*abs(sin(k*240.));
}`
export function spoutSkin(light){
  const o=onBoard(0,0),p=onBoard(-1,0),a=place(A,o[0],0,o[1]),b=place(A,p[0],0,p[1]),m=finish(light,`
  float edge=pow(1.-abs(dot(n,eye)),1.7),glint=smoothstep(.80,.97,sin(dot(n,vec3(7.3,5.1,6.2))*2.1+1.2));
  vec3 day=mix(vec3(.80,.85,.86),vec3(.40,.46,.47),edge*edge)+vec3(.42)*glint;
  vec3 eve=mix(vec3(.50,.45,.36),vec3(.20,.19,.16),edge*edge)+vec3(.62,.54,.38)*glint;
  tint=mix(day,eve,on);`,{transparent:true,alpha:'clamp(.16+.62*edge+.45*glint,0.,.92)',uniforms:{rise:{value:a.clone().sub(b).setY(0).normalize()}}})
  m.vertexShader='uniform float time;uniform vec3 rise;'+cycle+m.vertexShader.replace('vec4 world=vec4(position,1.);',`vec4 world=vec4(position,1.);
  vec3 bent=normal;
  if(color.r>.05){
    float w=lean(floor(color.r*10.+.5)),c=cos(w),s=sin(w);
    world.xyz+=rise*(uv.x*c-uv.y*s-uv.x)+vec3(0.,uv.x*s+uv.y*c-uv.y,0.);
    float f=dot(normal,rise);bent+=rise*(f*c-normal.y*s-f)+vec3(0.,f*s+normal.y*c-normal.y,0.);
  }`).replace('vec3 normalL=normal;','vec3 normalL=bent;')
  return m
}
export function enamelSkin(light,kind){
  return finish(light,`
  float near=smoothstep(7.5,1.2,dist),relief=0.;
  if(kind>.5&&n.y>.5){
    // 上段は小群の3列、間をあけて主領域、低い端は無地。短い棒を列ごとに傾ける。
    float far=abs(U.y),lift=U.x+.45*max(far-.72,0.),crowd=step(.39,lift)*step(lift,.56)+step(.63,lift)*step(lift,.79)+step(.85,lift)*step(lift,1.),field_=step(1.19,U.x)*step(U.x,2.76),inside=max(crowd,field_)*step(far,.963);
    vec2 q=U/vec2(.031,.027);float fw=max(fwidth(q.x),fwidth(q.y)),row=floor(q.y);
    q.x+=.5*mod(row,2.)+.6*grain(vec2(row,3.));vec2 id=floor(q),f=fract(q)-.5;
    float way=mod(row,2.)<.5?1.:-1.;way*=grain(vec2(floor(row*.5),7.))>.28?-1.:1.;
    float loose=crowd*step(far,.72);way=mix(way,3.*grain(id+5.),loose);f+=loose*.22*vec2(grain(id),grain(id+9.));
    f.x+=way*f.y*.62;
    float bump=(1.-smoothstep(.13,.22+fw,abs(f.x)))*(1.-smoothstep(.30,.40+fw,abs(f.y)));
    float shadeB=max((1.-smoothstep(.13,.22+fw,abs(f.x-.15)))*(1.-smoothstep(.30,.40+fw,abs(f.y)))-bump,0.);
    float keep=1.-smoothstep(.55,1.5,fw);
    relief=inside*(keep*(-.24*shadeB+.018*bump)-(1.-keep)*.042);
  }
  float up=n.y;
  float fill=.71+.285*smoothstep(-.35,.95,up);
  float edge=pow(1.-sat(dot(n,eye)),4.);
  vec3 sheen=vec3(.965,.985,.985);
  float shadow=.012*field(P.xz*2.1);
  vec3 day=tint*fill*sheen+shadow+relief+vec3(.06,.07,.072)*edge;
  // 水盤の奥は周囲の壁で暗く沈む
  float depth=smoothstep(1.35,.15,P.y-.22)*(1.-smoothstep(.95,1.,up)*.35);
  day*=1.-.23*depth;
  vec3 eve=(tint*vec3(.90,.82,.69)*(.30+.60*fill*fill)+relief*.8+vec3(.08,.06,.03)*edge)*(1.-.55*depth);
  tint=mix(day,eve,on);`,{uniforms:{kind:{value:kind}},head:'uniform float kind;'})
}
export function waterSkin(light){
  const m=finish(light,`
  float type=floor(col.y*10.+.5),mask=0.,body=0.,spark=0.,ph=col.z*17.;
  vec2 p=U;
  if(type<.5){
    float mid=.40*sin(p.x*2.3+ph)+.17*sin(p.x*6.1-ph*1.7)+.10*sin(p.x*13.1+time*.8+ph);
    float w=(.115+.10*field(vec2(p.x*4.-time*.45,ph))+.03*sin(p.x*21.-time*2.1))*(1.+col.x*8.);
    float flow=smoothstep(-.18,.05,field(vec2(p.x*.75-time*.33,ph+4.))+.10);
    float bead=smoothstep(.16,.30,field(vec2(p.x*9.-time*2.4,ph+9.)));
    float d=abs(p.y-mid)/max(w,.05);
    mask=max(flow*(1.-smoothstep(.78,1.,d)),bead*(1.-smoothstep(.45,.75,d)));
    body=sqrt(max(0.,1.-d*d));
    spark=smoothstep(.30,.43,field(vec2(p.x*19.-time*3.1,p.y*6.+ph)));
  }else if(type<1.5){
    float a=atan(p.y,p.x),edge=.78+.17*field(vec2(a*1.6+ph,2.))+.07*sin(a*5.+ph+time*.35);
    float d=length(p)/edge;
    mask=1.-smoothstep(.94,1.,d);body=sqrt(max(0.,1.-pow(d,7.)));
    float r=field(p*5.+vec2(time*.7,-time*.4))+.6*field(p*11.-vec2(time*.9,time*.3));
    spark=smoothstep(.27,.46,r);
  }else if(type<2.5){
    float s=field(vec2(P.x*90.+P.z*70.,P.y*16.+time*17.));
    mask=.42+.3*step(.05,s);body=.75;spark=smoothstep(.18,.36,s);
  }else if(type>3.5&&type<4.5){
    // 縁まで満ちた水面。縁の盛り上がりが細く光る。
    float r=field(P.xz*7.+vec2(time*.35,-time*.2))+.5*field(P.xz*19.-vec2(time*.5,time*.3));
    mask=1.;body=.62+.30*smoothstep(1.,.90,p.x)+.12*r;
    spark=.55*smoothstep(.955,.975,p.x)*(1.-smoothstep(.985,1.,p.x))+.35*smoothstep(.34,.52,r);
  }else if(type>5.5){
    // 鹿おどしがこぼした水。角材で二手に分かれる。
    float i=floor(col.x*10.+.5),b=beat(i),run=3.9*(b-.715),gone=3.4*(b-.815),fork=smoothstep(.085,.14,p.x);
    float c1=.10*sin(p.x*31.+i)*fork+.05*sin(p.x*67.-time*2.),d=abs(fork>.02?abs(p.y-c1)-.40*fork:p.y-c1)/(.17+.07*field(vec2(p.x*26.-time*3.,i)));
    float on1=step(.715,b)*step(p.x,run)*smoothstep(gone-.03,gone+.05,p.x+.10*field(vec2(p.x*40.,i)));
    mask=on1*(1.-smoothstep(.78,1.,d));body=sqrt(max(0.,1.-d*d));spark=smoothstep(.22,.40,field(vec2(p.x*60.-time*6.,p.y*5.+i)));
  }else{
    // 突起の間を転がる水滴
    vec2 cell=vec2(.31,.034);float lane=floor(p.y/cell.y);
    float r=fract(sin(lane*91.7)*4375.5),speed=.16+.33*r;
    float x=(p.x-time*speed)/cell.x+r*13.;float id=floor(x);
    float k=fract(sin(id*37.1+lane*17.3)*9341.7);
    vec2 q=vec2((fract(x)-.5)*cell.x,(fract(p.y/cell.y)-.5)*cell.y+.006*sin(p.x*105.));
    float s=.0035+.0115*k*k,d=length(q*vec2(.72,1.)+.0016*vec2(field(p*210.),field(p*210.+7.)))/s;
    mask=step(.42,k)*(1.-smoothstep(.72,1.,d));body=sqrt(max(0.,1.-d*d));spark=step(.62,body)*step(.3,fract(k*7.));
  }
  if(mask<.02)discard;
  vec3 day=mix(vec3(.60,.655,.675),vec3(.845,.875,.885),smoothstep(.08,.75,body));
  day+=spark*vec3(.30,.31,.30);
  vec3 eve=mix(vec3(.33,.30,.25),vec3(.62,.55,.42),smoothstep(.08,.75,body))+spark*vec3(.62,.52,.32);
  tint=mix(day,eve,on);`,{transparent:true,alpha:'mask*mix(.82,.46,smoothstep(.2,.9,body))',head:cycle})
  m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-3
  return m
}
