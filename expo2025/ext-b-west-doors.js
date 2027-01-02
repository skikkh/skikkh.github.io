// 西ゲートの区画に無かった物。
// 1. 店舗棟（44-5）の東の端の受電設備の箱と、黒い網の柵、錠の付いた門。協会の360度実写 931-1・931-0 と、大阪市の2025年の空中写真（箱の屋根と舗装の縁）。
//    高さと門の幅は931-1の画素から。東の柵の Z-162 より南は箱に隠れて写らないため、舗装の縁に沿って続くとした推定。
// 2. 関連施設（34-5）の南東の面の東の端の窓2つ、細い灯、丸い投光器2つ、その上へ張り出す帯。962-3。
//    帯の張り出し0.3m、窓の下端、帯の s=8m より西は、塀と日よけに隠れるための推定。
// 色は新しく決めず、同じ区画の部材の値を使う（黒い鋼材 w55-front.js、灰色の箱と台 b27-truck-yard.js、窓枠と硝子と庇 family-centres.js）。注意書きの文字は作らない。
import {workbench} from './facility-kit.js'
const BLACK=0x17181b,STEEL=0x26272b,CASE=0xb9bbb9,SEAM=0x4a4c4e,CONCRETE=0xa5a7a6,SASH=0xb8b1a9,GLASS=0x39444e,EAVE=0x595c68,LAMP=0xf4f6f7
const line=(p,dx,dz)=>{const l=Math.hypot(dx,dz),e=[dx/l,dz/l],o=[-e[1],e[0]];return {at:(s,d=0)=>[p[0]+e[0]*s+o[0]*d,p[1]+e[1]*s+o[1]*d],turn:Math.atan2(e[1],e[0])}}
// 舗装の縁は東西の軸から6度回っている。u は東、v は南。
export const cabinet={corner:[-432.7,-164.2],w:2.35,l:5,foot:.9,top:2.72}
const yard=line(cabinet.corner,.994,.106)
export const fence={corner:[-428.2,-167.18],height:2.02,front:[0,1.85,4.47],gate:[4.47,5.65],stub:[5.76,6.42],side:[0,2.4,4.8,7.2,9.6,10.8]}
const north=line(fence.corner,-.994,-.106),east=line(fence.corner,-.106,.994)
export const wires={pitch:.1,rows:[.12,.27,.42,.45,.6,.75,.9,1.05,1.08,1.23,1.38,1.53,1.68,1.71,1.86]}
export const rear={from:[-382.2,-244],to:[-428.9,-275],windows:[[2.26,3.58,2],[5.66,6.6,1]],band:[3.46,4.72]}
const back=line(rear.from,rear.to[0]-rear.from[0],rear.to[1]-rear.from[1])
const quad=(l,s0,s1,d0,d1)=>[l.at(s0,d0),l.at(s1,d0),l.at(s1,d1),l.at(s0,d1)]
export const westDoorBlocks=[
 {points:quad(yard,-.15,cabinet.w+.15,-1.1,cabinet.l+.3),h:cabinet.top},
 {points:quad(north,0,fence.stub[1],-.04,.04),h:fence.height},{points:quad(east,0,fence.side.at(-1),-.04,.04),h:fence.height}]
