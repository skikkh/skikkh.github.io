// 中央南西の館の裏の車路の縁石、駐車枠の破線、イタリア館の北の歩道と東の裏庭の淡い舗装。
// 位置は大阪市の2025年の空中写真（1画素約0.33m）で読んだ（誤差は約0.5m）。
// 縁石が短いコンクリートの塊の列であること、歩道が車路より淡いことは、協会のリング上の360度実写 RU-in52、RU-in53 でも確かめた。
import * as T from './lib/three.module.min.js'
const sand=[
 // イタリア館の北の歩道と東の裏庭
 [[-286,-85],[-279.5,-83.2],[-274,-81.8],[-262,-79],[-249,-75.1],[-240,-72.7],[-230,-69.6],[-220,-66.9],[-210,-63.9],[-200,-61.1],[-190,-58.1],[-181.4,-55.3],[-184.6,-45],[-187.1,-36.1],[-213.7,-36.1],[-208,-59],[-229.3,-64.4],[-231,-67.5],[-250,-72.5],[-279.5,-80.3]],
 // 南の売店の並びの東の端
 [[-262,-43.2],[-250,-40],[-237.6,-38],[-237,-36.3],[-250,-36.6],[-258,-38.3],[-266,-40.6]]
]
const kerbs=[
 [[-246,-79.6],[-240,-78.3],[-230,-75.2],[-220,-72],[-205,-68],[-195,-65],[-185,-61.5],[-170,-57],[-160,-54],[-155,-52.3],[-150,-51.2],[-140,-50.3],[-130,-49.4],[-120,-48.7],[-108,-47.8],[-107.6,-50],[-105.5,-52],[-105,-55],[-103.6,-57.5],[-104.6,-60],[-103.5,-64.8],[-101,-66.5],[-100.2,-69.5],[-101.2,-71.8],[-98.4,-81],[-96.7,-86.5]],
 [[-84,-69],[-90,-70.6],[-95,-72.7],[-97.5,-64],[-100,-55],[-102,-49.8],[-104,-47],[-103.3,-44.5],[-104.4,-40.6],[-107.5,-41.3]],
 [[-110,-41.8],[-122,-43.3],[-130,-44],[-140,-44.9],[-150,-46],[-165,-46.2],[-177.6,-46],[-177,-20],[-176.2,0],[-175.8,20]],
 [[-249,-75.1],[-240,-72.7],[-230,-69.6],[-220,-66.9],[-210,-63.9],[-200,-61.1],[-190,-58.1],[-181.4,-55.3],[-184.6,-45],[-187.1,-36.1],[-215,-36.1],[-237,-36.3],[-250,-36.6],[-258,-38.3],[-270,-41.8],[-285,-46.1],[-298,-49.4]],
 [[-248.7,21],[-248.5,6]],
 [[-248.05,-8.5],[-248,-10],[-247.3,-30.5],[-216,-30.7],[-215,-31.8],[-213.5,-31.8],[-212.3,-30.6],[-182.5,-30],[-181.7,0],[-181,20],[-180.7,37]],
 [[-138.5,88.2],[-130,91.0],[-120,94.2],[-110,96.8],[-104,98.8],[-97.5,101.9],[-85,102.3]]
]
// 縁石でなく、路面に引いた白い線（幅15cm）。来場者の写真（Wikimedia Commons「シンガポール館2025.jpg」、2025-06-21 11:57）で平らな塗装と分かる。
const painted=[[[-279,-38.5],[-263,-33.3],[-254.5,-31],[-252.8,-29],[-252.9,-15],[-253.7,0],[-253.8,20]]]
// 駐車枠の破線
const dashes=[[[-98.5,-61.5],[-89,-58.5]],[[-99.5,-58.5],[-89.5,-55.5]],[[-100,-55.6],[-90.5,-53]],[[-101,-52.2],[-91,-49.8]],[[-93.2,-60.5],[-96,-51.5]],[[-92.5,-70],[-93.4,-66.5]],[[-89.2,-71.5],[-90.5,-66]],
 [[-192.5,-56.5],[-194.2,-51]],[[-192.5,-56.5],[-190.5,-56]],[[-194,-48],[-188.6,-46.2]]]
