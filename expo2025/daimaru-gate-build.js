// 東ゲート店の外装、ガラス面、床・天井・壁、会計と裏通路。数値はすべて店の局所座標（m）。
import {A,F,L,R,front,back,rear,bay,roofAt,partition,entry,leave,forecourt,sideCourt,shut,tills,lanternWall,counter,fold,side,low,world} from './daimaru-gate-plan.js'
import {K} from './daimaru-gate-kit.js'
const iron=0x24262a,black=0x1b1c20,larch=0xb98a5a,glulam=0xc08a55,wall=0x35363a
export const glazed=[7.387,21.433],lintel=2.31,sash=[.04,3.17]
// 正面18枚、側面33枚。正面の黒い見切りの位置は公式の正面写真で数えた。
export const panes=18,sidePanes=33,sideRange=[-11.64,14.62]
const face=front+.26,flank=L-.24

// 日射と夜間の外灯を既存の外装と同じ材質で受ける面。
export function shell(){
 const pos=[],col=[],nor=[],uv=[]
 function quad(p,q,r,s,hex,n,shade=1){
  const c=[(hex>>16&255)/255*shade,(hex>>8&255)/255*shade,(hex&255)/255*shade],m=[A[0]*n[0]-A[1]*n[2],n[1],A[1]*n[0]+A[0]*n[2]]
  for(const a of [p,q,r,r,s,p]){pos.push(...world(...a));col.push(...c);nor.push(...m);uv.push(a[0]+a[2],a[1])}
 }
 return {pos,col,nor,uv,quad}
}
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
export function cladding(){
 const s=shell()
 // 面ごとの置き方。a は面に沿う位置、d は外への張り出し。
 const planes={f:{at:(a,y,d)=>[a,y,front+d],n:[0,0,1],side:[1,0,0]},l:{at:(a,y,d)=>[L-d,y,a],n:[-1,0,0],side:[0,0,1]},r:{at:(a,y,d)=>[R+d,y,a],n:[1,0,0],side:[0,0,1]}}
 function board(k,a,b,y,h,d,hex,shade=1){const {at,n}=planes[k];s.quad(at(a,y,d),at(b,y,d),at(b,h,d),at(a,h,d),hex,n,shade)}
 function bar(k,a,b,y,h,d,e,hex){
  const {at,n,side}=planes[k];s.quad(at(a,y,e),at(b,y,e),at(b,h,e),at(a,h,e),hex,n)
  s.quad(at(a,h,d),at(b,h,d),at(b,h,e),at(a,h,e),hex,[0,1,0]);s.quad(at(a,y,d),at(b,y,d),at(b,y,e),at(a,y,e),hex,[0,-1,0])
  s.quad(at(a,y,d),at(a,y,e),at(a,h,e),at(a,h,d),hex,side.map(v=>-v));s.quad(at(b,y,d),at(b,y,e),at(b,h,e),at(b,h,d),hex,side)
 }
 const boards=(k,a,b,y,h,w,d,seed)=>{
  const n=Math.max(1,Math.round((b-a)/w)),g=(b-a)/n
  for(let i=0;i<n;i++){const t=.92+.13*rnd(i*3.1+seed);board(k,a+i*g+.003,a+(i+1)*g-.003,y,h,d,0xe8c79e,t)}
  board(k,a,b,y,h,d-.012,0xb3946d)
 }
 function upper(k,a,b){
  // 上段は細い縦板、中段は幅広の板と縦の押縁、黒い水切り、下端の横桟。
  boards(k,a,b,5.60,7.02,.105,.03,k.charCodeAt(0));bar(k,a,b,7.0,7.1,-.02,.07,0x2b2d31)
  bar(k,a,b,5.545,5.60,0,.055,0x33302e)
  boards(k,a,b,3.47,5.545,.24,.018,k.charCodeAt(0)+40)
  bar(k,a,b,3.425,3.47,0,.05,0x3a3430);boards(k,a,b,3.17,3.425,.16,.03,k.charCodeAt(0)+80)
 }
 upper('f',L,R);upper('l',rear,front)
 for(let u=L;u<R+.1;u+=bay)bar('f',Math.max(L,u-.045),Math.min(R,u+.045),3.47,5.545,.018,.06,0xdab68a)
 for(let v=front;v>rear;v-=bay)bar('l',Math.max(rear,v-.045),Math.min(front,v+.045),3.47,5.545,.018,.06,0xdab68a)
 // ガラスのない範囲。正面右はバックヤード、側面の奥は連結棟。
 boards('f',glazed[1]+.05,R,.02,3.17,.24,.02,11);boards('l',rear,leave[0]-.2,.02,3.17,.24,.02,17)
 bar('f',glazed[1]+.05,R,0,.14,0,.05,0x8f8f8d);bar('l',rear,leave[0]-.2,0,.14,0,.05,0x8f8f8d)
 // 右寄りの換気口。横羽根2連。
 bar('f',21.72,25.9,3.36,4.1,.02,.05,0x26272b)
 for(const a of [21.78,23.86])for(let i=0;i<9;i++)bar('f',a,a+1.98,3.42+i*.072,3.46+i*.072,.05,.085,0x3a3c41)
 // 右側面は隣の歩道側。窓のない板壁。
 boards('r',rear,front,.02,5.55,.24,.02,29);bar('r',rear,front,5.55,5.66,0,.06,0x2b2d31)
 return s
}

