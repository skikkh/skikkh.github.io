// モナコ館の庭の、元の3Dに無かった物。店の北の黒い円い屋根と手の形の彫刻、赤い案内板、円筒棟の前の黒い輪、光る白い縦の札、木の箱を積んだ壁。
// 位置は大阪市の空中写真と、協会の360度実写 Sora-04（立ち位置 (63.9,-243.6)、会場の方位＝VR方位+101.3）の視線。
// 形と色は HETGALLERY（ヘットギャラリー）のモナコ館の昼1枚と夜3枚、来場者の写真（Phibeatrice）、彫刻の写真（Simmetrico 撮影、ウィキメディア・コモンズ）。
import * as T from './lib/three.module.min.js'
import {record,plate} from './ext-l-ink.js'
const d2r=Math.PI/180
// 実写の視線の向き d（奥）と u（右）
const axes=b=>[[Math.cos(b*d2r),Math.sin(b*d2r)],[-Math.sin(b*d2r),Math.cos(b*d2r)]]
export const CANOPY=[32.3,-248.1],HOOP=[29.2,-236.6],SIGN=[34.4,-244.8]
function shell(){
 const P=[],C=[],U=[],I=[]
 const put=(p,c,u=[0,0])=>{P.push(...p);C.push(...c);U.push(...u);return P.length/3-1}
 const quad=(a,b,c,d,col,uv)=>{const i=put(a,col,uv?.[0]);put(b,col,uv?.[1]);put(c,col,uv?.[2]);put(d,col,uv?.[3]);I.push(i,i+1,i+2,i,i+2,i+3)}
 // 向き e（水平の単位ベクトル）の箱。l は e の向き、w は横
 const box=([x,z],y0,y1,l,w,[ex,ez],col)=>{
  const at=(s,t,y)=>[x+ex*s-ez*t,y,z+ez*s+ex*t],c=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]]
  for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];quad(at(...b,y0),at(...a,y0),at(...a,y1),at(...b,y1),col)}
  quad(...[3,2,1,0].map(i=>at(...c[i],y1)),col);quad(...c.map(p=>at(...p,y0)),col)
 }
 const band=([x,z],r0,r1,y0,y1,n,col)=>{
  for(let i=0;i<n;i++){
   const [a,b]=[i,i+1].map(k=>[Math.cos(k*2*Math.PI/n),Math.sin(k*2*Math.PI/n)]),p=(e,r,y)=>[x+e[0]*r,y,z+e[1]*r]
   quad(p(b,r1,y0),p(a,r1,y0),p(a,r1,y1),p(b,r1,y1),col);quad(p(a,r0,y0),p(b,r0,y0),p(b,r0,y1),p(a,r0,y1),col)
   quad(p(a,r0,y1),p(b,r0,y1),p(b,r1,y1),p(a,r1,y1),col);quad(p(b,r0,y0),p(a,r0,y0),p(a,r1,y0),p(b,r1,y0),col)
  }
 }
 const disc=([x,z],r,y,n,col,up)=>{for(let i=0;i<n;i++){const k=j=>[x+r*Math.cos(j*2*Math.PI/n),y,z+r*Math.sin(j*2*Math.PI/n)],o=put([x,y,z],col);put(k(up?i+1:i),col);put(k(up?i:i+1),col);I.push(o,o+1,o+2)}}
 const mesh=(name,mat)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
  const o=new T.Mesh(g,mat);o.name=name;o.castShadow=true;return o
 }
 return {put,quad,box,band,disc,mesh,I}
}
const black=[.080,.080,.086]
// 下を向く黒い筒の照明
function spot(k,x,z,y){const n=10,r=.048,h=.17;k.box([x,z],y-.05,y,.03,.03,[1,0],black);for(let i=0;i<n;i++){const [a,b]=[i,i+1].map(j=>[x+r*Math.cos(j*2*Math.PI/n),z+r*Math.sin(j*2*Math.PI/n)]);k.quad([b[0],y-.05-h,b[1]],[a[0],y-.05-h,a[1]],[a[0],y-.05,a[1]],[b[0],y-.05,b[1]],black)}
 k.disc([x,z],r*.8,y-.045-h,n,[.62,.60,.55],false)}
