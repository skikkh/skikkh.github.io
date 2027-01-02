// 東ゲート側の棟に残っていた、ぼやけた写真を貼った面（建物0群・46群）を、写真を使わない素材と立体に置き換える。
// 素材: 協会の360度実写 132・160・159（黒い平屋、設備棟、団体休憩所）、104・156（公式ストア、三菱未来館）。
// 裏側の窓、柱、換気口、扉の位置: 元の3Dに貼られていた画像を正面図に起こして読んだ。誤差は約0.2m。
// 裏側の壁の材料は、同じ棟の写真に写る面と同じと見なした。天井は屋根と同じ折板と見なした（室内の写真は無い）。
import * as T from './lib/three.module.min.js'
import {domeStop} from './ext-i-dome-stop.js'
import {infoFar} from './ext-i-info-far.js'
const deg=Math.PI/180
// 素材: 1 黒い石目の板、2 折板の裏、3 金属の板、4 茶色の横板と黒い柱、5 白い布、6 木の縦板、7 折板の屋根、8 半透明の波板、9 無地の金属
// 色は、協会の360度実写（夕方と昼）と国土交通省の3D都市モデルの写真（別の年月）の2つに共通する色。比べた値は返却I03の「色の根拠.md」。
// 屋根は地上から見えず資料が1つの物は、元の写真の平均の色のまま。東ゲートの4棟と公式ストアは、空中写真と2025年4月の斜め空撮（白い屋根との比）の間の値。
const SIDING=[.30,.285,.29],CEIL=[.60,.615,.64],ROOF=[.94,.965,.97],SLAT=[.30,.26,.24],SHEET=[.78,.785,.77],WOOD=[.86,.70,.605],BACKWOOD=[.645,.587,.535],SIDEWOOD=[.66,.55,.44]
const GREY=[.60,.615,.625],PLATE=[.275,.275,.28],FILM=[.66,.67,.685],STEEL=[.74,.755,.77],DARKROOF=[.33,.345,.37],WHITE=[.80,.81,.815]
// ノモの国の屋根は白いシート、西の縁は木の床（空中写真）。住友館の裏の事務棟は合板と焦げ茶の折板。
const DECK=[.55,.56,.57],SHEETROOF=[.80,.815,.815],STOREROOF=[.355,.39,.43],GATEROOF=[.77,.805,.855],SHELL=[.55,.585,.605],TOP=[.94,.95,.955],PLY=[.80,.635,.53],WIRE=[.50,.47,.485],CANOPY=[.66,.56,.46]
// 棟ごとの [角度, u0,u1,v0,v1, 壁, 屋根, 下面]。u,v は角度だけ回した会場座標。
const halls={
 0:[
  [39,242,280.8,-515.8,-441.1,[1,SIDING],[7,GATEROOF],[2,CEIL]],[39,399.1,455.7,-443,-425.9,[1,SIDING],[7,GATEROOF],[2,CEIL]],
  [39,399.1,455.7,-482,-450.3,[1,SIDING],[7,GATEROOF],[2,CEIL]],[39,399.1,455.7,-511,-486.6,[1,SIDING],[7,GATEROOF],[2,CEIL]],
  [17,317.6,346.2,-360.3,-340.2,[4,SLAT],[7,ROOF],[2,CEIL]],[22,346.9,358.2,-392.7,-327.7,[9,WHITE],[7,ROOF],[9,WHITE]],
  [0,488.8,510.9,-96.7,-74.6,[3,PLATE],[9,TOP],[3,PLATE]],[17,351,373,-368,-361.5,'殻']
 ],
 46:[
  [1.5,527.2,543.1,14.6,37.8,[5,SHEET],[5,TOP],[5,SHEET]],[78,87.4,163.3,-451.5,-442.1,[3,PLATE],[7,ROOF],[9,PLATE]],
  [39.5,396.1,448.4,-429,-375.1,[6,BACKWOOD],[7,STOREROOF],[6,BACKWOOD]],[1.5,478,491.2,-36,52,[3,GREY],[6,DECK],[9,GREY]],
  [1.5,478,524.2,-36,52,[3,GREY],[9,SHEETROOF],[9,GREY]],[-8,407,442.2,43.5,61.2,[3,PLY],[7,DARKROOF],[9,PLY]],
  [46.5,341,402.3,-416.1,-384.3,[8,FILM],[9,SHELL],[9,FILM]],// 南の停留所。屋根、軒、柱は木（実写149-0・150-1、wood.jpの昼の写真、空中写真）。下の細い柱の近景は既存の立体。最後の数は軒の下端の高さ。
  [-12,461,494.5,152,171,[9,STEEL],[6,CANOPY],[6,CANOPY],3.15]
 ]
}
// 離れて見る形の、東棟1と東棟3の軒下の壁。元は軒の先の位置に平らな1枚があり、窓、入口、自動販売機、壁画を隠していた。
// at は元の面の位置、to は作り直す位置（east-rooms.js の壁の厚みの中）、open は入口のくぼみ [左,右,高さ,奥の面]、lip は軒の幕板が無い範囲。
export const PARTS=[
 {c:[605,-69],axis:0,at:-27.09,to:-26.5,out:-1,span:[-7.43,7.33],top:4.18,open:[]},
 {c:[605,-69],axis:1,at:7.915,to:7.33,out:1,span:[-26.5,28.2],top:4.18,open:[]},
 {c:[605,-69],axis:1,at:-7.925,to:-7.43,out:-1,span:[-26.5,28.2],top:4.18,open:[[-13.77,-8.52,2.45,-3.97]],lip:[.61,28.22]},
 {c:[646,-119],axis:1,at:-11.26,to:-10.78,out:-1,span:[-27.2,28.05],top:4.2,open:[[-21.205,-17.62,2.45,-8.59],[-6.7,-5.17,2.3,-10.35],[5.84,7.45,2.3,-10.35]]}]
