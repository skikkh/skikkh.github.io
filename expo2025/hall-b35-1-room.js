// B35-1 スシロー未来型万博店。客席、回転レーンと画面、柱梁、吊り下げ照明、緑の壁と天井。
import {F,north,south,pitch,ceiling,rail,rows,lanes,boothZ,postX,postZ,west,windowX,eastBays,screenZ} from './hall-b35-1-plan.js'
import {order,seat37,message,notices,care,pots,number,tag,brand} from './hall-b35-1-print.js'
const {PI,sin,cos,min,max,round,floor,hypot}=Math
export const tone={wood:0xcfa877,pale:0xdcb98a,dark:0x7a5434,post:0xc58f5c,black:0x17171a,hide:0x5a3322,vinyl:0x6c7d8c}
const greens=[0x6f9f45,0x4d8038,0x3c6a34,0x86b552,0x97c063,0x5f8763,0x74925a,0xb4c986]
export function growth(q){
 const {rand,leaf,board,tilted,mobile}=q
 // 壁や梁に沿う葉。n は面の向き、at(u,v) は面上の位置。
 function leaves(n,count,at,size=1){
  const t=[n[2],0,-n[0]]
  for(let i=0;i<count;i++){
   const p=at(rand(),rand()),l=(.06+.09*rand()**2)*size,a=-PI/2+(rand()-.5)*3.4,o=.25+.45*rand(),c=cos(a),s=sin(a)
   const d=[l*(t[0]*c+n[0]*o),l*(s+n[1]*o),l*(t[2]*c+n[2]*o)],e=(rand()-.5)*.9,u=.25+.6*rand()
   if(p[1]+d[1]<.04)d[1]=Math.abs(d[1])
   leaf(p,d,[n[0]+t[0]*e,n[1]+u,n[2]+t[2]*e],l*(.42+.30*rand()),greens[floor(8*rand()**1.25)])
  }
 }
 // 葉先の尖った株。
 function tuft(n,p,r){
  const t=[n[2],0,-n[0]],m=mobile?6:10
  for(let i=0;i<m;i++){const a=2*PI*(i+rand()*.6)/m,l=r*(.7+.5*rand()),c=cos(a),s=sin(a);leaf(p,[l*(t[0]*c*.85+n[0]*.32),l*(s*.85+.12),l*(t[2]*c*.85+n[2]*.32)],[n[0]+t[0]*c*.2,n[1]+.35,n[2]+t[2]*c*.2],r*.17,rand()<.5?0x8fb35a:0x638f43)}
 }
 // 房。壁や梁から斜めに出る切り抜きを2枚重ねる。
 function spray(x,y,z,w,h,r,k,turn=rand()*PI){
  for(let j=0;j<2;j++){const a=turn+j*PI*.45,c=cos(a)*w/2,s=sin(a)*w/2;board([x-c,z-s],[x+c,z+s],y-h,y,r,40,k)}
 }
 // 葉の束。壁に沿って少しずつ傾ける。
 function clump(n,p,r,art,k){
  const t=[n[2],0,-n[0]],a=rand()*2*PI,e=(rand()-.5)*.8,g=(rand()-.35)*.7,c=cos(a)*r,s=sin(a)*r
  const at=(u,v)=>{const x=u*c-v*s,y=u*s+v*c,o=.05+x*e*.5+y*g*.5+r*.3;return [p[0]+t[0]*x+n[0]*o,p[1]+y,p[2]+t[2]*x+n[2]*o]}
  tilted(at(-1,-1),at(1,-1),at(1,1),at(-1,1),art,40,k)
 }
 return {leaves,tuft,spray,clump}
}
export function room(q){
 const {K,mobile,rand,box,flat,wall,face,cushion,lathe,limb,path,leaf,glassWall,board,print,emit,emitGlass}=q
 const {leaves,tuft,spray,clump}=growth(q)
 const H=ceiling-F,r0=rail[0]-F,r1=rail[1]-F,half=pitch/2
 const art={
  order:print(1024,292,order),seat:print(768,219,seat37,.8),message:print(768,219,message,.8),
  blue:print(480,36,notices.blue),yellow:print(480,36,notices.yellow),maker:print(120,20,notices.maker),
  delivery:print(240,90,care.delivery),stop:print(200,76,care.stop),wasabi:print(64,64,pots.wasabi),gari:print(64,64,pots.gari),
  brand:print(96,96,brand),sprig:q.sprig(),clump:q.clump()
 }
 q.lift(F)
 // ── 床。通路は明るいコルク、卓の下は濃い色で、境は割付けに沿って階段状。
 {
  const run=pitch/6,n=Math.ceil((screenZ-north)/run)
  for(let j=0;j<n;j++){
   const z0=north+j*run,z1=min(screenZ,z0+run),o=j%2?.09:0
   const cut=[west,-6.35-o,-2.95+o,-1.8-o,1.6+o,2.75-o,6.15+o,windowX+.35]
   const seat=z0<south+.05
   for(let i=0;i<cut.length-1;i++)flat(cut[i],cut[i+1],z0,z1,0,i%2&&seat?0x6b4730:0xd0a56c,K.cork)
  }
  // 61番の脇に見える緑のマット
  flat(west+.05,-6.62,north+.12,north+1.0,.006,0x1d6b4a,K.mat)
 }
 // ── 天井。黒い面に鉄骨の梁、空調の白い枠、小さな灯。
 flat(west,windowX+.35,north,screenZ,H,0x1b1a1d,K.ceiling,-1,1.4)
 for(const x of [-5.1,-1.25,2.2,5.5])box(x-.14,x+.14,H-.52,H-.18,north,screenZ,0x4a4450,K.ceiling,'nst')
 for(let i=0;i<4;i++){const z=north+1.9+i*3.3;box(west,windowX+.3,H-.32,H-.12,z-.09,z+.09,0x3a3540,K.ceiling,'ewt')}
 for(const [x,z]of [[-3.2,-2.2],[-3.2,4.4],[.5,1.2],[.5,6.9],[3.9,-1.8],[4,4.6]]){
  box(x-.42,x+.42,H-.10,H-.06,z-.42,z+.42,0xd9d7d2,K.paint,'t');flat(x-.33,x+.33,z-.33,z+.33,H-.103,0x2a292c,K.paint,-1)
 }
 for(let i=0;i<(mobile?10:22);i++){const x=-6.6+((i*2.63)%13.4),z=north+.8+((i*1.87)%12.2);lathe(x,z,[[H-.012,0],[H-.012,.055]],0xfff0d2,8,K.lamp)}
 // ── 奥の壁。上は緑、下は幅広の配膳口（奥は暗いまま）、右は楕円窓の扉。
 {
  const z=north
  wall([west,z+.03],[-5.05,z+.03],0,2.0,0x3d5a2a,K.moss,1)
  wall([-5.05,z],[6.2,z],0,1.02,tone.wood,K.wood,1.8)
  box(-5.05,6.2,1.02,1.06,z-.02,z+.10,tone.pale,K.wood,'n')
  wall([-5.05,z-.7],[6.2,z-.7],1.06,1.96,0x141517,K.paint)
  flat(-5.05,6.2,z-.7,z,1.06,0x3a3a3c,K.metal);flat(-5.05,6.2,z-.7,z,1.96,0x111113,K.paint,-1)
  for(const x of [-5.0,-2.95,-1.8,1.6,2.75,6.15])box(x-.05,x+.05,1.06,1.96,z-.03,z+.05,tone.post,K.post,'tb')
  box(-5.05,6.2,1.96,2.06,z-.02,z+.09,0x232021,K.paint,'n')
  wall([6.2,z],[windowX+.35,z],0,2.1,0x1b1c20,K.paint)
  for(const [a,b]of [[6.27,6.70],[6.72,7.15]]){
   box(a,b,.02,2.02,z,z+.04,0x23252b,K.metal,'n')
   const c=(a+b)/2,m=mobile?10:16
   for(let i=0;i<m;i++){const p=2*PI*i/m,p1=2*PI*(i+1)/m;face([c,1.45,z+.045],[c+.085*cos(p),1.45+.19*sin(p),z+.045],[c+.085*cos(p1),1.45+.19*sin(p1),z+.045],null,0x7f93a4,K.metal);limb([c+.09*cos(p),1.45+.195*sin(p),z+.045],[c+.09*cos(p1),1.45+.195*sin(p1),z+.045],.008,.008,0x101114,K.metal,3)}
   box(a+.03,b-.03,.10,.32,z+.04,z+.045,0x9a9da2,K.metal,'n')
  }
  wall([west,z+.06],[windowX+.35,z+.06],2.02,H,0x3a5628,K.moss,1.2)
  flat(west,windowX+.35,z,z+.06,2.02,0x20301a,K.moss,-1)
 }
 // ── 西の壁。胸の高さから上へ張り出す緑、下は黒い板と縦に伸びる蔦。
 const wx=west+.08
 wall([wx,8.5],[wx,north],1.25,H,0x3a5628,K.moss,1.2);flat(west,wx,north,8.5,1.25,0x16200f,K.moss,-1)
 wall([west,8.5],[west,north],0,1.25,0x101012,K.paint)
 box(west,west+.05,0,.05,north,8.5,0x3f5c2a,K.moss,'wb')
 // ── 西通路の南端の緑と、入口側へ続く壁。
 wall([-6.35,8.5],[west,8.5],0,H,0x3a5628,K.moss,1.2)
 wall([-2.2,8.5],[-6.35,8.5],0,2.25,tone.wood,K.wood,1.4);wall([-2.2,8.5],[-6.35,8.5],2.25,H,0xc3a47c,K.wave,1.4)
 box(-6.41,-6.29,0,H,8.38,8.5,tone.post,K.post,'s')
 // ── 東の窓。室内側の木の方立、中段の横木、木製ブラインド。
 {
  const x=windowX+.10,drop=[1.95,2.35,1.55,1.95,2.75,1.95,1.35],bays=eastBays.filter(z=>z<9&&z>north-.1)
  box(windowX,windowX+.14,r0,r1,north,screenZ,tone.wood,K.wood)
  for(const z of bays)box(windowX-.02,windowX+.13,0,H,z-.045,z+.045,tone.pale,K.post,'tb')
  const edge=[screenZ,...bays]
  for(let i=0;i<edge.length-1;i++){const a=edge[i]-.05,b=edge[i+1]+.05;if(a-b<.3)continue
   // 見る人は店内から東を向くので、左が北
   wall([x,b],[x,a],r1+.02,H-.05,0xc99a62,K.slat,1.2);wall([x,b],[x,a],drop[i%7],r0-.02,0xc99a62,K.slat,1.2);box(x-.02,x+.02,drop[i%7]-.03,drop[i%7],b,a,0xa87a48,K.wood)
  }
  // 厨房側の窓は内側が板で塞がって見える。
  wall([7.45,-14.1],[7.45,north-.02],0,H+.3,0x1d1f22,K.paint,3)
 }
 emit('客席の床と壁')
 // ── 卓、長椅子、レーン。レーンごとに1つの塊にする。
 function bench(X,zp,s,brown,tall,last){
  const B=o=>zp+s*o
  box(X(.10),X(1.28),0,.33,B(.025),B(.42),tone.wood,K.wood,'tb')
  cushion(X(.04),X(1.29),.33,.44,B(.05),B(.515),.03,brown?tone.hide:tone.vinyl,brown?K.hide:K.vinyl)
  if(last){cushion(X(.02),X(1.29),.44,.95,B(-.02),B(.12),.05,tone.vinyl);return}
  if(!brown){cushion(X(.04),X(1.29),.44,.925,B(.02),B(.112),.022,tone.vinyl);cushion(X(.04),X(1.29),.935,1.265,B(.02),B(.118),.022,tone.vinyl);return}
  // 縦に縫った革。1本ごとに丸みを付ける。
  const y0=.44,y1=tall?1.66:1.275,n=8,w=1.25/n,zv=(a,b)=>[a*(X(1)>X(0)?1:-1),0,b*s]
  for(let i=0;i<n;i++){
   const a=.04+i*w,m=a+w/2,b=a+w
   for(const [p,o,q0,u,g,h]of [[a,.075,-.85,m,.112,0],[m,.112,0,b,.075,.85]])
    face([X(p),y0,B(o)],[X(u),y0,B(g)],[X(u),y1,B(g)],[X(p),y1,B(o)],tone.hide,K.hide,[[p,0],[u,0],[u,y1-y0],[p,y1-y0]],[zv(q0,.6),zv(h,.6),zv(h,.6),zv(q0,.6)])
  }
  box(X(.04),X(1.29),y1,y1+.02,B(.0),B(.085),tone.hide,K.hide,'b')
  box(X(.03),X(.045),y0,y1,B(.0),B(.08),tone.hide,K.hide,'tb')
 }
 function table(X,z,n,d){
  // 通路側の2つの角を丸める。
  const a=.07,b=1.24,w=.33,r=.05,c=(a+b)/2
  const ring=[];for(const i of [0,1,2])ring.push([a+r-r*cos(i*PI/4),-w+r-r*sin(i*PI/4)]);ring.push([b,-w],[b,w]);for(const i of [2,1,0])ring.push([a+r-r*cos(i*PI/4),w-r+r*sin(i*PI/4)])
  ring.forEach((p,i)=>{const e=ring[(i+1)%ring.length],u=[[c,0],[p[0],p[1]],[e[0],e[1]]]
   face([X(c),.70,z],[X(p[0]),.70,z+p[1]],[X(e[0]),.70,z+e[1]],null,tone.pale,K.wood,u,[[0,1,0],[0,1,0],[0,1,0]])
   face([X(p[0]),.662,z+p[1]],[X(e[0]),.662,z+e[1]],[X(e[0]),.70,z+e[1]],[X(p[0]),.70,z+p[1]],tone.wood,K.wood)})
  flat(min(X(a),X(b)),max(X(a),X(b)),z-w+.02,z+w-.02,.662,tone.dark,K.wood,-1)
  limb([X(.33),0,z],[X(.33),.662,z],.029,.029,tone.black,K.metal,mobile?6:10)
  board([X(a)-d*.003,z-d*.02],[X(a)-d*.003,z+d*.02],.664,.698,n.tag)
 }
 function setting(X,V,d){
  // 卓の奥の調味料、給湯の蛇口、わさびとがり。
  box(X(1.09),X(1.20),.70,.765,V(-.25),V(-.045),tone.black,K.metal,'b')
  const seg=mobile?5:8
  for(const [v,cap,body,h]of [[-.21,0x1b1b1c,0xe6dfcf,.185],[-.145,0xe0862c,0x2f8a45,.170],[-.082,0xd9912f,0xd8b27a,.150]])
   lathe(X(1.145),V(v),mobile?[[.765,.026,0xe9e2d2],[.765+h*.6,.026,0xe9e2d2],[.765+h*.8,.012,body],[.765+h,.012,cap]]:[[.765,.024,body],[.775,.027,0xe9e2d2],[.765+h*.55,.027,0xe9e2d2],[.765+h*.62,.025,body],[.765+h*.80,.012,body],[.765+h*.82,.014,cap],[.765+h,.013,cap],[.765+h,0,cap]],body,seg)
  const x=X(1.17),v=V(.005)
  if(mobile)limb([x,.70,v],[x,.85,v],.012,.010,0x8b8d90,K.metal,4)
  else{lathe(x,v,[[.70,.026],[.715,.022],[.74,.018],[.75,.010]],0x6f7175,8,K.metal);path([[x,.74,v],[x,.845,v],[x-d*.018,.868,v],[x-d*.045,.862,v],[x-d*.055,.835,v]],.0085,0xa5a7aa,K.metal,6);path([[x,.728,V(-.045)],[x,.728,V(.045)]],.012,0x55575b,K.metal,6)}
  lathe(X(1.14),V(.085),[[.70,.034],[.775,.034],[.782,.030],[.784,0]],0x2a2522,mobile?5:9,K.metal)
  for(const [a,b,h,r]of [[.125,.195,.075,art.wasabi],[.20,.285,.105,art.gari]]){box(X(1.09),X(1.18),.70,.70+h,V(a),V(b),0x231e1a,K.metal,'b');board([X(1.088),V(a+.004)],[X(1.088),V(b-.004)],.703,.70+h*.9,r)}
 }
 lanes.forEach((lane,li)=>{
  const pair=rows.filter(r=>Math.abs(r.x1-lane.a)<.01||Math.abs(r.x0-lane.b)<.01)
  for(const r of pair){
   const d=-r.aisle,edge=d>0?r.x0:r.x1,X=t=>edge+d*t,L=u=>lane.x-d*(.4-u),side=(u,z0,z1)=>d>0?[[L(u),z0],[L(u),z1]]:[[L(u),z1],[L(u),z0]]
   for(let k=1;k<8;k++){
    const z=boothZ(k),zn=z-half,V=v=>z+d*v,first=k===1,n={tag:print(40,40,tag(r.n*10+k))}
    box(X(0),X(1.30),0,first&&r.brown?1.68:1.30,zn-(first?0:.025),zn+.025,tone.wood,K.wood,'b')
    bench(X,zn,1,r.brown,first);if(!first)bench(X,zn,-1,r.brown)
    if(k===7){bench(X,south,-1,r.brown,false,true);box(X(.02),X(1.30),0,.90,south+.02,south+.04,tone.wood,K.wood,'nb')}
    if(r.brown&&!first){
     box(X(0),X(.05),1.30,1.75,zn-.025,zn+.025,tone.wood,K.wood,'b');box(X(1.25),X(1.30),1.30,1.75,zn-.025,zn+.025,tone.wood,K.wood,'b');box(X(.05),X(1.25),1.71,1.75,zn-.02,zn+.02,tone.wood,K.wood,'ew')
     glassWall(X(.05),zn,X(1.25),zn,1.30,1.71,2)
    }
    {const a=X(.09),b=X(.26),y=1.02;board([min(a,b),zn+.126],[max(a,b),zn+.126],y,y+.17,print(84,84,number(r.n*10+k)))}
    table(X,z,n,d);setting(X,V,d)
    // レーン側。受け台、下がり板、画面、注意書き。
    const f=(u,a,b,y0,y1,c,s)=>wall([L(u),V(a)],[L(u),V(b)],y0,y1,c,s)
    box(L(.02),L(.15),.82,.945,V(-.42),V(.30),tone.pale,K.wood,'b')
    face([L(.035),.950,V(-.40)],[L(.035),.950,V(.28)],[L(.17),.962,V(.28)],[L(.17),.962,V(-.40)],0xf3dfe2,K.belt,[[0,0],[.68,0],[.68,.13],[0,.13]])
    board([L(.018),V(-.38)],[L(.018),V(-.20)],.848,.916,art.delivery);board([L(.018),V(.13)],[L(.018),V(.27)],.850,.903,art.stop)
    f(.27,-half,-.30,1.165,1.33,0xe39a68,K.wood);f(.265,-.30,.36,1.235,1.33,0xe8a672,K.wood);f(.27,.36,half,1.165,1.33,0xe39a68,K.wood)
    box(L(.17),L(.262),1.225,1.30,V(-.44),V(-.19),0xe9ab52,K.wood)
    const u=.4-.068,screen=r.n*10+k===37?art.seat:(r.n===4||r.n===5)&&k%3===1?art.message:art.order
    board([L(u-.004),V(-.709)],[L(u-.004),V(.709)],1.43,1.834,screen,30)
    if(!mobile)for(const [a,b,y0,y1]of [[-.80,.80,1.834,1.885],[-.80,.80,1.375,1.43],[-.80,-.709,1.43,1.834],[.709,.80,1.43,1.834]])box(L(.35),L(u-.012),y0,y1,V(a),V(b),tone.wood,K.wood,'')
    board([L(u-.014),V(-.038)],[L(u-.014),V(.038)],1.392,1.405,art.maker,40)
    box(L(u-.02),L(.35),1.328,1.362,V(-.185),V(.185),tone.black,K.metal,'')
    board([L(.347),V(-.41)],[L(.347),V(-.195)],1.335,1.354,art.blue);board([L(.347),V(.195)],[L(.347),V(.41)],1.335,1.354,art.yellow)
   }
   const rise=(u,y0,y1,c,s)=>{const [p,e]=side(u,north,south+.04);wall(p,e,y0,y1,c,s,1.74)},deck=(u0,u1,y,c,s)=>flat(min(L(u0),L(u1)),max(L(u0),L(u1)),north,south+.04,y,c,s,1,1.74)
   rise(0,0,.82,tone.wood,K.wood);deck(0,.12,.82,tone.pale,K.wood);rise(.12,.82,.935,tone.pale,K.wood);deck(.12,.17,.935,tone.pale,K.wood)
   face([L(.17),.926,north-.5],[L(.17),.926,south],[L(.375),.926,south],[L(.375),.926,north-.5],0xf0d2d8,K.belt,[[0,0],[south-north+.5,0],[south-north+.5,.2],[0,.2]])
  }
  // 両側で共有する仕切り、画面を収める木の壁、南の端
  box(lane.x-.014,lane.x+.014,.92,.950,north-.5,south,0xe9b4bb,K.lamp,'b')
  box(lane.x-.05,lane.x+.05,1.33,1.92,north,south+.04,tone.wood,K.wood)
  box(lane.a,lane.b,0,li===2?1.0:1.36,south+.0,south+.05,tone.wood,K.wood,'b')
  box(lane.x-.09,lane.x+.09,1.0,1.92,south+.0,south+.05,tone.wood,K.wood)
  wall([lane.a,north+.003],[lane.b,north+.003],1.06,1.92,0x101012,K.paint)
  emit('レーンと卓 '+(li+1))
 })
 // ── 杉の柱と梁、細い張線
 for(const x of postX)for(const z of postZ)box(x-.066,x+.066,0,r1+.22,z-.066,z+.066,tone.post,K.post,'b')
 for(const z of postZ)box(west+.1,windowX,3.46,3.70,z-.045,z+.045,tone.post,K.wood,'ew')
 for(const x of postX)box(x-.045,x+.045,3.45,3.69,north,screenZ-.05,tone.post,K.wood,'n')
 {
  const wire=(a,b,c,d,e,f)=>limb([a,b,c],[d,e,f],.004,.004,0xb9b6b0,K.metal,3)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){if((i+j)%2)continue;const a=postX[i],b=postX[i+1],c=postZ[j],d=postZ[j+1];wire(a,3.78,c,b,3.78,d);wire(b,3.80,c,a,3.80,d)}
  for(const z of [postZ[0],postZ[2]])for(const i of [0,2]){wire(postX[i],3.72,z,postX[i+1],H-.05,z);wire(postX[i+1],3.72,z,postX[i],H-.05,z)}
 }
 for(const [x,i]of [[postX[0],0],[postX[0],2],[postX[2],1]]){const z=postZ[i];board([x-.069,z-.045],[x-.069,z+.045],1.86,1.95,art.brand,40)}
 // 天井から下がる黒い釣鐘形の器具
 for(const [x,z]of [[-6.75,5.9],[-2.35,-.2],[2.2,3.3],[6.65,.9],[-2.4,6.9],[2.2,8.1]]){
  lathe(x,z,[[2.93,0,0x3a3a3c],[2.93,.19,0x2a2a2c],[2.96,.225],[3.10,.20],[3.24,.12],[3.28,.03]],tone.black,mobile?9:16,K.metal);limb([x,3.28,z],[x,H,z],.012,.012,tone.black,K.metal,4)
 }
 emit('柱と梁')
 // ── 提灯形の灯。柱、梁、互いの間を避けて高さを散らす。
 {
  const want=mobile?60:110,at=[]
  for(let tries=0;tries<4000&&at.length<want;tries++){
   const x=west+.55+rand()*(windowX-west-1.0),z=north+.45+rand()*(screenZ-north-.8)
   if(postX.some(p=>Math.abs(p-x)<.24)||postZ.some(p=>Math.abs(p-z)<.24)||at.some(p=>hypot(p[0]-x,p[1]-z)<(mobile?.95:.80)))continue
   at.push([x,z,2.30+1.05*rand()])
  }
  for(const [x,z,y]of at){
   lathe(x,z,mobile?[[y,0],[y,.055],[y+.03,.076],[y+.115,.074],[y+.15,.03]]:[[y,0],[y,.052],[y+.018,.070],[y+.055,.079],[y+.10,.078],[y+.132,.066],[y+.145,.04],[y+.148,0]],0xf2e6bf,mobile?8:12,K.cup)
   limb([x,y+.14,z],[x,H,z],.0035,.0035,0x1a1a1b,K.metal,3)
  }
  room.lights=at.length
 }
 emit('吊り下げ照明')
 // ── 緑。壁の葉、株、房と、梁に沿う蔦と垂れる房。
 {
  const m=mobile?.36:1,area=[
   [[1,0,0],(8.5-north)*(H-1.25),(u,v)=>[wx+.02*rand(),1.22+v*(H-1.25),north+u*(8.4-north)]],
   [[0,0,1],(windowX-west)*(H-2.05),(u,v)=>[west+.1+u*(windowX-west),2.03+v*(H-2.1),north+.07]],
   [[0,0,1],1.2*2,(u,v)=>[west+.1+u*.9,.12+v*1.93,north+.04]],
   [[0,0,-1],1*H,(u,v)=>[west+.08+u*.92,.12+v*(H-.2),8.48]]
  ]
  for(const [n,s,at]of area){
   leaves(n,round(s*80*m),at)
   for(let i=0;i<s*(mobile?9:17);i++)clump(n,at(rand(),rand()),.13+.09*rand(),art.clump[rand()<.62?0:1],[0xffffff,0xe6f2c8,0xcfe3c6,0xb7cda6][floor(4*rand())])
   for(let i=0;i<s*(mobile?.5:1.1);i++){const p=at(rand(),rand());tuft(n,p,.13+.13*rand())}
   for(let i=0;i<s*(mobile?1:2.6);i++){const [x,y,z]=at(rand(),rand());spray(x+n[0]*.05,y+.1,z+n[2]*.05,.18,.24+.22*rand(),art.sprig[floor(2*rand())],[0xffffff,0xd8f0b0,0xfff0a0][floor(3*rand())],n[0]?0:PI/2-.4)}
  }
  // 黒い板の前を伸びる蔦と、足元の一列
  for(let z=north+.5;z<8.4;z+=pitch/2){box(west,west+.035,.04,1.25,z-.018,z+.018,0x4a6b30,K.moss,'wtb');leaves([1,0,0],mobile?12:34,(u,v)=>[west+.04,.11+v*1.14,z+(u-.5)*.09],.62)}
  leaves([1,.6,0],mobile?90:300,u=>[west+.05,.09,north+u*(8.4-north)],.6)
  // 梁
  const runs=[...postZ.map(z=>[west+.2,z,windowX-.1,z]),...postX.map(x=>[x,north+.1,x,screenZ-.1])]
  for(const [x0,z0,x1,z1]of runs){
   const l=hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l
   for(let i=0;i<l*(mobile?2.4:4.6);i++){const t=rand()*l,o=(rand()<.5?-1:1)*(.05+.03*rand()),h=.30+.62*rand()**1.4;spray(x0+ux*t-uz*o,3.76,z0+uz*t+ux*o,.24+.10*rand(),h,art.sprig[floor(2*rand())],[0xffffff,0xe4f2c4,0xf6f0b4][floor(3*rand())])}
   leaves([0,1,0],round(l*(mobile?9:24)),u=>[x0+ux*u*l-uz*(rand()-.5)*.16,3.70+.05*rand(),z0+uz*u*l+ux*(rand()-.5)*.16],.8)
   if(!mobile)for(const s of [-1,1])leaves([-uz*s,.2,ux*s],round(l*9),u=>[x0+ux*u*l-uz*s*.05,3.60+.10*rand(),z0+uz*u*l+ux*s*.05],.75)
  }
 }
 emit('緑の壁と天井')
 emitGlass('卓のくもり板')
 q.lift(0)
}
