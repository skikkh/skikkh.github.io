// 建物の写真の面を、素材の式と立体の窓枠に置き換える共通の仕組み。写真の画素は読まない。
// 画像（1024×1024に換算した座標）の四角ごとに、素材、色、割り付けを渡す。割り付けの寸法はm。
import * as T from './lib/three.module.min.js'
import {slateGLSL} from './ext-common-slate.js'
const f=v=>{const s=(+v).toFixed(4);return s},v3=c=>`vec3(${c.map(f).join(',')})`
const tools=slateGLSL+`
float skinLine(float x,float half_,float w){return 1.-smoothstep(half_,half_+w,abs(x));}
float skinSeed(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
// 横張りの板。重なりの下端に影、板ごとの濃淡、長さ方向の木目と継ぎ目。
vec3 skinSiding(vec2 m,vec2 d,vec3 c,float pitch,float wear){
  float row=floor(m.y/pitch),e=fract(m.y/pitch)*pitch,near=1.-smoothstep(pitch*.25,pitch*1.1,d.y);
  float shift=skinSeed(vec2(row,3.))*3.6,cell=floor((m.x+shift)/3.6),t=skinSeed(vec2(row,cell));
  float streak=texture2D(grain,vec2(m.x*.21+t*7.,m.y*3.1+t*3.)).g,stain=texture2D(grain,vec2(m.x*.043,m.y*.071)).g;
  vec3 b=c*(1.+wear*(.62*(t-.5)*near+.9*(streak-.5)*near+.7*(stain-.5)));
  float fine=1.-smoothstep(pitch*.35,pitch*.9,d.y);b*=1.-.58*mix(.02/pitch,(1.-smoothstep(.004,.013+d.y,e))*min(1.,.02/max(d.y,.001)),fine);
  b*=1.+.10*smoothstep(pitch*.7,pitch*.97,e)*near;
  float butt=abs(fract((m.x+shift)/3.6)-.5)*3.6;
  return b*(1.-.4*fine*smoothstep(1.796-d.x,1.798,butt)*min(1.,.006/max(d.x,.0005)));
}
// 縦張りの板
vec3 skinBoards(vec2 m,vec2 d,vec3 c,float pitch,float wear){return skinSiding(m.yx,d.yx,c,pitch,wear);}
// 瓦、スレート。段ごとに半枚ずらす。
vec3 skinTiles(vec2 m,vec2 d,vec3 c,vec2 size,float spread){
  float row=floor(m.y/size.y),x=m.x/size.x+.5*mod(row,2.),t=skinSeed(vec2(floor(x),row)),n=1.-smoothstep(.3,1.2,max(d.x/size.x,d.y/size.y));
  vec3 b=c*(1.+spread*(t-.5)*n+.10*(texture2D(grain,m*.9).g-.5));
  float ey=fract(m.y/size.y)*size.y,ex=abs(fract(x)-.5)*size.x;
  b*=1.-.42*n*(1.-smoothstep(.004,.012+d.y,ey));
  return b*(1.-.30*n*smoothstep(size.x*.5-.006-d.x,size.x*.5-.002,ex));
}
// 縦はぜの金属板。はぜの山と片側の影。
vec3 skinSeam(vec2 m,vec2 d,vec3 c,float pitch){
  float x=(fract(m.x/pitch)-.5)*pitch,t=skinSeed(vec2(floor(m.x/pitch),1.)),a=min(1.,.03/max(d.x,.002));
  vec3 b=c*(1.+.05*(t-.5)+.05*(texture2D(grain,m*.19).g-.5));
  b*=1.+.35*skinLine(x,.008,d.x)*a;
  return b*(1.-.45*skinLine(x-.022,.008,d.x)*a);
}
// 波板、折板
vec3 skinRib(float x,float d,vec3 c,float pitch){
  float w=1.-smoothstep(.2,.7,d/pitch),s=sin(x/pitch*6.2832);
  return c*(1.+w*(.13*s-.10*smoothstep(.6,1.,-s)));
}
// 打ち放しのコンクリート。型枠の目地とセパ穴、弱いむら。
vec3 skinConcrete(vec2 m,vec2 d,vec3 c,vec2 size){
  vec2 q=m/size,e=(.5-abs(fract(q)-.5))*size;float t=skinSeed(floor(q));
  vec3 b=c*(1.+.05*(t-.5)+.17*(texture2D(grain,m*.071).g-.5)+.12*(texture2D(grain,m*.63).g-.5));
  b*=1.-.24*(1.-smoothstep(.003,.008+d.x,e.x))*min(1.,.012/max(d.x,.001));
  b*=1.-.24*(1.-smoothstep(.003,.008+d.y,e.y))*min(1.,.012/max(d.y,.001));
  vec2 h=(fract(q*vec2(2.,3.))-.5)*size/vec2(2.,3.);
  return b*(1.-.35*(1.-smoothstep(.013,.018+d.x,length(h)))*min(1.,.02/max(d.x,.001)));
}
// 金属の平板。縦横の細い目地と、板ごとのわずかな濃淡。
vec3 skinPanel(vec2 m,vec2 d,vec3 c,vec2 size){
  vec2 q=m/size,e=(.5-abs(fract(q)-.5))*size;float t=skinSeed(floor(q));
  vec3 b=c*(1.+.07*(t-.5)+.06*(texture2D(grain,m*.13).g-.5));
  b*=1.-.5*(1.-smoothstep(.004,.007+d.x,e.x))*min(1.,.009/max(d.x,.001));
  return b*(1.-.5*(1.-smoothstep(.004,.007+d.y,e.y))*min(1.,.009/max(d.y,.001)));
}
// 吹き付けモルタルの丘。こて跡の広いむら、砂の粒、欠けた暗い斑、ところどころの縦の打ち継ぎ。
vec3 skinMortar(vec3 p,vec3 c){
  float w=max(length(fwidth(p.xz)),fwidth(p.y))+.0001,a=1.-smoothstep(.004,.03,w),b=1.-smoothstep(.03,.2,w);
  vec2 g=p.xz+vec2(.41,.29)*p.y;float wide=texture2D(grain,g*.061).g-.5,mid=texture2D(grain,g*.31).r-.5,sand=texture2D(grain,g*2.9).b-.5,pit=texture2D(grain,g*1.1).g;
  float worn=smoothstep(.50,.72,pit)*smoothstep(.0,.3,wide+.6*mid);
  float ang=atan(p.z-122.9,p.x+76.93)*2.55+.06*(texture2D(grain,g*.05).r-.5),j=abs(fract(ang)-.5)/max(length(vec2(dFdx(ang),dFdy(ang))),.0004);
  return c*(1.+.16*wide+.10*mid*b+.18*sand*a)*(1.-.11*worn*b)*(1.-.20*(1.-smoothstep(.5,1.5,j))*a);
}
// 鏡面の板。空を映す明るさの勾配と、板の割り付けの細い目地。
vec3 skinMirror(vec3 p,vec3 n,vec2 m,vec2 d,vec2 size){
  vec3 r=reflect(normalize(p-cameraPosition),n);float h=clamp(r.y,-1.,1.);vec2 k=floor(m/size);float t=skinSeed(k)-.5;
  vec3 b=mix(vec3(.62,.70,.76),vec3(.27,.43,.62),smoothstep(.02,.75,h+.05*t));
  b=mix(b,vec3(.40,.405,.41),smoothstep(.03,-.10,h));
  vec2 e=abs(fract(m/size)-.5)*size;float line=max(smoothstep(size.x*.5-.012-d.x,size.x*.5-.004,e.x),smoothstep(size.y*.5-.012-d.y,size.y*.5-.004,e.y));
  return b*(1.-.38*line*min(1.,.05/max(max(d.x,d.y),.004)));
}
// 芝。葉先の粒、刈り跡のむら、所々の枯れ葉。遠くでは平均の色に落ち着く。
vec3 skinTurf(vec3 p,vec3 c){
  vec2 g=p.xz+vec2(.37,.21)*p.y;float w=max(fwidth(g.x),fwidth(g.y))+.0001;
  float a=1.-smoothstep(.006,.025,w),b=1.-smoothstep(.03,.12,w);
  float blade=skinSeed(floor(g*vec2(140.,60.)))-.5,clump=texture2D(grain,g*1.7).g-.5,wide=texture2D(grain,g*.083).g-.5,mid=texture2D(grain,g*.37).r-.5;
  vec3 k=c*(1.+.32*blade*a+.75*clump*b+.42*wide+.34*mid);
  return mix(k,k*vec3(1.32,1.10,1.06),smoothstep(.16,.50,wide+.55*mid+.35*blade*a)*.6);
}
// 茅葺き。穂先を下へ流した細い筋、風雨でむらになった灰茶色。下向きの面は切り口の点々。
vec3 skinThatch(vec3 p,vec3 n,vec3 c){
  vec3 t=abs(n.y)>.98?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)),s=cross(t,n);
  float a=dot(p,t),b=dot(p,s),w=fwidth(a)+.0001;
  float wave=a+.018*sin(b*9.+a*3.1)+.05*texture2D(grain,vec2(a*.31,b*.27)).r;
  float bundle=texture2D(grain,vec2(wave*1.45,b*.16)).g-.5,patch_=texture2D(grain,vec2(a*.057,b*.09)).g-.5;
  float near=1.-smoothstep(.004,.016,w),straw=skinSeed(vec2(floor(wave/.011),floor(b/.34+skinSeed(vec2(floor(wave/.011),2.))*7.)))-.5;
  float mid=1.-smoothstep(.02,.07,w),tuft=skinSeed(vec2(floor(wave/.055),floor(b/.42+skinSeed(vec2(floor(wave/.055),5.))*5.)))-.5;
  if(n.y<-.35){
    float cut=skinSeed(floor(p.xz/.012))-.5;
    return vec3(.36,.255,.17)*(.8+.75*cut*near+.5*(texture2D(grain,p.xz*.9).g-.5));
  }
  vec3 k=c*(1.+.62*straw*near+.40*tuft*mid+.55*bundle+.38*patch_);
  k=mix(k,k*vec3(1.10,1.0,.88),smoothstep(.12,.34,bundle+.4*tuft)*.55);
  return k*(1.-.34*near*smoothstep(.72,.98,fract(wave/.022)));
}
// 方立と横桟のあるガラスの壁。見る角度で空の映りが強まり、区画ごとにわずかに向きが違う。
vec3 skinGlazing(vec3 p,vec3 n,vec2 m,vec2 d,vec3 c,vec3 bar,vec2 size){
  vec3 v=normalize(p-cameraPosition),r=reflect(v,n);vec2 k=floor(m/size);float t=skinSeed(k)-.5,edge=pow(1.-abs(dot(v,n)),3.);
  vec3 sky=mix(vec3(.66,.73,.76),vec3(.36,.52,.68),smoothstep(.02,.75,r.y+.04*t));sky=mix(sky,vec3(.38,.39,.385),smoothstep(.03,-.10,r.y));
  vec3 g=mix(c*(1.+.10*t),sky,clamp(.22+.62*edge,0.,.85));
  vec2 e=(.5-abs(fract(m/size)-.5))*size,w=1.-smoothstep(vec2(.024),vec2(.030)+d,e);w*=min(vec2(1.),vec2(.06)/max(d,vec2(.004)));
  return mix(g,bar,max(w.x,w.y));
}
// 砂利。約2cmの石の粒と、踏まれて締まった所のむら。
vec3 skinGravel(vec3 p,vec3 c){
  vec2 g=p.xz;float w=max(fwidth(g.x),fwidth(g.y))+.0001,a=1.-smoothstep(.006,.022,w),b=1.-smoothstep(.03,.14,w);
  vec2 k=g/.021+vec2(.6,.4)*texture2D(grain,g*3.1).rg,o=fract(k)-.5;float t=skinSeed(floor(k))-.5,edge=smoothstep(.28,.56,length(o));
  return c*(1.+a*(.42*t-.34*edge+.10)+.24*b*(texture2D(grain,g*1.9).g-.5)+.16*(texture2D(grain,g*.11).g-.5));
}
// 草の生える所。粒の画像は端がつながらず境がまっすぐに切れるので、波の重ね合わせで決める。草の束の置き場所（ext-g-cobeing.js の turfAt）と同じ式。
float skinTurfAt(vec2 g){
  return .95+sin(.83*g.x+1.7*sin(.57*g.y+1.))+sin(1.07*g.y+1.9*sin(.66*g.x+2.))+.7*sin(2.3*g.x+1.4*g.y+1.6*sin(1.9*g.y-.8*g.x))+.5*sin(4.1*g.y-2.9*g.x+1.4*sin(3.7*g.x));
}
// 森の斜面。落ち葉の混じる土の上に、下草がまだらに生える。
vec3 skinForest(vec3 p,vec3 soil,vec3 leaf){
  vec2 g=p.xz+vec2(.37,.21)*p.y;float w=max(fwidth(g.x),fwidth(g.y))+.0001,a=1.-smoothstep(.006,.03,w),b=1.-smoothstep(.04,.16,w);
  float wide=texture2D(grain,g*.071).g-.5,mid=texture2D(grain,g*.29).r-.5,grit=texture2D(grain,g*2.3).g-.5;
  // 落ち葉は、升ごとに向きと位置と大きさを変えた細い楕円
  vec2 lc=g*17.,li=floor(lc);float la=6.283*skinSeed(li+3.),ls=skinSeed(li+9.);vec2 lo=fract(lc)-.5-.36*(vec2(skinSeed(li+5.),skinSeed(li+7.))-.5);
  lo=mat2(cos(la),sin(la),-sin(la),cos(la))*lo;float leafy=(1.-smoothstep(.26,.34,length(lo*vec2(1.,2.1))))*step(.45,ls);
  vec3 d=soil*(1.+.5*grit*b+.3*mid);d=mix(d,d*mix(vec3(1.15,.98,.82),vec3(1.65,1.30,.95),fract(ls*7.)),leafy*a*.75);
  return mix(d,skinTurf(p,leaf),smoothstep(-.35,.55,skinTurfAt(g)+1.6*mid+2.2*grit*b));
}
vec3 skinPaint(vec2 m,vec3 c){return c*(1.+.05*(texture2D(grain,m*.23).g-.5)+.04*(texture2D(grain,m*1.7).g-.5));}
`
const makers={
 siding:([c,p=.15,w=.5])=>`skinSiding(m,d,${v3(c)},${f(p)},${f(w)})`,
 boards:([c,p=.12,w=.5])=>`skinBoards(m,d,${v3(c)},${f(p)},${f(w)})`,
 tiles:([c,w=.3,h=.25,s=.35])=>`skinTiles(m,d,${v3(c)},vec2(${f(w)},${f(h)}),${f(s)})`,
 seam:([c,p=.45])=>`skinSeam(m,d,${v3(c)},${f(p)})`,
 seamAcross:([c,p=.45])=>`skinSeam(m.yx,d.yx,${v3(c)},${f(p)})`,
 rib:([c,p=.3])=>`skinRib(m.x,d.x,${v3(c)},${f(p)})`,
 ribAcross:([c,p=.3])=>`skinRib(m.y,d.y,${v3(c)},${f(p)})`,
 concrete:([c,w=1.8,h=.9])=>`skinConcrete(m,d,${v3(c)},vec2(${f(w)},${f(h)}))`,
 slate:([k=1])=>`slateWall(m)*${f(k)}`,
 keep:()=>'texture2D(tex,U).rgb', // 看板と印刷（文字の担当が作り直すまで残す）
 panelsAcross:([c,w=.9,h=3.6])=>`skinPanel(m.yx,d.yx,${v3(c)},vec2(${f(w)},${f(h)}))`,
 mirror:([w=2.4,h=2.4])=>`skinMirror(P,n,m,d,vec2(${f(w)},${f(h)}))`,
 mortar:([c])=>`skinMortar(P,${v3(c)})`,
 turf:([c])=>`skinTurf(P,${v3(c)})`,
 glazing:([c,k,w=1.2,h=3.5])=>`skinGlazing(P,n,m,d,${v3(c)},${v3(k)},vec2(${f(w)},${f(h)}))`,
 raw:([code])=>code,
 gravel:([c])=>`skinGravel(P,${v3(c)})`,
 forest:([c,k])=>`skinForest(P,${v3(c)},${v3(k)})`,
 thatch:([c])=>`skinThatch(P,n,${v3(c)})`,
 paint:([c])=>`skinPaint(m,${v3(c)})`}
