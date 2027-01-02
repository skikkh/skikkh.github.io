// コモンズDの西の仮設の棟（67-1、X -247〜-237、Z -11〜6）。元は、ぼやけた写真を貼った箱だった。
// 根拠は西と北の壁の元の画像（鮮明）。南の壁は、ぼけた画像の色の帯（赤と青の縦格子）と西側の格子の形から。東の壁は鮮明な資料が無いので、北と同じ組み立ての壁だけにした。
import {workbench} from './facility-kit.js'
import {onWall} from './ext-f-wall-kit.js'
export function loungeHut(scene,light,ground){
 const kit=workbench(scene,light,'赤と青の縦格子の仮設の棟',-242,-3,30,ground)
 const post=0x4a525b,alu=0xc9cccd,cable=0x9aa0a5,red=0xa8283a,blue=0x27437f
 const W=onWall(kit,ground,[-.9994,.0352,246.61]),E=onWall(kit,ground,[.9994,-.0352,-237.53]),S=onWall(kit,ground,[.0352,.9994,-3.21]),N=onWall(kit,ground,[-.0352,-.9994,18.63])
 const w=X=>(1500-X)/95+3,wy=Y=>(1250-Y)/95,n=X=>(1000-X)/105.3-246.8
 // 軽量の柱と、上下の受け。
 const bones=(F,list,a,b)=>{for(const s of list){F.box(s-.05,s+.05,.05,3.72,-.02,.09,post);F.box(s-.035,s+.035,.05,3.72,.03,.095,0x3b4249);F.box(s-.13,s+.13,.28,.31,-.02,.13,post)}F.box(a,b,.27,.36,-.02,.075,0x7c838a);F.box(a,b,3.66,3.74,-.02,.10,0x7c838a)}
 const brace=(F,a,b)=>{for(const [p,q]of[[a,b],[b,a]]){const u=F.spot(p,.075),v=F.spot(q,.075);kit.pipe([u[0],.42,u[1]],[v[0],3.55,v[1]],.0075,cable,'普通',6)
  // 途中の締め金具。
  const k=.8,k2=.88;kit.pipe([u[0]+(v[0]-u[0])*k,.42+3.13*k,u[1]+(v[1]-u[1])*k],[u[0]+(v[0]-u[0])*k2,.42+3.13*k2,u[1]+(v[1]-u[1])*k2],.014,0x7d8388,'普通',6)}}
 const slide=(F,a,b,y0,y1,curtain)=>{F.box(a,b,y0,y1,-.03,.012,0x33363b)
  if(curtain)for(let s=a+.05;s<b-.05;s+=.095)F.box(s,s+.05,y0+.05,y1-.05,.012,.017,0x4b4a4e)
  for(const e of[[a-.05,a],[b,b+.05]])F.box(...e,y0-.05,y1+.05,-.03,.06,alu);F.box(a,b,y1,y1+.05,-.03,.06,alu);F.box(a-.05,b+.05,y0-.06,y0,-.03,.085,alu)
  const m=(a+b)/2;F.box(m-.03,m+.03,y0,y1,.0,.05,alu);F.box(m+.05,m+.08,(y0+y1)/2-.04,(y0+y1)/2+.04,.02,.06,0x8b8f92)}
 // 北
 {const posts=[195,390,585,775,970].map(n);bones(N,[...posts,n(28)],-246.6,-237.6)
  for(const [A,B]of[[414,576],[608,766],[799,955]])slide(N,n(B),n(A),1.47,2.72,0)
  const bays=[n(28),...posts];for(const i of[0,1,3,4])brace(N,bays[i+1]+.05,bays[i]-.05)
  // 横向きの排気の口。
  for(const X of[280,475,675]){const s=n(X);N.box(s-.09,s+.09,.72,.92,-.02,.18,0xc6c8c9);N.box(s-.02,s+.30,.74,.90,.06,.20,0xd2d4d4);N.box(s+.29,s+.31,.75,.89,.07,.19,0x4b4e52)}}
 // 西
 {const posts=[195,366,537,708,875,1045,1218,1390].map(w);bones(W,[...posts,w(1475),w(15)],3.1,18.6)
  slide(W,w(1040),w(888),wy(1105),wy(990),1);slide(W,w(700),w(600),wy(1105),wy(990),1);slide(W,w(530),w(385),wy(1105),wy(990),1)
  // 引き違いの出入口2か所。上半分が硝子。
  for(const [A,B]of[[720,868],[208,350]]){const a=w(B),b=w(A),y0=.52,y1=wy(1006),h=wy(1103),m=(a+b)/2
   slide(W,a,b,h,y1,0);for(const [p,q]of[[a,m-.02],[m+.02,b]])W.box(p,q,y0,h-.05,-.02,.045,0xc3c6c8);W.box(a-.05,b+.05,y0-.05,y0,-.02,.12,0x8c9195);W.box(m+.05,m+.075,1.1,1.45,.045,.08,0x6f7478)
   // 波板の庇と、斜めの腕。
   const top=wy(945);for(let s=a-.45;s<b+.45;s+=.13){W.box(s,s+.065,top,top+.012,.0,1.25,0xb4b9bd);W.box(s+.065,s+.13,top-.022,top-.01,.0,1.25,0x949a9f)}
   W.box(a-.48,b+.48,top-.03,top+.05,1.22,1.28,0xd7d9da)
   for(const s of[a-.2,b+.2]){const p=W.spot(s,.05),q=W.spot(s,1.15);kit.pipe([p[0],top-.55,p[1]],[q[0],top-.05,q[1]],.022,post,'普通',8)}}
  brace(W,w(1045)+.05,w(875)-.05);brace(W,w(1218)+.05,w(1045)-.05)
  W.box(w(1455),w(1420),wy(1018),wy(984),-.02,.22,0xaeb9c4);W.box(w(1455),w(1420),wy(1018),wy(1012),-.02,.24,0x6b727a);W.box(w(1258),w(1245),wy(935),wy(918),-.02,.1,0x9ea3a7)
  // 左の濃い灰色の収納庫。
  {const a=w(110),b=w(18),y=W.floor(a);W.box(a,b,y,y+1.55,.25,.85,0x54565b);W.box((a+b)/2-.006,(a+b)/2+.006,y+.05,y+1.5,.85,.856,0x2b2c30);W.box(a-.02,b+.02,y+1.55,y+1.59,.23,.87,0x66686d)}}
 // 赤と青の縦格子。角材は幅6cm、間隔13.5cm。壁から約45cm離れた枠に付く。
 const fins=(F,a,b,color,o=.45)=>{for(let s=a+.03;s+.06<b+.001;s+=.135)F.box(s,s+.06,.12,3.74,o,o+.045,color);for(const y of[.55,2.05,3.45])F.box(a,b,y,y+.045,o-.045,o,0x3d444c)}
 fins(W,w(452),w(350),red);fins(W,w(592),w(452),blue);fins(W,w(75),w(8),blue)
 {const s=X=>(1000-X)/105.3+237.3
  for(const [A,B,c]of[[62,160,blue],[160,247,red],[247,365,blue],[365,465,red],[465,567,blue],[567,665,red],[665,762,blue],[762,870,red],[870,975,blue]])fins(S,s(B),s(A),c)
  bones(S,[75,240,400,563,732,905].map(s),237.6,246.6)
  for(const X of[62,240,400,563,732,972]){const u=S.spot(s(X),.40);kit.pipe([u[0],0,u[1]],[u[0],3.74,u[1]],.03,post,'普通',8)}}
 {const posts=[];for(let s=-18.45;s<-3;s+=1.8)posts.push(s);bones(E,posts,-18.6,-3.1)}
 kit.end()
}
