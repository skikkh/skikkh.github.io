// 東ゲート南の停留所（建物46-5、木の六角の格子）の足元に敷いた、赤茶の木片。
// 根拠: 公式VR 149-0・149-1 の高精細と、149を真上へ直した図。外の縁は図から読み、3Dの壁の足元に対して実物と同じ幅になるよう西へ0.7m、南へ0.2m寄せていた。壁の足元を実物の位置へ直したので（I14）、図から読んだ元の位置へ戻した
// （実物の壁は上へ行くほど張り出し、足元は細い。）。
// 木片の形と色は風の広場の縁（ext-common-s-edges.js）と同じ値。1枚ずつの位置は近似。
import * as T from './lib/three.module.min.js'
export const outer=[[486.65,57.90],[486.20,58.13],[485.80,58.40],[485.47,58.78],[485.20,59.20],[484.94,59.58],[484.75,59.95],[484.64,60.37],[484.61,60.80],[484.63,61.25],[484.70,61.70],[484.83,62.16],[485.00,62.60],[485.18,62.95],[485.40,63.25],[485.67,63.52],[485.90,63.75],[485.82,64.05],[485.68,64.35],[486.10,64.35],[487.00,64.07],[488.00,63.72]]
// 壁の下へ入れる内側の縁。
export const inner=[[487.90,63.40],[487.10,63.60],[486.60,63.30],[486.10,62.70],[485.75,61.90],[485.65,61.10],[485.70,60.40],[485.90,59.70],[486.30,59.10],[486.80,58.50]]
const ring=[...outer,...inner]
export const inside=(x,z)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[u,v]=ring[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
export function mulchRows(mobile){
  let s=40927;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],n=mobile?1500:7600,k=mobile?1.8:1
  for(let i=0;i<n*3&&out.length<n;i++){
    const x=484.5+3.6*r(),z=57.8+6.7*r(),q=[(r()-.5)*.6,r()*6.283,(r()-.5)*.6,(.025+.045*r())*k,(.012+.02*r())*k,Math.floor(r()*5),.026+.016*r()]
    if(inside(x,z))out.push([x,q[6],z,...q.slice(0,6)])
  }
  return out
}
export function mulch(scene,light,ground,mobile){
  const g=new T.BufferGeometry(),P=[],K=[]
  for(const [x,z]of ring){P.push(x,ground(x,z)+.012,z);K.push(.50,.39,.36)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(ring.length*2),2))
  g.setIndex(T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]).flatMap(t=>{const [a,b,c]=t.map(i=>ring[i]);return (b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0?[t[0],t[2],t[1]]:t}));g.computeVertexNormals()
  const m=light.material(5,null,[1,1,1],true);m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-14
  const base=new T.Mesh(g,m);base.name='東ゲート南の停留所の木片の下';scene.add(base)
  const tones=[[.72,.59,.57],[.64,.50,.47],[.80,.69,.67],[.53,.41,.39],[.76,.64,.62]];let chips=null
  return p=>{
    const d=Math.hypot(p.x-485.9,p.y,p.z-61.1)-3.6;base.visible=d<220
    if(d<(mobile?7:12)&&!chips){
      const leaf=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);leaf.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2))
      const look=light.material(5,null,[1,1,1]);look.side=T.DoubleSide
      const o=new T.Object3D(),tone=new T.Color(),rows=mulchRows(mobile);chips=new T.InstancedMesh(leaf,look,rows.length)
      rows.forEach(([x,y,z,a,b,c,w,e,k],i)=>{o.position.set(x,ground(x,z)+y,z);o.rotation.set(a,b,c);o.scale.set(w,1,e);o.updateMatrix();chips.setMatrixAt(i,o.matrix);chips.setColorAt(i,tone.setRGB(...tones[k]))})
      chips.computeBoundingSphere();chips.matrixAutoUpdate=false;chips.name='東ゲート南の停留所の木片';scene.add(chips)
    }
    if(chips)chips.visible=d<(mobile?7:12)
  }
}
