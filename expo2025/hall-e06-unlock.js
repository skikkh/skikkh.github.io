// E06 ノモの国　Unlock体験エリア。前室、カガミイケ、ノモの森、古木の谷、滝、大空へ、返却室。
import {builder,random,K,M} from './hall-e06-kit.js'
import {vestibule,pond,forest,sky,skyPoint,link,epilogue,doors,north,along,solid} from './hall-e06-plan.js'
import {region} from './hall-e06-print.js'
const lerp=(a,b,t)=>a+(b-a)*t
// 結晶を選ぶ円卓 [u,v,横,縦,高さ,色]。2025年6月・7月の3枚に写る前後と左右の関係から。座標は推定。
const violet=[.42,.2,1.1],rose=[1.15,.16,.5],mint=[.1,.85,.52],pale=[.95,.9,.86]
export const tables=[[1.0,-13.6,.98,.66,.62,violet],[3.35,-12.55,.72,.52,.55,mint],[5.25,-13.45,1.02,.66,.62,rose],
 [1.75,-15.75,.5,.34,.66,violet],[3.0,-15.35,.52,.35,.62,rose],[7.05,-14.75,.52,.36,.64,pale]]
// 岩 [u,v,半径,高さ]。先頭4点は平面図の多角形の記号、残りは写真の群から推定。
export const rocks=[[-1.61,-18.56,.3,.95],[4.87,-24.14,.32,1.05],[5.46,-23.3,.24,.62],[8.18,-16.16,.34,1.2],
 [-.05,-16.0,.46,1.5],[-.83,-17.39,.27,.72],[3.35,-18.7,.3,1.72],[3.86,-18.2,.25,1.02],[2.82,-18.15,.24,.74],
 [6.75,-17.55,.4,1.45],[7.35,-17.1,.25,.82],[6.0,-20.45,.31,1.22],[5.42,-20.95,.22,.66],[.95,-20.65,.3,1.06],
 [1.5,-21.05,.21,.64],[.42,-18.55,.23,.8],[7.75,-20.0,.33,1.32],[8.2,-20.6,.23,.78],[2.55,-22.95,.29,1.12],
 [3.05,-22.4,.21,.6],[7.85,-23.65,.31,1.2],[8.3,-23.0,.22,.68],[-2.55,-19.75,.27,.88],[4.85,-17.75,.22,.86]]
const arches=[[-.5,-14.75,.1,1.1],[6.35,-15.35,2.9,1.18],[-1.16,-19.34,.5,1],[-2.13,-20.57,1.1,.92],[8.05,-21.6,3.6,1.05],[3.6,-24.35,.9,.95]]
const halos=[[.2,-17.3,.86],[3.65,-19.75,1],[6.5,-18.85,.95],[1.75,-22.1,.9],[5.6,-22.3,1.02]]
const helices=[[1.15,-19.5,1.4],[4.75,-16.9,2.6],[7.15,-22.7,3.4],[-2.55,-18.75,.3]]
const bulbs=[[-.25,-16.65,.4],[3.2,-17.35,2.4],[6.15,-17.15,.2],[7.1,-20.75,3.1],[1.95,-20.25,1.2],[4.45,-23.55,2.7],[-1.25,-17.95,.9]]
// 古木 [u,v,正面の向き,高さ]。先頭7本は平面図の五角形と画面の向き。竣工発表の17本に合わせ、残り10本は写真の列と間隔から推定。
const cyan=[.08,.62,1.05],lilac=[.42,.26,1.1]
export const trunks=[[11.08,-21.74,1.57,4.3],[12.18,-22.39,1.57,4.7],[13.57,-22.19,2.1,4.1],[15.77,-20.83,2.72,4.5],[16.88,-19.86,2.05,4.0],
 [17.4,-12.35,-1.57,4.6],[16.2,-12.3,-1.57,4.1],
 [14.85,-12.0,-1.4,4.5],[13.6,-12.75,-1.15,3.9],[12.1,-14.1,-1.2,4.4],[10.45,-14.5,-.9,3.8],
 [12.35,-18.35,2.9,4.9],[13.45,-17.35,-.35,4.3],[14.75,-16.55,2.6,4.7],[15.95,-17.5,-.6,4.2],[10.65,-18.05,2.95,3.9],[14.55,-18.75,1.2,4.6]]
