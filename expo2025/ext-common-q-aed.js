// AEDの箱の手本（共通部品Q）。下の台、窓付きの箱、薄いふた、左の黒い取っ手、赤い札、AEDの印。
// 形と寸法は協会の実写292番（近い方）と310番。箱の色は白い分別箱と同じ。赤い札の3行の字は読めないので地だけ置く（未確認）。
// 局所座標は ごみ箱の手本と同じ: x=向かって左から右、y=上、z=手前。扉の面が z=0。[x,z,向き]は幅の中央
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {roofs,poles} from './west-rest-plan.js'
import {glyph,mesh,rect,circle,roundRect} from './ext-common-q-bins.js'
// [x, z, 向き, 印のある側面(1=右, -1=左), コンクリートの重し]。写真に写った側面にだけ印を付ける
export const aeds=[
  [-726.23,-321.01,5.307,1,0] /* 292 棟44-9の南東の前 */,
  [-757.81,-500.35,.588,2,0] /* 310 L77の北の壁の西寄り。左の印は281から見える */,
  [-30.89,-142.94,1.661,0,1] /* 406 静けさの森の北、店の前の植え込みの際 */,
  [-42.23,-51.80,1.002,-1,1] /* 419 静けさの森の南、店の前。418からも見える */,
  [-633.52,-610.55,2.118,1,0,1] /* 259 フューチャーライフヴィレッジ。262からも同じ所に出る */,
  [101.48,-89.33,3.299,0,0] /* 181 コモンズAの案内端末の隣 */,
  [75.25,118.80,3.392,2,0] /* 24・25 免税センターの赤い看板の右。印は両側に写っている（2=両側） */,
  [463.63,-85.12,4.868,-1,0,1] /* 119 東ゲートの内側、植え床の長椅子の間 */,
  [460.36,-147.36,0.657,0,0] /* 115 東ゲートの内側、長椅子の右 */,
  [-253.74,-221.67,0.662,-1,0,0] /* 711 北西の昇降機の脇 */,
  [-607.47,-494.24,5.350,-1,0,1] /* 320 西の波板の壁の前、長椅子の間 */,
  [243.29,232.42,3.997,0,0,0] /* 671 南東の昇降機の手前 */,
  [334.72,34.29,0.126,-1,0,0] /* 599 柱63の脇 */,
  [-325.58,86.72,2.855,1,0,1] /* 723 休憩所1の布の屋根の前 */,
  [-224.96,37.90,6.251,0,0,0] /* 857 国旗の並ぶ館の壁の前 */,
  [30.89,-71.61,6.047,-1,1,0] /* 344 静けさの森、石積みの前 */,
  [-646.67,-306.79,0.543,1,0,0] /* 966 西の広場の柱の脇 */,
  [258.03,-169.60,2.574,-1,0,0] /* 622 柱52の脇、長椅子の端 */,
  [-131.42,-309.6,4.125,1,0,0] /* 705 門27の外の柱の脇 */,
  [-183.3,-282.83,.975,-1,0,1] /* 707 門24の外の柱の脇、木の格子の前 */,
  [-306.805,-33.381,6.18,-1,0,0] /* 570 柱7の内側、警備用の小部屋の角。569からも同じ所に出る */,
  [45.315,-333.85,4.578,1,0,1] /* 697 柱36の外側の脇 */,
  [39.46,-290.75,4.869,1,0,0] /* 909 空の広場の北、植え込みの際。位置は点群 */,
  [375.4,-133.4,2.765,0,0] /* 146 東の植え込みの縁。1地点だけ（誤差約0.4m）。側面の印は写っていない */,
  [-531.375,-204.34,.618,2,0,0] /* 918・924・925 西の広場の街灯の先、道の角。印は両側 */,
  [257.168,-243.819,.2911,0,0,0] /* 690 リング北の棟の「公式MAP」の貼り紙の下。前は service-north.js のぼやけた箱（地図の販売機と誤認）だった */
]
// 51・52の実写。水辺の休憩所の自動販売機の左の白い箱。幅0.87m、高さ1.45m。奥行きは写真に写らない（0.6mと仮定、未確認）
export const lockers=[[-17.31,189.84,-1.0768]]
// 西の団体休憩所の海沿いの道路灯。位置と付く物は west-rest-plan.js の poles。[X, Z, 付く物, 白い器具の高さ]
const seaPoles=['A','B'].flatMap(k=>{const {at}=roofs[k];return poles[k].map(([u,v,kind,h])=>[at[0]+at[2]*u-at[3]*v,at[1]+at[3]*u+at[2]*v,kind,h])})
const WHITE=0xe8ebed,SEAM=0x3b3e42,BLACK=0x191a1d,RED=0xc3203a,MARK=0xa81d2c,PAPER=0xf2f2f2,YELLOW=0xf0b84a,W=.411,D=.261,S=.945
function buildLocker(){
  const m=mesh(),{poly}=m,w=.435,h=1.45,d=.6
  const shell=(a,b,y0,y1,back,front,hex)=>{const p=[[a,y0,front],[b,y0,front],[b,y1,front],[a,y1,front],[a,y0,back],[b,y0,back],[b,y1,back],[a,y1,back]];for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7]])poly(f.map(i=>p[i]),hex)}
  shell(-w+.02,w-.02,0,.05,-d+.02,-.02,SEAM);shell(-w,w,.05,h,-d,0,WHITE)
  for(const f of [rect(.055,.06,.07,h-.02),rect(-w+.012,-w+.016,.07,h-.02),rect(w-.016,w-.012,.07,h-.02),rect(-w+.012,w-.012,h-.024,h-.02)])poly(f.map(p=>[p.x,p.y,.0015]),SEAM)
  shell(-.13,-.085,1.0,1.13,0,.022,0x9ba1a4)
  return m.done()
}
// z=海側、x=南向きの長手。先細りの柱、海側へ出る薄い灯具。太さと高さは実写328・287、付く物は280・281・283・287から
function buildPole({kind,h}){
  const m=mesh(),{poly}=m,INK=0x3a3d44,INK2=0x2b2d31,ASH=0xb9bdc0
  let up=0
  const turn=(cx,cz,prof,hex,n=18)=>{for(let k=0;k+1<prof.length;k++)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,[r,y]=prof[k],[R,Y]=prof[k+1],p=(r,y,a)=>[cx+r*Math.sin(a),up+y,cz+r*Math.cos(a)];poly([p(r,y,a),p(r,y,b),p(R,Y,b),p(R,Y,a)],Array.isArray(hex)?hex[k]:hex)}}
  const box=(x,y,z,a,b,c,hex)=>{const X=a/2,Y=b/2,Z=c/2,p=[[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z],[-X,-Y,-Z],[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z]].map(q=>[q[0]+x,q[1]+up+y,q[2]+z]);for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>p[i]),hex)}
  turn(0,0,[[.17,0],[.17,.025],[.09,.03],[.072,3.9],[.045,9.78],[.02,9.79],[.02,9.92]],INK,16)
  box(0,9.905,.05,.06,.05,.14,INK);box(0,9.925,.36,.316,.07,.52,INK);box(0,9.8855,.375,.26,.007,.43,ASH)
  if(kind===2){
    box(-.19,4.745,0,.38,.03,.03,ASH);box(-.36,4.675,0,.03,.15,.03,ASH);box(-.09,4.71,0,.06,.18,.1,ASH)
    turn(-.36,0,[[.0001,4.24],[.05,4.242],[.082,4.26],[.09,4.3],[.09,4.5],[.094,4.501],[.09,4.545],[.06,4.59],[.0001,4.61]],[INK2,INK2,INK2,INK2,ASH,ASH,ASH,ASH],16)
  }
  if(kind>1){
    for(const y of [3.34,3.48])turn(0,0,[[.074,y-.011],[.083,y-.008],[.083,y+.008],[.074,y+.011]],ASH,16)
    for(const e of [-1,1]){box(e*.11,3.41,0,.08,.08,.09,INK2);box(e*.21,3.416,0,.12,.012,.016,ASH);box(e*.275,3.4,0,.07,.03,.044,ASH)}
  }
  if(kind===1){
    up=h
    // 寸法は実写287（距離11m、1画素1.8mm）。柱を抱く帯2本とその先のボルト、台の箱、短い腕、つり下がる本体、黒い半球、下の細い帯
    for(const y of [.05,.15]){turn(0,0,[[.0775,y-.011],[.082,y-.009],[.082,y+.009],[.0775,y+.011]],0xb6bec1,20);for(const x of [-.05,.05])box(x,y,-.092,.014,.014,.045,0x8d9498)}
    turn(0,0,[[.0785,-.4],[.082,-.398],[.082,-.386],[.0785,-.384]],0x6c7276,20)
    box(0,.09,.115,.13,.18,.085,0xc9ced1);box(0,.09,.19,.045,.045,.09,WHITE)
    turn(0,.256,[[.0001,-.157],[.022,-.153],[.042,-.138],[.054,-.112],[.057,-.07],[.092,-.07],[.0975,-.062],[.092,.02],[.078,.085],[.062,.112],[.03,.122],[.0001,.124]],[BLACK,BLACK,BLACK,BLACK,0xb6bec1,WHITE,WHITE,WHITE,WHITE,WHITE,WHITE],24)
  }
  return m.done()
}
// 縦横の比は259・292・406・419番の角34点から。大きさは、同じ写真に写るリングの柱（42cm角）と比べて決めた（599・622・671・723番。前の値は約5%大きかった）。side=印のある側面、base=重し
function build({side:mk,base,tag}){
  // 中の寸法は前の大きさ（幅.435）で書き、最後にそろえて縮める
  const W=.435,D=.276,m=mesh(),{poly}=m,lift=base?.1:0
  const shell=(a,b,y0,y1,back,front,hex)=>{const p=[[a,y0,front],[b,y0,front],[b,y1,front],[a,y1,front],[a,y0,back],[b,y0,back],[b,y1,back],[a,y1,back]];for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>[p[i][0],p[i][1]+lift,p[i][2]]),hex)}
  const w=W/2,joint=.688,top=1.142
  if(base){
    // コンクリートの重し2本。前後に並び、間に細い溝、上に吊り具の穴、端に連結の金具のくぼみ
    for(const z of [-.41,-.108]){shell(-.37,.37,-lift,0,z,z+.292,0xb9bab6)
      const up=(l,hex)=>poly(l.map(p=>[p.x,lift+.0015,-p.y]),hex);for(const x of [-.17,.17])up(circle(x,-z-.146,.011,12),0x4b4d4e)
      for(const s of [-1,1]){const end=(l,hex)=>poly((s>0?l:l.reverse()).map(p=>[s*.3715,p.y,z+.146-p.x]),hex);end(roundRect(0,.055,.13,.035,.012),0x8b8c89);for(const x of [-.1,.1])end(circle(x,.055,.011,12),0x2c2d2e)}}
  }
  for(const x of [-w+.05,w-.05])for(const z of [-D+.045,-.05]){shell(x-.03,x+.03,.031,.045,z-.03,z+.03,0x9da1a5);shell(x-.011,x+.011,0,.033,z-.017,z+.017,BLACK)}
  shell(-w+.004,w-.004,.045,joint,-D,-.004,WHITE);shell(-w+.007,w-.007,joint,joint+.008,-D+.003,-.007,SEAM)
  shell(-w,w,joint+.008,top,-D,0,WHITE);shell(-w+.004,w-.004,top,top+.01,-D+.004,-.004,SEAM);shell(-w-.004,w+.004,top+.01,top+.036,-D-.004,.012,WHITE)
  // 面 at(x,y,手前へ) に絵を置く。front=扉、sideR=向かって右の側面、sideL=左の側面（x=手前の縁からの奥行き）
  const front=(p,h)=>[p.x,p.y+lift,h],sideR=(p,h)=>[w+h,p.y+lift,-p.x],sideL=(p,h)=>[-w-h,p.y+lift,p.x-D]
  const flat=(at,l,hex,h)=>poly(l.map(p=>at(p,h)),hex)
  // 扉の縁の溝とちょうつがい（右の側面に見える）。左の側面は溝だけ
  flat(sideR,rect(.024,.0265,joint+.02,top-.01),SEAM,.0015);flat(sideL,rect(D-.0265,D-.024,joint+.02,top-.01),SEAM,.0015)
  for(const y of [.80,1.045])flat(sideR,roundRect(.022,y,.012,.05,.004),0xb6bec1,.003)
  // 窓、取っ手、赤い札
  flat(front,roundRect(-.008,top-.178,.222,.108,.01),0xb6bec1,.002);flat(front,roundRect(-.008,top-.178,.212,.098,.008),0x24272b,.0045)
  shell(-w+.002,-w+.034,top-.36,top-.157,0,.028,BLACK);flat(front,circle(-w+.018,top-.31,.0075,14),0x8d9295,.0295)
  flat(front,rect(-.124,.108,top-.102,top-.024),RED,.003)
  // 赤い正方形、上の段にAEDの字、下に白い心臓の形と赤いいなずま
  const mark=(at,x,y,k)=>{
    flat(at,roundRect(x,y,.108*k,.108*k,.004*k),MARK,.003)
    const g=[...'AED'].map(c=>glyph(700,c)),wide=g.reduce((n,q)=>n+q.w,0),s=.088*k/wide;let u=x-.044*k
    for(const q of g){for(const f of q.f)flat(at,f.map(p=>({x:u+p.x*s,y:y+.018*k+p.y*s})),PAPER,.006);u+=q.w*s}
    const h=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2,c=Math.cos(a);h.push({x:x-.0023*k*16*Math.sin(a)**3,y:y-.0145*k+.00205*k*(13*c-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))})}
    const o={x,y:y-.016*k};for(let i=0;i<40;i++)flat(at,[o,h[i],h[(i+1)%40]],PAPER,.006)
    flat(at,[[.006,.02],[-.011,-.004],[-.001,-.004]].map(([a,b])=>({x:x+a*k,y:y-.018*k+b*k})),MARK,.009);flat(at,[[-.006,-.026],[.011,0],[.001,0]].map(([a,b])=>({x:x+a*k,y:y-.018*k+b*k})),MARK,.009)
  }
  // 側面の印の下の黄色い半円の札（119・262の実写。中の2行の字は読めないので地だけ）
  const badge=(at,x,y)=>{mark(at,x,y,1);if(tag){const l=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;l.push({x:x-.052*Math.cos(a)*(a<.01||a>3.13?1:.97),y:y-.055-.042*Math.sin(a)**.7})}flat(at,l,YELLOW,.003)}}
  mark(front,-.009,top-.306,1);if(mk>0)badge(sideR,.116,top-.082);if(mk<0||mk>1)badge(sideL,D-.116,top-.09)
  // 左の側面の奥、背面の板との間の黒い隙間（119・419の実写。右の側面には無い）
  flat(sideL,rect(.02,.036,joint+.012,top-.002),0x24272a,.002)
  const g=m.done();g.scale(S,S,S);return g
}
export function aedBoxes(scene,light,ground){
  const paint=light.material(10,null,[1.22,1.177,1.143],true);paint.vertexColors=true;const g={}
  const items=[...aeds.map(([x,z,t,side,base,tag=0])=>({x,z,t,side,base,tag,k:0,g:null})),...lockers.map(([x,z,t])=>({x,z,t,k:1,g:null})),...seaPoles.map(([x,z,kind,h])=>({x,z,t:2.158,kind,h,k:2,g:null}))]
  return p=>{for(const e of items){
    const on=(p.x-e.x)**2+(p.z-e.z)**2+p.y**2<(e.k===2?260:90)**2
    if(on&&!e.g){const key=e.k===0?`箱${e.side}${e.base}${e.tag}`:e.k<2?e.k:'灯'+e.kind+(e.h||'');g[key]??=[build,buildLocker,buildPole][e.k](e);const y=ground(e.x,e.z)||0;e.g=new T.Group();e.g.name=['AEDの箱','白い箱','海沿いの道路灯'][e.k];e.g.position.set(e.x,y,e.z);e.g.rotation.y=-e.t;e.g.add(new T.Mesh(g[key],paint));const ao=e.k<2?contacts(e.g):null;if(ao){e.k?ao(0,-.3,.87,.6,.5,0,.004,.12):e.base?ao(0,-.113,.74,.594,.5,0,.004,.1):ao(0,-D/2,W,D,.5,0,.004,.12);ao.add()}scene.add(e.g)}
    if(e.g)e.g.visible=on
  }}
}
