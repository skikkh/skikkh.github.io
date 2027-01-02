// 会場の外の東、倉庫街を回る道路の外側の帯の、丈のある草と低木（区域Jの J06 が色だけ敷いた「道路の外の草地」）。
// 根拠: 大阪市の2025年の空中写真 51357371。帯に沿った約0.9m升ごとに、緑の升、濃い茂みの升、裸地と砂利の升を読んだ。縁石ぎわの約1mの裸地、角の砂利、南の砂利の空き地は、写真のとおり空けてある。
// 1株ずつの位置、丈、向きは描画近似で、種類は未確認。立ち入れない所で、リングの上などから離れて見る。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {scrubFar} from './ext-west-scrub.js'
// ext-j-lots.js の outerLine の2〜20点目と同じ点（読み込みの輪を作らないよう、ここに写した。検査で一致を確かめる）。
export const edge=[[711,458.3],[716.7,457],[722.2,457.2],[728.9,460],[738.9,467.2],[750,476.1],[753.9,480],[770,493.1],[786.1,506.1],[791.7,510.6],[796.1,514.4],[799.2,520],[799.7,526.1],[797.8,534.4],[793.9,540.3],[789.4,546.7],[775,565.4],[750,595.7],[740.4,607.9]]
export const depth=5.5,lanes=6
// 縁石の側から外へ6列。数=続く升の数、x=裸地、g=草、s=濃い茂み（低木）。
export const cover=['243x',
 '23x2gx49gx10gx11gxgx16g4x2g34x2gxgx27g54x',
 'g13x27g4s12gx3s47gx3gs5g2x5g10x2g5x3gx31g2s9g28xg10xgx2g12x',
 'g12x6gs2x4gs2g2xsx4s2g3sx5s5g9s36gs3gxgx2g2xg4s11g13x38gsgs4g2x4g12xg5xg19x3g13x',
 '2g7xgx6g12s2xs2x8sx5s3g8sx2s11gx7g3s14g4s14gs8g7x2g2x5gx12gs20gsgs3g2s3x6g51x',
 '4g4x8gsgsx5s2g2s2gx3s10gs3gxg4s4x3s10g4x5g2xs16gs23g9x8gx6gs26gx4g4s3gx2g13xg39x']
