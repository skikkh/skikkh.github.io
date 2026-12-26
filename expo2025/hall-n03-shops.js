// 13店と万博えびすの店先。幕板・灯籠・品書き・注文の台・見える範囲の厨房。
// 幕板の色、灯籠の題材と並び、品書きの文言は会期中の写真。間口は場内図。台の割付けと厨房の機器の並びは、写真に写る範囲以外は推定。
import {F as F0,shops,ebisu} from './hall-n03-plan.js'
import {frame,plate,tube,curve,lathe} from './hall-n03-kit.js'
import {Q} from './hall-n03-light.js'
import {rnd} from './hall-n03-print.js'
export const LO=2.62,TOP=3.82
const STEEL=0xb9bcbc,BLACK=0x1b1a1c,WHITE=0xe9e6de,WOOD=0xc49a63,DARKWOOD=0x4a3324,CREAM=0xfff3d6,RED=0xc92a20
const pick=(a,i)=>a[Math.floor(rnd(i)*a.length)%a.length]

// 奥の厨房。冷蔵庫・火口と排気の覆い・流しと棚・飲料機・箱を並べる。
function kitchen(F,w,d,seed,{hood=1,mobile}={}){
  const back=d-.12;let u=.25,i=seed
  while(u<w-.7){
    const k=(i++*3+seed)%4,l=Math.min([1.25,1.75,1.45,.85][k],w-.2-u),m=u+l/2;u+=l+.06
    if(k===0){
      F.box(m,back-.36,F0,1.92,l,.72,STEEL,Q.metal,0,15|16);F.box(m,back-.735,.14,1.66,.02,.02,0x565a5c)
      F.box(m,back-.725,1.68,1.88,l-.06,.02,0x8d9192,Q.metal);for(const s of [-1,1]){F.box(m+s*.07,back-.76,.95,1.25,.025,.05,0x5d6163);F.box(m+s*.07,back-.76,.5,.75,.025,.05,0x5d6163)}
    }else if(k===1){
      F.box(m,back-.36,F0,.86,l,.70,STEEL,Q.metal,0,15|16);F.box(m,back-.02,.86,1.9,l,.03,0xc6c9c9,Q.metal,0,1)
      if(hood)F.box(m,back-.45,2.02,LO+.02,l+.05,.9,0xbfc2c2,Q.metal,0,15|32)
      for(let j=0;j<(mobile?1:3);j++){const x=m+(j-(mobile?0:1))*.5;if(Math.abs(x-m)>l/2-.2)continue;F.cyl(x,back-.38,.86,1.02+.1*rnd(i+j),.17,.17,pick([0x8f9394,0x2b2b2d,0xb1b4b4],i+j),Q.metal,0,10,1)}
    }else if(k===2){
      F.box(m,back-.34,.80,.86,l,.66,STEEL,Q.metal,0,63);for(const s of [-1,1])F.box(m+s*(l/2-.04),back-.62,F0,.8,.04,.04,0x8d9192,Q.metal,0,15);F.box(m,back-.34,.22,.25,l,.6,0xa7abab,Q.metal,0,17)
      F.box(m,back-.18,1.48,1.51,l,.34,0xa7abab,Q.metal,0,49)
      for(let j=0;j<5;j++){const x=u-l+.02+j*l/5.2,h=.14+.18*rnd(i*7+j);F.box(x+.06,back-.18,1.51,1.51+h,.17,.2,pick([0xc9a87a,0xf0ede4,0x3f6aa8,0xb9874e,0xd8dadb],i*3+j),Q.matte,0,1|2|8|16)}
      if(!mobile)for(let j=0;j<4;j++)F.cyl(m-.45+j*.24,back-.4,.86,.96+.12*rnd(i+j*5),.075,.075,pick([0xf2efe6,0xb1b4b4,0xd8432c],j+i),Q.matte,0,8,1)
    }else{
      F.box(m,back-.34,F0,.84,l,.66,0x36383a,Q.metal,0,15|16);F.box(m,back-.32,.84,1.58,l-.18,.5,BLACK,Q.gloss,0,15|16);F.box(m,back-.58,1.02,1.52,l-.3,.02,0xb3202a,Q.gloss,0,1)
      if(!mobile)for(let j=0;j<8;j++)F.box(m-.15+(j%2)*.3,back-.595,1.1+(j>>1)*.1,1.15+(j>>1)*.1,.1,.01,0x9ff0c8,Q.glow,.9,1)
    }
  }
}
// 店の箱。側壁・奥の壁・厨房の天井・幕板。
function stall(F,b,o,mobile){
  const {w,d}=b,wall=o.wall??0xd9d6ce,side=o.side??wall
  F.box(.05,d/2,F0,TOP,.10,d-.02,side,Q.matte,0,15);F.box(w-.05,d/2,F0,TOP,.10,d-.02,side,Q.matte,0,15)
  F.quad([[.1,F0,d-.06],[w-.1,F0,d-.06],[w-.1,LO+.05,d-.06],[.1,LO+.05,d-.06]],wall,Q.panel,.9)
  F.quad([[.1,LO+.04,.28],[w-.1,LO+.04,.28],[w-.1,LO+.04,d],[.1,LO+.04,d]],o.ceil??0xdedcd5,Q.matte)
  F.quad([[.1,.006,.05],[w-.1,.006,.05],[w-.1,.006,d],[.1,.006,d]],0x8f8c86,Q.matte)
  for(let i=0;i<Math.round(w/1.7);i++)for(const v of [1.1,2.9])F.box((i+.5)*w/Math.round(w/1.7),v,LO+.028,LO+.036,.16,.16,0xfff6e2,Q.glow,1.35,32)
  // 幕板。上面は梁の下で見えないので省く。
  F.box(w/2,.14,LO,TOP,w,.28,o.fascia,o.kind??Q.matte,o.amt??0,15|32)
  kitchen(F,w,d,o.seed??1,{mobile,hood:o.hood})
  // 注文の台。[左,右,高さ,色,種別,量,天板]
  for(const [l,r,h,c,k=0,m=0,top=STEEL] of o.counter){F.box((l+r)/2,.36,F0,h-.04,r-l,.58,c,k,m,15);F.box((l+r)/2,.34,h-.04,h,r-l+.04,.66,top,top===STEEL?Q.metal:Q.wood,0)
    // 会計の機械と小物。
    const n=Math.max(1,Math.round((r-l)/2.1));for(let i=0;i<n;i++){const x=l+(r-l)*(i+.5)/n;F.box(x,.42,h,h+.03,.24,.2,0x2a2b2e);F.quad([[x-.15,h+.05,.36],[x+.15,h+.05,.36],[x+.15,h+.25,.46],[x-.15,h+.25,.46]],0x18191c,Q.gloss);F.box(x+.42,.36,h,h+.07,.3,.22,pick([0xe9e6de,0x3b3c40,0xc9a87a],i+b.w*3|0));if(!mobile)F.box(x-.5,.3,h,h+.2,.16,.03,0xf5f2ea)}}
}
// 黒い額の品書き。
function board(F,r,u,w,l,h,v,glow=.8,frameW=.02){F.box(u,v+.03,l-frameW,h+frameW,w+2*frameW,.05,0x141416,Q.matte,0,63);F.hang(r,u-w/2,u+w/2,l,h,v+.004,.008,glow,1)}
// 前へ傾けた画面。
function screen(F,r,u,w,l,h,{lean=.12,turn=0,glow=1,level=1}={}){
  const k=turn*w/2,q=(x,y,o)=>[u+x*w/2,y,-.06-o-(y-l)/(h-l)*lean-x*k],e=.022
  F.quad([[-1,l,0],[1,l,0],[1,h,0],[-1,h,0]].map(([x,y,o])=>q(x*(1+2*e/w),y+(y===l?-e:e),o)),0x0e0f11,Q.gloss)
  for(const x of [-1,1])F.quad([q(x*(1+2*e/w),l-e,0),q(x*(1+2*e/w),h+e,0),[u+x*w/2,h,0],[u+x*w/2,l,0]],0x17181a)
  F.quad([q(-1,h+e,0),q(1,h+e,0),[u+w/2,h,0],[u-w/2,h,0]],0x17181a)
  if(typeof r==='number')F.quad([q(-1,l,.006),q(1,l,.006),q(1,h,.006),q(-1,h,.006)],r,Q.glow,.95);else F.sheet(r,[q(-1,l,.008),q(1,l,.008),q(1,h,.008),q(-1,h,.008)],glow,level)
}
const crate=(F,u,l,h,w,v,d,col,m=1)=>F.box(u,v+d/2,l,h,w,d,col,Q.washi,m)
const lump=(u,y,rx,ry,k,n=26,p=4,w=.03,s=1)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,c=Math.cos(a),e=Math.sin(a),q=(1+w*Math.sin(i*2.3*s+k));return [u+Math.sign(c)*Math.abs(c)**(2/p)*rx*q,y+Math.sign(e)*Math.abs(e)**(2/p)*ry*q]})

