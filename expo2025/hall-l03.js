// L03 TEAM EXPO パビリオン（建物24-8）。TEステージ、TE4側の前室、ベストプラクティスの三室。
// 隣のTE1・TE2（別棟）とTE3の通り抜けの面には触れない。
import * as T from './lib/three.module.min.js'
import {along,site} from './wind-forms.js'
import {surface,print,glass} from './hall-l03-kit.js'
import {shell,doorA,doorB,bp,floorLevel} from './hall-l03-plan.js'
import {canvasTexture,columnWrap,panel,signs} from './hall-l03-art.js'
import {projects} from './hall-l03-text.js'
import {rooms} from './hall-l03-rooms.js'
const label='3-24-0',courtName='風の広場から中庭へ・歩道の二つの蛇籠とガラス扉'
// 既存の外壁の上端。0〜5は正面側の縁取り、6以降は外壁の頂点の実測値。
const heights=[4.99,4.71,4.44,4.40,4.44,4.59,4.55,4.86,5.03,5.20,4.96,4.73,4.59,4.48,4.67,4.89,5.13,5.23,5.66]
function cut(mesh,match){
 const g=mesh?.geometry,P=g?.attributes.position,I=g?.index?.array
 if(!I||!P?.array)return 0
 let n=0
 for(let k=0;k<I.length;k+=3){
  if(I[k]===I[k+1]&&I[k]===I[k+2])continue
  const v=[I[k],I[k+1],I[k+2]].map(i=>[...along(P.getX(i),P.getZ(i)),P.getY(i)])
  if(match(v)){I[k+1]=I[k+2]=I[k];n++}
 }
 if(n)g.index.needsUpdate=true
 return n
}
// 三角形の全頂点が線分pqの上（ずれd以内）にあるか。
function follows(v,p,q,d){
 const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)
 return v.every(([a,b])=>{const t=((a-p[0])*x+(b-p[1])*y)/l;return t>-.03&&t<l+.03&&Math.abs((a-p[0])*y-(b-p[1])*x)/l<d})
}
const steep=v=>Math.max(...v.map(p=>p[2]))-Math.min(...v.map(p=>p[2]))>.0005
function openings(meshes){
 const all=[];for(const m of meshes)m.traverse(o=>{if(o.isMesh)all.push(o)})
 const base=all.find(m=>m.userData.label===label),court=all.find(m=>m.name===courtName),tops=[...heights]
 const spans=[];for(let i=6;i<13;i++)spans.push(i);for(let i=15;i<18;i++)spans.push(i)
 const walls=cut(base,v=>{
  if(Math.min(...v.map(p=>p[2]))>.5||!steep(v))return false
  const i=spans.find(i=>follows(v,shell[i],shell[i+1],.03));if(i===undefined)return false
  for(const [a,b,y]of v)if(y>3)for(const j of [i,i+1])if(Math.hypot(a-shell[j][0],b-shell[j][1])<.05)tops[j]=y
  return true
 })
 const cage=cut(court,v=>[0,1,5].some(i=>follows(v,shell[i],shell[i+1],.16))&&Math.min(...v.map(p=>p[2]))<4.23)
 const doors=cut(court,v=>follows(v,doorA,doorB,.2)&&Math.max(...v.map(p=>p[2]))<2.67)
 return {tops,count:{walls,cage,doors}}
}
function geometry(faces){
 const g=new T.BufferGeometry(),pos=[],rgb=[],uv=[],ix=[]
 for(const {points,color=[1,1,1],uvs}of faces){
  const j=pos.length/3;points.forEach(([a,b,y],i)=>{pos.push(...site(a,b,y));rgb.push(...color);uv.push(...uvs[i])})
  for(let i=2;i<points.length;i++)ix.push(j,j+i-1,j+i)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g
}
const cellW=157,cellH=512,columns=13
export function installHall({meshes,light,mobile}){
 const {tops,count}=openings(meshes),r=rooms()
 r.stage(tops);r.lobby();r.practices()
 const parts=[],add=(name,geometry,material)=>{const m=new T.Mesh(geometry,material);m.name='L03 '+name;m.matrixAutoUpdate=false;parts.push(m);return m}
 add('三室の造作と展示具',r.build.geometry(),surface(light))
 const art=[]
 const printed=(name,faces,draw)=>{const m=add(name,geometry(faces),print(light,null));m.visible=false;art.push({mesh:m,draw,texture:null})}
 printed('看板と画面',r.sheets.pos.map((points,i)=>({points,color:r.sheets.rgb[i],uvs:r.sheets.uv[i]})),()=>canvasTexture(mobile?1024:2048,mobile?1024:2048,(p,w)=>signs(p,w),mobile,true))
 const front=[[0,.15],[1,0],[1,1],[0,1]]
 printed('25の活動の展示板',r.panels.map((points,i)=>({points,uvs:front.map(([u,v])=>[((i%columns)+u)*cellW/2048,1-((i/columns|0)+1-v)*.5])})),
  ()=>canvasTexture(2048,1024,p=>projects.forEach((_,i)=>{p.save();p.translate(i%columns*cellW,(i/columns|0)*cellH);panel(p,i,cellW,cellH,true);p.restore()}),mobile))
 printed('中央の円柱',r.column.map((points,i,all)=>({points,uvs:[[i/all.length,0],[(i+1)/all.length,0],[(i+1)/all.length,1],[i/all.length,1]]})),
  ()=>canvasTexture(mobile?1024:2048,mobile?1076:2152,columnWrap,mobile))
 const pane=add('前室の引戸のガラス',r.glass.geometry(),glass(light));pane.renderOrder=3
 // 近づいた展示板だけ、本文の文字を読める画素数へ差し替える。
 const centres=r.panels.map(p=>[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2]),slots=Array.from({length:mobile?2:3},(_,k)=>{
  const g=geometry([{points:r.panels[k],uvs:front}]),m=add('近くの展示板'+(k+1),g,print(light,null));m.visible=false;m.frustumCulled=false;return {mesh:m,index:-1,texture:null}
 })
 function near(a,b){
  const order=centres.map(([u,v],i)=>[Math.hypot(a-u,b-v),i]).filter(([d])=>d<2.7).sort((p,q)=>p[0]-q[0]).slice(0,slots.length).map(v=>v[1])
  for(const s of slots)if(s.index>=0&&Math.hypot(a-centres[s.index][0],b-centres[s.index][1])>3.4){s.texture?.dispose();s.texture=null;s.index=-1;s.mesh.visible=false}
  const next=order.find(i=>!slots.some(s=>s.index===i));if(next===undefined)return
  const s=slots.find(s=>s.index<0)??slots.find(s=>!order.includes(s.index));if(!s)return
  const w=mobile?440:600,t=canvasTexture(w,w*4,(p,x,y)=>panel(p,next,x,y),mobile);s.texture?.dispose();s.texture=t;s.index=next
  const P=s.mesh.geometry.attributes.position,[u,v]=centres[next],d=Math.hypot(bp.c[0]-u,bp.c[1]-v),n=[(bp.c[0]-u)/d*.003,(bp.c[1]-v)/d*.003]
  r.panels[next].forEach(([x,z,y],i)=>P.setXYZ(i,...site(x+n[0],z+n[1],y)));P.needsUpdate=true;s.mesh.geometry.computeVertexNormals();s.mesh.geometry.computeBoundingSphere()
  s.mesh.material.uniforms.map.value=t;s.mesh.visible=true
 }
 meshes.push(...parts)
 let closed=false
 function update(camera){
  if(closed||!camera)return
  const [a,b]=along(camera.position.x,camera.position.z),d=Math.hypot(a-4,b-77)
  // 館の近くへ来たときに一枚ずつ描く。
  if(d<34){const next=art.find(o=>!o.texture);if(next){next.texture=next.draw();if(next.texture){next.mesh.material.uniforms.map.value=next.texture;next.mesh.visible=true}else next.texture={dispose(){}};return}}
  if(camera.position.y<4)near(a,b)
 }
 function dispose(){if(closed)return;closed=true;for(const o of [...art,...slots]){o.texture?.dispose();o.texture=null}}
 return {floor:floorLevel,update,dispose,parts,count}
}
