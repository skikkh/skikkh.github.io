// 共用席、ドームの物販、巨大ガチャ、正面の看板と像。
import {ROWS,SIDE,HIGH,DOME,GACHA} from './p02-sweets-plan.js'
const half=Math.PI/2,tau=Math.PI*2,silver=0xc6c8c9

// ---- 客席 ----
export function seats(k){
 const {box,quad,within,tube,path,shadow,mobile}=k,red=0xb8242b,blue=0x1c4fb4,white=0xf4f4f2,wood=0xd9b98f
 const table=(l,r,f,b)=>{
  box(l,r,.705,.74,f,b,white,8);for(const x of [l+.02,r-.07])for(const z of [f+.02,b-.07])box(x,x+.05,.016,.705,z,z+.05,white,8,'tb')
  box(l+.05,r-.05,.655,.705,f+.03,f+.05,white,8,'t');box(l+.05,r-.05,.655,.705,b-.05,b-.03,white,8,'t');shadow((l+r)/2,(f+b)/2,(r-l)/2+.12,(b-f)/2+.14)
 }
 // d=0 が座面の中央、背は奥
 const chair=(x,d,rot,t)=>within(x,d,rot,()=>{
  const w=.2,s=.018,n=mobile?4:6
  quad([-w,.452,-.19],[w,.452,-.19],[w,.44,.02],[-w,.44,.02],t,8);quad([-w,.44,.02],[w,.44,.02],[w,.452,.19],[-w,.452,.19],t,8);if(!mobile)box(-w,w,.428,.445,-.195,-.183,t,8,'k')
  for(const q of [-1,1]){
   const e=q*(w+.012);path([[e,.02,-.21],[e,.445,-.185],[e,.445,.17]],s*.62,t,8,n);path([[e,.02,.23],[e,.445,.175],[e*.97,.79,.255]],s*.62,t,8,n)
  }
  // 二段の背板の両端を後脚の傾きに合わせる。中央の反りは従来どおり。
  const m=mobile?1:4
  const back=(i,y,lip=0)=>{
   const u=2*i/m-1,v=(y-.445)/(.79-.445)
   return [u*(w+.012)*(1-.03*v),y,.175+.08*v+.032*(1-u*u)+lip]
  }
  for(const [b,h] of [[.72,.79],[.6,.645]])for(let i=0;i<m;i++){
   const left=back(i,h),right=back(i+1,h)
   quad(back(i,b),back(i+1,b),right,left,t,8)
   if(!mobile)quad(left,right,back(i+1,h,.016),back(i,h,.016),t,8)
  }
  shadow(0,.02,.3,.32)
 })
 ROWS.forEach(r=>{
  const m=(r.a0+r.a1)/2;table(r.a0,m-.003,r.b0,r.b1);table(m+.003,r.a1,r.b0,r.b1)
  for(let i=0;i<4;i++){const x=r.a0+.33+.615*i,t=i&1?blue:red;chair(x,r.b0-.06,Math.PI,t);chair(x+.01,r.b1+.06,0,t)}
 })
 within(SIDE.a,SIDE.b,SIDE.turn,()=>{table(-.625,.625,-.375,.375);for(const x of [-.3,.3]){chair(x,-.44,Math.PI,x<0?red:blue);chair(x,.44,0,x<0?red:blue)}})
 // 白木の高い卓2台
 for(const [a,b] of HIGH){box(a-.37,a+.37,.985,1.02,b-.37,b+.37,wood,6);for(const x of [-.35,.3])for(const z of [-.35,.3])box(a+x,a+x+.05,.016,.985,b+z,b+z+.05,wood,6,'tb');for(const z of [-.34,.31])box(a-.3,a+.3,.93,.985,b+z,b+z+.03,wood,6,'t');for(const x of [-.34,.31])box(a+x,a+x+.03,.93,.985,b-.3,b+.3,wood,6,'t');box(a-.3,a+.3,.24,.28,b+.31,b+.34,wood,6);for(const x of [-.34,.31])box(a+x,a+x+.03,.24,.28,b-.3,b+.3,wood,6);shadow(a,b,.48,.48)}
}

