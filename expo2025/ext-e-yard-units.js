// コモンズ-A館（19-5）の北の空調機4台と設備、東の空き地の控えの箱4棟。3Dには無かった。
// 平面は大阪市の2025年の空中写真、高さと形は協会の360度実写5地点（リングの上、RU-in19・20・23、RU-out18・19）で、
// 館の軒（高さ7.47m）を物差しにして読んだ。止まっている車、日よけの仮設テント、路面の字は置かない。
import * as T from './lib/three.module.min.js'
import {metalMaterial,finish} from './ext-w-metal.js'
// 館の北の壁に沿う座標。u は会場の X、w は壁から北への距離。
const SLOPE=.0893,N=Math.hypot(1,SLOPE),wall=u=>-147.73+(u-171.5)*SLOPE
const at=(u,y,w)=>[u+w*SLOPE/N,y,wall(u)-w/N]
const WHITE=[.72,.735,.74],SEAM=[.43,.445,.455],DUCT=[.50,.53,.55],RIDGE=[.63,.655,.67],DARK=[.045,.048,.052],LEG=[.30,.31,.32],PILLAR=[.135,.133,.138],FRAME=[.27,.275,.29],PANEL=[.36,.37,.39],BEIGE=[.50,.49,.465],EDGE=[.39,.385,.37]
// 白い空調機。[西, 東, 南, 北]。太い風道は壁から出て下へ曲がり、機械の東の脇へ付く。細い風道は機械の南の面へ入る。
const units=[
 {box:[160.3,165.2,2.4,5.5],big:[165.35,167.0,5.2],small:[163.6,164.4],lip:159.6},
 {box:[169.2,173.9,2.2,5.4],big:[174.1,175.9,5.2],small:[172.5,173.45],lip:168.6},
 {box:[128.9,134.4,2.3,5.4],big:[127.4,128.8,5.2],small:[130.4,131.5],lip:134.9}
]
// 控えの箱。[西, 東, 北, 南]。その南の2棟は、販売車の区画の部品（「月化粧とうなぎパイ 遠景」）に既にあるので足さない。
const sheds=[[181.5,183.6,-143.9,-139.3],[184.8,186.9,-143.6,-139.0],[188.3,190.4,-143.3,-138.6],[191.7,193.9,-143.0,-138.3]]
// 北の壁の扉。[左, 右, 高さ, 枚数]。館の正面の西端からの横の距離。
const doors=[[48.1,49.5,3.05,1],[51.6,52.8,2.5,1],[73.1,74.4,2.55,1]]
export function yardUnits(ring,light){
 const name='コモンズ-A館 北の空調機と控えの箱'
 if(ring.some(m=>m.name===name))return
 const P=[],C=[],U=[],J=[]
 // 面の表は、立体の中心 heart から見て外側へ向ける（裏表の両方を描く材質にすると、塗りの式の種類が1つ増える）。
 let heart
 const quad=(a,b,c,d,rgb)=>{
  const i=P.length/3,e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
  const out=n.reduce((t,v,k)=>t+v*((a[k]+b[k]+c[k]+d[k])/4-heart[k]),0)>=0
  for(const q of out?[a,b,c,d]:[a,d,c,b]){P.push(...q);C.push(...rgb);U.push(0,finish.paint)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 // 直方体。底は見えないので張らない。
 const box=(l,r,s,n,b,t,rgb,top=rgb,f=at)=>{
  const c=f;heart=c((l+r)/2,(b+t)/2,(s+n)/2)
  quad(c(l,b,s),c(r,b,s),c(r,t,s),c(l,t,s),rgb);quad(c(r,b,n),c(l,b,n),c(l,t,n),c(r,t,n),rgb)
  quad(c(l,b,n),c(l,b,s),c(l,t,s),c(l,t,n),rgb);quad(c(r,b,s),c(r,b,n),c(r,t,n),c(r,t,s),rgb)
  quad(c(l,t,s),c(r,t,s),c(r,t,n),c(l,t,n),top)
 }
 // 曲がる風道。側面の線 [壁からの距離, 上端, 下端] を u の幅だけ押し出す。
 const bend=(l,r,line)=>{
  for(let i=1;i<line.length;i++){
   const [a,p,q]=line[i-1],[b,s,t]=line[i],m=(l+r)/2,g=.05
   heart=at(m,(p+q+s+t)/4,(a+b)/2)
   quad(at(l,p,a),at(m-g,p,a),at(m-g,s,b),at(l,s,b),RIDGE);quad(at(m-g,p-.03,a),at(m+g,p-.03,a),at(m+g,s-.03,b),at(m-g,s-.03,b),SEAM);quad(at(m+g,p,a),at(r,p,a),at(r,s,b),at(m+g,s,b),RIDGE)
   quad(at(r,q,a),at(r,t,b),at(r,s,b),at(r,p,a),DUCT);quad(at(l,t,b),at(l,q,a),at(l,p,a),at(l,s,b),DUCT)
   quad(at(l,t,b),at(r,t,b),at(r,q,a),at(l,q,a),DUCT)
  }
  const [e,h,k]=line[line.length-1];quad(at(r,k,e),at(l,k,e),at(l,h,e),at(r,h,e),DUCT)
 }
 for(const {box:[l,r,s,n],big:[a,b,far],small:[c,d],lip}of units){
  box(l+.15,r-.15,s+.15,n-.15,0,.42,LEG);box(l,r,s,n,.42,3.12,WHITE,[.79,.80,.80])
  // 板の継ぎ目、北の面の点検口と吸い込み口。
  for(let u=l+1.2;u<r-.4;u+=1.2)box(u-.02,u+.02,s-.012,n+.012,.46,3.13,SEAM)
  box(l+.3,l+1.05,n,n+.03,.75,2.7,DARK);box(r-1.15,r-.35,n,n+.03,1.35,2.75,DARK);box(l+1.45,l+2.15,n,n+.03,.6,2.5,SEAM)
  box(Math.min(lip,lip>r?r:l),Math.max(lip,lip>r?r:l),s+1.2,n-.7,.42,2.3,WHITE)
  bend(a,b,[[.0,5.05,3.45],[.55,5.0,3.4],[1.15,4.72,3.2],[1.7,4.25,2.75],[2.3,3.55,1.9],[2.8,3.02,1.0],[3.2,2.85,.6],[far,2.85,.6]])
  box(Math.min(b,l)-(b<l?.0:0),Math.max(a,r),s+1.4,n-.5,.9,2.7,DUCT)
  bend(c,d,[[0,2.35,1.35],[s,2.35,1.35]])
 }
 // 2つ目の設備。淡い箱から東へ出た風道が、壁の高い所の丸い覆いへ上がる。
 box(135.7,140.3,2.9,5.1,.15,2.75,BEIGE,[.645,.635,.60]);box(140.3,144.1,3.3,4.5,.9,2.2,DUCT,RIDGE)
 bend(143.7,146.2,[[0,6.75,5.15],[.5,6.72,5.1],[1.1,6.5,4.95],[1.7,6.0,4.9],[2.1,5.3,4.85]]);box(143.9,145.2,.9,2.0,.9,4.95,DUCT);box(143.9,145.2,2.0,4.5,.9,2.2,DUCT,RIDGE)
 // 3つ目。淡い箱と、枠に載った室外機の列。
 box(148.3,152.7,1.3,2.8,.15,2.75,BEIGE,[.645,.635,.60])
 for(let i=0;i<4;i++){const l=148.4+i*1.08;box(l,l+.96,3.2,4.15,.25,1.95,WHITE,DARK);box(l,l+.96,4.6,5.55,.25,1.95,WHITE,DARK);for(const [s,n]of[[3.17,3.2],[5.55,5.58]])box(l+.08,l+.88,s,n,.45,1.75,DARK)}
 // 北の壁の柱形（約7.5m間隔。360度実写 RU-out18 の並びから解いた）と、画像のままぼけていた片開きの扉。扉の位置と大きさは元の画像のまま。
 const x=u=>99.797+u*.995993+48.91*SLOPE/N
 for(let k=1;k<10;k++)if(!doors.some(([a,b])=>k*7.531>a-.3&&k*7.531<b+.3))box(x(k*7.531-.24),x(k*7.531+.24),0,.07,.1,7.3,PILLAR)
 const leaf=(l,r,h,n,f)=>{
  box(l,r,0,.045,.06,h,FRAME,FRAME,f)
  for(let i=0;i<n;i++){const a=l+.07+i*(r-l-.14)/n,b=l+.07+(i+1)*(r-l-.14)/n,m=i%2?a+.12:b-.12;box(a+.012,b-.012,.045,.075,.09,h-.07,PANEL,PANEL,f);box(m-.02,m+.02,.075,.13,.95,1.25,LEG,LEG,f)}
 }
 for(const [a,b,h,n]of doors)leaf(x(a),x(b),h,n,at)
 // 西の妻の扉3組。v は正面からの奥行。
 for(const [a,b]of [[-43.8,-42],[-4.13,-2.38],[-2.33,-.55]])leaf(a,b,3.05,2,(v,y,w)=>[99.797-v*.08943-w*.99599,y,-105.065+v*.99599-w*.08943])
 // 控えの箱。角の柱、戸、窓。
 const flat=(x,y,z)=>[x+(z+138)*-.0893,y,z]
 for(const [l,r,n,s]of sheds){
  box(l,r,s,n,.12,2.62,BEIGE,[.645,.635,.60],flat)
  for(const x of [l,r-.09])for(const z of [n-.012,s-.078])box(x-.012,x+.102,z+.09,z,.1,2.64,EDGE,EDGE,flat)
  box(l+.55,l+1.35,n,n-.03,.2,2.1,EDGE,EDGE,flat);box(l+1.5,l+1.85,n,n-.03,1.2,2.0,DARK,DARK,flat)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const mat=metalMaterial(light,{eave:[99,0]})
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=19;ring.push(m)
}
