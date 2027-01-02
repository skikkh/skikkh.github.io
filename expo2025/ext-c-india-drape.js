// インド館（C17、32群）のインドネシア館側の側面の幕と、屋上の骨組み。
// 元の形は、柱の間の布の裾が高さ3.6mの弧で終わり、柱だけが地面に立っていた。
// 実物は、柱の間ごとに布が二枚に分かれ、柱の足元まで三角に垂れて、間に黒い壁の三角が見える。
// 根拠: 歩行動画（読売テレビ、2025-10-06、10時ごろ）の474〜484秒。布の色と柱の位置は元の値のまま変えていない。
// 開口の頂点の高さ3.9mと、奥への入り込み0.55mは、柱の高さとの比で読んだ値（±0.4m）。裏の面と反対側の1間は資料が無く、元のまま。
import {register,coat} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
const X=-161.69934845,Z=-216.758606,C=.8825245,S=.47026643
const at=(u,y,v)=>[X+u*C+v*S,y,Z-u*S+v*C]
export const drapePosts=[-21.595,-16.195,-10.795,-5.395,.005,5.405,10.805,16.205,21.595]
export const APEX=3.9,TOP=8.36,DEEP=.55,FACE=11.235
const mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
// f=正面側の柱、b=奥側の柱。布は f の柱から谷線まで（前の布）と、b の柱から谷線まで（奥の布）。
export function drapeAt(f,b,y,q,back,crease=1){
 const mid=(f+b)/2,k=(y-APEX)/(TOP-APEX)
 // 谷線は奥側の柱の上端から開口の頂点へ下り、そこから先はそれぞれの柱の足元へ、わずかに反って下りる。
 const low=Math.pow(Math.max(0,y)/APEX,1.12)
 const v1=back?(k>=0?mix(mid,b,k):mix(b,mid,low)):(k>=0?mix(mid,b,k):mix(f,mid,low))
 const v0=back?b:f,v=mix(v0,v1,q)
 const depth=DEEP*(k>=0?Math.pow(1-k,1.75):low)
 let u=FACE-depth*Math.pow(q,back?1:1.5)
 if(!back)u+=.05*Math.sin(Math.PI*q)*Math.max(0,k)-crease*.034*(1+Math.sin((v-y*.55)*13+Math.sin(y*2.1)))*ease(Math.max(0,q-.35)/.65)*Math.min(1,(TOP-y)/2.4)
 return [u,y,v]
}
register('drapeCloth',`
   vec2 drapeAt=vec2(dot(P.xz-vec2(-162.,-218.),vec2(.47027,.88252)),P.y),drapePx=max(fwidth(drapeAt),vec2(.0003));
   float drapeSeam=(.5-abs(fract(drapeAt.y/2.+.17)-.5))*2.;
   base=vec3(.753,.761,.776)*(.97+.06*texture2D(grain,drapeAt*vec2(.13,.09)).r)*(1.-.07*(1.-smoothstep(.018,.018+drapePx.y,drapeSeam))*(1.-smoothstep(.02,.12,drapePx.y)));`)
