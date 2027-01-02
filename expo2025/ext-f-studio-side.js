// サテライトスタジオ西の西側。松の植え床の続き（木の塀に沿う細い帯）、玉石の縁、低木、黒い穴あき板の箱に立つ通信の柱。
// 位置は協会の360度実写 884 の立ち位置を、塀と丸太、西の壁の端と白い弧、向かいの長椅子、大阪市の2025年の空中写真の縁の角から解いて読んだ（残差は約0.5m以内）。
// 植え床と玉石は空中写真でも同じ形。柱の用途と事業者は確かめていない。高さは884の1地点からの値。
import {workbench} from './facility-kit.js'
import {pebbleEdge} from './ext-f-pebbles.js'
import {plazaRows} from './ext-common-s-plaza.js'
import {plantBeds} from './ext-common-s-bed.js'
const N=40
// 土の範囲。西は玉石の帯の中、東は塀の前の淡い縁、南東は塀の北の淡い縁まで
const bed=[[-229.1,110.4],[-228.8,111.9],[-228.2,112.6],[-227.35,114.3],[-226.75,115.8],[-226.5,116.75],[-225.95,116.75],[-225.95,112.3],[-225.2,111.35],[-221.8,109.95],[-216.2,107.65],[-213.6,106.9],[-213.4,106.2],[-216.7,105.9],[-222,105],[-227.2,107]]
const inside=(x,z)=>{let h=false;for(let i=0,j=bed.length-1;i<bed.length;j=i++){const [a,b]=bed[i],[c,d]=bed[j];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))h=!h}return h}
export function studioBed(cells,key){
 for(let a=-29;a<=-27;a++)for(let b=13;b<=14;b++){
  let t=cells.get(key(a,b))
  if(!t)cells.set(key(a,b),t={x:a*8,z:b*8,data:new Uint8Array(4*N*N),contact:new Uint8Array(N*N),interior:new Uint8Array(N*N)})
  if(t.shadowOnly){t.data=t.data.slice();t.shadowOnly=false}
  for(let i=0;i<N*N;i++){
   const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1
   if(t.data[4*i]&&t.interior?.[i]!==2||!inside(x,z))continue
   t.data[4*i]=4;t.data[4*i+1]=t.data[4*i+2]=t.data[4*i+3]=0
   ;(t.grass??=new Uint8Array(N*N))[i]=2<<5|(4+(i*7+(i>>5)*3)%3);if(t.interior)t.interior[i]=0
  }
 }
}
// 中心X, Z, 半径, 丈。塀の前は低い茂み、北西の角は枝の開いた高さ約1.2mの1株、南東の縁は低い列（884）
const clumps=[[-227.35,111.55,.62,1.2],[-226.6,113.1,.42,.42],[-226.45,113.9,.40,.46],[-226.4,114.7,.38,.40],[-226.3,115.5,.34,.44],[-226.25,116.25,.28,.36],
 [-225.3,110.7,.42,.42],[-224.1,110.35,.42,.38],[-222.9,109.85,.44,.44],[-221.6,109.4,.42,.40],[-220.3,108.85,.42,.46],[-219,108.3,.42,.40],[-217.6,107.75,.42,.42],[-216.2,107.1,.38,.38]]
