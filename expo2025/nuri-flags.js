// 014 C09「夜の地球」。看板の短辺側のみ。写真の複写を使わず二色の大漁旗を作図する。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

const stock=new WeakMap()
function pattern(){
 const c=document.createElement('canvas')
 c.width=512;c.height=384
 const g=c.getContext('2d')
 for(const red of [0,1]){
   g.save()
   g.translate(256*red,0)
   g.beginPath();g.rect(0,0,256,384);g.clip()
   g.fillStyle=red?'#fff4df':'#d94182';g.fillRect(0,0,256,384)
   if(red){
     g.fillStyle='#ecb432'
     for(let i=0;i<18;i++){
       const a=i*Math.PI/9
       g.beginPath();g.moveTo(85,168);g.arc(85,168,390,a,a+.172);g.fill()
     }
     g.fillStyle='#d35c49';g.beginPath();g.ellipse(91,179,135,67,.39,0,Math.PI*2);g.fill()
     g.strokeStyle='#fef5dd';g.lineWidth=5
     g.beginPath();g.arc(171,181,11,0,Math.PI*2);g.stroke()
     for(let y=140;y<=200;y+=15)for(let x=53;x<=126;x+=19){
       g.beginPath();g.arc(x,y,8,-.98,.98);g.stroke()
     }
   }
   for(let i=0;i<2;i++){
     g.save()
     if(i){g.translate(256,384);g.rotate(Math.PI)}
     g.lineJoin='round';g.lineCap='round'
     g.strokeStyle='#fff5eb';g.lineWidth=11
     g.fillStyle=i?'#219fc1':'#32558b'
     g.beginPath();g.moveTo(0,65);g.lineTo(22,102);g.lineTo(22,214)
     g.bezierCurveTo(40,169,61,185,62,229);g.lineTo(68,285)
     g.bezierCurveTo(89,266,102,285,106,320);g.lineTo(171,384);g.lineTo(0,384);g.closePath();g.stroke();g.fill()
     if(!i){
       g.lineWidth=5
       for(let k=0;k<4;k++){
         g.beginPath();g.moveTo(-4,241+29*k);g.quadraticCurveTo(19,324+21*k,138-22*k,387);g.stroke()
       }
     }
     g.restore()
   }
   // UDWLTqTAXZ0 16.17秒。桃地の大字のみ。細字の屋号は判読保留。
   g.font='900 132px serif';g.textAlign='center';g.lineJoin='round'
   if(!red){
     for(const [s,x,y]of [['大',130,130],['漁',141,307]]){
       g.strokeStyle='#762444';g.lineWidth=13;g.strokeText(s,x,y)
       g.fillStyle=g.strokeStyle='#ffdf33';g.lineWidth=4;g.strokeText(s,x,y);g.fillText(s,x,y)
     }
   }
   g.restore()
 }
 const t=new T.CanvasTexture(c);t.anisotropy=2
 return t
}
const check='if(any(isnan(result))'
// li8Mvd7u5G4 193.75・196.60秒。看板前の白い照り返し。地表と通行のデータは読取のみ。
function wash(root,light,ground){
 const g=new T.PlaneGeometry(17.4,6.3,18,7)
 g.rotateX(-Math.PI/2).translate(8.175,0,-40.23)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const y=ground(24.303709+.97171229*x-.23616767*z,-200.0357+.23616767*x+.97171229*z)
   if(!Number.isFinite(y)||Math.abs(y)>.13)return
   p.setY(i,y+.006)
 }
 const {night,after,captureFloor,grain}=light.uniforms
 const mat=new T.ShaderMaterial({
   uniforms:{night,after,captureFloor,grain},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
    varying vec2 q,w;
    void main(){
      vec4 v=modelMatrix*vec4(position,1.);
      q=position.xz;
      w=v.xz;
      gl_Position=projectionMatrix*viewMatrix*v;
    }`,
   fragmentShader:`
    varying vec2 q,w;
    uniform float night,after,captureFloor;
    uniform sampler2D grain;
    void main(){
      if(captureFloor>.002)discard;
      float strength=max(night,smoothstep(.2,.8,after))*(1.-smoothstep(46.,95.,distance(w,cameraPosition.xz)));
      vec2 d=vec2(abs(q.x-8.175),-37.09-q.y);
      float area=1.-smoothstep(5.1,8.69,d.x);
      area*=smoothstep(0.,1.75,d.y)*(1.-smoothstep(2.65,6.26,d.y));
      float s=min(min(abs(q.x-12.575),abs(q.x-9.99)),abs(q.x-7.525));
      float loss=.91+.09*texture2D(grain,w*2.3).r;
      gl_FragColor=vec4(vec3(.482,.465,.439)*strength*area*loss*(.92+.08*exp(-s*s)),1.);
    }`})
 const mesh=new T.Mesh(g,mat)
 mesh.name='第16便014 白灯の照り返し'
 mesh.renderOrder=-8
 root.add(mesh)
}
function build(light,ground){
 const root=new T.Group()
 root.name='第16便014 短辺'
 root.position.set(24.303709,0,-200.0357)
 root.rotation.y=-Math.atan2(.23616767,.97171229)
 const pos=[],uv=[],ind=[],later=[]
 function hang(u,y,width,h,variant,shift0,shift1,tilt){
   const base=pos.length/3
   // 布の上辺を固定。下端のずれは正面へ射影した実測値。しわと風下の奥行は近似。
   for(let j=0;j<=9;j++)for(let i=0;i<=6;i++){
     const a=i/6,b=j/9
     const edge=.5-a
     const fold=.032*Math.sin(2*Math.PI*a+u)+.019*Math.sin(4*Math.PI*a-2*b)
     const depth=tilt+.09*edge
     const deflect=b*(.7+.3*b)
     const point=shift=>[u+edge*width+shift*deflect,y+(b===0?.009:0)-b*Math.sqrt(h*h-shift*shift-depth*depth),-37.155-deflect*depth+fold*Math.min(1,b*6)]
     pos.push(...point(shift0));later.push(...point(shift1));uv.push((variant+.018+a*.964)*.5,1-b)
     if(i<6&&j<9){
       const k=base+7*j+i
       ind.push(k,k+7,k+1,k+7,k+8,k+1)
     }
   }
 }
 // 上端を横材の中へ9mm寄せて折れを固定。下段2時点の裾の位置は変えない。
 // 奥行方向の風量は計測できないため、上2段は撮影時の折れを保持。
 const above=[15.41,4.72,3.45,2.2,.95]
 for(const [row,y]of [[0,7.036],[1,5.103]]){
   above.forEach((u,i)=>{
     const shift=row?[0,-.08,.31,0,.22][i]:[.22,-.07,.32,.04,-.09][i]
     const depth=row?[.11,.1,.73,.1,.29][i]:[.51,.12,.94,.23,.57][i]
     hang(u,y,i?1.14:1.24,1.825,(Math.max(0,i-1)+row)%2,shift,shift,depth)
   })
 }
 const down=[15.43,13.97,12.58,11.22,9.94,8.58,7.34,6.05,4.76,3.45,2.16,.92]
 const a=[0,-.048,-.271,-.26,-.247,0,-.126,-.288,-.052,.023,-.137,-.131]
 const b=[0,.031,-.34,-.098,-.196,0,.171,-.195,.072,.254,.091,.226]
 down.forEach((u,i)=>hang(u,3.195,i<4?1.192:1.131,1.79,i%2,a[i],b[i],i===0?.64:.19))
 const g=new T.BufferGeometry()
 for(const [key,v,s]of [['position',pos,3],['uv',uv,2],['nuriEnd',later,3]])g.setAttribute(key,new T.Float32BufferAttribute(v,s))
 g.setIndex(ind);g.computeVertexNormals()
 const paint=light.material(10,pattern(),[1,1,1])
 const cue=paint.uniforms.nuriTime={value:0}
 paint.vertexShader='attribute vec3 nuriEnd;uniform float nuriTime;\n'+paint.vertexShader.replace('vec4(position,1.)','vec4(mix(position,nuriEnd,nuriTime),1.)')
 paint.fragmentShader=paint.fragmentShader.replace(check,`
  float nuriFrame=.8+.2*abs(dot(view,n));
  vec3 ink=texture2D(tex,U).rgb;
  ink=mix(ink,vec3(dot(ink,vec3(.26,.57,.17))),.19+.072*power);
  ink+=vec3(.04,.034,.025)*power;
  float foldLight=.73+.27*abs(dot(n,normalize(vec3(.42,.48,-.77))));
  result=mix(result,ink*foldLight*(.71+.27*power)*nuriFrame,.68+.32*power);
  `+check)
 const flags=new T.Mesh(g,paint)
 let start=null
 flags.onBeforeRender=(renderer,scene,cam)=>{
   if(!light.uniforms.night.value){cue.value=0;return}
   const {x,y,z}=cam.position
   if(start===null&&(x-41.0)**2+(z+234.1)**2+(y-3.3)**2<=36*36)start=light.uniforms.time.value
   if(start!==null)cue.value=Math.max(0,Math.min(1,(light.uniforms.time.value-start)/2.85))
 }
 flags.name='第16便014 大漁旗22枚'
 root.add(flags)
 const lamp=light.material(10,null,[1,1,1])
 lamp.fragmentShader=lamp.fragmentShader.replace(check,'if(col.r>.68)result+=vec3(3.26,3.6,4.05)*power;\n  '+check)
 const box=batch(root,lamp)
 // 看板の上下端。実測した枠の内周と面板の段差。
 for(const y of [3.684,7.039])box(9.969,y,-37.098,8.876,.022,.032,0x44434a)
 for(const u of [12.575,9.99,7.525]){
   box(u,7.27,-37.068,.047,.245,.063,0x282936)
   box(u,7.393,-37.447,.051,.054,.81,0x24252c)
   box(u,7.397,-37.851,.307,.13,.203,0x404044,0,-.38)
   box(u,7.328,-37.822,.261,.021,.167,0xe8e8da,0,-.38)
 }
 for(const y of [3.235,5.138,7.071]){
   for(const [x,width]of y<4?[[8.174,16.29]]:[[15.37,1.81],[2.737,5.31]])box(x,y,-37.134,width,.071,.074,0x24242a)
 }
 box.add().name='第16便014 看板上の白灯と幕の横材'
 wash(root,light,ground)
 return root
}
export function nuriFlags(meshes,light,ground){
 const m=meshes.find(q=>q.userData.label==='3-6-0')
 if(!m)return
 if(!stock.has(light))stock.set(light,build(light,ground))
 m.add(stock.get(light))
 // 既存の看板に上からの白色の配光を重ねる。外壁全体や隣の別棟へ回り込ませない。
 const mat=m.material
 if(!mat.fragmentShader.includes('nuriFrame')){
   mat.fragmentShader=mat.fragmentShader.replace(check,`
  if(P.y>3.66&&P.y<7.07){
    vec2 nuriFrame=P.xz-vec2(24.303709,-200.0357);
    float u=dot(nuriFrame,vec2(.97171229,.23616767));
    float front=dot(nuriFrame,vec2(-.23616767,.97171229));
    if(abs(front+37.083)<.053&&u>5.52&&u<14.4){
      float r=min(min(abs(u-12.575),abs(u-9.99)),abs(u-7.525));
      float y=7.04-P.y;
      float gloss=exp(-2.4*r*r-.96*y*y);
      result=mix(mix(result,base*.82,.54),base*(1.184+.204*gloss)+vec3(.069+.642*gloss),power);
    }
  }
  `+check)
   mat.needsUpdate=true
 }
}
