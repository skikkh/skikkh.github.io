// 石のパーゴラの足元。植栽の割石と自然石の腰掛け。
import * as T from './lib/three.module.min.js'
import {place} from './pergola-light.js'
import {boulders,benches,boulderSurface} from './pergola-light-parts.js'
// 設計者公開の平面図を柱10本で位置合わせした割石 [i,j,長さ,幅,角度]。竣工時の位置とは差があり得る。
// 盛土に掛かるものだけを据えるので、平らな通路には出ない。
const plan=[
  [13.09,9.09,.42,.22,1.35],[13.61,9.29,.72,.48,-.76],[10.39,19.99,1.61,.46,-.77],[8.99,19.89,.73,.26,-.72],[13.18,20.28,.58,.29,-1.02],
  [9.1,20.36,.53,.25,1.55],[9.89,21.62,.96,.65,.09],[11.16,22.31,1.62,.48,-.81],[9.27,22.73,.87,.35,-.48],[8.74,23.16,.56,.23,1.18],
  [20.71,12.77,1.38,.83,.63],[21.63,14.25,.57,.41,1.37],[24.63,14.5,.76,.55,-.94],[21.59,16.1,.66,.33,-1.28],
  [31.12,12.19,.35,.32,.96],[40.32,12.9,.95,.34,.73],[35.85,13.67,.69,.32,.7],[43.66,13.74,1.11,.24,-.22],[38.11,14.59,.6,.21,.58],
  [34.32,15.49,.95,.22,.02],[34.92,15.68,.39,.24,.98],[30.04,16.09,.43,.2,-.43],[37.9,17.13,1,.88,-1.41],[36.39,17.4,.72,.24,1.32],
  [39.46,18.36,.81,.45,1.44],[40.05,18.47,.35,.23,1.06],[32.99,18.57,.67,.42,-1.21],
  [31.07,28.43,1.47,1.13,-1.14],[29.42,29.47,.6,.56,-.07],[32.7,29.39,.97,.33,.04],[31.7,29.92,1.13,.65,-.43],[30.01,30.25,.94,.84,-.69],
  [34.1,29.82,2.35,.76,-.52],[33.16,31.67,1.48,.63,-.07],[32.03,31.42,.38,.23,1.1],[44.46,32.73,1.49,.79,-.12],[47.02,32.18,1.56,.81,.09],
  // 次の1個は平面図では長さ1.86m。写真で見える灯具Zと重なる端だけを短くした。
  [45.8,30.92,1.5,.55,.29],[46.33,33.44,.57,.39,.66],[49.02,32.81,.36,.33,-.97],[48.74,30.57,2.01,.59,-.56]
]
// b6・b7 の足元線と b14 の割れ目。水際の前面の両端を共有するが、天端は一石ごとに傾く。
// [i,j,左の高さ,右の高さ,奥行き]。高さは水際の舗装基準、奥行きと欠けは近似。
const bank=[
  [34.38,30.65,.26,.32,.55],[35.04,30.50,.33,.32,.61],[35.55,30.44,.31,.42,.57],
  [36.15,30.53,.35,.44,.62],[36.72,30.67,.45,.36,.64],[37.34,30.70,.31,.32,.58],
  [37.89,30.77,.36,.45,.64],[38.37,30.78,.43,.47,.5],[38.94,30.84,.46,.52,.56],
  [39.59,30.91,.48,.44,.65],[40.11,30.99,.39,.46,.58],[40.77,31.09,.48,.55,.62],
  [41.39,31.17,.47,.45,.65],[42,31.23,.39,.44,.32],[42.55,31.39,.43,.36,.51],
  [43.24,31.56,.34,.41,.48],[43.86,31.89,.39,.28,.51],[44.27,32.33]
]
function edgeStones(ground,mat){
  const pos=[],colors=[],solid=[]
  const tri=(a,b,c,tone)=>{
    pos.push(...a,...b,...c)
    for(let k=0;k<3;k++)colors.push(...tone)
  }
  for(let k=0;k<bank.length-1;k++){
    const [i,j,h0,h1,d]=bank[k],[u,v]=bank[k+1],l=Math.hypot(u-i,v-j)
    const a=(u-i)/l,b=(v-j)/l
    const at=(s,t,y)=>{
      const [x,z]=place(i+s*a-t*b,j+s*b+t*a)
      return [x,y,z]
    }
    // 水際はほぼ平らな割れ面。角を落とし、傾斜のある後端でも底を地表の下へ入れる。
    const rim=[[.012,.065],[.054,0],[l-.068,0],[l-.012,.057],[l-.012,d-.07],[l-.08,d],[.07,d],[.012,d-.08]]
    const cut=.058+.022*Math.sin(k*2.7)
    const layers=[[],[],[]]
    for(const [m,[s,t]] of rim.entries()){
      const [x,,z]=at(s,t,0),top=Math.max(ground(x,z)+.065,h0+(h1-h0)*s/l+.035*Math.sin(m*4+k*7))
      layers[0].push(at(s,t,-.055))
      layers[1].push(at(s,t,top-cut))
      layers[2].push(at(.87*s+.065*l,.84*t+.08*d,top))
    }
    const tone=k===11||k===7?[1.01,.85,.64]:[.94,.947,.935]
    for(let m=0;m<rim.length;m++){
      const n=(m+1)%rim.length
      for(let z=0;z<2;z++){
        const p=layers[z],q=layers[z+1]
        tri(p[m],q[m],q[n],tone);tri(p[m],q[n],p[n],tone)
      }
      if(m>0&&n)tri(layers[2][0],layers[2][n],layers[2][m],tone)
    }
    const [x,,z]=at(l/2,d/2,0),turn=Math.atan2(b,a)+.574
    solid.push([x,z,Math.cos(turn),Math.sin(turn),l/2,d/2])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name='水際の割石列'
  return {mesh,solid}
}
// 水盤側の腰掛け。同じ写真で上面の四隅を読んだ値。
const seats=[{at:[48.13,28.02],long:2.04,wide:.96,high:.42,turn:.06}]
export function yard(scene,ground,own){
  const mat=own(5,[.66,.64,.6],{surface:boulderSurface})
  const rocks=boulders(plan.filter(([i,j])=>ground(...place(i,j))>.03),place,ground,mat,8),seat=benches(seats,place,ground,mat)
  const bankMat=own(5,[.66,.64,.6],{surface:boulderSurface})
  bankMat.vertexColors=true
  const edge=edgeStones(ground,bankMat)
  const g=new T.Group()
  g.name='休憩所2・割石と腰掛け'
  g.add(rocks.mesh,seat.mesh,edge.mesh)
  scene.add(g)
  return {group:g,solid:[...edge.solid,...rocks.solid,...seat.solid]}
}
