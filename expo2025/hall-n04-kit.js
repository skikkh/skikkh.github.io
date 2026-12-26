// 1階3店の材質・繰り返しの家具・現しの天井。面の組立と版面は market-west-visit-kit.js をそのまま使う。
import * as T from './lib/three.module.min.js'
import {world} from './market-west-visit-plan.js'
import {builder,materials,K} from './market-west-visit-kit.js'
import {CEIL,F1,kTables,kChairs,wTables,wChairs,high,rTables,rChairs,denChairs} from './hall-n04-plan.js'
const tau=Math.PI*2,y=v=>F1+v
// 3店の室内光。範囲の外は既存の式へ渡す。夜の値は既存と同じく日没から連続して上がる。
const shops=`
vec3 shops(vec2 q,float h,vec3 n){
  float s=q.x+.00633*q.y,t=q.y+.00633*q.x;
  bool duo=s>-9.57&&s<8.43&&t>-16.26,red=s>25.3&&s<31.27&&t>-5.44;
  if(h>4.97||!(duo||red))return indoor(q,h,n);
  float ns=dot(n.xz,ES),nt=dot(n.xz,ET),deep=duo?t+16.24:t+5.42;
  float day=(1.-night)*(1.-.62*dusk)*(1.-.75*after);
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk),tone=vec3(1.,.955,.885)*.84;float roof=.46;
  if(red){tone=mix(vec3(1.,.94,.85),vec3(1.,.85,.68),night)*.86;roof=.40;}
  else if(s<-.57){tone=vec3(1.,.97,.91)*.92;roof=.18;}
  vec3 lit=tone*(1.+.05*night)*(.80+.20*max(0.,n.y)+.05*abs(ns)+.06*max(0.,-nt)-.03*max(0.,-n.y))*(1.-roof*smoothstep(2.9,4.6,h));
  lit+=sky*day*exp(-deep*.24)*(.12+.20*max(0.,n.y)+.30*max(0.,-nt)+.12*abs(ns));
  return lit*mix(mix(.84,1.10,night),1.,max(within,1.-smoothstep(.1,.6,deep)));
}
`
export function surfaces(light){
  const mat=materials(light),tune=make=>(...a)=>{const m=make(...a);m.fragmentShader=m.fragmentShader.replace('void main(){',shops+'void main(){').replace('vec3 light=indoor(q,h,n);','vec3 light=shops(q,h,n);');return m}
  return {...mat,solid:tune(mat.solid),print:tune(mat.print)}
}