const inside=k=>typeof k==='string'?k:rect(k)
const rect=([a,b,c,d])=>`q.x>${f(a)}&&q.x<${f(c)}&&q.y>${f(b)}&&q.y<${f(d)}`
// skin: {scale: 1単位のm, venues: 館の番号, areas: [[x0,y0,x1,y1],素材,[引数],光沢], panes: [[x0,y0,x1,y1],列,横桟の高さの割合,ガラスの色,枠の色,枠の幅,引き違いか], fallback: 残りの小口の色}
export function skinCode({scale=1,scaleY=scale,venues=[],where,plane,areas,panes=[],fallback}){
 let s=`if(mapped&&(${where||venues.map(v=>`building==${f(v)}`).join('||')})){
      vec2 q=U*1024.,m=${plane||`q*vec2(${f(scale)},${f(-scaleY)})`},d=max(fwidth(m),vec2(.0004));bool skinned=false;\n`
 for(const [box,,,glass] of panes){
  const [a,b,c,e]=box
  // ガラス。奥の暗さと空の映りを、見る角度でなだらかに混ぜる。枠は立体（skinFrames）。
  s+=`      if(!skinned&&${inside(box)}){vec3 pane=${v3(glass)};base=pane*(.86+.28*smoothstep(${f(e)},${f(b)},q.y));gloss=.34;skinned=true;}\n`
 }
 for(const [box,kind,args,shine=.05] of areas)s+=`      if(!skinned&&${inside(box)}){base=${makers[kind](args)};gloss=${f(shine)};skinned=true;}\n`
 return s+`      if(!skinned)base=${fallback?`skinPaint(m,${v3(fallback)})`:'texture2D(tex,U).rgb'};
    }else `
}
export function applySkin(meshes,label,skin){
 const key='if(mapped)base=texture2D(tex,U).rgb;',done=new Set()
 for(const m of meshes){
  if(m.userData.label!==label)continue
  for(const t of [m.material].flat()){
   if(!t?.uniforms?.mapped?.value||done.has(t))continue
   if(t.fragmentShader.split(key).length!==2)throw Error(label+'の材質の式が合いません')
   const code=skinCode(skin)
   t.fragmentShader=t.fragmentShader.replace(key,()=>code+key).replace('void main(){',a=>t.fragmentShader.includes('float skinLine(')?a:(t.fragmentShader.includes('vec3 slateWall(')?tools.slice(slateGLSL.length):tools)+a)
   t.needsUpdate=true;done.add(t)
  }
 }
 if(!done.size)throw Error(label+'の外壁が見つかりません')
}
// 窓と扉の枠を、壁の面から起こした角材で作る。壁の向きと縮尺は、その窓を含む三角形から求める。
export function skinFrames(meshes,label,skin,light,group){
 const base=meshes.find(m=>m.userData.label===label);if(!base)return
 const g=base.geometry,p=g.attributes.position,u=g.attributes.uv,v=g.attributes.venue,I=g.index.array,P=[],C=[],J=[]
 const tris=[]
 for(let i=0;i<I.length;i+=3)if(I[i]!==I[i+1]&&(!v||skin.venues.includes(v.getX(I[i]))))tris.push(i)
 const locate=(x,y)=>{
  const out=[]
  for(const i of tris){
   const q=[0,1,2].map(k=>[u.getX(I[i+k])*1024,u.getY(I[i+k])*1024])
   const D=(q[1][1]-q[2][1])*(q[0][0]-q[2][0])+(q[2][0]-q[1][0])*(q[0][1]-q[2][1]);if(Math.abs(D)<1e-4)continue
   const at=(X,Y)=>{const a=((q[1][1]-q[2][1])*(X-q[2][0])+(q[2][0]-q[1][0])*(Y-q[2][1]))/D,b=((q[2][1]-q[0][1])*(X-q[2][0])+(q[0][0]-q[2][0])*(Y-q[2][1]))/D;return [a,b,1-a-b]}
   const w=at(x,y);if(Math.min(...w)<-.002)continue
   const pt=k=>new T.Vector3(p.getX(I[i+k])+base.position.x,p.getY(I[i+k])+base.position.y,p.getZ(I[i+k])+base.position.z),A=pt(0),B=pt(1),E=pt(2)
   const map=(X,Y)=>{const [a,b,c]=at(X,Y);return new T.Vector3().addScaledVector(A,a).addScaledVector(B,b).addScaledVector(E,c)}
   out.push({map,n:B.clone().sub(A).cross(E.clone().sub(A)).normalize()})
  }
  return out
 }
 const box=(o,ex,ey,n,w,h,t,col)=>{
  const s=P.length/3,c=[]
  for(const z of [0,t])for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]])c.push(o.clone().addScaledVector(ex,i*w).addScaledVector(ey,j*h).addScaledVector(n,z))
  for(const F of [[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){const k=P.length/3;for(const i of F){P.push(c[i].x,c[i].y,c[i].z);C.push(...col)}J.push(k,k+1,k+2,k,k+2,k+3)}
 }
 for(const [[a,b,c,e],cols,rails,,col=[.82,.83,.83],bar=.055,pairs=false] of skin.panes){
  for(const {map,n} of locate((a+c)/2,(b+e)/2)){
   const o=map(a,e),ex=map(c,e).sub(o),ey=map(a,b).sub(o),w=ex.length(),h=ey.length();ex.normalize();ey.normalize()
   const N=ex.clone().cross(ey).normalize();if(N.dot(n)<0)N.negate()
   const put=(x,y,W,H,t)=>box(o.clone().addScaledVector(ex,x).addScaledVector(ey,y),ex,ey,N,W,H,t,col)
   put(-bar,-bar,w+2*bar,bar,.075);put(-bar,h,w+2*bar,bar,.06);put(-bar,0,bar,h,.05);put(w,0,bar,h,.05)
   for(let i=1;i<cols;i++)put(w*i/cols-bar/2,0,bar,h,.04)
   // 引き違いの2枚が1組。召し合わせの細い桟を組の中央に置く
   if(pairs){for(let i=0;i<cols;i++)put(w*(i+.5)/cols-.018,0,.036,h,.03);for(let i=0;i<cols;i++)put(w*i/cols,h*.18,w/cols,.018,.015)}
   for(const r of rails)put(0,h*r-bar*.4,w,bar*.8,.035)
  }
 }
 if(!P.length)return
 const G=new T.BufferGeometry()
 G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(J);G.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(G,mat);m.name=label+' 窓と扉の枠';m.userData.group=group;meshes.push(m)
}