// ---- 立て看板 ----
function board(k,x,d,rot,w,h,cell,tone,weight){
 const {within,box,card,quad,tube,shadow,mobile}=k
 within(x,d,rot,()=>{
  const lift=.28,l=-w/2,t=.028,lean=.13,at=y=>lean*(y-.02)/(h-.02)
  card(0,lift,at(lift),w-.03,h-lift-.02,cell,15,at(h)-at(lift))
  for(const s of [-1,1]){const e=s*w/2;quad([e-t/2,.02,-.006],[e+t/2,.02,-.006],[e+t/2,h,lean-.006],[e-t/2,h,lean-.006],tone,8);quad([e+s*t/2,.02,-.006],[e+s*t/2,.02,.02],[e+s*t/2,h,lean+.02],[e+s*t/2,h,lean-.006],tone,8);tube([e*.94,.02,.46],[e*.94,h-.03,lean+.02],.011,tone,8,mobile?4:6)}
  for(const y of [lift-.02,h-.02])box(l,l+w,y,y+.028,at(y)-.008,at(y)+.02,tone,8);box(l,l+w,.03,.05,-.008,.014,tone,8);quad([l,lift,at(lift)+.018],[l+w,lift,at(lift)+.018],[l+w,h,at(h)+.018],[l,h,at(h)+.018],0x3a3a3b)
  if(weight)box(-.14,.16,.03,.23,.08,.34,0x1c1c1e,8);shadow(0,.2,w/2+.12,.36)
 })
}