const O=world(0,0,0),axis=(s,t)=>{const p=world(s,0,t),x=p[0]-O[0],z=p[2]-O[2],m=Math.hypot(x,z);return [x/m,z/m]}
export function place(s,h,t,a=0){const c=Math.cos(a),e=Math.sin(a),[x,z]=axis(c,e),[u,w]=axis(-e,c),p=world(s,h,t);return new T.Matrix4().set(x,0,u,p[0],0,1,0,p[1],z,0,w,p[2],0,0,0,1)}
// 細い材。遠い形は十字の2枚で受ける。
const stick=(b,fine,col,n=5)=>(p,q,r=.0145,k=K.wood)=>fine?b.rod(p,q,r,col,k,1,n):[[r,0],[0,r]].forEach(([x,z])=>b.quad([p[0]-x,p[1],p[2]-z],[p[0]+x,p[1],p[2]+z],[q[0]+x,q[1],q[2]+z],[q[0]-x,q[1],q[2]-z],col,k,1))
const run=(leg,list,r)=>{for(let i=1;i<list.length;i++)leg(list[i-1],list[i],r)}
// Kebab Lab の編み椅子。背は +x 側。0 は白黒の楕円の背、1 は緑と生成りの弓形の背。
function bistro(kind,fine){
  const b=builder(true),wood=kind?0x5f341d:0x5a3219,tie=kind?0xe6cf8c:0x1c1b20,weave=kind?0x1f8a45:0x17161c,H=.455,P=.058,leg=stick(b,fine,wood)
  const top=[[.21,.17],[.21,-.17],[-.17,-.215],[-.22,-.15],[-.22,.15],[-.17,.215]],ph=(x,z)=>(x+Math.abs(z)*(kind?1:-1))/P
  for(const v of [-1,1]){const q=[[.21,0],[.21,.17*v],[-.17,.215*v],[-.22,.15*v],[-.22,0]];for(let i=1;i<4;i++){const r=[q[0],q[i],q[i+1],q[i+1]];b.quad(...r.map(([x,z])=>[x,H,z]),weave,K.weave,r.map(([x,z])=>ph(x,z)))}}
  top.forEach((a,i)=>{const c=top[(i+1)%6],m=Math.hypot(c[0]-a[0],c[1]-a[1]);b.quad([a[0],H-.055,a[1]],[c[0],H-.055,c[1]],[c[0],H,c[1]],[a[0],H,a[1]],weave,K.weave,[0,m/P,m/P+.4,.4])})
  const back=h=>.205+(h-H)*.20
  for(const v of [-1,1]){leg([-.17,H-.05,.17*v],[-.21,0,.20*v]);leg([.19,H-.05,.165*v],[.27,0,.20*v]);if(fine){leg([-.19,.24,.185*v],[.235,.25,.18*v],.008);b.box(-.176,.172*v,H-.12,H-.06,.036,.036,tie);b.box(.205,.17*v,H-.12,H-.06,.036,.036,tie)}}
  const n=fine?10:5,arch=Array.from({length:n+1},(_,i)=>{const w=Math.PI*i/n,h=.70+.215*Math.sin(w);return i%n?[back(h),h,.225*Math.cos(w)]:[back(H-.05),H-.05,.185*(i?-1:1)]});run(leg,arch,.0155)
  const m=kind?.715:.70,a=kind?.135:.142,c=kind?.15:.172,f=fine?6:3
  for(const v of [-1,1])for(let i=0;i<f;i++){const h=j=>m-c+2*c*j/f,w=j=>kind?a*(j===f?.8:1):a*Math.sqrt(Math.max(.02,1-((h(j)-m)/c)**2)),q=[[0,h(i)],[w(i),h(i)],[w(i+1),h(i+1)],[0,h(i+1)]];b.quad(...q.map(([z,g])=>[back(g)-.006,g,z*v]),weave,K.weave,q.map(([z,g])=>(g+(kind?z:-z))/.056))}
  if(fine)for(const v of [-1,1])if(kind){leg([back(H),H-.03,.142*v],[back(.88),.88,.142*v],.012);b.box(back(.82),.172*v,.77,.86,.04,.075,tie)}else{run(leg,Array.from({length:9},(_,i)=>{const w=Math.PI*(i/8-.5),h=.70+.18*Math.sin(w);return [back(h)-.004,h,.15*Math.cos(w)*v]}),.012);b.box(back(.57),.205*v,.53,.61,.036,.036,tie)}
  return b.geometry()
}
// 銀縁の角卓と、猫脚の鋳物の脚。
function plate(){const b=builder(true),r=.05,h=.35,q=[];for(const [x,z,a] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<3;i++){const w=(a+i/2)*Math.PI/2;q.push([x*(h-r)+Math.cos(w)*r,z*(h-r)+Math.sin(w)*r])}
  b.poly(q,.746,0xffffff,K.gloss);b.poly(q,.714,0xffffff,K.rim,0,-1);q.forEach((a,i)=>{const c=q[(i+1)%q.length];b.quad([a[0],.714,a[1]],[c[0],.714,c[1]],[c[0],.746,c[1]],[a[0],.746,a[1]],0xffffff,K.rim)});return b.geometry()}
