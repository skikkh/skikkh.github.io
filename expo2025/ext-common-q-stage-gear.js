// 西の催事場（ポップアップステージ）の前の設備: 緑の設備の箱とコンクリートの台、霧の出る送風機、緑のホースの巻き取り器（共通部品Q）。
// 位置と寸法は協会の360度実写717番と716番の足元の角から（2台目の送風機は717番の方位とも0.6度で合う）。立ち位置はリングの柱4本と灯の柱4本で解き直した値 (-331.13,-73.3)、向き280.4度。
// 色は実写1種類だけが根拠（未確認）。写る写真がこの1枚なので、見えない裏側は表と同じ無地にした。通行の判定には入れない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const GREEN=0x12552f,EDGE=0x0e4426,CONC=0xb9b8b2,GREY=0x84898d,DARK=0x24272b,BLACK=0x17191d,STEEL=0x9ba1a4,HOSE=0x1fae62,LIME=0xa9cf2a,WHITE=0xd9dad8
const PAVE=.031   // 緑と白の舗装の厚み
export const cabinet=[-332.7,-76.9,-1.293],fans=[[-333.3,-76.03,-2.72],[-339.74,-108.25,.85],[-348.86,-111.78,1.75]],reels=[[-332.87,-76.27,-1.293,.75,0xa9cf2a],[-327.75,-95.6,-1.22,.04,0x1f8f55]],caps=[[-332.906,-75.849],[-327.57,-96.03]]
// EXPOメッセ「WASSE」の壁の前の大きな黒い送風機。718と719の方位の交点。向き=風の出る方（東から南へ）
export const blackFan=[-354.09,-24.92,.349]
export function stageGear(scene,light,ground){
  const group=new T.Group();group.name='西の催事場の前の設備';scene.add(group)
  const pos=[],nor=[],col=[],tone=new T.Color(),v=new T.Vector3(),m=new T.Matrix4(),frame=new T.Matrix4(),shade=contacts(group)
  const at=(x,z,a)=>{const y=(ground(x,z)||0)+PAVE;frame.makeRotationY(-a).setPosition(x,y,z);return y}
  const add=(g,hex,x=0,y=0,z=0,t)=>{
    m.makeTranslation(x,y,z);if(t)m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...t)));m.premultiply(frame)
    const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal,r=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(r).normalize();nor.push(v.x,v.y,v.z);col.push(tone.r,tone.g,tone.b)}
  }
  const box=(w,h,d,c,x,y,z,t)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,t),rod=(r,h,c,x,y,z,t,s=18,top=r)=>add(new T.CylinderGeometry(top,r,h,s),c,x,y,z,t)
  const pipe=(pts,r,c,n=24)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7),c)
  const Q=Math.PI/2
  {
    // 局所の+x=列の向き（北）、-xの面に計器の箱
    const [x,z,a]=cabinet,y=at(x,z,a)
    box(.88,.27,.5,CONC,0,.115,0);box(.69,1.4,.33,GREEN,0,.95,-.01);box(.73,.045,.37,GREEN,0,1.65,-.01);box(.728,.004,.368,EDGE,0,1.626,-.01)
    box(.09,.4,.33,GREEN,-.385,.56,-.01);box(.1,.02,.35,GREEN,-.39,.77,-.01)
    for(const s of [-1,1]){box(.002,1.3,.004,EDGE,s*.345,.95,-.01);add(new T.TorusGeometry(.024,.006,7,18),GREEN,s*.27,1.7,-.01)}
    // 広い面は両開きの扉の合わせ目だけ
    for(const s of [-1,1])box(.004,1.32,.002,EDGE,0,.95,-.01+s*.1655)
    shade(x,z,.88,.5,.5,-a,y+.003,.2)
  }
  for(const [x,z,a,]of fans){
    // 局所の+x=風の出る向き
    const y=at(x,z,a)
    add(new T.LatheGeometry([[0,.12],[.2,.12],[.245,.16],[.255,.27],[.245,.38],[.19,.47],[.1,.53],[.045,.545],[0,.545]].map(p=>new T.Vector2(...p)),28),GREY)
    box(.42,.03,.44,DARK,0,.105,0);add(new T.TorusGeometry(.265,.011,7,30,Math.PI).rotateX(Q),BLACK,0,.4,0,[0,Q,0])
    for(const s of [-1,1]){add(new T.TorusGeometry(.095,.028,9,22),BLACK,-.12,.123,s*.27);rod(.07,.03,DARK,-.12,.123,s*.27,[Q,0,0]);rod(.035,.03,BLACK,.19,.035,s*.17,[Q,0,0])}
    rod(.024,.5,STEEL,0,.79,0);rod(.034,.06,DARK,0,.93,0);rod(.011,.17,STEEL,-.02,.95,.09,[Q,0,.1]);rod(.017,.09,BLACK,-.02,.95,.2,[Q,0,.1])
    // 黒い胴と前後の細い網
    const h=1.36;add(new T.CylinderGeometry(.29,.29,.24,36,1,true),BLACK,0,h,0,[0,0,Q]);add(new T.CylinderGeometry(.283,.283,.24,36,1,true).scale(-1,1,1),DARK,0,h,0,[0,0,Q])
    for(const s of [-1,1]){add(new T.TorusGeometry(.29,.009,7,36).rotateY(Q),BLACK,s*.12,h,0);for(const r of [.07,.125,.18,.235])add(new T.TorusGeometry(r,.0026,5,30).rotateY(Q),DARK,s*.125,h,0);for(let i=0;i<12;i++)box(.004,.57,.004,DARK,s*.123,h,0,[i*Math.PI/12,0,0])}
    for(const k of [1,-1])add(new T.CircleGeometry(.284,36).rotateY(k*Q),0x141619,.105,h,0)   // 前の細かい網。実写では向こうがほとんど透けない
    for(const [r,c,o]of [[.17,0x3b4146,.108],[.1,0x565c61,.111]])add(new T.CircleGeometry(r,30).rotateY(Q),c,o,h,0)
    rod(.075,.17,GREY,-.07,h,0,[0,0,Q],22);rod(.05,.04,DARK,.04,h,0,[0,0,Q]);for(let i=0;i<3;i++){const k=i*Math.PI*2/3;box(.01,.2,.12,DARK,.045,h+Math.cos(k)*.15,Math.sin(k)*.15,[k,.35,0])}
    box(.05,.1,.09,GREY,-.14,h-.1,.05);box(.004,.07,.06,0x9a6a24,-.167,h-.1,.05)
    box(.03,.3,.03,BLACK,0,1.06,0);pipe([[-.03,.98,.02],[-.09,.86,.05],[-.06,.7,.03],[-.09,.5,.08]],.005,BLACK);pipe([[-.05,1.05,.1],[-.13,.95,.14],[-.03,.88,.04]],.005,BLACK)
    shade(x,z,.46,.5,.5,-a,y+.003,.2)
  }
  for(const [x,z,a,tilt,tip]of reels){
    // 緑の散水の巻き取り器。丸い台、八角の胴、口、上の縁の銀の留め2本。tilt=局所の+xへの傾き
    const y=at(x,z,a),c=Math.cos(tilt),k=Math.sin(tilt),up=(h,o=0)=>[k*h+c*o,.028+c*h-k*o+k*.05,0],put=(g,hex,h,o=0,w=0)=>{const q=up(h,o);add(g,hex,q[0],q[1],w,[0,0,-tilt])}
    rod(.122,.03,GREEN,0,.015,0,null,24,.116)
    put(new T.CylinderGeometry(.1,.112,.17,8),0x123c2b,.085);put(new T.CylinderGeometry(.074,.1,.05,8),0x123c2b,.195)
    for(let i=0;i<8;i++){const t=(i+.5)*Math.PI/4;put(new T.BoxGeometry(.006,.17,.012).translate(.105,0,0).rotateY(t),0x0c2a1e,.085)}
    for(const i of [-1,1])put(new T.BoxGeometry(.05,.006,.012),0xc9ced0,.203,i*.062)
    put(new T.CylinderGeometry(.009,.034,.075,18),tip,.255);put(new T.CylinderGeometry(.04,.042,.02,18),tip,.215)
    if(tilt>.3){const q=up(.27,.05);pipe([[q[0]-.03,q[1]-.02,-.04],[q[0]+.06,q[1]+.05,-.06],[q[0]+.12,q[1]+.12,-.07]],.004,BLACK,8)}
    shade(x,z,.23,.23,.45,-a,y+.003,.12)
  }
  {
    // 送風機の水槽から巻き取り器へのホース2本。右=ring側から見た右、手前=ring側
    frame.identity();const [fx,fz]=fans[0],g=(ground(fx,fz)||0)+PAVE,[c,d]=reels[0],at2=(r,n,h)=>[fx+.78*r+.62*n,g+h,fz-.62*r+.78*n]
    pipe([at2(.1,.14,.46),at2(.2,.16,.4),at2(.26,.18,.27),at2(.25,.21,.12),at2(.14,.26,.045),at2(0,.27,.06)],.0115,HOSE,40)
    pipe([at2(-.04,.27,.05),at2(.08,.28,.12),at2(.22,.27,.2),at2(.33,.21,.215),[c-.07,g+.17,d+.06]],.0115,HOSE,36)
    // 床の白い丸い小蓋。横に小さなつまみ
    for(const [x,z]of caps){const f=(ground(x,z)||0)+PAVE;rod(.056,.004,WHITE,x,f+.007,z,null,26);rod(.046,.0045,0xc3cfda,x,f+.0078,z,null,26);rod(.016,.004,WHITE,x+.05,f+.007,z-.035,null,12)}
  }
  {
    const [x,z,a]=blackFan,y=at(x,z,a)-PAVE;frame.makeRotationY(-a).setPosition(x,y,z)
    box(1.02,.05,.52,BLACK,0,.2,0);for(const i of [-1,1])for(const k of [-1,1])rod(.085,.05,0x101114,i*.42,.085,k*.24,[Q,0,0],20)
    rod(.25,.72,0x23262a,.24,.585,0,null,30);rod(.2,.04,BLACK,.24,.965,0,null,30);box(.46,.98,.5,BLACK,-.25,.715,0)
    rod(.035,.12,BLACK,-.16,1.24,0);const h=1.615
    add(new T.CylinderGeometry(.335,.335,.53,40,1,true),BLACK,-.14,h,0,[0,0,Q]);add(new T.CylinderGeometry(.325,.325,.53,40,1,true).scale(-1,1,1),0x0e0f11,-.14,h,0,[0,0,Q])
    for(const k of [-1,1])add(new T.TorusGeometry(.33,.012,8,40).rotateY(Q),0x101114,-.14+k*.265,h,0)
    add(new T.CircleGeometry(.326,36).rotateY(Q),0x141619,.1,h,0);add(new T.CircleGeometry(.326,36).rotateY(-Q),0x141619,-.38,h,0);add(new T.CircleGeometry(.17,30).rotateY(Q),0x565c61,.104,h,0)
    box(.05,.06,.08,STEEL,.47,.93,.02)
    shade(x,z,1.05,.56,.5,-a,y+.003,.2)
  }
  const geo=new T.BufferGeometry();for(const [k,a]of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const body=new T.Mesh(geo,paint);body.name='緑の箱と送風機';group.add(body);shade.add()
  return p=>{group.visible=(p.x+338)**2+(p.z+75)**2<120**2&&p.y<60}
}
