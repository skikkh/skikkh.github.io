// 休憩所3（静けさの森の東、19-1の高床の展望台）の手直し。区域G。
// 1) 北西側の囲いは水色の透ける板。U02の色分けで灰色（slate）に入った面だけを、同じ表の青へ移す。
// 2) 囲いの青い枠（縦の材と横の桟）を足す。横の桟の高さの比は、協会の360度実写182から読んだ。
// 3) 展望台の下と卓のまわりの黒い舗装。色は隣の既存の舗装（個室前の舗装 0x41404a）と同じ。範囲は空中写真から。
import * as T from './lib/three.module.min.js'
import {tones} from './ext-u-tones.js'
import {restCourt} from './ext-g-rest3.js'

const cage={'3-19-0|19':[14397,14398,14401,14402,14449,14450,14499,14500,14511,14512,14513,14514],
 '2-0-0|19':[310,311,313],'2-sky-2|19':[106,107,110,111,158,159,208,209,220,221,222,223]}
// 表は [前の終わりからの間, 続く数, 色の番号] の並び。開いて色を替え、同じ形へ畳む。
for(const [key,list] of Object.entries(cage)){
 const row=tones[key];if(!row)continue
 const [,names,runs]=row,blue=names.indexOf('blue'),ink=new Map()
 for(let k=0,at=0;k<runs.length;k+=3){at+=runs[k];for(let e=0;e<=runs[k+1];e++)ink.set(at+e,runs[k+2]);at+=runs[k+1]}
 for(const t of list)ink.set(t,blue)
 const flat=[];let last=0,from=null,to=0,hue=0
 const close=()=>{if(from!==null){flat.push(from-last,to-from,hue);last=to}}
 for(const t of [...ink.keys()].sort((a,b)=>a-b)){
  const c=ink.get(t)
  if(from!==null&&t===to+1&&c===hue)to=t
  else{close();from=to=t;hue=c}
 }
 close();row[2]=flat
}

const low=7.5,high=9.9,path=[[70.0,-65.8],[68.4,-72.0],[70.2,-74.3],[74.9,-72.8],[76.9,-71.5]]
// 青いのは北西の角から先の3辺
const sides=[[path[1],path[2]],[path[2],path[3]],[path[3],path[4]]]
const rails=[0,.215,.41,.625,.84,1] // 下端からの比
const floor=[[69.6,-72],[70.6,-75],[74,-76],[80,-76.7],[85.1,-76.95],[87.9,-76.75],[87.2,-73.7],[84.9,-72.3],[85.5,-69],[85.8,-65.2],[85.9,-62.4],[82.9,-63.3],[82.3,-61.6],[76.1,-63.6],[72.6,-64.5],[70.3,-66.6]]

export function restCage(scene,light){
 restCourt(scene,light)
 const P=[],C=[],J=[]
 const quad=(a,b,c,d,ink)=>{const k=P.length/3;for(const p of [a,b,c,d]){P.push(...p);C.push(...ink)}J.push(k,k+1,k+2,k,k+2,k+3)}
 const bar=(a,b,w,h,out,ink)=>{ // a→bの水平材か縦材。幅w、せいh、outは外向き
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],up=Math.abs(d[1])>.1
  const L=Math.hypot(d[0],d[2])||1,along=up?[-out[1],0,out[0]]:[0,1,0]
  const q=(p,s,t)=>[p[0]+along[0]*s*h/2+out[0]*t*w/2,p[1]+along[1]*s*h/2,p[2]+along[2]*s*h/2+out[1]*t*w/2]
  const S=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const u=S[i],v=S[(i+1)%4];quad(q(a,...u),q(b,...u),q(b,...v),q(a,...v),ink)}
 }
 const frame=[.33,.68,.94]
 for(const [a,b] of sides){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)
  let out=[dz/L,-dx/L];if(out[0]*(a[0]-75)+out[1]*(a[1]+68)<0)out=[-out[0],-out[1]]
  const o=.035,at=(t,y)=>[a[0]+dx*t+out[0]*o,y,a[1]+dz*t+out[1]*o],n=Math.max(2,Math.round(L/.8))
  for(let i=0;i<=n;i++)bar(at(i/n,low),at(i/n,high),.05,.05,out,frame)
  for(const r of rails)bar(at(0,low+(high-low)*r),at(1,low+(high-low)*r),.05,.05,out,frame)
 }
 const make=(P,C,J,name)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
  const flat=g.toNonIndexed();flat.computeVertexNormals()
  const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
  const m=new T.Mesh(flat,mat);m.name=name;scene.add(m);return m
 }
 make(P,C,J,'休憩所3の展望台の青い枠')
 const pts=floor.map(p=>new T.Vector2(...p)),F=[],K=[]
 for(const p of floor){F.push(p[0],.011,p[1]);K.push(.255,.251,.29)}
 const tri=T.ShapeUtils.triangulateShape(pts,[]).flatMap(([a,b,c])=>{
  const s=(floor[b][0]-floor[a][0])*(floor[c][1]-floor[a][1])-(floor[b][1]-floor[a][1])*(floor[c][0]-floor[a][0]);return s<0?[a,b,c]:[a,c,b]})
 make(F,K,tri,'休憩所3の展望台の下の舗装')
}
