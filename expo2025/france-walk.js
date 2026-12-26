// P12。通常歩行の1歩ごとに通行域と足元高を同時に決める。階が重なるため
// XZだけで最上階を選ばず、1歩前の足元に連続する面だけを候補にする。
import {upper,lower,stairs,under,dividers} from './france-floors.js'

const front=5.6642,back=.104,landing=2.9707
const axis=Math.atan2(.8733853,-.4870299),c=Math.cos(axis),s=Math.sin(axis)
const U=(x,z)=>c*(x-212.86933)-s*(z+12.182596)
const V=(x,z)=>s*(x-212.86933)+c*(z+12.182596)
function contains(paths,x,z){
  x*=100;z*=100
  let found=false
  for(const p of paths){
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])found=!found
    }
  }
  return found
}
function stairFloor(x,z){
  // 段鼻の傾きに沿った勾配。踊り場は水平。左右列は中間手すりの両端でつながる。
  const level=landing
  for(const line of dividers){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[2]-a[2]
      const u=x-a[0],v=z-a[2],t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz)))
      if((u-t*dx)**2+(v-t*dz)**2<.23**2)return false
    }
  }
  if(z>6.12&&x<4.16){
    // 第1連は放射状。左右の縁で同じ段数になるよう各段鼻の直線間で補間する。
    let previous=0
    for(let i=0;i<noses.length;i++){
      const [a,b,y]=noses[i],d=x-(a*z+b)
      if(d<0){
        if(!i)return 0
        return Math.max(0,y-.0744+.1488*d/(previous-d))
      }
      previous=d
    }
  }else if(z<4.13&&x<2.996)return Math.min(front,Math.max(landing,landing+(2.811-x)*.14963/.37028))
  return level
}
// 階段前から見て右上がりに変わる段鼻の平面投影。初期の外装用データを共用。
const noses=[]
export function stepLines(data){
  noses.length=0
  for(const [p,q] of data.noses.slice(0,20).sort(([a],[b])=>a[1]-b[1])){
    const a=(p[0]-q[0])/(p[2]-q[2])
    noses.push([a,p[0]-a*p[2],p[1]])
  }
}
// 展示出口の隣の売店。扉の前だけを開け、什器の外形から体の幅.16 mを空ける。
// 会計台と赤い棚の間は従業員側。扉の袖と窓は会場共通の格子が従来どおり止める。
const shopFloor=.082,shopDoor=-10.36
const fittings=[
  [-11.8,-10.05,-13.4,-12.8],[-10.05,-7.4,-13.4,-12.9],[-7.72,-5.7,-13.4,-12.58],
  [-11.8,-10.9,-12.4,-11.65],[-10.11,-9.8,-11.7,-11.4],[-9.84,-7.22,-11.79,-11.37],
  [-10.51,-7.77,-10.2,-9.66],[-10.51,-5.7,-9.66,-8],[-10.88,-8.43,-8.81,-8],
  [-6.6,-5.7,-13.4,-8]
]
function shopAccess(u,v){
  if(u< -13.05||u> -5.7||v< -13.3||v> -8||u> -7.6&&v< -12.8)return
  if(u< -11.4){
    const side=Math.abs(v-shopDoor)
    if(side<.62)return shopFloor*Math.min(1,Math.max(0,(u+12.5)/.77))
    // 外へ開いた扉の板がある所。
    return u> -12.74&&side<1.01?false:undefined
  }
  if(v> -8.56)return false
  for(const [a,b,c,d]of fittings)if(u>a-.16&&u<b+.16&&v>c-.16&&v<d+.16)return false
  return shopFloor
}
// 4階のビストロ。2階の踊り場から3連目の階段を上り、環状の回廊を回ってテラスの扉へ着く。
// 床の縁は手すりの内面、単位はcm。床の仕上げ（interieur.js）と同じ折れ線を使う。
export const bistroFloor=9.734
export const terrace=[
  -793,2,-793,532,-787,580,-780,626,-769,672,-751,720,-726,766,-697,809,-652,861,-602,908,-547,948,-459,999,-365,1039,-266,1067,-164,1084,-60,1089,43,1084,146,1067,244,1039,339,999,427,948,482,908,532,861,577,809,606,766,630,720,649,672,660,626,667,580,673,532,673,2,
  83,2,83,184,87,210,98,233,116,250,138,262,164,266,394,266,430,271,463,289,490,315,507,349,513,384,513,452,493,452,
  493,602,513,602,513,627,495,667,469,706,442,739,410,768,376,794,340,816,267,856,192,887,111,910,26,924,-60,929,-147,924,-231,910,-312,887,-388,856,-459,815,-500,784,-537,750,-562,721,-575,688,-576,651,-562,617,-536,591,-502,576,-379,576,-353,572,-331,560,-313,543,-302,520,-297,494,-297,2
]
// 卓 [中心u,中心v,u幅,v幅,椅子の並ぶ軸(0=±u,1=±v)]。配置は会期中の写真からの推定。
export const bistroTables=[
  [-3.3,-2,.75,1.25,0],[-3.3,-3.4,.75,1.25,0],[-3.3,-4.8,.75,1.25,0],[-3.3,-6.2,.75,1.25,0],[-3.3,-7.6,.75,1.25,0],
  [-6.95,-2.05,.75,1.25,0],[-5.95,-3.75,.7,.75,0],
  [-6.33,-10.3,.75,.75,1],[-6.33,-12.05,.75,.75,1],
  [-3.45,-9.95,.75,1.25,0],[-3.45,-11.35,.75,1.25,0],
  [-.74,-9.85,1.25,.75,1],[-.74,-12.8,1.25,.75,1]
]
export const chairReach=.42
// 卓の板と、長手の両側に並ぶ椅子の列をそれぞれ長方形で囲む。
const seats=bistroTables.flatMap(([u,v,w,d,k])=>{
  const long=k?w:d,row=long>1?long*.25+.24:.24,deep=(k?d:w)/2+chairReach
  return [[u-w/2,u+w/2,v-d/2,v+d/2],k?[u-row,u+row,v-deep,v+deep]:[u-deep,u+deep,v-row,v+row]]
})
const furniture=[...seats,
  [-3.17,-2.79,-.56,-.2],[-6.87,-6.4,-5.62,-4.95],[-6.87,-6.4,-7.65,-6.95],
  [-6.1,-5.6,-9.2,-8.1],[-3.45,-.3,-14.6,-13.95]]