const PC=Math.cos(39.15*Math.PI/180),PS=Math.sin(39.15*Math.PI/180)
export const partOf=t=>PARTS.find(({c:[X,Z],axis,at})=>t.every(q=>{const x=q[0]-X,z=q[2]-Z,w=[x*PC+z*PS,z*PC-x*PS];return Math.abs(w[axis]-at)<.05&&Math.abs(w[1-axis])<28.4&&q[1]<4.45}))||null
// 東棟3の東端の妻面。南の壁を下げた分、端を新しい角で止める。軒の先の端は east-rooms.js の幕板がふさぐ。
export function eastEnd(t){
 const w=t.map(q=>[(q[0]-605)*PC+(q[2]+69)*PS,(q[2]+69)*PC-(q[0]-605)*PS])
 if(!t.every((q,i)=>Math.abs(w[i][0]-28.22)<.06&&Math.abs(w[i][1])<8&&q[1]<4.45)||!w.some(q=>q[1]>7.4))return false
 t.forEach((q,i)=>{if(w[i][1]>7.36){q[0]=605+w[i][0]*PC-7.36*PS;q[2]=-69+w[i][0]*PS+7.36*PC}})
 return true
}
export function partWall({c:[X,Z],axis,at,to,out,span,top,open,lip}){
 const r=[],put=(a,y,d)=>{const [u,v]=axis?[a,d]:[d,a];return [X+u*PC-v*PS,y,Z+u*PS+v*PC]}
 // 表が外を向く順に並べる。
 const quad=(p,q,s,t)=>{(axis?out<0:out>0)?r.push(p,s,q,p,t,s):r.push(p,q,s,p,s,t)}
 const wall=(a,b,y0,y1,d)=>quad(put(a,y0,d),put(b,y0,d),put(b,y1,d),put(a,y1,d))
 let a=span[0]
 for(const [l,e,h,back]of open){wall(a,l,-.02,top,to);wall(l,e,h,top,to);wall(l,e,-.02,h+.02,back);a=e}
 wall(a,span[1],-.02,top,to)
 if(lip){const d=at-out*.012;wall(...lip,2.59,top,d);quad(put(lip[0],2.6,to),put(lip[1],2.6,to),put(lip[1],2.6,d),put(lip[0],2.6,d))}
 return r
}
// 東棟2の、軒の先にある壁の三角形を、軒下の実際の壁の中へ下げる。[原点X,Z, 壁に沿う向き, 外向き, 範囲, 端]
const EAVES=[[595.2999,-99.0382,-.631353,.775496,-.775496,-.631353,-29.95,.75,-30,-.046],[616.6913,-81.5661,.775496,.631353,-.631353,.775496,-28.35,27.25,-27.53,28]]
export function underEave(t){
 for(const [x,z,ex,ez,nx,nz,a,b,c,e]of EAVES){
  if(!t.every(q=>{const X=q[0]-x,Z=q[2]-z,s=X*ex+Z*ez,d=X*nx+Z*nz;return d>.45&&d<.65&&s>a&&s<b&&q[1]<4.45}))continue
  // c〜e: 隣の面も同じだけ下がるので、壁の端を新しい角までで止める。
  for(const q of t){const X=q[0]-x,Z=q[2]-z,s=Math.min(e,Math.max(c,X*ex+Z*ez));q[0]=x+ex*s-nx*.09;q[2]=z+ez*s-nz*.09}
  return true
 }
 return false
}
// 東ゲート西棟のゲート側。壁の0.22m手前に、裏向きの面がもう1枚あり、軽い形で壁と窓をふさいでいた。
export const westGhost=t=>t.every(([x,,z])=>{const u=x*.631353-z*.775496-442.4899,d=x*.775496+z*.631353;return Math.abs(d-279.038)<.03&&u>8.6&&u<37.9})
export const tallGate=(t,scene,group)=>!!scene&&group===0&&Math.max(...t.map(q=>q[1]))>8&&t.every(q=>{const x=q[0]-595.2999,z=q[2]+99.0382,d=-.7755*x-.63135*z,s=-.63135*x+.7755*z;return d>.85&&d<1.1&&s>-28.1&&s<.4})
const frame=(a,x,z)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [x*c+z*s,-x*s+z*c]}
// ウーマンズ パビリオンの離れて見る形（近景は women-house.js）。白い木の格子と、淡い木の屋根。
const WOMEN=[0,350,443.6,13.2,30.4,[8,[.74,.725,.70]],[9,[.70,.625,.52]],[9,[.60,.55,.49]]]
// 案内所の離れて見る形の壁は、暗いガラスと黒い枠（実写164-2・122）。近景は既存の立体。
const GLASS=[.105,.118,.14]
// 壁の細部。[群, 右向きの軸x,z, 左端, 面の位置, 物…]。物は [種類, x0, x1, y0, y1]。x は外から見て左からの距離m。
const walls=[
 // 公式ストアの北東の裏
 [46,-.771,-.6368,-447.48,.6368,-.771,[['窓',14.2,18.9,3.9,5.6,2],['窓',26.1,30.8,3.9,5.6,2],['窓',35.7,38,4.45,5.5,1],['窓',43,45.2,4.45,5.5,1],['羽板',38.2,40.5,2.8,3.6],['柱',6.9,7.2,0,6],['柱',23.5,23.8,0,6],['柱',33.4,33.7,0,6],['灯',12.1,12.5,3.5,3.8],['灯',13,13.4,3.5,3.8]],1.8],
 // 公式ストアの南西の裏
 [46,.771,.6368,396.24,-.6368,.771,[['窓',13.8,18.2,4.1,5.55,2],['窓',33,37.4,4.1,5.55,2],['羽板',30.4,32.6,2.6,3.55],['柱',13.35,13.65,0,5.6],['柱',18.4,18.7,0,5.6],['柱',27.8,28.1,0,5.6],['柱',42.2,42.5,0,5.6],['灯',38,38.4,3.5,3.8],['灯',39.1,39.5,3.5,3.8],['腰',11.4,51.2,0,1]],1.8],
 // ノモの国の東の裏
 [46,0,-1,-34.57,1,0,[['窓',3.7,4.6,5.6,6.8,1],['窓',5.4,6.4,5.6,6.8,1],['窓',3.7,4.6,2,3.2,1],['窓',5.4,6.4,2,3.2,1],['扉',9.2,10.6,1.3,3.45],['箱',15.35,16.4,6.35,7.35],['箱',16.8,17.9,6.35,7.35],['機',14.8,15.8,0,2.1],['機',16.1,17.1,0,2.1],['機',17.4,18.4,0,2.1],['機',19.2,20.2,0,1.4],['機',20.5,21.5,0,1.4],['機',21.8,22.8,0,1.4]],0],
 [46,-1,0,-523.23,0,-1,[['窓',.6,4.2,6.4,7.1,3],['窓',7.9,9.6,6.4,7.1,1]],0],
 // 白い倉庫
 [46,0,1,28.92,-1,0,[['明',.2,17.2,2.5,3.75]],0],
 [46,-1,0,-542.01,0,-1,[['引',5,10,0,4.45],['箱',12.5,13.2,3.8,4.6]],0],[46,1,0,526.58,0,1,[['引',5,9.95,0,4.5],['箱',2.2,2.9,3.85,5],['箱',12.2,12.95,3.85,5]],0],
 // 店舗棟の裏
 [46,.208,.9781,87.92,-.9781,.208,[...[6.2,15.6,25,33.4,43.5,52.8,62,71.4].map(x=>['口',x,x+.85,2.55,2.8]),['箱',1.6,2.3,1.8,2.85],['箱',20.2,20.9,1.8,2.85],['扉',12.5,13.5,0,2.3],['機',21.7,23.4,0,.8],['機',27.7,28.7,0,1.7],['機',31,32,0,1.6],['機',40.2,41,0,1.7],['機',49.8,51.5,0,.75],['機',65,66.6,0,1.7],['機',67.6,69.5,0,1.7]],0],
 // 設備棟の南と東
 [0,.9573,.2892,319.27,-.2892,.9573,[['羽板',2.2,3.9,1.45,2.45],['羽板',5.8,7.4,1.45,2.45],['羽板',18.5,20,1.45,2.45],['羽板',22,23.6,1.45,2.45],['管',1,1.14,0,5.4],['管',12.3,12.44,0,1.6],['管',17.8,17.94,0,1.5],['管',20.3,20.44,0,1.5],['箱',24,24.6,1.1,2.3]],0],
 // 東ゲート西棟のゲート側の面。軽い形では窓も入口も無い1枚の壁になるので、軽い形にだけ付ける。
 // 位置は近景（service-east-gate.js と ext-w-access-entry.js）の硝子の列、扉、高い窓、箱、縦樋と同じ。
 [0,.631353,-.775496,442.4899,.775496,.631353,[['硝',2.55,13.2,.08,2.62,12],['窓',13.45,18.63,2.09,2.6,3],['硝',21.47,28.25,.08,2.62,6],...[[38.6,40.37],[40.6,42.37],[42.6,44.37],[44.53,46.3]].map(([l,r])=>['窓',l+.06,r-.06,2.09,2.6,2]),['箱',.885,1.667,.02,1.55],['箱',36.8,37.58,.02,1.55],['管',20.855,20.945,0,2.95],['管',28.555,28.645,0,2.95]],'遠'],
 [0,.2892,-.9573,339.63,.9573,.2892,[['羽板',4.3,5.8,1.45,2.45],['羽板',13.4,15.1,1.45,2.45],['箱',6.3,7.1,0,1.8],['管',8.1,8.25,0,2],['管',9.1,9.25,0,2],['管',10,10.15,0,2],['管',16.4,16.5,0,2],['管',17.2,17.3,0,2],['管',18.3,18.4,0,2]],0]
]
const GLSL=`
float iyH(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*19.19);}
float iyN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(iyH(i),iyH(i+vec2(1.,0.)),f.x),mix(iyH(i+vec2(0.,1.)),iyH(i+1.),f.x),f.y);}
// 間隔 w の継ぎ目。太さ t を1画素より細くならないようにならす。
float iyL(float s,float w,float t){float q=max(fwidth(s),1e-4),d=abs(fract(s/w+.5)-.5)*w;return (1.-smoothstep(t*.5,t*.5+q,d))*min(1.,t/q);}
float iySkin(float code,float s,float y){
 float q=max(fwidth(s),fwidth(y)),near=1.-smoothstep(.02,.09,q),mid=1.-smoothstep(.10,.40,q);
 if(code<1.5){
  float a=iyN(vec2(s*7.,y*46.)),b=iyN(vec2(s*21.+9.,y*120.)),c=iyN(vec2(s*1.3,y*5.)),d=iyN(vec2(s*.31,y*.9+4.));
  float v=1.+.24*(a-.5)*near+.16*(b-.5)*near+.16*(c-.5)*mid+.16*(d-.5);
  v+=.14*smoothstep(.80,.97,iyN(vec2(s*16.+31.,y*84.)))*near;
  return v*(1.-.30*iyL(s,3.03,.008)*mid)*(1.-.16*iyL(y,.455,.006)*near);
 }
 if(code<2.5||code>6.5&&code<7.5){
  float t=abs(fract(s/.5)-.5)*2.,r=smoothstep(.26,.40,t)-smoothstep(.86,1.,t)*.35;
  return mix(.92,mix(.74,1.06,r),1.-smoothstep(.05,.16,q))*(1.+.07*(iyN(vec2(s*.6,y*.6))-.5));
 }
 if(code<3.5){float p=floor(s/.9);return (1.+.05*(iyH(vec2(p,3.))-.5))*(1.-.38*iyL(s,.9,.012))*(1.+.06*(iyN(vec2(s*.8,y*1.7))-.5));}
 if(code<4.5){
  // 横に張った茶色の板と、約1mごとの黒い縦の柱。
  float p=floor(y/.15),f=1.-smoothstep(.03,.12,q),k=floor(s/1.05);
  float v=1.+(.22*(iyH(vec2(p,k))-.5)+.14*(iyN(vec2(s*2.5+p*5.,y*70.))-.5))*f+.10*(iyH(vec2(k,2.))-.5);
  return v*(1.-.35*iyL(y,.15,.008)*f)*(1.-.66*iyL(s,1.05,.14));
 }
 if(code<5.5)return (1.+.05*(iyN(vec2(s*.9,y*.35))-.5)+.03*(iyN(vec2(s*5.,y*1.2))-.5))*(1.-.13*iyL(s,1.1,.03));
 if(code<6.5){
  float p=floor(s/.105),f=1.-smoothstep(.03,.12,q);
  float v=1.+.20*(iyH(vec2(p,5.))-.5)*f+.15*(iyN(vec2(s*62.,y*1.6+p*7.))-.5)*near+.10*(iyN(vec2(s*.7,y*.8))-.5);
  vec2 k=vec2(fract(s/.105)-.5,y*1.4+iyH(vec2(p,1.))*3.),c=vec2(k.x*.105,(fract(k.y)-.5)/1.4);
  v*=1.-.45*step(.88,iyH(vec2(p,floor(k.y))))*(1.-smoothstep(.006,.013,length(c*vec2(1.,.7))))*near;
  return v*(1.-.42*iyL(s,.105,.004)*f)*(1.-.18*smoothstep(1.2,.0,y));
 }
 if(code<8.5){
  float w=.5+.5*sin(s*82.7),f=1.-smoothstep(.012,.05,q);
  return (1.+.16*(w-.5)*f)*(1.-.34*iyL(s,1.82,.10))*(1.-.24*iyL(y,1.35,.06))*(1.+.08*(iyN(vec2(s*.4,y*.5))-.5));
 }
 if(code>11.5){
  // 南の停留所の木の六角の格子と黒い板。離れて見る軽い形だけ。
  vec2 k=vec2(s,y)/vec2(.62,1.07),a=(fract(k)-.5)*vec2(.62,1.07),b=(fract(k+.5)-.5)*vec2(.62,1.07),h=abs(dot(a,a)<dot(b,b)?a:b);
  return mix(.17,1.,smoothstep(.255-q*.5,.255+q*.5+.001,max(h.x,dot(h,vec2(.5,.866)))));
 }
 if(code>9.5&&code<10.5){
  // 互い違いに重なる輪。線は濃い灰色、布は淡い桃色と灰色。
  float v=1.;for(int i=0;i<2;i++){vec2 k=vec2(s+float(i)*.47,y+float(i)*.41)/.95,o=floor(k);float d=length(fract(k)-.5),h=iyH(o+float(i)*7.);v*=mix(1.,.45,(1.-smoothstep(.03,.03+q,abs(d-.44)))*min(1.,.06/max(q,.01)));v*=mix(1.,.72+.75*h,(1.-smoothstep(.40,.46,d))*.6);}
  return v;
 }
 return 1.+.05*(iyN(vec2(s*1.1,y*1.1))-.5);
}
`
// ノモの国の膜の殻だけを選ぶ。棟の屋根の上の箱と、奥の壁は残す（近い形にもある）。
const nomoVault=t=>Math.max(...t.map(q=>q[2]))<28.6&&t.some(([x,,z])=>x<508&&(z<28.6&&z>-1.2&&x<490.7||z< -.5&&-.525*(x-504)-.851*(z+8.69)>.9))
export function yardWalls(key,meshes,light,scene){
 const name='東ゲート側の棟の壁と天井',group=+key,list=!scene?halls[group]:group===46?[...halls[46],WOMEN]:halls[group]?.map(h=>h[1]===488.8?[...h.slice(0,5),[3,GLASS],h[6],h[7]]:h)
 if(!list||meshes.some(m=>m.name===name))return
 const remade=new Set(),P=[],C=[],U=[],V=[];let count=0,dome=null,info=null
 // 窓の周りの壁は、window-runs.js が別の部品（外装102・104・107）へ移し、棟の子として付ける。棟の面だけを見ると写真が残る。
 const parts=meshes.flatMap(m=>[m,...m.children.filter(c=>/^外装\d/.test(c.name)).flatMap(c=>c.children)])
 for(const m of parts){
  const g=m.geometry,raw=g?.attributes?.position,kept=g?.userData?.eastSkin
  if(!raw||!raw.array?.length&&!kept||m.isInstancedMesh)continue
  // 別の処理が切り出した、番号の無い面（扉の周りなど）は、会場の座標に直して読む。
  const loose=!g.index&&!!m.material?.uniforms?.tex?.value,I=g.index?.array??(loose?Uint32Array.from({length:raw.count},(_,i)=>i):null)
  if(!I)continue
  if(loose)m.updateWorldMatrix(true,false)
  // この部品は訪問のたびに付け直して使い回す。外す前の形を覚えておき、2回目以降も同じ壁を作る。
  const first=loose?g.userData.eastSkin??={p:Float32Array.from(raw.array),v:g.attributes.venue?.array?.[0]||0}:null
  const p=first?new T.BufferAttribute(first.p.slice(),3).applyMatrix4(m.matrixWorld):raw,mark=i=>first?first.v:g.attributes.venue?.getX(i)||0
  // 停留所の殻は、写真の無い裏の面もまとめて外す。
  const skin=m.material?.uniforms?.mapped?.value&&(loose||/^(\d-|$)/.test(m.userData.label??'x')),stop=list.find(h=>h[5]==='殻')
  if(!skin&&!(stop&&m.userData.group===0&&g.attributes.venue))continue
  const cut=[]
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const x=p.getX(I[i]),z=p.getZ(I[i]);if(x<(scene?350:390)||z>70)continue
   const h=(skin?list:[stop]).find(([a,u0,u1,v0,v1])=>[0,1,2].every(k=>{const [u,v]=frame(a,p.getX(I[i+k]),p.getZ(I[i+k]));return u>u0&&u<u1&&v>v0&&v<v1}))
   if(!h)continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   // 東ゲート西棟。元の屋根は5.12mの平らな面で、軒の天端4.4mとの間が開いて裏が見えた。実写132-0・132-4・159-2では、軒の上に屋根は見えない。
   if(h[1]===242)for(const q of t)q[1]=Math.min(q[1],4.405)
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   cut.push(i);count++
   if(h[1]===488.8)info??=mark(I[i])
   if(h[5]==='殻'){dome??=mark(I[i]);continue}
   // 団体休憩所側の壁は、窓と搬入口のある立体（visitor-east-back.js）が近景にある。その手前をふさいでいた写真の面は、外すだけにする。
   if(!scene&&group===0&&t.every(q=>Math.abs((q[0]-466.51)*.7755+(q[2]+190.81)*.6314)<.25))continue
   // 東ゲート東棟2（0-3）のゲート側。離れて見る形だけ、高さ8.36mの1枚の面が、高窓のある実寸の壁（east-rooms.js、天端4.4m）の手前をふさいでいた。
   if(tallGate(t,scene,group)||scene&&group===0&&westGhost(t))continue
   // 同じ棟の軒下の壁。軽い形では軒の先の位置にあり、高窓と入口（east-rooms.js）を隠していた。窓の面のすぐ奥へ下げる。
   if(scene&&group===0&&!underEave(t))eastEnd(t)
   // 東棟1（0-8）と東棟3（0-1）の軒下の壁は、入口のくぼみがあるので、面ごと作り直す。1面につき最初の三角形の番で全部を置く。
   const part=scene&&group===0?partOf(t):null
   if(part){if(remade.has(part))continue;remade.add(part)}
   // 床下を向く底の面は見えない。
   if(l<1e-7||n[1]<-.7*l&&Math.max(t[0][1],t[1][1],t[2][1])<.3)continue
   const flat=Math.abs(n[1])>.55*l,slope=Math.abs(n[1])/l,
    // ノモの国の針金の膜。離れて見る軽い形では外し、鋼管と布の立体（ext-i-nomo-far.js）に任せる。
    wire=scene&&group===46&&h[1]===478&&nomoVault(t),
    [code,rgb]=wire?[10,WIRE]:scene&&h[8]&&x<490.6?[12,CANOPY]:flat?(n[1]>0?h[6]:h[7]):h[8]&&t.every(q=>q[1]>h[8])?h[6]:h[5],id=mark(I[i])
   if(wire)continue
   // 折板の山は棟の短い辺の向きに通す。
   const long=h[2]-h[1]>h[4]-h[3]
   // 公式ストアの南西の面は、雨の当たる面より木の色が濃い（wood.jpの昼の写真 P1199928・P1056325）。
   const tone=rgb===BACKWOOD&&!flat&&(-.6368*n[0]+.771*n[2])>.9*l?SIDEWOOD:rgb
   // 壁の向きは棟の角度から1度刻みにそろえ、棟の中心から測る。三角形ごとの向きの誤差で継ぎ目が途切れるのを防ぐ。
   const w=h[0]*deg+Math.round((Math.atan2(n[2],n[0])-h[0]*deg)/deg)*deg,nx=Math.cos(w),nz=Math.sin(w)
   const uc=(h[1]+h[2])/2,vc=(h[3]+h[4])/2,ca=Math.cos(h[0]*deg),sa=Math.sin(h[0]*deg),ox=uc*ca-vc*sa,oz=uc*sa+vc*ca
   for(const q of part?partWall(part):t){
    P.push(...q);C.push(...tone);V.push(id)
    const s=flat?frame(h[0],q[0],q[2])[long?0:1]:(q[0]-ox)*nz-(q[2]-oz)*nx
    U.push(code,s)
   }
  }
  if(cut.length&&loose){if(raw.array?.length){for(const i of cut)for(const k of [1,2])raw.setXYZ(i+k,raw.getX(i),raw.getY(i),raw.getZ(i));raw.needsUpdate=true}}
  else if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!count)return
 const wood=P.length/9
 if(dome!==null)domeStop((t,k)=>{P.push(...t);for(let i=0;i<3;i++){C.push(...k);U.push(11,0);V.push(dome)}},!scene)
 // 壁の細部。面の位置は、いま作った壁の三角形から決める。
 for(const [gr,ex,ez,a0,nx,nz,items,only] of walls){
  if(gr!==group||only==='遠'&&!scene)continue
  const hit=[]
  for(let i=0;i<wood*9;i+=9){
   const q=[0,3,6].map(k=>[P[i+k]*ex+P[i+k+2]*ez-a0,P[i+k+1],P[i+k]*nx+P[i+k+2]*nz])
   if(Math.max(...q.map(t=>t[2]))-Math.min(...q.map(t=>t[2]))>.06)continue
   const ax=P[i+3]-P[i],az=P[i+5]-P[i+2],ay=P[i+4]-P[i+1],bx=P[i+6]-P[i],bz=P[i+8]-P[i+2],by=P[i+7]-P[i+1]
   if((ay*bz-az*by)*nx+(ax*by-ay*bx)*nz<=1e-6)continue
   // 同じ向きの別の棟の面が、同じ左右の範囲に重なる。西棟の面だけを使う。
   if(only&&Math.abs(q[0][2]-278.82)>.05)continue
   q.id=V[i/3];hit.push(q)
  }
  for(const [kind,x0,x1,y0,y1,panes=1] of items){
   const cx=(x0+x1)/2,cy=(y0+y1)/2;let D=null,id=0
   for(const q of hit){
    const [a,b,c]=q
    const s=(p,q)=>(q[0]-p[0])*(cy-p[1])-(q[1]-p[1])*(cx-p[0]),A=s(a,b),E=s(b,c),F=s(c,a)
    if(Math.min(A,E,F)<-.02&&Math.max(A,E,F)>.02)continue
    // 極小の三角形は、離れていても上の判定を通る。中心が三角形の範囲に無ければ外す。
    if(cx<Math.min(a[0],b[0],c[0])-.02||cx>Math.max(a[0],b[0],c[0])+.02||cy<Math.min(a[1],b[1],c[1])-.02||cy>Math.max(a[1],b[1],c[1])+.02)continue
    // 西棟の壁は軸からわずかに傾き、角の値では中央で壁に埋まる。軽い形の窓は、中心の真下の壁の位置に置く。
    const d=only?(F*b[2]+A*c[2]+E*a[2])/(A+E+F):a[2]
    if(D===null||d>D){D=d;id=q.id}
   }
   if(D===null)continue
   const at=(x,y,d)=>[ex*(a0+x)+nx*(D+d),y,ez*(a0+x)+nz*(D+d)]
   const box=(x0,x1,y0,y1,d0,d1,k)=>{
    const c=(i,j,h)=>at(i?x1:x0,j?y1:y0,h?d1:d0)
    for(const f of [[c(0,0,1),c(1,0,1),c(1,1,1),c(0,1,1)],[c(1,0,1),c(1,0,0),c(1,1,0),c(1,1,1)],[c(0,0,0),c(0,0,1),c(0,1,1),c(0,1,0)],[c(0,1,1),c(1,1,1),c(1,1,0),c(0,1,0)],[c(0,0,0),c(1,0,0),c(1,0,1),c(0,0,1)]])
     for(const j of [0,1,2,0,2,3]){P.push(...f[j]);C.push(...k);U.push(9,0);V.push(id)}
   }
   const rim=(w,d,k)=>{box(x0-w,x1+w,y1,y1+w,0,d,k);box(x0-w,x1+w,y0-w,y0,0,d+.02,k);box(x0-w,x0,y0,y1,0,d,k);box(x1,x1+w,y0,y1,0,d,k)}
   const FR=group===46&&ex*ex<.7&&ex*ex>.5?[.30,.29,.285]:[.52,.515,.51],GL=[.16,.19,.215]
   if(kind==='窓'||kind==='硝'){
    // 硝は、奥の明るい室内が透けて見える硝子の列。近い形の昼の見え方（平均の明るさ）に合わせる。
    box(x0,x1,y0,y1,0,.012,kind==='硝'?[.97,.97,.965]:GL);rim(.05,.05,FR)
    for(let i=1;i<panes;i++){const x=x0+(x1-x0)*i/panes;box(x-.03,x+.03,y0,y1,0,.045,FR)}
    if(!scene)box(x0-.09,x1+.09,y0-.09,y0-.05,0,.10,[.66,.655,.64])
   }else if(kind==='羽板'){
    box(x0,x1,y0,y1,0,.01,[.10,.10,.105]);rim(.04,.07,FR)
    if(!scene)for(let y=y0+.06;y<y1-.02;y+=.085)box(x0,x1,y,y+.022,.01,.06,[.42,.42,.425])
   }else if(kind==='柱')box(x0,x1,y0,y1,0,.10,BACKWOOD.map(v=>v*1.10))
   else if(kind==='腰')box(x0,x1,y0-.02,y1,0,.035,[.64,.645,.645])
   else if(kind==='明'){
    box(x0,x1,y0,y1,0,.012,[.74,.80,.81]);rim(.05,.03,[.70,.705,.70])
    if(!scene)for(let x=x0+1.1;x<x1;x+=1.1)box(x-.02,x+.02,y0,y1,0,.025,[.70,.71,.71])
   }else if(kind==='引'){
    const n=4,w=(x1-x0)/n;for(let i=0;i<n;i++)box(x0+i*w+.012,x0+(i+1)*w-.012,y0+.03,y1,0,i%2?.05:.085,[.74,.745,.73])
    box(x0-.35,x1+.35,y1,y1+.16,0,.16,[.66,.665,.655]);if(!scene)for(const s of [-1,1])box((x0+x1)/2+s*.13-.02,(x0+x1)/2+s*.13+.02,.95,1.3,.08,.13,[.30,.30,.30])
   }else if(kind==='扉'){
    box(x0,x1,y0,y1,0,.03,[.46,.475,.49]);rim(.05,.06,[.36,.365,.37]);if(!scene)box(x1-.13,x1-.09,y0+.92,y0+1.06,.03,.085,[.70,.70,.70])
   }else if(kind==='管'){
    const r=(x1-x0)/2;for(let i=0;i<6;i++){const a=i*60*deg-30*deg,b=a+60*deg,q=(t,y)=>at(cx+r*Math.sin(t),y,r+.05+r*Math.cos(t));const f=[q(a,y0),q(b,y0),q(b,y1),q(a,y1)];for(const j of [0,1,2,0,2,3]){P.push(...f[j]);C.push(.60,.61,.62);U.push(9,0);V.push(id)}}
    if(!scene)for(let y=y0+.5;y<y1;y+=1.4)box(x0-.03,x1+.03,y,y+.03,0,.07+2*r,[.42,.42,.42])
   }else if(kind==='灯'){box(cx-.04,cx+.04,cy-.04,cy+.04,0,.22,[.16,.16,.16]);box(x0,x1,y0,y1,.18,.26,[.15,.15,.155])}
   else if(kind==='口'){box(x0,x1,y0,y1,0,.14,[.07,.07,.075]);if(!scene)box(x0-.03,x1+.03,y1,y1+.03,0,.18,[.32,.32,.33])}
   else if(kind==='箱'){box(x0,x1,y0,y1,0,.28,WHITE);if(!scene)box(x0+.06,x1-.06,y0+.08,y1-.08,.28,.29,[.70,.71,.715])}
   else if(kind==='機'){
    // 室外機。前に丸い格子、下に足。
    const n=Math.max(1,Math.round((x1-x0)/.95)),w=(x1-x0)/n
    for(let i=0;i<n;i++){
     const a=x0+i*w+.03,b=x0+(i+1)*w-.03;box(a,b,y0+.08,y1,.12,.50,[.72,.725,.715]);if(scene)continue
     for(const s of [a+.08,b-.14])box(s,s+.06,y0-.02,y0+.08,.12,.50,[.34,.34,.34])
     for(let cy0=y0+.12;cy0+.55<y1+.05;cy0+=.62){
      const r=Math.min(.26,(b-a)/2-.05),mx=(a+b)/2,my=cy0+.3
      for(let j=0;j<16;j++){const q=[j,j+1].map(v=>[mx+r*Math.cos(v*22.5*deg),my+r*Math.sin(v*22.5*deg)]);for(const v of [[mx,my],...q]){P.push(...at(v[0],v[1],.508));C.push(.17,.175,.18);U.push(9,0);V.push(id)}}
      for(let j=-2;j<=2;j++){const y=my+j*r*.36,h=Math.sqrt(Math.max(0,r*r-(y-my)**2));box(mx-h,mx+h,y-.006,y+.006,.508,.52,[.60,.60,.60])}
     }
    }
   }
  }
 }
 // 東ゲート広場の案内所。近い形の窓と入口は service-info-east.js が作る。離れて見る形だけに置く。
 if(scene&&info!==null)infoFar((f,k)=>{for(const j of [0,1,2,0,2,3]){P.push(...f[j]);C.push(...k);U.push(9,0);V.push(info)}})
 const n=P.length/3,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:n},(_,i)=>i));g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,group),a='vec3 base=tint*col;'
 if(mat.fragmentShader?.includes(a))mat.fragmentShader=mat.fragmentShader.replace('void main(',GLSL+'\nvoid main(').replace(a,a+'\n base*=iySkin(U.x,U.y,P.y);')
 else console.warn('東ゲート側の壁 材質の式が変わりました')
 // 停留所の殻の夜の色つきの光。範囲と色は surveyed-utilities.js の northShade と同じ（菊川工業の夕景）。
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(dome!==null&&mat.fragmentShader?.includes(end))mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(U.x>10.5&&power>0.){
   float dv=dot(P.xz-vec2(443.77162,-247.97298),vec2(-.2916252,.9565327));
   float inside=clamp(-dot(n.xz,vec2(-.2916252,.9565327))*.76-.62*n.y,.0,1.);
   vec3 hue=mix(mix(vec3(.052,.598,1.),vec3(.407,.968,.402),smoothstep(1.67,4.53,P.y)),vec3(1.,.643,.212),smoothstep(4.76,5.82,P.y));
   result+=power*hue*((.012+.50*inside)*(.47+.53*smoothstep(.18,1.21,dv))+.165*smoothstep(1.3,3.3,dv)*(1.-smoothstep(.48,1.55,P.y)));
  }
 `+end)
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=group;m.userData.count=count
 meshes.push(m)
 if(scene)scene.add(m)
}
