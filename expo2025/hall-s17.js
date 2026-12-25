// S17 コモンズ-E。2025年6月の「MANGA JAPAN 万博漫画展」の館内。
// 外壁・庇・柱は既設の面を使い、内側の面と開いた二枚の戸、通行域だけを受け持つ。
import * as T from './lib/three.module.min.js'
import {K,hex,toWorld,toHall,builder,hallMaterial} from './hall-s17-parts.js'
import {works,hallPrints,hallMural,muralSize} from './hall-s17-prints.js'
import {armor,helmet,festivalCar,belt} from './hall-s17-items.js'

const F=.012
const west=.6,east=16.76,back=37.76,front=.18,deckY=7.75
const wallU=5.5,room={u0:5.6,u1:16.25,d0:4.52,d1:10.27},wallTop=4.4
const door={d0:6.495,d1:8.295,h:2.4}
const exitWay=[2.293,4.142],entryWay=[13.215,15.064],doorTop=3.735
const SWING=20*Math.PI/180

const panel=hex(0xc9c7c0),steel=hex(0x17191c),truss=hex(0x34373b),leafTone=hex(0x666b71),dark=hex(0x1b2027)
const olive=hex(0x706f62),oliveDark=hex(0x50564c),black=hex(0x2b2f33),blackTop=hex(0x20262c)
const wood=hex(0xd3a679),white=[1,1,1],silver=hex(0xb4b8ba),brass=hex(0xc9983c)

// 通路の柵。入場と退出の列を分ける。
const divider=[[4.6,.45],[4.6,1.9],[4.2,3.4],[3.7,4.9]]
const guard=[[6.0,3.06],[7.9,3.06],[9.8,3.06],[11.7,3.06],[13.6,3.06],[15.1,3.06]]
const pen=[[8.25,6.78],[10.35,6.78],[12.45,6.78],[14.6,6.78],[14.6,8.0],[12.45,8.0],[10.35,8.0],[8.25,8.0]]