export function westDoors(scene,light,ground){
 const [X,Z]=yard.at(1,1),y0=ground(X,Z)||0
 const solid=workbench(scene,light,'西ゲートの受電設備',X,Z,14,ground),mesh=workbench(scene,light,'西ゲートの受電設備の網',X,Z,14,ground)
 // 平面の範囲と高さで直方体を置く。
 const put=(k,l,s0,s1,d0,d1,a,b,c,kind)=>{const [x,z]=l.at((s0+s1)/2,(d0+d1)/2);k.box(x,y0+(a+b)/2,z,s1-s0,b-a,d1-d0,l.turn,c,kind)}
 const {w,l,foot,top}=cabinet,box=(...a)=>put(solid,yard,...a)
 // 台。周りの立ち上がりの内側は暗くくぼむ。
 box(-.15,w+.15,-1.1,-.95,-.1,.5,CONCRETE);box(-.15,.05,-.95,l+.3,-.1,.5,CONCRETE);box(w-.05,w+.15,-.95,l+.3,-.1,.5,CONCRETE);box(.05,w-.05,l+.1,l+.3,-.1,.5,CONCRETE)
 box(.05,w-.05,-.95,l+.1,-.1,.06,SEAM)
 // 架台の鋼材と、箱、つばの出た屋根。
 box(.06,w-.06,.06,l-.06,.06,foot-.12,BLACK);box(.02,w-.02,.02,l-.02,foot-.12,foot,STEEL,'鋼板')
 box(0,w,0,l,foot,top,CASE);box(-.1,w+.1,-.1,l+.1,top,top+.1,CASE);box(-.1,w+.1,-.1,-.085,top-.03,top,CASE)
 for(let i=0;i<4;i++){const v=l*(i+.5)/4;box(-.16,-.1,v-.05,v+.05,top+.02,top+.13,CASE)}
 // 北の面は右寄りに1本の継ぎ目。西の面は両開きの扉が続き、上に通気口、中ほどに取っ手。
 box(.72,.735,-.006,0,foot+.03,top-.03,SEAM)
 for(let i=0;i<=4;i++){const v=Math.min(l-.02,Math.max(.005,l*i/4));box(-.007,0,v,v+.015,foot+.03,top-.03,SEAM)}
 box(-.007,0,0,l,foot+.02,foot+.035,SEAM);box(-.007,0,0,l,top-.045,top-.03,SEAM)
 for(let i=0;i<4;i++){
  const v=l*i/4;box(-.012,0,v+.45,v+.8,top-.2,top-.13,SEAM);for(let j=0;j<3;j++)box(-.02,-.012,v+.46,v+.79,top-.195+j*.022,top-.185+j*.022,CASE)
  const h=i%2?v+.1:v+1.1;box(-.03,0,h,h+.05,1.62,1.86,STEEL,'鋼板');box(-.05,-.03,h+.012,h+.038,1.66,1.78,SASH,'鋼板')
 }
 // 箱の西に続く低い台。
 box(-2.45,-.2,1.9,4.9,-.05,.26,CONCRETE)
 // 柵の柱、門の框、錠。
 const post=(q,s,r=.035,h=fence.height+.03)=>put(solid,q,s-r,s+r,-r,r,-.1,h,BLACK)
 for(const s of [...fence.front,...fence.stub])post(north,s);for(const s of fence.side.slice(1))post(east,s)
 const [g0,g1]=fence.gate
 post(north,g0+.09,.028);post(north,g1-.02,.028)
 for(const y of [.52,.92,1.5,fence.height-.03])put(solid,north,g0+.09,g1-.02,-.018,.018,y-.02,y+.02,BLACK)
 put(solid,north,g0-.05,g0+.15,.035,.06,1.09,1.13,SASH,'鋼板');put(solid,north,g0+.02,g0+.08,.05,.075,.98,1.08,0xb09a5c,'鋼板')
 solid.collide(north.at(0),north.at(fence.stub[1]),.08);solid.collide(east.at(0),east.at(fence.side.at(-1)),.08)
 for(const s of [0,w])solid.collide(yard.at(s,-1.1),yard.at(s,l+.3),.2)
 solid.collide(yard.at(0,-1.1),yard.at(w,-1.1),.2)
 // 縦線と、2本ずつ組になる横線。上の端は短く突き出る。
 const t=.0025,span=(q,s0,s1)=>{
  const n=Math.round((s1-s0)/wires.pitch);for(let i=1;i<n;i++){const s=s0+(s1-s0)*i/n;put(mesh,q,s-t,s+t,-t,t,.05,fence.height+.06,BLACK)}
  for(const y of wires.rows)put(mesh,q,s0,s1,t,3*t,y-t,y+t,BLACK)
 }
 for(const [q,k]of [[north,fence.front],[east,fence.side],[north,fence.gate],[north,fence.stub]])for(let i=1;i<k.length;i++)span(q,k[i-1],k[i])
 const near=solid.end(),fine=mesh.end()
 // 34-5。面の法線の外側は d が負になる向きなので、符号を先に調べる。
 const L=Math.hypot(rear.to[0]-rear.from[0],rear.to[1]-rear.from[1]),[cx,cz]=back.at(4),b0=ground(cx,cz)||0
 const sg=(()=>{const p=back.at(4,1);return p[1]>cz?1:-1})()
 const end=workbench(scene,light,'関連施設の東の端の窓',cx,cz,46,ground)
 const wall=(s0,s1,d0,d1,a,b,c,kind)=>{const [x,z]=back.at((s0+s1)/2,sg*(d0+d1)/2);end.box(x,b0+(a+b)/2,z,s1-s0,b-a,d1-d0,back.turn,c,kind)}
 wall(-.1,L+.1,.0,.3,...rear.band,EAVE);wall(-.1,L+.1,.0,.315,rear.band[1],rear.band[1]+.04,STEEL,'鋼板');wall(-.1,L+.1,.0,.31,rear.band[0]-.03,rear.band[0],BLACK)
 for(const [a,b,n]of rear.windows){
  const lo=2.1,hi=3.22;wall(a,b,.01,.03,lo,hi,GLASS,'窓')
  for(let i=0;i<=n;i++){const s=a+(b-a)*i/n;wall(s-.025,s+.025,.01,.08,lo,hi,SASH,'鋼板')}
  for(const y of [lo,hi])wall(a-.025,b+.025,.01,.1,y-.03,y+.03,SASH,'鋼板')
 }
 wall(4.6,5.22,.01,.09,3.04,3.11,LAMP)
 for(const s of [2.62,6.24]){const p=(d)=>{const [x,z]=back.at(s,sg*d);return [x,b0+3.62,z]};end.pipe(p(.3),p(.42),.05,STEEL,'普通',10);end.pipe(p(.42),p(.5),.11,LAMP,'普通',16);wall(s-.1,s+.1,.36,.44,3.46,3.5,STEEL)}
 const far=end.end()
 return {block:(x,z)=>near.block(x,z),update(p){near.update(p);far.update(p);fine.update(p);fine.group.visible&&=Math.hypot(p.x-X,p.z-Z,p.y)<60},groups:[near.group,fine.group,far.group]}
}
