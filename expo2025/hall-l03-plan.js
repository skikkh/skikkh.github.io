// L03 TEAM EXPO パビリオン（24-8）の平面・屋根・歩行。座標は風の広場の敷地座標[a,b]、単位m。
// a は広場から中庭へ、b は通りを南西へ。協会の公式案内図（Kaze-13・2025/9/15撮影）の
// TEステージ、TE4、BPの円弧と、既存24-8の外殻、KOMPASの真上写真44を重ねて室の境を決めた。
import {along,within} from './wind-forms.js'
export const rad=d=>d*Math.PI/180
export const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
// ステージの外殻。既存の壁の下端の頂点を時計回りに並べる。
export const shell=[[4.525,75.843],[4.21,74.17],[3.962,72.859],[3.986,71.732],[4.31,70.29],[4.902,69.35],[5.72,68.156],
 [6.1667,68.1526],[7.3184,67.6193],[8.5025,67.5055],[9.6277,68.1219],[10.7562,68.9149],[11.7535,69.9729],
 [12.3947,71.0039],[12.9141,72.2987],[13.1425,73.8613],[12.9882,75.0919],[12.5613,76.4583],[11.8821,77.6136]]
// 画面のある灰色の壁。外殻の内側と、裏の小室との間仕切り。
export const greyWall=[[11.72,77.49],[10.79,78.39],[9.63,79.05],[8.55,79.12],[7.55,78.83],[6.55,78.21],[5.80,77.30],[5.24,76.58]]
export const stageCentre=[8.55,73.45]
// 環状デッキの中心と内外の半径。KOMPAS 44とTEステージの床の境から。
export const ring={c:[8.9,64],inner:10.42,outer:13.1}
export const doorA=[-.47,73.167],doorB=[1.943,75.013]
export const doorLength=Math.hypot(doorB[0]-doorA[0],doorB[1]-doorA[1])
export const doorPoint=(u,v=0)=>{ // u: 右端の柱から左へ, v: 室内へ
 const c=(doorB[0]-doorA[0])/doorLength,s=(doorB[1]-doorA[1])/doorLength
 return [doorA[0]+c*u-s*v,doorA[1]+s*u+c*v]
}
// 引き分け戸の開いている範囲。2025/7/13の正面写真の戸当たりの比率。
export const doorGap=[.95,2.09]
// BP展示室。φは公式案内図と同じく右(+b)を0°、広場側(−a)へ時計回り。
// 半径は2025/7/13の入口写真から。展示板の見える間隔と円柱の幅で割り出した約3.1mと、
// 25枚・入口・通用口・機器箱・台が一周に納まる長さが一致する。外殻（lobe）との間は裏方で、資料がない。
export const lobe={c:[-.1,82.15],r:4.62}
export const bp={c:[-.2,80.9],shell:3.34,wall:3.15,column:.5,entry:[166,188],staff:[308,326.5],box:[327.5,346],desk:[346.8,358]}
export const polar=(deg,r)=>{const t=rad(deg);return [bp.c[0]-r*Math.sin(t),bp.c[1]+r*Math.cos(t)]}
const angle=(a,b)=>(Math.atan2(bp.c[0]-a,b-bp.c[1])*180/Math.PI+360)%360
export const pitch=11
export const panelAngles=[...Array.from({length:11},(_,i)=>192.5+i*pitch),...Array.from({length:14},(_,i)=>6.5+i*pitch)]
// TE4側の前室。2025/7/13の正面写真を扉の幅、子ども、画面の大きさで透視計算した平面。
// 館名の壁は扉の約1.9m奥で終わり、開口を抜けて左へ折れるとBPの入口に着く。
export const lobby={c:[-.783,76.301],r:3.45}
const D=doorPoint
const arc=(c,r,lo,hi,n)=>Array.from({length:n+1},(_,i)=>{const t=rad(lo+(hi-lo)*i/n);return [c[0]-r*Math.sin(t),c[1]+r*Math.cos(t)]})
export const nameWall=[D(doorLength,.16),D(doorLength,.88),D(2.1,1.25),D(1.30,1.85)]
export const nameBack=[D(2.5,1.21),D(2.14,1.365),D(1.37,1.945),D(1.30,1.85)]
export const passageLeft=[D(2.5,1.21),polar(bp.entry[1],bp.shell+.02)]
export const closetFace=[D(.84,2.72),D(1.75,2.72),polar(bp.entry[0],bp.wall)]
export const lobbyRight=[D(0,.16),...arc(lobby.c,lobby.r,184,52.6,16)]
export const signWall=[D(.84,2.72),lobbyRight.at(-1)]
export const foyer=[...lobbyRight,D(.84,2.72),...[...nameWall].reverse()]
export const passage=[D(1.30,1.85),D(.84,2.72),D(1.75,2.72),polar(bp.entry[0],bp.shell),polar(bp.entry[1],bp.shell),D(2.5,1.21),D(2.14,1.365),D(1.37,1.945)]
// 屋根の下面。既存の屋根面を格子で測った平面。天井は少し下へ離す。
export function roof(a,b){
 if(b<79.6&&a>3.2&&!(a<5&&b>77.2))return 6.345+.1145*(b-73)-.29*Math.abs(a-8.3)
 if(Math.hypot(a-lobe.c[0],b-lobe.c[1])<lobe.r)return Math.min(6.33+.2376*(b-79.25)+.23*(a+.5),6.54-.33*(a-1.5)-.02*(b-83))
 return Math.min(4.08+.092*(b-73)-.21*(a+.5),4.82)
}
export const inStage=(a,b)=>inside(a,b,stageRoom)
export const stageRoom=[...shell,...greyWall.slice(1)]
export function inside(x,z,loop){
 let hit=false
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const p=loop[j],q=loop[i]
  if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])hit=!hit
 }
 return hit
}
// 置いた物。円[a,b,半径]と線[p,q,半幅]。人の半径を加える前の実寸。
export const stools=[[7.35,72.55,0],[8.35,72.35,1],[9.35,72.6,0],[6.75,71.45,1],[7.85,71.3,2],[8.95,71.25,0],[9.95,71.55,2],[7.3,70.2,0],[8.5,70.1,1],[9.7,70.4,0]]
export const podium=[6.5,76.75],captionStand=[10.55,77.45],mist=[11.35,76.75],table=[[8.05,77.35],[9.15,77.4],.24]
export const chairs=[168,220,280,42,104]
export const areaSign=polar(333,1.42),rack=polar(322.5,2.86),outsideStand=D(2.43,-.33)
const round=[...stools.map(([a,b])=>[a,b,.19]),[...podium,.33],[...captionStand,.34],[...mist,.36],[6.98,78.18,.27],[10.03,78.18,.27]]
// 机、字幕画面の幅、画面を納めた枠、四枚の冷輻射パネル。
const rods=[[...table],[[9.98,77.70],[11.12,77.20],.05],[[9.83,78.77],[7.17,78.77],.35],[[11.02,77.93],[10.05,78.63],.06],[[6.08,77.52],[5.37,76.75],.06],[[12.46,73.4],[12.27,72.44],.06],[[4.38,72.11],[4.58,71.2],.06]]
export const counter=[D(.12,1.27),D(-1.0,1.27),.27]
export const lobbyScreen=[D(2.97,.58),D(2.04,.99),.2]
const seats=[...chairs.map(d=>[...polar(d,1.16),.31]),[...areaSign,.3],[...rack,.17]]
const person=.2
const near=(a,b,loop,w)=>{for(let i=1;i<loop.length;i++)if(within(a,b,loop[i-1],loop[i],w))return true;return false}
const legs=[shell.slice(2,6),shell.slice(13,16),[shell[18],...greyWall],[greyWall.at(-1),[5.18,76.85],[4.525,75.843]]]
const lobbyWalls=[lobbyRight,signWall,nameWall,nameBack,passageLeft,closetFace]
function stage(a,b){
 for(const leg of legs)if(near(a,b,leg,.24+person*.5))return false
 if(round.some(([u,v,r])=>(a-u)**2+(b-v)**2<(r+person)**2)||rods.some(([p,q,w])=>within(a,b,p,q,w+person)))return false
 return 0
}
// 開けた扉と口の前。地形側の判定は閉じた外壁の線に沿って約1m幅で止まるため、木床の上だけを通す。
const porches=[[D(.78,-.3),D(2.26,-.3),D(2.26,-1.45),D(.78,-1.45)],[[4.42,75.38],[4.02,73.25],[2.55,73.25],[2.55,74.6],[3.5,75.1]]]
// 数値は床高、falseは壁や物、undefinedは既存の判定へ返す。床はすべて中庭と同じ0m。
export function floorLevel(x,z,eye=1.67){
 if(x< -633||x> -606||z< -627.5||z> -604||eye>3.1)return
 const [a,b]=along(x,z)
 if(a< -5.4||a>14||b<66.8||b>87.8)return
 const d=Math.hypot(a-bp.c[0],b-bp.c[1]),t=angle(a,b),entry=t>bp.entry[0]&&t<bp.entry[1]
 if(d<bp.shell+.12){
  const edge=Math.asin(Math.min(1,person/Math.max(d,.3)))*180/Math.PI
  if(d>bp.wall-.3)return t>bp.entry[0]+edge&&t<bp.entry[1]-edge?0:false
  if(d<bp.column+person||seats.some(([u,v,r])=>(a-u)**2+(b-v)**2<(r+person)**2))return false
  if(t>bp.box[0]-4&&t<bp.box[1]+3&&d>bp.wall-.93||(t>bp.desk[0]-4||t<2)&&d>bp.wall-.76)return false
  return 0
 }
 // 前室。扉の敷居から白い壁まで。
 const u=((a-doorA[0])*(doorB[0]-doorA[0])+(b-doorA[1])*(doorB[1]-doorA[1]))/doorLength
 const v=((b-doorA[1])*(doorB[0]-doorA[0])-(a-doorA[0])*(doorB[1]-doorA[1]))/doorLength
 if((a-outsideStand[0])**2+(b-outsideStand[1])**2<(.17+person)**2)return false
 if(u>0&&u<doorLength&&Math.abs(v)<.36)return u>doorGap[0]+person&&u<doorGap[1]-person?0:false
 if(v>.3&&Math.hypot(a-lobby.c[0],b-lobby.c[1])<lobby.r+.1){
  if(!inside(a,b,foyer)&&!inside(a,b,passage)||lobbyWalls.some(w=>near(a,b,w,.03+person)))return false
  if([counter,lobbyScreen].some(([p,q,w])=>within(a,b,p,q,w+person)))return false
  return 0
 }
 if(inStage(a,b))return stage(a,b)
 // 開口の外側へ半歩分だけ床をつなぐ。柱と蛇籠の端は歩かせない。
 for(const [from,to]of [[0,2],[5,13],[15,18]]){
  const line=shell.slice(from,to+1)
  if(!near(a,b,line,.55))continue
  if(within(a,b,line[0],line[0],.24+person)||within(a,b,line.at(-1),line.at(-1),.24+person))return false
  return stage(a,b)
 }
 if(porches.some(p=>inside(a,b,p)))return 0
}
