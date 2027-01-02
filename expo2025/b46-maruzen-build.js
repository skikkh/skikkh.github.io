// 東ゲート店（MARUZEN JUNKUDO）の外装、硝子、壁、天井、会計。数値はすべて店の局所座標（m）。
import {shell} from './daimaru-gate-build.js'
import {F,L,R,front,back,top,wing,rear,roofAt,glazed,entry,side,panes,step,at,leave,posts,lights,lightY,rims,screens,tills,counter,desks,belts} from './b46-maruzen-plan.js'
import {K} from './b46-maruzen-kit.js'
const iron=0x26272b,black=0x1a1b1e,larch=0xc0a585,ply=0xb59b7b,steel=0x9ea2a5,shellWhite=0xeceded
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
// 硝子の面と、枠の外側の面。元の外壁の線から外へ取る。
export const face=front+.09,flank=R+.09
const head=3.15,brow=2.96,rail=2.30,door=2.19
const frontBars=[glazed[0],-5.53,-4.32,-3.19,-1.97,glazed[1]]

// 板張りの外壁。右の店と同じ材で、上から細い縦板、黒い見切り、幅広の板と押縁、細い縦板。
export function cladding(){
 const s=shell(),planes={f:{p:(a,y,d)=>[a,y,front+d],n:[0,0,1],e:[1,0,0]},s:{p:(a,y,d)=>[R+d,y,a],n:[1,0,0],e:[0,0,1]}}
 const board=(k,a,b,y,h,d,q,t=1)=>{const {p,n}=planes[k];s.quad(p(a,y,d),p(b,y,d),p(b,h,d),p(a,h,d),q,n,t)}
 function bar(k,a,b,y,h,d,e,q){
  const {p,n,e:g}=planes[k];s.quad(p(a,y,e),p(b,y,e),p(b,h,e),p(a,h,e),q,n)
  s.quad(p(a,h,d),p(b,h,d),p(b,h,e),p(a,h,e),q,[0,1,0]);s.quad(p(a,y,d),p(b,y,d),p(b,y,e),p(a,y,e),q,[0,-1,0])
  s.quad(p(a,y,d),p(a,y,e),p(a,h,e),p(a,h,d),q,g.map(v=>-v));s.quad(p(b,y,d),p(b,y,e),p(b,h,e),p(b,h,d),q,g)
 }
 const boards=(k,a,b,y,h,w,d,seed)=>{const n=Math.max(1,Math.round((b-a)/w)),g=(b-a)/n;for(let i=0;i<n;i++)board(k,a+i*g+.003,a+(i+1)*g-.003,y,h,d,0xe8c79e,.92+.13*rnd(i*3.1+seed));board(k,a,b,y,h,d-.012,0xb3946d)}
 for(const [k,a,b]of [['f',wing,R],['s',rear,front]]){
  bar(k,a,b,7.02,top,-.02,.07,0x2b2d31);bar(k,a,b,5.30,5.35,0,.055,0x33302e)
  boards(k,a,b,5.35,7.02,.105,.03,k==='f'?3:23);boards(k,a,b,3.47,5.30,.24,.018,k==='f'?43:63)
 }
 for(const u of [wing+.04,-6.78,-4.37,-1.96,R-.04])bar('f',u-.045,u+.045,3.47,5.30,.018,.06,0xdab68a)
 for(const v of [front-.04,...posts.slice(1),-16.34])bar('s',v-.045,v+.045,3.47,5.30,.018,.06,0xdab68a)
 // 枠のすぐ上の細い帯。左は換気口の下まで。
 for(const [k,a,b]of [['f',-6.78,R],['s',rear,front]]){boards(k,a,b,head,3.44,.105,.03,k==='f'?83:103);bar(k,a,b,3.44,3.47,0,.05,0x3a3430)}
 boards('f',wing,-6.78,3.08,3.47,.6,.016,121)
 bar('f',-8.95,-6.76,3.41,4.03,.018,.05,0x26272b);for(const a of [-8.92,-7.84])for(let i=0;i<8;i++)bar('f',a,a+1.05,3.45+i*.068,3.49+i*.068,.05,.085,0x3a3c41)
 // 案内板の下の打放しの裾と、奥の板壁。
 board('f',wing,glazed[0],.0,.38,.012,0xc9c5bd);boards('f',wing,glazed[0],.38,3.08,.24,.018,141)
 boards('s',rear,side[0],.0,head,.24,.02,161);bar('s',rear,side[0],0,.10,0,.05,0x8f8f8d)
 return s
}

