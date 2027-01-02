// リングサイドマーケットプレイス西（W43）の西端、黒い壁に付く触知案内板と白い掲示。
// 協会の360度実写 702 で、外壁の折り目117本の間隔から撮影位置を解き、板の四隅を測って位置を決めた。
// 読めた物だけを描く: 階の図2つ、「2F」「1F」、左向きの矢印。読めない題字、凡例、掲示の下半分は地だけにする。
import * as T from './lib/three.module.min.js'
import {attach} from './join.js'
const K=.000904,W=.52,H=.81
export const guide={s:11.34,y:1.383,w:W,h:H},notice={s:12.01,y:1.555,w:.35,h:.47}
// 実写の拡大の画素（板の中央が x=587、上端が y=-24）
const plan=[[348,170],[640,170],[660,160],[672,172],[800,170],[828,190],[826,212],[740,220],[640,236],[560,262],[478,306],[445,300],[395,250],[365,215]]
const arcs=[[[440,362],[500,312],[580,270],[660,244],[740,230],[826,222],[826,229],[740,238],[660,252],[580,279],[505,321],[446,367]],
            [[590,384],[660,354],[740,333],[822,320],[822,327],[740,341],[664,362],[600,390]]]
const two=[[0,7],[1,9.3],[3,10],[5,9.3],[6,7.4],[5.4,5.2],[2.2,1.6],[6,1.6],[6,0],[0,0],[0,1.5],[3.9,5.9],[4.3,7.2],[3,8.4],[1.7,7]]
const one=[[1,8],[3.2,10],[4.6,10],[4.6,0],[2.8,0],[2.8,7.6],[1,6.4]]
const eff=[[7.6,0],[7.6,10],[13,10],[13,8.4],[9.4,8.4],[9.4,5.9],[12.6,5.9],[12.6,4.3],[9.4,4.3],[9.4,0]]
function sheet(S,name,F,polys,out,rgb){
  const pos=[]
  for(const p of polys)for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
    const q=t.map(i=>p[i]),a=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])
    for(const [u,y]of a>0?q:[q[0],q[2],q[1]]){const v=F.p(u,y,out);pos.push(v.x,v.y,v.z)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  return attach(S,name,g,S.light.material(5,null,rgb))
}
export function marketGuide(S,F){
  const at=dy=>([x,y])=>[guide.s+(x-587)*K,guide.y+H/2-(y+24+dy)*K]
  F.box(guide.s,guide.y,.066,W,H,.018,0x15141a)
  sheet(S,'触知案内板の階の図',F,[plan.map(at(0)),plan.map(at(287))],.0765,[.40,.39,.42])
  const lines=[0,287].flatMap(d=>arcs.map(a=>a.map(at(d))))
  const text=[[0,two],[287,one]].flatMap(([d,digit])=>[digit,eff].map(p=>p.map(([x,y])=>at(d)([352+x*4.6,398-y*5.6]))))
  sheet(S,'触知案内板の線と階の字',F,[...lines,...text],.0775,[.68,.68,.71])
  // 白い掲示。枠は銀、紙は白。
  F.metal(notice.s,notice.y,.066,notice.w,notice.h,.018,0xb4b7bb)
  F.box(notice.s,notice.y,.0765,notice.w-.034,notice.h-.034,.003,0xe6e4e2)
  const top=notice.y+notice.h/2,arrow=[[-.105,-.078],[-.072,-.055],[-.072,-.072],[.100,-.072],[.100,-.084],[-.072,-.084],[-.072,-.101]]
  sheet(S,'掲示の矢印',F,[arrow.map(([x,y])=>[notice.s+x,top+y])],.0785,[.03,.028,.035])
}
