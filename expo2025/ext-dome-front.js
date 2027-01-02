// 円形の広場の入口、白いドームの前庭。草の島4つと縁の赤みのある砕石、戸口の両脇の白い床、木の長椅子。
// 島の輪郭は大阪市の2025年の空中写真（1画素約0.4m）、草の丈、縁、長椅子は協会の360度実写 289-4・290-2〜4・291-0・293-4。
// 島の誤差は0.5m前後、長椅子は1m前後。木は元の株のまま。敷石の敷き分けは ext-west-floor.js（39件目）が受け持つ。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {benchField} from './ext-common-p-bench.js'
const N=40
const outlines=[
 [[-702.7,-298.1],[-704.6,-298.4],[-706.2,-297.2],[-707.6,-295],[-709,-292.9],[-709.1,-291],[-708.3,-290.4],[-706.4,-290.5],[-704.7,-291.9],[-703.4,-294.2],[-702.6,-296.6]],
 [[-721.7,-286.3],[-720.9,-287.4],[-718.3,-288.1],[-715.8,-288.8],[-713.7,-289.9],[-712.6,-290.1],[-712,-289],[-712.5,-287.2],[-713.9,-285.5],[-716.2,-284.4],[-719,-284],[-721,-284.4]],
 [[-734.3,-288.5],[-733.6,-289.5],[-732,-289.3],[-729.7,-288.2],[-727.2,-287.4],[-725.6,-285.9],[-725.5,-284.2],[-726.7,-283],[-728.8,-283.1],[-730.9,-284.5],[-733.2,-286.1]],
 [[-709.5,-317.7],[-709,-319.3],[-707.8,-319.5],[-707,-317.9],[-705.4,-317.5],[-703.6,-316.2],[-702.4,-314.5],[-702.9,-313],[-704.6,-312.7],[-706.2,-313.8],[-707.4,-316],[-708.6,-316.7]]]
