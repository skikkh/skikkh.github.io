// 両替機1台、休憩所3の黒い丸柱1本、拡声器の付いた黒い柱1本（共通部品Q、Q52）。
// 両替機: 協会の実写411番の1地点。前面の下の角2つと奥の角を床の位置で読んだ。大きさは幅.515×奥行.40×高さ1.54m（誤差は約3cm）。
//   側面のミャクミャクと青い札の絵、字は照合できていないので付けない（地だけ）。
// 丸柱: 365番と366番の方位の交点。高さ14.8mは前からある形の値。帯、つば、箱、足場の釘の高さは365番と366番の仰角から。
// 拡声器の柱: 173番と175番の方位の交点。床の位置も一致。高さは2地点で3.67mと3.76m。
// Q53: 円い広場の投光器3つの柱（337〜340番の4方向）、アイルランド館の前庭の低い灯り4台（1、2台目は189・190・193番の交点。3、4台目は190番の方位と、同じ高さ.83mから。誤差は約0.7m）。
// Q56: パソナ館の隣の赤い丸屋根を囲む投光器の柱7本（558〜561・714〜717・938番の方位の交点。ずれ0.2度以内）。根元の深緑の箱（560・938番）。
//   西ゲートの柱に寄せた黒い動かせる案内板4枚（965・966・969番。字は写真で読めないので地だけ）。土の館の前の低い柱2本（709・538番。夜に光るかは未確認）。
// Q57: リング南東の灰色の点字の線（671番。669番の側はH09にある）。0.3m幅に山4本。色は資料が1種類なので、まわりの床（H03・H09）と同じ値。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
const POLE=0x30333d,CASE=0x343640,LIP=0x272a33,STEEL=0xaaaeb0,SEAM=0x5e6264,INK=0x1d1f22,WHITE=0xe5e6e5
const money=[91.111,-106.221,3.034],mast=[75.78,-65],voice=[229.56,-56.65]
const flood=[-694.03,-377.05,1.71],lows=[[253.72,-108.48],[249.92,-109.48],[258.44,-110.2],[261.86,-113.73]]
// [X, Z, 灯の向く方位(度)]
const masts=[[-316.32,-129.54,285],[-320.69,-118.27,288],[-324.44,-107.91,290],[-329.14,-137.74,188],[-342.39,-141.6,155],[-360.32,-129.57,110],[-357.03,-140.93,122]]
// [X, Z, 面の方位(度), 貼り紙の中心の高さ(その方位の面だけ。0=無し)]。柱の芯から柱列と直角に.6m
const boards=[[-656.37,-313.68,303.7,0],[-655.71,-314.68,303.7,0],[-645.85,-308.12,303.7,1.41],[-636.66,-300.56,303.7,.445],
  // Q58: 西の広場の街灯の脇の2枚（924・925・918番と、926・930・964番）、西ゲートの屋根の角の3枚（918番）。4番目が並びなら [中心の高さ, 高さ, 幅, 黒い枠]
  [-524.2,-204.38,123.6,[[1.72,.27,.31,1],[1.32,.42,.24,1]]],[-453.92,-200.13,220,[[1.55,.24,.31,1],[.68,.5,.26,1]]],
  [-538.83,-233.37,123.7,[[.79,.37,.4,0]]],[-538.42,-234.18,123.7,0],[-537.6,-234.8,213.7,[[1.53,.4,.53,0],[.95,.37,.42,0]]]]
// Q59: インド館とインドネシア館の前の砂利に置かれた銀色の丸い投光器 [X, Z, 光の向く方位(度), 上向き(度), 直径, 長さ]。位置は493・494番（各1地点、誤差約0.3m）。夜の光り方は資料が無いので光らせない
const cans=[[-166.59,-251.76,130,45,.09,.2],[-165.9,-251,215,25,.09,.2],[-167.66,-251.14,130,40,.09,.2],[-166.55,-248.8,110,55,.09,.2],[-168.1,-241.95,190,75,.2,.21],[-168.42,-241.9,190,75,.2,.21],
  [-173.1,-247.4,160,20,.09,.2],[-171.4,-247.6,100,60,.09,.2],[-164.3,-244,170,40,.2,.21],[-167.8,-244.9,10,5,.2,.21],[-167.62,-244.72,10,5,.2,.21]]