export function backLanes(scene,light,ground){
 const root=new T.Group();root.name='中央南西の館の裏の縁石と歩道';scene.add(root)
 const add=(name,P,N,U,J,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);const o=new T.Mesh(g,m);o.name=name;root.add(o)}
 const spot='base*=.89+tile*.237;',make=(tint,code)=>{const m=light.material(5,null,tint);if(!m.fragmentShader.includes(spot))throw Error('館の裏の縁石の材質');m.fragmentShader=m.fragmentShader.replace(spot,code);return m}
 // 淡いベージュの舗装。リング上の実写では大きな板の列に見えるが、割り付けは読めないため、色のむらだけを入れる。
 {const P=[],N=[],U=[],J=[]
  for(const ring of sand){const from=P.length/3
   for(const [x,z]of ring){P.push(x,ground(x,z)+.011,z);N.push(0,1,0);U.push(.3,.3)}
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=[a,b,c].map(i=>ring[i]),up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
    J.push(from+a,...(up>0?[from+b,from+c]:[from+c,from+b]))}}
  const m=make([.535,.495,.465],`{float w=1.-smoothstep(3.,16.,dist);base*=1.+.10*(texture2D(grain,P.xz*.061).r-.5)+.07*(texture2D(grain,P.zx*.0171).g-.5)+w*.16*(texture2D(grain,P.xz*1.31).g-.47);}`)
  m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-18;add('イタリア館の北の歩道と東の裏庭',P,N,U,J,m)}
 // 縁石。同じ写真で、路面とほぼ同じ高さの淡いコンクリートの帯に見えるため、幅30cm、高さ3cmとした。長さ60cmごとに目地。角は斜めに合わせる。
 {const P=[],N=[],U=[],J=[],w=.15,h=.03
  for(const path of kerbs){let run=0
   const off=path.map((p,i)=>{const dir=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},a=dir(path[Math.max(0,i-1)],path[Math.max(1,i)]),b=i<path.length-1?dir(p,path[i+1]):a,m=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...m),k=Math.min(1.6,2/l);return[-m[1]/l*k*w,m[0]/l*k*w]})
   for(let i=1;i<path.length;i++){
    const [ax,az]=path[i-1],[bx,bz]=path[i],l=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,[ox,oz]=off[i-1],[qx,qz]=off[i],n=Math.max(1,Math.ceil(l/6))
    const face=(s0,y0,s1,y1,N0)=>{for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,o=P.length/3
      for(const [t,s,y]of[[t0,s0,y0],[t1,s0,y0],[t1,s1,y1],[t0,s1,y1]]){const cx=ax+(bx-ax)*t,cz=az+(bz-az)*t,x=cx+(ox+(qx-ox)*t)*s,z=cz+(oz+(qz-oz)*t)*s;P.push(x,ground(cx,cz)+y,z);N.push(...N0);U.push((run+l*t)*.01,(s+1)*.1)}
      const a=[1,2,3].map(e=>[P[3*(o+e)]-P[3*o],P[3*(o+e)+1]-P[3*o+1],P[3*(o+e)+2]-P[3*o+2]]),c=[a[0][1]*a[1][2]-a[0][2]*a[1][1],a[0][2]*a[1][0]-a[0][0]*a[1][2],a[0][0]*a[1][1]-a[0][1]*a[1][0]]
      J.push(...(c[0]*N0[0]+c[1]*N0[1]+c[2]*N0[2]>0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))}}
    face(-1,h,1,h,[0,1,0]);face(1,-.02,1,h,[nx,0,nz]);face(-1,-.02,-1,h,[-nx,0,-nz]);run+=l}}
  const m=make([.60,.60,.585],`{float s=U.x*100./.6,a=max(fwidth(s),.004);base*=1.+.14*(texture2D(grain,vec2(floor(s)*.37,.2)).r-.5)+.10*(texture2D(grain,P.xz*.9).g-.5);
     base*=1.-.45*(1.-smoothstep(.012,.014+a,abs(fract(s+.5)-.5)))*min(1.,.03/a);}`)
  // 床の舗装が後から重なって暗く見えないよう、駐車枠と同じく手前へ寄せる。
  m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-24;add('館の裏の車路の縁石',P,N,U,J,m)}
 {const P=[],N=[],U=[],J=[]
  for(const [a,b]of dashes){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],s=[-d[1]*.06,d[0]*.06]
   for(let t=0;t<l;t+=1.1){const o=P.length/3,e=Math.min(l,t+.6)
    for(const [q,k]of[[t,1],[e,1],[e,-1],[t,-1]]){const x=a[0]+d[0]*q+s[0]*k,z=a[1]+d[1]*q+s[1]*k;P.push(x,ground(x,z)+.016,z);N.push(0,1,0);U.push(.3,.3)}
    J.push(o,o+1,o+2,o,o+2,o+3)}}
  for(const path of painted)for(let i=1;i<path.length;i++){
   const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/3),s=[-(b[1]-a[1])/l*.075,(b[0]-a[0])/l*.075]
   for(let t=0;t<n;t++){const o=P.length/3
    for(const [q,k]of[[t/n,1],[(t+1)/n,1],[(t+1)/n,-1],[t/n,-1]]){const x=a[0]+(b[0]-a[0])*q+s[0]*k,z=a[1]+(b[1]-a[1])*q+s[1]*k;P.push(x,ground(x,z)+.016,z);N.push(0,1,0);U.push(.3,.3)}
    J.push(o,o+1,o+2,o,o+2,o+3)}}
  const m=light.material(5,null,[.72,.72,.71]);m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-24;m.side=T.DoubleSide;add('館の裏の駐車枠',P,N,U,J,m)}
 return root
}