const make={
  A(F,b,s,m,mobile){
    stall(F,b,{fascia:0x231917,wall:0x3a2a25,ceil:0x4a403b,seed:1,counter:[[.4,5.0,1.02,0x231917,0,0,STEEL],[5.0,8.0,1.02,0x8f2219,0,0,STEEL]]},mobile)
    const c=4.5,v=-.50
    // 赤い灯籠。頭と腕の塊に吸盤の円。目鼻は描かない。
    F.ball(c-.12,3.36,v+.16,.52,.42,.30,0xd8301f,Q.washi,1,14,8)
    for(const [q,r] of [
      [[[-.35,3.2,.1],[-.85,3.32,0],[-1.15,3.18,-.04],[-1.28,3.42,0],[-1.12,3.56,.02]],.15],[[[-.4,3.02,.06],[-.95,3.0,-.04],[-1.35,3.10,-.04],[-1.55,2.92,0],[-1.42,2.78,.02]],.15],
      [[[-.45,2.9,.05],[-.9,2.72,-.05],[-1.25,2.55,-.04],[-1.05,2.38,0]],.14],[[[.3,3.2,.08],[.72,3.12,0],[1.02,3.34,-.02],[.92,3.66,0],[1.16,3.74,0]],.15],
      [[[.4,3.05,.05],[.92,2.98,-.05],[1.36,3.06,-.05],[1.72,3.24,0]],.14],[[[.55,2.92,.05],[.98,2.72,-.04],[1.22,2.46,-.04],[.86,2.32,0]],.14],[[[.9,2.95,.02],[1.24,2.76,-.02],[1.58,2.72,-.03]],.12]]){
      const p=curve(q.map(([x,y,z])=>[c+x,y,v+.14+z]),mobile?7:12);tube(F,p,p.map((_,i)=>r*(1-.62*i/(p.length-1))),0xd62c1d,Q.washi,.95,mobile?5:8)
      if(!mobile)for(let i=2;i<p.length-1;i+=2){const z=r*(1-.62*i/(p.length-1));F.disc(p[i][0],p[i][1]-z*.2,p[i][2]-z*1.02,z*.42,z*.42,.02,0xf7d9b8,Q.washi,1,{n:8,back:false})}
    }
    // 串に刺した丸い焼き物。
    F.ball(c+1.62,3.0,v+.02,.25,.25,.22,0xe08a2a,Q.food,6,12,8);F.ball(c+1.62,3.10,v+.02,.23,.17,.205,0x3a1a10,Q.gloss,0,12,6);F.rod([c+1.62,2.78,v+.02],[c+1.5,2.42,v],.025,0x8a5a2c,Q.wood,1,5)
    crate(F,c,2.40,3.12,1.36,v-.16,.30,CREAM,1.02);F.hang(s.kukuru,c-.65,c+.65,2.41,3.12,v-.16,.008,1,1)
    for(let i=0,u=.42;u<b.w-.7;i++,u+=.45)F.both(s.noren[[0,1,1,2,1][i%5]],u,u+.41,2.13,2.61,-.03,.006,.12)
    for(let i=0;i<6;i++)board(F,m.tako[i%3],.98+i*1.34,1.28,1.66,2.09,.05)
  },
  B(F,b,s,m,mobile){
    stall(F,b,{fascia:0xe4d9c4,wall:0xdcd9d1,seed:3,counter:[[.4,6.6,1.0,0xe9e2d3,Q.panel,1.24,WOOD]]},mobile)
    F.hang(s.leaves,.1,b.w-.1,LO+.03,TOP-.06,0,.006,0,1)
    screen(F,0x74aee0,1.15,1.22,2.78,3.47);screen(F,0x74aee0,6.35,1.22,2.78,3.47)
    const c=3.72,v=-.34
    F.disc(c-.55,2.78,v,.62,.43,.16,0xe9a53a,Q.food,5,{tilt:.10,n:26,side:0xc07a26});F.disc(c-.56,2.82,v-.02,.53,.35,.02,0xf3cf62,Q.food,8,{tilt:.10,n:24,back:false})
    for(let i=0;i<14;i++){const a=i*2.4,r=.42*Math.sqrt((i+.5)/14);F.disc(c-.56+Math.cos(a)*r,2.83+Math.sin(a)*r*.68,v-.032-i*.0004,.06+.03*rnd(i),.035+.02*rnd(i+3),.006,[0xc9341f,0x4f7d34,0xd8481f][i%3],Q.washi,.95,{n:7,back:false,tilt:a})}
    // さつまいもと切り口。
    tube(F,[[c-1.02,3.20,v+.1],[c-.86,3.28,v+.06],[c-.55,3.42,v],[c-.42,3.47,v-.02]],[.06,.19,.22,.20],0x9c5a55,Q.washi,.8,10);F.ball(c-.40,3.475,v-.03,.075,.20,.18,0xf2c84a,Q.washi,1,10,6,.35)
    // 赤い箱と細長い芋。
    plate(F,[[c+.08,2.42],[c+.78,2.42],[c+.86,3.02],[c-.02,3.08]],v-.10,.30,0xc21f26,{m:.98});F.sheet(s.lapoppo,[[c+.10,2.50,v-.112],[c+.76,2.50,v-.112],[c+.81,2.98,v-.112],[c+.03,3.0,v-.112]],1)
    for(let i=0;i<(mobile?8:15);i++){const x=c-.02+rnd(i*5)*.86,a=(x-c-.42)*.62+.25*(rnd(i)-.5),h=.36+.34*rnd(i+9);F.box(x+a*h*.5,v+.02+.14*rnd(i+4),3.0,3.02+h,.085,.08,i%4?0xf2c038:0xe4a92c,Q.washi,1.02,63,0)}
  },
  C(F,b,s,m,mobile){
    stall(F,b,{fascia:0x7f3423,wall:0x2f2523,ceil:0x6b625c,seed:2,counter:[[.4,7.2,1.0,0x3a2a24,Q.wood,1,WOOD]]},mobile)
    const c=4.35,v=-.36
    screen(F,m.sizzle,1.1,1.2,2.80,3.48);screen(F,m.sizzle,7.35,1.2,2.80,3.48)
    crate(F,c+.42,3.06,3.66,1.28,v,.28,0xf4f7f6,1.05);F.hang(s.kunthep,c-.20,c+1.04,3.07,3.65,v,.008,1)
    F.disc(c+.40,2.56,v-.12,.88,.44,.20,0xefe8d8,Q.washi,1,{n:30});F.hang(s.gapao,c-.46,c+1.26,2.12,3.00,v-.12,.010,1)
    // 桃色の器と、黄色い削り氷のような山。
    lathe(F,c-.88,2.98,v-.02,[[.13,-.18],[.15,-.02],[.42,.14],[.45,.20],[.36,.21]],.8,0xe6a3bd,Q.washi,1);lathe(F,c-.88,3.17,v-.02,[[.38,0],[.40,.14],[.33,.34],[.18,.50],[.02,.57]],.8,0xf5d443,Q.food,7)
    board(F,m.thai[0],c-2.35,.94,2.18,3.02-.0,-.02,.35);F.sheet(m.thai[1],[[c-2.80,1.62,-.03],[c-1.92,1.62,-.03],[c-1.92,2.15,-.03],[c-2.80,2.15,-.03]],.35)
    board(F,m.thai[2],c+1.98,1.10,2.12,2.80,-.02,.35)
    F.both(m.thai[3],c-.70,c-.20,1.72,2.12,.22,.006,.25);F.both(m.thai[4],c+.95,c+1.45,1.72,2.12,.22,.006,.25)
    for(const x of [c-1.35,c+.35])for(const [y,h,q] of [[1.95,.05,0xb3202a],[2.0,.05,0xf0ece2],[2.05,.09,0x26326e],[2.14,.05,0xf0ece2],[2.19,.05,0xb3202a]])F.box(x,b.d-.09,y,y+h,.52,.02,q,Q.cloth,0,1)
  },
  D(F,b,s,m,mobile){
    stall(F,b,{fascia:0x6f1d2b,kind:Q.stripe,amt:.62,wall:0xd7d4cc,seed:0,counter:[[.5,5.2,1.0,0x6f1d2b,0,0,STEEL],[5.2,9.8,1.0,0xe9e4d8,Q.panel,.92,STEEL]]},mobile)
    const c=5.45,v=-.42
    screen(F,m.sizzle,c-2.3,1.3,2.84,3.58);screen(F,m.sizzle,c+2.3,1.3,2.84,3.58)
    // 店主の像の大きさと色の塊。顔と手は描かず、黒い鉢巻きの店名だけを入れる。
    F.ball(c,3.08,v+.04,.44,.46,.34,0xefb98c,Q.washi,.9,14,8);lathe(F,c,3.26,v+.04,[[.455,0],[.47,.10],[.44,.28],[.30,.44],[.02,.50]],.80,0x17151a,Q.gloss,0,18)
    F.hang(s.darumaH,c-.40,c+.40,3.27,3.60,v-.355,.02,.7)
    for(const k of [-1,1])tube(F,[[c+k*.40,2.58,v-.20],[c+k*.44,2.72,v-.22],[c+k*.58,2.98,v-.22],[c+k*.62,3.06,v-.20]],[.05,.115,.115,.05],0xe3a02c,Q.food,9,8)
    F.ball(c,2.42,v,.86,.30,.36,0xf3f1ea,Q.washi,.98,16,8);crate(F,c,2.26,2.62,.72,v-.40,.2,0xf6f4ee,1)
    for(const k of [-1,1]){const u=c+k*1.32,y=2.24;lathe(F,u,y,v,[[.12,0],[.21,.07],[.255,.20],[.255,.36],[.21,.49],[.12,.56]],1,0xf6f3ea,Q.washi,1.02,16);F.cyl(u,v,y-.05,y+.01,.115,.12,0x141416,Q.gloss,0,12);F.cyl(u,v,y+.55,y+.62,.12,.115,0x141416,Q.gloss,0,12);F.rod([u,y+.62,v],[u,y+.78,v],.008,0x9a9c9c,Q.metal,0,4);F.hang(s.darumaV,u-.095,u+.095,y+.05,y+.51,v-.258,.006,1)}
    board(F,m.beerStand,c-3.3,1.10,1.94,2.49,.40,.5)
  },
  E(F,b,s,m,mobile){
    stall(F,b,{fascia:0x1d1614,wall:0x2f2622,ceil:0x3c332f,seed:2,counter:[[.4,7.3,1.0,0x241b18,Q.panel,1.15,STEEL]]},mobile)
    const c=4.2,v=-.46
    screen(F,m.sizzle,c-2.45,1.3,2.84,3.58);screen(F,m.sizzle,c+2.45,1.3,2.84,3.58)
    // 店名の入った黒い丸い灯籠。人物の部分は作らず、後ろに同じ色の丸い紙だけを置く。
    F.disc(c,2.98,v+.16,.76,.64,.14,0xe8a81f,Q.washi,.95,{n:26});F.disc(c,3.42,v+.20,.34,.30,.12,0xd2302a,Q.washi,.9,{n:18})
    lathe(F,c,2.94,v,[[.02,-.60],[.32,-.52],[.52,-.30],[.60,0],[.52,.30],[.32,.52],[.02,.60]],.34,0x17171b,Q.gloss,0,22);F.hang(s.mitsuru,c-.49,c+.49,2.46,3.44,v-.19,.03,.85)
    F.box(1.0,.6,1.72,2.3,.7,.04,0xc49a63,Q.wood,0,63);F.box(7.35,.6,1.72,2.3,.7,.04,0x8a5f3c,Q.wood,0,63)
  },
  F(F,b,s,m,mobile){
    stall(F,b,{fascia:0x8a6a42,kind:Q.wood,amt:1,wall:0xcfcbc2,side:0x6f5333,seed:0,counter:[[.3,3.7,1.0,0x8a6a42,Q.wood,1,WOOD]]},mobile)
    const c=2.25,v=-.42
    // 衣の形の看板。上の動物の像は顔を描かず、耳のある丸い塊にとどめる。
    plate(F,lump(c,2.74,.84,.44,1,30,5,.035),v,.34,0xf0c98a,{m:1.02,side:0xb87a2c});for(let i=0;i<(mobile?18:44);i++){const a=i/(mobile?18:44)*Math.PI*2,x=Math.cos(a),y=Math.sin(a);F.disc(c+Math.sign(x)*Math.abs(x)**.45*.77,2.74+Math.sign(y)*Math.abs(y)**.45*.385,v-.008-.0003*i,.05+.04*rnd(i),.03+.03*rnd(i+7),.004,[0xc98a2c,0xe0a94a,0xb06f20][i%3],Q.washi,1,{n:6,back:false,tilt:i})}
    F.hang(s.kureoru,c-.70,c+.70,2.40,3.09,v,.022,1)
    F.ball(c,3.44,v+.18,.47,.40,.28,0xf6c9ad,Q.washi,1,14,8);for(const k of [-1,1])plate(F,[[c+k*.43,3.66],[c+k*.42,3.90],[c+k*.16,3.80]],v+.10,.10,0xf2b796,{m:.95})
    F.hang(m.katsu,2.3,2.95,1.45,2.35,b.d-.10,.02,.25)
  },
  G(F,b,s,m,mobile){
    stall(F,b,{fascia:0xa99f90,kind:Q.panel,amt:1.75,wall:0xcac5ba,seed:1,counter:[[.4,6.0,1.0,0xa99f90,Q.panel,1.4,STEEL]]},mobile)
    F.hang(s.soup,1.55,5.95,3.36,3.76,0,.05,1,1.05);screen(F,0x27395c,.85,1.05,2.74,3.36);screen(F,0x27395c,6.2,1.05,2.74,3.36)
    const c=3.45,v=-.42
    lathe(F,c,2.18,v,[[.30,0],[.27,.12],[.52,.22],[.78,.46],[.90,.74],[.86,.75]],.50,[0x8fa9d8,0xdbe6f4,0xcfdcf3,0xaebfe8,0x1d1b22],Q.washi,1.02,mobile?14:24)
    // 奥のふちと、手前へ傾けた具。
    F.disc(c,2.96,v+.16,.86,.32,.05,0xb7c2ee,Q.washi,1,{n:24});F.hang(s.kamuW,c-.28,c+.62,3.09,3.21,v+.16,.01,1)
    F.quad([[c-.80,2.90,v-.10],[c+.80,2.90,v-.10],[c+.70,3.10,v+.12],[c-.70,3.10,v+.12]],0x8fae42,Q.food,13);F.disc(c-.06,2.90,v-.20,.62,.13,.04,0x5f8f35,Q.food,17,{n:18})
    for(let i=0;i<4;i++)F.box(c+.02,v-.18+.02*i,2.94+i*.035,2.97+i*.035,.62,.10,i%2?0xe8b9a4:0xb8604a,Q.washi,1,63,.06)
    for(const [x,y] of [[c+.42,2.99],[c+.64,2.88]]){F.ball(x,y,v-.24,.16,.19,.10,0xfbf8f0,Q.washi,1.05,10,6);F.disc(x,y-.01,v-.345,.085,.085,.01,0xee8a1c,Q.washi,1.05,{n:12,back:false})}
    // 持ち上げた麺と、赤い箸。
    const n=curve([[c+.80,2.98,v],[c+.86,3.24,v-.04],[c+.66,3.42,v-.06],[c+.24,3.34,v-.08],[c-.06,3.36,v-.08],[c-.24,3.42,v-.08],[c-.36,3.62,v-.04],[c-.50,3.68,v]],mobile?10:20);tube(F,n,n.map((_,i)=>.10-.045*Math.abs(i/(n.length-1)-.35)),0xf1b631,Q.food,11,8)
    for(const k of [0,1])F.rod([c-.36,3.33+k*.05,v-.20],[c+1.02,3.62+k*.10,v-.24],.022,0xa3201d,Q.gloss,0,6,.042)
    crate(F,c-.66,2.70,3.10,.44,v-.34,.24,0xc3dff0,1.04);F.hang(s.kamu,c-.87,c-.45,2.71,3.09,v-.34,.008,1)
  },
  H(F,b,s,m,mobile){
    stall(F,b,{fascia:0x3a2d25,kind:Q.wave,amt:.05,wall:0xd5d1c8,seed:3,counter:[[.8,7.4,1.0,0x3a2d25,Q.wood,1,STEEL]]},mobile)
    F.box(b.w/2,.10,2.10,LO,b.w-.2,.12,0xe8e5de,Q.matte,0,15|32)
    const c=4.25,v=-.40
    board(F,m.okonomi,c,1.55,2.10,2.60,.02,.55)
    const cloud=[];for(let i=0;i<=8;i++){const a=Math.PI*(1-i/8);cloud.push([c+.80*Math.cos(a)*(1-.10*Math.sin(a)),2.98+.20*Math.sin(a)+.07*Math.abs(Math.cos(a))])}for(let k=0;k<4;k++)for(let i=1;i<=5;i++){const a=Math.PI*i/5,x=c+.78-k*.39;cloud.push([x-.195+.195*Math.cos(a),2.76-.17*Math.sin(a)+(i===5?0:0)])}
    plate(F,cloud,v-.10,.26,0xfdfbf3,{m:1.06});F.hang(s.yamamoto,c-.66,c+.66,2.70,3.06,v-.10,.010,1)
    F.disc(c+.10,3.30,v+.06,.70,.42,.18,0x9c1a2e,Q.washi,.9,{n:28,tilt:.14})
    // 葱。白い根元から濃い緑の葉先まで。顔と手足は描かない。
    for(const [x,q,h] of [[-.36,-.10,3.78],[-.02,.02,3.80],[.36,.10,3.84]]){const p=[0,.22,.46,.64,.78,.86].map((f,i)=>[c+x+q*f*1.1,3.06+(h-3.06)*f/.86,v-.10]);tube(F,p,[.125,.12,.115,.11,.135,.165],[0xf8f6ea,0xeef0c4,0xc2dc6a,0x6fae4a,0x1f6f4a],Q.washi,1.02,9);F.ball(p[5][0],p[5][1],p[5][2],.16,.05,.14,0x2a7d50,Q.washi,.9,9,4)}
    [[-.92,3.62,0x5aa9d8],[-.96,3.18,0xd98a2a],[.02,3.93,0xe08ab8],[.92,3.50,0x8d78c9]].forEach(([x,y,q],i)=>{const z=y>3.9?3.66:y,o=i===2?.28:0;F.disc(c+x+(i===2?.14:0),z,v+(i===2?.02:-.02)+o*.3,.15,.15,.12,q,Q.washi,.95,{n:14});const r=s.notes,l=(r[2]-r[0])/4;F.hang([r[0]+l*i,r[1],r[0]+l*(i+1),r[3]],c+x+(i===2?.14:0)-.12,c+x+(i===2?.14:0)+.12,z-.12,z+.12,v+(i===2?.02:-.02)+o*.3,.010,.9)})
    // 店の左の角。こげ茶の木の壁とビールの掲示。
    F.box(.32,-.0,F0,TOP,.62,.10,DARKWOOD,Q.wood,0,15);F.hang(m.beer,.05,.59,.16,2.40,-.05,.012,.25)
  },
  I(F,b,s,m,mobile){
    stall(F,b,{fascia:0x1c1c1e,wall:0x3a3a3b,side:0x1c1c1e,ceil:0x55524e,seed:1,counter:[[.25,3.95,1.0,0x1c1613,0,0,STEEL]]},mobile)
    F.hang(m.steakFront,.27,3.93,.10,.92,.07,.012,.12);F.box(.12,.10,F0,LO,.24,.26,0x1c1c1e);F.box(4.08,.10,F0,LO,.22,.26,0x1c1c1e)
    const c=2.2,v=-.38
    screen(F,m.sizzle,c-1.32,1.12,2.80,3.44,{turn:-.18,lean:.20});screen(F,m.sizzle,c+1.55,1.24,2.96,3.66,{turn:.18,lean:.20})
    crate(F,c,2.50,2.90,1.18,v-.10,.36,0xf7f5ec,1.05);F.hang(s.steak,c-.57,c+.57,2.51,2.89,v-.10,.010,1)
    // 上の人物の像は、店主の似顔絵のため作らない。丸い紙と、持ち物の包丁と肉だけ。
    F.ball(c,3.30,v+.10,.33,.35,.26,0xf6cfa4,Q.washi,.95,14,8);plate(F,[[c-.66,3.24],[c-.46,3.16],[c-.54,3.62],[c-.76,3.70]],v,.06,0xdfe6e4,{m:.9});F.rod([c-.56,3.20,v+.03],[c-.50,2.98,v+.03],.035,0x4a2b1a,Q.wood,1,6)
    tube(F,[[c+.34,3.12,v],[c+.46,3.14,v],[c+.84,3.26,v],[c+.92,3.30,v]],[.06,.095,.095,.05],0xe58b80,Q.washi,.95,8)
    for(let i=0;i<5;i++)board(F,m.steak[i%3],.62+i*.72,.64,2.06,2.52,.02,.85)
    // 右の通路から見える機器。
    F.box(4.48,.9,F0,1.05,.45,.6,0x8d9192,Q.metal,0,15|16);F.box(4.48,1.0,1.3,2.0,.4,.35,0xd9d7d0);F.cyl(4.42,1.0,2.0,2.6,.06,.06,0xe4e4e0,Q.metal,0,8)
  },
  J(F,b,s,m,mobile){
    stall(F,b,{fascia:0x9c8d7c,wall:0xd9d3c8,side:0xb3221f,seed:3,counter:[[.62,3.02,1.0,0xb3221f,0,0,STEEL]]},mobile)
    F.hang(s.town,.02,b.w-.02,LO+.02,TOP-.02,0,.008,.05,1)
    // 赤と黄の柱。右は黄色い掲示。
    F.box(.20,.02,F0,LO,.40,.34,0xb3221f,Q.gloss,0,15);F.box(.50,.05,F0,LO,.18,.28,0xe9b51c,Q.gloss,0,15);F.box(3.18,.02,F0,LO,.24,.34,0xe9b51c,Q.gloss,0,15);F.box(4.22,.02,F0,LO,.24,.34,0xb3221f,Q.gloss,0,15)
    F.box(3.70,.10,F0,2.2,.78,.06,0xf1ece2,0,0,15);F.hang(m.gyozaTall,3.38,4.02,.20,1.86,.07,.012,.2)
    for(let i=0;i<3;i++)F.hang(m.gyozaPane,.74+i*.78,1.30+i*.78,.18,.86,.07,.012,.15)
    screen(F,s.oshoTv,.86,1.0,2.80,3.38,{lean:.22,turn:-.08});screen(F,s.oshoTv,3.36,1.06,2.80,3.41,{lean:.22,turn:.08})
    const c=2.02,v=-.42
    // 皿の上の焼き目のついた餃子と、黄色い円の店名。
    F.disc(c-.18,2.92,v+.10,.46,.62,.10,0xf7f3e6,Q.washi,1,{n:24});const bun=(x,y,l,z,a=0,q=1.02)=>{const n=mobile?4:7;for(let i=0;i<n;i++){const f=i/n*2-1,g=(i+1)/n*2-1,p=t=>[x+t*l*Math.cos(a)-.0,y+t*l*Math.sin(a)+.05*t*t],h=t=>l*q*Math.sqrt(Math.max(0,1-t*t*.96)),A=p(f),B=p(g);F.quad([[A[0],A[1]-h(f),z-.02],[B[0],B[1]-h(g),z-.02],[B[0],B[1]-h(g)*.35,z-.10],[A[0],A[1]-h(f)*.35,z-.10]],0xb5611f,Q.food,15);F.quad([[A[0],A[1]-h(f)*.35,z-.10],[B[0],B[1]-h(g)*.35,z-.10],[B[0],B[1]+.03,z],[A[0],A[1]+.03,z]],0x8a4316,Q.food,19)}}
    for(let i=0;i<5;i++)for(const k of [0,1])bun(c-.40+k*.42,3.44-i*.19+k*.015,.21,v+.02-i*.014)
    bun(c-.02,2.56,.44,v-.14,.20,.62)
    ;[[.30,3.52],[.46,3.22],[.54,2.90],[.58,2.56]].forEach(([x,y],i)=>{F.disc(c+x,y,v-.02*i,.18,.18,.26,0xf5cb16,Q.washi,1.04,{n:18,side:0xe0b010});F.hang(s.osho[i],c+x-.178,c+x+.178,y-.178,y+.178,v-.02*i,.008,1)})
    for(let i=0;i<4;i++)board(F,m.gyoza[[0,1,2,1][i]],.92+i*.62,.56,2.08,2.43,.02,.85)
  },
  K(F,b,s,m,mobile){
    stall(F,b,{fascia:0xb5201d,wall:0xe6dfe0,side:0xe9e4e2,ceil:0xeeeaea,seed:2,counter:[[.4,3.6,.92,WOOD,Q.wood,1,WOOD],[3.9,6.9,.92,WOOD,Q.wood,1,WOOD],[7.2,9.8,.92,WOOD,Q.wood,1,WOOD]]},mobile)
    F.box(b.w/2,.12,2.32,LO,b.w-.2,.2,0xeee6e6,Q.matte,0,15|32);F.box(8.0,-.02,3.02,3.62,4.6,.06,0xf4f1ea,0,0,63);F.hang(s.daiki,5.78,10.2,3.09,3.54,-.05,.008,.15)
    const c=4.4,v=-.52,y=2.98
    F.disc(c,y,v+.06,.74,.74,.20,0x2f62b4,Q.washi,1,{n:36,side:0x1f418c});F.disc(c,y,v+.052,.45,.45,.01,0xf3f8fb,Q.washi,1.1,{n:28,back:false});F.hang(s.maguro,c-.735,c+.735,y-.735,y+.735,v+.05,.006,1)
    // まぐろ。背は紺、腹は白。
    const N=mobile?8:14,fish=k=>{const x=-.80+1.52*k,r=.34*Math.max(.02,Math.sin(Math.PI*(.10+k*.86)))**.72*(1-.35*k);return [c+x,y+.16-.14*k,r]};for(let i=0;i<N;i++){const [x0,y0,r0]=fish(i/N),[x1,y1,r1]=fish((i+1)/N);for(let j=0;j<8;j++){const w=j/8*Math.PI*2,z=(j+1)/8*Math.PI*2,p=(x,yy,r,a)=>[x,yy+Math.sin(a)*r,v-.14-Math.cos(a)*r*.55];F.quad([p(x0,y0,r0,w),p(x1,y1,r1,w),p(x1,y1,r1,z),p(x0,y0,r0,z)],Math.sin((w+z)/2)>.2?0x243f86:0xf1f4f2,Q.washi,1)}}
    const e=fish(1);plate(F,[[e[0]-.05,e[1]],[e[0]+.22,e[1]+.30],[e[0]+.12,e[1]],[e[0]+.20,e[1]-.28]],v-.16,.05,0x243f86,{m:.95});plate(F,[[c-.12,y+.40],[c+.02,y+.60],[c+.24,y+.36]],v-.16,.05,0x243f86,{m:.95});plate(F,[[c+.06,y-.02],[c+.62,y+.20],[c+.26,y-.10]],v-.38,.04,0xdfe6ea,{m:.95})
    for(const [l,r] of [[.5,3.5],[4.0,6.8],[7.3,9.7]]){F.hang(m.fish,l+.3,r-.3,.18,.74,.07,.012,.12);F.hang(m.price,l+.2,r-.2,.80,.90,.0,.012,0)}
    // 冷蔵の平台と、包装した品。
    for(const [l,r] of [[.5,3.5],[4.0,6.8]]){F.box((l+r)/2,1.35,F0,1.05,r-l,.8,0xe4e6e6,Q.gloss,0,15|16);for(let i=0;i<(mobile?6:12);i++)F.box(l+.2+i*(r-l-.4)/(mobile?6:12),1.2+.25*(i%2),1.05,1.11,.19,.14,pick([0xc8383a,0xe88a5a,0xf2efe6,0x25262a],i*3),Q.gloss,0,1|2|8|16)}
    for(let i=0;i<8;i++)F.cyl(1+i*1.2,.75,2.36,2.5,.075,.05,0xf6f3ee,Q.matte,0,8,2),F.box(1+i*1.2,.75,2.345,2.355,.10,.10,0xfff2dc,Q.glow,1.4,32)
  },
  L(F,b,s,m,mobile){
    // 店名の掲示と中の写真がないため、幕板と台だけの無地の区画にとどめる。
    stall(F,b,{fascia:0x2a2829,wall:0xd5d2ca,seed:3,counter:[[.3,3.3,1.0,0xd9d4c8,Q.panel,1.0,WOOD]]},mobile)
  },
  M(F,b,s,m,mobile){
    stall(F,b,{fascia:0xe9e3d6,wall:0xe6e1d6,side:0xe6e1d6,ceil:0xe8e4da,seed:0,hood:0,counter:[[5.6,7.4,1.0,WOOD,Q.wood,1,WOOD]]},mobile)
    F.hang(s.pan,2.3,5.97,3.26,3.65,0,.010,.1)
    // 白黒の縞の庇と、生成りの円い提灯。
    for(let i=0,n=22;i<n;i++){const x=.15+i*(b.w-.3)/n,q=x+(b.w-.3)/n;F.quad([[x,2.52,-.62],[q,2.52,-.62],[q,3.06,-.01],[x,3.06,-.01]],i%2?0x1c1b1d:0xf0ece2,Q.cloth);F.quad([[x,2.38,-.62],[q,2.38,-.62],[q,2.52,-.62],[x,2.52,-.62]],i%2?0x1c1b1d:0xf0ece2,Q.cloth)}
    for(let i=0;i<6;i++){const u=.9+i*1.28;lathe(F,u,2.08,-.30,[[.10,0],[.13,.03],[.13,.27],[.10,.30]],1,0xf8e7c0,Q.washi,1.05,10);F.rod([u,2.38,-.30],[u,2.70,-.30],.006,0x2a2a2a,0,0,3)}
    // 木のパン棚。段ごとに籠とパン。
    for(const [l,r] of [[.3,2.85],[3.0,5.45]]){for(const x of [l,r])F.box(x,.36,F0,1.62,.05,.62,WOOD,Q.wood,1,15|16);for(let k=0;k<4;k++){const y=.38+k*.37,z=.10+k*.10;F.box((l+r)/2,z+.26,y,y+.03,r-l,.46,WOOD,Q.wood,0,63);F.hang(m.bread,l+.05,r-.05,y-.07,y+.02,z+.03,.008,0);const n=mobile?6:11;for(let i=0;i<n;i++){const u=l+.16+i*(r-l-.3)/(n-1),q=rnd(i+k*13+l*7);F.ball(u,y+.075,z+.22+.08*(i%2),.085+.02*q,.05+.02*rnd(i*3+k),.075+.04*q,pick([0xd99a45,0xc67c2c,0xe6b867,0xb96a24],i*5+k),Q.food,14,7,4,q*3)}}F.box((l+r)/2,.60,F0,1.66,r-l,.03,0xd9b98a,Q.wood,1,5)}
  }
}
// 万博えびす。運営の場内図と、高卓越しの遠景写真1枚で分かる、明るい背面・赤い提灯・花・紅白の小屋根だけ。
function festival(F,b,mobile){
  const {w,d}=b
  F.box(w/2,d/2,F0,.18,w,d,0x6b4a31,Q.wood,0,15|16);F.quad([[.05,.18,d-.05],[w-.05,.18,d-.05],[w-.05,3.1,d-.05],[.05,3.1,d-.05]],0xf2d9a6,Q.washi,.92)
  for(const u of [.06,w/2,w-.06])F.box(u,d-.12,F0,3.2,.12,.12,DARKWOOD,Q.wood,1,15);for(const y of [2.0,3.14])F.box(w/2,d-.12,y,y+.10,w,.12,DARKWOOD,Q.wood,0,63)
  for(const u of [.10,w-.10])F.box(u,.12,F0,3.0,.12,.12,DARKWOOD,Q.wood,1,15);F.box(w/2,.12,2.95,3.08,w,.12,DARKWOOD,Q.wood,0,63)
  for(let i=0;i<9;i++){const u=.55+i*(w-1.1)/8;lathe(F,u,2.52,.12,[[.07,0],[.14,.06],[.155,.16],[.14,.27],[.07,.33]],1,0xe03a26,Q.washi,1.02,mobile?8:12);F.rod([u,2.85,.12],[u,2.95,.12],.006,0x2a2a2a,0,0,3)}
  // 紅白の幕を張った小屋根。
  for(const c of [1.9,5.1]){for(let i=0;i<12;i++){const x=c-1.2+i*.2;F.quad([[x,2.05,.55],[x+.2,2.05,.55],[x+.2,2.42,1.3],[x,2.42,1.3]],i%2?0xf4efe6:0xc92a20,Q.cloth);F.quad([[x,1.90,.55],[x+.2,1.90,.55],[x+.2,2.05,.55],[x,2.05,.55]],i%2?0xf4efe6:0xc92a20,Q.cloth)}
    for(const x of [c-1.15,c+1.15])F.box(x,.60,.18,2.05,.06,.06,WOOD,Q.wood,1,15);F.box(c,.85,.18,.95,2.3,.6,0xb3221f,Q.cloth,0,15);F.box(c,.85,.95,.98,2.4,.7,WOOD,Q.wood,0,63)}
  for(let i=0;i<(mobile?22:52);i++){const u=.2+rnd(i*3)*(w-.4),y=2.62+.42*rnd(i*7);F.ball(u,y,d-.32-.2*rnd(i),.09,.08,.07,[0xf0a0b8,0xf7c9d4,0xe77f9f][i%3],Q.cloth,0,6,4)}
}
export function stalls(B,p,q,s,m,fx,mobile){
  const own=new Set(Object.values(m).flatMap(v=>Array.isArray(v[0])?v:[v]))
  for(const b of shops){
    // 品書きは q、看板は p の画像に入っている。
    const F=frame(B,p,b),w=Math.cos(b.a),e=Math.sin(b.a),sheet=r=>own.has(r)?q:p
    F.hang=(r,u0,u1,l,h,v,off=.012,glow=0,level=1)=>sheet(r).hang(r,F.at(u0,v),F.at(u1,v),l,h,off,glow,level,1)
    F.both=(r,u0,u1,l,h,v,off=.012,glow=0,level=1)=>sheet(r).both(r,F.at(u0,v),F.at(u1,v),l,h,off,glow,level)
    F.sheet=(r,c,glow=0,level=1)=>sheet(r).lay(r,c.map(([u,y,v])=>{const o=F.at(u,v);return [o[0],y,o[1]]}),[e,0,-w],glow,level)
    make[b.id](F,b,s,m,mobile)
    const c=F.at(b.w/2,.25);fx?.under(c[0],F0+.004,c[1],b.w*.5+.1,.55,.42,b.a)
  }
  const F=frame(B,p,ebisu);festival(F,ebisu,mobile)
}
