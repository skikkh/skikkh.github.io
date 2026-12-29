// P18 左側の斜辺。角を起点に、通路の奥を t、ガラスから館内向きを n とする（m）。
// 点群06OC95992B、95991B の3本の縦材。現地20・26の検知器と開いた側を照合。
export const diningJambs=[12.295,13.477,14.673]
export const opening=(diningJambs[1]+diningJambs[2])/2
const slope=.26919,k=Math.hypot(1,slope)
export const diningLocal=(t,n)=>[-8.40+(t-slope*n)/k,-41.03+(slope*t+n)/k]
const xy=(t,n,y)=>{
  const [u,v]=diningLocal(t,n)
  return [269.231127-.900891*u+.4340454*v,y,88.590045-.4340454*u-.900891*v]
}
// 角の札が縦持ちでも右に入り、前進すると白い庇の前に来る向き。
export const diningFront=['P18',xy(-6.6,-1.20,1.67),xy(opening,-1.58,1.23),61]
export const diningDoor=['P18',xy(opening,-1.58,1.67),xy(opening,1.46,1.32),72]
export const diningMark=xy(opening,0,.04)
// 掲示と営業時間の区別。20時は注文終了。扉の施錠時刻・ショップ単独利用時の運用は未確認。
export const diningHours=hour=>!Number.isFinite(hour)||hour>=11&&hour<20?'11時から21時まで。ラストオーダーは20時です。':
  hour>=20&&hour<21?'20時で注文受付終了。閉店は21時です。':'営業時間外です。11時開店、20時注文受付終了、21時閉店です。'
// 背の高い札と戸口のメニュー札。正面は4月29日、戸口は現地41。t,n、幅、高さ、奥行き。
export const waySigns=[[-1.24,.85,.535,1.79,.31],[11.98,-.34,.39,1.68,.32]]
export const pathLights=[4.13,9.30,14.52]
export const sidePots=[[16.26,-.59,.39],[17.58,-.78,.48]]
// true は壁際の40cm格子を除く所のみ。undefined は既存の床・柱・植栽・他棟へ戻す。
export function diningWay(x,z){
  if(x<243||x>263||z<113||z>134)return
  const X=x-269.231127,Z=z-88.590045
  const a=8.40-.900891*X-.4340454*Z,b=41.03+.4340454*X-.900891*Z
  const t=(a+slope*b)/k,n=(b-slope*a)/k
  if(t< -1.85||t>18.36||n< -2.78||n>1.4)return
  for(const [s,d,w,,depth]of waySigns)
    if(Math.abs(t-s)<depth*.5+.16&&Math.abs(n-d)<w*.5+.16)return false
  if((t+.31)**2+(n+.03)**2<.232**2)return false
  if(n< -1.68){
    if(t>-.85&&t<9.12&&n< -2.12)return false
    if(t>9.12&&t<15.35&&n< -2.43)return false
    for(const s of pathLights)if((t-s)**2+(n+1.985)**2<.21**2)return false
  }
  for(const [s,d,r]of sidePots)if((t-s)**2+(n-d)**2<(r+.15)**2)return false
  // 0.21m以下の歩行刻みで、戸袋・戸当たり・内側の縦材の角を抜けない幅を取る。
  if(t>12.10&&t<14.91&&n>-.43&&n<.60){
    if(t<=diningJambs[1]+.20||t>=diningJambs[2]-.31)return false
    if(n<=.44)return true
  }
  if(t>diningJambs[1]+.20&&t<diningJambs[2]-.31&&n>-.92&&n<=-.43)return true
}

// カタール館側の通路。施工写真9と標高9.68〜9.83mの反射。u=21付近は欠測のため置かない。
export const rightLights=[-3.81,1.19,6.17,11.18,16.19,26.32,31.32,36.32,41.30]
export function oppositeBlocked(x,z){
  if(x<232||x>276||z<65||z>88)return false
  const X=x-269.231127,Z=z-88.590045
  const v=.4340454*X-.900891*Z
  if(v<3.93||v>4.52)return false
  const u=-.900891*X-.4340454*Z
  for(const t of rightLights)if((u-t)**2+(v-4.24)**2<.215**2)return true
  return false
}
