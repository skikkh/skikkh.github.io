// W11 代表の催事。会期中の「未来…ロボットWEEK」の写真に写る壁、画面、区画と機材だけをホール2へ組む。
// 各区画の色と物は写真 02_018〜02_037、互いの位置関係は写真の背景から推定した。
// 機体は外形の比率だけに簡略化し、顔の表示・銘・人形・愛玩型の小型機は置かない。
import {PAINT,CARPET,STEEL,GLOW,PRINT,SCREEN,CLOTH,GLOSS,PANEL,shadow} from './hall-w11-kit.js'
import {F,rear,store,title,theatre,screen,stage,blue,pier,care,teal,info,pen,bench,guide,greeter,belts,link,mid,face} from './hall-w11-plan.js'
import {cells} from './hall-w11-print.js'

const black=0x1b1c1f,chrome=0xb4b6b8,pink=0xdb4c9b,azure=0x3f86d2,tealInk=0x2a9db3,offwhite=0xe5e5e1,grey=0x8b8e90
// 展示壁。見る人から見て左のAから右のBへ、表の仕上げと厚みを持たせる。
function board(k,A,B,h,t,ink,{back=ink,cell,kind=PAINT,y=F,behind=kind}={}){
  const l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[-d[1],d[0]]
  const at=(s,Y,o=0)=>[A[0]+d[0]*s+n[0]*o,Y,A[1]+d[1]*s+n[1]*o]
  // 灯を受ける面だけを細かく割り、頂点へ焼いた明るさの角張りを抑える。
  const fine=k.lamps.length?3.2:.5,na=Math.max(1,Math.round(l*fine)),nb=Math.max(1,Math.round(h*fine))
  if(cell)k.print(at(0,y),at(l,y),at(l,h),at(0,h),cells[cell],PRINT,na,nb)
  else k.quad(at(0,y),at(l,y),at(l,h),at(0,h),ink,kind,undefined,na,nb)
  k.quad(at(l,y,-t),at(0,y,-t),at(0,h,-t),at(l,h,-t),back,behind)
  for(const s of [0,l])k.quad(at(s,y),at(s,y,-t),at(s,h,-t),at(s,h),back)
  k.quad(at(0,h),at(l,h),at(l,h,-t),at(0,h,-t),back)
  return {
    l,at,
    sheet(name,s,w,low,high,kind=PRINT,o=.02){
      k.print(at(s,low,o),at(s+w,low,o),at(s+w,high,o),at(s,high,o),cells[name],kind,3,4)
      for(const [a,b] of [[s,s+.001],[s+w-.001,s+w]])k.quad(at(a,low,0),at(b,low,o),at(b,high,o),at(a,high,0),0xb9bcbc)
    }
  }
}
// 壁の上端から前へ出る腕付き灯。以後に作る面を照らす。
function arms(k,places,[nu,nv],h,power=3.6){
  k.lamps.length=0
  for(const [u,v] of places)k.lamps.push([[u+nu*.52,h+.20,v+nv*.52],[-nu*.62,-.785,-nv*.62],power])
  return ()=>{
    for(const [u,v] of places){
      k.bar([u-nu*.04,h+.03,v-nv*.04],[u+nu*.46,h+.26,v+nv*.46],.025,.025,0x2c2e31,STEEL)
      k.tube([[u+nu*.56,h+.30,v+nv*.56],[u+nu*.46,h+.17,v+nv*.46]],[.045,.07],0x2c2e31,GLOSS,8)
      k.tube([[u+nu*.459,h+.169,v+nv*.459],[u+nu*.455,h+.164,v+nv*.455]],.058,0xfffdf6,GLOW,8)
    }
  }
}
// 小物の向き。x=右、z=前。
function local(k,u,v,deg,base=F){
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),p=(x,y,z)=>[u+x*c+z*s,base+y,v-x*s+z*c]
  return {
    p,
    tube:(points,r,ink,kind=GLOSS,n=8)=>k.tube(points.map(q=>p(...q)),r,ink,kind,n),
    ball:(q,r,ink,kind=GLOSS,n=10,m=6)=>k.ball(p(...q),r,ink,kind,n,m),
    block(x,X,y,Y,z,Z,ink,kind=GLOSS){
      const q=(i,j,l)=>p(i?X:x,j?Y:y,l?Z:z)
      k.quad(q(0,0,1),q(1,0,1),q(1,1,1),q(0,1,1),ink,kind);k.quad(q(1,0,0),q(0,0,0),q(0,1,0),q(1,1,0),ink,kind)
      k.quad(q(0,0,0),q(0,0,1),q(0,1,1),q(0,1,0),ink,kind);k.quad(q(1,0,1),q(1,0,0),q(1,1,0),q(1,1,1),ink,kind)
      k.quad(q(0,1,1),q(1,1,1),q(1,1,0),q(0,1,0),ink,kind)
    }
  }
}
// 昇降柱に胴と二本の腕を持つ案内機。目の表示は入れない。
function columnRobot(o){
  const white=0xe6e7e6,dark=0x34363a
  o.block(-.28,.28,.05,.30,-.31,.30,white);o.block(-.22,.22,.30,.36,-.24,.22,0xcfd1d1)
  o.block(-.13,.13,.34,1.06,-.12,.05,0xa9adb0);o.block(-.05,.05,.40,1.02,.05,.056,0x55595d)
  o.block(-.17,.17,1.00,1.31,-.12,.15,white);o.block(-.10,.10,1.075,1.115,.15,.158,0x17181a)
  for(const s of [-1,1]){
    o.ball([s*.19,1.16,.01],[.09,.16,.15],dark)
    o.tube([[s*.24,1.20,0],[s*.43,1.20,0]],.088,white);o.tube([[s*.37,1.17,.02],[s*.39,.86,.04]],[.066,.052],white)
    o.tube([[s*.33,.84,.04],[s*.46,.84,.04]],.072,white);o.tube([[s*.40,.82,.05],[s*.29,.50,.20]],[.056,.043],white)
    o.block(s*.28-.045,s*.28+.045,.42,.51,.16,.25,0xbfc3c5)
    o.tube([[s*.26,.43,.24],[s*.22,.35,.27]],.013,dark,GLOSS,5);o.tube([[s*.31,.43,.24],[s*.28,.35,.28]],.013,dark,GLOSS,5)
  }
  o.tube([[0,1.30,0],[0,1.38,0]],.06,dark);o.ball([0,1.48,.01],[.205,.135,.17],white,GLOSS,14,8);o.ball([0,1.475,.055],[.178,.105,.135],0x0c0d10,GLOSS,14,8)
}
// 台の上の双腕の作業機
function benchRobot(o){
  const white=0xe3e4e3,dark=0x25272a,orange=0xd97a2e
  o.tube([[0,0,0],[0,.13,0],[0,.17,0]],[.19,.18,.15],white,GLOSS,14);o.tube([[0,.17,0],[0,.46,0]],.065,dark)
  o.block(-.13,.13,.44,.54,-.10,.10,0x55585c);o.block(-.19,.19,.54,.80,-.11,.12,white)
  o.tube([[0,.80,0],[0,.89,.01]],.05,dark);o.block(-.17,.17,.90,.985,-.11,.17,white);o.block(-.15,.15,.915,.95,.17,.178,dark)
  for(const s of [-1,1]){
    o.ball([s*.24,.72,0],[.085,.095,.09],white);o.block(s*.21-.06,s*.21+.06,.81,.835,-.10,.05,orange)
    o.tube([[s*.17,.82,-.09],[s*.30,.93,-.13],[s*.40,.80,-.11],[s*.33,.60,-.05]],.016,dark,GLOSS,6)
    o.tube([[s*.27,.70,.02],[s*.34,.46,.06]],[.062,.052],white);o.ball([s*.34,.44,.07],[.062,.062,.062],dark)
    o.tube([[s*.34,.43,.09],[s*.24,.27,.33]],[.052,.045],white);o.block(s*.22-.05,s*.22+.05,.18,.30,.31,.43,0x3a3d40)
    o.block(s*.22-.03,s*.22+.03,.08,.18,.34,.40,0xd9d6bf)
  }
}
// 二足の等身大機。塗り分けだけを変える。
function biped(o,{main,trim,joint,accent},pose){
  for(const s of [-1,1]){
    o.block(s*.12-.06,s*.12+.06,0,.075,-.09,.17,trim);o.tube([[s*.12,.08,0],[s*.12,.42,.01]],[.058,.078],trim)
    o.ball([s*.12,.45,.02],[.075,.075,.08],joint);o.tube([[s*.12,.47,.01],[s*.11,.80,0]],[.075,.092],main)
  }
  o.block(-.17,.17,.80,.92,-.10,.10,joint);o.block(-.13,.13,.92,1.02,-.08,.09,accent);o.block(-.21,.21,1.02,1.34,-.12,.14,main)
  o.block(-.15,.15,1.12,1.30,.14,.165,trim)
  o.tube([[0,1.34,0],[0,1.42,0]],.055,joint);o.ball([0,1.52,.01],[.10,.125,.115],trim,GLOSS,12,8);o.ball([0,1.525,.045],[.088,.050,.105],joint,GLOSS,12,6)
  for(const s of [-1,1]){
    const [e,h]=pose(s)
    o.ball([s*.28,1.27,0],[.09,.085,.09],trim);o.tube([[s*.28,1.24,0],e],[.062,.05],main);o.ball(e,[.056,.056,.056],joint);o.tube([e,h],[.052,.04],trim);o.ball(h,[.045,.05,.055],joint)
  }
}
function wheelchair(o){
  const metal=0xa7abad,tyre=0x2a2b2d
  const ring=(x,y,z,r,t,n)=>o.tube(Array.from({length:n+1},(_,i)=>{const a=i/n*2*Math.PI;return [x,y+r*Math.cos(a),z+r*Math.sin(a)]}),t,tyre,GLOSS,5)
  for(const s of [-1,1]){
    ring(s*.27,.30,-.12,.285,.017,20);for(let i=0;i<4;i++){const a=i*Math.PI/4,c=.27*Math.cos(a),q=.27*Math.sin(a);o.tube([[s*.27,.30-c,-.12-q],[s*.27,.30+c,-.12+q]],.004,metal,STEEL,4)}
    ring(s*.22,.09,.34,.075,.017,10);o.tube([[s*.22,.88,-.36],[s*.22,.86,-.24],[s*.22,.20,-.18]],.013,metal,GLOSS,6)
    o.tube([[s*.22,.66,-.21],[s*.22,.66,.16],[s*.22,.45,.22],[s*.21,.12,.44]],.012,metal,GLOSS,6);o.block(s*.24-.03,s*.24+.03,.67,.70,-.16,.14,tyre)
    o.block(s*.12-.07,s*.12+.07,.10,.12,.38,.56,0x3a3c3f)
  }
  o.block(-.21,.21,.43,.49,-.20,.24,tyre);o.block(-.21,.21,.49,.86,-.235,-.20,tyre)
}
export function event(k,clear){
  const put=(...a)=>shadow(clear,...a)
  // ---- 床。催事中は濃い灰色の敷物で配線ピットが隠れる ----
  const carpet=(u,U,v,V,y,ink)=>k.quad([u,y,V],[U,y,V],[U,y,v],[u,y,v],ink,CARPET)
  const floor=0x4b4d4f
  carpet(face.south+.1,theatre.u0,-52.6,-11.6,F+.004,floor);carpet(theatre.u0,theatre.u1,theatre.v0,-11.6,F+.004,floor)
  carpet(teal.u0,teal.u1,teal.v,-41,F+.009,0x86c0b2);carpet(care.u,-60.6,care.v0,care.v1,F+.009,0xd79bb0)
  k.disc([-53.3,F+.011,-27.1],.82,0x9bd3e8,CARPET);k.disc([-54.9,F+.011,-36.4],.55,0x9bd3e8,CARPET)

  // ---- 題字の壁。入口の通路から正面に見える ----
  {
    const t=title,done=arms(k,[[-49.3,t.v],[-47.4,t.v],[-45.3,t.v]],[0,1],t.h,4.2)
    board(k,[t.u0,t.v],[t.u1,t.v],t.h,.4,0xd6dcdf,{cell:'title',back:0xd2d3d0,behind:PANEL});done()
    k.lamps.length=0;put(t.u0,t.u1,t.v-.4,t.v,F+.006,.5)
  }
  // ---- 上映区画。黒い幕、大画面、低い舞台 ----
  {
    const t=theatre,s=screen
    board(k,[t.u0,t.v1],[t.u0,store.v],t.h,.05,0x18191b,{kind:CLOTH});board(k,[t.u0-.05,store.v],[t.u0-.05,t.v1],t.h,.02,0x202124)
    let left=t.u0
    for(const [a,b] of [...t.gaps,[t.u1,0]]){board(k,[left,t.v1+.05],[a,t.v1+.05],t.h,.1,0x18191b,{kind:CLOTH});left=b}
    k.print([s.u0,s.y0,s.v],[s.u1,s.y0,s.v],[s.u1,s.y1,s.v],[s.u0,s.y1,s.v],cells.film,SCREEN)
    k.box(s.u0-.05,s.u1+.05,s.y0-.05,s.y1+.05,s.v-.34,s.v-.01,0x1a1b1d,PAINT)
    k.box(s.u0-.05,s.u1+.05,F,s.y0-.05,s.v-.30,s.v-.03,0x141517,CLOTH)
    for(const [a,b] of [[t.u0,s.u0-.05],[s.u1+.05,t.u1]])k.quad([a,F,s.v-.05],[b,F,s.v-.05],[b,t.h,s.v-.05],[a,t.h,s.v-.05],0x17181a,CLOTH)
    k.box(stage.u0,stage.u1,F,F+stage.h,s.v,stage.v1,0x8a8a8c,PAINT)
    // 画面の両肩に載る小型の灯具2台ずつ
    for(const u of [s.u0+.35,s.u1-.35])for(const d of [-.24,.24]){k.box(u+d-.16,u+d+.16,s.y1+.18,s.y1+.42,s.v-.30,s.v-.02,0x111214,PAINT);k.bar([u+d,s.y1+.04,s.v-.16],[u+d,s.y1+.2,s.v-.16],.03,.03,0x2c2e31)}
  }
  // ---- 黒い壁の前の案内機 ----
  {
    const o=local(k,greeter.u,greeter.v,-90)
    k.lamps.length=0;columnRobot(o);put(greeter.u-.32,greeter.u+.32,greeter.v-.3,greeter.v+.3,F+.012,.62)
    const u=theatre.u0-.27,v=-30.45
    k.print([u-.03,1.56,v-.475],[u-.03,1.56,v+.475],[u-.03,2.11,v+.475],[u-.03,2.11,v-.475],cells.notice,SCREEN)
    k.box(u-.02,u+.04,1.53,2.14,v-.505,v+.505,0x1d1e20,PAINT);k.box(u+.0,u+.06,F,1.53,v-.05,v+.05,chrome,GLOSS);k.box(u-.18,u+.18,F,F+.03,v-.3,v+.3,0x2b2d30,PAINT)
  }
  // ---- 青い区画 ----
  {
    const b=blue,done=arms(k,[[-55,b.v],[-57,b.v],[-59,b.v]],[0,-1],b.h)
    const w=board(k,[b.u1,b.v],[b.u0,b.v],b.h,.2,azure);w.sheet('blueA',.7,1.2,.85,2.65);w.sheet('blueB',2.4,1.2,.85,2.65);done()
    board(k,[b.u0,b.v],[b.u0,b.side],b.h,.2,azure);k.lamps.length=0
    // 注意札の立て看板
    const [u,v]=[-54.7,-19.05]
    k.tube([[u,F,v],[u,F+.02,v]],.17,black,GLOSS,14);k.tube([[u,F,v],[u,1.05,v]],.014,black,GLOSS,6);k.box(u-.16,u+.16,1.02,1.45,v+.012,v+.03,black)
    k.print([u+.15,1.035,v+.01],[u-.15,1.035,v+.01],[u-.15,1.435,v+.01],[u+.15,1.435,v+.01],cells.plate)
    put(b.u0,b.u1,b.v,b.v+.2,F+.006,.45)
  }
  // ---- 桃色の区画。独立した袖壁と、線画の部屋に置いた介助機 ----
  {
    const p=pier,c=care
    board(k,[p.u-.2,p.v0],[p.u-.2,p.v1],p.h,.4,pink);put(p.u-.2,p.u+.2,p.v0,p.v1,F+.006,.45)
    const done=arms(k,[[c.u,-26.6],[c.u,-29.4],[c.u,-31.6]],[1,0],c.h,3.2)
    board(k,[c.u,c.v1],[c.u,c.white],c.h,.2,offwhite,{cell:'roomA',back:pink})
    const w=board(k,[c.u,c.white],[c.u,c.v0],c.h,.2,pink);w.sheet('care',.75,2.3,.85,2.75)
    board(k,[c.wing,c.v1],[c.u,c.v1],c.h,.2,offwhite,{cell:'roomB',back:pink});done()
    k.disc([c.u,F+.12,c.v1],c.r,0,PRINT,-Math.PI/2,0,18,k.area(cells.brick))
    for(let i=0;i<14;i++){const a=-Math.PI/2*i/14,b=-Math.PI/2*(i+1)/14,at=(q,y)=>[c.u+c.r*Math.cos(q),y,c.v1+c.r*Math.sin(q)];k.quad(at(a,F),at(b,F),at(b,F+.12),at(a,F+.12),0xd9d8d4)}
    const o=local(k,-63.95,-26.55,135,F+.12),r=local(k,-64.47,-26.03,135,F+.12)
    wheelchair(o);r.tube([[0,0,0],[0,.02,0]],.27,black,GLOSS,16)
    biped(r,{main:0x7ccfc4,trim:0xe7e8e6,joint:0x3b4144,accent:0x7ccfc4},s=>[[s*.33,1.0,.10],[s*.22,.92,.36]])
    k.lamps.length=0;put(-64.6,-63.4,-27.1,-25.9,F+.124,.42)
  }
  // ---- 青緑の区画04。番号の壁、解説の壁、双腕の作業機と等身大機 ----
  {
    const t=teal,done=arms(k,[[-62.6,t.v],[-60.3,t.v],[-57.6,t.v]],[0,1],t.h)
    board(k,[t.u0,t.v],[t.u1,t.v],t.h,.2,tealInk,{cell:'zone',back:tealInk});done()
    const side=arms(k,[[t.u1,-45.4],[t.u1,-43.4]],[-1,0],t.h,3),w=board(k,[t.u1,t.v],[t.u1,t.v1],t.h,.2,tealInk)
    w.sheet('boardA',.55,1.4,.85,3.05);w.sheet('boardB',2.15,1.4,.85,3.05)
    // 解説の横に付く小型の画面。映像の内容は読めないので、淡い面だけにする。
    const s=3.75,e=4.65;k.quad(w.at(s,1.45,.07),w.at(e,1.45,.07),w.at(e,2.0,.07),w.at(s,2.0,.07),0xc9d6b8,GLOW);k.quad(w.at(s-.03,1.42,.066),w.at(e+.03,1.42,.066),w.at(e+.03,2.03,.066),w.at(s-.03,2.03,.066),black)
    for(const [a,b] of [[s-.03,s-.03],[e+.03,e+.03]])k.quad(w.at(a,1.42,0),w.at(b,1.42,.066),w.at(b,2.03,.066),w.at(a,2.03,0),black)
    side()
    const p=board(k,[t.pier,t.v1],[t.u1,t.v1],t.h,.24,tealInk);k.lamps.length=0
    p.sheet('work',.3,1.2,.85,2.45,PRINT,.03);for(const x of [.36,1.44])for(const y of [.91,1.65,2.39])k.tube([p.at(x,y,.03),p.at(x,y,.05)],.014,black,GLOSS,6)
    arms(k,[[-62.6,t.v],[-60.3,t.v]],[0,1],t.h,3.0)
    // 作業台。手前は青緑の箱、奥は白い制御盤
    const {u,v}=bench
    k.box(u-.78,u+.78,F,.95,v-.35,v+.38,tealInk,PAINT);k.box(u-.30,u+.80,F,.90,v-1.15,v-.36,0xdadbd7,PAINT)
    for(let i=0;i<9;i++)k.box(u-.72,u+.72,.95,.957,v-.31+.075*i,v-.27+.075*i,i%2?0x9da1a3:0xc3c6c7,PAINT)
    k.box(u+.2,u+.5,.40,.43,v-.365,v-.355,0x9fa3a4,PAINT)
    benchRobot(local(k,u+.22,v-.72,0,.90))
    const m=local(k,u+.42,v+.12,0,.957);m.block(-.24,.20,0,.16,-.13,.13,0xdcd9cc);m.ball([0,.17,0],[.18,.09,.12],0xdfdccf);m.block(.02,.18,.05,.11,.13,.137,0x9a9c98)
    for(const [x,z] of [[-.55,.02],[-.18,.10],[-.5,.26]])k.box(u+x-.14,u+x+.14,.957,1.01,v+z-.09,v+z+.09,0x26282b,PAINT)
    k.box(guide.u-.55,guide.u+.55,F,F+.15,guide.v-.55,guide.v+.55,0x222326,PAINT)
    const o=local(k,guide.u,guide.v,8,F+.15)
    biped(o,{main:0x2c479f,trim:0xa9adb1,joint:0x4b4f55,accent:0xd9a53a},s=>[[s*.36,1.02,.06],[s*.19,.94,.30]])
    o.block(-.23,.23,.86,1.16,.33,.355,0x111214);o.block(-.205,.205,.885,1.135,.356,.36,0x2a7488,GLOW)
    k.lamps.length=0
    put(u-.78,u+.80,v-1.15,v+.38,F+.013,.55);put(guide.u-.55,guide.u+.55,guide.v-.55,guide.v+.55,F+.013,.55)
  }
  // ---- 案内の壁と受付台 ----
  {
    const i=info,done=arms(k,[[(i.u0+i.u1)/2,i.v]],[0,1],i.h,3)
    board(k,[i.u0,i.v],[i.u1,i.v],i.h,.2,offwhite,{cell:'info',back:offwhite});done()
    k.box(i.u0+.3,i.u1-.3,F,.90,i.v+.55,i.v+1.1,0xe3e4e1,PAINT);k.box(i.u0+.26,i.u1-.26,.90,.93,i.v+.51,i.v+1.14,0xf0f0ed,PAINT);k.lamps.length=0
    put(i.u0+.3,i.u1-.3,i.v+.55,i.v+1.1,F+.006,.5)
  }
  // ---- 白い低い囲い。小型機の走路。段ボール色の箱と軽合金の枠、奥の明るい画面 ----
  {
    const p=pen,b=p.v0
    board(k,[p.u0,b],[p.u1,b],2.7,.12,0xe9e9e6);k.quad([p.u0+.7,.75,b+.03],[p.u0+4.5,.75,b+.03],[p.u0+4.5,2.35,b+.03],[p.u0+.7,2.35,b+.03],0xdfe7ea,GLOW)
    k.quad([p.u0,F+.05,p.v1],[p.u1,F+.05,p.v1],[p.u1,F+.05,b],[p.u0,F+.05,b],0xe6e7e6,GLOSS)
    k.box(p.u0,p.u1,F,.38,p.v1-.06,p.v1,0xe8e8e5,PAINT);k.box(p.u0,p.u0+.06,F,.38,b,p.v1,0xe8e8e5,PAINT);k.box(p.u1-.06,p.u1,F,.38,b,p.v1,0xe8e8e5,PAINT)
    for(const [a,c] of [[-59.1,-57.8],[-57.35,-56.0]]){k.box(a,c,F+.05,.62,-58.9,-58.1,0xd9cda4,PAINT);put(a,c,-58.9,-58.1,F+.056,.4)}
    const frame=(a,c,v,V)=>{
      const y=F+.07,Y=.33
      for(const [m,n] of [[a,v],[a,V],[c,v],[c,V]])k.bar([m,F+.05,n],[m,Y+.02,n],.03,.03,chrome,STEEL)
      for(const h of [y,Y]){for(const n of [v,V])k.bar([a,h,n],[c,h,n],.03,.03,chrome,STEEL);for(const m of [a,c])k.bar([m,h,v],[m,h,V],.03,.03,chrome,STEEL)}
      for(const n of [v,V])k.bar([a,y,n],[c,Y,n],.018,.018,chrome,STEEL)
    }
    for(let i=0;i<3;i++)frame(-60.9+.55*i,-60.4+.55*i,-58.75,-58.4)
    for(let i=0;i<3;i++)frame(-55.75,-55.4,-58.6+.5*i,-58.15+.5*i)
  }
  // ---- 帯の柱 ----
  for(const line of belts){
    line.forEach(([u,v],i)=>{
      k.tube([[u,F,v],[u,F+.012,v],[u,F+.03,v]],[.165,.165,.05],chrome,GLOSS,14);k.tube([[u,F+.02,v],[u,.80,v]],.027,chrome,GLOSS,8);k.tube([[u,.80,v],[u,.95,v]],.034,0x3a3c40,GLOSS,8)
      put(u-.12,u+.12,v-.12,v+.12,F+.014,.35,.12)
      if(i){const [a,b]=line[i-1];k.quad([a,.845,b],[u,.845,v],[u,.895,v],[a,.895,b],0x1f2f9c,PAINT)}
    })
  }
  // 可動壁を1枚分空けた所の、上の見切りだけを残す。
  k.box(mid-.07,mid+.07,3.42,3.5,link[0],link[1],grey,PAINT,'t+')
}