function foot(){const b=builder(true),c=0x17171a;b.cyl(0,0,.10,.714,.026,.024,c,K.metal,0,6,0);b.cyl(0,0,.05,.17,.06,.032,c,K.metal,0,6,0)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=Math.cos(a),z=Math.sin(a);b.line([[x*.03,.15,z*.03],[x*.15,.10,z*.15],[x*.27,.035,z*.27]],.021,c,K.metal,0,4);b.box(x*.285,z*.285,0,.04,.06,.06,c,K.metal,0,a,27)}return b.geometry()}
// K-Restaurant の樹脂の椅子。丸い背、開いた四本脚。色は置く時に渡す。
function shell(fine){
  const b=builder(true),W=0xffffff,H=.45,n=fine?5:2,leg=stick(b,true,W,fine?6:3),seat=[[-.21,-.15],[-.16,-.205],[.12,-.205],[.19,-.17],[.19,.17],[.12,.205],[-.16,.205],[-.21,.15]]
  b.poly(seat,H,W,K.gloss);b.poly(seat,H-.028,W,K.gloss,0,-1);seat.forEach((a,i)=>{const c=seat[(i+1)%8];b.quad([a[0],H-.028,a[1]],[c[0],H-.028,c[1]],[c[0],H,c[1]],[a[0],H,a[1]],W,K.gloss)})
  // 背は座の後ろから立ち上がり、上へ広がって丸く閉じる。
  const wide=u=>u<.35?.13+.27*u:.2245*Math.sqrt(Math.max(.03,1-((u-.42)/.60)**2)),at=(u,v)=>{const w=wide(u);return [.175+.085*u+.03*(1-v*v),H-.02+.42*u,w*v]}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=[i/n,(i+1)/n],v=[2*j/n-1,2*(j+1)/n-1],q=[at(u[0],v[0]),at(u[0],v[1]),at(u[1],v[1]),at(u[1],v[0])];b.quad(...q,W,K.gloss);b.quad(...[q[1],q[0],q[3],q[2]].map(p=>[p[0]+.022,p[1],p[2]]),W,K.gloss)}
  for(const v of [-1,1]){leg([-.15,H-.02,.15*v],[-.205,0,.205*v],.0155,K.gloss);leg([.15,H-.02,.14*v],[.235,0,.195*v],.0155,K.gloss)}
  return b.geometry()
}
function plank(){const b=builder(true),c=0x17171a;b.box(0,0,.705,.735,.62,.70,0xc08a52,K.wood);b.cyl(0,0,.03,.705,.032,.032,c,K.metal,0,8,0);for(const a of [.72,-.72])b.box(0,0,0,.035,.62,.055,c,K.metal,0,a,31);return b.geometry()}
function stand(){const b=builder(true),c=0x141416;b.cyl(0,0,1.0,1.03,.355,.355,0xf2f1ee,K.gloss,0,24);b.cyl(0,0,.03,1.0,.036,.036,c,K.metal,0,8,0);for(const a of [.785,-.785])b.box(0,0,0,.035,.62,.07,c,K.metal,0,a,31);return b.geometry()}
// 魯園菜館の曲げ木の椅子。二重の輪の背と赤い座。0 は明るい木、1 は赤茶。
function bent(kind,fine){
  const b=builder(true),wood=kind?0x7e3420:0xc7762f,H=.46,n=fine?12:8,leg=stick(b,fine,wood),back=h=>.185+(h-H)*.16
  b.cyl(0,0,H-.03,H,.2,.2,wood,K.wood,1,n,2);b.cyl(0,0,H-.004,H+.028,.182,.165,0xb3202a,K.cloth,0,n,1)
  for(const v of [-1,1]){leg([-.13,H-.03,.13*v],[-.17,0,.165*v],.015);leg([.165,H,.135*v],[.245,0,.185*v],.015)}
  const hoop=(w,h,f)=>run(leg,Array.from({length:f+1},(_,i)=>{const a=Math.PI*i/f,v=H+h-w+w*Math.sin(a),g=i%f?v:H;return [back(g),g,w*Math.cos(a)*(i%f?1:.9)]}),.0145)
  hoop(.20,.44,fine?10:6);hoop(.115,.32,fine?8:4)
  if(fine)for(let i=0;i<8;i++){const a=i*tau/8,c=(i+1)*tau/8;leg([.135*Math.cos(a),.2,.135*Math.sin(a)],[.135*Math.cos(c),.2,.135*Math.sin(c)],.008)}
  return b.geometry()
}
// 白い布を掛けた卓。角は長く垂れる。
function draped(){
  const b=builder(true),W=0xf1eee6,h=.745,q=[];const X=.375,Z=.40
  for(const [a,c] of [[[-X,-Z],[X,-Z]],[[X,-Z],[X,Z]],[[X,Z],[-X,Z]],[[-X,Z],[-X,-Z]]])for(let i=0;i<4;i++)q.push([a[0]+(c[0]-a[0])*i/4,a[1]+(c[1]-a[1])*i/4,i===0?1:0,i])
  b.poly([[-X,-Z],[X,-Z],[X,Z],[-X,Z]],h,W,K.cloth)
  q.forEach((p,i)=>{const r=q[(i+1)%16],low=o=>{const w=1.03+.02*(o[3]%2),k=o[2]?1.07:w;return [o[0]*k,h-(o[2]?.40:.27),o[1]*k]};b.quad(low(p),low(r),[r[0],h,r[1]],[p[0],h,p[1]],W,K.cloth)})
  b.cyl(0,0,.04,.7,.03,.03,0x1b1a1c,K.metal,0,6,0);for(const a of [.75,-.75])b.box(0,0,0,.04,.66,.06,0x1b1a1c,K.metal,0,a,31)
  return b.geometry()
}
// 個室の背の高い木の椅子。挽物の柱と茶色の張地。
function carved(){
  const b=builder(true),W=0x4a2412,L=0xb06a2c;b.box(0,0,.40,.45,.44,.44,W,K.wood);b.box(-.01,0,.45,.485,.39,.38,L,K.gloss);b.box(.215,0,.58,1.0,.03,.27,L,K.gloss);b.box(.22,0,1.0,1.07,.04,.42,W,K.wood);b.box(.22,0,.50,.56,.035,.40,W,K.wood);b.box(.22,0,1.07,1.10,.035,.20,W,K.wood)
  for(const v of [-1,1]){b.cyl(.225,.195*v,0,1.09,.024,.021,W,K.wood,1,7);b.ball(.225,1.13,.195*v,.028,.045,.028,W,K.wood,1,7,5);for(const g of [.62,.86])b.ball(.225,g,.195*v,.033,.03,.033,W,K.wood,1,7,4);b.cyl(-.19,.19*v,0,.40,.022,.027,W,K.wood,1,7);b.box(.01,.19*v,.18,.215,.38,.025,W,K.wood)}
  return b.geometry()
}
// 同じ形をまとめて描く。近い椅子だけ細かい形へ替える。
export function furniture(solid,mobile){
  const out=[],col=new T.Color(),raw=v=>col.setRGB((v>>16&255)/255,(v>>8&255)/255,(v&255)/255)
  const add=(g,n,name,room)=>{const m=new T.InstancedMesh(g,solid,Math.max(1,n));m.name='西市場1階 '+name;m.count=n;m.userData.room=room;out.push(m);return m}
  const fix=(g,list,name,room,paint)=>{const m=add(g,list.length,name,room);list.forEach((q,i)=>{m.setMatrixAt(i,place(q[0],F1,q[1],q.turn??0));if(paint)m.setColorAt(i,raw(paint(q,i)))});m.computeBoundingSphere();return m}
  fix(plate(),kTables,'角卓','ケ',q=>q[2]?0x2336c4:0xf07c22);fix(foot(),kTables,'卓の脚','ケ')
  fix(plank(),wTables,'木の卓','韓');fix(stand(),high,'立ち席の卓','韓')
  fix(draped(),rTables,'白布の卓','魯');fix(carved(),denChairs.map(([s,t,a])=>Object.assign([s,t],{turn:a})),'個室の椅子','魯')
  const groups=[]
  function chairs(list,make,kinds,room,name,paint){
    const seats=list.map(([s,t,a,k],i)=>({s,t,k:kinds>1?k:0,c:paint?.[k],m:place(s,F1,t,a+.09*Math.sin(i*2.7))})),n=k=>seats.filter(q=>q.k===k).length
    const pick=f=>Array.from({length:kinds},(_,k)=>{const m=add(make(k,f),n(k),name+(kinds>1?k?'2':'1':'')+(f?'・近景':''),room);if(paint){m.setColorAt(0,raw(0xffffff));for(let i=0;i<m.count;i++)m.setColorAt(i,raw(0xffffff))}const all=seats.filter(q=>q.k===k);all.forEach((q,i)=>m.setMatrixAt(i,q.m));if(all.length)m.computeBoundingSphere();if(f)m.count=0;return m})
    groups.push({seats,room,fine:pick(true),rough:pick(false),last:null})
  }
  chairs(kChairs,bistro,2,'ケ','編み椅子');chairs(wChairs,(_,f)=>shell(f),1,'韓','樹脂の椅子',[0x8e9195,0x8c1d2b]);chairs(rChairs,bent,2,'魯','曲げ木の椅子')
  // 視点が動いた時だけ、近い椅子と遠い椅子を振り分け直す。
  function sort(s,t){
    const r=mobile?3.4:5.6
    for(const g of groups){
      if(!g.fine[0].visible&&!g.rough[0].visible)continue
      if(g.last&&Math.hypot(s-g.last[0],t-g.last[1])<.7)continue
      g.last=[s,t];const sets=[g.rough,g.fine],n=sets.map(q=>q.map(()=>0))
      for(const q of g.seats){const f=Math.hypot(q.s-s,q.t-t)<r?1:0,m=sets[f][q.k],i=n[f][q.k]++;m.setMatrixAt(i,q.m);if(q.c!==undefined)m.setColorAt(i,raw(q.c))}
      sets.forEach((q,f)=>q.forEach((m,k)=>{m.count=n[f][k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}))
    }
  }
  return {meshes:out,sort,dispose:()=>out.forEach(m=>m.dispose()),chairs:groups.map(g=>g.seats.length)}
}

// 現しの天井。デッキ・梁・空調・照明の筋。o は客席の範囲、rails は照明の筋の s、ac は空調の位置。
export function overhead(b,o,to,{rails,ac,mobile,deck=0x777c80,beam=0x8a9197,lampAim=.05,spot=1.45,rail=0xe4e2dd,high:H=3.72}){
  const {l,r,t}=o,c=(l+r)/2,w=r-l
  b.quad([l,CEIL,to],[r,CEIL,to],[r,CEIL,t],[l,CEIL,t],deck,K.roof)
  for(let z=t+1.6;z<to-.2;z+=2.7){b.box(c,z,4.42,CEIL-.02,w,.16,beam,K.metal,0,0,37);b.box(c,z,4.40,4.43,w,.24,beam,K.metal)}
  for(const [s,z] of ac){b.box(s,z,3.86,4.16,.86,.86,0x7d858b,0,0,0,15);b.box(s,z,3.80,3.86,1.06,1.06,0xeeece6,K.gloss);b.box(s,z,3.788,3.802,.56,.56,0xc4c6c6,K.grid,.03);for(const x of [-.4,.4])for(const v of mobile?[0]:[-.4,.4])b.rod([s+x,4.16,z+v],[s+x,CEIL,z+v],.007,0x9a9d9f,0,0,4)}
  for(const [i,s] of rails.entries()){
    b.box(s,(t+to)/2,H,H+.035,.035,to-t-.6,rail);const side=s<c-w*.3?-1:s>c+w*.3?1:0
    for(let z=t+1+(i%2)*.4;z<to-.4;z+=mobile?spot*2:spot){const x=s+side*lampAim;b.box(s,z,H-.05,H,.05,.12,0xf2f1ed);b.rod([s,H-.05,z],[x,H-.21,z],.042,0xf2f1ed,K.gloss,0,8);b.rod([x,H-.21,z],[x+side*.002,H-.214,z],.034,0xfff6e2,K.glow,1.2,8)}
    if(!mobile)for(let z=t+1.6;z<to-.2;z+=2.7)b.rod([s,H+.03,z],[s,4.42,z],.005,0xa7aaac,0,0,3)
  }
}
// 天井から下がる配管。点を結び、曲がりに継手を置く。
export function pipe(b,points,r,col,k=K.gloss,n=10){b.line(points,r,col,k,0,n);points.slice(1,-1).forEach(p=>b.ball(...p,r*1.12,r*1.12,r*1.12,col,k,0,n,6))}
export {K,builder,y,tau}
