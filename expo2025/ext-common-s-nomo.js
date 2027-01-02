// ノモの国の西の面の足元の植え込み。銀の管の根元に沿って、膝より低い低木と細い葉の草、焦げ茶の土が続く。
// 根拠: 公式VR 151-1・151-2・152-3 の高精細。帯の手前の端は、管の根元より約1.2〜1.4m外（同じ写真の中の角度の比。撮影位置の値には頼らない）。
// 根元の線は nomo-shell.js の弧の値と同じ式。1株ずつの位置と種類は近似。形と材質は会場共通の手本、土の色は会場共通の植え床の土（S02）の値で、新しい色は決めていない。
// 北の面: 公式VR 152-3 と、同じ地点を真上へ直した図。手前の縁は管と平行で約1.6〜3.4m外。奥が約1mの茂み、手前が低い株と細い葉。
// 入口は北の弧と西の弧の切れ目で、そこには置かない。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {shrubMid} from './ext-common-s-roadside.js'
import {bedFront} from './ext-i-nomo-turf.js'
const edges=[-9.3,-4.57,-2.1,3.5,8.45,12.83,17.78,23.38,28.33]
// 管は2列で一対。外の列の端は、弧の半径に1目分の幅を足した所。
const radii=[7.96,9.19,10.53,9.19,7.96,9.19,10.53,9.19].map((r,i)=>r+(edges[i+1]-edges[i])/(i===1?2:4))
// 西の面に沿った u と、根元から外への距離 e を会場座標へ。弧の継ぎ目では、張り出した側の管を必ず外から回る。
const outer=u=>{let d=0;for(let i=0;i<8;i++)if(u>(i?edges[i]-.45:-99)&&u<(i<7?edges[i+1]+.45:99))d=Math.max(d,radii[i]);return d}
export const reachOf=u=>{let d=0;for(let k=-2;k<3;k++)d+=outer(u+k*.11)/5;return d}
export const place=(u,e)=>{const d=reachOf(u)+e;let x=490.16-d,z=u;for(let i=0;i<4;i++){z=u+.02618*(x-490);x=490.16-d-.02618*z}return [x,z]}
const random=s=>()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
// 低木と草の株 [x, y, z, 幅, 丈, 向き, 明るさ, 色味]
export function nomoRows(ground,mobile){
  const r=random(39113),shrubs=[],grass=[]
  const put=(out,u,e,w,h)=>{const [x,z]=place(u,e);if(e>.25&&x<bedFront(z)){r();r();r();return}out.push([x,ground(x,z)-.01,z,w*(mobile?1.3:1),h,r()*6.2831853,.86+.24*r(),.95+.12*r()])}
  const a=mobile?.72:.46,b=mobile?.5:.27
  for(const e of[-.28,.18,.62])for(let u=-9;u<28.1;u+=a)if(e<.5||r()<.55)put(shrubs,u+(r()-.5)*.3,e+(r()-.5)*.28,.27+.09*r(),.33+.2*r())
  for(const e of mobile?[.55,1.02]:[.42,.76,1.08])for(let u=-9.1;u<28.2;u+=b)if(r()<.94)put(grass,u+(r()-.5)*.2,e+(r()-.5)*.2,.21+.09*r(),.25+.17*r())
  return {shrubs,grass}
}
// 北の面。u は弧の並びに沿った値（0=東の端、12.1=入口の脇）、d は弧の中心の線からの距離。
const northEdges=[-.31,1.87,4.35,7.15,9.95,12.12],northRadii=[10.02,11.17,12.3,12.3,12.3].map((r,i)=>r+(northEdges[i+1]-northEdges[i])/2)
export const northPipe=u=>{let d=0;for(let i=0;i<5;i++)if(u>(i?northEdges[i]-.3:-99)&&u<(i<4?northEdges[i+1]+.3:99))d=Math.max(d,northRadii[i]);return d}
export const northRim=u=>Math.min(16.1,14.5+.13*u)
export const northPlace=(u,d)=>[495-.799*u+.602*(10.61-d),-20+.602*u+.799*(10.61-d)]
export function northRows(ground,mobile){
  const r=random(70249),shrubs=[],grass=[],step=mobile?.72:.42
  const put=(out,u,d,w,h)=>{if(u<.05||u>12.1)return;d=Math.min(northRim(u)-.1,Math.max(northPipe(u)-.2,d));const [x,z]=northPlace(u,d);out.push([x,ground(x,z)-.01,z,w*(mobile?1.3:1),h,r()*6.2831853,.86+.24*r(),.95+.12*r()])}
  for(let u=.25;u<12.1;u+=step){
    const back=northPipe(u),rim=northRim(u),n=Math.max(2,Math.round((rim-back)/(mobile?.62:.4)))
    for(let k=0;k<n;k++){const t=(k+.5)/n,high=t<.62
      put(shrubs,u+(r()-.5)*.36,back+(rim-back)*t+(r()-.5)*.26,(high?.4:.29)+.12*r(),high?.82+.42*r()-.2*t:.36+.22*r())}
  }
  for(const e of mobile?[.2,.62]:[.12,.42,.74,1.05])for(let u=.1;u<12.1;u+=mobile?.5:.27)if(r()<.86)put(grass,u+(r()-.5)*.24,northRim(u)-e+(r()-.5)*.2,.23+.1*r(),.38+.24*r())
  return {shrubs,grass}
}
export function nomoSoil(scene,light,ground){
  const P=[],C=[],J=[]
  const strip=(from,to,point)=>{let k=0;for(let u=from;u<to;u+=.3,k++)for(let j=0;j<3;j++){
    const [x,z]=point(u,j);P.push(x,ground(x,z)+(j===1?.022:.008),z);{const t=.93+.14*(.5+.5*Math.sin(u*7.3+j*2.1)*Math.sin(u*3.1));C.push(.415*t,.385*t,.360*t)}if(k&&j){const n=P.length/3-1;J.push(n-4,n-3,n,n,n-1,n-4)}
  }}
  strip(-9.2,28.3,(u,j)=>{const p=place(u,[-.62,.3,1.22+.05*Math.sin(u*2.1)+.03*Math.sin(u*5.3)][j]);if(j>1)p[0]=Math.max(p[0],Math.min(bedFront(p[1])-.08,place(u,.36)[0]));return p})
  strip(.05,12.2,(u,j)=>{const a=northPipe(u)-.55,b=northRim(u)+.05*Math.sin(u*2.1);return northPlace(u,[a,(a+b)/2,b][j])})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J);g.computeVertexNormals()
  const m=light.material(5,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-14
  const mesh=new T.Mesh(g,m);mesh.name='ノモの国の足元の土';scene.add(mesh);return mesh
}
// 面ごとの株、見る範囲の中心と半径
export const zones=[[nomoRows,481,9.5,21,'西'],[northRows,488,-20,10,'北']]
export function nomoPlants(scene,light,material,skyView,ground,mobile){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?40:80
  nomoSoil(scene,light,ground)
  const beds=zones.map(([make,X,Z,R,side])=>{
    let sets=null,rows,last=null
    return p=>{
      if(Math.hypot(p.x-X,p.z-Z)>reach+R||p.y>40){if(sets)for(const m of sets.flat())m.visible=false;last=null;return}
      if(!sets){
        const q=make(ground,mobile);rows=[q.shrubs,q.grass]
        sets=[mobile?[shrubTuft(0)]:[shrubTuft(1),shrubMid(),shrubTuft(0)],mobile?[longTuft(false,true)]:[longTuft(true,true),longTuft(false,true)]].map((shapes,k)=>shapes.map((shape,i)=>{
          const m=new T.InstancedMesh(skyView(shape),material,rows[k].length);m.name='ノモの国の足元の'+(k?'草 ':'低木 ')+(mobile?'携帯':['近景','中景','遠景'][i])+' '+side
          m.setColorAt(0,tint.setRGB(1,1,1));m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.boundingSphere=new T.Sphere(new T.Vector3(X,.5,Z),R);scene.add(m);return m
        }))
      }
      if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.45)return
      last=[p.x,p.y,p.z];for(const m of sets.flat())m.count=0
      rows.forEach((list,k)=>{for(const [x,y,z,w,h,a,v,hue]of list){
        const e=Math.hypot(x-p.x,y+.3-p.y,z-p.z);if(e>reach)continue
        const m=sets[k][mobile?0:k?e<2.7?0:1:e<2.2?0:e<11?1:2],c=w*Math.cos(a),s=w*Math.sin(a)
        m.setMatrixAt(m.count,m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))
      }})
      for(const m of sets.flat()){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
    }
  })
  return p=>{for(const bed of beds)bed(p)}
}
