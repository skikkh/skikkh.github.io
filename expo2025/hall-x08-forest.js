// X08 森の集会所（棟50）。旧校舎の木柱と亜鉛めっきの鉄骨、赤いラチス梁、木の椅子と大型画面。
// 北端の折返し階段から、東側と南側を回る2階の外部通路まで。公式の動線図（平面図8頁）で来場者の経路。
// 柱・梁・屋根と入口の硝子は既存外装と event-walls.js のものを使い、不透明な壁と手すり板だけを外す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {K,builder,plates,materials,displayMaterial,cutOpenings} from './hall-x08-kit.js'
import {fixedPrint} from './static-memory.js'

// r は南向き、q は西向き。室は r4.14〜17.01 × q3.66〜11.06。柱間1.82m（動線図8頁と既存の西面7区画）。
const c=.20116687880864817,s=.9795569850041327,r0=-35.31530732178766,q0=20.350477649096423
export const place=(r,y,q)=>[(r+r0)*c-(q+q0)*s,y,(r+r0)*s+(q+q0)*c]
export const local=(x,z)=>[x*c+z*s-r0,z*c-x*s-q0]
const FLOOR=.02,axes=[4.2,6.02,7.84,9.66,11.48,13.31,15.13,16.95],north=[4.3,5.55,7.4,9.2]
// 2階・踊り場・その上の床。既存外装の床面へ15mmの仕上げを重ねた高さ。段は写真で数えた13・10段。
const F2=3.835,LAND=2.265,DECK=4.905,GO=.2867,GLASS=1.1
const up1=[4.55,(LAND-FLOOR)/13],up2=[7.56,(F2-LAND)/10],up3=[4.63,(DECK-F2)/7]
const zinc=[.44,.465,.475],red=[.20,.040,.028],old=[.27,.185,.115],dim=[.17,.105,.066],oak=[.44,.165,.050],white=[.60,.61,.58]
const green=[.30,.365,.275],worn=[.175,.098,.070],pale=[.56,.37,.19],board=[.50,.335,.215],plank=[.56,.43,.265],tread=[.125,.082,.056],lamp=[1.5,1.32,1.02],glassy=[1,1,1]
const roof=q=>q>6.04?8.70-(q-6.04)*.2391:8.70-(6.04-q)*.2395

// 椅子の置き方は写真の列（画面へ向けた6列、壁側と中央寄りに通り道）。わずかな乱れは固定値。
export const chairs=[]
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 if(i===5&&j===5)continue
 const a=Math.sin(i*12.9+j*78.2)*.5,b=Math.sin(i*39.3+j*11.1)*.5
 chairs.push([6.9+i*1.04+a*.16,4.95+j*.86+b*.12,a*.22])
}
function chair(){
 const b=builder((u,y,d)=>[u,y,d]),{box,beam,tube}=b
 for(const d of [-.17,.17]){
  box(K.timber,oak,-.20,.20,0,.04,d-.02,d+.02,.2)
  beam(K.timber,oak,[.17,.03,d],[.215,.79,d],.032,.045,1.2);box(K.timber,oak,-.165,-.125,.03,.41,d-.016,d+.016,1.4)
  box(K.timber,oak,-.16,.19,.365,.405,d-.014,d+.014,.3)
 }
 box(K.timber,oak.map(x=>x*1.08),-.20,.165,.41,.432,-.19,.19,.5)
 box(K.timber,oak,.198,.216,.66,.775,-.155,.155,2.3)
 tube(K.steel,[.5,.36,.10],[-.02,.10,-.17],[-.02,.10,.17],.008,6)
 return b.geometry()
}

