// 水辺の虹の壁画の棟（60-5）の屋根の縁から、壁画を照らす灯り4本と細い柱。区域G。
// 資料: 協会の360度実写52。縁の両端と壁画の両端から、縁に沿った位置を読んだ（誤差は約15cm）。腕の出と灯りの大きさは同じ写真からの推定。
import * as T from './lib/three.module.min.js'
const at=(a,y,c)=>[-21.39+a*.8805-c*.4741,y,185.7+a*.4741+c*.8805]
const arm=[.20,.20,.205],head=[.62,.63,.64],pole=[.16,.16,.165]
export function rainbowLamps(scene,light){
 const P=[],N=[],C=[],J=[]
 // p→q の角材。幅 w、厚さ h
 const bar=(p,q,w,h,k)=>{
  const d=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize(),s=new T.Vector3(-.4741,0,.8805),u=new T.Vector3().crossVectors(d,s).normalize()
  const v=(o,i,j)=>[o[0]+s.x*i*w/2+u.x*j*h/2,o[1]+s.y*i*w/2+u.y*j*h/2,o[2]+s.z*i*w/2+u.z*j*h/2]
  const face=(a,b,c,e,n)=>{const m=P.length/3;for(const x of [a,b,c,e]){P.push(...x);N.push(n.x,n.y,n.z);C.push(...k)}
   const A=new T.Vector3(...a),X=new T.Vector3(...b).sub(A).cross(new T.Vector3(...c).sub(A));X.dot(n)>0?J.push(m,m+1,m+2,m,m+2,m+3):J.push(m,m+2,m+1,m,m+3,m+2)}
  for(const [i,j,n]of [[1,0,s],[-1,0,s.clone().negate()]])face(v(p,i,-1),v(q,i,-1),v(q,i,1),v(p,i,1),n)
  for(const [j,n]of [[1,u],[-1,u.clone().negate()]])face(v(p,-1,j),v(q,-1,j),v(q,1,j),v(p,1,j),n)
  face(v(p,-1,-1),v(p,1,-1),v(p,1,1),v(p,-1,1),d.clone().negate());face(v(q,-1,-1),v(q,1,-1),v(q,1,1),v(q,-1,1),d)}
 for(const c of [1.55,-.2,-1.95,-3.7]){
  bar(at(4.98,6.70,c),at(4.98,6.78,c),.10,.10,arm)
  bar(at(4.98,6.76,c),at(5.62,7.02,c),.028,.028,arm)
  bar(at(5.58,7.03,c),at(5.86,6.98,c),.22,.05,head)}
 bar(at(4.9,6.6,.6),at(4.9,7.15,.6),.05,.05,pole)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J)
 const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='虹の壁画の棟の灯り';m.castShadow=true;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)
}