// 銅のカウンターと椅子、扉の左右の窓と開いた扉の板。
const counters=[[-7.93,-7.11,.02,4.6],[-3.86,-2.9,.02,4.9],[-4.92,-2.9,4.71,5.9]]
const jambs=[[-9.4,-5.36,-.03,.05],[-4.53,7,-.03,.05],[-4.53,-3.7,.02,.34]]
// 体は円として角を丸く避ける。
// 辺までの間は r のまま、角だけを e 大きい半径で丸める。
const touches=(u,v,list,r,round=0)=>list.some(([a,b,c,d])=>{
  const e=Math.min(round,(b-a)/2,(d-c)/2)
  return Math.max(a+e-u,u-b+e,0)**2+Math.max(c+e-v,v-d+e,0)**2<(r+e)**2
})
function bistroAccess(u,v,floor){
  // 3連目。段鼻の傾きに沿った勾配。両側の手すりから体の幅を空ける。
  const level=front+(bistroFloor-front)*Math.min(1,Math.max(0,(u+4.53)/9.46)),flight=Math.abs(level-floor)<.19&&u<4.93
  if(flight&&u>=-4.6&&v>4.79&&v<5.73)return level
  if(floor<6.4&&v>4.1&&v<6.1&&u< -4.42)return contains(stairs,u,v)?front:undefined
  if(flight&&u>=-4.42&&v>4.1&&v<6.4)return false
  if(floor<9.5)return
  if(touches(u,v,jambs,.15))return false
  if(v>.02){
    // 右のテラスは用途を確認できていないので、階段の上り口から先は通さない。
    if(u>.5&&v<4.3||touches(u,v,counters,.16)||!contains([terrace],u,v))return false
    // 頭の高さまで下がっている吊り棒2本。
    for(const [a,b]of [[-7.11,5.42],[-5.91,5.43]])if((u-a)**2+(v-b)**2<.0324)return false
    const x=u*100,z=v*100,e=terrace
    for(let i=0,j=e.length-2;i<e.length;j=i,i+=2){
      if(i===0||e[j]===493&&e[i]===493)continue
      const dx=e[i]-e[j],dz=e[i+1]-e[j+1],t=Math.max(0,Math.min(1,((x-e[j])*dx+(z-e[j+1])*dz)/(dx*dx+dz*dz)))
      if(e[j+1]>2||e[i+1]>2)if((x-e[j]-t*dx)**2+(z-e[j+1]-t*dz)**2<529)return false
    }
    return bistroFloor
  }
  // 開いている右の扉の幅だけを通す。
  if(v> -.18)return u> -5.36&&u< -4.53?bistroFloor:false
  if(v< -14.38||u< (v> -4.9?-7.67:-6.67)||u>(v> -8.86?-2.13:.25))return false
  if(v> -5.1&&v< -4.7&&u< -6.67)return false
  return touches(u,v,furniture,.16,.2)?false:bistroFloor
}
export const exhibitionGate=[229.4902,-25.2742]
export function franceAccess(x,z,eye){
  if(x<134||x>234||z< -32||z>44)return
  // 「展示室」の暖簾は頭上にある。40 cm格子で膨らんだ脚の判定を
  // 2本の丸柱の位置へ戻す。隣の群像・別列の標識は従来の扱い。
  const dx=x-exhibitionGate[0],dz=z-exhibitionGate[1]
  if(dx*dx+dz*dz<1.78){
    const along=Math.abs(-.48086*dx-.8768*dz),across=.8768*dx-.48086*dz
    if(along<=1.07&&Math.abs(across)<.85)return (along-.7395)**2+across*across>.29**2?0:false
  }
  const u=U(x,z),v=V(x,z),floor=eye-1.67
  if(u< -17.9||u>12.1||v>10.8||v< -76.1)return
  if(floor>5.4){
    const high=bistroAccess(u,v,floor)
    if(high!==undefined)return high
  }
  if(v>=-.32){
    if(u< -8.7||u>7.9)return
    if(floor>5&&v<.25)return contains(upper,u,v)?front:false
    if(contains(stairs,u,v)){
      const step=stairFloor(u,v)
      if(step!==false&&Math.abs(step-floor)<.18)return step
    }
    if(floor>.18)return false
    if(v>5&&v<10.55&&u> -5.2&&u<7.4)return contains(under,u,v)?0:false
    return
  }
  if(Math.abs(v+56.89)<.29&&u>=-5.3&&u<=6.3){
    // エスカレーター。両端まで踏段内の有効幅を保つ。
    const step=back+(front-back)*Math.min(1,Math.max(0,(u+4.8)/10.6))
    if(Math.abs(step-floor)<.18)return step
  }
  if(floor>.29){
    if(Math.abs(floor-front)<.18&&contains(upper,u,v))return front
    return false
  }
  const shop=shopAccess(u,v)
  if(shop!==undefined)return shop
  // 円形展示室の鏡面台は下階のみ。上階のシアターへの判定には含めない。
  if((u+.25)**2+(v+47.91)**2<1.47**2)return false
  if(v< -12.8&&contains(lower,u,v)){
    return v> -15.55&&u< -11.36?Math.max(0,back*(u+12.13)/.77):back
  }
  // 庭の水盤と植栽、展示室の壁は通さない。
  if(v< -59.12){
    const a=Math.abs(u+8.22),b=Math.abs(v+67.55)
    if(a+b/Math.sqrt(3)<9.58&&b<8.33)return false
  }else if(v< -12.5&&u> (v< -50?-13.7:-11.8)&&u<11.98)return false
}
export function nearFrance({x,y,z},walking=false){
  if(x<134||x>240||z< -33||z>44||y>12)return false
  const u=U(x,z),v=V(x,z)
  if(y>10)return u> -8.5&&u<7.3&&v> -15&&v<11.4
  return u> -18.1&&u<12.1&&v> -76.3&&v<13.3&&
    (v> -2.3&&Math.abs(u)<9.4||v<4.6&&v> -19&&u< -10.76||v< -7.9&&v> -13.5&&u< -5.6||y>1.88||Math.abs(v+56.89)<.5&&u>=-5.4||v< -12&&(contains(lower,u,v)||walking&&(v< -59.1||u> -13.7)))
}

// 地面をタップした時は視線上を手前から辿る。最初の1歩の高度だけを全区間に
// 適用すると、下り階段に上階の床が投影されて最初の段で止まる。
export function francePick(origin,ray){
  if(!nearFrance(origin)||ray.y>.49)return
  const u=U(origin.x,origin.z),v=V(origin.x,origin.z)
  if(!(v> -1&&v<12&&Math.abs(u)<8.7||v< -54.5&&v> -59&&Math.abs(u)<9))return
  let y=origin.y-1.67,changed=false
  for(let t=.1;t<14;t+=.1){
    const x=origin.x+t*ray.x,z=origin.z+t*ray.z
    const level=franceAccess(x,z,y+1.67)
    if(level===false)return
    if(level===undefined&&Math.abs(y)>.16)return
    const h=level??0
    if(Math.abs(h-y)>.004)changed=true
    y=h
    if(origin.y+ray.y*t<=y){
      if(changed)return {x,y,z,stairs:true,france:true}
      return
    }
  }
}
