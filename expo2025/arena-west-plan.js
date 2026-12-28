// L06西側の築山と外周、西A前の幕、西B向かいの角形ブロック。会場座標、単位m。
// 06OC95762D/E・60E。長手uは北へ、vは休憩所から会場へ。建物自体は変更しない。
const {sin,cos,asin,hypot,abs,min,max}=Math
const du=.554176,dv=.832399
const site=(x,z)=>(u,v)=>[x+du*u+dv*v,z-dv*u+du*v]
const A=site(-794.091,-473.793),B=site(-739.841,-555.381)

// 331-1,2の園路の円と、283-4に見える印刷面は同心ではない。
// 前者は既設の競技面中心から、後者は高さ43〜47段の反射列から最小二乗で当てた円。
const inner=[-36.533,74.855,52.95],wall=[-24.157,76.294,60.404]
function arc([u,v,r],height){
  // 南端の足はu=-23.78。北門際は172の西面と舗装の折れに合わせて切る。
  const start=asin((-23.78+2*height-u)/r)
  const at=a=>A(u+r*sin(a),v-r*cos(a))
  let lo=start,hi=1.28
  for(let i=0;i<28;i++){
    const a=(lo+hi)*.5,[x,z]=at(a)
    if(x< -760.79+.02274*(z+455)-1.8*height)lo=a
    else hi=a
  }
  return Array.from({length:23},(_,i)=>{
    const [x,z]=at(start+(lo-start)*i/22)
    return [x,height,z]
  })
}
// 断面の比高は15cm刻み。塀の外側でさらに約20cm上がり、通路へ約1:2で下りる。
const blend=t=>inner.map((e,i)=>e+(wall[i]-e)*t)
const offset=d=>[wall[0],wall[1],wall[2]+d]
const foot=arc(inner,0),rail=arc(wall,1.87),crest=arc(offset(2.10),2.10),outer=arc(offset(6.45),0)
// 北門の柱列の終端と西面の足元に張り出さない。角を既存棟の外に置く。
outer[22]=[-761.83,0,-475.10]
// 塀の直下の地表反射は南端30段から北端31段へ上がる。
for(let i=0;i<rail.length;i++)rail[i][1]=1.79+.18*i/22
export const bands=[[foot,arc(blend(.5),.954),rail],[rail,crest],[crest,outer]]
const south=[foot[0],bands[0][1][0],rail[0],crest[0],outer[0]]
// 北端は172の西壁に沿って約40cm残る。壁の手前で急に0まで落とさない。
const north=[-761.635,.42,-468.075],heel=[-761.76,.37,-473.52]
const gate=[-761.09,0,-467.99]
export const ends=[
  [[(foot[0][0]+outer[0][0])*.5,0,(foot[0][2]+outer[0][2])*.5],south],
  [north,[heel,crest[22],rail[22],bands[0][1][22],foot[22],gate]],
  [crest[22],[heel,outer[22]]]
]
export const edge=[gate,north,heel,outer[22]]
const wallToe=edge.map(([x,,z])=>[x,z])

// 表面と全く同じ対角線を使う。歩行時は小さな範囲の三角形だけを参照する。
const triangles=[]
function face(a,b,c){
  const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,ex=c[0]-x,ez=c[2]-z
  triangles.push({x,y,z,dx,dz,ex,ez,inv:1/(dx*ez-dz*ex),h:b[1]-y,k:c[1]-y,
    l:min(x,b[0],c[0]),r:max(x,b[0],c[0]),s:min(z,b[2],c[2]),t:max(z,b[2],c[2])})
}
for(const rows of bands)for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
  const row=rows[j],prev=rows[j-1]
  face(prev[i-1],prev[i],row[i]);face(prev[i-1],row[i],row[i-1])
}
for(const [toe,line]of ends)for(let i=1;i<line.length;i++)face(toe,line[i-1],line[i])
export function westLevel(x,z){
  if(x< -800||x> -760||z< -476||z> -440)return
  for(const q of triangles){
    if(x<q.l||x>q.r||z<q.s||z>q.t)continue
    const u=((x-q.x)*q.ez-(z-q.z)*q.ex)*q.inv,v=((z-q.z)*q.dx-(x-q.x)*q.dz)*q.inv
    if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return max(0,q.y+u*q.h+v*q.k)
  }
}

