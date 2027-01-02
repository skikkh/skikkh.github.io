// 会場の北の外周道路ぞいの黒い金網の位置と、途中の黒い門。区域I（X 411〜488、Z -277〜-261）。
// 位置は会場の測量点群（高さ1.3〜2.4mの網の面）。門は協会の360度実写161番の、合わせ目と右端の方位と、点群の面から。高さ3.0m。
// outer-walk.js の「場内道路の金網」が、この折れ線に交わる所だけ位置を借りる。それ以外は元のまま。
export const northLine=[[411.34,-268.28],[413.91,-267.43],[416.44,-266.68],[419.07,-265.89],[421.67,-265.18],[424.25,-264.49],[426.74,-263.88],[431.3,-262.88],[433.66,-262.37],[436.1,-262.06],[455.5,-261.6],[458.5,-262.03],[462.5,-262.55],[474.5,-266.01],[488.2,-275.15]]
export const gateEnds=[[465.2,-263.33],[471.4,-265.12]],gateHeight=2.98
// 路肩の点 b から、直角方向 n へ進んで折れ線に当たるまでの距離。当たらなければ null
export function northOffset(b,n){
 if(b.x<411||b.x>489||b.z>-255||b.z<-281)return null
 for(let i=1;i<northLine.length;i++){
  const [x,z]=northLine[i-1],[u,v]=northLine[i],dx=u-x,dz=v-z,k=n.x*dz-n.z*dx
  if(Math.abs(k)<1e-6)continue
  const q=((x-b.x)*dz-(z-b.z)*dx)/k,t=((x-b.x)*n.z-(z-b.z)*n.x)/k
  if(t>=-1e-6&&t<=1+1e-6&&q>-1&&q<4)return q
 }
 return null
}
// 折れ線の折れと門の両端に当たる測線の位置。point(d) は柵の足元
export function northCuts(point,lo,hi){
 const find=([x])=>{let a=lo,b=hi;const f=d=>point(d).x-x,s=f(a);if(s*f(b)>0)return null;for(let i=0;i<40;i++){const c=(a+b)/2;if(f(c)*s>0)a=c;else b=c}return (a+b)/2}
 return{bends:northLine.slice(1,-1).map(find).filter(d=>d!=null),gate:gateEnds.map(find).filter(d=>d!=null).sort((a,b)=>a-b)}
}
// 両開きの黒い門。角の枠、縦格子、中桟、裏の控え
export function northGate(S,V,iron){
 const [[x0,z0],[x1,z1]]=gateEnds,w=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/w,uz=(z1-z0)/w,at=(a,y,b=0)=>V(x0+ux*a-uz*b,y,z0+uz*a+ux*b),H=gateHeight
 S.stop(at(0,0),at(w,0),.08)
 for(const [a,b]of [[.03,w/2-.03],[w/2+.03,w-.03]]){
  for(const x of [a,b])S.bar.bar(at(x,.05),at(x,H),.07,iron)
  for(const y of [.10,1.45,H-.05])S.bar.bar(at(a,y),at(b,y),.06,iron)
  for(let i=1,n=14;i<n;i++)S.wire.bar(at(a+(b-a)*i/n,.10),at(a+(b-a)*i/n,H-.05),.026,iron)
 }
 for(const x of [-.10,w+.10])S.bar.bar(at(x,0),at(x,H+.02),.11,iron)
}
