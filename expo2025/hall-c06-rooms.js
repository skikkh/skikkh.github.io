// 記念撮影室（ミート・ザ・ミャクミャク）、レジェンドラウンジ、テラス南端の飲み物の小部屋。
import {site} from './hall-c06-kit.js'
import {deckLevel as D,studioDoor,loungeDoor,rest as room} from './hall-c06-floor.js'
import {tone} from './hall-c06-entrance.js'
const {A,B,R}=site
export function rooms(kit){studio(kit);lounge(kit);rest(kit)}

// 蛍光灯。天井に埋めた枠と乳白の面。長手は 'u' か 'v'。
function tube({solid:g,M},f,zone,u,v,y,length,axis,width=.20){
  const a=axis==='u'?length/2:width/2,b=axis==='u'?width/2:length/2
  g.use(f,zone,M.paint).box(u-a-.025,u+a+.025,y-.012,y+.002,v-b-.025,v+b+.025,[.80,.80,.79],'y+').kind(M.lamp).box(u-a,u+a,y-.018,y-.012,v-b,v+b,[1.0,1.0,.985],'y+')
}
function studio(kit){
  const {solid:g,sign,block,M,Z}=kit,W=4.92,L=9.62,H=3.85,[d0,d1]=studioDoor,z=Z.studio,lintel=D+2.08
  // 図柄のある西の外壁。扉の所だけ抜ける。
  g.use(A,Z.tent,M.mural)
  const skin=(v0,v1,y0,y1)=>g.face([[-.012,y0,v0],[-.012,y0,v1],[-.012,y1,v1],[-.012,y1,v0]],[1,1,1],[-1,0,0])
  skin(-.02,d0,0,H);skin(d1,L+.02,0,H);skin(d0,d1,lintel,H);skin(d0,d1,0,D)
  g.kind(M.metal).box(-.05,.0,H-.07,H+.03,-.03,L+.03,[.42,.45,.50])
  // 扉枠・厚み・開いた鋼製扉。扉は北側の壁に沿わせて留めてある。
  const blue=[.095,.355,.71]
  g.kind(M.paint).box(-.035,.20,D,lintel,d0-.0,d0+.045,blue).box(-.035,.20,D,lintel,d1-.045,d1,blue).box(-.035,.20,lintel-.045,lintel,d0,d1,blue).box(-.03,.20,D,D+.012,d0,d1,tone.steel,'y-')
  g.box(-.085,-.045,D+.02,lintel-.03,d0-.90,d0-.01,blue).box(-.088,-.085,D+.02,lintel-.03,d0-.462,d0-.456,[.05,.21,.45])
  g.kind(M.metal).box(-.125,-.088,D+.93,D+1.08,d0-.85,d0-.80,tone.alu);for(const y of [.35,1.15,1.85])g.rod([-.05,D+y,d0-.005],[-.05,D+y+.12,d0-.005],.014,.014,tone.steel,8)
  for(const v of [d0-.65,d0-.27])sign(A,'doorNote','u-',[-.0875,D+1.42,v],.21,Z.tent)
  // 室内の殻。
  const x0=.12,x1=W-.12,y1=D+2.72,v0=.12,v1=L-.12,wall=[.865,.865,.86]
  g.use(A,z,M.paint)
  g.face([[x0,D,v0],[x1,D,v0],[x1,y1,v0],[x0,y1,v0]],wall,[0,0,1]);g.face([[x1,D,v0],[x1,D,v1],[x1,y1,v1],[x1,y1,v0]],wall,[-1,0,0]);g.face([[x0,D,v1],[x1,D,v1],[x1,y1,v1],[x0,y1,v1]],wall,[0,0,-1])
  for(const [a,b,c,d] of [[v0,d0,D,y1],[d1,v1,D,y1],[d0,d1,lintel,y1]])g.face([[x0,c,a],[x0,c,b],[x0,d,b],[x0,d,a]],wall,[1,0,0])
  g.face([[x0,y1,v0],[x1,y1,v0],[x1,y1,v1],[x0,y1,v1]],[.93,.93,.92],[0,-1,0])
  g.kind(M.carpet).face([[x0,D+.004,v0],[x1,D+.004,v0],[x1,D+.004,v1],[x0,D+.004,v1]],[.47,.445,.415],[0,1,0])
  // 壁紙の継ぎ目、巾木、コンセント、天井の廻り縁。
  g.kind(M.paint)
  for(const v of [2,3.9,5.8,7.7])g.box(x1-.002,x1,D,y1,v-.002,v+.002,[.74,.74,.735],'u+')
  g.box(x1-.012,x1,D,D+.06,v0,v1,[.62,.61,.60],'u+').box(x0,x1,D,D+.06,v0,v0+.012,[.62,.61,.60],'v-').box(x0,x0+.012,D,D+.06,d1,v1,[.62,.61,.60],'u-').box(x0,x0+.012,D,D+.06,v0,d0,[.62,.61,.60],'u-')
  g.box(x1-.01,x1,D+.22,D+.34,6.1,6.17,[.94,.94,.93],'u+')
  for(const v of [1.6,3.9,6.2])for(const u of [1.35,3.55])tube(kit,A,z,u,v,y1,1.23,'u',.24)
  // 奥の撮影背景。白いひだ幕、深紅の幕を左右に束ね、上に看板。
  const back=8.72,top=D+2.70,left=.40,right=W-.40
  g.use(A,z,M.metal).bar([x0+.05,top+.03,back+.12],[x1-.05,top+.03,back+.12],.032,.032,tone.alu)
  g.kind(M.cloth).drape([x0+.16,back+.10],[x1-.16,back+.10],D+.02,top,kit.mobile?17:24,.05,[.95,.95,.955],undefined,1,kit.mobile?4:6)
  for(const s of [-1,1]){
    // 上は広く、留め紐の高さで外へ寄り、裾へまた広がる。
    const o=s<0?x0+.04:x1-.04,inner=s<0?1.42:W-1.42,q=back-.10
    g.drape([o,q],[inner,q],D+.02,top,kit.mobile?7:10,.05,[.62,.048,.09],(t,h)=>{
      const waist=Math.exp(-Math.pow((h-.42)/.20,2)),low=h<.42?.60+.06*(1-h/.42):1
      return t*(low-(h<.42?.24:.36)*waist)
    },kit.mobile?8:14,kit.mobile?4:6)
    const tie=o+(inner-o)*.44,y=D+.02+(top-D)*.42
    g.kind(M.cloth).bar([o,y+.10,q-.06],[tie,y-.02,q-.09],.03,.055,[.50,.035,.07])
    g.rod([tie,y-.02,q-.10],[tie,y-.08,q-.10],.022,.030,[.56,.05,.08],8).rod([tie,y-.08,q-.10],[tie,y-.25,q-.10],.027,.036,[.60,.06,.09],10)
  }
  g.kind(M.paint).box(W/2-1.18,W/2+1.18,D+2.04,D+2.525,back-.275,back-.245,[.92,.915,.905])
  sign(A,'studio','v-',[W/2,D+2.2825,back-.276],2.34,z)
  for(const u of [W/2-.95,W/2+.95])g.use(A,z,M.metal).rod([u,D+2.52,back-.26],[u,D+2.72,back-.26],.006,.006,tone.alu,5,false)
}

