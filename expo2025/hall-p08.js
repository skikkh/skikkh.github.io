// P08 モザンビーク館。受付、展示室、物販、階段と2階映像室を一つの歩行経路に接続する。
// 寸法と通行は hall-p08-plan.js、印刷と画面は hall-p08-art.js。u=右、y=高さ、d=奥行き(m)。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {firstPrint} from './panel-print.js'
import {artwork,outline} from './hall-p08-art.js'
import * as Q from './hall-p08-plan.js'
const {F,P:PF,L,M,HC,DM,DB,TOP,EDGE,AXIS,world,local,hull}=Q
const tau=Math.PI*2,{sin,cos,hypot,min,max,abs}=Math
// 質感の番号。頂点のuv.xへ入れ、描画回数を増やさない。
const paint=0,deck=1,pale=2,grass=3,carpet=4,rubber=5,steel=6,glow=7,hazard=8,rope=9,roof=10,vinyl=11,cloth=12
const white=0xe4dfd6,beige=0xcfc7b9,lilac=0xc2bfc4,black=0x17171b,iron=0x3a3b41,grey=0x85868a,oak=0xd8b88b,brown=0x5b3527,cream=0xf0d6a0,yellow=0xe9b23a,navy=0x32639c,moss=0x4b6e5a,timber=0x97816a
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const k=hypot(...a)||1;return a.map(v=>v/k)},along=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function builder(){
 const pos=[],normal=[],color=[],uv=[],index=[]
 const spot=([u,y,d])=>{const [x,z]=world(u,d);return [x,y,z]}
 function face(pts,k,kind=paint,coords,param=0){
  const w=pts.map(spot),j=pos.length/3
  let n=[0,0,0]
  for(let i=2;i<w.length;i++)n=n.map((v,a)=>v+cross(sub(w[i-1],w[0]),sub(w[i],w[0]))[a])
  n=unit(n)
  const rgb=Array.isArray(k)?k:[(k>>16)/255,(k>>8&255)/255,(k&255)/255]
  w.forEach((p,i)=>{pos.push(...p);normal.push(...n);color.push(...rgb);uv.push(...(coords?coords[i]:[kind,param]))})
  for(let i=2;i<w.length;i++)index.push(j,j+i-1,j+i)
 }
 function box(u0,y0,d0,u1,y1,d1,k,kind,param){
  const p=(a,b,c)=>[a?u1:u0,b?y1:y0,c?d1:d0]
  for(const q of [[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[0,1,1],[1,1,1],[1,0,1]],[[0,0,0],[0,1,0],[0,1,1],[0,0,1]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[0,0,1],[1,0,1],[1,0,0]]])face(q.map(a=>p(...a)),k,kind,null,param)
 }
 const floor=(u0,d0,u1,d1,y,k,kind,param)=>face([[u0,y,d0],[u0,y,d1],[u1,y,d1],[u1,y,d0]],k,kind,null,param)
 // 壁の一枚。axis='u'ならその位置で奥行き方向、'd'なら左右方向に延びる。
 const wall=(axis,at,a,b,y0,y1,k,kind)=>face((axis==='u'?[[at,y0,a],[at,y0,b],[at,y1,b],[at,y1,a]]:[[a,y0,at],[b,y0,at],[b,y1,at],[a,y1,at]]),k,kind)
 function tube(a,b,r,k,kind=steel,n=8,r2=r,cap=true){
  const ax=unit(sub(b,a)),u=unit(cross(ax,abs(ax[1])>.95?[1,0,0]:[0,1,0])),v=cross(ax,u)
  const at=(p,q,i)=>p.map((c,j)=>c+q*(cos(i*tau/n)*u[j]+sin(i*tau/n)*v[j]))
  const A=[],B=[];for(let i=0;i<n;i++){A.push(at(a,r,i));B.push(at(b,r2,i))}
  for(let i=0;i<n;i++)face([A[i],A[(i+1)%n],B[(i+1)%n],B[i]],k,kind)
  if(cap){if(r>0)face(A,k,kind);if(r2>0)face(B,k,kind)}
 }
 const post=(u,d,y0,y1,r,k,kind,n,r2)=>tube([u,y0,d],[u,y1,d],r,k,kind,n,r2)
 // 版を四隅へ貼る。左上・右上・右下・左下。値は明るさと自発光。
 function print(part,a,b,c,d,emit=0,bright=1,crop=[0,0,1,1],flag=0){
  const [l,t,r,e]=part.uv,X=s=>l+(r-l)*s,Y=s=>t+(e-t)*s
  face([a,b,c,d],[bright,emit,flag],0,[[X(crop[0]),Y(crop[1])],[X(crop[2]),Y(crop[1])],[X(crop[2]),Y(crop[3])],[X(crop[0]),Y(crop[3])]])
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeBoundingSphere();return g
 }
 return {face,box,floor,wall,tube,post,print,geometry,get count(){return index.length/3}}
}
const steps=(n,fn)=>{for(let i=0;i<n;i++)fn(i,n)}
// 建物の殻。床、壁、天井、中2階、階段、窓。
function shell(b,pages,book,glass){
 const {box,floor,wall,tube,post,face}=b,{parts}=book
 const show=(name,...a)=>pages[parts[name].page].print(parts[name],...a)
 // --- 床。黄色の出口通路、黒い境、青い入口、緑の右側、一段高い展示床。
 floor(EDGE,2.08,4.85,DB,F,yellow,rubber);floor(4.85,2.08,5.24,DB,F,0x35343a,rubber)
 face([[5.24,F,2.08],[5.24,F,DB],[8.25,F,DB],[8,F,10.4],[8,F,2.08]],navy,rubber);face([[8,F,2.08],[8,F,10.4],[8.25,F,DB],[12,F,DB],[12,F,2.08]],moss,rubber)
 floor(9.3,.1,12,2.08,F,0x4b4a4e,vinyl)
 floor(3.22,-.02,8.23,2.1,F-.004,0x716f70,vinyl)
 floor(.05,4.66,EDGE,13.55,PF,0xa9a8aa,vinyl);floor(.05,.05,EDGE,4.66,PF,0x557a38,grass);floor(EDGE,.05,3.12,2.1,PF,0x557a38,grass);floor(.05,13.55,EDGE,14.95,PF,0x557a38,grass)
 show('街の床',[.05,PF,16.9],[EDGE-.05,PF,16.9],[EDGE-.05,PF,14.95],[.05,PF,14.95]);floor(.05,16.9,EDGE,20.45,PF,0x211f25,vinyl);floor(.05,20.45,EDGE,DB,PF,0x1b3767,vinyl)
 wall('u',EDGE,2.1,DB,F,PF,0xd99f31);wall('d',2.1,EDGE,3.12,F,PF,0xd99f31);floor(EDGE-.05,4.7,EDGE+.004,DB,PF+.004,yellow,hazard)
 // --- 壁。東の外壁、隣館との界壁、前面、奥。
 wall('u',.06,0,DB,F,TOP+.2,beige);wall('u',11.99,4.9,DB,F,TOP+.2,beige);wall('u',12,0,4.9,F,TOP+.2,cream)
 wall('d',.08,0,3.12,F,HC,cream);wall('u',3.12,.08,2.12,F,HC,white);box(9.3,F,.08,9.36,HC,2.12,white)
 for(const [a,c] of [[3.12,3.24],[5.6,5.85],[8.21,9.36]])wall('d',2.12,a,c,F,3,white)
 wall('d',2.12,3.12,9.36,3,HC,white);wall('d',.1,9.36,12,F,L,white)
 wall('d',DB,0,12,F,5.12,cream);wall('d',DB+.35,0,12,5.12,TOP+.2,0x3b3734);floor(0,DB,12,DB+.35,5.12,0xb7a88b,paint)
 // --- 天井裏まで見える展示室。折板、梁、配管、空調、照明レール。
 floor(0,DM-.1,12,DB+.4,TOP+.22,0x6d6b68,roof)
 for(const u of [1.3,3.35,5.45,7.55,9.7,11.3])box(u-.07,TOP-.14,DM,u+.07,TOP+.2,DB+.3,0x2b2a2c,steel)
 for(const d of [14.2,17.6,21])for(let i=0;i<5;i++){const a=1.3+i*2.1;tube([a,TOP-.1,d],[a+2,TOP+.14,d+1.7],.012,0x77736d,steel,4);tube([a+2,TOP-.1,d],[a,TOP+.14,d+1.7],.012,0x77736d,steel,4)}
 for(const [a,c,r] of [[[10.9,6.55,12],[10.9,6.55,21.6],.05],[[11.25,6.4,12],[11.25,6.4,22.4],.05],[[11.55,6.2,12],[11.55,6.2,22.7],.035]])tube(a,c,r,0x8f9092,steel,8)
 for(const [a,c,r] of [[[.4,6.45,21.9],[11.4,6.45,21.9],.16],[[2,6.2,22.45],[11.6,6.2,22.45],.1],[[3.4,6.75,12],[3.4,6.4,13],.17]])tube(a,c,r,0xb1b0ad,steel,12)
 steps(15,i=>{const d=13+i*.62;box(.5,6.32,d,1.1,6.35,d+.04,0x77766f,steel)});for(const u of [.5,1.1])box(u-.02,6.28,12.8,u+.02,6.38,22,0x77766f,steel)
 for(const [u,d] of [[10.35,14.2],[10.35,17.9],[2.2,19.4],[6.4,20.6]])cassette(b,u,d,5.86,.62,TOP)
 for(const u of [4.4,8.9]){box(u-.012,6.03,12.4,u+.012,6.06,22,black,steel);for(let i=0;i<9;i++)lamp(b,u,12.9+i*1.08,6.02,i%2?.35:-.35,i%3?-.2:.3)}
 // --- 中2階の床版と前面。窓は4組3枚ずつ、写真2枚から求めた位置。
 const [w,o]=[[[1.22,3.65],[3.81,6.26],[6.4,8.76],[8.95,11.31]],[4.09,6.24]]
 floor(0,.05,9.36,DM,HC,0xe5dccb);floor(9.36,Q.D1,12,DM,HC,0xe5dccb);floor(9.36,.05,12,.1,HC,white)
 for(const [a,c,e,g] of [[0,.05,9.36,DM],[9.36,Q.D1,12,DM]])floor(a,c,e,g,M,0x77746f,carpet)
 wall('d',Q.D1,9.36,12,HC,M,0xddd6ca);wall('u',9.36,.1,Q.D1,HC,M,0xddd6ca)
 wall('d',DM,0,12,HC,o[0],beige);wall('d',DM,0,12,o[1],TOP+.2,beige)
 for(const [a,c] of [[0,w[0][0]],[w[0][1],w[1][0]],[w[1][1],w[2][0]],[w[2][1],w[3][0]],[w[3][1],12]])wall('d',DM,a,c,...o,beige)
 for(const [a,c] of w){
  for(const [x0,y0,x1,y1] of [[a,o[0],c,o[0]+.05],[a,o[1]-.05,c,o[1]],...[0,1,2,3].map(i=>{const x=a+(c-a-.05)*i/3;return [x,...o.slice(0,1),x+.05,o[1]]})])box(x0,y0,DM-.05,x1,y1,DM+.03,black,steel)
  glass.face([[a,o[0],DM-.01],[c,o[0],DM-.01],[c,o[1],DM-.01],[a,o[1],DM-.01]],0xffffff,0,null,1);glass.face([[a,o[0],DM-.03],[c,o[0],DM-.03],[c,5.12,DM-.03],[a,5.12,DM-.03]],0xffffff,0,null,2)
 }
 // 客が入らない事務室。外から見える奥行き、机と椅子だけ。
 wall('d',8.35,0,12,M,6.52,0xe8e3da);floor(0,8.35,12,DM-.05,6.52,0xe8e3da);for(const u of [.08,3.73,6.33,8.86,11.98])wall('u',u,8.35,DM-.05,M,6.52,0xded8cd)
 for(const u of [1.7,4.3,6.9,9.5]){box(u,4.5,10.2,u+1.45,4.54,10.95,oak,pale);box(u+.08,M,10.86,u+1.37,4.5,10.9,0xa9abad);box(u+.45,4.3,9.55,u+.95,4.36,10,white,cloth);box(u+.45,4.36,9.5,u+.95,5.1,9.57,white,cloth);post(u+.7,9.78,M,4.3,.04,iron,steel)}
 for(const [u,d] of [[2,10.4],[4.8,10.4],[7.4,10.4],[10.2,10.4]])b.box(u,6.49,d,u+.5,6.515,d+.5,0xfff1d6,glow,1)
 // --- 隔壁と灰色の壁。
 box(5.66,F,2.1,5.78,HC,8.55,cream);show('地図壁',[5.784,HC,2.1],[5.784,HC,8.55],[5.784,F,8.55],[5.784,F,2.1]);relief(b,pages,parts);show('見送り壁',[5.656,HC,8.55],[5.656,HC,2.1],[5.656,F,2.1],[5.656,F,8.55])
 box(11.9,F,4.86,11.99,HC,12.02,lilac);show('肖像壁',[11.896,HC,12],[11.896,HC,4.9],[11.896,F,4.9],[11.896,F,12])
 show('階段壁',[11.986,TOP,4.9],[11.986,TOP,.08],[11.986,F,.08],[11.986,F,4.9]);show('資源の壁',[11.97,6.95,.12],[9.37,6.95,.12],[9.37,3.05,.12],[11.97,3.05,.12])
 // 踊り場の低い棚。写真で壁面から張り出す。
 box(9.36,L-.02,.1,11.99,3.05,.34,white);box(11.8,3.0,.34,11.99,3.05,Q.D1,white)
 show('目の作品',[11.05,2.86,.35],[9.9,2.86,.35],[9.9,2.44,.35],[11.05,2.44,.35])
 for(const [u,h] of [[11.55,.34],[10.4,.24],[9.75,.32]]){post(u,.22,3.05,3.05+h*.55,.025,0x4c3426,steel,6);post(u,.22,3.05+h*.55,3.05+h,.045,0x6b4a30,steel,6,.02)}
 show('奥壁',[0,5.12,DB-.004],[12,5.12,DB-.004],[12,F,DB-.004],[0,F,DB-.004])
 for(const [u,e] of [[8.7,.36],[8.7,0]])if(e)show('紋',[9.32,3.18,2.125],[8.28,3.18,2.125],[8.28,2.06,2.125],[9.32,2.06,2.125])
 // --- 階段。11段ずつ二折り、踏み面0.3m・蹴上げ約0.169m。手すりと裏板。
 const rise=(L-F)/Q.RISERS,go=(Q.D1-Q.D0)/Q.RISERS
 steps(Q.RISERS,i=>{
  const d=Q.D1-(i+1)*go,y=F+(i+1)*rise,e=Q.D0+i*go,z=L+(i+1)*rise
  box(10.76,y-.04,d,11.8,y,d+go+.02,0x5a5654,carpet);wall('d',d+go,10.76,11.8,y-rise,y-.04,0x3c3a3b,steel)
  box(9.44,z-.04,e-.02,10.58,z,e+go,0x5a5654,carpet);wall('d',e,9.44,10.58,z-rise,z-.04,0x3c3a3b,steel);box(9.44,z-.2,e,10.58,z-.17,e+go,0x232327,steel)
 })
 for(const [u,a,c] of [[10.74,[F,Q.D1],[L,Q.D0]],[11.82,[F,Q.D1],[L,Q.D0]],[9.42,[L,Q.D0],[M,Q.D1]],[10.6,[L,Q.D0],[M,Q.D1]]])face([[u,max(F,a[0]-.22),a[1]],[u,a[0]+.1,a[1]],[u,c[0]+.1,c[1]],[u,c[0]-.22,c[1]]],grey,steel)
 box(9.36,L-.18,.1,11.99,L,Q.D0+.01,0x5a5654,carpet)
 const rail=(u,a,c)=>{for(const h of [.52,.86])tube([u,a[0]+h,a[1]],[u,c[0]+h,c[1]],.024,0xaaa9a4,steel,8);for(let i=0;i<5;i++){const p=along([a[0],a[1]],[c[0],c[1]],i/4);box(u-.03,p[0]-.02,p[1]-.03,u+.03,p[0]+.98,p[1]+.03,grey,steel)}}
 rail(10.7,[F,Q.D1],[L,Q.D0]);rail(10.64,[L,Q.D0],[M,Q.D1]);tube([11.88,F+.86,Q.D1],[11.88,L+.86,Q.D0],.022,0xd8d6cf,steel,8);tube([11.88,L+.86,Q.D0],[11.88,L+.86,.4],.022,0xd8d6cf,steel,8);tube([11.88,L+.86,.4],[9.4,L+.86,.4],.022,0xd8d6cf,steel,8)
 for(let i=0;i<8;i++)box(10.7+i*.17,M,Q.D1+.02,10.73+i*.17,M+1.08,Q.D1+.05,grey,steel);tube([10.64,M+1.1,Q.D1+.035],[11.95,M+1.1,Q.D1+.035],.024,0xaaa9a4,steel,8)
 // 階段の足元にある昇降機。
 box(10.3,F,4.05,10.58,.92,5.02,0x7d7b77,steel);box(10.32,.92,4.3,10.56,1.12,4.8,0x8c8a85,steel);tube([10.44,.95,4.1],[10.44,1.05,5.0],.03,0x6b6a67)
 // --- 低い天井の空調、ダウンライト、レール照明、誘導灯。
 for(const [u,d] of [[7.95,10],[3.55,9.95],[3.6,4.5]])cassette(b,u,d,HC-.02,.6)
 for(const u of [1.4,3.3,5.0,7.1,9,10.9])for(const d of [3.4,5.6,7.8,10.2])if(!(u>9.3&&d<4.8))post(u,d,HC-.012,HC-.004,.05,0xffe9c4,glow,10)
 for(const [u,a,c] of [[9.12,5.4,11.55],[2.7,2.6,11.4]]){box(u-.018,HC-.04,a,u+.018,HC-.005,c,black,steel);for(let i=0;i<8;i++)lamp(b,u,a+.3+i*(c-a-.6)/7,HC-.04,u>6?.4:-.4,.12)}
 for(const [u,d,s] of [[4.5,2.14,1],[7.4,2.14,1],[4.15,DB-.02,-1],[10.2,DB-.02,-1]]){const y=d>9?u<5?2.84:3.62:3.2,a=u-s*-.18,c=u+s*-.18;show('誘導灯',[a,y,d+s*.03],[c,y,d+s*.03],[c,y-.2,d+s*.03],[a,y-.2,d+s*.03],1,1.35)}
 box(11.68,F,12.5,11.9,TOP+.2,12.7,0x4a4b50,steel)
 theatre(b,show)
}
// 壁から約7cm浮く国土地図。輪郭と図柄は印刷面と同じ座標を使う。
function relief(b,pages,parts){
 const line=outline(),part=parts.地図壁,[l,t,r,e]=part.uv,u=5.784,v=u+.07,at=([x,y],a)=>[a,HC-y,2.1+x],uv=([x,y])=>[l+(r-l)*x/part.w,t+(e-t)*y/part.h]
 for(const f of T.ShapeUtils.triangulateShape(line.map(p=>new T.Vector2(...p)),[]))pages[part.page].face(f.map(i=>at(line[i],v)),[1,0,0],0,f.map(i=>uv(line[i])))
 line.forEach((p,i)=>{const q=line[(i+1)%line.length];b.face([at(p,u),at(q,u),at(q,v),at(p,v)],0x1b181c)})
}
function cassette(b,u,d,y,s,hang=0){
 b.box(u-s,y-.02,d-s,u+s,y+.05,d+s,0xe9e7e2);if(hang){b.box(u-s*.84,y+.05,d-s*.84,u+s*.84,y+.3,d+s*.84,0xb9b8b4,steel);for(const a of [-1,1])for(const c of [-1,1])b.tube([u+a*s*.7,y+.3,d+c*s*.7],[u+a*s*.7,hang,d+c*s*.7],.01,0x77766f,steel,4)}
 b.box(u-s*.55,y-.028,d-s*.55,u+s*.55,y-.018,d+s*.55,0xb7b6b2,steel);for(const a of [-1,1]){b.box(u-s*.72,y-.03,d+a*s*.78-.03,u+s*.72,y-.018,d+a*s*.78+.03,0x4c4c4e);b.box(u+a*s*.78-.03,y-.03,d-s*.72,u+a*s*.78+.03,y-.018,d+s*.72,0x4c4c4e)}
}
function lamp(b,u,d,y,du,dd){
 const a=[u,y-.05,d],c=unit([du,-.62,dd]),e=a.map((v,i)=>v+c[i]*.17);b.tube([u,y,d],a,.012,black,steel,6);b.tube(a,e,.036,black,steel,8,.042);b.tube(e,e.map((v,i)=>v+c[i]*.004),.036,0xfff0cf,glow,8)
}
// 2階の映像室。写真の画面、青い吸音板、席を組む。平面の奥行きは推定。
function theatre(b,show){
 const [u0,d0,u1,d1]=Q.THEATRE,{box,wall,tube,post,floor}=b,h=6.9
 wall('u',u0,d0,d1,M,h,0xd7d5d2);wall('d',d0,u0,9.36,M,h,0xd7d5d2);wall('d',d1,u0,9.36,M,h,0xd7d5d2);wall('d',5.99,9.36,12,M,TOP+.2,white)
 for(const u of [u1,9.36]){wall('u',u,d0,Q.DOOR2[0],M,h,0xd7d5d2);wall('u',u,Q.DOOR2[1],d1,M,h,0xd7d5d2);wall('u',u,...Q.DOOR2,5.92,h,0xd7d5d2)}
 for(const d of Q.DOOR2)box(u1-.02,M,d-.03,9.38,5.94,d+.03,0x595a5f,steel);box(u1-.02,5.9,Q.DOOR2[0],9.38,5.96,Q.DOOR2[1],0x595a5f,steel)
 floor(0,.05,12,6,TOP+.2,0x26272b);floor(9.36,.05,12,6,TOP+.1,0xd9d6d0)
 // 画面と両脇の黒い縦長の音響機器。
 show('映像室',[u0+.02,6.12,1.2],[u0+.02,6.12,4.96],[u0+.02,4,4.96],[u0+.02,4,1.2],1,1.12)
 for(const d of [.2,5.88])box(u0+.02,4.95,d-.045,u0+.12,6.35,d+.045,black,cloth)
 box(u0+.1,6.3,1.15,u0+.24,6.52,1.75,0x34333a,steel);box(u0+.1,6.68,.4,u0+.14,6.72,5.7,black,steel);for(let i=0;i<11;i++)lamp(b,u0+.42,.6+i*.48,6.7,i%2?.2:-.3,.1)
 // 青い吸音板は中央の溝を挟んで左右に分かれ、下端が緩く折れる。
 for(let i=0;i<29;i++){const u=.75+i*.285,z=.05*sin(i*.55);for(const [a,c,e] of [[.16,1.5,2.62],[3.5,4.7,5.94]])for(const [p,q,r,s] of [[a,c,6.6+z,6.43+z],[c,e,6.43+z,6.56+z]])b.face([[u,r,p],[u,s,q],[u,s+.28,q],[u,r+.28,p]],0x1d5c86,cloth)}
 box(4.05,6.32,2.72,4.62,6.52,3.3,0xb9b7b2,steel);tube([4.35,6.52,3],[4.35,6.98,3],.03,black);post(5.1,2.78,6.42,6.52,.12,0xd8d6d1,paint,14);cassette(b,3.3,5.3,6.3,.5)
 for(const u of [3.6,7]){box(u,5.42,.13,u+1.6,6.55,.17,0xcfcdca);for(const a of [.08,.84])box(u+a,5.5,.17,u+a+.68,6.47,.185,0xdedcd9)}
 post(1.35,.74,M,4.72,.03,iron);post(1.35,.74,4.72,4.75,.33,oak,pale,20);post(1.35,.74,M,M+.03,.24,iron,steel,16);box(.4,M,.45,.75,4.35,.82,black)
 for(const [u,d] of [[.72,1.0],[1.0,.62],[.62,.55]]){post(u,d,M,5.12,.012,black);tube([u,5.1,d],[u+.28,5.3,d+.1],.01,black,steel,5);for(let i=0;i<3;i++)tube([u,M+.2,d],[u+.24*cos(i*2.1),M,d+.24*sin(i*2.1)],.008,black,steel,4)}
 for(const [u,d] of Q.seats){box(u-.22,M+.43,d-.23,u+.22,M+.47,d+.23,0x222228,cloth);b.face([[u+.23,M+.5,d-.22],[u+.23,M+.5,d+.22],[u+.32,M+.88,d+.19],[u+.32,M+.88,d-.19]],0x26262c,cloth);for(const a of [-.2,.2])for(const c of [-.21,.21])tube([u+a*.6,M+.43,d+c],[u+a*1.25,M,d+c],.011,0x99999c,steel,5);for(const c of [-.23,.23])tube([u+.16,M+.44,d+c],[u+.3,M+.86,d+c],.012,0x99999c,steel,5)}
}
// 船形の腰掛け、甲板、帆柱、帆、卓。
function ship(b,pages,book){
 const {box,tube,post,face,floor}=b,n=46,at=i=>Q.STERN+(Q.BOW-Q.STERN)*i/n
 for(let i=0;i<n;i++){
  const a=at(i),c=at(i+1),h=hull(a),k=hull(c),p=max(0,h-Q.SEAT),q=max(0,k-Q.SEAT)
  if(q>0)face([[AXIS-p,F+.006,a],[AXIS-q,F+.006,c],[AXIS+q,F+.006,c],[AXIS+p,F+.006,a]],0x95765c,deck)
  for(const s of [-1,1]){
   const o=(v,y,d)=>[AXIS+s*v,y,d]
   face([o(h+.03,.52,a),o(k+.03*(i<n-1),.52,c),o(q,.52,c),o(p,.52,a)],0xe0c497,pale);face([o(h+.03,.47,a),o(k+.03*(i<n-1),.47,c),o(k+.03*(i<n-1),.52,c),o(h+.03,.52,a)],0xcfae7d,pale);if(p>0)face([o(p,.47,a),o(q,.47,c),o(q,.52,c),o(p,.52,a)],0xcfae7d,pale)
   face([o(h,F,a),o(k,F,c),o(k,.47,c),o(h,.47,a)],0x64493a,deck);if(p>.03)face([o(p+.03,F,a),o(q+.03*(q>0),F,c),o(q+.03*(q>0),.47,c),o(p+.03,.47,a)],0x5a4334,deck)
  }
 }
 for(const s of [-1,1]){const h=hull(Q.STERN),u=[AXIS+s*(h-Q.SEAT),AXIS+s*(h+.03)];face([[u[0],F,Q.STERN],[u[1],F,Q.STERN],[u[1],.47,Q.STERN],[u[0],.47,Q.STERN]],0x64493a,deck);face([[u[0],.47,Q.STERN],[u[1],.47,Q.STERN],[u[1],.52,Q.STERN],[u[0],.52,Q.STERN]],0xcfae7d,pale)}
 const [mu,md]=Q.MAST;post(mu,md,F,3.72,.085,0x94694a,deck,14,.075);post(mu,md,F,.78,.12,0x9d8059,rope,16);tube([mu,F,md],[mu,.17,md],.2,0x9d8059,rope,18,.17)
 // 帆桁は船首の低い端から中2階側の高い端へ上がる。
 const low=[mu,.5,21.62],peak=[mu,6.42,14.74],clew=[mu,1.1,14.5];tube(low,peak,.045,0x1a1a1d,steel,10)
 for(let i=1;i<34;i++){const p=along(low,peak,i/34),q=along(low,peak,(i+.18)/34);tube([p[0]-.06,p[1]-.09,p[2]],[q[0]+.06,q[1]+.04,q[2]],.008,0xe5e2d8,rope,4);tube([p[0]+.06,p[1]-.09,p[2]],[q[0]-.06,q[1]+.04,q[2]],.008,0xe5e2d8,rope,4)}
 const part=book.parts.帆,sail=pages[part.page],[l,t,r,e]=part.uv
 const pt=(s,v)=>{const a=along(low,peak,s),c=along([mu,.46,21.6],clew,s);c[1]+=1.52*Math.pow(sin(Math.PI*s),.85);const p=along(a,c,v);p[2]+=.3*sin(Math.PI*v)*s**7;p[1]-=.1*(1-v);p[0]+=.2*sin(Math.PI*s)*sin(Math.PI*v);return p}
 const uv=p=>[l+(r-l)*min(1,max(0,(21.62-p[2])/7.13)),t+(e-t)*min(1,max(0,(6.42-p[1])/5.95))]
 for(let i=0;i<22;i++)for(let j=0;j<8;j++){const p=[pt(i/22,j/8),pt((i+1)/22,j/8),pt((i+1)/22,(j+1)/8),pt(i/22,(j+1)/8)];sail.face(p,[1,0,1],0,p.map(uv))}
 tube(clew,[Q.tie[0],F,Q.tie[1]],.014,0xa38a5c,rope,6);box(Q.tie[0]-.04,F,Q.tie[1]-.04,Q.tie[0]+.04,F+.03,Q.tie[1]+.04,grey,steel)
 for(const [u,d] of Q.tables){post(u,d,.76,.79,.36,0xdcbd8c,pale,28);post(u,d,F+.03,.76,.035,black);post(u,d,F,F+.03,.22,black,steel,20)}
 for(const [u,d] of Q.stools){post(u,d,F,.27,.165,0x1c1b1e,cloth,16,.085);post(u,d,.27,.49,.085,0x1c1b1e,cloth,16,.17);post(u,d,.49,.51,.17,0x26252a,cloth,16)}
}
// 平面の外形をそのまま立ち上げる。通行の判定と形がずれない。
const block=(b,name,y0,y1,k,kind,inset=0)=>{const [a,c,e,g]=Q.blocks[name];b.box(a+inset,y0,c+inset,e-inset,y1,g-inset,k,kind)}
// 画面、薄い筐体、名札、解説板。壁uの向きはs。左端の奥行きdから幅w。
function monitor(b,show,u,s,d,y,w,h,picture,name,note){
 const f=s*.05,a=[u+f,0,d],R=d-s*w*-1
 const e=s>0?d+w:d-w,lo=min(d,e),hi=max(d,e)
 b.box(min(u,u+f),y-h-.03,lo-.03,max(u,u+f),y+.03,hi+.03,0x0c0c10,steel)
 const p=(x,v)=>[u+f+s*.004,v,s>0?d+x:d-x]
 if(picture)show(picture,p(0,y),p(w,y),p(w,y-h),p(0,y-h),1,1.08)
 if(name)show('名札'+name,p(0,y-h-.05),p(.62,y-h-.05),p(.62,y-h-.135),p(0,y-h-.135),.12)
 if(note)show('解説'+note[0],p(note[1],note[2]),p(note[1]+note[3],note[2]),p(note[1]+note[3],note[2]-note[4]),p(note[1],note[2]-note[4]),.12)
}
function exhibits(b,pages,book){
 const {box,tube,post,face,wall}=b,{parts}=book
 const show=(name,...a)=>pages[parts[name].page].print(parts[name],...a)
 // 奥の展示壁。海の写真面、海洋乱流の画面。
 box(5.24,F,DB-.2,11.96,3.06,DB,cream)
 const z=DB-.205,back=(name,u,w,y,h,...q)=>show(name,[u,y,z],[u+w,y,z],[u+w,y-h,z],[u,y-h,z],...q)
 back('海の画',5.24,2.58,2.5,2.42);back('乱流の板',7.82,2.6,2.5,2.42);back('奥帯',5.24,6.72,3.06,.56);box(10.42,F,DB-.24,11.96,2.5,DB-.2,0x0b0e18)
 // 縦の光る管。写真の緑から水色・紫への並び。
 const [ba,bd,be,bg]=Q.blocks.発光帯;box(ba+.1,F,bd,be,F+.05,bg,0x111015,steel)
 for(let i=0;i<7;i++){const u=10.62+i*.2,y=[2.36,2.28,2.16,1.62,2.16,2.28,2.36][i];tube([u,F+.06,DB-.42-.06*(i%2)],[u,y,DB-.42-.06*(i%2)],.014,[0x3af59a,0x48f0c8,0x40d8ff,0xb04dff,0x46cfff,0x3fb4ff,0x7a6bff][i],glow,8)}
 show('画面健康',[10.75,2.3,z-.05],[11.75,2.3,z-.05],[11.75,1.74,z-.05],[10.75,1.74,z-.05],1);box(11.1,1.3,DB-.62,11.45,1.32,DB-.4,0xd8dade);tube([11.27,F,DB-.5],[11.27,1.3,DB-.5],.012,black)
 // 映写面を掛けた木枠
 box(1,2.89,DB-.08,4.42,4.83,DB-.01,brown,deck);show('大画面',[1.12,4.72,DB-.1],[4.3,4.72,DB-.1],[4.3,3.0,DB-.1],[1.12,3.0,DB-.1],1,1.02)
 // 右の航海壁
 box(11.8,F,12.72,11.99,3.21,DB-.2,black);box(11.8,F,12.02,11.99,3.21,12.48,black)
 show('航海壁',[11.795,2.58,DB-.02],[11.795,2.58,12.1],[11.795,F,12.1],[11.795,F,DB-.02],.35,1.05,[0,0,1,1-F/2.58]);show('航海帯',[11.785,3.21,DB-.02],[11.785,3.21,12.1],[11.785,2.58,12.1],[11.785,2.58,DB-.02])
 monitor(b,show,11.795,-1,22.55,2.36,1.24,.7,'画面健康');monitor(b,show,11.795,-1,18.2,2.36,1.23,.7,'画面木琴','ステン',['一',1.27,2.02,.42,.66]);monitor(b,show,11.795,-1,16.32,2.37,1.24,.7,'画面旅','クレイトン',['二',1.28,2.02,.42,.66]);monitor(b,show,11.795,-1,14.41,2.37,1.24,.7,'画面車','カリスト',['三',1.32,2.02,.42,.66])
 // 円台の赤い手作りの車
 const [cu,cd,cr]=Q.disc;post(cu,cd,F,F+.13,cr,0x18181c,steel,40);car(b,cu,cd,F+.13,show)
 // 敷物の自作木琴、椅子、黒い二段の台
 {const [a,c,e,g]=Q.blocks.敷物;box(a,F,c,e,F+.04,g,0x4b3a2c);show('敷物の柄',[e,F+.044,g],[e,F+.044,c],[a,F+.044,c],[a,F+.044,g])
  for(const u of [10.62,11.18])for(const d of [17.65,18.85])post(u,d,F+.04,.42,.018,0xb7b7b8);for(const u of [10.62,11.18])tube([u,.42,17.6],[u,.42,18.9],.016,0xc9c9c9)
  steps(15,i=>box(10.52+i*.006,.43,17.63+i*.084,11.28-i*.006,.455,17.69+i*.084,i%2?0x9d4b28:0x7a331d,pale));for(const u of [10.62,11.18]){post(u,17.62,.42,.86,.013,0xcfcfcf);post(u,18.88,.42,.86,.013,0xcfcfcf)}tube([10.62,.86,17.62],[10.62,.86,18.88],.013,0xcfcfcf);tube([11.18,.86,17.62],[11.18,.86,18.88],.013,0xcfcfcf)
  steps(12,i=>tube([10.62,.86,17.72+i*.1],[10.86,.5,17.72+i*.1],.007,0xe1ded4,steel,5));post(11.35,18.25,F+.04,1.02,.02,0xc6c2b8);b.tube([11.35,1.02,18.25],[11.35,1.3,18.25],.09,0xe9e6de,paint,14,.12);tube([11.35,1.3,18.25],[11.35,1.42,18.25],.12,0x26262a,paint,14,.05)}
 {const [a,c,e,g]=Q.blocks.椅子;box(a+.04,.28,c+.04,e-.1,.5,g-.04,0x34333a,cloth);face([[e-.2,.45,c+.06],[e-.2,.45,g-.06],[e-.02,.98,g-.08],[e-.02,.98,c+.08]],0x3b3a42,cloth);box(e-.16,.45,c+.06,e-.02,.96,g-.06,0x34333a,cloth);for(const d of [c,g-.12])box(a+.04,.42,d,e-.06,.68,d+.12,0x2f2e35,cloth);for(const u of [a+.1,e-.16])for(const d of [c+.1,g-.1])post(u,d,F,.28,.022,0xb08a61,pale)}
 {const [a,c,e,g]=Q.blocks.黒卓;for(const [d,q,h] of [[c,c+.36,.62],[c+.4,g,1.0]]){box(a,h-.03,d,e,h,q,black,steel);box(a,.36,d,e,.39,q,black,steel);for(const u of [a+.02,e-.02])for(const v of [d+.02,q-.02])box(u-.02,F,v-.02,u+.02,h,v+.02,black,steel)}}
 // 左の展示壁。農地、街、海、健康、海洋研究の順。
 box(.07,PF,13.62,.1,3.08,DB-.02,black)
 const left=(name,d,w,y,h,...q)=>show(name,[.106,y,d],[.106,y,d+w],[.106,y-h,d+w],[.106,y-h,d],...q)
 left('青い星の壁',13.62,9.28,2.48,2.32,.25);show('青い星の帯',[.116,3.08,13.62],[.116,3.08,DB-.02],[.116,2.48,DB-.02],[.116,2.48,13.62])
 // 左壁の名札は画面の上。写真BとEで確認した並び。
 const tv=(d,y,w,h,picture,name,note,top=.17)=>{monitor(b,show,.11,1,d,y,w,h,picture,null,note);const q=x=>[.112,y+top,d+x],v=x=>[.112,y+top-.085,d+x];show('名札'+name,q(0),q(.62),v(.62),v(0),.12)}
 tv(13.86,2.11,.95,.56,'画面農地','モズ',['横',.04,1.46,.62,.28]);tv(15.46,2.12,1,.58,'画面記号','RCST');tv(16.95,2.13,1.02,.66,'画面水槽','海館',['横',.16,2.46,.66,.25],-.7);tv(18.2,2.13,.5,.88,'画面稲','パディ',['横',0,1.16,.62,.28]);tv(19.22,2.07,.8,.45,'画面試合','アリ',['横',.05,1.54,.62,.28]);tv(20.5,2.2,.8,.48,'画面柄','ジュニア');tv(21.5,2.08,.95,.58,'画面海','海洋',['横',.1,1.42,.62,.28])
 block(b,'芝台',PF,1.12,0x557a38,grass);drone3(b,.55,14.6,1.2)
 {const [a,c,e,g]=Q.blocks.街の台;block(b,'街の台',PF,.93,0xdfe4ec);show('街の床',[e+.004,.92,c],[e+.004,.92,g],[e+.004,PF,g],[e+.004,PF,c],0,1,[.1,.1,.8,.48]);show('街の床',[a,.92,c-.004],[e,.92,c-.004],[e,PF,c-.004],[a,PF,c-.004],0,1,[.3,.5,.76,.86]);show('街の床',[e,.92,g+.004],[a,.92,g+.004],[a,PF,g+.004],[e,PF,g+.004],0,1,[.1,.5,.56,.86]);city(b,a,c,e,g);show('解説横',[e+.012,.86,c+.95],[e+.012,.86,c+1.51],[e+.012,.6,c+1.51],[e+.012,.6,c+.95],.12)}
 // 斜めの操作卓と画面。
 const console_=(name,y,picture,k=0x14182c)=>{const [a,c,e,g]=Q.blocks[name];box(a,PF,c,e-.1,y-.12,g,k);face([[a,y+.16,c],[a,y+.16,g],[e,y-.12,g],[e,y-.12,c]],0x4a3426,deck);face([[a,y+.16,c],[e,y-.12,c],[a,y-.12,c]],k);face([[a,y+.16,g],[e,y-.12,g],[a,y-.12,g]],k);if(picture){const q=(v,d)=>[a+(e-a)*v,y+.166-.28*v,d];show(picture,q(.12,c+.05),q(.12,g-.05),q(.88,g-.05),q(.88,c+.05),1,1.05)}}
 console_('海の卓',1.02,'画面水槽',0x0f1220);console_('数の卓',.98,'画面試合',0x203a86);console_('健康の卓',1.06,null,0x111527)
 {const [a,c,e,g]=Q.blocks.健康の卓,u=e-.24,d=(c+g)/2;box(e-.42,PF,d-.25,e,.62,d+.25,0x18181c,steel);tube([u,.62,d],[u,.98,d],.11,0x4f8fc4,paint,16,.17);tube([u,.98,d],[u,1.06,d],.17,0x4f8fc4,paint,16,.06);tube([u,1.06,d],[u,1.16,d],.055,0x4f8fc4,paint,12);for(let i=0;i<7;i++){const f=i/7*Math.PI,q=(i+1)/7*Math.PI;tube([u,1.29-cos(f)*.14,d],[u,1.29-cos(q)*.14,d],.1*sin(f)+.001,0x4f8fc4,paint,14,.1*sin(q)+.001,false)}show('触れない札',[e+.004,.58,d-.1],[e+.004,.58,d+.1],[e+.004,.3,d+.1],[e+.004,.3,d-.1])}
 block(b,'船の台',PF,.92,0x10131f);for(let i=0;i<4;i++)tube([.42+i*.12,1.0+.05*sin(i*2),21.7+i*.15],[.6+i*.1,1.05,21.98+i*.12],.05,0x8a603a,deck,6,.02)
 // 黒い枠と題字、上の投影機
 for(const k of ['枠柱一','枠柱二'])block(b,k,PF,2.66,0x15141a,steel)
 box(2.04,2.24,16.92,2.18,2.66,20.45,0x15141a);for(const d of [16.92,20.25])box(.1,2.42,d,2.04,2.66,d+.2,0x15141a)
 show('枠の題字',[2.185,2.66,17],[2.185,2.66,20.37],[2.185,2.24,20.37],[2.185,2.24,17])
 box(1.6,2.67,20.2,2.05,2.81,20.52,0xe7e6e2);tube([1.6,2.74,20.32],[1.56,2.74,20.32],.05,0xbfdcff,glow,12);box(.08,3.08,17.75,.42,3.1,18.45,0x2b2a2e);box(.12,3.11,17.86,.4,3.26,18.32,0xe7e6e2);tube([.4,3.18,18.2],[.44,3.18,18.2],.055,0xbfdcff,glow,12)
 // 木の梁の一画、輪切りの表示、演台、壁の投影
 for(const k of ['棚柱奥','棚柱手前'])block(b,k,PF,2.8,timber,pale)
 box(2.06,2.54,4.72,2.22,2.8,13.53,timber,pale);for(let i=0;i<11;i++)box(.06,2.6,4.8+i*.86,2.06,2.76,4.91+i*.86,timber,pale)
 {const part=parts.年輪,[l,t,r,e]=part.uv,known=[[10.19,2.51,.25,0],[10.66,2.48,.22,1],[10.93,2.48,.2,2],[11.25,2.55,.21,0],[11.68,2.46,.22,1],[12.17,2.47,.25,2],[12.54,2.52,.18,3],[12.85,2.42,.18,0],[13.25,2.46,.17,2]],near=[[5.19,2.53,.21,2],[5.64,2.52,.21,0],[6.02,2.53,.21,2],[6.42,2.54,.21,1],[7.01,2.51,.25,2],[7.67,2.52,.28,0],[8.12,2.5,.23,1],[8.5,2.48,.21,2],[8.85,2.46,.21,1],[9.2,2.47,.24,0],[9.69,2.49,.27,2]],cuts=[...near,...known]
  cuts.forEach(([d,y,s,k],i)=>{const o=2.23+.035*(i%3),n=22;tube([o,y,d],[o+.05,y,d],s*.97,0x2c1a14,deck,n);const pt=[],uv=[];for(let j=0;j<n;j++){const a=j*tau/n;pt.push([o+.054,y-sin(a)*s,d+cos(a)*s]);uv.push([l+(r-l)*(.25+k*.5+cos(a)*.236)/2,t+(e-t)*(.25+sin(a)*.236)/.5])}pages[part.page].face(pt,[1,0,0],0,uv)})
  for(let i=0;i<4;i++)show('輪切りの文字',[2.372+i*.006,2.73,6.74],[2.372+i*.006,2.73,11.24],[2.372+i*.006,2.33,11.24],[2.372+i*.006,2.33,6.74],i===3?.55:0,i===3?1:.6)}
 for(const [k,name] of [['台一','甲'],['台二','乙'],['会計台','丙']]){const [a,c,e,g]=Q.blocks[k];block(b,k,PF+.04,1.1,oak,pale);box(a+.02,PF,c+.02,e-.02,PF+.04,g-.02,black);box(a-.01,1.1,c-.01,e+.01,1.13,g+.01,0xe3c697,pale);show('台の柄'+name,[e+.004,1.08,c+.03],[e+.004,1.08,g-.03],[e+.004,PF+.06,g-.03],[e+.004,PF+.06,c+.03])}
 flags(b,show);const g=(name,d,w,y,h)=>show(name,[.066,y,d],[.066,y,d+w],[.066,y-h,d+w],[.066,y-h,d],1,.92)
 wall('u',.063,4.66,13.62,PF,2.9,white);g('投影一',8.25,2.98,2.07,1.5);g('投影二',4.95,2.6,2.07,1.45);show('紋',[.067,2.32,11.95],[.067,2.32,13.1],[.067,1.17,13.1],[.067,1.17,11.95])
 for(const k of ['投影台一','投影台二']){block(b,k,PF+.03,.46,0xeceae6);const [a,c,e,h]=Q.blocks[k],m=(c+h)/2;box(a+.06,.46,m-.3,e-.06,.6,m+.3,0xf2f1ee);for(let i=0;i<3;i++)box(e,.3,c+.35+i*(h-c-.9)/2,e+.012,.32,c+.6+i*(h-c-.9)/2,grey,steel)}
 timbila(b);shop(b,show)
 // 受付台
 block(b,'受付台',F+.05,1.0,oak,pale);block(b,'受付台奥',F+.05,1.0,oak,pale);{const [a,c,e,g]=Q.blocks.受付台,v=Q.blocks.受付台奥;box(a-.03,1.0,c,e+.02,1.04,g+.03,0xe2c598,pale);box(e,1.0,v[1]-.02,v[2]+.03,1.04,g+.03,0xe2c598,pale);show('受付の柄',[a-.004,.98,c],[a-.004,.98,g],[a-.004,F+.05,g],[a-.004,F+.05,c]);show('受付の正面',[v[2],.98,g+.004],[a,.98,g+.004],[a,F+.05,g+.004],[v[2],F+.05,g+.004]);for(const d of [3.1,4.6])box(a+.3,1.04,d,a+.36,1.046,d+.42,0x4d4b4a,steel);for(let i=0;i<7;i++)box(a+.12+(i%2)*.24,1.04,2.7+i*.46,a+.28+(i%2)*.24,1.046,2.92+i*.46,[0xc9d8ea,0x2f4a74,0xf0eee9,0x9b2a33][i%4])}
 // 分岐の札、綱、座り過ぎの札、消火器
 {const [u,d]=Q.guide;post(u,d,F,1.02,.018,0xb9b9bb);post(u,d,F,F+.02,.16,0x9d9da0,steel,18);box(u-.33,1.0,d-.012,u+.33,1.44,d+.012,0xa9abae,steel);show('分岐の札',[u+.31,1.43,d-.016].map((v,i)=>i?v:u-.31),[u+.31,1.43,d-.016],[u+.31,1.01,d-.016],[u-.31,1.01,d-.016])}
 for(const [p,q] of Q.ropes){for(const [u,d] of [p,q]){post(u,d,F,1.0,.03,0xc7c6c4);post(u,d,1.0,1.07,.042,0xd8d7d4,steel,12,.02);post(u,d,F,F+.035,.17,0xc7c6c4,steel,20)}let o=[p[0],.95,p[1]];for(let i=1;i<=10;i++){const t=i/10,v=[p[0]+(q[0]-p[0])*t,.95-.24*sin(Math.PI*t),p[1]+(q[1]-p[1])*t];tube(o,v,.018,0xc3ab7d,rope,8);o=v}}
 post(5.1,11.35,.52,1.02,.012,0xb9b9bb);show('座り過ぎの札',[4.93,1.3,11.24],[4.93,1.32,11.62],[5.06,1.04,11.62],[5.06,1.02,11.24])
 post(11.55,12.28,F,.56,.075,0xb52222,steel,14);post(11.55,12.28,.56,.66,.03,black)
}
function car(b,u,d,y,show){
 const {box,tube,face}=b,k=0xb3202a
 box(u-.3,y+.2,d-.52,u+.3,y+.42,d+.52,k,steel);box(u-.29,y+.42,d-.5,u+.29,y+.5,d-.12,k,steel);face([[u-.29,y+.5,d-.5],[u+.29,y+.5,d-.5],[u+.29,y+.52,d-.14],[u-.29,y+.52,d-.14]],k,steel)
 for(const s of [-1,1]){box(u+s*.3-.02,y+.42,d-.12,u+s*.3+.02,y+.62,d+.5,k,steel);box(u+s*.322-.004,y+.46,d-.04,u+s*.322+.004,y+.6,d+.42,0x1b1b20,steel);tube([u+s*.28,y+.52,d-.14],[u+s*.24,y+.76,d+.02],.018,black);for(const v of [-.36,.36]){tube([u+s*.28,y+.14,d+v],[u+s*.4,y+.14,d+v],.14,0x2a2826,cloth,18);tube([u+s*.4,y+.14,d+v],[u+s*.41,y+.14,d+v],.075,0x6f6a62,steel,12)}tube([u+s*.2,y+.36,d-.52],[u+s*.2,y+.36,d-.54],.05,0xe8e0c4,glow,12)}
 tube([u-.24,y+.76,d+.02],[u+.24,y+.76,d+.02],.018,black);box(u-.24,y+.42,d+.12,u+.24,y+.5,d+.4,0x5e564c,cloth);box(u-.24,y+.5,d+.36,u+.24,y+.74,d+.44,0x5e564c,cloth);tube([u-.12,y+.6,d+.02],[u-.12,y+.62,d+.05],.08,black,steel,14)
 box(u-.17,y+.24,d-.535,u+.17,y+.34,d-.522,0x1b1b1f);box(u-.1,y+.21,d-.545,u+.1,y+.26,d-.53,0xe9e9e6)
 show('触れない札',[u-.13,y+.535,d-.16],[u+.13,y+.535,d-.16],[u+.13,y+.525,d-.46],[u-.13,y+.525,d-.46])
}
function drone3(b,u,d,y){b.box(u-.09,y,d-.13,u+.09,y+.07,d+.13,0xe8eaec,steel);for(const s of [-1,1])for(const v of [-1,1]){const e=[u+s*.2,y+.07,d+v*.22];b.tube([u+s*.06,y+.05,d+v*.08],e,.013,0x2a2b2f);b.tube(e,[e[0],e[1]+.012,e[2]],.1,0x55595e,steel,14);b.tube([u+s*.08,y-.08,d+v*.1],[u+s*.07,y,d+v*.08],.01,0x2a2b2f,steel,5)}}
// 街の模型。大きさの異なる棟、道路、囲い。
function city(b,a,c,e,g){
 const y=.94,k=(u,d)=>[a+(e-a)*u,c+(g-c)*d],box=(p,q,h0,h1,f,m)=>b.box(p[0],y+h0,p[1],q[0],y+h1,q[1],f,m)
 box(k(0,0),k(1,1),-.01,0,0x55565b);box(k(.05,.04),k(.36,.4),0,.006,0x5c8a5e);box(k(.05,.62),k(.36,.96),0,.006,0x5c8a5e);box(k(.62,.62),k(.97,.96),0,.006,0x8b8f97)
 for(let i=0;i<9;i++){box(k(.485,.03+i*.11),k(.5,.08+i*.11),.001,.004,0xf4f4f2);box(k(.03+i*.11,.5),k(.08+i*.11,.507),.001,.004,0xf4f4f2)}
 for(let i=0;i<7;i++){box(k(.4+i*.028,.42),k(.415+i*.028,.455),.001,.004,0xf4f4f2);box(k(.4+i*.028,.56),k(.415+i*.028,.595),.001,.004,0xf4f4f2);box(k(.37,.465+i*.013),k(.395,.472+i*.013),.001,.004,0xf4f4f2);box(k(.6,.465+i*.013),k(.625,.472+i*.013),.001,.004,0xf4f4f2)}
 for(const [u0,d0,u1,d1,h,f,cap] of [[.08,.08,.34,.3,.2,0xd9b9b1,1],[.64,.1,.93,.32,.22,0xd8c1bd,0],[.1,.72,.3,.92,.22,0x9d6a66,0],[.67,.7,.92,.9,.05,0x7c6360,2]]){
  const p=k(u0,d0),q=k(u1,d1);box(p,q,0,h,f);box([p[0]-.008,p[1]-.008],[q[0]+.008,q[1]+.008],h,h+.012,cap===2?0xb9bcc2:0xf1f0ec)
  if(cap===1)for(let i=0;i<4;i++)for(let j=0;j<5;j++)b.box(p[0]+.012+i*(q[0]-p[0]-.02)/4,y+h+.012,p[1]+.012+j*(q[1]-p[1]-.02)/5,p[0]+(i+1)*(q[0]-p[0]-.02)/4,y+h+.018,p[1]+(j+1)*(q[1]-p[1]-.02)/5,0x20232c,steel)
  if(h>.1){const n=Math.round((q[1]-p[1])/.05),m=4;for(let i=0;i<n;i++)for(let j=0;j<m;j++)b.box(q[0],y+.018+j*h/m,p[1]+.01+i*(q[1]-p[1])/n,q[0]+.002,y+.045+j*h/m,p[1]+.038+i*(q[1]-p[1])/n,0x3a3450);const w=Math.round((q[0]-p[0])/.05);for(let i=0;i<w;i++)for(let j=0;j<m;j++)b.box(p[0]+.01+i*(q[0]-p[0])/w,y+.018+j*h/m,p[1]-.002,p[0]+.038+i*(q[0]-p[0])/w,y+.045+j*h/m,p[1],0x3a3450)}
 }
 for(const [u,d,s] of [[.38,.42,1],[.62,.6,-1],[.62,.42,-1]]){const p=k(u,d);b.tube([p[0],y,p[1]],[p[0],y+.13,p[1]],.005,0xd59a26,steel,5);b.tube([p[0],y+.13,p[1]],[p[0]+s*.1,y+.125,p[1]],.004,0xd59a26,steel,5)}
}
// ティンビラ。15枚の鍵板を紐で張り、低い木枠へ載せる。
function timbila(b){
 const [a,c,e,g]=Q.blocks.木琴,n=16,m=(a+e)/2,L_=g-c
 for(let i=0;i<n;i++){const t=i/(n-1),d=c+.17+t*(L_-.36),w=.16+.07*t,y=.52-.035*sin(t*3.14);b.box(m-w,y,d-.034,m+w,y+.035,d+.034,[0xb06a34,0x9a5527,0xbd7a40,0x8c4a24][i%4],pale)}
 for(const s of [-1,1]){b.tube([m+s*.1,.55,c+.12],[m+s*.115,.52,(c+g)/2],.005,0xf0ece0,rope,5);b.tube([m+s*.115,.52,(c+g)/2],[m+s*.13,.55,g-.14],.005,0xf0ece0,rope,5)}
 // 竹色の丸い枠が鍵板の外を一周する。
 const ring=Array.from({length:25},(_,i)=>{const t=i/24*tau,q=v=>Math.sign(v)*Math.pow(abs(v),.42);return [m+q(cos(t))*(e-a)/2*.96,.47-.05*cos(2*t),(c+g)/2+q(sin(t))*(L_/2-.04)]})
 for(let i=0;i<24;i++)b.tube(ring[i],ring[i+1],.02,0xd8bd80,pale,7)
 b.box(m-.045,.37,c+.05,m+.045,.45,g-.05,0x70402a,deck);for(const d of [c+.22,g-.24]){b.post(m,d,PF,.38,.06,0x5b2e1d,deck,8,.045);b.box(m-.2,.43,d-.02,m+.2,.46,d+.02,0xd8bd80,pale)}
 for(let i=0;i<10;i++)b.post(m+(i%2?.075:-.075),c+.24+i*.14,.33,.47,.042,0x7e5534,deck,8,.052)
 for(const s of [-1,1]){b.tube([m+s*.05,.585,c+.5],[m+s*.2,.6,c+.86],.007,0xcfa36a,pale,6);b.tube([m+s*.19,.6,c+.83],[m+s*.21,.6,c+.89],.026,0x2b1d18,cloth,8)}
}
function flags(b,show){
 const [a,c,e,g]=Q.blocks.台一,y=1.13
 for(const [i,d] of [c+.18,c+.3].entries()){b.post(a+.18,d,y,y+.34,.005,0xc9a24a);b.post(a+.18,d,y,y+.015,.035,0xc9a24a,steel,10);show('小旗',[a+.185,y+.33,d],[a+.33,y+.3,d+.12],[a+.33,y+.17,d+.12],[a+.185,y+.2,d])}
 b.box(a+.16,y,c+.46,a+.36,y+.07,c+.68,0x2a1a16,deck);for(let i=0;i<9;i++)b.box(a+.17+(i%3)*.062,y+.07,c+.47+Math.floor(i/3)*.068,a+.228+(i%3)*.062,y+.074,c+.534+Math.floor(i/3)*.068,i%2?0x281a18:0xa8552a)
 for(const [u,d,h] of [[a+.3,c+.84,.3],[a+.2,c+.98,.22]]){b.post(u,d,y,y+h*.55,.04,0x35231c,deck,9,.028);b.post(u,d,y+h*.55,y+h*.8,.028,0x241814,steel,9,.012);b.post(u,d,y+h*.8,y+h,.03,0x241814,steel,9,.02)}
 const [p,q]=Q.blocks.台二;for(let i=0;i<9;i++)b.post(p+.12+(i%3)*.13,q+.18+Math.floor(i/3)*.3,1.13,1.25,.04,[0xb6402b,0xe1c25a,0x3e2a20][i%3],paint,10)
}
// 物販。二面の壁、樹形の棚、長台、木彫と籠。
function shop(b,show){
 const {box,face,tube,post}=b
 show('店の左壁',[3.1,3.38,.09],[.08,3.38,.09],[.08,PF,.09],[3.1,PF,.09]);show('店の右壁',[.07,3.38,.08],[.07,3.38,3.46],[.07,PF,3.46],[.07,PF,.08])
 for(const k of ['物販長台左','物販長台右']){const [a,c,e,g]=Q.blocks[k];box(a,.62,c,e,.68,g,brown,deck);k.endsWith('左')?box(e-.06,PF,c,e,.62,g,brown,deck):box(a,PF,g-.06,e,.62,g,brown,deck)}
 // 幹は角、枝は壁に沿って上がり、水平の棚になる。
 box(.09,PF,.09,.5,3.12,.5,brown,deck)
 const arm=(q,s,y0,y1,l)=>{const p=q?(v,y,o)=>[.09+o,y,v]:(v,y,o)=>[v,y,.09+o];const w=.33;for(const [A,B] of [[[.46,y0],[.46+s*.45,y1]],[[.46+s*.45,y1],[.46+s*.45+l,y1+.02]]])for(const f of [[[0,0],[0,w],[1,w],[1,0]],[[0,0,1],[0,w,1],[1,w,1],[1,0,1]],[[0,w],[0,w,1],[1,w,1],[1,w]]])face(f.map(([t,o,h])=>p((t?B:A)[0],(t?B:A)[1]-(h?.1:0),o)),brown,deck)}
 arm(0,1,1.45,1.98,.65);arm(0,1,2.25,2.78,.55);arm(1,1,1.35,1.72,.7);arm(1,1,2.0,2.55,.62)
 const carve=(u,d,y,h,k=0x2c1b15)=>{post(u,d,y,y+h*.5,h*.11,k,deck,7,h*.08);post(u,d,y+h*.5,y+h*.74,h*.08,k,deck,7,h*.05);post(u,d,y+h*.74,y+h,h*.075,k,deck,7,h*.05)}
 for(let i=0;i<7;i++){carve(.95+i*.085,.22,2.0,.2+.04*(i%3));if(i<5)carve(1.0+i*.09,.22,2.8,.22,0x4a2c1e);carve(.22,.95+i*.09,1.74,.22-.02*(i%2),i%2?0x3a231a:0x6a4129);if(i<5)carve(.22,1.0+i*.1,2.57,.2)}
 for(let i=0;i<9;i++)carve(.75+i*.2,.3,.68,.16+.05*(i%3),[0x2c1b15,0xa43a26,0x59382a][i%3]);for(let i=0;i<5;i++)post(.3,1.0+i*.36,.68,.78,.075,[0x3a2a24,0xd6b06a,0xb7472f][i%3],rope,14,.085)
 // 国名入りの赤いスカーフ、布袋、仮面
 box(1.0,1.98,.12,1.24,2.06,.44,0xb82032,cloth);show('スカーフ',[1.19,2.02,.435],[1.02,2.02,.435],[1.02,.96,.435],[1.19,.96,.435])
 box(.36,1.12,1.7,.4,1.52,2.06,0xe4c77f,cloth);for(const d of [1.78,1.98])tube([.38,1.52,d],[.36,1.74,1.88],.008,0xe4c77f,rope,5);show('布袋',[.405,1.52,1.7],[.405,1.52,2.06],[.405,1.12,2.06],[.405,1.12,1.7])
 for(let i=0;i<3;i++){const d=2.2+i*.2;show('仮面',[.19,1.12,d],[.19,1.12,d+.17],[.36,.69,d+.17],[.36,.69,d]);face([[.35,.69,d+.17],[.35,.69,d],[.18,1.12,d],[.18,1.12,d+.17]],0x2a1713,deck)}
 {const [a,c,e,g]=Q.blocks.物販棚;box(a,PF,c,a+.03,2.95,g,brown,deck);for(const d of [c,g-.04])box(a,PF,d,e,2.95,d+.04,brown,deck);for(let i=0;i<6;i++)box(a,.5+i*.49-(i===5?.02:0),c,e,.54+i*.49-(i===5?.02:0),g,brown,deck);for(let i=0;i<4;i++)for(let j=0;j<4;j++)carve(a+.2,c+.12+j*.15,.55+i*.49,.24-.03*(j%2),j%2?0x5a3524:0x241814)}
 // 会計の端末と、折りたたみ木棚の食品
 {const [a,c,e,g]=Q.blocks.会計台;box(a+.1,1.13,c+.14,a+.34,1.18,c+.42,black);face([[a+.3,1.18,c+.12],[a+.3,1.18,c+.44],[a+.18,1.4,c+.44],[a+.18,1.4,c+.12]],0x222228,steel);box(a+.2,1.13,c+.5,a+.4,1.17,c+.72,0xecebe8)}
 for(let i=0;i<4;i++){const y=.42+i*.27,u=.2+i*.03;for(let j=0;j<5;j++)box(u+j*.075,y,7.72,u+.055+j*.075,y+.018,7.98,0xb0632b,pale);for(let j=0;j<3;j++)post(u+.08+j*.13,7.85,y+.018,y+.15,.035,[0xb6402b,0xe6d7a6,0x7a4a2c][(i+j)%3],paint,9)}
 for(const u of [.18,.6])tube([u,PF,7.7],[u+.05,1.3,7.98],.014,0x9b5526,pale,5)
}
const lighting=`
 uniform float captureFloor;
 uniform vec4 foot[26];
 vec3 room(){vec2 p=P.xz-vec2(160.82603,-79.11242);return vec3(dot(p,vec2(-.977292,.211899)),P.y,dot(p,vec2(.211899,.977292)));}
 float grit(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z)-.5;}
 float pool(vec3 q,vec3 c,vec3 r){vec3 v=(q-c)/r;return exp(-dot(v,v));}
 vec3 roomLight(vec3 q,vec3 n){
  float open=1.-max(night,after),low=q.y<3.4?1.-smoothstep(10.9,13.4,q.z):step(q.z,11.8),up=step(q.z,6.02)*step(3.7,q.y);
  if(up>.5&&q.x<9.3){
   vec3 beam=vec3(.68,.64,.6)*exp(-.36*q.x)*(.3+.7*sat(-dot(n,normalize(vec3(P.x-160.4,P.y-5.1,P.z+76.3)))));
   return vec3(.36,.335,.32)+beam+vec3(.36,.25,.14)*pool(q,vec3(.3,6.5,3.),vec3(.9,.6,2.6));
  }
  if(q.z<11.8&&q.y>3.78&&q.z>8.3)return vec3(.7,.67,.57)*(.86+.14*abs(n.y));
  if(up>.5||q.x>9.34&&q.z<4.63)return vec3(.82,.79,.73)*(.8+.2*abs(n.y))+vec3(.2,.17,.1)*pool(q,vec3(11.,4.4,.4),vec3(1.6,1.3,1.6));
  vec3 near=vec3(0.);
  if(low>0.){
   float lattice=.5+.5*cos(q.z*2.79-1.7)*cos(q.x*3.2-1.2);
   vec3 l=vec3(.83,.77,.67)*(.76+.2*abs(n.y)+.1*lattice);
   l+=vec3(.26,.22,.15)*(pool(q,vec3(11.9,2.2,6.8),vec3(1.4,1.1,1.5))+pool(q,vec3(11.9,2.4,10.),vec3(1.4,.9,1.7))+pool(q,vec3(5.8,2.,6.2),vec3(1.2,1.1,1.6))+pool(q,vec3(5.8,1.8,3.6),vec3(1.2,.9,1.1)));
   l+=open*vec3(.33,.37,.42)*exp(-.5*max(0.,q.z-1.2))*(.35+.65*abs(n.y));
   near=l;
  }
  // 高い展示室は控えめな地の光へ、展示ごとの照明と青い画面の反射を足す。
  vec3 l=vec3(.65,.6,.53)*(.8+.2*abs(n.y));
  l+=vec3(.4,.33,.22)*(pool(q,vec3(11.9,3.9,14.),vec3(1.8,1.2,1.3))+pool(q,vec3(11.9,3.9,17.),vec3(1.8,1.2,1.3))+pool(q,vec3(11.9,3.9,20.),vec3(1.8,1.2,1.3))+pool(q,vec3(7.4,4.2,22.9),vec3(2.3,1.,1.8))+.8*pool(q,vec3(10.,3.7,22.9),vec3(1.7,.8,1.6)));
  l+=vec3(.3,.25,.17)*pool(q,vec3(6.7,.3,16.),vec3(3.,1.8,5.))*abs(n.y);
  l+=vec3(.05,.13,.34)*(pool(q,vec3(11.2,1.2,22.2),vec3(1.8,1.6,1.8))+.55*pool(q,vec3(.8,1.4,19.),vec3(1.5,1.5,2.4)));
  l*=1.-.42*smoothstep(5.2,6.9,q.y);
  return mix(l,near,low);
 }
 float contact(vec2 p){float s=1.;for(int i=0;i<26;i++){vec2 v=max(abs(p-foot[i].xy)-foot[i].zw,0.);s*=1.-.46*exp(-dot(v,v)*38.);}return s;}
`
export function installHall({meshes,light,renderer,mobile}){
 const book=artwork(mobile?.5:1),solid=builder(),things=builder(),clear=builder(),pages=book.pages.map(()=>builder())
 shell(solid,pages,book,clear);ship(things,pages,book);exhibits(things,pages,book)
 const boxes=Object.entries(Q.blocks).filter(([k])=>!['隔壁','事務側','物販長台左','物販長台右','発光帯'].includes(k)).map(([,[a,c,e,g]])=>new T.Vector4((a+e)/2,(c+g)/2,(e-a)/2,(g-c)/2))
 while(boxes.length<26)boxes.push(new T.Vector4(-99,-99,0,0))
 const shared={...light.uniforms,foot:{value:boxes.slice(0,26)}},own=[],textures=[]
 const material=(body,uniforms={},extra={})=>new T.ShaderMaterial({uniforms:{...shared,...uniforms},vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader:varying+air+lighting+body,...extra})
 function add(b,mat,name){
  const m=new T.Mesh(b.geometry(),mat);m.name='P08 '+name;m.userData={group:19,hall:'P08'};m.matrixAutoUpdate=false;meshes.push(m);own.push(m);return m
 }
 const surface=`void main(){
  if(P.y<captureFloor)discard;
  vec3 q=room(),n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
  float kind=floor(U.x+.5),px=length(fwidth(q));vec3 k=col;
  float fine=1.-smoothstep(.004,.02,px),mid=1.-smoothstep(.02,.09,px);
  if(kind==7.){gl_FragColor=vec4(haze(k*1.36,P),1.);return;}
  float ax=abs(n.y);vec2 w=ax>.6?q.xz:abs(dot(n,vec3(-.977292,0.,.211899)))>.6?q.zy:q.xy;
  if(kind==1.){
   vec2 v=ax>.6?w:w.yx;float row=floor(v.x/.12),s=grit(vec2(row,3.)),cell=floor((v.y+s*2.7)/1.1);
   k*=.96+.24*grit(vec2(row+7.,cell))+.17*fine*grit(floor(vec2(v.x*240.,v.y*9.+row*7.)))+.035*fine*sin(v.x*310.+3.*sin(v.y*3.+row));
   k*=1.-.2*mid*(1.-smoothstep(0.,.05,abs(fract(v.x/.12)-.5)*-1.+.5));
  }else if(kind==2.){
   vec2 v=w;k*=.98+.09*mid*grit(vec2(floor(v.x/.06),floor(v.y/.55)))+.025*fine*sin(v.x*420.+5.*sin(v.y*5.));
  }else if(kind==3.)k*=.86+.62*mid*grit(floor(w*95.))+.2*grit(floor(w*21.));
  else if(kind==4.)k*=.94+.34*mid*grit(floor(vec2(w.x*34.,w.y*150.)))+.12*grit(floor(w*2.));
  else if(kind==8.){float a=fract((q.z+q.x)*4.6);k=mix(vec3(.91,.73,.12),vec3(.07,.068,.075),step(.5,a));}
  else if(kind==9.)k*=.84+.26*mid*sin((q.y*1.+q.x*.55+q.z*.55)*175.);
  else if(kind==10.){float r=abs(fract(q.z/.5)-.5);k*=.56+.8*smoothstep(.1,.32,r)*mid+.2*(1.-mid);}
  else if(kind==11.)k*=.985+.07*mid*grit(floor(w*60.));
  else if(kind==12.)k*=.94+.14*fine*sin(w.x*900.)*sin(w.y*900.);
  else if(kind==5.)k*=.985+.05*mid*grit(floor(w*42.));
  vec3 l=roomLight(q,n);
  if(ax>.7&&n.y>0.&&q.y<.2)l*=contact(q.xz);
  if(ax<.3)l*=1.-.2*exp(-7.*max(0.,q.y-(q.y>3.75?3.8:.08)));
  vec3 c=k*l;
  float spec=kind==6.?.34:kind==5.?.13:kind==2.?.1:kind==1.?.07:0.;
  if(spec>0.){vec3 r=reflect(-eye,n);float f=pow(1.-sat(dot(n,eye)),4.);c+=l*spec*(f+.4*pow(sat(r.y),kind==6.?10.:26.));
   if(kind==5.&&q.z<8.)c+=(1.-max(night,after))*vec3(.32,.36,.4)*pow(sat(dot(r,vec3(-.211899,.0,-.977292))),7.)*exp(-.3*q.z);}
  gl_FragColor=vec4(haze(c,P),1.);
 }`
 add(solid,material(surface),'床・壁・天井・階段・2階映像室')
 add(things,material(surface),'船形の腰掛け・展示・什器')
 for(const [i,b] of pages.entries()){
  const map=new T.CanvasTexture(null);map.flipY=false;map.premultiplyAlpha=true;map.anisotropy=mobile?4:8;textures.push(map)
  const mat=material(`uniform sampler2D map;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 q=room(),n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
   vec4 t=texture2D(map,U);vec3 k;
   if(col.b>.5){
    // 帆は黄色い通路側から投影し、反対側には布を抜けた薄い像が見える。
    float side=step(dot(cameraPosition.xz-vec2(160.82603,-79.11242),vec2(-.977292,.211899)),q.x);
    vec3 plain=vec3(.86,.845,.8)*(roomLight(q,n)*.92+.12);
    k=mix(plain,t.rgb/max(t.a,.02)*mix(.74,1.03,side),t.a*mix(.5,1.,side));
   }else{
    if(t.a<.42)discard;
    k=t.rgb/max(t.a,.02)*mix(roomLight(q,n)*col.r,vec3(col.r),col.g);
   }
   gl_FragColor=vec4(haze(k,P),1.);
  }`,{map:{value:map}})
  add(b,firstPrint(mat,map,()=>book.paint(i)),'壁の印刷と画面 '+(i+1))
 }
 add(clear,material(`void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);float f=pow(1.-abs(dot(n,eye)),4.);
  gl_FragColor=vec4(haze(U.y>1.5?vec3(.71,.71,.63):vec3(.5,.49,.46),P),U.y>1.5?.62:.05+.5*f);
 }`,{},{transparent:true,depthWrite:false,forceSinglePass:true}),'中2階の窓ガラス')
 // 外装側に置かれた仮の奥壁・受付などを、館内の取付中だけ外す。戸板・取手は残す。
 const changed=[]
 function open(){
  const scene=own[0].parent;if(!scene||changed.length)return
  const kit=scene.children.find(o=>o.name==='庇と入口　P04');if(!kit)return
  const door=[3.374,5.466,5.985,8.073]
  for(const m of kit.children){
   if(m.isInstancedMesh){
    const a=m.instanceMatrix.array,saved=[]
    for(let i=0;i<m.count;i++){
     const j=i*16,u=a[j+12],z=a[j+14];if(z>-2.35||z<-5.4||u<3.1||u>8.4)continue
     if(z>-3.2&&hypot(a[j+8],a[j+9],a[j+10])<1.2&&door.some(v=>abs(v-u)<.1))continue
     saved.push([j,a.slice(j,j+12)]);a.fill(0,j,j+12)
    }
    if(saved.length){m.instanceMatrix.needsUpdate=true;changed.push(()=>{for(const [j,v] of saved)a.set(v,j);m.instanceMatrix.needsUpdate=true})}
   }else if(m.name==='モザンビーク館のカプラナと隣の展示'){
    const p=m.geometry.attributes.position,x=m.geometry.index,saved=[]
    for(let i=0;i<x.count;i+=3){
     const v=[0,1,2].map(k=>x.getX(i+k));if(!v.every(k=>p.getZ(k)<-2.35&&p.getX(k)>5&&p.getX(k)<8.4))continue
     saved.push([i,v]);x.setX(i+1,v[0]);x.setX(i+2,v[0])
    }
    if(saved.length){x.needsUpdate=true;changed.push(()=>{for(const [i,v] of saved)v.forEach((k,j)=>x.setX(i+j,k));x.needsUpdate=true})}
   }
  }
 }
 own[0].addEventListener('added',open)
 let alive=true
 return {
  floor(x,z,eye){
   if(!alive||x<147||x>167||z<-81||z>-53)return undefined
   const [u,d]=local(x,z);return Q.level(u,d,eye,0)
  },
  update(camera){
   if(!changed.length)open()
   const [u,d]=local(camera.position.x,camera.position.z),out=hypot(max(0,-u,u-12),max(0,-d,d-23),max(0,camera.position.y-7))
   for(const m of own.slice(1))m.visible=out<34
  },
  dispose(){
   if(!alive)return;alive=false;own[0].removeEventListener('added',open)
   for(const back of changed.splice(0))back()
   for(const t of textures){if(t.image?.getContext)t.image.width=t.image.height=1;t.dispose()}
  }
 }
}
