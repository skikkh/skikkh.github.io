// C10 モナコ館の主棟。白いロビー、らせん階段、青い半円の体験室、中2階の観測器。
// 平面は出展者の計画図を既存の外壁へ合わせた。1階と中2階だけを歩ける。
import {core,cove,F1,F2,SOFFIT,CEIL,FILM,on,up,wrap,polar,away,within,smooth,mat,MATTE,GLOW,WOOD,STEEL,MEMBRANE,WATER,FLOOR,LED,TROUGH,CLOTH,SATIN,builder} from './hall-c10-kit.js'
import {uv,plate} from './hall-c10-art.js'

const c=core,o=cove,p=(r,a)=>on(c,r,a),q=(r,a)=>on(o,r,a)
const white=mat(0xf1efe9),blue=mat(0x2b7fb4),navy=mat(0x1d5688),wood=mat(0x5a382e,WOOD),steel=mat(0xb4b7b9,STEEL),dark=mat(0x1b1d20,SATIN),paper=mat(0xffffff),lit={c:[1.55,1.55,1.6],k:MATTE,v:0},grey=mat(0x8a8d8c),black=mat(0x0c0d11,SATIN),frame=mat(0x948a7d,STEEL),glow=mat(0xfff5df,GLOW,.05)

// らせん階段。角度が増える向きへ17段で中2階へ上がる。
export const from=-9.2,turn=218.5,steps=17,rise=(F2-F1)/steps
const slope=a=>F1+Math.max(0,Math.min(1,(a-from)/turn))*(F2-F1)
const rail=a=>Math.min(F2+1.05,slope(a)+rise*.5+1.03)
const P1=p(4.28,191.5),P2=p(4.21,204.8),P3=p(4.32,120.2),P4=p(4.49,101.7)
const N=q(3.22,261.7),S=q(3.22,50)
const E1=p(5.9,204.5),E2=p(5.98,214.9),E3=p(4.79,220.5),E4=p(3.9,219.8)
const under=[p(2.2,212.6),p(.61,275.3)]
const figure=[c[0]-.138,c[1]-1.40]
const pillar=[29.04,-264.71]
const scopes=[p(3.55,172),p(3.55,134)]
export const enter={at:[36.5,-269.6],n:[.8269,-.5623],t:[-.5623,-.8269]}
export const leave={at:[34.105,-262.638],n:[.2827,.9592],t:[.9592,-.2827]}
// 中2階の床の輪郭。階段の吹抜けと半円室の吹抜けを除く。
const span=(f,a,b,d)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/d));return Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n))}
const south=[[2.3,109.5],[2.5,106],[3.3,108.6],[4.0,113.6],[4.3,117.5]],north=[[4.42,296],[3.85,302],[3.2,306.6],[2.27,308]]
const southLine=smooth(south.map(v=>p(...v)),4,false),northLine=smooth(north.map(v=>p(...v)),5,false)
export const mezz=[...southLine.slice(4),...span(a=>p(4.45,a),121,190.5,5),P1,P2,p(4.1,212),...span(a=>p(3.9,a),219.8,290,5),p(4.42,291),...northLine,p(.6,308),...span(a=>p(.6,a),302,209.3,12),p(2.27,209.3),...span(a=>p(2.27,a),204,109.5,6)]

