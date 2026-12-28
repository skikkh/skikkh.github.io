// 東ゲート店（オフィシャルストア　大丸松坂屋百貨店、建物46-12の南棟）の外装と店内。
// 正面と側面はガラス越しに店内が見え、暖簾をくぐって売場を回り、会計の裏の通路から側面の出口へ抜ける。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {fixedPrint} from './static-memory.js'
import {O,A,L,R,front,rear,leave,world,local,floor} from './daimaru-gate-plan.js'
import {kit,geometry,materials,sheet,roomLight} from './daimaru-gate-kit.js'
import {cladding,store,outsidePaving} from './daimaru-gate-build.js'
import {prints} from './daimaru-gate-print.js'
import {goods,plush,lantern} from './daimaru-gate-goods.js'
const face=front+.26,flank=L-.24

// 元の外壁のうち、正面・側面・右側面の板だけを外す。屋根、床下、連結棟は残す。
function open(meshes){
 const base=meshes.find(m=>m.userData.label==='3-46-0'),old=meshes.find(m=>m.name==='一般施設215')
 if(!base?.geometry?.index||!old)throw Error('東公式店 元の外装が見つかりません')
 const g=base.geometry,I=g.index.array,p=g.attributes.position,cut=[]
 for(let j=0;j<I.length;j+=3){
  const q=[0,1,2].map(i=>{const k=I[j+i],[u,v]=local(p.getX(k),p.getZ(k));return [u,p.getY(k),v]}),all=f=>q.every(f)
  if(all(([,y])=>y>7.2)||all(([,y])=>y<.0))continue
  const hit=all(([u,,v])=>Math.abs(v-front)<.03&&u>L-.03&&u<R+.05)||all(([u,,v])=>Math.abs(u-L)<.03&&v>rear-.05&&v<front+.05)||all(([u,,v])=>Math.abs(u-R)<.05&&v>rear-.05&&v<front+.05)
  if(hit)cut.push(j)
 }
 if(cut.length<20)throw Error('東公式店 外壁の面数が変わりました '+cut.length)
 // 既存の建具215のうち、正面とこの店の側面だけを外し、隣棟と通路の分は残す。
 const h=old.geometry,a=h.attributes.position,keep=[],sign=[]
 for(let i=0;i<a.count;i+=3){
  // 215の頂点は建物の局所座標（位置と向きはメッシュ側）。
  // 側面は3.6mより下だけを外し、上に付く日除けの金具には触れない。
  const q=[0,1,2].map(k=>[a.getX(i+k),a.getY(i+k),a.getZ(i+k)])
  if(q.every(([u,y,v])=>u>6.95&&u<R+.2&&v>-11.9&&v<front+1&&(v>14.3||y<3.6))){if(q.every(([u,y])=>u>11.7&&u<18.9&&y>4.37&&y<6.48))sign.push(i,i+1,i+2);continue}
  keep.push(i,i+1,i+2)
 }
 if(keep.length===a.count)throw Error('東公式店 建具の位置が変わりました')
 // ここから書き換える。上の確認が一つでも外れたら元の形のまま残る。
 const venue=g.attributes.venue?.getX(I[cut[0]])||0;for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true
 const pick=list=>{const t=new T.BufferGeometry();for(const [name,q]of Object.entries(h.attributes)){const w=q.itemSize,v=new q.array.constructor(list.length*w);list.forEach((i,j)=>{for(let k=0;k<w;k++)v[j*w+k]=q.array[i*w+k]});t.setAttribute(name,new T.BufferAttribute(v,w,q.normalized))}return t}
 // 元の看板は立体の文字で、遠くからも読める。文字の画像を作る前と遠景では、これを新しい板の前へ出して使う。
 const g2=pick(sign),z=g2.attributes.position;for(let i=0;i<z.count;i++)z.setZ(i,z.getZ(i)+.125);g2.computeBoundingSphere()
 const far=new T.Mesh(g2,old.material);far.name='東公式店 遠くの看板';far.userData.group=46;far.position.copy(old.position);far.rotation.copy(old.rotation)
 const t=pick(keep);t.computeBoundingSphere();old.geometry=t;h.dispose()
 return {venue,far}
}