export function studioShrubs(scene,material,skyView,ground,mobile){
 let beds=null
 return p=>{if(!beds){if(Math.hypot(p.x+224,p.z-111)>110)return;beds=plantBeds(scene,material,skyView,[{name:'サテライトスタジオ西の前の低木',kind:'shrub',rows:plazaRows(ground,clumps)}],mobile)}beds(p)}
}
// 柱の箱。長手は約60度（会場の東から南へ）
const C=[-227.55,117.8],A=60*Math.PI/180,e=[Math.cos(A),Math.sin(A)],s=[Math.sin(A),-Math.cos(A)],LONG=1.98,WIDE=.74,TALL=2.18
const at=(a,b)=>[C[0]+e[0]*a+s[0]*b,C[1]+e[1]*a+s[1]*b]
export const studioMastBlocks=[{points:[[-1,-.4],[1,-.4],[1,.4],[-1,.4],[-1,-.4]].map(p=>at(...p)),h:TALL}]
// 木の塀の、離れて見る形。元は写真を貼った薄い箱で、近くの板の間から写真がのぞいていた。写真の面を畳み、板8段の立体に替える。
// 近づくと satellite-west.js の板がこの形を包む（前後に約3cmの余裕を取る）。
function fence(ring,kit,ground){
 const g=ring?.find(m=>m.userData.group===103&&m.userData.label==='signs')?.geometry,p=g?.attributes.position,I=g?.index?.array
 if(!I)return
 const hit=[]
 for(let t=0;t<I.length;t+=3)if([0,1,2].every(k=>{const i=I[t+k],x=p.getX(i),z=p.getZ(i);return x>-225.6&&x<-223.8&&z>111.9&&z<118.8&&p.getY(i)<2}))hit.push(t)
 if(hit.length!==556){console.warn('サテライトスタジオ西の塀: 元の形の数が違う',hit.length);return}
 for(const t of hit)I[t+1]=I[t+2]=I[t]
 g.index.needsUpdate=true
 kit.box(-225.11,1.13,115.665,5.86,1.49,.07,1.56,0x6b6259)
 for(let k=0;k<8;k++)for(let i=0;i<3;i++){const n=(k*7+i*5)%6;kit.box(-225.11,.465+k*.19,113.70+i*1.965,1.96,.18,.10,1.56,[0xb9aea2,0xc2b7aa,0xafa59a,0xbcb2a7,0xb4a99c,0xc6bbad][n])}
 for(const z of[113.12,114.79,116.81])kit.pipe([-225.3,.25,z],[-224.15,.25,z],.2,0xa89d8f,'普通',12)
}
// サテライトスタジオ西の丸太の腰掛けのうち、実物より大きかった5本。離れて見る形を、近くの丸太（satellite-west.js の stools）と同じ大きさ、向き、位置へ縮める。
// [前の中心x,z,向き,長さ,幅,高さ, 新しい中心x,z,向き]
const stoolFixes=[[-207.464,128.916,-2.25,1.82,0.62,0.62,-207.464,128.916,-2.25],[-205.226,123.797,-2.97,1.76,0.59,0.69,-205.226,123.797,-2.97],[-218.406,133.689,-0.986,2.02,0.68,0.68,-217.5,133.396,-1.674],[-211.029,125.9,-2.771,1.82,0.62,0.62,-211.029,125.9,-2.529],[-220.44,132.413,-1.073,2.03,0.69,0.68,-220.002,132.096,-1.918]]
function shrinkStools(ring){
 const g=ring?.find(m=>m.userData.group===103&&m.userData.label==='signs')?.geometry,p=g?.attributes.position,I=g?.index?.array
 if(!I)return
 const found=stoolFixes.map(()=>[]),near=stoolFixes.map(([x,z,a,l,w])=>[x,z,Math.cos(a),Math.sin(a),l/2+.12,w/2+.12])
 for(let t=0;t<I.length;t+=3){const x=p.getX(I[t]),z=p.getZ(I[t]);if(x<-222||x>-203||z<122||z>135)continue
  near.forEach(([X,Z,c,s,l,w],k)=>{if([0,1,2].every(j=>{const i=I[t+j],u=p.getX(i)-X,v=p.getZ(i)-Z;return p.getY(i)<.9&&Math.abs(u*c+v*s)<l&&Math.abs(v*c-u*s)<w}))found[k].push(I[t],I[t+1],I[t+2])})}
 if(found.some(f=>f.length!==468)){console.warn('サテライトスタジオ西の丸太: 元の形の数が違う',found.map(f=>f.length/3));return}
 found.forEach((f,k)=>{const [x,z,a,l,w,h,X,Z,A]=stoolFixes[k],c=Math.cos(a),s=Math.sin(a),C=Math.cos(A),S=Math.sin(A)
  for(const i of new Set(f)){const u=p.getX(i)-x,v=p.getZ(i)-z,e=(u*c+v*s)*1.4/l,r=(v*c-u*s)*.46/w;p.setXYZ(i,X+C*e-S*r,p.getY(i)*.46/h,Z+S*e+C*r)}})
 p.needsUpdate=true
}
export function studioSide(scene,light,ground,ring){
 shrinkStools(ring)
 pebbleEdge(scene,light,ground,[[[-229.11,111.73],[-228.45,112.6],[-227.55,114.3],[-226.95,115.8],[-226.72,116.75]]],'サテライトスタジオ西の前の玉石の縁',.6,[.66,.62,.61])
 const kit=workbench(scene,light,'サテライトスタジオ西の脇の通信の柱',C[0],C[1],9,ground),g=ground(...C)
 const black=0x222327,frame=0x17181b,bolt=0x9b9da0,grey=0x8b8e94,dark=0x3a3c40,box=0x96999e,pale=0xc3cbd0
 const b=(a,c,y,w,h,d,color,turn=0)=>{const [x,z]=at(a,c);kit.box(x,g+y,z,w,h,d,A+turn,color)}
 const pipe=(p,q,r,color,n=8)=>{const f=v=>{const [x,z]=at(v[0],v[2]);return[x,g+v[1],z]};kit.pipe(f(p),f(q),r,color,'普通',n)}
 // 本体、四隅の枠、段の枠、見切りの金物
 b(0,0,TALL/2,LONG-.03,TALL-.02,WIDE-.03,black)
 for(const a of[-LONG/2+.02,.42,LONG/2-.02])for(const c of[-WIDE/2+.01,WIDE/2-.01])b(a,c,TALL/2,.05,TALL,.03,frame)
 for(const y of[.03,.32,.98,1.62,TALL-.02]){for(const c of[-WIDE/2,WIDE/2])b(0,c,y,LONG,.05,.024,frame);for(const a of[-LONG/2,LONG/2])b(a,0,y,.024,.05,WIDE,frame)}
 for(const y of[.1,.28,.36,.94,1.02,1.3,1.58,1.66,1.95])for(const c of[-1,1]){for(const a of[-.93,.36,.48,.93])b(a,c*(WIDE/2+.016),y,.022,.022,.014,bolt);for(const d of[-.31,.31])b(c*(LONG/2+.016),d,y,.014,.022,.022,bolt)}
 b(LONG/2+.09,.05,.6,.15,1.2,.5,black);b(LONG/2+.09,.05,1.21,.17,.02,.52,frame)
 // 塀の側の角の白い箱2つと線
 b(-.88,WIDE/2+.07,1.75,.16,.43,.13,pale);b(-.88,WIDE/2+.06,1.06,.1,.42,.1,pale);pipe([-.88,1.54,WIDE/2+.06],[-.88,1.27,WIDE/2+.06],.014,dark,6)
 // 四角い柱、三本の管の柱、つなぎの板
 const M=-.48,P=.13;b(M,0,3.32,.27,2.3,.27,grey);b(M,0,2.2,.4,.03,.4,dark);b(M,0,4.48,.33,.03,.33,dark)
 const tri=[[M-P,-P*.6],[M+P,-P*.6],[M,P]]
 for(const [a,c]of tri)pipe([a,4.48,c],[a,8.95,c],.027,grey,10)
 for(let y=4.75,k=0;y<8.7;y+=.36,k++)for(let i=0;i<3;i++){const p=tri[i],q=tri[(i+1)%3];pipe([p[0],y,p[1]],[q[0],y+(k%2?.18:-.18)+.02,q[1]],.009,dark,5)}
 for(const y of[5.5,6.9,8.96])b(M,0,y,.36,.02,.32,dark)
 // 途中の機器。884から見て右への距離、手前への距離、高さ、幅、丈、奥行、色、向き（柱の面は884に対して45度）
 const see=(r,n,y)=>[M+.71*r-.71*n,y,-.71*r-.71*n],q=Math.PI/4
 for(const [r,n,y,w,h,d,color,t]of[
  [-.31,.05,2.5,.1,.44,.22,dark,-q],[.29,.05,2.5,.24,.42,.12,box,-q],
  [-.1,.28,4.22,.34,.44,.13,dark,0],[-.4,.12,4.12,.3,.5,.14,box,0],[.3,.1,4.4,.2,.09,.1,dark,-q],[.3,.1,3.72,.2,.09,.1,dark,-q],
  [-.18,.18,5.19,.3,.55,.1,pale,-q],[-.24,.05,5.68,.12,.72,.16,box,-q],
  [.43,.02,6.08,.35,1,.12,box,-q-.4],[.32,.08,6.73,.25,.4,.11,box,-q-.7],[-.1,.24,7.84,.38,.38,.13,box,-q+.35],[.3,.08,7.8,.38,.42,.13,box,-q-.5]]){const v=see(r,n,y);b(v[0],v[2],y,w,h,d,color,t)}
 // 監視カメラの腕と、細い2本の腕の先の測器
 {pipe(see(0,.1,4.86),see(-1.19,.1,4.97),.035,grey,10);for(const [y,w,h,color]of[[5.03,.13,.06,dark],[5.09,.25,.03,dark],[5.27,.2,.32,0x6d6a6b],[5.45,.25,.03,dark]]){const v=see(-1.02,.1,y);b(v[0],v[2],y,w,h,w,color)}}
 for(const y of[4.6,4.8])pipe(see(.05,0,y),see(.78,0,y+.22),.014,dark,6)
 pipe(see(.65,0,4.72),see(.65,0,5.1),.03,pale,10);{const v=see(.65,0,5.13);b(v[0],v[2],5.13,.08,.06,.08,pale)}
 // 柱を上がる線と、余長の輪
 for(const r of[-.07,0,.05])pipe(see(-.1+r*.7,.12+r*.7,2.2),see(-.1+r*.7,.12+r*.7,4.05),.012,frame,6)
 for(let i=0;i<14;i++){const u=i/14*6.2832,v=(i+1)/14*6.2832;for(const k of[.12,.145]){const f=t=>[M-.15,3.55+k*Math.sin(t),k*Math.cos(t)-.02];pipe(f(u),f(v),.008,frame,5)}}
 pipe([M-.02,4.5,0],[M-.02,8.6,0],.02,frame,6)
 fence(ring,kit,ground)
 return kit.end()
}
