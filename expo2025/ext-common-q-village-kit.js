// 海沿いの村の前の道の、抜けていた設備（共通部品Q、Q61）。位置は協会の実写から、255・256・258〜262番の立ち位置を解き直して出した。
// 木の箱2台: 1台目は271番の車輪3つの床の位置と269・270番の方位（ずれ1度以内）、2台目は255番と258番の方位の交点。幅.6×高さ1.04m。丸い穴20個の面は270番だけに写る。
// 黒い石の腰掛け: 265番と266番の交点。灰色の箱: 255番と256番。貝のような腰掛け: 259・260・262番。進入禁止の札: 259〜261番。
// 低い黒い柱: 255番と256番。投光器2つの柱と足元の灯: 258番の1地点（誤差約0.3m）。夜の光り方は資料が無いので光らせない。
// 色は資料が1種類だけなので、木は給水の棚、黒と灰色は設備の柱と箱、の前からある値をそのまま使う。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const INK=0x1d1f22,LIP=0x272a33,CASE=0x343640,STEEL=0xaaaeb0,SEAM=0x5e6264,CONC=0xa7a6a1,WOOD=0xc08d5e,YELLOW=0xd0a53a,WHITE=0xe5e6e5,RED=0xc4232b
// [X, Z, 穴のある面の方位(度), 黄色い筒を巻いた取っ手の面(穴の面から何枚目か), 上の木の棒 [奥,横]…]
export const carts=[[-685.994,-560.408,61,[],[[-.2,0]]],[-613.145,-638.75,111,[1,2],[[.2,-.15],[.2,.15]]]]
export const stone=[-661.05,-584.45,160],plainBox=[-614.29,-656.08,126],lowPost=[-620.65,-642.82,94],twin=[-631.35,-631.41,287],noEntry=[-631.65,-610.92,299]
// 貝のような腰掛け: 開いた端の背の角と、奥の端の背の角
export const shell=[[-630.85,-617.05],[-628.26,-618.16]]
export function villageKit(scene,light,ground){
  const group=new T.Group();group.name='村の前の設備';scene.add(group)
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group),rad=b=>(b-90)*Math.PI/180
  const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z)
      if(a.color)col.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else col.push(tone.r,tone.g,tone.b)}
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
  // u=正面の向き、w=正面に向かって左が正
  const frame=(x,z,t)=>{const m=new T.Matrix4().makeTranslation(x,ground(x,z)||0,z).multiply(new T.Matrix4().makeRotationY(-t));return (u,v,w,tip=0)=>m.clone().multiply(new T.Matrix4().makeTranslation(u,v,w)).multiply(new T.Matrix4().makeRotationZ(tip))}
  const box=(f,hex,u,v,w,a,b,c,tip)=>add(new T.BoxGeometry(a,b,c),hex,f(u,v,w,tip))
  const rod=(f,hex,u,v,w,r,l,axis,s=12)=>{const g=new T.CylinderGeometry(r,r,l,s);if(axis==='u')g.rotateZ(Math.PI/2);if(axis==='w')g.rotateX(Math.PI/2);add(g,hex,f(u,v,w))}
  const floor=(x,z)=>(ground(x,z)||0)+.004
  const grain=(hex,k)=>new T.Color(hex).multiplyScalar(k).getHex()
  // 点の並び rows[i][j] を面にする。法線は形から
  const sheet=(rows,hex,close)=>{const g=new T.BufferGeometry(),P=[],I=[],w=rows[0].length;for(const r of rows)for(const q of r)P.push(...q)
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<(close?w:w-1);j++){const a=i*w+j,b=i*w+(j+1)%w;I.push(a,b,a+w,b,b+w,a+w)}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
  for(const [x,z,b,sleeve,pegs]of carts){
    const f0=frame(x,z,rad(b)),h=.3,lo=.17,hi=1.0
    for(const u of[-.22,.22])for(const w of[-.22,.22]){rod(f0,INK,u,.033,w,.033,.03,'w',14);box(f0,INK,u,.065,w,.05,.03,.045)}
    box(f0,INK,0,.12,0,.5,.1,.5);box(f0,INK,0,(lo+hi)/2,0,.57,hi-lo,.57)
    box(f0,INK,0,hi+.004,0,.604,.012,.604);box(f0,grain(WOOD,1.05),0,hi+.02,0,.572,.022,.572);box(f0,0x6f5238,0,hi+.0315,0,.572,.001,.003)
    for(let k=0;k<4;k++){
      const f=frame(x,z,rad(b+90*k))
      for(let i=0;i<5;i++)box(f,grain(WOOD,[1,.95,1.04,.97,1.02][(i+k*2)%5]),.293,(lo+hi)/2,-.2312+i*.1156,.014,hi-lo-.012,.1146)
      if(!k){for(let i=0;i<4;i++)for(let j=0;j<5;j++)add(new T.CircleGeometry(.018,16).rotateY(Math.PI/2),0x2a211a,f(.3006,.765-j*.096,-.15+i*.1));continue}
      const y=.9,on=sleeve.includes(k);rod(f,STEEL,.352,y,0,.011,.43,'w',14)
      for(const w of[-.2,.2]){rod(f,STEEL,.326,y,w,.011,.052,'u',12);rod(f,STEEL,.302,y,w,.018,.006,'u',14)}
      if(on)rod(f,YELLOW,.354,y,0,.034,.4,'w',18)
    }
    for(const [u,w]of pegs)add(new T.CylinderGeometry(.013,.015,.13,10).rotateZ(-.25),WOOD,f0(u,hi+.09,w))
    shade(x,z,.6,.6,.5,rad(b),floor(x,z),.09)
  }
  {
    // 磨いた黒い石。東の上の角だけが荒く欠けている
    const [x,z,b]=stone,f=frame(x,z,rad(b)),U=96,V=56,rows=[],C=[],cut=new T.Vector3(.5,.78,-.36).normalize(),hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},ink=new T.Color(INK).convertLinearToSRGB(),raw=new T.Color(0x46484c).convertLinearToSRGB(),pw=(v,e)=>Math.sign(v)*Math.abs(v)**e
    for(let j=0;j<=V;j++){const a=-Math.PI/2+Math.PI*j/V,r=[];for(let i=0;i<=U;i++){const t=2*Math.PI*(i%U)/U,c=pw(Math.cos(a),.72)
      const q=new T.Vector3(.63*c*pw(Math.cos(t),.92),.345+.345*pw(Math.sin(a),.82),.51*c*pw(Math.sin(t),.92));q.y-=.06*Math.max(0,Math.sin(a))*Math.cos(a)*(1+Math.cos(t+.6))
      const d=q.x*cut.x+(q.y-.33)*cut.y+q.z*cut.z-.275;let k=0;if(d>0){k=1;const e=(hash(i%U,j)-.5)*.035+(hash((i%U)>>2,j>>2)-.5)*.045;q.addScaledVector(cut,-d+e)}
      r.push([q.x,Math.max(.004,q.y),q.z]);const o=k?raw:ink;C.push(o.r,o.g,o.b)}rows.push(r)}
    const g=sheet(rows);g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    // 継ぎ目の法線をそろえる
    const N=g.attributes.normal;for(let j=0;j<=V;j++){const a=j*(U+1),e=a+U;n.set(N.getX(a)+N.getX(e),N.getY(a)+N.getY(e),N.getZ(a)+N.getZ(e)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(e,n.x,n.y,n.z)}
    for(let i=0;i<=U;i++){N.setXYZ(i,0,-1,0);if(rows[V][0][1]>.5&&!C[(V*(U+1)+i)*3+1]>.1)N.setXYZ(V*(U+1)+i,0,1,0)}
    if(g.index.count){const I=g.index.array,a=rows[14][0],q=N.getX(14*(U+1))*a[0]+N.getZ(14*(U+1))*a[2];if(q<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}}
    add(g,INK,f(0,0,0));shade(x,z,.68,.5,.6,rad(b),floor(x,z),.34)
  }
  {
    // 扉の継ぎ目が見えない細長い灰色の箱。コンクリートの台つき
    const [x,z,b]=plainBox,f=frame(x,z,rad(b)),d=.35,w=.95
    box(f,CONC,0,.03,0,.82,.14,1.32);box(f,0x8f9396,0,.16,0,d-.02,.12,w-.02);box(f,STEEL,0,.76,0,d,1.08,w);box(f,SEAM,0,1.302,0,d-.006,.006,w-.006);box(f,STEEL,0,1.355,0,d+.012,.1,w+.012)
    for(const s of[-1,1]){box(f,SEAM,s*(d/2+.0005),.76,w/2-.03,.001,1.07,.003);box(f,SEAM,d/2-.03,.76,s*(w/2+.0005),.003,1.07,.001)}
    shade(x,z,.82,1.32,.4,rad(b),floor(x,z),.1)
  }
  {const [x,z,b]=lowPost,f=frame(x,z,rad(b));box(f,LIP,0,.27,0,.132,.58,.132);box(f,STEEL,0,.566,0,.136,.014,.136);shade(x,z,.13,.13,.45,rad(b),floor(x,z),.07)}
  {
    const [x,z,b]=twin,f=frame(x,z,rad(b+180));box(f,INK,0,.44,0,.09,.96,.09);box(f,INK,0,.87,0,.13,.05,.16)
    for(const s of[-1,1]){const g=frame(x,z,rad(b+180)+s*.95),q=(a,c,d,u,v,w)=>add(new T.BoxGeometry(a,c,d),INK,g(u,v,w,-.12))
      rod(f,INK,0,.87,s*.1,.014,.1,'w',10);q(.02,.05,.2,.125,.87,0);for(const w of[-.1,.1])q(.09,.05,.01,.16,.87,w);q(.06,.27,.19,.235,.86,0);q(.012,.255,.175,.27,.856,0);for(let i=-4;i<=4;i++)q(.022,.23,.005,.196,.865,i*.019)}
    const e=frame(x+.19,z-.19,rad(b+180));rod(e,INK,0,.12,0,.012,.26,'v',10);add(new T.CylinderGeometry(.05,.05,.07,18).rotateZ(1.1),INK,e(0,.27,0));box(e,STEEL,0,.345,0,.09,.006,.1);shade(x,z,.09,.09,.45,0,floor(x,z),.06)
  }
  {
    // 車輪付きの台に立つ黒い板。赤い丸に白い横棒。字（日本語と英語）は文字の担当へ依頼し、ここでは板だけ
    const [x,z,b]=noEntry,f=frame(x,z,rad(b))
    for(const u of[-.22,.22])for(const w of[-.22,.22]){rod(f,INK,u,.026,w,.026,.022,'w',14);box(f,LIP,u,.052,w,.04,.016,.036)}
    box(f,CASE,0,.07,0,.55,.02,.55)
    const q=new T.Shape();q.moveTo(-.18,0);q.lineTo(.18,0);q.lineTo(.055,.17);q.lineTo(-.055,.17);add(new T.ExtrudeGeometry(q,{depth:.31,bevelEnabled:false}).translate(0,0,-.155),0x4b5157,f(0,.08,0))
    box(f,INK,0,.87,0,.05,1.24,.29);const disc=(r,hex,k)=>add(new T.CircleGeometry(r,48).rotateY(Math.PI/2),hex,f(k,1.33,0));disc(.12,WHITE,.028);disc(.109,RED,.031);box(f,WHITE,.033,1.33,0,.002,.038,.17)
    shade(x,z,.6,.6,.5,rad(b),floor(x,z),.08)
  }
  {
    // 貝のような腰掛け。背の線に沿って断面を並べる。[長さ, 背の高さ, 背の張り出し, 奥行き]
    const [[x0,z0],[x1,z1]]=shell,l=Math.hypot(x1-x0,z1-z0),u=[(x1-x0)/l,(z1-z0)/l],w=[u[1],-u[0]],y0=ground(x0,z0)||0
    const K=[[0,.5,0,.67],[.22,.64,.08,.7],[.45,.82,.19,.74],[.7,.97,.28,.78],[1,1.06,.33,.8],[1.35,1.08,.35,.82],[1.75,1.03,.32,.82],[2.15,.9,.22,.8],[2.5,.68,.1,.76],[2.82,.47,0,.7]]
    const at=s=>{let i=0;while(i<K.length-2&&s>K[i+1][0])i++;const [a,b]=[K[i],K[i+1]],t=Math.min(1,Math.max(0,(s-a[0])/(b[0]-a[0]))),e=K[Math.max(0,i-1)],c=K[Math.min(K.length-1,i+2)];return [1,2,3].map(j=>.5*(2*a[j]+(b[j]-e[j])*t+(2*e[j]-5*a[j]+4*b[j]-c[j])*t*t+(3*a[j]-e[j]-3*b[j]+c[j])*t*t*t))}
    // 断面。q=背から座の向き、y=高さ。下の背側から外側、上、座、前へ一周する
    const section=s=>{const [C,o,W]=at(s),seat=.42,top=Math.max(C,seat+.03),L=Math.min(1,(top-seat)/.4),e=Math.min(.08,(top-seat)*.5),wave=.012*Math.sin(s*9.4)*L,out=-o-wave
      const c=[[.05,0],[0,.04],[out*.35-.01,seat*.45],[out*.8-.01,seat+(top-seat)*.35],[out,top-e*.9],[out+.02,top-e*.2],[out+.065,top],[out+.115,top-e*.25],[out+.16,top-e],[.2+(out*.45-.1)*L,seat+(top-seat)*(.2+.22*L)],[.25+(out*.1-.05)*L,seat+.005+.025*L],[.3,seat],[W*.62,seat+.005],[W-.1,seat+.012],[W-.03,seat-.005],[W,seat-.05],[W-.005,seat*.5],[W-.03,.05],[W-.08,0]]
      const q=new T.CatmullRomCurve3(c.map(([a,b])=>new T.Vector3(a,Math.max(0,b),0)),false,'centripetal').getPoints(54);return q.map(v=>[v.x,Math.max(0,v.y)])}
    const put=(s,[q,y])=>[x0+u[0]*s+w[0]*q,y0+y,z0+u[1]*s+w[1]*q],one=new T.Matrix4(),GREY=0xaaaeb0
    const S=[];for(let i=0;i<=56;i++)S.push(l*i/56);const rows=S.map(s=>section(s).map(q=>put(s,q)))
    const face=(g,out)=>{const a=g.attributes,I=g.index.array;n.fromBufferAttribute(a.normal,out[0]);if(n.dot(out[1])<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}for(let i=0;i<a.normal.count;i++)a.normal.setXYZ(i,-a.normal.getX(i),-a.normal.getY(i),-a.normal.getZ(i))}return g}
    add(face(sheet(rows,GREY),[28*55+36,new T.Vector3(0,1,0)]),GREY,one)
    // 端の口。外の縁と、5cm内側の暗い奥
    const E=section(0),mx=E.reduce((a,q)=>a+q[0],0)/E.length,my=.23,inner=E.map(([a,b])=>{const d=Math.hypot(a-mx,b-my),k=Math.max(.2,1-.055/Math.max(.06,d));return [mx+(a-mx)*k,my+(b-my)*k]}),end=new T.Vector3(-u[0],0,-u[1])
    add(face(sheet([E.map(q=>put(0,q)),inner.map(q=>put(0,q))],GREY,true),[3,end]),GREY,one)
    add(sheet([inner.map(q=>put(0,q)),inner.map(q=>put(.3,q))],GREY,true),0x3a3c3f,one)
    const fan=(c,s,hex,dir)=>{const g=new T.BufferGeometry(),P=[...put(s,[mx,my])],I=[];for(const q of c)P.push(...put(s,q));for(let i=1;i<=c.length;i++)I.push(0,i,i%c.length+1);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(face(g,[0,dir]),hex,one)}
    fan(inner,.3,0x17191c,end);fan(section(l),l,GREY,end.clone().negate())
    shade((x0+x1)/2+w[0]*.33,(z0+z1)/2+w[1]*.33,l,.8,.5,Math.atan2(u[1],u[0]),floor(x0,z0),.14)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
  const paint=light.material(17,null,[1,1,1],true);paint.vertexColors=true
  const m=new T.Mesh(g,paint);m.name='村の前の設備';group.add(m);shade.add()
  return q=>{group.visible=(q.x+645)**2+(q.z+605)**2+q.y**2<190**2}
}
