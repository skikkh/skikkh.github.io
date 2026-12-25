// 2階 アフリカンダイニングホール PANAF'。来場者・協会・施工者の写真と防音工事の実施図を照合。
// 舞台、サイン枠、板の文字の大きさと高さは実施図の寸法。注文台まわりの植物・籐の灯り・品書き板は2025年9月末の状態。
import {F2,HEAD,hall,mural,stage,sign2,register,shop2,drums,stools,longs,sofas,lows} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
import {rnd,box,oval,path,text,lines,dish} from './market-west-visit-prints.js'
const YELLOW=0xd8b70f,YDARK=0xc3a20c,OAK=0xd9bd92,PIPE=0xa4a8aa,WHITE=0xf0efeb,BLACK=0x1d1e20,GREEN=0x12402f
const Y=v=>F2+v
// アフリカ大陸の輪郭（経度・緯度の概形）
export const africa=[[-17,14.7],[-16,20],[-13,27.5],[-9.5,30],[-6,35.8],[0,36],[10,37.3],[11,33.5],[15,32.3],[20,30.5],[23,32.5],[29,31],[34,31],[32.5,29.5],[35.5,24],[37.5,19],[43,12],[44.5,10.5],[51,11.8],[48,5],[41.5,-2],[39,-7],[40.5,-15],[35,-20],[35.5,-24],[32.7,-27],[30,-31.5],[25.5,-34],[18.5,-34.2],[15,-27],[12,-18],[13.5,-11],[9,-2],[9.5,4],[4,6.4],[-4,5.2],[-8,4.5],[-13,8.5]].map(([x,y])=>[(x+17)/68,(y+34.2)/71.5])
// 光る地図の板。at(u,v)→[s,y,t]
function map(b,T,at,back){
  const pts=africa.map(([u,v])=>new T.Vector2(u,v)),f=T.ShapeUtils.triangulateShape(pts,[])
  for(const [i,j,k] of f){const p=[i,j,k].map(n=>at(africa[n][0],africa[n][1]));b.quad(p[0],p[1],p[2],p[2],0xffffff,K.glow,1.12)}
  if(back)for(let i=0;i<africa.length;i++){const p=africa[i],q=africa[(i+1)%africa.length],o=back;b.quad(at(...p),at(...q),at(q[0],q[1],o),at(p[0],p[1],o),0xd9dee0,K.glow,.8)}
}
// 並んだ品物。a→b の線に沿い、奥行 d の棚へ置く。
export function goods(b,a,c,y,d,size,pal,seed=1,high=.2,k=0){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),r=Math.atan2(c[1]-a[1],c[0]-a[0]);let u=.02,i=Math.round(Math.abs(seed)*7)
  while(u<m-size*.6){const h=((i*2654435761)>>>0)/4294967296,w=size*(.62+.6*h),v=u+w/2;if(v+w/2>m)break
    if(h>.06)b.box(a[0]+Math.cos(r)*v,a[1]+Math.sin(r)*v,y,y+high*(.55+.45*(((i*40503)&255)/255)),w*.9,d*(.6+.35*h),pal[i%pal.length],k||K.pack,k?0:[0,0,1,1],r,31)
    u+=w;i++}
}
export function acTower(b,s,t,r){b.box(s,t,F2,Y(1.86),.6,.33,0xe9eaea,K.gloss,0,r);const c=Math.cos(r),e=Math.sin(r),o=[s+e*.17,t-c*.17];b.box(o[0],o[1],Y(1.42),Y(1.74),.5,.012,0x2a2c2e,0,0,r);for(let i=0;i<6;i++)b.box(o[0]+e*.008,o[1]-c*.008,Y(1.45+i*.05),Y(1.463+i*.05),.5,.012,0xc9cccd,0,0,r);b.box(o[0],o[1],Y(1.24),Y(1.34),.1,.012,0x394047,0,0,r);b.box(o[0],o[1],Y(.1),Y(.8),.5,.008,0xd6d8d8,K.grid,.022,r)}
function stool(b,s,t){
  b.cyl(s,t,Y(.68),Y(.725),.165,.172,0xb98149,K.wood,0,12);b.cyl(s,t,Y(.62),Y(.68),.05,.05,BLACK,K.metal,0,6,0)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,c=Math.cos(a),e=Math.sin(a);b.rod([s+c*.09,Y(.66),t+e*.09],[s+c*.2,F2,t+e*.2],.011,BLACK,K.metal,0,4)}
  const q=Array.from({length:9},(_,i)=>{const a=i*Math.PI/4+.5;return [s+Math.cos(a)*.17,Y(.24),t+Math.sin(a)*.17]});b.line(q,.009,BLACK,K.metal,0,4)
}
function drum(b,s,t,col,top=true){
  b.cyl(s,t,F2,Y(.88),.29,.29,col,K.drum,F2,18,1);for(const y of [.02,.30,.59,.86])b.cyl(s,t,Y(y-.012),Y(y+.012),.298,.298,col,K.gloss,0,18,3)
  if(top)b.cyl(s,t,Y(.885),Y(.925),.45,.45,OAK,K.wood,0,26,3)
}
function sofa(b,s,t,col,l){
  const k=K.cloth,m=l-.34;b.box(s+.05,t,Y(.13),Y(.41),.74,m,col,k);b.box(s-.33,t,Y(.13),Y(.80),.2,l-.1,col,k);b.rod([s-.33,Y(.80),t-l/2+.05],[s-.33,Y(.80),t+l/2-.05],.1,col,k,0,8)
  for(const v of [-1,1]){b.box(s+.03,t+v*(l/2-.09),Y(.13),Y(.52),.76,.17,col,k);b.rod([s-.33,Y(.53),t+v*(l/2-.09)],[s+.41,Y(.53),t+v*(l/2-.09)],.087,col,k,0,8);b.box(s+.07,t+v*m/4,Y(.40),Y(.475),.66,m/2-.02,col,k)}
  for(const x of [-.32,.34])for(const v of [-1,1])b.cyl(s+x,t+v*(l/2-.12),F2,Y(.13),.018,.026,0x5a3a22,K.wood,0,6,0)
}
// 花びら形の灯り。灯りの帯から下がる黒い器具に薄い五枚の板。二枚は少し起きている。直径は約39cm。
function flower(b,s,t,y,a,n=8){
  b.rod([s,y+.02,t],[s,y+.15,t],.038,BLACK,0,0,6);b.rod([s,y+.15,t],[s,y+.24,t],.012,BLACK,0,0,4)
  const rim=Array.from({length:n},(_,j)=>{const w=j/n*Math.PI*2;return [.08+.08*Math.cos(w),.035*Math.sin(w)]}),turn=Math.round(a*3)
  for(let i=0;i<5;i++){
    const r=a+i*Math.PI*.4,c=Math.cos(r),e=Math.sin(r),k=(i+turn)%5,up=k===1?.55:k===3?.28:0,C=Math.cos(up),S=Math.sin(up)
    const at=([u,v],h)=>[s+c*(.035+u*C-h*S)-e*v,y+u*S+h*C,t+e*(.035+u*C-h*S)+c*v]
    for(let j=0;j<n;j++){const q=rim[j],o=rim[(j+1)%n];b.quad(at(q,-.01),at(o,-.01),at(o,.01),at(q,.01),0xfffdf6,K.glow,1.3)}
    for(const h of [-.01,.01])for(let j=1;j<n-1;j+=2)b.quad(at(rim[0],h),at(rim[j],h),at(rim[j+1],h),at(rim[j+2]||rim[j+1],h),0xfffdf6,K.glow,1.3)
  }
}
function rattan(b,s,t,y,r,h){
  b.rod([s,y+h,t],[s,9.0,t],.008,BLACK,0,0,4)
  const n=20,prof=[[.13,h],[.36,h*.88],[.78,h*.58],[1,h*.27],[.93,0]]
  for(let j=1;j<prof.length;j++)for(let i=0;i<n;i++){const [p,u]=prof[j-1],[q,v]=prof[j],a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2,A=[Math.cos(a),0,Math.sin(a)],C=[Math.cos(c),0,Math.sin(c)]
    b.quad([s+A[0]*r*q,y+v,t+A[2]*r*q],[s+C[0]*r*q,y+v,t+C[2]*r*q],[s+C[0]*r*p,y+u,t+C[2]*r*p],[s+A[0]*r*p,y+u,t+A[2]*r*p],0xc07d3c,K.rattan,[i/n,(i+1)/n,(i+1)/n,i/n],[A,C,C,A])}
  for(const [q,v] of [prof[0],prof[4]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2;b.rod([s+Math.cos(a)*r*q,y+v,t+Math.sin(a)*r*q],[s+Math.cos(c)*r*q,y+v,t+Math.sin(c)*r*q],.009,0x9a5f2a,K.wood,0,4)}
  b.ball(s,y+h*.45,t,.05,.06,.05,0xffd9a0,K.glow,1.4,8,4)
}
// 吊り鉢の植物。茎から左右へ開く細い葉を重ね、外側ほど垂らす。
function plant(b,s,t,y,r,seed,down=.5,dense=1){
  const n=Math.round(15*dense);b.cyl(s,t,y-.04,y+.1,.09,.12,0x5b3f2b,K.wood,0,10,2);b.rod([s,y+.1,t],[s,9.3,t],.005,BLACK,0,0,4)
  for(let i=0;i<n;i++){const a=i*2.4+seed,c=Math.cos(a),e=Math.sin(a),len=r*(.75+.5*(((i*37+seed*11)%10)/10)),g=[0x2f5b2b,0x3f7434,0x24482a,0x4f8a3e,0x376a35][i%5]
    const at=u=>[s+c*len*u,y+.1+.16*u-down*u*u*1.15,t+e*len*u],m=7
    for(let j=1;j<m;j++){const u=j/m,p=at(u),q=at(u+.12),w=.085*Math.sin(Math.PI*(.12+.82*u))+.02
      for(const v of [-1,1])b.quad(p,[p[0]-e*w*v+c*.03,p[1]-.012,p[2]+c*w*v+e*.03],[p[0]-e*w*1.5*v+c*.1,p[1]-.05,p[2]+c*w*1.5*v+e*.1],[q[0],q[1],q[2]],g,K.leaf)}
  }
}
export function vine(b,s,t,y,len,seed){for(let i=0;i<len/.09;i++){const a=i*2.1+seed,r=.05+.03*Math.sin(i),v=y-i*.09,c=Math.cos(a),e=Math.sin(a);b.quad([s+c*r-e*.04,v,t+e*r+c*.04],[s+c*(r+.1),v-.05,t+e*(r+.1)],[s+c*r+e*.04,v+.01,t+e*r-c*.04],[s+c*r*.3,v+.05,t+e*r*.3],[0x3b6b30,0x2b5529][i%2],K.leaf)}}
// 単管の枠。a→b は見る側から左→右。
function rig(b,a,c,uprights,heights,off=.12){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]],at=(u,y,o=off)=>[a[0]+d[0]*u+n[0]*o,Y(y),a[1]+d[1]*u+n[1]*o]
  for(const u of uprights){b.rod(at(u,0,off-.055),at(u,3.256,off-.055),.0243,PIPE,K.metal,0,8);for(const y of heights)b.box(...((q)=>[q[0],q[2]])(at(u,0,off-.02)),Y(y-.035),Y(y+.035),.06,.06,0x8d9193,K.metal,0,Math.atan2(d[1],d[0]))}
  for(const y of heights)b.rod(at(0,y),at(m,y),.0243,PIPE,K.metal,0,8)
}
function yellowWall(b,a,c,h=3.92,girt=true){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]]
  b.quad([a[0],F2,a[1]],[c[0],F2,c[1]],[c[0],Y(h),c[1]],[a[0],Y(h),a[1]],YELLOW,K.panel,.91)
  if(girt)for(const y of [.62,1.32,2.02,2.72,3.4])b.wall([a[0]+n[0]*.03,a[1]+n[1]*.03],[c[0]+n[0]*.03,c[1]+n[1]*.03],Y(y),Y(y+.045),.06,YDARK)
}
const paper=[0xc7452f,0xe2a32a,0x2f7a4f,0x3a5aa5,0xe9dcc3,0x6d3a24,0x8a2d54,0x1f1c1c]

