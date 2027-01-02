// 休憩所1の北の売店。灰色の金属板の箱だった壁を、杉の縦板の壁、奥まった窓口2つ、白い薄い庇に作り直す。
// 形は協会の360度実写580番（高精細）。立ち位置はW09が柱5本から解いた値。窓口の位置は壁の幅に対する割合、高さは壁の高さ3.35mに対する割合で写した。
// 色は580番の白い庇で青みを外した値で、隣の囲いの木（W09）とそろえる。時刻の違う資料は無く、色は未確認。張り紙の字は読めないので置かない。
import * as T from './lib/three.module.min.js'
import {skin} from './ext-b-next-hall.js'
// 2026-12-30 トイレ担当が建物の形を直した。前面は1枚の平らな壁ではなく、角が丸くつながる多角形。
// 立ち位置を解き直した580番で足元と上端を読み、高さは約3.1mでそろった。貼り紙は位置と大きさだけで、字は未確認。
const H=3.1
// 前面の角。北の奥から、角の窓口、東の面、南の奥まで。
export const FRONT=[[-348.42,65.3],[-345,65.5],[-344.3,64.8],[-343.45,63.85],[-343.05,62.9],[-342.9,61.7],[-342.85,60.4],[-343.3,58.65],[-343.5,57.7],[-344.6,56.4]]
const BACK=[[-351.1,54.5],[-352.7,55.2],[-352.7,59.9],[-349.7,62.1]]
const WOOD=[1.04,.85,.735],DARK=[.055,.052,.05],WHITE=[.80,.81,.82],SILL=[.96,.78,.67],ROOF=[.80,.81,.815]
export const stallWood=WOOD
let board
function boards(){
 if(board)return board
 // 幅12cmの縦板16枚ぶん。1枚ごとの濃淡と、木目の細い筋。横1.92mで繰り返す。
 const w=512,h=256,a=new Uint8Array(w*h*4),r=k=>{const v=Math.sin(k*91.7+13.1)*43758.5453;return v-Math.floor(v)}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const b=x>>5,u=x&31
  let s=.90+.14*r(b)+.035*(r(b*40+(u>>1))-.5)+.022*Math.sin(y/h*2*Math.PI*(1+b%3)+u*.35+b)
  // 節。板1枚に1つか2つ、縦長の濃い点。
  for(let k=0;k<2;k++)if(r(b*7+k*3+.5)>.4){const cx=6+20*r(b*5+k),cy=h*r(b*11+k*17),dy=Math.min(Math.abs(y-cy),h-Math.abs(y-cy)),d=Math.hypot((x%32-cx)/1.7,dy/3.6);s*=1-.42*Math.exp(-d*d*.5)}
  const v=(u===0?.78:1)*s,i=(y*w+x)*4
  a[i]=Math.min(255,v*228);a[i+1]=Math.min(255,v*226);a[i+2]=Math.min(255,v*222);a[i+3]=255
 }
 board=new T.DataTexture(a,w,h);board.wrapS=board.wrapT=T.RepeatWrapping;board.magFilter=T.LinearFilter;board.minFilter=T.LinearMipmapLinearFilter;board.generateMipmaps=true;board.anisotropy=8;board.needsUpdate=true
 return board
}
export {boards as stallBoards}
let plain
function flat(){if(!plain){plain=new T.DataTexture(new Uint8Array([225,225,225,255]),1,1);plain.needsUpdate=true}return plain}
// 円い札の白い形と、貼り紙（始めの角, 辺に沿う距離, 下, 上, 幅, 色）。580番から。
const SHAPE=[[-.42,.88],[-.13,.68],[.14,.75],[.14,.44],[.34,.21],[.31,-.03],[.07,-.2],[.03,-.58],[-.1,-.78],[-.27,-.68],[-.28,-.24],[-.47,-.03],[-.64,.1],[-.44,.34],[-.34,.5]]
const LEAF=[[-.92,.52],[-.68,.84],[-.51,.81],[-.54,.58],[-.78,.32]]
export function stall(meshes,light){
 const name='休憩所1の売店',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,wall=skin(86),trim=skin(86)
 const ring=[...FRONT,...BACK],N=ring.length;let run=0
 // 辺ごとの窓口 [始まり, 終わり]。角の窓口は北の面の端から角を回って続く。
 const HOLE={0:[1.55,3.38],1:[.05,.93],5:[.02,1.3]},y0=.77,y1=1.87
 const frame=i=>{const p=ring[i],q=ring[(i+1)%N],l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/l,(q[1]-p[1])/l],o=[-e[1],e[0]];return {l,e,o,p,g:(s,y,d=0)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d]}}
 for(let i=0;i<N;i++){
  const {l,e,o,p,g}=frame(i),h=HOLE[i],r0=run
  const part=(a,b,c,d)=>b-a>1e-3&&wall.quad(WOOD,g(a,c),g(b,c),g(b,d),g(a,d),[(r0+a)/1.92,c/1.6,(r0+b)/1.92,c/1.6,(r0+b)/1.92,d/1.6,(r0+a)/1.92,d/1.6])
  run+=l
  if(!h){part(0,l,-.03,H);continue}
  const [s0,s1]=h,k=-.7;part(0,s0,-.03,H);part(s1,l,-.03,H);part(s0,s1,-.03,y0);part(s0,s1,y1,H)
  trim.quad([.20,.18,.165],g(s0,y0,k),g(s1,y0,k),g(s1,y1,k),g(s0,y1,k))
  trim.quad(DARK,g(s0,y1,0),g(s1,y1,0),g(s1,y1,k),g(s0,y1,k))
  if(i!==1)trim.quad([.3,.26,.23],g(s0,y0,k),g(s0,y0,0),g(s0,y1,0),g(s0,y1,k))
  if(i!==0)trim.quad([.3,.26,.23],g(s1,y0,0),g(s1,y0,k),g(s1,y1,k),g(s1,y1,0))
  trim.quad(SILL,g(s0,y0,0),g(s0,y0,k),g(s1,y0,k),g(s1,y0,0))
  trim.box(SILL,p,e,o,s0-.03,s1+.03,y0-.035,y0+.012,0,.05)
  if(i===5)trim.box(DARK,p,e,o,s1-.36,s1-.05,y0+.012,y1,-.4,-.32)
  // 薄い白い庇。先がわずかに下がる。東の窓口は右へ長く出る。
  const a=i===5?s0-.05:i===1?-.12:s0-.14,b=i===5?s1+.34:i===1?s1+.02:s1+.2,out=.55,t=y1+.06
  trim.quad(WHITE,g(a,t-.03,out),g(b,t-.03,out),g(b,t+.02,0),g(a,t+.02,0));trim.quad([.6,.61,.62],g(a,t-.004,0),g(b,t-.004,0),g(b,t-.052,out),g(a,t-.052,out))
  trim.quad(WHITE,g(a,t-.052,out),g(b,t-.052,out),g(b,t-.03,out),g(a,t-.03,out))
 }
 // 屋根は壁の上端から35cm低く、前の縁に沿って灰色の平らな板、中は白い折板。昼の動画（リングの上から）で確認。
 const c=[-348.2,60],low=H-.35,v=(a,k=0)=>[a[0]+(c[0]-a[0])*k,low+(k?.03:0),a[1]+(c[1]-a[1])*k]
 for(let i=0;i<N;i++){
  const p=ring[i],q=ring[(i+1)%N],n=frame(i),w=.09
  trim.quad([.36,.375,.385],v(q),v(p),v(p,.34),v(q,.34));trim.quad([.66,.675,.69],v(c),v(q,.34),v(p,.34),v(p,.34))
  trim.quad([.62,.63,.64],n.g(0,H+.002,0),n.g(n.l,H+.002,0),n.g(n.l,H+.002,-w),n.g(0,H+.002,-w));trim.quad(WOOD,n.g(n.l,low,-w),n.g(0,low,-w),n.g(0,H,-w),n.g(n.l,H,-w))
 }
 // 折板の山。区画の長い向きに50cmごと。
 for(let k=0;k<11;k++){const x=-351.2+k*.5,a=[[x,58.2],[x,61.6]];const y=low+.075;trim.quad([.72,.735,.75],[x,y,a[1][1]],[x+.2,y,a[1][1]],[x+.2,y,a[0][1]],[x,y,a[0][1]]);trim.quad([.5,.51,.52],[x,low,a[1][1]],[x,y,a[1][1]],[x,y,a[0][1]],[x,low,a[0][1]])}
 paper(trim,frame);meshes.push(wall.mesh(light.material(10,boards(),[1,1,1],true,false,86),name+'・縦板',id),trim.mesh(light.material(10,flat(),[1,1,1],true,false,86),name+'・窓口と庇',id))
}
const SHEET=[1.02,1.0,.97]
const PAPER=[[2,.16,1.56,.26,.19,SHEET],[2,.16,1.34,.25,.18,SHEET],[2,.17,1.09,.26,.21,SHEET],[2,.02,.65,.36,.29,SHEET],[2,.42,.63,.37,.32,SHEET],
 [3,.02,1.16,.25,.25,SHEET],[3,.02,1.41,.25,.15,[.30,.47,.66]],[3,.5,1.09,.23,.45,SHEET],
 [6,.67,1.89,.41,.29,SHEET],[6,.63,1.41,.23,.18,SHEET],[6,.91,1.33,.44,.27,SHEET],[6,1.4,1.32,.39,.3,[.66,.62,.60]],[7,.1,1.38,.23,.35,SHEET],[7,.05,1,.31,.28,SHEET]]
