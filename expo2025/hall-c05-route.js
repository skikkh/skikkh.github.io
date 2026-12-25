// C05 コモンズ-F。背面側の短辺の角を原点とし、u=正面側へ、v=リング側の短辺から館内へ、y=高さ（m）。
// 間仕切りの位置は竣工写真（関西建装工業）の透視計算、扉は既設正面の部材から得た。根拠は 調査/返却/根拠.md。
export const origin=[133.59942,-263.9721],U=[-.85885458,-.51221949],V=[-.51221949,.85885458]
export const world=(u,v)=>[origin[0]+U[0]*u+V[0]*v,origin[1]+U[1]*u+V[1]*v]
export function local(x,z){
 const a=x-origin[0],b=z-origin[1]
 return [a*U[0]+b*U[1],a*V[0]+b*V[1]]
}
// 正面の長辺は8度開き、奥ほど幅が狭い。内側の仕上げ面は外壁芯から0.32m。
export const facade=v=>15.656-.1396*v
export const lining=v=>facade(v)-.32
export const line=3.65,end=24.9
export const doors=[[1.836,4.064],[11.6,13.812]]
export const walls=[[3.25,3.45],[9.9,10.1],[17.2,17.4]]
export const desk=[3.95,4.75,5.85,7.75]
export const board=[5.7,5.96,5.6,7.9]
export const yurt={u:11.15,v:6.67,r:3.05,from:-.56,to:.92}
export const rounds=[[5.05,11.68],[7.15,11.68],[9.25,11.68],[11.35,11.68]]
export const squares=[[11.1,15.35],[9,15.35],[6.9,15.35],[4.8,15.35]]
// 公式写真と来館者写真の二枚から、円卓四台の中心を基準に解いた位置。題字は円卓1の真横から始まる。
export const led=[4.35,12.35,13.2,13.38]
export const feet=[19.2875,22.9625]
export const seat=[8.55,21.1,.98]
export const queue=[[5.3,2.02],[7,2.02],[8.7,2.02],[10.4,2.02]]
const boxes=[
 // 間仕切りは正面側の壁まで続く。
 ...walls.map(([a,b])=>[line-.02,16,a,b,.2]),
 [desk[0],5.6,desk[2],desk[3],.2],[...board,.2],
 [...led,.2],
 ...squares.map(([u,v])=>[u-.58,u+.58,v-.58,v+.58,.2]),
 // ALEMの台、ブルネイの円卓と壁際の受付台
 [5.96,6.72,6.18,7.38,.16],
 [1.62,3.55,23.05,24.0,.18]
]
const circles=[
 ...rounds.map(([u,v])=>[u,v,.88]),
 [seat[0],seat[1],seat[2]+.2],
 // 触れないよう求める案内の支柱
 [4.0,11.75,.2],[3.98,14.35,.2],
 // 受付脇の支柱と、右の戸口の内側に立つ看板
 [3.86,5.44,.2],[6.86,5.98,.2],[3.86,8.1,.2],[12.86,2.7,.42]
]
const runs=[
 ...queue.slice(1).map((p,i)=>[...queue[i],...p,.19]),
 // 開いた左扉の二枚。右扉は既設どおり外壁へ折り返してある。
 [1.79,-.02,1.72,-1.12,.19],[4.11,-.02,4.18,-1.12,.19],
 ...feet.map(v=>[3.86,v,4.98,v,.42]),
 [3.84,17.62,4.98,17.5,.4],[3.86,24.75,4.98,24.75,.26]
]
export function yurtAngle(u,v){return Math.atan2(yurt.v-v,yurt.u-u)}
export function floorAt(u,v){
 if(!(v> -1.62&&v<25.2&&u> -.05&&u<facade(v)+.05))return
 // 扉の外は庇の下までだけを受け持つ。脇の外壁と待機列は会場側の判定に任せる。
 if(v<.42){
   for(const [a,b] of doors)if(u>a-.02&&u<b+.02){
     if(u>a+.22&&u<b-.22)return 0
     return v>-.24?false:v<-1.32?undefined:a<2?false:undefined
   }
   return v<-.2?undefined:false
 }
 if(u<1.02||u>lining(v)-.22||v>end-.22)return false
 for(const [a,b,c,d,m] of boxes)if(u>a-m&&u<b+m&&v>c-m&&v<d+m)return false
 for(const [a,b,r] of circles)if((u-a)**2+(v-b)**2<r*r)return false
 for(const [a,b,c,d,r] of runs){
   const x=c-a,z=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*z)/(x*x+z*z)))
   if((u-a-t*x)**2+(v-b-t*z)**2<r*r)return false
 }
 const rad=Math.hypot(u-yurt.u,v-yurt.v)
 // 天幕の裏は壁との隙間が狭く、来館者の通り道ではない。
 if(u>yurt.u&&v<walls[1][0]&&v>walls[0][1]&&rad>2.9)return false
 if(rad<yurt.r+.2&&rad>2.62){
   const a=yurtAngle(u,v)
   if(a<yurt.from+.08||a>yurt.to-.08)return false
 }
 return 0
}
// 目の高さが地上階の歩行と合わないとき（リング上・空撮）は会場側の判定へ返す。
export function hallFloor(x,z,eye){
 if(x<107||x>136||z< -274||z> -234||!(eye>.9&&eye<2.6))return
 const [u,v]=local(x,z)
 return floorAt(u,v)
}
