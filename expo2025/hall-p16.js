// P16 ミャクミャクハウスの館内。協会47-4棟（P14・P15・P16共用）の東端の区画だけを開ける。
// 局所座標は既設の正面と同じ。u は正面に向かって右、d は外が正・館内が負、単位はm。
// 寸法は来場者写真の縮尺と、既設の扉・窪みの面から逆算した。根拠と誤差は調査/返却/統合.md。
// キャラクターの造形・図像・写真は置かない。該当する枠と台は空けてある。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {drawPrint,placeUV,regions} from './hall-p16-print.js'
const a=.958534,b=.284978,OX=296.75,OZ=25.39
const at=(u,y,d)=>[OX-a*u+b*d,y,OZ-b*u-a*d]
const local=(x,z)=>[(OX-x)*a+(OZ-z)*b,(OZ-z)*a-(OX-x)*b]
// 物語の壁／幕の斜め壁／奥の壁／赤い壁／撮影背景／扉の内面
const EAST=3.25,BEND=-6.56,TURN=3.88,SOUTH=-7.95,WEST=11.6,NORTH=-.15,NOOK=8.29,GATE=-2.06
const TOP=2.4,RAIL=2.5,CEIL=3.7
// 床の表示面。会場の地面（高さ0）と敷居の上面（0.038m）の間に置く。隣のP15の床と同じ高さで、実測の仕上げ寸法ではない。
const FLOOR=.012
const SPLIT=[6.83,6.97,-4.55]
const BOOK=[[3.55,-2.72],[4.1,-2.1],[3.98,-3.43]]
const STAND=[7.35,-5.75,.8],TABLE=[9.35,-4.2,.28,.3]
const STOOLS=[[.9,.33,-.5],[1.1,.66,.35],[1.6,.84,.07],[2.14,.66,-.3]].map(([x,o,r])=>[WEST-o,SOUTH+x,r])
const BASKETS=[[8.58,-.46,0],[8.63,-.98,.12]]
const DOORS=[4.375,6.97]
// 開いている西側の戸の、既設枠と中央の案内板の間で実際に通れる幅。
const WAYS=[[4.53,5.26],[7.13,7.9]]

