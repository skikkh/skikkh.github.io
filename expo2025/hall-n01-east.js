// C-103 ソウル Live！と C-104 讃岐うどん。会期写真の撮影位置を戸口に復元し、奥行きと高さを読み取った。
import {F,EAST,LIMIT,edges,seoul as Q,udon as N} from './hall-n01-plan.js'
import {shadow,turned} from './hall-n01-kit.js'
import {deck,track} from './hall-n01-west.js'
const PI=Math.PI,iron=0x2a2a2d,zinc=0xa8a9a7,black=0x26262a
function bulb(m,s,u,v,y){m.rod([u,3.92,v],[u,y+.12,v],.005,iron,0,1,4);m.tub(u,v,y+.05,y+.13,.022,iron,3,1,8,.02);s.tub(u,v,y-.02,y+.05,.034,0xffd08a,4,1.08,9,.022,1);s.tub(u,v,y-.055,y-.02,.018,0xffd08a,4,1.08,9,.034,1)}
function duct(m,u,c,d,y,r,color){m.rod([u,y,c],[u,y,d],r,color,3,.95,14);for(let v=c+.3;v<d;v+=.62)m.rod([u,y,v],[u,y,v+.03],r+.008,color,3,.8,14)}
function cassette(m,u,v,y=3.36){m.slab(u-.42,u+.42,y+.03,y+.36,v-.42,v+.42,0x8d9093,3);m.slab(u-.48,u+.48,y,y+.035,v-.48,v+.48,0xeeece7);m.slab(u-.27,u+.27,y-.006,y,v-.27,v+.27,0xd4d2cc);for(const t of [-.38,.38]){m.slab(u-.3,u+.3,y-.008,y,v+t-.035,v+t+.035,0x6d6f72);m.slab(u+t-.035,u+t+.035,y-.008,y,v-.3,v+.3,0x6d6f72)}for(const t of [-.4,.4])m.rod([u+t,y+.36,v+t],[u+t,3.92,v+t],.008,zinc,3,1,4)}

