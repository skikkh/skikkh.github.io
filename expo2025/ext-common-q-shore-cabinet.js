// 西の団体休憩所の南端の設備: 変電設備の箱、制御盤、背の高い白い板（共通部品Q）。
// 位置と寸法は協会の実写286・287・288番の角を一度に解いた値（残りのずれは大半が0.3度以内）。
// 塗りの色は、違うカメラの資料がまだ無いため、既にある灰色の配電箱（ext-common-q-field-kit.js）と同じ値を使う（未確認）。
// 札の文字は依頼中なので地と絵記号だけ。板の表（海側）はどの写真にも写らないので白のまま（未確認）。
// 局所座標: x=向かって右、y=上、z=手前。正面が z=0。
import {slabWords} from './ext-l-slab-words.js'
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {mesh,rect,circle,roundRect} from './ext-common-q-bins.js'
const GREY=0xaaaeb0,WHITE=0xe8ebed,SIDE=GREY,SEAM=0x6d7276,CONC=0xb9b8b2,GLASS=0x4a5156,STEEL=0x9ba1a4,DARK=0x24272b,PAPER=0xf2f2f2,BLUE=0x3f8fc4
// 案内の板の色は、前からある同じ型（east-plaza-posts.js の「団体休憩所 東」）と同じ値を、この材質の倍率で割ったもの
const SIGN=0x2a303c
// [X, Z, 正面の法線の方位（ラジアン）, 種類]
export const shoreCabinets=[[-820.761,-429.777,-.958,'power'],[-821.86,-427.37,-.935,'panel'],[-823.404,-436.403,3.752,'board'],
  // 自動販売機の列の間の盤。実写282の足元の角から（立ち位置はごみ箱の列と自販機の角で解き直した値）
  [-775.860,-484.904,.581,'meter'],
  // 通路の薄い板の案内「団体休憩所 西」。実写280・282・310の方位の交点、正面は310。白い丸の絵と字は依頼中なので地だけ
  [-767.62,-500.92,2.158,'slab'],
  // 屋根の下の引き戸の収納庫2台。実写279・280・281。色は協会の実写1種類だけが根拠（未確認）
  [-760.65,-515.14,2.147,'locker'],[-754.274,-523.081,2.16,'locker2'],
  // 薄い板の案内。店の棟の角、アリーナの入口、公式ストアの前（実写の足元の角と2地点の方位。幅39cm、厚み4.5cm、高さ1.94m、両面）
  [-655.27,-494.20,2.18,'slabC'],[-645.42,-406.33,2.13,'slabA'],[-625.01,-457.96,2.16,'slabB'],
  [-747.1,-481.72,1.60,'slabL06'],[461.6,-9.1,3.09,'slabE'],[557.27,-51.85,.74,'slabF'],
  // ギャラリーWESTの前（実写263・265・266）と、未来の都市の南の売店の角（268・274）
  [-654.495,-578.42,.56,'slabL01'],[-675.36,-532.64,5.33,'slabJ'],
  // 西ゲートの店の並びの切れ目（952・953。立ち位置は神戸養蜂場カフェの硝子の割りから解き直した）
  [-585.805,-196.666,3.764,'slabG'],
  // EXPOホール「シャインハット」の前（87。立ち位置は大屋根リングの外側の柱8本から解き直した）
  [301.61,159.67,2.03,'slabE11'],
  // 静けさの森の低い方向標。足元の4隅を実写から解いた: 休憩所=349（348でも同じ向き）、トイレ=361（368でも同じ所）。向きは印のある面
  [60.23,-117.62,2.374,'postRest'],[46.28,-171.52,3.42,'postToilet'],
  // 休憩所の方向標（協会の実写345・346）。両面。前は woods-markers.js が幅43cmで描いていた
  [58.416,-72.223,1.4422,'postRest2'],
  // 植え込みの中の灰色の設備の箱。位置は正面の中央。角の読みを2地点以上の実写（番号）に同時に当てて解いた（誤差は約0.3〜0.5m）
  [125.11,114.24,.599,'tallEye'] /* 12・13・26・27・28 */,[-143.38,50.21,3.248,'tall'],[-141.03,50.39,3.33,'twin'],[-138.31,51.24,3.473,'comm'] /* 860・877・878 */,
  [-653.9,-497.6,5.222,'tallWide'] /* 323・302・322・303 */,[486.07,-131.95,5.322,'small'] /* 110 */,[444.3,-167.26,4.683,'small'] /* 158・148 */,
  [380.29,-133.65,5.679,'small'] /* 146 */,[504.28,-51.91,5.281,'small'],[505.25,-52.61,.487,'commLow'] /* 125・128・124 */,
  [487.08,-135.62,5.95,'commFlat'] /* 109・99・110 */,[-125.92,-115.55,4.392,'comm'] /* 69・64 */,
  [-97.84,-119.94,5.685,'comm'],[-98.95,-118.98,5.685,'tall'],[-100.48,-118.29,5.685,'tall'] /* 65・67。コモンズBとCの前。公開の撮影位置は誤りで、街灯・案内端末・館の硝子の端から解き直した */,[-35.15,-43.15,.349,'comm'] /* 419・438・437・379 */,
  [395.71,-103.57,.501,'commLow'] /* 143 */,[430.02,-133.81,5.608,'commDeep'] /* 147・148 */,[432.5,-132,1.588,'vault'],[432.45,-130,1.588,'vaultPlain'] /* 148・147 */,
  [-742.86,-495.29,5.568,'block'],[-738.80,-499.19,2.426,'tapPost'] /* 310・309・308と空中写真 */,[-722.49,-330.75,2.159,'tapPostTall'],[-715.01,-342.0,2.159,'tapPostTall'] /* 292。2本目は方位と、壁からの距離が同じことから */,[484.89,64.74,5.611,'dark'] /* 149。足元の溝の列との並びも合う */,
  // 西の自動販売機「西広」のまわりの4台。934・935（934は自販機8台の境目から解き直した立ち位置）
  [-426.82,-151.09,3.377,'tall'],[-427.93,-151.41,3.377,'tallPlain'],[-423.71,-156.01,3.272,'tallPlain'],[-418.09,-149.27,3.318,'tallBack'],
  // 進歩の広場の西の銀色の箱2台。871の角10点に同時に当て、872の方位で確かめた（ずれ0.1度）。手前の1台だけ黄色い帯が付く
  [-282.447,87.578,1.080,'steelTape'],[-283.993,88.379,1.080,'steel'],
  // コモンズDの前の会場地図の板と白い案内塔。870・873・857・856の角に同時に当てた（誤差は約0.2m）
  [-228.56,56.56,4.346,'mapBoard'],[-218.57,56.92,3.486,'zoneTower'],
  // 進歩の広場の白い案内塔。870・873・872と、塔の反射だった木の位置に同時に当てた（誤差は約0.2m）
  [-269.735,72.457,1.3,'zoneTower'],
  // Better Co-Being の入口の札（424・425。会場の細い柱5本から立ち位置を直した。誤差は約0.3m）と、ハンガリー館の角の低い板（860の1地点だけ。足元の角度から）
  [4.3,-10.09,4.712,'reserveStand'],[-148.28,32.26,2.967,'noticeStand'],
  // 大屋根リングの下の会場地図の板。1枚目は実写5地点（547・548・549・550・712）の端に最大0.2度で合う。2枚目は524・525・526・705（525と526は向きのずれも一緒に解いた）
  [-267.915,-182.811,.578,'ringBoard'],[-117.539,-297.901,2.8087,'squareBoard'] /* 正方形。524・525・526の端5つに最大0.22度 */,
  // 3枚目は13番と14番の柱の間。実写2地点（553・556、柱の根元で立ち位置を解き直し）の端4本に最大2cmで合う
  [-289.516,-146.297,3.634,'ringBoard'] /* 553・554・556・557の面の絵で、長い面の向きを直した */,
  // 4枚目は58番の柱の脇（609・610・612の縁6本に最大4cm）、5枚目は56番の柱の脇（613・614・616の縁8本に最大3cm）
  [317.144,-68.152,-.214,'ringBoard'],[315.535,-113.18,-.372,'ringBoard'],
  // 6枚目は39番の柱の脇（643・645〜648の縁9本に最大7cm）
  [96.022,-309.719,1.824,'ringBoard'],
  // 49番の柱の脇は、同じ高さで真四角の塔（627・628・629の縁6本に最大6cm。幅と奥行は0.86〜0.95mのどれでも合う）
  [230.846,-228.402,.7,'squareBoard'],
  // 54番の柱の脇の、窓付きの白い水の機械（617・618・620の縁4本に最大1cm。足元の床の図とも合う）。字、窓の中、北の面は読めないので置いていない
  [287.825,-147.786,4.238,'waterCase'],
  // EXPOメッセ「WASSE」の前の黒い案内柱（719の足元の角）と、休憩所1の北の灰色の低い箱（721の足元の角）
  [-341.82,-13.81,2.035,'messePost'],[-342.76,56.23,.377,'kerbBox'],
  // 17番の柱の前の、縦の画面が付いた白い案内機（547の足元、548・549・550の縁。4地点の残差は最大約3cm）
  [-274.520,-193.486,.6156,'screen'],
  // 「空の広場」の白い案内塔。点群の中心と長い軸、実写907・910の方位
  [59.403,-268.236,3.369,'zoneTower'],
  // イー・ムーバーの乗り場を指す白い案内板は、字と一緒に ext-l-west-posts.js が同じ所に置いている（二重に置かない）
  // 番号付きの館名柱。E12は671番の足元の角2つから。E15は south-stage-post.js が既に置いている（二重に置かない）
  [258.36,229.69,5.384,'slabE12'],
  // レイガーデンの前の大きな縦置きの画面（671番の足元の角3つ。672番にも写る）と、階段の右の緑の案内柱（671番の1地点）。階段の左の同じ柱は ray-front.js が既に描いている（二重に置かない）
  [259.22,228.56,5.384,'bigScreen'],[259.14,240.31,5.4,'greenPost'],
  // 西の広場の地図の板（測量点群の床の跡と933番の角3つ）
  [-389.12,-184.83,-1.168,'mapBoard'],
  // 西ゲートの前の、白い枠の横長の画面（点群の跡と918番の縁4本。目の高さ1.63〜1.66mとも合う）
  [-553.777,-213.491,.562,'wideScreen']]
