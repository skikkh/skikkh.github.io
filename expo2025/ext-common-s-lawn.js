// 測量の丈をそのまま草の丈にすると、実物は芝が主役の床まで背の高い草で埋まる所。芝を見せ、丈のある株は所々のかたまりだけ残す。
// 根拠: 公式VR 23-0・23-1・24-2（中国館の前）、885-1〜3（トイレ棟の南）、28-2・29-3（文明の森の南東の島）、926・927・929・931（西の広場の島）。形だけを変え、色は会場の共通のまま。
// 範囲 X0,Z0,X1,Z1、残す株の割合、残す株の丈の上限、起伏のある草の割合、その丈（m）
export const lawnBeds=[
 ['中国館の前',43,89.5,79,106,.17,.80,.29,.18,.28],
 ['トイレ棟の南',-236,83,-211,120,.13,.58,.25,.18,.28],
 ['文明の森の南東の島',130.5,151.5,139.5,163,.05,.55,.62,.20,.38],
 ['西の広場の島',-497,-198,-427,-172,.17,.80,.30,.16,.26],
 ['スイス館の前',157.3,138.2,166.4,148.6,0,1,0,0,0],
 ['スイス館の向かいの島',143.5,159.5,168.5,171,.06,.60,.30,.15,.25],
 ['休憩所の島',-263,45,-241,65,.10,.45,.50,.16,.28],
 ['西の食事場の北の島',-661,-493,-647.5,-460.5,.13,.60,.26,.13,.24],
 ['西の食事場の島',-660,-460.2,-644,-426,.10,.58,.26,.13,.24]]
const hash=(x,z,s)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)}
const swell=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j,1)*(1-a)+hash(i+1,j,1)*a)*(1-b)+(hash(i,j+1,1)*(1-a)+hash(i+1,j+1,1)*a)*b}
export const lawnAt=(x,z)=>lawnBeds.find(([,a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)
// 行は [x,高さ,z,広がり,丈,向き,明るさ,色味,型]。型0=細葉の株、1=低木。芝の層（2と9）には触れない。
export function shortLawn(t,rows){
  if(!lawnBeds.some(([,a,b,c,d])=>t.x+8>=a&&t.x<=c&&t.z+8>=b&&t.z<=d))return rows
  const out=[]
  for(let k=0;k<rows.length;k+=9){
    const x=rows[k],z=rows[k+2],bed=rows[k+8]<2?lawnAt(x,z):null,q=rows.subarray?rows.subarray(k,k+9):rows.slice(k,k+9)
    if(!bed){out.push(...q);continue}
    const [,,,,,keep,top,rough,low,high]=bed,e=hash(x,z,2),tall=swell(x*.62,z*.62)*.86+e*.14>1-keep*2.1
    if(tall){out.push(q[0],q[1],q[2],q[3],Math.min(Math.max(q[4],top*.62),top*(.66+.34*hash(x,z,3))),q[5],q[6],q[7],q[8]);continue}
    if(hash(x,z,4)>=rough)continue
    out.push(q[0],q[1],q[2],.17+.09*e,low+(high-low)*hash(x,z,5),q[5],q[6],q[7],0)
  }
  return new Float32Array(out)
}
