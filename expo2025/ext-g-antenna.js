// 国際機関館の北東の角の前に立つ、携帯電話の基地局の柱。点群では木の一覧に混じっていて、木として描かれていた。
// 根拠: 協会の360度実写 26・27（2地点）。位置は木の一覧の行（点群の実測、高さ14.25m）で、27 からの方角 168度と一致。
// 箱の高さと幅は 27 の見かけの大きさから（誤差は約0.1m）。機器の銘板や型番は読めないので描かない。
import * as T from './lib/three.module.min.js'
const X=87.262,Z=130.519,top=14.25,face=-.21
// 木として描かない行。もう1本（99.313, 122.545、高さ6.15m）は円い笠の街灯で、街灯の担当Qが立てる。
const posts=[[X,Z],[99.313,122.545]]
export function clearPosts(trees){let n=0;for(const row of trees)if(posts.some(([x,z])=>Math.hypot(row[0]-x,row[1]-z)<.01)){row.hallFork=true;n++}if(n!==posts.length)throw Error('基地局の柱の行が見つかりません')}
export function antennaPole(scene,light){
 const P=[],N=[],C=[],J=[],m=new T.Matrix4(),v=new T.Vector3()
 const add=(g,at,ry,tilt,c)=>{
  m.makeRotationY(ry).multiply(new T.Matrix4().makeRotationZ(tilt)).setPosition(...at)
  const o=P.length/3,p=g.attributes.position,n=g.attributes.normal
  for(let i=0;i<p.count;i++){P.push(...v.fromBufferAttribute(p,i).applyMatrix4(m));N.push(...v.fromBufferAttribute(n,i).transformDirection(m));C.push(...c)}
  for(const i of g.index.array)J.push(o+i);g.dispose()}
 const box=(w,h,d,...a)=>add(new T.BoxGeometry(w,h,d),...a),tube=(r,h,...a)=>add(new T.CylinderGeometry(r,r,h,14),...a)
 const zinc=[.50,.505,.51],panel=[.60,.60,.59],back=[.20,.205,.21],cable=[.10,.10,.105]
 tube(.145,12.9,[X,6.45,Z],0,0,zinc);tube(.155,.12,[X,8.6,Z],0,0,zinc);box(.52,.05,.52,[X,.03,Z],0,0,zinc)
 // 南側に沿う配線の柱と、つなぎの金具
 tube(.07,12.2,[X+.05,6.3,Z+.32],0,0,zinc);for(const dx of[-.05,.13])tube(.022,11.9,[X+dx,6.1,Z+.24],0,0,cable)
 for(let y=.9;y<12.6;y+=1.02)box(.07,.05,.40,[X+.05,y,Z+.17],0,0,zinc)
 // 南へ出る短い腕と小さな受信機
 box(.03,.03,.62,[X,9.15,Z+.60],0,0,zinc);box(.03,.03,.50,[X,8.93,Z+.55],0,0,zinc);tube(.035,.34,[X,9.28,Z+.88],0,0,[.78,.78,.77])
 // 3方向に向けた箱を2段
 for(const [y0,y1,r] of[[12.35,top,.56],[10.2,11.8,.46]])for(let k=0;k<3;k++){
  const a=face+k*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a),h=y1-y0,y=(y0+y1)/2,tilt=k===0?-.03:-.09
  box(.13,h,.40,[X+c*r,y,Z+s*r],-a,tilt,panel);box(.05,h*.94,.30,[X+c*(r-.09),y,Z+s*(r-.09)],-a,tilt,back)
  for(const f of[-.32,.32])box(r-.1,.05,.07,[X+c*r*.45,y+f*h,Z+s*r*.45],-a,0,zinc)
  for(const f of[-.1,.1])tube(.014,.5,[X+c*(r-.12)-s*f,y0-.2,Z+s*(r-.12)+c*f],0,.25,cable)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 const mat=light.material(9,null,[1,1,1],true);mat.vertexColors=true
 const mesh=new T.Mesh(g,mat);mesh.name='国際機関館の前の基地局の柱';mesh.castShadow=true;scene.add(mesh)
}
