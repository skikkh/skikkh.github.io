// 0-8の通路側。06OC96802B・03B の鉛直断面。軒の前縁を元の壁面に合わせる。
import * as T from './lib/three.module.min.js'

export const serviceFronts=[
 [-42.15,-41.19,.403],[-40.93,-39.95,.403],[-39.69,-38.71,.403],
 [-38.54,-37.60,.365],[-37.43,-36.48,.335],[-36.29,-35.19,.328],
 [-31.27,-29.49,.637],[-28.52,-27.51,.839],[-27.14,-26.28,.839],
 [-14.50,-13.52,.425],[.33,1.31,.419],[1.47,2.45,.406]
]

export function gateRear({l,h,b,t,holes,box,metal,ports}){
 holes.push([l-.01,h+.01,b-.01,t+.01])
 const trim=0x888e8f,skin=0x656c72,frame=0x70767b,inner=0x2d343a,iron=0x717479
 const panel=(x,X,y,Y,z,Z,c)=>box(x,X,y,Y,z,Z,c,metal)
 const cut=[],back=-.438
 // 透過や無反射で奥の状態を判別できない開口は縁と暗い奥面まで。
 function aperture(a,e,c,f,w,color,edge){
  cut.push([a,e,c,f])
  for(const x of [a,e-w])panel(x,x+w,c,f,back-.139,back+.031,edge)
  for(const y of [c,f-w])panel(a+w,e-w,y,y+w,back-.139,back+.031,edge)
  box(a+w,e-w,c+w,f-w,back-.139,back-.117,color)
 }
 for(const [x,X] of [[-27.81,-27.19],[-27,-26.38],[-13.42,-12.79],[-12.61,-11.98],[-11.62,-10.99],[-10.81,-10.18],[-9.82,-9.19],[-9.01,-8.38],[-4.42,-3.79],[-3.61,-2.98]]){
  aperture(x-.051,X+.051,2.184,2.72,.051,inner,trim)
 }
 for(const [x,X] of [[-22.49,-21.33],[-16.73,-15.57]])aperture(x-.068,X+.068,.074,2.223,.068,0x272f33,frame)
 // 元の境界が残る戸、下部に観測された細長い暗部。
 aperture(-25.993,-24.635,.005,2.578,.058,0x505359,0x686b70)
 for(const [x,X,y,Y] of [[-34.40,-34.26,.22,2.03],[-7.69,-7.56,.23,2.03],[-5.86,-5.80,.23,2.04]])aperture(x,X,y,Y,.014,0x262c32,iron)
 panel(-25.68,-25.55,.22,2.02,back-.118,back-.088,0x262c32)
 let parts=[[l,h,b,3.069]]
 for(const [x,X,y,Y] of cut){
  const next=[]
  for(const [a,e,c,f] of parts){
   if(e<=x||X<=a||f<=y||Y<=c){next.push([a,e,c,f]);continue}
   if(a<x)next.push([a,x,c,f])
   if(e>X)next.push([X,e,c,f])
   if(c<y)next.push([Math.max(a,x),Math.min(e,X),c,y])
   if(f>Y)next.push([Math.max(a,x),Math.min(e,X),Y,f])
  }
  parts=next
 }
 for(const q of parts)box(...q,-.565,back,skin)
 // 軒と壁の段差。屋根に上がる箇所だけ元の庇を切り欠く。
 for(const [x,X] of [[l,10.14],[11.24,h]]){
  panel(x,X,3.069,3.111,-.565,-.005,iron)
  panel(x,X,3.111,4.578,-.09,0,frame)
  panel(x,X,4.578,4.605,-.106,.006,trim)
 }
 box(10.14,11.24,3.069,t,-.642,-.442,skin)
 for(const x of [10.14,11.202])panel(x,x+.038,3.111,t-.008,-.444,-.089,iron)
 for(const [x,X] of [[-35.15,-33.43],[-26.15,-24.43],[-22.65,-15.34],[-8.26,-4.54],[8.03,9.75]]){
  panel(x,X,2.909,3.069,back,.036,iron)
 }
 // 縦材・囲いの断面だけ。内容が読めない貼り紙・ロゴは追加しない。
 for(const x of [-41.18,-40,-39.28,-38.63,-38.34,-38.07,-37.74,-36.75,-33.2,-30.88,-30.32,-29.96,-28.18,-15.19,-14.2,-9.995,-2.60,1.391,1.998,6.38]){
  panel(x-.055,x+.055,b,3.069,back,-.32,iron)
 }
 panel(-20.67,-19.43,.02,2.202,back,-.302,frame)
 panel(-20.71,-18.26,2.202,2.436,back,-.25,iron)
 panel(-.73,-.27,.04,3.069,back,-.291,trim)
 for(const [y,Y] of [[b,.596],[2.293,3.069]])panel(-.86,-.13,y,Y,back,.066,iron)
 // 屋外機器の箱、台、二つの丸い面を別々にする。
 const rings=[]
 for(const [i,[a,e,z]] of serviceFronts.entries()){
  const single=i>=5&&i<=8
  const top=[1.59,1.59,1.59,1.66,1.64,2.35,1.78,1.615,1.615,1.59,1.57,1.58][i]
  const bottom=(i===3||i===4) ? .15 : .085
  const rear=(i===7||i===8) ? .126 : i===6 ? -.217 : i===5 ? -.132 : -.092
  panel(a+.018,e-.018,b,bottom,rear,z-.044,iron)
  panel(a,e,bottom,top-.022,rear,z,single?0x888e8b:0x858884)
  panel(a-.004,e+.004,top-.022,top,rear-.003,z+.003,0x939794)
  if(i===6){
   for(const x of [-30.885,-30.327])panel(x-.011,x+.011,bottom,top-.022,z,z+.013,iron)
   panel(a,e,.968,.992,z,z+.011,iron)
  }
  if(single)continue
  const y=(i===3||i===4) ? .916 : .823
  panel(a,e,y-.014,y+.014,z,z+.016,iron)
  const [offset,radius,low,high]=[
   [-.05,.275,.49,1.20],[-.03,.285,.49,1.20],[-.03,.25,.53,1.22],
   [-.05,.25,.53,1.18],[-.02,.25,.49,1.22],null,null,null,null,
   [-.06,.28,.50,1.19],[-.06,.255,.56,1.21],[-.05,.29,.50,1.19]
  ][i]
  rings.push([(a+e)*.5+offset,z,radius*2,[low,high]])
 }
 ports(rings)
 // 2本の縦桟、6本の横桟、手前の囲い。輪の芯は平面断面を円に当てはめた値。
 const v=(x,y,z)=>new T.Vector3(x,y-.22,z+.106)
 const tube=(a,b,d)=>metal.bar(a,b,d,0x9a9ea1)
 const r=.327
 const pt=(a,y)=>v(10.694+r*Math.cos(a),y,.080+r*Math.sin(a))
 for(const x of [10.507,10.882]){
  tube(v(x,2.44,-.148),v(x,4.907,-.148),.042)
  for(const y of [2.767,3.472,3.842])tube(v(x,y,-.55),v(x,y,-.155),.037)
  let last=v(x,4.907,-.148)
  for(let j=1;j<=10;j++){
   const a=j*Math.PI/10,next=v(x,4.907+.134*Math.sin(a),-.282+.134*Math.cos(a))
   tube(last,next,.036);last=next
  }
  tube(last,v(x,4.42,-.416),.036)
  tube(v(x,4.42,-.416),v(x,4.42,-.664),.036)
  tube(v(x,4.42,-.664),v(x,4.404,-.664),.036)
 }
 for(const y of [2.612,2.962,3.317,3.672,4.012,4.357])tube(v(10.507,y,-.148),v(10.882,y,-.148),.031)
 const begin=-.96,end=Math.PI+.96
 for(const y of [3.347,4.047,4.747]){
  let last=pt(begin,y)
  for(let j=1;j<=32;j++){
   const next=pt(begin+(end-begin)*j/32,y)
   tube(last,next,.034);last=next
  }
 }
 for(const degree of [-17,13,44,74,104,135,165]){
  const angle=Math.PI*degree/180
  tube(pt(angle,3.347),pt(angle,4.747),.024)
 }
}
