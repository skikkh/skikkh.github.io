// キューブを出た後の中庭。d は正面からの奥行、u は壁沿い（d=50 が原点）、v は壁から室内へ。
// 47-2 の二棟の勾配を維持し、開口・什器と歩行境界を同じ座標から作る。
export const cs=.99058,sn=.13694,deck=1.16
export const edge=d=>12.267-.13824*d
export const wall=(side,u,h,v)=>[side*(edge(50)-sn*u+cs*v),deck+h,-50-cs*u-sn*v]
export function atWall(x,d){
  const a=Math.abs(x)-edge(50),z=d-50
  return [cs*z-sn*a,sn*z+cs*a]
}
export const sill=4.68,door=3.23,depth=7.72
// sky4、tb3、tc15。奥の開き戸へ進む列と、手前の開き戸の戻り口を分ける。
export const lanes=[
  [[-3.16,-1.27],[.04,-1.27],[2.99,-1.27],[2.99,-.20]],
  [[-4.51,-2.78],[-2.60,-2.78],[-.24,-2.78],[2.35,-2.78],[4.52,-2.78],[4.52,-1.45]]
]
export const signs=[[-4.51,-2.78,0],[-2.60,-2.78,1],[-3.16,-1.27,2],[.04,-1.27,1]]
// 立席は舞台前、長机は店内。卓と椅子を合わせた占有幅を取る。
export const outside=[[-3.03,-2.62],[-.37,-2.62],[2.36,-2.62],[-1.83,-4.63],[1.02,-4.60]]
export const backSeats=[-3.16,-1.88,-.60,.68,1.96]
export const sideSeats=[1.92,3.14,4.36,5.58]
export function inRoom(x,d){
  if(Math.abs(x)<3.4||d<44||d>57)return false
  const [u,v]=atWall(x,d)
  // 舞台の機材位置を直接選んだ場合も、共通の地表へ落とさない。
  return Math.abs(u)<=sill+.05&&v>=0&&v<(x<0?4.55:depth+.06)
}
// 壁端で斜めに向きを変えるときも実際の角から距離を取る。
function clearOf(u,v,a,b,x,y,r){
  const du=Math.max(0,a-u,u-b),dv=Math.max(0,x-v,v-y)
  return du*du+dv*dv>=r*r
}
export function courtBlocked(x,d){
  if(d>=55.77&&Math.abs(x)>.68||d>80.8)return true
  if(d<40||d>56)return edge(d)-Math.abs(x)<.34
  const [u,v]=atWall(x,d)
  if(x<=0){
    if(v>-.34)return true
    return outside.some(([a,b])=>Math.abs(a-u)<1.09&&Math.abs(b-v)<.99)
  }
  const w=Math.abs(u)
  if(v>-.29){
    if(w>=sill-.22||v>depth-.25)return true
    if(!clearOf(w,v,0,door+.028,.079,.20,.28))return true
    if(v>=.35){
      // 中央二段卓、周壁のソファと椅子、奥のサービスカウンターと受け渡し側。
      return !clearOf(u,v,-1.31,1.00,1.93,5.42,.227)||
        (u< -2.70&&v>1.17)||v>5.66||
        (u>3.16&&v>2.55)||(u>2.66&&v>3.81)||
        !clearOf(u,v,1.72,2.82,.36,1.05,.21)
    }
  }
  if(v<=.35&&v> -1.58&&Math.abs(w-4.58)<.24)return true
  // 直径約34cmの台座は帯より広い。斜めに横切るときも足元を回り込む。
  for(const row of lanes)for(let i=0;i<row.length;i++){
    if(Math.hypot(u-row[i][0],v-row[i][1])<.36)return true
    if(!i)continue
    const [a,b]=row[i-1],[e,f]=row[i]
    if(!clearOf(u,v,a,e,b,f,.274))return true
  }
  return false
}
