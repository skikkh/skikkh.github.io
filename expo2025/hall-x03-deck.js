// X03 丘の上（いのちのゆらぎ場）と北面。会期写真に写る受付・幕・タイル壁・楽器・吊り物を組む。
// 既存の木、屋根、裏方の棟はそのまま使う。置き場所は写真の見え方からの推定で、hall-x03-plan.js の接触と揃える。
import * as T from './lib/three.module.min.js'
import {forge,V,random,gap,inside} from './hall-x03-kit.js'
import {F1,SILL,tower,box,things,struts,queue,pianoAt,boards,hoop,west,north,east,apron} from './hall-x03-plan.js'

const TAU=Math.PI*2,matte=0,tile=1,satin=2,wood=3,lacquer=4,lamp=5,yarn=6,washi=7,doodle=8,metal=9,facet=10,ply=11,earth=12,papier=13,gel=14,upright=16,patched=17,written=18
const cream=0xe9e6dc,brown=0xa67c65,blue=0x2b4b63
// 傾けて据えた物の上の一点。
const onto=([u,y,v],turn,tilt,[a,b,c])=>{const p=V(a,b,c).applyEuler(new T.Euler(tilt,turn,0,'YXZ'));return [u+p.x,y+p.y,v+p.z]}

function tileWall(k,a,b,y0,y1,[x,y,w,h],top,bottom,s0=0,s1=1){
  // a は外から見て左。top と bottom は素材の上下端に当たる会場の高さ。
  const at=s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],p=at(s0),q=at(s1),t=Y=>y+(top-Y)/(top-bottom)*h
  k.quad(V(p[0],y0,p[1]),V(q[0],y0,q[1]),V(q[0],y1,q[1]),V(p[0],y1,p[1]),0xffffff,tile,[[x+w*s0,t(y0)],[x+w*s1,t(y0)],[x+w*s1,t(y1)],[x+w*s0,t(y1)]])
}
export function signer(k,rect){
  return function sign(name,[u,y,v],w,h,turn=0,tilt=0,kind=0,color=0xffffff){
    const [a,b,c,d]=rect[name]
    k.place([u,y,v],turn,()=>k.quad(V(-w/2,-h/2,0),V(w/2,-h/2,0),V(w/2,h/2,0),V(-w/2,h/2,0),color,kind,[[a,b+d],[a+c,b+d],[a+c,b],[a,b]]),tilt)
  }
}

function facade(k,sign){
  // 北面。タイル、白い枠、三つの口。写真を正面に直した割付けに合わせる。
  const v=-16.538,U=px=>3.98-px/240,A=[3.98,v],B=[-2.77,v],map=[0,0,516,243],s=u=>(3.98-u)/6.75
  const band=(u0,u1,y0,y1)=>tileWall(k,A,B,y0,y1,map,3.15,-.03,s(u0),s(u1))
  const doors=[[U(130),U(568)],[U(644),U(1016)],[U(1090),U(1421)]],top=2.742
  band(3.98,-2.77,top,3.15);band(3.98,doors[0][0],-.03,top);band(doors[0][1],doors[1][0],-.03,top);band(doors[1][1],doors[2][0],-.03,top);band(doors[2][1],-2.77,-.03,top)
  for(const [l,r] of doors){
    const w=l-r,m=(l+r)/2
    for(const q of [l-.014,r+.014])k.box(q,1.475,-16.40,.03,2.53,.34,cream,matte)
    k.box(m,top-.016,-16.40,w,.032,.34,cream,matte)
    k.box(m,SILL-.012,-16.46,w-.05,.024,.13,0x5c5f64,metal)
  }
  for(const u of [3.98,-2.77])k.box(u,1.56,-16.53,.03,3.18,.03,cream,matte)
  k.box(.605,3.158,-16.53,6.78,.03,.05,cream,matte)
  // 出口の箱文字。
  k.box(2.12,2.44,-16.30,.46,.27,.15,0xf1f2f3,matte);sign('exit',[2.12,2.44,-16.378],.455,.268,Math.PI,0,1)
  k.rod(V(2.0,2.57,-16.3),V(2.0,2.72,-16.3),.008,0xc7c9cb,metal,6);k.rod(V(2.24,2.57,-16.3),V(2.24,2.72,-16.3),.008,0xc7c9cb,metal,6)
  k.box(.425,2.415,-16.2,1.44,.36,.05,0xf0eee8,matte);sign('mercato',[.425,2.415,-16.228],1.3,.352,Math.PI,0,0)
  // 立入不可の戸。上は格子の通気口、右寄りに電気錠と取手。
  const dark=0x191b22,z=-15.19
  k.quad(V(-.57,SILL,z),V(-1.94,SILL,z),V(-1.94,2.7,z),V(-.57,2.7,z),dark,matte)
  for(const u of [-.575,-1.935])k.quad(V(u,SILL,-16.3),V(u,SILL,z),V(u,2.71,z),V(u,2.71,-16.3),dark,matte)
  k.quad(V(-.57,2.708,-16.3),V(-1.94,2.708,-16.3),V(-1.94,2.708,z),V(-.57,2.708,z),0x15171c,matte);k.quad(V(-.57,SILL+.003,-16.45),V(-1.94,SILL+.003,-16.45),V(-1.94,SILL+.003,z),V(-.57,SILL+.003,z),0x85878b,earth)
  k.box(-1.045,1.07,z-.02,.9,1.72,.03,0x22242b,matte);k.box(-1.045,1.945,z-.03,.94,.03,.04,0x101116,matte);k.box(-1.505,1.07,z-.03,.03,1.74,.04,0x101116,matte)
  for(let i=0;i<13;i++)k.box(-.62-i*.074,2.17,z-.035,.006,.36,.006,0x3d4048,metal);for(let i=0;i<6;i++)k.box(-1.06,2.0+i*.067,z-.035,.9,.006,.006,0x3d4048,metal)
  k.box(-1.12,1.29,z-.05,.052,.1,.025,0x8f9298,metal);k.box(-1.1,1.17,z-.06,.12,.016,.018,0x787b82,metal);sign('private',[-.853,1.517,z-.0365],.105,.028,Math.PI,0,0)
  // 会場の地面と測量の床の 0.21 m の差をつなぐ薄い舗装。
  const rows=[]
  for(let i=0;i<=8;i++){
    const w=-18.35+1.84*i/8
    rows.push([-3.55,-2.95,-1,1,3,4.12,4.72].map((u,j)=>V(u,.004+apron(w)*(j===0||j===6?0:.985),w)))
  }
  k.sheet(rows,(i,j)=>i>6?0x74777b:0x9fa1a3,earth)
  for(let i=0;i<8;i++)k.box(-2.5+i*.88,apron(-16.75)+.001,-16.75,.008,.004,.42,0x565a5f,matte)
}

function towerBlock(k,sign){
  const [K1,K0,NW,NE,SE]=tower,y0=F1+.12,y1=6.99,run=(p,q,s)=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]
  const J=box[0],E=box[3],side=[0,244,313,113]
  const hole=1.858/2.67,head=6.39
  tileWall(k,K0,K1,head,y1,[684,0,204,222],y1,y0);tileWall(k,K0,K1,y0,head,[684,0,204,222],y1,y0,hole,1)
  tileWall(k,K1,J,y0,y1,[516,0,168,222],y1,y0);tileWall(k,E,SE,y0,y1,[888,0,126,222],y1,y0)
  tileWall(k,NE,NW,y0,y1,side,y1,y0);tileWall(k,SE,NE,y0,y1,[40,244,103,113],y1,y0);tileWall(k,NW,K0,y0,y1,[200,244,37,113],y1,y0)
  // 裾の見切り、角の白い縦枠、笠木。
  for(const [p,q] of [[run(K0,K1,hole),K1],[K1,J],[E,SE],[SE,NE],[NE,NW],[NW,K0]])k.quad(V(p[0],F1-.01,p[1]),V(q[0],F1-.01,q[1]),V(q[0],y0,q[1]),V(p[0],y0,p[1]),0x8f887c,matte)
  for(const [u,v] of [K1,K0,NW,NE,SE,J])k.box(u,(F1+y1)/2+.03,v,.034,y1-F1+.02,.034,cream,matte,Math.PI/4)
  k.prism([K1,K0,NW,NE,SE],y1,7.03,0xa7a398,matte)
  // 45度の面の入り込み。奥の茶色い壁に協賛板、右の袖に戸がある。
  const n=[Math.SQRT1_2,-Math.SQRT1_2],t=[-n[1],n[0]],P=(s,d,y)=>V(K0[0]+t[0]*s+n[0]*d,y,K0[1]+t[1]*s+n[1]*d),W=1.858,D=.86,L=.05
  k.quad(P(L,.01,F1+.004),P(W-L,.01,F1+.004),P(W-L,D,F1+.004),P(L,D,F1+.004),0x9b8a73,earth)
  k.quad(P(L,D,F1),P(W-L,D,F1),P(W-L,D,head),P(L,D,head),0x866b4e,matte);k.quad(P(L,.02,head-L),P(W-L,.02,head-L),P(W-L,D,head-L),P(L,D,head-L),0x6b5642,matte)
  for(const s of [L,W-L]){k.quad(P(s,.02,F1),P(s,D,F1),P(s,D,head),P(s,.02,head),0x77604a,matte);k.quad(P(s,-.012,F1),P(s,.2,F1),P(s,.2,head-L),P(s,-.012,head-L),cream,matte)}
  k.quad(P(L,-.012,head-L),P(W-L,-.012,head-L),P(W-L,.2,head-L),P(L,.2,head-L),cream,matte)
  k.quad(P(0,-.013,F1),P(L,-.013,F1),P(L,-.013,head),P(0,-.013,head),cream,matte);k.quad(P(W-L,-.013,F1),P(W,-.013,F1),P(W,-.013,head),P(W-L,-.013,head),cream,matte);k.quad(P(0,-.013,head-L),P(W,-.013,head-L),P(W,-.013,head),P(0,-.013,head),cream,matte)
  k.quad(P(W-L-.004,.24,F1+.02),P(W-L-.004,D-.05,F1+.02),P(W-L-.004,D-.05,F1+2.06),P(W-L-.004,.24,F1+2.06),0x7f674e,matte)
  {const h=P(W-L-.03,.33,F1+1.0),e=P(W-L-.03,.44,F1+1.0);k.rod(h,e,.01,0x2b2622,metal,6);k.rod(P(W-L,.33,F1+1.0),h,.012,0x2b2622,metal,6);k.rod(P(W-L,.33,F1+1.1),P(W-L-.02,.33,F1+1.1),.02,0x2b2622,metal,10)}
  // 協賛板。波打つ輪郭を写し、読める社名だけを描く。
  const face=-Math.PI/4,c=P(W*.52,D-.035,F1+1.36),out=[[.0,.98],[.34,.94],[.66,.95],[.92,.82],[.97,.58],[.90,.30],[.98,.02],[1.0,-.30],[.92,-.66],[.66,-.80],[.40,-.84],[.10,-.99],[-.26,-.97],[-.60,-.86],[-.82,-.60],[-.96,-.26],[-.95,.06],[-.80,.32],[-.86,.62],[-.66,.90],[-.32,1.0]]
  const curve=new T.CatmullRomCurve3(out.map(([a,b])=>V(a*.62,b*.86,0)),true).getPoints(84).slice(0,-1),[a,b,w,h]=sign.rect.sponsor
  sign.k.place([c.x,c.y,c.z],face,()=>{
    for(const f of T.ShapeUtils.triangulateShape(curve.map(p=>new T.Vector2(p.x,p.y)),[])){const q=f.map(i=>curve[i]);sign.k.tri(q[0],q[1],q[2],0xffffff,0,q.map(p=>[a+w*(p.x/1.26+.5),b+h*(.5-p.y/1.75)]))}
  })
}