function shell(b,regions){
 // 布壁の向きだけを使い、絵の灯りを受けない面のuv。
 const plain=[[0,0],[1,0],[1,0],[0,0]]
 const print=(points,name,k=K.print)=>{const [a,p,c,q]=regions[name];b.face(points,white,k,[[a,q],[c,q],[c,p],[a,p]])}
 const sheet=(x,y,z,w,h,name,k)=>print([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],name,k)
 const across=(u0,u1,y0,y1,d,c,k,uv)=>b.face([[u0,y0,d],[u1,y0,d],[u1,y1,d],[u0,y1,d]],c,k,uv)
 const along=(d0,d1,y0,y1,u,c,k,uv)=>b.face([[u,y0,d0],[u,y0,d1],[u,y1,d1],[u,y1,d0]],c,k,uv)

 // 床と折板の天井
 b.face([[west-.1,F,-.02],[east+.1,F,-.02],[east+.1,F,back],[west-.1,F,back]],hex(0xdcd9d1),K.floor)
 b.face([[west,deckY,front],[east,deckY,front],[east,deckY,back],[west,deckY,back]],hex(0x4b4e50),K.deck)

 // 外壁の内面。東西は柱間1.88m、正面と奥は既設外観の柱芯に合わせる。
 along(front,back,0,deckY,west,panel,K.panel);along(front,back,0,deckY,east,panel,K.panel)
 across(west,east,0,deckY,back,panel,K.panel)
 across(west,exitWay[0]-.03,0,deckY,front,panel,K.panel)
 across(entryWay[1]+.03,east,0,deckY,front,panel,K.panel)
 across(exitWay[0]-.03,entryWay[1]+.03,doorTop+.12,deckY,front,panel,K.panel)
 // 閉じている中央の戸の裏
 const joints=[4.148,6.024,8.678,11.333,13.209]
 for(let i=0;i<4;i++)across(joints[i]+.012,joints[i+1]-.012,.02,doorTop,front-.03,dark,K.steel)
 for(const u of joints)b.box(u,doorTop/2,front-.02,.035,doorTop,.05,steel,K.steel)
 for(const [u0,u1] of [exitWay,entryWay])for(const u of [u0-.02,u1+.02])b.box(u,doorTop/2,.08,.045,doorTop,.22,steel,K.steel)
 b.box((exitWay[0]+entryWay[1])/2,doorTop+.06,.09,entryWay[1]-exitWay[0]+.12,.12,.2,steel,K.steel)

 const column=(u,d,alongU)=>{
  // H形柱。フランジ二枚とウェブ。
  if(alongU){b.box(u,deckY/2,d,.1,deckY,.012,steel,K.steel);b.box(u,deckY/2,d+.16,.1,deckY,.012,steel,K.steel);b.box(u,deckY/2,d+.08,.012,deckY,.16,steel,K.steel)}
  else{const s=u<8?1:-1;b.box(u,deckY/2,d,.012,deckY,.1,steel,K.steel);b.box(u+s*.18,deckY/2,d,.012,deckY,.1,steel,K.steel);b.box(u+s*.09,deckY/2,d,.18,deckY,.012,steel,K.steel)}
 }
 const bays=20,step=(back-front)/bays
 for(const [u,s] of [[west,1],[east,-1]]){
  for(let i=0;i<=bays;i++)column(u+s*.006,Math.min(back-.06,Math.max(front+.06,front+step*i)),false)
  for(const y of [3.0,3.42,5.6])b.box(u+s*.06,y,(front+back)/2,.07,.09,back-front,steel,K.steel)
  // 壁板の横目地
  for(const y of [1.52,4.5,6.7])b.box(u+s*.002,y,(front+back)/2,.003,.007,back-front,hex(0x94938e))
  for(let i=0;i<bays;i++){
   const a=front+step*i+.1,e=a+step-.2
   for(const [y0,y1] of [[.12,2.92],[3.5,5.52]]){
    if(s<0&&y0<1&&a>4)continue
    if(i%4===2&&y0<1)continue
    for(const [p,q] of [[a,e],[e,a]]){
     b.tube([[u+s*.115,y0,p],[u+s*.115,y1,q]],.009,steel,K.steel,5)
     b.tube([[u+s*.115,y0+.12,p+(q-p)*.043],[u+s*.115,y0+.38,p+(q-p)*.136]],.018,steel,K.steel,6)
    }
    for(const d of [a,e])for(const y of [y0,y1])b.box(u+s*.115,y,d,.012,.15,.13,steel,K.steel)
   }
  }
 }
 for(const [d,s] of [[front,1],[back,-1]]){
  for(const u of [.571+.1,2.18,...(s>0?[]:[4.1,5.971]),...(s>0?[]:[7.776,9.581,11.386]),15.19,16.65])column(u,s>0?d+.006:d-.17,true)
  for(const y of [s>0?doorTop+.16:3,5.6])b.box((west+east)/2,y,d+s*.06,east-west,.09,.07,steel,K.steel)
  for(const [u0,u1] of [[.75,2.12],[15.25,16.6]])for(const [y0,y1] of [[.12,3.7],[3.98,5.5]])for(const [p,q] of [[u0,u1],[u1,u0]])b.tube([[p,y0,d+s*.11],[q,y1,d+s*.11]],.009,steel,K.steel,5)
 }
 // 屋根を受けるトラス
 for(let i=0;i<10;i++){
  const d=2.0+3.72*i,w=east-west-.4,m=(east+west)/2
  b.box(m,6.1,d,w,.13,.12,truss,K.steel);b.box(m,7.52,d,w,.13,.12,truss,K.steel)
  for(let j=0;j<=10;j++){
   const u=west+.2+w*j/10
   b.box(u,6.81,d,.05,1.3,.05,truss,K.steel)
   if(j<10)b.box(u+w/20,6.81,d,.045,Math.hypot(1.3,w/10),.045,truss,K.steel,(j%2?1:-1)*Math.atan2(w/10,1.3))
  }
 }
 for(let j=0;j<9;j++)b.box(west+.7+1.86*j,7.66,(front+back)/2,.07,.14,back-front,truss,K.steel)
 // 銀色のダクトと白い冷媒管、天井カセット形空調
 const ribbed=(pts,r)=>b.tube(pts,r,silver,K.metal,14)
 for(const u of [7.3,13.9])ribbed([[u,6.42,front+.6],[u,6.42,back-.6]],.17)
 for(const d of [2.6,7.0,12.4,18.6,25.0,31.0])for(const [a,e] of [[7.3,4.7],[7.3,9.2],[13.9,11.7]]){
  ribbed([[a,6.42,d],[a+(e-a)*.35,6.36,d+.18],[a+(e-a)*.72,6.05,d+.3],[e,5.5,d+.35],[e,4.78,d+.35]],.105)
 }
 // 通路を横切る角ダクト。継ぎ目の細い枠を重ねる。
 for(const d of [8.9,20.6]){
  b.box(3.15,5.62,d,4.7,.36,.5,silver,K.metal)
  for(let i=0;i<5;i++)b.box(.95+1.1*i,5.62,d,.03,.4,.54,hex(0x9ca0a2),K.metal)
 }
 const cassette=(u,d)=>{
  b.box(u,4.66,d,.84,.2,.84,hex(0xb8babb));b.box(u,4.54,d,.95,.035,.95,hex(0xe9e8e3))
  b.box(u,4.519,d,.46,.008,.46,hex(0x9fa1a0))
  for(let i=0;i<9;i++)b.box(u,4.513,d-.2+.05*i,.45,.006,.012,hex(0xd8d7d2))
  for(const [x,z,w,t] of [[0,.36,.6,.07],[0,-.36,.6,.07],[.36,0,.07,.6],[-.36,0,.07,.6]])b.box(u+x,4.518,d+z,w,.01,t,hex(0x3b3d3e))
  for(const x of [-.38,.38])for(const z of [-.38,.38])b.tube([[u+x,4.76,d+z],[u+x,6.05,d+z]],.006,silver,K.metal,5)
 }
 for(const [u,d] of [[4.55,3.1],[9.2,7.35],[11.7,2.95],[4.55,12.75],[4.55,18.95],[4.55,25.35],[9.2,18.95],[11.7,25.35]])cassette(u,d)
 const pipe=hex(0xe4e2dc)
 b.tube([[5.2,4.95,.4],[5.2,4.95,30]],.028,pipe,0,8)
 b.tube([[5.2,4.95,3.1],[4.9,4.7,3.1]],.025,pipe,0,8)
 for(const d of [5.1,11.2,17.4])b.tube([[5.2,4.95,d],[4.1,4.95,d],[4.1,5.35,d],[1.0,5.35,d],[1.0,5.35,d+1.5]],.022,pipe,0,7)
 b.tube([[8.6,5.0,4.9],[8.6,5.0,10.2],[15.9,5.0,10.2]],.025,pipe,0,8)

 // 照明レールと直管、筒形の灯具
 const strip=(u,y,d,len,acrossU)=>{
  b.at(u,y,d,acrossU?0:Math.PI/2,()=>{
   b.box(0,.06,0,len+.5,.035,.035,hex(0x26282a),K.steel);b.box(0,.022,0,len,.045,.05,hex(0xd6d7d5));b.box(0,-.008,0,len-.02,.022,.034,[1.45,1.42,1.36],K.glow)
   for(const s of [-1,1])b.tube([[s*len*.42,.075,0],[s*len*.42,6.04-y,0]],.004,silver,K.metal,4)
  })
 }
 const spot=(u,y,d,turn)=>b.at(u,y,d,turn,()=>{
  b.lathe(0,0,0,[[0,.16],[.045,.16],[.045,0],[.036,0]],hex(0x141517),K.steel,14);b.lathe(0,.004,0,[[.036,0],[0,.002]],[1.35,1.22,1.02],K.glow,14)
  b.tube([[0,.16,0],[0,.29,0]],.008,hex(0x141517),K.steel,6)
 })
 for(let k=0;k<6;k++)strip(3.3,4.84,2.55+6.1*k,1.2,true)
 for(let k=0;k<12;k++){const d=1.02+3.05*k;for(const u of [2.1,4.8])spot(u,4.6,d,0)}
 b.box(2.1,4.9,18.2,.034,.034,35,hex(0x26282a),K.steel);b.box(4.8,4.9,18.2,.034,.034,35,hex(0x26282a),K.steel)
 for(const u of [8.2,11.2,14.2])strip(u,5.25,7.4,1.2,false)
 for(const u of [7.4,10.6,13.8])strip(u,4.84,1.9,1.2,true)

 // 仕切り。通路側は織り目のある灰緑の壁紙、天端まで4.4m。
 const lane=[[0,-1],[1,-1],[1,-1],[0,-1]]
 const openings=[[door.d0,door.d1],[17.7,19.5],[23.2,25.0]]
 let from=4.4
 for(const [a,e] of openings){
  along(from,a,F,wallTop,wallU,olive,K.cloth,lane)
  along(a,e,door.h+.03,wallTop,wallU,olive,K.cloth,lane)
  from=e
 }
 along(from,back,F,wallTop,wallU,olive,K.cloth,lane)
 b.face([[wallU,wallTop,4.4],[room.u0,wallTop,4.4],[room.u0,wallTop,back],[wallU,wallTop,back]],oliveDark)
 b.box(wallU-.006,.05,(4.4+door.d0)/2,.012,.08,door.d0-4.4,hex(0x3b3a37));b.box(wallU-.006,.05,(door.d1+17.7)/2,.012,.08,17.7-door.d1,hex(0x3b3a37))
 b.box(wallU-.006,.05,(19.5+23.2)/2,.012,.08,3.7,hex(0x3b3a37));b.box(wallU-.006,.05,(25+back)/2,.012,.08,back-25,hex(0x3b3a37))

 // 正面を向いた大壁。横11.2mの壁画、上に仕切り地の帯。
 const {u0,u1,y0,y1}=muralSize
 b.face([[u0,y0,4.4],[u1,y0,4.4],[u1,y1,4.4],[u0,y1,4.4]],white,K.mural,[[0,1],[1,1],[1,0],[0,0]])
 across(u0,east,y1,wallTop,4.4,olive,K.cloth);across(u0,east,F,y0,4.4,hex(0x3b3a37))
 b.face([[u0,wallTop,4.4],[east,wallTop,4.4],[east,wallTop,4.52],[u0,wallTop,4.52]],oliveDark)
 b.face([[u0,F,4.4],[u0,F,4.52],[u0,wallTop,4.52],[u0,wallTop,4.4]],olive,K.cloth,plain)

 // 両開き戸。通路側へ約165度開き、上部に閉鎖装置。
 const leaf=(hinge,s,yawOpen,height,width)=>b.at(wallU-.02,0,hinge,yawOpen,()=>{
  // 局所x=蝶番から戸先、正面-zが通路側。
  const w=width
  b.box(s*w/2,F+height/2,0,w-.006,height-.01,.04,leafTone,K.steel)
  for(const z of [-1,1]){
   b.box(s*(w-.2),1.35,z*.022,.1,1.24,.004,hex(0x2c3234),K.steel);b.box(s*(w-.2),1.35,z*.0245,.07,1.2,.003,hex(0xa3b0ab),K.metal)
   b.lathe(s*(w-.07),1.0,z*.03,[[.026,-.026],[.026,.026]],silver,K.metal,10)
   b.tube([[s*(w-.07),1.0,z*.03],[s*(w-.07),1.0,z*.065],[s*(w-.2),1.0,z*.065]],.009,silver,K.metal,6)
  }
  b.box(s*.24,height-.09,-.045,.25,.065,.05,silver,K.metal)
  b.tube([[s*.32,height-.05,-.06],[s*.46,height-.02,-.13],[s*.2,height+.04,-.05]],.01,silver,K.metal,5)
  for(const y of [.3,1.25,2.15])b.box(0,y,-.008,.03,.12,.05,silver,K.metal)
 })
 const jamb=(a,e,h)=>{
  for(const d of [a,e])b.box((wallU+room.u0)/2-.005,h/2+.015,d,.15,h+.03,.045,hex(0x8a8f92),K.steel)
  b.box((wallU+room.u0)/2-.005,h+.03,(a+e)/2,.15,.05,e-a+.045,hex(0x8a8f92),K.steel)
 }
 jamb(door.d0,door.d1,door.h)
 // 通路の壁はyaw=-90度で右が手前。戸を戸口から外へ回した姿勢で置く。
 leaf(door.d0,1,-Math.PI/2-Math.PI/12,door.h,.9);leaf(door.d1,-1,-Math.PI/2+Math.PI/12,door.h,.9)
 for(const [a,e] of openings.slice(1)){
  jamb(a,e,2.43)
  leaf(a+.02,-1,-Math.PI/2,2.42,.875);leaf(e-.02,1,-Math.PI/2,2.42,.875)
  b.at(wallU-.012,1.62,a-.42,-Math.PI/2,()=>{b.box(0,0,.004,.31,.355,.008,hex(0x2d2a2f));sheet(0,0,-.001,.3,.337,'seminar')})
 }
 b.at(wallU-.01,1.5,4.99,-Math.PI/2,()=>{b.box(0,0,.005,.762,1.108,.008,hex(0xe9e9e8));sheet(0,0,-.0005,.76,1.105,'statement');sheet(.45,-.49,.004,.11,.11,'qr')})
 // 奥の壁。非常口の表示と黒い戸。
 b.box(3.1,1.2,back-.03,1.7,2.4,.05,dark,K.steel);b.box(3.1,1.2,back-.06,.012,2.4,.012,steel,K.steel)
 const exitSign=(u,y,d,yaw)=>b.at(u,y,d,yaw,()=>{b.box(0,0,.03,.42,.225,.055,hex(0xe6e8e6));sheet(0,0,-.001,.4,.2,'exit',K.screen)})
 exitSign(3.1,2.75,back-.12,0)
 exitSign((exitWay[0]+exitWay[1])/2,4.02,front+.14,Math.PI);exitSign((entryWay[0]+entryWay[1])/2,4.02,front+.14,Math.PI)
 // 通路奥の立入止め
 for(const u of [2.35,4.2]){
  b.box(u,F+.015,25.9,.36,.03,.36,hex(0x2a2628));b.lathe(u,F+.03,25.9,[[.14,0],[.115,.16]],hex(0xd23a24),0,18);b.lathe(u,F+.03,25.9,[[.115,.16],[.085,.36]],hex(0xeeeae2),0,18);b.lathe(u,F+.03,25.9,[[.085,.36],[.034,.66],[0,.67]],hex(0xd23a24),0,18)
 }
 for(let i=0;i<10;i++)b.tube([[2.3+.195*i,F+.6,25.9],[2.3+.195*(i+1),F+.6,25.9]],.019,i%2?hex(0x1c1b1c):hex(0xe2b81f),0,8)

 // ---- 展示室の内側 ----
 const lampAt=(centre,s,a,e)=>[[(a-centre)/s,s],[(e-centre)/s,s],[(e-centre)/s,s],[(a-centre)/s,s]]
 const long=(d,yaw,sign)=>{
  // 長い二面。柱間1.8mが五つと1.65m。右向き・左向きの違いは作品側で扱う。
  for(let i=0;i<6;i++){
   const a=room.u0+1.8*i,e=Math.min(room.u1,a+1.8),c=i<5?a+.45:14.98,s=i<5?.9:.74
   across(a,e,F,2.06,d,olive,K.cloth,lampAt(c,s,a,e));across(a,e,2.06,2.87,d,oliveDark,K.cloth)
  }
  across(room.u0,room.u1+.5,2.87,wallTop,d,olive,K.cloth)
  for(const u of [room.u0+.05,...[1,2,3,4,5].map(i=>room.u0+1.8*i),room.u1-.05])b.box(u,1.44,d+sign*.026,.1,2.86,.05,wood,K.wood)
  for(const [y,h] of [[2.87,.07],[2.085,.06],[.055,.09]])b.box((room.u0+room.u1)/2,y,d+sign*.03,room.u1-room.u0,h,.045,wood,K.wood)
 }
 long(room.d0,Math.PI,1);long(room.d1,0,-1)
 b.box((wallU+east)/2,wallTop/2,room.d1+.07,east-wallU,wallTop,.12,oliveDark)
 // 西壁の内側。戸口の左右と上。
 for(const [a,e,c,s] of [[room.d0,door.d0,5.02,.9],[door.d1,room.d1,8.8,.92]]){
  along(a,e,F,2.06,room.u0,olive,K.cloth,lampAt(c,s,a,e));along(a,e,2.06,2.87,room.u0,oliveDark,K.cloth)
  for(const [y,h] of [[2.87,.07],[2.085,.06],[.055,.09]])b.box(room.u0+.03,y,(a+e)/2,.045,h,e-a,wood,K.wood)
  for(const d of [a+.05,e-.05])b.box(room.u0+.026,1.44,d,.05,2.86,.1,wood,K.wood)
 }
 along(room.d0,room.d1,2.87,wallTop,room.u0,olive,K.cloth);along(door.d0,door.d1,door.h,2.87,room.u0,oliveDark,K.cloth)
 b.box(room.u0+.03,2.87,(door.d0+door.d1)/2,.045,.07,door.d1-door.d0,wood,K.wood)
 // 東の黒い壁。上端2.9mで止まり、奥に外壁の鉄骨が見える。
 {
  const a=room.d0,e=9.25,s=.946,c=a+s/2
  along(a,e,F,2.06,room.u1,black,K.cloth,lampAt(c,s,a,e));along(a,e,2.06,2.87,room.u1,blackTop,K.cloth)
  b.box(room.u1+.05,1.44,(a+e)/2,.09,2.86,e-a,blackTop)
  for(const [y,h] of [[2.895,.05],[2.085,.06],[.055,.09]])b.box(room.u1-.03,y,(a+e)/2,.045,h,e-a,wood,K.wood)
  for(const d of [a+.05,e+.02])b.box(room.u1-.026,1.45,d,.05,2.9,.1,wood,K.wood)
  // 隣の開口は暗色の幕、上に黒い板。
  along(9.3,room.d1,2.06,2.87,room.u1,blackTop,K.cloth)
  const folds=56,line=y=>Array.from({length:folds+1},(_,i)=>[room.u1+.035+.028*Math.sin(i*1.571),y,9.3+(room.d1-9.32)*i/folds])
  b.loft([line(.06),line(2.06)],hex(0x3b4247),0,false)
  b.tube([[room.u1+.03,2.05,9.28],[room.u1+.03,2.05,room.d1]],.012,steel,K.steel,6)
 }

 // 開いた二枚の外戸の掲示。戸は既設の面を回し、内側だった面の金物と紙をここで足す。
 b.at(entryWay[1]-.004,0,-.0774,-SWING,()=>{
  for(const [x,y] of [[.68,1.985],[1.13,1.695],[.7,1.395]])sheet(x,y,-.004,.43,.282,'logo')
  sheet(.26,1.675,-.004,.42,.297,'entrance');sheet(.28,1.095,-.004,.42,.297,'hours')
  b.box(1.5,1.0,-.004,.15,.62,.008,silver,K.metal);b.box(1.5,1.0,-.0095,.1,.57,.004,hex(0x5d6f66),K.metal)
  lever(1.7,1.0,-1)
 })
 b.at(exitWay[0]+.004,0,-.0774,SWING,()=>lever(-1.7,1.0,1))
 function lever(x,y,s){
  b.box(x,y,-.006,.055,.23,.012,silver,K.metal);b.tube([[x,y,-.01],[x,y,-.055],[x+s*.12,y,-.055]],.01,silver,K.metal,7)
  b.at(x,y+.075,-.012,0,()=>b.plate(Array.from({length:12},(_,i)=>[.015*Math.cos(i*.5236),.015*Math.sin(i*.5236)]),0,.012,hex(0x4a4c4f),K.metal))
 }
 // 閉じた戸の掲示
 for(const [i,name] of ['hours','stamp','toilet'].entries())sheet(12.93,2.02-.306*i,-.004+.0,.42,.297,name)
 for(const [i,name] of ['stamp','toilet'].entries())sheet(10.3,1.86-.45*i,-.004,.6,.424,name)
 // 玄関マット
 for(const [a,e] of [exitWay,entryWay])b.box((a+e)/2,F+.006,.72,1.5,.012,.9,hex(0x25375c),K.carpet)
 // 西壁の小さな機器と紙。紙面は判読できず、行の濃淡だけを残す。
 b.box(west+.2,1.62,front+step*4,.06,.24,.12,hex(0xe2e1dc))
 b.at(west+.006,1.62,1.13,Math.PI/2,()=>{sheet(0,0,-.002,.21,.42,'memo')});b.at(west+.006,1.62,6.4,Math.PI/2,()=>sheet(0,0,-.002,.21,.3,'memo'))
}

