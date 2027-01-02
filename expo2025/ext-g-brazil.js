// ブラジル館の別棟（52-0・52-1、館の番号64）。写真の壁を、横張りの板、換気口、屋外の送風管へ（館名と中庭の光る棒は brazil-bay.js と brazil-interior.js にある物をそのまま使う）。
// 根拠: 協会の360度実写 11・12・26（昼、向きの違う3地点）と、元の面に写っていた夕方の壁（模様の種類と並び）。
import * as T from './lib/three.module.min.js'
import {applySkin} from './ext-g-skins.js'
const tan=[.625,.53,.44],pale=[.76,.735,.70],warm=[.63,.465,.29],iron=[.55,.57,.59]
// 画像の四角 → 壁の左上、右下、外向き（会場座標）
const walls={
 east:{r:[639,336,975,440],a:[117.33,7.93,86.36],b:[125.59,-.07,60.1],n:[.955,.3]},
}
const vents={east:[[688,49,721,67],[764,49,796,67]]}
const hatches={east:[[4,49,62,79],[224,49,284,79],[300,49,360,79],[523,49,583,79],[596,49,655,79],[823,49,882,79]]}
export function brazilNear(meshes,light){
 applySkin(meshes,'3-52-0',{scale:.0819,scaleY:.0767,venues:[64],areas:[
  [[639,336,975,440],'siding',[tan,.37,.22]],[[297,188,514,287],'siding',[tan,.37,.22]],
  ['q.x>639.&&q.x<931.&&q.y>775.&&q.y<831.','siding',[pale,.37,.12]],[[639,775,931,913],'boards',[warm,.9,.18],.12],
  ['q.x>85.&&q.x<296.&&q.y>188.&&q.y<224.5','siding',[pale,.37,.12]],[[85,188,296,287],'boards',[warm,.9,.18],.12],
  [[71,89,407,183],'panelsAcross',[[.31,.24,.171],2.6,7.3],.10],[[313,288,399,635],'seamAcross',[tan,.37]],[[0,288,94,636],'seamAcross',[[.269,.283,.312],.45],.12],[[95,288,312,635],'rib',[[.631,.691,.72],.25],.12],
  [[446,815,525,1024],'seam',[[.36,.37,.385],.45],.12],[[29,2,247,22],'boards',[[.62,.60,.57],.75,.12]],[[304,3,522,22],'boards',[[.62,.60,.57],.75,.12]],[[731,292,949,334],'boards',[[.62,.60,.57],.75,.12]]]})
 const P=[],C=[],J=[]
 const place=w=>{const W=walls[w],ex=new T.Vector3(W.b[0]-W.a[0],0,W.b[2]-W.a[2]),L=ex.length();ex.normalize();const n=new T.Vector3(W.n[0],0,W.n[1]).normalize(),H=W.a[1]-W.b[1],asp=(W.r[3]-W.r[1])/(W.r[2]-W.r[0])
  return {n,ex,at:(x,y,d=0)=>new T.Vector3(W.a[0],W.a[1],W.a[2]).addScaledVector(ex,x/900*L).add(new T.Vector3(0,-y/(900*asp)*H,0)).addScaledVector(n,d)}}
 const box=(q,x0,y0,x1,y1,d0,d1,c)=>{ // 壁の画像の四角と、壁からの出
  const v=[];for(const d of[d0,d1])for(const [x,y] of[[x0,y1],[x1,y1],[x1,y0],[x0,y0]])v.push(q.at(x,y,d))
  for(const F of[[4,5,6,7],[1,0,3,2],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){const k=P.length/3;for(const i of F){P.push(v[i].x,v[i].y,v[i].z);C.push(...c)}J.push(k,k+1,k+2,k,k+2,k+3)}
 }
 const dark=[.075,.07,.065],trim=[.42,.33,.23]
 for(const w in walls){
  const q=place(w)
  for(const [a,b,c,d] of vents[w]||[]){box(q,a-2,b-2,c+2,d+2,0,.02,trim);box(q,a,b,c,d,.02,.025,dark);for(let i=0;i<7;i++)box(q,a,b+(d-b)*(i+.25)/7,c,b+(d-b)*(i+.7)/7,.025,.045,[.36,.30,.23])}
  for(const [a,b,c,d] of hatches[w]||[])for(const r of[[a,b,c,b+2.2],[a,d-2.2,c,d],[a,b,a+2.2,d],[c-2.2,b,c,d]])box(q,...r,0,.022,trim)
 }
 // 裏手の送風管。壁から出て曲がり、台の上の太い管へ入る4本と、右の機械。
 const q=place('east'),shine=[.50,.52,.545]
 for(const [x,w] of[[80,35],[160,34],[389,24],[468,24]]){
  box(q,x-3,46,x+w+4,68,0,.03,iron);box(q,x,54,x+w,176,.05,.62,shine);box(q,x-(w>30?64:0),168,x+w,192,.05,.62,shine)
  for(const y of[86,118,150])box(q,x-1,y,x+w+1,y+1.6,.02,.66,iron)
 }
 box(q,0,190,640,218,.05,.95,shine);for(let x=40;x<640;x+=62)box(q,x,188.5,x+2.4,219.5,.02,.99,iron)
 for(let x=70;x<530;x+=94){box(q,x,218,x+4,278,.10,.16,[.10,.10,.105]);box(q,x,218,x+4,278,.84,.90,[.10,.10,.105])}
 box(q,296,244,520,278,.12,1.15,[.44,.455,.47])
 box(q,645,165,800,272,.10,2.0,[.56,.575,.59]);for(const x of[722,780])box(q,x,164,x+1.4,272,.09,2.04,iron);box(q,668,178,698,210,2.0,2.05,iron);box(q,768,180,786,210,2.0,2.05,iron)
 box(q,530,128,866,146,.75,1.35,shine);box(q,525,128,543,176,.75,1.35,shine);for(const x of[690,728,758])box(q,x,146,x+7,166,.85,1.1,shine);for(let x=575;x<866;x+=48)box(q,x,126.5,x+2.4,147.5,.72,1.39,iron)
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(J);G.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const body=new T.Mesh(G,mat);body.name='ブラジル館の換気口と送風管';body.userData.group=52;meshes.push(body)
}
