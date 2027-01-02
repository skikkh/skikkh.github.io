// 「未来につなぐ自販機」の一角。自販機4台、蓄電池の箱、太陽光パネルの屋根、給水機、コンクリートの台。
// 位置と寸法は公式VR 412・413 の角を、隣のごみ箱の列と一緒に解いた値。並びと裏は 375・376・414 で確かめ、箱の表示は2025年2月の取材写真（別のカメラ）と見比べた。根拠と未確認は統合.md
// 局所座標: 正面の左下の床が原点、x=正面から見て右、y=上、z=手前。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
import {pad,town,skin,PAPER} from './ext-common-q-future-art.js'
export const W=1.15,D=.725,BASE=.17,TOP=1.985,BODY=TOP-BASE
const TAU=Math.PI*2,WHITE=0xeef0f1,DARK=0x171b20,INK=0x30363b,METAL=0x9ea5aa,CONCRETE=0xa3a39e
// [種類, 正面の左下の角のX,Z, 向き(rad、東から南へ)]
export const machines=[['town',-72.500,-96.675,-1.652],['town',-72.877,-98.092,-1.498],['town',-68.850,-97.218,-1.639],['skin',-67.237,-97.534,-.132]]
export const battery=[-70.777,-98.013,1.3825],tap=[-67.282,-99.321,1.436],pair=[-68.621,-98.619,-1.672]   // 給水機1台と、給水機と洗浄機の組。形は vending.js
export const roof=[-73.310,-96.490,-69.730,-97.010]   // 南の軒の西端と東端
const B={w:1.1,d:.75,b:.16,t:1.97}

function solid(){
  const pos=[],col=[]
  const tri=(a,b,c,hex)=>{for(const p of [a,b,c]){pos.push(...p);col.push(hex>>16,hex>>8&255,hex&255)}}
  const quad=(a,b,c,d,hex)=>{tri(a,b,c,hex);tri(a,c,d,hex)}
  const box=(x0,x1,y0,y1,z0,z1,hex)=>{
    quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],hex);quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],hex)
    quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],hex);quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],hex)
    quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],hex);quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],hex)
  }
  // 2点を結ぶ角材。横幅 a、縦幅 b
  const bar=(p,q,a,b,hex,up=[0,1,0])=>{
    const P=new T.Vector3(...p),Q=new T.Vector3(...q),d=Q.clone().sub(P).normalize(),s=new T.Vector3().crossVectors(d,new T.Vector3(...up)).normalize(),u=new T.Vector3().crossVectors(s,d)
    const at=(c,i,j)=>c.clone().addScaledVector(s,i*a/2).addScaledVector(u,j*b/2).toArray(),E=[[-1,-1],[1,-1],[1,1],[-1,1]]
    for(let i=0;i<4;i++){const m=E[i],n=E[(i+1)%4];quad(at(P,...m),at(P,...n),at(Q,...n),at(Q,...m),hex)}
    quad(...E.map(e=>at(P,...e)).reverse(),hex);quad(...E.map(e=>at(Q,...e)),hex)
  }
  // 立てた回転体（缶とボトル）。r と高さの折れ線
  const lathe=(x,y,z,rings,n)=>{for(let k=1;k<rings.length;k++){const [r0,h0]=rings[k-1],[r1,h1,hex]=rings[k];for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n,p=(r,h,t)=>[x+r*Math.sin(t),y+h,z+r*Math.cos(t)];quad(p(r0,h0,a),p(r0,h0,b),p(r1,h1,b),p(r1,h1,a),hex)}}}
  // 前を向いた円板
  const disc=(x,y,z,a,b,hex,n=12)=>{for(let i=0;i<n;i++){const s=i*TAU/n,t=(i+1)*TAU/n;tri([x,y,z],[x+a*Math.cos(s),y+b*Math.sin(s),z],[x+a*Math.cos(t),y+b*Math.sin(t),z],hex)}}
  return {tri,quad,box,bar,lathe,disc,done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true));g.computeVertexNormals();return g}}
}
// 面に描いた絵(mm)を、面の左上と右・下の向きで立体の中へ置く
const lay=(s,p,o,right,skip=()=>false)=>{for(const [a,b,c,hex]of p.out){if(skip([a,b,c]))continue;const f=([x,y])=>[o[0]+right[0]*x/1000,o[1]-y/1000,o[2]+right[1]*x/1000];s.tri(f(a),f(b),f(c),hex)}}
// 正面の開口(mm)。窓と取り出し口
const WINDOW=[88,962,100,902],TRAY=[266,858,1318,1498]
const X=mm=>mm/1000,Y=mm=>TOP-mm/1000
const blocks=(s,w,d)=>{for(const [a,b]of [[-.02,.52],[w-.52,w+.02]]){s.box(a,b,0,.125,-d-.04,.21,CONCRETE);for(const x of [a+.13,b-.13])s.box(x-.03,x+.03,.1251,.127,.12,.18,0x7d7d79)}for(const x of [.1,w-.1])for(const z of [-.08,-d+.08]){s.box(x-.035,x+.035,.125,.14,z-.035,z+.035,METAL);s.box(x-.012,x+.012,.14,.175,z-.012,z+.012,METAL)}}

