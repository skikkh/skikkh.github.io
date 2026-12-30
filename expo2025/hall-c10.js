// C10 モナコ館の館内。近景5の読込後に取り付け、主棟・グリーンラボ・海の展示館を続けて歩けるようにする。
// 主棟とラボの外壁は近景5、海の展示館の外壁は近景6にある。後者は読み込まれた時だけ扉の面を退ける。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {core,lab,sea,F1} from './hall-c10-kit.js'
import {gallery} from './hall-c10-art.js'
import {interior,glazing,seaColor} from './hall-c10-light.js'
import {buildMain,groundMain} from './hall-c10-main.js'
import {buildLab,groundLab,gate} from './hall-c10-lab.js'
import {buildSea,groundSea} from './hall-c10-sea.js'
import {installWine} from './c10-wine.js'

const deg=180/Math.PI
const polar=([a,b],x,z)=>[Math.hypot(x-a,z-b),Math.atan2(z-b,x-a)*deg]

// 条件に合う三角形を潰す。元の添字を控え、戻り値の関数で復元する。
function retire(mesh,test){
 const g=mesh.geometry,index=g.index,p=g.attributes.position
 if(!index?.array||!p?.array)return null
 const saved=[],v=[[0,0,0],[0,0,0],[0,0,0]]
 for(let i=0;i<index.count;i+=3){
  const n=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  for(let j=0;j<3;j++)v[j]=[p.getX(n[j]),p.getY(n[j]),p.getZ(n[j])]
  if(test(v)){saved.push([i,...n]);index.setX(i+1,n[0]);index.setX(i+2,n[0])}
 }
 if(saved.length)index.needsUpdate=true
 let done=false
 return {faces:saved,restore(){if(done)return;done=true;if(!index.array)return;for(const [i,,b,c] of saved){index.setX(i+1,b);index.setX(i+2,c)}if(saved.length)index.needsUpdate=true}}
}

// 主棟の芯とラボを包む、不透明な硝子の写真面。
const pane=v=>v.every(([x,y,z])=>{
 const [r,a]=polar(core,x,z);// 折れ面の中点は円より最大6cm内側にある。
 if(r>4.43&&r<4.54&&y<5.2&&a>-69.8&&a<101.6)return true
 const [q]=polar(lab,x,z);return Math.abs(q-3.036)<.03&&y<3.75
})
// 半径がそろう面に限る。床や庇の三角形は残す。
const upright=v=>{const [a,b,c]=v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);return l>1e-9&&Math.abs(n[1])/l<.2}

// 海の展示館の扉がある、放射方向の二つの面。
const doorway=v=>v.every(([x,y,z])=>{const [r,a]=polar(sea,x,z);return (r>3.8&&r<5.2)&&(Math.abs(a+65)<.75&&y<9.6||Math.abs(a+17.15)<.5&&y<2.62)})
const radial=v=>{const r=v.map(([x,,z])=>polar(sea,x,z)[0]);return Math.max(...r)-Math.min(...r)>1}

function openSea(mesh){
 const cut=retire(mesh,v=>doorway(v)&&radial(v)&&upright(v))
 if(!cut||cut.faces.length!==4){cut?.restore();return null}
 // 扉一の面は高さ9.5mまで一枚なので、扉より上を同じ材質と属性で張り直す。
 const g=mesh.geometry,p=g.attributes.position,use=[]
 for(const [,...n] of cut.faces)for(const i of n){const [,a]=polar(sea,p.getX(i),p.getZ(i));if(Math.abs(a+65)<.75&&!use.includes(i))use.push(i)}
 const high=use.filter(i=>p.getY(i)>5),low=use.filter(i=>p.getY(i)<1)
 if(high.length<2||low.length<2){cut.restore();return null}
 const near=(i,l)=>l.slice().sort((a,b)=>Math.hypot(p.getX(a)-p.getX(i),p.getZ(a)-p.getZ(i))-Math.hypot(p.getX(b)-p.getX(i),p.getZ(b)-p.getZ(i)))[0]
 const h=high.slice(0,1).concat(high.find(i=>Math.hypot(p.getX(i)-p.getX(high[0]),p.getZ(i)-p.getZ(high[0]))>.5)),l=h.map(i=>near(i,low)),out=new T.BufferGeometry()
 for(const [name,a] of Object.entries(g.attributes)){
  const n=a.itemSize,array=new (a.array.constructor)(4*n),get=(i,c)=>a.array[i*n+c]
  for(let c=0;c<n;c++)[[l[0],h[0]],[l[1],h[1]]].forEach(([u,v],s)=>{const t=(2.55-p.getY(u))/(p.getY(v)-p.getY(u));array[s*n+c]=get(u,c)+(get(v,c)-get(u,c))*t;array[(3-s)*n+c]=get(v,c)})
  out.setAttribute(name,new T.BufferAttribute(array,n,a.normalized))
 }
 out.setIndex([0,1,2,0,2,3]);out.computeBoundingSphere()
 const part=new T.Mesh(out,mesh.material);part.name='C10 海の展示館の扉上の外壁';part.userData.group=6;part.onBeforeRender=mesh.onBeforeRender
 mesh.add(part)
 return {mesh,part,close(){part.removeFromParent();out.dispose();cut.restore()}}
}

