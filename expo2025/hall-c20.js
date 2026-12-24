// C20 バングラデシュ館。右の入口から木のアーチの広間へ入り、右壁、舞台前、左壁を巡って左の出口へ戻る。
// 寸法は公式360度映像の二十地点から測り、開口は既設の二口に合わせた。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {kit,world,local,K,AX,CH,cA,feet,tops,bow,O,N0,N1} from './hall-c20-kit.js'
import {area,W,H,prints,weaveTexture} from './hall-c20-prints.js'
import {goods} from './hall-c20-goods.js'
const {paint,wood,floor:plank,light:lit,print,screen,metal,cloth,board,deck,black,stage,ply,wicker,hide,gloss,weave,veil,glass}=K
const pi=Math.PI
// 館内の外形と扉
const L=.13,R=12,BACK=-24.45,FRONT=-.2,IN=-2.1,boxL=2.62,boxR=8.95
export const doors=[[3.1664,5.6667],[5.8665,8.3668]]
const spans=[1,2,3,4,5,6,9,10,11]
const edge=[[2.65,-23.45],[2.45,-22.6],[2.15,-21.6],[1.85,-20.9],[1.3,-20.4],[.6,-20.1],[0,-20]]
// 中央の展示台。軸からの距離と奥行き
const desks=[[-1.72,-6.66],[-1.85,-9.93],[-1.6,-13.02]],cases=[[1.55,-6.78],[1.65,-9.79],[1.57,-12.66]]
const ropesL=[[1.5,-12.7],[1.55,-13.85],[1.6,-15.45],[1.6,-17.65],[1.75,-18.75],[1.8,-20.05]]
const ropesR=[[10.95,-13.5],[10.4,-15.4],[10.5,-17],[10.4,-18.65],[10.4,-19.7],[10.8,-21.8]]

// ---- 歩行。体の半幅を加えた障害
const body=.2
const rects=[
 // 左壁の什器。[a0,a1,c0,c1]
 [L,.5,BACK,-4.3],[L,1.0,-4.9,-4.35],[L,1.38,-6.65,-4.85],[L,1.32,-9.12,-7.5],[L,1.32,-12.15,-9.1],[L,1.24,-13.8,-12.35],[L,1.5,-16.9,-13.9],[L,1.78,-20.1,-17.05],[L,1.42,-21.7,-20.2],[L,1.42,-23.3,-21.8],
 // 右壁
 [11.66,R,BACK,-4.3],[10.82,R,-6.7,-4.65],[11.2,R,-7.3,-6.85],[10.5,R,-9.1,-7.5],[11.6,R,-12.2,-9.05],[10.5,R,-15.4,-12.3],[10.78,R,-16.95,-15.4],[10.5,R,-20.1,-17.05],[10.8,R,-21.7,-20.2],[10.8,R,-23.3,-21.75],
 // 前室。左は記念印の机と腰掛け、右は柵の奥の展示
 [2.4,3.12,-2.9,-2.1],[L,1.3,-1.35,FRONT],[8.72,R,-4.05,FRONT],
 // 舞台裏の壁と間仕切り
 [3.15,9.25,BACK,-23.4]
]
for(const [x,c]of desks)rects.push([AX+x-.59,AX+x+.07,c-.41,c+.41])
for(const [x,c]of cases)rects.push([AX+x-.02,AX+x+.61,c-.64,c+.57])
const bars=[]
for(const i of spans)for(const s of [-1,1])bars.push([AX+s*feet[i],cA(i),AX+s*feet[i+1],cA(i+1),.12])
for(let i=1;i<13;i++)if(i!==8)for(const s of [-1,1])bars.push([AX+s*feet[i],cA(i),AX+s*feet[i],cA(i),.22])
const rail=p=>{for(let i=0;i<p.length-1;i++)bars.push([...p[i],...p[i+1],.05])}
rail(ropesL);rail(ropesR);rail([[AX-1.1,-19.25],[AX+1.1,-19.25]]);rail([[AX+1.05,-15.5],[AX+1.05,-15]])
// 開いた扉四枚
const leaves=[[3.2,1],[5.633,-1],[5.9,1],[8.333,-1]]
for(const [a]of leaves)bars.push([a,-1.95,a,-.76,.04])
// 測った点を通る滑らかな曲線へ割る。正面の中央は左右対称につなぐ
const curve=[];for(let i=0;i<edge.length-1;i++){
 const at=j=>j<0?edge[0]:j<edge.length?edge[j]:[-edge[2*edge.length-2-j][0],edge[2*edge.length-2-j][1]],p=[at(i-1),at(i),at(i+1),at(i+2)]
 for(let k=0;k<4;k++){const t=k/4;curve.push([0,1].map(d=>.5*(2*p[1][d]+(p[2][d]-p[0][d])*t+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*t*t+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*t*t*t)))}
}
const stagePoly=[...curve.map(([x,c])=>[AX+x,c]),[AX,edge.at(-1)[1]],...[...curve].reverse().map(([x,c])=>[AX-x,c])]
function near(a,c,[p,q,r,s,w]){
 const x=r-p,y=s-q,l=x*x+y*y,t=l?Math.max(0,Math.min(1,((a-p)*x+(c-q)*y)/l)):0
 return Math.hypot(a-p-x*t,c-q-y*t)<w+body
}
function inside(a,c,p){
 let on=false
 for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>c)!==(p[j][1]>c)&&a<(p[j][0]-p[i][0])*(c-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on
 return on
}
// 'in' 館内、'door' 開口と奥まった玄関、false 障害、undefined 館の外
export function place(a,c){
 if(a<-.05||a>12.2||c>1.05||c<-26)return
 const porch=c>IN-body
 if(porch&&c>-.02&&(a<3.1||a>8.44))return
 const gate=doors.some(([p,q])=>a>p+body&&a<q-body)
 if(porch&&a>boxL-body&&a<boxR+body){
  // 扉より外。柱の帯と開いた扉の列だけを塞ぐ
  if(c<-.7+body)return gate&&!bars.some(b=>near(a,c,b))?'door':false
  return a>3.3&&a<8.25?'door':undefined
 }
 if(a<L+body||a>R-body||c<BACK+body||c>FRONT-body)return false
 for(const [p,q,r,s]of rects)if(a>p-body&&a<q+body&&c>r-body&&c<s+body)return false
 for(const b of bars)if(near(a,c,b))return false
 if(c<-19.7&&(inside(a,c,stagePoly)||stagePoly.some((p,i)=>near(a,c,[...p,...stagePoly[(i+1)%stagePoly.length],0]))))return false
 return 'in'
}

