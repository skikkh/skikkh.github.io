// P32　パビリオン・イベント当日登録／免税センターの館内。registration.js と同じ局所座標（右 s、上 y、広場側 v、単位 m）。
// 会期中の写真3枚の外観と、公開された免税カウンターの写真から、同じ寸法で全ての写真が合うように逆算した。
// 根拠・誤差・未確認の箇所は 調査/返却/親への報告.md を参照。
import * as T from './lib/three.module.min.js'
import {builder,bodyMaterial,printMaterial,K,lamps,lampHeight} from './hall-p32-kit.js'
import {sheets} from './hall-p32-print.js'
import {FLOOR,room,booth,openings,desk,desks,lanes,route,queue,table,board,terminals,notice,extinguisher,local,floor} from './hall-p32-plan.js'
const half=Math.PI/2
const white=0xf2f1eb,base=0x5a5d60,ground=0xe2dfd6,steel=0x4b4e52,plank=0xbca564
const blue=0x2649b2,deep=0x1b3a9b,yellow=0xfbb828,black=0x17181b,chrome=0xb9bcbd,navy=0x1f3270,red=0xb3202c
const roof=v=>7.62+.033*(v+.922)
// 同じ建物の鉄骨の割付け。写真で見えた左壁の柱3本と約0.4m以内で合う。
const frames=[-3.12,-6.07,-9.02,-12.22,-15.42,-17.96,-20.5,-23.2,-25.8]
const {left:L,right:R,front:F,back:B,high:H,outer:O,rear:E}=room