function paper(trim,frame){
 for(const [i,s,y,w,h,col] of PAPER){const {g}=frame(i);trim.quad(col,g(s,y,.012),g(s+w,y,.012),g(s+w,y+h,.012),g(s,y+h,.012))}
 // 透けた円い札（半径38cm）と、中の白い形。
 const {g}=frame(2),S=.83,Y=1.405,R=.385,at=(x,y,d)=>g(S+x*R,Y+y*R,d),C=Array.from({length:33},(_,i)=>[Math.cos(i*Math.PI/16),Math.sin(i*Math.PI/16)])
 for(let i=0;i<32;i++){const a=C[i],b=C[i+1];trim.quad([.70,.61,.55],at(0,0,.008),at(...a,.008),at(...b,.008),at(...b,.008));trim.quad([.50,.44,.40],at(...a,.014),at(a[0]*.975,a[1]*.975,.014),at(b[0]*.975,b[1]*.975,.014),at(...b,.014))}
 for(const L of [SHAPE,LEAF])for(const t of T.ShapeUtils.triangulateShape(L.map(p=>new T.Vector2(...p)),[])){
  let [a,b,c]=t.map(k=>L[k]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)[b,c]=[c,b]
  trim.quad([.86,.86,.84],at(...a,.013),at(...b,.013),at(...c,.013),at(...c,.013))}
}
