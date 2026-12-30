// P22 スイス館。地上階の4室と、入口を分けた売店。根拠と未確認点は 調査/返却/統合.md。
import * as T from './lib/three.module.min.js'
import {builder,seeded,mix,unit} from './hall-p22-form.js'
import {paperCut} from './hall-p22-cut.js'
import {looks} from './hall-p22-look.js'
import {printSheet,cells} from './hall-p22-print.js'
import {displays,shopFittings} from './hall-p22-stand.js'
import {hallPosition,hallTurn,hallFloor,toHall,FLOOR,AXIS,TUBE,rooms,tubes,along,art,artSmall,tags,island,poolRail,outerRail,stubRail,pool,hoops,lamps,discs,
  consoleArc,projection,picture,swings,stamp,shopWindow} from './hall-p22-plan.js'
import {installCafe} from './p22-cafe.js'
const {PI,cos,sin,hypot,sqrt,asin,atan2,max,min,abs}=Math

const steel=[.93,.91,.84],darkSteel=[.055,.057,.063],black=[.035,.034,.036],cream=[.93,.90,.80]
// 外装の管は、どれも球の中心を通る大円だった（平面残差55mm以内）。その法線を内側の鉄骨にも使う。
// ②と③の上球は外装側に1本以下しか写っていないため、残りは会期写真の交差の本数に合わせた推定。
const circles={
  values:[[.12,-.1801,.9763],[.306,-.719,.624],[.319,.9411,.112],[.7639,.4019,.5049],[.7476,-.6456,.1559]],
  vision:[[.2204,-.5411,.8116],[.7639,.4019,.5049],[.7476,-.6456,.1559],[.319,.9411,.112],[-.52,.36,.775],[.93,.12,-.35]],
  future:[[.6093,-.2597,.7492],[.4129,.7451,-.5238],[.7476,-.6456,.1559],[-.32,.41,.855]],
  future2:[[.6093,-.2597,.7492],[.80,.34,.49]],
  joy:[[-.4115,.7381,.5346],[.6121,.0918,.7855],[.74,-.62,.26]],
  shop:[[-.2512,-.6431,.7235],[.479,-.1297,.8682],[.7273,.3189,.6077]]
}
const number={values:1,vision:2,future:3,future2:3,joy:4,shop:5}
// 球の重なりは、平面図の外周線が続いている側を残し、もう一方を切る。
const cutBy={vision:['values'],future:['vision','future2'],future2:['vision','future'],joy:['future'],shop:['joy']}
const passes={values:['entry','toVision'],vision:['toVision','toFuture'],future:['toFuture','toJoy'],future2:[],joy:['toJoy','exit'],shop:['shop']}
const behind={values:2,vision:0,future:4,future2:0,joy:5,shop:5}
const outside=key=>{const {c,r}=rooms[key];return p=>hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r}
const hole=(key,r=TUBE+.1)=>{const t=tubes[key];return p=>{const [s,w]=along(t,p[0],p[2]);return max(hypot(w,p[1]-AXIS)-r,-s,s-t.l)}}
// ③の上下2球は、互いの交わる平面で分ける。
const split=(()=>{
  const a=rooms.future,b=rooms.future2,d=b.c.map((v,i)=>v-a.c[i]),l=hypot(...d),n=d.map(v=>v/l),h=(l*l+a.r*a.r-b.r*b.r)/(2*l)
  return {n,h,o:a.c.map((v,i)=>v+n[i]*h),r:sqrt(a.r*a.r-h*h)}
})()
const side=(p,s)=>s*((p[0]-split.o[0])*split.n[0]+(p[1]-split.o[1])*split.n[1]+(p[2]-split.o[2])*split.n[2])
function borders(key){
  const f=[p=>p[1]-FLOOR+.01]
  for(const o of cutBy[key]||[]){
    if(key==='future'&&o==='future2')f.push(p=>side(p,-1))
    else if(key==='future2'&&o==='future')f.push(p=>side(p,1))
    else f.push(outside(o))
  }
  for(const o of passes[key])f.push(hole(o))
  if(key==='shop')f.push(p=>{const [q,d]=shopWindow.from(p);return d>0?q-shopWindow.film-.02:1})
  return f
}

function shells(b,mobile){
  const step=mobile?6:4
  for(const key in rooms){
    const {c,r}=rooms[key],fns=borders(key),low=asin((FLOOR-c[1])/r)
    b.use([1,1,1],2,number[key]+10*behind[key])
    const at=(a,e)=>{const n=[cos(e)*cos(a),sin(e),cos(e)*sin(a)];return [n.map((v,i)=>c[i]+v*r),n.map(v=>-v)]}
    const nu=360/step,nv=Math.ceil((PI/2-low)/(step*PI/180))
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const a=2*PI*i/nu,d=2*PI*(i+1)/nu,e=mix(low,PI/2,j/nv),f=mix(low,PI/2,(j+1)/nv)
      const p=[at(a,e),at(d,e),at(d,f),at(a,f)]
      b.clipped([p[0][0],p[1][0],p[2][0]],[p[0][1],p[1][1],p[2][1]],fns)
      if(j<nv-1)b.clipped([p[0][0],p[2][0],p[3][0]],[p[0][1],p[2][1],p[3][1]],fns)
    }
    frame(b,key,fns,mobile)
  }
  // ③の上下の球が交わる大きな環
  const q=split,e=unit([q.n[2],0,-q.n[0]]),f=[q.n[1]*e[2]-q.n[2]*e[1],q.n[2]*e[0]-q.n[0]*e[2],q.n[0]*e[1]-q.n[1]*e[0]]
  const ring=[];for(let i=0;i<=96;i++){const a=2*PI*i/96,p=q.o.map((v,k)=>v+(e[k]*cos(a)+f[k]*sin(a))*(q.r-.1));ring.push(p)}
  const {c,r}=rooms.vision
  b.use(darkSteel,4,3);runs(ring,p=>p[1]>FLOOR&&hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])>r+.08,l=>b.tube(l,.085,8))
}
// 戸口の環と外膜の間を受ける白い立上り。外からのぞいたとき内膜の裏を見せない。
function collars(b,mobile){
  for(const [key,room] of [['entry','values'],['exit','joy'],['shop','shop']]){
    const t=tubes[key],{c,r}=rooms[room],R=r+.045,n=mobile?40:64
    b.use([1,1,1],18,4)
    // 通路の軸からの距離 q ごとに球面との交点を求める
    const at=(a,q)=>{
      const w=q*cos(a),y=AXIS+q*sin(a),o=[t.a[0]+t.n[0]*w-c[0],y-c[1],t.a[1]+t.n[1]*w-c[2]],k=o[0]*t.d[0]+o[2]*t.d[1],s=-k+sqrt(max(0,k*k-(o[0]**2+o[1]**2+o[2]**2)+R*R))
      const p=[t.a[0]+t.n[0]*w+t.d[0]*s,y,t.a[1]+t.n[1]*w+t.d[1]*s];return [p,p.map((v,i)=>(v-c[i])/R)]
    }
    const low=q=>asin(min(1,(AXIS-FLOOR)/q))
    b.sheet(n,3,(i,j)=>{const q=mix(1.46,2.06,j),a=mix(-low(q),PI+low(q),i);return at(a,q)})
  }
}
function runs(points,keep,draw){
  let line=[]
  for(const p of points){if(keep(p))line.push(p);else{if(line.length>1)draw(line);line=[]}}
  if(line.length>1)draw(line)
}
function frame(b,key,fns,mobile){
  const {c,r}=rooms[key],bright=[1,4,5].includes(number[key]),inner=r-.102
  b.use(bright?steel:darkSteel,4,number[key])
  const keep=p=>p[1]>FLOOR+.03&&fns.slice(1).every(f=>f(p)>.09)
  for(const n of circles[key]){
    const e=unit(abs(n[1])<.9?[n[2],0,-n[0]]:[1,0,0]),f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]
    const p=[];for(let i=0;i<=120;i++){const a=2*PI*i/120;p.push(c.map((v,k)=>v+inner*(e[k]*cos(a)+f[k]*sin(a))))}
    runs(p,keep,l=>{
      b.tube(l,.057,mobile?6:8)
      // 管の継手。写真では短い鋼板を挟んでボルトで合わせている
      const gap=max(6,Math.round(1.3/(2*PI*r/120)))
      for(let i=gap;i<l.length-3;i+=gap){
        const d=l[i+1].map((v,k)=>v-l[i][k])
        if(bright)joint(b,l[i],unit(d),n,mobile)
        else for(const t of [0,.42])b.tube([l[i].map((v,k)=>v+d[k]*t),l[i].map((v,k)=>v+d[k]*(t+.16))],.092,8)
      }
    })
  }
  // 膜の根元を回る管
  const y=.2,q=sqrt(r*r-(y-c[1])**2)-.1,p=[]
  for(let i=0;i<=120;i++){const a=2*PI*i/120;p.push([c[0]+q*cos(a),y,c[2]+q*sin(a)])}
  runs(p,keep,l=>{
    b.tube(l,.055,8)
    // 明るい部屋では、根元の管を短い板で床の枠へ留める
    if(bright)for(let i=3;i<l.length-1;i+=mobile?6:4){const a=atan2(l[i][2]-c[2],l[i][0]-c[0]);b.box([l[i][0]+.02*cos(a),y-.062,l[i][2]+.02*sin(a)],[.066,.012,.055],a);b.box([l[i][0]+.075*cos(a),y-.02,l[i][2]+.075*sin(a)],[.007,.045,.055],a)}
  })
}
// 2枚の円板を4枚の板で隔て、暗いボルトで締める継手
function joint(b,p,d,axis,mobile,size=1){
  const u=unit(axis),w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],at=(s,q,a)=>p.map((v,k)=>v+(d[k]*s+(u[k]*cos(a)+w[k]*sin(a))*q)*size)
  for(const s of [-.105,-.012,.081])b.tube([at(s,0,0),at(s+.024,0,0)],.094*(size<1?.9:1),mobile?7:10)
  if(mobile)return
  for(let i=0;i<4;i++){const a=PI/4+PI*i/2;b.poly([at(-.1,.055,a),at(.1,.055,a),at(.1,.092,a),at(-.1,.092,a)])}
  const [paint,kind,room]=b.current;b.use([.24,.24,.25],4,room)
  for(let i=0;i<4;i++){const a=PI*i/2;b.tube([at(-.048,.079,a),at(.052,.079,a)],.0095,5)}
  b.use(paint,kind,room)
}
// 白い蛇腹のホース。丸い座金で膜に付き、室内側へ弧を描く。角度は部屋の中心から見た方位と仰角
function hose(b,key,from,to,bulge,mobile){
  const {c,r}=rooms[key],R=r-.035,dir=([a,e])=>[cos(e)*cos(a),sin(e),cos(e)*sin(a)],q=[from,to].map(v=>v.map(g=>g*PI/180)),line=[],n=mobile?14:34
  for(let i=0;i<=n;i++){const t=i/n,d=dir([mix(q[0][0],q[1][0],t),mix(q[0][1],q[1][1],t)]),k=R-bulge*sin(PI*t)**.6;line.push(c.map((v,j)=>v+d[j]*k))}
  b.use(steel,4,number[key])
  if(mobile)b.tube(line,.029,6)
  else for(let i=1;i<=n;i++){const a=line[i-1],e=line[i];b.tube([a,a.map((v,k)=>mix(v,e[k],.5)),e],i%2?.031:.025,7)}
  for(const v of q){const d=dir(v);b.tube([c.map((o,j)=>o+d[j]*(R+.02)),c.map((o,j)=>o+d[j]*(R+.004))],.058,12);b.poly(Array.from({length:12},(_,i)=>{const e=unit([d[2],0,-d[0]]),f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],g=2*PI*i/12;return c.map((o,j)=>o+d[j]*(R+.004)+(e[j]*cos(g)+f[j]*sin(g))*.058)}),d.map(o=>-o))}
}

