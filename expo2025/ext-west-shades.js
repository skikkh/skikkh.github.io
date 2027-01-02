// 西ゲートの店の前と、その東の食事場所の傘と長椅子。離れても消えないよう、館の近景とは別に置く。
// 東の食事場所の傘12本は、協会の360度実写 963-2・3 と 964-2・3（2地点）で確かめた。写真とのずれは中央2.2画素、最大5.8画素。
// 店の前の傘4本は 926-3 と 918-4（2地点）で確かめた。ずれは最大2.9画素。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {parasols,sideParasols} from './ext-common-p-parasol.js'
// 枠の原点は正面の窓の面。u は family-centres.js と同じで、右の翼の外壁は z=-9.08。
export const place=[-504.5403,-226.1921,.831954,.554844]
// 長椅子の中心 u,z と長手の向き。壁沿い8台と、傘のまわり11台。
export const benches=[
  [-16,.62,0],[-13.4,.62,0],[-10.55,.62,0],[-8.7,.62,0],[-5.6,.62,0],[-3.3,.7,0],[-1.45,.6,0],[.8,.6,0],
  [-11.3,6.5,0],[-11,4.95,0],[-13.4,4.4,1.5],[-9.55,5.3,1.6],[-8.2,6.6,-.05],
  [-6.55,5.2,1.55],[-5.35,3.3,0],[-3.15,4.8,1.6],[-1.5,4.3,1.65],[-.6,6,-.05],[.95,4.9,1.5]
]
// 傘の台座の中心 u,z と一辺。閉じた傘、開いた傘2基、四連の傘。
export const stands=[[-11.6,4,1.16,0],[-5.6,4.3,1.16,0],[.04,4.2,1.16,0],[16.3,-3.3,1.2,.15]]
const turn=33.7*Math.PI/180,C=Math.cos(turn),S=Math.sin(turn),q=Math.PI/2
// u は壁の長手、w は壁面から広場への距離。
export const courtPoint=(u,w)=>[-433+u*C-(w-3.97)*S,-225+u*S+(w-3.97)*C]
// [u, w, 椅子の並び]
export const courtMasts=[
  [-7.46,27.08,'輪'],[-7.28,20.45,'輪'],[-7.22,13.41,'輪'],[-7.33,6.31,'壁側'],
  [.15,20.38,'平行'],[.19,13.32,'平行'],[.23,6.46,'平行'],[8.14,12.65,'斜め'],
  [14.6,12.74,'輪'],[14.48,5.88,'輪'],[20.74,5.59,'両脇'],[26.99,4.17,'逆輪']
]
// 傘の柱から長椅子の中心までの u,w と、長手の向き。輪は4本の実測の平均。
const plans={
  輪:[[-.12,1.15,0],[1.38,.15,q],[-1.38,-.15,q],[.25,-1.05,0]],
  逆輪:[[.2,1.1,0],[1.38,-.1,q],[-1.38,.1,q],[-.1,-1.1,0]],
  平行:[[.12,1.12,0],[0,-.9,0]],
  斜め:[[.4,.95,0],[.05,-.95,0]],
  両脇:[[-.82,.2,q],[.95,.25,q]],
  壁側:[[0,-.9,0],[-1.2,0,q]]
}
export const courtBenches=courtMasts.flatMap(([u,w,p])=>plans[p].map(([a,b,t])=>[...courtPoint(u+a,w+b),turn+t]))
// 小さな腰掛け [u,w,向き]。w55-shade.js が描く。
export const courtStools=courtMasts.filter(m=>m[2]==='平行').flatMap(([u,w])=>[[u-1.15,w+1.2,0],[u+1.4,w+1.15,0]])
const box=(x,z,a,u,v)=>{const c=Math.cos(a),s=Math.sin(a);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,r])=>[x+p*c-r*s,z+p*s+r*c])}
export const courtBlocks=[...courtBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),...courtMasts.map(([u,w])=>({points:box(...courtPoint(u,w),turn,.56,.56),h:2.5}))]
const front=(u,z)=>[place[0]+u*place[2]-z*place[3],place[1]+u*place[3]+z*place[2]],lean=Math.atan2(place[3],place[2])
// 店の前の長椅子。壁ぎわの8台は太い脚、傘のまわりの11台は細い枠の脚（918-4 で輪の形の脚を確認）。
export const frontBenches=benches.map(([u,z,a],i)=>[...front(u,z),lean+a,i<8?'W':'C'])
export function westShades(scene,light,ground){
  const X=-432,Z=-216,court=workbench(scene,light,'西ゲートの東の食事場所の傘と長椅子',X,Z,30,ground).end()
  sideParasols(court.group,light,courtMasts.map(([u,w])=>{const [x,z]=courtPoint(u,w);return [x-X,ground(x,z),z-Z,turn]}),'西ゲートの東の食事場所・四連傘')
  benchRows(court.group,light,courtBenches.map(([x,z,a])=>[x-X,z-Z,a,'C',sunned,ground(x,z)]),{name:'西ゲートの東の食事場所・木の長椅子',auto:true,open:true})
  const P=-507,Q=-224,shop=workbench(scene,light,'西ゲートの店の前の傘と長椅子',P,Q,30,ground).end(),at=(s,a)=>{const [x,z]=front(s[0],s[1]);return [x-P,ground(x,z),z-Q,lean+a]}
  const [shut,left,right,four]=stands
  parasols(shop.group,light,'shut',[at(shut,0)],'西ゲートの店の前・閉じた傘')
  parasols(shop.group,light,'mid',[at(left,.105),at(right,-.244)],'西ゲートの店の前・黒い柱の傘')
  sideParasols(shop.group,light,[at(four,four[3])],'西ゲートの店の前・四連傘')
  benchRows(shop.group,light,frontBenches.map(([x,z,a,t])=>[x-P,z-Q,a,t,sunned,ground(x,z)]),{name:'西ゲートの店の前・木の長椅子',auto:true,open:true})
}
