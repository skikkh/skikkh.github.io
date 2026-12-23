// 既設の外殻と館内の取合い。扉・入口をふさぐ仮の面だけを除き、離脱時に全て元へ戻す。
import * as T from './lib/three.module.min.js'
import {A,B,C} from './hall-w06-plan.js'
const {hypot,abs,cos,sin,sqrt,max}=Math
const crown=(D,u)=>.217+(D.top-.217)*max(0,1-.552*abs(u/D.w)-.448*(u/D.w)**2)
const ball=(D,p)=>hypot(p.x-D.x,p.y-D.y,p.z-D.z)
// 入口・出口の奥にある仮の壁、灯、枠。床板と骨組みは残す。
function temporary(p){
  // 中央膜の押さえ線と下端の金具が、棟をつなぐ扉の開口を横切る部分
  if(abs(p.z-B.z)<1.32&&p.y<2.75&&abs(abs(p.x-B.x)-20)<2.6)return true
  if(p.y<.205)return false
  for(const D of [A,C]){
    const x=p.x-D.x,z=p.z-D.z,u=x*cos(D.a)+z*sin(D.a),v=x*sin(D.a)-z*cos(D.a)
    if(abs(u)<D.w+.15&&v>4&&v<D.lip-1.6&&p.y<crown(D,u)+.02)return true
    if(hypot(u,v)<7.2&&p.y<4.2&&ball(D,p)<D.radius-1.7)return true
  }
  return false
}
// 小ドームの骨組みと、連絡部から館内へ伸びる弧。館内にいる間は精度を上げた骨組みへ替える。
function ribs(p){
  if(p.y<.3)return false
  for(const D of [A,C]){
    const x=p.x-D.x,z=p.z-D.z,u=x*cos(D.a)+z*sin(D.a),v=x*sin(D.a)-z*cos(D.a)
    if(v>4.9&&abs(u)<D.w+.1&&p.y<crown(D,u)+.07)continue
    if(ball(D,p)<D.radius-.06)return true
  }
  return ball(B,p)<B.radius-.2
}
export function fit(anchor){
  const root=anchor.parent,undo=[],indoor=[],q=new T.Vector3(),m=new T.Matrix4()
  // 除く三角形を索引の末尾へ移し、描く範囲を縮める。新しい頂点・索引バッファは作らない。
  const cut=(mesh,drop,only=false)=>{
    const g=mesh.geometry,index=g.index,p=g.attributes.position,a=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
    if(!index)return
    const x=index.array,saved=x.slice(),keep=[],lose=[],{start,count}=g.drawRange
    for(let i=0;i<x.length;i+=3){
      for(let k=0;k<3;k++)a[k].fromBufferAttribute(p,x[i+k])
      const to=drop(a)?lose:keep;to.push(x[i],x[i+1],x[i+2])
    }
    if(!lose.length)return
    x.set(keep);x.set(lose,keep.length);index.needsUpdate=true
    const narrow=()=>g.setDrawRange(0,keep.length),whole=()=>g.setDrawRange(start,count)
    if(only)indoor.push(inside=>{inside?narrow():whole()});else narrow()
    undo.push(()=>{x.set(saved);index.needsUpdate=true;whole()})
  }
  const hide=mesh=>{const v=mesh.visible;mesh.visible=false;undo.push(()=>{mesh.visible=v})}
  const every=(a,f)=>a.every(f),some=(a,f)=>a.some(f)
  for(const mesh of [...root.children]){
    if(mesh.isInstancedMesh){
      const count=mesh.count,matrix=mesh.instanceMatrix.array,color=mesh.instanceColor?.array
      let saved=null,tail=0
      const keep=()=>{saved??={matrix:matrix.slice(),color:color?.slice()}}
      const last=[],first=[]
      for(let i=0;i<count;i++){
        q.set(matrix[i*16+12],matrix[i*16+13],matrix[i*16+14])
        if(temporary(q)){keep();for(let k=0;k<12;k++)matrix[i*16+k]=0}
        ;(ribs(q)?last:first).push(i)
      }
      // 骨組みを末尾へ集め、館内では描く数だけを減らす
      if(last.length){
        keep();tail=last.length
        const from=matrix.slice(),tone=color?.slice();[...first,...last].forEach((n,i)=>{matrix.set(from.subarray(n*16,n*16+16),i*16);if(color)color.set(tone.subarray(n*3,n*3+3),i*3)})
        indoor.push(inside=>{mesh.count=inside?count-tail:count})
      }
      if(saved){
        const sync=()=>{mesh.instanceMatrix.needsUpdate=true;if(color)mesh.instanceColor.needsUpdate=true}
        sync();undo.push(()=>{matrix.set(saved.matrix);if(color)color.set(saved.color);mesh.count=count;sync()})
      }
      continue
    }
    if(!mesh.isMesh)continue
    if(mesh.name==='ドームAの水の軌道'){hide(mesh);continue}
    if(mesh.name==='小ドームの内張り'||mesh.name==='連絡部の膜'){const v=mesh.visible;indoor.push(inside=>{mesh.visible=inside?false:v});undo.push(()=>{mesh.visible=v});if(mesh.name==='小ドームの内張り')continue}
    if(mesh.name==='A 竹集成材の膜'||mesh.name==='C 紙管の膜')cut(mesh,a=>every(a,p=>ball(B,p)<B.radius-.03))
    else if(mesh.name==='B 炭素繊維の膜')cut(mesh,a=>some(a,p=>abs(p.z-B.z)<1.12&&p.y<2.62)&&some(a,p=>abs(p.x-B.x)>17))
    else if(mesh.name==='連絡部の膜')cut(mesh,a=>every(a,p=>ball(B,p)<B.radius-.03)||every(a,p=>ball(A,p)<A.radius-.5)||every(a,p=>ball(C,p)<C.radius-.5))
    else if(mesh.name==='下端の固定リング')cut(mesh,a=>some(a,p=>{
      const r=hypot(p.x-B.x,p.z-B.z);return p.y<.6&&(abs(p.z-B.z)<1.35&&abs(p.x-B.x)>17.5&&abs(p.x-B.x)<22.6)})||every(a,p=>ball(B,p)<B.radius-.25))
    // アーチの内端は膜の内面より奥を館内でだけ隠す
    else if(mesh.name==='来場者通路のアーチ・水切り')cut(mesh,a=>every(a,p=>ball(A,p)<A.radius-.10)||every(a,p=>ball(C,p)<C.radius-.10),true)
    else if(!mesh.name&&mesh.geometry.attributes.position.count===4){
      const p=mesh.geometry.attributes.position;let k=true
      for(let i=0;i<4;i++){q.fromBufferAttribute(p,i);if(q.y<.25)q.y=.4;if(!temporary(q))k=false}
      if(k)hide(mesh)
    }
  }
  let state
  return {
    indoors(value){if(value!==state){state=value;for(const f of indoor)f(value)}},
    restore(){for(const f of indoor)f(false);for(const f of undo.reverse())f();undo.length=indoor.length=0}
  }
}