// 手の形（正面の写真の輪郭。x は手首から指先、y は高さ。1目盛りは写真の画素）
const HAND=[[455,482],[470,445],[505,420],[550,400],[600,378],[660,365],[740,360],[800,365],[845,372],[880,385],[920,405],[945,430],[962,452],[998,520],[1000,543],[985,550],[940,530],[905,502],[925,560],[928,582],[905,583],[880,555],[862,522],[866,575],[845,578],[825,560],[808,535],[832,580],[822,588],[800,570],[782,545],[762,545],[745,520],[728,492],[700,490],[660,515],[620,540],[560,545],[500,530],[470,510]]
const LEN=2.65,SCALE=LEN/545
export function monacoYard(scene,light,ground){
 const root=new T.Group();root.name='モナコ館の庭・足した物'
 const k=shell()
 // 1 黒い円い屋根。柱4本、屋根の裏に十字の梁、縁に照明
 {
  const [d,u]=axes(187.81),[cx,cz]=CANOPY,G=ground(cx,cz)-.03,TOP=4.87
  const post=[[-1.57,-1.19],[1.19,-1.57],[1.57,1.19],[-1.19,1.57]].map(([a,b])=>[a*u[0]+b*d[0],a*u[1]+b*d[1]])
  k.band(CANOPY,1.90,2.0,TOP-.21,TOP-.02,56,black)
  k.disc(CANOPY,1.99,TOP-.015,56,[.50,.505,.51],true);k.disc(CANOPY,1.91,TOP-.075,56,[.075,.074,.072],false)
  for(const [x,z]of post){const l=Math.hypot(x,z),e=[x/l,z/l];k.box([cx+x*.995,cz+z*.995],G,TOP+.02,.17,.17,e,black)}
  for(const [x,z]of post.slice(0,2)){const l=Math.hypot(x,z);k.box(CANOPY,TOP-.19,TOP-.08,3.84,.10,[x/l,z/l],black)}
  for(let i=0;i<12;i++){if(i%3===0)continue;const a=Math.atan2(post[0][1],post[0][0])+i*30*d2r;spot(k,cx+1.80*Math.cos(a),cz+1.80*Math.sin(a),TOP-.10)}
  // 彫刻を支える細い棒は下の帯と一緒に作る
 }
 // 2 円筒棟の前の黒い輪。柱6本
 const [hd,hu]=axes(168.7),[hx,hz]=HOOP,HG=ground(hx,hz)-.03
 k.band(HOOP,2.07,2.23,4.11,4.33,56,black)
 const legs=[0,1,2,3,4,5].map(i=>{const t=(53.8+60*i)*d2r,a=2.15*Math.sin(t),b=-2.15*Math.cos(t);return [hx+a*hu[0]+b*hd[0],hz+a*hu[1]+b*hd[1]]})
 for(const [x,z]of legs){const l=Math.hypot(x-hx,z-hz);k.box([x,z],HG,4.12,.14,.14,[(x-hx)/l,(z-hz)/l],black)}
 for(let i=0;i<8;i++){const a=(20+45*i)*d2r;spot(k,hx+2.05*Math.cos(a),hz+2.05*Math.sin(a),4.13)}
 // 3 案内板。赤い板の下に明るい灰色の台
 const red=[.80,.075,.085],stand=[.56,.56,.55],sa=[Math.cos(-5*d2r),Math.sin(-5*d2r)],SG=ground(...SIGN)
 k.box(SIGN,SG-.03,SG+.75,.10,.62,sa,stand);k.box(SIGN,SG+.75,SG+2.0,.10,.62,sa,red)
 // 円筒棟の扉の前の、もう1枚の案内板。字は読める資料が無いので入れない
 const near=[30.8,-238.47],sb=[Math.cos(-75*d2r),Math.sin(-75*d2r)],NG=ground(...near)
 k.box(near,NG-.03,NG+.66,.10,.62,sb,stand);k.box(near,NG+.66,NG+1.88,.10,.62,sb,red)
 const steel=light.material(9,null,[1,1,1],true)
 root.add(k.mesh('モナコ館の庭・黒い屋根と輪と案内板',steel))
 {
  const c=document.createElement('canvas');c.width=620;c.height=560;const g=record(c);g.fillStyle='#f1eeee';g.textBaseline='alphabetic';g.textAlign='left'
  const line=(t,x,y,w,em,weight=400)=>{g.font=`${weight} ${em}px sans-serif`;g.fillText(t,x,y,w)}
  line('モナコ',62,98,120,44);line('パビリオン',62,146,206,44);line('自然の奇跡を守る',62,182,186,22,700)
  line('MONACO',330,98,212,46);line('PAVILION',330,146,212,46);line('TAKE CARE OF WONDER',330,182,212,19,700)
  line('アート作品',62,236,72,14,700);line('ARTWORK',330,236,72,14,700)
  const n=sa,r=[-sa[1],sa[0]],f=.053,at=(s,y)=>[SIGN[0]+n[0]*f-r[0]*s,y,SIGN[1]+n[1]*f-r[1]*s]
  // 正面（歩道側）から見て左上。右は -r の向き
  plate(root,c,light,{at:at(-.31,SG+2.0),right:[-r[0]*.62,0,-r[1]*.62],down:[0,-.56,0],name:'モナコ館の庭・案内板の字'})
 }
 // 4 光る白い縦の札。輪の、歩道側の右の柱に付く
 {
  const w=shell(),[x,z]=legs[0],p=[x+hu[0]*.0-hd[0]*.14,z+hu[1]*.0-hd[1]*.14]
  w.box(p,1.35,4.10,.10,.32,[-hd[0],-hd[1]],[.80,.80,.79])
  const m=light.material(9,null,[1,1,1],true),end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!m.fragmentShader.includes(end))throw Error('縦の札の式を確認')
  m.fragmentShader=m.fragmentShader.replace(end,'result+=max(night,smoothstep(.06,.82,after))*vec3(1.05,1.02,.96);\n  '+end)
  root.add(w.mesh('モナコ館の庭・光る縦の札',m))
 }
 // 5 木の箱を積んだ壁。幅約30cmの柱と箱が、段違いに並ぶ
 {
  const w=shell(),col=[[-2.02,.30,2.27,3],[-1.64,.29,2.94,1],[-1.33,.33,2.60,5],[-.98,.34,2.69,5],[-.57,.32,2.95,1]];let s=7
  const rnd=()=>{s=s*16807%2147483647;return s/2147483647}
  for(const [a,wd,top,n]of col){
   const h=(top-HG)/n
   for(let i=0;i<n;i++){const q=.92+.14*rnd(),t=(rnd()-.5)*.05,dp=n===1?.30:.34+.05*rnd();k0(w,[hx+a*hu[0]+t*hd[0],hz+a*hu[1]+t*hd[1]],HG+i*h+(i?.012:0),HG+(i+1)*h,dp,wd-.012,hd,[.56*q,.415*q,.270*q])}
  }
  root.add(w.mesh('モナコ館の庭・木の箱の壁',light.material(9,null,[1,1,1],true)))
 }
 function k0(w,at,y0,y1,l,wd,e,c){w.box(at,y0,y1,l,wd,e,c)}
 // 6 手の形の彫刻。縦の細い帯が斜めに並び、正面からは1つの手に見える。網目の線は帯の表面に描く
 {
  const w=shell(),rods=shell(),[d,u]=axes(187.81),e=[.9905*u[0]-.136*d[0],.9905*u[1]-.136*d[1]],n=[-e[1],e[0]],[cx,cz]=CANOPY,N=26
  const front=n[0]*d[0]+n[1]*d[1]<0?1:-1,G=ground(cx,cz)
  const span=px=>{const y=[];HAND.forEach((a,i)=>{const b=HAND[(i+1)%HAND.length];if((a[0]<=px)!==(b[0]<=px))y.push(a[1]+(b[1]-a[1])*(px-a[0])/(b[0]-a[0]))});return y.sort((a,b)=>a-b)}
  const Y=py=>2.27-(py-360)*SCALE,step=545/N,turn=48*d2r
  for(let i=0;i<N;i++){
   const x0=455+i*step,off=.07*Math.sin(i*2.4)*Math.sin(Math.PI*(i+.5)/N)
   // 帯1枚。正面から見た幅はとなりの帯とつながり、奥行きの向きへ斜めに反る
   const M=6,at=t=>{const s=(x0+t*step-727.5)*SCALE,q=(t-.5)*step*SCALE*Math.tan(turn)+.035*Math.cos((t-.5)*Math.PI)+off;return [cx+e[0]*s+n[0]*q*front,cz+e[1]*s+n[1]*q*front]}
   for(let j=0;j<M;j++){
    const a=-.12+j/M*1.24,b=-.12+(j+1)/M*1.24,A=span(Math.max(455.5,Math.min(999.5,x0+a*step+.01))),B=span(Math.max(455.5,Math.min(999.5,x0+b*step-.01))),m=Math.min(A.length,B.length)>>1,p=at(a),q=at(b),l=1/Math.cos(turn)
    for(let h=0;h<m;h++){const ya=[Y(A[2*h]),Y(A[2*h+1])],yb=[Y(B[2*h]),Y(B[2*h+1])],ua=(i+a)*step*SCALE*l,ub=(i+b)*step*SCALE*l;w.quad([p[0],ya[1],p[1]],[q[0],yb[1],q[1]],[q[0],yb[0],q[1]],[p[0],ya[0],p[1]],[1,1,1],[[ua,ya[1]],[ub,yb[1]],[ub,yb[0]],[ua,ya[0]]])}
   }
   const c=span(x0+.5*step),p=at(.5);if(c.length>1)rods.box(p,G-.03,Y(c.at(-1))+.05,.012,.012,[1,0],black)
  }
  const m=light.material(9,null,[1,1,1],true),lit='float lambert=sat(dot(n,sun));',end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!m.fragmentShader.includes(lit)||!m.fragmentShader.includes(end))throw Error('彫刻の式を確認')
  m.fragmentShader=m.fragmentShader.replace(lit,`{
   // ひし形の網目。遠くでは線と地の平均の明るさになじむ
   vec2 q=vec2(U.x+U.y*.72,U.x-U.y*.72)/.066;q+=.16*sin(q.yx*.9+U.xy*7.);vec2 l=abs(fract(q)-.5),a=max(fwidth(q),vec2(1e-4));
   vec2 w=smoothstep(vec2(.40)-a,vec2(.40)+a,l);float net=mix(max(w.x,w.y),.26,smoothstep(.5,1.3,max(a.x,a.y)));
   // 蝶の羽の絵。縦に長い白い升を、太さの変わる黒い筋が分ける。升ごとの濃淡で、離れても白と黒のむらが残る
   vec2 c=vec2(U.x*11.+U.y*4.,U.y*5.2-U.x*2.4),k=floor(c),r=fract(c);float d1=9.,d2=9.,h=0.;
   for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),q2=fract(sin(vec2(dot(k+o,vec2(127.1,311.7)),dot(k+o,vec2(269.5,183.3))))*43758.5453),e=o+q2-r;float d=dot(e,e);if(d<d1){d2=d1;d1=d;h=fract(q2.x*7.3+q2.y*3.1);}else if(d<d2)d2=d;}
   float vein=1.-smoothstep(.03+.13*h,.12+.20*h,sqrt(d2)-sqrt(d1));
   net=max(net*.5,max(vein*.95,step(.86,h)*.8));
   base=mix(vec3(.93,.935,.94),vec3(.030,.031,.034),net);gloss=.03;
  }
  `+lit).replace(end,'result+=max(night,smoothstep(.06,.82,after))*base*vec3(.95,.92,.86);\n  '+end)
  m.side=T.DoubleSide
  root.add(w.mesh('モナコ館の庭・手の形の彫刻',m),rods.mesh('モナコ館の庭・彫刻の細い支え',steel))
 }
 scene.add(root);return root
}
