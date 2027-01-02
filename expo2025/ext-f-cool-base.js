// 氷のクールスポットの基礎。実物は灰色のコンクリートの立ち上がりが縦格子の下に見える（協会の実写855と869）。
// 元の面は床下の暗がりとして黒く沈むので、縦格子の内側、4cm手前に同じ高さの面を立てる。入口の2面は除く。
import * as T from './lib/three.module.min.js'
export function coolBase(scene,light,ground){
 const X=-254.086,Z=56.14,R=4.275,E=R*Math.tan(Math.PI/12),P=[],J=[],N=[]
 for(let k=1;k<11;k++){
  const a=(30*k-5.5)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),n=P.length/3
  for(const x of [-E,E]){const px=X+c*R-s*x,pz=Z+s*R+c*x;P.push(px,Math.min(0,ground(px,pz))-.08,pz,px,.356,pz);N.push(c,0,s,c,0,s)}
  J.push(n,n+1,n+3,n,n+3,n+2)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J)
 const m=light.material(9,null,[.50,.49,.47]);m.side=T.DoubleSide
 const mesh=new T.Mesh(g,m);mesh.name='氷のクールスポットの基礎';mesh.receiveShadow=true;scene.add(mesh);return mesh
}
