// 105～147秒の列から見学口へ。段床・サービス戸・外周壁は開けない。
import {sidra27} from './kuwait-level.js'
import {location27} from './kuwait-parts.js'
// 52の建物と205の植樹帯の両側を高さ0.24～1.90mで切断。右の円盤と左の柱も除外。
export const west27=[[6,-8.51],[8,-8.32],[9,-8.85],[10,-8.924],[11,-9.06],[12,-9.68],[13,-10.16],[14,-10.51],[17,-10.88],[19,-11.5],[23,-11.55],[25,-11.18],[28,-10.73],[30,-10.62],[32,-10.73],[34,-11.08],[37,-11.78],[40,-12.23],[42,-12.2],[43,-12.01],[45,-11.31],[46,-10.93],[49,-10.38],[54,-10.13],[56,-9.91]]
export const east27=[[6,-4.98],[8,-6.35],[10,-7.3],[13,-8.17],[16,-9.02],[19,-9.68],[20,-10.55],[21,-10.54],[22,-10.42],[23,-9.94],[25.8,-9.93],[31,-9.53],[31.4,-10.04],[32,-10.07],[33,-10.15],[36,-10.28],[39,-11.15],[41,-11.42],[43,-11.14],[46,-10.033],[47,-9.71],[48,-9.11],[49,-8.49],[51,-6.96],[53,-6.07],[56,-5.6]]
function bound(line,d){
 for(let j=1;j<line.length;j++){
  const [z,x]=line[j]
  if(z>=d){
   const [a,b]=line[j-1]
   return b+(x-b)*(d-a)/(z-a)
  }
 }
}
export function kuwaitWay(x,z){
 if(x<67||x>121||z< -10||z>84)return
 const [u,d]=location27(x,z)
 if(u< -13.55||u>13.55||d< -32.28||d>56)return
 const cafe=sidra27(u,d)
 if(cafe!==undefined)return cafe!==false
 // 10-3のコーン四つと、手摺前の三枚組の円盤。
 if(d>49&&(Math.hypot(u+9.434,d-50.278)<.37||Math.hypot(u+8.277,d-54.281)<.37||Math.hypot(u+9.834,d-55.518)<.37||Math.hypot(u+7.541,d-55.641)<.37))return false
 if(d>=6&&u< -3.55){
  if(u>bound(west27,d)&&u<bound(east27,d))return true
  if(u<=bound(west27,d)&&d<46.8)return false
  if(d<34&&u>=bound(east27,d))return false
  if(d>=34&&d<51.15&&u>=bound(east27,d)&&u< -5.55)return false
 }
 if(d>3.47&&d<6.15&&u> -7.61&&u< -5.1)return true
 if(d>3.76&&d<4.97&&u> -10.19&&u< -7.5)return true
 if(u< -9.37&&u> -11.32&&d>1.5&&d<4.849)return true
 if(d< -7.51&&d> -9.05&&u< -8.27&&u> -9.99)return true
 // 協会の55・71秒。投影卓の奥から、バルブの並ぶ壁沿いに進む。
 if(u> -5.07&&u<5.08&&d< -18.681&&d> -20.012)return true
 if(d< -8.86&&d> -18.81&&u> -12.81&&u< -3.24){
  if(u< -11.42&&d<-9.1&&d> -16.95)return false
  return Math.hypot((u+7.41)/2.52,(d+14.81)/1.64)>1
 }
 if(d<2.28&&d> -7.891&&u> -12.658&&u< -4.104){
  if(d>1.86&&u< -11.23)return false
  return Math.hypot(u+6.72,d+2.8)>2.14
 }
 if(d<34&&u>= -3.55&&u<4.76)return false
 if(d<5.64&&u> -13.54&&u<13.53)return false
}

export function kuwaitFloor(x,z){
 if(x<67||x>121||z< -10||z>84)return
 const level=sidra27(...location27(x,z))
 if(typeof level==='number')return level
 if(kuwaitWay(x,z)===true)return .036
}

// 視線より高い段鼻も、間に手摺や壁を挟まず歩ける範囲で拾う。
// 段差のない場所と俯角のある視線は既存の地面判定を使用。
export function kuwaitLanding(origin,ray){
 if(ray.y< -.03||ray.y>.45||origin.x<90||origin.x>108||origin.z<36||origin.z>65)return
 const [x,d]=location27(origin.x,origin.z)
 if(d<9.45||d>36||typeof sidra27(x,d)!=='number')return
 const [u,z]=location27(origin.x+ray.x,origin.z+ray.z)
 if(z>=d)return
 for(let l=.058;l<27;l+=.058){
  const h=sidra27(x+(u-x)*l,d+(z-d)*l)
  if(typeof h!=='number')return
  if(origin.y+l*ray.y<=h){
   const p=origin.clone().addScaledVector(ray,l)
   p.y=h
   return p
  }
 }
}