function floors(b){
  function disc(key,kind,color,cut=[],radius=rooms[key].floor-.005,y=FLOOR){
    const {c}=rooms[key];b.use(color,kind,number[key])
    const nr=18,na=72,at=(i,j)=>[c[0]+radius*i/nr*cos(2*PI*j/na),y,c[2]+radius*i/nr*sin(2*PI*j/na)],up=[0,1,0]
    for(let i=0;i<nr;i++)for(let j=0;j<na;j++){
      const p=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)]
      if(i)b.clipped([p[0],p[1],p[2]],[up,up,up],cut)
      b.clipped([p[0],p[2],p[3]],[up,up,up],cut)
    }
  }
  const beyond=key=>{const {c,floor}=rooms[key];return p=>hypot(p[0]-c[0],p[2]-c[2])-floor+.01}
  disc('values',7,[1,1,1])
  disc('future',8,[1,1,1],[beyond('vision')])
  disc('future2',8,[1,1,1],[beyond('vision'),beyond('future')])
  disc('joy',7,[1,1,1],[beyond('future')])
  disc('shop',0,[.86,.81,.69],[beyond('joy')])
  // ②は水盤を抜いた回廊
  const {c,floor}=rooms.vision,ring=Array.from({length:96},(_,i)=>new T.Vector2(c[0]+(floor-.005)*cos(2*PI*i/96),c[2]+(floor-.005)*sin(2*PI*i/96)))
  const water=pool.map(p=>new T.Vector2(...p));if(T.ShapeUtils.area(water)>0)water.reverse()
  const all=[...ring,...water]
  b.use([1,1,1],8,2)
  for(const f of T.ShapeUtils.triangulateShape(ring,[water]))b.poly(f.map(i=>[all[i].x,FLOOR,all[i].y]),[0,1,0])
  b.use([1,1,1],6,2)
  for(const f of T.ShapeUtils.triangulateShape(water,[]))b.poly(f.map(i=>[water[i].x,FLOOR-.035,water[i].y]),[0,1,0])
  b.use(black,0,2)
  for(let i=0;i<pool.length;i++){const p=pool[i],q=pool[(i+1)%pool.length];b.poly([[p[0],FLOOR-.035,p[1]],[q[0],FLOOR-.035,q[1]],[q[0],FLOOR,q[1]],[p[0],FLOOR,p[1]]])}
}

