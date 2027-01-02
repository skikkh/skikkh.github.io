// パソナ館の西の道路と池の間の、白っぽい砂利の道と、その西の茂みの地面、道路ぎわの草地。元は薄い緑のぼかしだった。
// 形は大阪市の2025年の空中写真（1画素約0.4m）。道路側が緑で砂利道が白っぽいことはS04が公式VRのリングの上（RU-out30）でも確かめている。立ち入れない所。
// 縁の細かな出入りは描画近似。草と低木の株はS04（ext-west-scrub.js）が置く。
import * as T from './lib/three.module.min.js'
const pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[2*i],a[2*i+1]])
// 西の茂みとの縁、道路ぎわの縁、茂みの西の端。同じ番号どうしが向かい合う。
const west=pairs([-438.6,-144.4,-440.5,-136,-446.5,-127,-452,-117,-457.5,-107,-460,-98,-464.5,-90,-468,-80,-471.6,-69,-473.6,-64.6])
const east=pairs([-433,-143.2,-428.6,-137.5,-428.2,-130,-433.2,-120.5,-438.6,-110,-443.8,-100.5,-449,-90.6,-454.6,-80,-459.6,-70,-464.4,-60.6])
const back=pairs([-469.5,-148.6,-471.4,-138,-473.2,-127,-475.2,-117,-477.4,-107,-479,-98,-478.6,-90,-477.4,-80,-475.4,-69,-474,-65])
export const verge={west,east,back}
// 砂利の上の草地
export const lawns=[pairs([-436.2,-137.6,-433.4,-138.4,-431,-136.6,-430.8,-131,-433.6,-128.8,-436.4,-129.4]),pairs([-441.8,-119.4,-436.6,-119.8,-435.6,-117.6,-439.4,-111.8,-443.6,-111.2,-444.2,-113.2]),pairs([-445.6,-109.6,-440.8,-110.4,-440.2,-107,-443.6,-101.6,-445,-103.4]),pairs([-458.8,-78.6,-455.4,-80.2,-454.8,-77.6,-458,-71,-460.2,-69.6,-460.6,-72.6])]
const GRAVEL=[142,143,137],EDGE=[122,121,109],SCRUB=[56,70,46],DRY=[92,84,62],GRASS=[68,81,55]
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
// 折れ線を約1.6mごとに割り、縁を不ぞろいにする。
function rough(line,n,wave,seed){
 const out=[]
 for(let i=0;i+1<line.length;i++)for(let k=0;k<n;k++){
  const t=k/n,a=line[i],b=line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),j=i*n+k,w=(hash(j,seed)-.5)*2*wave+(hash(j>>2,seed+5)-.5)*wave
  out.push([a[0]+(b[0]-a[0])*t-(b[1]-a[1])/l*w,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/l*w])
 }
 out.push(line[line.length-1]);return out
}
export function vergeMesh(){
 const pos=[],col=[],index=[]
 const put=(p,y,c)=>{pos.push(p[0],y,p[1]);col.push(...c.map(v=>v/255));return pos.length/3-1}
 const tri=(a,b,c)=>{const s=(pos[3*b]-pos[3*a])*(pos[3*c+2]-pos[3*a+2])-(pos[3*b+2]-pos[3*a+2])*(pos[3*c]-pos[3*a]);if(Math.abs(s)>1e-6)index.push(a,...(s>0?[c,b]:[b,c]))}
 const band=(A,B,y,tones)=>{
  let last
  A.forEach((a,i)=>{const b=B[i],row=tones.map(([t,c])=>put([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],y,typeof c==='function'?c(i):c));if(last)for(let j=0;j+1<row.length;j++){tri(last[j],row[j],row[j+1]);tri(last[j],row[j+1],last[j+1])}last=row})
 }
 const w=rough(west,7,.32,1),e=rough(east,7,.12,2),b=rough(back,7,0,3)
 band(b,w,.014,[[0,DRY],[.35,i=>i<24?DRY:SCRUB],[.62,SCRUB],[1,SCRUB]])
 // 南の端は、既にある砂利の道の明るさへつなぐ。空中写真でも南ほど白い（173→191）。
 const pale=i=>GRAVEL.map(v=>v*(1+.05*Math.max(0,(i-42)/(w.length-1-42))))
 band(w,e,.016,[[0,EDGE],[.07,pale],[.86,pale],[.94,EDGE],[1,GRASS]])
 for(const p of lawns){
  const q=[...p,p[0]],r=rough(q,4,.22,7).slice(0,-1),cx=p.reduce((s,v)=>s+v[0],0)/p.length,cz=p.reduce((s,v)=>s+v[1],0)/p.length
  const outer=r.map(v=>put(v,.019,EDGE)),inner=r.map(v=>put([cx+(v[0]-cx)*.68,cz+(v[1]-cz)*.68],.019,GRASS)),c=put([cx,cz],.019,GRASS)
  r.forEach((_,i)=>{const j=(i+1)%r.length;tri(outer[i],outer[j],inner[j]);tri(outer[i],inner[j],inner[i]);tri(inner[i],inner[j],c)})
 }
 return {pos,col,index}
}
export function westVerge(scene,light){
 const {pos,col,index}=vergeMesh(),g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals()
 const m=light.material(17,null,[1,1,1],true)
 // 砂利は車の通った筋と細かな石のむら、草の所は葉のかたまりのむら。
 m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  {float stone=smoothstep(.30,.42,col.b);
   vec2 q=mat2(.83,.557,-.557,.83)*P.xz,r=vec2(dot(P.xz,vec2(.46,-.888)),dot(P.xz,vec2(.888,.46)));
   float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
   float broad=texture2D(grain,q*.061).g+texture2D(grain,vec2(r.x*.013,r.y*.16)).r-1.;
   float fine=(texture2D(grain,P.xz*.83).r-.5)*(1.-smoothstep(.08,.5,pix));
   base*=1.+mix(.55,.26,stone)*clamp(broad,-.6,.6)+mix(.40,.22,stone)*fine;}`)
 if(!m.fragmentShader.includes('float stone='))throw Error('砂利のむらの差し込み先がありません')
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6
 const mesh=new T.Mesh(g,m);mesh.name='道路と池の間の砂利の道と草地';scene.add(mesh)
}
