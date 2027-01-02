// 東の車両出入口（コモンズの南、横断帯の両側）の遮断機8台、黄色い車止め4本、移動式の信号2本（共通部品Q）。
// 位置は測量点群の床の印と、協会の360度実写 11、12、25、26、27番の方位の交点。寸法は同じ実写からの読み取り。
// 色は前からある踏切の遮断機の色。札の字は読める資料が無いので、地と禁止の印だけ。通行の判定には入れない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const S=0x686c70,EDGE=0x7d8287,DARK=0x24272b,HOLE=0x0c0d0f,ZINC=0x7f868b,BASE=0xb9b7ae,WHITE=0xe4e4df,RED=0xaa2118,YELLOW=0xf4bf25,BLACK=0x17191d,POST=0xe08412,GREEN=0x1f8a3c
// 横断帯の線の向き e と、直交する n
export const E=[.759,-.651],N=[.651,.759]
// 台 [X,Z,e向きの長さ,n向きの幅,高さ]
export const pads=[[113.95,100.58,.6,.6,.09],[118.1,103.6,.6,.6,.09],[95,116.8,.6,.6,.09],[100.05,118.75,.6,.6,.09],[108.72,111.73,1.15,.56,.24],[104.55,108.75,1.15,.56,.24]]
// 箱 [台の番号,台の中心からe向きのずれ,感知器の向き(±e),腕の側(±n),腕の長さ]。先端を測れたのは最初の2台と台4の2台
export const boxes=[[0,0,-1,1,5.75],[1,0,-1,-1,6.3],[2,0,1,1,6.1],[3,0,1,-1,6.1],[4,.285,1,-1,6],[4,-.285,-1,-1,6],[5,.285,1,1,6.1],[5,-.285,-1,1,6.1]]
export const stops=[[112.42,100.12],[119.13,104.68],[94.2,115.7],[101.35,119.6]]
// 信号 [X,Z,灯の向き(±e)]
export const signals=[[118.74,102.61,1],[93.2,117.25,-1]]
export const HIGH=1.02,LEAN=5*Math.PI/180
const HALF=.165
function build(ground,shade){
  const pos=[],nor=[],col=[],tone=new T.Color(),m=new T.Matrix4(),v=new T.Vector3()
  let frame=new T.Matrix4()
  // 局所の軸を世界の向きへ。左右が逆になる枠では面の並びを裏返す
  const at=(x,y,z,a,b)=>{frame=new T.Matrix4().makeBasis(new T.Vector3(a[0],0,a[1]),new T.Vector3(0,1,0),new T.Vector3(b[0],0,b[1])).setPosition(x,y,z)}
  const add=(g,hex,x=0,y=0,z=0,turn)=>{
    m.makeTranslation(x,y,z);if(turn)m.multiply(new T.Matrix4().makeRotationFromEuler(turn));m.premultiply(frame)
    const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal,flip=m.determinant()<0,r=new T.Matrix3().getNormalMatrix(m)
    tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<p.count;i+=3)for(const k of flip?[0,2,1]:[0,1,2]){
      v.fromBufferAttribute(p,i+k).applyMatrix4(m);pos.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i+k).applyMatrix3(r).normalize();nor.push(v.x,v.y,v.z);col.push(tone.r,tone.g,tone.b)
    }
  }
  const box=(w,h,d,hex,x,y,z,t)=>add(new T.BoxGeometry(w,h,d),hex,x,y,z,t)
  const rod=(r,h,hex,x,y,z,t,s=16,top=r)=>add(new T.CylinderGeometry(top,r,h,s),hex,x,y,z,t)
  // 角を落とした直方体。上の縁に光が乗る
  const block=(w,h,d,e,hex,x,y,z)=>{
    const s=new T.Shape(),a=w/2-e,b=d/2-e,c=e;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath()
    add(new T.ExtrudeGeometry(s,{depth:h-c,bevelEnabled:true,bevelThickness:c,bevelSize:e,bevelSegments:1,curveSegments:1}).rotateX(-Math.PI/2),hex,x,y,z)
  }
  // 白い札と赤い禁止の印。面は+x
  const card=(x,y,z,turn)=>{
    const f=new T.Matrix4().copy(frame);frame=f.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(turn))
    const q=Math.PI/2
    box(.003,.16,.1,WHITE,.0015,0,0);add(new T.RingGeometry(.027,.035,28).rotateY(q),RED,.0042,.004,0)
    add(new T.PlaneGeometry(.007,.056).rotateZ(q/2).rotateY(q),RED,.0043,.004,0);frame=f
  }
  // ひさし付きの感知器。面は+x
  const eye=(x,z,turn)=>{
    const f=new T.Matrix4().copy(frame);frame=f.clone().multiply(new T.Matrix4().makeTranslation(x,.445,z)).multiply(new T.Matrix4().makeRotationY(turn))
    box(.1,.006,.19,S,.05,.07,0);for(const k of [-1,1])box(.1,.14,.006,S,.05,0,k*.092)
    box(.004,.13,.178,HOLE,.002,0,0);box(.03,.07,.07,DARK,.018,-.01,0)
    rod(.022,.012,HOLE,.036,-.01,0,new T.Euler(0,0,Math.PI/2));frame=f
  }
  for(const [x,z,w,d,h]of pads){const y=ground(x,z)||0;at(x,y,z,E,N);block(w,h+.02,d,.008,BASE,0,-.02,0);shade(x,z,w,d,.5,-Math.atan2(E[1],E[0]),y+.003,.16)}
  for(const [i,o,s,a,arm]of boxes){
    const [px,pz,,,h]=pads[i],x=px+E[0]*o,z=pz+E[1]*o
    // 局所の+x=感知器の向き、+z=腕の側
    at(x,(ground(px,pz)||0)+h,z,[E[0]*s,E[1]*s],[N[0]*a,N[1]*a])
    box(.338,.03,.338,S,0,.015,0);block(HALF*2,HIGH-.006,HALF*2,.006,S,0,0,0)
    // ふたの継ぎ目と鍵穴
    const line=.86;for(const k of [-1,1]){box(.334,.004,.0012,DARK,0,line,k*(HALF+.0003));box(.0012,.004,.334,DARK,k*(HALF+.0003),line,0)}
    rod(.011,.006,ZINC,0,.8,-HALF-.002,new T.Euler(Math.PI/2,0,0))
    // 腕と反対の面の札。白い印と赤地の縦札。北東の端の1台（台1）だけ、実写2地点で札も赤い灯も無い
    if(i!==1){box(.066,.07,.003,WHITE,0,.705,-HALF-.0015);box(.062,.23,.003,RED,0,.55,-HALF-.0015)}
    card(HALF,.68,0,0);card(0,.68,HALF,-Math.PI/2);eye(HALF,0,0);eye(0,HALF,-Math.PI/2)
    // 赤い灯は感知器と反対寄り
    if(i!==1){rod(.048,.03,BLACK,-.08,HIGH+.015,-.03,null,20);rod(.042,.08,RED,-.08,HIGH+.07,-.03,null,20);add(new T.SphereGeometry(.042,20,6,0,Math.PI*2,0,Math.PI/2),RED,-.08,HIGH+.11,-.03)}
    // 腕の付け根の白い金具と軸
    box(.085,.22,.014,WHITE,0,HIGH-.09,HALF+.012);rod(.018,.05,ZINC,0,HIGH-.14,HALF+.03,new T.Euler(Math.PI/2,0,0))
    // 腕。上ほど感知器と反対へ倒れて止まる
    const sn=Math.sin(LEAN),cs=Math.cos(LEAN),r=q=>.029-.014*q/arm
    // 縞は先端から黒.2、黄.3の繰り返し
    for(let top=arm,j=0;top>.01;j++){const low=Math.max(0,top-(j%2?.3:.2)),t=(top+low)/2;rod(r(low),top-low,j%2?YELLOW:BLACK,-sn*t,HIGH-.03+cs*t,HALF+.035,new T.Euler(0,0,LEAN),8,r(top));top=low}
    rod(.018,.004,BLACK,-sn*arm,HIGH-.03+cs*arm,HALF+.035,new T.Euler(0,0,LEAN),8)
  }
  for(const [x,z]of stops){const y=ground(x,z)||0;at(x,y,z,E,N);rod(.075,.755,POST,0,.3675,0,null,24);add(new T.SphereGeometry(.075,24,7,0,Math.PI*2,0,Math.PI/2).scale(1,.6,1),POST,0,.745,0);shade(x,z,.15,.15,.5,0,y+.003,.1)}
  for(const [x,z,s]of signals){
    const y=ground(x,z)||0;at(x,y,z,[E[0]*s,E[1]*s],[N[0]*s,N[1]*s])
    // 車輪付きの台、柱の受け、緑の電池の箱
    box(.6,.035,.42,ZINC,0,.085,0);for(const a of [-1,1])for(const b of [-1,1]){rod(.035,.022,BLACK,a*.27,.035,b*.18,new T.Euler(Math.PI/2,0,0),14)}
    rod(.07,.2,ZINC,0,.2,0,null,16,.03);block(.19,.25,.17,.006,GREEN,-.18,.1025,0);rod(.0225,1.2,ZINC,0,.7,0)
    // 灯の箱。黒い丸いひさしの灯が2つ
    block(.17,.40,.14,.005,GREEN,0,1.58,0);block(.176,.30,.146,.005,GREEN,0,1.28,0)
    for(const h of [1.89,1.65]){rod(.08,.09,BLACK,.125,h,0,new T.Euler(0,0,-Math.PI/2),24);rod(.07,.002,HOLE,.171,h,0,new T.Euler(0,0,-Math.PI/2),24)}
    for(const b of [-1,1])box(.1,.2,.003,WHITE,0,1.75,b*.0715);box(.003,.2,.09,WHITE,-.0865,1.75,0)
    // 南へ傾けた太陽電池の板
    at(x,y,z,[1,0],[0,1]);const t=new T.Euler(.8,0,0);box(.44,.022,.34,WHITE,0,.97,.08,t)
    const c=Math.cos(.8),d=Math.sin(.8);box(.41,.002,.31,0x1d2a44,0,.97+.012*c,.08+.012*d,t);for(let i=-2;i<3;i++)box(.003,.0026,.31,0x8b95a3,i*.068,.97+.0125*c,.08+.0125*d,t)
    shade(x,z,.6,.42,.45,-Math.atan2(E[1],E[0]),y+.003,.14)
  }
  const g=new T.BufferGeometry();for(const [k,a]of [['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
  return g
}
export function laneGate(scene,light,ground){
  const group=new T.Group();group.name='東の車両出入口の遮断機';scene.add(group)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const shade=contacts(group),m=new T.Mesh(build(ground,shade),paint);m.name='遮断機と車止めと信号';group.add(m);shade.add()
  return p=>{group.visible=(p.x-106)**2+(p.z-109)**2<170**2}
}