// 屋外の取合い。既設レールはそのまま使い、両脇は壁際の通行制限が切れる位置で地盤に戻す。
export function outsidePaving(k){
 const {use,quad,form}=k,gray=0x969593
 use(K.paint)
 function triangle(p,q,r){
  const [x,y,z]=q.map((v,i)=>v-p[i]),[u,v,w]=r.map((a,i)=>a-p[i])
  const cross=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...cross)
  const n=cross.map(a=>a/len)
  form({p:[...p,...q,...r],n:[...n,...n,...n],i:[0,1,2]},gray)
 }
 function join({a,b,pad,start,edge,end,height},at){
  const pt=(x,d)=>at(x,height(x,d),d)
  // 中央は一枚の平面。左右のすり付けは歩行面と同じ折れ線で分ける。
  quad(pt(a+pad,start),pt(a+2*pad,edge),pt(b-2*pad,edge),pt(b-pad,start),gray)
  quad(pt(a+2*pad,edge),pt(a+pad,end),pt(b-pad,end),pt(b-2*pad,edge),gray)
  for(const [x,s] of [[a,pad],[b,-pad]]){
   const l=x+s,r=x+2*s
   quad(pt(x,start),pt(x,edge),pt(l,edge),pt(l,start),gray)
   triangle(pt(l,start),pt(l,edge),pt(r,edge))
   triangle(pt(l,edge),pt(l,end),pt(r,edge))
   triangle(pt(x,start),at(x,0,start),pt(x,edge))
  }
 }
 join(forecourt,(u,y,v)=>[u,y,v])
 join(sideCourt,(v,y,d)=>[-d,y,v])
 // 側面はレール内端から測量外壁まで160mm。壁線より店内に延ばさない。
 const [p,q]=leave,u=flank+.08,h=sideCourt.height(p,sideCourt.start)
 quad([u,h,p],[u,h,q],[L,F,q],[L,F,p],gray)
 for(const v of leave){
  quad([flank+.02,0,v],[u,0,v],[u,F,v],[flank+.02,F,v],gray)
  quad([u,0,v],[L,0,v],[L,F,v],[u,h,v],gray)
 }
}

