// トルコ館の正面の右、リング寄りに立つ銀色の旗竿と国旗。元の3Dには無かった。
// 位置は協会の360度実写3枚（RL-in26・27・28）の視線の交点で、ずれは3cm。立ち位置は館の縦材の下端の表（turkiye-tips.js）から解き直した。高さは2枚の仰角から 6.9mと7.1m。
// 旗が掛かっていることは、来場者の昼の写真でも同じ。旗は風が無く竿に沿って垂れる。図柄は既にある国旗の作図を使う。
import * as T from './lib/three.module.min.js'
import {poleCloths} from './pavilion-cloth.js'
export const POLE=[4.35,-300.75],TOP=7.0
export function turkeyFlag(scene,light,ground){
 const P=[],C=[],I=[],G=ground(...POLE),n=20
 const rings=[[.13,G],[.13,G+.012],[.052,G+.014],[.050,2.4],[.034,TOP-.07],[.034,TOP-.05],[.062,TOP-.04],[.066,TOP-.012],[.05,TOP],[0,TOP+.004]]
 for(let r=1;r<rings.length;r++)for(let j=0;j<n;j++){
  const p=(k,[R,y])=>[POLE[0]+R*Math.cos(k*2*Math.PI/n),y,POLE[1]+R*Math.sin(k*2*Math.PI/n)],i=P.length/3
  for(const q of[p(j,rings[r-1]),p(j,rings[r]),p(j+1,rings[r]),p(j+1,rings[r-1])]){P.push(...q);C.push(.60,.61,.62)}
  I.push(i,i+1,i+2,i,i+2,i+3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const m=light.material(10,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='トルコ館・旗竿';o.castShadow=true;scene.add(o)
 const f=poleCloths(light,'トルコ館・国旗',[['tr',POLE[0],TOP-.16,POLE[1],1.0,-.26,.06,.72]]);scene.add(f)
}
