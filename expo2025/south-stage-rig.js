// E15の灯具・音響・配線。機種の区分は利用ガイド p.13。取付位置は南西と北北西の写真2枚で同じ灯具を探し、奥行きまで解いた値。
// 写真で位置が定まったLEDフラッド18台とLEDパー18台だけを置く（計画時の一覧はフラッド14台・パー26台）。映像設備は一覧に無い。
import * as T from './lib/three.module.min.js'
import {ledPar} from './stage-rig.js'
import {deck,ground0,post,radius} from './south-stage-plan.js'
import {kind,tag,black,iron,cream,white,beam} from './south-stage-parts.js'
const V=(...p)=>new T.Vector3(...p),both=[-1,1],Y=V(0,1,0)
const lens=tag(kind.lens,0xd9d6cb),face=tag(kind.flood,0xd8d8d2),rust=tag(kind.paint,0xa4653a)
const pipeTone=tag(kind.paint,0xe2dac8),cable=tag(kind.gear,0x0f1012)
// 梁から離したバトン。48.6mm管、受け金具、点錆。
function batten(m,f,a,b,hang){
 m.tube(a,b,.0243,pipeTone,10)
 const l=a.distanceTo(b),d=b.clone().sub(a).normalize()
 for(let i=0;i<hang.length;i++){
  const p=a.clone().addScaledVector(d,l*hang[i][0]),q=p.clone().setY(hang[i][1])
  beam(f,p,q,.05,.009,cream)
  f.tube(p.clone().addScaledVector(d,-.022),p.clone().addScaledVector(d,.022),.034,cream,9)
 }
 for(let i=0;i<Math.floor(l*1.1);i++){
  const t=(i*.6180339+.17)%1,p=a.clone().addScaledVector(d,l*t)
  f.tube(p,p.clone().addScaledVector(d,.012+.012*((i*7)%3)),.0249,rust,8)
 }
}
// 管に沿わせた配線の束。結束の間でわずかに垂れる。
function harness(m,f,a,b,n=3,sag=.045,shift=0){
 const l=a.distanceTo(b),k=Math.max(1,Math.round(l/.62)),d=b.clone().sub(a).normalize(),side=V(-d.z,0,d.x).normalize()
 for(let j=0;j<n;j++){
  const points=[]
  for(let i=0;i<=k*4;i++){
   const t=i/(k*4),wave=Math.sin(Math.PI*((t*k)%1))
   points.push(a.clone().lerp(b,t).addScaledVector(side,shift+.012*(j-1)+.009*Math.sin(i*1.7+j)).add(V(0,-.027-.009*j-sag*wave*(.55+.3*j)*(.7+.3*Math.sin(Math.floor(t*k)*2.3)),0)))
  }
  m.pipe(points,.0062,cable,side,false,5)
 }
 for(let i=1;i<k;i++){const p=a.clone().lerp(b,i/k);f.tube(p.clone().addScaledVector(d,-.004),p.clone().addScaledVector(d,.004),.038,cable,8)}
}
// 広い発光面を持つ角形の灯具。両側の板で管の下へ吊る。
function flood(m,f,pos,dir,mount,bar){
 const w=dir.clone().normalize(),x=bar.clone().normalize(),y=w.clone().cross(x).normalize()
 if(y.y<0)y.negate()
 const p=(a,b,c)=>pos.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(w,c)
 const ring=(W,H,z)=>[p(-W,-H,z),p(W,-H,z),p(W,H,z),p(-W,H,z)]
 const shell=[ring(.165,.085,-.105),ring(.185,.108,-.07),ring(.185,.108,.035),ring(.176,.126,.05),ring(.176,.126,.085)]
 m.quad(...shell[0],black)
 for(let i=1;i<shell.length;i++)for(let j=0;j<4;j++){const k=(j+1)%4;m.quad(shell[i-1][j],shell[i-1][k],shell[i][k],shell[i][j],black)}
 const rim=ring(.176,.126,.085),mouth=ring(.158,.108,.085),glass=ring(.158,.108,.071)
 for(let j=0;j<4;j++){const k=(j+1)%4;f.quad(rim[j],rim[k],mouth[k],mouth[j],iron);f.quad(mouth[j],mouth[k],glass[k],glass[j],black)}
 // 発光面だけは面内の座標を持たせ、LEDの桝目を描く。
 const i=m.point(glass[0],face,0,0);m.point(glass[1],face,.316,0);m.point(glass[2],face,.316,.216);m.point(glass[3],face,0,.216);m.ids.push(i,i+1,i+2,i,i+2,i+3)
 for(let j=0;j<7;j++)f.quad(p(-.15+j*.05,-.08,-.106),p(-.142+j*.05,-.08,-.128),p(-.142+j*.05,.08,-.128),p(-.15+j*.05,.08,-.106),iron)
 // 吊り板とCクランプ。
 const top=mount.clone().addScaledVector(Y,-.085)
 for(const s of both){
  const pivot=p(s*.2,0,-.01),head=top.clone().addScaledVector(x,s*.2)
  beam(m,pivot.clone().addScaledVector(Y,-.035),head,.07,.008,black)
  f.tube(pivot.clone().addScaledVector(x,-s*.02),pivot.clone().addScaledVector(x,s*.028),.021,iron,8)
 }
 beam(m,top.clone().addScaledVector(x,-.204),top.clone().addScaledVector(x,.204),.07,.009,black)
 f.tube(top,mount.clone().addScaledVector(Y,-.03),.012,iron,6)
 f.tube(mount.clone().addScaledVector(x,-.02),mount.clone().addScaledVector(x,.02),.039,iron,9)
 f.tube(mount.clone().addScaledVector(Y,-.052).addScaledVector(w,-.035),mount.clone().addScaledVector(Y,-.052).addScaledVector(w,.045),.006,iron,5)
 // 本体の背から管へ戻る電源線。
 const from=p(.06,.02,-.12),to=mount.clone().addScaledVector(x,.24),mid=from.clone().lerp(to,.5).addScaledVector(Y,-.09)
 f.pipe(new T.QuadraticBezierCurve3(from,mid,to).getPoints(6),.0052,cable,w.clone().cross(Y).normalize(),false,4)
}
// 横管に載せて二つの鉤で留めた小さな機器箱。隣のフラッドから線が一本入る。
function junction(m,f,p,from){
 const b=p.clone().add(V(0,.135,0))
 m.box(b,.2,.17,.1,black)
 for(const s of both){f.box(p.clone().add(V(s*.075,.03,0)),.022,.07,.05,iron);f.tube(p.clone().add(V(s*.075-.012,0,0)),p.clone().add(V(s*.075+.012,0,0)),.036,iron,9)}
 for(let i=0;i<3;i++)f.box(b.clone().add(V(-.055+i*.055,.02,.053)),.03,.045,.006,iron)
 const end=b.clone().add(V(-.1,-.04,0)),mid=from.clone().lerp(end,.5).addScaledVector(Y,-.16)
 f.pipe(new T.QuadraticBezierCurve3(from,mid,end).getPoints(8),.0065,cable,V(0,0,1),false,5)
}
// 細長いコラム型スピーカー。柱の外側へ腕で張り出す。
function column(m,f,x,q,low,height,yaw,arm){
 const C=Math.cos(yaw),S=Math.sin(yaw),P=(a,y,c)=>V(x+a*C-c*S,y,q+a*S+c*C),y=deck+low+height*.5
 m.box(V(x,y,q),.105,height,.135,black,yaw)
 const g=m.point(P(-.044,deck+low+.02,-.069),tag(kind.mesh,0x1b1c1f),0,0)
 m.point(P(.044,deck+low+.02,-.069),tag(kind.mesh,0x1b1c1f),.088,0)
 m.point(P(.044,deck+low+height-.02,-.069),tag(kind.mesh,0x1b1c1f),.088,height)
 m.point(P(-.044,deck+low+height-.02,-.069),tag(kind.mesh,0x1b1c1f),0,height)
 m.ids.push(g,g+1,g+2,g,g+2,g+3)
 for(const s of [low+.18,low+height-.18]){
  const a=V(arm[0],deck+s,arm[1]),b=P(0,deck+s,.07)
  beam(f,a,b,.035,.05,iron)
  f.tube(a.clone().addScaledVector(Y,-.02),a.clone().addScaledVector(Y,.02),radius+.006,white,18)
 }
}
export function rigging(m,f){
 // 管は梁の内側0.5mほどに回る。灯体の中心はその約0.2m下。
 const h=ground0+4.505,low=ground0+4.6,run=2.2,end=2.62,aim=(a,p,q,y=deck+.3)=>V(p,y,q).sub(a)
 // 四辺の管。交点では一方を勝たせる。
 const west=[V(-run,h,-end),V(-run,h,end)],east=[V(run,h,-end),V(run,h,end)]
 const north=[V(-end,h-.052,-run),V(end,h-.052,-run)],south=[V(-end,h-.052,run),V(end,h-.052,run)]
 for(const [a,b] of [west,east,north,south]){batten(m,f,a,b,[.06,.35,.65,.94].map(t=>[t,low+.02]));harness(m,f,a,b,3,.05)}
 // フラッド。東西に六台ずつ、南と北に三台ずつ。
 for(const s of both)for(const q of [-1.6,-.95,-.32,.4,1.1,1.75]){
  const top=V(s*run,h,q),p=V(s*(run-.05),h-.215,q);flood(m,f,p,aim(p,-s*.7,q*.5),top,V(0,0,1))
 }
 for(const x of [-1.35,.07,1.55]){const top=V(x,h-.052,run),p=V(x,h-.267,run-.05);flood(m,f,p,aim(p,x*.4,-.6),top,V(1,0,0))}
 for(const x of [-1.05,.15,1.75]){const top=V(x,h-.052,-run),p=V(x,h-.267,-run+.05);flood(m,f,p,aim(p,x*.5,.9),top,V(1,0,0))}
 // 北の管に八台のパー。奥の演者へ向く。
 for(const [i,x] of [-2.35,-2.1,-1.7,-1.35,-.75,.95,1.36,2.3].entries()){
  const top=V(x,h-.052,-run),p=V(x,h-.31-.02*(i%3),-run-.06)
  ledPar(m,f,p,aim(p,x*.25+.5*Math.sin(i*2.3),1.2+.5*(i%2),deck+1),top,V(1,0,0),lens)
 }
 // 東西の軒下の管に四台ずつ。管は軒裏の膜のすぐ下に付く。
 for(const [s,x,y,row] of [[-1,-3.93,ground0+3.81,[-1.42,-.58,.37,1.27]],[1,4,ground0+3.72,[-1.23,-.35,.52,1.45]]]){
  const a=V(x,y,-2.6),b=V(x,y,2.15)
  batten(m,f,a,b,[.05,.5,.95].map(t=>[t,ground0+3.93]));harness(m,f,a,b,3,.07)
  f.pipe([b,V(s*3.7,ground0+3.86,2.34),V(s*3.1,ground0+4.02,2.58),V(s*(post+.13),ground0+4.12,2.66)],.009,pipeTone,Y,false,5)
  for(const [i,q] of row.entries()){const top=V(x,y,q),p=V(x-s*.01,y-.21,q);ledPar(m,f,p,aim(p,-s*.2,q*.4+.35*Math.sin(i*3+s),deck+.8),top,V(0,0,1),lens)}
 }
 // 南の妻の外。陸梁から腕を出した短い管に二台。
 {
  const y=ground0+4.54,z=3.15,a=V(-1.3,y,z),b=V(.56,y,z)
  m.tube(a,b,.0243,pipeTone,10)
  for(const x of [-1.12,.38]){beam(f,V(x,y,z),V(x,y-.02,post+.02),.05,.05,cream);f.tube(V(x-.025,y,z),V(x+.025,y,z),.034,cream,9)}
  harness(m,f,a,b,3,.09)
  for(const x of [-.87,.1]){const top=V(x,y,z),p=V(x,y-.22,z+.02);ledPar(m,f,p,aim(p,x*.4,.3,deck+.7),top,V(1,0,0),lens)}
 }
 // 東西の管をつなぐ横管と機器箱。奥行きの位置は、他の管と同じ高さにあるとして南西の写真から求めた。
 {
  const y=h-.1,z=.45
  batten(m,f,V(-run-.12,y,z),V(run+.12,y,z),[[.05,h],[.95,h]])
  junction(m,f,V(-.86,y,z),V(-run+.12,h-.27,.4))
 }
 // 柱から機器への立下り。
 f.pipe([V(-2.6,h-.09,-2.24),V(-2.79,h-.42,-2.5),V(-2.845,3.1,-2.63),V(-2.845,deck+.1,-2.64),V(-2.9,deck+.02,-2.72)],.011,pipeTone,V(1,0,0),false,6)
 f.pipe([V(2.6,h-.09,-2.24),V(2.79,h-.42,-2.5),V(2.845,3.1,-2.63),V(2.845,deck+.1,-2.64),V(2.86,deck+.02,-2.72)],.011,pipeTone,V(1,0,0),false,6)
 // 北の二本の柱に長短二種のコラム型。長い方は北の観客、短い方は東西の外を向く。高さは西と北北西の写真から。
 for(const s of both){
  column(m,f,s*(post+.03),-post-.5,.41,1.56,s*.1,[s*post,-post])
  column(m,f,s*(post+.35),-post-.12,.53,1.0,s*1.4,[s*post,-post])
 }
 // 三枚羽の開閉器と、床へ伏せた差込口。南西柱の配線管の足元。
 f.box(V(-post+.28,deck+.32,post+.13),.1,.14,.055,white)
 for(let i=0;i<3;i++)f.tube(V(-post+.2+i*.088,deck+.012,post+.09),V(-post+.33+i*.07,deck+.012,post+.36),.0065,cable,5)
}
