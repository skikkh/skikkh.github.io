// ドイツ館（17-0）と案内所（1-0）の、草の茂る丸い屋根。元は真上の空中写真を引き伸ばした面で、近くではにじんだ染みに見えた。
// 円の位置と高さは元の模型の頂点から。縁の淡い砂利、まだらな草、レストラン棟の外周の濃い植え込みの帯は、大阪市の2025年の空中写真と、
// 協会の360度実写 RL-in20（レストランの屋上に、腰ほどの草花が出る）、リングの上の RU-in26・RU-in27（丸い屋根は、苔のように低く乾いた草）の4種類から。1株ずつの位置と種類は写真で読めず、描画近似。
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
const f=v=>(+v).toFixed(3)
// [中心x, z, 高さ, 天窓の縁の半径, 屋根の半径]
const discs=[[160.7,-219.85,7.87,3.05,7.7],[156.1,-197.85,9.46,3.45,8.6],[169.7,-193.85,8.18,3.9,9.1],[153.2,-184.5,10.41,2.75,7.7],[164.65,-181.2,9.15,2.5,7.7],[190.23,-215.21,3.92,0,3.1]]
// レストラン棟: 天窓、淡い床、植え込みの帯。
const ring=[167.25,-230,3.66,6.1,8.3]
const noise=`
float cellRf(vec2 p){return fract(sin(dot(floor(p),vec2(41.31,289.17)))*4375.85);}
float softRf(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(cellRf(a),cellRf(a+vec2(1.,0.)),b.x),mix(cellRf(a+vec2(0.,1.)),cellRf(a+1.),b.x),b.y);}
`
const code=read+`
    if(mapped&&n.y>.8){
      ${[...discs,ring].map(([x,z,y,a,r],i)=>`if(abs(P.y-${f(y)})<.62&&distance(P.xz,vec2(${f(x)},${f(z)}))<${f(r+.35)}&&distance(P.xz,vec2(${f(x)},${f(z)}))>${f(i===6?2.9:a-.12)}){
        vec2 fromRf=P.xz-vec2(${f(x)},${f(z)});float farRf=length(fromRf),wideRf=max(fwidth(fromRf.x)+fwidth(fromRf.y),.001);
        float fineRf=1.-smoothstep(.02,.09,wideRf);
        vec3 stoneRf=vec3(.52,.51,.48)*(1.+fineRf*.34*(cellRf(P.xz*46.)-.5));
        float lushRf=softRf(P.xz*.62+${f(i*7.3)})*.6+softRf(P.xz*2.3)*.4;
        ${i===6?`float plantRf=smoothstep(${f(a-.03)},${f(a+.03)},farRf)*(1.-smoothstep(${f(r-.03)},${f(r+.03)},farRf));
        base=mix(vec3(.63,.60,.555)*(.97+.06*fineRf*cellRf(P.xz*90.)),mix(vec3(.17,.20,.095),vec3(.27,.29,.13),lushRf),plantRf);`
        :`float plantRf=smoothstep(${f(a+.22)},${f(a+.5)},farRf+${a?'.0':'9.'})*(1.-smoothstep(${f(r-.5)},${f(r-.32)},farRf));
        vec3 growRf=mix(vec3(.50,.465,.375),vec3(.33,.355,.185),smoothstep(.30,.66,lushRf));
        growRf=mix(growRf,vec3(.45,.33,.25),.5*step(.86,cellRf(P.xz*3.1)))*(.9+.2*softRf(P.xz*9.));
        base=mix(stoneRf,growRf,plantRf);`}
      }`).join('else ')}
      // レストランの上の棟の天窓は硝子（空中写真と RU-in26・RU-in27）。元の画像は白だった。
      if(P.y>8.4&&P.y<9.4&&distance(P.xz,vec2(160.63,-219.71))<3.)base=vec3(.232,.270,.301);
    }`
export function germanRoofs(meshes){
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material
  if(![1,17].includes(m.userData.group)||mat?.uniforms?.kind?.value!==0||mat.fragmentShader?.split(read).length!==2||mat.fragmentShader.includes('fromRf'))return
  mat.fragmentShader=mat.fragmentShader.replace('void main(',()=>noise+'void main(').replace(read,()=>code);mat.needsUpdate=true
 })
}
// 1株。細い葉を放射状に。tall は腰ほどの草花、低い方は乾いた屋根の短い草。根元が原点、半径1、高さ1。
function clump(tall){
 let s=tall?5519:7717
 const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const P=[],C=[],N=[],U=[],I=[]
 for(let i=0,n=tall?20:14;i<n;i++){
  const r=.62*Math.sqrt((i+.5)/n),a=i*2.399963+rand()*.7,t=a+(rand()-.5)*1.7,x=r*Math.cos(a),z=r*Math.sin(a),c=Math.cos(t),d=Math.sin(t)
  const h=.5+.5*rand(),bend=(tall?.35:.6)*(.5+rand()),w=tall?.075:.10,dry=rand(),b=P.length/3
  const add=(k,e,v)=>{
   P.push(x+c*bend*k*k-d*v*e,h*(k-.12*k*k),z+d*bend*k*k+c*v*e);N.push(.35*c*k,.93,.35*d*k);U.push(e,k)
   const q=tall?.55+.45*k:.78+.22*k,g=tall?[.30+.10*dry,.40+.08*dry,.17]:[.42+.16*dry,.43+.09*dry,.22+.06*dry]
   C.push(...g.map(o=>o*q))
  }
  add(0,-1,w);add(0,1,w);add(.55,-1,w*.8);add(.55,1,w*.8);add(1,0,0)
  I.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 return g
}
function spots(tall){
 let s=tall?911:1373
 const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),out=[],step=tall?.36:.36
 for(const [i,[x,z,y,a,r]]of(tall?[ring]:discs).entries()){
  for(let u=-r;u<r;u+=step)for(let v=-r;v<r;v+=step){
   const X=x+u+step*rand(),Z=z+v+step*rand(),R=Math.hypot(X-x,Z-z)
   if(R>r-(tall?.22:.42)||R<(tall?a+.2:a?a+.42:0))continue
   // 上に重なる、高い方の屋根の下には置かない。
   if([...discs,ring].some(([p,q,h,,l])=>h>y+.05&&Math.hypot(X-p,Z-q)<l+.35))continue
   if(!tall&&rand()<.18)continue
   const h=tall?.30+.38*rand():.035+.055*rand()
   out.push([X,y-.01,Z,h,tall?.24+.10*rand():.23+.09*rand(),rand()*6.283,.85+.3*rand()])
  }
 }
 return out
}
// 近景だけに足す。
export function germanRoofPlants(meshes,light){
 for(const tall of [false,true]){
  const list=spots(tall),mat=light.material(10,null,[1,1,1],true);mat.side=T.DoubleSide
  const m=new T.InstancedMesh(clump(tall),mat,list.length),M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color()
  list.forEach(([x,y,z,h,w,a,b],i)=>{
   m.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(up,a),new T.Vector3(w,h,w)));m.setColorAt(i,c.setRGB(b,b,b*.97))
  })
  m.name='ドイツ館 屋根の草';m.userData.group=17;m.computeBoundingSphere();meshes.push(m)
 }
}
for(const k of ['17','1'])shells.push([k,germanRoofs])
