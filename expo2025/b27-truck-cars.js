// 販売車4台。車の座標は a が客から見て右（車の後ろ）、c が客の側、y が地面からの高さ。
// 車内は販売口から見える範囲だけ。人、読めない文字、車の番号は作らない。
import {cars,till,stall,stand} from './b27-truck-plan.js'
import {art} from './b27-truck-print.js'
const black=0x1d1e20,white=0xe9eaea,silver=0xc3c6c8,tyre=0x202123,dark=0x2a2b2d
export function carKit(q){
 const {K,box,face,rod,pipe,beam,spin,extrude,stamp,board,shade,blob,skyline}=q
 const print=Object.fromEntries(Object.entries({
  kCurtain:[330,680],kCurtain2:[210,480],kMeister:[760,66],kPanel:[780,193],kFlap:[640,148],kVisor:[600,105],kTill:[233,230],kMenu:[300,215],reuse:[240,170],back:[240,170],kPoster:[150,210],kSide:[520,309],kBack:[190,390],
  lCurtain:[400,700],lMenu:[1000,345],lCloth:[540,222],lStand:[230,180],lBanner:[220,432],lSide:[560,196],
  cCurtain:[800,612],cAsahi:[230,166],cLemon:[230,166],cHigh:[230,166],cChang:[230,166],cSingha:[230,166],cGapao:[220,140],cSet:[220,140],cPad:[220,140],cStop:[150,140],cSilk:[190,240],cRight:[200,574],cDoor:[190,470],cSide:[580,400],cLower:[500,30],cMango:[200,140]
 }).map(([k,[w,h]])=>[k,q.print(w,h,art[k])]))
 // 車輪。軸は c の向き。side=1 は客側、-1 は園路側。
 // 鉄の輪の半径 ring、軸の黒い蓋 hub、留め具 nuts（5個、72度おき）と向き turn、長い穴 slots（客から見て右が0度、上が90度の、見えている範囲）は、
 // 写真で読めた車輪にだけ渡す。写らない穴は足さない。deep は、縁から10cm奥に軸がある後輪。
 function wheel(a,c,side,r=.33,rim=0x9d9d9c,{nuts=0,turn=0,slots=[],hub=.07,ring=.217,deep=false}={}){
  // 接地面から肩、ふくらむ側面、縁の段、鉄の輪の折り返し、奥まった円盤、軸の順。携帯は段を減らす。
  const M=K.metal,ink=0x1d1e20,all=[[-.22,0],[-.22,r-.05],[-.18,r],[-.052,r],[-.02,r-.011,,,1],[-.003,r-.036],[.004,r-.07,,,1],[.001,ring+.007],[.007,ring,rim,M,1],[.004,ring-.013,rim,M],...(deep
   ?[[-.03,ring-.02,rim,M,1],[-.09,ring-.032,rim,M],[-.1,.112,rim,M],[-.096,.09,rim,M,1],[-.104,.082,0x131415,K.rubber],[-.106,0,0x131415,K.rubber]]
   :[[-.03,ring-.021,rim,M,1],[-.05,ring-.052,rim,M],[-.036,hub+.045,rim,M],[-.03,hub+.012,rim,M,1],[.012,hub,ink,K.paint],[.016,hub-.008,ink,K.paint,1],[.017,0,ink,K.paint]])]
  const on=(t,R,z)=>[a+R*Math.cos(t),r+R*Math.sin(t),c+side*z]
  const origin=[a,r,c],axis=[0,0,side]
  if(slots.length&&side===1){
   // くくるとらぽっぽの客側前輪。黒い板を皿に重ねず、長い暗部を丸い端と奥まった内壁で作る。
   // 外・内の輪を同じ分割でつなぎ、開口の裏が貫通するかは断定しない。
   const cut=all.findIndex(p=>p[1]===ring-.013),seg=q.mobile?16:24,step=2*Math.PI/seg
   spin(origin,axis,all.slice(0,cut+1),tyre,K.rubber,24)
   spin(origin,axis,all.slice(cut+3),tyre,K.rubber,24)
   const join=t=>[on(t,ring-.013,.004),on(t,.196,-.021),on(t,.162,-.037),on(t,hub+.045,-.036)]
   const starts=new Map(slots.map(([l,h])=>[Math.round(l*seg/360),Math.round(h*seg/360)]))
   const first=Math.round(slots[0][0]*seg/360)
   for(let i=first;i<first+seg;){
    const last=Math.max(i+1,starts.get(i)??0),open=starts.has(i)
    for(let k=i;k<last;k++){
     const A=join(k*step),B=join((k+1)*step)
     for(const j of [0,1,2])if(j!==1||!open)face([A[j],B[j],B[j+1],A[j+1]],rim,M)
    }
    if(open){
     const arc=(R,z,dir)=>Array.from({length:last-i+1},(_,j)=>on((dir>0?i+j:last-j)*step,R,z))
     const border=[...arc(.196,-.021,1),...arc(.162,-.037,-1)]
     const end=(t,s)=>on(t+s*.05,.179,-.029)
     const lip=[end(i*step,1),...Array.from({length:last-i},(_,j)=>on((i+j+.5)*step,.193,-.027)),
      end(last*step,-1),...Array.from({length:last-i},(_,j)=>on((last-j-.5)*step,.165,-.04))]
     const center=on((last+i)*step*.5,.179,-.05)
     for(let k=0;k<lip.length;k++){
      const m=(k+1)%lip.length
      face([border[k],border[m],lip[m],lip[k]],0x56585a,M)
      face([lip[k],lip[m],center],0x101114,K.rubber)
     }
    }
    i=last
   }
  }else spin(origin,axis,q.mobile?all.filter(o=>!o[4]||deep&&side===1):all,tyre,K.rubber,18)
  if(!q.mobile||slots.length)for(let i=0;i<nuts;i++){
   const t=turn*Math.PI/180+i*Math.PI*2/nuts
   if(slots.length)spin(on(t,.11,0),axis,[[-.043,.021],[-.032,.021],[-.029,.015],[-.016,.015],[-.013,.012],[-.013,0]],0x77797a,M,q.mobile?5:7)
   else rod(on(t,.11,-.05),on(t,.11,-.014),.014,0x6f7072,K.metal,5,.014,true)
  }
  blob(a-.14,a+.14,c-.11*side-.1,c-.11*side+.1,.07,.55)
 }
 const arch=(a,c,side,r=.41,k=0x131315)=>{const p=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;p.push([a+r*Math.cos(t),.4+(r-.04)*Math.sin(t),c])}for(let i=1;i<8;i++)face(side>0?[p[0],p[i],p[i+1]]:[p[0],p[i+1],p[i]],k,K.rubber,[[0,0],[1,0],[1,1]])}
 // 小型トラックの運転台。a0 は荷箱の前端、nose は車首。glass は窓の色と材質。
 function cab(o,k,{glass=0x12171b,screen=glass,lamp=0xdfe3e4,trim=dark,finish=K.glass,tyres}={}){
  const W=o.width,n=o.nose,x0=.05,x1=W-.05,lean=(a,y)=>y<1.15?0:Math.min(.07,(y-1.15)*.1),top=o.cab??1.9
  const poly=[[n+.04,.42],[-.1,.42],[-.1,top],[n+.5,top+.02],[n+.36,top-.05],[n+.06,1.18],[n,1],[n,.6]]
  extrude(poly,-x1,-x0,k,K.paint,{lean})
  const s=y=>-x0-lean(0,y)+.007,b=y=>-x1+lean(0,y)-.007
  // 側面の窓と窓枠。前へ下がる三角の部分まで1枚に見せる。
  const win=[[n+.27,1.2],[-.3,1.2],[-.3,top-.14],[n+.52,top-.14],[n+.44,top-.24]]
  for(const [c,near] of [[s,1],[b,0]]){
   const p=win.map(([a,y])=>[a,y,c(y)]),t=win.map(([a,y])=>[a,y]);face(near?p:[...p].reverse(),glass,finish,near?t:[...t].reverse())
   const d=near?1:-1;rod([-.24,1.16,c(1.16)],[-.24,.5,c(.5)],.006,0x2a2b2d,K.rubber,4);box(-.36,-.27,1.06,1.09,Math.min(c(1.07),c(1.07)+d*.02),Math.max(c(1.07),c(1.07)+d*.02),trim)
   // 後写鏡
   const m=c(1.4)+d*.14;pipe([[n+.3,1.25,c(1.25)],[n+.14,1.35,m],[n+.14,1.62,m]],.011,trim,K.rubber,5);box(n+.1,n+.15,1.32,1.62,m-.075,m+.075,trim,K.rubber)
  }
  // 前面。窓は輪郭の斜めの面に重ねる。
  const f=(y)=>{const t=(y-1.18)/(top-.05-1.18);return n+.06+t*.3-.008},g=y=>lean(0,y)+.09
  face([[f(1.27),1.27,-x1+g(1.27)],[f(1.27),1.27,-x0-g(1.27)],[f(top-.11),top-.11,-x0-g(top-.11)],[f(top-.11),top-.11,-x1+g(top-.11)]],screen,finish)
  rod([f(1.26)-.012,1.26,-x1+.3],[f(1.42)-.012,1.42,-W/2-.05],.007,trim,K.rubber,4);rod([f(1.26)-.012,1.26,-W/2+.1],[f(1.42)-.012,1.42,-x0-.42],.007,trim,K.rubber,4)
  box(n-.012,n+.02,.94,1.05,-x1+.28,-x0-.28,trim,K.rubber)
  for(const c of [-x1+.13,-x0-.13]){box(n-.016,n+.06,.72,.9,c-.13,c+.13,lamp,K.glass);box(n-.018,n+.05,.62,.69,c-.1,c+.1,0xd98a2f,K.glass)}
  box(n-.05,n+.12,.36,.58,-x1-.01,-x0+.01,o.bumper??k);box(-.1,.02,.52,1.5,-x1+.12,-x0-.12,trim,K.rubber)
  // 奥まった円盤が車体の黒い弧に隠れないよう、輪の面を弧より前へ出す（写真の軸の位置も荷箱の面とほぼ同じ）。
  for(const d of [1,-1]){const c=d>0?-x0+.005:-x1-.005;arch(o.front,c,d);wheel(o.front,c+d*.06,d,.33,undefined,d>0?tyres:tyres&&{...tyres,slots:[]})}
 }
 // 車台、後輪、泥よけ。
 function chassis(o,r=.33,{inset=.06,...tyres}={}){
  const W=o.width;box(-.1,o.tail-.06,.44,.6,-W*.72,-W*.28,0x1b1c1e,K.rubber);for(const d of [1,-1]){const c=d>0?-inset:-W+inset;wheel(o.rear,c,d,r,0x85868a,tyres);box(o.rear+.42,o.rear+.44,.2,.6,Math.min(c-d*.24,c),Math.max(c-d*.24,c),0x141516,K.rubber)}
  rod([o.rear,r,-W+.2],[o.rear,r,-.2],.06,0x26272a,K.rubber,6);box(.35,.95,.3,.56,-W+.16,-W+.55,0x2b2c2f,K.rubber);box(o.tail-.1,o.tail-.02,.34,.44,-W+.12,-.12,0x2a2b2d,K.rubber)
  for(const c of [-.24,-W+.24]){box(o.tail-.03,o.tail,.47,.58,c-.14,c+.14,0x9a2222,K.glass)}
  blob(o.nose+.12,o.tail-.05,-W+.12,-.12,.36,.6);skyline(o.nose,o.tail,-W,0,o.lite??.8)
 }
 // 販売口のある荷箱。hole は [a0,a1,y0,y1]。inner は内側の色。
 function shell(o,k,s,hole,{base=.6,inner=0xcfd0cd,post=silver,rear=0,wall=k,deep=[.74,.7,.74]}={}){
  const W=o.width,L=o.tail,H=o.roof,[a0,a1,y0,y1]=hole,t=.045
  face([[0,H,0],[L,H,0],[L,H,-W],[0,H,-W]],k,K.paint);box(0,L,base-.03,base+.12,-W,0,0x2c2d2f,K.rubber)
  // 客側の壁を、口の上下左右に分ける。
  for(const [p,r,b,u] of [[0,L,y1,H],[0,L,base,y0],[0,a0,y0,y1],[a1,L,y0,y1]])if(r-p>.001&&u-b>.001)face([[p,b,0],[r,b,0],[r,u,0],[p,u,0]],wall,s)
  face([[0,base,-W],[0,base,0],[0,H,0],[0,H,-W]],k,K.paint);face([[L,base,-W],[0,base,-W],[0,H,-W],[L,H,-W]],wall,s)
  // 口の小口。
  face([[a0,y0,0],[a0,y0,-t],[a0,y1,-t],[a0,y1,0]],post,K.metal);face([[a1,y0,-t],[a1,y0,0],[a1,y1,0],[a1,y1,-t]],post,K.metal);face([[a0,y0,0],[a1,y0,0],[a1,y0,-t],[a0,y0,-t]],post,K.metal);face([[a0,y1,-t],[a1,y1,-t],[a1,y1,0],[a0,y1,0]],post,K.metal)
  // 内側。口から離れるほど暗くする。
  const f=base+.13,h=H-.07,n=.34,d=.74,i=inner
  // 奥の壁は中ほどが明るく、両端と左右の壁は陰に沈む（IMG_5223 の窓の中の明暗）。
  const z=-W+t,x=[t,a0+.35,a1-.35,L-t],e=[deep[0],deep[1],deep[1],deep[2]];for(let j=0;j<3;j++)face([[x[j],f,z,e[j]+.06],[x[j+1],f,z,e[j+1]+.06],[x[j+1],h,z,e[j+1]],[x[j],h,z,e[j]]],i,K.plain)
  face([[t,f,-t,.97],[t,f,z,.94],[t,h,z,.92],[t,h,-t,.95]],0x5b5d5e,K.plain)
  face([[t,h,-W+t,.7],[L-t,h,-W+t,.7],[L-t,h,-t,.52],[t,h,-t,.52]],i,K.plain);face([[t,f,-t,.8],[L-t,f,-t,.8],[L-t,f,-W+t,.86],[t,f,-W+t,.86]],0x77777a,K.plain)
  for(const [p,r,b,u] of [[t,L-t,y1,h],[t,L-t,f,y0],[t,a0,y0,y1],[a1,L-t,y0,y1]])if(r-p>.001&&u-b>.001)face([[r,b,-t,n],[p,b,-t,n],[p,u,-t,n],[r,u,-t,n]],i,K.plain)
  // 後ろ。客側の半分は戸を開いた口、園路側の半分は閉じた戸。
  if(rear){const m=-W*.5;face([[L,base,m],[L,base,-W],[L,H,-W],[L,H,m]],k,K.paint);face([[L-t,f,-W+t,.7],[L-t,f,m,.6],[L-t,h,m,.5],[L-t,h,-W+t,.6]],i,K.plain);face([[L,base,m],[L-t,base,m],[L-t,H,m],[L,H,m]].reverse(),k,K.paint);face([[L,H-.06,0],[L,H-.06,m],[L,H,m],[L,H,0]],k,K.paint);face([[L,base,0],[L,base,m],[L,f,m],[L,f,0]],k,K.paint)}
  else{face([[L,base,0],[L,base,-W],[L,H,-W],[L,H,0]],k,K.paint);face([[L-t,f,-W+t,.7],[L-t,f,-t,.6],[L-t,h,-t,.5],[L-t,h,-W+t,.6]],i,K.plain)}
 }
 // 園路側の側面。読む人の左は a の大きい側。
 const farSide=(a0,a1,y0,y1,c,r,s)=>stamp([[a1,y0,c],[a0,y0,c],[a0,y1,c],[a1,y1,c]],r,s)
 const tube=(a0,a1,y,c)=>{box(a0,a1,y,y+.045,c-.05,c+.05,0xdadcdc,K.plain);box(a0+.03,a1-.03,y-.03,y,c-.018,c+.018,0xfdfbf4,K.lamp)}
 const sheet=(a0,a1,y0,y1,c,r)=>board(a0,a1,y0,y1,c,r,K.print)
 const curtain=(a0,a1,y0,y1,c,r,back,o)=>q.banner([[a0,y0,c],[a1,y0,c],[a1,y1,c],[a0,y1,c]],r,K.banner,back,o)
 return {print,wheel,cab,chassis,shell,farSide,tube,sheet,curtain}
}
// 引かれてできる皺。[始点 x, y, 終点 x, y, 幅, 高さ]。始点は留めた角、寸法は幕の幅 w と高さ h に対する m。
const crease=(w,h,list)=>(x,y)=>{let e=0;for(const [a,b,c,d,r,m] of list){const X=(c-a)*w,Y=(d-b)*h,l=X*X+Y*Y,t=((x-a)*w*X+(y-b)*h*Y)/l,k=Math.max(0,Math.min(1,t)),g=Math.hypot((x-a)*w-X*k,(y-b)*h-Y*k);e+=m*Math.exp(-g*g/r/r)*(1-k*k)}return e}
// 写真に残る金具だけ。暗い内縁と巻き返しを分け、傾いた布の面まで差し込む。
function eyelet(q,at,x,y,r){
 const p=at(x,y)
 q.spin(p,[0,0,1],[[-.006,r],[.003,r],[.005,r*.81],[.005,r*.52],[.001,r*.46,0x404145,q.K.metal]],silver,q.K.metal,12)
 return p
}
const droop=v=>(x,y)=>v*4*x*(1-x)*y*y
const wave=(amp,k=1.7,p=0)=>(x,y)=>amp*Math.sin(x*6.3*k+p)*Math.sin(Math.PI*Math.min(1,(1-y)*1.4))
export function kukuruCar(q,g){
 const {K,box,face,rod,pipe,beam,stamp,board,spin,shade,blob}=q,p=g.print,o={...cars.kukuru,lite:.13,front:-.5,rear:1.84,cab:1.9,bumper:0x232426}
 q.onCar('kukuru',()=>{
  const W=o.width
  g.cab(o,black,{tyres:{nuts:5,turn:22,slots:[[195,219],[257,288]]}});g.chassis(o);g.shell(o,black,K.rib,[.22,2.89,1.55,2.52],{base:.62,inner:0xc6bfb2,rear:1,wall:0x44464a,deep:[.9,.36,.9]})
  // 屋根の縁と、販売口の上の筒形の収納。
  box(-.02,3.12,2.62,2.7,-W-.02,.02,0x232527,K.paint);box(.02,3.08,2.53,2.68,0,.07,0x202224,K.paint)
  g.farSide(.02,3.08,.66,2.6,-W-.006,p.kSide,K.wrap);for(const a of [.02,3.08])rod([a,.62,-W-.01],[a,2.62,-W-.01],.016,0x3a3c3e,K.metal,5)
  stamp([[3.108,.68,-W*.5-.02],[3.108,.68,-W+.03],[3.108,2.55,-W+.03],[3.108,2.55,-W*.5-.02]],p.kBack,K.print)
  // 販売口の下の板、実演の帯、跳ね下げの板。
  // 絵と料金の枠と、実演の帯の銀枠は、四隅の画素から（IMG_5223）。板の継ぎ目は、写真で確かめられないので作らない。
  board(.287,2.8,.925,1.55,.008,p.kPanel);box(.24,2.87,1.55,1.79,-.002,.004,0x17191a);board(.42,2.78,1.557,1.757,.01,p.kMeister);
  for(const [a,b,y,t] of [[.28,2.806,.922,1.553],[.416,2.784,1.557,1.759]])for(const [e,f] of [[[a,y],[b,y]],[[a,t],[b,t]],[[a,y],[a,t]],[[b,y],[b,t]]])beam([...e,.014],[...f,.014],.012,.012,0xc9cbcb,K.metal)
  box(.22,2.89,1.79,1.81,-.05,.02,silver,K.metal)
  box(.22,2.92,.23,.866,-.012,.012,0x17181a);board(.225,2.915,.235,.862,.0145,p.kFlap)
  for(const [a,b,c,d] of [[.215,.92,.215,2.5],[2.895,.92,2.895,2.5]])beam([a,b,.014],[c,d,.014],.02,.03,0xd9dbdb,K.metal)
  // 白い受け棚と腕。
  for(const [a,b] of [[.36,1.6],[1.63,2.72]]){box(a,b,1.535,1.55,.01,.2,0xe6e7e6,K.plain);for(const s of [a+.12,b-.14]){box(s-.014,s+.014,1.33,1.535,.008,.024,0xe0e1e0);rod([s,1.36,.02],[s,1.53,.17],.008,0xe0e1e0,K.paint,4)}}
  for(const [a,b,c,d,r] of [[.7,1.12,.98,1.27,p.back],[1.32,1.54,1,1.3,p.kPoster],[1.81,2.21,1,1.29,p.kMenu],[2.28,2.7,.985,1.275,p.reuse]])g.sheet(a,b,c,d,.03,r)
  // 開いた庇は、客の側へ下がる。出は、地面の影の線と先の縁の画素が0.79mでそろう。先の縁は中ほどが少し下がる。支えの棒は庇の7割ほどの所へ届く（棒の画素と影の線から）。
  q.banner([[.25,2.03,.785],[2.85,2.03,.785],[2.89,2.48,.05],[.2,2.48,.05]],p.kVisor,K.banner,0x34373a,{nx:12,ny:4,drop:(x,y)=>.056*x*(1-x)*(1-y),sag:crease(2.72,.875,[[0,1,.13,.1,.05,.005],[.34,1,.46,.05,.05,.004],[1,1,.86,.1,.05,.005],[.68,1,.6,.1,.05,.004]])})
  pipe([[.24,2.03,.79],[1.55,2.014,.79],[2.86,2.03,.79]],.02,0xeff0ef,K.paint,8);if(!q.mobile)for(const a of [.728,2.108,2.382,2.656]){const y=2.03-.016*(1-Math.abs(a-1.55)/1.31);rod([a-.01,y,.79],[a+.01,y,.79],.0225,0x1b1c1e,K.rubber,8,.0225,true)}rod([.305,2.14,.575],[.305,.72,.044],.014,0x6d7072,K.metal,6);rod([2.9,2.14,.575],[2.71,.72,.044],.014,0x6d7072,K.metal,6)
  // 車内。焼き台、飲み物の機械、棚。
  shade(.45,()=>{
   box(.3,1.92,1.5,1.83,-.62,-.1,0x8d8f90,K.metal);for(const a of [.34,1.13])box(a,a+.76,1.83,1.845,-.58,-.14,0x2b2826,K.rubber)
   if(!q.mobile)for(let i=0;i<9;i++)for(let j=0;j<5;j++)spin([1.2+i*.08,1.842,-.52+j*.085],[0,1,0],[[0,.03],[.02,.026],[.032,0]],i%3?0xc58a42:0xd9a558,K.plain,6)
   box(1.98,2.4,1.5,1.62,-.6,-.12,0x9fa1a2,K.metal);box(2.02,2.36,1.62,2,-.5,-.24,0x232426,K.paint);for(let i=0;i<3;i++)box(2.05+i*.1,2.11+i*.1,1.66,1.78,-.24,-.18,0x0f0f10,K.rubber)
   for(let i=0;i<4;i++)spin([2.47+i*.085,1.62,-.3],[0,1,0],[[0,.036],[.18,.036],[.23,.013],[.26,.013]],[0xbfd9de,0xd6e3e4,0xe2c9a0,0xbfd9de][i],K.glass,7);box(2.42,2.84,1.5,1.62,-.52,-.12,0xa9abac,K.metal)
   box(.75,1.95,2.18,2.2,-W+.06,-W+.34,0xb8babb,K.metal);for(let i=0;i<4;i++)box(.82+i*.27,1.02+i*.27,2.2,2.32+.03*(i%2),-W+.1,-W+.3,[0xe6e4de,0x6f8fae,0xd9d6cf,0xc9a86a][i],K.plain)
   box(.72,.76,.95,2.35,-W+.05,-W+.07,0x8c8e8e,K.metal);box(1.98,2.02,.95,2.35,-W+.05,-W+.07,0x8c8e8e,K.metal);box(2.1,2.3,1.95,2.12,-W+.05,-W+.12,0xdedfdd,K.plain)
   g.tube(.5,1.3,2.47,-.62);g.tube(1.85,2.65,2.47,-.62)
  })
  // 開いた後ろ戸と、左右の幕。
  box(3.12,3.99,.72,2.54,-.045,-.005,black,K.paint);for(const y of [.95,1.6,2.3])box(3.06,3.17,y,y+.05,-.02,.02,0x3b3d3f,K.metal);rod([3.14,2.46,.03],[3.97,2.46,.03],.012,silver);rod([3.14,.8,.03],[3.97,.8,.03],.012,silver)
  g.curtain(3.24,3.92,.84,2.4,.035,p.kCurtain2,0x262424,{sag:wave(.012)})
  // 園路の側から見える裏面にも同じ幕がある（協会VR Kaze-67 の後ろ向き）。
  q.banner([[3.92,.84,-.062],[3.24,.84,-.062],[3.24,2.4,-.062],[3.92,2.4,-.062]],p.kCurtain2,K.banner,undefined,{nx:2,ny:3,sag:wave(.008)})
  rod([-1.4,2.453,.1],[.02,2.413,.1],.013,silver)
  // IMG_5223。角の高さを左右で変え、中央の上端は画素 (96,165) 付近まで下げる。
  const left=q.banner([[-1.087,.411,.1],[-.121,.421,.1],[-.181,2.41,.1],[-1.079,2.442,.1]],p.kCurtain,K.banner,0x262424,{
   nx:14,ny:15,ridges:[[.034,.986,.208,.847,.022],[.969,.984,.642,.887,.024]],drop:droop(.098),sag:crease(.94,2,[[.034,.986,.16,.6,.035,.009],[.034,.986,.208,.847,.028,.008],[.969,.984,.642,.887,.03,.011],[1,0,.6,.14,.03,.009],[1,.04,.72,.22,.028,.007]])})
  for(const [u,v] of [[.034,.99],[.969,.99],[.024,.015],[.974,.014]]){
   const [a,y,c]=eyelet(q,left,u,v,.019)
   if(v>.5)rod([a,y,c+.006],[a,2.453-.04*(a+1.4)/1.42+.009,.1],.004,0x17181a,K.rubber,5)
  }
  // 後ろ戸の陰に、蓋の付いた灰色の箱。
  box(3.18,3.58,.02,.56,-.46,.02,0xcfd2d4,K.plain);box(3.14,3.64,.56,.61,-.5,.05,0x9aa4ac,K.plain);box(3.3,3.42,.51,.55,.02,.035,0xc3c6c8,K.plain)
  // 会計台。客に向く面と上の物。
  const t=till;box(t.a0,t.a1,.015,t.h,t.c0,t.c1,0x262527,K.vinyl);board(t.a0+.006,t.a1-.006,.03,t.h-.03,t.c1+.004,p.kTill,K.banner);box(t.a0-.008,t.a1+.008,t.h,t.h+.014,t.c0-.008,t.c1+.008,0x3a3b3e,K.vinyl)
  g.sheet(2.02,2.21,.455,.705,t.c1+.012,p.kPoster)
  box(1.95,2.17,t.h+.014,t.h+.12,.26,.46,0xb9bcbe,K.metal);box(2.33,2.6,t.h+.014,t.h+.2,.24,.44,0x1b1c1e,K.rubber);face([[2.55,t.h+.09,.54],[2.71,t.h+.09,.54],[2.71,t.h+.2,.48],[2.55,t.h+.2,.48]],0x2e3a4a,K.glass);box(2.62,2.64,t.h+.014,t.h+.12,.46,.48,0xe1e2e2,K.plain);box(2.56,2.71,t.h+.014,t.h+.03,.445,.56,0xe1e2e2,K.plain)
  blob(t.a0,t.a1,t.c0,t.c1,.12,.5)
 })
 q.onCar('kukuru',()=>q.eaves(.3,2.8,.1,.8,.2))
 q.emit('くくるの車')
}
export function lapoppoCar(q,g){
 const {K,box,face,rod,pipe,beam,stamp,board,spin,extrude,shade,blob}=q,p=g.print,o=cars.lapoppo,W=o.width,L=o.tail,H=o.roof,k=white
 q.onCar('lapoppo',()=>{
  // 運転席と荷室が一続きの車体。前の硝子と短い鼻先。
  const lean=(a,y)=>y<1.5?0:(y-1.5)*.05+(y>2.4?.05:0),poly=[[-1.04,.34],[1.24,.27],[1.24,H],[.12,H],[-.01,H-.05],[-.38,1.45],[-.9,.98],[-1,.86],[-1.04,.55]]
  extrude(poly,-W,0,k,K.paint,{lean})
  const s=y=>-lean(0,y)+.007,f=y=>-.38+(y-1.45)*.38-.01
  face([[f(1.5),1.5,-W+.16],[f(1.5),1.5,-.16],[f(2.34),2.34,-.22],[f(2.34),2.34,-W+.22]],0x59666a,K.glass);for(const c of [-W+.45,-W/2+.15])rod([f(1.5)-.015,1.5,c],[f(1.6)-.015,1.6,c+.55],.008,dark,K.rubber,4)
  for(const d of [1,-1]){
   const c=y=>d>0?s(y):-W-s(y),w=[[-.33,1.43],[-.02,1.5],[-.02,2.16],[-.1,2.16]],e=w.map(([a,y])=>[a,y,c(y)]);face(d>0?e:[...e].reverse(),0x59666a,K.glass,d>0?w:[...w].reverse())
   const m=c(1.7)+d*.17;pipe([[-.42,1.3,c(1.3)],[-.52,1.45,m],[-.52,1.75,m]],.012,dark,K.rubber,5);box(-.56,-.49,1.5,1.86,m-.08,m+.08,dark,K.rubber)
   box(-1.052,-.9,.76,.86,Math.min(c(.8),c(.8)-d*.22),Math.max(c(.8),c(.8)-d*.22),0xd9822c,K.glass);box(-1.056,-.94,.57,.74,Math.min(c(.6)-d*.03,c(.6)-d*.42),Math.max(c(.6)-d*.03,c(.6)-d*.42),0xc3cacc,K.glass)
   const x=c(.4);for(const a of [0,2.59]){const r=.44,arch=[];for(let i=0;i<=8;i++){const t=Math.PI*i/8;arch.push([a+r*Math.cos(t),.33+(r-.02)*Math.sin(t),x+d*.002])}for(let i=1;i<8;i++)face(d>0?[arch[0],arch[i],arch[i+1]]:[arch[0],arch[i+1],arch[i]],0x141517,K.rubber,[[0,0],[1,0],[1,1]]);g.wheel(a,x+d*.056,d,.33,a?0x9a9c9c:0xc6c7c7,a?{}:{nuts:5,turn:116.5,hub:.04,slots:d>0?[[136,164],[289,315],[355,380]]:[]})}
  }
  box(-1.09,-.92,.3,.5,-W+.02,-.02,0xe2e3e2);box(-.98,3.9,.22,.34,-W+.25,-.25,0x1b1c1e,K.rubber);blob(-.95,L-.05,-W+.1,-.1,.34,.6);q.skyline(o.nose,L,-W,0,.8)
  // 荷室。口の左右と上下を白い壁で囲む。
  const a0=1.25,a1=3.87,y0=1.61,y1=2.35,b=.27,t=.05,wall=(p,r,u,v,c=0)=>face([[p,u,c],[r,u,c],[r,v,c-(v>1.5?lean(0,v):0)],[p,v,c-(v>1.5?lean(0,v):0)]],k,K.paint)
  wall(1.24,L,b,1.5);face([[1.24,1.5,0],[L,1.5,0],[L,y0,-.006],[1.24,y0,-.006]],k,K.paint);face([[a1,y0,-.006],[L,y0,-.006],[L,y1,-.042],[a1,y1,-.042]],k,K.paint)
  face([[1.24,y1,-.042],[L,y1,-.042],[L,H-.05,-.05],[1.24,H-.05,-.05]],k,K.paint);face([[1.24,H-.05,-.05],[L,H-.05,-.05],[L,H,-.15],[1.24,H,-.15]],k,K.paint);face([[1.24,H,-.15],[L,H,-.15],[L,H,-W+.15],[1.24,H,-W+.15]],k,K.paint);face([[1.24,H,-W+.15],[L,H,-W+.15],[L,H-.05,-W+.05],[1.24,H-.05,-W+.05]],k,K.paint)
  face([[L,b,-W],[1.24,b,-W],[1.24,1.5,-W],[L,1.5,-W]],k,K.paint);face([[L,1.5,-W],[1.24,1.5,-W],[1.24,H-.05,-W+.05],[L,H-.05,-W+.05]],k,K.paint);face([[1.24,b,-W],[L,b,-W],[L,b,0],[1.24,b,0]],0x3a3b3d,K.rubber)
  // 後ろは観音開きの口。戸は左右とも側面の並びまで開いている。
  const n=.5;for(const [p,r,u,v] of [[-W+.05,-.05,2.32,H],[-W,0,b,.62]])face([[L,u,r],[L,u,p],[L,v,p],[L,v,r]],k,K.paint);for(const c of [-W,-.06])face([[L,.62,c+.06],[L,.62,c],[L,2.32,c+(c<-1?.045:0)],[L,2.32,c+(c<-1?.06:.02)]],k,K.paint)
  const i=0xaeb2b1;face([[1.26,.6,-W+t,.72],[L-.02,.6,-W+t,.66],[L-.02,H-.08,-W+.1,.58],[1.26,H-.08,-W+.1,.62]],i,K.plain);face([[1.26,.6,-t,.7],[1.26,.6,-W+t,.76],[1.26,H-.08,-W+t,.7],[1.26,H-.08,-t,.56]],0x4a4c4e,K.plain);face([[1.26,H-.08,-W+t,.66],[L-.02,H-.08,-W+t,.6],[L-.02,H-.08,-t,.5],[1.26,H-.08,-t,.52]],i,K.plain);face([[1.26,.62,-t,.8],[L,.62,-t,.7],[L,.62,-W+t,.76],[1.26,.62,-W+t,.84]],0x707275,K.plain);face([[L-.02,.6,-t,.7],[1.26,.6,-t,.7],[1.26,y0,-t,n],[L-.02,y0,-t,n]],i,K.plain)
  for(const [a,c,d,e] of [[a0,y0,a1,y0],[a0,y1,a1,y1],[a0,y0,a0,y1],[a1,y0,a1,y1]])beam([a,c,-.02],[d,e,-.02],.05,.03,0xd2d4d4,K.metal)
  shade(.5,()=>{
   box(1.3,1.7,1.62,2.3,-.75,-.3,0x26282b,K.paint);box(1.32,1.72,1.4,1.72,-.62,-.14,0xb8bbbc,K.metal);box(1.78,2.14,1.6,2.06,-.7,-.38,0x2347a6,K.paint);box(1.8,2.12,1.62,1.7,-.38,-.36,0xe9eaea,K.plain)
   box(2.25,3,1.75,2.15,-W+.07,-W+.12,0x8f9394,K.metal);spin([3.16,1.92,-W+.1],[0,0,1],[[0,.17],[.06,.17],[.06,.13]],0xb7babb,K.metal,12);for(let j=0;j<4;j++){const v=j*Math.PI/2+.4;face([[3.16,1.92,-W+.17],[3.16+.13*Math.cos(v),1.92+.13*Math.sin(v),-W+.15],[3.16+.13*Math.cos(v+.8),1.92+.13*Math.sin(v+.8),-W+.18]],0x5c6062,K.metal,[[0,0],[1,0],[1,1]])}
   box(2.2,3.84,1.45,1.62,-.68,-.08,0xb7babb,K.metal);box(2.5,2.86,1.62,1.74,-.5,-.18,0xc7caca,K.metal);box(3.05,3.5,1.62,1.65,-.5,-.14,0x55585a,K.metal);for(const [a,c] of [[3.35,-1.1],[3.8,-1.1],[3.35,-1.6],[3.8,-1.6]])rod([a,.7,c],[a,2.05,c],.012,0x9b9ea0,K.metal,5);for(const y of [1.3,1.75,2.04])box(3.33,3.82,y,y+.02,-1.62,-1.08,0x9b9ea0,K.metal);box(3.38,3.78,2.06,2.28,-1.55,-1.15,0xd2dadd,K.plain)
   box(3.58,3.7,1.62,1.75,-.42,-.3,0xa8322d,K.plain);box(3.72,3.83,1.62,1.73,-.42,-.3,0x6fa6a0,K.plain);g.tube(1.7,2.4,2.31,-1);g.tube(2.95,3.65,2.31,-1)
  })
  // 庇は外側がわずかに低い。左右の黒い支えと、口の下の受け棚。
  face([[1.2,2.265,.75],[4,2.265,.75],[4,2.42,.01],[1.2,2.42,.01]],k,K.paint);face([[4,2.25,.75],[1.2,2.25,.75],[1.2,2.4,.01],[4,2.4,.01]],0xdcdedd,K.plain);beam([1.2,2.255,.757],[4,2.255,.757],.02,.05,0xced1d1,K.metal);for(const a of [1.2,4])beam([a,2.405,.01],[a,2.257,.75],.02,.03,0xced1d1,K.metal)
  rod([1.27,1.72,.0],[1.27,2.32,.36],.014,0x17181a,K.rubber,6);rod([3.86,1.72,.0],[3.86,2.32,.36],.014,0x17181a,K.rubber,6)
  box(1.95,3.95,1.56,1.583,-.01,.3,0xc4c7c8,K.metal);
  // 屋根の荷台。4組の黒い留め具と銀の枠。
  const y=2.69;for(const c of [-.12,-W+.12]){beam([.13,y,c],[3.85,y,c],.03,.035,0xb9bcbd,K.metal);beam([.13,y+.045,c],[3.85,y+.045,c],.03,.02,0xb9bcbd,K.metal)}for(const a of [.13,1.05,2,2.95,3.85])beam([a,y,-W+.12],[a,y,-.12],.03,.03,0xb9bcbd,K.metal)
  for(const a of [.73,1.77,2.6,3.46]){beam([a,y-.05,-W+.05],[a,y-.05,-.05],.035,.03,0x1c1d1f,K.rubber);for(const c of [-.09,-W+.09])extrude([[a-.075,H-.03],[a+.075,H-.03],[a+.03,H+.1],[a+.025,y+.02],[a-.025,y+.02],[a-.03,H+.1]],c-.05,c+.05,0x1c1d1f,K.rubber)}
  // 幕と献立。
  // IMG_5233。下端が前輪を覆う位置にし、上の二隅から引かれた皺を付ける。
  const left=q.banner([[.015,.444,.095],[1.172,.398,.095],[1.185,2.447,.095],[.04,2.465,.095]],p.lCurtain,K.banner,0xd9d9d7,{
   nx:14,ny:11,ridges:[[.028,.99,.33,.8,.021],[.972,.98,.71,.82,.021]],sag:crease(1.15,2,[[.02,.99,.33,.8,.035,.01],[.02,.99,.12,.69,.029,.008],[.98,.98,.71,.82,.042,.013],[.98,.98,.8,.72,.035,.008]])})
  for(const [u,v] of [[.02,.989],[.98,.983],[.021,.011],[.98,.011]])eyelet(q,left,u,v,.015)
  board(1.3,3.94,.63,1.54,.012,p.lMenu,K.banner)
  // 開いた後ろ戸。客側は幕、園路側は長い幕で隠れる。
  box(3.98,4.96,.6,2.4,-.05,-.01,k);face([[4.1,1.55,-.052],[4.1,2.25,-.052],[4.85,2.25,-.052],[4.85,1.55,-.052]],0x6d8079,K.glass);g.curtain(4,4.85,.8,2.44,.02,p.lBanner,0xd9d9d7,{sag:wave(.012)})
  box(3.98,5,.58,2.4,-W+.01,-W+.05,k);face([[4.86,1.55,-W+.053],[4.1,1.55,-W+.053],[4.1,2.25,-W+.053],[4.86,2.25,-W+.053]].reverse(),0x6d8079,K.glass)
  q.banner([[4.82,.86,-W-.012],[.4,.86,-W-.012],[.4,2.36,-W-.012],[4.82,2.36,-W-.012]],p.lSide,K.banner,undefined,{nx:8,ny:4,sag:wave(.008,2.4)})
  // 前の折り畳み卓と赤い布。左の手前と右の下に、斜めへ引かれた皺（IMG_5233）。
  const lapped=crease(stall.a1-stall.a0,.7,[[0,1,.24,.05,.05,.02],[.05,1,.4,.2,.04,.012],[1,0,.72,.55,.05,.018],[.96,0,.6,.35,.04,.01]])
  const d=stall;q.timber(d.a0,d.a1,d.h-.03,d.h,d.c0,d.c1,0x9a5a33);for(const a of [d.a0+.08,d.a1-.08])for(const c of [d.c0+.06,d.c1-.06])rod([a,0,c],[a,d.h-.03,c],.013,0x1b1c1e,K.rubber,5)
  q.banner([[d.a0+.06,.06,d.cloth[1]],[d.a1+.2,.06,d.cloth[1]],[d.a1,d.h-.005,d.c1+.006],[d.a0,d.h-.005,d.c1+.006]],p.lCloth,K.banner,0x7f1b27,{nx:12,ny:6,sag:(x,y)=>.012*Math.sin(x*9)*(1-y)+lapped(x,y)})
  for(const [a,r] of [[1.32,p.reuse],[1.72,p.back]])stamp([[a,d.h+.003,.62],[a+.38,d.h+.003,.62],[a+.38,d.h+.003,.35],[a,d.h+.003,.35]],r,K.print)
  for(const a of [2.5,2.76]){box(a,a+.24,d.h,d.h+.07,.2,.38,0xa9acad,K.metal);shade(.3,()=>box(a+.015,a+.225,d.h+.07,d.h+.075,.215,.365,0xd9cba8,K.plain))}
  const e=stand;box(e.a0,e.a1,.01,e.h,e.c0,e.c1,0x9b1f2e,K.cloth);board(e.a0+.004,e.a1-.004,.03,e.h-.02,e.c1+.004,p.lStand,K.banner);box(e.a0-.015,e.a1+.015,e.h,e.h+.02,e.c0-.015,e.c1+.015,0xdfe0de,K.plain)
  blob(d.a0,d.a1,d.c0,d.cloth[1],.14,.45);blob(e.a0,e.a1,e.c0,e.c1,.12,.5)
 })
 q.onCar('lapoppo',()=>q.eaves(1.35,3.85,.1,.7,.1))
 q.emit('らぽっぽファームの車')
}
export function krungtepCar(q,g){
 const {K,box,face,rod,pipe,beam,stamp,board,spin,shade,blob}=q,p=g.print,o={...cars.krungtep,front:-.73,rear:1.91,cab:1.87,bumper:0x3c3d3f},W=o.width,L=o.tail,H=o.roof
 q.onCar('krungtep',()=>{
  g.cab(o,white,{glass:0x39444a});g.chassis(o,.26,{inset:.02,ring:.17,deep:true});g.shell(o,0xdcdedf,K.paint,[.18,2.34,1.52,2.46],{base:.61,inner:0xb3ab9e,rear:0,deep:[.93,.76,.93]})
  // 荷箱の四隅と上下の縁。
  for(const a of [.045,L-.045])for(const c of [-.02,-W+.02])rod([a,.6,c],[a,H,c],.05,0xc9cccd,K.metal,8);for(const c of [.004,-W-.004])for(const y of [.64,H-.04])beam([.04,y,c],[L-.04,y,c],.03,.07,0xc9cccd,K.metal);for(const a of [0,L])for(const y of [.64,H-.04])beam([a,y,-W+.04],[a,y,-.04],.03,.07,0xc9cccd,K.metal)
  g.farSide(.12,2.96,.75,2.6,-W-.012,p.cSide,K.print)
  // 上へ開いた庇。先と付け根の高さ、出、右端は、IMG_8971・北飲85・風追加05の3枚の線がそろう値。裏に細い支えと電球2つ。
  face([[.16,2.465,1.02],[2.36,2.465,1.02],[2.36,2.505,0],[.16,2.505,0]],0xb9bcbd,K.metal);face([[2.36,2.435,1.02],[.16,2.435,1.02],[.16,2.475,0],[2.36,2.475,0]],0xd8d9d6,K.plain);for(const [a,b] of [[[.15,2.45,1.02],[2.37,2.45,1.02]],[[.15,2.49,0],[.15,2.45,1.02]],[[2.37,2.49,0],[2.37,2.45,1.02]]])beam(a,b,.03,.045,0x3a3c3e,K.paint);rod([.4,2.41,.166],[1.75,2.41,.166],.012,0x7c7c7a,K.plain,5);for(const a of [.3,2.28])rod([a,2.3,.0],[a,2.46,.55],.013,0x232426,K.rubber,5)
  const bulb=(a,y,c)=>{rod([a,2.41,c],[a,y+.032,c],.016,0x1c1d1e,K.rubber,6);spin([a,y-.032,c],[0,1,0],[[0,0],[.01,.017],[.032,.025],[.052,.018],[.064,.013]],0xfff0cf,K.lamp,9)}
  // 右は3枚の線が1cm以内で交わる点。左は風追加05の線の上で、奥行きを右と同じ棒とした推定。
  bulb(1.557,2.27,.166);bulb(.89,2.258,.166)
  // 口の下の受け棚と、そこに並ぶ表示。
  box(.13,2.56,1.215,1.235,0,.27,0xc7caca,K.metal);for(const a of [.3,1.3,2.4])face([[a,1.215,.01],[a,1.06,.01],[a,1.215,.22]],0xb4b7b8,K.metal,[[0,0],[1,0],[1,1]])
  box(.18,2.34,1.505,1.53,-.03,.03,0x9ca0a3,K.metal)
  for(const [a,b,r] of [[.19,.46,p.cStop],[.47,.87,p.cGapao],[.88,1.28,p.cSet],[1.29,1.69,p.cPad],[1.93,2.33,p.cChang]])g.sheet(a,b,1.245,1.5,.02,r)
  board(.6,2.34,.755,.845,.008,p.cLower)
  // 棚の縁から下げた札。4月と7月の両方の写真に同じ紙が写る品を基本にし、レモンサワーとハイボールの紙は7月の位置。
  for(const [a,b,c,d,r] of [[.26,.71,.875,1.2,p.cAsahi],[.72,1.16,.88,1.21,p.cLemon],[1.17,1.61,.875,1.21,p.cHigh],[1.63,1.97,.75,1.19,p.cSilk],[1.985,2.4,.89,1.195,p.reuse]])q.banner([[a,c,.255],[b,c,.255],[b,d,.275],[a,d,.275]],r,K.print,0xe4e5e5,{nx:2,ny:2})
  // 右の外壁。
  board(2.4,3.0,.73,2.58,.008,p.cRight);g.sheet(2.47,2.89,1.43,1.72,.02,p.cSingha)
  shade(.45,()=>{
   box(.22,2.3,1.38,1.5,-.62,-.08,0x5c5f61,K.metal);box(.5,1.75,2.06,2.08,-W+.06,-W+.36,0x9a8a70,K.wood);for(let i=0;i<5;i++)spin([.62+i*.24,2.08,-W+.2],[0,1,0],[[0,.075],[.1,.085],[.16,.085],[.16,.07]],0xe9e8e3,K.plain,9)
   for(let i=0;i<7;i++){rod([.72+i*.07,1.6,-W+.06],[.72+i*.07,1.98,-W+.06],.004,0x8f9294,K.metal,4);rod([.72,1.6+i*.063,-W+.065],[1.14,1.6+i*.063,-W+.065],.004,0x8f9294,K.metal,4)}
   box(1.85,2.24,1.5,1.72,-.72,-.3,0x9ea6a4,K.paint);box(1.93,2.16,1.72,1.92,-.65,-.36,0xb9bfbd,K.paint);spin([1.28,1.5,-.36],[0,1,0],[[0,.15],[.22,.15],[.22,.135]],0x4a4d4f,K.metal,12);spin([.98,1.5,-.32],[0,1,0],[[0,.1],[.06,.13],[.07,.12]],0x2a2b2c,K.rubber,12);box(.24,.45,1.5,1.98,-.5,-.12,0x26292b,K.paint)
  })
  g.sheet(1.66,1.94,1.56,1.86,.0,p.cAsahi);g.sheet(1.95,2.32,1.57,1.86,.0,p.cMango);for(let i=0;i<9;i++)rod([1.65+i*.084,1.53,-.012],[1.65+i*.084,1.9,-.012],.003,0xe0e1e1,K.metal,4)
  // 運転台の側へ張った大幕と、柱、重し。
  rod([-1.74,.12,.1],[-1.79,2.72,.13],.021,0x5a5e62,K.paint,7);rod([.052,0,.105],[.055,2.92,.085],.019,0x686a6a,K.metal,7);rod([-1.75,2.665,.14],[.082,2.566,.13],.014,0xf0f1f2,K.vinyl,6);box(-1.72,-1.4,0,.13,-.02,.2,0x9b9b98,K.plain)
  // 四隅は IMG_8971 の画素から求めた位置。上辺は白い巻き縁、右上の角から左下へ引かれた皺、左下にゆるい波。中ほどの垂れは無い。
  const pull=crease(1.75,1.28,[[1,1,.74,.2,.045,.014],[1,1,.5,.68,.045,.012],[.983,.986,.55,.385,.047,.013]])
  const left=q.banner([[-1.637,1.333,.135],[.031,1.33,.13],[.083,2.558,.13],[-1.737,2.655,.14]],p.cCurtain,K.banner,0xcfd8de,{
   nx:16,ny:13,ridges:[[.973,.986,.55,.385,.021]],sag:(x,y)=>pull(x,y)*Math.min(1,(1-y)*15)+.014*Math.sin(x*15+y*4)*Math.max(0,1-x*2)*(1-y)})
  // IMG_8971 の下辺2点。北買01にも見える右下の結びだけを右の支えに掛ける。
  eyelet(q,left,.493,.01,.014)
  const [a,y,z]=eyelet(q,left,.97,.014,.014)
  rod([a,y,z+.005],[.052,y-.012,.105],.003,0xcacccd,K.cloth,4)
  g.sheet(-1.13,-.7,.94,1.25,.008,p.cChang);g.sheet(-.65,-.22,.97,1.28,.008,p.cSingha);g.sheet(-1.12,-.69,.63,.92,.008,p.cMango);g.sheet(-.64,-.22,.68,.96,.008,p.back)
  // 開いた後ろ戸。
  box(L+.02,L+.78,.67,2.57,-.04,0,0xdcdedf);board(L+.03,L+.77,.68,2.56,.005,p.cDoor);for(const y of [.95,2.2])box(L-.03,L+.07,y,y+.05,-.01,.02,0xa9acad,K.metal);rod([L+.6,1.1,.02],[L+.6,1.36,.02],.012,0xb3b6b7,K.metal,6)
 })
 q.onCar('krungtep',()=>q.eaves(.3,2.25,.1,.97,.1))
 q.emit('クンテープの車')
}
// 赤い車。車体の色と形、青い覆い、開いた販売口と木の台まで。掲示は文字を読めないので、紙の位置と地の色だけを置く。
export function redCar(q,g){
 const {K,box,face,rod,beam,shade}=q,o={...cars.red,lite:.3,front:-.68,rear:1.75,cab:1.79},W=o.width,L=o.tail,k=0xb8161c
 q.onCar('red',()=>{
  g.cab(o,k,{glass:0x2f5fa8,screen:0x3d72bb,finish:K.cloth});g.chassis(o,.31);g.shell(o,k,K.paint,[.12,2.7,1.22,2.28],{base:.6,inner:0x9d9f9c,rear:0})
  box(-.01,L+.01,2.34,2.41,-W-.01,.012,0xa91319);box(-.2,.0,1.96,2.2,-.62,-.16,k)
  face([[.1,2.24,.7],[2.74,2.24,.7],[2.74,2.35,.01],[.1,2.35,.01]],k,K.paint);face([[2.74,2.225,.7],[.1,2.225,.7],[.1,2.335,.01],[2.74,2.335,.01]],0xb9bbb9,K.plain);beam([.1,2.235,.7],[2.74,2.235,.7],.02,.04,0xd5d7d7,K.metal);for(const a of [.14,2.7])rod([a,1.35,.015],[a,2.24,.6],.013,0xc9cccd,K.metal,6)
  box(.12,2.7,1.2,1.225,0,.24,0xc3c6c7,K.metal);shade(.55,()=>{box(.3,2.5,1.05,1.24,-.6,-.12,0x9fa2a3,K.metal);box(.5,1.6,1.9,1.92,-W+.06,-W+.34,0xa9acad,K.metal);box(1.9,2.4,1.24,1.62,-.7,-.3,0x6d7072,K.metal)})
  rod([-1.13,2.53,.04],[-.24,2.53,.04],.012,0xc9cccd,K.metal,5);box(-1.11,-.28,.8,2.51,.02,.026,0xe3dcd8,K.cloth);box(.5,1.04,.47,1.17,.2,.205,0xe9e6e0,K.cloth);box(1.12,1.69,.47,1.17,.2,.205,0xdab24a,K.cloth)
  for(const [a,b] of [[.02,1.32],[1.36,2.66]]){q.timber(a,b,.02,.5,.04,.075,0xb58a55);q.timber(a,b,.5,.525,.04,.32,0xc39a63);for(const s of [a+.04,b-.08])q.timber(s,s+.04,0,.5,.26,.3,0xb58a55)}
  q.blob(0,2.7,.02,.32,.1,.4)
 })
 q.onCar('red',()=>q.eaves(.2,2.6,.1,.6,.15))
 q.emit('赤い車')
}
