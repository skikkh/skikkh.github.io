import {look} from './chuo-build.js'
import {outline,pad,ribbon,strip,tube} from './chuo-parts.js'

// 座席、袖仕切り、荷棚、吊手。断面は壁からの距離 a と床からの高さ y で決め、s 側の壁へ向けて置く。
const chrome=0xd3d6d8,white=0xd8d7d3,wall=1.30,half=Math.PI/2
const cloth=look(88,11),resin=look(27),dots=look(20,17,0,0,0,'ガラス'),belt=look(90,0,0,0,0,'両面')
const green=[0xa2c44e,0x74b566,0x2a9e78,0xa5c94f,0x76b667],blue=[0x2e4294,0x1573b7,0x2a3f8b],grey=0x4b4f54
export function cabinKit(){
 const lower=pad(false),upper=pad(true)
 // 荷棚の前縁から通路側へ膨らみ、床の手前で壁へ戻る1本の握り棒。
 const pole=tube([[.41,1.672,0],[.462,1.664,0],[.492,1.61,0],[.535,1.40,0],[.598,1.10,0],[.643,.82,0],[.655,.56,0],[.640,.375,0],[.590,.268,0],[.495,.226,0],[.30,.213,0],[.02,.206,0]],.0155,30,8)
 const pane=outline([[.03,.232],[.488,.246],[.625,.42,.612,.258],[.632,.60],[.618,.86],[.03,1.232,.40,1.172]])
 const {uv,position}=pane.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)-.03)/.62,(position.getY(i)-.232)/1.03)
 const arch=strip([[.012,1.243],[.10,1.224],[.20,1.186],[.31,1.127],[.42,1.050],[.53,.957],[.645,.846]],.034,.024)
 // 荷棚の端板と、途中に立つひれ。
 const bracket=outline([[.004,1.586],[.10,1.586],[.445,1.618],[.482,1.652,.482,1.622],[.462,1.676,.480,1.676],[.24,1.682],[.112,1.765,.135,1.688],[.092,1.856],[.066,1.878,.088,1.878],[.004,1.878]],.020)
 const fin=outline([[.085,1.640],[.40,1.650],[.158,1.732,.196,1.664],[.142,1.822],[.120,1.838,.138,1.838],[.085,1.838]],.016)
 // 三角の握り。奥行きは幅より厚い。
 const ring=tube([[0,0,0],[.021,-.012,0],[.049,-.062,0],[.071,-.107,0],[.069,-.130,0],[.050,-.140,0],[0,-.141,0],[-.050,-.140,0],[-.069,-.130,0],[-.071,-.107,0],[-.049,-.062,0],[-.021,-.012,0]],.0082,20,5,true)
 ring.scale(1,1,1.42)
 // 棒と握りの両方を抱く、しずく形の折返し。
 const loop=ribbon([[-.0018,-.080],[-.004,-.062],[-.018,-.026],[-.0205,-.006],[-.015,.012],[0,.0195],[.015,.012],[.0205,-.006],[.018,-.026],[.004,-.062],[.0018,-.080]],.022)
 const crossLeg=tube([[-.205,.885,0],[-.214,1.075,0],[-.176,1.146,0],[0,1.150,0],[.176,1.146,0],[.214,1.075,0],[.205,.885,0]],.0135,16,6)
 const arm=tube([[0,.350,.215],[0,.560,.252],[0,.628,.232],[0,.660,.135],[0,.662,-.110]],.0185,12,6)
 const shell=outline([[-.17,-.27],[.17,-.27],[.20,-.23,.20,-.27],[.20,.22],[.13,.285,.20,.285],[-.13,.285],[-.20,.22,-.20,.285],[-.20,-.23],[-.17,-.27,-.20,-.27]],.022)
 const count={regular:0,priority:0,cross:0}
 function chair(b,x,z,theta,c){
   b.detail(lower,cloth,x,0,z,c,theta)
   b.detail(upper,cloth,x-.199*Math.sin(theta),0,z-.199*Math.cos(theta),c,theta)
 }
 // 白い点の印刷がある袖仕切り。壁側の縦枠、弓形の帯、足元の受けまで。
 function partition(b,x,s){
   const a=s*half,z=s*wall
   b.detail(pane,dots,x,0,z,0xe8eee8,a)
   b.detail(pole,'鏡面',x,0,z,chrome,a)
   b.detail(arch,look(24),x,0,z,white,a)
   b.box(x,.732,s*1.282,.030,1.045,.034,white,resin)
   for(const y of [.30,.74,1.18])b.bar([x-.016,y,s*1.275],[x+.016,y,s*1.275],.012,0x8f9294,'金属')
   b.box(x,.183,s*1.075,.085,.014,.20,0xd9dad8,resin)
   for(const k of [-1,1])b.box(x+k*.036,.205,s*1.075,.012,.05,.20,0xd9dad8,resin)
   b.bar([x,.655,s*.660],[x,.690,s*.654],.043,0xc3c6c8,'金属')
 }
 function bench(b,x,s,n=5,priority=false){
   const z=s*1.006,theta=s>0?Math.PI:0,w=.47*n
   for(let j=0;j<n;j++){
     chair(b,x+(j-(n-1)/2)*.47,z,theta,priority?blue[j%3]:green[j])
     count[priority?'priority':'regular']++
   }
   // 座席下の暖房器と受け梁
   b.box(x,.243,s*1.085,w-.03,.15,.36,0x222427,look(64,14))
   b.box(x,.292,s*.842,w-.02,.05,.018,0x7f8386,look(136,3,3,6,2))
   b.box(x,.180,s*1.10,w-.10,.018,.30,0x4b4e51,'梨地')
   b.box(x,1.105,s*1.272,w,.050,.052,0xd9d8d4,resin)
   for(const t of [-1,1])partition(b,x+t*(w/2+.022),s)
   if(n===5)b.detail(pole,'鏡面',x-s*.235,0,s*wall,chrome,s*half)
 }
 // 4号車の1人掛け。背もたれの握り、肘掛け、孔の並ぶ白い脚台。
 function cross(b,x,s){
   const theta=s*half,z=s*.978,vent=look(38,16,26,17,4)
   for(let j=-1;j<=1;j++){
     const u=x+j*.84
     chair(b,u,z,theta,grey);count.cross++
     b.box(u,.161,z,.405,.306,.442,0xd6d6d2,vent)
     b.box(u,.316,z,.450,.024,.470,0xdedddb,resin)
     b.box(u,.022,z,.425,.040,.462,0x8f9396,'梨地')
     b.detail(arm,look(40),u,0,z-s*.232,0x2f3237,theta)
     b.detail(crossLeg,look(34),u-s*.245,0,z,0x33363b,theta)
     // 背の裏は布ではなく、濃い灰色の樹脂の殻
     b.detail(shell,look(38),u-s*.322,.725,z,0x35383b,theta,1,-.083)
   }
   for(const t of [-1,1])partition(b,x+t*1.215,s)
 }
 // 荷棚。端板とひれの間に丸棒を渡し、下面に斜めの模様が入った板を張る。
 function rack(b,x,s,w){
   const a=s*half,z=s*wall
   for(const t of [-1,1])b.detail(bracket,resin,x+t*(w/2-.012),0,z,white,a)
   for(const t of w>2?[-.24,.03,.27]:[-.05])b.detail(fin,resin,x+t*w,0,z,white,a)
   b.bar([x-w/2,1.655,s*.830],[x+w/2,1.655,s*.830],.032,chrome,'鏡面')
   for(const q of [.935,1.035,1.135])b.bar([x-w/2,1.654,s*q],[x+w/2,1.654,s*q],.018,chrome,'金属')
   b.box(x,1.630,s*1.055,w-.03,.012,.405,0xe2e2de,look(30,15,14,0,0))
   b.box(x,1.640,s*1.283,w-.02,.070,.034,white,resin)
 }
 // 吊手。drop は握りの下端の高さ、along は棒が車体と平行のとき真。
 function strap(b,fine,x,z,drop,along,orange=false){
   const ry=along?half:0,c=orange?0xdd7a1e:0xcbcbc8,q=orange?0xe08522:0x68696b,top=drop+.141,bar=2.10
   b.detail(ring,look(24),x,top,z,c,ry)
   b.detail(loop,belt,x,bar,z,q,ry)
   b.detail(loop,belt,x,top-.004,z,q,ry,1,0,Math.PI)
   const lo=top+.072,hi=bar-.076
   if(hi>lo){
     const m=(lo+hi)/2,h=hi-lo+.01
     b.box(x,m,z,along?.022:.0042,h,along?.0042:.022,q,look(90))
     if(h>.2)b.box(x,lo+.085,z,along?.034:.016,.150,along?.016:.034,orange?0xdd7a1e:0xb4b4b0,look(30))
   }
   // 帯の留め金具と縫い目
   fine.box(x,bar-.068,z,along?.024:.009,.012,along?.009:.024,0xb9bcbe,'金属')
   fine.box(x,top+.066,z,along?.024:.009,.010,along?.009:.024,0xa6a9ab,'金属')
 }
 // 1両分の握り棒と吊手。arms は天井から棒を抱える腕の位置。
 function rails(b,fine,x0,x1,seats,doors,orange){
   for(const s of [-1,1]){
     b.bar([x0,2.10,s*.65],[x1,2.10,s*.65],.034,chrome,'鏡面')
     for(const p of doors)for(let k=-2;k<=2;k++)strap(b,fine,p+k*.33,s*.65,1.80,true)
     for(const [p,w,sides] of seats)if(!sides||sides.includes(s)){
       const n=w>2?6:4
       for(let k=0;k<n;k++)strap(b,fine,p+(k-(n-1)/2)*(w>2?.375:.35),s*.65,k%2?1.43:1.56,true,orange&&orange(p))
     }
   }
   for(const p of doors)for(const t of [-1,1]){
     const x=p+t*1.125
     if(x<x0||x>x1)continue
     b.bar([x,2.10,-.65],[x,2.10,.65],.030,chrome,'鏡面')
     for(const s of [-1,1])b.box(x,2.10,s*.645,.062,.056,.062,0xe2e2df,look(26))
     for(const z of [-.34,0,.34])strap(b,fine,x,z,1.80,false)
   }
 }
 return {bench,cross,rack,rails,partition,count}
}