// 11区間。点群の高い反射列は南端u=-19.46から北端u=11.39まで。
export const screens=Array.from({length:12},(_,i)=>{
  const [u,v,r]=wall,from=asin((-19.46-u)/r),to=asin((11.39-u)/r)
  const a=from+(to-from)*i/11
  const point=d=>A(u+(r+d)*sin(a),v-(r+d)*cos(a))
  return [point(0),point(1.66)]
})
// 284-0,1,4・285-4。両端の白い側面と4枚の印刷面、中央の白地。
// 下面に草の帯、外側に銀色の固定管。南端のみ白い台を確認。
export const hoarding=[[-24.55,8.60],[-24.45,6.53],[-20.37,6.65],[-16.29,6.76],
  [-14.92,6.88],[-10.88,7.40],[-6.84,7.96],[-7.12,10.12]].map(p=>A(...p))
// 283-3,4。幕の裏手から北へ。網の反射列が取れた地点で止める。
export const meshLine=[hoarding[0],...[[-22.59,8.92],[-20.60,9.01],[-18.61,9.09],[-16.62,9.18],
  [-14.63,9.31],[-12.65,9.48],[-10.68,9.70],[-8.72,9.97]].map(p=>A(...p)),hoarding.at(-1),
  ...[[-5.16,10.57],[-3.23,11.06],[-1.31,11.59],[.59,12.17],[2.47,12.79],[4.33,13.49],
  [6.17,14.20],[7.98,15.05],[9.76,15.90],[11.52,16.82],[12.15,17.17]].map(p=>A(...p))]

// 276-1,2、277-2,3。植え込みを囲む3辺。線上の間隔は60Eの反射塊の中心間。
// 反対の短辺は下草と低い反射を分離できず、数に入れない。
export const halfBlock=.25
function row(u,v,U,V,n){
  const d=hypot(U-u,V-v)
  const c=(du*(U-u)+dv*(V-v))/d,s=(du*(V-v)-dv*(U-u))/d
  return Array.from({length:n},(_,i)=>[...B(u+(U-u)*i/(n-1),v+(V-v)*i/(n-1)),c,s])
}
export const blocks=[
  ...row(14.18,12.72,14.14,28.93,13),
  ...row(16.52,12.14,19.76,30.42,15),
  ...row(15.27,30.04,18.23,31.09,4)
]
const wallLine=screens.map(([p])=>p)
function onLine(x,z,path,r){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i]
    if(x<min(a,c)-r||x>max(a,c)+r||z<min(b,d)-r||z>max(b,d)+r)continue
    const u=c-a,v=d-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    if((x-a-u*t)**2+(z-b-v*t)**2<r*r)return true
  }
  return false
}
export function westBlocked(x,z){
  if(x>=-723&&x<=-702&&z>=-564&&z<=-549){
    for(const [a,b,c,s]of blocks){
      const u=x-a,v=z-b
      if(abs(u*c+v*s)<halfBlock+.12&&abs(v*c-u*s)<halfBlock+.12)return true
    }
    return false
  }
  if(x< -803||x> -760||z< -478||z> -446)return false
  if(onLine(x,z,wallToe,.15)||onLine(x,z,hoarding,.18)||onLine(x,z,meshLine,.16)||onLine(x,z,wallLine,.22))return true
  // 控えのある塀の裏までを障害物とする。園路側には広げない。
  for(const line of screens)if(onLine(x,z,line,.15))return true
  return false
}
