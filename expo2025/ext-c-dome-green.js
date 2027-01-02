// ブルーオーシャン・ドーム（34-1）の付属棟の緑の壁。南の面と東の面の全体が、葉の色の違う植栽の板で覆われる。
// 元は東の面の中央12mだけが測量の緑で、約24mより離れると葉の無いぼやけた塊になり、南の面は灰色の平らな板だった。
// 開口の位置は測量の10cm区画（greenwall.dat）、測量の届かない北側と南の面は協会の360度実写547と549の画素から求めた。
// 色の組の並びと葉の感じは、2025年8月31日に別の人が撮った写真（Wikimedia Commons）と実写547、549の両方で確かめた。
// 植物の種類、一株ごとの位置、葉の枚数は近似。看板の字は描かない（担当Lの範囲）。
import * as T from './lib/three.module.min.js'
import {surface} from './greenwall.js'
import {workbench} from './facility-kit.js'
export const TOP=3.10,SOUTH=-204.45,NORTH=-227.85,ROOF=3.66
// 緑の面の前と、その裏の建物の壁。
export const front=z=>-292.10-.008*(z+214)
const corner=front(SOUTH),WEST=-297.6
// 東の面の開口 [南z, 北z, 下, 上, 種類]
export const holes=[[-206.45,-208.68,.35,2.40,'出入口'],[-210.2,-212.0,1.05,2.35,'窓'],[-214.1,-215.9,1.05,2.35,'窓'],[-217.0,-218.3,0,1.64,'扉'],[-220.25,-222.3,1.05,2.35,'窓'],[-223.85,-226.45,1.05,2.35,'窓']]
// 南の面の看板 [西x, 東x, 下, 上]
export const board=[-296.69,-293.23,.56,2.55]
// 開口の上に垂れる青緑の束 [南z, 北z]。下端は開口の上端より少し下がる。
const teal=[[-206.45,-208.68],[-210.15,-212.5],[-213.95,-216.05],[-220.2,-222.35],[-223.85,-226.5]]
// 茶色がかった板 [南z, 北z]
const brown=[[-205.2,-206.45],[-218.35,-220.2],[-222.35,-223.85]]
// 出入口の前の斜路。南の端から上がり、出入口の前で平らになる。
export const ramp={x0:-292.5,x1:-290.74,start:-203.3,flat:-206.2,end:-209.3,top:.35}
export const rampLevel=z=>ramp.top*Math.max(0,Math.min(1,(ramp.start-z)/(ramp.start-ramp.flat)))
// 色の組 [葉の色の候補, 葉の長さm, 幅の比, ふくらみm, 係数]。係数は、同じ画の見切りとの明るさの比を実写547と来場者の写真の中ほどへ合わせる。
const sorts={
 緑:[[[74,82,44],[60,70,36],[100,108,50],[86,92,58],[84,84,50]],.058,.42,.10,[1.56,1.94,3.73]],
 青緑:[[[42,92,74],[32,72,58],[52,104,88]],.074,.54,.16,[3.38,1.95,2.17]],
 茶:[[[94,84,56],[80,78,56],[102,82,58],[84,74,48]],.050,.38,.08,[1.59,2.39,4.12]]}
export const sortAt=(side,t,y)=>side&&teal.some(([a,b])=>t<=a&&t>=b)&&y>2.12?'青緑':side&&brown.some(([a,b])=>t<=a&&t>=b)?'茶':'緑'
export const open=(side,t,y)=>side?holes.some(([a,b,l,h])=>t<a&&t>b&&y>l&&y<h):t>board[0]&&t<board[1]&&y>board[2]&&y<board[3]
// side=1 は東の面（t=z）、0 は南の面（t=x）。d は面からの出。
export const put=(side,t,d)=>side?[front(t)+d,t]:[t,SOUTH+d]
const paint=(c,l,K)=>c.map((v,i)=>Math.min(1,(v/255)**2*K[4][i]*l))
const dice=q=>()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296)
const wave=(t,y)=>.5+.25*Math.sin(t*5.1+y*3.3)+.25*Math.sin(t*11.7-y*7.9+1.3)
const spans=[[1,NORTH,SOUTH],[0,WEST,corner]]
function geometry(P,C,L,I){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C.map(v=>Math.min(255,Math.round(v*255)))),3,true))
 g.setAttribute('uv',new T.BufferAttribute(new Int8Array(L.map(v=>Math.round(v*127))),2,true))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
