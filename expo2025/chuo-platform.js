import {look,lamp} from './chuo-build.js'
import {free} from './chuo-architecture.js'
import {outline} from './chuo-parts.js'
import {banks,cars,doors,edge,posts,stairs,track} from './chuo-trip.js'

const half=Math.PI/2,alu=0xb9bdc0,ink=0x15171a,lemon=0xf6c81c
const flat=-half
// 床。中央の大判と縁の細長いタイル、黄色い誘導、乗車位置の印刷を高さの差まで分ける。
export function platform(b,id,len){
 const {box,sheet}=b
 const main=id?look(30,1,30,30):look(27,1,60,43),rim=id?look(33,2,15,30):look(24,2,15,30)
 sheet(0,0,0,2*len,5.16,id?0x8f867b:0xa3978a,main,0,flat)
 for(const s of [-1,1]){
   sheet(0,0,s*3.76,2*len,2.36,id?0x857d74:0x2c2d30,rim,0,flat)
   box(0,-.012,s*4.965,2*len,.03,.07,id?0xaaa69c:0x6d6f70,'梨地')
   box(0,-.60,s*4.96,2*len,1.14,.08,0x5b5956,look(78,13))
   box(0,-.045,s*4.99,2*len,.05,.10,0x3b3c3d,'梨地')
   guide(b,id,s,len)
 }
 for(const t of [-1,1])box(len*t,2.05,0,.16,4.2,9.9,id?0xb7b0a4:0x1c1e21,id?look(48,1,60,45):look(20,1,80,60))
}
// 点字ブロック。直線は線状、扉前と折れ点は点状にし、階段とエスカレーターの前まで枝を延ばす。
function guide(b,id,s,len){
 const {box}=b,end=57.8
 const bar=look(56,7,0,0,0),cross=look(56,8,0,0,0),dot=look(56,6,0,0,0)
 const tile=(x,z,w,d,l)=>box(x,.0035,z,w,.007,d,lemon,l)
 let prev=.15-end
 for(const x of doors.slice().sort((p,q)=>p-q)){
   tile((prev+x-1.5)/2,s*4.2,x-1.5-prev,.3,bar)
   tile(x,s*4.05,3,.6,dot)
   prev=x+1.5
 }
 tile((prev+end-.15)/2,s*4.2,end-.15-prev,.3,bar)
 for(const t of [-1,1]){
   tile(t*end,s*4.2,.3,.3,dot);tile(t*end,s*2.1,.3,3.9,cross)
 }
 const foot=id?[[48.6,0],[3.0,0],[-16.8,0]]:[[39.3,0],[3.3,0],[-52.8,0]]
 for(const [x] of foot){
   // 扉前の点状ブロックに当たる枝は、その手前で止める。
   const q=doors.some(d=>Math.abs(d-x)<1.65)?3.75:4.05
   tile(x,s*(q+.15)/2,.3,q-.15,cross);if(s>0)tile(x,0,.3,.3,dot)
 }
 // 乗車位置。両側の線と矢じり、番号を印刷した丸。
 const paint=id?0xc9c4ba:0xc4c6c7,p=look(52,0,0,0,0)
 for(const x of doors){
   const z=s*3.40
   for(const t of [-1,1]){
     box(x+t*.86,.0015,z,.045,.003,.74,paint,p)
     box(x+t*1.13,.0015,z+s*.04,.045,.003,.62,paint,p)
     box(x+t*.088,.0015,z+s*.21,.235,.003,.046,paint,p,0,0,t*s*.72)
   }
   box(x,.0015,z,.05,.003,.46,paint,p)
 }
}
// 軌道。頭だけ光るレール、締結具、覆いの付いた第三軌条、道床の溝。
export function rails(b,x0,x1,z,s,pitch=.65,station=false){
 const {box,sheet,bar}=b,l=x1-x0,m=(x0+x1)/2,rust=0x4f3a2d
 // 400系の車軸中心から半径を引いた踏面に合わせる。駅と隧道でレールの断面をそろえる。
 const top=-.745-.80/2,bed=top-.155,bank=-1.185,foot=station?bed:bank
 // 駅は第三軌条の脚まで平ら。隧道では底板の外から立ち上げ、脚を円形の覆工に埋めない。
 const pad=.75+.33/2,inside=1.27-.16/2,outside=1.27+.16/2
 const seat=station?outside:pad,shoulder=station?1.50:inside,run=shoulder-seat,rise=bank-bed
 const stone=0x4a4744,finish=look(82,13),end=station?1-.10/2:0
 const base=(y,u,w,tilt=flat,len=l)=>sheet(m,y,u,len,w,stone,finish,0,tilt)
 base(bed,z,2*pad)
 box(m,bed+.005,z,l,.02,.42,0x2c2b2a,look(60,13))
 for(const t of [-1,1]){
   base((bed+bank)/2,z+t*(seat+shoulder)/2,Math.hypot(run,rise),flat-t*Math.atan2(rise,run),l-2*end)
   base(bank,z+t*(shoulder+1.65)/2,1.65-shoulder)
   if(station){
     base(bed,z+t*(pad+outside)/2,outside-pad,flat,l-2*end)
     // 駅端の支持脚より先だけで隧道の断面につなぎ、覆工の端面に重なる壁を作らない。
     for(const [x,u] of [[x0,x0+end],[x1,x1-end]]){
       const a=[x,bed,z+t*pad],h=[x,bank,z+t*inside],c=[u,bank,z+t*shoulder],d=[u,bed,z+t*outside]
       b.facet(a,h,c,stone,finish);b.facet(a,c,d,stone,finish)
       b.facet(a,d,[u,bed,z+t*pad],stone,finish);b.facet(h,[x,bank,z+t*shoulder],c,stone,finish)
     }
   }
   const u=z+t*.75
   box(m,top-.006,u,l,.012,.056,0xcfd0cd,look(116,0,0,0,0))
   box(m,top-.028,u,l,.036,.066,0x6a5546,look(150,0,0,0,4))
   box(m,top-.082,u,l,.08,.017,rust,look(70,0,0,0,0))
   box(m,top-.128,u,l,.016,.127,rust,look(70,0,0,0,0))
   // 最後尾が隠れた先では個々の締結具を省く。軌条と道床は途切れさせない。
   const detailEnd=station?Math.min(x1,95.65):x1
   for(let x=x0+pitch/2;x<detailEnd;x+=pitch){
     box(x,top-.144,u,.17,.022,.33,0x3b3a38,look(66))
     for(const k of [-1,1])box(x,top-.116,u+k*.088,.075,.03,.05,0x2c2a29,look(150))
   }
 }
 const v=z+s*1.27,head=top+.015
 box(m,top+.055,v,l,.085,.062,0x74655a,look(136))
 box(m,top+.168,v,l,.022,.24,0xb9b1a0,look(58))
 box(m,top+.125,v+s*.112,l,.09,.018,0xb9b1a0,look(58))
 for(let x=x0+1;x<x1;x+=3){
   box(x,(foot+head)/2,v,.10,head-foot,.16,0x5d5a57,look(66));bar([x,top+.010,v],[x,top+.045,v],.07,0x7b3f2b,'艶')
   box(x,top+.09,v+s*.10,.05,.17,.02,0x4a4b4c,'梨地');box(x,top+.182,v,.05,.012,.25,0x8e887b,look(58))
 }
 for(const k of [0,1])bar([x0,-1.15+k*.06,z+s*1.52],[x1,-1.15+k*.06,z+s*1.52],.05,k?0x2b2c2d:0x3d3f41,'半艶')
}
export function railway(b,len){
 for(const s of [-1,1]){
   // コスモスクエアの引上げ側。切替時の先頭車軸まで道床を続ける。場外の延長は運転模型のための補間。
   rails(b,-len,len===61?202.25:len,s*track,s,.65,true)
   // 壁際の既存の板は道床の肩から外端まで。底板や支持脚の上を横切らせない。
   const start=track+1.50
   b.sheet(0,-1.195,s*(start+8.40)/2,2*len,8.40-start,0x403e3b,look(82,13),0,flat)
 }
}
// 可動柵の固定部、端部の防護柵、扉。扉と戸閉め表示灯は番号だけを付け、描画側が開閉と点灯を受け持つ。
export function edgeDoors(b,id){
 const {box,bar,sign}=b
 const body=id?0xcac5ba:0x141518,skin=id?look(31):look(10),dark=id?0x5a5c5d:0x222427
 const signal=look(60,31,0,0,0)
 // 笠木は線路側とホーム側へ傾く三角屋根形。長さだけを変えて共用し、端の面は同じ断面のまま緑に塗る。
 const roof=outline([[-.1075,0],[.1075,0],[0,.05]],1).rotateY(half)
 const cap=outline([[-.103,.03],[.103,.03],[.103,1.264],[0,1.313],[-.103,1.264]],.012)
 for(const s of [-1,1]){
   const z=s*4.91,f=s*-1
   const list=doors.slice().sort((p,q)=>p-q)
   let prev=-56.6
   for(const [i,x] of [...list,57.9].entries()){
     const l=x-1.3-prev,m=prev+l/2
     box(m,.665,z,l-.012,1.21,.19,body,skin)
     box(m,.045,z,l,.09,.205,dark,'梨地')
     b.detail(roof,look(128,14),m,1.268,z,alu,0,[l,1,1])
     box(m,1.259,z,l,.02,.222,alu,look(124))
     for(const k of [-1,1])box(m,1.240,z+k*.0965,l,.006,.006,0x08090a,'')
     for(const t of [-1,1]){
       const u=m+t*(l/2-.006)
       box(u,.665,z,.02,1.19,.202,id?0x1f9b52:0x2a2c2f,id?look(24):'梨地')
       if(l<1)continue
       const d=m+t*(l/2-.17)
       box(m+t*(l/2-.36),.66,z+f*.0955,.006,1.16,.004,0x050607,'')
       for(const h of [.18,1.13])bar([d,h,z+f*.094],[d,h,z+f*.100],.022,0x77797b,'金属')
       sign(d,.985,z+f*.0965,.235,.30,s>0?Math.PI:0,'柵の案内'+id,id?'#efece2':'#15171a','#fff',{px:120,rough:id?34:14,art:(p,w,h)=>{
         p.rect(0,0,w,h,id?'#dcd7cb':'#121417')
         const c=id?'#3a3e41':'#cfd3d4'
         for(let k=0;k<3;k++)p.rect(w*.14,h*(.10+k*.085),w*(k===1?.44:.62),h*.028,c)
         for(let k=0;k<3;k++){
           const u=w*(.22+k*.28),v=h*.78,r=w*.105
           p.disc(u,v,r,'#fff');p.ring(u,v,r,w*.034,'#cc2b30');p.line('#cc2b30',w*.03,[u-r*.66,v-r*.66],[u+r*.66,v+r*.66])
         }
       }})
     }
     if(l>1){
       // 号車。停止位置の案内と同じ番号を固定部の中央寄りに置く。
       for(const [t,k] of [[-1,i-1],[1,i]]){
         if(k<0||k>=list.length)continue
         const at=list[k],n=cars.findIndex(c=>Math.abs(at-c)<9.3)+1
         sign(m+t*(l/2-.17),.795,z+f*.0968,.22,.085,s>0?Math.PI:0,n+'号車',id?'#dcd7cb':'#121417',id?'#23272a':'#f2f5f5',{px:36,rough:id?34:14})
       }
     }
     prev=x+1.3
     if(i===list.length)break
     for(const t of [-1,1]){
       const g=b,px=x+t*.65
       b.move(7)
       // 扉は枠とガラス。下のけ込みと縦框を分け、召合せに戸当りのゴムを付ける。
       g.box(px,.17,z,1.285,.27,.042,id?0xaeb1b2:body,id?look(128,14):skin)
       g.box(px,1.205,z,1.285,.13,.042,id?0xaeb1b2:body,id?look(128,14):skin)
       for(const k of [-1,1])g.box(px+k*.595,.72,z,.095,.84,.042,id?0xaeb1b2:body,id?look(128,14):skin)
       g.box(px,.722,z,1.1,.84,.012,id?0xb9cfcb:0x1d2629,look(id?26:120,0,0,0,0,'ガラス'))
       for(const k of [-1,1])g.box(px,.722+k*.415,z+f*.012,1.1,.014,.02,id?0x7f8486:0x2c2e31,'金属')
       g.box(px,1.284,z,1.288,.032,.066,alu,look(128,14))
       g.box(x+t*.014,.70,z,.026,1.13,.056,0x0b0c0d,look(70))
       g.box(x+t*.034,.70,z+f*.022,.012,1.12,.006,0xd8b63f,look(40))
       g.sign(px-t*.33,1.04,z+f*.008,.17,.10,s>0?Math.PI:0,'開閉注意'+id,'#eceae3','#333',{px:52,rough:26,art:(p,w,h)=>{
         p.rect(0,0,w,h,'#eceae3');p.path('#e3b31d',[w*.2,h*.16],[w*.08,h*.62],[w*.32,h*.62]);p.rect(w*.19,h*.30,w*.022,h*.2,'#222')
         for(let k=0;k<3;k++)p.rect(w*.42,h*(.2+k*.2),w*(k===2?.3:.46),h*.075,'#55595b')
         p.rect(w*.08,h*.8,w*.8,h*.05,'#b9bab6')
       }})
       b.move(0)
       // 戸閉め表示灯。扉ごとに笠木の上と、ホーム側の小窓に出る。
       b.detail(roof,'黒艶',x+t*1.42,1.274,z,0x17191b,0,[.17,1,1])
       b.detail(roof,signal,x+t*1.42,1.282,z,0xffffff,0,[.135,1,.6]);box(x+t*1.42,1.19,z+f*.097,.10,.018,.006,0xffffff,signal)
       box(x+t*1.42,1.19,z+f*.0935,.15,.06,.008,0x0c0d0e,'黒艶')
     }
     box(x,.006,s*4.80,2.59,.02,.30,0x8b8c8b,look(136,3,3,5,2))
     box(x,.018,s*4.955,2.59,.008,.03,0xe0b935,look(50))
   }
   // 端部。緑の小口と、そのホーム側の角から続く磨いた太い手すりと縦格子。
   for(const t of [-1,1]){
     const a=56.6,c=id?60.6:78.4,m=t*(a+c)/2,v=z+f*.062
     bar([t*a,1.235,v],[t*c,1.235,v],.078,0xd3d6d7,'鏡面')
     box(m,.075,v,c-a,.05,.06,id?0x9da0a1:0x55595c,'金属')
     for(let x=a+.14;x<c;x+=.14)box(x*t,.65,v,.012,1.12,.042,0xa9adaf,'金属')
     for(let x=a+.02;x<c;x+=2.1)box(x*t,.63,v,.05,1.2,.055,0xa9adaf,'金属')
     b.detail(cap,look(30),t*56.608,0,z,0x16a857,t*half)
   }
 }
}
// 改札機。長い胴の両端に表示、上面に読取部、通路の扉は開いて胴の脇へ収まる。
export function gateRow(b,id,y){
 const {box,bar,sheet,sign}=b,x=id?5.1:62,n=id?3:8,pitch=id?1.36:1.02
 for(let j=-n;j<n;j++){
   const z=(j+.5)*pitch
   box(x,y+.47,z,1.66,.82,.30,0x8b9196,look(130,14))
   box(x,y+.05,z,1.70,.10,.34,ink,'')
   box(x,y+.895,z,1.70,.045,.335,0xc4c8ca,look(126,14))
   for(const t of [-1,1]){
     box(x+.72*t,y+.60,z,.30,.60,.322,0x30363c,'半艶')
     box(x+.55*t,y+.928,z,.40,.035,.285,0x14181b,'黒艶',t*-.06)
     bar([x+.55*t,y+.945,z],[x+.55*t,y+.953,z],.172,0x2a83c9,look(214))
     box(x+.872*t,y+.60,z,.014,.52,.29,0x0d1012,'黒艶')
     if(!id){
       for(const k of [-1,1])box(x,y+.50,z+.152*k,1.40,.014,.006,0x3f86ff,look(214))
       box(x+t*.882,y+.42,z,.008,.016,.27,0x388dfa,look(214))
     }
     for(const k of [-1,1])box(x+.10*t,y+.74,z+.16*k,.80,.10,.014,id?0xe8a92f:0x2f3f48,look(22))
     // 開いて胴の脇へ収まった通路の扉
     for(const k of [-1,1])box(x+.16*t,y+.58,z+k*.160,.045,.21,.022,id?0xd8dedd:0xcfd8da,look(26,0,0,0,0,'ガラス'))
   }
 }
 if(!id){
   for(let j=0;j<16;j++)box(x-2.7+j*.344,y+4.112,0,.337,.113,16.91,j%2?0x9ba1a7:0xaab0b7,look(126),j%2?.06:-.06)
   for(const k of [-1,1])box(x+k*2.34,y+4.04,0,.07,.02,16.787,0xfffaf0,'灯')
 }else{
   for(const z of [-3.94,3.94])bar([x,y,z],[x,y+4.28,z],.597,0xeceae4,look(16,0,0,0,0))
   for(let k=-3;k<=3;k++){
     box(3.66,y+2.007,k*1.278,.02,3.996,1.262,0xb1babc,'ガラス')
     box(3.61,y+1.985,k*1.278+.639,.067,3.966,.057,alu,'金属')
   }
 }
 for(const s of [-1,1]){
   const msg=id?'東改札':s>0?'C　中央線　↓':'出口　1　↑'
   sign(x+.158*s,y+2.648,0,3.87,.51,half*s,msg,s>0&&!id?'#16352a':'#f4cc4e',s>0&&!id?'#fff':'#231e18',{power:.92,px:80})
 }
 box(x,y+2.65,0,.3,.54,4.02,0x24272b,'半艶')
 for(const z of [-1.58,1.58])bar([x,y+2.92,z],[x,y+4.036,z],.035,alu,'金属')
 box(x,y+.004,0,id?6:15,.008,.3,lemon,look(56,7,0,0,0))
}
