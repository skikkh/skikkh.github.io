// 048・091は既設の立体看板をそのまま点灯。外壁と室内の演出を混同しない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {rims} from './dream-rims.js'
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
// リングからの dtj7zN325ro 139.50–157.54秒。視点内に入ってから再生、周期は不明。
// 前7個が軒下の色、後8個が上階4×2領域の光。作品の映像や文字は収録しない。
const samples=[[0.0,[78,88,252],[131,93,245],[251,52,250],[191,83,253],[190,82,254],[197,66,254],[124,72,251],[141,120,57],[162,137,69],[151,126,68],[155,136,117],[163,143,69],[150,126,67],[162,137,80],[149,119,77]],[4.52,[197,251,142],[61,249,143],[8,170,254],[11,245,218],[8,220,253],[4,191,254],[8,237,112],[167,149,51],[164,142,53],[148,122,59],[147,132,115],[141,124,60],[151,128,63],[145,121,72],[134,110,74]],[9.04,[233,52,235],[234,34,127],[251,170,120],[235,46,45],[235,94,74],[239,144,97],[208,28,37],[152,152,128],[161,164,155],[153,161,167],[154,168,188],[157,161,157],[167,169,156],[160,159,151],[155,161,172]],[13.53,[19,117,240],[45,90,236],[157,78,251],[65,74,244],[83,72,242],[93,63,213],[53,60,189],[162,152,138],[165,162,160],[158,157,160],[163,165,176],[164,158,156],[174,165,154],[171,158,136],[161,159,163]],[18.04,[204,136,77],[233,181,101],[6,226,171],[203,229,111],[45,212,73],[9,178,54],[144,124,39],[153,141,123],[159,154,149],[151,150,153],[164,166,180],[160,149,145],[168,155,141],[154,137,109],[159,156,158]]]
function belgium(m,mat,light){
 const colours=Array.from({length:15},()=>new T.Vector3())
 mat.uniforms.belgiumRGB={value:colours}
 let start,previous
 const before=m.onBeforeRender
 m.onBeforeRender=function(...args){
  before.apply(this,args)
  if(light.uniforms.night.value<.25){start=undefined;return}
  const t=light.uniforms.time.value
  if(start==null||t<start)start=t
  const elapsed=Math.min(t-start,samples[samples.length-1][0])
  if(previous===elapsed)return
  previous=elapsed
  let i=1
  while(i<samples.length-1&&samples[i][0]<elapsed)i++
  const a=samples[i-1],b=samples[i],u=(elapsed-a[0])/(b[0]-a[0])
  for(let k=0;k<colours.length;k++){
   const row=a[k+1],end=b[k+1]
   for(let j=0;j<3;j++){
    const x=(row[j]+(end[j]-row[j])*u)/255
    colours[k].setComponent(j,x*x)
   }
  }
  mat.uniformsNeedUpdate=true
 }
 mat.fragmentShader='uniform vec3 belgiumRGB[15];\n'+mat.fragmentShader.replace(wash,wash+`
        if(building==30.){
          vec2 rel=P.xz-vec2(-269.65168,-109.10539);
          float u=dot(rel,vec2(-.28645636,.95809329));
          float d=dot(rel,vec2(-.95809329,-.28645636));
          float y=P.y;
          float bottom=3.224+clamp(u+8.369,0.,25.108)*.04886;
          if(u> -8.38&&u<19.62&&y>bottom-.01&&y<bottom+6.78&&abs(d)<.012){
            float slot=clamp((u+8.37)*.143-.5,0.,3.);
            int j=min(int(slot),2);
            float w=slot-float(j);
            vec3 top=mix(belgiumRGB[7+j],belgiumRGB[8+j],w);
            vec3 foot=mix(belgiumRGB[11+j],belgiumRGB[12+j],w);
            fixtures=mix(foot,top,smoothstep(.9,5.9,y-bottom))*(.758+1.036*base);
          }else if(d>.009&&d<.057&&u>13.41&&u<18.79&&y>8.42&&y<9.58){
            fixtures=vec3(1.82,1.94,2.18)*(.41+.59*abs(dot(n.xz,vec2(-.958093,-.286456))));
          }else if(abs(d+1.931)<.2&&u> -2.21&&u<22.5&&y> .15&&y<bottom){
            vec3 cone=vec3(0.);
            float width=.29+.39*y;
            for(int j=0;j<7;j++){
              float bx=j<5?float(j)*3.1:(j==5?17.82:21.33);
              float dx=(u-bx)/width;
              cone+=belgiumRGB[j]*exp(-dx*dx);
            }
            cone*=.8+.6*exp(-y);
            float edge=min(abs(u-17.29),min(abs(u-12.5),abs(u-16.62)));
            fixtures=base*(.065+cone*1.45+vec3(1.43,1.,.57)*exp(-edge*3.4-y*.59));
          }
        }`)
}
function shellEdges(meshes,light){
 const geo=new T.BufferGeometry(),p=[],uv=[],idx=[]
 // 写真で重なりの確認できる弧の端のみ。奥側は元の殻に入れて開放端を作らない。
 for(let j=0;j<=6;j++){
  const x=(j-3)*.0385,y=.134-Math.sqrt(.134*.134-x*x)
  for(const [dy,d,t]of [[.046,-.014,0],[0,.014,1],[-.009,-.014,2]]){
   p.push(x,y+dy,d);uv.push(j/6,t)
  }
  if(j)for(let a=3*j-3;a<3*j-1;a++)idx.push(a,a+1,a+3,a+1,a+4,a+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms},side:T.DoubleSide,
  vertexShader:vert.replace('world=instanceMatrix*world;',`
    world.z-=.04*smoothstep(7.,15.,distance(cameraPosition,instanceMatrix[3].xyz));
    world=instanceMatrix*world;`),
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   float sky=.45+.55*sat(dot(normalize(toolNormal),sun));
   float line=smoothstep(.66,1.,U.y);
   vec3 day=mix(vec3(.459,.068,.083)*sky,vec3(.188,.032,.038),line);
   float cap=smoothstep(7.8,13.4,P.y);
   vec3 glint=mix(vec3(.72,.055,.018),vec3(1.7,1.03,.55),cap);
   vec3 lit=mix(vec3(.144,.006,.004),glint,line);
   gl_FragColor=vec4(haze(mix(day,lit,max(night,after)),P),1.);
  }`})
 const data=atob(rims),u=i=>data.charCodeAt(i)+256*data.charCodeAt(i+1)
 const strips=new T.InstancedMesh(geo,mat,data.length/5)
 const matrix=new T.Matrix4(),tilt=new T.Matrix4()
 for(let i=0;i<data.length;i+=5){
  const a=u(i)*.0001-3.1,b=u(i+2)*.0001-.8,r=9.18+data.charCodeAt(i+4)*.001
  matrix.makeRotationY(a).multiply(tilt.makeRotationX(-b))
  const v=matrix.elements
  matrix.setPosition(-288.131+v[8]*r,7.705+v[9]*r,-5.126+v[10]*r)
  strips.setMatrixAt(i/5,matrix)
 }
 strips.name='第14便 091 円盤の重なり'
 strips.userData.group=76
 strips.onBeforeRender=(_,scene,camera)=>{
  const eye=camera.position
  geo.setDrawRange(0,Math.hypot(eye.x+288.131,eye.y-7.705,eye.z+5.126)<24.7?idx.length:0)
 }
 meshes.push(strips)
}
export function facadeLamps(key,meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-'+key+'-0')
 const mat=m?.material
 if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(wash)||mat.userData.facadeLamps)return
 mat.userData.facadeLamps=true
 if(key==='40')belgium(m,mat,light)
 if(key==='76'){
  // 既存立体の文字380面と文字・外周980面だけを発光。外殻の赤い反射に閾値判定をかけない。
  const {index,attributes}=m.geometry
  const flag=attributes.onShell
  if(index.count!==77264*3||!flag)return
  for(const [a,b] of [[4958,5338],[12926,13906]]){
   for(let i=3*a;i<3*b;i++)flag.array[index.array[i]]=2
  }
  flag.needsUpdate=true
  mat.vertexShader=mat.vertexShader.replace('onShell*float(shellMode)','(onShell>1.5?.25:onShell*float(shellMode))')
  mat.fragmentShader=mat.fragmentShader.replace(wash,wash+`
        if(building==32.){
          vec3 rel=P-vec3(-288.131,7.705,-5.126);
          vec3 axis=normalize(rel);
          if(emitter>.2&&emitter<.3){
            fixtures=vec3(1.82,1.73,1.61)*(.57+.43*abs(dot(axis,n)));
          }else if(emitter>.5){
            float cap=smoothstep(.08,.6,axis.y);
            float nearRim=1.-smoothstep(8.,15.,dist);
            fixtures*=vec3(.78,.55,.4)*(1.-.62*nearRim*cap);
            fixtures+=vec3(.046,.002,.001)*(1.-cap);
          }
        }`)
  // dtj7zN325ro 247.53・252.07・256.55秒。リング正面で上部の輝点が増す9.02秒。
  // 文字の明るさは変調せず、未観測のループは入れない。
  const amp=mat.uniforms.sphereGain={value:.19316}
  mat.fragmentShader='uniform float sphereGain;\n'+mat.fragmentShader.replace(
    'glint=mix(glint,.22125,blur);',
    'glint=mix(glint,.22125,blur)*mix(1.,sphereGain,smoothstep(.28,.58,radial.y));')
  let start
  const before=m.onBeforeRender
  m.onBeforeRender=function(...args){
   before.apply(this,args)
   if(light.uniforms.night.value<.25){start=undefined;return}
   const t=light.uniforms.time.value
   if(start==null||t<start)start=t
   const age=Math.min(t-start,9.02)
   const level=age<4.54?.514+1.541*age/4.54:2.055+.606*(age-4.54)/4.48
   if(amp.value!==level/2.661){amp.value=level/2.661;mat.uniformsNeedUpdate=true}
  }
  shellEdges(meshes,light)
 }
 mat.needsUpdate=true
}