function lounge(kit){
  const {solid:g,glass,sign,block,seat,M,Z,mobile}=kit,W=7.41,L=9.76,H=3.58,z=Z.lounge,ceil=D+2.72
  const frame=[.44,.455,.465],wall=[.755,.742,.728],dark=[.165,.168,.18]
  // 西面。5組の窓、欄間、開いた引き違い戸。座標は壁の北端からの距離。
  const bays=[[.57,2.23],[2.46,4.05],[4.21,5.80],[5.96,7.54],[7.71,9.29]],sill=D+.06,head=D+2.05,t0=D+2.13,t1=D+2.68
  const strip=(v0,v1,y0,y1,k,face)=>face==='out'?g.face([[-.012,y0,v0],[-.012,y0,v1],[-.012,y1,v1],[-.012,y1,v0]],k,[-1,0,0]):g.face([[.12,y0,v0],[.12,y0,v1],[.12,y1,v1],[.12,y1,v0]],k,[1,0,0])
  const edges=[-.02,...bays.flat(),L+.02]
  for(const out of [true,false]){
    const k=out?[.66,.68,.70]:wall,side=out?'out':'in'
    g.use(B,out?Z.open:z,out?M.paint:M.wall)
    for(let i=0;i<edges.length;i+=2)strip(Math.max(out?-1:.12,edges[i]),Math.min(out?99:L-.12,edges[i+1]),out?0:D,out?H:ceil,k,side)
    for(const [a,b] of bays){strip(a,b,out?0:D,sill,k,side);strip(a,b,head,t0,k,side);strip(a,b,t1,out?H:ceil,k,side)}
  }
  g.use(B,Z.open,M.metal).box(-.05,0,H-.08,H+.03,-.03,L+.03,[.46,.48,.50])
  bays.forEach(([a,b],i)=>{
    const m=(a+b)/2
    g.use(B,z,M.metal)
    for(const [y0,y1] of [[sill,head],[t0,t1]]){
      g.box(-.035,.13,y0-.0,y0+.035,a,b,frame).box(-.035,.13,y1-.035,y1,a,b,frame).box(-.035,.13,y0,y1,a,a+.035,frame).box(-.035,.13,y0,y1,b-.035,b,frame)
      if(i||y0>sill)g.box(.01,.06,y0,y1,m-.026,m+.026,frame)
    }
    glass.use(B,z,0)
    const sheet=(v0,v1,y0,y1,u)=>glass.face([[u,y0,v0],[u,y0,v1],[u,y1,v1],[u,y1,v0]],[.86,.92,.93],[-1,0,0])
    sheet(a+.035,b-.035,t0+.035,t1-.035,.035)
    if(i){
      sheet(a+.035,b-.035,sill+.035,head-.035,.035)
      g.use(B,z,M.blind).face([[.098,t0+.05,a+.05],[.098,t0+.05,b-.05],[.098,t1-.04,b-.05],[.098,t1-.04,a+.05]],[1.05,1.04,1.03],[1,0,0])
      // ロール幕。布は下端の重しまで垂れ、左右に細い隙間が残る。
      g.kind(M.blind).face([[.098,sill+.08,a+.06],[.098,sill+.08,b-.06],[.098,head-.03,b-.06],[.098,head-.03,a+.06]],[.945,.895,.89],[1,0,0])
      g.kind(M.metal).rod([.10,sill+.075,a+.06],[.10,sill+.075,b-.06],.012,.012,[.72,.70,.70],8).rod([.12,head-.01,a+.05],[.12,head-.01,b-.05],.027,.027,[.80,.79,.79],10)
    }else{
      // 北端の引き違い戸。南の戸の裏に北の戸が重なって開いている。
      for(const [u,s] of [[.03,0],[.075,.03]]){
        const p=m+.03-s*.6,q=b-.035-s
        g.kind(M.metal).box(u-.016,u+.016,sill+.035,head-.035,p,p+.05,frame).box(u-.016,u+.016,sill+.035,head-.035,q-.05,q,frame).box(u-.016,u+.016,sill+.035,sill+.11,p,q,frame).box(u-.016,u+.016,head-.09,head-.035,p,q,frame)
        sheet(p+.05,q-.05,sill+.11,head-.09,u)
        g.box(u-.03,u+.03,sill+.88,sill+1.12,p+.018,p+.036,[.75,.76,.77])
      }
      g.kind(M.paint).box(-.03,.14,D,D+.012,a,b,tone.steel,'y-')
    }
  })
  // 入口の床の段差をなくす渡し板と非常口灯。
  g.use(B,z,M.paint).box(.125,.155,head+.10,head+.29,.62,1.20,[.9,.9,.89]);sign(B,'exit','u+',[.156,head+.195,.91],.54,z,{glow:1})
  // デッキから見える北の外壁。灰色の板を縦に継ぐ。
  g.use(B,Z.tent,M.paint).face([[-.02,0,-.02],[W+.02,0,-.02],[W+.02,H,-.02],[-.02,H,-.02]],[.41,.425,.425],[0,0,-1])
  for(let i=1;i<8;i++)g.box(i*.92-.003,i*.92+.003,D,H,-.024,-.02,[.30,.31,.31],'v+')
  // 室内の殻。南壁の高窓2か所。
  // 既存の東外壁は棟の座標でわずかに傾き、南端で7.23まで入る。内壁はその手前に置く。
  const x0=.12,x1=W-.21,v0=.12,v1=L-.12,hi=[[3.0,4.7],[5.45,7.05]],h0=D+2.05,h1=D+2.50
  g.use(B,z,M.wall)
  g.face([[x0,D,v0],[x1,D,v0],[x1,ceil,v0],[x0,ceil,v0]],wall,[0,0,1]);g.face([[x1,D,v0],[x1,D,v1],[x1,ceil,v1],[x1,ceil,v0]],wall,[-1,0,0])
  for(const [out,u0,u1,y0,y1,v,k] of [[false,x0,x1,D,ceil,v1,wall],[true,-.02,W+.02,0,H,L+.012,[.66,.68,.70]]]){
    g.use(B,out?Z.open:z,out?M.paint:M.wall)
    const n=[0,0,out?1:-1],q=(a,b,c,d)=>g.face([[a,c,v],[b,c,v],[b,d,v],[a,d,v]],k,n)
    q(u0,hi[0][0],y0,y1);q(hi[0][1],hi[1][0],y0,y1);q(hi[1][1],u1,y0,y1);for(const [a,b] of hi){q(a,b,y0,h0);q(a,b,h1,y1)}
  }
  for(const [a,b] of hi){
    g.use(B,z,M.metal).box(a,b,h0,h0+.03,v1-.012,L+.02,frame).box(a,b,h1-.03,h1,v1-.012,L+.02,frame).box(a,a+.03,h0,h1,v1-.012,L+.02,frame).box(b-.03,b,h0,h1,v1-.012,L+.02,frame).box((a+b)/2-.02,(a+b)/2+.02,h0,h1,L-.05,L-.01,frame)
    glass.use(B,z,1).face([[a,h0,L-.03],[b,h0,L-.03],[b,h1,L-.03],[a,h1,L-.03]],[1.0,1.0,1.0],[0,0,-1])
    g.use(B,z,M.paint).rod([a+.03,h0-.62,v1-.03],[a+.03,h1,v1-.03],.004,.004,[.88,.88,.87],5,false).rod([a+.03,h0-.68,v1-.03],[a+.03,h0-.61,v1-.03],.012,.008,[.90,.90,.89],8)
  }
  // 天井。暗い灰色の板、南北の継ぎ目2本、東西向きの照明。
  g.use(B,z,M.paint).face([[x0,ceil,v0],[x1,ceil,v0],[x1,ceil,v1],[x0,ceil,v1]],[.60,.60,.595],[0,-1,0])
  for(const u of [2.47,4.94])g.box(u-.05,u+.05,ceil-.035,ceil,v0,v1,[.53,.53,.53],'y+')
  for(const u of [1.27,3.70,6.12])for(const v of [1.75,4.35,6.95])tube(kit,B,z,u,v,ceil,1.24,'u',.21)
  for(const [u,v] of [[2.95,3.05],[4.5,5.65],[2.05,8.2]])g.use(B,z,M.paint).rod([u,ceil-.03,v],[u,ceil,v],.05,.055,[.90,.90,.89],14)
  g.kind(M.carpet).face([[x0,D+.004,v0],[x1,D+.004,v0],[x1,D+.004,v1],[x0,D+.004,v1]],[.345,.335,.32],[0,1,0])
  g.use(B,z,M.paint)
  for(const [a,b,c,d] of [[x0,x1,v0,v0+.012],[x0,x1,v1-.012,v1],[x1-.012,x1,v0,v1]])g.box(a,b,D,D+.065,c,d,[.30,.30,.31],'y-')
  // 北東の張り出し。濃い黒灰の壁と、西面の白い扉。
  const p=5.16,q=1.58
  g.box(p,x1,D,ceil,v0,q,dark,'y-y+u+v-').box(p-.02,p,D,D+2.02,.42,1.24,[.80,.80,.79],'u+').box(p-.05,p-.02,D+.95,D+1.05,1.12,1.17,tone.alu)
  g.box(p-.003,p,D,ceil,1.30,1.304,[.09,.09,.10],'u+').box(6.2,6.204,D,ceil,q,q+.003,[.09,.09,.10],'v-')
  block(B,p,x1,v0,q)
  // 分別箱3台と上の充電線の容器。
  for(const [i,n] of [[0,'bin1'],[1,'bin2'],[2,'bin3']]){
    const u=5.28+i*.44,k=[.70,.70,.69]
    g.box(u,u+.42,D,D+.90,q+.02,q+.44,k,'y-').box(u+.02,u+.40,D+.60,D+.82,q+.44,q+.452,[.86,.86,.85],'v-').box(u+.05,u+.37,D+.70,D+.78,q+.452,q+.456,[.36,.365,.37],'v-').box(u-.004,u,D,D+.90,q+.02,q+.442,[.42,.42,.42])
    sign(B,n,'v+',[u+.21,D+.45,q+.4415],.34,z);sign(B,'thanks','v+',[u+.21,D+.645,q+.453],.17,z)
  }
  block(B,5.27,6.6,q,q+.46)
  g.face([[5.86,D+.90,q+.24],[6.08,D+.90,q+.24],[6.08,D+1.19,q+.18],[5.86,D+1.19,q+.18]],[.90,.88,.87],[0,0,1])
  for(const [i,k] of [[0,[.94,.94,.93]],[1,[.68,.12,.13]],[2,[.94,.94,.93]]]){
    const u=5.40+i*.30+(i===2?.18:0),v=q+.26
    glass.use(B,z,0).rod([u,D+.90,v],[u,D+1.03,v],.055,.062,[.93,.95,.95],14)
    for(let j=0;j<(mobile?3:5);j++){let a=null;for(let t=0;t<=10;t++){const w=t/10*Math.PI*2+j,b=[u+Math.cos(w)*.040,D+.93+j*.017+.012*Math.sin(w*2),v+Math.sin(w)*.040];if(a)g.rod(a,b,.0032,.0032,k,4,false);a=b}}
  }
  g.box(6.30,6.55,D+.90,D+1.0,q+.1,q+.3,[.88,.89,.86])
  // 飲料機。大きい機械は選択釦と抽出口、小さい機械は冷茶等の抽出器。
  const x=6.55
  g.use(B,z,M.paint).box(x,x1,D,D+1.86,2.34,3.52,[.91,.91,.90],'y-u+').box(x-.006,x,D+.10,D+.70,2.36,3.08,[.72,.70,.68],'u+')
  for(let i=0;i<20;i++)g.box(x-.008,x-.006,D+.10,D+.70,2.37+i*.0355,2.37+i*.0355+.014,[.60,.55,.52],'u+')
  g.box(x-.012,x-.004,D+.18,D+.62,2.60,2.88,[.92,.92,.91],'u+').box(x-.016,x-.012,D+.51,D+.58,2.67,2.81,[.10,.10,.11],'u+').box(x-.0145,x-.012,D+.41,D+.44,2.63,2.85,[.93,.82,.22],'u+').box(x-.03,x-.004,D+.34,D+.58,3.10,3.44,[.95,.95,.945],'u+')
  g.box(x-.004,x,D+.03,D+.08,2.34,3.52,[.23,.13,.12],'u+')
  sign(B,'menu','u-',[x-.0015,D+1.445,2.73],.77,z,{glow:.35});sign(B,'dispenser','u-',[x-.0015,D+1.26,3.32],.375,z,{glow:.2,height:1.0});g.box(x-.004,x,D+.985,D+1.05,2.35,3.10,[.88,.88,.87],'u+')
  dispenser(kit,B.turn(x+.12,4.29,-90),z,{depth:x1-x-.12});block(B,x-.02,x1,2.34,4.30)
  g.use(B,z)
  // 茶色い布を掛けた卓。
  g.kind(M.cloth).box(6.62,x1,D+.70,D+.725,4.62,6.10,[.215,.125,.11]).drape([6.62,6.10],[6.62,4.62],D+.01,D+.71,11,.018,[.20,.115,.10],undefined,1,4).drape([x1,6.10],[6.62,6.10],D+.01,D+.71,5,.014,[.20,.115,.10],undefined,1,4).drape([6.62,4.62],[x1,4.62],D+.01,D+.71,5,.014,[.20,.115,.10],undefined,1,4)
  g.kind(M.paint).box(6.92,6.94,D+.725,D+.94,5.20,5.36,[.90,.90,.88]);block(B,6.6,x1,4.60,6.12)
  // 東壁の空調機とコンセント。
  g.box(x1-.21,x1,D+2.12,D+2.41,7.35,8.15,[.90,.90,.885],'u+').box(x1-.215,x1-.21,D+2.13,D+2.17,7.38,8.12,[.62,.62,.61],'u+');g.box(x1-.01,x1,D+.24,D+.36,4.42,4.49,[.93,.93,.92],'u+')
  // 灰色の肘掛椅子と濃茶の卓。2脚ずつが卓を挟んで南北に向き合う。
  // 南の壁沿いは4卓が横に並び、その北に3組、入口寄りの窓辺に1組。計32脚。
  const sets=[[1.12,2.66],[1.12,5.22],[3.70,5.22],[5.62,5.22],[1.06,7.60],[2.78,7.60],[4.50,7.60],[6.22,7.60]]
  for(const [u,v] of sets){
    for(const s of [-.335,.335]){seat('armchair',B,u+s,D,v,0);seat('armchair',B,u+s,D,v+1.50,Math.PI)}
    seat('lowTable',B,u,D,v+.75);block(B,u-.66,u+.66,v-.32,v+1.82)
  }
}

