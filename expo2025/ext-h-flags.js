// フランス館の前の旗2枚と灯具・足元。カタール館とUAE館の旗竿と旗。青白赤の輪の立体は、館の近景に既にあるので作らない。
// 根拠: 協会の360度実写の高精細 171・172（フランス館）、588・590（UAE館）、592・594・598（カタール館）と、昼（曇り）の歩行動画 uNu5mdEniTg。
// 旗竿の位置は2〜3地点の視線の交点（誤差約0.7m）。フランス館の竿2本は既にある物を使い、布と灯具と足元だけを足す。
// 推定: カタール館の竿の高さは、上端がリングの梁に隠れるため、UAE館の竿（11.2m）と同じとした。
import * as T from './lib/three.module.min.js'
import {poleCloths} from './pavilion-cloth.js'
const EU=[234.1,-15],FR=[235.7,-11.9],QA=[288.6,63],AE=[280,94],US=[208.91,-50.34],CH=[163.6,147]
export function flagPolesBlocked(x,z){
 if(Math.hypot(x-CH[0],z-CH[1])<.32)return true
 if(x<233||x>290||z<-17||z>95)return false
 for(const [a,b] of [EU,FR,QA,AE])if(Math.hypot(x-a,z-b)<.32)return true
 return false
}
function solid(){
 const P=[],C=[],J=[]
 const face=(l,c)=>{const i=P.length/3;for(const p of l){P.push(...p);C.push(...c)}for(let k=2;k<l.length;k++)J.push(i,i+k-1,i+k)}
 const lathe=(x,z,rings,c,k=20)=>{for(let r=1;r<rings.length;r++)for(let i=0;i<k;i++){const p=(j,[R,y])=>[x+R*Math.cos(j*2*Math.PI/k),y,z+R*Math.sin(j*2*Math.PI/k)];face([p(i,rings[r-1]),p(i+1,rings[r-1]),p(i+1,rings[r]),p(i,rings[r])],c)}}
 const tube=(a,b,r,c,k=10)=>{const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),L=D.length();D.normalize();const U=new T.Vector3(0,1,0);if(Math.abs(D.y)>.9)U.set(1,0,0);U.cross(D).normalize();const V=D.clone().cross(U),p=(i,t)=>{const w=i*2*Math.PI/k;return [0,1,2].map(m=>{const g='xyz'[m];return A[g]+D[g]*L*t+(U[g]*Math.cos(w)+V[g]*Math.sin(w))*r})}
  for(let i=0;i<k;i++)face([p(i,0),p(i+1,0),p(i+1,1),p(i,1)],c);for(const t of [0,1])face(Array.from({length:k},(_,i)=>p(i,t)),c)}
 const mesh=(mat,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;return m}
 return {lathe,tube,mesh}
}
export function pavilionFlags(scene,light,ground){
 const root=new T.Group();root.name='中央南東の旗と旗竿';scene.add(root)
 const g=(x,z)=>Math.max(0,ground(x,z)||0),s=solid(),iron=[.115,.108,.102],dark=[.055,.055,.06],white=[.84,.84,.84]
 // フランス館の竿の足元と、高さ2.4mの灯具4つ
 for(const [x,z] of [EU,FR]){
  const h=g(x,z);s.lathe(x,z,[[.225,h],[.225,h+.165],[.20,h+.195],[.10,h+.205]],iron)
  s.lathe(x,z,[[.105,h+2.36],[.125,h+2.36],[.125,h+2.44],[.105,h+2.44]],dark)
  for(let i=0;i<4;i++){const a=.785+i*Math.PI/2,c=Math.cos(a),d=Math.sin(a);s.tube([x+.1*c,h+2.4,z+.1*d],[x+.24*c,h+2.4,z+.24*d],.022,dark,6);s.tube([x+.27*c-.05*d,h+2.33,z+.27*d+.05*c],[x+.29*c-.05*d,h+2.5,z+.29*d+.05*c],.075,dark,12)}
 }
 // 白い旗竿。上が細く、頂に球
 for(const [x,z] of [QA,AE]){const h=g(x,z);s.lathe(x,z,[[.16,h],[.16,h+.03],[.075,h+.05],[.07,h+5],[.045,h+11.05],[.02,h+11.07],[.07,h+11.13],[.07,h+11.19],[.0,h+11.25]],white,14)}
 // スイス館の竿。磨いた鋼の地色で、頂に球。30と13の視線の交点に立ち、高さは8.2m
 {const [x,z]=CH,h=g(x,z),steel=[.58,.585,.59];s.lathe(x,z,[[.17,h],[.17,h+.02],[.058,h+.03],[.05,h+8.02],[.0,h+8.03]],steel,14)
  s.lathe(x,z,[[.03,h+8.0],[.075,h+8.05],[.088,h+8.11],[.075,h+8.17],[.0,h+8.2]],steel,14)}
 const mat=light.material(9,null,[1,1,1],true);mat.side=T.DoubleSide
 root.add(s.mesh(mat,'フランス館の竿の灯具と白い旗竿'))
 const at=([x,z],y)=>[x,g(x,z)+y,z]
 root.add(poleCloths(light,'フランス館・カタール館・UAE館・アメリカ館・スイス館の旗',[
  ['fr',...at(FR,10.45),2.6,-2.9,.5,1.6],['eu',...at(EU,10.5),2.6,-2.9,.5,1.6],
  ['qa',...at(QA,11),1.8,-2.3,1.1,2.2],['ae',...at(AE,11),2.,-1.8,.9,1.7],
  // アメリカ館の竿は既にある。173の高精細では、風のない日に南へ垂れている
  ['ch-square',...at(CH,7.5),1.85,.85,.45,1.35],
  ['us',...at(US,12.05),1.9,-.35,1.25,1.7]]))
}
