// C-106 PAULANER IMBISS。赤い壁とれんがの壁、黒い鉄骨と網、裸電球、紺の品書きが並ぶ注文台。
import {K} from './hall-n02-kit.js'
import {F,CEIL,P1,P2,LOW} from './hall-n02-plan.js'
import {HEAD} from './hall-n02-front.js'
import {box3,beams,columns,air,rail,bulb,sheetWall} from './hall-n02-shell.js'
export function paulaner({b,d,g,fx,p,r,mobile}){
  const l=P1+.06,e=P2-.06,f=LOW-.012,back=-8.6,line=-6,dark=0x2a292d,cream=0xeed3a6,n=mobile?10:18
  box3(b,l,e,back,f,{ceil:0xd2c8b6,left:[0xb63c20,K.wash,1.7]})
  b.quad([l,F,f],[e,F,f],[e,F,-4.4],[l,F,-4.4],0x9f978b,K.concrete);b.quad([l,F,-4.4],[e,F,-4.4],[e,F,back],[l,F,back],0xc89c64,K.plank)
  // れんがは腰から 2.75m まで。上は灰褐色の壁。
  b.quad([e,F,-4.9],[e,F,f],[e,2.75,f],[e,2.75,-4.9],0xa9583c,K.brick,1.5);b.quad([e,2.75,-4.9],[e,2.75,f],[e,CEIL,f],[e,CEIL,-4.9],0x8d857a)
  b.quad([e,F,back],[e,F,-4.9],[e,CEIL,-4.9],[e,CEIL,back],0xe6e1d6);sheetWall(b,l,e,back,F,CEIL,0xe9e5da)
  sheetWall(b,l,e,LOW-.10,HEAD,CEIL,0x7c3a2a)
  beams(b,l,e,-4.9,f,[2.9,-.65,-4.35],1.45);columns(b,fx,1)
  for(const u of [19.72,19.98])b.rod([u,3.34,-4.8],[u,3.34,f],.062,dark,K.matte,0,mobile?6:10)
  for(const v of [3.5,1.6,-.3,-2.2,-4])rail(b,[l,v],[e,v],dark,3.24)
  air(b,[[22.3,1.5,0x35322f],[16.7,.5,0x35322f],[21.9,-3.2,0x35322f]])
  // 天井から弛ませた暗い網。
  const net=(a,c,v0,v1,sag)=>{const m=mobile?5:9;for(let i=0;i<m;i++){const y=t=>3.40-sag*Math.sin(Math.PI*t)-.03*Math.sin(t*9),s=i/m,t=(i+1)/m,u=q=>a+(c-a)*q;g.quad([u(s),y(s),v1],[u(t),y(t),v1],[u(t),y(t)+.05,v0],[u(s),y(s)+.05,v0],0x383431,K.matte,1)}}
  net(14.1,17.3,1.8,3.2,.34);net(17.5,21.0,1.6,3.0,.30);net(20.6,23.9,.2,1.2,.30);net(14.2,17.6,-1.9,-.5,.32);net(18.0,21.4,-2.2,-.9,.36);net(20.4,23.8,-4.2,-3.0,.30)
  const bulbs=[];[3.5,1.6,-.3,-2.2,-4].forEach((v,j)=>[14.75,16.7,18.65,20.6,22.55].forEach((u,i)=>bulbs.push([u+(j%2)*.75,v,2.52+((i*3+j*2)%4)*.07])))
  for(const [u,v,y] of bulbs)if(u<e-.1)bulb(b,u,v,y,0x222226,.062,mobile?6:10)
  // 注文台の上の下がり天井。低い灯りと白い奥壁。
  b.slab(l,e,back,-4.9,2.90,CEIL,cream,K.matte,0,36)
  for(let j=0;j<2;j++)for(let i=0;i<6;i++)b.cyl(14.6+i*1.75,-5.45-j*1.6,2.893,2.899,.055,.055,0xfff3d8,K.glow,1.15,mobile?6:12,2)
  b.slab(15.3,22.6,line-.70,line,F,1.0,0x9e998f,K.block,0,15);b.slab(15.24,22.66,line-.74,line+.06,1.0,1.05,0xe9e6de,K.plastic);fx.under(18.95,line+.08,7.6,.8,.36)
  // 品書きの枠。六枚が切れ目なく続く。
  const w=(22.55-15.35)/6,at=i=>15.35+w*i,z=line+.02
  for(const y of [2.10,2.72,2.88])b.slab(15.33,22.57,z-.03,z,y-.012,y+.012,dark,K.matte)
  for(let i=0;i<=6;i++)b.slab(at(i)-.014,at(i)+.014,z-.03,z,2.05,2.90,dark,K.matte)
  b.slab(15.35,22.55,z-.028,z-.018,2.11,2.71,0x121b3a,K.matte)
  ;['beer','alcoholB','food','grillA','grillB','sweets'].forEach((q,i)=>p.hang(r[q],[at(i)+.01,z],[at(i+1)-.01,z],2.112,2.708,.004,.55))
  p.hang(r.sBeer,[at(0)+.05,z],[at(1)-.35,z],2.725,2.905,.02);p.hang(r.sPick,[at(1)-.28,z],[at(1)+.55,z],2.725,2.915,.02)
  p.hang(r.sFood,[at(2)-.12,z],[at(3)-.30,z],1.87,2.085,.02);p.hang(r.sOut,[at(4)-.02,z],[at(5)-.03,z],1.85,2.085,.02)
  // 台の両脇で吊る円い札。
  const round=(q,u,v)=>{d.disc(u,2.36,v,.29,.022,[0,1],0x1a1f33,K.matte,0,mobile?16:30);p.hang(q,[u-.285,v],[u+.285,v],2.075,2.645,.026);d.rod([u,2.65,v],[u,2.90,v],.012,dark,K.matte,0,5);d.cyl(u,v,2.88,2.90,.05,.05,dark,K.matte,0,8)}
  round(r.order,14.95,-5.35);round(r.back,23.35,-5.35)
  // 返却口。台の東の腰高の受け台。
  b.slab(22.72,e,line-.6,line-.05,F,.92,0xb2b4b4,K.metal,0,29)
  // 厨房の棚と作業台。
  b.slab(15,24,back+.05,back+.65,F,.88,0xb8bbbc,K.metal,0,20);for(const y of [1.42,1.80])b.slab(18.4,23.9,back+.02,back+.42,y,y+.025,0xb8bbbc,K.metal)
  // 赤い壁の額。向かって左が窓側。
  const west=(q,v,y,w,h)=>{b.slab(l,l+.022,v-w/2,v+w/2,y-h/2,y+h/2,0x2a1f1c,0,0,58);p.hang(q,[l,v+w/2-.006],[l,v-w/2+.006],y-h/2+.006,y+h/2-.006,.026)}
  ;[['p7',4.02,2.02,.36,.36],['p5',4.02,1.56,.40,.32],['p1',3.42,1.98,.54,.40],['p4',2.86,1.62,.36,.46],['p5',2.52,2.38,.30,.24],['p3',2.36,2.0,.44,.34],['p8',1.80,1.76,.40,.57],['p1',.10,2.04,.72,.54],['p2',-.86,1.98,.66,.60],['p6',-1.78,2.06,.92,.67],['p7',-2.66,1.98,.42,.42],['p3',-2.72,1.52,.52,.40],['p4',-3.40,1.86,.40,.51],['p2',-4.05,2.02,.56,.51]].forEach(q=>west(r[q[0]],...q.slice(1)))
  const round2=(u,v,s)=>{b.disc(u,2.08,v,.40,.03,[s,0],0xf2efe6,K.plastic,0,mobile?18:36);p.hang(r.seal,s>0?[u,v+.39]:[u,v-.39],s>0?[u,v-.39]:[u,v+.39],1.69,2.47,.034)}
  round2(l,.98,1);round2(e,-1.05,-1)
  // 壁の小さな灯り。広がりは壁の材質が受け持つ。
  const wallLamp=(u,v,s,two)=>{d.cyl(u+s*.02,v,2.20,2.36,.028,.028,0x8d6a32,K.metal,0,8);for(const o of two?[-.09,.09]:[0]){d.rod([u,2.28,v],[u+s*.09,2.28,v+o],.008,0x8d6a32,K.metal,0,4);d.ball(u+s*.11,2.28,v+o,.042,0xffdc9c,K.glow,1.12,8,5)}}
  for(const v of [3.4,1.7,0,-1.7,-3.4])wallLamp(l,v,1,true);for(const v of [3,1.5,0,-1.5,-3,-4.5])wallLamp(e,v,-1,false)
  // れんがの壁に掛けた無地の赤い上衣と民族衣装。番号や徽章は判読できず付けない。
  const on=(v,y,o=.05)=>[e-o,y,v],face=(q,c,k=0)=>d.quad(...q,c,k)
  const s=1.35,red=0xc01b22
  face([on(s-.25,1.36,.06),on(s+.25,1.36,.06),on(s+.24,2.02,.06),on(s-.24,2.02,.06)],red)
  for(const i of [-1,1]){face([on(s+i*.24,1.99),on(s+i*.45,1.80),on(s+i*.37,1.70),on(s+i*.235,1.78)],0xb0181f);face([on(s+i*.25,1.36,.05),on(s+i*.25,1.36,.004),on(s+i*.24,2.02,.004),on(s+i*.24,2.02,.05)],0x8f1218)}
  face([on(s-.24,2.02,.058),on(s+.24,2.02,.058),on(s+.09,2.09,.05),on(s-.09,2.09,.05)],red);d.rod(on(s,2.09,.03),on(s,2.20,.01),.006,0xa8a8a8,K.metal,0,4)
  const t=-3.55
  face([on(t-.15,1.80,.08),on(t+.15,1.80,.08),on(t+.17,2.06,.07),on(t-.17,2.06,.07)],0xd97f92);for(const i of [-1,1]){face([on(t+i*.17,2.06,.07),on(t+i*.29,1.98,.06),on(t+i*.26,1.86,.06),on(t+i*.15,1.92,.07)],0xf0ebe0);face([on(t+i*.02,2.05,.085),on(t+i*.11,2.05,.085),on(t+i*.09,2.16,.06),on(t+i*.05,2.16,.06)],0xf0ebe0)}
  for(let i=0;i<8;i++){const q=i/8,o=(i+1)/8,c=i%2?0xd98496:0xc96d82;face([on(t-.33+.66*q,1.20,.05+.09*Math.sin(Math.PI*q)),on(t-.33+.66*o,1.20,.05+.09*Math.sin(Math.PI*o)),on(t-.15+.30*o,1.80,.05+.04*Math.sin(Math.PI*o)),on(t-.15+.30*q,1.80,.05+.04*Math.sin(Math.PI*q))],c)}
  face([on(t-.17,1.26,.15),on(t+.17,1.26,.15),on(t+.10,1.80,.098),on(t-.10,1.80,.098)],0x2f8a62);d.rod(on(t,2.12,.03),on(t,2.26,.01),.006,0xa8a8a8,K.metal,0,4)
  // 台の上。樽から注ぐ塔、レジ、飲料の機械、ソフトクリームの立体。
  for(const u of [16.35,16.62]){d.cyl(u,line-.38,1.05,1.66,.065,.065,0xc7c4ba,K.metal,0,n);d.ball(u,1.67,line-.38,.066,0xc7c4ba,K.metal,0,n,5);for(const o of [-.03,.03]){d.rod([u+o,1.52,line-.32],[u+o,1.50,line-.22],.010,0xb48b3a,K.metal,0,6);d.rod([u+o,1.55,line-.30],[u+o,1.66,line-.27],.012,0x1c2c5c,K.matte,0,6)}}
  d.slab(16.1,16.9,line-.32,line-.08,1.05,1.075,0xa9acad,K.metal)
  for(const u of [15.75,17.75,19.0]){d.box(u,line-.40,1.05,1.12,.32,.30,0x2a2a2e,K.plastic);d.box(u,line-.46,1.12,1.38,.36,.03,0x18181c,K.plastic);d.box(u,line-.445,1.14,1.36,.32,.006,0xb9d2e2,K.glow,.7)}
  for(let i=0;i<(mobile?4:9);i++){const u=19.9+i*(mobile?.22:.10);d.cyl(u,line-.2,1.05,1.17,.034,.040,0xe78a2a,K.plastic,0,8,1)}
  d.lathe(21.1,line-.36,[[.10,1.05],[.24,1.12],[.25,1.13]],0x1d1d20,K.metal,0,n);d.ball(21.1,1.12,line-.36,.20,0xd98a34,K.matte,0,10,4,.06)
  d.cyl(22.3,line-.30,1.05,1.38,.07,.13,0xe89a2c,K.tile,.05,n);for(let i=0;i<4;i++)d.ball(22.3,1.42+i*.10,line-.30,.17-i*.036,0xf4f1ea,K.plastic,0,n,6,.075)
  for(let i=0;i<(mobile?5:11);i++){const u=18.7+i*(mobile?1:.47),k=[0xb98a52,0xe8e6e0,0xb98a52,0x4a7a9a][i%4];for(const y of [1.445,1.825])d.box(u,back+.22,y,y+.13+((i*5)%3)*.04,.36,.28,k,K.matte)}
  // 銀の樽。床に三本、上に二本。
  const keg=(u,v,y)=>{d.lathe(u,v,[[.15,y],[.185,y+.03],[.185,y+.12],[.195,y+.14],[.185,y+.16],[.185,y+.34],[.195,y+.36],[.185,y+.38],[.185,y+.47],[.15,y+.50],[.15,y+.55],[.02,y+.55]],0xc4c2ba,K.metal,0,n);d.cyl(u,v,y+.20,y+.31,.187,.187,0x1d3f8f,K.plastic,0,n,0)}
  for(const [u,v,y] of [[13.98,-4.25,F],[13.98,-4.75,F],[13.98,-5.25,F],[14.44,-5.0,F],[14.44,-5.5,F],[13.98,-4.5,.57],[13.98,-5.0,.57],[14.2,-5.25,.57]]){keg(u,v,y);if(y===F)fx.under(u,v,.55,.55,.35)}
  // 赤い縁の棚。商品名は判読できず色だけ。
  const a0=23.38,a1=e-.02,c0=-5.6,c1=-4.88;for(const u of [a0,a1])for(const v of [c0,c1])d.box(u,v,F,1.42,.035,.035,0xc3272c,K.metal)
  for(const y of [.10,.50,.90,1.38]){d.slab(a0,a1,c0,c1,y,y+.03,0xc3272c,K.metal);if(y<1.3)for(let i=0;i<(mobile?6:12);i++){const u=a0+.09+(i%4)*.21,v=c0+.12+Math.floor(i/4)*.24;d.cyl(u,v,y+.03,y+.22,.032,.032,[0x7a2a1c,0x2c2c30,0xb8762c][(i+Math.round(y*10))%3],K.plastic,0,7,1);d.cyl(u,v,y+.22,y+.27,.018,.014,0xd8d2c4,K.plastic,0,6,1)}}
  fx.under(23.8,-5.24,1.1,.95,.36)
  for(const [u,v] of [[17,-4.97],[17,-3.73]]){d.cyl(u,v,F,.045,.17,.15,0x8f8b82,K.metal,0,n);d.cyl(u,v,.045,.95,.024,.024,0xb8b4a8,K.metal,0,8);fx.under(u,v,.5,.5,.35)}
  d.quad([17,.88,-4.97],[17,.88,-3.73],[17,.93,-3.73],[17,.93,-4.97],0xc22630)
  for(const [u,v] of [[14.42,3.2],[14.42,1.32],[14.42,-.56],[23.44,3.2],[23.44,1.32],[23.44,-.56],[21.42,2.5],[21.42,.7],[16.06,.86]]){d.box(u+.1,v,.745,.90,.10,.07,0x2b2a2e);d.cyl(u-.05,v+.05,.745,.86,.025,.02,0xc42a22,K.plastic,0,8,1)}
  // 台の上と下に貼った紙。
  const paper=(q,u,y,w,h,o=.012)=>p.hang(q,[u-w/2,z],[u+w/2,z],y,y+h,o)
  paper(r.only,at(3)-.18,2.62,.40,.33,.03);paper(r.hand,at(3)+.30,2.50,.52,.37,.034);paper(r.combo,at(4)-.38,2.73,.33,.19);paper(r.tornado,at(4)+.02,2.735,.34,.19,.03);paper(r.buns,at(2)+.86,2.33,.62,.30,.02);paper(r.wurst,at(4)+.52,2.74,.36,.205,.03)
  paper(r.roll,at(3)+.55,1.80,.40,.31);paper(r.fries,at(4)+.02,1.80,.30,.30,.028)
  p.hang(r.exit,[18.15,LOW-.11],[17.75,LOW-.11],2.52,2.72,.03,1);b.slab(17.73,18.17,LOW-.135,LOW-.10,2.50,2.74,0xe8e8e4,K.plastic)
  // 戸の上の黄色い帯。
  p.hang(r.banner,[16.92,LOW],[18.70,LOW],2.50,2.735,.062)
  const out=(q,a,c,y,h)=>p.both(q,[a,LOW],[c,LOW],y,h,.007)
  out(r.germany,13.62,15.17,.44,2.29);out(r.beers,15.23,16.0,.44,2.29);out(r.seal,16.13,16.75,1.42,2.04)
  out(r.seal,18.92,19.54,1.42,2.04);out(r.fest,19.74,20.58,1.20,2.27);out(r.feast,20.63,24.24,.16,2.33)
}