function shell(S,V,G,mobile){
 const seg=mobile?6:9
 // 床。玄関のくぼみを除く三枚
 for(const [a,b,c,d]of [[L,R,BACK,IN],[L,boxL,IN,FRONT],[boxR,R,IN,FRONT]])S.quad([[a,CH,d],[b,CH,d],[b,CH,c],[a,CH,c]],'#e3c194',plank,[[a,d],[b,d],[b,c],[a,c]])
 S.quad([[doors[0][0],.017,-1.98],[doors[1][1],.017,-1.98],[doors[1][1],CH+.0005,IN],[doors[0][0],CH+.0005,IN]],'#3a3936',metal)
 // 横板張りの側壁、背面の壁、その上の黒い壁
 const wallQ=(p,q,y0,y1,k,kind)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);S.quad([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],k,kind,[[0,y0],[l,y0],[l,y1],[0,y1]])}
 for(const [p,q]of [[[L,-4.3],[L,BACK]],[[R,BACK],[R,-4.3]],[[L,BACK],[R,BACK]]]){wallQ(p,q,0,4.65,'#4b3426',board);wallQ(p,q,4.65,7.1,'#121113',black)}
 for(const [p,q]of [[[L,FRONT],[L,-4.3]],[[R,-4.3],[R,FRONT]]]){wallQ(p,q,3.2,4.65,'#4b3426',board);wallQ(p,q,4.65,7.1,'#121113',black)}
 wallQ([boxL,FRONT],[L,FRONT],3.2,7.1,'#121113',black);wallQ([R,FRONT],[boxR,FRONT],3.2,7.1,'#121113',black)
 // 前室の白煉瓦。角から見える両面
 S.at(L+.02,0,-2.25,()=>{S.print('advance',-2.05,2.05,.02,2.53,0);S.print('youth',-2.05,2.05,2.53,3.2,0,print,'#ffffff',[0,.74,1,.26])},pi/2)
 S.at(1.375,0,FRONT-.02,()=>{S.print('friend',-1.245,1.245,.02,2.52,0);S.print('youth',-1.245,1.245,2.52,3.2,0,print,'#ffffff',[0,.74,.6,.26])},pi)
 S.at(R-.02,0,-2.25,()=>{S.print('youth',-2.05,2.05,.3,2.8,0);S.print('youth',-2.05,2.05,2.8,3.2,0,print,'#ffffff',[0,.74,1,.16]);S.print('youth',-2.05,2.05,.02,.3,0,print,'#ffffff',[0,.86,1,.12])},-pi/2)
 S.at(10.475,0,FRONT-.02,()=>{S.print('redefine',-1.525,1.525,.3,2.8,0);S.print('youth',-1.525,1.525,2.8,3.2,0,print,'#ffffff',[0,.74,.74,.16]);S.print('youth',-1.525,1.525,.02,.3,0,print,'#ffffff',[0,.86,.74,.12])},pi)
 S.at(boxR+.012,0,-1.25,()=>{S.print('graffiti',-.62,.72,.95,2.75,0)},pi/2)
 // 玄関を囲む黒い箱
 wallQ([boxL,IN],[boxL,FRONT],0,7.1,'#1b1c1e',paint);wallQ([boxR,FRONT],[boxR,IN],0,7.1,'#1b1c1e',paint)
 const front=(p,q,y0,y1)=>S.quad([[q,y0,IN],[p,y0,IN],[p,y1,IN],[q,y1,IN]],'#1b1c1e',paint)
 front(boxL,doors[0][0],0,7.1);front(doors[0][1],doors[1][0],0,3.02);front(doors[1][1],boxR,0,7.1);front(doors[0][0],doors[1][1],3.02,7.1)
 for(const [p,q]of doors){
  for(const x of [p-.05,q])S.box(x,x+.05,0,3.07,IN-.012,-2,'#e7e6e2',paint)
  S.box(p-.05,q+.05,3.02,3.07,IN-.012,-2,'#e7e6e2',paint)
  const x=(p+q)/2
  S.box(x-.26,x+.26,3.27,3.53,IN-.07,IN,'#e9efec',paint,'r');S.at(x,3.4,IN-.071,()=>S.print('run',-.245,.245,-.115,.115,0,screen),pi)
 }
 S.box(doors[0][0]-.2,doors[1][1]+.2,3.58,3.66,IN-.08,IN,'#77787a',metal)
 // 外へ九十度開いた扉。内面は白
 for(const [a,s]of leaves){
  // 寸法と小窓・把手の位置は既設の閉じた扉と同じ
  S.box(a-.024,a+.024,.03,2.99,-1.99,-.81,'#c9c9c6',paint,'lr');S.quad(s>0?[[a-.024,.03,-1.99],[a-.024,.03,-.81],[a-.024,2.99,-.81],[a-.024,2.99,-1.99]]:[[a+.024,.03,-.81],[a+.024,.03,-1.99],[a+.024,2.99,-1.99],[a+.024,2.99,-.81]],'#515764',paint)
  if(s>0)S.quad([[a+.024,.03,-.81],[a+.024,.03,-1.99],[a+.024,2.99,-1.99],[a+.024,2.99,-.81]],'#e3e2de',paint);else S.quad([[a-.024,.03,-1.99],[a-.024,.03,-.81],[a-.024,2.99,-.81],[a-.024,2.99,-1.99]],'#e3e2de',paint)
  S.box(a-.027,a+.027,1.2,1.77,-1.156,-1.025,'#2b3236',gloss);for(const g of [-1,1]){S.bar(a+g*.075,1.154,-.948,.026,.38,.026,'#b4babb',metal);for(const y of [.99,1.32])S.bar(a+g*.05,y,-.948,.05,.022,.022,'#b4babb',metal)}
 }
 // 角の円板。左右の案内
 const disc=(key,x,y,z,ry)=>{S.at(x,y,z,()=>{S.at(0,0,0,()=>S.cyl(0,0,-.012,.012,.18,mobile?18:28,'#15181b',paint),0,pi/2);const n=mobile?18:28;S.grid((u,v)=>[.176*v*Math.cos(u*2*pi),.176*v*Math.sin(u*2*pi),.0135],n,1,'#ffffff',print,(u,v)=>S.spot(key,.5+.49*v*Math.cos(u*2*pi),1-126/188*(.5-.49*v*Math.sin(u*2*pi))))},ry)}
 disc('entry',boxR-.02,2.35,IN-.05,pi);disc('exit',boxL+.02,2.35,IN-.05,pi)
 // 天井の波板、梁、ダクト
 S.quad([[L,7.06,BACK],[R,7.06,BACK],[R,7.06,FRONT],[L,7.06,FRONT]],'#a4a6a8',deck,[[L,BACK],[R,BACK],[R,FRONT],[L,FRONT]])
 for(let i=0;i<13;i++){const c=cA(i)+.35;S.box(L,R,6.58,6.63,c-.07,c+.07,'#1b1b1d',black,'lr');S.box(L,R,6.94,6.99,c-.07,c+.07,'#1b1b1d',black,'lr');S.box(L,R,6.6,6.95,c-.008,c+.008,'#1b1b1d',black,'lr')}
 for(const a of [2.1,4.15,8.25,10.3])S.box(a-.035,a+.035,6.42,6.56,BACK,IN,'#232326',black,'fk')
 // 銀色の角ダクトと黒い蛇腹
 S.box(1.25,1.7,5.55,5.95,-23.9,-2.6,'#a7aaad',metal);S.box(10.75,11.2,5.55,5.95,-23.9,-2.6,'#a7aaad',metal)
 for(let i=1;i<13;i+=2)for(const s of [-1,1]){const c=cA(i)-.4,p=[[s*4.7,5.75,c],[s*3.9,5.95,c+.2],[s*3.1,6.25,c-.25],[s*2.2,6.05,c-.45],[s*1.3,6.18,c-.1],[s*.55,6.3,c+.1]].map(([a,b,d])=>[AX+a,b,d]),q=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))).getPoints(mobile?14:30).map(v=>v.toArray());S.tube(q,t=>.125+.009*(Math.round(t*(mobile?14:30))%2),mobile?7:10,'#1d1d20',hide)}
 // 軸の空調箱と照明の軌条
 for(let i=1;i<13;i++){const c=cA(i);S.box(AX-.24,AX+.24,5.95,6.25,c-.62,c+.12,'#1c1c1f',paint);if(i%2)S.box(AX-.2,AX+.2,5.92,5.95,c-.55,c+.05,'#2f3033',metal)}
 for(const a of [AX-.03,2.95,9.45])S.box(a,a+.045,5.66,5.7,-23.2,-2.6,'#17181a',black)
 for(let i=0;i<13;i++)for(const [a,n]of [[AX,2],[2.97,2],[9.47,2]])for(let j=0;j<(mobile?1:n);j++){const c=cA(i)-.35-j*.72,t=a<AX?.75:a>AX?-.75:j?.35:-.35;S.at(a,5.56,c,()=>{S.cyl(0,0,.02,.1,.006,5,'#17181a',black);S.at(0,0,0,()=>{S.cyl(0,0,-.07,.07,.034,8,'#17181a',black);S.cyl(0,0,-.075,-.071,.029,8,'#fff0d2',lit);S.at(0,-.072,0,()=>S.quad([[-.024,0,-.024],[.024,0,-.024],[.024,0,.024],[-.024,0,.024]],'#fff3da',lit))},0,0,-t)})}

 // ---- 木のアーチ
 const ny=mobile?16:26
 for(let i=1;i<13;i++){
  if(i===8)continue
  const B=feet[i],h=tops[i],c=cA(i)
  for(const s of [-1,1]){
   const line=[]
   for(let j=0;j<=ny;j++){const y=.27+(h-.27)*Math.sin(j/ny*pi/2)**1.12;line.push([bow(B,h,y),y])}
   const frame=line.map((p,j)=>{const a=line[Math.max(0,j-1)],b=line[Math.min(ny,j+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[p[0],p[1],y/l,-x/l]})
   // 断面の角。外側の法線方向 u、奥行き方向 w
   const at=(j,u,w)=>{const [x,y,nx,n]=frame[j];return[AX+s*(x+nx*u),y+n*u,c+w]}
   let run=0
   const ribbon=(u0,w0,u1,w1,k,kind,aux=0)=>{
    run=0
    for(let j=0;j<ny;j++){
     const l=Math.hypot(line[j+1][0]-line[j][0],line[j+1][1]-line[j][1])
     let q=[at(j,u0,w0),at(j,u1,w1),at(j+1,u1,w1),at(j+1,u0,w0)],t=[[run,0],[run,Math.abs(u1-u0)+Math.abs(w1-w0)],[run+l,Math.abs(u1-u0)+Math.abs(w1-w0)],[run+l,0]]
     if(s<0){q=[q[1],q[0],q[3],q[2]];t=[t[1],t[0],t[3],t[2]]}
     S.quad(q,k,kind,t,aux);run+=l
    }
   }
   const d='#7f4f2a',m='#a56f3e',w=.105,u=.13,warm=i<3
   // 外面と内面は三層、左右の面は濃い縁と淡い芯
   ribbon(u,w,u,-w,d,wood);ribbon(-u,-w,-u,-.045,d,wood);ribbon(-u,-.045,-u,.045,m,wood);ribbon(-u,.045,-u,w,d,wood)
   for(const f of [1,-1]){const r=(a,b,k,kind)=>f>0?ribbon(a,w,b,w,k,kind):ribbon(b,-w,a,-w,k,kind);r(-u,-.062,d,wood);r(-.062,-.05,'#4d2f1a',wood);r(-.05,.052,m,wood);r(.052,.062,warm?'#c98f3f':'#c79c6c',lit);r(.062,.11,warm?'#ffe39a':'#fff3e2',lit);r(.11,u,d,wood)}
   // 先端の小口と足元の台
   {const q=[at(ny,-u,w),at(ny,u,w),at(ny,u,-w),at(ny,-u,-w)];S.quad(s>0?q:q.reverse(),d,wood)}
   S.at(AX+s*B,0,c,()=>{const a=.22,b=.13,y=.3;for(let k=0;k<4;k++)S.at(0,0,0,()=>S.quad([[-a,.02,a],[a,.02,a],[b,y,b],[-b,y,b]],'#7b7c7d',paint),k*pi/2);S.quad([[-b,y,b],[b,y,b],[b,y,-b],[-b,y,-b]],'#7b7c7d',paint)})
   // 継手から側壁へ渡る丸棒
   const y=3.95*Math.min(1,h/5.3)+(h<4.3?-.55:0),x=bow(B,h,y),wallA=s<0?.3:11.86
   S.tube([[AX+s*x,y,c],[wallA,3.98,c]],.033,mobile?6:10,'#eadfca',ply)
   if(i===1)S.tube([[AX+s*x,y,c],[wallA,3.98,cA(0)]],.033,mobile?6:10,'#eadfca',ply)
   S.ball(AX+s*x,y,c,.06,.06,.06,'#d8c7a8',ply,8,5)
   if(i<12&&i!==7){const n=i+1,H1=tops[n],y1=3.95*Math.min(1,H1/5.3)+(H1<4.3?-.55:0);S.tube([[AX+s*x,y,c],[AX+s*bow(feet[n],H1,y1),y1,cA(n)]],.033,mobile?6:10,'#eadfca',ply)}
  }
 }
 for(const a of [.3,11.86])S.tube([[a,3.98,cA(0)],[a,3.98,cA(12)]],.03,mobile?6:8,'#eadfca',ply)
 // アーチの間に張った織り布。五点で留まり、縁は弧を描く
 const nu=mobile?6:12,nv=mobile?15:30
 for(const i of spans)for(const s of [-1,1]){
  const f=(u,v)=>{
   const B=feet[i]+(feet[i+1]-feet[i])*u,h=tops[i]+(tops[i+1]-tops[i])*u
   const low=.55+.25*Math.sin(u*pi),high=Math.min(4.1,h*.8)-.22*Math.sin(u*pi),y=low+(high-low)*v
   const bite=.05+.17*Math.abs(Math.sin(v*5*pi))**.8,z=bite+(1-2*bite)*u
   return[AX+s*(bow(B,h,y)+.02+.07*Math.sin(u*pi)*Math.sin(v*pi)),y,cA(i)-1.58*z]
  }
  V.grid(s<0?(u,v)=>f(1-u,v):f,nu,nv,'#efece6',weave,(u,v)=>{const t=s<0?1-u:u,e=.05+.17*Math.abs(Math.sin(v*5*pi))**.8;return[1.58*(e+(1-2*e)*t)/.252,v*3.5/.252]})
 }
 // 丸棒から下がる白い幕。裾は波形
 for(let i=1;i<13;i++)for(const s of [-1,1])for(let j=0;j<(mobile?1:2);j++){
  if((i*3+j*5+(s>0?1:0))%4===3)continue
  const c=cA(i)-.02,x0=s*(2.75+j*1.35),w=1.25,h=.45+.42*((i*7+j*3+(s>0?2:0))%5)/4
  V.grid((u,v)=>[AX+x0+(s>0?u-.05:u-.95)*w,3.93+.03*Math.abs(x0)*.1-(h+.16*Math.sin(u*2.4*pi+i))*(1-v),c+.05*Math.sin(u*9+i)*(1-v)],mobile?8:14,mobile?2:4,'#f3f2ee',veil,(u,v)=>[u,v])
 }
 // 籠の吊り灯
 const lamps=[[9.9,3.62,-16.1,.21],[10.45,3.25,-16.55,.17],[10.7,3.75,-17.3,.2],[10.05,3.4,-17.75,.18],[2.55,3.62,-16.1,.21],[1.95,3.25,-16.55,.17],[1.7,3.75,-17.3,.2],[2.4,3.4,-17.75,.18]]
 for(const [a,y,c,r]of lamps){
  S.tube([[a,y+r*.7,c],[a,6.4,c]],.005,4,'#191919',black)
  S.at(a,y,c,()=>{S.lathe(0,0,[[.05,r*.72],[r*.7,r*.55],[r,.02],[r*.92,-r*.36],[r*.62,-r*.55]],mobile?12:18,'#d39a55',wicker,1);S.cyl(0,0,-r*.42,r*.3,r*.38,10,'#ffe2ae',lit)})
 }
 // 側壁の二本組の柱と上端の黒い機器
 for(const [a,s]of [[L,1],[R,-1]])for(let i=0;i<13;i++){const c=cA(i);for(const d of [-.0725,.0725])S.box(Math.min(a+s*.01,a+s*.17),Math.max(a+s*.01,a+s*.17),0,4.4,c+d-.04,c+d+.04,'#cda576',wood,'b');if(i%3===1)S.at(a+s*.3,3.62,c-.28,()=>S.bar(0,0,0,.17,.34,.21,'#17181a',black),0,0,s*.24)}

 // ---- 側壁の区画。見出しは手前へ張り出す
 const bay=(side,i,j,body,head)=>S.at(side?11.8:.36,0,(cA(i)+cA(j))/2,()=>{
  const w=(cA(i)-cA(j))/2-.012,l=j-i>1?1.515:.745
  S.box(-w,w,.02,2.6,-.2,0,'#ddd9d2',paint,'fkb')
  if(body)S.print(body,-w,w,.02,2.6,0);else S.quad([[-w,.02,0],[w,.02,0],[w,2.6,0],[-w,2.6,0]],'#d2ccc2',paint)
  S.box(-l,l,2.6,3.2,-.16,.118,'#0a5f45',paint,'k');S.print(head,-l,l,2.6,3.2,.12)
 },side?-pi/2:pi/2)
 for(const [i,j,b,h]of [[0,2,'green','Hgreen'],[2,3,'tea','Htea'],[3,5,'clay','Hclay'],[5,6,'tech','Htech'],[6,8,'craft','Hcraft'],[8,10,'saving','Hsaving'],[10,11,'agri','Hagri'],[11,12,'well','Hwell']])bay(0,i,j,b,h)
 for(const [i,j,b,h]of [[0,2,'land','Hland'],[2,3,'innov','Hinnov'],[3,5,'','Hbeauty'],[5,7,'heritage','Hheritage'],[7,8,'art','Hart'],[8,10,'golden','Hgolden'],[10,11,'excel','Hexcel'],[11,12,'hub','Hhub']])bay(1,i,j,b,h)
 for(const [a,list]of [[.36,[4,7,9]],[11.8,[6,9]]])for(const i of list)S.box(a-(a>6?.06:0),a+(a>6?0:.06),.02,2.6,cA(i)-.045,cA(i)+.045,'#d0a878',wood,'b')

 // ---- 奥の間仕切り。両開きと片開きの扉、進入禁止の札
 const back=(a,b)=>{S.box(a-.05,b+.05,.02,2.15,BACK,BACK+.03,'#4b3528',paint);S.box(a,b,.03,2.1,BACK+.03,BACK+.045,'#5d4231',board)}
 back(1.35,3.0);S.box(2.168,2.182,.03,2.1,BACK+.045,BACK+.048,'#2a1d16',black);back(9.6,10.5)
 for(const a of [1.76,2.59,10.05]){S.at(a,1.5,BACK+.05,()=>S.lathe(0,0,[[0,0],[.1,0]],18,'#c9232c',paint),0,pi/2);S.box(a-.07,a+.07,1.483,1.517,BACK+.05,BACK+.054,'#f3f0ec',paint)}
 for(const a of [2.03,2.32,9.72])S.bar(a,1.02,BACK+.075,.1,.02,.02,'#b4b6b8',metal)
 for(const a of [2.18,10.05]){S.box(a-.22,a+.22,2.32,2.55,BACK,BACK+.07,'#e9efec',paint,'k');S.print('run',a-.21,a+.21,2.33,2.54,BACK+.072,screen)}

 // ---- 舞台
 S.slab(stagePoly,CH,.15,'#574840',stage,black,'#1f1a18')
 const wx=3,wz=-23.45
 S.box(AX-wx,AX+wx,.02,4.95,-24.4,wz,'#6c4d47',paint,'fkb')
 // 歓迎文は画面の上と左右にだけ見える
 const T0=4.95,T1=3.23,sx=1.92
 S.print('welcome',AX-wx,AX+wx,T0-6*520/1700,T0,wz+.001)
 for(const [p,q]of [[-wx,-sx],[sx,wx]])S.quad([[AX+p,.15,wz],[AX+q,.15,wz],[AX+q,3.12,wz],[AX+p,3.12,wz]],'#6c4d47',paint)
 S.box(AX-sx-.05,AX+sx+.05,1.13,3.28,wz,wz+.05,'#26201e',black,'k');S.print('screen',AX-sx,AX+sx,1.18,3.23,wz+.052,screen)
 S.print('mural',AX-2.7,AX+2.5,.15,1.13,wz+.004)
 // 両国旗。左が自国、右が日本
 for(const [s,key]of [[-1,'flagB'],[1,'flagJ']]){
  const p=[AX+s*1.5,.15,-22.2],q=[AX+s*1.86,2.18,-22.42]
  S.tube([p,q],.013,7,'#e4ddcc',metal);S.ball(...q,.028,.04,.028,'#c9a24a',metal,8,5)
  for(let k=0;k<3;k++){const a=k*2*pi/3+.4;S.tube([[p[0]+s*.055,.45,p[2]-.03],[p[0]+.2*Math.cos(a),.16,p[2]+.2*Math.sin(a)]],.007,5,'#d8d2c4',metal)}
  // 竿から斜めに垂れる旗布
  const f=(u,v)=>{const y=2.08-.98*(1-v),t=(y-.15)/2.03,x=p[0]+s*.36*t,z=p[2]-.22*t;return[x+s*(.03+.86*u-.1*u*(1-v)),y-.72*u*u*.9-.16*u,z+.075*Math.sin(u*10+v*1.6)*Math.min(1,u*3)+.04*u]}
  S.sheet(key,(u,v)=>s>0?f(u,v):f(1-u,v),mobile?10:18,mobile?4:8,print)
 }
 // 立入禁止の置き看板
 S.at(AX,.15,-20.45,()=>{S.box(-.215,.215,.03,.665,-.02,-.004,'#1b1b1d',black);S.print('stop',-.205,.205,.04,.655,0);for(const x of [-.19,.19]){S.bar(x,.02,-.05,.03,.02,.34,'#1b1b1d',black);S.tube([[x,.6,-.02],[x,.03,-.2]],.008,5,'#1b1b1d',black)}},0,-.16)

 // ---- 柵
 const post=(a,c)=>{S.cyl(a,c,.02,.045,.165,mobile?12:18,'#18191b',metal);S.cyl(a,c,.04,.95,.03,8,'#1c1d1f',metal);S.cyl(a,c,.95,.99,.036,8,'#111',metal)}
 const belts=(p,y=.9)=>{p.forEach(q=>post(...q));for(let i=0;i<p.length-1;i++){const [a,c]=p[i],[b,d]=p[i+1],n=6;for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,h=t=>y-.22*t*(1-t);const A=[a+(b-a)*u,h(u),c+(d-c)*u],B=[a+(b-a)*v,h(v),c+(d-c)*v];S.quad([A,B,[B[0],B[1]+.045,B[2]],[A[0],A[1]+.045,A[2]]],'#17181a',cloth)}}}
 belts(ropesL);belts(ropesR);belts([[AX-1.1,-19.25],[AX+1.1,-19.25]]);belts([[AX+1.05,-15.5],[AX+1.05,-15]]);belts([[8.75,-4.0],[10.3,-4.0],[11.75,-4.0]])
 // 案内の円板
 const sign=(key,i,s,y,f)=>{const x=bow(feet[i],tops[i],y);disc(key,AX+s*(x+(i<3?.27:.05)),y,cA(i)+f*.13,f>0?0:pi)}
 sign('r1',1,-1,2.33,1);sign('r2',2,1,2.36,1);sign('r3l',9,1,2.36,1);sign('r3r',9,-1,2.3,-1)

 // ---- 中央の展示台
 // 透明箱。上縁と四隅は細い金属、上縁の内側に帯灯
 const caseBox=(x0,x1,y0,y1,z0,z1)=>{
  G.box(x0,x1,y0,y1,z0,z1,'#e9f3f2',glass,'b',1)
  for(const z of [z0,z1])G.bar((x0+x1)/2,y0+.006,z,x1-x0,.012,.012,'#f4fbfa',glass,'lr',3);for(const x of [x0,x1])G.bar(x,y0+.006,(z0+z1)/2,.012,.012,z1-z0,'#f4fbfa',glass,'fk',3)
  for(const x of [x0,x1])for(const z of [z0,z1])S.bar(x,(y0+y1)/2,z,.011,y1-y0,.011,'#b4b8ba',metal,'tb')
  for(const z of [z0,z1]){S.bar((x0+x1)/2,y1,z,x1-x0+.011,.016,.016,'#a39c92',metal);S.bar((x0+x1)/2,y1-.012,z+(z<(z0+z1)/2?.012:-.012),x1-x0-.03,.006,.008,'#eef5ff',lit,'t')}
  for(const x of [x0,x1])S.bar(x,y1,(z0+z1)/2,.016,.016,z1-z0,'#a39c92',metal,'fk')
 }
 const both=(x,y,z,ry,rx,fn)=>S.at(x,y,z,()=>G.at(x,y,z,fn,ry,rx),ry,rx)
 // 傾斜台の側面。斜めの天板が丸い角で前面へ折れ、床まで下りる。[軸への向き,高さ]
 const tilt=.32/.55,lean=Math.atan(tilt),desk=(front,deep,r,m)=>{
  const y=1.031-deep/Math.cos(lean)-front*tilt-r*Math.tan((pi/2-lean)/2),p=[[-.3,1.031-deep/Math.cos(lean)+.3*tilt]]
  for(let i=0;i<=m;i++){const q=(pi/2-lean)*(1-i/m);p.push([front-r+r*Math.cos(q),y+r*Math.sin(q)])}
  p.push([front,.035]);return p
 }
 desks.forEach(([x,c],n)=>{
  S.at(AX+x-.275,0,c,()=>{
   const w=.39,m=mobile?5:9,O=desk(.33,0,.13,m),I=desk(.235,.105,.045,m),W='#f3f1ec',e=O.length-1,cy=O[e-1][1],face=(a,b)=>S.quad([[-w,b[1],b[0]],[w,b[1],b[0]],[w,a[1],a[0]],[-w,a[1],a[0]]],W,paint)
   face(O[0],O[1]);face(O[e-1],O[e]);S.grid((u,v)=>{const q=(pi/2-lean)*v;return[-w+2*w*u,cy+.13*Math.sin(q),.2+.13*Math.cos(q)]},1,m,W,paint)
   for(const g of [1,-1]){
    const q=(p,k,kind)=>S.quad(g>0?p:[...p].reverse(),k,kind)
    for(let i=0;i<e;i++){const [a,b,A,B]=[O[i],O[i+1],I[i],I[i+1]];q([[g*w,b[1],b[0]],[g*w,B[1],B[0]],[g*w,A[1],A[0]],[g*w,a[1],a[0]]],W,paint);q([[g*w,B[1],B[0]],[g*(w-.012),B[1],B[0]],[g*(w-.012),A[1],A[0]],[g*w,A[1],A[0]]],'#cfc9bd',paint)}
    const P=[[-.3,.035],...I];for(let i=1;i<P.length-1;i++){const v=g>0?[P[0],P[i+1],P[i],P[i]]:[P[0],P[i],P[i+1],P[i+1]];S.quad(v.map(([z,y])=>[g*(w-.012),y,z]),'#d8b98b',ply,v.map(([z,y])=>[y,z]))}
   }
   // 裏は合板。点検口の細い目地
   S.quad([[w,.035,-.3],[-w,.035,-.3],[-w,O[0][1],-.3],[w,O[0][1],-.3]],'#d8b98b',ply)
   for(const [x0,x1,y0,y1]of [[-.23,.2,.13,.134],[-.23,.2,.42,.424],[-.23,-.226,.13,.424],[.196,.2,.13,.424]])S.box(x0,x1,y0,y1,-.3012,-.3,'#5d4a32',black,'flrtb')
   S.box(-w+.02,w-.02,.02,.036,-.285,.31,'#2a2622',black,'tb')
  },pi/2)
  both(AX+x-.275,1.031,c,pi/2,lean,()=>{
   S.at(-.305,.003,-.01,()=>S.print('noteL'+n,-.075,.075,-.28,.28,0,screen),0,-pi/2)
   S.box(.02,.2,.001,.006,.262,.29,'#e5e2da',paint,'b')
   caseBox(-.215,.37,.004,.23,-.3,.235)
   S.at(.0775,.012,-.032,()=>model(S,n,mobile))
  })
 })
 cases.forEach(([x,c],n)=>{
  // x' は入口側、z' は軸側。敷板、合板の柱、白い盆、床から立つ説明板
  S.at(AX+x+.3,0,c,()=>{
   S.box(-.565,.565,.02,.045,-.3,.3,'#ead6b0',ply,'b')
   S.box(-.3,.05,.045,.88,-.17,.25,'#d5ae7a',ply,'tb');S.box(.05,.064,.045,.88,.1,.252,'#f5f3ef',paint,'ltb')
   for(const [x0,x1,y0,y1]of [[-.26,0,.13,.134],[-.26,0,.4,.404],[-.26,-.256,.13,.404],[-.004,0,.13,.404]])S.box(x0,x1,y0,y1,-.1712,-.17,'#5d4a32',black,'flrtb')
   S.box(-.62,.27,.88,.966,-.272,.272,'#f3f1ec',paint);S.box(-.24,-.02,.9,.935,.272,.2732,'#e2dfd7',paint,'k')
   S.box(.276,.556,.045,1.475,-.032,.034,'#f1f2f2',paint,'b');S.print('noteR'+n,.281,.541,.5,1.42,.0345,screen)
   S.box(.547,.556,.05,1.47,.034,.036,'#dcebff',lit,'k');S.box(.2745,.276,.98,1.46,-.012,.014,'#eef5ff',lit,'r')
  },-pi/2)
  both(AX+x+.3,.966,c-.175,-pi/2,0,()=>{caseBox(-.435,.435,0,.305,-.255,.255);S.at(0,.007,0,()=>diorama(S,n,mobile),0,0,0,.74)})
 })

 // ---- 入口の誘導帯と敷物
 const tape=(a,b,c,d,k='#e2b422')=>S.quad([[a,CH+.003,d],[b,CH+.003,d],[b,CH+.003,c],[a,CH+.003,c]],k,cloth)
 tape(1.55,9.6,-5.1,-4.8);tape(1.6,1.9,-4.8,-2.3);tape(9.28,9.58,-4.8,-4.1)
 tape(3.2,8.1,-3.6,-3.25);tape(7.8,8.1,-3.25,-2.35)
 tape(1.9,9.28,-4.5,-3.75,'#77776f');tape(1.95,2.35,-3.75,-2.9,'#77776f');tape(8.25,8.65,-3.75,-2.4,'#77776f')
 // 記念印の机。掲示の絵柄は未確認のため白板のまま
 S.box(2.45,3.12,.7,.735,-2.86,-2.3,'#e2cfae',ply);for(const a of [2.48,3.09])for(const c of [-2.83,-2.33])S.bar(a,.36,c,.035,.68,.035,'#c9cacb',metal,'tb')
 S.box(2.56,2.72,.735,.79,-2.68,-2.52,'#23262a',gloss);S.box(2.82,3.0,.735,.755,-2.72,-2.56,'#2c6e52',gloss);S.at(2.94,.735,-2.42,()=>S.box(-.08,.08,0,.2,-.004,.004,'#f0efec',paint),pi)
 // 出口脇の壁の表示、両脇の額入りポスター
 S.at(2.87,1.86,IN-.004,()=>{S.box(-.12,.12,-.17,.17,0,.008,'#efeeea',paint,'k');S.print('out',-.115,.115,-.165,.165,.0085)},pi)
 for(const a of [2.87,8.66])S.at(a,1.22,IN-.004,()=>{S.box(-.19,.19,-.27,.27,0,.012,'#141414',black,'k');S.print('poster',-.18,.18,-.26,.26,.0125)},pi)
 // 前室左の腰掛け
 S.cyl(.62,-.62,.02,.44,.17,14,'#a9754a',wood);for(const [a,c]of [[.95,-.95],[.55,-1.12]]){for(const x of [-.17,.17])for(const z of [-.13,.13])S.bar(a+x,.21,c+z,.032,.4,.032,'#8c5b36',wood,'b');S.box(a-.19,a+.19,.4,.435,c-.15,c+.15,'#d9c49b',wicker)}
 lounge(S,G,mobile)
}

