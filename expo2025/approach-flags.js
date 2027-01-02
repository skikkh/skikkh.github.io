import {pen2d} from './ext-l-ink.js'
import {buildVenueNormals} from './normal-fast.js'
import {printedPanel} from './panel-print.js'
// 東は2列と曲線、西は4列と横断路2本。旗順と数値の根拠・未確定区間は統合.mdを参照。
import * as T from './lib/three.module.min.js'
import {flagPlayback} from './flag-weave.js'
import {batch} from './scenery.js'
import {treasury} from './flag-reverse.js'
import {institution} from './institution-flags.js'
import {flagOrder,patterns,poleLabels} from './flag-shapes.js'

const tau=Math.PI*2
const slotWidth=314,slotHeight=142,cols=13,width=cols*slotWidth,height=cols*slotHeight
const cell=i=>[i%cols*slotWidth+4,Math.floor(i/cols)*slotHeight+6]
function path(spec){
 if(typeof spec==='string')return new Path2D(spec)
 const [type,x,y,w,h,r]=spec,p=new Path2D()
 if(type==='c')p.ellipse(x,y,w,h,0,0,tau)
 else p.roundRect(x,y,w,h,r)
 return p
}
function transform(ctx,str){
 for(const [,op,v] of str.matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)){
   const n=(v.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number)
   const [a,b=0,c=0]=n
   if(op==='translate')ctx.translate(a,b)
   if(op==='scale')ctx.scale(a,n[1]??a)
   if(op==='rotate'){ctx.translate(b,c);ctx.rotate(a*Math.PI/180);ctx.translate(-b,-c)}
   if(op==='matrix')ctx.transform(...n)
   if(op==='skewX')ctx.transform(1,0,Math.tan(a*Math.PI/180),1,0,0)
 }
}
// 布とポールの国名票の小さな図柄で同じ作図命令を使う。
export function draw(c,code,x,y,w,h){
 c.save()
 c.translate(x,y)
 c.beginPath();c.rect(0,0,w,h);c.clip()
 if(code==='rcrc'||code==='istc'||code==='isa'||code==='iter'){
   institution(c,code,w,h)
 }else if(code==='ch-square'){
   // スイスの国旗は正方形。4:3の原図を縮めると十字がつぶれるので、比率（十字の長さ20/32、太さ6/32）から描く。
   c.fillStyle='#f00';c.fillRect(0,0,w,h);c.fillStyle='#fff'
   c.fillRect(w*6/32,h*13/32,w*20/32,h*6/32);c.fillRect(w*13/32,h*6/32,w*6/32,h*20/32)
 }else if(code==='jp'||code==='bie'){
   c.fillStyle='#fff';c.fillRect(0,0,w,h)
   if(code==='jp'){
     c.fillStyle='#bc002d';c.beginPath();c.arc(w*.5,h*.5,h*.3,0,tau);c.fill()
   }else{
     c.translate(w*.5,h*.5);c.scale(h,h)
     c.beginPath();c.arc(0,0,.332,0,tau);c.clip()
     c.fillStyle='#14266a'
     for(let j=-2;j<=2;j++){
       c.beginPath()
       for(const side of [1,-1])for(let i=-20;i<=20;i++){
         const x=i*side/55
         c.lineTo(x,.135*j+.021*Math.sin(15*x)+side*.049)
       }
       c.fill()
     }
   }
 }else{
   const [[u,v,a,b],ops]=code==='py-back'?treasury:patterns[code]
   if(code==='py'&&w===192&&h===128){
     // 4:3の原図の円を横長に引き伸ばさず、左右の三色部分だけを延長する。
     c.fillStyle='#fff';c.fillRect(0,0,w,h)
     for(const [i,color] of ['#d52b1e','#fff','#0038a8'].entries()){
       c.fillStyle=color;c.fillRect(0,h*i/3,w,h/3+.5)
     }
     c.translate((w-a*h/b)*.5,0);c.scale(h/b,h/b)
   }else c.scale(w/a,h/b)
   c.translate(-u,-v)
   for(const [op,param,fill,stroke,sw,rule,join,alpha,cap] of ops){
     if(op==='s'){c.save();transform(c,param)}
     else if(op==='e')c.restore()
     else if(op==='k')c.clip(path(param))
     else{
       const p=path(param)
       if(fill!=='none'){c.fillStyle=fill;c.globalAlpha=alpha;c.fill(p,rule);c.globalAlpha=1}
       if(stroke!=='none'&&sw>0){if(cap)c.lineCap=cap;c.strokeStyle=stroke;c.lineWidth=sw;c.lineJoin=join;c.stroke(p)}
     }
   }
   // 4×3版の米国旗の marker-mid は通常のパス変換では消える。原図 us-a と折れ点50か所。
   if(code==='us'){
     const star=new Path2D('m14 0 9 27L0 10h28L5 27z')
     c.fillStyle='#fff'
     for(const [j,y] of [11,37,63,89,115,141,166,192,218].entries()){
       for(const x of j%2?[47,108,169,229,290]:[16,77,138,199,260,320]){
         c.save();c.translate(x,y);c.fill(star);c.restore()
       }
     }
   }
 }
 c.restore()
}
function flagPrint(){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const c=pen2d(canvas)
 flagOrder.forEach((code,i)=>{
   if(code.startsWith('?'))return
   const [x,y]=cell(i)
   draw(c,code,x,y,192,128)
   if(code==='py')draw(c,'py-back',...cell(flagOrder.length),192,128)
   const label=poleLabels[code]
   if(!label)return
   c.save();c.translate(x+200,y)
   c.fillStyle='#f2f3f5';c.fillRect(0,0,106,122)
   c.fillStyle='#11161e';c.strokeStyle='#11161e';c.lineWidth=.67
   c.strokeRect(1,1,104,120)
   for(const h of [20,40,60])c.fillRect(1,h,104,.72)
   c.fillRect(37,1,.7,19)
   c.font='bold 11px sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText(i+1,19,11,34);c.fillText(label[0],71,11,61)
   c.fillText(label[1],53,31,99);c.fillText(label[2],53,51,99)
   draw(c,code,15,64,76,51)
   c.restore()
 })
 return canvas
}
function clothMaterial(light){
 const mat=printedPanel(light,16,flagPrint,[.78,.75,.7])
 // サウジは両面とも読める向き、パラグアイは裏だけ国庫の紋。銘板とほかの旗の裏は変えない。
 const sa=flagOrder.indexOf('sa'),py=flagOrder.indexOf('py')
 const [xa]=cell(sa),[xp,yp]=cell(py),[xb,yb]=cell(flagOrder.length)
 mat.fragmentShader=mat.fragmentShader
   .replace('vec3 base=tint*col;',`vec2 fabricPrint=U;
     vec2 flagCell=floor(vec2(U.x,1.-U.y)*13.);
     float flagId=flagCell.x+13.*flagCell.y;
     if(!gl_FrontFacing&&P.y>4.){
       if(flagId==${sa}.)fabricPrint.x=${2*xa+192}./4082.-U.x;
       if(flagId==${py}.)fabricPrint=vec2(${xp+xb+192}./4082.-U.x,U.y-${yb-yp}./1846.);
     }
     vec3 base=texture2D(tex,fabricPrint).rgb;
     n=normalize(toolNormal)*sign(dot(toolNormal,n));
     gloss=.009;
     // 糸の太さは未計測。既存の微細な凹凸を布の縦横に沿わせ、画素以下の領域で消す。
     vec2 fabricUV=U*vec2(4082.,1846.)/vec2(190.,126.);
     vec2 footprint=fwidth(fabricUV);
     vec2 yarn=fabricUV*vec2(1.5,1.);
     vec2 dxYarn=dFdx(yarn),dyYarn=dFdy(yarn);
     float nearCloth=step(5.,P.y)*(1.-smoothstep(.002,.009,max(footprint.x,footprint.y)));
     if(nearCloth>0.){
       vec2 fibers=textureGrad(grain,yarn,dxYarn,dyYarn).rg-.5;
       vec3 thread=normalize(cross(n,vec3(0.,1.,0.))+vec3(.0000001));
       n=normalize(n+(thread*fibers.x+cross(n,thread)*fibers.y)*(.19*nearCloth));
     }`)
   .replace('vec3 result=base*(light*occ+key*direct);',`vec3 result=base*(light*occ+key*direct);
     float cloth=step(5.,P.y);
     // 同じ印刷面を通った逆光。表面の向きと光源、既存の日陰を反映する。
     float rear=sat(-dot(n,sun));
     result+=base*key*((.18*rear+.17*sqrt(rear))*vis*cloth*(1.-night));`)
   .replace('if(any(isnan(result))', `result+=base*power*(vec3(.835,.792,.742)*cloth*(.61+.32*abs(n.y)+.15*abs(n.z))+.096);
     if(any(isnan(result))`)
 return mat
}

