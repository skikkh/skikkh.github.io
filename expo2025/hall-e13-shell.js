// E13 の殻。57区画の形状に残る仮の面だけを切り取り、床・壁・天井・ガラス・開いた戸を入れる。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {F} from './hall-e13-kit.js'
import {bundles,columnR,columns,east,eastDoor,floorY,frontDoor,high,lamps,leaves,low,screen,seaDoor,skew,slabY,south,tracks} from './hall-e13-plan.js'
const C=Math.cos(.06223),S=Math.sin(.06223)
const range=(t,i)=>[Math.min(t[0][i],t[1][i],t[2][i]),Math.max(t[0][i],t[1][i],t[2][i])]
function facing([a,b,c]){
 const p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
 const n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],m=Math.hypot(...n)||1
 return n.map(v=>v/m)
}
// (u,高さ,v) の箱に掛かる部分だけを三角形から除く。残りは元の頂点の値を案分し、材質も並びも変えない。
// 頂点の共有があるので既存の頂点は動かさず、切り口の頂点だけを末尾へ足す。
export function carve(mesh,cuts){
 mesh.updateMatrixWorld(true)
 const g=mesh.geometry,p=g.attributes.position,index=g.index?.array,n=index?index.length:p.count,v=new T.Vector3(),at=[]
 const point=i=>at[i]??=(v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld),(([,,u,w])=>[u,v.y,w])(local(v.x,v.z)))
 const out=[],extra=[],removed=cuts.map(()=>0)
 let changed=false
 for(let j=0;j<n;j+=3){
  const id=index?[index[j],index[j+1],index[j+2]]:[j,j+1,j+2],tri=id.map(point)
  let parts=null
  for(const [c,{box,test}] of cuts.entries()){
   if([0,1,2].some(i=>{const [m,M]=range(tri,i);return M<=box[i*2]+1e-4||m>=box[i*2+1]-1e-4})||test&&!test(tri,facing(tri)))continue
   parts??=[[[1,0,0],[0,1,0],[0,0,1]]]
   const next=[]
   for(let poly of parts){
    for(let e=0;e<6&&poly.length;e++){
     const i=e>>1,s=e&1?1:-1,value=w=>s*(w[0]*tri[0][i]+w[1]*tri[1][i]+w[2]*tri[2][i]-box[e]),away=[],stay=[]
     for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length],A=value(a),B=value(b)
      ;(A>0?away:stay).push(a)
      if(A>0!==B>0&&Math.abs(A-B)>1e-9){const r=A/(A-B),m=a.map((q,x)=>q+(b[x]-q)*r);away.push(m);stay.push(m)}
     }
     if(away.length>2)next.push(away)
     poly=stay
    }
    if(poly.length>2)removed[c]++
   }
   parts=next
  }
  if(!parts){out.push(...id);continue}
  changed=true
  for(const poly of parts){
   const ids=poly.map(w=>{const k=w.findIndex(q=>q>1-1e-7);if(k>=0)return id[k];extra.push([id,w]);return p.count+extra.length-1})
   for(let k=2;k<ids.length;k++)out.push(ids[0],ids[k-1],ids[k])
  }
 }
 if(!changed)return removed
 const old=p.count
 for(const [name,a] of Object.entries(g.attributes)){
  const z=a.itemSize,src=a.array,size=index?old+extra.length:out.length,data=new src.constructor(size*z)
  const whole=!(src instanceof Float32Array)
  const read=(i,q)=>{if(i<old)return src[i*z+q];const [id,w]=extra[i-old];if(name==='venue')return src[id[0]*z+q];const r=w[0]*src[id[0]*z+q]+w[1]*src[id[1]*z+q]+w[2]*src[id[2]*z+q];return whole?Math.round(r):r}
  if(index){data.set(src);for(let i=old;i<size;i++)for(let q=0;q<z;q++)data[i*z+q]=read(i,q)}
  else for(let i=0;i<size;i++)for(let q=0;q<z;q++)data[i*z+q]=read(out[i],q)
  g.setAttribute(name,new T.BufferAttribute(data,z,a.normalized))
 }
 if(index)g.setIndex(new T.BufferAttribute(new (old+extra.length>65535?Uint32Array:Uint16Array)(out),1))
 return removed
}
function local(x,z){
 const p=x-286.008,q=z-253.556,u=-.88448605*p+.46656664*q,w=-.46656664*p-.88448605*q
 return [0,0,u,w-.06235*u]
}
// 床際から立つ、向きの揃った長い面だけを対象にし、軒・庇・外の丸柱は残す。
const upright=(i,m)=>(t,n)=>{const j=2-i,[a,b]=range(t,j);return Math.abs(n[i])>.97&&range(t,1)[0]<1&&b-a>m}
const flatU=(t,n)=>Math.abs(n[0])>.97&&range(t,2)[1]-range(t,2)[0]>.8
// 切り取る範囲 [u,U,高さ,高さ,v,V]。front は「一般施設075」、near は区画の元の形状。
export const cuts={
 front:[
  {name:'閉館時の白い幕',box:[12.70,18.50,-.1,4.6,14.02,14.18]},
  {name:'正面脇の仮の側壁',box:[12.52,12.64,-.1,4.6,14.30,18.96],test:upright(0,3)},
  {name:'西の不透明な窓面',box:[31.80,31.96,-.1,4.6,9.90,14.38],test:upright(0,3)},
  {name:'室内を東西に横切る仮の壁',box:[25.40,32.00,-.1,4.62,9.88,10.02],test:upright(2,2)},
  {name:'室内を南北に横切る仮の壁',box:[25.20,25.72,-.1,4.62,9.90,14.40],test:upright(0,2)},
  {name:'海側の仮の壁',box:[14.05,26.46,-.1,4.586,-5.60,-4.90],test:upright(2,2)},
  {name:'開く戸の召合せ',box:[15.80,15.90,-.01,2.075,14.33,14.43]},
  {name:'開く戸の下枠',box:[15.223,16.667,-.01,.13,14.33,14.47]}
 ],
 near:[
  {name:'西の外壁の下層',box:[31.80,32.60,-.1,4.51,4.66,10.02],test:flatU},
  {name:'正面ガラス前の板',box:[23.60,25.50,-.1,4.51,14.42,14.54],test:upright(2,1)},
  {name:'海側の外壁',box:[14.05,26.46,-.1,4.586,-5.60,-4.90],test:upright(2,2)}
 ]
}
export function openShell(meshes){
 const front=meshes.find(m=>m.name==='一般施設075'),near=meshes.filter(m=>m.isMesh&&m.geometry?.index&&m.geometry.attributes.venue&&m!==front)
 const pane=front?.children.find(m=>m.name==='E12 前面ガラス')
 if(!front||!pane)throw Error('ギャラリー EAST の取付先を確認できません')
 const report=[carve(front,cuts.front),...near.map(m=>carve(m,cuts.near))]
 // 正面の一枚ガラスは、同じ形状に入っている二階の戸のガラスを残し、戸口だけを抜く。
 const g=pane.geometry,p=g.attributes.position,src=Array.from(p.array)
 const u=src.filter((_,i)=>i<18&&i%3===0),y=src.filter((_,i)=>i<18&&i%3===1),a=Math.min(...u),A=Math.max(...u),b=Math.min(...y),B=Math.max(...y)
 const za=src[u.indexOf(a)*3+2],zA=src[u.indexOf(A)*3+2],z=x=>za+(zA-za)*(x-a)/(A-a),next=[]
 for(const [l,r,d,t] of [[a,15.21,b,B],[16.68,A,b,B],[15.21,16.68,2.09,B]])for(const [x,h] of [[l,d],[r,d],[r,t],[r,t],[l,t],[l,d]])next.push(x,h,z(x))
 next.push(...src.slice(18))
 const count=next.length/3,number=g.attributes.venue.array[0]
 g.setAttribute('position',new T.Float32BufferAttribute(next,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(count).fill(number),1))
 g.deleteAttribute('normal');g.computeVertexNormals();g.computeBoundingSphere()
 return {front,pane,number,report}
}
const steel=0x9b9ca0,white=0xf1efeb,pale=0xe9e7e2,grey=0x8f959c
// 掃き出しのガラス面。b または a に沿う折れ線を、縦桟の位置で区切って渡す。
export function shell(k,glass,mobile){
 const pane=(p,q,y,Y)=>glass.push([p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]],[p[0],y,p[1]])
 const post=(p,h,w=.055,d=.075,y=0)=>k.box(p[0],y,p[1],w,h,d,steel,F.outside,0,1,false)
 const rail=(p,q,y,h=.055,d=.065)=>k.beam([p[0],y,p[1]],[q[0],y,q[1]],d,h,steel,F.outside)
 // 床。戸口の下枠まで敷く。
 const nw=skew(31.88,14.345),west=skew(31.90,9.95),corner=[32.46,4.67],ne=[east-.06,14.31]
 for(const path of [
  [[east-.06,-5.12],[21.68,-5.12],[21.68,-3.62],[21.68,14.31],ne],
  [[21.68,-3.62],corner,west,[west[0],14.31],[21.68,14.31]],
  [west,nw,[west[0],14.31]]
 ])k.flat(path,floorY,0xad9488,F.tile)
 // 下枠の見付け
 rail([frontDoor[0]-.02,14.35],[frontDoor[1]+.02,14.35],.005,.034,.12)
 rail([seaDoor[0],south-.03],[seaDoor[1],south-.03],.005,.034,.12)
 rail([east-.10,eastDoor[0]],[east-.10,eastDoor[1]],.005,.034,.12)
 // 天井。広場側の窓際だけ一段高い。
 const foldA=17.66,foldB=9.28,cW=[32.60,foldB]
 k.flat([[east,south],[21.68,south],[21.68,foldB],[east,foldB]],low,white,F.ceiling)
 k.flat([[21.68,-3.62],corner,cW,[21.68,foldB]],low,white,F.ceiling)
 k.flat([[east,foldB],[foldA,foldB],[foldA,14.26],[east,14.26]],low,white,F.ceiling)
 k.flat([[foldA,foldB],cW,[32.80,14.26],[foldA,14.26]],high,white,F.ceiling)
 k.wall([[foldA,14.26],[foldA,foldB],cW],low,high,white,F.wall)
 k.wall([[east,14.24],[foldA,14.24]],low,slabY-.05,white,F.wall)
 k.wall([[foldA,14.24],[32.80,14.24]],high,slabY-.05,white,F.wall)
 k.wall([[32.38,4.64],[32.54,foldB]],low,slabY-.05,white,F.wall)
 // 東の壁。戸とガラスのある北寄りを除く。室内側に細い幅木。
 const skin=.17,e=east-skin
 k.wall([[east,south],[east,9.34]],0,low,white,F.wall)
 k.wall([[e,south],[e,9.34]],-.02,slabY,pale,F.wall)
 k.wall([[e,9.34],[east,9.34]],-.02,low,pale,F.wall)
 k.wall([[e,south],[east,south]],-.02,slabY,pale,F.outside)
 k.wall([[east-.02,south],[east-.02,14.3]],low,slabY,pale,F.wall)
 k.wall([[east+.008,south+.05],[east+.008,9.32]],floorY,floorY+.05,0xdad7d1,F.metal)
 // 東壁の裏方の戸。閉じている。
 for(const [b,B] of [[.86,3.98],[-4.9,-3.55]]){
  k.wall([[east+.006,b],[east+.006,B]],floorY,2.12,0xeceae5,F.wall)
  for(const [y,Y,p,q] of [[floorY,2.15,b-.02,b+.01],[floorY,2.15,B-.01,B+.02],[2.12,2.15,b,B]])k.wall([[east+.012,p],[east+.012,q]],y,Y,0xc9c8c4,F.metal)
  if(B-b>2)k.wall([[east+.012,(b+B)/2-.006],[east+.012,(b+B)/2+.006]],floorY,2.12,0xb4b3b0,F.metal)
  k.box(east+.045,1.0,B-.13,.05,.025,.13,0xa9abad,F.metal)
 }
 // 東のガラス。四枚の戸のうち南の二枚を開ける。
 const eg=east-.09,ey=low
 for(const b of [9.37,10.33,11.32,12.31,13.29,14.25])if(b!==11.32)post([eg,b],ey,.075,.055)
 post([eg,11.32],ey-2.10,.075,.055,2.10)
 for(const [b,B] of [[9.37,10.33],[12.31,14.25]])rail([eg,b],[eg,B],.045,.07)
 rail([eg,9.37],[eg,14.25],2.12)
 pane([eg,9.37],[eg,10.33],.03,ey);pane([eg,12.31],[eg,14.25],.03,ey);pane([eg,10.33],[eg,12.31],2.12,ey)
 // 海側。南東角の二枚を開け、西へガラスを続ける。楽屋の前は裏に白い幕を引く。
 const sg=south-.02,sa=[13.85,15.30,16.86,18.42,19.98,21.60,23.15,24.70,26.24]
 for(const a of sa)post([a,sg+(a>22?(a-21.6)*.028:0)],3.52)
 const sb=a=>sg+(a>22?(a-21.6)*.028:0)
 for(let i=1;i<sa.length;i++){
  const p=[sa[i-1],sb(sa[i-1])],q=[sa[i],sb(sa[i])]
  if(i>1){pane(p,q,.03,3.5);rail(p,q,.045,.07)}else pane(p,q,2.12,3.5)
  rail(p,q,2.12);rail(p,q,3.50)
 }
 k.wall([[e,sg-.01],[21.60,sg-.01],[26.27,sb(26.27)-.01]],3.48,slabY,0xc3c5c7,F.outside)
 for(let i=0;i<30;i++){const a=21.86+i*.148,z=sb(a)+.30;k.quad([a,.06,z+(i%2?.035:-.035)],[a+.148,.06,z+(i%2?-.035:.035)],[a+.148,3.44,z+(i%2?-.035:.035)],[a,3.44,z+(i%2?.035:-.035)],0xe6e4df,F.blind)}
 // 楽屋との白い間仕切り。天井まで立ち、室内側だけが見える。
 k.wall(screen,floorY,low,white,F.wall)
 k.wall(screen.map(([a,b],i)=>i?[a+.07,b-.09]:[a+.10,b]),-.02,slabY,0xd9d8d4,F.wall)
 k.wall(screen.map(([a,b],i)=>[a-(i<2?.008:.005),b+(i?.007:0)]),floorY,floorY+.05,0xdad7d1,F.metal)
 // 西。広場寄りの既存の縦桟は残し、ガラスだけを透ける面に替える。
 const w=v=>v>9.95?skew(31.88,v):skew(32.13-(v-5.37)*.0435,v),wv=[4.76,6.06,7.36,8.66]
 for(const v of wv)post(w(v),4.51)
 for(let i=0;i<wv.length;i++){const p=w(wv[i]),q=i+1<wv.length?w(wv[i+1]):w(9.95);pane(p,q,-.01,4.51);rail(p,q,.045,.07);rail(p,q,2.12);rail(p,q,3.96)}
 for(const [v,V] of [[9.96,11.48],[11.48,12.96],[12.96,14.345]]){pane(w(v),w(V),-.02,4.51);rail(w(v),w(V),2.12);rail(w(v),w(V),.045,.07)}
 // 開いた戸
 for(const [x,z,X,Z] of [...leaves.front,...leaves.east,...leaves.sea]){
  const p=[x,z],q=[X,Z],m=Math.hypot(X-x,Z-z),t=[(X-x)/m,(Z-z)/m],s=d=>[x+t[0]*d,z+t[1]*d]
  for(const d of [.03,m-.03])k.box(...[s(d)[0],.03,s(d)[1]],.055,2.03,.042,steel,F.outside,Math.atan2(t[1],t[0]))
  for(const [y,h] of [[.03,.10],[1.99,.07]])k.beam([...[s(.05)[0],y+h/2,s(.05)[1]]],[s(m-.05)[0],y+h/2,s(m-.05)[1]],.042,h,steel,F.outside)
  for(const e of [-1,1])k.tube([s(m-.10)[0]-t[1]*.05*e,.82,s(m-.10)[1]+t[0]*.05*e],[s(m-.10)[0]-t[1]*.05*e,1.32,s(m-.10)[1]+t[0]*.05*e],.012,.012,0xb9bbbd,F.outside,6)
  pane(p,q,.12,2.0)
 }
 // 丸柱。一本だけが西へ傾く。床の見切りを細く入れる。
 for(const [a,b,d] of columns){
  const top=b>9?high:low
  k.tube([a,floorY,b],[a+d*top/4.5,top,b],columnR,columnR,grey,F.metal,mobile?16:26)
  k.tube([a,floorY,b],[a,floorY+.012,b],columnR+.016,columnR+.012,0x6f7276,F.metal,mobile?16:26)
 }
 // 束ねた幕
 for(const [a,b] of bundles){
  const n=16,p=i=>{const q=2*Math.PI*i/n,r=i%2?.125:.185;return [a+Math.cos(q)*r,b+Math.sin(q)*r*.86]}
  for(let i=0;i<n;i++){const [x,z]=p(i),[X,Z]=p(i+1);k.quad([x,.05,z],[X,.05,Z],[X,(a>20?high:low)-.02,Z],[x,(a>20?high:low)-.02,z],0x86807a,F.blind)}
 }
}
// 天井の灯具・吹出口・感知器・誘導灯
export function fixtures(k,aims,mobile){
 for(const [b,s,e] of tracks)k.box((s+e)/2,low-.028,b,e-s,.028,.034,0xf3f1ed,F.metal)
 for(const [a,b] of lamps()){
  // 近い展示へ向けるが、真下近くと遠すぎる向きは避ける。
  let best=null,far=1e9
  for(const [x,z] of aims){const d=Math.hypot(x-a,z-b);if(d>.55&&d<far){far=d;best=[x,z]}}
  const flat=Math.min(1.9,Math.max(.75,far)),q=best?[(best[0]-a)/far,(best[1]-b)/far]:[0,1]
  k.box(a,low-.050,b,.26,.024,.040,0xeeece8,F.metal)
  for(const s of [-.075,.075]){
   const d=[q[0]*flat+s*.5,-2.35,q[1]*flat],m=Math.hypot(...d),t=d.map(v=>v/m),o=[a+s,low-.135,b]
   const at=l=>[o[0]+t[0]*l,o[1]+t[1]*l,o[2]+t[2]*l]
   k.beam([a+s,low-.05,b],o,.016,.016,0xe6e4e0,F.metal)
   k.tube(at(-.075),at(.085),.041,.041,0xf4f2ee,F.metal,mobile?7:12,1)
   k.tube(at(.0835),at(.084),.034,.034,0xfff0d4,F.lamp,mobile?7:12,2)
  }
 }
 for(const [a,b] of [[16.6,-.6],[16.6,4.3],[16.6,9.0],[22.6,1.8],[22.6,6.8],[25.2,4.3],[28.6,6.8],[18.9,-3.4]]){
  k.box(a,low-.012,b,.46,.012,.20,0xd9d7d2,F.metal)
  for(let i=0;i<4;i++)k.box(a,low-.015,b-.066+i*.044,.40,.004,.014,0x85847f,F.metal)
 }
 for(const [a,b] of [[15.4,2.0],[18.0,6.8],[21.2,8.6],[24.1,3.1],[27.6,5.0],[30.2,7.4],[17.2,-3.2]])k.tube([a,low-.045,b],[a,low,b],.030,.052,0xf0eeea,F.metal,10,1)
 for(const [a,b] of [[17.9,3.9],[24.2,6.3]])for(const [x,z,w,d] of [[0,-.225,.46,.008],[0,.225,.46,.008],[-.225,0,.008,.46],[.225,0,.008,.46]])k.box(a+x,low-.003,b+z,w,.003,d,0xb7b5b0,F.metal)
 // 誘導灯。広場側の戸口の上と、東の戸口の上。
 for(const [a,b,r] of [[16.86,13.92,0],[14.02,11.32,Math.PI/2]]){
  const c=Math.cos(r),s=Math.sin(r)
  k.box(a,2.80,b,.40,.21,.035,0x1f9d63,F.gold,r)
  for(const e of [-1,1])k.box(a-s*.019*e+c*.10,2.835,b+c*.019*e+s*.10,.10,.14,.003,0xf3fbf4,F.gold,r)
  for(const e of [-1,1])k.beam([a+c*.15*e,3.01,b+s*.15*e],[a+c*.15*e,low,b+s*.15*e],.010,.010,0xe8e6e2,F.metal)
 }
}
export function glassMesh(points,{front,pane,number}){
 const g=new T.BufferGeometry(),data=new Float32Array(points.length*3)
 points.forEach(([a,y,b],i)=>data.set([a*C-b*S,y,a*S+b*C],i*3))
 g.setAttribute('position',new T.BufferAttribute(data,3))
 g.setAttribute('venue',new T.BufferAttribute(new Uint8Array(points.length).fill(number),1))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,pane.material);mesh.name='E13 ガラス'
 attachDetail(front,mesh)
 return mesh
}