// 来場者写真で確かめた掲示と布。読めない本文は行の位置だけを残し、絵画・人物・商標の図柄は描かない。
function extra(p){
  const s=p.sheet,X={}
  X.ret=s(170,56,(g,w,h)=>text(g,'RETURN',w/2,h/2+1,42,'#eceeef',{w:900,max:w-14,line:5,edge:'#7f8589'}))
  X.food=s(130,60,(g,w,h)=>{box(g,0,0,w,h,'#c47a30');for(let i=0;i<4;i++){box(g,5+i*31,5,27,50,'#6f3817');oval(g,18+i*31,27,9,13,['#ecd3a0','#d9a45a','#f0dcae','#cf8a48'][i]);oval(g,18+i*31,30,5,8,'#8f4a24');lines(g,8+i*31,46,20,2,4,'#e9c794',1.4)}})
  for(const [k,a,c] of [['tagA','#e6bd2e','#3a3a34'],['tagB','#c9343c','#ece4da']])X[k]=s(46,46,(g,w,h)=>{oval(g,23,23,22,22,'#4b3a22');oval(g,23,23,20,20,a);oval(g,23,23,13,13,c);lines(g,15,20,16,3,4,a,1.6)})
  // 受取口の前の緑の案内。店名と矢印だけが読める。
  X.guide=s(104,142,(g,w,h)=>{box(g,0,0,w,h,'#0f4a33');for(let i=0;i<18;i++)for(const x of [0,w-6])box(g,x,i*8,6,4,i%2?'#e9e4d6':'#1b1c1a');text(g,"PANAF'",w/2,20,23,'#f4f3ec',{w:900,max:w-22});lines(g,20,36,w-40,1,4,'#dfe8df',2);lines(g,30,50,w-60,5,8,'#a9c4b2',1.6);oval(g,w/2,112,19,19,'#c8322f');path(g,`M${w/2-11} 107h10v-7l12 12l-12 12v-7h-10z`,'#fff')})
  X.strip=s(40,146,(g,w,h)=>{box(g,0,0,w,h,'#1f1e20');oval(g,w/2,8,6,5,'#c9343c');for(let i=0;i<5;i++){dish(g,w/2,25+i*26,10,['#b8582b','#e6c87e','#a5542c','#8f3d22','#c9783a'][i],i*5+1);lines(g,10,37+i*26,20,1,3,'#d8d4cc',1.4)}})
  // 衣装掛けの布。写真にある配色と模様の種類（藍白の格子、泥染め、黄緑の葉、橙の渦）。
  const f=[]
  f[0]=s(110,146,(g,w,h)=>{box(g,0,0,w,h,'#2c3da6');for(let j=0;j<5;j++){const y=j*30;box(g,0,y,w,3,'#e9ebf4');for(let i=0;i<4;i++){const x=14+i*27;path(g,`M${x-9} ${y+8}l18 16M${x+9} ${y+8}l-18 16`,'#e9ebf4',3);oval(g,x,y+16,4,4,'#e2c63a')}}box(g,0,h-22,w,22,'#e9ebf4');for(let i=0;i<6;i++)path(g,`M${i*20} ${h-2}l10 -17l10 17z`,'#2c3da6')})
  f[1]=s(110,146,(g,w,h)=>{box(g,0,0,w,h,'#15151a');for(let i=0;i<11;i++)for(let j=0;j<13;j++){const x=4+i*10,y=5+j*11;if(i%3===0)box(g,x,y,2,8,'#eceadf');else if(i%3===1)path(g,`M${x-2} ${y+7}l4 -5l4 5`,'#eceadf',1.6);else box(g,x-2,y+3,7,1.8,'#eceadf')}})
  f[2]=s(110,146,(g,w,h)=>{box(g,0,0,w,h,'#1c2320');for(let i=0;i<30;i++){const x=(i%5)*24+8*(Math.floor(i/5)%2),y=Math.floor(i/5)*26+8;oval(g,x,y,8,17,['#e5c91f','#3f8f3a','#e5c91f','#d9641f'][i%4],i*.9);path(g,`M${x-3} ${y-9}l6 18`,'#1c2320',1.6)}})
  f[3]=s(110,146,(g,w,h)=>{box(g,0,0,w,h,'#7b2f22');for(let j=0;j<8;j++)for(let i=0;i<6;i++){const x=8+i*20+(j%2)*9,y=9+j*19;oval(g,x,y,9,9,'#e0902c');oval(g,x+2,y,5.5,5.5,'#7b2f22');oval(g,x+3,y+1,2.4,2.4,'#f0dcb2')}})
  X.cloth=f
  X.hand=s(96,146,(g,w,h)=>{box(g,0,0,w,h,'#f3f2ee');for(let i=0;i<28;i++){const x=w*(.13+.25*(i%4))+7*rnd(i*3+1),y=h*(.07+.14*Math.floor(i/4))+8*rnd(i*7+2)-4,c=['#b32a30','#1f6fae','#e6b92a','#1d1b1d'][(i*3+Math.floor(i/4))%4];oval(g,x,y,5+4*rnd(i),4+3*rnd(i*5),c,i);for(let j=0;j<3;j++)path(g,`M${x} ${y}l${10*Math.cos(i+j*.5)} ${10*Math.sin(i+j*.5)}`,c,3.2)}})
  X.jewel=s(92,146,(g,w,h)=>{box(g,0,0,w,h,'#e9e9e6');for(const y of [5,77]){box(g,5,y,w-10,64,'#17171a');for(let i=0;i<35;i++){const x=12+(i%7)*11.5,z=y+8+Math.floor(i/7)*12.4,c=['#e8e4d6','#4f9ab0','#c9343c','#e2c63a','#b98a55','#7fae5a'][(i*5+y)%6];oval(g,x,z,2.6,3.4,c);oval(g,x+4.6,z,2.6,3.4,c)}}})
  X.drum=s(150,146,(g,w,h)=>{box(g,0,0,w,h,'#4a2a1c');for(let j=0;j<6;j++){const y=j*24.5;box(g,0,y,w,3,'#1c1412');box(g,0,y+20,w,2,'#e3d2b0');for(let i=0;i<10;i++){const x=i*15+(j%2)*7;path(g,`M${x} ${y+18}l7 -12l7 12z`,j%3?'#e3d2b0':'#b5532c');box(g,x+5,y+12,4,6,'#1c1412')}}})
  // 窓辺の布。2025年9月29日の夕景で読める色と粗い模様。
  const v=[]
  v[0]=s(78,146,(g,w,h)=>{box(g,0,0,w,h,'#6a2a35');for(let j=0;j<15;j++)for(let i=0;i<7;i++){const x=(i+(j%2)*.5)*w/6.5,y=j*h/14;path(g,`M${x} ${y-6}l5 6l-5 6l-5 -6z`,['#b5433f','#26273c','#d8c7bf','#3d5570'][(i+j*2)%4])}})
  v[1]=s(78,146,(g,w,h)=>{box(g,0,0,w,h,'#26384f');for(const [x,y,a,c] of [[4,6,40,20],[46,14,30,26],[20,44,56,20],[0,70,36,14],[34,84,44,18],[6,112,60,12]]){box(g,x,y,a,c,'#8d8f9b');lines(g,x+3,y+4,a-6,Math.floor(c/5),5,'#4b5a73',2)}box(g,0,130,w,16,'#12161f')})
  v[2]=s(78,146,(g,w,h)=>{box(g,0,0,w,h,'#2a2624');for(let i=0;i<170;i++)oval(g,rnd(i*3+5)*w,rnd(i*7+1)*h,1+2.2*rnd(i),1+1.8*rnd(i*5),i%3?'#8f867a':'#c9c0ae')})
  v[3]=s(78,146,(g,w,h)=>{box(g,0,0,w,h,'#2f3f50');for(let i=0;i<9;i++)path(g,`M0 ${i*20-10}q${w*.3} ${22*Math.sin(i)} ${w*.55} 12t${w*.5} 14`,'#c3c6c2',2.2+2*(i%3));for(let i=0;i<40;i++)oval(g,rnd(i)*w,rnd(i*3)*h,2.4,1.6,'#c3c6c2')})
  v[4]=s(78,146,(g,w,h)=>{box(g,0,0,w,h,'#6b4c3c');for(let i=0;i<210;i++)oval(g,rnd(i*3)*w,rnd(i*11)*h,1.2+2*rnd(i),1.2+2.4*rnd(i*5),['#3e2a22','#a07c62','#4f372b'][i%3])})
  X.window=v
  return X
}
const sub=(r,u,v,l=0,h=1)=>[r[0]+(r[2]-r[0])*u,r[1]+(r[3]-r[1])*l,r[0]+(r[2]-r[0])*v,r[1]+(r[3]-r[1])*h]

