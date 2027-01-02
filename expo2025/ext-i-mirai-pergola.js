// 三菱未来館（46-9）の前庭、道の東の芝に立つ木の棚（1基）。元の3Dには無かった。
// 協会の360度実写154番（秋）だけに写る。2025年5〜8月の来場者の写真5枚には無く、会期の終わりに置かれた物。
// 位置と寸法は、154番の立ち位置 (524.9,-38.1) を空中写真の道の角2点で解き、柱の足元と上端の向きから計算した（誤差は約0.2m）。
// 木の色は隣の公式ストアの外壁（ext-i-store-alley.js の wood）と同じ系統の値。布の色は写真1種類なので、色みを付けず灰白にした。
import * as T from './lib/three.module.min.js'
import {miraiFore} from './ext-i-mirai-fore.js'
export const PERGOLA=[536.26,-31.01,2.85,-.115]   // 中心X、Z、柱の間隔、向き（ラジアン）
const WOOD=[.82,.656,.553],CLOTH=[.70,.69,.675],BLOCK=[.075,.074,.073],DARK=[.52,.415,.35]
export function miraiPergola(scene,light){
 const name='三菱未来館の前庭の木の棚';if(scene.getObjectByName(name))return
 const [cx,cz,S,a]=PERGOLA,h=S/2,P=[],N=[],C=[]
 const put=(g,k)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(...k)}}
 const box=(x,y,z,w,t,d,k)=>{const g=new T.BoxGeometry(w,t,d);g.translate(x,y,z);put(g,k)}
 const tone=(k,f)=>k.map(v=>v*f)
 // 柱0.12m角。局所の x は東、z は南
 let q=0
 for(const x of [-h,h])for(const z of [-h,h]){box(x,1.13,z,.12,2.26,.12,tone(WOOD,.96+.03*(q++%3)));box(x,.02,z,.15,.04,.15,DARK)}
 // 南北の桁2本、その上に東西の梁3本。端は柱の外へ約0.3m出る
 for(const x of [-h,h])box(x,2.32,0,.09,.12,S+.62,tone(WOOD,.97))
 for(const z of [-h,0,h])box(0,2.43,z,S+.62,.10,.07,WOOD)
 // 桁の継ぎ手の金具
 for(const x of [-h,h])for(const z of [-h,h])box(x,2.25,z,.128,.05,.128,tone(DARK,.6))
 // 東の桁の下へ寄せてたたんだ布。2枚が中央で合わさり、下の縁がゆるく垂れる
 const cloth=new T.PlaneGeometry(S-.16,.30,28,3),p=cloth.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/(S-.16)*2,v=.5-p.getY(i)/.30,half=Math.abs(u)
  p.setXYZ(i,.012*Math.sin(u*19)*v,2.26-v*(.235+.065*(2*half-1)**2),u*(S-.16)/2)
 }
 cloth.computeVertexNormals();cloth.translate(h-.09,0,0)
 const back=cloth.clone(),bp=back.attributes.position,bi=back.index;for(let i=0;i<bp.count;i++)bp.setX(i,bp.getX(i)+.015)
 for(let i=0;i<bi.count;i+=3){const t=bi.getX(i+1);bi.setX(i+1,bi.getX(i+2));bi.setX(i+2,t)}
 back.computeVertexNormals();put(cloth,CLOTH);put(back,tone(CLOTH,.96))
 // 足元の黒いおもり。会場座標で測った位置を局所へ戻す
 const c=Math.cos(a),s=Math.sin(a),own=(X,Z)=>[(X-cx)*c+(Z-cz)*s,-(X-cx)*s+(Z-cz)*c]
 for(const [X,Z,n]of [[535.12,-33.0,1],[534.55,-33.02,1],[534.72,-32.72,1],[536.94,-32.36,1],[535.47,-29.5,2],[534.9,-29.18,2]]){
  const [x,z]=own(X,Z);for(let i=0;i<n;i++)box(x,(miraiFore(X,Z)??0)+.075+i*.14,z,.34,.135,.24,tone(BLOCK,1+.12*i))
 }
 const g=new T.BufferGeometry(),m=P.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.rotateY(-a);g.translate(cx,0,cz)
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(m*2),2))
 g.setIndex(Array.from({length:m},(_,i)=>i));g.computeBoundingSphere()
 const o=new T.Mesh(g,light.material(0,null,[1,1,1],true));o.name=name;scene.add(o)
}
