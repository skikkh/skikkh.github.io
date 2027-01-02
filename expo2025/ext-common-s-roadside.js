// 74番の車道の両側と、レイガーデンの前の斜面の植え込み。短い芝だけだった所へ、膝から腰の丈の草と低木を密に茂らせる。
// 根拠: 公式VR 731（リングの上から）の高精細と、区域Hが歩行動画 vpPcCDuBP5g の1348〜1356秒から読んだ丈。形と色は会場の共通の手本のまま。
// 株の並びは描画近似で、種類は未確認。木は会場の一覧の7本（4か所）が写真の位置と高さに合うので、足しも外しもしない。
import * as T from './lib/three.module.min.js'
import {longTuft,longTuftFar} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
// X0,Z0,X1,Z1、草の丈の下と上、低木の丈の下と上、低木の割合
export const zones=[
 ['黒い棟の南',293.6,199.4,319,209.6,.42,.92,.55,.95,.16],
 ['車道の南の斜面',285.6,211.8,313.6,217.9,.60,1.10,.70,1.15,.34],
 ['小道の両脇',275,215.9,307.6,226.2,.60,1.10,.70,1.15,.34]]
// 踏切の近くの砕石。
export const gravel=[280.6,211,285.6,217.4]
// 一覧の木の幹。根元を空ける。
export const stems=[[294.98,200.05],[294.78,201.25],[298.89,201.62],[299.89,202.72],[305.3,203.68],[305.7,204.78],[311.01,204.95],[274.81,216.94],[276.2,208.53]]
export const zoneAt=(x,z)=>x>=gravel[0]&&x<=gravel[2]&&z>=gravel[1]&&z<=gravel[3]?null:zones.find(q=>x>=q[1]&&x<=q[3]&&z>=q[2]&&z<=q[4])
// soil(x,z) は植え床の升にある測量の丈(m)。植え床でなければ null。行は [x,高さ,z,広がり,丈,向き,明るさ,色味,低木か]。
export function roadsideRows(soil,ground,blocked,mobile){
  let s=90217;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],step=mobile?.52:.36
  for(let z=199;z<226.6;z+=step)for(let x=274.8;x<319.4;x+=step){
    const u=x+(r()-.5)*step*.8,v=z+(r()-.5)*step*.8,e=r(),k=r(),a=r()*6.283,b=r(),l=r(),t=r(),q=zoneAt(u,v)
    if(!q)continue
    const shrub=b<q[9],w=(shrub?.34+.14*e:.27+.13*e)*(mobile?1.25:1),foot=.24,top=soil(u,v)
    // すでに丈のある株が立つ升には重ねない。
    if(top===null||top>=.3||![[foot,0],[-foot,0],[0,foot],[0,-foot]].every(([i,j])=>soil(u+i,v+j)!==null&&zoneAt(u+i,v+j)))continue
    if(blocked?.(u,v)||stems.some(([c,d])=>Math.hypot(u-c,v-d)<.38))continue
    const h=shrub?q[7]+(q[8]-q[7])*k:q[5]+(q[6]-q[5])*(.35*k+.65*Math.sqrt(k)*(.5+.5*Math.sin(u*.9+v*1.3)))
    out.push([u,ground(u,v)-.02,v,w,h,a,.86+.24*l,.94+.14*t,+shrub])
  }
  return out
}
// 少し離れた低木の形。近景の葉の並びから2枚に1枚を残し、葉1枚を1面にして広げる。大きな三角の葉が目の前に出ないようにする。
export function shrubMid(){
  const g=shrubTuft(1),p=g.attributes.position,o=g.index.array,keep=[],grown=2
  for(let k=0,n=0;k<o.length;){
    // 枝は1本12個、葉は1枚6個の番号で並ぶ。枝の頂点は横の座標が0。
    if(g.attributes.uv.getY(o[k])===-1){k+=12;continue}
    if(n++%2){k+=6;continue}
    const b=o[k],L=o[k+1],e=o[k+2],R=o[k+5];keep.push(L,R,e)
    for(const i of [L,R,e])p.setXYZ(i,p.getX(b)+(p.getX(i)-p.getX(b))*grown,p.getY(b)+(p.getY(i)-p.getY(b))*grown,p.getZ(b)+(p.getZ(i)-p.getZ(b))*grown)
    k+=6
  }
  g.setIndex(keep);return g
}
export function roadsidePlants(scene,material,skyView,soil,ground,blocked,mobile){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?62:92,near=mobile?3.2:4.2,mid=mobile?9:17
  let sets,rows,last=null
  return p=>{
    const d=Math.hypot(Math.max(275-p.x,0,p.x-319),Math.max(199-p.z,0,p.z-226)),on=d<reach&&p.y<45
    if(!on){if(sets)for(const m of sets)m.visible=false;last=null;return}
    if(!sets){
      rows=roadsideRows(soil,ground,blocked,mobile)
      sets=[longTuft(true,true),longTuft(false,true),longTuftFar(),shrubTuft(mobile?0:1),mobile?shrubTuft(0):shrubMid()].map((shape,i)=>{
        const n=rows.filter(q=>q[8]===+(i>2)).length,m=new T.InstancedMesh(skyView(shape),material,Math.max(1,n))
        m.name='車道の両側・'+['草 近景','草 中景','草 遠景','低木 近景','低木'][i];m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false
        m.boundingSphere=new T.Sphere(new T.Vector3(297,(rows[0]?.[1]??0)+1,212.5),29);scene.add(m);return m
      })
    }
    if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.5)return
    last=[p.x,p.y,p.z];for(const m of sets)m.count=0
    for(const [x,y,z,w0,h,a,v,hue,shrub] of rows){
      const e=Math.hypot(x-p.x,y+1.6-p.y,z-p.z),f=a/6.283
      // 遠い株は、株ごとに決まった順で抜き、残りを広げて茂り方を保つ。
      const share=Math.min(1,(24/Math.max(24,e))**.75);if((a*7.13)%1>share)continue
      const w=w0*Math.min(1.45,share**-.5),m=sets[shrub?e<near*(.7+.2*f)?3:4:e<near*(.6+.2*f)?0:e<mid*(.85+.3*f)?1:2],c=w*Math.cos(a),s=w*Math.sin(a)
      m.setMatrixAt(m.count,m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))
    }
    for(const m of sets){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  }
}