function cabinet(back){
  const s=solid(),q=(x0,x1,y0,y1,z,hex)=>s.quad([X(x0),Y(y1),z],[X(x1),Y(y1),z],[X(x1),Y(y0),z],[X(x0),Y(y0),z],hex),H=BODY*1000,M=W*1000
  // 外箱
  s.quad([0,BASE,-D],[0,BASE,0],[0,TOP,0],[0,TOP,-D],WHITE);s.quad([W,BASE,0],[W,BASE,-D],[W,TOP,-D],[W,TOP,0],WHITE)
  s.quad([W,BASE,-D],[0,BASE,-D],[0,TOP,-D],[W,TOP,-D],WHITE);s.quad([0,TOP,0],[W,TOP,0],[W,TOP,-D],[0,TOP,-D],WHITE);s.quad([0,BASE,-D],[W,BASE,-D],[W,BASE,0],[0,BASE,0],DARK)
  // 正面の板。窓と取り出し口は本当にくぼませる
  const [a,b,c,d]=WINDOW,[e,f,g,h]=TRAY
  q(0,M,0,c,0,WHITE);q(0,a,c,d,0,WHITE);q(b,M,c,d,0,WHITE);q(0,M,d,g,0,WHITE);q(0,e,g,h,0,WHITE);q(f,M,g,h,0,WHITE);q(0,M,h,H,0,WHITE)
  const well=(s,x0,x1,y0,y1,z,side,rear)=>{const [l,r,t,u]=[X(x0),X(x1),Y(y0),Y(y1)];s.quad([l,u,0],[l,u,z],[l,t,z],[l,t,0],side);s.quad([r,u,z],[r,u,0],[r,t,0],[r,t,z],side);s.quad([l,t,z],[r,t,z],[r,t,0],[l,t,0],side);s.quad([l,u,0],[r,u,0],[r,u,z],[l,u,z],side);s.quad([l,u,z],[r,u,z],[r,t,z],[l,t,z],rear)}
  well(s,e,f,g,h,-.12,0x20242a,0x14171b)
  // 窓の内側は照明で光る
  const lit=solid();well(lit,a,b,c,d,-.15,0xe2e6e8,0xa58f80);lit.box(X(a+40),X(b-60),Y(c+14),Y(c+2),-.14,-.02,0xffffff)
  // 取り出し口の斜めの受け板とふた
  s.quad([X(e),Y(h),-.005],[X(f),Y(h),-.005],[X(f),Y(h-70),-.05],[X(e),Y(h-70),-.05],0x3b4048);s.quad([X(e),Y(h-70),-.012],[X(f),Y(h-70),-.012],[X(f),Y(g),-.03],[X(e),Y(g),-.03],0x23272d)
  // 棚3段。押しボタンの帯が手前へ出る
  for(const y of [348,633,915]){const lo=Math.min(y+22,d+16);s.box(X(a+16),X(b-8),Y(lo),Y(y-22),-.15,.012,0xe3e6e8);lit.box(X(a+30),X(b-40),Y(y-24),Y(y-36),-.075,-.004,0x1a78c0)}
  // 支払いの機械
  s.box(X(695),X(797),Y(1012),Y(972),0,.008,0x15181c);s.box(X(700),X(836),Y(1186),Y(1062),0,.05,0x24282d);s.box(X(712),X(826),Y(1130),Y(1074),.05,.052,0x101418);s.box(X(712),X(826),Y(1180),Y(1146),.05,.053,0xa9aca6)
  s.box(X(950),X(1112),Y(1068),Y(966),0,.024,0x1a1c1f);s.disc(X(1078),Y(1004),.0245,.034,.034,0x3b3f44,16);s.disc(X(1078),Y(1004),.025,.024,.024,0x878d91,16);s.bar([X(975),Y(1036),.03],[X(1040),Y(1012),.03],.012,.024,0xe58a2c,[0,0,1])
  s.box(X(1086),X(1124),Y(862),Y(788),0,.012,METAL);s.disc(X(1105),Y(815),.0125,.012,.012,INK,12)
  // 裾の通気の並びと、扉の下の継ぎ目
  for(let i=0;i<34;i++){const u=i/33*2-1,x=350+i*16.2,h=26*(1-u*u)+6;q(x,x+8,1796-h,1800,.0012,INK)}
  q(0,M,1801,1806,.0012,0x4a5055)
  if(back==='grille'){                                                                           // 背面の下の放熱口
    s.box(X(M-805),X(M-165),Y(1795),Y(1545),-D-.02,-D,0x3b4249)
    for(let i=0;i<14;i++){const y=1572+i*15.5;s.quad([X(M-232),Y(y+8),-D-.0207],[X(M-738),Y(y+8),-D-.0207],[X(M-738),Y(y),-D-.0207],[X(M-232),Y(y),-D-.0207],0x0e1114)}
  }
  blocks(s,W,D)
  return {body:s.done(),lit:lit.done()}
}
// 窓の中の見本。銘柄の字は描かず、写真で読めた色の帯だけ
const GOODS={
  water:[.027,[[1,0],[1,.05,0xdfe4e7],[1,.115,0xe8ecee],[1,.135,0x1a78c4],[1,.15,0x2f8fd0],[.92,.155,0xcfe0ea],[.92,.2,0xc4d5df],[.5,.218,0xdfe6ea],[.5,.232,0xeef1f3],[0,.232,0xeef1f3]]],
  tea:[.026,[[1,0],[1,.06,0x3f8b4f],[1,.10,0xe6ebe2],[1,.13,0x8d9591],[1,.165,0xe4e8e5],[.9,.18,0xc8564c],[.45,.195,0xe8ece8],[0,.197,0xe8ece8]]],
  small:[.029,[[1,0],[1,.016,0x2b86c8],[1,.085,0xe6ecf1],[.95,.1,0xe9eef2],[.62,.115,0xc92235],[.62,.142,0xc92235],[0,.143,0xc92235]]],
  brown:[.027,[[1,0],[1,.07,0xb4552c],[1,.09,0xe6e2da],[1,.15,0xc9c6c0],[1,.175,0xb8602f],[.92,.185,0x9fb4c0],[.92,.205,0xb9c6cd],[0,.207,0xb9c6cd]]],
  blue:[.027,[[1,0],[1,.05,0x2c7fc4],[1,.12,0xe4ebf0],[1,.165,0x2c7fc4],[.9,.18,0xd3e2ec],[.9,.19,0xc3ccd2],[0,.191,0xc3ccd2]]]
}
const RACK={town:['wwwwwwwwwwww','wwwttt______','wwwtttssssss'],amber:['bbbbbbbbbbbb','bbbccc______','bbbcccssssss']},CODE={w:'water',t:'tea',s:'small',b:'brown',c:'blue'}
function display(rack){
  const s=solid()
  for(const [j,y]of [326,611,893].entries())for(let i=0;i<12;i++){
    const k=RACK[rack][j][i],x=X(130+i*68.6)
    if(k!=='_'){const [r,rings]=GOODS[CODE[k]];s.lathe(x+.008,Y(y),-.055,rings.map(([a,h,c])=>[a*r,h,c]),8)}
    s.disc(X(165+i*68.5),Y(y+22),.0125,.023,.0145,0x2b3036,14);s.disc(X(165+i*68.5),Y(y+22),.013,.019,.0115,0x0d1117,14)
  }
  return s.done()
}
// 正面の掲示と窓の中の札。読めた字だけ
function notices(p){
  const G=0x178a4d,Y1=0xe9cf3e,P=PAPER,B4=(x0,x1,y0,y1,h)=>p.poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],h)
  B4(114,496,1006,1286,G);B4(370,494,1010,1056,Y1);p.text('国内初！',432,1044,30,0x2f4a24,700,112)
  p.text('食べたCO₂を',130,1055,39,P,700,220,0);p.text('未来の資源に使います',130,1098,37,P,700,345,0);p.text('Absorb CO₂ today,',305,1131,21,P,400,220);p.text('generate resources for tomorrow',305,1156,21,P,400,345)
  p.poly(p.curve([[134,1204],[190,1204],[212,1240],[208,1268],[160,1272],[134,1244]]),0xc9d06a);p.poly(p.ellipse(415,1222,46,46),P)
  B4(548,690,1056,1172,0xe2e5e6);B4(110,205,1662,1700,0xd3d6d7);B4(110,205,1702,1780,0x9ea3a5)   // 価格の札と銘板は字が読めないので地だけ
}
const HIDDEN=[WINDOW,TRAY,[114,496,1006,1286],[700,797,972,1012],[701,836,1062,1186],[950,1112,966,1068]]
const covered=t=>HIDDEN.some(([a,b,c,d])=>t.every(([x,y])=>x>=a&&x<=b&&y>=c&&y<=d))
// 開口にかかる三角は細かく割って、開口の中だけ捨てる
function trim(p){
  const out=[]
  const go=(a,b,c,hex,n)=>{
    const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1])
    const hit=[WINDOW,TRAY].find(([l,r,t,u])=>x1>l+.01&&x0<r-.01&&y1>t+.01&&y0<u-.01)
    if(!hit){out.push([a,b,c,hex]);return}
    let q=[a,b,c]
    for(const [k,lim,s]of [[0,hit[0],1],[0,hit[1],-1],[1,hit[2],1],[1,hit[3],-1]]){          // 開口の4辺の外側を順に切り出す
      const inn=[],ext=[]
      for(let i=0;i<q.length;i++){const m=q[i],e=q[(i+1)%q.length],d=(m[k]-lim)*s,f=(e[k]-lim)*s;(d>=0?inn:ext).push(m);if(d*f<0){const t=d/(d-f),v=[m[0]+(e[0]-m[0])*t,m[1]+(e[1]-m[1])*t];inn.push(v);ext.push(v)}}
      if(n<4)for(let i=2;i<ext.length;i++)go(ext[0],ext[i-1],ext[i],hex,n+1)
      q=inn;if(q.length<3)break
    }
  }
  for(const [a,b,c,hex]of p.out)if(!covered([a,b,c]))go(a,b,c,hex,0)
  return {out}
}
function machineArt(kind){
  const s=solid(),e=.0006,w=W*1000,d=D*1000,h=BODY*1000
  const side=(p,o,r)=>lay(s,p,o,r)
  if(kind==='town'){
    side(town('left',d,h),[-e,TOP,-D],[0,1]);side(town('back',w,h),[W,TOP,-D-e],[-1,0]);lay(s,trim(town('front',w,h)),[0,TOP,e],[1,0])
  }else{
    side(skin('left',d,h),[-e,TOP,-D],[0,1]);side(skin('right',d,h),[W+e,TOP,0],[0,-1]);lay(s,trim(skin('front',w,h)),[0,TOP,e],[1,0])
  }
  const n=pad(w,h);notices(n);lay(s,n,[0,TOP,e],[1,0])
  // 窓の中の札（奥の板の手前）
  const r=pad(w,h),G=0x1d8b50
  if(kind==='town')r.poly(r.curve([[672,590],[672,450],[690,405],[720,396],[750,405],[772,450],[772,590]],6),G)
  else r.poly([[470,436],[866,436],[866,592],[520,592]],G)
  r.poly([[520,676],[895,676],[895,740],[520,740]],0xe2e5e6);r.poly([[836,684],[872,684],[872,722],[836,722]],0x9aa0a2)
  const inner=solid();lay(inner,r,[0,TOP,-.1],[1,0])
  return {art:s.done(),inner:inner.done()}
}

