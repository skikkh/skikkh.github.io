// 大屋根リング北のサービス施設（E45、建築物1-4）の東面。リング北診療所の扉、女性用トイレの入口、庇、配管。
// 入口7か所の位置と奥行は entry-runs.js の会期中点群の断面。診療所のまわり（s 0.7〜9.9）は、診療にあたった医師の写真（All About、2025年7月17日掲載）を
// 点群の2つの入口で解いた寸法（平均3.7画素、撮影は壁の3.5m手前・高さ1.57m）。診療所の開所は9:00〜16:30（博覧会協会の医療救護計画）。
// 写真に写らない範囲の灯・溝蓋・扉の面は、同じ間隔と同じ形の繰り返しとした推定。深い入口の残り2か所の男女の別は確かめられず、札を付けない。室内（診療所）は作らない。
import {serviceKit,frame,rounded,line} from './service-kit.js'
import {rows} from './service-marks.js'
import {hours,downlights} from './visitor-kit.js'
import {ringNorth} from './visitor-walk.js'
export const open=[9,16.5]
const {place,ends,deep,shallow,top,cabinet}=ringNorth
const steel=0x4f4e54,trim=0x65686d,door=0x6a7076
function prints(b){
  const C={},white='#e9ebea',black='#17181c'
  const woman=(c,x,y,s)=>{c.beginPath();c.arc(x,y+8*s,8*s,0,7);c.fill();c.beginPath();c.moveTo(x-9*s,y+18*s);c.lineTo(x+9*s,y+18*s);c.quadraticCurveTo(x+13*s,y+19*s,x+15*s,y+26*s);c.lineTo(x+20*s,y+48*s);c.lineTo(x+14.5*s,y+50*s);c.lineTo(x+9*s,y+30*s);c.lineTo(x+8*s,y+38*s);c.lineTo(x+16*s,y+62*s);c.lineTo(x+7.5*s,y+62*s);c.lineTo(x+5*s,y+98*s);c.lineTo(x-5*s,y+98*s);c.lineTo(x-7.5*s,y+62*s);c.lineTo(x-16*s,y+62*s);c.lineTo(x-8*s,y+38*s);c.lineTo(x-9*s,y+30*s);c.lineTo(x-14.5*s,y+50*s);c.lineTo(x-20*s,y+48*s);c.lineTo(x-15*s,y+26*s);c.quadraticCurveTo(x-13*s,y+19*s,x-9*s,y+18*s);c.fill()}
  // 縦長の案内板 0.64×1.82m。図と凡例の細部は写真で読める線だけを写し、文字の列は位置だけを示す。
  C.board=b.cell(384,1092,(c,w,h)=>{
    c.fillStyle=black;c.fillRect(0,0,w,h);c.fillStyle=white;rounded(c,72,240,216,210,14);c.fill();c.fillStyle='#c41f2b';woman(c,180,254,1.86)
    line(c,'女性用トイレ',180,482,36,white,{weight:600,width:224});line(c,'Women',180,513,20,white,{weight:600})
    c.strokeStyle=white;c.lineWidth=2.4;const L=(...q)=>{c.beginPath();for(let i=0;i<q.length;i+=2)c[i?'lineTo':'moveTo'](q[i],q[i+1]);c.stroke()}
    c.fillStyle='#8f9294';c.fillRect(74,536,38,52);c.strokeRect(74,536,38,52);L(60,532,300,532);L(132,532,132,730);L(232,532,232,690);L(112,588,112,650,132,650);L(74,600,74,668,100,668,100,730);L(256,560,256,600,290,600);L(248,612,276,612,276,646,248,646);L(60,730,300,730)
    for(const x of [146,172,204])for(let i=0;i<6;i++)c.strokeRect(x,538+i*10,20,7)
    for(const x of [160,196])for(let i=0;i<8;i++){c.fillStyle=white;c.fillRect(x,618+i*10,28,6)}
    L(148,612,148,700,230,700);c.fillStyle=white;c.beginPath();c.arc(118,622,7,0,7);c.fill();c.fillRect(106,632,25,22);rounded(c,136,706,62,20,8);c.fill();c.fillRect(214,712,16,16);c.fillRect(238,596,18,16)
    c.strokeStyle='#c6473f';c.lineWidth=3;L(250,734,250,756);c.fillStyle='#c6473f';c.fillRect(226,740,52,7)
    for(let i=0;i<3;i++){c.fillStyle=white;for(const x of i?[66,130,196,264]:[66,136])c.fillRect(x,772+i*24,13,13);rows(c,84,775+i*24,i?210:150,1,1,{t:5,color:white})}
    for(let i=0;i<6;i++){c.fillStyle=white;c.fillRect(72,846+i*38,26,26);rows(c,108,850+i*38,[96,158,64,70,72,48][i],1,1,{t:9,color:white});rows(c,108,866+i*38,[84,120,50,56,60,40][i],1,1,{t:4,color:'#b9bcbd'})}
  },.85)
  C.clinic=b.cell(420,290,(c,w,h)=>{
    c.fillStyle='#a9adb0';c.fillRect(0,0,w,h);c.fillStyle=black;c.fillRect(13,13,w-26,h-26);c.fillStyle=white;rounded(c,104,24,212,168,20);c.fill()
    c.fillStyle=black;c.beginPath();c.arc(210,108,70,0,7);c.fill();c.fillStyle=white;c.fillRect(198,68,24,80);c.fillRect(170,96,80,24)
    line(c,'リング北診療所',210,218,42,white,{weight:500,width:312});line(c,'Ring North Clinic',210,254,28,white,{width:290,font:'Arial,sans-serif'})
  },1.1)
  return C
}
// 穴のある折板の壁。穴は [左,右,上端]。
function wall(b,l,r,h,z,holes,hex){
  let u=l
  for(const [p,q,t]of [...holes].sort((m,n)=>m[0]-n[0])){if(p-u>.005)b.ribs.panel(u,p,.1,h,z,hex);b.ribs.panel(p,q,t,h,z,hex);u=q}
  if(r-u>.005)b.ribs.panel(u,r,.1,h,z,hex)
}
export function ringNorthEast(meshes,light,mobile){
  const name='リング北診療所',F=frame(...place),b=serviceKit(meshes,light,name,F,{kind:5,size:900,mobile}),{skin:s,room:q,P,on,print}=b,C=prints(b),[l0,r0]=ends,t=.07
  const holes=[...deep.map(([l,r])=>[l-t,r+t,top[0]+t]),...shallow.map(([l,r])=>[l-t,r+t,top[1]+t])].sort((m,n)=>m[0]-n[0])
  // 折板の壁、上端の帯、足元の水切りと基礎。
  wall(b,l0,r0,2.8,.016,holes,steel);s.box(l0,r0,2.78,2.875,.0,.06,0x54565c)
  let u=l0;for(const [p,r]of [...holes,[r0,r0]]){if(p-u>.02){s.box(u,p,.03,.115,.0,.062,0x4a4644,{bottom:false});s.box(u,p,.0,.03,.0,.092,0xb3ae9f,{bottom:false})}u=r}
  for(const [l,r,h]of holes){for(const [a,d]of [[l,l+t],[r-t,r]])s.box(a,d,.0,h,-.02,.05,trim);s.box(l+t,r-t,h-t,h,-.02,.05,trim)}
  // 見込みの鋼板。深い入口の上の、壁から出る既存の床板の端は折板で覆う。
  for(const [l,r,h,d,w]of [...deep.map(([l,r])=>[l,r,top[0],.3,.03]),...shallow.map(([l,r])=>[l,r,top[1],.29,.046])]){s.box(l-.002,l+w,.0,h,-d,.05,trim,{back:true});s.box(r-w,r+.002,.0,h,-d,.05,trim,{back:true});s.box(l,r,h-.032,h+.002,-d,.05,trim,{back:true})}
  for(const [l,r,il,ir]of deep)for(const [p,k]of [[il-.02,l-t],[r+t,ir+.02]])if(k-p>.03)b.ribs.panel(p,k,top[0]-.02,top[0]+t+.02,.035,steel)
  // 庇。黒い天井、先端の細い金物、5.15m間隔の灯。
  s.quad(P(l0,2.912,0),P(l0,2.912,1.394),P(r0,2.912,1.394),P(r0,2.912,0),0x101115);s.box(l0,r0,2.905,2.965,1.392,1.4,0x1a1b1f);s.box(l0,r0,2.965,3.014,1.392,1.404,0x9b9fa2)
  downlights(b,Array.from({length:10},(_,i)=>[-23.35+5.15*i,.54]),2.908,{r:.045,levels:[1,1.8]})
  // 扉のくぼみ。灰色の鋼の扉、細い縦の窓、右の縦の取っ手と錠。診療所以外の3か所も同じ扉とした。
  for(const [l,r]of shallow){
    s.slab(l,r,.014,-.33,.09,0xb8b4a8);s.panel(l,r-.08,.025,top[1]-.01,-.3,door);s.box(r-.08,r,.02,top[1],-.36,-.29,0x34383e);s.side(r-.08,.025,top[1]-.01,-.33,-.3,0x4a4f55)
    s.box(r-.18,r-.1,1.13,1.89,-.302,-.297,0x23262a);s.box(r-.13,r-.1,1.13,1.89,-.3,-.296,0x15171a)
    s.tube([[r-.03,.76,-.29],[r-.03,.78,-.25],[r-.03,1.16,-.25],[r-.03,1.18,-.29]],.011,0xb7babc,6);s.box(r-.085,r+.0,.55,.74,-.29,-.262,0x8f9396)
  }
  {const [l]=shallow[0];on(.85,.5);print(C.clinic,[l+.23,l+.65,1.33,1.62,-.294])}
  // 深い入口。左右の袖は鋼板、奥は白い壁と淡い床。写真で見える奥行1.65mから先は、点群の袖の長さと奥の壁までで止める。
  for(const [l,r,il,ir,d,far]of deep){
    s.slab(l,r,.014,-.12,.05,0x55534f);on(.8,.76,1);q.slab(il+.05,ir-.05,.016,-d,-.12,0xb7ac99)
    on(.86,.8);q.side(il+.047,.02,top[0]-.005,-d,-.125,0xd6d2c6,[.86,1.02,1.02,.86]);q.quad(P(ir-.047,.02,-.125),P(ir-.047,.02,-d),P(ir-.047,top[0]-.005,-d),P(ir-.047,top[0]-.005,-.125),0xd6d2c6,[1.02,.86,.86,1.02]);on(.6,.75);q.slab(il+.05,ir-.05,top[0]-.006,-d,-.125,0xd2cfc6)
    if(far){on(.72,.8);q.panel(-2.62,2.7,.02,top[0],-4.62,0xd0ccc0);on(.5,.6,1);q.slab(-2.62,2.7,.012,-4.62,-d,0xa99f8e);on(.55,.7);q.slab(-2.62,2.7,top[0],-4.62,-d,0xd2cfc6);q.side(-2.62,.02,top[0],-4.62,-1.7,0xc9c5b9);q.quad(P(2.7,.02,-2.4),P(2.7,.02,-4.62),P(2.7,top[0],-4.62),P(2.7,top[0],-2.4),0xc9c5b9)}
    else {on(.7,.8);q.panel(il,ir,.02,top[0],-d+.01,0xd0ccc0)}
  }
  on(1.5,1.7,2);q.box(-.6,.6,top[0]-.03,top[0]-.012,-3.6,-3.5,0xf6f3ea);on(.7,.7);q.box(1.03,1.1,.2,.33,-.52,-.45,0x4d5054)
  // 女性用トイレの縦長の案内板と、その上の監視カメラ。
  on(.86,.62);s.box(2.783,3.417,.585,2.4,.016,.036,0x15161a);print(C.board,[2.783,3.417,.585,2.4,.04])
  s.box(3.42,3.575,2.26,2.4,.016,.04,0xc9ccc9);s.tube([[3.5,2.33,.04],[3.45,2.32,.12],[3.4,2.31,.17]],.022,0xc4c7c4,8);s.tube([[3.43,2.335,.13],[3.17,2.25,.34]],.042,0xd3d6d3,10);s.tube([[3.17,2.25,.34],[3.155,2.245,.352]],.034,0x1c1d20,10)
  // 淡い緑の通気管（途中に丸い計器）、茶色の雨樋、灰色の盤とその排水管。
  const pale=0xa9bdb4,brown=0x5f5954
  s.tube([[6.54,2.68,.02],[6.55,2.71,.08],[6.6,2.68,.14],[6.605,2.6,.14],[6.605,.0,.14]],.05,pale,12);for(const y of [2.5,.73]){s.box(6.42,6.78,y-.02,y+.02,.03,.055,0x9da19f);for(const v of [6.46,6.74])s.box(v-.03,v+.03,y-.045,y+.045,.016,.05,0x9da19f)}
  s.lathe(6.605,.14,[[.053,1.1],[.058,1.11],[.058,1.22],[.053,1.23]],0x3a3d3c,12);s.disc(6.605,1.165,.052,.19,.02,0xd5d2bd,18)
  s.tube([[7.86,2.92,.24],[7.85,2.72,.24],[7.84,2.34,.17],[7.835,2.2,.09],[7.835,.0,.09]],.041,brown,10);for(const y of [2.05,1.75,1.1,.72,.12])s.box(7.76,7.91,y-.008,y+.008,.016,.1,0x37373a)
  const [cl,cr,ca,cd]=cabinet;s.box(cl-.05,cr+.05,.0,.1,ca-.06,cd+.09,0xb3ae9f);s.box(cl,cr,.1,1.545,ca,cd,0x6d7276,{back:true});s.box(cl-.015,cr+.015,1.545,1.575,ca-.01,cd+.02,0x7e8386,{back:true});s.box(cl+.03,cr-.03,.18,1.5,cd,cd+.012,0x777c80);s.box(cl+.44,cl+.47,.8,.96,cd+.01,cd+.035,0x2b2d30);s.box(cl-.006,cl,.17,.24,ca+.06,cd-.04,0x202225)
  s.tube([[8.8,.0,.2],[8.8,.8,.2],[8.815,.86,.2],[8.87,.88,.2],[cl,.88,.2]],.045,0x9aa39f,12);for(const y of [.37,.42])s.lathe(8.8,.2,[[.046,y-.012],[.052,y-.01],[.052,y+.01],[.046,y+.012]],0x7f8885,12)
  // 入口ごとの溝蓋、集水ます、点検口、案内板の前の点状ブロック。
  const grate=(l,r,a,d,n=5)=>{s.slab(l-.16,r+.16,.006,a-.03,d+.03,0xaaa597);s.slab(l,r,.009,a,d,0x2c2f31);const k=(d-a)/n;for(let i=0;i<n;i++)s.slab(l+.01,r-.01,.013,a+k*(i+.18),a+k*(i+.72),0x7c8184)}
  for(const [l,r]of holes)grate((l+r)/2-1.0,(l+r)/2+1.0,.13,.46);for(const [l,r,a,d]of [[2.73,3.42,.75,1.23],[7.61,8.3,.67,1.13]])grate(l,r,a,d,8)
  for(const [u,z]of [[3.77,.41],[6.76,.34]]){s.lathe(u,z,[[.12,.005],[.12,.012],[.001,.013]],0x55585a,18);s.lathe(u,z,[[.085,.014],[.07,.015]],0x8b8e8f,18)}
  s.slab(3.02,3.62,.01,.38,.68,0xdca520);for(let i=0;i<10;i++)for(let j=0;j<5;j++)s.slab(3.02+.018+.06*i,3.02+.042+.06*i,.016,.38+.018+.06*j,.38+.042+.06*j,0xc99413)
  b.done()
  // 診療時間外だけ、扉に終了の札が出る。写真の文字は小さく、読み取れる範囲で起こした。
  const n=serviceKit(meshes,light,name+' 終了札',frame(...place),{size:600,mobile}),[l]=shallow[0];n.on(.85,.5)
  n.print(n.cell(420,284,(c,w,h)=>{
    c.fillStyle='#d9dbd8';c.fillRect(0,0,w,h);c.fillStyle='#17181c';c.fillRect(12,12,w-24,h-24);const f='Arial,sans-serif'
    line(c,'本日の開院は終了しました。',w/2,44,27,'#eceeed',{weight:700,width:372});line(c,'体調がすぐれない方は、',w/2,82,22,'#eceeed',{width:290});line(c,'お近くのスタッフへお声がけください。',w/2,114,21,'#eceeed',{width:372})
    line(c,"Today's operation has ended.",w/2,164,21,'#eceeed',{width:330,font:f});line(c,'If you are not feeling well,',w/2,200,21,'#eceeed',{width:290,font:f});line(c,'please speak to a nearby staff member.',w/2,236,19.5,'#eceeed',{width:376,font:f})
  },1.2),[l+.235,l+.655,.96,1.244,-.294]);n.done()
  hours(meshes,light,open,{shut:[name+' 終了札 掲示']})
}