function liftBox(k){
  // 昇降口の棟。青い光沢布を三方に吊り、西の戸口だけ茶色の額で開ける。
  const [NW,SW,SE,NE]=box,H=8.0,at=v=>NW[0]+(v-NW[1])/(SW[1]-NW[1])*(SW[0]-NW[0]),d0=-8.83,d1=-7.35,top=F1+2.24
  const inner=[[2.86,-9.66],[2.98,-6.72],[5.6,-6.72],[5.34,-9.66]]
  k.wall([inner[0],[2.86,d0]],F1,H-.05,0x18283c,matte);k.wall([[2.93,d1],inner[1],inner[2],inner[3]],F1,H-.05,0x18283c,matte)
  k.prism([NW,SW,SE,NE],H-.06,H-.03,0x223650,matte,{bottom:true})
  const hang={fold:.30,deep:.085,step:.028}
  k.drape([NW,[at(d0),d0]],F1+.03,H,blue,satin,{...hang,seed:5});k.drape([[at(d0),d0],[at(d1),d1]],top-.02,H,blue,satin,{...hang,seed:23,deep:.06,slack:.02})
  k.drape([[at(d1),d1],SW,SE],F1+.03,H,blue,satin,{...hang,seed:41});k.drape([SE,NE],F1+.03,H,blue,satin,{...hang,seed:77})
  // 額と、戸の上の小壁。
  for(const v of [d0,d1])k.box((at(v)+2.86)/2+.02,F1+1.12,v,2.9-at(v),2.24,.05,0x977b5f,matte)
  k.box(2.72,top-.03,-8.09,.42,.06,1.5,0x977b5f,matte);k.wall([[2.84,d0],[2.84,-8.76]],F1,top,0x977b5f,matte);k.wall([[2.84,-7.44],[2.84,d1]],F1,top,0x977b5f,matte);k.wall([[2.84,d0],[2.84,d1]],F1+2.12,top,0x977b5f,matte)
  k.quad(V(2.4,F1+.004,d0),V(2.86,F1+.004,d0),V(2.86,F1+.004,d1),V(2.4,F1+.004,d1),0x6d665d,metal)
  k.box(1.5,F1+.008,-8.05,1.5,.016,.95,0x47494b,matte)
}

function backCurtain(k,sign){
  // 裏方の棟の幕と、その前の二つの体験。
  const wave=t=>6.86+.10*Math.sin(t*9.5)+.05*Math.sin(t*23)
  k.drape([[9.84,-5.3],[9.84,-4.5]],F1+.03,6.9,blue,satin,{seed:11,deep:.06,fold:.25});k.drape([[9.84,-3.5],[9.84,13.6]],F1+.03,6.9,blue,satin,{seed:13,deep:.065,fold:.27,top:wave,step:.045});k.drape([[9.84,-4.5],[9.84,-3.5]],6.05,6.88,blue,satin,{seed:17,deep:.05,fold:.25})
  k.drape([[12.72,-5.42],[9.84,-5.42]],F1+.03,6.88,blue,satin,{seed:19,deep:.06,fold:.26,step:.045});k.quad(V(9.905,F1,-4.55),V(9.905,F1,-3.45),V(9.905,6.1,-3.45),V(9.905,6.1,-4.55),0x0c0f14,matte)
  // クラゲWAVE。銀の額の画面。
  const [u,v]=things.wave,y=F1+1.42
  k.box(u,y,v,.09,.86,1.46,0x24262a,metal);for(const s of [-1,1]){k.rod(V(u-.05,y+s*.425,v-.75),V(u-.05,y+s*.425,v+.75),.032,0xaab0b2,metal,10);k.rod(V(u-.05,y-.45,v+s*.735),V(u-.05,y+.45,v+s*.735),.032,0xaab0b2,metal,10);k.box(u+.02,F1+.5,v+s*.5,.06,1.0,.06,0x3a3d42,metal);k.box(u-.04,F1+.02,v+s*.5,.5,.04,.07,0x3a3d42,metal)}
  sign('wave',[u-.049,y,v],1.40,.795,-Math.PI/2,0,1)
  // ごちゃまぜオーケストラ。大きな画面と、札を差した木箱。
  const [a,b]=things.orchestra,c=F1+1.66
  k.box(9.55,c,b,.1,1.1,1.9,0x16181c,metal);for(const s of [-1,1]){k.rod(V(9.49,c+s*.55,b-.97),V(9.49,c+s*.55,b+.97),.036,0x23364e,lacquer,10);k.rod(V(9.49,c-.57,b+s*.95),V(9.49,c+.57,b+s*.95),.036,0x23364e,lacquer,10);k.box(9.6,F1+.55,b+s*.7,.07,1.1,.07,0x24262a,metal)}
  sign('orchestra',[9.494,c,b],1.80,1.01,-Math.PI/2,0,1)
  k.place([9.47,c+.66,b+.08],-Math.PI/2,()=>{for(let i=0;i<10;i++){const e=TAU*i/10,q=i%2?.055:.085;k.place([Math.cos(e)*q,Math.sin(e)*q,.02*(i%2)],0,()=>k.lathe([[0,.014],[.022,.010],[.032,0]],i%2?0x2f62b8:0x9fc0e6,lacquer,10),Math.PI/2)}k.place([0,0,.03],0,()=>k.lathe([[0,.012],[.026,0]],0xe9eef5,lacquer,10),Math.PI/2)})
  const L=2.62,oak=0xc7a27a
  for(let i=0;i<5;i++)k.box(a-.36+i*.16,F1+.50+.055*i,b,.02,.24+.02*i,L,oak,wood);for(const s of [-1,1])k.box(a-.04,F1+.46,b+s*L/2,.70,.62,.022,oak,wood);k.box(a-.04,F1+.40,b,.68,.02,L,oak,wood)
  // 前板の下は弧に切り欠く。
  const arch=[];for(let i=0;i<=20;i++)arch.push([-.9+1.8*i/20,.27*Math.sin(Math.PI*i/20)]);const line=[[-L/2,0],[-.9,0],...arch.slice(1,-1),[.9,0],[L/2,0],[L/2,.42],[-L/2,.42]]
  k.place([a-.37,F1,b],-Math.PI/2,()=>{for(const f of T.ShapeUtils.triangulateShape(line.map(([p,q])=>new T.Vector2(p,q)),[])){const q=f.map(i=>line[i]);k.tri(...q.map(([p,r])=>V(p,r,0)),oak,wood,q)}})
  k.quad(V(a-.33,F1,b+1.0),V(a-.33,F1,b-1.0),V(a-.33,F1+.44,b-1.0),V(a-.33,F1+.44,b+1.0),0x2b2019,matte)
  const names=['cardBass','cardTabla','cardGong','cardQuiet','cardEnburi','cardMaracas'],f=random(881)
  for(let r=0;r<4;r++)for(let i=0;i<15;i++)sign(names[Math.floor(f()*6)],[a-.29+r*.16,F1+.70+.055*r+.02*f(),b-L/2+.13+i*(L-.26)/14],.205,.275,-Math.PI/2+.18*(f()-.5),-.24-.1*f(),0)
}

