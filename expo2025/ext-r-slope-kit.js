import * as T from './lib/three.module.min.js'

// リング屋上の斜面の際に立つ黒い機器。黒い丸柱に箱を1台か2台、金具で付ける。形から屋外用のスピーカーと推定（用途は未確認）。
// 協会の360度実写 744・747・751〜756・759・765・773・774・776・778・781・785・801 から。斜路の脇は1台、ほかは2台。
// 位置は、斜路12本と降り口5か所の方位で撮影地点を正してから、手すりの線と斜面の高さで求めた（k2/place.py）。
// [x, 土の高さ, z, 箱の側（通路から斜面を見て -1 左、1 右、0 両側）]
const sites=[
  [266.01,12.37,-169.02,1]/*744*/,
  [246.25,12.31,-196.92,1]/*747*/,
  [188.03,12.01,-252.91,0]/*751*/,
  [150.43,11.89,-276.96,0]/*752*/,
  [114.13,11.76,-293.77,0]/*753*/,
  [65.08,11.84,-308.93,0]/*754*/,
  [31.72,11.61,-313.55,0]/*755*/,
  [5.02,11.66,-315.14,1]/*756*/,
  [-31.86,11.75,-313.54,1]/*759*/,
  [-165.23,12.14,-268.37,-1]/*765*/,
  [-257.54,12.75,-182.55,0]/*773*/,
  [-276.77,12.62,-150.92,0]/*774*/,
  [-307.31,12.66,-70.9,0]/*776*/,
  [-315.04,12.56,6.59,-1]/*778*/,
  [-315.04,12.54,1.64,1]/*778*/,
  [-313.29,12.58,34.3,1]/*781*/,
  [-302.58,12.58,88.14,0]/*785*/,
  [175.21,12.55,262.01,0]/*801*/
]
const black=[.135,.135,.145],face=[.17,.17,.18],metal=[.10,.10,.105],bolt=[.62,.63,.65]
export function slopeKit(scene,light){
  const pos=[],rgb=[]
  const add=(g,m,c)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(m);const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);rgb.push(...c)}}
  for(const [x,y,z,side] of sites){
    // u は斜面を見て右、f は通路の側。
    const r=Math.hypot(x,z),o=[x/r,z/r],u=[-o[1],o[0]],turn=Math.atan2(-o[0],-o[1])
    const put=(g,a,h,b,c,yaw=0,tilt=0)=>add(g,new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,turn+yaw,0,'YXZ')).setPosition(x+u[0]*a-o[0]*b,y+h,z+u[1]*a-o[1]*b),c)
    const box=(w,h,d)=>new T.BoxGeometry(w,h,d)
    put(new T.CylinderGeometry(.037,.037,.48,12,1,true),0,.20,0,black)
    put(new T.CylinderGeometry(.040,.040,.012,12),0,.442,0,metal)
    put(box(.16,.012,.16),0,.045,0,metal)
    for(const a of [-.06,.06])for(const b of [-.06,.06])put(box(.016,.030,.016),a,.062,b,bolt)
    for(const s of side?[side]:[-1,1]){
      const w=side?.165:.15,h=side?.26:.225,d=.15,a=s*(side?.205:.195),c=side?.40:.375,yaw=s*.9
      // 金具が柱の側に見えるので、箱は柱と反対の側へ開いて向く。前が広く、後ろがすぼまる。
      const g=box(w,h,d),p=g.attributes.position
      for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setX(i,p.getX(i)*.68)
      put(g,a,c,.01,black,yaw,.09)
      const front=box(w-.014,h-.014,.006)
      front.translate(0,0,d/2+.002)
      put(front,a,c,.01,face,yaw,.09)
      // コの字の金具と、柱に留める腕。
      put(box(.012,h*.72,.035),a-s*(w/2+.012),c,-.01,metal)
      put(box(Math.abs(a)-w/2,.030,.022),s*(Math.abs(a)-w/2)/2,c-.03,0,metal)
      put(box(.055,.075,.060),s*.050,c-.03,0,metal)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='リングの斜面の黒い機器';scene.add(m)
}