export function seoul(m,s,put,neon,fx){
  const a=edges[2]+.08,b=edges[3]-.07,d=EAST,c=-14.02,B=Q.band,w=Q.till[2]
  m.quad([a,F,c],[b,F,c],[b,F,d],[a,F,d],0xb6aa97,1);deck(m,a,b,c,d)
  m.quad([a,F,c],[a,F,d],[a,3.95,d],[a,3.95,c],0xa49d93,6);m.quad([b,F,c],[b,F,d],[b,3.95,d],[b,3.95,c],0xdfe1e2,5);m.quad([a,F,c],[b,F,c],[b,3.95,c],[a,3.95,c],0xd8d2c8)
  // 注文口の手前に下がる角波の幕板。左に赤い入口札と4号線、右に2号線の矢印。
  m.slab(a,b,2.5,3.92,B-.05,B+.03,0xdcdfe1,5);m.slab(a,b,2.46,2.5,B-.07,B+.05,0xe7e8e8,3)
  put('entrance',[-12.35,B+.045],[-11.33,B+.045],2.55,2.79);neon('line4',[-11.36,B+.06],[-10.32,B+.06],2.54,2.79);neon('line2',[-6.85,B+.06],[-5.72,B+.06],2.61,2.87)
  neon('gangnam',[-9.72,B+.08],[-8.86,B+.08],2.74,3.37);neon('cheers',[-9.63,B+.08],[-8.95,B+.08],2.55,2.70)
  for(const [u,v]of Q.posts)m.slab(u-.05,u+.05,F,v===B?2.5:3.9,v-.05,v+.05,v===B?0x3c3f43:0xc9c7c2,3)
  for(const t of [0,1])m.rod([-6.2,t?.12:2.42,B],[-4.12,t?2.42:.12,B],.012,iron,3,1,5)
  // 透明板に入る看板。桃色の二重の輪と、緑・青が交互に並ぶ小さな輪。
  const R=.49,H=.83,cu=-9.2,cy=3.0,cv=-.7
  const lap=r=>Array.from({length:22},(_,i)=>{const t=(i<11?i/10-.5:.5-(i-11)/10)*PI;return [cu+(i<11?1:-1)*(H+r*Math.cos(t)),cy+r*Math.sin(t)]})
  for(const [r,k]of [[R,.0105],[R-.125,.008]]){const p=lap(r);p.forEach((q,i)=>{const n=p[(i+1)%p.length];m.rod([q[0],q[1],cv],[n[0],n[1],cv],k,0xffa3d2,4,1.1,6)})}
  const E=(R-.063),ring=[];for(let i=0;i<9;i++)ring.push([cu-H+.03+i*(2*H-.06)/8,cy+E]);for(let i=1;i<6;i++)ring.push([cu+H+E*Math.cos(PI/2-i*PI/6),cy+E*Math.sin(PI/2-i*PI/6)]);for(let i=8;i>=0;i--)ring.push([cu-H+.03+i*(2*H-.06)/8,cy-E]);for(let i=1;i<6;i++)ring.push([cu-H-E*Math.cos(PI/2-i*PI/6),cy-E*Math.sin(PI/2-i*PI/6)])
  ring.forEach(([u,y],i)=>{const col=i%2?0x7fd3ff:0x4df0a0;for(let k=0;k<10;k++){const g=k*PI/5,h=g+PI/5;m.rod([u+.031*Math.cos(g),y+.031*Math.sin(g),cv],[u+.031*Math.cos(h),y+.031*Math.sin(h),cv],.007,col,4,1.1,4)}})
  neon('seoul',[cu-.93,cv+.012],[cu+.93,cv+.012],cy-.31,cy+.29);neon('hello',[-10.35,-3.6],[-8.15,-3.6],2.86,3.37)
  for(const u of [cu-H,cu+H])m.rod([u,cy+R,cv],[u,3.92,cv],.004,zinc,3,1,4);for(const u of [-10.1,-8.4])m.rod([u,3.3,-3.6],[u,3.92,-3.6],.004,zinc,3,1,4)
  for(const [u,v]of [[-10.05,-4.2],[-9.62,-3.95],[-8.42,-4.1],[-8.7,-3.85]]){const y=2.62+.05*Math.sin(u*9);m.tub(u,v,y,y+.13,.23,0x8b7550,8,1,16,.05);m.rod([u,y+.13,v],[u,3.92,v],.004,iron,0,1,4);s.tub(u,v,y-.03,y+.03,.032,0xffd08a,4,1.1,9,.03,1)}
  // 天井の管、空調、照明レール、裸電球。
  duct(m,-8.05,c+4,d-.4,3.62,.13,0xb9bcbd);duct(m,-10.35,c+4,d-.4,3.62,.13,0xb9bcbd);for(const u of [-11.4,-7.1])m.rod([u,3.52,-8.5],[u,3.52,4],.045,0xdfe0de,3,1,9);m.rod([a+.3,3.46,-2.9],[b-.3,3.46,-2.9],.05,0xdfe0de,3,1,9)
  for(const [u,v]of [[-12.1,1.4],[-11.7,-3.6],[-6.35,1.2],[-6.6,-3.3]])cassette(m,u,v)
  track(m,-12.6,-4.6,4.1,1.45,3.18,iron,0xffe7bd,-.07);track(m,-5.35,-4.6,4.1,1.45,3.18,iron,0xffe7bd,.08)
  for(const [u,v,y]of [[-12.75,2.2,2.5],[-12.7,.2,2.52],[-12.3,-2.6,2.5],[-11.7,-3.5,2.45],[-5.1,2.7,2.5],[-5.05,.7,2.52],[-5.0,-1.3,2.5],[-5.1,-3.4,2.47],[-11,-6.4,2.38],[-10.75,-6.6,2.3],[-8.6,-6.5,2.36],[-8.35,-6.6,2.42],[-6.7,-6.4,2.36]])bulb(m,s,u,v,y)
  // 東壁に並ぶ箱看板と昔風の貼り紙。箱は通路の上に手前向きで吊る。
  const lamp=(n,u,y,v,w,h,e=.24)=>{m.slab(u-w/2-.02,u+w/2+.02,y-h/2-.02,y+h/2+.02,v-e,v,0x9fa3a5,3);put(n,[u-w/2,v+.006],[u+w/2,v+.006],y-h/2,y+h/2,1);for(const t of [-.3,.3])m.rod([u+t*w,y+h/2,v-e/2],[u+t*w,3.92,v-e/2],.008,zinc,3,1,4)}
  lamp('jokbal',-4.72,2.92,1.1,.88,.67);lamp('super',-4.68,2.88,-.85,.68,.68);lamp('chimaek',-4.75,2.9,-4.62,.74,.78)
  m.rod([-4.92,2.9,-2.86],[-4.92,2.9,-2.66],.49,0x24282b,3,1,30,.49,3);put('diner',[-5.38,-2.652],[-4.46,-2.652],2.44,3.36,1);m.rod([-4.92,3.38,-2.76],[-4.92,3.92,-2.76],.008,zinc,3,1,4)
  const bills=[[3.5,1.75,.5,.68,3],[2.75,2.05,.46,.62,1],[2.2,1.55,.62,.84,7],[1.35,1.78,.58,.79,2],[1.55,2.5,.42,.57,0],[.6,2.22,.4,.54,4],[-.1,1.62,.36,.49,5],[-.75,1.75,.42,.57,5],[-1.35,2.3,.36,.48,1],[-1.9,1.7,.28,.38,8],[-2.3,2.06,.34,.46,6],[-2.95,1.62,.36,.48,9],[-3.4,2.12,.34,.46,0],[-4.0,1.72,.3,.42,4],[-4.45,2.1,.3,.4,3],[-5.5,2.0,.34,.46,8],[-6.2,1.65,.32,.43,1],[-6.8,2.12,.34,.46,7],[-7.5,1.78,.32,.43,6],[-8.3,2.02,.34,.46,0]]
  for(const [v,y,w0,h,i]of bills){m.box(b-.012,y,v,.016,h,w0,0xb9b2a4);put('old'+i,[b-.022,v-w0/2],[b-.022,v+w0/2],y-h/2,y+h/2)}
  // 西壁。消えている画面2枚、鋼の棚と緑の箱、壁面冷蔵庫。
  for(const [v0,v1]of [[-3.0,-1.7],[-4.35,-3.1]])m.slab(a,a+.06,2.6,3.24,v0,v1,0x17181a,7,.9)
  const [f0,f1,f2,f3]=Q.fridge
  m.slab(f0,f1,F,.52,f2,f3,black);m.slab(f0,f1-.12,1.88,2.04,f2,f3,0xecebe7,3);m.slab(f0,f1-.02,.52,1.88,f3-.05,f3,0x202225);m.slab(f0,f1-.02,.52,1.88,f2,f2+.05,0x202225);m.slab(f0,f0+.04,.52,1.88,f2,f3,0xe9efee,4,.86);m.slab(f1-.16,f1-.12,1.82,1.87,f2+.05,f3-.05,0xf7fbff,4,1.1)
  const stock=[[.56,[0x1f6b35,0x1f6b35,0x1f6b35,0xf0ece5,0xf0ece5],.27,.036],[.92,[0xd9c07a,0xd9c07a,0x1f6b35,0x1f6b35,0x1f6b35],.25,.034],[1.27,[0x3f9f6f,0x3f9f6f,0xc62d38,0xe79fb4,0x6fae4c],.12,.033],[1.58,[0xe7e0cf,0xe0912c,0xe6b829,0xe6b829,0xe6b829],.12,.033]]
  stock.forEach(([y,hues,h,r],j)=>{m.slab(f0+.04,f1-.06-j*.05,y-.03,y,f2+.05,f3-.05,0xf1f0ec,3);for(let i=0;i<20;i++)for(let k=0;k<(j>1?2:1);k++)for(let l=0;l<(j>1?2:1);l++){const v=f3-.12-i*.083,u=f1-.14-j*.05-k*.1,q=hues[Math.floor(i/4)];if(h>.2){s.tub(u,v,y,y+h*.62,r,q,7,1,8,r);s.tub(u,v,y+h*.62,y+h,r*.95,q,7,1,8,r*.36,2);s.tub(u,v,y+.05,y+.12,r+.001,[0xc33a2a,0xe9e4d4][+(q===0x1f6b35)],7,1,8,r+.001)}else s.tub(u,v,y+l*(h+.004),y+l*(h+.004)+h,r,q,7,1,8,r,2)}})
  shadow(fx,(f0+f1)/2+.1,(f2+f3)/2,1.3,2.2,130)
  const [k0,k1,k2,k3]=Q.rack,olive=0x74806f
  for(const u of [k0+.02,k1-.02])for(const v of [k2+.02,k3-.02])m.slab(u-.014,u+.014,F,1.78,v-.014,v+.014,olive,3);for(const y of [.1,1.12,1.75])m.slab(k0,k1,y-.012,y+.012,k2,k3,olive,3)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){s.box((k0+k1)/2,.26+j*.29,k2+.24+i*.36,.5,.27,.34,0x1f4c33);for(const e of [-.09,.02])s.box(k1-.046,.26+j*.29+e*.6,k2+.24+i*.36+e,.004,.035,.15,0xe6ece4)}s.box((k0+k1)/2,1.18,(k2+k3)/2,.45,.09,.8,0xded5bf);shadow(fx,(k0+k1)/2,(k2+k3)/2,.95,1.7,110)
  function stool(u,v,col,n=1){for(let i=0;i<n;i++)s.tub(u,v,.44+i*.05,.46+i*.05,.155,col,7,1,16,.155,3);for(let i=0;i<4;i++){const g=PI/4+i*PI/2;s.rod([u+.17*Math.cos(g),F,v+.17*Math.sin(g)],[u+.12*Math.cos(g),.44,v+.12*Math.sin(g)],.011,col,3,1,5)}}
  stool(-13.2,-.78,0xc9302b,4);stool(-13.2,-.5,black,4)
  // 注文台。石目の小口積み、左手前で折れて奥へ続く。厨房は写真に見える範囲だけ。
  const [e0,e1,e2,e3]=Q.desk,stone=0xaaa69f,top=0xcbc7bf
  m.slab(e0,e1,F,1.05,e3-.6,e3,stone,9);m.slab(e1-.6,e1,F,1.05,e2,e3,stone,9);m.slab(e0,e1+.03,1.05,1.10,e3-.62,e3+.04,top,7);m.slab(e1-.62,e1+.04,1.05,1.10,e2,e3,top,7)
  const [g0,g1,g2,g3]=Q.till;m.slab(g0,g1,F,1.05,g2,g3,stone,9);m.slab(g0,g1+.02,1.05,1.10,g2-.02,g3+.04,top,7);shadow(fx,(g0+g1)/2,g3,6.4,1.1,110);shadow(fx,e1,(e2+e3)/2,1.1,4,100)
  put('set',[-12.75,e3+.012],[-12.2,e3+.012],.38,.97)
  for(const [u,v,k]of [[-12.3,-7.2,PI/2],[-10.4,-9.62,0],[-8.1,-9.62,0]]){const q=turned(s,u,v,k);q.box(0,1.26,0,.32,.24,.03,0xe9ecee);q.box(0,1.26,.017,.28,.2,.003,0x4a7f9e,4,.8);q.box(0,1.12,-.02,.14,.06,.14,0xcfd1d2)}
  for(const [u,v]of [[-12.35,-6.6],[-12.3,-8.0],[-9.7,-9.6],[-7.2,-9.6]]){s.tub(u,v,1.1,1.24,.045,0xd13a5a,7,1,10,.055,2);for(let i=0;i<4;i++)s.rod([u,1.2,v],[u+.04*Math.cos(i*2),1.36,v+.04*Math.sin(i*2)],.005,0xf0ece4,0,1,4)}
  // 厨房の奥、画面2枚、赤い札、冷蔵庫、鶏の写真。
  const r=-11.6;m.slab(a,-6.1,2.5,3.92,r-.04,r,0xcbbfb0);for(const [n,u]of [['screenA',-10.02],['screenB',-9.0]]){m.slab(u-.5,u+.5,1.9,2.47,r+.03,r+.075,0x1d1e20);put(n,[u-.48,r+.08],[u+.48,r+.08],1.92,2.45,1)}
  put('caption',[-9.75,g2+.36],[-8.85,g2+.36],2.52,2.71);put('caption',[-7.2,g2+.36],[-6.3,g2+.36],2.52,2.71);m.slab(a,b,2.46,3.92,g2+.28,g2+.35,0xd9d0c4)
  m.slab(-7.55,-6.45,F,2.1,-10.95,-10.3,0xb9bab8,3);for(let i=0;i<4;i++)m.slab(-7.47,-6.53,.4+i*.45,.42+i*.45,-10.3,-10.28,0x55585a,3);m.slab(-7.02,-6.98,.1,2.05,-10.3,-10.27,0x8c8e8e,3)
  m.slab(-12.4,-8.3,F,.9,-13.4,-12.6,0xb2b3b1,3);m.slab(-12.4,-8.3,2.2,2.75,-13.6,-12.5,0xb9bab8,3);for(let i=0;i<3;i++)s.tub(-11.6+i*1.2,-13,.9,1.2,.19,0xb9bab8,3,1,14,.19,2)
  m.slab(Q.till[1],b,F,3.92,g2-.05,g3-.33,0xd9cfc2);for(const [n,u]of [['dakgang',-5.6],['fried',-4.62]])put(n,[u-.43,g3-.318],[u+.43,g3-.318],1.28,2.26,.12)
  const [y0,y1,y2,y3]=Q.tray;m.slab(y0,y1,F,.92,y2,y3,0xeeece7);for(let i=0;i<3;i++)s.box(y0+.18+i*.27,1.0,(y2+y3)/2,.2,.15,.3,0xb82a30)
  // 黒い卓と抜き穴の椅子。東の壁際は赤・青の椅子と白い丸椅子が混じる。
  function chair(u,v,k,col=black){const q=turned(s,u,v,k);q.box(0,.44,0,.42,.022,.42,col,7);q.box(0,.70,.215,.41,.22,.018,col,7);for(let i=0;i<4;i++)for(let j=0;j<2;j++)q.box(-.135+i*.09,.665+j*.07,.226,.034,.034,.004,0x8d8d8f);for(const x of [-.2,.2]){q.rod([x,F,-.2],[x*.93,.44,-.18],.012,col,3,1,5);q.rod([x,F,.23],[x*.93,.82,.21],.012,col,3,1,5)}}
  const table=(u,v,w,h)=>{m.slab(u-w/2,u+w/2,.70,.725,v-h/2,v+h/2,0x37363a,7);for(const e of w>1?[-.36,.36]:[0]){m.slab(u+e-.03,u+e+.03,F,.7,v-.03,v+.03,black,3);m.slab(u+e-.24,u+e+.24,F,F+.03,v-.03,v+.03,black,3);m.slab(u+e-.03,u+e+.03,F,F+.03,v-.24,v+.24,black,3)}shadow(fx,u,v,w+.4,1.8,110)}
  for(const [u,v]of [...Q.rows.flatMap(v=>Q.centre.map(u=>[u,v])),...Q.inner]){table(u,v,...Q.size);for(const e of [-.33,.33]){chair(u+e,v+.55,0);chair(u+e,v-.55,PI)}}
  ;[...Q.wall,...Q.back].forEach((v,i)=>{table(Q.side,v,1.12,.7);const red=0xc63029,blue=0x2767b1;chair(Q.side-.28,v+.5,0,[red,blue,black][i%3]);chair(Q.side-.28,v-.5,PI,[blue,red,black][i%3]);if(i%2){chair(Q.side+.28,v+.5,0,red);chair(Q.side+.28,v-.5,PI,blue)}else{stool(Q.side+.28,v+.5,0xeeece8);stool(Q.side+.28,v-.5,0xeeece8)}})
  for(const [u,v]of [[-10.1,-1.7],[-8.7,0],[-4.95,1.1],[-9.7,-6.3]]){s.box(u,.735,v,.4,.014,.28,0xd8d3c8,7);s.tub(u-.06,v,.745,.80,.075,0xf0ede6,7,1,12,.095);for(let i=0;i<5;i++)s.box(u-.06+.04*Math.cos(i*1.3),.81,v+.04*Math.sin(i*1.3),.045,.04,.04,0xb9662a,7,1,i);s.tub(u+.27,v,.727,.92,.03,0x1f7a40,7,1,9,.03);s.tub(u+.27,v,.92,.99,.028,0x1f7a40,7,1,9,.012,2)}
  // 窓の貼り紙。戸の両側に、麦酒、鶏、品書きの三枚組。
  const g=EAST+.03,sheet=(n,u,w0=.6,y=1.32,h=.86)=>{put(n,[u-w0/2,g],[u+w0/2,g],y-h/2,y+h/2);m.quad([u-w0/2,y-h/2,g-.014],[u+w0/2,y-h/2,g-.014],[u+w0/2,y+h/2,g-.014],[u-w0/2,y+h/2,g-.014],0xcfccc5)}
  sheet('mug',-13.12);sheet('round',-12.1);sheet('set',-11.087,.8);for(const [u,y]of [[-9.99,1.62],[-9.99,1.36]])sheet('caption',u,.3,y,.13)
  sheet('set',-6.288,.8);sheet('mug',-5.389);sheet('round',-4.49)
}

