import {record,follow} from './ext-l-ink.js'
import {signLetters} from './ext-l-vertiport.js'
// 027の見学通路。246-0の立体文字、246-1の管理用の門。駐機面の白文字は既設。
import * as T from './lib/three.module.min.js'
import {buildPart} from './wind-forms.js'
import {fixedPrint} from './static-memory.js'
const cache=new WeakMap()
const steel=0x60676f,rail=0x464d55,join=0x343a45,base=0xa9a7a7
const wall=u=>1.956+.00096*u

// 立体文字。形は ext-l-vertiport.js（写真のほぼ正面の看板から起こした輪郭）。表示は正面から左へuが増える。
function letters(p){
 const color=0xf7f7f9
 for(const [sets,depth]of signLetters())for(const set of sets){
  const scale=ring=>ring.map(([a,b])=>new T.Vector2(-9.529+(a-22.8)*.00222,1.495-(b-53.3)*.00222))
  const [front,...holes]=set.map(scale),all=[...front,...holes.flat()]
  const q=(p,s=1)=>[p.x,2.229+s*depth,p.y]
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(front,holes)){
   p.polygon([q(all[a]),q(all[b]),q(all[c])],color)
   p.polygon([q(all[c],0),q(all[b],0),q(all[a],0)],base)
  }
  for(const ring of [front,...holes])for(let j=0;j<ring.length;j++){
   const a=ring[j],b=ring[(j+1)%ring.length]
   p.polygon([q(a),q(b),q(b,0),q(a,0)],0xa6a6af)
  }
 }
}

function print(map){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=512
 const a=record(sheet)
 a.fillStyle='#fff';a.fillRect(0,0,1024,512)
 function text(s,x,y,size,w,col){
  a.fillStyle=col;a.textAlign='center';a.textBaseline='middle'
  a.font='bold '+size+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
  a.fillText(s,x,y,w)
 }
 // 247-1 と249-2の黄板。左右に赤い上向き矢印。
 a.fillStyle='#f5c711';a.fillRect(4,4,504,252)
 a.fillStyle='#171514';a.fillRect(4,4,504,80)
 text('! 注意 CAUTION !',256,45,48,457,'#fadd51')
 text('有刺鉄線',256,143,72,286,'#a71d15')
 text('Do Not Touch',256,216,41,283,'#8e2019')
 for(const x of [56,454]){
  a.fillStyle='#be1916'
  a.beginPath()
  for(const [i,j] of [[0,107],[36,149],[20,149],[20,208],[-20,208],[-20,149],[-36,149]])a.lineTo(x+i,j)
  a.closePath();a.fill()
 }
 // Kaze-01と02。読めた表題だけを組む。本文は公式の360度写真（247、1面4096画素）でも読めないため置かない。
 function fit(s,x,y,w,h,col){
  a.save();a.textBaseline='alphabetic';a.textAlign='left';a.fillStyle=col
  a.font='700 64px Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
  const m=a.measureText(s)
  a.translate(x,y);a.scale(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  a.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);a.restore()
 }

 fit('立',585,30,78,43,'#ad2039')
 fit('入',681,30,78,43,'#ad2039')
 fit('禁',777,30,78,43,'#ad2039')
 fit('止',873,30,78,43,'#ad2039')
 fit('NO ENTRY',588,133,357,35,'#ae1936')
 // 見学側から見て右上がりの航空機、四隅の青い帯と二本の横線。
 a.save();a.translate(9,269)
 a.fillStyle='#122f72'
 for(const dir of [-1,1]){
  a.save();a.translate(121.5,0);a.scale(dir,1)
  a.fill(new Path2D('M16 48L87 6H112V23L84 48ZM16 113L85 159H112V140L83 113Z'))
  a.restore()
 }
 for(const y of [48,99])a.fillRect(7,y,229,15)
 a.fillStyle='#283455'
 a.fill(new Path2D('M103 30L111 30L117 28L108 20L111 19L126 25L137 21Q145 19 144 23L116 34L108 34Z'))
 a.fillRect(108,37,29,1.6)
 a.restore()
 fit('火',55,340,30,23,'#a02c3e')
 fit('気',95,340,30,23,'#a02c3e')
 fit('厳',135,340,30,23,'#a02c3e')
 fit('禁',175,340,30,23,'#a02c3e')
 fit('禁',335,277,19,20,'#57313e')
 fit('止',358,277,19,20,'#57313e')
 fit('行',381,277,19,20,'#57313e')
 fit('為',404,277,19,20,'#57313e')
 fit('Notice',596,277,70,17,'#292534')
 map.image=sheet;fixedPrint(map);map.needsUpdate=true
}

