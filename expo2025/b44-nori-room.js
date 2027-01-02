// のり結びの店先と店内。近づいてから読み込み、離れたら破棄する。寸法は写真の撮影位置を解いて求めた値で、根拠は 調査/返却/統合.md。
import {kit,K,downlights,rows,spots} from './b44-nori-kit.js'
import * as D from './b44-nori-print.js'
import * as P from './b44-nori-plan.js'
const {bay,left,right,wall,door,leaf,counter,ledge,pole,back,ceiling,tables,tableH,chairs,F}=P
const C={wall:0xe5e1da,ceil:0xe4ded4,floor:0xb4ab9d,cloth:0x8c1f42,panel:0xb4bcc6,slab:0xd9d8d4,seam:0xcfd1d1,metal:0x827d78,black:0x1e1e20,wood:0xdcc6a1,steel:0xa3a7a9,red:0xb52a30,white:0xecebe7,line:0xc4283a}
const seats={黒:0x25262a,朱:0x9f4a35,黄緑:0x9f9c2d,生成:0xbfb59f}
const {sin,cos,PI,abs}=Math
// 同じ分割数で隣接頂点から法線を求める。座面は表、のれんは通路側を向ける。
function curved(m,n,k,point,color,material,side,uv){
 const stride=n+1,grid=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)grid.push(point(i/n,j/k))
 const index=(u,v)=>Math.round(v*k)*stride+Math.round(u*n)
 function normal(u,v){
  const p=index(u,v),i=p%stride
  // 背の上端は角の丸みで最終段が短くなるため、2段分で傾きを取る。
  const lower=side===1&&p>=k*stride?2:1
  const l=grid[i?p-1:p],r=grid[i<n?p+1:p],b=grid[p>=stride?p-lower*stride:p],t=grid[p<k*stride?p+stride:p]
  const x=r[0]-l[0],y=r[1]-l[1],z=r[2]-l[2],a=t[0]-b[0],h=t[1]-b[1],q=t[2]-b[2]
  const X=y*q-z*h,Y=z*a-x*q,Z=x*h-y*a,f=side/Math.hypot(X,Y,Z)
  return [X*f,Y*f,Z*f]
 }
 return m.sheet(n,k,(u,v)=>grid[index(u,v)],color,material,normal,null,uv)
}
// 面の外形を細かく割った、向きの付いた椅子1脚。背は座から立ち上がる一枚の殻。
function chair(m,[a,q,t,k],light){
 const turn=t,at=(u,v)=>turn===0?[a+u,q+v]:turn===2?[a-u,q-v]:turn===1?[a-v,q+u]:[a+v,q-u]
 const col=seats[k],put=(u,h,v)=>{const p=at(u,v);return [p[0],F+h,p[1]]}
 // [奥行, 高さ, 半幅]。座と背の境がくびれ、背の上で広がる。
 const n=light?3:5,rise=[[.22,.425,.155],[.12,.428,.20],[-.05,.436,.212],[-.150,.468,.165],[-.192,.555,.168],[-.214,.66,.218],[-.232,.755,.236],[-.238,.80,.185]].filter((_,i)=>!light||i!==1),k7=rise.length-1
 curved(m,n,k7,(u,w)=>{const s=u*2-1,[v,h,half]=rise[Math.round(w*k7)];return put(s*half,h+(h<.45?.022*s*s:0)-(h>.78?.028*s*s:0),v+(h>.46?.048*s*s:0))},col,K.shell,1)
 for(const [u,v]of[[-.19,.18],[.19,.18],[-.20,-.20],[.20,-.20]])m.limb(put(u*.62,.42,v*.55),put(u,0,v),.009,.008,C.black,K.metal,3)
}
function table(m,[l,r,f,b,n,along],light){
 const h=F+tableH,cut=along==='a'?(r-l)/n:(b-f)/n
 for(let i=0;i<n;i++){
  const [a0,a1,q0,q1]=along==='a'?[l+cut*i+.003,l+cut*(i+1)-.003,f,b]:[l,r,f+cut*i+.003,f+cut*(i+1)-.003]
  m.box(a0,a1,h-.004,h,q0,q1,C.wood,K.wood,'lrfkb');m.box(a0,a1,h-.034,h-.004,q0,q1,C.black,K.paint,'t')
  for(const a of[a0+.03,a1-.03])for(const q of[q0+.03,q1-.03])m.box(a-.021,a+.021,F,h-.034,q-.021,q+.021,C.black,K.paint,'tb')
 }
}
// 縦に割れたのれん。上の帯はつながり、下は1枚ごとに裾がわずかに開く。
// dyed は文字を染めた範囲 [最初の枚数目, 枚数, 印刷] の一覧で、文字も布と一緒に揺れて割れる。
function curtain(m,a0,n,step,y0,y1,slit,q,sway,seed,dyed){
 // 切れ込みの起点に頂点列を合わせ、上の帯は隣の布と奥行きも連続させる。
 const cut=(slit-y0)/(y1-y0),height=v=>v<=.6?cut*v/.6:cut+(1-cut)*(v-.6)/.4
 for(let i=0;i<n;i++){
  const l=a0+i*step,d=dyed.find(([f,c])=>i>=f&&i<f+c),nu=m.mobile?4:6
  const o=curved(m,nu,5,(u,v)=>{
   const h=height(v),open=Math.max(0,1-v/.6),g=.010*open*(1+.6*sin(i*2.3+seed))
   const phase=2*PI*u,wave=sway*((1-open)*sin(phase)+open*sin(phase+seed+i*1.7))
   return [l+g+(step-2*g)*u,y0+(y1-y0)*h+(v===0?.008*sin(u*PI+i):0),q+wave*(1-.8*h)]
  },C.cloth,d?K.dyed:K.cloth,-1,(u,v)=>[d?(i-d[0]+u)/d[1]:u,height(v)])
  if(d)m.ink(o,(nu+1)*6,d[2])
 }
 m.box(a0,a0+n*step,y1-.03,y1-.005,q+.012,q+.032,C.white,K.metal)
}
const hook=(m,a,y,q)=>{m.box(a-.035,a+.035,y-.03,y+.012,q-.012,q+.012,C.white,K.paint);m.limb([a,y,q],[a,ceiling,q],.005,.005,C.black,K.metal,3)}
function cream(m,a,q,y,s,k,cup){ // ソフトクリームの灯り。s は全高
 m.lathe(a,q,[[y,.15*s],[y+.05*s,.15*s],[y+.05*s,.11*s],[y+.33*s,.155*s],[y+.35*s,.18*s],[y+.47*s,.185*s]],cup,K.glow,12)
 const p=[];for(let i=0;i<=8;i++){const u=i/8;p.push([y+(.47+.44*u)*s,(.172-.13*u)*(1+(i%2?.10:-.06))*s])}p.push([y+.97*s,.018*s],[y+s,.002]);m.lathe(a,q,p,k,K.glow,14)
}
export function buildRoom({light,mobile}){
 const m=kit(mobile),{box,board,mural,quad,mode,print}=m,E=K
 // ---- 床・壁・天井 ----
 const grid=mobile?.42:.28,nu=Math.round((wall.r-wall.l)/grid),nq=Math.round(back/grid)
 m.sheet(nu,nq,(u,v)=>[wall.l+(wall.r-wall.l)*u,F,.0+back*v],C.floor,E.concrete,[0,1,0],(a,y,q)=>m.shadow(a,q))
 m.sheet(14,10,(u,v)=>[wall.l+(wall.r-wall.l)*u,ceiling,back*v],C.ceil,E.paint,[0,-1,0])
 m.sheet(20,8,(u,v)=>[wall.r,F+(ceiling-F)*v,back*u],C.wall,E.paint,[-1,0,0])
 m.sheet(12,8,(u,v)=>[wall.l,F+(ceiling-F)*v,back*u],C.wall,E.paint,[1,0,0])
 m.sheet(20,6,(u,v)=>[wall.l+(wall.r-wall.l)*u,F+(ceiling-F)*v,back],C.wall,E.paint,[0,0,-1])
 for(const [w,n]of[[wall.r-.004,[-1,0,0]],[wall.l+.004,[1,0,0]]])for(const y of[.84,.905,.97])quad([w,y-.009,.06],[w,y-.009,w>40?counter.q0:back],[w,y+.009,w>40?counter.q0:back],[w,y+.009,.06],C.line,E.paint,undefined,n)
 for(const y of[.84,.905,.97])quad([wall.l,y-.009,back-.004],[ledge.l,y-.009,back-.004],[ledge.l,y+.009,back-.004],[wall.l,y+.009,back-.004],C.line,E.paint,undefined,[0,0,-1])
 box(ledge.l,wall.r,2.55,ceiling,7.87,8.0,C.wall,E.paint,'tkr')
 box(pole.a-pole.w/2,pole.a+pole.w/2,F,ceiling,pole.q-pole.w/2,pole.q+pole.w/2,C.wall,E.paint,'tb')
 // 天井の空調と点検口、埋込灯
 box(45.5,46.5,ceiling-.025,ceiling,1.22,2.2,0xded9d0,E.paint,'t');for(const [l,r,f,b]of[[45.6,46.4,1.27,1.33],[45.6,46.4,2.09,2.15],[45.55,45.61,1.36,2.06],[46.39,46.45,1.36,2.06]])box(l,r,ceiling-.029,ceiling-.024,f,b,0x6b6862,E.paint,'tlrfk')
 box(45.69,46.31,ceiling-.031,ceiling-.024,1.40,2.02,0x66645f,E.paint,'tlrfk');for(let i=1;i<(mobile?6:12);i++){const q=1.40+.62*i/(mobile?6:12);box(45.69,46.31,ceiling-.034,ceiling-.031,q-.006,q+.006,0xa19e97,E.paint,'tlrfk')}for(const a of[45.89,46.11])box(a-.006,a+.006,ceiling-.035,ceiling-.031,1.40,2.02,0xb0ada6,E.paint,'tlrfk')
 for(const [l,r,f,b]of[[45.68,46.17,2.43,2.97],[41.33,41.77,1.78,2.08],[38.65,39.09,6.82,7.37]])for(const e of[[l,r,f,f+.012],[l,r,b-.012,b],[l,l+.012,f,b],[r-.012,r,f,b]])box(e[0],e[1],ceiling-.004,ceiling-.001,e[2],e[3],0x857e74,E.paint,'tlrfk')
 for(const [a,q]of[...downlights,...rows,...spots]){m.lathe(a,q,[[ceiling-.002,.062],[ceiling-.010,.055],[ceiling-.004,.046]],0xcfccc6,E.metal,10);m.sheet(4,1,(u,v)=>[a+(u-.5)*.075,ceiling-.0035,q+(v-.5)*.075],0xfff4e2,E.lamp,[0,-1,0])}
 // ---- 床の敷物、赤いテープ、丸い金物 ----
 box(P.mat[0],P.mat[1],F,F+.012,P.mat[2],P.mat[3],0x5a1a2c,E.mat,'b')
 const tape=(p,w=.032)=>{const [a,b]=p,d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),n=[-d[1]/l*w/2,d[0]/l*w/2],y=F+.0025;quad([a[0]+n[0],y,a[1]+n[1]],[b[0]+n[0],y,b[1]+n[1]],[b[0]-n[0],y,b[1]-n[1]],[a[0]-n[0],y,a[1]-n[1]],0xc93a38,E.paint,undefined,[0,1,0])}
 const {bars,arrows}=P.tapes[P.period];for(const [l,r,q]of bars)tape([[l,q],[r,q]]);for(const [a,q0,q1]of arrows){tape([[a,q0],[a,q1]],.045);for(const s of[-1,1])tape([[a,q1],[a+s*.11,q1-.09]],.045)}
 for(let i=0;i<7;i++)m.sheet(6,1,(u,v)=>[40.98+.303*i+.017*v*cos(2*PI*u),F+.0015,4.98+.017*v*sin(2*PI*u)],0x5e5850,E.metal,[0,1,0])
 // ---- 卓と椅子 ----
 for(const t of tables)table(m,t,mobile);for(const c of chairs)chair(m,c,mobile)
 const stand=print(90,150,D.stand);for(const [a,q]of[[39.35,1.74],[39.30,4.12],[44.20,1.65],[37.04,6.66]])for(const s of[0,1])board(a-.035,a+.035,F+tableH,F+tableH+.115,q+(s?.004:-.004),stand,E.print,s)
 // ---- 入口ののれん ----
 // 文字は左から6〜8枚目にまたがる（a 41.07〜42.25、高さ 2.365〜2.81）。
 const part=(w,h,l,t,r,b,W,H,draw)=>print(w,h,(c,x,y)=>{c.save();c.translate(l*x,t*y);c.scale((r-l)*x/W,(b-t)*y/H);draw(c,W,H);c.restore()})
 curtain(m,38.47,12,.4915,1.96,2.95,2.55,1.2,.016,.4,[[5,3,part(708,475,.0953,.1414,.8942,.5909,620,283,D.sign('#f6f0f1'))]]);for(const a of[40.17,40.67,42.68,43.17,43.92])hook(m,a,2.93,1.2)
 // ---- 会計台の上ののれん ----
 curtain(m,36.0,19,.507,1.90,2.91,2.52,7.27,.014,1.9,[['月','TSUKI',8],['汐','SHIO',11],['風','KAZE',14]].map(([j,e,i])=>[i,1,part(180,359,.1647,.2574,.8353,.6634,150,180,D.panel(j,e))]));for(const a of[39.61,40.36,41.88,43.40,44.16])hook(m,a,2.89,7.27)
 {const [l,r,f,b,y]=P.exitLamp;box(l,r,y,ceiling-.003,f,b,C.white,E.shell,'');board(41.61,41.81,y+.02,y+.22,b+.003,print(120,120,D.exit),E.print,1)}
 // ---- 会計台と左の低い台 ----
 box(counter.l,counter.r,.06,1,counter.q0,counter.q1,C.panel,E.paint,'tb');box(counter.l+.01,counter.r,F,.06,counter.q0+.03,counter.q1,0x6f6f6e,E.paint,'tb');box(counter.l-.02,counter.r,1,counter.h,counter.q0-.03,counter.q1+.02,C.slab,E.shell,'')
 // 正面の縦材はパネル下端で止めず、奥まった巾木の前を床まで通す。
 for(let k=-3;k<15;k++){const a=counter.joint+counter.step*k;if(a>counter.l+.05&&a<counter.r-.05)box(a-.011,a+.011,F,1,counter.q0-.005,counter.q0+.03,C.seam,E.metal,'tbk')}
 box(ledge.l,ledge.r,F,.975,ledge.q0+.03,ledge.q1,0xc6c7c5,E.paint,'tbr');box(ledge.l,ledge.r-.02,.975,ledge.h,ledge.q0+.02,ledge.q1,C.white,E.shell,'br')
 const front=counter.q0-.008,take=print(330,436,D.takeout),kare=print(340,456,D.curry)
 board(40.16,40.59,.63,.92,front,print(240,162,D.laver));board(40.66,41.10,.62,.97,front,print(240,190,D.special));board(41.80,42.12,.60,.985,front,take);board(42.21,42.61,.86,.992,front-.004,print(260,88,D.pickup));board(42.72,43.03,.60,.985,front,kare);board(43.28,43.58,.60,.985,front,take)
 // 台の上。種類と位置が写真で分かる物だけ。
 const y=counter.h;cream(m,39.20,6.80,y,.43,0xf6f3ea,0xd98f3c)
 box(39.50,39.94,y,y+.10,6.78,7.06,C.black,E.shell,'b');quad([39.53,y+.10,6.84],[39.88,y+.10,6.84],[39.88,y+.24,6.95],[39.53,y+.24,6.95],0x2b2d31,E.shell)
 for(const [i,l,r]of[[0,40.02,40.42],[1,40.48,40.86]]){const c=print(180,150,D.card(i));board(l,r,y,y+.31,6.78,c);box(l,r,y,y+.31,6.784,6.79,C.white,E.paint,'f')}
 {const c=print(150,56,D.laverBox);for(const l of[40.92,43.36]){box(l,l+.30,y,y+.10,6.70,6.90,0x4b4744,E.paint,'bf');board(l,l+.30,y,y+.10,6.699,c)}}
 ;[[41.38,0x2b1c16,.25],[41.47,0x3f7a4a,.23],[41.56,0xb23a44,.22],[41.66,0x2b1c16,.25],[41.76,0xd8c23c,.17],[41.86,0x6a4a8a,.18]].forEach(([a,k,h])=>m.lathe(a,6.82,[[y,.030],[y+h*.62,.032],[y+h*.82,.013],[y+h,.013],[y+h,0]],k,E.shell,8))
 box(43.36,43.70,y+.12,y+.27,6.86,6.89,C.black,E.shell);box(43.50,43.56,y,y+.12,6.86,6.90,C.black,E.paint);box(44.33,44.66,y,y+.13,6.74,7.02,C.black,E.shell,'b')
 // ---- 台の奥。客は入れない ----
 for(const [l,r,k]of[[37.98,38.65,0xb7b5aa],[45.0,45.75,0xd6d1bd]]){for(let i=0;i<6;i++){const s=(r-l)/6,q=back-.02;quad([l+s*i,F,q],[l+s*(i+.5),F,q-.03],[l+s*(i+.5),2.0,q-.03],[l+s*i,2.0,q],k,E.cloth,undefined,[-.5,0,-1]);quad([l+s*(i+.5),F,q-.03],[l+s*(i+1),F,q],[l+s*(i+1),2.0,q],[l+s*(i+.5),2.0,q-.03],k,E.cloth,undefined,[.5,0,-1])}box(l-.03,r+.03,2.0,2.04,back-.06,back,0x5d564d,E.paint,'k')}
 box(45.9,46.9,.92,1.51,back-.012,back-.002,0x2c2f33,E.paint,'k');box(45.86,46.94,.88,.92,back-.05,back,C.steel,E.metal,'k')
 board(39.40,40.56,1.60,1.99,back-.012,print(420,142,D.wallWord),E.cut)
 box(41.47,43.95,1.385,2.045,back-.03,back-.002,0x5b4336,E.wood,'k');board(41.50,42.15,1.41,2.02,back-.032,print(240,225,D.black));board(42.15,43.92,1.41,2.02,back-.032,print(480,165,D.white))
 box(39.55,40.72,F,1.44,7.80,8.45,C.steel,E.metal,'b');for(let i=0;i<6;i++)box(40.50,40.70,1.10+i*.045,1.12+i*.045,7.79,7.80,0x4a4d50,E.paint,'k')
 {const c=print(150,140,D.box);for(const l of[40.08,40.38]){box(l,l+.28,1.44,1.72,7.86,8.2,0xb98b57,E.paint,'bf');board(l,l+.28,1.44,1.72,7.859,c)}}
 box(40.80,41.30,F,1.10,7.25,7.78,C.steel,E.metal,'b');box(40.85,41.25,1.10,1.57,7.30,7.75,C.red,E.shell,'b');board(40.88,41.16,1.14,1.54,7.298,print(100,146,D.buttons))
 box(41.55,43.8,F,.88,8.3,back-.01,C.steel,E.metal,'b');quad([41.55,.88,back-.02],[43.8,.88,back-.02],[43.8,1.30,back-.02],[41.55,1.30,back-.02],C.steel,E.metal);box(44.0,44.32,.9,1.53,8.45,back-.01,0xdfe2e3,E.shell)
 // 赤い縁の冷蔵庫。低い台の上
 {const [l,r,f,b,o,t]=[38.20,38.77,7.20,7.70,ledge.h,1.79],c=print(170,200,D.drinks);box(l,r,o,t,f+.012,b,0x8f1f27,E.shell,'b');for(const e of[[l,l+.035,o,t],[r-.035,r,o,t],[l,r,o,o+.05],[l,r,t-.05,t]])box(e[0],e[1],e[2],e[3],f,f+.014,C.red,E.shell,'k');board(l+.035,r-.035,o+.05,t-.05,f+.010,c);mural(r+.002,f+.05,b-.04,o+.05,t-.05,c,E.print,-1)}
 // ---- 右の壁 ----
 const R=wall.r-.010,edge=(a,q0,q1,y0,y1,k,s)=>box(s>0?a-.004:a-.022,s>0?a+.022:a+.004,y0-.022,y1+.022,q0-.022,q1+.022,k,E.wood,s>0?'r':'l')
 mural(R,2.76,3.69,1.56,2.35,print(300,264,D.mark),E.cut);mural(R+.002,2.675,3.765,.395,1.445,print(420,422,D.knot),E.cut)
 for(const [f,b,o,t,d]of[[1.56,2.19,1.15,2.01,D.toast],[4.63,5.26,1.16,2.03,D.lady]]){edge(wall.r-.018,f,b,o,t,0x221c19,1);mural(wall.r-.024,f,b,o,t,print(180,246,d))}
 const vase=(a,q,o,n)=>{const [u,v]=n;box(a-.018+u*.02,a+.018+u*.02,o,o+.19,q-.018+v*.02,q+.018+v*.02,0x33261f,E.wood);for(const [s,h]of[[-.05,.24],[.02,.27],[-.02,.20]])m.lathe(a+u*.05+(v?s:0),q+v*.05+(u?s:0),[[o+h-.018,.001],[o+h,.026],[o+h+.012,.001]],0xf0efe6,E.paint,6)}
 vase(...P.vases[0],1.30,[-1,0]);vase(...P.vases[1],1.26,[0,-1])
 // ---- 左の壁 ----
 for(const [f,b,o,t,d]of[[4.62,5.17,1.17,1.94,D.jug],[7.38,7.93,1.15,1.92,D.whisky]]){edge(wall.l+.018,f,b,o,t,0xb99a6c,-1);mural(wall.l+.024,f,b,o,t,print(180,252,d),E.print,-1)}
 mural(wall.l+.012,6.0,6.2,1.12,1.45,print(70,112,D.notice),E.print,-1)
 // ---- 窓の内側の枠、がらり ----
 for(let i=0;i<=12;i++)if(i!==6)box(bay(i)-(i?.029:0),bay(i)+(i<12?.029:0),.045,3.235,.006,.05,C.metal,E.metal,'tbf')
 for(const h of[2.397,3.216])box(left,right,h-.044,Math.min(ceiling-.004,h+.044),.006,.045,C.metal,E.metal,'f')
 for(const [l,r]of[[left,door.l],[door.r,right]])box(l,r,F,.146,.006,.045,C.metal,E.metal,'fb')
 mode(.55,0,()=>{for(let i=0;i<15;i++){const h=2.47+i*.047;quad([bay(11)+.03,h,-.035],[right-.03,h,-.035],[right-.03,h+.034,.03],[bay(11)+.03,h+.034,.03],0xaaa6a1,E.metal)}})
 box(46.88,wall.r,2.33,ceiling,.055,.30,0xd6d2c9,E.paint,'trf');for(let i=0;i<9;i++){const h=2.42+i*.078;box(46.95,wall.r-.06,h,h+.030,.300,.303,0x7d7a74,E.paint,'fb');box(46.877,46.880,h,h+.030,.09,.27,0x7d7a74,E.paint,'rb')}
 // ---- 店先。外の明かりを受ける ----
 mode(1,0,()=>{
  box(door.l,door.r,.0,F+.004,-.10,.10,C.metal,E.metal,'b');box(door.l,door.r,2.31,2.40,.0,.10,C.metal,E.metal,'t')
  for(const s of[-1,1]){const a=s<0?door.l:door.r-.03;box(a,a+.03,F,2.31,.0,.10,C.metal,E.metal,'tb')}
  const at=(l,r,b,t,p,k=E.sheet)=>board(l,r,b,t,.020,p,k)
  at(42.83,43.72,1.14,2.32,take);at(43.06,43.35,.68,1.10,print(150,216,D.ice));at(43.86,44.79,1.15,2.32,print(340,428,D.softcream),E.thin);at(44.03,44.66,.16,.92,print(270,326,D.beer));at(44.88,45.79,1.11,2.33,kare);at(45.05,45.68,.22,1.07,print(240,324,D.sausage))
  at(43.84,44.78,2.50,3.09,print(290,182,D.transom('か')),E.thin);at(44.88,45.82,2.50,3.09,print(290,182,D.transom('き')),E.thin)
  const rice=print(300,262,D.rice),green=print(300,150,D.bamboo),menu=[print(400,364,D.dishes(0)),print(400,364,D.dishes(1))],tag=[print(26,170,D.tab('LUNCH menu')),print(26,200,D.tab('A LA CARTE menu'))]
  const pair=(i,side,ch,w,dish=side)=>{const l=bay(i)+.032,r=bay(i+1)-.032;at(l,r,1.47,2.35,rice);at(l,r,.56,1.47,menu[dish]);at(l,r,.146,.56,green);board(l+.50,l+.97,.13,.60,.016,ch,E.cut);board(l,l+.062,side?1.0:1.07,1.47,.015,tag[side]);if(w)board(l+.10,r-.10,1.70,1.92,.016,w,E.cut)}
  const jp=print(260,72,D.word('おむすび','#ecebe7')),en=print(260,72,D.word('OMUSUBI','#ecebe7',{bold:500}))
  // 左端の2枚は協会VRと7月の写真で、文字の重ね方が右端と同じ。品書きは2枚とも盆の絵。
  pair(0,0,print(130,130,D.big('お')),jp);pair(1,1,print(130,130,D.big('む')),en,0);pair(10,0,print(130,130,D.big('す')),jp);pair(11,1,print(130,130,D.big('び')),en)
  at(37.60,38.50,.85,1.85,print(280,311,D.beerSheet));at(40.45,40.55,1.31,1.58,print(46,124,D.open));board(38.80,39.42,.15,3.17,.058,print(150,730,D.banner),E.thin)
  const st=print(120,400,D.streamer);for(const [l,r]of P.flags){board(l,r,.42,1.85,P.flagQ,st,E.thin);for(const a of[l+.02,r-.02])m.limb([a,F,P.flagQ+.012],[a,1.92,P.flagQ+.012],.007,.007,C.white,E.metal,4)}
  for(const a of P.pipes){m.limb([a,.02,P.pipeQ],[a,3.28,P.pipeQ],.030,.030,C.black,E.metal,8);for(const h of[.35,1.12,1.95,2.75])m.limb([a,h,P.pipeQ],[a,h,-.09],.007,.007,C.black,E.metal,3)}
 })
 // 引き分け戸。板ごと左右へ動く
 for(const s of[-1,1])mode(1,s,()=>{
  const [l,r]=s<0?[leaf.l,door.c-.003]:[door.c+.003,leaf.r],f=leaf.q0,b=leaf.q1,w=.085
  box(l,l+w,F+.01,2.31,f,b,C.metal,E.metal,'tb');box(r-w,r,F+.01,2.31,f,b,C.metal,E.metal,'tb');box(l+w,r-w,F+.01,.435,f,b,C.metal,E.metal,'b');box(l+w,r-w,2.20,2.31,f,b,C.metal,E.metal,'t')
  m.pane(l+w,r-w,.435,2.20,(f+b)/2)
  const g=s<0?r-w/2:l+w/2;for(const q of[f-.045,b+.045]){m.limb([g,.69,q],[g,1.31,q],.011,.011,0xc9c7c4,E.metal,6);for(const h of[.72,1.28])m.limb([g,h,q],[g,h,q<f?f:b],.008,.008,0xc9c7c4,E.metal,4)}
  if(s>0)box(g-.034,g+.034,.55,.76,f-.075,f-.040,C.black,E.shell)
  const on=(a0,a1,y0,y1,p,k=E.thin)=>board(a0,a1,y0,y1,f-.004,p,k),arr=s<0?print(80,64,D.arrow):null
  if(s<0){on(41.06,41.46,1.49,1.77,print(170,120,D.paper('営業中')));on(41.20,41.43,1.24,1.42,arr);m.arr=arr}else{on(42.18,42.65,1.66,2.22,print(200,238,D.flag));const o=[42.08,42.28,1.03,1.19];board(o[0],o[1],o[2],o[3],f-.004,m.arr,E.thin,0,true)}
 })
 // 固定の硝子。戸の上は方立の無い1枚、右端の上はがらり。
 for(let i=0;i<12;i++)if(i!==5&&i!==6)m.pane(bay(i)+.029,bay(i+1)-.029,.146,2.353,.006)
 for(let i=0;i<11;i++)if(i!==6)m.pane(bay(i)+.029,bay(i===5?7:i+1)-.029,2.441,3.19,.006)
 cream(m,P.lamp[0],P.lamp[1],F,.90,0xf4f1ea,0xd8943f)
 return m.finish(light)
}