export function udon(m,s,put,fx){
  const a=edges[3]+.07,b=LIMIT-.04,c=-14.02,d=EAST,V=N.wall,oak=0xd0a876,pine=0xe0b266,white=0xf0eeea
  m.quad([a,F,c],[b,F,c],[b,F,d],[a,F,d],0x55504c,1);deck(m,a,b,c,d)
  // 白い壁は高さ3.55mまで。その上は屋根の裏が見える。
  for(const [u,t]of [[a,1],[b,-1]]){m.quad([u,F,c],[u,F,d],[u,3.55,d],[u,3.55,c],white);m.quad([u-.02*t,3.55,c],[u-.02*t,3.55,d],[u-.02*t,3.95,d],[u-.02*t,3.95,c],0x6b6c6e);m.slab(Math.min(u,u+.014*t),Math.max(u,u+.014*t),F,.86,V+.08,d-.1,0xb98350,2);m.slab(Math.min(u,u+.022*t),Math.max(u,u+.022*t),.86,.89,V+.08,d-.1,0xa87242,2)}
  m.quad([a,F,c],[b,F,c],[b,3.55,c],[a,3.55,c],0xe3e2de)
  // 客席の奥の壁。左に小さい口、中央から右へ注文列の大きい口。木の額縁で囲む。
  const [p0,p1]=N.small,[q0,q1]=N.main,H=N.head,t0=V-.08,t1=V+.08
  for(const [x,y]of [[a,p0],[p1,q0],[q1,b]])m.slab(x,y,F,H,t0,t1,white);m.slab(a,b,H,3.55,t0,t1,white)
  for(const [x,y]of [[p0,p1],[q0,q1]]){for(const u of [x,y])m.slab(u-.03,u+.03,F,H,t0-.02,t1+.02,oak,2);m.slab(x-.03,y+.03,H-.03,H+.03,t0-.02,t1+.02,oak,2);m.slab(x+.03,y-.03,H-.62,H-.03,t0+.03,t0+.045,0xf5f3ee,0,1,y>0?48:63)}
  put('wifi',[-2.25,t1+.006],[-2.09,t1+.006],1.42,1.61);put('wifi',[a+.026,-1.32],[a+.026,-1.48],1.52,1.72)
  // 小さい口の奥。写るのは木の棚と鋼の台までで、来場者は入れない。
  m.slab(p1+.12,q0-.12,F,3.55,-9.4,t0,white);m.slab(a,p1+.12,F,3.55,-7.3,-7.2,0xe6e2da);m.slab(-2.98,-2.3,F,1.0,-7.18,-6.75,oak,2);m.slab(-2.98,-2.3,1.0,2.05,-7.18,-7.1,oak,2);for(const y of [1.35,1.7,2.03])m.slab(-2.98,-2.3,y-.012,y+.012,-7.18,-6.8,oak,2);for(const u of [-2.97,-2.31])m.slab(u-.012,u+.012,1.0,2.05,-7.18,-6.8,oak,2);m.slab(-2.95,-2.33,1.72,1.94,-6.8,-6.785,0xf3f1ec);for(let i=0;i<4;i++)m.slab(-2.72+i*.09,-2.67+i*.09,1.79,1.86,-6.784,-6.782,0x2b2623)
  m.slab(-3.75,-3.1,.82,.86,-6.6,-5.9,zinc,3);for(const u of [-3.72,-3.13])for(const v of [-6.57,-5.93])m.slab(u-.015,u+.015,F,.82,v-.015,v+.015,zinc,3);for(let i=0;i<5;i++)s.box(-3.5+i*.05,.99,-6.3,.02,.24,.3,0x393a3c,3,1,.16)
  // 注文列の奥、足元に灯りが入る木の注文台と、器の写真を並べた板。
  const [n0,n1,n2,n3]=N.counter
  m.slab(n0,n1,.13,.92,n2,n3,0xc99c69,2);m.slab(n0,n1,F,.13,n2+.05,n3-.07,0x3f342c);m.slab(n0-.02,n1,.92,.97,n2,n3+.05,0xddb583,2);m.slab(n0+.05,n1-.05,.79,.81,n3+.004,n3+.03,0xffe6ad,4,1.05);m.slab(n0+.02,n1,.97,1.2,n2+.3,n2+.32,0xbfc9c9,7);shadow(fx,(n0+n1)/2,n3,5.8,1.2,100)
  m.slab(n0,n1+.03,2.66,2.8,n2+.18,n2+.23,0x3a302a);for(let i=0;i<8;i++){const u=n0+.02+i*.65;m.slab(u,u+.62,2.22,2.68,n2+.2,n2+.235,0x211b18);put('board'+i,[u+.01,n2+.24],[u+.61,n2+.24],2.24,2.66,.72)}
  m.slab(n1,b,F,3.55,-9.5,-8.9,white);m.slab(q0-.12,b,3.05,3.1,-9.3,t0,0xeeece6);for(let i=0;i<5;i++)m.slab(-1.4+i*1.05,-.75+i*1.05,3.042,3.05,-7.1,-6.95,0xfff5de,4)
  // 見える範囲の厨房。
  m.slab(-1.9,3.2,F,.86,-13.6,-12.9,zinc,3);m.slab(-1.2,2.4,2.05,2.6,-13.7,-12.5,0xbfc1bf,3);m.slab(-1.9,3.2,1.45,1.48,-13.95,-13.6,zinc,3);for(let i=0;i<4;i++)s.tub(-1.2+i*.95,-13.2,.86,1.2,.21,0xc2c4c3,3,1,16,.21,2);for(let i=0;i<14;i++)s.tub(-1.7+i*.35,-13.75,1.48,1.56+.03*(i%4),.085,i%2?0xe9e4d8:0x3a322c,7,1,11,.1,2)
  for(const [u,v]of [[-1.6,-9.2],[1.1,-9.15]]){s.box(u,1.12,v,.34,.26,.03,0x26282b);s.box(u,1.12,v+.017,.3,.22,.004,0x5c8fa8,4,.8)}for(let i=0;i<7;i++)for(let k=0;k<4;k++)s.tub(-.9+i*.24,-9.3,.97+k*.045,1.02+k*.045,.055,0x2c2522,7,1,11,.09,2)
  // 立食台2列。両脇の柱の上に赤い店の札と曇りガラス、荷物掛けのついた腰板。
  N.stand.forEach(([x0,x1,v0,v1],n)=>{
    m.slab(x0,x1,1.0,1.04,v0,v1,oak,2);m.slab(x0,x1,F,.99,v0+.2,v0+.23,0xc59a68,2);m.slab(x0,x1,.60,.63,v0+.03,v1-.03,oak,2);m.slab(x0,x1,1.60,1.65,v0+.18,v0+.25,oak,2);m.slab(x0,x1,1.27,1.31,v0+.18,v0+.25,oak,2)
    const bay=(x1-x0)/2;for(let i=0;i<3;i++){const u=Math.min(x1-.03,x0+.03+i*bay);m.slab(u-.03,u+.03,F,1.65,v0+.18,v0+.25,oak,2);m.slab(u-.02,u+.02,F,1.0,v0+.02,v1-.02,oak,2)}
    for(let i=0;i<2;i++){const u=x0+.06+i*bay,w=bay*.58;m.slab(u,u+w,1.31,1.6,v0+.2,v0+.23,0xdd4a45);put(i?'udonJ':'udonL',[u,v0+.236],[u+w,v0+.236],1.312,1.598);m.slab(u+w,u+bay-.06,1.31,1.6,v0+.205,v0+.22,0xd7e2e2,7)}
    for(let u=x0+.3;u<x1-.1;u+=.4)m.slab(u,u+.03,.80,.87,v0+.23,v0+.27,iron,3);for(let i=0;i<3;i++){const u=x0+.55+i*.85;s.box(u,1.12,v0+.36,.12,.15,.02,0xf4f3ef);for(const e of [.13,.19])s.tub(u+e,v0+.33,1.04,1.12,.022,e<.15?0x2a1d18:0xa33324,7,1,8,.018,2)}
    shadow(fx,(x0+x1)/2,(v0+v1)/2,x1-x0+.5,1.1,120)
  })
  // 淡い木の卓。壁側と通路側の2列、灰色の丸脚、黒い座の木椅子。
  function chair(u,v,k){const q=turned(s,u,v,k);q.box(0,.445,0,.4,.045,.39,0x2e2320,7);q.box(0,.41,0,.41,.035,.4,pine,2);for(const x of [-.18,.18]){q.box(x,.215,-.17,.034,.40,.034,pine,2);q.box(x,.375,.185,.034,.72,.034,pine,2)}q.box(0,.70,.185,.39,.085,.026,pine,2);q.box(0,.2,.185,.34,.03,.02,pine,2)}
  N.rows.forEach((v,j)=>N.cols.forEach(([u,w],i)=>{
    m.slab(u-w/2,u+w/2,.70,.73,v-N.depth/2,v+N.depth/2,0xe6cda1,2);for(const x of [-1,1])for(const z of [-1,1])m.tub(u+x*(w/2-.06),v+z*(N.depth/2-.06),F,.70,.021,0x6f757b,3,1,9)
    for(const e of [-.28,.28]){chair(u+e,v+.52,0);chair(u+e,v-.52,PI)}shadow(fx,u,v,w+.35,1.75,120)
    for(const [e,h]of [[0,0x2a1d18],[.06,0xa33324]])s.tub(u-w/2+.12+e,v,.73,.81,.022,h,7,1,8,.018,2);if((i+j)%3===1){s.box(u+.2,.737,v+.15,.38,.014,.28,0x3a2a22,7);s.tub(u+.16,v+.15,.745,.82,.06,0x211a18,7,1,14,.1);s.tub(u+.16,v+.15,.808,.81,.09,0xe8cf9a,7,1,14,.09,2)}
  }))
  // 床の矢印札と、列を示す白い点。
  for(const [u,v]of [[.6,1.9],[.43,.73],[.28,-.54],[.1,-1.8],[-.05,-3.05],[-.2,-4.3]])put('step',[u-.15,v+.15],[u+.15,v+.15],F+.004,F+.004,0,[v+.15,v-.15])
  for(let i=0;i<17;i++){const v=2.2-i*.4;for(const u of [.82+.13*(v-2.2)/2.2,1.52+.1*v/2])m.tub(u,v,F,F+.004,.016,0xe9e7e2,0,1,8,.016,2)}
  // 壁の額。東は読める文だけを描き、中央の挿絵は写さない。西の書は未読。
  const frame=(n,u,v0,v1,y0,y1,e)=>{const x=u+e*.022;m.slab(Math.min(u,x),Math.max(u,x),y0-.012,y1+.012,v0-.012,v1+.012,0x1c1614);put(n,e>0?[x+.004,v1]:[x-.004,v0],e>0?[x+.004,v0]:[x-.004,v1],y0,y1)}
  frame('panel',b,-1.35,1.75,1.27,2.2,-1);frame('brush',a,-.8,.85,1.53,2.27,1)
  // 窓際の氷菓。冷凍の陳列台、鋼の台、紙の器、幼児用の椅子。
  const [i0,i1,i2,i3]=N.ice,[h0,h1,h2,h3]=N.steel
  m.slab(i0,i1,F,.78,i2,i3,0xe8e7e3);m.slab(i0,i1,.78,.81,i2,i3,0x8d8a86,3);m.slab(i0+.07,i1-.05,.79,.795,i2+.07,i3-.07,0xdff2f5,4,.95);for(let i=0;i<5;i++)for(let k=0;k<2;k++)s.box(i0+.25+k*.5,.83,i2+.18+i*.205,.44,.05,.17,[0xe79aa0,0x9fae49,0xf2dfae,0x5f392d,0xefdc78][i],7)
  for(const v of [i2+.03,i3-.03])m.slab(i1-.12,i1-.06,.81,1.22,v-.012,v+.012,0x4f4d4c,3);m.slab(i1-.4,i1-.02,1.21,1.25,i2,i3,0x4f4d4c,3);m.box(i1-.21,1.40,(i2+i3)/2,.02,.27,.95,0xf2f1ec);put('ice',[i1-.223,i2+.115],[i1-.223,i3-.115],1.27,1.53)
  m.slab(h0,h1,F,.84,h2,h3,0x55524f,3);m.slab(h0-.02,h1,.84,.87,h2,h3,0xb6b5b1,3);m.slab(h0-.005,h0,.1,.8,h2+.1,h2+.75,0x3e3c3b,3)
  for(const [v,n,c0]of [[h2+.25,7,0xf3f1ec],[h2+.42,12,0xf3f1ec],[h2+.72,13,0xc9a578]])for(let i=0;i<n;i++)s.tub(h1-.25,v,.87+i*.035,.90+i*.035,.036,c0,7,1,11,.043,2);shadow(fx,(i0+i1)/2,(i2+i3)/2,1.8,1.7,110)
  for(const [u,v]of N.high){const q=turned(s,u,v,PI/2);q.box(0,.55,0,.36,.04,.34,0xf3f2ee,7);q.box(0,.74,.16,.34,.36,.03,0xf3f2ee,7);for(const x of [-.19,.19])q.box(x,.66,0,.03,.12,.36,0xf3f2ee,7);q.box(0,.72,-.18,.4,.03,.05,0xf3f2ee,7);for(const x of [-.17,.17])for(const z of [-.16,.16])q.rod([x*1.35,F,z*1.35],[x,.55,z],.017,0x86898c,3,1,7)}
  // 天井。太い銀の可とう管、中央の空調、白い筒形の照明。
  for(const [u,e]of [[-2.75,1],[2.95,-1]]){const p=[[u,3.72,3.8],[u,3.5,2.4],[u+.1*e,3.45,.4],[u+.45*e,3.5,-1.8],[u+.5*e,3.72,-4.2]];for(let i=0;i<4;i++)for(let k=0;k<8;k++){const f=t=>p[i].map((q,j)=>q+(p[i+1][j]-q)*t);m.rod(f(k/8),f((k+1)/8),.19+.012*(k%2),0xb4b7b9,3,.98,14,.19+.012*((k+1)%2))}}
  cassette(m,.35,-2.6,3.3);m.slab(-.1,.8,3.2,3.7,.3,1.3,0xa9adaf,3);m.slab(-.05,.75,3.19,3.2,.35,1.25,0xf2f1ee)
  for(const u of [-3.1,-1.2,1.75,3.55])track(m,u,-4.7,4.1,1.5,3.0,0xeceae6,0xfff8e8)
}