function piano(k,sign){
  // 子どもの絵で埋めた白いグランドピアノ。大屋根は閉じ、前屋根を折り返して譜面台の骨と響板の手前が見える。
  const [u,v,t]=pianoAt,line=[[-1.15,-.75],[.98,-.75],[1.16,-.64],[1.24,-.42],[1.16,-.16],[.92,0],[.56,.12],[.22,.34],[-.12,.60],[-.45,.74],[-1.15,.75]],w=0xf3f1ec
  const smooth=[...line.slice(0,2),...new T.CatmullRomCurve3(line.slice(1,10).map(([a,b])=>V(a,0,b))).getPoints(30).slice(1).map(p=>[p.x,p.z]),line[10]]
  k.place([u,F1,v],t,()=>{
    k.prism(smooth,.60,.985,w,doodle,{top:false,bottom:true})
    // 前屋根を開けた所に見える中身。
    k.box(-.52,.90,0,.56,.02,1.34,0x6e3b22,lacquer);k.box(-.30,.935,0,.05,.05,1.34,0x2a1a14,lacquer);k.box(-.78,.93,0,.05,.09,1.34,0x1a1614,lacquer)
    for(const z of [-.42,-.14,.16,.44])k.box(-.52,.925,z,.50,.045,.05,0x4a2a1c,lacquer);for(let i=0;i<30;i++)k.rod(V(-.75,.955,-.62+i*.0428),V(-.30,.955,-.62+i*.0428),.0021,0xcdb67a,metal,4,false)
    for(const x of [-.70,-.60,-.48])k.box(x,.985,.02,.036,.018,1.06,w,matte);for(const z of [-.30,.34])k.box(-.59,.983,z,.24,.016,.04,w,matte)
    k.box(-.52,.975,-.70,.62,.03,.10,w,doodle);k.box(-.52,.975,.70,.62,.03,.10,w,doodle);k.box(-.86,.975,0,.10,.03,1.5,w,doodle)
    // 大屋根と、折り返して重ねた前屋根。奥に赤い丘と黄・緑の弧の絵がある。
    const lid=smooth.filter(([a])=>a>-.27);lid.unshift([-.28,-.77]);lid.push([-.28,.72]);k.prism(lid.map(([a,b])=>[a*1.008,b*1.015]),.992,1.014,w,doodle,{bottom:true})
    k.box(.0,1.027,0,.56,.022,1.5,w,doodle);k.box(.265,1.05,0,.035,.03,1.5,w,doodle)
    ;[0xc8372f,0xc8372f,0xe39a35,0xe2cf4c,0x5aa052].forEach((c,i)=>{const r=.16+i*.052;k.sheet([r,r+.044].map(q=>Array.from({length:15},(_,j)=>{const a=-.35+3.1*j/14,s=q*(1+.06*Math.sin(a*6+i));return V(.76+Math.cos(a)*s,1.0165,-.36+Math.sin(a)*s*.72)})),c,matte)})
    k.place([.76,1.018,-.40],.4,()=>k.lathe([[0,0],[.045,0]],0x3f8f4a,matte,12))
    // 鍵盤まわり。
    k.box(-1.0,.66,0,.36,.05,1.46,w,doodle);for(const s of [-1,1])k.box(-1.0,.79,s*.70,.36,.27,.10,w,doodle);k.box(-.82,.80,0,.03,.25,1.3,0x171518,lacquer)
    for(let i=0;i<52;i++)k.box(-.95,.722,-.612+i*.0235,.15,.02,.0222,0xf4f2ea,lacquer);for(let i=0;i<51;i++)if([0,2,3,5,6].includes(i%7))k.box(-.915,.739,-.600+i*.0235,.09,.018,.011,0x141316,lacquer)
    for(const [a,b] of [[-.86,-.60],[-.86,.60],[.88,-.42]]){k.box(a,.40,b,.12,.44,.12,w,doodle);k.box(a,.60,b,.17,.05,.17,w,doodle);k.box(a,.115,b,.05,.13,.05,0xa8803c,metal);k.rod(V(a,.06,b-.03),V(a,.06,b+.03),.04,0xa8803c,metal,12);k.place([a,0,b],0,()=>k.lathe([[0,.03],[.20,.03],[.21,.02],[.21,0]],0xe4dccb,matte,30))}
    for(const s of [-.09,.09])k.box(-.72,.36,s,.07,.5,.05,w,matte);k.box(-.72,.14,0,.14,.09,.27,w,matte);for(const s of [-.07,0,.07])k.box(-.82,.1,s,.13,.012,.026,0xc39a48,metal)
  },0,0,1.15)
  // 子どもの絵。鍵盤の側板から曲がった側面、閉じた屋根の上まで、一枚ずつ向きと大きさを変えて散らす。
  const f=random(6151),run=[];let long=0
  for(let i=1;i<smooth.length;i++){const [a,b]=smooth[i-1],[c,d]=smooth[i],l=Math.hypot(c-a,d-b);run.push([long,l,a,b,(c-a)/l,(d-b)/l]);long+=l}
  sign.k.place([u,F1,v],t,()=>{
    for(let i=0;i<46;i++){const s=long*(i+.2+.6*f())/46,[o,l,a,b,x,z]=run.findLast(q=>q[0]<=s),z0=.085+.075*f(),m=Math.min(l,s-o);sign('kid'+i%10,[a+x*m+z*.004,.665+.235*f(),b+z*m-x*.004],z0,z0,Math.atan2(z,-x),0,0)}
    for(let i=0;i<40;i++){const s=.10+.09*f(),flap=i<16,x=flap?-.24+.44*f():.36+.76*f(),z=flap?-.68+1.36*f():-.66+1.0*f();if(!flap&&(!inside(smooth,x+.07,z+.07)||!inside(smooth,x-.05,z-.05)||Math.hypot(x-.76,(z+.36)*1.3)<.42))continue;sign('kid'+(i*7+3)%10,[x,flap?1.0395:1.0155,z],s,s,TAU*f(),-Math.PI/2)}
    for(const e of [-1,1])for(let i=0;i<5;i++)sign('kid'+(i*3+e+5)%10,[-1.10+.055*i+.02*f(),.70+.04*i+.1*f(),e*.7515],.075,.075,e>0?0:Math.PI)
  },0,0,1.15)
  const [a,b]=things.stool
  k.place([a,F1,b],t,()=>{k.box(0,.47,0,.36,.085,.55,0x17171a,lacquer);for(const p of [-.09,.09])for(const q of [-.17,0,.17])k.box(p,.514,q,.012,.003,.012,0x0b0b0c,matte);k.box(0,.40,0,.35,.055,.54,w,doodle);for(const p of [-.15,.15])for(const q of [-.24,.24])k.box(p,.19,q,.04,.38,.04,w,matte)})
  // 重りの付いた細い支柱の注意札と、色の升目の案内符号。
  const at=[things.pianoNote[0],F1,things.pianoNote[1]],e=.16
  k.place(at,e,()=>{k.lathe([[0,.07],[.05,.07],[.06,.035],[.115,.035],[.125,.02],[.125,0]],0x5a5a58,matte,24);k.rod(V(0,.03,0),V(.03,1.12,-.02),.0085,0xe4e2dc,matte,7);k.box(.02,1.09,.0,.27,.285,.006,0xe9dfd8,matte);k.box(.12,1.30,-.004,.105,.15,.006,0xeceae4,matte)})
  sign('piano',onto(at,e,0,[.02,1.09,.0045]),.262,.277,e);sign('tag2',onto(at,e,0,[.12,1.30,.0005]),.09,.125,e)
}