export function dining(T,b,glass,p,A,fx,mobile){
  const pitch=mobile?1.6:1,X=extra(p)
  // 床。磨いたコンクリートと黄色い案内線。
  b.poly([[46.4,0],[80.25,0],[80.25,9.62],[46.4,9.62]],F2,0xb1b2ae,K.concrete)
  for(const [s,t,w,d] of [[52.6,3.62,2.4,.05],[53.8,4.55,.05,1.86],[57.9,5.72,8.2,.05]])b.box(s,t,F2,F2+.003,w,d,0xd9b52a,0,0,0,16)

  // 西の黄色い壁。単管の枠と白いネオン管の文字、地図。
  yellowWall(b,[46.45,0],[46.45,5.86]);rig(b,[46.45,.72],[46.45,4.95],[.22,2.05,4.0],[1.18,1.34,1.6,1.78,2.12,2.46,2.62])
  p.hang(A.neon1,[46.45,.98],[46.45,4.12],Y(1.27),Y(2.60),.20,1,1.1);map(b,T,(u,v,o=0)=>[46.67-o,Y(2.28+v*.52),4.18+u*.5],.03)
  b.rod([46.52,F2,.92],[46.52,Y(3.3),.92],.045,0xb9b3a6,0,0,8);b.box(46.52,1.16,Y(1.28),Y(1.62),.1,.26,0xdedfdf);b.cyl(46.58,1.16,Y(1.40),Y(1.402),.05,.05,0xc02a22)
  acTower(b,46.72,.62,Math.PI/2)
  // 受付のドラム缶の台と黒い台。
  drum(b,47.35,1.35,GREEN);b.box(47.3,1.28,Y(.93),Y(1.12),.24,.3,BLACK,K.gloss);b.box(47.42,1.55,Y(.93),Y(.95),.2,.18,0xe9e9e6);drum(b,47.3,2.2,0x25272a,false);b.cyl(47.3,2.2,Y(.88),Y(.90),.29,.29,0x25272a,K.gloss,0,18,3)
  // 白い布を掛けた単管の物販台。
  {const s=46.98,t=3.65,g=[0x8a5a32,0x2b211b,0xb7793d,0xc9a26a,0x5c2f22];for(const x of [-.33,.33])for(const z of [-.96,.96])b.rod([s+x,F2,t+z],[s+x,Y(.98),t+z],.024,PIPE,K.metal,0,8);b.box(s,t,Y(.86),Y(.90),.74,2.06,0xf3f1ea,K.cloth);b.quad([s+.375,Y(.70),t-1.03],[s+.375,Y(.70),t+1.03],[s+.372,Y(.9),t+1.03],[s+.372,Y(.9),t-1.03],0xf3f1ea,K.cloth);b.box(s,t,Y(.36),Y(.385),.66,1.96,0xb89a6c,K.wood)
    for(let i=0;i<9;i++){const z=t-.88+i*.215,h=.1+.18*((i*5)%7)/7;if(i%3===1){b.cyl(s+.02,z,Y(.90),Y(.90+h*.7),.075,.115,g[i%5],K.wood,0,12,2)}else if(i%3===2){b.cyl(s,z,Y(.90),Y(.98+h),.045,.035,g[i%5],K.wood,0,8,1);b.ball(s,Y(1.01+h),z,.045,.06,.045,g[(i+1)%5],K.wood,0,8,5)}else goods(b,[s-.2,z-.08],[s-.2,z+.1],Y(.90),.3,.1,paper,i,.2)}
    for(let i=0;i<4;i++)b.cyl(s,t-.7+i*.46,Y(.385),Y(.47),.15,.18,[0xc09a5b,0x8d5f33][i%2],K.rattan,0,12,2)}
  for(const [t,y,c] of [[1.75,1.02,0xc8a979],[2.3,1.0,0xa37444],[4.86,1.18,0x5b3a26]]){b.box(46.62,t,Y(y-.36),Y(y),.1,.3,c,K.cloth);b.line([[46.62,Y(y),t-.1],[46.62,Y(y+.2),t-.04],[46.62,Y(y+.2),t+.04],[46.62,Y(y),t+.1]],.01,c,0,0,4)}
  b.rod([46.7,F2,5.05],[46.7,Y(1.1),5.05],.018,0xe8e8e6,0,0,6);b.box(46.7,5.05,Y(1.1),Y(1.42),.1,.16,0xe8e8e6,K.gloss)

  // 壁画。山の間隔15cmの波板を面として起こす。白い枠と灰色の裏。
  const waves=Math.round((mural.r-mural.l)/.15),n=waves*(mobile?2:4),w=mural.r-mural.l
  p.wrap(A.mural,u=>{const s=mural.l+w*u,f=u*waves*Math.PI*2,c=-Math.cos(f)*.45,l=Math.hypot(1,c);return [s,mural.t-.03-.021*Math.sin(f),c/l,-1/l]},n,F2+.02,mural.h)
  b.box(50.75,mural.t+.08,F2,mural.h+.04,w+.16,.1,0x8a8c8d);b.box(50.75,mural.t-.02,mural.h,mural.h+.08,w+.2,.14,WHITE);for(const s of [mural.l-.05,mural.r+.05])b.box(s,mural.t-.02,F2,mural.h+.08,.09,.16,WHITE)
  // 注文台。白い箱三台、端末と札、前面の貼り紙。奥は店員側。
  for(let i=0;i<3;i++){const s=register[0]-1.24+i*1.24,t=register[1];b.box(s,t,F2,Y(1.0),1.2,.6,WHITE);b.box(s,t,Y(1.0),Y(1.03),1.24,.64,0xf7f6f3,K.gloss)
    b.box(s-.25,t+.02,Y(1.03),Y(1.05),.2,.2,BLACK);b.box(s-.25,t+.06,Y(1.05),Y(1.25),.3,.02,BLACK,K.gloss,0,0);b.box(s+.2,t-.05,Y(1.03),Y(1.13),.09,.14,0x2a2c30);b.box(s+.42,t,Y(1.03),Y(1.19),.12,.015,0xf4f0e2)
    p.hang([A.beer,A.coffee,A.wifi][i],[s-.2,t-.3],[s+.2,t-.3],Y(.38),Y(.88),.006)}
  fx.under(register[0],F2,register[1],4.1,1.0)
  p.both(A.menuA,[47.5,5.1],[50.05,5.1],Y(2.40),Y(3.12),.01,.35);p.both(A.menuB,[52.35,5.1],[54.5,5.1],Y(1.80),Y(3.14),.01,.35)
  for(const [a,c] of [[47.5,50.05],[52.35,54.5]]){b.box((a+c)/2,5.1,Y(a<50?2.39:1.79),Y(a<50?3.13:3.15),c-a+.03,.014,BLACK);for(const s of [a+.25,c-.25])b.rod([s,Y(3.07),5.1],[s,9.3,5.1],.006,BLACK,0,0,4)}
  for(const [s,t,y,r,h] of [[48.7,3.5,7.98,.30,.40],[50.55,3.95,8.12,.23,.48],[52.75,3.4,7.95,.28,.31],[49.3,1.7,8.12,.22,.34]])rattan(b,s,t,y,r,h)
  for(const [i,[s,t]] of [[47.5,3.9],[48.0,2.5],[49.75,3.5],[51.55,3.9],[52.1,2.0],[53.7,4.3],[54.1,2.6],[48.5,1.0],[50.7,1.1]].entries()){plant(b,s,t,8.66,.42,i*3+1,.42,mobile?.7:1.25);if(!mobile||i%2)vine(b,s+.08,t+.05,8.6,.45+.22*(i%3),i)}
  // 列を分ける黄色いベルト。
  {const q=[[48.95,.7],[48.95,1.9],[48.95,3.1]];for(const [s,t] of q){b.cyl(s,t,F2,Y(.02),.16,.15,BLACK,K.metal,0,14,1);b.cyl(s,t,F2,Y(.92),.03,.03,BLACK,K.metal,0,8,1);b.box(s,t,Y(.86),Y(.93),.07,.07,0xe2be1d)}for(let i=1;i<3;i++)b.box(48.95,(q[i-1][1]+q[i][1])/2,Y(.87),Y(.92),.006,1.14,0xe2be1d)}

  kitchen(T,b,glass,p,A,X,fx,mobile)

  // 立食の卓。緑のドラム缶に丸い木の天板。一台は泥染めの布を巻く。
  drums.forEach(([s,t],i)=>{drum(b,s,t,i===1?0x16140f:GREEN);if(i===1)p.wrap(A.mud,u=>{const a=u*Math.PI*2;return [s+Math.cos(a)*.302,t+Math.sin(a)*.302,Math.cos(a),Math.sin(a)]},20,Y(.05),Y(.86));fx.under(s,F2,t,1.05,1.05,.45);if(i%4===2){b.box(s+.1,t-.05,Y(.925),Y(.945),.36,.26,0xb99b73,K.wood);b.cyl(s+.03,t-.05,Y(.945),Y(1.01),.055,.072,0xb98a55,0,0,12,1);b.cyl(s+.2,t+.02,Y(.945),Y(1.07),.03,.038,0xe9b44c,K.gloss,0,10,1)}})
  for(const [s,t] of stools)stool(b,s,t)
  // 長い卓と両側の腰掛け。
  for(const [s,t,w,d] of longs){b.box(s,t,Y(.905),Y(.945),w,d,OAK,K.wood,1);b.box(s,t,Y(.86),Y(.905),w-.12,d-.12,0x8f9496,K.metal);for(const z of [-d/2+.12,0,d/2-.12])for(const x of [-w/2+.08,w/2-.08])b.box(s+x,t+z,F2,Y(.86),.035,.035,0x8f9496,K.metal);b.box(s,t,Y(.2),Y(.225),.03,d-.24,0x8f9496,K.metal);fx.under(s,F2,t,w+.5,d+.4,.4)}
  for(let i=1;i<longs.length;i++)for(let j=0;j<4;j++)stool(b,(longs[i][0]+longs[i-1][0])/2+(j%2?.14:-.14),1.3+j*.72)

  // ソファ席。舞台へ向く。
  for(const [s,t,,c,l] of sofas){sofa(b,s,t,c,l);fx.under(s,F2,t,1.15,l+.3,.5)}
  for(const [i,[s,t,w,d]] of lows.entries()){b.box(s,t,Y(.40),Y(.44),w,d,0x5b3520,K.wood,1);for(const x of [-1,1])for(const z of [-1,1])b.box(s+x*(w/2-.05),t+z*(d/2-.06),F2,Y(.40),.025,.025,BLACK);fx.under(s,F2,t,w+.2,d+.2,.35);if(i%3===0){b.box(s,t+.1,Y(.44),Y(.455),.3,.42,0xb99b73,K.wood);b.cyl(s,t+.02,Y(.455),Y(.52),.07,.09,0xb98a55,0,0,12,1);b.cyl(s-.06,t+.24,Y(.455),Y(.58),.03,.037,0xf1e6cf,K.gloss,0,10,1)}}

  east(T,b,glass,p,A,X,fx,mobile);souvenir(b,p,A,X,fx,mobile);lattice(b,mobile);pot(b,72.48,7.62,.75,1);pot(b,74.48,7.62,.6,4);overhead(T,b,pitch,mobile)
}

