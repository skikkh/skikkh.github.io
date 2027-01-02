// 西ゲート広場の木の柱の日よけ3組と、芝の広場の縁の長椅子4台。3Dに無かった。
// 位置と向きは大阪市の2025年の空中写真（布の四隅）。963-0の柱8本の像と、この寸法で逆算した立ち位置の差は2画素以内。962-1の柱5本は0.2画素以内。
// 3組目（-406.3,-158.4）は空中写真の布だけで置いた。形は同じ緑・白・緑の組と同じと推定。
// 高さは963-0の足元と頭の画素から: 柱2.5m、布の縁2.15m、腰掛け0.45m。布の色は曇り（962・963）と日中の空中写真の両方で紺・深緑・生成り。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {benchField} from './ext-common-p-bench.js'
const deg=Math.PI/180
const turn=(x,z,a)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return (u,v)=>[x+u*c-v*s,z+u*s+v*c]}
const NAVY=[0x1d3a80,0x162c63,0x2a4d9c],GREEN=[0x1f4a45,0x17383a,0x2c5f57],CREAM=[0xe9e2d0,0xd9d0ba,0xf4efe2]
// [中心X, 中心Z, 長手の向き（度）, 1連の長さ, 奥行き, 布3枚の色]
export const pergolas=[
 [-393.2,-203.2,8.5,2.9,2.7,[NAVY,NAVY,NAVY]],
 [-420.55,-181.15,24,2.9,2.65,[GREEN,CREAM,GREEN]],
 [-406.3,-158.4,93.5,2.9,2.65,[GREEN,CREAM,GREEN]]]
const H=2.5,P=.13
// 長椅子。962-1で両端の脚の足元を床へ戻した位置。緑の日よけの中の2台は963-0から。
const ends=[[-376.68,-202.51,-378.2,-202.07],[-380.05,-201.6,-381.68,-201.6],[-383.21,-201.64,-384.82,-202.01],[-386.03,-201.36,-387.64,-201.86],[-417.75,-179.96,-419.3,-180.65],[-422.1,-180.85,-423.45,-182.05]]
export const seats=ends.map(([a,b,c,d])=>[(a+c)/2,(b+d)/2,Math.atan2(d-b,c-a),'K'])
// 低い腰掛けの並び [始点u,v,終点u,v]（連の長さと奥行きを単位）。両端の辺と、長い辺の両端の連。中央の連は出入り口。
const rails=[[-1.5,-.5,-1.5,.5],[1.5,-.5,1.5,.5],[-1.5,-.5,-.5,-.5],[.5,-.5,1.5,-.5],[-1.5,.5,-.5,.5],[.5,.5,1.5,.5]]
const quad=(at,u,v,p,q)=>[[-p,-q],[p,-q],[p,q],[-p,q]].map(([a,b])=>at(u+a,v+b))
export const pergolaBlocks=[
 ...pergolas.flatMap(([x,z,a,L,W])=>{const at=turn(x,z,a);return [
  ...[-1,1].flatMap(s=>[0,1,2,3].map(i=>({points:quad(at,(i-1.5)*L,s*W/2,.1,.1),h:H}))),
  ...rails.map(([p,q,r,s])=>({points:quad(at,(p+r)/2*L,(q+s)/2*W,p===r?.13:L/2,p===r?W/2:.13),h:.45}))]}),
 ...seats.map(([x,z,t])=>({points:quad(turn(x,z,t/deg),0,0,.89,.23),h:.45}))]
