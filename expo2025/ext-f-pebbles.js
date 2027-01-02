// 植え床と通りの間に敷かれた玉石の縁。白から灰の丸い石（約4〜8cm）が、幅0.4〜0.6mで床の外側に続く。
// 根拠: 協会の360度実写 856-0、856-4。位置は大阪市の2025年の空中写真（床の外側の明るい線）と、3Dの植え床の外周。
// 色の比（赤/緑 1.04、青/緑 .96）は、公式VRと歩行動画 8Rcu-cgOopg の4704〜4706秒の両方の幅に入る値。
// 石の1粒ごとの形と並びは描画近似。遠くでは平均の色だけになる。
import * as T from './lib/three.module.min.js'
// lines: [[ [x,z], … ], …]。幅は m。
// sharp: 実物の植え床は曲線でなく直線で折れ、帯は同じ幅で、外側に細い金属の縁が立つ（858、867、879、880）。値は、線から内側の端までの距離。
function corners(line,far=.2){
 const cut=(a,b)=>{let k=0,most=far;const [x,z]=line[a],u=line[b][0]-x,v=line[b][1]-z,l=Math.hypot(u,v)||1;for(let i=a+1;i<b;i++){const d=Math.abs((line[i][0]-x)*v-(line[i][1]-z)*u)/l;if(d>most){most=d;k=i}}return k?[...cut(a,k),...cut(k,b).slice(1)]:[line[a],line[b]]}
 const n=line.length-1,round=Math.hypot(line[0][0]-line[n][0],line[0][1]-line[n][1])<.01
 if(!round)return [cut(0,n),false]
 let m=1;for(let i=1;i<n;i++)if(Math.hypot(line[i][0]-line[0][0],line[i][1]-line[0][1])>Math.hypot(line[m][0]-line[0][0],line[m][1]-line[0][1]))m=i
 return [[...cut(0,m),...cut(m,n).slice(1)],true]
}
function straight(raw,ground,inner,width,put,trim){
 const [q,round]=corners(raw),n=q.length-1
 let area=0;for(let i=0;i<=n;i++){const a=q[i],b=q[(i+1)%(n+1)];area+=a[0]*b[1]-b[0]*a[1]}
 const side=area>0?1:-1,dir=q.slice(1).map((b,i)=>{const l=Math.hypot(b[0]-q[i][0],b[1]-q[i][1]);return [side*(b[1]-q[i][1])/l,-side*(b[0]-q[i][0])/l]})
 const miter=q.map((_,i)=>{const a=dir[i?i-1:round?n-1:0],b=dir[i<n?i:round?0:n-1],k=1/Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])*k,(a[1]+b[1])*k]})
 for(let i=0;i<n;i++){
  const m=Math.max(1,Math.round(Math.hypot(q[i+1][0]-q[i][0],q[i+1][1]-q[i][1])/.4)),at=(t,o)=>{const f=k=>(q[i][k]+miter[i][k]*o)*(1-t)+(q[i+1][k]+miter[i+1][k]*o)*t;return [f(0),f(1)]}
  for(let j=0;j<=m;j++){put(v=>at(j/m,-inner+width*(v+1)/2),j>0);trim(o=>at(j/m,width-inner+o),j>0)}
 }
}
export function pebbleEdge(scene,light,ground,lines,name='植え床の玉石の縁',width=.62,color=[.590,.566,.543],wave=1,sharp=0){
 const P=[],U=[],J=[],E=[],K=[]
 if(sharp)for(const raw of lines)straight(raw,ground,sharp,width,(at,link)=>{
  for(let j=0;j<5;j++){const v=j/2-1,[X,Z]=at(v);P.push(X,ground(X,Z)+.006+.022*(1-v*v)+(j===4?.008:0),Z);U.push(0,v);if(link&&j){const k=P.length/3-1;J.push(k-6,k-5,k,k,k-1,k-6)}}
 },(at,link)=>{
  for(const [o,h]of[[0,.026],[.022,.026],[.022,-.02]]){const [X,Z]=at(o);E.push(X,ground(X,Z)+h,Z)}
  const k=E.length/3;if(link)for(const a of[k-6,k-5])K.push(a,a+1,a+4,a+4,a+3,a)
 })
 else for(const raw of lines){
  const line=[]
  for(let i=1;i<raw.length;i++){
   const [a,b,c,d]=[raw[Math.max(0,i-2)],raw[i-1],raw[i],raw[Math.min(raw.length-1,i+1)]],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/.35))
   for(let j=i>1?1:0;j<=n;j++){const t=j/n,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);line.push([f(0),f(1)])}
  }
  let run=0
  line.forEach((p,i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(a[1]-b[1])/l,z=(b[0]-a[0])/l
   if(i)run+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])
   const w=width/2*(1+wave*(.22*Math.sin(run*1.7+p[0])+.12*Math.sin(run*4.3)))
   for(let j=0;j<5;j++){
    const v=j/2-1,X=p[0]+x*v*w,Z=p[1]+z*v*w
    P.push(X,ground(X,Z)+.006+.022*(1-v*v),Z);U.push(0,v)
    if(i&&j){const k=P.length/3-1;J.push(k-6,k-5,k,k,k-1,k-6)}
   }
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const m=light.material(5,null,color);m.side=T.DoubleSide
 const at='base*=.89+tile*.237;'
 if(!m.fragmentShader.includes(at))throw Error('玉石の材質')
 // 白い玉石。上に重なる丸い石を選び、石の縁と、石の間の影だけを暗くする。黒い線は引かない（描き方は担当Gの ext-common-bed-gravel.js と同じ考え）。
 // 角ばった砕石（wave=0、オマーン館）は、下の元の描き方のまま。
 if(wave)m.fragmentShader='vec2 pebbleHash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}\n'+m.fragmentShader.replace(at,`
    {vec2 g0=P.xz*24.+.5*(texture2D(grain,P.xz*.61).rg-.47),c0=floor(g0),f0=g0-c0,off=vec2(0.),id=vec2(.5);
     float near0=1.-smoothstep(.014,.05,sqrt(length(dFdx(P.xz))*length(dFdy(P.xz)))),top=-1.,dome=0.;
     for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=vec2(float(i),float(j)),h=pebbleHash(c0+c),k=pebbleHash(c0+c+71.3),o=c+.5+.62*(h-.5)-f0;
      float t=k.x*3.1416,r=.69+.25*k.y*k.y;
      vec2 e=vec2(cos(t)*o.x+sin(t)*o.y,(cos(t)*o.y-sin(t)*o.x)*(1.1+.45*h.y))/r;
      // 真円にせず、少し角のある石にする。
      float d=mix(dot(e,e),pow(max(abs(e.x*.8+e.y*.6),abs(e.y*.8-e.x*.6)),2.)*1.35,.45);
      if(d<1.){float lift=sqrt(1.-d),z=lift*r*.8+.5*h.x;if(z>top){top=z;dome=lift;off=o/r;id=vec2(h.y,k.x);}}
     }
     n=vec3(n.x,abs(n.y),n.z);
     if(near0>.3&&(abs(U.y)>.80+.22*id.y||top<0.&&abs(U.y)>.80))discard;
     vec3 hue=mix(vec3(1.045,.985,.955),vec3(.985,1.,1.03),id.y);
     vec3 stone=top<0.?vec3(.50,.47,.44):hue*(.84+.32*id.x)*(.80+.28*smoothstep(.05,.62,dome))*(.92+.16*clamp(top,0.,1.))*(.90+.21*texture2D(grain,P.xz*7.3+id*3.).g);
     base*=mix(vec3(.97),stone,near0);
     n=normalize(n-vec3(off.x,0.,off.y)*.62*(1.-.5*dome)*near0*step(0.,top));}`)
 else m.fragmentShader=m.fragmentShader.replace(at,`
    {vec2 q=P.xz/.062;
     float px=max(length(fwidth(q)),.001),near0=1.-smoothstep(.35,1.3,px);
     n=vec3(n.x,abs(n.y),n.z);
     // 最も近い石と次に近い石の距離で、丸い石と隙間の影を描く。
     vec2 cell=floor(q),best=vec2(0),id=vec2(0);float d1=9.,d2=9.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 c=cell+vec2(float(i),float(j)),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);
      vec2 o=c+.5+(h-.5)*.82-q;float e=h.x*3.14,k=.78+.4*h.y;
      vec2 s=vec2(o.x*cos(e)+o.y*sin(e),(o.y*cos(e)-o.x*sin(e))*1.28)*k;float d=length(s);
      if(d<d1){d2=d1;d1=d;best=o;id=h;}else d2=min(d2,d);
     }
     float rim=clamp((d2-d1)*2.6,0.,1.),dome=smoothstep(0.,.42,rim);
     float ragged=smoothstep(1.,.72,abs(U.y)+.34*(id.x-.5));
     if(near0>.3&&ragged<.5)discard;
     float tone=mix(.70,1.24,id.y)*(id.x>.86?.62:1.);
     vec3 hue=mix(vec3(1.),mix(vec3(1.03,1.,.96),vec3(.96,.99,1.05),step(.5,id.x)),.8);
     base=mix(base*.86,base*tone*hue*(.94+.12*texture2D(grain,P.xz*3.1).r),near0);
     base*=mix(1.,mix(.40,1.,dome),near0);
     n=normalize(n+near0*vec3(-best.x,0.,-best.y)*1.05*(1.-.35*dome));}`)
 // 外側は金属の縁でまっすぐ切れる。石がこぼれるのは草の側だけ。
 if(sharp)m.fragmentShader=m.fragmentShader.replace('abs(U.y)>.80+.22*id.y||top<0.&&abs(U.y)>.80','-U.y>.80+.22*id.y||top<0.&&-U.y>.80')
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 if(E.length){
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(E,3));e.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(E.length/3*2),2));e.setIndex(K);const up=new Float32Array(E.length);for(let i=1;i<up.length;i+=3)up[i]=1;e.setAttribute('normal',new T.Float32BufferAttribute(up,3))
  const s=light.material(5,null,[.60,.60,.59]);s.side=T.DoubleSide;s.polygonOffset=true;s.polygonOffsetFactor=-4;s.polygonOffsetUnits=-24
  const rim=new T.Mesh(e,s);rim.name=name+'の金属の見切り';scene.add(rim)
 }
 const mesh=new T.Mesh(g,m);mesh.name=name;scene.add(mesh);return mesh
}
// 丸いトイレの島と、その東の島。通路の入口と建物の際は切る。線は石の帯の中心で、内側の端が草に少し掛かる。
export const zoneFBeds=[[[-251.4,63.0],[-253.9,63.4],[-255.3,63.2],[-257.1,62.75],[-258.75,62.26],[-259.6,61.85],[-261.17,59.8],[-261.75,58.75],[-261.91,57.71],[-261.21,54.71],[-260.75,52.42],[-259.3,50.6],[-256.81,49.46],[-254.27,48.58],[-250.87,47.88],[-248.05,46.88],[-245.87,46.28],[-243.7,45.95],[-242.1,45.7],[-240.95,45.95]],[[-239.85,48.72],[-239.2,48.35],[-237.42,48.1],[-235.59,48.56],[-233.79,49.59],[-231.18,49.4],[-228.74,49.38],[-227.12,50.48],[-227.05,51.68],[-228.54,52.96],[-230.33,53.42]]]
// ポーランド館の前の通りの三つの植え床。明るいベージュの玉石が全周を囲む（878-0、879-3、880-0、空中写真）。
export const streetBeds=[[[-148.7,46.25],[-149.32,45.62],[-150.28,45.94],[-151.02,46.44],[-152.59,47.16],[-154.92,47.29],[-156.77,47.29],[-157.97,47.77],[-158.3,48.41],[-157.85,49.23],[-156.13,49.89],[-154.48,50.3],[-153.06,50.38],[-151.85,49.9],[-150.5,48.87],[-149.39,47.6],[-148.7,46.25]],[[-147.18,50.21],[-146.3,49.13],[-145.05,48.18],[-143.63,47.36],[-141.98,46.95],[-139.92,46.79],[-137.46,47.07],[-136.18,48.28],[-135.61,49.63],[-135.0,50.59],[-134.0,51.04],[-132.77,50.68],[-131.73,49.77],[-130.5,49.36],[-128.64,48.79],[-126.57,48.45],[-124.75,48.4],[-124.35,49.45],[-123.95,51.05],[-123.65,52.35],[-123.52,53.35],[-123.68,54.12],[-124.3,54.5],[-125.5,54.5],[-127.18,54.48],[-128.43,54.06],[-129.91,53.73],[-131.38,53.9],[-133.24,53.81],[-135.32,53.65],[-137.37,53.41],[-138.16,52.5],[-138.95,51.6],[-139.68,51.8],[-140.92,51.14],[-142.01,51.05],[-143.06,51.3],[-143.91,51.42],[-144.92,51.76],[-145.9,51.4],[-146.92,50.59],[-147.18,50.21]],[[-117.63,53.6],[-117.34,53.05],[-116.66,52.74],[-115.79,52.94],[-114.94,53.37],[-113.45,53.33],[-112.0,53.12],[-111.01,53.23],[-110.32,53.96],[-110.42,54.75],[-111.41,55.17],[-112.83,55.34],[-114.49,55.26],[-115.92,55.06],[-116.76,54.52],[-117.49,53.92],[-117.63,53.6]]]
// トイレ棟の南の広場の四つの植え床（885-0と真上の図、大阪市の2025年の空中写真）。形は今の3Dの植え床の外周に合わせた。館の壁の際と、ごみ箱の列の下は縁が見えないので切る。
export const plazaBeds=[[[-234.44,88.91],[-233.86,88.16],[-233.05,88.04],[-232.13,88.39],[-231.37,89.38],[-229.81,89.66],[-228.89,90.47],[-228.83,91.75],[-229.81,92.15],[-231.55,91.92],[-232.94,91.34],[-233.75,90.71],[-234.44,89.72],[-234.44,88.91]],[[-222.58,92.62],[-223.91,92.21],[-224.84,92.33],[-225.59,91.63],[-225.76,90.36],[-225.3,89.49],[-223.85,88.8],[-222.58,88.1],[-221.31,86.95],[-220.38,85.44],[-218.76,84.75],[-217.6,85.5],[-216.91,87.06],[-216.79,88.33],[-217.31,89.32]],[[-220.55,95.16],[-220.21,94.64],[-219.16,94.58],[-217.78,94.18],[-216.33,93.54],[-214.88,92.96],[-214.36,94.12],[-214.36,95.8],[-215.35,96.55],[-217.14,96.9],[-218.88,97.13],[-219.97,96.55],[-220.5,95.62],[-220.55,95.16]],[[-229.0,111.88],[-229.41,110.44],[-229.29,109.34],[-228.6,107.89],[-227.15,106.27],[-226.63,104.77],[-226.05,103.72],[-224.66,103.72],[-223.33,103.55],[-221.94,103.96],[-220.61,103.72],[-219.16,102.97],[-217.6,103.44],[-217.43,104.53],[-216.68,105.58],[-215.29,106.21],[-214.13,105.92],[-213.21,105.69]]]
