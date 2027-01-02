// セルビア館（36-2）の前の赤い床へ上がる口の両脇の手すり。
// 位置は360度実写84から。緑の壁の枠10枚の下の角で立ち位置を逆算し（ずれ平均4画素、立ち位置 X-234.7 Z-135.4）、
// 柱の方位と、空中写真から起こした赤茶の帯（ext-c-south-ground.js の redWalk）の外の縁との交点に置いた。位置の誤差は約0.5m。
// 奥の列は、来場者の写真 2025-05-30 で読んだ赤い床の縁に合わせて約0.4m寄せた。
// 床は一段高く、柱は床、段、斜面の上に立つ。西の口の3列は来場者の写真 2025-09-30 と 2025-05-30 から。
// 実物の手すりは白く、間に青い帯が渡るが、色を確かめた資料が1種類だけなので、館の金具と同じ灰色のままにする。
import {serbiaLevel} from './ext-c-serbia-front.js'
import {west} from './ext-c-serbia-deck.js'
import {workbench} from './facility-kit.js'
const metal=0x9a9ca4
// 柱 [x, z, 柱の長さ]。列ごとに、奥から広場側へ下がる順。
const {P0,M0,along,leftDir,go}=west,row=(p,d,off,ts,h)=>ts.map(t=>{const q=go(p,d,t);return [q[0]+off[0],q[1]+off[1],h]})
export const rails=[[[-227.6,-158.35,.85],[-227.62,-157.75,.85],[-227.72,-156.45,.80]],[[-222.0,-153.95,.85],[-223.5,-154.25,.85],[-224.1,-154.3,.85],[-224.62,-153.98,.80]],
 // 西の口: 斜面と段の間、斜面の青い広場の側、段の広場の側
 row(P0,along,[0,0],[4.1,3.3,2.5,1.75,1.15],.85),row(M0,leftDir,[.09,.10],[4.6,3.7,2.8,1.9,1.0],.85),[[-233.45,-167.5,.85],[-233.75,-167.52,.85],[-234.2,-167.32,.85]]]
export const tube=.024,over=.32
export function parts(ground){
 const post=[],bar=[]
 for(const row of rails){
  const tops=row.map(([x,z,h])=>{const y=ground(x,z)+(serbiaLevel(x,z)??0);post.push([[x,y,z],[x,y+h,z]]);return [x,y+h,z]})
  for(let i=1;i<tops.length;i++)bar.push([tops[i-1],tops[i]])
  // 先は最後の柱を越えて、同じ傾きで少し伸びる。
  const [a,b]=tops.slice(-2),l=Math.hypot(...b.map((v,i)=>v-a[i]));bar.push([b,b.map((v,i)=>v+(v-a[i])/l*over)])
 }
 return {post,bar}
}
export function serbiaTerrace(scene,light,ground){
 const kit=workbench(scene,light,'セルビア館の前の手すり',-226,-156,8,ground),{post,bar}=parts(ground)
 for(const [a,b]of [...post,...bar])kit.pipe(a,b,tube,metal,'普通',10)
 tactileLines(kit,ground)
 return kit.end()
}
// 西の斜面を上る点字の線4本と口の点、口の溝蓋。南の段の前と上の点。
export function tactile(){
 const bars=[],dots=[],{M1,run}=west,c=go(go(M0,[.316,.949],.52),along,.5),n=[.568,.823]
 for(let j=0;j<4;j++){const o=(j-1.5)*.075,a=go(go(c,along,.35),n,o);bars.push([a,go(a,along,run-.3)])}
 for(let i=0;i<4;i++)for(let j=0;j<12;j++)dots.push(go(go(c,along,-.2+i*.075+.05),n,(j-5.5)*.075))
 return {bars,dots,drain:[go(M0,[.949,-.316],.16),go(M1,[.949,-.316],.16)]}
}
function tactileLines(kit,ground){
 const {bars,dots,drain}=tactile(),y=([x,z])=>ground(x,z)+(serbiaLevel(x,z)??0)+.014
 for(const [a,b]of bars)for(let i=0;i<8;i++){const p=a.map((v,k)=>v+(b[k]-v)*i/8),q=a.map((v,k)=>v+(b[k]-v)*(i+.9)/8);kit.pipe([p[0],y(p),p[1]],[q[0],y(q),q[1]],.011,0xc9cbcc,'普通',6)}
 for(const d of dots)kit.pipe([d[0],y(d)-.004,d[1]],[d[0],y(d)+.006,d[1]],.017,0xc9cbcc,'普通',8)
 for(let j=-3;j<=3;j++){const o=j*.018,s=([x,z])=>[x+.949*o,y([x,z])-.002,z-.316*o];kit.pipe(s(drain[0]),s(drain[1]),.006,0x55585b,'普通',6)}
}
