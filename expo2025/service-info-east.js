// 東ゲート広場案内所（0-2）。公式VR East-020・029・031・071 の4地点を、円筒の輪郭と方立から解いて寸法にした。
// 窓は入口A〜Cの間を9枚・12枚・18枚で等分し、各窓の中央（高さ1.13m）に9種のこみゃくの目印が同じ順で並ぶ。
// 室内は窓越しに見える木の間仕切り・柱・白い布・台・消火器だけ。中央の無地の仕切りは反対側の窓が透けないための推定。
import {serviceKit,frame,line} from './service-kit.js'
import {rows} from './service-marks.js'
const RAD=Math.PI/180,TAU=2*Math.PI,{cos,sin}=Math
const O=[499.9103,-85.6456],G=9.07,dark=0x242428,sash=0x1b1c1f
const doors=[213,123.25,8.5],half=12.225
// 白・青・赤。輪郭は中心からのmm、続く10値は白目と黒目の中心・半径・傾き。
const seals=[[0,[-95,-164,-66,-174,-29,-177,11,-172,45,-164,102,-136,129,-114,152,-85,167,-49,171,-26,171,49,167,71,154,107,134,135,111,157,85,169,49,176,0,177,-48,170,-67,164,-100,147,-127,124,-148,99,-161,72,-169,37,-171,-5,-166,-47,-155,-85,-139,-120,-118,-146],[-85,-108,55,55,0,-67,-101,20,28,0.45]],
 [1,[-248,-51,-254,-26,-253,-1,-242,20,-224,38,-193,54,-128,68,-90,82,-55,103,7,151,50,172,77,178,110,179,137,176,162,168,195,153,216,138,232,121,241,99,253,49,254,4,249,-31,235,-63,212,-95,185,-118,135,-147,92,-166,47,-174,-20,-178,-73,-172,-115,-163,-160,-143,-193,-120,-227,-85],[109,56,75,75,0,94,94,42,42,0]],
 [2,[180,-93,190,-68,196,-37,194,34,178,94,164,114,145,129,116,141,76,150,-30,163,-81,165,-122,162,-150,156,-169,146,-182,132,-196,96,-196,77,-190,30,-180,3,-144,-58,-118,-87,-88,-113,-56,-135,-23,-151,9,-161,39,-165,66,-164,94,-158,143,-132,163,-114],[144,6,48,82,0,167,9,25,42,0]],
 [0,[19,-141,55,-123,70,-111,102,-80,126,-44,140,-4,143,17,140,57,134,74,110,103,94,115,44,135,-20,146,-52,147,-81,143,-104,135,-122,122,-132,104,-140,79,-143,52,-140,-3,-134,-28,-118,-70,-94,-106,-81,-120,-50,-141,-17,-147],[10,-82,48,50,0,25,-102,22,22,0]],
 [1,[207,-77,200,-85,189,-91,140,-97,136,-107,144,-127,144,-137,131,-147,110,-151,72,-147,0,-127,-90,-141,-140,-139,-167,-129,-196,-113,-208,-101,-212,-83,-196,18,-181,48,-156,82,-127,110,-95,130,-50,145,-8,151,27,147,95,129,132,110,163,85,185,54,204,6,212,-48],[124,-114,45,25,0.35,117,-131,18,12,0.3]],
 [2,[50,-204,32,-206,14,-201,-3,-190,-16,-175,-28,-156,-42,-114,-73,-51,-138,46,-148,64,-150,106,-140,149,-100,189,-78,201,-48,206,-14,205,8,200,25,190,34,176,28,141,30,116,42,81,58,52,74,30,92,17,110,11,140,9,150,1,147,-61,132,-110,84,-180,66,-196],[79,92,38,80,0.32,96,84,18,40,0.3]],
 [0,[-158,-44,-147,-62,-118,-91,-73,-115,-41,-123,-2,-123,56,-113,88,-98,115,-76,152,-30,166,4,170,22,169,58,164,75,144,105,128,115,108,123,82,123,1,115,-92,91,-126,77,-151,59,-164,40,-170,18,-170,-4],[7,-46,50,50,0,22,-70,22,22,0]],
 [1,[39,-224,30,-222,26,-216,15,-174,-4,-151,-20,-143,-40,-137,-97,-141,-111,-139,-120,-133,-126,-123,-131,-91,-124,-14,-109,38,-97,102,-77,157,-65,178,-50,192,-8,217,15,224,35,221,56,212,70,200,83,182,93,157,124,42,130,0,131,-95,109,-166,98,-186,82,-204,60,-218],[-48,-194,58,58,0,-58,-214,28,28,0]],
 [2,[-187,-109,-198,-87,-199,-70,-193,-62,-155,-30,-131,9,-122,34,-118,58,-130,111,-124,123,-109,135,-77,151,-47,161,70,175,108,171,150,161,177,147,193,131,199,113,194,91,141,6,109,-64,64,-126,24,-165,8,-173,-15,-176,-75,-176,-107,-169,-146,-151],[-173,21,42,78,-0.35,-185,19,20,40,-0.3]]]
