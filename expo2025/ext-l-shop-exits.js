// 西の店舗棟（44-5）の東端の戸の硝子に貼ってある「出口」の札2枚と、赤い線の始まりの「Play!郵便局」。実写931の3枚目（VRの方位136〜143度）。
// 位置は、戸の柱3本と、同じ硝子の青い弧と赤い線の点（ext-b-shop-ribbon.js）の7点から解いた。横の残差は0.07m以内、高さの誤差は約0.05m。
// 空けた所: 「出口」の下の小さい1行（英語らしいが読めない）、札の下の印、戸の東の赤い見出しの案内板（「ご案内」の表。時刻などが読み切れない）。
import * as T from './lib/three.module.min.js'
import {outline} from './ext-l-ink.js'
import {fit} from './ext-l-serbia.js'
const C=[-462.411,-168.344],U=[-.98878098,-.14937262],N=[.14937262,-.98878098],D=4.712
const at=u=>[C[0]+U[0]*u+N[0]*D,C[1]+U[1]*u+N[1]*D]
export const shopExits=site=>{const [x,z]=at(-23.57);return site('西の店舗棟の出口の札',x,z,2,ground=>{const y=ground(x,z)||0,put=(u,top,w,h,draw)=>{const [a,b]=at(u);return {at:[a,y+top,b],right:[U[0]*w,0,U[1]*w],down:[0,-h,0],size:[Math.round(w*2000),Math.round(h*2000)],draw}}
 return [...[-24.18,-23.575].map(u=>put(u,1.825,.28,.21,p=>{const {c}=p
  outline(c,'M0 0H560V420H0Z','#e9edee');outline(c,'M20 330H540V402H20Z','#5c9a4e');fit(p,'出口',100,460,232,200,'#23282b',700)})),
  // 赤い線の始まりへ続く小さい字。同じ戸の上の看板と同じ文。
  put(-23.33,1.42,.42,.42,p=>{const {c}=p;c.save();c.translate(70,190);c.rotate(.64);fit(p,'Play!郵便局',0,800,54,150,'#a3343a',700);c.restore()})]},()=>{})}
// パソナ館の前庭の立て看板「優先レーン」。実写936（VRの方位25度）。足元の俯角から約7.6m先、誤差は約0.5m。
// 空けた所: 上の小さい1行、緑の面の車椅子などの図記号、下の白い帯の印（どれも画素が足りない）。隣の、その日だけの「本日は…」と、文が読めない白い札は置かない。
export const priorityLane=site=>{const X=-393.8,Z=-146.7,f=(178.5+57)*Math.PI/180,n=[-Math.sin(f),Math.cos(f)],u=[n[1],-n[0]],a=Math.atan2(u[1],u[0]);let y=0
 const p=(s,q)=>[X+u[0]*s+n[0]*q,Z+u[1]*s+n[1]*q]
 return site('パソナ館の優先レーンの立て看板',X,Z,2,ground=>{y=ground(X,Z)||0;const [x,z]=p(-.3,.016);return [{at:[x,y+1.16,z],right:[u[0]*.6,0,u[1]*.6],down:[n[0]*.11,-.89,n[1]*.11],size:[600,890],draw:g=>{const {c}=g
  outline(c,'M0 0H600V890H0Z','#e6e9ef');outline(c,'M32 190H568V690H32Z','#3fa86a')
  fit(g,'優先レーン',58,542,520,112,'#f4f8f5',700);fit(g,'Priority Lane',150,450,610,56,'#f4f8f5',500)}}]},k=>{
  const box=(s,q,h,w,t,d,col)=>{const [x,z]=p(s,q);k.box(x,y+h,z,w,t,d,a,col)}
  // 傾いた板、裏の枠の2本、足、水を入れる台。
  const up=new T.Vector3(-n[0]*.11,.89,-n[1]*.11),r=new T.Vector3(u[0],0,u[1]),[mx,mz]=p(0,.071),tall=up.length();up.normalize()
  const out=new T.Vector3().crossVectors(r,up),g=new T.BoxGeometry(.6,tall,.02)
  g.applyMatrix4(new T.Matrix4().makeBasis(r,up,out).setPosition(mx-out.x*.014,y+.715-out.y*.014,mz-out.z*.014));k.mesh(g,'普通',0xc9cdd4)
  for(const s of [-.28,.28]){box(s,-.03,.62,.03,1.06,.03,0xc9cdd4);box(s*.7,.05,.2,.035,.2,.035,0x2a2c30)}
  box(0,.02,.06,.68,.12,.46,0x98a3b3);k.collide(p(-.3,0),p(.3,0),.3)
 })}