const lift=([u,d],y)=>[u,y,d]
function span(p,q,n){return Array.from({length:n+1},(_,i)=>p+(q-p)*i/n)}
function lamps(){
 const list=[],put=(u,d,nu,nd)=>list.push({base:[u,RAIL,d],n:[nu,nd],head:[u+.42*nu,RAIL+.13,d+.42*nd],aim:[u+.02*nu,1.5,d+.02*nd]})
 for(const x of [.66,1.72,2.76,3.8])put(EAST,GATE-x,1,0)
 for(const u of [4.43,5.45,6.46,7.42,8.3,9.18,10.18,11.17])put(u,SOUTH,0,1)
 for(const x of [.61,1.77,2.94,4.12,5.27,6.42,7.45])put(WEST,NORTH-x,-1,0)
 for(const u of [9.37,10.63])put(u,NORTH,0,-1)
 for(const d of [-2.5,-3.75]){put(SPLIT[1],d,1,0);put(SPLIT[0],d,-1,0)}
 return list
}
// 元の扉面4枚の頂点番号と、角の u,y。会場では sills.js が先に縮退させ、france.js が面の並びも変える。
// 面の位置には頼らず、この4枚だけが使う8頂点の組と座標で同じ面と確かめる。
const PANES=[[12306,12307,12308],[12306,12308,12309],[12610,12611,12612],[12611,12613,12612]]
const CORNERS=[[12306,5.87,-.026],[12307,8.065,-.026],[12308,8.065,2.957],[12309,5.87,2.957],[12610,3.277,-.026],[12611,5.472,-.026],[12612,3.277,2.957],[12613,5.472,2.957]]
// 扉2組のうち西側の戸だけを閉じ位置から外す。外壁・枠・東側の戸・隣館の面は変えない。
// 確かめ終わるまで何も書き換えない。手付かずの面と縮退済みの面のどちらでも同じ結果になる。
function openDoors(meshes){
 const base=meshes.find(m=>m.userData.label==='3-47-0'),entry=meshes.find(m=>m.name==='添付7 白い館名板と建具')
 if(!base||!entry||base.geometry.attributes.position.count!==32070)return null
 const p=base.geometry.attributes.position,I=base.geometry.index.array
 for(const [k,x,y]of CORNERS){
  const [u,d]=local(p.getX(k),p.getZ(k))
  if(Math.abs(u-x)>.012||Math.abs(p.getY(k)-y)>.012||Math.abs(d+2.0115)>.012)return null
 }
 // 縮退した面は3頂点とも元の先頭の頂点になる。4枚が過不足なく見つかるときだけ進む。
 const own=k=>k>=12306&&k<=12309||k>=12610&&k<=12613,left=PANES.slice(),old=[]
 for(let i=0;i<I.length;i+=3){
  const k=[I[i],I[i+1],I[i+2]]
  if(!k.some(own))continue
  const shut=k[0]!==k[1]||k[1]!==k[2],n=left.findIndex(t=>k.every((v,j)=>v===(shut?t[j]:t[0])))
  if(n<0)return null
  left.splice(n,1);if(shut)old.push(i)
 }
 if(left.length)return null
 const pick=(m,test)=>{
  const p=m.geometry.attributes.position,I=m.geometry.index.array,list=[]
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   let ok=true
   for(let j=0;j<3&&ok;j++){
    const k=I[i+j],[u,d]=local(p.getX(k),p.getZ(k))
    ok=test(u,p.getY(k),d)
   }
   if(ok)list.push(i)
  }
  return list
 }
 // 開口に、確かめた4枚以外の面が残っていれば開けない。
 const rest=pick(base,(u,y,d)=>Math.abs(d+2.01)<.02&&y<2.97&&(u>3.26&&u<5.49||u>5.85&&u<8.08))
 if(rest.length!==old.length||rest.some(i=>!old.includes(i)))return null
 const leaves=pick(entry,(u,y,d)=>d> -2.0015&&d< -1.86&&y>.045&&y<2.91&&DOORS.some(c=>u>c+.004&&u<c+1.068))
 if(leaves.length!==120)return null
 for(const [m,list]of [[base,old],[entry,leaves]]){
  const I=m.geometry.index
  for(const i of list)I.array[i+1]=I.array[i+2]=I.array[i]
  I.needsUpdate=true
 }
 return {base,entry}
}
// sills.js は同じ2か所へ、閉じた旧い戸と全幅の暗い背板も一括描画で重ねる。
// 開けた西側の戸と背板だけを畳み、枠・敷居・東側の戸・庇・隣館の部材は残す。離れるときに戻す。
function foldOldDoors(scene){
 const front=scene.children.find(o=>o.name==='庇と入口　P14'),saved=[]
 if(!front)return saved
 front.updateMatrixWorld()
 const spot=new T.Vector3()
 for(const mesh of front.children){
  if(!mesh.isInstancedMesh)continue
  const M=mesh.instanceMatrix,A=M.array,k0=saved.length
  for(let i=0;i<mesh.count;i++){
   const k=16*i;spot.set(A[k+12],A[k+13],A[k+14]).applyMatrix4(mesh.matrixWorld)
   const [u,d]=local(spot.x,spot.z),y=spot.y,wide=Math.hypot(A[k],A[k+1],A[k+2])
   const hit=DOORS.some(c=>d> -2.06&&d< -1.9&&y>.05&&y<2.9&&u>c+.004&&u<c+1.09||
    Math.abs(d+2.222)<.01&&Math.abs(u-c)<.01&&Math.abs(wide-2.3634)<.01)
   if(hit){saved.push([mesh,k,A.slice(k,k+12)]);A.fill(0,k,k+12)}
  }
  if(saved.length>k0)M.needsUpdate=true
 }
 return saved
}
function walkLevel(u,d){
 // 扉の正面の通路。会場側の40cm格子は窪みの壁の膨らみで塞がるため、立て札を避けた幅だけを屋外へつなぐ。
 if(d> -2.3){
  for(const [p,q]of WAYS)if(u>p&&u<(d> -.9?q-.16:q))return 0
  if(d> -.1)return undefined
  if(u<NOOK+.05){
   if(d> -1.771)return undefined
   if(d> -2.24)return false
  }
 }
 if(u<EAST+.2||u>WEST-.2||d<SOUTH+.2||d>NORTH-.2)return false
 if(d> -2.24&&u<NOOK+.2)return false
 // 幕のある斜めの壁。
 if((u-EAST)*1.39+(d-BEND)*.63<.2*1.526)return false
 if(u>SPLIT[0]-.17&&u<SPLIT[1]+.15&&d>SPLIT[2]-.17)return false
 if(u<4.29&&d> -3.7)return false
 if(Math.hypot(u-STAND[0],d-STAND[1])<STAND[2]+.17)return false
 if(u>6.36&&u<8.86&&d<SOUTH+.7)return false
 if(Math.abs(u-TABLE[0])<TABLE[2]+.17&&Math.abs(d-TABLE[1])<TABLE[3]+.17)return false
 for(const [x,z]of STOOLS)if(Math.hypot(u-x,d-z)<.36)return false
 for(const [x,z]of BASKETS)if(Math.abs(u-x)<.38&&Math.abs(d-z)<.35)return false
 return 0
}
export function installHall({meshes,light,mobile}){
 const doors=openDoors(meshes)
 if(!doors)return {floor(){return undefined}}
 const P=[],U=[],C=[],S=[],J=[]
 const glass={P:[],C:[],E:[],J:[]}
 const spots=lamps().map(l=>{
  const v=[0,1,2].map(i=>l.aim[i]-l.head[i]),n=Math.hypot(...v)
  return {...l,dir:v.map(t=>t/n)}
 })
 const shades=[[EAST,4.15,-3.48,GATE],[STAND[0]-.62,STAND[0]+.62,STAND[1]-.62,STAND[1]+.62],
  [6.55,8.65,SOUTH,SOUTH+.46],[TABLE[0]-TABLE[2],TABLE[0]+TABLE[2],TABLE[1]-TABLE[3],TABLE[1]+TABLE[3]],
  ...STOOLS.map(([u,d])=>[u-.2,u+.2,d-.2,d+.2]),...BASKETS.map(([u,d])=>[u-.22,u+.22,d-.17,d+.17])]
 // 器具ごとの円い光だまりと、床際・什器の足元の暗がりを頂点へ持たせる。
 function lit(u,y,d,n,ambient=.87){
  let v=ambient+.045*n[1]
  for(const s of spots){
   const x=s.head[0]-u,h=s.head[1]-y,z=s.head[2]-d,r=x*x+h*h+z*z
   if(r>13)continue
   const q=Math.sqrt(r),facing=(n[0]*x+n[1]*h+n[2]*z)/q
   if(facing<=0)continue
   const cone=-(s.dir[0]*x+s.dir[1]*h+s.dir[2]*z)/q,t=Math.min(1,Math.max(0,(cone-.76)/.2))
   v+=t*t*(3-2*t)*facing*.25/(r+.14)
  }
  if(n[1]>.9&&y<.02)for(const [p,q,r,s]of shades){
   const x=Math.max(p-u,0,u-q),z=Math.max(r-d,0,d-s),w=Math.min(1,Math.hypot(x,z)/.26)
   v*=.62+.38*w
  }
  if(Math.abs(n[1])<.5&&y<.24)v*=.87+.13*y/.24
  return Math.min(255,Math.round(v*160))
 }
 // 床に載る物だけを表示面の高さへ上げる。明暗は床からの高さで決まるので、上げる前の y のまま計算する。
 let rise=0
 function vertex(u,y,d,c,kind,l,x=0,z=0){
  const [X,Y,Z]=at(u,y+rise,d)
  P.push(X,Y,Z);U.push(x,z);C.push(c>>16&255,c>>8&255,c&255);S.push(kind,l)
  return P.length/3-1
 }
 const normal=(p,q,r)=>{
  const e=[0,1,2].map(i=>q[i]-p[i]),f=[0,1,2].map(i=>r[i]-p[i])
  const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1
  return n.map(v=>v/l)
 }
 // out は面が向く側の点。無ければ頂点の順で決まる向きを使う。
 function face(pts,c,kind=0,{uv,ambient,out,bright}={}){
  let n=normal(pts[0],pts[1],pts[2])
  if(out&&n[0]*(out[0]-pts[0][0])+n[1]*(out[1]-pts[0][1])+n[2]*(out[2]-pts[0][2])<0)n=n.map(v=>-v)
  const k=pts.map((p,i)=>vertex(...p,c,kind,bright??lit(...p,n,ambient),...(uv?uv[i]:[0,0])))
  for(let i=2;i<k.length;i++)J.push(k[0],k[i-1],k[i])
 }
 // A→B は館内から見て左→右。n は館内を向く法線。版面があればその範囲を割り当てる。
 function wall(A,B,y0,y1,n,c,kind=0,{print,x0=0,x1,py=0,step=.24,ambient}={}){
  // 高さ2.4mの展示壁は、灯りの縁が出る上半分を細かく割る。
  const tall=y0===0&&y1===TOP,len=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=Math.max(1,Math.ceil(len/(tall?mobile?.2:.13:step)))
  const ys=tall?mobile?[0,.14,.4,1,1.35,1.6,1.82,2,2.16,2.4]:[0,.12,.26,.6,1,1.28,1.48,1.66,1.82,1.96,2.08,2.2,2.4]:span(y0,y1,Math.max(1,Math.ceil((y1-y0)/step)))
  const xs=span(0,1,nx),ny=ys.length-1,k0=P.length/3
  for(const y of ys)for(const t of xs){
   const u=A[0]+(B[0]-A[0])*t,d=A[1]+(B[1]-A[1])*t
   const q=print?placeUV(print,x0+((x1??len)-x0)*t,y-py):[t*len,y]
   vertex(u,y,d,c,kind,lit(u,y,d,[n[0],0,n[1]],ambient),...q)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const k=k0+j*(nx+1)+i
   J.push(k,k+1,k+nx+2,k,k+nx+2,k+nx+1)
  }
 }
 const spin=(u,d,r,x,z)=>[u+x*Math.cos(r)-z*Math.sin(r),d+x*Math.sin(r)+z*Math.cos(r)]
 function box(u,y,d,w,h,l,c,{r=0,kind=0,ambient,skip=''}={}){
  const o=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>spin(u,d,r,i*w/2,j*l/2)),y0=y-h/2,y1=y+h/2,mid=[u,y,d]
  const put=(pts,uv)=>{
   const m=[0,1,2].map(i=>(pts[0][i]+pts[2][i])/2),out=m.map((v,i)=>2*v-mid[i])
   face(pts,c,kind,{uv,ambient,out})
  }
  for(let i=0;i<4;i++){
   const p=o[i],q=o[(i+1)%4],s=i%2?l:w
   put([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],kind===3&&h>s?[[0,0],[0,s],[h,s],[h,0]]:[[0,0],[s,0],[s,h],[0,h]])
  }
  if(!skip.includes('t'))put(o.map(([x,z])=>[x,y1,z]),[[0,0],[w,0],[w,l],[0,l]])
  if(!skip.includes('b')&&y0>.03)put(o.map(([x,z])=>[x,y0,z]),[[0,0],[w,0],[w,l],[0,l]])
 }
 function drum(u,d,r,y0,y1,side,top,n=mobile?28:44){
  for(let i=0;i<n;i++){
   const p=i*2*Math.PI/n,q=(i+1)*2*Math.PI/n,A=[u+r*Math.cos(p),d+r*Math.sin(p)],B=[u+r*Math.cos(q),d+r*Math.sin(q)]
   face([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],side,0,{out:[2*A[0]-u,y0,2*A[1]-d]})
   if(top!=null)face([[u,y1,d],[A[0],y1,A[1]],[B[0],y1,B[1]]],top,0,{out:[u,y1+1,d]})
  }
 }
 function rod(p,q,r,c,kind=4,n=5,r2=r){
  const e=[0,1,2].map(i=>q[i]-p[i]),l=Math.hypot(...e),v=e.map(t=>t/l),s=Math.abs(v[1])>.9?[1,0,0]:[0,1,0]
  const x=[v[1]*s[2]-v[2]*s[1],v[2]*s[0]-v[0]*s[2],v[0]*s[1]-v[1]*s[0]],m=Math.hypot(...x),g=x.map(t=>t/m)
  const h=[v[1]*g[2]-v[2]*g[1],v[2]*g[0]-v[0]*g[2],v[0]*g[1]-v[1]*g[0]]
  const ring=(o,k,j)=>{const t=j*2*Math.PI/n;return [0,1,2].map(i=>o[i]+k*(g[i]*Math.cos(t)+h[i]*Math.sin(t)))}
  for(let j=0;j<n;j++){
   const A=ring(p,r,j),B=ring(p,r,j+1),D=ring(q,r2,j+1),E=ring(q,r2,j)
   face([A,B,D,E],c,kind,{out:[0,1,2].map(i=>2*A[i]-p[i])})
  }
  return {ring,end:q}
 }
 function clear(pts,edge=0){
  const k=glass.P.length/3
  for(const [u,y,d]of pts){glass.P.push(...at(u,y+rise,d));glass.C.push(edge?.62:.86,edge?.82:.9,edge?.76:.93);glass.E.push(edge)}
  for(let i=2;i<pts.length;i++)glass.J.push(k,k+i-1,k+i)
 }
 function acrylic(u,y0,d,w,h,l,{open=false,r=0}={}){
  const o=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>spin(u,d,r,i*w/2,j*l/2))
  for(let i=0;i<4;i++){
   const p=o[i],q=o[(i+1)%4]
   if(!(open&&i===0))clear([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y0+h,q[1]],[p[0],y0+h,p[1]]])
   const c=[u+(p[0]-u)*.982,d+(p[1]-d)*.982]
   clear([[p[0],y0,p[1]],[c[0],y0,c[1]],[c[0],y0+h,c[1]],[p[0],y0+h,p[1]]],1)
  }
  clear(o.map(([x,z])=>[x,y0+h,z]))
  for(let i=0;i<4;i++){
   const p=o[i],q=o[(i+1)%4]
   clear([[p[0],y0+h,p[1]],[q[0],y0+h,q[1]],[q[0],y0+h-.006,q[1]],[p[0],y0+h-.006,p[1]]],1)
  }
 }

 const WHITE=0xeaeae7,PAINT=0xc9c7bf,SKIRT=0x9b9d9e,DARK=0x44474e,TIMBER=0xd2a062,RAILC=0xeeeeea
 // 床。長尺シートの継ぎ目は材の側で描く。
 const tile=mobile?.3:.2,cut=(p,q)=>span(p,q,Math.ceil((q-p)/tile))
 // 三つの区画が接する線では、両側で同じ頂点を使う。片側だけに頂点があると境の画素が抜け、下の暗い地面が点で見える。
 const seam=[...cut(EAST-.03,WEST+.02),...cut(NOOK-.02,WEST+.02),...DOORS.flatMap(c=>[c,c+1.08])].sort((p,q)=>p-q).filter((u,i,l)=>!i||u-l[i-1]>1e-6)
 const along=(p,q)=>seam.filter(u=>u>p-1e-6&&u<q+1e-6)
 const ground=rows=>{
  let us=[],k=[]
  for(const [vs,d]of rows){
   const l=vs.map(u=>vertex(u,0,d,0xd3d4d0,2,lit(u,0,d,[0,1,0],.87),u,d))
   for(let i=0,j=0;i<us.length-1||us.length&&j<vs.length-1;){
    if(i===us.length-1||j<vs.length-1&&vs[j+1]<=us[i+1])J.push(k[i],l[j+1],l[j++])
    else J.push(k[i],k[++i],l[j])
   }
   us=vs;k=l
  }
 }
 const sheet=(u0,u1,d0,d1)=>ground(cut(d0,d1).map(d=>Math.abs(d-GATE)<1e-6?[along(u0,u1),GATE]:[cut(u0,u1),d]))
 rise=FLOOR
 sheet(EAST-.03,WEST+.02,SOUTH-.02,GATE);sheet(NOOK-.02,WEST+.02,GATE,NORTH+.02)
 for(const c of DOORS)ground([GATE,-2].map(d=>[along(c,c+1.08),d]))
 rise=0

 // 展示の壁。版面の左右は館内から見た向き。
 wall([EAST,GATE],[EAST,BEND],0,TOP,[1,0],0xffffff,1,{print:'story'})
 const s1=TURN+2.6,s2=s1+2.25
 wall([TURN,SOUTH],[s1,SOUTH],0,TOP,[0,1],0xffffff,1,{print:'data'})
 wall([s1,SOUTH],[s2,SOUTH],0,TOP,[0,1],0xffffff,1,{print:'blue'})
 wall([s2,SOUTH],[WEST,SOUTH],0,TOP,[0,1],0xffffff,1,{print:'photo'})
 wall([WEST,SOUTH],[WEST,NORTH],0,TOP,[-1,0],0xffffff,1,{print:'red',step:.2})
 wall([WEST,NORTH],[11.12,NORTH],0,TOP,[0,-1],WHITE);wall([8.75,NORTH],[NOOK,NORTH],0,TOP,[0,-1],WHITE)
 wall([11.2,NORTH-.012],[8.67,NORTH-.012],0,TOP,[0,-1],0xffffff,1,{print:'yellow',step:.17})
 wall([NOOK,NORTH+.02],[NOOK,GATE-.06],0,CEIL,[1,0],WHITE,0,{ambient:.83})
 wall([SPLIT[0],SPLIT[2]],[SPLIT[0],GATE],0,TOP,[-1,0],0xffffff,1,{print:'welcome'})
 wall([SPLIT[1],GATE],[SPLIT[1],SPLIT[2]],0,TOP,[1,0],0xffffff,1,{print:'board'})
 box((SPLIT[0]+SPLIT[1])/2,TOP/2,SPLIT[2]-.004,.142,TOP,.008,WHITE)
 box(8.215,CEIL/2,GATE-.03,.15,CEIL,.066,WHITE,{skip:'tb'})
 // 上端の白い見切り材と灰色の巾木。
 const rails=[[[EAST,GATE],[EAST,BEND],1,0],[[TURN,SOUTH],[WEST,SOUTH],0,1],[[WEST,SOUTH],[WEST,NORTH],-1,0],[[WEST,NORTH],[NOOK,NORTH],0,-1]]
 for(const [A,B,nu,nd]of rails){
  const len=Math.hypot(B[0]-A[0],B[1]-A[1]),u=(A[0]+B[0])/2,d=(A[1]+B[1])/2
  const rail=(y,h,out,back,c)=>box(u+nu*(out-back)/2,y,d+nd*(out-back)/2,nu?out+back:len,h,nu?len:out+back,c)
  rail(2.45,.1,.032,.04,RAILC)
 }
 box((SPLIT[0]+SPLIT[1])/2,2.45,(GATE+SPLIT[2])/2,.21,.1,GATE-SPLIT[2],RAILC)
 const skirt=(A,B,nu,nd)=>{
  const len=Math.hypot(B[0]-A[0],B[1]-A[1])
  box((A[0]+B[0])/2+nu*.006,.036,(A[1]+B[1])/2+nd*.006,nu?.012:len,.072,nu?len:.012,SKIRT)
 }
 rise=FLOOR
 skirt([EAST,GATE],[EAST,BEND],1,0);skirt([TURN,SOUTH],[WEST,SOUTH],0,1);skirt([WEST,SOUTH],[WEST,NORTH],-1,0)
 skirt([WEST,NORTH],[11.2,NORTH],0,-1);skirt([8.67,NORTH],[NOOK,NORTH],0,-1);skirt([NOOK,NORTH],[NOOK,GATE],1,0)
 skirt([SPLIT[0],GATE],[SPLIT[0],SPLIT[2]],-1,0);skirt([SPLIT[1],GATE],[SPLIT[1],SPLIT[2]],1,0)
 rise=0

 // 建物側の上部の壁と天井。赤い壁の裏は建物の間仕切りまで0.47m空く。
 const upper=(A,B,n,y0=RAIL)=>wall(A,B,y0,CEIL,n,PAINT,0,{step:.4,ambient:.95})
 upper([EAST-.03,GATE],[EAST-.03,BEND],[1,0]);upper([TURN,SOUTH-.05],[12.07,SOUTH-.05],[0,1])
 upper([12.07,SOUTH-.05],[12.07,NORTH+.02],[-1,0]);upper([12.07,NORTH+.02],[NOOK,NORTH+.02],[0,-1])
 upper([NOOK,GATE],[EAST-.03,GATE],[0,-1],2.98)
 // 展示の壁と上部の壁の奥行差を塞ぐ小口。
 upper([EAST-.03,BEND],[EAST+.004,BEND],[0,1]);upper([TURN,SOUTH-.05],[TURN,SOUTH+.004],[1,0])
 face([[WEST,RAIL,SOUTH-.05],[12.07,RAIL,SOUTH-.05],[12.07,RAIL,NORTH+.02],[WEST,RAIL,NORTH+.02]],RAILC,0,{out:[WEST,3,-2],ambient:.6})
 const roof=(u0,u1,d0,d1)=>face([[u0,CEIL,d0],[u1,CEIL,d0],[u1,CEIL,d1],[u0,CEIL,d1]],0x8a8370,0,{out:[u0,0,d0],ambient:.85})
 roof(EAST-.05,12.08,SOUTH-.06,GATE);roof(NOOK,12.08,GATE,NORTH+.03)

 // 幕の開く斜めの壁。物語の壁に対して約25度、開口は幅1.08m・高さ2.17m。
 const dir=[TURN-EAST,SOUTH-BEND],len=Math.hypot(...dir),eu=dir[0]/len,ed=dir[1]/len,nu=-ed,nd=eu
 const on=(t,o=0)=>[EAST+eu*t+nu*o,BEND+ed*t+nd*o]
 wall(on(0),on(.08),0,CEIL,[nu,nd],WHITE);wall(on(1.16),on(len),0,CEIL,[nu,nd],WHITE);wall(on(.08),on(1.16),2.17,CEIL,[nu,nd],WHITE)
 for(const t of [.08,1.16]){
  const p=on(t),q=on(t,-.13)
  face([[p[0],0,p[1]],[q[0],0,q[1]],[q[0],2.17,q[1]],[p[0],2.17,p[1]]],0xdededa,0,{out:lift(on(.62),1)})
 }
 face([[...on(.08)],[...on(1.16)],[...on(1.16,-.13)],[...on(.08,-.13)]].map(([u,d])=>[u,2.17,d]),0xc9c9c5,0,{out:[EAST,0,BEND]})
 // 閉じた灰色の幕。上端を通るレールから床上3cmまで、襞は14山。
 const folds=mobile?56:112,cloth=k=>{const t=.07+1.1*k/folds;return on(t,-.075+.026*Math.sin(k/folds*Math.PI*28)+.008*Math.sin(k*.73))}
 for(let k=0;k<folds;k++){
  const p=cloth(k),q=cloth(k+1),h=FLOOR+.034+.008*Math.sin(k*.41)
  const n=[nu,nd],e=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...e),slope=(e[0]*n[0]+e[1]*n[1])/l
  const bright=v=>Math.round(160*(.78+.24*slope-(v<1?.05:0)))
  const i=vertex(p[0],h,p[1],0xb9bcbd,0,bright(0));vertex(q[0],h,q[1],0xb9bcbd,0,bright(0));vertex(q[0],2.16,q[1],0xb9bcbd,0,bright(2));vertex(p[0],2.16,p[1],0xb9bcbd,0,bright(2))
  J.push(i,i+1,i+2,i,i+2,i+3)
 }

 // 扉の内側の暗い鋼板、開口の上の下がり、入口・出口の表示。
 for(const [p,q]of [[EAST,4.385],[5.44,SPLIT[0]],[8.04,8.15]])wall([q,GATE],[p,GATE],0,2.98,[0,-1],DARK,0,{ambient:.66})
 for(const [p,q]of [[4.385,5.44],[SPLIT[1],8.04]]){
  wall([q,GATE-.06],[p,GATE-.06],2.62,2.98,[0,-1],DARK,0,{ambient:.66});wall([p,GATE-.005],[q,GATE-.005],2.62,2.98,[0,1],0x24272e,0,{ambient:.5})
  face([[p,2.62,GATE-.06],[q,2.62,GATE-.06],[q,2.62,GATE-.005],[p,2.62,GATE-.005]],DARK,0,{out:[p,0,GATE],ambient:.6})
  for(const u of [p,q])face([[u,0,-1.95],[u,2.62,-1.95],[u,2.62,GATE],[u,0,GATE]],DARK,0,{out:[(p+q)/2,1,GATE],ambient:.6})
 }
 const sign=(name,A,B,y0,n)=>{const [,,,,w,h]=regions[name];wall(A,B,y0,y0+h,n,0xffffff,1,{print:name,py:y0,x1:w,step:2,ambient:.86})}
 sign('inside',[4.4,GATE],[4.715,GATE],2.68,[0,1]);sign('outside',[6.99,GATE],[7.28,GATE],2.68,[0,1])
 sign('wifi',[8.2,GATE-.008],[8.0,GATE-.008],1.555,[0,-1])
 // 出口の上の吊り形空調機。伝言板の写真で、扉上の暗い帯に重なる白い羽根板。
 box(7.62,2.79,-2.24,1.12,.33,.32,0xdcdad3)
 for(let i=0;i<8;i++)box(7.62,2.66+i*.034,-2.405,1.04,.009,.012,i%2?0xb9b6ac:0xf0eee7)

 // 壁の上端と見切り材に重なる円い札。
 {
  const n=mobile?24:36,o=SPLIT[1]+.042,cd=GATE-.46,cy=2.33,ring=Array.from({length:n},(_,i)=>[.2*Math.cos(i*2*Math.PI/n),.2*Math.sin(i*2*Math.PI/n)])
  face(ring.map(([x,y])=>[o,cy+y,cd-x]),0xffffff,1,{out:[o+1,cy,cd],uv:ring.map(([x,y])=>placeUV('badge',.2+x*.995,.2+y*.995))})
 }

 // 角度の付いた白いスポット器具。見切り材の上から腕を出し、筒を壁へ返す。
 for(const s of spots){
  const [u,y,d]=s.base,[p,q]=s.n
  box(u+p*.01,y+.028,d+q*.01,.045,.056,.045,0xcfcfca)
  rod([u+p*.02,y+.045,d+q*.02],[u+p*.4,y+.15,d+q*.4],.0065,0xe6e6e2)
  const h=s.head,v=s.dir,A=[0,1,2].map(i=>h[i]-v[i]*.085),B=[0,1,2].map(i=>h[i]+v[i]*.085)
  const c=rod(A,B,.031,0xf0f0ed,4,mobile?7:10)
  const n=mobile?7:10,front=[],back=[]
  for(let j=0;j<n;j++){front.push(c.ring(B.map((t,i)=>t-v[i]*.004),.029,j));back.push(c.ring(A,.031,j))}
  face(front,0xfff3da,5,{bright:255});face(back,0xe2e2de,4)
 }

 // 本の形の導入。青い三角の台の上で、二枚の頁が室内へ開く。右頁の外側に小口の厚み。
 rise=FLOOR
 const [F,L,R]=BOOK,yb=.52,yt=1.87
 const page=(A,B,out,print)=>{
  if(print)wall(A,B,yb,yt,out,0xffffff,1,{print:'page',py:yb,x1:.846,step:.28})
  else wall(A,B,yb,yt,out,0xe6e6e3,0,{step:.28})
 }
 page(L,F,[.75,-.66],false);page(F,R,[.856,.517],true)
 {
  // 小口は重なる紙の層。明るい紙と細い影を交互に並べ、最後に青い表紙。
  const e=[R[0]-F[0],R[1]-F[1]],l=Math.hypot(...e),n=[e[1]/l,-e[0]/l]
  const off=(p,t)=>[p[0]+n[0]*t,p[1]+n[1]*t],strips=14,pitch=.184/strips
  for(let i=0;i<strips;i++)for(const [a,b,k]of [[0,.68,0xf1ebd8],[.68,1,0xc3baa0]]){
   const p=off(R,(i+a)*pitch),q=off(R,(i+b)*pitch)
   face([[p[0],yb,p[1]],[q[0],yb,q[1]],[q[0],yt-.004,q[1]],[p[0],yt-.004,p[1]]],k,0,{out:[p[0]+e[0],1,p[1]+e[1]]})
  }
  const top=[R,off(R,.184),off(F,.05),F].map(([u,d])=>[u,yt-.004,d]);face(top,0xe9e3cf,0,{out:[F[0],3,F[1]]})
  const c0=off(R,.184),c1=off(R,.2),g=[e[0]/l*.02,e[1]/l*.02],f0=off(F,.05)
  for(const t of [c0,c1])face([[t[0]+g[0],yb-.01,t[1]+g[1]],[f0[0],yb-.01,f0[1]],[f0[0],yt+.012,f0[1]],[t[0]+g[0],yt+.012,t[1]+g[1]]],BLUEC,0,{out:t===c1?lift(off(R,1),1):[F[0]+1,1,F[1]]})
  face([[c0[0]+g[0],yb-.01,c0[1]+g[1]],[c1[0]+g[0],yb-.01,c1[1]+g[1]],[c1[0]+g[0],yt+.012,c1[1]+g[1]],[c0[0]+g[0],yt+.012,c0[1]+g[1]]],BLUEC,0,{out:[R[0]+1,1,R[1]-1]})
 }
 const foot=[[EAST+.005,GATE-.01],[4.15,GATE-.01],[4.15,-3.48],[EAST+.005,-3.64]],inside=[3.7,1,-2.8]
 for(let i=1;i<3;i++){
  const p=foot[i],q=foot[i+1],o=[(p[0]+q[0])/2*2-inside[0],.3,(p[1]+q[1])/2*2-inside[2]]
  face([[p[0],0,p[1]],[q[0],0,q[1]],[q[0],yb-.012,q[1]],[p[0],yb-.012,p[1]]],BLUEC,0,{out:o})
 }
 face(foot.map(([u,d])=>[u,yb-.012,d]),BLUEC,0,{out:[3.7,2,-2.8]})

 // 円形二段の台。商品はキャラクターなので載せない。
 drum(STAND[0],STAND[1],STAND[2]-.02,0,.7,0x15429c,null);drum(STAND[0],STAND[1],STAND[2],.7,.725,0xeeeeeb,0xf0f0ed)
 drum(STAND[0],STAND[1],.5,.725,1.03,0x15429c,null);drum(STAND[0],STAND[1],.52,1.03,1.055,0xeeeeeb,0xf0f0ed)

 // 同じ寸法の木製の腰掛け。座面と両脚の間に黒い丸棒が通る。
 function timber(u,d,r,y0=0,h=.45,w=.45,l=.26){
  box(u,y0+h-.03,d,w,.06,l,TIMBER,{r,kind:3})
  for(const i of [-1,1]){
   const [x,z]=spin(u,d,r,i*(w/2-.052),0);box(x,y0+(h-.06)/2,z,.1,h-.06,l-.012,0xc08e54,{r,kind:3})
  }
  const p=spin(u,d,r,-w/2+.1,0),q=spin(u,d,r,w/2-.1,0)
  rod([p[0],y0+h*.52,p[1]],[q[0],y0+h*.52,q[1]],.008,0x33302e)
 }
 for(const [u,d,r]of STOOLS)timber(u,d,Math.PI/2+r)
 // 映像の前の赤い半円の敷物。
 const rug=mobile?20:36,cd=SOUTH+1.78
 for(let i=0;i<rug;i++){
  const p=Math.PI*i/rug,q=Math.PI*(i+1)/rug,at=t=>[WEST-.014-1.07*Math.sin(t),.006,cd-1.07*Math.cos(t)]
  face([[WEST-.014,.006,cd],at(p),at(q)],0x8f121b,8,{out:[WEST,1,cd]})
 }
 rise=0
 // 65型相当の画面。人物の映像は使わず、水面を思わせる静かな光だけにする。
 box(WEST-.022,1.285,cd,.044,.84,1.47,0x17181b)
 {
  const y0=.88,y1=1.69,p=cd-.72,q=cd+.72,u=WEST-.0455
  face([[u,y0,p],[u,y0,q],[u,y1,q],[u,y1,p]],0x2d7fb5,6,{bright:190,uv:[[0,0],[1.44,0],[1.44,.81],[0,.81]]})
 }
 // 水彩原画8枚のアルミ額。版面は壁の印刷側にある。
 for(let i=0;i<8;i++){
  const x=2.83+([697,1006,1319,1633][i%4]+(i>3?3:0)+96)/440,y=2.4-((i<4?418:605)+72)/440,d=SOUTH+x
  for(const s of [-1,1]){
   box(WEST-.011,y+s*.156,d,.022,.018,.436,0xaea9a2,{kind:4});box(WEST-.011,y,d+s*.209,.022,.33,.018,0xaea9a2,{kind:4})
  }
 }

 // 青い壁の前。木の支えに緑がかったガラス天板、左に木の上段。
 rise=FLOOR
 const g0=6.56,g1=8.62,gm=(g0+g1)/2
 for(const u of [6.86,7.6,8.34])timber(u,SOUTH+.25,0,0,.56,.45,.36)
 clear([[g0,.592,SOUTH+.02],[g1,.592,SOUTH+.02],[g1,.592,SOUTH+.52],[g0,.592,SOUTH+.52]])
 for(const [p,q]of [[[g0,SOUTH+.52],[g1,SOUTH+.52]],[[g0,SOUTH+.02],[g0,SOUTH+.52]],[[g1,SOUTH+.02],[g1,SOUTH+.52]]])
  clear([[p[0],.562,p[1]],[q[0],.562,q[1]],[q[0],.592,q[1]],[p[0],.592,p[1]]],1)
 box(gm,.576,SOUTH+.27,g1-g0-.02,.024,.48,0x8fb0a2,{kind:4,skip:''})
 for(const u of [6.9,7.5])box(u,.955,SOUTH+.17,.598,.075,.3,TIMBER,{kind:3})
 for(const u of [6.65,7.75])box(u,.755,SOUTH+.17,.1,.326,.29,0xc08e54,{kind:3})
 rise=0
 // 応援バトンのケース。間伐材の丸棒に緑のリボン、左に説明札。
 const ku=s1+1.845,k0=1.13,kd=SOUTH+.155
 box(ku,k0+.31,SOUTH+.012,.62,.6,.016,0xf0f0ee);box(ku,k0+.018,kd,.63,.036,.29,0xefefec)
 acrylic(ku,k0,kd,.65,.62,.3)
 wall([ku-.25,SOUTH+.07],[ku-.04,SOUTH+.07],k0+.038,k0+.335,[0,1],0xffffff,1,{print:'baton',py:k0+.038,step:.3})
 const bu=ku+.15,bd=SOUTH+.17
 rod([bu,k0+.037,bd],[bu,k0+.447,bd],.0245,0xd9bd8c,3,14)
 face(Array.from({length:14},(_,i)=>[bu+.0245*Math.cos(i*Math.PI/7),k0+.447,bd+.0245*Math.sin(i*Math.PI/7)]),0xcfae78,3,{out:[bu,3,bd]})
 for(const u of [bu-.075,bu+.055]){box(u,k0+.09,bd+.02,.003,.106,.018,0xe4e6e6);box(u,k0+.146,bd+.02,.05,.004,.03,0xe4e6e6)}
 const ribbon=(...q)=>face(q.map(([x,y,z])=>[bu+x,k0+y,bd+z]),0x11683a,4,{out:[bu,k0+.2,bd+3]})
 rod([bu,k0+.3,bd],[bu,k0+.322,bd],.0262,0x11683a,4,12)
 ribbon([0,.318,.03],[-.052,.338,.045],[-.062,.31,.052],[-.05,.288,.042],[0,.303,.03]);ribbon([0,.318,.03],[.05,.34,.045],[.06,.312,.052],[.05,.288,.042],[0,.303,.03])
 ribbon([-.006,.307,.032],[.004,.303,.034],[-.03,.17,.045],[-.052,.062,.04],[-.074,.075,.04],[-.046,.19,.046]);ribbon([-.002,.305,.032],[.012,.305,.034],[.05,.2,.05],[.054,.12,.045],[.034,.085,.04],[.034,.19,.05])
 box(bu,k0+.311,bd+.034,.02,.026,.016,0x0d5730,{kind:4})

 rise=FLOOR
 // 撮影機材の案内台。透明ケースの中身は人物付きの品なので空ける。
 {
  const [u,d,w,l]=TABLE,r=.15
  box(u,.835,d,w*2,.03,l*2,0xe9e9e5,{r});for(const i of [-1,1]){const [x,z]=spin(u,d,r,0,i*(l-.03));box(x,.41,z,w*2-.05,.82,.03,0xdededa,{r})}
  const [x,z]=spin(u,d,r,-.09,.1);acrylic(x,.851,z,.28,.3,.28,{r});box(x,.856,z,.27,.01,.27,0xf1f1ef,{r})
 }
 // 荷物かご。茶色の編みに水玉の内布。
 for(const [u,d,r]of BASKETS){
  const o=(w,l,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const [x,z]=spin(u,d,r,i*w,j*l);return [x,y,z]})
  const low=o(.17,.13,.01),high=o(.215,.17,.33),deep=o(.165,.125,.09)
  for(let i=0;i<4;i++){
   const j=(i+1)%4,w=i%2?.32:.42,m=[u,.2,d],mid=[0,1,2].map(k=>high[i][k]+high[j][k]-m[k])
   face([low[i],low[j],high[j],high[i]],0x4b3b35,9,{out:mid,uv:[[0,0],[w,0],[w,.33],[0,.33]]})
   const inner=t=>[u+(t[0]-u)*.94,t[1]+.004,d+(t[2]-d)*.94]
   face([high[i],high[j],inner(high[j]),inner(high[i])],0x5a463d,9,{out:[u,3,d],uv:[[0,0],[w,0],[w,.02],[0,.02]]})
   face([inner(high[i]),inner(high[j]),deep[j],deep[i]],0x4d3a33,7,{out:m,uv:[[0,.3],[w,.3],[w,0],[0,0]]})
  }
  face(deep,0x4d3a33,7,{out:[u,3,d],uv:[[0,0],[.33,0],[.33,.25],[0,.25]]})
 }
 // 足形と撮影者側の赤い印。二枚の写真で背景左端から1.62・2.2m。
 const print=(u,d,r)=>{
  const shape=(list,k)=>face(list.map(([x,z])=>{const [p,q]=spin(u,d,r,x,z);return [p,.004,q]}),0x36322f,0,{out:[u,1,d]})
  shape([[-.03,-.02],[.03,-.02],[.043,.05],[.045,.105],[.028,.15],[0,.162],[-.028,.15],[-.043,.105],[-.038,.05]]);shape([[-.028,-.035],[.028,-.035],[.032,-.075],[.018,-.106],[-.018,-.106],[-.032,-.075]])
 }
 print(9.58,-.58,-1.95);print(9.0,-.6,2.35)
 for(const [w,l,z]of [[.13,.032,0],[.034,.06,-.045]])face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[9.73+i*w/2,.0035,-.95+z+j*l/2]),0xb5202a,0,{out:[9.73,1,-.95]})
 rise=0
 // 掲示板と、歓迎の壁の小さい端末。
 wall([NOOK+.012,-.7],[NOOK+.012,-1.3],1.0,1.85,[1,0],0xffffff,1,{print:'poster',py:1.0,step:.3})
 box(NOOK+.006,1.425,-1.0,.011,.85,.6,0xd6d6d2)
 {
  const d=SPLIT[2]+1.245-.76
  box(SPLIT[0]-.017,1.384,d,.034,.106,.178,0xececea);box(SPLIT[0]-.02,1.315,d,.026,.032,.06,0xd3d3cf);box(SPLIT[0]-.0355,1.386,d,.003,.076,.138,0x65727f)
 }

 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setAttribute('color',new T.Uint8BufferAttribute(C,3,true));geo.setAttribute('p16Trait',new T.Uint8BufferAttribute(S,2))
 geo.setIndex(J);geo.computeVertexNormals();geo.computeBoundingSphere()
 const map=new T.CanvasTexture(null);map.anisotropy=mobile?4:8
 const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,housePrint:{value:map}},
  vertexShader:'attribute vec2 p16Trait;varying vec2 trait;\n'+vert.replace('U=uv;','U=uv;trait=p16Trait;'),
  fragmentShader:varying+air+`
uniform float captureFloor;
uniform sampler2D housePrint;
varying vec2 trait;
float grainP(vec2 p){return fract(52.98*fract(dot(floor(p),vec2(.0671,.00583))));}
float line(float x,float w){float f=max(fwidth(x),.0004);return 1.-smoothstep(w,w+f,abs(x));}
void main(){
  if(P.y<captureFloor)discard;
  float k=floor(trait.x+.5),lamp=trait.y/160.,d=max(after,night);
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  vec3 base=col,warm=mix(vec3(1.),vec3(1.035,1.005,.955),smoothstep(.75,1.2,lamp));
  float graze=pow(1.-abs(dot(n,v)),4.);
  if(k==1.)base=texture2D(housePrint,U).rgb;
  if(k==3.){
    float ring=sin(U.y*92.+2.6*sin(U.x*4.1)+1.7*sin(U.x*11.+U.y*31.));
    base*=1.02+.034*ring*(1.-smoothstep(.004,.02,fwidth(U.y)))+.03*sin(U.y*21.+U.x*1.3);
  }
  if(k==7.){
    vec2 q=U/vec2(.031,.031);q.x+=.5*mod(floor(q.y),2.);
    base=mix(base,vec3(.80,.72,.62),1.-smoothstep(.15,.15+max(.02,fwidth(q.y)),length(fract(q)-.5)));
  }
  if(k==9.){
    float weave=sin(U.x*210.)*sin(U.y*330.);
    base*=.92+.2*weave*(1.-smoothstep(.002,.009,max(fwidth(U.x),fwidth(U.y))));
  }
  if(k==8.)base*=.95+.09*grainP(P.xz*420.)*(1.-smoothstep(.001,.006,fwidth(P.x)));
  vec3 result=base*lamp*warm;
  if(k==2.){
    // 1.82m幅の長尺シート。写真で継ぎ目は撮影背景の壁に平行な向きと直交する向きの二方向。
    float seam=line(mod(U.y+.95,1.82)-.91,.0012);
    seam=max(seam,line(mod(U.x+.4+.93*floor((U.y+.95)/1.82),3.6)-1.8,.001));
    result*=1.-.13*seam;
    vec3 wallTone=vec3(.70,.695,.68)*(.9+.1*d);
    result=mix(result,wallTone,.36*graze+.045);
  }
  if(k==4.)result+=vec3(.16)*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.2,.92,.3)))),18.)+.06*graze;
  if(k==5.)result=vec3(2.3,2.08,1.72);
  if(k==6.){
    float wave=sin(U.x*5.3+2.2*sin(U.y*6.1))*sin(U.y*12.7+1.6*sin(U.x*3.9));
    float slant=U.x-.74-.28*(U.y-.4),beam=exp(-9.*slant*slant);
    result=mix(vec3(.035,.23,.43),vec3(.25,.62,.77),smoothstep(-.1,.81,U.y))*(1.+.10*wave)+vec3(.17,.2,.18)*beam*U.y;
    result=mix(result,vec3(.62,.62,.6),.42*graze+.02);
  }
  // 扉から差す昼の外光。入口側だけに薄く足す。
  vec2 q=P.xz-vec2(296.75,25.39);
  float depth=-(-q.y*.958534+q.x*.284978)-2.06,side=-q.x*.958534-q.y*.284978;
  float door=exp(-1.2*max(0.,depth))*(exp(-2.*(side-4.9)*(side-4.9))+exp(-2.*(side-7.5)*(side-7.5)));
  if(depth>0.&&k!=5.&&k!=6.)result+=base*.13*(1.-d)*door;
  gl_FragColor=vec4(haze(result,P),1.);
}`})
 const draw=mat.onBeforeRender
 mat.onBeforeRender=function(...args){
  const canvas=document.createElement('canvas')
  drawPrint(canvas,mobile?.5:.75)
  map.image=canvas;map.needsUpdate=true;mat.onBeforeRender=draw
  return draw.apply(this,args)
 }
 mat.addEventListener('dispose',()=>{if(map.image)map.image.width=map.image.height=1;map.dispose()})
 const room=new T.Mesh(geo,mat);room.name='P16 館内';room.userData.group=47
 // 旧い戸は会場側の部材なので、館内が会場へ加わった時点で畳む。
 let folded=[]
 const unfold=()=>{
  for(const [mesh,k,values]of folded){mesh.instanceMatrix.array.set(values,k);mesh.instanceMatrix.needsUpdate=true}
  folded=[]
 }
 room.addEventListener('added',()=>{unfold();if(room.parent)folded=foldOldDoors(room.parent)})
 room.addEventListener('removed',unfold)
 meshes.push(room)

 const pane=new T.BufferGeometry()
 pane.setAttribute('position',new T.Float32BufferAttribute(glass.P,3));pane.setAttribute('color',new T.Float32BufferAttribute(glass.C,3))
 pane.setAttribute('uv',new T.Float32BufferAttribute(glass.E.flatMap(e=>[e,0]),2));pane.setIndex(glass.J);pane.computeVertexNormals();pane.computeBoundingSphere()
 const film=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms},vertexShader:vert,
  fragmentShader:varying+air+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  float f=pow(1.-abs(dot(n,v)),3.);
  gl_FragColor=vec4(haze(col*mix(.86,.98,f),P),mix(.05+.38*f,.5,step(.5,U.x)));
}`})
 film.forceSinglePass=true
 const cases=new T.Mesh(pane,film);cases.name='P16 透明ケースとガラス天板';cases.userData.group=47;cases.renderOrder=2
 meshes.push(cases)

 // 外へ90度開いた戸。既設の戸と同じ寸法・色・引手で、共通の外装材を使う。
 const leaf={P:[],C:[],U:[],J:[]}
 const slab=(u,y,d,w,h,l,c)=>{
  const k=leaf.P.length/3
  for(const z of [-.5,.5])for(const [i,j]of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
   leaf.P.push(...at(u+i*w,y+j*h,d+z*l));leaf.C.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);leaf.U.push(0,0)
  }
  leaf.J.push(k,k+1,k+2,k,k+2,k+3,k+4,k+6,k+5,k+4,k+7,k+6)
  for(let i=0;i<4;i++){const j=(i+1)%4;leaf.J.push(k+i,k+4+i,k+j,k+j,k+4+i,k+4+j)}
 }
 for(const c of DOORS){
  const u=c+1.041,d=-1.449
  slab(u,1.477,d,.044,2.853,1.054,0x40444d)
  for(const side of [-1,1]){
   for(const y of [.846,1.12])slab(u+side*.06,y,-1.011,.078,.037,.029,0xa0a0a0)
   slab(u+side*.1,.983,-1.011,.028,.309,.024,0xafafb1)
  }
  // 上枠から戸へ渡る閉鎖器。
  slab(u-.05,2.8,-1.72,.05,.055,.22,0x8b8d92);slab(u-.17,2.86,-1.86,.26,.014,.025,0x8b8d92)
 }
 const door=new T.BufferGeometry()
 for(const [name,list,n]of [['position',leaf.P,3],['color',leaf.C,3],['uv',leaf.U,2]])door.setAttribute(name,new T.Float32BufferAttribute(list,n))
 door.setIndex(leaf.J);door.computeVertexNormals()
 const swing=new T.Mesh(door,light.material(0,null,[1,1,1],true));swing.name='P16 開いた戸';swing.userData.group=47
 meshes.push(swing)

 return {
  floor(x,z,eye){
   // P16の区画の外へは値を返さず、隣館と会場の判定をそのまま使う。
   if(x<281||x>297.2||z<22||z>35.2||eye<.6||eye>2.6)return undefined
   const [u,d]=local(x,z)
   if(u<.3||u>12.05||d< -8.5||d>.36)return undefined
   return walkLevel(u,d)
  },
  dispose(){unfold()}
 }
}
const BLUEC=0x123f9d
