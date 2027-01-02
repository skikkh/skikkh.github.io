// ネパール館の中庭の丸屋根。会期中は、なめらかな白い半球で、縁に赤い房が回り、頂に四角い板と短い飾りが載る。
// 協会の360度実写 RU-in23（747。リングの上、秋の夕方）と、2025年10月6日10時の動画 vpPcCDuBP5g の95〜132秒が一致した。
// 元の3Dは近づくまで、会期前に撮られた空中写真と同じ、白い皮の無い骨組みを見せていた。近い形（nepal-visit.js）の外皮と同じ曲線で、遠くから見える皮を足す。
import * as T from './lib/three.module.min.js'
const X=229.5135,Z=-171.9298
const profile=[[3.352,3.623],[4.014,3.56],[4.692,3.37],[5.337,3.035],[5.92,2.57],[6.39,1.99],[6.72,1.34],[6.92,.66],[6.963,.354],[6.975,0]]
export function nepalDome(scene,ring,light){
 // 骨組みの三角形（frn_15417d27）。近い形が同じ範囲を同じ条件で畳むので、先に畳んでも食い違わない。
 const old=ring.find(m=>m.userData.group===101&&m.userData.label==='signs')?.geometry
 if(old?.index?.array&&old.index.count===46251*3){
  const p=old.attributes.position,i=old.index.array
  for(let k=25367*3;k<26219*3;k+=3){
   if(Math.hypot(p.getX(i[k])-X,p.getZ(i[k])-Z)>3.68)continue
   const low=Math.min(p.getY(i[k]),p.getY(i[k+1]),p.getY(i[k+2]))
   if(low>3.3&&low<6.94)i[k+1]=i[k+2]=i[k]
  }
  old.index.needsUpdate=true
 }
 const P=[],C=[],J=[],N=40
 const row=(r,y,k)=>{const s=P.length/3;for(let i=0;i<=N;i++){const a=2*Math.PI*i/N;P.push(X+r*Math.cos(a),y,Z+r*Math.sin(a));C.push(...k)}return s}
 const join=(a,b)=>{for(let i=0;i<N;i++)J.push(a+i,b+i,a+i+1,a+i+1,b+i,b+i+1)}
 const white=[.95,.943,.915],red=[.80,.13,.17]
 // 近い形の皮より2cm内側。近づいたときは近い形が覆う。
 let last=-1
 for(const [y,r] of profile){const q=row(Math.max(0,r-.02),y-.012,white);if(last>=0)join(last,q);last=q}
 join(row(3.585,3.225,red),row(3.585,3.352,red))
 // 頂の板と飾り
 const s=P.length/3
 for(const y of [6.985,7.03])for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(X+.42*u,y,Z+.42*v);C.push(.86,.87,.87)}
 for(let i=0;i<4;i++){const a=s+i,b=s+(i+1)%4;J.push(a,a+4,b,b,a+4,b+4)}
 J.push(s+4,s+6,s+5,s+4,s+7,s+6)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='ネパール館の白い丸屋根（遠景）';scene.add(m)
}