const rand=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)}
export function pergolaShades(scene,light,ground){
 const sets=pergolas.map(([x,z,a,L,W,cloth],k)=>{
  const y=ground(x,z),at=turn(x,z,a),wood=[0xcdb29e,0xc0a491,0xd6bdaa]
  const kit=workbench(scene,light,'木の柱の日よけ'+(k+1),x,z,8,ground)
  const beam=(p,q,y0,y1,w,i)=>kit.strip(at(...p),at(...q),y+y0,y+y1,w,wood[i%3],'横木')
  for(const s of [-1,1])for(let i=0;i<4;i++){const [X,Z]=at((i-1.5)*L,s*W/2);kit.box(X,y+H/2,Z,P,H,P,a*deg,wood[(i+s+1)%3],'柱木')}
  // 頭の少し下を回る桁と、柱どうしを奥行きに結ぶ梁
  for(const s of [-1,1])for(let i=0;i<3;i++)beam([(i-1.5)*L+P/2,s*W/2],[(i-.5)*L-P/2,s*W/2],2.3,2.4,.045,i+1)
  for(let i=0;i<4;i++)beam([(i-1.5)*L,-W/2+P/2],[(i-1.5)*L,W/2-P/2],2.3,2.4,.045,i)
  // 四隅の柱の斜めの支え
  const brace=(u,v,du,dv)=>{const A=at(u+du*.06,v+dv*.06),B=at(u+du*.42,v+dv*.42);kit.pipe([A[0],y+1.93,A[1]],[B[0],y+2.31,B[1]],.036,wood[1],'普通',4)}
  for(const p of [-1,1])for(const q of [-1,1]){brace(p*1.5*L,q*W/2,-p,0);brace(p*1.5*L,q*W/2,0,-q)}
  // 低い腰掛け: 横長の板と短い角の脚
  rails.forEach(([p,q,r,s],i)=>{
   const end=p===r,A=[p*L,q*W],B=[r*L,s*W],l=end?W:L,m=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],o=P/2/l
   for(const d of [-.066,.066])beam(end?[A[0]+d,m(o)[1]]:[m(o)[0],A[1]+d],end?[B[0]+d,m(1-o)[1]]:[m(1-o)[0],B[1]+d],.33,.45,.127,i+(d>0?1:0))
   for(const t of [.075,.5,.925]){const [X,Z]=at(...m(t));kit.box(X,y+.165,Z,.13,.33,.13,a*deg,wood[(i+2)%3],'柱木')}
  })
  // 切れ込みの入った網の布。葉の形の切れ端を並べ、すき間から光が抜ける。中央が垂れる。
  const sag=(u,v)=>2.15-.2*(1-(2*u)**2)*(1-(2*v)**2)
  cloth.forEach((ink,b)=>{
   const nu=30,nv=27,l=L-.24,w=W-.24,P3=[[],[],[]],F=[[],[],[]]
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const id=(k*3+b)*1000+i*nv+j;if(rand(id)<.07)continue
    const c=Math.min(2,Math.floor(rand(id+.37)*3)),u=(i+.5)/nu-.5,v=(j+.5)/nv-.5,e=rand(id+.61)*Math.PI,r=.064+.024*rand(id+.83),t=(rand(id+.19)-.5)*.055
    const at2=(p,q,h)=>{const U=u*l+p*Math.cos(e)-q*Math.sin(e),V=v*w+p*Math.sin(e)+q*Math.cos(e),[X,Z]=at((b-1)*L+U,V);return [X,y+sag(u,v)+h,Z]}
    const o=P3[c].length
    P3[c].push(at2(-r,0,t),at2(0,-r*.72,-.012),at2(r,0,-t),at2(0,r*.72,.012))
    F[c].push(o,o+2,o+1,o,o+3,o+2)
    // 裏の面。描く向きを逆にした同じ形。
    P3[c].push(at2(-r,0,t-.002),at2(0,-r*.72,-.014),at2(r,0,-t-.002),at2(0,r*.72,.01))
    F[c].push(o+4,o+5,o+6,o+4,o+6,o+7)
   }
   P3.forEach((p,c)=>p.length&&kit.surface(p,F[c],ink[c]))
   // 四隅のひも
   for(const p of [-1,1])for(const q of [-1,1]){const A=at((b-1)*L+p*(l/2-.02),q*(w/2-.02)),B=at((b-1)*L+p*(L/2-.05),q*(W/2-.05));kit.pipe([A[0],y+2.14,A[1]],[B[0],y+2.2,B[1]],.004,0x2b2d2e,'普通',4)}
  })
  const set=kit.end(),c=Math.cos(a*deg).toFixed(4),e=Math.sin(a*deg).toFixed(4)
  // 日に焼けた杉の角材。長手に流れる木目、節、縦の割れ。柱は上下、横木は部材の向きに沿う。
  for(const m of set.group.children)if(m.name.endsWith('木')){
   const post=m.name==='柱木'
   m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;',`
    vec2 flat2=vec2(P.x*${c}+P.z*${e},P.z*${c}-P.x*${e});
    float cross2=abs(n.x*${c}+n.z*${e});
    vec2 lay2=${post?'vec2(cross2>.7?flat2.y:flat2.x,P.y)':'(fract(flat2.x*.001)>=0.&&abs(n.y)>.7?vec2(flat2.y,flat2.x):vec2(P.y,cross2>.7?flat2.y:flat2.x))'};
    float px2=max(fwidth(lay2.x),.0002),close2=1.-smoothstep(.002,.012,px2);
    float ring2=noise2(vec2(lay2.x*95.,lay2.y*1.7))+.5*noise2(vec2(lay2.x*240.,lay2.y*3.1));
    float check2=smoothstep(.80,.93,noise2(vec2(lay2.x*62.,lay2.y*.9+7.)));
    vec2 k2=lay2*vec2(9.,1.9);vec2 id2=floor(k2);float knot2=1.-smoothstep(.010,.019,length((fract(k2)-.5-.3*(vec2(noise2(id2*3.7),noise2(id2*5.3+9.))-.5))/vec2(9.,1.9)*vec2(1.,.72)));
    knot2*=step(.72,noise2(id2*7.9+3.));
    base*=1.+close2*(.20*(ring2-.75)-.34*check2-.36*knot2);`)
   if(!m.material.fragmentShader.includes('ring2'))throw Error('木目の差し込み先がありません')
  }
  return set
 })
 const near=benchField(scene,light,'芝の広場と日よけの長椅子',seats,ground)
 return {update(p){for(const s of sets)s.update(p);near(p)}}
}
