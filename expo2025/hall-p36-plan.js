// P36 北欧館。正面の横材の面を奥行0とし、右 u・奥 w（m）で館内を記述する。
// 外周と玄関の割付は第166回の b59.dat、部屋割りは設計報告書 p.5 の平面、位置は会期写真の画角から。
const X=58.673305,Z=184.997736,A=.95846419,B=.28521289
export const worldAt=(u,w)=>[X+u*A+w*B,Z+u*B-w*A]
export const localAt=(x,z)=>{const a=x-X,b=z-Z;return [a*A+b*B,a*B-b*A]}
export const matrix=[A,0,-B,X,0,1,0,0,B,0,A,Z,0,0,0,1]
// 階高。2階は背面の外部扉の敷居（実測3.80m）、3階は屋上デッキ（実測8.85m）に合わせた。
export const G=.02,F2=3.8,F3=8.85
// 天井は屋上の下面（実測7.83m）、側壁は外殻の内面に沿って bend から上を内へ倒す。
export const hall={u0:-7.72,u1:14.02,w0:9.95,w1:26,wing:28.62,left:-.12,right:11.3,top:7.8,bend:4.6,in0:-6.58,in1:12.9}
// 吊り紙の渦。手前の壁側を0、上から見て時計回りの回転数 t で表す。写真6枚から撮影位置と同時に解いた
// 楕円の渦で、始まりと終わりは入口側の壁へ流れる尾になる（3枚の写真で同じ位置）。
const ellipse=t=>{const f=t*2*Math.PI;return [1.78-.35*t-(3.75+3.15*t)*Math.sin(f),16.94+.53*t-(2.45+2.44*t)*Math.cos(f)]}
const joint=ellipse(.19),flow=[(ellipse(.192)[0]-joint[0])/.002,(ellipse(.192)[1]-joint[1])/.002]
export const spiral={t0:0,t1:2.17,
 at(t){
  if(t<.19){// 尾の始点 (-1.2,11.3) から左の弧へ
   const s=t/.19,a=2*s**3-3*s*s+1,b=s**3-2*s*s+s,c=3*s*s-2*s**3,d=s**3-s*s
   return [0,1].map(i=>[-1.2,11.3][i]*a+[-1.1,3.6][i]*b+joint[i]*c+flow[i]*.19*.72*d)
  }
  if(t>2){const [u,w]=ellipse(2),s=(t-2)/.17;return [u-5.1*s,w-.32*s*s]}
  return ellipse(t)
 },
 low:t=>1.14+(t<.25?2.4*t:.6+1.25*(t-.25))+Math.max(0,t-1.95)*1.7,
 height:1.68}
