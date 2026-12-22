// C03 ドイツ館。世界座標 m。円筒の中心・半径・窓は点群建物 3-17-0 の外壁と焼き込みの柄から実測。
// B=緑のバイオスフィア(C4) C=Dream Machine(C1) D=循環経済(C2) A=Circular Me(C3)。番号は設計者LAVAの写真名による。
export const rooms={
 B:{x:169.95,z:-193.92,r:8.87,top:7.86},
 A:{x:155.96,z:-197.97,r:8.32,top:9.14},
 C:{x:164.68,z:-181.1,r:7.31,top:8.84},
 D:{x:153.2,z:-185,r:7.38,top:10.08}
}
const {A,B,C,D}=rooms
export const low=.962,mid=1.5,high=3.4
export const rad=Math.PI/180
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const polar=(o,r,deg)=>[o.x+r*Math.cos(deg*rad),o.z+r*Math.sin(deg*rad)]
export const angleOf=(o,x,z)=>Math.atan2(z-o.z,x-o.x)/rad
const dist=(o,x,z)=>Math.hypot(x-o.x,z-o.z)
// 館内の坂。Bの下段は戸口0.96mからC室1.50mへ、C室外周の坂は3.40mの上階へ。
export const rampB={r0:5.62,r1:7.72,a0:-20,a1:78}
export const rampC={r0:5.68,r1:7.12,a0:-14,a1:163}
export const heightB=deg=>low+(mid-low)*clamp((deg-rampB.a0)/(rampB.a1-rampB.a0))
export const heightC=deg=>mid+(high-mid)*clamp((deg-rampC.a0)/(rampC.a1-rampC.a0))
export const drum={r0:5.36,r1:5.66,a0:-40,a1:262}
export const retaining={r:4.75,a0:-37,a1:86}
export const ringScreen={x:155.6,z:-198.2,r:4.2,y0:5.95,y1:8.3}
export const table={x:153,z:-185.2,r:1.32}
export const screenWall={r:6.35,a0:72,a1:215}
export const recess=[[176.287,-199.51],[175.289,-197.722],[175.565,-196.111],[177.755,-196.893],[178.177,-197.358]]
export const doorway=[[175.998,-196.266],[177.538,-196.815]]
export const core=[[159.02,-190.72],[161.2,-191.42],[162.72,-188.46],[160.55,-187.35]]
export const exitDoor=[[166.621,-202.135],[167.843,-202.518]]
// 段差のある縁。上段の縁は幹の植え床で閉じる。
export const upperEdge=[polar(B,4.75,86),[166.69,-188.12]]

