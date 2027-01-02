// 植え込みの低い黒い柱に黒い箱を2つ付けた物5本と、灰色の配電箱1つ、くら寿司の向かいの白い箱1つ（共通部品Q）。箱は拡声器と見られるが、型番は確かめていない。
// 位置: 1本目は協会の実写934番の立ち位置を、位置の分かっている角柱10本から解き直して出した（木の一覧2794番の点と0.4m以内）。
// 2本目は886番、3本目は118番から、近くの位置の分かっている柱を基準に出した（誤差は約0.5m）。4本目は858番と874番の方位の交点（両方の立ち位置を、位置の分かる柱3本から解き直した）。
// 5本目は304、305、306、307、275番の5方位から（ずれ0.3m以内）。白い箱の角は304、305、306、275番から（ずれ0.3m以内）、大きさは306番から。色は六灯の柱の箱、配電箱は銀色の設備の柱の箱と同じ。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const POLE=0x30333d,CASE=0x343640,LIP=0x272a33,GREY=0xaaaeb0,SEAM=0x5e6264,VENT=0x83868a
// X, Z, 箱の向き(rad、東から南へ)
export const lowSpeakers=[[-656.18,-590.51,[-1.004,1.946]],[-675.07,-556.52,[-1.117,2.06]],[-411,-157.54,[3.5,.4]],[-217.1,86.74,[-1.6,1.54]],[454.75,-86.43,[.45,3.59]],[-199.94,55.02,[-.45,2.69]],[-704.64,-519.77,[.08,3.22]],[-107.6,-115.75,[-.25,3.1]],[-260.9,54.65,[-.83,2.32]]]
export const cabinets=[[-410.92,-158.2,3.3]]
// 白い箱: X, Z, 向き。0.62×0.60m、本体0.70m、ふた0.10m、コンクリートの台0.13m
export const whiteBoxes=[[-705.44,-507.37,.663]]
// 換気口の付いた灰色の箱: X, Z, 正面の向き。実写159番の角6点から。幅1.13×奥行0.54×高さ0.80m、台1.16×0.06m
export const ventBoxes=[[443.895,-185.228,.2716]]
// 北東の柵ぎわの白い両開きの盤と、灰色の低い箱: X, Z, 正面(道路側)の向き。実写160番と161番の角の方位10本から（ずれ0.2度以内）
// 盤は幅1.47×奥行0.33×高さ1.6m、コンクリートの台0.2m。箱は幅0.88×奥行0.52×高さ0.79m。上端の高さは2枚で0.17m違うので平均
export const roadPanels=[[455.37,-214.92,.374]]
export const lowBoxes=[[453.13,-212.55,.369]]
// ここから Q51「空の広場」。換気口が縦2段の灰色の箱: X, Z, 換気口の面の向き。実写906・907・910の角7本と点群の台から（残差0.1度、幅0.75×奥行0.56×高さ1.2m）
export const plazaBoxes=[[49.022,-253.091,3.395],[-625.53,-638.63,.75],[-676.0211,-327.8809,-.989,1]] // 2台目は256・258番の方位の交点（Q61、誤差約0.3m）。3台目は会期測量の台座の中心と向き。換気口は狭い面に付く（最後の1）
// 黒い大型送風機と台車: 台車の中心 X, Z, 風の出る向き、（違うときだけ）台車の前の向き。1台目は906・907・910の方位の交点（誤差約0.3m）、2台目は909の1地点と足元の角度だけ（誤差約0.5m）
// Q57の7台（267・268・270番の交点と空中写真の1台（誤差約0.5m）。ほかの6台は142・302・126・291・959・933番の1地点ずつ、車輪の足元の角度と筒の大きさから。誤差約0.5m。車輪付きで、日によって動く）
export const blowers=[[-670.15,-573.04,-1.135],[352.33,-128.44,1.955,1.15],[-674.44,-489.31,-.541],[539.24,-58.55,3.578],[-696.13,-317.8,1.222],[-613.73,-246.26,-1.536],[-405.59,-167.32,-.437],[48.66,-251.85,2.09],[39.77,-294.32,-.942],[92.95,-106.55,1.13]]
// 背の高い柱に拡声器2つ: X, Z, 高さ, 箱の向き。909の方位と、箱の見かけの大きさから出した距離（誤差約0.4m）。すぐ後ろの木は実写にもあるので残す
export const tallSpeakers=[[38.52,-291.09,4.03,[-1.309,1.833]]]
export const lowSpeakerTree=(x,z)=>[...plazaBoxes,...blowers,...lowSpeakers,...cabinets,...whiteBoxes,...ventBoxes,...roadPanels,...lowBoxes].some(([a,b])=>Math.abs(a-x)<.45&&Math.abs(b-z)<.45)
export function lowSpeakerRow(scene,light,ground){
  const group=new T.Group();group.name='低い拡声器の柱';scene.add(group)
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group)
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
  const frame=(x,z,t)=>{const m=new T.Matrix4().makeTranslation(x,ground(x,z)||0,z).multiply(new T.Matrix4().makeRotationY(-t));return (u,v,w,tip=0)=>m.clone().multiply(new T.Matrix4().makeTranslation(u,v,w)).multiply(new T.Matrix4().makeRotationZ(tip))}
  for(const [x,z,faces]of lowSpeakers){
    const at=frame(x,z,faces[0])
    add(new T.BoxGeometry(.09,.95,.09),POLE,at(0,.415,0));add(new T.BoxGeometry(.098,.012,.098),LIP,at(0,.895,0))
    for(const t of faces){
      const f=frame(x,z,t)
      add(new T.BoxGeometry(.1,.035,.05),POLE,f(.085,.76,0));add(new T.BoxGeometry(.012,.12,.1),POLE,f(.14,.76,0))
      add(new T.BoxGeometry(.165,.3,.2),CASE,f(.245,.765,0,-.045));add(new T.BoxGeometry(.008,.275,.178),LIP,f(.329,.755,0,-.045))
      add(new T.TubeGeometry(new T.CatmullRomCurve3([[.17,.63,.03],[.15,.55,.04],[.07,.52,.03],[.035,.56,.01]].map(v=>new T.Vector3(...v))),12,.006,6),LIP,f(0,0,0))
    }
    shade(x,z,.2,.2,.36,0,(ground(x,z)||0)+.004,.06)
  }
  for(const [x,z,t]of cabinets){
    const f=frame(x,z,t)
    add(new T.BoxGeometry(.42,.12,.76),GREY,f(0,.02,0));add(new T.BoxGeometry(.4,1.27,.72),GREY,f(0,.715,0));add(new T.BoxGeometry(.44,.03,.76),GREY,f(0,1.365,0))
    // 扉の合わせ目、取っ手、札の枠
    for(const [v,w,h,b]of[[1.32,0,.006,.68],[.1,0,.006,.68],[.71,-.34,1.22,.006],[.71,.34,1.22,.006]])add(new T.BoxGeometry(.004,h,b),SEAM,f(.2005,v,w))
    add(new T.BoxGeometry(.006,.04,.3),0xe5e6e5,f(.2015,1.25,.08));add(new T.CylinderGeometry(.02,.02,.012,16).rotateZ(Math.PI/2),SEAM,f(.204,1.17,.1))
    shade(x,z,.55,.85,.4,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t]of whiteBoxes){
    const f0=frame(x,z,t),f=(u,v,w)=>f0(u,v-.08,w)   // 306番の実写の高さに合わせて、植え床の土より低く据える
    add(new T.BoxGeometry(.9,.18,.88),0xa7a6a1,f(0,.04,0));add(new T.BoxGeometry(.56,.06,.54),SEAM,f(0,.16,0));add(new T.BoxGeometry(.62,.67,.6),GREY,f(0,.505,0))
    add(new T.BoxGeometry(.66,.1,.64),GREY,f(0,.895,0));add(new T.BoxGeometry(.622,.006,.602),SEAM,f(0,.842,0))
    // 手前の角（u-、v-）をはさむ2面の、扉の細い溝と取っ手、ふたの札
    add(new T.BoxGeometry(.012,.5,.004),SEAM,f(-.27,.5,-.301));add(new T.BoxGeometry(.004,.5,.012),SEAM,f(-.311,.5,-.21));add(new T.BoxGeometry(.012,.14,.02),SEAM,f(-.316,.47,-.25))
    add(new T.BoxGeometry(.004,.035,.13),0xe5e6e5,f(-.331,.895,.12))
    shade(x,z,.95,.95,.4,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t]of ventBoxes){
    const f=frame(x,z,t)
    add(new T.BoxGeometry(.57,.08,1.16),VENT,f(0,.02,0));add(new T.BoxGeometry(.54,.735,1.13),VENT,f(0,.4275,0))
    add(new T.BoxGeometry(.546,.004,1.136),SEAM,f(0,.79,0));add(new T.BoxGeometry(.55,.012,1.14),VENT,f(0,.799,0))
    // 正面の換気口。上下2段、左右2組。枠と中桟、細い羽根
    for(const w of[.28,-.272])for(const v of[.4475,.1975]){
      add(new T.BoxGeometry(.004,.19,.42),0x5c5f62,f(.2705,v,w))
      for(const e of[-.0975,.0975])add(new T.BoxGeometry(.012,.012,.436),VENT,f(.274,v+e,w))
      for(const e of[-.212,0,.212])add(new T.BoxGeometry(.012,.195,e?.012:.016),VENT,f(.274,v,w+e))
      for(let i=0;i<21;i++)add(new T.BoxGeometry(.008,.0032,.412),VENT,f(.2745,v-.085+i*.0085,w,.5))
    }
    for(const w of[.46,.21,-.12,-.37])add(new T.CylinderGeometry(.009,.009,.008,12).rotateZ(Math.PI/2),0xc9cbcb,f(.274,.075,w))
    // 左上の角の黒い留め具
    add(new T.CylinderGeometry(.015,.015,.06,12).rotateX(Math.PI/2),LIP,f(.276,.79,.545));add(new T.CylinderGeometry(.014,.014,.05,12).rotateZ(Math.PI/2),LIP,f(.262,.797,.572))
    shade(x,z,.62,1.2,.42,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t]of roadPanels){
    const f=frame(x,z,t)
    add(new T.BoxGeometry(.72,.26,1.86),0xa7a6a1,f(0,.07,0));add(new T.BoxGeometry(.32,1.53,1.46),GREY,f(0,.965,0));add(new T.BoxGeometry(.35,.07,1.49),GREY,f(0,1.765,0))
    add(new T.BoxGeometry(.004,1.47,.006),SEAM,f(.1605,.965,0))
    for(const v of[.232,1.698])add(new T.BoxGeometry(.004,.005,1.44),SEAM,f(.1605,v,0))
    for(const w of[-.055,.055])add(new T.BoxGeometry(.016,.13,.022),SEAM,f(.168,1.08,w))
    shade(x,z,.78,1.9,.42,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t]of lowBoxes){
    const f=frame(x,z,t)
    add(new T.BoxGeometry(.5,.05,.86),SEAM,f(0,.005,0));add(new T.BoxGeometry(.52,.74,.88),VENT,f(0,.4,0));add(new T.BoxGeometry(.53,.02,.89),VENT,f(0,.78,0))
    // 南の面と道路側の面の、合わせ目と錠
    add(new T.BoxGeometry(.005,.62,.004),SEAM,f(.255,.36,.4405));add(new T.CylinderGeometry(.017,.017,.02,14).rotateX(Math.PI/2),0xc9cbcb,f(.09,.42,.449));add(new T.CylinderGeometry(.015,.015,.018,14).rotateZ(Math.PI/2),0xc9cbcb,f(.268,.42,.05))
    shade(x,z,.6,.96,.42,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t,slim]of plazaBoxes){
    // slimは換気口が狭い面（幅.55）に付く型。同じ箱を、面の向きに.74、横に.55へ伸縮する。台は会期測量の.886×.978
    const at=frame(x,z,t),turn=new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(-t)),squash=turn.clone().multiply(new T.Matrix4().makeScale(.74/.55,1,.55/.74)).multiply(turn.clone().invert()),f=slim?(...q)=>at(...q).premultiply(squash):at,CONC=0xa7a6a1
    add(slim?new T.BoxGeometry(.6585,.14,1.316):new T.BoxGeometry(.66,.14,.86),CONC,f(0,.03,0));add(new T.BoxGeometry(.5,.13,.69),slim?GREY:SEAM,f(0,.155,0));add(new T.BoxGeometry(.55,.93,.74),GREY,f(0,.685,0));add(new T.BoxGeometry(.57,.05,.76),GREY,f(0,1.175,0))
    add(new T.BoxGeometry(.552,.006,.742),SEAM,f(0,1.147,0))
    for(const [v,h,w,b]of[[.69,.9,-.345,.005],[.69,.9,.345,.005],[.235,.005,0,.69],[1.13,.005,0,.69]])add(new T.BoxGeometry(.004,h,b),SEAM,f(.2755,v,w))
    // 換気口は2段、左右2組。細い横の羽根
    for(const v of slim?[.61,.9]:[.52,.84])for(const w of[-.068,.068]){add(new T.BoxGeometry(.003,.13,.125),0x5c5f62,f(.276,v,w));for(let i=0;i<13;i++)add(new T.BoxGeometry(.007,.0045,.125),VENT,f(.278,v-.058+i*.0097,w,.5))}
    add(new T.BoxGeometry(.016,.11,.02),SEAM,f(.283,.74,-.31))
    // 横の面の蝶番3つと合わせ目
    for(const e of[-1,1]){for(const v of[.36,.68,1.0])add(new T.CylinderGeometry(.008,.008,.06,8),SEAM,f(.25,v,.373*e));add(new T.BoxGeometry(.004,.9,.003),SEAM,f(.235,.69,.3712*e))}
    shade(x,z,slim?.95:.72,slim?1.04:.92,.42,-t,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,t,tank=t]of blowers){
    const f=frame(x,z,tank),swing=new T.Matrix4().makeRotationY(tank-t),INK=0x1d1f22,EDGE=0x34373b,m=(u,v,w,r)=>f(u,v,w).multiply(r)
    // 水の入る台車。角の丸い桶に、ふちの張り出したふたと、すその広い足元（実写302番の近景）
    const plan=[],hub=(a,b,r)=>{for(const [cx,cz,q]of[[a-r,b-r,0],[-a+r*.8,b-r*.8,1],[-a+r*.8,-b+r*.8,2],[a-r,-b+r,3]])for(let k=0;k<=5;k++){const g=(q+k/5)*Math.PI/2,c=q%3?r*.8:r;plan.push([cx+c*Math.cos(g),cz+c*Math.sin(g),Math.cos(g),Math.sin(g)])}};hub(.5,.31,.17)
    const lean=(a,v)=>a-Math.max(0,a)*.42*Math.max(0,v-.33) // 前だけ上へ向かって後ろへ傾く（909番の真横）
    const tier=(v0,i0,v1,i1,hex)=>{const P=[],N=[],I=[],n=plan.length,l=Math.hypot(v1-v0,i1-i0),c=(v1-v0)/l,y=(i1-i0)/l;for(const [a,b,e,g]of plan)for(const [v,d]of[[v0,i0],[v1,i1]]){P.push(lean(a-e*d,v),v,b-g*d);N.push(e*c,y,g*c)}for(let k=0;k<n;k++){const a=2*k,b=2*((k+1)%n);I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);add(g,hex,f(0,0,0))}
    for(const q of[[.15,.09,.2,.005,INK],[.2,.005,.27,0,0x3f4245],[.27,0,.33,.03,0x3f4245],[.33,.034,.73,.022,INK],[.73,.022,.735,-.012,INK],[.735,-.012,.775,-.012,EDGE],[.775,-.012,.79,.012,INK],[.79,.012,.87,.03,INK],[.87,.03,.925,.075,EDGE],[.925,.075,.945,.16,INK]])tier(...q)
    {const c=new T.Shape(plan.map(([a,b,e,g])=>new T.Vector2(lean(a-e*.16,.945),-(b-g*.16))));add(new T.ShapeGeometry(c).rotateX(-Math.PI/2),INK,f(0,.945,0));for(const q of[.07,.12])add(new T.TorusGeometry(q,.006,5,24).rotateX(Math.PI/2).scale(1.7,1,.9),EDGE,f(.05,.947,0))}
    add(new T.BoxGeometry(.004,.085,.05),0xdedfdc,f(.375,.832,-.06));add(new T.BoxGeometry(.7,.03,.4),INK,f(0,.14,0))
    for(const e of[-1,1])for(const u of[-.36,.36]){add(new T.CylinderGeometry(.075,.075,.04,20).rotateX(Math.PI/2),0x26282b,f(u,.075,.23*e));add(new T.BoxGeometry(.05,.1,.052),0x8b9094,f(u-.01,.105,.23*e))}
    // 首と太い筒。前は深くくぼみ、奥の丸い所だけ灰色の目の細かい網。後ろは平らなふたで、まん中に明るい丸
    const u0=-.42,h=1.35,r=.33,way=q=>q.rotateZ(-Math.PI/2)
    add(new T.CylinderGeometry(.035,.045,.16,14),EDGE,f(u0,1.0,0))
    const lathe=(q,hex)=>add(way(new T.LatheGeometry(q.map(e=>new T.Vector2(...e)),36)),hex,m(u0,h,0,swing))
    lathe([[r-.02,-.27],[r-.004,-.25],[r,-.15]],INK);lathe([[r,-.15],[r-.002,.16],[r-.012,.255]],INK);lathe([[r-.012,.255],[r-.03,.27]],EDGE);lathe([[r-.03,.27],[r-.05,.24],[r-.07,.13]],LIP)
    lathe([[r-.07,.13],[.176,.115]],INK);lathe([[.176,.115],[.176,.132],[.168,.132]],EDGE);lathe([[.168,.128],[.0001,.14]],0x5d6165);for(const q of[.05,.095,.135])lathe([[q+.004,.139-q*.06],[q-.004,.1405-q*.06]],0x3c3f43)
    lathe([[.0001,-.272],[r-.02,-.27]],INK);for(const q of[.07,.11,.15,.19,.23,.27])lathe([[q-.004,-.2735],[q+.004,-.2735]],EDGE);lathe([[.0001,-.276],[.032,-.276],[.034,-.272]],0xb4b7b8)
    for(const e of[-1,1])add(new T.TubeGeometry(new T.CatmullRomCurve3([[-.1,-.3,.03],[-.2,-.36,.07],[-.21,-.46,.06],[-.06,-.52,.03]].map(([a,b,c])=>new T.Vector3(a,b,c*e*(e>0?1:1.6)))),12,.007,6),LIP,m(u0,h,0,swing))
    shade(x,z,1.1,.66,.5,-tank,(ground(x,z)||0)+.004,.1)
  }
  for(const [x,z,h,faces]of tallSpeakers){
    const at=frame(x,z,0)
    add(new T.LatheGeometry([[.0001,0],[.1,0],[.1,.012],[.05,.016],[.05,h-.003],[.047,h],[.0001,h]].map(q=>new T.Vector2(...q)),20),POLE,at(0,0,0))
    // 帯の金具
    for(const v of[h-.98,h-.92])add(new T.CylinderGeometry(.055,.055,.025,20,1),LIP,at(0,v,0));add(new T.BoxGeometry(.13,.09,.05),LIP,at(0,h-.95,0));add(new T.CylinderGeometry(.056,.056,.05,20,1),POLE,at(0,h-.58,0))
    for(const t of faces){const f=frame(x,z,t);add(new T.BoxGeometry(.1,.035,.05),POLE,f(.085,h-.58,0));add(new T.BoxGeometry(.012,.12,.1),POLE,f(.14,h-.58,0));add(new T.BoxGeometry(.165,.3,.2),CASE,f(.245,h-.565,0,-.2));add(new T.BoxGeometry(.008,.275,.178),LIP,f(.329,h-.58,0,-.2))}
    shade(x,z,.24,.24,.36,0,(ground(x,z)||0)+.004,.08)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  const paint=light.material(17,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.Mesh(g,paint);m.name='低い拡声器の柱';group.add(m);shade.add()
  return q=>{group.visible=[...lowSpeakers,...whiteBoxes,...ventBoxes,...roadPanels,...plazaBoxes,...blowers].some(([x,z])=>(q.x-x)**2+(q.z-z)**2<90**2)}
}
