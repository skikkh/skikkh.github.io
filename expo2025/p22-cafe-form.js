// 4階カフェと、そこへ上がる赤いホール・昇降機・踊り場の立体。材の番号は U.x、場所の番号は U.y。
import * as T from './lib/three.module.min.js'
import {builder,seeded,unit,cross,mix} from './hall-p22-form.js'
import {F1,F4,CEIL1,CEIL4,entry,hall,stair,staffDoor,cab,liftWall,landing,parapet,heidi,porthole,room,ball,atrium,onBall,ring,beams,
  windows,sill,posts,columns,counter,cabinet,bench,endPanel,tables,seats,letters,lamps,outlets,spots} from './p22-cafe-plan.js'
import {cells,sheetSize} from './p22-cafe-print.js'
const {hypot,cos,sin,PI,sqrt,abs,min,max,ceil,atan2}=Math
export const K={plain:0,lamp:1,film:2,disc:4,pipe:5,floor:6,gloss:7,red:8,redFloor:9,steel:10,slats:11,dark:12,leaf:13,screen:14,shell:15,wood:16,lattice:17,line:18,view:19,digits:20,button:21,glass:30,tint:31}
export const AT={hall:1,cab:2,landing:3,cafe:4}
const white=[.93,.935,.93],grey=[.62,.64,.64],black=[.035,.036,.04],chrome=[.78,.80,.82],crimson=[.70,.055,.155],deep=[.50,.05,.085]

// 壁。o から t の向きへ長さ L。holes は [始,終,下,上]。
function wall(b,o,t,L,y0,y1,n,holes=[]){
  const xs=[...new Set([0,L,...holes.flatMap(h=>[h[0],h[1]])])].filter(x=>x>=0&&x<=L).sort((p,q)=>p-q)
  const ys=[...new Set([y0,y1,...holes.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=y0&&y<=y1).sort((p,q)=>p-q)
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
    const x=(xs[i]+xs[i-1])/2,y=(ys[j]+ys[j-1])/2
    if(holes.some(h=>x>h[0]&&x<h[1]&&y>h[2]&&y<h[3]))continue
    const at=(s,h)=>[o[0]+t[0]*s,h,o[1]+t[1]*s]
    b.poly([at(xs[i-1],ys[j-1]),at(xs[i],ys[j-1]),at(xs[i],ys[j]),at(xs[i-1],ys[j])],n)
  }
}
// 開口の見込み。壁の面から d だけ奥へ
function reveal(b,o,t,[x0,x1,y0,y1],n,d,floor=false){
  const at=(s,h,q)=>[o[0]+t[0]*s-n[0]*q,h,o[1]+t[1]*s-n[2]*q]
  b.poly([at(x0,y0,0),at(x0,y1,0),at(x0,y1,d),at(x0,y0,d)],[t[0],0,t[1]])
  b.poly([at(x1,y0,0),at(x1,y1,0),at(x1,y1,d),at(x1,y0,d)],[-t[0],0,-t[1]])
  b.poly([at(x0,y1,0),at(x1,y1,0),at(x1,y1,d),at(x0,y1,d)],[0,-1,0])
  if(floor)b.poly([at(x0,y0,0),at(x1,y0,0),at(x1,y0,d),at(x0,y0,d)],[0,1,0])
}
const slab=(b,u0,u1,y0,y1,v0,v1)=>b.box([(u0+u1)/2,(y0+y1)/2,(v0+v1)/2],[(u1-u0)/2,(y1-y0)/2,(v1-v0)/2])
const flat=(b,p,y,down=false)=>{const w=p.map(q=>new T.Vector2(...q));for(const f of T.ShapeUtils.triangulateShape(w,[]))b.poly(f.map(i=>[p[i][0],y,p[i][1]]),[0,down?-1:1,0])}
function disc(b,c,r,n,sides=20){
  const s=unit(cross(n,abs(n[1])<.9?[0,1,0]:[1,0,0])),t=cross(n,s)
  b.poly(Array.from({length:sides},(_,i)=>{const a=i/sides*2*PI;return c.map((x,k)=>x+r*(cos(a)*s[k]+sin(a)*t[k]))}),n)
}
const arc=(c,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [c[0]+r*cos(t),c[1]+r*sin(t)]})
// 印刷面。見る人の右が t になるよう、法線と上向きから決める。
export function sheets(){
  const b=builder()
  b.quad=(cell,o,n,w,h,color=[1,1,1])=>{
    const [x,y,cw,ch]=cells[cell],[W,H]=sheetSize,t=unit(cross([0,1,0],n)),c=[[-1,-1],[1,-1],[1,1],[-1,1]]
    b.use(color,0,0)
    b.poly(c.map(([p,q])=>[o[0]+t[0]*p*w/2,o[1]+q*h/2,o[2]+t[2]*p*w/2]),n,c.map(([p,q])=>[(x+cw*(p+1)/2)/W,1-(y+ch*(1-q)/2)/H]))
  }
  return b
}