// 受取口と厨房。西から金網の PICK UP、波板二枚、金網、金網の RETURN。その東は床までの波板の壁。
// 並び・器具・掲示は2025年6月の来場者写真。写真から求めた前面は t 約7.85m だが、歩行の平面に合わせて 6.55m に置く。
function kitchen(T,b,glass,p,A,X,fx,mobile){
  const l=55.4,r=64.1,e=66,t=6.55,pw=(r-l)/5,at=i=>l+pw*i,m=(l+r)/2,w=r-l,SV=0xb4b9bc,back=9.42
  b.quad([l,F2,t],[r,F2,t],[r,Y(.98),t],[l,Y(.98),t],SV,K.wave,.076);b.box(m,t+.06,Y(1.0),Y(1.04),w,.5,OAK,K.wood);for(const y of [.05,.93])b.rod([l,Y(y),t-.05],[r,Y(y),t-.05],.024,PIPE,K.metal,0,8)
  b.quad([l,Y(2.28),t],[r,Y(2.28),t],[r,Y(3.28),t],[l,Y(3.28),t],SV,K.wave,.076);b.box(m,t+.04,Y(2.2),Y(2.28),w,.12,0x9da2a5,K.metal);b.box((l+e)/2,t+.1,Y(3.28),9.45,e-l,.1,0x232427)
  for(const y of [2.24,3.30])b.rod([54.35,Y(y),t-.07],[r+.12,Y(y),t-.07],.024,PIPE,K.metal,0,8);for(let i=0;i<6;i++)b.rod([at(i),F2,t-.055],[at(i),i===5?9.4:Y(3.5),t-.055],.024,PIPE,K.metal,0,8)
  // 角の丸い管の枠に張った金網。銀色の立体文字は金網の手前に付く。
  for(const i of [0,3,4]){const a=at(i)+.07,c=at(i+1)-.07,q=.1,[o,h]=[Y(2.33),Y(3.2)],z=t-.1
    b.line([[a+q,o,z],[c-q,o,z],[c-q*.3,o+q*.3,z],[c,o+q,z],[c,h-q,z],[c-q*.3,h-q*.3,z],[c-q,h,z],[a+q,h,z],[a+q*.3,h-q*.3,z],[a,h-q,z],[a,o+q,z],[a+q*.3,o+q*.3,z],[a+q,o,z]],.016,0xc6cacc,K.metal,0,5);b.quad([a,o,z],[c,o,z],[c,h,z],[a,h,z],0x8f9699,K.grid,.055)}
  p.hang(A.pick,[at(0)+.42,t],[at(0)+1.32,t],Y(2.62),Y(2.85),.14,.12);p.hang(X.ret,[at(4)+.4,t],[at(4)+1.3,t],Y(2.59),Y(2.88),.14,.12)
  // 黒い留め具で横管に付く白い直管の灯り。
  for(let i=0;i<5;i++){const s=at(i)+pw/2;b.rod([s-.56,Y(2.12),t-.15],[s+.56,Y(2.12),t-.15],.017,0xfffaf0,K.glow,1.35,6);for(const x of [-.6,.6]){b.box(s+x,t-.14,Y(2.09),Y(2.16),.07,.06,BLACK);b.rod([s+x,Y(2.14),t-.13],[s+x,Y(2.25),t-.08],.012,BLACK,0,0,4)}}
  p.hang(A.coffeeAd,[at(0)+.35,t],[at(0)+.63,t],Y(.5),Y(.92),.03)
  // 緑の案内、縦長の品書き、料理の貼り紙、束ねたニンニク。
  for(const s of [at(2)+.5,at(3)+.66])p.hang(X.guide,[s,t],[s+.36,t],Y(.44),Y(.93),.03);p.hang(X.strip,[at(3)-.24,t],[at(3)+.02,t],Y(1.1),Y(2.02),.13);p.hang(X.food,[at(3)-.2,t],[at(3)+.34,t],Y(.77),Y(.99),.09)
  for(let i=0;i<9;i++)b.ball(at(2)-.12+.045*(i%2?1:-1),Y(1.72+i*.045),t-.1-.02*(i%3),.04,.042,.04,0xefe9dc,0,0,6,4)
  // 受け台の上。水差し、紙器、調味料の瓶、白い桶。東の端に箱棚と三色の札。
  for(let i=0;i<5;i++){const s=at(2)+.55+i*.21;b.cyl(s,t-.05,Y(1.04),Y(1.27),.062,.07,0xd3dbde,K.gloss,0,10,1);b.cyl(s,t-.05,Y(1.27),Y(1.29),.072,.072,0xf2f3f2,0,0,10,1);b.line([[s,Y(1.25),t-.12],[s,Y(1.22),t-.17],[s,Y(1.10),t-.16],[s,Y(1.08),t-.11]],.009,0xe6eaeb,K.gloss,0,4)}
  for(let i=0;i<4;i++)for(let j=0;j<3+i%3;j++)b.cyl(at(1)+.35+i*.3,t+.02,Y(1.04+j*.05),Y(1.085+j*.05),.075,.095,0xb68a57,0,0,12,1)
  for(let i=0;i<7;i++){const s=at(3)+.32+i*.085,c=[0xf4f4f1,0xb8863c,0xd6b13a,0xf4f4f1,0xc9a26a,0x7b8d3f,0xf4f4f1][i];b.cyl(s,t-.04+.05*(i%2),Y(1.04),Y(1.2+.02*(i%3)),.032,.028,c,K.gloss,0,8,1);b.cyl(s,t-.04+.05*(i%2),Y(1.2+.02*(i%3)),Y(1.25+.02*(i%3)),.014,.008,0xf0efea,0,0,6,1)}
  for(let i=0;i<2;i++){const s=at(4)+.62+i*.27;b.cyl(s,t,Y(1.04),Y(1.17),.095,.11,0xe9ecec,K.gloss,0,12,1)}for(let i=0;i<10;i++)b.box(at(4)+.26,t,Y(1.04+i*.018),Y(1.052+i*.018),.4,.32,0x9c7748,K.wood)
  {const a=at(4)+.42,c=a+1.2,z=t-.13;for(const y of [.55,.79,1.0])b.box((a+c)/2,z,Y(y-.015),Y(y),1.2,.2,0xc9a068,K.wood);for(let i=0;i<4;i++)b.box(a+i*.4,z,Y(.55),Y(1.0),.018,.2,0xc9a068,K.wood);b.quad([a,Y(.55),t-.032],[c,Y(.55),t-.032],[c,Y(1),t-.032],[a,Y(1),t-.032],0x8a6238,K.wood);for(let i=0;i<3;i++){const s=a+.2+i*.4;b.box(s,z-.09,Y(.56),Y(.75),.3,.012,[0xb5303a,0x2c6b46,0x2b62a3][i]);b.box(s,z-.098,Y(.6),Y(.7),.2,.004,0xe9e6dc)}}
  p.hang(A.curtain,[54.46,t+.02],[55.34,t+.02],Y(.75),Y(2.24),.0);b.quad([54.36,F2,t+.25],[l,F2,t+.25],[l,Y(2.3),t+.25],[54.36,Y(2.3),t+.25],0x1e2023);b.box(54.88,t+.05,Y(2.3),9.45,1.06,.1,0x77797b)
  // 厨房の中。黄色い壁、ステンレスの台と覆い、黒い戸の加熱庫、飲み物の機械が並ぶ。
  b.quad([54.4,F2,back],[r,F2,back],[r,Y(3.9),back],[54.4,Y(3.9),back],YELLOW,K.panel,.91);b.quad([l-.02,F2,back],[l-.02,F2,t],[l-.02,Y(3.9),t],[l-.02,Y(3.9),back],0xdedfdd);b.quad([r,F2,t],[r,F2,back],[r,Y(3.9),back],[r,Y(3.9),t],0xdedfdd)
  for(const [s,w] of [[56.7,1.8],[58.7,1.3],[61.0,2]]){b.box(s,back-.42,F2,Y(.85),w,.7,0xaeb3b6,K.metal);b.box(s,back-.42,Y(.85),Y(.88),w+.03,.74,0xc6cacc,K.metal);if(s<60){b.box(s,back-.4,Y(2.05),Y(2.45),w+.1,.8,0xb7bcbf,K.metal);b.box(s,back-.81,Y(2.05),Y(2.09),w+.1,.02,0xe7c520);b.cyl(s,back-.35,Y(2.45),9.4,.16,.16,0xb7bcbf,K.metal,0,10,0)}for(let i=0;i<3;i++)b.cyl(s-.5+i*.5,back-.45,Y(.88),Y(1.06+.06*(i%2)),.14,.14,[0x8f9598,0x2b2c2f,0xa6abae][i],K.metal,0,14,1)}
  b.box(59.65,back-.42,F2,Y(1.95),.62,.7,0xb9bec0,K.metal);b.box(59.7,back-.78,Y(.75),Y(1.8),.46,.03,0x18191b,K.gloss);b.box(59.42,back-.78,Y(.8),Y(1.75),.08,.03,0x2f3338,K.gloss);b.box(63.3,back-.4,F2,Y(1.95),.8,.7,0xc3c7c9,K.metal);b.box(63.3,back-.77,Y(.98),Y(1.0),.76,.02,0x4d5154)
  for(const s of [61.4,61.75])b.box(s,back-.01,Y(1.45),Y(1.85),.26,.01,0xf3f2ee)
  b.box(59.6,7.75,F2,Y(.86),7.4,.6,0xb2b7ba,K.metal);b.box(59.6,7.75,Y(.86),Y(.89),7.44,.64,0xc9cdcf,K.metal)
  for(let i=0;i<4;i++){const s=59.55+i*.33;b.box(s,7.75,Y(.89),Y(1.42),.29,.42,0xe6e8e8,K.gloss);b.box(s,7.53,Y(.98),Y(1.24),.24,.03,0x23262b,K.gloss);b.cyl(s,7.5,Y(1.02),Y(1.06),.02,.02,0x2f5fc4,K.gloss,0,8,3);b.box(s,7.75,Y(1.42),Y(1.52),.25,.36,0x2b2d30)}
  b.box(61.35,7.75,Y(.89),Y(1.3),.62,.44,0xbdb39f,K.gloss);b.box(61.35,7.52,Y(.98),Y(1.16),.5,.03,0x4a453c,K.grid,.03);b.box(61.2,7.75,Y(1.3),Y(1.43),.55,.4,0x202124)
  for(const y of [1.42,1.75]){b.box(57.6,7.75,Y(y),Y(y+.025),2.6,.34,0xb7bcbf,K.metal);goods(b,[56.35,7.62],[58.85,7.62],Y(y+.025),.24,.13,[0xf1f0ec,0xe7e4dc,0xb0713c,0x303236,0xd9b23a],y>1.5?5:9,.24)}
  for(const s of [56.35,58.85])for(const z of [7.6,7.9])b.box(s,z,Y(.88),Y(1.78),.03,.03,0x9da2a5,K.metal)
  // 東の波板の壁。茶色の紙、丸い札三枚、緑の紙。足元に黄色い板と、色の手形を付けた白い板。
  b.quad([r,F2,t],[e,F2,t],[e,Y(3.28),t],[r,Y(3.28),t],SV,K.wave,.076);b.quad([e,F2,t],[e,F2,9.6],[e,Y(3.28),9.6],[e,Y(3.28),t],SV,K.wave,.076);b.box(e,t+1.5,Y(3.28),9.45,.1,3.1,0x232427)
  b.box(r+.22,t-.03,Y(1.48),Y(1.94),.3,.012,0x9a6236);p.hang(X.food,[r+.1,t],[r+.34,t],Y(1.55),Y(1.85),.045);tags(p,X,r,t);b.box(e-.22,t-.03,Y(1.54),Y(1.98),.3,.012,0x5f8371)
  b.box(r+.58,t-.09,F2,Y(.88),1.1,.05,0xd9ab12);b.box(r+.58,t-.118,Y(.05),Y(.83),1.0,.004,0xe0b417,K.cloth);b.box(e-.37,t-.09,F2,Y(.94),.68,.05,WHITE);p.hang(X.hand,[e-.7,t-.09],[e-.04,t-.09],Y(.01),Y(.93),.03)
  // 吊り画面。西南を向けて一本の管で下げる。
  for(const [s,z,a] of [[59.5,5.45,-.883],[69,6.3,-.614]]){const c=Math.cos(a),q=Math.sin(a);b.box(s,z,Y(2.36),Y(3.07),1.25,.06,BLACK,K.gloss,0,a);p.hang(A.tv,[s-c*.6+q*.03,z-q*.6-c*.03],[s+c*.6+q*.03,z+q*.6-c*.03],Y(2.4),Y(3.03),.006,1,.95);b.rod([s,Y(3.07),z],[s,9.35,z],.024,0x3b3d40,K.metal,0,6);b.box(s,z,Y(3.05),Y(3.12),.2,.05,BLACK)}
}
const tags=(p,X,r,t)=>[[.62,1.77,'tagA'],[.87,1.55,'tagB'],[1.12,1.41,'tagA']].forEach(([x,y,k])=>p.hang(X[k],[r+x-.155,t],[r+x+.155,t],Y(y-.155),Y(y+.155),.03))