const place=(t,s,w)=>[t.a[0]+t.d[0]*s+t.n[0]*w,t.a[1]+t.d[1]*s+t.n[1]*w]
// ①と②の球の谷では、筒の足元が外の膜へ届く。膜の内側に収まる幅まで寄せる。
function tuck(t,s,w,y){
  if(t===tubes.toVision)for(let i=0;i<30;i++){
    const [u,v]=place(t,s,w)
    if(['values','vision'].some(k=>{const {c,outer}=rooms[k];return hypot(u-c[0],y-c[1],v-c[2])<outer-.05}))break
    w*=.985
  }
  return place(t,s,w)
}
function passages(b){
  // 外側と内側の色を、膜の境で切り替える。
  function wall(key,from,to,r,out,color,kind,room,fns=[]){
    const t=tubes[key],a0=asin((AXIS-FLOOR+.004)/r),na=36,ns=max(1,Math.ceil((to-from)/.4));b.use(color,kind,room)
    const at=(i,j)=>{const a=mix(-a0,PI+a0,i/na),s=mix(from,to,j/ns),[u,v]=tuck(t,s,r*cos(a),AXIS+r*sin(a)),k=out?1:-1;return [[u,AXIS+r*sin(a),v],[k*t.n[0]*cos(a),k*sin(a),k*t.n[1]*cos(a)]]}
    for(let i=0;i<na;i++)for(let j=0;j<ns;j++){
      const p=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]
      b.clipped([p[0][0],p[1][0],p[2][0]],[p[0][1],p[1][1],p[2][1]],fns);b.clipped([p[0][0],p[2][0],p[3][0]],[p[0][1],p[2][1],p[3][1]],fns)
    }
  }
  function flange(key,s,color,room,ribs){
    const t=tubes[key],dir=s<=.01?-1:1,a0=asin((AXIS-FLOOR)/1.46),n=t.d.map(v=>v*dir)
    b.use(color,4,room)
    b.sheet(40,1,(i,j)=>{const a=mix(-a0,PI+a0,i),r=mix(TUBE-.012,1.55,j),y=max(FLOOR,AXIS+r*sin(a)),[u,v]=tuck(t,s+dir*.012,r*cos(a),y);return [[u,y,v],[n[0],0,n[1]]]})
    const line=[];for(let i=0;i<=40;i++){const a=mix(-a0,PI+a0,i/40),y=max(FLOOR,AXIS+1.545*sin(a)),[u,v]=tuck(t,s,1.545*cos(a),y);line.push([u,y,v])}
    b.tube(line,.035,6)
    if(ribs)for(let i=0;i<=16;i++){
      // 環に等間隔で並ぶ補剛板とボルト
      const a=mix(-a0+.08,PI+a0-.08,i/16),p=r=>{const [u,v]=place(t,s+dir*.02,r*cos(a));return [u,AXIS+r*sin(a),v]}
      b.use([.62,.60,.55],4,room);b.ball(p(1.475),.013,6);b.use(color,4,room)
    }
  }
  function path(key,from,to,kind,room){
    const t=tubes[key],w=sqrt(TUBE**2-(AXIS-FLOOR)**2),p=[[from,-w],[to,-w],[to,w],[from,w]].map(([s,q])=>{const [u,v]=place(t,s,q);return [u,FLOOR+.004,v]})
    b.use(room===5?[.86,.81,.69]:[1,1,1],kind,room);b.poly(p,[0,1,0])
  }
  // 幕。中央を開けて両脇へ寄せ、襞を付ける。
  function drape(key,s,gap,color,kind,room,sides=[-1,1],folds=9){
    const t=tubes[key],r=TUBE-.015;b.use(color,kind,room)
    for(const q of sides)b.sheet(folds*6,8,(a,h)=>{
      const x=mix(gap,r*.985,a),e=sqrt(max(0,r*r-x*x)),y=mix(max(FLOOR+.015,AXIS-e),AXIS+e,h),f=.038*(1-.45*h),g=a*folds*2*PI
      const [u,v]=place(t,s+f*sin(g),q*x),k=-f*cos(g)*folds*2*PI/(r-gap),l=hypot(1,k)
      return [[u,y,v],[(t.d[0]+t.n[0]*q*k)/l,0,(t.d[1]+t.n[1]*q*k)/l]]
    })
  }
  const dark=[.075,.075,.082]
  const inValues=p=>rooms.values.r-hypot(...p.map((v,i)=>v-rooms.values.c[i])),inFuture=p=>-outside('future')(p),inJoy=p=>rooms.joy.r-hypot(...p.map((v,i)=>v-rooms.joy.c[i])),inShop=p=>rooms.shop.r-hypot(...p.map((v,i)=>v-rooms.shop.c[i]))
  // 入口。内側の壁だけを足し、外へ出る白い筒は既設の外装を使う。
  wall('entry',-.02,2.88,1.5,true,cream,0,1,[inValues]);flange('entry',-.02,steel,1,true)
  drape('entry',.1,.64,dark,13,1);path('entry',-.02,2.45,7,1)
  // ①→②
  wall('toVision',0,tubes.toVision.l,1.5,true,cream,0,1,[inValues]);wall('toVision',.6,tubes.toVision.l,1.5,true,black,13,2,[p=>-inValues(p)])
  wall('toVision',0,tubes.toVision.l,TUBE,false,[.10,.10,.112],13,2)
  flange('toVision',0,steel,1,true);flange('toVision',tubes.toVision.l,darkSteel,2,false)
  drape('toVision',.34,.64,dark,13,2);path('toVision',0,tubes.toVision.l,8,2)
  // ②→③
  wall('toFuture',0,tubes.toFuture.l,1.5,true,black,13,3);wall('toFuture',0,tubes.toFuture.l,TUBE,false,[.10,.10,.112],13,2)
  flange('toFuture',0,darkSteel,2,false);flange('toFuture',tubes.toFuture.l,darkSteel,3,false)
  drape('toFuture',1.3,.64,dark,13,3);path('toFuture',0,tubes.toFuture.l,8,2)
  // ③→④
  wall('toJoy',0,tubes.toJoy.l,1.5,true,black,13,3,[inFuture]);wall('toJoy',.6,tubes.toJoy.l,1.5,true,cream,0,4,[p=>-inFuture(p)])
  wall('toJoy',0,1.1,TUBE,false,[.10,.10,.112],13,3);wall('toJoy',1.1,tubes.toJoy.l,TUBE,false,cream,0,4)
  flange('toJoy',0,darkSteel,3,false);flange('toJoy',tubes.toJoy.l,steel,4,true)
  drape('toJoy',1.05,.64,dark,13,3);path('toJoy',0,tubes.toJoy.l,8,3)
  // 側面の出口。会期写真の白い縦帯の幕は、通れるよう片側へ寄せた状態。
  wall('exit',-.02,.95,1.5,true,cream,0,4,[inJoy]);flange('exit',-.02,steel,4,true)
  drape('exit',.12,.63,[.90,.90,.88],16,4,[-1],14);drape('exit',.12,.98,[.90,.90,.88],16,4,[1],8);path('exit',-.02,.62,7,4)
  // 売店の白い幕は両脇で結ぶ。
  wall('shop',-.02,.95,1.5,true,cream,0,5,[inShop]);flange('shop',-.02,steel,5,true);path('shop',-.02,.72,0,5)
  const t=tubes.shop;b.use([.95,.945,.92],16,5)
  for(const q of [-1,1]){
    b.sheet(44,22,(a,h)=>{
      const y=mix(FLOOR+.02,AXIS+TUBE-.03,h),tie=1.12,edge=sqrt(max(.0004,(TUBE-.012)**2-(y-AXIS)**2))
      const open=y>tie?mix(.93,.02,((y-tie)/(AXIS+TUBE-.03-tie))**.72):.93-.10*sin(min(1,(tie-y)/.8)*PI*.5)
      const pinch=1-.55*Math.exp(-(((y-tie)/.09)**2)),x=mix(min(open,edge-.004),edge,a),g=a*7*2*PI
      const [u,v]=place(t,.14+.05*pinch*sin(g+y),q*(edge-(edge-x)*pinch)),k=-.05*cos(g+y)*44/max(.1,edge-open)*.5,l=hypot(1,k)
      return [[u,y,v],[(t.d[0]+t.n[0]*q*k)/l,.0,(t.d[1]+t.n[1]*q*k)/l]]
    })
    const [u,v]=place(t,.14,q*1.17);b.ball([u,1.12,v],.095,12,[1,.75,1])
  }
}