// 木の一覧の (125.06,114.591) は、12番の盤の反射。実写5地点（12・13・26・27・28）のどれにも、ここに木は無い
// (-218.576,56.594) は、コモンズDの前の案内塔の反射。塔は実写4地点で同じ所に立つ
// (-269.982,72.205) は、進歩の広場の案内塔の反射。高さ3.45mで、実写3地点のどれにも、ここに木は無い
// (59.822,-268.495) は、「空の広場」の案内塔の反射。高さ3.45mで塔と同じ所
export const gearTree=(x,z)=>x===125.06&&z===114.591||x===-218.576&&z===56.594||x===-269.982&&z===72.205||x===59.822&&z===-268.495
const tools=()=>{
  const m=mesh(),{poly}=m
  const shell=(a,b,y0,y1,back,front,hex)=>{const p=[[a,y0,front],[b,y0,front],[b,y1,front],[a,y1,front],[a,y0,back],[b,y0,back],[b,y1,back],[a,y1,back]];for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>p[i]),hex)}
  const front=(l,hex,h=.002)=>poly(l.map(p=>[p.x,p.y,h]),hex)
  // 側面の絵。x=±w の面に、奥行き z と高さ y で置く
  const side=(s,w,z0,z1,y0,y1,hex,h=.002)=>{const x=s*(w+h),p=[[x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]];poly(s>0?p:p.reverse(),hex)}
  // 斜めの羽板が並ぶ換気口。x=±w の面から外へ出る
  const louvre=(s,w,out,z0,z1,y0,y1,n)=>{
    const a=s>0?w:-w-out,b=s>0?w+out:-w;shell(a,b,y0,y1,z0,z1,SIDE)
    const h=(y1-y0-.14)/n,x=s*(w+out)
    for(let i=0;i<n;i++){const y=y0+.05+i*h,q=[[x+s*.001,y,z1-.035],[x+s*.001,y,z0+.035],[x+s*.001,y+h*.32,z0+.035],[x+s*.001,y+h*.32,z1-.035]];poly(s>0?q:q.reverse(),SEAM)
      const r=[[x+s*.014,y+h*.32,z1-.035],[x+s*.014,y+h*.32,z0+.035],[x+s*.001,y+h*.95,z0+.035],[x+s*.001,y+h*.95,z1-.035]];poly(s>0?r:r.reverse(),PAINT)}
  }
  return {m,poly,shell,front,side,louvre}
}
let PAINT=GREY
function power(){
  const {m,poly,shell,front,side}=tools(),w=1.05,d=1.79,b=.236,top=2.15
  shell(-w-.133,w+.133,0,b,-d-.133,.133,CONC)
  shell(-w+.012,w-.012,b,.325,-d+.012,-.012,SIDE);shell(-w,w,.325,top,-d,0,PAINT)
  // 屋根。手前へ下がらず、手前の見付が高い
  {const X=w+.1,z0=-d-.1,z1=.15,y=top,p=[[-X,y,z1],[X,y,z1],[X,2.34,z1],[-X,2.34,z1],[-X,y,z0],[X,y,z0],[X,2.26,z0],[-X,2.26,z0]];for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>p[i]),PAINT)}
  const line=(x0,x1,y0,y1)=>front(rect(x0,x1,y0,y1),SEAM)
  for(const x of [-1.03,-.10,.457,1.03])line(x-.003,x+.003,.33,top-.005)
  line(-1.03,1.03,.326,.332)
  // 下の換気の細い穴
  for(const [a,e]of [[-1.0,-.27],[-.06,.82]])for(let x=a;x<e;x+=.036)poly(rect(x,x+.015,.262,.308).map(p=>[p.x,p.y,-.0105]),DARK)
  for(const [x0,x1,y0,y1]of [[-.788,-.38,1.34,1.64],[.016,.343,1.65,2.057],[.58,.898,1.65,2.057]]){
    const x=(x0+x1)/2,y=(y0+y1)/2;front(roundRect(x,y,x1-x0,y1-y0,.05),PAPER,.004);front(roundRect(x,y,x1-x0-.04,y1-y0-.04,.035),GLASS,.006)
  }
  // 札の地と絵記号
  front(rect(-.788,-.375,1.73,2.0),0x8c8672,.003);front(rect(-.782,-.381,1.736,1.994),0xe8dcc0,.004);front([[-.58,1.84],[-.51,1.91],[-.58,1.98],[-.65,1.91]].map(([x,y])=>({x,y})),0xd23a34,.0055)
  front(rect(-.08,.39,1.306,1.64),0x7fd67a,.003);front(rect(-.04,.335,1.355,1.584),PAPER,.004)
  front(rect(-.686,-.473,.96,1.245),PAPER,.003)
  const warn=(x,y,k,hex)=>{const t=(q,c,h)=>front([[-1,-.58],[1,-.58],[0,1.15]].map(([a,e])=>({x:x+a*k*q,y:y+e*k*q})),c,h);t(1,DARK,.0055);t(.84,hex,.007)
    front([[.12,.62],[-.26,-.04],[.02,-.02]].map(([a,e])=>({x:x+a*k,y:y+e*k})),DARK,.0085);front([[-.02,.1],[.24,.08],[-.1,-.46]].map(([a,e])=>({x:x+a*k,y:y+e*k})),DARK,.0085)}
  warn(-.58,1.158,.076,0xf0a02c);warn(.073,1.487,.043,0xf2c02e)
  for(const [x,y,a,h]of [[-.584,2.147,.3,.05],[.75,2.112,.27,.05],[-.955,1.39,.075,.14],[.56,1.4,.075,.14],[-.95,.365,.14,.045]])front(rect(x-a/2,x+a/2,y-h/2,y+h/2),PAPER,.003)
  front(rect(-.63,-.55,.34,.382),BLUE,.003)
  for(const x of [-.955,.367,.567]){shell(x-.022,x+.022,1.17,1.25,0,.014,STEEL);shell(x-.012,x+.012,1.08,1.225,.014,.034,STEEL)}
  // 側面と裏の継ぎ目
  for(const s of [-1,1]){for(const z of [-1.39,-.47])side(s,w,z-.003,z+.003,.34,2.14,SEAM);side(s,w,-d,0,.326,.332,SEAM)}
  return m.done()
}
function panel(){
  const {m,shell,front,louvre}=tools(),w=.324,d=.545,top=1.69,b=.17
  shell(-.7,.72,0,b,-.66,.1,CONC);shell(-.28,.28,b,.314,-d+.04,-.035,SIDE)
  shell(-w,w,.314,top-.012,-d,0,PAINT);shell(-w-.008,w+.008,top-.012,top,-d-.008,.008,PAINT)
  front(rect(-w+.008,w-.008,.32,.323),SEAM);for(const x of [-w+.008,w-.011])front(rect(x,x+.003,.32,top-.016),SEAM)
  front(rect(-.19,.184,1.373,1.554),SEAM,.002);front(rect(-.188,.182,1.375,1.552),0xe9ecee,.003)
  for(const [x,c]of [[-.076,0x2f7f6d],[-.029,0x2f7f6d],[.017,0x2f7f6d],[.064,0x2a2d31]]){front(circle(x,1.468,.0175,16),STEEL,.004);front(circle(x,1.468,.014,16),c,.006)}
  front(roundRect(-.01,1.167,.088,.094,.022),0xe9b23c,.004);shell(-.032,.012,1.146,1.19,.004,.03,0xb5512c)
  shell(-.255,-.221,.88,1.015,0,.012,STEEL);shell(-.247,-.229,.9,1.0,.012,.02,SIDE)
  front(rect(.227,.307,1.647,1.681),BLUE,.003)
  // 両脇の低い箱と、その端の換気口。上の箱の両脇の換気口
  for(const s of [-1,1]){
    const a=s>0?w:-.645,e=s>0?.84:-w
    shell(a,e,.45,.965,-.5,-.03,PAINT);louvre(s,s>0?.84:.645,.09,-.47,-.1,.5,.95,9);louvre(s,w,.07,-.5,-.14,.955,1.62,13)
    for(const x of [s>0?.62:-.44,s>0?.8:-.6])for(const z of [-.45,-.08])shell(x-.018,x+.018,Math.abs(x)<.7&&z<-.05?b:0,.45,z-.018,z+.018,STEEL)
  }
  return m.done()
}
function meter(){
  const {m,poly,shell,front,side}=tools(),w=.403,d=.33,b=.145,top=1.27
  shell(-w-.11,w+.11,0,b,-d-.2,.2,CONC);shell(-w+.008,w-.008,b,.246,-d+.008,-.008,0x8f9497)
  shell(-w,w,.246,1.172,-d,0,PAINT);shell(-w-.02,w+.02,1.172,top,-d-.02,.022,PAINT)
  front(rect(-w+.01,w-.01,1.164,1.169),SEAM);for(const x of [-w+.008,w-.011])front(rect(x,x+.003,.252,1.168),SEAM)
  // 名札の地、鍵、取っ手
  front(rect(-.15,.105,1.073,1.128),PAPER,.003)
  front(circle(-.032,1.02,.024,20),SEAM,.003);front(circle(-.032,1.02,.02,20),0xe6e8ea,.006)
  shell(-.352,-.322,.60,.725,0,.006,SEAM);shell(-.346,-.328,.61,.715,.006,.02,STEEL)
  return m.done()
}
function slab(){
  const {m,shell,front}=tools();PAINT=SIGN
  shell(-.2,.2,0,1.92,-.0175,.0175,PAINT);shell(-.24,.24,0,.004,-.26,.26,CONC)
  front(circle(.003,1.67,.111,36),PAPER,.0195)
  return m.done()
}
// w=幅の半分、d=奥行き、top=天板の上、shut=引き戸の色
const locker=(w,d,top,body,shut)=>()=>{
  const {m,shell,front,side}=tools(),lid=top-.05
  shell(-w,w,0,lid,-d,0,body);shell(-w-.025,w+.025,lid,top,-d-.02,.03,body)
  front(rect(-w+.03,w-.03,.06,lid-.005),0x2b2d31,.0015)
  // 縦に細いひだのある引き戸2枚。中央に合わせの枠と白い取っ手
  for(const [a,e]of [[-w+.045,-.022],[.022,w-.045]]){front(rect(a,e,.068,lid-.012),shut,.003);for(let x=a+.035;x<e-.01;x+=.035)front(rect(x,x+.004,.068,lid-.012),0x3a3b40,.004)}
  shell(-.02,.02,.06,lid-.005,0,.009,body);shell(.03,.042,lid*.58,lid*.7,.004,.02,PAPER)
  for(const s of [-1,1])side(s,w,-d+.012,-d+.016,.03,lid-.02,SEAM)
  return m.done()
}
function board(){
  const {m,poly,shell}=tools(),w=.3085,d=.227,b=.117,top=1.924,Q=[.081,.36,.192]
  shell(-w-Q[0],w+Q[0],0,b-.012,-d-Q[2],Q[1],CONC);shell(-w-Q[0]+.012,w+Q[0]-.012,b-.012,b,-d-Q[2]+.012,Q[1]-.012,CONC)
  // 四周の枠と、奥へ引っ込んだ裏板、中ほどの横の桟
  shell(-w,-w+.02,b,top-.03,-d,0,PAINT);shell(w-.045,w,b,top-.03,-d,0,PAINT);shell(-w+.02,w-.045,b,top-.03,-d,-.1,PAINT)
  shell(-w+.02,w-.045,.985,1.0,-.1,-.004,PAINT);shell(-w-.012,w+.012,top-.03,top,-d-.03,.015,PAINT)
  for(const y of [.62,1.0,1.42,1.86])shell(-w+.02,-w+.045,y-.012,y+.012,-.075,-.05,SEAM)
  // 斜めの筋交い2本と、足元の受け
  for(const x of [-w-.002,w-.043]){
    const X=x+.045,z=.3,p=[[x,b,z-.06],[X,b,z-.06],[X,b,z],[x,b,z],[x,1.06,-.02],[X,1.06,-.02],[X,1.12,0],[x,1.12,0]]
    for(const f of [[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4]])poly(f.map(i=>p[i]),PAINT)
    shell(x,X,b,b+.045,-.002,z-.03,PAINT)
  }
  return m.done()
}
// 案内の板。size=全体の倍率（E12とE15は1.134倍。番号札と丸が正円になる向きと大きさを671・669番から解いた。L20）、marks=白い丸[x,上端からの距離,半径]、panel=中ほどの暗い面の左右の端、badge=番号札の地の色（tactile.js の palette と同じ緑と赤を、この材質の倍率で割った値）。字と絵は文字の担当が重ねる
const signSlab=({marks=[],panel,badge,foot=1,top=1.94,d=.0225,size=1})=>()=>{
  const {m,poly,shell,front}=tools();PAINT=SIGN
  shell(-.195,.195,0,top,-d,d,PAINT);if(foot)shell(-.235,.235,0,.004,-.235,.235,CONC)
  const back=(l,hex,h)=>poly(l.map(p=>[-p.x,p.y,-h]),hex)
  for(const put of [front,back]){
    for(const [x,y,r]of marks)put(circle(x,top-y,r,36),PAPER,d+.006)
    if(panel)put(rect(panel[0],panel[1],top-(panel[2]||1.2),top-.53),0x212630,d+.004)
    if(badge)put(roundRect(.022,top-.165,.27,.175,.085),badge,d+.006)
  }
  const g=m.done();return size===1?g:g.scale(size,size,size)
}
// 森の低い方向標。幅32cm、高さ1.54m、すその広がった台座（実写349・361・345から）。discs=白い丸[x,上端からの距離,半径]。裏は写っていないので無地。絵と字は文字の担当が重ねる
// both=両面。矢印はどちらから見ても同じ方角を指す（表から見て左）
const signPost=(discs,both)=>()=>{
  const {m,poly,shell,front}=tools(),top=1.54,d=.02,w=.16,b=.15,W=.175,D=.165,s=.00068,h=d+.006;PAINT=SIGN
  shell(-w,w,b-.01,top,-d,d,PAINT);shell(-W+.004,W-.004,0,.014,-D+.004,D-.004,0x15181d)
  const lo=[[-W,.012,D],[W,.012,D],[W,.012,-D],[-W,.012,-D]],up=[[-w,b,d+.004],[w,b,d+.004],[w,b,-d-.004],[-w,b,-d-.004]]
  for(let k=0;k<4;k++){const l=(k+1)%4;poly([lo[k],lo[l],up[l],up[k]],k%2?0x20252e:0x343a47)}
  poly(up,PAINT)
  // 右向きの矢印
  const at=(x,y)=>({x:x*s,y:top-.145-y*s})
  for(const q of [[[-117,15],[90,15],[90,-15],[-117,-15]],[[37,61],[118,-20],[118,20],[57,81]],[[57,-81],[118,-20],[118,20],[37,-61]]]){
    if(!both){front(q.map(p=>at(...p)),PAPER,h);continue}
    const l=q.map(([x,y])=>at(-x,y));front([...l].reverse(),PAPER,h);poly(l.map(p=>[p.x,p.y,-h]),PAPER)
  }
  for(const [x,y,r]of discs){front(circle(x,top-y,r,36),PAPER,h);if(both)poly(circle(x,top-y,r,36).map(p=>[-p.x,p.y,-h]),PAPER)}
  return m.done()
}
// 植え込みの中の箱。寸法は実写の角から。名札の字は文字の担当が重ねる
const GAP=0x34383c
// 吊り輪: 板を8つつないだ輪
const eye=(m,x,y,z)=>{const r=.026,t=.006;for(let i=0;i<10;i++){const a=i*Math.PI/5,b=a+Math.PI/5,P=(k,q,h)=>[x+Math.cos(k)*q,y+r+Math.sin(k)*q,z+h];
  m.poly([P(a,r,t),P(b,r,t),P(b,r-.011,t),P(a,r-.011,t)],STEEL);m.poly([P(a,r,-t),P(b,r,-t),P(b,r-.011,-t),P(a,r-.011,-t)].reverse(),STEEL);m.poly([P(a,r,-t),P(b,r,-t),P(b,r,t),P(a,r,t)],STEEL)}}