// ---- 地上の赤いホール ----
function hallForm(b,p){
  const H=AT.hall,{a,t,n,l,s0:o0,s1:o1,h,top}=entry
  // 屋外側の短い壁。外装の面をこの間だけ置き換え、扉の穴をあける。
  b.use([1,1,1],K.slats,0);wall(b,a,t,l,-.03,top,[n[0],0,n[1]],[[o0,o1,F1,h]])
  b.use(deep,K.red,H)
  reveal(b,a,t,[o0,o1,F1,h],[n[0],0,n[1]],.14)
  const ia=[a[0]-n[0]*.14,a[1]-n[1]*.14]
  b.use(crimson,K.red,H)
  wall(b,ia,t,l,F1,CEIL1,[-n[0],0,-n[1]],[[o0,o1,F1,h]])
  // 奥の壁。昇降機と関係者用の扉の開口。
  const o=[hall.u0,hall.v0],L=hall.corner-hall.u0,N=[0,0,1]
  const lift=[cab.door0-hall.u0,cab.door1-hall.u0,F1,F1+cab.doorH],staff=[staffDoor.u0-hall.u0,staffDoor.u1-hall.u0,F1,F1+staffDoor.h]
  wall(b,o,[1,0],L,F1,CEIL1,N,[lift,staff])
  wall(b,[hall.u0,hall.v0],[0,1],ia[1]-hall.v0,F1,CEIL1,[1,0,0])
  // 前面。木の縦材ごしの明かりが入る面は、昇降機の扉への映り込みから読んだ。
  wall(b,[hall.u0+.9,hall.v1],[1,0],hall.u1-hall.u0-.9,F1,CEIL1,[0,0,-1],[[1.0,3.3,.25,2.45]])
  b.use([.9,.9,.86],K.lattice,H);wall(b,[hall.u0+1.9,hall.v1+.1],[1,0],2.3,.25,2.45,[0,0,-1])
  b.use(deep,K.red,H);reveal(b,[hall.u0+.9,hall.v1],[1,0],[1.0,3.3,.25,2.45],[0,0,-1],.1,true)
  // 階段室
  b.use(crimson.map(x=>x*.72),K.red,H)
  wall(b,[hall.u1,-15.6],[0,1],15.6+hall.v1,F1,CEIL1+1.1,[-1,0,0])
  wall(b,[hall.corner,-15.6],[0,1],15.6+hall.v0,F1,CEIL1+1.1,[1,0,0])
  wall(b,[hall.corner,-13.5],[1,0],stair.u0-hall.corner,F1,CEIL1,N)
  wall(b,[stair.u0,-15.6],[1,0],stair.u1-stair.u0,F1,CEIL1+1.1,N)
  for(let i=0;i<11;i++){
    const y=F1+stair.rise*(i+1),v=stair.v-stair.tread*i
    b.use(crimson.map(x=>x*.86),K.redFloor,H);b.poly([[stair.u0,y,v],[stair.u1,y,v],[stair.u1,y,v-stair.tread],[stair.u0,y,v-stair.tread]],[0,1,0])
    b.use(crimson.map(x=>x*.70),K.red,H);b.poly([[stair.u0,y-stair.rise,v],[stair.u1,y-stair.rise,v],[stair.u1,y,v],[stair.u0,y,v]],N)
    b.poly([[stair.u0,F1,v],[stair.u0,y,v],[stair.u0,y,v-stair.tread],[stair.u0,F1,v-stair.tread]],[-1,0,0])
  }
  b.use(crimson,K.red,H);b.tube([[stair.u1-.06,F1+1,stair.v+.1],[stair.u1-.06,F1+2.9,stair.v-2.6]],.024,6)
  b.use(crimson.map(x=>x*.6),K.red,H);b.poly([[hall.corner,CEIL1,hall.v0+.35],[hall.u1,CEIL1,hall.v0+.35],[hall.u1,CEIL1-.62,hall.v0+.35],[hall.corner,CEIL1-.62,hall.v0+.35]],N)
  b.use(grey,K.plain,H);for(const y of [CEIL1-.62,CEIL1-.03])b.box([(hall.corner+hall.u1)/2,y,hall.v0+.36],[(hall.u1-hall.corner)/2,.012,.012])
  // 床と天井
  const plan=[[hall.u0,hall.v0],[hall.u1,hall.v0],[hall.u1,hall.v1],[a[0]+(t[0]*l)-n[0]*.14,hall.v1],[ia[0],ia[1]],[hall.u0,ia[1]]]
  b.use(crimson.map(x=>x*.88),K.redFloor,H);flat(b,plan,F1)
  b.poly([[hall.corner,F1,-13.5],[stair.u0,F1,-13.5],[stair.u0,F1,hall.v0],[hall.corner,F1,hall.v0]],[0,1,0])
  b.poly([[a[0]+t[0]*o0,F1,a[1]+t[1]*o0],[a[0]+t[0]*o1,F1,a[1]+t[1]*o1],[ia[0]+t[0]*o1,F1,ia[1]+t[1]*o1],[ia[0]+t[0]*o0,F1,ia[1]+t[1]*o0]],[0,1,0])
  b.use(crimson.map(x=>x*.62),K.red,H);flat(b,plan,CEIL1,true)
  for(const [u,v] of [[-6,-11],[-4.4,-10.9],[-2.9,-10.9],[-1.3,-10.8]]){b.use([1,.93,.86],K.lamp,H);disc(b,[u,CEIL1-.008,v],.055,[0,-1,0],14)}
  // 昇降機の深い枠、扉の敷居
  gate(b,F1,H,crimson)
  // 関係者用の扉。閉じたまま。扉の小さな文字は読めないので入れない。
  b.use(crimson.map(x=>x*.62),K.gloss,H);slab(b,staffDoor.u0,staffDoor.u1,F1,F1+staffDoor.h,hall.v0-.09,hall.v0-.05)
  b.use(crimson.map(x=>x*.5),K.red,H)
  for(const u of [staffDoor.u0,staffDoor.u1])b.box([u,F1+staffDoor.h/2+.02,hall.v0+.006],[.03,staffDoor.h/2+.02,.02])
  b.box([(staffDoor.u0+staffDoor.u1)/2,F1+staffDoor.h+.02,hall.v0+.006],[(staffDoor.u1-staffDoor.u0)/2,.03,.02])
  b.use(chrome,K.steel,H);b.box([staffDoor.u1-.09,F1+.98,hall.v0-.02],[.055,.011,.012]);b.box([staffDoor.u1-.07,F1+1.08,hall.v0-.04],[.02,.02,.01])
  b.box([(staffDoor.u0+staffDoor.u1)/2,F1+.006,hall.v0-.05],[(staffDoor.u1-staffDoor.u0)/2,.006,.05])
  panel(b,p,F1,0,H)
  p.quad('floors',[-3.42,F1+1.62,hall.v0+.02],N,.17,.27)
  p.quad('guide',[hall.u1-.02,F1+1.52,-11],[-1,0,0],.42,.30)
}
// 乗場の枠。壁の面から扉まで0.33m奥まる。
function gate(b,y,at,color){
  const u0=cab.door0,u1=cab.door1,h=cab.doorH
  b.use(color.map(x=>x*.92),K.gloss,at)
  reveal(b,[u0,liftWall],[1,0],[0,u1-u0,y,y+h],[0,0,1],.33)
  for(const u of [u0,u1])b.box([u+(u===u0?-.02:.02),y+h/2+.02,liftWall+.008],[.02,h/2+.02,.014])
  b.box([(u0+u1)/2,y+h+.02,liftWall+.008],[(u1-u0)/2+.04,.02,.014])
  b.use(chrome,K.steel,at)
  b.poly([[u0,y+.002,liftWall-.30],[u1,y+.002,liftWall-.30],[u1,y+.002,cab.v1],[u0,y+.002,cab.v1]],[0,1,0])
  b.use(black,K.dark,at);for(const v of [-12.6,-12.66])b.box([(u0+u1)/2,y+.002,v],[(u1-u0)/2,.002,.006])
  b.use(color.map(x=>x*.86),K.redFloor,at);b.poly([[u0,y,liftWall],[u1,y,liftWall],[u1,y,liftWall-.30],[u0,y,liftWall-.30]],[0,1,0])
}
// 乗場の操作盤と階の表示器。i は 0 が地上、1 が4階。
function panel(b,p,y,i,at){
  const u=-3.68,v=liftWall+.012
  b.use(chrome,K.steel,at);b.box([u,y+1.36,v],[.047,.40,.012])
  b.use([i,0,0],K.digits,at)
  const f=[[-.032,1.50],[.032,1.50],[.032,1.70],[-.032,1.70]];b.poly(f.map(([a,h])=>[u+a,y+h,v+.014]),[0,0,1],[[0,0],[1,0],[1,1],[0,1]].map(([x,z])=>[K.digits+.4*x,i*10+z*9]))
  for(const [h,k] of [[1.31,i],[1.08,i]]){b.use([k,0,0],K.button,at);b.box([u,y+h,v+.014],[.016,.018,.004])}
  p.quad('access',[u,y+1.20,v+.016],[0,0,1],.036,.036)
}

