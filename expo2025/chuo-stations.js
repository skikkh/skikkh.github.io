import * as T from './lib/three.module.min.js'
import {look,lamp} from './chuo-build.js'
import {columns,cosmoCeiling,directionSign,free,opposite,runs,yumeCeiling} from './chuo-architecture.js'
import {boards} from './chuo-info.js'
import {edgeDoors,gateRow,platform,railway} from './chuo-platform.js'
import {court} from './yumeshima.js'
import {banks,height,stairs,tread,yumeWells} from './chuo-trip.js'

const white=0xeeece6,ink=0x15171a,alu=0xb9bdc0,yellow=0xe6b325,metal=0x4c4b47,half=Math.PI/2
// エスカレーター。両端は水平、途中は約30度。踏段は水平部と傾斜部で送り方が違い、番号を付けて描画側が動かす。
// face は両脇の壁の面が、並びの端の線からどれだけ外にあるか。台座と手すりは壁の内側に収める。
function bank(b,x0,x1,y,z0,width,count,id,arc,face=.025,upOnly=false){
 const {box,bar}=b,dy=y>6?9.6:5.76,n=y>6?52:33,step=.304,rise=dy/n,wide=Math.min(1.04,width-.40)
 const flat=(x0-x1-n*step)/2,a=x0-flat,c=x1+flat,low=y-dy
 const slope=Math.atan(dy/(a-c)),l=Math.hypot(a-c,dy),steel=0xc3c7c9,mid=(a+c)/2
 // 3つの直線部分に沿って同じ断面を置く。高さは踏段の線から鉛直に測り、傾いた端に残る三角のすき間は水平側を少し延ばして塞ぐ。
 const along=(z,h,t,d,color,type)=>{
   const e=t*.5*Math.sin(slope)
   box((x0+a-e*.5)/2,y+h,z,flat+e*.5,t,d,color,type)
   box(mid,(y+low)/2+h,z,l+.02,t*Math.cos(slope),d,color,type,slope)
   box((x1+c+e)/2,low+h,z,flat+e,t,d,color,type)
 }
 for(const up of [1,-1]){
   const lanes=[]
   for(let j=0;j<count;j++)if((!upOnly&&j===count-1?-1:1)===up)lanes.push(z0+(j+.5)*width)
   if(!lanes.length)continue
   const down=up>0?0:1,k=Math.floor(flat/step)
   const piece=(x,h,z,slope)=>{
     const w=wide,m=slope?(y>6?254:252)+down:250+down
     box(x,h-.012,z,step-.004,.024,w,0x4a4c4e,look(48,19,0,0,m))
     if(slope)box(x-step/2+.004,h-.012-rise/2,z,.01,rise,w,0x37393b,look(56,19,0,1,m))
   }
   for(const z of lanes){
     // 水平部は1段ぶん動いても櫛板の下で終わる枚数にし、床へはみ出させない。
     for(let i=0;i<k-1;i++){piece(a+(i+.5)*step,y,z,false);piece(c-(i+.5)*step,low+.004,z,false)}
     for(let i=0;i<=n;i++)piece(a-(i+.5)*step,y-(i+.5)*rise,z,true)
   }
 }
 const middle=z0+count*width/2,all=count*width
 along(middle,-.44,.34,all-(y>6?.06:.02),id?0x9a948a:0x25282b,look(36,14))
 for(const [x,h,d] of [[x0,y,-1],[x1,low,1]])for(let j=0;j<count;j++){
   const z=z0+(j+.5)*width
   box(x+d*.36,h+.002,z,.74,.02,wide+.04,0x9da2a4,look(138,3,3,6,2))
   box(x+d*.735,h+.008,z,.03,.006,wide,id?yellow:0x19c77c,id?'':lamp(1.7))
 }
 for(let j=0;j<=count;j++){
   const outer=!j||j===count,e=(width-wide)/2-.03,w=outer?e+face+.03:2*e,z=z0+j*width+(outer?(j?-1:1)*(e-face-.03)/2:0)
   along(z,.09,.24,w,steel,look(132,14))
   along(z,.222,.03,w+.02,0xd5d8d9,look(118))
   for(const [x,h,d] of [[x0,y,1],[x1,low,-1]]){
     box(x-d*.30,h+.10,z,.55,.22,w-.04,0x1a1c1e,'半艶')
     bar([x-d*.10,h+.10,z-w/2+.015],[x-d*.10,h+.10,z+w/2-.015],.05,0x2c2f31,'半艶')
   }
 }
 // 手すりは1基ごとに左右へ立てる。夢洲のホーム側は透明な板で、踏段側の足元に緑の線が光る。地上側は淡い緑の不透明な板。
 for(let j=0;j<count;j++)for(const k of [-1,1]){
   const z=z0+(j+.5)*width+k*.62
   if(id)along(z,.56,.66,.045,0xc9ccce,look(127,14))
   else if(y>6)along(z,.57,.68,.018,0xa6bcae,look(24))
   else along(z,.57,.68,.014,0x9fc2bd,'ガラス')
   along(z,.925,.024,.055,alu,'金属')
   along(z,.956,.040,.082,0x111214,look(26))
   if(!id&&y<6)along(z-k*.055,.243,.012,.012,0x18d886,lamp(2.1))
   for(const [x,h,d] of [[x0,y,1],[x1,low,-1]]){
     // 乗り口で折り返す手すり
     b.detail(arc,look(26),x-d*.395,h+.594,z,0x111214,d>0?0:Math.PI)
     b.detail(arc,'金属',x-d*.395,h+.594,z,alu,d>0?0:Math.PI,[.9,.9,.62])
   }
 }
}
// 階段。踏面と段鼻、蹴込、桁を分け、手すりは支柱と座金で留める。
function stair(b,id,r){
 const {box,bar,wire}=b,h=height(id,r.from),sign=Math.sign(r.to-r.from),dh=sign*.16
 const stone=id?0xa79f93:r.n===60?0x7b756f:0x8f8b86,face=id?0x7d766c:r.n===60?0x4d4845:0x565250
 const landing=r.n===60?15:12,depth=r.n===60?.309:.31,wood=id?alu:0xb27c3c,grip=id?'金属':look(30)
 // 地上へ上がる大階段は支柱も手すりと同じ色。
 const post=r.n===60?0xb2743a:alu,hold=r.n===60?look(38):'金属'
 for(let i=0;i<r.n;i++){
   const a=tread(r,i),end=i===r.n-1?r.b:tread(r,i+1),y=h+(i+1)*dh
   box((a+end)/2,y-.02,r.z,a-end,.04,r.w,stone,look(44,18,id?30:15,sign<0?1:2))
   box(a+(sign<0?.008:-.008),y+(sign<0?.06:-.10),r.z,.016,.12,r.w,face,id?look(58):look(50,2,15,255,0))
 }
 for(let i=0;i<r.n;i+=landing){
   const a=tread(r,i),c=a-landing*depth,y=h+i*dh,l=Math.hypot(landing*depth,landing*.16)
   box((a+c)/2,y+landing*dh/2-.17,r.z,l,.17,r.w,0x76716a,look(66,13),Math.atan2(dh*landing,c-a)+Math.PI)
   if(i+landing<r.n){
     const e=tread(r,i+landing)
     box((c+e)/2,y+landing*dh-.12,r.z,c-e+.05,.18,r.w,0x76716a,look(66,13))
   }
 }
 const rails=[r.z-r.w/2+.09,r.z+r.w/2-.09]
 for(const z of rails)for(let i=0;i<r.n;i+=landing){
   const a=tread(r,i),end=a-(landing-1)*depth,y=h+i*dh,next=tread(r,i+landing),edge=i+landing>=r.n?r.b:next
   for(const q of [.65,.92]){
     const d=q>.8?.042:.036
     bar([a,y+q,z],[end,y+landing*dh+q,z],d,wood,grip)
     bar([end,y+landing*dh+q,z],[edge,y+landing*dh+q,z],d,wood,grip)
   }
   // 支柱、手すりを受ける曲げ金物、床の座金とボルト
   for(let k=0;k<landing;k+=3){
     const u=a-(k+.5)*depth,v=y+(k+1)*dh,top=y+(k+.5)*depth/((landing-1)*depth)*landing*dh
     bar([u,v,z],[u,top+.60,z],.034,post,hold)
     for(const q of [.65,.92])bar([u,top+q-.05,z],[u,top+q,z],.016,alu,'金属')
     wire([u,top+.6,z],[u,top+.87,z],.022,post,hold)
     bar([u,v,z],[u,v+.008,z],.085,alu,'金属')
     for(const t of [-1,1])wire([u+t*.028,v+.008,z],[u+t*.028,v+.014,z],.01,0x7d8083,'金属')
   }
 }
 // 大階段と隣のエスカレーターの間に高い壁はない。階段の折れ線に沿う暗い腰板と、エスカレーター側の側板で段差だけを埋める。
 if(r.n===60){
   const band=(z,line,up,down,c,type)=>{
     for(let i=1;i<line.length;i++){
       const [p,q]=line[i-1],[u,v]=line[i]
       b.facet([p,q+up,z],[p,q-down,z],[u,v-down,z],c,type);b.facet([p,q+up,z],[u,v-down,z],[u,v+up,z],c,type)
     }
   }
   const line=[],z=r.z-r.w/2,flat=(r.a-r.b-52*.304)/2
   for(let i=0;i<r.n;i+=landing){const a=tread(r,i),y=h+i*dh;line.push([a,y],[a-landing*depth,y+landing*dh])}
   band(z-.007,line,.12,1.5,0x4a4742,look(52,1,30,30))
   band(z-.014,[[r.a,h],[r.a-flat,h],[r.b+flat,h-9.6],[r.b,h-9.6]],0,1.7,0xb9bcba,look(38))
   return
 }
 const top=Math.max(h,h+dh*r.n),mid=(r.a+r.b)/2,l=r.a-r.b
 const wall=id?0xc9c0b1:0x26292d,skin=id?look(40,1,60,45):look(20,1,80,60)
 for(const s of [-1,1]){
   const z=r.z+s*(r.w/2+.02)
   box(mid,top+.55,z,l,.92,.016,0xa5c4c4,'ガラス')
   box(mid,top+1.03,z,l,.03,.07,alu,'金属')
   box(mid,top+.06,z,l,.10,.07,alu,'梨地')
   for(let x=r.b+.06;x<r.a;x+=1.58)box(x,top+.53,z,.035,1.0,.05,alu,'金属')
   box(mid,top-2.88,z,l,5.74,.06,wall,skin)
   // 踏段の際の幅木
   for(let i=0;i<r.n;i+=landing){
     const a=tread(r,i),c=a-landing*depth,y=h+i*dh
     box((a+c)/2,y+landing*dh/2+.05,z-s*.035,Math.hypot(landing*depth,landing*.16),.10,.012,id?0x6d675e:0x54575a,'半艶',Math.atan2(dh*landing,c-a)+Math.PI)
   }
 }
 const x=dh<0?r.b:r.a
 box(x+(dh<0?-.02:.02),top+.55,r.z,.016,.92,r.w,0xa5c4c4,'ガラス')
 box(x+(dh<0?-.02:.02),top+1.03,r.z,.07,.03,r.w+.1,alu,'金属')
}
function hall(b,id,level,arc){
 const {box,bar,sheet,sign,facet}=b,y=height(id,level),ground=!id&&level===2
 const [start,end,w]=id?(level===2?[3,33,4.7]:[-57,51,4.7]):ground?[66,95,8.73]:[-75,80,8.73]
 const r=stairs[id].find(r=>Math.max(r.from,r.to)===level),l=end-start,m=(start+end)/2
 const holes=level===1?wells(id):[r]
 const tile=ground?look(42,1,30,30):id?look(30,1,30,30):look(26,1,45,45),stone=ground?0x9d978d:id?0x9b9284:0xa19d97
 const open=!id&&level===1
 const lay=(a,c,z0,z1)=>{
   if(c<=a||z1<=z0)return
   // 小口は開口の縁から2cm引き、蹴込や見切りの面と重ねない。
   box((a+c)/2,y-.15,(z0+z1)/2,c-a-.04,.26,z1-z0-.04,0x6f6b66,look(60))
   // 夢洲の改札階は、中央の明るい大判から壁際の暗い小割りへ3段に色が沈む。
   for(const [p,q,color,kind] of open?[[-w,-6.9,0x2f2e30,look(26,2,15,30)],[-6.9,-4.9,0x6e6862,look(27,1,60,15)],[-4.9,4.9,0xa3978a,tile],[4.9,6.9,0x6e6862,look(27,1,60,15)],[6.9,w,0x2f2e30,look(26,2,15,30)]]:[[z0,z1,stone,tile]]){
     const u=Math.max(z0,p),v=Math.min(z1,q)
     if(v>u)sheet((a+c)/2,y,(u+v)/2,c-a,v-u,color,kind,0,-half)
   }
 }
 if(ground){lay(r.a,end,-w,w);bank(b,r.a,r.b,y,-8.73,1.6225,4,id,arc,-.05)}
 else{
   for(const [a,c] of runs(start,end,holes))lay(a,c,-w,w)
   for(const q of holes){lay(q.b,q.a,-w,-q.w/2);lay(q.b,q.a,q.w/2,w)}
 }
 const top=ground?y+5.5:y+4.48,wall=id?0xcfc7b8:ground?0xbdbeb9:0x24272c
 const skin=id?look(36,1,60,45):ground?look(56,1,60,60):look(19,1,75,68)
 for(const s of [-1,1]){
   if(open&&s<0){
     // 左壁に大階段の吹き抜けへ抜ける実開口。壁際の見切りも横断させない。
     for(const [a,b] of [[start,court.from],[court.to,end]]){
       sheet((a+b)/2,(y+top)/2,court.wall,b-a,top-y,wall,skin)
       box((a+b)/2,y+.06,court.wall+.06,b-a,.12,.05,0x54585c,'梨地')
     }
     const x=(court.from+court.to)/2
     sheet(x,(y+court.head+top)/2,court.wall,court.to-court.from,top-y-court.head,wall,skin)
     // 両座標系の単精度丸めで境界に隙間が出ないよう、敷居の下に1 mm下げた受けを通す。
     sheet(x,y-.001,court.wall,court.to-court.from,.12,stone,tile,0,-half)
     box(x,y+.004,court.wall/2,.30,.008,-court.wall,0xe6ae2e,look(56,7,0,0,0))
     box((x+69.5)/2,y+.004,0,x-69.5,.008,.30,0xe6ae2e,look(56,7,0,0,0))
   }else{
     sheet(m,(y+top)/2,s*(w-.05),l,top-y,wall,skin,s>0?Math.PI:0)
     box(m,y+.06,s*(w-.07),l,.12,.05,0x54585c,'梨地')
   }
 }
 if(!ground)for(const [x,a] of [[start+.06,half],[end-.06,-half]])sheet(x,y+2.24,0,2*w,4.48,id?0xc5bdae:0x2b2e33,skin,a)
 // 大階段のある吹抜けは、改札階の床から地上まで淡い大判の壁が続く。
 // 改札口の上の正面も同じ外の明るさを受ける。
 if(ground){
   entrance(b,y);for(const s of [-1,1])sheet(82,12.705,s*8.58,28,13.89,0xc9cac7,look(52,1,60,60),s>0?Math.PI:0)
   box(68,15.22,0,.2,10.62,17.46,0xc4c4be,look(52,1,60,60));box(68.13,12.53,0,.13,1.95,17.42,white,'半艶')
   sign(68.205,12.6,0,3.75,1.2,half,'ACN','#f4f6f7','#144283',{px:120})
 }
 if(id){
   // 中間階・改札階の天井。灯具は通路と平行に2列。
   const plain=look(44,1,60,60),pale=0xd2ccc0
   for(const [a,c] of runs(start,end,level===1?[{a:27,b:14}]:[]))sheet((a+c)/2,y+4.35,0,c-a,2*w,pale,plain,0,half)
   if(level===1){
     // 改札階へ上がる階段の開口。両脇の天井、手前の下がり壁、高い側の下をふさぐ壁。
     const q=stairs[1][1],u=q.w/2+.05
     for(const s of [-1,1])sheet((q.a+q.b)/2,y+4.35,s*(w+u)/2,q.a-q.b,w-u,pale,plain,0,half)
     box(q.a+.03,y+5.05,0,.06,1.40,q.w+.1,wall,skin);box(q.b-.03,y+2.86,0,.06,5.72,q.w+.1,wall,skin);box(q.b-.066,y+.06,0,.012,.12,q.w+.1,0x54585c,'梨地')
   }
   for(let x=start+.2;x<end-1.4;x+=1.8)for(const z of [-2.44,2.44]){
     box(x+.75,y+4.33,z,1.5,.03,.112,0xfffaf0,'灯');box(x+.75,y+4.341,z,1.54,.02,.16,0xe9e7e0,'半艶')
   }
 }else if(!ground){
   // 茶灰色の金属の折り面天井。6mごとの灯りの線が谷になり、間の面は不ぞろいに持ち上がる。
   const any=(i,j)=>Math.abs(Math.sin(i*12.99+j*78.23)*4375.85)%1,skin=look(117)
   const knot=(i,j)=>{
     const q=any(i,j),odd=i%2,x=-76+3*i,inner=j>0&&j<4
     return [Math.max(start,Math.min(end,x+(odd?(q-.5)*1.7:0))),y+(x>57?4.21+.04*q:odd?4.28+(inner?.42:.16)*q:4.12+.05*q),[-w,-4.4,0,4.4,w][j]+(inner?(any(j,i+3)-.5)*2.2:0)]
   }
   for(let i=0;i<52;i++)for(let j=0;j<4;j++){
     const a=knot(i,j),c=knot(i,j+1),d=knot(i+1,j+1),e=knot(i+1,j),k=any(i+5,j+9),tone=n=>[0xb3a699,0xa3978b,0xbdb0a3,0x978b80][Math.floor((k*7+n)%4)]
     if(k<.5){facet(a,c,d,tone(0),skin);facet(a,d,e,tone(1),skin)}else{facet(a,c,e,tone(0),skin);facet(c,d,e,tone(2),skin)}
   }
   // 元の天井の端から券売機側まで灯具をつなぐ。
   for(const x of [68,74])box(x,y+3.98,0,.076,.05,16.98,0xfffaf0,'灯')
   for(const z of [-6.4,-2.6,2.6,6.4])box(63.97,y+4.16,z,.12,.20,.16,0x24272b,'半艶')
 }
 if(open){
   for(let x=-71;x<68;x+=9)for(const z of [-5.8,5.8]){
     // 昇降口と改札のまわりは暗い金属の板で包んだ角柱、離れた所はホームと同じ石目の丸柱。
     if(x>55||holes.some(r=>x>r.b-4&&x<r.a+4)){box(x,y+2.22,z,.62,4.36,.62,0x4a4743,look(138,14));box(x,y+.04,z,.65,.08,.65,0x3a3835,'梨地')}
     else{bar([x,y,z],[x,y+4.4,z],.8,0x4b4a4c,look(57,5));bar([x,y,z],[x,y+.055,z],.83,0x55585b,'梨地')}
   }
   for(let x=-70;x<66;x+=6){
     for(const z of x>=3.7&&x<59?[-8.46]:[-8.46,8.46]){box(x,y+1.984,z,.068,3.97,.05,0xfffaf0,'灯');for(const k of [-1,1])box(x+k*.05,y+1.984,z,.02,3.97,.07,0x2b2e32,'半艶')}
     box(x,y+3.99,0,.076,.05,16.98,0xfffaf0,'灯')
     box(x,y+4.03,0,.13,.05,17,0x2b2e32,'半艶')
     if(x>=3.7&&x<59)box(x,y+3.87,8.462,.068,.296,.05,0xfffaf0,'灯')
   }
 }
 if(id&&level===1){
   for(let x=-53;x<48;x+=6)for(const k of [-1,1]){
     bar([x,y,k*3.6],[x,y+4.35,k*3.6],.48,0xeceae4,look(16,0,0,0,0));bar([x,y,k*3.6],[x,y+.12,k*3.6],.5,0x4a4a48,'半艶')
     box(x+3,y+1.12,k*4.42,5.99,2.02,.02,0x96b4b4,'ガラス');box(x+3,y+2.16,k*4.41,5.99,.07,.07,alu,'金属')
     box(x+3,y+1.98,k*4.40,5.99,.10,.02,0x2986ae,'半艶');box(x+3,y+.07,k*4.41,5.99,.14,.07,alu,'梨地')
     box(x,y+1.075,k*4.43,.06,2.15,.05,alu,'金属')
   }
   box(-3,y+.004,2.35,97,.008,.30,0xf6c81c,look(56,7,0,0,0))
 }
 if((!id&&level===1)||(id&&level===2))gateRow(b,id,y)
}
// 地上の大屋根。
function entrance(b,y){
 const {box,bar}=b,at=j=>20.26-j*j*.092
 for(let j=-5;j<5;j++){
   const a=at(j),c=at(j+1)
   box(81.5,(a+c)/2+.081,1.74*(j+.5),27,.098,Math.hypot(1.74,c-a)+.01,0xf1f2f0,'半艶',0,-Math.atan((c-a)/1.74))
   for(let x=68;x<95;x+=3)bar([x,a,1.74*j],[x,c,1.74*(j+1)],.136,white,'半艶')
 }
}
// ホームから見えるエスカレーターの囲い。乗り口の側は開き、上がるほど壁と桁で閉じる。
// 壁は2枚合わせ。内張りは昇降路の、外張りはホームの灯りを受ける。
function enclose(b,root,id,r,arc){
 const {box,bar,sign}=b,m=(r.a+r.b)/2,l=r.a-r.b-.02,low=r.b+4.3,edge=id?alu:0x5e5c57
 const sides=[[b,-.0175,id?0xcbc2b3:0xbcbcc3,id?look(38,1,60,45,0):look(44,1,75,68,0)],[root,.0175,id?0xcbc2b3:metal,id?look(38,1,60,45,0):look(138,14,0,0,0)]]
 bank(b,r.a,r.b,5.76,-r.w/2,r.w/r.count,r.count,id,arc,.025,r.up)
 for(const s of [-1,1]){
   const z=s*(r.w/2+.06)
   for(const [g,o,c,k] of sides){
     g.box(m,4.34,z+s*o,l,2.56,.035,c,k);g.box((low+r.a)/2,1.53,z+s*o,r.a-low,3.06,.035,c,k)
   }
   root.box(low+.02,1.53,z,.05,3.06,.10,edge,'梨地')
   root.box((r.b+low)/2,3.05,z,low-r.b,.03,.10,edge,'梨地')
   // 夢洲の乗り口は、床から天井までの太い金属の柱形で両脇を締める。
   if(!id)root.box(r.b+.385,1.975,s*(r.w/2+.07),.93,3.95,.11,0x57554f,look(136,14))
   box(m,6.305,z,l,.99,.016,0xa5c4c4,'ガラス');box(m,6.80,z,l,.03,.07,alu,'金属');box(m,5.82,z,l,.10,.07,alu,'梨地')
   for(let x=r.b+.06;x<r.a;x+=1.49)box(x,6.28,z,.035,1.0,.05,alu,'金属')
   root.box((low+r.a)/2,.07,z+s*.04,r.a-low,.14,.012,0x54575a,'梨地')
 }
 box(r.b-.02,6.305,0,.016,.99,r.w,0xa5c4c4,'ガラス');box(r.b-.02,6.80,0,.07,.03,r.w+.1,alu,'金属')
 if(!r.z){
   box(r.b-.07,3.04,0,.212,.42,r.w+.12,0x24272b,'半艶')
   sign(r.b-.18,3.04,0,r.w-.06,.36,-half,id?'改札・ニュートラム':'出口　1','#f8d24d','#132229',{power:.95,px:72})
   bar([r.b-.18,3.26,-r.w/2],[r.b-.18,3.26,r.w/2],.03,alu,'金属')
 }
 // 夢洲は点字ブロックから乗り口まで金属の床板が続き、各基の正面に溝が入る。
 if(!id){
   root.box(r.b-.275,.003,0,.53,.006,r.w+.28,0x97989b,look(140,14))
   for(let j=0;j<r.count;j++)root.box(r.b-.275,.0065,-r.w/2+(j+.5)*r.w/r.count,.53,.005,1.0,0x9da2a4,look(138,3,10,12,2))
 }
}
// 組立は途中で区切れる。呼び出し側が1段ずつ進める。
export function* station(group,id,shared){
 const len=id?61:79,names=id?['コスモホーム','コスモ中間','コスモ改札','コスモ昇降']:['夢洲ホーム','夢洲改札','夢洲地上','夢洲昇降']
 const root=group(undefined,names[0],id?1:0)
 const middle=group(root.object,names[1],id?4:3),upper=group(root.object,names[2],id?4:6),lift=group(root.object,names[3],7)
 const areas=[[root,0],[middle,5.76],[upper,id?11.52:15.36],[lift,0]]
 const arc=new T.TorusGeometry(.362,.03,8,14,Math.PI);arc.rotateZ(-half);arc.scale(1,1,1.35)
 const panels=boards(root,middle,upper,id)
 edgeDoors(root,id);platform(root,id,len);railway(root,len);opposite(root,id,len);columns(root,id)
 yield
 if(id)cosmoCeiling(root,len);else yumeCeiling(root,len)
 for(const s of [-1,1])for(const x of id?[-44,-19,6,31,53]:[-44,-19,31,53])directionSign(root,x,id,s)
 if(id)for(const x of [-40,-24,24])if(free(id,x,.3)){
   root.bar([x,0,0],[x,4,0],.5,0xeceae4,look(15,0,0,0,0));root.bar([x,0,0],[x,.13,0],.525,0x3c3b39,'半艶')
 }
 for(const r of stairs[id]){
   if(!id&&r.from===2)continue // 大階段・屋根・外景は会場の実形状を使う
   stair(r.to+r.from>1?middle:lift,id,r)
   if(r.to+r.from===1)for(const s of [-1,1])root.box((r.a+r.b)/2,id?2:1.975,r.z+s*(r.w/2+.06),r.a-r.b,id?4:3.95,.02,id?0xc9c0b1:metal,id?look(40,1,60,45):look(138,14))
 }
 for(const r of banks[id]){
   if(r.z)for(const g of [lift,root])g.frame([0,0,r.z],[1,0,0],[0,1,0],[0,0,1])
   enclose(lift,root,id,r,arc)
   if(r.z)for(const g of [lift,root])g.frame()
 }
 // 階段とエスカレーターの高い側は、床から天井までの壁で下の空きを閉じる。
 const ends=id?[...banks[1].map(r=>[r.a,1,r.w+.2]),[34,-1,3.2]]:yumeWells.map(r=>[r.a,1,r.w+.1])
 for(const [x,out,w] of ends){
   root.box(x+out*.03,id?2:1.975,0,.06,id?4:3.95,w,id?0xb3ab9d:metal,id?look(38,1,60,45):look(138,14))
   root.box(x+out*.066,.07,0,.012,.14,w,0x54575a,'梨地')
 }
 yield
 hall(middle,id,1,arc);if(id)hall(upper,id,2,arc)
 for(const x of id?[47.3]:[39.7,-53.3]){
   root.box(x,2.773,0,.21,.50,3.13,0x24272b,'半艶')
   for(const d of [-1,1])root.sign(x+.109*d,2.77,0,3.07,.448,half*d,id?'改札・ニュートラム':'出口　1','#f1cc47','#14181d',{power:.95,px:80})
   for(const z of [-1.2,1.2])root.bar([x,3.02,z],[x,id?4:3.95,z],.03,alu,'金属')
 }
 middle.finish();upper.finish();lift.finish()
 root.finish()
 function display(t,s,h){
   panels(t,s,h)
   // 改札の上の表示は12秒周期で青と白を行き来し、天井と床へ映る。
   if(!id&&s.level===1){
     const v=t%12,bright=v>=3&&v<6||v>=11
     shared.show.value.set(...(bright?[.8,.72,1]:[.12,.24,1]),shared.show.value.w)
   }
 }
 return {root:root.object,display,areas,
   // ホームにいる間は改札階を、改札階にいる間は地上階とホームを、開口の近くを除いて描かない。
   see(s){
     const near=wells(id).some(r=>s.x>r.b-26&&s.x<r.a+26)
     const lower=s.level===0||!!s.ramp&&(s.ramp.to===0||s.ramp.from===0)
     middle.object.visible=!lower||near||!!s.ramp
     upper.object.visible=s.level===2||!!s.ramp&&!(s.ramp.to===0||s.ramp.from===0)||s.level===1&&s.x>(id?-20:20)
   },
   hour(h){
     return id?1:1-Math.min(1,Math.max(0,(h-17.2)/2.1))
   }}
}
const wells=id=>id?[stairs[1][0],...banks[1]]:yumeWells