// ① 切り絵の腰壁と、入口側の低い仕切り
function values(b,prints,mobile){
  const c=rooms.values.c
  for(const [spec,n] of [[art,52],[artSmall,16]]){
    b.use([.93,.90,.82],0,1)
    const at=(a,r,y)=>[c[0]+r*cos(a),y,c[2]+r*sin(a)]
    b.sheet(n,3,(i,j)=>{const a=mix(spec.from,spec.to,i);return [at(a,spec.wall+.05*j,mix(FLOOR,.93,j)),[-cos(a),-.05,-sin(a)]]})
    b.sheet(n,1,(i,j)=>{const a=mix(spec.from,spec.to,i);return [at(a,mix(spec.wall+.05,spec.back+.03,j),.93+.01*j),[0,1,0]]})
    for(const a of [spec.from,spec.to])b.poly([at(a,spec.wall,FLOOR),at(a,spec.back+.03,FLOOR),at(a,spec.back+.03,.94),at(a,spec.wall+.05,.93)])
    // 端の袖板。斜めから見ても背面光の切れ目を見せない
    for(const [a,h] of [[spec.from,spec===art?3.2:2.35],[spec.to,spec===art?3.0:2.4]]){const q=a+(a===spec.from?-.012:.012);b.poly([at(q,spec.layers[0]-.02,.93),at(q,spec.back+.03,.93),at(q,spec.back+.03,h),at(q,spec.layers[0]-.02,h)])}
    // 光る背面の裏板
    b.use(cream,0,1);b.sheet(n,1,(i,j)=>{const a=mix(spec.from,spec.to,i);return [at(a,spec.back+.03,mix(FLOOR,j?2.35:FLOOR,j)),[cos(a),0,sin(a)]]})
  }
  // 腰壁の上端のすぐ下から手前へ起きる白い解説札
  tags.forEach((a,i)=>{
    const k=.70,t=[-sin(a),0,cos(a)],up=[cos(a)*sin(k),cos(k),sin(a)*sin(k)],n=[-cos(a)*cos(k),sin(k),-sin(a)*cos(k)],o=[c[0]+2.475*cos(a),.808,c[2]+2.475*sin(a)]
    const p=(x,y,d)=>o.map((v,j)=>v+t[j]*x*.105+up[j]*y*.075+n[j]*d),neg=v=>v.map(q=>-q)
    b.use([.95,.93,.88],0,1)
    b.poly([p(-1,-1,.010),p(1,-1,.010),p(1,1,.010),p(-1,1,.010)],n);b.poly([p(1,-1,0),p(-1,-1,0),p(-1,1,0),p(1,1,0)],neg(n))
    b.poly([p(-1,-1,0),p(1,-1,0),p(1,-1,.010),p(-1,-1,.010)],neg(up));b.poly([p(-1,1,.010),p(1,1,.010),p(1,1,0),p(-1,1,0)],up)
    b.poly([p(1,-1,.010),p(1,-1,0),p(1,1,0),p(1,1,.010)],t);b.poly([p(-1,-1,0),p(-1,-1,.010),p(-1,1,.010),p(-1,1,0)],neg(t))
    prints.quad('tag'+i,p(0,.36,.012),t,up,.094,.0367,[1,1,1],n)
  })
  // 平面図の白い半島。高さは写っておらず、隣の腰壁に合わせた推定。
  const {a,b:e,r}=island,l=hypot(e[0]-a[0],e[1]-a[1]),d=[(e[0]-a[0])/l,(e[1]-a[1])/l],n=[-d[1],d[0]],o=[]
  for(let i=0;i<=12;i++){const q=PI/2+PI*i/12;o.push([a[0]+r*(d[0]*cos(q)+n[0]*sin(q)),a[1]+r*(d[1]*cos(q)+n[1]*sin(q)),d[0]*cos(q)+n[0]*sin(q),d[1]*cos(q)+n[1]*sin(q)])}
  for(let i=0;i<=12;i++){const q=-PI/2+PI*i/12;o.push([e[0]+r*(d[0]*cos(q)+n[0]*sin(q)),e[1]+r*(d[1]*cos(q)+n[1]*sin(q)),d[0]*cos(q)+n[0]*sin(q),d[1]*cos(q)+n[1]*sin(q)])}
  b.use([.93,.90,.82],0,1)
  b.sheet(o.length,1,(i,j)=>{const q=o[Math.round(i*o.length)%o.length];return [[q[0],mix(FLOOR,.86,j),q[1]],[q[2],0,q[3]]]})
  b.poly(o.map(q=>[q[0],.86,q[1]]).reverse(),[0,1,0])
  paperCut(b,mobile)
  // 黒いスピーカーと監視カメラ。膜の上の管に付く
  b.use(black,0,1);b.box([-9.02,4.05,4.55],[.07,.10,.07],.4);b.ball([-8.75,4.45,6.6],.075,12)
}

// ② 手すり・水盤の環・声の円盤・灯の列
function vision(b,glow,prints,mobile){
  function rail(points,led){
    b.use([.072,.074,.080],4,2)
    for(const y of [1.05,.87,.69])b.tube(points.map(p=>[p[0],y+FLOOR,p[1]]),y>1?.024:.017,6)
    let next=0,run=0
    const wires=[]
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],l=hypot(q[0]-p[0],q[1]-p[1])
      while(next<=run+l){const t=(next-run)/l,u=mix(p[0],q[0],t),v=mix(p[1],q[1],t);b.box([u,FLOOR+.52,v],[.013,.53,.022],atan2(q[1]-p[1],q[0]-p[0])+PI/2);next+=.62}
      const n=max(1,Math.round(l/.11));for(let k=0;k<n;k++)wires.push([mix(p[0],q[0],k/n),mix(p[1],q[1],k/n)]);run+=l
    }
    wires.push(points.at(-1))
    // 金網は1本ずつ細い線にする
    if(led){
      const m=mobile?2:1
      for(let i=0;i+6<wires.length;i+=m)for(const s of [0,1]){
        const w=wires.slice(i,i+7).map((p,k)=>[p[0],FLOOR+.05+.10*(s?6-k:k),p[1]])
        for(let k=1;k<w.length;k++){const p=w[k-1],q=w[k];b.poly([[p[0],p[1]-.0022,p[2]],[q[0],q[1]-.0022,q[2]],[q[0],q[1]+.0022,q[2]],[p[0],p[1]+.0022,p[2]]])}
      }
    }
  }
  rail(poolRail,true);rail(outerRail,false);rail(stubRail,true)
  // 水盤の縁に沿う細い灯
  const line=[...poolRail].map(p=>[p[0],FLOOR+.012,p[1]])
  b.use([.42,1,1],5,2);b.tube(line,.011,5)
  for(let i=1;i<poolRail.length;i++){
    const p=poolRail[i-1],q=poolRail[i],l=hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/l*.17,(q[0]-p[0])/l*.17]
    glow.use([-1,.42,0]);glow.poly([[p[0]-n[0],FLOOR+.016,p[1]-n[1]],[q[0]-n[0],FLOOR+.016,q[1]-n[1]],[q[0]+n[0],FLOOR+.016,q[1]+n[1]],[p[0]+n[0],FLOOR+.016,p[1]+n[1]]],[0,1,0],[[-1,0],[-1,0],[1,0],[1,0]])
  }
  // 鉄骨に沿う点灯。間隔は会期写真の円弧上の個数から約36cm。
  const {c,r}=rooms.vision,rnd=seeded(5),fns=borders('vision').slice(1)
  for(const n of circles.vision){
    const e=unit([n[2],0,-n[0]]),f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]],count=Math.floor(2*PI*r/.36)
    for(let i=0;i<count;i++){
      const a=2*PI*i/count,d=[0,1,2].map(k=>e[k]*cos(a)+f[k]*sin(a)),p=d.map((v,k)=>c[k]+v*(r-.155))
      if(p[1]<.42||fns.some(q=>q(p)<.12))continue
      const s=rnd(),big=s>.86
      b.use([s,1,1],5,2);b.ball(p,big?.036:.020,6)
      const u=unit([d[2],0,-d[0]]),w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],h=big?.24:.13,q=p.map((v,k)=>v-d[k]*.02)
      glow.use([-1,s,0]);glow.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>q.map((v,k)=>v+(u[k]*x+w[k]*y)*h)),d.map(v=>-v),[[-1,-1],[1,-1],[1,1],[-1,1]])
    }
  }
  // シャボン玉を作る縦の輪と投光器
  hoops.forEach(([u,v,a],i)=>{
    const t=[cos(a),sin(a)],n=[-sin(a),cos(a)],y=.50
    const circle=R=>Array.from({length:32},(_,k)=>{const q=2*PI*k/32;return [u+t[0]*R*cos(q),y+R*sin(q),v+t[1]*R*cos(q)]})
    b.use([.16,.165,.175],4,2);b.tube(circle(.375),.017,6,true)
    b.use([.82,.98,1],1,2);b.tube(circle(.352),.006,5,true)
    b.use([.07,.072,.08],4,2);b.box([u,.09,v],[.26,.055,.075],a);for(const s of [-1,1])b.tube([[u+t[0]*.24*s,.12,v+t[1]*.24*s],[u+t[0]*.31*s,.30,v+t[1]*.31*s]],.016,6)
    const [x,z]=lamps[i],l=hypot(u-x,v-z),d=[(u-x)/l,(v-z)/l]
    b.box([x,.30,z],[.055,.075,.12],atan2(d[1],d[0])-PI/2);b.tube([[x,.03,z],[x,.24,z]],.014,6)
    const e=[x+d[0]*.123,.30,z+d[1]*.123],m=[-d[1],d[0]]
    b.use([.88,1,1],1,2);b.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[e[0]+m[0]*p*.045,e[1]+q*.06,e[2]+m[1]*p*.045]),[d[0],0,d[1]])
    for(const [o,h] of [[e,.42],[[u,.5,v],.72]]){glow.use([.34,.52,.58]);glow.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[o[0]+m[0]*p*h+d[0]*.02,o[1]+q*h,o[2]+m[1]*p*h+d[1]*.02]),[d[0],0,d[1]],[[-1,-1],[1,-1],[1,1],[-1,1]])}
    glow.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[u+p*.95,FLOOR-.028,v+q*.95]),[0,1,0],[[-1,-1],[1,-1],[1,1],[-1,1]])
  })
  // 願いを話しかける円盤
  for(const {p,n} of discs){
    const t=[-n[1],n[0]],y=1.32,o=[p[0]+n[0]*.10,p[1]+n[1]*.10],circle=(R,s=0)=>Array.from({length:36},(_,k)=>{const q=2*PI*k/36;return [o[0]+t[0]*R*cos(q)+n[0]*s,y+R*sin(q),o[1]+t[1]*R*cos(q)+n[1]*s]})
    b.use([.035,.036,.04],4,2);b.tube(circle(.262),.022,8,true);b.tube(circle(.040),.011,6,true)
    b.tube([[o[0],FLOOR+.02,o[1]],[o[0],y-.27,o[1]]],.016,6);b.tube([[o[0],1.02,o[1]],[p[0],1.02,p[1]]],.013,6)
    prints.quad('disc',[o[0]+n[0]*.006,y,o[1]+n[1]*.006],[-t[0],0,-t[1]],[0,1,0],.255,.255,[1,1,1],[n[0],0,n[1]])
  }
}

