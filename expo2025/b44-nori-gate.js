// 店内を取り付けている間だけ、会場の歩ける範囲へのり結びの店内を足す。visitor-boundary.js の visitorZone から呼ぶ。
// 閉じている間は必ず false を返すので、未読込・失敗・解放後の範囲は元のまま変わらない。範囲は b44-nori-plan.js の way と同じ。
export const gate={open:false}
export function noriZone(x,z){
 if(!gate.open||x< -588||x> -572)return false
 const u=x+537.99498,v=z+184.38083,a=-.98900646*u-.1478723*v,q=-.1478723*u+.98900646*v
 return a>=35.42&&a<=48.05&&q>=-.3&&q<=9.3
}
