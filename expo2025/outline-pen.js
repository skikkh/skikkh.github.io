import * as T from './lib/three.module.min.js'
import {recordText} from './outline-record.js'
import {typeface,glyphPath,inkGeometry,inkVertexShader,inkFragment} from './outline-type.js'
import {reader,reads,sourceOf,uses} from './outline-read.js'
import {tracer,trace,clipLoops,fillLoops,strokeLoops,glyphsOfLoops} from './outline-shape.js'
// 版を描く画布から字だけを取り出し、その版を貼った面すべてに、輪郭の字を自動で重ねる。
// 版の側: canvas.getContext('2d') を pen(canvas.getContext('2d'),使う字の表) に替えるだけ。描き方は変えない。
// 館の側: hall-visits.js が overlay を呼ぶので、館ごとの手当ては要らない。
const pens=new WeakMap(),seen=new WeakMap()
let version=0,count=0
const lone=new Set()
// 確認用。重ねられなかった面を残す。
export const report={skipped:[],pens:0,originals:0}
let supports=null
export function limitOutline(test){supports=test||null}
export const inkVersion=()=>version
const solid=s=>typeof s==='string'&&(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)||/^rgb\(/.test(s))
export function pen(ctx,letters){
  if(!ctx)return ctx
  const old=pens.get(ctx.canvas);if(old)return old.ctx
  const glyphs=typeface(letters),{ctx:record,runs}=recordText(ctx,glyphs),p={runs,glyphs,size:null,canvas:ctx.canvas,left:[],id:++count,turn:0,at:new Map()}
  const known=s=>{const w=/\b([1-9]00|bold)\b/.exec(ctx.font),weight=!w?400:w[1]==='bold'?700:+w[1],name=String(ctx.font).replace(/^.*?px(\/\S+)?\s*/,'');return [...String(s).normalize('NFC')].every(c=>!c.trim()||glyphs(c,weight,name))}
  const keep=why=>p.left.push([why[0],String(why[1])])
  // 同じ所へ同じ字を描き直しても増やさない。動く画面で一覧がふくらむのを防ぐ。
  const key=r=>r.ch+'|'+Math.round(r.m[4]*4)+','+Math.round(r.m[5]*4),touch=()=>{p.turn++;version++}
  const place=r=>{const g=glyphs(r.ch,r.weight,r.family)||{x0:0,x1:1,y0:-.8,y1:0},a=(g.x0+g.x1)/2,b=(g.y0+g.y1)/2;r.x=r.m[0]*a+r.m[2]*b+r.m[4];r.y=r.m[1]*a+r.m[3]*b+r.m[5]}
  const settle=from=>{let n=from,fresh=false;for(let i=from;i<runs.length;i++){const r=runs[i],k=key(r),o=p.at.get(k);if(o){if(o.color!==r.color||o.alpha!==r.alpha||o.m[0]!==r.m[0]){Object.assign(o,r,{baked:false});place(o);fresh=true}}else{place(r);p.at.set(k,r);runs[n++]=r;fresh=true}}runs.length=n;if(fresh)touch()}
  // 塗りつぶしで隠れた字は、輪郭の一覧からも外す。
  const hide=(x,y,w,h)=>{
    if(!runs.length)return
    const t=ctx.getTransform();if(Math.abs(t.b)+Math.abs(t.c)>1e-6)return
    const x0=Math.min(t.a*x,t.a*(x+w))+t.e,x1=Math.max(t.a*x,t.a*(x+w))+t.e,y0=Math.min(t.d*y,t.d*(y+h))+t.f,y1=Math.max(t.d*y,t.d*(y+h))+t.f
let any=false;for(let i=0;i<runs.length;i++){const r=runs[i];if(r.x>=x0&&r.x<=x1&&r.y>=y0&&r.y<=y1){any=true;break}}
    if(!any)return
    const whole=r=>{if(r.ch[0]!=='形'||r.ch.length<3)return true;const g=glyphs(r.ch),m=r.m;return [[0,0],[g.x1,0],[0,g.y1],[g.x1,g.y1]].every(([a,b])=>{const X=m[0]*a+m[2]*b+m[4],Y=m[1]*a+m[3]*b+m[5];return X>=x0-1&&X<=x1+1&&Y>=y0-1&&Y<=y1+1})}
    let n=0;for(const r of runs)if(r.x<x0||r.x>x1||r.y<y0||r.y>y1||!whole(r))runs[n++]=r
    if(n<runs.length){runs.length=n;p.at.clear();for(const r of runs)p.at.set(key(r),r);touch()}
  }
  const whole=(x,y,w,h)=>{const t=ctx.getTransform(),X=t.a*x+t.e,Y=t.d*y+t.f;return X<=1&&Y<=1&&X+t.a*w>=ctx.canvas.width-1&&Y+t.d*h>=ctx.canvas.height-1}
  let cut=false;const stack=[]
  const start=()=>{const {width,height}=ctx.canvas;if(!p.size||p.size[0]!==width||p.size[1]!==height){runs.length=0;p.at.clear();p.size=[width,height];touch()}return runs.length}
  const look=()=>{const f=String(ctx.font),w=/\b([1-9]00|bold)\b/.exec(f);return {size:+(f.match(/([\d.]+)px/)||[0,10])[1],weight:!w?400:w[1]==='bold'?700:+w[1],family:f.replace(/^.*?px(\/\S+)?\s*/,'')}}
  const word=s=>glyphs.word?.(s,look().weight)
  // 並べた文を1字ずつ置く。
  const place2=(w,x,y,max)=>{
    const f=look(),t=ctx.getTransform(),W=w[0]/1000*f.size,k=max>0&&W>max?max/W:1,a=ctx.textAlign,rtl=ctx.direction==='rtl',right=a==='right'||a===(rtl?'start':'end'),b=ctx.textBaseline
    const X=x-(a==='center'?W/2:right?W:0)*k,Y=y+(b==='middle'?.38:b==='top'||b==='hanging'?.88:b==='bottom'||b==='ideographic'?-.12:0)*f.size
    for(let i=0;i<w[1].length;i+=3){const px=X+w[1][i+1]/1000*f.size*k,py=Y-w[1][i+2]/1000*f.size
      runs.push({ch:String.fromCodePoint(0xF0000+w[1][i]),kind:'fill',weight:f.weight,family:'sans-serif',color:ctx.fillStyle,alpha:ctx.globalAlpha,m:[t.a*f.size*k,t.b*f.size*k,t.c*f.size,t.d*f.size,t.a*px+t.c*py+t.e,t.b*px+t.d*py+t.f]})}
  }
  // 濃淡の塗りは、字の中心の色を1画素に描いて読む。
  const tint=(style,m,g)=>{const c=tint.c??=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d',{willReadFrequently:true}),t=ctx.getTransform(),x=(g.x0+g.x1)/2,y=(g.y0+g.y1)/2,X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5]
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1,1);c.setTransform(t.a,t.b,t.c,t.d,t.e-X+.5,t.f-Y+.5);c.fillStyle=style;c.fillRect(-1e5,-1e5,2e5,2e5);const v=c.getImageData(0,0,1,1).data;return `rgba(${v[0]},${v[1]},${v[2]},${v[3]/255})`}
  // 四角い切り抜きの外へ出た字は外し、境にかかる字は境で切る。版の隣の絵へ字がはみ出すのを防ぐ。
  const trim=from=>{
    if(!frame)return
    const [fx0,fy0,fx1,fy1]=frame,list=runs.splice(from)
    for(const r of list){
      const g=glyphs(r.ch,r.weight,r.family),m=r.m;if(!g){runs.push(r);continue}
      const c=[[g.x0,g.y0],[g.x1,g.y0],[g.x0,g.y1],[g.x1,g.y1]].map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]),X=c.map(v=>v[0]),Y=c.map(v=>v[1]),a=Math.min(...X),b=Math.min(...Y),d=Math.max(...X),e=Math.max(...Y)
      if(a>=fx0-.5&&b>=fy0-.5&&d<=fx1+.5&&e<=fy1+.5){runs.push(r);continue}
      if(d<=fx0||e<=fy0||a>=fx1||b>=fy1)continue
      const loops=glyphs.loops?.(r.ch,r.weight,r.family)
      if(!loops){const x=(a+d)/2,y=(b+e)/2;if(x>fx0&&x<fx1&&y>fy0&&y<fy1)runs.push(r);continue}
      const at=(x,y)=>[(m[0]*x-m[2]*y)/1000+m[4],(m[1]*x-m[3]*y)/1000+m[5]],put=loops.map(q=>q.map(v=>[...at(v[0],v[1]),...at(v[2],v[3]),...at(v[4],v[5])]))
      for(const s of glyphsOfLoops(clipLoops(put,frame)))runs.push({...r,ch:s.ch,weight:400,family:'',m:[s.em,0,0,s.em,s.x,s.y]})
    }
  }
  // 影や光のにじみは画像に残し、字の形だけを抜く。
  const glow=(kind,a)=>{if(!(ctx.shadowBlur||ctx.shadowOffsetX||ctx.shadowOffsetY))return;ctx.save();const t=ctx.getTransform(),far=1e5;ctx.setTransform(t.a,t.b,t.c,t.d,t.e-far,t.f);ctx.shadowOffsetX+=far;ctx[kind](...a);ctx.restore()}
  // 題字や印を形で描く所（c.inkShapes=1 の間）は、道筋を控えて字と同じ輪郭にする。替えられない形は false を返し、画像へ描く。
  let shapes=0,frame=null;const frames=[],path=tracer(),to=(x,y)=>{const t=ctx.getTransform();return [t.a*x+t.c*y+t.e,t.b*x+t.d*y+t.f]}
  let ops=0,sole=null;const step=(k,use)=>(...a)=>{sole=k==='rect'&&!ops?[to(a[0],a[1]),to(a[0]+a[2],a[1]+a[3])]:null;ops++;if(shapes)use(...a);return ctx[k](...a)}
  const form=(kind,given,rule)=>{
    let t=ctx.getTransform();const style=kind==='fill'?ctx.fillStyle:ctx.strokeStyle,det=t.a*t.d-t.b*t.c
    if(given&&!given.d||path.odd&&!given||cut&&!frame||typeof style!=='string'||ctx.globalCompositeOperation!=='source-over'||ctx.getLineDash().length||!(Math.abs(det)>1e-12)){keep(['形のまま',kind]);return false}
    const back=(x,y)=>[(t.d*(x-t.e)-t.c*(y-t.f))/det,(t.a*(y-t.f)-t.b*(x-t.e))/det]
    const subs=given?trace(given.d):path.subs().map(s=>{const [x0,y0]=back(s.x0,s.y0);return {shut:s.shut,x0,y0,q:s.q.map(c=>[...back(c[0],c[1]),...back(c[2],c[3]),...back(c[4],c[5]),c[6]])}})
    let loops=kind==='fill'?fillLoops(subs,rule):strokeLoops(subs,ctx.lineWidth,ctx.lineCap,ctx.lineJoin,ctx.miterLimit)
    // 傾けた形は、枠と同じ版の画素の座標へ移してから切る。
    if(frame&&Math.abs(t.b)+Math.abs(t.c)>1e-9){const at=(x,y)=>[t.a*x+t.c*y+t.e,t.b*x+t.d*y+t.f];loops=clipLoops(loops.map(q=>q.map(c=>[...at(c[0],c[1]),...at(c[2],c[3]),...at(c[4],c[5])])),frame);t={a:1,b:0,c:0,d:1,e:0,f:0}}
    else if(frame){const a=back(frame[0],frame[1]),b=back(frame[2],frame[3]);loops=clipLoops(loops,[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])])}
    const list=glyphsOfLoops(loops),n=start()
    for(const {ch,x,y,em} of list)runs.push({ch,kind:'fill',weight:400,family:'',color:style,alpha:ctx.globalAlpha,m:[t.a*em,t.b*em,t.c*em,t.d*em,t.a*x+t.c*y+t.e,t.b*x+t.d*y+t.f]})
    settle(n);return true
  }
  const own={
    beginPath(){ops=0;sole=null;path.begin();path.odd=!shapes;ctx.beginPath()},moveTo:step('moveTo',(x,y)=>path.move(...to(x,y))),lineTo:step('lineTo',(x,y)=>path.line(...to(x,y))),
    quadraticCurveTo:step('quadraticCurveTo',(a,b,x,y)=>path.quad(...to(a,b),...to(x,y))),bezierCurveTo:step('bezierCurveTo',(a,b,c,d,x,y)=>path.cubic(...to(a,b),...to(c,d),...to(x,y))),
    arc:step('arc',(x,y,r,a,b,back)=>path.oval(x,y,r,r,0,a,b,back,to)),ellipse:step('ellipse',(x,y,r,q,f,a,b,back)=>path.oval(x,y,r,q,f,a,b,back,to)),
    rect:step('rect',(x,y,w,h)=>path.box([to(x,y),to(x+w,y),to(x+w,y+h),to(x,y+h)])),closePath:step('closePath',()=>path.close()),
    arcTo:step('arcTo',()=>{path.odd=true}),roundRect:step('roundRect',()=>{path.odd=true}),strokeRect(x,y,w,h){if(shapes){own.beginPath();own.rect(x,y,w,h);own.stroke()}else ctx.strokeRect(x,y,w,h)},
    fill(...a){const given=typeof a[0]==='object'?a[0]:null;if(!shapes||!form('fill',given,given?a[1]:a[0]))ctx.fill(...a)},
    stroke(...a){if(!shapes||!form('stroke',a[0]))ctx.stroke(...a)},
    save(){stack.push(cut);frames.push(frame);ctx.save()},restore(){if(stack.length){cut=stack.pop();frame=frames.pop()}ctx.restore()},
    clip(...a){
      const t=ctx.getTransform(),q=typeof a[0]!=='object'&&Math.abs(t.b)+Math.abs(t.c)<1e-9&&sole
      if(q&&(!cut||frame)){const f=frame||[-1e9,-1e9,1e9,1e9];frame=[Math.max(f[0],Math.min(q[0][0],q[1][0])),Math.max(f[1],Math.min(q[0][1],q[1][1])),Math.min(f[2],Math.max(q[0][0],q[1][0])),Math.min(f[3],Math.max(q[0][1],q[1][1]))]}else frame=null
      cut=true;ctx.clip(...a)
    },
    measureText:s=>{const w=!known(s)&&word(s);return w?{width:w[0]/1000*look().size,actualBoundingBoxLeft:0,actualBoundingBoxRight:w[0]/1000*look().size,actualBoundingBoxAscent:.76*look().size,actualBoundingBoxDescent:.24*look().size}:known(s)?record.measureText(s):ctx.measureText(s)},
    fillText(s,...a){
      const w=!known(s)&&word(s);if(!known(s)&&!w){keep(['無い字',s]);return ctx.fillText(s,...a)}
      if(ctx.globalCompositeOperation!=='source-over'){keep(['重ね方が特別',s]);return ctx.fillText(s,...a)}
      glow('fillText',[s,...a]);const n=start(),style=ctx.fillStyle;if(w)place2(w,...a);else record.fillText(s,...a)
      if(typeof style!=='string')for(let i=n;i<runs.length;i++){const r=runs[i],g=glyphs(r.ch,r.weight,r.family);r.color=g?tint(style,r.m,g):null}
      trim(n);settle(n)
    },
    strokeText(s,...a){
      const wide=ctx.lineWidth/look().size;if(!known(s)&&!word(s)||typeof ctx.strokeStyle!=='string'||ctx.globalCompositeOperation!=='source-over'||!(wide>0&&wide<(ctx.globalAlpha===1?2:.4))){keep(['縁取り',s]);return ctx.strokeText(s,...a)}
      glow('strokeText',[s,...a]);const n=start(),w=!known(s)&&word(s);if(w)place2(w,...a);else record.strokeText(s,...a)
      if(wide<.4)for(let i=n;i<runs.length;i++){const r=runs[i];r.color=ctx.strokeStyle;r.ch=glyphs.expand(r.ch,r.weight,r.family,wide)||r.ch}
      // 太い縁は、字の形を縁の半幅だけずらして敷き詰める。角は丸い継ぎになる。
      else for(const r of runs.splice(n)){const f=wide/2;for(const [part,many] of [[.34,8],[.67,14],[1,24]])for(let i=0;i<many;i++){const a=i/many*2*Math.PI,x=f*part*Math.cos(a),y=f*part*Math.sin(a),m=r.m;runs.push({...r,color:ctx.strokeStyle,m:[m[0],m[1],m[2],m[3],m[4]+m[0]*x+m[2]*y,m[5]+m[1]*x+m[3]*y]})}}
      trim(n);settle(n)
    },
    fillRect(x,y,w,h){if(!shapes&&!cut&&ctx.globalAlpha===1&&ctx.globalCompositeOperation==='source-over'&&(solid(ctx.fillStyle)||whole(x,y,w,h)))hide(x,y,w,h);if(shapes){own.beginPath();own.rect(x,y,w,h);own.fill()}else ctx.fillRect(x,y,w,h)},
    clearRect(x,y,w,h){if(!cut)hide(x,y,w,h);ctx.clearRect(x,y,w,h)},
    drawImage(from,...a){
      ctx.drawImage(from,...a);const q=pens.get(from);if(!q||!q.runs.length)return
      const [W,H]=q.size,[sx,sy,sw,sh,dx,dy,dw,dh]=a.length>7?a:[0,0,W,H,a[0],a[1],a[2]??W,a[3]??H],t=ctx.getTransform(),kx=dw/sw,ky=dh/sh
      const n0=start()
      for(const r of [...q.runs]){
        const m=r.m,x=m[4],y=m[5];if(x<sx-1||y<sy-1||x>sx+sw+1||y>sy+sh+1)continue
        const n=[m[0]*kx,m[1]*ky,m[2]*kx,m[3]*ky,dx+(x-sx)*kx,dy+(y-sy)*ky]
        runs.push({...r,on:false,baked:false,m:[t.a*n[0]+t.c*n[1],t.b*n[0]+t.d*n[1],t.a*n[2]+t.c*n[3],t.b*n[2]+t.d*n[3],t.a*n[4]+t.c*n[5]+t.e,t.b*n[4]+t.d*n[5]+t.f],alpha:(r.alpha??1)*ctx.globalAlpha})
      }
      trim(n0);settle(n0)
      if(q.glyphs!==glyphs)p.also=[...(p.also||[]),q.glyphs]
    }
  }
  // 輪郭を重ねられない面があるときは、その字だけを版の画像へ描き戻す。字を消さないための控え。
  p.bake=every=>{
    const {width,height}=ctx.canvas;if(!p.size||p.size[0]!==width||p.size[1]!==height)return -1
    let n=0;ctx.save();ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;
    for(const r of runs){
      if(r.baked||!every&&r.on||!r.color)continue
      const m=r.m,g=glyphs(r.ch,r.weight,r.family);if(!g)continue
      ctx.setTransform(m[0]/1000,m[1]/1000,m[2]/1000,m[3]/1000,m[4],m[5]);ctx.globalAlpha=r.alpha??1;ctx.fillStyle=r.color;ctx.fill(glyphPath(g));r.baked=true;n++
    }
    ctx.restore();return n
  }
  p.ctx=new Proxy(ctx,{get(o,k){if(k in own)return own[k];const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){if(k==='inkShapes')shapes=v;else o[k]=v;return true}})
  pens.set(ctx.canvas,p);lone.add(new WeakRef(p));report.pens++;version++
  return p.ctx
}
const penOf=t=>{if(!t?.isTexture)return null;const p=pens.get(t.image)||pens.get(t.source?.data);if(p)seen.set(t,p);return p||seen.get(t)}
const word=s=>s.replace(/[$]/g,'\\$&')
// 面の材質の式をそのまま使い、版を読む所だけを「字の色で塗りつぶした版」に替える。仕上げに、字の面積を透明度にする。
function skin(host,texture,name,tex){
  const v=host.vertexShader,f=host.fragmentShader,call=new RegExp('texture(?:2D)?\\(\\s*'+word(name)+'\\s*,\\s*([A-Za-z_]\\w*)\\s*\\)','g'),used=[...f.matchAll(call)].map(m=>m[1])
  const reads=[...f.matchAll(new RegExp('texture\\w*\\(\\s*'+word(name)+'\\s*,','g'))].length
  if(!used.length)return '版を読む式が特別'
  const at=used[0];if(used.some(u=>u!==at))return '版を読む場所が複数'
  const from=new RegExp('\\b'+at+'\\s*=\\s*([A-Za-z_]\\w*)\\s*[;,]').exec(v);if(!from)return '版の置き方が特別'
  const srgb=tex.colorSpace==='srgb'
  const fragmentShader=inkFragment+'float inkA=0.;vec4 inkFull(){inkA=inkTexel().a;return vec4('+(srgb?'mix(inkC/12.92,pow((inkC+.055)/1.055,vec3(2.4)),step(.04045,inkC))':'inkC')+',1.);}\n'+
    f.replace(call,'inkFull()').replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void hostMain()')+
    '\nvoid main(){hostMain();gl_FragColor.a='+(host.transparent?'gl_FragColor.a*':'')+'inkA;if(gl_FragColor.a<.004)discard;}\n'
  const m=new T.ShaderMaterial({uniforms:{...host.uniforms,inkData:{value:texture}},vertexShader:inkVertexShader(v),fragmentShader,
    vertexColors:host.vertexColors,side:host.side,transparent:true,depthWrite:false,depthTest:host.depthTest,toneMapped:host.toneMapped,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,defines:{...host.defines}})
  for(const k of ['fog','lights','clipping'])if(host[k]!==undefined)m[k]=host[k]
  Object.assign(m.extensions,host.extensions);m.defaultAttributeValues={...host.defaultAttributeValues}
  return {material:m,uv:from[1],more:reads>used.length}
}
// 三次元の共通の材質（map を使う物）
function plain(host,texture,tex){
  const m=host.clone();m.map=tex;m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-6;m.alphaTest=0
  const before=host.onBeforeCompile
  m.onBeforeCompile=(s,r)=>{
    before?.call(m,s,r);s.uniforms.inkData={value:texture}
    s.vertexShader=inkVertexShader(s.vertexShader)
    s.fragmentShader=inkFragment+s.fragmentShader.replace('#include <map_fragment>','vec4 inkT=inkTexel();diffuseColor.rgb*='+(tex.colorSpace==='srgb'?'mix(inkC/12.92,pow((inkC+.055)/1.055,vec3(2.4)),step(.04045,inkC))':'inkC')+';').replace(/\}\s*$/,'gl_FragColor.a='+(host.transparent?'gl_FragColor.a*':'')+'inkT.a;if(gl_FragColor.a<.004)discard;}\n')
  }
  m.customProgramCacheKey=()=>'ink'+(host.customProgramCacheKey?.()||'')+host.transparent
  return {material:m,uv:'uv'}
}
const sat=new WeakMap()
const glyphsOf=p=>p.also?(...a)=>{let g=p.glyphs(...a);for(const q of p.also)g??=q(...a);return g}:p.glyphs
const unseat=(o,m)=>{for(const q of Object.values(o.userData.inks||{}))if(q.mesh&&(!m||q.host===m)){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh.material.dispose();q.mesh=null}}
function seat(o,name,tex,p){
  const inks=o.userData.inks??={},was=inks[name];if(was&&was.version===p.turn&&was.geometry===o.geometry&&was.host===o.material&&was.tex===tex)return
  if(was?.mesh){was.mesh.removeFromParent();was.mesh.geometry.dispose();was.mesh.material.dispose()}
  const mark=inks[name]={version:p.turn,geometry:o.geometry,host:o.material,tex,mesh:null};if(!p.runs.length)return
  const skip=why=>why
  if(o.isInstancedMesh||o.isBatchedMesh)return skip('同じ形の並べ置き')
  const blank=new T.Texture(),made=name==='map'&&!o.material.isShaderMaterial?plain(o.material,blank,tex):skin(o.material,blank,name,tex);if(typeof made==='string')return skip(made)
  if(made.more){made.material.dispose();return skip('計算した位置でも版を読む')}
  if(!o.geometry.getAttribute(made.uv))return skip('版の座標が無い '+made.uv)
  const glyphs=glyphsOf(p)
  const {geometry,texture,count,lost,hit,bytes,over}=inkGeometry(o.geometry,p.runs,glyphs,p.size,{flip:tex.flipY,uv:made.uv,most:p.runs.length*12+4000})
  if(over){made.material.dispose();return skip('版を使う面の選び分けが必要')}
  for(const r of hit)r.on=true
  if(!count){geometry.dispose();texture.dispose();made.material.dispose();return}
  if(made.material.isShaderMaterial)made.material.uniforms.inkData.value=texture
  else{const f=made.material.onBeforeCompile;made.material.onBeforeCompile=(s,r)=>{f(s,r);s.uniforms.inkData.value=texture}}
  made.material.addEventListener('dispose',()=>texture.dispose())
  const ink=new T.Mesh(geometry,made.material)
  if(supports&&!supports(made.material,ink)){
    geometry.dispose();made.material.dispose()
    return skip('文字を描く面の版を使用')
  }
  ink.name=(o.name||'版')+' 字（輪郭）';ink.userData={ink:true,count,bytes,lost:lost.length}
  ink.renderOrder=o.material.transparent?o.renderOrder+.01:Math.min(o.renderOrder,0)-.5;ink.layers.mask=o.layers.mask;ink.frustumCulled=o.frustumCulled;ink.raycast=()=>{}
  o.add(ink);o.updateWorldMatrix(true,true);mark.mesh=ink;let k=sat.get(o.material);if(!k)sat.set(o.material,k=new Set());k.add(o)
  if(!o.userData.inkOff){o.userData.inkOff=true;o.geometry.addEventListener('dispose',()=>{for(const q of Object.values(o.userData.inks))if(q.mesh){q.mesh.geometry.dispose();q.mesh.material.dispose();q.mesh.removeFromParent();q.mesh=null;q.version=-1}})}
}
const MAPS=['map','emissiveMap','alphaMap']
// 平らな面には字の四角を重ねる。それで足りない材質は、材質の式の中で字を塗る（outline-read.js）。それも無理なら画像へ描き戻す。
export function overlay(meshes,first=0){
  const users=new Map()
  for(let i=first;i<meshes.length;i++)meshes[i].traverse?.(o=>{
    if(!o.isMesh||o.userData.ink)return
    for(const m of [o.material].flat())if(m){let u=users.get(m);if(!u)users.set(m,u=[]);u.push(o)}
  })
  for(const [m,list] of users){
    const pairs=[];if(m.uniforms){for(const [name,u] of Object.entries(m.uniforms)){const p=penOf(u?.value);if(p&&uses(sourceOf(m),name))pairs.push({name,tex:u.value,p})}}else for(const name of MAPS){const p=penOf(m[name]);if(p)pairs.push({name,tex:m[name],p})}
    for(const q of pairs)q.p.met=true
    if(!pairs.length||!reads(m)&&pairs.every(q=>!q.p.runs.length))continue
    // 字の仕組みの誤りで館が開かなくなることのないよう、館ごとに受け止め、字は画像へ戻す。
    let why=reads(m)?'済み':null,bad=null
    try{
    if(!why)for(const o of list){
      if(Array.isArray(o.material))why='材質が複数'
      else for(const q of pairs){why=seat(o,q.name,q.tex,q.p);if(why)break}
      if(why)break
    }
    if(!why)continue
    for(const o of new Set([...list,...sat.get(m)||[]]))unseat(o,m)
    sat.delete(m)
    bad=reader(m,pairs.map(q=>({...q,glyphs:glyphsOf(q.p)})),supports?test=>list.every(o=>supports(test,o)):null)
    }catch(error){bad='誤り '+error.message;console.warn('輪郭の字',list[0].name,error)}
    if(bad==='文字を原画へ合成')report.originals++
    if(report.skipped.length<512&&(why!=='済み'||bad))report.skipped.push([list[0].name,pairs.map(q=>q.name).join(),why,bad||'式の中で塗る'])
    if(bad)for(const {p,tex} of pairs)if(p.done!==p.turn){p.done=p.turn;if(p.bake(true)>0)tex.needsUpdate=true}
  }
}
// 館の更新のたびに呼ぶ。版を描き足した時と、読み込み直後のしばらくだけ見直す。
export function watcher(meshes,first){
  let last=-1,calm=0
  return ()=>{if(last!==version){last=version;calm=0;overlay(meshes,first)}else if(calm<600&&++calm%30===0)overlay(meshes,first)}
}