// ③ 投影、吊り機材、操作台
function future(b,prints,mobile){
  const {c,r}=rooms.future2,R=r-.16,p=projection
  b.use([1,1,1],10,3)
  const d0=[cos(p.el)*cos(p.az),sin(p.el),cos(p.el)*sin(p.az)]
  const fns=[q=>q[1]-p.bottom,q=>side(q,1)-.16,outside('vision'),q=>{const d=unit(q.map((v,i)=>v-c[i]));return d[0]*d0[0]+d[1]*d0[1]+d[2]*d0[2]-cos(p.half)}]
  const nu=mobile?48:80,nv=mobile?20:32,at=(i,j)=>{const a=p.az-1.5+3*i/nu,e=-.12+1.45*j/nv,n=[cos(e)*cos(a),sin(e),cos(e)*sin(a)];return [n.map((v,k)=>c[k]+v*R),n.map(v=>-v)]}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];b.clipped([q[0][0],q[1][0],q[2][0]],[q[0][1],q[1][1],q[2][1]],fns);b.clipped([q[0][0],q[2][0],q[3][0]],[q[0][1],q[2][1],q[3][1]],fns)}
  // 前面へ出る大きな像。実物の写真で題字と年数が読めた2件だけを置く。
  for(const [cell,a,e,h] of [['augment',-1.98,-.02,.50],['quantum',-1.30,-.03,.54]]){
    const n=[cos(e)*cos(a),sin(e),cos(e)*sin(a)],o=n.map((v,k)=>c[k]+v*(R-.05)),t=[-sin(a),0,cos(a)],u=[-sin(e)*cos(a),cos(e),-sin(e)*sin(a)]
    prints.quad(cell,o,t,u,h,h,[1,1,1],n.map(v=>-v))
  }
  const k=consoleArc
  b.use([.045,.046,.052],4,3)
  const ring=(a,q,y)=>[c[0]+q*cos(a),y,c[2]+q*sin(a)]
  b.sheet(28,1,(i,j)=>{const a=mix(k.from,k.to,i);return [ring(a,k.inner,mix(FLOOR,.80,j)),[-cos(a),0,-sin(a)]]})
  b.sheet(28,1,(i,j)=>{const a=mix(k.from,k.to,i);return [ring(a,mix(k.inner,k.outer,j),.80+.13*j),[-cos(a)*.3,.95,-sin(a)*.3]]})
  for(const a of [k.from,k.to])b.poly([ring(a,k.inner,FLOOR),ring(a,k.outer,FLOOR),ring(a,k.outer,.93),ring(a,k.inner,.80)])
  b.use([1,1,1],17,3)
  for(const f of [.2,.5,.8])b.sheet(8,1,(i,j)=>{const a=mix(k.from,k.to,f+(i-.5)*.2);return [ring(a,mix(k.inner+.045,k.outer-.05,j),.817+.103*j),[-cos(a)*.3,.95,-sin(a)*.3]]})
  // 左の画面に出る問い。写真で読めた3行だけを置く
  {const a0=mix(k.from,k.to,.2)-.15/3.92,s=.306,t=[-sin(a0),0,cos(a0)],up=[cos(a0)*cos(s),sin(s),sin(a0)*cos(s)],n=[-cos(a0)*sin(s),cos(s),-sin(a0)*sin(s)]
  for(let i=0;i<3;i++){const y=.103+.034*(1-i),o=ring(a0,k.inner+.045+y,.817+.103*y/.305).map((v,j)=>v+n[j]*.004);prints.quad('ask'+i,o,t,up,.084,.0171,[1,1,1],n)}}
  // 投影機と灯具を吊る黒い弧
  const o=[4.7,3.52,-4.2],arc=Array.from({length:17},(_,i)=>{const a=-2.75+2.35*i/16;return [o[0]+1.45*cos(a),o[1],o[2]+1.45*sin(a)]})
  b.use([.042,.043,.048],4,3)
  for(const q of [0,.16])b.tube(arc.map(v=>[v[0],v[1]+q,v[2]]),.026,6)
  arc.forEach((v,i)=>{
    if(i%4===0){const w=[v[0],c[1]+sqrt(max(.1,(r-.1)**2-(v[0]-c[0])**2-(v[2]-c[2])**2)),v[2]];b.tube([[v[0],v[1],v[2]],w],.006,4)}
    if(i%2)return
    const a=-2.75+2.35*i/16;b.box([v[0],v[1]+.28,v[2]],[.19,.075,.14],a);b.ball([v[0]+.09*cos(a),v[1]-.13,v[2]+.09*sin(a)],.062,10)
  })
  // 天井寄りの小さな投光器
  for(const [u,v,y] of [[7.2,-2.6,4.9],[8.1,-1.4,4.7],[8.6,.2,4.6],[6.0,-1.5,5.6],[3.4,1.2,5.4],[6.8,2.0,5.2]]){
    b.use([.05,.05,.055],4,3);b.tube([[u,y+.22,v],[u,y,v]],.03,8);b.use([1,.97,.88],1,3);b.ball([u,y-.03,v],.024,8)
  }
}

