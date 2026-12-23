// X07 EARTH MART（シグネチャーパビリオン・小山薫堂）の館内。
// 茅葺きの軒下の入口から、プロローグ、いのちのフロア、未来のフロア、物販、エピローグを通り北の出口へ抜ける。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {F,world,local,hallFloor,field,frozen,kitchen,later,table} from './hall-x07-plan.js'
import {K,pi,mul,mix,seeded,offset,disc,capsule,curve,batch,lightMap,hallMaterial,glassMaterial} from './hall-x07-kit.js'
import {air,varying} from './light.js'
import {makePrints} from './hall-x07-prints.js'
import * as life from './hall-x07-life.js'
import * as future from './hall-x07-future.js'
import {epilogue,tableSurface,tableMaterial,floorSpots} from './hall-x07-finale.js'

const C=.9636,S=.2673,near=(a,b,e)=>Math.abs(a-b)<e
// 既存の外殻から、入口と退館口をふさぐ面だけを消す。索引の長さは変えない。
function openShell(mesh){
 const g=mesh?.geometry,i=g?.index,p=g?.attributes.position,v=g?.attributes.venue
 if(!i||!p)return 0
 let count=0
 for(let t=0;t<i.count;t+=3){
  const k=[i.getX(t),i.getX(t+1),i.getX(t+2)];if(v&&Math.round(v.getX(k[0]))!==82)continue
  const q=k.map(j=>[...local(p.getX(j),p.getZ(j)),p.getY(j)])
  const entry=q.every(([u,w,y])=>near(u,31.01,.06)&&w>1.54&&w<3.4&&y<2.5),exit=q.every(([u,w,y])=>near(w,68.16,.06)&&u>8.09&&u<9.95&&y<2.05)
  if(entry||exit){i.setX(t+1,k[0]);i.setX(t+2,k[0]);count++}
 }
 if(count)i.needsUpdate=true
 return count
}
// 照明器具の位置と、床に落ちる光。実写で明るい場所と台の裾の発光を写し取る。
function rig(){
 const warm=[.6,.52,.4],cool=[.5,.53,.52],w=(a,k)=>mul(a,k),spots=[],strips=[],shades=[]
 const spot=(n,u,v,r,c,e)=>spots.push([n,u,v,r,c,e]),strip=(n,p,r,c)=>strips.push([n,p,r,c]),shade=(p,t,e)=>shades.push([p,t,e])
 const shut=p=>[...p,p[0]]
 // プロローグは投影の照り返しだけ
 strip('prologue',[[20.9,1.5],[20.9,14.2]],9.5,[.2,.165,.11]);strip('prologue',[[21.2,4.6],[21.2,10.9]],3.2,[.2,.155,.085]);spot('gate',20.65,7.75,2.4,[.5,.48,.44]);spot('entry',31.2,2.45,1.6,[.7,.72,.76])
 for(const [u,v,r,c] of [[17.1,7.8,3.2,[.62,.52,.38]],[17.1,5.2,2,[.4,.34,.25]],[17.1,10.3,2,[.4,.34,.25]],[13.1,5.8,2.6,[.55,.52,.46]],[8.6,6.1,2.7,[.6,.58,.53]],[3.2,5.9,3.4,[.55,.55,.55]],[4.9,6.2,1.7,[.4,.4,.38]],[18.3,12.4,2.3,[.36,.44,.52]],[13.9,12.9,1.9,[.5,.44,.34]],[9.7,9.2,2.5,[.45,.39,.3]],[4.4,15.7,1.8,[.42,.4,.38]],[4.4,18.8,1.8,[.42,.4,.38]],[5.7,17.6,1.9,[.38,.37,.35]],[5.7,13.9,1.9,[.38,.37,.35]],[11.3,3.1,2.3,[.3,.29,.27]],[1.5,24.3,1.7,[1.0,.97,.92]],[5.4,25.1,.8,[.4,.38,.34]]])spot('life',u,v,r,c,.35)
 strip('life',[[1.6,1.9],[16.2,1.9]],1.15,w(warm,1.25));strip('life',[[16.3,2],[20.3,2]],1.6,[.34,.32,.28]);strip('life',[[15.2,13.95],[20.4,13.95]],.9,w(cool,1.15));strip('life',[[6.95,10.7],[7.4,10.3],[8.6,10.2],[12.7,10.2],[12.7,14.55],[14.9,14.6]],.8,w(warm,1.2));strip('life',shut([[7.8,4.25],[9.38,4.25],[9.38,7.95],[7.8,7.95]]),.75,[.62,.6,.55]);strip('life',shut(curve(field,2)),.7,w(warm,.8));strip('life',[[3.3,14.6],[3.3,20.2]],.7,[.22,.21,.2]);strip('life',[[6.4,12.6],[6.4,18.2]],.9,[.6,.58,.55]);strip('life',[[2.2,12.6],[2.2,20.4]],.9,[.78,.74,.69])
 for(const [u,v,r,c] of [[1.7,26.6,2.4,[.72,.7,.66]],[4.6,27.2,2.3,[.42,.38,.31]],[3.0,30.2,2,[.36,.36,.35]],[2.2,33.3,2,[.4,.42,.42]],[5.9,33.2,1.9,[.36,.36,.34]],[6.4,35.2,1.9,[.36,.36,.35]],[4.7,37.6,2.2,[.5,.49,.46]],[2.6,38.6,1.7,[.42,.41,.39]],[4.2,41.4,2.2,[.42,.41,.4]],[4.5,47.6,2.4,[.34,.335,.33]],[6.3,51.3,2.5,[.36,.32,.26]],[6.2,53.9,1.9,[.55,.47,.36]],[2.6,51.8,1.9,[.62,.56,.46]],[8.4,53.9,1.1,[.4,.35,.27]],[2.6,54.6,1.5,[.16,.17,.2]]])spot('future',u,v,r,c,.35)
 strip('future',[[9.9,25.9],[9.9,31.2]],1.2,[.9,.88,.9]);strip('future',shut(disc(5.15,29.25,1.25,24)),1.0,[.62,.6,.54]);spot('future',5.15,29.25,1.5,[.36,.35,.32],.3);strip('future',[[9.2,31.9],[9.15,34.9],[8.6,36.3],[7.6,37.4]],.9,[.42,.42,.42]);strip('future',[[1.9,34.9],[3.94,34.9]],1.2,[.33,.33,.33]);strip('future',[[.95,37.4],[.9,40.2]],.8,[.36,.36,.35]);strip('future',[[.9,51],[.9,55.4]],.9,[.46,.43,.37]);strip('future',shut([[3.1,32.45],[4.5,32.45],[4.5,33.95],[3.1,33.95]]),.95,[.95,.98,.92]);strip('future',kitchen.slice(1,11).map(([u,v])=>[u+.05,v]),.95,[.92,.94,.95]);strip('future',later.west.slice(3,10),1.05,[.95,.96,.9]);strip('future',later.east.slice(4,13),1.05,[.95,.96,.9]);strip('future',shut(offset(capsule(later.table,10),-.2)),.95,[.98,.99,.96])
 for(const [u,v] of floorSpots)spot('epilogue',u,v,1.0,[1.0,.98,.92],.55);spot('epilogue',9,67.9,2.5,[1.0,1.12,1.3],.2);spot('epilogue',2.6,56.6,1.3,[.3,.29,.27],.2)
 // 什器の足元のかげり
 for(const [p,k] of [[offset(field,.0),.7],[[[1.6,.8],[16.2,.8],[16.2,1.78],[1.6,1.78]],.42],[[[15.3,14.1],[20.3,14.1],[20.3,15.4],[15.3,15.4]],.7],[[[7.9,4.35],[9.28,4.35],[9.28,7.85],[7.9,7.85]],.75],[kitchen,.85],[frozen,.85],[later.west,.85],[later.east,.85],[disc(...table.c,1.55,24),.42]])shade(p,k,.1)
 for(const [u0,v0,u1,v1] of later.racks)shade([[u0,v0],[u1,v0],[u1,v1],[u0,v1]],.75,.14)
 // 格子の影が通路に落ちる
 for(let i=0;i<5;i++)shade([[5,49.7+i*.83],[7.7,49.95+i*.83],[7.7,50.05+i*.83],[5,49.8+i*.83]],.7,.08)
 return lightMap({entry:[.6,.62,.65],prologue:[.24,.235,.22],gate:[.5,.49,.46],life:[.64,.628,.605],future:[.8,.79,.77],epilogue:[.24,.25,.27]},spots,strips,shades)
}
const fishShape=()=>{
 // 背が青く腹が銀の小魚。体と尾びれ。
 const p=[],n=[],c=[],t=[],I=[],ring=[[-.5,.0,.0],[-.42,.075,.045],[-.2,.125,.075],[.1,.115,.07],[.36,.06,.035],[.5,.02,.012]]
 ring.forEach(([x,h,w])=>{for(let i=0;i<8;i++){const a=i*pi/4;p.push(x,h*Math.sin(a),w*Math.cos(a));n.push(0,Math.sin(a),Math.cos(a));const k=.5+.5*Math.sin(a);c.push(...mix([1.3,1.32,1.35],[.62,.67,.74],Math.min(1,Math.max(0,(k-.45)*2.4))));t.push(-K.metal,0)}})
 for(let j=1;j<ring.length;j++)for(let i=0;i<8;i++){const a=(j-1)*8+i,b=(j-1)*8+(i+1)%8;I.push(a,b,b+8,a,b+8,a+8)}
 const s=p.length/3;for(const [x,y] of [[.46,0],[.68,.13],[.6,0],[.68,-.13]]){p.push(x,y,0);n.push(0,0,1);c.push(.6,.64,.7);t.push(-K.metal,0)}I.push(s,s+1,s+2,s,s+2,s+3)
 const g=new T.BufferGeometry();for(const [k,a,z] of [['position',p,3],['normal',n,3],['color',c,3],['uv',t,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,z));g.setIndex(I);return g
}
const jarShape=()=>{
 // 中身の色は instanceColor、口金は同じ形の上端を明るい灰色にする
 const p=[],n=[],c=[],t=[],I=[],R=[[.0158,0],[.0166,.004],[.0166,.062],[.0135,.071],[.0142,.072],[.0142,.086]]
 R.forEach(([r,y],j)=>{for(let i=0;i<=8;i++){const a=i*pi/4;p.push(r*Math.cos(a),y,r*Math.sin(a));n.push(Math.cos(a),0,Math.sin(a));const l=j>3?1.25:j===3?.9:1;c.push(l,l,l);t.push(-K.ceramic,0)}})
 for(let j=1;j<R.length;j++)for(let i=0;i<8;i++){const a=(j-1)*9+i;I.push(a,a+1,a+10,a,a+10,a+9)}
 const s=p.length/3;for(let i=0;i<8;i++){const a=i*pi/4;p.push(.0142*Math.cos(a),.086,.0142*Math.sin(a));n.push(0,1,0);c.push(1.3,1.3,1.3);t.push(-K.metal,0)}for(let i=2;i<8;i++)I.push(s,s+i-1,s+i)
 const g=new T.BufferGeometry();for(const [k,a,z] of [['position',p,3],['normal',n,3],['color',c,3],['uv',t,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,z));g.setIndex(I);return g
}
// 約2万8千個の卵と糸。1個を2枚の三角形で描き、丸みは画素ごとに求める。
function eggs(light,uniforms,small){
 const list=life.eggStrings(small),n=list.length,strings=[],seen=new Map();for(const [u,y,v] of list){const k=u.toFixed(3)+','+v.toFixed(3);if(!seen.has(k)){seen.set(k,1);strings.push([u,y,v])}}
 const total=n+strings.length,at=new Float32Array(total*3),size=new Float32Array(total*3);let i=0
 for(const [u,y,v] of list){const p=world(u,y,v);at.set(p,i*3);size.set([.0222,.0288,1],i*3);i++}
 for(const [u,y,v] of strings){const h=(5.05-y)/2,p=world(u,y+h,v);at.set(p,i*3);size.set([.0011,h,0],i*3);i++}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('place',new T.InstancedBufferAttribute(at,3));g.setAttribute('span',new T.InstancedBufferAttribute(size,3));g.instanceCount=total
 g.boundingSphere=new T.Sphere(new T.Vector3(...world(13.03,3.2,6.21)),3.9)
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},vertexShader:`
 attribute vec3 place,span;varying vec3 P,right;varying vec2 q;varying float egg;
 void main(){
  right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  P=place+right*position.x*span.x+vec3(0.,position.y*span.y,0.);q=position.xy;egg=span.z;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`varying vec3 P,right;varying vec2 q;varying float egg;
 uniform float captureFloor,house;
 `+air+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 c;
  if(egg<.5)c=vec3(.33,.32,.3);
  else{
   float w=sqrt(max(0.,1.-q.y*q.y))*(1.-.16*q.y),x=q.x/max(.001,w);
   if(abs(x)>1.)discard;
   vec3 eye=normalize(cameraPosition-P),n=normalize(right*x+vec3(0.,1.,0.)*q.y*1.05+eye*sqrt(max(0.,1.-x*x)));
   float top=.5+.5*n.y,side=.5+.5*dot(n,normalize(vec3(.6,.2,.7)));
   // 束の奥ほど光が届かず、外周と下端が明るい
   vec2 d=P.xz-vec2(-85.5785+.9636*13.03+.2673*6.21,39.2394+.2673*13.03-.9636*6.21);
   float shell=smoothstep(.2,3.1,length(d)),low=1.-smoothstep(1.2,4.6,P.y);
   float light=(.34+.5*top*top+.2*side)*(.62+.3*shell+.32*low);
   c=vec3(1.0,.94,.85)*light;
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 const mesh=new T.Mesh(g,m);return mesh
}

export function installHall({meshes,light,renderer,mobile}){
 const small=!!mobile,rand=seeded(6707),prints=makePrints(small,renderer),R=k=>prints.rect(k)
 const front=prints.front
 openShell(meshes.find(m=>m.userData.label==='3-66-0'))
 const pool=rig(),blank=new T.DataTexture(new Uint8Array([90,90,90,0]),1,1,T.RGBAFormat),shared={prints:{value:blank},pool:{value:pool},house:{value:1}}
 blank.needsUpdate=true
 const extra=[],zones={},made=[]
 const part=(name,b,g,uniforms=shared)=>{
  const m=new T.Mesh(b.geometry(),hallMaterial(light,uniforms));m.userData.group=66;m.name='X07 '+name;zones[name]=m;meshes.push(m);made.push(m)
  if(g?.count){const q=new T.Mesh(g.geometry(),glassMaterial(light,shared));q.renderOrder=2;attachDetail(m,q)}
  return m
 }
 const at=(q,p)=>{const [x,y,z]=world(...p);return q.set(x,y,z)},M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),N=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ'),turn=Math.atan2(-S,C)
 const copies=(host,shape,list,put,colors)=>{const m=new T.InstancedMesh(shape,hallMaterial(light,shared),list.length);list.forEach((e,i)=>{put(e,i);m.setMatrixAt(i,M);if(colors)m.setColorAt(i,colors(e,i))});m.computeBoundingSphere();attachDetail(host,m);extra.push(m);return m}

 // プロローグ
 const entrance={...shared,prints:{value:front.texture}}
 let b=batch(),g=batch();life.prologue(b,front.rect);const prologue=part('プロローグ',b,g,entrance)
 // いのちのフロア
 b=batch();g=batch()
 life.shell(b,['life'],{life:6.95});b.cap(K.floor,life.tone.floor,[[.66,.72],[20.4,.72],[20.4,15.42],[6.75,15.42],[6.75,25.72],[.66,25.72]],F)
 life.vegetables(b,g,R,rand,small);const jars=life.jars(b,R);life.showcase(b,g,R);life.friedEgg(b,g,R);life.eggFrame(b);life.scales(b,g,R);life.giantCart(b,R);life.belts(b,[[.93,8.17],[2.48,8.52],[3.93,8.33],[5.4,7.07],[5.28,5.78],[5.03,4.76],[4.28,3.76]]);life.sardines(b,g,R,rand,small);life.livestock(b,g,R,rand);life.cartChart?.(b,R);life.checkout(b,g,R,rand);life.passage(b,R);life.lifeCeiling(b,rand)
 for(const [u,v,y,to] of [[15.2,8.4,4.9,[17,1,8]],[18.9,8,4.9,[17.2,1,7.6]],[17.4,12.4,4.9,[17.2,.8,10.4]],[11.2,8.6,4.9,[13,.4,6]],[15.2,4,4.9,[13.2,.4,5.6]],[10.6,4.2,4.9,[9,.6,5.4]],[10.7,7.9,4.9,[9,.6,7]],[6.6,5.2,4.9,[8.1,.6,5.6]],[6.6,8.6,4.9,[4,2.6,6.6]],[4.6,10.4,4.9,[2.6,3,7]],[7.6,2.7,4.8,[3.6,3,5]],[9.4,8.7,4.9,[9.6,.8,10.8]],[11.3,8.4,4.9,[12.2,.9,12.6]],[14.4,9.6,4.9,[13.4,.9,14.9]],[5.2,12.2,4.9,[2.6,.8,16]],[4.6,17,4.9,[6.7,1.4,16.4]],[4.6,14.6,4.9,[6.7,1.4,14]],[4.6,19.6,4.9,[2.9,1.8,21.8]],[3.4,23.6,4.9,[.7,1.9,23.4]],[4.3,23.9,4.9,[5.4,1.5,25.4]]])life.lampAt(b,u,v,y,to)
 const main=part('いのちのフロア',b,g)
 // 瓶は東から緑黄白・緑・黄橙・紫赤・赤白黄。段ごとに濃さが変わる。
 const hue=[[[.42,.55,.16],[.72,.7,.42],[.24,.4,.12],[.82,.8,.66],[.62,.62,.2]],[[.12,.32,.08],[.3,.46,.12],[.5,.58,.2],[.2,.3,.1],[.66,.66,.36]],[[.82,.56,.08],[.78,.36,.05],[.86,.7,.22],[.6,.3,.08],[.84,.76,.46]],[[.32,.08,.2],[.56,.07,.08],[.7,.2,.06],[.24,.06,.12],[.78,.42,.3]]],tint=new T.Color()
 copies(main,jarShape(),jars.filter((_,i)=>!small||i%2===0),([u,y,v])=>{at(V,[u,y,v]);M.compose(V,Q.identity(),N.set(small?1.7:1.18,1.12,1.18))},([,,,c,r])=>{const s=hue[Math.floor(c/20)%4],q=s[(r*7+Math.floor((c%20)/5)*3)%5],k=.75+.45*rand();return tint.setRGB(q[0]*k,q[1]*k,q[2]*k)})
 const school=copies(main,fishShape(),life.shoal(rand,small),([u,y,v,a,p,s])=>{at(V,[u,y,v]);E.set(0,a+turn,p);M.compose(V,Q.setFromEuler(E),N.set(.182*s,.182*s,.182*s))})
 const nest=eggs(light,shared,small);attachDetail(main,nest)
 const stream=life.showcaseScreen?.(light,shared,R,small);if(stream)attachDetail(main,stream)
 // 未来のフロアと物販
 b=batch();g=batch();future.futureShell(b,R,rand);future.sushi(b,g,R,rand);future.frozenFoods(b,g,R,rand);future.kitchenSet(b,g,R,rand);future.sweets(b,g,R,rand)
 for(const [u,v,y,to] of [[4.2,26.9,4.7,[5,1,28.6]],[6.8,27.2,4.7,[5.4,1,29]],[7,31.2,4.7,[5.4,1,29.6]],[3,30.6,4.7,[1.4,1.2,32]],[3.1,35,4.7,[2.9,1.4,35.2]],[6.2,33.4,4.7,[8.8,1.4,33.8]],[6.1,36.5,4.7,[7.6,1.3,36.9]],[5.3,37.6,4.7,[4.2,1.4,36]],[4,39.6,4.7,[2.6,1.2,39]],[3.3,40.8,4.7,[1.2,1.1,40.4]],[3.8,42,4.7,[4.4,.6,43.8]],[5.6,48.2,4.7,[4.6,1.8,50.2]],[7,48.2,4.7,[8.2,1.8,50.2]],[6.3,53.6,4.7,[6.4,1,55]],[3.4,53.2,4.7,[2,1.2,51.4]],[2.4,53.4,4.7,[1,1.6,51.6]],[7.4,54.2,4.7,[8.1,1.2,55.4]]])life.lampAt(b,u,v,y,to)
 const next=part('未来のフロア',b,g)
 b=batch();g=batch();future.earthFoods(b,g,R,rand);future.plumRacks(b,g,R,rand);future.wishes(b,g,R,rand);future.kiosk(b,g,R,rand);const goods=part('食と万博漬け',b,g)
 // エピローグ
 b=batch();g=batch();epilogue(b,g,R,rand);const last=part('エピローグ',b,g)
 const surface=tableSurface(),sg=new T.BufferGeometry(),wp=[],wn=[];for(let i=0;i<surface.p.length;i+=3){wp.push(...world(surface.p[i],surface.p[i+1],surface.p[i+2]));const [x,y,z]=surface.n.slice(i,i+3);wn.push(C*x+S*z,y,S*x-C*z)}
 sg.setAttribute('position',new T.Float32BufferAttribute(wp,3));sg.setAttribute('normal',new T.Float32BufferAttribute(wn,3));sg.setAttribute('uv',new T.Float32BufferAttribute(surface.x,2));sg.setIndex(surface.I);sg.computeBoundingSphere()
 const rect=k=>{const r=R(k)||[0,0,0,0];return new T.Vector4(...r)},phase={value:4},show={...shared,phase,words0:{value:rect('投影の問い')},words1:{value:rect('投影の言葉')},words3:{value:rect('投影の館名')},earth:{value:rect('地球')},dish:{value:rect('皿の食材')}}
 const desk=new T.Mesh(sg,tableMaterial(light,show));attachDetail(last,desk)
 // 投影面と一体の4枚扉。閉じている間は店構えの扉が映り、手前へ開くと暗い裏の色になる。
 const leaves=life.gateLeaves().map(([hinge,way,v0,v1])=>{
  const d=batch(),r=front.rect('店構え'),fade={value:1},[x0,y0,x1,y1]=r||[0,0,0,0],X=v=>x0+(x1-x0)*(v-1.1)/13.35,top=2.36
  if(r)d.print([X(v0),y0,X(v1),y0+(y1-y0)*top/4.12],[[20.92,.02,v0],[20.92,.02,v1],[20.92,top,v1],[20.92,top,v0]],{glow:.82})
  d.box(K.paint,[.12,.105,.095],[20.86,v0,20.915,v1],.02,top,{bottom:true});for(const y of [.05,top-.05])d.face(K.metal,[.3,.3,.3],[[20.922,y,v0+.01],[20.922,y,v1-.01],[20.922,y+.012,v1-.01],[20.922,y+.012,v0+.01]])
  const q=d.geometry(),o=world(20.9,0,hinge);q.translate(-o[0],-o[1],-o[2]);const m=new T.Mesh(q,hallMaterial(light,{...entrance,fade}));m.position.set(...o);attachDetail(prologue,m);return {m,way,fade}
 })
 let painted=false,open=0,entered=0,wasPro=false,started=-1,clock=0,seen=-9,around=false
 const step=t=>t*t*(3-2*t)
 function update(camera,seconds){
  const p=camera.position,[u,v]=local(p.x,p.z),dt=Math.min(.1,Math.max(0,seconds-clock));clock=seconds
  const close=u>-40&&u<75&&v>-45&&v<115&&p.y<14
  const inn=p.y<6.6&&u>.3&&u<31.4&&v>.3&&v<68.6,inPro=inn&&u>20.9&&v<16,inLife=inn&&u<=21.2&&v<15.6||inn&&u<7&&v<26.2,inNext=inn&&v>=15.4&&u<10.4&&v<56.4,inLast=inn&&v>=55.4
  const door=Math.hypot(u-31,v-2.5),out=Math.hypot(u-9,v-68.2)
  // 店構えの前で少し待つと扉が開く。館内にいる間は開いたまま。
  if(inPro&&!wasPro&&u>25.5){entered=0;open=0}
  wasPro=inPro
  if(inPro){
   entered+=dt
   // 早足でも手前に開く扉の先端（u=21.86）に着くまでに開き切る。
   if(entered>2.4||u<25.5)open=Math.min(1,Math.max(open+dt/2.2,(25.5-u)/3.3))
  }else if(inLife||inNext)open=1
  else if(!inn){entered=0;open=Math.max(0,open-dt/2.2)}
  prologue.visible=close&&(inPro||inLife||!inn&&door<26&&u>30)
  main.visible=inLife||inPro&&open>0||inNext&&v<33
  next.visible=goods.visible=inNext||inLife&&v>12&&u<8||inLast&&v<58.6
  last.visible=close&&(inLast||inNext&&v>47||!inn&&out<26&&v>67)
  // 同じ区域の別棟にいる間は館内の印刷を進めない。出入口が見える範囲から小分けに始める。
  if(!painted&&(inn||prologue.visible||last.visible)&&(painted=prints.paint(small?5:9))){
   prints.texture.needsUpdate=true
   shared.prints.value=prints.texture
  }
  for(const {m,way,fade} of leaves){m.rotation.y=-way*step(open)*pi/2;fade.value=1-.96*Math.min(1,open*2.4)}
  // 食卓の映像。部屋に入ってから始まり、最初は白い光で待つ。
  const here=inLast||inNext&&v>53;if(here){if(!around&&Math.abs(seconds-seen)>8)started=seconds;seen=seconds;const q=Math.max(0,seconds-started)%84;phase.value=q;shared.house.value=1-.84*Math.min(1,Math.max(0,(q-8)/3))*(1-Math.min(1,Math.max(0,(q-68)/5)))}else shared.house.value=1
  around=here
 }
 return {
  floor:hallFloor,update,
  dispose(){pool.dispose();blank.dispose();prints.texture.dispose();prints.canvas.width=prints.canvas.height=1;front.texture.dispose();front.canvas.width=front.canvas.height=1;for(const m of extra)m.dispose();stream?.material.uniforms.cells.value.dispose()}
 }
}
