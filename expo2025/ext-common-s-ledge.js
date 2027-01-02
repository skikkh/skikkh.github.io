// レイガーデンの張り出した屋根の縁の草。離れて見る形では平らな緑の帯だったので、草の束を並べる。近い形の草は ray-garden.js と ext-h-ray-shell.js が持つ。
// 根拠: 公式VR 807-2（リングの上。高精細で、4段の縁に膝丈の草が切れ目なく続く）と731-0。1株ずつの位置と種類は近似。形と材質は会場共通の手本で、色は決めない。
import * as T from './lib/three.module.min.js'
import {longTuftFar} from './ext-common-s-turf.js'
import {ledgeSeats} from './ext-h-ray-shell.js'
import {tilt} from './ray-garden-way.js'
// ray-garden.js の [長手, 短手] を会場座標へ。
export const place=(u,v)=>{const A=.88448605,B=.46656664,w=v+u*tilt;return [286.008-A*u-B*w,253.556+B*u-A*w]}
export function ledgeRows(lines,mobile){
  let s=81047;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],step=mobile?.3:.09
  for(const [a,b,v,h]of lines)for(let u=a+.1;u<b-.05;u+=step){
    const p=u+(r()-.5)*step*.7,q=v-.03-.5*r(),k=r(),f=r(),c=r(),t=r(),g=r(),[x,z]=place(p,q)
    out.push([x,h(p)-.02,z,(.25+.10*k)*(mobile?1.5:1),.37+.36*f*(.72+.28*Math.sin(p*.7+v)),c*6.2831853,.86+.24*t,.95+.12*g])
  }
  return out
}
// 平らな帯の代わりに、離れた形が見えている間だけ描く。
export function ledgePlants(scene,material,skyView,mobile){
  let sets=null
  return p=>{
    const d=Math.hypot(p.x-290,p.z-243),on=!!ledgeSeats.shell?.visible&&d<(mobile?110:180)
    if(!on){if(sets)for(const m of sets)m.visible=false;return}
    if(!sets){
      const rows=ledgeRows(ledgeSeats.lines,mobile),m4=new T.Matrix4(),tint=new T.Color()
      sets=[longTuftFar()].map(shape=>{
        const m=new T.InstancedMesh(skyView(shape),material,rows.length);m.name='レイガーデンの屋根の縁の草'
        rows.forEach(([x,y,z,w,h,a,v,hue],k)=>{const c=w*Math.cos(a),s=w*Math.sin(a);m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1);m.setMatrixAt(k,m4);m.setColorAt(k,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.computeBoundingSphere();m.matrixAutoUpdate=false;scene.add(m);return m
      })
    }
    for(const m of sets)m.visible=true
  }
}