// ---- 正面 ----
export function front(k){
 const {within,box,quad,card,film,tube,path,post,ball,decal,disc,wheelRing,shadow,mobile}=k,gold=0xf3bf1c,n=mobile?12:22
 const line=[[7.83,.44],[9.61,-1.2]],[p,q]=line,len=Math.hypot(q[0]-p[0],q[1]-p[1]),rot=Math.atan2(q[1]-p[1],q[0]-p[0])
 ;['malasada','gelato','council','noto'].forEach((cell,i)=>{const t=(i+.5)/4;board(k,p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,rot,len/4-.03,1.13,cell,0x17181a,true)})
 board(k,2.0,1.17,.13,.56,1.14,'menu',silver);board(k,2.55,1.38,.5,.56,1.14,'menu',silver);board(k,8.5,11.56,-.7,.5,1.12,'council',0xd9d6cf)
 // 受付の台。白い板に2つの名前
 within(-.1,.85,-.206,()=>{box(-.68,.68,.03,1.19,-.2,.2,0xa3a5a7,1);box(-.7,.7,1.17,1.2,-.22,.22,0xb4b6b8,1);box(-.67,.67,.6,1.05,-.215,-.2,0xf8f8f6,8,'k');card(0,.6,-.218,1.3,.45,'reception',2);shadow(0,0,.85,.36)})
 // ステンレスの箱
 within(8.5,.96,-.53,()=>{box(-.6,.6,.05,.86,-.2,.2,0x9b9d9f,1);quad([-.61,.86,-.21],[.61,.86,-.21],[.61,.93,.2],[-.61,.93,.2],0xb5b7b9,1);for(const x of [-.61,.61])quad([x,.86,-.21],[x,.86,.2],[x,.93,.2],[x,.93,.2],0x9b9d9f,1);quad([-.61,.86,.2],[.61,.86,.2],[.61,.93,.2],[-.61,.93,.2],0x9b9d9f,1);wheelRing(-.52,.8,-.2,.03,.008,.004,0x6b6d70,1,10);shadow(0,0,.75,.36)})
 // つきろーくん
 const stand=(x,d,r,h)=>{post(x,d,.02,h,r,0xf2c321,8,r,mobile?14:28);decal(x,h/2+.01,d,r+.008,h*2,-.72,.72,-.24,.24,'baseLogo',11,r+.008);shadow(x,d,r+.16,r+.16)}
 stand(1.28,-.13,.44,.29)
 within(1.28,-.13,.12,()=>{
  const navy=0x262d3b,[u,v]=k.cells.reception,blank=[u+.004,v+.004,u+.004,v+.004];ball(0,1.21,0,.42,gold,8,.365,n);decal(0,1.21,0,.423,.368,-.78,.78,-.82,.2,'moonFace',11,.423);decal(0,1.21,0,.424,.369,-.16,.14,.5,.86,'crescent',11,.424);for(const s of [-1,1])ball(s*.425,1.16,.02,.075,0xf5cf4a,8,.085,10)
  ball(0,.68,0,.2,navy,8,.23,n);decal(0,.68,0,.203,.233,-.34,.34,-.6,.75,blank,2,.203)
  for(const s of [-1,1]){tube([s*.015,.85,-.2],[s*.085,.86,-.19],.012,0xd8463a,8,8,true,.045);tube([s*.095,.5,0],[s*.11,.33,-.02],.085,navy,8,n/2,true,.075);ball(s*.115,.33,-.05,.09,0x20242c,8,.05,12,.13)}
  path([[-.17,.76,0],[-.32,.72,-.06],[-.4,.84,-.08]],.05,navy,8,8);ball(-.41,.88,-.09,.055,0xfbe5cf,8,.055,8);path([[.17,.76,0],[.3,.63,-.05]],.05,navy,8,8);ball(.32,.59,-.06,.055,0xfbe5cf,8,.055,8)
 })
 stand(2.08,-.1,.33,.27)
 within(2.08,-.1,.3,()=>{
  const white=0xf5f3ee,grey=0x8a8e97;ball(0,.48,.06,.15,white,8,.13,n,.2);ball(.09,.5,.08,.09,grey,8,.09,10,.12);for(const s of [-1,1])for(const z of [-.05,.17])tube([s*.08,.42,z],[s*.085,.22,z],.042,white,8,8)
  ball(0,.79,-.02,.3,gold,8,.24,n);decal(0,.79,-.02,.302,.242,-.7,.7,-1,.34,'cowFace',11,.302);for(const s of [-1,1])tube([s*.13,.95,-.02],[s*.17,1.02,-.03],.03,0xf2dca6,8,8,true,.012)
  path([[0,.5,.24],[.08,.56,.33],[.16,.62,.3]],.012,white,8,5);for(let i=0;i<5;i++)ball(.18+.035*Math.cos(tau*i/5),.64+.035*Math.sin(tau*i/5),.3,.026,0x7d4fae,8,.026,6)
 })
 // のぼり
 {const [x,d]=[11.42,-.74];post(x,d,.02,.1,.15,0x2b2d30,8,.13);post(x,d,.1,2.95,.013,0xe5e6e6,8);tube([x-.02,2.9,d],[x+.56,2.9,d-.06],.009,0xe5e6e6,8,5);const m=mobile?3:8,cell=k.cells.nobori,X=v=>x+.02+.53*v,z=(v,y)=>d-.06*v+.028*Math.sin(v*5+y*2.4);for(let i=0;i<m;i++){const a=i/m,b=(i+1)/m,u=cell[0]+(cell[2]-cell[0])*a,v=cell[0]+(cell[2]-cell[0])*b;for(let j=0;j<(mobile?1:4);j++){const e=mobile?1:4,y=2.87-1.8*j/e,w=2.87-1.8*(j+1)/e,s=cell[1]+(cell[3]-cell[1])*j/e,t=cell[1]+(cell[3]-cell[1])*(j+1)/e;quad([X(a),w,z(a,w)],[X(b),w,z(b,w)],[X(b),y,z(b,y)],[X(a),y,z(a,y)],0xffffff,2,[u,s,v,t])}}shadow(x,d,.24,.24)}
 // 三輪車に乗るうなくん。正面の広場を向く
 within(11.2,-.42,.38,()=>{
  const lime=0x63c234,skinTone=0xeedfb6,navy=0x24476f,s=mobile?5:8
  within(0,-.42,half,()=>{wheelRing(0,.42,-.02,.41,.034,.04,lime,8,mobile?18:36);for(let i=0;i<10;i++)tube([0,.42,0],[.38*Math.cos(tau*i/10),.42+.38*Math.sin(tau*i/10),0],.008,lime,8,4,false);disc(0,.42,-.03,.04,0x3b3d3f,8,.06,12)})
  for(const x of [-.3,.3])within(x,.46,half,()=>{wheelRing(0,.22,-.02,.2,.028,.04,lime,8,mobile?14:24);for(let i=0;i<8;i++)tube([0,.22,0],[.18*Math.cos(tau*i/8),.22+.18*Math.sin(tau*i/8),0],.007,lime,8,4,false)})
  path([[-.3,.22,.46],[.3,.22,.46]],.018,lime,8,s);path([[0,.22,.46],[0,.48,.14],[0,.86,-.3],[0,.42,-.42]],.024,lime,8,s);path([[-.24,.93,-.2],[0,.9,-.31],[.24,.93,-.2]],.017,lime,8,s);box(-.13,.13,.5,.55,.05,.32,0x2c2e31,8)
  ball(0,.72,.14,.19,0x3a78b8,8,.2,n);ball(0,.58,.13,.2,navy,8,.13,n);for(const q of [-1,1]){path([[q*.17,.84,.08],[q*.27,.86,-.06],[q*.24,.95,-.2]],.045,skinTone,8,s);ball(q*.24,.95,-.21,.055,skinTone,8,.055,8);path([[q*.1,.56,.02],[q*.17,.5,-.2],[q*.14,.33,-.3]],.06,skinTone,8,s);ball(q*.14,.3,-.35,.06,0xf3efe4,8,.05,8,.1)}
  ball(0,1.3,.18,.335,skinTone,8,.3,mobile?16:28);decal(0,1.3,.18,.338,.303,-.66,.66,-.72,.36,'unaFace',11,.338);tube([0,1.42,.18],[0,1.46,.18],.312,0x33404a,8,mobile?14:28,false,.292);ball(0,1.6,.16,.05,skinTone,8,.045,8);for(const q of [-1,1])ball(q*.33,1.26,.2,.06,skinTone,8,.07,8)
  tube([.2,1.0,-.26],[.25,1.09,-.42],.03,0xf0c02a,8,mobile?8:14,false,.105);tube([.2,1.0,-.26],[.12,.94,-.2],.022,0xf0c02a,8,8);shadow(0,.05,.5,.75)
 })
 // 天井から下がる SHOP の幕
 card(4.865,2.48,8.4,.83,.85,'shop',2);quad([4.45,2.48,8.412],[5.28,2.48,8.412],[5.28,3.33,8.412],[4.45,3.33,8.412],0xa88e2c);tube([4.42,3.34,8.4],[5.31,3.34,8.4],.012,0xd8d6cf,8,5);for(const a of [4.5,5.23])tube([a,3.34,8.4],[a,4.72,8.38],.004,0x9a9a98,0,4,false)
}

