// オランダ館の南、進歩の広場の西の植え床。3Dには北東の半分だけがあり、玉石の縁も無かった。
// 外周は協会の360度実写 854 を床へ写した図と、大阪市の2025年の空中写真の両方で読んだ（2つの差は約0.4m以内。西の端は空中写真だけ）。
// 玉石の帯は幅約0.45m（実写 854）。草丈と株の並びは近似。黒い低い角柱と、箱が2つ付いた柱の用途は確かめていない。
import {workbench} from './facility-kit.js'
import {pebbleEdge} from './ext-f-pebbles.js'
const rim=[[-282.75,47.9],[-283.6,47.05],[-284.8,46.8],[-286.3,47.3],[-288,48.15],[-291,48.55],[-292.7,48.85],[-293.8,50],[-293,51.7],[-291.2,52.1],[-288.8,51.95],[-286.8,51.7],[-285.6,51],[-284.45,50.75],[-283.15,49.1]]
const N=40
const inside=(x,z)=>{let h=false;for(let i=0,j=rim.length-1;i<rim.length;j=i++){const [a,b]=rim[i],[c,d]=rim[j];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))h=!h}return h}
const reach=(x,z)=>{let e=9;for(let i=0;i<rim.length;i++){const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));e=Math.min(e,Math.hypot(x-a-u*t,z-b-v*t))}return e}
const soil=(x,z)=>inside(x,z)&&reach(x,z)>.27
const near=(x,z)=>x>-295&&x<-282&&z>46&&z<53
export function dutchBed(cells,key){
 for(let a=-37;a<=-36;a++)for(let b=5;b<=6;b++){
  let t=cells.get(key(a,b));const any=t
  if(!t)cells.set(key(a,b),t={x:a*8,z:b*8,data:new Uint8Array(4*N*N),contact:new Uint8Array(N*N),interior:new Uint8Array(N*N)})
  if(t.shadowOnly){t.data=t.data.slice();t.shadowOnly=false}
  for(let i=0;i<N*N;i++){
   const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1
   if(!near(x,z))continue
   if(soil(x,z)){
    if(any&&t.data[4*i]&&t.interior?.[i]!==2)continue
    t.data[4*i]=4;t.data[4*i+1]=t.data[4*i+2]=t.data[4*i+3]=0;(t.grass??=new Uint8Array(N*N))[i]=2<<5|(4+(i*7+(i>>5)*3)%3);if(t.interior)t.interior[i]=0
   }else{if(t.data[4*i])(t.interior??=new Uint8Array(N*N))[i]=2;t.data[4*i]=0;if(t.grass)t.grass[i]=0}
  }
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   const keep=[];for(let i=0;i<rows.length;i+=9)if(!near(rows[i],rows[i+2])||soil(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
   return keep.length===rows.length?rows:new Float32Array(keep)
  }
 }
}
export function dutchBedEdge(scene,light,ground){
 const n=rim.length,mid=rim.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0])
 // 帯の中心線は外周の0.22m内側
 const line=rim.map((p,i)=>{const a=rim[(i+n-1)%n],b=rim[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=-(b[1]-a[1])/l,v=(b[0]-a[0])/l;if(!inside(p[0]+u*.1,p[1]+v*.1)){u=-u;v=-v}return[p[0]+u*.22,p[1]+v*.22]})
 pebbleEdge(scene,light,ground,[[...line,line[0]]],'オランダ館の南の植え床の玉石の縁',.45)
 const kit=workbench(scene,light,'オランダ館の南の植え床の柱',mid[0],mid[1],3,ground),dark=0x44474b
 {const [x,z]=[-284.74,50.37],g=ground(x,z);kit.box(x,g+.355,z,.17,.71,.17,.35,dark);kit.box(x,g+.72,z,.18,.02,.18,.35,0x37393d)}
 {const [x,z]=[-286,50.2],g=ground(x,z);kit.pipe([x,g,z],[x,g+.93,z],.045,0x6d7074,'普通',12);kit.box(x+.03,g+.77,z+.12,.19,.35,.17,.35,dark);kit.box(x-.05,g+.80,z-.14,.19,.35,.17,-.25,dark)}
 return kit.end()
}
