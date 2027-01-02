// C12 タイ館の館内を組む道具。座標は hall-c12-plan.js と同じ（uが東、dが北、yが高さ）。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

import {X0,Z0,C,S,world} from './hall-c12-plan.js'
export function noise(seed){
 let a=seed>>>0
 return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}

const paint=new Map()
export const rgb=c=>{
 if(Array.isArray(c))return c
 // 再訪時の描画準備で作る関数は区画の配列を参照する。共通の色表には数値だけを残す。
 if(typeof c!=='number')return new T.Color(c).toArray()
 if(!paint.has(c))paint.set(c,new T.Color(c).toArray())
 return paint.get(c)
}
export const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return p.map((v,i)=>v+(q[i]-v)*t)}

// 面の仕上げ番号。頂点のuv.xへ番号、uv.yへ発光の強さを入れる。
export const MATTE=0,PLANK=1,EPOXY=2,VENEER=3,RIBS=4,GLOW=5,TILES=6,METAL=7,CLOTH=8,WEAVE=9

const base=varying+air+`
uniform float captureFloor;
float hash1(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float value2(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
 return mix(mix(hash1(i),hash1(i+vec2(1.,0.)),f.x),mix(hash1(i+vec2(0.,1.)),hash1(i+vec2(1.,1.)),f.x),f.y);}
vec2 plan(vec3 p){vec2 q=p.xz-vec2(${X0},${Z0});return vec2(${C}*q.x-(${S})*q.y,-(${S})*q.x-${C}*q.y);}
// 各室の明るさ。広間と物販はガラスの昼光、上映室は暗転、展示は間接光、料理の奥は明るい。
vec3 roomLight(vec2 q,float y,float dark){
 float hall=step(54.35,q.y),film=step(39.3,q.y)*(1.-hall),shop=1.-smoothstep(13.6,15.2,q.y);
 float show=(1.-hall)*(1.-film)*(1.-shop);
 vec3 light=hall*mix(vec3(.86,.83,.78),vec3(.62,.52,.41),dark);
 light+=film*vec3(.125,.122,.14);
 float bright=1.-smoothstep(17.4,19.2,q.y);
 // 医療施設の壁は円い看板の背面光を受けて明るい。
 // 仕切りの陰では途切れ、通路の側へは次第に落ちる。
 float ring=q.y>29.1?smoothstep(3.5,4.3,q.x)*(1.-smoothstep(29.1,33.5,q.y)):q.y<23.49?(1.-smoothstep(3.5,4.1,q.x))*smoothstep(20.6,23.49,q.y):1.;
 light+=show*mix(vec3(.38,.375,.37)*(1.+.95*ring),vec3(.80,.74,.65),bright)*mix(1.,.40,smoothstep(3.1,5.4,y))*mix(1.,.82,dark);
 light+=shop*mix(vec3(.94,.90,.83),vec3(.72,.62,.49),dark)*mix(1.,.72,smoothstep(4.5,8.,y));
 return light;
}`

