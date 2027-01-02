// トルコ館の波板の屋根、入口の上の波板、赤い梁の細い筋交い。離れて見る時も近くで見る時も同じ形を使う。
// 形はリングの上から撮った来場者2人の写真（晴れと曇り）から測った。屋根の波は50cmごと、棟の帯の継ぎ目は約3mごと。
// 波の高さ16cm、棟へ向かう勾配1.5%、入口の上の波の高さ8cmは写真からの近似。横の面の筋交いは曇りの1枚で読める所だけ。
import * as T from './lib/three.module.min.js'
// 棟5の座標。sは幅の向き、dは正面から奥の向き、yは高さ
const at=(s,y,d)=>[6.95+s*.99400-d*.10962,y,-296.04+s*.10940+d*.99397]
const WIDE=13.73,LONG=36.22,BASE=7.725,HIGH=.16,metal=[.79,.84,.845],dark=[.016,.015,.019],red=[.80,.12,.137],cream=[.92,.875,.755]
export function turkeyRoof(scene,light){
 const P=[],C=[]
 const quad=(q,c)=>{for(const i of[0,1,2,0,2,3]){P.push(...at(...q[i]));C.push(...c)}}
 const tri=(q,c)=>{for(const p of q){P.push(...at(...p));C.push(...c)}}
 const lift=s=>.015*Math.min(s,WIDE-s),mid=WIDE/2
 // 波の断面。谷が広く、山は狭い
 const wave=[[0,0],[.215,0],[.335,HIGH],[.385,HIGH],[.5,0]],n=Math.floor(LONG/.5)
 for(let k=0;k<n;k++){
  const o=.11+k*.5
  for(let i=0;i<4;i++){
   const [a,h]=wave[i],[b,g]=wave[i+1]
   for(const [s,e]of[[0,mid],[mid,WIDE]])quad([[s,BASE+h+lift(s),o+a],[e,BASE+h+lift(e),o+a],[e,BASE+g+lift(e),o+b],[s,BASE+g+lift(s),o+b]],metal)
  }
  // 軒先の山の下をふさぐ黒い板と、棟の帯の下の面戸
  for(const s of[.03,WIDE-.03])quad([[s,BASE,o+.215],[s,BASE,o+.5],[s,BASE+HIGH-.006,o+.385],[s,BASE+HIGH-.006,o+.335]],dark)
  for(const s of[mid-.21,mid+.21])quad([[s,BASE+lift(s),o-.115],[s,BASE+lift(s),o+.335],[s,BASE+HIGH+lift(s),o+.335],[s,BASE+HIGH+lift(s),o-.115]],metal.map(v=>v*.62))
 }
 // 棟の帯。約3mごとの継ぎ目
 const cap=(s)=>BASE+HIGH+lift(mid)+.020-(Math.abs(s-mid)>.2?.03:0)
 for(let a=0,b=1.4;a<LONG;a=b,b=Math.min(LONG,b+3.0)){
  for(const [s,e]of[[mid-.27,mid-.12],[mid-.12,mid+.12],[mid+.12,mid+.27]])quad([[s,cap(s),a+.006],[e,cap(e),a+.006],[e,cap(e),b-.006],[s,cap(s),b-.006]],metal)
  if(b<LONG)quad([[mid-.275,cap(0)+.012,b-.03],[mid+.275,cap(0)+.012,b-.03],[mid+.275,cap(0)+.012,b+.03],[mid-.275,cap(0)+.012,b+.03]],metal.map(v=>v*.70))
 }
 // 短い辺の見切りと、その下の黒い幕板
 for(const [d,o]of[[0,-.02],[LONG,.02]]){
  const w=d?-.13:.13
  for(const [s,e]of[[0,mid],[mid,WIDE]]){
   quad([[s,BASE+HIGH+lift(s),d+o],[e,BASE+HIGH+lift(e),d+o],[e,BASE+HIGH+lift(e),d+w],[s,BASE+HIGH+lift(s),d+w]],metal)
   quad([[s,BASE+HIGH-.05+lift(s),d+o*1.2],[e,BASE+HIGH-.05+lift(e),d+o*1.2],[e,BASE+HIGH+lift(e),d+o*1.2],[s,BASE+HIGH+lift(s),d+o*1.2]],metal)
   quad([[s,7.30,d+o],[e,7.30,d+o],[e,BASE+HIGH-.05+lift(e),d+o],[s,BASE+HIGH-.05+lift(s),d+o]],dark)
  }
 }
 // 入口の上の生成り色の波板。山は20cmごと。壁の手前65cmに、黒いすき間の継ぎ目
 for(const [f,g,y]of[[-2.40,-.68,3.678],[-.62,-.02,3.700]])for(let k=0,s=3.25;s<10.45;k++,s+=.2){
  const q=[[0,0],[.075,0],[.10,.07],[.175,.07],[.2,0]]
  for(let i=0;i<4;i++)quad([[s+q[i][0],y+q[i][1],f],[s+q[i+1][0],y+q[i+1][1],f],[s+q[i+1][0],y+q[i+1][1],g],[s+q[i][0],y+q[i][1],g]],cream)
  for(const d of[f+.004,g-.004])quad([[s+.075,y,d],[s+.2,y,d],[s+.175,y+.066,d],[s+.10,y+.066,d]],dark)
 }
 quad([[3.2,3.676,-.70],[10.53,3.676,-.70],[10.53,3.676,-.60],[3.2,3.676,-.60]],dark)
 quad([[3.2,3.668,-2.44],[10.53,3.668,-2.44],[10.53,3.668,0],[3.2,3.668,0]],dark) // 裏は黒い（協会の360度実写485番）
 // 筋交い。梁の壁側の端から、隣の梁の外側の端へ張った細い丸鋼
 const rod=(a,b)=>{
  const u=b.map((v,i)=>v-a[i]),l=Math.hypot(...u),r=.011,x=[-u[2]/l*r,0,u[0]/l*r]
  const ring=[x,[0,r,0],x.map(v=>-v),[0,-r,0]]
  for(let i=0;i<4;i++){const p=ring[i],q=ring[(i+1)%4],m=(e,w)=>e.map((v,j)=>v+w[j]);quad([m(a,p),m(b,p),m(b,q),m(a,q)],red)}
 }
 const plate=(s,d,e,g)=>tri([[s,7.316,d],[s+e,7.316,d],[s,7.316,d+g]],red)
 for(const [h,out]of[[8.66,[6.86,10.46]],[5.07,[3.27,6.86]]])for(const o of out){rod([h,7.24,-.06],[o,7.24,-2.42]);plate(h,-.03,Math.sign(o-h)*.16,-.16)}
 for(const [w,o]of[[WIDE+.05,14.86],[-.05,-1.13]])for(const [h,g]of[[1.94,.14],[1.94,3.74],[5.54,3.74]])rod([w,7.24,h],[o,7.24,g])
 // 赤い梁。離れて見る軽い形には無いので、近い形の梁を5mm覆う大きさで立てる
 const beam=(s,e,d,f)=>{const y=7.165,h=7.315;quad([[s,h,d],[e,h,d],[e,h,f],[s,h,f]],red);quad([[s,y,d],[e,y,d],[e,y,f],[s,y,f]],red);quad([[s,y,d],[s,y,f],[s,h,f],[s,h,d]],red);quad([[e,y,d],[e,y,f],[e,h,f],[e,h,d]],red);quad([[s,y,d],[e,y,d],[e,h,d],[s,h,d]],red);quad([[s,y,f],[e,y,f],[e,h,f],[s,h,f]],red)}
 for(const s of[.57,3.27,5.07,6.86,8.66,10.46,13.16])beam(s-.075,s+.075,-2.50,.02)
 for(const [a,b]of[[13.70,14.91],[-1.18,.03]])for(const d of[.14,1.94,3.74,5.54,10.93,12.73,14.52])beam(a,b,d-.075,d+.075)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true),stop='if(any(isnan(result))';m.side=T.DoubleSide
 // 屋根の上には灯りが無いので、夜は空の色だけにする（turkeyRoofNight）
 m.fragmentShader=m.fragmentShader.replace(stop,'if(P.y>7.6)result*=mix(vec3(1.),vec3(.13,.145,.21),power); // turkeyRoofNight\n   '+stop)
 const mesh=new T.Mesh(g,m);mesh.name='トルコ館・波板の屋根と筋交い';mesh.castShadow=mesh.receiveShadow=true;mesh.updateMatrixWorld(true);mesh.matrixAutoUpdate=false;scene.add(mesh)
}
