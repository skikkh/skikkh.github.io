// 英国館の前庭の床。広場と同じ灰色一色だった所を、淡い敷石と、青緑の濃淡の帯の床に塗り分ける。
// 位置は大阪市の2025年の空中写真（1画素約0.33m）で読んだ（誤差は約0.5m）。塗り分けと前縁の黒い見切りは、協会の360度実写 888、889、890 でも確かめた。
// 北西の庭（丸太の前、X-202.5〜-196.5）は、協会の360度実写887を真上から見た図に直して読んだ。
import * as T from './lib/three.module.min.js'
export const pale=[
 // 入口の前、西の丸太の奥（東の席の床は、色の資料が1つだけなので元の色のまま）
 [[-182,110.2],[-174.5,112.4],[-174.2,113.3],[-175,119.3],[-174.4,123.6],[-178.1,122.2],[-182.9,119.6]],
 [[-192.8,111.2],[-186.3,112.4],[-186.2,115.9],[-192.6,113.4]]
]
export const teal=[
 [[-174.2,113.3],[-165,115.6],[-165.2,119.8],[-166.5,121],[-168.2,124.7],[-171.5,123.9],[-174.4,123.6],[-175,119.3]],
 [[-192.6,113.4],[-186.2,115.9],[-186.6,117.6],[-192.9,114.4]]
]
// 広場との境の黒い見切り
export const edges=[
 [[-182.9,119.6],[-178.1,122.2],[-174.4,123.6],[-171.5,123.9],[-168.2,124.7]],
 [[-192.9,114.4],[-186.6,117.6]]
]
// 北西の庭: 淡い敷石、広場との境の黒い見切り、砂利
export const garden=[[-202.42,97.93],[-200.75,98],[-200.85,98.6],[-198,99],[-197.95,99.5],[-196.6,99.65],[-196.5,101.6],[-198.2,101.45],[-201.12,101.22]]
export const gardenEdge=[[-203.85,94.7],[-202.42,97.93],[-201.12,101.22],[-199.6,104.6]]
export const pebbles=[[-203.68,95.32],[-203,95.05],[-202,94.7],[-201.3,94.4],[-201.4,95.7],[-202.5,96.2],[-202.75,95.62],[-203.38,95.85]]
export const mulch=[[-202.98,96.55],[-202.5,96.25],[-201.6,96],[-201.3,97.9],[-202.4,97.9]]
export function ukFront(scene,light,ground){
 const root=new T.Group();root.name='英国館の前庭の床';scene.add(root)
 const spot='base*=.89+tile*.237;'
 const make=(tint,code,layer)=>{const m=light.material(5,null,tint);if(!m.fragmentShader.includes(spot))throw Error('英国館の前庭の材質');if(code)m.fragmentShader=m.fragmentShader.replace(spot,code);m.polygonOffset=true;m.polygonOffsetFactor=-layer;m.polygonOffsetUnits=-layer*6;return m}
 const add=(name,P,J,m)=>{const g=new T.BufferGeometry(),n=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:n*3},(_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(n*2).fill(.3),2));g.setIndex(J);const o=new T.Mesh(g,m);o.name=name;root.add(o)}
 const face=(P,J,ring,lift)=>{const from=P.length/3
  for(const [x,z]of ring)P.push(x,ground(x,z)+lift,z)
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[a,b,c].map(i=>ring[i]),up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
   J.push(from+a,...(up>0?[from+b,from+c]:[from+c,from+b]))}}
 const wear='float w=1.-smoothstep(3.,16.,dist);base*=1.+.08*(texture2D(grain,P.xz*.061).r-.5)+.06*(texture2D(grain,P.zx*.0171).g-.5)+w*.13*(texture2D(grain,P.xz*1.31).g-.47);'
 {const P=[],J=[];for(const r of pale)face(P,J,r,.011)
  // 敷石の割り付けは寸法を測れていないため、目地は描かない。
  add('英国館の前庭の淡い敷石',P,J,make([.64,.585,.565],`{${wear}}`,3))}
{const P=[],J=[];face(P,J,garden,.011)
  // 段の高さ0.35m、向き11.4度は実測。1枚の長さは読める目地3本から約0.8mとした近似。
  add('英国館の北西の庭の敷石',P,J,make([.64,.585,.565],`{vec2 q=P.xz-vec2(-200.,101.05);float u=dot(q,vec2(.9803,.1977)),v=dot(q,vec2(-.1977,.9803)),k=floor(v/.35),h=fract(sin(k*12.9898)*43758.5),e=(u+h*.8)/.8,id=fract(sin(dot(vec2(k,floor(e)),vec2(12.99,78.23)))*4375.5),
     j=min(min(fract(v/.35),1.-fract(v/.35))*.35,min(fract(e),1.-fract(e))*.8),a=max(fwidth(v)+fwidth(u),.002),n=1.-smoothstep(8.,22.,dist);
     base*=1.+.07*(id-.5);base*=1.-.34*n*min(1.,.010/a)*(1.-smoothstep(.003,.003+a,j));${wear}}`,3))}
 {const P=[],J=[];face(P,J,pebbles,.011)
  add('英国館の北西の庭の砂利',P,J,make([.62,.61,.6],`{vec2 c=P.xz/.035,i=floor(c);float m=9.,t=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=fract(sin(vec2(dot(i+g,vec2(127.1,311.7)),dot(i+g,vec2(269.5,183.3))))*43758.5);float d=length(g+o-fract(c));if(d<m){m=d;t=o.x;}}
     float n=1.-smoothstep(4.,14.,dist);base*=mix(.86,(.72+.45*t)*(1.-.6*smoothstep(.45,.8,m)),n);}`,3))}
 {const P=[],J=[];face(P,J,mulch,.011)
  // 鉄の縁の外の、赤茶の木の細片。色は画面でとなりの植え床の土と同じ明るさになる値。
  add('英国館の北西の庭の木の細片',P,J,make([.21,.10,.055],`{vec2 c=P.xz/vec2(.045,.018),i=floor(c);float m=9.,t=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=fract(sin(vec2(dot(i+g,vec2(127.1,311.7)),dot(i+g,vec2(269.5,183.3))))*43758.5);float d=length(g+o-fract(c));if(d<m){m=d;t=o.x;}}
     float n=1.-smoothstep(4.,14.,dist);base*=mix(.86,(.6+.75*t)*(1.-.6*smoothstep(.45,.8,m)),n);}`,3))}
 {const P=[],J=[];for(const r of teal)face(P,J,r,.011)
  // 淡い帯が地の色。濃い帯は約2.7mごと、幅約1m。帯は南北からわずかに傾く。
  add('英国館の前庭の青緑の床',P,J,make([.385,.433,.426],`{float s=(P.x+.12*(P.z-120.)+170.35)/2.7,q=abs(fract(s+.5)-.5)*2.7,a=max(fwidth(P.x)+.12*fwidth(P.z),.006);
     base*=mix(vec3(1.),vec3(.745,.811,.831),1.-smoothstep(.5-a,.5+a,q));${wear}}`,3))}
 {const P=[],J=[]
  for(const path of [...edges,gardenEdge])for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*.03,nz=(b[0]-a[0])/l*.03
   face(P,J,[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],.014)}
  add('英国館の前庭の黒い見切り',P,J,make([.10,.10,.105],'',4))}
 return root
}