const stubs=[[-232.63,-252.6],[-234.27,-254.68],[-228.71,-259.85]],greenBox=[-316.7,-128.67,150]
// 線の折れ点[X,Z]と、横向きの山が並ぶ短い帯の両端
const guide=[[253.02,228.2],[257.08,231.98],[267.8,235.95]],ribs=[[256.02,225.52],[257.12,226.66]]
// ウーマンズ パビリオンの前の、円筒と輪の付いた柱と三角の腰掛け形の台: 中心X,Z。台の三角は測量点群の跡、高さと太さは680番の1地点から（誤差約5cm）
const smart=[344.4,7.1]
// 街灯に付いた機器。X, Z, 出ている向き(rad、東から南へ)
const domes=[[-655.43,-586.6,2.0],[-592.42,-684.31,-.47]]
export function plazaOdds(scene,light,ground){
  const group=new T.Group();group.name='両替機と黒い柱';scene.add(group)
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group)
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
  // u=正面の向き、w=正面に向かって左が正
  const frame=(x,z,t)=>{const m=new T.Matrix4().makeTranslation(x,ground(x,z)||0,z).multiply(new T.Matrix4().makeRotationY(-t));return (u,v,w,tip=0)=>m.clone().multiply(new T.Matrix4().makeTranslation(u,v,w)).multiply(new T.Matrix4().makeRotationZ(tip))}
  const box=(f,hex,u,v,w,a,b,c,tip)=>add(new T.BoxGeometry(a,b,c),hex,f(u,v,w,tip))
  const rod=(f,hex,u,v,w,r,l,axis,s=12)=>{const g=new T.CylinderGeometry(r,r,l,s);if(axis==='u')g.rotateZ(Math.PI/2);if(axis==='w')g.rotateX(Math.PI/2);add(g,hex,f(u,v,w))}
  {
    const [x,z,t]=money,f=frame(x,z,t),D=.2,l=-.137,r=.12,b=.528,h=1.322
    for(const u of[-.15,.15])for(const w of[-.21,.21])rod(f,INK,u,.014,w,.022,.03,'v')
    // 胴。前面は窓を開けた4枚の枠、奥に暗い内側
    box(f,WHITE,-.02,.785,.2505,.36,1.51,.014);box(f,WHITE,-.02,.785,-.2505,.36,1.51,.014);box(f,WHITE,-.193,.785,0,.014,1.51,.487);box(f,WHITE,-.02,1.533,0,.36,.014,.487);box(f,WHITE,-.02,.037,0,.36,.014,.487)
    box(f,WHITE,D-.02,.785,.198+.0,.04,1.51,.119);box(f,WHITE,D-.02,.785,-.189,.04,1.51,.137)
    box(f,WHITE,D-.02,(h+1.54)/2,0.0085,.04,1.54-h,.26);box(f,WHITE,D-.02,(b+.03)/2,.0085,.04,b-.03,.26)
    for(const w of[.1,-.075])box(f,0x2c2f33,0,.925,w>0?.143:-.125,.33,.8,.004)
    box(f,0x2c2f33,-.17,.925,.0085,.004,.8,.27);box(f,0x2c2f33,0,h+.004,.0085,.33,.004,.27);box(f,0x3a3d41,0,b-.002,.0085,.33,.004,.27)
    // 窓の枠、蝶番、取っ手
    for(const [v,w,c,q]of[[h,.0085,.014,.271],[b,.0085,.014,.271],[(b+h)/2,.137,h-b+.014,.014],[(b+h)/2,-.12,h-b+.014,.014]])box(f,STEEL,D+.004,v,w,.012,c,q)
    for(const v of[1.227,.93,.613]){box(f,STEEL,D+.007,v,.158,.012,.05,.032);rod(f,SEAM,D+.015,v,.147,.006,.05,'v')}
    rod(f,STEEL,D+.032,.95,-.137,.006,.254,'v');for(const v of[.83,1.07])rod(f,STEEL,D+.018,v,-.137,.005,.03,'u')
    // 中の機械。箱と、上から垂れる白い筋、黄色い札の地
    box(f,0x4a4e54,-.03,.72,.01,.2,.38,.2);box(f,0x5e636a,.072,.83,.02,.006,.12,.12);box(f,0x202226,.076,.64,.02,.006,.05,.13);box(f,0x4a4e54,-.03,1.02,.02,.16,.14,.17);box(f,0xd0a53a,.055,1.0,-.03,.006,.045,.035);box(f,0xc9cbcb,.09,1.15,-.055,.006,.3,.02)
    // 下の青い札の地
    box(f,0x1f5f9f,D+.0015,.327,.0165,.003,.325,.332)
    shade(x,z,.44,.56,.45,-t,(ground(x,z)||0)+.004,.1)
  }
  {
    const [x,z]=smart,f=frame(x,z,0),lathe=(q,hex,s=40)=>add(new T.LatheGeometry(q.map(v=>new T.Vector2(...v)),s),hex,f(0,0,0)),R=.63,PIPE=0x8f9396,DARK=0x2e2826
    lathe([[.097,-.02],[.097,3.9]],PIPE,24);lathe([[.0971,3.86],[.14,3.89]],PIPE,24)
    // 円筒: 下の皿、黒い帯、中の板（北側の約70度だけ銀、残りは濃い茶。南と東の裏側は写真が無い）
    lathe([[.09,3.888],[.6,3.888],[R,3.9],[R,3.93]],0x9fa3a6);lathe([[R,3.93],[R,4.03]],0x1c1d1f)
    for(const [s,l,hex]of[[-222,71,0xaeb2b6],[-151,289,DARK]])add(new T.CylinderGeometry(R,R,.77,Math.round(l/7),1,true,s*Math.PI/180,l*Math.PI/180),hex,f(0,4.415,0))
    lathe([[R,4.8],[R-.012,4.812],[.1,4.812]],0x9fa3a6);for(let k=0;k<12;k++){const a=k*Math.PI/6;rod(f,SEAM,.56*Math.cos(a),3.884,.56*Math.sin(a),.012,.012,'v',8)}
    lathe([[.108,4.81],[.108,5.62]],DARK,24);lathe([[.118,5.62],[.118,5.86],[.0001,5.87]],INK,24)
    // 上の輪: 外径1.19m、内径.75m。下の縁に小さい粒の列、中に4本の腕
    lathe([[.375,5.93],[.4,5.905],[.57,5.905],[.595,5.93],[.575,6.09],[.54,6.115],[.4,6.115],[.375,6.09],[.375,5.93]],0xc3c6c9,56);lathe([[.0001,5.86],[.05,5.86],[.05,6.0],[.0001,6.0]],0xc3c6c9,20)
    for(let k=0;k<64;k++){const a=k*Math.PI/32;rod(f,WHITE,.577*Math.cos(a),5.905,.577*Math.sin(a),.007,.008,'v',6)}
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.5;add(new T.BoxGeometry(.36,.025,.03),0xa4a8ab,f(0,0,0).multiply(new T.Matrix4().makeRotationY(-a)).multiply(new T.Matrix4().makeTranslation(.21,5.97,0)))}
    // 三角に並ぶ3つの台。両端が丸く、横は枠付きの板、上は薄いふたと丸い印
    const s=2.43,r=.19,L=(s-.82)/2,cap=(q,v)=>{const g=new T.Shape();g.absarc(L,0,q,-Math.PI/2,Math.PI/2,false);g.absarc(-L,0,q,Math.PI/2,Math.PI*1.5,false);return new T.ExtrudeGeometry(g,{depth:v,bevelEnabled:false,curveSegments:14}).rotateX(-Math.PI/2)}
    for(const [t,d]of[[Math.PI/2,Math.PI],[-Math.PI/6,-Math.PI/3],[Math.PI/6+Math.PI,Math.PI/3]]){
      const cx=x+Math.cos(d)*s*.28868,cz=z+Math.sin(d)*s*.28868,h=frame(cx,cz,t)
      add(cap(r-.02,.03),INK,h(0,0,0));add(cap(r,.35),0x85898c,h(0,.02,0));add(cap(r+.006,.035),0xb4b7ba,h(0,.375,0))
      for(const e of[-1,1]){box(h,SEAM,0,.205,(r+.001)*e,2*L-.06,.29,.004);box(h,0x85898c,0,.205,(r+.003)*e,2*L-.09,.265,.004);rod(h,WHITE,L*e,.412,0,.045,.005,'v',20)}
      shade(cx,cz,2*L+2*r,2*r,.5,-t,(ground(cx,cz)||0)+.004,.1)
    }
    shade(x,z,.3,.3,.4,0,(ground(x,z)||0)+.004,.08)
  }
  {
    const [x,z]=mast,f=frame(x,z,0),lathe=(q,hex,s=36)=>add(new T.LatheGeometry(q.map(v=>new T.Vector2(...v)),s),hex,f(0,0,0))
    lathe([[.2,-.02],[.198,1],[.185,6.22]],INK);lathe([[.205,-.02],[.205,.03],[.198,.034]],LIP)
    // つばの継ぎ目とボルト
    lathe([[.186,6.2],[.225,6.21],[.225,6.25],[.227,6.25],[.227,6.29],[.13,6.3]],LIP);for(let k=0;k<16;k++){const a=k*Math.PI/8;rod(f,SEAM,.208*Math.cos(a),6.25,.208*Math.sin(a),.009,.12,'v',8)}
    lathe([[.135,6.29],[.13,14.78],[.0001,14.8]],INK)
    // ステンレスの帯
    for(const [v,q]of[[4.86,.1895],[5.0,.189],[5.3,.1885],[5.38,.1882],[5.95,.1868],[6.72,.1345],[7.72,.134],[8.6,.1338]])lathe([[q,v-.009],[q+.002,v-.009],[q+.002,v+.009],[q,v+.009]],STEEL)
    // 足場の釘。西と東に交互
    for(let k=0;k<13;k++){const v=3.19+k*.455,s=k%2?1:-1,q=v<6.2?.187:.133;rod(f,SEAM,s*(q+.055),v,0,.009,.13,'u',8);rod(f,SEAM,s*(q+.12),v+.004,0,.013,.008,'u',10)}
    // 南東へ出る2段の細い腕（365番から左へ見える）
    const g0=frame(x,z,.87),g=(u,v,w)=>g0(u,v-(u-.18)*.42,w,-.4);for(const v of[4.93,5.22]){for(const w of[-.03,.03])box(g,SEAM,.48,v,w,.66,.03,.006);for(let k=0;k<7;k++)box(g,SEAM,.24+k*.07,v,0,.012,.028,.054)}
    // 上の黒い箱（365番の側の左）と、右の小さな筒
    const c=frame(x,z,-.55);box(c,CASE,.235,7.22,0,.12,.62,.36);box(c,SEAM,.155,7.4,0,.05,.05,.1);box(c,SEAM,.155,7.0,0,.05,.05,.1)
    const d=frame(x,z,-2.6);rod(d,SEAM,.2,7.15,0,.035,.4,'v')
    // 柱に沿う配線
    add(new T.TubeGeometry(new T.CatmullRomCurve3([[.2,5.2,.02],[.2,5.9,.05],[.25,6.25,.06],[.16,6.6,.05],[.16,7.3,.08],[.15,8.6,.03]].map(v=>new T.Vector3(...v))),30,.009,6),INK,d(0,0,0))
    // 青い四角の札の地（絵と字は文字の担当へ）
    const s=frame(x,z,4.555),w=new T.CylinderGeometry(.2,.2,.18,10,1,true,Math.PI/2-.36,.72);add(w,0x1f6fb5,s(0,1.65,0))
    shade(x,z,.44,.44,.5,0,(ground(x,z)||0)+.004,.1)
  }
  {
    const [x,z]=voice,f=frame(x,z,0),h=3.72
    add(new T.LatheGeometry([[.0001,0],[.07,0],[.07,2.72],[.045,2.76],[.045,h-.003],[.042,h],[.0001,h]].map(q=>new T.Vector2(...q)),24),POLE,f(0,0,0))
    add(new T.LatheGeometry([[.0001,.006],[.19,.006],[.19,.004]].reverse().map(q=>new T.Vector2(...q)),32),0xa7a6a1,f(0,0,0))
    add(new T.CylinderGeometry(.052,.052,.06,20),LIP,f(0,3.16,0))
    for(const t of[4.014,.96]){const q=frame(x,z,t);box(q,POLE,.085,3.16,0,.1,.035,.05);box(q,POLE,.14,3.16,0,.012,.12,.1);box(q,CASE,.245,3.165,0,.165,.3,.2,-.2);box(q,LIP,.329,3.15,0,.008,.275,.178,-.2)}
    // 半球のカメラ箱と、足元の角の丸い細長いふた
    const q=frame(x,z,.96),cap=new T.SphereGeometry(.125,20,12);box(q,POLE,.08,2.63,0,.06,.06,.06);add(cap,CASE,q(.14,2.62,0).multiply(new T.Matrix4().makeScale(.75,1.25,1)))
    const s=new T.Shape(),R=.035,W=.05,H=.27;s.moveTo(-W+R,-H);s.lineTo(W-R,-H);s.quadraticCurveTo(W,-H,W,-H+R);s.lineTo(W,H-R);s.quadraticCurveTo(W,H,W-R,H);s.lineTo(-W+R,H);s.quadraticCurveTo(-W,H,-W,H-R);s.lineTo(-W,-H+R);s.quadraticCurveTo(-W,-H,-W+R,-H)
    add(new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelThickness:.008,bevelSize:.006,bevelOffset:-.006,bevelSegments:2,curveSegments:5}).rotateY(Math.PI/2),CASE,q(.062,.555,0))
    shade(x,z,.24,.24,.36,0,(ground(x,z)||0)+.004,.08)
  }
  {
    const [x,z,t]=flood,f=frame(x,z,t),H=5.95
    add(new T.LatheGeometry([[.0001,0],[.062,0],[.062,1.84],[.036,1.88],[.036,H-.004],[.032,H],[.0001,H]].map(q=>new T.Vector2(...q)),20),POLE,f(0,0,0))
    // 上から3つ、同じ向きへ下を向く筒。腕は柱から水平に出る
    for(const [v,tip]of[[5.9,-.92],[5.44,-.92],[4.97,-1.15]]){
      const q=(u,a,b)=>f(.16,v-.015,b).multiply(new T.Matrix4().makeRotationZ(tip)).multiply(new T.Matrix4().makeTranslation(u,a,0))
      rod(f,POLE,.075,v-.02,0,.016,.12,'u');add(new T.CylinderGeometry(.05,.05,.24,20).rotateZ(Math.PI/2),CASE,q(.02,0,0));add(new T.CylinderGeometry(.036,.036,.004,20).rotateZ(Math.PI/2),LIP,q(-.102,0,0));add(new T.CylinderGeometry(.041,.041,.003,20).rotateZ(Math.PI/2),SEAM,q(.1415,0,0))
    }
    shade(x,z,.14,.14,.4,0,(ground(x,z)||0)+.004,.08)
  }
  const glow=[]
  for(const [x,z]of lows){
    const f=frame(x,z,0);rod(f,CASE,0,.36,0,.046,.74,'v',24);rod(f,CASE,0,.826,0,.046,.008,'v',24)
    glow.push(new T.CylinderGeometry(.045,.045,.094,24,1,true).applyMatrix4(f(0,.776,0)));shade(x,z,.11,.11,.4,0,(ground(x,z)||0)+.004,.07)
  }
  const lenses=[],rad=b=>(b-90)*Math.PI/180
  for(const [x,z,b]of masts){
    const f=frame(x,z,rad(b)),lathe=(q,hex,s=20)=>add(new T.LatheGeometry(q.map(v=>new T.Vector2(...v)),s),hex,f(0,0,0))
    lathe([[.097,-.02],[.095,2.26],[.074,2.3]],POLE);lathe([[.0745,2.3],[.052,5],[.045,7.53],[.0001,7.54]],POLE);lathe([[.1,-.02],[.1,.05],[.096,.055]],LIP)
    box(f,CASE,-.16,.68,0,.13,.44,.2);box(f,LIP,-.228,.68,0,.006,.41,.17);box(f,SEAM,-.09,.68,0,.03,.3,.05)
    // 筒。w=左右の位置、up=上向きの角、yaw=外への開き
    const head=(v,w,up,yaw,R,L)=>{
      const q=(u,a,c)=>f(.06,v,w).multiply(new T.Matrix4().makeRotationY(-yaw)).multiply(new T.Matrix4().makeRotationZ(up)).multiply(new T.Matrix4().makeTranslation(u,a,c))
      add(new T.LatheGeometry([[.0001,-L*.45],[R*.72,-L*.45],[R*.86,-L*.32],[R*.86,L*.1],[R,L*.14],[R,L*.55],[R*.9,L*.55],[R*.88,L*.47]].map(p=>new T.Vector2(...p)),16).rotateZ(-Math.PI/2),CASE,q(0,R*1.25,0))
      for(const s of[-1,1])add(new T.BoxGeometry(R*.3,R*1.5,.012),LIP,q(0,R*.55,s*(R+.008)));add(new T.BoxGeometry(R*.3,.012,R*2+.03),LIP,q(0,-R*.2,0))
      lenses.push(new T.CircleGeometry(R*.87,16).rotateY(Math.PI/2).applyMatrix4(q(L*.48,R*1.25,0)))
    }
    for(const [v,up,yaw,big]of[[7.5,.95,.12,1],[6.95,.33,.06,1],[6.4,.33,.06,1],[5.85,.33,.06,1],[5.25,-.26,.3,1],[4.75,-.85,.5,0]]){
      box(f,LIP,.06,v-.03,0,.05,.05,big?.68:.5);box(f,LIP,.03,v-.03,0,.08,.09,.11)
      for(const s of[-1,1])big?head(v,s*.25,up,s*yaw,.1,.34):head(v-.06,s*.2,up,s*yaw,.055,.2)
    }
    shade(x,z,.22,.22,.5,0,(ground(x,z)||0)+.004,.08)
  }
  for(const [x,z,b,tip,d,l]of cans){
    const f=frame(x,z,rad(b)),r=d/2,e=tip*Math.PI/180,y=r+.055+l/2*Math.sin(e)*.55,m=f(0,y,0,e),cyl=(q,len,at,hex,s=20)=>add(new T.CylinderGeometry(q,q,len,s).rotateZ(-Math.PI/2),hex,m.clone().multiply(new T.Matrix4().makeTranslation(at,0,0)))
    cyl(r,l,0,STEEL);cyl(r*1.05,.012,l/2-.002,0x8f9396);cyl(r*.9,.004,l/2+.0045,0x24282c);cyl(r*.72,.014,-l/2-.006,0x8f9396)
    for(const w of[-r-.004,r+.004])box(f,0x8f9396,0,y-.5*(y-.03),w,.022,y-.03,.004);box(f,0x8f9396,0,.032,0,.03,.006,2*r+.012);rod(f,0x3b3e42,0,.01,0,.009,.05,'v',8)
    shade(x,z,d,l,.35,rad(b),(ground(x,z)||0)+.004,.06)
  }
  for(const [x,z,b,paper]of boards){
    const f=frame(x,z,rad(b));box(f,INK,0,.045,0,.5,.03,.86)
    for(const u of[-.2,.2])for(const w of[-.37,.37])rod(f,INK,u,.02,w,.022,.025,'w',10)
    box(f,LIP,0,.12,0,.07,.13,.09);for(const w of[-.16,.16]){rod(f,STEEL,0,.115,w,.058,.17,'u',18);rod(f,SEAM,0,.115,w,.02,.19,'u',10)}
    box(f,0x24272c,0,1.05,0,.1,1.72,.55);for(const w of[-.277,.277])box(f,0x4b5157,0,1.05,w,.05,1.72,.006);box(f,LIP,0,1.913,0,.104,.008,.558)
    for(const [v,h,w,rim]of Array.isArray(paper)?paper:paper?[[paper,.42,.297,0]]:[]){if(rim)box(f,0x111214,.053,v,0,.008,h+.05,w+.05);box(f,0xdfe0df,rim?.0605:.0515,v,0,.002,h,w)}
    shade(x,z,.3,.48,.5,rad(b),(ground(x,z)||0)+.004,.1)
  }
  {
    // 海沿いの街灯2本に付いた機器。1本目は柱の途中の半球のカメラ（実写263・265・266番）、2本目は腕の先に立つ首振りのカメラ（実写246番だけ）
    const cone=(f,hex,u,v,r,R,h,s=16)=>add(new T.CylinderGeometry(r,R,h,s),hex,f(u,v,0)),G=0x6d7076
    {const f=frame(...domes[0]);box(f,LIP,.1,4.8,0,.1,.06,.06);cone(f,G,.19,4.775,.062,.098,.19);cone(f,G,.19,4.875,.045,.062,.012);cone(f,LIP,.19,4.668,.098,.088,.024);add(new T.SphereGeometry(.07,14,7,0,Math.PI*2,Math.PI/2,Math.PI/2),INK,f(.19,4.657,0))}
    {const f=frame(...domes[1]),g=new T.Shape();g.moveTo(.07,4.68);g.lineTo(.5,4.72);g.lineTo(.55,4.76);g.lineTo(.5,4.81);g.lineTo(.27,4.82);g.lineTo(.12,4.95);g.lineTo(.07,4.96)
      add(new T.ExtrudeGeometry(g,{depth:.1,bevelEnabled:false}).translate(0,0,-.05),INK,f(0,0,0))
      for(const v of[4.72,4.93])rod(f,INK,0,v,0,.093,.035,'v',20)
      cone(f,LIP,.42,4.92,.062,.05,.2);cone(f,STEEL,.42,5.03,.066,.066,.022);cone(f,LIP,.42,5.075,.05,.085,.07);add(new T.SphereGeometry(.085,16,8).scale(1.15,.75,1),LIP,f(.435,5.13,0));rod(f,INK,.53,5.12,0,.045,.04,'u',16)}
  }
  for(const [x,z]of stubs){const f=frame(x,z,0);rod(f,LIP,0,.3,0,.044,.62,'v',24);rod(f,INK,0,.632,0,.046,.05,'v',24);shade(x,z,.1,.1,.4,0,(ground(x,z)||0)+.004,.07)}
  {
    const [x,z,b]=greenBox,f=frame(x,z,rad(b)),G=0x1f4a34;box(f,0xa9a8a2,0,.17,0,.66,.38,.82);box(f,G,0,.98,0,.5,1.24,.66);box(f,0x1a3f2c,0,1.605,0,.53,.02,.69)
    box(f,0x15301f,.2505,.98,0,.003,1.18,.006);for(const s of[-1,1])box(f,0x15301f,.2505,.98,s*.31,.003,1.18,.004);box(f,SEAM,.256,.95,.05,.014,.12,.022)
    shade(x,z,.42,.5,.5,rad(b),(ground(x,z)||0)+.004,.1)
  }
  {
    const G=0x888684,y0=(x,z)=>Math.max(0,ground(x,z)||0)
    // 床から浮かせた帯。q=進む向きの始点と終点、a・b=中心線からの横のずれ、h=高さ
    const band=(q,a,b,h,H=h)=>{const [[x,z],[X,Z]]=q,l=Math.hypot(X-x,Z-z),e=[-(Z-z)/l,(X-x)/l],at=pos.length/3,k=Math.hypot(H-h,b-a),nx=-(H-h)/k,ny=(b-a)/k;tone.set(G).convertLinearToSRGB()
      for(const [cx,cz]of[[x,z],[X,Z]])for(const [s,v]of[[a,h],[b,H]]){pos.push(cx+e[0]*s,y0(cx,cz)+v,cz+e[1]*s);nor.push(e[0]*nx,ny,e[1]*nx);col.push(tone.r,tone.g,tone.b)}
      idx.push(at,at+1,at+2,at+2,at+1,at+3)}
    const ridge=(q,s)=>{band(q,s-.017,s-.011,.018,.0225);band(q,s-.011,s+.011,.0225);band(q,s+.011,s+.017,.0225,.018)}
    const run=(q,on)=>{const [[x,z],[X,Z]]=q,l=Math.hypot(X-x,Z-z),u=[(X-x)/l,(Z-z)/l],p=s=>[x+u[0]*s,z+u[1]*s];band(q,-.15,.15,.018)
      if(on){for(let s=0;s<l-.01;s+=.3)for(const w of[-.1125,-.0375,.0375,.1125])ridge([p(s+.006),p(Math.min(l,s+.3)-.006)],w)}
      else for(let s=.0375;s<l;s+=.075){const c=p(s),v=[-u[1]*.144,u[0]*.144];ridge([[c[0]-v[0],c[1]-v[1]],[c[0]+v[0],c[1]+v[1]]],0)}}
    for(let i=1;i<guide.length;i++)run([guide[i-1],guide[i]],true);run(ribs,false)
  }
  if(lenses.length){let at=0;const P=[],N=[],I=[];for(const q of lenses){const a=q.attributes;P.push(...a.position.array);N.push(...a.normal.array);for(const i of q.index.array)I.push(at+i);at+=a.position.count;q.dispose()}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setIndex(I);const m=new T.Mesh(q,incandescent(light,[1,.97,.9],1.6,1));m.name='投光器の柱の光る面';group.add(m)}
  for(const q of glow){const m=new T.Mesh(q,incandescent(light,[1,.95,.86],1.2,1));m.name='低い灯りの白い頭';group.add(m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  const paint=light.material(17,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.Mesh(g,paint);m.name='両替機と黒い柱';group.add(m);shade.add()
  // 前からある灰色の六角の柱（一まとまりの形の中の三角形44枚）だけを描かない。形が違えば触らない。
  let old=false
  const clear=()=>{scene.traverse(o=>{
    if(old||!o.isMesh||o.userData.group!==207)return
    const a=o.geometry.attributes.position,I=o.geometry.index;if(!a?.array||!I)return
    const near=i=>Math.abs(a.getX(i)+o.position.x-75.86)<.25&&Math.abs(a.getZ(i)+o.position.z+64.91)<.25
    const hit=[];for(let i=0;i<I.count;i+=3)if(near(I.getX(i))&&near(I.getX(i+1))&&near(I.getX(i+2)))hit.push(i)
    if(hit.length!==44)return
    for(const i of hit){I.setX(i+1,I.getX(i));I.setX(i+2,I.getX(i))}
    I.needsUpdate=true;old=true
  })}
  let wait=0
  return q=>{const on=(q.x-mast[0])**2+(q.z-mast[1])**2;if(!old&&on<200**2&&wait++%60===0)clear()
    group.visible=[money,mast,voice,flood,lows[0],masts[1],masts[5],boards[1],boards[4],boards[5],boards[7],cans[0],stubs[0],guide[1],smart,domes[0],domes[1]].some(([x,z])=>(q.x-x)**2+(q.z-z)**2<140**2)}
}