function solidMaterial(light){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:light.uniforms,
  fragmentShader:base+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  if(dot(n,eye)<0.)n=-n;
  float kind=floor(U.x+.5),dark=max(night,after);
  vec2 q=plan(P);
  // 面に沿う横の座標。模様の間隔をmで保つ。
  vec2 along=normalize(vec2(n.z,-n.x)+vec2(.00001,0.));
  float s=abs(n.y)>.7?q.x:dot(P.xz,along),t=abs(n.y)>.7?q.y:P.y;
  float far=max(fwidth(s),fwidth(t));
  vec3 lit=roomLight(q,P.y,dark);
  float form=.70+.24*abs(n.y)+.10*n.x-.08*n.z;
  if(n.y>.7)form=1.;
  vec3 tint=col;
  float edge=pow(1.-sat(dot(n,eye)),3.);
  vec3 extra=vec3(0.);
  if(kind>.5&&kind<1.5){
   float lane=floor(q.x/.152),seam=abs(fract(q.x/.152)-.5),butt=abs(fract(q.y/1.82+hash1(vec2(lane,3.)))-.5);
   float board=hash1(vec2(lane,floor(q.y/1.82+hash1(vec2(lane,3.)))));
   float grain=value2(vec2(q.x*46.,q.y*2.4+board*19.));
   tint*=mix(1.,.80+.30*board+.17*(grain-.5),1.-smoothstep(.03,.2,far));
   tint*=1.-.42*(1.-smoothstep(.02,.09,far))*max(smoothstep(.485,.497,seam),smoothstep(.4975,.4995,butt));
   extra+=vec3(.13,.12,.10)*edge*lit;
  }else if(kind>1.5&&kind<2.5){
   tint*=.965+.07*value2(q*1.7);
   // 樹脂床の映り込みと、天井の投光器の落ちる位置。
   vec2 cell=fract(vec2(q.x/2.7+.13,q.y/3.3+.31))-.5;
   float pool=exp(-9.*dot(cell,cell))*step(14.4,q.y)*step(q.y,39.3);
   lit*=1.+.85*pool;extra+=lit*.20*edge;
  }else if(kind>2.5&&kind<3.5){
   float panel=hash1(vec2(floor(s/.9),7.));
   float grain=value2(vec2(s*74.+panel*31.,t*2.1+panel*9.))*.6+value2(vec2(s*19.,t*.7+panel*5.))*.4;
   tint*=mix(1.,.83+.33*grain,1.-smoothstep(.02,.16,far));
  }else if(kind>3.5&&kind<4.5){
   float rib=abs(fract(s/.047)-.5),keep=1.-smoothstep(.009,.032,far);
   tint*=mix(.72,mix(.36,1.05,smoothstep(.10,.24,rib)),keep);
  }else if(kind>4.5&&kind<5.5){
   gl_FragColor=vec4(haze(col*U.y*mix(1.,.80,dark),P),1.);return;
  }else if(kind>5.5&&kind<6.5){
   // 上映の一場面（通し映像6:50〜7:10）。段ごとに互い違いの木の板片を壁と突き出す箱へ投影する。
   float row=floor(P.y/.62),slide=hash1(vec2(row,2.))*.7;
   float col1=floor((s+slide)/.205),fx=fract((s+slide)/.205),fy=fract(P.y/.62);
   float drop=.20*hash1(vec2(col1,row));
   float body=smoothstep(.10,.16,fx)*(1.-smoothstep(.80,.86,fx))*smoothstep(drop,drop+.05,fy);
   float tone=.52+.62*hash1(vec2(col1,row+9.));
   vec3 slat=mix(vec3(.17,.075,.036),vec3(.93,.52,.27),tone*fy*.9+.08);
   vec3 scene=mix(vec3(.012,.011,.014),slat*tone,body);
   float fade=smoothstep(.0,.75,P.y)*(1.-smoothstep(6.4,8.3,P.y));
   gl_FragColor=vec4(haze(col*scene*U.y*fade*mix(1.,.80,dark)+col*.012,P),1.);return;
  }else if(kind>6.5&&kind<7.5){
   vec3 r=reflect(-eye,n);
   float line=smoothstep(.2,.9,.5+.5*sin(7.*r.y+4.*r.x+2.*r.z));
   tint*=.52+.70*line;extra+=lit*.22*edge;
  }else if(kind>7.5&&kind<8.5){
   float fold=.5+.5*sin(s*31.+1.4*sin(s*7.3));
   tint*=mix(.80,.56+.58*fold,1.-smoothstep(.02,.09,far));
  }else if(kind>8.5){
   vec2 g=abs(fract(vec2(q.x,q.y)/.056)-.5);
   tint*=.62+.55*smoothstep(.12,.18,abs(g.x+g.y-.5));
  }
  vec3 result=tint*lit*form+extra+tint*U.y;
  gl_FragColor=vec4(haze(result,P),1.);
 }`})
}
// 文字・図・背面照明の光。画像の地は透明で、頂点色を掛ける。u座標に2を足した面は発光。
function inkMaterial(light,atlas){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{...light.uniforms,hallPrint:{value:atlas}},fragmentShader:base+`
 uniform sampler2D hallPrint;
 void main(){
  if(P.y<captureFloor)discard;
  float glow=step(1.5,U.x);
  vec4 t=texture2D(hallPrint,vec2(U.x-2.*glow,U.y));
  if(t.a<.004)discard;
  vec3 pigment=t.rgb/max(t.a,.004);
  float dark=max(night,after);
  vec3 lit=mix(roomLight(plan(P),P.y,dark)*.94,vec3(mix(1.,.80,dark)),glow);
  gl_FragColor=vec4(haze(pigment*pigment*col*lit,P),t.a);
 }`})
 m.forceSinglePass=true
 return m
}
function glassMaterial(light){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:light.uniforms,fragmentShader:base+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));
  if(dot(n,eye)<0.)n=-n;
  float dark=max(night,after),edge=pow(1.-sat(dot(n,eye)),3.2);
  vec2 q=plan(P),c=plan(cameraPosition);
  vec3 r=reflect(-eye,n);
  // uv.x=1 は外装のガラス。館外から見るときだけ空と前庭を映し、夜は館内の灯りが透ける。
  float shell=step(.5,U.x),outside=max(step(61.72,c.y)*step(61.5,q.y),max(step(c.y,.01)*step(q.y,.3),step(11.4,c.x)*step(10.,q.x)));
  vec3 sheen=mix(vec3(.16,.154,.143)*mix(.84,.105,dark),atmosphere(r)*mix(.70,.108,dark),smoothstep(-.11,.32,r.y));
  vec3 lit=roomLight(q,P.y,dark);
  float glint=smoothstep(.86,1.,sin(9.*r.x+5.*r.z+3.*r.y));
  vec3 tone=mix(col*lit*(.55+.5*edge)+lit*glint*.35,sheen+col*.05,shell);
  float a=mix(U.y+.46*edge+.10*glint,mix(.075+.32*edge,mix(.60,.20,dark)+.34*edge,outside),shell);
  // 北の妻のガラスを外から見た時。昼は濃いガラスに前庭とリングが映り、夜は木の内装が暖かく透ける（HETGALLERY 昼2・3・5枚目と夜7・8枚目、会期散策 230秒、487番）。
  if(shell>.5&&c.y>61.72&&q.y>61.5){
   vec3 seen=mix(vec3(.110,.104,.096),mix(vec3(.125,.088,.062),atmosphere(r)*.46,smoothstep(.14,.24,r.y)),smoothstep(-.05,.0,r.y));
   float slat=.78+.40*hash1(vec2(floor(q.x/.74),5.));
   vec3 warm=vec3(1.02,.66,.31)*slat*(.60+.40*smoothstep(0.,5.,P.y));
   tone=mix(seen,warm,dark);a=mix(.80,.60,dark)+.14*edge;
  }
  gl_FragColor=vec4(haze(tone,P),min(.94,a));
 }`})
 m.forceSinglePass=true
 return m
}