// 舞台の前の両端に置かれた白い業務用の扇風機。客席（西）を向く。
function blower(b,s,t,y,r,mobile){
  const n=mobile?14:22,W=0xeceae2,at=(i,q,x)=>{const a=i/n*Math.PI*2;return [x,y+Math.sin(a)*q,t+Math.cos(a)*q]}
  for(const x of [s-.09,s+.09])for(let i=0;i<n;i++)b.rod(at(i,r,x),at(i+1,r,x),.014,W,K.gloss,0,4)
  for(let i=0;i<n;i++){b.quad(at(i,r,s-.09),at(i+1,r,s-.09),at(i+1,r,s+.09),at(i,r,s+.09),W,K.gloss);b.quad(at(i,.09,s-.12),at(i+1,.09,s-.12),at(i+1,r,s-.09),at(i,r,s-.09),W,K.grid,.024);if(i%2===0)b.rod(at(i,.08,s-.125),at(i,r,s-.09),.004,W,0,0,3)}
  b.rod([s-.13,y,t],[s-.1,y,t],.085,W,K.gloss,0,14);for(let i=0;i<n;i++)b.quad([s-.13,y,t],at(i,.085,s-.13),at(i+1,.085,s-.13),at(i+1,.085,s-.13),0xdcdad2)
  for(let i=0;i<3;i++){const a=i*2.094+.4,c=Math.cos(a),e=Math.sin(a),q=(u,v,x)=>[s+x,y+e*u+c*v,t+c*u-e*v];b.quad(q(.07,-.05,-.03),q(r*.88,-.13,-.04),q(r*.9,.12,.04),q(.07,.05,.03),0xc9c8c1,K.gloss)}
  for(const z of [-1,1]){b.line([[s,y,t+z*(r+.03)],[s,y-r*.8,t+z*(r+.02)],[s-.1,Y(.33),t+z*r*.62]],.017,W,K.metal,0,6);b.rod([s-.16,Y(.33),t+z*r*.62],[s+.16,Y(.33),t+z*r*.62],.017,W,K.metal,0,6)}
}
// 横に寝かせた太鼓。模様は胴を一周する帯。
function barrel(b,p,X,s,y,t,l,r,mobile){
  const n=mobile?10:16,at=(i,q,z)=>{const a=i/n*Math.PI*2;return [s+Math.cos(a)*q,y+Math.sin(a)*q,z]}
  for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;p.lay(sub(X.drum,0,1,i/n,(i+1)/n),[at(i,r,t+l/2),at(i,r,t-l/2),at(i+1,r,t-l/2),at(i+1,r,t+l/2)],[Math.cos(a),Math.sin(a),0]);for(const z of [-1,1])b.quad([s,y,t+z*l/2],at(i,r,t+z*l/2),at(i+1,r,t+z*l/2),at(i+1,r,t+z*l/2),0xe7dcc4)}
  for(const z of [-1,1])for(let i=0;i<n;i++)b.rod(at(i,r+.006,t+z*l/2),at(i+1,r+.006,t+z*l/2),.013,0x2a1a14,K.wood,0,4)
}
// 柱形の細長い音響器具を載せた黒い箱。
function speaker(b,s,t,l){b.box(s,t,Y(l),Y(l+.48),.38,.34,0x1a1b1d);b.quad([s-.195,Y(l+.03),t+.15],[s-.195,Y(l+.03),t-.15],[s-.195,Y(l+.45),t-.15],[s-.195,Y(l+.45),t+.15],0x303236,K.grid,.018);b.box(s+.05,t,Y(l+.48),Y(l+.97),.07,.07,0x1a1b1d)}
// 東の舞台。平台六枚（南北5.4m・東西1.8m・高さ.3m）と北東の段は実施図の寸法。
function east(T,b,glass,p,A,X,fx,mobile){
  const {s0,s1,t0,t1,h}=stage,S=80.2
  yellowWall(b,[S,9.6],[S,0]);yellowWall(b,[66,9.6],[S,9.6])
  b.box((s0+s1)/2,(t0+t1)/2,F2,Y(h-.02),s1-s0,t1-t0,0x1d1b1a);for(let i=0;i<6;i++)b.box((s0+s1)/2,t0+.45+i*.9,Y(h-.02),Y(h),s1-s0-.006,.894,0x5b3c26,K.wood);b.box(79.25,6.42,F2,Y(.15),.9,.3,0x4a3120,K.wood);fx.under(78.8,F2,3.57,2.2,5.8,.5)
  // サイン枠と文字板。北（左）から南へ。水平管は3.6m、縦管は約3.24m間隔。
  rig(b,[S,5.37],[S,1.77],[.18,3.42],[.254,.504,.754,1.104,1.404,1.634,1.934,2.164,2.464,2.694,2.994]);p.hang(A.neon2,[S,5.0875],[S,2.0525],Y(1.004),Y(3.094),.21,1,1.1)
  map(b,T,(u,v,o=0)=>[S-.24+o,Y(2.285+v*.88),2.66-u*.8],.03)
  acTower(b,79.9,1.34,-Math.PI/2);acTower(b,79.9,5.8,-Math.PI/2)
  // 左の音響器具は壁際の床、右は低い台車。白い箱は扉と空調の間にある。
  b.box(79.9,6.98,F2,Y(.86),.36,.3,0x2b2d30);speaker(b,79.88,6.98,.88);b.box(79.86,6.5,F2,Y(1.18),.44,.64,0xeceded,K.gloss);b.box(79.63,6.5,Y(.78),Y(.79),.01,.62,0xb9bcbd)
  for(const z of [.98,1.24])for(const x of [-.17,.17])b.rod([78.3+x,Y(h),z],[78.3+x,Y(1.03),z],.014,0xc9cccd,K.metal,0,5);b.box(78.3,1.11,Y(1.02),Y(1.05),.42,.36,0xc9cccd,K.metal);speaker(b,78.3,1.11,1.05)
  blower(b,78.12,1.72,Y(.72),.37,mobile);blower(b,78.12,5.62,Y(.72),.37,mobile)
  // 従業員用の扉（閉）。幅約1.05m・高さ約2.02m。
  b.box(S-.02,7.62,F2,Y(2.06),.07,1.12,0x9a9c9c);b.box(S-.06,7.62,F2,Y(2.02),.03,1.02,0xb4b6b5,K.panel,2);b.rod([S-.09,Y(.98),7.2],[S-.09,Y(.98),7.34],.012,0xd0d2d3,K.metal,0,6);b.box(S-.06,7.8,Y(2.76),Y(2.99),.05,.42,0xd9dad8);b.box(S-.09,7.72,Y(2.785),Y(2.965),.012,.2,0x2f9f5f,K.glow,.95)
  b.box(S-.09,6.39,Y(2.06),Y(3.18),.06,2.04,BLACK,K.gloss);p.hang(A.tv2,[S-.12,7.38],[S-.12,5.4],Y(2.09),Y(3.15),.006,1,.9)
  // 木琴（バラフォン）と太鼓。
  {const a=[78.35,2.5],c=[78.35,4.1];for(let i=0;i<17;i++){const t=a[1]+.08+i*.09;b.box(78.35,t,Y(h+.66),Y(h+.685),.46-.013*i,.07,0x7a4b2a,K.wood);b.ball(78.35,Y(h+.55),t,.06-.0015*i,.075,.05,0xa9763d,K.wood,0,6,4)}for(const t of [a[1],c[1]]){b.box(78.35,t,Y(h+.4),Y(h+.62),.5,.03,0x4a2c1b,K.wood);for(const x of [-.22,.22])b.rod([78.35+x,Y(h),t],[78.35+x*.9,Y(h+.62),t],.015,0x4a2c1b,K.wood,0,6)}
    for(const [s,t,r,hh,c] of [[78.75,4.75,.2,.62,0x5e2e1d],[78.95,5.15,.16,.48,0x8b4a28]]){b.cyl(s,t,Y(h),Y(h+hh*.55),r*.62,r*.55,c,K.wood,0,14,0);b.cyl(s,t,Y(h+hh*.55),Y(h+hh),r*.55,r,c,K.wood,0,14,0);b.cyl(s,t,Y(h+hh),Y(h+hh+.012),r+.01,r+.01,0xe7dcc4,0,0,14,1)}
    b.rod([78.05,Y(h),3.3],[78.05,Y(1.62),3.3],.012,BLACK,K.metal,0,6);b.rod([78.05,Y(1.62),3.3],[77.98,Y(1.74),3.34],.02,0x34363a,K.metal,0,8);b.cyl(78.05,3.3,Y(h),Y(h+.02),.14,.13,BLACK,K.metal,0,12,1)}
  // 南寄りは、柄を巻いた太鼓を木の台に横置きで二段。
  barrel(b,p,X,78.95,Y(.93),1.82,.68,.21,mobile);barrel(b,p,X,78.95,Y(1.29),1.82,.64,.165,mobile);for(const z of [1.58,2.06]){b.rod([78.75,Y(h),z],[79.12,Y(.9),z],.022,0x4a2c1b,K.wood,0,6);b.rod([79.15,Y(h),z],[78.78,Y(.9),z],.022,0x4a2c1b,K.wood,0,6)}
  // 北の壁の布と額、衣装掛け。
  for(const [r,a,c,l,hh] of [[A.wax0,72.0,73.4,.75,3.0],[A.wax1,76.3,77.8,1.55,2.55],[A.wax2,74.3,75.4,.3,1.5]]){b.box((a+c)/2,9.52,Y(l),Y(hh),c-a,.04,WHITE);p.hang(r,[a,9.5],[c,9.5],Y(l),Y(hh),.008)}
  windowDisplay(b,p,X,mobile)
  acTower(b,62.35,.42,Math.PI);for(const [s,t] of [[68.4,.45]]){b.rod([s,F2,t],[s,Y(1.5),t],.018,BLACK,K.metal,0,6);b.box(s,t,Y(1.5),Y(2.1),.3,.32,BLACK)}
}