// 床、白い壁、奥の小部屋、屋根裏。遠くからも戸口越しに見える大きな面だけをまとめる。
function shell(b){
 const {face,block,beam,rod}=b
 const wall=(p,q,y0,y1)=>face(white,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]])
 face(ground,[[L,FLOOR,F],[R,FLOOR,F],[R,FLOOR,B],[L,FLOOR,B]],K.floor)
 // 左・奥・右の白い壁と、上端の見込み。
 wall([L,F],[L,booth.front],FLOOR,H);wall([L,booth.front],[L,B],booth.high,H)
 wall([booth.right,B],[R,B],FLOOR,H);wall([L,B],[booth.right,B],booth.high,H);wall([R,B],[R,F],FLOOR,H)
 block(white,L-.09,L,H-.03,H,B-.09,F);block(white,L-.09,R+.05,H-.03,H,B-.09,B);block(white,R,R+.05,H-.03,H,B,F)
 // 正面の壁の内側。二つの開口の上は扉枠の上端から塞ぐ。
 let from=R
 for(const [l,r] of [...openings].reverse()){
  wall([from,F],[r,F],FLOOR,H);wall([r,F],[l,F],3.113,H);from=l
  for(const s of [l,r])wall([s,F],[s,-2.5],FLOOR,3.113)
 }
 wall([from,F],[L,F],FLOOR,H)
 face(white,[[L,H,F],[R,H,F],[R,H,-1.02],[L,H,-1.02]])
 // 奥の小部屋。
 wall([L,booth.front],[booth.right,booth.front],FLOOR,booth.high)
 const [a,c]=booth.door,top=2.02
 wall([booth.right,booth.front],[booth.right,c],FLOOR,booth.high);wall([booth.right,a],[booth.right,B],FLOOR,booth.high);wall([booth.right,c],[booth.right,a],top,booth.high)
 face(white,[[L,booth.high,booth.front],[booth.right,booth.high,booth.front],[booth.right,booth.high,B],[L,booth.high,B]])
 // 壁の足元の濃い灰色の見切り。
 const skirt=(s0,s1,v0,v1)=>block(base,s0,s1,FLOOR,FLOOR+.06,v0,v1)
 skirt(L,L+.008,booth.front,F);skirt(L,booth.right,booth.front,booth.front+.008);skirt(booth.right,booth.right+.008,c,booth.front);skirt(booth.right,booth.right+.008,B,a)
 skirt(booth.right,8.96,B,B+.008);skirt(9.78,R,B,B+.008);skirt(R-.008,R,B,F)
 skirt(L,openings[0][0],F-.008,F);skirt(openings[0][1],openings[1][0],F-.008,F);skirt(openings[1][1],R,F-.008,F)
 // 壁の上に見える外壁の下地板と折板屋根。
 face(plank,[[O,3.45,-1.02],[O,3.45,E],[O,roof(E),E],[O,roof(-1.02),-1.02]],K.board,[0,24.98,24.98,0])
 face(plank,[[O,3.45,E],[R+.07,3.45,E],[R+.07,roof(E),E],[O,roof(E),E]],K.board,[0,12.2,12.2,0])
 face(0x7a6751,[[R+.07,H-.05,E],[R+.07,H-.05,-1.02],[R+.07,roof(-1.02),-1.02],[R+.07,roof(E),E]],K.board,[0,24.98,24.98,0])
 face(plank,[[R+.07,H,-1.02],[O,H,-1.02],[O,roof(-1.02),-1.02],[R+.07,roof(-1.02),-1.02]],K.board,[0,12.2,12.2,0])
 face(0x8f8f8c,[[O,roof(-1.02),-1.02],[R+.07,roof(-1.02),-1.02],[R+.07,roof(E),E],[O,roof(E),E]],K.deck)
 // 左の柱。白い壁の上で外壁から張り出すH形鋼。
 for(const v of frames){
  for(const s of [O+.03,O+.2])block(steel,s-.007,s+.007,3.3,roof(v)-.1,v-.09,v+.09)
  block(steel,O+.03,O+.2,3.3,roof(v)-.1,v-.006,v+.006)
 }
 // 梁。
 for(const v of [-3.12,-9.02,-15.42,-20.5])for(const [y,w,h] of [[.24,.16,.014],[.4,.01,.32],[.56,.16,.014]])beam(steel,[O,roof(v)-y,v],[R+.07,roof(v)-y,v],w,h)
 for(const [y,w,h] of [[.3,.2,.016],[.5,.012,.4],[.7,.2,.016]])beam(steel,[3.9,roof(-1.1)-y,-1.1],[3.9,roof(E)-y,E],w,h)
 for(let i=0;i<13;i++){const v=-1.6-i*1.98;block(0x66696b,O,R+.07,roof(v)-.13,roof(v)-.07,v-.07,v+.07)}
 for(const s of [.9,3.9,6.9])block(steel,s-.09,s+.09,3.45,roof(E)-.1,E,E+.18)
 // 柱間ごとのX形の筋交い。中ほどに締め金具。
 const brace=(p,q)=>{
  const at=t=>p.map((v,i)=>v+(q[i]-v)*t)
  rod(steel,p,q,.011,5,K.paint);rod(steel,at(.4),at(.46),.026,6,K.paint)
 }
 for(let i=1;i<frames.length;i++){const p=frames[i-1]-.1,q=frames[i]+.1;for(const [y,z] of [[3.3,6.9],[6.9,3.3]])brace([O+.1,y,p],[O+.1,z,q])}
 for(const [p,q] of [[.99,3.81],[3.99,6.81]])for(const [y,z] of [[3.6,6.5],[6.5,3.6]])brace([p,y,E+.09],[q,z,E+.09])
}