// ④ 円形画・吊り板・記念印の台
function joy(b,prints,mobile){
  const q=picture,at=(x,y,n=0)=>[q.p[0]+q.t[0]*x+q.n[0]*n,q.y+y,q.p[1]+q.t[1]*x+q.n[1]*n],N=[q.n[0],0,q.n[1]],R=q.r
  const cut=points=>points.map(([x,y])=>at(x,y,.03))
  function shape(color,line,n){
    // 円の内側だけを残す
    let p=line.map(v=>[...v])
    for(let i=0;i<48;i++){const a=2*PI*i/48,m=[cos(a),sin(a)],f=v=>R*.999-v[0]*m[0]-v[1]*m[1],o=[];for(let k=0;k<p.length;k++){const s=p[k],e=p[(k+1)%p.length],g=f(s),h=f(e);if(g>=0)o.push(s);if((g>=0)!==(h>=0)){const t=g/(g-h);o.push([mix(s[0],e[0],t),mix(s[1],e[1],t)])}}p=o;if(p.length<3)return}
    const w=[];for(const v of p)w.push([v[0],max(-q.cut,v[1])])
    b.use(color,26,4)
    const v2=w.map(v=>new T.Vector2(...v));for(const f of T.ShapeUtils.triangulateShape(v2,[]))b.poly(f.map(i=>at(w[i][0],w[i][1],n)),N)
  }
  // 人物・鳥を除き、山と草原と吊り縄だけを独自の線で簡略にした背景。
  const S=1.45
  // 空は上ほど濃い。段が目立たない幅で重ねる
  for(let i=0;i<9;i++){const t=i/8,y=1.05-1.05*t;shape([mix(.045,.24,t),mix(.29,.53,t),mix(.70,.84,t)],[[-S,i?y+.02:S],[S,i?y-.02:S],[S,-S],[-S,-S]],.030+i*.0001)}
  shape([.80,.85,.92],[[-S,-.12],[-1.12,.16],[-.98,.28],[-.87,.24],[-.66,.55],[-.58,.60],[-.47,.47],[-.40,.44],[-.27,.23],[-.13,.17],[0,.02],[.18,.13],[.32,.05],[.52,.17],[.74,-.02],[.94,.09],[S,-.1],[S,-S],[-S,-S]],.032)
  for(const f of [[[-.58,.60],[-.50,.33],[-.60,.13],[-.48,-.12],[-.28,-.22],[-.05,-.1],[-.13,.17],[-.27,.23],[-.40,.44]],[[-.98,.28],[-.93,.05],[-1.02,-.17],[-.80,-.2],[-.75,.05],[-.87,.24]],[[.18,.13],[.20,-.04],[.12,-.2],[.32,-.22],[.32,.05]],[[.94,.09],[.88,-.10],[1.0,-.25],[1.3,-.2],[S,-.1]]])shape([.55,.63,.75],f,.033)
  for(const f of [[[-.66,.55],[-.70,.30],[-.83,.10],[-.76,-.09],[-.66,.08],[-.60,.33]],[[-.27,.23],[-.31,.04],[-.22,-.15],[-.12,.02]],[[.52,.17],[.47,-.02],[.60,-.12],[.66,.02]]])shape([.91,.94,.975],f,.034)
  shape([.27,.38,.44],[[-S,-.36],[-1.05,-.24],[-.80,-.30],[-.52,-.24],[-.22,-.33],[.08,-.26],[.44,-.32],[.80,-.24],[S,-.3],[S,-S],[-S,-S]],.035)
  shape([.18,.29,.31],[[-S,-.52],[-1.1,-.42],[-.85,-.50],[-.6,-.44],[-.35,-.54],[-.1,-.48],[.2,-.55],[.5,-.48],[S,-.5],[S,-S],[-S,-S]],.036)
  shape([.30,.48,.36],[[-S,-.90],[-.7,-.84],[0,-.70],[.6,-.47],[S,-.24],[S,-S],[-S,-S]],.037)
  shape([.42,.63,.38],[[-S,-1.08],[-.5,-1.0],[.25,-.82],[.8,-.58],[S,-.40],[S,-S],[-S,-S]],.038)
  shape([.24,.47,.20],[[-S,-1.13],[-.2,-1.1],[.5,-.98],[S,-.72],[S,-S],[-S,-S]],.039)
  for(const [x,y,h] of [[.86,-.46,.42],[1.03,-.40,.50],[.70,-.53,.31]])for(let i=0;i<4;i++)shape([.12+.02*i,.23+.02*i,.19],[[x-.15*h*(1.6-i*.33),y+h*.22*i],[x+.15*h*(1.6-i*.33),y+h*.22*i],[x,y+h*(.22*i+.38)]],.0395+i*.0004)
  // 絵の下端を受ける白い台
  b.use(cream,4,4);{const h=(q.y-q.cut-FLOOR)/2,x=sqrt(R*R-q.cut*q.cut)+.05,a=atan2(q.t[1],q.t[0]);b.box([q.p[0]+q.n[0]*.02,FLOOR+h,q.p[1]+q.n[1]*.02],[x,h,.045],a)}
  // 縄と座板は細い立体にし、画面の手前に出す
  b.use([.55,.42,.17],15,4);b.tube([at(.10,-.60,.055),at(.60,1.12,.055)],.013,6);b.tube([at(.32,-.68,.055),at(.80,1.00,.055)],.013,6)
  b.use([.40,.27,.12],14,4);const s=[at(.02,-.60,.06),at(.38,-.71,.06)];b.tube(s,.03,6)
  // 深い円環。補剛板が放射状に並ぶ
  b.use(steel,4,4)
  const low=asin((q.y-FLOOR)/1.5),arc=(r,n,m=64)=>Array.from({length:m+1},(_,i)=>{const a=mix(-low,PI+low,i/m);return at(r*cos(a),max(FLOOR-q.y,r*sin(a)),n)})
  b.tube(arc(1.335,.045),.030,8);b.tube(arc(1.585,.13),.040,8)
  b.sheet(64,1,(i,j)=>{const a=mix(-low,PI+low,i),x=mix(1.33,1.58,j);return [at(x*cos(a),max(FLOOR-q.y,x*sin(a)),mix(.02,.12,j)),N]})
  b.sheet(64,1,(i,j)=>{const a=mix(-low,PI+low,i);return [at(1.60*cos(a),max(FLOOR-q.y,1.60*sin(a)),mix(-.30,.13,j)),[q.t[0]*cos(a),sin(a),q.t[1]*cos(a)]]})
  for(let i=0;i<=26;i++){const a=mix(-low+.05,PI+low-.05,i/26),t=[cos(a),sin(a)];b.poly([at(1.37*t[0],1.37*t[1],.035),at(1.57*t[0],1.57*t[1],.115),at(1.57*t[0],1.57*t[1],.155),at(1.37*t[0],1.37*t[1],.072)])}
  prints.quad('ring',at(0,0,.165),[q.t[0],0,q.t[1]],[0,1,0],1.60,1.60,[.98,.96,.90],N)
  // 縄で吊った木の解説板。面を手前へ起こしてある
  swings.forEach((w,i)=>{
    const t=[cos(w.a),sin(w.a)],n=[t[1],-t[0]],y=1.20,tilt=.92,up=[-n[0]*cos(tilt),sin(tilt),-n[1]*cos(tilt)],face=[n[0]*sin(tilt),cos(tilt),n[1]*sin(tilt)]
    const p=(x,h,d)=>[w.p[0]+t[0]*x+up[0]*h+face[0]*d,y+up[1]*h+face[1]*d,w.p[1]+t[1]*x+up[2]*h+face[2]*d],H=[.40,.185,.016]
    b.use([.42,.235,.145],14,4)
    const f=(a,m)=>b.poly(a.map(v=>p(v[0]*H[0],v[1]*H[1],v[2]*H[2])),m)
    f([[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],face);f([[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],face.map(v=>-v));f([[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],up);f([[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],up.map(v=>-v));f([[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[t[0],0,t[1]]);f([[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[-t[0],0,-t[1]])
    prints.quad(i?'boardB':'boardA',p(0,0,H[2]+.002),[-t[0],0,-t[1]],up,H[0],H[1],[.97,.95,.90],face)
    b.use([.68,.53,.37],15,4)
    const {c,r}=rooms.joy
    for(const x of [-.31,.31]){
      const a=p(x,.185,.0),top=[a[0],c[1]+sqrt((r-.12)**2-(a[0]-c[0])**2-(a[2]-c[2])**2),a[2]]
      b.tube([top,[a[0],a[1]+.12,a[2]],p(x,.20,.03),p(x,-.20,.03),p(x,-.205,-.03),p(x,.19,-.03),[a[0],a[1]+.12,a[2]]],.0125,8)
      for(let k=0;k<5;k++)b.tube(Array.from({length:12},(_,m)=>{const g=2*PI*m/12;return [a[0]+.026*cos(g),a[1]+.06+k*.019,a[2]+.026*sin(g)]}),.0105,6,true)
    }
  })
  // 膜の配線を通す蛇腹。つるした板の奥に2本、記念印の台の奥に1本
  hose(b,'joy',[106,-6],[101,-13],.13,mobile);hose(b,'joy',[96,-11],[86,-17],.10,mobile);hose(b,'joy',[-21,1],[-19,-12],.12,mobile)
  // 記念印の台。丸い天板、案内板、赤い印2個
  const [u,v]=stamp;b.use([.92,.90,.83],4,4)
  b.lathe(u,v,[[.19,FLOOR],[.19,FLOOR+.02],[.028,FLOOR+.03],[.028,1.0],[.24,1.01],[.24,1.035],[0,1.035]],24)
  const m=unit([rooms.joy.c[0]-u,0,rooms.joy.c[2]-v]),a=atan2(m[2],m[0])-PI/2
  b.use([.94,.92,.84],0,4);b.box([u-m[0]*.13,1.17,v-m[2]*.13],[.105,.145,.004],a)
  for(const x of [-.06,.07]){b.use([.70,.05,.05],0,4);const s=[u-m[2]*x+m[0]*.05,v+m[0]*x+m[2]*.05];b.lathe(...s,[[.026,1.036],[.026,1.058],[.010,1.066],[.010,1.092],[.019,1.10],[.015,1.118],[0,1.12]],12)}
  prints.quad('stamp',[u-m[0]*.125,1.17,v-m[2]*.125],[m[2],0,-m[0]],[0,1,0],.10,.14,[.98,.96,.9],m)
  // 床の吸気口。円形画の手前に2本、写真と同じ黒い格子
  b.use([.02,.02,.022],0,4)
  for(const [x,g] of [[-.72,.12],[.72,-.12]])for(let i=0;i<7;i++){const p=at(x-.42,0,1.0+i*.022-g),e=at(x+.42,0,1.0+i*.022+g);b.poly([[p[0],FLOOR+.004,p[2]],[e[0],FLOOR+.004,e[2]],[e[0]+q.n[0]*.011,FLOOR+.004,e[2]+q.n[1]*.011],[p[0]+q.n[0]*.011,FLOOR+.004,p[2]+q.n[1]*.011]],[0,1,0])}
}

// 売店の丸窓。外膜と内膜を円く抜き、白い環で受けて、光をにじませる膜を1枚張る。
// 膜の向こうは会場の実際の屋外で、景色を描いた板は置かない。
function porthole(b,clear,mobile){
  const w=shopWindow,m=mobile?36:56,N=w.n,back=N.map(v=>-v)
  const ring=(d,q,n=m)=>Array.from({length:n},(_,i)=>{const a=2*PI*i/n;return w.at(d,q*cos(a),q*sin(a))})
  const out=(a,k=0)=>w.t.map((v,i)=>(v*cos(a)+w.up[i]*sin(a))*sqrt(1-k*k)+N[i]*k)
  const R=rooms.shop.outer,rim=q=>sqrt((R+.058)**2-q*q)
  // 室内側の太い管と、膜まで続く筒
  b.use(steel,4,5);b.tube(ring(3.0,w.r+.062),.062,mobile?7:10,true)
  b.sheet(m,1,(i,j)=>{const a=2*PI*i;return [w.at(mix(3.0,rim(w.film),j),w.film*cos(a),w.film*sin(a)),out(a).map(v=>-v)]})
  // 内膜の切り口を押さえる平たい環
  b.sheet(m,1,(i,j)=>{const a=2*PI*i,q=mix(w.film,.90,j);return [w.at(sqrt((R-.145)**2-q*q),q*cos(a),q*sin(a)),back]})
  // 管の継手と、筒に並ぶ締め具
  for(let i=0;i<4;i++){const a=PI*(i+.27)/2,q=w.r+.062;joint(b,w.at(3.0,q*cos(a),q*sin(a)),w.t.map((v,k)=>w.up[k]*cos(a)-v*sin(a)),N,mobile,.75)}
  b.use([.20,.20,.21],4,5)
  for(let i=0;i<(mobile?20:36);i++){const a=2*PI*(i+.5)/(mobile?20:36),e=out(a);b.tube([w.at(3.115,w.film*cos(a),w.film*sin(a)),w.at(3.115,w.film*cos(a),w.film*sin(a)).map((v,k)=>v-e[k]*.012)],.008,5)}
  // 屋外側の白い環。外膜の継ぎ目より前へ出し、縁を外膜まで落とす
  b.use([1,1,1],19,5)
  b.sheet(m,2,(i,j)=>{const a=2*PI*i,q=mix(w.film,w.edge,j);return [w.at(rim(q),q*cos(a),q*sin(a)),out(a,rim(q)/(R+.058))]})
  b.sheet(m,1,(i,j)=>{const a=2*PI*i;return [w.at(rim(w.edge)-.085*j,w.edge*cos(a),w.edge*sin(a)),out(a)]})
  b.use([.30,.31,.32],19,5)
  for(let i=0;i<(mobile?24:40);i++){const a=2*PI*i/(mobile?24:40),q=.905,p=w.at(rim(q),q*cos(a),q*sin(a));b.tube([p,p.map((v,k)=>v+N[k]*.012)],.0105,6);b.poly(Array.from({length:6},(_,k)=>{const g=2*PI*k/6,o=out(g);return p.map((v,z)=>v+N[z]*.0122+o[z]*.0105)}),N)}
  // 張った膜。通路側の写真のとおり、外へわずかに膨らむ
  clear.use([1,1,1],24,5)
  clear.sheet(m,mobile?5:9,(i,j)=>{const a=2*PI*i,q=(w.film-.004)*j,d=rim(w.film)-.02+.075*(1-j*j),l=hypot(1,.19*j);return [w.at(d,q*cos(a),q*sin(a)),out(a).map((v,k)=>(N[k]+v*.19*j)/l)]})
}

// 立体の内装を1つの材へ、透ける部材と印刷・光の暈を別々にまとめる。
function printsBuilder(){
  const b=builder()
  b.quad=(cell,o,t,u,w,h,color,n)=>{
    // 右×上が面の法線と同じ向きでなければ、文字は裏返しになる
    if((t[1]*u[2]-t[2]*u[1])*n[0]+(t[2]*u[0]-t[0]*u[2])*n[1]+(t[0]*u[1]-t[1]*u[0])*n[2]<.5)throw Error('P22 の印刷面が裏返しです '+cell)
    const [x,y,cw,ch]=cells[cell],S=2048,c=[[-1,-1],[1,-1],[1,1],[-1,1]]
    b.use(color,0,0)
    b.poly(c.map(([p,q])=>o.map((v,i)=>v+t[i]*p*w+u[i]*q*h)),n,c.map(([p,q])=>[(x+cw*(p+1)/2)/S,1-(y+ch*(1-q)/2)/S]))
  }
  return b
}
export function buildHall(mobile=false){
  const solid=builder(),glow=builder(),clear=builder(),prints=printsBuilder()
  shells(solid,mobile);collars(solid,mobile);floors(solid);passages(solid)
  values(solid,prints,mobile);vision(solid,glow,prints,mobile);future(solid,prints,mobile)
  displays(solid,clear,prints,mobile);joy(solid,prints,mobile);shopFittings(solid,mobile);porthole(solid,clear,mobile)
  // 売店の鉄骨の脇に3本、窓の下に1本
  for(const [f,t] of [[[-33,10],[-33,1]],[[-33,-2],[-33,-9]],[[-32,-14],[-31,-17]],[[17,-10],[23,-13]]])hose(solid,'shop',f,t,.09,mobile)
  // 入口の黒い幕の文字。幕の端の襞に合わせ、開いた片側へ置く
  const t=tubes.entry,o=place(t,.20,-.97)
  prints.quad('values',[o[0],1.42,o[1]],[t.n[0],0,t.n[1]].map(v=>-v),[0,1,0],.30,.24,[.94,.94,.92],[t.d[0],0,t.d[1]])
  // 水面の上に残る薄い霧
  const c=rooms.vision.c
  for(const y of [.10,.24,.40]){clear.use([1-y,1,1],23,2);const w=pool.map(p=>new T.Vector2(...p));for(const f of T.ShapeUtils.triangulateShape(w,[]))clear.poly(f.map(i=>[w[i].x,y,w[i].y]),[0,1,0])}
  for(const {p,n} of discs){clear.use([.4,1,1],21,2);const q=[p[0]+n[0]*.10,p[1]+n[1]*.10],m=[-n[1],n[0]];clear.poly(Array.from({length:28},(_,i)=>{const a=2*PI*i/28;return [q[0]+m[0]*.25*cos(a),1.32+.25*sin(a),q[1]+m[1]*.25*cos(a)]}),[n[0],0,n[1]])}
  return {solid:solid.geometry(),glow:glow.geometry(),clear:clear.geometry(),prints:prints.geometry(),center:c}
}

// シャボン玉。輪の位置から生まれ、ゆっくり揺れて昇り、上で消える。
const seeds=Array.from({length:30},(_,i)=>{const r=seeded(i*97+11);return {ring:i%3,size:.10+.30*r()**2.2,rise:.17+.16*r(),phase:r()*40,drift:r()*6.28,far:.4+2.3*r()}})
export function bubbleAt(i,time,out){
  const s=seeds[i],h=hoops[s.ring],life=5.4/s.rise,t=((time+s.phase*3)%life+life)%life,y=.5+t*s.rise,q=t/life
  const spread=s.far*sin(min(1,q*1.35)*PI*.5),a=s.drift+.35*sin(time*.21+s.phase)
  const c=rooms.vision.c,room=sqrt(max(.1,(rooms.vision.r-.55)**2-(y-c[1])**2))
  let u=h[0]+spread*cos(a),v=h[1]+spread*sin(a);const d=hypot(u-c[0],v-c[2]),l=min(room,railRadiusSafe)
  if(d>l){u=c[0]+(u-c[0])*l/d;v=c[2]+(v-c[2])*l/d}
  out.u=u;out.y=y;out.v=v
  out.size=s.size*min(1,q*14)*(q>.965?max(0,(1-q)/.035):1)
  return out
}
const railRadiusSafe=3.4

// 外装が戸口に置いた仮の面を、館内が見える間だけ畳む。番号14・15・16は3つの戸口、
// 32と細部の12は売店の幕の簡略形で、同じ位置に立体の幕を置く。
function doorways(scene){
  const group=scene?.getObjectByName?.('スイス館')
  const parts=[]
  for(const [name,pick,count] of [['気泡膜と鉄骨・円窓・館名',k=>k>=14&&k<=16||k===32,384],['締結具と植栽',k=>k===12,1248]]){
    const g=group?.children.find(m=>m.name===name)?.geometry,a=g?.index?.array,uv=g?.attributes.uv
    if(!a?.length||!uv?.array?.length)return null
    const saved=[]
    for(let i=0;i<a.length;i+=3){const k=uv.getX(a[i]);if(pick(k)&&uv.getX(a[i+1])===k&&uv.getX(a[i+2])===k)saved.push([i,a[i+1],a[i+2]])}
    if(saved.length!==count)return null
    parts.push([g,a,saved])
  }
  const hole=windowCut(group)
  let open=false
  return next=>{
    if(open===next)return
    open=next
    hole?.(next)
    for(const [g,a,saved] of parts){
      for(const [i,b,c] of saved){a[i+1]=next?a[i]:b;a[i+2]=next?a[i]:c}
      g.index.needsUpdate=true
    }
  }
}

// 外膜に丸窓の穴をあける。円の内側にある頂点を縁まで寄せ、全体が内側の面は畳む。
// 縁は屋外側の環が覆う。面を足さず、離れたら位置と索引を元の値へ戻す。
function windowCut(group){
  const w=shopWindow,s=rooms.shop.c,parts=[]
  for(const [name,ids,faces,vertices] of [['気泡膜と鉄骨・円窓・館名',[1,13],45108,29939],['締結具と植栽',[27],13272,9368]]){
    const g=group.children.find(m=>m.name===name)?.geometry,a=g?.index?.array,at=g?.attributes.position,uv=g?.attributes.uv
    if(a?.length!==faces*3||at?.array?.length!==vertices*3||!uv?.array?.length)return null
    const inside=new Uint8Array(vertices),moved=[],shut=[],limit=ids[0]===27?w.edge+.02:w.skin
    for(let i=0;i<vertices;i++){
      if(!ids.includes(uv.getX(i)))continue
      const p=[at.array[3*i],at.array[3*i+1],at.array[3*i+2]],r=hypot(p[0]-s[0],p[1]-s[1],p[2]-s[2])
      if(r<3.2||r>3.46)continue
      const [q,d]=w.from(p)
      if(d<0||q>=limit)continue
      inside[i]=1
      if(ids[0]===27)continue
      const k=q>1e-5?p.map((v,j)=>(v-s[j]-w.n[j]*d)/q):w.t,h=sqrt(r*r-limit*limit)
      moved.push([3*i,...p,...k.map((v,j)=>s[j]+w.n[j]*h+v*limit)])
    }
    for(let i=0;i<a.length;i+=3)if(inside[a[i]]&&inside[a[i+1]]&&inside[a[i+2]])shut.push([i,a[i+1],a[i+2]])
    parts.push([g,a,at,moved,shut])
  }
  return next=>{
    for(const [g,a,at,moved,shut] of parts){
      for(const [i,b,c] of shut){a[i+1]=next?a[i]:b;a[i+2]=next?a[i]:c}
      for(const m of moved)for(let j=0;j<3;j++)at.array[m[0]+j]=m[(next?4:1)+j]
      if(shut.length)g.index.needsUpdate=true
      if(moved.length)at.needsUpdate=true
    }
  }
}

export function installHall({meshes,light,mobile}){
  const {solid,glow,clear,prints}=buildHall(mobile),mat=looks(light),sheet=printSheet()
  const count=mobile?18:seeds.length,made=[]
  function add(mesh,name){
    mesh.name='P22 館内 '+name;mesh.userData.group=56
    mesh.position.set(...hallPosition);mesh.rotation.y=hallTurn;mesh.visible=false
    mesh.updateMatrixWorld();meshes.push(mesh);made.push(mesh);return mesh
  }
  const root=add(new T.Mesh(solid,mat.solid),'4室と売店')
  add(new T.Mesh(glow,mat.halo),'灯の暈').renderOrder=3
  add(new T.Mesh(clear,mat.clear),'色板と霧').renderOrder=4
  const sphere=new T.IcosahedronGeometry(1,mobile?3:4),code=sphere.attributes.uv
  for(let i=0;i<code.count;i++)code.setXY(i,22,2)
  const foam=add(new T.InstancedMesh(sphere,mat.bubble,count),'シャボン玉')
  foam.renderOrder=5;foam.frustumCulled=false
  const tint=new T.Color();for(let i=0;i<count;i++)foam.setColorAt(i,tint.setRGB((i*.381966)%1,1,1))
  foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
  add(new T.Mesh(prints,mat.print(sheet)),'印刷').renderOrder=6
  // 4階のハイジカフェ。上にいる間は、見えない地上の4室を描かない。
  const cafe=installCafe({meshes,light,mobile})
  let doors,shown=false,done=false
  const at={},m=new T.Matrix4()
  return {
    floor(x,z,eye){const y=cafe.floor(x,z,eye);return y===undefined?hallFloor(x,z,eye):y},
    update(camera,seconds){
      if(done)return
      cafe.update(camera,seconds)
      const p=camera.position,[u,v]=toHall(p.x,p.z),d=hypot(u,v-2)
      const near=d<(shown?52:48)&&p.y<34&&!cafe.above
      if(!doors&&root.parent)doors=doorways(root.parent)
      if(near!==shown){shown=near;for(const o of made)o.visible=near}
      doors?.(shown)
      const c=rooms.vision.c
      foam.visible=shown&&hypot(u-c[0],v-c[2])<13
      if(!foam.visible)return
      const time=light.uniforms.time?.value??seconds??0
      for(let i=0;i<count;i++){
        bubbleAt(i,time,at);const s=max(.0001,at.size),w=1+.045*sin(time*1.7+i)
        m.makeScale(s*w,s/w,s*w);m.setPosition(at.u,at.y,at.v);foam.setMatrixAt(i,m)
      }
      foam.instanceMatrix.needsUpdate=true
    },
    dispose(){
      if(done)return
      done=true;cafe.dispose();doors?.(false);sheet.dispose();foam.dispose()
    }
  }
}