function room(b,pl){
 const {face,box,beam,tube}=b
 face(K.slab,[.46,.455,.435],[[4.16,FLOOR,3.68],[16.99,FLOOR,3.68],[16.99,FLOOR,11.0],[4.16,FLOOR,11.0]])
 // 柱。古い木柱の内側に鉄骨を抱かせる。
 for(const r of axes)for(const [q,e] of [[3.86,1],[10.82,-1]]){
  const o=q-e*.13
  if(e>0)box(K.timber,dim,r-.06,r+.06,FLOOR,7.95,o-.06,o+.05,1.1+r*.03%1)
  for(const x of [-.065,.055])box(K.steel,zinc,r+x,r+x+.010,FLOOR,3.93,q-.08,q+.08)
  box(K.steel,zinc,r-.055,r+.055,FLOOR,3.93,q-.005,q+.005)
 }
 for(const q of north){
  for(const x of [-.075,.065])box(K.steel,zinc,4.20,4.36,FLOOR,3.93,q+x,q+x+.010)
  box(K.steel,zinc,4.275,4.285,FLOOR,3.93,q-.065,q+.065)
 }
 // 鉄骨の横架材と足元の枠
 for(const [q,e] of [[3.78,3.94],[10.74,10.9]]){box(K.steel,zinc,4.2,16.95,3.73,3.93,q,e);box(K.steel,zinc,q<5?5:4.2,16.95,FLOOR,FLOOR+.10,q+.02,e-.02)}
 box(K.steel,zinc,4.2,4.36,3.73,3.93,3.8,10.9);box(K.steel,zinc,4.2,4.34,FLOOR,FLOOR+.10,3.8,10.9)
 // 1階東側の古い引違い窓。下は白い板、上は細かい桟。北端の1間は引戸を開けた出入口。
 for(let i=1;i<axes.length-1;i++){
  const a=axes[i]+.07,z=axes[i+1]-.07,q=3.70
  for(const [y,t] of [[.80,.90],[1.58,1.67],[2.70,2.80]])box(K.timber,old,a,z,y,t,q-.03,q+.05,.2+i*.09)
  box(K.frost,white,a,z,.90,1.58,q-.01,q+.012)
  for(let j=0;j<=5;j++){const r=a+(z-a)*j/5;box(K.timber,old,r-.013,r+.013,1.67,2.70,q-.012,q+.024,1.3)}
 }
 // 赤いラチス梁。上に古い木の梁、束を添える。下端に線状の灯り。
 const p=3.98,t=10.7,low=3.93,high=4.47
 for(const r of axes.slice(1,-1)){
  for(const x of [-.055,.015]){box(K.red,red,r+x,r+x+.04,low,low+.075,p,t);box(K.red,red,r+x,r+x+.04,high-.075,high,p,t)}
  const n=16;for(let i=0;i<n;i++){const u=p+(t-p)*i/n,v=p+(t-p)*(i+1)/n;beam(K.red,red,[r,i%2?high-.04:low+.04,u],[r,i%2?low+.04:high-.04,v],.05,.045)}
  box(K.timber,dim,r-.065,r+.065,high+.01,high+.20,p-.2,t+.2,2.3)
  for(const q of [5.5,7.36,9.22])box(K.timber,old,r-.085,r+.085,low-.08,high+.36,q-.075,q+.075,1.4)
  for(const [e,f] of [[4.3,7.1],[7.6,10.4]]){box(K.lamp,[1.5,1.32,1.02],r-.02,r+.02,low-.035,low-.012,e,f);box(K.steel,[.62,.62,.6],r-.03,r+.03,low-.012,low,e,f)}
 }
 // 屋根裏。合板の下地に木の垂木と赤い母屋、細い筋かい。
 for(const [e,f] of [[3.7,6.04],[6.04,11.0]]){
  const y=q=>roof(q)-.10
  face(K.plaster,[.56,.43,.265],[[4.18,y(e),e],[16.97,y(e),e],[16.97,y(f),f],[4.18,y(f),f]])
  for(let r=4.2;r<17;r+=.607)beam(K.timber,old,[r,y(e)-.05,e],[r,y(f)-.05,f],.045,.09,2.1+r*.07%.8)
  for(let q=e+.35;q<f;q+=.92)for(const x of [-.025,.012])box(K.red,red,4.2,16.95,y(q)-.20,y(q)-.105,q+x,q+x+.014)
  for(let i=1;i<6;i+=2)for(const [m,n] of [[axes[i],axes[i+1]],[axes[i+1],axes[i]]])tube(K.red,red,[m,y(e)-.22,e+.1],[n,y(f)-.22,f-.1],.012,5)
 }
 for(const r of axes.slice(1,-1)){beam(K.timber,dim,[r,high+.3,6.04],[r,roof(6.04)-.2,6.04],.13,.13,1.2);for(const q of [4.9,7.4,8.9])beam(K.timber,dim,[r,high+.2,q],[r,roof(q)-.2,q],.10,.10,1.5)}
 // 北の硝子の前のキャスター台付き大型画面と、脇の案内、柱形の音響
 {
  const r=5.05,q=6.45,y=1.14
  box(K.black,[.014,.014,.015],r-.03,r+.03,y,y+1.12,q-.97,q+.97)
  pl.add(3,[[r+.032,y+.02,q+.95],[r+.032,y+.02,q-.95],[r+.032,y+1.10,q-.95],[r+.032,y+1.10,q+.95]],[0,0,960,540],1024)
  box(K.black,[.02,.02,.021],r-.09,r-.02,FLOOR+.10,y+.1,q-.20,q+.20)
  for(const e of [-.42,.42]){beam(K.black,[.035,.035,.036],[r-.30,FLOOR+.09,q+e*.8],[r+.42,FLOOR+.09,q+e],.05,.045);for(const x of [-.30,.42])tube(K.black,[.02,.02,.02],[r+x,FLOOR+.035,q+e*(x<0?.8:1)-.018],[r+x,FLOOR+.035,q+e*(x<0?.8:1)+.018],.035,10)}
  box(K.black,[.035,.035,.036],r-.12,r-.06,FLOOR+.07,FLOOR+.12,q-.4,q+.4)
  tube(K.steel,[.6,.6,.59],[5.0,FLOOR,4.95],[5.0,FLOOR+.018,4.95],.14,16);tube(K.steel,[.6,.6,.59],[5.0,FLOOR,4.95],[5.0,1.16,4.95],.010,6)
  box(K.timber,[.35,.26,.16],4.985,5.0,1.14,1.40,4.86,5.04);pl.add(1,[[5.004,1.155,5.025],[5.004,1.155,4.875],[5.004,1.385,4.875],[5.004,1.385,5.025]],[0,560,150,230],1024)
  box(K.black,[.016,.016,.017],5.35,5.72,FLOOR,FLOOR+.62,10.02,10.38);box(K.black,[.016,.016,.017],5.49,5.57,FLOOR+.62,FLOOR+2.02,10.16,10.24)
 }
}
// 既存外装のうち、ここで作り直す柱・梁・床・段・手すりの面を外す。屋根と、西面の窓まわりの柱は残す。
function openShell(meshes){
 const g=meshes.find(m=>m.userData.label==='3-50-0')?.geometry
 if(!g?.index)return 0
 const p=g.attributes.position,ix=g.index.array
 let gone=0
 for(let j=0;j<ix.length;j+=3){
  const t=[0,1,2].map(i=>{const k=ix[j+i],[r,q]=local(p.getX(k),p.getZ(k));return [r,p.getY(k),q]})
  const lo=[0,1,2].map(k=>Math.min(...t.map(v=>v[k]))),hi=[0,1,2].map(k=>Math.max(...t.map(v=>v[k])))
  if(lo[1]<-.05||lo[0]<.48||hi[0]>22.73||lo[2]<1||hi[2]>11.08)continue
  const gable=hi[0]<.64||lo[0]>22.57,west=lo[2]>10.9&&hi[0]>4.16&&lo[0]<16.99
  if(west?lo[1]>7.03&&hi[1]<7.35:hi[1]<(gable?8.72:7.35)){ix[j+1]=ix[j+2]=ix[j];gone++}
 }
 g.index.needsUpdate=true
 // 屋根まで続く壁は、硝子と建具を入れる範囲だけ切る。
 return gone+cutOpenings(meshes,[
  {axis:2,at:3.66,a:[4.26,16.89],b:[.0,8.25],tol:.02},
  {axis:0,at:4.14,a:[.0,8.75],b:[3.78,10.94],tol:.02},
  {axis:0,at:17.01,a:[3.60,8.75],b:[6.47,10.94],tol:.02},{axis:0,at:17.01,a:[3.60,8.75],b:[3.66,3.83],tol:.02},{axis:0,at:17.01,a:[7.21,8.75],b:[3.83,6.47],tol:.02}
 ],(x,y,z)=>{const [r,q]=local(x,z);return [r,y,q]},m=>m.userData.label==='3-50-0')
}