function exhibits(b,regions){
 const print=(points,name)=>{const [a,p,c,q]=regions[name];b.face(points,white,K.print,[[a,q],[c,q],[c,p],[a,p]])}
 const sheet=(x,y,z,w,h,name,k=K.print)=>{const [a,p,c,q]=regions[name];b.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],white,k,[[a,q],[c,q],[c,p],[a,p]])}
 const gold=hex(0xd8b04a)
 function picture(u,d,yaw,i){
  const wide=works[i][2],w=wide?.75:.56,h=wide?.56:.75
  b.at(u,1.44,d,yaw,()=>{
   // 外へ傾いた金の見込みと、内側へ下がる面。
   const ring=(k,z)=>[[-w/2+k,-h/2+k,z],[w/2-k,-h/2+k,z],[w/2-k,h/2-k,z],[-w/2+k,h/2-k,z]]
   const steps=[ring(0,-.004),ring(0,-.036),ring(.012,-.042),ring(.04,-.026),ring(.046,-.022)]
   for(let j=0;j<4;j++)for(let q=0;q<4;q++){const e=(q+1)%4;b.face([steps[j][q],steps[j][e],steps[j+1][e],steps[j+1][q]],j?gold:hex(0x2b2118),j?K.gold:0)}
   sheet(0,0,-.02,w-.09,h-.09,'white')
   const aw=wide?.505:.35,ah=wide?.35:.505
   b.box(0,0,-.0212,aw+.012,ah+.012,.0012,hex(0xc9c4b8));sheet(0,0,-.0222,aw,ah,'art'+i)
   // 名札と、右隣の二次元符号
   b.box(0,-.52,-.004,.212,.094,.006,hex(0xe5e4e1));sheet(0,-.52,-.0076,.21,.092,'card'+i);sheet(.145,-.53,-.0045,.055,.055,'qr')
   // 真鍮の曲がり腕と黒い横長の灯具
   b.lathe(0,.655,-.055,[[.0,-.008],[.03,-.006],[.03,.006],[0,.008]],brass,K.gold,12)
   b.tube([[0,.655,-.055],[0,.70,-.09],[0,.725,-.14],[0,.70,-.185],[0,.645,-.2]],.007,brass,K.gold,7)
   b.tube([[-.13,.63,-.2],[.13,.63,-.2]],.028,hex(0x1b1a18),K.lacquer,10)
   b.box(0,.604,-.196,.22,.006,.03,[1.5,1.22,.78],K.glow)
  })
 }
 const S=room.d0+.004,N=room.d1-.004,W=room.u0+.004,E=room.u1-.004
 picture(W,5.92,Math.PI/2,0);picture(W,5.02,Math.PI/2,1)
 for(let i=0;i<10;i++)picture(room.u0+.45+.9*i,S,Math.PI,2+i)
 picture(15.35,S,Math.PI,12)
 for(let i=0;i<5;i++)picture(E,room.d0+.473+.946*i,-Math.PI/2,13+i)
 picture(15.72,N,0,18);picture(14.98,N,0,19)
 for(let i=0;i<10;i++)picture(room.u0+8.55-.9*i,N,0,20+i)
 picture(W,9.72,Math.PI/2,30);picture(W,8.80,Math.PI/2,31)

 // 祇園車三台と囲い
 b.at(10.40,F,7.39,0,()=>festivalCar(b,0,print,regions))
 b.at(12.62,F,7.39,Math.PI,()=>festivalCar(b,1,print,regions))
 b.at(15.98,F,1.45,-Math.PI/2,()=>festivalCar(b,1,print,regions))
 belt(b,pen,true);belt(b,guard);belt(b,divider)

 // 導入部。赤い毛氈の上に具足、太刀、兜、具足。
 b.box(8.25,F+.006,3.79,5.3,.012,1.2,hex(0xcf1822),K.carpet)
 b.box(11.82,F+.006,4.04,1.55,.012,.7,hex(0xcf1822),K.carpet)
 b.at(6.81,F+.012,3.85,0,()=>armor(b,true));b.at(9.62,F+.012,3.85,0,()=>armor(b,false))
 b.at(8.27,F+.012,3.88,0,()=>helmet(b,print))
 b.at(7.56,F+.012,3.92,0,()=>{
  // 立て掛けの太刀。柄を下にし、鞘が上へわずかに反る。
  const blackLacquer=hex(0x17141a),scabbard=hex(0x8a642c)
  b.box(0,.02,0,.34,.04,.2,blackLacquer,K.lacquer);b.box(.05,.3,.05,.03,.56,.03,blackLacquer,K.lacquer);b.box(.05,.55,.01,.07,.025,.11,blackLacquer,K.lacquer)
  const curve=t=>[-.1+.17*t+.05*t*t,.06+1.02*t,0]
  b.tube([0,.08,.16,.24].map(curve),[.019,.018,.017,.018],hex(0xc9a552),K.gold,8)
  for(let i=0;i<7;i++){const p=curve(.02+.032*i);b.lathe(p[0],p[1],p[2],[[.0205,-.006],[.0205,.006]],hex(0x2a2730),0,8)}
  const g=curve(.255);b.lathe(...g,[[0,-.005],[.042,-.004],[.042,.004],[0,.005]],hex(0xb58a3a),K.gold,16)
  b.tube(Array.from({length:9},(_,i)=>curve(.265+.735*i/8)),[.018,.018,.0175,.017,.0165,.016,.0155,.015,.012],scabbard,K.lacquer,9)
  for(const t of [.36,.5,.99]){const p=curve(t);b.lathe(...p,[[.02,-.018],[.02,.018]],hex(0xd0a245),K.gold,10)}
  b.tube([curve(.36),[.05,.36,-.035],[.11,.33,-.03],curve(.5)],.007,hex(0x5c3a8a),0,6)
 })
 for(const [u,name] of [[7.2,'cardFur'],[8.72,'cardHelmet'],[10.35,'cardGold']])b.at(u,F+.012,3.33,0,()=>{
  b.face([[-.1,0,-.03],[.1,0,-.03],[.1,.3,.03],[-.1,.3,.03]],hex(0xe7e5de));b.face([[-.1,0,.12],[.1,0,.12],[.1,.3,.03],[-.1,.3,.03]],hex(0xd8d6cf))
  print([[-.099,.002,-.0318],[.099,.002,-.0318],[.099,.299,.0282],[-.099,.299,.0282]],name)
 })
 // 青と桃の台。上の人形は既存キャラクターのため作らない。
 for(const [u,tone] of [[11.15,0x4fa3c4],[11.95,0xe59ab4]])b.at(u,F+.012,4.02,0,()=>{b.box(0,.15,0,.44,.3,.44,hex(tone));b.box(0,.306,0,.46,.012,.46,hex(0xf0eeea));sheet(0,.2,-.222,.2,.064,'sanrio')})

 // 案内の55型表示器。白い車輪付きの台。
 b.at(15.75,F,2.83,0,()=>{
  b.box(0,1.49,.03,1.24,.71,.055,hex(0x0e0f11),K.steel);sheet(0,1.49,-.0005,1.21,.68,'monitor',K.screen)
  for(const s of [-1,1]){b.box(s*.22,.78,.09,.045,1.4,.045,hex(0xdadad6));b.box(s*.36,.09,.05,.05,.045,.62,hex(0xdadad6));for(const z of [-.22,.32])b.lathe(s*.36,.034,z,[[0,-.034],[.03,-.028],[.034,0],[.03,.028],[0,.034]],hex(0x2b2c2e),0,10)}
  b.box(0,.12,.09,.76,.045,.05,hex(0xdadad6));b.box(0,.72,.09,.5,.02,.3,hex(0xe6e6e2))
 })
}

