// 高い歩廊の下の柱板に付く設備: 黒いスピーカーの組4か所、白い箱、灰色の箱、監視カメラ。
// 根拠: 協会の360度実写 747、750、787、788、792、800。写真で見えた柱板だけに付けた。色の資料はこの1種類だけ。
// 位置は柱板（timber.dat の群101）の [方位, 前の端の半径, 上端の高さ]。44.34度と153.81度は隣の柱板（約3.4m）とのずれがありうる。
import * as T from './lib/three.module.min.js'
const speakers=[[44.34,316.19,13.80],[153.81,315.89,14.08],[211.84,319.19,15.96],[234.89,318.71,15.68]]
export function rampKit(scene,light){
  const xyz=[],normal=[],rgb=[],v=new T.Vector3(),k=new T.Matrix3()
  const put=(g,m,c)=>{
    const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal;k.getNormalMatrix(m)
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);xyz.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(k).normalize();normal.push(v.x,v.y,v.z);rgb.push(...c)}
  }
  // x=方位の増える向き、y=上（0は柱板の上端）、z=リングの外向き（0は柱板の前の端）
  const frame=([a,r,y])=>{
    const t=a*Math.PI/180,X=new T.Vector3(Math.cos(t),0,Math.sin(t)),Z=new T.Vector3(Math.sin(t),0,-Math.cos(t))
    // 右手系にするため x を反転した行列で組み、box の x で戻す。
    const m=new T.Matrix4().makeBasis(X.clone().negate(),new T.Vector3(0,1,0),Z).setPosition(r*Math.sin(t),y,-r*Math.cos(t))
    return (x,h,z,w,t2,d,c,turn=0)=>put(new T.BoxGeometry(w,t2,d),m.clone().multiply(new T.Matrix4().makeTranslation(-x,h,z)).multiply(new T.Matrix4().makeRotationX(turn)),c)
  }
  const black=[.055,.057,.062],face=[.03,.031,.035],metal=[.17,.175,.185]
  for(const s of speakers){
    const box=frame(s)
    for(const e of [-1,1]){
      // 788、800、750の拡大: 横梁の手前、上端は床板の約33cm下。幅は柱板の厚みとほぼ同じ。
      box(e*.225,-.50,.05,.18,.34,.21,black,.08)
      box(e*.225,-.51,-.058,.155,.305,.008,face,.08)
      box(e*.11,-.50,.06,.05,.22,.06,metal)
    }
  }
  const white=[1.25,1.26,1.25]
  let box=frame([154.44,315.48,13.92])
  box(-.27,-1.08,.12,.31,.98,.22,white);box(-.27,-.58,.12,.33,.025,.24,[1.1,1.11,1.1])
  box=frame([235.51,318.38,15.52])
  box(-.25,-.62,.62,.31,.33,.33,[.60,.62,.60]);box(-.25,-.452,.62,.33,.012,.35,[.52,.53,.52])
  // 横断通路（方位50.2度）の入口の右の柱板。白い半球の監視カメラ。
  const cam=[50.53,318.88,15.08];box=frame(cam)
  box(0,-.10,-.03,.12,.12,.06,white)
  const t=cam[0]*Math.PI/180,c=new T.Matrix4().makeTranslation((cam[1]-.15)*Math.sin(t),cam[2]-.10,-(cam[1]-.15)*Math.cos(t))
  put(new T.CylinderGeometry(.075,.095,.11,14),c,white)
  put(new T.SphereGeometry(.078,14,6,0,Math.PI*2,Math.PI/2,Math.PI/2),c.clone().multiply(new T.Matrix4().makeTranslation(0,-.055,0)),[.05,.052,.057])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='高い歩廊の下の設備';m.matrixAutoUpdate=false;scene.add(m)
}
