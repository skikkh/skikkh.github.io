// インド館の正面、真ん中の口の奥にある壁画の板。元は写真を貼っただけの面だった。
// 奥の黒い壁の表（v=-22.178）のすぐ手前に置く。板の寸法は協会の360度実写494から逆算し、nippon.comの2025年4月の写真の縦横比と合うことを見た。
// 絵はアジャンター石窟の蓮華手菩薩（5世紀、公有）。輪郭の形だけを塗り、写真は貼らない。
// 人に隠れて写らない下の約2割と、両脇の帯の唐草は、二つの写真を見て描いた近似。説明の板の字は文字の担当。
import * as T from './lib/three.module.min.js'
import {span,rings} from './ext-c-india-mural-data.js'
export const mural={left:1.62,right:-1.54,top:3.78,v:-22.19,step:.0008,outer:[2.91,-2.95]}
export function muralShapes(){
 const raw=atob(rings),b=new Uint8Array(raw.length);for(let i=0;i<b.length;i++)b[i]=raw.charCodeAt(i)
 const [x0,x1,h]=span,px=(mural.left-mural.right)/689,py=mural.top/838,out=[],at=i=>b[i]|b[i+1]<<8
 for(let i=0;i<b.length;){
  const n=at(i),layer=b[i+2],color=[b[i+3],b[i+4],b[i+5]],P=[];i+=6
  for(let k=0;k<n;k++,i+=4){const x=x0+(x1-x0)*at(i)/65535,y=h*at(i+2)/65535;P.push(new T.Vector2(mural.left-(x+92)*px,Math.max(.004,mural.top-(y-5)*py)))}
  out.push({layer,color,P})
 }
 return out
}
export function indiaMural(parent,light){
 const pos=[],col=[],idx=[],[a,z]=mural.outer
 // 色の値は画面で約2.4乗に効くので、画面で写真の濃淡になるように上げておく。
 const put=(P,layer,c)=>{
  if(T.ShapeUtils.area(P)>0)P=P.slice().reverse()
  const n=pos.length/3;for(const p of P){pos.push(p.x,p.y,mural.v-layer*mural.step);col.push(Math.min(1,1.20*(c[0]/255)**.62),1.05*(c[1]/255)**.67,1.12*(c[2]/255)**.74)}
  for(const [i,j,k]of T.ShapeUtils.triangulateShape(P,[]))idx.push(n+i,n+j,n+k)
 }
 put([[a,0],[z,0],[z,mural.top],[a,mural.top]].map(p=>new T.Vector2(...p)),0,[17,16,20])
 for(const s of muralShapes())put(s.P,s.layer,s.color)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3==2?-1:0),3));g.setIndex(idx)
 const paint=light.material(5,null,[1,1,1],true);paint.side=T.DoubleSide
 const m=new T.Mesh(g,paint);m.name='インド館の壁画の板';parent.add(m);return m
}