// 緑の塗装が残る古い建具。左右2枚、縦3つ割り。cells は [下,上,種類] で、0 は透明、1 は白い板、2 は板戸の腰。
function sashes(b,a,z,cells,m){
 const {box}=b,w=(z-a)/2,q=3.665
 for(let s=0;s<2;s++){
  const l=a+w*s+.004,r=l+w-.008,o=q+(s?.012:-.012),y0=cells[0][0]-.05,y1=cells.at(-1)[1]+.05
  for(const [x,t] of [[l,.052],[r-.052,.052]])box(K.timber,green,x,x+t,y0,y1,o-.018,o+.018,1+m,'yY')
  for(let j=1;j<3;j++){const x=l+.052+(r-l-.104)*j/3;box(K.timber,green,x-.011,x+.011,y0,y1,o-.013,o+.013,1+m,'yY')}
  for(const y of [y0,...cells.map(c=>c[1])])box(K.timber,green,l+.05,r-.05,y,y+.05,o-.017,o+.017,.1+m,'uU')
  for(const [y,t,k] of cells)if(k)box(k>1?K.timber:K.frost,k>1?green:white,l+.05,r-.05,y+.05,t,o-.005,o+.005,1.4+m,'uUyY')
 }
}
// 段。踏板の先は25mm出し、裏からも段の形が見える。
function flight(b,r0,r1,q0,dir,y0,rise,n){
 const {box,face,beam}=b
 for(let k=0;k<=n;k++){
  const q=q0+dir*GO*k,y=y0+rise*(k+1),s=[q-dir*.025,q+dir*GO].sort((a,b)=>a-b)
  face(K.timber,tread.map(v=>v*(.92+.14*(k%3))),[[r0,y-rise,q],[r1,y-rise,q],[r1,y-.03,q],[r0,y-.03,q]],.2+k*.05)
  if(k<n)box(K.timber,tread.map(v=>v*(1.25+.12*(k%2))),r0,r1,y-.036,y,s[0],s[1],.1+k*.07,'uU')
 }
 const e=q0+dir*GO*n,t=y0+rise*n
 for(const r of [r0-.022,r1+.022])beam(K.timber,old,[r,y0+rise*.35,q0-dir*.06],[r,t+rise*.45,e],.044,.30,2.3)
}
// 自立した硝子の手すり。上に細い金物、足元に溝形の金物。
function balustrade(b,g,p,q){
 const at=(v,h)=>[v[0],v[1]+h,v[2]]
 g.face(0,[.80,1,.93],[at(p,.03),at(q,.03),at(q,GLASS-.01),at(p,GLASS-.01)])
 b.beam(K.steel,[.60,.62,.62],at(p,GLASS),at(q,GLASS),.030,.022);b.beam(K.steel,zinc,at(p,-.012),at(q,-.012),.055,.085)
}

