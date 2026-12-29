// 西ゲートの西端の棟（西棟3）。広場側の端面の壁画と、東面の北端にある西ゲート診療所の入口。
// 外形は会場データ（縦48.3m×横12.3m、高さ4.3m）、壁画の面は会期中の正面写真を解いた寸法（平均0.7画素）。
// 診療所の入口は、夜の写真（2025年4月30日掲載）を自動販売機の高さ1.83mで解いた寸法（1920画素幅で平均3画素）。
// 入口が東面の北端であることは、大阪府医師会の研修資料（2025年4月10日）の平面図の扉の位置・向きと、写真の角・庇・北側の塀で確かめた。
// 東面の低い庇、窓、事務室の扉、搬送口、壁の灯は公式VR。西面の庇より先、北面、東面のうちVRに写らない範囲の壁は無地の折板とし、診療の室内は作らない。
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {rows} from './service-marks.js'
import {strip,hours,fence,vending,vend} from './visitor-kit.js'
import {clinicWest} from './visitor-walk.js'
import {band,wall,size} from './visitor-west-mural.js'
export const open=[9,22]
const {south,east,north,west,L,back,top,door,machines,posts,yard}=clinicWest
const dark=0x3a3734,steel=0x4b4c50,trim=0x2b2a2a,frameGray=0x8b867b
function prints(b){
  const C={}
  // 灯の下の淡い光だまり。
  C.pool=b.cell(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff96');g.addColorStop(.45,'#ffffff4c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)})
  // 塀の札。赤い菱形の下に4文字あるが、写真では読み取れないので字の位置だけを示す。
  C.plate=b.cell(150,110,(c,w,h)=>{c.fillStyle='#e2dfd8';c.fillRect(0,0,w,h);c.fillStyle='#c22a2c';c.beginPath();c.moveTo(75,10);c.lineTo(104,38);c.lineTo(75,66);c.lineTo(46,38);c.closePath();c.fill();c.fillStyle='#f1eee8';c.fillRect(70,24,10,28);c.fillRect(61,33,28,10);for(let i=0;i<4;i++){c.fillStyle='#2a2a2c';c.fillRect(24+i*27,78,19,19);c.fillStyle='#e2dfd8';c.fillRect(28+i*27,85,11,4)}},.8)
  return C
}
export function westClinic(meshes,light,mobile){
  const name='西ゲート診療所',S=frame(...south),E=frame(...east),N=frame(...north),W=frame(...west)
  // 仮の外壁と屋根を外す。床の面（高さ0）とゲートの柱は残す。
  const inside=(x,y,z)=>{const dx=x-E.O[0],dz=z-E.O[1],s=dx*E.R[0]+dz*E.R[1],d=dx*E.F[0]+dz*E.F[1];return s>-.4&&s<L+.4&&d<.4&&d>-12.7&&y<4.6}
  strip(meshes,[],inside)
  const b=serviceKit(meshes,light,name,S,{kind:5,size:1730,mobile}),{skin:s,ribs:q,room,P,on,print,glass}=b,C=prints(b)
  const [bl,br,by,bh]=size.band,[wl,wr]=size.wall,[rs,re]=back
  // 広場側の端面。上の帯と、0.75m奥の壁に壁画を描く。
  s.panel(bl,br,by,bh,0,0x16181f);s.panel(wl,wr,0,by,-rs,0x123743);s.box(bl,br,bh,bh+.03,-.12,.02,trim)
  s.quad(P(bl,by,-rs),P(br,by,-rs),P(br,by,0),P(bl,by,0),0x1f2022);s.box(wl-.05,wr+.05,0,.07,-rs,-rs+.06,0x2f3235)
  on(.92,.4);print(b.cell(1700,203,band),[bl,br,by,bh,.012]);print(b.cell(1650,413,wall),[wl,wr,.07,by,-rs+.012],{span:[0,1,.0243,1]})
  // 屋根と、四周の上の帯。帯の下端は2.88m、壁は東西に0.4m、南北に0.75m奥まる。
  b.aim(E);const {P:p}=b,roof=(l,r,a,d,y,hex)=>s.slab(l,r,y,a,d,hex);roof(0,L,-12.3,0,top,0x57585a)
  s.panel(0,L,by,top+.04,.0,dark);s.quad(p(0,by,-re),p(L,by,-re),p(L,by,0),p(0,by,0),0x26262a)
  b.aim(N);s.panel(0,12.3,by,top+.04,0,dark);s.quad(P(0,by,-rs),P(12.3,by,-rs),P(12.3,by,0),P(0,by,0),0x26262a)
  b.aim(W);s.panel(0,L,by,top+.04,0,dark);s.quad(P(0,by,-re),P(L,by,-re),P(L,by,0),P(0,by,0),0x26262a)
  // 東面。左が広場側（南）、右が北。z=0 は帯の面、壁は -re。
  b.aim(E);const z=-re,a0=rs,a1=L-rs,[dl,dr,gl,gr]=door
  const windows=[3.0,10.45],office=[10.55,11.6],carry=[19.6,21.2]
  // 折板の壁。窓・扉・診療所まわりの平らな板は抜く。
  for(const [l,r]of [[a0,windows[0]],[office[1],carry[0]-.06],[carry[1]+.06,dl-.7]])q.panel(l,r,.1,by,z,steel);q.panel(carry[0]-.06,carry[1]+.06,2.66,by,z,steel)
  s.box(a0,a1,0,.1,z-.05,z+.03,0x8c897f)
  // 低い庇（高さ2.2〜2.46m）と、黒い硝子の窓、事務室の扉。
  s.box(5.8,15.7,2.2,2.46,z,.82,0x5d544c,{back:true});s.slab(5.8,15.7,2.465,z,.82,0x3f3a36)
  for(const u of posts)s.box(u-.05,u+.05,0,2.2,.66,.76,0x8e9091)
  s.panel(windows[0],office[1],2.2,by,z,0x2c2c2f);s.panel(windows[0],windows[1],0,2.2,z-.1,0x0d0f12);glass(windows[0],windows[1],.1,2.2,z-.02,{film:.35,tint:0x14181c})
  for(let i=0;i<=5;i++){const u=windows[0]+(windows[1]-windows[0])*i/5;s.box(u-.035,u+.035,0,2.2,z-.06,z+.02,0x9a9c9d)}s.box(windows[0],windows[1],2.14,2.22,z-.06,z+.02,0x9a9c9d);s.box(windows[0],windows[1],.0,.12,z-.06,z+.02,0x55585b)
  s.box(office[0],office[1],0,2.2,z-.08,z+.015,0xa7a9a8);s.box(office[0]+.07,office[1]-.07,.08,2.1,z,z+.03,0x3a3f43);glass(office[0]+.17,office[1]-.17,.95,1.98,z+.035,{film:.4,tint:0x20262b});s.tube([[office[1]-.16,.95,z+.03],[office[1]-.16,.95,z+.09],[office[1]-.28,.95,z+.09]],.011,0xb5b7b8,6)
  // 搬送口の両開きの扉（公式VRの高さ2.6mの明るい2枚）と、その上寄りの黒い並び。北側に小さな壁の灯。
  s.box(carry[0]-.06,carry[1]+.06,0,2.66,z-.05,z+.02,0x6d7073);const mid=(carry[0]+carry[1])/2;for(const [l,r]of [[carry[0],mid-.01],[mid+.01,carry[1]]])s.box(l,r,.02,2.6,z,z+.035,0x9ba6a6);for(const u of [mid-.09,mid+.09])s.tube([[u,.95,z+.03],[u,.95,z+.08],[u,1.25,z+.08],[u,1.25,z+.03]],.012,0xc7c9ca,6)
  s.box(carry[0]+.1,carry[1]-.1,2.02,2.12,z+.035,z+.05,0x2d3033)
  on(1.35,1.75,2);room.box(24.1,24.7,2.24,2.32,z+.05,z+.11,0xfff7e6);on(.7,.7);room.box(24.05,24.75,2.32,2.35,z,z+.12,0xb9bbbb);room.box(24.1,24.7,1.98,2.18,z,z+.05,0x232528)
  // 診療所の入口。灰色のまだらな板の壁、引戸の枠、動かない灰色の戸、灯りの漏れる硝子の戸。
  const wallHex=0x7b776f,mz=machines.z,x0=dl-.7
  on(.6,.26);room.panel(x0,dl,.1,by,z,wallHex);on(.62,.38);room.panel(dr,a1,.1,by,z,wallHex);room.panel(dl,dr,2.11,by,z,wallHex);room.box(x0-.006,x0+.012,.1,by,z,z+.006,0x4d4b49)
  on(.7,.46);room.box(dl,dr,2.02,2.11,z-.12,z+.05,frameGray);room.box(dl,dl+.05,0,2.02,z-.12,z+.03,frameGray);room.box(dr-.06,dr,0,2.02,z-.12,z+.05,frameGray);room.slab(dl,dr,.012,z-1.1,z+.05,0x77756f)
  on(.68,.46);room.box(dl+.05,gl-.11,.02,2.02,z-.1,z-.04,0x8d877e);room.panel(gl-.11,gl-.075,0,2.02,z-.045,0x1c1c1d)
  const leaf=0xa39c8d;on(.74,.6);room.box(gl-.075,gl,.02,2.02,z-.02,z+.02,leaf);room.box(gr,dr-.06,.02,2.02,z-.02,z+.02,leaf);room.box(gl,gr,.02,.27,z-.02,z+.02,leaf);room.box(gl,gr,1.89,2.02,z-.02,z+.02,leaf)
  s.tube([[gr+.045,.72,z+.02],[gr+.045,.74,z+.07],[gr+.045,1.12,z+.07],[gr+.045,1.14,z+.02]],.013,0xd4d5d3,8);room.box(gr-.045,gr-.03,.72,1.1,z+.02,z+.026,0x77736a)
  // 硝子越しに見える白い間仕切り。黒い点と2段の横桟は写真のとおり。その先の室内は作らない。
  on(1.02,1.2);const iz=z-.6,ir=gl+1.2;room.panel(gl-.5,ir,.012,2.3,iz,0xf3e8cb,[1,.94,1.02,1.05]);room.side(gl-.5,.012,2.3,iz,z-.12,0xe9dfc4);room.quad(p(ir,.012,z-.12),p(ir,.012,iz),p(ir,2.3,iz),p(ir,2.3,z-.12),0xefe4c8);room.slab(gl-.5,ir,2.3,iz,z-.12,0xe6dcc2);on(.85,1.05,1);room.slab(gl-.5,ir,.014,iz,z-.12,0xc7bda6)
  on(.8,.95);for(const u of [gl+.69,gl+1.01])room.box(u-.013,u+.013,1.06,1.086,iz,iz+.012,0x2a2723);for(const y of [.77,.67,.58,.48])room.box(gl+.43,gl+1.08,y-.006,y+.006,iz,iz+.012,0xa89d86);room.box(gl+1.085,gl+1.094,.1,2.2,iz,iz+.01,0xb9ae97);on(1.4,1.8,2);room.box(gl+.1,gl+.7,2.27,2.295,z-.45,z-.3,0xfff4d8)
  glass(gl,gr,.27,1.89,z,{film:.02,mirror:.55})
  // 壁の灯と、扉の上の薄い庇。灯が庇の下面と壁を照らす。
  const [ll,lr]=[dl+1.15,dl+1.74];on(1.3,1.95,2);room.box(ll,lr,2.275,2.375,z+.012,z+.07,0xfff6e2);on(.72,.7);room.box(ll-.02,lr+.02,2.25,2.4,z,z+.012,0xc8c6c0)
  // 外の灯は閉所後も点いたままにする（室内だけを暗くするので、灯の前面と下面を掲示の側で重ねる）。
  {const lamp=b.cell(16,16,(c,w,h)=>{c.fillStyle='#fff6e2';c.fillRect(0,0,w,h)}),L=(l,r,y,t,f)=>{on(1.3,1.9);print(lamp,[l,r,y,t,f+.0015]);print(lamp,[p(l,y-.001,z+.012),p(r,y-.001,z+.012),p(r,y-.001,f),p(l,y-.001,f)])};L(ll,lr,2.275,2.375,z+.07)}
  const cl=dl+.5,cr=a1+.33;s.box(cl,cr,2.72,by,z,z+.8,0x34312f,{bottom:false,back:true});on(.42,1.0);room.quad(p(cl,2.718,z),p(cr,2.718,z),p(cr,2.718,z+.8),p(cl,2.718,z+.8),0xb6ad9d,[.9,1.05,.6,.45])
  on(.5,.95);print(C.pool,[ll-.75,lr+.45,1.98,by,z+.007],{tint:0xd9cfbb,span:[0,1,0,1]});on(.5,.62);print(C.pool,[p(gl-1.3,.012,z+2.9),p(gr+1.5,.012,z+2.9),p(gr+1.0,.012,z-.6),p(gl-.8,.012,z-.6)],{tint:0xcfc6b4})
  // 自動販売機2台。前面は壁から0.76m。
  const V=vending(b);for(const [i,[l,r]]of machines.at.entries())vend(b,V,l,r,z+.04,mz,i)
  // 北面と西面。写真と資料に無い細部は足さない。
  b.aim(N);q.panel(re,12.3-re,.1,by,-rs,steel);s.box(re,12.3-re,0,.1,-rs-.05,-rs+.03,0x8c897f)
  b.aim(W);q.panel(rs,L-rs,.1,by,-re,steel);s.box(rs,L-rs,0,.1,-re-.05,-re+.03,0x8c897f);s.box(L-1.45-6,L-1.45,2.72,2.8,-re,1.0,0x2c2c2e,{back:true})
  // 角の3m先の黒い横羽根の塀（高さ1.85m）と、その向こうの白い箱。塀は入口側（南）を向く。
  b.aim(frame(...yard.place));for(const [l,r]of yard.leaves){s.box(l,l+.055,0,1.88,-.05,.03,0x17191f);s.box(r-.055,r,0,1.88,-.05,.03,0x17191f);s.box(l,r,1.8,1.88,-.045,.025,0x1a1c22);s.box(l,r,.86,.94,-.045,.02,0x1a1c22);s.box(l,r,.04,.12,-.045,.02,0x1a1c22);for(let i=0;i<20;i++){const y=.13+i*.0835;if(y>.8&&y<.94)continue;s.quad(P(l+.055,y,.012),P(r-.055,y,.012),P(r-.055,y+.076,-.03),P(l+.055,y+.076,-.03),0x272b36)}s.panel(l,r,.05,1.8,-.06,0x14161c)}
  s.box(yard.leaves[2][0]-.04,yard.leaves[2][0]+.03,1.0,1.1,.02,.06,0x8a8c8e);on(.86,.42);print(C.plate,[-2.46,-2.1,1.16,1.44,.04])
  for(const [l,r]of [[-3.15,-2.1],[-2.08,-1.1]])s.box(l,r,.1,2.62,-1.2,-.42,0xc6bfae,{back:true})
  // 広場から入口へ続く、棟とゲートの間の仮柵。
  b.aim(E);for(let i=0;i<6;i++)fence(b,[.9+2.35*i,clinicWest.rail],[3.1+2.35*i,clinicWest.rail])
  b.done()
  // 診療時間（9:00〜22:00）の外は、硝子の戸の奥の灯りを落とす。
  hours(meshes,light,open,{dim:[name+' 室内']})
}