const curve=p=>{const o=[];for(let i=0;i<p.length;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>p[(i+k+p.length)%p.length]);for(let k=0;k<4;k++){const t=k/4;o.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t)))}}return o}
const rings=outlines.map(curve)
const inside=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
const away=(p,x,z)=>{let d=99;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[j],u=p[i][0]-a,v=p[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-t*u,z-b-t*v))}return d}
const bounds=outlines.map(p=>[Math.min(...p.map(q=>q[0]))-1.7,Math.min(...p.map(q=>q[1]))-1.7,Math.max(...p.map(q=>q[0]))+1.7,Math.max(...p.map(q=>q[1]))+1.7])
// 輪郭の外1.6mまでに残る元の測量の土は、舗装に戻す。ドームの弓形の床（49件目）の側へは広げない。
const domeSide=(x,z)=>Math.hypot((x+719.5)*.93,z+304)<15.3
const islandAt=(x,z)=>{for(let i=0;i<4;i++){const b=bounds[i];if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;if(inside(rings[i],x,z))return [i,1];if(!domeSide(x,z)&&away(rings[i],x,z)<1.6)return [i,0]}}
export function frontIslands(cells,key,last){
  for(let a=-92;a<=-88;a++)for(let b=-40;b<=-36;b++){
    const old=cells.get(key(a,b));if(old&&!old.shadowOnly)continue
    let any=false;for(let i=0;i<N*N&&!any;i+=3)any=!!islandAt(8*a+i%N/5+.1,8*b+Math.floor(i/N)/5+.1)?.[1]
    if(any)cells.set(key(a,b),{x:8*a,z:8*b,data:new Uint8Array(4*N*N),contact:old?.contact??new Uint8Array(N*N),interior:new Uint8Array(N*N)})
  }
  for(const t of cells.values()){
    if(t.shadowOnly||t.x+8<-737||t.x>-700||t.z+8<-322||t.z>-281)continue
    let any=false
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i,hit=islandAt(x,z)
      if(!hit)continue
      any=true
      if(t.grass)t.grass[i]=0
      if(!hit[1]){
        if(t.data[k]||last)(t.interior??=new Uint8Array(N*N))[i]=2
        t.data[k]=t.data[k+1]=t.data[k+2]=t.data[k+3]=0
        continue
      }
      const d=away(rings[hit[0]],x,z),s=Math.max(0,Math.min(1,(d-.45)/1.3)),g=(Math.imul(Math.round(x*5),73856093)^Math.imul(Math.round(z*5),19349663))>>>0
      const f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
      if(last)t.data[k+2]=Math.max(1,Math.round(24*s*s*(3-2*s)))
      t.data[k]=60<<2|3
      t.data[k+1]=Math.round(9+11*f*(.55+.45*(g%97)/96))
      t.data[k+3]=20
      ;(t.interior??=new Uint8Array(N*N))[i]=1
    }
    if(any&&t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!islandAt(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
// 戸口の両脇、弓形の床の端とドームの裾のあいだの白い三角の床（291-0・3・4）。
// 先はアーチの足元の角より0.5mほど手前で細く終わり、ドームの裾とのあいだに土の筋が残る（290-4・291-0・4）。
const wings=[[[-709.8,-309.77,.02],[-707.55,-311.5,.02],[-707.95,-311.95,.10],[-710.1,-310.35,.09]],[[-709.8,-301.75,.02],[-707.55,-299.5,.02],[-707.95,-299.05,.10],[-710.1,-301.2,.09]]]
// 黒い棟の壁へ向けて2台ずつ10列（290-2・3）。
const rows=Array.from({length:10},(_,i)=>[-704.6-.844*i,-274.5-.54*i])
const benches=[[-706.7,-290.6,-.44],[-704.45,-291.65,-.44],[-714.7,-285.15,-.73],[-713,-286.5,-.84],[-718.2,-283.9,.95],[-706.55,-318.6,.25],[-703.9,-317.1,.2]]
export function domeFront(scene,light,ground){
  const P=[],U=[],C=[],J=[]
  const tri=(a,b,c)=>{const [p,q,r]=[a,b,c].map(i=>[P[3*i],P[3*i+2]]);J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))}
  const point=(x,y,z,c)=>{P.push(x,y,z);U.push(11+x*.001,z);C.push(...c);return P.length/3-1}
  for(const ring of rings){
    const n=ring.length,s0=P.length/3
    ring.forEach(([x,z],i)=>{
      const [a,b]=ring[(i+n-1)%n],[c,d]=ring[(i+1)%n],l=Math.hypot(c-a,d-b),u=(b-d)/l,v=(c-a)/l,s=inside(ring,x+u*.1,z+v*.1)?1:-1
      for(const [w,h]of [[-.12,.01],[.33,.035]]){const X=x+s*u*w,Z=z+s*v*w;point(X,ground(X,Z)+h,Z,[.625,.55,.53])}
    })
    for(let i=0;i<n;i++){const a=s0+2*i,b=s0+2*((i+1)%n);tri(a,b,b+1);tri(a,b+1,a+1)}
  }
  for(const w of wings){const q=w.map(([x,z,h])=>point(x,ground(x,z)*(h<.05?1:0)+h,z,[1.0,.995,.985]));tri(q[0],q[1],q[2]);tri(q[0],q[2],q[3])}
  const g=new T.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
  set('position',P,3);set('uv',U,2);set('color',C,3);set('normal',P.map((v,i)=>i%3===1?1:0),3);g.setIndex(J)
  const m=accessMaterials(light).pavement;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
  const o=new T.Mesh(g,m);o.name='白いドームの前庭の縁の砕石と白い床';scene.add(o)
  const queue=rows.flatMap(([x,z])=>[.85,2.72].map(d=>[x-.5538*d,z+.8327*d,2.1578]))
  const seats=benchField(scene,light,'白いドームの前庭の長椅子',[...benches,...queue].map(b=>[...b,'C']),ground)
  o.frustumCulled=false;o.onBeforeRender=(r,q,camera)=>seats(camera.position)
}