// 網目の周期を画面で積分し、斜めや遠方は線幅の平均へ滑らかに落とす。
// 網面で日差しを全面遮蔽しない。支柱・基礎・掲示・箱の影は通常どおり。
function makeWire(light,shape,uv){
 const xyz=[],attr=[]
 for(const [frame,x0,x1,z0,z1,a,b,line] of shape){
  for(const [s,h,y]of [[x0,z0,a],[x1,z0,a],[x1,z1,b],[x0,z0,a],[x1,z1,b],[x0,z1,b]]){
   const [u,v]=frame(s,y)
   xyz.push(-579.94689+.83082827*u-.55652887*v,h,-680.955632+.55652887*u+.83082827*v)
   attr.push(s,h,line)
  }
 }
 return wirePanel(light,xyz,attr,'027 見学通路の金網と上の三線')
}
// 位置と網の実寸座標だけを受け取る。外周路でも同じ遠景の線幅処理を使う。
export function wirePanel(light,xyz,attr,label){
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(attr,3))
 geom.computeBoundingSphere()
 const mat=new T.ShaderMaterial({uniforms:{night:light.uniforms.night,after:light.uniforms.after},
 transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
 vertexShader:`varying vec3 q;varying float meter;attribute vec3 color;
 void main(){q=color;meter=distance(cameraPosition,position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float night,after;varying vec3 q;varying float meter;
 float thin(float p,float k){
   float n=abs(fract(p+.5)-.5),a=max(fwidth(p),.0001);
   float e=max(0.,min(n+a*.5,k*.5)-max(n-a*.5,-k*.5))/a;
   return mix(e,k,smoothstep(.36,.89,a));
 }
 void main(){
   float f=thin(q.x*20.,.078);
   float g=thin((q.y-.164)*6.69,.031);
   float b=thin((q.y-1.997)*6.65,.022);
   float spike=thin(q.x*8.05,.115)*thin((q.y-1.997)*6.65,.109);
   float a=q.z<.5?f+g-f*g:max(b,spike);
   a*=1.-smoothstep(35.,95.,meter);
   if(a<.001)discard;
   gl_FragColor=vec4(mix(vec3(.408,.423,.455),vec3(.049,.061,.089),max(night,smoothstep(.023,.79,after))),a*.91);
 }`})
 const m=new T.Mesh(geom,mat)
 m.name=label
 const cutout=new T.MeshBasicMaterial({visible:false})
 light.cutouts.push({m,mat,cutout})
 return m
}
function create(light){
 const p=buildPart(),sheets=[],texture=[]
 const primary=(u,h=0)=>[-u,wall(u)+h],gate=(v,h=0)=>[-2.618-h,v]
 const piece=(f,l,r,y,h,z,w,k)=>p.bar(f(l,z),f(r,z),y,h,w,k)
 const flat=(f,l,r,y,h,z,k)=>p.wall(f(l,z),f(r,z),y,h,k)
 const route=(f,u,z,h1,h2,w,c)=>piece(f,u-w*.5,u+w*.5,h1,h2,z,w,c)
 function face(f,x,y,w,h,z,cut){
   const l=x-w/2,r=x+w/2
   piece(f,l,r,y-h*.5,y+h*.5,z-.013,.022,steel)
   const A=f(l,z),B=f(r,z)
   texture.push([[...A,y-h*.5],[...B,y-h*.5],[...B,y+h*.5],[...A,y+h*.5],cut])
 }
 function post(f,s,lean=true){
   piece(f,s-.223,s+.223,-.018,.071,0,.46,base)
   piece(f,s-.106,s+.106,.071,.090,0,.148,rail)
   route(f,s,0,.089,1.862,.058,steel)
   for(const y of [.237,.578,1.129,1.466,1.795])piece(f,s-.063,s+.063,y,y+.018,.027,.033,rail)
   if(lean)p.bar(f(s,0),f(s,.205),1.823,1.91,.046,steel,0,.443)
 }
 function run(f,l,r,top=true){
   sheets.push([f,l,r,.135,1.838,.011,.011,0])
   piece(f,l,r,.126,.145,.008,.021,steel)
   piece(f,l,r,1.823,1.851,.008,.025,steel)
   if(top)sheets.push([f,l,r,1.905,2.343,.019,.219,1])
 }
 for(let j=0;j<=32;j++)post(primary,2.59+2*j)
 post(primary,68.12)
 run(primary,2.59,68.12)
 // 後ろの白文字と独立した3本の脚。舗装に焼かれた表示は別に残す。
 for(const x of [5.793,7.602,9.433]){
   piece(primary,x-.212,x+.212,-.01,.063,.246,.46,0xa8a6a9)
   piece(primary,x-.081,x+.081,.062,.085,.237,.115,rail)
   route(primary,x,.224,.083,1.313,.063,0x494850)
 }
 piece(primary,5.742,9.533,1.262,1.314,.204,.051,0x37373e)
 letters(p)
 // 角の縦長の黒い外装は機能を推測しない。
 for(const [f,x]of [[primary,2.59],[gate,4.024],[primary,66.59]]){
   route(f,x,-.054,1.798,2.656,.045,rail)
   piece(f,x-.085,x+.085,2.126,2.531,-.079,.119,0x0d0f16)
 }
 // 主柵は見学側から右へ向かうにつれ u が減少。門の面とは横方向が逆。
 for(const x of [17.62,29.59,43.62,55.7])face(primary,x,1.663,.597,.302,.074,[507,5,5,255])
 // 247-1。見学側の左に和文、右に英文。板厚は既設。印刷だけ表に足す。
 for(const [x,l]of [[15.62,277],[13.60,531]]){
  const u=x-.205,v=x+.205
  piece(primary,u,v,1.355,1.83,.052,.019,0xbac0c9)
  const A=primary(v,.064),B=primary(u,.064)
  texture.push([[...A,1.355],[...B,1.355],[...B,1.83],[...A,1.83],[l,264,l+202,503]])
 }
 for(const [x,y,z,w,h,d]of [[28.12,.701,-.288,.575,.417,.32],[29.52,.622,.267,.509,.443,.244],[42.58,.612,-1.046,.754,1.04,.741]]){
   if(x>40)piece(primary,x-.57,x+.57,-.01,.155,z,1.083,base)
   piece(primary,x-w/2,x+w/2,y-h/2,y+h/2,z,d,0x838891)
   piece(primary,x-w/2-.017,x+w/2+.017,y+h/2,y+h/2+.031,z,d+.046,0xb4b7c1)
   for(const u of [x-w*.39,x+w*.39])route(primary,u,z,.015,Math.max(.18,y-h*.5),.036,rail)
 }
 // 246-1。中央の通用門と右の表示を見学側から。
 for(const x of [3.9,4.56,7.55,9.1,11.09,13.09,15.08])post(gate,x)
 run(gate,1.96,5.342);run(gate,6.683,15.08)
 piece(gate,5.218,6.921,-.03,.107,.01,.704,base)
 for(const x of [5.38,6.675]){
   route(gate,x,0,.098,2.38,.157,steel)
   piece(gate,x-.108,x+.108,2.37,2.399,0,.215,base)
 }
 for(const x of [5.526,6.53])route(gate,x,.046,.189,1.91,.066,steel)
 for(const y of [.192,.71,1.142,1.797,1.904])piece(gate,5.489,6.567,y,y+.047,.048,.068,steel)
 sheets.push([gate,5.53,6.532,.233,1.917,.018,.018,0])
 for(const h of [.30,1.676])piece(gate,5.432,5.602,h,h+.093,.062,.061,rail)
 piece(gate,6.34,6.551,.921,1.004,.101,.066,join)
 piece(gate,4.773,5.166,1.056,1.746,.062,.216,0x989ba5)
 piece(gate,4.794,5.145,1.074,1.726,.18,.025,0xb5b6bd)
 for(const x of [4.835,4.916])route(gate,x,.055,.009,1.057,.029,join)
 face(gate,8.31,1.686,.465,.453,.068,[518,6,1018,249])
 face(gate,10.187,1.688,.463,.445,.069,[9,269,252,491])
 const sheet=new T.CanvasTexture(null)
 sheet.anisotropy=innerWidth<800?4:8
 const mat=follow(light.material(10,sheet,[1,1,1],true),sheet),on=mat.onBeforeRender
 mat.onBeforeRender=function(...args){print(sheet);mat.onBeforeRender=on;return on.apply(this,args)}
 mat.addEventListener('dispose',()=>sheet.dispose())
 for(const [A,B,C,D] of texture)p.polygon([A,B,C,D],0xffffff)
 const m=p.mesh(mat,'027 見学通路の柱と管理門、EXPO Vertiport')
 const uv=m.geometry.attributes.uv
 const first=uv.count-texture.length*4
 for(let i=0;i<first;i++)uv.setXY(i,.847,.072)
 for(let i=0;i<texture.length;i++){
   const [x,y,r,b]=texture[i][4]
   for(const [j,[u,v]]of [[x,b],[r,b],[r,y],[x,y]].entries())uv.setXY(first+i*4+j,u/1024,1-v/512)
 }
 return [m,makeWire(light,sheets)]
}
export function portEdge(meshes,light){
 if(!cache.has(light))cache.set(light,create(light))
 for(const o of cache.get(light))if(!meshes.includes(o))meshes.push(o)
}
