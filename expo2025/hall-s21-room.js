// S21 の舞台、階段状の客席、上階、1階奥の通路、天井設備。
import {kind,railing} from './hall-s21-build.js'
import {rect} from './hall-s21-prints.js'
import {base,stair,upper,edge,voidEnd,deckEnd,screen,rearWall,frontWall,windowWall,slant,roof,benches,loops,holo,pillars} from './hall-s21-plan.js'

export const wood=[.158,.068,.044],clad=[.150,.078,.056],white=[.80,.735,.69],black=[.018,.018,.020],steel=[.50,.48,.47],dark=[.034,.032,.034]
const {a:start,tread,rise,count,front,rear}=stair
const slab=2.78

export function room(s,g){
 floors(s);walls(s);seating(s,g);deck(s,g);ceiling(s);stage(s)
}
function floors(s){
 // 斜めの壁に沿う床は台形。上の階も同じ壁の線で切る。
 const strip=(a0,a1,y,b1,inside=.0)=>s.face([[a0,y,slant(a0,inside)],[a1,y,slant(a1,inside)],[a1,y,b1],[a0,y,b1]],wood,kind.floor)
 s.face([[screen,base,frontWall-.2],[8.5,base,frontWall-.2],[8.5,base,rearWall],[screen,base,rearWall]],wood,kind.floor)
 strip(8.541,voidEnd,base,front[0]+.05)
 s.face([[8.5,base,rear[1]],[edge,base,rear[1]],[edge,base,rearWall],[8.5,base,rearWall]],wood,kind.floor)
 strip(20.6,25.55,base,rearWall)
 s.face([[25.55,base,.952],[26.07,base,.952],[26.07,base,rearWall],[25.55,base,rearWall]],wood,kind.floor)
 s.face([[26.07,base,4.3],[windowWall,base,4.3],[windowWall,base,rearWall],[26.07,base,rearWall]],wood,kind.floor)
 // 出入口の敷居。外の舗装へ段差を作らない。
 s.box(.99,3.08,0,base,.36,frontWall,dark,kind.metal,'u')
 s.box(8.42,8.62,0,base+.002,1.86,3.77,dark,kind.metal,'u')
 // 上階
 s.face([[edge,upper,front[0]],[voidEnd,upper,front[0]],[voidEnd,upper,rearWall],[edge,upper,rearWall]],wood,kind.floor)
 strip(voidEnd,deckEnd,upper,rearWall)
 // 上階の縁と裏面
 s.wall([edge,rear[1]],[edge,rearWall],base,upper,clad,kind.panel)
 s.wall([edge,front[0]],[voidEnd,front[0]],base,upper,clad,kind.panel)
 s.wall([deckEnd,slant(deckEnd)],[deckEnd,rearWall],slab,upper,clad,kind.panel)
 s.face([[20.6,slab,slant(20.6)],[deckEnd,slab,slant(deckEnd)],[deckEnd,slab,rearWall],[20.6,slab,rearWall]],[.15,.125,.108],kind.plain)
 // 階段の下端と上端の点字鋲
 for(const [b0,b1] of [front,rear])for(const [a0,y] of [[start-.62,base],[edge+.42,upper]])
  for(let i=0;i<6;i++)for(let j=0;j<22;j++)s.box(a0+i*.06-.011,a0+i*.06+.011,y,y+.005,b0+.12+j*(b1-b0-.24)/21-.011,b0+.12+j*(b1-b0-.24)/21+.011,[.62,.61,.58],kind.metal,'u')
}
function gable(s,a,b0,b1,y0,c,m=0,low=null){
 // 三角屋根の下端まで届く壁。棟の位置で折る。
 const cut=[b0,...(b0<9.56&&b1>9.56?[9.56]:[]),b1]
 for(let i=1;i<cut.length;i++)s.face([[a,low??y0,cut[i-1]],[a,low??y0,cut[i]],[a,roof(cut[i]),cut[i]],[a,roof(cut[i-1]),cut[i-1]]],c,m)
}
function walls(s){
 // 主スクリーンの白壁、投影、床際の黒い巾木
 gable(s,screen,frontWall,rearWall,0,white)
 s.face([[screen+.012,.14,3.3],[screen+.012,.14,rearWall-.02],[screen+.012,5.72,rearWall-.02],[screen+.012,5.72,3.3]],[1,1,1],kind.screen)
 s.box(screen,screen+.02,base,.13,frontWall,rearWall,black,0,'us')
 // 正面側の内壁。東端のガラス戸（退館口）の上まで開け、残りは横張りの茶色い板。
 const top=roof(frontWall)
 s.wall([screen,frontWall],[.985,frontWall],0,top,white)
 s.wall([3.085,frontWall],[8.52,frontWall],0,top,clad,kind.panel)
 s.wall([.985,frontWall],[3.085,frontWall],6.2,top,clad,kind.panel)
 for(const a of [.985,3.085])s.wall([a,.55],[a,frontWall],0,6.2,black)
 // 玄関の戸の上と両脇
 s.wall([8.44,1.05],[8.44,4.72],6.18,roof(4.72),clad,kind.panel)
 s.wall([8.52,frontWall],[8.52,1.06],0,roof(1),clad,kind.panel)
 s.wall([8.42,4.56],[8.541,4.72],0,7.2,white)
 // 斜めの壁の室内側。吹抜けの間は白い投影面、上階の床が届く所から茶色い板。
 const S=(a,y)=>[a,y,slant(a)]
 const span=(a0,a1,y0,y1,c,m)=>s.face([S(a0,y0),S(a1,y0),S(a1,y1),S(a0,y1)],c,m)
 span(8.5,voidEnd,0,5.85,white,0)
 s.face([S(8.5,5.85),S(voidEnd,5.85),S(voidEnd,roof(slant(voidEnd))),S(8.5,roof(slant(8.5)))],black,0)
 {const a0=8.62,a1=17.2,l=(a1-a0)*1.0223;s.face([a0,a1,a1,a0].map((a,i)=>[a,i<2?.16:5.28,slant(a,.175)]),[l/10,0,0],kind.motif,[[0,.0],[l,.0],[l,5.12],[0,5.12]])}
 s.face([S(voidEnd,upper-.3),S(25.55,upper-.3),S(25.55,roof(slant(25.55))),S(voidEnd,roof(slant(voidEnd)))],clad,kind.panel)
 s.face([S(20.6,0),S(25.55,0),S(25.55,upper-.3),S(20.6,upper-.3)],clad,kind.panel)
 // 1階奥の突き当たり
 s.wall([voidEnd,slant(voidEnd)],[voidEnd,front[0]],0,upper,clad,kind.panel)
 // 背面の壁。手前は白、階段の上端付近から茶色い板。奥まった暗い小窓は実写の位置。
 const R=rearWall,hi=roof(R)
 s.wall([screen,R],[13.5,R],0,hi,white)
 s.face([[screen+.02,.16,R-.012],[9.97,.16,R-.012],[9.97,5.3,R-.012],[screen+.02,5.3,R-.012]],[.965,0,0],kind.motif,[[9.65,0],[0,0],[0,5.14],[9.65,5.14]])
 const n=[14.25,16.1,3.65,5.55]
 s.wall([13.5,R],[n[0],R],0,hi,clad,kind.panel);s.wall([n[1],R],[windowWall,R],0,hi,clad,kind.panel)
 s.wall([n[0],R],[n[1],R],0,n[2],clad,kind.panel);s.wall([n[0],R],[n[1],R],n[3],hi,clad,kind.panel)
 s.wall([n[0],R+.42],[n[1],R+.42],n[2],n[3],[.055,.060,.068]);for(const a of n.slice(0,2))s.wall([a,R],[a,R+.42],n[2],n[3],black)
 for(const y of n.slice(2))s.face([[n[0],y,R],[n[1],y,R],[n[1],y,R+.42],[n[0],y,R+.42]],black)
 // 食堂側の外壁の内側。大窓の開口を残す。
 const W=windowWall,l=7.81,r=14.79
 gable(s,W,4.3,l,0,clad,kind.panel);gable(s,W,r,R,0,clad,kind.panel);gable(s,W,l,r,6.05,clad,kind.panel)
 s.wall([26.0,.952],[26.0,4.35],6.16,roof(4),clad,kind.panel);s.wall([26.06,4.35],[W,4.35],0,roof(4.35),clad,kind.panel)
 s.wall([25.55,slant(25.55)],[25.95,.97],0,7,clad,kind.panel)
 // 厨房と売店の背になる仕切り
 s.wall([20.6,slant(20.6)],[20.6,8.6],0,slab,clad,kind.panel)
}
function seating(s,g){
 // 両脇の階段。踏面、蹴込、真鍮色の段鼻。
 const nose=[.66,.47,.24]
 for(const [b0,b1] of [front,rear])for(let k=0;k<count;k++){
  const a=start+k*tread,y=base+k*rise,end=k===count-1?a+.01:a+tread
  s.wall([a,b0],[a,b1],y,y+rise,[.125,.062,.043],kind.panel)
  if(k<count-1)s.face([[a,y+rise,b0],[end,y+rise,b0],[end,y+rise,b1],[a,y+rise,b1]],wood,kind.floor)
  s.box(a-.012,a+.022,y+rise-.006,y+rise+.003,b0,b1,nose,kind.metal,'u')
  // 蹴上に付いた足元灯。左右交互で一段おき。
  if(k%2){
   const turn=((k+1)/2)%2,at=b0===front[0]?(turn?7.28:6.52):(turn?16.12:15.35)
   s.box(a-.022,a+.001,y+.085,y+.125,at-.055,at+.055,[2.4,1.55,.74],kind.glow)
  }
 }
 // 座席の大段は二蹴上ぶん。最上段は上階と同じ高さで続く。
 for(let j=0;j<count/2;j++){
  const a=start+2*j*tread,y=base+2*j*rise,end=j===count/2-1?edge+.01:a+2*tread,b0=front[1],b1=rear[0]
  s.wall([a,b0],[a,b1],y,y+2*rise,[.135,.066,.045],kind.panel)
  s.face([[a,y+2*rise,b0],[end,y+2*rise,b0],[end,y+2*rise,b1],[a,y+2*rise,b1]],wood,kind.floor)
  for(const b of [b0,b1])s.wall([a,b],[a+tread,b],y+rise,y+2*rise,[.12,.06,.042],kind.panel)
  const bench=benches.find(o=>o[0]===j)
  if(bench)s.box(a+tread,end,y+2*rise,y+3*rise,bench[1],b1,[.165,.072,.045],kind.panel,'ue')
  if(bench)s.face([[a+tread,y+3*rise+.001,bench[1]],[end,y+3*rise+.001,bench[1]],[end,y+3*rise+.001,b1],[a+tread,y+3*rise+.001,b1]],wood,kind.floor)
 }
 // 階段の外側面。段形に沿って床まで閉じる。
 for(const b of [front[0],rear[1]])for(let k=0;k<count-1;k++){
  const a=start+k*tread
  s.wall([a,b],[a+tread,b],0,base+(k+1)*rise,clad,kind.panel)
 }
 const slope=(b,k0,k1)=>[start+(k0+.35)*tread,base+(k0+1)*rise,b].concat([start+(k1+.35)*tread,base+(k1+1)*rise,b])
 for(const b of [front[0]+.045,rear[1]-.045]){
  const q=slope(b,0,count-2);railing(s,g,[q.slice(0,3),q.slice(3)],{gap:1.1})
  // 手すり柱の足元の白い送信機。実写で各柱の内側に付く。
  for(let i=0;i<8;i++){const t=(i+.0)/8,a=q[0]+(q[3]-q[0])*t,y=q[1]+(q[4]-q[1])*t;s.block([a+.03,y+.10,b+(b<9?.055:-.055)],[.10,.15,.035],0,[.66,.60,.50])}
 }
 // 下端の低い水平バー
 for(const b of [front[0]+.09])s.chain([[start+.17,base+.98,b],[start-.13,base+.98,b],[start-.13,base+.98,b+.26]],.018,black,kind.gloss)
 // 座席と奥階段の境の輪形手すり
 loops.forEach(([a0,a1],j)=>{
  const y0=base+(2*j+1)*rise,y1=base+(2*j+2)*rise+.72,b=rear[0]
  s.chain([[a0,y0,b],[a0,y1-.07,b],[a0+.07,y1,b],[a1-.07,y1+.02,b],[a1,y1-.05,b],[a1,y0+rise,b]],.02,black,kind.gloss)
 })
}
function deck(s,g){
 const y=upper
 // 先端の手すり。二つの階段口を残し、1階奥の吹抜けを回り込む。
 railing(s,g,[[edge+.05,y,front[1]],[edge+.05,y,rear[0]]],{gap:1.2})
 railing(s,g,[[edge+.05,y,front[0]+.02],[voidEnd+.04,y,front[0]+.02],[voidEnd+.04,y,slant(voidEnd)+.05]],{gap:1.15})
 railing(s,g,[[edge+.05,y,rear[1]],[edge+.05,y,rearWall-.05]],{gap:.9})
 railing(s,g,[[deckEnd-.08,y,slant(deckEnd)+.05],[deckEnd-.08,y,rearWall-.05]],{gap:1.25})
 // 食堂の吹抜けとの間に掛かる黒い幕（7月30日と10月3日の実写にある仕立て）。
 const a=deckEnd-.30,b0=1.75,b1=17.95,n=mobileFolds
 for(let i=0;i<n;i++){
  const u=b0+(b1-b0)*i/n,w=b0+(b1-b0)*(i+1)/n,o=x=>a-.055*Math.sin(x*8.7)-.03*Math.sin(x*3.1)
  s.face([[o(u),y+.02,u],[o(w),y+.02,w],[o(w),roof(w)-.62,w],[o(u),roof(u)-.62,u]],[.050,.050,.058],kind.drape)
 }
 // 床に貼られた黄黒の帯と誘導灯
 const tape=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.round(l/.13),d=[(q[0]-p[0])/l,(q[1]-p[1])/l];for(let i=0;i<m;i++){const a0=p[0]+d[0]*i*l/m,b0=p[1]+d[1]*i*l/m,a1=p[0]+d[0]*(i+1)*l/m,b1=p[1]+d[1]*(i+1)*l/m,o=[-d[1]*.024,d[0]*.024];s.face([[a0-o[0],y+.004,b0-o[1]],[a1-o[0],y+.004,b1-o[1]],[a1+o[0],y+.004,b1+o[1]],[a0+o[0],y+.004,b0+o[1]]],i%2?[.03,.03,.03]:[.70,.45,.05])}}
 tape([edge+.35,8.0],[edge+1.65,8.0]);tape([edge+1.65,8.0],[edge+1.65,14.6]);tape([edge+1.65,14.6],[edge+.35,14.6])
 for(const [u,w] of [[17.25,7.1],[17.25,15.7]]){s.box(u-.13,u+.13,y,y+.006,w-.17,w+.17,[.2,.2,.2],kind.metal,'u');s.face([[u-.1,y+.008,w-.14],[u+.1,y+.008,w-.14],[u+.1,y+.008,w+.14],[u-.1,y+.008,w+.14]],[.55,.95,.80],kind.glow);s.face([[u-.02,y+.010,w-.09],[u+.02,y+.010,w-.09],[u+.02,y+.010,w+.09],[u-.02,y+.010,w+.09]],[.02,.36,.22],kind.glow)}
}
const mobileFolds=180
function ceiling(s){
 // 黒い布張りの切妻天井
 const E=[screen,windowWall]
 s.face([[E[0],roof(frontWall),frontWall],[E[1],roof(frontWall),frontWall],[E[1],roof(9.56),9.56],[E[0],roof(9.56),9.56]],[.046,.043,.047])
 s.face([[E[0],roof(9.56),9.56],[E[1],roof(9.56),9.56],[E[1],roof(rearWall),rearWall],[E[0],roof(rearWall),rearWall]],[.046,.043,.047])
 // 布の下に見える鉄骨の登り梁と、壁からの方杖
 for(let a=2.15;a<28;a+=4.05){
  for(const [p,q] of [[frontWall,9.56],[9.56,rearWall]])if(a<8.4||a>25.5||p>9)s.bar([a,roof(p)-.10,p],[a,roof(q)-.10,q],.055,steel,kind.metal,4)
   else s.bar([a,roof(slant(a)+.2)-.10,slant(a)+.2],[a,roof(q)-.10,q],.055,steel,kind.metal,4)
  s.bar([a,roof(rearWall)-1.35,rearWall-.03],[a,roof(rearWall-1.35)-.12,rearWall-1.35],.042,steel,kind.metal,4)
  const n=a<8.4?frontWall:slant(a);s.bar([a,roof(n)-1.35,n+.03],[a,roof(n+1.35)-.12,n+1.35],.042,steel,kind.metal,4)
 }
 for(const b of [5.6,8.6,11.4,14.5])s.bar([screen+.05,5.88,b],[screen+1.8,roof(b)-.12,b],.036,steel,kind.metal,4)
 for(const b of [3.2,6.4,12.7,15.9])s.bar([screen,roof(b)-.055,b],[windowWall,roof(b)-.055,b],.02,black,0,4)
 // 黒い布ダクト。長手に二本。
 const duct=(p,q,r)=>{const n=Math.ceil(Math.hypot(...q.map((v,i)=>v-p[i]))/1.05);for(let i=0;i<n;i++){const u=p.map((v,j)=>v+(q[j]-v)*i/n),w=p.map((v,j)=>v+(q[j]-v)*(i+1)/n);s.bar(u,w,r,[.028,.028,.031],kind.gloss,12);s.bar(w,w.map((v,j)=>v+(q[j]-p[j])*.0016),r+.013,[.05,.05,.053],kind.gloss,12)}}
 duct([6.0,6.85,7.2],[22.6,6.85,7.2],.24);duct([6.0,6.75,13.4],[22.6,6.75,13.4],.24)
 // 照明を吊る黒いトラスと灯体
 const truss=(p,q)=>{
  const l=Math.hypot(q[0]-p[0],q[2]-p[2]),d=[(q[0]-p[0])/l,(q[2]-p[2])/l],o=[-d[1]*.13,d[0]*.13],at=(t,i,j)=>[p[0]+(q[0]-p[0])*t+o[0]*i,p[1]+j*.26,p[2]+(q[2]-p[2])*t+o[1]*i]
  for(const i of [-1,1])for(const j of [0,1])s.bar(at(0,i,j),at(1,i,j),.024,dark,kind.metal,5)
  const n=Math.round(l/.34);for(let k=0;k<n;k++)for(const i of [-1,1])s.bar(at(k/n,i,k%2),at((k+1)/n,i,1-k%2),.010,dark,kind.metal,4)
  for(let k=0;k<n;k+=2)s.bar(at(k/n,-1,0),at((k+1)/n,1,0),.010,dark,kind.metal,4)
  for(const t of [.12,.88]){const c=at(t,0,1);s.bar(c,[c[0],roof(c[2])-.05,c[2]],.008,steel,0,4)}
 }
 const head=(a,y,b,aim=0)=>{s.block([a,y-.12,b],[.30,.12,.22],aim,dark,kind.gloss);for(const k of [-1,1])s.block([a+k*.13*Math.cos(aim),y-.40,b+k*.13*Math.sin(aim)],[.03,.30,.10],aim,dark,kind.gloss);s.bar([a,y-.32,b],[a-.10,y-.58,b],.085,dark,kind.gloss,10,.10);s.bar([a-.10,y-.58,b],[a-.105,y-.592,b],.075,[.30,.28,.42],kind.glow,10)}
 truss([13.6,5.72,5.6],[13.6,5.72,13.6]);for(const b of [6.4,8.0,9.7,11.3,12.8])head(13.6,5.72,b,Math.PI/2)
 truss([4.6,5.88,8.2],[4.6,5.88,14.8]);for(const b of [9.0,11.5,14.0])head(4.6,5.88,b,Math.PI/2)
 truss([8.6,6.05,6.0],[8.6,6.05,9.4])
 // 投影機を収めた吊り枠
 for(const [a,b,t] of [[6.2,6.7,0],[6.2,11.9,0],[10.0,9.4,.4],[9.0,14.9,Math.PI/2]]){
  const y=5.35;for(const i of [-1,1])for(const k of [-1,1])s.bar([a+i*.38,y,b+k*.30],[a+i*.38,y+.42,b+k*.30],.016,dark,kind.metal,4)
  for(const h of [0,.42])s.chain([[a-.38,y+h,b-.3],[a+.38,y+h,b-.3],[a+.38,y+h,b+.3],[a-.38,y+h,b+.3],[a-.38,y+h,b-.3]],.016,dark,kind.metal,4)
  s.block([a,y+.05,b],[.55,.24,.42],t,[.06,.06,.065],kind.gloss);s.bar([a-.27*Math.cos(t),y+.16,b-.27*Math.sin(t)],[a-.42*Math.cos(t),y+.14,b-.42*Math.sin(t)],.065,[.05,.05,.06],kind.gloss,10)
  s.bar([a,y+.42,b],[a,roof(b)-.06,b],.018,dark,kind.metal,5)
 }
 // スクリーン壁と背面壁の小型スピーカー
 const speaker=(a,y,b,t)=>{s.block([a,y,b],[.20,.31,.20],t,black,kind.gloss);s.bar([a,y+.2,b],[a+.16*(b>18?0:-1),y+.2,b+(b>18?.16:0)],.02,black,kind.metal,5)}
 for(const b of [7.8,9.35,11.2,13.05,14.8])speaker(screen+.18,5.98,b,.12)
 for(const a of [2.9,5.4,7.7,11.4])speaker(a,5.72,rearWall-.18,.1)
 for(const [a,b] of [[2.4,2.3],[5.8,2.4],[17.6,5.2],[19.2,8.4],[20.4,11.2],[20.4,13.0],[20.4,15.2],[18.6,16.2],[21.0,5.0]]){s.bar([a,roof(b)-.06,b],[a,6.15,b],.012,dark,0,5);s.bar([a,6.16,b],[a-.05,5.93,b],.055,dark,kind.gloss,9,.068);s.bar([a-.05,5.93,b],[a-.052,5.922,b],.055,[1.9,1.65,1.25],kind.glow,9)}
}
function stage(s){
 // 床際の機材。左から箱型スピーカー、青・黄・赤の帯灯、首振り灯。位置は10月3日の正面写真。
 const bar=(b0,b1,c)=>{s.box(.52,.70,base,base+.14,b0,b1,dark,kind.gloss,'u');const n=Math.round((b1-b0)/.075);for(let i=0;i<n;i++)s.box(.695,.712,base+.035,base+.118,b0+(i+.05)*(b1-b0)/n,b0+(i+.95)*(b1-b0)/n,c,kind.glow,'su')}
 const blue=[.10,.09,1.9],amber=[1.75,1.12,.22],red=[1.8,.07,.05]
 for(const [b0,b1] of [[6.0,6.75],[9.7,10.2],[13.1,13.65],[17.05,17.95]])s.box(.42,.90,base,base+.40,b0,b1,black,kind.gloss,'u')
 bar(6.8,7.85,blue);bar(8.5,9.6,blue);bar(10.25,11.35,amber);bar(11.9,13.0,amber);bar(14.1,15.1,red);bar(15.75,17.0,red)
 for(const [b,c] of [[8.13,[1.0,1.4,2.2]],[11.67,[2.2,1.7,.9]],[15.27,[2.1,.32,.24]]]){
  s.box(.50,.78,base,base+.11,b-.14,b+.14,black,kind.gloss,'u');for(const k of [-1,1])s.box(.60,.68,base+.11,base+.34,b+k*.13-.015,b+k*.13+.015,black,kind.gloss)
  s.bar([.58,base+.27,b],[.76,base+.31,b],.095,black,kind.gloss,12,.11);s.bar([.76,base+.31,b],[.765,base+.311,b],.088,c,kind.glow,12)
 }
 // 立体像を映す黒い什器。斜めの透明板の奥に像、上に庇。
 const [a0,a1,b0,b1]=holo,y=base
 s.box(a0,a1,y,y+.86,b0,b1,black,kind.gloss,'u')
 s.face([[a0,y+1.72,b0+.06],[a0,y+1.72,b1-.06],[a1+.05,y+1.80,b1],[a1+.05,y+1.80,b0]],black,kind.gloss)
 s.face([[a0,y+.86,b0+.05],[a0,y+.86,b1-.05],[a0,y+1.72,b1-.05],[a0,y+1.72,b0+.05]],[.010,.012,.022],kind.gloss)
 for(const b of [b0+.03,b1-.03])s.face([[a0,y+.86,b],[a1-.10,y+.86,b],[a0+.12,y+1.72,b],[a0,y+1.72,b]],[.012,.013,.018],kind.gloss)
 for(const b of [b0+.02,b1-.02])s.bar([a1-.10,y+.86,b],[a1+.03,y+1.78,b],.014,black,kind.gloss,5)
 // 映されていた石の結び目（木組みの十字形）。10月3日の像。
 const c=[a0+.42,y+1.30,(b0+b1)/2],pale=[.66,.72,.80]
 for(const [p,q] of [[[-.02,-.17,-.17],[.02,.17,.17]],[[.02,-.17,.17],[-.02,.17,-.17]],[[0,-.05,-.22],[0,.05,.22]]])for(const o of [-.05,.05])s.bar([c[0]+p[0]+o,c[1]+p[1],c[2]+p[2]],[c[0]+q[0]+o,c[1]+q[1],c[2]+q[2]],.036,pale,kind.glow,4)
 // 誘導灯。スクリーン壁の左、什器の上。
 s.box(screen,screen+.05,2.32,2.56,3.95,4.19,[.8,.8,.8],0,'s')
 s.picture([screen+.054,3.96],[screen+.054,4.18],2.33,2.55,rect.exit,kind.display,[1.15,1.15,1.15])
}
export function entrance(s,g){
 // 開けた扉の枠。既設の固定枠は残し、可動部だけを内外へ開く。
 const leaf=(hinge,dir,w,h,frame=[.035,.038,.045])=>{
  const [a,b]=hinge,q=[a+dir[0]*w,b+dir[1]*w],t=Math.atan2(dir[1],dir[0])
  for(const r of [.035,.965])s.block([a+dir[0]*w*r,base+.005,b+dir[1]*w*r],[.07,h,.045],t,frame,kind.metal)
  for(const [y,k] of [[base+.005,.10],[h-.07,.075]])s.block([(a+q[0])/2,y,(b+q[1])/2],[w,k,.045],t,frame,kind.metal)
  g.face([[a,.12,b],[q[0],.12,q[1]],[q[0],h-.07,q[1]],[a,h-.07,b]],[.5,.6,.66])
  const p=[a+dir[0]*w*.88,b+dir[1]*w*.88];for(const k of [-1,1])s.bar([p[0]-dir[1]*.07*k,.82,p[1]+dir[0]*.07*k],[p[0]-dir[1]*.07*k,1.32,p[1]+dir[0]*.07*k],.014,[.5,.5,.48],kind.metal,8)
 }
 leaf([8.60,1.86],[.985,-.17],.95,2.22);leaf([8.60,3.77],[.985,-.17],.95,2.22)
 leaf([1.05,.52],[-.12,-.99],.98,2.35);leaf([3.02,.52],[.12,-.99],.98,2.35)
 leaf([26.12,1.68],[.985,-.17],.93,2.22);leaf([26.12,3.60],[.985,.17],.93,2.22)
 // 玄関脇の案内モニター。上の「展示 EXHIBITION」は既設の外装にあるので足さない。
 const O=(a,h,k)=>[a,h,slant(a,0)-k],plate=(a0,a1,y0,y1,k,r,m,c)=>s.face([O(a0,y0,k),O(a1,y0,k),O(a1,y1,k),O(a0,y1,k)],c,m,[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]])
 {const [l,r,b,t]=[9.02,10.42,1.32,2.12];s.face([O(l-.03,b-.03,.075),O(r+.03,b-.03,.075),O(r+.03,t+.03,.075),O(l-.03,t+.03,.075)],black,kind.gloss);for(const q of [[l-.03,l-.03,b-.03,t+.03],[r+.03,r+.03,b-.03,t+.03]])s.face([O(q[0],q[2],0),O(q[0],q[2],.075),O(q[0],q[3],.075),O(q[0],q[3],0)],black);for(const y of [b-.03,t+.03])s.face([O(l-.03,y,0),O(r+.03,y,0),O(r+.03,y,.075),O(l-.03,y,.075)],black);plate(l,r,b,t,.080,rect.welcome,kind.display,[1.25,1.25,1.25])}
}
