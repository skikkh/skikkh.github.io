// 静けさの森の北の自販機の横にある細い給水機の、足元の黒い板。
// 給水機と黒い柱は vending.js の「雫給水」「黒柱」（列「森北東」の付属）で描く。板の角3点は協会の実写362番の床の仰角から。
import * as T from './lib/three.module.min.js'
// [正面の左下の角 X, Z, 右へ向かう向き(rad、東から南へ)]
export const tapSide=[[21.87,-163.776,3.047]]
function base(){
  const P=[],N=[],C=[],col=new T.Color()
  const box=(x0,x1,y0,y1,z0,z1,hex)=>{
    const f=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]]]
    col.set(hex).convertLinearToSRGB();for(const [a,b,c,d,n]of f)for(const q of[a,b,c,a,c,d]){P.push(...q);N.push(...n);C.push(col.r,col.g,col.b)}
  }
  box(-.03,.58,0,.035,-.51,.075,0x555b60)
  const g=new T.BufferGeometry();for(const [k,a]of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g
}
export function tapSides(scene,light){
  let groups
  function build(){
    const body=light.material(10,null,[1.02,.984,.956],true),b=base()
    body.vertexColors=true
    groups=tapSide.map(([x,z,t])=>{
      const g=new T.Group();g.name='細い給水機の足元の板';g.position.set(x,0,z);g.rotation.y=-t
      g.add(new T.Mesh(b,body));scene.add(g);return {g,x,z}
    })
  }
  return p=>{
    const near=tapSide.some(([x,z])=>Math.hypot(p.x-x,p.y,p.z-z)<70)
    if(near&&!groups)build()
    if(groups)for(const e of groups){const d=Math.hypot(p.x-e.x,p.y,p.z-e.z);e.g.visible=d<70}
  }
}
