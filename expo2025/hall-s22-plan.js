// S22 英国館の館内座標と歩ける床。単位 m。
// u は正面の壁沿い（右が正）、d は奥から正面へ。既存外壁の実測面と WOO Architects の各階平面図を重ね、
// 図面 1px = 0.0460m(u) / 0.0455m(d) で換算した。外壁・三つの扉・柱との差は 5〜15cm。
const turn=16.5*Math.PI/180
export const C=Math.cos(turn),S=Math.sin(turn)
export const toWorld=(u,d)=>[C*u-S*d,S*u+C*d]
export const toHall=(x,z)=>[C*x+S*z,-S*x+C*z]
// 斜めの棟。a は北の角から南西の壁へ、b は外壁から中庭側へ。
const q=Math.SQRT1_2,cornerU=-144.32,cornerD=129.14
export const fromRamp=(a,b)=>[cornerU+(b-a)*q,cornerD+(a+b)*q]
export const toRamp=(u,d)=>[(d-cornerD-u+cornerU)*q,(d-cornerD+u-cornerU)*q]
// 1階は前庭と段差なし。階段は図面の踏面から27段、3階の床は測量の9.51m。
// 同じ蹴上げで割ると2階は4.37m。スロープの総延長71.8mでは約1/16.5になる。
export const ground=.03,upper=4.37
const slopes=[
 [[2.66,12.15],[13.66,23.2]],
 [[23.2,14.78],[13.3,4.92]],
 [[4.92,13.26],[14.76,23.2]],
 [[23.2,13.57],[12.1,2.53]]
]
const run=slopes.flat().reduce((n,[a,b])=>n+Math.abs(b-a),0)
export const grade=(upper-ground)/run
const start=[ground]
for(const lane of slopes)start.push(start.at(-1)+grade*lane.reduce((n,[a,b])=>n+Math.abs(b-a),0))
export const landings=start
export function laneHeight(k,a){
 let h=start[k]
 for(const [s,e] of slopes[k])h+=grade*Math.abs(e-s)*Math.min(1,Math.max(0,(a-s)/(e-s)))
 return h
}
export const laneBreaks=k=>slopes[k].flat().slice().sort((a,b)=>a-b)
// 1階から中間の踊り場まで12段、折り返して15段。
export const riser=(upper-ground)/27,half=ground+12*riser
export const stairs={lower:[139.6,136.2],rise:[136.6,140.75],left:[-133.76,-132.3],right:[-132.07,-130.6]}

