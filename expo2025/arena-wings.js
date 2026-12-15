// L06。GLは圧縮後の近景モデルに合わせ、06OC95763D・64D・64Eを舞台断面に照合。
// 左右の見付け、支持材、掲示は別々の測点。場内の映像・標章を作り足さない。
import * as T from './lib/three.module.min.js'
const wings=[
 {left:true,ends:[-44.688,-27.9],lower:2.017,posts:[-44.66,-42.53,-40.54,-38.55,-37.03,-35.52,-33.53,-31.03],rails:[3.97,5.765,6.413,7.564,8.79,9.373],top:11.145,plane:.732,
  screen:[-42.54,-31.02,3.862,10.376,1.183],board:[-38.83,-34.68,2.635,3.74,1.172]},
 {left:false,ends:[-10.505,5.922],lower:2.01,posts:[-7.84,-5.33,-3.33,-1.84,-.33,1.66,3.67,5.806],rails:[3.879,5.681,6.324,7.482,8.718,9.282],top:11.068,plane:.775,
  screen:[-7.84,3.694,3.813,10.307,1.222],board:[-4.199,-.021,2.604,3.707,1.212]}
]
// 既存の両脇は面の後ろも上まで一つの直方体。外周の頂点が全て一致する時だけ置き換える。
export function arenaBody(g,pose){
 const p=g.attributes.position.array,index=g.index.array,[x,z,nx,nz]=pose,all=[]
 for(const {ends:[a,e]}of wings){
  const first=all.length
  for(let i=0;i<index.length;i+=3){
   if(index[i]===index[i+1]||index[i]===index[i+2]||index[i+1]===index[i+2])continue
   let k=i
   for(;k<i+3;k++){
    const j=index[k]*3,h=p[j+1]
    if(Math.min(Math.abs(h-2.013),Math.abs(h-11.286))>.014)break
    const dx=p[j]-x,dz=p[j+2]-z,u=dx*nz-dz*nx,v=dx*nx+dz*nz
    if(Math.min(Math.abs(u-a),Math.abs(u-e))>.012||Math.min(Math.abs(v+1.365),Math.abs(v))>.012)break
   }
   if(k===i+3)all.push(i)
  }
  if(all.length!==first+10)return null
 }
 return all
}
// 後壁の折れ。0.25m間隔で縦の山が測れた区間に絞る。左右の断面は独立。
function flutes(pieces){
 const xyz=[]
 for(const [l,r,back,profile] of [
  [-44.25,-41.75,-1.288,[-1206,-1218,-1231,-1248,-1262,-1267,-1265,-1259,-1251,-1244,-1233,-1219,-1211,-1195,-1177,-1168,-1162,-1157,-1155,-1152,-1164,-1170,-1179,-1186,-1197]],
  [2,5.75,-1.218,[-1123,-1132,-1145,-1156,-1167,-1177,-1186,-1191,-1194,-1193,-1189,-1181,-1173,-1158,-1143,-1127,-1125,-1121,-1118,-1113,-1108,-1109,-1110,-1111,-1115]]
 ]){
  const low=2.204,high=5.921
  const path=[[l,back]]
  for(let x=l;x<r;x+=.25){
   for(const i of [0,3,6,9,12,15,18,21,23])path.push([x+.005+i*.01,profile[i]*.001])
  }
  path.push([r,back])
  for(let i=1;i<path.length;i++){
   const [a,z]=path[i-1],[e,d]=path[i]
   xyz.push(a,low,z,e,low,d,e,high,d, a,low,z,e,high,d,a,high,z)
   if(d!==back)xyz.push(a,high,z,e,high,d,e,high,back, a,low,z,e,low,back,e,low,d)
   if(z!==back)xyz.push(a,high,z,e,high,back,a,high,back, a,low,z,a,low,back,e,low,back)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.computeVertexNormals()
 pieces(10,geo)(0,0,0,1,1,1,0x282830)
}
export function arenaWings(box,metal,pieces){
 flutes(pieces)
 const frame=0x292b32,trim=0x35383f,recess=0x191b20
 for(const wing of wings){
  const {left,ends:[a,e],lower,posts,rails,plane,top,screen,board}=wing
  const outer=left?posts[0]:posts[7],edge=left?posts[1]:posts[6]
  // 舞台奥の壁は屋根下で止める。側端の上4m強は横材の間から空が見える。
  box(a,e,lower-.009,7.219,-2.002,left?-1.288:-1.218,recess,metal)
  for(const x of posts){
   const w=x===outer?.095:x===edge?.082:.055
   box(x-w,x+w,lower-.009,top-.089,plane-.185,plane,frame,metal)
  }
  for(const y of rails){
   const depth=y===rails[5]?.129:.021
   box(Math.min(outer,edge)+.077,Math.max(outer,edge)-.078,y-.083,y+.083,plane-.18,plane+depth,trim,metal)
  }
  const start=left?outer-.174:posts[0]-.155,stop=left?posts[7]+.15:outer+.151
  box(start,stop,top-.089,top+.089,plane-.247,plane+.116,frame,metal)
  // 画面の下と掲示板の上はわずかに離れている。ポストから前面までの見込みを保持。
  for(const q of [screen,board]){
   const [l,r,b,t,d]=q,k=q===board?.024:.052
   box(l,r,b,t,plane,d-.018,recess,metal)
   for(const x of [l-k,r])box(x,x+k,b-k,t+k,plane,d+.004,frame,metal)
   for(const y of [b-k,t])box(l,r,y,y+k,plane,d+.004,frame,metal)
  }
 }
}
// 公開済みの元面のUVを部材に分割する。旧面の下段が画面に重複するのを防ぐ。
export function arenaFaces(source){
 const {position:p,uv,venue}=source.attributes
 const coords=[],tex=[],ids=[]
 for(const wing of wings){
  const {left,screen,board}=wing
  const corner=[]
  // 携帯用では元の見付けが別の画像座標に再配置される。各面の四隅から毎回内挿する。
  for(let i=0;i<12;i++){
   if((p.getX(i)<-20)!==left)continue
   const right=p.getX(i)>(left?-36.7:-2.05),up=p.getY(i)>5
   corner[Number(right)+2*Number(up)]=i
  }
  const interp=(s,t)=>{
   for(const f of ['getX','getY']){
    const value=j=>uv[f](corner[j])
    tex.push((1-t)*((1-s)*value(0)+s*value(1))+t*((1-s)*value(2)+s*value(3)))
   }
  }
  for(const q of [screen,board]){
   for(const k of [0,1,2,2,1,3]){
    const right=k%2,up=k>1
    coords.push(q[right],q[up?3:2],q[4])
    if(q===board)interp(right?.678:.327,up?(left?.192:.208):(left?.089:.105))
    else interp(right,up?1:(left?.223:.24))
    if(venue)ids.push(venue.getX(corner[k]))
   }
  }
 }
 const result=new T.BufferGeometry()
 result.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 result.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 if(ids.length)result.setAttribute('venue',new T.Uint8BufferAttribute(ids,1))
 result.computeVertexNormals()
 source.dispose()
 return result
}