function reception(k,sign){
  const post=(p,h=1.02)=>k.place([p[0],F1,p[1]],0,()=>{k.lathe([[0,.05],[.16,.05],[.185,.032],[.19,0]],0xdcd9d0,matte,26);k.lathe([[.186,.03],[.196,.012],[.196,0]],0x6d5a49,matte,26);k.rod(V(0,.04,0),V(0,h,0),.019,0xf0eee8,matte,9);k.lathe([[.03,h-.02],[.032,h+.02],[0,h+.035]],0xf0eee8,matte,10)})
  // 受付台。木目の箱、正面と天板の札、緑の首掛け紐。
  const [cu,cv,,,ct]=things.counter
  k.place([cu,F1,cv],-ct,()=>{
    k.box(0,.475,0,.60,.95,.46,0xc9a06e,upright);k.box(0,.955,0,.62,.02,.48,0xd6b382,wood);k.box(0,.02,0,.58,.04,.44,0x8f6d46,wood)
    const f=random(29);for(let i=0;i<15;i++){const s=i<4?-1:1,a=s<0?.02+i*.02:.303+.004*(i%3),z=s<0?.236:.19-(i-4)*.034,L=.30+.13*f();if(s<0)k.box(a+.08,.94-L/2,z+.004*(i%2),.013,L,.004,[22,118+f()*26,66],matte);else k.box(a,.94-L/2,z,.004,L,.014,[22,118+f()*26,66],matte)}
    for(let i=0;i<4;i++)k.tube([V(.14+i*.035,.955,.16),V(.1+i*.04,.985,.02),V(.18+i*.02,.955,-.14)],.0045,0x1b7d44,matte,5);k.box(-.2,.985,.02,.12,.05,.1,0xd9d2c3,matte)
    for(const [a,b,h] of [[-.06,-.12,.33],[.18,-.15,.28]]){k.rod(V(a,.96,b),V(a,.96+h,b),.012,0xf0eee8,matte,7)}
    k.box(-.17,1.05,.1,.17,.12,.008,0xf2f0ea,matte,.1)
  })
  sign('counter',onto([cu,F1,cv],-ct,0,[-.145,.765,.2365]),.225,.281,-ct,0,0)
  // 並ぶ場所の札と鎖。
  const [lu,lv]=things.line,ends=queue,lt=-.28
  for(const p of ends)post(p)
  k.place([lu,F1,lv],lt,()=>k.box(0,1.21,.026,.37,.285,.012,0xf4f3ee,matte));sign('line',onto([lu,F1,lv],lt,0,[0,1.21,.033]),.352,.253,lt)
  for(let i=1;i<3;i++){const p=ends[i-1],q=ends[i],n=34;for(let j=0;j<n;j++){const s=(j+.5)/n,y=F1+.93-.30*(1-(2*s-1)**2),dy=.30*4*(2*s-1)/n;k.place([p[0]+(q[0]-p[0])*s,y,p[1]+(q[1]-p[1])*s],Math.atan2(-(q[1]-p[1]),q[0]-p[0]),()=>{const o=[];for(let m=0;m<=8;m++){const e=TAU*m/8;o.push(j%2?V(Math.cos(e)*.036,0,Math.sin(e)*.016):V(Math.cos(e)*.036,Math.sin(e)*.016,0))}k.tube(o,.0052,0xf3f2ee,matte,4)},0,Math.atan2(dy,Math.hypot(q[0]-p[0],q[1]-p[1])/n))}}
  // 木枠の看板。二枚の紙を白い板に留めてある。
  const [fu,fv]=things.frame,ft=-.14,back=-.12,easel=[fu,F1,fv]
  k.place(easel,ft,()=>{
    for(const s of [-1,1])k.box(s*.265,.50,.0,.045,1.0,.028,0xc68f56,upright);k.box(0,.98,0,.575,.045,.028,0xc68f56,wood);k.box(0,.10,0,.575,.045,.028,0xc68f56,wood);k.box(0,.54,-.006,.50,.86,.014,0xf3f3f1,lacquer)
    for(const s of [-1,1])k.rod(V(s*.25,.94,-.03),V(s*.27,.03,-.38),.014,0xc08a52,wood,6)
  },back)
  sign('arrow',onto(easel,ft,back,[-.03,1.10,.020]),.345,.41,ft,back);sign('reserve',onto(easel,ft,back,[-.01,.69,.018]),.36,.392,ft,back)
  const [nu,nv]=things.notice,nt=-1.15;k.place([nu,F1,nv],0,()=>{k.lathe([[0,.02],[.17,.02],[.175,0]],0xd8d8d6,metal,22);k.rod(V(0,.02,0),V(0,1.04,0),.010,0xd0d1d2,metal,7)});k.place([nu,F1,nv],nt,()=>k.box(0,1.25,0,.31,.31,.01,0xf4f3ef,matte));sign('notice',onto([nu,F1,nv],nt,0,[0,1.25,.0065]),.30,.30,nt)
  // 昇降口の横の注意事項と、列の先頭の札。場所は写真一枚の床の見え方から求めた推定。
  const [hu,hv]=things.head,ht=-.75;post([hu,hv],.95)
  k.place([hu,F1,hv],ht,()=>k.box(0,.66,.026,.30,.424,.008,0xf6f5f1,matte));sign('head',onto([hu,F1,hv],ht,0,[0,.66,.031]),.297,.42,ht)
  const [wu,wv]=things.caution,wt=-1.6
  k.place([wu,F1,wv],wt,()=>{k.box(0,.03,0,.36,.06,.30,0x8d95a3,matte);k.rod(V(0,.05,0),V(0,1.2,0),.011,0xeceae6,matte,8);k.box(0,.86,.016,.424,.895,.006,0xf6f5f1,matte)});sign('caution',onto([wu,F1,wv],wt,0,[0,.86,.020]),.42,.891,wt)
  // 大型の送風機。
  const [a,b]=things.fan
  k.place([a,F1,b],-.75,()=>{
    k.lathe([[0,.62],[.09,.61],[.20,.55],[.265,.44],[.28,.28],[.26,.17],[0,.16]],0xaeb3b6,lacquer,30);for(const s of [-1,1]){k.rod(V(s*.27,.105,-.13),V(s*.31,.105,-.13),.105,0x222427,matte,20);k.rod(V(s*.18,.05,.24),V(s*.21,.05,.24),.05,0x222427,matte,14)}
    k.tube([V(-.3,.14,.28),V(-.32,.36,.30),V(0,.40,.34),V(.32,.36,.30),V(.3,.14,.28)],.013,0x26282b,metal,7);k.rod(V(0,.6,0),V(0,1.22,0),.032,0xb9bdbf,metal,12)
    k.place([0,1.62,.04],0,()=>{
      k.tube(Array.from({length:41},(_,i)=>V(Math.cos(TAU*i/40)*.40,Math.sin(TAU*i/40)*.40,0)),.022,0xb6babc,lacquer,8)
      const drum=[-.15,.13].map(z=>Array.from({length:41},(_,i)=>V(Math.cos(TAU*i/40)*.385,Math.sin(TAU*i/40)*.385,z)));k.sheet(drum,0x9da2a5,lacquer,true)
      for(const r of [.12,.19,.26,.33])k.tube(Array.from({length:33},(_,i)=>V(Math.cos(TAU*i/32)*r,Math.sin(TAU*i/32)*r,.135)),.0032,0x4a4d50,metal,4);for(let i=0;i<36;i++){const e=TAU*i/36;k.rod(V(Math.cos(e)*.1,Math.sin(e)*.1,.14),V(Math.cos(e)*.385,Math.sin(e)*.385,.13),.0026,0x4a4d50,metal,4,false)}
      k.rod(V(0,0,-.2),V(0,0,.12),.17,0xc2c6c8,lacquer,30);k.rod(V(0,0,.12),V(0,0,.135),.045,0x3c5b8c,matte,16);for(let i=0;i<5;i++)k.place([0,0,.02],0,()=>k.quad(V(.15*Math.cos(TAU*i/5),.15*Math.sin(TAU*i/5),-.03),V(.15*Math.cos(TAU*i/5+.5),.15*Math.sin(TAU*i/5+.5),.03),V(.37*Math.cos(TAU*i/5+.42),.37*Math.sin(TAU*i/5+.42),.03),V(.37*Math.cos(TAU*i/5),.37*Math.sin(TAU*i/5),-.03),0x7d8488,matte))
    },-.1)
  },0,0,.83)
  for(const [p,q] of [things.extinguisherA,things.extinguisherB]){
    k.place([p,F1,q],0,()=>{k.lathe([[.115,0],[.115,.44],[.108,.452],[.092,.44],[.092,.25],[0,.25]],0x1a1b1e,lacquer,30);k.rod(V(0,.25,0),V(0,.52,0),.066,0xc4242b,lacquer,16);k.lathe([[.045,.52],[.02,.58],[0,.58]],0x222326,metal,12);k.box(.03,.60,0,.11,.018,.025,0x222326,metal);k.tube([V(-.04,.58,0),V(-.095,.52,.03),V(-.09,.38,.04)],.009,0x111214,matte,6)})
    const [x,y,w,h]=sign.rect.fire;for(let i=0;i<14;i++){const e=t=>Math.PI*(-.35+.95*t)+Math.PI/2,s=i/14,t=(i+1)/14,A=e(1-s),B=e(1-t);sign.k.quad(V(p+Math.cos(A)*.117,F1+.375,q+Math.sin(A)*.117),V(p+Math.cos(B)*.117,F1+.375,q+Math.sin(B)*.117),V(p+Math.cos(B)*.117,F1+.417,q+Math.sin(B)*.117),V(p+Math.cos(A)*.117,F1+.417,q+Math.sin(A)*.117),0xffffff,0,[[x+w*s,y+h],[x+w*t,y+h],[x+w*t,y],[x+w*s,y]])}
    sign('fireIcon',[p-.056,F1+.30,q+.1055],.058,.087,-.49)
  }
}

