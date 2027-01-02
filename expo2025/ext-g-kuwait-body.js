// クウェート館（52-4、館の番号65）の箱の部分。縦溝の外装板、上の白い板張りとひれ板、扉、窓、配管の写真を素材と立体へ置き換える。
import {applySkin,skinFrames} from './ext-g-skins.js'
import * as T from './lib/three.module.min.js'
const label='3-52-0'
const wall=[.57,.558,.535],upper=[.655,.667,.69],door=[.215,.212,.208],frame=[.13,.13,.13],navy=[.50,.525,.56],pale=[.909,.915,.896],glass=[.16,.18,.20],duct=[.062,.066,.075]
const doors=[[403,76.3,408.8,85.3],[411.9,76.3,418,85.3],[433.9,76.3,440,85.3],[464.4,76.3,468.7,85.3],[506.1,76,510.4,85.3],[557.2,76.2,561.2,85.3],[572.6,76.2,578.4,85.3],[583.4,76.2,587.5,85.3],
 [624.4,76,628.5,85],[633.4,76,637.4,85],[648.7,76,655.4,85],[609.2,76,619.8,85]]
const areas=[
 [[164,745,275,851],'paint',[[.98,.985,.985]],.10], // 屋根。空中写真では継ぎ目の見えない白
 [[180,895,263,951],'paint',[[.98,.985,.985]],.10],
 [[20,866,92,960],'paint',[[.907,.908,.906]],.08], // 双翼の軒裏
 [[281,702,344.6,968],'paint',[[.804,.812,.816]],.15], // 屋根の縁の笠木
 ...doors.map(b=>[b,'paint',[door],.12]),
 [[592.6,80.7,599.4,86],'ribAcross',[[.30,.30,.27],.06]],
 [[485,48.5,542.6,60.2],'paint',[upper],.10],[[542.6,48,606,49.8],'paint',[[.30,.32,.36]]],[[542.6,49.8,606,60.2],'seam',[upper,.82],.10],
 [[606,48,669.4,49.8],'paint',[[.30,.32,.36]]],[[606,49.8,669.4,60],'seam',[upper,.82],.10],[[669.4,48.5,725.6,60],'paint',[upper],.10],
 [[363,47,606,60.3],'paint',[pale]],[[725.6,47,738.5,60],'paint',[pale]],[[363,60.2,606,88.5],'rib',[wall,.20],.07],[[606,60,738.5,88.5],'rib',[wall,.20],.07],
 ['q.x>920.&&q.x<1023.&&q.y>126.&&q.y<140.+pow((q.x-972.)/52.,2.)*5.','paint',[pale],.10],
 [[920,139,1023,156.2],'seam',[navy,.80],.12],
 [[1001.2,172,1008.2,178.8],'paint',[[.60,.555,.52]]],[[974.8,171.7,981.7,178.5],'paint',[[.60,.555,.52]]],[[1010.6,173.4,1017.2,181.6],'paint',[[.42,.42,.40]]],
 [[951.8,172,956,180.8],'paint',[[.55,.55,.53]],.12],[[961.8,171.6,968.6,181],'paint',[[.10,.105,.11]],.25],
 [[920,156.2,1023,184],'rib',[wall,.20],.07]]