// 受付台、札、支柱、机、端末、灯具。近くでだけ描く。
function fittings(b,mobile){
 const {at,face,box,block,beam,rod,lathe}=b
 const round=mobile?8:12
 for(const d of desks)counter(d)
 function counter({from,turn}){
  // x は広場側の端から奥へ、z は来場者側へ。
  at([0,0,from],half)
  const w=desk.length,leg=.15,y=desk.foot
  block(blue,0,w,desk.top-.09,desk.top,desk.ledge,desk.front)
  for(const x of [0,w-leg]){
   block(blue,x,x+leg,y,desk.top-.09,desk.ledge,desk.front)
   block(blue,x?w-.03:0,x?w:.03,y,desk.low,desk.back,desk.ledge)
  }
  block(deep,leg,w-leg,y,desk.top-.09,desk.front-.09,desk.front-.06)
  block(blue,.03,w-.03,desk.low-.03,desk.low,desk.back,desk.ledge)
  block(deep,leg,w-leg,desk.low,desk.top-.09,desk.ledge,desk.ledge+.02)
  for(const x of [.1,w-.1])for(const z of [desk.front-.06,desk.back+.07]){
   for(const o of [-.022,.022])rod(black,[x+o-.011,FLOOR+.034,z],[x+o+.011,FLOOR+.034,z],.034,round,K.paint)
   block(black,x-.012,x+.012,FLOOR+.03,y,z-.018,z+.018)
  }
  for(const x of [w-2.1,w-.95])till(x)
  for(const x of [w-1.3,w-.17])tablet(x)
  sign(from-(w-1.1),turn)

  function till(x){
   at([0,0,from],half)
   // 決済端末の後ろの画面。来場者からは黒い背面と取付金具が見える。
   rod(black,[x,desk.low,desk.back+.17],[x,1.14,desk.back+.17],.016,6,K.paint);block(black,x-.1,x+.1,desk.low,desk.low+.012,desk.back+.12,desk.back+.25)
   // 画面の手前のキーボードと、台の端寄りの白い読取機。
   block(black,x-.15,x+.17,desk.low,desk.low+.02,desk.back+.005,desk.back+.115);block(0xeeeeec,x-.22,x-.17,desk.low,desk.low+.028,desk.back+.01,desk.back+.15)
   at([desk.back+.18,1.145,from-x],half,.14)
   box(black,0,0,0,.53,.32,.022);box(0x060607,0,.095,.0115,.4,.005,.001)
   box(0x26282b,0,-.03,.016,.11,.11,.01)
   for(const s of [-1,1])for(const t of [-1,1])box(chrome,s*.037,-.03+t*.037,.022,.012,.012,.004,K.metal)
   face(0x0d0e10,[[.25,-.145,-.012],[-.25,-.145,-.012],[-.25,.145,-.012],[.25,.145,-.012]],K.gloss)
   // 白い受け台に載る決済端末。
   at([-.05,desk.top,from-x],half)
   block(0xf0f0ee,-.047,.047,0,.022,-.07,.075)
   at([-.05,desk.top+.045,from-x],half,1.05)
   box(0xf4f4f2,0,0,0,.082,.165,.032);face(0x15171a,[[-.032,-.03,.0165],[.032,-.03,.0165],[.032,.062,.0165],[-.032,.062,.0165]],K.gloss)
  }
  function tablet(x){
   at([-.045,desk.top+.052,from-x],half,.96)
   box(0xeeeeec,0,-.004,-.007,.258,.178,.006);box(0x101114,0,0,0,.25,.168,.008)
   face(0x0d0e11,[[-.118,-.077,.0045],[.118,-.077,.0045],[.118,.077,.0045],[-.118,.077,.0045]],K.gloss)
   at([-.045,desk.top,from-x],half)
   block(0xeeeeec,-.129,.129,0,.012,-.05,.085)
  }
 }
 // 番号札。黄色のアルミの柱と、直角に折れた番号面。背面と下は開いている。
 function sign(v,turn){
  const s=-.09
  at([s,0,v],half)
  block(yellow,-.03,.03,desk.top,1.97,-.022,.022)
  for(const z of [-.0225,.0225])for(const x of [-.012,.012])block(0xc98d17,x-.004,x+.004,desk.top,1.84,z-.0008,z+.0008)
  for(const t of [turn,turn+half]){
   const q=t===turn
   at([s,1.94,v],t);block(yellow,q?-.18:-.09,q?.09:.18,-.125,.125,.084,.09)
  }
  at([s,1.94,v],turn);face(yellow,[[-.18,.125,.09],[.09,.125,.09],[.09,.125,-.18]])
 }
 at()
 // 帯を渡す支柱。
 const post=([s,v],top=.95)=>{
  lathe(chrome,[s,FLOOR,v],[[.165,0],[.165,.012],[.15,.02],[.03,.034],[.0225,.05],[.0225,top-.15]],round,K.metal)
  lathe(black,[s,FLOOR,v],[[.031,top-.155],[.031,top-.012],[.022,top],[0,top]],mobile?6:8)
 }
 const tape=(c,p,q,y,drop)=>{
  // 紺の帯は中央が少し下がり、赤い帯はほぼ真っ直ぐ。
  const n=mobile?2:4,f=t=>[p[0]+(q[0]-p[0])*t,FLOOR+y-drop*4*t*(1-t),p[1]+(q[1]-p[1])*t]
  for(let i=0;i<n;i++)beam(c,f(i/n),f((i+1)/n),.003,.048,K.cloth)
 }
 for(const list of lanes)list.forEach((p,i)=>{post(p);if(i)tape(navy,list[i-1],p,.85,.05)})
 for(const list of queue)list.forEach((p,i)=>{post(p);if(i)for(const y of [.88,.74])tape(red,list[i-1],p,y,.01)})
 post(route)
 // 赤い帯に掛けた白い紙。
 block(0xeeeee8,6.42,6.58,.58,.806,-6.654,-6.651)
 lathe(chrome,[notice[0],0,notice[1]],[[.16,0],[.16,.012],[.03,.03],[.02,.045],[.02,.77]],round,K.metal)
 lathe(black,[notice[0],0,notice[1]],[[.031,.74],[.031,.88],[0,.88]],8)
 // 札の裏板。文字は印刷面で重ねる。
 const card=([s,v],w,y0,y1)=>block(0xd8dadb,s-w/2,s+w/2,y0,y1,v-.004,v+.004)
 card(lanes[0][0],.21,.95,1.245);card(route,.21,.95,1.245);card([notice[0],notice[1]+.03],.297,.88,1.3)
 for(const p of labelled)card(p,.245,.95,1.24)
 // 折り畳みの長机と、その上の紙。
 {const {s,v,w,d,h}=table,x0=s-w/2,x1=s+w/2
  block(0xb9a68a,x0,x1,h-.03,h,v-d/2,v+d/2);block(0x55585a,x0+.05,x1-.05,h-.075,h-.03,v-d/2+.05,v-d/2+.07);block(0x55585a,x0+.05,x1-.05,h-.075,h-.03,v+d/2-.07,v+d/2-.05)
  for(const x of [x0+.16,x1-.16]){for(const z of [v-d/2+.06,v+d/2-.06])rod(0x55585a,[x,FLOOR,z],[x,h-.03,z],.013,6);rod(0x55585a,[x,.2,v-d/2+.06],[x,.2,v+d/2-.06],.01,6)}
  block(0xf1f1ec,x0+.3,x0+.51,h,h+.004,v-.12,v+.177)}
 // 黒い掲示板。表の文字は読めないので無地。
 {const {s,v,w,low,high}=board
  block(0x202226,s-w/2,s+w/2,low,high,v-.02,v+.02)
  for(const e of [-1,1]){const x=s+e*(w/2-.03);rod(0x36393d,[x,FLOOR,v],[x,low,v],.016,6);beam(0x36393d,[x,FLOOR+.015,v-.2],[x,FLOOR+.015,v+.2],.03,.03,K.metal)}}
 // 登録端末。黒い縁の横長の画面と、下の黒い箱。画面は無地の淡い灰緑だけで、表示の内容、裏側、支えの形は未確認。
 for(const {s,v} of terminals){
  block(0x1f2125,s-.24,s+.15,FLOOR,.75,v-.2,v+.2)
  block(black,s-.13,s+.11,.75,.762,v-.12,v+.08);block(black,s-.035,s+.035,.762,1.05,v-.05,v-.035)
  at([s,1.05,v],0);box(black,0,0,-.012,.65,.385,.03);face([.57,.61,.585],[[-.308,-.174,.0035],[.308,-.174,.0035],[.308,.174,.0035],[-.308,.174,.0035]],K.glow,1);at()
 }
 // 奥の白い扉と小部屋の扉。枠、取っ手。
 const door=(o,turn,w,h)=>{
  at(o,turn);block(0xdedfda,-w/2,w/2,0,h,0,.012);for(const e of [-1,1])block(0xc9cac6,e<0?-w/2-.035:w/2,e<0?-w/2:w/2+.035,0,h+.035,0,.022);block(0xc9cac6,-w/2,w/2,h,h+.035,0,.022)
  rod(chrome,[-w/2+.07,1,.012],[-w/2+.07,1,.05],.011,6);rod(chrome,[-w/2+.07,1,.05],[-w/2+.18,1,.05],.009,6);at()
 }
 door([9.37,FLOOR,B],0,.82,2.04);door([booth.right,FLOOR,(booth.door[0]+booth.door[1])/2],half,.76,2)
 // 温調器、誘導灯、消火器。
 for(const s of [-1.46,-1.28,-1.12])block(0xe4e4df,s-.056,s+.056,1.16,1.26,booth.front,booth.front+.018)
 block(0xe8e9e6,L-.03,L+.05,3.6,3.87,-12.37,-12.03)
 {const [s,v]=extinguisher
  lathe(0xc1202a,[s,FLOOR,v],[[.066,0],[.07,.02],[.07,.38],[.05,.43],[.022,.45],[.022,.47]],round,K.metal)
  block(black,s-.012,s+.012,.49,.55,v-.02,v+.02);beam(black,[s,.55,v-.02],[s,.58,v+.1],.018,.012);rod(black,[s+.03,.5,v],[s+.085,.42,v+.02],.009,5,K.paint);rod(black,[s+.085,.42,v+.02],[s+.08,.14,v+.02],.009,5,K.paint)}
 // 奥の屋根裏を渡る配管と、丸い高天井灯。
 rod(0x54585b,[1,4.75,-15],[7.6,4.75,-15],.05,round);for(const s of [1.6,3.4,5.2,7])rod(steel,[s,4.8,-15],[s,roof(-15),-15],.006,4,K.paint,false)
 for(const [s,v] of lamps){
  rod(0x2a2c2f,[s,lampHeight+.2,v],[s,roof(v)-.1,v],.008,4,K.paint,false)
  lathe(0x2b2d30,[s,lampHeight,v],[[.19,0],[.2,.03],[.17,.07],[.075,.1],[.075,.2],[0,.2]],mobile?10:16)
  lathe([1,.985,.94],[s,lampHeight,v],[[0,.004],[.178,.004]],mobile?10:16,K.glow,1.45)
 }
}
// 写真で札が見えた支柱。
const labelled=[lanes[0][1],lanes[0][4],lanes[1][0],lanes[1][1],lanes[2][0],lanes[2][1]]

