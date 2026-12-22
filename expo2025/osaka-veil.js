// E02　東畑建築事務所 04・06・08・11・12、器具の取付写真 07・08。
// ETFEの光の拡散と、アトリウムだけに掛かる和かみシェードを分ける。
import * as T from './lib/three.module.min.js'
import {batch,surface} from './osaka-entry.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const smooth=T.MathUtils.smoothstep
const hang=[
  [365.896,14.714,-212.253,1.575,1278],
  [363.094,15.697,-213.791,0.39,1265],
  [361.204,16.639,-215.054,0.9,1283],
  [356.807,18.585,-217.04,2.025,1075],
  [362.636,15.555,-210.532,1.935,1292],
  [358.875,16.947,-212.833,2.1,1293],
  [350.955,17.818,-214.004,3.135,1024],
  [348.203,17.049,-217.234,2.445,1146],
  [343.928,16.309,-217.921,0.135,1161],
  [340.252,15.448,-220.639,2.085,1155],
  [339.532,15.581,-218.152,3.135,1165],
  [347.259,17.279,-213.725,2.61,1179],
  [344.491,16.698,-214.587,2.715,1169],
  [347.828,17.821,-211.481,2.61,1186],
  [356.164,17.656,-209.719,0.21,1305],
  [341.561,16.242,-214.241,1.245,1171],
  [342.273,16.626,-212.145,1.305,1177],
  [344.776,17.229,-211.218,1.515,1184],
  [343.078,17.428,-207.916,2.415,1195],
  [344.674,18.176,-205.508,2.535,1203],
  [346.07,18.395,-202.349,2.235,1215],
  [351.68,18.295,-201.176,2.535,1222],
  [354.423,17.684,-198.138,1.14,1244],
  [355.621,18.381,-201.461,1.23,1228]
]
export function roofDetail(group,light,model,mobile){
  const [xyz,normals,faces,beams,,outer]=model
  const p=xyz.map(v=>V(...v).multiplyScalar(.01))
  const n=normals.map(v=>V(...v).normalize())
  const here=(i,h)=>p[i].clone().addScaledVector(n[i],h)
  const glass=surface(light,true),mat=surface(light)
  const shade=batch(),clips=batch()
  // 織物の明暗は裏側へ落ちるトラスの位置を動かさず、支点からの距離で変える。
  const posts=p.map((q,i)=>here(i,i<outer?.008:-.184))
  const alpha=p.map((q,i)=>i>=outer?.55:.22+.22*smooth(n[i].y,.15,.98)+.08*smooth(q.y,6,14))
  const id=posts.map((q,i)=>shade.pt(q,i>=outer?0xfff8e8:0xf7f9ff,0,alpha[i]))
  for(let a=0;a<faces.length;a+=3){
    const i=faces[a],j=faces[a+1],k=faces[a+2]
    const u=posts[i],v=posts[j],w=posts[k]
    const inner=i>=outer
    // 三角ごとに小さくたわませ、稜線で端点を共有する。数値は見付けからの推定。
    const sag=Math.min(inner?.064:.031,(u.distanceTo(v)+v.distanceTo(w)+w.distanceTo(u))*(inner?.009:.0036))
    const mid=u.clone().add(v).add(w).multiplyScalar(1/3).addScaledVector(n[i],inner?-sag:sag)
    const t=shade.pt(mid,inner?0xf8efda:0xe4e9f5,0,(alpha[i]+alpha[j]+alpha[k])/3-(inner?.083:.052))
    shade.index.push(id[i],id[j],t,id[j],id[k],t,id[k],id[i],t)
    if(inner){
      // 写真11の織りの方向。遠景でちらつかないよう糸束の単位にまとめる。
      const lines=mobile?4:7
      for(let f=1;f<=lines;f++){
        const s=f/(lines+1)
        const L=u.clone().lerp(v,s),R=u.clone().lerp(w,s)
        const d=v.clone().lerp(w,.5).sub(u).normalize().multiplyScalar(.014)
        shade.quad(L,R,R.clone().add(d),L.clone().add(d),0xfff6da,0,.26)
      }
    }
  }
  const screen=shade.build(group,glass,'E02 膜の散乱と吹抜けの和かみシェード')
  // 同じ既存ガラス材で昼の散乱分を加算。夜は既存の計測色が主になり二重発光しない。
  const uv=screen.geometry.attributes.uv,original=uv.array.slice()
  const col=screen.geometry.attributes.color.array
  const C=Float32Array.from(col,(x,i)=>{
    const paper=col[i-i%3]>=248
    return x/255*(paper?2.082:i%3===2?1.267:1.354)
  })
  screen.geometry.setAttribute('color',new T.BufferAttribute(C,3))
  screen.renderOrder=1
  light.cutouts.push({m:screen,mat:glass,cutout:new T.MeshBasicMaterial({visible:false})})
  // 端部ガスケットと取付金物。点灯器具そのものは元の形状を共有する。
  const roots=new Set()
  for(const [i,j,type]of beams){
    if(!type||i>=outer||j>=outer)continue
    roots.add(i);roots.add(j)
    const p1=here(i,.071),p2=here(j,.071)
    const e=p2.clone().sub(p1).normalize()
    const side=e.clone().cross(n[i]).normalize().multiplyScalar(type===2?.067:.084)
    const off=e.clone().cross(n[j]).normalize().setLength(side.length())
    clips.quad(p1.clone().add(side),p2.clone().add(off),p2.clone().addScaledVector(off,.8),p1.clone().addScaledVector(side,.8),0x59616b,2)
    clips.quad(p1.clone().sub(side),p2.clone().sub(off),p2.clone().addScaledVector(off,-.8),p1.clone().addScaledVector(side,-.8),0x59616b,2)
  }
  for(let i=0;i<p.length;i++){
    if(i<outer&&!roots.has(i))continue
    if(i<outer&&mobile&&p[i].y>10)continue
    const a=here(i,-.185),b=here(i,-.052)
    clips.rod(a,b,.078,0xe8e6df,2,5,.094)
    if(i>=outer||p[i].y<8){
      const depth=Math.min(1.58,.6+.092*(p[i].y-3.5))
      clips.rod(here(i,-depth-.065),here(i,-depth+.068),.082,0xe3e0da,2,5)
    }
  }
  // 三連の黒いパネル。協会の全周4.004秒で写る24組の中心をETFE上下弦の中間に逆投影。
  // 配列は x, y, z, 画面上の長手方向から得た水平角, 支持三角形の最近接節点。
  for(const [x,y,z,angle,i] of hang){
    const axis=V(Math.cos(angle),0,Math.sin(angle))
    const front=V(-axis.z,0,axis.x)
    const h=V(x,y,z)
    for(const j of [-1,0,1]){
      const q=h.clone().addScaledVector(axis,j*.308)
      clips.cube(q,axis.clone().multiplyScalar(.285),V(0,.706,0),front.clone().multiplyScalar(.044),0x242530,0)
      if(!mobile){
        for(const side of [-1,1]){
          const r=q.clone().addScaledVector(axis,side*.14)
          clips.cube(r,axis.clone().multiplyScalar(.009),V(0,.706,0),front.clone().multiplyScalar(.047),0x5c5e66,2)
        }
      }
    }
    for(const d of [-.353,.353]){
      const q=h.clone().setY(y+d)
      const a=q.clone().addScaledVector(axis,-.466),b=q.clone().addScaledVector(axis,.466)
      clips.beam(a,b,.022,.048,0x535461)
      if(d<0)continue
      const target=here(i,-.105)
      for(const end of [a,b]){
        const top=end.clone().setY(y+.627)
        clips.rod(end,top,.011,0x535461,2,5)
        clips.rod(top,target,.018,0xb9bdba,2,5)
      }
    }
  }
  const detail=clips.build(group,mat,'E02 膜押さえ・座金と吊り桟')
  let phase=-1
  return function update(dist){
    screen.visible=dist<(mobile?141:234)
    detail.visible=dist<(mobile?56:95)
    if(!screen.visible)return
    const l=light.uniforms,d=Math.round(Math.max(l.night.value,l.after.value)*16)
    if(d===phase)return
    phase=d
    for(let j=1;j<original.length;j+=2)uv.array[j]=original[j]*(1-.76*d/16)
    uv.needsUpdate=true
  }
}