const win=(b,n=2,g=glass,col=[.66,.68,.70])=>[b,n,[],g,col,.05]
const panes=[win([561.6,51.4,567.4,56]),win([583.8,51.4,587.5,56],1),win([583.8,64,587.5,68.3],1),win([624.8,51.4,628.4,56],1),win([633.4,51.4,639.4,56]),win([624.8,63.8,628.4,68],1),win([633.4,63.8,639.4,68])]
export const skin={scale:.2722,scaleY:.2548,venues:[65],areas,panes}
// 画像の座標から、東、西、北の壁の上の点と外向きの向きを引く
function wallPoint(g,base){
 const p=g.attributes.position,u=g.attributes.uv,v=g.attributes.venue,I=g.index.array
 return (x,y)=>{
  for(let i=0;i<I.length;i+=3){
   if(v.getX(I[i])!==65)continue
   const q=[0,1,2].map(k=>[u.getX(I[i+k])*1024,u.getY(I[i+k])*1024]),D=(q[1][1]-q[2][1])*(q[0][0]-q[2][0])+(q[2][0]-q[1][0])*(q[0][1]-q[2][1])
   if(Math.abs(D)<1e-4)continue
   const a=((q[1][1]-q[2][1])*(x-q[2][0])+(q[2][0]-q[1][0])*(y-q[2][1]))/D,b=((q[2][1]-q[0][1])*(x-q[2][0])+(q[0][0]-q[2][0])*(y-q[2][1]))/D
   if(a<-.01||b<-.01||a+b>1.01)continue
   const t=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,I[i+k]).add(base.position))
   return {o:new T.Vector3().addScaledVector(t[0],a).addScaledVector(t[1],b).addScaledVector(t[2],1-a-b),n:t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize()}
  }
 }
}
export function kuwaitBody(meshes,light){
 const base=meshes.find(m=>m.userData.label===label);if(!base)return
 applySkin(meshes,label,skin);skinFrames(meshes,label,skin,light,52)
 const at=wallPoint(base.geometry,base),P=[],C=[],J=[]
 const bar=(a,b,w,d,off,col)=>{ // a,bは画像の座標。wは幅、dは奥行き、offは壁からの離れ（m）
  const A=at(...a),B=at(...b);if(!A||!B)return
  const n=A.n,dir=B.o.clone().sub(A.o).normalize(),s=dir.clone().cross(n).normalize(),k=P.length/3
  for(const o of [A.o,B.o])for(const [i,j] of [[-1,0],[1,0],[1,1],[-1,1]]){const q=o.clone().addScaledVector(s,i*w/2).addScaledVector(n,off+j*d).addScaledVector(dir,o===A.o?-w/2*(off>.02):w/2*(off>.02));P.push(q.x,q.y,q.z);C.push(...col)}
  for(const f of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[0,3,2,1],[4,5,6,7]])J.push(k+f[0],k+f[1],k+f[2],k+f[0],k+f[2],k+f[3])
 }
 // 上の白い壁のひれ板
 for(let i=0;i<10;i++)bar([491.8+5.12*i,60],[491.8+5.12*i,48.8],.07,.32,0,[.60,.615,.64])
 for(let i=0;i<11;i++)bar([674.2+5.12*i,59.8],[674.2+5.12*i,48.8],.07,.32,0,[.60,.615,.64])
 // 西の壁の扉の枠と把手。東の8枚と北の3枚、北の窓10、北の配管5本は kuwait-service.js に立体があるので足さない
 for(const [a,b,c,e] of doors.slice(8)){
  bar([a,e],[a,b],.07,.06,0,frame);bar([c,e],[c,b],.07,.06,0,frame);bar([a,b],[c,b],.07,.06,0,frame)
  bar([a+.75,e-.7],[a+.75,b+1],.05,.05,.04,[.07,.07,.07]);bar([c-1.1,b+3.4],[c-.7,b+3.4],.05,.05,.03,[.08,.08,.08])
 }
 bar([614.5,85],[614.5,76],.09,.07,0,frame)
 // 北の壁の、淡い板でふさいだ窓2つの枠
 for(const [a,b,c,e] of [[1001.2,172,1008.2,178.8],[974.8,171.7,981.7,178.5]])for(const [m,n] of [[[a,e],[a,b]],[[c,e],[c,b]],[[a,b],[c,b]],[[a,e],[c,e]]])bar(m,n,.05,.04,0,[.66,.655,.64])
 if(!P.length)return
 let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(J);G=G.toNonIndexed();G.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(G,mat);m.name='クウェート館の裏のひれ板と西の扉';m.userData.group=52;meshes.push(m)
}