export function store(k,C,mobile){
 const {use,box,beam,quad,tube,lathe,pane,card,within}=k
 glassFront();glassSide();room();ceiling();cashier();passage()
 // 黒いサッシ、上の横桟、二重の下枠。
 function mullions(at,a,b,n,opening){
  use(K.iron)
  for(let i=0;i<=n;i++){
   const x=a+(b-a)*i/n
   if(opening&&x>opening[0]-.35&&x<opening[1]+.35)continue
   beam(at(x,sash[0],0),at(x,sash[1],0),.058,.09,iron)
  }
  const top=sash[1]-.04,bottom=sash[0]+.03
  beam(at(a,top,0),at(b,top,0),.1,.09,iron)
  // 大丸松坂屋の正面写真。下枠は左右の縦枠（幅75mm）で止まり、開口を横切らない。
  const runs=opening?[[a,opening[0]-.0375],[opening[1]+.0375,b]]:[[a,b]]
  for(const [l,r] of runs)beam(at(l,bottom,0),at(r,bottom,0),.1,.09,iron)
 }
 function glassFront(){
  const at=(u,y,d)=>[u,y,face+d],[a,b]=glazed,g=(b-a)/panes,unit=[a+7*g,b-4*g]
  mullions(at,a,b,panes,entry)
  use(K.iron);beam(at(a,lintel,0),at(b,lintel,0),.07,.07,iron)
  for(const u of entry)beam(at(u,0,0),at(u,lintel,0),.075,.1,black)
  // ガラスの箱の両端の袖と天端。
  box(a-.03,a+.03,0,3.21,front,face,iron);box(b-.03,b+.03,0,3.21,front,face,iron);box(a-.03,b+.03,3.19,3.25,front,face+.05,black)
  // 扉の組の上部は不透明な黒い幕板。
  box(unit[0],unit[1],lintel+.03,3.15,face-.05,face-.02,0x222329)
  for(let i=0;i<panes;i++){
   const l=a+g*i+.03,r=a+g*(i+1)-.03
   if(l<unit[0]-.01||r>unit[1]+.01)pane(at(l,lintel+.035,0),at(r,lintel+.035,0),at(r,3.12,0),at(l,3.12,0))
   if(r<entry[0]+.02||l>entry[1]-.02)pane(at(l,.11,0),at(r,.11,0),at(r,lintel-.035,0),at(l,lintel-.035,0))
  }
  // 両側へ引いた自動扉の框とガラス。
  for(const [l,r]of [[entry[0]-1.06,entry[0]-.02],[entry[1]+.02,entry[1]+1.06]]){
   use(K.iron);for(const u of [l,r])beam(at(u,.03,-.1),at(u,lintel-.04,-.1),.05,.045,black);for(const y of [.06,lintel-.07])beam(at(l,y,-.1),at(r,y,-.1),.045,.07,black)
   pane(at(l,.1,-.1),at(r,.1,-.1),at(r,lintel-.1,-.1),at(l,lintel-.1,-.1))
  }
  use(K.iron);box(entry[0]-1.1,entry[1]+1.1,lintel-.02,lintel+.12,face-.16,face-.04,black)
  // 入口のマットとレール。
  use(K.cloth);box(entry[0]+.12,entry[1]-.12,F,F+.012,front-1.5,front-.15,0x3b3d40);use(K.mirror);box(entry[0],entry[1],F,F+.006,face-.13,face-.07,0x8d8f92)
  // 暖簾の竿と腕金。
  use(K.iron);tube([[12.6,3.34,face+.17],[18.3,3.34,face+.17]],.022,0x2c2622,8)
  for(let i=0;i<6;i++){const u=13.0+i*.98;beam([u,3.34,front+.03],[u,3.34,face+.19],.03,.03,0x2c2622);beam([u,3.34,face+.17],[u,3.42,face+.17],.026,.026,0x2c2622)}
  // 看板。4灯の投光器と、右端の入口案内。
  use(K.paint);box(11.78,18.81,4.38,6.472,front+.03,front+.13,0xdfe2e6);card(C.sign,[11.79,4.39,front+.134],[18.8,4.39,front+.134],[18.8,6.462,front+.134],[11.79,6.462,front+.134])
  use(K.iron)
  for(const u of [12.38,14.19,16.068,18.022]){beam([u,4.02,front+.03],[u,4.06,front+.40],.03,.03,black);beam([u,4.06,front+.40],[u,4.2,front+.52],.03,.03,black);within(u,4.23,front+.54,0,()=>box(-.12,.12,-.055,.055,-.045,.045,black))}
  use(K.paint);box(21.56,23.62,.24,3.12,front+.05,front+.09,0xe4e6ea);card(C.entrance,[21.57,.25,front+.094],[23.61,.25,front+.094],[23.61,3.11,front+.094],[21.57,3.11,front+.094])
  use(K.iron);for(const u of [22.05,23.1]){beam([u,3.3,front+.03],[u,3.32,front+.28],.03,.03,black);within(u,3.3,front+.3,0,()=>box(-.07,.07,-.05,.05,-.05,.05,black))}
  // ガラスの掲示。営業時間は扉の両脇、白い紙は左の6か所。
  use(K.paint,{glow:.10});for(const u of [12.98,16.95])card(C.hours,[u,.98,face+.012],[u+1.24,.98,face+.012],[u+1.24,1.86,face+.012],[u,1.86,face+.012],{decal:true})
  ;[8.05,9.05,10.05,11.05,11.75,12.5].forEach((u,i)=>card(C.notice[i%3],[u,1.36,face-.01],[u+.56,1.36,face-.01],[u+.56,1.76,face-.01],[u,1.76,face-.01]))
  // 柱と筋交い。
  use(K.wood);const post=(u,w=.24)=>beam([u,F,14.46],[u,4.5,14.46],w,.22,larch)
  post(7.62,.46);for(let i=1;i<=6;i++)post(L+bay*i);for(const [l,r]of [[7.86,9.46],[12.1,14.26],[16.9,19.06]]){beam([l,.16,14.52],[r,3.06,14.52],.10,.17,larch);beam([l,3.06,14.41],[r,.16,14.41],.10,.17,larch)}
 }
 function glassSide(){
  const at=(v,y,d)=>[flank-d,y,v],[a,b]=sideRange,g=(b-a)/sidePanes,door=v=>v>shut[0]-.05&&v<shut[1]+.05
  mullions(at,a,b,sidePanes)
  use(K.iron);beam(at(a,lintel,0),at(b,lintel,0),.07,.07,iron)
  box(flank,L,0,3.21,b-.03,b+.03,iron);box(flank-.05,L,3.19,3.25,a,b,black)
  for(let i=0;i<sidePanes;i++){
   const l=a+g*i+.03,r=a+g*(i+1)-.03
   pane(at(l,.11,0),at(r,.11,0),at(r,lintel-.035,0),at(l,lintel-.035,0));if(!door((l+r)/2))pane(at(l,lintel+.035,0),at(r,lintel+.035,0),at(r,3.12,0),at(l,3.12,0))
  }
  // 閉じた側面扉。黒い幕板、引き違いの框。
  box(flank+.02,flank+.05,lintel+.03,3.15,shut[0],shut[1],0x222329);box(flank-.02,flank+.1,lintel-.08,lintel+.08,shut[0]+.6,shut[1]-.6,black)
  for(const v of [6.46,7.5,7.58,8.62])beam([flank+.06,.05,v],[flank+.06,lintel-.08,v],.05,.05,black)
  // 出口の組。扉は開けた位置、上に黒い幕板。
  const [p,q]=leave;box(flank,L+.06,0,3.21,q+.02,q+.1,black);box(flank,L+.06,0,3.21,p-.2,p-.02,black);box(flank+.02,flank+.06,lintel+.02,3.19,p-.02,q+.02,0x222329);box(flank-.02,L+.04,lintel-.06,lintel+.06,p,q,black)
  use(K.mirror);box(flank+.02,flank+.08,F,F+.006,p,q,0x8d8f92)
  use(K.iron);tube([[flank-.17,2.9,p-.12],[flank-.17,2.9,q+.12]],.02,0x2c2622,8);for(const v of [p+.1,(p+q)/2,q-.1])beam([L,2.9,v],[flank-.19,2.9,v],.03,.03,0x2c2622)
  use(K.wood);for(let i=1;i<=11;i++)beam([7.5,F,front-bay*i],[7.5,4.6,front-bay*i],.24,.24,larch)
  for(const v of [front-bay,front-bay*6,front-bay*9]){beam([7.46,.16,v-.12],[7.46,3.06,v-bay+.12],.12,.17,larch);beam([7.58,3.06,v-.12],[7.58,.16,v-bay+.12],.12,.17,larch)}
 }
 function room(){
  use(K.floor);const n=mobile?3:6
  for(let i=0;i<n;i++)for(let j=0;j<2*n;j++){const a=L+(partition-L)*i/n,b=L+(partition-L)*(i+1)/n,c=back+(front+.2-back)*j/2/n,d=back+(front+.2-back)*(j+1)/2/n;quad([a,F,d],[b,F,d],[b,F,c],[a,F,c],0x92938d)}
  // ガラスより上は室内側も木の板。天井際まで。
  use(K.wood,{shade:.86});for(let u=L;u<partition;u+=.6)quad([u,3.2,front-.03],[Math.min(partition,u+.59),3.2,front-.03],[Math.min(partition,u+.59),roofAt(u)-.12,front-.03],[u,roofAt(u)-.12,front-.03],0x8f5c33,{n:[0,0,-1],uv:[[0,0],[0,.59],[3.2,.59],[3.2,0]]})
  for(let v=back;v<front;v+=.6)quad([L+.03,3.2,v],[L+.03,3.2,Math.min(front,v+.59)],[L+.03,6.5,Math.min(front,v+.59)],[L+.03,6.5,v],0x8f5c33,{n:[1,0,0],uv:[[0,0],[0,.59],[3.2,.59],[3.2,0]]})
  use(K.wood);beam([L+.2,3.3,front-.16],[partition,3.3,front-.16],.18,.24,glulam);beam([L+.17,3.3,back],[L+.17,3.3,front],.18,.24,glulam)
  // 奥の黒い壁と、出口側の袖。
  use(K.paint);quad([L,F,back],[partition,F,back],[partition,6.4,back],[L,6.4,back],0x57524d);box(L,partition,F,.1,back,back+.02,0x2a2a2b)
  quad([L+.04,F,back],[L+.04,F,leave[0]-.1],[L+.04,3.2,leave[0]-.1],[L+.04,3.2,back],0x4f4b48)
  // 波板の仕切り。奥の会計側だけは金色の塗り壁。
  use(K.tin);quad([partition,F,front-.1],[partition,F,-8.6],[partition,4.5,-8.6],[partition,4.5,front-.1],0xb9bcc0)
  use(K.iron);beam([partition-.02,4.52,front-.1],[partition-.02,4.52,-8.6],.06,.08,0x9a9da1);quad([partition+.01,4.5,front],[partition+.01,4.5,back],[partition+.01,5.9,back],[partition+.01,5.9,front],0x17181b)
  use(K.paint);quad([partition-.05,F,-8.6],[partition-.05,F,back],[partition-.05,4.5,back],[partition-.05,4.5,-8.6],0xb5a67c);box(partition-.05,partition+.05,F,4.5,-8.62,-8.56,0xb5a67c)
  // 正対すると左が奥。文字は奥、線刻は売場寄り。
  card(C.relief,[partition-.056,2.0,-10.75],[partition-.056,2.0,-8.72],[partition-.056,4.2,-8.72],[partition-.056,4.2,-10.75],{decal:true})
  use(K.glow,{glow:.95});card(C.thanks,[partition-.075,2.36,-13.0],[partition-.075,2.36,-10.85],[partition-.075,2.86,-10.85],[partition-.075,2.86,-13.0],{decal:true})
 }
 function ceiling(){
  use(K.deck);const roof=(u,d)=>roofAt(u)-d
  quad([L,roof(L,.13),back],[partition+.05,roof(partition,.13),back],[partition+.05,roof(partition,.13),front],[L,roof(L,.13),front],0xb9b6ae,{n:[0,-1,0]})
  use(K.wood);const step=mobile?1.2:.6
  for(let u=L+.4;u<partition;u+=step)beam([u,roof(u,.27),back],[u,roof(u,.27),front],.075,.24,0xb87a45)
  // 桁行4.8mごとの木のトラス。中央の黒い継手から斜材が開く。
  for(const v of [front-4.8,front-9.6,front-14.4,front-19.2,front-24]){
   beam([L+.1,roof(L,.52),v],[partition,roof(partition,.52),v],.15,.26,glulam);beam([L+.1,4.42,v],[partition,4.42,v],.15,.24,glulam)
   for(const [a,b]of [[L+.3,9.6],[12.0,9.6],[12.0,14.4],[16.8,14.4],[16.8,19.2],[21.2,19.2]])beam([a,4.5,v],[b,roof(b,.6),v],.13,.17,glulam)
   use(K.iron);for(const u of [9.6,14.4,19.2]){box(u-.22,u+.22,roof(u,.72),roof(u,.44),v-.09,v+.09,black)}for(const u of [12,16.8])box(u-.2,u+.2,4.3,4.62,v-.09,v+.09,black);use(K.wood)
  }
  for(const u of [9.6,14.4,19.2])for(let i=0;i<5;i++){const v=front-4.8*(i+1);beam([u,roof(u,.62),v+(i?0:4.6)],[u+(i%2?1.2:-1.2),4.5,v+2.4],.11,.15,glulam)}
  // 銀色のスパイラルダクト、黄ばんだ配管、黒い吊り格子。
  use(K.mirror);for(const [u,y,r]of [[9.1,5.35,.2],[18.6,5.05,.2]]){tube([[u,y,-13.6],[u,y,-3],[u,y,5],[u,y,12.6]],r,0xb9bdc0,mobile?8:12);for(const v of [-10.2,-4.4,2.6,8.4]){tube([[u,y,v],[u+.55,y-.12,v],[u+.78,y-.5,v],[u+.78,y-.8,v]],.13,0xb4b8bb,8);use(K.iron);box(u+.5,u+1.06,y-1.06,y-.78,v-.3,v+.3,0x202225);use(K.mirror)}}
  use(K.paint);for(const [u,y]of [[10.6,5.1],[10.75,5.16],[13.1,5.2],[16.4,5.0],[16.55,5.06],[20.3,4.85]])tube([[u,y,-13.8],[u,y,-4],[u+.15,y-.05,6],[u,y,14]],.045,0xb6a57e,6)
  use(K.iron);// ねぶたの下がる範囲は、吊り格子と配線ダクトを切り欠く。
  const gap=v=>v>.9&&v<4.4;for(let v=-12.6;v<14;v+=1.8)for(const [a,b]of gap(v)?[[L+.3,11.2],[17.5,partition]]:[[L+.3,partition]])tube([[a,4.28,v],[b,4.28,v]],.013,0x9ea1a4,4);for(let u=8.4;u<21.4;u+=2.1)for(const [a,b]of u>11.2&&u<17.5?[[-14,.9],[4.4,14.2]]:[[-14,14.2]])tube([[u,4.31,a],[u,4.31,b]],.013,0x9ea1a4,4)
  // 天井吊りの空調機。
  for(const [u,v]of [[11.2,10.6],[17.4,10.2],[10.2,-1.6],[17.8,-.6],[12.2,-8.6],[17.8,-8.4]]){box(u-.45,u+.45,4.42,4.72,v-.45,v+.45,0x2d2f33);use(K.iron);box(u-.4,u+.4,4.4,4.42,v-.4,v+.4,0x121316)}
  // 配線ダクトと黒いスポットライト。
  let i=0
  for(let v=-13.1;v<14.2;v+=2.4){use(K.iron);for(const [a,b]of gap(v)?[[L+.5,11.2],[17.5,partition-.3]]:[[L+.5,partition-.3]])box(a,b,4.16,4.2,v-.02,v+.02,black)
   for(let u=8.2;u<21.2;u+=mobile?1.8:.9,i++){if(gap(v)&&u>11&&u<17.6)continue;const t=rnd(i)*TAU2,x=.09*Math.cos(t),z=.09*Math.sin(t);use(K.iron);tube([[u,4.16,v],[u,4.09,v],[u+x,3.95,v+z]],[.018,.034,.042],black,6);use(K.glow,{glow:1});lathe(u+x*1.03,3.944,v+z*1.03,[[0,0],[.036,.001]],0xfff1d6,8)}
  }
 }
 function cashier(){
  const [a,b]=counter
  tills.forEach((u,i)=>{
   // 前板が手前へ開く白い会計台。1台に2席。
   use(K.paint,{gloss:.12});const l=u-1.0,r=u+1.0
   quad([l-.04,F,b+.1],[r+.04,F,b+.1],[r,.93,b-.02],[l,.93,b-.02],0xebe9e5);quad([l-.04,F,a],[l-.04,F,b+.1],[l,.93,b-.02],[l,.93,a],0xdfdcd6);quad([r+.04,F,b+.1],[r+.04,F,a],[r,.93,a],[r,.93,b-.02],0xdfdcd6);box(l-.02,r+.02,.93,.965,a,b,0xf0eeea);quad([r,F,a],[l,F,a],[l,.93,a],[r,.93,a],0x9f978a)
   for(const s of [-.52,.46]){
    use(K.iron);within(u+s,.965,a+.34,0,()=>{box(-.14,.14,0,.03,-.1,.1,0x16171a);beam([0,.02,0],[0,.2,-.02],.05,.04,0x1b1c20);beam([-.17,.24,-.06],[.17,.24,-.06],.03,.24,0x15161a)})
    box(u+s+.26,u+s+.42,.965,1.09,a+.2,a+.42,0x1c1d20);use(K.paint);box(u+s-.36,u+s-.22,.965,1.0,a+.42,a+.62,0x2c2e33)
    use(K.glow,{glow:.42});quad([u+s-.15,1.1,a+.255],[u+s+.15,1.1,a+.255],[u+s+.15,1.31,a+.255],[u+s-.15,1.31,a+.255],0x6e8396)
    // 台番号の札。来場者写真の「8」は左から3席目にあたるため、右端を1とした。
    const n=9-2*i-(s<0?0:1);use(K.iron);tube([[u+s+.02,.965,b-.12],[u+s+.02,1.62,b-.12]],.009,0x2a2b2e,5);use(K.paint);card(C.number[n],[u+s-.09,1.6,b-.11],[u+s+.13,1.6,b-.11],[u+s+.13,1.86,b-.11],[u+s-.09,1.86,b-.11])
    // 青い持ち手の公式紙袋を掛けた見本。
    if(s<0){use(K.iron);tube([[u-.05,.965,a+.12],[u-.05,1.95,a+.12]],.01,0x1a1b1e,5);use(K.paint);card(C.bag,[u-.27,1.18,a+.14],[u+.17,1.18,a+.14],[u+.17,1.74,a+.14],[u-.27,1.74,a+.14]);use(K.cloth);tube([[u-.16,1.72,a+.14],[u-.12,1.9,a+.14],[u+.02,1.9,a+.14],[u+.06,1.72,a+.14]],.012,0x1c5cc0,5)}
   }
   // 職員側の木箱の棚。
   use(K.wood);for(const x of [-.7,0,.7]){box(u+x-.3,u+x+.3,F,.98,lanternWall+.24,lanternWall+.27,0xb48c5d);for(const y of [.32,.65,.96])box(u+x-.3,u+x+.3,y,y+.02,lanternWall+.27,lanternWall+.6,0xc19a6b);for(const e of [-.3,.28])box(u+x+e,u+x+e+.02,F,.98,lanternWall+.27,lanternWall+.6,0xb48c5d)}
   use(K.iron);box(u+.38,u+.66,.98,1.2,lanternWall+.3,lanternWall+.56,0x202124)
   // 提灯を吊る黒い枠。
   for(const e of [-1.02,1.02])beam([u+e,F,lanternWall-.08],[u+e,4.25,lanternWall-.08],.035,.035,black);beam([u-1.02,4.25,lanternWall-.08],[u+1.02,4.25,lanternWall-.08],.035,.035,black)
  })
  // 両端の「¥ CASHIER」。内照の乳白板。
  for(const u of [tills[0]+.1,tills[4]-.1]){use(K.iron);for(const x of [-.7,.7])tube([[u+x,3.42,-8.55],[u+x,4.28,-8.55]],.006,black,4);box(u-.86,u+.86,3.0,3.42,-8.59,-8.51,0x55524c);use(K.glow,{glow:.62,shade:.9});card(C.cashier,[u-.86,3.0,-8.505],[u+.86,3.0,-8.505],[u+.86,3.42,-8.505],[u-.86,3.42,-8.505]);card(C.cashier,[u+.86,3.0,-8.595],[u-.86,3.0,-8.595],[u-.86,3.42,-8.595],[u+.86,3.42,-8.595])}
  // 会計台の両脇を閉じる低い木の仕切り。
  use(K.wood);box(L+.1,tills[0]-1.04,F,1.3,-9.6,-9.54,0xa98557);box(side-.03,side+.03,F,1.3,low,-9.12,0xa98557);box(side-.035,side+.035,1.3,1.33,low,-9.12,0x7a5b38)
 }
 function passage(){
  // 六曲の屏風。紺の縁、金の押さえ、薄い雲の絵。絵は出口側（左）を向く。奥の端が左。
  const n=6,{u,v0,v1}=fold,w=(v1-v0)/n,x=i=>u+(i%2?.11:-.11)
  for(let i=0;i<n;i++){
   const p=[x(i),v0+i*w],q=[x(i+1),v0+(i+1)*w],at=(t,y,o=0)=>[p[0]+(q[0]-p[0])*t+o,y,p[1]+(q[1]-p[1])*t]
   use(K.cloth);quad(at(0,.05),at(1,.05),at(1,1.82),at(0,1.82),0x182a4e);use(K.paint,{gloss:.05});card(C.screen[i],at(.0,.13,-.014),at(1,.13,-.014),at(1,1.74,-.014),at(0,1.74,-.014))
   use(K.cloth);quad(at(1,.13,.012),at(0,.13,.012),at(0,1.74,.012),at(1,1.74,.012),0x3a4a63)
   use(K.iron);beam(at(0,.02),at(0,1.85),.028,.028,0x10131c);beam(at(0,1.84),at(1,1.84),.03,.03,0x10131c);beam(at(0,.03),at(1,.03),.03,.03,0x10131c);beam([x(i)-.24,.035,p[1]+w/2],[x(i)+.24,.035,p[1]+w/2],.05,.02,0x1b1c20)
  }
  use(K.iron);beam([x(n),.02,v1],[x(n),1.85,v1],.028,.028,0x10131c)
  // 職員側と裏通路の間の低い仕切り。提灯の間から奥の面が見える高さに抑える。
  use(K.paint);box(fold.u+.16,side,F,1.18,low-.04,low+.04,0x323236);use(K.iron);box(fold.u+.16,side,1.18,1.21,low-.06,low+.06,black)
 }
}
const TAU2=Math.PI*2