export const lamps={
 forest:[...tables.map(([u,v,a,,,c])=>[u,v,1.15+a*.75,c.map(x=>x*.62)]),
  ...rocks.filter((_,i)=>i%3===1||i<1||i===4||i===6||i===9).map(([u,v,r],i)=>[u,v,.75+r,i%2?[.05,.24,.46]:[.13,.1,.5]])],
 valley:trunks.map(([u,v,t],i)=>[u+Math.cos(t)*.85,v+Math.sin(t)*.85,.95,(i%3?cyan:lilac).map(x=>x*.42)])
}
// 結晶。上下の面を落とした八角の粒。
function gem(b,u,y,v,r){
 const ring=(k,h,o)=>Array.from({length:8},(_,i)=>{const a=(i+o)*Math.PI/4,s=k*r*(i%2?1:.86);return [u+s*Math.cos(a),y+h*r,v+s*Math.sin(a)]})
 const low=ring(.72,.02,.2),mid=ring(1,.42,.2),top=ring(.52,.95,.2)
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  b.face([low[i],low[j],mid[j],mid[i]],[1,1,1],[K.crystal])
  b.face([mid[i],mid[j],top[j],top[i]],[1,1,1],[K.crystal])
 }
 b.face(top,[1,1,1],[K.crystal])
}
function forestSet(b){
 const white=[.62,.62,.64],board=[.03,.032,.037]
 for(const [n,[u,v,a,c,h,col]]of tables.entries()){
  const k=a/c,rand=random(70+n)
  b.ring(u,v,h,c*.79,c,board,[K.matte],40,k)
  b.disc(u,v,h-.004,c*.8,col,[K.tableLight],40,a*.8)
  // 板の小口と、明るい内縁。
  for(const [r,y0,y1,co,kind]of [[1,h-.035,h,board,K.matte],[.79,h-.012,h+.003,[1.2,1.15,1.25],K.glow]]){
   for(let i=0;i<40;i++){
    const p=i*Math.PI/20,q=(i+1)*Math.PI/20
    b.wall([u+Math.cos(p)*a*r,v+Math.sin(p)*c*r],[u+Math.cos(q)*a*r,v+Math.sin(q)*c*r],y0,y1,co,[kind])
   }
  }
  for(const s of a>.6?[-1,0,1]:[-.7,.7])b.tube([[u+s*a*.5,0,v+(s?.1:-.2)*c],[u+s*a*.5,h-.03,v+(s?.1:-.2)*c]],.017,white,[K.matte],7)
  for(let i=0;i<(a>.6?22:9);i++){
   const t=rand()*6.283,r=Math.sqrt(rand())*.68
   gem(b,u+Math.cos(t)*a*r,h+.001,v+Math.sin(t)*c*r,.036)
  }
 }
 // 岩。下から三つの多角形を結び、頂部は斜めの切り口とする。
 for(const [n,[u,v,r,h]]of rocks.entries()){
  const rand=random(410+n),m=6+n%2,turn=rand()*6,lean=rand()*6.28,tip=[Math.cos(lean)*r*.3,Math.sin(lean)*r*.3]
  const row=(k,y,wave)=>Array.from({length:m},(_,i)=>{
   const a=turn+i*6.2832/m,e=k*r*(.88+.24*((i*37+n*13)%10)/10)
   return [u+Math.cos(a)*e+tip[0]*y/h,Math.max(0,y+wave*Math.cos(a-lean)*r),v+Math.sin(a)*e+tip[1]*y/h]
  })
  const q=[row(.84,0,0),row(1,h*.27,0),row(.83,h*.69,.12),row(.36,h*.95,.62)]
  const id=(n*.618)%1
  for(let i=1;i<4;i++)for(let j=0;j<m;j++){
   const l=(j+1)%m,f=[q[i-1][j],q[i-1][l],q[i][l],q[i][j]]
   b.face(f.slice(0,3),[1,1,1],[K.rock,id],f.slice(0,3).map(p=>[j*.31+id,p[1]/h]))
   b.face([f[0],f[2],f[3]],[1,1,1],[K.rock,id],[f[0],f[2],f[3]].map(p=>[j*.31+id,p[1]/h]))
  }
  b.face(q[3],[1,1,1],[K.rock,id],q[3].map((p,i)=>[i*.2,1]))
  const c=q[3].reduce((s,p)=>s.map((x,i)=>x+p[i]/m),[0,0,0])
  // 結晶をかざす明るい丸。頂部の切り口に接する。
  const nx=Math.cos(lean)*-.44,nz=Math.sin(lean)*-.44,ny=.9,s=r*.17
  const e1=[-Math.sin(lean),0,Math.cos(lean)],e2=[ny*e1[2]-0*nz,nz*e1[0]-nx*e1[2],-ny*e1[0]]
  b.face(Array.from({length:14},(_,i)=>{const a=-i*Math.PI/7;return c.map((x,k)=>x+[nx,ny,nz][k]*.012+(e1[k]*Math.cos(a)+e2[k]*Math.sin(a))*s)}),[1.05,1.2,1.25],[K.glow],null,[nx,ny,nz])
 }
 const post=[.56,.55,.6]
 // 葉。中心線に沿う面を反らせ、縁の管と中の網を分ける。
 function leaf(root,dir,rise,length,width,droop,cells){
  const cx=Math.cos(dir),cz=Math.sin(dir),n=14,rows=[],left=[],right=[]
  for(let i=0;i<=n;i++){
   const t=i/n,w=width*Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.82),d=t*length
   const x=root[0]+cx*d*Math.cos(rise),y=root[1]+d*Math.sin(rise)-droop*t*t,z=root[2]+cz*d*Math.cos(rise),row=[]
   for(let j=0;j<=6;j++){const s=j/3-1;row.push([x-cz*w*s,y-.24*w*s*s,z+cx*w*s])}
   rows.push(row);left.push(row[0]);right.push(row[6])
  }
  b.sheet(rows,post,[K.net,6,length*8],(i,j)=>[j*width*2.2,i])
  b.tube([...left,...right.reverse().slice(1,-1)],.019,post,[K.matte],5,true)
 }
 for(const [u,v,dir,s]of arches){
  const cx=Math.cos(dir),cz=Math.sin(dir),path=[]
  for(let i=0;i<=16;i++){
   const t=i/16,a=Math.max(0,t-.4)/.6
   path.push([u+cx*.95*a*a*s,s*(.0+2.55*Math.min(t/.72,1)+.38*Math.sin(Math.min(1,Math.max(0,(t-.72)/.28))*1.57)),v+cz*.95*a*a*s])
  }
  b.tube(path,.037*s,post,[K.matte],8)
  leaf(path.at(-1),dir,.24,1.95*s,.5*s,.62*s,1)
 }
 for(const [u,v,s]of halos){
  const top=3.05*s
  for(const [x,z]of [[-.075,0],[.07,.05],[.02,-.085]])b.tube([[u+x,0,v+z],[u+x*1.2,top,v+z*1.2]],.021,post,[K.matte],6)
  leaf([u-.55*s,top+.02,v],0,.1,1.25*s,.32*s,.05,1)
  const hoop=(r,y,k)=>Array.from({length:36},(_,i)=>{const a=i*Math.PI/18;return [u+.12+Math.cos(a)*r,y+.07*Math.cos(a),v+Math.sin(a)*r*k]})
  b.tube(hoop(1.02*s,top+.62,.92),.021,post,[K.matte],6,true)
  for(const a of [.5,2.7,4.6])b.tube([[u,top,v],[u+.12+Math.cos(a)*1.02*s,top+.62+.07*Math.cos(a),v+Math.sin(a)*.94*s]],.011,post,[K.matte],5)
 }
 for(const [u,v,dir]of helices){
  b.tube([[u,0,v],[u,1.45,v]],.036,post,[K.matte],8)
  for(const k of [0,Math.PI]){
   const p=[]
   for(let i=0;i<=20;i++){
    const t=i/20,r=.21*Math.sin(Math.PI*Math.min(1,t/.72))*(t<.72?1:-1)+(t>=.72?.3*(t-.72)/.28:0)
    p.push([u+Math.cos(dir+k)*r,1.45+2.0*t,v+Math.sin(dir+k)*r])
   }
   b.tube(p,.024,post,[K.matte],6)
  }
  leaf([u,3.3,v],dir,.85,1.55,.44,.32,1)
 }
 for(const [u,v,a]of bulbs){
  const x=Math.cos(a)*.17,z=Math.sin(a)*.17
  b.tube([[u,0,v],[u,1.62,v],[u+x*.12,1.79,v+z*.12],[u+x*.5,1.87,v+z*.5],[u+x*.9,1.82,v+z*.9],[u+x,1.72,v+z]],.012,post,[K.matte],6)
  b.ball(u+x,1.62,v+z,.105,[1.5,1.45,1.6],[K.glow],14,9)
 }
 solid('forest',[...tables.map(([u,v,a,c])=>[u,v,0,a-.06,c-.08]),...rocks.map(([u,v,r])=>[u,v,r*.95]),
  ...[...arches,...halos,...helices,...bulbs].map(([u,v])=>[u,v,.07])])
}
function trunk(b,g,[u,v,face,h],n){
 const rand=random(90+n),f=[Math.cos(face),Math.sin(face)],s=[-f[1],f[0]]
 const at=(x,y,z)=>[u+f[0]*x+s[0]*z,y,v+f[1]*x+s[1]*z]
 const base=[[.32,-.36],[.32,.36],[-.06,.52],[-.42,.27],[-.42,-.27],[-.06,-.52]]
 const mid=base.map((_,i)=>i===0?2.12:i===1?1.86:1.55+rand()*1.15),grow=1.1+rand()*.08
 const low=base.map(([x,z])=>at(x,0,z)),belt=base.map(([x,z],i)=>at(x*grow,mid[i],z*grow))
 const top=base.map(([x,z],i)=>at(x*.62-.05,h-(i%3)*.11,z*.6+.05))
 const peak=at(.4,2.5,-.08)
 const wood=i=>{const t=.036+.03*((i*7+n*3)%5)/5;return [t,t*1.01,t*1.05]}
 const uv=p=>p.map((q,i)=>[(i===1||i===2)?.72:0,q[1]])
 for(let i=0;i<6;i++){
  const j=(i+1)%6
  if(i){const q=[low[i],low[j],belt[j],belt[i]];b.face(q.slice(0,3),wood(i),[K.oak,0,i+n],uv(q));b.face([q[0],q[2],q[3]],wood(i),[K.oak,0,i+n],[[0,0],[.72,q[2][1]],[0,q[3][1]]])}
  // 上部は交互の三角形にして面を折る。
  if(i){
   b.face([belt[i],belt[j],top[(i+n)%2?j:i]],wood(i+2),[K.oak,0,i+n+.4],[[0,1.8],[.7,1.8],[.35,h]])
   b.face([top[j],top[i],belt[(i+n)%2?i:j]],wood(i+3),[K.oak,0,i+n+.7],[[.4,h],[0,h],[.2,1.8]])
  }else{
   b.face([belt[0],belt[1],peak],wood(1),[K.oak,0,n],[[0,2],[.75,1.9],[.3,2.5]])
   b.face([belt[1],top[1],peak],wood(3),[K.oak,0,n+.3],[[.7,1.9],[.5,h],[.3,2.5]])
   b.face([peak,top[1],top[0]],wood(2),[K.oak,0,n+.5],[[.3,2.5],[.5,h],[.1,h]])
   b.face([peak,top[0],belt[0]],wood(4),[K.oak,0,n+.8],[[.3,2.5],[.1,h],[0,2.1]])
  }
 }
 b.face(top,[.02,.02,.022],[K.matte])
 // のぞき口。奥行きのある暗い室に、透明表示板と光の線、結晶台を置く。
 const ink=[.008,.008,.01],d=-.2,a0=at(.32,0,-.35),a1=at(.32,0,.35),b0=at(d,0,-.27),b1=at(d,0,.27)
 const up=(p,y)=>[p[0],y,p[2]]
 b.face([a0,b0,up(b0,2.05),belt[0]],ink,[K.matte]);b.face([b1,a1,belt[1],up(b1,1.8)],ink,[K.matte])
 b.face([b0,b1,up(b1,1.8),up(b0,2.05)],ink,[K.matte]);b.face([belt[0],up(b0,2.05),up(b1,1.8),belt[1]],ink,[K.matte])
 const hue=n%3?[.5,1.7,2.3]:[1.15,.85,2.5]
 b.tube([at(.24,.82,-.325),at(.27,1.42,-.352),at(.3,1.98,-.375)],.0095,hue,[K.glow],6)
 for(let i=0;i<7;i++)b.ball(...at(.238,.78-i*.045,-.323),.006*(1-i*.08),hue,[K.glow],6,4)
 const pane=[at(.05,.98,-.25),at(.05,.98,.25),at(.05,1.88,.25),at(.05,1.88,-.25)]
 g.face(pane,[1,1,1],[M.oled,(n*.37)%1],[[1,0],[0,0],[0,1],[1,1]])
 const text=region(n%4===3?'crystal':'reflects'),w=.19,y0=1.2,y1=y0+2*w/text.ratio
 b.face([at(.056,y0,w),at(.056,y0,-w),at(.056,y1,-w),at(.056,y1,w)],[1,1,1],[K.ink,2,1.35],[text.uv(0,0),text.uv(1,0),text.uv(1,1),text.uv(0,1)])
 const con=at(.33,0,0)
 b.turned([con[0],con[2]],face,.2,.165,.79,.83,[.05,.05,.058])
 b.turned([con[0],con[2]],face,.12,.09,0,.79,[.018,.018,.02],[K.matte],1.35)
 b.disc(con[0],con[2],.834,.088,[1.5,1.42,1.75],[K.glow],24);b.disc(con[0],con[2],.836,.066,[.75,.7,1.1],[K.glow],20)
 gem(b,con[0],.838,con[2],.05)
}
export function unlockRooms(){
 const out=[]
 const part=(name,rooms,draw,withClear=true)=>{
  const b=builder(),g=withClear?builder():null
  draw(b,g)
  out.push({name,rooms,b,g:g&&g.size()?g:null})
 }
 const black=[.012,.012,.014],coal=[.024,.025,.028]
 part('前室とカガミイケ',['vestibule','pond','forest','outside'],(b,g)=>{
  b.room(0)
  // 三角の開口の内側から扉まで。壁の材は写真がなく、暗い無地とした。
  const y=2.95,wall=[.12,.122,.13]
  b.flat(vestibule,.006,[.17,.17,.175],[K.matte]);b.flat(vestibule,y,[.05,.05,.055],[K.matte],true)
  const [p,q,r,s,t]=vestibule
  b.wall(p,q,0,y,wall,[K.matte]);b.wall(q,r,0,y,wall,[K.matte]);b.wall(s,t,0,y,wall,[K.matte])
  const l=Math.hypot(pond[1][0]-pond[0][0],pond[1][1]-pond[0][1])
  const o0=along(pond[0],pond[1],0,-.13),o1=along(pond[0],pond[1],l,-.13)
  b.holed(o0,o1,y,[[doors.pond.s0,doors.pond.s1,2.25,2.25]],wall,[K.matte])
  const back=(a,d,h)=>{const [x,z]=north(a,d);return [x,h,z]}
  // 鏡面の三角から前室へ。床の広がりに合わせて両側を開く。
  b.face([back(3.45,.29,0),back(3.1,.3,0),back(3.1,.3,y),back(3.63,.29,2.61)],wall,[K.matte])
  b.face([back(4.95,.3,0),back(4.53,.29,0),back(3.63,.29,2.61),back(4.95,.3,y)],wall,[K.matte])
  b.face([back(3.1,.3,y),back(4.95,.3,y),back(3.63,.29,2.61)],wall,[K.matte])
  b.flat([north(3.45,0),north(4.53,0),north(4.95,.3),north(3.1,.3)],.005,[.15,.15,.155],[K.matte])
  for(const [x,z]of [[-9.6,-14.7],[-8.1,-15.7]])b.disc(x,z,y-.004,.05,[1.6,1.3,.95],[K.glow],16)
  b.room(1)
  const h=5.1
  b.flat(pond,.006,[1,1,1],[K.pondFloor]);b.flat(pond,h,black,[K.matte],true)
  b.holed(pond[0],pond[1],h,[[doors.pond.s0,doors.pond.s1,2.25,2.25]],coal,[K.pondWall],-.13)
  b.holed(pond[1],pond[2],h,[[doors.forest.s0,doors.forest.s1,2.3,2.3]],coal,[K.pondWall],-.33)
  b.wall(pond[2],pond[3],0,h,coal,[K.pondWall]);b.wall(pond[3],pond[0],0,h,coal,[K.pondWall])
  b.flat([along(pond[0],pond[1],.9,-.14),along(pond[0],pond[1],2.4,-.14),along(pond[0],pond[1],2.4,.02),along(pond[0],pond[1],.9,.02)],.008,coal,[K.matte])
  // 斜めに立てた暗い板と隅の音響・投影機。平面図の青い記号の位置。
  const units=[[-8.75,-13.36],[-7.84,-11.68],[-2.85,-17.13],[-1.68,-15.32],[.72,-11.81],[-2.91,-6.1],[1.95,-9.41]]
  for(const [i,[u,v]]of units.entries()){
   const a=Math.atan2(-11.3-v,-3.3-u)
   b.turned([u,v],a,.13,.28,3.35,3.72,coal);b.turned([u,v],a,.09,.34,2.35,3.25,[.017,.017,.02])
   const x=u+Math.cos(a)*.135,z=v+Math.sin(a)*.135
   b.ball(x,3.53,z,.052,[1.2,1.25,2.2],[K.glow],10,6)
   if(i<4){
    const n=10,to=[lerp(x,-3.3,.62),1.5,lerp(z,-11.3,.62)],from=[x,3.53,z],dir=[to[0]-from[0],to[1]-from[1],to[2]-from[2]]
    const e=[-Math.sin(a),0,Math.cos(a)],f=[dir[1]*e[2]-dir[2]*e[1],dir[2]*e[0]-dir[0]*e[2],dir[0]*e[1]-dir[1]*e[0]],m=Math.hypot(...f)
    const point=(k,r,c)=>{const t=k*2*Math.PI/n;return c.map((x,i)=>x+r*(e[i]*Math.cos(t)+f[i]/m*Math.sin(t)))}
    for(let k=0;k<n;k++)g.face([point(k,.03,from),point(k+1,.03,from),point(k+1,.95,to),point(k,.95,to)],[.3,.38,1],[M.beam,.05],[[0,0],[1,0],[1,1],[0,1]])
   }
  }
  for(let i=0;i<5;i++){
   const a=along(pond[0],pond[3],1.4+i*1.8,0),c=along(pond[1],pond[2],1.4+i*1.8,0)
   b.tube([[a[0],4.72,a[1]],[c[0],4.72,c[1]]],.03,[.03,.03,.034],[K.matte],5)
  }
 })
 part('ノモの森',['vestibule','pond','forest','valley'],b=>{
  b.room(2)
  const h=6.2
  const [e,f,g1,h1,i1,j1,k1,,,l1,m1,n1,o1,c1,b1]=forest
  b.flat([e,f,g1,[10.453,-12.85],o1,c1,b1],.006,[1,1,1],[K.forestFloor]);b.flat([e,f,g1,[10.453,-12.85],o1,c1,b1],h,black,[K.matte],true)
  for(const [a,c]of [[e,f],[f,g1],[g1,h1],[o1,c1]])b.wall(a,c,0,h,black,[K.matte])
  b.wall(n1,o1,0,h,black,[K.matte]);b.wall(b1,e,0,h,black,[K.matte])
  const w=Math.hypot(c1[0]-b1[0],c1[1]-b1[1])
  // 池側の壁と同じ開口。壁厚を挟んで合わせる。
  const t0=(p=>((p[0]-b1[0])*(c1[0]-b1[0])+(p[1]-b1[1])*(c1[1]-b1[1]))/w)(along(pond[1],pond[2],doors.forest.s0,0))
  b.holed(b1,c1,h,[[t0,t0+doors.forest.s1-doors.forest.s0,2.3,2.3]],black,[K.matte])
  const sill=(s,r)=>along(pond[1],pond[2],s,r)
  b.flat([sill(6.95,.02),sill(8.4,.02),sill(8.4,-.35),sill(6.95,-.35)],.008,coal,[K.matte])
  // 平面図の北東の両開き戸と南東の戸。来場者は通らない。
  const line=(p,q,s0,s1)=>{const a=along(p,q,s0,.012),c=along(p,q,s1,.012),m=along(p,q,(s0+s1)/2,.016);b.wall(a,c,0,2.2,[.03,.031,.035],[K.matte]);b.tube([[m[0],0,m[1]],[m[0],2.2,m[1]]],.006,[.004,.004,.004],[K.matte],4)}
  line(e,f,1.25,3.05);line(f,g1,6.1,7.0)
  const sign=region('exit'),[x,z]=along(e,f,2.15,.03),[x1,z1]=along(e,f,1.85,.03)
  b.face([[x1,2.42,z1],[x,2.42,z],[x,2.57,z],[x1,2.57,z1]],[1,1,1],[K.ink,2,.8],[sign.uv(0,0),sign.uv(1,0),sign.uv(1,1),sign.uv(0,1)])
  forestSet(b)
  for(let i=0;i<9;i++)b.tube([[-3+i*1.6,5.75,-18.5-Math.min(i*.9,7)],[-1+i*1.4,5.75,-11.5]],.025,[.028,.028,.032],[K.matte],5)
  for(const [u,v]of [[.5,-18],[3.6,-17.2],[6.1,-19.1],[2.2,-21.5],[7.4,-15.6],[5.2,-14.6]]){b.drum(u,v,5.42,5.7,.055,.055,coal,[K.matte],10,false);b.disc(u,v,5.43,.042,[1.7,1.65,1.9],[K.glow],12)}
 },false)
 part('古木の谷と滝',['forest','valley','sky'],(b,g)=>{
  b.room(3)
  const h=5.9,[,,,h1,i1,j1,k1,k2,l2,l1,m1,n1]=forest
  const floor=[[10.453,-23.684],i1,j1,[19.601,-19.402],l1,m1,n1,[10.453,-12.85]]
  b.flat(floor,.006,[1,1,1],[K.valleyFloor]);b.flat(floor,h,black,[K.matte],true)
  for(const [a,c]of [[h1,i1],[i1,j1],[j1,k1],[k2,l2],[l2,l1],[l1,m1],[m1,n1]])b.wall(a,c,0,h,[.016,.02,.027],[K.matte])
  const wet=[[19.601,-19.402],k1,k2,l2]
  b.flat(wet,.006,[1,1,1],[K.slat]);b.flat(wet,h,black,[K.matte],true)
  // 映像室へ抜ける扉。平面図の幅2.01m。上端の傾きは内側から見た写真に合わせる。
  b.holed(k2,k1,h,[[-11.811+14.601,-11.811+16.612,1.9,2.65]],coal,[K.matte],.56)
  b.flat([[22.7,-16.612],[23.5,-16.612],[23.5,-14.601],[22.7,-14.601]],.007,[.05,.05,.056],[K.matte])
  trunks.forEach((o,i)=>trunk(b,g,o,i))
  // 平面図の南寄りの柱。
  b.turned([18.11,-12.525],0,.19,.19,0,h,[.03,.031,.035])
  for(let i=0;i<8;i++){
   b.tube([[10.6+i*1.2,5.45,-23+Math.max(0,i-3)*.8],[10.6+i*1.2,5.45,-11.2]],.022,[.026,.027,.03],[K.matte],5)
   const u=11+i*1.05,v=i%2?-20.6:-14.9
   for(const k of [-.05,.05]){b.drum(u+k,v,5.1,5.4,.04,.04,coal,[K.matte],8,false);b.disc(u+k,v,5.11,.032,[1.9,1.9,1.95],[K.glow],10)}
   const n=12
   for(let k=0;k<n;k++){const p=k*2*Math.PI/n,q=(k+1)*2*Math.PI/n,c=(t,r,y)=>[u+Math.cos(t)*r,y,v+Math.sin(t)*r];g.face([c(p,.05,5.1),c(q,.05,5.1),c(q,.9,1.6),c(p,.9,1.6)],[.75,.82,.95],[M.beam,.045],[[0,0],[1,0],[1,1],[0,1]])}
  }
  // 滝の上端。白い蛇腹の前垂れ、その裏の投光器。幅は発表値7m、高さ3.5m。
  const v0=-19.1,v1=-12.1,steps=44
  for(let i=0;i<steps;i++){
   const a=v0+(v1-v0)*i/steps,c=v0+(v1-v0)*(i+1)/steps,x=k=>19.96+(k%2?.055:0)
   b.face([[x(i),3.5+(i%2?.03:0),a],[x(i+1),3.5+(i%2?0:.03),c],[x(i+1),3.72,c],[x(i),3.72,a]],[.55,.57,.6],[K.matte])
  }
  b.box(19.95,20.35,3.72,3.95,v0-.1,v1+.1,[.03,.031,.035])
  for(let i=0;i<9;i++){const v=v0+.45+i*.7625;b.box(20.52,20.72,3.62,3.84,v-.1,v+.1,[.02,.02,.024]);b.face([[20.51,3.66,v-.05],[20.51,3.66,v+.05],[20.51,3.76,v+.05],[20.51,3.76,v-.05]],[4.2,4.3,4.6],[K.glow])}
  for(let layer=0;layer<3;layer++){
   const u=20.02+layer*.085
   g.face([[u,.02,v0],[u,.02,v1],[u,3.5,v1],[u,3.5,v0]],[1,1,1],[M.fall,layer/3+.1],[[0,0],[7,0],[7,3.5],[0,3.5]])
  }
  solid('valley',[...trunks.flatMap(([u,v,t])=>[[u-Math.cos(t)*.04,v-Math.sin(t)*.04,.46],[u+Math.cos(t)*.36,v+Math.sin(t)*.36,.2]]),[18.11,-12.525,0,.19,.19]])
 })
 part('大空へ',['valley','sky','epilogue'],(b,g)=>{
  b.room(4)
  const n=96,H=4.2,top=6.1,e=2/sky.n
  // 角を等間隔に回した点へ、二つの扉の縁を正確に加える。
  const inv=(x,a)=>Math.pow(Math.abs(x)/a,1/e)
  const left=v=>{const s=inv(v-sky.v,sky.b);return Math.PI+(v<sky.v?1:-1)*Math.asin(s)}
  const bottom=u=>Math.acos(Math.sign(u-sky.u)*inv(u-sky.u,sky.a))
  const ways=[[left(-14.601),left(-16.612),1.9,2.65],[bottom(32.55),bottom(30.83),2.65,1.9]]
  const cuts=ways.flatMap(w=>[w[0],w[1]])
  let angle=Array.from({length:n},(_,i)=>i*2*Math.PI/n).filter(a=>cuts.every(c=>Math.abs(c-a)>.004))
  angle=[...angle,...cuts].sort((a,b)=>a-b);angle.push(2*Math.PI)
  const curve=angle.map(a=>skyPoint(a));let run=0
  b.flat(curve.slice(0,-1),.006,[1,1,1],[K.skyFloor]);b.flat(curve.slice(0,-1),top,black,[K.matte],true)
  for(let i=1;i<angle.length;i++){
   const a=curve[i-1],c=curve[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),m=(angle[i]+angle[i-1])/2
   const way=ways.find(w=>m>w[0]&&m<w[1]),low=t=>way?lerp(way[2],way[3],(t-way[0])/(way[1]-way[0])):0
   const y0=low(angle[i-1]),y1=low(angle[i])
   b.face([[a[0],y0,a[1]],[c[0],y1,c[1]],[c[0],H,c[1]],[a[0],H,a[1]]],[1,1,1],[K.skyWall],[[run,y0],[run+l,y1],[run+l,H],[run,H]])
   b.wall(a,c,H,top,black,[K.matte]);run+=l
  }
  // 入口側の見込みは滝側の扉の部材と連続。出口側は暗い短い通路へ接続する。
  const outer=[[30.175,-6.3],[33.224,-6.3]]
  b.holed(outer[0],outer[1],2.75,[[30.83-30.175,32.55-30.175,1.9,2.65]],black,[K.matte])
  b.face([[30.83,0,-6.3],[30.83,0,-6.44],[30.83,1.9,-6.44],[30.83,1.9,-6.3]],black,[K.matte]);b.face([[32.55,0,-6.3],[32.55,0,-6.44],[32.55,2.65,-6.44],[32.55,2.65,-6.3]],black,[K.matte])
  b.face([[30.83,1.9,-6.3],[32.55,2.65,-6.3],[32.55,2.65,-6.44],[30.83,1.9,-6.44]],black,[K.matte])
  const sign=region('exit')
  b.face([[31.95,3.02,-6.52],[31.55,3.02,-6.52],[31.55,3.22,-6.52],[31.95,3.22,-6.52]],[1,1,1],[K.ink,2,.8],[sign.uv(0,0),sign.uv(1,0),sign.uv(1,1),sign.uv(0,1)])
  // 平面図の2本の柱。白い面と、映像を受けない濃い面。
  for(const u of [27.126,36.183]){
   b.turned([u,-12.525],0,.23,.23,0,top,[.055,.058,.066])
   b.face([[u-.24,0,-12.76],[u+.24,0,-12.76],[u+.24,4.6,-12.76],[u-.24,4.6,-12.76]],[.62,.63,.66],[K.matte])
  }
  // 5台の渦輪装置。発表値の台数と直径1.3m。五角形の並びは前後2枚の写真から推定。
  for(let i=0;i<5;i++){
   const a=Math.PI/2+i*2*Math.PI/5,u=sky.u+3.25*Math.cos(a),v=sky.v+3.25*Math.sin(a),y=5.15
   b.turned([u,v],a,1.2,1.2,y+.02,y+.28,[.03,.031,.035])
   b.ring(u,v,y+.005,.65,.74,[.8,.82,.86],[K.matte],36);b.disc(u,v,y+.013,.65,[.004,.004,.005],[K.matte],32)
   for(let k=0;k<36;k++){const p=k*Math.PI/18,q=(k+1)*Math.PI/18;b.wall([u+.74*Math.cos(p),v+.74*Math.sin(p)],[u+.74*Math.cos(q),v+.74*Math.sin(q)],y-.07,y+.02,[.7,.72,.76],[K.matte]);b.wall([u+.65*Math.cos(p),v+.65*Math.sin(p)],[u+.65*Math.cos(q),v+.65*Math.sin(q)],y-.07,y+.02,[.35,.36,.4],[K.matte])}
   const col=[[1.3,.95,.12],[.95,.25,1.1],[.15,1.05,.45],[1.15,.32,.95],[.2,1.0,.85]][i],rows=20
   for(const [r0,r1,drop,s]of [[.42,.63,1.15,0],[.6,.95,1.65,.5]])for(let k=0;k<rows;k++){
    const p=k*2*Math.PI/rows,q=(k+1)*2*Math.PI/rows,c=(t,f)=>{const r=lerp(r0,r1,f);return [u+Math.cos(t)*r,y-f*drop,v+Math.sin(t)*r]}
    for(let j=0;j<4;j++)g.face([c(p,j/4),c(q,j/4),c(q,(j+1)/4),c(p,(j+1)/4)],col,[M.vortex,s+i],[[k/rows,j/4],[(k+1)/rows,j/4],[(k+1)/rows,(j+1)/4],[k/rows,(j+1)/4]])
   }
  }
  // 高輝度投影機は発表値の21台。円周の位置は推定。
  for(let i=0;i<21;i++){
   const a=(i+.35)*2*Math.PI/21,[u,v]=skyPoint(a,1.65)
   b.turned([u,v],a,.26,.2,5.25,5.48,[.045,.046,.052]);b.tube([[u,5.48,v],[u,6.1,v]],.018,[.03,.03,.034],[K.matte],5)
   const [x,z]=skyPoint(a,1.37);b.ball(x,5.36,z,.05,i%4?[.5,.6,.9]:[2.6,2.7,3.1],[K.glow],9,6)
  }
  for(let i=0;i<8;i++){const u=24.7+i*2,d=Math.abs((u-sky.u)/sky.a)**sky.n,w=(1-d)**(1/sky.n)*sky.b-.05;b.tube([[u,5.72,sky.v-w],[u,5.72,sky.v+w]],.028,[.03,.03,.034],[K.matte],5)}
  // 行灯の台。平面図で読めた15か所。画像の下に隠れた台は置いていない。
  const stands=[[26.87,-18.69],[25.83,-17.52],[25.72,-13.78],[25.96,-12.24],[26.65,-10.58],[28.13,-9.45],[33.51,-9.06],[35.69,-9.65],[36.73,-10.09],[35.62,-11.79],[37.25,-12.01],[37.21,-14.06],[36.99,-15.68],[37.05,-17.29],[35.95,-18.58]]
  const pale=[.6,.6,.66]
  stands.forEach(([u,v],i)=>{
   const a=Math.atan2(sky.v-v,sky.u-u),x=Math.cos(a),z=Math.sin(a),at=(r,s)=>[u+x*r-z*s,v+z*r+x*s]
   b.drum(u,v,.006,.014,.19,.19,pale,[K.matte],22)
   b.tube([[u,0,v],[u,1.09,v]],.021,pale,[K.matte],9)
   b.drum(u,v,1.07,1.15,.03,.062,pale,[K.matte],6)
   const id=(i*.382)%1,ring=(r,y,o=0)=>Array.from({length:8},(_,k)=>{const t=(k+o)*Math.PI/4;return [u+r*Math.cos(t),y,v+r*Math.sin(t)]})
   const rows=[ring(.075,1.15),ring(.172,1.235),ring(.172,1.335),ring(.09,1.425)]
   for(let j=1;j<4;j++)for(let k=0;k<8;k++){const l=(k+1)%8,f=[rows[j-1][k],rows[j-1][l],rows[j][l],rows[j][k]];b.face(f,[1,1,1],[K.lantern,id],[[0,0],[.13,0],[.13,.1],[0,.1]])}
   b.face(rows[3],[1,1,1],[K.lantern,id],rows[3].map(p=>[p[0]*.9,p[2]*.9]))
   const [cu,cv]=at(.17,.03),[tu,tv]=at(.1,-.14)
   b.drum(cu,cv,.69,.73,.05,.092,pale,[K.matte],6);b.disc(cu,cv,.733,.064,[1.45,1.35,1.7],[K.glow],20);gem(b,cu,.735,cv,.045)
   b.tube([[u,.42,v],[cu,.7,cv]],.012,pale,[K.matte],6)
   b.tube([[tu,0,tv],[tu,.63,tv]],.013,pale,[K.matte],7);b.drum(tu,tv,.5,.66,.034,.034,pale,[K.matte],14,false);b.ring(tu,tv,.661,.02,.034,[1.6,1.5,1.55],[K.glow],16)
   if(i%3!==1){
    // 葉の形のうちわ。使用中の台では写真のように差し込まれていない。
    const f=[tu,.92,tv],w=.105,hh=.17,lean=.28
    b.tube([[tu,.6,tv],[tu,.76,tv]],.009,pale,[K.matte],6)
    b.face(Array.from({length:22},(_,k)=>{const t=k*Math.PI/11,s=Math.cos(t)*w,q=Math.sin(t)*hh;return [f[0]-z*s+x*q*lean,f[1]+q,f[2]+x*s+z*q*lean]}),[.72,.7,.76],[K.fan])
   }
  })
  solid('sky',[[27.126,-12.525,0,.23,.23],[36.183,-12.525,0,.23,.23],...stands.map(([u,v])=>[u,v,.2])])
 })
 part('返却室',['sky','epilogue','earth','outside'],b=>{
  const h=2.95,white=[.88,.88,.87]
  b.room(4)
  b.flat(link,.007,[.05,.05,.056],[K.matte]);b.flat(link,2.75,black,[K.matte],true)
  b.wall([30.175,-6.3],[30.175,-4.92],0,2.75,black,[K.matte]);b.wall([33.224,-6.3],[33.224,-4.92],0,2.75,black,[K.matte])
  b.room(5)
  b.flat(epilogue,.006,[.62,.625,.62],[K.carpet]);b.flat(epilogue,h,[.82,.82,.82],[K.matte],true)
  const [p0,p1,p2,p3,p4]=epilogue
  b.holed(p0,p1,h,[[30.175-p0[0],33.224-p0[0],2.75,2.75]],white,[K.matte])
  b.wall(p1,p2,0,h,white,[K.matte]);b.wall(p4,p0,0,h,white,[K.matte])
  b.holed(p4,p3,h,[[doors.leave.s0,doors.leave.s1,2.35,2.35]],white,[K.matte],.46,[.7,.7,.69])
  const sill=(s,r)=>along(p4,p3,s,r)
  b.flat([sill(.6,-.02),sill(2.2,-.02),sill(2.2,.5),sill(.6,.5)],.009,[.4,.4,.4],[K.matte])
  // 返却壁。平面図の14か所、間隔0.623m。上段の高さは写真の交互の並びから。
  b.wall(p2,p3,0,h,white,[K.matte])
  const z=-.772,put=(u,y,d=0)=>[u,y,z-d]
  const plate=(u,y,r,c,s,d,n=26,k=1)=>b.face(Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n;return put(u+r*Math.cos(t)*k,y+r*Math.sin(t),d)}),c,s,null,[0,0,-1])
  for(let i=0;i<14;i++){
   const u=35.78-i*.623,y=i%2?1.1:1.23
   plate(u,y,.076,[1.5,1.5,1.56],[K.glow],.004);plate(u,y,.058,[.003,.003,.004],[K.glow],.007)
   b.face([put(u-.032,y+.178,.004),put(u+.032,y+.178,.004),put(u,y+.12,.004)],[.27,.2,.62],[K.matte])
   // 結晶の小さな図と、下段のカード口。
   for(let k=0;k<6;k++){const p=k*Math.PI/3,q=(k+1)*Math.PI/3,c=[[.5,.72,.82],[.68,.8,.9],[.42,.62,.8]][k%3];b.face([put(u,y+.25,.004),put(u+.036*Math.cos(p),y+.25+.05*Math.sin(p),.004),put(u+.036*Math.cos(q),y+.25+.05*Math.sin(q),.004)],c,[K.matte])}
   plate(u,.71,.056,[.36,.36,.37],[K.matte],.004);plate(u,.71,.046,[.8,.8,.8],[K.matte],.006)
   b.face([put(u-.034,.713,.009),put(u+.034,.713,.009),put(u+.034,.728,.009),put(u-.034,.728,.009)],[.01,.01,.012],[K.matte])
   b.face([put(u+.31,.02,.003),put(u+.314,.02,.003),put(u+.314,.9,.003),put(u+.31,.9,.003)],[.3,.3,.31],[K.matte])
  }
  b.face([put(p3[0]+.05,.9,.003),put(p2[0]-.05,.9,.003),put(p2[0]-.05,.904,.003),put(p3[0]+.05,.904,.003)],[.3,.3,.31],[K.matte])
  // しずく形の花弁と茎、足元の丘。色の変化は写真の青緑と紫。
  const shade=(c,d,t)=>c.map((x,i)=>lerp(x,d[i],t)),pairs=[[[.09,.52,.56],[.2,.28,.74]],[[.34,.2,.7],[.72,.24,.62]]]
  const drop=(u,y,l,a,k)=>{
   const [c,d]=pairs[k],n=12,ca=Math.cos(a),sa=Math.sin(a),half=t=>l*.3*Math.sin(Math.PI*Math.pow(t,1.75))
   const p=(t,s)=>put(u-(ca*l*t-sa*half(t)*s),y+sa*l*t+ca*half(t)*s,.0045)
   for(let i=0;i<n;i++)b.face([p(i/n,-1),p((i+1)/n,-1),p((i+1)/n,1),p(i/n,1)],shade(c,d,i/n),[K.matte])
  }
  const stem=(u0,y0,u1,y1,bend,k)=>{const q=[];for(let i=0;i<=12;i++){const t=i/12;q.push([lerp(u0,u1,t)+bend*Math.sin(Math.PI*t),lerp(y0,y1,t)])}
   for(let i=1;i<q.length;i++){const [a,y]=q[i-1],[c,w]=q[i];b.face([put(a-.004,y,.0035),put(a+.004,y,.0035),put(c+.004,w,.0035),put(c-.004,w,.0035)],shade(pairs[k][0],[.6,.7,.8],.5),[K.matte])}}
  // [位置,高さ,長さ,傾き,色,茎の根元]。上段は発表写真、下段は7月の斜め写真に写る順。
  for(const [u,y,l,a,k,r]of [[36.3,2.02,.36,2.75,0,36.0],[34.86,1.68,.36,1.95,1,34.75],[34.8,1.66,.22,-.35,1,34.75],[33.72,1.5,.32,.95,0,33.9],
   [32.46,1.2,.25,1.35,1,32.2],[31.42,1.15,.28,1.75,1,31.2],[31.36,1.13,.17,-.2,1,31.2],[30.45,1.48,.29,1.9,0,30.5],[29.92,1.5,.3,1.2,1,30.1],
   [29.4,1.72,.28,2.6,0,29.2],[28.55,1.62,.32,.55,0,28.8],[27.6,1.85,.37,2.4,1,27.45]]){drop(u,y,l,a,k);stem(r,.12,u,y,.1*(k?1:-1),k)}
  for(const [u,y,k]of [[35.3,.36,1],[34.2,.44,1],[33.3,.3,0],[30.9,.4,1],[30.3,.5,0],[29.0,.38,1],[28.2,.52,1],[27.2,.35,0]]){drop(u,y,.2,2.6,k);drop(u,y,.17,.5,k);stem(u+.05,.1,u,y,.03,k)}
  for(let j=0;j<3;j++)for(let i=0;i<84;i++){
   const u=t=>lerp(p2[0]-.02,p3[0]+.02,t/84),y=t=>.13+.075*Math.sin(t*.105+j*2.2)+.045*Math.sin(t*.21+j)-.03*j
   const c=shade(pairs[(i>>4)+j&1][0],[.72,.78,.88],.42+.1*j)
   b.face([put(u(i),.004,.002+j*.0004),put(u(i+1),.004,.002+j*.0004),put(u(i+1),Math.max(.01,y(i+1)),.002+j*.0004),put(u(i),Math.max(.01,y(i)),.002+j*.0004)],c,[K.matte])
  }
  const text=region('unlock'),w=1.72,hh=w/text.ratio
  b.face([put(31.8+w,2.14-hh,.005),put(31.8-w,2.14-hh,.005),put(31.8-w,2.14+hh,.005),put(31.8+w,2.14+hh,.005)],[1,1,1],[K.ink,0],[text.uv(0,0),text.uv(1,0),text.uv(1,1),text.uv(0,1)])
  for(let i=0;i<6;i++)for(const v of [-2.0,-3.9]){const u=25.6+i*2.2;if(u<38){b.disc(u,v,h-.004,.052,[2.4,2.35,2.25],[K.glow],16);b.ring(u,v,h-.003,.052,.07,[.55,.55,.55],[K.matte],18)}}
 },false)
 return out
}