// 縞鋼板の階段。写真（踊り場・手すり・踏面）と平面の範囲から。下から上へ [u左,u右,w始,w終,y始,y終,段数]
export const flights=[
 [10.72,12.02,4.62,7.42,G,1.91,11],
 [9.28,10.58,7.42,3.74,1.91,F2,11],
 [10.72,12.02,3.74,7.42,F2,6.325,14],
 [9.28,10.58,7.42,3.74,6.325,F3,14]
]
export const landings=[[9.2,12.1,7.42,8.72,1.91],[9.2,12.1,7.42,8.72,6.325]]
// 通れる床の矩形 [u0,u1,w0,w1]。壁厚と肩幅を除いた線で切る。
const rooms=[
 [-6.05,-3.1,1.2,2.95],      // 入口の開口
 [-5.85,-3.05,2.6,9.5],      // 前室（左は吊り紙と台）
 [-5.45,-3.95,9.3,10.7],     // 展示室への両開き扉
 [-7.35,13.65,10.35,25.6],   // 展示室
 [-7.35,-.5,25.4,28.2],[11.55,13.65,25.4,28.2],
 [-2.25,-.9,9.3,10.7],       // 出口
 [-2.4,-.42,2.2,9.6],        // 出口の通路
 [.3,3.95,1.25,5.35],[1.55,2.75,.4,1.6], // 店舗
 [10.45,11.5,1.6,3.3],[7.95,13.4,2.95,3.62],[12.35,13.4,2.95,9.4],[7.95,8.98,2.95,9.4],[7.95,13.4,8.95,9.4], // 行事用の玄関
 [12.35,13.6,9.2,10.7]
]
// [u,w,半径u,半径w,高さ,回転]。s001・s008・s026 の接地点を床へ逆算した位置。
export const rocks=[[1.05,17.6,1.28,1.0,1.62,1.62],[5.45,19.0,.56,.48,.95,1.1]]
export const stools=[[11.75,21.7,.62,.46,.45,1.45],[9.35,17.45,.96,.62,.45,.25],[-3.35,12.75,1.15,.6,.47,.5],[6.75,24.3,.82,.44,.45,.1],[-3.25,23.1,1.05,.55,.46,.3]]
export const poufs=[[.4,21.35,1.18,.74,1.4],[4.85,21.75,.68,.66,.3],[7.95,20.75,1.18,.74,.9],[10.3,23.6,1.18,.74,1],[5.05,15.0,1.18,.74,.3],[.75,15.55,.86,.68,.5],[9.45,18.75,.68,.66,-.2],[8.3,11.95,.68,.66,.15]]
export const benches=[[2.95,7.4,10.62,11.32,.43],[4.4,10.4,10.05,10.62,.62]]
// 出口の通路の右壁に付く給水の台、掲示の台、閉じた右の扉。
const props=[[-2.6,-2.33,10.1,10.88],[-1.0,-.2,6.5,8.05],[-1.08,-.2,8.2,8.66],[-.93,-.05,2.5,2.62]]
export const stationLine={green:-7.72,life:26,move:14.02}
// 展示台を壁沿いに送る量。画面の中心9点を写真6枚から解いた位置に合わせる。
export const shift={green:1.2,life:-1.45,move:.2}
const inside=(r,u,w)=>u>r[0]&&u<r[1]&&w>r[2]&&w<r[3]
function rock([a,b,l,m,,q],u,w,pad){
 const c=Math.cos(q),s=Math.sin(q),x=(u-a)*c+(w-b)*s,y=(w-b)*c-(u-a)*s
 return (x/(l+pad))**2+(y/(m+pad))**2<1
}
// 紙の下端が目の高さより低い巻き始めは、くぐらずに回り込む。
const low=Array.from({length:24},(_,i)=>spiral.at(i*.0145))
export function blocked(u,w){
 if(u<0&&w<20)for(const [a,b] of low)if((u-a)**2+(w-b)**2<.1)return true
 for(const r of rocks)if(rock(r,u,w,.2))return true
 for(const r of stools)if(rock(r,u,w,.2))return true
 for(const [a,b,l,m,q] of poufs)if(rock([a,b,l*.56,m*.56,0,q],u,w,.2))return true
 for(const [a,b,c,d] of props)if(u>a-.2&&u<b&&w>c-.2&&w<d+.2)return true
 for(const [a,b,c,d] of benches)if(u>a-.2&&u<b+.2&&w>c-.2&&w<d+.2)return true
 // 展示台は壁から最大約1mまで出る。
 if(w>10.3){
  if(u<-6.55&&w>12.4&&w<24.3)return true
  if(u>12.85&&w>14.1&&w<24.5)return true
  if(w>24.75&&u>-3.9&&u<6.25)return true
  if(w<10.6&&u>-.42&&u<10.9)return true
 }
 return false
}
// 階段と上階の床。目の高さ eye（世界Y）から最も近い床を選ぶ。
function upper(u,w,feet){
 let found
 const test=y=>{if(Math.abs(y-feet)<.24&&(found===undefined||Math.abs(y-feet)<Math.abs(found-feet)))found=y}
 for(const [a,b,c,d,y,h,n] of flights){
  if(u<a+.18||u>b-.18||w<Math.min(c,d)||w>Math.max(c,d))continue
  const t=(w-c)/(d-c)
  test(y+(h-y)*Math.min(1,Math.ceil(t*n)/n))
 }
 for(const [a,b,c,d,y] of landings)if(u>a+.22&&u<b-.22&&w>=c&&w<d-.22)test(y)
 // 2階・3階の手前の床。階段の口は上りの列だけ手すりの内側へ開く。
 for(const y of [F2,F3])if(w>.75&&(w<=3.74&&u>7.95&&u<12.1||w<2.25&&u>4.95&&u<8))test(y)
 return found
}
export function floorAt(u,w,eye){
 if(u<-8.6||u>14.9||w<-1.7||w>29.1)return undefined
 const feet=eye-1.67
 // 屋上など上空の歩行は既存の処理へ渡す。
 if(!Number.isFinite(feet)||feet>F3+.7)return undefined
 if(feet>.24||u>9.1&&u<12.1&&w>4.4&&w<8.8){
  const y=upper(u,w,feet)
  if(y!==undefined)return y
  if(feet>.24)return false
 }
 // 1階の階段下と昇り口の手すり。
 if(u>9.1&&u<12.2&&w>3.62&&w<8.95)return u>10.9&&u<11.84&&w<4.62?G:false
 for(const r of rooms)if(inside(r,u,w))return blocked(u,w)?false:G
 // 玄関前の軒下。正面の壁・ガラスと、店先のワゴンを除く。
 const front=u<-6.7?2.3:u<-2.24?1.62:u<-.05?2.3:u<4.27?.62:2.24
 if(w<front&&u>-7.12&&u<13.52){
  if(w>-.42&&w<.62&&(u>-.85&&u<1.12||u>2.9&&u<4.42))return false
  if(w>1.3&&u>6.2&&u<9.2)return false
  return w>-1.2?0:undefined
 }
 return false
}