function print(b,rects){
 const {at,show}=b,put=(name,...r)=>show(rects[name],...r)
 // 左の壁。x は奥へ向かって読む方向。
 at([L,0,0],half)
 put('title',5.84,9.77,2.6,2.955,.004)
 put('names',6.586,9.032,2.205,2.572,.004)
 put('exit',12.045,12.355,3.615,3.855,.053,1)
 for(const d of desks){
  at([desk.front-.06,0,d.from],half);put('enjoy',.583,1.744,.54,.795,.002)
  for(const t of [0,1]){at([-.09,1.94,desk.length?d.from-(desk.length-1.1):0],d.turn+t*half);put('no'+d.number,t?-.08:-.17,t?.17:.08,-.125,.125,.0915)}
 }
 at()
 put('booth',.2,.72,1.14,1.89,booth.front+.004)
 for(const [i,s] of [-1.46,-1.28,-1.12].entries()){void i;put('dial',s-.052,s+.052,1.165,1.257,booth.front+.0195)}
 put('paperA',6.05,6.47,1.78,2.08,B+.004);put('paperB',6.51,6.93,1.78,2.08,B+.004)
 put('stepsA',7.95,8.37,1.77,2.07,B+.004);put('stepsB',8.38,8.8,1.77,2.07,B+.004)
 put('blue',4.17,4.33,1.485,1.635,B+.004)
 const face=([s,v],name,w,y0,y1)=>put(name,s-w/2,s+w/2,y0,y1,v+.0055)
 face(lanes[0][0],'guide',.21,.95,1.245);face(route,'route',.21,.95,1.245);face([notice[0],notice[1]+.03],'taxfree',.297,.88,1.3)
 for(const p of labelled)face(p,'resident',.245,.95,1.24)
 put('hung',6.42,6.58,.58,.806,-6.647)
 put('tag',6.578,6.626,1.66,1.83,-2.441)
 // 開いた扉の内面。x は広場側へ。
 at([6.64,0,0],-half)
 put('siteA',-2.25,-1.79,1.89,2.2,.004);put('siteB',-1.77,-1.31,1.89,2.2,.004)
 put('noteA',-2.25,-1.79,1.23,1.54,.004);put('noteB',-1.77,-1.31,1.23,1.54,.004)
 put('noteC',-2.38,-2.07,.87,1.17,.004);put('noteD',-2.05,-1.62,.845,1.165,.004)
 at([3.56,0,0],-half)
 put('leafA',-2.2,-1.7,1.36,2.07,.004);put('leafB',-1.68,-1.18,1.36,2.07,.004)
 at()
}

