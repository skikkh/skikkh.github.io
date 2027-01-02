// トイレ1の中庭の植え込み。縁（高さ0.78m）の内側の土に、丈0.5〜1.1mの細い草と低木を茂らせる。根拠は公式VR 42-2 の通路ごしの見え方と、区域Wの確認。
// 形と色は会場の共通の手本。本数と並びは描画近似で、種類は未確認。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
const K=.03532051,A=-.00025283
// garden-restroom.js の garden と同じ輪郭（竣工平面図）。
export const loop=[[383,81],[354,95],[363,129],[336,131],[339,168],[374,166],[366,270],[452,273],[503,300],[541,279],[581,293],[575,270],[598,261],[566,214],[582,159],[556,172],[529,58],[501,92],[477,39],[474,53],[434,3],[412,18],[433,93]].map(([x,z])=>[137.409072+K*x-A*z,174.449905+A*x+K*z])
// 手水の鉢（中心と半径）と、すでにある木の幹。
export const holes=[[153.024,179.778,1.0],[152.71,182.79,.22]]
const inside=(x,z)=>{let c=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const [a,b]=loop[i],[u,v]=loop[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
export function courtRows(mobile){
  let s=41183;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[[],[]],step=mobile?.46:.34
  for(let z=174.4;z<185.4;z+=step)for(let x=148.8;x<159.4;x+=step){
    const u=x+(r()-.5)*step*.8,v=z+(r()-.5)*step*.8,e=r(),a=r()*6.283,k=r(),shrub=r()<.24,w=shrub?.26+.10*e:.24+.10*e
    if(![[0,0],[w*.7,0],[-w*.7,0],[0,w*.7],[0,-w*.7]].every(([i,j])=>inside(u+i,v+j))||holes.some(([c,d,q])=>Math.hypot(u-c,v-d)<q+w*.5))continue
    out[+shrub].push([u,.59,v,w,shrub?.48+.44*e:.46+.60*e*k+.06*e,a,.88+.22*k,.94+.12*e])
  }
  return out
}
export function courtPlants(scene,material,skyView,mobile){
  let sets
  return p=>{
    const d=Math.hypot(p.x-153.5,p.z-180),on=d<(mobile?30:55)&&p.y<30
    if(on&&!sets){
      const m4=new T.Matrix4(),tint=new T.Color(),shape=[longTuft(!mobile,true),shrubTuft(mobile?0:1)]
      sets=courtRows(mobile).map((rows,i)=>{
        const m=new T.InstancedMesh(skyView(shape[i]),material,rows.length)
        rows.forEach(([x,y,z,w,h,a,v,hue],k)=>{const c=w*Math.cos(a),s=w*Math.sin(a);m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1);m.setMatrixAt(k,m4);m.setColorAt(k,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.name='トイレ1の中庭・'+(i?'低木':'草');m.computeBoundingSphere();m.matrixAutoUpdate=false;scene.add(m);return m
      })
    }
    if(sets)for(const m of sets)m.visible=on
  }
}
