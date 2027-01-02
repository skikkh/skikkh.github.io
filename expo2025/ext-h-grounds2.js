// 中央南東の地面の続き。
// 1) 日本館の西の前庭。継ぎ目のない明るい灰色の舗装で、3Dだけ砂色の敷石だった。
//    範囲は市の空中写真、継ぎ目の無さは公式360度の591・595・597。明るさは、空中写真と10月の歩行動画の
//    どちらでも西の広場のアスファルトの約1.4倍なので、共通の細かい舗装の色（walkFine）にする。
//    北の通路（X350より東）と黒い売店の東は、空中写真では一段明るい灰色。砂色でないことだけ確かで、明るさの差は未確認。
// 2) 西の広場の舗装（高さ1cm）が、点字の線（高さ約5mm）を覆っていた。線の通り道を舗装から切り欠く。
const R=340.75,arc=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [R*Math.cos(t),R*Math.sin(t)]})
// 点字の線は tactile.js の「東環南三」「東環南二」の点。終わりに横向きの点状ブロック3枚が付く。
const hall=[[300.33314,160.78123],[302.106,161.305],[305.657,162.1314],[310.85861,163.3432],[310.5864,164.51156]]
const japan=[[326.43731,97.18539],[327.18105,97.40681]]
const unit=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z);return [x/l,z/l]}
// 線の両脇 w と、終わりの横3枚を回る切り欠き。リングの縁の少し内側から始め、行きは左、帰りは右。
export function notch(line,w=.17,wide=.47,deep=.17){
 const path=line.slice(),d0=unit(line[0],line[1]),side=[[],[]]
 // リングの縁の円に乗る所まで手前へ戻す。
 const [x,z]=path[0],b=x*d0[0]+z*d0[1],t=-b+Math.sqrt(b*b-(x*x+z*z-R*R));path[0]=[x+d0[0]*t,z+d0[1]*t]
 path.forEach((p,i)=>{
  const a=i?unit(path[i-1],p):unit(p,path[1]),c=i<path.length-1?unit(p,path[i+1]):a
  if(i===path.length-1){
   for(const s of [-1,1]){const at=(u,v)=>[p[0]+a[0]*u-a[1]*v*s,p[1]+a[1]*u+a[0]*v*s];side[s<0?0:1].push(at(-deep,w),at(-deep,wide),at(deep,wide))}
   return
  }
  const n=[-a[1]-c[1],a[0]+c[0]],l=Math.hypot(...n),k=w/Math.max(.35,(n[0]*-a[1]+n[1]*a[0])/l)/l
  side[0].push([p[0]-n[0]*k,p[1]-n[1]*k]);side[1].push([p[0]+n[0]*k,p[1]+n[1]*k])
 })
 return [side,Math.atan2(path[0][1],path[0][0])*180/Math.PI]
}
// 角度の大きい方から小さい方へ回る縁に、切り欠きを差し込む。
function rim(from,to,n,line){
 const [side,at]=notch(line),gap=.06
 const far=side[1],near=side[0]
 return [...arc(from,at+gap,Math.max(1,Math.round(n*(from-at)/(from-to)))),...far,...near.slice().reverse(),...arc(at-gap,to,Math.max(1,Math.round(n*(at-to)/(from-to))))]
}
export const hallRim=rim(29.4,18.6,24,hall)
export const japanCourt=[...rim(18.6,5.39,30,japan),
 // 北は植え込みの縁、東は区域の境のX390まで。
 [362,32],[378,31.7],[390,31.4],[390,33.7],[384,34.8],[377.5,37],[371.4,41],[367.3,44],[364.2,37.2],[362.6,36.2],[357.4,40.2],[352.4,45.1],[348.3,49.9],[347,52],[345.1,55],
 // 木の羽根の足元の、黒い砕石の帯の外側。
 [342.4,59.3],[340.5,65],[339.4,71],[339.15,78],[339.3,84.5],[340.1,91],[341.4,96.7],[342.7,101.7],[345.5,102.7],[351,102.7],[357,119.2],[353,117.9],[345.7,115.7]]