// ---- かご。y=0 が床 ----
function cabForm(b,p){
  const C=AT.cab,{u0,u1,v0,v1,h}=cab,red=[.80,.022,.10]
  b.use(red,K.red,C)
  wall(b,[u0,v0],[1,0],u1-u0,0,h,[0,0,1]);wall(b,[u0,v0],[0,1],v1-v0,0,h,[1,0,0]);wall(b,[u1,v0],[0,1],v1-v0,0,h,[-1,0,0])
  wall(b,[u0,v1],[1,0],u1-u0,0,h,[0,0,-1],[[cab.door0-u0,cab.door1-u0,0,cab.doorH]])
  b.use(red.map(x=>x*.82),K.redFloor,C);b.poly([[u0,.002,v0],[u1,.002,v0],[u1,.002,v1],[u0,.002,v1]],[0,1,0])
  b.use([.86,.85,.84],K.plain,C);b.poly([[u0,h,v0],[u1,h,v0],[u1,h,v1],[u0,h,v1]],[0,-1,0])
  b.use([1,.97,.92],K.lamp,C);for(const v of [-13.85,-13.1])b.box([(u0+u1)/2,h-.01,v],[.55,.012,.07])
  b.use(black,K.dark,C);for(const [a,c,q] of [[(u0+u1)/2,v0+.006,1],[u0+.006,(v0+v1)/2,0],[u1-.006,(v0+v1)/2,0]])b.box([a,.05,c],q?[(u1-u0)/2,.05,.005]:[.005,.05,(v1-v0)/2])
  // 手すりと、右の壁の横長の操作盤
  b.use(chrome,K.steel,C)
  b.tube([[u1-.06,.80,v0+.12],[u1-.06,.80,v1-.18]],.017,8);b.tube([[u0+.06,.80,v0+.12],[u0+.06,.80,v1-.18]],.017,8)
  b.tube([[u0+.14,.80,v0+.06],[u1-.14,.80,v0+.06]],.017,8)
  for(const u of [u1-.03,u0+.03])for(const v of [v0+.25,v1-.32])b.box([u,.80,v],[.03,.008,.008])
  const m=-13.42,x=u1-.012
  b.box([x,1.08,m],[.008,.17,.36])
  b.use([.02,.02,.022],K.dark,C);b.box([x-.009,1.10,m-.29],[.002,.075,.035])
  b.use([2,0,0],K.digits,C)
  const s=[[-.32,1.12],[-.26,1.12],[-.26,1.18],[-.32,1.18]];b.poly(s.map(([q,y])=>[x-.013,y,m+q]),[-1,0,0],[[1,0],[0,0],[0,1],[1,1]].map(([a,c])=>[K.digits+.4*a,20+c*9]))
  ;['n1','n2','n3','n4'].forEach((c,i)=>{const v=m-.03+i*.095;b.use([4+i,0,0],K.button,C);b.box([x-.010,1.10,v],[.004,.021,.017]);p.quad(c,[x-.017,1.10,v],[-1,0,0],.026,.034)})
  ;['open','close'].forEach((c,i)=>{const y=1.15-i*.075;b.use([9,0,0],K.button,C);b.box([x-.010,y,m-.15],[.004,.021,.017]);p.quad(c,[x-.017,y,m-.15],[-1,0,0],.03,.03)})
}
// 扉1枚。乗場側と、かご側
function leafForm(b,at){
  b.use([.74,.03,.10],K.gloss,at);b.box([.25,cab.doorH/2,0],[.25,cab.doorH/2,.016])
  b.use(chrome,K.steel,at);b.box([.496,cab.doorH/2,0],[.005,cab.doorH/2,.017])
}
// 入口の戸1枚。蝶番が原点、z+ 側が屋外。q は 1 が左、-1 が右。両開きと金物は推定。
function entryLeaf(b,q){
  const L=entry.half-.006,h=entry.h-F1
  b.use([1,1,1],K.slats,0);b.poly([[0,.012,.03],[q*L,.012,.03],[q*L,h-.01,.03],[0,h-.01,.03]],[0,0,1])
  b.use(crimson.map(x=>x*.7),K.gloss,AT.hall);b.box([q*L/2,h/2,0],[L/2,h/2-.012,.026])
  b.use(chrome,K.steel,AT.hall)
  for(const z of [-.07,.075]){b.tube([[q*(L-.09),.85,z],[q*(L-.09),1.25,z]],.011,6);for(const y of [.88,1.22])b.box([q*(L-.09),y,z*.6],[.007,.007,.03])}
}

