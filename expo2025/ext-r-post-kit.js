// 大屋根リングの柱の脇の設備。協会の360度実写 575（04番）、659（33番）、542（19番）、601（62番）、603（61番）、657（34番）から、
// 柱の足元を基準に逆算した。屋上の床からの縦樋、消火用の盤、灰色の盤、黒いスピーカー。盤の赤い字は書いていない。
import * as T from './lib/three.module.min.js'
import {zinc} from './ext-r-landing-rails.js'
// 基準の柱 [x,z]。r はリングの外向き、t は柱から昇降機のある側（side は r から見た向きの符号）。
const at=([x,z],side)=>{const h=Math.hypot(x,z),ex=x/h,ez=z/h;return (r,y,t)=>new T.Vector3(x+ex*r-ez*side*t,y,z+ez*r+ex*side*t)}
// 太い縦樋: 柱、向き、上端（屋上の床の下）、継ぎ手の高さ、下端の弁の有無。
const drains=[
  [[-327.715,37.035],1,12.45,[.42,2.38,4.41,6.39],false],
  [[1.355,-329.795],-1,11.52,[2.56,4.41,6.39],true],
  [[-247.735,-217.705],1,12.35,[1.88,3.81,6.39],false]
]
// 消火用の盤: 柱、向き、柱からのずれ、右上の細い通気口の有無。
const hydrants=[[[-327.715,37.035],1,0,false],[[1.355,-329.795],-1,0,false],[[332.275,26.62],-1,.17,true]]
// スピーカーは ext-r-post-eyes.js。
// 通行の判定。盤の足元の外周。
const ring=(p,side,r0,r1,t0,t1)=>{const f=at(p,side);return [[r0,t0],[r1,t0],[r1,t1],[r0,t1],[r0,t0]].map(([r,t])=>{const v=f(r,0,t);return [v.x,v.z]})}
export const postKitWalls=[
  ...hydrants.map(([p,side,o])=>({points:ring(p,side,.66+o,2.0+o,-.22,.14),h:1.65})),
  {points:ring([-328.4,30.325],-1,.69,1.25,-.12,.13),h:1.45}
]
export function ringPostKit(scene,light){
  const paint=light.material(5,null,[1,1,1],true),up=new T.Vector3(0,1,0),steel=new T.Color(zinc).toArray()
  const body=[.42,.425,.435],line=[.13,.135,.145],lid=[.62,.64,.67],base=[.72,.715,.70],black=[.075,.077,.084],lamp=[1.5,.07,.09]
  function unit(name,centre,make){
    const pos=[],rgb=[],c=new T.Vector3(centre.x,0,centre.z),v=new T.Vector3()
    const put=(g,m,col)=>{
      const q=g.index?g.toNonIndexed():g,p=q.attributes.position
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).sub(c);pos.push(v.x,v.y,v.z);rgb.push(...col)}
      q.dispose()
    }
    // f の枠で r、高さ、t の範囲の箱。tip は下向きの傾き（度）。
    const box=(f,[r0,r1],[y0,y1],[t0,t1],col,tip=0)=>{
      const o=f((r0+r1)/2,(y0+y1)/2,(t0+t1)/2),R=f(1,0,0).sub(f(0,0,0)),Q=f(0,0,1).sub(f(0,0,0)),a=tip*Math.PI/180
      const front=Q.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,-Math.sin(a)),rise=up.clone().multiplyScalar(Math.cos(a)).addScaledVector(Q,Math.sin(a))
      const side=rise.clone().cross(front)
      put(new T.BoxGeometry(Math.abs(r1-r0),y1-y0,Math.abs(t1-t0)),new T.Matrix4().makeBasis(side.lengthSq()?side:R,rise,front).setPosition(o),col)
    }
    const rod=(a,b,d,col,n=12)=>{
      const y=b.clone().sub(a),L=y.length()
      put(new T.CylinderGeometry(d/2,d/2,L,n),new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,y.divideScalar(L)),new T.Vector3(1,1,1)),col)
    }
    make({box,rod,put})
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,paint),lod=new T.LOD();m.name=name;lod.position.copy(c)
    lod.addLevel(m,0);lod.addLevel(new T.Object3D(),110);lod.name=name;scene.add(lod)
  }
  for(const [p,side,top,joints,valve]of drains){
    const f=at(p,side),r=.25,t=.575
    unit('リングの柱の脇の縦樋',f(r,0,t),({box,rod})=>{
      rod(f(r,0,t),f(r,top,t),.095,steel,14)
      for(const y of joints)rod(f(r,y-.055,t),f(r,y+.055,t),.114,steel.map(q=>q*.9),14)
      // 柱から出る受け金と、管を巻く帯。
      for(const y of [1.62,2.78,4,6.66]){
        box(f,[r-.02,r+.02],[y-.02,y+.02],[.225,t-.045],steel);rod(f(r,y-.02,t),f(r,y+.02,t),.112,steel.map(q=>q*.82),14)
      }
      if(valve){
        rod(f(r,.25,t),f(r,.29,t),.15,steel.map(q=>q*.85),14);rod(f(r,.29,t),f(r,.50,t),.125,steel.map(q=>q*.88),14)
        rod(f(r,.50,t),f(r,.57,t),.145,steel.map(q=>q*.85),14)
      }
    })
  }
  {
    // 62番の外側の柱に沿う細い縦管。
    const f=at([332.82,19.63],1),r=-.30,t=-.19
    unit('リングの柱の脇の細い縦管',f(r,0,t),({box,rod})=>{
      rod(f(r,0,t),f(r,12.48,t),.057,steel.map(q=>q*.72),10)
      for(const y of [.63,2.12,2.98]){rod(f(r,y-.03,t),f(r,y+.03,t),.074,steel.map(q=>q*.5),10);box(f,[r,-.225],[y-.014,y+.014],[t-.014,t+.014],steel)}
      rod(f(r,0,t),f(r,.06,t),.10,line,10)
    })
  }
  for(const [p,side,o,vent]of hydrants){
    const f=at(p,side),F=.09
    unit('リングの柱の脇の消火用の盤',f(1.35+o,0,0),({box,rod,put})=>{
      const b=(r0,r1,y0,y1,t0,t1,c)=>box(f,[r0+o,r1+o],[y0,y1],[t0,t1],c)
      b(.80,2.0,0,.145,-.22,.135,base);b(.62,.80,0,.09,-.22,-.02,base)
      b(.90,1.82,.145,1.62,-.17,F-.012,line)
      // 上の点検面と下の扉。合わせ目は暗い溝。
      b(.90,1.82,1.295,1.62,-.171,F,body);b(.90,1.82,.145,1.28,-.171,F,body)
      b(.93,1.79,1.243,1.249,F-.004,F+.0015,line)
      b(.885,1.84,1.62,1.645,-.19,F+.02,lid)
      // 取っ手、上の鍵、下の通気口2組。
      b(1.765,1.785,.76,.90,F-.004,F+.010,lid);b(1.765,1.785,1.475,1.50,F-.004,F+.006,lid)
      for(const r of [1.13,1.55])for(let i=0;i<3;i++)b(r,r+.10,.285+i*.022,.294+i*.022,F-.004,F+.002,line)
      if(vent)for(let i=0;i<5;i++)b(1.14,1.20,1.40+i*.032,1.416+i*.032,F-.004,F+.003,lid)
      // 位置を示す赤い輪の灯り。
      const R=f(1,0,0).sub(f(0,0,0)),Q=f(0,0,1).sub(f(0,0,0)),c=f(1.38+o,1.45,F+.004)
      const m=new T.Matrix4().makeBasis(up.clone().cross(Q),up,Q).setPosition(c)
      put(new T.TorusGeometry(.047,.010,6,24),m,lamp);put(new T.CircleGeometry(.040,20),m,[.10,.02,.025])
      // 柱の側の配管。床から立ち上がり、盤の横へ入る。
      const P=(r,y)=>f(r+o,y,-.02)
      rod(P(.74,.05),P(.74,.80),.095,steel.map(q=>q*.62));rod(P(.74,.80),P(.79,.85),.10,steel.map(q=>q*.7));rod(P(.78,.845),P(.91,.845),.095,steel.map(q=>q*.7))
      rod(P(.74,.72),P(.74,.80),.115,steel.map(q=>q*.7))
    })
  }
  {
    const f=at([-328.4,30.325],-1)
    unit('リングの柱の脇の灰色の盤',f(.97,0,0),({box,rod})=>{
      box(f,[.69,1.25],[0,.40],[-.12,.12],body);box(f,[.695,1.245],[.40,.408],[-.115,.115],line);box(f,[.69,1.25],[.408,1.43],[-.12,.12],body)
      box(f,[.68,1.26],[1.43,1.45],[-.13,.13],[.40,.41,.43])
      box(f,[.62,.69],[.27,.42],[-.05,.02],line);rod(f(.655,.27,-.015),f(.655,.04,-.015),.03,line,8);rod(f(.655,.04,-.015),f(.24,.04,-.015),.035,[.5,.5,.51],8)
    })
  }
}