// 創造の木の裾。鋼の二段の輪、球の継手、芯を載せた土の盛り上がりと、七枚の卓。
function skirts(k){
  const steel=0x7f5c4d,f=random(2203),up=(e,r,y)=>V(Math.cos(e)*r,F1+y,Math.sin(e)*r)
  k.place([0,F1,0],0,()=>k.lathe([[1.80,-.01],[1.42,.17],[1.08,.44],[.80,.66],[.60,.74],[.40,.76]],0xb99669,earth,36))
  for(const [y,w] of [[.11,.021],[.22,.017]])k.tube(Array.from({length:73},(_,i)=>up(TAU*i/72,hoop,y)),w,steel,lacquer,6)
  for(let i=0;i<19;i++){const e=TAU*(i+.4)/19;k.rod(up(e,hoop,-.01),up(e,hoop,.22),.013,steel,lacquer,5,false)}
  // 球の継手から、幹の骨へ鋼管が開く。
  for(let i=0;i<14;i++){
    const e=TAU*i/14,p=up(e,hoop,.11)
    k.place([p.x,p.y,p.z],0,()=>k.lathe([[0,-.052],[.037,-.037],[.052,0],[.037,.037],[0,.052]],steel,lacquer,9))
    for(const [s,r,y] of [[-.21,1.96,.62],[.21,1.96,.62],[.03,1.72,.16]])k.rod(p,up(e+s,r,y),.019,steel,lacquer,6,false)
  }
  boards.forEach(([deg,R,L,W,h,shape,color,sheet],m)=>{
    const a=deg*Math.PI/180,n=L>1?46:30,hold=Math.max(0,(L-W)/2*.86)
    k.place([Math.cos(a)*R,F1,Math.sin(a)*R],Math.PI/2-a,()=>{
      // 縁は写真の輪郭に合わせる。ひょうたん形は外側のくびれが深い。
      const edge=Array.from({length:n+1},(_,i)=>{
        const e=TAU*(i%n)/n,c=Math.cos(e),s=Math.sin(e),x=Math.sign(c)*Math.pow(Math.abs(c),.9)*L/2,waist=Math.exp(-((x/L-.04)**2)/.022)
        const z=Math.sign(s)*Math.pow(Math.abs(s),.82)*W/2*(shape==='gourd'?(1-(s>0?.34:.13)*waist)*(1+.10*x/L):1+.035*Math.sin(3*e+m))
        return [x,z]
      }),mid=edge.map(([x])=>Math.max(-hold,Math.min(hold,x)))
      const lip=(o,y)=>edge.map(([x,z],i)=>{const d=Math.hypot(x-mid[i],z)||1;return V(x+(x-mid[i])/d*o,h+y,z+z/d*o)})
      const top=lip(-.030,-.007)
      k.sheet([lip(-.045,-.052),lip(-.006,-.044),lip(0,-.022),lip(-.010,-.002),top],(i,j)=>i<2?0xb98a58:0xd2a56f,upright,true)
      for(let i=0;i<n;i++){
        const p=top[i],q=top[i+1],s=V(mid[i],h-.007,0),t=V(mid[i+1],h-.007,0),e=TAU*i/n+7*m,g=TAU*(i+1)/n+7*m
        // U.x は縁からの距離。色板の線が縁に沿って巡る。
        const st=[[0,e],[0,g],[Math.hypot(q.x-t.x,q.z),g],[Math.hypot(p.x-s.x,p.z),e]]
        if(s.distanceTo(t)<1e-6)k.tri(q,p,s,color,ply,[st[1],st[0],st[3]]);else k.quad(q,p,s,t,color,ply,[st[1],st[0],st[3],st[2]])
      }
      k.prism(edge.slice(0,-1).map(([x,z])=>[x*.96,z*.94]),h-.052,h-.052,0x9c7148,matte,{top:false,bottom:true,side:false})
      // 地面へ下りる鋼管と、輪から外へ持ち出す斜めの支え。
      const reach=hoop-R
      for(const [x,z,b] of L>1?[[-.38,.10,.0],[-.33,-.22,.03],[-.05,.02,-.02],[.34,-.20,.02],[.39,.12,-.02]]:[[-.24,.12,0],[.22,.16,0]])k.rod(V(x*L+b,0,z*W),V(x*L*.95,h-.05,z*W),.019,steel,lacquer,7,false)
      for(const x of L>1?[-.30,.02,.32]:[-.2,.2])k.tube([V(x*L*.7,.22,reach),V(x*L*.85,h*.62,reach*.55-W*.10),V(x*L,h-.055,W*.18)],.016,steel,lacquer,6)
      if(!sheet)return
      // 漉いた長い紙。端の留め具と、卓ごと巻いた黒い紐で押さえる。
      const w=shape==='gourd'?W*.27:W*.24,l=L*.40,rim=Array.from({length:34},(_,i)=>{const e=TAU*i/34,j=1+.05*(f()-.5);return V(Math.sign(Math.cos(e))*Math.pow(Math.abs(Math.cos(e)),.8)*l*j,h+.0015,Math.sin(e)*w*j-.02)}),o=V(0,h+.0015,-.02),tint=[0xdcd8d2,0xe6d3c6,0xd6dcdc][m]
      for(let i=0;i<34;i++){const p=rim[i],q=rim[(i+1)%34];k.tri(o,q,p,tint,written,[[m*3,0],[m*3+q.x,q.z],[m*3+p.x,p.z]])}
      k.place([-l*.9,h,-.02],0,()=>k.lathe([[.016,0],[.016,.010],[0,.013]],m?0xc7a24a:0x17181a,lacquer,10))
      const cut=.18*L,near=edge.reduce((b,q)=>q[1]>0&&Math.abs(q[0]-cut)<Math.abs(b[0]-cut)?q:b,[9,0]),far=edge.reduce((b,q)=>q[1]<0&&Math.abs(q[0]-cut)<Math.abs(b[0]-cut)?q:b,[9,0])
      k.tube([V(cut,h-.056,near[1]*.8),V(cut,h-.03,near[1]+.006),V(cut,h+.005,near[1]-.02),V(cut+.01,h+.006,0),V(cut+.02,h+.005,far[1]+.02),V(cut+.02,h-.03,far[1]-.006),V(cut+.02,h-.056,far[1]*.8)],.0025,0x15151a,matte,4)
      // 両端に色の付いた太い筆記具。縁の内側に沿わせる。
      const ink=[0xc22f33,0x2a55b0,0xe0468a,0x7cc23c,0xe8792c,0xe8c62e,0x2f8a4a,0x3fb2dc]
      for(let i=0;i<(m?5:8);i++){
        const s=(i+.6)/(m?5:8),q=edge[Math.round(n*(.05+.40*s))],x=q[0]*.90,z=q[1]-.075,c=ink[(i+m*3)%8]
        k.place([x,h+.004,Math.max(z,w+.012)],(f()-.5)*.7,()=>{k.rod(V(-.036,0,0),V(.036,0,0),.0085,0xeeeeea,lacquer,6,false);for(const d of [-1,1])k.rod(V(d*.036,0,0),V(d*.069,0,0),.0095,c,lacquer,6)})
      }
    })
  })
}

// 転生オルガン。前の踏み棒で空気を送り、二本組の灰色の管を鳴らす。中ほどは束ねた電線と機器の外装、上は基板。
function windOrgan(k,f,clear){
  const [u,v,,,t]=things.organ,alloy=0xb4b7b8
  k.place([u,F1,v],t,()=>{
    k.place([0,0,-.10],0,()=>k.lathe([[0,.014],[.36,.014],[.365,0]],0xc3c4c2,metal,34))
    // 長穴を五つ抜いた、手前へ開く前板と側板。
    const slot=x=>Array.from({length:12},(_,i)=>{const e=TAU*i/12;return [x+Math.cos(e)*.026,Math.sin(e)*.026+.20+(Math.sin(e)>0?.085:-.085)]}),line=[[-.335,0],[.335,0],[.335,.385],[-.335,.385]],holes=[-.26,-.13,0,.13,.26].map(slot),all=[...line,...holes.flat()],Z=y=>.38-.36*y
    for(const q of T.ShapeUtils.triangulateShape(line.map(([a,b])=>new T.Vector2(a,b)),holes.map(h=>h.map(([a,b])=>new T.Vector2(a,b)))))k.tri(...q.map(i=>V(all[i][0],all[i][1]+.012,Z(all[i][1]))),alloy,metal)
    for(const x of [-.336,.336]){k.quad(V(x,.012,.02),V(x,.012,.38),V(x,.397,.241),V(x,.397,.02),alloy,metal);for(let i=0;i<5;i++)k.box(x*1.006,.06+.072*i,.33-.026*i,.004,.012,.012,0x7c7f82,metal)}
    k.quad(V(-.336,.397,.242),V(.336,.397,.242),V(.336,.397,.02),V(-.336,.397,.02),0xa9acad,metal);k.quad(V(.336,.02,.10),V(-.336,.02,.10),V(-.336,.39,.10),V(.336,.39,.10),0x2a2b2d,matte)
    // S字に曲げた踏み棒と平たい踏み板。
    for(let i=0;i<8;i++){
      const low=i%2,x=-.27+.077*i,y=low?.10:.17,z=Z(y),r=low?.30:.24,d=low?.02:-.02
      k.tube([V(x,y+.05,z-.06),V(x,y+.045,z+.02),V(x+d*.4,y+.01,z+r*.30),V(x+d,y-.035,z+r*.52),V(x+d*1.5,y-.03,z+r*.74),V(x+d*1.6,y+.025,z+r*.95)],.0095,0xd3d5d5,metal,6)
      k.place([x+d*1.6,y+.032,z+r*1.02],0,()=>k.prism([[-.035,-.022],[.035,-.022],[.042,0],[.035,.022],[-.035,.022],[-.042,0]],-.006,.006,0xdfe0de,metal,{bottom:true}))
    }
    // 前板から弁へ上る白黒の帯、弁の箱、透明な筒、二本組の管。管ごとに高さが違う。
    const sets=[[-.33,.10,1.86,-.29],[-.14,.25,2.12,-.13],[.12,.27,2.28,.05],[.32,.12,2.04,.23],[.10,-.26,1.94,.30],[-.22,-.20,1.78,-.32]]
    for(const [x,z,h,b] of sets){
      const front=z>0,foot=front?V(b,.40,.20):V(b*.8,.40,-.06),head=V(x,1.06,z),turn=Math.atan2(x,z)
      k.rod(foot,head,.013,0xdededa,matte,6,false)
      for(let j=0;j<11;j++){const s=(j+.4)/11;k.rod(foot.clone().lerp(head,s),foot.clone().lerp(head,s+.042),.0165,0x1b1c1f,matte,6,false)}
      k.place([x,1.13,z],turn,()=>{k.box(0,0,.01,.12,.15,.09,0x1c1d20,matte);k.rod(V(0,-.02,.05),V(0,-.02,.075),.05,0x232428,lacquer,14)})
      clear.place([u,F1,v],t,()=>clear.place([x,.98,z],0,()=>clear.lathe([[.088,0],[.088,.66]],0xd3dde0,0,18)))
      for(const s of [-1,1]){
        const p=x+Math.cos(turn)*s*.036,q=z-Math.sin(turn)*s*.036,H=h+(s>0?.07:0)
        k.rod(V(p,1.24,q),V(p,H-.12,q),.021,0xa9adac,lacquer,9,false);k.rod(V(p,H-.12,q),V(p,H,q),.0225,0xc6a052,metal,10);k.rod(V(p,1.20,q),V(p,1.26,q),.016,0xd2854a,metal,7)
        k.rod(V(p,H-.30,q),V(p,H-.275,q),.0245,0xc9cac6,metal,9,false)
      }
    }
    // 芯。電線の束、灰色の外装、縦に立てた基板。
    k.rod(V(0,.40,-.06),V(0,1.0,-.06),.13,0x1d1815,matte,12,false)
    for(let i=0;i<40;i++){const e=TAU*f(),r=.13+.07*f(),y=.98-.06*f(),w=(f()-.5)*.8,z=.42+.18*f();k.tube([V(Math.cos(e)*r*.8,y,Math.sin(e)*r*.7-.06),V(Math.cos(e+w*.5)*(r+.05),(y+z)/2,Math.sin(e+w*.5)*(r+.03)-.06),V(Math.cos(e+w)*r,z,Math.sin(e+w)*r*.85-.06)],.006,[0x6a5a46,0x2c2a28,0x8d2f28,0xa38c5e,0x4d6b3c][i%5],matte,4)}
    k.sheet([[.96,.225,.17],[1.08,.215,.165],[1.24,.185,.14],[1.38,.165,.12]].map(([y,a,b])=>Array.from({length:17},(_,i)=>{const e=TAU*i/16,c=Math.cos(e),s=Math.sin(e);return V(Math.sign(c)*Math.pow(Math.abs(c),.5)*a,y,Math.sign(s)*Math.pow(Math.abs(s),.5)*b-.05)})),0xb7b2a4,lacquer,true);k.box(0,1.20,.085,.24,.20,.012,0x3b3a36,matte)
    for(const [x,y,z,w,h,e,c] of [[-.10,1.66,-.02,.21,.56,.35,0x4b3822],[.09,1.72,-.09,.20,.62,-.5,0x3a2d1e],[.0,1.58,.05,.16,.40,1.2,0x5a4426],[.10,2.02,-.05,.17,.20,.2,0x1f5b4c],[.21,1.88,-.03,.16,.13,-.2,0x234a3a],[-.15,1.97,-.08,.14,.20,.8,0x302a22]])k.place([x,y,z],e,()=>{k.box(0,0,0,w,h,.007,c,matte);for(let i=0;i<5;i++)k.box((f()-.5)*w*.7,(f()-.5)*h*.8,.008,.02+.04*f(),.015+.03*f(),.012,[0x17181a,0x8b8f90,0xb08a3e][i%3],matte)})
  })
}

