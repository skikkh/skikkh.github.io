// 植え床の株をまとめて置く共通の部品。距離で形を替え、描く株だけを並べる。
// beds: [{name, kind:'shrub'|'grass'|'lawn'（細くしなる膝下の草）|'sheaf'（丈の高い草の束）|'turf'（芝の層。20cm間隔）, rows:[[x,y,z,幅,丈,向き,明るさ,色味]…], extra}]。形と材質は会場共通の低木（S03）と草（S02）。
import * as T from './lib/three.module.min.js'
import {longTuft,turfTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {shrubMid} from './ext-common-s-roadside.js'
import {lawnBlades,sheafBlades,leanTuft} from './ext-common-s-blade.js'
export function plantBeds(scene,material,skyView,beds,mobile,reach=mobile?70:220){
  // 形（近い順）、形を替える距離、描く距離。芝は小さいので近くだけ。
  const kinds={
    shrub:{shapes:mobile?[shrubTuft(0)]:[shrubTuft(1),shrubMid(),shrubTuft(0)],cut:mobile?[]:[2.2,13],far:reach},
    grass:{shapes:mobile?[longTuft(false)]:[longTuft(true),leanTuft(),longTuft(false)],cut:mobile?[]:[2.7,13],far:mobile?14:60},
    lawn:{shapes:mobile?[lawnBlades(2)]:[lawnBlades(0),lawnBlades(1),lawnBlades(2)],cut:mobile?[]:[3,13],far:mobile?18:70},
    sheaf:{shapes:mobile?[sheafBlades(2)]:[sheafBlades(0),sheafBlades(1),sheafBlades(2)],cut:mobile?[]:[4,16],far:mobile?40:120},
    turf:{shapes:mobile?[turfTuft(9)]:[turfTuft(),turfTuft(9)],cut:mobile?[]:[7],far:mobile?16:50}
  }
  for(const k in kinds)kinds[k].shapes=kinds[k].shapes.map(skyView)
  const m4=new T.Matrix4(),tint=new T.Color(),box=new T.Box3(),v3=new T.Vector3()
  const views=beds.filter(b=>b.rows.length).map(({name,kind,rows})=>{
    // 携帯は低木を4株に1株抜き、残りを太らせて覆いを保つ。
    if(mobile&&kind==='shrub')rows=rows.filter((_,i)=>i%4).map(([x,y,z,w,...q])=>[x,y,z,w*1.15,...q])
    if(mobile&&kind==='turf')rows=rows.filter((_,i)=>i%2).map(([x,y,z,w,...q])=>[x,y,z,w*1.4,...q])
    const {shapes,cut,far}=kinds[kind]
    box.makeEmpty();for(const r of rows)box.expandByPoint(v3.set(r[0],r[1],r[2]))
    const ball=box.getBoundingSphere(new T.Sphere());ball.radius+=1.2
    const sets=shapes.map((shape,i)=>{
      const m=new T.InstancedMesh(shape,material,rows.length);m.name=name+' '+['近景','中景','遠景'][mobile?2:i]
      m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.boundingSphere=ball;scene.add(m);return m
    })
    let last=null
    return p=>{
      if(Math.hypot(p.x-ball.center.x,p.y-ball.center.y,p.z-ball.center.z)>far+ball.radius){if(last||sets.some(m=>m.visible))for(const m of sets)m.visible=false;last=null;return}
      if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.45)return
      last=[p.x,p.y,p.z];for(const m of sets)m.count=0
      for(let i=0;i<rows.length;i++){
        const [x,y,z,wide,h,a,v,hue]=rows[i],e=Math.hypot(x-p.x,y+h/2-p.y,z-p.z);if(e>far)continue
        let step=0;while(step<cut.length&&e>=cut[step])step++
        // 離れた芝は1つおきに抜き、残りを広げて覆いを保つ。
        const thin=kind==='turf'&&step;if(thin&&i%2)continue
        const m=sets[step],w=thin?wide*1.4:wide,c=w*Math.cos(a),s=w*Math.sin(a)
        m.setMatrixAt(m.count,m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))
      }
      for(const m of sets){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
    }
  })
  return p=>{for(const view of views)view(p)}
}
