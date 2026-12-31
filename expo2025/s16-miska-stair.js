// S16-1 地上の独立入口、階段、来客用の昇降機、2階の待合。
import {G,F2,recess,pillar,entrance,frosted,core,flights,upFlight,landings,lift,hall,cooler,dispenser,standBoard,queue,hoursBoard,ramp,toLocal,RISE,TREAD,T0,apronLine} from './s16-miska-plan.js'
const {PI,hypot,atan2,min,max,cos,sin,ceil}=Math
export const C={white:0xefebe2,steel:0xe9e8e2,rail:0xe8dcc0,skirt:0x17191c,frame:0x15181b,floor:0x6d6f60,tread:0x494f44,nose:0xb9b7ac,cedar:0xb57f4b,cedarD:0x9a6a3e,oak:0xb0916f,oakL:0xab9273,red:0x9b1f2c,green:0x17693f,greenD:0x115433,navy:0x2b3340,black:0x131517,silver:0xb4b6b6,soffit:0x8d6543,grate:0x8d9190,gravel:0xc3b6a4,yellow:0xe2a72e}
const c=C
export const top=F2+3.72
// 段鼻を結ぶ線の高さ
const pitch=(f,b)=>{const [,,s,way,y,m]=f,u=(b-s)*way;return y+RISE*min(m,max(0,u/TREAD))}
export function stairs(q,print){
 const {K,mobile}=q
 // 裏側の白い折り板
 const soffit=(a0,a1,lo,hi,b0,way,y0,y1)=>{q.flat(a0,a1,lo+.03*way,hi+.03*way,y1-.035,c.steel,K.paint,-1);way<0?q.wall([a1,b0-.03],[a0,b0-.03],y0-.035,y1-.035,c.steel,K.paint):q.wall([a0,b0+.03],[a1,b0+.03],y0-.035,y1-.035,c.steel,K.paint)}
 const riseOf=i=>i>3?upFlight.rise:RISE
 const list=[...flights,[upFlight.a0,upFlight.a1,upFlight.b,-1,F2,upFlight.steps]]
 // 3階への二つ目の折返しは、下り階段の上に裏側だけが見える。
 const deckD=F2+upFlight.steps*upFlight.rise,last=ceil((top-deckD)/upFlight.rise)
 ;[...list,[core.w,core.mid0,core.land,1,deckD,last]].forEach(([a0,a1,s,way,y,m],i)=>{
  const h=riseOf(i)
  for(let j=0;j<m;j++){
   const b0=s+way*TREAD*j,b1=b0+way*TREAD,y0=y+h*j,y1=y0+h,lo=min(b0,b1),hi=max(b0,b1)
   if(i===5){soffit(a0,a1,lo,hi,b0,way,y0,y1);continue}
   // 最後の一段は踊り場の床と同じ高さなので、踏み面と裏は踊り場に任せる。
   const end=j===m-1
   // 絵の縦は、奥の隅（踏み面は次の蹴込み、蹴込みは下の踏み面）からの長さ。隅の陰に使う。
   const w=a1-a0;if(!end){const L=[a0,y1,b0],R=[a1,y1,b0],Q=[a1,y1,b1],S=[a0,y1,b1],u=[[0,TREAD],[w,TREAD],[w,0],[0,0]];way<0?q.face(L,R,Q,S,c.tread,K.step,u):q.face(R,L,S,Q,c.tread,K.step,u)}
   way<0?q.face([a0,y0,b0],[a1,y0,b0],[a1,y1,b0],[a0,y1,b0],c.tread,K.step):q.face([a1,y0,b0],[a0,y0,b0],[a0,y1,b0],[a1,y1,b0],c.tread,K.step)
   q.box(a0+.02,a1-.02,y1-.006,y1+.004,b0-.002,b0+way*.042,c.nose,K.metal,'b')
   if(!end)soffit(a0,a1,lo,hi,b0,way,y0,y1)
  }
  // 側桁と幅木
  const e=s+way*TREAD*m,Y=y+h*m
  for(const a of [a0+.012,a1-.012])q.face([a,y-.10,s],[a,Y-.10,e],[a,Y+.13,e],[a,y+.13,s],c.steel,K.paint)
 })
 // 踊り場
 for(const [a0,a1,b0,b1,y]of [...landings,[core.w,core.e,core.s,core.land,deckD]]){
  q.flat(a0,a1,b0,b1,y,c.tread,K.woven,1,.8)
  q.flat(a0,a1,b0,b1,y-.24,c.steel,K.paint,-1,.8)
  const e=b0===core.s?b1-.035:b0+.035;q.wall([a0,e],[a1,e],y-.24,y-.005,c.steel,K.paint)
  for(let a=a0+.35;a<a1-.1;a+=.62)q.box(a,a+.06,y-.36,y-.24,b0,b1,c.steel,K.paint,'tns')
 }
 // 点字の鋲。上り口と下り口
 for(const [a0,a1,b,y]of [[core.mid1,core.e,core.start+.34,G],[core.w,core.mid0,core.land-.34,G+1.5],[core.mid1,core.e,core.start+.34,G+3],[core.w,core.mid0,core.land-.34,G+4.5],[core.w,core.mid0,core.start+.34,F2]])q.flat(a0+.12,a1-.12,b-.15,b+.15,y+.004,c.tread,K.stud)
 // 赤い仕切り。下の階から上の階まで一続きで、両面に顔の柄。
 const red=print('faces'),p0=core.land+.02,p1=core.start+.04,l=.035,r=.105,yt=F2+3.0
 for(let y=G;y<yt-.05;y+=1.5)for(let b=p0;b<p1-.05;b+=(p1-p0)/3){
  const e=b+(p1-p0)/3,h=min(yt,y+1.5)
  q.board([r,e],[r,b],y,h,red,20,0xffffff,0,1);q.board([l,b],[l,e],y,h,red,20,0xffffff,1,0)
 }
 q.wall([l,p1],[r,p1],G,yt,c.red,K.satin,.6);q.wall([r,p0],[l,p0],G,yt,c.red,K.satin,.6)
 // 手すり。壁側は一本、仕切り側は白い格子と手すり。
 const rail=(pts)=>q.path(pts,.021,c.rail,K.satin,mobile?5:7)
 list.forEach(([a0,a1,s,way,y,m],i)=>{
  const h=riseOf(i),e=s+way*TREAD*m,Y=y+h*m,wallA=a0===core.w?a0+.075:a1-.075,midA=a0===core.w?a1+.012:a0-.012,railA=a0===core.w?a1-.055:a0+.055
  rail([[wallA,y+.80,s-way*.32],[wallA,y+.80+.02,s],[wallA,Y+.82,e],[wallA,Y+.80,e+way*.32]])
  for(let j=0;j<4;j++){const u=(j+.5)/4,b=s+(e-s)*u,z=y+(Y-y)*u+.80;q.limb([wallA,z,b],[wallA+(a0===core.w?-.075:.075),z-.05,b],.008,.008,c.rail,K.metal,4)}
  rail([[railA,y+.80,s-way*.12],[railA,y+.82,s],[railA,Y+.82,e]])
  const n=mobile?14:26
  for(let j=0;j<=n;j++){const u=j/n,b=s+(e-s)*u,z=y+(Y-y)*u;q.box(midA-.006,midA+.006,z-.06,z+.94,b-.02,b+.02,c.steel,K.paint,'tb')}
  q.face([midA-.02,y+.93,s],[midA-.02,Y+.93,e],[midA-.02,Y+.975,e],[midA-.02,y+.975,s],c.steel);q.face([midA+.02,y+.93,s],[midA+.02,Y+.93,e],[midA+.02,Y+.975,e],[midA+.02,y+.975,s],c.steel)
  q.face([midA-.02,y+.975,s],[midA+.02,y+.975,s],[midA+.02,Y+.975,e],[midA-.02,Y+.975,e],c.steel)
  q.box(midA-.025,midA+.025,y-.0,y+.975,s-way*.02,s-way*.07,c.steel,K.paint,'b')
 })
 // 踊り場の奥の壁の手すり
 for(const y of [G+1.5,G+4.5]){rail([[core.w+.075,y+.80,core.land-.32],[core.w+.075,y+.80,core.s+.075],[core.e-.075,y+.80,core.s+.075],[core.e-.075,y+.80,core.land-.32]])}
 // 外壁側・奥・店側の壁
 const W=(p,r,y0,y1)=>q.wall(p,r,y0,y1,c.white,K.paint,.5)
 W([core.e,core.s],[core.e,core.n],G,top+2.2)
 W([core.w,core.s],[core.e,core.s],G,top+2.2)
 W([core.w,core.start],[core.w,core.s],G+1.2,top+2.2)
 W([core.w,core.n],[core.w,core.start],G+2.95,F2-.02)
 q.flat(core.w,core.e,core.s,upFlight.b,top+2.2,c.white,K.paint,-1,.9);W([core.e,upFlight.b],[core.w,upFlight.b],top-.02,top+2.2)
 // 階段の真下の床。仕切りとの隙間から見下ろした時に見える。
 q.flat(core.w,core.e,core.s,core.start+.02,G-.004,c.tread,K.woven,1,.8)
 // 壁の絵。階段の線より下は切り落とす。
 const E=1.884,SS=core.s+.006,WW=core.w+.006
 // 東の壁は奥（b の小さい側）が左、西の壁は通り側が左になる。
 const over=(f,b0,sign,d=.17)=>(u,y)=>y-pitch(f,b0+sign*u)-d
 const m=(p,r,y0,y1,name,clips)=>q.mural(p,r,y0,y1,print(name),c.white,clips,.5)
 // 絵の位置と大きさは、段の幅と蹴上げを物差しにして写真 y_stair1・s17・y_down・mc_down から割り出した。
 m([E,11.10],[E,12.95],G+.80,G+1.95,'miska',[over(flights[0],11.10,1)])
 m([E,7.75],[E,11.0],G+1.35,G+4.2,'flower',[over(flights[0],7.75,1)])
 m([core.w+.15,SS],[core.e-.15,SS],G+1.62,G+4.0,'hussar')
 m([WW,11.9],[WW,7.4],G+2.2,G+4.9,'olympic',[over(flights[1],11.9,-1)])
 m([E,8.2],[E,12.5],G+3.70,G+6.60,'vitamin',[over(flights[2],8.2,1),(u,y)=>F2-.30+max(0,(upFlight.b-8.2-u)/TREAD*upFlight.rise)-y])
 m([core.w+.1,SS],[core.e-.1,SS],G+5.25,G+7.4,'cube')
 m([WW,12.52],[WW,7.5],G+5.1,F2+2.35,'animals',[over(flights[3],12.52,-1)])
 m([core.mid1+.1,SS],[core.e-.1,SS],F2+2.15,F2+4.2,'castle')
 m([E,9.2],[E,11.9],F2+.75,F2+3.5,'tulip',[(u,y)=>y-F2-min(2,max(0,(upFlight.b-9.2-u)/TREAD*upFlight.rise))-.17])
 // 消火栓の戸（白い両開き）と丸い表示灯
 for(const [a0,a1]of [[-1.42,-.78],[-.76,-.36]]){q.box(a0,a1,G+4.62,G+5.98,SS,SS+.012,c.white,K.paint,'bn');q.box(a0-.012,a0,G+4.62,G+5.98,SS,SS+.006,0x9b9a94,K.paint,'n')}
 q.board([-1.32,SS+.014],[-.86,SS+.014],G+5.36,G+5.50,print('hydrant'));q.board([-.66,SS+.014],[-.55,SS+.014],G+5.18,G+5.70,print('extinguisher'))
 q.lathe(-.93,SS+.02,[[G+5.76,.0],[G+5.76,.05],[G+5.79,.045],[G+5.80,0]],0xc0232b,10,K.satin)
 // 丸い天井灯と、白い梁
 for(const [a,b,y]of [[.75,13.35,F2+3.05],[.55,8.1,G+4.05],[.55,8.1,G+6.95+.02],[.7,13.3,G+2.62],[.1,13.2,G+5.55]]){
  q.lathe(a,b,[[y-.012,0],[y,.215],[y+.035,.225]],0xfff3dc,mobile?14:24,K.lamp);q.lathe(a,b,[[y+.035,.225],[y+.075,.21],[y+.08,0]],c.steel,mobile?14:24)
 }
}
// 数字の「1」「2」。集成材の厚い切り文字。輪郭（壁に沿う右, 高さ）を三角形に割る。
function digit(q,T,shape,place,depth){
 const {K}=q,tri=T.ShapeUtils.triangulateShape(shape.map(([u,v])=>new T.Vector2(u,v)),[])
 for(const t of tri)q.face(...t.map(i=>place(shape[i][0],shape[i][1],depth)),null,c.oakL,K.oak,t.map(i=>[shape[i][1],shape[i][0]]))
 for(let i=0;i<shape.length;i++){const a=shape[i],b=shape[(i+1)%shape.length];q.face(place(...a,0),place(...b,0),place(...b,depth),place(...a,depth),c.oak,K.oak)}
}
const one=[[.22,0],[.34,0],[.34,1.02],[.20,1.02],[0,.80],[.09,.72],[.22,.84]]
const two=(()=>{const p=[];const R=(a,r)=>[.25+r*cos(a),.50+r*sin(a)*1.0];for(let i=0;i<=9;i++)p.push(R(PI-i*PI/9*1.17,.25));p.push([.20,.115],[.50,.115],[.50,0],[0,0],[0,.10],[.335,.385]);for(let i=9;i>=0;i--)p.push(R(PI-i*PI/9*1.10,.125));return p})()
export function waiting(q,print,T){
 const {K,mobile}=q
 const W=(p,r,y0,y1,k=c.white,s=K.paint)=>q.wall(p,r,y0,y1,k,s,.5)
 digit(q,T,one,(u,v,d)=>[core.e-.004-d,G+1.24+v*.63,12.80+u*.72],.035)
 digit(q,T,two.map(([u,v])=>[u*1.02,v]),(u,v,d)=>[core.w+.004+d,F2+1.45+v,12.42-u],.035)
 // ---- 地上の広間 ----
 q.flat(core.lobby-.12,core.e,core.start,core.n,G,c.floor,K.woven,1,.7)
 q.flat(core.lobby-.12,core.e,core.start,core.n,G+2.72,c.steel,K.paint,-1,.8)
 W([core.lobby,entrance.b0-.02],[core.lobby,core.start],G,G+2.72);W([core.lobby,core.n],[core.lobby,entrance.b1+.05],G,G+2.72)
 W([core.lobby,entrance.b1+.05],[core.lobby,entrance.b0-.02],entrance.top,G+2.72)
 W([core.lobby,core.start],[core.mid1,core.start],G,G+2.72)
 // ---- 2階の待合 ----
 q.poly([[core.w,core.start],[core.mid0,core.start],[core.mid0,upFlight.b],[core.e,upFlight.b],[core.e,core.n],[hall.recess[0],core.n],[hall.recess[0],hall.recess[2]],[core.hall,hall.recess[2]],[core.hall,hall.jog],[core.w,hall.jog]],F2,c.floor,K.woven,1,.8)
 q.flat(core.w,core.e,core.start,core.n,F2-.26,c.steel,K.paint,-1,.8)
 q.wall([core.w,core.start+.035],[core.e,core.start+.035],F2-.26,F2-.005,c.steel)
 q.box(core.mid0,core.mid1,F2,F2+.13,core.start,upFlight.b,c.steel)
 // 天井。白い梁と鋼板。
 q.poly([[core.hall,core.start],[core.w,core.start],[core.e,core.start],[core.e,core.n],[hall.recess[0],core.n],[hall.recess[0],hall.recess[2]],[core.hall,hall.recess[2]]],top,c.steel,K.paint,-1,.8)
 for(const b of [12.05,13.55,14.72])q.box(core.hall,core.e,top-.24,top,b-.06,b+.06,c.steel,K.paint,'t')
 for(const a of [-.6,.75])q.box(a-.04,a+.04,top-.16,top,core.start,core.n,c.steel,K.paint,'t')
 q.wall([core.hall,core.start],[core.w,core.start],F2,top,c.white)
 const [d0,d1,g0,g1]=hall.door
 W([core.w,hall.jog],[core.w,core.start],F2,top);W([core.hall,hall.jog],[core.w,hall.jog],F2,top)
 W([core.hall,g0-.12],[core.hall,hall.jog],F2,top);W([core.hall,hall.recess[2]],[core.hall,g1+.12],F2,top);W([core.hall,g1+.12],[core.hall,g0-.12],F2+hall.head+.30,top)
 W([hall.recess[0],hall.recess[2]],[core.hall,hall.recess[2]],F2,top);W([hall.recess[0],core.n],[hall.recess[0],hall.recess[2]],F2,top)
 // 昇降機の壁。地上・踊り場・2階
 const N=core.n
 for(const [y,h,a0]of [[G,G+2.72,core.lobby],[F2,top,hall.recess[0]]]){
  W([lift.door0-.05,N],[a0,N],y,h);W([core.e,N],[lift.door1+.05,N],y,h);W([lift.door1+.05,N],[lift.door0-.05,N],y+lift.top+.04,h)
  // 深いステンレスの三方枠
  for(const a of [lift.door0-.05,lift.door1])q.box(a,a+.05,y,y+lift.top+.04,N-.012,N+.24,c.silver,K.steel,'b')
  q.box(lift.door0-.05,lift.door1+.05,y+lift.top,y+lift.top+.05,N-.012,N+.24,c.silver,K.steel,'')
  q.box(lift.door0,lift.door1,y-.03,y+.003,N-.01,N+.30,0x9da09f,K.metal,'b')
  q.flat(lift.door0+.02,lift.door1-.02,N-.62,N-.30,y+.004,c.floor,K.stud)
 }
 W([core.e,N],[core.w,N],G+2.95,F2-.26)
 // 幅木
 const skirt=(p,r,y)=>{const n=hypot(r[0]-p[0],r[1]-p[1]),u=[-(r[1]-p[1])/n*.008,(r[0]-p[0])/n*.008];q.wall([p[0]+u[0],p[1]+u[1]],[r[0]+u[0],r[1]+u[1]],y,y+.075,c.skirt,K.satin)}
 skirt([lift.door0-.05,N],[core.lobby,N],G);skirt([core.lobby,entrance.b0-.1],[core.lobby,core.start],G);skirt([core.lobby,core.start],[core.mid0,core.start],G)
 skirt([lift.door0-.05,N],[hall.recess[0],N],F2);skirt([core.hall,g0-.12],[core.hall,hall.jog],F2);skirt([core.w,hall.jog],[core.w,core.start+.02],F2);skirt([core.hall,hall.jog],[core.w,hall.jog],F2);skirt([core.e,upFlight.b],[core.e,core.n],F2)
 // 外壁側の黒い枠の硝子戸（地上と2階）。開かない。
 for(const y of [G,F2]){
  const b0=13.26,b1=14.82,a=core.e,h=2.42
  q.wall([a-.012,b1],[a-.012,b0],y+.08,y+h,0xffffff,K.outside)
  for(const [u,v]of [[b0-.03,b0+.05],[b1-.05,b1+.03],[13.66,13.75]])q.box(a-.07,a,y,y+h,u,v,c.frame,K.satin,'e')
  q.box(a-.07,a,y+h-.02,y+h+.08,b0-.03,b1+.03,c.frame,K.satin,'e');q.box(a-.07,a,y,y+.13,b0,b1,c.frame,K.satin,'e');q.box(a-.065,a,y+1.02,y+1.08,13.75,b1,c.frame,K.satin,'e')
 }
 // 昇降機の横。階の案内板、操作盤、点字板、車いすの表示、縦の画面
 for(const y of [G,F2]){
  const x=lift.door0-.05,z=N-.004
  q.box(x-.52,x-.13,y+1.62,y+2.12,z-.022,z,c.oakL,K.oak,'s');q.board([x-.13,z-.0235],[x-.52,z-.0235],y+1.62,y+2.12,print(y===G?'floors1':'floors2'))
  q.box(x-.30,x-.165,y+.80,y+1.52,z-.014,z,0x3b3e41,K.metal,'s');q.board([x-.165,z-.0155],[x-.30,z-.0155],y+.80,y+1.52,print(y===G?'call1':'call2'),20)
  q.board([x-.35,z-.002],[x-.53,z-.002],y+1.10,y+1.18,print('braille'));q.board([x-.35,z-.002],[x-.48,z-.002],y+.87,y+1.00,print('chair'))
  // 番号の表示器
  q.board([x-.19,z-.0165],[x-.275,z-.0165],y+1.40,y+1.49,print(y===G?'at1':'at2'),30)
 }
 q.box(-.85,-.13,F2+.80,F2+2.06,N-.055,N-.004,c.black,K.satin,'s');q.board([-.135,N-.0565],[-.845,N-.0565],F2+.81,F2+2.05,print('monitor'),30)
 q.mural([.62,N-.003],[-.84,N-.003],F2+2.07,F2+2.97,print('drops'),c.white,[],.5)
 // 黒い音響器
 q.box(-.32,-.06,F2+3.05,F2+3.22,N-.26,N-.02,c.black,K.satin)
 // ワインの保冷庫
 {const [a0,a1,b0,b1,h]=cooler
  q.box(a0,a1,F2+.02,F2+h,b0+.03,b1,c.black,K.satin,'b')
  q.box(a0+.03,a1-.03,F2+.12,F2+h-.07,b0+.028,b0+.034,0x0d1112,K.glaze,'s')
  for(let i=0;i<11;i++){const y=F2+.22+i*.143;q.box(a0+.055,a1-.055,y,y+.028,b0+.018,b0+.028,0xc29a63,K.oak,'s')}
  q.box(a0+.012,a0+.03,F2+.25,F2+h-.25,b0-.02,b0+.0,c.silver,K.metal)
  q.box(-1.52,-1.20,F2+h+.002,F2+h+.20,b0+.14,b0+.40,0xd8d5cb,K.paint,'b');q.box(-1.50,-1.22,F2+h+.02,F2+h+.17,b0+.135,b0+.14,0x55604f,K.satin,'s')
 }
 // 給水機
 {const [a0,a1,b0,b1,h]=dispenser
  q.box(a0,a1,F2,F2+h,b0,b1,c.black,K.satin,'b');q.box(a1-.10,a1+.012,F2+.82,F2+1.0,b0+.08,b1-.08,0x101214,K.satin);q.box(a1-.02,a1+.03,F2+.78,F2+.80,b0+.06,b1-.06,c.silver,K.metal)
 }
 // 案内を待つ立て札
 {const [a,b]=standBoard,y=F2
  q.lathe(a,b,[[y+.008,.16],[y+.022,.155],[y+.035,.03],[y+.04,.012]],c.silver,18,K.metal);q.limb([a,y+.04,b],[a,y+1.02,b],.011,.011,c.silver,K.metal,8)
  q.at(a,b,-PI/2-.10,()=>{
   const s=(u,v)=>[u,y+1.02+v*.90,.06-v*.42]
   q.tilted(s(-.30,0),s(.30,0),s(.30,.46),s(-.30,.46),print('welcome'))
   for(const [u0,u1,v0,v1]of [[-.325,.325,-.03,0],[-.325,.325,.46,.49],[-.325,-.30,-.03,.49],[.30,.325,-.03,.49]]){const o=e=>[e[0],e[1]+.006,e[2]+.012];q.face(o(s(u0,v0)),o(s(u1,v0)),o(s(u1,v1)),o(s(u0,v1)),c.silver,K.metal)}
   const o=e=>[e[0],e[1]-.004,e[2]-.008];q.face(o(s(.325,-.03)),o(s(-.325,-.03)),o(s(-.325,.49)),o(s(.325,.49)),0x9a9c9c,K.metal)
  })
 }
 // 緑の自動戸の枠。戸は手前の壁の裏へ引き込まれた開いた状態。
 {const h=F2+hall.head,g=c.green
  for(const [u,v]of [[g0-.12,g0],[g1,g1+.12]])q.box(d1-.012,d0+.03,F2,h+.30,u,v,g,K.satin,'b')
  q.box(d1-.012,d0+.05,h,h+.30,g0-.12,g1+.12,g,K.satin)
  q.box(d0+.05,d0+.075,h+.08,h+.15,13.83,14.13,0xe7e2d2,K.satin,'w')
  q.flat(d1-.04,d0+.04,g0-.04,g1+.04,F2-.006,c.floor,K.woven);q.flat(d1,d0,g0,g1,F2+.001,c.floor,K.woven);q.box(d1+.08,d1+.10,F2,F2+.004,g0,g1,c.nose,K.metal,'b')
  // 引き込まれた戸の縁
  q.box(-1.985,-1.925,F2+.01,h,g0-.02,g0+.05,c.greenD,K.satin,'b')
 }
}
// 会場側の軒下
export function outside(q,print){
 const {K,mobile}=q,{left,back,door,jamb,near,corner,out,soffit}=recess,F=G-.002
 const cedar=(p,r,y0,y1)=>{const n=hypot(r[0]-p[0],r[1]-p[1]),u=[-(r[1]-p[1])/n*.018,(r[0]-p[0])/n*.018];q.wall([p[0]+u[0],p[1]+u[1]],[r[0]+u[0],r[1]+u[1]],y0,y1,c.cedar,K.cedar,.7)}
 // 小石の舗装、排水の格子、点字の黄色い板
 q.poly([[-2.60,12.90],[-2.35,back],[-.89,back],[-.89,jamb],[-.50,jamb],[-.50,near],[-1.30,near],out,[-2.88,15.38],[-2.56,14.42],[-3.10,14.24]],F,c.gravel,K.gravel,1,.6)
 q.at(-2.62,12.92,-1.21,()=>{q.box(.02,1.36,F-.03,F+.004,-.02,.13,c.grate,K.grate,'b')})
 q.box(-2.25,-.92,F,F+.004,back+.05,back+.17,c.grate,K.grate,'b');q.box(-.80,-.68,F,F+.004,13.5,14.8,c.grate,K.grate,'b')
 q.box(-1.62,-1.02,F,F+.005,14.08,14.68,c.yellow,K.paint,'b');q.flat(-1.62,-1.02,14.08,14.68,F+.0075,c.yellow,K.stud)
 // 壁は既存の外壁の内側に羽目板を張る。
 cedar(left,[-2.35,back],F,soffit);cedar([-2.35,back],[frosted.a0-.07,back],F,soffit);cedar([frosted.a1+.07,back],[-.89,back],F,soffit)
 cedar([frosted.a0-.07,back],[frosted.a1+.07,back],frosted.top+.07,soffit)
 cedar([-.89,back],[-.89,jamb],F,soffit)
 q.poly([left,[-2.35,back],[-.89,back],[-.89,jamb],[door,jamb],[door,near],[-1.30,near],out,[-2.79,15.01],[-2.58,14.41],[-3.13,14.23]],soffit-.012,c.soffit,K.soffit,-1,.7)
 // 曇りガラスの黒い戸
 {const b=back+.02,{a0,a1,top:t}=frosted
  for(const [u,v]of [[a0-.07,a0],[a1,a1+.07]])q.box(u,v,F,t+.07,b,b+.05,c.frame,K.satin,'nb')
  q.box(a0-.07,a1+.07,t,t+.07,b,b+.05,c.frame,K.satin,'n')
  q.box(a0,a0+.09,F+.01,t,b,b+.03,c.frame,K.satin,'nb');q.box(a1-.09,a1,F+.01,t,b,b+.03,c.frame,K.satin,'nb');q.box(a0,a1,t-.10,t,b,b+.03,c.frame,K.satin,'nb');q.box(a0,a1,F+.01,F+.20,b,b+.03,c.frame,K.satin,'nb')
  q.wall([a0+.09,b+.012],[a1-.09,b+.012],F+.20,t-.10,0xb9b491,K.satin,.5)
  q.path([[a1-.045,F+.95,b+.03],[a1-.045,F+.95,b+.075],[a1-.17,F+.95,b+.075]],.011,c.silver,K.metal,5)
  q.board([a0+.30,b+.0145],[a0+.62,b+.0145],F+1.42,F+1.86,print('hoursSmall'))
 }
 q.board([-.905,back+.10],[-.905,back+.24],F+1.33,F+1.55,print('intercom'))
 // 入口の黒い枠。開いた引き戸は左（奥）へ重なる。
 {const {b0,b1,top:t,head}=entrance,a=door
  q.box(a-.02,core.lobby+.012,F,head,jamb-.02,jamb+.10,c.frame,K.satin,'b');q.box(a-.02,core.lobby+.012,F,head,b1,near+.02,c.frame,K.satin,'b')
  q.box(a-.02,core.lobby+.012,t,head+.01,jamb,near,c.frame,K.satin)
  for(const u of [a+.02,a+.075]){
   const m=u>a+.05?0:.02
   q.box(u-.018,u+.018,F+.01,t,jamb+.10+m,jamb+.17+m,c.frame,K.satin,'b');q.box(u-.018,u+.018,F+.01,t,b0-.075+m,b0-.005+m*.2,c.frame,K.satin,'b')
   q.box(u-.018,u+.018,F+.01,F+.24,jamb+.17,b0-.07,c.frame,K.satin,'b');q.box(u-.018,u+.018,t-.09,t,jamb+.17,b0-.07,c.frame,K.satin,'t')
  }
  q.box(a-.03,a-.012,F+.86,F+1.16,b0-.055,b0-.030,c.silver,K.metal)
  q.box(a-.02,core.lobby+.012,F-.004,F+.006,jamb,near,c.nose,K.metal,'b')
 }
 // 店名の黒い板。軒の上の羽目板に付く。
 const sg=(u,d,y)=>{const p=[-2.79,15.01],r=out,n=hypot(r[0]-p[0],r[1]-p[1]),e=[(r[0]-p[0])/n,(r[1]-p[1])/n];return [p[0]+e[0]*u-e[1]*d,y,p[1]+e[1]*u+e[0]*d]}
 {const u0=.30,u1=1.18,y0=soffit+.42,y1=y0+1.05,o=.028
  q.face(sg(u0,o,y0),sg(u1,o,y0),sg(u1,o,y1),sg(u0,o,y1),c.black);q.tilted(sg(u0,o+.002,y0),sg(u1,o+.002,y0),sg(u1,o+.002,y1),sg(u0,o+.002,y1),print('sign'))
  for(const [a,b,e,f]of [[u0,u0,y0,y1],[u1,u1,y0,y1]])q.face(sg(a,.004,e),sg(b,o,e),sg(b,o,f),sg(a,.004,f),c.black);q.face(sg(u0,.004,y1),sg(u1,.004,y1),sg(u1,o,y1),sg(u0,o,y1),c.black)
  for(const u of [u0+.035,u1-.035])for(const y of [y0+.035,y1-.035])q.lathe(...(e=>[e[0],e[2]])(sg(u,o+.004,y)),[[y-.008,0],[y-.006,.008],[y+.006,.008],[y+.008,0]],0x8a8c8c,6,K.metal)
 }
 // 軒下の黒い筒の灯
 {const p=sg(.16,-.16,soffit-.03);q.lathe(p[0],p[2],[[soffit-.07,0],[soffit-.07,.055],[soffit-.012,.055]],c.black,12,K.satin);q.limb([p[0],soffit-.07,p[2]],[p[0]+.02,soffit-.15,p[2]+.02],.012,.012,c.black,K.satin,5);q.limb([p[0]-.05,soffit-.12,p[2]-.03],[p[0]+.13,soffit-.27,p[2]+.10],.038,.045,c.black,K.satin,mobile?7:10)}
 // 右の外壁に付く木の案内板（昇降機・食事・店名）
 {const p=out,r=recess.wall[1],n=hypot(r[0]-p[0],r[1]-p[1]),e=[(r[0]-p[0])/n,(r[1]-p[1])/n],s=(u,d)=>[p[0]+e[0]*u-e[1]*d,p[1]+e[1]*u+e[0]*d],a=s(.10,.03),b=s(.62,.03),a2=s(.10,.004),b2=s(.62,.004)
  q.board(a,b,G+1.02,G+2.30,print('liftSign'))
  q.wall(a2,a,G+1.02,G+2.30,c.oak,K.oak);q.wall(b,b2,G+1.02,G+2.30,c.oak,K.oak);q.face([a2[0],G+2.30,a2[1]],[a[0],G+2.30,a[1]],[b[0],G+2.30,b[1]],[b2[0],G+2.30,b2[1]],c.oak,K.oak)
 }
}
// 列を分ける黒い帯と、営業時間の立て札。
export function line(q,print){
 const {K,mobile}=q,pts=queue.map(([X,Z])=>[...toLocal(X,Z),ramp(X,Z)??0])
 for(const [a,b,y]of pts){q.lathe(a,b,[[y+.003,.165],[y+.018,.16],[y+.028,.03],[y+.03,.026],[y+.92,.026],[y+.93,.033],[y+1.0,.033],[y+1.005,0]],c.black,mobile?8:12,K.satin)}
 for(let i=1;i<pts.length;i++){const [a,b,y]=pts[i-1],[d,e,z]=pts[i],n=mobile?3:6,s=u=>[a+(d-a)*u,y+(z-y)*u+.965-.05*4*u*(1-u),b+(e-b)*u];for(let j=0;j<n;j++){const p=s(j/n),r=s((j+1)/n);q.face([p[0],p[1]-.024,p[2]],[r[0],r[1]-.024,r[2]],[r[0],r[1]+.024,r[2]],[p[0],p[1]+.024,p[2]],0x1a1c22,K.satin)}}
 const [a,b]=toLocal(...hoursBoard),y=ramp(...hoursBoard)??.2
 q.lathe(a,b,[[y+.004,.17],[y+.022,.165],[y+.035,.03],[y+.04,.014]],0xd9d8d2,mobile?10:18,K.metal);q.limb([a,y+.04,b],[a,y+.92,b],.013,.013,c.silver,K.metal,6)
 q.at(a,b,.35,()=>{
  const s=(u,v,d=0)=>[u,y+.92+v*.97+d*.2,.10-v*.22+d]
  q.tilted(s(-.30,0),s(.30,0),s(.30,.84),s(-.30,.84),print('hours'))
  for(const [u0,u1,v0,v1]of [[-.335,.335,-.035,0],[-.335,.335,.84,.875],[-.335,-.30,-.035,.875],[.30,.335,-.035,.875]])q.face(s(u0,v0,.014),s(u1,v0,.014),s(u1,v1,.014),s(u0,v1,.014),0xe3e2dd,K.metal)
  q.face(s(.335,-.035,-.01),s(-.335,-.035,-.01),s(-.335,.875,-.01),s(.335,.875,-.01),0xb9bab8,K.metal)
 })
}
// 昇降機のかごと扉。かごの内装は写真がなく、無地のステンレスだけにする。扉は地上の位置で作り、階とともに動かす。
export function cabin(q){
 const {K}=q,{a0,a1,b0,b1,door0,door1,top:t}=lift,y=G,h=y+2.30
 q.flat(a0,a1,b0,b1,y,0x5d5f58,K.satin,1,.7);q.flat(a0,a1,b0,b1,h,0xd9d9d3,K.paint,-1,.7)
 q.flat(a0+.35,a1-.35,b0+.35,b1-.35,h-.004,0xfff4e2,K.lamp,-1)
 const w=(p,r,u=y,v=h)=>q.wall(p,r,u,v,c.silver,K.steel,.6)
 w([a0,b1],[a0,b0]);w([a1,b0],[a1,b1]);w([a1,b1],[a0,b1]);w([a0,b0],[door0,b0]);w([door1,b0],[a1,b0]);w([door0,b0],[door1,b0],y+t)
 for(const [p,r]of [[[a0+.05,b1-.06],[a0+.05,b0+.12]],[[a1-.05,b0+.12],[a1-.05,b1-.06]]])q.path([[p[0],y+.86,p[1]],[r[0],y+.86,r[1]]],.017,c.silver,K.metal,6)
 q.emit('昇降機のかご','car')
 const s0=(door0+door1)/2
 // 奥の扉（かご側）と手前の扉（乗り場側）。2枚とも、壁に余地のある案内板の側へ引く。
 for(const [name,b]of [['かごの扉',b0-.05],['乗り場の扉',core.n+.12]]){
  q.box(door0-.01,s0+.03,y+.004,y+t,b,b+.022,c.silver,K.steel,'b');q.emit('昇降機の'+name+' 1','slow')
  q.box(s0,door1+.01,y+.004,y+t,b+.026,b+.048,c.silver,K.steel,'b');q.emit('昇降機の'+name+' 2','fast')
 }
}