// 前半はカルバートの開口まで。後半はガイアナとハイチから再開する。
export function poleAt(i,east){
 if(east){
   if(i<=54)return [-1.48-1.06*i,i%2?163.98:165.98,Math.PI]
   const r=i%2?30.98:28.98
   const arc=(i-55)*1.06-11
   const a=Math.min(Math.PI*.5,Math.max(0,arc/29.98))
   return [-84-r*Math.sin(a)-Math.min(arc,0),135+r*Math.cos(a)-Math.max(0,arc-29.98*Math.PI*.5),Math.PI+a]
 }
 // 右側は日本〜モンテネグロ、左側はモザンビーク〜国連。各通路の幅を旗間隔に含めない。
 const start=i<31?0:i<61?31:i<92?61:i<124?92:i<154?124:154
 const j=i-start
 const shift=start===0||start===92?0:start===31||start===124?18:36
 const north=i>=92
 const near=north?j%2===0:i%2===0
 const dz=north?(near?99:97.08):(near?101.34:103.26)
 // 西の横断路を2つ越えた区間。zKDQ3-2wWtE 63〜66.2秒の4列で前後の半間隔を確認。
 // 奥側2列と通路の反対側2列を一緒に照合し、区間の中心と両端を保つ。
 const offset=(start===61||start===154)?north!==near:north===near
 return [-96.03+2.08*(shift+Math.floor(j/2))+(offset?1.04:0),dz,north?0:Math.PI]
}

