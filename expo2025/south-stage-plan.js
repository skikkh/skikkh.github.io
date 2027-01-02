// E15 ポップアップステージ 南。舞台の座標と寸法をここだけに置き、造形・灯具・歩行判定で共有する。
// 平面と断面は協会「利用ガイド」第2版 p.8〜10。通り芯の円柱をレイガーデンの実測柱（9本）へ重ねて位置と向きを決めた。
// p は東（ギャラリーEAST側）、q は南（道路と海側）へ正。原点は舞台柱4本の中央、高さは1階床から。
export const ground0=.028
export const deck=ground0+.9
// 建物の局所座標 (u,w) での舞台中心と向き。屋根外形の測量値との差は約0.15m。
export const at=[40.888,17.547],turn=.41661
const c=Math.cos(turn),s=Math.sin(turn)
export const toBuilding=(p,q)=>[at[0]-c*p+s*q,at[1]-s*p-c*q]
// 会場座標。建物の原点と軸は event-walls.js の 075 と同じ。
const X=286.008,Z=253.556,A=-.88448605,B=.46656664
export const toWorld=(p,q)=>{const [u,w]=toBuilding(p,q);return [X+A*u-B*w,Z+B*u+A*w]}
export const centre=toWorld(0,0)
const east=toWorld(1,0)
export const axis=[east[0]-centre[0],east[1]-centre[1]]
export const toStage=(x,z)=>{const a=x-centre[0],b=z-centre[1];return [a*axis[0]+b*axis[1],b*axis[0]-a*axis[1]]}
// 舞台柱は5.4m角。直径は断面図の実寸 0.267m。
export const post=2.7,radius=.1335
// 本舞台は西へ1.2m張り出す。奥の後座は板の向きが変わる。
export const main=[-3.88,2.85,-2.84,2.8],back=[-2.76,2.86,2.8,4.92]
// 橋掛りの北縁・南縁。幅2.13m、ギャラリーEASTの西側サッシ面で終わる。
export const bridge=[[2.85,2.72],[13.02,7.51],[14.05,10.24],[2.86,4.92]]
// 奥行方向の縁は、写真3枚のカメラを同時に当て直した値（平均ずれ 640px幅で1.2px）。
export const roof=[-4.5,4.5,-3.3,3.62]
// 屋根の外側の曲線と、妻の帯の上端・下端。[棟からの距離, 高さ]。軒先の高さは写真3枚の重ね合わせで合わせた値。
// 棟は図面の6.285mに対し、向きの違う会期の写真3枚がいずれも約0.2m高い。実物の6.5mを採る。
export const upperLine=[[0,6.5],[.11,6.48],[.6,6.13],[1.115,5.74],[1.9,5.22],[2.7,4.8],[3.63,4.33],[4.5,3.985]]
// 妻際では屋根面が丸く落ち込み、縁は一段低い曲線を通る（北北西の写真を q=-3.5 の面へ戻した値）。
export const vergeLine=[[0,6.5],[.15,6.47],[.56,5.98],[.93,5.6],[1.32,5.25],[1.78,4.9],[2.23,4.63],[2.71,4.39],[3.32,4.175],[3.86,4.05],[4.5,3.985]]
export const verge=.6
export const lowerLine=[[0,5.88],[.4,5.585],[.82,5.24],[1.32,4.89],[1.82,4.576],[2.37,4.333],[2.83,4.17],[3.62,3.94],[4.31,3.8]]
export function curve(line,x){
 const k=Math.min(line.length-2,Math.max(0,line.findIndex((q,i)=>i<line.length-1&&x<=line[i+1][0])))
 const [a,b]=line[k],[A,B]=line[k+1],t=Math.min(1,Math.max(0,(x-a)/(A-a)))
 const m=i=>{const [x,y]=line[Math.max(0,i-1)],[X,Y]=line[Math.min(line.length-1,i+1)];return (Y-y)/(X-x)*(A-a)}
 const u=t*t,v=u*t
 return ground0+(2*v-3*u+1)*b+(v-2*u+t)*m(k)+(3*u-2*v)*B+(v-u)*m(k+1)
}
// 西の側面の木階段（後座の西辺）と、前縁に寄せる可動の木階段。
// run は踏板一段の水平距離。西の階段は南西の写真で足元まで約0.8mと急。
export const sideSteps={p:-2.76,q:4.07,width:.83,run:.155}
export const frontSteps={p:1.05,q:-2.84,width:.92,run:.255}
// 床下の機器。[p,q,幅,奥行,高さ,向き,種類] 0:黒い低音用の箱 1:屋外盤 2:白い接続箱 3:赤い消火器箱
export const boxes=[[-3.28,-2.28,.52,.52,.62,0,0],[-1.78,-2.3,.5,.5,.62,0,0],[3.58,5.92,.80,.46,.85,.444,1],[4.42,6.32,.80,.46,.85,.444,1],[-2.05,3.22,.78,.42,.36,0,2],[3.32,5.42,.24,.22,.52,.444,3]]
// 割石の西の縁と、南へ回る敷石の帯。2025年10月頃の南西からの写真を地面へ戻した値。
export const gravel=q=>-4.24-.07*Math.sin(q*1.1+.6)
// 階段下の敷石 [西,東,北,南] と、そこから南東へ延び途中で折れる幅0.6mの帯（中心線）。石は0.4×0.3m。
// 帯の東の端は写真の外なので、見える範囲の先の約1mで止める。
export const pad=[-4.58,-2.58,2.57,5.87],slabs={width:.6,line:[[-2.58,5.575],[.63,6.045],[3.92,7.38]]}
// 帯に沿う距離と、帯の中心からの南向きの隔たり。
export function along(p,q){
 let best=[0,9,9],s=0
 for(let i=1;i<slabs.line.length;i++){
  const [a,b]=slabs.line[i-1],[A,B]=slabs.line[i],l=Math.hypot(A-a,B-b),x=(A-a)/l,y=(B-b)/l,t=(p-a)*x+(q-b)*y,k=(q-b)*x-(p-a)*y,o=Math.max(0,-t,t-l),d=Math.hypot(k,o)
  if(d<best[2])best=[s+t,k,d,o]
  s+=l
 }
 return best
}
// 後座の下の平らな基礎 [西,東,北,南]。割石はここと敷石を除いた全体に敷く。
export const mat=[-2.17,2.85,2.95,4.72]
export function rocky(p,q){
 if(p>pad[0]&&p<pad[1]&&q>pad[2]&&q<pad[3])return false
 if(p>mat[0]&&p<mat[1]&&q>mat[2]&&q<mat[3])return false
 const [s,k,,o]=along(p,q),w=slabs.width*.5
 if(!o&&Math.abs(k)<w)return false
 if(q>-2.95&&q<=pad[2]&&p>gravel(q)&&p<3.05)return true
 if(p>pad[1]&&p<4.6&&q>pad[2]&&k<w+.68&&(k<0||!o))return p<3.05||q>bridge[0][1]-.4+(p-bridge[0][0])*.471
 const [n0,n1,s1,s0]=bridge,e=.4
 return inside([[n0[0],n0[1]-e],[n1[0],n1[1]-e],[s1[0],s1[1]+e],[s0[0],s0[1]+e]],p,q)
}
// 広場と芝生を分ける鎖の柵柱。2025年9月に西から、10月頃に南西から撮られた写真の足元から逆算した。
// 歩道側の柱。669の方位と縁の線の交点。
export const southChain=[[-16.39,-.59],[-17.69,-.52],[-19.05,.2],[-17.75,1.46],[-16.12,2.13],[-13.81,2.94],[-11.15,3.88],[-9.53,4.55]]
export const chain=[[-12.5,0],[-11.2,.3],[-9.97,.73],[-8.9,1.2],[-7.6,1.66],[-5.6,2.1],[-4.3,1.92]]
// 芝生の北と南の縁。[p, q]。鎖の柵柱と、歩道の縁の点を結ぶ。
export const lawnNorth=[[-19.2,.2],[-17,-.55],[-15.2,-.5],[-13.2,.12],[-11.3,.52],[-9.6,1.05],[-8,1.75],[-6.4,2.05],[-4.95,2.5]]
// 西の半分は協会の360度実写669の高精細から（(224.95,260.21) と (230.42,261.83)）。
export const lawnSouth=[[-19.2,.9],[-16.9,1.98],[-14,3],[-11.4,3.9],[-9.1,4.85],[-7.1,5.7],[-4.6,6.6],[-2,7.45]]
export const edgeAt=(l,p)=>{let i=1;while(i<l.length-1&&p>l[i][0])i++;const [a,b]=l[i-1],[A,B]=l[i];return b+(B-b)*(p-a)/(A-a)}
// 名称柱の中心・寸法 [幅,高さ,厚み]・向き。西の写真の上端の傾きと側面の見え幅から求めた。幅は同系列の柱の寸法。
export const sign=[-14.87,.155],signSize=[.412,1.93,.07],signYaw=.93
// 縁の位置からの内外判定。凸多角形だけに使う。
export function inside(poly,p,q,pad=0){
 let sign=0
 for(let i=0;i<poly.length;i++){
  const [a,b]=poly[i],[A,B]=poly[(i+1)%poly.length],l=Math.hypot(A-a,B-b)
  const d=((A-a)*(q-b)-(B-b)*(p-a))/l
  if(!i)sign=Math.sign((A-a)*(poly[2][1]-b)-(B-b)*(poly[2][0]-a))
  if(d*sign<-pad)return false
 }
 return true
}