// 既設正面の二枚の戸を開ける。戻す値を控え、解放時に元の配列へ返す。
function openFront(scene){
 const site=scene?.getObjectByName('コモンズ-E　正面')
 if(!site)return null
 const undo=[]
 const swing=[[2.282,1,Math.PI-SWING],[15.075,-1,-(Math.PI-SWING)]]
 let leaves=0
 for(const mesh of site.children){
  const g=mesh.geometry,p=g?.attributes.position
  if(!p)continue
  if(mesh.name==='コモンズ-E　扉の掲示'){
   // 中央左の三枚は残し、六月の映像で置き換わる右側だけを休ませる。
   const old={start:g.drawRange.start,count:g.drawRange.count}
   g.setDrawRange(0,18);undo.push(()=>g.setDrawRange(old.start,old.count))
   continue
  }
  const color=g.attributes.color,tone=i=>Math.round(color.getX(i)*255)*65536+Math.round(color.getY(i)*255)*256+Math.round(color.getZ(i)*255)
  const moved=[]
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),y=p.getY(i),v=p.getZ(i)
   if(y>3.8||v<-.14||v>.2)continue
   let next
   if(mesh.name==='鉄骨・立体文字・国旗'){
    const t=tone(i)
    if(t===0x4b515c&&v>-.075&&v<-.015&&(u>2.28&&u<4.15||u>13.21&&u<15.07)){next=turn(u,v,u<8?0:1);leaves++}
    else if(t===0x161d25&&v>-.14&&v<-.12&&(u<2.3||u>15.05))next=[u<8?4.148:13.209,v]
   }else if(mesh.name==='戸金物・案内文字'&&(u>3.9&&u<4.12||u>13.24&&u<13.45))next=turn(u,v,u<8?0:1)
   if(next)moved.push([i,u,v,...next])
  }
  if(!moved.length)continue
  for(const [i,,,u,v] of moved){p.setX(i,u);p.setZ(i,v)}
  p.needsUpdate=true;g.computeBoundingSphere()
  undo.push(()=>{for(const [i,u,v] of moved){p.setX(i,u);p.setZ(i,v)}p.needsUpdate=true;g.computeBoundingSphere()})
 }
 function turn(u,v,k){
  const [h,,a]=swing[k],x=u-h,z=v-.005,c=Math.cos(a),s=Math.sin(a)
  return [h+c*x-s*z,.005+s*x+c*z]
 }
 return {leaves,close(){while(undo.length)undo.pop()()}}
}

