// 東ゲート店（オフィシャルストア　MARUZEN JUNKUDO〈マルゼン ジュンクドー〉、建物46の左の店）の外装と店内。
// 青い列の終わりの自動扉から入り、売場と会計15台の前を通って、側面の奥の自動扉から右の店との間の通路へ出る。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {O,A,L,R,front,rear,wing,porch,step2,world,local,floor} from './b46-maruzen-plan.js'
import {kit,geometry,materials,sheet} from './b46-maruzen-kit.js'
import {cladding,store,paving} from './b46-maruzen-build.js'
import {prints} from './b46-maruzen-print.js'
import {goods,toy} from './b46-maruzen-goods.js'

// 元の外壁のうち、この店の正面と側面の板だけを外す。屋根、笠木、左の棟、奥の連結棟、通路の梁と膜は残す。
function open(meshes){
 const base=meshes.find(m=>m.userData.label==='3-46-0'),old=meshes.find(m=>m.name==='一般施設215')
 if(!base?.geometry?.index||!old?.geometry?.attributes?.position)throw Error('東丸善 元の外装が見つかりません')
 const g=base.geometry,I=g.index.array,p=g.attributes.position,cut=[]
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1]&&I[j]===I[j+2])continue
  const q=[0,1,2].map(i=>{const k=I[j+i],[u,v]=local(p.getX(k),p.getZ(k));return [u,p.getY(k),v]}),all=f=>q.every(f)
  if(all(([u,,v])=>Math.abs(v-front)<.03&&u>wing-.03&&u<R+.03)||all(([u,,v])=>Math.abs(u-R)<.02&&v>rear-.02&&v<front+.03))cut.push(j)
 }
 if(cut.length<18)throw Error('東丸善 外壁の面数が変わりました '+cut.length)
 // 建具215 は建物の局所座標。この店の暗い硝子の面と桟だけを外し、右の店と通路の分は残す。
 const h=old.geometry,a=h.attributes.position,keep=[]
 for(let i=0;i<a.count;i+=3){
  const mine=[0,1,2].every(k=>{const u=a.getX(i+k),y=a.getY(i+k),v=a.getZ(i+k);return y<3.3&&(u>-6.86&&u<-.78&&v>7.4&&v<7.75||u>-1.02&&u<-.78&&v>-14.1&&v<7.75)})
  if(!mine)keep.push(i,i+1,i+2)
 }
 if(keep.length===a.count)throw Error('東丸善 建具の位置が変わりました')
 // ここから書き換える。上の確認が一つでも外れたら元の形のまま残る。
 const venue=g.attributes.venue?.getX(I[cut[0]])||0;for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true
 const t=new T.BufferGeometry();for(const [name,q]of Object.entries(h.attributes)){const w=q.itemSize,v=new q.array.constructor(keep.length*w);keep.forEach((i,j)=>{for(let k=0;k<w;k++)v[j*w+k]=q.array[i*w+k]});t.setAttribute(name,new T.BufferAttribute(v,w,q.normalized))}
 t.computeBoundingSphere();old.geometry=t;h.dispose()
 return {venue,removed:[cut.length,(a.count-keep.length)/3]}
}

export function installHall({meshes,light,renderer,mobile}){
 // 46番には他の店も入る。形が合わなければ、この店だけ元の外装のまま譲る。
 let venue,removed;try{({venue,removed}=open(meshes))}catch(e){console.warn(e.message);return {floor(){},update(){},dispose(){},stats:()=>null}}
 const own=[],list=[]
 const paper=sheet(mobile?2048:4096,mobile?.5:1),C=prints(paper),[W,H]=paper.pack(),shop=kit(),stock=kit()
 store(shop,C,mobile);const put=goods(stock,C,mobile)
 for(const k of [shop,stock]){paper.place(k.sets.print);paper.place(k.sets.decal)}
 const blank=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);blank.needsUpdate=true;own.push(blank)
 const ink={value:blank},M=materials(light,ink)
 const add=(name,g,mat,order=0)=>{const m=new T.Mesh(g,mat);m.name='東丸善 '+name;m.userData.group=46;m.renderOrder=order;m.matrixAutoUpdate=false;meshes.push(m);list.push(m);return m}
 // 板張りの外装は、会場の日射と建物ごとの夜間照明で受ける。木目は右の店と同じ細かさ。
 {
  const s=cladding(),g=new T.BufferGeometry(),n=s.pos.length/3
  for(const [k,v,w]of [['position',s.pos,3],['normal',s.nor,3],['color',s.col,3],['uv',s.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,w))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1));g.computeBoundingSphere()
  const mat=light.material(0,null,[1,1,1],true,true,46)
  if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  {vec2 g=vec2(U.x*52.,U.y*1.7),i=floor(g),f=fract(g);f=f*f*(3.-2.*f);
   vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);
   base*=1.+(mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5)*.16*(1.-smoothstep(9.,38.,length(cameraPosition-P)));}`)
  add('板張りの外装',g,mat)
 }
 // 戸口の外のすり付けは、広場の舗装と同じ材質。
 {
  const k=kit();paving(k,porch,step2)
  const {pos,nor,ix}=k.sets.solid,uv=[],g=new T.BufferGeometry();for(let i=0;i<pos.length;i+=3)uv.push(pos[i],-pos[i+2])
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingSphere();add('屋外の舗装',g,light.material(1))
 }
 add('建具と内装',geometry(shop.sets.solid),M.solid)
 const print=add('看板と壁の絵',geometry(shop.sets.print),M.print),decal=add('硝子の絵',geometry(shop.sets.decal),M.decal,-3);add('硝子',geometry(shop.sets.pane),M.pane,-2)
 const inner=[add('什器',geometry(stock.sets.solid),M.solid),add('ケースの硝子',geometry(stock.sets.pane),M.pane,-2)],wares=add('商品と案内札',geometry(stock.sets.print),M.print)
 // 人形は同じ形を並べる。
 const turn=new T.Matrix4().makeBasis(new T.Vector3(A[0],0,A[1]),new T.Vector3(0,1,0),new T.Vector3(-A[1],0,A[0])).setPosition(O[0],0,O[1]),up=new T.Vector3(0,1,0)
 for(const [name,rows,level]of [['ぬいぐるみの山',put.big,mobile?0:1],['棚の上の人形',put.small,0]]){
  const m=new T.InstancedMesh(geometry(toy(level)),M.solid,rows.length);m.name='東丸善 '+name;m.userData.group=46;m.matrixAutoUpdate=false
  rows.forEach(([u,y,v,a,s],i)=>m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(u,y,v),new T.Quaternion().setFromAxisAngle(up,a),new T.Vector3(s,s,s)).premultiply(turn)))
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();meshes.push(m);list.push(m);own.push(m);inner.push(m)
 }
 let canvas=null,ctx=null,next=0,ready=false,closed=false
 for(const m of [print,decal,wares])m.visible=false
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
   if(d<95)draw(d<24)
   print.visible=ready&&d<190;decal.visible=ready&&d<90
   const near=d<(mobile?38:58);for(const m of inner)m.visible=near;wares.visible=ready&&near
  },
  dispose(){if(closed)return;closed=true;for(const o of own)o.dispose?.();if(canvas)canvas.width=canvas.height=1;canvas=ctx=null},
  stats:()=>({triangles:list.reduce((n,m)=>n+(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3*(m.count||1),0),sheet:[W,H],removed})
 }
}