// 川と海、山、木立を持つ傾斜台の三模型
function model(S,n,mobile){
 const r=((s)=>()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296})(31+n)
 const {moss}=K
 const flat=(p,k,y,w)=>{for(let i=0;i<p.length-1;i++){const [a,b]=p[i],[c,d]=p[i+1],l=Math.hypot(c-a,d-b)||1,x=-(d-b)/l*w,z=(c-a)/l*w;S.quad([[a+x,y,b+z],[c+x,y,d+z],[c-x,y,d-z],[a-x,y,b-z]].reverse(),k,gloss)}}
 const tree=(x,z,s,k)=>S.ball(x,.012+s*.6,z,s,s*.9,s,k,moss,5,4)
 if(n===0){
  // 実写の画素から起こした川筋、海岸線、国境線
  S.box(-.275,.275,0,.012,-.235,.235,'#66643f',moss,'b')
  const pick=(p,v)=>{let i=0;while(i<p.length-2&&p[i+1][1]<v)i++;const t=(v-p[i][1])/(p[i+1][1]-p[i][1]);return p[i][0]+(p[i+1][0]-p[i][0])*Math.max(0,Math.min(1,t))}
  const coast=[[.167,-.235],[.141,-.134],[.119,-.065],[.159,-.005],[.186,.052],[.189,.104],[.211,.154],[.19,.201],[.165,.235]]
  S.grid((u,v)=>{const z=.235-.47*v,x=pick(coast,z);return[x+(.275-x)*u,.0135,z]},8,mobile?12:20,'#3aa3b6',gloss,(u,w)=>[u,w],0,u=>{const t=Math.max(0,Math.min(1,(u-.38)/.34));return[58-34*t,166-82*t,184+18*t]})
  S.tube([[.25,.0145,-.235],[.262,.0145,-.05],[.256,.0145,.1],[.264,.0145,.235]],.0016,3,'#dfeef6',paint)
  const C='#2f7f93',E='#6f8d5b'
  for(const [p,w]of [[[[-.213,-.232],[-.167,-.132],[-.179,-.039],[-.133,.042],[-.078,.058]],.0085],[[[-.247,.148],[-.191,.104],[-.121,.073],[-.032,.056],[.039,.038],[.103,-.008],[.169,-.066]],.0125],[[[-.109,.233],[-.059,.191],[-.022,.138],[.013,.074],[.056,.022]],.0115],[[[-.069,-.145],[-.056,-.068],[-.026,-.013],[.023,.01]],.006],[[[-.094,.033],[-.063,-.017],[-.038,-.069]],.005],[[[.017,.07],[.069,.077],[.13,.099],[.19,.106]],.0055],[[[-.094,.132],[-.04,.117],[.013,.07]],.0065],[[[.039,.038],[.086,.037],[.143,.052],[.19,.06]],.0065],[[[.0,-.142],[.03,-.09],[.05,-.03],[.06,.02]],.0045]]){flat(p,E,.0142,w+.0045);flat(p,C,.0152,w);for(const [x,z]of p.slice(1,-1))S.lathe(x,z,[[w,.0152],[0,.0153]],8,C,gloss)}
  for(const p of [[[-.093,-.182],[-.097,-.107],[-.077,-.059],[-.07,-.008],[-.09,.021]],[[-.05,-.164],[-.004,-.142],[-.01,-.096],[.031,-.058],[.092,-.077],[.085,-.118],[.038,-.13],[-.001,-.124]],[[-.165,.05],[-.183,.081],[-.197,.118],[-.223,.147],[-.223,.185],[-.187,.192],[-.139,.209],[-.109,.178],[-.137,.147],[-.113,.132],[-.06,.142],[-.045,.181],[-.005,.177],[.029,.134],[.079,.119],[.128,.118],[.175,.133]]])S.tube(p.map(([x,z])=>[x,.0165,z]),.0018,3,'#f1ecdc',paint)
  for(let i=0;i<22;i++)S.lathe(-.258+r()*.02,-.225+i*.0212,[[.017,.012],[.011,.04+r()*.02],[0,.062+r()*.03]],5,['#b4b3ad','#9a9992','#c4c3bd'][i%3],moss)
  const M=mobile?.45:1
  for(let i=0;i<34*M;i++)tree(-.231+r()*.014,-.225+r()*.44,.011,i%3?'#4f9a3a':'#3b7f30')
  for(let i=0;i<44*M;i++){const t=r();tree(-.13+.016*t+(r()-.5)*.03,-.22+.235*t,.012,i%3?'#33402f':'#46523a')}
  for(let i=0;i<50*M;i++)tree(-.1+r()*.23,-.224+r()*.038,.013,i%4?'#3a4632':'#4b5a3b')
  for(let i=0;i<46*M;i++){const t=r();tree(.104+.076*t+(r()-.5)*.045,-.012+.088*t+(r()-.5)*.03,.011,i%3?'#2c6a2b':'#4a8a33')}
  for(let i=0;i<14*M;i++)tree(-.03+r()*.035,-.012+r()*.03,.009,'#3a7a2f');for(let i=0;i<12*M;i++)tree(.17+r()*.03,.1+r()*.05,.009,'#3f7f33')
  for(const [x,z,t]of [[.187,-.118,.5],[.2,.066,.2],[.196,.03,-.5]])S.at(x,.0145,z,()=>S.slab([[-.014,.003],[.012,.003],[.017,0],[.012,-.003],[-.014,-.003]],0,.005,'#d9803a',gloss),t)
 }else if(n===1){
  // 川辺の田と舟
  S.box(-.275,.275,0,.012,-.235,.235,'#7d9a3f',moss,'b')
  S.grid((u,v)=>[-.275+.55*u,.0135,.02+.1*Math.sin(u*4)+(v-.5)*.17],14,3,'#4d9aa8',gloss)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)S.box(-.25+i*.09,-.175+i*.09,.012,.02,-.21+j*.05,-.168+j*.05,['#9db84a','#c7b64c','#6fa040'][(i+j)%3],moss,'b')
  for(let i=0;i<(mobile?26:54);i++)tree(-.26+r()*.52,i%2?-.225+r()*.025:.2+r()*.03,.013,['#3f7f2e','#5a9a3a','#2f6528'][i%3])
  for(const [x,z,t]of [[-.12,.06,.5],[.08,.09,-.2],[.19,-.02,.4]])S.at(x,.016,z,()=>S.grid((u,v)=>[(u-.5)*.09,.004+.02*Math.pow(Math.abs(u-.5)*2,2),(v-.5)*.022*(1-Math.pow(Math.abs(u-.5)*2,2))],6,2,'#7a4f2c',wood),t)
  for(const [x,z]of [[.17,-.15],[.1,-.18],[.22,-.19]])S.at(x,.012,z,()=>{S.box(-.02,.02,0,.022,-.016,.016,'#c79a62',ply,'b');S.quad([[-.026,.02,.022],[.026,.02,.022],[.026,.042,0],[-.026,.042,0]],'#a98a4c',wicker);S.quad([[.026,.02,-.022],[-.026,.02,-.022],[-.026,.042,0],[.026,.042,0]],'#a98a4c',wicker)})
 }else{
  // 織機と薄い綿布
  S.box(-.275,.275,0,.012,-.235,.235,'#d8cbb0',moss,'b')
  for(const x of [-.12,.1])for(const z of [-.12,.12])S.bar(x,.085,z,.012,.15,.012,'#8a5a34',wood,'b')
  for(const z of [-.12,.12])S.bar(-.01,.155,z,.24,.012,.012,'#8a5a34',wood);for(const x of [-.12,.1])S.bar(x,.06,0,.012,.012,.24,'#8a5a34',wood)
  S.grid((u,v)=>[-.12+.22*u,.066-.006*Math.sin(u*pi),-.1+.2*v],6,4,'#f3efe6',cloth);S.bar(-.02,.1,0,.01,.05,.21,'#9b6b3e',wood)
  for(let i=0;i<9;i++)S.tube([[-.02,.12,-.09+i*.0225],[.1,.064,-.09+i*.0225]],.0012,3,'#efe6d3',cloth)
  S.grid((u,v)=>[.14+.11*u,.016+.05*Math.sin(u*pi)*(.6+.4*Math.sin(v*7)),-.18+.36*v],8,10,'#f1ece0',cloth)
  for(let i=0;i<5;i++)S.lathe(-.22+i*.03,.18,[[.011,.012],[.011,.04],[0,.042]],7,'#efe9dc',cloth)
 }
}
// 水平の透明箱に入る三場面
function diorama(S,n,mobile){
 const {moss}=K,r=(s=>()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296})(91+n)
 const person=(x,z,k,ry=0,s=1,arm=0,w='#eceae6')=>S.at(x,0,z,()=>{S.lathe(0,0,[[.015,0],[.017,.035],[.012,.06],[.014,.07],[.006,.078],[0,.079]],6,k,gloss);S.ball(0,.088,0,.0085,.011,.0095,w,gloss,6,5);for(const g of [-1,1])S.tube([[g*.013,.069,0],[g*.022,arm?.085:.05,.006],[g*.017,arm?.108:.036,.013]],.0036,4,k,gloss)},ry,0,0,s)
 const tree=(x,z,h,k)=>{S.tube([[x,0,z],[x+.004,h*.6,z]],.004,5,'#6b4a2c',wood);for(let i=0;i<7;i++)S.ball(x+(r()-.5)*.05,h*(.6+.4*r()),z+(r()-.5)*.05,.026,.018,.024,k,moss,5,4)}
 if(n===0){
  // 1952年の記念塔と2024年の街頭
  S.box(-.57,.57,-.006,0,-.33,.33,'#77766f',moss,'b')
  for(const [x,h]of [[-.47,.12],[-.44,.16],[-.395,.2],[-.35,.16],[-.32,.12]]){S.bar(x-.011,h/2,-.17,.004,h,.008,'#f4f2ee',gloss,'b');S.bar(x+.011,h/2,-.17,.004,h,.008,'#f4f2ee',gloss,'b');S.bar(x,h-.003,-.165,.026,.006,.02,'#f4f2ee',gloss)}
  S.at(-.395,.1,-.185,()=>S.lathe(0,0,[[0,0],[.052,0],[.052,.004],[0,.005]],18,'#c2222d',gloss),0,pi/2)
  S.box(-.52,-.27,0,.012,-.21,-.12,'#e9e6df',gloss,'b')
  S.lathe(.38,-.14,[[.075,0],[.055,.03],[.03,.1],[.016,.19],[.006,.29],[0,.3]],5,'#eceae4',gloss);S.box(.27,.49,0,.075,-.09,-.05,'#e6e3dd',gloss,'b')
  for(const [x,z,k]of [[-.53,.0,'#6f9a33'],[-.53,-.12,'#4c7f2e'],[.12,-.2,'#3f7a35'],[-.05,-.21,'#5e9a42']])tree(x,z,.17,k)
  S.box(-.05,.07,.012,.05,.0,.065,'#7b8c84',gloss);S.box(-.03,.04,.05,.07,.015,.05,'#6c7d76',gloss);S.tube([[.04,.06,.032],[.1,.064,.032]],.004,5,'#5a6a64',gloss)
  S.at(-.4,.002,.13,()=>S.lathe(0,0,[[0,0],[.08,0]],18,'#d9dfe6',gloss));for(let i=0;i<10;i++){const a=i*.628;S.ball(-.4+.052*Math.cos(a),.004,.13+.052*Math.sin(a),.014,.002,.014,i%2?'#3d6cae':'#d5a42c',gloss,5,3)}
  const ks=['#3b5f7d','#c9a238','#a63a32','#5b6b45','#d9d5cd','#2f3944','#b36b34','#7b4a66']
  for(let i=0;i<(mobile?26:54);i++){const x=-.28+r()*.82,z=-.05+r()*.27;if(x>-.1&&x<.12&&z<.09)continue;person(x,z,ks[i%8],r()*6,.95+r()*.15,i%3===0)}
  for(const [x,z]of [[.17,.12],[.3,.05],[.42,.17]])S.at(x,.12,z,()=>{S.box(-.022,.022,-.014,.014,-.001,.001,'#e0b63a',gloss);S.bar(0,-.04,0,.002,.06,.002,'#7a5a38',wood)},.4)
 }else if(n===1){
  // 茅葺きの赤い家、手回し観覧車、虎の面、祭りの人々
  S.box(-.57,.57,-.006,0,-.33,.33,'#8f8a5c',moss,'b')
  S.box(-.555,-.13,0,.016,-.17,.29,'#b04a2b',gloss,'b');S.box(-.51,-.17,.016,.17,-.12,.2,'#9f4428',paint,'b')
  // 縁の白い蔓模様
  for(const [z,n]of [[.245,24],[.275,24]])S.tube([...Array(n+1)].map((_,i)=>[-.545+.405*i/n,.0168,z+.009*Math.sin(i*1.57)]),.0022,3,'#f1ebe0',paint);S.tube([...Array(21)].map((_,i)=>[-.15+.009*Math.sin(i*1.57),.0168,-.16+.43*i/20]),.0022,3,'#f1ebe0',paint)
  for(const x of [-.41,-.26]){S.box(x-.026,x+.026,.03,.13,.2,.2015,'#1d1512',black,'k');for(const g of [-1,1])S.at(x+g*.034,.08,.215,()=>S.box(-.017,.017,-.05,.05,-.002,.002,'#6a4a36',wicker),g*.7)}
  // 茅の束を重ねた屋根と三段の竹
  {const m=mobile?22:64,ks=['#d9c99c','#e8dcb8','#c4b283','#dfd0a6','#b9a878']
   for(const g of [1,-1])for(let i=0;i<m;i++){const w=.45/m,x=-.565+i*w,d=(r()-.5)*.022,o=r()*.006,p=[[x-.002,.128+d*.5-o,.04+g*(.245+d)],[x+w+.002,.128+d*.5-o,.04+g*(.245+d*.4)],[x+w,.305+o,.04],[x,.305+o,.04]];S.quad(g>0?p:p.reverse(),ks[(i*7+(r()*3|0))%5],cloth)}
   for(const x of [-.555,-.125]){const p=[[x,.13,-.19],[x,.13,.27],[x,.3,.04]];S.tri(...(x<-.3?p:p.reverse()),'#a3814f',wicker)}
   for(const g of [1,-1])for(const t of [.16,.5,.84])S.tube([[-.58,.132+.175*t+.012,.04+g*.245*(1-t)],[-.1,.132+.175*t+.012,.04+g*.245*(1-t)]],.0045,5,'#dfc391',wood)}
  // 手回し観覧車。前後二組の十字の羽根、柱、二色の籠
  S.at(.05,.215,.15,()=>{const dia=(x,y,z,a,b,k)=>S.quad([[x-a,y,z],[x,y-b,z],[x+a,y,z],[x,y+b,z]],k,gloss),ks=[['#5b2f86','#e2a422'],['#e0922a','#d8522c'],['#e2a422','#1f4552'],['#8a2440','#d8662c']]
   for(const z of [-.06,.06])for(let i=0;i<4;i++)S.at(0,0,z,()=>{S.box(.008,.196,-.0165,.0165,-.004,.004,'#f3f1ec',gloss);for(const g of [1,-1])S.at(0,0,0,()=>{const e=.0044;dia(.085,0,e,.034,.0145,'#25304f');dia(.085,0,e+.0004,.02,.009,'#c0394a');dia(.085,0,e+.0008,.01,.005,'#e7b32c');for(const x of [.128,.046])S.quad([[x,-.014,e],[x+.012,0,e],[x+.022,0,e],[x+.01,-.014,e]],'#e3b52c',gloss),S.quad([[x+.012,0,e],[x,.014,e],[x+.01,.014,e],[x+.022,0,e]],'#e3b52c',gloss);for(const x of [.158,.167])S.quad([[x,-.0145,e],[x+.004,-.0145,e],[x+.004,.0145,e],[x,.0145,e]],'#b52a6a',gloss)},g>0?0:pi,0,g>0?0:pi);S.at(.2,0,0,()=>S.lathe(0,0,[[.017,-.0045],[.017,.0045],[0,.0045]],12,'#dd8a22',gloss),0,pi/2)},0,0,.72+i*pi/2)
   S.tube([[0,0,-.085],[0,0,.085]],.008,8,'#c9a06a',wood,true)
   for(let i=0;i<4;i++){const a=.72+i*pi/2,x=.2*Math.cos(a),y=.2*Math.sin(a);S.tube([[x,y,-.066],[x,y,.066]],.0045,6,'#d3b07a',wood,true);for(const z of [-.035,.035])S.bar(x,y-.045,z,.008,.09,.004,'#20241f',black);for(let j=0;j<4;j++){for(const z of [-.05,.05])S.bar(x,y-.062-j*.011,z,.085,.006,.004,ks[i][0],gloss);for(const g of [-.0425,.0425])S.bar(x+g,y-.062-j*.011,0,.004,.006,.1,ks[i][1],gloss)}S.bar(x,y-.1,0,.085,.003,.1,'#c79a4a',wood)}
   for(const z of [-.078,.078]){S.box(-.02,.02,-.215,.012,z-.006,z+.006,'#f0ece6',gloss,'b');for(const g of [1,-1])for(let j=0;j<7;j++)S.at(0,-.2+j*.03,z,()=>{const q=.0064;j===2||j===5?dia(0,.006,q,.013,.014,'#25304f'):S.quad([[-.02,0,q],[.02,0,q],[.02,.011,q],[-.02,.011,q]],j%2?'#6a2f86':'#b03a7e',gloss)},g>0?0:pi)}
  })
  // 虎の面と白い飾り馬
  S.at(-.09,.245,-.2,()=>{S.ball(0,0,0,.062,.055,.045,'#e8a024',gloss,12,8);for(const g of [-1,1]){S.at(g*.042,.045,0,()=>S.tri([-.02,0,.01],[.02,0,.01],[g*.008,.035,0],'#d58c22',gloss));S.ball(g*.024,.01,.038,.012,.009,.008,'#f6f3ea',gloss,6,4);S.ball(g*.024,.01,.045,.005,.006,.004,'#141414',gloss,5,4);for(let j=0;j<3;j++)S.tube([[g*.032,.034-j*.02,.036],[g*.058,.038-j*.022,.018]],.0032,4,'#2a1b12',black)}S.ball(0,-.02,.042,.018,.012,.01,'#7a2a1f',gloss,6,4);S.bar(0,-.14,0,.01,.18,.01,'#7a5a38',wood,'b')})
  S.at(.01,.16,-.2,()=>{S.ball(0,0,0,.075,.045,.04,'#f0ece4',gloss,10,7);S.at(.07,.045,0,()=>S.ball(0,0,0,.035,.024,.02,'#f0ece4',gloss,8,6),0,0,-.5);for(let i=0;i<8;i++)S.ball(-.055+i*.0155,.005+.02*Math.sin(i*2),.036,.006,.006,.004,['#c93b47','#e4b02f','#3b7ab0','#3f8a4c'][i%4],gloss,5,3);for(const [x,z]of [[-.045,.02],[-.045,-.02],[.045,.02],[.045,-.02]])S.bar(x,-.1,z,.012,.12,.012,'#f0ece4',gloss,'tb')})
  // 背の高い木。羽のような葉
  S.tube([[.17,0,-.2],[.175,.14,-.2],[.16,.25,-.2],[.19,.33,-.19]],q=>.009-.004*q,6,'#5a4028',wood);S.tube([[.172,.17,-.2],[.09,.29,-.2]],.004,4,'#5a4028',wood);S.tube([[.17,.2,-.2],[.25,.31,-.2]],.004,4,'#5a4028',wood)
  for(let i=0;i<(mobile?16:46);i++){const a=r()*6.28,d=Math.sqrt(r())*.135;S.at(.17+d*Math.cos(a),.27+.075*r()-d*.18,-.2+d*.62*Math.sin(a),()=>S.ball(0,0,0,.034,.011,.017,['#27502c','#356a35','#1f4326'][i%3],moss,5,3),r()*6,0,-.5+r())}
  S.tube([[-.5,.33,-.27],[-.3,.3,-.27],[-.1,.335,-.27]],.0012,3,'#d8d0bc',cloth);for(let i=0;i<10;i++)S.tri([-.49+i*.04,.318,-.27],[-.465+i*.04,.318,-.27],[-.477+i*.04,.29,-.27],['#c93b47','#3b7ab0','#e4b02f','#3f8a4c'][i%4],cloth)
  // 右奥は彩色しない人物、食卓、建物の場面
  S.quad([[.3,.0012,.1],[.57,.0012,.2],[.57,.0012,-.33],[.24,.0012,-.33]],'#f1f1f0',gloss);S.tube([[.12,.002,.33],[.17,.002,.1],[.24,.002,-.33]],.0035,4,'#cdb98e',wood);S.tube([[.17,.002,.1],[.3,.002,.1],[.57,.002,.2]],.0035,4,'#cdb98e',wood)
  S.box(.34,.56,0,.27,-.32,-.27,'#f4f4f3',gloss,'b');S.box(.36,.5,0,.19,-.27,-.2,'#efefee',gloss,'b');for(let i=0;i<3;i++)S.box(.345,.555,.225+i*.013,.231+i*.013,-.27,-.269,'#1d1d1f',black,'k');S.at(.43,0,-.1995,()=>{S.quad([[-.028,.002,0],[.028,.002,0],[.028,.08,0],[-.028,.08,0]],'#2a2a2c',black);S.tri([-.028,.08,0],[.028,.08,0],[0,.115,0],'#2a2a2c',black)})
  S.box(.4,.55,.07,.077,-.03,.09,'#fbfbfa',gloss);S.box(.402,.548,.04,.07,.088,.09,'#f3f3f2',cloth,'k');S.box(.4,.402,.04,.07,-.03,.09,'#f3f3f2',cloth,'r');for(const x of [.41,.54])for(const z of [-.02,.08])S.bar(x,.035,z,.007,.07,.007,'#5f3d28',wood,'tb');for(let i=0;i<3;i++)S.lathe(.43+i*.045,.03,[[.012,.0772],[.014,.08],[0,.0805]],8,'#ffffff',gloss)
  for(const [x,z,g]of [[.37,.03,1],[.47,.13,-1],[.47,-.07,1]])S.at(x,0,z,()=>{for(const a of [-.016,.016])for(const b of [-.016,.016])S.bar(a,.022,b,.005,.045,.005,'#6d4630',wood,'tb');S.box(-.02,.02,.045,.049,-.02,.02,'#7a5036',wood);S.box(-.02,.02,.049,.1,-.02,-.016,'#7a5036',wood)},g>0?x<.4?pi/2:0:pi)
  for(const [x,z,a]of [[.29,-.12,.6],[.32,-.19,.2],[.35,-.12,-.8],[.4,-.15,1.6],[.45,-.13,-1.6],[.27,-.22,.4]])person(x,z,'#f3f3f2',a,1.5,(a>1)|0,'#f6f6f5');S.at(.47,.0,-.055,()=>person(0,0,'#f3f3f2',0,1.05,0,'#f6f6f5'));S.at(.545,0,.03,()=>person(0,0,'#f3f3f2',-1.5,1.3,0,'#f6f6f5'))
  // 彩色した踊り手と楽隊、遊ぶ子ども
  const ks=['#7b3f8c','#c9393f','#e1b02e','#2f6f73','#eceae6','#c0392f','#3f8d58','#d98a28'];let i=0
  for(const [x,z]of [[-.08,-.06],[-.045,-.1],[-.01,-.08],[-.06,.01],[.03,-.12],[.09,-.11],[.13,-.07],[.19,-.06],[.22,-.12],[.15,-.13],[.05,-.17],[-.12,-.11],[-.1,-.02],[.24,-.03]])person(x,z,ks[i%8],r()*6,1.35+r()*.2,i++%3===0)
  S.box(.13,.23,0,.05,-.04,.02,'#26282c',gloss,'b');S.ball(-.03,.02,-.02,.03,.02,.02,'#e29a2c',gloss,7,5);S.box(-.04,.02,.001,.004,.0,.05,'#c9ad82',cloth,'b')
  for(const [x,z,k,a,h]of [[.235,.2,'#2560b4',1.2,.95],[.33,.17,'#e0a72a',-1.1,.95],[.39,.18,'#e4b82f',-.6,1.35],[.19,.07,'#c23a3a',.6,1.35],[-.095,.11,'#e2a62c',.4,1]])person(x,z,k,a,h,h>1.2)
  for(let j=0;j<2;j++){S.tube([[.24,.006,.16+j*.045],[.4,.006,.145+j*.045]],.0035,5,'#d3b172',wood);S.tube([[.28+j*.05,.004,.13],[.3+j*.05,.004,.25]],.0035,5,'#d3b172',wood)}
 }else{
  // 工場、列車、橋、船と太陽光
  S.box(-.57,.57,-.006,0,-.33,.33,'#6f8f4a',moss,'b');S.quad([[-.57,.001,.33],[.57,.001,.33],[.57,.001,.09],[-.57,.001,.05]],'#3f93b5',gloss);S.quad([[.1,.001,.1],[.24,.001,.1],[.2,.001,-.25],[.1,.001,-.25]],'#3f93b5',gloss)
  for(const [x,z]of [[-.5,-.18],[-.42,-.18],[-.46,-.11]]){S.lathe(x,z,[[.035,0],[.035,.085],[.02,.1],[0,.104]],14,'#3f8f63',gloss);S.lathe(x,z,[[.0355,.05],[.0355,.056]],14,'#e6e2d6',gloss)}
  S.box(-.34,-.04,0,.075,-.21,-.08,'#d9dcdc',gloss,'b');for(let i=0;i<5;i++)S.at(-.31+i*.06,.09,-.145,()=>S.box(-.026,.026,-.002,.002,-.055,.055,'#23407c',gloss),0,.32);for(let i=0;i<6;i++)S.box(-.33+i*.05,-.3+i*.05,.025,.05,-.08,-.079,'#5c86a5',gloss,'k');S.tube([[-.07,.07,-.18],[-.07,.17,-.18]],.01,8,'#b9553c',gloss)
  // 高架と列車
  for(let i=0;i<9;i++)S.bar(-.5+i*.125,.03,.0,.012,.06,.02,'#b9b7b0',gloss,'b');S.box(-.57,.57,.06,.068,-.022,.022,'#c5c3bc',gloss);for(let i=0;i<4;i++){S.box(-.36+i*.095,-.27+i*.095,.07,.104,-.013,.013,i?'#e8e8e6':'#2d7a56',gloss);S.box(-.355+i*.095,-.275+i*.095,.086,.096,.013,.0134,'#26394a',gloss,'k')}
  // 橋の弦材
  for(const z of [.12,.16]){for(let i=0;i<7;i++){const x=.27+i*.045;S.tube([[x,.05,z],[x+.0225,.09,z],[x+.045,.05,z]],.0026,4,'#8f9499',metal)}S.bar(.43,.05,z,.33,.005,.005,'#8f9499',metal)}S.box(.26,.58,.044,.049,.118,.162,'#a4a6a6',gloss);for(const x of [.3,.42,.54])S.bar(x,.022,.14,.014,.044,.04,'#b9b7b0',gloss,'b')
  // 赤い貨物船と帆船
  S.at(-.2,.002,.15,()=>{S.slab([[-.11,.022],[.08,.022],[.12,0],[.08,-.022],[-.11,-.022]],0,.028,'#b52d2a',gloss);S.box(-.1,-.07,.028,.065,-.015,.015,'#eeebe5',gloss,'b');for(let i=0;i<4;i++)S.box(-.055+i*.03,-.03+i*.03,.028,.046,-.014,.014,['#2f69a8','#d8a02c','#c8c6c0','#3c8a57'][i],gloss,'b')})
  S.at(.06,.002,.18,()=>{S.slab([[-.05,.012],[.04,.012],[.06,0],[.04,-.012],[-.05,-.012]],0,.014,'#7a4d2b',wood);S.tube([[0,.012,0],[0,.11,0]],.002,4,'#6b4a2c',wood);S.grid((u,v)=>[(u-.5)*.06,.03+.07*v,.012*Math.sin(u*pi)],5,3,'#e8dcc2',cloth)},.3)
  for(let i=0;i<4;i++)tree(.3+i*.075,-.17+r()*.05,.1,['#3f7a35','#5e9a42'][i%2]);S.box(.3,.46,0,.06,-.12,-.05,'#cfcabd',gloss,'b');S.box(.48,.55,0,.12,-.13,-.06,'#a9c4d2',gloss,'b')
  for(let i=0;i<8;i++)person(-.48+i*.05,.02+(i%2)*.02,['#2f69a8','#d8a02c','#eceae6'][i%3],i,.45)
 }
}
// 前室右。若者の表現を集めた一角。柵越しに見る
function lounge(S,G,mobile){
 const hold=(x,y,z,w,h,d,k)=>S.at(x,y,z,()=>S.grid((u,v)=>{const a=v*2*pi,p=.32,q=n=>Math.sign(n)*Math.pow(Math.abs(n),p);return[(u-.5)*w,h/2+h/2*q(Math.sin(a)),d/2*q(Math.cos(a))*Math.pow(Math.max(0,1-Math.pow(Math.abs(u-.5)*2,14)),.4)]},10,12,k,hide,(u,v)=>[u*w,v*(h+d)*2]))
 const sofa=(x,z,w,k,ry)=>S.at(x,.02,z,()=>{
  for(const a of [-w/2+.08,w/2-.08])for(const b of [-.32,.3])S.tube([[a,.16,b],[a*1.02,0,b*1.08]],.013,6,'#17181a',metal)
  S.box(-w/2,w/2,.15,.25,-.4,.38,k,hide);for(const s of [-1,1]){hold(s*w*.235,.25,.03,w*.47,.17,.66,k);S.at(s*w*.235,.4,-.26,()=>hold(0,0,0,w*.45,.4,.17,k),0,-.18);S.box(s*w/2-.045,s*w/2+.045,.2,.56,-.4,.36,k,hide)}
  S.box(-w/2,w/2,.25,.66,-.43,-.36,k,hide)
 },ry)
 S.at(10.55,.024,-1.75,()=>S.quad([[-1.15,-1.15,0],[1.15,-1.15,0],[1.15,1.15,0],[-1.15,1.15,0]],'#b9ab90',wicker),0,-pi/2)
 sofa(11.4,-2.35,1.85,'#38452f',-pi/2);sofa(10.35,-.72,1.85,'#38452f',pi)
 sofa(10.15,-3.25,.82,'#77787a',0);
 S.lathe(10.45,-1.9,[[.2,.03],[.09,.2],[.08,.3],[.42,.36],[.43,.39],[0,.395]],mobile?18:28,'#8b5a36',wood)
 for(const [a,c,k,t]of [[-.18,.1,'#22262b',.3],[.12,.16,'#b5402f',-.4],[.05,-.14,'#2f5673',.9]])S.at(10.45+a,.416,-1.9+c,()=>S.box(-.13,.13,0,.012,-.09,.09,k,gloss,'b'),t)
 S.lathe(10.4,-1.95,[[.04,.41],[.05,.47],[.03,.56],[.028,.56],[0,.5]],12,'#4d6152',gloss);for(let i=0;i<10;i++){const a=i*.63;S.tube([[10.4,.55,-1.95],[10.4+.06*Math.cos(a),.66,-1.95+.06*Math.sin(a)],[10.4+.1*Math.cos(a),.74,-1.95+.1*Math.sin(a)]],.004,4,'#4a6b35',cloth);S.ball(10.4+.1*Math.cos(a),.75,-1.95+.1*Math.sin(a),.02,.018,.02,i%3?'#5d7f40':'#c58a8f',cloth,5,4)}
 for(const [a,c,h]of [[11.55,-.62,1.5],[11.55,-3.65,1.2]]){S.cyl(a,c,.02,.05,.14,14,'#dcd5c6',paint);S.lathe(a,c,[[.12,.1],[.13,h],[0,h+.002]],mobile?12:18,'#fff0d6',lit);for(let i=0;i<9;i++)S.lathe(a,c,[[.1315,.12+i*(h-.1)/9],[.1315,.128+i*(h-.1)/9]],12,'#d9bf92',paint)}
 // 箱の壁際の低い台
 S.box(9.02,9.42,.02,.62,-1.9,-.6,'#c69a55',ply,'b');S.at(9.22,.63,-1.0,()=>S.box(-.1,.1,0,.05,-.13,.13,'#c5445c',gloss),.3)
}

