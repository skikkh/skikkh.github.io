// 大屋根リング北のサービス施設（E45、建築物1-4）の近景。案内所・診療所・トイレの棟。
// 正面は公式VR RL-out22、西面は RL-out23 から、同型の縦型案内（0.74×2.11m）と窓（幅1.62m）を物差しにして寸法を求めた。
// 室内は窓越しに見える範囲だけで、奥行5.4mは天井の見え方と誘導灯の位置から決めた。北面は写真が無く、折板だけを続けている。
import {serviceKit,slatBench,frame,line} from './service-kit.js'
import {rows,arrow} from './service-marks.js'
import {infoMark,infoSize} from './ext-w-info-mark.js'
export const front=[241.42,-249.06,.95792,.28703]
export const west=[241.42,-249.06,-.28703,.95792]
// 長椅子の中心 u,z と向き。
export const benches=[[1.82,.95,-.05],[3.41,.95,-.05],[4.92,.8,-.05]]
export const westBenches=[[-2.7,.45,0],[-.8,.45,0]]
const L=28.56,D=47.8,steel=0x4a4d57,edge=0x17181d,frameGray=0xa9a19b
const panes=[[4.035,5.665],[11.68,13.295],[13.555,15.17]],side=[-11.246,-9.371,-7.496,-5.621,-3.746].map(u=>[u,u+1.62]).concat([[-16.88,-15.26]])
const sill=.912,head=2.604
function prints(b){
  const C={},ink='#3b3e49'
  C.toilet=b.cell(490,458,(c,w,h)=>{
    c.fillStyle='#17191e';c.fillRect(0,0,w,h);c.fillStyle='#e8e9ee'
    const man=x=>{c.beginPath();c.arc(x,96,19,0,7);c.fill();c.beginPath();c.moveTo(x-46,136);c.quadraticCurveTo(x-46,122,x-30,122);c.lineTo(x+30,122);c.quadraticCurveTo(x+46,122,x+46,136);c.lineTo(x+46,240);c.lineTo(x+30,240);c.lineTo(x+30,382);c.lineTo(x+4,382);c.lineTo(x+4,262);c.lineTo(x-4,262);c.lineTo(x-4,382);c.lineTo(x-30,382);c.lineTo(x-30,240);c.lineTo(x-46,240);c.closePath();c.fill()}
    const woman=x=>{c.beginPath();c.arc(x,96,19,0,7);c.fill();c.beginPath();c.moveTo(x-22,122);c.lineTo(x+22,122);c.lineTo(x+48,216);c.lineTo(x+34,222);c.lineTo(x+24,186);c.lineTo(x+42,286);c.lineTo(x+20,286);c.lineTo(x+20,382);c.lineTo(x-20,382);c.lineTo(x-20,286);c.lineTo(x-42,286);c.lineTo(x-24,186);c.lineTo(x-34,222);c.lineTo(x-48,216);c.closePath();c.fill()}
    man(92);woman(258);c.strokeStyle='#e8e9ee';c.lineWidth=11;c.beginPath();c.moveTo(352,232);c.lineTo(462,232);c.moveTo(420,186);c.lineTo(464,232);c.lineTo(420,278);c.stroke()
  })
  // 紙を1枚ずつ留めた手作りの看板。見出しは2枚、下の2段は6枚。
  C.map=b.cell(1620,1213,(c,w,h)=>{
    const sheet=(x,y,a,t)=>{c.fillStyle='#d9dade';c.fillRect(x,y,a,t);c.strokeStyle='#aeb0b8';c.lineWidth=4;c.strokeRect(x+2,y+2,a-4,t-4)}
    c.fillStyle='rgba(120,122,132,.55)';c.fillRect(0,0,w,h)
    sheet(0,0,676,446);sheet(684,0,936,446)
    ;[...'公式'].forEach((t,i)=>line(c,t,190+i*310,235,300,'#8d2b3d',{weight:500}));[...'MAP'].forEach((t,i)=>line(c,t,860+i*300,235,300,'#8d2b3d',{weight:500}))
    ;['販売200円','09～21時'].forEach((s,k)=>[...s].forEach((t,i)=>{const x=i*271;sheet(x+4,474+k*374,254,348);line(c,t,x+131,650+k*374,225,ink,{weight:500})}))
  },.62)
  C.ver=b.cell(870,335,(c,w,h)=>{c.fillStyle='#dcdde2';c.fillRect(0,0,w,h);c.strokeStyle='#aeb0b8';c.lineWidth=4;c.strokeRect(2,2,528,h-4);c.strokeRect(534,2,w-536,h-4);line(c,'Ver.',290,176,250,ink,{weight:500});line(c,'2',690,176,250,ink,{weight:500})},.6)
  // 扉脇の黒い盤。手の図と白い四角は見えるが、文字は判読できない。
  C.panel=b.cell(300,440,(c,w,h)=>{
    c.fillStyle='#17191f';c.fillRect(0,0,w,h);c.fillStyle='#c9ccd2';c.fillRect(56,72,40,9);c.fillRect(190,18,88,86);c.fillRect(170,342,102,72)
    c.fillStyle='#20232b';c.beginPath();c.arc(234,52,18,0,7);c.fill();c.fillRect(208,74,52,10);rows(c,184,364,76,2,20,{t:7,color:'#4a4e58'})
    c.fillStyle='#b9bdc4';c.beginPath();c.ellipse(150,190,24,34,.3,0,7);c.fill();c.fillRect(132,214,44,64);c.fillRect(62,356,12,46);c.fillRect(82,356,8,46)
  })
  C.exit=b.cell(120,100,(c,w,h)=>{c.fillStyle='#3fd08a';c.fillRect(0,0,w,h);c.fillStyle='#eafff4';c.fillRect(66,12,42,76);c.fillStyle='#0f8a55';c.beginPath();c.arc(48,28,9,0,7);c.fill();c.lineWidth=11;c.strokeStyle='#0f8a55';c.beginPath();c.moveTo(48,42);c.lineTo(40,62);c.lineTo(22,82);c.moveTo(40,62);c.lineTo(60,84);c.stroke()})
  // 折戸の白い印。
  C.info=b.cell(...infoSize,infoMark,.7)
  const note=(w,h,parts)=>b.cell(w,h,c=>{for(const [y,t,hex,n]of parts){c.fillStyle=hex;c.fillRect(0,y,w,t);if(n)rows(c,w*.1,y+t*.14,w*.8,n,t*.74/n,{t:Math.max(3,w*.018),color:'#8d8f97'})}})
  C.n1=note(240,1000,[[0,215,'#d9dadf',4],[225,200,'#d3d4d8',4],[430,30,'#4f525a',0],[470,120,'#55585f',0],[620,120,'#c9cbd0',3],[760,120,'#dfe0e4',2]])
  C.n2=note(230,1080,[[0,235,'#d9dadf',4],[245,150,'#d3cfd0',3],[430,310,'#dcdde2',6],[750,330,'#e0e2ea',0]])
  C.n3=note(230,1100,[[0,225,'#dcdde2',4],[232,650,'#d5d7de',12],[890,205,'#d9dedd',3]])
  C.arrow=b.cell(60,60,c=>{c.fillStyle='#a7abb4';c.fillRect(4,4,52,52);c.fillStyle='#4a4d57';arrow(c,14,30,32,22,true)})
  return C
}
// 仮の外壁（赤や灰色）の縦の面と、鼻隠しの下の段を外す。屋根は残す。
function strip(meshes){
  const g=meshes.find(m=>m.userData.label==='3-1-0')?.geometry;if(!g?.index)return false
  const I=g.index.array,p=g.attributes.position,[ox,oz,rx,rz]=front,hit=[]
  const at=i=>{const x=p.getX(i)-ox,z=p.getZ(i)-oz;return [x*rx+z*rz,p.getY(i),z*rx-x*rz]}
  for(let j=0;j<I.length;j+=3){
    const q=[at(I[j]),at(I[j+1]),at(I[j+2])]
    if(!q.every(([u,y,z])=>u>-.25&&u<29.75&&z>-48.2&&z<1.2&&y<4.6))continue
    const flat=Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]))
    if(flat>.35||q.every(v=>Math.abs(v[1]-3.01)<.03))hit.push(j)
  }
  if(hit.length<8)return false
  for(const j of hit)I[j+1]=I[j+2]=I[j]
  g.index.needsUpdate=true;return true
}
// 穴のある折板の壁。穴は [左,右,下,上]。
function wall(b,l,r,y,h,z,holes,hex){
  let u=l
  for(const [p,q,d,t]of [...holes].sort((m,n)=>m[0]-n[0])){
    if(p-u>.005)b.ribs.panel(u,p,y,h,z,hex)
    if(d-y>.005)b.ribs.panel(p,q,y,d,z,hex)
    if(h-t>.005)b.ribs.panel(p,q,t,h,z,hex)
    u=q
  }
  if(r-u>.005)b.ribs.panel(u,r,y,h,z,hex)
}
function sash(b,l,r){
  const {skin:s}=b,k=0x111216,m=(l+r)/2,w=.065
  s.box(l,r,sill,sill+w,-.09,.035,k);s.box(l,r,head-w,head,-.09,.035,k);s.box(l,l+w,sill+w,head-w,-.09,.035,k);s.box(r-w,r,sill+w,head-w,-.09,.035,k)
  s.box(m-.04,m+.04,sill+w,head-w,-.06,.0,k)
  b.glass(l+w,m-.04,sill+w,head-w,-.055,{mirror:.42,film:.05,tint:0x4c4a48});b.glass(m+.04,r-w,sill+w,head-w,-.035,{mirror:.42,film:.05,tint:0x4c4a48})
}
function room(b,l,r,depth,wallHex,day,night,ceil=[.95,1.15]){
  const {room:q,on}=b
  on(day,night);q.panel(l,r,.02,2.62,-depth,wallHex,[.7,.7,1,1]);q.side(l,.02,2.62,-depth,-.1,wallHex,[.7,.7,1,1]);q.side(r,.02,2.62,-depth,-.1,wallHex,[.7,.7,1,1])
  on(day*.6,night*.7,1);q.slab(l,r,.02,-depth,-.1,0x807c78);on(...ceil);q.slab(l,r,2.62,-depth,-.1,0xd6d3bd)
}
export function northRooms(meshes,light,mobile){
  const F=frame(...front),W=frame(...west),b=serviceKit(meshes,light,'北サービス施設',F,{kind:5,size:1700,mobile}),{skin:s,ribs,room:q,glass,print,on}=b,C=prints(b)
  const open=strip(meshes);if(!open)return
  const doors=[7.8,8.89],fold=[19.19,28.47,0,2.8]
  // 正面。軒は0.9m前へ出て、鼻隠しも同じ折板。
  wall(b,0,L,.02,2.97,0,[...panes.map(([l,r])=>[l,r,sill,head]),[...doors,.02,2.2],fold],steel)
  ribs.panel(-.33,L+.03,3.135,4.46,.9,0x575b66)
  const cap=(p,r,z)=>s.box(p,r,4.44,4.475,z-.16,z+.01,0x3b3d46)
  cap(-.33,L+.03,.9);s.panel(-.33,L+.03,3.11,3.137,.902,0x2a2b32)
  s.quad(b.P(-.33,3.12,.9),b.P(L+.03,3.12,.9),b.P(L+.03,2.96,0),b.P(-.33,2.96,0),edge);s.quad(b.P(L+.03,4.46,.9),b.P(-.33,4.46,.9),b.P(-.33,4.2,0),b.P(L+.03,4.2,0),0x33353d)
  ribs.quad(b.P(L+.03,3.12,.9),b.P(L+.03,3.12,-.02),b.P(L+.03,4.46,-.02),b.P(L+.03,4.46,.9),steel)
  s.box(0,L,.0,.05,-.02,.012,0x2a2c33)
  // 東面は庇より上だけ。庇から下の壁と入口は visitor-ring-north.js。北面は写真が無く、同じ折板を屋根の縁まで続ける。
  ribs.quad(b.P(L+.014,2.98,.9),b.P(L+.014,2.98,-D),b.P(L+.014,4.46,-D),b.P(L+.014,4.46,.9),steel);ribs.quad(b.P(L,.02,-D),b.P(0,.02,-D),b.P(0,4.46,-D),b.P(L,4.46,-D),steel)
  s.box(L-.16,L+.024,4.44,4.475,-D,0,0x3b3d46);s.box(0,L,4.44,4.475,-D-.01,-D+.16,0x3b3d46)
  // 平らな鋼の扉、取っ手、カードの読取り。
  s.panel(doors[0],doors[1],.02,2.2,-.025,0x3c424d);for(const [l,r,y,h]of [[doors[0]-.025,doors[0],.02,2.225],[doors[1],doors[1]+.025,.02,2.225],[doors[0],doors[1],2.2,2.225]])s.box(l,r,y,h,-.04,.012,0x2b2f38)
  s.box(8.66,8.78,1.01,1.04,.0,.045,0xb4b7bd);s.box(8.74,8.79,.95,1.1,-.02,.012,0x9a9da4);s.box(9,9.17,1.0,1.19,0,.035,0x7f838b);s.box(9.02,9.15,1.02,1.17,.03,.04,0x15161a)
  // 縦樋3本。足元は手前へ曲がる。
  for(const u of [9.565,18.04,28.6])s.tube([[u,2.98,.07],[u,.2,.07],[u,.1,.1],[u,.07,.22]],.036,0x202127,8)
  for(const [l,r]of panes)sash(b,l,r)
  room(b,.12,7.6,5.4,0x6e655c,.42,.75);room(b,9.8,18.9,5.4,0x6e655c,.42,.75);on(1.7,1.6,2);for(const u of [4.75,14.6])q.box(u-.14,u+.14,2.6,2.615,-2.6,-2.4,0xfff6da)
  // 折戸16枚。枠と縦桟、下の鋼板、中央の突合せ。
  const [a,z]=fold,p=(z-a-.12)/16,gray=frameGray
  s.box(a,z,2.72,2.8,-.1,.03,gray);s.box(a,a+.06,.02,2.72,-.1,.03,gray);s.box(z-.06,z,.02,2.72,-.1,.03,gray);s.box(a,z,.0,.03,-.1,.03,0x55524f)
  for(let i=0;i<16;i++){
    const l=a+.06+i*p,r=l+p,w=.055,t=.0
    s.box(l+.008,l+w,.03,2.72,-.06,t,gray);s.box(r-w,r-.008,.03,2.72,-.06,t,gray);s.box(l+w,r-w,2.62,2.72,-.06,t-.002,gray);s.box(l+w,r-w,.03,.405,-.055,t-.008,0xb0a8a2)
    s.panel(l-.008,l+.008,.03,2.72,-.05,0x1b1b1e);s.box(l+.004,l+.022,.06,.36,-.01,.02,0x5b5855)
    glass(l+w,r-w,.405,2.62,-.03,{mirror:.62,film:.05,tint:0x6e6b6a})
  }
  for(const y of [1.02,1.1])s.box(23.68,23.8,y-.014,y+.014,.0,.045,0xb9babd)
  // 折戸の奥。灰色の壁と誘導灯、青い籠の棚、黒い機器の載る台。
  room(b,19.05,28.5,5.4,0x9b948f,.72,.95,[.5,.95]);on(1.15,1.2);print(C.exit,[26.85,27.11,2.39,2.6,-5.37],{outside:false})
  on(.55,.8);for(let i=0;i<5;i++)q.box(19.42,19.86,.42+i*.17,.55+i*.17,-1.15,-.75,0x3f6f93);q.box(19.4,19.88,.02,.4,-1.2,-.72,0x24262c)
  q.box(20.55,21.35,.02,1.0,-2.6,-1.9,0x26262b);q.box(20.5,21.4,1.0,1.05,-2.65,-1.85,0xc9c9cc);q.box(20.7,21.2,1.12,1.56,-2.35,-2.28,0x17171b)
  q.box(22.1,22.9,.02,1.45,-4.4,-3.8,0x4a4745);q.box(23.4,25.2,.02,.72,-3.9,-3.2,0x34343a);q.box(27.2,28.2,.02,.8,-4.2,-3.6,0x3a3b40);on(.25,.3);q.panel(25.75,26.35,.75,2.05,-5.36,0x23262b);q.panel(26.5,27.05,.75,2.05,-5.36,0x23262b)
  // 掲示。内側の紙と白い印。
  on(.86,.72);const inside={outside:false}
  // 印と左端の紙は、RL-out22 では7枚目と8枚目の硝子の中央に収まる。
  print(C.n1,[23.362,23.725,.83,2.326,-.045],inside);print(C.n2,[23.915,24.25,.571,2.193,-.045],inside);print(C.n3,[24.47,24.805,.802,2.447,-.045],inside)
  print(C.info,[22.791,23.151,.769,2.459,-.02]);on(1,.9,2);q.box(21.865,21.89,1.27,1.844,-.02,.0,0xe9e9ea)
  on(.84,.6);print(C.toilet,[15.258,16.236,1.309,2.225,.03]);print(C.map,[16.39,18.01,1.206,2.419,.035]);print(C.ver,[18.121,18.99,1.955,2.29,.03]);print(C.arrow,[.302,.471,2.365,2.531,.03])
  print(C.panel,[18.31,18.918,.978,1.866,.085]);s.box(18.305,18.923,.973,1.871,0,.082,0x1a1c22);s.box(15.253,16.241,1.304,2.23,0,.026,0x1a1c20)
  s.box(18.357,18.505,2.563,2.8,0,.16,0x1b1c21)
  // 貼り紙の下の白い箱はAEDの箱で、ext-common-q-aed.js が置く。
  for(const [u,v,t]of benches)slatBench(s,u,v,t,{wood:0x7d5638})
  // 東の角に見える薄い庇は東面の庇の先（壁から1.394m）。灯の腕と電線だけを足す。
  s.tube([[L+.04,3.95,.5],[L+.8,3.02,.3]],.014,0x24262c,6);s.box(L+.02,L+.14,3.88,4,.42,.56,0xd4d6db)
  // 西面。窓5連と1つ、縦樋。軒は0.35mほど出る。
  b.aim(W)
  const plain=-20.65
  wall(b,plain,0,.02,2.97,0,side.map(([l,r])=>[l,r,sill,head]),steel);ribs.panel(plain,.9,3.05,4.46,.35,0x575b66);cap(-D,.9,.35)
  s.quad(b.P(-D,3.05,.35),b.P(0,3.05,.35),b.P(0,2.96,0),b.P(-D,2.96,0),edge);s.quad(b.P(.9,4.46,.35),b.P(-D,4.46,.35),b.P(-D,4.2,0),b.P(.9,4.2,0),0x33353d)
  for(const [l,r]of side)sash(b,l,r)

  // u=-20.65 から北は軒の先まで張り出した平らな板。その前に両開きの収納。
  s.panel(-D,plain,.02,4.46,.35,steel);s.side(plain,.02,3.05,0,.35,steel)
  s.box(-23.45,-21.65,.04,2.34,.36,.75,0x4d515a);s.box(-23.45,-21.65,2.34,2.37,.36,.78,edge);s.box(-22.557,-22.543,.06,2.32,.75,.752,edge);for(const u of [-22.61,-22.49])s.box(u-.012,u+.012,1.05,1.25,.75,.785,0xb4b7bd)
  // 丈の違う箱が2つと低い手すり。右の壁の前に、ふたの張り出した縦長の機械。
  s.box(-26.2,-25.4,.03,1.8,.36,.85,steel);s.box(-26.23,-25.37,1.8,1.84,.36,.89,edge);s.box(-27,-26.28,.03,1.06,.36,.85,steel);s.box(-27.03,-26.25,1.06,1.1,.36,.88,edge)
  s.tube([[-25.34,.84,.8],[-25.17,.84,.8],[-25.17,.02,.8]],.02,0xb4b7bd,8)
  s.box(-18.2,-17.69,.03,1.88,.05,.68,steel);s.box(-18.23,-17.66,1.88,1.96,.03,.74,edge);s.box(-18.2,-17.69,1.03,1.045,.68,.683,edge)
  s.tube([[-17.4,.5,.66],[-17.21,.5,.66],[-17.21,.02,.66]],.02,0xb4b7bd,8)
  // 窓の下の室外機。
  s.box(-16.49,-15.6,.06,.5,.3,.68,0xd4cfd6);s.box(-16.44,-16.0,.1,.46,.68,.684,0x7f838b);for(let i=1;i<6;i++)s.box(-16.44,-16.0,.1+i*.06,.106+i*.06,.684,.69,0xd4cfd6);for(const u of [-16.4,-15.72])s.box(u,u+.05,.0,.06,.3,.68,edge)
  // 壁から離れて立つ低い流し台。蛇口3つ。
  for(const u of [-18.6,-16.76])for(const v of [4.93,5.45])s.box(u,u+.05,.0,.53,v,v+.05,0x7f838b)
  s.box(-18.62,-16.69,.53,.59,4.9,5.53,0xb4b7bd);s.box(-18.5,-16.8,.12,.15,5,5.45,0x7f838b)
  for(const u of [-18.3,-17.7,-17.08])s.tube([[u,.59,5.02],[u,.76,5.02],[u,.78,5.1],[u,.72,5.16]],.016,0xb4b7bd,8)
  for(const u of [-1.78,-15.01])s.tube([[u,2.98,.07],[u,.2,.07],[u,.07,.2]],.036,0x202127,8)
  room(b,-11.6,-5.6,4,0x6e655c,.42,.75);room(b,-17.2,-14.9,3,0x9a958b,.6,.85);on(1.7,1.6,2);for(const u of [-10.6,-8.8,-6.9])q.box(u-.55,u+.55,2.595,2.612,-1.9,-1.78,0xf4f8ff)
  for(const [u,v,t]of westBenches)slatBench(s,u,v,t,{wood:0x7d5638})
  b.done()
}