// 直線と円弧だけの看板書体。実物の切文字は一定幅で角だけが丸い。寸法は字高1に対する芯線。
function arc(cx,cy,rx,ry,a,b,n=7){
 return Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)]})
}
const round=(w,h,r=w/2,n=7)=>[...arc(w-r,h-r,r,r,0,90,n),...arc(r,h-r,r,r,90,180,n),...arc(r,r,r,r,180,270,n),...arc(w-r,r,r,r,270,360,n)]
const glyphs={
 '0':[.46,(w,h)=>[[round(w,h),1]]],
 '1':[.30,(w,h)=>[[[[0,h*.74],[w,h],[w,0]]]]],
 '2':[.46,(w,h)=>[[[...arc(w/2,h-w/2,w/2,w/2,172,-22,9),[0,0],[w,0]]]]],
 '3':[.45,(w,h)=>[[[...arc(w/2,h-w*.47,w*.47,w*.47,165,-62,8),[w*.44,h*.53]]],[[[w*.44,h*.53],...arc(w/2,w*.5,w/2,w/2,62,-165,9)]]]],
 '4':[.50,(w,h)=>[[[[w*.62,h],[0,h*.24],[w,h*.24]]],[[[w*.74,h*.50],[w*.74,0]]]]],
 '5':[.45,(w,h)=>[[[[w*.94,h],[w*.09,h],[w*.04,h*.54],...arc(w*.5,h*.31,w*.5,h*.31,112,-160,10)]]]],
 '6':[.46,(w,h)=>[[round(w,h*.60,w*.5),1],[[[w*.62,h],[w*.02,h*.38]]]]],
 '7':[.44,(w,h)=>[[[[0,h],[w,h],[w*.28,0]]]]],
 '8':[.46,(w,h)=>[[round(w,h*.53,w*.47),1],[round(w*.90,h*.47,w*.42).map(([x,y])=>[x+w*.05,y+h*.53]),1]]],
 '9':[.46,(w,h)=>[[round(w,h*.60,w*.5).map(([x,y])=>[x,y+h*.40]),1],[[[w*.38,0],[w*.98,h*.62]]]]],
 A:[.56,(w,h)=>[[[[0,0],[w/2,h],[w,0]]],[[[w*.17,h*.30],[w*.83,h*.30]]]]],
 B:[.46,(w,h)=>[[[[0,0],[0,h],...arc(w*.60,h*.76,w*.32,h*.24,90,-90,6),[0,h*.52]]],[[[w*.55,h*.52],...arc(w*.62,h*.26,w*.38,h*.26,90,-90,6),[0,0]]]]],
 C:[.47,(w,h)=>[[[...arc(w/2,h-w/2,w/2,w/2,12,180,8),...arc(w/2,w/2,w/2,w/2,180,348,8)]]]],
 D:[.48,(w,h)=>[[[[0,0],[0,h],...arc(w*.5,h-w*.5,w*.5,w*.5,90,0,6),...arc(w*.5,w*.5,w*.5,w*.5,0,-90,6)],1]]],
 E:[.41,(w,h)=>[[[[w,h],[0,h],[0,0],[w,0]]],[[[0,h*.51],[w*.88,h*.51]]]]],
 F:[.40,(w,h)=>[[[[w,h],[0,h],[0,0]]],[[[0,h*.50],[w*.86,h*.50]]]]],
 G:[.48,(w,h)=>[[[...arc(w/2,h-w/2,w/2,w/2,15,180,8),...arc(w/2,w/2,w/2,w/2,180,360,8),[w,h*.45],[w*.55,h*.45]]]]],
 H:[.48,(w,h)=>[[[[0,0],[0,h]]],[[[w,0],[w,h]]],[[[0,h*.51],[w,h*.51]]]]],
 I:[0,(w,h)=>[[[[0,0],[0,h]]]]],
 K:[.47,(w,h)=>[[[[0,0],[0,h]]],[[[w,h],[w*.05,h*.42]]],[[[w*.34,h*.62],[w,0]]]]],
 L:[.38,(w,h)=>[[[[0,h],[0,0],[w,0]]]]],
 M:[.60,(w,h)=>[[[[0,0],[0,h],[w/2,h*.30],[w,h],[w,0]]]]],
 N:[.50,(w,h)=>[[[[0,0],[0,h],[w,0],[w,h]]]]],
 O:[.48,(w,h)=>[[round(w,h),1]]],
 P:[.45,(w,h)=>[[[[0,0],[0,h],...arc(w*.62,h*.73,w*.38,h*.27,90,-90,7),[0,h*.46]]]]],
 R:[.46,(w,h)=>[[[[0,0],[0,h],...arc(w*.62,h*.74,w*.38,h*.26,90,-90,7),[0,h*.48]]],[[[w*.52,h*.48],[w,0]]]]],
 S:[.45,(w,h)=>[[[...arc(w/2,h*.76,w*.48,h*.24,28,250,9),...arc(w/2,h*.255,w*.5,h*.255,70,-152,9)]]]],
 T:[.46,(w,h)=>[[[[0,h],[w,h]]],[[[w/2,h],[w/2,0]]]]],
 U:[.48,(w,h)=>[[[[0,h],...arc(w/2,w/2,w/2,w/2,180,360,10),[w,h]]]]],
 V:[.54,(w,h)=>[[[[0,h],[w/2,0],[w,h]]]]],
 W:[.76,(w,h)=>[[[[0,h],[w*.25,0],[w*.5,h*.86],[w*.75,0],[w,h]]]]],
 Y:[.52,(w,h)=>[[[[0,h],[w/2,h*.44],[w,h]]],[[[w/2,h*.44],[w/2,0]]]]],
 '-':[.22,(w,h)=>[[[[0,h*.42],[w,h*.42]]]]]
}