// 葉の裏の面。10cmごとに出入りと濃さを変え、離れても平らに見えないようにする。開口の縁は奥の壁まで折り込む。
export function sheet(){
 const P=[],C=[],L=[],I=[],rand=dice(58411)
 const add=(side,t,y,d,c)=>{const [x,z]=put(side,t,d);P.push(x,y,z);C.push(...c);L.push(0,-1);return P.length/3-1}
 for(const [side,from,to]of spans){
  const cuts=[from,to,...(side?holes.flatMap(h=>[h[0],h[1]]):[board[0],board[1]])]
  const n=Math.round((to-from)/.1);for(let i=1;i<n;i++){const t=from+(to-from)*i/n;if(!cuts.some(c=>Math.abs(c-t)<.045))cuts.push(t)}
  cuts.sort((a,b)=>a-b)
  const rows=[0,TOP,...(side?[.35,1.05,1.64,2.35,2.40]:[board[2],board[3]])];for(let y=.1;y<TOP-.05;y+=.1)if(!rows.some(r=>Math.abs(r-y)<.045))rows.push(y)
  rows.sort((a,b)=>a-b)
  const grid=new Map(),vertex=(i,j)=>{
   const k=i*100+j;if(grid.has(k))return grid.get(k)
   const t=cuts[i],y=rows[j],kind=sorts[sortAt(side,t,y+.01)],r=rand(),c=kind[0][Math.floor(rand()*kind[0].length)]
   // 角では南と東の面が同じ線で会うように、出を0にする。
   const edge=i===0||i===cuts.length-1?0:1
   const v=add(side,t,y,edge*kind[3]*(.15+.55*wave(t,y)+.3*r)*(y<.01?.2:1),paint(c,.52+.40*r*wave(t,y)+.12*wave(t*.6,y),kind));grid.set(k,v);return v
  }
  const flip=side?0:1,face=(a,b,c,d)=>flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)
  const covered=(i,j)=>i>=0&&i<cuts.length-1&&j>=0&&j<rows.length-1&&!open(side,(cuts[i]+cuts[i+1])/2,(rows[j]+rows[j+1])/2)
  for(let i=0;i<cuts.length-1;i++)for(let j=0;j<rows.length-1;j++){
   if(!covered(i,j))continue
   face(vertex(i,j),vertex(i,j+1),vertex(i+1,j),vertex(i+1,j+1))
   // 開口の折り込み。
   for(const [ii,jj,p,q]of [[i-1,j,[i,j],[i,j+1]],[i+1,j,[i+1,j],[i+1,j+1]],[i,j-1,[i,j],[i+1,j]],[i,j+1,[i,j+1],[i+1,j+1]]]){
    if(covered(ii,jj)||(jj<0)||(ii<0)||(ii>=cuts.length-1&&!side))continue
    const back=([a,b])=>add(side,cuts[a],rows[b],side?-.60:-.36,paint(sorts.緑[0][1],.20+.10*rand(),sorts.緑))
    // 折り込みは日が入らない暗い緑。明るい縁の色を奥へ引きずらない。
    const lip=([a,b])=>{const v=vertex(a,b)*3;P.push(P[v],P[v+1],P[v+2]);C.push(...paint(sorts.緑[0][1],.34+.16*rand(),sorts.緑));L.push(0,-1);return P.length/3-1}
    I.push(lip(p),lip(q),back(p),lip(q),back(q),back(p))
   }
  }
 }
 return geometry(P,C,L,I)
}
export function leaves(){
 const rand=dice(360347),spots=[]
 for(const [side,from,to]of spans){
  const nx=Math.round((to-from)/.2),ny=Math.round(TOP/.22)
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const t0=from+(i+.5)/nx*(to-from),y0=(j+.5)/ny*TOP,kind=sortAt(side,t0,y0),K=sorts[kind],c=K[0][Math.floor(rand()*K[0].length)],tone=.78+.44*rand(),bulge=K[3]*(.35+.9*rand())
   const count=kind==='青緑'?14:17
   for(let k=0;k<count;k++)spots.push([side,t0+(rand()-.5)*.30,y0+(rand()-.5)*.32,c,K,tone,bulge,rand()])
  }
 }
 spots.sort((a,b)=>a[7]-b[7])
 const P=[],C=[],L=[],I=[]
 for(const [side,t,y,c,K,tone,bulge]of spots){
  const [,size,ratio]=K
  // 斜路の床から葉が突き出ない。
  if(side&&t>ramp.end-.05&&t<ramp.start&&y<rampLevel(t)+.07)continue
  if(open(side,t,y)||y<.05||y>TOP+.03||t<(side?NORTH:WEST)||t>(side?SOUTH:corner)+.04)continue
  const span=size*(.65+.7*rand()),wide=span*ratio,az=(rand()-.5)*3.6,sn=Math.sin(az),cs=Math.cos(az),lift=.35+.6*rand(),droop=.35+.6*rand(),first=P.length/3,shade=tone*(.80+.4*rand())
  for(const [a,b,l]of [[0,0,.55],[-1,.34,.82],[1,.34,.86],[-.82,.68,1],[.82,.68,1.02],[0,1,1.1]]){
   const u=t+span*b*sn+wide*a*cs,v=y+span*(b*cs*.5-b*b*droop)-wide*a*sn,d=bulge*(.55+.5*b)+span*lift*b*(1-.35*b)-wide*.25*Math.abs(a)
   const [x,z]=put(side,u,d);P.push(x,Math.max(.01,v),z);C.push(...paint(c,shade*l,K));L.push(a,b)
  }
  side?I.push(first,first+2,first+1,first+1,first+2,first+3,first+3,first+2,first+4,first+3,first+4,first+5):I.push(first,first+1,first+2,first+1,first+3,first+2,first+3,first+4,first+2,first+3,first+5,first+4)
 }
 return geometry(P,C,L,I)
}
export function domeGreen(scene,light,ground,mobile){
 const skin=surface(light),wall=new T.Mesh(sheet(),skin);wall.name='ブルーオーシャン・ドームの緑の壁の面';scene.add(wall)
 const bush=new T.Mesh(new T.BufferGeometry(),skin);bush.name='ブルーオーシャン・ドームの緑の壁の葉'
 bush.geometry.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3));bush.geometry.boundingSphere=wall.geometry.boundingSphere.clone()
 let full=null,total=0
 bush.onBeforeRender=(renderer,_,camera)=>{
  if(!camera.isPerspectiveCamera)return
  const p=camera.position,d=Math.hypot(Math.max(0,p.x+292,-297.6-p.x),Math.max(0,p.z-SOUTH,NORTH-p.z),Math.max(0,p.y-TOP)),far=mobile?40:90
  if(d>far){if(full)bush.geometry.setDrawRange(0,0);return}
  if(!full){full=leaves();total=full.index.count;bush.geometry=full}
  // 画素より小さい葉は減らし、残りは面の濃淡が受け持つ。
  full.setDrawRange(0,Math.floor(total*(mobile?.5:1)*Math.min(1,Math.max(.15,1.25-d/60))/12)*12)
 }
 scene.add(bush)
 const kit=workbench(scene,light,'ブルーオーシャン・ドームの緑の壁の見切りと看板',-294,-216,150,ground)
 const FASCIA=0x949fa5,GAP=0x23292b,FRAME=0xd6e6ea,BOARD=0xe4e9ea,LAMP=0xe8ecec
 const east=(a,b,y1,y2,out,d,c)=>kit.strip([front(a)+out,a],[front(b)+out,b],y1,y2,d,c)
 const S=SOUTH+.05,E=front(SOUTH)+.05
 // 屋根の見切り。約3mごとに継ぎ目があり、下に暗いすき間が空く。
 for(let z=S;z>NORTH-.1;z-=2.925)east(z-.006,Math.max(NORTH-.1,z-2.919),ROOF-.32,ROOF,.0,.10,FASCIA)
 for(let x=E;x>-297.8;x-=2.86)kit.strip([Math.max(-297.85,x-2.854),S-.05],[x-.006,S-.05],ROOF-.32,ROOF,.10,FASCIA)
 east(S-.1,NORTH,TOP-.05,ROOF-.32,-.16,.05,GAP);kit.strip([-297.8,S-.2],[E-.1,S-.2],TOP-.05,ROOF-.32,.05,GAP)
 // 見切りから壁までの天板。
 kit.box((front(-216)-292.85)/2,ROOF-.02,(S+NORTH)/2,.72,.03,S-NORTH,0,FASCIA);kit.box((-297.8+E)/2,ROOF-.02,S-.28,E+297.8,.03,.55,0,FASCIA)
 // 緑の面の西の端をふさぐ板。
 kit.strip([-297.72,-204.95],[-297.72,SOUTH-.02],0,ROOF-.34,.10,0x95a0a3)
 // 看板。葉が縁へかぶる。
 const [bx,ex,by,ty]=board
 kit.strip([bx-.02,SOUTH+.03],[ex+.02,SOUTH+.03],by-.02,ty+.02,.05,BOARD)
 // 看板を照らす灯り4つ。見切りの下から腕で出る。
 for(const x of [-296.9,-296.15,-295.25,-294.4]){
  kit.box(x,3.27,SOUTH+.20,.03,.03,.44,0,LAMP);kit.box(x,3.20,SOUTH+.42,.17,.12,.09,0,LAMP);kit.box(x,3.31,SOUTH+.08,.10,.05,.16,0,LAMP)
 }
 // 出入口。0.35m高い床へ斜路で上がる。左はガラス、中ほどに白い柱、右は館の印がある濃い灰色の板（印と字は担当L）。
 {const [a,b,l,h]=holes[0],x=-292.62,at=t=>a+(b-a)*t,y=(l+h)/2,H=h-l
  kit.box(x-.03,y,at(.21),.02,H,(a-b)*.42,0,0x9fb0ba);kit.box(x+.03,y,at(.48),.10,H,.26,0,FRAME);kit.box(x+.10,y+.02,at(.79),.04,H-.08,(a-b)*.40,0,0x4b5054)
  for(const z of [a-.02,b+.02])kit.box(x,y,z,.09,H,.05,0,FRAME)
  kit.box(x,h-.03,(a+b)/2,.10,.06,a-b,0,FRAME);kit.box(-292.18,h+.03,-207.75,.95,.05,2.45,0,FRAME)
  // 斜路。明るい薄茶のコンクリート（2025年の空中写真と実写547・549）。手すりは支柱8本、間隔0.8m。
  const R=ramp
  kit.surface([[R.x0,.02,R.start],[R.x1,.02,R.start],[R.x1,R.top,R.flat],[R.x0,R.top,R.flat],[R.x0,R.top,R.end],[R.x1,R.top,R.end],[R.x1,0,R.end],[R.x0,0,R.end],[R.x1,-.02,R.start]],[0,1,2,0,2,3,3,2,5,3,5,4,4,5,6,4,6,7,1,8,2,2,8,6,2,6,5],0xb4aea6)
  for(let i=0;i<8;i++){const z=-203.45-.8*i,y0=rampLevel(z);kit.pipe([R.x1-.06,y0-.02,z],[R.x1-.06,y0+.80,z],.018,0xa6adb0,'普通',8)}
  for(const [p,q]of [[-203.15,R.flat],[R.flat,-209.05]])kit.pipe([R.x1-.06,rampLevel(p)+.80,p],[R.x1-.06,rampLevel(q)+.80,q],.021,0xb4babc,'普通',10)
 }
 // 窓。中ほどの縦の桟、上下の枠、手前に出る白い皿板。
 for(const [a,b,l,h,kind]of holes)if(kind==='窓'){
  const m=(a+b)/2,x=-292.66
  kit.box(x,(l+h)/2,m,.03,h-l,a-b,0,0x586c7a)
  for(const z of [a-.03,m+.14,b+.03])kit.box(x+.03,(l+h)/2,z,.05,h-l,.055,0,0x3b464d)
  for(const y of [l+.03,h-.03])kit.box(x+.03,y,m,.05,.055,a-b,0,0x3b464d)
  kit.box(x+.32,l+.015,m,.62,.03,a-b,0,FRAME)
 }
 // 設備の扉。
 {const [a,b,,h]=holes[3];kit.box(-292.64,h/2+.02,(a+b)/2,.05,h-.02,a-b-.04,0,0x50656a);kit.box(-292.60,.95,b+.16,.03,.12,.03,0,0x8b959b)}
 // 見切りの下の監視カメラ。
 {const z=-212.9,x=front(z);kit.box(x+.08,3.29,z,.10,.10,.10,0,0x2b3033);kit.pipe([x+.10,3.22,z],[x+.26,3.17,z+.06],.05,0x22272a,'普通',12)}
 return kit.end()
}
