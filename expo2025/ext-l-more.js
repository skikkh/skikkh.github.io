import * as T from './lib/three.module.min.js'
import {record,follow,plate,glyphLoops} from './ext-l-ink.js'
import {pen} from './ext-common-l-print.js'
// 実物にあって3Dに無かった表示。協会のVRで読めた字だけを輪郭から描く。読めない行は空ける。
// boards の1件: name、at=見る人から見た左上の会場座標、dir=字の進む向き（X,Z）、w・h は m、size=描く時の幅と高さ、draw(pen)。
// down は傾いた面の、字の上端から下端までの向きと長さ（m）。flat は床に寝た字（down は字の下の向きで、右から時計回りに90度）。panel があれば板ごと置く。body=[奥行き,色] があれば後ろに箱を付ける。
export function placeBoards(key,meshes,light,boards){
 const host=meshes[0]
 for(const {name,at:[x,y,z],dir,w,h,size:[W,H],draw,panel=false,body,flat=false,down}of boards){
  if(!host||meshes.some(m=>m.name===name))continue
  const l=Math.hypot(...dir),u=dir[0]/l,v=dir[1]/l,cv=document.createElement('canvas');cv.width=W;cv.height=H;draw(pen(record(cv)))
  if(body){
   const g=new T.BoxGeometry(w,h,body[0]),m=new T.Mesh(g,light.material(5,null,new T.Color(body[1]).toArray()))
   g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(u,0,v),new T.Vector3(0,1,0),new T.Vector3(-v,0,u)).setPosition(x+u*w/2+v*(body[0]/2+.004),y-h/2,z+v*w/2-u*(body[0]/2+.004)))
   m.name=name+'の本体';m.userData.group=+key;meshes.push(m)
  }
  if(!panel){plate(host,cv,light,{at:[x,y,z],right:[u*w,0,v*w],down:down||(flat?[-v*h,0,u*h]:[0,-h,0]),name});continue}
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.NoColorSpace;tex.anisotropy=8
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x,y,z,x+u*w,y,z+v*w,x+u*w,y-h,z+v*w,x,y-h,z],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(10,tex,[1,1,1]));m.name=name;m.userData.group=+key;follow(m.material,tex)
  m.material.addEventListener('dispose',()=>tex.dispose());meshes.push(m)
 }
}
// 厚みのある字。水盤や床に寝かせる館名など。org=下の線の左端、right=字の右、up=字の上、out=厚みの向き（どれも単位の向き）。
// cap=大文字の高さ(m)、width=文の幅(m、省くと書体の字送り)、deep=厚み(m)。
export function solidText(text,{org,right,up,out,cap,width,deep,weight=700,gap=0}){
 const V=a=>new T.Vector3(...a),shapes=[];let x=0
 for(const ch of text){
  const {loops,adv}=glyphLoops(ch,weight)
  const area=q=>q.reduce((s,c)=>s+c[0]*c[5]-c[4]*c[1],0),turn=q=>Math.sign(area(q)),main=turn([...loops].sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))[0]||[])
  const path=(P,q)=>{P.moveTo(x+q[0][0]/1e3,q[0][1]/1e3);for(const c of q)P.quadraticCurveTo(x+c[2]/1e3,c[3]/1e3,x+c[4]/1e3,c[5]/1e3);return P}
  const outer=loops.filter(q=>turn(q)===main).map(q=>({q,s:path(new T.Shape(),q)}))
  for(const q of loops)if(turn(q)!==main){const p=[q[0][0],q[0][1]];(outer.find(o=>inside(o.q,p))||outer[0]).s.holes.push(path(new T.Path(),q))}
  shapes.push(...outer.map(o=>o.s));x+=adv+gap
 }
 const g=new T.ExtrudeGeometry(shapes,{depth:1,bevelEnabled:false,curveSegments:5}),k=cap/.733,kx=width?width/(x-gap):k
 const r=V(right).multiplyScalar(kx),u=V(up).multiplyScalar(k),o=V(out).multiplyScalar(deep)
 g.applyMatrix4(new T.Matrix4().makeBasis(r,u,o).setPosition(...org));if(r.clone().cross(u).dot(o)<0){const I=g.index||null;if(!I){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let j=0;j<3;j++)[p[i+3+j],p[i+6+j]]=[p[i+6+j],p[i+3+j]]}}
 g.computeVertexNormals();return g
}
const inside=(q,[x,y])=>{let s=false;for(const c of q){const [ax,ay,,,bx,by]=c;if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)s=!s}return s}
