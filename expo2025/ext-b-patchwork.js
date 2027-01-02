// リングの南西の外の、布を継いだ大きな屋根（86-5）。元は粗い写真を貼った面で、裾の布の段も色の移り変わりもぼやけていた。
// 協会の360度実写 580-1・580-2 と大阪市の2025年の空中写真で、頂の白、黄、橙、珊瑚色、裾の赤みの桃へ移る同心の色の輪と、
// 横長の布を段々に重ねた裾、裏側の暗い格子と段の間から漏れる桃色の光を確認。屋根の形は元の面のまま。1段の長さ約0.36mは580-1・2の段数から。
import * as T from './lib/three.module.min.js'
import {clearPlan} from './ext-b-warehouses.js'
const PLAN=[[-373.4,55],[-339.4,55],[-339.4,90],[-373.4,90]],C=[-354.3,72.4]
// 頂からの斜面の長さmで色を変える。580-1は青い夕方の写真で桃紫に見えるため、頂の白を基準に補正し、昼の空中写真と合わせた中間の色にした。
const RAMP=[[2.5,[.96,.96,.94]],[4,[.95,.93,.85]],[5.2,[.95,.88,.74]],[7,[.93,.80,.69]],[9,[.92,.75,.68]],[11.6,[.92,.66,.67]],[14,[.90,.60,.64]],[17,[.87,.55,.61]]]
const down=p=>Math.hypot(p[0]-C[0],p[2]-C[1],12.3-p[1])
const tone=p=>{const y=down(p);let i=0;while(i<RAMP.length-2&&y>RAMP[i+1][0])i++;const [a,q]=RAMP[i],[b,r]=RAMP[i+1],t=Math.max(0,Math.min(1,(y-a)/(b-a)));return q.map((v,k)=>v+(r[k]-v)*t)}
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
const tex={}
// 8段ぶん。横は5.12m。段ごとに布の切れ目、縫い寄せの皺、裾の影、時々混じる別の色の布。
function cloth(back){
 if(tex[back])return tex[back]
 const w=512,h=128,a=new Uint8Array(w*h*4)
 for(let r=0;r<8;r++){
  const cut=[0];while(cut[cut.length-1]<w)cut.push(cut[cut.length-1]+70+Math.floor(hash(r,cut.length)*110))
  for(let x=0;x<w;x++){
   let k=0;while(cut[k+1]<=x)k++
   const id=k+r*13,odd=hash(id,5),f=.92+.12*hash(id,2),wave=1.6*Math.sin(x*.09+r*2)+1.2*Math.sin(x*.23+r),pleat=.93+.07*Math.sin(x*(.5+.2*hash(id,7))+4*hash(id,3))
   const tint=odd>.9?[1.05,1.02,.84]:odd>.8?[1.06,1.10,1.16]:odd<.12?[1.02,.80,.86]:[1,1,1]
   for(let y=0;y<16;y++){
    const t=(y+wave)/16,i=((r*16+y)*w+x)*4
    // yは上が大きい。段の下端に影、上端は次の段の下に入る。
    const v=back?(t<.24?1:t<.32?.6:.30+.06*hash(x>>2,y+r*16)):f*pleat*(t<.10?.66:t<.2?1.05:t>.88?.84:1-.08*t)*(x===cut[k]||x===cut[k]+1?.72:1)
    for(let c=0;c<3;c++)a[i+c]=Math.max(0,Math.min(255,v*(back?1:tint[c])*245))
    a[i+3]=255
   }
  }
 }
 const t=tex[back]=new T.DataTexture(a,w,h)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
export function patchwork(meshes,light){
 const name='布を継いだ大屋根',base=meshes.find(m=>m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,out=[0,1].map(()=>({P:[],C:[],U:[],N:[]}))
 const mid=(a,b)=>a.map((v,k)=>(v+b[k])/2),far=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]))
 const put=(o,t,n,back,depth=0)=>{
  // 色の輪がなめらかに移るよう、長い辺を2mまで割る。
  const l=[far(t[0],t[1]),far(t[1],t[2]),far(t[2],t[0])],m=Math.max(...l)
  if(m>1.3&&depth<9){const i=l.indexOf(m),a=t[i],b=t[(i+1)%3],c=t[(i+2)%3],p=mid(a,b);put(o,[a,p,c],n,back,depth+1);put(o,[p,b,c],n,back,depth+1);return}
  let q=t.map(p=>Math.atan2(p[2]-C[1],p[0]-C[0])/6.2831853);if(Math.max(...q)-Math.min(...q)>.5)q=q.map(v=>v<0?v+1:v)
  t.forEach((p,k)=>{o.P.push(...p);o.C.push(...(back?tone(p).map((v,j)=>v*[.72,.62,.62][j]):tone(p)));o.U.push(q[k]*14,-down(p)/2.88);o.N.push(...n)})
 }
 clearPlan(meshes,PLAN,13,t=>{
  const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n),lo=Math.min(...t.map(p=>p[1]))
  if(l<1e-7)return true
  // 地面と、下の平屋の棟（別の部品が受け持つ）は触らない。
  if(lo<.55||Math.abs(n[1])/l<.12&&lo<1.6)return false
  const back=n[1]<0;put(out[+back],t,n.map(x=>x/l),back);return true
 })
 out.forEach((o,i)=>{
  if(!o.P.length)return
  const g=new T.BufferGeometry(),n=o.P.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.N,3));g.setAttribute('color',new T.Float32BufferAttribute(o.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.U,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(id),1));g.setIndex(Array.from({length:n},(_,k)=>k))
  const m=new T.Mesh(g,light.material(10,cloth(i),[1,1,1],true,false,86));m.name=name+(i?' 裏':' 表');m.userData.group=86;meshes.push(m)
 })
}
