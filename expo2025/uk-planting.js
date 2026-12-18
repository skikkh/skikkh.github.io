// 英国館。51357370_frn の frn_3756ffed…は他8区画と同じ底面TP9.945。
// 天端と底の差は維持。三角形の並びは差し替え後に変わるため、実測済みの頂点だけを動かす。
export function seatBritishBed(pos){
 if(!pos||pos.count!==64213||pos.itemSize!==3)return false
 const levels=[.914902,1.165111,1.334983,1.564904,1.674996,1.894909]
 const left=[84,58,11,23,57,23]
 for(let i=57243;i<=57498;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i)
  if(!(x>=-202.52&&x<=-182.4&&z>=94.69&&z<=107.72))return false
  const k=levels.findIndex(y=>Math.abs(y-h)<.0002)
  if(k<0||--left[k]<0)return false
 }
 // 丸太25954との突付け。圧縮後の面同士が最大約5mm重なるので、
 // 実測の接合線を丸太の背に沿わせる。二つの端点を高さ違いでも共有する。
 const joint=[[57317,57318,57320,57321,57416,57466],[57311,57312,57332,57333,57374,57415]]
 for(let j=0;j<2;j++)for(const i of joint[j]){
  if(Math.abs(pos.getX(i)-(j?-197.93468:-198.56606))>.0001||Math.abs(pos.getZ(i)-(j?99.01059:98.88193))>.0001)return false
 }
 for(let i=57243;i<=57498;i++)pos.setY(i,pos.getY(i)-.92185)
 for(let j=0;j<2;j++)for(const i of joint[j])pos.setZ(i,pos.getZ(i)-(j?.0045:.00625))
 pos.needsUpdate=true
 return true
}
