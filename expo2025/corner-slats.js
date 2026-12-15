// 建物13-0の南東側上部。実写で一本ずつ分離した3区間のみ。
import * as T from './lib/three.module.min.js'
import {wallKit,facade} from './glazing.js'
const spans=[{"ids":[1461,1463,1471,1474,1472,1473],"edge":[-1.90454,15.40847,0.63791,-1.92752,12.25931,1.04478,0.13959,14.94723,0.08644,0.57742,11.94423,0.6092],"t":[0.105336,0.190222,0.287397,0.377358,0.466617,0.555182,0.649312,0.736466,0.829102,0.92098],"rails":[[0.27754,0.23208],[0.48629,0.43374],[0.66582,0.62196]]},{"ids":[8880,8881,8894,8903,8884,8895],"edge":[1.66269,14.61856,-0.80118,2.01651,11.95535,-0.37577,2.9397,14.02901,-2.08707,3.24994,11.4121,-1.71463],"t":[0.122689,0.231689,0.340636,0.435922,0.537969,0.633171,0.728332,0.837039,0.938903],"rails":[[0.32036,0.25058],[0.52671,0.44218],[0.73307,0.62887]]},{"ids":[8882,8883,8901,8902,8885,8896],"edge":[0.12415,14.94296,0.09375,0.55998,11.94384,0.61624,1.66269,14.61856,-0.80118,2.01651,11.95535,-0.37577],"t":[0.113185,0.200854,0.294432,0.387649,0.480506,0.573005,0.665149,0.750831,0.842293,0.927342],"rails":[[0.22956,0.36458],[0.43151,0.55619],[0.61999,0.74781]]}]
function select(ix,p){
 if(ix.length!==9323*3)return null
 const ids=[]
 for(const s of spans)for(const i of s.ids){
  const j=i*3
  if(ix[j]===ix[j+1]||ix[j]===ix[j+2])return null
  for(let k=j;k<j+3;k++){
   const v=ix[k]*3
   if(p[v]<235.9||p[v]>241.4||p[v+1]<11.2||p[v+1]>15.5||p[v+2]<-115.3||p[v+2]>-111.8)return null
  }
  ids.push(j)
 }
 return ids
}
function create(light){
 const {pieces,metal,finish}=wallKit(light,'018',238,-113,0,1)
 const bamboo=pieces(0,new T.CylinderGeometry(.5,.5,1,10))
 for(const span of spans){
  const [a,b,c,d]=[0,3,6,9].map(i=>new T.Vector3().fromArray(span.edge,i))
  // 重なって写る直下の既存帯は残す。上の竹だけ下段の天端で打ち止める。
  const ledge=span.ids[0]===1461?[13.335,12.895]:span.ids[0]===8882?[12.895,12.615]:[12.615,12.035]
  const limit=[(a.y-ledge[0])/(a.y-b.y),(c.y-ledge[1])/(c.y-d.y)]
  const lower=(start,end,k)=>start.clone().lerp(end,limit[k])
  const inward=new T.Vector3().crossVectors(c.clone().sub(a),b.clone().sub(a)).normalize()
  const stop=[0,...span.t,1]
  // 内側の支柱は実写の上の横架材から既存の下端まで。角では1本を共用する。
  const addPost=(start,end,f)=>{
   const top=start.clone().lerp(end,f-.018).addScaledVector(inward,.045)
   const foot=end.clone().addScaledVector(inward,.041)
   metal.bar(top,foot,.098,0x393337)
  }
  addPost(a,lower(a,b,0),span.rails[0][0])
  if(span.ids[0]===8880)addPost(c,lower(c,d,1),span.rails[0][1])
  for(const t of span.t)bamboo.bar(a.clone().lerp(c,t),lower(a,b,0).lerp(lower(c,d,1),t),.058,0x956c40)
  for(const [u,v]of span.rails){
   let previous
   for(const t of stop){
    const p=a.clone().lerp(c,t).lerp(b.clone().lerp(d,t),Math.min(u,limit[0]-.015)*(1-t)+Math.min(v,limit[1]-.015)*t).addScaledVector(inward,.047)
    if(previous)metal.bar(previous,p,.044,0x473d34)
    previous=p
   }
  }
 }
 return finish()
}
export const cornerSlats=facade('3-13-1',create,select)
