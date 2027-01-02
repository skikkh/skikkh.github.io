// ノモの国の入口の前の、白い小石形の長椅子11個と、白い片持ちの傘1張。区域I。
// 位置: 西の列は協会の360度実写152番の方位と、測量点群の帯（高さ0.2〜0.45m、幅約0.9m）が0.2度以内で一致。東の列は点群の明るい帯だけ（実写では植え込みの陰）で、
// 個々の切れ目は推定。壁ぎわの1個は152番と153番の方位の交点と点群。傘の支柱は152番の床の位置、開いた姿は2025年7月の記事の写真（布の向きは約20度の推定）。
// 白は、無かった物を足した推定（実写と7月の写真の同じ形の鉢がどちらも白）。
import * as T from './lib/three.module.min.js'
import {edgeParasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [X, Z, 長手の向き（X軸からの角度、度）, 長さの半分, 幅の半分, 高さ]
export const stones=[[487.6,-11.4,72,.62,.40,.36],[488.0,-10.35,64,.55,.38,.33],[488.8,-9.0,60,.80,.42,.40],[489.45,-7.7,63,.55,.34,.28],
 [492.3,-13.15,65,.62,.42,.36],[492.64,-11.98,79,.60,.40,.40],[492.73,-10.55,79,.66,.42,.42],[493.55,-9.5,58,.62,.40,.40],[494.35,-8.45,53,.64,.42,.42],[495.2,-7.45,46,.60,.40,.36],
 [497.1,-4.95,-30,.54,.42,.40]]
// [支柱X, Z, 支柱から布の中心への角度（度）]
export const nomoShade=[478.98,-13.2,0]
const quad=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const nomoStoneBlocks=[...stones.map(([x,z,a,l,w,h])=>({points:quad(x,z,a,l*.85,w*.8),h})),{points:quad(nomoShade[0]+.25,nomoShade[1],0,.31,.56),h:.4}]
// 1個の形。下が少しすぼみ、上がなだらかな丸い石。片側がわずかに太い。
const RINGS=[[.80,0],[.93,.10],[1,.30],[.985,.50],[.90,.72],[.70,.89],[.38,.98],[0,1]],N=28
export function nomoStones(scene,light,ground){
 const X=490,Z=-9.5,P=[],I=[]
 stones.forEach(([x,z,a,l,w,h],k)=>{
  const g=(ground(x,z)||0)-.015,c=Math.cos(a*deg),s=Math.sin(a*deg),from=P.length/3,fat=k%2?.07:-.07
  for(const [r,y] of RINGS)for(let i=0;i<N;i++){
   const t=i/N*2*Math.PI,e=Math.cos(t),f=Math.sin(t),q=(v,n)=>Math.sign(v)*Math.abs(v)**n,u=r*l*q(e,.88),v=r*w*q(f,.88)*(1+fat*e)
   P.push(x-X+u*c-v*s,g+(h+.015)*y*(1+.05*r*e*(k%3-1)*y),z-Z+u*s+v*c)
  }
  for(let j=0;j<RINGS.length-1;j++)for(let i=0;i<N;i++){const n=(i+1)%N,a0=from+j*N+i,a1=from+j*N+n,b0=a0+N,b1=a1+N;I.push(a0,b0,a1,a1,b0,b1)}
 })
 const g=new T.BufferGeometry(),n=P.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
 // 頂の点は28個が重なり、面の向きが出ない所が残るので真上に決める
 const m=g.attributes.normal;for(let k=0;k<stones.length;k++)for(let i=0;i<N;i++)m.setXYZ((k+1)*RINGS.length*N-N+i,0,1,0)
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(.80),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2))
 const group=new T.Group();group.position.set(X,0,Z)
 const o=new T.Mesh(g,light.material(0,null,[1,1,1],true));o.name='ノモの国の入口の前・小石形の長椅子';group.add(o)
 const [x,z,a]=nomoShade,row=[[x-X,ground(x,z)||0,z-Z,a*deg]]
 edgeParasols(group,light,row,row,'ノモの国の入口の前・白い傘','half')
 scene.add(group);return group
}