// 外周と階段の脇の柱、桁。位置と太さは既存外装のまま、古材とめっき鋼で作り直す。
function frame(b){
 const {box,beam}=b,e=.004,tones=[old,worn,[.235,.150,.098],[.31,.205,.125]]
 let n=0
 const post=(r,q,y=-.03,t=7.06,tone)=>{n++;box(K.timber,tone??tones[(n*7)%4],r-.068,r+.068,y,t,q-.068,q+.068,1.05+n*.13%.85,'yY')}
 const metal=(a,z,p,q,y,t)=>box(K.steel,zinc,a-e,z+e,y,t,p-e,q+e,0,'yY')
 for(const r of [.56,2.38,4.20,6.03,7.85,9.67,11.49,13.31,15.13,16.95,18.78,20.60,22.65])post(r,1.08)
 for(const a of [6.09,7.69,7.91,9.51,9.73,11.33,11.55,13.15,13.37,14.97])metal(a,a+.10,1.02,1.14,0,7.04)
 for(const [q,y,t] of [[1.99,3.82,7.18],[2.85,-.03,3.56],[3.72,-.03,7.18],[4.65,-.03,7.18],[5.57,.07,3.46],[6.49,3.92,7.08],[7.36,.07,7.08],[8.28,.07,7.08],[9.64,-.03,7.18],[11,-.03,7.18]])post(.56,q,y,t)
 for(const [q,y,t] of [[4.71,.07,7.08],[5.41,.07,3.46],[5.63,.07,3.46],[6.33,3.92,7.08],[6.55,3.92,7.08],[7.20,.07,7.08],[7.42,.07,7.08],[8.12,.07,7.08],[8.34,.07,7.08],[9.48,.07,7.08]])metal(.50,.62,q,q+.10,y,t)
 for(const [q,y] of [[2.01,3.82],[3.79,-.03],[5.625,.07],[7.46,.07],[9.29,.07],[11,-.03]])post(22.65,q,y,7.1)
 for(const q of [3.85,5.465,5.685,7.30,7.52,9.13,9.35,10.84])metal(22.59,22.71,q,q+.10,.07,7.06)
 for(const [r,y] of [[1.49,3.04],[3.27,3.04],[18.77,-.03],[20.60,-.03]])post(r,11,y)
 for(const [q,t] of [[7.36,3.56],[3.72,7.06]])post(18.77,q,-.03,t)
 // 二本の階段の間に並ぶ柱。手前の一本は新しい材。
 for(const [q,t] of [[3.72,3.56],[4.65,7.18],[5.575,3.56],[6.49,5.85],[7.36,7.18],[8.28,7.18],[9.64,2.05]])post(2.38,q,-.03,t,q===4.65?[.40,.195,.085]:undefined)
 // 桁と、2階の床の小口。東の下段は古い梁、その上に新しい床梁と溝形の金物。
 for(const [a,z,p,q] of [[.50,.62,4.59,9.70],[22.59,22.71,3.735,10.84]])box(K.steel,zinc,a-e,z+e,3.45,3.924,p,q)
 for(const [a,z,p,q,t] of [[.50,.62,4.59,9.70,.07],[22.59,22.71,3.735,11.06,.07],[5.97,15.19,1.02,1.14,.05]])box(K.steel,zinc,a,z,-.03,t,p,q)
 box(K.timber,old,2.31,2.454,3.55,3.824,5.15,8.22,2.6)
 const run=(k,c,a,z,p,q,y,t,m)=>box(k,c,a-e,z+e,y-e,t+e,p-e,q+e,m)
 for(const [a,z,p,q,m] of [[.5,22.71,1.02,1.14,.3],[.5,.62,1.14,10.94,2.3],[22.59,22.71,1.14,10.94,2.5],[.5,4.14,10.94,11.06,.4],[17.01,22.71,10.94,11.06,.6]])run(K.timber,old,a,z,p,q,7.06,7.33,m)
 for(const [a,z,p,q,m] of [[.5,22.71,1.02,1.14,.7],[.5,.62,1.14,4.9,2.6],[22.59,22.71,1.14,10.94,2.7],[17.01,22.71,10.94,11.06,.8]])run(K.timber,old,a,z,p,q,3.19,3.31,m)
 for(const [a,z,p,q,y,t,m] of [[.5,22.71,1.07,1.144,3.56,3.80,.7],[.5,.62,1.14,4.59,3.56,3.82,2.6],[.5,.62,9.70,10.94,3.56,3.82,2.4],[22.59,22.71,1.14,3.735,3.56,3.82,2.7],[17.01,22.59,10.94,11.06,3.56,3.80,.8]])run(K.timber,pale,a,z,p,q,y,t,m)
 run(K.timber,old,.62,4.14,10.94,11.06,2.84,3.04,.3);run(K.timber,old,4.14,17.01,11,11.06,7.06,7.33,.9);run(K.timber,old,2.32,2.44,1.14,10.94,7.18,7.33,2.8)
 // 両妻の登り梁と束
 for(const r of [.56,22.65]){
  for(const [e,f] of [[1.0,6.04],[6.04,11.08]])beam(K.timber,old,[r,roof(e)-.125,e],[r,roof(f)-.125,f],.13,.262,2.2)
  for(const q of [3.84,6.04,8.24])box(K.timber,worn,r-.066,r+.066,7.3,roof(q)-.2,q-.066,q+.066,1.4,'yY')
 }
 for(const [y,t] of [[3.085,3.18],[3.32,3.41],[6.955,7.045]])box(K.steel,zinc,6.19,14.97,y,t,1.03,1.13)
}