export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const S=kit(area,W,H),V=kit(area,W,H),G=kit(area,W,H)
 shell(S,V,G,mobile);goods({S,G,mobile})
 const most=renderer?.capabilities?.maxTextureSize||4096
 const atlas=prints(Math.min(mobile?.5:1,most/W)),lace=weaveTexture()
 const head='attribute vec2 trade; varying vec2 trade_;\n'+vert.replace('U=uv;','U=uv;trade_=trade;')
 const common=varying+air+`
 uniform float captureFloor;
 uniform sampler2D c20Print,c20Lace;
 varying vec2 trade_;
 float grainC(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 float hashC(vec2 p){return fract(sin(dot(p,vec2(41.37,289.1)))*4375.85);}
 float noiseC(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hashC(i),hashC(i+vec2(1.,0.)),f.x),mix(hashC(i+vec2(0.,1.)),hashC(i+vec2(1.,1.)),f.x),f.y);}
 vec2 hallC(vec3 p){vec2 q=p.xz-vec2(${O[0]},${O[1]});return vec2(dot(q,vec2(${N1},${-N0})),dot(q,vec2(${N0},${N1})));}
 // 天井の一般照明、アーチの帯灯、壁際の照射。扉の近くだけ外光を足す
 vec3 roomC(vec2 q,float y,vec3 n){
  float bay=abs(fract((q.y+5.95)/1.58+.5)-.5)*1.58,side=abs(q.x-6.2);
  float nave=(1.-smoothstep(2.6,4.2,side))*smoothstep(-24.,-21.,q.y)*(1.-smoothstep(-5.2,-3.6,q.y));
  vec3 e=vec3(1.,.965,.9)*(.70+.15*n.y+.05*abs(n.x));
  e+=vec3(1.,.90,.74)*nave*(.13+.10*exp(-bay*2.4))*(.7+.3*n.y);
  float wall=smoothstep(3.6,5.3,side)*step(q.y,-4.2);
  e+=vec3(1.,.95,.86)*wall*(.15+.10*cos((q.y+5.16)*3.976))*smoothstep(-.2,1.4,y)*(1.-smoothstep(3.,4.3,y));
  e+=vec3(1.,.95,.86)*wall*max(0.,n.y)*.20*step(y,2.);
  e*=1.-.30*smoothstep(3.6,6.3,y);
  float mouth=exp(-1.05*max(0.,-2.1-q.y))*(1.-smoothstep(2.2,3.6,abs(q.x-5.77)))*(1.-smoothstep(1.8,3.6,y));
  e+=mix(vec3(.24,.27,.30),vec3(.03,.035,.05),max(night,after))*mouth;
  return e;
 }
 vec3 yardC(vec3 n){
  float d=max(night,after),s=max(0.,dot(n,sun));
  return mix(vec3(.62,.66,.72)+vec3(.34,.31,.26)*s,vec3(.34,.31,.27),d);
 }`
 const uniforms=()=>({...light.uniforms,c20Print:{value:atlas},c20Lace:{value:lace}})
 const solid=new T.ShaderMaterial({name:'C20 館内',vertexColors:true,side:T.DoubleSide,uniforms:uniforms(),vertexShader:head,fragmentShader:common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,v)<0.)n=-n;
  vec2 q=hallC(P),fu=fwidth(U);
  float s=floor(trade_.x+.5),aux=trade_.y,w;
  vec3 k=col,art=texture2D(c20Print,U).rgb;
  if(s==3.){gl_FragColor=vec4(haze(k*1.12,P),1.);return;}
  if(s==5.){
   vec3 e=col.r+col.g+col.b>2.99?art:k;
   float f=pow(1.-abs(dot(n,v)),4.);
   gl_FragColor=vec4(haze(e*1.03+.10*f,P),1.);return;
  }
  if(s==4.)k*=art;
  if(s==1.||s==12.){
   float g=noiseC(vec2(U.x*3.1,U.y*(s==1.?82.:46.))+floor(q*.63)*7.),h=noiseC(vec2(U.x*14.,U.y*310.));
   w=clamp(1.-fu.y*70.,0.,1.);
   k*=1.+w*((s==1.?.30:.13)*(g-.5)+.10*(h-.5));
  }
  if(s==2.){
   // 幅九十mmの板を奥行き方向へ張り、継ぎ目を一枚ごとにずらす
   vec2 t=vec2(U.x/.092,U.y/.92);t.y+=.37*floor(t.x)+.19*mod(floor(t.x),3.);
   vec2 id=floor(t),f=fract(t);
   float a=min(f.x,1.-f.x)*.092,b=min(f.y,1.-f.y)*.92,px=max(fu.x,fu.y);
   float seam=1.-smoothstep(.0007,.0007+px,min(a,b));
   k*=.965+.07*hashC(id)+.07*(noiseC(vec2(U.x*62.,U.y*2.4)+id*3.)-.5)*clamp(1.-px*30.,0.,1.);
   k*=1.-seam*.15*clamp(1.-px*24.,0.,1.);
  }
  if(s==8.){
   vec2 t=vec2(U.x/1.82+.5*floor(U.y/.155)*.62,U.y/.155);
   float e=min(fract(t.y),1.-fract(t.y))*.155,px=max(fu.y,.0004);
   k*=.94+.12*hashC(floor(t))+.22*(noiseC(vec2(U.x*2.6,U.y*66.))-.5);
   k*=1.-.28*(1.-smoothstep(.002,.002+px*1.4,e))*clamp(1.-px*22.,0.,1.);
  }
  if(s==11.){
   vec2 t=vec2(U.x/.11,U.y/.8);t.y+=.41*floor(t.x);
   k*=.86+.26*hashC(floor(t))+.30*(noiseC(vec2(U.x*74.,U.y*3.2))-.5);
  }
  if(s==9.){
   // 折板の山と谷
   float f=abs(fract(U.x/.30)-.5)*2.,px=clamp(fu.x*7.,.03,.5);
   k*=mix(.40,1.,smoothstep(.36-px,.36+px,f))*(.92+.08*step(.5,fract(U.x/.60)));
  }
  if(s==13.){
   vec2 t=U*vec2(118.,96.);t.x+=.5*mod(floor(t.y),2.);
   float px=max(fwidth(t.x),fwidth(t.y)),e=sin(fract(t.x)*3.14159)*sin(fract(t.y)*3.14159);
   k*=mix(.94,.56+.62*e,clamp(1.2-px,0.,1.));
  }
  if(s==7.){float px=max(fu.x,fu.y);k*=.97+.06*mix(.5,mod(floor(U.x*620.)+floor(U.y*620.),2.),clamp(1.-px*900.,0.,1.));}
  if(s==14.)k*=1.+.10*(noiseC(U*95.)-.5)*clamp(1.-fu.x*60.,0.,1.);
  if(s==15.)k*=.62+.75*noiseC(vec2(P.x-P.y*.77,P.z)*170.);
  if(s==17.)k*=mix(1.,.2,smoothstep(.42,.58,abs(fract(U.x*17.)-.5)*2.));
  bool out_=q.y>-2.05&&q.x>2.6&&q.x<8.97;
  vec3 e=out_?yardC(n):roomC(q,P.y,n);
  if(s!=2.&&s!=9.)e*=mix(.80,1.,smoothstep(0.,.42,P.y+max(0.,n.y)));
  if(s==2.){
   // 展示台、足元、壁際に落ちる弱い影
   float side=abs(q.x-6.2);
   e*=1.-.20*smoothstep(4.6,5.7,side);
  }
  vec3 color=k*e;
  vec3 r=reflect(-v,n);
  float f=pow(1.-max(0.,dot(n,v)),4.);
  if(s==16.||s==5.)color+=e*(.05+.34*f)*smoothstep(-.1,.9,r.y)+vec3(.30)*pow(max(0.,r.y),42.);
  if(s==14.)color+=e*(.03+.12*f)*smoothstep(.0,1.,r.y);
  if(s==6.)color=k*e*(.62+.55*abs(r.y))+vec3(.26)*pow(max(0.,r.y),16.);
  if(s==2.||s==11.){
   // 磨いた床に帯灯が淡く映る
   vec2 hit=q+vec2(dot(r.xz,vec2(${N1},${-N0})),dot(r.xz,vec2(${N0},${N1})))*(4.1/max(.08,r.y));
   float bay=abs(fract((hit.y+5.95)/1.58+.5)-.5)*1.58;
   float line=exp(-bay*bay*9.)*(1.-smoothstep(1.4,3.,abs(hit.x-6.2)))*step(hit.y,-4.)*step(-24.,hit.y);
   color+=vec3(1.,.90,.74)*line*(.03+.34*f)*(s==2.?1.:.5);
  }
  if(s==0.&&!out_)color+=e*.05*f;
  if(s==13.&&aux>.5)color=k*vec3(1.12,.94,.68)*(.72+.4*abs(n.y));
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const veils=new T.ShaderMaterial({name:'C20 布',vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:true,uniforms:uniforms(),vertexShader:head,fragmentShader:common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
  float face=abs(dot(n,v));vec2 q=hallC(P);
  float s=floor(trade_.x+.5);
  vec3 e=roomC(q,min(P.y,3.2),vec3(0.));
  if(s==17.){
   float t=smoothstep(.36,.64,texture2D(c20Lace,U).a);
   vec3 k=mix(vec3(.66,.655,.65),vec3(.91,.905,.895),1.-t);
   gl_FragColor=vec4(haze(k*e*(.94+.10*face),P),mix(.95,.82,face));return;
  }
  gl_FragColor=vec4(haze(vec3(.93,.935,.93)*(e*.72+.26),P),mix(.86,.60,face));
 }`})
 const panes=new T.ShaderMaterial({name:'C20 透明箱',vertexColors:true,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,uniforms:uniforms(),vertexShader:head,fragmentShader:common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,v)<0.)n=-n;
  float f=pow(1.-dot(n,v),4.),a=trade_.y;
  vec3 r=reflect(-v,n);
  float shine=smoothstep(.70,.80,abs(r.y))*.10+.05;
  if(a>2.5){gl_FragColor=vec4(haze(vec3(.90,.95,.94)*(.72+.35*abs(n.y)),P),.44);return;}
  gl_FragColor=vec4(haze(vec3(.90,.95,.95),P),(a>1.5?.14:.035)+shine+.30*f);
 }`})
 const parts=[[S,solid,'C20 館内の立体',0],[V,veils,'C20 館内の布',2],[G,panes,'C20 館内の透明箱',3]].map(([k,m,name,order])=>{
  const o=new T.Mesh(k.build(),m);o.name=name;o.renderOrder=order;o.userData.group=36;o.matrixAutoUpdate=false;meshes.push(o);return o
 })
 let loose=true
 const release=()=>{if(!loose)return;loose=false;atlas.dispose();lace.dispose();atlas.image.width=atlas.image.height=0;solid.removeEventListener('dispose',release)}
 solid.addEventListener('dispose',release)

 // ---- 既設の閉じた扉と暗い背板。会期中と同じ全開にする間だけ退ける
 const held=[],none=new T.Matrix4().makeScale(0,0,0),mm=new T.Matrix4()
 let wait=0,opened=false,near_=true
 function open(scene){
  const root=scene.getObjectByName('庇と入口　C20')
  if(!root)return false
  root.traverse(o=>{
   if(!o.isInstancedMesh)return
   let hit=false
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,mm)
    const a=mm.elements[12],y=mm.elements[13],c=mm.elements[14]
    if(y<.03||y>3||c<-2.35||c>-1.85||!doors.some(([p,q])=>a>p+.076&&a<q-.076))continue
    held.push([o,i,mm.clone()]);o.setMatrixAt(i,none);hit=true
   }
   if(hit)o.instanceMatrix.needsUpdate=true
  })
  return true
 }
 function shut(){
  const seen=new Set()
  for(const [o,i,m]of held.splice(0))if(o.instanceMatrix?.array?.length>i*16){o.setMatrixAt(i,m);seen.add(o)}
  for(const o of seen)o.instanceMatrix.needsUpdate=true
 }
 return{
  floor(x,z,eye){
   const [a,c]=local(x,z)
   if(a<-.05||a>12.2||c>1.05||c<-26)return
   // 屋根の上や他の階の視点には関わらない
   const y=eye-1.67
   if(Number.isFinite(y)&&(y<-1.2||y>1.4))return
   const p=place(a,c)
   if(p==='in')return CH
   if(p!=='door')return p
   const h=c<-1.9?CH:terrainMap?.ground?terrainMap.ground(x,z):0
   return Number.isFinite(h)?h:0
  },
  update(camera){
   if(!opened&&wait--<=0){const scene=parts[0].parent;if(scene)opened=open(scene);wait=30}
   // 開口の正面か館内にいる時だけ描く
   const [a,c]=local(camera.position.x,camera.position.z),y=camera.position.y
   const on=a>-1&&a<13&&c>-27&&c<-1?y<8:c>-2.2&&y<40&&Math.hypot(a-5.8,c)<95
   if(on!==near_){near_=on;for(const o of parts)o.visible=on}
   const detail=c<16;if(on&&parts[2].visible!==detail)parts[2].visible=detail
  },
  dispose(){shut();release()}
 }
}
