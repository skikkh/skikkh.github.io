// 121、4-2前。06OC95880E 10×15cm標本、協会4月、岬町7・8月、RIETI 2026-02-26 p16〜19。
// 6基のVRと4面LED。表示は協会会期写真の一瞬の配光だけ。映像・人物を複写しない。
import * as T from './lib/three.module.min.js'
import {record,within} from './ext-l-ink.js'
const x0=102.579,z0=-250.93,c=-.987678,s=.1565
const cache=new WeakMap()
export function travelRoomBlocked(x,z){
 if(Math.abs(x-x0)>11||Math.abs(z-z0)>14)return false
 const u=(x-x0)*c-(z-z0)*s,d=(x-x0)*s+(z-z0)*c
 if(d<4.79||d>9.42||u< -5.61||u>3.12)return false
 // 右室は奥・左右にLED壁がある。左室は外殻と開口を残す。
 if(u< -2.43)return d<9.02&&(u< -4.72||u> -3.28||d<5.61)
 return u< -1.701||u>2.118||d<6.18
}
function lettering(){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=96
 const ctx=record(canvas)
 ctx.font='bold 78px sans-serif';ctx.textBaseline='middle'
 const names=['DIGITAL','TRAVEL','ZONE']
 const len=ctx.measureText(names.join('  ')).width
 ctx.scale(998/len,1)
 let x=9
 names.forEach((word,i)=>{
   ctx.fillStyle=i===1?'#a43441':'#254469'
   ctx.fillText(word,x,49)
   x+=ctx.measureText(word+'  ').width
 })
 return new T.CanvasTexture(canvas)
}
function build(light){
 const root=new T.Group()
 root.name='第16便121 デジタルトラベルゾーン'
 root.position.set(x0,0,z0);root.rotation.y=Math.atan2(s,c)
 const pos=[],uv=[],idx=[],rgb=[]
 function put(x,y,d,k,u=0,v=0){
   pos.push(x,y,d);uv.push(u,v);rgb.push(...k)
 }
 function connect(a,b,count){
   for(let i=0;i<count-1;i++)idx.push(a+i,b+i,a+i+1,b+i,b+i+1,a+i+1)
 }
 function plane(A,B,C,D,k,us=0,vs=0){
   const a=pos.length/3
   put(...A,k,us,0);put(...B,k,us+vs,0);put(...C,k,us,1);put(...D,k,us+vs,1)
   connect(a,a+2,2)
 }
 function tent(mid,width,height,depth,start,entry,lintel){
   let last=-1
   function rib(w,h,d,r,bulge,color){
     const a=pos.length/3
     function p(x,y){
       const full=Math.pow(Math.max(0,Math.min(1,y/.45)),.5)
       const k=Math.cos(2.8*x)*Math.sin(y*3.3)*.014
       put(mid+x*(1+full*k),y,d+bulge*(1-x*x/(w*w)),color)
     }
     for(let i=0;i<6;i++)p(-w,-.025+(h-r+.025)*i/6)
     for(let i=0;i<=6;i++){const t=i*Math.PI/12;p(-w+r-r*Math.cos(t),h-r+r*Math.sin(t))}
     for(let i=1;i<16;i++){const f=i/16;p((2*f-1)*(w-r),h+.041*Math.sin(f*Math.PI))}
     for(let i=6;i>=0;i--){const t=i*Math.PI/12;p(w-r+r*Math.cos(t),h-r+r*Math.sin(t))}
     for(let i=5;i>=0;i--)p(w,-.025+(h-r+.025)*i/6)
     if(last>=0)connect(last,a,pos.length/3-a)
     last=a
   }
   const milk=[.915,.91,.91],trim=[.76,.773,.793],inner=[.032,.033,.042]
   rib(entry,lintel,depth-.42,.065,.025,inner)
   rib(entry,lintel,depth-.135,.07,.062,inner)
   rib(entry+.044,lintel+.058,depth+.004,.103,.093,milk)
   rib(width-.133,height-.082,depth-.075,.191,.124,milk)
   rib(width-.052,height-.033,depth-.284,.21,.09,milk)
   for(let i=0;i<=8;i++){
     const f=i/8,bow=Math.sin(f*Math.PI)
     rib(width+.061*bow-.034,height+.027*bow,depth-.46+(start-depth+.46)*f,.225,0,milk)
   }
   rib(width-.15,height-.11,start-.155,.164,0,trim)
   rib(entry+.119,lintel+.135,start-.2,.125,0,inner)
   rib(entry+.119,lintel+.135,depth-.461,.083,0,inner)
 }
 tent(.201,2.727,3.094,9.214,5.18,2.119,2.618)
 tent(-3.973,1.46,2.145,8.776,5.38,.868,1.711)
 const black=[.026,.029,.043],cream=[.029,.028,.025]
 // 右、前面開口の奥。図で分かれる床からの下地分は発光させない。
 const l=-1.899,r=2.301,y=.238,t=2.638,b=5.98,f=8.38
 plane([l,y,b],[r,y,b],[l,t,b],[r,t,b],black,2,1)
 for(const x of [l,r]){
   plane([x,y,b],[x,y,f],[x,t,b],[x,t,f],black,4,1)
   plane([x,-.018,b],[x,-.018,f],[x,y,b],[x,y,f],black)
   plane([x,-.018,f],[x,-.018,8.96],[x,t,f],[x,t,8.96],black)
 }
 plane([l,t,b],[r,t,b],[l,t,f],[r,t,f],black,6,1)
 plane([l,-.018,b],[r,-.018,b],[l,y,b],[r,y,b],black)
 // 4月と岬町の斜め画像で画面右手前上の白い四角と中央の暗部のみ判別。
 for(const [lo,hi,y0,y1,dx,color] of [[7.69,8.105,2.094,2.499,.036,[.255,.255,.267]],[7.75,8.045,2.148,2.445,.04,[.045,.042,.041]]]){
   plane([r-dx,y0,lo],[r-dx,y0,hi],[r-dx,y1,lo],[r-dx,y1,hi],color)
   // 上下の小口も側面と同じ奥行で閉じる。
   if(dx<.04)for(const h of [y0,y1])plane([r-dx,h,lo],[r,h,lo],[r-dx,h,hi],[r,h,hi],color)
   if(dx<.04)for(const d of [lo,hi])plane([r-dx,y0,d],[r,y0,d],[r-dx,y1,d],[r,y1,d],color)
 }
 plane([l,-.018,5.08],[r,-.018,5.08],[l,2.79,5.08],[r,2.79,5.08],black)
 plane([-5.141,-.018,5.21],[-2.784,-.018,5.21],[-5.141,1.95,5.21],[-2.784,1.95,5.21],cream)
 // 4月の正面には見えず岬町と制作資料で読める会期後半の見付。
 const g=new T.BufferGeometry()
 for(const [k,v,n]of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x>1.5){
     float travelField=U.x<5.5?U.y:1.;
     float horizon=smoothstep(.267,.408,travelField);
     vec3 sky=mix(vec3(.026,.018,.038),vec3(.159,.114,.266),horizon);
     sky+=vec3(.098,.061,.042)*exp(-40.*pow(abs(travelField-.415),2.));
     if(U.x>3.5)sky*=.19;
     result=mix(sky,result,.68*power);
   }
   if(any(isnan(result))`)
 const shell=new T.Mesh(g,mat)
 shell.name='第16便121 LED室とVR室'
 root.add(shell)
 const words=lettering(),ink=light.material(10,words,[1,1,1])
 ink.fragmentShader=ink.fragmentShader.replace('if(any(isnan(result))','if(texture2D(tex,U).a<.45)discard;\n if(any(isnan(result))')
 within(ink,'tex',words.image)
 const face=new T.PlaneGeometry(3.9,.348,24,1)
 const v=face.attributes.position
 for(let i=0;i<v.count;i++){
   const a=v.getX(i),h=v.getY(i)
   v.setZ(i,9.339-.093*a*a/(2.163*2.163)-.156*(h+.174))
 }
 face.computeVertexNormals()
 const title=new T.Mesh(face,ink)
 title.position.set(.201,2.866,0)
 title.name='第16便121 入口上の英字'
 root.add(title)
 return root
}
export function travelRoom(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-4-0')
 if(!base)return
 if(!cache.has(light))cache.set(light,build(light))
 base.add(cache.get(light))
}
