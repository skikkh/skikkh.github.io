// ウォータープラザマーケットプレイス西の棟の西の裏。アスファルトの管理用通路、縁石、コンクリートの台、壁ぎわの設備。
// 位置は大阪市の2025年の空中写真（1画素約0.33m。誤差は約0.5m）。
// 箱の向き、高さ、板の割り付け、壁の縦の管は、協会の360度実写583（リングの下、夕方）を、棟の北西の角の方位に合わせて読んだ。
// 空中写真にだけ写る青い覆い、丸い白い物、リングぎわの灰色の箱2つは置いていない。
import * as T from './lib/three.module.min.js'
// 西の壁に沿った座標。s は北から南、d は壁から外（西）。
const at=(s,d)=>[-282+.372*s-.928*d,95.4+.928*s+.372*d]
const arc=(r,z)=>[-Math.sqrt(r*r-z*z),z]
const zs=[98,102,106,110,114,118,122,126,130]
const asphalt=[[-281.3,97.4],[-269.6,126.6],[-272.6,129.8],...zs.slice().reverse().map(z=>arc(308,z)),[-287.4,98.2]]
const pad=[at(28.9,.35),at(33.1,.5),at(33.0,4.2),at(29.6,4.5)]
const kerb=[[-284.6,102],...[106,110,114,118,122,126,130].map(z=>arc(302.3,z))]
export function back84(scene,light,ground){
 const root=new T.Group();root.name='ウォータープラザマーケットプレイス西の裏';scene.add(root)
 const spot='base*=.89+tile*.237;'
 const make=(tint,code)=>{const m=light.material(5,null,tint);if(code){if(!m.fragmentShader.includes(spot))throw Error('84棟の裏の材質');m.fragmentShader=m.fragmentShader.replace(spot,code)}return m}
 const mesh=(name,P,N,U,J,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);const o=new T.Mesh(g,m);o.name=name;root.add(o)}
 const floor=(name,ring,y,m,order)=>{const P=[],N=[],U=[],J=[]
  for(const [x,z]of ring){P.push(x,ground(x,z)+y,z);N.push(0,1,0);U.push(.3,.3)}
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[a,b,c].map(i=>ring[i]),up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1]);J.push(a,...(up>0?[b,c]:[c,b]))}
  m.polygonOffset=true;m.polygonOffsetFactor=-order;m.polygonOffsetUnits=-6*order;mesh(name,P,N,U,J,m)}
 floor('棟の裏のアスファルト',asphalt,.010,make([.353,.370,.384],`{float w=1.-smoothstep(2.,14.,dist);base*=1.+w*.24*(texture2D(grain,P.xz*2.95).g-.5)+.14*(texture2D(grain,P.xz*.0587).r-.5);}`),3)
 floor('棟の裏のコンクリートの台',pad,.016,make([.47,.47,.462],`{base*=1.+.12*(texture2D(grain,P.xz*.11).r-.5)+.08*(texture2D(grain,P.xz*1.7).g-.5);}`),4)
 // 箱。面ごとの幅と高さを UV に1/10で入れ、板の目地を描く。
 const sets={cabinet:[],unit:[],dark:[],duct:[],kerb:[]}
 const M=(s,d,y,turn=0)=>{const [x,z]=at(s,d);return new T.Matrix4().makeRotationY(Math.atan2(.372,.928)+turn).setPosition(x,ground(x,z)+y,z)}
 const box=(set,m,w,h,l)=>{const g=new T.BoxGeometry(w,h,l),u=g.attributes.uv,n=g.attributes.normal
  for(let i=0;i<u.count;i++){const ax=Math.abs(n.getX(i))>.5?l:w,ay=Math.abs(n.getY(i))>.5?l:h;u.setXY(i,u.getX(i)*ax*.1,u.getY(i)*ay*.1)}
  const q=g.toNonIndexed();q.applyMatrix4(m);sets[set].push(q)}
 // 南の大きな箱。上の面は空中写真の2.2×5.4m、高さ2.3m、正面は縦2列×横3段の板。
 box('dark',M(15.7,2.5,.06),2.1,.12,5.3);box('cabinet',M(15.7,2.5,1.21),2.2,2.18,5.4);box('unit',M(15.7,2.5,2.315),2.26,.03,5.46)
 // 北の室外機の列。上端は実写で1.2m。1台ごとの正確な境は読めないため、列の長さを等分した。
 for(let i=0;i<5;i++){const s=2.4+i*1.32
  box('dark',M(s,1.45,.05),.70,.10,1.0);box('unit',M(s,1.45,.65),.80,1.10,1.10)
  for(let k=0;k<7;k++)box('dark',M(s,1.86,.36+k*.105),.012,.035,.86)}
 // 細長い白い箱（高さは推定）
 box('unit',M(10.65,2.5,.59),.62,1.22,3.5)
 // 車路の端に並ぶ白い箱と、上に暗い丸い口の並ぶ機器（高さは推定）
 box('unit',M(24.25,2.5,.83),1.15,1.70,4.4);box('unit',M(25.9,1.3,.68),.95,1.40,6.3)
 for(const s of[24,25.1,26.2,28.5]){const g=new T.CylinderGeometry(.30,.30,.06,16).toNonIndexed();g.applyMatrix4(M(s,1.3,1.41));for(let i=0,u=g.attributes.uv;i<u.count;i++)u.setXY(i,.3,.3);sets.dark.push(g)}
 // 壁の白い縦の管（高さ3.0〜5.6m。上の端は柱に隠れて見えない）
 box('duct',M(17.8,.34,4.3),.62,2.6,1.15);for(let k=0;k<9;k++)box('duct',M(17.8,.36,3.15+k*.285),.70,.05,1.23)
 // 縁石。幅15cm、高さ12cm。
 for(let i=1;i<kerb.length;i++){const [a,b]=[kerb[i-1],kerb[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  box('kerb',new T.Matrix4().makeRotationY(Math.atan2(b[0]-a[0],b[1]-a[1])).setPosition(x,ground(x,z)+.055,z),.15,.13,l+.02)}
 const seam=(u,v)=>`{vec2 q=U*10./vec2(${u},${v}),a=max(fwidth(q),vec2(.003));vec2 e=(1.-smoothstep(vec2(.007),vec2(.009)+a,abs(fract(q+.5)-.5)))*min(vec2(1.),vec2(.018)/a);
    base*=1.+.10*(texture2D(grain,P.xz*.31+P.y*.17).r-.5);base*=1.-.42*max(e.x,e.y);gloss=.10;}`
 for(const [k,name,tint,code]of[
  ['cabinet','板張りの設備の箱',[.60,.60,.585],seam('1.1','.727')],['unit','室外機',[.62,.63,.63],null],['dark','機器の暗い口と台',[.12,.122,.125],null],
  ['duct','壁の縦の管',[.62,.63,.63],null],['kerb','裏の縁石',[.60,.60,.585],seam('.6','9.')]]){
  const L=sets[k],n=L.reduce((a,g)=>a+g.attributes.position.count,0),p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2);let o=0
  for(const g of L){p.set(g.attributes.position.array,o*3);q.set(g.attributes.normal.array,o*3);u.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(u,2))
  const m=new T.Mesh(g,make(tint,code));m.name='84棟の裏の'+name;root.add(m)}
 return root
}
