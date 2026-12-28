// 西ゲートアクセシビリティセンター（W54、建築物34-0の中央の棟）。ゲート外の広場に面した外壁・庇・入口と、受付のある館内。
// 外形は測量値。庇の下端・開口・灯具は、会期中の来場者写真（2025年6月）を棟の角から解いて求めた（残差1.3画素）。
// 館内は会期中の紹介映像の受付が写る場面から、床の線を基準に配置を求めた。写らない部分の奥行は推定。
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {rows} from './service-marks.js'
import {slate,strip,hours,wheelchair,rollator,post,belt,settee,kiosk,display,downlights,battens,rails,guide,fence} from './visitor-kit.js'
const TAU=2*Math.PI
// 原点は棟の北の角。u は外壁に沿ってゲートの方へ、z は広場の方へ増える。位置と通行の範囲は visitor-walk.js。
import {access} from './visitor-walk.js'
export const {place,W,door,room,bay,chairs,walkers,benches,belts,ends,fences}=access,E=-.35,eave=2.91
const wall=0x5f5f62,band=0x6c6d71,dark=0x232428,name='西ゲートアクセシビリティセンター'
// 人が両手を広げた、配慮が必要な人のための印。
function person(c,x,y,k,hex){
  c.fillStyle=c.strokeStyle=hex;c.lineCap='round';c.beginPath();c.arc(x,y-34*k,8*k,0,TAU);c.fill()
  c.lineWidth=8*k;c.beginPath();c.moveTo(x-30*k,y-16*k);c.lineTo(x,y-12*k);c.lineTo(x+30*k,y-16*k);c.stroke()
  c.lineWidth=11*k;c.beginPath();c.moveTo(x,y-12*k);c.lineTo(x,y+8*k);c.stroke();c.lineWidth=8*k;c.beginPath();c.moveTo(x-16*k,y+38*k);c.lineTo(x,y+4*k);c.lineTo(x+16*k,y+38*k);c.stroke()
}
function wheel(c,x,y,k,hex){
  c.fillStyle=c.strokeStyle=hex;c.lineCap='round';c.lineWidth=7*k;c.beginPath();c.arc(x-6*k,y-32*k,7*k,0,TAU);c.fill()
  c.beginPath();c.moveTo(x-6*k,y-20*k);c.lineTo(x-4*k,y+4*k);c.lineTo(x+16*k,y+4*k);c.lineTo(x+26*k,y+26*k);c.stroke();c.lineWidth=5*k;c.beginPath();c.arc(x-2*k,y+14*k,18*k,-.3,Math.PI*1.25);c.stroke()
}
export function prints(b){
  const C={}
  // 入口右の黒い案内板。印は写真、名称は公式の施設名。小さな文は行だけを示す。
  C.plate=b.cell(640,420,(c,w,h)=>{c.fillStyle='#17191d';c.fillRect(0,0,w,h);person(c,104,130,1.55,'#e7e9ec');line(c,'アクセシビリティ',400,86,50,'#e7e9ec',{weight:600,width:430});line(c,'センター',400,148,50,'#e7e9ec',{weight:600});line(c,'Accessibility Center',400,204,30,'#c9ced4',{weight:500,width:420});c.fillStyle='#53575e';c.fillRect(40,252,w-80,3);rows(c,48,292,500,3,34,{t:9,color:'#8c929b'})})
  // 広場に立つ縦型の案内。
  C.totem=b.cell(420,1260,(c,w,h)=>{
    c.fillStyle='#6b6e73';c.fillRect(0,0,w,h);const ink='#eef0f2',arrow=(x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle=ink;c.fillRect(-9,-34,18,76);c.beginPath();c.moveTo(0,-50);c.lineTo(36,-8);c.lineTo(20,2);c.lineTo(0,-22);c.lineTo(-20,2);c.lineTo(-36,-8);c.closePath();c.fill();c.restore()}
    arrow(296,112,0);arrow(112,104,Math.PI/2)
    for(const [x,k]of [[296,1],[112,0]]){c.fillStyle=ink;c.fillRect(x-48,176,96,96);k?wheel(c,x,222,1,'#4d5055'):[-26,0,26].forEach(d=>{c.fillStyle='#4d5055';c.beginPath();c.arc(x+d,206,10,0,TAU);c.fill();c.fillRect(x+d-11,220,22,38)})}
    ;[...'優先入場口'].forEach((t,i)=>line(c,t,316,316+i*66,60,ink,{weight:700}));[...'学校団体'].forEach((t,i)=>line(c,t,134,316+i*66,60,ink,{weight:700}))
    for(const [t,x]of [['Priority',248],['School Group',62]]){c.save();c.translate(x,290);c.rotate(Math.PI/2);line(c,t,0,0,46,ink,{weight:600,align:'left',width:t.length>9?310:180});c.restore()}
    c.fillStyle='#84878b';c.fillRect(24,664,w-48,300);c.fillStyle=ink;c.fillRect(48,684,72,72);line(c,'P',84,722,60,'#55585d',{weight:800,font:'Arial,sans-serif'});rows(c,140,700,190,2,30,{t:14,color:ink});rows(c,48,780,320,2,26,{t:6,color:'#d8dadc'})
    c.fillStyle='#2b62ad';c.beginPath();c.arc(84,868,34,0,TAU);c.fill();rows(c,140,868,170,1,1,{t:15,color:ink});rows(c,48,922,320,1,1,{t:6,color:'#d8dadc'});c.fillStyle='#d8dadc';for(const y of [692,900])c.fillRect(340,y,40,40)
  },.7)
  // 受付端末の画面。文字は会期中の紹介映像（204〜208秒）で読める内容。
  C.menu=b.cell(900,660,(c,w,h)=>{
    c.fillStyle='#eef4f7';c.fillRect(0,0,w,h);c.strokeStyle='#cf2b3a';c.lineWidth=11;c.beginPath();c.ellipse(74,62,27,33,0,0,TAU);c.stroke();c.fillStyle='#cf2b3a';for(let i=0;i<9;i++){c.beginPath();c.arc(74+30*Math.cos(i*TAU/9),62+37*Math.sin(i*TAU/9),i%3?8:12,0,TAU);c.fill()}
    line(c,'EXPO',74,122,24,'#cf2b3a',{weight:800});line(c,'2025',74,146,22,'#333',{weight:800});line(c,'ご希望のメニューを押してください。',486,76,44,'#22262b',{weight:600,width:620});c.fillStyle='#2b3036';c.fillRect(170,108,630,3)
    const key=(x,y,t)=>{const g=c.createLinearGradient(0,y,0,y+178);g.addColorStop(0,'#1e4bb8');g.addColorStop(1,'#2f7cd6');c.fillStyle=g;rounded(c,x,y,216,178,6);c.fill();const s=t.length>2?36:44;t.forEach((v,i)=>line(c,v,x+108,y+96+(i-(t.length-1)/2)*(s+10),s,'#fff',{weight:700,width:196}))}
    key(96,146,['車いす']);key(332,146,['歩行','補助器具']);key(568,146,['つえ']);key(96,342,['高齢者用','イヤホン']);key(332,342,['車いす用','レイン','ウェア'])
    c.fillStyle='#1d5cc0';rounded(c,12,560,232,70,6);c.fill();line(c,'⮌ はじめに戻る'.slice(2),140,596,30,'#fff',{weight:700,width:180});c.fillStyle='#fff';c.beginPath();c.moveTo(24,596);c.lineTo(44,582);c.lineTo(44,610);c.closePath();c.fill()
    c.fillStyle='#d5303b';rounded(c,256,560,210,70,6);c.fill();line(c,'✕　取 消',361,596,34,'#fff',{weight:700})
    // 公式の案内役。赤い輪と青い体だけの小さな姿。
    c.fillStyle='#2f6fc4';c.beginPath();c.ellipse(806,560,30,40,0,0,TAU);c.fill();c.fillRect(784,586,16,50);c.fillRect(812,586,16,50);c.fillStyle='#d32f3d';for(let i=0;i<10;i++){c.beginPath();c.arc(806+38*Math.cos(i*TAU/10),500+34*Math.sin(i*TAU/10),16,0,TAU);c.fill()}c.fillStyle='#2f6fc4';c.beginPath();c.arc(806,502,26,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(796,496,8,0,TAU);c.arc(820,492,8,0,TAU);c.fill();c.beginPath();c.arc(806,508,12,0,Math.PI);c.fill()
  },.75)
  // 壁の青い案内。上は印、下は判読できない行。
  C.blue=b.cell(300,430,(c,w,h)=>{c.fillStyle='#e9ebec';c.fillRect(0,0,w,h);c.fillStyle='#1f3f86';c.fillRect(18,18,w-36,196);person(c,150,112,1.55,'#f3f5f8');rows(c,32,258,236,4,38,{t:10,color:'#7d848c'})},.6)
  C.screen=b.cell(620,400,(c,w,h)=>{c.fillStyle='#bfe3ee';c.fillRect(0,0,w,h);c.fillStyle='#e9f5f8';c.fillRect(22,22,w-44,h-44);rows(c,54,72,420,1,1,{t:20,color:'#6d9fb4'});rows(c,54,132,500,5,44,{t:11,color:'#93b7c5'})},.5)
  C.no=b.cell(210,300,(c,w,h)=>{c.fillStyle='#e7e9ea';c.fillRect(0,0,w,h);rows(c,28,44,150,5,46,{t:8,color:'#8b9198'})},.5)
  return C
}
// 外壁。測量した外形の面を外し、0.35m 引き込んだ壁、奥行のある庇、角の開口に置き換える。
function shell(meshes,light,mobile){
  const own=[],s0=meshes.length,label=name+' 外壁',b=serviceKit(meshes,light,label,frame(...place),{kind:5,mobile}),s=b.skin
  const [l,r,h]=door
  s.panel(0,l,0,eave,E,wall);s.panel(l,r,h,eave,E,wall);s.panel(r,W,0,eave,E,wall)
  // 開口の両側と上の見込み。
  for(const [u,z0,z1]of [[l,-.5,E],[r,-.5,E]])s.side(u,0,h,z0,z1,0x4c4d51);s.slab(l,r,h,-.5,E,0x3a3b3f)
  s.panel(0,W,eave,4.39,0,band);s.slab(0,W,eave,E,0,0x33343a);s.box(-.02,W+.02,4.375,4.42,-.12,.03,0x4b4b4e);s.box(-.01,W+.01,eave-.03,eave+.01,-.05,.012,0x3a3b40)
  // 測量した外形にあった、両端の折り返しの短い面。
  s.side(0,0,eave,-.8,E,wall);s.side(0,eave,4.39,-.8,0,band);s.quad(b.P(W,0,E),b.P(W,0,-.8),b.P(W,eave,-.8),b.P(W,eave,E),wall);s.quad(b.P(W,eave,0),b.P(W,eave,-.8),b.P(W,4.39,-.8),b.P(W,4.39,0),band)
  s.box(r,W,0,.1,E,E+.022,0x2a2b2e)
  b.done();slate(meshes,label);own.push(...meshes.slice(s0))
  const {O,R,F}=b,uz=(x,z)=>[(x-O[0])*R[0]+(z-O[1])*R[1],(x-O[0])*F[0]+(z-O[1])*F[1]]
  strip(meshes,own,(x,y,z)=>{const [u,v]=uz(x,z);return y<4.6&&v<.06&&(v> -.09&&u> -.05&&u<W+.05||v> -.86&&Math.abs(u)<.05)})
}
export function accessWest(meshes,light,mobile){
  shell(meshes,light,mobile)
  const b=serviceKit(meshes,light,name,frame(...place),{size:1600,mobile}),{skin:s,room:q,glass,print,on}=b,C=prints(b),inside={outside:false},P=b.P
  const [dl,dr,dh]=door,[L,Rr,z0,z1]=room,[b0,b1,by,bz]=bay,H=2.72
  // 入口。濃い灰色の枠。右の二枚は硝子の固定窓と引込んだ扉、左は開いている。
  const sash=0x4a4b4f,D=-.45
  s.box(dl,dl+.06,0,dh,D-.05,D+.05,sash);s.box(dr-.06,dr,0,dh,D-.05,D+.05,sash);s.box(dl,dr,dh-.34,dh-.22,D-.09,D+.09,sash);s.box(dl,dr,dh-.05,dh,D-.05,D+.05,sash)
  s.box(1.72,1.8,0,dh-.34,D-.05,D+.05,sash);s.box(2.44,2.5,.0,dh-.34,D-.05,D+.05,sash);s.box(1.8,dr-.06,0,.09,D-.04,D+.04,sash)
  for(const [l,r]of [[1.8,2.44],[2.5,dr-.06]])glass(l,r,.09,dh-.34,D,{mirror:.7,film:.05,tint:0x596064});for(const [l,r]of [[dl+.06,1.72],[1.8,dr-.06]])glass(l,r,dh-.22,dh-.05,D,{mirror:.7,film:.1,tint:0x596064})
  // 引き込んだ扉の框。
  for(const u of [1.78,2.62])s.box(u,u+.05,.03,dh-.36,D-.12,D-.08,0x55565a);s.box(1.83,2.62,.03,.2,D-.12,D-.08,0x55565a)
  on(.9,1.5,2);q.box(.9,1.16,dh-.3,dh-.27,D+.091,D+.1,0x9fd7a8)
  // 庇下の灯具3基、案内板、右端の縦樋。
  for(const u of [6.1,9.85,15.0]){s.box(u-.07,u+.07,2.62,2.82,E,E+.05,0x17181b);s.box(u-.085,u+.085,2.6,2.74,E+.05,E+.2,0x17181b)}
  on(.35,1.7,2);for(const u of [6.1,9.85,15.0])q.slab(u-.06,u+.06,2.597,E+.07,E+.18,0xffe4b8)
  s.tube([[W-.12,eave,E+.07],[W-.12,.05,E+.07]],.045,0x4c4d52,10)
  on(.95,.75);print(C.plate,[3.52,4.32,1.5,2.025,E+.03]);s.box(3.515,4.325,1.495,2.03,E,E+.026,0x17191d)
  // 両隣の棟との間を閉じる、黒い横格子の塀。
  for(const [l,r]of [[-4.5,0],[W,W+4.55]]){const n=Math.round((r-l)/1.5);for(let i=0;i<=n;i++){const u=l+(r-l)*i/n;s.box(u-.035,u+.035,0,2.05,-.62,-.55,0x2f3237)}for(let y=.08;y<2;y+=.155)s.box(l,r,y,y+.125,-.56,-.535,0x3a3e44,{bottom:false})}
  // 広場の誘導帯と入口への枝、貸出の車いすと歩行車、白い板、仮柵、縦型の案内。
  // 屋外の直線は tactile.js の西門外と共用。端の半枚を含め本線の手前で止める。
  guide(b,[[1.0,1.45845],[1.0,-.2]],{y:.003})
  on(.92,.34);chairs.forEach(([u,z,a],i)=>wheelchair(b,u,z,a,{cloth:i%2?0x232a55:0x6e1f35}));walkers.forEach(([u,z,a])=>rollator(b,u,z,a))
  s.box(3.45,4.35,.12,1.42,1.28,1.31,0xe4e5e6,{back:true});for(const u of [3.55,4.25])s.box(u-.02,u+.02,0,.12,1.05,1.55,0x9b9da0)
  for(const [u,z]of fences)fence(b,[u,z],[u+2.3,z])
  {const u=-12.16,z=5.65,a=.62,x=Math.cos(a)*.27,y=Math.sin(a)*.27;s.turned(u,z,.54,.075,.24,1.86,a,0x63666b);s.turned(u,z,.62,.5,.08,.13,a,0x2c2e32);for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]])s.turned(u+i*.22,z+j*.17,.06,.06,0,.08,a,0x232327);s.turned(u,z,.3,.06,.13,.24,a,0x9b9ea2)
    const n=[-Math.sin(a)*.04,Math.cos(a)*.04];on(.92,.42);print(C.totem,[P(u-x+n[0],.25,z-y+n[1]),P(u+x+n[0],.25,z+y+n[1]),P(u+x+n[0],1.85,z+y+n[1]),P(u-x+n[0],1.85,z-y+n[1])])
    print(C.totem,[P(u+x-n[0],.25,z+y-n[1]),P(u-x-n[0],.25,z-y-n[1]),P(u-x-n[0],1.85,z-y-n[1]),P(u+x-n[0],1.85,z+y-n[1])])}
  // 館内。白い壁と天井、灰色の床。右奥は壁が途切れ、貸出の車いすが並ぶ。
  const white=0xdad9d5;on(1.04,.96);q.slab(L,Rr,.012,z1,z0,0xb7b6b2);q.slab(b0,b1,.012,bz,by,0xb7b6b2);q.slab(L,Rr,H,z1,z0,0xe0dfdb);q.slab(b0,b1,H,bz,by,0xe0dfdb);on(1.1,1)
  q.panel(L,b1,.014,H,z1,white);q.side(Rr,.014,H,by,z0,white);q.quad(P(Rr+.12,.014,by),P(Rr,.014,by),P(Rr,H,by),P(Rr+.12,H,by),white);q.panel(b0+.12,b1,.014,H,by,white);q.side(b1,.014,H,bz,by,white)
  // 入口側の壁の裏。
  q.quad(P(Rr,.014,z0),P(dr,.014,z0),P(dr,H,z0),P(Rr,H,z0),white);q.quad(P(dr,dh,z0),P(L,dh,z0),P(L,H,z0),P(dr,H,z0),white)
  // 左の壁の高窓。2枚組を4か所。
  const wins=[[-3.0,-1.6],[-4.64,-3.24],[-6.36,-4.98],[-8.07,-6.6]];let last=z0
  for(const [a,c]of wins){q.side(L,.014,H,c,last,white);q.side(L,.014,1.95,a,c,white);q.side(L,2.52,H,a,c,white);last=a}q.side(L,.014,H,z1,last,white)
  on(1.28,.05,2);for(const [a,c]of wins)q.side(L-.1,1.95,2.52,a,c,0xcfdfe9);on(1,.85)
  for(const [a,c]of wins){for(const z of [a,(a+c)/2,c])q.box(L-.09,L+.012,1.95,2.52,z-.025,z+.025,0xb5b6b5);for(const y of [1.95,2.49])q.box(L-.09,L+.014,y,y+.03,a,c,0xb5b6b5)}
  on(.95,.9);rails(b,[L,z0-.2],[L,z1+1.9],[1,0]);rails(b,[Rr,z0-.2],[Rr,by+.1],[-1,0]);rails(b,[b0+.4,by],[b1-.1,by],[0,-1]);rails(b,[5.5,z1],[b1-.1,z1],[0,1])
  q.box(L,L+.012,.014,.09,z1,z0,0x8e8f8f);q.box(Rr-.012,Rr,.014,.09,by,z0,0x8e8f8f)
  // 長椅子、受付台と画面、端末、帯の柵、低い間仕切り。
  on(1.12,1);for(const z of benches){settee(b,1.95,z,.03);settee(b,3.48,z,.03)}
  q.box(4.1,5.65,.014,1.0,-9.45,-8.85,0xe6e5e1,{bottom:false});q.box(4.05,5.7,1.0,1.03,-9.5,-8.8,0xefeeea);q.box(2.95,4.1,.014,.74,-9.75,-9.15,0xe3e2de,{bottom:false});on(.9,.95);q.box(4.95,5.3,1.03,1.16,-9.3,-9.05,0x2b2c30);q.box(3.2,3.62,.86,1.14,-9.52,-9.49,0x24262a);on(1.1,1.2,2);print(C.screen,[3.22,3.6,.88,1.12,-9.485],inside)
  on(1.1,1);q.box(.16,1.35,.014,.93,-8.95,-8.88,0xe9e8e4,{back:true,bottom:false});display(b,2.25,-9.95,0,C.screen,{y:1.35,w:.9,h:1.45})
  on(1.1,1.05);kiosk(b,6.3,-9.15,0,C.menu);kiosk(b,8.55,-11.1,0,C.menu)
  belts.forEach(([u,z])=>post(b,u,z));ends.forEach(([u,z])=>post(b,u,z));belt(b,belts[0],belts[1]);belt(b,belts[1],belts[2])
  // 受付の後ろの机と椅子、貸出の車いす。
  on(1.1,1);q.box(2.9,5.5,.7,.73,-11.3,-10.7,0xd9d6cf);for(const u of [2.95,5.42])q.box(u,u+.04,.014,.7,-11.25,-10.75,0x9a9b9c)
  on(1.1,1);const lent=[[9.9,-11.0,0,0x1f1f23,false],[10.65,-11.0,0,0x1f1f23,false],[11.4,-11.0,0,0x1f1f23,false],[12.2,-11.0,0,0x3a2a55,true],[13.0,-11.0,0,0x3a2a55,true]]
  lent.forEach(([u,z,a,cloth,big])=>wheelchair(b,u,z,a,{cloth,big}));rollator(b,13.75,-10.0,-TAU/4);rollator(b,13.75,-10.6,-TAU/4)
  // 案内と天井の灯。
  on(.95,.95);print(C.blue,[P(Rr-.012,1.4,-7.35),P(Rr-.012,1.4,-7.78),P(Rr-.012,2.02,-7.78),P(Rr-.012,2.02,-7.35)],inside);print(C.no,[P(Rr-.012,1.42,-3.0),P(Rr-.012,1.42,-3.21),P(Rr-.012,1.72,-3.21),P(Rr-.012,1.72,-3.0)],inside)
  downlights(b,[[1.6,-2.2],[4.6,-2.2],[7.6,-2.2],[1.6,-4.9],[4.6,-4.9],[7.6,-4.9],[1.6,-7.6],[4.6,-7.6],[7.6,-7.6],[2.6,-10.4],[4.9,-10.4]],H);battens(b,[[7.6,8.9,-9.9,-9.82],[7.6,8.9,-10.9,-10.82],[10.2,11.6,-10.4,-10.32],[12.3,13.7,-10.4,-10.32]],H)
  // 館内の誘導帯。入口から受付まで。
  on(1.1,1);guide(b,[[1.0,-.75],[1.0,-1.55],[4.9,-1.55],[4.9,-8.5]],{y:.02,solid:q})
  b.done();hours(meshes,light,[9,22],{dim:[name+' 室内',name+' 室内の掲示']})
}