// 戸口の外は、店の床の高さから舗装へ緩く下がる。
export function paving(k,porch,step2){
 const {use,quad}=k,gray=0x969593;use(K.paint)
 const [a,b]=entry,[p,q]=leave,s=porch.from,e=porch.to,t=step2.from,z=step2.to
 quad([a,F,s],[a,0,e],[b,0,e],[b,F,s],gray,{n:[0,1,0]});quad([a,0,s],[a,0,e],[a,F,s],[a,F,s],gray);quad([b,0,e],[b,0,s],[b,F,s],[b,F,s],gray)
 quad([t,F,p],[t,F,q],[z,0,q],[z,0,p],gray,{n:[0,1,0]});quad([t,0,p],[z,0,p],[t,F,p],[t,F,p],gray);quad([z,0,q],[t,0,q],[t,F,q],[t,F,q],gray)
}

export function store(k,C,mobile){
 const {use,box,beam,quad,tube,lathe,pane,card,within}=k
 signs();glassFront();glassSide();room();ceiling();cashier();ropes()
 function signs(){
  const y=[5.36,7.02],z=front+.06,x=R+.06
  use(K.paint);box(wing,R+.06,y[0],y[1],front+.03,z,0xe4e6e9);card(C.sign,[wing+.01,y[0]+.01,z+.004],[R+.05,y[0]+.01,z+.004],[R+.05,y[1]-.01,z+.004],[wing+.01,y[1]-.01,z+.004])
  box(R+.03,x,y[0],y[1],2.35,front+.06,0xe4e6e9);card(C.signSide,[x+.004,y[0]+.01,front+.05],[x+.004,y[0]+.01,2.36],[x+.004,y[1]-.01,2.36],[x+.004,y[1]-.01,front+.05])
  // 看板を照らす黒い投光器。正面4、側面2。左の案内板には銀色の1灯。
  use(K.iron)
  const lamp=(u,v,a)=>within(u,4.9,v,a,()=>{box(-.06,.06,-.06,.06,0,.03,black);beam([0,0,.03],[0,.05,.42],.035,.035,black);beam([0,.05,.42],[.05,.17,.52],.035,.035,black);box(-.14,.16,.14,.25,.46,.56,black)})
  for(const u of [-8.5,-6.5,-4.5,-2.45])lamp(u,front+.02,0);for(const v of [6.2,3.4])lamp(R+.02,v,Math.PI/2)
  use(K.mirror);tube([[-6.62,3.66,front+.02],[-6.62,3.72,front+.2]],.02,0xb8bbbd,6);tube([[-6.60,3.78,front+.15],[-6.72,3.63,front+.32]],.055,0xb8bbbd,10)
  use(K.paint);box(-8.95,-6.80,.43,3.07,front+.02,front+.05,0xe9eaeb);card(C.board,[-8.94,.44,front+.054],[-6.81,.44,front+.054],[-6.81,3.06,front+.054],[-8.94,3.06,front+.054])
 }
 function hood(at,a,b){
  const p=.09,q=1.1,l=[3.19,3.27],h=3.33;use(K.iron)
  quad(at(a,l[1],q),at(b,l[1],q),at(b,l[0],p),at(a,l[0],p),0x141518);quad(at(a,h,p),at(b,h,p),at(b,h,q),at(a,h,q),black);quad(at(a,l[1],q),at(b,l[1],q),at(b,h,q),at(a,h,q),black)
  for(const s of [a,b])quad(at(s,l[0],p),at(s,l[1],q),at(s,h,q),at(s,h,p),black)
 }
 function glassFront(){
  const P=(u,y,d=0)=>[u,y,face+d],[a,b]=glazed
  use(K.iron)
  for(const u of [a,b])box(u-.05,u+.05,0,head,front,face+.07,iron)
  for(const u of frontBars.slice(1,-1))beam(P(u,rail),P(u,head),.06,.10,iron)
  for(const u of [-1.97])beam(P(u,0),P(u,rail),.06,.10,iron)
  box(a,b,brow,head,front,face+.07,iron);box(a-.05,b+.05,head,head+.05,front,face+.12,black)
  box(a,b,door,rail+.02,face-.06,face+.06,iron);box(entry[0]-1.12,entry[1]+1.12,door-.01,rail+.05,face-.15,face-.06,black)
  for(const [l,r]of [[a,entry[0]],[entry[1],b]])box(l,r,0,.07,front,face+.05,iron)
  for(const u of entry)box(u-.05,u+.05,0,door,face-.05,face+.05,black)
  // 感知器と、左右へ引いた戸。
  box(-4.50,-4.23,2.25,2.29,face+.06,face+.09,0x3b3d42)
  for(const [l,r]of [[entry[0]-1.02,entry[0]-.06],[entry[1]+.06,entry[1]+1.02]]){use(K.iron);for(const u of [l,r])beam([u,.03,face-.11],[u,door,face-.11],.05,.045,black);for(const y of [.07,door-.04])beam([l,y,face-.11],[r,y,face-.11],.045,.07,black);pane([l,.1,face-.11],[r,.1,face-.11],[r,door-.07,face-.11],[l,door-.07,face-.11])}
  for(let i=0;i<5;i++){const l=frontBars[i]+.04,r=frontBars[i+1]-.04;if(i!==1&&i!==2)pane(P(l,rail+.04),P(r,rail+.04),P(r,brow),P(l,brow))}
  use(K.paint);for(const [i,s]of [[1,[0,.5,0,1]],[2,[.5,1,0,1]]]){const l=frontBars[i]+.04,r=frontBars[i+1]-.04;quad([r,rail+.03,face-.02],[l,rail+.03,face-.02],[l,brow+.01,face-.02],[r,brow+.01,face-.02],0xe2e4e4);card(C.transom,P(l,rail+.04,.004),P(r,rail+.04,.004),P(r,brow,.004),P(l,brow,.004),{span:s})}
  for(const [l,r]of [[a+.06,entry[0]-.06],[entry[1]+.06,-2.01],[-1.93,b-.06]])pane(P(l,.09),P(r,.09),P(r,door-.02),P(l,door-.02))
  // 戸の左の白い縦の板、右の店名、右端の挨拶。
  use(K.paint,{glow:.04});box(-6.50,-5.69,.05,2.05,face-.36,face-.30,0xe8ebec);card(C.tall,[-6.49,.12,face-.296],[-5.70,.12,face-.296],[-5.70,2.04,face-.296],[-6.49,2.04,face-.296])
  use(K.paint);card(C.goIn,P(-3.13,1.345,-.012),P(-2.24,1.345,-.012),P(-2.24,1.82,-.012),P(-3.13,1.82,-.012));quad(P(-2.24,1.345,-.02),P(-3.13,1.345,-.02),P(-3.13,1.82,-.02),P(-2.24,1.82,-.02),0xdfe2e1)
  card(C.welcome,P(-1.92,.12,-.01),P(-.96,.12,-.01),P(-.96,2.14,-.01),P(-1.92,2.14,-.01),{decal:true})
  // 庇。前へ約1.1m、下の面は先へ向かって少し上がる。
  hood((s,y,d)=>[s,y,front+d],-5.62,-2.99)
  // 敷物とレール。
  use(K.cloth);box(entry[0]+.05,entry[1]-.05,F,F+.012,5.6,7.36,0x35343f);use(K.mirror);box(entry[0],entry[1],F-.01,F+.006,face-.13,face+.02,0x8d8f92)
 }
 function glassSide(){
  const P=(v,y,d=0)=>[flank+d,y,v],[a,b]=side,bar=(v,y,h,w=.055)=>beam(P(v,y),P(v,h),.09,w,iron)
  use(K.iron);box(R,flank+.07,0,head,b,front+.02,iron);box(R,flank+.07,0,head,a-.05,a+.05,iron)
  for(let i=1;i<panes;i++)bar(at(i),rail,head)
  for(const i of [1,2,3,6,7,8,9,10,11,12,13,14,15,18,19,26])bar(at(i),0,rail,[3,6,15,18,19,26].includes(i)?.09:.055)
  box(R,flank+.07,brow,head,a,b,iron);box(R,flank+.12,head,head+.05,a-.05,b+.1,black);box(flank-.05,flank+.05,rail-.05,rail+.05,a,b,iron)
  for(const [p,q]of [[a,leave[0]],[leave[1],b]])box(R,flank+.05,0,.07,p,q,iron)
  const glass=(p,q,y,h)=>pane(P(p,y),P(q,y),P(q,h),P(p,h))
  for(let i=0;i<panes;i++)glass(at(i)-.03,at(i+1)+.03,rail+.05,brow)
  // 閉じた2枚戸が2組。
  for(const i of [3,15]){const l=at(i),r=at(i+3),m=(l+r)/2;use(K.iron);box(flank-.04,flank+.07,door-.03,rail+.05,r,l,black);for(const v of [l-.09,m+.05,m-.05,r+.09])bar(v,.05,door,.06);for(const y of [.1,door-.06])beam(P(l-.06,y),P(r+.06,y),.05,.08,iron);glass(l-.12,m+.08,.13,door-.1);glass(m-.08,r+.12,.13,door-.1)}
  // 絵の付いた硝子。角側の言葉3枚、続く9枚の中央3枚は白い地。
  const mural=(cell,i,n,{decal=true}={})=>{const l=at(i)-.03,r=at(i+n)+.03;card(cell,P(l,.10,.006),P(r,.10,.006),P(r,rail-.07,.006),P(l,rail-.07,.006),{decal})}
  for(const i of [0,1,2,6,7,8,12,13,14])glass(at(i)-.03,at(i+1)+.03,.09,rail-.06)
  use(K.paint);mural(C.meet,0,3);mural(C.walk[0],6,3);mural(C.walk[1],9,3,{decal:false});mural(C.walk[2],12,3);mural(C.single,18,1,{decal:false});mural(C.single,26,1,{decal:false})
  // 出口。左右の固定窓、引いた戸、庇、両脇の案内。
  const [p,q]=leave
  use(K.iron);for(const v of [p,q])box(flank-.05,flank+.05,0,door,v-.05,v+.05,black);box(flank-.06,flank+.06,door,rail+.02,at(26),at(19),iron);box(flank-.15,flank-.06,door-.01,rail+.05,at(26),at(19),black);box(flank+.06,flank+.09,2.25,2.29,-10.6,-10.33,0x3b3d42)
  glass(at(19)-.06,q+.06,.09,door-.02);glass(p-.06,at(26)+.06,.09,door-.02)
  for(const [l,r]of [[q+.98,q+.06],[p-.06,p-.98]]){use(K.iron);for(const v of [l,r])beam([flank-.11,.03,v],[flank-.11,door,v],.05,.045,black);for(const y of [.07,door-.04])beam([flank-.11,y,l],[flank-.11,y,r],.045,.07,black);pane([flank-.11,.1,l],[flank-.11,.1,r],[flank-.11,door-.07,r],[flank-.11,door-.07,l])}
  use(K.paint,{glow:.04});box(flank-.36,flank-.30,.05,2.05,-8.82,-8.01,0xe8ebec);card(C.tall,[flank-.296,.12,-8.02],[flank-.296,.12,-8.81],[flank-.296,2.04,-8.81],[flank-.296,2.04,-8.02])
  use(K.paint);card(C.goOut,P(-11.85,1.385,-.012),P(-12.79,1.385,-.012),P(-12.79,1.89,-.012),P(-11.85,1.89,-.012));quad(P(-12.79,1.385,-.02),P(-11.85,1.385,-.02),P(-11.85,1.89,-.02),P(-12.79,1.89,-.02),0xdfe2e1)
  hood((s,y,d)=>[R+d,y,-s],9.15,11.76)
  use(K.cloth);for(const [m,n]of [[-10.44,-9.46],[-11.50,-10.50]])box(-1.85,-1.25,F,F+.010,m,n,0xcccbcc);use(K.mirror);box(flank-.13,flank+.02,F-.01,F+.006,p,q,0x8d8f92)
  // 通路に吊る緑の出口表示。東六02 で、この庇の手前に見える。
  use(K.iron);for(const v of [-8.62,-9.28])tube([[.5,2.62,v],[.5,3.56,v]],.006,0x55585b,4);use(K.paint,{glow:.18});for(const [x,l,r]of [[.52,-8.5,-9.4],[.48,-9.4,-8.5]])card(C.exit,[x,2.2,l],[x,2.2,r],[x,2.62,r],[x,2.62,l]);use(K.iron);box(.485,.515,2.19,2.63,-9.41,-8.49,0x2c5a3d)
 }
 function room(){
  use(K.floor);const n=mobile?3:6,z=front+.02
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=L+(R+.02-L)*i/n,b=L+(R+.02-L)*(i+1)/n,c=back+(z-back)*j/n,d=back+(z-back)*(j+1)/n;quad([a,F,d],[b,F,d],[b,F,c],[a,F,c],0xf3f1ec)}
  // 戸口の敷居まで床をのばす。
  quad([entry[0],F,face+.21],[entry[1],F,face+.21],[entry[1],F,z],[entry[0],F,z],0xbdbbb6);quad([R+.02,F,leave[1]],[flank+.25,F,leave[1]],[flank+.25,F,leave[0]],[R+.02,F,leave[0]],0xbdbbb6)
  // 什器を組み替えるための床の丸い金具。東丸07 で 0.31m おきに見える列だけ。
  use(K.paint);const dot=(u,v)=>{const r=.017,p=Array.from({length:7},(_,i)=>[u+r*Math.cos(i*Math.PI/3),F+.002,v-r*Math.sin(i*Math.PI/3)]);quad(p[0],p[1],p[2],p[3],0x8f8b84,{n:[0,1,0]});quad(p[3],p[4],p[5],p[0],0x8f8b84,{n:[0,1,0]})}
  for(let i=0;i<7;i++){dot(-6.6,4.71-.31*i);dot(-8.36,4.70-.31*i)}for(let i=0;i<8;i++)dot(-6.38+.31*i,4.71)
  // 左と奥の白い仕切り壁。上は波板と、その奥の暗がり。
  // 絵の裏にも同じ白い壁の実体を置く。絵が仕上がる前や、絵を出せない端末でも奥が抜けない。
  use(K.wallWhite);quad([L,F,front],[L,F,back],[L,3.22,back],[L,3.22,front],shellWhite);quad([L,.92,back],[R,.92,back],[R,3.22,back],[L,3.22,back],shellWhite)
  use(K.paint);card(C.wall,[L+.01,F,-4.7],[L+.01,F,back],[L+.01,3.2+F,back],[L+.01,3.2+F,-4.7]);use(K.wallWhite);quad([L+.01,F,front],[L+.01,F,-4.7],[L+.01,2.25,-4.7],[L+.01,2.25,front],shellWhite);use(K.paint);card(C.wallShop,[L+.01,2.25,7.4],[L+.01,2.25,-4.7],[L+.01,3.22,-4.7],[L+.01,3.22,7.4])
  use(K.wallWhite);quad([L,F,back+.01],[R,F,back+.01],[R,.92,back+.01],[L,.92,back+.01],shellWhite);use(K.paint);card(C.till,[L,.92,back+.01],[-1.4,.92,back+.01],[-1.4,3.22,back+.01],[L,3.22,back+.01])
  // 印刷面の届かない端は、同じ白い壁で閉じる。
  use(K.wallWhite);quad([-1.4,.92,back+.01],[R,.92,back+.01],[R,3.22,back+.01],[-1.4,3.22,back+.01],shellWhite);quad([L+.01,2.25,front],[L+.01,2.25,7.4],[L+.01,3.22,7.4],[L+.01,3.22,front],shellWhite)
  use(K.paint)
  box(L-.1,L+.01,3.22,3.26,back,front,0xd9dadb);box(L,R,3.22,3.26,back-.08,back+.01,0xd9dadb);box(L+.01,L+.025,F,.09,back,front,0xc7c9cb);box(L,R,F,.09,back+.01,back+.025,0xc7c9cb)
  // 避難口の表示と、扉の周り。床の赤い線は東客10 から。
  use(K.paint,{glow:.32});card(C.escape,[L+.05,2.87,-8.06],[L+.05,2.87,-8.33],[L+.05,3.13,-8.33],[L+.05,3.13,-8.06]);use(K.paint);box(L+.01,L+.045,2.86,3.14,-8.34,-8.05,0xdfe3e0);for(const v of [-7.28,-9.08])box(L+.01,L+.05,2.1,2.17,v-.07,v+.07,0xe9eaea)
  for(const [a,b,c,d]of [[L+.03,L+1.15,-7.16,-7.08],[L+.03,L+1.15,-9.29,-9.21],[L+1.07,L+1.15,-9.21,-7.16]])quad([a,F+.003,d],[b,F+.003,d],[b,F+.003,c],[a,F+.003,c],0xb3202b,{n:[0,1,0]})
  use(K.cloth);for(const v of [-7.72,-8.33])quad([L+.06,.28,v+.12],[L+.06,.28,v-.45],[L+.06,.66,v-.45],[L+.06,.66,v+.12],0x7f8487)
  use(K.tin);quad([L-.06,3.26,back],[R,3.26,back],[R,6.45,back],[L-.06,6.25,back],0xa9a69e,{n:[0,0,1]});quad([L-.06,3.26,front-.02],[L+.01,3.26,front-.02],[L+.01,6.25,front-.02],[L-.06,6.25,front-.02],0x77736b,{n:[0,0,-1]});quad([L-.05,3.26,front],[L-.05,3.26,back],[L-.05,6.3,back],[L-.05,6.3,front],0x77736b,{n:[1,0,0]})
  // 広場側と通路側の内壁は木の板。硝子の上は天井際まで。
  use(K.wood)
  const planks=(a,b,y,h,p,n)=>{for(let x=a;x<b-.01;x+=.6){const e=Math.min(b,x+.592);quad(p(x,y),p(e,y),p(e,h),p(x,h),ply,{n,uv:[[0,0],[0,.59],[h-y,.59],[h-y,0]]})}}
  // 板の継ぎ目の8mmから外が見えないように、裏へ暗い面を1枚ずつ置く。
  quad([L,F,front-.012],[glazed[0],F,front-.012],[glazed[0],roofAt(-13)-.1,front-.012],[L,roofAt(-13)-.1,front-.012],0x3d2c1c,{n:[0,0,-1]});quad([glazed[0],head,front-.012],[R,head,front-.012],[R,roofAt(-4)-.1,front-.012],[glazed[0],roofAt(-4)-.1,front-.012],0x3d2c1c,{n:[0,0,-1]})
  quad([R-.012,head,side[0]],[R-.012,head,front],[R-.012,roofAt(-1)-.1,front],[R-.012,roofAt(-1)-.1,side[0]],0x3d2c1c,{n:[-1,0,0]});quad([R-.012,F,back],[R-.012,F,side[0]],[R-.012,roofAt(-1)-.1,side[0]],[R-.012,roofAt(-1)-.1,back],0x3d2c1c,{n:[-1,0,0]})
  planks(glazed[0],R,head,roofAt(-4)-.1,(u,y)=>[u,y,front-.02],[0,0,-1]);planks(L,glazed[0],F,roofAt(-13)-.1,(u,y)=>[u,y,front-.02],[0,0,-1])
  planks(side[0],front,head,roofAt(-1)-.1,(v,y)=>[R-.02,y,v],[-1,0,0]);planks(back,side[0],F,roofAt(-1)-.1,(v,y)=>[R-.02,y,v],[-1,0,0])
  beam([glazed[0]-.1,3.32,front-.14],[R,3.32,front-.14],.16,.26,larch);beam([R-.12,3.32,back],[R-.12,3.32,front],.16,.26,larch)
  for(const v of posts)box(-1.45,-1.21,F,4.55,v-.12,v+.12,larch)
  for(const u of [-6.96,-8.99,-11.4,-13.8,-16.2,-18.6])box(u-.12,u+.12,F,4.55,front-.27,front-.03,larch)
  // 筋交いは、角側の3枚と正面の右端。
  beam([-1.27,.14,6.98],[-1.27,3.1,5.14],.10,.17,larch);beam([-1.39,3.1,6.98],[-1.39,.14,5.14],.10,.17,larch);beam([-1.55,.14,7.33],[-3.1,3.1,7.33],.10,.15,larch)
  // 正面左の壁の上の絵。柱で区切った4枚。
  use(K.paint);for(const [i,a,b]of [[0,-9.13,-11.27],[1,-11.53,-13.67],[2,-13.93,-16.07],[3,-16.33,-19.2]]){box(b,a,2.24,3.36,front-.06,front-.04,0xe9eaea);card(C.art[i],[a,2.32,front-.064],[b,2.32,front-.064],[b,3.34,front-.064],[a,3.34,front-.064])}
  quad([-19.2,F,front-.045],[L,F,front-.045],[L,3.3,front-.045],[-19.2,3.3,front-.045],0x1557b0)
 }
 function ceiling(){
  use(K.deck);quad([L,roofAt(L)-.12,back],[R,roofAt(R)-.12,back],[R,roofAt(R)-.12,front],[L,roofAt(L)-.12,front],0xb7b2a6,{n:[0,-1,0]})
  // 母屋と、左の壁に平行な木のトラス。
  use(K.wood);for(let v=back+.5;v<front;v+=mobile?2.36:1.18)beam([L,roofAt(L)-.25,v],[R,roofAt(R)-.25,v],.07,.22,0xb89e86)
  const tops=[-3.5,-5.9,-8.3,-10.7,-13.1,-15.5,-17.9]
  for(const [i,u]of tops.entries()){
   const h=roofAt(u)-.50;beam([u,h,back],[u,h,front],.14,.24,0xb79d85);beam([u,4.72,back],[u,4.72,front],.14,.22,0xb79d85)
   const g=mobile?4.72:2.36;for(let v=back+.35,j=0;v+g<front+.3;v+=g,j++)beam([u,j%2?h:4.78,v],[u,j%2?4.78:h,Math.min(front,v+g)],.11,.15,0xad957e)
   use(K.iron);for(let v=back+.35+(i%2?2.36:0);v<front;v+=4.72)box(u-.085,u+.085,4.58,4.88,v-.18,v+.18,black);use(K.wood)
  }
  // 灰色の吊り格子、直管、白い投光器。
  use(K.mirror,{gloss:.1});for(let u=-19.2;u<-2;u+=2.45)tube([[u,3.66,back+.3],[u,3.66,front-.3]],.021,steel,mobile?4:6)
  for(const v of lights){tube([[L+.3,3.60,v],[R-.6,3.60,v]],.018,steel,mobile?4:6);if(!mobile)for(let u=-18;u<-2;u+=4.9)tube([[u,3.66,v],[u,roofAt(u)-.4,v]],.007,steel,3)}
  const lit=(a,b,c,d,y=lightY)=>{use(K.paint);box(a,b,y+.03,y+.075,c,d,0xdcdedd);use(K.glow,{glow:.98});box(a+.004,b-.004,y,y+.03,c+.004,d-.004,0xfdfbf4)}
  // 仕切り壁の上の縁に沿う直管と、それを吊る管。
  for(const r of rims)lit(...r);use(K.mirror,{gloss:.1});tube([[L+.03,3.66,back+.1],[L+.03,3.66,front-.3]],.021,steel,mobile?4:6)
  for(const v of lights)lit(-19.8,-2.3,v-.035,v+.035);lit(-1.94,-1.87,-14.4,6.9)
  let i=0;for(const v of lights)for(let u=-18.6;u<-2.6;u+=mobile?4.9:2.45,i++){const t=rnd(i)*6.28,x=.09*Math.cos(t),z=.09*Math.sin(t),w=v+1.1;use(K.paint);tube([[u,3.66,w],[u,3.56,w],[u+x,3.45,w+z]],[.02,.036,.045],0xe6e7e7,6);use(K.glow,{glow:.9});lathe(u+x*1.05,3.444,w+z*1.05,[[0,0],[.036,.001]],0xfff6e4,6)}
  // 銀の管、天井吊りの空調機。空調機の台数と位置は写真に写る範囲からの推定。
  use(K.mirror);for(const [v,y,r]of [[-6.2,5.25,.17],[1.9,5.3,.17]])tube([[L+.4,y,v],[-12,y+.03,v],[-6,y-.02,v+.05],[R-.5,y,v]],r,0xbfc2c4,mobile?7:12)
  use(K.paint);for(const [v,y]of [[-9.6,4.42],[-9.45,4.46],[-2.8,4.4],[4.2,4.42]])tube([[L+.4,y,v],[-10,y,v],[R-.4,y,v]],.035,0xb4b0a4,5)
  for(const [u,v]of [[-9.5,4.0],[-15.4,4.0],[-7.1,-10.0],[-12.3,-10.0],[-17.2,-10.0]]){use(K.paint);box(u-.62,u+.62,4.02,4.30,v-.36,v+.36,0xd3d5d4);use(K.iron);box(u-.52,u+.52,4.005,4.02,v-.26,v+.26,0x4a4d50);if(!mobile)for(const a of [-.55,.55])for(const b of [-.3,.3])tube([[u+a,4.3,v+b],[u+a,6.1,v+b]],.006,steel,3)}
 }
 function cashier(){
  // 壁の幅いっぱいの白い台。客側に青い小さな台が15。
  const [a,b]=counter,r=-2.58,h=.95
  use(K.tillBase,{gloss:.10});box(L,r,F,h-.03,b-.05,b-.02,0xe9eaeb);use(K.tillTop,{gloss:.10});box(L,r,h-.03,h,a,b,0xf2f3f3);use(K.tillBase,{gloss:.10});box(r-.03,r,F,h-.03,a+.04,b-.02,0xe4e6e7);use(K.paint);box(L,r,.30,.32,a+.1,b-.05,0xd6d8d9)
  tills.forEach((u,i)=>{
   const [p,q,c,d]=desks[i];use(K.deskBase,{gloss:.06});box(p+.015,q-.015,F,.66,c,d-.02,0x1a51a4);use(K.deskTop,{gloss:.14});box(p-.01,q+.01,.66,.69,c,d,0xf1f2f2)
   // 台の間の支え、登録機、客側へ向く画面、白い仕切り。
   use(K.paint);box(u+.51,u+.53,F,h-.03,a+.06,b-.05,0xdcdee0);box(u+.40,u+.42,h,h+.34,a+.06,b-.10,0xeceeef);use(K.iron,{gloss:.2});box(u-.46,u+.02,h,h+.13,a+.10,a+.42,0x26282b);use(K.iron);within(u-.22,h+.13,a+.24,0,()=>{box(-.12,.12,0,.02,-.09,.09,black);beam([0,.02,0],[0,.13,-.03],.05,.05,black);quad([-.17,.09,.08],[.17,.09,.08],[.17,.30,-.05],[-.17,.30,-.05],0x1e2023);quad([.17,.09,.065],[-.17,.09,.065],[-.17,.30,-.065],[.17,.30,-.065],0x2b2e32)})
   box(u+.12,u+.30,h,h+.15,a+.12,a+.34,0x2a2c30);use(K.paint);card(C.number[14-i],[u-.17,h+.02,b-.12],[u+.17,h+.02,b-.12],[u+.17,h+.29,b-.12],[u-.17,h+.29,b-.12]);quad([u+.17,h+.02,b-.125],[u-.17,h+.02,b-.125],[u-.17,h+.29,b-.125],[u+.17,h+.29,b-.125],0xe3e5e6)
   // 職員の丸い腰掛け。大日本印刷09。
   const seat=[0x7d8b45,0x7fa9b8,0x6f7377][i%3],z=a-.38;use(K.cloth);lathe(u-.1,.60,z,[[.02,0],[.15,.01],[.17,.05],[.15,.10],[0,.11]],seat,mobile?8:12);use(K.paint);lathe(u-.1,F,z,[[0,.0],[.17,.0],[.16,.03],[.045,.06],[.04,.58]],0x595d61,mobile?7:10)
  })
  // 右端の小机と白い箱。
  use(K.paint);box(-2.3,-1.55,.70,.73,-15.0,-14.5,0xeeefef);for(const u of [-2.27,-1.58])for(const v of [-14.97,-14.53])beam([u,F,v],[u,.70,v],.03,.03,0xd5d7d8);use(K.iron);box(-2.15,-1.85,.73,1.0,-14.9,-14.7,0x2a2c30);use(K.paint);box(-1.47,-1.13,F,.57,-13.3,-13.0,0xeceded)
  // 壁の看板とモニター。
  use(K.paint);box(-12.34,-9.66,2.15,2.98,back+.02,back+.05,0xf0f1f1);card(C.store,[-12.32,2.17,back+.054],[-9.68,2.17,back+.054],[-9.68,2.96,back+.054],[-12.32,2.96,back+.054])
  use(K.iron,{gloss:.4});for(const [p,q,y,h]of screens)box(p,q,y,h,back+.03,back+.098,0x17181a);use(K.screen);for(const [p,q,y,h]of screens)quad([p+.012,y+.012,back+.101],[q-.012,y+.012,back+.101],[q-.012,h-.012,back+.101],[p+.012,h-.012,back+.101],0x0c0d0f)
 }
 // 帯の張られた支柱と、会計へ回る人へ向く赤い札。
 function ropes(){
  const pole=(u,v,h=.93)=>{use(K.mirror,{gloss:.5});lathe(u,F,v,[[0,.012],[.17,.010],[.17,0]],0xc7c9cb,mobile?10:16);tube([[u,F,v],[u,h,v]],.022,0xc9cbcd,mobile?6:9);use(K.iron);tube([[u,h-.07,v],[u,h+.03,v]],.030,0x34363a,mobile?6:9)}
  const belt=(p,q)=>{use(K.cloth);beam([p[0],.88,p[1]],[q[0],.88,q[1]],.006,.048,0xa81f2b)}
  const A=[-6.58,-7.67,-9.01,-10.13,-11.43,-12.65,-13.87,-15.09,-16.3],B=[-7.81,-8.97,-10.25,-11.51,-12.71,-13.91,-15.1,-16.3]
  for(const [list,v]of [[A,belts[0][2]],[B,belts[1][2]]])list.forEach((u,i)=>{pole(u,v);if(i)belt([list[i-1],v],[u,v])})
  for(const v of [-7.3,-9.2])pole(-19.3,v);belt([-19.3,-7.3],[-19.3,-9.2]);belt([-19.3,-9.2],[L+.05,-9.2])
  const u=-6.1,v=-11.5;pole(u,v,1.02);use(K.paint);within(u,1.05,v,.62,()=>{box(-.155,.155,0,.52,-.012,.012,0x8d1a22);card(C.turn,[-.15,.005,.016],[.15,.005,.016],[.15,.515,.016],[-.15,.515,.016])})
  // 天井から床までの細い白い柱が2本。東客09・東客02。
  use(K.paint);for(const [x,z]of [[-5.5,-10.95],[-5.75,-11.74]])tube([[x,F,z],[x,3.6,z]],.012,0xe3e5e6,6)
 }
}
