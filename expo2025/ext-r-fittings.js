import * as T from './lib/three.module.min.js'
import {roofEdging} from './ext-r-edging.js'

// 大屋根リングの小さな設備。位置は協会の360度実写の画素から、柱の並びとリング上面の高さで求めた。
// 752-2 斜面の灰色の盤（2段、扉つき）。533-0 73番柱の縦格子の上の黒いスピーカー2台。
export function ringFittings(scene,light){
  roofEdging(scene,light)
  const put=[],rgb=[],idx=[]
  // c は中心、turn は正面の方位（北から時計回りの度）、tilt は下向きの角度。
  function box(c,size,turn,color,tilt=0){
    const g=new T.BoxGeometry(...size).toNonIndexed(),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt*Math.PI/180,Math.PI-turn*Math.PI/180,0,'YXZ')).setPosition(...c)
    g.applyMatrix4(m)
    const p=g.attributes.position.array
    for(let i=0;i<p.length;i+=3){put.push(p[i],p[i+1],p[i+2]);rgb.push(...color);idx.push(idx.length)}
  }
  const at=(c,turn,x,y,z)=>{
    const a=turn*Math.PI/180,s=Math.sin(a),k=Math.cos(a)
    return [c[0]+s*z-k*x,c[1]+y,c[2]-k*z-s*x]
  }
  {
    // 盤。通路の側（中心の方向）へ向く。
    const c=[150.40,13.95,-284.02],turn=207.9,grey=[.53,.56,.61],line=[.20,.21,.23]
    box(at(c,turn,0,.20,0),[.43,.44,.50],turn,[.50,.53,.57])
    box(at(c,turn,0,.90,-.01),[.45,.94,.52],turn,grey)
    box(at(c,turn,0,.905,.262),[.38,.88,.012],turn,[.56,.59,.64])
    box(at(c,turn,0,.425,.255),[.44,.014,.012],turn,line)
    box(at(c,turn,.195,.905,.2625),[.007,.88,.014],turn,line);box(at(c,turn,-.195,.905,.2625),[.007,.88,.014],turn,line)
    box(at(c,turn,0,1.38,0),[.49,.03,.58],turn,[.57,.60,.65])
    box(at(c,turn,.15,.88,.272),[.02,.11,.02],turn,line)
  }
  // スピーカー。実写では片方が手前の面、もう片方が奥の梁の下にあり、どちらも少し下を向く。
  for(const [c,turn]of [[[280.87,2.72,172.05],215],[[281.20,2.90,172.84],235]]){
    const black=[.13,.13,.14]
    box(c,[.24,.36,.20],turn,black,14)
    box(at(c,turn,0,-.03,.106),[.21,.32,.012],turn,[.20,.20,.215],14)
    box(at(c,turn,0,.02,-.17),[.05,.22,.012],turn,[.30,.30,.31])
    box(at(c,turn,0,-.02,-.20),[.10,.10,.10],turn,black)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(put,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(put.length/3*2),2));g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='リングの盤とスピーカー';scene.add(m)
}
