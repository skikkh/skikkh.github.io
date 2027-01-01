// P37 マルタ館の内装。門の戸から甲冑・工芸・考古・MARÌ・半円の映像室・ガラス作品を経て、側面の戸とテラスへ抜ける。
// 2025年5月の会期映像を主資料にする。寸法の誤差と推定箇所は第167回 マルタ館/調査/返却 に記録。
import * as T from './lib/three.module.min.js'
import {builder,mix} from './hall-p37-build.js'
import {F,DECK,plan,rearWall,level,matrix,tone,local} from './hall-p37-plan.js'
import {printing} from './hall-p37-print.js'
import {finish} from './hall-p37-material.js'
import {armourCase,relics,marie,craftCabinet,lounge,terraceGoods,boardOn,lamp} from './hall-p37-exhibits.js'
const white=0xf3f0ea,alu=0x8d9089,dark=0x2f2a27,black=0x131315,oak=0xb07a4b
const top=v=>v>-2.8?3.17:v>-5.02?2.95:3.25
// 閉じた戸として描かれていた面だけを開ける。外装の同じメッシュの他の面は番号も座標も変えない。
export function openDoors(meshes){
 const m=meshes.find(x=>x.name==='P37 マルタの曲面')
 if(!m)return 0
 const g=m.geometry,p=g.getAttribute('position'),idx=g.getIndex()
 const front=(u,y,v)=>u>-2.48&&u<-.80&&y>.05&&y<3.15&&v>-.905&&v<-.86
 const side=(u,y,v)=>u>5.86&&u<6.06&&y>-.04&&y<2.2275&&v>-3.2&&v<-.975
 let n=0
 const at=i=>{const [u,v]=local(p.getX(i),p.getZ(i));return [u,p.getY(i),v]}
 const total=idx?idx.count:p.count
 for(let i=0;i<total;i+=3){
  const q=[0,1,2].map(j=>idx?idx.getX(i+j):i+j),w=q.map(at)
  if(!w.every(a=>front(...a))&&!w.every(a=>side(...a)))continue
  if(idx){idx.setX(i+1,q[0]);idx.setX(i+2,q[0])}
  else for(const j of [1,2])p.setXYZ(q[j],p.getX(q[0]),p.getY(q[0]),p.getZ(q[0]))
  n++
 }
 if(n)(idx||p).needsUpdate=true
 return n
}
function rooms(b,g){
 const p=plan,wall=tone.wall,L=p.left,P=p.pass,R=p.right,A=p.art,[cu,cv]=p.c
 // 縦の面。始点から終点まで幅と高さを割り、灯の広がりを材質で受ける。
 const side=(u0,v0,u1,v1,y0,y1,k=0,col=wall)=>b.quad([u0,y0,v0],[u1,y0,v1],[u1,y1,v1],[u0,y1,v0],col,k)
 const skirt=(u0,v0,u1,v1)=>{const l=Math.hypot(u1-u0,v1-v0),x=[(u1-u0)/2,0,(v1-v0)/2];b.slab([(u0+u1)/2,F+.036,(v0+v1)/2],x,[0,.036,0],[-x[2]/l*.018,0,x[0]/l*.018],tone.trim,5)}
 // 床
 b.quad([L,F,-.87],[R,F,-.87],[R,F,-16.2],[L,F,-16.2],tone.floor,2)
 b.quad([R,F,p.exit[1]],[6.06,F,p.exit[1]],[6.06,F,p.exit[0]],[R,F,p.exit[0]],0x8f8d86,0)
 // 前室
 side(L,p.front,p.door[0]-.125,p.front,F,3.17);side(p.door[1]+.119,p.front,R,p.front,F,3.17)
 side(p.door[0]-.125,p.front,p.door[1]+.119,p.front,p.doorTop,3.17)
 for(const [a,c]of [[p.door[0]-.125,p.door[0]],[p.door[1],p.door[1]+.119]])b.box(a,c,F,p.doorTop+.03,-.965,-.872,dark,5)
 b.box(p.door[0]-.125,p.door[1]+.119,p.doorTop,p.doorTop+.03,-.965,-.872,dark,5)
 side(L,p.front,L,-5.3,F,3.17);side(L,-5.3,P,-5.3,F,3.25)
 // 右側の外壁。戸の上は既設の欄間を通して昼光が入る。
 side(R,p.front,R,p.exit[1],F,3.17);side(R,p.exit[0],R,p.artEnd,F,3.25);side(R,p.artEnd,A,p.artEnd,F,3.25)
 for(const v of p.exit)b.box(R-.012,6.03,F,3.17,v-.03,v+.03,alu,0)
 b.box(R-.012,6.03,2.165,2.255,p.exit[0],p.exit[1],alu,0)
 skirt(L,p.front,p.door[0]-.13,p.front);skirt(p.door[1]+.12,p.front,R,p.front);skirt(L,p.front,L,-5.3);skirt(R,p.exit[0],R,p.artEnd);skirt(R,p.artEnd,A,p.artEnd)
 // 甲冑の壁。表は切石の目地、裏は凹凸を強く残した漆喰。
 {const [a,c,v0,v1]=p.wall;b.box(a,c,F,2.79,v0,v1,wall,1);skirt(a,v1,c,v1);skirt(a,v0,c,v0);skirt(a,v0,a,v1);skirt(c,v0,c,v1)}
 b.box(L,R,2.78,2.99,-5.3,-5.02,0xead2b6,0)
 b.box(L+.02,R-.02,2.987,2.995,-5.27,-5.05,0xf0925f,7)
 // 左右の通路
 side(P,-5.3,P,cv,F,3.25);side(A,p.artEnd,A,cv,F,3.25);skirt(P,-5.3,P,cv);skirt(A,p.artEnd,A,cv)
 // 映像室の後ろを回る半楕円
 const [ru,a,d]=p.rear
 b.sheet((t,s)=>{const q=Math.PI*s;return [ru+a*Math.cos(q),mix(F,3.25,t),cv-d*Math.sin(q)]},1,72,wall,0)
 b.sheet((t,s)=>{const q=Math.PI*s;return [ru+(a-.018)*Math.cos(q),mix(F,F+.072,t),cv-(d-.018)*Math.sin(q)]},1,72,tone.trim,5)
 // 凸面の壁と、その内側の半円表示面
 const ring=(r,y0,y1,k,col,n=80)=>b.sheet((t,s)=>{const q=Math.PI*s;return [cu+r*Math.cos(q),mix(y0,y1,t),cv+r*Math.sin(q)]},1,n,col,k)
 ring(p.shell,F,3.25,20,wall,120);ring(p.shell+.018,F,F+.072,5,tone.trim)
 ring(p.led,F,.125,14,0x0d0d10);ring(p.led-.004,.125,2.875,11,0xffffff,96);ring(p.led,2.875,2.93,14,0x0d0d10)
 b.sheet((t,s)=>{const q=Math.PI*s,r=mix(p.led,2.97,t);return [cu+r*Math.cos(q),2.93,cv+r*Math.sin(q)]},1,64,0x6d5a35,0)
 ring(2.972,2.93,3.25,7,0xc79a3f,64)
 for(const s of [-1,1]){b.box(Math.min(cu+s*p.led,cu+s*p.shell),Math.max(cu+s*p.led,cu+s*p.shell),F,3.25,cv-.012,cv+.004,0xd9b7a6,0)}
 // 映像室の桃色の床。前半は表示面、後半は円弧に沿う。
 {
  const n=88,out=q=>q<Math.PI?p.led:2.9
  for(let i=0;i<n;i++){
   const q0=i/n*6.2832,q1=(i+1)/n*6.2832,r=out((q0+q1)/2),h=F+.007
   const A0=[cu+r*Math.cos(q0),h,cv+r*Math.sin(q0)],A1=[cu+r*Math.cos(q1),h,cv+r*Math.sin(q1)]
   b.tri([cu,h,cv],A1,A0,0xbda19b,3)
   if(q0>=Math.PI-.01)b.quad(A0,A1,[A1[0],F,A1[2]],[A0[0],F,A0[2]],0x8c6a62,5)
  }
 }
 // 天井と段
 const ceiling=(u0,u1,v0,v1,y,col=tone.ceiling)=>b.quad([u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],col,4)
 ceiling(L,R,-2.8,p.front,3.17);side(L,-2.8,R,-2.8,2.95,3.17,0,white);ceiling(L,R,-5.02,-2.8,2.95);ceiling(L,R,-16.2,-5.3,3.25)
 side(L,-5.3,R,-5.3,2.99,3.25,0,white);b.box(cu-3,cu+3,3.03,3.25,-11.62,-11.4,0xdcd0c6,0)
 // 入口と側面の戸の前の点字タイル
 const tactile=(u0,u1,v0,v1)=>b.quad([u0,F+.005,v1],[u1,F+.005,v1],[u1,F+.005,v0],[u0,F+.005,v0],0x9fb0b4,28,[0,v1-v0,u1-u0,v1-v0,u1-u0,0,0,0])
 tactile(-2.54,-.74,-1.41,-1.11);tactile(5.06,5.36,-3.0,-1.2)
 // 外へ開いた正面の戸。側面はアルミ枠のガラス戸。
 for(const [u0,u1,s]of [[p.door[0]-.05,p.door[0],1],[p.door[1],p.door[1]+.05,-1]]){
  b.box(u0,u1,F+.015,p.doorTop-.02,-.868,-.012,dark,5)
  const u=s>0?u1:u0
  b.tube([[u,1.02,-.1],[u+s*.05,1.05,-.1],[u+s*.05,1.3,-.1],[u,1.33,-.1]],.009,0xc9cbcc,8,8);b.box(Math.min(u,u+s*.004),Math.max(u,u+s*.004),.8,.93,-.125,-.075,0xc3c5c6,8)
 }
 for(const v of p.exit){
  const u0=6.035,u1=7.1,y1=2.16
  for(const [a,c,y0,y]of [[u0,u0+.07,DECK+.02,y1],[u1-.07,u1,DECK+.02,y1],[u0,u1,DECK+.02,DECK+.16],[u0,u1,y1-.08,y1]])b.box(a,c,y0,y,v-.022,v+.022,alu,17)
  g.quad([u0+.07,DECK+.16,v],[u1-.07,DECK+.16,v],[u1-.07,y1-.08,v],[u0+.07,y1-.08,v],0xa9bcb8,13)
  b.bar([u1-.035,.95,v-.05],[u1-.035,1.3,v-.05],.018,.018,0xbfc1c0,17)
 }
 // 灯具・換気・避難口
 const fixture=(o,t)=>{const l=Math.hypot(...t.map((x,i)=>x-o[i])),d=t.map((x,i)=>(x-o[i])/l),h=top(o[2]);b.rod([o[0],h,o[2]],[o[0],o[1]+.02,o[2]],.012,white,0,8);const back=o.map((x,i)=>x-d[i]*.13),lip=o.map((x,i)=>x+d[i]*.02);b.tube([back,lip],.036,white,0,16);b.tube([lip,o.map((x,i)=>x+d[i]*.0215)],.028,0xffedc9,7,14)}
 for(const [o,t]of [
  [[.15,3.02,-2.6],[.33,1.35,-4.72]],[[1.75,3.02,-2.6],[1.34,1.2,-4.76]],[[-1.74,3.02,-1.35],[-1.74,1.75,-2.92]],[[2.55,2.82,-2.9],[2.45,1.35,-5.15]],
  [[2.95,3.1,-7.55],[2.37,1.25,-5.6]],[[.6,3.1,-7.5],[.85,1,-5.7]],[[-.85,3.1,-7.4],[-.49,.95,-5.6]],[[2.763,3.06,-6.449],[2.71,1.2,-8.5]],[[-1.35,3.1,-6.9],[-.95,1.75,-9.1]],[[3.7,3.1,-8.2],[5.6,2.05,-8.35]]])fixture(o,t)
 for(const [u,v,w]of [[4.72,-2.2,.9],[-3.2,-3.9,.9],[4.6,-6.6,.9],[-2.9,-8.9,.9]])for(let i=0;i<3;i++)b.box(u-w/2,u+w/2,top(v)-.006,top(v)-.001,v+i*.045,v+i*.045+.02,0x2a2b2d,14)
 b.box(-1.86,-1.42,2.86,3.06,-1.34,-1.3,white,0);b.rod([-1.64,3.06,-1.32],[-1.64,3.17,-1.32],.01,white,0,6);b.print([-1.64,2.96,-1.342],[-.18,0,0],[0,.09,0],'exit',0,19)
}
function displays(b,g,sh){
 const p=plan
 // 自立パネル、ガラス天板のスタンプ台、卓上灯
 b.box(p.panel[0],p.panel[1],F,2.79,p.panel[2],p.panel[3],0xeee2c6,26)
 const T0=F+.75
 g.box(-2.36,-1.06,T0-.006,T0+.006,-2.9,-2.45,0xb7d0c4,13)
 for(const u of [-2.2,-1.22]){
  const s=u<-1.7?-1:1
  for(const v of [-2.84,-2.52])b.tube([[u-s*.03,T0-.02,v],[u+s*.1,F,v+(v>-2.6?.05:-.03)]],t=>mix(.028,.017,t),0xc07b43,5,10)
  b.bar([u-s*.02,T0-.03,-2.86],[u-s*.02,T0-.03,-2.5],.05,.035,0xc07b43,5)
 }
 b.bar([-2.18,T0-.035,-2.68],[-1.24,T0-.035,-2.68],.04,.03,0xc07b43,5)
 {
  const o=[-1.94,T0+.006,-2.67],glass=[0x8a5a22,0xc6ae72,0x3e2a18,0xd8cfae,0x7c6a35,0x5b3417]
  b.lathe(o,[[.045,0],[.05,.012]],0x5b3a20,23,20)
  for(let i=0;i<12;i++){const a=i*Math.PI/6;b.tube(Array.from({length:9},(_,j)=>{const t=j/8,r=.03+.062*Math.sin(Math.PI*(.12+.8*t));return [o[0]+Math.cos(a+t*.3)*r,o[1]+.012+t*.205,o[2]+Math.sin(a+t*.3)*r]}),.0135,t=>glass[(i+(t*2.4|0))%6],23,7)}
  b.rod([o[0],o[1]+.21,o[2]],[o[0],o[1]+.27,o[2]],.012,0xb7a16c,8);b.sheet((t,s)=>[o[0]+Math.cos(s*6.2832)*mix(.135,.115,t),o[1]+.245+t*.24,o[2]+Math.sin(s*6.2832)*mix(.135,.115,t)],1,32,0xf4f1ea,0,true)
 }
 for(const u of [-1.37,-1.27])b.lathe([u,T0+.006,-2.62],[[.027,0],[.027,.03],[.022,.034],[.02,.07],[.024,.084],[0,.092]],0xb9393c,0,16),b.lathe([u,T0+.006,-2.62],[[.0275,.003],[.0275,.016]],white,0,16)
 b.slab([-1.55,1.36,-2.917],[.142,0,0],[0,.096,0],[0,0,.003],white,0);b.print([-1.55,1.36,-2.9125],[.14,0,0],[0,.0935,0],'stamp',0,19)
 // 甲冑の前後の解説
 armourCase(b,g)
 boardOn(b,'knight',-.78,1.295,-5.15,0,1,.74,.706);lamp(b,-.78,1.69,-5.15,0,1)
 boardOn(b,'samurai',2.29,1.31,-5.15,0,1,.74,.824);lamp(b,2.29,1.765,-5.15,0,1)
 // 書籍台と撮影の案内
 for(const u of [2.32,3.18])for(const v of [-5.1,-4.76])b.box(u-.012,u+.012,F,F+.75,v-.012,v+.012,black,14)
 b.box(2.3,3.2,F+.74,F+.765,-5.12,-4.74,black,14);b.box(2.32,3.18,F+.2,F+.215,-5.1,-4.76,black,14)
 for(const [i,[u,w,q]]of [[2.62,.12,.1],[2.95,.11,-.12]].entries()){const c=Math.cos(q),s=Math.sin(q);for(const x of [-1,1])b.slab([u+x*w*.5*c,F+.785,-4.93+x*w*.5*s],[w*.49*c,x*.01,w*.49*s],[-s*.14,0,c*.14],[0,.008,0],i?0xe9e4d8:0xded6c5,0)}
 b.slab([2.52,.5,-4.735],[.15,0,0],[0,.212,0],[0,0,.003],white,0);b.print([2.52,.5,-4.7305],[.147,0,0],[0,.208,0],'notice',0,19)
 // 工芸の棚と解説。右奥の一枚は文字が読めない。
 craftCabinet(b,g)
 boardOn(b,'glass',p.pass,1.36,-5.95,1,0,.42,.252);lamp(b,p.pass,1.525,-5.95,1,0)
 boardOn(b,'lutz',p.pass,1.0,-5.95,1,0,.42,.376)
 boardOn(b,'borg',p.pass,1.36,-7.85,1,0,.42,.252);lamp(b,p.pass,1.525,-7.85,1,0)
 boardOn(b,'ear',p.pass,1.0,-7.83,1,0,.42,.252);boardOn(b,'bags',p.pass,.655,-7.83,1,0,.42,.3325)
 boardOn(b,'tall',p.pass,1.235,-8.32,1,0,.42,.504);lamp(b,p.pass,1.525,-8.32,1,0)
 // 考古の複製
 relics(b,g)
 for(const [k,u]of [['cip',3.05],['maj',1.63],['fat',.08]]){boardOn(b,k,u,1.42,p.wall[2],0,-1,.42,.252);lamp(b,u,1.585,p.wall[2],0,-1)}
 // MARÌと凸面の案内
 marie(b,sh)
 const around=(f,r=p.shell)=>[p.c[0]+Math.sin(f)*r,p.c[1]+Math.cos(f)*r,Math.sin(f),Math.cos(f)]
 {const [u,v,nu,nv]=around(.297);boardOn(b,'mari',u,1.32,v,nu,nv,.36,.381);lamp(b,u,1.55,v,nu,nv)}
 {const [u,v,nu,nv]=around(-.02);boardOn(b,'left',u,1.62,v,nu,nv,.105,.152)}
 // 映像室後方の扉と右向きの案内
 const rear=q=>{const [u,a,d]=p.rear;return [u+a*Math.cos(q),p.c[1]-d*Math.sin(q),-Math.cos(q),Math.sin(q)]}
 const door=(q,w,two)=>{
  const [u,v,nu,nv]=rear(q),r=[nv,0,-nu],d=two?.1:.045,o=[u+nu*d,F+1.05,v+nv*d]
  b.slab([o[0]-nu*.04,F+1.085,o[2]-nv*.04],r.map(x=>x*(w/2+.055)),[0,1.085,0],[nu*.05,0,nv*.05],0xcfcac0,0)
  for(const s of two?[-1,1]:[0]){const c=o.map((x,i)=>x+r[i]*s*w/4);b.slab(c,r.map(x=>x*(two?w/4-.004:w/2-.004)),[0,1.045,0],[nu*.018,0,nv*.018],0xf1efe9,0);const h=c.map((x,i)=>x+r[i]*(s?-s*(w/4-.08):w/2-.09)+[nu,0,nv][i]*.05);b.rod([h[0],F+.98,h[2]],h.map((x,i)=>i===1?F+.98:x+r[i]*(s||1)*.11),.009,0xb9bbbb,8);b.box(h[0]-.012,h[0]+.012,F+.9,F+1.03,h[2]-.012,h[2]+.012,0xb9bbbb,8)}
  return [u,v,nu,nv,r]
 }
 {const [u,v,nu,nv,r]=door(Math.PI/2,1.7,true);b.slab([u+nu*.1,2.42,v+nv*.1],r.map(x=>x*.2),[0,.1,0],[nu*.02,0,nv*.02],white,0);b.print([u+nu*.122,2.42,v+nv*.122],r.map(x=>x*.18),[0,.09,0],'exit',0,19)}
 door(2.62,.85);door(.79,.85)
 {const [u,v,nu,nv]=rear(.42);boardOn(b,'right',u,1.62,v,nu,nv,.22,.145)}
 // 右壁のガラス作品と額。円盤の図柄は縁へ向かって曲がる。
 const dish=(key,v,y)=>{
  const R=.3,at=(t,s)=>{const a=s*6.2832,r=t*R;return [p.art-.03-.055*t*t,y+Math.sin(a)*r,v+Math.cos(a)*r]}
  const [x,z,w]=AREA[key],m=10,n=56,start=b.P.length/3
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m,s=j/n,a=s*6.2832,q=at(t,s),c=[-1,-.36*t*Math.sin(a),-.36*t*Math.cos(a)],l=Math.hypot(...c);b.point(q,c.map(e=>e/l),(x+w*(.5+.496*t*Math.cos(a)))/4096,(z+w*(.5-.496*t*Math.sin(a)))/4096,0,27)}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=start+i*(n+1)+j,c=a+n+1;b.I.push(a,a+1,c+1,a,c+1,c)}
  b.sheet((t,s)=>{const a=s*6.2832,r=R+.004*Math.sin(t*3.14);return [p.art-.085+t*.012,y+Math.sin(a)*(r+t*.002),v+Math.cos(a)*(r+t*.002)]},2,56,0x231a1c,23,true)
  b.sheet((t,s)=>{const a=s*6.2832,r=mix(R,.1,t);return [p.art-.073+t*.06,y+Math.sin(a)*r,v+Math.cos(a)*r]},3,40,0x2a2022,23,true)
 }
 dish('disc1',-9.55,2.31);dish('disc2',-8.35,2.31);dish('disc3',-7.13,2.31)
 for(const [k,v]of [['face1',-9],['face2',-7.76]]){
  const u=p.art,y=1.72,w=.21,h=.275
  for(const s of [-1,1]){b.box(u-.034,u-.002,y-h,y+h,v+s*(w-.011)-.011,v+s*(w-.011)+.011,0x4c3021,5);b.box(u-.034,u-.002,y+s*(h-.011)-.011,y+s*(h-.011)+.011,v-w,v+w,0x4c3021,5)}
  b.quad([u-.014,y-h,v-w],[u-.014,y-h,v+w],[u-.014,y+h,v+w],[u-.014,y+h,v-w],0xf2efe8,0);b.print([u-.0165,y,v],[0,0,.119],[0,.192,0],k,0,19)
  g.quad([u-.028,y-h+.02,v-w+.02],[u-.028,y-h+.02,v+w-.02],[u-.028,y+h-.02,v+w-.02],[u-.028,y+h-.02,v-w+.02],0xc7d0cc,13)
 }
 for(const [k,y] of [['earthen',1.86],['painting',1.36]])boardOn(b,k,p.art,y,-6.42,-1,0,.36,.216);lamp(b,p.art,2.005,-6.42,-1,0)
 // 明るい一角の大型表示器と丸卓。画面は消灯した黒面。
 b.box(3.3,4.5,.89,2.95,-1.035,-.952,black,14);b.box(3.335,4.465,.925,2.915,-1.038,-1.0345,0x09090c,23)
 for(const y of [1.62,1.42])boardOn(b,'unread',4.78,y,p.front,0,-1,.24,.144)
 b.lathe([5.24,F,-5.3],[[.19,0],[.19,.012],[.03,.02],[.022,.7]],black,14,28);b.lathe([5.24,F,-5.3],[[.0,.7],[.2,.7],[.205,.71],[.205,.73],[0,.735]],oak,5,32)
 // 映像室
 lounge(b)
}
import {area as AREA} from './hall-p37-print.js'
function outside(b,small){
 const [u0,u1,v0,v1]=plan.deck
 b.quad([u0,DECK,v1],[u1,DECK,v1],[u1,DECK,v0],[u0,DECK,v0],0x8e4735,16)
 for(const [a,c]of [[[u1,v1],[u1,v0]],[[u0,v1],[u1,v1]]])b.quad([a[0],0,a[1]],[c[0],0,c[1]],[c[0],DECK,c[1]],[a[0],DECK,a[1]],0x6f3526,17)
 terraceGoods(b,small)
}
export function build(small=false){
 const shell=builder(),goods=builder(),glass=builder(),deck=builder()
 rooms(shell,glass);displays(goods,glass,goods);outside(deck,small)
 return {shell,goods,glass,deck}
}
export function installHall({meshes,light,renderer,mobile}){
 openDoors(meshes)
 // 文字の版は館へ近づいた時に一度だけ描く。それまでは紙と同じ淡色の1画素。
 const blank=new T.DataTexture(new Uint8Array([214,211,206,255]),1,1);blank.needsUpdate=true
 const mark={value:blank}
 const parts=build(mobile),opaque=finish(light,mark),clear=finish(light,mark,true)
 const add=(p,mat,name)=>{const m=p.mesh(mat,name);m.matrix.set(...matrix);m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true;meshes.push(m);return m}
 add(parts.shell,opaque,'P37 館内の壁と床');add(parts.deck,opaque,'P37 テラス')
 const near=[add(parts.goods,opaque,'P37 展示と掲示'),add(parts.glass,clear,'P37 ガラス')]
 near[1].renderOrder=3
 let map=null,closed=false
 function update(camera){
  if(closed)return
  const d=Math.hypot(camera.position.x-41.8,camera.position.z-164.5,camera.position.y-1.7)
  near[0].visible=near[1].visible=d<46
  if(!map&&d<42){map=printing(mobile);mark.value=map;blank.dispose()}
 }
 return {
  floor:level,update,
  dispose(){if(closed)return;closed=true;map?map.dispose():blank.dispose();map=null;mark.value=null}
 }
}
