// EXPOホールの手前の黒い棟（55-1）。灰色の無地の屋根と、空の写り込んだ写真の壁を、折板と横張りの黒い板で作り直す。
// 近くの壁と設備は visitor-se-back.js、壁画は painted-north.js。ここは離れて見る形の壁、折板の屋根、近くの壁の板の割り付けを受け持つ。
// 形と高さは元の外形。屋根の割り付け: リング上の実写 807-1 を真上へ起こし、幅20.5mに山が約41本（0.5m）。白い屋根と別棟は大阪市の2025年の空中写真。
// 壁: 731-0（昼の日なた）と 807-1（日の出の逆光）で、つやのない黒い横張り。板の高さ41.5cmは731-0の筋の数からの概数、板の長さ3.03mは推定。
import * as T from './lib/three.module.min.js'
import {paintedFace} from './painted-north.js'
const ox=314.75,oz=183.75,c=.95910,s=.28303
const place=(u,y,v)=>[ox+u*c-v*s,y,oz+u*s+v*c]
export const blackHallGLSL=/* glsl */`
vec3 hall55(vec3 P,vec3 n,vec3 old,float dist,bool photo){
  vec2 q=P.xz-vec2(314.75,183.75);
  float u=dot(q,vec2(.95910,.28303)),v=dot(q,vec2(-.28303,.95910)),w=clamp(dist*.0014,.002,.4);
  if(u<-23.||u>35.6||v<-1.4||v>20.2||P.y<.02)return old;
  // 広場に向いた面は大きな壁画（印刷の面）。ここでは触らない。
  if(n.z<-.5&&v<-.9)return old;
  if(n.y>.7){
    if(!photo)return old;
    if(u<-.05){
      // 白い膜の屋根。約2mの幅の継ぎ目と、縁の折り返し。
      float weld=(1.-smoothstep(.02,.02+w,abs(fract(v/2.+.25)-.5)*2.))*min(1.,.05/w);
      return vec3(.80,.815,.81)*(1.-.07*weld)*(.985+.015*sin(u*.9+v*.37));
    }
    float across=u<23.05?v:u;
    float ridge=smoothstep(.12,.21,abs(fract(across/.5)-.5));
    return vec3(.62,.638,.645)*mix(mix(.86,1.08,ridge),.98,smoothstep(.10,.32,w));
  }
  if(abs(n.y)>.3||!photo&&dot(old,vec3(.3,.5,.2))>.38)return old;
  float along=abs(n.x*.95910+n.z*.28303)>.7?v:u,row=floor(P.y/.415);
  float lap=fract(P.y/.415),end=abs(fract(along/3.03+.37*row)-.5)*3.03;
  float cut=(1.-smoothstep(.012,.022+w,min(lap,1.-lap)*.415))*min(1.,.03/w);
  float joint=(1.-smoothstep(.003,.006+w,end))*min(1.,.012/w);
  float id=fract(sin(row*12.99+floor(along/3.03+.37*row)*78.2)*4375.5);
  // 板の上端は前へ出て明るく、下端は重なりの陰に入る。
  float board=(.90+.16*lap+.08*id)*(1.-.31*cut-.20*joint);
  if(photo&&u<.3&&abs(n.x*.95910+n.z*.28303)>.7&&P.y>3.93&&P.y<5.41){
    // 白い屋根の上の横長の高窓
    float a=v-.70,b=v-2.38,d=v-4.25,e=v-6.07;
    float g=(step(0.,a)*step(a,1.6)+step(0.,b)*step(b,1.8)+step(0.,d)*step(d,1.7)+step(0.,e)*step(e,1.83));
    if(g>.5)return vec3(.33,.365,.395);
  }
  // 近くで立つ壁（visitor-se-back.js）は、その色に板の割り付けだけを重ねる。
  return (photo?vec3(.327,.325,.348):old)*board;
}
`
export function blackHall(scene,light){
 const P=[],C=[],J=[]
 const put=(p,k)=>{P.push(...p);C.push(...k);return P.length/3-1}
 const quad=(a,b,d,e)=>J.push(a,b,d,b,e,d)
 const steel=[.62,.638,.645],valley=[.475,.492,.502],dark=[.169,.165,.165]
 const profile=[[0,0],[.14,0],[.235,1],[.365,1],[.46,0]]
 // 折板。a方向に山が走り、b方向に0.5mで並ぶ。
 function fold(n,point){
  let last
  for(let i=0;i<=n;i++)for(const [t,h]of profile){
   const b=i*.5+t;if(b>n*.5+.001)break
   const k=valley.map((x,j)=>x+(steel[j]-x)*h)
   const row=[0,1].flatMap(e=>[put(point(e,b,.03+.15*h),k),put(point(e,b,.015+.15*h),dark),put(point(e,b,-.12),dark)])
   if(last){
    quad(last[0],last[3],row[0],row[3])
    for(const e of [0,3])quad(last[e+1],last[e+2],row[e+1],row[e+2])
   }
   last=row
  }
 }
 fold(41,(e,b,h)=>place(e?23.22:-.02,(e?7.2:8.0)+h,-.8+b))
 fold(20,(e,b,h)=>place(25.15+b,(e?3.80:4.32)+h,e?10.95:-.78))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(J)
 const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const mesh=new T.Mesh(flat,m);mesh.name='EXPOホール手前の黒い棟の折板屋根';scene.add(mesh)
 // 壁、縁の金物、換気フードは visitor-se-back.js の物を使い、ここでは重ねない。離れると山がちらつくので、元の屋根面の塗り分けへ渡す。
 // 離れて見る形では、北の壁画も元のぼやけた写真のままだった。近くと同じ描き起こしの絵を小さな画像で置く。
 const far=new T.BufferGeometry(),q=[[-26.34,0,25.9,4.62],[-14.1,4.62,8.95,8.3]]
 far.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([a,b,c,d])=>[a,b,0,c,b,0,c,d,0,a,d,0]),3))
 far.setAttribute('normal',new T.Float32BufferAttribute(q.flatMap(()=>[0,0,1,0,0,1,0,0,1,0,0,1]),3))
 far.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(16),2))
 far.setIndex(q.flatMap((_,i)=>[0,1,2,0,2,3].map(k=>k+4*i)))
 const picture=paintedFace(far,light,{children:[]},true)
 const nx=.28472881,nz=-.95860811
 picture.matrixAutoUpdate=false
 picture.matrix.makeBasis(new T.Vector3(nz,0,-nx),new T.Vector3(0,1,0),new T.Vector3(nx,0,nz)).setPosition(323.63554+nx*.07,0,185.30034+nz*.07)
 picture.matrixWorldNeedsUpdate=true
 picture.name='EXPOホール手前の黒い棟の壁画（離れて見る形）';scene.add(picture)
 return (p,near)=>{const d=Math.hypot(p.x-320,p.z-195);mesh.visible=d<170;picture.visible=!near&&d<420}
}