// ---- 4階の踊り場 ----
function landingForm(b,p,g){
  const R=AT.landing,top=CEIL4,{u0,u1,v1,lobby,rail}=landing
  const wine=[.52,.045,.07],w=heidi
  b.use(wine,K.red,R)
  // 客席との境の壁。左に寄せた縦長の窓が付く扉の開口。
  wall(b,[u1,-15.7],[0,1],15.7+v1,F4-3.4,top,[-1,0,0],[[w.v0+15.7,w.v1+15.7,F4,F4+w.h]])
  // 前面の壁。丸窓
  wall(b,[u0,v1],[1,0],u1-u0,F4,top,[0,0,-1])
  wall(b,[u0,liftWall],[0,1],v1-liftWall,F4,top,[1,0,0])
  const o=[u0,liftWall]
  wall(b,o,[1,0],lobby-u0,F4,top,[0,0,1],[[cab.door0-u0,cab.door1-u0,F4,F4+cab.doorH]])
  gate(b,F4,R,wine.map(x=>x*1.12));panel(b,p,F4,1,R)
  // 階段室。4階から下りる段は見えるだけで、客は通さない。
  b.use(wine.map(x=>x*.72),K.red,R)
  wall(b,[lobby,-15.7],[0,1],15.7+liftWall,F4-3.4,top,[1,0,0]);wall(b,[lobby,-15.7],[1,0],u1-lobby,F4-3.4,top,[0,0,1])
  b.poly([[lobby,F4-3.3,-15.7],[u1,F4-3.3,-15.7],[u1,F4-3.3,rail],[lobby,F4-3.3,rail]],[0,1,0])
  const a0=lobby+.05,a1=parapet.u0-.12
  for(let i=0;i<10;i++){
    const y=F4-.19*(i+1),v=-11.05-.30*i
    b.use(wine.map(x=>x*.9),K.redFloor,R);b.poly([[a0,y,v],[a1,y,v],[a1,y,v-.3],[a0,y,v-.3]],[0,1,0])
    b.use(wine.map(x=>x*.6),K.red,R);b.poly([[a0,y,v],[a1,y,v],[a1,y+.19,v],[a0,y+.19,v]],[0,0,-1])
  }
  b.use(wine.map(x=>x*.8),K.redFloor,R);b.poly([[lobby,F4-1.9,-14.05],[u1,F4-1.9,-14.05],[u1,F4-1.9,-15.7],[lobby,F4-1.9,-15.7]],[0,1,0])
  // 段の付いた腰壁
  b.use(wine.map(x=>x*1.05),K.red,R)
  slab(b,parapet.u0,u1,F4-.3,F4+parapet.h,rail-.12,rail)
  const y0=F4+parapet.low,z0=rail-.12,z1=-14.05,s=[[parapet.u0-.12,y0,z0+.12],[parapet.u0-.12,y0-1.95,z1],[parapet.u0-.12,y0-3.4,z1],[parapet.u0-.12,F4-.3,z0+.12]]
  b.poly(s,[-1,0,0]);b.poly(s.map(([,y,v])=>[parapet.u0,y,v]),[1,0,0]);b.poly([s[0],s[1],[parapet.u0,y0-1.95,z1],[parapet.u0,y0,z0+.12]],[0,.87,-.49])
  b.poly([s[0],s[3],[parapet.u0,F4-.3,z0+.12],[parapet.u0,y0,z0+.12]],[0,0,1])
  b.use(wine.map(x=>x*1.3),K.red,R);b.box([(parapet.u0+u1)/2,F4+parapet.h+.012,rail-.06],[(u1-parapet.u0)/2,.013,.075])
  // 床、天井、幅木、灯
  b.use(wine.map(x=>x*.95),K.redFloor,R)
  b.poly([[u0,F4,liftWall],[lobby,F4,liftWall],[lobby,F4,rail],[u0,F4,rail]],[0,1,0]);b.poly([[u0,F4,rail],[u1,F4,rail],[u1,F4,v1],[u0,F4,v1]],[0,1,0])
  b.poly([[lobby,F4,-11.05],[parapet.u0,F4,-11.05],[parapet.u0,F4,rail],[lobby,F4,rail]],[0,1,0]);b.poly([[u1,F4,w.v0],[room.u0,F4,w.v0],[room.u0,F4,w.v1],[u1,F4,w.v1]],[0,1,0])
  b.use(wine.map(x=>x*.55),K.red,R);b.poly([[u0,top,-15.7],[u1,top,-15.7],[u1,top,v1],[u0,top,v1]],[0,-1,0])
  b.use(wine.map(x=>x*1.12),K.red,R);b.box([(u0+u1)/2,F4+.04,v1-.006],[(u1-u0)/2,.04,.006])
  for(const [u,v] of [[-4.4,-11],[-1.55,-10.3]]){b.use([1,.93,.85],K.lamp,R);disc(b,[u,top-.008,v],.06,[0,-1,0],14)}
  // 扉の枠
  b.use(wine.map(x=>x*.78),K.gloss,R)
  reveal(b,[u1,w.v0],[0,1],[0,w.v1-w.v0,F4,F4+w.h],[-1,0,0],w.u-u1)
  // 扉の面から店の側は白い
  b.use([.84,.85,.82],K.plain,AT.cafe);reveal(b,[w.u,w.v0],[0,1],[0,w.v1-w.v0,F4,F4+w.h],[-1,0,0],room.u0-w.u);b.use(wine.map(x=>x*.78),K.gloss,R)
  for(const v of [w.v0-.02,w.v1+.02])b.box([u1-.008,F4+w.h/2+.015,v],[.016,w.h/2+.015,.02])
  b.box([u1-.008,F4+w.h+.02,(w.v0+w.v1)/2],[.016,.02,(w.v1-w.v0)/2+.04])
  // 丸窓。写真では外が白く飛び、乳白か透明かは分からないので、明るい円として扱う。
  const c=[porthole.u,F4+porthole.y,v1-.012]
  b.use([1,1,1],K.view,R);disc(b,c,porthole.r,[0,0,-1],28)
  b.use([.80,.76,.72],K.plain,R);b.tube(Array.from({length:28},(_,i)=>{const a=i/28*2*PI;return [c[0]+(porthole.r+.01)*cos(a),c[1]+(porthole.r+.01)*sin(a),v1-.012]}),.013,6,true)
  p.quad('escape',[u1-.02,F4+w.h+.125,-10.47],[-1,0,0],.36,.128)
  // 避難経路図は縮小写真で文字が読めないため、紙面だけを置き、図の線は入れない。
  b.use([.86,.86,.84],K.plain,R);b.box([-1.87,F4+1.45,v1-.006],[.12,.10,.004])
}
function heidiLeaf(b,p,g){
  const w=heidi,L=w.v1-w.v0,[s0,s1,y0,y1]=w.slit,z=v=>v-w.v1,red=[.50,.045,.07]
  for(const [x,color,at] of [[-.012,red,AT.landing],[.012,[.80,.79,.72],AT.cafe]]){
    b.use(color,at===AT.cafe?K.plain:K.gloss,at)
    for(const [a,c,d,e] of [[-L+.006,z(s0),.012,w.h-.008],[z(s1),-.004,.012,w.h-.008],[z(s0),z(s1),.012,y0],[z(s0),z(s1),y1,w.h-.008]])
      b.box([x,(d+e)/2,(a+c)/2],[.012,(e-d)/2,(c-a)/2])
    b.use(chrome,K.steel,at);b.box([x*4.4,.96,-L+.115],[.012,.010,.055]);b.box([x*2.6,1.06,-L+.075],[.010,.02,.02])
  }
  b.use(grey,K.plain,AT.cafe);b.box([.05,w.h-.09,-.18],[.028,.028,.12]);b.box([.045,w.h-.03,-.34],[.01,.01,.12])
  g.use([.90,.95,.95],K.glass,AT.cafe);g.poly([[0,y0,z(s0)],[0,y1,z(s0)],[0,y1,z(s1)],[0,y0,z(s1)]],[-1,0,0])
  p.quad('door',[-.0265,1.38,z(-10.53)],[-1,0,0],.165,.046)
}