// 画像を使わず、描いた文字と図の置き場を実行時に一枚だけ作る。
export function printer(items,mobile){
 const canvas=document.createElement('canvas'),spots=new Map(),W0=2048
 let g=pen(canvas.getContext('2d'),inkLetters)
 const family=['"DIN Alternate","Barlow","Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",sans-serif','"Thonburi","Leelawadee UI","Noto Sans Thai","Sarabun",sans-serif']
 const font=(item,line,i)=>`${item.w||600} ${item.sizes?.[i]||item.size}px ${family[/[\u0e00-\u0e7f]/.test(line)?1:0]}`
 // 書体は端末ごとに違うため、先に幅を測り、高い順に棚へ詰めて必要な高さだけを確保する。
 const list=Object.entries(items).map(([name,item])=>{
  if(item.draw)return {name,item,W:item.box[0],H:item.box[1]}
  const step=item.sizes?.map(v=>v*1.34)||item.lines.map(()=>item.size*1.34)
  let W=0;for(const [i,line] of item.lines.entries()){if(line==='━')continue;g.font=font(item,line,i);W=Math.max(W,g.measureText(line).width)}
  return {name,item,step,W:Math.min(W0-12,Math.ceil(W)+8),H:Math.ceil(step.reduce((p,q)=>p+q,0))+6}
 }).sort((p,q)=>q.H-p.H)
 let x=6,y=6,h=0
 for(const e of list){if(x+e.W>W0-6){x=6;y+=h+6;h=0}e.x=x;e.y=y;x+=e.W+6;h=Math.max(h,e.H)}
 const H0=y+h+6,k=Math.min(mobile?.72:1,4096/H0)
 canvas.width=Math.round(W0*k);canvas.height=Math.round(H0*k)
 g=pen(canvas.getContext('2d'),inkLetters);g.scale(canvas.width/W0,canvas.height/H0)
 for(const {name,item,step,W,H,x,y} of list){
  g.save();g.translate(x,y)
  if(item.draw){g.beginPath();g.rect(0,0,W,H);g.clip();item.draw(g,W,H)}
  else{
   g.fillStyle='#fff';g.textBaseline='alphabetic';g.textAlign=item.align||'left'
   let b=3
   for(const [i,line] of item.lines.entries()){
    b+=step[i]
    // 出典の上に引かれた短い横線。
    if(line==='━'){const w=item.rule||60;g.fillRect(g.textAlign==='center'?W/2-w/2:4,b-step[i]*.55,w,3);continue}
    g.font=font(item,line,i)
    g.fillText(line,g.textAlign==='center'?W/2:4,b-step[i]*.27,W-6)
   }
  }
  g.restore();spots.set(name,[x/W0,y/H0,W/W0,H/H0,W/H])
 }
 const map=new T.CanvasTexture(canvas);map.flipY=false;map.premultiplyAlpha=true; // 式が不透明度で割るので、掛けて渡す。割るだけだと縁が何倍も光る
 map.anisotropy=mobile?2:8
 return {map,spots,free(){map.dispose();canvas.width=canvas.height=1}}
}