// 楽器の卓。塗り残しのある古材を寄せ張りした天板に、樽形の太鼓、木箱、青い鋼の舌鼓が並ぶ。
function drumTable(k){
  const [u,v,,,t]=things.drums,leg=0x7d4a35
  k.place([u,F1,v],t,()=>{
    const round=(a,b,r,n=7)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([p,q],i)=>Array.from({length:n},(_,j)=>{const e=Math.PI/2*(i+j/(n-1));return [p*(a-r)+Math.cos(e)*r,q*(b-r)+Math.sin(e)*r]}))
    const line=round(1.25,.39,.15),ring=(d,y)=>{const q=round(1.25+d,.39+d,.15+d);return [...q,q[0]].map(([x,z])=>V(x,y,z))}
    k.prism(line.map(([x,z])=>[x*.985,z*.955]),.70,.722,0xffffff,patched,{side:false})
    k.sheet([ring(-.03,.668),ring(0,.676),ring(.006,.697),ring(0,.718),ring(-.022,.724)],0xa56b3a,wood,true)
    for(const p of [-1.03,-.34,.36,1.14])for(const q of [-.29,.29])k.box(p,.335,q,.07,.67,.07,leg,wood);for(const q of [-.30,.30])k.box(.05,.63,q,2.24,.08,.03,leg,wood)
    // 樽形の太鼓。暗い赤の台に載り、上に取手、胴に黄色い帯がある。
    k.place([.70,.99,.0],0,()=>{k.lathe([[0,-.325],[.150,-.33],[.162,-.31],[.182,-.2],[.196,0],[.182,.2],[.162,.31],[.150,.33],[0,.325]],0xc89a5c,upright,26);for(const y of [-.30,.30])k.lathe([[.166,y-.017],[.176,y],[.166,y+.017]],0x241c19,matte,26);k.lathe([[.196,-.028],[.201,0],[.196,.028]],0xe0b02e,lacquer,26)},0,Math.PI/2)
    k.tube([V(.63,1.18,0),V(.635,1.235,0),V(.70,1.255,0),V(.765,1.235,0),V(.77,1.18,0)],.017,0x5b221d,lacquer,7)
    for(const s of [-.19,.19]){k.box(.70+s,.752,0,.055,.058,.36,0x5b221d,lacquer);for(const q of [-.14,.14])k.box(.70+s,.81,q,.055,.10,.06,0x5b221d,lacquer,0,'b')}
    // 木箱と、中から立つ銀色の管。
    const chest=0x8a5633,b=[-.02,.215]
    for(const s of [-1,1]){k.box(b[0],.857,b[1]+s*.14,.86,.27,.018,chest,wood);k.box(b[0]+s*.421,.857,b[1],.018,.27,.262,chest,wood)}
    k.quad(V(b[0]-.41,.80,b[1]+.13),V(b[0]+.41,.80,b[1]+.13),V(b[0]+.41,.80,b[1]-.13),V(b[0]-.41,.80,b[1]-.13),0x2f2018,matte)
    for(const [x,h,d] of [[-.10,.40,.10],[.02,.46,-.08],[.11,.34,.07]])k.tube([V(x,.80,b[1]),V(x,.99+h*.62,b[1]),V(x+d*.3,.99+h*.9,b[1]),V(x+d,.99+h*.94,b[1]),V(x+d*1.3,.99+h*.72,b[1])],.011,0xc4c8cb,metal,7)
    k.rod(V(-.20,1.17,b[1]),V(.22,1.17,b[1]),.012,0x1a1b1d,metal,7)
    // 青い鋼の舌鼓。手前へ傾け、黒い二本の支柱から白い紐で吊る。外に六つ、内に二つの舌。
    const at=[-.05,.935,-.13],lean=-.70
    k.place(at,0,()=>{
      k.lathe([[0,-.028],[.10,-.024],[.19,-.008],[.226,.006],[.238,.008],[.243,-.004],[.236,-.045],[.19,-.095],[.10,-.115],[0,-.118]],0x1f66b4,lacquer,36)
      const tongue=(x,z,a,b,e)=>k.sheet([1,.93].map(s=>Array.from({length:19},(_,i)=>{const q=TAU*i/18,p=Math.cos(q)*a*s,r=Math.sin(q)*b*s,X=x+p*Math.cos(e)+r*Math.sin(e),Z=z-p*Math.sin(e)+r*Math.cos(e),d=Math.hypot(X,Z);return V(X,d<.10?-.028+.04*d+.0015:-.024+(d-.10)*.178+.0015,Z)})),0x0a1c38,matte,true)
      for(let i=0;i<6;i++){const e=TAU*(i+.25)/6;tongue(Math.cos(e)*.152,Math.sin(e)*.152,.036,.052+.006*(i%2),-e)}
      tongue(.045,-.045,.030,.036,.8);tongue(-.045,.045,.032,.038,.8)
    },lean)
    for(const s of [-1,1]){
      const x=at[0]+s*.285;k.box(x,.90,at[2]+.02,.022,.35,.022,0x141518,matte);k.box(x,.732,at[2],.022,.018,.26,0x141518,matte)
      k.tube([V(x,1.05,at[2]+.02),V(x-s*.02,1.0,at[2]+.03),V(x-s*.047,.95,at[2]+.01)],.003,0xf1efe8,matte,4)
    }
    k.box(at[0],.73,at[2]+.10,.57,.014,.022,0x141518,matte)
  })
}