function gallery(b,g,pl){
 const {face,box,beam,tube}=b
 const flat=(k,c,a,z,p,q,y,m=0)=>face(k,c,[[a,y,p],[z,y,p],[z,y,q],[a,y,q]],m)
 // ── 1階の土間。東の軒下と北の階段の足元は館の床、南は地面の高さを使う ──
 for(const [a,z,p,q,y] of [[.5,17.01,1.02,3.68,FLOOR],[.5,4.18,3.68,11.06,FLOOR],[17.01,22.71,1.02,3.83,.012],[17.01,22.71,6.47,11.06,.012],[20.08,22.71,3.83,6.47,.012]])flat(K.slab,[.46,.455,.435],a,z,p,q,y)
 // 室と階段の間にある床の格子蓋
 flat(K.black,[.045,.047,.048],3.42,4.10,6.9,10.2,FLOOR+.004)
 for(let i=0;i<14;i++)box(K.steel,zinc,3.42+i*.05,3.428+i*.05,FLOOR+.004,FLOOR+.012,6.9,10.2,0,'uUy')

 // ── 階段。12段で踊り場、折り返して2階へ9段。さらに上の床へ6段 ──
 flight(b,2.50,4.07,up1[0],1,FLOOR,up1[1],12);flight(b,.69,2.25,up2[0],-1,LAND,up2[1],9);flight(b,2.50,4.07,up3[0],1,F2,up3[1],6)
 flat(K.timber,tread.map(v=>v*1.4),2.34,4.12,7.98,10.92,LAND,2.2);flat(K.timber,tread.map(v=>v*1.4),.64,2.34,7.55,10.92,LAND,2.2)
 flat(K.deck,board,2.46,4.12,6.34,10.92,DECK);flat(K.deck,board,.64,2.46,7.33,10.92,DECK)
 // 室の側から見える床の小口は新しい材
 for(const [y,q] of [[LAND,7.95],[DECK,6.36]])box(K.timber,pale,4.09,4.13,y-.235,y+.002,q,10.94,2.3)
 box(K.timber,pale,4.09,4.13,3.55,F2+.002,3.68,4.94,2.6)
 // 踊り場、2階、上の床の裏。野地板に根太を現す。
 for(const [a,z,p,q,y] of [[.62,2.33,7.34,10.94,2.036],[2.33,4.1,7.94,10.94,2.036],[2.44,4.1,6.54,10.94,4.682],[.62,2.44,7.32,10.94,4.682],[.62,22.59,1.14,3.62,3.545],[.62,4.1,3.62,4.92,3.545],[17.02,22.59,6.48,10.94,3.545],[20.09,22.59,3.62,6.48,3.545]])flat(K.plaster,plank,a,z,p,q,y)
 for(const [a,z,p,q,y,t,m] of [[.612,2.33,7.334,7.35,2.034,2.25,.2],[2.31,2.334,7.34,7.95,2.034,2.25,2.2],[.612,.635,7.34,10.94,2.034,2.25,2.4],[.612,4.14,11.05,11.064,2.034,2.25,.6],[.612,2.45,7.322,7.34,4.68,DECK,.3],[2.434,2.45,6.34,7.33,4.68,DECK,2.3],[.612,.635,7.33,10.94,4.68,DECK,2.5],[.612,4.14,11.05,11.064,4.68,DECK,.8]])box(K.timber,pale,a,z,y,t,p,q,m)
 for(const [y,a,z,q] of [[2.04,.64,4.1,7.95],[4.685,2.46,4.1,6.6],[4.685,.64,2.44,7.5]])for(let k=q+.2;k<10.9;k+=.42)box(K.timber,pale.map(v=>v*.92),a,z,y-.13,y-.002,k,k+.045,.1+k%.8,'uU')

 // ── 2階の床。東の通路、北の昇り口、昇降機を回る南の広がり ──
 flat(K.deck,board,.64,22.57,1.16,3.66,F2);flat(K.deck,board,.64,2.33,3.66,4.96,F2);flat(K.deck,board,2.33,4.12,3.66,4.64,F2)
 flat(K.deck,board,17.0,20.09,6.46,10.92,F2);flat(K.deck,board,20.09,22.57,3.66,10.92,F2);flat(K.deck,board,17.0,20.09,3.66,3.84,F2)
 // 硝子の手すり。階段の両側と踊り場、上の床まで切れ目なく回す。
 const foot=[2.47,FLOOR,up1[0]-.02],rise1=[2.47,LAND,7.99],in2=[2.30,LAND,7.56],top2=[2.30,F2,4.97]
 for(const [p,q] of [
  [[.65,F2,1.17],[22.56,F2,1.17]],[[22.56,F2,1.17],[22.56,F2,10.92]],[[17.05,F2,10.92],[22.56,F2,10.92]],
  [[.65,F2,1.17],[.65,F2,4.95]],[[.65,F2,4.95],[.65,LAND,7.56]],[[.65,LAND,7.56],[.65,LAND,10.92]],[[.65,LAND,10.92],[4.12,LAND,10.92]],
  [foot,rise1],[rise1,[2.47,LAND,8.34]],[[2.30,LAND,8.34],in2],[in2,top2],
  [[2.47,F2,up3[0]-.02],[2.47,DECK,6.35]],[[2.47,DECK,6.35],[2.47,DECK,7.44]],[[.65,DECK,7.44],[2.47,DECK,7.44]],[[.65,DECK,7.44],[.65,DECK,10.92]],[[.65,DECK,10.92],[4.12,DECK,10.92]]
 ])balustrade(b,g,p,q)

 // ── 室を囲む硝子と古い建具 ──
 const top=q=>roof(q)-.12
 g.face(0,glassy,[[4.98,FLOOR+.08,3.715],[16.9,FLOOR+.08,3.715],[16.9,3.52,3.715],[4.98,3.52,3.715]]);g.face(0,glassy,[[4.27,2.2,3.715],[4.98,2.2,3.715],[4.98,3.52,3.715],[4.27,3.52,3.715]])
 g.face(0,glassy,[[4.26,F2,3.69],[16.9,F2,3.69],[16.9,top(3.69),3.69],[4.26,top(3.69),3.69]])
 g.face(0,glassy,[[4.17,FLOOR+.1,3.8],[4.17,FLOOR+.1,10.94],[4.17,top(10.94),10.94],[4.17,top(6.04),6.04],[4.17,top(3.8),3.8]])
 g.face(0,glassy,[[17.0,3.6,6.5],[17.0,3.6,10.94],[17.0,top(10.94),10.94],[17.0,top(6.5),6.5]]);g.face(0,glassy,[[17.0,7.23,3.8],[17.0,7.23,6.5],[17.0,top(6.5),6.5],[17.0,top(6.04),6.04],[17.0,top(3.8),3.8]])
 for(const r of axes)box(K.timber,worn,r-.065,r+.065,FLOOR,top(3.62),3.575,3.70,1.1+r*.03%1,'yY')
 box(K.timber,old,4.2,16.95,3.50,F2+.012,3.60,3.72,.3);box(K.timber,old,16.94,17.03,3.565,F2+.012,6.47,10.94,2.4)
 box(K.steel,zinc,5,16.95,FLOOR,FLOOR+.09,3.655,3.715)
 // 出入口。緑の板戸を南へ引いた位置で止める。
 {
  const l=4.95,r=5.93,o=3.625,t=2.08
  for(const x of [l,r-.075])box(K.timber,green,x,x+.075,FLOOR+.01,t,o-.02,o+.02,1.3)
  for(const [y,h] of [[FLOOR+.01,.10],[.90,.09],[1.42,.05],[t-.08,.08]])box(K.timber,green,l+.07,r-.07,y,y+h,o-.018,o+.018,.4)
  box(K.timber,green.map(v=>v*1.08),l+.07,r-.07,.13,.90,o-.007,o+.007,1.6);box(K.frost,white,l+.07,r-.07,.99,1.42,o-.005,o+.005);box(K.timber,green,(l+r)/2-.013,(l+r)/2+.013,.10,t,o-.014,o+.014,1.2)
  box(K.black,[.03,.03,.028],l+.025,l+.05,1.0,1.16,o-.026,o-.018)
  box(K.timber,worn,4.26,5.96,2.10,2.20,3.62,3.74,.5);sashes(b,4.27,5.955,[[2.25,2.62,0],[2.67,3.04,0]],.3);box(K.timber,worn,4.26,5.96,3.11,3.20,3.62,3.74,.7)
 }
 // 2階の東面。床からの高さは通路の写真の消失点から。3・4番目の間は床まである板戸。
 for(let i=0;i<axes.length-1;i++){
  const a=axes[i]+.065,z=axes[i+1]-.065,m=.07*i,door=i===0||i===3||i===4,rail=(y,t,c=worn)=>box(K.timber,c,a,z,F2+y,F2+t,3.61,3.73,.2+m)
  if(!door)rail(.70,.79,old)
  sashes(b,a,z,[...(door?[[F2+.09,F2+.80,2]]:[]),[F2+.86,F2+1.26,1],[F2+1.31,F2+1.72,0]],m);rail(1.79,1.88)
  sashes(b,a,z,[[F2+1.94,F2+2.55,0]],m+.2);rail(2.62,2.72);rail(3.20,3.42,old)
  for(const x of [a+.02,z-.045])box(K.steel,zinc,x,x+.025,F2+2.72,top(3.66),3.655,3.70,0,'yY')
 }
 // 北と南の硝子を受ける木柱と横材
 for(const q of north)box(K.timber,worn,4.18,4.30,3.93,roof(q)-.1,q-.06,q+.06,1.2+q*.07%1,'yY')
 for(const [y,t] of [[5.95,6.05],[6.93,7.05]])box(K.timber,old,4.18,4.27,y,t,3.8,10.9,2.4)
 for(const q of [7.36,9.15])box(K.timber,worn,16.94,17.06,F2,roof(q)-.1,q-.06,q+.06,1.6,'yY')
 box(K.timber,old,16.95,17.05,6.93,7.05,6.47,10.94,2.7)

 // ── 昇降機の囲い。2階の三面と室の側、戸は閉じた位置 ──
 const grey=[.40,.395,.375],lift=[[[17.0,6.482],[20.092,6.482]],[[17.0,3.818],[20.092,3.818]],[[16.99,3.818],[16.99,6.482]]]
 for(const [y,t,h] of [[0,3.55,2.12],[F2-.29,7.22,6.13]]){
  for(const [p,q] of lift)face(K.plaster,grey,[[p[0],y,p[1]],[q[0],y,q[1]],[q[0],t,q[1]],[p[0],t,p[1]]])
  b.wall(K.plaster,grey,0,20.092,3.818,6.482,y,t,[[4.76,5.58,y?F2:0,h]])
  for(const [a,z] of [[4.76,5.166],[5.174,5.58]])box(K.steel,[.46,.47,.48],19.985,20.0,y?F2:0,h,a,z)
  for(const q of [4.76,5.58])face(K.steel,[.46,.47,.48],[[19.985,y?F2:0,q],[20.092,y?F2:0,q],[20.092,h,q],[19.985,h,q]])
  flat(K.steel,[.46,.47,.48],19.985,20.092,4.76,5.58,h)
 }
 flat(K.plaster,grey,17.0,20.092,3.818,6.482,7.222)
 flat(K.steel,zinc,19.98,20.095,4.76,5.58,F2+.003)

 // ── 軒裏と小屋組。合板の野地、細い垂木、古い母屋、柱筋ごとの赤い鉄骨 ──
 const areas=[[.1,23.1,.12,3.62],[.1,4.12,3.62,11.96],[17.03,23.1,3.62,11.96],[4.12,17.03,11.07,11.96]]
 for(const [a,z,p,q] of areas)for(const [e,f] of q>6.04?[[p,6.04],[6.04,q]]:[[p,q]]){
  const y=v=>roof(v)-.02
  face(K.plaster,plank,[[a,y(e),e],[z,y(e),e],[z,y(f),f],[a,y(f),f]])
  for(let r=Math.ceil(a/.455)*.455;r<z;r+=.455)beam(K.timber,pale.map(v=>v*.85),[r,y(e)-.032,e],[r,y(f)-.032,f],.045,.062,2.1+r*.07%.8)
 }
 const purlin=(q,a,z)=>box(K.timber,old,a,z,roof(q)-.20,roof(q)-.075,q-.055,q+.055,.1+q*.13%.8,'uU')
 for(const q of [.55,1.76,2.62])purlin(q,.12,23.1);for(const q of [3.5,4.4,5.3,6.04,6.9,7.8,8.7,9.6,10.5,11.5])for(const [a,z] of [[.12,4.1],[17.05,23.1]])purlin(q,a,z)
 const TIE=6.99,chord=(r,p,q)=>{for(const x of [-.034,.014])beam(K.red,red,[r+x+.01,roof(p)-.31,p],[r+x+.01,roof(q)-.31,q],.018,.10)}
 // q0 側の柱から q1 までの片流れの組。m は上弦の束ね位置。
 const truss=(r,p,q,m)=>{
  chord(r,p,q);tube(K.red,red,[r,TIE,p],[r,TIE,q],.013,6)
  for(const e of [q-Math.sign(q-p)*.12,p+(q-p)*.42])beam(K.red,red,[r,roof(m)-.34,m],[r,TIE+.02,e],.035,.045)
  box(K.red,red,r-.008,r+.008,roof(m)-.42,roof(m)-.27,m-.13,m+.13);box(K.red,red,r-.008,r+.008,TIE-.03,TIE+.16,Math.min(q,q-Math.sign(q-p)*.24),Math.max(q,q-Math.sign(q-p)*.24))
 }
 const bays=[2.38,...axes,18.77,20.60]
 for(const r of bays)truss(r,1.14,3.62,2.66)
 for(const r of [2.38,18.77,20.60])for(const [p,q,m] of [[6.04,3.62,4.9],[6.04,8.5,7.2],[10.94,8.5,9.6]])truss(r,p,q,m)
 for(let i=0;i<bays.length-1;i++)for(const [p,q] of [[1.25,3.5],[3.5,1.25]])tube(K.red,red,[bays[i]+.03,TIE,p],[bays[i+1]-.03,TIE,q],.007,5,.007,0,false)
 // 線状の灯り。2階は1間おき、1階は柱筋の梁の脇。
 const bar=(r,y,p,q)=>{box(K.lamp,lamp,r-.017,r+.017,y-.03,y-.008,p,q);box(K.steel,[.62,.62,.60],r-.022,r+.022,y-.008,y+.022,p,q)}
 for(const r of [4.2,7.84,11.48,15.13,18.77])bar(r,TIE-.045,1.79,2.95)
 for(const r of [2.38,18.77,20.60])for(const q of r<3?[8.6]:[4.4,7.9,9.6])bar(r,TIE-.045,q-.58,q+.58)
 for(const r of [2.38,6.02,9.66,13.31,16.95,20.60])bar(r+.10,3.22,1.9,3.0)
 for(const r of [18.77,20.60])bar(r+.10,3.22,8.3,9.4)
 // ── 2階を支える梁。柱筋に古い梁と方杖、その上に新しい根太 ──
 for(const r of [2.38,...axes,18.77,20.60])box(K.timber,old,r-.06,r+.06,3.19,3.41,1.14,3.62,2.1+r*.05%.8)
 for(const r of axes.slice(1))beam(K.timber,old,[r,2.72,3.60],[r,3.22,3.06],.10,.12,1.4)
 for(const q of [1.3,1.75,2.2,2.65,3.1,3.52])box(K.timber,pale,.64,22.57,3.42,3.55,q-.024,q+.024,.1+q*.2%.8,'uU')
 for(let q=6.7;q<10.9;q+=.455)box(K.timber,pale,17.02,22.57,3.42,3.55,q-.024,q+.024,.1+q*.2%.8,'uU');for(const q of [3.95,4.4,4.86,5.31,5.77,6.22])box(K.timber,pale,20.1,22.57,3.42,3.55,q-.024,q+.024,.1+q*.2%.8,'uU')
 box(K.timber,old,18.71,18.83,3.19,3.41,6.49,10.94,2.3);box(K.timber,old,20.54,20.66,3.19,3.41,3.62,10.94,2.7)

 // ── 会期中の写真に写る二つの標識 ──
 pl.add(1,[[15.155,5.155,3.570],[15.060,5.155,3.570],[15.060,5.395,3.570],[15.155,5.395,3.570]],[200,560,95,240],1024)
 box(K.steel,[.66,.67,.66],4.255,4.275,6.36,6.57,1.295,1.505);pl.add(3,[[4.277,6.365,1.50],[4.277,6.365,1.30],[4.277,6.565,1.30],[4.277,6.565,1.50]],[320,560,200,200],1024)
}
// 画面は、移築の記録映像に出る「窓の光が落ちた教室の床」を面だけで描き起こす。元の映像は使わない。
function picture(){
 const v=document.createElement('canvas');v.width=v.height=1024
 const g=pen(v.getContext('2d'),letters);g.fillStyle='#050405';g.fillRect(0,0,1024,1024)
 g.fillStyle='#0d0a0b';g.fillRect(0,0,960,150)
 g.filter='blur(5px)'
 for(const [x,y,w,h,k,tone] of [[90,170,300,60,-70,'#7d4a44'],[430,165,280,55,-60,'#8d5850'],[210,280,250,105,120,'#a8655a'],[480,270,230,95,120,'#9a5b51'],[330,410,210,90,130,'#8a5048'],[560,400,190,80,120,'#74433d']]){
  g.fillStyle=tone;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-12);g.lineTo(x+w+k,y+h);g.lineTo(x+k,y+h+14);g.closePath();g.fill()
  g.fillStyle='#120b0b';g.fillRect(x+w/2+k/2-5,y-10,9,h+20)
 }
 g.filter='none'
 g.fillStyle='#ecebe2';g.fillRect(0,560,150,230);g.fillStyle='#6a6961'
 /* 読めない行。文字に見せかけないため描かない（未確認） */
 // 消火器の表示と、北端の緑の誘導灯
 g.fillStyle='#c4161c';g.fillRect(200,560,95,240);g.fillStyle='#fff';g.font='700 62px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle'
 Array.from('消火器').forEach((c,i)=>g.fillText(c,247,612+i*68))
 g.fillStyle='#0b8f4d';g.fillRect(320,560,200,200);g.fillStyle='#fff';g.fillRect(362,584,96,152);g.strokeStyle='#0b8f4d';g.lineWidth=17;g.lineCap=g.lineJoin='round'
 g.beginPath();g.arc(424,610,7,0,7);g.stroke();for(const l of [[[414,636],[398,672],[420,696],[410,728]],[[398,672],[378,700],[358,700]],[[414,636],[442,650],[450,674]],[[412,638],[386,640],[374,662]]]){g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 const t=new T.CanvasTexture(v);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 return fixedPrint(t)||t
}

