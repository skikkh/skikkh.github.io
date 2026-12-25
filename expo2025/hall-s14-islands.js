// アイランドエリア25区画。物販と小展示の島。仕切りは館内図の共有辺、造作は来場者写真に合わせる。
import {island} from './hall-s14-plan.js'
const {PI,sin,cos,hypot,atan2}=Math
const DARK=0x5b5e66
const area2=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)
// 写真で造作を確かめた島。残りは仕切り・床・国名だけにする。
export const seen=['palestine','saotome','tajikistan','antigua','moldova','congo','bhutan','guinea','cuba','mali','laos','southsudan','honduras']
// 島の一辺を壁とみなす座標。x は壁に向かって右、島の内側が z の負側。
function side(k,id,i,fn){
  const p=island[id];let a=p[i],b=p[(i+1)%p.length]
  if(area2(p)>0)[a,b]=[b,a]
  k.place(a[0],a[1],atan2(b[1]-a[1],b[0]-a[0]),()=>fn(hypot(b[0]-a[0],b[1]-a[1])))
}
const floor=(k,id,col,style)=>k.flat(island[id],.022,col,style)
// 島どうしを分ける高さ2.35mの灰色の間仕切り。外周側の端は通路から控える。
const screens=[
  // 南東の島
  [[30.6,18.35],[30.6,8.35]],[[27.98,17.2],[27.98,11.92]],[[34.1,14.93],[30.6,14.93]],[[34.05,11.92],[26.4,11.92]],
  // 南西の島
  [[16.96,18.35],[16.96,8.35]],[[19.58,17.2],[19.58,11.92]],[[13.45,14.93],[16.96,14.93]],[[13.5,11.92],[21.15,11.92]],
  // 中央の島
  [[26.6,23.1],[26.02,20.45]],[[21.12,23.1],[21.62,20.45]],
  // 北東・北西の島
  [[30.99,45.0],[30.99,39.0]],[[35.4,42.03],[25.8,42.03]],[[16.48,45.0],[16.48,39.0]],[[21.65,42.03],[12.1,42.03]]
]
// 低い販売台。木か白の天板、奥に棚板を一段入れる。
function counter(k,x0,x1,z0,z1,h,col,style=0,top=col){
  k.box(x0,x1,.016,h-.035,z0,z1,col,style);k.box(x0-.015,x1+.015,h-.035,h,z0-.015,z1+.015,top,style);k.stop.box(x0,x1,z0,z1)
}
function grid(k,x0,x1,y,z,n,rows,seed,palette,kinds,s=1,pitch=.17){
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++)k.goods(x0+(i+.5)*(x1-x0)/n,y,z+j*pitch,seed+i*3+j*5,palette,kinds[(i+j*2)%kinds.length],s)
}
const isles={
  moldova(k){
    floor(k,'moldova',0xd6d0c4,k.S.resin)
    side(k,'moldova',0,len=>{
      // 白い曲面棚。左端の紙面、二連のアーチ、寝かせた瓶の列。
      const W=len-.55,x0=.35;k.box(x0,W,.016,2.36,-.09,-.03,0xf3f2ef);k.box(x0,W,2.02,2.36,-.72,-.09,0xf3f2ef);k.box(x0,x0+1.42,.016,2.02,-.72,-.09,0xf1ebe2);k.sign('moldWine',x0+.03,.32,-.728,1.36,1.62)
      const a=x0+1.55,w=(W-a)/2;for(let q=0;q<2;q++){
        const l=a+q*w,r=l+w-.12,m=(l+r)/2,h=1.7,p=[[l,h-.22]];for(let i=0;i<=10;i++){const t=PI*(1-i/10);p.push([m+cos(t)*(r-l)/2,h-.22+Math.pow(sin(t),.55)*.26])}p.push([r,2.03],[l,2.03]);k.plate(p,-.72,0xf3f2ef)
        k.box(r,r+.12,.016,2.03,-.72,-.09,0xf3f2ef);k.box(l,r,.016,.24,-.72,-.09,0xf3f2ef);k.face([[l,.24,-.1],[r,.24,-.1],[r,2,-.1],[l,2,-.1]],0x2b2d32)
        for(let s=0;s<3;s++){const y=.3+s*.5;k.box(l,r,y-.03,y,-.68,-.1,0xe5e3de);k.sign('wineShelf',l+.03,y,-.34,r-l-.06,.36)
          if(!k.mobile)for(let j=0;j<2;j++){const n=Math.floor((r-l)/.098);for(let i=0;i<n-j;i++){const X=l+.055+(i+j*.5)*.098,Y=y+.046+j*.083;k.tube([[X,Y,-.36],[X,Y,-.52],[X,Y,-.56],[X,Y,-.66]],[.043,.043,.016,.016],0x202329,k.S.metal,6)}}}
      }
      k.stop.box(x0,W,-.74,0)
      counter(k,3.55,4.55,-2.3,-1.7,.95,0xf6f5f3);k.vitrine(3.58,4.52,.95,1.4,-2.27,-1.73);for(let i=0;i<6;i++)k.goods(3.68+i*.15,.96,-2,i,[0x20242c,0x6b1f2b,0x3a3f2e,0x2b3f86],'bottle',1.15)
    })
  },
  congo(k){
    floor(k,'congo',0xcfc6b4,k.S.marble)
    side(k,'congo',2,len=>{const p=k.shelf(3.75,5.15,.35,2.3,-.42,-.06,2,4,0xf3f2ef,{back:0xe7e5e0});for(let j=0;j<4;j++)for(let i=0;i<2;i++){const s=p(i,j);k.goods(s[0]-.12,s[1],-.25,i+j*3,[0x2b1d15,0xa46a3a,0xc9a15f],['carving','bowl','jar'][(i+j)%3],1.1);k.goods(s[0]+.14,s[1],-.25,i+j*2+1,[0xb07a45,0x4a2d1d],'bowl',.95)}k.stop.box(3.75,5.15,-.45,0)})
    // 赤茶の木段と白い綱の仕切り、椰子の鉢。
    side(k,'congo',0,len=>{k.box(.35,2.2,.016,.4,-.75,-.05,0x7a3a22,k.S.wood);k.box(1.3,2.2,.4,.8,-.4,-.05,0x7a3a22,k.S.wood);k.stop.box(.35,2.2,-.75,0);grid(k,.5,1.25,.4,-.58,3,2,3,[0x3a2418,0x8a5a34,0xc49a5a],['carving','bowl','box'],1.5,.3)
      for(let i=0;i<3;i++)k.sign('weave',2.6+i*1.25,.75,-.06,.95,1.35)
      counter(k,2.6,5.9,-.7,-.12,.82,0x8a5a3a,k.S.wood);grid(k,2.8,5.7,.82,-.5,11,1,1,[0x3f2a1d,0xb07b3f,0x7d3b2a,0x4d7d58],['bowl','carving','jar'],1.05)})
    k.place(28.42,17.55,0,()=>k.pot(0,0,.22,.42,0xe9e7e1,{plant:'palm',tall:.85}));k.queue([[29.7,18.68],[30.45,18.85]],0xf1efe9,0xe5e6e6)
  },
  saotome(k){
    floor(k,'saotome',0xe3ddd0,k.S.resin)
    // Café TANAKA。奥の白壁に写真で読めた版面、手前に淹れたてを出す木の台。
    side(k,'saotome',2,len=>{k.box(.1,len-.1,.016,2.34,-.07,-.05,0xf6f5f0);k.sign('tanaka',.55,.55,-.078,1.8,1.7);counter(k,.45,2.55,-.62,-.12,.9,0xb58a55,k.S.wood);k.crate(.8,.9,-.38,.34,.42,.32,0x24262a,k.S.metal);k.crate(1.35,.9,-.36,.2,.3,.22,0x9da1a4,k.S.metal);grid(k,1.6,2.45,.9,-.45,5,2,0,[0x6b3d22,0xe8dcc3,0x2f7d49],['box','jar'],.9)})
    side(k,'saotome',1,len=>{const p=k.shelf(.5,2.9,.5,2.1,-.38,-.08,3,4,0xb58a55,{back:0xe8dcc6,style:k.S.wood});for(let j=0;j<4;j++)for(let i=0;i<9;i++)k.goods(.65+i*.26,p(0,j)[1],-.24,i+j*4,[0x5a3320,0x2f7d49,0xd8b24a,0xeee6d5],i%3?'box':'jar',1);k.stop.box(.5,2.9,-.4,0)})
    side(k,'saotome',3,len=>{counter(k,.8,2.9,-.68,-.14,.88,0xf4f2ec);grid(k,1,2.7,.88,-.5,8,2,2,[0x5a3320,0x7d4a28,0xd8b24a],['box','jar','box'],1)})
  },
  tajikistan(k){
    floor(k,'tajikistan',0xd8d1c3,k.S.resin)
    side(k,'tajikistan',4,len=>{k.sign('rug',.35,.95,-.06,1.5,1.05);k.sign('weave',2.05,.85,-.06,1,1.25);counter(k,.4,3.3,-.75,-.14,.8,0xb98e57,k.S.wood);grid(k,.6,3.1,.8,-.6,11,2,1,[0x274d9e,0x3363b8,0xe4d8bf,0xb03a32],['bowl','box','jar'],.9)})
    // 瑠璃の装身具と織物を載せた木枠の棚。
    side(k,'tajikistan',3,len=>{for(const x of [.45,1.7])k.box(x-.03,x+.03,.016,2.05,-.62,-.56,0xc39a62,k.S.wood);for(let j=0;j<3;j++){k.box(.42,1.73,.7+j*.45,.73+j*.45,-.68,-.15,0xc39a62,k.S.wood);grid(k,.5,1.66,.73+j*.45,-.42,6,1,j*3,[0x23489a,0x9c2f2b,0xe0b04a,0x2f6c4a],j===1?['cloth']:['jar','bowl'],.85)}k.stop.box(.42,1.73,-.68,0);k.sign('rug',2.1,.9,-.06,1.35,.95)})
  },
  antigua(k){
    // 桃色の床と、弧を描く腰高の白い陳列壁。
    floor(k,'antigua',0xdfa9a2,k.S.carpet)
    const arc=[[30.25,8.25],[29.35,8.65],[28.55,9.25],[27.95,9.9]];k.place(0,0,0,()=>{
      arc.forEach((p,i)=>{if(!i)return;const q=arc[i-1],l=hypot(p[0]-q[0],p[1]-q[1]),t=atan2(p[1]-q[1],p[0]-q[0]);k.place(q[0],q[1],t,()=>{k.box(-.02,l+.02,.016,1.0,-.42,0,0xf4f3f1);grid(k,.05,l-.05,1,-.22,5,1,i*4,[0x8a4b2b,0xb0472f,0xd9b46a,0x2f6f78],['bowl','carving','jar'],1);k.stop.box(0,l,-.42,0)})})})
    side(k,'antigua',0,len=>{k.sign('antPanel',1.2,.75,-.06,1.1,1.32);counter(k,.45,2.6,-.58,-.12,.86,0xf4f3f1);grid(k,.6,2.45,.86,-.4,8,1,2,[0xb0472f,0xd9b46a,0x2f6f78,0x6b3a8a],['bag','bottle','box'],.9)})
    side(k,'antigua',3,len=>{k.sign('antigua',1.3,1.25,-.06,2,.91);counter(k,1.1,3.5,-.6,-.14,.86,0xf4f3f1);grid(k,1.3,3.3,.86,-.42,9,1,1,[0xd9732f,0xe3b944,0x2f6f78],['bottle','jar','bowl'],1)})
    k.queue([[26.75,11.15],[27.3,10.5]],0xb91d2d)
  },
  mali(k){
    floor(k,'mali',0xd9d4c9,k.S.resin)
    // 正面寄りに立つ案内三枚と、白い支柱と鎖の仕切り。文言は会期写真で読めた範囲。
    k.place(0,0,0,()=>{
      const stand=(key,x,z,w,h,top,legs,pole)=>{k.box(x-w/2-.012,x+w/2+.012,top-h-.012,top+.012,z+.004,z+.02,0xf2f2ef);k.sign(key,x-w/2,top-h,z,w,h,[1,0],k.S.banner,k.banners);for(const e of legs)k.box(x+e-.012,x+e+.012,.03,top-h,z+.006,z+.03,pole,k.S.metal);k.lathe(x,z+.02,[[.016,.17],[.03,.17],[.13,.03]],legs.length>1?0xc4c7c9:0x222326,{n:12});k.stop.disc(x,z+.02,.19)}
      stand('camSecure',14.45,7.62,.44,.304,1.5,[0],0xa9adb0);stand('commonsPoster',15.05,7.66,.44,.623,1.62,[0],0xeceded);stand('guidePoster',15.85,7.72,.44,.638,1.6,[-.1,.1],0xb9bdc0)
      const P=[[14.55,8.35],[14.95,8.95],[16.35,7.95],[16.7,8.05]];P.forEach(([x,z])=>{k.lathe(x,z,[[.016,.13],[.035,.13],[.05,.022],[.9,.022],[.92,0]],0xf3f3f1,{n:10});k.stop.disc(x,z,.12)})
      for(const [a,b,g] of [[0,1,.2],[0,2,.42],[2,3,.12]])k.tube(Array.from({length:9},(_,i)=>{const t=i/8;return [P[a][0]+(P[b][0]-P[a][0])*t,.86-g*4*t*(1-t),P[a][1]+(P[b][1]-P[a][1])*t]}),.01,0xf3f3f1,0,4)
    })
    // 濃灰の受付台と、縦桟の白い収納。
    side(k,'mali',4,len=>{k.box(1.55,2.5,.016,1.72,-.6,-.1,0xf3f1ec);for(let i=0;i<13;i++)k.box(1.58+i*.07,1.6+i*.07,.08,1.68,-.615,-.6,0xd7d2c7);k.stop.box(1.55,2.5,-.62,0);k.sign('maliPanel',2.75,1.15,-.06,.95,.68)})
    side(k,'mali',3,len=>{counter(k,.5,2.8,-1.0,-.5,1.02,0x575a61);grid(k,.7,2.6,1.02,-.78,7,1,1,[0x2b1c14,0xa24d30,0xc7a15a],['carving','bowl','jar'],1.05);k.sign('djenne',.6,1.35,-.06,1.3,.78)})
  },
  laos(k){
    floor(k,'laos',0xe0ddd5,k.S.resin)
    side(k,'laos',3,len=>{
      // LAO PDR の白い鼻隠し。左は濃い木棚、右は白い升棚。
      k.box(.1,4.35,2.08,2.42,-.62,-.05,0xf4f4f1);k.sign('laoShop',.55,2.11,-.63,1.98,.283);k.sign('weave',2.62,2.1,-.63,.24,.3);k.sign('f_laos',3.55,2.12,-.63,.42,.28)
      const p=k.shelf(.12,2.1,.3,2.06,-.48,-.06,4,4,0x4b2f22,{back:0x5a3b2b,style:k.S.wood}),q=k.shelf(2.16,4.3,.3,2.06,-.48,-.06,5,5,0xf2f1ee,{back:0xe9e7e2})
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){const s=p(i,j);for(let t=0;t<4;t++)k.goods(s[0]-.17+t*.11,s[1],-.3,i*2+j,[0xa23a2c,0xd9b25a,0xe9e4d6,0x2f6b3c,0x3b2318],['box','jar'][(i+j)%2],.95)}
      for(let j=0;j<5;j++)for(let i=0;i<5;i++){const s=q(i,j);k.goods(s[0]-.08,s[1],-.3,i+j*2,[0x2b2b30,0x8c3b48,0x2f5b8a,0xc9a56a],['bag','cloth','bowl'][(i+j)%3],.72)}
      k.stop.box(.1,4.32,-.64,0);k.box(-.02,.1,.016,2.42,-.62,-.05,0xf4f4f1)
      // 白い梯子形の衣類掛け。
      for(const x of [1.05,2.35])for(const e of [-1,1])k.tube([[x,1.5,-1.95],[x,.016,-1.95+e*.27]],.02,0xf5f4f1,0,5);k.tube([[.98,1.46,-1.95],[2.42,1.46,-1.95]],.017,0xf5f4f1,0,6)
      const cloth=[0xf3f1ec,0x7b7f86,0xb7888a,0xd9cbb0,0x2f5b8a,0x4d7da3,0xe7e4dc,0x8a5a3a,0x384b6b,0xc9b9a0];for(let i=0;i<(k.mobile?6:12);i++){const x=1.14+i*(k.mobile?.21:.104);k.sheet(4,5,(a,b)=>[x+.012*sin(a*9+b*4),1.44-.86*b-.05*Math.abs(2*a-1)*(1-b),-1.95+(a-.5)*(.4+.12*b)],cloth[i%10],k.S.cloth)}k.stop.box(1,2.4,-2.2,-1.7)
      // 茶色の前掛けを着せた人台と首巻き。
      k.figure(.62,-2.25,{gown:0xf0ede6,hem:.2,waist:.17,skin:0xf0ede8});k.lathe(.62,-2.25,[[.35,.235],[.9,.215],[1.3,.24],[1.42,.17]],0xa0683f,{n:16,style:k.S.cloth,sz:.8});k.lathe(.62,-2.25,[[1.4,.12],[1.5,.11],[1.56,.075]],0x3f6f9c,{n:12,style:k.S.cloth})
      // 折紙状の白い星の灯。
      for(const [x,y,z,r] of [[3.75,1.45,-1.25,.23],[4.0,1.08,-1.45,.2],[3.55,.82,-1.35,.18]])for(let i=0;i<10;i++){const a=i*2.4,b=Math.asin(1-(i+.5)/5),e=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];k.tube([[x+e[0]*r*.28,y+e[1]*r*.28,z+e[2]*r*.28],[x+e[0]*r,y+e[1]*r,z+e[2]*r]],[r*.3,.003],0xf8f7f2,0,4)}k.tube([[3.75,.016,-1.32],[3.76,1.62,-1.3]],.014,0x2b2c30,0,5);k.stop.disc(3.75,-1.32,.2)
    })
    side(k,'laos',0,len=>{k.sign('f_laos',.35,1.35,-.055,.55,.37)})
  },
  bhutan(k){
    floor(k,'bhutan',0xc9b08a,k.S.plank)
    side(k,'bhutan',3,len=>{k.box(.1,3.4,1.98,2.42,-.3,-.05,0xd9b88a,k.S.wood);k.sign('bhutanShop',.35,2.0,-.308,2.6,.396);k.box(.1,3.4,.016,1.98,-.08,-.05,0xd8bb8f,k.S.wood)
      // 縁布の付いた掛軸。画像は細部を読めないため色面だけにする。
      for(let i=0;i<4;i++){const x=.35+i*.76;k.box(x,x+.6,.92,1.86,-.1,-.08,[0x7a2430,0x234a7a,0x7a2430,0x2f5a45][i],k.S.cloth);k.sign('v_temple',x+.09,1.08,-.106,.42,.6);k.tube([[x-.03,.92,-.1],[x+.63,.92,-.1]],.014,0xc79a45,k.S.metal,6)}
      counter(k,.3,3.2,-.68,-.16,.8,0xb98f5c,k.S.wood);grid(k,.5,3,.8,-.52,10,2,1,[0x8a2f2a,0xd0a244,0x3f6c8f,0x5c3a24],['bowl','jar','box','cloth'],.85)})
    side(k,'bhutan',4,len=>{const p=k.shelf(.4,2.8,.45,2.05,-.36,-.06,3,4,0xb98f5c,{back:0xd8bb8f,style:k.S.wood});for(let j=0;j<4;j++)for(let i=0;i<9;i++)k.goods(.55+i*.26,p(0,j)[1],-.22,i*2+j,[0x8a2f2a,0xd0a244,0x3f6c8f,0xe4dbc6],['cloth','box','jar'][(i+j)%3],.85);k.stop.box(.4,2.8,-.38,0)})
  },
  guinea(k){
    floor(k,'guinea',0xcbb08a,k.S.plank)
    side(k,'guinea',0,len=>{k.box(.2,5.8,.016,2.34,-.075,-.05,0xc49a68,k.S.wood)
      // 壁掛けの革鞄と首飾り、下の台に孔雀石と木彫。
      for(let i=0;i<9;i++)k.goods(.65+i*.56,1.45+.28*(i%2),-.14,i,[0x8a4a25,0x3a241a,0xb5692f,0x5b2f1c],'bag',1.25)
      counter(k,.4,5.4,-.72,-.16,.84,0xa97a4a,k.S.wood);grid(k,.6,3,.84,-.54,9,2,2,[0x1f7a5c,0x2a8f6b,0x15604a],['bowl','carving','box'],.8);grid(k,3.2,5.2,.84,-.54,8,2,1,[0x2b1c14,0x4a2d1d,0x8a5430],['carving','bowl'],1.15)})
    side(k,'guinea',2,len=>{for(let i=0;i<5;i++)k.sign('cottons',.45+i*.93,1.0,-.06,.8,.92)
      for(let i=0;i<5;i++)for(let j=0;j<2;j++)k.lathe(.85+i*.93,-.13,[[1.98+j*.01,.09+j*.03],[1.995+j*.01,.085+j*.03]],[0xb03a2f,0xe0b43f,0x2f6f8a][(i+j)%3],{n:12,style:k.S.wicker})})
  },
  cuba(k){
    floor(k,'cuba',0xc9b79c,k.S.plank)
    side(k,'cuba',1,len=>{k.box(.1,2.9,.016,2.36,-.08,-.05,0xd0c2ae,k.S.wood);k.sign('cuba',.7,1.5,-.088,1.5,.52);counter(k,.35,2.65,-.75,-.2,1.0,0xc3b29a,k.S.wood);for(let i=0;i<9;i++)k.goods(.55+i*.23,1,-.42,i,[0x9c5a24,0xd8b46a,0x4a2413,0xe9e2d0],'bottle',1.05);k.box(.4,2.6,1.98,2.0,-.36,-.08,0xffe0ad,k.S.glow)})
    side(k,'cuba',2,len=>{const p=k.shelf(.5,3.2,.6,2.0,-.34,-.06,4,3,0xc3b29a,{back:0xd2b289,style:k.S.wood});for(let j=0;j<3;j++)for(let i=0;i<12;i++)k.goods(.62+i*.225,p(0,j)[1],-.2,i+j,[0x9c5a24,0x4a2413,0xd8b46a,0x6b2a1c],i%4===3?'box':'bottle',.95);k.stop.box(.5,3.2,-.36,0)})
    side(k,'cuba',3,len=>{counter(k,.7,2.6,-.65,-.16,.88,0xc3b29a,k.S.wood);grid(k,.85,2.45,.88,-.45,7,1,1,[0x6b3a1f,0xc79a5a],['box'],1.1)})
  },
  southsudan(k){
    floor(k,'southsudan',0x44474c,k.S.carpet)
    side(k,'southsudan',4,len=>{counter(k,.7,3.4,-.95,-.35,.76,0x24262a);
      for(let i=0;i<6;i++){const x=.95+i*.44;k.lathe(x,-.65,[[.76,.12],[.84,.17],[.9,.18],[.85,.15],[.78,.1]],[0xb5793c,0x8c3f2a,0xd2ab62][i%3],{n:14,style:k.S.wicker});if(i%2)k.lathe(x,-.65,[[.9,.16],[.98,.09],[1.03,.02]],[0xd2ab62,0x3b2a20][(i>>1)%2],{n:14,style:k.S.wicker})}
      k.framed('ssD',1.1,1.2,-.05,.95,.7);k.framed('ssB',2.4,1.2,-.05,.95,.7);counter(k,3.75,4.5,-1.5,-.85,.92,0xf3f2ef);k.lathe(4.1,-1.18,[[.92,.13],[1.02,.15],[1.06,.07],[1.22,.1],[1.26,.05],[1.36,.07],[1.42,0]],0xe9e3d0,{n:12});k.goods(4.32,.92,-1.05,1,[0x8c3f2a,0xc79a5a],'carving',1)})
  },
  palestine(k){
    floor(k,'palestine',0xdedad0,k.S.marble)
    side(k,'palestine',7,len=>{k.box(.15,4.3,.016,2.36,-.08,-.05,0xf0eeea,k.S.wood);k.sign('palestineIsle',.7,.95,-.088,2,1.17);k.plinth(.9,3.2,.9,-1.0,-.45,0xf4f3f0,k.S.wood);k.vitrine(.93,3.17,.9,1.3,-.97,-.48);grid(k,1.05,3.05,.91,-.82,9,2,1,[0x2b5a9e,0xb0302f,0xcbb58b,0xeee9dc],['bowl','box','jar'],.75,.2)})
    side(k,'palestine',0,len=>{const p=k.shelf(.7,2.8,.5,2.1,-.34,-.06,3,4,0xf0eeea,{back:0xe5e2db,style:k.S.wood});for(let j=0;j<4;j++)for(let i=0;i<8;i++)k.goods(.83+i*.26,p(0,j)[1],-.2,i+j*3,[0x2b5a9e,0xa88a5a,0xb0302f,0xeee9dc],['bowl','jar','box','cloth'][(i+j)%4],.85);k.stop.box(.7,2.8,-.36,0)})
  },
  honduras(k){
    floor(k,'honduras',0xb98d5f,k.S.plank)
    side(k,'honduras',7,len=>{k.box(.6,4.9,.016,2.36,-.08,-.05,0x6d4a35,k.S.wood);k.hedge(.8,2.5,.9,2.2,-.09,1,70);k.sign('honduras',2.8,1.3,-.09,1.7,.85);counter(k,.9,4.6,-.85,-.25,.82,0x9a6c43,k.S.wood);grid(k,1.1,4.4,.82,-.68,12,2,2,[0x5b2b1c,0xc23a27,0x3b7a4a,0xd9ab3a],['box','bag','jar','carving'],.95,.24)})
    side(k,'honduras',0,len=>{const p=k.shelf(.7,2.8,.5,2.0,-.34,-.06,3,3,0x9a6c43,{back:0x6d4a35,style:k.S.wood});for(let j=0;j<3;j++)for(let i=0;i<8;i++)k.goods(.83+i*.26,p(0,j)[1],-.2,i+j*3,[0x5b2b1c,0xc23a27,0xe4d5b4],['box','jar'][(i+j)%2],1.05);k.stop.box(.7,2.8,-.36,0)})
  }
}
// 写真の得られていない島。入口から見える位置の国名板だけを置き、商品や什器は推測で足さない。
const boards={burkina:[3,.9],nigeria:[7,1.2],pakistan:[7,1.2],mongolia:[7,.8],togo:[7,1.2],marshall:[7,.8],eqguinea:[7,.8],sudan:[0,1.4],madagascar:[4,1.6],cameroon:[4,1.7],liberia:[1,2.1],belize:[1,2.1]}
export function buildIslands(k){
  k.use('島の仕切り')
  k.place(0,0,0,()=>{
    for(const [a,b] of screens){
      const l=hypot(b[0]-a[0],b[1]-a[1])
      k.place(a[0],a[1],atan2(b[1]-a[1],b[0]-a[0]),()=>{k.box(0,l,.016,2.35,-.05,.05,DARK);k.stop.box(0,l,-.05,.05)})
    }
  })
  // 正面側の二つの島は背壁を持つ。
  for(const id of ['liberia','belize'])side(k,id,1,len=>{k.box(.1,len-.1,.016,2.35,.02,.1,DARK);k.stop.box(.1,len-.1,.02,.1)})
  for(const id of Object.keys(island)){
    k.use(['palestine','mongolia','nigeria','pakistan','honduras','togo','marshall','eqguinea'].includes(id)?'北の島':'南の島')
    k.place(0,0,0,()=>{
      if(isles[id])isles[id](k)
      else{
        floor(k,id,0xd2cec6,k.S.resin)
        const [i,x]=boards[id];side(k,id,i,len=>k.sign('n_'+id,x,1.45,-.06,1.6,.387))
      }
    })
  }
}