function surface(parent,mat,name){
 const xyz=[],uv=[],tri=[]
 function add(nx,ny,fn){
   const base=xyz.length/3
   for(let k=0;k<=ny;k++)for(let j=0;j<=nx;j++){
     const [x,y,z,u,v]=fn(j/nx,k/ny)
     xyz.push(x,y,z);uv.push(u/width,1-v/height)
     if(k&&j){
       const b=base+k*(nx+1)+j,a=b-nx-1
       tri.push(a-1,b-1,b,b,a,a-1)
     }
   }
   return base
 }
 function flush(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(tri);buildVenueNormals(g)
   const m=new T.Mesh(g,mat)
   m.name=name;parent.add(m)
   return g
 }
 return {add,flush}
}

export function flagPlazas(light){
 const mat=clothMaterial(light)
 return (S,east)=>{
   const {stop,pipe,box,group,near,occlude}=S
   const cloth=surface(group,mat,'万国旗・布面')
   const labels=surface(near,mat,'ポールの番号と和英文')
   const steel=0xbec2c5
   const cap=batch(group,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.436,.5,1,12))
   const head=batch(near,light.material(10,null,[1,1,1]),new T.SphereGeometry(.5,8,6))
   // 西の4列の中心にある排水帯と、天板をまたがない目地。
   if(!east){
     for(let i=0;i<52;i++){
       const x=-95.95+2.08*i
       box(x,.004,100.16,2.068,.008,.395,0xb2aea6)
       box(x,.009,100.16,.591,.005,.337,0x76736e)
       for(let k=-7;k<=7;k++)S.detail(x+k*.038,.012,100.16,.016,.002,.28,0x444545)
     }
   }
   const record=[],panels=[]
   flagOrder.forEach((code,i)=>{
     const [x,z,angle]=poleAt(i,east),[u0,v0]=cell(i)
     record.push([i+1,code,x,z])
     stop(x,z,.203,.203)
     pipe(x,4,z,.117,7.956,.117,steel)
     pipe(x,.035,z,.206,.07,.206,steel)
     pipe(x,.179,z,.129,.224,.129,steel)
     cap(x,7.968,z,.171,.064,.171,steel)
     occlude(x,z,.137,.137,.56,0,.005,.34)
     const side=Math.sin(angle),front=Math.cos(angle)
     if(poleLabels[code]){
       labels.add(9,1,(s,t)=>{
         const a=angle+(s-.5)*1.72
         return [x+Math.sin(a)*.0596,1.431-.116*t,z+Math.cos(a)*.0596,u0+200.5+105*s,v0+.5+121*t]
       })
     }
     box(x+.06*side,1.222,z+.06*front,.047,.141,.017,0x8c9297,angle)
     head(x+.068*side,1.287,z+.068*front,.012,.012,.012,0x828588)
     for(const q of [0,Math.PI*.5])box(x+.074*side,1.287,z+.074*front,.006,.0014,.0012,0x38383e,angle,0,q)
     // 実写で見える基部の配管曲がりと締め金具
     if(!east){
       const px=x-.142
       pipe(px,.043,z,.028,.086,.028,0x757674)
       pipe.bar(new T.Vector3(px,.086,z),new T.Vector3(x-.061,.188,z),.024,0x797d80)
       pipe(x,.192,z,.135,.043,.135,0x86898b)
       // 西4月17日と8月30日。帯2本と上を向く器具の見付。器具の高さ・方位は列ごとの概算。
       const hand=z>102||z<98?1:-1
       const arm=(r,h)=>new T.Vector3(x+.936*hand*r,h,z-.352*hand*r)
       for(const h of [5.379,5.481])pipe(x,h,z,.132,.016,.132,0x444548)
       pipe.bar(arm(.058,5.423),arm(.135,5.424),.036,0x313439)
       pipe.bar(arm(.115,5.404),arm(.241,5.555),.074,0x262930)
       cap.bar(arm(.241,5.555),arm(.246,5.561),.072,0xd4d1be)
     }
     if(code.startsWith('?'))return
     // 布幅に沿った積分でひだの分だけ投影長を縮める。初期形状と観測した6面の共通基準。
     const phase=(x*.91+z*.72),a=east?-.87:1.21
     const vx=Math.cos(a),vz=Math.sin(a)
     const edge=.077
     // 竿側の白い縁と上下2点。スイブルフックの内部形状は未確定なので接続範囲だけ示す。
     const tie=y=>new T.Vector3(x+vx*edge,y,z+vz*edge)
     for(const y of [6.65,7.846]){
       pipe(x,y,z,.129,.034,.129,0x9a9995)
       pipe.bar(new T.Vector3(x+vx*.058,y,z+vz*.058),tie(y),.012,0xb8b8b3)
     }
     pipe.bar(tie(6.65),tie(7.846),.008,0xdddcd6)
     const point=(s,t)=>{
       const steps=16,du=1.8*s/steps
       let forward=edge,off=0
       for(let j=0;j<steps;j++){
         const q=(j+.5)/steps*s
         const theta=(.21+.35*q)*Math.sin(phase+11*q+t*1.73)+.113*Math.sin(23*q+phase+3*t)
         forward+=du*Math.cos(theta);off+=du*Math.sin(theta)
       }
       return [x+vx*forward-vz*off,7.846-1.196*t+s*(.055*Math.sin(phase+8*s+2*t)-.077),z+vz*forward+vx*off,
         u0+1+s*190,v0+1+t*126]
     }
     if(code==='np'){
       // 双三角形の外形も頂点で切り、影まで同じ形にする。
       panels.push([i+1,cloth.add(9,6,(s,t)=>point(s*(.011+.568*t),t*.511)),code])
       cloth.add(9,6,(s,t)=>point(s*(.193+.375*t),.511+t*.489))
     }else panels.push([i+1,cloth.add(16,7,point),code])
   })
   cap.add().name='ポールの頂部';head.add().name='銘板下のねじ'
   const fabric=cloth.flush();labels.flush()
   group.userData.flagPoles=record
   return flagPlayback(fabric,east,panels,light,group)
 }
}