export function builder(meshes,light,print){
 const owned=[]
 function batch(name,type){
  const pos=[],cs=[],uv=[],ix=[]
  function vertex(p,c,a,b){pos.push(...world(p[0],p[1],p[2]));cs.push(c[0],c[1],c[2]);uv.push(a,b);return pos.length/3-1}
  // p,q,r,s を周回順で渡す。色は1色または4頂点別。
  function quad(p,q,r,s,color,kind=0,glow=0){
   const many=Array.isArray(color)&&Array.isArray(color[0]),a=many?color:null,c=many?null:rgb(color)
   const i=vertex(p,a?a[0]:c,kind,glow);vertex(q,a?a[1]:c,kind,glow);vertex(r,a?a[2]:c,kind,glow);vertex(s,a?a[3]:c,kind,glow)
   ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  function tri(p,q,r,color,kind=0,glow=0){const c=rgb(color),i=vertex(p,c,kind,glow);vertex(q,c,kind,glow);vertex(r,c,kind,glow);ix.push(i,i+1,i+2)}
  const wall=(a,b,low,top,c,kind,glow)=>quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],typeof top==='function'?top(b[0],b[1]):top,b[1]],[a[0],typeof top==='function'?top(a[0],a[1]):top,a[1]],c,kind,glow)
  const flat=(u0,u1,d0,d1,y,c,kind,glow)=>quad([u0,y,d0],[u1,y,d0],[u1,y,d1],[u0,y,d1],c,kind,glow)
  function box(u0,u1,y0,y1,d0,d1,c,kind,glow,skip=''){
   if(!skip.includes('s'))wall([u0,d0],[u1,d0],y0,y1,c,kind,glow)
   if(!skip.includes('n'))wall([u1,d1],[u0,d1],y0,y1,c,kind,glow)
   if(!skip.includes('w'))wall([u0,d1],[u0,d0],y0,y1,c,kind,glow)
   if(!skip.includes('e'))wall([u1,d0],[u1,d1],y0,y1,c,kind,glow)
   if(!skip.includes('t'))flat(u0,u1,d0,d1,y1,c,kind,glow)
   if(!skip.includes('b')&&y0>.06)flat(u0,u1,d0,d1,y0,c,kind,glow)
  }
  // 任意方向の管・瓶・円錐台。
  function pipe(a,b,r,c,kind=0,n=8,end=r,cap=true,glow=0){
   const color=rgb(c),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)
   if(L<1e-6)return
   const t=[dx/L,dy/L,dz/L],e=Math.abs(t[1])>.9?[1,0,0]:[0,1,0]
   let p=[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];const m=Math.hypot(...p);p=p.map(v=>v/m)
   const q=[t[1]*p[2]-t[2]*p[1],t[2]*p[0]-t[0]*p[2],t[0]*p[1]-t[1]*p[0]],i=pos.length/3
   for(let j=0;j<n;j++){
    const w=j/n*Math.PI*2,co=Math.cos(w),si=Math.sin(w),v=k=>p[k]*co+q[k]*si
    vertex([a[0]+r*v(0),a[1]+r*v(1),a[2]+r*v(2)],color,kind,glow);vertex([b[0]+end*v(0),b[1]+end*v(1),b[2]+end*v(2)],color,kind,glow)
    const k=i+2*j,l=i+2*((j+1)%n);ix.push(k,l,l+1,k,l+1,k+1)
    if(cap&&j>1)ix.push(i,k,k-2,i+1,k-1,k+1)
   }
  }
  function orb(u,y,d,r,c,kind=0,n=12,glow=0,cut=0,sy=1){
   const color=rgb(c),m=Math.max(4,Math.round(n*.6)),i=pos.length/3
   for(let j=0;j<=m;j++){
    const a=Math.PI*(j/m)*(1-cut),R=r*Math.sin(a)
    for(let k=0;k<n;k++){
     const b=k/n*Math.PI*2;vertex([u+R*Math.cos(b),y+r*sy*Math.cos(a),d+R*Math.sin(b)],color,kind,glow)
     if(j){const p=i+j*n+k,q=i+j*n+(k+1)%n;ix.push(p,q,q-n,p,q-n,p-n)}
    }
   }
  }
  function finish(){
   if(!ix.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(ix);geo.computeBoundingSphere()
   const mat=type==='ink'?inkMaterial(light,print.map):type==='glass'?glassMaterial(light):solidMaterial(light)
   const m=new T.Mesh(geo,mat);m.name='C12 '+name;m.userData.group=7
   if(type)m.renderOrder=type==='ink'?3:5
   meshes.push(m);owned.push(m)
   return m
  }
  return {quad,tri,wall,flat,box,pipe,orb,vertex,finish,ix,get size(){return pos.length/3}}
 }
 return {batch,owned}
}