// 窓辺。2025年9月29日の夕景で、窓ごとに読めた布・鞄・丸い飾りの位置と大きさ。図柄は粗い色分けまで。
function windowDisplay(b,p,X,mobile){
  const rail=Y(2.34),t=.15,m=mobile?4:8,LIGHT=0xc9cccd
  const cord=(s,h)=>b.rod([s,rail,.07],[s,Y(h),t],.005,BLACK,0,0,4)
  const top=(l,r,h)=>{cord(l+.06,h);cord(r-.06,h);b.rod([l-.02,Y(h),t],[r+.02,Y(h),t],.011,0x3a2a20,K.wood,0,5)}
  const plain=(l,r,h,low,c)=>{top(l,r,h);const at=(j,y)=>[l+(r-l)*j/m,y,t+.014*Math.cos(j*2.2)];for(let j=0;j<m;j++)b.quad(at(j,Y(low)),at(j+1,Y(low)),at(j+1,Y(h)),at(j,Y(h)),c,K.cloth)}
  const print=(k,l,r,h,low)=>{top(l,r,h);p.both(X.window[k],[l,t],[r,t],Y(low),Y(h),.004)}
  const disc=(s,y,r,c,rim)=>{b.ball(s,Y(y),t,r,r,.05,c,K.cloth,0,mobile?12:20,6);if(rim)for(let i=0;i<(mobile?14:26);i++){const a=i/(mobile?14:26)*Math.PI*2;b.ball(s+Math.cos(a)*r,Y(y)+Math.sin(a)*r,t,.018,.018,.02,rim,0,0,5,3)}}
  print(0,57.24,57.8,2.33,.84)
  disc(58.14,1.42,.17,0x343f63);b.line([[58.02,Y(1.55),t],[58.06,Y(1.82),t],[58.22,Y(1.82),t],[58.26,Y(1.55),t]],.012,0x2a2f45,K.cloth,0,5);cord(58.14,1.82)
  b.ball(59.04,Y(1.42),t,.16,.19,.07,0x6e4526,K.cloth,0,12,6);b.line([[58.95,Y(1.58),t],[58.99,Y(1.82),t],[59.09,Y(1.82),t],[59.13,Y(1.58),t]],.012,0x4d2f1b,K.cloth,0,5);cord(59.04,1.82)
  disc(60.02,1.36,.35,0x4a2a2b,0xb9a79c);b.line(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [59.93+Math.cos(a)*.2,Y(1.95)+Math.sin(a)*.2,t]}),.022,0x2c1f1d,K.wood,0,6);cord(59.93,2.15)
  disc(60.88,1.33,.16,0xaeb0ad,0xd8d8d2);cord(60.88,1.49)
  plain(62.74,63.05,2.03,1.3,0x1d1d22);for(const s of [62.81,62.9,62.99])b.box(s,t-.02,Y(1.32),Y(2.01),.012,.004,0xd5d6d8)
  plain(63.44,64.07,2.02,1.2,0x24222a);plain(64.34,64.98,2.08,1.0,0x20445d);plain(65.15,65.95,2.09,1.05,0x7c5b51);print(1,66.2,66.8,2.11,1.08);plain(67.13,67.72,2.01,1.06,0x5b4848);print(2,68.03,68.5,2.19,.98)
  plain(68.87,69.66,2,1.03,0x7f5e55);plain(69.92,70.5,2.06,1.12,0x23303a);for(const s of [70.06,70.36])b.box(s,t-.022,Y(1.14),Y(2.04),.05,.004,0x4b6473)
  print(3,72.67,73.25,2.1,.88);print(4,73.61,74.13,2.05,1.06);plain(74.48,74.95,2.05,1.1,0x2b3b4a);plain(75.51,75.85,1.92,1.03,0x8b6a61);plain(76.24,76.89,2.12,1.12,0x6b4b41);b.box(76.55,t-.02,Y(1.3),Y(1.92),.4,.004,0x3b3133);plain(78.15,78.57,2.11,1.03,0x1e2a3c)
  b.ball(78.98,Y(1.33),t,.16,.13,.06,0x3a3230,K.cloth,0,12,6);b.line([[78.88,Y(1.43),t],[78.92,Y(1.62),t],[79.04,Y(1.62),t],[79.08,Y(1.43),t]],.01,0x2a2220,K.cloth,0,4);cord(78.98,1.62)
  // 窓に沿う銀色の手すり。西寄りは単管に木の天板を載せた細い台で、品物と布が並ぶ。
  for(const [a,c] of [[53.75,57.25],[61.5,79.75]]){b.rod([a,Y(.86),.12],[c,Y(.86),.12],.021,LIGHT,K.metal,0,8);for(let s=a+.08;s<c;s+=1.82)b.rod([s,F2,.12],[s,Y(.86),.12],.017,LIGHT,K.metal,0,6)}
  for(const y of [.28,.72])b.rod([57.3,Y(y),.12],[61.45,Y(y),.12],.021,LIGHT,K.metal,0,8);for(let i=0;i<5;i++)b.rod([57.35+i*1.012,F2,.12],[57.35+i*1.012,Y(.78),.12],.021,LIGHT,K.metal,0,8);b.box(59.38,.14,Y(.78),Y(.82),4.2,.2,0xb98a55,K.wood)
  for(let i=0;i<5;i++)p.hang(sub(X.cloth[2],0,1,.35,1),[61.4-i*.8,.24],[60.62-i*.8,.24],Y(.3),Y(.78),.004)
  p.both(sub(X.window[0],0,1,.1,.6),[58.0,.075],[58.45,.075],Y(.02),Y(.69),.003);b.quad([57.71,Y(.02),.08],[58.72,Y(.02),.08],[58.72,Y(.69),.08],[57.71,Y(.69),.08],0x25405a,K.cloth);p.both(X.cloth[1],[67.96,.085],[68.66,.085],Y(.02),Y(.71),.003)
  for(const [i,s] of [58.35,58.7,59.05,59.4,59.75,60.35,60.7,61.1].entries()){const c=[0xb98a4e,0x9a6a3c,0x2c2621,0xd9cfb8,0x8a5a34,0xa8743f,0x6b3f24,0xc79a5c][i],r=[.09,.085,.08,.075,.07,.085,.07,.08][i];i%3===2?b.cyl(s,.15,Y(.82),Y(.93),r*.75,r,c,K.wood,0,12,1):i%3?b.ball(s,Y(.82)+r,.15,r,r*1.05,r*.9,c,K.wood,0,10,6):b.cyl(s,.15,Y(.82),Y(1.02),r*.8,r*.62,c,K.rattan,(s*7)%1,12,3)}
  // 窓際の灰白の柱と、沿って立ち上がる保温巻きの管。奥行きは歩ける範囲へ出ない厚みに留めた。
  for(const s of [62.2,71.3]){b.box(s,.13,F2,9.45,.3,.19,0xc3c6c6);b.rod([s+.26,F2,.1],[s+.26,9.4,.1],.05,0xcfc6ae,K.matte,0,10);for(let y=.2;y<3.8;y+=mobile?.4:.2)b.rod([s+.26,Y(y),.1],[s+.26,Y(y+.02),.1],.053,0xaaa28c,0,0,10)}
  b.box(79.97,.33,F2,9.45,.3,.32,0xc3c6c6)
}

