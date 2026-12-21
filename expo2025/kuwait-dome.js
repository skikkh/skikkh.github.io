// 協会の154秒・164秒・172秒、LAVA INT_1486、BeWunderの展示写真。
// 内法は外皮の水平断面より内側。天幕上の映像は照明の色・粒の密度と動きだけを近似。
import {parts27,turn} from './kuwait-parts.js'
const black=[.023,.026,.038],blue=[.034,.071,.122,1],sand=[.644,.536,.437,2]
export function dome27(meshes,light,base){
 const {grid,box,ball,beam,finish}=parts27(meshes,light,base)
 const circle=(t,r,h)=>[7.18*r*Math.cos(t*turn),h,19.62+14.02*r*Math.sin(t*turn)]
 grid(sand,64,1,(t,r)=>circle(t,r,.043))
 grid(blue,64,1,(t,r)=>circle(t,1,4.38*r))
 grid(black,64,1,(t,r)=>circle(t,1,4.38+.392*r))
 grid([1,1,1,3],64,17,(t,f)=>circle(t,Math.sin(f*1.570797),4.772+4.85*Math.cos(f*1.570797)))
 // 両側から床へ続く砂丘形の座面。中央に低い島を置く。
 grid(sand,84,9,(t,f)=>{
  const w=Math.abs(Math.cos(t*turn))
  const high=(1.16+.246*Math.sin(t*turn*6.))*(.21+.79*w)
  const r=.998-.181*(.08+.92*w)*f
  return circle(t,r,.042+high*(1-f*f))
 })
 grid(sand,46,11,(t,f)=>{
  const p=circle(t,.265*f,.046+(1-f*f)*(1.12+.16*f*Math.cos(t*turn*3)))
  p[2]+=1.19
  return p
 })
 // 幕を囲む投光器、細い湾曲柱、発光面。
 for(let i=0;i<48;i++){
  const t=i/48,a=circle(t,.991,4.5),b=circle(t,.95,4.567)
  beam(black,a,b,.067,6)
  ball([.51,.66,.99,4],...b,.036,.031,.039,7,3)
 }
 for(const s of [-1,1])for(const i of [-1,0,1])for(const offset of [-.76,.76]){
  const d=i*7.79+offset
  const x=s*7.18*Math.sqrt(1-d*d/196.56)
  let p
  for(let j=0;j<=7;j++){
   const v=j/7,a=[x*(.806+.152*v-.052*Math.sin(4.76*v)),4.51*v,19.62+d]
   if(p){
    beam(black,p,a,.118-.063*v,7)
    if(j>=4)beam([.474,.63,.89,4],[p[0]-s*.059,p[1],p[2]],[a[0]-s*.061,a[1],a[2]],.03,5)
   }
   p=a
  }
 }
 for(const d of [5.89,33.36]){
  box(black,0,1.531,d,2.04,3.01,.172)
  box([.23,1,.686,4],0,2.727,d,.483,.206,.19)
  box([1,1,1,4],0,2.727,d,.135,.158,.195)
 }
 finish('ドーム・星空の投影面と座面',22,domeLight)
}
const domeLight=`
 float scene27=mod(time-154.,22.);
 float amber27=smoothstep(7.,10.,scene27)*(1.-smoothstep(19.,22.,scene27));
 float swell27=smoothstep(10.,17.,scene27);
 vec2 axis27=vec2(x*.13928,(z-19.62)*.071327);
 float radius27=length(axis27);
 float angle27=atan(axis27.y,axis27.x);
 if(k>3.5)rgb=col*(.78+.24*sin(time*.4));
 else if(k>2.5){
  vec2 uv27=axis27*(1.+.334*radius27*radius27);
  float wave27=sin(8.*uv27.x+1.27*sin(9.*uv27.y-.09*time))+.6*sin(5.3*uv27.y+4.*uv27.x+.16*time);
  float wind27=sin(4.*uv27.y+.52*cos(16.*uv27.x-time*.09));
  vec2 sky27=uv27*vec2(128.,201.)+vec2(.16*time,.3*time);
  vec2 gid27=floor(sky27);
  float star27=grain27(gid27);
  float fleck27=length(fract(sky27)-.2-.6*vec2(grain27(gid27+.8),grain27(gid27+.32)));
  float flux27=smoothstep(.78,.998,star27)*(1.-smoothstep(.03,.22,fleck27))*(.66+.35*sin(star27*341.+time));
  float nebula27=abs(wave27+.31*wind27)*.33+.27;
  vec3 skyColor27=vec3(.008,.022,.178)+vec3(.024,.16,.755)*nebula27*nebula27;
  skyColor27+=vec3(.68,1.16,1.34)*flux27*4.6+vec3(.024,.053,.134)*star27;
  float r27=radius27+.037*cos(angle27*8.+.06*time)+.026*sin(angle27*18.+.09*time);
  float line27=abs(r27-.34-.097*swell27);
  float ring27=exp(-line27*19.)+exp(-abs(r27-.221)*38.)+.76*exp(-abs(r27-.66)*43.);
  float flame27=.33+.69*grain27(gid27+floor(time*4.));
  float sparks27=pow(abs(sin(angle27*51.+.33*time)),13.)*exp(-abs(.36-r27)*5.);
  vec3 gold27=vec3(.082,.052,.048)+vec3(1.53,.825,.19)*(ring27*flame27*swell27*2.+sparks27*flame27+flux27);
  rgb=mix(skyColor27,gold27,amber27);
 }else if(k>1.5){
  float rim27=smoothstep(.4,.94,radius27);
  vec3 bounce27=mix(vec3(.21,.217,.384),vec3(.536,.363,.235),amber27);
  rgb=col*bounce27*(.57+.25*N.y+.21*glint+.097*grain27(floor(P.xz*55.))+.134*rim27);
 }else if(k>.5){
  float crest27=exp(-abs(y-1.64-.22*sin(angle27*5.)));
  rgb=col*.41+vec3(.072,.137,.261)*crest27;
 }
`
