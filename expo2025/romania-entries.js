// 大窓とは別の二つの出入口と、館名左手のガラス戸。高さは既存の接地前の値。
import {edgeFrames} from './edge-frames.js'
export function romaniaEntries(meshes,light){
 eaves(meshes,light)
 romaniaLetters(meshes,light)
 const frame=[.044,.048,.055],glass=[.078,.098,.130]
 const faces=[
  [[-187.927063,66.504463,-.92249303,.38601374],[[142,147],[199,200]],0,.779,2.771,3.519,.653,2.883,4.47,6.832],
  [[-204.084671,73.146706,-.93054730,.36617172],[[0,5],[233,234]],.190,.740,2.732,3.291,.652,2.882,4.46,6.815],
  [[-181.158005,63.123863,-.38767816,-.92179479],[[136,137],[245,246]],0,0,2.10,2.10,.654,3.021,4.57,6.847]
 ].map(([pose,runs,l,a,b,r,y,h,v,t])=>({
  pose,runs,range:[l,r,y,t],glass,depth:.063,
  ribs(strip){
   const uprights=[[l,l+.116],...(a===l?[]:[[a-.073,a+.073],[b-.073,b+.073]]),[r-.116,r]]
   for(const [x,k]of uprights)strip(x,k,y,t,frame,.036)
   for(let j=1;j<uprights.length;j++){
    const x=uprights[j-1][1],k=uprights[j][0]
    strip(x,k,t-.158,t,frame)
    strip(x,k,v-.049,v+.049,frame)
    strip(x,k,h-.065,h+.065,frame)
    strip(x,k,y,y+.068,frame)
   }
   const center=(a+b)/2
   strip(center-.05,center+.05,y+.068,h-.065,frame,.015)
  }
 }))
 edgeFrames(meshes,light,'3-70-0','S21 三か所の出入口',70,faces)
}

