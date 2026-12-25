// 記念撮影室（ミート・ザ・ミャクミャク）とレジェンドラウンジ。外壁の開口部と室内。
import {site} from './hall-c06-kit.js'
import {deckLevel as D,studioDoor,loungeDoor} from './hall-c06-floor.js'
import {tone} from './hall-c06-entrance.js'
const {A,B}=site
export function rooms(kit){studio(kit);lounge(kit)}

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
  g.box(x+.12,x1,D,D+1.72,3.66,4.30,[.93,.93,.925],'y-u+').box(x+.112,x+.12,D+.30,D+.86,3.72,4.00,[.93,.64,.10],'u+').box(x+.105,x+.112,D+.42,D+.72,3.76,3.96,[.11,.08,.07],'u+').box(x+.104,x+.112,D+.76,D+.82,3.80,3.94,[.13,.08,.05],'u+').box(x+.02,x+.12,D+.27,D+.31,3.74,3.98,[.95,.66,.12],'u+').box(x+.114,x+.12,D+.45,D+.62,4.07,4.21,[.88,.88,.875],'u+')
  sign(B,'drinks','u-',[x+.1185,D+1.12,3.98],.50,z,{glow:.25});block(B,x-.02,x1,2.34,4.30)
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
