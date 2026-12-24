// C12 タイ館の各室。順路は 広間 → 上映室 → 100公衆衛生 → 1000医療施設 → 10000料理 → 未来食品と厨房 → 100000物販 → 1000000の微笑み。
// 位置は1階平面図、立面は会期中の来場者写真と2025年4〜10月の映像。推定した寸法は 調査/返却/根拠.md に分けて記す。
import {FLOOR,mirror,ceiling,LOBBY,passage,table,gates,massage} from './hall-c12-plan.js'
import {noise,rgb,mix,facing,MATTE,PLANK,EPOXY,VENEER,RIBS,GLOW,TILES,METAL,CLOTH,WEAVE} from './hall-c12-kit.js'

const lime=0x8fb51c,limeIn=0xc3dd2c,navy=0x1c2b63,navyIn=0x3f5da8,ink=0x1b2550,white=0xf3f2ee,oak=0xd2a878,pine=0xdcb886,laminate=0xd7b78c,steel=0xb9bdc0,black=0x17181b
const wood=0x9a7350,taupe=0xb79c7f,plaster=0xe6e3dc,concrete=0xb8b2a6,deck=0x5d5544,beam=0x8c7f64

export function rooms({batch,print,mobile}){
 const zones=[],fine=mobile?10:16
 function zone(name){
  const ok=batch(name+'の造作'),pen=batch(name+'の掲示','ink'),air=batch(name+'の透明部材','glass')
  const z={ok,ink:pen,air,name,face:(o,r,bend)=>facing(o,r,{ok,ink:pen,air,print},bend),finish(){return [ok.finish(),pen.finish(),air.finish()].filter(Boolean)}}
  zones.push(z);return z
 }
 // 天井なりに上端が曲がる壁。
 function tall(ok,a,b,low,c,kind=0,glow=0,top=(u,d)=>ceiling(u,d),n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.3))){
  for(let i=0;i<n;i++){
   const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],q=p(i/n),r=p((i+1)/n)
   if(Math.max(top(...q),top(...r))>low)ok.wall(q,r,low,top,c,kind,glow)
  }
 }
 function roof(ok,d0,d1,east,c,b,step=3.6){
  const nd=Math.max(1,Math.round((d1-d0)/3.6))
  for(let j=0;j<nd;j++){
   const p=d0+(d1-d0)*j/nd,q=d0+(d1-d0)*(j+1)/nd
   for(let i=0;i<10;i++){
    const at=(k,d)=>{const m=mirror(d)+.04,u=m+(east-m)*k/10;return [u,ceiling(u,d),d]}
    ok.quad(at(i,p),at(i+1,p),at(i+1,q),at(i,q),c)
   }
  }
  // 屋根なりの梁と、棟方向の細い母屋。
  if(!b)return
  for(let d=Math.ceil(d0/step)*step;d<d1-.2;d+=step)for(let i=0;i<10;i++){
   const m=mirror(d)+.06,at=(k,o,h)=>{const u=m+(east-m)*k/10;return [u,ceiling(u,d)-h,d+o]}
   ok.quad(at(i,-.09,.34),at(i+1,-.09,.34),at(i+1,.09,.34),at(i,.09,.34),b)
   for(const o of [-.09,.09])ok.quad(at(i,o,.34),at(i+1,o,.34),at(i+1,o,0),at(i,o,0),b)
  }
  for(let u=east-1.6;u>mirror(d1)+1;u-=1.7){
   const a=Math.max(d0,u<mirror(d0)?-u/.10638+.3:d0)
   if(d1-a>1)ok.pipe([u,ceiling(u,a)-.07,a],[u,ceiling(u,d1)-.07,d1],.045,b,0,4,.045,false)
  }
 }
 const ground=(ok,d0,d1,east,c,kind)=>ok.quad([mirror(d0),FLOOR,d0],[east,FLOOR,d0],[east,FLOOR,d1],[mirror(d1),FLOOR,d1],c,kind)
 // 鏡壁の室内側。戸口・窓の位置は抜く。
 function west(ok,d0,d1,low,c,kind=0){tall(ok,[mirror(d0)+.05,d0],[mirror(d1)+.05,d1],low,c,kind)}
 const spot=(ok,u,y,d,tu,td)=>{const L=Math.hypot(tu-u,1.6,td-d),e=[u+(tu-u)/L*.17,y-.26,d+(td-d)/L*.17];ok.pipe([u,y+.10,d],[u,y-.05,d],.018,black,0,5);ok.pipe([u,y-.05,d],e,.042,black,0,8,.055);ok.pipe(e,[e[0],e[1]-.006,e[2]],.042,0xfff2d8,GLOW,8,.042,true,1.7)}
 function track(ok,a,b,n,aim){
  ok.pipe([a[0],a[1],a[2]],[b[0],b[1],b[2]],.022,black,0,4)
  for(let i=0;i<n;i++){const t=(i+.5)/n,p=a.map((v,k)=>v+(b[k]-v)*t);spot(ok,p[0],p[1]-.09,p[2],p[0]+aim[0],p[2]+aim[1])}
 }
 const duct=(ok,p,r=.17)=>{for(let i=1;i<p.length;i++)ok.pipe(p[i-1],p[i],r,steel,METAL,10,r,true)}
 function exitSign(F,s,y,out=.05){F.block(s-.24,y-.09,.48,.19,0,out,white,GLOW,.5);F.image('非常口',s-.235,y-.086,.47,.183,out+.004,white,.9)}
 // 両開きの戸。leaf は壁から開いた戸の向き（+で手前）。
 function doorway(z,F,s,w,h,c,leaf,depth=.33){
  F.block(s-.06,0,.06,h+.06,-depth,.02,c);F.block(s+w,0,.06,h+.06,-depth,.02,c);F.block(s-.06,h,w+.12,.07,-depth,.02,c)
  if(!leaf)return
  for(const side of [0,1]){
   const x=side?s+w-.02:s+.02,a=F.at(x,FLOOR,leaf>0?.03:-depth-.02),b=F.at(x,FLOOR,leaf>0?.03+w/2-.03:-depth-w/2+.01)
   z.ok.wall([a[0],a[2]],[b[0],b[2]],FLOOR+.01,h-.01,c)
   const g=F.at(x+(side?-.05:.05),1.05,leaf>0?w/2-.16:-depth-w/2+.18);z.ok.pipe([g[0],.75,g[2]],[g[0],1.55,g[2]],.014,steel,METAL,6)
  }
 }

 // ── 展示箱と中身 ──────────────────────────────
 function goods(z,F,s,y,out,list,w){
  for(const [k,x,h,a,b,q=1] of list){
   const S=s+x*w,p=(ds,dy,o=0)=>F.at(S+ds,y+dy,out+o)
   if(k==='b'){const r=h*.17*q;z.ok.pipe(p(0,0),p(0,h*.74),r,a,0,9);z.ok.pipe(p(0,h*.74),p(0,h*.80),r,a,0,9,r*.5);z.ok.pipe(p(0,h*.80),p(0,h),r*.62,b,0,8)}
   else if(k==='c'){F.block(S-h*.28*q,y,h*.56*q,h,out-h*.14,out+h*.14,a);F.rect(S-h*.24*q,y+h*.10,h*.48*q,h*.34,out+h*.143,b)}
   else if(k==='t'){const g=p(0,h*.12),e=p(0,h);z.ok.pipe(p(0,0),g,h*.13,b,0,8);z.ok.pipe(g,e,h*.15,a,0,8,h*.03)}
   else if(k==='j'){const r=h*.32*q;z.ok.pipe(p(0,.008),p(0,h*.62),r*.92,a,0,9);if(b)for(let i=0;i<5;i++){const v=F.at(S+r*.55*Math.cos(i*1.26),y+h*.64,out+r*.55*Math.sin(i*1.26));z.ok.orb(v[0],v[1],v[2],r*.30,b,0,6)}z.air.pipe(p(0,0),p(0,h),r,0xdfeaf0,0,10,r,false,.10)}
   else if(k==='p'){F.block(S-h*.33*q,y,h*.66*q,h,out-.02,out+.02,a);F.rect(S-h*.24*q,y+h*.30,h*.48*q,h*.42,out+.023,b)}
   else if(k==='o'){for(let i=0;i<9;i++){const t=i*2.4,m=h*.16*Math.sqrt(i),v=F.at(S+m*Math.cos(t),y+h*.20,out+m*.7*Math.sin(t));z.ok.orb(v[0],v[1],v[2],h*.17,i%3?a:b,0,6)}}
   else if(k==='s'){const A=p(-h*q,h*.5,-.07),B=p(h*q,h*.5,-.07),C=p(h*q,h*.5,.06),D=p(-h*q,h*.5,.06);z.air.quad(A,B,C,D,0xe4eef4,0,.16);const E=p(-h*q,0,.06),G=p(h*q,0,.06);z.air.quad(E,G,C,D,0xe4eef4,0,.16)}
   else if(k==='h'){const v=p(0,h*.62),e=p(h*.10,h*.22);z.ok.orb(v[0],v[1],v[2],h*.38,a,0,10);z.ok.orb(e[0],e[1],e[2],h*.21,b,0,8);z.ok.pipe(p(0,0),p(0,h*.3),h*.12,b,0,7)}
   else if(k==='f'){z.ok.pipe(p(0,.01),p(0,h*.34),h*.27,b,0,10,h*.19);z.air.pipe(p(0,0),p(0,h*.72),h*.32,0xe2edf2,0,12,h*.09,false,.12);z.air.pipe(p(0,h*.72),p(0,h),h*.09,0xe2edf2,0,8,h*.09,false,.12)}
  }
 }
 // 前縁と奥行きのある箱。case は照らした棚、shut は閉じた箱、lit は色や写真の灯る箱。
 function cabinet(z,F,s,y,w,h,o={}){
  const {tone='L',type='shut',depth=.36,base=.0,items,card,ban,lit,rim=.026}=o
  const c=tone==='L'?lime:navy,inside=tone==='L'?limeIn:navyIn
  if(type==='shut'){F.block(s,y,w,h,base,depth,c);const e=.03;F.rect(s+e,y+e,w-2*e,h-2*e,depth-.012,mix(c,0,.16));for(const [a,b,p,q] of [[s,y,w,e],[s,y+h-e,w,e],[s,y,e,h],[s+w-e,y,e,h]])F.rect(a,b,p,q,depth+.001,c);return}
  if(type==='lit'){
   F.block(s,y,w,h,base,depth,c,0,0,false);F.rect(s,y,w,h,depth-.02,c)
   F.rect(s+rim,y+rim,w-2*rim,h-2*rim,depth-.012,lit?.[0]??0xe9eef2,GLOW,lit?.[1]??.75);return
  }
  F.block(s,y,w,h,base,depth,c,0,0,false)
  for(const [a,b,p,q] of [[s,y,w,rim],[s,y+h-rim,w,rim],[s,y+rim,rim,h-2*rim],[s+w-rim,y+rim,rim,h-2*rim]])F.rect(a,b,p,q,depth,mix(c,0,.12))
  const g=tone==='L'?.62:.42,l=s+rim,r=s+w-rim,b=y+rim,t=y+h-rim,back=base+.02,P=F.at
  F.rect(l,b,r-l,t-b,back,inside,0,g)
  z.ok.quad(P(l,b,back),P(r,b,back),P(r,b,depth),P(l,b,depth),inside,0,g*.95);z.ok.quad(P(l,t,back),P(r,t,back),P(r,t,depth),P(l,t,depth),inside,0,g*.55)
  for(const x of [l,r])z.ok.quad(P(x,b,back),P(x,b,depth),P(x,t,depth),P(x,t,back),inside,0,g*.72)
  F.rect(l+.02,t-.020,r-l-.04,.018,depth-.03,0xfffbe6,GLOW,1.9)
  if(items)goods(z,F,l,b,back+(depth-back)*.42,items,r-l)
  if(card){const k=Math.min(.21,(r-l)*.52);F.block(l+(r-l)*.10,b+.004,k,.062,depth-.085,depth-.078,0xd8d6cc);F.text(card,l+(r-l)*.10+.007,b+.012,.044,{c:0x25262e,out:depth-.075,max:k-.016})}
  if(ban)F.image('接触',l+(r-l)*ban,b+(t-b)*.70,.062,.072,back+.006,white,.8)
 }
 // 積んだ箱の壁。観察した配列（番号付き）は座標のまま、残りは同じ寸法・色の閉じた箱と灯る箱で積む。
 function pile(z,F,s0,s1,y0,y1,seed,o={}){
  const r=noise(seed);let y=y0,row=0
  while(y<y1-.14){
   const h=Math.min(y1-y,.30+.22*r());let s=s0-(row%2?.0:.0)
   while(s<s1-.12){
    let w=Math.min(s1-s,.28+.40*r());if(s1-s-w<.16)w=s1-s
    const p=r(),depth=.18+.24*r(),hh=h*(p>.82?.86:1)
    const tone=r()>.52?'N':'L'
    if(p<(o.lit??.52)){const c=[[0x1f3fe0,.62],[0x9fe024,.72],[0xe9ea5a,.80],[0x1f3fe0,.62],[0xdfe8ee,.80],[0x7fb7d6,.62]][Math.floor(r()*6)];cabinet(z,F,s,y,w,hh,{tone,type:'lit',depth,lit:c})}
    else cabinet(z,F,s,y,w,hh,{tone,depth})
    s+=w
   }
   y+=h;row++
  }
 }
 // 写真1280pxを1.64mとして写した棚の群。
 const crowd=(z,F,s,y,list,k=1/780,H=1280)=>{for(const [x,v,w,h,o] of list)cabinet(z,F,s+x*k,y+(H-v-h)*k,w*k,h*k,o)}
 const amla=0xb9c04a,caps=0xc8a468
 const groupA=[
  [0,150,115,230,{tone:'N',type:'case',depth:.30,items:[['b',.35,.13,0xf4f1e8,0x4fb06a],['j',.8,.11,caps,0xb98d50]]}],
  [115,80,265,380,{tone:'N',type:'case',depth:.40,items:[['f',.45,.16,0,0x4f7f3a],['j',.72,.13,0x2f57a8,0xe8c93a]],ban:.78}],
  [360,0,400,330,{type:'case',depth:.36,items:[['b',.36,.23,0xe9e4cf,0x1b1a1c],['b',.50,.15,0xe9e4cf,0x1b1a1c],['b',.68,.24,0xe9e4cf,0x1b1a1c],['j',.90,.26,0xd9a83e,0xe2c06a]]}],
  [770,0,400,365,{tone:'N',depth:.30}],
  [0,380,260,270,{type:'case',depth:.38,items:[['t',.20,.14,0xeef2e6,0x3b9b55],['t',.45,.14,0xdff0e2,0x3b9b55],['t',.70,.14,0xf2dcae,0xd9872c]],card:'札2'}],
  [395,350,360,340,{tone:'N',type:'case',depth:.32,items:[['b',.20,.15,0x8c5a24,0xd8b04a],['f',.46,.25,0,amla],['o',.46,.20,amla,0x9fae3a],['b',.80,.16,0x7a3f1c,0xd8b04a]],card:'札1'}],
  [735,365,400,340,{type:'case',depth:.34,items:[['b',.20,.14,0xf3efe2,0xf3efe2],['b',.36,.14,0xd9582c,0xf3efe2],['c',.62,.15,0xf0d98a,0xd98a2c],['c',.84,.15,0xf0d98a,0xc9472c]],ban:.80}],
  [0,660,560,600,{type:'case',depth:.62,items:[['c',.36,.20,0xf4f2ea,0x5a9a3c],['b',.60,.11,0xf4f2ea,0x5a9a3c],['j',.86,.26,0x3f6b2c,0x5d8a3a],['p',.48,.09,0xb4692a,0xd08a3e]],ban:.74}],
  [580,690,410,490,{tone:'N',type:'lit',depth:.30,lit:[0x8f9a4a,.40]}],
  [1000,700,300,370,{tone:'N',type:'case',depth:.34,items:[['c',.24,.12,0x6fbf4a,0xe9e4cf],['c',.50,.12,0x6fbf4a,0xe9e4cf],['j',.84,.19,amla,amla]],card:'札1'}]]
 const groupB=[
  [70,0,180,370,{tone:'N',type:'lit',depth:.26,lit:[0x55424a,.4]}],
  [300,0,570,330,{type:'case',depth:.40,items:[['c',.22,.24,0xf0e2bc,0x3b8a45],['c',.36,.23,0xf0e2bc,0x3b8a45],['c',.60,.15,0xe9c04a,0x4a94c4],['b',.76,.18,0xf2efe4,0x2a2a2e],['b',.94,.15,0x5a2d1c,0x1b1a1c]]}],
  [890,0,390,300,{tone:'N',type:'case',depth:.40,items:[['b',.26,.17,0xefe9da,0x4fb06a],['j',.76,.17,caps,0xb98d50]],card:'札5'}],
  [100,370,350,290,{type:'case',depth:.42,items:[['j',.86,.15,0xd88c3a,0]],ban:.55}],
  [455,320,350,370,{tone:'N',type:'case',depth:.36,items:[['c',.28,.14,0xeef0f4,0x4a68b0],['c',.52,.12,0xdbe3a0,0x8fae4a],['t',.78,.13,0xeef0f4,0x24356a],['t',.94,.12,0xeef0f4,0x24356a]],card:'札4',ban:.62}],
  [810,305,470,400,{type:'case',depth:.40,items:[['t',.20,.18,0xeaf4ea,0x3b9b55],['t',.40,.18,0xd5f0dc,0x3b9b55],['t',.60,.18,0xf0c890,0xd9872c],['t',.80,.18,0xeaf4ea,0x3b9b55],['c',.24,.05,0xe0762c,0x4c9a3c,3]],card:'札2',ban:.50}],
  [85,660,320,310,{tone:'N',type:'case',depth:.40,items:[['j',.36,.15,caps,0xb98d50],['b',.62,.15,0x1f1c1c,0x1f1c1c],['b',.82,.11,0xf0ece0,0xf0ece0]],ban:.1}],
  [405,690,300,290,{tone:'N',type:'case',depth:.34,items:[['c',.32,.15,0xf0ba3a,0xf4f1e8],['b',.46,.12,0xf4f1e8,0xf0ba3a],['b',.80,.14,0x57732c,0xf0ca3a]]}],
  [705,700,480,470,{tone:'N',type:'case',depth:.36,items:[['s',.18,.12,0,0,.9],['c',.46,.20,0x3f8a35,0x1b1a1c,1.3],['t',.72,.21,0xf2f1ea,0x3f8a35],['c',.90,.12,0x4c6b3a,0xd8d3b8],['j',.52,.24,0x7fb54a,0]],card:'札2'}],
  [0,860,95,190,{type:'case',depth:.36,items:[['b',.5,.12,0xe8c04a,0x1b1a1c]]}],
  [150,975,200,240,{type:'case',depth:.38,items:[['c',.4,.08,0xe89a3a,0xf4f1e8],['s',.5,.06]]}],
  [355,955,310,325,{tone:'N',type:'case',depth:.46,items:[['b',.55,.17,0xf4efe2,0x4fb06a],['o',.62,.10,0xc08a4a,0xa8743a]]}],
  [700,1100,440,180,{type:'lit',depth:.42,lit:[0x9fb0d8,.7]}]]
 const groupC=[
  [0,0,210,440,{type:'case',depth:.34,items:[['p',.42,.24,0xeee4c8,0xc9b48a],['c',.88,.16,0x3a8ac0,0xeef0f4]]}],
  [235,20,540,410,{tone:'N',type:'case',depth:.36,items:[['p',.42,.27,0xe98f6a,0x7a4aa0],['o',.84,.30,0x1c1c20,0xf4f1ec],['s',.36,.10]],card:'札3'}],
  [780,0,500,420,{type:'case',depth:.34,items:[['b',.34,.13,0xf0b92c,0xf4f1e8],['b',.64,.13,0xf0b92c,0xf4f1e8],['o',.86,.12,0x9a6a34,0x8a5a2a],['j',.44,.06,0xd9542c,0]],ban:.2}],
  [0,460,65,270,{tone:'N',depth:.36}],
  [70,440,590,470,{type:'case',depth:.40,items:[['c',.44,.20,0x7f8a5c,0x9aa574,1.4],['b',.46,.18,0xf2f1ec,0xf2f1ec],['b',.53,.18,0xf2f1ec,0xf2f1ec],['c',.66,.13,0xeef0ea,0x7fae4a],['f',.84,.22,0,0xc28a3a],['c',.80,.06,0x3f4a34,0xb9c48a,2.6]],card:'札3',ban:.62}],
  [670,430,600,530,{tone:'N',type:'case',depth:.38,items:[['c',.24,.21,0xf2b13a,0xf4efe2],['t',.14,.18,0xefb23a,0x9a6a2a],['c',.44,.21,0xf0ead8,0xe0a83a],['t',.32,.21,0xf2efe6,0xe0a83a],['c',.64,.15,0xf4f2ee,0xb8443c],['c',.86,.20,0xf4f2ee,0xb8443c,1.2]],ban:.54}],
  [0,780,130,360,{tone:'N',type:'case',depth:.34,items:[['p',.4,.12,0x8a2a7a,0xe8c04a],['j',.8,.13,0xb0308a,0]]}],
  [170,870,350,400,{tone:'N',type:'case',depth:.36,items:[['b',.30,.12,0xf2f1ec,0xf2f1ec],['b',.42,.12,0xf2f1ec,0xf2f1ec],['b',.54,.12,0xf2f1ec,0xf2f1ec],['c',.76,.12,0x9ac04a,0x3f7a35],['b',.92,.12,0xf2f1ec,0xf2f1ec]],card:'札3'}],
  [525,920,740,360,{type:'case',depth:.46,items:[['s',.46,.12,0,0,.5],['f',.42,.24,0,0x5a9a3c],['c',.42,.13,0xf2efe0,0x4c7a3a],['c',.88,.12,0xf0a83a,0xf6efe0,1.4]]}]]
 const groupD=[
  [44,0,594,473,{tone:'N',type:'case',depth:.40,items:[['b',.50,.15,0x17181b,0x17181b],['j',.72,.17,0x3a2a1c,0]],ban:.06}],
  [660,0,396,418,{type:'case',depth:.40,items:[['c',.35,.14,0xe9e2c4,0x4a94c4],['c',.55,.18,0xe9e2c4,0xc9b48a],['t',.72,.15,0xd9e8f2,0x3a7ac0]]}],
  [22,440,473,517,{type:'case',depth:.46,items:[['b',.44,.10,0xf2ead2,0xeee4c8,1.5],['b',.50,.22,0xf2ead2,0xe2cfa0,.8],['o',.40,.14,0xf2ead2,0xe8dcb8]],ban:.06}],
  [594,473,341,308,{tone:'N',type:'case',depth:.30,items:[['b',.3,.12,0xe6e9ee,0x2b3f77],['b',.5,.13,0xe6e9ee,0x2b3f77],['b',.75,.07,0x17181b,0x17181b,1.6]]}],
  [924,418,341,330,{tone:'N',type:'case',depth:.30,items:[['o',.4,.10,0xe0b04a,0xd9a03a],['b',.75,.10,0x17181b,0xd8a02c,1.4]]}],
  [44,836,572,444,{tone:'N',type:'case',depth:.44,items:[['c',.30,.15,0xeef0f2,0x24356a],['s',.36,.10,0,0,.8]]}],
  [616,891,264,389,{type:'lit',depth:.42,lit:[0xa9cfe4,.8]}]]

 // ── 広間 ──────────────────────────────────
 {
  const z=zone('広間'),{ok}=z,E=8.90,d0=54.52,d1=61.74
  ground(ok,54.05,d1,E+.06,oak,PLANK);roof(ok,d0,d1-.03,E,0xd9d6cd,beam,3.2)
  // 鏡壁側。裏方への戸は閉じたまま。
  west(ok,56.12,d1,0,plaster);west(ok,d0,54.6,0,plaster);west(ok,54.6,56.12,2.35,plaster);ok.wall([mirror(54.6)+.03,54.6],[mirror(56.12)+.03,56.12],0,2.35,0xcfcdc6)
  const W=z.face([5.70,d0],[-1,0])
  // 大画面と左右の木の袖。画面3.71m、袖は平面図の壁厚の切替位置。
  W.block(0,0,1.33,4.95,0,.10,taupe,VENEER);W.block(5.04,0,1.45,5.75,0,.10,taupe,VENEER);W.block(1.33,4.42,3.71,.90,0,.10,taupe,VENEER)
  W.block(1.33,.10,3.71,4.32,0,.06,black);W.block(1.33,0,3.71,.10,0,.10,taupe,VENEER)
  W.image('大画面',1.36,.13,3.65,4.26,.066,white,.86)
  for(let i=1;i<7;i++)W.rect(1.36+i*.5214,.13,.003,4.26,.068,black);for(let i=1;i<5;i++)W.rect(1.36,.13+i*.852,3.65,.003,.068,black)
  // 袖の上端を照らす細い灯り。
  for(const s of [1.24,5.05])W.rect(s,.35,.028,4.05,.102,0xffd79a,GLOW,.95)
  W.letters('10',5.30,3.72,.62,{t:.24,a:.10,b:.145,c:lime,side:0x6d8d18,gap:.12})
  W.text('魅力タイ',5.26,3.08,.44,{c:white,out:.112,max:1.10});W.text('魅力日',5.26,2.70,.26,{c:white,out:.112,max:1.08})
  W.letters('ENCHANTMENTS',5.27,2.46,.108,{t:.19,gap:.10,a:.10,b:.118,c:white});W.letters('OF THAILAND',5.27,2.28,.108,{t:.19,gap:.10,a:.10,b:.118,c:white})
  // 上の白壁。
  tall(ok,[5.70,d0],[4.37,d0],4.95,plaster);tall(ok,[4.37,d0],[.66,d0],5.32,plaster);tall(ok,[.66,d0],[-.79,d0],5.75,plaster)
  tall(ok,[-.79,d0],[-2.93,d0],2.55,plaster);tall(ok,[-2.93,d0],[-5.76,d0],0,plaster);tall(ok,[7.84,d0],[5.70,d0],2.55,plaster);tall(ok,[E,d0],[7.84,d0],0,plaster)
  doorway(z,z.face([-.79,d0],[-1,0]),0,2.14,2.5,white,-1);doorway(z,z.face([7.84,d0],[-1,0]),0,2.14,2.5,white,-1)
  // 妻のガラス際の丸柱と、仕切りの帯。
  for(const u of [-2.17,3.46])ok.pipe([u,FLOOR,61.14],[u,ceiling(u,61.14),61.14],.11,white,0,14)
  const poles=[-.35,1.05,2.45,3.85,5.2];for(const [i,u] of poles.entries()){ok.pipe([u,FLOOR,55.76],[u,FLOOR+.02,55.76],.16,steel,METAL,14);ok.pipe([u,FLOOR,55.76],[u,.96,55.76],.028,black,0,8);if(i)ok.box(poles[i-1],u,.87,.92,55.755,55.765,0x2a2b30)}
  track(ok,[-1.5,4.75,57.1],[7.2,3.9,57.1],7,[0,-1.6])
  duct(ok,[[-3.4,7.6,56.6],[1.2,6.05,56.6],[5.2,4.55,56.6]],.19)
  for(const u of [-1.6,1.1,3.8]){const y=ceiling(u,55.2)-.42;ok.box(u-.42,u+.42,y,y+.14,55.05,55.35,white);ok.box(u-.38,u+.38,y-.006,y,55.1,55.3,0x53575b)}
 }
 // ── 上映室 ─────────────────────────────────
 {
  const z=zone('上映室'),{ok}=z,E=10.65,d0=39.43,d1=54.18,w=-4.03,dark=0x1d1e22,screen=[1,1,1]
  ok.quad([w,FLOOR,39.12],[E,FLOOR,39.12],[E,FLOOR,d1+.02],[w,FLOOR,d1+.02],0x202126,EPOXY)
  roof(ok,d0,d1,E,0x1f2024,0x2a2b30,3.7)
  tall(ok,[w,d0],[w,d1],0,screen,TILES,.95)
  // 北・南の壁も投影面。戸口の上は連続する。
  const n=[[w,-2.93,0],[-2.93,-.79,2.55],[-.79,5.7,0],[5.7,7.84,2.55],[7.84,E,0]],s=[[w,-2.89,0],[-2.89,-.77,2.55],[-.77,1.41,0],[1.41,3.55,2.55],[3.55,5.72,0],[5.72,7.87,2.55],[7.87,E,0]]
  for(const [a,b,y] of n)tall(ok,[a,d1],[b,d1],y,screen,TILES,a>4?.42:.8)
  for(const [a,b,y] of s)tall(ok,[b,d0],[a,d0],y,screen,TILES,a>4?.42:.8)
  tall(ok,[E,d1],[E,d0],0,dark)
  // 壁から突き出す映像の箱。平面図の三角形、下端は人の頭上に浮く。
  const p=[-3.95,50.29],a=[-.78,46.79],q=[-3.95,43.32],b=2.22,t=5.76
  for(const [F,L] of [[z.face(a,[p[0]-a[0],p[1]-a[1]]),4.72],[z.face(q,[a[0]-q[0],a[1]-q[1]]),4.70]]){
   F.block(0,b,L,t-b,-.05,0,black);F.rect(.05,b+.05,L-.10,t-b-.10,.006,screen,TILES,1.5)
   for(const [x,y,m,h] of [[0,b,L,.045],[0,t-.045,L,.045],[0,b,.045,t-b],[L-.045,b,.045,t-b]])F.rect(x,y,m,h,.012,0xe0c56a,0,.35)
   F.rect(.5,b+.42,L-1.0,.62,.010,0x17120f,GLOW,.55);F.text('ようこそ',L/2,b+.46,.52,{c:white,out:.016,glow:1.1,align:.5,max:L-1.2})
  }
  ok.tri([p[0],b,p[1]],[a[0],b,a[1]],[q[0],b,q[1]],0x0f1013);ok.tri([p[0],t,p[1]],[a[0],t,a[1]],[q[0],t,q[1]],0x0f1013)
  // 投影機・投光器・吹出し口。
  for(const [u,d] of [[1.6,41.6],[1.9,46.8],[1.6,52.0],[4.9,43.4],[4.9,50.2]]){const y=ceiling(u,d)-.75;ok.pipe([u,y+.18,d],[u,ceiling(u,d),d],.022,black,0,5);ok.box(u-.26,u+.26,y-.10,y+.13,d-.23,d+.23,0x101114);ok.pipe([u-.26,y,d+.05],[u-.34,y,d+.05],.07,0x30343c,METAL,10)}
  for(const d of [41.2,44.6,49.0,52.6])for(const u of [6.6,8.7]){const y=ceiling(u,d)-.03;for(const r of [.21,.14,.07])ok.pipe([u,y,d],[u,y-.012-.012*(.21-r)*10,d],r,r>.18?0x8d9093:0x34363a,METAL,16)}
  const F=z.face([w,d0],[0,1]);exitSign(F,.95,2.78)
  const S=z.face([E,d0],[-1,0]);for(const x of [3.85,8.17,12.48])exitSign(S,x,2.78)
  doorway(z,S,2.78,2.15,2.5,0x2c2d31);doorway(z,S,7.10,2.14,2.5,0x2c2d31);doorway(z,S,11.42,2.12,2.5,0x2c2d31)
  // 足元の灯り。
  for(const d of [40.6,44.2,47.8,51.4])for(const [x,k] of [[w+.02,1],[E-.02,-1]])ok.box(Math.min(x,x+k*.03),Math.max(x,x+k*.03),.18,.24,d,d+.30,0xffcf87,GLOW,.9)
 }
 // ── 100 公衆衛生 ────────────────────────────
 const E=10.65
 {
  const z=zone('公衆衛生'),{ok}=z
  ok.quad([mirror(28.9),FLOOR,28.9],[E,FLOOR,28.9],[E,FLOOR,39.42],[mirror(39.42),FLOOR,39.42],concrete,EPOXY)
  roof(ok,28.9,39.12,E,deck,beam)
  const N=z.face([mirror(39.1),39.11],[1,0]),o=mirror(39.1)
  for(const [a,b,y] of [[o,-2.89,0],[-2.89,-.77,2.55],[-.77,1.41,0],[1.41,3.55,2.55],[3.55,5.72,0],[5.72,7.87,2.55],[7.87,E,0]])tall(ok,[a,39.11],[b,39.11],y,0xa9adb0)
  for(const x of [-1.83,2.48,6.79])exitSign(N,x-o,2.78)
  west(ok,28.9,37.42,0,plaster);west(ok,37.42,37.86,0,plaster);west(ok,37.86,39.12,2.3,plaster)
  {const F=z.face([mirror(37.86)+.06,37.86],[-.10638,1]);F.block(.06,0,1.12,2.18,-.04,.02,0x9da2a5);F.block(1.02,.98,.07,.10,.02,.07,steel,METAL);exitSign(F,.62,2.48)}
  // 箱の壁。長い面6.38m、隅切り1.75m、短い面5.45m。
  // 高さは題字の上端がそのまま壁の上端（約4.2m）。隅から北へは写真の寸法比で少し高い。
  const H=4.55,HB=4.18,HK=4.36,back=0x23262d
  const line=[[3.91,29.96],[-1.54,29.82],[-2.80,31.03],[-3.48,37.37]]
  for(let i=1;i<4;i++)tall(ok,line[i-1],line[i],0,back,0,0,()=>[0,HB,HK,H][i])
  ok.wall([3.94,29.06],[3.91,29.96],0,HB,navy);ok.wall([-1.54,29.82],[-3.08,29.08],HB,HK,back);ok.wall([-2.8,31.03],[-3.2,31.1],HK,H,back);ok.wall([-3.48,37.37],[mirror(37.42)+.05,37.42],0,H,navy)
  ok.quad([3.91,HB,29.96],[-1.54,HB,29.82],[-3.08,HB,29.08],[3.94,HB,29.06],back);ok.quad([-1.54,HK,29.82],[-2.8,HK,31.03],[-3.2,HK,31.1],[-3.08,HK,29.08],back);ok.quad([-2.8,H,31.03],[-3.48,H,37.37],[-3.93,H,37.4],[-3.2,H,31.1],back)
  const A=z.face(line[2],[-.68,6.34])
  crowd(z,A,.10,.42,groupC);crowd(z,A,1.90,.42,groupB);crowd(z,A,3.70,.42,groupA)
  pile(z,A,.05,6.30,2.10,4.42,31);pile(z,A,.05,5.45,.06,.40,32,{lit:.12});pile(z,A,5.45,6.30,.06,2.08,33,{lit:.3})
  const K=z.face(line[1],[-1.26,1.21]);pile(z,K,.03,1.72,.06,4.30,34,{lit:.45})
  const B=z.face(line[0],[-5.45,-.14])
  // 題字の面。来館取材の正面写真（幅2353pxに縮めた座標）を、上下で変わる縮尺ごと壁の寸法へ読み替える。
  const px=Y=>365+.052*(Y-205),su=(x,Y)=>Math.max(.02,(x-250+.152*(Y-205))/px(Y)),yv=Y=>HB-Math.log(px(Y)/365)/.052
  const spot4=(x,y,w,h)=>[su(x,y+h/2),yv(y+h),w/px(y+h/2),yv(y)-yv(y+h)]
  const put=(x,y,w,h,o)=>{const q=spot4(x,y,w,h);cabinet(z,B,...q,o);return q}
  const photo=(name,x,y,w,h,c,g,depth=.24)=>{const q=put(x,y,w,h,{tone:'N',type:'lit',depth,lit:[0x20232c,.3]});B.image(name,q[0]+.03,q[1]+.03,q[2]-.06,q[3]-.06,depth+.004,c,g)}
  pile(z,B,.03,5.42,.06,.72,38,{lit:.1})
  put(185,695,122,128,{tone:'N',depth:.20});put(325,605,128,215,{depth:.26});put(465,595,146,82,{tone:'N',type:'lit',depth:.22,lit:[0x8a6f96,.55]})
  photo('治療室',450,690,162,255,0xb9c0ff,.85);photo('断層',605,585,325,535,white,.95,.30);photo('治療室',490,1125,422,258,0xc9a8ff,.85,.30)
  {const q=put(140,840,172,155,{type:'lit',depth:.24,lit:[0xd9dde0,.8]}),m=q[0]+q[2]/2,n=q[1]+q[3]/2;B.disc(m,n,.135,.24,.242,0x5a6068,0x5a6068,{n:24});B.disc(m,n,.122,.242,.244,0xcfd4d8,0xe4e7ea,{n:24,glow:.6});B.rect(m-.17,n-.06,.34,.012,.246,0x7a8088)}
  {const q=put(325,955,257,155,{tone:'N',type:'lit',depth:.26,lit:[0xbfe3ea,.75]});B.rect(q[0]+.03,q[1]+.03,q[2]-.06,q[3]*.34,.262,0x5fb0c0,GLOW,.6);B.rect(q[0]+.16,q[1]+q[3]*.34,.20,.16,.264,0xf2f6f8,GLOW,.8);B.rect(q[0]+.24,q[1]+.05,q[2]-.30,.08,.266,0xf6fafb,GLOW,.8)}
  put(330,840,88,92,{tone:'N',type:'case',depth:.26,items:[['c',.5,.12,0xe6cfa0,0xc9a86a]]});put(180,1010,116,112,{tone:'N',type:'case',depth:.28,items:[['h',.5,.17,0xc99a3a,0xa87c2a]]})
  put(70,1140,196,112,{type:'case',depth:.32,items:[['o',.35,.12,0xe9e2c4,0xcabf98],['o',.78,.12,0xe9e2c4,0xcabf98]]});put(270,1145,172,106,{tone:'N',type:'case',depth:.30,items:[['p',.45,.15,0xd9b9a0,0xb0708a],['t',.82,.16,0xe6e6ea,0x9aa0a8]]})
  put(165,1260,236,102,{tone:'N',type:'case',depth:.32,items:[['h',.38,.17,0xe0c48a,0xcaa866],['h',.78,.17,0xe0c48a,0xcaa866]]});put(400,1385,215,180,{type:'case',depth:.36,items:[['c',.5,.18,0xd8c27a,0xb99a4c,2.4]]})
  put(240,1450,150,112,{tone:'N',type:'case',depth:.30,items:[['b',.45,.09,0xf0efe8,0x9aa0a8],['b',.68,.09,0xf0efe8,0x9aa0a8],['b',.88,.09,0xf0efe8,0x9aa0a8]]});put(620,1455,266,108,{tone:'N',type:'case',depth:.32,items:[['c',.24,.13,0xf2f1ec,0x3f9a6a],['c',.42,.13,0xe9f0ea,0x3f6ac0],['b',.70,.12,0xf4f1e8,0xd98a2c],['b',.84,.12,0xf4f1e8,0xd98a2c]]});put(150,1450,82,112,{tone:'N',depth:.18})
  // 大型の映像面。
  {const [s,y,w,h]=spot4(966,590,1300,975);B.block(s,y,w,h,0,.34,0x12141d);B.image('治療室',s+.07,y+.06,w-.14,h-.13,.348,white,.95)
   B.text('機器',su(1038,752),yv(770),.13,{c:white,out:.356,glow:1.1});B.text('機器日',su(1545,1487),yv(1505),.12,{c:white,out:.356,glow:1.1})}
  // 題字。緑の箱に100、紺の箱に1行目、緑の長い箱に2行目。箱の縁は内側から照らされる。
  const sign=(x,y,w,h,c,e)=>{const q=spot4(x,y,w,h);B.block(...q,0,.30,c);for(const [a,b,m,n] of [[0,0,q[2],.022],[0,q[3]-.022,q[2],.022],[0,0,.022,q[3]],[q[2]-.022,0,.022,q[3]]])B.rect(q[0]+a,q[1]+b,m,n,.303,e,0,.28);return q}
  sign(250,205,482,222,0x131c0c,0x4f7212);sign(736,205,1180,185,0x080c20,0x1c3190);sign(212,390,1712,210,0x10180b,0x4f7212)
  B.letters('100',su(296,320),yv(418),.50,{t:.225,wide:1.05,width:1.05,a:.30,b:.36,c:(x,y)=>mix(0x7fe03c,0x2f7fc0,x*.95+.10*(1-y)),side:0x2a4a30,glow:1.15})
  B.letters('POTENTIALITIES',su(760,315),yv(372),.30,{t:.20,wide:1.1,width:3.0,a:.30,b:.345,c:white,side:0x8d9096,glow:1.1})
  B.letters('OF THAI PUBLIC HEALTH SYSTEM',su(224,480),yv(522),.255,{t:.20,wide:1.1,space:.42,width:4.36,a:.30,b:.345,c:white,side:0x8d9096,glow:1.1})
  B.rect(su(228,555),yv(588),4.15,.135,.304,0x0b0f1c);B.text('百副',su(425,558),yv(580),.115,{c:0x8f969e,out:.308});B.rect(su(988,558),yv(574),.008,.075,.308,0x8f969e);B.text('百副日',su(1185,540),yv(577),.115,{c:0x8f969e,out:.308})
  // 右上の灯る縦箱。画面と台座を持つ健康機器の図。
  {const q=spot4(1905,165,330,390);cabinet(z,B,...q,{type:'lit',depth:.30,lit:[0xf1f2f4,.95]});const m=q[0]+q[2]*.48,f=(x,y,w,h,c,o=.302)=>B.rect(m+x,q[1]+y,w,h,o,c,GLOW,.8)
   f(-.30,.50,.58,.36,0xd3d6da);for(let i=0;i<3;i++)for(let j=0;j<2;j++)f(-.24+i*.155,.66-j*.095,.14,.08,[0x3f6fc0,0x8fb4e0,0xe9e9ec,0xd9782c,0xe9e9ec,0x26262c][j*3+i],.306);f(-.24,.80,.32,.035,0x26282e,.306);f(-.09,.36,.18,.16,0xc9ccd2);B.disc(m,q[1]+.42,.05,.305,.307,0x8d9298,0x8d9298,{n:14});f(-.20,.10,.42,.24,0xe2e4e8);f(-.24,.08,.50,.08,0x2f3f77,.304);f(-.05,.16,.10,.05,0xe07a2c,.306)}
  // 東の長い壁。
  const R=z.face([E,39.12],[0,-1]);tall(ok,[E,39.12],[E,27.2],0,0xb9bbba)
  // 骨の計測台。
  const hex=(F,s,y,r,a,b,c)=>{const p=i=>[s+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3)];for(let i=0;i<6;i++){const [m,n]=p(i),[k,l]=p(i+1);z.ok.tri(F.at(s,y,b),F.at(m,n,b),F.at(k,l,b),c);z.ok.quad(F.at(m,n,a),F.at(k,l,a),F.at(k,l,b),F.at(m,n,b),c)}}
  hex(N,10.05-o,2.28,.52,.05,.11,navy);N.text('骨',9.80-o,1.98,.56,{c:white,out:.118,max:.62});hex(N,10.42-o,1.42,.27,.05,.10,lime);hex(N,10.42-o,1.42,.22,.10,.102,white)
  ok.box(8.80,10.42,FLOOR,.92,37.25,37.80,lime,0,0,'t');ok.box(8.76,10.45,.92,.96,37.2,37.85,navy);ok.box(9.0,9.42,.96,1.24,37.42,37.44,white,0,.12);ok.box(9.55,9.98,.96,1.20,37.42,37.44,0x3a4a3c)
  for(const [x,y,w,h,q] of [[1.95,2.78,.32,.30,{type:'case',items:[['j',.5,.10,0xd9a83e,0]]}],[1.78,2.36,.26,.36,{tone:'N'}],[2.12,1.98,.62,.50,{tone:'N',type:'case',items:[['b',.55,.09,0xf2f1ec,0xe6e9ee,1.6]]}],[1.72,1.80,.36,.38,{depth:.22}],[2.0,1.12,.62,.44,{tone:'N',depth:.30}],[2.68,1.36,.56,.60,{type:'case',items:[['c',.4,.16,0xe7dfb8,0x4c7a3a],['b',.75,.14,0xf4f1e8,0x3f8a35]]}],[2.60,2.50,.70,.60,{tone:'N',type:'lit',lit:[0xf0d9e2,.8]}],[2.56,.74,.66,.40,{tone:'N',type:'case',items:[['c',.4,.10,0xb8443c,0xf4f1e8],['b',.7,.12,0x4c7a3a,0xf4f1e8]]}]])cabinet(z,R,x,y,w,h,q)
  // 国際医療ハブ。
  cabinet(z,R,3.34,1.18,.44,.72,{tone:'N',type:'case',items:[['j',.5,.16,0x4c8a2c,0x7fb54a],['b',.5,.34,0xd9a83e,0xf0ca3a,.15]]})
  cabinet(z,R,3.84,1.52,.56,.38,{tone:'N',type:'lit',lit:[0x2c4fc0,.75],depth:.2});R.text('拠点',3.90,1.74,.085,{c:white,out:.20,glow:1})
  cabinet(z,R,3.80,.92,.56,.44,{type:'lit',lit:[0xb9dc3a,.8],depth:.2});for(let i=0;i<4;i++)R.disc(3.89+i*.125,1.04,.045,.19,.195,navy,navy,{n:12,glow:.7})
  for(const [x,y,w,h,q] of [[3.32,2.0,.52,.40,{}],[3.92,2.02,.46,.52,{tone:'N',depth:.28}],[3.34,.55,.40,.50,{}],[3.44,2.50,.6,.5,{tone:'N',type:'lit',lit:[0xdfe8ee,.7]}]])cabinet(z,R,x,y,w,h,q)
  // 触れる端末8面（65型縦、幅0.83m、下端0.75m）。
  const s0=4.50;R.block(s0-.03,.73,6.70,1.50,0,.17,black)
  for(let i=0;i<2;i++)R.image('端末',s0+i*3.32,.76,3.32,1.44,.176,white,1.0)
  for(let i=0;i<=8;i++)R.rect(s0+i*.83-.014,.75,.028,1.46,.180,black)
  for(const [i,k] of [[0,1],[1,2],[4,3],[6,4]])R.image('施設'+k,s0+i*.83+.13,1.13,.575,.605,.184,white,1.05)
  const S=x=>s0+(x-30)/243,Y=y=>.75+(660-y)/243
  for(const [x,y,w,h,q] of [
   [30,118,176,188,{tone:'N',depth:.34}],[208,178,134,112,{type:'case',depth:.30,items:[['p',.35,.26,0xe9e4d4,0xc9b98a],['b',.80,.17,0x5d6a6e,0xd8dcdc,1.4]]}],[345,190,115,96,{type:'case',depth:.28,items:[['b',.28,.14,0x3f5a2c,0x17181b],['b',.42,.14,0x3f5a2c,0x17181b],['b',.56,.14,0x3f5a2c,0x17181b],['c',.8,.10,0xeef0ea,0x7fae4a]]}],[462,182,109,108,{tone:'N',type:'case',depth:.30,items:[['o',.4,.18,0xf0ede6,0xd8d3c4],['b',.8,.12,0xf0ede6,0xd8d3c4]]}],
   [573,203,236,96,{type:'lit',depth:.26,lit:[0xb7c4cc,.75]}],[810,163,106,138,{tone:'N',depth:.34}],[920,178,112,114,{type:'case',depth:.30,items:[['b',.18,.16,0xe9e7dc,0xb9bdc0,.8],['b',.38,.16,0xe9e7dc,0xb9bdc0,.8],['b',.58,.16,0xe9e7dc,0xb9bdc0,.8],['b',.80,.16,0xe9e7dc,0xb9bdc0,.8]]}],[1040,208,112,92,{tone:'N',type:'case',depth:.32,items:[['o',.45,.24,0xf0dcc0,0xe6c8a0]]}],[1155,252,58,48,{type:'case',depth:.20,items:[['b',.3,.06,0xf0ede6,0xc9b48a],['b',.6,.06,0xf0ede6,0xc9b48a]]}],[1220,183,128,118,{tone:'N',type:'lit',depth:.36,lit:[0xdfc9c0,.75]}],[1350,217,98,80,{type:'case',depth:.26,items:[['o',.3,.12,0xf0ede6,0xe6e2d8],['o',.7,.12,0xf0ede6,0xe6e2d8]]}],
   [80,670,160,168,{depth:.34}],[242,672,113,104,{tone:'N',type:'lit',depth:.24,lit:[0xd9d6e6,.8]}],[357,670,122,182,{tone:'N',depth:.38}],[482,695,72,70,{tone:'N',type:'lit',depth:.20,lit:[0x5a63c8,.8]}],[558,665,108,142,{depth:.30}],[669,684,72,56,{tone:'N',type:'lit',depth:.18,lit:[0xdcd6ea,.8]}],[742,672,118,75,{depth:.20}],[862,660,240,106,{tone:'N',depth:.36}],[1105,660,98,115,{type:'lit',depth:.26,lit:[0xb6e02c,.95]}],[1286,655,102,90,{type:'lit',depth:.24,lit:[0xb8cfe2,.9]}]
  ])cabinet(z,R,S(x),Math.max(.05,Y(y+h)),w/243,h/243,q)
  // 車いすと介助の図記号。
  {const s=S(1120),y=Y(766),f=(a,b,r)=>R.disc(s+a,y+b,r,.262,.264,navy,navy,{n:16}),bar=(a,b,c,e,w=.022)=>{const L=Math.hypot(c-a,e-b),m=-(e-b)/L*w/2,n=(c-a)/L*w/2;ok.quad(R.at(s+a+m,y+b+n,.264),R.at(s+c+m,y+e+n,.264),R.at(s+c-m,y+e-n,.264),R.at(s+a-m,y+b-n,.264),navy)}
   f(.09,.35,.030);f(.235,.27,.026);bar(.09,.31,.10,.17,.05);bar(.10,.18,.06,.05);bar(.10,.18,.14,.05);bar(.10,.27,.19,.20);bar(.235,.24,.235,.14,.045);bar(.235,.14,.30,.14);bar(.30,.14,.31,.06);R.disc(s+.225,y+.10,.065,.262,.264,navy,navy,{n:18});R.disc(s+.225,y+.10,.043,.264,.266,0xb6e02c,0xb6e02c,{n:18,glow:.9})}
  crowd(z,R,11.28,.66,groupD,1/1000)
  // 携帯型の健康診断キット。位置は写真の背景から推定。
  ok.box(4.05,5.25,FLOOR,2.35,38.98,39.08,0x3f7a35);hex(N,4.38-o,1.95,.50,.14,.18,navy);N.text('携帯',4.10-o,1.66,.56,{c:white,out:.188,max:.62});hex(N,4.92-o,1.55,.24,.14,.17,lime)
  ok.box(4.10,5.20,FLOOR,.88,38.42,38.85,0x2f6a2c,0,0,'t');ok.box(4.06,5.24,.88,.92,38.38,38.9,navy);ok.box(4.55,5.08,1.02,1.36,38.72,38.75,white);ok.box(4.57,5.06,1.04,1.34,38.715,38.72,0xf2f4f6,GLOW,.8)
  for(const [x,c] of [[4.66,0xd8433c],[4.80,0x3f8ad0],[4.94,0x4fae6a]])ok.box(x-.05,x+.05,1.16,1.22,38.71,38.715,c,GLOW,.8)
  // 案内ロボット（写真で確認できた胴の帯、目の映る顔、両手、台座）。
  {const u=5.75,d=31.75,w=0xe9e8e4;ok.pipe([u,FLOOR,d],[u,.15,d],.52,white,0,28);ok.box(u-.20,u+.20,.17,.36,d-.22,d+.22,black);for(const [a,b] of [[-.22,-.18],[.22,-.18],[-.22,.18],[.22,.18]])ok.pipe([u+a-.03,.24,d+b],[u+a+.03,.24,d+b],.09,0x9a9ca0,METAL,12)
   ok.pipe([u,.36,d],[u,.62,d],.20,w,0,16,.26);ok.pipe([u,.62,d],[u,.98,d],.26,w,0,16,.22);ok.pipe([u,.98,d],[u,1.16,d],.20,w,0,16,.17);for(const y of [.52,.66,.80,.92])ok.pipe([u,y,d],[u,y+.018,d],.262-.03*Math.abs(y-.66)*4,0x6b7076,0,16)
   ok.orb(u,1.10,d+.15,.045,0x8fb4ff,GLOW,10,1.1);ok.box(u-.17,u+.17,1.20,1.46,d-.13,d+.13,w);ok.box(u-.14,u+.14,1.24,1.42,d+.13,d+.135,0x16181e);for(const x of [-.06,.06])ok.box(u+x-.032,u+x+.032,1.30,1.38,d+.135,d+.139,0x58b7ff,GLOW,1.2)
   for(const x of [-1,1]){ok.pipe([u+x*.22,1.06,d],[u+x*.31,.86,d+.12],.05,w,0,8);ok.pipe([u+x*.31,.86,d+.12],[u+x*.13,1.12,d+.24],.045,w,0,8);ok.orb(u+x*.13,1.15,d+.25,.055,w,0,8)}}
  track(ok,[8.9,3.95,38.8],[8.9,3.95,27.8],7,[1.3,0]);track(ok,[.8,5.3,37.6],[1.4,5.3,31.4],5,[-2.4,0]);track(ok,[3.6,4.95,32.6],[-.8,5.6,32.6],4,[0,-1.8])
  duct(ok,[[6.6,4.55,39],[6.6,4.55,34],[4.4,5.0,30.8]],.20)
 }
 // ── 1000 医療施設 ───────────────────────────
 {
  const z=zone('医療施設'),{ok}=z,wall=0xdcdad3,top=()=>4.35
  const cap=(u,d)=>Math.min(4.35,ceiling(u,d)-.05)
  ok.quad([mirror(23.5),FLOOR,23.5],[E,FLOOR,23.5],[E,FLOOR,28.9],[mirror(28.9),FLOOR,28.9],concrete,EPOXY);roof(ok,23.5,28.9,E,deck,beam)
  tall(ok,[E,27.2],[E,23.55],0,wall)
  // 東の壁。
  const R=z.face([E,39.12],[0,-1])
  cabinet(z,R,12.10,1.42,.58,.40,{tone:'N',type:'case',depth:.30,items:[['o',.5,.12,0xe0b48a,0xc98f5c]]})
  const dot=(F,s,y,r,c,c2,o={})=>{F.halo(s,y,r,.95,undefined,false,4.17);F.disc(s,y,r,.03,.055,c,c2,{n:mobile?28:44,rim:lime,...o})}
  dot(R,13.10,2.30,.31,0xeceae6,0xeceae6);R.letters('717',12.98,2.27,.15,{t:.19,a:.056,b:.066,c:ink});R.disc(12.90,2.34,.07,.056,.060,0x5a9a3c,lime,{n:12})
  R.disc(13.20,1.34,.46,.03,.24,lime,0x6f9416,{n:40});R.block(12.96,1.17,.48,.34,.24,.27,0x8d9093);R.rect(12.99,1.20,.42,.28,.274,0xe6ecf6,GLOW,.9)
  dot(R,14.66,2.78,.40,ink,0x2c3d3c);R.letters('1337',14.44,2.72,.19,{t:.18,a:.056,b:.068,c:lime})
  dot(R,14.62,1.55,.74,lime,0x7f9f1c);R.letters('7328',14.28,1.72,.34,{t:.21,gap:.06,a:.06,b:.10,c:0xe4dfd0,side:0xb9b39c});R.text('箇所宿',15.0,1.52,.135,{c:ink,out:.062,max:.32});R.text('宿泊',14.24,1.24,.15,{c:ink,out:.062,max:1.02});R.image('認証',13.62,1.62,.72,.72,.085,white)
  // 仕切り2の北面。
  const N=z.face([E,23.56],[-1,0]);tall(ok,[E,23.56],[3.96,23.56],0,wall,0,0,cap);ok.wall([3.96,23.41],[3.96,23.56],0,cap(3.96,23.5),wall)
  for(let i=0;i<5;i++){const a=3.96+i*1.338,b=a+1.338;ok.quad([a,cap(a,23.5),23.41],[b,cap(b,23.5),23.41],[b,cap(b,23.5),23.56],[a,cap(a,23.5),23.56],wall)}
  dot(N,.98,2.62,.72,ink,0x2b3f5e);N.text('目的',.52,2.62,.50,{c:white,out:.062,max:1.0});N.text('目的日',.44,2.10,.44,{c:0xb9d13a,out:.062,max:.50});N.text('目的英',.98,2.14,.38,{c:0xb9d13a,out:.062,max:.56})
  dot(N,2.12,3.06,.44,0x23262f,0x2c3a2c);dot(N,2.30,1.66,.62,ink,0x20283e)
  N.letters('1491',1.84,1.72,.33,{t:.20,gap:.06,a:.058,b:.10,c:lime,side:0x5d7614});N.text('箇所院',2.60,1.76,.15,{c:lime,out:.062,max:.26});N.text('病院',1.92,1.18,.42,{c:0xb9d13a,out:.062,max:.84})
  N.halo(1.12,FLOOR,.62,.8,undefined,true);N.disc(1.12,FLOOR,.62,.03,.055,lime,0x24362c,{half:true,n:44,rim:lime})
  dot(N,3.22,2.88,.44,0xe4e2dc,0xbfc6cc);N.letters('63',3.02,2.82,.27,{t:.20,a:.058,b:.075,c:(x,y)=>mix(ink,lime,y)})
  dot(N,3.98,2.30,.44,0xeceae6,0xd9d6dc);N.letters('20',3.60,2.36,.25,{t:.21,a:.058,b:.082,c:(x,y)=>mix(0x24487c,lime,1-y),side:0x51703a});N.text('箇所院',3.64,2.16,.12,{c:ink,out:.062,max:.26});N.text('国際',3.95,2.34,.13,{c:ink,out:.062,max:.42})
  dot(N,3.10,2.04,.16,ink,0x2b3f5e);dot(N,4.32,1.62,.17,0x20242e,0x2c3a2c)
  N.disc(3.36,1.28,.48,.03,.24,lime,0x6f9416,{n:40});N.block(3.11,1.10,.50,.36,.24,.27,0x8d9093);N.rect(3.14,1.13,.44,.30,.274,0xe6ecf6,GLOW,.9)
  N.disc(6.18,1.46,.46,.03,.24,navy,0x17326c,{n:40});N.block(5.93,1.28,.50,.36,.24,.27,0x8d9093);N.rect(5.96,1.31,.44,.30,.274,0xe6ecf6,GLOW,.9)
  for(const [F,s,y] of [[R,12.99,1.20],[N,3.14,1.13],[N,5.96,1.31]]){F.rect(s+.12,y+.04,.08,.045,.276,lime,GLOW,.8);F.rect(s+.22,y+.04,.08,.045,.276,0x24487c,GLOW,.8)}
  // 1000の題字。緑から青へ移る内照文字。
  const grade=lo=>(x,y)=>mix(0x9df23c,0x4b7cf0,Math.min(1,Math.max(0,(1-(lo+y*.34))*1.1-.12+.25*x*(1-lo))))
  N.letters('1000',4.72,3.32,.70,{t:.235,gap:.10,a:.02,b:.10,c:grade(.62),side:0xbfc9b4,glow:1.2});N.letters('MEDICAL',4.74,2.94,.27,{t:.20,gap:.11,a:.02,b:.08,c:grade(.28),side:0xbfc9b4,glow:1.2});N.letters('FACILITIES',4.74,2.58,.27,{t:.20,gap:.085,a:.02,b:.08,c:grade(0),side:0xbfc9b4,glow:1.2})
  {const w=N.text('千副',4.74,2.22,.29,{c:ink,out:.02,max:1.06});N.rect(4.74+w+.04,2.24,.014,.25,.02,ink);N.text('千副日',4.74+w+.09,2.22,.29,{c:ink,out:.02,max:.6})}
  // 仕切り1の南面。来場者写真の全景（人の背丈から132px/m）を読み替えた配置。
  const S=z.face([-3.08,29.06],[1,0]);tall(ok,[-3.08,29.06],[3.94,29.06],0,wall,0,0,()=>4.18);tall(ok,[mirror(28.9)+.05,29.06],[-3.08,29.06],0,wall)
  S.text('信頼',.27,2.10,.76,{c:ink,out:.012,max:.72});S.rect(.28,2.02,.22,.014,.012,ink);S.text('信頼英',.27,1.52,.42,{c:0x3a4040,out:.012,max:.72})
  dot(S,1.55,3.73,.57,0x262f48,ink);S.text('都市',1.55,3.905,.29,{c:0xb9c2cc,out:.062,align:.5,max:.60});S.letters('1',1.42,3.487,.36,{t:.24,a:.058,b:.085,c:0x7f95a6});S.text('都市英',1.65,3.475,.20,{c:0x9fb0bc,out:.062,max:.29});S.text('都市典',1.42,3.27,.11,{c:0x8797a6,out:.062,max:.26})
  dot(S,3.24,3.03,.83,0x6d8d18,0x1d2738);S.letters('1',2.64,2.50,.96,{t:.22,wide:1.15,a:.058,b:.10,c:0x25368c,side:0x16205a});S.text('東南',3.15,2.52,.69,{c:0xd7dccf,out:.062,max:.70})
  dot(S,6.02,3.52,.46,lime,0x4f6d24);S.letters('12',5.59,3.53,.54,{t:.21,gap:.09,a:.058,b:.095,c:0xd6d0dc,side:0x9b96a6});S.text('退職',5.85,3.15,.34,{c:0xe9eadf,out:.062,max:.53})
  dot(S,5.08,2.30,.72,0x2f3f3c,ink);S.letters('1',4.63,1.94,.60,{t:.23,a:.058,b:.095,c:0xeeeef0,side:0x9fa3aa});S.text('保養',4.965,1.91,.65,{c:0xdfe3e6,out:.062,max:.66})
  dot(S,6.50,2.31,.36,ink,0x2a3560);S.letters('1',6.43,2.40,.20,{t:.22,a:.058,b:.075,c:0xd8dce6});S.text('感染',6.51,2.02,.35,{c:0xcfd5e2,out:.062,align:.5,max:.50})
  dot(S,1.57,2.23,.45,0x24402e,0x1b2b26);S.letters('4',1.08,2.12,.58,{t:.24,a:.058,b:.10,c:0xa7b7ae,side:0x76867d});S.text('順4',1.51,1.94,.38,{c:0xc9d2c9,out:.062,max:.42})
  S.halo(2.02,FLOOR,1.48,.95,undefined,true);S.disc(2.02,FLOOR,1.48,.03,.055,lime,0x6c8c16,{half:true,n:72,rim:lime});S.letters('5',.62,.52,.85,{t:.25,a:.058,b:.11,c:0xa9b8a6,side:0x7b8a78});S.text('順5',1.243,.55,.63,{c:ink,out:.062,max:.62})
  // 立つ球。
  // 文字は球面へ直に刷られているので、面を球に沿わせる。幅は弦の長さに収める。
  const skin=mobile?.017:.009
  const globe=(u,d,y,r,c,face,draw)=>{
   ok.pipe([u,FLOOR,d],[u,FLOOR+.018,d],.15,steel,METAL,16);ok.pipe([u,FLOOR,d],[u,y-r+.02,d],.026,steel,METAL,8);ok.orb(u,y,d,r,c,GLOW,mobile?14:22,.92)
   const F=z.face([u,d],face,(s,q)=>Math.sqrt(Math.max(.04*r*r,r*r-s*s-(q-y)**2)))
   const num=(t,s,k,h,c)=>F.letters(t,s,y+k,h,{t:.22,a:.004,b:skin+.013,c}),body=(t,k,h,s=0,max=9,align=.5)=>F.text(t,s,y+k,h,{c:ink,out:skin,align,max:Math.min(max,2*Math.sqrt((.93*r)**2-k*k))})
   draw(num,body)
  }
  globe(1.25,27.95,.98,.33,0x86bbff,[1,0],(num,body)=>{num('2',-.05,-.03,.19,(x,y)=>mix(0x24487c,0x5a7a24,y));body('球2',-.235,.205,0,.42)})
  globe(2.95,28.2,1.20,.29,0x7cf0b6,[1,0],(num,body)=>{num('6',-.04,.05,.155,0x24483c);body('球6',-.15,.19,0,.38)})
  globe(-1.0,28.2,1.22,.29,0x7cf0b6,[1,0],(num,body)=>{num('1',-.03,.05,.155,0x24483c);body('球1',-.16,.20,0,.42)})
  globe(9.55,24.95,1.18,.31,0x86bbff,[0,-1],(num,body)=>{num('1',-.10,.05,.17,0x24487c);body('箇所院',.10,.10,.0,.17,0);body('球木',-.17,.22)})
  globe(5.45,24.5,1.20,.32,0x7cf0b6,[-1,0],(num,body)=>{num('37',-.14,.05,.18,(x,y)=>mix(0x24483c,0x4f7f2c,y));body('箇所院',.06,.10,.08,.16,0);body('球規',-.16,.19)})
  // 天井から下がる球。
  for(const [u,d,y,r,g] of [[7.6,25.6,3.35,.15,0],[4.7,25.2,3.75,.18,0],[3.6,25.9,3.55,.17,0],[2.2,24.6,4.1,.16,1],[.4,26.4,4.3,.19,1],[-.9,24.4,4.6,.16,0],[1.0,21.9,4.4,.20,1],[4.1,27.2,3.9,.14,1]]){ok.orb(u,y,d,r,g?0x74f0b8:0x82b6ff,GLOW,mobile?12:18,.92);ok.pipe([u,y+r,d],[u,ceiling(u,d)-.05,d],.006,white,0,4);ok.pipe([u,ceiling(u,d)-.14,d],[u,ceiling(u,d)-.04,d],.05,white,0,10)}
  track(ok,[9.2,3.95,26],[4.4,4.75,26],4,[0,-1.7]);track(ok,[3.4,5.0,26.7],[-1.8,6.4,26.7],4,[0,1.6])
  duct(ok,[[7.8,4.0,28.4],[5.6,4.75,25.0],[1.6,6.1,25.0]],.18)
 }
 // ── 施術室（鏡壁の西） ─────────────────────────
 {
  const z=zone('施術室'),{ok}=z,p=(k,d)=>[mirror(d)+k,d],d0=20.42,d1=28.36,h=2.92
  const face=0xdfe6ea;ok.quad([...p(-3.98,d0).slice(0,1),FLOOR,d0],[p(-.05,d0)[0],FLOOR,d0],[p(-.05,d1)[0],FLOOR,d1],[p(-3.98,d1)[0],FLOOR,d1],0x2a2d31,EPOXY)
  ok.quad([p(-3.98,d0)[0],h,d0],[p(-.05,d0)[0],h,d0],[p(-.05,d1)[0],h,d1],[p(-3.98,d1)[0],h,d1],0x25282d)
  ok.wall(p(-3.98,d0),p(-3.98,d1),0,h,face,0,.42);ok.wall(p(-3.98,d1),p(-.56,d1),0,h,face,0,.36);ok.wall(p(-.56,d0),p(-3.98,d0),0,h,face,0,.36)
  for(const [a,b] of [[d0,25.64],[28.35,d1]])ok.wall(p(-.56,a),p(-.56,b),0,h,face,0,.32);ok.wall(p(-.56,25.64),p(-.56,28.35),2.62,h,face,0,.32)
  for(const d of [25.64,28.35])ok.wall(p(-.56,d),p(.05,d),0,2.62,face,0,.2);ok.quad([p(-.56,25.64)[0],2.62,25.64],[p(.05,25.64)[0],2.62,25.64],[p(.05,28.35)[0],2.62,28.35],[p(-.56,28.35)[0],2.62,28.35],face)
  for(const d of [21.6,23.8,26.0])for(const k of [-3.0,-1.5]){const [u]=p(k,d);ok.box(u-.09,u+.09,h-.012,h-.004,d-.09,d+.09,0xf4f8ff,GLOW,1.5)}
  // 前かがみで座る施術椅子と丸椅子、低い寝台。
  for(const [k,d] of massage){const [u]=p(k,d);ok.pipe([u,.44,d-.22],[u,.52,d-.22],.17,black,0,12);ok.pipe([u,FLOOR,d-.10],[u,.46,d-.2],.03,0x3a3c42,METAL,6);ok.pipe([u,FLOOR+.02,d-.30],[u,FLOOR+.02,d+.30],.03,0x3a3c42,METAL,6);for(const b of [-.30,.30])ok.pipe([u-.24,FLOOR+.02,d+b],[u+.24,FLOOR+.02,d+b],.025,0x3a3c42,METAL,6)
   ok.pipe([u,.40,d-.05],[u,1.02,d+.20],.028,0x3a3c42,METAL,6);ok.quad([u-.15,.62,d+.02],[u+.15,.62,d+.02],[u+.13,.98,d+.18],[u-.13,.98,d+.18],black);ok.pipe([u-.10,1.12,d+.26],[u+.10,1.12,d+.26],.05,black,0,8);ok.box(u-.24,u+.24,.70,.76,d+.20,d+.34,black)}
  {const [u]=p(-1.9,24.9);ok.box(u-.95,u+.95,FLOOR,.44,24.55,25.2,0x6b6e74)}
 }
 // ── 10000 料理 ─────────────────────────────
 {
  const z=zone('料理'),{ok}=z,moss=0x5f5742,low=(u,d)=>Math.min(4.75,ceiling(u,d)-.05),cap=(u,d)=>Math.min(7.2,ceiling(u,d)-.05)
  ok.quad([mirror(18.3),FLOOR,18.3],[E,FLOOR,18.3],[E,FLOOR,23.5],[mirror(23.5),FLOOR,23.5],concrete,EPOXY);roof(ok,18.3,23.5,E,deck,beam)
  // 鏡壁側。南端は閉じた戸と非常口の表示。
  west(ok,18.44,20.19,2.35,plaster);west(ok,20.19,25.64,0,plaster);west(ok,25.64,28.35,2.62,plaster);west(ok,28.35,29.06,0,plaster)
  const M=z.face([mirror(18.44)+.05,18.44],[-.10638,1]);M.block(.10,0,1.05,2.12,-.05,.012,0xb4b6b4);M.block(1.02,.98,.06,.12,.012,.06,steel,METAL);ok.wall([mirror(18.44)+.04,18.44],[mirror(20.19)+.04,20.19],0,2.35,0xd5d2ca);exitSign(M,.62,2.42)
  // 投影を受ける幕。切れ目が施術室の入口。
  const rod=2.72;M.block(1.95,rod,8.35,.035,.10,.135,black)
  for(const [a,b] of [[20.45,22.0],[22.0,23.7],[23.7,25.3],[25.3,passage[0]],[passage[1],28.55]]){
   const n=Math.max(2,Math.round((b-a)/.16));for(let i=0;i<n;i++){const q=t=>{const d=a+(b-a)*t/n;return [mirror(d)+.14+(t%2?.055:0),d]};ok.wall(q(i),q(i+1),.05,rod,0xd8cda0,CLOTH,.13)}
   for(let i=0;i<=n;i+=2){const d=a+(b-a)*i/n,u=mirror(d)+.145;ok.pipe([u,rod-.02,d-.01],[u,rod+.03,d],.012,black,0,6)}
  }
  M.rect(3.0,2.92,5.2,1.42,.012,0xcfe8ee,0,.42);M.text('遺産',5.6,3.02,1.18,{c:0x24508c,out:.018,align:.5,max:4.9,glow:.9})
  // 仕切り3の北面。並ぶ円い皿の一部に料理が入る。
  const N=z.face([5.64,18.46],[-1,0]);tall(ok,[5.64,18.46],[-1.93,18.46],0,moss,0,0,cap);ok.wall([5.64,18.31],[5.64,18.46],0,cap(5.64,18.4),moss);ok.wall([-1.93,18.46],[mirror(18.4)+.05,18.46],0,2.1,moss)
  for(let i=0;i<6;i++){const a=-1.93+i*1.262,b=a+1.262;ok.quad([a,cap(a,18.4),18.31],[b,cap(b,18.4),18.31],[b,cap(b,18.4),18.46],[a,cap(a,18.4),18.46],moss)}
  // 皿は16列。数字の間に縦3枚、数字の上は天井なりに2〜6段（来場者写真の正面と見上げを読み替えた割付）。
  // 上の段は料理の入った皿、下の段は空の皿へ料理を投影する。
  const r=noise(1000),food=[0xc8622f,0x8fae3a,0xd9a83e,0x5d8a3a,0xb5402c,0xe3c27a,0x7a4a24]
  for(let j=0;j<17;j++)for(let i=0;i<16;i++){
   const s=.47+i*.44,y=.49+j*.405
   if(y>cap(5.64-s,18.4)-.15)continue
   if(j>7&&j<11&&![0,1,3,6,9,12,15].includes(i)||(j===6||j===7)&&i>1&&i<15||j===5&&i>2&&i<14||(j===2||j===3)&&i<5||j===1&&i<3)continue
   const high=j>10,full=high||r()<.42,b=[0,1,2].map(()=>mix(food[Math.floor(r()*7)],0x4a3524,high?.45:0))
   N.disc(s,y,.128,.004,.030,full&&!high?0xe9e6dc:high?0x9a917c:0x6d654f,full&&!high?0xe9e6dc:high?0x857c68:0x57503d,{n:mobile?10:14,rim:0x8d8567,glow:full&&!high?.12:0})
   if(full){N.disc(s,y,.092,.030,.034,b[0],b[0],{n:8,glow:high?0:.22});for(let k=0;k<(mobile?2:3);k++)N.disc(s+.045*Math.cos(k*2.1+i),y+.045*Math.sin(k*2.1+i),.028,.034,.034,b[1+k%2],b[1+k%2],{n:5,glow:high?0:.22})}
   else N.disc(s,y,.104,.031,.031,0x4d4735,0x4d4735,{n:mobile?10:12})
  }
  // 白く光る輪郭の数字。中は壁の地に野菜や果物が散って映る。
  const veg=(x,y)=>[0x5f5742,0x7fb54a,0x5f5742,0xb5482c,0x5f5742,0xd9b04a,0x4c8a2c,0x5f5742][Math.floor(x*13+y*7.3)%8]
  for(const [t,a,b,c,g] of [[.215,.012,.03,()=>white,.75],[.165,.03,.034,veg,.25]])for(const [ch,x] of [['1',1.07],['0',2.105],['0',3.425],['0',4.745],['0',6.065]]){const k=(.215-t)/2*1.2;N.letters(ch,x+k,3.59+k,1.2-2*k,{t:t*1.2/(1.2-2*k),wide:1.16,a,b,c,side:0xd8d5c8,glow:g})}
  N.letters('HEALTHY DISHES',1.18,3.02,.40,{t:.20,wide:1.28,space:1.15,width:5.60,a:.01,b:.045,c:0xe9e8e4,side:0xa9a694,glow:.62})
  for(const s of [1.81,6.24])N.disc(s,2.53,.25,.01,.035,0xfafaf6,0xfafaf6,{n:24,glow:.35});N.block(1.81,2.28,4.43,.50,.01,.035,0xfafaf6,0,.35)
  N.text('万副',1.62,2.35,.36,{c:0x24356a,out:.040,max:2.95,glow:.5});N.rect(4.76,2.36,.03,.34,.040,0x24356a);N.text('万副日',5.05,2.32,.42,{c:0x24356a,out:.040,max:1.38,glow:.5})
  // 左下の案内板と、大きく映る一皿。来場者の名前が出る欄は空ける。
  N.block(.38,.72,1.08,1.21,.0,.03,0x9a8f84);N.rect(.92,.72,.54,1.21,.032,0x14161f);N.image('花',.43,1.76,.08,.08,.036,ink);N.text('食生活',.53,1.42,.42,{c:ink,out:.036,max:.38});N.rect(.97,1.46,.26,.10,.034,0x8a8d92);N.text('遊び方',1.00,1.47,.08,{c:ink,out:.037,max:.2})
  for(let k=0;k<6;k++){N.disc(1.03,1.33-k*.095,.026,.032,.035,0x4c5058,0x4c5058,{n:10});N.rect(1.09,1.33-k*.095-.004,.26,.008,.034,0x5a5e66)}
  N.disc(1.98,1.475,.49,.004,.012,0xf3f0e8,0xe6e2d6,{n:40,glow:.55});N.disc(1.98,1.475,.40,.012,.016,0xc99a5a,0x9a6a34,{n:32,glow:.4});for(let k=0;k<26;k++){const q=.36*Math.sqrt((k+.5)/26);N.disc(1.98+q*Math.cos(k*2.4),1.475+q*Math.sin(k*2.4),.055,.016+k*.0002,.016+k*.0002,[0xc8a063,0x5d8a3a,0xa8743c,0xb5402c,0xd9c08a][k%5],undefined,{n:7,glow:.4})}
  // 仕切り2の南面。投影の壁。映像の登場人物は再演せず、確認できた横断幕と台所道具だけを置く。
  const S=z.face([3.96,23.41],[1,0]);tall(ok,[3.96,23.41],[E,23.41],0,0x565a52,0,0,low)
  S.rect(2.35,3.02,3.15,.32,.014,0xe9e4ee,GLOW,.62);S.text('味',3.94,3.05,.26,{c:0x3a2f6c,out:.02,align:.5,max:2.9,glow:.7})
  for(let i=0;i<6;i++)S.disc(2.62+i*.22,3.40+.05*Math.sin(i*2),.13,.012,.016,i===2?0x3a4f9a:0x9aa0a4,0x5d6266,{n:18,glow:.5});for(const [x,c] of [[2.42,0xeae4d4],[2.60,0xc05a8c],[5.36,0xeae4d4],[5.52,0xc05a8c]])for(let k=0;k<7;k++)S.disc(x+.05*Math.cos(k*2.1),3.20-.045*k*.6,.038,.02,.024,c,c,{n:8,glow:.55})
  for(let i=0;i<5;i++){const x=2.85+i*.55;S.rect(x,2.62,.018,.38,.014,0xb9bdc0,GLOW,.45);S.disc(x+.009,2.56,.065+.02*(i%2),.013,.016,i%2?0x3a3c40:0xc9a878,0x6d5a40,{n:14,glow:.45})}
  for(const s of [.38,6.4]){const p=S.at(s,3.55,.2);ok.box(p[0]-.13,p[0]+.13,3.42,3.72,p[2]-.12,p[2]+.10,0xd8d8d4)}
  S.block(1.15,1.12,.34,.58,0,.012,0x1c1a1c);S.rect(1.18,1.42,.28,.20,.014,0xd9622c)
  // 食卓。半楕円の天板へ敷物と皿、案内を投影する。
  {const {u,d,a,b}=table,n=mobile?20:32,P=t=>[u+a*Math.cos(t),d-b*Math.sin(t)],y=.92,i=ok.vertex([u,y,d],rgb(0x8a6248),VENEER,.10)
   for(let j=0;j<=n;j++){const [p,q]=P(Math.PI*j/n);ok.vertex([p,y,q],rgb(0x8a6248),VENEER,.10);if(j)ok.ix.push(i,i+j,i+j+1)}
   for(let j=0;j<n;j++){const p=P(Math.PI*j/n),q=P(Math.PI*(j+1)/n),f=(v,k)=>[u+(v[0]-u)*k,d+(v[1]-d)*k];ok.wall(p,q,.84,y,0x6d4c38);ok.quad([f(p,.98)[0],.84,f(p,.98)[1]],[f(q,.98)[0],.84,f(q,.98)[1]],[f(q,.74)[0],FLOOR,f(q,.74)[1]],[f(p,.74)[0],FLOOR,f(p,.74)[1]],0x9b7a5f,RIBS)}
   for(const [k,t] of [.42,.93,1.44,1.95,2.47].entries()){
    const [p,q]=[u+(a-.44)*Math.cos(t),d-(b-.40)*Math.sin(t)],c=Math.cos(t-Math.PI/2),s=Math.sin(t-Math.PI/2),m=(x,o,h)=>[p+x*c-o*s,y+h,q-x*s-o*c]
    ok.quad(m(-.25,.17,.004),m(.25,.17,.004),m(.25,-.17,.004),m(-.25,-.17,.004),0x7f7452,WEAVE,.10)
    ok.pipe([p,y+.004,q],[p,y+.018,q],.125,0xdff0fa,GLOW,mobile?14:22,.145,true,.78)
    const f=[[0xe8b43a,0xf6f2e4],[0x8a2c50,0x6cb046],[0xc8622f,0x8fae3a],[0xd9a83e,0xb5402c],[0xeae6d8,0xe8a02c]][k];if(k!==2)for(let j=0;j<8;j++){const e=j*2.4,g=.075*Math.sqrt(j/8);ok.orb(p+g*Math.cos(e),y+.024,q+g*Math.sin(e),.024,f[j%2],0,6,.35,0,.6)}
    else{const e=print.spots.get('置いて'),v=[m(-.21,.36,.006),m(.21,.36,.006),m(.21,.185,.006),m(-.21,.185,.006)],h=z.ink.vertex(v[0],[1,1,1],e[0]+2,e[1]);z.ink.vertex(v[1],[1,1,1],e[0]+e[2]+2,e[1]);z.ink.vertex(v[2],[1,1,1],e[0]+e[2]+2,e[1]+e[3]);z.ink.vertex(v[3],[1,1,1],e[0]+2,e[1]+e[3]);z.ink.ix.push(h,h+1,h+2,h,h+2,h+3)}
   }}
  // 東の壁。地方ごとの食卓。
  const R=z.face([E,23.41],[0,-1]);tall(ok,[E,23.41],[E,18.3],0,0xa87a22)
  R.block(0,0,.86,cap(E,22)-.02,0,.03,taupe,RIBS);R.block(.05,.42,.76,1.82,.03,.055,0xcdb394)
  R.text('食卓',.11,1.62,.40,{c:0x2c211b,out:.060,max:.56});R.image('花',.68,1.90,.10,.10,.062,0x3a2028);R.text('食卓英',.11,1.53,.075,{c:0x2c211b,out:.060,max:.58});R.rect(.11,1.44,.13,.008,.06,0x2c211b);R.text('食卓文',.11,1.13,.25,{c:0x2c211b,out:.060,max:.64});R.text('食卓文英',.11,.82,.27,{c:0x2c211b,out:.060,max:.64})
  for(const [i,s,y,k,note,q] of [[0,1.42,2.18,'北',null,.46],[1,2.16,1.50,'中',null,.50],[2,3.12,2.16,'南','南文',.48],[3,4.06,1.52,'東北','東北文',.46]]){
   R.block(s-.24,y-q-.36,.48,.46,.0,.018,0x3a2028);R.rect(s-.24,y-q-.52,.48,.17,.018,0xcdb394);R.image('花',s-.21,y-q-.17,.075,.075,.022,0xd9c2a4);R.text(k,s-.21,y-q-.33,.13,{c:0xe9d9c4,out:.022,max:.2});if(note)R.text(note,s-.22,y-q-.50,.11,{c:0x3a2028,out:.022,max:.44})
   R.disc(s,y,q,.02,.055,0xd9a071,0xd9a071,{n:mobile?32:52});R.image('皿'+i,s-q,y-q,q*2,q*2,.060,white);R.image('接触',s+.27,y-q-.12,.062,.072,.02,white)
  }
  // 料理の見本と未来食品を分ける黒い幕。
  for(let i=0;i<18;i++){const a=E-i*.162,b=a-.162;ok.wall([a,18.36+(i%2?.05:0)],[b,18.36+(i%2?0:.05)],.04,Math.min(3.3,cap(b,18.4)),0x17171a,CLOTH)}
  ok.pipe([E,3.3,18.38],[7.73,3.3,18.38],.018,black,0,6)
  track(ok,[4.8,4.7,20.6],[-1.2,6.2,20.6],5,[0,-1.9]);track(ok,[8.7,3.95,23.0],[8.7,3.95,18.9],4,[1.4,0])
  duct(ok,[[7.2,4.35,23.2],[7.2,4.35,20.4],[2.2,5.7,20.4]],.18)
  {const u=6.3,d=20.9,y=ceiling(u,d)-.7;ok.box(u-.24,u+.24,y,y+.2,d-.3,d+.3,black);ok.pipe([u,y+.2,d],[u,ceiling(u,d),d],.02,black,0,5)}
 }
 // ── 未来食品・厨房・体験の小室 ─────────────────────
 {
  const z=zone('食と体験'),{ok,air}=z,cap=(u,d)=>Math.min(3.9,ceiling(u,d)-.03)
  ok.quad([mirror(10.9),FLOOR,10.9],[E+.55,FLOOR,10.9],[E+.55,FLOOR,18.3],[mirror(18.3),FLOOR,18.3],0xd2c6ae,EPOXY);roof(ok,10.9,18.3,E,0x6b6250,beam)
  west(ok,10.9,18.44,0,plaster)
  const S=z.face([-1.93,18.31],[1,0]);tall(ok,[-1.93,18.31],[5.64,18.31],0,plaster,0,0,(u,d)=>Math.min(4.75,ceiling(u,d)-.05))
  // 東の壁。FUTURE FOOD。写真の内法比から全幅3.1m。
  tall(ok,[E,18.3],[E,14.37],0,0xd8c8a8);const R=z.face([E,17.86],[0,-1])
  for(let i=0;i<4;i++){const s=.02+i*.765;R.block(s,.32,.745,2.62,.0,.05,0xd6c29c);for(const y of [.55,1.45,1.95,2.8])for(const x of [.03,.715])R.disc(s+x,y,.010,.05,.058,0x55504a,0x55504a,{n:8})
   if(i<3)R.rect(s+.745,.32,.02,2.62,.02,0xff8a2c,GLOW,.75)
   air.quad(R.at(s+.03,1.94,.075),R.at(s+.715,1.94,.075),R.at(s+.715,2.27,.075),R.at(s+.03,2.27,.075),0xf3efe2,0,.12)
   R.image('印'+i,s+.05,1.98,.17,.21,.080,ink);R.text('未'+(i+1),s+.25,[2.14,2.05,2.07,2.07][i],[.11,.18,.17,.17][i],{c:ink,out:.080,max:.44})}
  R.block(.20,2.30,2.62,.36,.05,.23,0xf2f7ff,GLOW,1.0);R.letters('FUTURE FOOD',.52,2.46,.18,{t:.20,wide:1.1,space:.7,width:2.0,a:.23,b:.238,c:0x17181c});R.text('未来',1.51,2.325,.115,{c:0x17181c,out:.238,align:.5,glow:.6})
  const goodsF=[['j',.09,0x2c2620,0x1c1a18],['p',.20,0x24324a,0xd9822c],['p',.13,0xe4dcc8,0x1c2030],['p',.12,0x3a8ac0,0xe8b43a],['p',.18,0xcfc4a0,0x4c8a4a],['p',.16,0x3a8ad0,0xd9622c],['p',.11,0x3a2418,0xb98d50],['p',.19,0xe9ead8,0x4c9a3c],
   ['p',.20,0xc8442c,0xe8c08a],['p',.16,0xc9562c,0xe9dcc0],['p',.20,0x3f9a58,0xf0e8d0],['p',.12,0xd9542c,0x8a1c2c],['p',.16,0x4a4438,0xd8c8a0],['p',.14,0xe9e4cc,0x7fae3a],['p',.18,0xe0a05a,0xf0e4cc],['b',.21,0xc9d6b0,0xb9bdc0],
   ['p',.12,0x5a9a3c,0xe9dcc0],['p',.18,0x7a3a1c,0xd9a83e],['b',.17,0xd9b82c,0xf0ca3a],['p',.15,0xe0a83a,0xb03a7a],['p',.16,0x55504a,0x3a3630],['b',.17,0xe6e4dc,0xb9bdc0,1.4],['b',.17,0x2a1c14,0xb8322c],['c',.19,0x8a5a9a,0xe9dcc0]]
  for(const [i,g] of goodsF.entries()){const j=Math.floor(i/8),s=[.18,.515,.94,1.28,1.72,2.05,2.48,2.79][i%8]+.02,y=1.72-.355*j;R.disc(s,y,.135,.05,.085,0xf2f8ff,0xdfeaf6,{n:mobile?16:26,glow:1.0,kind:GLOW});goods(z,R,s,y-g[1]/2,.13,[[g[0],0,g[1],g[2],g[3],g[4]||1]],1)
   for(let k=0;k<(mobile?12:20);k++){const f=t=>{const a=t/(mobile?12:20)*Math.PI*2;return [Math.cos(a),Math.sin(a)]},[a,b]=f(k),[c,d]=f(k+1);air.quad(R.at(s+a*.138,y+b*.138,.06),R.at(s+c*.138,y+d*.138,.06),R.at(s+c*.112,y+d*.112,.19),R.at(s+a*.112,y+b*.112,.19),0xf4faff,0,.10);air.tri(R.at(s,y,.215),R.at(s+a*.112,y+b*.112,.19),R.at(s+c*.112,y+d*.112,.19),0xf4faff,0,.06)}
   R.block(s-.085,y-.195,.17,.040,.05,.058,0xb9ab8e);R.rect(s-.080,y-.190,.022,.030,.060,ink);R.rect(s+.052,y-.190,.028,.030,.060,0x2a2a2c)}
  // 厨房。北面と西へ折れるガラス、上は木の面。
  const K=z.face([E,14.37],[-1,0]),V=z.face([5.56,14.37],[0,-1]),L=5.09,g0=.95,g1=2.12
  K.block(0,0,L,g0-.04,-.10,0,laminate,VENEER);K.block(0,g1+.05,L,3.88-g1-.05,-.12,0,laminate,VENEER);K.block(0,g0,.30,g1-g0+.05,-.12,0,laminate,VENEER)
  for(const [y,h] of [[g0-.04,.045],[g1,.055]]){K.block(.28,y,L-.28,h,-.62,.03,white);V.block(0,y,.78,h,-.12,.03,white)}
  air.quad(K.at(.30,g0,0),K.at(L,g0,0),K.at(L,g1,0),K.at(.30,g1,0),0xe9f2f4,0,.07);air.quad(V.at(0,g0,0),V.at(.75,g0,0),V.at(.75,g1,0),V.at(0,g1,0),0xe9f2f4,0,.07)
  V.block(.75,0,2.0,3.88,-.10,0,laminate,VENEER);V.block(0,0,.75,g0-.04,-.10,0,laminate,VENEER);V.block(0,g1+.05,.75,3.88-g1-.05,-.10,0,laminate,VENEER)
  // 西の戸。小窓と縁。
  V.block(1.42,0,.88,2.14,.0,.02,0x9c9a92);V.block(1.47,.02,.78,2.07,.02,.032,0xe2dfd8);V.block(1.72,1.22,.16,.46,.032,.036,0x4a5560);V.block(1.55,1.88,.42,.10,.032,.036,0x7fb9b4)
  ok.quad([5.56,3.88,14.37],[E,3.88,14.37],[E,3.88,11.62],[5.56,3.88,11.62],0x6b6250)
  // 横長2面の献立。
  K.block(1.05,2.48,2.92,.86,0,.07,black);K.rect(1.09,2.52,1.40,.78,.073,0x33243f,GLOW,.62);K.rect(2.53,2.52,1.40,.78,.073,0xdfe0ea,GLOW,.85);K.text('献立左',1.18,2.98,.16,{c:white,out:.078,glow:.9,max:.9});K.text('献立',2.62,2.86,.27,{c:0xd9772c,out:.078,glow:.9,max:.6})
  K.disc(3.55,2.90,.33,.075,.080,0x3a2a4a,0x241a30,{n:30,glow:.8});K.disc(3.55,2.90,.27,.080,.084,0xe0b48a,0xd98a5a,{n:26,glow:.8});for(let k=0;k<16;k++)K.disc(3.55+.21*Math.cos(k*2.4)*Math.sqrt(k/16),2.90+.21*Math.sin(k*2.4)*Math.sqrt(k/16),.045,.084,.088,[0xd8322c,0x6cb046,0xf0d8a0,0xe89a6a][k%4],[0xd8322c,0x6cb046,0xf0d8a0,0xe89a6a][k%4],{n:8,glow:.8});for(const s of [1.42,1.92])K.disc(s,2.72,.14,.075,.080,0xe9e4dc,0xb98d6a,{n:18,glow:.7})
  // 厨房の中。こちら側の調理台、鍋、野菜、吊った玉ねぎと棚、奥の壁。
  tall(ok,[E,11.66],[5.62,11.66],0,0xe9e7e0,0,.10,()=>3.85);ok.wall([E,14.3],[E,11.66],0,3.4,0xe9e7e0,0,.10);ok.box(5.7,10.5,FLOOR,.90,13.10,13.75,0xd9d8d4,METAL);ok.box(6.0,10.4,FLOOR,.92,11.75,12.35,0xd9d8d4,METAL)
  for(const [u,c,f] of [[6.55,0x35373b,0xc05a2c],[7.35,0xb9bdc0,0xd9822c],[8.2,0x35373b,0xc9a24a]]){ok.pipe([u,.96,13.95],[u,1.09,13.95],.17,c,METAL,18,.19,false);ok.pipe([u,1.02,13.95],[u,1.05,13.95],.165,f,0,18);ok.pipe([u+.19,1.07,13.95],[u+.42,1.11,13.85],.014,c,METAL,6)}
  ok.pipe([5.98,.96,14.02],[5.98,1.17,14.02],.11,0xb98436,0,16,.15,false);ok.pipe([5.98,1.05,14.02],[5.88,1.45,13.9],.028,0x9a6430,0,8,.035);ok.pipe([6.25,.96,14.18],[6.25,1.06,14.18],.07,0x6a3420,0,14,.09)
  for(let k=0;k<26;k++){const t=k*2.4,m=.11*Math.sqrt(k/26);ok.orb(5.78+m*Math.cos(t),1.09+.05*Math.sin(k),14.18+m*.6*Math.sin(t),.038,[0x4f9a3a,0x6cb046][k%2],0,6)}
  for(const [u,c] of [[8.9,0xe0762c],[9.15,0x5a9a3c],[9.4,0xd8c04a],[9.7,0x6cb046],[9.95,0xc8362c]]){ok.box(u-.11,u+.11,.96,1.02,13.98,14.2,0x8a6a44);for(let k=0;k<5;k++)ok.orb(u-.06+.03*k,1.05,14.08+.03*(k%2),.040,c,0,7)}
  for(let u=6.1;u<9.9;u+=1.25){ok.box(u,u+.95,2.02,2.05,11.70,11.95,pine);for(const x of [u,u+.92])ok.box(x,x+.03,1.72,2.05,11.70,11.95,pine);for(let k=0;k<9;k++)ok.orb(u+.10+k*.095,2.11,11.83,.06,[0x4f9a3a,0x3f7a35][k%2],0,6)}
  ok.pipe([6.0,1.95,12.6],[8.6,1.95,12.6],.012,steel,METAL,6);for(let k=0;k<7;k++)for(let j=0;j<6;j++)ok.orb(6.2+k*.36+.02*(j%2),1.88-j*.075,12.6,.037,k%3?0x9a3560:0xe9e2cc,0,6)
  for(let u=6.3;u<10;u+=1.2)ok.box(u,u+.6,3.3,3.34,12.9,13.0,0xfffaf0,GLOW,1.6)
  // 改札の列。
  for(const [a,b,c,e] of gates.slice(0,4)){ok.box(a,b,FLOOR,.94,c+.10,e-.10,0xb9bdc0,METAL);for(const d of [c+.10,e-.10])ok.pipe([(a+b)/2,FLOOR,d],[(a+b)/2,.94,d],.13,0xc6cacc,METAL,16);ok.box(a-.012,b+.012,.94,.97,c+.06,e-.06,0x83888c,METAL);for(const x of [a-.004,b+.004])ok.box(x-.002,x+.002,.18,.80,c+.28,e-.28,0x6a5cff,GLOW,.62);ok.box((a+b)/2-.05,(a+b)/2+.05,.972,.976,e-.28,e-.20,0x4fd0ff,GLOW,1)}
  for(const [u,k] of [[2.30,1],[2.92,-1],[3.18,1],[3.80,-1],[4.06,1],[5.23,-1]])air.quad([u,.28,13.92],[u,.28,13.92+.30],[u,.86,13.92+.30],[u,.86,13.92],0xdff2ee,0,.22)
  // 小室。木の縦格子と、施術具・四大元素の案内。
  const N=z.face([2.0,10.98],[-1,0]);tall(ok,[2.0,10.98],[mirror(10.98)+.05,10.98],0,0x4a3b2e,0,0,cap);for(let s=.05;s<3.05;s+=.115)N.block(s,0,.052,cap(2-s,11)-.02,0,.045,0xcaa77c)
  const P=z.face([1.95,14.51],[0,-1]);tall(ok,[1.95,14.51],[1.95,10.98],0,laminate,VENEER,0,()=>3.6);tall(ok,[2.05,10.98],[2.05,14.51],0,laminate,VENEER,0,()=>3.6);ok.wall([2.05,14.51],[1.95,14.51],0,3.6,laminate,VENEER);ok.quad([1.95,3.6,14.51],[2.05,3.6,14.51],[2.05,3.6,10.98],[1.95,3.6,10.98],laminate)
  const panel=(F,s,y,w,h,out)=>{F.block(s-.03,y-.04,w+.06,h+.08,0,out,0xe6d9c2);F.rect(s,y,w,h,out+.004,0x3a1f3c)}
  panel(N,.50,1.12,2.05,.98,.09);N.rect(.50,1.12,.42,.98,.097,0xf0762c)
  N.letters('1',1.0,1.86,.15,{t:.2,a:.095,b:.10,c:0xf08a3c});N.text('部1',1.09,1.87,.13,{c:white,out:.102,max:.4});for(const s of [1.28,1.86])N.rect(s,1.18,.008,.82,.098,0xf0762c);N.text('具1',.98,1.36,.085,{c:0xa8dc3a,out:.102,max:.28});N.text('具2',1.34,1.36,.085,{c:0xa8dc3a,out:.102,max:.46});N.text('具3',1.94,1.34,.10,{c:0xa8dc3a,out:.102,max:.52})
  const W=z.face([mirror(11.97)+.05,11.97],[-.10638,1]);for(let s=-.9;s<3.6;s+=.115)W.block(s,0,.052,3.3,0,.045,0xcaa77c)
  panel(W,.12,1.12,2.0,.98,.09);W.letters('2',.18,1.88,.13,{t:.2,a:.095,b:.10,c:0xf08a3c});W.text('部2',.28,1.88,.12,{c:white,out:.102,max:.3});W.text('具4',.18,1.70,.085,{c:0xa8dc3a,out:.102,max:.42});W.text('具5',.72,1.70,.085,{c:0xa8dc3a,out:.102,max:.42});W.text('具6',.18,1.34,.085,{c:0xa8dc3a,out:.102,max:.3});W.text('具3',.72,1.34,.085,{c:0xa8dc3a,out:.102,max:.4});W.rect(1.22,1.16,.008,.90,.098,0xf0762c);W.rect(.66,1.20,.006,.72,.098,0xf0762c);W.rect(.16,1.56,1.0,.006,.098,0xf0762c)
  W.letters('3',1.30,1.80,.20,{t:.2,a:.095,b:.10,c:0xf08a3c});W.text('部3',1.46,1.84,.15,{c:white,out:.102,max:.5});W.text('具7',1.30,1.28,.11,{c:0xa8dc3a,out:.102,max:.76})
  panel(W,2.34,1.02,1.16,1.10,.09);W.rect(3.08,1.02,.42,1.10,.098,0xb6dc3a);W.text('元素',2.40,1.70,.27,{c:white,out:.102,max:.64});for(let i=0;i<3;i++)W.disc(3.16,1.80-i*.26,.05,.10,.104,0x3a1f3c,0x3a1f3c,{n:14})
  // 台と、木の施術具・香りの瓶。
  const desk=(u0,u1,d0,d1,y=.86)=>{ok.box(u0,u1,y-.05,y,d0,d1,0xd9bf98,VENEER);ok.box(u0+.04,u1-.04,FLOOR,y-.05,d0+.04,d1-.04,0xc9ab80,VENEER)}
  desk(-1.30,-.68,12.0,15.48);desk(-.30,1.14,11.05,11.64);desk(1.40,1.90,11.98,13.54,.78)
  for(const [u,d,a] of [[-.05,11.35,.2],[.35,11.40,-.25],[.78,11.33,.1]]){const c=Math.cos(a)*.17,s=Math.sin(a)*.17;ok.pipe([u-c,.89,d-s],[u+c,.89,d+s],.017,0x7a2f1c,0,8);ok.pipe([u+c*.6-s*.55,.89,d+s*.6+c*.55],[u+c*.6+s*.55,.89,d+s*.6-c*.55],.015,0x8a3a22,0,8)}
  ok.pipe([-.95,.86,12.35],[-.95,.94,12.35],.15,0x9a6a3a,WEAVE,16,.19,false);for(let k=0;k<8;k++)ok.orb(-.95+.09*Math.cos(k*2.4),.93,12.35+.09*Math.sin(k*2.4),.035,[0x5a2c1c,0xc05a3c][k%2],0,6)
  for(let k=0;k<6;k++){const d=13.9+k*.20;ok.pipe([-.98,.86,d],[-.98,1.06,d],.055,[0x7fae3a,0xd9a83e,0xc8622f,0x4c8a4a,0xe3c27a,0x8a5a34][k],0,10);air.pipe([-.98,.86,d],[-.98,1.10,d],.066,0xe6f0f2,0,12,.066,false,.12);ok.pipe([-.98,1.10,d],[-.98,1.13,d],.062,0xcaa77c,0,12)}
  for(const [d,c] of [[12.25,0xb8322c],[12.65,0xd9a02c],[13.05,0xb8322c],[13.35,0xe9dcc0]]){ok.box(1.50,1.74,.78,.86,d-.12,d+.12,c);ok.orb(1.62,.90,d,.045,0xe8c04a,0,8)}
  track(ok,[7.8,3.85,17.3],[7.8,3.85,14.9],3,[1.8,0]);track(ok,[5.2,4.5,16.2],[-.6,5.7,16.2],4,[0,-1.4])
  duct(ok,[[5.0,4.9,18],[5.0,4.9,15.6],[1.0,6.4,13.0]],.18)
  // 改札手前の案内台。
  ok.pipe([6.6,FLOOR,16.0],[6.6,FLOOR+.02,16.0],.17,steel,METAL,16);
 }
 // ── 物販と飲食 ───────────────────────────────
 {
  const z=zone('物販'),{ok,air}=z,E2=11.2,r=noise(88)
  ok.quad([mirror(.05)+.0,FLOOR,.05],[E2+.1,FLOOR,.05],[E2+.1,FLOOR,10.9],[mirror(10.9),FLOOR,10.9],0xdcd2be,EPOXY);roof(ok,.06,10.9,E2,0x7a705a,beam,3.1)
  west(ok,.06,10.9,0,white);tall(ok,[mirror(10.86)+.05,10.86],[2.0,10.86],0,0xcaa77c,RIBS)
  tall(ok,[E2,.06],[E2,7.33],2.95,white);tall(ok,[E2,7.33],[E2,10.9],0,white);ok.wall([E,10.9],[E2,10.9],0,3.6,white)
  // 1000000の微笑み。55型縦の画面を5列、互い違いに積む。
  const M=z.face([mirror(4.76)+.05,4.76],[-.10638,1]);M.block(.05,.0,4.42,5.92,0,.10,0xd2b48c,RIBS)
  M.letters('1000000',.55,5.10,.42,{t:.24,gap:.16,a:.10,b:.17,c:white,side:0xd8d4ca});M.letters('SMILES',.55,4.80,.24,{t:.24,gap:.10,a:.10,b:.16,c:white,side:0xd8d4ca});M.letters('OF IMPRESSION',.55,4.63,.135,{t:.24,gap:.085,a:.10,b:.14,c:white,side:0xd8d4ca})
  M.block(2.45,4.60,1.45,.36,.10,.125,lime);M.text('百万',2.52,4.78,.165,{c:ink,out:.13,max:1.3});M.rect(2.52,4.765,1.3,.006,.13,ink);M.text('百万日',2.52,4.625,.115,{c:ink,out:.13,max:1.3})
  for(const [i,y,n] of [[0,.86,3],[1,1.52,2],[2,.78,3],[3,1.46,2],[4,.92,3]])for(let j=0;j<n;j++){const s=.45+i*.735;M.block(s,y+j*1.225,.715,1.215,.10,.19,0x0c0d10);M.rect(s+.012,y+j*1.225+.012,.691,1.191,.192,0x15161c,METAL,.02)}
  // 腰掛4脚。
  for(const u of [-.45,.2,.85,1.45]){ok.pipe([u,FLOOR,10.22],[u,.44,10.22],.17,0xc9a36e,VENEER,14,.19)}
  // 木組みの門。柱と梁、上に積んだ木箱。奥は受渡し口。
  const post=(u,d,h=4.05)=>ok.box(u-.08,u+.08,FLOOR,h,d-.08,d+.08,pine,VENEER)
  for(const [u,d] of [[1.95,7.2],[1.95,11.02],[5.98,11.02],[6.0,7.2]])post(u,d)
  const band=(u0,u1,d0,d1)=>ok.box(u0,u1,2.62,3.42,d0,d1,pine,VENEER);band(1.87,6.08,10.96,11.10);band(1.87,6.08,7.12,7.26);band(1.87,2.01,7.26,10.96);band(5.92,6.08,7.26,10.96)
  for(const d of [8.45,9.7])ok.box(2.0,5.95,2.66,2.78,d-.05,d+.05,pine)
  // 題字は梁の西端、小室の壁際まで寄る（来館取材の正面写真。梁の丈0.80mを基準に読み替え）。
  const F=z.face([6.0,11.10],[-1,0]);F.letters('100000',1.20,3.19,.46,{t:.235,wide:1.1,width:2.74,a:.0,b:.075,c:white,side:0xd8cdb8});F.letters('IMMUNITY-BOOSTING PRODUCTS',1.19,2.99,.118,{t:.24,wide:1.1,space:1.2,width:2.65,a:0,b:.035,c:white,side:0xd8cdb8});F.block(1.14,2.66,2.56,.245,0,.025,lime);F.text('十万',1.39,2.685,.20,{c:ink,out:.03,max:.84});F.rect(2.48,2.70,.012,.165,.03,ink);F.text('十万日',2.77,2.68,.21,{c:ink,out:.03,max:.68})
  const crate=(u,d,y,w,h,e,full)=>{ok.box(u,u+w,y,y+.018,d,d+e,pine,VENEER);ok.box(u,u+w,y+h-.018,y+h,d,d+e,pine,VENEER);for(const x of [u,u+w-.018])ok.box(x,x+.018,y,y+h,d,d+e,0xc99f66,VENEER);if(full)for(let k=0;k<Math.floor(w/.10);k++){const c=[0x3f7a35,0xe9e2cc,0x7a4a24,0xd9a83e,0x4a5a7a,0xf0ede6][Math.floor(r()*6)];ok.pipe([u+.06+k*.10,y+.018,d+e*.5],[u+.06+k*.10,y+.018+h*(.45+.25*r()),d+e*.5],.036,c,0,7)}}
  for(let u=1.95;u<5.7;u+=.46){{const h=.36+.14*r();ok.wall([u,10.71],[u+.42,10.71],3.44,3.44+h,0xb98f58,VENEER);crate(u,10.70,3.44,.42,h,.36,r()>.45)};crate(u,7.12,3.44,.42,.36+.14*r(),.36,r()>.35)}
  for(let d=7.5;d<10.7;d+=.44){for(const u of [1.86,5.80]){const y=3.44,h=.34+.14*r();ok.box(u,u+.32,y,y+.018,d,d+.40,pine);ok.box(u,u+.32,y+h,y+h+.018,d,d+.40,pine);for(const e of [d,d+.382])ok.box(u,u+.32,y,y+h,e,e+.018,0xc99f66)}}
  // 棚。段ごとに瓶・箱・袋。商品名は判読できないため色と形だけ。
  function shelf(u0,u1,d0,d1,levels,along='d'){
   for(const u of [u0,u1-.05])for(const d of [d0,d1-.05])ok.box(u,u+.05,FLOOR,levels.at(-1)+.42,d,d+.05,pine)
   for(const y of levels){ok.box(u0,u1,y-.025,y,d0,d1,pine,VENEER)
    const long=along==='d'?d1-d0:u1-u0;let t=.10
    while(t<long-.10){const kind=r(),h=.10+.15*r(),c=[0xf0ede6,0x8a2c24,0x2f5a3a,0xd9a83e,0x3a3f4a,0xc8622f,0x7fae3a,0xe9dcc0][Math.floor(r()*8)],c2=[0x17181b,0xd8b04a,0xf4f1e8,0x3f7a35][Math.floor(r()*4)]
     for(const q of mobile?[.5]:[.28,.72]){const u=along==='d'?u0+(u1-u0)*q:u0+t,d=along==='d'?d0+t:d0+(d1-d0)*q
      if(kind<.55){ok.pipe([u,y,d],[u,y+h*.78,d],.034,c,0,7);ok.pipe([u,y+h*.78,d],[u,y+h,d],.020,c2,0,6)}else if(kind<.85){ok.box(u-.045,u+.045,y,y+h,d-.045,d+.045,c)}else ok.orb(u,y+.05,d,.06,c,0,7,0,0,.8)}
     t+=kind<.55?.105:.135}
   }
  }
  shelf(1.86,2.32,7.5,10.8,[.32,.78,1.24,1.70]);shelf(5.62,6.02,7.5,10.7,[.32,.78,1.24,1.70])
  shelf(6.30,7.96,5.58,6.04,[.36,.80,1.22],'u');shelf(.30,2.95,.12,.60,[.42,.88,1.34],'u');shelf(.06,2.46,2.12,2.66,[.42,.84],'u');shelf(9.4,11.1,.6,3.1,[.36,.78],'d')
  // 受渡し口と会計。
  const C=z.face([10.62,7.42],[-1,0]);C.block(0,0,4.5,.94,-.12,0,laminate,VENEER);C.block(0,.94,4.5,.05,-.42,.04,0xe9e2d2);for(const s of [0,2.2,4.42])C.block(s,.99,.08,1.63,-.10,0,pine,VENEER);C.block(-.02,2.60,4.6,.86,-.14,0,pine,VENEER);C.letters('PICK UP',.55,2.88,.20,{t:.21,gap:.18,a:0,b:.02,c:0x2c2a28});ok.wall([10.62,7.9],[6.12,7.9],0,3.4,0xe6e0d4)
  for(let k=0;k<9;k++){const u=6.3+k*.48;crate(u,7.08,3.48,.42,.34+.12*r(),.34,r()>.4)}
  const T=z.face([10.61,4.12],[-1,0]);T.block(0,0,1.89,.90,-.44,0,laminate,VENEER);T.block(-.02,.90,1.93,.04,-.48,.03,pine,VENEER);T.block(.95,.70,.70,.03,0,.26,pine,VENEER);ok.box(10.16,10.78,FLOOR,.90,4.14,7.05,laminate,VENEER);ok.box(10.12,10.82,.90,.94,4.12,7.08,pine,VENEER)
  for(const [u,d] of [[9.3,3.9],[10.45,5.2],[10.45,6.3]]){ok.box(u-.13,u+.13,.94,.99,d-.10,d+.10,black);ok.quad([u-.13,.99,d+.02],[u+.13,.99,d+.02],[u+.13,1.16,d-.08],[u-.13,1.16,d-.08],0x2a3140,GLOW,.6)}
  ok.box(8.85,10.0,1.62,1.92,3.70,3.73,white);T.letters('CASHIER',.68,1.765,.135,{t:.2,gap:.10,a:.392,b:.41,c:ink});T.text('会計',1.18,1.63,.11,{c:ink,out:.395,align:.5});for(const u of [8.9,9.96])ok.pipe([u,.94,3.72],[u,1.62,3.72],.010,steel,METAL,6)
  // 献立の立て看板。値段は2025年10月の写真。
  {const B=z.face([9.02,3.30],[-1,0]),s=0;B.block(s,.10,.85,1.98,-.01,.01,0x2c3d2e);B.block(s-.03,.03,.91,.07,-.09,.09,steel,METAL);B.letters('THAI FOOD',.10,1.66,.15,{t:.2,gap:.07,a:.01,b:.014,c:white})
   for(const [i,k] of ['品1','品2','品3','品4'].entries()){const y=1.33-i*.37,x=i%2?.09:.45,q=i%2?.62:.22;B.disc(q,y+.10,.155,.010,.014,0x8a4a2c,0x6a3420,{n:22});B.disc(q,y+.10,.125,.014,.017,[0xd98a4a,0xe0762c,0xe3c27a,0x9a5a2c][i],[0xc8622f,0xb5402c,0x8fae3a,0x6a3a1c][i],{n:18});B.text(k,x,y,.21,{c:0xf4e6c4,out:.016,max:.36})}}
  // 南の改札6基。
  for(const [a,b,c,e] of gates.slice(4)){ok.box(a,b,FLOOR,.94,c+.10,e-.10,0xb9bdc0,METAL);for(const d of [c+.10,e-.10])ok.pipe([(a+b)/2,FLOOR,d],[(a+b)/2,.94,d],.12,0xc6cacc,METAL,16);ok.box(a-.012,b+.012,.94,.97,c+.06,e-.06,0x83888c,METAL);for(const x of [a-.004,b+.004])ok.box(x-.002,x+.002,.18,.80,c+.28,e-.28,0x6a5cff,GLOW,.62)}
  for(const u of [3.36,3.98,4.24,4.87,5.13,6.29,6.55,7.12,7.38,8.43])air.quad([u,.28,2.26],[u,.28,2.54],[u,.86,2.54],[u,.86,2.26],0xdff2ee,0,.22)
  // 天井の配管と灯り。
  duct(ok,[[2.6,7.0,10.4],[2.6,7.0,5.0],[6.6,5.2,3.6],[9.8,3.85,3.6]],.20);duct(ok,[[1.0,7.6,2.0],[5.2,5.7,2.0]],.16)
  track(ok,[8.0,4.4,1.2],[8.0,4.4,6.8],5,[-.6,0]);track(ok,[3.6,5.9,1.2],[3.6,5.9,6.8],5,[-1.2,0]);exitSign(z.face([8.9,.33],[-1,0]),1.6,2.62)
 }
 return zones
}