// ---- 店内 ----
function shellForm(b,g,p,mobile){
  const C=AT.cafe,top=CEIL4,{u0,u1,v0,v1,open,jamb}=room,c=ball.c,R=ball.r,w=heidi
  const a0=Math.asin((open-atrium.c[1])/atrium.r),n=mobile?28:44
  const rim=arc(atrium.c,atrium.r,a0,-PI-a0,n)
  // 床は矩形と、球の張り出し
  const front=arc([c[0],c[2]],R+.02,Math.asin((-9.75-c[2])/(R+.02)),PI-Math.asin((-9.75-c[2])/(R+.02)),36)
  b.use([.90,.905,.90],K.floor,C)
  flat(b,[[u0,v0],[u1,v0],[u1,v1],[front[0][0],v1],...front,[u0,-9.75]],F4)
  // 天井。丸い吹抜けは前の縁まで開く。
  b.use([.88,.89,.875],K.plain,C)
  flat(b,[[u0,v0],[u1,v0],[u1,v1],[jamb,v1],[jamb,open],...rim,[u0,open]],top,true)
  // 吹抜けの円筒壁と、両脇の平らな壁。上端は球の膜に合わせる。
  const lid=(u,v,r=R)=>c[1]+sqrt(max(0,r*r-(u-c[0])**2-(v-c[2])**2))
  b.use(white,K.plain,C)
  b.sheet(n,1,(s,t)=>{const a=a0+(-PI-2*a0)*s,x=[atrium.c[0]+atrium.r*cos(a),atrium.c[1]+atrium.r*sin(a)];return [[x[0],t?lid(...x):top,x[1]],[-cos(a),0,-sin(a)]]})
  const e0=rim[rim.length-1][0],e1=rim[0][0]
  for(const [p0,p1] of [[u0,e0],[e1,8.02]])b.sheet(16,1,(s,t)=>{const u=mix(p0,p1,s);return [[u,t?max(top,lid(u,open)):top,open],[0,0,1]]})
  // 点検口
  b.use([.80,.82,.81],K.plain,C)
  for(const [u,y] of [[.77,14.49],[6.61,14.65]]){const f=[[u-.17,y-.17],[u+.17,y-.17],[u+.17,y+.17],[u-.17,y+.17]].map(([q,h])=>[q,h,open+.012]);b.tube(f,.009,4,true)}
  // 吹出口4つ
  for(const [u,v] of outlets){
    const m=unit([atrium.c[0]-u,0,atrium.c[1]-v]),at=d=>[u+m[0]*d,13.93,v+m[2]*d]
    b.use([.86,.87,.86],K.plain,C);disc(b,at(.02),.098,m,24);b.use(black,K.dark,C);disc(b,at(.026),.074,m,20);b.use(grey,K.plain,C);disc(b,at(.03),.047,m,16);b.use(black,K.dark,C);disc(b,at(.034),.026,m,12)
  }
  // 客席側の壁
  b.use([.86,.875,.86],K.plain,C)
  const dark=[-15.62,-14.78,F4,F4+1.98]
  wall(b,[u0,v0],[0,1],-9.75-v0,F4,top,[1,0,0],[[w.v0-v0,w.v1-v0,F4,F4+w.h],[dark[0]-v0,dark[1]-v0,dark[2],dark[3]]])
  b.use([.16,.17,.18],K.plain,C);slab(b,u0-.05,u0-.02,F4,F4+1.98,dark[0],dark[1])
  b.use([.86,.875,.86],K.plain,C)
  wall(b,[u1,v0],[0,1],v1-v0,F4,top,[-1,0,0])
  wall(b,[jamb,v1],[1,0],u1-jamb,F4,top,[0,0,-1])
  slab(b,jamb-.02,jamb+.42,F4,top,v1-.02,v1-.30);wall(b,[jamb,v1-.3],[0,1],.62,F4,top,[-1,0,0])
  // 球の縁と建物の間を閉じる面
  const edge=y=>c[0]+sqrt(max(0,(R+.03)**2-(y-c[1])**2-(-9.72-c[2])**2))
  b.sheet(1,10,(s,t)=>{const y=mix(F4,top,t);return [[mix(edge(y)-.02,jamb+.01,s),y,-9.70],[0,0,-1]]})
  b.sheet(1,10,(s,t)=>{const y=mix(F4,top,t);return [[mix(2*c[0]-edge(y)+.02,u0,s),y,-9.70],[0,0,1]]})
  for(const q of columns)slab(b,q[0],q[1],F4,top,q[2],q[3])
  for(const [a,e] of posts)slab(b,a,e,F4,top,v0,v0+.35)
  // 後ろの壁と4つの窓。枠は濃い色で、天井の際まで。
  const holes=windows.map(([a,e])=>[a-.04-u0,e+.04-u0,sill,top])
  wall(b,[u0,v0],[1,0],u1-u0,F4,top,[0,0,1],holes)
  b.use([.80,.81,.80],K.plain,C);for(const h of holes)reveal(b,[u0,v0],[1,0],h,[0,0,1],.15,true)
  windows.forEach(([a,e],i)=>{
    b.use(black,K.dark,C)
    const f=v0-.045,m=(a+e)/2,H=(top-sill)/2,y=(top+sill)/2
    for(const u of [a,e])b.box([u,y,f],[.045,H,.035])
    for(const h of [sill+.035,top-.035])b.box([m,h,f],[(e-a)/2,.035,.035])
    if(i)b.box([m,y,f],[.075,H,.036])
    if(i){b.use(grey,K.steel,C);for(const s of [-1,1])b.box([m+s*.05,sill+.45,f+.05],[.010,.055,.014])}
    g.use([.80,.90,.93],K.glass,C);g.poly([[a,sill,f],[e,sill,f],[e,top,f],[a,top,f]],[0,0,1])
  })
  // 天井の器具
  b.use([.60,.62,.61],K.plain,C);for(const [u,v] of [[1.46,-11.75],[7.11,-11.45],[1.05,-13.2],[3.1,-13.2]])disc(b,[u,top-.006,v],.19,[0,-1,0],24)
  for(const [u,v,r] of spots){
    b.use([.90,.905,.89],K.plain,C);b.lathe(u,v,[[r,top],[r,top-.8*r-.02],[r*.86,top-.8*r-.025]],14)
    b.use([1,.94,.84],r>.055?K.lamp:K.plain,C);disc(b,[u,top-.8*r-.026,v],r*.8,[0,-1,0],14)
  }
  for(const [u,v] of [[8.0,-11.42],[.95,-11.35]]){
    b.use([.90,.90,.88],K.plain,C);b.box([u,top-.012,v],[.48,.014,.48]);b.use([.56,.58,.57],K.plain,C);b.box([u,top-.03,v],[.25,.006,.25])
    b.use([.30,.31,.31],K.plain,C);for(const s of [-1,1]){b.box([u+s*.36,top-.028,v],[.03,.004,.27]);b.box([u,top-.028,v+s*.36],[.27,.004,.03])}
  }
  b.use([.80,.81,.80],K.plain,C)
  for(const [u,v,a,e] of [[3.26,-15.05,.62,.12],[5.1,-15.0,.4,.10]]){b.box([u,top-.008,v],[a,.010,e]);b.use(black,K.dark,C);b.box([u,top-.018,v],[a-.05,.003,e*.35]);b.use([.80,.81,.80],K.plain,C)}
  for(const [u,v,a,e] of [[9.71,-10.74,.24,.10],[8.19,-12.64,.46,.30]])b.tube([[u-a,top-.008,v-e],[u+a,top-.008,v-e],[u+a,top-.008,v+e],[u-a,top-.008,v+e]],.012,4,true)
  // 大型画面、点検口3枚、館名
  b.use(black,K.dark,C);slab(b,u1-.09,u1-.02,12.60,13.52,-13.12,-11.44)
  b.use([1,1,1],K.screen,C);b.poly([[u1-.095,12.63,-13.09],[u1-.095,12.63,-11.47],[u1-.095,13.49,-11.47],[u1-.095,13.49,-13.09]],[-1,0,0])
  b.use([.80,.815,.80],K.plain,C)
  for(const v of [-15.35,-14.68,-14.01])b.tube([[u1-.012,12.58,v-.29],[u1-.012,12.58,v+.29],[u1-.012,13.20,v+.29],[u1-.012,13.20,v-.29]],.008,4,true)
  p.quad('swiss',[u1-.015,13.20,-10.86],[-1,0,0],.44,.33)
  b.use([.88,.88,.86],K.plain,C);b.box([u1-.03,12.55,-11.18],[.02,.95,.025])
  // 操作盤と、赤い丸の押しボタン
  b.use([.90,.90,.88],K.plain,C);for(const [y,v,h] of [[12.95,-11.2,.05],[12.80,-11.2,.045]])b.box([u0+.008,y,v],[.008,h,.04])
  b.use([.72,.05,.06],K.gloss,C);disc(b,[u0+.03,12.77,-11.10],.045,[1,0,0],18)
  // 天井際の避難口の印
  p.quad('exit',[u0+.03,F4+w.h+.13,-10.42],[1,0,0],.30,.15)
}
function domeForm(b,p,mobile){
  const C=AT.cafe,c=ball.c,R=ball.film
  b.use([1,1,1],K.film,C)
  const na=mobile?40:64,ne=mobile?14:22,at=(i,j)=>{const a=i/na*2*PI,e=(-3+93*j/ne)*PI/180,d=[cos(e)*sin(a),sin(e),cos(e)*cos(a)];return [d.map((x,k)=>c[k]+R*x),d.map(x=>-x)]}
  const cut=[q=>q[2]+9.72]
  for(let i=0;i<na;i++)for(let j=0;j<ne;j++){
    const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]
    for(const f of [[0,1,2],[0,2,3]]){
      const s=f.map(k=>q[k]),y=min(...s.map(m=>m[0][1]))
      if(y>15.0)b.clipped(s.map(m=>m[0]),s.map(m=>m[1]),[])
      else b.clipped(s.map(m=>m[0]),s.map(m=>m[1]),cut)
    }
  }
  // 屋根より上へ出る後ろ半分。円筒壁の内側から見える高さだけ
  // 大きな円窓。二重の環、内側の灯の線、張った膜
  const A=ring.axis,s=[1,0,0],t=ring.up,on=(d,r,a)=>c.map((x,k)=>x+A[k]*d+r*(sin(a)*s[k]+cos(a)*t[k])),N=mobile?40:64
  const loop=(d,r,q,k=8)=>b.tube(Array.from({length:N},(_,i)=>on(d,r,i/N*2*PI)),q,k,true)
  b.use([1,1,1],K.disc,C)
  b.sheet(N,2,(x,y)=>{const a=x*2*PI,r=ring.r*y;return [on(ring.d+.10*(1-y*y),r,a),A.map(v=>-v)]})
  b.use([.90,.90,.895],K.pipe,C)
  loop(3.79,2.53,.10,mobile?6:10);loop(3.63,2.74,.062,mobile?5:8)
  b.sheet(N,1,(x,y)=>{const a=x*2*PI,q=on(mix(3.86,4.03,y),mix(2.46,2.31,y),a);return [q,unit(A.map((v,k)=>-.7*v-.7*(sin(a)*s[k]+cos(a)*t[k])))]})
  b.use([1,1,1],K.line,C);loop(3.985,2.33,.016,4)
  // 鉄骨と、膜を留める帯
  const smooth=l=>{const o=[],m=mobile?2:3;for(let i=1;i<l.length;i++)for(let j=0;j<m;j++)o.push([mix(l[i-1][0],l[i][0],j/m),mix(l[i-1][1],l[i][1],j/m)]);o.push(l[l.length-1]);return o}
  for(const l of beams){
    const q=smooth(l)
    b.use([.90,.90,.895],K.pipe,C);b.tube(q.map(([a,f])=>onBall(a,f,4.545)),.072,mobile?6:9)
    if(!mobile){b.use([.93,.93,.90],K.pipe,C);b.sheet(q.length-1,1,(x,y)=>{const i=Math.round(x*(q.length-1)),m=onBall(...q[i],4.645),e=onBall(...q[min(i+1,q.length-1)],4.645),f=onBall(...q[max(i-1,0)],4.645),h=unit(m.map((v,k)=>c[k]-v)),w=unit(cross(e.map((v,k)=>v-f[k]),h));return [m.map((v,k)=>v+w[k]*(y-.5)*.13),h]})}
  }
  // 環に絡む蔦。9月の写真で、葉は上半分に多い。
  const r=seeded(56),count=mobile?70:190
  for(let i=0;i<count;i++){
    const a=(r()*2-1)*PI,keep=.35+.65*(.5+.5*cos(a));if(r()>keep)continue
    const o=on(3.66+.12*(r()-.5),2.64+.16*(r()-.5),a),z=.045+.05*r(),d=unit([r()-.5,-.55-r()*.4,r()-.7]),e=unit(cross(d,[r()-.5,r(),1]))
    b.use([.10+.10*r(),.25+.13*r(),.07],K.leaf,C)
    const m=o.map((v,k)=>v-A[k]*.06);b.poly([m,m.map((v,k)=>v+d[k]*z*.5+e[k]*z*.42),m.map((v,k)=>v+d[k]*z),m.map((v,k)=>v+d[k]*z*.5-e[k]*z*.42)],unit(cross(d,e)))
  }
  for(const f of [-1,1]){const o=on(3.60,2.70,f*2.35);p.quad('flag',o,unit([-f*.35,.2,-1]),.17,.17)}
}
function benchForm(b,mobile){
  const C=AT.cafe,c=[ball.c[0],ball.c[2]],{seat:r0,back:r1,top:r2,h,H,from,to}=bench,n=mobile?24:44,a0=from*PI/180,a1=to*PI/180
  const body=[[r0+.17,0],[r0+.17,.30],[r0+.02,.355],[r0,h-.015],[r0+.02,h],[r1-.02,h+.005],[r1+.02,h+.03],[r2-.015,H-.01],[r2+.01,H],[r2+.22,H]]
  b.use(white,K.shell,C)
  for(let i=1;i<body.length;i++){
    const [p,y]=body[i-1],[q,z]=body[i],l=hypot(q-p,z-y),m=[-(z-y)/l,(q-p)/l]
    b.sheet(n,1,(s,t)=>{const a=mix(a0,a1,s),r=mix(p,q,t);return [[c[0]+r*cos(a),F4+mix(y,z,t),c[1]+r*sin(a)],[m[0]*cos(a),m[1],m[0]*sin(a)]]})
  }
  for(const a of [a0,a1])b.poly([...body,[r2+.22,0]].map(([r,y])=>[c[0]+r*cos(a),F4+y,c[1]+r*sin(a)]),[sin(a)*(a===a0?1:-1),0,-cos(a)*(a===a0?1:-1)])
  // 板の継ぎ目
  b.use([.55,.57,.56],K.plain,C)
  for(let i=1;i<9;i++){const a=mix(a0,a1,i/9),q=[1,3,4,5,6,8].map(k=>[body[k][0]-(k<7?.003:0),body[k][1]+.002]);b.tube(q.map(([r,y])=>[c[0]+r*cos(a),F4+y,c[1]+r*sin(a)]),.0035,3)}
  // 右端の低い妻壁
  b.use(white,K.shell,C);slab(b,endPanel.u0,endPanel.u1,F4,F4+endPanel.h,endPanel.v-.05,endPanel.v+.05)
}
function counterForm(b,g,p,mobile){
  const C=AT.cafe,{a,b:e,r,h}=counter,n=mobile?10:16
  const track=q=>[...arc(e,q,-PI/2,PI/2,n),...arc(a,q,PI/2,PI*1.5,n)]
  const side=(q0,y0,q1,y1)=>{const o=track(q0),w=track(q1),N=o.length;b.sheet(N,1,(s,t)=>{const i=Math.round(s*N)%N,x=t?w[i]:o[i],m=x[0]>e[0]?[x[0]-e[0],x[1]-e[1]]:x[0]<a[0]?[x[0]-a[0],x[1]-a[1]]:[0,x[1]-a[1]],l=hypot(...m)||1;return [[x[0],F4+(t?y1:y0),x[1]],[m[0]/l,0,m[1]/l]]})}
  b.use(white,K.shell,C);side(r-.10,0,r-.10,h-.05);side(r,h-.05,r,h)
  flat(b,track(r),F4+h-.05,true);flat(b,track(r),F4+h)
  // 注文を受ける左端。献立の札、箱、支払いの台。縫いぐるみは作らない。
  p.quad('menu',[1.18,F4+h+.13,-12.62],[-.12,0,.99],.17,.25);p.quad('menu2',[1.92,F4+h+.09,-12.70],[-.1,0,.99],.20,.16)
  b.use([.60,.09,.08],K.plain,C);b.box([1.55,F4+h+.09,-12.86],[.10,.09,.07],.2)
  b.use([.62,.64,.66],K.plain,C);b.box([1.12,F4+h+.008,-12.78],[.14,.008,.11],.18);b.use(black,K.dark,C);b.box([1.10,F4+h+.024,-12.77],[.04,.008,.075],.2)
  b.use([.42,.28,.17],K.wood,C);b.box([1.62,F4+h+.03,-13.05],[.36,.012,.12]);b.use([.55,.20,.16],K.plain,C);for(const u of [3.1,3.5])b.box([u,F4+h+.012,-12.95],[.13,.012,.09],.15)
  // 厨房側。窓下の作業台、機械、冷蔵ケース
  b.use(chrome,K.steel,C);slab(b,.95,5.6,F4+.84,F4+.88,-15.86,-15.2);slab(b,.95,5.6,F4+.88,F4+.93,-15.89,-15.86);slab(b,1.0,5.5,F4+.28,F4+.30,-15.8,-15.3)
  for(const u of [1,2.4,3.4,4.5,5.52])for(const v of [-15.28,-15.8])b.tube([[u,F4,v],[u,F4+.84,v]],.02,6)
  b.use([.84,.85,.85],K.plain,C);slab(b,1.05,2.3,F4+.05,F4+.80,-15.82,-15.26);b.use([.34,.35,.36],K.plain,C);slab(b,2.5,3.3,F4+.31,F4+.62,-15.75,-15.35);slab(b,3.55,4.35,F4+.05,F4+.26,-15.75,-15.35)
  b.use(chrome,K.steel,C);b.box([1.68,F4+.72,-15.25],[.55,.012,.012])
  b.use([.075,.075,.08],K.gloss,C);slab(b,4.35,5.05,F4+.88,F4+1.36,-15.75,-15.3);slab(b,4.45,4.95,F4+.92,F4+1.10,-15.3,-15.18)
  b.use(chrome,K.steel,C);slab(b,4.35,5.05,F4+1.36,F4+1.375,-15.75,-15.3);for(const u of [4.55,4.72,4.89])b.tube([[u,F4+1.13,-15.26],[u,F4+1.06,-15.2]],.012,6)
  const cup=(u,y,v,q=.04)=>b.lathe(u,v,[[q*.55,y],[q*.9,y+q*.7],[q,y+q*1.5],[q*.92,y+q*1.5]],8)
  b.use(white,K.shell,C)
  for(let i=0;i<(mobile?4:7);i++)for(let k=0;k<(mobile?1:3);k++)cup(4.42+i*.095,F4+1.38+k*.055,-15.5+.02*(i%2))
  for(let k=0;k<(mobile?2:4);k++)b.lathe(5.28,-15.5,[[.02,F4+.885+k*.04],[.105,F4+.91+k*.04],[.10,F4+.913+k*.04]],14)
  b.use([.30,.31,.33],K.plain,C);slab(b,3.3,3.72,F4+.88,F4+1.18,-15.7,-15.35);b.use([.90,.90,.89],K.plain,C);slab(b,2.2,2.6,F4+.88,F4+1.12,-15.7,-15.3)
  b.use([.16,.17,.17],K.plain,C);slab(b,-.08,.62,F4,F4+1.84,-15.0,-14.2);b.use([.80,.86,.90],K.plain,C);slab(b,-.10,.48,F4,F4+1.42,-13.95,-13.25)
  b.use(black,K.dark,C);disc(b,[-.115,F4+1.92,-14.0],.11,[1,0,0],20);b.use([.90,.90,.88],K.plain,C);disc(b,[-.11,F4+1.92,-14.0],.09,[1,0,0],20)
  // ガラス戸の冷蔵ケース
  b.use([.80,.81,.82],K.plain,C);for(const u of [5.76,6.40])slab(b,u-.02,u+.02,F4,F4+1.80,-15.78,-15.15)
  slab(b,5.76,6.40,F4,F4+.16,-15.78,-15.15);slab(b,5.76,6.40,F4+1.68,F4+1.80,-15.78,-15.13);b.use([.20,.21,.22],K.plain,C);slab(b,5.76,6.40,F4,F4+1.75,-15.80,-15.77)
  b.use(chrome,K.steel,C);for(const y of [.52,.86,1.20])slab(b,5.79,6.37,F4+y,F4+y+.012,-15.74,-15.22)
  const bottle=[[.85,.30,.12],[.20,.42,.22],[.88,.80,.62],[.16,.22,.36],[.62,.12,.12]]
  const rnd=seeded(9);for(const y of [.17,.532,.872,1.212])for(let i=0;i<(mobile?4:7);i++){const f=bottle[Math.floor(rnd()*5)],u=5.84+i*(mobile?.14:.08);b.use(f,K.gloss,C);b.lathe(u,-15.34-.12*(i%2),[[.03,F4+y],[.03,F4+y+.14],[.013,F4+y+.19],[.013,F4+y+.23]],7)}
  g.use([.72,.84,.86],K.glass,C);g.poly([[5.78,F4+.16,-15.14],[6.38,F4+.16,-15.14],[6.38,F4+1.68,-15.14],[5.78,F4+1.68,-15.14]],[0,0,1])
  // 縦型の空調機と額
  b.use([.86,.865,.84],K.plain,C);slab(b,7.08,7.60,F4,F4+1.86,-15.88,-15.50);b.use(black,K.dark,C);for(let i=0;i<5;i++)slab(b,7.13,7.55,F4+1.56+i*.045,F4+1.58+i*.045,-15.50,-15.495)
  b.use([.5,.51,.5],K.plain,C);b.box([7.34,F4+.95,-15.497],[.22,.004,.004]);b.box([7.52,F4+1.2,-15.49],[.008,.05,.01])
  b.use(black,K.dark,C);b.tube([[6.72,13.12,-15.53],[6.98,13.12,-15.53],[6.98,13.42,-15.53],[6.72,13.42,-15.53]],.012,4,true);b.use([.90,.90,.87],K.plain,C);b.poly([[6.72,13.12,-15.535],[6.98,13.12,-15.535],[6.98,13.42,-15.535],[6.72,13.42,-15.535]],[0,0,1])
  // 扉の右の白い戸棚
  const [q0,q1,z0,z1,cy]=cabinet
  b.use([.90,.905,.90],K.shell,C);slab(b,q0,q1,F4,F4+cy,z0,z1);b.use(black,K.dark,C);b.box([q1-.01,F4+.03,(z0+z1)/2],[.012,.03,(z1-z0)/2]);b.box([(q0+q1)/2,F4+cy+.004,(z0+z1)/2],[(q1-q0)/2,.004,(z1-z0)/2])
  b.use([.55,.56,.56],K.plain,C);b.box([q1+.001,F4+cy/2,-11.64],[.003,cy/2-.06,.004]);b.box([q1+.001,F4+1.13,(z0+z1)/2],[.003,.004,(z1-z0)/2-.03])
}
function furniture(b,p,mobile){
  const C=AT.cafe
  for(const {p:[u,v],r,k} of tables){
    const h=k==='high'?1.06:.73,s=mobile?20:32
    b.use(white,K.shell,C);b.lathe(u,v,[[.001,F4+h],[r-.004,F4+h],[r,F4+h-.006]],s);b.use(black,K.dark,C);b.lathe(u,v,[[r,F4+h-.006],[r-.002,F4+h-.018],[.001,F4+h-.018]],s)
    if(k==='wire'){
      const m=mobile?8:14,q=min(.21,r*.5);b.use(chrome,K.steel,C)
      for(let i=0;i<m;i++)for(const w of [1,-1]){const a=i/m*2*PI,e=a+w*1.25;b.tube([[u+q*cos(a),F4+.012,v+q*sin(a)],[u+q*cos(e),F4+h-.018,v+q*sin(e)]],.0045,3)}
      b.use(black,K.dark,C);b.lathe(u,v,[[q+.03,F4],[q+.03,F4+.014],[.001,F4+.02]],20)
    }else if(k==='high'){
      b.use(black,K.dark,C);b.tube([[u,F4+.09,v],[u,F4+h-.018,v]],.034,8)
      for(let i=0;i<4;i++){const a=.45+i*PI/2,d=[cos(a),sin(a)];b.tube([[u,F4+.13,v],[u+d[0]*.10,F4+.085,v+d[1]*.10],[u+d[0]*.33,F4+.035,v+d[1]*.33]],.022,6)}
    }else{
      b.use(chrome,K.steel,C);for(let i=0;i<4;i++){const a=PI/4+i*PI/2,d=[cos(a),sin(a)];b.tube([[u+d[0]*r*.80,F4,v+d[1]*r*.80],[u+d[0]*r*.70,F4+h-.02,v+d[1]*r*.70]],.013,6)}
    }
  }
  // 椅子。前後の輪郭 [前へ,高さ,半幅,反り] に沿って一枚で曲げる。
  const S=[[-.27,0,.245,.10],[-.15,.10,.21,.09],[.02,.19,.18,.06],[.16,.29,.19,.03],[.235,.385,.215,.012],[.215,.44,.225,.0],[.08,.425,.235,-.035],[-.10,.425,.235,-.06],[-.20,.50,.225,-.075],[-.245,.62,.21,-.07],[-.275,.74,.18,-.05],[-.29,.83,.10,-.02]]
  const Q=[[.21,.745,.20,.0],[.12,.765,.215,-.012],[-.04,.755,.215,-.022],[-.15,.77,.21,-.03],[-.195,.86,.205,-.04],[-.215,1.0,.20,-.035],[-.225,1.09,.185,-.02]]
  const bend=(L,[u,v],a,nx,color)=>{
    const f=[cos(a),sin(a)],s=[-f[1],f[0]]
    const at=(i,t)=>{const [x,y,w,d]=L[i],z=(t*2-1),k=z*z;return [u+f[0]*(x-d*k*.6)+s[0]*z*w,F4+y+(i>0&&abs(d)>0?-d*k*.35:0),v+f[1]*(x-d*k*.6)+s[1]*z*w]}
    b.use(color,K.shell,C)
    b.sheet(L.length-1,nx,(x,t)=>{const i=Math.round(x*(L.length-1)),m=at(i,t),e=at(min(i+1,L.length-1),t),g=at(max(i-1,0),t),h=at(i,min(1,t+.2)),q=at(i,max(0,t-.2));return [m,unit(cross(e.map((v,k)=>v-g[k]),h.map((v,k)=>v-q[k])))]})
  }
  for(const s of seats){
    if(s.k==='panton'){bend(S,s.p,s.a,mobile?4:6,[.94,.945,.94]);continue}
    bend(Q,s.p,s.a,mobile?3:5,[.94,.945,.94])
    const f=[cos(s.a),sin(s.a)],q=[-f[1],f[0]],at=(x,y,z)=>[s.p[0]+f[0]*x+q[0]*z,F4+y,s.p[1]+f[1]*x+q[1]*z],foot=[[.20,.19],[.20,-.19],[-.20,-.19],[-.20,.19]]
    b.use(chrome,K.steel,C)
    for(const [x,z] of foot)b.tube([at(x,0,z),at(x*.62,.735,z*.72)],.0095,mobile?4:5)
    const y=.30,w=foot.map(([x,z])=>at(x*(1-.38*y/.735),y,z*(1-.28*y/.735)));for(let i=0;i<4;i++)b.tube([w[i],w[(i+1)%4]],.007,4)
  }
  // 赤い「ス」の腰掛け
  for(const {p:[u,v],a} of letters){
    const f=[cos(a),sin(a)],q=[-f[1],f[0]],at=(x,y,z)=>[u+f[0]*x+q[0]*z,F4+y,v+f[1]*x+q[1]*z]
    b.use([.60,.035,.045],K.gloss,C)
    for(const L of [[[-.215,.325],[.215,.325],[.215,.44],[-.215,.44]],[[.02,.325],[.215,.325],[.16,.22],[-.11,0],[-.215,.09],[-.03,.235]],[[.055,.135],[.125,.195],[.225,.09],[.13,0],[-.01,.082]]]){
      const N=L.length;for(const z of [-.185,.185])b.poly(L.map(([x,y])=>at(x,y,z)),[q[0]*Math.sign(z),0,q[1]*Math.sign(z)])
      for(let i=0;i<N;i++){const m=L[i],e=L[(i+1)%N],d=unit([e[1]-m[1],m[0]-e[0],0]);b.poly([at(...m,-.185),at(...e,-.185),at(...e,.185),at(...m,.185)],[f[0]*d[0],d[1],f[1]*d[0]])}
    }
  }
  // 球を連ねた吊り灯
  const balls=[[-.03,0,.10,0],[-.20,.17,.068,1],[-.30,.46,.105,1],[-.07,.64,.074,1],[.06,.55,.056,0],[.10,.25,.064,1],[.22,.22,.058,1],[.47,.62,.055,1],[.46,.29,.070,0],[-.12,.30,.050,1]]
  for(const {p:[u,v],y,a} of lamps){
    const f=[cos(a),sin(a)],at=(x,h)=>[u+f[0]*x,y+h,v+f[1]*x],lid=ball.c[1]+sqrt(4.47**2-(u-ball.c[0])**2-(v-ball.c[2])**2)
    b.use([.60,.61,.61],K.steel,C)
    b.tube([at(0,0),at(0,lid-y)],.006,5);b.tube([at(-.30,.46),at(.47,.46)],.0055,4);b.tube([at(-.20,.21),at(.22,.21)],.0055,4);b.tube([at(.47,.29),at(.47,.62)],.0055,4);b.tube([at(-.07,.46),at(-.07,.64)],.0055,4)
    for(const [x,h,r,k] of balls){b.use(k?[.86,.62,.24]:[.93,.93,.91],k?K.wood:K.shell,C);b.ball(at(x,h),r,mobile?10:16)}
  }
  // 館の幕の自立看板。絵のハイジは作らず、地色と読めた文字だけ。
  const o=[9.82,-10.90],m=unit([-.43,0,-.90])
  p.quad('banner',[o[0]+m[0]*.02,F4+1.05,o[1]+m[2]*.02],m,.80,2.0)
  b.use([.72,.73,.74],K.steel,C);b.box([o[0],F4+.03,o[1]],[.42,.03,.09],atan2(m[0],-m[2])*-1);b.use([.86,.85,.88],K.plain,C)
  const t=cross([0,1,0],m);b.poly([[-.4,.05],[.4,.05],[.4,2.05],[-.4,2.05]].map(([x,y])=>[o[0]+t[0]*x,F4+y,o[1]+t[2]*x]),m.map(x=>-x))
}