export function buildMain(parent,material,glass){
 const b=builder(),g=builder()
 // 床と敷物。
 const stone=mat(0xb9b4aa,FLOOR)
 b.sector(stone,c,0,4.44,0,360,F1)
 b.poly(mat(0x8d8c88,FLOOR),[...span(a=>q(3.3,a),50,261.7,6),P1,...span(a=>p(4.36,a),190.5,121,5),P3],F1-.002)
 b.poly(mat(0x8d8c88,FLOOR),[P2,E1,E2,E3,E4,p(4.1,212)],F1-.002)
 // 二つの扉口の敷居。屋外の床から3cm上がる。
 for(const d of [enter,leave]){const at=(u,v)=>up([d.at[0]+d.t[0]*u+d.n[0]*v,d.at[1]+d.t[1]*u+d.n[1]*v],0),w=d===enter?.45:.53,e=(u,v,y)=>{const q=at(u,v);q[1]=y;return q};b.face(steel,[e(-w,-.3,F1+.002),e(w,-.3,F1+.002),e(w,.14,F1+.002),e(-w,.14,F1+.002)]);b.face(steel,[e(-w,.14,0),e(w,.14,0),e(w,.14,F1+.002),e(-w,.14,F1+.002)])}
 const rug=mat(0x7b5a40,CLOTH)
 b.sector(rug,c,3.35,4.4,-45,-28.5,F1+.008,4);b.sector(rug,c,3.5,4.4,65,82,F1+.008,4)

 // 床下と天井。青い区画は塗り分けの線で切り替わる。
 b.sector(blue,c,2.2,4.45,113,216.2,SOFFIT)
 b.poly(white,[p(2.2,113.2),...southLine.slice(0,13)],SOFFIT)
 b.poly(white,[p(2.2,216.2),...span(a=>p(3.95,a),216.2,290,5),p(4.44,290.9),...northLine,p(.58,308),...span(a=>p(.58,a),302,209.3,12),p(2.2,209.3)],SOFFIT)
 b.poly(blue,[P2,E1,E2,E3,E4,p(4.1,212)],SOFFIT)
 b.sector(white,c,0,4.44,0,360,CEIL)
 b.poly(white,[P2,E1,E2,E3,E4,p(4.1,212)],CEIL)
 b.poly(mat(0xa39a8d,FLOOR),mezz,F2);b.poly(mat(0xa39a8d,FLOOR),[P2,E1,E2,E3,E4,p(4.1,212)],F2)
 // 曲線の溝照明、丸い下向き灯、感知器。
 const dim=mat(0xdfe6ea,GLOW),slit=(r,a,d,y,m=dim)=>b.sector(m,c,r-.028,r+.028,a,d,y-.004)
 slit(3.35,118,207,SOFFIT);slit(3.02,221,287,SOFFIT,mat(0x8f938f));slit(2.72,120,300,CEIL);slit(3.9,-60,96,CEIL);slit(2.9,-36,72,CEIL,mat(0x8f938f))
 const lamp=(r,a,y)=>{const [x,z]=p(r,a);b.disc(mat(0x3a3d3f),[x,y-.006,z],.062,0,90,null,14);b.disc(glow,[x,y-.009,z],.045,0,90,null,14)}
 for(const a of [126,149,175,199])lamp(2.75,a,SOFFIT);for(const a of [232,252,276,297])lamp(2.55,a,SOFFIT);for(const a of [-48,-12,24,60,96])lamp(3.4,a,CEIL);for(const a of [130,160,190,232,262])lamp(3.6,a,CEIL)
 for(const [r,a] of [[3.8,136],[3.72,184]]){const [x,z]=p(r,a);b.post(white,[x,z],SOFFIT-.045,SOFFIT,.065,.075,16)}

 // 芯の円柱と、階段の内外の壁。外は白と青、内は濃い木。
 b.lathe(white,c,[[.6,F1],[.6,CEIL]])
 const s=turn/steps
 for(let i=0;i<steps;i++){
  const a=from+i*s,d=a+s,y=F1+rise*(i+1),tread=mat(0xd5cfc3,FLOOR)
  b.sector(tread,c,.6,2.2,a,d,y,3)
  b.wall(mat(0xe4dfd4),p(.6,a),p(2.2,a),y-rise,y)
  b.sector(mat(0x7e7a73),c,.62,2.18,a+.9,a+1.75,y+.002,1)
  if(i%3===1){const v=p(2.195,a+s/2),w=p(2.17,a+s/2);b.box(mat(0xf6f3ea,GLOW),(v[0]+w[0])/2,(v[1]+w[1])/2,y+.2,.075,.055,.03,a+s/2+90)}
 }
 const low=from-9.5,high=from+turn
 b.arc(white,c,2.27,low,113,F1,rail);b.arc(blue,c,2.27,113,212.6,F1,SOFFIT)
 b.arc(wood,c,2.2,low,high,F1,rail);b.arc(white,c,2.29,109.5,218,F2,F2+1.05);b.arc(wood,c,2.2,high,218,F2,F2+1.05)
 b.sector(wood,c,2.185,2.305,low,218,rail)
 b.wall(wood,p(2.2,low),p(2.27,low),F1,rail(low));b.wall(wood,p(2.2,218),p(2.29,218),F2,F2+1.05)
 b.arc(wood,c,.66,from+6,high,a=>rail(a)-.1,a=>rail(a)-.03);b.sector(wood,c,.6,.66,from+6,high,a=>rail(a)-.03)

 // 階段下の白い壁と階案内。手前に像を載せた円台。
 b.wall(white,under[1],under[0],F1,SOFFIT)
 {
  const [m,n]=[under[1],under[0]],l=Math.hypot(n[0]-m[0],n[1]-m[1]),t=[(n[0]-m[0])/l,(n[1]-m[1])/l],side=p(2.6,262)
  let v=[-t[1],t[0]];if((side[0]-m[0])*v[0]+(side[1]-m[1])*v[1]<0)v=[-v[0],-v[1]]
  const at=u=>[m[0]+t[0]*u+v[0]*.008,m[1]+t[1]*u+v[1]*.008]
  b.wall(paper,at(1.06),at(1.06+.74),.42,2.28,uv('guide'))
 }
 mascot(b)

 // 白い曲面壁。協賛板、昇降機の扉、右端の柱型。
 b.arc(white,c,3.9,219.8,290.1,F1,CEIL);b.wall(white,p(3.9,290.1),p(4.5,290.9),F1,CEIL);b.wall(white,E3,E4,F1,CEIL);b.wall(white,E2,E3,F1,CEIL)
 b.arc(paper,c,3.885,226.2,241.9,.74,2.27,uv('partners'),6)
 for(const y of [F1,F2]){
  b.arc(steel,c,3.88,264.4,273.4,y,y+2.1,null,2);b.arc(steel,c,3.88,273.6,282.6,y,y+2.1,null,2)
  b.arc(mat(0x6f7476,STEEL),c,3.872,263.3,264.4,y,y+2.17,null,1);b.arc(mat(0x6f7476,STEEL),c,3.872,282.6,283.7,y,y+2.17,null,1);b.arc(mat(0x6f7476,STEEL),c,3.872,263.3,283.7,y+2.1,y+2.17)
  b.arc(steel,c,3.875,285.6,287.1,y+.92,y+1.17,null,1);for(const h of [1.0,1.09]){const [x,z]=p(3.868,286.3);b.disc(mat(0xffc46b,GLOW),[x,y+h,z],.018,106.3,0,null,12)}
 }
 // 青い柱型と館名板。両階とも同じ位置に立つ。
 for(const [a,d,name] of [[P1,P2,'ground'],[P4,P3,'ground']]){
  b.wall(blue,a,d,F1,CEIL)
  const l=Math.hypot(d[0]-a[0],d[1]-a[1]),t=[(d[0]-a[0])/l,(d[1]-a[1])/l],k=[c[0]-(a[0]+d[0])/2,c[1]-(a[1]+d[1])/2],m=Math.hypot(...k),v=[k[0]/m*.02,k[1]/m*.02]
  const w=Math.min(.92,l-.08),h=w*1.84,e=(l-w)/2,at=u=>[a[0]+t[0]*u+v[0],a[1]+t[1]*u+v[1]]
  for(const [y,id] of [[F1,name],...(a===P1?[[F2,'upper']]:[])]){
   b.wall(paper,at(e),at(e+w),y+.36,y+.36+h,plate(id))
   for(const u of [e,e+w])b.wall(navy,[a[0]+t[0]*u,a[1]+t[1]*u],at(u),y+.36,y+.36+h)
   b.face(navy,[up([a[0]+t[0]*e,a[1]+t[1]*e],y+.36+h),up(at(e),y+.36+h),up(at(e+w),y+.36+h),up([a[0]+t[0]*(e+w),a[1]+t[1]*(e+w)],y+.36+h)])
  }
 }
 b.wall(blue,P1,q(3.5,261.7),F1,CEIL);b.wall(blue,P3,q(3.5,50),F1,CEIL)
 // 右奥の凹み。火災報知器、二本の旗、通用扉。
 for(const [y,h] of [[F1,SOFFIT],[F2,CEIL]]){b.wall(navy,P2,E1,y,h);b.wall(navy,E1,E2,y,h);const a=[E1[0]*.8+E2[0]*.2,E1[1]*.8+E2[1]*.2],d=[E1[0]*.12+E2[0]*.88,E1[1]*.12+E2[1]*.88],n=[(c[0]-a[0])*.003,(c[1]-a[1])*.003];b.wall(mat(0x2a2e33),[a[0]+n[0],a[1]+n[1]],[d[0]+n[0],d[1]+n[1]],y,y+2.05)}
 {
  const l=Math.hypot(E1[0]-P2[0],E1[1]-P2[1]),t=[(E1[0]-P2[0])/l,(E1[1]-P2[1])/l],z=p(4.9,212);let v=[-t[1],t[0]];if((z[0]-P2[0])*v[0]+(z[1]-P2[1])*v[1]<0)v=[-v[0],-v[1]]
  const at=(u,d)=>[P2[0]+t[0]*u+v[0]*d,P2[1]+t[1]*u+v[1]*d],ang=Math.atan2(t[1],t[0])*180/Math.PI
  const plateBox=(m,u,y,w,h,d)=>b.box(m,...at(u,d/2),y,w,h,d,ang)
  plateBox(mat(0xe9e9e4),.42,1.62,.34,.3,.1);plateBox(mat(0x55595c),.42,1.74,.22,.06,.105)
  plateBox(mat(0xe9e9e4),.32,.92,.24,.62,.09);{const r=at(.32,.096);b.disc(mat(0xc62a2e),[r[0],1.2,r[1]],.075,Math.atan2(v[1],v[0])*180/Math.PI,0)}
  for(const u of [.62,.92]){
   const [x,z]=at(u,.24);b.post(mat(0xb08a4a,WOOD),[x,z],F1,1.94,.013,.013,8);b.disc(mat(0xd0a24b),[x,1.96,z],.03,0,0,null,10);b.post(dark,[x,z],F1,F1+.05,.13,.1,14)
   // 垂れたモナコ国旗。上が赤、下が白のため、竿側が赤、外側が白に重なる。
   for(let i=0;i<7;i++){const f=j=>[x+t[0]*(.02+j*.034)+v[0]*.035*Math.sin(j*2.1),z+t[1]*(.02+j*.034)+v[1]*.035*Math.sin(j*2.1)],m=i<3?mat(0xd2183c,CLOTH,i):mat(0xf3f1ec,CLOTH,i);b.face(m,[up(f(i),.98+i*.028),up(f(i+1),.98+(i+1)*.028),up(f(i+1),1.86-i*.05),up(f(i),1.9-i*.05)])}
  }
 }
 // 中2階の赤い仕切り帯と、奥の「EXIT」の紙。
 {
  const a=p(4.16,206),d=p(3.86,218.6);for(const v of [a,d]){b.post(dark,v,F2,F2+.03,.15,.15,16);b.post(steel,v,F2,F2+.92,.022,.022,10)}
  b.wall(mat(0xc4262d),a,d,F2+.83,F2+.88)
  const m=[E1[0]*.42+E2[0]*.58,E1[1]*.42+E2[1]*.58],w=p(5.86,208.9),x=p(5.86,211.3);b.wall(paper,w,x,F2+1.28,F2+1.63,uv('paper'))
 }
 // 階段外壁に掛かる青い水彩調の掲示。
 b.arc(paper,c,2.292,188,163,1.02,1.88,uv('poster'),6);b.arc(paper,c,2.29,189,162,.99,1.91,null,6)

 // 丸柱。白はロビーの硝子沿い、青は半円室の吹抜け。
 for(const a of [84,49.4,12.4,-24.7,-60.7])b.lathe(white,p(4.33,a),[[.1,F1],[.1,CEIL]])
 b.lathe(blue,pillar,[[.14,F1],[.14,CEIL]])
 {const [x,z]=p(4.33,12.4),d=12.4+180,[r,n]=on([x,z],.103,d);b.wall(paper,on([r,n],.075,d-90),on([r,n],.075,d+90),1.28,1.4,uv('scan'))}

 // 中2階の縁。ロビー側は白い腰壁、半円室側は青い縁に金属の手すり。
 parapet(b,southLine,SOFFIT,F2+1.05,.09,white);parapet(b,[p(4.46,291.4),...northLine,p(.6,308)],SOFFIT,F2+1.05,.09,white)
 b.arc(blue,c,4.45,113.5,191.5,SOFFIT,F2+.1);b.arc(blue,c,4.36,117.5,191.5,F2,F2+.1);b.sector(blue,c,4.36,4.45,117.5,191.5,F2+.1)
 const metal=mat(0x32363a,STEEL)
 for(let a=119;a<=191;a+=8)b.box(metal,...p(4.405,a),F2+.1,.014,.92,.05,a+90)
 for(const y of [.24,.4,.56,.72,.88]){b.arc(metal,c,4.398,118.6,191,F2+y,F2+y+.016);b.arc(metal,c,4.412,118.6,191,F2+y,F2+y+.016)}
 b.sector(metal,c,4.375,4.435,118,191.4,F2+1.05);b.arc(metal,c,4.435,118,191.4,F2+1.015,F2+1.05);b.arc(metal,c,4.375,118,191.4,F2+1.015,F2+1.05)
 b.arc(blue,c,4.45,113,191.5,FILM-.02,CEIL);

 room(b)
 for(const at of scopes)scope(b,at)
 // 待ち時間の札と、出口上の緑の表示。
 {
  const v=p(2.62,3);b.post(dark,v,F1,F1+.025,.14,.14,16);b.post(steel,v,F1,1.05,.014,.014,8)
  const a=on(v,.17,93),d=on(v,.17,-87);b.wall(paper,d,a,1.05,1.22,uv('wait'));const f=[Math.cos(3*Math.PI/180)*-.008,Math.sin(3*Math.PI/180)*-.008];b.wall(dark,[d[0]+f[0],d[1]+f[1]],[a[0]+f[0],a[1]+f[1]],1.04,1.23)
 }
 {const a=p(4.28,70.6),d=p(4.28,76.6);b.wall(lit,a,d,2.38,2.6,uv('exit'));for(const v of [p(4.3,71.4),p(4.3,75.8)])b.post(steel,v,2.6,2.72,.008,.008,6)}

 // 硝子。既存の不透明な写真面と同じ折点で、出入口だけを空ける。
 const bend=[-69.1,-61.3,-43.2,-25.2,-7.3,10.7,28.5,46.3,64.6,82.6,100.9],clear=mat(0xffffff,MATTE)
 for(let i=1;i<bend.length;i++){
  const a=p(4.5,bend[i-1]),d=p(4.5,bend[i]),between=t=>[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t]
  g.wall(clear,a,d,2.99,5.17)
  if(i===3){g.wall(clear,between(.7),d,-.03,2.72);continue}
  if(i===9){g.wall(clear,a,between(.13),-.03,2.72);g.wall(clear,between(.87),d,-.03,2.72);g.wall(clear,between(.13),between(.87),2.34,2.72)
   for(const t of [.13,.87]){const v=between(t);b.post(steel,v,F1,2.72,.024,.024,8)}
   const m=between(.13),e=between(.87);b.rod(steel,up(m,2.34),up(e,2.34),.022,.022,8)
   // 開いた硝子扉は、ラボへ向かう動線の反対側（東）へ寄せる。
   const h=[m[0]+leave.n[0]*.98,m[1]+leave.n[1]*.98];g.wall(clear,m,h,.05,2.3);b.rod(steel,up([h[0]-leave.n[0]*.12,h[1]-leave.n[1]*.12],.82),up([h[0]-leave.n[0]*.12,h[1]-leave.n[1]*.12],1.52),.014,.014,8);b.rod(steel,up(m,.05),up(h,.05),.02,.02,6);b.rod(steel,up(m,2.3),up(h,2.3),.02,.02,6)
   continue}
  g.wall(clear,a,d,-.03,2.72)
 }
 const mesh=b.finish('主棟の内装',material,parent),pane=g.finish('主棟の硝子',glass,parent);if(pane)pane.renderOrder=3
 return {mesh,pane}
}