// 背の高い電力の盤。屋根は手前が高く、奥へ下がる。計器の窓は向かって右の側面
const tallBox=({w=.773,d=.351,body=1.25,base=.16,foot=.109,over=[.33,.3,.28],eyes=0,win=1,label=1,back=0})=>()=>{
  const {m,poly,shell,front,side}=tools(),h=w/2,p=base+foot,k=p+body-.1,top=p+body
  shell(-h-over[0],h+over[0],-.02,base,-d-over[2],over[1],CONC);shell(-h+.012,h-.012,base,p,-d+.012,-.012,0x8f9497);shell(-h,h,p,k,-d,0,PAINT)
  const e=.004,Q=[[-h-e,k,e],[h+e,k,e],[h+e,top,e],[-h-e,top,e],[-h-e,k,-d-e],[h+e,k,-d-e],[h+e,top-.05,-d-e],[-h-e,top-.05,-d-e]]
  for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>Q[i]),PAINT)
  front(rect(-h+.006,h-.006,k-.006,k-.001),GAP,.002);front(rect(-h+.004,-h+.008,p+.006,k-.004),GAP,.002);front(rect(h-.008,h-.004,p+.006,k-.004),GAP,.002);front(rect(-h+.006,h-.006,p+.002,p+.006),GAP,.002)
  if(label)front(rect(-.13,.08,k-.085,k-.035),PAPER,.004)
  if(label)front(circle(-.02,k-.125,.02,20),SEAM,.004);front(circle(-.02,k-.125,.016,20),0xe6e8ea,.007)
  const y=p+.53*(k-p);if(label)shell(-h+.045,-h+.066,y-.062,y+.062,0,.004,GAP);if(label)shell(-h+.049,-h+.062,y-.055,y+.055,.004,.018,STEEL)
  if(win)side(1,h,-d*.72,-d*.33,k-.215,k-.045,STEEL,.004);if(win)side(1,h,-d*.68,-d*.37,k-.2,k-.06,0x2b2f33,.007)
  // 裏の両開きの合わせ目と小さい取っ手（向かって左から約4分の1）
  if(back){shell(back-.002,back+.002,p+.006,k-.004,-d-.002,-d,GAP);shell(back-.03,back+.012,p+.255*(k-p),p+.255*(k-p)+.025,-d-.008,-d,GAP)}
  if(eyes)for(const x of [-h+.05,h-.05])eye(m,x,top-.05,-d+.03)
  return m.done()
}
// 腰までの電力の盤。薄い屋根が張り出し、T字の取っ手が向かって左
function smallBox(){
  const {m,shell,front}=tools(),h=.3825,d=.29,p=.15,k=.965,top=1
  shell(-h-.12,h+.05,-.02,.06,-d-.1,.1,CONC);shell(-h+.03,h-.03,.06,p,-d+.03,-.03,0x8f9497);shell(-h,h,p,k,-d,0,PAINT);shell(-h-.022,h+.022,k,top,-d-.022,.025,PAINT)
  for(const x of [-h+.008,h-.012])front(rect(x,x+.004,p+.006,k-.012),GAP,.002);for(const y of [p+.004,k-.014])front(rect(-h+.008,h-.008,y,y+.004),GAP,.002)
  front(rect(-.12,.1,k-.075,k-.03),PAPER,.004)
  const x=-h+.055,y=p+.4;shell(x-.013,x+.013,y-.075,y+.045,0,.012,STEEL);shell(x-.009,x+.009,y-.06,y+.03,.012,.03,SEAM);shell(x-.028,x+.028,y+.016,y+.034,.026,.04,STEEL)
  for(const q of [-h+.06,h-.06])eye(m,q,top-.004,-d/2)
  return m.done()
}
// 通信の盤。4面とも外へ出た扉の板で、両端の折り返しに細長い穴が縦に並ぶ。ふたは一回り小さい
const commBox=({w=.65,d=.51,body=1.115,base=.11,foot=.105,flat=0})=>()=>{
  const {m,poly,shell}=tools(),h=w/2,g=d/2,p=base+foot,top=p+body,cap=top-.065,t=.022,c=.034
  shell(-h-.13,h+.13,-.02,base,-d-.15,.17,CONC);shell(-h+c,h-c,base,p+.01,-d+c,-c,0x9da1a3);shell(-h+t,h-t,p,cap,-d+t,-t,flat?GAP:SEAM);shell(-h+t+.006,h-t-.006,cap,top,-d+t+.006,-t-.006,PAINT)
  // 面ごとの板。a=面の右向き、n=面の外向き
  for(const [A,N,l,o]of [[[1,0],[0,1],h,g],[[-1,0],[0,-1],h,g],[[0,-1],[1,0],g,h],[[0,1],[-1,0],g,h]]){
    const P=(u,y,q)=>[A[0]*u+N[0]*(o+q),y,A[1]*u+N[1]*(o+q)-g],e=l-.028,b=p-.012,y1=cap-.004
    const quad=(u0,u1,v0,v1,q,hex)=>poly([P(u0,v0,q),P(u1,v0,q),P(u1,v1,q),P(u0,v1,q)],hex)
    quad(-e,e,b,y1,0,PAINT)
    poly([P(e,b,0),P(e,b,-t),P(e,y1,-t),P(e,y1,0)],PAINT);poly([P(-e,b,-t),P(-e,b,0),P(-e,y1,0),P(-e,y1,-t)],PAINT);poly([P(-e,y1,0),P(e,y1,0),P(e,y1,-t),P(-e,y1,-t)],PAINT);poly([P(-e,b,-t),P(e,b,-t),P(e,b,0),P(-e,b,0)],PAINT)
    if(!flat)for(const s of [-1,1]){const u=s*(e-.018),n=Math.floor((y1-b-.16)/.072);for(let i=0;i<n;i++){const v=b+.08+i*.072;quad(u-.0035,u+.0035,v,v+.056,.004,GAP)}}
  }
  const F=(x0,x1,y0,y1,q,hex)=>poly(rect(x0,x1,y0,y1).map(v=>[v.x,v.y,q]),hex)
  if(flat){shell(-h+.17,-h+.195,p+.4,p+.62,0,.004,GAP);shell(-h+.13,-h+.195,p+.6,p+.622,.004,.02,GAP);shell(-h+.174,-h+.191,p+.42,p+.6,.004,.026,0x24272b);F(.03,.13,base+.05,base+.065,-c+.004,GAP)}
  else{F(-.0025,.0025,cap,top-.004,-t-.002,GAP);const x=h-t-.006+.004,z=-d*.35;poly([[x,cap+.02,z+.05],[x,cap+.02,z-.05],[x,top-.018,z-.05],[x,top-.018,z+.05]],PAPER)}
  return m.done()
}
// 両開きの広い盤（860番の並びの真ん中）
function twinBox(){
  const {m,poly,shell,front}=tools(),h=.78,d=.33,b=.1,p=.2,k=1.74,top=1.86
  shell(-h-.2,h+.2,-.02,b,-d-.2,.3,CONC);shell(-h+.012,h-.012,b,p,-d+.012,-.012,0x8f9497);shell(-h,h,p,k,-d,0,PAINT)
  const e=.004,Q=[[-h-e,k,e],[h+e,k,e],[h+e,top,e],[-h-e,top,e],[-h-e,k,-d-e],[h+e,k,-d-e],[h+e,top-.05,-d-e],[-h-e,top-.05,-d-e]]
  for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7],[4,5,1,0]])poly(f.map(i=>Q[i]),PAINT)
  const y0=p+.05,y1=k-.04,x1=h-.06
  for(const [a,c]of [[-x1,-.002],[.002,x1]]){front(rect(a-.004,c+.004,y0-.004,y1+.004),GAP,.002);front(rect(a,c,y0,y1),PAINT,.005)}
  for(const x of [-.055,.055]){shell(x-.013,x+.013,.98,1.14,.005,.01,GAP);shell(x-.009,x+.009,.99,1.13,.01,.026,STEEL)}
  front(rect(-.52,-.3,y1-.09,y1-.045),PAPER,.008);front(circle(-.41,y1-.13,.018,20),SEAM,.008);front(circle(-.41,y1-.13,.014,20),0xe6e8ea,.011)
  return m.done()
}
// 310番の無地の低い箱。向かって右の面の上に細い換気の溝
function blockBox(){
  const {m,shell,side}=tools(),h=.5285,d=.497,top=.79
  shell(-h,h,0,top-.012,-d,0,0x83868a);shell(-h-.004,h+.004,top-.012,top,-d-.004,.004,0x9b9d9f)
  for(let i=0;i<5;i++)side(1,h,-d*.86,-d*.14,top-.07-i*.028,top-.062-i*.028,SEAM,.004)
  return m.done()
}
// トイレ横の黒い丸柱。上に広いふた、片側に小さい箱。用途は写真で分からない。太さと高さは308・309番の角度から
function tapPost(){
  const {m,shell}=tools(),n=20,at=(r,i)=>[r*Math.cos(i*Math.PI*2/n),r*Math.sin(i*Math.PI*2/n)]
  const drum=(r,y0,y1,hex)=>{for(let i=0;i<n;i++){const [a,b]=at(r,i),[c,d]=at(r,i+1);m.poly([[a,y0,b],[a,y1,b],[c,y1,d],[c,y0,d]],hex)}
    m.poly(Array.from({length:n},(_,i)=>{const [a,b]=at(r,n-i);return[a,y1,b]}),hex)}
  drum(.071,-.02,.79,0x26282b);drum(.095,.785,.865,0x26282b);drum(.09,.865,.875,0x34373a)
  shell(-.035,.1,.56,.785,.05,.13,0x26282b);shell(-.031,.096,.566,.779,.13,.134,0x303336)
  return m.done()
}
// 同じ仲間で、コンクリートの四角い台に立つ高い方（292番）。上の3割に黒い覆い、壁と反対の側に錠と取っ手の付いた箱
function tapPostTall(){
  const {m,shell,front}=tools(),n=24,b=.1,at=(r,i)=>[r*Math.cos(i*Math.PI*2/n),r*Math.sin(i*Math.PI*2/n)]
  const ring=(r,y0,q,y1)=>{for(let i=0;i<n;i++){const [a,c]=at(r,i),[d,e]=at(r,i+1),[f,g]=at(q,i),[h,k]=at(q,i+1);m.poly([[a,y0,c],[f,y1,g],[h,y1,k],[d,y0,e]],0x26282b)}}
  shell(-.3,.3,-.02,b,-.3,.3,CONC)
  ring(.076,b,.076,b+.66);ring(.076,b+.66,.083,b+.662);ring(.083,b+.662,.083,b+.99);ring(.083,b+.99,.096,b+.992);ring(.096,b+.992,.096,b+1.085);ring(.096,b+1.085,.088,b+1.103)
  m.poly(Array.from({length:n},(_,i)=>{const [x,z]=at(.088,n-i);return[x,b+1.103,z]}),0x34373a)
  shell(-.055,.055,b+.67,b+.955,.06,.142,0x26282b);shell(-.049,.049,b+.676,b+.949,.142,.146,0x303336)
  front(rect(-.03,.03,b+.885,b+.9),STEEL,.15);front(circle(0,b+.745,.013,14),STEEL,.15)
  return m.done()
}
// 149番の濃い灰色の両開き
function darkBox(){
  const {m,shell,front,side}=tools(),h=.585,d=.4,p=.312,k=1.44,top=1.548,C=0x4a5156
  shell(-h-.02,h+.02,-.01,.02,-d-.02,.02,CONC);shell(-h+.02,h-.02,.02,p,-d+.02,-.02,C);shell(-h,h,p,k,-d,-.012,0x33383c);shell(-h+.005,h-.005,k,top,-d+.005,-.004,C)
  for(const s of [-1,1]){const a=s<0?-h+.012:.006,e=s<0?-.006:h-.012;shell(a,e,p+.014,k-.01,-.012,0,C);for(const x of [a+.055,e-.055])front(rect(x-.003,x+.003,p+.02,k-.016),0x33383c,.004)}
  front(rect(-.002,.002,.03,p-.004).map(q=>q),0x33383c,-.014);front(rect(-.0025,.0025,k+.004,top-.006),0x33383c,.002);shell(-.03,-.014,.86,.98,0,.014,DARK)
  for(const s of [-1,1])for(let i=0;i<7;i++)side(s,h,-.09,-.06,p+.1+i*.15,p+.17+i*.15,DARK,.004)
  return m.done()
}
// 植え込みの低い黒い箱2台。1台は正面の左に小さい扉の箱が付く
const vaultBox=door=>()=>{
  const {m,shell,front,side}=tools(),h=.65,d=.54,top=.8
  shell(-h,h,-.02,top-.03,-d,0,DARK);shell(-h-.006,h+.006,top-.03,top,-d-.006,.006,0x2f3338)
  const knob=(x,y,z)=>{front(circle(x,y,.026,20),STEEL,z);front(circle(x,y,.018,20),0xe6e8ea,z+.003)}
  if(door){shell(-h+.02,-h+.27,.16,.74,0,.06,DARK);front(rect(-h+.03,-h+.26,.17,.73),0x2f3338,.063);knob(-h+.13,.44,.066);for(const y of [.24,.66])shell(-h+.27,-h+.285,y-.03,y+.03,0,.05,STEEL)}
  else{knob(.05,.5,.003);front(rect(0,.1,.4,.412),STEEL,.003)}
  side(1,h,-.13,-.08,.36,.41,STEEL,.004)
  return m.done()
}
// 白い案内塔と会場地図の板。寸法は同じ型の測量値（inochi-furniture.js）。面の地図と字は文字の担当。横の面のミャクミャクは付けない（公式資料と照合していない）
const whiteTower=({w,d,top,ledge,info})=>()=>{
  const {m,poly,shell}=tools(),h=w/2,z0=-d,INK=0x21212a,V=0xf0f0ee
  shell(-h+.047,h-.047,-.02,ledge,z0+.0385,-.0385,0x2c2f37);shell(-h-.002,h+.002,ledge,ledge+.018,z0-.002,.002,INK);shell(-h-.005,h+.005,top-.022,top,z0-.005,.005,0x1d1e22)
  for(let k=0;k<4;k++){
    const c=[1,0,-1,0][k],s=[0,1,0,-1][k],l=(k%2?d:w)/2-.016,o=(k%2?w:d)/2
    // k=0 正面、1 向かって右の面、2 裏、3 左の面。u はその面を見たときの右
    const put=(pts,hex,q)=>poly(pts.map(([u,y])=>[u*c+(o+q)*s,y,(o+q)*c-u*s-d/2]),hex)
    // 縁と白い面は重ねずに同じ面で継ぐ。白を黒の2.5mm手前に置くと、約35m離れた所で黒が透けて見えた
    const L=(k%2?d:w)/2,a=ledge+.018,b=ledge+.028,e=top-.028,f=top-.022
    put([[-l,b],[l,b],[l,e],[-l,e]],V,0)
    for(const [u,v,y1,y2]of [[-L,L,a,b],[-L,L,e,f],[-L,-l,b,e],[l,L,b,e]])put([[u,y1],[v,y1],[v,y2],[u,y2]],INK,0)
    if(info&&k%2){
      const y0=top-.336,arc=(r,q=40)=>Array.from({length:q},(_,i)=>[r*Math.cos(i*2*Math.PI/q),y0+r*Math.sin(i*2*Math.PI/q)])
      const A=arc(.2),B=arc(.18);for(let i=0;i<40;i++){const j=(i+1)%40;put([A[i],A[j],B[j],B[i]],INK,.005)} // 輪だけを置く。白い円を2.5mm手前に重ねると、離れた所で黒い筋が透けて見えた
      put(arc(.026).map(([u,y])=>[u,y+.098]),INK,.01)
      for(const [a,b,y1,y2]of [[-.021,.021,-.1,.045],[-.05,-.021,.02,.045],[-.055,.055,-.12,-.095]])put([[a,y0+y1],[b,y0+y1],[b,y0+y2],[a,y0+y2]],INK,.01)
    }
  }
  return m.done()
}
// 低い板の案内。白い板を、床の平らな金属の板が支える。黒い帯の字は文字の担当
const reserveStand=()=>{
  const {m,shell,front}=tools();shell(-.215,.215,0,.045,-.245,.2,0xe2e4e4);shell(-.213,.213,.045,1.256,-.04,0,0xf0f0ee)
  front(rect(-.145,.146,.906,.986),0x1a1c20,.005);return m.done()
}
const noticeStand=()=>{
  const {m,shell,front}=tools();shell(-.165,.165,0,.07,-.055,-.005,0x8b9093);shell(-.17,.17,.07,1.37,-.06,-.03,STEEL);shell(-.17,-.152,.07,1.37,-.03,0,STEEL);shell(.152,.17,.07,1.37,-.03,0,STEEL);shell(-.152,.152,.07,.085,-.03,0,STEEL);shell(-.152,.152,1.352,1.37,-.03,0,STEEL)
  front(rect(-.152,.152,.085,1.352),0xf0f0ee,-.0005);front(rect(-.152,.152,.876,.882),0xb4b8ba,.002);return m.done()
}
// 銀色の低い箱。上のふたは四方へ少し出て、正面に丸い錠、右の側面に板が上下2枚ずつ重なる
const steelBox=tape=>()=>{
  const {m,shell,front,side}=tools(),w=.247,d=1,k=.735,C=STEEL,Y=0xefa92f
  shell(-w+.008,w-.008,-.02,.075,-d+.01,-.012,0x858b8e);shell(-w,w,.075,k,-d,0,C);shell(-w-.007,w+.007,k,.779,-d-.007,.007,0xa6acaf)
  front(rect(-w+.004,w-.004,.0725,.0775),SEAM,.001)
  front(circle(-w+.075,.43,.017,14),0xc9cdcf,.012);shell(-w+.063,-w+.087,.418,.442,0,.011,0xb4b9bb)
  for(const s of [-1,1]){for(const z of [-.5,-.965])for(const y of [.1,.42])side(s,w,z,z+.44,y,y+.29,0xa3a9ac,.004)
    for(const z of [-.51,-.055])side(s,w,z-.004,z,.085,k-.006,SEAM,.006)
    for(const z of [-.12,-.42,-.6,-.9])for(const y of [.14,.66])side(s,w,z-.007,z+.007,y-.007,y+.007,0xc9cdcf,.007)}
  for(const [x,z] of [[-.12,-.24],[.12,-.24],[-.12,-.76],[.12,-.76]])shell(x-.011,x+.011,.779,.787,z-.011,z+.011,0xc3c8ca)
  if(tape){front(rect(-w-.002,w-.052,k-.022,.777),Y,.0095);front(rect(-w,-w+.043,.08,k-.02),Y,.003);side(-1,w,-.03,0,.08,k,Y,.003)}
  return m.done()
}
// 黒い薄い案内の柱。床に白い四角い板。青い札と縦書きの字は文字の担当が重ねる
const messePost=()=>{const {m,shell}=tools();shell(-.225,.225,-.02,.012,-.27,.2,PAPER);shell(-.18,.18,.012,1.954,-.07,0,0x282b30);shell(-.1805,.1805,1.95,1.957,-.0705,.0005,0x3a3e44);return m.done()}
// 低い灰色の箱。コンクリートの台、薄いふた、正面いっぱいの扉と縦の取っ手
// 画面の絵と、下の線画と字は、写真では読めないので付けない（未確認）
const screen=()=>{
  const {m,poly,shell,front,side}=tools(),w=.365,d=.22,INK=0x1b1d21
  shell(-w,w,-.02,.805,-d,0,PAPER);shell(-w,w,.805,2.135,-d,-.075,PAPER);shell(-w,w,.805,2.135,-.075,0,INK)
  front(rect(-.338,.338,.831,2.105),GLASS)
  side(-1,w,-d+.004,-.15,1.26,1.53,SEAM)
  for(const x of [-.222,.222])for(const [a,b]of [[.292,.735],[.884,2.028]])poly([[x+.088,a,-d-.002],[x-.088,a,-d-.002],[x-.088,b,-d-.002],[x+.088,b,-d-.002]],0x9da3a8)
  return m.done()
}
// 白い水の機械。正面=窓、右=紺の面（白い細枠と換気の板2枚、波の線）、裏と左=白から水色のぼかし。617・618番から。色は協会の実写1種類だけが根拠
const waterCase=()=>{
  const {m,poly,shell,front,side}=tools(),w=.433,d=.7,H=1.57,NAVY=0x26345f,WHITE_=0xe9eaee,EDGE=0xc9ced8
  shell(-w+.02,w-.02,-.02,.05,-d+.02,-.02,0x2b2f38);shell(-w,w,.05,H,-d,0,WHITE_)
  const mix=(a,b,t)=>[16,8,0].reduce((v,k)=>v|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0)
  // 裏と左の面の下半分のぼかし
  for(let i=0;i<12;i++){const y=.05+i*.045,c=mix(0x4d9fc4,WHITE_,(i+.5)/12);poly([[w,y,-d-.002],[-w,y,-d-.002],[-w,y+.045,-d-.002],[w,y+.045,-d-.002]],c);side(-1,w,-d,0,y,y+.045,c)}
  // 正面: 裾の水色の丘、窓、右の小さな扉口
  {const N=16;for(let i=0;i<N;i++){const f=u=>.27+.11*Math.cos(u*3.1+.5),a=-w+2*w*i/N,b=-w+2*w*(i+1)/N;poly([[a,.05,.002],[b,.05,.002],[b,f(b),.002],[a,f(a),.002]],0xbfd6e4)}}
  front(rect(-w+.17,-w+.5,.7,1.29),0x8f8d92);front(rect(-w+.25,-w+.485,.72,1.27),0x4b454c,.004);front(rect(-w+.25,-w+.485,1.18,1.2),0x8f8d92,.006)
  for(const y of [1.0,.85])front(rect(-w+.56,-w+.62,y,y+.09),0x3d3a42)
  // 右の紺の面
  side(1,w,-d,0,.05,H,NAVY)
  const line=(z0,z1,y0,y1,c=EDGE,h=.004)=>side(1,w,z0,z1,y0,y1,c,h),a=-d+.05,b=-.03
  line(a,b,.08,.087);line(a,b,1.303,1.31);line(a,a+.007,.08,1.31);line(b-.007,b,.08,1.31)
  for(const y of [.174,1.096]){line(-.49,-.235,y,y+.127,0xd8d2c6);for(let k=1;k<6;k++)line(-.48,-.245,y+k*.0212-.002,y+k*.0212+.002,0xa9a49b,.006)}
  for(let k=0;k<6;k++)for(let i=0;i<14;i++){const f=u=>.44+k*.03+.05*Math.sin(u*Math.PI)*(1-k*.05),u=i/14,v=(i+1)/14,Z=q=>a+.007+(b-a-.014)*q,x=w+.004;poly([[x,f(u)-.0015,Z(u)],[x,f(u)+.0015,Z(u)],[x,f(v)+.0015,Z(v)],[x,f(v)-.0015,Z(v)]],0x7f8cae)}
  shell(-w-.003,w+.003,H-.012,H,-d-.003,.003,0x3a4260);return m.done()
}
const kerbBox=()=>{
  const {m,shell,front}=tools(),w=.22,d=.175,p=.084,k=.585
  shell(-.36,.37,-.02,p,-.29,.12,CONC);shell(-w,w,p,k,-d,0,PAINT);shell(-w-.008,w+.008,k,.602,-d-.008,.01,0xb9bdbf)
  front(rect(-w+.02,-w+.024,p+.075,k-.03),GAP,.002);front(rect(w-.024,w-.02,p+.075,k-.03),GAP,.002);front(rect(-w+.02,w-.02,p+.071,p+.075),GAP,.002);front(rect(-w+.02,w-.02,k-.034,k-.03),GAP,.002)
  shell(w-.075,w-.055,p+.21,p+.33,0,.006,GAP);return m.done()
}
// 縦置きの大きな画面。映る絵は時間で変わる広告なので、消えた画面の地だけ
const bigScreen=()=>{
  const {m,shell,front,side}=tools(),w=.84,d=.32;shell(-w,w,-.02,.06,-d+.02,-.02,0x17181b);shell(-w,w,.06,2.22,-d,0,0x1b1c20)
  front(rect(-w+.03,w-.03,1.07,2.17),0x0c0d10,.002);front(rect(-w+.045,w-.045,1.085,2.155),0x3a3f46,.004)
  for(const s of [-1,1])side(s,w,-d+.02,-d+.024,.08,2.2,0x0c0d10);return m.done()
}
// 緑の案内柱。上の帯と字は文字の担当。下の小さい画面は消えた地だけ
const greenPost=()=>{
  const {m,shell,front}=tools(),w=.305,d=.16,G=0x2d4a45;shell(-w,w,-.02,1.85,-d,0,G)
  front(rect(-w+.09,w-.1,.25,.85),0x15191a,.003);front(rect(-w+.12,w-.13,.29,.81),0x4a5150,.005);return m.done()
}
// 白い枠の横長の画面。下のロゴと字は文字の担当。映る絵は時間で変わるので、消えた画面の地だけ
const wideScreen=()=>{
  const {m,shell,front}=tools(),w=1.51,d=.6;shell(-w+.04,w-.04,-.02,.03,-d+.04,-.04,0x3a3c40);shell(-w,w,.03,2.41,-d,0,PAINT)
  front(rect(-1.21,1.21,1.01,2.07),0x0c0d10,.002);front(rect(-1.185,1.185,1.035,2.045),0x24272c,.004);return m.done()
}
// 細い白い箱。上の扉に赤い札と暗い窓、左に取っ手。札の字は読めないので地だけ
const boxes={wideScreen,bigScreen,greenPost,waterCase,tapPost,tapPostTall,screen,messePost,kerbBox,ringBoard:whiteTower({w:1.762,d:.918,top:2.374,ledge:.306}),squareBoard:whiteTower({w:.92,d:.92,top:2.374,ledge:.306}),steel:steelBox(0),steelTape:steelBox(1),reserveStand,noticeStand,mapBoard:whiteTower({w:1.762,d:.918,top:2.374,ledge:.306,info:1}),zoneTower:whiteTower({w:.912,d:.418,top:3.254,ledge:.278}),tallEye:tallBox({eyes:1}),tall:tallBox({}),tallPlain:tallBox({win:0}),tallBack:tallBox({w:1.12,d:.345,body:1.32,over:[.24,.3,.3],win:0,label:0,back:.27}),tallWide:tallBox({w:.83,d:.4,body:1.472,base:.117,foot:.119,over:[.19,.15,.15]}),small:smallBox,twin:twinBox,block:blockBox,dark:darkBox,vault:vaultBox(1),vaultPlain:vaultBox(0),
  comm:commBox({}),commLow:commBox({w:.62,d:.6,body:.67,base:.13,foot:.1}),commDeep:commBox({w:.617,d:.783,body:1.2,base:.15,foot:.12}),commFlat:commBox({w:.688,d:.656,body:.88,base:.101,foot:.2,flat:1})}
