// W43-D102 Kebab Lab。西の壁の気球の絵、東の壁の町並み、奥の注文台と六面の画面。2025年8月6日の店内写真を基準にする。
import {F1} from './market-west-visit-plan.js'
import {FRONT,CEIL,kebab as O,mark,posts,kTables,tv} from './hall-n04-plan.js'
import {K,y,overhead,pipe} from './hall-n04-kit.js'
const BLACK=0x17171a,WHITE=0xe4e2de,ORANGE=0xd8642a
export function kebabRoom(b,glass,p,A,fx,mobile){
  const {l,r,t,b:n,back,drop,head}=O,w=r-l,at=v=>l+v
  b.poly([[l-.06,FRONT-.02],[r+.04,FRONT-.02],[r+.04,back],[l-.06,back]],F1,0xb9b3a4,K.concrete)
  // 側壁。絵は注文台の前縁まで。奥の仕切りの内側は白い壁。
  b.quad([l,F1,t],[l,F1,back],[l,CEIL,back],[l,CEIL,t],0xb5b1ae,K.panel,.91);b.quad([r,F1,back],[r,F1,t],[r,CEIL,t],[r,CEIL,back],0xb5b1ae,K.panel,.91)
  p.hang(A.west,[l,t],[l,head],y(0),CEIL,.012);p.hang(A.east,[r,head],[r,t],y(0),CEIL,.012)
  // 仕切りの線の灰色の柱。
  for(const [s,z] of posts)if(s<0)b.box(s+.08,z,F1,CEIL,.34,.32,0x9aa0a5,K.metal)
  overhead(b,O,back,{rails:[l+.75,-6.45,-3.6,r-.75],ac:[[-7.6,-12.6],[-2.5,-12.6],[-7.6,-6.9],[-2.5,-6.9],[-7.6,-1.3],[-2.5,-1.3]],mobile,deck:0x858b90,beam:0x9aa3aa})
  // 象牙色の保温管の束と灰色の管。
  const PIPE=0xd6c79f;for(const d of mobile?[0]:[0,.11]){pipe(b,[[-5.35+d,4.28,t+.4],[-5.25+d,4.28,-9.2],[-4.7+d,4.24,-8.6],[-4.6+d,4.24,-3],[-5.1+d,4.2,-2.4],[-5.05+d,4.16,head-.1]],.062,PIPE);pipe(b,[[-7.5,4.22+d*.3,-6.3+d],[-4.7,4.26,-6.0+d],[-2.6,4.24+d*.3,-6.3+d]],.05,PIPE)}
  b.rod([-6.1,4.34,t+.4],[-6.0,4.3,head-.1],.045,0x8f979c,K.metal,0,8)
  for(const s of [-8.55,-8.05])b.box(s,(t+head)/2,4.5,4.56,.03,head-t-.8,0xcfc9ae);if(!mobile)for(let z=t+.8;z<head-.5;z+=.42)b.box(-8.3,z,4.5,4.525,.5,.03,0xcfc9ae)
  // 奥の下がり壁。下は注文台の奥へ抜ける。
  b.box((l+r)/2,head+.05,y(drop),CEIL,w,.1,0xa9abae,K.panel,1.8,0,33);b.quad([l,F1,back],[r,F1,back],[r,CEIL,back],[l,CEIL,back],WHITE,K.panel,.91)
  // 店名の板と六面の画面。写真の割り付けどおり。
  b.box(at(4.37),head-.03,y(2.46),y(3.27),1.88,.03,0xc9c9cb);p.hang(A.logo,[at(3.45),head-.045],[at(5.29),head-.045],y(2.47),y(3.26),.004,.12)
  for(const [i,[a,c]] of [[.295,1.12],[1.32,2.14],[2.38,3.24],[5.45,6.34],[6.48,7.38],[7.54,8.48]].entries()){
    b.box(at((a+c)/2),head-.09,y(2.49),y(3.1),c-a+.03,.05,BLACK);p.hang(A.screen[[0,1,2,3,4,2][i]],[at(a),head-.117],[at(c),head-.117],y(2.51),y(3.08),.004,1,.98);b.rod([at((a+c)/2),y(3.05),head-.08],[at((a+c)/2),y(3.62),head-.08],.014,BLACK,K.metal,0,5)
  }
  for(const [i,a] of [.70,5.04,6.85].entries()){b.box(at(a+.215),head-.05,y(2.16),y(2.47),.44,.012,0x1f7a3d);p.hang(A.guide[i],[at(a),head-.058],[at(a+.43),head-.058],y(2.165),y(2.465),.004,.1)}
  // 注文台。白い前板と橙の天板。右は低い返却台。
  const a=at(1.13),c=at(5.93),m=n+.36;b.box((a+c)/2,m,F1,y(1.02),c-a,.6,0xb9bcc0,K.panel,1.2);b.box((a+c)/2,m-.03,y(1.02),y(1.06),c-a+.04,.72,ORANGE,K.gloss);b.box((c+r)/2,m,F1,y(.95),r-c,.56,0xc6c8cb,K.panel,1.2);b.box((c+r)/2,m,y(.95),y(.98),r-c,.62,0xdadbdb,K.gloss)
  fx.under((a+r)/2,F1,m-.1,r-a,.95,.35)
  for(const s of [at(1.6),at(2.95)]){b.box(s,m,y(1.06),y(1.08),.26,.22,BLACK);b.box(s,m+.05,y(1.08),y(1.32),.34,.02,BLACK,K.gloss)}
  for(let i=0;i<4;i++)b.cyl(at(4.5+i*.12),m-.12,y(1.06),y(1.19),.028,.034,0xf0f0ee,K.gloss,0,8)
  for(let i=0;i<5;i++)b.box(at(7.0+i*.34),m,y(.98),y(1.0+.02*(i%3)),.3,.4,0xe9e4da)
  for(const s of [at(2.3),at(3.6)]){b.cyl(s,m+.06,y(1.06),y(1.46),.035,.035,0x23272d,K.gloss,0,8);b.box(s,m-.02,y(1.40),y(1.58),.09,.1,0x1f2f52,K.gloss)}
  // 奥の飲料の冷蔵庫二台、受け渡しの小窓、厨房へ続く戸口。
  for(const s of [at(2.05),at(3.85)]){
    const z=back-.42;b.box(s,z,F1,y(1.98),1.72,.7,0x33201c,0,0,0,30);b.quad([s-.8,y(.3),z-.2],[s+.8,y(.3),z-.2],[s+.8,y(1.78),z-.2],[s-.8,y(1.78),z-.2],0xe8eef0,K.glow,.62);b.box(s,z-.36,F1,y(.3),1.72,.05,0x33201c);b.box(s,z-.36,y(1.78),y(1.98),1.72,.05,0x3b2420)
    for(let j=0;j<4;j++){const v=y(.34+j*.36);b.box(s,z-.26,v,v+.018,1.6,.14,0xe9ecec);for(let k=0;k<(mobile?7:14);k++)b.cyl(s-.72+k*1.44/(mobile?6:13),z-.27,v+.018,v+.23,.036,.028,[0xd9a21e,0x2f6f3a,0x26489c,0xb8252c,0xdfe3e4,0x2b2b2f][(j*3+(k>>1))%6],K.gloss,0,6,1)}
    for(const x of [-.86,0,.86])b.box(s+x,z-.37,y(.3),y(1.78),.045,.04,0x33201c);glass.quad([s-.82,y(.3),z-.385],[s+.82,y(.3),z-.385],[s+.82,y(1.78),z-.385],[s-.82,y(1.78),z-.385],0xffffff,0,.02)
  }
  hatch(b,at(4.85),at(6.0),y(1.02),y(1.98),back);b.box(at(6.72),back-.01,F1,y(2.05),.74,.04,0xd9d1c4,K.panel,.9);b.box(at(6.42),back-.05,F1,y(2.06),.05,.1,0xb9bbbd);b.box(at(7.1),back-.05,F1,y(2.06),.05,.1,0xb9bbbd);b.box(at(6.76),back-.05,y(2.05),y(2.11),.74,.1,0xb9bbbd)
  for(let i=0;i<3;i++)b.box(at(7.5+i*.36),back-.25,y(.9),y(1.06+.05*(i%2)),.3,.3,0xe6e3dc);b.box(at(7.9),back-.28,F1,y(.9),1.3,.5,0xc9ccce,K.metal)
  // 天井から下げた画面。東の壁際で入口へ向く。
  {const {s,t:z,a:g}=tv,e=[Math.cos(-g),Math.sin(-g)],q=(u,v,d)=>[s+e[0]*u+e[1]*d,v,z+e[1]*u-e[0]*d];b.box(s,z,y(2.38),y(3.1),1.26,.06,BLACK,K.gloss,0,-g);const f=[q(-.6,y(2.41),.034),q(.6,y(2.41),.034),q(.6,y(3.07),.034),q(-.6,y(3.07),.034)];b.quad(...f,[0x4f9a3a,0x4f9a3a,0x7fc4ea,0x5fb0e4],K.glow,.92);b.rod([s,y(3.05),z],[s,CEIL,z],.022,BLACK,K.metal,0,6)}
  // 戸の左の催しの案内と、その下の赤い札。硝子の外からも読める。
  const g=FRONT-.02,x=mark(3);p.both(A.dance,[x+.09,g+.03],[x+.95,g+.03],y(1.18),y(1.74),.005,.12);b.box(x+.52,g+.04,y(.86),y(1.12),.82,.006,0xc01f2c)
  // 卓の品書き。
  for(const [i,[s,z]] of kTables.entries())if(i%8===1||i%8===6)p.lay(A.menu,[[s-.21,.77,z-.12],[s+.21,.77,z-.12],[s+.21,.77,z+.12],[s-.21,.77,z+.12]])
  for(const [i,[s,z]] of kTables.entries())if(i%2===0)fx.under(s+.356,F1,z,1.75,1.75,.32)
}
// 厨房の小窓。奥に金属の棚と換気の箱が見える。
export function hatch(b,l,r,lo,hi,z,d=1.1){
  const c=(l+r)/2,w=r-l,S=0xb9bec1;b.box(c,z-.012,lo-.04,lo,w+.12,.09,0xd6d8d9,K.metal);for(const [x,v] of [[l-.03,.06],[r+.03,.06]])b.box(x,z-.012,lo,hi,v,.05,0xd6d8d9);b.box(c,z-.012,hi,hi+.05,w+.12,.05,0xd6d8d9)
  // 壁の手前に、奥行きを持つ箱の内側を短く表す。
  b.quad([l,lo,z-.004],[r,lo,z-.004],[r,hi,z-.004],[l,hi,z-.004],[0x9aa0a3,0x9aa0a3,0xd9dcdc,0xd9dcdc],K.glow,.62);for(let i=0;i<3;i++)b.box(c,z-.02,lo+(hi-lo)*(.22+.27*i),lo+(hi-lo)*(.24+.27*i),w*.94,.02,S,K.metal);for(let i=0;i<7;i++)b.box(l+w*(.1+.13*i),z-.022,lo+(hi-lo)*(.24+.27*(i%3)),lo+(hi-lo)*(.36+.27*(i%3)),w*.08,.02,[0xe4e6e6,0x7f868a,0xb0392c][i%3],K.gloss)
}
