// 仏館の持ち帰り列。Hikari-06と店前の写真をもとにした代表配置。
// 変動する待機列のうち、入口と販売窓の通路幅を決める帯を描画と歩行で共用する。
export const barriers=[
 [[7.95,20.37],[7.95,18.27],[7.95,16.17],[7.95,14.07],[7.95,12.19],[6.45,12.19],[4.72,12.19],
  [4.72,10.2],[4.72,8.14],[4.72,6.08],[4.72,4.1]],
 [[10.68,19.61],[10.68,17.59],[10.68,15.57],[10.68,13.55]],
 [[6.83,10.97],[6.83,8.89],[6.83,6.81],[6.83,4.73],[6.83,2.65]],
 [[-2.84,2.45],[-.71,2.45],[1.42,2.45],[3.55,2.45],[3.55,4.32]],
 [[-2.84,3.75],[-.71,3.75],[1.42,3.75]]
]
export const supports=[[-2.88,3.76,4.75],[2.99,3.77,2.36]]
export const boards=[[4.87,2.45],[8.345,20.46],[8.374,18.27]]
const posts=[[8.945,20.376],[10.859,20.361],[10.218,12.668],[11.448,12.733],[-5.326,20.835]]
export function breadBlocked(x,z,eye){
 if(x<208||x>235||z< -33||z> -7||eye>1.96)return false
 const a=x-212.86933,b=z+12.182596
 const u=-.4870299*a-.8733853*b,v=.8733853*a-.4870299*b
 if(v<-.4||v>21.5)return false
 if(u>=-2.68&&u<=4.97&&v<.32)return true
 for(const [m,n] of posts)if((m-u)**2+(n-v)**2<.227**2)return true
 for(const [m,n] of boards)if(Math.abs(m-u)<.48&&Math.abs(n-v)<.258)return true
 for(const [m,n] of supports)if((m-u)**2+(n-v)**2<.418**2)return true
 for(const path of barriers){
   for(let j=1;j<path.length;j++){
     const [m,n]=path[j-1],[p,q]=path[j]
     const s=Math.max(0,Math.min(1,((u-m)*(p-m)+(v-n)*(q-n))/((p-m)**2+(q-n)**2)))
     if((u-m-s*(p-m))**2+(v-n-s*(q-n))**2<.218**2)return true
   }
 }
 return false
}