// みやげ店「PANAF' African Souvenir Shop」。木目の壁と黒い枠の棚。並びは2025年6月の来場者写真。
function souvenir(b,p,A,X,fx,mobile){
  const {l,r,t0,t1}=shop2,OAKW=0xcfae7f,top=2.62,mid=(t0+t1)/2
  b.quad([l,F2+.004,t0-.1],[r,F2+.004,t0-.1],[r,F2+.004,t1],[l,F2+.004,t1],0xc9ab80,K.plank);b.quad([l,F2,t1],[r,F2,t1],[r,Y(top),t1],[l,Y(top),t1],OAKW,K.wood,1);b.box(r+.03,mid,F2,Y(top),.06,t1-t0,OAKW,K.wood,1)
  p.hang(A.souvenir,[67.35,t1],[68.75,t1],Y(1.62),Y(2.16),.03)
  b.box(67.75,8.95,F2,Y(.95),.55,.7,0x4b3529,K.wood,1);b.box(67.75,8.95,Y(.95),Y(.98),.6,.75,0x3a2a22,K.wood);b.box(67.7,8.95,Y(.98),Y(1.2),.3,.05,BLACK,K.gloss);b.cyl(67.62,8.72,Y(.98),Y(1.32),.012,.012,0x7a5a34,K.wood,0,6,0);b.ball(67.62,Y(1.36),8.72,.08,.05,.08,0xb99158,K.wood,0,8,4);b.box(67.86,8.7,Y(.98),Y(1.1),.12,.01,0x3fae5a)
  // 棚の枠。黒い柱、五段の板、上に黒い金網の置き場。
  const L=l+.25,R=r-.24,rows=[.3,.75,1.2,1.62,2.02]
  for(const [s,side] of [[L,1],[R,-1]]){
    for(const t of [t0+.08,mid,t1-.06])for(const x of [-.2,.2])b.box(s+x,t,F2,Y(2.5),.03,.03,BLACK)
    b.quad([s-side*.21,F2,t0+.08],[s-side*.21,F2,t1-.06],[s-side*.21,Y(2.5),t1-.06],[s-side*.21,Y(2.5),t0+.08],OAKW,K.wood,1);for(const y of rows)b.box(s,mid,Y(y-.03),Y(y),.42,t1-t0-.14,OAK,K.wood,1)
    for(const x of [-.2,.2])b.rod([s+x,Y(2.66),t0+.08],[s+x,Y(2.66),t1-.06],.01,BLACK,0,0,4);b.quad([s-.2,Y(2.5),t0+.08],[s+.2,Y(2.5),t0+.08],[s+.2,Y(2.5),t1-.06],[s-.2,Y(2.5),t1-.06],0x202123,K.grid,.06)
  }
  // 西の棚。クラフト紙の袋が二段、木の鉢と札、白と青の箱、白い紙パック。
  const n=mobile?9:15,z=i=>t0+.22+i*(t1-t0-.42)/(n-1),w=(t1-t0-.42)/n*.86
  for(const y of [1.62,2.02])for(let i=0;i<n;i++){if((i*7+Math.round(y*10))%9===0)continue;b.box(L+.05,z(i),Y(y),Y(y+.165),.09,w,0xc49a68);b.box(L+.05,z(i),Y(y+.165),Y(y+.18),.03,w,0xb08656);b.box(L+.097,z(i),Y(y+.035),Y(y+.105),.003,w*.6,i%4?0xdfe9ef:0x7a3b2a);b.box(L+.099,z(i),Y(y+.04),Y(y+.06),.003,w*.55,0x3d8cc4)}
  for(const [i,t] of [7.35,8.15,8.9].entries()){b.cyl(L+.03,t,Y(1.2),Y(1.29),.09,.17,[0x8a5a34,0xb5783f,0x74482a][i],K.wood,0,14,1);goods(b,[L+.02,t+.22],[L+.02,t+.5],Y(1.2),.2,.09,[0xe9e2d2,0x3d8cc4,0xd9b98a],i,.05)}
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){const lift=j*.085;if(j===2&&i%3===0)continue;b.box(L+.02,z(i),Y(.75+lift),Y(.75+lift+.08),.26,w,0xeceeee);b.box(L+.152,z(i),Y(.755+lift),Y(.755+lift+.07),.003,w*.44,i%2?0x3f8fd0:0xb9cfe0)}
  for(let i=0;i<n;i++){b.box(L+.03,z(i),Y(.3),Y(.55),.1,w*.8,0xf1f2f0);b.box(L+.081,z(i),Y(.34),Y(.43),.003,w*.5,0x3a7fb8);b.box(L-.1,z(i),Y(.3),Y(.55),.1,w*.8,0xe6e8e6)}
  // 東の棚。帽子とかご、藍と黒の布、装身具の黒い台、畳んだ布。
  for(let i=0;i<6;i++){const t=t0+.3+i*.4,c=[0x23263a,0xb5823f,0x6a2f2a,0x2a4a58,0xc7a05a,0x1d1e24][i];if(i%2){b.cyl(R-.02,t,Y(2.02),Y(2.22),.1,.15,c,K.rattan,(i*.17)%1,14,3)}else{b.ball(R-.02,Y(2.08),t,.15,.05,.15,c,K.cloth,0,12,4);b.ball(R-.02,Y(2.13),t,.09,.09,.09,c,K.cloth,0,10,5)}}
  goods(b,[R,t0+.14],[R,t1-.12],Y(1.62),.32,.17,[0x22305c,0x1a1b22,0x33508a,0x14151a,0x4a3a6a],3,.15);for(let i=0;i<5;i++){const t=t0+.32+i*.47;b.box(R-.04,t,Y(1.2),Y(1.235),.3,.4,0x17181b);for(let k=0;k<9;k++)b.ball(R-.14+.1*(k%3),Y(1.245),t-.13+Math.floor(k/3)*.13,.02,.012,.02,[0xd9d2bd,0xb98a45,0x7fa0a8,0x8c3a2c][(i+k)%4],K.gloss,0,6,3)}
  goods(b,[R,t0+.14],[R,t1-.12],Y(.75),.32,.15,[0x2a2a30,0x7a5532,0x1f3f5c,0xb03a30,0x3c6a4a],6,.14);goods(b,[R,t0+.14],[R,t1-.12],Y(.3),.34,.26,[0xc58a22,0xa5302c,0x2f6a48,0x5a3a7a,0xd0641f],2,.2)
  // 棚の上の鞄とかご。
  for(let i=0;i<4;i++){const t=t0+.35+i*.58,c=[0x8f2226,0x1c1c20,0x6d1f2c,0x2c1f1d][i];b.box(L,t,Y(2.5),Y(2.8),.3,.46,c,K.cloth);for(let k=0;k<4;k++)b.box(L+.152,t-.17+k*.11,Y(2.53),Y(2.77),.003,.03,i%2?0x8f2226:0x1a1a1e);b.line([[L,Y(2.8),t-.14],[L,Y(2.95),t-.08],[L,Y(2.95),t+.08],[L,Y(2.8),t+.14]],.014,0x2a1a18,K.cloth,0,5)}
  for(let i=0;i<4;i++){const t=t0+.35+i*.58;for(let k=0;k<4;k++)b.cyl(R,t,Y(2.5+k*.09),Y(2.59+k*.09),.15+.02*k,.17+.02*k,[0xd9b98a,0x8f2f28,0x24344f,0xc9912f][(i+k)%4],K.cloth,0,12,k===3?1:0)}
  // 奥の壁。耳飾りを並べた黒い板二段、金網に掛けた鞄と赤い首飾り。
  p.hang(X.jewel,[68.86,t1],[69.2,t1],Y(1.18),Y(1.76),.05);b.box(69.03,t1-.02,Y(1.16),Y(1.78),.37,.04,0xeeeeec)
  b.quad([69.2,Y(.4),t1-.04],[69.82,Y(.4),t1-.04],[69.82,Y(2.5),t1-.04],[69.2,Y(2.5),t1-.04],0x2c2e31,K.grid,.09)
  for(const [s,y,w,h,c] of [[68.9,2.44,.24,.22,0x1e1d20],[68.93,2.16,.34,.24,0x8a6a45],[69.16,2.5,.22,.28,0xc07a58],[69.17,2.14,.25,.27,0x9a5a3a],[69.5,2.46,.22,.3,0x3a1f1f],[69.52,2.06,.22,.34,0xb8923c],[69.44,1.62,.12,.26,0x1c1d20],[69.62,1.66,.14,.24,0x7a3f26],[69.5,1.3,.32,.26,0x7d5b38],[69.55,.98,.3,.3,0x1a1c22],[68.98,1.0,.24,.3,0x27445a],[69.22,.92,.24,.3,0x8a4c28],[69.34,.66,.2,.28,0x6b2f2a]]){b.box(s,t1-.1,Y(y-h),Y(y),w,.08,c,K.cloth);b.box(s,t1-.143,Y(y-h*.42),Y(y-h*.36),w*.9,.004,0x00000,0);b.line([[s-w*.34,Y(y),t1-.1],[s-.03,Y(y+.12),t1-.07],[s+.03,Y(y+.12),t1-.07],[s+w*.34,Y(y),t1-.1]],.007,c,0,0,4)}
  for(let i=0;i<14;i++){const a=(i/13-.5)*2.3;b.ball(69.72+Math.sin(a)*.1,Y(2.2-Math.cos(a)*.24),t1-.07,.02,.024,.02,0xb3262b,K.gloss,0,6,3)}
  b.quad([l+.03,Y(.4),t1-.03],[l+.6,Y(.4),t1-.03],[l+.6,Y(2.3),t1-.03],[l+.03,Y(2.3),t1-.03],0xa3286a,K.cloth)
  // 店の前の衣装掛け。柄の違う服が隙間なく並び、藍白の服が一着だけ表を向く。
  {const a=68.25,c=69.65,t=6.45,F=[X.cloth[1],A.wax1,X.cloth[2],X.cloth[3],A.wax0,X.cloth[0],A.wax3,A.wax2];b.rod([a-.04,Y(1.66),t],[c+.04,Y(1.66),t],.016,0xd9dcdd,K.metal,0,8);for(const s of [a,c]){b.rod([s,Y(.05),t],[s,Y(1.66),t],.016,0xe9eaea,K.metal,0,8);b.rod([s,Y(.05),t-.24],[s,Y(.05),t+.24],.014,0xe9eaea,K.metal,0,6)}
    const n=mobile?14:19,q=(c-a-.1)/n;for(let i=0;i<n;i++){const s=a+.05+q*(i+.5),low=.52+.34*(((i*37)%11)/11),f=F[(i*3+1)%8],u=((i*29)%10)/14;b.box(s,t,Y(low+.02),Y(1.5),q*.5,.4,paper[(i*5)%8],K.cloth);for(const v of [-1,1])p.hang(sub(f,u,u+.26,(low-.5)*.5,1),[s+v*q*.56,t+v*.215],[s-v*q*.56,t+v*.215],Y(low),Y(1.5),.004);b.rod([s,Y(1.66),t],[s,Y(1.5),t],.004,i%3?BLACK:0xf0f0ee,0,0,3)}
    for(const [s,v,f] of [[a+.03,-1,X.cloth[1]],[c-.03,1,X.cloth[3]]])p.hang(f,[s,t-v*.2],[s,t+v*.2],Y(.56),Y(1.5),.006)
    p.lay(X.cloth[0],[[68.38,Y(.5),t-.25],[68.86,Y(.5),t-.25],[68.71,Y(1.5),t-.25],[68.55,Y(1.5),t-.25]],[0,0,-1]);fx.under(68.95,F2,t,1.7,.6,.35)}
  // 天井の麻縄と黒い筒形の照明、白い線状の灯り。
  for(let i=0;i<6;i++){const a=t0+.2+i*.42,k=i%2?1:-1;b.line([0,.25,.5,.75,1].map(u=>[l+u*(r-l),Y(3.05-.16*Math.sin(Math.PI*u)-.04*(i%3)),a+k*.32*(u-.5)]),.013,0xc6a676,0,0,5)}
  for(const [i,s] of [66.95,67.6,68.35,69.1].entries()){b.rod([s,Y(3.18),8.0],[s+.05,Y(2.96),8.16+.05*(i%2)],.034,BLACK,K.metal,0,8);b.rod([s,Y(3.18),8.0],[s,9.3,8.0],.008,BLACK,0,0,4)}b.box(68.4,7.6,Y(3.12),Y(3.15),1.3,.045,0xffffff,K.glow,1.15)
}
// 北東の区画を囲む濃い茶の木格子。二枚の館内写真に写る。中の別の展示は判読できず、暗い面で受けて内容を作らない。
function lattice(b,mobile){
  const t=7.63,l=70.9,r=76.08,H=2.75,DARK=0x3d241b,POST=0x5e3d2d,SLAT=0x6d4330
  for(const s of [l+.1,(l+r)/2,r-.1])b.box(s,t,F2,Y(H+.03),.2,.12,POST,K.wood,1)
  for(const [y,h] of [[H-.1,H],[2.17,2.29],[0,.1]])b.box((l+r)/2,t,Y(y),Y(h),r-l,.07,DARK,K.wood)
  b.quad([l,F2,t+.05],[r,F2,t+.05],[r,Y(H-.05),t+.05],[l,Y(H-.05),t+.05],0x15100e);for(const y of [.72,1.52])b.box((l+r)/2,t,Y(y),Y(y+.03),r-l,.03,SLAT,K.wood)
  const n=mobile?26:42;for(let i=0;i<n;i++){const s=l+.24+(r-l-.48)*i/(n-1);b.box(s,t-.02,Y(.1),Y(2.17),.034,.03,SLAT,K.wood,1,0,15);b.box(s,t-.02,Y(2.29),Y(H-.1),.034,.03,SLAT,K.wood,1,0,15)}
}
// 床に置いた鉢の広葉。
function pot(b,s,t,h,seed){
  b.cyl(s,t,F2,Y(.26),.11,.14,0x4a3a30,0,0,12,1)
  for(let i=0;i<24;i++){const a=i*2.4+seed,c=Math.cos(a),e=Math.sin(a),y=.32+h*((i*7%24)/24),q=.04+.1*((i*5%7)/7),L=.21;b.rod([s,Y(.24),t],[s+c*q,Y(y),t+e*q],.005,0x4a6a34,0,0,3)
    b.quad([s+c*q,Y(y),t+e*q],[s+c*(q+L*.5)-e*.075,Y(y+.05),t+e*(q+L*.5)*.55+c*.05],[s+c*(q+L),Y(y-.02),t+e*(q+L)*.55],[s+c*(q+L*.5)+e*.075,Y(y+.05),t+e*(q+L*.5)*.55-c*.05],[0x2f6a35,0x3f7f3c,0x27562c][i%3],K.leaf)}
}