// ---- ドームの物販 ----
export function dome(k){
 const {within,box,quad,card,film,tube,path,tri,shadow,clear,disc,mobile}=k,{a,b,h,r,half:w,out:[p,q]}=DOME
 // 中心を原点、x=戸に向かって右、d=戸から奥
 const rot=Math.atan2(p,-q)
 within(a,b,rot,()=>{
  const at=(t,y)=>{const e=Math.sqrt(Math.max(0,r*r-(y-h)**2));return [e*Math.sin(t),y,-e*Math.cos(t)]},top=1.98,edge=y=>{const e=Math.sqrt(r*r-(y-h)**2);return Math.asin(Math.min(1,w/e))}
  const levels=[.03],N=mobile?20:44;for(const y of mobile?[.5,1,1.5]:[.3,.6,.9,1.2,1.5,1.75])levels.push(y);levels.push(top);const low=levels.length-1;for(let i=1,m=mobile?4:8;i<=m;i++){const s=Math.asin((top-h)/r),e=s+(half-s)*i/m;levels.push(h+r*Math.sin(e)-(i===m?1e-4:0))}
  const nrm=v=>[v[0],v[1]-h,v[2]]
  for(let j=0;j<levels.length-1;j++){const y0=levels[j],y1=levels[j+1],s0=j<low?edge(y0):0,s1=j<low?edge(y1):0;for(let i=0;i<N;i++){const f=(s,i)=>s+(tau-2*s)*i/N,A=at(f(s0,i),y0),B=at(f(s0,i+1),y0),C=at(f(s1,i+1),y1),D=at(f(s1,i),y1);quad(A,B,C,D,0xffffff,16,null,[nrm(A),nrm(B),nrm(C),nrm(D)])}}
  hexes(at,top)
  // 戸口。丸い面に沿う縁2本と、奥の四角い枠、床の枠
  const e=y=>Math.sqrt(r*r-(y-h)**2-w*w),inner=-1.53,m=mobile?6:12,metal=0x8d8b85
  for(const s of [-1,1]){
   for(let i=0;i<m;i++){const y=.03+(top-.03)*i/m,z=.03+(top-.03)*(i+1)/m,x=s*w,u=s*(w+.035);quad([x,y,-e(y)-.012],[u,y,-e(y)-.012],[u,z,-e(z)-.012],[x,z,-e(z)-.012],metal,1);quad([x,y,-e(y)-.012],[x,y,-e(y)+.03],[x,z,-e(z)+.03],[x,z,-e(z)-.012],metal,1);quad([x,y,-e(y)],[x,y,Math.max(inner,-e(y))],[x,z,Math.max(inner,-e(z))],[x,z,-e(z)],0xffffff,10)}
   box(s*w-.02,s*w+.02,.03,top,inner-.02,inner+.02,metal,1);box(s*w-.02,s*w+.02,.022,.045,-e(.03),inner,silver,1)
  }
  box(-w-.03,w+.03,top-.03,top+.02,-e(top)-.02,inner+.02,metal,1);box(-w,w,.022,.034,inner-.02,inner+.02,silver,1);box(-w,w,.022,.034,-e(.03)-.02,-e(.03)+.02,silver,1)
  // 右へ開いた黄色い戸
  const hinge=-2.05;box(w+.01,w+.05,.05,1.95,hinge-.94,hinge,0xe9cc1b,8,'l');within(w+.008,hinge,-half,()=>{card(.47,.05,0,.94,1.9,'door',15);box(.72,.9,.95,1.0,-.05,0,0x7a7873,1);for(const y of [.32,1.62])box(-.03,.07,y,y+.07,-.012,0,0x5f5e5b,1)})
  // 吊り札
  card(-.78,1.72,-1.28,.34,.36,'hang',2);quad([-.95,1.72,-1.272],[-.61,1.72,-1.272],[-.61,2.08,-1.272],[-.95,2.08,-1.272],0xe9cc2a);for(const x of [-.93,-.63])tube([x,2.08,-1.28],[x,2.32,-1.2],.003,0xd9d9d7,0,3,false)
 })
 // 白い会計台。x は奥（北東）、手前が客側
 const [[l,f],[c,g]]=DOME.front,n=Math.hypot(c-l,g-f)
 within(l,f,Math.atan2(g-f,c-l),()=>{
  box(.03,n-.03,.03,.87,0,.55,0xf1f1ee,8);box(0,n,.87,.9,-.02,.57,0xf7f7f5,8);for(const x of [1.04,2.08])box(x-.004,x+.004,.05,.87,-.003,0,0xb9b9b4,0,'k')
  for(const [x,cell] of [[.75,'packGreen'],[1.62,'packTsuki'],[2.35,'packGold']])card(x,.45,-.008,.28,.34,cell,15)
  const cells=['packTsuki','packGreen','packTsuki','packGold','packTsuki','packTsuki','packGreen','packGold','packTsuki','packGold','packGreen','packTsuki']
  // 箱の前面を台に埋めず、既存の絵柄の傾きに天面と側面を合わせる。
  cells.forEach((cell,i)=>{
   const x=.22+.235*i,t=[0xe9d17a,0x2c7446,0xf0e3b0][i%3],l=x-.09,r=x+.09
   for(let j=0;j<(mobile?1:3);j++){
    const z=.14+.07*j,top=z+.03,rear=z+.07
    card(x,.9,z,.18,.15,cell,15,.03)
    quad([l,1.05,top],[r,1.05,top],[r,1.05,rear],[l,1.05,rear],t,8)
    quad([l,.9,z],[l,.9,rear],[l,1.05,rear],[l,1.05,top],t,8)
    quad([r,.9,rear],[r,.9,z],[r,1.05,top],[r,1.05,rear],t,8)
    quad([l,.9,rear],[r,.9,rear],[r,1.05,rear],[l,1.05,rear],t,8)
   }
   card(x-.03,.9,.06,.085,.12,'tag',2)
  })
  // 会計の画面と、奥の空調機
  box(n-.32,n-.08,.9,.92,.2,.42,0x26282b,8);quad([n-.34,.95,.3],[n-.06,.95,.3],[n-.06,1.14,.38],[n-.34,1.14,.38],0x202226,8);shadow(n/2,.27,n/2+.15,.42)
 })
 box(.18,.72,.03,1.72,14.55,14.95,0xe9e9e6,8);k.within(.72,14.55,half,()=>{for(let i=0;i<5;i++)k.box(.06,.34,1.42+.045*i,1.44+.045*i,-.012,0,0x77797b,8,'k');k.box(.05,.35,.12,.5,-.008,0,0xd4d4d0,8,'k')})
 // 六角の継ぎ目と留め具
 function hexes(at,top){
  const g=(1+Math.sqrt(5))/2,V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]]
  const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],f=mobile?4:6,edges=new Map()
  const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},key=v=>v.map(x=>Math.round(x*1e4)).join()
  for(const [i,j,o] of F){
   const P=(u,v)=>unit([0,1,2].map(m=>(V[i][m]*(f-u-v)+V[j][m]*u+V[o][m]*v)/f))
   const add=(x,y,z)=>{const c=unit([0,1,2].map(m=>x[m]+y[m]+z[m]));for(const [s,t] of [[x,y],[y,z],[z,x]]){const e=[key(s),key(t)].sort().join('|');edges.has(e)?edges.get(e).push(c):edges.set(e,[c])}}
   for(let u=0;u<f;u++)for(let v=0;v<f-u;v++){add(P(u,v),P(u+1,v),P(u,v+1));if(u+v<f-1)add(P(u+1,v),P(u+1,v+1),P(u,v+1))}
  }
  const R=r+.004,to=v=>[v[0]*R,h+v[1]*R,v[2]*R],inside=v=>v[1]<.05||(v[2]<0&&Math.abs(v[0])<w+.03&&v[1]<top+.03)
  for(const [s,t] of [...edges.values()].filter(e=>e.length===2)){
   const A=to(s),B=to(t);if(inside(A)||inside(B))continue
   const d=unit(B.map((v,i)=>v-A[i])),m=unit(s.map((v,i)=>v+t[i])),e=[d[1]*m[2]-d[2]*m[1],d[2]*m[0]-d[0]*m[2],d[0]*m[1]-d[1]*m[0]],j=(P,s)=>P.map((v,i)=>v+e[i]*s)
   quad(j(A,-.004),j(B,-.004),j(B,.004),j(A,.004),0xa7abab,8)
   if(!mobile){const c=A.map((v,i)=>(v+B[i])/2),o=(x,y)=>c.map((v,i)=>v+d[i]*x+e[i]*y+m[i]*.006);quad(o(-.012,-.009),o(.012,-.009),o(.012,.009),o(-.012,.009),0x3f4244,8)}
  }
 }
}