// registration.js の窓口の奥に置かれた仮の台・床・天井だけを、館内がある間しまう。返すときに元の行列へ戻す。
const outside='P32　免税センターとパビリオン・イベント当日登録'
function clearTemporary(group){
 const undo=[],zero=new T.Matrix4().makeScale(0,0,0),m=new T.Matrix4()
 for(const c of group.children){
  if(!c.isInstancedMesh||!c.instanceMatrix.array)continue
  const kept=[]
  for(let i=0;i<c.count;i++){
   c.getMatrixAt(i,m)
   if(m.elements[14]<-2.7)kept.push([i,m.clone()])
  }
  if(!kept.length)continue
  for(const [i] of kept)c.setMatrixAt(i,zero)
  c.instanceMatrix.needsUpdate=true
  undo.push(()=>{if(!c.instanceMatrix.array)return;for(const [i,k] of kept)c.setMatrixAt(i,k);c.instanceMatrix.needsUpdate=true})
 }
 return undo
}

export function installHall({meshes,light,mobile}){
 const large=builder(),small=builder(),ink=builder()
 shell(large);fittings(small,mobile)
 const paper=sheets(mobile)
 print(ink,paper.rects)
 const paint=bodyMaterial(light)
 const parts=[large.mesh(paint,'床・壁・屋根裏'),small.mesh(paint,'受付台・列・什器'),ink.mesh(printMaterial(light,paper.map),'印字')]
 parts[2].renderOrder=2
 meshes.push(...parts)
 let undo=null
 return {
  floor,
  update(camera){
   if(!undo){
    const group=parts[0].parent?.getObjectByName(outside)
    if(group)undo=clearTemporary(group)
   }
   const [s,v]=local(camera.position.x,camera.position.z)
   const d=Math.hypot(s-3.9,Math.max(0,v,B-v))
   parts[1].visible=d<70;parts[2].visible=d<45
  },
  dispose(){
   undo?.forEach(f=>f());undo=null
   paper.map.dispose()
  }
 }
}