// 床から約3mに水平に吊った黄色い切り文字「PANAF」とアフリカ大陸。文字の上が窓側、読む向きは西から東。
// 東西の位置は、2階の窓割りで合わせた2025年9月29日の正面写真による。
const glyph={
  P:[1.02,[[0,0],[.36,0],[.36,.34],[.6,.34],[.8,.37],[.95,.46],[1.02,.6],[1.02,.74],[.95,.88],[.8,.97],[.6,1],[0,1]],[[.36,.515],[.36,.81],[.55,.81],[.64,.77],[.67,.7],[.67,.62],[.64,.555],[.55,.515]]],
  A:[1.2,[[0,0],[.35,0],[.43,.22],[.77,.22],[.85,0],[1.2,0],[.84,1],[.36,1]],[[.49,.375],[.71,.375],[.61,.78],[.59,.78]]],
  N:[1.26,[[0,0],[.33,0],[.33,.56],[.86,0],[1.26,0],[1.26,1],[.93,1],[.93,.44],[.4,1],[0,1]]],
  F:[1.08,[[0,0],[.36,0],[.36,.4],[.92,.4],[.92,.57],[.36,.57],[.36,.81],[1.08,.81],[1.08,1],[0,1]]]
}
function hanging(b,T){
  const y=Y(2.985),d=.018
  const put=(o,h,at)=>{const V=q=>q.map(([u,v])=>new T.Vector2(u,v)),all=[...o,...(h||[])]
    for(const f of T.ShapeUtils.triangulateShape(V(o),h?[V(h)]:[])){const q=f.map(i=>at(all[i],y));b.quad(q[0],q[1],q[2],q[2],0xdbaa1e)}
    for(const r of h?[o,h]:[o])for(let i=0;i<r.length;i++){const a=r[i],c=r[(i+1)%r.length];b.quad(at(a,y),at(c,y),at(c,y+d),at(a,y+d),0xc4941a)}}
  for(const [k,s] of [['P',62.78],['A',63.8],['N',65.12],['A',66.46],['F',67.92]])put(glyph[k][1],glyph[k][2],([u,v],h)=>[s+u,h,4.18-1.82*v])
  put(africa,null,([u,v],h)=>[69.2+u*.98,h,3.39-v*1.09]);put([[.02,0],[.09,.03],[.13,.19],[.1,.21],[.05,.15],[.03,.08]],null,([u,v],h)=>[70.02+u,h,3.28-v])
  for(const s of [62.95,64.4,65.3,67.06,68.1,69.7])for(const t of [2.4,3.3])b.rod([s,y+d,t],[s,Y(3.05),t],.006,BLACK,0,0,4)
}

// 天井。屋根裏まで見せる鉄骨の束・配管・ダクト・配線棚と、花形の白い灯り。
function overhead(T,b,pitch,mobile){
  const top=9.47,N=9.6,STEEL=0xc4c7c7;b.poly([[46.4,0],[80.25,0],[80.25,N],[46.4,N]],top,0xa9acae,K.roof,0,-1)
  b.quad([46.45,mural.h,N],[54.4,mural.h,N],[54.4,top,N],[46.45,top,N],0x3a3b3e);b.quad([46.45,F2,5.86],[46.45,F2,N],[46.45,top,N],[46.45,top,5.86],YELLOW,K.panel,.91)
  for(let s=47.2;s<80;s+=1.82*pitch){
    for(const y of [9.02,9.4])b.box(s,N/2,y-.025,y+.025,.05,N-.1,STEEL,K.metal);const n=mobile?12:21;for(let i=0;i<n;i++){const a=.1+(N-.2)*i/n,c=.1+(N-.2)*(i+1)/n;b.rod([s,i%2?9.4:9.02,a],[s,i%2?9.02:9.4,c],.011,STEEL,K.metal,0,4)}
  }
  for(const t of [.95,2.85,4.75,6.65,8.55])b.rod([46.5,8.93,t],[80.1,8.93,t],.024,STEEL,K.metal,0,6)
  for(const [t,y,r,c] of [[2.05,8.98,.15,0xcac5b6],[5.05,9.0,.19,0xcac5b6],[7.6,9.02,.17,0xb8bdc0]]){b.rod([46.6,y,t],[80,y,t],r,c,K.metal,0,12);for(let s=48;s<80;s+=2.7)b.rod([s-.03,y,t],[s+.03,y,t],r+.012,0xa9a698,K.metal,0,12)}
  for(const t of [3.45,3.85]){b.box(63.3,t,8.86,8.93,33.4,.018,STEEL,K.metal)}for(let s=46.8;s<80;s+=mobile?.7:.35)b.box(s,3.65,8.87,8.885,.025,.4,STEEL,K.metal);b.box(63.3,3.6,8.888,8.92,33,.16,0x2a2c2e)
  for(const [t,y] of [[1.45,8.84],[6.1,8.9]])b.rod([46.6,y,t],[80,y,t],.017,0x8f4a3a,K.metal,0,6)
  // 灯りの帯。細いアルミの溝形に入った暖かい線が、窓と平行に五本通る。
  for(const t of [1.5,2.4,3.3,4.2,5.1]){b.box(63.3,t,Y(3.05),Y(3.09),33,.045,0xb9bcbd,K.metal);b.box(63.3,t,Y(3.042),Y(3.05),32.9,.02,0xffe6bd,K.glow,1.15,0,32|1|4)}
  // 花びら形の灯り。三列とも約1.5m間隔。位置は2025年の館内写真3枚と正面写真の一致から求めた。
  // 中央の列は、切り文字の下には無い。
  for(const [j,[t,o]] of [[1.55,55.05],[3.25,54.75],[4.97,54.75]].entries())for(let i=-5;i<16;i++){const s=o+i*1.5;if(j===2&&s<49||j===1&&s>61.5&&s<70.4)continue;flower(b,s,t,Y(2.80),i*.7+j,mobile?6:8)}
  hanging(b,T)
  // 舞台を照らす丸い器具。
  b.rod([76.7,8.62,1.6],[76.7,8.62,6.5],.024,BLACK,K.metal,0,8);for(const t of [2.4,3.43,4.75,5.67]){b.box(76.7,t,8.5,8.62,.05,.24,BLACK);b.rod([76.62,8.5,t],[76.84,8.38,t],.1,0x202225,K.metal,0,12);b.rod([76.84,8.38,t],[76.85,8.375,t],.085,0x4a4d52,K.gloss,0,12)}
  for(const [s,t] of [[58.8,4.65],[58.8,1.9],[74,4.62],[74,1.93]]){b.cyl(s,t,8.42,8.56,.08,.07,0x33271f,K.metal,0,10,3);for(let i=0;i<5;i++){const a=i*1.2566+s;b.box(s+Math.cos(a)*.36,t+Math.sin(a)*.36,8.475,8.485,.56,.12,0x4b3426,K.wood,0,a)}b.rod([s,8.56,t],[s,9.3,t],.014,BLACK,0,0,4)}
}