// 線分までの距離。柵と開いた戸の当たりに使う。
function near(u,d,line,r){
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,e]=line[i],x=c-a,z=e-b,t=Math.max(0,Math.min(1,((u-a)*x+(d-b)*z)/(x*x+z*z)))
  if(Math.hypot(u-a-t*x,d-b-t*z)<r)return true
 }
 return false
}
const inside=(u,d,[a,c,b,e],m=0)=>u>a-m&&u<c+m&&d>b-m&&d<e+m
// 歩ける面。[左,右,手前,奥]
const ways=[[1.05,16.4,.56,2.82],[1.05,5.22,.56,25.3],[5.2,5.74,.56,4.12],[5.1,6.0,door.d0+.24,door.d1-.24],[room.u0+.3,room.u1-.27,room.d0+.28,room.d1-.28],
 [exitWay[0]+.24,exitWay[1]-.24,-1.3,.62],[entryWay[0]+.24,entryWay[1]-.24,-1.3,.62]]
// 展示物と開いた戸。
const solids=[[15.5,16.6,.4,2.5],[15.1,16.6,2.5,3.2],[8.25,14.6,6.78,8.0],[5.25,5.5,5.62,door.d0],[5.25,5.5,door.d1,9.17]]
const leafLines=[[[exitWay[0],-.05],[.55,-.68]],[[entryWay[1],-.05],[16.8,-.68]]]

