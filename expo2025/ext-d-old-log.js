// トルコ館の東の植え込みに立つ、高さ約4mの古木の幹。元の3Dには無かった。
// 位置は協会の360度実写2枚（RL-in27・26）の視線の交点。輪郭は RL-in27（北西から）、立っている向きと太さは来場者の雨の日の写真（北東から、Tatsuya tetsudo）。
// 樹皮と瘤は2種類の資料とも黒に近い焦げ茶。北東の割った面は、来場者の春の写真では黄色い木肌、秋の360度実写では黒ずんでいる。360度実写の時期に合わせて黒ずんだ色にした。
import * as T from './lib/three.module.min.js'
export const LOG=[31.1,-292.2]
const R=[-.728,.686],F=[.686,.728]
// [高さ, 左の端, 右の端, 奥行きの半分]（北西から見た横の位置、m）
const rows=[[-.05,-.56,.60,.50],[.35,-.46,.50,.44],[.9,-.38,.42,.38],[1.31,-.37,.39,.35],[1.48,-.37,.41,.35],[1.85,-.35,.50,.36],[2.12,-.40,.62,.37],[2.31,-.51,.72,.38],[2.49,-.58,.755,.38],[2.67,-.61,.71,.37],[2.77,-.645,.44,.36],[2.95,-.625,.23,.34],[3.09,-.53,.22,.31],[3.32,-.43,.22,.28],[3.60,-.395,.175,.25],[3.83,-.34,.10,.19],[3.95,-.26,.02,.12],[4.0,-.17,-.07,.03]]
const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
const noise=(u,v,w)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,s=f*f*(3-2*f),t=g*g*(3-2*g),q=(a,b)=>h(((a%w)+w)%w,b);return (q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t}
function shape(n,m,ground){
 const P=[],C=[],I=[]
 for(let i=0;i<=m;i++){
  const y=-.05+4.05*(i/m);let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++
  const a=rows[k],b=rows[k+1],f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0]))),s=f*f*(3-2*f),v=j=>a[j]+(b[j]-a[j])*s,L=v(1),W=v(2),D=v(3)
  for(let j=0;j<=n;j++){
   const t=j/n*2*Math.PI,g=j/n
   // 縦の割れ目と、瘤のうねり
   const crack=noise(g*26+.35*y,y*.8,26),slow=noise(g*6,y*1.6+3,6),fine=noise(g*70,y*7,70),k=1+.13*(slow-.5)-.075*Math.max(0,.42-crack)/.42+.02*(fine-.5)
   const x=(L+W)/2+Math.cos(t)*(W-L)/2*k,d=Math.sin(t)*D*k
   P.push(LOG[0]+R[0]*x+F[0]*d,ground+y,LOG[1]+R[1]*x+F[1]*d)
   const e=(.55+.45*Math.min(1,crack/.42))*(.82+.36*fine),q=.5+.5*slow
   C.push((.125+.100*q)*e,(.088+.056*q)*e,(.074+.040*q)*e)
   if(i<m&&j<n){const w=i*(n+1)+j,z=w+n+1;I.push(w,z,w+1,w+1,z,z+1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g
}
export function oldLog(scene,light,ground){
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const G=ground(...LOG),lod=new T.LOD();lod.name='トルコ館の東の古木の幹';lod.position.set(LOG[0],G+2,LOG[1])
 for(const [n,k,d]of[[150,130,0],[40,36,18],[16,14,60]]){const o=new T.Mesh(shape(n,k,G),m);o.position.set(-LOG[0],-G-2,-LOG[1]);o.castShadow=o.receiveShadow=true;o.name='古木の幹の形';lod.addLevel(o,d,.04)}
 scene.add(lod);lod.updateMatrixWorld(true)
}
