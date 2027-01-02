// 休憩所4の棟と通路の床の高さ。測量の高さの記録は棟の下と東の通路だけが0に塗られていた。
// 実写411番: 自販機の前（床0.45m）と男性用トイレの戸の前は同じ高さ（目の高さが床から1.57mで両方と合う）。
// 柱の上の網は測量で3.34m、写真では床から2.7〜2.9m。南西の柱の足元の測量は0.47m。
export const LEVEL=.45
const edge=[[-138,94.8],[-131,94.6],[-125.4,94.3],[-118,93.6],[-111.5,93.1]] // Z, 東の縁のX
export const eastEdge=z=>{let i=1;while(i<edge.length-1&&z>edge[i][0])i++;const [a,b]=edge[i-1],[c,d]=edge[i],t=(z-a)/(c-a);return b+(d-b)*t}
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function hillLevel(x,z){
 if(x<78||x>95||z<-139||z>-108.6)return 0
 const west=82-.089*(z+111.25),k=ease(west-1.9,west-.2,x)*ease(-138.6,-136.6,z)
 if(k<=0)return 0
 if(z<=-111.4)return x<=eastEdge(z)?LEVEL*k:0
 // 草の帯は通路の縁から外へ下る土手
 const g=z<-109.2?92.75-(z+111.4)/2.2*1.35:91.4-(z+109.2)*.2
 return LEVEL*k*Math.max(0,Math.min(1,(93.25-x)/(93.25-g)))
}
