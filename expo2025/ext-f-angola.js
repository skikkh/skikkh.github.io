// アンゴラ館の正面の足元。東の端の赤い舞台、幕の足元の白い長鉢、入口の黄色い2本線、軒下の淡い床、壁の赤い板。
// 実写900-2と898-0で立ち位置を解き、空中写真で鉢と黄色い線の位置を確かめた（2資料の差は0.5m以内）。
// 壁に沿った座標はs（外から見て左ほど大きい）、dは壁の外向きの距離。壁の面は160.57、骨組みの柱の列は163.07、幕の足元は165.93。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {onWall} from './ext-f-wall-kit.js'
import {accessMaterials} from './service-lanes.js'
import {poleCloths} from './pavilion-cloth.js'
import {plantRows,random} from './ext-f-plants.js'
const face=[-.2843,.9587,160.57],red=0x8a1721,black=0x1d1f23
// 鉢の対。左の鉢の左端のs。空中写真と実写の両方に写る6組。
const pairs=[75.79,84.49,87.45,94.53,98.52,102.31]
// 東の端の銀色の旗ざお3本。位置と高さは協会の360度実写892と893の交点（2地点の差は約0.1m）。西の1本には旗が無く、次が日本、東がアンゴラの旗。
const poles=[[-107.88,141.99],[-107.03,142.35],[-106.17,142.65]]
export const angolaPoles=(x,z)=>poles.some(([a,b])=>Math.hypot(x-a,z-b)<.3)
function flags(scene,light,ground){
 const root=new T.Group();root.name='アンゴラ館の横の旗ざお';scene.add(root)
 const metal=light.material(9,null,[.78,.79,.80]),P=[],N=[],I=[]
 for(const [x,z]of poles){
  const y=ground(x,z)
  for(const [r0,r1,h,at]of[[.11,.11,.05,0],[.045,.045,4.95,.05],[.065,.065,.05,5]]){
   const g=new T.CylinderGeometry(r1,r0,h,18),k=P.length/3,p=g.attributes.position,n=g.attributes.normal
   for(let i=0;i<p.count;i++){P.push(p.getX(i)+x,p.getY(i)+y+at+h/2,p.getZ(i)+z);N.push(n.getX(i),n.getY(i),n.getZ(i))}
   for(const i of g.index.array)I.push(i+k)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I)
 const m=new T.Mesh(g,metal);m.name=root.name;m.castShadow=true;root.add(m)
 const top=k=>[poles[k][0]+.05,ground(...poles[k])+4.85,poles[k][1]+.02]
 root.add(poleCloths(light,'アンゴラ館の横の旗',[['jp',...top(1),.8,.24,.09,.5],['ao',...top(2),.95,.24,.12,.95]]))
}
export function angolaFront(scene,light,ground){
 flags(scene,light,ground)
 const kit=workbench(scene,light,'アンゴラ館の正面の足元',-126,132,28,ground),O=onWall(kit,ground,face)
 const y=(s,o)=>{const [x,z]=O.spot(s,o);return ground(x,z)}
 {// 舞台。床と前縁が赤、その下は黒い幕板。東の端は柱の列の角まで。
  const a=67,b=74.7,f=y(71,1.4),h=f+.84
  O.box(a,b,h-.03,h,.02,2.46,red);O.box(a,73.57,h-.21,h-.004,2.40,2.48,red);O.box(a,73.57,f-.02,h-.21,2.30,2.42,black)
  O.box(73.57,b,f-.02,h-.004,2.40,2.48,red);O.box(b-.05,b,f-.02,h-.03,.02,2.46,red);O.box(a,a+.05,f-.02,h-.21,.02,2.42,black);O.box(a,a+.05,h-.21,h-.004,.02,2.48,red)
  for(let s=a+1.1;s<73.5;s+=1.1){O.box(s-.004,s+.004,h-.21,h-.004,2.42,2.484,0x4a0f16);O.box(s-.004,s+.004,f,h-.21,2.40,2.424,0x0f1013)}
  // 舞台へ上がる黒い2段。
  O.box(72.05,73.57,f-.02,f+.25,2.48,3.12,black);O.box(72.05,73.57,f+.25,f+.52,2.48,2.80,black)
  for(const [t,o]of[[.25,3.12],[.52,2.80]])O.box(72.05,73.57,f+t-.03,f+t+.004,o-.04,o+.004,0x3c3f44)
 }
 {// 床に付く物。黄色い2本線は軒下の床の縁から通りとの境まで、淡い床は壁から2mまで。黒いアスファルトより手前に描く。
  const P=[],C=[],J=[],put=(s0,s1,o0,o1,c)=>{
   const j=P.length/3;for(const [s,o]of[[s0,o0],[s1,o0],[s1,o1],[s0,o1]]){const [x,z]=O.spot(s,o);P.push(x,ground(x,z)+.014,z);C.push(...c)}
   J.push(j,j+2,j+1,j,j+3,j+2)}
  for(const s of[80.75,78.72])for(let o=2.1;o<6.65;o+=.5)put(s-.17,s+.17,o,Math.min(o+.5,6.7),[1.02,.60,.17])
  for(let s=74.9;s<104;s+=1.5)put(s+.006,Math.min(s+1.494,104),.02,2.05,[.62,.61,.585])
  const g=new T.BufferGeometry(),m=accessMaterials(light).pavement
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((_,i)=>i%3?[]:[11+P[i]*.001,P[i+2]]),2));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(J)
  m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-24
  const lines=new T.Mesh(g,m);lines.name='アンゴラ館の前の黄色い線と軒下の床';scene.add(lines)
 }
 // 骨組みの上の横材に、約0.45mおきに並ぶ小さな金具。
 for(let s=66.5;s<109.6;s+=.45)O.box(s-.03,s+.03,7.475,7.525,2.47,2.53,0x24262a)
 {// 赤い幕と白い幕の間から見える、壁の赤い板。描かれた模様と字は読めないので描かない。
  const f=y(87,.1),q=[[88.05,3.10],[86.2,3.10],[86.39,1.88],[87.52,.13],[88.2,.13]],p=[]
  for(const [s,h]of q){const [x,z]=O.spot(s,.085);p.push([x,f+h,z])}
  const t=[];for(let i=1;i<q.length-1;i++)t.push(0,i,i+1)
  kit.surface(p,t,red);kit.surface(p,t.map((_,i)=>t[i-i%3+2-i%3]),red)
 }
 // 白い樹脂の長鉢。口に折り返しの縁、足元に細い影の溝。
 const rows={grass:[],cover:[],shrub:[]},r=random(4177)
 for(const [n,p]of pairs.entries())for(let i=0;i<2;i++){
  const w=.60,b=p-i*(w+.045),a=b-w,o=5.72,g=y((a+b)/2,o+.14)
  O.box(a+.05,b-.05,g-.02,g+.02,o+.04,o+.25,0x9b9d9e)
  O.box(a+.025,b-.025,g+.02,g+.13,o+.022,o+.268,0xd2d5d6);O.box(a+.012,b-.012,g+.13,g+.225,o+.01,o+.28,0xd8dbdc)
  O.box(a,b,g+.225,g+.25,o,o+.03,0xe0e2e2);O.box(a,b,g+.225,g+.25,o+.26,o+.29,0xe0e2e2);O.box(a,a+.03,g+.225,g+.25,o,o+.29,0xe0e2e2);O.box(b-.03,b,g+.225,g+.25,o,o+.29,0xe0e2e2)
  O.box(a+.03,b-.03,g+.2,g+.23,o+.03,o+.26,0x3a2f27)
  for(let k=0;k<4;k++){const [x,z]=O.spot(a+.1+k*.133,o+.145+(r()-.5)*.07);rows[(n+k)%3?'cover':'grass'].push([x,z,.15+.05*r(),.40+.14*r()])}
 }
 // 西の端の木の根元の下草（898-0、空中写真）。
 for(let s=104.7;s<108;s+=.42)for(let o=4.7;o<6.5;o+=.42){const [x,z]=O.spot(s+(r()-.5)*.3,o+(r()-.5)*.3),k=['shrub','cover','grass'][Math.floor(r()*3)];rows[k].push([x,z,k==='grass'?.34:.30+.12*r(),.30+.28*r()])}
 kit.end()
 plantRows(scene,light,ground,rows,'アンゴラ館の鉢の草')
}
