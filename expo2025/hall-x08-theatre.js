// X08 対話シアター。打放しの基礎壁の上に木造の小屋を載せた箱、12段の客席、舞台と大型LED。
// 平面は動線図、立面は会期前後の公開写真（中央通路の後部からの一枚）の消失点から起こした。
import * as T from './lib/three.module.min.js'
import {K,builder} from './hall-x08-kit.js'
import {world,REAR,STAGE,rows,rise,tier,edge,west,east,dais,door,S,C} from './hall-x08-plan.js'

const grey=[.43,.44,.435],dark=[.058,.043,.034],brown=[.155,.088,.052],beam=[.50,.33,.175],white=[.70,.69,.665]
const wine=[.245,.016,.030],black=[.012,.012,.013],birch=[.56,.385,.215],lamp=[2.15,1.86,1.42],trim=[.17,.108,.068]
const L=-19,Rr=-9.25,CEIL=8.03,FRONT=41.5

// 椅子は座面を跳ね上げた状態。u が舞台向き、背は薄い合板の曲線、表は臙脂の布。
function chair(){
 const b=builder((u,y,d)=>[u,y,d])
 const arch=(w,y0,y1,r)=>{
  const p=[[-w,y0],[w,y0]]
  // 上辺はほぼ平らで、角だけ大きく丸い。
  for(let i=0;i<=10;i++){const a=i/10*Math.PI,x=Math.cos(a);p.push([Math.sign(x)*Math.abs(x)**.62*w*(1-.05*Math.sin(a)),y1-r+Math.sin(a)**.80*r])}
  return p
 }
 const lean=y=>-.265-(y-.42)*.17
 const back=arch(.245,.17,.93,.17),pad=arch(.213,.40,.865,.14)
 b.face(K.veneer,birch,back.map(([d,y])=>[lean(y),y,d]))
 b.face(K.veneer,birch,back.map(([d,y])=>[lean(y)+.03,y,d]))
 for(let i=0;i<back.length;i++){
  const [d,y]=back[i],[e,h]=back[(i+1)%back.length]
  b.face(K.veneer,[.66,.47,.28],[[lean(y),y,d],[lean(h),h,e],[lean(h)+.03,h,e],[lean(y)+.03,y,d]])
 }
 b.face(K.velvet,[.33,.012,.032],pad.map(([d,y])=>[lean(y)+.065,y,d]))
 for(let i=0;i<pad.length;i++){
  const [d,y]=pad[i],[e,h]=pad[(i+1)%pad.length]
  b.face(K.velvet,[.27,.010,.027],[[lean(y)+.03,y,d*1.02],[lean(h)+.03,h,e*1.02],[lean(h)+.065,h,e],[lean(y)+.065,y,d]])
 }
 // 跳ね上がった座
 const seat=arch(.222,.32,.69,.05).map(([d,y])=>[y,d])
 const at=(y,o)=>-.185+(y-.40)*.10+o
 b.face(K.velvet,[.33,.012,.032],seat.map(([y,d])=>[at(y,.085),y,d]))
 b.face(K.velvet,[.25,.009,.025],seat.map(([y,d])=>[at(y,0),y,d]))
 for(let i=0;i<seat.length;i++){
  const [y,d]=seat[i],[h,e]=seat[(i+1)%seat.length]
  b.face(K.velvet,[.29,.011,.028],[[at(y,0),y,d],[at(h,0),h,e],[at(h,.085),h,e],[at(y,.085),y,d]])
 }
 for(const s of [-.261,.261]){
  b.box(K.black,black,-.23,-.18,0,.60,s-.014,s+.014)
  b.box(K.black,black,-.27,.05,0,.022,s-.022,s+.022)
  b.box(K.black,black,-.2,.02,.40,.45,s-.012,s+.012)
  b.beam(K.veneer,[.60,.41,.225],[-.31,.635,s],[.08,.615,s],.052,.024)
 }
 return b.geometry()
}

