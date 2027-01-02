// 細くしなる草の葉。植え床の共通の部品（ext-common-s-bed.js）の種類 'lawn'（膝下の草）と 'sheaf'（腰から胸の丈の束）の形。
// 高さは1、横は株の幅を1とした大きさ。色は植え床の草（S02のlongTuftの植え床用）と同じ。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
function blades(n,seed,cut,leaf){
  let s=seed;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
  const pos=[],color=[],uv=[],normal=[],index=[]
  for(let i=0;i<n;i++){
    const {x,z,turn,reach,rise,sag,base,half}=leaf(i,r),c=Math.cos(turn),d=Math.sin(turn),pale=r(),dead=r()<.03,b=pos.length/3,twist=(r()-.5)*1.2
    // 幅の向きを少しひねり、どの向きから見ても薄い板がそろわないようにする。
    const wx=-Math.sin(turn+twist),wz=Math.cos(turn+twist)
    const at=(t,side)=>{
      const out=reach*t**1.35,y=base+rise*t-sag*t*t*t,w=half*side*(1-t**3)*(.55+.9*t*(1-t)+.25)
      pos.push(x+c*out+wx*w,Math.max(0,y),z+d*out+wz*w)
      const l=Math.hypot(.5*t,.82,.3*side);normal.push((c*.5*t-d*.3*side)/l,.82/l,(d*.5*t+c*.3*side)/l)
      const k=Math.min(1,(base+t)*1.9),v=.62+.46*Math.min(1,base+t),live=[.285+.13*pale,.445+.12*pale,.150+.06*pale],old=[.50,.41,.215],q=dead?.25:k
      for(let e=0;e<3;e++)color.push((old[e]*(1-q)*.72+live[e]*q)*v)
      uv.push(side,t)
    }
    for(const t of cut){at(t,-1);at(t,1)}
    at(1,0)
    const m=cut.length
    for(let j=0;j<m-1;j++){const e=b+2*j;index.push(e,e+1,e+3,e,e+3,e+2)}
    index.push(b+2*m-2,b+2*m-1,b+2*m)
  }
  let top=0;for(let i=1;i<pos.length;i+=3)top=Math.max(top,pos[i])
  for(let i=1;i<pos.length;i+=3)pos[i]/=top
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2],['normal',normal,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index)
  return g
}
const step=[[56,[0,.3,.58,.82],1],[34,[0,.42,.76],1.35],[16,[0,.55],2.4]]
// 膝下の草。根元から出て、先が外へ倒れる。
export function lawnBlades(k){
  const [n,cut,fat]=step[k]
  return blades(n,31337,cut,(i,r)=>{
    const a=i*2.399963+.6*r(),q=.95*Math.sqrt((i+.5)/n)
    return {x:q*Math.cos(a),z:q*Math.sin(a),turn:a+(r()-.5)*2.2,reach:.35+.9*r(),rise:.75+.55*r(),sag:.25+.5*r(),base:0,half:.017*fat*(.8+.4*r())}
  })
}
// 丈の高い草の束。3枚に1枚は根元から立ち、残りは茎の途中から出て弓なりに垂れる。
export function sheafBlades(k){
  const [n,cut,fat]=step[k]
  return blades(n,90917,cut,(i,r)=>{
    const a=i*2.399963+.6*r(),q=.5*Math.sqrt((i+.5)/n),up=i%3===0
    return {x:q*Math.cos(a),z:q*Math.sin(a),turn:a+(r()-.5)*1.6,reach:up?.25+.5*r():.6+.8*r(),rise:up?.95+.3*r():.62+.3*r(),sag:up?.12+.15*r():.55+.45*r(),base:up?0:.12+.5*r(),half:.026*fat*(.8+.4*r())}
  })
}
// 中くらいの距離の草（S54）。近景の longTuft(true) と同じ葉を、葉ごとに板2枚へ減らして少し太らせた形。葉の数、向き、色は近景と同じ。
// 遠景の longTuft(false) は葉が11枚で、10mより近いと幅3〜6cmの板に見えるので、その手前に入れる。
export function leanTuft(bed=false,fat=1.3){
  const src=longTuft(true,bed),out=new T.BufferGeometry(),pick=[0,1,4,5,8],n=src.attributes.position.count/9,index=[]
  for(const name of ['position','color','uv','normal']){
    const q=src.attributes[name],size=q.itemSize,data=[]
    for(let i=0;i<n;i++)for(const k of pick)for(let e=0;e<size;e++){
      const v=q.getComponent(9*i+k,e)
      if(name!=='position'||k===8||e===1){data.push(v);continue}
      const mid=(v+q.getComponent(9*i+(k^1),e))/2;data.push(mid+(v-mid)*fat)
    }
    out.setAttribute(name,new T.Float32BufferAttribute(data,size))
  }
  for(let i=0;i<n;i++){const b=5*i;index.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)}
  out.setIndex(index)
  return out
}
