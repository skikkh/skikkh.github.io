import * as T from './lib/three.module.min.js'
import {part} from './ride-vtol-parts.js'

// SkyDrive 特開2025-98539 図1・図2、段落0014–0015。12軸、24本の連結。
// 図の幅・奥行きの比を別々に読み、7/31 の全幅11.3、全長11.5に合わせた推定。
// 前後・左右の各象限に内側、側方、前後端の3軸。前後端の左右幅は異なる。
export const radius=1.145
export const hubs=[],links=[]
for(const front of [true,false])for(const s of [-1,1]){
  const k=front?-1:1,i=hubs.length
  hubs.push([s*1.789,2.94,k*1.423],[s*(5.65-radius),2.503,k*2.464],
    [s*(front?2.227:2.054),2.423,k*(5.75-radius)])
  links.push([i,'base'],[i,i+1],[i,i+2],[i+1,i+2])
  if(s===1)links.push([i-3,i],[i-1,i+2])
  if(!front)links.push([i-6,i],[i-5,i+1])
}
const coal=0x141b27,white=0xf3f6fb,light=0xc4c9cc,metal=0x747b86
function blade(){
  const blades=part()
  for(let j=0;j<3;j++){
    const angle=j*Math.PI*2/3,s=Math.sin(angle),c=Math.cos(angle)
    const rows=[]
    for(const [r,w,d,h] of [[.042,.018,0,0],[.16,.043,-.009,.007],[.318,.064,-.012,.009],[.651,.069,-.014,.012],[.96,.052,.005,.018],[1.085,.031,.023,.025],[radius-.002,.009,.038,.029]]){
      const at=(u,y)=>[c*r-s*(d+u),h+y,s*r+c*(d+u)]
      const k=.48-.36*r
      rows.push([at(-w,-k*w),at(-.36*w,-k*w*.36+.011),at(.39*w,k*w*.39+.01),at(w,k*w),at(.22*w,.22*k*w-.009),at(-w,-k*w)])
    }
    blades.loft(rows,coal)
    const around=(r,h,t)=>[c*r-s*t,h,s*r+c*t]
    blades.beam(around(.04,.011,0),around(.112,.009,0),.027,coal,.024,8)
    for(const side of [-1,1]){
      const q=h=>around(.086,h,.018*side)
      blades.beam(q(.021),q(.033),.011,metal,.01,10)
      blades.beam(q(.033),q(.039),.008,light,.007,6)
    }
  }
  return blades.finish()
}
export function rotors(){
  const frame=part()
  const down=(v,h)=>[v[0],v[1]-h,v[2]]
  for(const [a,b] of links){
    const [x,y,z]=hubs[a],base=b==='base',outer=a%3===1||a%3===2
    const start=down(hubs[a],.226)
    const end=base?[Math.sign(x)*.387,2.184,Math.sign(z)*.625]:down(hubs[b],.226)
    const color=z>0&&end[2]>0?white:coal
    // 内側から側方へは空力カバー付きの太い材。周囲の細いパイプと描き分ける。
    const thick=base||a%3===0&&b===a+1
    const r=base?.12:thick?.098:outer?.04:.056
    frame.beam(start,end,r,color,base?.165:r,14)
    if(thick){
      const u=[start[0],start[1]-.036,start[2]+.093]
      const v=[end[0],end[1]-.039,end[2]+.101]
      frame.beam(u,v,r*.55,color,r*.58,12)
    }
    for(const t of [.068,.932]){
      const v=q=>start.map((n,j)=>n+(end[j]-n)*q)
      frame.beam(v(t-.006),v(t+.006),r+.009,metal,r+.009,12)
    }
  }
  for(let i=0;i<12;i++){
    const p=hubs[i],foot=down(p,.226)
    const [x,y,z]=p
    frame.oval(...foot,.097,.069,.107,coal)
    frame.beam(down(p,.24),down(p,.13),.084,coal,.078,14)
    frame.beam(down(p,.159),down(p,.137),.092,metal,.092,24)
    frame.beam(down(p,.136),down(p,.051),.134,light,.136,28)
    frame.beam(down(p,.052),down(p,.032),.132,metal,.057,48)
    frame.beam(down(p,.038),p,.057,coal,.042)
    frame.oval(...p,.055,.025,.055,coal)
    frame.box(x-Math.sign(x)*.205,y-.158,z,.124,.082,.167,0x929ca6)
    frame.box(x-Math.sign(x)*.245,y-.118,z,.118,.021,.168,light)
    if(i%3!==0){
      const t=Math.sign(z)
      const end=[x,y-.228,z-t*.44]
      if(i%3===1){
        frame.beam([x,y-.226,z-t*.433],end,.054,metal,.054,16)
        frame.beam([x,y-.226,z-t*.466],[x,y-.226,z-t*.473],.054,metal,.054,16)
        frame.beam(end,[x,y-.331,z-t*.444],.009,coal)
        frame.box(x,y-.339,z-t*.444,.043,.048,.035,coal)
      }
    }
  }
  // 8/16 機載映像と7/31 側面で確認した後部下向きの二枚と中央上向きの翼。
  for(const s of [-1,1]){
    const [x,y,z]=hubs[s>0?11:8]
    const rows=[[y-.251,z-.198,z+.242],[y-.426,z-.176,z+.218],[y-1.144,z-.095,z+.223]]
    frame.loft(rows.map(([h,f,b])=>[[x,h,f],[x+.022,h,f+.066],[x,h,b],[x-.022,h,f+.066],[x,h,f]]),white)
    frame.beam([0,2.32,z],[x,y-.226,z],.04,coal)

  }
  const tail=hubs[8][2]
  frame.loft([[2.29,tail-.296,tail+.244],[2.998,tail+.015,tail+.279]].map(([y,f,b])=>[[0,y,f],[.024,y,f+.072],[0,y,b],[-.024,y,f+.072],[0,y,f]]),white)
  return {frame:frame.finish(),blade:blade()}
}

// 同一形状の12基をまとめて回す。見かけの回転数・回転方向は仮想体験用。
// 高回転時は複数の短い時間差で重ね、低い描画頻度で静止して見えるのを抑える。
export function spinGroup(geometry,material){
  const copies=10
  const blades=new T.InstancedMesh(geometry,material,12*copies)
  blades.name='SD-05　12基のローター'
  blades.frustumCulled=false
  const matrix=new T.Matrix4()
  let a=0
  function spin(dt,rate){
    const samples=rate>.18?copies:1
    // 15/30/60fpsで3枚羽根の120度周期と同期しにくい仮の角速度。
    a=(a+dt*rate*44.75)%(2*Math.PI)
    for(let i=0;i<12;i++)for(let j=0;j<samples;j++){
      matrix.makeRotationY((i%2?-1:1)*(a-j*.152*rate)+i*1.73)
      matrix.setPosition(...hubs[i])
      blades.setMatrixAt(i*samples+j,matrix)
    }
    blades.count=samples*12
    blades.instanceMatrix.needsUpdate=true
    material.opacity=samples===1?1:.117
  }
  spin(0,0)
  return {blades,spin}
}