export function theatre(mesh,plates){
 const b=builder(world),{face,box,beam:rod,tube,wall}=b
 const [G0,G1]=[STAGE,REAR]
 // 客席の段床。中央と両脇の通路だけ半段の踏段を足す。
 face(K.stage,dark,[[15.95,G1,-13],[edge(0),G1,-13],[edge(0),G1,Rr],[15.95,G1,Rr]])
 face(K.stage,dark,[[17.95,G1,L],[edge(0),G1,L],[edge(0),G1,-13],[17.95,G1,-13]])
 for(let i=1;i<=12;i++){
  const u=edge(i-1),v=i<12?edge(i):FRONT,y=tier(i)
  face(K.stage,dark,[[u,y,L],[v,y,L],[v,y,Rr],[u,y,Rr]])
  face(K.stage,dark.map(x=>x*.82),[[u,y,L],[u,y,Rr],[u,y+rise,Rr],[u,y+rise,L]])
  for(const [p,q] of [[L,west[0]-.03],[west[1]+.03,east[0]-.03],[east[1]+.03,Rr]]){
   box(K.stage,dark,u,u+.44,y,y+rise/2,p,q,0,'yu')
   // 段鼻の見切り。中央通路は写真で細い赤い線に見える。
   const mid=p>-15&&p<-14
   for(const [x,h] of [[u,y+rise],[u+.44,y+rise/2]])
    box(mid?K.lamp:K.steel,mid?[.17,.030,.018]:[.09,.075,.062],x-.022,x+.002,h+.001,h+.004,p+.05,q-.05)
  }
  // 列の端の足元灯。公式資料の座席写真で段の側面が白く光る。
  if(i<12)for(const d of [west[0]+.02,east[1]-.02])
   box(K.lamp,[1.5,1.35,1.08],u+.012,u+.026,y+.07,y+.16,d-.10,d+.10)
 }
 // 打放しの腰壁と土台
 const cut=[[door[0],door[1],G0,2.64]]
 wall(K.concrete,grey,1,L,17.95,FRONT,G0,G1)
 wall(K.concrete,grey,1,Rr,15.95,FRONT,G0,G1,cut)
 wall(K.concrete,grey,0,FRONT,L,Rr,G0,G1)
 for(const [d,e] of [[L,L+.065],[Rr-.065,Rr]])box(K.timber,beam,15.98,FRONT,G1,G1+.15,d,e,.31)
 // 扉の厚みと、庭へ開けた両開きの片側
 for(const u of door)face(K.concrete,grey.map(x=>x*.8),[[u,G0,-9.27],[u,G0,-9.04],[u,2.64,-9.04],[u,2.64,-9.27]])
 face(K.concrete,grey.map(x=>x*.7),[[door[0],2.64,-9.27],[door[1],2.64,-9.27],[door[1],2.64,-9.04],[door[0],2.64,-9.04]])
 box(K.steel,[.30,.31,.33],door[1]-.035,door[1]+.01,G0+.02,2.61,-9.02,-8.18,-1)
 box(K.steel,[.30,.31,.33],door[0]-.01,door[0]+.035,G0+.02,2.61,-9.02,-8.18,-1)
 for(const u of [door[0]+.05,door[1]-.05])tube(K.steel,[.55,.56,.57],[u,1.2,-8.27],[u,1.75,-8.27],.013,6)
 box(K.black,black,door[0]+.62,door[0]+.80,2.72,2.86,-9.36,-9.25)
 // 庭の砂利面へ下る短い斜路（外の地面高0mとの取り合い。勾配は推定）
 {
  const a=door[0]-.5,z=door[1]+.5,n=8
  for(let i=0;i<n;i++){
   const d=-9.06+i*3.5/n,e=-9.06+(i+1)*3.5/n,h=x=>Math.max(.022,STAGE*(1-(x+9)/3.4))
   face(K.gravel,[.56,.53,.47],[[a,h(d),d],[z,h(d),d],[z,h(e),e],[a,h(e),e]],-1)
   for(const u of [a,z])face(K.gravel,[.33,.31,.27],[[u,0,d],[u,h(d),d],[u,h(e),e],[u,0,e]],-1)
  }
 }
 // 上部。上映中は両側とも窓の内側へ臙脂の幕を引く。
 for(const [d,s] of [[L+.13,1],[Rr-.13,-1]]){
  const n=230,a=18.12,z=41.02
  let last
  for(let i=0;i<=n;i++){
   const u=a+(z-a)*i/n
   const o=.052*Math.sin(i*1.57+.55*Math.sin(i*.31))+.022*Math.sin(i*.73+1.1)
   const p=[u,d+s*o]
   if(last)face(K.curtain,wine,[[last[0],G1+.03,last[1]],[p[0],G1+.03,p[1]],[p[0],8.14,p[1]],[last[0],8.14,last[1]]])
   last=p
  }
  // 幕の外の真壁。柱と白い塗り壁は後部の幕の切れ目で見える。
  const v=d-s*.12
  wall(K.plaster,white,1,v,15.98,FRONT,G1+.15,8.3)
  for(let u=16.2;u<FRONT;u+=1.82)box(K.timber,trim,u-.055,u+.055,G1+.15,8.2,Math.min(v,v+s*.045),Math.max(v,v+s*.045),1.2)
  box(K.boards,brown,15.98,18.1,G1+.15,5.5,Math.min(v,v+s*.03),Math.max(v,v+s*.03),1.6)
 }
 // 天井は中央の平板と、両端の間接光の隙間
 face(K.plaster,white,[[15.98,CEIL,L+.62],[FRONT,CEIL,L+.62],[FRONT,CEIL,Rr-.62],[15.98,CEIL,Rr-.62]])
 for(const [a,z] of [[L,L+.62],[Rr-.62,Rr]]){
  face(K.plaster,white,[[15.98,8.3,a],[FRONT,8.3,a],[FRONT,8.3,z],[15.98,8.3,z]])
  const d=a===L?z:a
  face(K.plaster,white,[[15.98,CEIL,d],[FRONT,CEIL,d],[FRONT,8.3,d],[15.98,8.3,d]])
  const o=a===L?z-.09:a+.05
  box(K.cove,[2.6,1.92,1.12],18.2,FRONT-.3,8.235,8.265,o,o+.04)
 }
 // 正面。打放しの上に板の腰、白壁と細い見付け。
 box(K.boards,brown,FRONT-.05,FRONT,G1,5.52,L,Rr,1.4)
 box(K.timber,trim,FRONT-.075,FRONT,5.50,5.57,L,Rr,2.4)
 wall(K.plaster,white,0,FRONT-.02,L,Rr,5.5,8.3)
 box(K.timber,trim,FRONT-.07,FRONT-.02,7.18,7.25,L,Rr,2.4)
 for(const d of [-18.94,-17.02,-15,-13,-11,-9.31])box(K.timber,trim,FRONT-.075,FRONT-.02,5.52,CEIL,d-.05,d+.05,1.2)
 // LEDは写真で幅約8.5m。公式記載は330インチ。箱の縁と裏の影を残す。
 const [p,q,y0,y1]=[-18.22,-9.77,2.29,7.07]
 box(K.black,black,FRONT-.42,FRONT-.03,y0,y1,p,q)
 plates.add(2,[[FRONT-.425,y0+.015,p+.015],[FRONT-.425,y0+.015,q-.015],[FRONT-.425,y1-.015,q-.015],[FRONT-.425,y1-.015,p+.015]],[0,490,1280,720])
 // 両脇の細長いラインアレイと、床置きの箱
 for(const d of [-18.66,-9.6]){
  box(K.black,black,FRONT-.17,FRONT-.05,2.35,4.72,d-.05,d+.05)
  const c=d<-14?-18.5:-9.86
  box(K.black,[.017,.017,.018],40.62,41.18,G0+.06,G0+.70,c-.29,c+.29)
  for(const x of [-.22,.22])box(K.black,black,40.68,41.12,G0,G0+.06,c+x-.03,c+x+.03)
 }
 // 演壇と演台
 box(K.stage,dark,dais[0],dais[1],G0,G0+.17,dais[2],dais[3],0,'y')
 {
  const y=G0+.17,a=36.92,z=37.36,l=-14.39,r=-13.63,ply=[.62,.455,.27]
  box(K.veneer,ply,z-.025,z,y,y+1.02,l,r)
  for(const d of [l,r-.025])box(K.veneer,ply,a,z,y,y+1.02,d,d+.025)
  box(K.veneer,ply,a+.02,z,y+.60,y+.625,l,r)
  box(K.veneer,ply,a+.01,z,y+.02,y+.045,l,r)
  rod(K.veneer,ply,[a-.03,y+1.0,(l+r)/2],[z+.02,y+1.07,(l+r)/2],r-l+.03,.025)
  // 返しのモニターと追従カメラ
  rod(K.black,black,[37.2,y+1.08,-14.02],[37.29,y+1.36,-14.02],.53,.03)
  box(K.black,black,37.2,37.34,y+1.38,y+1.45,-14.09,-13.95)
  tube(K.black,[.02,.02,.022],[37.27,y+1.45,-14.02],[37.27,y+1.56,-14.02],.058,10)
  // 立ちマイク
  tube(K.black,black,[36.72,y,-14.0],[36.72,y+1.12,-14.0],.010,6)
  tube(K.black,black,[36.72,y,-14.0],[36.72,y+.02,-14.0],.115,12)
  rod(K.black,black,[36.72,y+1.12,-14.0],[36.80,y+1.30,-14.0],.03,.03)
 }
 // 線状灯三本と、写真の並びに合わせた筒形の投光器
 for(const u of [22.5,26.6,30.7]){
  box(K.steel,[.62,.61,.58],u-.03,u+.03,7.86,7.90,-17.15,-10.85)
  box(K.cove,[2.5,2.02,1.35],u-.022,u+.022,7.845,7.862,-17.1,-10.9)
  for(const d of [-16.6,-14,-11.4])tube(K.steel,[.5,.5,.48],[u,7.9,d],[u,CEIL,d],.006,5)
  tube(K.plaster,[.72,.71,.69],[u+.28,CEIL-.10,-14],[u+.28,CEIL,-14],.075,12)
 }
 for(const [u,d,l,r] of [[25.1,-15.5,.62,.085],[25.1,-12.15,.62,.085],[29,-15.5,.60,.08],[29,-12.2,.60,.08],[32.8,-15.5,.50,.075],[32.8,-12.2,.50,.075],
  [34.8,-15.4,.34,.085],[34.8,-14,.34,.085],[34.8,-12.4,.34,.085],[38.4,-15.45,.32,.09],[38.4,-12.45,.32,.09]]){
  const v=new T.Vector3(36.95-u,.6-7.62,-14-d).normalize().multiplyScalar(l/2),y=7.52
  tube(K.black,black,[u-v.x,y-v.y,d-v.z],[u+v.x,y+v.y,d+v.z],r*.86,10,r)
  tube(K.lamp,[.62,.55,.42],[u+v.x*1.005,y+v.y*1.005,d+v.z*1.005],[u+v.x*1.01,y+v.y*1.01,d+v.z*1.01],r*.72,10)
  tube(K.black,black,[u,y+.12,d],[u,CEIL,d],.012,5)
  box(K.black,black,u-.05,u+.05,CEIL-.045,CEIL,d-.05,d+.05)
  rod(K.black,black,[u,y+.13,d-r-.02],[u,y+.13,d+r+.02],.028,.012)
 }
 // 後部。操作室の壁と小窓、来場者の入口まわり。
 wall(K.plaster,white,0,17.95,L,-13,G1,8.3,[[-17.05,-14.95,5.65,6.85]])
 wall(K.plaster,white,1,-13,15.95,17.95,G1,8.3)
 wall(K.plaster,white,0,15.97,-13,Rr,G1,8.3,[[-12.92,-11.18,G1,6.92]])
 box(K.timber,trim,17.93,17.99,5.58,5.65,-17.1,-14.9,2.2);box(K.timber,trim,17.93,17.99,6.85,6.92,-17.1,-14.9,2.2)
 for(const d of [-17.08,-14.98])box(K.timber,trim,17.93,17.99,5.6,6.9,d-.04,d+.04,1.1)
 face(K.black,[.010,.011,.013],[[17.9,5.65,-17.05],[17.9,5.65,-14.95],[17.9,6.85,-14.95],[17.9,6.85,-17.05]])
 box(K.black,black,17.72,17.9,5.62,5.7,-17.05,-14.95)
 mesh(b.geometry(),'X08 対話シアター','theatre')
 // 150席。南（後部）から北（舞台）を向く。
 const seats=[]
 rows.forEach((u,i)=>{
  for(const [n,[a,z]] of [[0,west],[1,east]]){
   if(n&&!i)continue
   for(let j=0;j<6;j++)seats.push([u,tier(i),a+(z-a)*(j+.5)/6])
  }
 })
 const inst=mesh(chair(),'X08 対話シアターの客席','theatre',seats.length)
 const basis=new T.Matrix4()
 seats.forEach(([u,y,d],i)=>{
  const [x,h,z]=world(u,y,d)
  basis.set(C,0,S,x,0,1,0,h,-S,0,C,z,0,0,0,1);inst.setMatrixAt(i,basis)
 })
 inst.computeBoundingSphere()
 return seats.length
}

// 一公演を短く縮めた進行。題字と着席 → 暗転 → 対話 → 余韻の映像 → 客電。
export const LENGTH=110
const ease=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
export function cue(t){
 t%=LENGTH
 const out=ease(12,17,t)*(1-ease(99,105,t))
 const talk=ease(18,20,t)*(1-ease(66,68.5,t)),film=ease(70,73,t)*(1-ease(94,97,t))
 const title=1-ease(13,16,t)+ease(100,104,t)
 return {house:1-.965*out,screen:Math.max(title,talk,film),spot:ease(17,20,t)*(1-ease(67,70,t)),reel:[title,talk,film]}
}
