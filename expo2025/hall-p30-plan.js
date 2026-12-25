// P30の館内座標と歩行域。a=正面から見て右、d=奥行き、単位m。
// 正面の開口・外殻は既存の実測値、内部の仕切りは無編集の来場映像の比率から求めた推定値。
const co=.9590849,si=.2831188,ox=57.7489904,oz=114.2680051
export const world=(a,d)=>[ox-co*a-si*d,oz-si*a+co*d]
export const local=(x,z)=>[-co*(x-ox)-si*(z-oz),-si*(x-ox)+co*(z-oz)]
export const frame=[co,si,ox,oz]
export const level=.012
export const doors={exit:[-2.7678,-.2615],entry:[.3017,2.7902]}
export const orb={center:2.2,half:3.4,flat:2.65,front:6.9,back:12.9,bend:12.15,open:[.85,3.55],door:[1.25,3.15]}
export const theatre={front:13.2,center:14.6,width:5.85,depth:6.1,height:5.55,exit:[-4.55,-2.85]}
export const table=[-3.8,10.2,1.1,1.9]
export const stools=[]
for(const [row,d] of [15.5,16.25,17].entries())for(let i=0;i<9;i++){
 const a=-3.1+i*.76+(row%2)*.18
 stools.push([a,d+.05*a*a*.6])
}
export const benches=[[-1.9,18.1],[.05,18.25],[2,18.1]]
const body=.2
// [a最小, a最大, d最小, d最大]
export const solids=[
 [-6.05,doors.exit[0],-.05,1.9],[doors.exit[1],doors.entry[0],-.05,1.9],[doors.entry[1],6.05,-.05,1.9],
 [doors.exit[0],doors.exit[0]+.09,.36,1.66],[doors.exit[1]-.09,doors.exit[1],.36,1.66],
 [doors.entry[0],doors.entry[0]+.09,.36,1.66],[doors.entry[1]-.09,doors.entry[1],.36,1.66],
 [-6.05,-5.6,1.8,7.5],[-5.7,-3.2,1.8,2.16],[-6.05,-5.12,7.5,8.62],[-6.05,-5.82,8.6,12.45],[-4.75,-3.35,6.78,7.24],
 [table[0]-table[2]/2,table[0]+table[2]/2,table[1]-table[3]/2,table[1]+table[3]/2],
 [-2,.35,3.5,6.1],[-2,.85,6.1,7],[3.55,3.7,6.35,7],[3.55,3.7,1.9,2.25],
 [5.14,6.05,1.9,7],[3.6,6.05,1.9,2.72],[3.55,6.05,6.42,7],
 [-1.66,-1.2,6.9,13.25],[5.6,6.05,6.9,13.25],[-1.66,orb.door[0],12.88,13.25],[orb.door[1],6.05,12.88,13.25],
 [-6.05,theatre.exit[0],12.98,13.25],[theatre.exit[1],-1.2,12.98,13.25],[-1.95,-.72,13.2,14.02],
 ...benches.map(([a,d])=>[a-.75,a+.75,d-.28,d+.28])
]
const cell=1,index=new Map()
for(const [i,[a,b,c,d]] of solids.entries())
 for(let u=Math.floor(a-body);u<=Math.floor(b+body);u++)for(let v=Math.floor(c-body);v<=Math.floor(d+body);v++){
  const key=u*64+v;if(!index.has(key))index.set(key,[]);index.get(key).push(i)
 }
export function floor(x,z,eye){
 const [a,d]=local(x,z)
 if(a<-6.05||a>6.05||d<-.32||d>25.43)return undefined
 // 屋根や遠景の高さからは館内に入れない。
 if(Number.isFinite(eye)&&Math.abs(eye-1.67-level)>1.4)return undefined
 if(d<0){
  // 扉の正面だけ外の舗装へ渡す。袖壁の手前は既存の判定に任せる。
  for(const [l,r] of [doors.exit,doors.entry])if(a>l+body&&a<r-body)return 0
  return undefined
 }
 // 両側の外壁の内面は ±5.97m。身体の半径だけ手前で止める。
 if(Math.abs(a)>5.97-body)return false
 for(const i of index.get(Math.floor(a/cell)*64+Math.floor(d/cell))||[]){
  const [l,r,n,f]=solids[i]
  const u=Math.max(l-a,0,a-r),v=Math.max(n-d,0,d-f)
  if(u*u+v*v<body*body)return false
 }
 if(d>6.9&&d<13&&a>-1.3&&d-orb.bend>orb.half-body*1.41-Math.abs(a-orb.center))return false
 if(d>=13.2){
  // 半球は目の高さで内側へ傾く。頭（1.72m）が面に触れない楕円の内側だけを歩ける。
  const lean=Math.sqrt(1-(1.72/theatre.height)**2),v=Math.max(0,d-theatre.center)/(theatre.depth*lean-body),u=a/(theatre.width*lean-body)
  if(u*u+v*v>1)return false
  for(const [s,t] of stools)if((a-s)**2+(d-t)**2<.34*.34)return false
 }
 return d<.3?level*d/.3:level
}