function parapet(b,line,y,h,w,m){
 const side=k=>line.map((v,i)=>{const a=line[Math.max(0,i-1)],d=line[Math.min(line.length-1,i+1)],l=Math.hypot(d[0]-a[0],d[1]-a[1])||1;return [v[0]-(d[1]-a[1])/l*k,v[1]+(d[0]-a[0])/l*k]})
 const l=side(-w/2),r=side(w/2)
 for(let i=1;i<line.length;i++){b.wall(m,l[i-1],l[i],y,h);b.wall(m,r[i-1],r[i],y,h);b.face(m,[up(l[i-1],h),up(l[i],h),up(r[i],h),up(r[i-1],h)])}
 for(const i of [0,line.length-1])b.wall(m,l[i],r[i],y,h)
}

// 半円の体験室。溝へ手を入れる黒い台、七つの画面と八枚の俳句、七面の縦窓。
function room(b){
 const a=50,d=261.7,strip=mat(0x5f7f9e,SATIN),deep=mat(0x174a86),ink=mat(0x07080c,SATIN)
 b.lathe([mat(0x0d1118,SATIN),mat(0x24568a,SATIN),ink,mat(0x05070b,TROUGH),mat(0x05070b,TROUGH),mat(0x04060a,TROUGH),mat(0x2c6397,SATIN),ink,ink],o,
  [[3.22,F1],[3.22,.86],[3.16,.93],[3.21,.93],[3.24,.7],[3.47,.72],[3.5,1.1],[3.43,1.2],[3.46,1.2],[3.46,1.7]],a,d)
 // 溝の奥の細い灯り。
 b.arc(mat(0x0b5f73,GLOW),o,3.485,a+2,d-2,1.045,1.055)
 for(let i=0;i<7;i++)b.arc({c:[1.75,1.75,1.8],k:MATTE,v:0},o,3.44,67.82+i*26.7,86.98+i*26.7,1.21,1.68,uv('reel'+i),6)
 // 並び順は映像で確認。全句を読めた三枚は、桜・網・花びら・水の画面の脇に置く。
 ;[3,1,4,5,6,2,0,7].forEach((n,i)=>{const m=64.05+i*26.7;b.arc({c:[1.12,1.12,1.12],k:MATTE,v:0},o,3.425,Math.max(a,m-2.1),Math.min(d,m+2.1),1.205,1.695,uv('haiku'+n),2)})
 b.lathe([strip,deep,deep,mat(0x1b4f83)],o,[[3.44,1.7],[3.2,1.8],[3.08,1.86],[3.08,2.03],[3.16,2.07]],a,d)
 for(let t=a+4;t<d;t+=9.8){const [x,z]=on(o,3.27,t);b.disc(mat(0x3b4650,STEEL),[x,1.772,z],.012,t+180,-60,null,8)}
 for(let t=a+5.5;t<d-3;t+=6.45){const [x,z]=on(o,3.076,t);b.disc(mat(0x3f86dd,GLOW),[x,1.945,z],.03,t+180,0,null,16)}
 b.arc(mat(0x2a6ea6,WATER),o,3.16,a,d,2.07,4.58)
 b.lathe([black,black,black],o,[[3.16,4.58],[3.05,4.68],[3.05,FILM],[3.17,FILM]],a,d)
 for(let i=0;i<7;i++){
  const m=77.4+i*26.7,h=9.8,e=11
  b.arc(mat(0xffffff,LED),o,3.12,m-h,m+h,2.12,4.59,null,5)
  for(const s of [-1,1]){b.arc(frame,o,3.045,m+s*h,m+s*e,2.05,4.65,null,1);b.wall(frame,q(3.045,m+s*h),q(3.12,m+s*h),2.12,4.59);b.wall(frame,q(3.045,m+s*e),q(3.16,m+s*e),2.05,4.65)}
  for(const [y,z] of [[2.05,2.12],[4.59,4.65]])b.arc(frame,o,3.045,m-h,m+h,y,z,null,5)
  b.sector(frame,o,3.045,3.12,m-h,m+h,2.12,5);b.sector(frame,o,3.045,3.12,m-h,m+h,4.59,5);b.sector(frame,o,3.045,3.16,m-e,m+e,2.05,5)
  // 窓の間を照らす小さな上向き器具。
  const [x,z]=q(3.06,m+13.35);if(i<6){b.post(black,[x,z],4.42,4.56,.025,.025,10);b.disc(mat(0xbfe4ff,GLOW,.3),[x,4.418,z],.02,0,90,null,10)}
 }
 b.poly(mat(0xffffff,MEMBRANE),[...span(t=>q(3.17,t),50,261.7,5),P1,...span(t=>p(4.46,t),190.5,121,4),P3],FILM)
}

