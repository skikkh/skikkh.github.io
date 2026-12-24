// 既存外殻 3-13-1 の開口。壁の三角形から長方形だけを差し引き、残りは元の属性を線形に引き継ぐ。
import * as T from './lib/three.module.min.js'
// 2階の展示入口がある壁
const upper=[9312,9313]
// 1階前面の黒い代理面と基礎の帯。高さを揃えるため、上の壁の下端も一緒に切る。
const remove=[9314,9315,9316,9317,9318,9236,9237,9306,9307],lower=[9238,9239,9240,9241,9148,9149]
// 多角形を半平面 side*(値-境)>=0 で切る。頂点は元の三角形に対する重み。
function halves(poly,value,limit){
 const inside=[],outside=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],p=value(a)-limit,q=value(b)-limit
  ;(p>=0?inside:outside).push(a)
  if(p>=0!==q>=0){const t=p/(p-q),m=a.map((x,k)=>x+(b[k]-x)*t);inside.push(m);outside.push(m)}
 }
 return [inside.length>2?inside:null,outside.length>2?outside:null]
}
export function openShell(mesh,toLocal,{GLAZING,ENTRY2,Y2}){
 const g=mesh.geometry,p=g.attributes.position,I=g.index.array
 if(I.length!==9323*3)return null
 const local=i=>{const [u,v]=toLocal(p.getX(i),p.getZ(i));return [u,p.getY(i),v]}
 // 面番号が変わっていれば触らない。対象の面が正面の壁にあることを位置で確かめる。
 for(const f of [...upper,...remove,...lower])for(let k=0;k<3;k++){
  const [u,y,v]=local(I[f*3+k])
  if(u<6.4||u>29.2||v<20.6||v>25.95||y<-.4||y>10.8)return null
  if(upper.includes(f)&&(Math.abs(v-22.6)>.08||y<Y2-.05))return null
 }
 const extra=[],append=[]
 const cut=(face,planes)=>{
  const ids=[0,1,2].map(k=>I[face*3+k]),q=ids.map(local),value=axis=>w=>w[0]*q[0][axis]+w[1]*q[1][axis]+w[2]*q[2][axis]
  let rest=[[1,0,0],[0,1,0],[0,0,1]]
  const keep=[]
  for(const [axis,sign,limit] of planes){
   if(!rest)break
   const f=value(axis),[inn,out]=halves(rest,w=>sign*f(w),sign*limit)
   if(out)keep.push(out);rest=inn
  }
  if(!rest)return
  for(const poly of keep){const n=p.count+extra.length;for(const w of poly)extra.push([ids,w]);for(let i=2;i<poly.length;i++)append.push(n,n+i-1,n+i)}
  I[face*3+1]=I[face*3+2]=I[face*3]
 }
 for(const f of upper)cut(f,[[0,1,ENTRY2.from],[0,-1,ENTRY2.to],[1,-1,ENTRY2.top]])
 for(const f of lower)cut(f,[[0,1,GLAZING.a[0]-.02],[0,-1,GLAZING.c[0]+.01],[1,-1,GLAZING.top]])
 for(const f of remove)I[f*3+1]=I[f*3+2]=I[f*3]
 const count=p.count+extra.length
 for(const [name,a] of Object.entries(g.attributes)){
  const s=a.itemSize,array=new a.array.constructor(count*s);array.set(a.array.subarray(0,p.count*s))
  const whole=!(a.array instanceof Float32Array)&&!a.normalized
  extra.forEach(([ids,w],i)=>{for(let k=0;k<s;k++){
   const j=(p.count+i)*s+k
   if(whole)array[j]=a.array[ids[w.indexOf(Math.max(...w))]*s+k]
   else array[j]=w[0]*a.array[ids[0]*s+k]+w[1]*a.array[ids[1]*s+k]+w[2]*a.array[ids[2]*s+k]
  }})
  const next=new T.BufferAttribute(array,s,a.normalized);g.setAttribute(name,next)
 }
 const all=new (count>65535?Uint32Array:Uint16Array)(I.length+append.length);all.set(I);all.set(append,I.length)
 for(const part of g.groups)if(part.start+part.count===I.length)part.count+=append.length
 g.setIndex(new T.BufferAttribute(all,1))
 return {added:append.length/3}
}
