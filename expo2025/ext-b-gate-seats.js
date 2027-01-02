// 西ゲートの店舗棟の東の、白い傘3本と長椅子8台。形は共通の手本（P03の傘、P01の長椅子K）。
// 傘A: 932-3・932-4と963-0の2地点から交わる位置を出した（誤差0.5m前後）。中央の黒い柱に大きな布、周りに長椅子4台。
// 傘C: 963-0の柱の足元と、932-3の方位。布の中心は2地点の方位の交点。傘E: 空中写真の柱の影と932-3の方位、布2枚は963-0・1で格子の立体の奥に見える。
import * as T from './lib/three.module.min.js'
import {benchField} from './ext-common-p-bench.js'
import {parasols,sideParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180,A=[-424.8,-173.4],C=[-433,-179.25],E=[-440.05,-176.4],turn=28*deg
const around=[0,1,2,3].map(k=>{const t=turn+k*Math.PI/2;return [A[0]+1.17*Math.cos(t),A[1]+1.17*Math.sin(t),t+Math.PI/2,'K']})
export const gateSeats=[...around,[-430.8,-178.1,33*deg,'K'],[-432.44,-180.43,-17*deg,'K'],[-446.6,-177.65,5*deg,'K'],[-443.5,-176.5,14*deg,'K']]
const box=(x,z,t,p,q)=>{const c=Math.cos(t),s=Math.sin(t);return [[-p,-q],[p,-q],[p,q],[-p,q]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])}
export const gateSeatBlocks=[...gateSeats.map(([x,z,t])=>({points:box(x,z,t,.89,.23),h:.45})),...[A,C,E].map(([x,z])=>({points:box(x,z,turn,.5,.5),h:.3}))]
export function gateSeating(scene,light,ground){
 const g=new T.Group();g.name='西ゲートの店の東の傘';g.position.set(C[0],0,C[1]);scene.add(g)
 const at=([x,z])=>[x-C[0],ground(x,z),z-C[1]]
 parasols(g,light,'mast',[[...at(A),turn]],'中央の柱の白い傘')
 sideParasols(g,light,[[...at(C),turn,[2]],[...at(E),turn,[2,3]]],'片持ちの白い傘')
 const near=benchField(scene,light,'西ゲートの店の東の長椅子',gateSeats,ground)
 return {update(p){g.visible=Math.hypot(p.x-C[0],p.z-C[1],p.y)<230;near(p)}}
}