// 出迎えの像。麦わら帽、赤い髪、白い上着、黒い前掛け、赤いスカートの配色だけを簡略な立体で置く。
function mascot(b){
 // 顔は入口から入る人の側、会場角度の−48度へ向ける。
 const k=Math.cos(-48*Math.PI/180),n=Math.sin(-48*Math.PI/180)
 b.frame(([u,y,v])=>[figure[0]-n*u-k*v,y,figure[1]+k*u-n*v])
 const [x,z]=[0,0],l=(m,r)=>b.lathe(m,[x,z],r,0,360,18)
 l([white,white],[[.31,F1],[.31,.1],[0,.1]])
 for(const s of [-.075,.075])b.rod(mat(0xf0c9ad),[x+s,.1,z],[x+s,.52,z],.036,.045,10)
 for(const s of [-.075,.075])b.box(mat(0x2a2422),x+s,z-.03,.1,.075,.07,.16,0)
 l([mat(0xc42a35,CLOTH),mat(0xc42a35,CLOTH)],[[.25,.46],[.17,.66],[.11,.82]])
 l([mat(0xf3f1ec),mat(0xf3f1ec),mat(0xf0c9ad)],[[.11,.82],[.135,1.02],[.07,1.13],[.05,1.17]])
 b.box(mat(0x22252b,CLOTH),x,z-.115,.8,.17,.25,.03,0)
 for(const s of [-1,1]){b.rod(mat(0xf3f1ec),[x+s*.12,1.07,z],[x+s*.24,.86,z-.05],.045,.05,10);b.rod(mat(0xf0c9ad),[x+s*.24,.86,z-.05],[x+s*.27,.78,z-.08],.028,.03,8)}
 // 頭は体に対して大きめ。首から上だけ1.2倍にする。
 const big=([u,y,v])=>[u*1.2,1.15+(y-1.15)*1.2,v*1.2];b.frame(q=>{const [u,y,v]=big(q);return [figure[0]-n*u-k*v,y,figure[1]+k*u-n*v]})
 l([mat(0xf0c9ad),mat(0xf0c9ad),mat(0xf0c9ad),mat(0xf0c9ad)],[[.04,1.15],[.15,1.22],[.185,1.35],[.17,1.49],[.06,1.58]])
 const hair=mat(0x8e3328)
 b.lathe(hair,[x,z+.02],[[.17,1.02],[.225,1.2],[.225,1.42],[.18,1.56],[.02,1.62]],20,160,12);b.lathe(hair,[x,z+.02],[[.195,1.4],[.19,1.52],[.02,1.62]],160,380,14)
 for(const s of [-1,1]){const [u,v]=[x+s*.066,z-.176];b.disc(mat(0xf8f8f6),[u,1.37,v],.042,-90+s*-18,0,null,16);b.disc(mat(0x2a86bb),[u+s*.002,1.367,v-.006],.028,-90+s*-18,0,null,14);b.disc(mat(0x111316),[u+s*.003,1.367,v-.011],.013,-90+s*-18,0,null,10)}
 b.rod(mat(0xb04a4a),[x-.028,1.275,z-.176],[x+.028,1.275,z-.176],.005,.005,6)
 const straw=mat(0xd9bd7d,CLOTH,2);l([straw,straw,straw,straw],[[.33,1.53],[.335,1.55],[.19,1.58],[.17,1.7],[0,1.73]]);b.lathe(mat(0xa9322f),[x,z],[[.193,1.585],[.182,1.625]],0,360,18)
 b.frame(null)
}