function aroundTree(k,sign,clear){
  const f=random(4099)
  // 斜めの支柱。外径 0.19 m。位置は hall-x03-plan.js。
  const lean=struts.map(([u,v,...top])=>[[u,v],top])
  for(const [[u,v],top] of lean){
    k.rod(V(u,F1-.02,v),V(...top),.097,brown,lacquer,18,false);k.place([u,F1,v],0,()=>k.lathe([[.15,0],[.15,.012],[.104,.018]],0x8a6450,matte,22))
    const a=V(u,F1,v),b=V(...top),L=a.distanceTo(b);for(const s of [2.36,4.4])if(s<L-.3)k.rod(a.clone().lerp(b,s/L),a.clone().lerp(b,(s+.05)/L),.104,0x8f6a54,matte,18,false)
  }
  // 色の升目の案内符号。
  for(const [i,y,e,name] of [[1,2.3,-.45,'tag'],[8,2.2,.35,'tag2'],[2,2.3,-.5,'tag2']]){const [[u,v],top]=lean[i],s=y/(top[1]-F1),c=[u+(top[0]-u)*s,F1+y,v+(top[2]-v)*s];k.place(c,e,()=>k.box(0,0,.109,.115,.145,.012,0x17181c,matte));sign(name,onto(c,e,0,[0,0,.1165]),.10,.125,e)}
  // 足元の白い鉢と、陶の丸い腰掛け。
  for(const [i,[u,v]] of [things.bowlA,things.bowlB,things.bowlC,things.bowlD].entries())k.place([u,F1,v],i*1.3,()=>{k.lathe([[0,.012],[.062,.0],[.088,.035],[.097,.085],[.090,.128],[.078,.150],[.070,.146],[.074,.12],[0,.05]],0xf3f1eb,lacquer,24);if(i%3===0)for(const e of [.6,-.7])k.rod(V(-Math.cos(e)*.10,.158,-Math.sin(e)*.10),V(Math.cos(e)*.10,.158,Math.sin(e)*.10),.005,0xc9a26c,wood,5);k.rod(V(.24,.012,.1),V(.66,.012,.2),.011,0xe9e4d8,lacquer,7)})
  for(const q of [things.stoolA,things.stoolB])k.place([q[0],F1,q[1]],0,()=>{k.lathe([[.0,.43],[.13,.43],[.158,.41],[.168,.385],[.203,.27],[.205,.17],[.172,.05],[.160,.03],[.158,0]],0x25395f,lacquer,28);for(const y of [.075,.365])for(let i=0;i<14;i++){const e=TAU*i/14,r=y>.2?.176:.180;k.box(Math.cos(e)*r,y,Math.sin(e)*r,.016,.016,.016,0x7f97b4,lacquer,-e)}for(let i=0;i<4;i++){const e=TAU*i/4+.4;k.place([0,.22,0],-e,()=>k.lathe([[0,0],[.045,.004]],0x7992b2,lacquer,12));k.box(Math.cos(e)*.2,.22,Math.sin(e)*.2,.012,.09,.09,0x6f8bb0,lacquer,-e)}})
  // 赤い蓋の青い壺形の腰掛けと、絵付けした黄色の腰掛け。
  k.place([things.stoolC[0],F1,things.stoolC[1]],0,()=>{k.lathe([[.150,0],[.176,.03],[.205,.16],[.210,.25],[.188,.36],[.176,.385]],0x24386b,lacquer,28);k.lathe([[.186,.375],[.192,.405],[.180,.432],[0,.440]],0xb8462f,lacquer,28);for(const y of [.06,.33])for(let i=0;i<14;i++){const e=TAU*i/14;k.box(Math.cos(e)*.196,y,Math.sin(e)*.196,.012,.018,.018,0x8ea3c4,lacquer,-e)}})
  k.place([things.stoolD[0],F1,things.stoolD[1]],0,()=>{k.lathe([[.165,0],[.190,.05],[.208,.2],[.190,.36],[.165,.41]],0xe3b83c,lacquer,28);k.lathe([[.17,.405],[.165,.425],[0,.43]],0xe8c95a,lacquer,28);for(let i=0;i<10;i++){const e=TAU*i/10,c=[0x3a8f9c,0xc9503a,0x4d8a48,0xd98338,0xf0ece0][i%5];k.place([Math.cos(e)*.206,.13+.14*(i%2),Math.sin(e)*.206],-e+Math.PI/2,()=>k.lathe([[0,.0],[.036+.012*(i%3),.0]],c,lacquer,9),Math.PI/2)}})
  skirts(k)
  // 幹に金具で留めた、来場者が色を塗った木片。幹の太さは既存形状の実測、本数と位置は写真の密度に合わせた推定。
  const trunk=[2.3,1.88,1.82,1.81,1.83,1.89,1.98,2.14,2.36,2.7],paint=[0xc8432f,0xe3a62e,0x3f8f57,0x2f62a8,0x58a7c9,0xd06a9a,0x8a5aa6,0xe8dcc0,0xd87a35,0x6fae4a,0xc99a63,0xb98a55]
  for(let i=0;i<190;i++){
    const e=TAU*f(),h=.14+2.5*f()**1.6+.3*f(),s=h/.4,j=Math.floor(s),r=trunk[j]+(trunk[j+1]-trunk[j])*(s-j)+.04+.10*f(),L=.24+.32*f(),a=paint[Math.floor(f()*12)],b=paint[Math.floor(f()*12)],n=.25+.5*f()
    k.place([Math.cos(e)*r,F1+h,Math.sin(e)*r],Math.PI/2-e,()=>{k.box(L*(n/2-.5),0,0,L*n,.038,.038,a,matte,0,'e');k.box(L*n/2,0,0,L*(1-n),.038,.038,b,matte,0,'w');if(i%5<2)k.box(L*(f()-.5)*.6,0,0,.03,.054,.054,0xb4b8bc,metal)},.5*(f()-.5),Math.PI*f())
  }
  // 音触。やわらかい白い面を桃色の透けた縁が囲む。
  for(const [u,v] of [things.touchA,things.touchB]){
    const t=Math.atan2(u,v)
    k.place([u,F1,v],t,()=>{
      const o=(a,b,w,n=44)=>Array.from({length:n},(_,i)=>{const e=TAU*i/n,c=Math.cos(e),s=Math.sin(e),d=w*(s<0?Math.exp(-c*c*9)*.09:0);return [Math.sign(c)*Math.pow(Math.abs(c),.72)*a,Math.sign(s)*Math.pow(Math.abs(s),.72)*b+d]})
      const pad=o(.285,.245,1);k.prism(o(.40,.345,1.2),.740,.765,[232,88,112],gel,{bottom:true,holes:[pad]});k.prism(o(.385,.33,1.2),.692,.739,0xb98f5e,upright,{top:false,bottom:true});k.prism(pad,.73,.775,0xf3e6c8,matte)
      const ring=o(.297,.256,1).map(([x,z])=>V(x,.768,z));k.tube([...ring,ring[0]],.008,0xffa3ae,gel,6)
      for(let i=0;i<8;i++){const e=TAU*(i+.3)/8;k.rod(V(Math.cos(e)*.35,.765,Math.sin(e)*.30),V(Math.cos(e)*.35,.769,Math.sin(e)*.30),.009,0xe8c9bd,matte,10)}
      k.rod(V(0,.05,0),V(0,.695,0),.035,0xa7aaad,metal,12);k.lathe([[0,.055],[.10,.05],[.22,.022],[.235,0]],0x9b9ea1,metal,26)
    })
    sign('press',[u+Math.cos(t)*.33+Math.sin(t)*-.12,F1+.7715,v-Math.sin(t)*.33-Math.cos(t)*.12],.105,.105,t,-Math.PI/2)
  }
  // 角命。木と発光面の三角形を継いだ、結び目のような管。土台は孔のあいた箱。
  const [au,av]=things.kakumei,tri=(path,R,phase)=>{
    const N=path.length,rows=path.map((p,i)=>{const n=path[(i+1)%N].clone().sub(path[(i+N-1)%N]).normalize(),a=V(0,1,0).cross(n);if(a.lengthSq()<.01)a.set(1,0,0);a.normalize();const b=n.clone().cross(a),r=R*(.86+.28*Math.abs(Math.sin(i*1.7+phase)));return Array.from({length:6},(_,j)=>{const e=TAU*(j+(i%2)*.5)/6;return p.clone().addScaledVector(a,Math.cos(e)*r).addScaledVector(b,Math.sin(e)*r)})})
    for(let i=0;i<N;i++)for(let j=0;j<6;j++){
      const A=rows[i],B=rows[(i+1)%N],q=(j+1)%6,odd=i%2,faces=odd?[[A[j],B[(j+1)%6],B[j]],[A[j],A[q],B[(j+1)%6]]]:[[A[j],A[q],B[j]],[A[q],B[q],B[j]]]
      for(const [m,F] of faces.entries()){const led=(j+Math.floor(i/3)+m)%6<4,c=led?0xb9bbb8:[186+20*f(),124+16*f(),76+10*f()];k.tri(F[0],F[1],F[2],c,led?facet:wood)
        k.rod(F[0],F[1],.0055,0x3b2d24,matte,3,false)}
    }}
  const loop=(c,a,b,tilt,turn,n)=>Array.from({length:n},(_,i)=>{const e=TAU*i/n,p=V(Math.cos(e)*a*(1+.12*Math.sin(3*e)),Math.sin(e)*b,.07*Math.sin(2*e));p.applyEuler(new T.Euler(tilt,turn,0,'YXZ'));return p.add(c)})
  tri(loop(V(au-.05,F1+1.0,av+.02),.52,.44,-.35,-.9,24),.135,0);tri(loop(V(au+.22,F1+1.74,av-.06),.33,.40,-.15,-.7,22),.12,2);tri(loop(V(au-.38,F1+.70,av+.42),.34,.22,-.75,-.4,16),.10,4)
  // 台。丈の低い茶色の箱から二本の柱が立ち、天面の手前に細い通気口が二つある。
  {const q=(x,z,y)=>V(au+x,F1+y,av+z),c=0x7c5b49,a=[[-.23,-.45],[.23,-.45],[.23,.45],[-.23,.45]],b=a.map(([x,z])=>[x*.90,z*.95])
    for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q(...a[j],0),q(...a[i],0),q(...b[i],.47),q(...b[j],.47),c,matte)}
    k.quad(q(...b[3],.47),q(...b[2],.47),q(...b[1],.47),q(...b[0],.47),0x86634f,matte)
    for(const z of [-.2,.2]){k.rod(q(.0,z,.47),q(.02,z*.8,.86),.036,c,matte,12,false);k.quad(q(-.17,z-.15,.472),q(-.17,z+.15,.472),q(-.11,z+.15,.472),q(-.11,z-.15,.472),0x2d211b,matte)}}
  windOrgan(k,f,clear);drumTable(k)
  // 石の水盤。柵の足元に接する低い輪の中へ、上面の濡れた厚い石を据え、小さな石を載せる。
  const [bu,bv]=things.basin
  k.place([bu,F1,bv],0,()=>{
    k.lathe([[1.135,0],[1.15,.05],[1.135,.165],[1.10,.185],[1.00,.18],[.975,.15],[.97,.09]],0x8b7463,earth,48);k.lathe([[0,.10],[.975,.10]],0x20282b,lacquer,30)
    k.place([-.30,.09,.42],-.74,()=>{
      const row=(q,y)=>Array.from({length:29},(_,i)=>{const e=TAU*i/28,c=Math.cos(e),s=Math.sin(e);return V(Math.sign(c)*Math.pow(Math.abs(c),.62)*.435*q,y,Math.sign(s)*Math.pow(Math.abs(s),.62)*.36*q)})
      k.sheet([row(.90,0),row(.98,.06),row(1,.17),row(.985,.27),row(.93,.325),row(.86,.34)],0x9c957f,earth,true)
      const top=row(.86,.34);for(let i=0;i<28;i++)k.tri(V(0,.345,0),top[i+1],top[i],0xb5b09c,lacquer)
      for(const [x,z,q] of [[.02,.0,.075],[-.09,.05,.04],[.12,.03,.045],[.05,-.08,.035]])k.place([x,.34,z],x*9,()=>k.lathe([[q,0],[q*1.05,q*.35],[q*.6,q*.85],[0,q]],0x8a7656,earth,7))
    })
  })
}