// ---- 蓄電池の箱
const ORANGE=0xdf9424,BLUE=0x0a90d4,BROWN=0xc9552f,HEAD=0x0b7f4a,NAVY=0x1a4798
const mixHex=(a,b,t)=>[16,8,0].reduce((n,k)=>n|Math.round((a>>k&255)+((b>>k&255)-(a>>k&255))*t)<<k,0)
const rounded=(x0,x1,y0,y1,r)=>{const p=[];for(const [cx,cy,a]of [[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=5;i++){const t=(a+i/5)*Math.PI/2;p.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return p}
const patent=(p,x,y)=>{p.text('特許出願中',x,y+42,31,PAPER,700,150);p.text('Patent Pending',x,y+70,19,PAPER,700,150)}
function batteryFront(p){
  const P=PAPER,rect=(a,b,c,d,h)=>p.poly([[a,c],[b,c],[b,d],[a,d]],h)
  // 右向きの帯、左向きの矢印。色は端へ向かって変わる
  const band=(x0,x1,y0,y1,a,b,n=10)=>{for(let i=0;i<n;i++)rect(x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n,y0,y1,mixHex(a,b,i/(n-1)))}
  const chev=(x,y,h,w)=>p.poly([[x+w,y],[x,y+h/2],[x+w,y+h],[x+w+13,y+h],[x+13,y+h/2],[x+w+13,y]],P)
  p.poly(rounded(56,1028,24,212,90),HEAD);p.line(rounded(66,1018,34,202,80),5,P,true)
  p.text('未来につなぐ自販機',542,110,76,P,700,640);p.text('Vending Machine : A link to the future',542,153,39,P,700,640)
  band(883,1100,400,515,ORANGE,0xe8c93a);band(90,275,400,515,0xb9b83a,ORANGE);p.poly([[8,457],[92,330],[92,585]],0x8fae3a);for(let i=0;i<4;i++){chev(935+i*38,408,99,26);if(i<3)chev(120+i*38,408,99,26)}
  p.poly(rounded(215,905,248,658,26),ORANGE);p.poly(rounded(258,862,282,624,8),0x14181d);rect(500,630,655,680,ORANGE)
  p.poly(rounded(82,1000,676,846,22),ORANGE);p.text('この自販機は自然エネルギーも利用して稼働しています。',570,742,36,P,700,800);p.text('This vending machine is mostly powered by natural energy.',570,783,33,P,700,800)
  for(let i=0;i<12;i++)rect(508,626,846+i*20,866.5+i*20,mixHex(ORANGE,BLUE,i/11));for(let i=0;i<5;i++)p.poly([[508,872+i*38],[567,906+i*38],[626,872+i*38],[626,886+i*38],[567,920+i*38],[508,886+i*38]],P)
  band(90,275,1185,1310,0x1d9a8c,BLUE);p.poly([[8,1247],[92,1112],[92,1382]],0x2c9a62);for(let i=0;i<3;i++)chev(120+i*38,1193,109,26)
  p.poly(rounded(208,902,1086,1388,26),BLUE);p.poly(rounded(240,872,1176,1326,8),0x12161b);p.poly([[516,1159],[618,1159],[567,1174]],P)
  p.poly(rounded(262,296,1106,1160,6),NAVY);p.line(rounded(262,296,1106,1160,6),3,P,true);p.text('ナトリウムイオン電池',596,1149,54,P,700,560);p.text('Sodium-ion Battery',246,1370,43,P,700,370,0)
  p.poly(rounded(372,748,1438,1642,12),NAVY);p.line(rounded(380,740,1446,1634,8),4,P,true);p.text('実証実験中',560,1522,68,P,700,330);p.text('Proof of Concept',560,1572,40,P,700,330)
  p.poly(rounded(768,942,918,1008,6),NAVY);patent(p,855,918)                                    // 秋に足された小さい札
  p.shape(rounded(100,122,690,830,10),0xb4babd,2.6);p.line([[0,1718],[1100,1718]],4,0x9aa0a3)
}
function batterySide(p,tag){
  const P=PAPER,O=0xe39a2a
  if(tag){p.poly(rounded(562,736,958,1048,6),0x2b3350);patent(p,649,958)}
  for(let j=0;j<6;j++)for(let i=0;i<3;i++)p.poly(rounded(70+i*215,250+i*215,96+j*20,107+j*20,5),0x8d9497)
  p.poly(rounded(32,718,236,626,18),O);p.poly([...rounded(32,718,236,390,18)],BROWN);p.text('太陽光で発電中',375,322,88,P,700,640);p.text('Generated by solar power',375,366,40,P,700,520)
  // 太陽とパネル
  const star=[];for(let i=0;i<32;i++){const t=i*TAU/32,r=i%2?78:100;star.push([205+r*Math.cos(t),500+r*Math.sin(t)])}
  p.poly(star,0xf6e27a);p.poly(p.ellipse(205,500,62,62),0xf2c230)
  p.poly([[372,448],[640,448],[590,566],[322,566]],0x2a7db4);for(let i=1;i<6;i++){const u=i/6;p.line([[372+268*u,448],[322+268*u,566]],3,0xa9d3dc)}for(const v of [1/3,2/3])p.line([[372-50*v,448+118*v],[640-50*v,448+118*v]],3,0xa9d3dc);p.line([[330,590],[600,590]],6,P);p.line([[380,566],[380,592]],6,P);p.line([[548,566],[548,592]],6,P)
  for(const [y,hex,lines,en]of [[808,0xe39a2a,[['太陽光',-28,72],['で',22,44],['発電',88,78]],'Generated by solar power'],[1168,0x2b95d0,[['ナトリウム',-52,50],['イオン電池',2,50],['に',44,38],['蓄電',110,68]],'Storage in Sodium-ion batteries'],[1528,0x1b8a50,[['自然',-48,64],['エネルギー',10,56],['を利用',74,60]],'Running on natural energy']]){
    p.poly(p.ellipse(375,y,142,142,44),hex)
    for(const [t,dy,size]of lines)p.text(t,375,y+dy,size,P,700,250)
    // 円に沿う英字。上は右回り、下は左回り
    const c=[...en],arc=(a0,sg)=>{const g=2*Math.PI*.42/c.length;c.forEach((ch,i)=>{if(ch===' ')return;const a=a0+sg*(i-(c.length-1)/2)*g,R=sg>0?152:166,q=pad(1e4,1e4);q.text(ch,5000,5000,23,hex,700)
      const ca=Math.cos(sg>0?a+Math.PI/2:a-Math.PI/2),sa=Math.sin(sg>0?a+Math.PI/2:a-Math.PI/2)
      for(const [A,B,C,h]of q.out)p.tri(...[A,B,C].map(([x,y0])=>{const u=x-5000,v=y0-5000;return [375+R*Math.cos(a)+u*ca-v*sa,y+R*Math.sin(a)+u*sa+v*ca]}),h)})}
    arc(-Math.PI*.72,1);arc(Math.PI*.28,-1)
  }
}
function batteryBox(){
  const s=solid(),a=solid(),e=.0006,{w,d,b,t}=B
  s.box(0,w,b,t,-d,0,WHITE);blocks(s,w,d)
  s.box(.72,.98,.5,.95,-d-.02,-d,0xc9ced1);s.box(.74,.96,.55,.9,-d-.022,-d-.02,0x5c6469)                 // 裏の機器の箱。375で見える
  const f=pad(w*1000,(t-b)*1000);batteryFront(f);lay(a,f,[0,t,e],[1,0])
  const g=pad(d*1000,(t-b)*1000);batterySide(g,true);lay(a,g,[w+e,t,0],[0,-1]);const k=pad(d*1000,(t-b)*1000);batterySide(k);lay(a,k,[-e,t,-d],[0,1])
  return {body:s.done(),art:a.done()}
}
// ---- 給水機。水色の側面、扉の付いた黒い給水口
// slim: 静けさの森の自販機の横にある細い型。扉が下へ長く、取っ手は右の縁に付く（実写362番）
function tapBox(slim=false){
  const s=solid(),a=solid(),w=.45,d=.5,t=1.16,C=0x8cc7d3,e=.0006
  s.box(-.05,w+.05,0,.02,-d-.05,.05,0x3c4043);s.box(0,w,.02,t,-d,0,C);s.quad([0,.02,.0004],[w,.02,.0004],[w,t,.0004],[0,t,.0004],0xe6ecee)
  s.box(-.02,w+.02,t,t+.025,-d-.02,.03,0xe9edee)
  const y0=slim?.7:.755;s.box(.055,.395,y0,1.075,0,.016,0x555b60);s.quad([.09,y0+.03,.0165],[.36,y0+.03,.0165],[.36,1.045,.0165],[.09,1.045,.0165],slim?0x4a5054:0x191d21);s.box(.12,.3,y0+.035,y0+.045,.0165,.019,0x3d4347)
  const h=slim?.405:.335;s.bar([h,.86,.03],[h,.95,.03],.01,.01,slim?0x24292d:0xd9dcdd,[0,0,1]);s.box(.15,.29,1.09,1.135,0,.006,0x24292d);if(slim){for(const u of[.105,.295])s.quad([u,1.005,.0169],[u+.075,1.005,.0169],[u+.075,1.058,.0169],[u,1.058,.0169],0xd7dcdc);for(const y of[.83,.955])s.bar([.39,y,.012],[.425,y,.045],.008,.008,0x24292d,[0,0,1]);s.bar([.425,.825,.045],[.425,.96,.045],.01,.01,0x24292d,[0,0,1])}s.box(.03,.06,y0+.035,y0+.075,.0,.024,0x4a5054);s.box(.03,.06,1.0,1.04,0,.024,0x4a5054)
  const p=pad(450,1140),R=(()=>{let n=7;return()=>(n=(n*16807)%2147483647)/2147483647})()
  // 印「OSG」。赤い玉、右上へ伸びる細いS、G。線の形は実写362番から。縮尺を打ち消して、印の縦横の比を保つ
  const kx=slim?1.41:1,ky=slim?.823:1,gx=slim?235:228,gy=slim?540:497,G=q=>q.map(([x,y])=>[gx+x*kx,gy+y*ky])
  p.poly(G(oval(-42,6,23,23)),0x2a2e31);p.poly(G(oval(-39,4,18,18)),0xb3262e)
  p.line(G([[-26,24],[-14,29],[-4,25],[1,12],[4,-8],[9,-20],[18,-25],[27,-23]]),6*ky,0x2a2e31)
  p.line(G([[62,-17],[54,-25],[43,-25],[33,-16],[30,-2],[34,11],[45,16],[57,11],[61,0],[47,0]]),7*ky,0x2a2e31)
  // 水色の三角の散らし模様。下ほど詰まる
  for(let i=0;i<620;i++){const y=(slim?585:520)+(slim?545:600)*Math.sqrt(R()),x=R()*450,q=6+R()*8,m=R()>.5?1:-1;if(!slim)p.poly([[x,y],[x+q,y+q*m*.9],[x-q*.4,y+q*1.1]],mixHex(0xb7dbe3,0x8cc7d3,R()))}
  // 細い型は、斜めに並ぶ小さなひし形。下ほど詰まり、白い抜けが混じる
  if(slim)for(let r=0;r<56;r++)for(let c=0;c<30;c++){const t=r/55;if(R()>.12+.95*t)continue;const x=c*15.5+(r%2?7.7:0),y=590+r*9.6,q=5.2+2*t;p.poly([[x-q*1.41,y],[x,y-q*.823],[x+q*1.41,y],[x,y+q*.823]],mixHex(0xb7dbe3,0x9ccfda,R()))}
  lay(a,p,[0,t,.001],[1,0])
  for(const [o,r]of [[[w+e,t,0],[0,-1]],[[-e,t,-d],[0,1]]]){const q=pad(500,1140);for(let i=0;i<22;i++){const x=30+R()*440,y=R()*260;q.line([[x,y],[x,y+60+R()*230]],3,0xcbe6ea)}q.poly(rounded(190,310,640,1000,8),0xd7dcdc);lay(a,q,o,r)}
  return {body:s.done(),art:a.done()}
}
// 4台目の右の小さい回収箱2個。灰色の樹脂の箱に、手前へ傾いたふたと黄色い札
function pails(){
  const s=solid(),G=0xb4b8b8,L=0xc9cccc
  for(const x of [1.24,1.6]){
    const w=.32,ring=(y,i)=>[[x+i,y,-.06-i],[x+w-i,y,-.06-i],[x+w-i,y,-.52+i],[x+i,y,-.52+i]],a=ring(.0,.035),b=ring(.72,0),c=[[x,.80,-.05],[x+w,.80,-.05],[x+w,1.0,-.40],[x,1.0,-.40]],e=[[x,.80,-.52],[x+w,.80,-.52]]
    for(let i=0;i<4;i++){const j=(i+1)%4;s.quad(a[i],a[j],b[j],b[i],G)}
    s.box(x-.01,x+w+.01,.72,.8,-.53,-.05,L);s.quad(c[0],c[1],c[2],c[3],L);s.quad(c[3],c[2],e[1],e[0],L);s.tri(c[1],e[1],c[2],L);s.tri(e[0],c[0],c[3],L)
    const f=(u,v)=>[x+u,.80+.2*v+.002,-.05-.35*v+.002];s.quad(f(.05,.42),f(.27,.42),f(.27,.86),f(.05,.86),0x272b2e);s.quad(f(.17,.06),f(.29,.06),f(.29,.36),f(.17,.36),0xe3d24a)
  }
  return s.done()
}
// ---- 屋根。軒から北へ上がる太陽光パネルと、棟から下がる白い板
export const SECTION={eave:2.43,ridge:[1.36,3.28],back:[1.68,2.27],beam:2.27,posts:[.12,.92,1.34,1.68]}
function canopy(){
  const s=solid(),L=Math.hypot(roof[2]-roof[0],roof[3]-roof[1]),{eave,ridge,back,beam,posts}=SECTION,F=0xe9ecee,k=.075
  for(const x of [.05,L-.05]){
    for(const z of posts){s.box(x-.05,x+.05,.125,beam-.03,-z-.05,-z+.05,F);const m=x<1?.05:-.05,u=beam-.04
      for(const g of [.028,-.028]){s.quad([x+m,u-.2,-z+g],[x+m+m*2.4,u,-z+g],[x+m,u,-z+g],[x+m,u-.2,-z+g],F);s.quad([x+m,u,-z+g],[x+m+m*2.4,u,-z+g],[x+m,u-.2,-z+g],[x+m,u-.2,-z+g],F)}
      s.box(x-.09,x+.09,.125,.135,-z-.09,-z+.09,METAL)}
    s.box(x-.14,x+.14,0,.125,-posts[3]-.16,.02,CONCRETE)
    s.bar([x,beam,.0],[x,beam,-back[0]-.05],k,k,F);s.bar([x,eave-.04,-.02],[x,ridge[1]-.03,-ridge[0]],k*.8,k,F);s.bar([x,ridge[1]-.03,-ridge[0]],[x,back[1],-back[0]],k*.8,k*.8,F,[0,0,1])
    s.bar([x,beam,-.9],[x,eave+(ridge[1]-eave)*.55,-ridge[0]*.55],.05,.05,F,[0,0,1])
  }
  s.bar([0,eave-.05,0],[L,eave-.05,0],k,k,F);s.bar([0,beam,-back[0]],[L,beam,-back[0]],k,k,F);s.bar([0,ridge[1]-.03,-ridge[0]],[L,ridge[1]-.03,-ridge[0]],.05,.05,F)
  for(let i=1;i<4;i++)s.bar([L*i/4,ridge[1]-.03,-ridge[0]+.02],[L*i/4,back[1],-back[0]+.03],.045,.02,F,[0,0,1])
  // 白い板は両面
  const a=[0,ridge[1]-.03,-ridge[0]],b=[L,ridge[1]-.03,-ridge[0]],c=[L,back[1],-back[0]],d=[0,back[1],-back[0]];s.quad(a,b,c,d,0xd9dcdd);s.quad(d,c,b,a,0xd9dcdd)
  // パネル2枚×2段。黒い枠、白い桟、細い線の升目
  const N=new T.Vector3(0,ridge[0],ridge[1]-eave).normalize(),at=(x,t,o)=>[x,eave+(ridge[1]-eave)*t+N.y*o,-ridge[0]*t+N.z*o],face=(x0,x1,t0,t1,o,hex)=>s.quad(at(x0,t0,o),at(x1,t0,o),at(x1,t1,o),at(x0,t1,o),hex)
  const T0=-.03,T1=1.03
  s.quad(at(0,T0,.045),at(L,T0,.045),at(L,T1,.045),at(0,T1,.045),0x23282f);s.quad(at(0,T1,.0),at(L,T1,.0),at(L,T0,.0),at(0,T0,.0),0x3a4047)
  s.quad(at(0,T0,.0),at(L,T0,.0),at(L,T0,.045),at(0,T0,.045),0x15181c);s.quad(at(0,T1,.0),at(0,T0,.0),at(0,T0,.045),at(0,T1,.045),0x15181c);s.quad(at(L,T0,.0),at(L,T1,.0),at(L,T1,.045),at(L,T0,.045),0x15181c)
  const line=(x0,x1,t0,t1,hex)=>face(x0,x1,t0,t1,.0465,hex)
  for(let i=0;i<2;i++){const x=L*i/2;for(let j=1;j<6;j++)line(x+.02,x+L/2-.02,T0+(T1-T0)*j/6-.0015,T0+(T1-T0)*j/6+.0015,0x59626b);for(let j=1;j<20;j++)if(j!==10)line(x+L/2*j/20-.0012,x+L/2*j/20+.0012,T0+.01,T1-.01,0x434b54);line(x+L/4-.009,x+L/4+.009,T0+.012,T1-.012,0xd6dadd)}
  return s.done()
}
const oval=(x,y,a,b)=>Array.from({length:28},(_,i)=>[x+a*Math.cos(i*Math.PI/14),y+b*Math.sin(i*Math.PI/14)])
export const parts={pails,cabinet,display,machineArt,batteryBox,tapBox,canopy}
const FAR=130,ART=55,NEAR=18
export const centre=[-70.2,-97.6]
export function futureVendor(scene,light){
  const body=light.material(10,null,[1.02,.984,.956],true),art=light.material(10,null,[1.02,.984,.956],true)
  const lamp=incandescent(light,[.97,.99,1],.92,1.3)
  body.vertexColors=art.vertexColors=lamp.vertexColors=true
  // 絵は本体の後に、三角形の順のまま塗り重ねる
  art.depthWrite=false;art.polygonOffset=true;art.polygonOffsetFactor=-2;art.polygonOffsetUnits=-4
  let group,pictures,small
  function build(){
    group=new T.Group();group.name='未来につなぐ自販機';pictures=[];small=[]
    const ao=contacts(group),place=(x,z,t,list)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=-t;group.add(g);for(const [geo,kind,name]of list){const m=new T.Mesh(geo,kind==='body'?body:kind==='art'?art:lamp);m.name=name;if(kind==='art'){m.renderOrder=1;pictures.push(m)}if(kind==='near')small.push(m);g.add(m)}return g}
    const shade=(x,z,t,w,d)=>ao(x+w/2*Math.cos(t)+d/2*Math.sin(t),z+w/2*Math.sin(t)-d/2*Math.cos(t),w+.1,d+.2,.5,-t,.004,.25)
    const shells={town:cabinet('grille'),skin:cabinet()},faces={town:machineArt('town'),skin:machineArt('skin')},goods=[display('town'),display('town'),display('amber'),display('amber')]
    machines.forEach(([kind,x,z,t],i)=>{place(x,z,t,[[shells[kind].body,'body','自販機'],[shells[kind].lit,'lit','光る窓'],[faces[kind].art,'art','自販機の絵'],[goods[i],'near','見本と押しボタン'],[faces[kind].inner,'near','窓の中の札']]);shade(x,z,t,W,D)})
    place(...machines[3].slice(1),[[pails(),'body','小さい回収箱']]);for(const u of [1.4,1.76]){const [,x,z,t]=machines[3];ao(x+u*Math.cos(t)+.29*Math.sin(t),z+u*Math.sin(t)-.29*Math.cos(t),.3,.44,.45,-t,.004,.2)}
    const b=batteryBox();place(...battery,[[b.body,'body','蓄電池の箱'],[b.art,'art','蓄電池の箱の表示']]);shade(...battery,B.w,B.d)
    const t=Math.atan2(roof[3]-roof[1],roof[2]-roof[0]);place(roof[0],roof[1],t,[[canopy(),'body','太陽光パネルの屋根']])
    ao.add();scene.add(group)
  }
  return p=>{
    const d=Math.hypot(p.x-centre[0],p.y,p.z-centre[1]),on=d<FAR
    if(on&&!group)build()
    if(!group)return
    group.visible=on;for(const m of pictures)m.visible=d<ART;for(const m of small)m.visible=d<NEAR
  }
}
// 機械の下と前の舗装には下草を生やさない。地面の高さと、通れる・通れないの判定は変えない
export function futureBeds(cells){
  const areas=[...machines.map(([,x,z,t])=>[x,z,t,W,D]),[...battery,B.w,B.d],[...tap,.353,.31],[...pair,.907,.36]]
  for(const t of cells.values()){
    if(!t||t.shadowOnly||t.x>-62||t.x+8<-78||t.z>-90||t.z+8<-104)continue
    for(let j=0;j<1600;j++){
      const X=t.x+j%40*.2+.1,Z=t.z+Math.floor(j/40)*.2+.1
      for(const [x,z,a,w,d]of areas){const u=(X-x)*Math.cos(a)+(Z-z)*Math.sin(a),v=(Z-z)*Math.cos(a)-(X-x)*Math.sin(a);if(u>-.25&&u<w+.25&&v>-d-.1&&v<.7){if(t.data[4*j])(t.interior??=new Uint8Array(1600))[j]=2;if(t.grass)t.grass[j]=0;break}}
    }
  }
}
