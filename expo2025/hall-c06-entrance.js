// 受付のテント、芝、階段、手すり、受付台、景品台、抽選機、プリントシール機。
import {site} from './hall-c06-kit.js'
import {deckLevel as D,riser,tread,front,back,rails,west,westEnd} from './hall-c06-floor.js'
const {F,A,B,R}=site
export const tone={
  alu:[.70,.715,.72],wood:[.90,.735,.54],plank:[.80,.575,.395],side:[.66,.47,.33],white:[.95,.94,.92],
  cream:[.985,.975,.945],black:[.088,.09,.098],gold:[.91,.74,.13],tactile:[.90,.69,.42],steel:[.52,.53,.54]
}
// 5m 間隔の骨組に膜を張った切妻テント。v0 は北端、bays は間数。
// post は柱の半幅、rafter は合掌の幅と丈。knee が偽なら方杖と頂部つなぎを省き、膝を鋼板で留める。
export function tent({solid:g,block,M},f,{half,v0,bays,ends,base=0,centre=[],zone,post=[.065,.055],rafter=[.10,.17],knee=true}){
  const eave=3.40,ridge=5.10,over=.26,end=v0+bays*5,k=tone.alu
  g.use(f,zone,M.metal)
  for(let i=0;i<=bays;i++){
    const v=v0+i*5
    for(const s of [-1,1]){
      g.box(s*half-post[0],s*half+post[0],base,eave,v-post[1],v+post[1],k,'y-')
      g.box(s*half-.12,s*half+.12,base,base+.02,v-.12,v+.12,tone.steel,'y-')
      g.bar([s*half,eave-.10,v],[0,ridge-.05-rafter[1]/2,v],...rafter,k,false)
      // 柱と合掌を結ぶ方杖、頂部のつなぎ。
      if(knee)g.bar([s*half,2.62,v],[s*(half-.95),eave+.20,v],.06,.08,k,false)
      else g.extrude('v',[[s*(half+.05),eave-.42],[s*(half-.16),eave-.42],[s*(half-.52),eave-.02],[s*(half-.46),eave+.16],[s*(half+.05),eave-.02]],v-post[1]-.012,v+post[1]+.012,tone.steel.map(e=>e*.72))
      block(f,s*half-post[0],s*half+post[0],v-.07,v+.07)
    }
    if(knee)g.bar([-.72,ridge-.36,v],[.72,ridge-.36,v],.06,.08,k,false)
    g.box(-.16,.16,ridge-.44,ridge-.07,v-.075,v+.075,tone.steel)
  }
  for(const v of centre){g.box(-.06,.06,base,ridge-.2,v-.06,v+.06,k,'y-');block(f,-.08,.08,v-.08,v+.08)}
  const slope=t=>[t*half,ridge-.02+(eave+.02-ridge)*Math.abs(t)]
  for(const t of [-1,-.52,.52,1]){const [u,y]=slope(t);g.bar([u,y-.075,v0],[u,y-.075,end],.055,.10,k)}
  g.bar([0,ridge-.06,v0],[0,ridge-.06,end],.07,.10,k)
  // 端の間の水平筋交い。
  g.kind(M.paint)
  for(const v of [v0,end-5])for(const s of [-1,1]){
    const a=slope(s*.98),b=slope(s*.04)
    g.rod([a[0],a[1]-.13,v+.1],[b[0],b[1]-.13,v+4.9],.007,.007,tone.steel,4,false)
    g.rod([a[0],a[1]-.13,v+4.9],[b[0],b[1]-.13,v+.1],.007,.007,tone.steel,4,false)
  }
  // 膜。骨の間でわずかに垂れる。法線は外向き。
  g.kind(M.sheet)
  const n=6,w=4,up=Math.atan2(ridge-eave,half),lay=(s,i,j)=>{
    const t=i/w,p=(j/n)%1,sag=.03*Math.sin(Math.PI*p)*Math.sin(Math.PI*Math.min(1,t*1.02))
    return [s*(half+over)*t,ridge+.035-(half+over)*t*Math.tan(up)-sag,v0-.02+j/n*5]
  }
  for(const s of [-1,1])for(let j=0;j<bays*n;j++)for(let i=0;i<w;i++){
    const a=lay(s,i,j),b=lay(s,i+1,j),c=lay(s,i+1,j+1),d=lay(s,i,j+1)
    // 5m ごとの位置でたるみを0に戻す。
    if((j+1)%n===0)for(const p of [c,d])p[1]=ridge+.035-Math.abs(p[0])*Math.tan(up)
    const slopeN=[s*Math.sin(up),Math.cos(up),0]
    g.face([a,b,c,d],tone.cream,slopeN)
  }
  const low=ridge+.035-(half+over)*Math.tan(up)
  for(const s of [-1,1])g.face([[s*(half+over),low,v0],[s*(half+over),low,end],[s*(half+over),low-.24,end],[s*(half+over),low-.24,v0]],tone.cream,[s,0,0])
  for(const e of ends){
    const v=e.at<0?v0-.13:end+.13,o=e.at
    const top=t=>ridge+.035-Math.abs(t)*Math.tan(up),bottom=e.bottom??3.02
    const holes=e.windows||[]
    // 窓のある妻は縦の帯に分け、半透明の窓を抜く。
    const cuts=[-half-over,0,half+over,...holes.flatMap(h=>[h[0],h[1]])].sort((a,b)=>a-b)
    for(let i=0;i<cuts.length-1;i++){
      const a=cuts[i],b=cuts[i+1];if(b-a<1e-6)continue
      const h=holes.find(q=>a>=q[0]-1e-6&&b<=q[1]+1e-6)
      if(h){g.face([[a,bottom,v],[b,bottom,v],[b,h[2],v],[a,h[2],v]],tone.cream,[0,0,o]);g.face([[a,h[3],v],[b,h[3],v],[b,top(b),v],[a,top(a),v]],tone.cream,[0,0,o]);g.face([[a,h[2],v],[b,h[2],v],[b,h[3],v],[a,h[3],v]],[1.0,.985,.90],[0,0,o])}
      else g.face([[a,bottom,v],[b,bottom,v],[b,top(b),v],[a,top(a),v]],tone.cream,[0,0,o])
    }
    g.kind(M.metal).bar([-half,bottom+.05,v-o*.05],[half,bottom+.05,v-o*.05],.06,.10,k,false)
    for(const h of holes){for(const y of [h[2],h[3]])g.bar([h[0],y,v-o*.02],[h[1],y,v-o*.02],.03,.05,tone.cream,false);for(const u of [h[0],h[1]])g.bar([u,h[2],v-o*.02],[u,h[3],v-o*.02],.05,.03,tone.cream,false)}
    g.kind(M.sheet)
  }
}
// 壁掛け扇風機。柱の上部から室内へ傾く。
export function fan({solid:g,M},f,u,y,v,du,dv,zone){
  const l=Math.hypot(du,dv),a=[du/l,-.28,dv/l],c=[u+a[0]*.30,y-.06,v+a[2]*.30],side=[-a[2],0,a[0]]
  g.use(f,zone,M.metal).bar([u,y,v],[c[0]-a[0]*.08,y-.04,c[2]-a[2]*.08],.04,.05,tone.alu)
  const n=16,p=(t,r,d)=>[c[0]+side[0]*Math.cos(t)*r+a[0]*d,c[1]+Math.sin(t)*r*.96+a[1]*d,c[2]+side[2]*Math.cos(t)*r+a[2]*d]
  g.kind(M.paint).rod([c[0]-a[0]*.12,c[1]+.03,c[2]-a[2]*.12],[c[0],c[1],c[2]],.075,.06,tone.white,10)
  for(let i=0;i<n;i++){
    const s=i/n*Math.PI*2,t=(i+1)/n*Math.PI*2
    g.rod(p(s,.225,.02),p(t,.225,.02),.007,.007,[.80,.72,.62],4,false)
    if(i%2===0)g.rod(p(s,.05,.06),p(s,.222,.03),.0035,.0035,[.80,.72,.62],3,false)
  }
  for(let i=0;i<3;i++){
    const t=i*Math.PI*2/3+.4
    g.face([p(t-.12,.03,.0),p(t+.42,.20,.03),p(t+.02,.205,.0),p(t-.34,.17,-.02)],[.82,.55,.36])
  }
}
export function railing({solid:g,M},f,p,q,{y=D,zone=1,height=.92,posts=1.1,q2}={}){
  // p,q は [u,v]。q2 は終点の床高（階段の斜め手すり）。
  const e=q2??y,l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(2,Math.round(l/.135)),at=t=>[p[0]+(q[0]-p[0])*t,y+(e-y)*t,p[1]+(q[1]-p[1])*t]
  const up=(a,h)=>[a[0],a[1]+h,a[2]]
  g.use(f,zone,M.paint).bar(up(at(0),height),up(at(1),height),.10,.036,tone.wood)
  g.bar(up(at(0),height-.10),up(at(1),height-.10),.04,.055,tone.wood,false).bar(up(at(0),.10),up(at(1),.10),.04,.055,tone.wood,false)
  const every=Math.max(1,Math.round(posts/.135))
  for(let i=0;i<=n;i++){
    const a=at(i/n),post=i===0||i===n||i%every===0
    post?g.bar(up(a,0),up(a,height-.02),.07,.07,tone.wood,false):g.bar(up(a,.12),up(a,height-.12),.034,.034,tone.wood.map(k=>k*.985),false)
  }
}
export function entrance(kit){
  const {solid:g,glass,sign,block,M,Z,mobile}=kit
  const z=Z.tent
  tent(kit,F,{half:4.95,v0:0,bays:2,zone:z,centre:[0,10],ends:[{at:-1,bottom:3.0},{at:1,bottom:3.05,windows:[[-1.25,-.14,3.38,4.26],[.14,1.25,3.38,4.26]]}]})
  sign(F,'front','v-',[.03,3.79,-.137],5.24,Z.tent)
  // 正面と柱元の芝を載せた木箱。
  for(const [u,v] of [[-4.95,0],[4.99,-.02],[0,0]]){
    if(u>4)continue
    g.use(F,z,M.deck).box(u-.36,u+.36,.02,.44,v-.36,v+.36,tone.plank,'y-y+').kind(M.turf).box(u-.35,u+.35,.43,.45,v-.35,v+.35,[.74,.71,.45],'y-')
    block(F,u-.36,u+.36,v-.36,v+.36)
  }
  // 人工芝。テントの外は屋外の光、下は膜の光。
  const lawn=(u0,u1,v0,v1,zone)=>g.use(F,zone,M.turf).box(u0,u1,0,.02,v0,v1,zone?[.74,.71,.45]:[.57,.572,.38],'y-')
  lawn(-5.25,4.98,-4.8,-.13,Z.open);lawn(-5.25,2.23,-.13,9.12,z);
  // 誘導用ブロックは正面から受付へ折れる。
  const guide=(u0,u1,v0,v1,zone)=>g.use(F,zone,M.guide).box(u0,u1,.02,.027,v0,v1,tone.tactile,'y-')
  guide(1.8,2.1,-4.8,-.13,Z.open);guide(1.8,2.1,-.13,.9,z);guide(.3,2.1,.9,1.2,z);guide(.3,.6,1.2,4.2,z);guide(.3,.9,4.2,4.8,z)
  // デッキ。板は南北へ通る。
  const deck=(points,zone)=>{g.use(F,zone,M.deck).face(points.map(([u,v])=>[u,D,v]),tone.plank,[0,1,0])}
  deck([[2.23,front.edge],[5.60,front.edge],[5.60,10],[2.23,10]],z)
  deck([[west(10),10],[1.62,10],[1.62,20.6],[west(20.6),20.6]],Z.open)
  deck([[1.62,10],[5.60,10],[5.60,10.95],[1.62,10.95]],Z.open)
  const skirt=(a,b,zone)=>g.use(F,zone,M.deck).face([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],D,b[1]],[a[0],D,a[1]]],tone.side)
  skirt([2.23,front.edge],[2.23,10],z);skirt([-5.1,10],[-2.5,10],z);skirt([west(10),10],[west(westEnd),westEnd],Z.open);skirt([2.23,front.edge],[5.6,front.edge],z);skirt([-2.5,10],[2.23,10],z)
  for(const s of [front,back]){
    for(let i=1;i<=3;i++){
      const y=D-riser*i,v1=s.edge-tread*(i-1),v0=s.edge-tread*i
      g.use(F,z,M.deck).box(s.u[0]-.06,s.u[1]+.06,0,y,v0,v1,tone.plank,'y-v+')
      g.kind(M.paint).box(s.u[0]-.06,s.u[1]+.06,y-.004,y+.003,v0,v0+.045,tone.gold,'y-v+')
    }
    g.use(F,z,M.paint).box(s.u[0]-.06,s.u[1]+.06,D-.004,D+.003,s.edge,s.edge+.045,tone.gold,'y-')
  }
  // 階段の上下に警告ブロック。
  guide(-2.4,2.17,8.72,9.02,z)
  g.use(F,z,M.guide).box(-2.4,2.17,D,D+.007,10.12,10.42,tone.tactile,'y-').box(2.35,4.85,D,D+.007,front.edge+.12,front.edge+.42,tone.tactile,'y-');guide(2.35,4.85,front.edge-1.32,front.edge-1.02,Z.open)
  for(const [a,b,c,d] of [rails[2],rails[3]])railing(kit,F,[a,b],[c,d],{zone:z})
  railing(kit,F,[2.23,front.edge],[2.23,10],{zone:z})
  railing(kit,F,[west(10),10],[west(westEnd),westEnd],{zone:Z.open,height:1.05})
  for(const u of [2.23,4.94])railing(kit,F,[u,front.edge],[u,front.edge-.92],{zone:z,q2:.06,posts:.5})
  for(const u of [-2.5,2.13])railing(kit,F,[u,10],[u,9.08],{zone:z,q2:.06,posts:.5,height:u>0?.80:.92})
  // 正面の投光器と柱の掲示。
  for(const u of [.95,-1.35]){
    g.use(F,z,M.paint).box(u-.16,u+.16,2.72,2.92,-.12,.02,[.16,.165,.17]).kind(M.lamp).box(u-.14,u+.14,2.74,2.90,-.128,-.12,[.86,.88,.87],'y-y+u-u+v+')
    g.kind(M.metal).bar([u,2.92,-.05],[u,3.05,-.05],.03,.03,tone.steel,false)
  }
  sign(F,'front2','v-',[0,1.62,-.075],.37,Z.open)
  for(const [n,u,v,w] of [['board',-.85,-.95,.60],['drink',-.72,-4.42,.60]]){
    const y=.52,h=w*430/300
    g.use(F,Z.open,M.metal)
    for(const s of [-1,1]){g.bar([u+s*(w/2+.018),.02,v-.20],[u+s*(w/2+.018),1.02,v],.028,.028,tone.alu);g.bar([u+s*(w/2+.018),.02,v+.30],[u+s*(w/2+.018),1.02,v+.02],.028,.028,tone.alu)}
    g.bar([u-w/2,1.01,v],[u+w/2,1.01,v],.03,.03,tone.alu)
    g.kind(M.paint).face([[u-w/2,.13,v-.172],[u+w/2,.13,v-.172],[u+w/2,1.0,v],[u-w/2,1.0,v]],[.9,.9,.89])
    sign(F,n,'v-',[u,.565,v-.093],w,Z.open,{tilt:.195});block(F,u-w/2-.03,u+w/2+.03,v-.22,v+.32)
  }
  // トラベルゾーンとの間に張る小さな白い天幕。
  canopy(kit,F,4.42,-3.62,2.05,0,2.28,2.92,Z.open)
  // 白い受付台3台。東の手すりを背に、係員の通路を残す。
  const desks=[[3.85,5.25],[5.40,6.80],[6.95,8.35]]
  desks.forEach(([a,b],i)=>{
    const l=1.02,r=1.60,t=.98
    g.use(F,z,M.paint).box(l,r,.10,t-.035,a,b,tone.white,'y+').box(l-.05,r+.04,t-.035,t,a-.02,b+.02,[.985,.98,.965])
    // 2段3列の縦継ぎ目と巾木。
    for(let j=1;j<3;j++)g.box(l-.003,l,.12,t-.04,a+(b-a)*j/3-.004,a+(b-a)*j/3+.004,[.62,.62,.61],'u+')
    g.box(l-.003,l,.53,.537,a,b,[.66,.66,.65],'u+')
    for(const u of [l+.08,r-.08])for(const v of [a+.1,b-.1])g.rod([u-.02,.06,v],[u+.02,.06,v],.042,.042,tone.black,8)
    // 端末、傾いた受付画面、卓上札。
    const c=a+.38
    // 係員側へ向いた画面の背、客側の小さな表示、伝票印字機。
    const ink=[.13,.132,.14]
    g.box(1.24,1.50,t,t+.022,c-.12,c+.12,ink).bar([1.36,t+.01,c],[1.30,t+.17,c],.07,.03,ink)
    g.extrude('v',[[1.27,t+.055],[1.295,t+.045],[1.415,t+.285],[1.385,t+.295]],c-.17,c+.17,ink)
    g.box(1.20,1.235,t,t+.012,c-.07,c+.07,ink).extrude('v',[[1.175,t+.012],[1.19,t+.012],[1.215,t+.085],[1.20,t+.09]],c-.105,c+.105,ink)
    g.kind(M.sign).face([[1.1735,t+.018,c-.095],[1.1735,t+.018,c+.095],[1.1965,t+.084,c+.095],[1.1965,t+.084,c-.095]],[.07,.10,.14]).kind(M.paint)
    g.extrude('v',[[1.16,t],[1.42,t],[1.42,t+.115],[1.30,t+.135],[1.16,t+.075]],c+.36,c+.55,ink)
    // タブレットの背と置時計。
    g.extrude('v',[[1.35,t],[1.362,t],[1.462,t+.198],[1.45,t+.202]],c+.72,c+.99,[.90,.89,.86]);g.bar([1.45,t+.10,c+.855],[1.51,t,c+.855],.05,.008,[.82,.81,.79]);g.box(1.10,1.14,t,t+.07,c+.80,c+.93,ink);g.kind(M.sign).box(1.098,1.10,t+.018,t+.056,c+.815,c+.915,[.50,.56,.52],'u+').kind(M.paint)
    if(i){
      const v=c+.52,s=.27
      g.face([[1.045,t,v-s/2],[1.045,t,v+s/2],[1.085,t+.115,v+s/2],[1.085,t+.115,v-s/2]],[.94,.94,.93]);g.face([[1.125,t,v-s/2],[1.125,t,v+s/2],[1.085,t+.115,v+s/2],[1.085,t+.115,v-s/2]],[.86,.86,.85])
      sign(F,'desk'+(i+1),'u-',[1.0625,t+.058,v],s*.94,z,{tilt:.335})
    }
    block(F,l-.05,r+.04,a-.02,b+.02)
  })
  block(F,1.55,2.23,3.85,8.35)
  // 景品台。黒い台に等級札、容器、見本のシャツ・帽子・マグ。
  g.use(F,z,M.paint).box(1.22,1.98,.06,.74,1.32,3.42,[.075,.075,.08]).box(1.19,2.0,.74,.765,1.28,3.46,[.05,.05,.055]);block(F,1.19,2.23,1.28,3.46)
  const top=.765
  // 手すりの上桟に掛けた1等の見本。白が手前、紺が奥に少し重なる。
  for(const [v,k,n,u] of [[1.86,[.96,.955,.95],'shirt',2.10],[2.24,[.055,.06,.125],'shirtNavy',2.125]]){
    const s=[[-.17,.86],[.17,.86],[.33,.74],[.27,.62],[.20,.67],[.20,.12],[-.20,.12],[-.20,.67],[-.27,.62],[-.33,.74]],y=.44
    g.use(F,z,M.cloth)
    for(const part of [[5,6,7,0,1,4],[1,2,3,4],[0,7,8,9]])g.face(part.map(i=>[u-.02*(i%2),y+s[i][1],v+s[i][0]]),k,[-1,0,0])
    g.kind(M.paint).bar([u+.02,1.31,v-.17],[u+.02,1.36,v],.008,.008,tone.black,false).bar([u+.02,1.36,v],[u+.02,1.31,v+.17],.008,.008,tone.black,false).bar([u+.02,1.36,v],[2.19,1.475,v],.008,.008,tone.black,false)
    sign(F,n,'u-',[u-.027,y+.47,v],.36,z);g.box(u-.004,u+.006,1.375,1.435,v-.05,v+.05,[.9,.5,.56]);sign(F,'prize1','u-',[u-.0055,1.405,v],.10,z)
  }
  // 台の上。左から2等のマグ、大きな缶バッジ、3等・4等の抽出箱、小分けの容器、5等の容器。
  g.use(F,z,M.paint)
  const wood=[.80,.60,.36];g.box(1.70,1.94,top,top+.012,1.60,1.86,wood);for(const [a,b,c,d] of [[1.70,1.94,1.60,1.612],[1.70,1.94,1.848,1.86],[1.70,1.712,1.60,1.86],[1.928,1.94,1.60,1.86]])g.box(a,b,top,top+.05,c,d,wood)
  g.rod([1.60,top,1.60],[1.60,top+.095,1.60],.041,.041,[.94,.94,.93],16);for(let i=0;i<5;i++){const a=i/5*Math.PI,b=(i+1)/5*Math.PI,p=t=>[1.60,top+.048+Math.cos(t)*.028,1.641+Math.sin(t)*.026];g.bar(p(a),p(b),.011,.011,[.93,.93,.92],false)}
  sign(F,'mini','u-',[1.5575,top+.05,1.60],.055,z)
  const clip=(n,u,v,y,h)=>{g.bar([u,y,v],[u-.02,y+h,v],.007,.007,[.8,.82,.84],false).box(u-.024,u-.018,y+h-.01,y+h+.06,v-.05,v+.05,[.9,.9,.9]);sign(F,'prize'+n,'u-',[u-.0245,y+h+.025,v],.095,z)}
  clip(2,1.50,1.46,top,.03)
  for(const [n,u,v] of [[3,1.74,2.08],[4,1.78,2.36]]){g.box(u-.09,u+.09,top,top+.17,v-.10,v+.10,[.955,.95,.935],'y+').box(u-.094,u+.094,top+.17,top+.185,v-.104,v+.104,[.975,.97,.96]);clip(n,u-.10,v,top+.02,.10)}
  const cup=(u0,u1,v0,v1,h)=>glass.use(F,z,0).box(u0,u1,top,top+h,v0,v1,[.9,.93,.95],'y-y+')
  cup(1.27,1.54,1.70,1.97,.05)
  for(let a=0;a<2;a++)for(let b=0;b<3;b++){const u=1.475-a*.13,v=1.75+b*.085;g.rod([u,top+.012,v],[u,top+.02,v],.040,.038,[.95,.95,.94],16)}
  for(let a=0;a<2;a++)for(let b=0;b<3;b++){
    // 6つに仕切った小さな缶バッジと留め具。
    const u=1.34+a*.135,v=2.075+b*.15,k=[[.86,.40,.55],[.90,.66,.27],[.48,.70,.33],[.72,.73,.76],[.35,.60,.83],[.42,.38,.55]][a*3+b]
    cup(u-.065,u+.065,v-.072,v+.072,.06)
    for(let i=0;i<6;i++)g.rod([u-.035+(i%2)*.06,top+.01+(i%3)*.006,v-.045+Math.floor(i/2)*.042],[u-.035+(i%2)*.06,top+.017+(i%3)*.006,v-.045+Math.floor(i/2)*.042],.021,.019,i%3===2?[.93,.93,.92]:k,10)
  }
  for(let i=0;i<3;i++){
    const u=1.36+i*.20,v=2.72+i*.015
    g.box(u-.075,u+.075,top+.004,top+.062,v-.115,v+.115,[.925,.88,.72],'y-');glass.use(F,z,1).box(u-.083,u+.083,top,top+.05,v-.123,v+.123,[.93,.95,.96],'y-y+')
    const a=site.F.at(u-.072,top+.0645,v-.112),r=site.F.at(u-.072,top+.0645,v+.112),q=site.F.at(u+.072,top+.0645,v-.112);kit.lay('prize5',a,r,q,z)
  }
  // 持ち帰り袋と白い籠。
  for(const v of [2.96,3.03])g.bar([1.74,top,v],[1.80,top+.20,v+.02],.012,.20,[.86,.88,.92]);g.box(1.42,1.60,top,top+.11,3.02,3.26,[.92,.92,.91],'y+');g.box(1.435,1.585,top+.02,top+.021,3.035,3.245,[.55,.60,.45],'y-')
  g.face([[1.205,top+.002,1.86],[1.205,top+.002,2.26],[1.235,top+.112,2.26],[1.235,top+.112,1.86]],[.94,.94,.93]);sign(F,'prizeNote','u-',[1.2185,top+.058,2.06],.385,z,{tilt:.266})
  challenge(kit);booths(kit)
  // 抽選機の裏の作業卓とスポットクーラー。
  g.use(F,z,M.paint).box(-3.95,-2.75,.70,.73,3.92,4.42,tone.white)
  for(const u of [-3.6,-3.1])g.kind(M.metal).rod([u,.02,4.17],[u,.70,4.17],.02,.02,tone.alu,8).rod([u,.02,4.17],[u,.04,4.17],.19,.18,tone.white,14)
  block(F,-3.95,-2.75,3.92,4.42);cooler(kit,F,-2.36,4.16,0,z,Math.PI*.8)
  // 白い鎖の仕切り。端末待ちと抽選機の列。
  chain(kit,F,[[-1.95,.9],[-1.95,2.3],[-1.95,3.7]],.02,z)
  chain(kit,F,[[3.95,10.76],[3.05,10.76],[2.15,10.76]],D,z);cooler(kit,F,5.24,10.56,D,z,-Math.PI*.55)
  for(const [u,v,du,dv] of [[-4.88,5,1,-.3],[4.88,5,-1,-.3],[-4.88,.1,1,.7],[4.88,9.9,-1,-.7],[-4.88,9.9,1,-.7]])fan(kit,F,u,2.86,v,du,dv,z)
  // デッキの白い案内板、木目の受付台、伸縮帯の柱。
  g.use(F,z,M.paint).box(3.70,4.44,D+.05,D+1.12,4.50,4.72,tone.white);sign(F,'stand','v-',[4.07,D+.87,4.497],.62,z);block(F,3.70,4.44,4.50,4.72)
  g.kind(M.paint).box(2.80,4.22,D+.04,D+.93,8.78,9.34,[.83,.64,.46]).box(2.76,4.26,D+.93,D+.965,8.72,9.38,[.90,.86,.78])
  for(let i=1;i<4;i++)g.box(2.80+i*.355-.004,2.80+i*.355+.004,D+.05,D+.92,8.776,8.78,[.50,.37,.26],'v+')
  g.box(2.80,4.22,D+.48,D+.487,8.776,8.78,[.50,.37,.26],'v+');block(F,2.76,4.26,8.72,9.38);block(F,2.76,4.26,9.38,9.68)
  g.box(3.86,4.10,D+.965,D+1.19,8.86,8.88,[.80,.62,.60]);g.box(2.90,3.32,D+.965,D+1.19,8.86,8.88,[.93,.92,.90]);sign(F,'meetDesk','v-',[3.11,D+1.078,8.859],.41,z)
  for(const [u,v] of [[3.1,6.3],[3.55,7.0]]){g.kind(M.metal).rod([u,D,v],[u,D+.02,v],.16,.15,tone.alu,18).rod([u,D+.02,v],[u,D+.92,v],.022,.022,tone.alu,10).kind(M.paint).rod([u,D+.86,v],[u,D+.94,v],.032,.032,tone.black,10);block(F,u-.05,u+.05,v-.05,v+.05)}
}
export function canopy({solid:g,block,M},f,u,v,size,base,eave,peak,zone,weights=false){
  const h=size/2,k=[.965,.965,.96]
  g.use(f,zone,M.metal)
  for(const a of [-1,1])for(const b of [-1,1]){
    g.bar([u+a*(h-.03),base,v+b*(h-.03)],[u+a*(h-.03),eave,v+b*(h-.03)],.042,.042,tone.alu,false);block(f,u+a*(h-.03)-.03,u+a*(h-.03)+.03,v+b*(h-.03)-.03,v+b*(h-.03)+.03)
    g.bar([u+a*(h-.03),eave-.02,v+b*(h-.03)],[u,peak-.05,v],.028,.028,tone.alu,false)
    if(weights)for(let i=0;i<2;i++)g.kind(M.paint).rod([u+a*(h-.03),base+.055*i,v+b*(h-.03)],[u+a*(h-.03),base+.055*i+.05,v+b*(h-.03)],.17,.17,tone.black,14).kind(M.metal)
  }
  // 折りたたみ式のはさみ状の横骨。
  for(const s of [-1,1])for(const i of [0,1]){
    const a=u-h+.03+i*h,b=a+h-.03,q=v+s*(h-.03)
    g.bar([a,eave-.03,q],[b,eave-.33,q],.014,.026,tone.alu,false).bar([a,eave-.33,q],[b,eave-.03,q],.014,.026,tone.alu,false)
    const c=v-h+.03+i*h,d=c+h-.03,r=u+s*(h-.03)
    g.bar([r,eave-.03,c],[r,eave-.33,d],.014,.026,tone.alu,false).bar([r,eave-.33,c],[r,eave-.03,d],.014,.026,tone.alu,false)
  }
  const o=h+.03,c=[[u-o,eave,v-o],[u+o,eave,v-o],[u+o,eave,v+o],[u-o,eave,v+o]]
  g.kind(M.sheet)
  for(let i=0;i<4;i++){
    const a=c[i],b=c[(i+1)%4],n=[[0,1,-1],[1,1,0],[0,1,1],[-1,1,0]][i],out=[n[0],0,n[2]]
    g.face([a,b,[u,peak,v]],k,n.map(e=>e*Math.SQRT1_2));g.face([a,b,[b[0],eave-.24,b[2]],[a[0],eave-.24,a[2]]],k,out)
  }
}
// 2点の間に垂れる白い鎖。輪を一つおきに寝かせる。
export function links({solid:g,M},f,a,b,y,sag,zone,pitch=.052){
  const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/pitch),p=t=>[a[0]+(b[0]-a[0])*t,y-sag*4*t*(1-t),a[1]+(b[1]-a[1])*t]
  g.use(f,zone,M.paint)
  for(let j=0;j<n;j++)g.bar(p(j/n),p((j+.92)/n),j%2?.022:.006,j%2?.006:.022,[.95,.95,.94],false)
}
export function chain(kit,f,points,y,zone){
  const {solid:g,block,M}=kit
  g.use(f,zone,M.paint)
  for(const [u,v] of points){g.rod([u,y,v],[u,y+.05,v],.16,.14,[.90,.90,.89],16).rod([u,y+.05,v],[u,y+.86,v],.02,.02,[.93,.93,.92],10).rod([u,y+.86,v],[u,y+.90,v],.034,.02,[.93,.93,.92],10);block(f,u-.05,u+.05,v-.05,v+.05)}
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1]
    links(kit,f,a,b,y+.83,.20,zone)
    block(f,Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]))
  }
}
export function cooler({solid:g,block,M},f,u,v,base,zone,turn){
  const k=[.90,.895,.875]
  g.use(f,zone,M.paint).box(u-.19,u+.19,base+.09,base+.82,v-.22,v+.22,k).box(u-.194,u-.19,base+.38,base+.74,v-.17,v+.17,[.24,.245,.25],'u+')
  for(let i=0;i<9;i++)g.box(u-.199,u-.194,base+.40+i*.037,base+.413+i*.037,v-.165,v+.165,[.40,.405,.41],'u+')
  for(const a of [-.14,.14])for(const b of [-.17,.17])g.rod([u+a-.015,base+.045,v+b],[u+a+.015,base+.045,v+b],.045,.045,tone.black,8)
  // 吹出しの蛇腹。
  const c=Math.cos(turn),s=Math.sin(turn);let p=[u,base+.82,v]
  for(let i=0;i<9;i++){const t=(i+1)/9,q=[u+c*.42*t*t,base+.82+.50*Math.sin(t*1.7),v+s*.42*t*t];g.rod(p,q,i%2?.075:.066,i%2?.066:.075,k,10,i===8);p=q}
  block(f,u-.2,u+.2,v-.23,v+.23)
}
function challenge(kit){
  const {solid:g,sign,block,M,Z}=kit,k=[.10,.102,.108]
  for(const u0 of [-3.36,-4.46]){
    const u1=u0+1.04,v0=2.52,v1=3.40,h=2.12
    g.use(F,Z.tent,M.paint)
    // 黒い囲い。上端の小口は白く見える。
    g.box(u0,u0+.035,.05,h,v0,v1,k).box(u1-.035,u1,.05,h,v0,v1,k).box(u0+.035,u1-.035,.05,h,v1-.035,v1,k)
    g.box(u0,u1,h,h+.012,v1-.036,v1+.002,[.86,.86,.85],'y-');for(const u of [u0,u1-.036])g.box(u,u+.036,h,h+.012,v0,v1,[.86,.86,.85],'y-')
    // 画面を据えた前開きの台。
    g.box(u0+.035,u1-.035,.05,.74,v0+.12,v1-.035,k.map(e=>e*1.25)).box(u0+.035,u1-.035,.74,.765,v0+.06,v1-.035,k.map(e=>e*1.5))
    const a=[v0+.24,.80],b=[v0+.63,1.12],q=(v,y,s)=>[[u0+.16-s,y,v],[u1-.16+s,y,v]]
    g.face([...q(...a,.045).map(e=>[e[0],e[1]-.03,e[2]-.03]),...q(...b,.045).reverse().map(e=>[e[0],e[1]+.03,e[2]+.03])],[.035,.036,.04],[0,.773,-.634])
    for(const s of [-1,1]){const u=s<0?u0+.115:u1-.115;g.face([[u,.765,v0+.21],[u,.765,v0+.72],[u,1.15,v0+.66]],k.map(e=>e*1.6))}
    g.face([[u0+.115,.765,v0+.72],[u1-.115,.765,v0+.72],[u1-.115,1.15,v0+.66],[u0+.115,1.15,v0+.66]],k)
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])
    sign(F,'pinball','v-',[(u0+u1)/2,(a[1]+b[1])/2+.012,(a[0]+b[0])/2-.012],u1-u0-.32,Z.tent,{glow:1,height:l,tilt:Math.atan2(b[0]-a[0],b[1]-a[1])})
    sign(F,'challenge','v-',[(u0+u1)/2,1.67,v1-.036],.50,Z.tent)
    // 手の動きを読む小さな装置と、当たりで鳴らす真鍮のベル。
    g.kind(M.paint).box(u0+.20,u0+.28,.765,.785,v0+.09,v0+.13,[.20,.20,.21]);g.rod([u1-.20,.765,v0+.12],[u1-.20,.775,v0+.12],.05,.048,[.12,.12,.12],12)
    g.kind(M.metal);for(let i=0;i<4;i++)g.rod([u1-.20,.775+i*.011,v0+.12],[u1-.20,.786+i*.011,v0+.12],.042*Math.cos(i*.38),.042*Math.cos((i+1)*.38),[.86,.66,.28],12,i===3)
    block(F,u0,u1,v0,v1)
  }
}
function booths(kit){
  const {solid:g,sign,block,M,Z}=kit,k=[.945,.935,.905]
  const l=-4.76,r=-2.96,h=2.36,head=.535
  for(const [a,b,south] of [[4.72,6.27,false],[6.60,8.15,true]]){
    g.use(F,Z.tent,M.paint)
    // 上部の白い看板枠と、線画を刷った布。布は中央がわずかに波打つ。
    g.box(l,r,h-head,h,a,b,[.95,.93,.915],'y-').box(l+.03,r-.03,.03,h-head,a+.03,b-.03,k,'y+u+').box(l+.05,r-.05,.0,.05,a+.05,b-.05,[.30,.30,.31],'y+')
    const n=10;g.kind(M.cloth)
    for(let i=0;i<n;i++){const v=t=>a+.02+(b-a-.04)*t/n,u=t=>r-.022+.012*Math.sin(t*2.1);g.face([[u(i),.05,v(i)],[u(i+1),.05,v(i+1)],[u(i+1),h-head,v(i+1)],[u(i),h-head,v(i)]],k,[1,0,0])}
    sign(F,'boothTop','u+',[r+.001,h-head/2,(a+b)/2],1.55,Z.tent)
    sign(F,'boothArt','u+',[r-.006,.90,(a+b)/2],1.36,Z.tent)
    if(south){
      sign(F,'boothTop','v+',[(l+r)/2+.02,h-head/2,b+.001],1.55,Z.tent)
      sign(F,'boothArt','v+',[l+.70,.92,b-.026],1.24,Z.tent);sign(F,'boothGuide','v+',[r-.24,1.04,b-.026],.36,Z.tent)
      sign(F,'boothSide','v+',[r-.24,.24,b-.026],.36,Z.tent)
    }
    block(F,l,r,a,b)
  }
  sign(F,'boothCard','u+',[r+.006,1.42,6.435],.50,Z.tent)
  // 台の間の裏に見える紙の留め面。
  g.use(F,Z.tent,M.paint).box(r-.004,r+.003,1.24,1.60,6.18,6.69,[.92,.915,.91])
  g.box(l+.45,r-.42,.03,2.05,6.30,6.57,[.86,.86,.85],'y-');block(F,l,r,6.27,6.60)
}
export {F,A,B,R,D}