// ---- 巨大ガチャ ----
export function gacha(k){
 const {within,quad,box,ball,decal,tube,disc,wheelRing,shadow,mobile}=k,{a,b}=GACHA
 within(a,b,half,()=>{
  // 六角の台。正面は月化粧、左は菓子の柄、右は縦の文字
  const R=[.66,.43],y=[.09,1.28],at=(i,j)=>[R[j]*Math.cos(tau*(i-.5)/6-half),y[j],R[j]*Math.sin(tau*(i-.5)/6-half)],cells=['gachaFront','gachaLogo','gachaBuns','gachaFront','gachaBuns','gachaBuns']
  for(let i=0;i<6;i++)quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),0xffffff,15,cells[i])
  for(let i=1;i<5;i++)k.tri(at(0,1),at(i,1),at(i+1,1),0xf4d63a,8);for(let i=0;i<6;i++){const p=at(i,0);box(p[0]*.9-.03,p[0]*.9+.03,.02,.09,p[2]*.9-.03,p[2]*.9+.03,0x57595c,8)}
  // 前面のつまみ。面の傾きに合わせて手前へ
  const f=-.57+.2*(1.1-.09)/1.19;wheelRing(0,1.1,f+.0,.1,.1-.002,.03,0xf7f6f2,8,mobile?14:26);wheelRing(0,1.1,f+.0,.112,.012,.02,0xffe9a0,4,mobile?14:26);box(-.017,.017,1.02,1.18,f-.055,f-.03,0xffffff,8)
  tube([0,1.28,0],[0,1.33,0],.4,0xe9ecec,8,mobile?14:26,false,.38)
  const tones=[0xf2c93a,0xe88fb2,0x86d1c9,0xf5f3ee,0xf0d565,0xb9a6d8,0x8fd6a5];let i=0;for(const [q,m,h] of [[.36,9,1.44],[.18,5,1.43],[.27,6,1.56]])for(let j=0;j<m;j++){const t=tau*j/m+q*7,x=q*Math.cos(t),z=q*Math.sin(t),tone=tones[i++%7];ball(x,h,z,.078,tone,8,.078,mobile?8:12,.078,-1,.1);ball(x,h,z,.078,i%3?0xf6f5f1:tone,8,.078,mobile?8:12,.078,.1,1)}
  ball(0,1.8,0,.565,0xffffff,16,.545,mobile?16:32,.565,-.93,1);decal(0,1.8,0,.568,.548,-.34,.4,-.18,.72,'globe',11,.568)
  shadow(0,0,.85,.85)
 })
 board(k,1.24,10.26,half,.56,1.15,'gachaBoard',silver)
}