// 壁へ向かって右をs、手前をhとする面。okは立体、inkは掲示、airはガラス。
// bend(s,y) を渡すと、面を球などの曲面に沿わせる。
export function facing(o,r,{ok,ink,air,print},bend){
 const L=Math.hypot(...r),ru=r[0]/L,rd=r[1]/L
 const at=(s,y,h=0)=>{if(bend)h+=bend(s,y);return [o[0]+s*ru+h*rd,y,o[1]+s*rd-h*ru]}
 function rect(s,y,w,h,out,c,kind,glow){ok.quad(at(s,y,out),at(s+w,y,out),at(s+w,y+h,out),at(s,y+h,out),c,kind,glow)}
 function block(s,y,w,h,a,b,c,kind,glow,face=true){
  if(face)rect(s,y,w,h,b,c,kind,glow)
  ok.quad(at(s,y,a),at(s+w,y,a),at(s+w,y,b),at(s,y,b),c,kind,glow);ok.quad(at(s,y+h,a),at(s+w,y+h,a),at(s+w,y+h,b),at(s,y+h,b),c,kind,glow)
  ok.quad(at(s,y,a),at(s,y+h,a),at(s,y+h,b),at(s,y,b),c,kind,glow);ok.quad(at(s+w,y,a),at(s+w,y+h,a),at(s+w,y+h,b),at(s+w,y,b),c,kind,glow)
 }
 // 上下で色の変わる円板。half は床で切れる半円。
 function disc(s,y,r,a,b,c,c2=c,{glow=0,kind=0,n=36,half=false,rim=c,batch=ok,sx=1}={}){
  const lo=rgb(c2),hi=rgb(c),N=half?n/2:n,tone=t=>lo.map((v,i)=>v+(hi[i]-v)*t)
  const point=j=>{const w=(half?Math.PI:Math.PI*2)*j/N;return [s+sx*r*Math.cos(w),y+r*Math.sin(w)]}
  const i=batch.vertex(at(s,y,b),tone(half?0:.5),kind,glow)
  for(let j=0;j<=N;j++){const [p,q]=point(j);batch.vertex(at(p,q,b),tone(half?(q-y)/r:.5+.5*(q-y)/r),kind,glow);if(j)batch.ix.push(i,i+j,i+j+1)}
  if(b>a)for(let j=0;j<N;j++){const [p,q]=point(j),[m,k]=point(j+1);batch.quad(at(p,q,a),at(m,k,a),at(m,k,b),at(p,q,b),rim,kind,glow*.5)}
 }
 function image(name,s,y,w,h,out=.012,c=0xffffff,glow=0,part=1,from=0){
  const e=print.spots.get(name);if(!e)throw Error('C12 掲示がありません '+name)
  const t=rgb(c),f=glow?2:0,k=glow||1,v=t.map(x=>x*k)
  const nx=bend?10:1,ny=bend?6:1,i=ink.size
  for(let k=0;k<=ny;k++)for(let j=0;j<=nx;j++)ink.vertex(at(s+w*j/nx,y+h*k/ny,out),v,e[0]+e[2]*j/nx+f,e[1]+e[3]*(from+(part-from)*(1-k/ny)))
  for(let k=0;k<ny;k++)for(let j=0;j<nx;j++){const q=i+k*(nx+1)+j;ink.ix.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}
 }
 // 高さを保ち、端末の書体が違っても定めた幅へ収める。
 function text(name,s,y,h,{c=0xffffff,out=.012,glow=0,max=99,align=0}={}){
  let w=print.spots.get(name)[4]*h
  if(w>max){y+=h*(1-max/w)/2;h*=max/w;w=max}
  image(name,s-w*align,y,w,h,out,c,glow);return w
 }
 // 切文字。面・小口・端を持つ帯をつなぐ。
 function letters(str,s,y,h,{t=.15,gap=.13,a=.0,b=.05,c=0xffffff,side=c,glow=0,space=.30,wide=1,width=0,measure=false}={}){
  // width を与えると、全長がその幅になるよう字間を決める。
  if(width){const m=v=>letters(str,s,y,h,{t,gap:v,space,wide,measure:true}),z=m(0);gap=(width-z)/(m(1)-z)}
  const T1=t*h;let x=0;const list=[]
  for(const ch of str){
   if(ch===' '){x+=space*h;continue}
   const [w,make]=glyphs[ch],W=w*h*(1-t)*wide
   list.push([x+T1/2,make(W,h-T1)]);x+=W+T1+gap*h
  }
  const total=x-gap*h
  if(measure)return total
  const color=typeof c==='function'?c:()=>c
  for(const [off,paths] of list)for(const [pts,closed] of paths){
   const p=pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>h*.002)
   if(closed&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<h*.002)p.pop()
   const n=p.length,dir=i=>{const q=p[(i+1)%n],v=p[i],m=Math.hypot(q[0]-v[0],q[1]-v[1]);return [(q[0]-v[0])/m,(q[1]-v[1])/m]}
   const edge=p.map((q,i)=>{
    const d0=closed||i?dir((i+n-1)%n):dir(0),d1=closed||i<n-1?dir(i):d0
    let nx=-(d0[1]+d1[1]),ny=d0[0]+d1[0];const m=Math.hypot(nx,ny)||1;nx/=m;ny/=m
    const f=Math.min(1.9,1/Math.max(.35,nx*-d1[1]+ny*d1[0]))*T1/2
    return [[q[0]+nx*f,q[1]+ny*f],[q[0]-nx*f,q[1]-ny*f]]
   })
   const P=([X,Y],o)=>at(s+off+X,y+T1/2+Y,o),K=([X,Y])=>rgb(color((off+X)/total,(Y+T1/2)/h))
   for(let i=0;i<(closed?n:n-1);i++){
    const [A,B]=edge[i],[D,E]=edge[(i+1)%n]
    ok.quad(P(A,b),P(D,b),P(E,b),P(B,b),[K(A),K(D),K(E),K(B)],glow?GLOW:MATTE,glow)
    ok.quad(P(A,a),P(D,a),P(D,b),P(A,b),side,MATTE,0);ok.quad(P(B,a),P(E,a),P(E,b),P(B,b),side,MATTE,0)
   }
   if(!closed)for(const i of [0,n-1])ok.quad(P(edge[i][0],a),P(edge[i][1],a),P(edge[i][1],b),P(edge[i][0],b),side,MATTE,0)
  }
  return total
 }
 // 円板の裏から壁へ漏れる光。床に接する半円は上半分だけ、壁の上端 lid を越える分は切る。
 const halo=(s,y,r,k=1,c=0xfff1b0,half=false,lid=99)=>{const R=r*1.34,low=half?y:y-R,top=Math.min(lid,y+R);image('輪光',s-R,low,2*R,top-low,.006,c,k,half?.5:1,(y+R-top)/(2*R))}
 return {at,rect,block,disc,image,text,letters,halo}
}
