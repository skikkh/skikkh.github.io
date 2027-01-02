import * as T from './lib/three.module.min.js'
import {SHAPES} from './outline-shape.js'
// 字を画像にせず、字の輪郭の曲線から塗る部品。どの距離でも、拡大しても、縁がぼけない。
// 画素に入る面積を輪郭から計算するので、離れて小さくなった字も途切れない。
// 1字は四角1枚。輪郭は数値の表（浮動小数の点の並び）で持ち、版ごとに描画は1回。
// 使い方は 共通部品/一覧.md の「輪郭の字」。輪郭の出所は Noto Sans CJK JP／Noto Serif CJK JP（SIL Open Font License 1.1）。
const B='-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz~',D=new Int8Array(128).fill(-1);[...B].forEach((c,i)=>D[c.charCodeAt(0)]=i)
const BANDS=16,WIDE=1024
// 輪郭の文字列を、縦に単調な二次曲線の並び [x0,y0,x1,y1,x2,y2]（1em=1000、y上向き）へ戻す。
export function curvesOf(path){
  const list=[];let i=0,x=0,y=0
  const n=()=>{let v=0,s=0,d;do{d=D[path.charCodeAt(i++)];v|=(d&31)<<s;s+=5}while(d&32);return v&1?-(v>>1):v>>1}
  while(i<path.length){
    const op=path[i++]
    if(op==='!'){x+=n();y+=n();continue}
    const x0=x,y0=y;let mx,my
    if(op===','){mx=x+n();my=y+n();x=mx+n();y=my+n()}else{x+=n();y+=n();mx=(x0+x)/2;my=(y0+y)/2}
    if(y!==y0)list.push([x0,y0,mx,my,x,y])
  }
  return list
}
// 図形も字と同じ塗り方をする。1辺1の枠に入る形で、下線・札の円・飾りを画像にしないために使う。
const TURN=Math.PI*2,arc=(x,y,r,a,b,n=16)=>{const out=[],step=(b-a)/n,k=r/Math.cos(step/2);for(let i=0;i<n;i++){const p=a+i*step,m=p+step/2,q=p+step;out.push([x+r*Math.cos(p),y+r*Math.sin(p),x+k*Math.cos(m),y+k*Math.sin(m),x+r*Math.cos(q),y+r*Math.sin(q)])}return out}
const poly=v=>v.map((p,i)=>{const q=v[(i+1)%v.length];return [p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2,q[0],q[1]]})
// 四分円2つが重なる葉。角(0,0)から(1,1)。
const leaf=(k=1,o=0)=>[...arc(1-o,o,k,Math.PI,Math.PI/2),...arc(o,1-o,k,0,-Math.PI/2)]
export const SHAPE={square:'\ue000',disc:'\ue001',half:'\ue002',point:'\ue003',leaf:'\ue004',leafLine:'\ue005',leafDown:'\ue006'}
const DRAWN={[SHAPE.square]:()=>poly([[0,0],[1,0],[1,1],[0,1]]),[SHAPE.disc]:()=>arc(.5,.5,.5,0,TURN,32),
  [SHAPE.half]:()=>[...arc(0,.5,.5,-Math.PI/2,Math.PI/2),[0,1,0,.5,0,0]].map(c=>c.map((v,i)=>i%2?v:v*2)),
  [SHAPE.point]:()=>poly([[0,.5],[1,0],[1,1]]),[SHAPE.leaf]:()=>leaf(),
  [SHAPE.leafLine]:()=>[...leaf(),...leaf().map(c=>c.map(v=>.5+(v-.5)*.8)).map(c=>[c[4],c[5],c[2],c[3],c[0],c[1]])],
  [SHAPE.leafDown]:()=>leaf().map(c=>c.map((v,i)=>i%2?1-v:v))}
