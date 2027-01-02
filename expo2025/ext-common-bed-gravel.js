// 植え床の縁の砂利。舗装との境は折れ線でくっきり切れ、植物の側だけ不ぞろいに草へ混じる、丸い小石の帯。
// 根拠: 協会の360度実写 864-0〜2、23-0・1、28-1、24-1・2、29-3。306-0 のように草が舗装へ直接かかる縁には付けない。
// 場所は gravelPlaces に足す。帯の位置は植え床の升（seedbed.js の field.cells）の縁から求めるので、座標の写し直しは要らない。
// 色: 360度実写と歩行動画（YouTube 8Rcu-cgOopg の4704〜4706秒、曇り）で、隣の舗装に対する比をそろえた（赤/緑 1.03、青/緑 0.95。明るさは舗装と同じくらい）。
// 幅は写真で20〜60cm。場所ごとの幅の違いは未測定のため、[狭い所, 広い所] の間でゆっくり変える。地面の画像は増やさない。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
// 値: 担当記号、[X最小, Z最小, X最大, Z最大]（この中にある植え床の縁すべて）、[幅の最小, 最大]、付けない範囲の一覧
export const gravelPlaces=[
 // 中国館とクウェート館の前の植え床2つ（23-0・1、24-1・2。空中写真でも縁が淡い）
 {zone:'G',box:[42,88,82,108],width:[.26,.5]},
 // EARTH MART の南、販売車の裏の植え床（863-0・4、864-0〜2）
 {zone:'G',box:[-84,50.5,-60,61],width:[.3,.55]}
 // 東ゲートの広場の植え床24（109・113・118〜122・124〜126・129・130・133〜135・147・148・157〜159・163〜165）。
 // NTT館の足元は石が草へ食い込む別の納まり、住友館と三菱未来館の緑地は帯が写らないので外す。(405,-147)と(400,-95)の2つは近い写真が無く未確認。
 ,{zone:'I',box:[390,-200,590,-13],width:[.26,.48],skip:[[390,-200,431,-144],[431,-166,437,-144],[390,-106,414,-86],[390,-70,445,-13],[455,-30,500,-13],[495,-38,590,-13]]}
 // 電力館の前の広場の植え込み5つ（公式VR 131・139）
 ,{zone:'S',box:[332,-109,414,-69],width:[.26,.48]}
]
const N=40,STEP=.2
export function gravelLines(cells,key,box){
 const [x0,z0,x1,z1]=box,pad=4,i0=Math.floor(x0/STEP)-pad,j0=Math.floor(z0/STEP)-pad,w=Math.ceil((x1-x0)/STEP)+2*pad,h=Math.ceil((z1-z0)/STEP)+2*pad
 let M=new Float32Array(w*h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i0+i,v=j0+j,a=Math.floor(u/N),b=Math.floor(v/N),t=cells.get(key(a,b)),k=u-a*N+(v-b*N)*N
  if(t&&t.data[4*k]&&t.interior?.[k]!==2)M[i+j*w]=1
 }
 // 床の描き方（seedbed.js）と同じ 1,4,6,4,1 の平滑化。
 const blur=(S,dx,dz)=>{const D=new Float32Array(w*h);for(let j=2;j<h-2;j++)for(let i=2;i<w-2;i++){const k=i+j*w,d=dx+dz*w;D[k]=(S[k-2*d]+4*S[k-d]+6*S[k]+4*S[k+d]+S[k+2*d])/16}return D}
 M=blur(blur(M,1,0),0,1)
 const L=.47,next=new Map(),pts=new Map()
 const cut=(i,j,dir)=>{const id=2*(i+j*w)+dir;if(!pts.has(id)){const a=M[i+j*w],b=dir?M[i+(j+1)*w]:M[i+1+j*w],t=(L-a)/(b-a);pts.set(id,[(i0+i+(dir?0:t))*STEP,(j0+j+(dir?t:0))*STEP])}return id}
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
  const a=M[i+j*w]>L,b=M[i+1+j*w]>L,c=M[i+1+(j+1)*w]>L,d=M[i+(j+1)*w]>L,n=a+2*b+4*c+8*d
  if(!n||n===15)continue
  const t=()=>cut(i,j,0),r=()=>cut(i+1,j,1),q=()=>cut(i,j+1,0),l=()=>cut(i,j,1)
  // 植え床を常に進む向きの同じ側に見る。
  for(const [p,s] of ({1:[[t,l]],2:[[r,t]],3:[[r,l]],4:[[q,r]],5:[[t,l],[q,r]],6:[[q,t]],7:[[q,l]],8:[[l,q]],9:[[t,q]],10:[[r,t],[l,q]],11:[[r,q]],12:[[l,r]],13:[[t,r]],14:[[l,t]]})[n])next.set(p(),s())
 }
 const lines=[]
 while(next.size){
  const from=next.keys().next().value,line=[];let id=from
  while(next.has(id)){line.push(pts.get(id));const n=next.get(id);next.delete(id);id=n}
  const closed=id===from
  if(!closed)line.push(pts.get(id))
  if(line.length>12)lines.push({line,closed})
 }
 return lines
}
// 折れ線への間引き。実物の舗装の切り口は、短い直線のつながり。
function simplify(p,e){
 if(p.length<3)return p
 const [a,b]=[p[0],p[p.length-1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,k=0
 for(let i=1;i<p.length-1;i++){const d=l<1e-6?Math.hypot(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((b[0]-a[0])*(p[i][1]-a[1])-(b[1]-a[1])*(p[i][0]-a[0]))/l;if(d>m){m=d;k=i}}
 return m<e?[a,b]:[...simplify(p.slice(0,k+1),e).slice(0,-1),...simplify(p.slice(k),e)]
}
export function bedGravel(scene,light,cells,key,ground,places=gravelPlaces){
 const P=[],U=[],C=[],J=[]
 for(const place of places){
  const [x0,z0,x1,z1]=place.box,[lo,hi]=place.width,skip=place.skip||[]
  const inside=([x,z])=>x>x0&&x<x1&&z>z0&&z<z1&&!skip.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
  for(const {line,closed} of gravelLines(cells,key,place.box)){
   const half=line.length>>1,poly=closed?[...simplify(line.slice(0,half+1),.13).slice(0,-1),...simplify([...line.slice(half),line[0]],.13)]:simplify(line,.13)
   const n=poly.length-(closed?1:0),at=i=>poly[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))]
   const out=[],inn=[],reach=[]
   for(let i=0;i<n;i++){
    const a=at(i-1),b=at(i),c=at(i+1),u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1
    // 植え床の外向き
    let nx=(u[1]/lu*(lu>1e-6)+v[1]/lv),nz=-(u[0]/lu*(lu>1e-6)+v[0]/lv);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l
    const mitre=Math.min(1.5,1/Math.max(.5,nx*v[1]/lv-nz*v[0]/lv))
    const wide=lo+(hi-lo)*(.5+.5*Math.sin(b[0]*1.31+b[1]*.77+2.1*Math.sin(b[1]*.53-b[0]*.37)))
    out.push([b[0]+nx*wide*mitre,b[1]+nz*wide*mitre]);inn.push([b[0]-nx*.3,b[1]-nz*.3]);reach.push(-wide)
   }
   for(let i=0;i<(closed?n:n-1);i++){
    const k=(i+1)%n;if(!inside(at(i))||!inside(at(k)))continue
    const o=P.length/3
    for(const [q,s] of [[out[i],reach[i]],[out[k],reach[k]],[inn[k],.3],[inn[i],.3]]){P.push(q[0],ground(q[0],q[1])+.009,q[1]);C.push(.566,.552,.532);U.push(13,s)}
    const up=(out[k][1]-out[i][1])*(inn[i][0]-out[i][0])-(out[k][0]-out[i][0])*(inn[i][1]-out[i][1])>0
    J.push(...(up?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))
   }
  }
 }
 if(!P.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement,mark='base*=.784+.167*aggregate.g+.246*grit+.091*coarse;'
 if(!m.fragmentShader.includes(mark))throw Error('砂利の描き込み位置を確認してください')
 m.fragmentShader=`
 vec2 gravelHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
 `+m.fragmentShader.replace(mark,`
    // 2〜6cmの丸みのある小石が重なる帯。重なりは石ごとの高さで決め、上の石の縁と、石の間の土の影だけを暗くする。黒い線は引かない。
    // 石が画素より小さくなる遠さでは平均の色にする。
    float inward=U.y; // 植え床の輪郭からの距離m。植物の側が正
    vec2 pebbleAt=P.xz*27.+.5*(texture2D(grain,P.xz*.61).rg-.47);
    vec2 pebbleCell=floor(pebbleAt),pebbleIn=fract(pebbleAt),nearOff=vec2(0.),nearId=vec2(.5);
    float top=-1.,dome=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=vec2(i,j),h=gravelHash(pebbleCell+c),g=gravelHash(pebbleCell+c+71.3),q=c+.5+.62*(h-.5)-pebbleIn;
      float turn=g.x*3.1416,cs=cos(turn),sn=sin(turn),rad=.58+.30*g.y*g.y;
      vec2 e=vec2(cs*q.x+sn*q.y,(-sn*q.x+cs*q.y)*(1.15+.45*h.y))/rad;
      float r2=dot(e,e);
      if(r2<1.){float lift=sqrt(1.-r2),z=lift*rad*.8+.5*h.x;if(z>top){top=z;dome=lift;nearOff=q/rad;nearId=vec2(h.y,g.x);}}
    }
    float pebbleNear=1.-smoothstep(.016,.062,sqrt(length(dFdx(P.xz))*length(dFdy(P.xz))));
    // 植物の側は、石が一つずつ抜けて土と草へ混じる。
    if(inward>.02+.24*mix(.4,nearId.y,pebbleNear)+.16*(coarse-.47))discard;
    vec3 hue=mix(vec3(1.045,.99,.965),vec3(.99,1.,1.045),nearId.y);
    float stone=smoothstep(.05,.62,dome),speck=texture2D(grain,P.xz*7.3+nearId*3.).g-.47;
    vec3 pebble=top<0.?vec3(.62,.595,.57):hue*(.80+.36*nearId.x)*(.84+.32*stone)*(.92+.20*clamp(top,0.,1.))*(1.+.22*speck);
    base*=mix(vec3(1.),pebble,pebbleNear);
    base*=1.+.10*(coarse-.47);
    n=normalize(n-vec3(nearOff.x,0.,nearOff.y)*(.62*(1.-.5*dome)*pebbleNear*step(0.,top)));`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const mesh=new T.Mesh(g,m);mesh.name='植え床の縁の砂利';scene.add(mesh)
 return mesh
}
