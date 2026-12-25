// 10月8日の受付と通用門の内側。受付の位置は既設の立入禁止の掲示(u=8.31m)を物差しに、
// 内側の柵と二つ目の門は7月10日の写真から求めた。柵の終端は写真の外なので±0.5m程度の推定。
import * as T from './lib/three.module.min.js'
import {world} from './hall-l04-parts.js'
const zinc=0x9aa0a4,foot=0xa9a7a7,blue=0x1d2756,frame=0xd9dbdc,red=0xc02420,black=0x1b1b1d
export const tent={u:[8.85,11.30],d:[2.84,4.28]}
export const cones=[[8.95,4.62],[10.18,4.55],[10.92,5.12],[12.12,4.45],[11.80,3.05]]
const bars=[[[7.75,4.92],[8.95,4.62]],[[8.95,4.62],[10.92,5.12]],[[10.92,5.12],[12.75,5.05]],[[10.18,4.55],[12.12,4.45]],[[12.12,4.45],[13.6,4.4]],[[11.80,3.05],[13.6,3.0]]]
export const obstacles=[[[9.10,3.58],[10.95,3.58],.55],[[8.85,2.84],[11.30,2.84],.36],[[8.85,2.84],[8.85,4.28],.24],[[11.30,2.84],[11.30,4.28],.24],...cones.map(c=>[c,[c[0]+.001,c[1]],.36]),...bars.map(([a,b])=>[a,b,.24])]
const fences=[[[4.42,2.50],[4.42,-1.30]],[[7.76,2.50],[7.76,-1.30]],[[4.42,-1.30],[5.44,-1.30]],[[6.86,-1.30],[7.76,-1.30]]]
function awning(p){
 const [a,b]=tent.u,[c,d]=tent.d,e=2.12,l=1.90,top=2.62
 for(const u of [a,b])for(const z of [c,d]){p.beam([u,0,z],[u,e,z],.032,.032,frame,0,[1,0,0],true);p.block([u-.05,0,z-.05],[u+.05,.008,z+.05],black,0,'f')}
 const m=[(a+b)/2,(c+d)/2],A=[[a-.05,c-.05],[b+.05,c-.05],[b+.05,d+.05],[a-.05,d+.05]],v=[[m[0]-.24,m[1]-.15],[m[0]+.24,m[1]-.15],[m[0]+.24,m[1]+.15],[m[0]-.24,m[1]+.15]]
 for(let i=0;i<4;i++){
  const j=(i+1)%4,at=(q,y)=>[q[0],y,q[1]]
  // 布は中央でわずかに弛む
  const mid=(q,w)=>[(q[0]*.5+w[0]*.5),(e+top)/2-.035,(q[1]*.5+w[1]*.5)]
  p.face([at(A[i],e),at(A[j],e),mid(A[j],v[j]),mid(A[i],v[i])],blue);p.face([mid(A[i],v[i]),mid(A[j],v[j]),at(v[j],top-.03),at(v[i],top-.03)],blue)
  p.face([at(A[i],l),at(A[j],l),at(A[j],e),at(A[i],e)],0x111a40)
  p.face([at(v[i].map((q,k)=>q*1.0+(q-m[k])*.22),top-.045),at(v[j].map((q,k)=>q+(q-m[k])*.22),top-.045),[m[0],top+.05,m[1]]],blue)
  // 伸縮する斜め材
  for(let k=0;k<4;k++){const s=(k)/4,t=(k+1)/4,f=(x,y)=>[A[i][0]+(A[j][0]-A[i][0])*x,y,A[i][1]+(A[j][1]-A[i][1])*x];p.beam(f(s,k%2?1.95:2.09),f(t,k%2?2.09:1.95),.012,.022,frame);p.beam(f(s,k%2?2.09:1.95),f(t,k%2?1.95:2.09),.012,.022,frame)}
  p.beam([A[i][0],e-.02,A[i][1]],[v[i][0],top-.06,v[i][1]],.02,.02,frame)
 }
 // 奥の銀色の幕。上端は横材に留め、下は少し余る。
 const n=12;for(let i=0;i<n;i++){const x=k=>a+.03+(b-a-.06)*k/n,z=k=>c+.045+.022*Math.sin(k*2.1);p.face([[x(i),.06,z(i)+.02],[x(i+1),.06,z(i+1)+.02],[x(i+1),1.90,c+.03],[x(i),1.90,c+.03]],0x9b9da0)}
}
function desk(p){
 const [a,b,c,d]=[9.12,10.92,3.36,3.81]
 p.block([a,.69,c],[b,.72,d],0xb8bbbd);p.block([a+.03,.36,d-.05],[b-.03,.68,d-.03],0x8d9194)
 for(let i=1;i<8;i++)p.beam([a+.03,.36+i*.04,d-.027],[b-.03,.36+i*.04,d-.027],.004,.008,0x7b7f83,0)
 for(const u of [a+.12,b-.12]){p.beam([u,.05,(c+d)/2],[u,.69,(c+d)/2],.035,.05,0x6f7478,0,[0,0,1]);p.beam([u,.06,c+.02],[u,.06,d-.02],.035,.035,0x6f7478);for(const z of [c+.04,d-.04])p.tube([u-.014,.028,z],[u+.014,.028,z],.028,black,0,10)}
 for(const u of [9.55,10.22,10.78]){ // 受付側の黒い折畳み椅子
  const z=3.12;for(const s of [-.2,.2]){p.tube([u+s,.01,z-.2],[u+s,.79,z-.16],.01,0x85898c,0,7);p.tube([u+s,.01,z+.2],[u+s,.43,z-.12],.01,0x85898c,0,7)}
  p.block([u-.2,.42,z-.16],[u+.2,.445,z+.2],0x20242c);p.block([u-.2,.54,z-.19],[u+.2,.79,z-.17],0x20242c)
 }
}
function cone(p,[u,d],bands){
 p.block([u-.19,0,d-.19],[u+.19,.035,d+.19],black,0,'f')
 const r=y=>.135-.105*(y-.035)/.665
 // 帯の白は写真で見える二段。人形の絵は描かず、地色のままにする。
 let y=.035;for(const [h,k] of bands?[[.13,red],[.055,0xe6e6e4],[.13,red],[.055,0xe6e6e4],[.13,red],[.05,0xe6e6e4],[.115,red]]:[[.665,red]]){p.tube([u,y,d],[u,y+h,d],r(y),k,0,18,r(y+h),false);y+=h}
 p.tube([u,.70,d],[u,.735,d],.031,red,0,14,.022);p.tube([u,.60,d],[u,.632,d],.048,black,0,14)
}
function rod(p,a,b){
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.11),at=t=>[a[0]+(b[0]-a[0])*t,.612-.035*Math.sin(Math.PI*t),a[1]+(b[1]-a[1])*t]
 for(let i=0;i<n;i++)p.tube(at(i/n),at((i+1)/n),.017,[red,0xf0f0ee,0x2756ae,0xf0f0ee][i%4],0,8,.017,false)
}
function post(p,[u,d],h=1.862,lean=0){
 p.block([u-.23,-.02,d-.23],[u+.23,.071,d+.23],foot,0,'f');p.tube([u,.06,d],[u,h,d],.03,zinc,0,10)
 for(const y of [.24,.58,1.13,1.47,1.79])p.tube([u,y,d],[u,y+.02,d],.037,0x6b7278,0,10)
 if(lean)p.tube([u,h-.02,d],[u+lean*.205,h+.46,d],.026,zinc,0,10);else p.tube([u,h-.02,d],[u,h+.46,d],.026,zinc,0,10)
}
// 既設の柵の金網と同じ材質を使う。細線を画素幅で積分する処理も共通。
function mesh(meshes,light,sheets){
 const source=meshes.find(m=>m.name==='027 見学通路の金網と上の三線')
 if(!source)return null
 const xyz=[],attr=[]
 for(const [a,b,lo,hi,kind] of sheets){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])
  for(const [t,y] of [[0,lo],[1,lo],[1,hi],[0,lo],[1,hi],[0,hi]]){xyz.push(...world(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y));attr.push(l*t,y,kind)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(attr,3));g.computeBoundingSphere()
 const mat=source.material.clone();mat.uniforms.night=light.uniforms.night;mat.uniforms.after=light.uniforms.after
 const m=new T.Mesh(g,mat),item={m,mat,cutout:new T.MeshBasicMaterial({visible:false})}
 m.name='L04 通用門の内側の金網';m.userData.group=24
 light.cutouts?.push(item)
 return {mesh:m,release(){const i=light.cutouts?.indexOf(item)??-1;if(i>=0)light.cutouts.splice(i,1);item.cutout.dispose()}}
}
export function reception(p,meshes,light){
 awning(p);desk(p);cones.forEach((c,i)=>cone(p,c,i<2||i===4));for(const [a,b] of bars)rod(p,a,b)
 const sheets=[]
 // 開けた通用門の扉。元の丁番側を軸に内側へ90度開く。
 const h=[5.50,2.56],e=[5.50,1.50]
 for(const d of [h[1],e[1]])p.beam([h[0],.046,d],[h[0],1.91,d],.066,.066,0x60676f,0,[1,0,0],true)
 for(const y of [.215,.733,1.165,1.82,1.927])p.beam([h[0],y,h[1]],[h[0],y,e[1]],.068,.047,0x60676f,0)
 p.block([5.44,.921,1.52],[5.50,1.004,1.73],0x343a45);sheets.push([h,e,.233,1.917,0])
 for(const [a,b] of fences){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.9)),q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  for(let i=0;i<=n;i++){const c=q(i/n);if(i===0&&c[1]>2.4)continue;post(p,c)}
  for(const y of [.135,1.838])p.beam([a[0],y,a[1]],[b[0],y,b[1]],.021,.021,0x60676f,0)
  sheets.push([a,b,.135,1.838,0],[a,b,1.905,2.343,1])
 }
 // 二つ目の門の太い門柱と敷居
 for(const u of [5.44,6.86]){p.beam([u,0,-1.30],[u,2.38,-1.30],.13,.13,zinc,0,[1,0,0],true);p.block([u-.1,2.38,-1.4],[u+.1,2.405,-1.2],foot)}
 p.block([5.2,-.02,-1.62],[7.1,.02,-.98],foot,0,'f')
 return mesh(meshes,light,sheets)
}