const pack=o=>Object.fromEntries(Object.entries(o).map(([k,b])=>[k,b.size?b.geometry():null]))
export function groundParts(){const b=builder(),p=sheets();hallForm(b,p);return pack({solid:b,prints:p})}
export function cabParts(){const b=builder(),p=sheets();cabForm(b,p);return pack({solid:b,prints:p})}
export function leafParts(at){const b=builder();leafForm(b,at);return b.geometry()}
export function entryParts(q){const b=builder();entryLeaf(b,q);return b.geometry()}
export function heidiParts(){const b=builder(),g=builder(),p=sheets();heidiLeaf(b,p,g);return pack({solid:b,clear:g,prints:p})}
// 店の組み立て。1歩ごとに区切り、昇降機に乗っている間に少しずつ進める。
export function* cafeSteps(mobile=false){
  const b=builder(),g=builder(),p=sheets()
  for(const step of [()=>landingForm(b,p,g),()=>shellForm(b,g,p,mobile),()=>domeForm(b,p,mobile),()=>{benchForm(b,mobile);counterForm(b,g,p,mobile)},()=>furniture(b,p,mobile)]){step();yield}
  return pack({solid:b,clear:g,prints:p})
}
export function cafeParts(mobile=false){
  const work=cafeSteps(mobile);let r;do r=work.next();while(!r.done)
  return r.value
}