const R=.17
const solids=[[4.9,5.5,5.4,7.45],[4.8,5.2,4.75,5.15],[5.35,5.72,10.02,10.38]]
const slope=(q,a,b,p,t)=>p+(t-p)*Math.max(0,Math.min(1,(q-a)/(b-a)))
// 歩ける面 [名前,r0,r1,q0,q1,高さ]。硝子・柱・段の脇から体の幅を引いた矩形で、隣とは開いた所だけ重ねる。
// 階段は踏面の中央を結ぶ斜面。上の床へ続く6段は一般の通行を示す資料がないので入れない。
export const zones=[
 ['東の軒下',.80,16.9,1.32,3.40,()=>FLOOR],
 ['戸口',4.50,4.77,3.3,4.10,()=>FLOOR],['戸口',4.54,5.75,4.09,4.42,()=>FLOOR],
 ['昇り口',2.69,3.88,3.3,4.45,()=>FLOOR],
 ['階段1',2.69,3.88,4.4,8.14,q=>slope(q,up1[0]-GO/2,up1[0]+GO*12.5,FLOOR,LAND)],
 ['踊り場',2.69,3.88,8.1,10.7,()=>LAND],['踊り場',2.0,2.75,8.53,10.7,()=>LAND],['踊り場',.86,2.08,7.66,10.7,()=>LAND],
 ['階段2',.88,2.07,4.8,7.74,q=>slope(q,up2[0]+GO/2,up2[0]-GO*9.5,LAND,F2)],
 ['2階北',.86,2.10,3.3,4.9,()=>F2],['2階北',.86,3.88,3.3,4.40,()=>F2],
 ['2階通路',.86,22.35,1.38,3.40,()=>F2],
 ['2階南',20.27,22.35,3.3,10.72,()=>F2],['2階南',17.24,22.35,6.66,10.72,()=>F2]
]
export function forestFloor(r,q,feet){
 if(r<.3||r>22.9||q<.8||q>11.3||feet< -.6)return
 let best,gap=.7
 for(const [,a,b,e,f,y] of zones){
  if(r<a||r>b||q<e||q>f)continue
  const h=y(q),d=Math.abs(h-feet)
  if(d<gap){gap=d;best=h}
 }
 if(best!==undefined)return best
 // 階段の途中と上階では、床の外へ出さない。
 if(feet>.6)return false
 if(r>16.98&&r<20.27&&q>3.65&&q<6.65)return false // 昇降機の囲い
 if(r<3.9||r>18.4||q<3.4)return
 // 南の両開き戸（r17.0、q9.2〜10.9）。
 // 棟50の入口の木柱と両扉。足元の金具と通行半径を含む。
 if(r>15.94&&r<17.16&&((q>9.04&&q<9.434)||(q>10.740&&q<11.127)))return false
 if(r>16.6&&q>9.434&&q<10.74)return FLOOR
 if(r>17.25)return
 if(r<4.55||r>16.7||q<4.16||q>10.5)return false
 for(const [a,b,e,f] of solids)if(r>a-R&&r<b+R&&q>e-R&&q<f+R)return false
 for(const [a,b] of chairs)if(Math.abs(r-a)<.30&&Math.abs(q-b)<.28)return false
 return FLOOR
}
export function installHall({meshes,light}){
 const shared={show:{value:new T.Vector4(1,1,0,0)},screenTint:{value:new T.Vector3()},reel:{value:new T.Vector4(0,0,0,0)}}
 const {solid,glass}=materials(light,shared),cut=openShell(meshes)
 const plate=picture(),display=displayMaterial(light,{...shared,plate:{value:plate}})
 const b=builder(place),pl=plates(place),o=builder(place),g=builder(place);room(b,pl);gallery(o,g,pl);frame(o)
 const parts=[[b.geometry(),'X08 森の集会所の室内',solid],[pl.geometry(),'X08 森の集会所の画面',display],[o.geometry(),'X08 森の集会所の階段と2階通路',solid],[g.geometry(),'X08 森の集会所の硝子',glass]].map(([geometry,name,m])=>Object.assign(new T.Mesh(geometry,m),{name}))
 const outer=parts.slice(2);parts[3].renderOrder=2
 const seats=new T.InstancedMesh(chair(),solid,chairs.length);seats.name='X08 森の集会所の椅子';parts.push(seats)
 const M=new T.Matrix4(),turn=new T.Matrix4()
 chairs.forEach(([r,q,a],i)=>{const [x,y,z]=place(r,FLOOR,q);M.set(c,0,-s,x,0,1,0,y,s,0,c,z,0,0,0,1).multiply(turn.makeRotationY(a));seats.setMatrixAt(i,M)})
 seats.computeBoundingSphere()
 for(const m of parts){m.userData.group=50;meshes.push(m)}
 return {
  floor(x,z,eyeY){const [r,q]=local(x,z);return forestFloor(r,q,eyeY-1.67)},
  update(camera){const [r,q]=local(camera.position.x,camera.position.z),near=Math.hypot(Math.max(0,-r,r-23),Math.max(0,-q,q-12))<75;for(const m of parts)m.visible=near||outer.includes(m)},
  dispose(){plate.dispose();seats.dispose()},
  stats:{parts,cut}
 }
}