export function installHall({meshes,light,mobile}){
 const {texture,regions}=hallPrints(),mural=hallMural()
 const material=hallMaterial(light,texture,mural,room)
 const made=[]
 for(const [name,fill] of [['S17　館内の壁と設備',shell],['S17　漫画展の展示物',exhibits]]){
  const b=builder();fill(b,regions)
  const mesh=new T.Mesh(b.geometry(),material)
  mesh.name=name;mesh.userData.label='S17 interior'
  meshes.push(mesh);made.push(mesh)
 }
 let entrance=null,closed=false,looked=0
 const [cx,cz]=toWorld(8.7,6),far=(mobile?46:70)**2
 return {
  floor(x,z,eye){
   const [u,d]=toHall(x,z)
   if(u<.3||u>17.1||d<-1.3||d>38)return undefined
   if(Number.isFinite(eye)&&Math.abs(eye-1.67)>1.6)return undefined
   if(d<=0){
    for(const line of leafLines)if(near(u,d,line,.24))return false
    for(const w of ways.slice(5))if(inside(u,d,w))return 0
    // 戸口の両脇は既設の外壁。広場側は会場の通行判定に任せる。
    return d>-.3?false:undefined
   }
   if(!ways.some(w=>inside(u,d,w)))return false
   if(solids.some(s=>inside(u,d,s,.2)))return false
   if(near(u,d,divider,.2)||near(u,d,guard,.22))return false
   return F
  },
  update(camera){
   if(closed)return
   // 館はシーンへ加わる前に組み立てる。最初の更新で既設正面を探し、戸を開ける。
   if(!entrance&&looked++%30===0)entrance=openFront(made[0].parent)
   const dx=camera.position.x-cx,dz=camera.position.z-cz
   made[1].visible=dx*dx+dz*dz<far
  },
  dispose(){
   if(closed)return
   closed=true
   entrance?.close();entrance=null
   texture.dispose();mural.dispose()
  }
 }
}
