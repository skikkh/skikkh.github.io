// C23 コモンズ-B　館内。正面東の両開き戸から入り、西の両開き戸へ出る。
// 配置は2025年7月9日撮影の館内図を躯体の内寸（72.6×43.3m）へ合わせた。根拠と推定の区別は調査/返却を参照。
import {kit,F,K,W,D,toHall} from './hall-c23-kit.js'
import {pattern,text,fill,lines,disc,shapes} from './hall-c23-print.js'
import {rooms,eastZ,westZ,eastX,westX,depth,backX,backZ,backD,eastCodes,westCodes,backCodes,stands,islands,spines} from './hall-c23-rooms.js'
const {PI,sin,cos,hypot,min,max,abs}=Math
const grey=0x5b5d61,wallGrey=0x54565b,dark=0x36383d,black=0x1b1c20,white=0xf3f1ed,beam=0x34373c
const doors=[[45.45,48.83],[23.87,27.25]],glassX=[27.46,45.23]
export const columnX=[7.53,21.93,36.33,50.73,65.13],columnZ=[-10.8,-21.65,-32.5]
export function installHall({meshes,light,mobile}){
 const q=kit(mobile),{at,frame,box,wall,flat,face,lathe,ball,limb,rod,ring,print,board,top,poly,stop}=q,r=rooms(q)
 const plain=fn=>frame([0,0,1,0,0,1],fn) // a=x、b=z（館の座標）
 plain(()=>shell(q,mobile));plain(()=>service(q,r));plain(()=>stage(q,r))
 q.emit('躯体と共用通路')
 for(let i=0;i<=7;i++){
  plain(()=>{const z=eastZ[i];box(eastX,i%7?eastX+depth:W-.07,F,4.2,z-.05,z+.05,grey);box(eastX-.07,eastX+.07,F,4.28,z-.07,z+.07,dark,K.metal)})
  plain(()=>{const z=westZ[i];box(i%7?westX-depth+.03:.07,westX,F,4.2,z-.05,z+.05,grey);box(westX-.07,westX+.07,F,4.28,z-.07,z+.07,dark,K.metal)})
 }
 eastCodes.forEach((code,i)=>{const w=eastZ[i+1]-eastZ[i];frame([eastX,eastZ[i],0,1,1,0],()=>{r.build[code](r.room(w,depth));r.hang(code,.5,-.55)});if(i===3)q.emit('東の区画・奥側')})
 q.emit('東の区画・手前側')
 westCodes.forEach((code,i)=>{const w=westZ[i+1]-westZ[i];frame([westX,westZ[i+1],0,-1,-1,0],()=>{r.build[code](r.room(w,depth));r.hang(code,.5,-.55)});if(i===3)q.emit('西の区画・奥側')})
 q.emit('西の区画・手前側')
 plain(()=>{for(const x of backX){const z=x===backX[0]||x===backX[5]?-28.8:backZ;box(x-.05,x+.05,F,4.2,-34.58,z,grey);box(x-.07,x+.07,F,4.28,z-.07,z+.07,dark,K.metal)}box(backX[0],backX[5],F,4.2,-34.63,-34.53,grey)})
 backCodes.forEach((code,i)=>frame([backX[i],backZ,1,0,0,-1],()=>{r.build[code](r.room(backX[i+1]-backX[i],backD));r.hang(code,i===0?1.6:i===4?5.6:.55,i===0||i===4?.05:-.5)}))
 q.emit('奥の5区画')
 frame([58.47,-20.38,0,-1,-1,0],()=>{r.build.fm();r.hang('fm',-3.6,.9);r.hang('fm',3.4,.7)})
 frame([44.93,-20.38,0,1,1,0],()=>{r.build.vc();r.hang('vc',-1.7,-.25);r.hang('vc',3.5,.8)})
 frame([27.66,-20.42,0,-1,-1,0],()=>{r.build.et();r.hang('et',-3.5,.9);r.hang('et',3.4,.7)})
 frame([14.1,-20.42,0,1,1,0],()=>{r.build.fj();r.hang('fj',-3.5,.9);r.hang('fj',3.4,.7)})
 q.emit('楕円の4区画')
 plain(()=>{
  for(const [i,[x,z,k]]of islands.entries()){
   const pts=[],o=spines[i][0],t=i===4?0:Math.atan2(o[3]-o[1],o[2]-o[0]),a=i===4?5.45:i%3===0?4.9:4.65,b=i===4?4.28:3.75
   for(let j=0;j<40;j++){const p=2*PI*j/40,u=a*cos(p),v=b*sin(p)*(1+.09*cos(p));pts.push([x+u*cos(t)-v*sin(t),z+u*sin(t)+v*cos(t)])}
   poly(pts,F+.005,k,K.carpet)
   for(const [x0,z0,x1,z1]of spines[i])at((x0+x1)/2,(z0+z1)/2,0,()=>{const l=hypot(x1-x0,z1-z0),c=[(x1-x0)/l,(z1-z0)/l];const p=(u,v)=>[u*c[0]-v*c[1],u*c[1]+v*c[0]],m=[p(-l/2,-.05),p(l/2,-.05),p(l/2,.05),p(-l/2,.05)];for(let j=0;j<4;j++){const a=m[j],b=m[(j+1)%4];face([a[0],F,a[1]],[b[0],F,b[1]],[b[0],2.3,b[1]],[a[0],2.3,a[1]],white)}face([m[0][0],2.3,m[0][1]],[m[1][0],2.3,m[1][1]],[m[2][0],2.3,m[2][1]],[m[3][0],2.3,m[3][1]],white);q.stops.push(m.map(v=>q.hall(...v)))})
  }
 })
 for(const [code,[x,z,i]]of Object.entries(stands)){
  const [cx,cz]=islands[i],l=hypot(cx-x,cz-z),f=[(cx-x)/l,(cz-z)/l],s=i===4?.82:.78
  // 売り台は各島の仕切りに収める。奥行と幅は図の扇形に合わせて縮める。
  frame([x-f[0]*.35,z-f[1]*.35,-f[1]*s,f[0]*s,f[0]*s,f[1]*s],()=>{r.shop[code]();r.hang(code,0,-.95,.85/s)})
 }
 // 通路に面して南を向く旗。モーリタニア側の2枚と、国名のない共通の2枚。
 frame([0,0,1,0,0,-1],()=>{r.hang('mr',12.2,35.2);r.hang('mr',14.75,33.1);r.hang(r.common(),37.3,12.6);r.hang(r.common(),44.6,17.9)})
 q.emit('中央の売店')
 frame([18.2,-34.65,0,1,-1,0],()=>sideShop(q,r,'mr'));frame([54.24,-30.2,0,-1,1,0],()=>sideShop(q,r,'bj'))
 for(const [code,x]of [['cv',35.19],['td',31.23],['sl',27.35]])frame([x,-36.8,1,0,0,-1],()=>{flat(0,2.07,0,4.55,F+.007,0x4c4e54,K.carpet);r.build[code]();standBanner(q,r,code)})
 q.emit('奥の共同区画と両端の売店')
 const made=q.finish(light)
 meshes.push(...made.list)
 // 棚と売り台を避け、入口・通路・各区画の床だけを通す。
 const walk=q.access([[.3,72.3,-36.35,-35],[1.27,71.4,-35,-.65],[45.68,48.6,-.7,1.6],[24.1,27.02,-.7,1.6],[27.5,43.3,-42.6,-36.2],[56.65,57.4,-37.7,-36.2],[61.95,62.85,-37.7,-36.2]])
 let front=null
 function floor(X,Z,eye){
  const [x,z]=toHall(X,Z)
  if(x<0||x>W||z>1.88||z<-D||(eye!==undefined&&abs(eye-1.67)>.75))return
  if(z>0){
   // 開け放した戸の葉は、外側から近づいても通り抜けさせない。
   if(doors.some(([a,b])=>abs(x-a-.05)<.23||abs(x-b+.05)<.23))return false
   if(z>1.6||!doors.some(([a,b])=>x>a&&x<b))return
   return walk.free(x,z)?0:false
  }
  return walk.free(x,z)?F:false
 }
 return {floor,access:walk,
  update(){
   // 正面は常設の別組。館内を読み込んだ間だけ、通る二組の戸とガラス裏の黒い板を外す。
   if(front)return
   const scene=made.list[0].parent
   if(!scene)return
   const node=scene.children.find(o=>o.name==='コモンズ-B　正面')
   if(node)front=openFront(node)
  },
  dispose(){front?.();front=null;made.dispose()}
 }
}
export function openFront(node){
 const saved=[]
 for(const m of node.children){
  const g=m.geometry,I=g?.index?.array,p=g?.attributes.position
  if(!I||!p?.array)continue
  const old=I.slice();let n=0
  for(let i=0;i<I.length;i+=3){
   const v=[I[i],I[i+1],I[i+2]],all=f=>v.every(j=>f(p.getX(j),p.getY(j),p.getZ(j)))
   const leaf=doors.some(([a,b])=>all((x,y,z)=>x>a-.012&&x<b+.012&&y<3.085&&z>-.2&&z<.13))
   const plate=all((x,y,z)=>x>glassX[0]-.02&&x<glassX[1]+.02&&y<3.1&&z<-.343&&z>-.357)
   if(leaf||plate){I[i+1]=I[i+2]=I[i];n++}
  }
  if(n){g.index.needsUpdate=true;saved.push([g.index,old,n])}
 }
 const restore=()=>{for(const [index,old]of saved)if(index.array){index.array.set(old);index.needsUpdate=true}saved.length=0}
 restore.removed=saved.map(v=>v[2])
 return restore
}
function shell(q,mobile){
 const {box,wall,flat,face,limb,lathe,ball,stop,ring,print,board}=q
 flat(.05,W-.05,-36.62,-.02,F,0xd4d4d1,K.polish)
 for(const [a,b]of doors){flat(a,b,-.02,.04,F,0x8d9095,K.metal);flat(a-.02,b+.02,.04,.3,.006,0x9a9c9f)}
 // 側面・背面・正面の内壁。ガラスと戸口を空ける。
 wall(.06,-.4,.06,-36.6,F,6.9,wallGrey,0);wall(W-.06,-36.6,W-.06,-.4,F,6.9,wallGrey,0)
 const z=-.46;wall(W-.05,z,.05,z,3.1,6.9,wallGrey,0)
 for(const [a,b]of [[.05,23.87],[27.25,27.5],[45.19,45.45],[48.83,W-.05]])wall(b,z,a,z,F,3.1,wallGrey,0)
 flat(.05,W-.05,z,-.02,3.09,dark)
 for(const [a,b]of doors)for(const x of [a,b]){wall(x,-.46,x,.02,F,3.09,dark,K.metal)}
 for(const x of [27.5,45.19])wall(x,-.46,x,-.18,F,3.09,dark,K.metal)
 // 開け放した戸。外へ折り、縦引手と小窓を付ける。
 for(const [a,b]of doors)for(const [x,s]of [[a+.05,-1],[b-.05,1]]){
  box(x-.024,x+.024,.03,3.05,.06,1.68,0x4b515c);for(const u of [-1,1]){box(x+u*.031-.006,x+u*.031+.006,1.0,1.63,1.27,1.44,0x363c44,0,true);box(x+u*.038-.004,x+u*.038+.004,1.03,1.6,1.3,1.41,0x272e37,K.metal,true);limb([x+u*.075,.86,1.55],[x+u*.075,1.22,1.55],.013,.013,0x989ba1,K.metal,6)}
 }
 // 閉じたままの避難戸。正面の実測と同じ割付け。
 for(const [a,b]of [[13.04,14.73],[14.85,16.53],[16.65,18.34],[18.46,20.14],[20.26,21.95],[22.07,23.75],[48.94,50.63],[50.75,52.44],[52.55,54.24],[54.36,56.04],[56.17,57.85],[57.97,59.65]]){
  const m=(a+b)/2;for(const [u,v]of [[a+.03,m-.008],[m+.008,b-.03]])box(u,v,.03,3.02,z-.045,z-.004,0x62666d,0,true)
  for(const s of [-1,1]){limb([m+s*.09,.9,z-.09],[m+s*.09,1.2,z-.09],.012,.012,0xa0a3a8,K.metal,6);box(m+s*.225-.075,m+s*.225+.075,1.02,1.63,z-.052,z-.046,0x20242a,K.metal,true)}
 }
 // 折板屋根の下面。谷は奥行方向、小梁は間口方向。
 const pitch=mobile?1.2:.6,y0=6.9,h=.17
 for(let x=.05;x<W-.06;x+=pitch){const e=min(x+pitch,W-.05),p=[[x,y0],[x+pitch*.28,y0],[x+pitch*.42,y0+h],[x+pitch*.86,y0+h],[e,y0]];for(let i=0;i<4;i++)if(p[i+1][0]<=e+1e-6)face([p[i][0],p[i][1],-36.62],[p[i+1][0],p[i+1][1],-36.62],[p[i+1][0],p[i+1][1],-.42],[p[i][0],p[i][1],-.42],[0x9d9a92,0x8d8a83,0xa9a69e,0x8d8a83][i],K.deck)}
 for(let i=0;i<20;i++){const z=-1.6-1.82*i;box(.1,W-.1,6.68,6.88,z-.05,z+.05,beam,K.metal,true)}
 for(let i=0;i<=10;i++){const x=.33+7.2*i;if(x>W)break;for(const [w,a,b]of [[.13,6.12,6.17],[.02,6.17,6.62],[.13,6.62,6.67]])box(x-w,x+w,a,b,-36.6,-.44,beam,K.metal,true)}
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){const x=.33+7.2*i,z=-.8-10.85*j;for(const s of [0,1])limb([x+.1,6.58,z-s*10.8],[min(W-.2,x+7.1),6.58,z-(1-s)*10.8],.012,.012,0x50545a,K.metal,4)}
 for(const x of columnX)for(const c of columnZ){box(x-.125,x+.125,F,6.15,c-.125,c+.125,0x43474d,K.metal);box(x-.2,x+.2,F,F+.025,c-.2,c+.2,0x43474d,K.metal,true);for(const s of [-1,1])limb([x+s*.1,5.2,c],[x+s*1.15,6.14,c],.05,.05,0x43474d,K.metal,4)}
 // 棒状灯と、その脇のスポット。
 for(let i=0;i<20;i++)for(let j=0;j<7;j++){const x=1.8+3.6*i,z=-2.7-5.4*j;if(x>W-.6)continue;box(x-.028,x+.028,6.07,6.12,z-1.2,z+1.2,0x2a2c30,0,true);flat(x-.024,x+.024,z-1.19,z+1.19,6.066,0xfaf8f2,K.lamp);for(const s of [-1,1]){limb([x,6.12,z+s],[x,6.68,z+s],.005,.005,0x24262a,0,3);if((i+j)%2===0)limb([x+.1,5.86,z+s*1.5],[x+.02,6.05,z+s*1.5],.05,.045,black,K.metal,6)}}
 // 角形ダクトと丸い吹出口、奥の空調機。
 for(const [x,a,b]of [[14.2,-34,-14],[58.6,-34,-14]]){box(x-.35,x+.35,5.25,5.75,a,b,0xb4b7ba,K.metal,true);for(let z=a+2;z<b;z+=4){lathe(x,z,[[5.25,.2],[5.02,.23],[5.0,.19],[5.06,.05]],0xd9dbdc,12,K.metal);box(x-.37,x+.37,5.23,5.77,z+1.9,z+1.96,0x9fa3a7,K.metal,true)}}
 for(const [x,z]of [[60.1,-34.4],[16.6,-35.7]]){box(x-.8,x+.8,4.7,5.45,z-.5,z+.5,0xd7d9da,K.metal,true);for(let i=0;i<9;i++)box(x-.76,x+.76,4.76+i*.072,4.79+i*.072,z+.5,z+.52,0x8a8e92,0,true)}
}
function service(q,r){
 const {box,wall,flat,face,limb,lathe,ring,print,board,stop,at}=q,z=-36.62
 // 背面の壁。便所2口と、奥の共同区画の間口を空ける。
 const gaps=[[27.35,43.45,2.95],[56.42,57.63,2.25],[61.73,63.08,2.25]];let x=.05
 for(const [a,b,h]of gaps){wall(x,z,a,z,F,6.9,wallGrey,0);wall(a,z,b,z,h,6.9,wallGrey,0);x=b}
 wall(x,z,W-.05,z,F,6.9,wallGrey,0);box(27.35,43.45,2.9,2.96,z-.06,z+.05,dark,0,true)
 for(const [a,b]of gaps.slice(1)){
  flat(a,b,-37.95,z,F,0xc9cac8,K.polish);wall(a,z,a,-37.95,F,2.4,0xdcdcd8,0);wall(b,-37.95,b,z,F,2.4,0xdcdcd8,0);wall(a,-37.95,b,-37.95,F,2.4,0xe6e5e1,0);flat(a,b,-37.95,z,2.4,0xd0d0cc)
 }
 // 便所の図記号。男女・多機能・授乳・おむつ替えは館内図の並び。
 const wc=print(420,110,(c,w,h)=>{fill(c,w,h,'#33363b');const man=(x,k,s)=>{disc(c,x,26,9,k);c.fillStyle=k;c.beginPath();if(s){c.moveTo(x,36);c.lineTo(x+17,74);c.lineTo(x-17,74)}else{c.rect(x-10,37,20,33)}c.fill();c.fillRect(x-7,70,6,24);c.fillRect(x+1,70,6,24)};man(40,'#6aa3e0',false);man(90,'#e27a86',true);man(150,'#f2f3f3',false);c.strokeStyle='#f2f3f3';c.lineWidth=6;disc(c,214,24,8,'#f2f3f3');c.beginPath();c.moveTo(214,34);c.lineTo(214,58);c.lineTo(234,58);c.lineTo(242,82);c.stroke();c.beginPath();c.arc(214,72,18,0,2*PI);c.stroke();text(c,'トイレ',318,38,34,'#f2f3f3');text(c,'Toilet',318,78,28,'#f2f3f3',{weight:'normal'})})
 for(const x of [57.02,62.4])board([x-.8,z+.02],[x+.8,z+.02],2.42,2.84,wc)
 // 奥の共同区画への矢印。両端で向きが異なる。
 const sign=s=>print(600,190,(c,w,h)=>{fill(c,w,h,'#33353a');c.save();if(s<0){c.translate(w,0);c.scale(-1,1)}c.strokeStyle='#f2f3f3';c.lineWidth=15;c.beginPath();c.moveTo(w-150,95);c.lineTo(w-28,95);c.moveTo(w-76,42);c.lineTo(w-24,95);c.lineTo(w-76,148);c.stroke();c.restore();const x=s<0?170:14;[['カーボベルデ','Cabo Verde'],['チャド','Chad'],['シエラレオネ','Sierra Leone']].forEach(([a,b],i)=>{text(c,a,x+218,44+i*51,34,'#f2f3f3',{align:'right',w:214});text(c,b,x+234,44+i*51,27,'#f2f3f3',{align:'left',w:176})})})
 board([12.45,z+.02],[14.35,z+.02],2.12,2.72,sign(1));board([58.0,z+.02],[59.9,z+.02],2.12,2.72,sign(-1))
 const rest=print(180,126,(c,w,h)=>{fill(c,w,h,'#f4f5f5');c.fillStyle='#2f62ae';c.fillRect(0,0,20,52);c.fillStyle='#d23c41';c.fillRect(w-18,68,18,58);text(c,'トイレ',w/2,34,27,'#26282c');text(c,'Rest room',w/2,64,19,'#26282c');c.fillStyle='#2f62ae';c.fillRect(50,86,58,16);c.beginPath();c.moveTo(106,76);c.lineTo(134,94);c.lineTo(106,112);c.fill()})
 board([12.7,z+.02],[13.15,z+.02],1.36,1.67,rest);board([11.9,z+.02],[12.32,z+.02],1.38,1.67,r.note(0))
 // 奥の共同区画。低い暗色の天井と出口灯。
 flat(27.35,43.45,-42.85,z,F,0xcfcfcb,K.polish);wall(27.36,z,27.36,-42.84,F,2.95,wallGrey,0);wall(27.36,-42.84,43.44,-42.84,F,2.95,wallGrey,0);wall(43.44,-42.84,43.44,z,F,2.95,wallGrey,0);flat(27.35,43.45,-42.85,z,2.96,0x3d3f44)
 for(const x of [29,33.6,38.2,42]){box(x-.025,x+.025,2.86,2.9,-41.4,-39.2,0x2a2c30,0,true);flat(x-.02,x+.02,-41.38,-39.22,2.855,0xfaf8f2,K.lamp);for(let i=0;i<3;i++)r.spot(x+.5,2.62,-37.6-1.4*i)}
 for(const x of [42.4,28.4]){box(x-.46,x+.46,.03,2.1,-42.83,-42.79,0x4a4c51,0,true);for(const s of [-.12,.12])box(x+s-.03,x+s+.03,1.0,1.75,-42.785,-42.78,0xdfe9ee,K.lamp,true)}
 const exit=print(190,96,(c,w,h)=>{fill(c,w,h,'#eef6ef');c.fillStyle='#17915b';c.fillRect(0,0,w,h);c.fillStyle='#eef6ef';c.fillRect(112,14,64,68);c.strokeStyle='#eef6ef';c.lineWidth=9;disc(c,70,24,9,'#eef6ef');c.beginPath();c.moveTo(68,36);c.lineTo(58,56);c.lineTo(74,68);c.lineTo(66,88);c.moveTo(58,56);c.lineTo(44,70);c.lineTo(26,70);c.moveTo(44,44);c.lineTo(66,38);c.lineTo(88,50);c.stroke()})
 const lamp=(x,zz,y,f)=>{box(x-.23,x+.23,y,y+.24,zz-.03,zz+.03,0xe8ece9,0,true);board(f>0?[x-.22,zz+.034]:[x+.22,zz-.034],f>0?[x+.22,zz+.034]:[x-.22,zz-.034],y+.01,y+.23,exit,true)}
 for(const x of [42.4,28.4])lamp(x,-42.76,2.24,1);for(const x of [71.6,1.2]){lamp(x,z+.06,2.35,1);box(x-.45,x+.45,.03,2.1,z+.005,z+.03,0x62666d,0,true)}for(const [a,b]of [[45.45,48.83],[23.87,27.25]])lamp((a+b)/2,-.52,3.2,-1)
 // 消火器。館内図の赤い印の位置。
 const box2=print(120,150,(c,w,h)=>{fill(c,w,h,'#c62f30');text(c,'消火器',w/2,46,32,'#f6f3ee');text(c,'FIRE',w/2,88,20,'#f6f3ee');text(c,'EXTINGUISHER',w/2,112,13,'#f6f3ee')})
 for(const [x,y,s]of [[60.7,-1.0,1],[11.95,-1.0,1],[54.4,-36.4,0],[18.5,-36.35,0],[33.25,-26.6,1],[40.35,-36.45,0],[53.9,-26.4,1],[50.4,-14.9,1],[18.5,-26.2,1],[21.6,-14.9,1]]){
  lathe(x,y,[[F,.08],[F+.42,.08],[F+.5,.03],[F+.56,.03],[F+.57,0]],0xc32127,10,K.metal);limb([x,F+.5,y],[x+.1,F+.3,y+.06],.014,.014,black,0,5);ring(x,y,.12)
  if(s){limb([x-.12,F,y],[x-.12,1.1,y],.012,.012,0xb9bcc0,K.metal,5);box(x-.23,x-.01,.86,1.14,y-.012,y+.0,0xc62f30,0,true);board([x-.225,y+.004],[x-.015,y+.004],.865,1.135,box2);board([x-.015,y-.016],[x-.225,y-.016],.865,1.135,box2)}
 }
}
// センターステージの円と、館内図を張った自立壁。
function stage(q,r){
 const {box,flat,face,print,board,lathe,limb,ring}=q,cx=36.27,cz=-5.03
 for(let i=0;i<48;i++){const p=(i,s)=>{const t=2*PI*i/48;return [cx+s*cos(t),F+.004,cz+s*sin(t)]};face(p(i,3.13),p(i+1,3.13),p(i+1,3.18),p(i,3.18),0xf6f6f3)}
 box(33.44,34.5,F,2.22,-6.07,-3.98,0x55575c)
 const w=print(760,440,(c,w,h)=>{fill(c,w,h,'#f4f8fb');c.fillStyle='#3f7ed0';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,34);c.quadraticCurveTo(w*.7,58,w*.42,40);c.quadraticCurveTo(w*.12,26,46,96);c.quadraticCurveTo(30,240,20,h);c.lineTo(0,h);c.fill();c.fillStyle='#7fb0e6';c.beginPath();c.moveTo(w,h*.4);c.quadraticCurveTo(w-54,h*.66,w-130,h-24);c.quadraticCurveTo(w*.5,h-34,w*.3,h);c.lineTo(w,h);c.fill();text(c,'ようこそコモンズＢ館へ',w/2,186,52,'#23407c',{w:610});text(c,'Welcome to Commons-B',w/2,272,46,'#23407c',{w:560})})
 box(34.5,34.55,1.02,1.86,-5.78,-4.27,black,0,true);board([34.556,-4.3],[34.556,-5.75],1.04,1.84,w,true)
 board([34.506,-4.98],[34.506,-5.48],.62,.95,r.note(0));board([34.506,-4.2],[34.506,-4.6],.68,.95,r.note(1))
 // 裏面の案内。区画番号・配色・現在位置を館内図から描き直す。
 const plan=print(980,860,(c,w,h)=>{
  fill(c,w,h,'#55575c');text(c,'INFORMATION',w/2,70,76,'#f3f4f4',{weight:'normal',w:560});text(c,'インフォメーション',w/2,128,30,'#f3f4f4',{weight:'normal'})
  c.fillStyle='#f3f4f5';c.fillRect(24,180,620,560);text(c,'コモンズ-B館',44,214,29,'#33363b',{align:'left'});text(c,'COMMONS-B PAVILION',44,246,18,'#33363b',{align:'left',weight:'normal'})
  const S=6.3,X=z=>322+(z+43.3)*S,Y=x=>728-x*S*1.13,G='#93b94a',B='#3f9cc8',path=(p,k)=>{c.strokeStyle=k;c.lineWidth=2;c.beginPath();p.forEach(([x,z])=>c.lineTo(X(z),Y(x)));c.closePath();c.stroke()},n=(s,x,z,k,a=13)=>text(c,String(s),X(z),Y(x),a,k,{weight:'normal'})
  c.strokeStyle='#6d676a';c.lineWidth=4;c.strokeRect(X(-43.3),Y(72.6),43.3*S,72.6*S*1.13);c.fillStyle='#b5b2b2'
  for(const [a,b]of [[.2,26.7],[43.9,49.5],[49.9,69.5],[70,72.4]])c.fillRect(X(-43),Y(b),6.3*S,(b-a)*S*1.13)
  for(let i=0;i<7;i++){path([[61,eastZ[i]],[71.7,eastZ[i]],[71.7,eastZ[i+1]],[61,eastZ[i+1]]],G);n(30+i,66.4,(eastZ[i]+eastZ[i+1])/2,G);path([[11.6,westZ[i]],[1,westZ[i]],[1,westZ[i+1]],[11.6,westZ[i+1]]],G);n(37+i,6.3,(westZ[i]+westZ[i+1])/2,G)}
  for(let i=0;i<5;i++){const a=backX[i],b=backX[i+1];path([[a,-34.6],[b,-34.6],[b,i===4?-28.8:-26.9],[a,i===0?-28.8:-26.9]],G);n(44+i,(a+b)/2,-31,G)}
  for(const [x,a,b]of [[51.7,52,51],[20.9,50,49]]){path(Array.from({length:40},(_,i)=>[x+6.8*sin(i*PI/20),-20.4+4.67*cos(i*PI/20)]),G);path([[x,-25],[x,-15.8]],G);n(a,x+3,-20.4,G);n(b,x-3,-20.4,G)}
  for(const [i,[x,z]]of islands.entries()){const o=spines[i][0],t=i===4?0:Math.atan2(o[3]-o[1],o[2]-o[0]);path(Array.from({length:40},(_,j)=>{const p=j*PI/20,a=(i===4?5.45:4.7)*cos(p),b=(i===4?4.28:3.8)*sin(p);return [x+a*cos(t)-b*sin(t),z+a*sin(t)+b*cos(t)]}),B);for(const [a,b,d,e]of spines[i])path([[a,b],[d,e]],B)}
  const no={do:30,jm:31,zm:32,tz:33,py:34,fm:35,vc:36,so:37,et:38,fj:39,gy:40,zw:41,ls:42,ht:43,nr:44,gm:45,cf:46,dj:47,ci:48,tv:49,tl:50};for(const [k,[x,z]]of Object.entries(stands))n(no[k],x,z,B,11)
  path([[54.3,-34.6],[57.6,-34.6],[57.6,-30.8],[54.3,-30.2]],B);n(52,56,-32.7,B,11);path([[15,-34.6],[18.2,-34.6],[18.2,-30.2],[15,-30.8]],B);n(51,16.6,-32.7,B,11)
  for(const [s,a,b]of [['C',35.2,37.3],['B',31.2,33.3],['A',27.4,29.3]]){path([[a,-36.7],[b,-36.7],[b,-41.4],[a,-41.4]],G);n(s,(a+b)/2,-39,G)}
  c.strokeStyle='#6d676a';c.lineWidth=2;c.beginPath();c.arc(X(cz),Y(cx),3.15*S,0,2*PI);c.stroke();text(c,'センターステージ',X(cz),Y(37),8,'#33363b',{w:36});c.fillStyle='#d23c41';c.beginPath();c.moveTo(X(-5),Y(33));c.lineTo(X(-5)-6,Y(31.6));c.lineTo(X(-5)+6,Y(31.6));c.fill();text(c,'現在位置',X(-5),Y(30.3),10,'#d23c41')
  ;[['メインエリア','MAIN AREA',G],['アイランドエリア','ISLAND AREA',B]].forEach(([a,b,k],i)=>{c.fillStyle=k;c.fillRect(46,276+i*48,196,40);text(c,a,144,289+i*48,17,'#f6f7f4');text(c,b,144,307+i*48,12,'#f6f7f4')})
  const list=[[30,'ベナン',52],[31,'ジャマイカ',31],[32,'ザンビア',32],[33,'ドミニカ共和国',30],[34,'タンザニア',33],[35,'パラグアイ',34],[36,'ソマリア',37],[37,'モーリタニア',51],[38,'ハイチ',43],[39,'レソト',42],[40,'ナウル',44],[41,'ガンビア',45],[42,'ガイアナ',40],[43,'ジンバブエ',41],[44,'ツバル',49],[45,'東ティモール',50],[46,'コートジボワール',48],[47,'中央アフリカ',46],[48,'ジブチ',47],[49,'フィジー',39],[50,'エチオピア',38],[51,'セントビンセント',36],[52,'ミクロネシア',35],['A','シエラレオネ',''],['B','チャド',''],['C','カーボベルデ','']]
  list.forEach(([a,s,b],i)=>{const y=384+i*13.4;text(c,String(a),60,y,11,G);text(c,s,146,y,11,'#33363b');text(c,String(b),232,y,11,B)})
  c.fillStyle='#f3f4f5';c.fillRect(668,180,288,560);text(c,'コモンズパビリオンの歴史',812,216,17,'#33363b',{w:250});lines(c,690,240,244,16,12,undefined,3);text(c,'コモンズ-B館',812,460,17,'#33363b');lines(c,690,484,244,18,12,undefined,8)
 },true)
 board([33.434,-5.98],[33.434,-4.07],.55,2.18,plan)
 for(const z of [-3.5])for(const [x,k]of [[33.9,0xc32127]]){lathe(x,z,[[F,.09],[F+.42,.09],[F+.52,.03],[F+.56,0]],k,10,K.metal);ring(x,z,.12)}
}
// 両端の売店。ベナンは朱色の開放棚と黄の長台、モーリタニアは白い展示台。
function sideShop(q,r,code){
 const {box,wall,flat,face,board,limb,lathe,ball,stop,print}=q,w=4.2
 flat(0,w,.1,3.25,F+.006,0x9a9ca4,K.carpet)
 if(code==='bj'){
  // a=0 が通路側、奥の壁沿いに棚。向かって右の灰色壁に館名と表示器。
  box(0,w,F,2.95,.0,.06,0xb85f35);for(let j=0;j<5;j++)box(.1,w-.1,1.05+j*.42,1.08+j*.42,.06,.4,0x6a2f1c,K.wood,true);for(let i=0;i<7;i++)box(.1+i*.665,.13+i*.665,1.05,2.8,.06,.4,0x2a1d18,K.metal,true)
  for(let j=0;j<4;j++)for(let i=0;i<11;i++){if((i+j)%4===3)continue;const a=.3+i*.36;if((i+j)%3===0)r.vase(a,1.08+j*.42,.23,.28,[0x8a4a28,0x3a2a20,0xc98a4a][i%3]);else if((i+j)%3===1)box(a-.1,a+.1,1.08+j*.42,1.34+j*.42,.14,.24,[0x9a5a34,0xd8a53a,0x4a3426][j%3],K.weave,true);else ball(a,1.2+j*.42,.22,.08,.12,.07,[0x2b1f1a,0xb9824c][i%2],K.wood,7)}
  box(.4,3.7,F,1.0,1.0,1.55,0xd2a93e);box(.36,3.74,1.0,1.05,.95,1.6,0xefe6cf,0,true);for(let i=0;i<4;i++)r.packs(.7+i*.8,1.05,1.3,2,.2,[0xb0352c,0x2f6d9c,0x3f8a4c],.16,.08)
  for(const a of [1.1,2.3,3.4]){lathe(a,2.1,[[F,.2],[F+.02,.2],[F+.04,.025],[F+.66,.025],[F+.68,.19],[F+.74,.2],[F+.74,0]],0x3a2f2a,12,K.metal);r.packs(a,F+.74,2.24,1,.1,[0x3a2f2a],.36,.22);q.ring(a,2.1,.18)}
  box(-.02,.04,F,2.95,.06,3.2,wallGrey);const n=print(300,150,(c,w,h)=>{fill(c,w,h,'#54565b');text(c,'Benin',w/2,56,74,'#c7683a');text(c,'ベナン',w/2,116,36,'#c7683a')})
  board([.05,2.9],[.05,1.9],2.3,2.8,n);box(.04,.09,1.35,2.12,1.72,3.02,black,0,true);board([.095,3.0],[.095,1.74],1.37,2.1,r.pic('海',420,236),true);box(.06,.4,F+.8,F+.84,1.8,3.0,0x3a2a20,K.wood,true)
  r.figure(3.6,3.0,2.8,{top:0xd8703a,skirt:0x3f8a9c,trim:0xe8b23a});r.palm(.7,3.0,2.2)
 }else{
  box(0,w,F,2.3,.0,.06,white);for(let j=0;j<3;j++)box(.2,w-.2,1.1+j*.4,1.13+j*.4,.06,.34,0xd8bd95,K.wood,true);for(let i=0;i<9;i++)r.bowl(.45+i*.42,1.13+.4*(i%3),.2,.11,[0x6b4630,0xb98a55][i%2],K.weave)
  box(.35,2.5,F,F+.95,1.1,1.65,white);box(2.75,3.9,F,F+1.05,1.7,2.3,white);for(let i=0;i<5;i++)r.vase(.6+i*.4,F+.95,1.38,.2,[0x5a3a26,0xc79a3c][i%2],K.metal);r.packs(2.95,F+1.05,2,4,.24,[0x2f8a4c,0xe0b83c,0xc23b35],.16,.12)
 }
 if(code==='bj')r.hang(code,2.1,3.55,.85)
}
// 自立する縦看板。脚は細い縦格子、手前に押印台。
function standBanner(q,r,code){
 const {box,board,limb,flat}=q
 q.at(-.42,.0,0,()=>{for(const a of [-.33,.33])box(a-.02,a+.02,F,2.78,-.03,.03,0x2b2d31,K.metal,true);box(-.33,.33,2.74,2.78,-.03,.03,0x2b2d31,K.metal,true);box(-.33,.33,.42,.46,-.03,.03,0x2b2d31,K.metal,true);for(let i=0;i<6;i++)box(-.27+i*.108-.008,-.27+i*.108+.008,F,.42,-.01,.01,0x2b2d31,K.metal,true)
  const p=r.pic('吊旗'+code+'縦',184,672,r.bannerOf(code));board([-.31,-.012],[.31,-.012],.47,2.73,p);board([.31,.012],[-.31,.012],.47,2.73,p);q.stop(-.34,.34,-.05,.05)})
 q.at(.18,.32,0,()=>{box(-.33,.33,F,F+.78,-.2,.2,0x585a60);box(-.26,-.0,F+.78,F+.8,-.14,.12,0x3f8ec4,K.cloth,true);for(const a of [.08,.17])q.lathe(a,.02,[[F+.78,.03],[F+.83,.03],[F+.85,.012],[F+.89,.024],[F+.91,0]],0xc22a2c,8,K.metal);box(.2,.3,F+.78,F+1.05,.08,.1,0x2f62ae,0,true)})
}