export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const shell=meshes.find(m=>m.userData?.label==='3-5-0')||meshes[1]
 const art=gallery(mobile),state={time:{value:0},sea:{value:new T.Vector3(1,1,1)}}
 const paint=interior(light,art,state),glass=glazing(light,art.film),glassPlain=glazing(light,art.film),glassSea=glazing(light,art.film)
 const cut=retire(shell,v=>upright(v)&&pane(v))
 // 既存の入口部材のうち、硝子の写真を貼った残り壁だけを隠す。枠と縦桟は生かす。
 const rest=[];for(const top of meshes)top.traverse(m=>{
  if(!m.isMesh||m===shell||m.isInstancedMesh)return
  const p=m.geometry?.attributes?.position;if(p?.count!==39||!p.array)return
  m.updateWorldMatrix(true,false)
  let inside=true;const q=new T.Vector3();for(let i=0;i<p.count;i++){const {x,z}=q.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(x<36||x>37.1||z<-270.2||z>-268.6)inside=false}
  if(inside&&m.visible){m.visible=false;rest.push(m)}
 })
 // 三棟で材質を分けておくと、近景の解放時に互いの寿命へ影響しない。
 const paintLab=interior(light,art,state),paintSea=interior(light,art,state)
 const parts=[buildMain(null,paint,glassPlain),buildLab(null,paintLab,glass),buildSea(null,paintSea,glassSea,mobile)]
 for(const {mesh,pane} of parts){if(mesh)meshes.push(mesh);if(pane)attachDetail(mesh,pane)}
 const wine=installWine({main:parts[0].mesh,shell,paint,light,mobile,retire})
 art.step()

 let wait=1,opened=null,scene=null,last=null,gone=false
 const find=()=>{
  scene=parts[0].mesh.parent
  if(!scene)return
  const target=scene.children.find(m=>m.userData?.label==='3-6-0'&&m.geometry?.index)
  if(opened&&opened.mesh!==target){opened.close();opened=null}
  if(!opened&&target)opened=openSea(target)
 }
 return {
  floor(x,z,eyeY=F1+1.67){
   // 三棟の外では何も返さず、庭と広場は既存の判定へ任せる。
   if(x<17||x>40.6||z<-275||z>-233)return
   const above=wine.floor(x,z,eyeY);if(above!==undefined)return above
   const near=(o,r)=>{const u=x-o[0],v=z-o[1];return u*u+v*v<r*r}
   if(near(lab,3.95)){const y=groundLab(x,z);if(y!==undefined)return y}
   if(near(core,8.4)){const y=groundMain(x,z,eyeY);if(y!==undefined)return y}
   if(near(sea,6.4))return groundSea(x,z)
  },
  update(camera,seconds){
   if(gone)return
   const t=Number.isFinite(seconds)?seconds:performance.now()/1000
   state.time.value=t%3600;seaColor(t,state.sea.value)
   if(art.step&&last!=='done')last=art.step()===0?'done':null
   wine.update(camera,t)
   if(--wait<=0){wait=30;find()}
  },
  dispose(){
   if(gone)return;gone=true
   wine.dispose()
   if(opened){opened.close();opened=null}
   for(const m of rest)m.visible=true
   cut?.restore()
   for(const {mesh,pane} of parts)for(const m of [pane,mesh])if(m){m.removeFromParent();m.geometry.dispose()}
   for(const m of [paint,paintLab,paintSea,glass,glassPlain,glassSea])m.dispose()
   art.dispose();parts.length=0
  }
 }
}
export {gate}
