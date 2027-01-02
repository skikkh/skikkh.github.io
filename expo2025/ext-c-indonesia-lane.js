// インドネシア館とオーストラリア館の間の道。低木の列、木の低い縁、低い灯りの柱、白い縁石と目地。
// 位置: 低木の列は大阪市の2025年の空中写真の濃い緑の線、幅と並びは読売テレビの動画（2025年10月6日10時ごろ、471〜480秒、晴れ）。丈は協会の360度実写528（曇り）で約2m。誤差は約0.4m。
// 色: 低木は芝より明るく黄みのある緑（動画と、360度実写528の両方）。縁石は淡い灰色（空中写真と動画）。舗装は広場と同じ色なので、会場共通の地面のまま。
// u は道に沿って南へのm、v はインドネシア館側が正。v=0 はオーストラリア館側の土色の舗装との境。
import * as T from './lib/three.module.min.js'
import {plainFloor} from './ext-c-uzbek-front.js'
import {workbench} from './facility-kit.js'
const line=[[-141,-261.1],[-136.8,-252.1],[-121.7,-221.4],[-116.5,-209.7]]
const steps=line.slice(1).map((p,i)=>Math.hypot(p[0]-line[i][0],p[1]-line[i][1]))
export const LENGTH=steps.reduce((a,b)=>a+b)
export function at(u,v){
 let i=0;while(i<steps.length-1&&u>steps[i])u-=steps[i++]
 const [x,z]=line[i],k=[(line[i+1][0]-x)/steps[i],(line[i+1][1]-z)/steps[i]]
 return [x+k[0]*u-k[1]*v,z+k[1]*u+k[0]*v]
}
export const pave=[.590,.595,.610],joint=[.405,.410,.425],soil=[.200,.170,.140]
export const hedge={from:.12,to:1.22,start:.6,end:LENGTH-.8}
// 帯 [vの始まり, vの終わり, 色, 高さ]
export const bands=[[0,1.38,soil,.020],[1.38,1.54,pave,.024],[2.72,2.77,joint,.022]]
export const lamps={v:1.62,top:.62,at:Array.from({length:6},(_,i)=>4+i*9)}
// 低木の列は通り抜けられない。
export function hedgeBlocked(x,z){
 if(x< -144||x> -114||z< -263||z> -208)return false
 let far=0
 for(let i=0;i<steps.length;i++){
  const [p,q]=line[i],k=[(line[i+1][0]-p)/steps[i],(line[i+1][1]-q)/steps[i]],u=(x-p)*k[0]+(z-q)*k[1],v=(z-q)*k[0]-(x-p)*k[1]
  if(u>=0&&u<=steps[i]&&far+u>hedge.start-.2&&far+u<hedge.end+.2&&v>hedge.from-.15&&v<1.5)return true
  far+=steps[i]
 }
 return false
}
function dice(s){return()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296}}
// 行は [X, Z, 広がり, 丈, 向き]
export function shrubs(){
 const r=dice(9137),out=[]
 for(const [v,shift] of [[.42,0],[.92,.26]])for(let u=hedge.start+shift;u<hedge.end;u+=.52){
  const s=u+(r()-.5)*.24,w=v+(r()-.5)*.2,tall=1.62+.24*Math.sin(s*.9)*Math.cos(s*.37+1)+.42*r()
  out.push([...at(s,w),.85+.3*r(),tall,r()*6.283,Math.floor(r()*3)])
 }
 return out
}
// 低木1株（丈1m分の比）。根元から分かれた枝に、細長い葉が互い違いに付く。葉1枚は三角2枚。
export function bush(seed){
 const r=dice(seed),P=[],N=[],C=[],tones=[[.40,.52,.23],[.50,.61,.31],[.58,.66,.40]]
 for(let i=0;i<11;i++){
  const a=i*2.39996+r()*.6,c=Math.cos(a),s=Math.sin(a),lean=.10+.30*r(),top=.68+.32*r(),x=.07*c,z=.07*s
  const on=t=>[x+c*lean*t**1.4,top*t,z+s*lean*t**1.4]
  for(let k=0;k<26;k++){
   const t=.16+.84*(k+r()*.8)/26,o=on(Math.min(1,t)),b=a+k*2.4+r(),e=Math.cos(b),f=Math.sin(b),l=.12+.10*r(),w=.020+.012*r(),rise=(.10+.25*r())*l
   const tone=tones[Math.floor(r()*3)],g=(.45+.6*Math.min(1,o[1]+.25*Math.hypot(o[0],o[2])))*(.85+.3*r())
   const m=[o[0]+e*l*.5,o[1]+rise,o[2]+f*l*.5],tip=[o[0]+e*l,o[1]+rise*.6,o[2]+f*l],L=[m[0]-f*w,m[1],m[2]+e*w],R=[m[0]+f*w,m[1],m[2]-e*w]
   for(const q of [o,L,R,L,tip,R]){P.push(...q);N.push(e*.35,.85,f*.35);C.push(...tone.map(v=>v*g))}
  }
  const q=.006,A=on(0),B=on(.55),D=on(.95)
  for(const [u,v]of [[A,B],[B,D]])for(const k of [[u[0]-s*q,u[1],u[2]+c*q],[u[0]+s*q,u[1],u[2]-c*q],[v[0],v[1],v[2]]]){P.push(...k);N.push(c*.8,.5,s*.8);C.push(.26,.20,.13)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 return g
}
export function indonesiaLane(scene,light,ground){
 const P=[],U=[],C=[],J=[],n=20
 for(const [a,b,tone,y]of bands){
  const from=P.length/3
  for(let i=0;i<=n;i++)for(const v of [a,b]){const [x,z]=at(LENGTH*i/n,v);P.push(x,ground(x,z)+y,z);U.push(11+x*.001,z);C.push(...tone)}
  for(let i=0;i<n;i++){const k=from+i*2;for(const t of [[k,k+1,k+2],[k+1,k+3,k+2]]){const [p,r,s]=t.map(m=>[P[m*3],P[m*3+2]]),up=(r[1]-p[1])*(s[0]-p[0])-(r[0]-p[0])*(s[1]-p[1]);J.push(...(up>0?t:[t[0],t[2],t[1]]))}}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=plainFloor(light);m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-18
 const floor=new T.Mesh(g,m);floor.name='インドネシア館とオーストラリア館の間の舗装';scene.add(floor)
 const [X,Z]=at(LENGTH/2,1),kit=workbench(scene,light,'インドネシア館の脇の低い縁と灯り',X,Z,34,ground)
 for(let i=0;i<n;i++){const a=at(LENGTH*i/n,1.32),b=at(LENGTH*(i+1)/n,1.32),y=ground(...a);kit.strip(a,b,y,y+.30,.05,0x6a5442,'普通',true)}
 for(const u of lamps.at){
  const [x,z]=at(u,lamps.v),y=ground(x,z)
  kit.pipe([x,y,z],[x,y+lamps.top,z],.055,0xb9babd,'普通',12);kit.pipe([x,y+lamps.top,z],[x,y+lamps.top+.03,z],.062,0x4a4d50,'普通',12)
 }
 const mid=[X,0,Z],leaf=light.material(5,null,[1,1,1],true),far=new T.LOD(),rows=shrubs();leaf.side=T.DoubleSide
 const near=new T.Group(),M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),o=new T.Vector3(),size=new T.Vector3()
 for(const kind of [0,1,2]){
  const list=rows.filter(p=>p[5]===kind),mesh=new T.InstancedMesh(bush(8123+kind*17),leaf,list.length)
  list.forEach(([x,z,w,h,a],i)=>mesh.setMatrixAt(i,M.compose(o.set(x-X,ground(x,z)-.03,z-Z),q.setFromAxisAngle(up,a),size.set(w,h,w))))
  mesh.computeBoundingSphere();mesh.name='インドネシア館の脇の低木の列';near.add(mesh)
 }
 far.position.set(...mid);far.addLevel(near,0);far.addLevel(new T.Object3D(),160);far.name='インドネシア館の脇の低木';scene.add(far)
 return kit.end()
}