// G68ZXoFAxGQ 29.52秒、資料/灯り/羅0.jpg。角からの位置は画像上の推定。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
function eaves(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-70-0')
 if(!m||m.geometry.index.count!==9618||meshes.some(o=>o.name==='S21 軒灯'))return
 const p=[],uv=[],ix=[],s=-.38767816,c=-.92179479
 const wash=[],wuv=[],wi=[]
 for(const side of [false,true]){
  const lamps=side?[1.96,4.67,7.36,10.07,12.77,15.47,18.17]:[.64,3.24,5.87,8.51,11.11,13.72,16.33,18.94,21.55,24.16,26.77]
  for(const x of lamps){
   function vertex(a,y,h,list){
    const u=side?28.008+h:x+a,d=side?.547-x-a:.55+h
    list.push(-181.158005+c*u+s*d,9.18+y+m.position.y,63.123863-s*u+c*d)
   }
   function face(points,lit){
    const k=p.length/3
    for(const v of points){vertex(...v,p);uv.push(lit,0)}
    ix.push(k,k+1,k+2,k,k+2,k+3)
   }
   for(const a of [-.095,.095])face([[a,0,0],[a,.09,0],[a,.09,.21],[a,0,.21]],0)
   face([[-.095,0,.21],[.095,0,.21],[.095,.09,.21],[-.095,.09,.21]],0)
   for(const y of [0,.09])face([[-.095,y,0],[.095,y,0],[.095,y,.21],[-.095,y,.21]],y===0?1:0)
   const k=wash.length/3
   for(const a of [-.82,.82])for(const y of [-2.17,.01]){
    vertex(a,y,.009,wash);wuv.push(a,-y)
   }
   wi.push(k,k+1,k+2,k+1,k+3,k+2)
  }
 }
 // 羅3・羅0。通路側の深い開口に縦の淡い縁と横積みの木部。開口幅は元のb70を保つ。
 function trim(...points){
  const k=p.length/3
  for(const [x,y,d,t]of points){
   p.push(-181.158005+c*x+s*d,y+m.position.y,63.123863-s*x+c*d)
   uv.push(t,y)
  }
  ix.push(k,k+1,k+2,k,k+2,k+3)
 }
 // 羅3。国旗外周の白い額。既存1820・1821面の外側だけに追加。
 for(const [l,r,b,t] of [[6.545,6.58,7.135,8.805],[8.98,9.015,7.135,8.805],
                           [6.58,8.98,7.135,7.17],[6.58,8.98,8.77,8.805]]){
  trim([l,b,.619,4],[r,b,.619,4],[r,t,.619,4],[l,t,.619,4])
  for(const h of [b,t])trim([l,h,.55,4],[r,h,.55,4],[r,h,.619,4],[l,h,.619,4])
 }
 for(const x of [12.19,14.665,17.14,19.615,22.09,24.565]){
  const a=x+.004,b=x+.246
  // 正面の上下を通す見切りと、左右の縦枠に回り込む折返し。
  for(const [u,v] of [[a,a+.017],[b,b-.017]]){
   trim([u,.655,.566,2],[v,.655,.566,2],[v,6.012,.566,2],[u,6.012,.566,2])
   trim([u,.655,.546,2],[u,.655,.566,2],[u,6.012,.566,2],[u,6.012,.546,2])
  }
  trim([a+.017,.655,.553,3],[b-.017,.655,.553,3],[b-.017,6.012,.553,3],[a+.017,6.012,.553,3])
  if(x>=24)continue
  const l=x+.25,r=x+2.475
  trim([l,6.015,.568,2],[r,6.015,.568,2],[r,6.052,.568,2],[l,6.052,.568,2])
  trim([l,6.015,.568,2],[r,6.015,.568,2],[r,6.015,.501,2],[l,6.015,.501,2])
 }
 function add(pos,u,index,glow,body){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  g.setIndex(index);g.computeVertexNormals()
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,
   transparent:glow,depthWrite:!glow,blending:glow?T.AdditiveBlending:T.NormalBlending,
   fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
     if(P.y<captureFloor)discard;
     float on=max(night,smoothstep(.15,.8,after));
     ${body}
    }`})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(g,mat)
  mesh.name=glow?'S21 木壁の照射':'S21 軒灯'
  mesh.userData.group=70
  meshes.push(mesh)
 }
 add(p,uv,ix,false,`
  if(U.x>3.5){
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));
   vec3 edge=vec3(.842,.831,.804)*(.75+.25*n.y);
   gl_FragColor=vec4(haze(edge*(1.-.48*on),P),1.);
   return;
  }
  if(U.x>1.5){
   // 見付けの半分弱に相当する目地間隔。距離に応じて面積平均へ寄せる。
   float h=U.y*9.;
   float aa=max(fwidth(h),.004);
   float groove=mix(1.-smoothstep(.024,.024+aa,abs(fract(h)-.5)),.048,smoothstep(.14,.68,aa));
   vec3 oak=vec3(.177,.136,.105)*(1.-.48*groove);
   vec3 trim=mix(vec3(.511,.472,.409),oak,step(2.5,U.x));
   gl_FragColor=vec4(haze(trim*(1.-.77*on),P),1.);
   return;
  }
  vec3 base=mix(vec3(.064),vec3(.42),U.x);
  gl_FragColor=vec4(haze(mix(base,vec3(.015)+vec3(2.,1.48,.73)*U.x,on),P),1.);`)
 add(wash,wuv,wi,true,`
  float t=max(U.y,0.);
  float a=abs(U.x)/(.115+.39*t);
  float gain=(1.-smoothstep(.23,1.,a))*exp(-1.95*t)*(1.-smoothstep(1.5,2.16,t));
  gl_FragColor=vec4(vec3(.97,.46,.132)*gain*on,1.);`)
}

// 羅0、G68ZXoFAxGQ 29.52秒。正面と食堂側の既設文字・旗の表面だけを取り分ける。
function romaniaLetters(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-70-0')
 if(!m||m.geometry.index.count!==9618||meshes.some(o=>o.name==='S21 館名両面'))return
 const {index,attributes:{position:p,uv,venue}}=m.geometry,I=index.array
 const P=[],U=[],V=[],drop=[]
 for(let k=0;k<I.length;k+=3){
  let side=0
  for(let i=k;i<k+3;i++){
   const j=I[i],x=p.getX(j)+181.158005,y=p.getY(j),z=p.getZ(j)-63.123863
   const d=-.38767816*x-.92179479*z,u=-.92179479*x+.38767816*z
   const which=y>7.1&&y<8.92?(d>.595?1:u>28.045?2:0):0
   if(!which||(side&&side!==which)){side=0;break}
   side=which
  }
  if(!side)continue
  drop.push(k)
  for(let i=k;i<k+3;i++){
   const j=I[i]
   P.push(p.getX(j),p.getY(j)+m.position.y,p.getZ(j))
   U.push(uv.getX(j),uv.getY(j));V.push(venue.getX(j))
  }
 }
 if(drop.length!==410)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.computeVertexNormals()
 const mat=light.material(0,m.material.uniforms.tex.value,undefined,false,true,70)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  vec2 delta=P.xz-vec2(-181.158005,63.123863);
  float panelU=dot(delta,vec2(-.92179479,.38767816));
  vec3 glow=vec3(1.37,1.34,1.22);
  if(panelU>6.55&&panelU<9.02){
   glow=panelU<7.378?vec3(.052,.16,1.37):(panelU<8.178?vec3(1.46,1.24,.032):vec3(1.43,.063,.046));
  }
  result=mix(result,glow,max(night,smoothstep(.15,.8,after)));
  if(any(isnan(result))`)
 const face=new T.Mesh(g,mat)
 face.userData.group=70;face.name='S21 館名両面'
 for(const k of drop)I[k+1]=I[k+2]=I[k]
 index.needsUpdate=true
 meshes.push(face)
}