// 白い給茶機。幅 .62、高さ 1.73。原点は客から見て右端の足元、正面は v=0 で客は v の負の側に立つ。
export function dispenser({solid:g,sign,M},f,zone,{depth=.60}={}){
  const W=.62,orange=[.93,.60,.11],white=[.93,.925,.91]
  // x は客から見て左端からの距離。
  const box=(x,w,y,h,v0,v1,k,skip='v+')=>g.box(W-x-w,W-x,D+y,D+y+h,v0,v1,k,skip)
  g.use(f,zone,M.paint)
  box(0,W,.04,1.69,0,depth,white,'y-');box(.02,W-.04,0,.04,.03,depth-.03,[.22,.22,.23],'y-y+')
  box(.0,.004,.04,1.69,-.0015,0,[.30,.30,.31])
  // 橙色の取出口。奥まった面、褐色の透けた扉、掛け金。
  box(.094,.273,.665,.395,-.014,0,orange);box(.125,.218,.693,.282,-.0155,-.014,orange.map(e=>e*.72))
  box(.125,.062,.930,.045,-.024,-.014,orange);box(.144,.164,.695,.242,-.034,-.0155,[.125,.078,.055]);box(.168,.118,.725,.170,-.0355,-.034,[.045,.035,.035]);box(.308,.020,.850,.034,-.030,-.0155,orange.map(e=>e*.8))
  // 白い小扉、鍵、紙コップを置く橙の棚。
  box(.402,.113,.845,.096,-.003,0,white.map(e=>e*.74));box(.404,.109,.847,.092,-.005,0,white)
  g.kind(M.metal).rod([W-.048,D+.836,0],[W-.048,D+.836,-.010],.013,.012,[.62,.62,.61],10).kind(M.paint)
  const l=W-.549,r=W-.312,e=.10
  for(const [y,k,n] of [[.640,1.04,[0,1,0]],[.598,.80,[0,-1,0]]])g.face([[l,D+y,0],[r,D+y,0],[r,D+y,-e*.55],[r-.045,D+y,-e],[l+.045,D+y,-e],[l,D+y,-e*.55]],orange.map(t=>t*k),n)
  for(const [p,q] of [[[r,0],[r,-e*.55]],[[r,-e*.55],[r-.045,-e]],[[r-.045,-e],[l+.045,-e]],[[l+.045,-e],[l,-e*.55]],[[l,-e*.55],[l,0]]])g.face([[p[0],D+.598,p[1]],[q[0],D+.598,q[1]],[q[0],D+.640,q[1]],[p[0],D+.640,p[1]]],orange)
  box(.375,.11,.572,.026,-.05,0,orange.map(t=>t*.75))
  sign(f,'drinks','v-',[W-.3145,D+1.265,-.004],.435,zone,{glow:.15});sign(f,'onSale','v-',[W-.2705,D+1.015,-.0145],.127,zone,{glow:.4});sign(f,'caution','v-',[W-.233,D+.752,-.036],.126,zone)
}