function seal(c,[k,p,e],s){
  const at=i=>[(p[i]+260)*s,(p[i+1]+240)*s],n=p.length,fill=['#d5d8e2','#0b69d4','#d51f30'][k]
  c.fillStyle=fill;c.beginPath();const m=(i,j)=>{const a=at(i%n),b=at(j%n);return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
  c.moveTo(...m(n-2,0));for(let i=0;i<n;i+=2)c.quadraticCurveTo(...at(i),...m(i,i+2));c.closePath();c.fill()
  const disc=(o,t,g=0)=>{c.fillStyle=t;c.beginPath();c.ellipse((e[o]+260)*s,(e[o+1]+240)*s,(e[o+2]+g)*s,(e[o+3]+g)*s,e[o+4],0,TAU);c.fill()}
  // 頭の内側にある目は、体色の縁を戻してから白目を置く。
  if(k===1&&e[1]<-60&&e[2]>50)disc(0,fill,18)
  disc(0,k?'#f1f3f6':'#e6e9f0');disc(5,k===1?'#0d5fae':'#2a5a78')
}
function prints(b){
  const S=.42,C={seal:seals.map(q=>b.cell(520*S,480*S,c=>seal(c,q,S)))}
  const note=(c,w,y,h)=>{c.fillStyle='#e9ebee';c.fillRect(0,y,w,h)}
  // 「CLOSE」以外の細字は判読できない。
  C.closeA=b.cell(260,350,(c,w)=>{note(c,w,0,212);rows(c,48,20,150,1,9,{t:5});rows(c,36,52,190,3,17,{t:3});rows(c,36,112,190,5,17,{t:3});c.fillStyle='#8b8e90';c.fillRect(6,194,w-12,16);note(c,w,218,130);c.fillStyle='#c5d2dc';c.fillRect(6,224,w-12,66);line(c,'CLOSE',w/2,258,58,'#37536b',{weight:800,font:'Arial,sans-serif',width:218});rows(c,50,310,160,1,9,{t:3})})
  C.closeB=b.cell(260,506,(c,w)=>{note(c,w,0,302);rows(c,30,22,200,3,28,{t:6,color:'#3c3f42'});rows(c,48,112,164,3,17,{t:3});c.fillStyle='#d3d7da';c.fillRect(6,182,w-12,84);line(c,'CLOSE',w/2,226,60,'#303236',{weight:800,font:'Arial,sans-serif',width:222});note(c,w,312,194);c.strokeStyle='#8e9396';c.lineWidth=2;for(let i=0;i<6;i++){c.strokeRect(14+(i%3)*78,326+Math.floor(i/3)*84,70,70);c.beginPath();c.moveTo(14+(i%3)*78,384+Math.floor(i/3)*84);c.lineTo(50+(i%3)*78,340+Math.floor(i/3)*84);c.lineTo(84+(i%3)*78,378+Math.floor(i/3)*84);c.stroke()}})
  C.mark=b.cell(300,520,(c,w,h)=>{
    // 扉脇のミャクミャクの切抜き。赤い輪の目5つ、青い顔と体。
    const red='#d3202f',blue='#0a5fd0',white='#f4f6f8';c.fillStyle=blue
    c.beginPath();c.moveTo(94,250);c.lineTo(206,250);c.lineTo(216,430);c.lineTo(238,496);c.quadraticCurveTo(238,508,226,508);c.lineTo(176,508);c.lineTo(166,452);c.quadraticCurveTo(152,428,138,452);c.lineTo(128,508);c.lineTo(76,508);c.quadraticCurveTo(64,508,66,494);c.lineTo(88,430);c.closePath();c.fill()
    for(const s of [-1,1]){c.beginPath();c.moveTo(150+s*62,262);c.quadraticCurveTo(150+s*136,236,150+s*132,300);c.quadraticCurveTo(150+s*126,346,150+s*100,340);c.quadraticCurveTo(150+s*78,330,150+s*66,300);c.closePath();c.fill()}
    c.fillStyle=red;for(const [x,y,r]of [[150,34,34],[98,48,38],[204,50,38],[54,92,40],[246,96,40],[36,148,34],[262,154,36],[52,200,38],[246,206,38],[96,238,38],[150,248,36],[202,242,38]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.beginPath();c.ellipse(150,142,112,106,0,0,TAU);c.fill()
    c.fillStyle=blue;c.beginPath();c.moveTo(70,112);c.quadraticCurveTo(108,86,150,112);c.quadraticCurveTo(192,86,230,112);c.quadraticCurveTo(236,190,150,200);c.quadraticCurveTo(64,190,70,112);c.closePath();c.fill()
    c.fillStyle='#cfe6f4';c.beginPath();c.moveTo(118,132);c.lineTo(182,130);c.quadraticCurveTo(180,180,152,182);c.quadraticCurveTo(122,180,118,132);c.closePath();c.fill()
    for(const [x,y,r,a,d]of [[156,28,19,3,-6],[92,74,21,5,5],[270,164,21,-6,2],[24,190,17,4,-3],[104,262,24,6,4]]){c.fillStyle=white;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='#2461a8';c.beginPath();c.arc(x+a,y+d,r*.5,0,TAU);c.fill()}
  })
  C.name=b.cell(1880,214,(c,w,h)=>{
    c.fillStyle='#f3f4f6';c.beginPath();c.arc(120,107,99,0,TAU);c.fill();line(c,'i',120,114,184,'#26262c',{weight:800,font:'"Times New Roman",Times,serif'})
    line(c,'案内所',504,107,122,'#f3f4f6',{weight:500,spread:13,width:393});line(c,'Information Center',1391,112,112,'#f3f4f6',{weight:500,font:'"Myriad Pro","Hiragino Sans",Arial,sans-serif',width:945})
  },.62)
  C.small=b.cell(60,60,c=>{c.fillStyle='#d9dcdd';c.fillRect(8,4,44,52)});C.warn=b.cell(90,90,c=>{c.fillStyle='#e6e8e8';c.beginPath();c.moveTo(45,8);c.lineTo(82,78);c.lineTo(8,78);c.closePath();c.fill();c.strokeStyle='#54606a';c.lineWidth=5;c.stroke()})
  return C
}
// 既存の筒は不透明な粗い多角形。窓・扉・室内に置き換えるため側面だけを外す。
function open(meshes){
  const g=meshes.find(m=>m.userData.label==='3-0-0')?.geometry;if(!g?.index)return false
  const I=g.index.array,p=g.attributes.position,hit=[]
  for(let j=0;j<I.length;j+=3){
    let ok=true,y0=9,y1=-9;for(let k=0;k<3&&ok;k++){const i=I[j+k],r=Math.hypot(p.getX(i)-O[0],p.getZ(i)-O[1]),y=p.getY(i);ok=r>8.8&&r<9.35&&y<5.32;y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(ok&&y1-y0>.02)hit.push(j)
  }
  if(hit.length<20)return false
  for(const j of hit)I[j+1]=I[j+2]=I[j]
  g.index.needsUpdate=true;return true
}
// 帯の字と丸い印 [字の左端の角度（0度は+X、時計回り）, 絵の範囲の始まり, 終わり]。角度は公式VR 113・122・123・124・164番の帯を、窓の桟（3Dと0.3度以内で一致）に合わせて読んだ。
// 入口3つの上の字、入口の無い北の字（「案内所」と英字の間が狭い）、字の無い丸い印2つ。
export const bandMarks=[[221.2,0,1],[131.45,0,1],[22.9,0,1],[-58.63,0,.385],[-68.0,.482,1],[172.57,0,.128],[67.97,0,.128]]
// 帯の板の継ぎ目。実写で読めない42度、57.4度、329度（北から時計回り）は間を割った推定。
export const bandJoints=[13.3,27.5,42.0,57.4,72.8,87.0,101.6,117.1,135.0,149.2,163.5,178.0,192.1,195.9,210.2,224.6,238.9,253.2,268.2,283.0,297.6,312.0,329.0,345.4,359.3]
// 入口の枠の側面の溝 [内, 外]（中心からの距離）と、箱の [中心からの距離, 高さ]
export const frameJoint=[9.45,9.49],sideBox=[9.24,.39]
export function infoEast(meshes,light,mobile){
  if(meshes.some(m=>m.name.startsWith('東案内所 '))||!open(meshes))return
  const b=serviceKit(meshes,light,'東案内所 窓と室内',frame(O[0],O[1],1,0),{kind:5,mobile}),{P,skin,room,print,pane,on}=b,C=prints(b)
  const Q=(a,r,y)=>P(r*cos(a*RAD),y,r*sin(a*RAD))
  const post=(a,y,h,w,r,d,t)=>{const s=w/2/r/RAD;const q=(i,j,k)=>Q(a+i*s,j,k);skin.quad(q(1,r+d,y),q(-1,r+d,y),q(-1,r+d,h),q(1,r+d,h),t);skin.quad(q(1,r,y),q(1,r+d,y),q(1,r+d,h),q(1,r,h),t);skin.quad(q(-1,r+d,y),q(-1,r,y),q(-1,r,h),q(-1,r+d,h),t)}
  const strip=(a,e,y,h,r,d,t)=>{skin.quad(Q(a,r+d,y),Q(e,r+d,y),Q(e,r+d,h),Q(a,r+d,h),t);skin.quad(Q(a,r+d,h),Q(e,r+d,h),Q(e,r,h),Q(a,r,h),t);skin.quad(Q(a,r,y),Q(e,r,y),Q(e,r+d,y),Q(a,r+d,y),t)}
  // 窓。外から見て左（角度の大きい側）から順に置く。
  const runs=[[225.225,200.775+0,0],[200.775,135.475,9],[135.475,111.025,0],[111.025,20.725,12],[20.725,-3.725,0],[356.275,225.225,18]]
  for(const [a,e,n]of runs){
    const door=!n,m=n||4,w=(a-e)/m,low=door?3.2:.08
    for(let i=0;i<=m;i++)if(door&&i&&i<m||!door)post(a-w*i,door?3.1:.02,4.16,.06,G-.03,.1,sash)
    for(let i=0;i<m;i++){
      const u=a-w*i,v=u-w;pane([Q(u,G,low),Q(v,G,low),Q(v,G,4.06),Q(u,G,4.06)],{mirror:1.12})
      strip(u,v,4.06,4.29,G-.04,.08,sash);strip(u,v,door?3.1:-.01,low,G-.04,.1,sash)
      if(door)continue
      // 9種の並びは次の入口の直前で必ず「豆・雫・尾」になる。
      const k=((i-n)%9+9)%9,mid=(u+v)/2,r=G*cos(w/2*RAD)+.012,s=.26/r/RAD
      on(.78,.52);print(C.seal[k],[Q(mid+s,r,.89),Q(mid-s,r,.89),Q(mid-s,r,1.37),Q(mid+s,r,1.37)])
    }
  }
  // 入口。手前へ広がる黒い枠、換気口、中央の引戸と左右の固定ガラス。
  for(const [d,a]of doors.entries()){
    const n=[cos(a*RAD),sin(a*RAD)],X=(t,y,r)=>P(n[0]*r+n[1]*t,y,n[1]*r-n[0]*t),wall=8.86
    const f=[1.895,3.113,10.06],q=[1.47,2.674,9.516],z=8.98
    for(const s of [-1,1]){
      // 枠の側面は2枚の板。間の溝は公式VR 113・122・124・164番の5面とも中心から9.47mで一致。溝の幅と深さは推定。
      const [g0,g1]=frameJoint,k=f[0]-.045
      for(const [i,o] of [[wall,g0],[g1,f[2]]]){
        skin.quad(X(s*f[0],0,i),X(s*f[0],0,o),X(s*f[0],f[1],o),X(s*f[0],f[1],i),dark)
        skin.quad(X(s*k,f[1],o),X(s*f[0],f[1],o),X(s*f[0],f[1],i),X(s*k,f[1],i),dark)
      }
      skin.quad(X(s*k,0,g0),X(s*k,0,g1),X(s*k,f[1],g1),X(s*k,f[1],g0),0x0e0e10)
      for(const r of [g0,g1])skin.quad(X(s*k,0,r),X(s*f[0],0,r),X(s*f[0],f[1],r),X(s*k,f[1],r),0x151518)
      skin.quad(X(s*f[0],0,f[2]),X(s*q[0],0,q[2]),X(s*q[0],q[1],q[2]),X(s*f[0],f[1],f[2]),0x2a2a2f)
      skin.quad(X(s*q[0],0,q[2]),X(s*q[0],0,z-.05),X(s*q[0],q[1],z-.05),X(s*q[0],q[1],q[2]),0x1d1d21)
    }
    skin.quad(X(-(f[0]-.045),f[1],f[2]),X((f[0]-.045),f[1],f[2]),X((f[0]-.045),f[1],wall),X(-(f[0]-.045),f[1],wall),dark)
    skin.quad(X(-f[0],f[1],f[2]),X(f[0],f[1],f[2]),X(q[0],q[1],q[2]),X(-q[0],q[1],q[2]),0x202025)
    skin.quad(X(-q[0],q[1],q[2]),X(q[0],q[1],q[2]),X(q[0],q[1],z-.05),X(-q[0],q[1],z-.05),0x17171a)
    const box=(l,r,y,h,o,i,t)=>{skin.quad(X(l,y,o),X(r,y,o),X(r,h,o),X(l,h,o),t);skin.quad(X(l,h,o),X(r,h,o),X(r,h,i),X(l,h,i),t);skin.quad(X(l,y,i),X(r,y,i),X(r,y,o),X(l,y,o),t);skin.quad(X(l,y,i),X(l,y,o),X(l,h,o),X(l,h,i),t);skin.quad(X(r,y,o),X(r,y,i),X(r,h,i),X(r,h,o),t)}
    box(-1.47,1.47,2.165,2.674,z+.03,z-.08,0x2b2b30);box(-1.47,1.47,-.01,.085,z+.03,z-.08,sash)
    for(const [l,r]of [[-1.4,-.7],[.45,1.4]])for(let y=2.36;y<2.64;y+=.047)box(l,r,y,y+.017,z+.052,z+.03,0x18181b)
    for(const t of [-1.45,-.675,.425,1.45])box(t-.025,t+.025,0,2.17,z+.035,z-.05,sash)
    box(-.66,.41,2.095,2.17,z+.055,z-.02,0x1f1f23);box(-.18,.05,2.215,2.25,z+.1,z+.03,0x101013)
    box(-.65,-.6,.085,2.1,z+.012,z-.03,sash);box(.35,.4,.085,2.1,z+.012,z-.03,sash)
    for(const [l,r]of [[-1.425,-.7],[-.6,.35],[.45,1.425]])pane([X(l,.085,z),X(r,.085,z),X(r,2.15,z),X(l,2.15,z)],{mirror:1.12})
    const put=(c,l,r,y,h,o=z+.03)=>print(c,[X(l,y,o),X(r,y,o),X(r,h,o),X(l,h,o)])
    // 西の入口の北東の側面だけに付く小さな箱（公式VR 124番）。中身は読めないので外形だけ。
    if(d===1){const [r,y]=sideBox,t=f[0],e=t+.05,w=.048,h=.095,Y=(a,b,c)=>X(a,b,c)
      skin.quad(Y(e,y-h,r-w),Y(e,y-h,r+w),Y(e,y+h,r+w),Y(e,y+h,r-w),0x1a1a1d)
      for(const q of [r-w,r+w])skin.quad(Y(t,y-h,q),Y(e,y-h,q),Y(e,y+h,q),Y(t,y+h,q),0x141416)
      for(const q of [y-h,y+h])skin.quad(Y(t,q,r-w),Y(e,q,r-w),Y(e,q,r+w),Y(t,q,r+w),0x2c2c30)}
    on(.76,.62)
    if(d===1)put(C.closeB,-1.36,-.94,.765,1.57);else if(!d)put(C.closeA,-1.29,-.88,.95,1.513)
    put(C.mark,.67,1.25,.09,1.092);put(C.warn,-.57,-.45,1.14,1.26);for(const y of [.86,1.185])put(C.small,.3,.38,y,y+.09)
  }
  {const r=10.052,wide=26.2;on(.8,1.05);for(const [start,from,to]of bandMarks){const m=Math.max(2,Math.round((to-from)*16)),d=(to-from)/m;for(let i=0;i<m;i++){const u=start-wide*d*i,v=u-wide*d;print(C.name,[Q(u,r,4.4),Q(v,r,4.4),Q(v,r,4.9),Q(u,r,4.9)],{span:[from+d*i,from+d*(i+1),0,1]})}}}
  for(const f of bandJoints){const a=f-90;skin.quad(Q(a+.05,10.05,4.35),Q(a-.05,10.05,4.35),Q(a-.05,10.05,5.1),Q(a+.05,10.05,5.1),0x18181b)}
  // 屋根の縁。元の18角形（半径10.62m）を隠す滑らかな円の見付けと、黒い軒裏。実写の半径は10.46m。
  for(let i=0;i<96;i++){const a=i*3.75,e=a+3.75,y=5.19,r=10.68;skin.quad(Q(a,r,y),Q(e,r,y),Q(e,r,5.5),Q(a,r,5.5),0x303136);skin.quad(Q(a,10.03,y),Q(e,10.03,y),Q(e,r,y),Q(a,r,y),0x1c1d20);skin.quad(Q(a,r,5.5),Q(e,r,5.5),Q(e,10.4,5.5),Q(a,10.4,5.5),0x505358)}
  interior(b,Q);cones(b,Q)
  b.done()
}
function interior(b,Q){
  const {room,on,P}=b,n=48
  for(let i=0;i<n;i++){
    const a=i*360/n,e=a+360/n;on(.36,.6,1);room.quad(Q(a,0,.012),Q(e,0,.012),Q(e,9.03,.012),Q(a,9.03,.012),0xa9a49c)
    on(.4,.74);room.quad(Q(a,5.4,4.08),Q(e,5.4,4.08),Q(e,9.03,4.08),Q(a,9.03,4.08),0xd9d6d0);room.quad(Q(a,5.4,.012),Q(e,5.4,.012),Q(e,5.4,4.08),Q(a,5.4,4.08),0xb9b2a6,[.7,.7,1,1])
  }
  // 入口Bの右から続く木の間仕切り。上端3.08m。端は小口が見える。
  on(.5,.86,3);const step=2;for(let a=118;a>70;a-=step)room.quad(Q(a,7.9,.012),Q(a-step,7.9,.012),Q(a-step,7.9,3.08),Q(a,7.9,3.08),(a/step)%3?0xc99b62:0xc2925a,[.82,.82,1,1])
  room.quad(Q(70,7.9,.012),Q(70,7.6,.012),Q(70,7.6,3.08),Q(70,7.9,3.08),0xd2a873)
  const box=(a,r,w,d,y,h,t)=>{const c=Q(a,r,0);room.turned(c[0]-b.O[0],c[2]-b.O[1],w,d,y,h,a*RAD,t)}
  box(88.1,8.62,.1,.12,.012,3.58,0xd6b07c)
  // 台と脚、立て掛けた白い棒、消火器の台。
  on(.36,.62);box(67.2,7.7,.5,.75,.7,.73,0x3a3b3f);for(const [a,r]of [[69.6,7.5],[64.9,7.5],[69.4,7.95],[65,7.95]])box(a,r,.025,.025,.012,.7,0x24252a)
  on(.5,.8);room.tube([[...at(66.55,8.45,.03)],[...at(64.2,8.6,1.21)]],.012,0xe4e6e6,6)
  on(.42,.7);box(75.9,8.72,.12,.12,.012,.62,0xb9bcbd);on(.5,.75);box(75.9,8.72,.11,.11,.62,.78,0xc4352f)
  // 窓際の白い布。
  on(.46,.84);for(const [a,e,h]of [[62.4,58.6,2.62],[57.4,55,2.64],[51.6,47.6,2.7],[307.6,304.4,2.19],[299.6,295.8,2.18]]){const m=6;for(let i=0;i<m;i++){const u=a+(e-a)*i/m,v=a+(e-a)*(i+1)/m,k=i%2?8.62:8.7,l=i%2?8.7:8.62;room.quad(Q(u,k,.1),Q(v,l,.1),Q(v,l,h),Q(u,k,h),i%2?0xd9d6cc:0xe6e3da)}}
  on(1,1.5,2);for(let i=0;i<18;i++)for(const r of [6.2,7.8]){const c=Q(i*20+(r>6?10:0),r,4.074);room.slab(c[0]-b.O[0]-.07,c[0]-b.O[0]+.07,4.074,c[2]-b.O[1]-.07,c[2]-b.O[1]+.07,0xfff0d4)}
  function at(a,r,y){return [r*cos(a*RAD),y,r*sin(a*RAD)]}
}
// 入口Aの右に寄せた青白のコーン4本。青い台が高く、白帯は2本。
function cones(b,Q){
  const {skin}=b
  for(const a of [199.17,197.44,195.67,193.25]){
    const c=Q(a,10.32,0),u=c[0]-b.O[0],z=c[2]-b.O[1],blue=0x1673c6
    skin.lathe(u,z,[[.19,.01],[.19,.13],[.15,.17],[.135,.21]],blue,14)
    const at=y=>.135-.105*(y-.21)/.64;for(const [y,h,t]of [[.21,.41,blue],[.41,.52,0xeef0f1],[.52,.63,blue],[.63,.74,0xeef0f1],[.74,.8,blue],[.8,.85,0xeef0f1]])skin.lathe(u,z,[[at(y),y],[at(h),h]],t,14)
    skin.lathe(u,z,[[at(.85),.85],[0,.855]],0xeef0f1,14)
  }
}