const boxSize={wideScreen:[3.02,.6],bigScreen:[1.68,.32],greenPost:[.61,.16],waterCase:[.866,.7],screen:[.73,.22],messePost:[.36,.07],kerbBox:[.44,.175],ringBoard:[1.762,.918],squareBoard:[.92,.92],steel:[.51,1.01],steelTape:[.51,1.01],reserveStand:[.43,.04],noticeStand:[.34,.06],mapBoard:[1.762,.918],zoneTower:[.912,.418],tallEye:[.773,.351],tall:[.773,.351],tallPlain:[.773,.351],tallBack:[1.12,.345],tallWide:[.83,.4],small:[.765,.29],twin:[1.56,.33],block:[1.057,.497],dark:[1.17,.4],vault:[1.3,.54],vaultPlain:[1.3,.54],comm:[.65,.51],commLow:[.62,.6],commDeep:[.617,.783],commFlat:[.688,.656]}
const pair=[[-.113,.13,.066],[.063,.13,.066]],one=[[0,.153,.098]],five=[[-.085,.106,.046],[.02,.106,.046],[.125,.106,.046],[-.035,.2,.046],[.07,.2,.046]],nine=[0,1,2].flatMap(j=>[-1,0,1].map(i=>[i*.107,.068+j*.11,.049]))
const signs={slabC:signSlab({marks:pair,panel:[-.165,.12]}),slabA:signSlab({marks:pair,panel:[-.13,.19]}),slabB:signSlab({marks:one,panel:[-.135,.175]}),
  slabE:signSlab({marks:one,panel:[-.165,.175]}),slabF:signSlab({foot:0,marks:five,panel:[-.135,.145]}),slabL06:signSlab({badge:0x275c14}),slabL01:signSlab({foot:0,badge:0x275c14}),slabJ:signSlab({marks:one,panel:[-.165,.17]}),slabE11:signSlab({badge:0x8e0d16}),slabE12:signSlab({badge:0x8e0d16,marks:[[-.01,1.681,.128]],d:.04,size:1.134}),slabG:signSlab({marks:nine,panel:[-.16,.17,1.655]})}