// テラス南端の飲み物の小部屋。灰色の組立式の壁に、東は閉じた戸、西はガラスの引き違い戸2組。
// 室内の床・天井・内壁の色と、東側を閉じる間仕切りの位置は推定。
function rest(kit){
  const {solid:g,glass,sign,block,M,Z}=kit,z=Z.rest,[u0,u1]=room.u,[v0,v1]=room.v,[a,b,c,d]=room.inner
  const band=3.16,top=3.50,head=D+2.06,ceil=D+2.44,wall=[.58,.58,.57],dark=[.31,.315,.32],alu=[.68,.69,.695]
  const front=(v,u,w,y0,y1,k,n=[0,0,-1])=>g.face([[u,y0,v],[w,y0,v],[w,y1,v],[u,y1,v]],k,n)
  // 北の外面。戸の所だけ抜く。
  g.use(R,Z.tent,M.paint)
  for(const [p,q] of [[u0,-4.70],[-3.00,-2.87],[-1.22,2.50],[4.16,u1]])front(v0,p,q,D-.02,band,wall)
  for(const [p,q] of [[-4.70,-3.00],[-2.87,-1.22],[2.50,4.16]])front(v0,p,q,head,band,wall)
  for(const u of [4.22,2.43,.64,-1.15,-2.94,-4.73])g.box(u-.014,u+.014,u>-1.2&&u<2.4?D:head+.02,band,v0-.012,v0,[.74,.75,.75],'v+y-y+')
  g.use(R,Z.open,M.paint)
  g.face([[u0,0,v0],[u0,0,v1],[u0,band,v1],[u0,band,v0]],wall,[-1,0,0]);g.face([[u1,0,v0],[u1,0,v1],[u1,band,v1],[u1,band,v0]],wall,[1,0,0]);front(v1,u0,u1,0,band,wall,[0,0,1])
  for(let i=1;i<5;i++)g.box(u1-.20-i*1.79,u1-.172-i*1.79,0,band,v1,v1+.012,[.74,.75,.75],'v-y-y+')
  // 平らな屋根と、暗い縁。
  g.box(u0-.025,u1+.025,band,top,v0-.025,v1+.025,dark,'y-y+');g.face([[u0-.025,top,v0-.025],[u0-.025,top,v1+.025],[u1+.025,top,v1+.025],[u1+.025,top,v0-.025]],[.60,.61,.61],[0,1,0])
  // 東の引き違い戸は閉じたまま。来場者は入れない。
  g.use(R,Z.tent,M.paint)
  front(v0+.035,2.50,4.16,D,head,[.47,.475,.475]);g.box(3.335,4.12,D+.05,head-.05,v0+.012,v0+.035,[.50,.505,.505],'v+')
  g.kind(M.metal)
  for(const [p,q] of [[2.50,2.545],[4.115,4.16],[3.305,3.355]])g.box(p,q,D,head,v0-.012,v0+.036,alu,'v+y-')
  g.box(2.50,4.16,head-.045,head,v0-.012,v0+.036,alu,'v+').box(2.50,4.16,D,D+.04,v0-.012,v0+.036,alu,'v+y-')
  sign(R,'doorTag','v-',[2.965,D+1.47,v0+.034],.23,Z.tent)
  // 西のガラス戸。東の組は西の戸を東の戸の裏へ引いて開けてある。
  const leaf=(p,q,v)=>{
    g.use(R,Z.tent,M.metal);for(const s of [p,q-.05])g.box(s,s+.05,D+.03,head-.045,v-.016,v+.016,alu,'y-y+');g.box(p+.05,q-.05,D+.03,D+.12,v-.016,v+.016,alu,'y-').box(p+.05,q-.05,head-.11,head-.045,v-.016,v+.016,alu,'y+')
    glass.use(R,Z.tent,0).face([[p+.05,D+.12,v],[q-.05,D+.12,v],[q-.05,head-.11,v],[p+.05,head-.11,v]],[.86,.92,.93],[0,0,-1])
  }
  for(const [p,q] of [[-4.70,-3.00],[-2.87,-1.22]]){
    g.use(R,Z.tent,M.metal);for(const s of [p,q-.04])g.box(s,s+.04,D,head,v0-.012,c+.012,alu,'y-');g.box(p,q,head-.045,head,v0-.012,c+.012,alu).box(p,q,D,D+.014,v0-.012,c+.012,tone.steel,'y-')
  }
  leaf(-3.875,-3.04,v0+.035);leaf(-4.66,-3.825,v0+.085);leaf(-2.07,-1.26,v0+.035);leaf(-2.105,-1.295,v0+.085)
  // 庇、樋、白い縦樋。
  for(const [p,q] of [[2.32,4.50],[-4.90,-1.00]]){
    g.use(R,Z.tent,M.paint).extrude('u',[[v0,D+2.44],[v0-.32,D+2.38],[v0-.32,D+2.30],[v0,D+2.27]],p,q,[.60,.605,.61])
    g.kind(M.metal).box(p-.02,q+.02,D+2.27,D+2.38,v0-.385,v0-.32,[.74,.75,.75])
  }
  for(const u of [2.39,-1.04])g.use(R,Z.tent,M.paint).rod([u,D,v0-.05],[u,D+2.30,v0-.05],.030,.030,[.90,.90,.89],10,false)
  // 室内の殻。
  const inner=[.80,.80,.785]
  g.use(R,z,M.paint).face([[a,D+.004,c],[b,D+.004,c],[b,D+.004,d],[a,D+.004,d]],[.50,.49,.47],[0,1,0]);g.face([[a,ceil,c],[b,ceil,c],[b,ceil,d],[a,ceil,d]],[.86,.86,.85],[0,-1,0])
  front(d,a,b,D,ceil,inner);g.face([[a,D,c],[a,D,d],[a,ceil,d],[a,ceil,c]],inner,[1,0,0]);g.face([[b,D,c],[b,D,d],[b,ceil,d],[b,ceil,c]],inner,[-1,0,0])
  for(const [p,q] of [[a,-4.70],[-3.00,-2.87],[-1.22,b]])front(c,p,q,D,ceil,inner,[0,0,1]);for(const [p,q] of [[-4.70,-3.00],[-2.87,-1.22]])front(c,p,q,head,ceil,inner,[0,0,1])
  // 奥に並ぶ同型の給茶機4台と、白い箱形の機器（用途は未確認）。
  for(let i=0;i<4;i++)dispenser(kit,R.turn(-4.485+i*.625,23.75,0),z,{depth:.72})
  g.use(R,z,M.paint).box(-1.36,-.76,D+.05,D+1.80,23.75,24.45,[.90,.90,.89],'y-v+').box(-1.34,-.78,D,D+.05,23.78,24.45,[.24,.24,.25],'y-y+').box(-1.362,-.758,D+.93,D+.936,23.747,23.75,[.52,.52,.52],'v+');
  // 機器の脇と裏へは回れない。
  block(R,a,b,23.75,d)
  // 外壁沿いの分別箱（1口と2口）と流し台。
  for(const [p,q,n] of [[1.14,1.66,1],[.24,1.12,2]]){
    g.use(R,Z.tent,M.paint).box(p,q,D+.05,D+.95,20.63,21.05,[.60,.61,.61],'y-v+').box(p+.03,q-.03,D,D+.05,20.66,21.05,[.24,.24,.25],'y-y+v+')
    for(let i=0;i<n;i++){const l=p+.025+(q-p-.02)/n*i,r=l+(q-p-.02)/n-.03;g.box(l,r,D+.60,D+.92,20.622,20.63,[.20,.205,.21],'v+').box(l+.012,r-.012,D+.605,D+.845,20.612,20.622,[.93,.905,.84],'v+').box(l+.03,l+.085,D+.625,D+.655,20.609,20.612,[.80,.20,.19],'v+')}
    block(R,p,q,20.62,21.1)
  }
  g.use(R,Z.tent,M.metal).box(-.82,-.24,D+.82,D+.96,20.64,21.05,alu).box(-.76,-.30,D+.9605,D+.962,20.70,20.98,[.33,.34,.35],'y-').box(-.82,-.24,D+.96,D+1.08,21.03,21.05,alu,'y-')
  for(const u of [-.79,-.27])for(const v of [20.67,21.02])g.rod([u,D,v],[u,D+.82,v],.014,.014,alu,8,false)
  g.bar([-.79,D+.20,20.67],[-.27,D+.20,20.67],.02,.02,alu,false).rod([-.55,D+.96,20.99],[-.55,D+1.16,20.99],.012,.012,alu,8).rod([-.55,D+1.15,20.99],[-.55,D+1.13,20.84],.011,.010,alu,8).rod([-.55,D+1.13,20.84],[-.55,D+1.09,20.83],.010,.010,alu,8)
  block(R,-.82,-.24,20.62,21.1)
}