// 中2階の観測器。黒い円台、銀の柱、角丸の銀枠、手前の双眼部と光る内縁。
function scope(b,[x,z]){
 const [,a]=polar(c,x,z),out=[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)],t=[-out[1],out[0]],y=F2
 b.lathe([black,black,black],[x,z],[[.3,y],[.3,y+.045],[.27,y+.06],[0,y+.06]],0,360,28)
 b.lathe([steel,steel],[x,z],[[.075,y+.06],[.055,y+.14],[.055,y+1.12]],0,360,18)
 const at=(u,v,h)=>[x+t[0]*u+out[0]*v,y+h,z+t[1]*u+out[1]*v]
 // 角丸の枠を前後二面と側面で作る。
 const round=(w,h,r)=>{const l=[];for(const [m,n,s] of [[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180],[w/2-r,-h/2+r,270]])for(let i=0;i<=5;i++){const f=(s+i*18)*Math.PI/180;l.push([m+r*Math.cos(f),n+r*Math.sin(f)])}return l}
 const outer=round(.52,.4,.12),inner=round(.4,.28,.08),n=outer.length,mid=1.36
 for(let i=0;i<n;i++){const j=(i+1)%n
  for(const v of [-.11,.11])b.face(steel,[at(outer[i][0],v,mid+outer[i][1]),at(outer[j][0],v,mid+outer[j][1]),at(inner[j][0],v,mid+inner[j][1]),at(inner[i][0],v,mid+inner[i][1])])
  b.face(steel,[at(outer[i][0],-.11,mid+outer[i][1]),at(outer[j][0],-.11,mid+outer[j][1]),at(outer[j][0],.11,mid+outer[j][1]),at(outer[i][0],.11,mid+outer[i][1])])
  b.face(mat(0xe8f6ff,GLOW,.1),[at(inner[i][0],-.1,mid+inner[i][1]),at(inner[j][0],-.1,mid+inner[j][1]),at(inner[j][0],.1,mid+inner[j][1]),at(inner[i][0],.1,mid+inner[i][1])])
 }
 const block=(m,u0,u1,v0,v1,h0,h1)=>{const k=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(let i=0;i<4;i++){const f=k[i],e=k[(i+1)%4];b.face(m,[at(...f,h0),at(...e,h0),at(...e,h1),at(...f,h1)])}for(const h of [h0,h1])b.face(m,k.map(v=>at(...v,h)))}
 block(dark,-.17,.17,-.07,.13,mid-.1,mid+.1);for(const u of [-.045,.045])block(steel,u-.018,u+.018,-.03,.03,mid-.15,mid-.1)
 // 接眼部は芯の側。奥にモナコの港の画面。
 const yaw=a+180
 for(const u of [-.066,.066]){b.rod(black,at(u,-.07,mid),at(u,-.17,mid),.046,.052,18,false);b.disc(steel,at(u,-.171,mid),.053,yaw,0,null,20,.036);b.disc(lit,at(u,-.13,mid),.037,yaw,0,uv('scope'),20)}
 // 側面の丸穴。
 for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.disc(mat(0x3a3f43),at(s*.262,-.06+i*.06,mid-.09+j*.06),.013,Math.atan2(t[1]*s,t[0]*s)*180/Math.PI,0,null,8)
}

