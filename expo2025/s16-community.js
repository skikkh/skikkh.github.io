import {cotton} from './s16-indigo.js'
// ハンガリー館3階。催事時だけ、親が kit の通常の描画バッチに追加する。
// 座標は MISKA の a,b（m）、angle は +a から +b へのラジアン。
// 位置未確認の部分は指定しない。床・通行判定・案内・開閉・emit は親が管理。
// あしれ nbe16e3aac556（テラス、制作卓近景）、Orika n257dbf2a300b（室内、籠）。
import {F3} from './s16-miska-plan.js'

const steel=0x27262b, birch=0xe2b477, edge=0xb5804c
const sides=[-1,1]

// 手前（+b）が背。座から背へ連続する成形合板。屋外だけ背が細くなる。
export function chair(q,outside){
 const {K,mobile}=q, wood=outside?0xc38959:birch
 // 奥行、高さ、半幅。曲がりの外側に板厚を取る。
 const rows=[[-.21,.444,.193],[-.192,.45,.209],[.135,.45,.204],
  [.169,.458,outside?.134:.198],[.187,.484,outside?.091:.194],
  [.193,.53,outside?.077:.19],[.215,.746,outside?.071:.205],
  [.219,.784,outside?.071:.189]]
 const strips=rows.map(([z,h,w],i)=>{
  const p=rows[Math.max(0,i-1)],r=rows[Math.min(rows.length-1,i+1)]
  const dz=r[0]-p[0],dh=r[1]-p[1],t=.011/Math.hypot(dz,dh)
  return [[-w,F3+h,z],[w,F3+h,z],[w,F3+h-dz*t,z+dh*t],[-w,F3+h-dz*t,z+dh*t]]
 })
 for(let i=1;i<strips.length;i++){
  const a=strips[i-1],b=strips[i]
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   q.face(a[j],b[j],b[k],a[k],j%2?edge:wood,K.oak)
  }
 }
 q.face(...strips[0],edge,K.oak)
 q.face(...strips[strips.length-1].slice().reverse(),edge,K.oak)
 const tube=(points,r)=>q.path(points.map(([x,y,z])=>[x,F3+y,z]),r,steel,K.metal,mobile?4:7)
 for(const s of sides){
  const x=s*.17
  if(outside){
   tube([[s*.203,.014,-.184],[x,.44,-.145],[x,.44,.142],[s*.204,.014,.195]],.014)
   tube([[x,.436,.142],[s*.23,.704,.148],[s*.224,.749,.17],[s*.19,.779,.203],
    [s*.136,.79,.22],[0,.79,.22]],.013)
  }else{
   tube([[x,.441,-.135],[s*.201,.027,-.194],[s*.201,.009,-.173],
    [s*.201,.009,.205],[s*.201,.027,.222],[x,.441,.135]],.009)
  }
 }
}

// 6月のテラス写真。卓中心基準、対面する二席分。欄干は別の基準線で置く。
function terrace(q){
 const y=F3+.74
 q.plank(-.36,.36,y-.04,y,-.36,.36,0x995e45)
 q.limb([0,F3,0],[0,y-.04,0],.045,.045,steel,q.K.metal,q.mobile?6:10)
 for(const s of sides)q.at(0,s*.53,s>0?0:Math.PI,()=>chair(q,true))
}

// 8月の長卓の手前側。通路側から奥を -b に見る。室の外形や卓の総数は決めない。
function workshop(q){
 cotton(q)
 const y=F3+.73,{K,mobile}=q
 q.cushion(-.4,.4,y-.032,y,-.9,.9,.014,0xe9c895,K.oak)
 q.flat(-.386,.386,-.886,.886,y-.032,edge,K.oak,-1)
 for(const s of sides){
  q.limb([0,F3,s*.67],[0,y-.032,s*.67],.034,.034,0x88847c,K.satin,mobile?6:10)
  for(const b of [-.42,.42])q.at(s*.55,b,-s*Math.PI/2,()=>chair(q,false))
 }
 // 卓上の浅い籠。縁の巻きと内壁、底。中身と型紙は回ごとに異なるため省略。
 for(const [x,z,r] of [[.05,.31,.078],[.224,.31,.082],[-.15,-.53,.117]]){
  const h=y+.056
  q.lathe(x,z,[[y,r*.75],[h-.008,r],[h,r],[h+.002,r-.005],
   [h-.006,r-.009],[y+.008,r*.69]],0xc69b65,16,K.woven)
  // 底は中心で辺が潰れないよう三角形に分ける。分割数は kit.lathe と合わせる。
  const n=mobile?12:16
  const point=i=>[x+r*.69*Math.cos(2*Math.PI*i/n),y+.008,z+r*.69*Math.sin(2*Math.PI*i/n)]
  for(let i=0;i<n;i++)q.face([x,y+.008,z],point(i+1),point(i),null,0xb88c58,K.woven)
  if(!mobile)for(let j=1;j<=4;j++){
   const v=y+j*.01,w=r*(.75+.25*j/4.8)
   q.lathe(x,z,[[v-.002,w],[v,w+.002],[v+.002,w+.0015]],0xa8794e,16,K.woven)
  }
 }
}

// 左右端を親の既設面に合わせる。外側は -b。既存の短冊外装は残す。
function rail(q,width){
 const r=width/2
 q.box(-r,r,F3,F3+.052,-.027,.027,0x55585c,q.K.metal)
 q.glassWall(-r,0,r,0,F3+.052,F3+1.12)
 q.box(-r,r,F3+1.12,F3+1.136,-.012,.012,steel,q.K.metal)
}

// 各配列の要素は [a,b,angle]、rails のみ [a,b,angle,幅m]。
// 有効な催事を親が選択した時だけ組む。入力を全件検査してからバッチに書く。
export function community(q,{active=false,terraces=[],workshops=[],rails=[]}={}){
 if(active!==true)return 0
 const groups=[[terraces,terrace,3],[workshops,workshop,3],[rails,rail,4]]
 for(const [items,,n] of groups){
  if(!Array.isArray(items))throw new TypeError('3階の配置は配列で指定')
  for(const p of items){
   if(!Array.isArray(p)||p.length!==n||!Array.from(p).every(Number.isFinite)||(n===4&&p[3]<=0))
    throw new RangeError('3階の配置・幅を確認')
  }
 }
 let count=0
 for(const [items,draw] of groups)for(const [a,b,angle,w] of items){
  q.at(a,b,angle,()=>draw(q,w))
  count++
 }
 return count
}
