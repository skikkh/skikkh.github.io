// 奥のデッキ、窓辺の簡易テント、飲食のできるテラス。
import {site} from './hall-c06-kit.js'
import {deckLevel as D,rails} from './hall-c06-floor.js'
import {tone,tent,canopy,railing,fan,cooler,chain} from './hall-c06-entrance.js'
const {F,B,R}=site
export function terrace(kit){
  const {solid:g,glass,sign,block,seat,M,Z}=kit
  // デッキの残り。テントの縁は棟が斜めなので F 座標の多角形で継ぐ。
  const deck=(points,zone)=>g.use(F,zone,M.deck).face(points.map(([u,v])=>[u,D,v]),tone.plank,[0,1,0])
  const ne=[8.12,23.37],nw=[-1.76,21.72],sw=[-5.07,41.44],se=[4.82,43.10]
  deck([[-5.1,20.6],[8.98,20.6],ne,nw,[-5.1,21.16]],Z.open);deck([[-5.1,21.16],nw,sw],Z.open);deck([nw,ne,se,sw],Z.tent)
  const skirt=(a,b)=>g.use(F,Z.open,M.deck).face([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],D,b[1]],[a[0],D,a[1]]],tone.side)
  skirt([8.98,20.4],ne);skirt(ne,se);skirt(se,sw)
  railing(kit,F,[8.98,20.45],[8.14,23.35],{zone:Z.open});railing(kit,F,[-5.07,41.47],[4.80,43.12],{zone:Z.tent})
  // ラウンジ西の白い簡易テント3張り。支柱の足元に重り、窓側に日よけ。
  for(const v of [13.02,16.05,19.08])canopy(kit,F,-.12,v,2.96,D,D+2.12,D+2.95,Z.open,true)
  tent(kit,R,{half:4.95,v0:0,bays:4,zone:Z.tent,base:D,centre:[],ends:[{at:-1,bottom:3.05},{at:1,bottom:3.05}]})
  // 東の半透明シート。骨の間に張られ、裾は床まで届く。
  for(let i=0;i<4;i++){
    glass.use(R,Z.tent,1).face([[4.99,D+.02,i*5+.07],[4.99,D+.02,i*5+4.93],[4.99,3.36,i*5+4.93],[4.99,3.36,i*5+.07]],[.95,.97,.98],[-1,0,0])
    for(const y of [D+.35,2.05])g.use(R,Z.tent,M.metal).bar([4.96,y,i*5],[4.96,y,i*5+5],.035,.05,tone.alu,false)
    for(let j=1;j<4;j++)g.kind(M.metal).bar([4.97,D,i*5+j*1.25],[4.97,3.3,i*5+j*1.25],.022,.022,tone.alu,false)
  }
  // 西は開け、端の間に斜めの筋交い。
  for(const v of [0,15])for(const s of [0,1])g.use(R,Z.tent,M.metal).bar([-4.95,s?3.2:.75,v+.1],[-4.95,s?.75:3.2,v+4.9],.035,.05,tone.alu,false)
  for(const v of [5,10,15]){fan(kit,R,-4.86,2.86,v,1,.2,Z.tent);fan(kit,R,4.86,2.86,v,-1,-.2,Z.tent)}
  // 折りたたみ長机と、白・灰茶が交じる樹脂椅子。
  const white=[.94,.93,.90],taupe=[.56,.525,.47]
  let n=0
  for(const u of [-3.25,0,3.10])for(let r=0;r<6;r++){
    const v=4.15+r*2.42+(u===0?.35:0)
    if(u<0&&r===0)continue
    seat('longTable',R,u,D,v,Math.PI/2)
    for(const s of [-1,1])for(const o of [-.45,.45]){
      n++
      const k=(n*7+r*3)%5<2?taupe:white,j=((n*13)%7-3)*.018
      seat('resin',R,u+s*(.62+Math.abs(j)),D,v+o+j,-s*Math.PI/2+j*2.2,k)
    }
    block(R,u-.84,u+.84,v-.93,v+.93)
  }
  machines(kit)
  cooler(kit,R,4.30,1.55,D,Z.tent,Math.PI)
}
// 小型の2段クレーン機2列と、給茶機、黒い抽選式の機械。北西の柱の内側に並ぶ。
function machines(kit){
  const {solid:g,glass,sign,block,M,Z}=kit,z=Z.tent,w=[.93,.93,.925],u0=-4.55
  for(let i=0;i<2;i++){
    const v0=.42+i*.98,v1=v0+.94,u1=u0+.62
    g.use(R,z,M.paint).box(u0,u1,D,D+.09,v0,v1,[.32,.33,.35],'y-')
    for(const y of [D+.09,D+.98]){
      // 台座の操作面と、透明な景品室。
      g.box(u0,u1,y,y+.30,v0,v1,w).box(u1,u1+.012,y+.20,y+.26,v0+.10,v0+.42,[.13,.27,.60],'u-').box(u1,u1+.012,y+.20,y+.26,v1-.42,v1-.10,[.13,.27,.60],'u-')
      for(const v of [v0+.16,v1-.16])g.rod([u1,y+.11,v],[u1+.02,y+.11,v],.075,.07,[.12,.36,.46],14)
      g.box(u0,u0+.03,y+.30,y+.86,v0,v1,[.80,.84,.86]).box(u0,u1,y+.83,y+.89,v0,v1,w)
      for(const a of [u0+.012,u1-.012])for(const b of [v0+.012,v1-.012])g.kind(M.metal).box(a-.012,a+.012,y+.30,y+.84,b-.012,b+.012,tone.alu,'y-y+').kind(M.paint)
      glass.use(R,z,0).box(u0+.03,u1-.004,y+.30,y+.83,v0+.004,v1-.004,[.90,.95,.97],'y-y+u-')
      for(const v of [v0+.25,v1-.25]){g.kind(M.metal).bar([u0+.05,y+.78,v],[u1-.05,y+.78,v],.02,.02,tone.alu,false).bar([u0+.33,y+.62,v],[u0+.33,y+.78,v],.02,.02,tone.alu,false);for(const s of [-1,1])g.bar([u0+.33,y+.62,v],[u0+.33,y+.54,v+s*.06],.012,.012,tone.alu,false);g.kind(M.paint)}
      sign(R,'wait','u+',[u1+.002,y+.62,(v0+v1)/2],.40,z)
    }
    block(R,u0,u1,v0,v1)
  }
  g.use(R,z,M.paint).face([[u0+.05,D+.12,2.365],[u0+.60,D+.12,2.365],[u0+.60,D+1.80,2.365],[u0+.05,D+1.80,2.365]],w,[0,0,1]);sign(R,'gigo','v+',[u0+.33,D+1.34,2.368],.42,z)
  // ラウンジと同型の給茶機。
  g.use(R,z,M.paint).box(u0,u0+.60,D,D+1.72,2.62,3.26,[.93,.93,.925],'y-').box(u0+.60,u0+.608,D+.30,D+.86,2.92,3.20,[.93,.64,.10],'u-').box(u0+.608,u0+.615,D+.42,D+.72,2.96,3.16,[.11,.08,.07],'u-').box(u0+.60,u0+.70,D+.27,D+.31,2.94,3.18,[.95,.66,.12],'u-')
  sign(R,'drinks','u+',[u0+.602,D+1.12,2.94],.50,z,{glow:.25});block(R,u0,u0+.62,2.62,3.26)
  g.use(R,z,M.paint).box(u0,u0+.66,D,D+1.78,3.42,4.18,tone.black,'y-').box(u0+.66,u0+.668,D+.74,D+1.36,3.50,4.10,[.10,.10,.13],'u-').box(u0+.66,u0+.80,D+.60,D+.70,3.46,4.14,[.13,.13,.14],'u-')
  sign(R,'burst','u+',[u0+.662,D+1.60,3.80],.68,z,{glow:.3});sign(R,'wait','u+',[u0+.671,D+1.05,3.80],.42,z);block(R,u0,u0+.82,3.42,4.18)
}
