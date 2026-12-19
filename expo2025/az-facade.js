// アゼルバイジャン館。正面の等幅6列のみ。既設の立体館名と弧、左右の異形端を残す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function azFacade(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-4-1')
 if(!base||meshes.some(m=>m.name==='C07 正面の透かし'))return
 const {position:p}=base.geometry.attributes,I=base.geometry.index.array
 const X=69.757835,Z=-234.61142,s=-.98690190,b=-.16132155
 // 同区画で先に韓国館の面が分離されるため、番号ではなく端点座標を使う。
 const ranges=Array.from({length:6},()=>[])
 for(let i=0;i<I.length;i+=3){
  let col=-1,mask=0
  for(let k=i;k<i+3;k++){
   const j=I[k],x=p.getX(j)-X,z=p.getZ(j)-Z,y=p.getY(j),u=x*b-z*s-3.101
   const n=Math.round(u/2.8),du=u-2.8*n,edge=du>.35?1:0,high=y>5?1:0
   if(n<0||n>=6||col!==-1&&col!==n||Math.abs(du-.7*edge)>.004||Math.abs(y-(high?10.106:.392))>.004||Math.abs(x*s+z*b)>.003)break
   col=n;mask|=1<<(edge+2*high)
  }
  if(mask===7||mask===11||mask===13||mask===14)ranges[col].push(i/3)
 }
 if(ranges.some(r=>r.length!==2))return
 const P=[],U=[],J=[]
 function quad(k,...corners){
  const a=P.length/3
  for(const [u,h,v]of corners){P.push(X+b*u+s*v,h,Z+b*v-s*u);U.push(k,u)}
  J.push(a,a+1,a+2,a,a+2,a+3)
 }
 function slat(ring,back,front,k){
  quad(k,...ring.map(q=>[...q,front]))
  // 正面と逆の巻き順で透かし材の裏を閉じる。穴の輪郭は変えない。
  quad(k===3?3:2,...ring.slice().reverse().map(q=>[...q,back]))
  for(let i=0;i<4;i++){
   const a=ring[i],c=ring[(i+1)%4]
   quad(k===3?3:2,[...a,back],[...a,front],[...c,front],[...c,back])
  }
 }
 const bar=(x,y,r,h,k)=>slat([[x,y],[r,y],[r,h],[x,h]],-.019,.004,k)
 for(let j=0;j<ranges.length;j++){
  const coords=[]
  for(const id of ranges[j])for(let q=0;q<3;q++){
   const i=I[id*3+q],x=p.getX(i)-X,z=p.getZ(i)-Z
   if(Math.abs(x*s+z*b)>.003)return
   coords.push([x*b-z*s,p.getY(i)])
  }
  const l=Math.min(...coords.map(q=>q[0])),r=Math.max(...coords.map(q=>q[0]))
  const bot=Math.min(...coords.map(q=>q[1])),top=Math.max(...coords.map(q=>q[1]))
  if(Math.abs(r-l-.70)>.003||Math.abs(top-bot-9.713)>.004||Math.abs(l-3.1-j*2.8)>.004)return
  const w=(r-l)/4,h=(top-bot)/56,t=.011
  // 細い斜材は角から接続。正方形4枚の中心に放射状の交点がくる。
  for(let i=0;i<=4;i++)bar(Math.max(l,l+i*w-t),bot,Math.min(r,l+i*w+t),top,0)
  for(let i=0;i<4;i++){
   const a=l+i*w+t,c=l+(i+1)*w-t
   for(let k=0;k<=56;k++){
    const y=bot+k*h,q=k%8===0?.015:t
    bar(a,Math.max(bot,y-q),c,Math.min(top,y+q),0)
    if(!k)continue
    const f=y-h+((k-1)%8===0?.015:t),g=y-q,e=.012
    const pts=(i+k)%2?[[a,f],[a+e,f],[c,g],[c-e,g]]:[[a,g],[a+e,g],[c,f],[c-e,f]]
    slat(pts,-.011,.004,1)
   }
  }
 }
 // 弧の奥の既存3面。立面上の境界だけを拾い、通路・開閉・表示内容は変えない。
 // 入口から格子が見えない時は3万面を描かないように境界球を別にする。
 const first=P.length/3,j0=J.length
 const rail=(a,c,f,g)=>slat([[a,f],[c,f],[c,g],[a,g]],-.418,-.376,3)
 for(const u of [31.148,32.841,35.080,36.787])rail(u-.022,u+.022,.113,2.837)
 rail(31.126,36.809,2.837,2.887)
 const portal=new T.BufferGeometry()
 portal.setAttribute('position',new T.Float32BufferAttribute(P.splice(first*3),3))
 portal.setAttribute('uv',new T.Float32BufferAttribute(U.splice(first*2),2))
 portal.setIndex(J.splice(j0).map(j=>j-first))
 const skin=base.material
 const marker='if(any(isnan(result))'
 if(skin?.defines?.FACADES&&skin.fragmentShader.includes(marker)&&!skin.fragmentShader.includes('azPortal')){
  skin.fragmentShader=skin.fragmentShader.replace(marker,`
   vec2 azPortal=P.xz-vec2(69.757835,-234.61142);
   float azDoor=dot(azPortal,vec2(-.16132155,.98690190));
   if(azDoor>31.148&&azDoor<36.787&&P.y>.113&&P.y<2.861&&abs(dot(azPortal,vec2(-.98690190,-.16132155))+.419)<.003){
     float azRim=pow(1.-clamp(abs(dot(n,view)),0.,1.),3.);
     result+=vec3(.088,.092,.103)*azRim;
     result+=power*vec3(.80,.495,.223)*(.32+.68*base)*(.79+.21*smoothstep(.4,2.7,P.y));
   }
   `+marker)
  skin.needsUpdate=true
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(J)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float fine=1.-smoothstep(.032,.123,max(fwidth(U.y),fwidth(P.y)));
  float face=U.x>1.5?.69:1.;
  vec3 silver=vec3(.751,.747,.732)*(.69+.295*sat(dot(sun,n)));
  vec3 warm=vec3(.954,.686,.373)*(.35+.58*exp(-.21*P.y));
  vec3 color=mix(silver,warm,max(after,night))*mix(.73,face,fine);
  vec3 eye=normalize(cameraPosition-P);
  float grazing=pow(1.-sat(abs(dot(eye,n))),4.);
  color+=fine*face*grazing*mix(vec3(.071,.073,.076),vec3(.041,.028,.015),max(after,night));
  if(U.x>2.5)color=mix(vec3(.149,.149,.143),vec3(.215,.146,.081),max(after,night))+.068*grazing;
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 for(const pair of ranges)for(const j of pair)I[j*3+1]=I[j*3+2]=I[j*3]
 base.geometry.index.needsUpdate=true
 const item=new T.Mesh(geo,mat);item.name='C07 正面の透かし';item.userData.group=4
 const frame=new T.Mesh(portal,mat)
 frame.name='C07 弧の奥の入口枠';frame.userData.group=4
 item.add(frame)
 meshes.push(item)
}
