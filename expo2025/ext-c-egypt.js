// エジプト館〔Egypt〕（36-1の東端）の看板の絵と、セネガル館〔Senegal〕の3色の幕。元はどちらもぼやけた写真だった。
// 看板: 協会の360度実写60を正面に直し、大きな色の移り変わりは67×19点の色の面、浮き彫りと黄金の像は輪郭と面の色へ直した。写真は貼らない。
// 字は Noto Sans CJK JP（SIL OFL 1.1）の輪郭。実物の書体は幾何学的な別の書体で、字の形は少し違う。
// 色は来場者の写真（2025-05-17、曇り）の同じ場所に合わせ、2025-09-01（晴れ、別の撮影者）で色味の並びを確かめた。投光器と下の横棒に隠れた所は無地。
import * as T from './lib/three.module.min.js'
import {register} from './ext-c-one.js'
import {shapes} from './ext-c-bangla.js'
import {size,grid,art} from './ext-c-egypt-data.js'
const line=[-206.2,-152.9],along=[.9968760,.0789875],out=[-.0789875,.9968760]
export const panel={l:25.002,r:36.702,b:3.428,t:6.678,o:.957}
const tone=c=>c.map(v=>.93*(v/255)**.72)
export function egyptPanel(parent,light){
 const {l,r,b,t,o}=panel,[nx,ny]=size
 const mesh=(P,C,I,name)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>[out[0],0,out[1]][i%3]),3));g.setIndex(I)
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name=name;parent.add(m);return m
 }
 const place=(x,y,w)=>{const u=l+(r-l)*x;return [line[0]+along[0]*u+out[0]*w,b+(t-b)*y,line[1]+along[1]*u+out[1]*w]}
 const s=atob(grid),P=[],C=[],I=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=3*(i+(nx+1)*j);P.push(...place(i/nx,1-j/ny,o));C.push(...tone([0,1,2].map(q=>s.charCodeAt(k+q))));if(i<nx&&j<ny){const a=i+(nx+1)*j;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
 mesh(P,C,I,'エジプト館の看板の地')
 const p=[],c=[],q=[]
 for(const v of shapes(art)){
  const Q=T.ShapeUtils.area(v.P)<0?v.P.slice().reverse():v.P,n=p.length/3,k=tone(v.color)
  for(const e of Q){p.push(...place(e.x,e.y,o+.003));c.push(...k)}
  for(const [e,f,g]of T.ShapeUtils.triangulateShape(Q,[]))q.push(n+e,n+f,n+g)
 }
 // 輪郭は同じ面に重なる順に並べてあり、奥行きを書かずに順番どおり重ねる。
 const m=mesh(p,c,q,'エジプト館の看板の絵');m.material.depthWrite=false;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-1;m.material.polygonOffsetUnits=-2;m.renderOrder=1
 return m
}
// セネガル館の幕。中央の黄に緑の五角星。会期中の来場者の写真4枚（2025-05-17、06-20、07-28、09-01、撮影者は別々）で同じ。
// 緑と赤は今までの縁の色のまま。黄は写真3枚の比（赤1に対して緑.90〜.97、青.17〜.39）に合わせた。
export const flag={u:[12.70,24.04],y:[2.615,3.335],cut:[16.485,20.252],star:[18.3685,2.975,.225],green:[.161,.506,.349],yellow:[.918,.820,.259],red:[.718,.208,.259]}
const f=v=>v.toFixed(4),v3=c=>`vec3(${c.map(f)})`
register('farRest:senegal',`
    if(mapped&&P.y>${f(flag.y[0])}&&P.y<${f(flag.y[1])}&&P.x> -194.5&&P.x< -181.&&P.z> -152.5&&P.z< -148.){
      vec2 flagAt=P.xz-vec2(-206.2,-152.9);float flagU=dot(flagAt,vec2(.9968760,.0789875)),flagW=dot(flagAt,vec2(-.0789875,.9968760));
      if(flagU>${f(flag.u[0])}&&flagU<${f(flag.u[1])}&&flagW>1.40&&flagW<1.60){
        float flagPx=max(fwidth(flagU),.0005);
        base=mix(mix(${v3(flag.green)},${v3(flag.yellow)},smoothstep(-flagPx,flagPx,flagU-${f(flag.cut[0])})),${v3(flag.red)},smoothstep(-flagPx,flagPx,flagU-${f(flag.cut[1])}));
        vec2 starAt=vec2(abs(flagU-${f(flag.star[0])}),P.y-${f(flag.star[1])});
        starAt-=2.*max(dot(vec2(.809017,-.587785),starAt),0.)*vec2(.809017,-.587785);
        starAt-=2.*max(dot(vec2(-.809017,-.587785),starAt),0.)*vec2(-.809017,-.587785);
        starAt.x=abs(starAt.x);starAt.y-=${f(flag.star[2])};
        vec2 starArm=.382*vec2(.587785,.809017)*1.0-vec2(0.,1.);
        float starT=clamp(dot(starAt,starArm)/dot(starArm,starArm),0.,${f(flag.star[2])}),starD=length(starAt-starArm*starT)*sign(starAt.y*starArm.x-starAt.x*starArm.y);
        base=mix(${v3(flag.green)},base,smoothstep(-flagPx,flagPx,starD));
        base*=.965+.05*texture2D(grain,vec2(flagU*.9,P.y*.35)).r;
      }
    }`,['kantha'])