export function indiaDrape(scene,light,ground){
 const kit=workbench(scene,light,'インド館の側面の幕',X,Z,32,ground)
 const white=0xe0e1e3
 const cloth=(point,nq,ny,name)=>{
  const P=[],F=[]
  for(let i=0;i<=ny;i++)for(let j=0;j<=nq;j++)P.push(at(...point(j/nq,i/ny)))
  for(let i=0;i<ny;i++)for(let j=0;j<nq;j++){const a=i*(nq+1)+j,b=a+1,c=a+nq+1,d=c+1;F.push(a,c,b,b,c,d)}
  // 外から見える側が表になるよう、面の向きを確かめてそろえる。
  const m=((ny>>1)*(nq+1)+(nq>>1)),A=P[m],B=P[m+1],D=P[m+nq+1],e=B.map((x,i)=>x-A[i]),g=D.map((x,i)=>x-A[i])
  if((g[1]*e[2]-g[2]*e[1])*C-(g[0]*e[1]-g[1]*e[0])*S<0)for(let i=0;i<F.length;i+=3)[F[i+1],F[i+2]]=[F[i+2],F[i+1]]
  kit.surface(P,F,white,name)
 }
 for(let i=1;i<drapePosts.length;i++){
  const f=drapePosts[i-1],b=drapePosts[i],crease=i===1?1:.35
  cloth((q,t)=>drapeAt(f,b,mix(.06,TOP,t),q,false,crease),26,44,'幕')
  cloth((q,t)=>drapeAt(f,b,mix(.06,TOP,t),q,true),8,30,'幕')
  // 縁の縫い代と、布を引く紐の通る縁。
  const edge=back=>{for(let k=0;k<12;k++){const p=at(...drapeAt(f,b,mix(.06,APEX,k/12),1,back)),r=at(...drapeAt(f,b,mix(.06,APEX,(k+1)/12),1,back));kit.pipe(p,r,.016,white,'幕',6)}}
  edge(false);edge(true)
  // 谷線に沿う締め具。
  for(let k=1;k<9;k++){const p=drapeAt(f,b,mix(APEX,TOP-.9,k/9),1,false);const a=at(p[0]+.02,p[1],p[2]),c=at(p[0]+.045,p[1]-.05,p[2]);kit.pipe(a,c,.011,0x4b4f55,'普通',6)}
 }
 // 正面側の端の1間。布は出入口の上まで下り、脇は足元まで届く。
 cloth((q,t)=>[FACE,mix(2.9,TOP,t),mix(-24.85,-21.6,q)],4,6,'幕')
 cloth((q,t)=>[FACE,mix(.06,2.92,t),mix(-24.85,-23.55,q)],2,4,'幕')
 // 屋上の縁の骨組み。左右と奥の三辺に、高さ0.6mの白い組み骨が立つ。協会の360度実写RU-out21・RU-out22（曇り）と、動画488秒・494秒（晴れ）で同じ形。
 const bone=0xdfe3e6,rod=(a,b,r=.026)=>kit.pipe(at(...a),at(...b),r,bone,'骨組み',6)
 const girder=(a,b)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/.8),du=(b[0]-a[0])/L,dv=(b[1]-a[1])/L,p=(s,h,o)=>[a[0]+du*s-dv*o,h,a[1]+dv*s+du*o]
  for(const o of [-.22,.22]){for(const h of [8.9,9.5])rod(p(0,h,o),p(L,h,o),.034);for(let i=0;i<n;i++){const s=L*i/n,e=L*(i+1)/n,m=(s+e)/2;rod(p(s,8.9,o),p(m,9.5,o));rod(p(m,9.5,o),p(e,8.9,o))}}
  for(let i=0;i<=n;i++){rod(p(L*i/n,9.5,-.22),p(L*i/n,9.5,.22),.02);if(i<n)rod(p(L*i/n,9.5,-.22),p(L*(i+1)/n,9.5,.22),.02)}
 }
 girder([9.2,-20.3],[9.2,18]);girder([-9.2,-20.3],[-9.2,18]);girder([-8.9,18.25],[8.9,18.25])
 // 表示面の下の横の骨組みが網越しに見える所と、中央の点線の帯。位置は動画の2枚を四隅で平面へ戻して読んだ（v=-10.8と0。±0.8m）。
 for(const v of [-10.8,0]){const y=8.822,g=0xa9acb3,flat=(a,b,r)=>kit.pipe(at(...a),at(...b),r,g,'骨組み',5);for(const o of [-.25,.25])flat([-7.95,y,v+o],[7.95,y,v+o],.022);for(let i=0;i<20;i++){const s=-7.95+.795*i;flat([s,y,v-.25],[s+.3975,y,v+.25],.015);flat([s+.3975,y,v+.25],[s+.795,y,v-.25],.015)}}
 for(let v=-19.1;v<8.5;v+=2.9)kit.strip([at(0,0,v)[0],at(0,0,v)[2]],[at(0,0,v+2.6)[0],at(0,0,v+2.6)[2]],8.805,8.83,.3,0xc9ccd2,'骨組み')
 const item=kit.end()
 // 張り布。元の布と同じ色で、2mごとの熱溶着の継ぎ目と、張りのわずかなむら。夜の灯りは館（16番）の元の外壁と同じ式で受ける。
 for(const m of item.group.children)if(m.name==='幕'){
  const cloth=light.material(0,null,[.753,.761,.776],false,true,32);
  coat(cloth,'drapeCloth')
  cloth.side=T.DoubleSide;m.material.dispose();m.material=cloth
  m.geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(m.geometry.attributes.position.count).fill(16),1))
 }
 return item
}
