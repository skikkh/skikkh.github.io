// カタール館を囲む水盤と、水の上の白い舞台、入口へ渡る2本の橋、幕の下の淡い床。
// 根拠: 外形は大阪市の2025年の空中写真（1画素0.25m）を館の向きへ回して測った。水面、黒い縁、白い床は協会の360度実写 588・590・592・594。
// 舞台の高さ約0.12mは 592 の見下ろし角からの概数。北側の細い水盤は dhow-basin.js の近景に合わせ、離れた時もこの面で見える。
import * as T from './lib/three.module.min.js'
const O=[253.43788,62.68449],A=[.9324023,.3614221]
const world=([d,u])=>[O[0]+A[0]*d+A[1]*u,O[1]+A[1]*d-A[0]*u]
const north=[[-18.4,7.76],[22.63,9.76],[26.6,9.95],[27.6,8.3],[39.6,12.3],[38.9,13.75],[-18.4,9.91]]
const centre=[[30,4.7],[29.6,2.4],[29.35,0],[29.6,-2.4],[30.2,-4.7],[42,-9.3],[40.4,9]]
const south=[[-20.5,-7.66],[26.6,-9.95],[27.9,-7.6],[34,-10.4],[33,-14.7],[-20.5,-10.05]]
const corner=[[40.6,-15.1],[41.2,-13.5],[42.5,-13.1],[42.6,-15.6]]
const stage=[[31.8,4.4],[36.9,6.35],[38.2,-7.1],[31.6,-4.7]]
const bridges=[[[27.6,8.3],[39.6,12.3],[40.4,9],[30,4.7]],[[30.2,-4.7],[42,-9.3],[42.6,-13.1],[41.2,-13.5],[40.6,-15.1],[33,-14.7],[34,-10.4],[27.9,-7.6]]]
const floor=[[-20.5,7.66],[22.63,9.76],[26.6,9.95],[27.6,8.3],[30,4.7],[29.35,0],[30.2,-4.7],[27.9,-7.6],[26.6,-9.95],[-20.5,-7.66]]
const inside=(l,d,u)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [a,b]=l[i],[e,f]=l[j];if(b>u!==f>u&&d<(e-a)*(u-b)/(f-b)+a)c=!c}return c}
const local=(x,z)=>{const a=x-O[0],b=z-O[1];return [A[0]*a+A[1]*b,A[1]*a-A[0]*b]}
// 水と、縄で入れない舞台の上は歩けない。橋と幕の下は歩ける。
export function qatarWaterBlocked(x,z){
 if(x<228||x>300||z<40||z>92)return false
 const [d,u]=local(x,z)
 return inside(centre,d,u)||inside(south,d,u)||inside(corner,d,u)||d>22.5&&inside(north,d,u)
}
function mesher(){
 const P=[],C=[],J=[]
 const v=([d,u],y,c)=>{const [x,z]=world([d,u]);P.push(x,y,z);C.push(...c);return P.length/3-1}
 const top=(l,y,c)=>{const i=l.map(p=>v(p,y,c));for(const t of T.ShapeUtils.triangulateShape(l.map(p=>new T.Vector2(...p)),[]))J.push(...t.map(k=>i[k]))}
 const side=(l,y0,y1,c,open)=>l.forEach((p,k)=>{if(open?.includes(k))return;const q=l[(k+1)%l.length],i=[v(p,y0,c),v(q,y0,c),v(q,y1,c),v(p,y1,c)];J.push(i[0],i[1],i[2],i[0],i[2],i[3])})
 // 幅のある縁を、外形の外側へ張り出す帯で描く
 const rim=(l,w,y,c,open)=>{const m=l.reduce((a,p)=>[a[0]+p[0]/l.length,a[1]+p[1]/l.length],[0,0]);l.forEach((p,k)=>{if(open?.includes(k))return
  const q=l[(k+1)%l.length],e=[q[0]-p[0],q[1]-p[1]],n=Math.hypot(...e);let o=[e[1]/n*w,-e[0]/n*w];if((p[0]-m[0])*o[0]+(p[1]-m[1])*o[1]<0)o=o.map(t=>-t)
  const a=[p[0]+o[0],p[1]+o[1]],b=[q[0]+o[0],q[1]+o[1]];top([p,q,b,a],y,c);side([p,q,b,a],-.02,y,c)})}
 const geo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J);g.computeVertexNormals()
  // 上を向く面の法線をそろえる
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<-.5)n.setXYZ(i,0,1,0)
  return g}
 return {top,side,rim,geo}
}
export function qatarWater(scene,light,ground){
 const h=Math.max(0,ground(292,80)||0),root=new T.Group();root.name='カタール館の水盤';scene.add(root)
 const w=mesher();for(const l of [north,centre,south,corner])w.top(l,h+.018,[.02,.028,.032])
 const water=light.material(9,null,[1,1,1],true);water.side=T.DoubleSide;water.polygonOffset=true;water.polygonOffsetFactor=-2;water.polygonOffsetUnits=-8
 const end='if(any(isnan(result))'
 if(!water.fragmentShader.includes(end))throw new Error('水盤の素材')
 // 映り込みは写真を使わず、反射した視線が白い幕（高さ約12.5m、足元のアーチ）に当たるかを計算する。
 water.fragmentShader=water.fragmentShader.replace(end,`{
  vec2 k73=vec2(.9324023,.3614221),s73=vec2(.3614221,-.9324023),h73=P.xz-vec2(253.43788,62.68449);
  vec3 r73=reflect(-view,normalize(vec3(.004*sin(P.x*5.1+time*.7),1.,.004*sin(P.z*4.3-time*.6))));r73.y=max(.004,abs(r73.y));
  vec2 q73=vec2(dot(h73,k73),dot(h73,s73)),v73=vec2(dot(r73.xz,k73),dot(r73.xz,s73));v73+=vec2(1e-5)*(1.-step(vec2(1e-5),abs(v73)));
  // 幕は上ほど内へ傾く。足元の幅で当て、当たった高さの分だけ幅を縮めてもう一度当てる。
  float t73=-1.,y73=0.;bool end73=false;
  for(int i=0;i<2;i++){
   vec2 half73=vec2(25.,9.75)-vec2(.36,.22)*y73,c73=q73-vec2(4.2,0.);
   vec2 a73=(-half73-c73)/v73,b73=(half73-c73)/v73,lo73=min(a73,b73),hi73=max(a73,b73);
   float in73=max(lo73.x,lo73.y),out73=min(hi73.x,hi73.y);end73=lo73.x>lo73.y;
   t73=in73<out73&&in73>0.?in73:-1.;y73=max(0.,t73*r73.y);
  }
  float dim73=max(after,night);
  vec3 seen=atmosphere(normalize(r73));
  if(t73>0.&&y73<12.6){
   vec2 at73=q73+v73*t73;
   float s0=end73?at73.y:at73.x-1.555,p73=end73?6.4:3.641,c0=abs(fract(s0/p73)-.5)*2.,arch=(end73?3.7:2.9)*sqrt(max(0.,1.-c0*c0*1.12));
   float sunny=.62+.38*sat(dot(end73?vec3(k73.x,.3,k73.y)*sign(at73.x):vec3(s73.x,.3,s73.y)*sign(at73.y),sun));
   vec3 cloth=mix(vec3(.80,.81,.83)*sunny,vec3(.34,.29,.22)*exp(-y73*.16),dim73);
   seen=mix(cloth,mix(vec3(.13,.085,.065),vec3(.30,.19,.10),dim73),1.-smoothstep(-.12,.12,y73-arch));
  }
  float f73=.03+.97*pow(1.-sat(view.y),5.);
  result=mix(vec3(.012,.018,.021)*(1.-.7*dim73),seen,f73);
 }
 ${end}`)
 const mirror=new T.Mesh(w.geo(),water);mirror.name='カタール館の水面';root.add(mirror)
 const b=mesher(),pale=[.80,.795,.78],stone=[.72,.71,.69],black=[.06,.062,.065]
 b.top(stage,h+.12,pale);b.side(stage,h,h+.12,black)
 for(const l of bridges){b.top(l,h+.085,stone);b.side(l,h,h+.085,black)}
 b.top(floor,h+.045,[.60,.59,.57])
 // 水盤の外の縁は黒い金属。幕の側と橋の側には立てない。
 b.rim(north,.09,h+.07,black,[0,1,2,3,6]);b.rim(centre,.09,h+.07,black,[0,1,2,3,4,6]);b.rim(south,.09,h+.07,black,[0,1,2,3])
 const kit=light.material(9,null,[1,1,1],true);kit.side=T.DoubleSide;kit.polygonOffset=true;kit.polygonOffsetFactor=-2;kit.polygonOffsetUnits=-10
 // 舞台と橋の目地。約1.2m角の板。
 kit.fragmentShader=kit.fragmentShader.replace('gloss=.168;',`gloss=.05;if(col.r>.5&&n.y>.7){vec2 h73=P.xz-vec2(253.43788,62.68449);vec2 q73=vec2(dot(h73,vec2(.9324023,.3614221)),dot(h73,vec2(.3614221,-.9324023)));vec2 e73=abs(fract(q73/1.2+.5)-.5)*1.2,w73=max(fwidth(q73),vec2(.002));vec2 l73=(1.-smoothstep(vec2(.003),vec2(.003)+w73,e73))*min(vec2(1.),.006/w73);base*=1.-.35*max(l73.x,l73.y);}`)
 const deck=new T.Mesh(b.geo(),kit);deck.name='カタール館の白い舞台と橋';root.add(deck)
}