// 棟の一覧に入らず、場面へ直接加わる店や展示もある。相手の見つからない版だけを、間隔を空けながら会場全体から探す。
const loose=new Set()
// 館を外した後にも、棚の親は棚を含む部屋のまま残る。会場までたどれた物だけを追跡する。
// 更新の間だけ対象を強く参照し、同時に読み込まれた別の館に居残らせない。
function follow(list,had){
  const live=[]
  loose.add({refs:list.map(o=>new WeakRef(o)),live,run:watcher(live,0),had,age:0})
}
function inScene(o,scene){for(;o;o=o.parent)if(o===scene)return true;return false}
// 同じ版を貼った面が、近づいた時などに後から足されることもある。足された物を控え、次の更新で字を付ける。
const fresh=[],join=T.Object3D.prototype.add
T.Object3D.prototype.add=function(...a){for(const o of a)if(o?.isObject3D&&!o.userData.ink)fresh.push(o);return join.apply(this,a)}
const late=()=>{
  const list=new Set()
  for(const top of fresh)top.traverse(o=>{
    if(!o.isMesh||o.userData.ink||o.userData.inks||!o.material)return
    if([o.material].flat().some(m=>!reads(m)&&(m.uniforms?Object.values(m.uniforms).some(u=>penOf(u?.value)):MAPS.some(k=>penOf(m[k])))))list.add(o)
  })
  fresh.length=0;if(list.size)follow([...list],false)
}
let tick=0,wait=4,known=0
export function tend(scene){
  if(fresh.length)late()
  for(const q of loose){
    let held=0
    for(const ref of q.refs){
      const m=ref.deref()
      if(!m)continue
      held++
      if(inScene(m,scene))q.live.push(m)
    }
    if(!q.live.length){if(!held||q.had||++q.age>600)loose.delete(q);continue}
    q.had=true
    try{q.run()}finally{q.live.length=0}
  }
  if(count!==known){known=count;wait=4;tick=0}
  if(!lone.size||++tick<wait)return
  tick=0;wait=Math.min(wait*2,1800);let left=0
  for(const w of lone){const p=w.deref();if(!p||p.met)lone.delete(w);else if(p.runs.length)left++}
  if(!left)return
  const found=[],seenMaterial=new Map()
  const has=m=>{let v=seenMaterial.get(m);if(v===undefined){v=m.uniforms?Object.values(m.uniforms).some(u=>{const p=penOf(u?.value);return p&&!p.met}):MAPS.some(k=>{const p=penOf(m[k]);return p&&!p.met});seenMaterial.set(m,v)}return v}
  scene.traverse(o=>{if(o.isMesh&&!o.userData.ink&&o.material&&[o.material].flat().some(has))found.push(o)})
  if(found.length){follow(found,true);wait=4}
}
