// 宴（30-2）の屋上の縁の内側と、バングラデシュ館などの棟（36-1）の入口のくぼみに残っていた写真を、無地の面に描き直す。
// 色はすべて元の画像の中央値で、変えていない。形、寸法も元の測量の形のまま。材料の種類と継ぎ目は資料で確かめられず、足していない。
// 宴の入口の前の箱は、測量の形に影と日なたの床が写っただけの物。近景では元から出ておらず、軽い形でだけ正面（ext-c-feast.js）を隠していたので抜く。
// 面ごとの座標。o=始点、d=横の向き。uは横、wは手前が正。
import {register,coat,coated,coatable} from './ext-c-one.js'
export const frames={
 30:{o:[-200.99362,-283.66358],d:[.8310775,-.5561566]},
 36:{o:[-206.2,-152.9],d:[.9968760,.0789875]}
}
// n: '壁'=立った面、'天'=水平な面、'全'=向きを問わない。c が無い物は抜く。
export const areas=[
 {g:30,name:'宴の入口の前の箱',u:[3.2,17.6],w:[.20,1.40],y:[-.1,5.05],n:'全',c:null},
 {g:30,name:'宴の屋上の縁の内側',u:[-.3,19.3],w:[-34,-.18],y:[8.85,10.22],n:'壁',c:[154,160,164]},
 {g:30,name:'宴の屋上の縁の笠木',u:[-.3,19.3],w:[-34,-.18],y:[10.22,10.40],n:'全',c:[249,251,252]},
 {g:36,name:'正面の軒裏',u:[-.1,36.8],w:[.02,1.55],y:[3.15,3.32],n:'天',c:[119,122,132]},
 {g:36,name:'入口のくぼみの天井',u:[3.1,33.7],w:[-2.06,-.02],y:[3.02,3.18],n:'天',c:[85,85,88]},
 {g:36,name:'入口のくぼみの側面',u:[3.1,33.7],w:[-1.93,-.02],y:[-.1,3.15],n:'壁',c:[82,83,84]},
 {g:36,name:'入口のくぼみの奥',u:[3.1,33.7],w:[-2.06,-1.93],y:[-.1,3.15],n:'壁',c:[36,47,58]}
]
export function locate(g,x,z){const {o,d}=frames[g],a=x-o[0],b=z-o[1];return [a*d[0]+b*d[1],b*d[0]-a*d[1]]}
export function areaAt(g,x,y,z,ny){
 const [u,w]=locate(g,x,z),inside=(v,[a,b])=>v>a&&v<b
 return areas.find(a=>a.g===g&&inside(u,a.u)&&inside(w,a.w)&&inside(y,a.y)&&(a.n==='全'||(a.n==='天')===(Math.abs(ny)>.7)))
}
const f=v=>v.toFixed(5)
export function eavesCode(g){
 const {o,d}=frames[g],within=(v,[a,b])=>`${v}>${f(a)}&&${v}<${f(b)}`
 return `
    if(mapped){
      vec2 eaveAt=P.xz-vec2(${f(o[0])},${f(o[1])});eaveAt=vec2(dot(eaveAt,vec2(${f(d[0])},${f(d[1])})),dot(eaveAt,vec2(${f(-d[1])},${f(d[0])})));
      ${areas.filter(a=>a.g===g).map(a=>`if(${within('eaveAt.x',a.u)}&&${within('eaveAt.y',a.w)}&&${within('P.y',a.y)}${a.n==='全'?'':`&&abs(n.y)${a.n==='天'?'>':'<='}.7`})${a.c?`base=vec3(${a.c.map(v=>f(v/255)).join(',')});`:'discard;'}`).join('\n      else ')}
    }`
}
for(const g of [30,36])register('eaves'+g,eavesCode(g))
export function eavesSkin(key,meshes,light){
 const g=Number(key);if(!frames[g])return 0
 const done=new Map();let count=0
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||coated(old,'eaves'+g))return
  if(!coatable(old))throw Error('軒裏: 写真を読む行が見つからない')
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,g)
   mat.uniforms=old.uniforms;mat.vertexShader=old.vertexShader
   mat.fragmentShader=old.fragmentShader
   coat(mat,'eaves'+g)
   done.set(old,mat)
  }
  m.material=mat;count++
 }
 for(const m of meshes)if(m.userData.group===g)m.traverse(visit)
 return count
}