// 暖簾。人が近づくと裾が左右へ逃げ、普段は通路の風でわずかに揺れる。
const clothVert=varying+`
attribute vec4 fin;varying vec4 mark;uniform float time;uniform vec4 hang;
void main(){
  mark=vec4(fin.x*255.,fin.yzw);col=color.rgb;U=uv;
  vec3 p=position;float low=pow(1.-uv.y,1.35),w=uv.x*hang.w;
  vec3 out3=vec3(hang.x,0.,hang.y),side=vec3(-hang.y,0.,hang.x);
  p+=out3*low*(.030*sin(time*.9+w*1.7)+.016*sin(time*1.7+w*3.1));
  vec2 near=p.xz-cameraPosition.xz;float d=length(near),push=(1.-smoothstep(.25,1.35,d))*low*step(cameraPosition.y,3.2);
  float s=dot(near,side.xz);p+=side*push*.62*(s<0.?-1.:1.);p.y+=push*.20;
  toolNormal=normalize(out3+side*.35*cos(w*9.)+vec3(.00001));
  P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const lampVert='attribute vec4 fin,word;varying vec4 mark,wordAt;\n'+vert.replace('void main(){','void main(){mark=vec4(fin.x*255.,fin.yzw);wordAt=word;')
const lampFrag=varying+air+roomLight+`
varying vec4 mark,wordAt;uniform sampler2D ink;uniform vec3 fit;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 q=inShop(P),result;float on=lampOn(),dist=length(cameraPosition-P);
  if(mark.x<1.5)result=col*shopLight(q,turnIn(n))+.03*pow(1.-sat(dot(n,view)),4.);
  else{
    float a=fract(U.x+.5)-.5,b=fract(U.x)-.5;if(abs(b)<abs(a))a=b;
    vec2 t=vec2(a/fit.x+.5,(U.y-.5)/fit.y+.5);
    float rib=U.y*fit.z,w=fwidth(rib),line=1.-.13*smoothstep(.30,.5,abs(fract(rib)-.5))*(1.-smoothstep(.35,.9,w));
    float core=mix(.60+.44*sat(dot(n,view)),.80+.24*sat(dot(n,view)),on),sag=.90+.13*sin(3.14159*U.y);
    vec3 paper=col*mix(vec3(1.03,.965,.845),vec3(1.03,.90,.70),on)*line*core*sag*(1.-.05*step(.93,abs(fract(U.x*8.)*2.-1.)));
    if(wordAt.z>0.&&all(greaterThan(t,vec2(0.)))&&all(lessThan(t,vec2(1.)))){vec4 k=texture2D(ink,wordAt.xy+t*wordAt.zw);paper=mix(paper,k.rgb/max(k.a,.004)*.62,k.a*.94);}
    result=paper*mix(1.10,1.24,on);
  }
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`

export function installHall({meshes,light,renderer,mobile}){
 // 46番には他館も入る。ここで止めると区画全体が出ないため、形が合わなければ元の外装のまま譲る。
 let venue,far;try{({venue,far}=open(meshes))}catch(e){console.warn(e.message);return {floor(){},update(){},dispose(){},stats:()=>null}}
 const own=[],list=[];meshes.push(far)
 const paper=sheet(mobile?2048:4096,mobile?.62:1),C=prints(paper),[W,H]=paper.pack(),k=kit()
 store(k,C,mobile);const put=goods(k,C,mobile)
 paper.place(k.sets.print);paper.place(k.sets.decal)
 const blank=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);blank.needsUpdate=true;own.push(blank)
 const ink={value:blank},M=materials(light,ink)
 const add=(name,g,mat,order=0)=>{const m=new T.Mesh(g,mat);m.name='東公式店 '+name;m.userData.group=46;m.renderOrder=order;m.matrixAutoUpdate=false;meshes.push(m);list.push(m);return m}
 // 板張りの外装は会場の日射と建物ごとの夜間照明で受ける。
 {
  const s=cladding(),g=new T.BufferGeometry(),n=s.pos.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(s.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(s.nor,3));g.setAttribute('color',new T.Float32BufferAttribute(s.col,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1));g.computeBoundingSphere()
  const mat=light.material(0,null,[1,1,1],true,true,46)
  if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  {vec2 g=vec2(U.x*52.,U.y*1.7),i=floor(g),f=fract(g);f=f*f*(3.-2.*f);
   vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
   base*=1.+(mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5)*.16*(1.-smoothstep(9.,38.,length(cameraPosition-P)));}`)
  add('板張りの外装',g,mat)
 }
 // 入口・出口の舗装は広場と連続する。店内の照明でベージュに浮かないように、
 // 島の地面と同じ材質・会場座標の目地にする。高さは歩行用の勾配を保つ。
 {
  const outside=kit()
  outsidePaving(outside)
  const {pos,nor,ix}=outside.sets.solid,uv=[]
  for(let i=0;i<pos.length;i+=3)uv.push(pos[i],-pos[i+2])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix)
  g.computeBoundingSphere()
  add('屋外の舗装',g,light.material(1))
 }
 const solid=add('建具と什器',geometry(k.sets.solid),M.solid),print=add('印刷と絵付け',geometry(k.sets.print),M.print),decal=add('重ね刷り',geometry(k.sets.decal),M.decal,-3),pane=add('ガラス',geometry(k.sets.pane),M.pane,-2)
 // 複製する小物。
 const turn=new T.Matrix4().makeBasis(new T.Vector3(A[0],0,A[1]),new T.Vector3(0,1,0),new T.Vector3(-A[1],0,A[0])).setPosition(O[0],0,O[1])
 const frame=(u,y,v,a,s,h=s)=>new T.Matrix4().compose(new T.Vector3(u,y,v),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a),new T.Vector3(s,h,s)).premultiply(turn)
 function crowd(name,b,rows,mat,make){
  const g=geometry(b),m=new T.InstancedMesh(g,mat,rows.length);m.name='東公式店 '+name;m.userData.group=46;m.matrixAutoUpdate=false
  rows.forEach((r,i)=>m.setMatrixAt(i,make(r)));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();meshes.push(m);list.push(m);own.push(m);return m
 }
 const toys=[crowd('ぬいぐるみの山',plush(mobile?1:2),put.plush,M.solid,([u,y,v,a,s])=>frame(u,y,v,a,s)),crowd('棚のぬいぐるみ',plush(0),put.small,M.solid,([u,y,v,a,s])=>frame(u,y,v,a,s))]
 const lampMat=(x,y,z)=>new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,vertexShader:lampVert,fragmentShader:lampFrag,uniforms:{...light.uniforms,ink,fit:{value:new T.Vector3(x,y,z)}}})
 const lamps=[]
 for(const [name,b,rows,mat,scale]of [['提灯',lantern(false,mobile?10:14),put.round,lampMat(.125,.84,22),r=>[r,r]],['会計上の提灯',lantern(true,mobile?10:14),put.long,lampMat(.235,.78,40),r=>[r,r]],['大提灯',lantern(true,20),put.large,lampMat(.36,.84,46),r=>[r*1.75,r*1.6]]]){
  const m=crowd(name,b,rows,mat,([u,y,v,a,,s])=>frame(u,y,v,a,...scale(s))),word=new Float32Array(rows.length*4),c=new T.Color()
  rows.forEach((r,i)=>{word.set(paper.rect(r[4]),4*i);c.setHex(r[6]).convertLinearToSRGB();m.setColorAt(i,c)});m.geometry.setAttribute('word',new T.InstancedBufferAttribute(word,4));m.instanceColor.needsUpdate=true;lamps.push(m)
 }
 // 暖簾は独立した布。切れ目ごとに別の面で、裾へ向かって広がる。
 const cloths=[]
 function noren(cell,a,b,top,low,n,at,out,dim=0){
  const pos=[],uv=[],fin=[],col=[],ix=[],rx=8,ry=12,rect=paper.rect(cell),nor=[]
  for(let i=0;i<n;i++)for(let y=0;y<=ry;y++)for(let x=0;x<=rx;x++){const s=(i+x/rx)/n,t=y/ry,j=pos.length/3,cut=Math.max(0,(.62-t)/.62),wide=(b-a)/n,f=((x/rx-.5)*-(.006+.12*cut)+cut*cut*[.05,-.03,.035,-.05,.04,-.02,.05,-.04][i%8])*wide;pos.push(...world(...at(a+(b-a)*s+f,low+(top-low)*t+.012*cut*Math.sin(i*2.1),.018*Math.sin((x/rx+i*.37)*7.4)*(1.15-t)+cut*.035*Math.sin(Math.PI*x/rx)*(i%2?1:-.6))));nor.push(out[0],0,out[1]);uv.push(s,t);fin.push(7,0,0,255);col.push(1,1,1);if(x<rx&&y<ry)ix.push(j,j+1,j+rx+2,j+rx+2,j+rx+1,j)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('fin',new T.Uint8BufferAttribute(Uint8Array.from(fin),4,true));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=.8
  const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,vertexShader:clothVert,uniforms:{...light.uniforms,ink,rect:{value:new T.Vector4(...rect)},hang:{value:new T.Vector4(out[0],out[1],dim,b-a)}},fragmentShader:varying+air+roomLight+`
varying vec4 mark;uniform sampler2D ink;uniform vec4 rect,hang;
void main(){
  if(P.y<captureFloor)discard;
  vec4 k=texture2D(ink,rect.xy+U*rect.zw);vec3 base=mix(vec3(.90,.885,.86),k.rgb/max(k.a,.004),k.a);
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);float away=dot(n,view)<0.?1.:0.,on=lampOn();
  // 和紙糸の平織り。近くで縦横の糸むらが見え、離れると平均へ戻る。
  vec2 t=vec2(U.x*5.2*620.,U.y*560.);float w=max(fwidth(t.x),fwidth(t.y)),fine=1.-smoothstep(.5,1.8,w);
  base*=1.+fine*.10*sin(t.x*3.1416)*sin(t.y*3.1416);base*=.975+.035*soft2(vec2(U.x*38.,U.y*5.))+.012*soft2(vec2(U.x*17.,U.y*31.));
  float fold=.90+.10*dot(n,normalize(vec3(-.7,.1,-.5)))+.022*sin(U.x*52.);
  float sunny=sat(dot(sun,vec3(${(-A[1]).toFixed(5)},.35,${A[0].toFixed(5)}))*.8+.45);
  vec3 lit=mix(vec3(.90,.905,.92)*(.62+.52*sunny),vec3(.76,.68,.57),on)*(1.-hang.z);lit=mix(lit,lit*vec3(.92,.86,.76)+vec3(.05,.04,.02),away);
  gl_FragColor=vec4(clamp(haze(base*fold*lit,P),0.,16.),1.);
}`});mat.allowOverride=false
  cloths.push(add('暖簾',g,mat))
 }
 noren(C.noren,12.87,17.99,3.335,1.42,8,(u,y,o)=>[u,y,face+.17+o],[-A[1],A[0]])
 noren(C.norenOut,leave[1]-.05,leave[0]+.05,2.88,1.43,3,(v,y,o)=>[flank-.17-o,y,v],[-A[0],-A[1]],.30)
 let canvas=null,ctx=null,next=0,ready=false,closed=false
 for(const m of [print,decal])m.visible=false
 function draw(all){
  if(ready||closed)return
  if(!canvas){canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d')}
  // 1フレームの作業を約5msに抑え、近くでは一度に仕上げる。
  const from=performance.now();do paper.draw(ctx,paper.cells[next++]);while(next<paper.cells.length&&(all||performance.now()-from<5))
  if(next<paper.cells.length)return
  const t=new T.CanvasTexture(canvas);t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=mobile?3:Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||4)
  fixedPrint(t);own.push(t);ink.value=t;ready=true;canvas=ctx=null
 }
 return {
  floor,
  update(camera){
   if(closed)return
   const [u,v]=local(camera.position.x,camera.position.z),d=Math.hypot(Math.max(L-u,0,u-R),Math.max(rear-v,0,v-front),Math.max(0,camera.position.y-7))
   if(d<77)draw(d<27)
   const near=d<95
   print.visible=ready&&d<150;far.visible=!print.visible;decal.visible=ready&&d<90
   for(const m of toys)m.visible=d<34;for(const m of lamps)m.visible=near||d<150
   for(const m of cloths)m.visible=d<150
  },
  dispose(){if(closed)return;closed=true;for(const o of own)o.dispose?.();if(canvas)canvas.width=canvas.height=1;canvas=ctx=null},
  stats:()=>({triangles:list.reduce((n,m)=>n+m.geometry.index?.count/3*(m.count||1)||n,0),sheet:[W,H]})
 }
}