function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
const box=(u0,u1,d0,d1,y)=>({y:typeof y==='number'?()=>y:y,hit:(u,d)=>u>=u0&&u<=u1&&d>=d0&&d<=d1})
const poly=(points,y)=>({y:()=>y,hit:(u,d)=>inside(u,d,points)})
const lane=(a0,a1,b0,b1,y)=>({y:typeof y==='number'?()=>y:(u,d,a)=>y(a),hit:(u,d,a,b)=>a>=a0&&a<=a1&&b>=b0&&b<=b1})
// 壁から体の幅を引いた範囲。隣り合う場所は少しずつ重ね、切れ目で止まらないようにする。
const zones=[
 // 展示の入口と前庭。1階右奥のもう一つの二枚戸はギフトショップで、展示の入口ではない。
 box(-141.6,-136.3,146.05,147.7,0),
 box(-139.8,-138.15,143.8,146.2,(u,d)=>d>145.1?0:ground),
 // 部屋1。左奥からスロープへ。
 poly([[-139.87,144.02],[-134.45,144.02],[-134.45,137.35],[-137.567,137.35],[-138.3,138.7],[-139.87,140.1]],ground),
 lane(1.03,2.42,1,12.2,ground),
 // 4往復の展示スロープ。
 lane(1,23.3,.95,2.3,a=>laneHeight(0,a)),
 lane(23.1,24.85,.95,4.85,start[1]),
 lane(4.7,23.3,3.24,4.86,a=>laneHeight(1,a)),
 lane(3.15,4.94,3.24,7.29,start[2]),
 lane(4.8,23.3,5.75,7.29,a=>laneHeight(2,a)),
 lane(23.1,24.85,5.75,9.86,start[3]),
 lane(2.4,23.3,8.2,9.86,a=>laneHeight(3,a)),
 lane(1.03,2.56,8.2,10.4,upper),
 // 部屋3 PIX ロビー。
 lane(1.0,2.2,9.8,12.4,upper),
 poly([[-138.3,138.95],[-143.2,143.72],[-143.2,144.05],[-140,144.05],[-140,142.85],[-137.1,140.04],[-137.1,137.75],[-137.6,137.42]],upper),
 box(-142.2,-140.88,143.7,145.1,upper),
 // 部屋4 PIX、部屋5 フィナーレ。
 box(-143.5,-134.45,144.85,154.08,upper),
 box(-134.9,-133.3,148.65,149.96,upper),
 poly([[-133.66,144.85],[-127.55,144.85],[-127.55,149.9],[-128.72,151.0],[-133.66,151.0]],upper),
 box(-127.6,-124.65,144.85,146.35,upper),
 box(-128.5,-127.15,143.7,145.2,upper),
 // 2階の退場ロビー、昇降機前、階段の間。
 box(-130.7,-120.7,140.15,143.86,upper),
 box(-130.05,-125.75,137.8,140.3,upper),
 box(-133.48,-130.3,140.7,143.86,upper),
 // 出口右側のバー。
 box(-122.4,-120.86,143.6,145.3,upper),
 box(-123.3,-114.5,145.15,153.9,upper),
 // 階段。踏面の中央を通る勾配として返す。
 box(-133.55,-132.5,136.4,140.85,(u,d)=>half+(upper-half)*Math.min(1,Math.max(0,(d-136.6)/4.15))),
 box(-133.55,-132.35,135.05,136.62,half),
 box(-132.6,-130.85,135.05,136.22,half),
 box(-131.87,-130.8,136.1,139.75,(u,d)=>ground+(half-ground)*Math.min(1,Math.max(0,(139.6-d)/3.4))),
 // 1階の売店。階段の足元から正面と側面の二つの戸へ出る。
 box(-133.48,-124.4,139.65,149.6,ground),
 box(-130.05,-124.4,137.8,139.9,ground),
 box(-129.75,-128.3,149.3,151.7,(u,d)=>d>149.87?0:ground),
 box(-136.3,-133.3,146.2,147.9,(u,d)=>u<-134.36?0:ground),
 // 売店から続く食堂。
 box(-124.7,-123.3,144.9,146.45,ground),
 box(-124.05,-119.35,144.95,154.55,ground),
 box(-119.6,-114.45,149.95,154.55,ground)
]
// [下階か, u0, u1, d0, d1]。什器の縁から0.2mを含む。
export const stools=[[-130.9,149.5],[-129.35,149.75],[-131.3,148.05],[-129.6,148.15],[-128.35,147.65],[-130.35,146.85]]
export const diningTables=[
 [-123.35,148.05],[-123.35,149.98],[-123.35,151.92],[-123.35,153.86],
 [-121.43,147.66],[-121.43,149.68],[-121.43,151.57],[-121.43,153.47],
 [-118.0,152.45],[-118.0,153.17],
 [-115.15,150.55],[-115.15,151.76],[-115.15,152.46],[-115.15,153.7]
]
export const barTables=[[-122.55,149.55],[-122.55,151.54],[-122.55,153.5],[-117.35,149.6],[-117.35,151.56],[-117.35,153.5]]
export const lounge=[[-115.4,150.35],[-115.4,152.8]]
const blocks=[
 // 入口の台座、冷風機。
 [1,-142.3,-140.62,145.5,147.45],
 // PIX の部屋の操作台。
 [0,-142.18,-135.78,146.25,152.65],
 ...stools.map(([u,d])=>[0,u-.4,u+.4,d-.4,d+.4]),
 // 退場ロビーの壁と受付台。
 [0,-125.75,-120.4,137.3,140.13],[0,-128.2,-127.1,139.4,140.1],[0,-121.95,-120.4,141.25,142.55],
 // 階段の間の仕切り。3階へ続く階段は閉鎖。
 [0,-130.86,-130.1,134,142.62],[0,-132.4,-130.6,140.6,141.6],[0,-132.4,-131.9,136.5,141.7],
 // 売店の什器。
 [1,-133.6,-133.1,140.4,143.75],[1,-131.25,-130.1,142.25,145.05],[1,-128.75,-127.85,142.9,145.05],
 [1,-132.45,-129.65,146.5,147.65],[1,-128.25,-126,146.5,147.65],
 [1,-133.2,-130.5,148.7,149.6],[1,-127.4,-124.7,148.7,149.6],[1,-124.8,-124.1,146.55,149.7],
 [1,-124.85,-124.1,139.4,144.6],[1,-127.75,-124.4,140.15,141],[1,-128.3,-124.1,139.35,139.95],
 [1,-133.8,-132.0,139.3,139.8],[1,-130.9,-130.35,137.5,139.85],
 // 食堂の卓と提供台。
 ...diningTables.map(([u,d])=>[1,u-.55,u+.55,d-.48,d+.48]),
 [1,-119.3,-117,144.6,149.85],
 // バー。
 [0,-120,-115.1,144.7,148.15],[0,-123.7,-121.7,146.9,148.08],
 ...barTables.map(([u,d])=>[0,u-.62,u+.62,d-.62,d+.62]),
 ...lounge.map(([u,d])=>[0,u-.75,u+.75,d-.6,d+.6])
]
// 建物の内側。床がない所は通行不可。前庭側は既存の判定に戻す。
function indoors(u,d,a,b,high){
 if(a>=0&&a<=25.9&&b>=0&&b<=10.75)return true
 if(u> -134.4&&u< -113.5&&d>134.1&&d<149.9)return true
 if(u> -144.4&&u<= -134.4&&d>136.3&&d<145.12)return a>0
 if(u> -124.45&&u< -113.5&&d>=149.9&&d<155)return true
 return high&&u> -144.45&&u< -113.5&&d>144.8&&d<155
}
export function hallFloor(x,z,eye){
 if(x< -199||x> -146||z<82||z>118)return undefined
 const [u,d]=toHall(x,z)
 if(u< -163||u> -113||d<128.9||d>155.2)return undefined
 const [a,b]=toRamp(u,d)
 let best,gap=1.05
 for(const zone of zones){
  if(!zone.hit(u,d,a,b))continue
  const y=zone.y(u,d,a,b),k=Math.abs(y+1.67-eye)
  if(k<gap){gap=k;best=y}
 }
 const low=(best??eye-1.67)<2.8
 for(const [below,u0,u1,d0,d1] of blocks)if(!!below===low&&u>u0&&u<u1&&d>d0&&d<d1)return false
 if(best!==undefined)return best
 return indoors(u,d,a,b,eye>4)?false:undefined
}