const spread=t=>t.replace(/(\d*)([xgs])/g,(_,n,c)=>c.repeat(+n||1))
// 帯の四辺形は ext-j-lots.js の bank と同じ作り方（線の2〜20点目、外へ5.5m）。
export function strip(){
  const q=edge,out=q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]+(b[1]-a[1])/l*depth,p[1]-(b[0]-a[0])/l*depth]})
  return q.slice(1).map((p,i)=>[q[i],p,out[i+1],out[i]])
}
// 倉庫の北の壁と待機場の柵の間の草の帯（S44）。同じ空中写真で、壁から約2mの所から柵まで切れ目なく緑。丈は写真からは分からず、外の帯と同じ値。
export const wallLawn=[[655.9,408.6],[667,416.2],[707.5,449],[715.6,441.9],[732.8,454.6],[728.6,454.3],[722.8,451.2],[716.4,449.4],[713,450.9],[709.4,452.6],[706.4,454.6],[656.6,416.9]]
// 倉庫の北側を西の角まで続く草の帯（S46。空中写真の緑。倉庫の壁との間は幅約3mの舗装）。
export const westLawn=[[627.3,393.6],[629,392.4],[631.2,391.8],[636,392.1],[639.6,393.3],[643.2,395.6],[649.2,399.8],[655.5,404.9],[661.5,409.8],[667,414.6],[667,416.2],[655.9,408.6],[656.6,416.9],[654,414.7],[650.4,411.4],[647.4,408.4],[643.2,405.1],[640.8,402.4],[636,400],[631.8,397],[629.2,394.9]]
// 帯の始まりの、草の無い砂利。
export const gravel=[[711.2,458.1],[709.6,453],[713,450.9],[716.4,449.4],[722.8,451.6],[728.4,456.6],[728.9,460],[722.2,457.2],[716.7,457]]
export const within=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
// 緑の色を敷かない所。砂利の角と、草の表（cover）で裸地の升。続く升は1枚にまとめ、端を少し揺らす。
export function bareGround(){
  const out=[gravel],map=cover.map(spread);let col=0
  for(const [a,b,c,d] of strip()){
    const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.9))
    const at=(j,k)=>{const t=j/n,e=(k===0||k===lanes)?0:.16*Math.sin((col+j)*1.7+k*2.3),w=Math.min(1,Math.max(0,(k+e)/lanes));return [0,1].map(i=>(a[i]*(1-t)+b[i]*t)*(1-w)+(d[i]*(1-t)+c[i]*t)*w)}
    for(let k=0;k<lanes;k++)for(let j=0;j<n;j++){
      if(map[k][col+j]!=='x')continue
      let e=j;while(e<n&&map[k][col+e]==='x')e++
      const near=[],far=[];for(let i=j;i<=e;i++){near.push(at(i,k));far.push(at(i,k+1))}
      out.push([...near,...far.reverse()]);j=e
    }
    col+=n
  }
  return out
}
function wallRows(step){
  let s=40927;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],q=.62*(step>1?1.4:1)
  for(let z=408;z<456;z+=q)for(let x=655;x<734;x+=q){
    const u=x+(r()-.5)*q*.8,v=z+(r()-.5)*q*.8,e=r(),f=r(),g=r()
    if(within(wallLawn,u,v))out.push(u,-.02,v,(.44+.16*e)*(step>1?1.3:1),.50+.38*f,6.2831853*g,.72+.20*e,.90+.12*f,0)
  }
  // 西へ続く帯。上の株の並びを変えないよう、後から足す。
  for(let z=391;z<418;z+=q)for(let x=626;x<668;x+=q){
    const u=x+(r()-.5)*q*.8,v=z+(r()-.5)*q*.8,e=r(),f=r(),g=r()
    if(within(westLawn,u,v))out.push(u,-.02,v,(.44+.16*e)*(step>1?1.3:1),.50+.38*f,6.2831853*g,.72+.20*e,.90+.12*f,0)
  }
  return out
}
// 株の列 [x, y, z, 幅, 丈, 向き, 明るさ, 色味, 低木か]
export function outerRows(step=1){
  let s=70619
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),rows=[],map=cover.map(spread);let col=0
  for(const [a,b,c,d] of strip()){
    const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.9))
    for(let j=0;j<n;j++,col++)for(let k=0;k<lanes;k++){
      const u=rand(),v=rand(),e=rand(),f=rand(),g=rand(),kind=map[k][col]
      if(kind!=='g'&&kind!=='s')continue
      if(step>1&&(col+k)%step)continue
      const t=(j+.5+(u-.5)*.7)/n,w=(k+.5+(v-.5)*.6)/lanes,at=i=>(a[i]*(1-t)+b[i]*t)*(1-w)+(d[i]*(1-t)+c[i]*t)*w,bush=kind==='s'
      if(within(gravel,at(0),at(1)))continue
      rows.push(at(0),-.02,at(1),(bush?.50+.18*e:.44+.16*e)*(step>1?1.3:1),bush?.80+.55*f:.50+.38*f,6.2831853*g,(bush?.66:.72)+.20*e,.90+.12*f,bush?1:0)
    }
  }
  return [...rows,...wallRows(step)]
}
// 帯の中心からの距離で [粗い形に替える, 描かない]。リングの上の一番近い所から約520m。
export const outerReach=[150,650]
export function outerVerge(scene,material,skyView,mobile){
  let sets
  return p=>{
    // 帯は約215mの折れ線なので、2つの辺に分けて一番近い所までの距離を見る。
    const far=Math.min(Math.hypot(p.x-681,p.z-430),Math.hypot(p.x-755,p.z-487),Math.hypot(p.x-772,p.z-562)),on=far<outerReach[1]+55
    if(on&&!sets){
      const rows=outerRows(mobile?2:1),near=[longTuft(false),shrubTuft(0)],coarse=near.map((g,i)=>skyView(scrubFar(g,i))),shape=near.map(skyView),m4=new T.Matrix4(),tint=new T.Color();sets=[]
      for(const side of [0,1,2])for(const bush of [0,1]){
        const list=[];for(let k=0;k<rows.length;k+=9)if(rows[k+8]===bush&&(rows[k]<708?2:+(rows[k+2]>524))===side)list.push(k)
        if(!list.length)continue
        const m=new T.InstancedMesh(coarse[bush],material,list.length);m.name='倉庫街の外の草地・'+(bush?'低木':'草')
        list.forEach((k,i)=>{const w=rows[k+3],a=rows[k+5],c=w*Math.cos(a),d=w*Math.sin(a),v=rows[k+6],hue=rows[k+7]
          m4.set(c,0,-d,rows[k],0,rows[k+4],0,rows[k+1],d,0,c,rows[k+2],0,0,0,1);m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;scene.add(m)
        sets.push({m,near:shape[bush],coarse:coarse[bush]})
      }
    }
    if(sets)for(const {m,near,coarse} of sets){
      const d=Math.max(0,Math.hypot(p.x-m.boundingSphere.center.x,p.y-m.boundingSphere.center.y,p.z-m.boundingSphere.center.z)-m.boundingSphere.radius)
      m.visible=d<outerReach[1];const g=d<outerReach[0]?near:coarse;if(m.geometry!==g)m.geometry=g
    }
  }
}