const posts={postRest:signPost([[0,.345,.086],[-.05,.52,.045],[.05,.52,.045],[-.05,.62,.045]]),postToilet:signPost([[0,.345,.086]]),postRest2:signPost([[0,.345,.085],[-.047,.503,.041],[.044,.503,.041],[-.047,.60,.041],[.044,.60,.041]],1)}
const make={...signs,...posts,...boxes,power,panel,board,meter,slab,locker:locker(.735,.57,1.46,0x9b9891,0x55565c),locker2:locker(.615,.47,1.3,0xa9aaa8,0x9c5349)},shade={...Object.fromEntries(Object.keys(signs).map(k=>[k,[0,0,.41,.07]])),...Object.fromEntries(Object.entries(boxSize).map(([k,[w,d]])=>[k,[0,-d/2,w+.1,d+.1]])),tapPost:[0,0,.3,.3],tapPostTall:[0,0,.72,.72],postRest:[0,0,.35,.33],postRest2:[0,0,.35,.33],postToilet:[0,0,.35,.33],power:[0,-.9,2.1,1.79],panel:[0,-.28,1.3,.6],board:[0,.02,.78,.78],meter:[0,-.165,1.03,.74],slab:[0,0,.42,.06],locker:[0,-.285,1.47,.57],locker2:[0,-.235,1.23,.47]}
export function shoreCabinet(scene,light,ground){
  const paint=light.material(10,null,[1.22,1.177,1.143],true);paint.vertexColors=true
  const items=shoreCabinets.map(([x,z,t,k])=>({x,z,t,k,g:null}))
  return p=>{for(const e of items){
    const on=(p.x-e.x)**2+(p.z-e.z)**2+p.y**2<200**2
    if(on&&!e.g){e.g=new T.Group();e.g.name='海沿いの設備 '+e.k;e.g.position.set(e.x,ground(e.x,e.z)||0,e.z);e.g.rotation.y=-(e.t+Math.PI);e.g.add(new T.Mesh((PAINT=e.k==="board"?WHITE:GREY,make[e.k]()),paint));const ao=contacts(e.g);if(ao){ao(...shade[e.k],.5,0,.004,.12);ao.add()}scene.add(e.g);slabWords(e.g,e.k,light)}
    if(e.g)e.g.visible=on
  }}
}