const local=(d,x,z)=>{const u=x-d.at[0],v=z-d.at[1];return [u*d.t[0]+v*d.t[1],u*d.n[0]+v*d.n[1]]}
// 歩ける床。数値は床高、falseは壁や展示物、undefinedは館の外。
export function groundMain(x,z,eyeY=F1+1.67){
 const [r,a]=polar(c,x,z),[d,w]=polar(o,x,z)
 if(r>7&&d>4.2)return
 // 出入口。外側は既存の屋外の床へ渡す。
 let [u,v]=local(enter,x,z);if(Math.abs(u)<.26&&v>-.75&&v<1.05)return v<.12?F1:0;if(Math.abs(u)<1.1&&v>=.3&&v<1.05)return Math.abs(u)<.8?0:undefined
 ;[u,v]=local(leave,x,z);if(Math.abs(u)<.34&&v>-.75&&v<1.35)return v<.12?F1:0
 if(u>.34&&u<.72&&v>-.1&&v<1.2)return false
 const alcove=a>204.6&&a<220.6&&r<6.05
 const room=w>49&&w<262.5
 if(r>4.75&&!alcove&&!(room&&d<4.15))return
 const list=[],e=wrap(a-from+9.5)
 // 階段は手すり壁の内側だけ。登り口の手前は1階の床。
 if(r>1.05&&r<2.06&&e>=9.5&&e<9.5+turn)list.push(F1+rise*(Math.floor((e-9.5)/(turn/steps))+1))
 if(ground(x,z,r,a,d,w,e))list.push(F1)
 if(upper(x,z,r,a))list.push(F2)
 const feet=eyeY-1.67
 let best=null
 for(const y of list)if(y<=feet+.3&&(best===null||y>best))best=y
 // 足元と階が違う床しかない場所は、展示物や吹抜けとして止める。
 return best===null||feet-best>.62?false:best
}
function ground(x,z,r,a,d,w,e){
 if(r<.78)return false
 if(e<9.5+turn&&e>=9.5&&r<2.06)return false
 if(e<231.6&&r>=2.06&&r<2.47)return false
 if(away(x,z,...under)<.2||Math.hypot(x-figure[0],z-figure[1])<.48)return false
 if(Math.hypot(x-pillar[0],z-pillar[1])<.32)return false
 for(const [m,n] of [[P4,P3],[P3,S],[P1,N],[P1,P2],[E3,E4],[p(3.9,290.1),p(4.5,290.9)],[p(2.2,from-9.5),p(2.3,from-9.5)]])if(away(x,z,m,n)<.22)return false
 const s=p(2.62,3);if(Math.hypot(x-s[0],z-s[1])<.24)return false
 if(w>49&&w<262.5&&d<3)return r>2.4&&d<2.96
 if(a>=219.8&&a<291)return r<3.66
 if(a>=204.8&&a<219.8)return r<4
 if(a>=101.7&&a<204.8)return r<4.4
 for(const t of [84,49.4,12.4,-24.7,-60.7]){const m=p(4.33,t);if(Math.hypot(x-m[0],z-m[1])<.27)return false}
 return r<4.22
}
function upper(x,z,r,a){
 if(!within(x,z,mezz)||(a>208&&a<222&&r>2.02&&r<2.5))return false
 for(let i=0,j=mezz.length-1;i<mezz.length;j=i++){
  // 階段の降り口だけは縁に寄せず、そのまま渡す。
  const m=polar(c,...mezz[i]),n=polar(c,...mezz[j]);if(Math.abs(m[1]-209.3)<.2&&Math.abs(n[1]-209.3)<.2)continue
  if(away(x,z,mezz[i],mezz[j])<.2)return false
 }
 for(const s of scopes)if(Math.hypot(x-s[0],z-s[1])<.45)return false
 if(Math.hypot(x-pillar[0],z-pillar[1])<.32)return false
 return !(a>205&&a<220&&r>3.85)
}
