// パソナ館の前の売店「PASONA NATUREVERSE キッチン」の正面の板、屋根の上の箱の看板、のぼり「氷」。
// 文面と寸法: 協会の360度実写937（VRの方位283〜312度）。立ち位置は文字の台（ext-b-pasona-yard.js の letters）の左右の端と床までの俯角から (-373.25,-156.2)、向きの補正197.8度と解いた。位置の誤差は1m前後。
// 空けた所: 板の絵（食べ物、人物、草花）、円の中の白い絵、「Gelato」の飾り文字の印、箱の看板の3行目（日よけに隠れる）、のぼりの白い波。献立の立て看板は店の中の扱いなので置かない。
// 1日分の写真だけなので、会期中ずっと有ったかは未確認。
import * as T from './lib/three.module.min.js'
import {outline} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
const X=-363.5,Z=-144.5,eye=[-373.25,-156.2],OFF=197.8
// 937から見た方位と距離で置く。turn は正面をカメラから右へ回す角度。
const look=(yaw,d,turn=0)=>{const b=(OFF+yaw)*Math.PI/180,f=b+turn*Math.PI/180,n=[-Math.sin(f),Math.cos(f)],u=[n[1],-n[0]];return {x:eye[0]+d*Math.sin(b),z:eye[1]-d*Math.cos(b),n,u,a:Math.atan2(u[1],u[0])}}
const rr=(c,l,t,r,b,k,col)=>{const q=k*.4477;outline(c,`M${l+k} ${t}H${r-k}C${r-q} ${t} ${r} ${t+q} ${r} ${t+k}V${b-k}C${r} ${b-q} ${r-q} ${b} ${r-k} ${b}H${l+k}C${l+q} ${b} ${l} ${b-q} ${l} ${b-k}V${t+k}C${l} ${t+q} ${l+q} ${t} ${l+k} ${t}Z`,col)}
const disc=(c,x,y,r,col)=>rr(c,x-r,y-r,x+r,y+r,r,col)
const ink='#3f4954',blue='#2f9fdb'
const sheet=(f,y,a,t,w,h,out,draw)=>({at:[f.x+f.u[0]*a+f.n[0]*out,y+t,f.z+f.u[1]*a+f.n[1]*out],right:[f.u[0]*w,0,f.u[1]*w],down:[0,-h,0],size:[Math.round(w*500),Math.round(h*500)],draw})
const board=look(291.2,16.5,0),sign=look(310.2,17.1,8),flag=look(308.8,8.2,0)
export const pasonaKitchen=site=>{let y=0
 return site('パソナ館の前の売店の看板',X,Z,8,ground=>{y=ground(X,Z)||0;return [
  sheet(board,y,-1.3,2.58,2.6,2.58,.032,p=>{const {c}=p
   rr(c,105,90,1230,830,60,'#f3f6f8')
   fit(p,'PASONA',155,436,262,62,'#6a727a',300);fit(p,'NATUREVERSE',441,905,262,62,ink,800);fit(p,'キッチン',940,1155,262,60,ink,700)
   fit(p,'～Plant-Based Food～',385,935,352,58,ink,400);disc(c,400,500,86,blue)}),
  sheet(sign,y,-1.87,4.4,3.74,1.13,.202,p=>{const {c}=p
   rr(c,50,45,1820,520,70,'#f2f6f9');disc(c,330,270,118,blue)
   fit(p,'未来の食体験',575,1620,245,178,ink,400);fit(p,'かるカツバーガー',650,1545,385,108,ink,400)}),
  sheet(flag,y,-.3,2.21,.6,1.79,.004,p=>{const {c}=p
   for(const t of [150,448,746]){disc(c,150,t,126,'#f5f7f9');one(p,'氷',150,t+74,205,'#e5294f',900)}})]},k=>{
  const box=(f,a,b,c,w,h,d,col)=>k.box(f.x+f.u[0]*a+f.n[0]*b,y+c,f.z+f.u[1]*a+f.n[1]*b,w,h,d,f.a,col)
  box(board,0,0,1.29,2.6,2.58,.06,0xa9cfe2)
  box(sign,0,0,3.835,3.74,1.13,.4,0xa4cde9)
  // 看板を受ける壁。実物は食べ物の絵の板で、ここでは絵の地の黄緑だけ。
  box(sign,-.3,-.1,1.635,3.6,3.27,.1,0xc9cf7c)
  box(flag,0,0,1.315,.6,1.79,.004,0x258fcd)
  const p=(a,t)=>[flag.x+flag.u[0]*a,y+t,flag.z+flag.u[1]*a]
  k.pipe(p(-.32,.02),p(-.32,2.27),.011,0xe8eaec);k.pipe(p(-.32,2.24),p(.31,2.24),.007,0xe8eaec);k.box(flag.x+flag.u[0]*-.32,y+.05,flag.z+flag.u[1]*-.32,.34,.1,.34,flag.a,0xe3e6e8)
  const end=(f,a)=>[f.x+f.u[0]*a,f.z+f.u[1]*a];k.collide(end(board,-1.3),end(board,1.3),.1);k.collide(end(sign,-2),end(sign,1.5),.3);k.collide(end(flag,-.45),end(flag,-.2),.3)
 })}
