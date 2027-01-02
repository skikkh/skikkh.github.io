// 神戸養蜂場カフェの店先と店内の形。convenience-kit.js の store として読む。
// 位置は b44-honey-plan.js、印刷面は b44-honey-print.js。基準の時期は2025年8月中旬（8月14日の写真）。
import {left,right,edge,deep,door,counter,boards,signs,back,cart,high,stand,notice,poles,chains,tables,tableSize,chairs,till,eatIn} from './b44-honey-plan.js?v=240a'
import {print as sheet,cellOf,crop} from './b44-honey-print.js?v=c18e62257e'
const PI=Math.PI,F=.03,frame=0xc9c1b6,oak=0xd0ad80,white=0xf0ece4,black=0x232427,steel=0xc3c6c8,zinc=0xb4b8bb,silver=0xc2c4c6,dark=0x3b3e41
export const lamp=()=>[1.03,.975,.885]
export const print=cell=>sheet(cell)
export function build(api){
 const {quad,tri,box,card,tube,post,ball,shadow,pane,film,within,random,mobile,page}=api,at=cellOf(page),fine=!mobile
 const plate=(l,r,b,h,d,tone,kind=0)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,kind)
 // 左の壁（+a を向く面）と右の壁（-a を向く面）。x は店の奥、または手前へ伸びる。
 const onLeft=(q,draw,a=left)=>within(a,q,PI/2,draw),onRight=(q,draw,a=right)=>within(a,q,-PI/2,draw)
 const pic=(x,y,d,w,h,name,rim=.016,tone=0x1f2022)=>{if(rim)box(x-w/2-rim,x+w/2+rim,y-rim,y+h+rim,d+.004,d+.024,tone,0,'k');card(x,y,d,w,h,at(name))}
 const hexagon=(x,y,d,r,cell,tone=0xffffff,kind=2)=>{const [l,t,q,b]=cell,p=i=>{const a=PI/2+i*PI/3;return [Math.cos(a),Math.sin(a)]};for(let i=0;i<6;i++){const [u,v]=p(i),[m,n]=p(i+1),z=(a,e)=>[(l+q)/2+(q-l)/2*a/.866,(t+b)/2-(b-t)/2*e];tri([x,y,d],[x+r*u,y+r*v,d],[x+r*m,y+r*n,d],tone,kind,[z(0,0),z(u,v),z(m,n)]);quad([x+r*u,y+r*v,d],[x+r*m,y+r*n,d],[x+r*m,y+r*n,d+.02],[x+r*u,y+r*v,d+.02],0xc79c22)}}

 // ---- 店先: 縦材、横桟、硝子、戸 ----
 const xs=Array.from({length:13},(_,i)=>-47.86+1.125*i),T0=.045,H=2.41,T1=3.326
 // 3本目（戸の中央）は戸の上だけ。
 xs.forEach((x,i)=>box(x-(i?.029:0),x+(i===12?.001:.029),i===2?door.head:T0,T1,-.098,.03,frame,1,'bt'))
 for(const [b,h] of [[.058,.146],[2.366,2.454],[3.236,T1]]){
  const parts=b<1?[[-47.86,door.l-.06],[door.r+.06,-34.36]]:[[-47.86,-34.36]];for(const [l,r] of parts)box(l,r,b,h,-.122,.026,frame,1,'lr')
 }
 // 暗い縦材から右は既存の枠を残し、境の線まで明るい枠を重ねる。
 for(const x of [-34.205,-33.116,-32.012])box(x-(x< -34?.016:.032),x+.032,T0,T1,-.1015,.03,frame,1,'bt')
 for(const [b,h] of [[.056,.148],[2.364,2.456],[3.234,T1+.001]])box(-34.219,edge,b,h,-.1255,.026,frame,1,'l')
 // 外した下地の左端と上端を、店の側でふさぐ。
 plate(-48.122,-47.86,-.024,3.349,.002,0x2c2d2f);plate(-47.86,edge,T1,3.349,.004,0x2c2d2f)
 plate(-47.86,door.l-.06,-.024,.06,-.09,0x77756f);plate(door.r+.06,edge,-.024,.06,-.09,0x77756f)
 for(let i=0;i<15;i++){
  const l=Math.max(-47.83,i<12?xs[i]+.029:[-34.33,-33.08,-31.98][i-12]),r=i<12?xs[i+1]-.029:[-33.15,-32.05,edge][i-12]
  if(i===12)continue
  if(i!==1&&i!==2)pane(l,r,.146,2.366,.012);if(i!==1&&i!==2&&i!==7&&i!==8)pane(l,r,2.454,3.236,.012)
 }
 pane(-34.17,-33.148,.146,2.366,.012);pane(-34.17,-33.148,2.454,3.236,.012)
 // 開いたまま両脇に寄せた2枚の戸。上の枠と敷居、縦の取っ手。
 box(door.l-.06,door.r+.06,door.head-.09,door.head,-.13,.09,frame,1,'t');box(door.l-.03,door.r+.03,-.004,.034,-.14,.12,0x96948f,1,'b')
 for(const [a,b] of [[door.l-1.0,door.l+.05],[door.r-.05,door.r+1.0]]){
  for(const [p,q] of [[a,a+.055],[b-.055,b]])box(p,q,.04,2.28,.045,.085,frame,1,'b')
  box(a+.055,b-.055,.04,.15,.045,.085,frame,1,'blr');box(a+.055,b-.055,2.2,2.28,.045,.085,frame,1,'lr');pane(a+.055,b-.055,.15,2.2,.064)
 }
 for(const x of [door.l+.022,door.r-.022])for(const d of [-.02,.13]){tube([x,.93,d],[x,1.36,d],.011,0xdadbd9,1);for(const y of [.96,1.33])tube([x,y,d],[x,y,.065],.008,0xdadbd9,1,4,false)}
 // 庇を受ける黒い細い柱と、左端の角の柱
 for(const x of [-43.36,-41.11])post(x,-.21,.0,3.34,.036,0x1e1f21,1)
 box(-48.12,-47.95,.0,3.35,-.16,.0,0x26272a,1,'k')

 // ---- 硝子の印刷と看板 ----
 const bay=(i,name,b=.15,h=2.362,backing=0xd9d6cf)=>{const l=xs[i]+.031,r=xs[i+1]-.031;quad([l,b,.0165],[r,b,.0165],[r,h,.0165],[l,h,.0165],0xffffff,2,at(name));plate(l,r,b,h,.0225,backing)}
 film(xs[0]+.05,xs[1]-.04,.16,2.34,.018,at('dry'))
 bay(4,'curry');bay(5,'mango');bay(6,'soft')
 film(xs[7]+.05,xs[8]-.04,.16,2.34,.018,at('dry'))
 quad([door.l-.1,2.458,-.03],[door.r+.22,2.458,-.03],[door.r+.22,3.232,-.03],[door.l-.1,3.232,-.03],0xffffff,2,at('sign'));plate(door.l-.1,door.r+.22,2.458,3.232,.02,0xe9c32a)
 const poster=(l,r,b,h,name)=>{quad([l,b,.0165],[r,b,.0165],[r,h,.0165],[l,h,.0165],0xffffff,2,at(name));plate(l,r,b,h,.0225,0xe6e2d8)}
 poster(-44.33,-43.69,1.27,2.19,'honey');poster(-38.54,-38.28,1.45,1.92,'small')
 // 戸の上から下がる赤い帯
 quad([-46.6,2.07,-.02],[-44.92,2.07,-.02],[-44.92,2.32,-.02],[-46.6,2.32,-.02],0xffffff,2,at('red'));plate(-46.6,-44.92,2.07,2.32,-.016,0xc23c47)
 // 7・8枚目と8・9枚目の上は換気の羽板
 for(const i of [7,8]){const l=xs[i]+.03,r=xs[i+1]-.03;plate(l,r,2.454,3.236,.02,0x4a4a49);for(let k=0;k<(fine?12:7);k++){const y=2.47+k*.766/(fine?12:7),s=.766/(fine?12:7);quad([l,y,-.055],[r,y,-.055],[r,y+s*.86,-.005],[l,y+s*.86,-.005],0xb9b2a7,1)}}
 // 氷の旗。裾は風で少し斜め。
 {const g=at('flag'),n=fine?6:3,w=x=>.012*Math.sin(x*9);for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,l=-46.54+.56*u,r=-46.54+.56*v;quad([l,1.58+.1*u,.24+w(u)],[r,1.58+.1*v,.24+w(v)],[r,2.27,.24],[l,2.27,.24],0xffffff,2,crop(g,u,0,v,1))}tube([-46.58,2.275,.24],[-45.94,2.275,.24],.008,0xd8d4c8,0,5)}

 // ---- 床、壁、天井 ----
 if(fine){const g=at('ground'),n=9,m=6,w=(right-left)/n,s=(deep-.03)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad([left+w*i,F,.03+s*j],[left+w*(i+1),F,.03+s*j],[left+w*(i+1),F,.03+s*(j+1)],[left+w*i,F,.03+s*(j+1)],0xffffff,2,(i+j)%2?g:[g[2],g[3],g[0],g[1]])}
 else quad([left,F,.03],[right,F,.03],[right,F,deep],[left,F,deep],0xc8b89c,15)
 // 持ち帰りの口へ向かう茶色の足あと（8月の写真で見えた物だけ）。[a, q, つま先の向き]
 const sole=(x,q,t)=>{const c=Math.cos(t),e=Math.sin(t),at=(u,v)=>[x+u*c+v*e,F+.0045,q-u*e+v*c],oval=(v0,a,b)=>{const n=fine?10:6;for(let i=1;i<n-1;i++){const p=k=>at(a*Math.cos(k/n*2*PI),v0+b*Math.sin(k/n*2*PI));tri(p(0),p(i),p(i+1),0x7a5236,0)}};oval(.05,.043,.075);oval(-.085,.032,.036)}
 for(const [x,q,t] of [[-46.38,3.24,.1],[-46.5,3.3,.1],[-46.34,3.97,.3],[-46.47,4.0,.3],[-46.34,4.64,.3],[-46.47,4.69,.3],[-46.4,5.14,.25],[-46.7,5.75,-.8],[-47.1,6.4,-.4],[-46.97,6.4,-.4],[-46.18,5.73,.6],[-46.2,6.33,.6]])sole(x,q,t)
 // 敷居の外の溝蓋と、右端の四角い桝。隣へ続く舗装には触れない。
 const drain=(l,r,f,k,rows)=>{quad([l,.008,f],[r,.008,f],[r,.008,k],[l,.008,k],0x3b332f,0);for(let i=0;i<=rows;i++){const q=f+(k-f-.012)*i/rows;quad([l,.0125,q],[r,.0125,q],[r,.0125,q+.012],[l,.0125,q+.012],0x75695f,1)}}
 drain(-46.66,-43.56,-.5,-.18,fine?8:4);drain(-43.54,-43.02,-.6,-.17,fine?10:4)
 // 戸の内側の青灰色の敷物
 box(-46.5,-44.6,F,F+.011,.06,1.33,0x7b7484,15,'b')
 const top=4.02
 onLeft(0,()=>{plate(.03,deep,F,top,.0,white,12);box(2.8,3.0,F,top,-.07,0,white,0,'kbt');box(5.62,5.95,F,top,-.09,0,white,0,'kbt');box(.03,6.9,F,.1,-.012,0,0x4a4845,0,'kb')})
 onRight(0,()=>{
  const g=at('brick'),w=1.68,h=.936;for(let x=0;x<deep;x+=w)for(let y=F;y<top;y+=h){const u=Math.min(1,(deep-x)/w),v=Math.min(1,(top-y)/h);quad([-x-w*u,y,0],[-x,y,0],[-x,y+h*v,0],[-x-w*u,y+h*v,0],0xffffff,2,crop(g,1-u,1-v,1,1))}
  box(-deep,-.03,F,.13,-.014,0,black,0,'kblr')
 })
 // 奥の低い白壁と、その上に見える暗い外壁
 box(counter.r,right,F,back.h,back.q,back.q+.1,white,0,'br');box(counter.r,right,F,.1,back.q-.012,back.q,black,0,'kbr')
 plate(left,right,F,top,deep,0x2c2e31);for(let i=0;i<5;i++)box(-38+i*1.6,-37.94+i*1.6,back.h,top,deep-.08,deep-.01,0x3c3f43,1,'kbt')
 plate(-37.2,-36.2,2.5,3.3,deep-.02,0x46525c,1)
 // 天井の下面、梁、窓ぎわの内側の上端
 quad([left,top,.03],[right,top,.03],[right,top,deep],[left,top,deep],0x3a3d40,17)
 for(const q of [2.3,5.75,8.9])box(left,right,3.74,top-.01,q-.09,q+.09,0x33363a,1,'lrt')
 for(let i=0;i<6;i++)box(-46.6+i*2.75,-46.48+i*2.75,3.86,top-.01,.05,deep-.02,0x383b3f,1,'fkt')
 plate(left,edge,T1,top,.05,0x35373a)

 // ---- 注文の台と幕板 ----
 const {base,plane,k:rear,top:up}=counter,[gl,gr]=counter.gap,[f0,f1]=counter.fascia
 for(const [l,r] of [[left+.002,gl],[gr,counter.r]]){
  box(l,r,up-.05,up,counter.f,rear,0x2b2d30,0,'b');box(l,r-(r===counter.r?0:.02),.13,up-.05,base,rear-.05,0xf1ede5,0,'bt');box(l,r,F,.13,base-.008,base+.05,0x3a3937,0,'kb')
  quad([l,up-.053,counter.f+.03],[r,up-.053,counter.f+.03],[r,up-.053,base-.01],[l,up-.053,base-.01],0xffdca0,4)
  // 天板の裏の灯が、前板の上の方を照らす
  for(let i=0;i<3;i++)plate(l+.002,r-.022,up-.05-.07*(i+1),up-.05-.07*i,base-.002,[0xfff0cc,0xf9ecd4,0xf4ecdd][i],i?0:4)
 }
 // 台と台の間は従業員だけ。奥のステンレスの棚と、小さな黄色い札。
 box(gl-.35,gr+.25,F,.9,rear+.25,rear+.8,steel,1,'kb');tube([gl,.86,base-.02],[gr,.86,base-.02],.006,0x55585b,1,4,false);plate(gl+.2,gr-.08,.8,.88,base-.03,0xe9c02a)
 // 木の幕板と下端のステンレス、上に続く軽量鉄骨
 box(left+.002,counter.r,f0+.03,f1,plane,plane+.09,oak,23,'kb');box(left+.002,counter.r,f0-.02,f0+.03,plane-.006,plane+.12,0xd4d6d6,1,'kt')
 plate(left,counter.r,f1,top,plane+.32,0x1b1c1f);for(let a=left+.2,i=0;a<counter.r;a+=.455,i++){if(!fine&&i%2)continue;box(a-.022,a+.022,f1,top,plane+.01,plane+.075,zinc,21,'bt')}
 // 品書き10枚と赤い吹き出し
 for(let i=0;i<10;i++){const x=boards.l+boards.step*i+boards.w/2;box(x-boards.w/2,x+boards.w/2,boards.b,boards.h,plane-.026,plane,0x1c1c1e,0,'k');card(x,boards.b+.028,plane-.031,boards.w-.056,boards.h-boards.b-.056,at('board'+(i+1)))}
 const bubble=(x,y,w,h,name)=>film(x-w/2,x+w/2,y,y+h,plane-.037,at(name))
 bubble(boards.l+boards.step*5+.66,2.62,.31,.155,'popular');bubble(boards.l+boards.step*9+.7,2.615,.27,.14,'best')
 for(const [n,[l,r]] of [['toSign',signs.take],['eatSign',signs.eat]]){quad([l,signs.b,plane-.05],[r,signs.b,plane-.05],[r,signs.h,plane-.05],[l,signs.h,plane-.05],0xffffff,2,at(n));plate(l,r,signs.b,signs.h,plane-.046,0xe5b823);for(const x of [l+.08,r-.08])tube([x,signs.h,plane-.048],[x,signs.h+.05,plane-.02],.004,0x9a9da0,1,4,false)}
 // 台の前板の掲示
 const stick=(l,r,b,h,name)=>quad([l,b,base-.006],[r,b,base-.006],[r,h,base-.006],[l,h,base-.006],0xffffff,2,at(name))
 stick(-47.6,-47.0,.16,.9,'fbeers');stick(-46.9,-46.38,.2,.9,'fdry');stick(-42.95,-42.35,.15,.89,'fpizza');stick(-42.22,-41.6,.15,.9,'fchick');stick(-40.8,-40.2,.15,.89,'fpizza')
 // 右端のステンレスの柱と白い壁
 box(-39.1,counter.r-.024,F,f0-.024,rear-.35,rear+.02,steel,1,'b');box(counter.r-.02,counter.r+.06,F,2.92,plane+.02,back.q,white,0,'kb')
 plate(counter.r,counter.r+.055,F,f1,plane+.012,white)
 // 台の上: 決済の札、客側の表示器、読取機、レジ、注文の品書き
 const register=x=>{
  card(x-.44,up+.0,counter.f+.2,.13,.2,at('pay'),2,.05);box(x-.24,x-.06,up,up+.035,counter.f+.3,counter.f+.4,0xe9e8e4,0,'b');box(x-.17,x-.13,up+.035,up+.09,counter.f+.34,counter.f+.36,0xe9e8e4,0,'bt');box(x-.26,x-.04,up+.09,up+.2,counter.f+.33,counter.f+.36,0x17181b,0);plate(x-.235,x-.09,up+.15,up+.175,counter.f+.324,0x57d4d6,4)
  within(x+.09,counter.f+.3,.25,()=>{box(-.05,.05,up,up+.045,-.1,.1,0x1b1c1f,0,'b');quad([-.045,up+.05,-.09],[.045,up+.05,-.09],[.045,up+.075,.03],[-.045,up+.075,.03],0x3c4046,8)})
  box(x-.32,x+.06,up,up+.24,rear-.3,rear-.02,0x2a2c30,0,'b');quad([x-.02,up+.12,rear-.34],[x+.28,up+.12,rear-.34],[x+.28,up+.33,rear-.24],[x-.02,up+.33,rear-.24],0x202328,8)
 }
 register(-47.05);register(eatIn-.1)
 quad([-46.5,up+.004,counter.f+.05],[-46.27,up+.004,counter.f+.05],[-46.27,up+.004,counter.f+.37],[-46.5,up+.004,counter.f+.37],0xffffff,2,at('takeout'))
 quad([eatIn+.2,up+.004,counter.f+.05],[eatIn+.43,up+.004,counter.f+.05],[eatIn+.43,up+.004,counter.f+.37],[eatIn+.2,up+.004,counter.f+.37],0xffffff,2,at('menu'))
 within(-41.75,counter.f+.22,0,()=>{box(-.2,.2,up,up+.02,-.03,.05,0xb98a58,6,'b');box(-.01,.01,up+.02,up+.26,.03,.045,0xb98a58,6,'b');card(-.095,up+.02,0,.17,.238,at('ale'),2,.03);card(.095,up+.02,0,.17,.238,at('honey'),2,.03)})
 // 透明な仕切り、持ち帰りの匙や紙、受け取り側の盆とグラス
 for(const [l,r] of [[-43.2,-42.35],[-45.6,-44.75]]){pane(l,r,up,up+.42,counter.f+.42);for(const x of [l,r])box(x-.006,x+.006,up,up+.42,counter.f+.4,counter.f+.52,0xdfe5e6,1,'b')}
 plate(-42.55,-42.42,up,up+.1,counter.f+.12,0x2a69ad)
 for(let i=0;i<(fine?5:3);i++){const x=-45.35+i*.16;post(x,counter.f+.24,up,up+.11,.045,[0xf4f2ec,0xd8d2c6,0x2d2d2f][i%3],8,.052);if(fine)for(let k=0;k<6;k++){const a=k*1.05;tube([x+.02*Math.cos(a),up+.1,counter.f+.24+.02*Math.sin(a)],[x+.045*Math.cos(a),up+.24,counter.f+.24+.045*Math.sin(a)],.004,0xf3ead8,8,3,false)}}
 box(-44.5,-44.1,up,up+.09,counter.f+.16,counter.f+.44,0xefe9dc,0,'b')
 const tray=(x,d,n,m)=>{box(x-.21,x+.21,up,up+.018,d-.15,d+.15,0x8cc0ae,8,'b');for(let i=0;i<n;i++)for(let j=0;j<m;j++)tube([x-.17+i*.34/(n-1),up+.02,d-.1+j*.2/(m-1)],[x-.17+i*.34/(n-1),up+.115,d-.1+j*.2/(m-1)],.027,0xe2ecec,16,fine?6:4,false,.033)}
 tray(-39.5,counter.f+.3,fine?5:3,fine?3:2);box(-40.15,-39.82,up,up+.24,counter.f+.2,counter.f+.42,0xdfe9e8,16,'b')

 // ---- 厨房（客から見える範囲） ----
 const kq=10.15
 plate(left,counter.r,F,2.62,kq,0xe9e8e2,12);quad([left,2.62,plane+.1],[counter.r,2.62,plane+.1],[counter.r,2.62,kq],[left,2.62,kq],0xe4e6e4,12);quad([left,F+.002,rear],[counter.r,F+.002,rear],[counter.r,F+.002,kq],[left,F+.002,kq],0x8f9390)
 for(const x of [-46.6,-43.9,-41.2])box(x-.62,x+.62,2.565,2.6,8.2,8.28,0xf6fbff,4,'t')
 // 左から: 白い物入れ、紙箱の棚、蜜の器の大きな掲示、流しの列、排気の覆い、赤い飲料機、製氷機、奥の棚
 box(-47.85,-46.95,F,2.08,9.55,kq,0xf1f2ef,0,'kb');box(-47.405,-47.395,.1,2.05,9.54,9.55,0x9a9c9b,0,'k');for(const x of [-47.6,-47.16])box(x-.05,x+.05,1.72,1.9,9.535,9.55,0x1d1f22,0,'k')
 for(let i=0;i<5;i++)box(-46.88,-46.42,.55+.22*i,.75+.22*i,9.3,9.75,[0xb08a5c,0xa27c50][i%2],0,'kb')
 quad([-46.35,1.12,9.9],[-44.85,1.12,9.9],[-44.85,2.05,9.9],[-46.35,2.05,9.9],0xffffff,2,at('petal'))
 const bench=(l,r,f,k,name='pots')=>{box(l,r,.82,.87,f,k,steel,1,'kb');box(l+.02,r-.02,.12,.82,f+.03,k,0xaeb3b6,1,'kbt');quad([l+.04,.2,f+.028],[r-.04,.2,f+.028],[r-.04,.78,f+.028],[l+.04,.78,f+.028],0xffffff,2,at('gauge'));for(const y of [1.32,1.68])box(l,r,y,y+.02,k-.32,k,steel,1,'k');quad([l+.03,.875,f+.12],[r-.03,.875,f+.12],[r-.03,1.2,f+.12],[l+.03,1.2,f+.12],0xffffff,2,at(name));quad([l+.03,1.34,k-.3],[r-.03,1.34,k-.3],[r-.03,1.62,k-.3],[l+.03,1.62,k-.3],0xffffff,2,at(name))}
 bench(-46.3,-44.8,9.1,9.85);bench(-44.6,-42.1,9.35,kq);bench(-40.0,-38.8,9.35,kq)
 const hood=(l,r,f,k)=>{box(l,r,2.12,2.24,f,k,0xc9cdcf,1,'kbt');quad([l,2.24,f],[r,2.24,f],[r-.1,2.6,f+.3],[l+.1,2.6,f+.3],0xc4c8ca,1);quad([l,2.24,k],[l,2.24,f],[l+.1,2.6,f+.3],[l+.1,2.6,k],0xb2b7ba,1);quad([r,2.24,f],[r,2.24,k],[r-.1,2.6,k],[r-.1,2.6,f+.3],0xb2b7ba,1);quad([l+.04,2.125,f+.04],[r-.04,2.125,f+.04],[r-.04,2.16,k],[l+.04,2.16,k],0x3a3c3e)}
 hood(-44.6,-42.2,8.8,kq);hood(-40.0,-38.85,8.8,kq)
 // 作業台とビールの抽出機（台のすぐ奥）
 box(-43.2,-41.95,.82,.86,8.0,8.55,steel,1,'b');for(const x of [-43.17,-41.98])for(const d of [8.03,8.52])box(x-.018,x+.018,F,.82,d-.018,d+.018,steel,1,'bt')
 box(-43.15,-42.7,.86,1.42,8.05,8.5,0xb4b9bc,1,'b');for(const x of [-43.03,-42.82]){box(x-.03,x+.03,1.18,1.27,8.0,8.05,0x232528,0,'k');box(x-.035,x+.035,1.08,1.16,8.04,8.05,x< -43?0xb23a33:0xe7e2d8,0,'k')}
 for(let i=0;i<(fine?7:4);i++)post(-42.55+i*.09,8.2+.12*(i%2),.86,.86+.1+.06*random(),.032,[0xe9e6de,0xd84a33,0xe6bb3c,0xdfe7e8][i%4],8)
 box(-41.35,-40.92,.9,1.6,8.75,9.3,0xc2232b,0,'b');box(-41.31,-41.13,1.1,1.55,8.74,8.75,0x16171a,0,'k');for(let j=0;j<4;j++)for(let i=0;i<2;i++)plate(-41.3+i*.085,-41.235+i*.085,1.15+j*.1,1.215+j*.1,8.738,[0xe8ecec,0x57b6a5,0xc9423a][(i+j)%3]);box(-40.914,-40.6,1.0,1.62,8.8,9.3,0x1b1c1f,0,'b');box(-41.4,-40.55,F,.9,8.8,9.4,0xaab0b3,1,'b')
 box(-40.45,-39.7,F,1.05,8.7,9.4,0xc6cbce,1,'b');box(-40.45,-39.7,1.07,2.02,8.75,9.4,0xbdc3c6,1,'b');for(let i=0;i<6;i++)box(-40.15+i*.05,-40.13+i*.05,1.66,1.96,8.74,8.75,0x4b4f52,0,'k')
 if(fine){for(let i=0;i<9;i++)box(-44.4+i*.24,-44.2+i*.24,1.7,1.84+.12*random(),9.85,10.1,[0xe9e2d4,0xf2f0ea,0xd6b98e,0xc9ced1][i%4],0,'kb');for(let i=0;i<5;i++)box(-39.05,-38.84,1.0+.22*i,1.17+.22*i,8.1+.05*(i%2),8.6,[0xe0cfa8,0xeeece6][i%2],0,'b')}
 // 幕板の左端に下がるマンゴーの飾り
 {const [x,d]=[-47.72,plane-.17];tube([x,2.2,d+.1],[x,1.95,d],.007,0x4c6a35,0,4,false);const m=[[-.09,1.93],[.07,1.9],[-.02,1.8],[.09,1.76],[-.1,1.72],[.02,1.64],[.1,1.56],[-.08,1.54],[.03,1.44],[.1,1.42]];m.forEach(([u,y],i)=>{ball(x+u,y,d+(i%2?.045:-.045),.054,[0xf0ae1e,0xf3b92c,0xe99f1a][i%3],8,.088,fine?9:5)});for(const [u,y] of [[.1,1.98],[-.06,1.84],[.12,1.66]])quad([x+u,y,d-.06],[x+u+.05,y+.03,d-.08],[x+u+.13,y,d-.06],[x+u+.05,y-.03,d-.07],0x3f7a35)}

 // ---- 持ち帰りの列 ----
 const brown=0x2b1f1a
 for(const [x,d] of poles){post(x,d,F,F+.05,.165,brown,8,.15,fine?14:8);tube([x,F+.05,d],[x,F+.12,d],.15,brown,8,fine?14:8,true,.05);post(x,d,F+.1,F+.86,.028,brown,8);ball(x,F+.905,d,.04,brown,8,.046,fine?8:5);shadow(x,d,.3,.3)}
 for(const [i,j] of chains){const [a,b]=poles[i],[c,e]=poles[j],n=fine?10:5,p=t=>[a+(c-a)*t,F+.8-.9*t*(1-t),b+(e-b)*t];for(let k=0;k<n;k++)tube(p(k/n),p((k+1)/n),.008,0xeeece6,0,4,false)}

 // ---- 左の壁ぎわ ----
 onLeft(0,()=>{
  // 額の絵3枚と黒い縦長の掲示
  pic(2.3,1.64,-.02,.52,.72,'picDog',.012);pic(4.55,1.46,-.02,.6,.82,'picCurry',.012);pic(5.33,1.38,-.02,.55,.81,'picDrink',.012);pic(3.68,1.07,-.02,.5,1.0,'wallDry',.012)
  box(6.18,6.3,1.12,1.42,-.03,0,0xe9e8e4,0,'k');ball(6.24,1.2,-.034,.036,0xd6202a,4,.036,8)
 })
 // 黒い縁の立て枠、案内を重ねた立て看板、分別の箱、ステンレスの台、六角形の付いた立て看板
 const aboard=(q,name,w,h,topper)=>onLeft(q,()=>{for(const s of [0,1]){const z=t=>s?-.62+.34*t:-.62+.0*t;}
  const lean=.2;for(const [d0,d1] of [[-.56,-.56+lean],[-.12,-.12-lean]]){for(const x of [-w/2,w/2])quad([x-.02,F,d0],[x+.02,F,d0],[x+.02,h,d1],[x-.02,h,d1],0x201d1c);quad([-w/2,h-.04,d1],[w/2,h-.04,d1],[w/2,h,d1],[-w/2,h,d1],0x201d1c);quad([-w/2,.2,d0+(d1-d0)*.17],[w/2,.2,d0+(d1-d0)*.17],[w/2,.24,d0+(d1-d0)*.2],[-w/2,.24,d0+(d1-d0)*.2],0x201d1c)}
  quad([-w/2+.02,.24,-.565+lean*.2],[w/2-.02,.24,-.565+lean*.2],[w/2-.02,h-.03,-.566+lean*.97],[-w/2+.02,h-.03,-.566+lean*.97],0xffffff,2,at(name));quad([-w/2+.02,.24,-.558+lean*.2],[w/2-.02,.24,-.558+lean*.2],[w/2-.02,h-.03,-.559+lean*.97],[-w/2+.02,h-.03,-.559+lean*.97],0x2a2623)
  if(topper)hexagon(0,h+.03,-.385,.1,at('cafe'),0xffffff,2);shadow(0,-.34,w*.62,.34)})
 aboard(2.52,'easel',.52,1.08);aboard(4.98,'aboard',.5,1.1,true)
 onLeft(1.55,()=>{box(-.3,.3,F,1.36,-.62,-.1,0x1d1e20,0,'b');quad([-.25,.46,-.623],[.25,.46,-.623],[.25,1.3,-.623],[-.25,1.3,-.623],0xb9b6ae,8);shadow(0,-.36,.42,.36)})
 for(const [q,w,h,tone,lid] of [[3.12,.38,.66,0xd9d6d0,0x8fb0cf],[3.52,.32,.6,0x9ba0a4,0x7d8286]])onLeft(q,()=>{box(-w/2,w/2,F,h,-.5,-.08,tone,0,'b');quad([-w/2,h,-.5],[w/2,h,-.5],[w/2,h+.09,-.29],[-w/2,h+.09,-.29],lid,8);quad([-w/2,h+.09,-.29],[w/2,h+.09,-.29],[w/2,h,-.08],[-w/2,h,-.08],lid,8);shadow(0,-.29,w*.7,.32)})
 onLeft(4.08,()=>{for(const x of [-.2,.2]){box(x-.185,x+.185,.08,.62,-.52,-.08,0xefebe2,0,'b');box(x-.08,x+.08,.44,.46,-.523,-.52,0xbab5aa,0,'k')}box(-.62,.46,.83,.862,-.6,-.04,steel,1);for(const x of [-.6,.44])for(const d of [-.58,-.06])box(x-.015,x+.015,F,.83,d-.015,d+.015,steel,1,'bt');shadow(-.05,-.32,.66,.4)})

 // ---- ビールの売店 ----
 {const {l,r,k,f,top:h}=stand,ply=0xcfa574
  box(l,l+.05,F,2.24,.06,f,ply,23,'bt');quad([l-.004,.55,.98],[l-.004,.55,.72],[l-.004,1.9,.72],[l-.004,1.9,.98],0xffffff,2,at('asahi'))
  box(l,l+.05,F,2.24,k-.28,k-.04,ply,23,'kbt');box(l,r,F,2.24,k-.04,k,ply,23,'bt');box(r-.05,r,F,2.24,.5,k-.04,ply,23,'kb');box(l,l+.06,2.24,2.3,.06,k,ply,23)
  box(l,l+.62,h-.04,h,f,k-.28,0xc22f34,0,'b')
  onRight(0,()=>{
   quad([-(k-.28),F+.01,-.003],[-f,F+.01,-.003],[-f,h-.04,-.003],[-(k-.28),h-.04,-.003],0xffffff,2,at('front'));box(-(k-.28),-f,F,h-.04,.001,.02,0x35261f,0,'lrtb')
   quad([-4.0,2.14,-.045],[-.92,2.23,-.045],[-.92,2.8,-.045],[-4.0,2.64,-.045],0xffffff,2,at('blue'));quad([-4.0,2.14,-.04],[-.92,2.23,-.04],[-.92,2.8,-.04],[-4.0,2.64,-.04],0x2a7694)
   quad([-3.07,1.9,-.02],[-1.17,1.9,-.02],[-1.17,2.2,-.02],[-3.07,2.2,-.02],0xffffff,2,at('strip'));quad([-3.07,1.9,-.016],[-1.17,1.9,-.016],[-1.17,2.2,-.016],[-3.07,2.2,-.016],0xe9dcc6)
   tube([-k,2.24,-.016],[-.1,2.24,-.016],.014,0xb98a58,6,5)
  },l)
  // 奥の札、抽出機、赤い枠の保温棚、作業灯
  card(l+.62,1.62,k-.05,.5,.23,at('rokko'));card(l+.28,1.32,k-.29,.26,.45,at('kire'))
  box(l+.75,l+1.25,.9,1.5,k-.5,k-.08,0xb9bec1,1,'b');box(l+.7,l+2.2,.84,.9,k-.65,k-.05,steel,1,'b');for(const x of [.86,1.0,1.14])box(l+x-.02,l+x+.02,1.22,1.34,k-.56,k-.5,0x232528,0,'k')
  for(const y of [.86,1.1,1.36])box(l+.1,l+.56,y,y+.016,1.5,2.35,0xb5babd,1);for(const [x,q] of [[.1,1.5],[.56,1.5],[.1,2.35],[.56,2.35]])box(l+x-.012,l+x+.012,h,1.42,q-.012,q+.012,0xc12a2f,0,'b');box(l+.08,l+.58,1.4,1.46,1.48,2.37,0xc12a2f,0);onRight(0,()=>pane(-2.35,-1.5,.88,1.4,0),l+.094)
  for(let i=0;i<(fine?8:4);i++)box(l+.16+.02*(i%2),l+.3,1.116,1.2,1.55+i*(fine?.095:.19),1.62+i*(fine?.095:.19),[0xd8a24a,0xe9e2d2][i%2],8,'b')
  for(let i=0;i<4;i++)post(l+.2,2.55+i*.12,h,h+.12,.042,0xf2efe8,8,.05)
  tube([l+.3,2.2,1.3],[l+.3,1.98,1.3],.004,0x202020,0,4,false);ball(l+.3,1.93,1.3,.045,0xffd9a0,4,.055,fine?9:6)
  const [a,b,c,e]=stand.cooler
  box(a,b,.12,.93,c,e,0xd6d4cd,0,'b');box(a-.003,a,.55,.63,c+.17,c+.33,0x1c1d1f,0,'r');box(a-.003,a,.2,.32,c+.1,c+.4,0xb9b7b0,0,'r');for(const x of [a+.04,b-.04])for(const q of [c+.05,e-.05])ball(x,.075,q,.036,0x2a2b2d,0,.04,6);box(a+.03,b-.03,.93,.97,c+.04,e-.04,0x33363a,0,'b')
  const hose=(pts,r1)=>{for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r1,0xe9e7e1,8,fine?10:6,i===pts.length-1)};hose([[a+.16,.97,c+.14],[a+.14,1.14,c+.12],[a-.0,1.26,c+.12],[a-.14,1.36,c+.12]],.066);hose([[a+.17,.97,c+.36],[a+.17,1.2,c+.37],[a+.2,1.34,c+.28],[a+.24,1.28,c+.1],[a+.24,.7,c-.06],[a+.24,.3,c-.1]],.072);tube([a+.24,.3,c-.1],[a+.24,.16,c-.1],.08,0x26272a,8,fine?10:6)
  shadow((a+b)/2,(c+e)/2,.3,.4)
 }

 // ---- 盆と箸の作業台、席の案内 ----
 {const {l,r,f,k,top:h}=cart;box(l,r,h-.03,h,f,k,steel,1,'b');box(l+.02,r-.02,.24,.262,f+.03,k-.03,0xaab0b3,1);for(const x of [l+.02,r-.02])for(const q of [f+.02,k-.02])box(x-.018,x+.018,F,h-.03,q-.018,q+.018,steel,1,'bt')
  box(l+.03,r-.04,h,h+.012,f+.06,f+.44,0xf2f1ec,0,'b');for(let i=0;i<3;i++)onRight(0,()=>quad([-(f+.18+i*.12),h+.012,.05],[-(f+.08+i*.12),h+.012,.05],[-(f+.08+i*.12),h+.095,.05],[-(f+.18+i*.12),h+.095,.05],0xffffff,2,crop(at('cutlery'),i/3,0,(i+1)/3,1)),l);box(l+.05,r-.06,h+.0,h+.09,f+.08,f+.42,0x565b62,0,'bl')
  box(l+.04,r-.04,h,h+.13,f+.5,f+.78,0x202123,0,'bt');for(let i=0;i<(fine?6:3);i++)box(l+.07,r-.07,h+.05,h+.17+.03*(i%2),f+.53+i*.04,f+.545+i*.04,[0xe8eaea,0xcfd9e2][i%2],16,'b')
  for(let i=0;i<(fine?4:2);i++)for(let j=0;j<(fine?3:2);j++)tube([l+.09+i*.1,h,f+.86+j*.11],[l+.09+i*.1,h+.1,f+.86+j*.11],.028,0xe2ecec,16,fine?6:4,false,.034)
  box(l+.06,r-.08,.262,.56,f+.2,f+.5,0xe9ebea,8,'b');shadow((l+r)/2,(f+k)/2,.4,.75)
  const [x,q]=notice;post(x,q,F,F+.02,.14,0xd9dbdb,1,.13,fine?14:8);post(x,q,F+.02,1.12,.009,0xd9dbdb,1);onRight(q,()=>{box(-.115,.115,1.1,1.4,.0,.012,0xe3e5e5,1,'f');card(0,1.108,-.002,.214,.285,at('notice'))},x);shadow(x,q,.24,.24)
 }
 // ---- 高い卓と木の仕切り ----
 {const {l,r,f,k,top:h,rail}=high,wood=0xc6a67c
  box(l,r,h-.04,h,f,k,0x33363a,0,'b');quad([l,h-.041,f],[r,h-.041,f],[r,h-.041,k],[l,h-.041,k],0x2a2c2f);box(l+.05,r-.03,F,h-.04,f+.2,k-.05,wood,22,'bt');box(l+.045,r-.025,F,.09,f+.195,k-.045,0x2a2a2b,0,'b')
  const q=(f+k)/2-.01,a=l+.05,b=r-.05,n=5
  box(a,b,rail-.05,rail,q-.027,q+.027,0xb98f62,6);box(a+.05,b-.05,1.1,1.145,q-.027,q+.027,0xb98f62,6,'lr')
  for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;box(Math.max(a,x-.025),Math.min(b,x+.025),h,rail-.05,q-.025,q+.025,0xb98f62,6,'bt')}
  for(let i=0;i<n;i++)box(a+(b-a)*i/n+.025,a+(b-a)*(i+1)/n-.025,1.145,rail-.05,q-.006,q+.006,0xb9c3c2,12,'lrtb')
  if(fine)for(let i=0;i<9;i++){const x=l+.35+i*.53;for(const [d,s] of [[f+.2,-1],[k-.05,1]]){tube([x,.86,d],[x,.86,d+s*.045],.006,0x8d9092,1,4,false);tube([x,.86,d+s*.045],[x,.89,d+s*.055],.006,0x8d9092,1,4)}}
  box(-34.6,-34.52,h,h+.13,f+.1,f+.16,0xeceae4,0,'b');shadow((l+r)/2,(f+k)/2-.05,2.9,.75)
  // 黒い傘の吊り灯5つ
  for(let i=0;i<5;i++){const x=-36.95+.95*i;tube([x,2.24,4.2],[x,3.0,4.2],.006,0x1c1c1e,0,4,false);post(x,4.2,2.9,2.99,.03,0x1d1d1f,0);tube([x,2.2,4.2],[x,2.27,4.2],.036,0x1d1d1f,0,fine?10:6);tube([x,2.07,4.2],[x,2.2,4.2],.21,0x242427,8,fine?18:9,false,.045);tube([x,2.069,4.2],[x,2.17,4.2],.2,0xfff0d2,4,fine?14:8,false,.05);ball(x,2.12,4.2,.04,0xfff3dc,4,.04,6)}
 }
 // ---- 白い折り畳みの卓と椅子 ----
 for(const [x,q,turn] of tables)within(x,q,turn?PI/2:0,()=>{const [w,d]=tableSize;box(-w/2,w/2,.676,.7,-d/2,d/2,0xf2f1ec,0);for(const s of [-1,1]){for(const t of [-1,1])tube([s*(w/2-.1),F,t*(d/2-.05)],[s*(w/2-.1),.676,t*(d/2-.05)],.012,0xe9e8e4,8,fine?6:4,false);tube([s*(w/2-.1),.6,-d/2+.05],[s*(w/2-.1),.6,d/2-.05],.009,0xe9e8e4,8,4,false)}shadow(0,0,w*.6,d*.75)})
 for(const [x,q,turn] of chairs)within(x,q,turn,()=>{
  const s=.2,c=0xf1f0eb,n=fine?6:4;box(-.2,.2,.435,.452,-.17,.19,c,0);quad([-.2,.62,-.205],[.2,.62,-.205],[.2,.8,-.235],[-.2,.8,-.235],c);quad([-.2,.62,-.193],[.2,.62,-.193],[.2,.8,-.223],[-.2,.8,-.223],c);quad([-.2,.8,-.235],[.2,.8,-.235],[.2,.8,-.223],[-.2,.8,-.223],c)
  for(const e of [-s,s]){tube([e,F,.2],[e,.8,-.23],.009,c,8,n,false);tube([e,F,-.2],[e,.44,.14],.009,c,8,n,false)}
  if(fine){tube([-s,F+.01,.2],[s,F+.01,.2],.008,c,8,4,false);tube([-s,F+.01,-.2],[s,F+.01,-.2],.008,c,8,4,false)}
  shadow(0,0,.28,.3)
 })
 // ---- 壁の絵と六角形 ----
 for(const [x,name] of [[-33.19,'fchick'],[-32.13,'fbeers']]){card(x,1.365,back.q-.012,.57,.765,at(name));box(x-.29,x+.29,2.13,2.142,back.q-.02,back.q-.004,0xe6e4de,0);for(const s of [-1,1])tube([x+s*.27,2.142,back.q-.012],[x,2.26,back.q-.006],.0025,0xd0cdc6,0,3,false)}
 onRight(0,()=>{
  const cells={A:'hexA',B:'hexB',C:'hexC',P:'hexPot',H:'hexHome',F:'hexFruit',W:'hexWork',G:'hexClover',N:'hexNectar',E:'hexEarth',S:'hexSky',V:'hexCrop',M:'hexBloom'}
  // [奥行き,高さ,札]。左から順に、2枚、2枚、5枚の房、2枚、2枚。
  for(const [q,y,c] of [[9.58,1.94,'A'],[9.1,1.95,'B'],[8.16,2.31,'C'],[7.65,2.32,'P'],[6.72,2.2,'H'],[6.26,2.21,'F'],[6.95,1.8,'W'],[6.49,1.81,'G'],[6.03,1.81,'N'],[3.75,2.28,'E'],[3.225,2.29,'S'],[2.34,1.78,'V'],[1.83,1.79,'M']])hexagon(-q,y,-.024-(c==='P'||c==='S'||c==='M'?.001:0),c==='H'||c==='F'||c==='W'||c==='N'||c==='G'?.272:.3,at(cells[c]))
 })

 // ---- 天井の設備 ----
 const track=(p,q)=>{box(Math.min(p[0],q[0])-.017,Math.max(p[0],q[0])+.017,2.96,2.985,Math.min(p[1],q[1])-.017,Math.max(p[1],q[1])+.017,0xecebe6,0);const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/2.2));for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,d=p[1]+(q[1]-p[1])*i/n;tube([x,2.98,d],[x,top,d],.005,0xc9cacb,1,3,false)}}
 const spot=(x,d,u=0,v=0)=>{box(x-.018,x+.018,2.9,2.96,d-.018,d+.018,0xecebe6,0,'t');tube([x,2.92,d],[x+u,2.76,d+v],.042,0xf1f0ec,8,fine?9:5,false);tube([x,2.92,d],[x-.02*u,2.925,d],.042,0xe6e5e0,8,fine?9:5,true);tube([x+u*.94,2.768,d+v*.94],[x+u*.95,2.767,d+v*.95],.034,0xfff4dd,4,fine?8:5,true)}
 track([-47.2,6],[-38.8,6]);for(const x of [-46.92,-46.77,-46.37,-45.95,-44.92,-44.62,-44.45,-43.54,-42.7,-42.2,-41.5,-40.8,-40.1,-39.3])spot(x,6,0,.07)
 track([-47.5,.55],[-38.9,.55]);for(const x of [-47.0,-46.1,-44.9,-43.2,-41.6,-40.0])spot(x,.55,0,-.05)
 track([-38,3],[-38,6.5]);track([-36.7,6.5],[-36.7,9.4]);track([-35.5,3],[-35.5,9.8]);track([-32.6,4.4],[-32.6,10.6]);track([-39,6.55],[-32.62,6.55]);track([-37.6,2.3],[-32.2,2.3])
 for(const [x,ds] of [[-38,[3.5,4.6,5.7]],[-36.7,[6.95,7.3,8.3,9.1]],[-35.5,[3.5,5.5,7.6,8.4,9.5]],[-32.6,[5.0,5.4,6.2,7.4,8.1,8.8,9.6,10.3]]])for(const d of ds)spot(x,d,x> -33?.08:0,0)
 for(const x of [-38.4,-37.3,-34.6,-33.9])spot(x,6.55,0,.05);for(const x of [-36.9,-35.7,-34.2,-33.0])spot(x,2.3,0,-.05)
 // 四方へ吹く空調と、細長い空調（注文口の上）
 const cassette=(x,d,w=.95)=>{box(x-w/2,x+w/2,2.93,2.965,d-w/2,d+w/2,0xe9e6dc,0);box(x-w*.43,x+w*.43,2.965,3.26,d-w*.43,d+w*.43,0x4a4f53,1,'b');quad([x-w*.3,2.928,d-w*.3],[x+w*.3,2.928,d-w*.3],[x+w*.3,2.928,d+w*.3],[x-w*.3,2.928,d+w*.3],0xffffff,2,crop(at('grille'),.12,.12,.88,.88));for(const s of [-1,1]){quad([x-w*.36,2.9275,d+s*w*.41],[x+w*.36,2.9275,d+s*w*.41],[x+w*.36,2.9275,d+s*w*.37],[x-w*.36,2.9275,d+s*w*.37],0x43474a);quad([x+s*w*.41,2.9275,d-w*.36],[x+s*w*.37,2.9275,d-w*.36],[x+s*w*.37,2.9275,d+w*.36],[x+s*w*.41,2.9275,d+w*.36],0x43474a)}for(const u of [-1,1])for(const v of [-1,1])tube([x+u*w*.38,3.26,d+v*w*.38],[x+u*w*.38,top,d+v*w*.38],.006,0xa9adb0,1,3,false)}
 cassette(-36.3,5.8);cassette(-33.25,8.95);cassette(-33.3,3.0);cassette(-42.9,5.05);cassette(-45.7,1.9)
 box(-46.36,-44.92,3.0,3.03,5.4,5.9,0xe9e8e4,0);box(-46.3,-44.98,3.03,3.27,5.42,5.92,0x7e868d,1,'b');quad([-46.28,2.998,5.46],[-45.0,2.998,5.46],[-45.0,2.998,5.64],[-46.28,2.998,5.64],0xffffff,2,at('grille'))
 // 銀の断熱管。空調の裏から幕板の上へ4本。
 const duct=(pts,r,tone=silver,kind=21,n=fine?12:7)=>{for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r,tone,kind,n,i===pts.length-1)}
 for(const [a,b] of [[-46.06,-46.4],[-45.68,-45.5],[-45.4,-44.97],[-45.07,-44.5]])duct([[a,3.17,5.9],[a,3.17,6.35],[(a+b)/2,3.18,6.7],[b,3.1,7.15]],.135)
 // 丸い亜鉛の主管と、客席の上の断熱管
 duct([[-37.7,3.4,7.3],[-34.6,3.4,7.3]],.2,zinc,21,fine?16:9);duct([[-34.6,3.4,7.3],[-34.5,3.36,7.6],[-34.5,3.35,10.5]],.18,zinc,21,fine?14:8)
 duct([[-37.7,3.4,7.3],[-38.2,3.45,7.0],[-38.45,3.5,6.4]],.19,zinc,21,fine?14:8);duct([[-34.5,3.35,9.2],[-35.4,3.42,9.6],[-36.6,3.42,9.65]],.16,zinc,21,fine?12:7)
 duct([[-37.5,3.5,5.5],[-37.45,3.5,6.2],[-37.0,3.45,6.9]],.15);duct([[-36.9,3.45,2.5],[-36.8,3.42,3.6],[-36.4,3.4,4.3]],.16);duct([[-35.8,3.45,2.5],[-35.7,3.4,3.4],[-35.2,3.36,4.2]],.16);duct([[-33.7,3.3,3.0],[-34.3,3.38,3.5],[-35.0,3.38,3.9]],.15);duct([[-33.2,3.45,1.0],[-33.2,3.44,2.55]],.16);duct([[-33.3,3.4,8.5],[-33.6,3.42,7.6],[-32.9,3.42,7.0]],.15)
 box(-36.9,-35.3,3.42,3.8,1.3,2.5,0x2e3134,1,'b');quad([-36.9,3.42,1.3],[-35.3,3.42,1.3],[-35.3,3.42,2.5],[-36.9,3.42,2.5],0xcfd2d3,1)
 // 電線の棚。桟を等間隔に渡し、上に束ねた線
 for(const q of [3.95,4.85])box(-47.2,right,3.42,3.48,q-.02,q+.02,0xcdd0d1,1,'lr');for(let x=-47.1;x<right;x+=fine?.3:.6)box(x-.015,x+.015,3.425,3.445,3.97,4.83,0xcdd0d1,1,'fk')
 for(let i=0;i<(fine?9:3);i++){const q=4.04+i*(fine?.09:.3);tube([-47.2,3.465,q],[right,3.465,q],.016,[0x1f2022,0xd9d9d5,0x26282a,0x3f7a4a][i%4],0,3,false)}
 // 白い保温材を巻いた細い配管
 const pipe=(pts,r=.036)=>{for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r,0xe3e0d8,0,fine?7:4,false)}
 pipe([[-46.32,3.18,5.75],[-46.88,3.2,5.86],[-46.96,3.36,5.82],[-46.95,3.55,5.54],[-44.2,3.55,5.46],[-43.98,3.55,5.56],[-43.84,3.5,6.8],[-40,3.5,6.82]],.05);pipe([[-45.82,3.9,4.98],[-45.78,3.58,5.0],[-41.5,3.56,4.98],[-39.2,3.56,5.1],[-39.1,3.56,6.4]],.045);pipe([[-42.45,3.2,5.0],[-41.8,3.3,5.0],[-41.7,3.55,4.9],[-39,3.55,4.9]])
 // 厨房の右端の鉄骨の柱
 box(-38.62,-38.42,2.0,top,7.22,7.42,0x33363a,1,'t')
}
