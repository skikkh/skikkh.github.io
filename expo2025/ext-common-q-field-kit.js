// アリーナの芝生の設備（共通部品Q）: 白い配電箱3台と小さい箱1つ、投光器3つの柱1本、黒いトイレの横の自動販売機に付く黒い丸と投入口。
// 位置: 協会の実写328番と329番の方位の交点（柱以外は両方の写真に全体が写る）。箱の高さと扉の寸法は328番。
// 箱の色は、前からある配電箱と同じ。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const GREY=0xaaaeb0,SEAM=0x5e6264,DARK=0x272a33,STEEL=0x555454,LABEL=0xe5e6e5,WHITE=0xe8ebed
// 正面の左端と右端（向かって）。奥行きは写真に写らないので空中写真の帯の幅
// 2組目（Q57）は南側の4台。339番の扉の境目5本と327番の裏の両端に最大0.14度。幅は1組目と同じ1.15m、高さは仰角から1.26m。左の小箱2つの奥行きは写真で読めず推定
export const panels=[[-774.5,-426.34,-776.6,-423.6,{}],[-721.53,-385.64,-719.47,-389.75,{n:4,H:1.26,eye:[-712,-374.1],side:[[3.621,0.56,.585,.42],[3.000,0.41,.355,.3]]}]]
export const spotPoles=[[-796.1,-444.2,-1.05]]
// 自動販売機の正面の中心（台ごと）と、正面の向き
export const vendorFaces=[-2.19,-.604,.604,2.19].map(u=>[-812.62-.831*u,-415.25-.556*u,-.981])
export const fieldKitTree=(x,z)=>[...panels.map(([a,b,c,d])=>[(a+c)/2,(b+d)/2]),...spotPoles].some(([a,b])=>Math.abs(a-x)<.45&&Math.abs(b-z)<.45)
export function fieldKit(scene,light,ground){
  const group=new T.Group();group.name='アリーナの配電箱と投光器の柱';scene.add(group)
  let pos=[],nor=[],col=[],idx=[];const p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group)
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
  // u=正面の手前、v=上、w=向かって左
  const frame=(x,z,t)=>{const m=new T.Matrix4().makeTranslation(x,ground(x,z)||0,z).multiply(new T.Matrix4().makeRotationY(-t));return (u,v,w,tip=0)=>m.clone().multiply(new T.Matrix4().makeTranslation(u,v,w)).multiply(new T.Matrix4().makeRotationZ(tip))}
  const box=(f,u,v,w,a,b,c,hex)=>add(new T.BoxGeometry(a,b,c),hex,f(u,v,w))
  for(const [ax,az,bx,bz,{n:N=3,H=1.41,eye=[-782.1,-428.5],side}]of panels){
    const len=Math.hypot(bx-ax,bz-az),t=Math.atan2(-(bx-ax),bz-az)+Math.PI,mx=(ax+bx)/2,mz=(az+bz)/2
    // 正面は、左端から右端へ進む向きの左手側（実写の撮影位置の側）
    const front=(Math.cos(t)*(eye[0]-mx)+Math.sin(t)*(eye[1]-mz))>0?t:t+Math.PI,f=frame(mx,mz,front),D=.55,W=len/N-.012
    for(let k=0;k<N;k++){
      const c=len/N*((N-1)/2-k),d=(u,v,w,a,b,e,h)=>box(f,u,v,c+w,a,b,e,h)
      d(-D/2,.03,0,D-.02,.06,W-.01,SEAM);d(-D/2,(H+.05)/2,0,D,H-.07,W,GREY);d(-D/2+.012,H-.008,0,D+.05,.022,W+.012,GREY)
      // 2枚の扉。間と周りの細い溝、上の札、のぞき窓、取っ手、鍵穴
      d(.001,H/2+.02,0,.004,H-.13,.007,SEAM);d(.001,H-.045,0,.004,.005,W-.03,SEAM);d(.001,.085,0,.004,.005,W-.03,SEAM)
      d(.003,H-.07,W/2-.27,.006,.009,.1,SEAM)
      d(.004,H-.26,W/2-.18,.012,.24,.135,GREY);d(.0085,H-.26,W/2-.18,.006,.215,.11,0x1b1d22)
      for(const s of[-1,1]){d(.004,H-.71,s*.045,.01,.13,.034,GREY);d(.014,H-.71,s*.045,.014,.1,.014,SEAM)}
      add(new T.CylinderGeometry(.016,.016,.008,14).rotateZ(Math.PI/2),SEAM,f(.003,H-.15,c-W/2+.3))
      // 下の換気口のおおい。向かって左の箱は左の扉だけ
      for(const s of k!==(side?3:0)?[1,-1]:[1]){d(.012,.25,s*.28,.028,.32,.44,GREY);d(.027,.092,s*.28,.004,.006,.42,SEAM);d(.027,.12,s*.28,.003,.012,.02,SEAM)}
    }
    if(side)for(const [s,w,h,e]of side){box(f,-e/2,.03,s,e-.03,.06,w-.03,SEAM);box(f,-e/2,(h+.04)/2,s,e,h-.04,w,GREY);box(f,-e/2,h-.008,s,e+.03,.018,w+.02,GREY);if(h>.5){box(f,.003,h-.03,s,.03,.02,.16,DARK);box(f,.004,h-.2,s+w/2-.09,.012,.12,.02,SEAM);box(f,.001,h/2,s,.003,.004,w-.04,GREY)}}
    // 右の小さい箱
    const s=-len/2-.23-.365
    if(!side)box(f,-.32,.035,s,.56,.07,.68,SEAM);if(!side){box(f,-.32,.42,s,.6,.7,.72,GREY);box(f,-.31,.78,s,.64,.025,.74,GREY);box(f,-.012,.735,s,.05,.03,.24,DARK)}
    shade(mx-Math.cos(front)*D/2,mz-Math.sin(front)*D/2,.62,len+.1,.42,-front,(ground(mx,mz)||0)+.004,.1)
  }
  for(const [x,z,t]of spotPoles){
    const f=frame(x,z,t)
    add(new T.CylinderGeometry(.17,.17,.02,24),STEEL,f(0,.01,0));add(new T.CylinderGeometry(.075,.08,1.95,24),STEEL,f(0,.975,0));add(new T.CylinderGeometry(.052,.075,.05,24),STEEL,f(0,1.975,0));add(new T.CylinderGeometry(.045,.052,3.5,20),STEEL,f(0,3.75,0));add(new T.CylinderGeometry(.048,.048,.012,20),STEEL,f(0,5.506,0))
    for(const v of[5.42,5.08,4.74]){box(f,.075,v,0,.09,.03,.03,STEEL);add(new T.CylinderGeometry(.062,.056,.2,20),STEEL,f(.15,v,0,.45));add(new T.CylinderGeometry(.052,.052,.006,20),LABEL,f(.15+.1*Math.sin(.45),v-.1*Math.cos(.45)-.003,0,.45))}
    shade(x,z,.24,.24,.36,0,(ground(x,z)||0)+.004,.06)
  }
  // 自動販売機の下の段の黒い丸、返却口、左の小さい札
  for(const [x,z,t]of vendorFaces){
    const f=frame(x,z,t)
    add(new T.CylinderGeometry(.118,.118,.012,36).rotateZ(Math.PI/2),0x1b1d22,f(.004,.375,.02));add(new T.TorusGeometry(.118,.008,8,36).rotateY(Math.PI/2),SEAM,f(.009,.375,.02))
    box(f,.004,.41,-.42,.012,.09,.055,DARK);box(f,.004,.52,.39,.004,.022,.16,SEAM);box(f,.004,.12,.02,.012,.03,.7,DARK)
  }
  const flush=(kind,gain,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
    const paint=light.material(kind,null,gain,true);paint.vertexColors=true;const m=new T.Mesh(g,paint);m.name=name;group.add(m);pos=[];nor=[];col=[];idx=[]}
  flush(17,[1,1,1],group.name)
  // 自動販売機の間の、同じ高さの細い白い箱。投入口は高さ約1.08m
  for(const u of[-1.39,1.39]){
    const x=-812.62-.831*u,z=-415.25-.556*u,f=frame(x,z,-.981)
    box(f,-.33,.03,0,.56,.06,.33,DARK);box(f,-.33,.955,0,.6,1.77,.365,WHITE);box(f,-.028,1.08,0,.01,.085,.23,SEAM);box(f,-.026,1.08,0,.012,.062,.205,DARK);box(f,-.029,.93,0,.004,.004,.33,SEAM)
  }
  shade(-812.62-.4*.556,-415.25+.4*.831,.8,5.6,.4,.981,(ground(-812.6,-415.2)||0)+.004,.12)
  flush(10,[1.22,1.177,1.143],'間の白い箱');shade.add()
  return q=>{group.visible=(q.x+793)**2+(q.z+428)**2<120**2||(q.x+720)**2+(q.z+388)**2<100**2}
}