// 家具。[種別, x, z, 半径 または 幅, 奥行, 向き, 階の床高]
export const solids=[
 ['disc',170.15,-195.7,1.24,0,0,high],          // 循環型エネルギーの丸い植え床
 ['box',169.05,-197.25,1.75,.62,-.52,high],      // 水素のピンボール
 ['box',168.45,-191.45,2.25,.86,.2,high],        // 台形の植え床
 ['box',165.55,-197.9,2.35,1.05,.12,high],       // 都市模型の台
 ['box',164.08,-197.75,.32,2.1,.12,high],         // 二面の映像
 ['box',165.35,-189.12,2.5,.72,-.06,high],       // 素材の輪
 ['box',172.55,-196.45,.5,.55,-.9,high],['box',172.95,-194.3,.5,.55,-1.5,high],
 ['disc',164.9,-201.0,.52,0,0,high],
 ['box',170.95,-200.75,1.6,1.05,.14,high],['disc',173.05,-199.75,.2,0,0,high], // 返却の滑り台、円盤の操作台
 ['disc',ringScreen.x,ringScreen.z,.97,0,0,high],
 ['disc',table.x,table.z,table.r,0,0,high]
]
const sofaR=[2.3,3.42]
export const sofas=[[-38,30],[52,122],[142,212],[232,302]].map(([a,b])=>({a,b,r0:sofaR[0],r1:sofaR[1]}))
const pad=.2
function solid(x,z,y){
 for(const [k,u,v,w,d,a,h]of solids){
  if(Math.abs(h-y)>.6)continue
  const dx=x-u,dz=z-v
  if(k==='disc'){if(dx*dx+dz*dz<(w+pad)**2)return true;continue}
  const c=Math.cos(a),s=Math.sin(a)
  if(Math.abs(dx*c-dz*s)<w/2+pad&&Math.abs(dx*s+dz*c)<d/2+pad)return true
 }
 if(Math.abs(y-high)<.4){
  const r=dist(ringScreen,x,z)
  if(r>sofaR[0]-.12&&r<sofaR[1]+pad){
   const t=angleOf(ringScreen,x,z),e=9/r
   if(sofas.some(({a,b})=>{const d=((t-a+720)%360);return d<b-a+e||d>360-e}))return true
  }
 }
 return false
}
const near=(x,z,[a,b],[c,d])=>{
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
 return Math.hypot(x-a-u*t,z-b-v*t)
}
const inside=(x,z,p)=>{
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
// 屋外の坂。両側の壁は点群 1.286m の断面、床は同じモデルの上向き面。
const walk=[[184.1,-220.2,.1],[184.5,-217.6,.13],[185.25,-214.6,.32],[185.75,-211.6,.47],[185.95,-208.6,.61],[185.55,-205.6,.73],[184.05,-202.6,.87],[182,-200.8,.958],[180,-199.75,.962],[177.2,-198.7,.962]]
const lanes=[1.35,1.35,1.3,1.3,1.3,1.35,1.5,1.55,1.5,1.4]
function outerRamp(x,z){
 if(x<176||z> -196.4||z< -221.4)return
 let best=9,value
 for(let i=1;i<walk.length;i++){
  const [a,b,h]=walk[i-1],[c,d,k]=walk[i],u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
  const e=Math.hypot(x-a-u*t,z-b-v*t)-(lanes[i-1]+(lanes[i]-lanes[i-1])*t)
  if(e<best){best=e;value=h+(k-h)*t}
 }
 return best<0?value:undefined
}
// 凹みの中と戸口。Bの下段の坂に続く。
const porch=[[176.75,-199.45],[175.62,-197.72],[175.82,-196.42],[177.62,-197.04],[178.15,-197.75]]
// テラス 3.40m。建物の外周から0.3m、舞台側は手すりの内側。
const terrace=[[150.2,-216],[150.2,-204.4],[163.9,-200.2],[171.7,-203.2],[173.0,-204.75],[169.6,-206.9],[168.05,-209.9],[169.0,-213.1],[170.3,-214.7],[172.1,-216.3],[169.9,-217.9],[168.6,-217.9],[168.6,-216.6]]
const stairFoot=[176.95,-221.05],stairDir=[-.779,.628]
export function stair(x,z){
 const dx=x-stairFoot[0],dz=z-stairFoot[1],d=dx*stairDir[0]+dz*stairDir[1],e=-dx*stairDir[1]+dz*stairDir[0]
 if(d< -.5||d>7.35||Math.abs(e)>1.62)return
 // 既設の二本の手すり
 if(near(d,e,[-.4,.55],[7.6,.87])<.17||near(d,e,[.6,-1.6],[7.2,-.78])<.17)return false
 // 1.8mに踊り場。点群の床面をならした値。
 return d<3.55?.1+Math.max(0,d)*1.7/3.55:d<4.3?1.8:1.8+(d-4.3)*1.6/3.05
}
export function levels(x,z){
 const out=[],b=dist(B,x,z),tb=angleOf(B,x,z),c=dist(C,x,z),tc=angleOf(C,x,z),d=dist(D,x,z),a=dist(A,x,z)
 // 1 下段
 if(b<8.6&&b>rampB.r0&&b<rampB.r1&&tb>-20.5&&tb<92&&!(c<drum.r1+.1))out.push(heightB(tb))
 if(inside(x,z,porch)||near(x,z,[176.768,-196.541],[176.9,-195.6])<.52)out.push(low)
 // 2 C室の円の中と前室
 const tcw=(tc+360)%360
 if(c<4.25)out.push(mid)
 else if(z>-188.28&&(c<6.1?tc>-93&&tc<-45:c<8.6&&tc>-84&&tc<-28&&(b<8.55||c<C.r-.1)))out.push(mid)
 // 3 外周の坂
 if(c>rampC.r0+.12&&c<rampC.r1-.1){
  if(tc>-32&&tc<=166)out.push(heightC(tc))
  else if(tcw>166&&tcw<236)out.push(high)
 }
 // 4 上階。壁と衝立は外す
 const upper=()=>{
  if(inside(x,z,core)||core.some((p,i)=>near(x,z,p,core[(i+1)%4])<.2))return false
  if(d<D.r-.22){
   const td=(angleOf(D,x,z)+360)%360
   if(c<drum.r1+.2)return false
   if(td>70&&td<217)return d<screenWall.r-.28
   return true
  }
  // 円どうしの重なりは開口の幅だけ通す
  if(a<A.r-.24)return true
  if(c>drum.r1+.2&&c<C.r-.2&&tcw>166&&tcw<236)return true
  if(b<B.r-.26){
   if(tb>-46&&tb<88){if(b>3.78)return false}
   else if(tb>=88&&tb<=145&&z> -188.95)return false
   // 黒い壁の前の植え床
   if(tb<-44&&tb> -94&&b>7.35)return false
   return true
  }
  // 出口
  if(near(x,z,[167.35,-201.6],[166.95,-203.4])<.42)return true
  return false
 }
 if(upper())out.push(high)
 return out
}
const footprint=(x,z)=>{for(const o of [A,B,C,D])if(dist(o,x,z)<o.r+.28)return true;return false}
export function floor(x,z,eye){
 if(!(x>144.5&&x<189.5&&z> -222.4&&z< -172.6))return
 const foot=eye-1.67
 const list=levels(x,z)
 const porchOnly=inside(x,z,porch)
 const outer=porchOnly?undefined:outerRamp(x,z)
 if(outer!==undefined)list.push(outer)
 const step=stair(x,z)
 if(step===false)return false
 if(step!==undefined)list.push(step)
 else if(!footprint(x,z)&&Math.hypot(x-160.72,z+219.9)>7.75&&inside(x,z,terrace))list.push(high)
 let best
 for(const h of list)if(Math.abs(h-foot)<.46&&(best===undefined||Math.abs(h-foot)<Math.abs(best-foot)))best=h
 if(best!==undefined)return solid(x,z,best)?false:best
 if(footprint(x,z))return false
 // 坂と階段の縁から地面へ飛び降りない。高さが地面に近い端は既存の判定へ渡す。
 if(foot>.42&&foot<3.9&&x>150&&(list.length||outerNear(x,z)||foot>.6))return false
 if(outerNear(x,z))return false
}
function outerNear(x,z){
 if(x<176.5||z> -196.4||z< -219.6)return false
 for(let i=1;i<walk.length;i++){
  const [a,b]=walk[i-1],[c,d]=walk[i],m=near(x,z,[a,b],[c,d])
  if(m<1.95)return true
 }
 return false
}
// 点検用の順路。操作の地点と同じ点を通る。
export const route=[
 [184.2,-221.8],[184.5,-217.6],[185.75,-211.6],[185.55,-205.6],[182,-200.8],[178.6,-199.2],[176.8,-197.6],[176.9,-195.7],
 [176.5,-193.2],[175.4,-190.2],[172.9,-187.9],[169.9,-187.25],[168,-186.3],[165.6,-183],[168.4,-186.3],[170,-184.9],[171,-182],[171,-179.5],
 [168.5,-175.95],[164.7,-174.7],[161,-175.9],[159,-178.1],[158.1,-181.2],[156,-182.6],[153.2,-182.8],[150.9,-183.7],[150.6,-186.5],[153.2,-188.4],[154.7,-191.2],
 [153.2,-192.6],[150.2,-195.4],[149.5,-199.6],[151.2,-203.6],[155.4,-205],[160.1,-202.6],[161.4,-198.4],[163.8,-195.2],[166.5,-194.2],[168.4,-193.9],[167.4,-195.9],[167.45,-198.9],[167.3,-200.2],[167.3,-201.6],[167,-203.4],
 [166.6,-206.8],[166.8,-213],[168.6,-215.7],[171.03,-216.28],[177.26,-221.3],[178.2,-222.05]
]

// 外壁の窓。[円筒, 角度0, 角度1, x0,z0, x1,z1, 下端, 上端]。3-17-0 の柄から40px/mで測った値
export const windows=[
['B',-130.6,-124.3,164.25,-200.77,164.976,-201.306,3.43,7.52],['B',-122.4,-114.7,165.288,-201.495,166.288,-201.991,3.43,7.52],['B',-112.8,-104,166.621,-202.135,167.843,-202.518,3.43,7.52],['B',-102.2,-94.1,168.171,-202.597,169.344,-202.738,3.43,7.52],
['B',-20.9,-12.5,178.222,-197.095,178.581,-195.942,2.43,7.52],['B',-10.9,-2.7,178.656,-195.637,178.79,-194.38,2.43,7.52],['B',-.6,7.6,178.82,-194.05,178.781,-192.86,2.43,7.52],['B',9.2,18,178.741,-192.547,178.459,-191.287,2.43,7.52],['B',19.4,27.6,178.374,-191.007,177.915,-189.9,3.6,7.52],['B',29.3,38,177.759,-189.595,177.074,-188.518,4.78,7.52],
['A',-140.7,-130.6,149.549,-203.336,150.538,-204.316,3.43,6.08],['A',-129,-119.7,150.78,-204.512,151.855,-205.182,3.43,6.08],['A',-117.8,-107.2,152.171,-205.35,153.519,-205.883,3.43,6.08],['A',-105.3,-96.4,153.854,-206.006,155.048,-206.218,3.43,6.08],['A',-94.2,-85.7,155.426,-206.264,156.59,-206.247,3.43,6.08],['A',-83.2,-74.1,157.018,-206.23,158.221,-205.946,3.43,6.08],['A',-71.8,-62.3,158.604,-205.821,159.802,-205.312,3.43,6.08],['A',-60.3,-51.6,160.117,-205.148,161.111,-204.499,3.43,6.08],
['C',33.7,45.1,170.674,-176.847,169.729,-175.801,5.75,8.5],['C',46.6,57.7,169.535,-175.625,168.429,-174.855,5.75,8.5],['C',59.5,71.4,168.167,-174.698,166.845,-174.155,4.55,8.5],['C',72.8,84.3,166.601,-174.078,165.248,-173.858,4.58,8.5],['C',86,98,164.972,-173.833,163.545,-173.937,4.58,8.5],['C',99.6,111.3,163.272,-173.973,161.953,-174.369,4.58,8.5],['C',112.9,125.1,161.697,-174.466,160.436,-175.169,4.58,8.5],
['D',-178.7,-166.8,145.836,-185.205,146.121,-186.622,5.83,9.75],['D',-164.7,-152.7,146.214,-186.944,146.728,-188.305,5.83,9.75],['D',103.5,114.6,151.439,-177.801,150.149,-178.243,7,9.75],['D',116.1,126.8,149.905,-178.354,148.788,-179.049,5.83,9.75],['D',128.7,140.2,148.525,-179.227,147.518,-180.221,5.83,9.75],['D',141.9,152.8,147.339,-180.453,146.626,-181.587,5.83,9.75],['D',154.9,165.3,146.476,-181.893,146.079,-183.092,5.83,9.75],['D',167.4,179.6,146.004,-183.423,145.833,-184.913,5.83,9.75]
]
