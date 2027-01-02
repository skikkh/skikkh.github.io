// 未来の都市の館の前の、白い根元と黒い筒の柱3本（共通部品Q、Q57）。上に白い輪と8枚の羽根が付く。
// 位置: 269・271・272・273・276番の方位を、看板の壁とすし店の角と一緒に当てはめた（残差0.1度以内、位置の誤差は約±0.3m）。
// 高さ、向き、札: 269〜273番の仰角から（誤差は約5cm）。筒は直径39cm、透明な面は南東を向く。
// 木の葉の形の屋根（太陽光パネルと見られる）が2枚付いた腰掛け2台も、同じファイルで描く。246・247・268番から寸法を読んだ。
//   1台目は離着陸場の前（柵の柱4本と文字の脚2本で解いた246番の立ち位置から。誤差約0.3m）。2台目は点群の床に円い台の跡がある。
// 色は協会の360度実写の1種類だけ。夜の光り方と、札の細かい字は未確認（字は付けない）。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
// X, Z, Wi-Fi（ワイファイ）の札[方位, 中心の高さ], 白い小札の方位, 上の細い棒
export const ringMasts=[[-698.33,-556.38,[],[35,191],false],[-709.38,-561.21,[[118,1.455]],[28],false],[-720.33,-566.02,[[116,1.455],[63,1.27]],[27],true]]
// X, Z, 長い軸の方位（札は右側の面）
export const leafSeats=[[-598.3,-680.65,291.6],[-680.3,-528.1,178.4],[-687.56,-350.2,331]]
const R=.195,INK=0x1b1c1f,BAND=0x101114,WHITE=0xe0e1e4,RING=0xe5e6e5,BLUE=0x1c8ad2
export function ringMast(scene,light,ground){
  const group=new T.Group(),seats=new T.Group();group.name='白い輪の柱';seats.name='木の葉の屋根の腰掛け';scene.add(group,seats)
  const paint=light.material(17,null,[1,1,1],true);paint.vertexColors=true
  const glow=incandescent(light,[1,.98,.94],1.1,1),shade=contacts(group),spots=[]
  const kit=(X,Y,Z)=>{
    const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color()
    const add=(g,hex,m=new T.Matrix4())=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
      for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
      if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
    const done=(to,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
      const m=new T.Mesh(g,paint);m.name=name;m.position.set(X,Y,Z);to.add(m)}
    return {add,done}
  }
  for(const [X,Z,signs,tags,rod]of ringMasts){
    const Y=ground(X,Z)||0,{add,done}=kit(X,Y,Z)
    const lathe=(q,hex,s=32)=>add(new T.LatheGeometry(q.map(v=>new T.Vector2(...v)),s),hex)
    // 方位a0〜a1（度）、高さy0〜y1の、筒に沿う面
    const wrap=(a0,a1,y0,y1,hex,r=R+.0012)=>{const l=(a1-a0)*Math.PI/180;add(new T.CylinderGeometry(r,r,y1-y0,Math.max(1,Math.ceil((a1-a0)/11.25)),1,true,Math.PI-a1*Math.PI/180,l),hex,new T.Matrix4().makeTranslation(0,(y0+y1)/2,0))}
    // 方位a、高さvを中心に、平らな形を筒の面へ巻く（形のxは正面から見て右）
    const wind=(g,hex,a,v,out=.0025)=>{const q=g.attributes.position,m=g.attributes.normal;for(let i=0;i<q.count;i++){const b=a*Math.PI/180-q.getX(i)/R,r=R+out;q.setXYZ(i,r*Math.sin(b),v+q.getY(i),-r*Math.cos(b));m.setXYZ(i,Math.sin(b),0,-Math.cos(b))}add(g,hex)}
    // 根元の四角い石、白い筒、黒い筒
    add(new T.BoxGeometry(.74,.02,.74),0x8b8c8e,new T.Matrix4().makeTranslation(0,-.006,0).multiply(new T.Matrix4().makeRotationY(-114*Math.PI/180)))
    lathe([[R-.004,0],[R,.006],[R,.926]],WHITE);lathe([[R-.003,.924],[R-.003,.932]],BAND);lathe([[R,.932],[R,1.985]],INK)
    lathe([[R,1.985],[R,2.115]],BAND);lathe([[R,2.115],[R,3.36]],INK);lathe([[R,3.36],[R,3.475]],BAND)
    lathe([[R-.002,3.475],[R+.002,3.48],[R+.002,3.512],[R-.002,3.517]],0xb9bcc0);lathe([[R-.002,3.517],[R,3.522],[R,4.945]],INK);lathe([[R,4.945],[R-.004,4.95],[R-.004,4.958],[R,4.963],[R,5.9],[R-.012,5.92],[.0001,5.924]],INK)
    // 透明な筒を通して見える中の機械の縦の筋（下の段）と、上の段の淡いつや
    wrap(9,229,2.115,3.36,0x5e6165);for(const [a,b,c]of[[78,104,0x8d8a82],[131,162,0x96938a],[176,196,0x777a7e],[30,50,0x74777b]])wrap(a,b,2.115,3.36,c,R+.002)
    wrap(106,127,2.115,2.86,0x26282b,R+.002);wrap(164,172,2.115,2.66,0x26282b,R+.002)
    wrap(60,176,3.98,4.93,0x25262b);wrap(100,138,3.98,4.93,0x3a3b41,R+.002);wrap(100,138,4.98,5.86,0x33343a)
    // 正面の下の灯の窓、上の白い小さい丸い覆い
    wrap(92,125,1.17,1.337,BAND);add(new T.SphereGeometry(.03,12,6,0,Math.PI*2,0,Math.PI/2),0xd9dbdc,new T.Matrix4().makeTranslation((R-.004)*Math.sin(2.02),3.735,-(R-.004)*Math.cos(2.02)))
    // 裏の横桟の格子と、2つの丸い拡声器、上へ伸びる配線の覆い
    for(let k=0;k<6;k++){const v=1.42+k*.0385;wrap(261,339,v,v+.02,0x08090a,R+.0015);wrap(261,339,v+.02,v+.0245,0x3a3c40,R+.005)}
    for(const v of[2.07,3.27]){const m=new T.Matrix4().makeTranslation(0,v,0).multiply(new T.Matrix4().makeRotationY(-(299-90)*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(R,0,0)).multiply(new T.Matrix4().makeRotationZ(-Math.PI/2))
      add(new T.CylinderGeometry(.04,.043,.03,20),0x2a2c30,m);for(const r of[.014,.026])add(new T.TorusGeometry(r,.0025,5,18).rotateX(Math.PI/2),0x0c0d0f,m.clone().multiply(new T.Matrix4().makeTranslation(0,.0155,0)))}
    add(new T.BoxGeometry(.05,2.25,.085),BAND,new T.Matrix4().makeRotationY(-(302-90)*Math.PI/180).multiply(new T.Matrix4().makeTranslation(R-.002,4.855,0)))
    // 札。Wi-Fiの印だけを形で描く
    for(const [a,v]of signs){wind(new T.PlaneGeometry(.13,.148,5,1),BLUE,a,v);wind(new T.CircleGeometry(.0075,12),0xffffff,a,v-.018,.0035);for(const r of[.02,.034,.048])wind(new T.RingGeometry(r-.0045,r+.0045,14,1,Math.PI*.25,Math.PI*.5),0xffffff,a,v-.018,.0035)}
    for(const a of tags)wind(new T.PlaneGeometry(.05,.1,2,1),0xd8dad8,a,1.09)
    // 首、羽根8枚、白い輪
    lathe([[.03,5.92],[.03,6.36],[.04,6.37],[.04,6.47],[.0001,6.475]],INK,16);lathe([[.0001,6.47],[.044,6.475],[.044,6.6],[.03,6.67],[.0001,6.68]],RING,16)
    for(let k=0;k<8;k++){const a=k*Math.PI/4+.2,s=new T.Shape();s.moveTo(.03,-.034);s.lineTo(.335,-.017);s.lineTo(.335,.017);s.lineTo(.03,.034);add(new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false}).rotateX(-Math.PI/2),RING,new T.Matrix4().makeTranslation(0,6.62,0).multiply(new T.Matrix4().makeRotationY(a)))}
    for(const a of[.75,3.6]){const l=.37;add(new T.CylinderGeometry(.006,.006,l,6).rotateZ(Math.PI/2),RING,new T.Matrix4().makeTranslation(0,6.545,0).multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(l/2,0,0)))}
    lathe([[.338,6.62],[.36,6.55],[.42,6.505],[.5,6.475],[.555,6.455],[.562,6.465],[.555,6.55],[.535,6.66],[.508,6.75],[.485,6.785],[.44,6.8],[.39,6.795],[.35,6.76],[.335,6.7],[.338,6.62]],RING,56)
    for(let k=0;k<56;k++){const a=k*Math.PI/28;add(new T.BoxGeometry(.012,.014,.022),0xcfd1d2,new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(.553,6.452,0)))}
    if(rod)add(new T.CylinderGeometry(.009,.012,.42,8),INK,new T.Matrix4().makeTranslation(0,6.86,0))
    done(group,'白い輪の柱')
    const b=(108-90)*Math.PI/180,e=new T.Mesh(new T.CircleGeometry(.032,18),glow);e.name='白い輪の柱の灯';e.position.set(X+(R+.004)*Math.cos(b),Y+1.255,Z+(R+.004)*Math.sin(b));e.rotation.y=Math.PI/2-b;group.add(e)
    shade(X,Z,R*2,R*2,.5,0,Y+.012,.12);spots.push([X,Z])
  }
  const under=contacts(seats)
  for(const [X,Z,way]of leafSeats){
    const Y=ground(X,Z)||0,{add,done}=kit(X,Y,Z),turn=new T.Matrix4().makeRotationY(-(way-90)*Math.PI/180),box=(hex,u,v,w,a,b,c)=>add(new T.BoxGeometry(a,b,c),hex,turn.clone().multiply(new T.Matrix4().makeTranslation(u,v,w)))
    add(new T.CylinderGeometry(.765,.765,.03,56),0x232528,turn.clone().multiply(new T.Matrix4().makeTranslation(0,.007,0)))
    box(0x17181b,0,.203,0,1.46,.365,.34);for(let k=0;k<4;k++)box(0x4a3636,0,.4025,-.1515+k*.101,1.56,.035,.097)
    // 札の地。字は読めないので付けない
    box(0xe3e6e2,-.2,.235,.171,.17,.1,.002);box(0x3f9a72,-.2,.274,.1722,.17,.022,.002);box(0x7b7f84,-.07,.25,.171,.055,.12,.003);box(0xc2c4c4,.29,.11,.171,.56,.085,.002)
    for(const s of[-1,1]){
      const path=new T.CatmullRomCurve3([[.034,.41],[.034,1],[.034,1.6],[.048,1.78],[.105,1.96],[.215,2.12],[.37,2.235],[.6,2.315],[.72,2.335]].map(([u,v])=>new T.Vector3(u*s,v,0)))
      add(new T.TubeGeometry(path,26,.0325,12),0xa9adb0,turn);for(const u of[.4,.62])box(0x2a2c2f,u*s,u<.5?2.29:2.35,0,.06,.02,.1)
      // 葉: 長い向きに弧を描く1枚の板。峰で幅が広く、外の先へ丸く細る。外側のふちは明るい
      const ridge=new T.CatmullRomCurve3([[.17,2.16],[.25,2.27],[.38,2.36],[.55,2.4],[.75,2.4],[.98,2.35],[1.2,2.25],[1.4,2.13],[1.56,2.02],[1.68,1.93]].map(([u,v])=>new T.Vector3(u,v,0))),L=ridge.getLength(),N=56,M=5
      const sheet=(inset,lift,hex,up)=>{const P=[],Q=[],I=[],r=.14-inset*.6
        for(let i=0;i<=N;i++){const d=inset+(L-2*inset)*(.5-.5*Math.cos(Math.PI*i/N)),t=d/L,c=ridge.getPointAt(t),g=ridge.getTangentAt(t),e=Math.min(d-inset,L-inset-d),h=(t<.3?.24+.1*Math.sin(t/.3*Math.PI/2):.15+.19*(.5+.5*Math.cos((t-.3)/.7*Math.PI)))-inset,y=e<r?h-r+Math.sqrt(Math.max(0,r*r-(r-e)**2)):h
          for(let j=0;j<=M;j++){P.push(s*(c.x-g.y*lift),c.y+g.x*lift,y*(2*j/M-1));Q.push(-g.y*up*s,g.x*up,0)}}
        for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;I.push(...((up>0)===(s>0)?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I);add(g,hex,turn)}
      sheet(0,.004,0xb4babd,1);sheet(0,-.004,0xb4babd,-1);sheet(.04,.0095,0x33383d,1);sheet(.04,-.0095,0x4c5356,-1)
    }
    done(seats,'木の葉の屋根の腰掛け');under(X,Z,1.4,.5,.45,(way-90)*Math.PI/180,Y+.026,.15)
  }
  under.add()
  shade.add()
  return q=>{group.visible=spots.some(([x,z])=>(q.x-x)**2+(q.z-z)**2<230**2);seats.visible=leafSeats.some(([x,z])=>(q.x-x)**2+(q.z-z)**2<160**2)}
}
