// NTT館の幕の足元の低木の列。膝から腰の高さの株が壁沿いに続く。外側は短い芝のまま変えない。
// 根拠: 公式VR 146（西）、147（南）、148（南東）、158（北東）の高精細。立て札の柱（約1m）と同じくらいの高さ。1株ずつの位置と種類は近似。
// 形と材質は会場共通の手本で、色は決めない。棟の角度と幕の面は ntt.dat の値（ntt.js の wing と同じ式）。
import * as T from './lib/three.module.min.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {shrubMid} from './ext-common-s-roadside.js'
// X、Z、向き、中心のずれ2つ
const wings=[[394.55,-164.68,-5,.04,.43],[418.8,-166.01,38.85,1.52,1.22]]
// 棟、面（0=正面 1=右 3=左）、始端、終端。幕が床まで下りている面だけ。
export const runs=[[0,0,-9,9],[0,3,-4.5,9],[1,0,-6.3,9],[1,1,-9,8.82]]
// 幕に沿った位置 w と、幕から外への距離 e を会場座標へ。
export const foot=(j,f,w,e)=>{
  const [x,z,degree,ox,oz]=wings[j],a=degree*Math.PI/180,c=Math.cos(a),s=Math.sin(a),l=[1,0,-1,0][f],r=[0,1,0,-1][f]
  const d=10.88+Math.abs(w)*.16+(j?(f===1?.058+.019*w:.014+.016*w):0)+e,u=w*l+r*d+ox,v=d*l-r*w+oz
  return [x+u*c-v*s,z+u*s+v*c]
}
// 測量で拾った西棟の株 [x, z, 丈]。ntt.js が棟を読むときに書き込む。
export const nttSurvey=[]
// 株の列 [x, y, z, 幅, 丈, 向き, 明るさ, 色味]
export function nttRows(soil,ground,blocked,mobile,survey=nttSurvey){
  let s=60719;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],step=mobile?.8:.55
  const planted=(x,z)=>{for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++)if(soil(x+.2*i,z+.2*k)!==null)return true;return false}
  for(const [j,f,from,to]of runs)for(const e of[.72,1.42])for(let w=from+.3;w<to-.2;w+=step){
    const p=w+(r()-.5)*.3,d=e+(r()-.5)*.34,k=r(),a=r()*6.2831853,b=r(),t=r(),g=r(),[x,z]=foot(j,f,p,d)
    if(!planted(x,z)||blocked?.(x,z))continue
    let top=0;for(const [X,Z,h]of survey)if(Math.hypot(X-x,Z-z)<.4)top=Math.max(top,h)
    out.push([x,ground(x,z)-.02,z,(.36+.13*k)*(mobile?1.25:1),top?Math.min(1.2,Math.max(.7,top)):(e<1?.86:.72)+.27*b,a,.86+.24*t,.95+.12*g])
  }
  return out
}
export function nttPlants(scene,material,skyView,soil,ground,blocked,mobile){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?40:125,near=mobile?0:3
  let sets,rows,known=0,last=null
  return p=>{
    if(Math.hypot(p.x-406,p.z+160)>reach+24||p.y>45){if(sets)for(const m of sets)m.visible=false;last=null;return}
    if(!sets||known!==nttSurvey.length){rows=nttRows(soil,ground,blocked,mobile);known=nttSurvey.length;last=null}
    if(!sets){
      sets=(mobile?[shrubTuft(0)]:[shrubTuft(1),shrubMid(),shrubTuft(0)]).map((shape,i)=>{
        const m=new T.InstancedMesh(skyView(shape),material,Math.max(1,rows.length));m.name='NTT館の足元の低木 '+['近景','中景','遠景'][mobile?2:i]
        m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.boundingSphere=new T.Sphere(new T.Vector3(408,1,-159),30);scene.add(m);return m
      })
    }
    if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.5)return
    last=[p.x,p.y,p.z];for(const m of sets)m.count=0
    for(const [x,y,z,w,h,a,v,hue]of rows){
      const e=Math.hypot(x-p.x,y+.8-p.y,z-p.z);if(e>reach)continue
      const m=sets[mobile?0:e<near?0:e<20?1:2],c=w*Math.cos(a),q=w*Math.sin(a)
      m.setMatrixAt(m.count,m4.set(c,0,-q,x,0,h,0,y,q,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))
    }
    for(const m of sets){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  }
}
