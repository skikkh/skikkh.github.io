// 東ゲート西棟（貸出所と郵便局）の前の植え込みのへりに立つ、灰色の設備の箱と、木とコンクリートの台。どちらも3Dに無かった。
// 協会の360度実写132番（立ち位置 474.14,-175.76。貸出所の窓の桟18本から解いた）の高精細の画と、大阪市の2025年の空中写真（箱の白い点、ごみ箱の列の白い帯）で位置を決めた。誤差は約0.4m。
// 細い溝は、132番の真上図、109番、空中写真の3つで同じ線になる。
// 箱の扉の札の字と、台の用途は読み取れないので作っていない。奥行きと色は実写が1地点だけなので推定。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
// [中心X,Z,正面から見て右の向き（ラジアン）,幅,奥行き,高さ]
export const westCabinet=[470.52,-168.02,-2.566,.95,.50,1.76]
export const westTable=[460.22,-173.16,-2.53,1.98,.38,.76]
export const westSlots=[[484.24,-170.05,477.62,-161.90],[477.60,-161.92,479.56,-160.27]]
const rows=[[463.41,-171.42,-2.566,4.1,.45,1],[469.36,-169.12,-2.566,.45,.45,1.2]]
const corners=([x,z,t,w,d],back=0)=>{const c=Math.cos(t),s=Math.sin(t);return [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([p,q])=>{const u=p*w/2,v=q*d/2-back;return [x+u*c-v*s,z+u*s+v*c]})}
export const westFrontBlocks=[westCabinet,westTable].map(q=>({points:corners(q),h:q[5]})).concat(rows.map(q=>({points:corners(q,.23),h:q[5]})))
export function westFront(scene,light,ground){
 const name='東ゲート西棟の前の設備の箱と台'
 if(scene.getObjectByName(name))return
 const group=new T.Group();group.name=name;scene.add(group)
 const P=[],N=[],C=[],I=[],shade=contacts(group),p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color()
 const base=([X,Z,t])=>{const y=ground(X,Z)||0,m=new T.Matrix4().makeTranslation(X,y,Z).multiply(new T.Matrix4().makeRotationY(-t)),r=new T.Matrix3().getNormalMatrix(m)
  // x=右、y=上、z=手前。範囲で渡す。
  return (x0,x1,y0,y1,z0,z1,hex)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),a=g.attributes,at=P.length/3;tone.set(hex).convertLinearToSRGB()
   for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(r).normalize();P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C.push(tone.r,tone.g,tone.b)}
   for(const i of g.index.array)I.push(at+i);g.dispose()}}
 {const [x,z,t,w,d,h]=westCabinet,b=base(westCabinet),a=w/2,f=d/2,G=0xc9cbc9,S=0x7f8280,D=0x4a4d4f
  b(-a-.05,a+.05,-.05,.17,-f-.05,f+.05,0xb9b7b0)
  b(-a+.02,a-.02,.17,.20,-f+.02,f-.02,D)
  b(-a,a,.20,h-.05,-f,f,G);b(-a-.025,a+.025,h-.05,h,-f-.025,f+.03,G)
  // 1枚扉のまわりの細い溝、蝶番、取っ手
  for(const s of [-1,1])b(s*(a-.045)-.003,s*(a-.045)+.003,.25,h-.10,f,f+.002,S)
  for(const y of [.25,h-.10])b(-a+.045,a-.045,y-.003,y+.003,f,f+.002,S)
  for(const y of [.42,.95,1.48])b(a-.040,a-.022,y-.045,y+.045,f,f+.014,S)
  b(-a+.09,-a+.125,.86,1.02,f,f+.012,S);b(-a+.098,-a+.117,.88,1.0,f+.012,f+.022,D)
  shade(x,z,w+.12,d+.12,.42,-t,(ground(x,z)||0)+.004,.12)}
 {const [x,z,t,w,d,h]=westTable,b=base(westTable),a=w/2,f=d/2,K=0xb7a797,W=0x7c4632,L=0x9a5a40,B=0x3a3b3d
  // コンクリートの脚2つ、灰色の天板、赤茶の板の幕と棚の縁
  for(const s of [-1,1])b(Math.min(s*a,s*(a-.19)),Math.max(s*a,s*(a-.19)),-.05,h-.065,-f,f,K)
  b(-a-.03,a+.03,h-.065,h,-f-.03,f+.03,0x6f7170)
  b(-a+.19,a-.19,h-.29,h-.065,f-.055,f-.02,W);b(-a+.19,a-.19,h-.29,h-.065,-f+.02,-f+.055,W)
  for(let i=1;i<5;i++){const u=-a+.19+(w-.38)*i/5;b(u-.002,u+.002,h-.285,h-.07,f-.02,f-.0185,0x54301f)}
  b(-a+.19,a-.19,h-.325,h-.29,f-.05,f-.012,B);for(const s of [-1,1])b(s*(a-.205)-.015,s*(a-.205)+.015,0,h-.29,f-.05,f-.02,L)
  shade(x,z,w+.08,d+.06,.40,-t,(ground(x,z)||0)+.004,.12)}
 // 細い溝（外幅64mm）。蓋の列の東の端から植え床の先まで、そこで折れて広場を渡る溝（light.js）の端へ続く。形はその溝と同じ。
 for(const [x0,z0,x1,z1] of westSlots){const l=Math.hypot(x1-x0,z1-z0),b=base([(x0+x1)/2,(z0+z1)/2,Math.atan2(z1-z0,x1-x0)])
  b(-l/2,l/2,-.02,.0075,-.032,.032,0x7a7879);b(-l/2,l/2,0,.0085,-.0275,.0275,0x454344);for(const s of [-1,1])b(-l/2,l/2,0,.0095,s*.011-.007,s*.011+.007,0x1d1c1d)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeBoundingSphere()
 const m=light.material(17,null,[1,1,1],true);m.vertexColors=true
 const o=new T.Mesh(g,m);o.name='灰色の設備の箱と木の台';group.add(o);shade.add()
}