DRAWN['⧗']=()=>[...poly([[.12,.0],[.88,.0],[.5,.38]]),...poly([[.5,.38],[.88,.76],[.12,.76]])]
// 筆記体と筆文字は、原稿が最初に挙げた書体で決める。形は似た無料の書体での代用。
const hands=[[/Gyosho|行書|隷書|Kaiti/i,'brush'],[/Klee|Kyokasho/i,'klee'],[/Snell|Savoye|Chancery/i,'script'],[/Brush Script|^\W*cursive\W*$/i,'mark'],[/Bradley|Segoe Script/i,'hand']],families=new Map()
const family=f=>{let k=families.get(f);if(!k){const first=String(f).split(',')[0];families.set(f,k=hands.find(h=>h[0].test(first))?.[1]||(/mincho|serif|times|georgia|明朝|garamond|bodoni|didot/i.test(String(f).replace(/sans-serif/gi,''))?'serif':'sans'))}return k}
// 字の表。data は {'sans-400':{字:[送り幅,輪郭]},…}。無い字は null を返し、止めない。
export function typeface(data){
  const made=new Map()
  function find(ch,weight=400,name=''){
    const kind=family(name),bold=weight>=600?'700':'400',other=bold==='700'?'400':'700',order=kind==='serif'||kind==='sans'?[kind+'-'+bold,'sans-'+bold,kind+'-'+other,'sans-400','sans-700']:[kind+'-'+bold,kind+'-'+other,...kind==='brush'||kind==='klee'?['serif-'+bold]:[],'sans-'+bold,'sans-400','sans-700']
    for(const key of order)if(data[key]?.[ch])return [key,data[key][ch]]
    return null
  }
  function glyph(ch,weight,name){
    if(ch.length>2){if(made.has(ch))return made.get(ch);if(SHAPES.has(ch))return SHAPES.get(ch)}
    if(DRAWN[ch]){if(!made.has(ch))made.set(ch,{id:ch,font:'図形',ch,curves:DRAWN[ch]().filter(c=>Math.abs(c[5]-c[1])>1e-9).map(c=>c.map(v=>v*1000)),adv:1,x0:0,x1:1,y0:-1,y1:0});return made.get(ch)}
    const hit=find(ch,weight,name);if(!hit)return null
    const id=hit[0]+ch;let g=made.get(id)
    if(!g){
      const curves=curvesOf(hit[1][1]);let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
      for(const c of curves){x0=Math.min(x0,c[0],c[2],c[4]);x1=Math.max(x1,c[0],c[2],c[4]);y0=Math.min(y0,c[1],c[5]);y1=Math.max(y1,c[1],c[5])}
      if(!curves.length)x0=x1=y0=y1=0
      made.set(id,g={id,font:hit[0],ch,curves,adv:hit[1][0]/1000,x0:x0/1000,x1:x1/1000,y0:-y1/1000,y1:-y0/1000})
    }
    return g
  }
  // 切り抜きに使う、閉じた輪の並び（1em=1000、縦は上向き）。形や縁取りには無い。
  glyph.loops=(ch,weight,name)=>{const g=glyph(ch,weight,name),v=g&&data[g.font]?.[g.ch];return v?loopsOf(v[1]):null}
  // つなげて書く文字（アラビアなど）の文。並べた結果を表に持つ。[送り幅,[字の番号,横,縦,…]]
  glyph.word=(text,weight=400)=>data.words?.[String(text).trim()]?.[weight>=600?700:400]||null
  // 縁取り。輪郭を wide/2（1em=1）だけ外へ広げた形。細い線は、内側も同じだけ狭めて帯にする。
  glyph.expand=(ch,weight,name,wide)=>{
    const g=glyph(ch,weight,name);if(!g||g.font==='図形')return null
    const key='縁'+g.id+'|'+wide.toFixed(3);if(made.has(key))return key
    const curves=[],loops=loopsOf(data[g.font][ch][1]),h=wide*500,area=q=>q.reduce((s,c)=>s+c[0]*c[5]-c[4]*c[1],0),turn=Math.sign(loops.map(area).sort((a,b)=>Math.abs(b)-Math.abs(a))[0]||1)
    let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
    const unit=(a,b)=>{const l=Math.hypot(a,b);return l>1e-6?[b/l*turn,-a/l*turn]:null},add=(k,back)=>{
      const join=(a,b)=>{const c=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/c*k,(a[1]+b[1])/c*k]}
      for(const q of loops){
        const n0=q.map(c=>unit(c[2]-c[0],c[3]-c[1])||unit(c[4]-c[0],c[5]-c[1])),n1=q.map(c=>unit(c[4]-c[2],c[5]-c[3])||unit(c[4]-c[0],c[5]-c[1]))
        const at=q.map((c,i)=>{const o=join(n1[(i+q.length-1)%q.length],n0[i]);return [c[0]+o[0],c[1]+o[1]]})
        q.forEach((c,i)=>{const a=at[i],b=at[(i+1)%q.length],o=join(n0[i],n1[i]),m=[c[2]+o[0],Math.min(Math.max(a[1],b[1]),Math.max(Math.min(a[1],b[1]),c[3]+o[1]))]
          x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);if(a[1]!==b[1])curves.push(back?[b[0],b[1],m[0],m[1],a[0],a[1]]:[a[0],a[1],m[0],m[1],b[0],b[1]])})
      }
    }
    add(h,false);if(wide<.05)add(-h,true)
    made.set(key,{id:key,font:'縁取り',ch,curves,adv:g.adv,x0:x0/1e3,x1:x1/1e3,y0:-y1/1e3,y1:-y0/1e3});return key
  }
  return glyph
}
// 輪郭の文字列を、閉じた輪ごとの二次曲線の並びへ戻す（水平の線も残す）。
function loopsOf(path){
  const list=[];let i=0,x=0,y=0,sx=0,sy=0,q=null
  const n=()=>{let v=0,s=0,d;do{d=D[path.charCodeAt(i++)];v|=(d&31)<<s;s+=5}while(d&32);return v&1?-(v>>1):v>>1}
  const line=(X,Y)=>{if(X!==x||Y!==y)q.push([x,y,(x+X)/2,(y+Y)/2,X,Y]);x=X;y=Y},close=()=>{if(q){line(sx,sy);if(q.length>1)list.push(q)}}
  while(i<path.length){
    const op=path[i++]
    if(op==='!'){close();x+=n();y+=n();sx=x;sy=y;q=[];continue}
    if(op===','){const a=x,b=y,mx=x+n(),my=y+n();x=mx+n();y=my+n();if(x!==a||y!==b)q.push([a,b,mx,my,x,y])}else line(x+n(),y+n())
  }
  close();return list
}
// 輪郭を、画像の側の描画（遠目の縮めた字、画像へ描き戻す字）でも同じ形で塗る。曲線ごとに右の遠くまでの帯を足すと、巻き数が字の形になる。
export function glyphPath(g){
  if(g.path)return g.path
  const p=new Path2D(),X=g.x1*1000+50
  for(const c of g.curves){p.moveTo(c[0],-c[1]);p.quadraticCurveTo(c[2],-c[3],c[4],-c[5]);p.lineTo(X,-c[5]);p.lineTo(X,-c[1]);p.closePath()}
  return g.path=p
}
// 使う字の輪郭を、1枚の数値の表へ詰める。字の頭: 横帯16本ごとの [曲線の番号の始まり,本数]。
export function packGlyphs(list,more){
  const out=[],base=new Map(),push=(...v)=>{out.push(...v);return out.length/4-1}
  for(const g of list){
    const at=out.length/4;base.set(g.id,at)
    for(let i=0;i<BANDS;i++)push(0,0,0,0)
    const cs=g.curves.map(c=>{const v=c.map(q=>q/1000),far=Math.max(v[0],v[2],v[4]);return {v,far,at:(push(v[0],v[1],v[2],v[3]),push(v[4],v[5],far,0)-1)}}).sort((a,b)=>b.far-a.far)
    const lo=-g.y1,h=(g.y1-g.y0)/BANDS
    for(let b=0;b<BANDS;b++){
      const inside=cs.filter(({v})=>Math.max(v[1],v[5])>lo+b*h-1e-6&&Math.min(v[1],v[5])<lo+(b+1)*h+1e-6).map(c=>c.at)
      const start=out.length/4;out[(at+b)*4]=start;out[(at+b)*4+1]=inside.length
      while(inside.length%4)inside.push(0)
      out.push(...inside)
    }
  }
  more?.(out,base)
  const high=Math.max(1,Math.ceil(out.length/4/WIDE)),a=new Float32Array(high*WIDE*4);for(let i=0;i<out.length;i++)a[i]=out[i]
  const t=new T.DataTexture(a,WIDE,high,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true
  return {texture:t,base,bytes:a.byteLength}
}
// WebGPU で同時に使える頂点の列は8本まで。下地の6本に字の3本を足すと9本で館が開かなくなるので、色は inkRow の空いた2つに詰める（z=赤と緑を12ビットずつ、w=青）。
export const inkVertex=['attribute vec4 inkShape; attribute vec4 inkRow; varying vec2 inkP; flat varying vec4 inkG; flat varying vec3 inkC;\n','inkP=inkShape.xy;inkG=vec4(inkShape.zw,inkRow.xy);inkC=vec3(floor(inkRow.z/4096.)/4095.,mod(inkRow.z,4096.)/4095.,inkRow.w);']
// 会場の座標は数百mあり、頂点の丸めで字が下地の後ろへ入ることがある。画面の位置はそのままに、奥行きだけ約1mm手前にする（担当Lが発見）。
// 壁のすぐ前では手前の限界が13mmまで縮み、奥行きの丸め（座標600〜900mで約0.0001）が1mmを超える。丸めの分として0.0003を足す。
export const inkVertexShader=v=>inkVertex[0]+v.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/,'void inkPlace(){'+inkVertex[1])+'\nvoid main(){inkPlace();gl_Position.z+=projectionMatrix[3][2]*(.001/max(gl_Position.w,.05)+.0004)-.0003;}\n'
export const inkFragment=`uniform highp sampler2D inkData; varying vec2 inkP; flat varying vec4 inkG; flat varying vec3 inkC;
vec4 inkAt(int i){return texelFetch(inkData,ivec2(i&${WIDE-1},i>>10),0);}
// 画素の幅の中で、線より左にある割合の積み上げ。
float inkSum(float s){return s<-.5?0.:s<.5?.5*(s+.5)*(s+.5):s;}
float inkX(vec4 a,vec4 b,float y){
 float q=a.y-2.*a.w+b.y,k=a.w-a.y,c=a.y-y,r=sqrt(max(k*k-q*c,0.)),d=k+(b.y>a.y?r:-r);
 float t=clamp(abs(d)>1e-9?-c/d:0.,0.,1.);
 return mix(mix(a.x,a.z,t),mix(a.z,b.x,t),t);
}
// 画素の四角の中で字が占める面積。横帯ごとに区切るので、帯をまたいでも二重に数えない。
float inkCover(vec2 p,vec2 dx,vec2 dy){
 vec2 w=max(sqrt(dx*dx+dy*dy),vec2(1e-6));
 int head=int(inkG.x+.5);float low=inkG.z,h=inkG.w,ya=p.y-.5*w.y,yb=p.y+.5*w.y,sum=0.;
 int from=int(clamp(floor((ya-low)/h),0.,${BANDS-1}.)),to=int(clamp(floor((yb-low)/h),0.,${BANDS-1}.));
 for(int b=from;b<=to;b++){
  float lo=max(ya,low+float(b)*h),hi=min(yb,low+float(b+1)*h);if(hi<=lo)continue;
  vec4 row=inkAt(head+b),four=vec4(0.);int start=int(row.x+.5),count=int(row.y+.5);
  for(int i=0;i<count;i++){
   int j=i&3;if(j==0)four=inkAt(start+(i>>2));
   int at=int((j==0?four.x:j==1?four.y:j==2?four.z:four.w)+.5);
   vec4 e=inkAt(at+1);if(e.z<p.x-.5*w.x)break;
   vec4 s=inkAt(at);
   float y0=clamp(s.y,lo,hi),y1=clamp(e.y,lo,hi),step=y1-y0;if(step==0.)continue;
   float a=(inkX(s,e,y0)-p.x)/w.x,c=(inkX(s,e,y1)-p.x)/w.x,d=c-a;
   sum+=step*(abs(d)<1e-3?clamp(.5*(a+c)+.5,0.,1.):(inkSum(c)-inkSum(a))/d);
  }
 }
 return clamp(abs(sum)/w.y,0.,1.);
}
vec4 inkTexel(){float a=inkG.y*inkCover(inkP,dFdx(inkP),dFdy(inkP));return vec4(inkC,a);}
`
const shade=new T.Color()
const step12=v=>Math.round(Math.min(1,Math.max(0,v))*4095)
export function colorOf(color){
  const m=/^rgba?\(([^)]+)\)/.exec(color)
  if(m){const v=m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat);return [v[0]/255,v[1]/255,v[2]/255,v[3]??1]}
  const h=/^#([0-9a-f]{3,8})$/i.exec(color)
  if(h){const s=h[1],q=s.length<5?[...s].map(c=>c+c):s.match(/../g),v=q.map(c=>parseInt(c,16)/255);return [v[0],v[1],v[2],v[3]??1]}
  shade.set(color).convertLinearToSRGB();return [shade.r,shade.g,shade.b,1]
}
// 版の画像を貼っている面(geometry)の上に、一覧 runs の字を1字1枚の四角で重ねる形を作る。
// size=版の画素の大きさ。uv が版のどこを指すかから、字の置き場所を逆にたどる。同じ版を何か所に貼っていても、全部に付く。
export function inkGeometry(host,runs,glyphs,size,{pad=.1,flip=true,uv:uvName='uv',only=null,most=1/0}={}){
  const uv=host.getAttribute(uvName),ix=host.index?.array,total=ix?ix.length:uv.count,names=Object.keys(host.attributes),N=64,bins=Array.from({length:N*N},()=>[]),cell=v=>Math.max(0,Math.min(N-1,Math.floor(v*N)))
  // 字の中心を升目へ分け、面の三角形ごとに、その中に入る字だけを拾う。
  const spots=[],sum=new Int32Array((N+1)*(N+1))
  for(const r of runs){
    const g=glyphs(r.ch,r.weight,r.family);if(!g||!g.curves.length)continue
    const m=r.m,at=(x,y)=>{const X=(m[0]*x+m[2]*y+m[4])/size[0],Y=(m[1]*x+m[3]*y+m[5])/size[1];return [X,flip?1-Y:Y]},c=at((g.x0+g.x1)/2,(g.y0+g.y1)/2)
    if(c[0]<0||c[0]>1||c[1]<0||c[1]>1)continue
    const s={r,g,at,c,seen:[],n:spots.length};spots.push(s);bins[cell(c[1])*N+cell(c[0])].push(s)
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)sum[(y+1)*(N+1)+x+1]=sum[y*(N+1)+x+1]+sum[(y+1)*(N+1)+x]-sum[y*(N+1)+x]+bins[y*N+x].length
  const used=new Map(),quads=[],pos=host.attributes.position,pick=only&&host.getAttribute(only.name);let over=false
  for(let t=0;t<total&&!over;t+=3){
    const a=ix?ix[t]:t,b=ix?ix[t+1]:t+1,c=ix?ix[t+2]:t+2
    if(pick&&!only.values.includes(Math.round(pick.getComponent(a,only.item||0))))continue
    const ax=uv.getX(a),ay=uv.getY(a),bx=uv.getX(b),by=uv.getY(b),cx=uv.getX(c),cy=uv.getY(c),det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
    if(!(Math.abs(det)>1e-12))continue
    const u0=Math.min(ax,bx,cx),u1=Math.max(ax,bx,cx),v0=Math.min(ay,by,cy),v1=Math.max(ay,by,cy);if(u1<0||u0>1||v1<0||v0>1)continue
    const i0=cell(u0),i1=cell(u1),j0=cell(v0),j1=cell(v1);if(!(sum[(j1+1)*(N+1)+i1+1]-sum[j0*(N+1)+i1+1]-sum[(j1+1)*(N+1)+i0]+sum[j0*(N+1)+i0]))continue
    const bary=q=>{const x=q[0]-ax,y=q[1]-ay,k=(x*(cy-ay)-(cx-ax)*y)/det,l=((bx-ax)*y-x*(by-ay))/det;return [1-k-l,k,l]},tri={i:[a,b,c]}
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(const s of bins[j*N+i]){
      const w=bary(s.c);if(w[0]<-1e-6||w[1]<-1e-6||w[2]<-1e-6)continue
      const o=[0,1,2].map(k=>w[0]*pos.getComponent(a,k)+w[1]*pos.getComponent(b,k)+w[2]*pos.getComponent(c,k))
      if(s.seen.some(q=>Math.hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2])<1e-5))continue
      s.seen.push(o);used.set(s.g.id,s.g);const {g,r,at}=s
      quads.push({n:s.n,r,g,tri,corners:[[g.x0-pad,g.y1+pad],[g.x1+pad,g.y1+pad],[g.x1+pad,g.y0-pad],[g.x0-pad,g.y0-pad]].map(([x,y])=>[bary(at(x,y)),x,-y])})
      if(quads.length>most)over=true
    }
  }
  // 升目の順に拾うので、描いた順へ戻す。縁取りと塗りの重なりが入れ替わらない。
  quads.sort((a,b)=>a.n-b.n)
  const lost=[],hit=[];for(const s of spots)if(s.seen.length)hit.push(s.r);else lost.push(s.r.ch)
  if(over)return {over}
  const {texture,base,bytes}=packGlyphs([...used.values()]),geo=new T.BufferGeometry(),ink={inkShape:[],inkRow:[],inkColor:[]},index=[],out=Object.fromEntries(names.map(k=>[k,[]]))
  quads.forEach(({r,g,tri,corners},q)=>{
    const [R,G,Bl,A]=colorOf(r.color||'#000'),h=(g.y1-g.y0)/BANDS
    for(const [w,x,y] of corners){
      for(const k of names){const a=host.attributes[k];for(let c=0;c<a.itemSize;c++)out[k].push(w[0]*a.getComponent(tri.i[0],c)+w[1]*a.getComponent(tri.i[1],c)+w[2]*a.getComponent(tri.i[2],c))}
      ink.inkShape.push(x,y,base.get(g.id),A*(r.alpha??1));ink.inkRow.push(-g.y1,h,step12(R)*4096+step12(G),Math.min(1,Math.max(0,Bl)));ink.inkColor.push(R,G,Bl)
    }
    index.push(q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3)
  })
  for(const k of names)geo.setAttribute(k,new T.Float32BufferAttribute(out[k],host.attributes[k].itemSize))
  // inkColor は式では使わない。外装の ext-l-ink.js が値を読むので残す。
  for(const [k,s] of [['inkShape',4],['inkRow',4],['inkColor',3]])geo.setAttribute(k,new T.Float32BufferAttribute(ink[k],s))
  geo.setIndex(index);geo.computeBoundingSphere()
  return {geometry:geo,texture,count:quads.length,lost,hit,bytes}
}
// 版を貼っている ShaderMaterial から、同じ明かりと霞で字を塗る材質を作る。sample は版の画像を読んでいる式。
export function inkMaterial(host,texture,{sample,swap=[],premultiplied=false}){
  const v=host.vertexShader,f=host.fragmentShader
  if(!f.includes(sample))throw Error('輪郭の字: 画像を読む式が材質にありません')
  let fragmentShader=f.split(sample).join(premultiplied?'inkOver()':'inkTexel()')
  for(const [a,b] of swap){if(!fragmentShader.includes(a))throw Error('輪郭の字: 置き換える式がありません '+a);fragmentShader=fragmentShader.replace(a,b)}
  const m=new T.ShaderMaterial({uniforms:{...host.uniforms,inkData:{value:texture}},vertexShader:inkVertexShader(v),
    fragmentShader:inkFragment+(premultiplied?'vec4 inkOver(){vec4 c=inkTexel();return vec4(c.rgb*c.a,c.a);}\n':'')+fragmentShader,vertexColors:host.vertexColors,side:host.side,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,defines:{...host.defines}})
  m.defaultAttributeValues={...host.defaultAttributeValues}
  m.addEventListener('dispose',()=>texture.dispose())
  return m
}