function hanging(k,sign){
  const f=random(7331)
  // 海月。古紙を張った傘と、色とりどりの組み紐の房。直径 2.9 m。
  const c=V(1.4,7.22,7.6)
  k.place([c.x,c.y,c.z],.4,()=>{
    k.lathe([[.0,.86],[.34,.84],[.72,.74],[1.06,.55],[1.32,.29],[1.44,.05],[1.40,-.09],[1.24,-.17],[1.02,-.18]],0xb5b0a2,papier,56);k.lathe([[.0,.50],[.7,.38],[1.1,.08],[1.02,-.18]],0x847e72,matte,40)
    for(let i=0;i<4;i++){const e=TAU*i/4+.5;k.rod(V(Math.cos(e)*.6,.78,Math.sin(e)*.6),V(Math.cos(e)*.75,2.3,Math.sin(e)*.75),.006,0xdedad2,metal,5,false)}
  })
  // 吊り元は五つ。全景の写真で、正面右寄りが一番高く、左右の端が低い。
  const hooks=[[.25,-.10],[1.27,.47],[3.22,.14],[4.45,.27],[5.40,.12]].map(([e,y])=>V(c.x+Math.cos(e)*1.9,c.y+y,c.z+Math.sin(e)*1.9))
  const sets=[[0xa62f38,0x4f77b8,0x2f6b45,0xb9b4d4,0xd9d5e4,0x31479c],[0xd98a2e,0xa62f38,0x3f8d4d,0x25357c,0x1f2a5c,0xe2c04a,0x31479c],[0x25357c,0x31479c,0xc34a55,0x4f77b8,0x2c7f63],[0x2c7f63,0x5fae5a,0x28407e,0xd1a93c,0x8c2f4a],[0xd9d5e4,0xb9b4d4,0x4a5fae,0x2d3e88,0xc3c9e6]]
  hooks.forEach((h,i)=>{
    const q=hooks[(i+1)%5],set=sets[i],mid=h.clone().add(q).multiplyScalar(.5),out=mid.clone().sub(c).setY(0).normalize(),long=h.distanceTo(q),n=long>2.6?17:14
    k.rod(h,h.clone().add(V(0,1.5,0)),.006,0xdedad2,metal,5,false)
    for(let j=0;j<23;j++){
      const s=j/22,sag=(.78+.66*s+.12*f())*(.74+.13*long),push=.05+.34*(1-s)+.10*f(),path=[],color=set[Math.floor(f()*set.length)]
      for(let m=0;m<=n;m++){const t=m/n,p=h.clone().lerp(q,t),b=1-Math.abs(2*t-1)**2.7;p.y-=sag*b-.05*f()*(1-b);p.addScaledVector(out,push*b+.035*(j%3-1));path.push(p)}
      k.tube(path,.024+.007*f(),color,yarn,5)
    }
    // 吊り元で束ねた房。
    for(let j=0;j<8;j++){const e=TAU*j/8,w=.055;k.tube([V(h.x+Math.cos(e)*w,h.y+.10,h.z+Math.sin(e)*w),V(h.x+Math.cos(e)*w*1.5,h.y-.28,h.z+Math.sin(e)*w*1.5),V(h.x+Math.cos(e)*w*1.2,h.y-.58-.30*f(),h.z+Math.sin(e)*w*1.2)],.026,set[j%set.length],yarn,5)}
  })
  for(let i=0;i<22;i++){const e=TAU*i/22,r=1.1,h=V(c.x+Math.cos(e)*r,c.y-.17,c.z+Math.sin(e)*r),set=sets[i%5];k.tube([h,h.clone().add(V(.04*Math.cos(e*3),-.30,.04*Math.sin(e*3))),h.clone().add(V(.09*Math.sin(e*5),-.62-.3*f(),.09*Math.cos(e*4)))],.03,set[i%4],yarn,6)}
  // 行灯「いのちの根っこ」。二つ目は昇降口の前に下がり、写真では側面の一部しか読めないので文字を入れない。
  const lamps=[V(-1.85,8.05,6.44),V(1.2,8.25,-6.5)],r=.60
  for(const L of lamps)k.place([L.x,L.y,L.z],0,()=>{k.lathe([[0,-.300],[.42,-.292],[.555,-.262],[r,-.20],[r,.255],[.585,.28],[0,.285]],0xfaf7ef,lamp,48);for(let i=0;i<3;i++){const e=TAU*i/3;k.rod(V(Math.cos(e)*.45,.28,Math.sin(e)*.45),V(Math.cos(e)*.14,1.35,Math.sin(e)*.14),.004,0xe2ded6,metal,4,false)}})
  const [x,y,w,h]=sign.rect.lamp,L=lamps[0]
  for(const a0 of [-.15,-.15+Math.PI])for(let i=0;i<18;i++){const a=t=>Math.PI/2+a0+1.24-2.48*t,s=i/18,t=(i+1)/18,p=(q,Y)=>V(L.x+Math.cos(a(q))*(r+.004),L.y+Y,L.z+Math.sin(a(q))*(r+.004));sign.k.quad(p(s,-.195),p(t,-.195),p(t,.25),p(s,.25),0xffffff,1,[[x+w*s,y+h],[x+w*t,y+h],[x+w*t,y],[x+w*s,y]])}
  // Co-クラゲ。漉いた長円の板を木のまわりに吊る。受付の側には下がらない。
  const tint=[0xe0b996,0xc9d2d8,0xd3dbc4,0xe0c0bb,0xbccbd8,0xd8ccb9,0xc6cec1,0xe6cfae]
  let made=0
  for(let i=0;made<58&&i<400;i++){
    const e=TAU*f(),d=3.2+5.9*Math.sqrt(f()),u=Math.cos(e)*d,v=Math.sin(e)*d
    if(v<-4.6||u>9.0||Math.hypot(u-c.x,v-c.z)<2.25||lamps.some(q=>Math.hypot(u-q.x,v-q.z)<.95)||struts.some(([a,b,p,,q])=>gap(u,v,[[a,b],[p,q]])<.35))continue
    const H=.75+.35*f(),W=.10+.04*f(),Y=7.28-.70*f(),n=16;made++
    k.place([u,Y,v],TAU*f(),()=>{
      const line=Array.from({length:n},(_,j)=>{const a=TAU*j/n;return V(Math.cos(a)*W*(1+.10*Math.sin(a*3+i)),Math.sin(a)*H/2*(1+.03*Math.sin(a*5+i)),.03*Math.sin(a*2+i))}),o=V(0,0,.016),col=tint[i%8]
      for(let j=0;j<n;j++){const a=line[j],b=line[(j+1)%n];k.tri(o,a,b,col,washi,[[i,0],[i+a.x,a.y],[i+b.x,b.y]])}
      k.rod(V(0,H/2-.02,0),V(0,H/2+1.1,0),.0022,0xe6e2da,matte,3,false)
    },.16*(f()-.5),.18*(f()-.5))
  }
}

function edges(k){
  // 白い縦格子の柵。
  const white=0xf1f0eb
  const fence=line=>{
    let left=0
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],w=Math.hypot(c-a,d-b),t=Math.atan2(-(d-b),c-a)
      for(const [y,h] of [[1.08,.036],[.10,.022]])k.box((a+c)/2,F1+y,(b+d)/2,w+.02,h,h===.036?.05:.022,white,matte,t)
      while(left<w){k.box(a+(c-a)*left/w,F1+.585,b+(d-b)*left/w,.013,.96,.013,white,matte,t,'tb');left+=.112}
      left-=w
      if(i%2===0||i===line.length-1)k.box(c,F1+.53,d,.045,1.10,.045,white,matte,t,'b');if(i===1)k.box(a,F1+.53,b,.045,1.10,.045,white,matte,t,'b')
    }}
  fence(west);fence(north);fence(east)
  // 柵の足元の低い縁。
  for(const line of [west,north])for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i];k.box((a+c)/2,F1+.03,(b+d)/2,Math.hypot(c-a,d-b)+.03,.06,.09,0x8a6a4d,matte,Math.atan2(-(d-b),c-a),'b')}
  // 誘導の石。木を囲む道に沿って、角の丸い灰色の石が二列に並ぶ。
  const guide=new T.CatmullRomCurve3([[.2,-4.9],[3,-4.3],[4.3,-1.8],[4.4,1],[4.6,3.6],[5.5,5.9],[6.6,7.3],[6.2,9.6],[4,11.6],[1,12],[-1.3,10.6],[-2.5,8.9],[-4.4,5.6],[-4.7,1.8],[-4.5,-1.8],[-2.7,-4.2]].map(([u,v])=>V(u,0,v)),true),n=Math.floor(guide.getLength()/.225),g=random(557)
  guide.arcLengthDivisions=800;guide.updateArcLengths()
  for(let i=0;i<n;i++){const p=guide.getPointAt(i/n),q=guide.getTangentAt(i/n),t=Math.atan2(-q.z,q.x);for(const s of [-.108,.108]){const c=0x9a9ca2+0x010101*Math.floor((g()-.5)*26),a=.066+.008*g(),b=.076+.008*g()
    k.place([p.x-q.z*s,F1,p.z+q.x*s],t+.10*(g()-.5),()=>k.prism([[-a,-b*.5],[-a*.55,-b],[a*.55,-b],[a,-b*.5],[a,b*.5],[a*.55,b],[-a*.55,b],[-a,b*.5]],0,.014,c,matte))}}
  // 木の南に散らした、色とりどりの葉の輪。
  for(let i=0;i<300;i++){const e=TAU*(i+g())/300,r=2.9+.20*(g()+g()-1)+.10*Math.sin(e*3),a=.018+.032*g(),b=.012+.022*g();k.place([.95+Math.cos(e)*r*1.06,F1+.004+.0015*(i%3),5.8+Math.sin(e)*r*.96],TAU*g(),()=>{const c=[0xc4472c,0xe08e2e,0xe6c040,0x7f8b3c,0x9c5a33,0xd86a38,0xb8432f][Math.floor(g()*7)];k.tri(V(-a,0,0),V(0,0,b),V(a,0,0),c,matte);k.tri(V(-a,0,0),V(a,0,0),V(0,0,-b),c,matte)})}
  // 北階段の下。会場の地面から最初の段までをつなぐ斜面。
  const foot=[[8.66,87.75,.004],[8.45,88.3,.075],[8.07,89.3,.215],[7.9,89.86,.235]],rows=foot.map(([x,z,y],i)=>{const a=foot[Math.max(0,i-1)],b=foot[Math.min(3,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-.72,-.56,0,.56,.72].map((s,j)=>[x-(b[1]-a[1])/l*s,j%4?y:.002,z+(b[0]-a[0])/l*s])})
  return rows
}

export function upper(rect){
  const k=forge(),paper=forge(),clear=forge(),sign=signer(paper,rect)
  sign.rect=rect;sign.k=paper
  facade(k,sign);towerBlock(k,sign);liftBox(k);backCurtain(k,sign);piano(k,sign);reception(k,sign);aroundTree(k,sign,clear);hanging(k,sign)
  const foot=edges(k)
  return {k,paper,sign,foot,glass:clear}
}
