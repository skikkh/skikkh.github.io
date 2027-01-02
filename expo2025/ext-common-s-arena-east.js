// アリーナの東の土手の外の植え込み。株の位置と丈は ext-arena-east.js のまま、形と材質を会場の共通の草と低木にする。色は決めない。
// 根拠: 公式VR 297-3・298-3（高さ0.4〜1mの混ぜ植え）。種類は同定していない。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {arenaRows} from './ext-common-s-arena.js'
import {eastSeats} from './ext-arena-east.js'
export function arenaEastPlants(material,skyView,mobile){
  let band=null
  const build=()=>{
    const m4=new T.Matrix4(),tint=new T.Color(),far=[longTuft(false,true),shrubTuft(0)].map(skyView),near=[longTuft(true,true),shrubTuft(mobile?0:1)].map(skyView),out=[]
    arenaRows(eastSeats.sets,[]).slice(0,2).forEach((rows,k)=>{
      // 約12mごとに分け、近い束だけ細かい形にする。画面の外の束は描かない。
      const cut=new Map();for(const q of rows){const i=Math.floor(Math.atan2(q[2]+401.9,q[0]+752.03)/.16);cut.has(i)?cut.get(i).push(q):cut.set(i,[q])}
      for(const list of cut.values()){
        const m=new T.InstancedMesh(far[k],material,list.length)
        list.forEach(([x,y,z,w,h,a,v,hue],i)=>{const c=w*Math.cos(a),s=w*Math.sin(a);m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1);m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.computeBoundingSphere();m.matrixAutoUpdate=false;m.name='アリーナ東・'+['草','低木'][k];eastSeats.root.add(m);out.push({m,far:far[k],near:near[k]})
      }
    })
    return out
  }
  return p=>{
    if(!eastSeats?.root.visible)return
    band??=build()
    for(const {m,far,near}of band){const {center:c,radius:r}=m.boundingSphere,g=p.distanceTo(c)-r<(mobile?2:6)?near:far;if(m.geometry!==g)m.geometry=g}
  }
}
