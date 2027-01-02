import {colorPassOnly} from './light.js'
import * as T from './lib/three.module.min.js'
import {recordText} from './ext-common-l-record.js'
import {typeface,inkGeometry,inkVertex,inkFragment} from './outline-type.js'
import outlines from './ext-l-glyphs.js'
import more from './ext-l-glyphs-more.js'
// 外装の表示の字を、画像に描かず輪郭から塗るための共通の口。
// 描く側: canvas.getContext('2d') を pen2d(canvas) に替えるだけ。
// 貼る側: 原稿を描く所を inked(材質,画像の入れ物,()=>描く関数()) で包み、できた画像の字を follow(材質,画像の入れ物) で同じ面の上へ付ける。
// inked の外で描いた原稿は、今まで通り字も画像に入る。付け忘れても字が消えない。
for(const k in more)Object.assign(outlines[k],more[k])
const font=typeface(outlines),shapes=new Map()
export const glyphs=(ch,weight,name)=>shapes.get(ch)?.g||font(ch,weight,name)
// 縁取り用に、字の輪郭を外へ wide/2（1em=1）だけ広げた形。上に本来の字を塗って使う。
glyphs.expand=(ch,weight,name,wide)=>{
  const g=font(ch,weight,name),key='縁'+g.id+'|'+wide.toFixed(3)
  if(shapes.has(key))return key
  const h=wide*500,loops=loopsOf(outlines[g.font][ch][1])
  const area=q=>q.reduce((s,c)=>s+c[0]*c[5]-c[4]*c[1],0),turn=Math.sign(loops.map(area).sort((a,b)=>Math.abs(b)-Math.abs(a))[0]||1)
  const curves=[];let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
  const unit=(a,b)=>{const l=Math.hypot(a,b);return l>1e-6?[b/l*turn,-a/l*turn]:null}
  const join=(a,b)=>{const k=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/k*h,(a[1]+b[1])/k*h]}
  for(const q of loops){
    const n0=q.map(c=>unit(c[2]-c[0],c[3]-c[1])||unit(c[4]-c[0],c[5]-c[1])),n1=q.map(c=>unit(c[4]-c[2],c[5]-c[3])||unit(c[4]-c[0],c[5]-c[1]))
    const at=q.map((c,i)=>{const o=join(n1[(i+q.length-1)%q.length],n0[i]);return [c[0]+o[0],c[1]+o[1]]})
    q.forEach((c,i)=>{const a=at[i],b=at[(i+1)%q.length],o=join(n0[i],n1[i]),e=[a[0],a[1],c[2]+o[0],c[3]+o[1],b[0],b[1]]
      x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);if(a[1]!==b[1])curves.push(e)})
  }
  shapes.set(key,{S:1,g:{id:key,ch,curves,adv:g.adv,x0:x0/1e3,x1:x1/1e3,y0:-y1/1e3,y1:-y0/1e3}})
  return key
}
// 輪郭の文字列を、閉じた輪ごとの二次曲線の並びへ戻す（水平の線も残す）。
const D=Object.fromEntries([...'-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz~'].map((c,i)=>[c,i]))
function loopsOf(path){
  const list=[];let i=0,x=0,y=0,sx=0,sy=0,q=null
  const n=()=>{let v=0,s=0,d;do{d=D[path[i++]];v|=(d&31)<<s;s+=5}while(d&32);return v&1?-(v>>1):v>>1}
  const line=(X,Y)=>{if(X!==x||Y!==y)q.push([x,y,(x+X)/2,(y+Y)/2,X,Y]);x=X;y=Y}
  const close=()=>{if(q){const X=x,Y=y;line(sx,sy);x=X;y=Y;if(q.length>1)list.push(q)}}
  while(i<path.length){
    const op=path[i++]
    if(op==='!'){close();x+=n();y+=n();sx=x;sy=y;q=[];continue}
    if(op===','){const a=x,b=y,mx=x+n(),my=y+n();x=mx+n();y=my+n();if(x!==a||y!==b)q.push([a,b,mx,my,x,y])}
    else{const X=x+n();line(X,y+n())}
  }
  close();return list
}
// 厚みのある字を作る時のための、閉じた輪の並び（単位は1/1000字、上が正）と字送り。
export const glyphLoops=(ch,weight,name)=>{const g=font(ch,weight,name);return {loops:loopsOf(outlines[g.font][ch]?.[1]||''),adv:g.adv}}
const written=new WeakMap()
let taking=false
export function pen2d(canvas,options){
  const ctx=canvas.getContext('2d',options)
  return taking?record(canvas,ctx):ctx
}
// 必ず follow か inkMesh で字を付ける原稿だけに使う。
export function record(canvas,ctx=canvas.getContext('2d')){
  const r=recordText(ctx,glyphs);r.size=[canvas.width,canvas.height]
  written.set(canvas,r);globalThis.__inkAudit?.push(r)
  return r.ctx
}
export const runsOf=canvas=>written.get(canvas)?.runs||[]
// 同じ画布に描き直す前に、前の字を捨てる。
export const restart=canvas=>{runsOf(canvas).length=0}
const reader=(mat,tex)=>{
  const names=Object.keys(mat.uniforms||{}).filter(k=>mat.uniforms[k]?.value===tex)
  return names.length===1?new RegExp('texture2D\\('+names[0]+',(?:[^()]|\\([^()]*\\))*\\)','g'):null
}
const solid=/gl_FragColor=vec4\((.*),([\w.]+)\);/g
export function inked(mat,tex,draw){
  const read=reader(mat,tex),f=mat.fragmentShader||''
  if(!read||!read.test(f)||f.search(solid)<0||mat.defines?.SIGN_FILM||mat.defines?.PRINT_ATLAS){console.warn('輪郭の字: 材質の式が想定と違うため、字を画像のまま描きます '+mat.name);return draw()}
  const before=taking;taking=true
  // 携帯では転送後に画布を縮めるので、描いた時の大きさを一緒に残す。
  try{const image=draw(),r=written.get(image);if(r)r.size=[image.width,image.height];return image}finally{taking=before}
}
// 材質が使う範囲だけの三角形。1つの形を複数の材質で塗り分けている物や、印刷でない面が混じる物に、よその字を付けない。
function part(geometry,group,keep){
  if(!group&&!keep)return geometry
  const all=geometry.index?.array??Array.from({length:geometry.attributes.position.count},(_,i)=>i),list=[]
  for(let i=group?.start??0,end=group?group.start+group.count:all.length;i<end;i+=3)if(!keep||keep(all[i]))list.push(all[i],all[i+1],all[i+2])
  const g=new T.BufferGeometry();for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k])
  g.setIndex(list);return g
}
// 会場の座標は数百mあり、頂点ごとに約0.03mmの丸めが出る。下地と重なった字が欠けないよう、視線に沿って約1mm手前の奥行きにする（画面の位置は動かない）。
const nearer='gl_Position.z+=projectionMatrix[3][2]*(.001/max(gl_Position.w,.05)+.0004)-.0003;\n}'
// 同じ明かり、同じ仕上げで、下地の色だけを字の色に替える。
export function lettered(host,tex,texture){
  const read=reader(host,tex),f=host.fragmentShader
  if(!read||f.search(read)<0||f.search(solid)<0||host.defines?.SIGN_FILM||host.defines?.PRINT_ATLAS)throw Error('材質の式が想定と違います')
  // 紙(10)と布(11)は艶だけの違いなので、字は紙の式にそろえ、作る式の種類を減らす。
  const m=new T.ShaderMaterial({defines:{...host.defines},uniforms:{...host.uniforms,...(host.uniforms.kind?{kind:{value:+host.uniforms.kind.value===11?10:+host.uniforms.kind.value}}:null),inkData:{value:texture}},
    vertexShader:inkVertex[0]+host.vertexShader.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/,s=>s+inkVertex[1]).replace(/\}\s*$/,nearer),
    fragmentShader:inkFragment+f.replace(read,'vec4(inkC,1.)').replace(solid,'gl_FragColor=vec4($1,$2*inkTexel().a);').replace(/gl_FragColor\.a=(?!=)/g,'gl_FragColor.a*='),
    vertexColors:host.vertexColors,side:host.side,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
  m.defaultAttributeValues={...host.defaultAttributeValues}
  m.onBeforeCompile=host.onBeforeCompile;m.customProgramCacheKey=host.customProgramCacheKey
  m.allowOverride=false;m.forceSinglePass=true
  return colorPassOnly(m)
}
// 共通の部品は、面の三角形ごと、升目ごとに字を並べるので、原稿で先に塗った地の形が後の字を覆うことがある。
// 地や絵の形（outline）がある原稿だけ、描いた順に並べ直す。alpha は四角の角ごとに1回読まれるので、読まれた順で元の番号が分かる。
function ordered(geometry,runs,glyphs,size,options){
  if(!runs.some(r=>r.ch[0]==='形'&&r.ch.length>1))return inkGeometry(geometry,runs,glyphs,size,options)
  const read=[],made=inkGeometry(geometry,runs.map((r,i)=>Object.defineProperty({...r},'alpha',{get(){read.push(i);return r.alpha??1}})),glyphs,size,options)
  if(!made.count)return made
  if(read.length!==made.count*4)throw Error('輪郭の字: 並べ直す数が合いません')
  const index=Array.from({length:made.count},(_,q)=>q).sort((a,b)=>read[a*4]-read[b*4]||a-b)
  made.geometry.setIndex(index.flatMap(q=>[q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3]))
  return made
}
// mesh に貼った画像 tex の字を、mesh の子として付ける。数を並べた物（InstancedMesh）は同じ並びを使う。
export function inkMesh(mesh,host,tex,{group=null,keep=null,ready=null}={}){
  const image=tex.image,runs=runsOf(image);if(!runs.length)return null
  const made=ordered(part(mesh.geometry,group,keep),runs,glyphs,written.get(image).size,{flip:tex.flipY})
  if(!made.count){made.texture.dispose();made.geometry.dispose();return null}
  const mat=lettered(host,tex,made.texture),ink=mesh.isInstancedMesh?new T.InstancedMesh(made.geometry,mat,mesh.count):new T.Mesh(made.geometry,mat)
  if(mesh.isInstancedMesh){ink.instanceMatrix=mesh.instanceMatrix;ink.instanceColor=mesh.instanceColor;ink.frustumCulled=mesh.frustumCulled}
  ink.name=mesh.name+'の字';ink.renderOrder=mesh.renderOrder+(host.transparent?.5:0)
  mesh.add(ink);ink.updateMatrixWorld(true)
  if(ready)ready(ink)
  let live=true
  const drop=()=>{if(!live)return;live=false;ink.removeFromParent();made.geometry.dispose();made.texture.dispose();mat.dispose()}
  mesh.geometry.addEventListener('dispose',drop);host.addEventListener('dispose',drop)
  return {drop,count:made.count,lost:made.lost}
}
// 式の準備を裏で済ませてから字を出す。近づいた時に画面を止めない。
function later(renderer,camera,scene){
  if(!renderer.isWebGLRenderer||!renderer.compileAsync)return null
  const target=renderer.getRenderTarget()
  return ink=>{
    ink.visible=false
    const show=()=>{ink.visible=true}
    setTimeout(()=>{
      const back=renderer.getRenderTarget()
      let done
      ink.visible=true
      try{renderer.setRenderTarget(target);done=renderer.compileAsync(ink,camera,scene)}
      catch{return}
      finally{renderer.setRenderTarget(back)}
      ink.visible=false
      done.then(show,show)
    },0)
  }
}
// この材質と原稿を使う面が描かれる時に、面ごとに1回だけ字を付ける。同じ原稿を何枚に分けて貼っていても、全部に付く。
const followed=new WeakSet()
export function follow(mat,tex){
  if(followed.has(mat)||!tex)return mat
  followed.add(mat)
  // 外壁の写真の色を直す処理（wallTones など10か所）は、kind が 0 の材質を全部作り直し、ここで付けた続きを失わせる。
  // 印刷の面は写真の壁ではないので対象から外す。描く値は 0 のままで、式の種類も増えない。
  if(mat.uniforms?.kind?.value===0)mat.uniforms.kind={value:Object(0)}
  const seen=new WeakSet(),previous=mat.onBeforeRender
  let on=true
  mat.onBeforeRender=function(renderer,scene,camera,geometry,object,group){
    if(on&&!seen.has(object)&&runsOf(tex.image).length){
      seen.add(object)
      try{inkMesh(object,mat,tex,{group:mat.userData.wholeInk?null:group,ready:later(renderer,camera,scene)})}catch(e){console.error('輪郭の字: '+object.name+' '+e.message)}
    }
    return previous.apply(this,arguments)
  }
  mat.addEventListener('dispose',()=>{on=false;followed.delete(mat)})
  return mat
}
// 光を受けない面（表示器など、MeshBasicMaterial の画像）の字。描き直すたびに refresh を呼ぶ。
export function screenInk(mesh){
  const old=mesh.getObjectByName('表示の字');if(old){old.removeFromParent();old.geometry.dispose();old.material.uniforms.inkData.value.dispose();old.material.dispose()}
  const tex=mesh.material.map,runs=runsOf(tex.image);if(!runs.length)return null
  const made=ordered(mesh.geometry,runs,glyphs,written.get(tex.image).size,{flip:tex.flipY})
  const mat=new T.ShaderMaterial({uniforms:{inkData:{value:made.texture}},side:mesh.material.side,transparent:true,depthWrite:false,
    vertexShader:inkVertex[0]+'void main(){'+inkVertex[1]+'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'+nearer,
    fragmentShader:inkFragment+'void main(){vec4 q=inkTexel();gl_FragColor=vec4(mix(q.rgb/12.92,pow((q.rgb+.055)/1.055,vec3(2.4)),step(.04045,q.rgb)),q.a);\n#include <colorspace_fragment>\n}'})
  const ink=new T.Mesh(made.geometry,mat);ink.name='表示の字';ink.renderOrder=mesh.renderOrder;mesh.add(ink);ink.updateMatrixWorld(true)
  return ink
}
// 原稿 canvas の字を、mesh の子として紙と同じ明かりで付ける。式の中で画像を切り替えている面のための口。
// uv(u,v,x,y,z) は、面のUVを原稿のUV（上が1）へ直す。その面でなければ null を返す。
// kind は下地の材質の種別。リングの下の車体や鉄（2、5）の字は、下地と同じ番号にしないと夜の灯りが当たらず沈む。
// tail は最後に足す式（光る字は 'result=inkC*(…);'、夜だけ光を足す字は 'result+=…;'）。
export function sheet(mesh,canvas,light,{uv=(u,v)=>[u,v],tail='',name='字',kind=10}={}){
  const runs=runsOf(canvas);if(!runs.length)return null
  const from=mesh.geometry,at=from.attributes.uv,p=from.attributes.position,all=from.index?.array??Array.from({length:p.count},(_,i)=>i)
  const list=[],flat=new Float32Array(at.count*2),ok=new Uint8Array(at.count)
  for(let i=0;i<at.count;i++){const q=uv(at.getX(i),at.getY(i),p.getX(i),p.getY(i),p.getZ(i));if(q){ok[i]=1;flat[2*i]=q[0];flat[2*i+1]=q[1]}}
  for(let i=0;i<all.length;i+=3)if(ok[all[i]]&&ok[all[i+1]]&&ok[all[i+2]])list.push(all[i],all[i+1],all[i+2])
  const g=new T.BufferGeometry();g.setAttribute('position',p)
  if(from.attributes.normal)g.setAttribute('normal',from.attributes.normal)
  else{const h=from.clone();h.computeVertexNormals();g.setAttribute('normal',h.attributes.normal)}
  if(from.attributes.venue)g.setAttribute('venue',from.attributes.venue)
  g.setAttribute('uv',new T.BufferAttribute(flat,2));g.setIndex(list)
  const made=ordered(g,runs,glyphs,written.get(canvas).size)
  if(!made.count){console.error('輪郭の字: 付ける面が見つかりません '+name);made.texture.dispose();made.geometry.dispose();return null}
  const tex=new T.Texture(canvas),host=light.material(kind,tex,[1,1,1])
  if(tail){
    const mark='if(any(isnan(result))';if(!host.fragmentShader.includes(mark))throw Error('輪郭の字: 式を足す所がありません')
    host.fragmentShader=host.fragmentShader.replace(mark,tail+'\n'+mark)
  }
  const ink=new T.Mesh(made.geometry,lettered(host,tex,made.texture));ink.name=name;ink.renderOrder=mesh.renderOrder+(mesh.material.transparent?.5:0)
  mesh.add(ink);ink.updateMatrixWorld(true)
  let live=true
  const drop=()=>{if(!live)return;live=false;ink.removeFromParent();made.geometry.dispose();made.texture.dispose();ink.material.dispose()}
  from.addEventListener('dispose',drop);mesh.material.addEventListener('dispose',drop)
  return ink
}
// 会場の座標で置いた四角（左上 at、横 right、縦 down）に付ける。元の面が板でなく、式で位置を決めていた字のための口。
export function plate(parent,canvas,light,{at,right,down,tail='',name,kind}){
  const inverse=(parent.updateWorldMatrix(true,false),parent.matrixWorld.clone().invert()),a=new T.Vector3(...at),r=new T.Vector3(...right),d=new T.Vector3(...down)
  const p=[a,a.clone().add(r),a.clone().add(r).add(d),a.clone().add(d)].map(v=>v.applyMatrix4(inverse)),g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeVertexNormals()
  const holder=new T.Mesh(g,new T.MeshBasicMaterial({visible:false}));holder.name=name+'の台';parent.add(holder)
  return sheet(holder,canvas,light,{tail,name,kind})
}
// 書体に無い形の字（手で起こした輪郭や、太さのそろった線の字）も輪郭のまま塗る。d は M L H V Q C A Z の絶対座標。
// wide を渡すと、その太さの丸い線で塗る（単位は d と同じ）。flatten は d の座標を先に移す式。
// SVGの道筋（大文字も小文字も可）を、閉じた輪ごとの二次曲線 [始点,制御点,終点] の並びにする。直線は中点を制御点にする。角を丸めない。
function trail(d,map){
  const loops=[];let q,x=0,y=0,sx=0,sy=0,cx=0,cy=0,last=''
  const to=(a,b,u,v)=>{const s=map(x,y),e=map(a,b);q.push([s,u===undefined?[(s[0]+e[0])/2,(s[1]+e[1])/2]:map(u,v),e]);x=a;y=b}
  const close=()=>{if(q?.length){if(Math.hypot(x-sx,y-sy)>1e-9)to(sx,sy);loops.push(q)}q=null}
  const N={M:2,L:2,H:1,V:1,Q:4,T:2,C:6,S:4,A:7,Z:0}
  for(const [,op0,rest]of d.matchAll(/([MLHVQTCSAZmlhvqtcsaz])([^MLHVQTCSAZmlhvqtcsaz]*)/g)){
    const v=(rest.match(/-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g)||[]).map(Number),U=op0.toUpperCase(),low=op0!==U
    if(U==='Z'){close();x=sx;y=sy;last='Z';continue}
    for(let i=0;i<v.length;i+=N[U]){
      const p=v.slice(i,i+N[U]),ox=low?x:0,oy=low?y:0
      if(U==='M'&&i===0){close();x=sx=p[0]+ox;y=sy=p[1]+oy;q=[];last='M';continue}
      if(!q){q=[];sx=x;sy=y}
      if(U==='M'||U==='L')to(p[0]+ox,p[1]+oy)
      else if(U==='H')to(p[0]+ox,y)
      else if(U==='V')to(x,p[0]+oy)
      else if(U==='Q'||U==='T'){
        const [u,w]=U==='Q'?[p[0]+ox,p[1]+oy]:/[QT]/.test(last)?[2*x-cx,2*y-cy]:[x,y],n=U==='Q'?2:0
        cx=u;cy=w;to(p[n]+ox,p[n+1]+oy,u,w)
      }else if(U==='C'||U==='S'){
        const n=U==='C'?2:0,[a,b]=U==='C'?[p[0]+ox,p[1]+oy]:/[CS]/.test(last)?[2*x-cx,2*y-cy]:[x,y]
        const c=p[n]+ox,e=p[n+1]+oy,g=p[n+2]+ox,h=p[n+3]+oy,X=x,Y=y
        // 三次曲線は4つの二次曲線に分ける
        const at=(P,A,C,E,t)=>P*(1-t)**3+3*A*t*(1-t)**2+3*C*t*t*(1-t)+E*t**3,dt=(P,A,C,E,t)=>3*((A-P)*(1-t)**2+2*(C-A)*t*(1-t)+(E-C)*t*t)
        for(let k=0;k<4;k++){const t=k/4,r=(k+1)/4;to(k===3?g:at(X,a,c,g,r),k===3?h:at(Y,b,e,h,r),(at(X,a,c,g,t)+at(X,a,c,g,r))/2+(dt(X,a,c,g,t)-dt(X,a,c,g,r))/16,(at(Y,b,e,h,t)+at(Y,b,e,h,r))/2+(dt(Y,b,e,h,t)-dt(Y,b,e,h,r))/16)}
        cx=c;cy=e
      }else{
        const el=document.createElementNS('http://www.w3.org/2000/svg','path'),g=p[5]+ox,h=p[6]+oy
        el.setAttribute('d',`M${x} ${y}A${p.slice(0,5).join(' ')} ${g} ${h}`)
        const n=el.getTotalLength(),K=16,X=[];for(let k=1;k<=2*K;k++)X.push(el.getPointAtLength(n*k/2/K))
        for(let k=0;k<K;k++){const m=X[2*k],e=k===K-1?{x:g,y:h}:X[2*k+1];to(e.x,e.y,2*m.x-(x+e.x)/2,2*m.y-(y+e.y)/2)}
      }
      last=U
    }
  }
  close();return loops
}
const turned=q=>q.map(([a,c,b])=>[b,c,a]).reverse()
const within2=(loop,[x,y])=>{let s=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){const a=loop[i],b=loop[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])s=!s}return s}
export function outline(ctx,d,color,{wide=0,holes='',even=false,map=(x,y)=>[x,y]}={}){
  const canvas=ctx.canvas,r=written.get(canvas)
  if(!r)return false
  const key='形'+d+'|'+holes+'|'+even+'|'+wide+'|'+map(1,2)+'|'+map(3,5)
  if(!shapes.has(key)){
    const curves=[];let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
    const put=(a,c,b)=>{for(const p of [a,c,b]){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
      if(a[1]!==b[1]||c[1]!==a[1])curves.push([a[0]*1e3,-a[1]*1e3,c[0]*1e3,-c[1]*1e3,b[0]*1e3,-b[1]*1e3])}
    if(wide){
      const loops=[];let loop,x=0,y=0
      const el=document.createElementNS('http://www.w3.org/2000/svg','path')
      for(const part of d.match(/M[^M]*/g)){
        el.setAttribute('d',part);const n=el.getTotalLength(),steps=/[QCA]/.test(part)?96:0
        loop=[]
        if(steps)for(let i=0;i<=steps;i++){const q=el.getPointAtLength(n*i/steps);loop.push(map(q.x,q.y))}
        else{
          x=y=0
          for(const [,op,rest]of part.matchAll(/([MLHVZ])([^MLHVZ]*)/g)){
            const v=(rest.match(/-?(?:\d*\.\d+|\d+)/g)||[]).map(Number)
            if(op==='H')for(const a of v){x=a;loop.push(map(x,y))}
            else if(op==='V')for(const a of v){y=a;loop.push(map(x,y))}
            else for(let i=0;i<v.length;i+=2){x=v[i];y=v[i+1];loop.push(map(x,y))}
          }
        }
        if(/Z/.test(part))loop.push(loop[0])
        loops.push(loop)
      }
      const rings=[]
      const add=q=>{let s=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];s+=a[0]*b[1]-b[0]*a[1]});rings.push(wide&&s<0?q.slice().reverse():q)}
      for(const q of loops){
        const h=wide/2
        q.forEach((a,i)=>{
          const b=q[i+1],o=q[i-1],A=o&&Math.atan2(a[1]-o[1],a[0]-o[0]),B=b&&Math.atan2(b[1]-a[1],b[0]-a[0])
          const turn=o&&b?Math.atan2(Math.sin(B-A),Math.cos(B-A)):9
          // 曲がりの緩い継ぎ目は、丸でなく外側の細い三角だけで埋める（曲線の数を減らす）。
          if(Math.abs(turn)>.3)add(Array.from({length:32},(_,k)=>[a[0]+h*Math.cos(k*Math.PI/16),a[1]+h*Math.sin(k*Math.PI/16)]))
          else if(Math.abs(turn)>1e-4){const e=turn>0?-h:h;add([a,[a[0]-e*Math.sin(A),a[1]+e*Math.cos(A)],[a[0]-e*Math.sin(B),a[1]+e*Math.cos(B)]])}
          if(!b)return
          const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)return
          const u=-(b[1]-a[1])/l*h,v=(b[0]-a[0])/l*h
          add([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]])
        })
      }
      for(const q of rings)q.forEach((a,i)=>{const b=q[(i+1)%q.length];put(a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b)})
    }else{
      const body=trail(d,map),loops=body.concat(trail(holes,map)),flat=loops.map(q=>q.flatMap(([a,c,b])=>[a,[(a[0]+2*c[0]+b[0])/4,(a[1]+2*c[1]+b[1])/4]]))
      const spin=q=>q.reduce((s,a,i)=>{const b=q[(i+1)%q.length];return s+a[0]*b[1]-b[0]*a[1]},0),first=spin(flat[0])
      loops.forEach((q,n)=>{
        // holes は穴。even は、重なりの数で外形と穴を分ける（元の描き方が 'evenodd' の形）。向きを外形と逆にそろえる。
        const side=spin(flat[n])*first,deep=even?flat.reduce((s,o,m)=>s+(m!==n&&within2(o,flat[n][0])?1:0),0):0
        for(const [a,c,b]of (even?side*(deep%2?-1:1)<0:n>=body.length&&side>0)?turned(q):q)put(a,c,b)
      })
    }
    // 枠の余白は字の大きさ1に対する値なので、形も高さ1へそろえる。
    const S=Math.max(x1-x0,y1-y0);shapes.set(key,{S,g:{id:key,ch:key,curves:curves.map(c=>c.map(v=>v/S)),adv:(x1-x0)/S,x0:x0/S,x1:x1/S,y0:y0/S,y1:y1/S}})
  }
  const {S}=shapes.get(key),t=ctx.getTransform()
  r.runs.push({ch:key,kind:'fill',weight:400,family:'',m:[t.a*S,t.b*S,t.c*S,t.d*S,t.e,t.f],color,alpha:ctx.globalAlpha})
  return true
}
// 曲がった面、動く布、投影のように、字を四角で重ねられない面のための口。画像を読む式そのものに、輪郭から求めた字を重ねる。
// name=画像の uniform の名前、canvas=record で描いた原稿、flip=画像の flipY、add=true で色を足し合わせる（赤と緑に別の字を入れた原稿用）。
export function within(mat,name,canvas,{flip=true,add=false}={}){
  const runs=runsOf(canvas);if(!runs.length)return mat
  const size=written.get(canvas).size,[W,H]=size,g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([0,H,0,W,H,0,W,0,0,0,0,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3])
  const made=inkGeometry(g,runs,glyphs,size),a=made.geometry.attributes,N=32,LIST=6,cells=Array.from({length:N*N},()=>[]),rows=[]
  for(let q=0;q<made.count;q++){
    const p=k=>[a.position.getX(4*q+k),a.position.getY(4*q+k)],s=k=>[a.inkShape.getX(4*q+k),a.inkShape.getY(4*q+k)]
    // 隅0→1が字の横、0→3が字の縦。画素から字の枠への変換を求める。
    const o=p(0),u=p(1),v=p(3),so=s(0),wx=s(1)[0]-so[0],wy=s(3)[1]-so[1],ax=(u[0]-o[0])/wx,ay=(u[1]-o[1])/wx,bx=(v[0]-o[0])/wy,by=(v[1]-o[1])/wy,det=ax*by-bx*ay
    const ia=by/det,ib=-ay/det,ic=-bx/det,id=ax/det
    rows.push(ia,ib,ic,id, so[0]-ia*o[0]-ic*o[1],so[1]-ib*o[0]-id*o[1],a.inkShape.getZ(4*q),a.inkShape.getW(4*q), a.inkColor.getX(4*q),a.inkColor.getY(4*q),a.inkColor.getZ(4*q),a.inkRow.getX(4*q), a.inkRow.getY(4*q),Math.min(so[0],s(1)[0]),Math.max(so[0],s(1)[0]),0)
    const c=[0,1,2,3].map(p),x=c.map(t=>t[0]/W*N),y=c.map(t=>t[1]/H*N),k=t=>Math.max(0,Math.min(N-1,Math.floor(t)))
    for(let j=k(Math.min(...y));j<=k(Math.max(...y));j++)for(let i=k(Math.min(...x));i<=k(Math.max(...x));i++)cells[j*N+i].push(q+1)
  }
  const most=Math.max(...cells.map(c=>c.length)),deep=Math.max(LIST,Math.ceil(most/4)*4)
  const table=(list,width)=>{const h=Math.ceil(list.length/4/width),f=new Float32Array(width*h*4);f.set(list);const t=new T.DataTexture(f,width,h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
  const per=Math.ceil(deep/4),grid=table(cells.flatMap(c=>[...c,...Array(per*4-c.length).fill(0)]),N*per),data=table(rows,256)
  const call=new RegExp('texture2D\\('+name+',((?:[^()]|\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\))*)\\)','g'),f=mat.fragmentShader
  if(!call.test(f))throw Error('輪郭の字: 画像を読む式がありません '+name)
  Object.assign(mat.uniforms,{inkData:{value:made.texture},inkRuns:{value:data},inkGrid:{value:grid}})
  const tools=inkFragment.replace(/varying vec2 inkP;.*\n/,'').replace(/vec4 inkTexel\(\)[^\n]*\n/,'').replace('float inkCover(vec2 p,vec2 dx,vec2 dy){','float inkCover(vec2 p,vec2 dx,vec2 dy,vec4 inkG){')
  if(/inkP|inkTexel/.test(tools))throw Error('輪郭の字: 部品の式が変わっています')
  mat.fragmentShader='uniform highp sampler2D inkRuns,inkGrid;\n'+tools+`
vec4 inkOver(vec4 under,vec2 uv){
 vec2 q=vec2(uv.x,${flip?'1.-uv.y':'uv.y'})*vec2(${W}.,${H}.),dx=dFdx(q),dy=dFdy(q);
 ivec2 cell=ivec2(clamp(floor(q/vec2(${W}.,${H}.)*${N}.),0.,${N-1}.));
 vec4 four=vec4(0.);
 for(int i=0;i<${most};i++){
  int j=i&3;if(j==0)four=texelFetch(inkGrid,ivec2(cell.x*${per}+(i>>2),cell.y),0);
  int k=int((j==0?four.x:j==1?four.y:j==2?four.z:four.w)+.5)-1;if(k<0)break;
  ivec2 at=ivec2((k&63)<<2,k>>6);
  vec4 m=texelFetch(inkRuns,at,0),t=texelFetch(inkRuns,at+ivec2(1,0),0),c=texelFetch(inkRuns,at+ivec2(2,0),0),e=texelFetch(inkRuns,at+ivec2(3,0),0);
  mat2 b=mat2(m.x,m.y,m.z,m.w);vec2 p=b*q+t.xy;
  if(p.x<e.y||p.x>e.z||p.y<c.w-.1||p.y>c.w+${'16'}.*e.x+.1)continue;
  float a=t.w*inkCover(p,b*dx,b*dy,vec4(t.z,1.,c.w,e.x));
  ${add?'under.rgb+=c.rgb*a;':'under.rgb=mix(under.rgb,c.rgb,a);'}under.a+=a*(1.-under.a);
 }
 return under;
}
`+f.replace(call,(all,at)=>'inkOver('+all+','+at+')')
  made.geometry.dispose()
  mat.addEventListener('dispose',()=>{made.texture.dispose();grid.dispose();data.dispose()})
  mat.needsUpdate=true
  return mat
}
