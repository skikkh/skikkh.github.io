// 奥のデッキ、西の手すり沿いの板床、窓辺の簡易テント、飲食のできるテラス。
import {site} from './hall-c06-kit.js'
import {deckLevel as D,west,westEnd,rest as room} from './hall-c06-floor.js'
import {tone,tent,canopy,railing,fan,cooler,links} from './hall-c06-entrance.js'
import {dispenser} from './hall-c06-rooms.js'
const {F,R}=site
const toF=(u,v)=>{const p=R.at(u,0,v);return F.inside(p[0],p[2])}
export function terrace(kit){
  const {solid:g,sign,block,seat,M,Z,mobile}=kit
  // デッキの残り。テントの縁は棟が斜めなので F 座標の多角形で継ぐ。
  const deck=(points,zone)=>g.use(F,zone,M.deck).face(points.map(([u,v])=>[u,D,v]),tone.plank,[0,1,0])
  const ne=[8.12,23.37],nw=toF(-4.95,0),sw=toF(-4.95,20.1),se=toF(4.95,20.1),kw=toF(room.u[0],room.v[0]),ke=toF(room.u[1],room.v[0]),kn=toF(room.u[0],22.88)
  deck([[west(20.6),20.6],[8.98,20.6],ne,nw,[west(nw[1]),nw[1]]],Z.open)
  deck([[west(nw[1]),nw[1]],nw,kw,kn,[west(westEnd),westEnd]],Z.open);deck([nw,ne,se,sw],Z.tent);deck([sw,se,ke,kw],Z.open)
  const skirt=(a,b)=>g.use(F,Z.open,M.deck).face([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],D,b[1]],[a[0],D,a[1]]],tone.side)
  skirt([8.98,20.4],ne);skirt(ne,se);skirt(se,ke);skirt([west(westEnd),westEnd],kn)
  railing(kit,F,[8.98,20.45],[8.14,23.35],{zone:Z.open})
  // ラウンジ西の白い簡易テント3張り。支柱の足元に重り、奥の2張りは西側にすだれ。
  for(const v of [13.02,16.05,19.08])canopy(kit,F,-.12,v,2.96,D,D+2.12,D+2.95,Z.open,true)
  for(const v of [16.05,19.08]){
    g.use(F,Z.open,M.reed).face([[-1.62,D+.12,v-1.44],[-1.62,D+.12,v+1.44],[-1.62,D+2.06,v+1.44],[-1.62,D+2.06,v-1.44]],[.74,.60,.40],[-1,0,0])
    g.kind(M.paint).bar([-1.62,D+2.06,v-1.46],[-1.62,D+2.06,v+1.46],.025,.025,[.60,.47,.30]).bar([-1.62,D+.11,v-1.46],[-1.62,D+.11,v+1.46],.02,.02,[.60,.47,.30]);block(F,-1.65,-1.59,v-1.46,v+1.46)
  }
  tent(kit,R,{half:4.95,v0:0,bays:4,zone:Z.tent,base:D,centre:[20],post:[.12,.07],rafter:[.11,.24],knee:false,ends:[{at:-1,bottom:3.05},{at:1,bottom:3.05,windows:[[-1.25,-.14,3.38,4.26],[.14,1.25,3.38,4.26]]}]})
  // 中間の母屋に下がる投光器。
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const u=s*2.574,v=i*5+2.5
    g.use(R,Z.tent,M.metal).bar([u,4.18,v],[u,4.04,v],.05,.03,tone.steel,false).kind(M.paint).box(u-.11,u+.11,3.985,4.04,v-.07,v+.07,[.62,.63,.63],'y-').kind(M.lamp).box(u-.10,u+.10,3.98,3.985,v-.06,v+.06,[1,1,.97],'y+')
  }
  // 端の間は斜めの筋交いで閉じる。西は南北、東は南。西の中ほど2間は手すり側の板床へ開く。
  for(const [s,v] of [[-1,0],[-1,15],[1,15]]){
    for(const t of [0,1])g.use(R,Z.tent,M.metal).bar([s*4.95,t?3.2:.75,v+.1],[s*4.95,t?.75:3.2,v+4.9],.035,.05,tone.steel,false)
    block(R,s*4.95-.03,s*4.95+.03,v,v+5)
  }
  // 東の柱の間の白い鎖と禁煙の札。
  const pitch=mobile?.13:.075
  for(let i=0;i<4;i++){links(kit,R,[4.95,i*5+.08],[4.95,i*5+4.92],D+.92,.17,Z.tent,pitch);sign(R,'noSmoke','u-',[4.935,D+.70,i*5+2.5],.10,Z.tent);block(R,4.92,4.98,i*5,i*5+5)}
  links(kit,R,[4.95,20.08],[room.u[1]+.02,room.v[0]],D+.92,.08,Z.open,pitch)
  for(const v of [5,10,15]){fan(kit,R,-4.82,2.86,v,1,.2,Z.tent);fan(kit,R,4.82,2.86,v,-1,-.2,Z.tent)}
  // 南の妻の中柱。扇風機、禁煙の札、紙の掲示。北西の柱にも同じ紙がある。
  fan(kit,R,0,D+2.52,19.92,0,-1,Z.tent)
  sign(R,'noSmoke','v-',[0,D+1.69,19.938],.097,Z.tent);sign(R,'poster','v-',[0,D+1.43,19.938],.21,Z.tent);sign(R,'poster','v-',[-4.95,D+1.43,-.072],.21,Z.tent)
  // 南東の柱の制御箱と配管、南西の柱の消火器。
  g.use(R,Z.tent,M.paint).box(4.01,4.42,D+1.21,D+1.64,19.90,20.08,[.76,.77,.76]).box(4.42,4.83,D+1.40,D+1.44,19.98,20.02,tone.steel).rod([4.78,D+.05,19.90],[4.78,D+2.75,19.90],.016,.016,tone.steel,6,false).rod([4.70,D+1.0,19.91],[4.70,D+2.75,19.91],.012,.012,tone.black,6,false)
  for(const y of [.95,1.45,1.95])g.box(4.68,4.82,D+y,D+y+.035,19.87,19.93,[.16,.62,.36])
  cooler(kit,R,4.40,19.50,D,Z.tent,-Math.PI*.6);cooler(kit,R,-4.30,.24,D,Z.tent,Math.PI*.2)
  sign(R,'ext','v-',[-4.95,D+.735,19.926],.235,Z.tent)
  g.use(R,Z.tent,M.paint).rod([-4.68,D+.03,19.86],[-4.68,D+.44,19.86],.075,.075,[.78,.10,.10],14).rod([-4.68,D+.44,19.86],[-4.68,D+.50,19.86],.070,.026,[.78,.10,.10],14).rod([-4.68,D+.50,19.86],[-4.68,D+.56,19.86],.018,.018,tone.black,8).bar([-4.68,D+.55,19.86],[-4.68,D+.58,19.74],.018,.014,tone.black).rod([-4.61,D+.50,19.86],[-4.59,D+.16,19.84],.011,.011,tone.black,6);block(R,-4.76,-4.58,19.76,19.95)
  tables(kit);machines(kit)
}
// 白い折りたたみ机と、白・灰茶が交じる樹脂椅子。机は短い辺に1脚ずつ席を置く。
function tables({seat,block}){
  const white=[.94,.93,.90],taupe=[.56,.525,.47]
  let n=0
  const chair=(f,u,v,turn)=>{n++;const j=((n*13)%7-3)*.012;seat('resin',f,u+j*Math.cos(turn),D,v+j*Math.sin(turn)+j*.4,turn+j*2.4,(n*7+(n>>2))%5<2?taupe:white)}
  // cross が真なら長い辺が東西、席は東西に向き合う。skip は席を置かない側。
  const table=(f,u,v,cross,skip=0)=>{
    seat('longTable',f,u,D,v,cross?Math.PI/2:0)
    for(const s of [-1,1])if(s!==skip)cross?chair(f,u+s*.76,v,-s*Math.PI/2):chair(f,u,v+s*.76,s>0?Math.PI:0)
    const w=skip<0?.62:1.0,e=skip>0?.62:1.0
    cross?block(f,u-w,u+e,v-.45,v+.45):block(f,u-.45,u+.45,v-w,v+e)
  }
  const row=(from,count,v)=>{for(let i=0;i<count;i++)table(R,from+.45+i*.90,v,false)}
  row(-1.40,5,.80);row(-1.55,5,2.86);row(-2.55,6,9.55);row(-2.55,6,12.77);row(-1.65,4,15.50);row(-.46,2,18.25)
  // 案内の到着点が北側にあるため、東の1台は北の席を置かない。
  table(R,1.79,18.25,false,-1)
  table(R,3.72,17.00,false)
  // 西の柱沿い。
  for(const v of [6.10,7.00,7.90])table(R,-3.93,v,true)
  for(const v of [13.75,14.65])table(R,-4.20,v,true)
  for(const v of [16.75,17.65])table(R,-3.75,v,true)
  // 北西の柱の外と、手すり沿いの板床。
  seat('longTable',R,-5.68,D,1.55,Math.PI/2);for(const s of [-1,1])for(const o of [-.30,.30])chair(R,-5.68+o,1.55+s*.60,s>0?Math.PI:0)
  block(R,-6.31,-5.05,.68,2.42)
  for(let i=0;i<5;i++)table(F,-4.10,25.20+i*.92,true)
}
// テント中央で背中合わせに並ぶ機械。北向きはクレーン機2台・給水機・炭酸水、南向きはクレーン機2台・給茶機2台。
function machines(kit){
  const {solid:g,sign,block,M,Z}=kit,z=Z.tent
  crane(kit,R.turn(-1.60,4.66,0),z,'u-');crane(kit,R.turn(-.64,4.66,0),z);crane(kit,R.turn(-.68,6.00,180),z,'u+');crane(kit,R.turn(.28,6.00,180),z)
  block(R,-1.62,.29,4.48,6.18)
  // 給水機。白い箱に暗い取水部、下に水面の絵。
  const w=R.turn(.34,4.66,0),shell=[.93,.935,.93]
  g.use(w,z,M.paint).box(0,.54,D+.04,D+1.45,0,.46,shell,'y-').box(.02,.52,D,D+.04,.03,.43,[.22,.22,.23],'y-y+').box(.05,.49,D+.82,D+1.24,-.004,0,[.13,.14,.15],'v+').box(.05,.49,D+.80,D+.835,-.075,0,[.66,.67,.68])
  g.box(.08,.46,D+.836,D+.838,-.065,-.005,[.20,.21,.22],'y-').rod([.27,D+1.17,-.035],[.27,D+1.08,-.035],.020,.013,[.70,.71,.72],10).box(.22,.32,D+1.17,D+1.22,-.055,0,[.80,.81,.81])
  sign(w,'water','v-',[.27,D+.44,-.003],.46,z)
  // 強炭酸水の黒い台と背板。
  const b=R.turn(.95,4.66,0),k=[.105,.107,.115],r=.07
  g.use(b,z,M.paint).box(0,1.20,D,D+.86,-.02,.46,k,'y-')
  const edge=[[0,D+.86],[0,D+1.70-r],[r*.3,D+1.70-r*.3],[r,D+1.70],[1.20-r,D+1.70],[1.20-r*.3,D+1.70-r*.3],[1.20,D+1.70-r],[1.20,D+.86]]
  g.face(edge.map(([u,y])=>[u,y,.36]),k.map(e=>e*1.25),[0,0,-1]);g.face(edge.map(([u,y])=>[u,y,.46]),k,[0,0,1])
  for(let i=0;i<7;i++){const [p,q]=[edge[i],edge[i+1]];g.face([[p[0],p[1],.36],[q[0],q[1],.36],[q[0],q[1],.46],[p[0],p[1],.46]],k)}
  sign(b,'burst','v-',[.66,D+1.43,.359],.49,z,{glow:.3});sign(b,'burstNote','v-',[.22,D+1.445,.358],.36,z);sign(b,'asahi','v-',[.10,D+1.62,.359],.12,z)
  // 筒形の抽出器。奥を囲む黒い殻、銅色に光る蓋、穴あきの受け皿。
  const cu=.72,cv=.17,y=D+.86,n=kit.mobile?12:20,copper=[.70,.58,.47]
  g.use(b,z,M.paint).rod([cu,y,cv],[cu,y+.095,cv],.118,.118,[.075,.076,.082],n,false).kind(M.metal).rod([cu,y+.095,cv],[cu,y+.103,cv],.118,.112,[.55,.55,.55],n).kind(M.paint)
  for(let i=0;i<n;i++){
    const p=i/n*Math.PI*2,q=(i+1)/n*Math.PI*2,at=t=>[cu+Math.cos(t)*.116,cv+Math.sin(t)*.116]
    if(Math.sin((p+q)/2)<-.30)continue
    const s=at(p),t=at(q);g.face([[s[0],y+.10,s[1]],[t[0],y+.10,t[1]],[t[0],y+.32,t[1]],[s[0],y+.32,s[1]]],[.085,.086,.092])
  }
  g.rod([cu,y+.32,cv],[cu,y+.245,cv],.060,.018,[.07,.07,.075],12).kind(M.metal).rod([cu,y+.32,cv],[cu,y+.392,cv],.121,.121,copper,n,false).rod([cu,y+.392,cv],[cu,y+.414,cv],.121,.096,copper.map(e=>e*1.1),n,false).rod([cu,y+.414,cv],[cu,y+.424,cv],.096,.045,copper.map(e=>e*1.18),n)
  g.kind(M.paint).rod([cu+.01,y+.355,cv-.116],[cu+.01,y+.355,cv-.126],.017,.017,tone.black,12)
  block(R,.34,2.15,4.58,5.12)
  // 南向きの給茶機2台。
  dispenser(kit,R.turn(.98,6.00,180),z,{depth:.62});dispenser(kit,R.turn(1.62,6.00,180),z,{depth:.62});block(R,.34,1.64,5.36,6.10)
}
// 小型の2段クレーン機。幅 .92、高さ 1.70。原点は客から見て右端の足元、客は v の負の側に立つ。
// 実物の景品は商品の図柄が主なので再現せず、白い敷物と、形を特定しない小物の色だけを置く。
function crane({solid:g,glass,sign,M,mobile},f,z,side){
  const W=.92,H=1.70,dep=.46,w=[.94,.94,.945],navy=[.075,.255,.565],red=[.80,.10,.11],round=mobile?7:11,ring=mobile?12:20
  g.use(f,z,M.paint).box(.03,W-.03,D,D+.06,.05,dep-.03,[.20,.20,.21],'y-y+')
  for(const [y0,y1,floor,roof] of [[.06,.45,.45,.83],[.83,1.25,1.25,1.65]]){
    // 操作盤の付く白い胴と、その上の透明な景品室。
    g.use(f,z,M.paint).box(0,W,D+y0,D+y1,0,dep,w,'y-').box(0,W,D+roof-.001,D+(roof>1?H:roof),0,dep,w,roof>1?'y-':'y-y+')
    g.kind(M.cloth).face([[.02,D+floor+.012,.01],[W-.02,D+floor+.012,.01],[W-.02,D+floor+.012,dep-.02],[.02,D+floor+.012,dep-.02]],[.965,.965,.97],[0,1,0])
    g.kind(M.paint).face([[.01,D+floor,dep-.012],[W-.01,D+floor,dep-.012],[W-.01,D+roof,dep-.012],[.01,D+roof,dep-.012]],[.86,.90,.93],[0,0,-1]);g.face([[0,D+floor,dep],[W,D+floor,dep],[W,D+roof,dep],[0,D+roof,dep]],[.80,.81,.82],[0,0,1])
    g.box(0,W,D+roof-.045,D+roof,-.004,.0,navy,'v+').kind(M.lamp).box(.03,W-.03,D+roof-.052,D+roof-.046,.03,.06,[.93,.96,1],'y+')
    g.kind(M.metal);for(const a of [.008,W-.008])for(const b of [.008,dep-.008])g.box(a-.008,a+.008,D+floor,D+roof-.04,b-.008,b+.008,[.78,.79,.80],'y-y+')
    glass.use(f,z,0).box(.008,W-.008,D+floor,D+roof-.045,.004,dep-.02,[.90,.95,.97],'y-y+v+')
    // 左右の落とし口と、3本爪のつかみ具。
    for(const s of [-1,1]){
      const u=W/2+s*.30,h=D+roof-.05
      g.kind(M.paint).box(u-.085,u+.085,D+floor+.013,D+floor+.016,.015,.155,[.36,.37,.39],'y-').box(u-.05,u+.05,h-.05,h,.16,.25,[.90,.90,.90],'y+').kind(M.metal).rod([u,h-.05,.205],[u,h-.125,.205],.014,.020,[.60,.61,.62],8)
      for(let i=0;i<3;i++){const t=i*Math.PI*2/3+.5,x=Math.cos(t),v=Math.sin(t);if(mobile){g.bar([u+x*.015,h-.115,.205+v*.015],[u+x*.050,h-.205,.205+v*.050],.008,.008,[.70,.71,.72],false);continue}g.bar([u+x*.015,h-.115,.205+v*.015],[u+x*.058,h-.145,.205+v*.058],.007,.007,[.70,.71,.72],false).bar([u+x*.058,h-.145,.205+v*.058],[u+x*.036,h-.205,.205+v*.036],.007,.007,[.70,.71,.72],false)}
    }
    const tint=[[.80,.72,.50],[.62,.70,.78],[.80,.60,.62],[.66,.76,.62]]
    g.kind(M.cloth);for(let i=0;i<(mobile?5:10);i++){const u=.16+(i%5)*.15,v=.31+(i>4?.075:0),y=D+floor+.013;g.rod([u,y,v],[u,y+.032,v],.031,.026,tint[(i*3+(floor>1?1:0))%4],mobile?5:7)}
    // 正面盤。青く光る輪の取出口、メダルの投入口、手前へ張り出す操作盤。
    const o=y0+.115+(y0>.5?.015:0),top=y0>.5?1.19:.39
    for(const s of [-1,1]){
      const u=W/2+s*.265,c=W/2+s*.275,a=c-.185,b=c+.185,t=D+top
      g.kind(M.lamp).rod([u,D+o,0],[u,D+o,-.006],.108,.104,[.36,.68,1],mobile?12:20).kind(M.paint).rod([u,D+o,-.006],[u,D+o,-.018],.098,.092,[.95,.95,.96],mobile?12:20).rod([u,D+o,-.018],[u,D+o,-.0185],.072,.072,[.10,.27,.50],mobile?12:20)
      sign(f,'prizeOut','v-',[u,D+o+.012,-.018],.105,z,{glow:.35})
      g.extrude('u',[[.0,t-.10],[-.135,t-.085],[-.158,t-.068],[-.158,t-.010],[0,t+.012]],a,b,w);g.face([[a+.012,t+.0125,-.006],[b-.012,t+.0125,-.006],[b-.012,t-.0065,-.150],[a+.012,t-.0065,-.150]],red,[0,.99,-.13])
      sign(f,'gigoPlate','v-',[c,t-.039,-.158],.345,z,{height:.056})
      // 客から見て左にレバー、中央に小さな表示、右に銀の押しボタン。
      const l=c+.115,q=c-.115,m=t+.004
      g.rod([l,m-.002,-.082],[l,m+.004,-.082],.034,.032,[.10,.36,.50],round).rod([l,m,-.082],[l,m+.058,-.082],.006,.006,[.75,.76,.77],6,false).rod([l,m+.045,-.082],[l,m+.063,-.082],.013,.024,red,round,false).rod([l,m+.063,-.082],[l,m+.088,-.082],.024,.011,red,round)
      g.box(c-.045,c+.045,m+.001,m+.004,-.105,-.050,[.10,.16,.50],'y-').kind(M.metal).rod([q,m,-.080],[q,m+.016,-.080],.036,.021,[.78,.79,.80],round).kind(M.paint)
      sign(f,'steps','v-',[c,D+top+.040,-.003],.21,z,{height:.052})
    }
    const p=D+top-.06
    g.kind(M.paint).box(W/2-.075,W/2+.075,p-.085,p+.105,-.004,0,[.80,.81,.82],'v+');sign(f,'medal','v-',[W/2,p+.088,-.005],.135,z)
    for(const s of [-1,1])g.kind(M.metal).box(W/2+s*.036-.027,W/2+s*.036+.027,p-.075,p+.070,-.012,-.004,[.70,.71,.72],'v+').kind(M.paint).box(W/2+s*.036-.003,W/2+s*.036+.003,p+.012,p+.056,-.0135,-.012,[.08,.08,.09],'v+').box(W/2+s*.036-.006,W/2+s*.036+.006,p-.055,p-.015,-.026,-.012,[.55,.56,.57],'v+')
  }
  g.use(f,z,M.lamp).box(.01,W-.01,D+.836,D+.846,-.005,0,[.36,.68,1],'v+')
  // 背面の通気口と取っ手。
  g.kind(M.paint);for(const y of [.20,.95])for(let i=0;i<4;i++)g.box(.28,.64,D+y+i*.028,D+y+.012+i*.028,dep,dep+.002,[.30,.31,.32],'v-')
  // 列の端に見える側面。胴の印刷と、下段の青い面。
  if(side){const u=side==='u-'?-.001:W+.001;sign(f,'gigoSide',side,[u,D+1.04,dep/2],.44,z,{height:.40});sign(f,'oasis',side,[u,D+.255,dep/2],.44,z,{height:.37})}
}
