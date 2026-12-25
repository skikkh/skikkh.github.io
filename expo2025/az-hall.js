import {lawn,grassColors} from './az-turf.js'
import {cafeDoor,cafeMenu,wiredGlass,hangTea} from './az-cafe.js'
import {texture,releaseTexture} from './data.js'
import {prints} from './az-prints.js'
import {room,opening,azFigures,stands,pathHeight,landing} from './az-way.js'
const pane=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 vec3 ray=reflect(-V,n);
 float f=pow(1.-sat(dot(n,V)),4.);
 vec3 c=mix(vec3(.199,.282,.38),vec3(.7,.799,.91),smoothstep(-.34,.29,ray.y));
 c=mix(c,vec3(.18,.157,.15),max(after,night));
 gl_FragColor=vec4(haze(c,P),.153+.52*f);
}`
export function glazing({Parts,material,light},frame){
 const g=new Parts()
 for(const [axis,z,base,top,above,xs] of [
  [0,20.183,.111,2.29,2.699,[-9.52,-8.514,-6.458,-5.378]],
  [2,-.419,.111,2.381,2.861,[31.148,32.841,35.08,36.787]],
  [0,37.413,.111,2.38,2.844,[-5.004,-3.72,-2.432,-1.146]]
 ]){
  const at=(x,h)=>axis===0?[z,h,x]:[x,h,z]
  for(const x of xs)frame.beam(3,at(x,base),at(x,above),.067,.073)
  for(const h of [top,above-.04])frame.beam(3,at(xs[0],h),at(xs[3],h),.078,.09)
  for(let j=0;j<3;j++){
   const a=xs[j],b=xs[j+1]
   g.face(0,[at(a,top),at(a,above),at(b,above),at(b,top)])
   if(j===1&&z!==37.413)continue
   g.face(0,[at(a,base),at(b,base),at(b,top),at(a,top)])
   frame.beam(3,at(a,.16),at(b,.16),.045,.074)
   frame.beam(1,at(a,.946),at(b,.946),.022,.023)
  }
 }
 // 点群建屋にもある街路側の窓。逆三角は竣工写真で読める位置に限定。
 for(const [a,b,y] of [[20.934,25.105,3.619],[20.934,25.105,7.284],[25.994,30.165,7.284],[31.131,36.83,7.284]]){
  if(a>25.56)g.face(0,[[a,y,-.419],[b,y,-.419],[b,y+2.873,-.419],[a,y+2.873,-.419]])
  const n=Math.round((b-a)/1.42)
  for(let j=0;j<=n;j++)frame.box(3,a+(b-a)*j/n,y,-.389,.047,2.871,.045)
  for(const h of [y,y+.88,y+2.82])frame.box(3,(a+b)*.5,h,-.39,b-a,.045,.046)
  for(const x of [a+.56,b-.56])frame.face(8,[[x-.127,y+1.51,-.36],[x+.127,y+1.51,-.36],[x,y+1.29,-.36]])
 }
 for(const a of [-7.693,-2.897]){
  const b=a+1.665
  g.face(0,[[37.413,7.303,a],[37.413,10.071,a],[37.413,10.071,b],[37.413,7.303,b]])
  for(const v of [a,(a+b)/2,b])frame.box(3,37.397,7.281,v,.058,2.82,.048)
  for(const y of [7.31,8.232,10.059])frame.box(3,37.402,y,(a+b)/2,.047,.049,1.679)
 }
 return g.mesh('開いた二枚戸と欄間',material(light,pane,{transparent:true,depthWrite:false,forceSinglePass:true}))
}

// c は部材の色指定。表示面以外は同じシェーダで照度、視線、床の写りを評価する。
const surfaces=wiredGlass+`
uniform sampler2D drawings,waterLabels,teaPrint;
uniform float printed;
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));
 float facing=sat(dot(V,n)),rim=pow(1.-facing,3.),power=max(after,night);
 float light=.77+.18*n.y+.145*max(0.,dot(n,normalize(vec3(.53,.85,.55))));
 vec3 c;
 if(part<.5)c=vec3(.034,.035,.045);
 else if(part<1.5)c=vec3(.104,.111,.122);
 else if(part<2.5)c=vec3(.786,.793,.815);
 else if(part<3.5)c=vec3(.937,.862,.729)*(.971+.025*sin(37.*P.z+sin(5.*P.x+P.y)));
 else if(part<4.5)c=vec3(.218,.151,.128);
 else if(part<5.5)c=vec3(.791,.492,.167);
 else if(part<6.5)c=vec3(.576,.279,.141);
 else if(part<7.5)c=vec3(.379,.127,.095);
 else if(part<8.5)c=vec3(.413,.447,.472)+.28*pow(abs(n.y),2.)+.32*rim;
 else if(part<9.5)c=vec3(.04,.343,.21);
 else if(part<10.5)c=vec3(.58,.041,.068);
 else if(part<11.5)c=vec3(.168,.078,.078);
 else if(part<12.5)c=vec3(.94,.95,.963)*(1.-.48*power);
 else if(part<13.5)c=vec3(.075,.099,.133);
 else if(part<14.5)c=vec3(.19,.135,.212);
 else if(part<15.5)c=vec3(.018,.017,.027);
 else if(part<16.5)c=vec3(.93,.94,.962);
 else c=vec3(.13,.14,.16);
 c=c*light+.046*rim;
 if(abs(part-15.)<.4){
  float radial=length(P.xz-vec2(72.63,-207.36));
  c+=vec3(.126,.043,.034)*smoothstep(1.3,5.5,radial)*(.37+.63*rim);
 }
 if(abs(part-16.)<.4)c=vec3(1.57,1.54,1.51);
 if(abs(part-17.)<.4)c=vec3(1.7,1.19,.58);
 if(abs(part-18.)<.4)c=mix(vec3(.47,.466,.469),vec3(.181,.151,.128),power);
 if(abs(part-19.)<.4)c=mix(vec3(.917,.908,.898),vec3(.353,.306,.251),power);
 if(part>69.5)c=texture2D(teaPrint,U).rgb*(.942+.058*light);
 else if(part>49.5){
  // 昇降口と、その両脇の孔板の棚。白い壁紙、ベージュのシート床、灰色の巾木、淡い扉。
  vec2 q=P.xz-vec2(69.757835,-234.61142);
  float u=dot(q,vec2(-.16132155,.9869019)),v=dot(q,vec2(-.9869019,-.16132155));
  vec3 R=reflect(-V,n);
  float slit=pow(.5+.5*cos(15.*R.x+6.*R.z+1.9*R.y),8.);
  float grain=fract(sin(dot(floor(vec2(u+v,P.y+.37*u)*311.),vec2(5.86,4.22)))*319.);
  float corner=smoothstep(-.02,.5,min(min(u-34.6,37.16-u),min(v+10.246,-5.6-v)));
  float k=.925+.05*n.y+.03*dot(n,vec3(-.16,0.,.987));
  if(part<55.5)c=vec3(.02,.36,.31);
  else if(part<56.5)c=vec3(.93,.93,.92);
  else if(part<57.5)c=vec3(.8,.36,.13);
  else if(part<58.5)c=vec3(.93,.885,.72);
  else if(part<59.5)c=vec3(.06,.22,.62);
  else if(part<60.5){
   c=vec3(.908,.886,.842)+.014*grain;
   k*=.93+.07*smoothstep(.06,.46,P.y-.116);
  }else if(part<61.5){
   float cloud=.5+.24*sin(3.1*u+1.7*sin(2.3*v))+.2*sin(4.7*v+1.3*sin(3.9*u));
   c=mix(vec3(.662,.603,.462),vec3(.748,.688,.541),cloud)+.05*(grain-.5)*(1.-smoothstep(.003,.02,length(fwidth(vec2(u,v)))));
   k*=.84+.16*corner;
   c+=.05*rim;
  }else if(part<62.5)c=vec3(.51,.476,.43);
  else if(part<63.5)c=vec3(.497,.484,.459)*(.74+.42*slit)+.23*rim;
  else if(part<64.5)c=vec3(.872,.854,.817)+.035*slit+.05*rim;
  else if(part<65.5)c=wired(u,V,n);
  else if(part<66.5){c=vec3(1.62,.47,.12);k=1.;}
  else if(part<67.5)c=vec3(.7,.7,.735)*(.93+.1*slit)+.15*rim;
  else if(part<68.5){
   vec2 a=vec2(u,P.y)/.0254;
   vec2 line=smoothstep(vec2(.229)-.44*fwidth(a),vec2(.229)+.44*fwidth(a),abs(fract(a)-.5));
   c=vec3(.52,.487,.452)*(.72+.33*slit+.1*R.y)*(.3+.7*max(line.x,line.y));
  }else c=vec3(.043,.048,.083)+.12*rim+.02*slit;
  c*=k;
 }
 else if(part>43.5){
  vec3 R=reflect(-V,n);
  float gloss=pow(sat(.5+.5*cos(13.*R.x+3.*R.z)),4.);
  c=texture2D(waterLabels,vec2(U.x,1.-U.y)).rgb;
  c*=mix(vec3(.709,.695,.686)+.238*gloss,vec3(.596,.384,.18)*(.351+gloss),power);
 }
 else if(part>38.5){
  // 黒い面に見える格子、空と印字。上の題字、両側の小板と画面の明るさは別。
  vec3 R=reflect(-V,n);
  vec2 q=(P.xz+R.xz*2.13/max(.23,R.y))*3.81;
  vec2 uv=vec2(q.x-q.y,q.x+q.y);
  vec2 g=clamp(.5+(.061-abs(fract(uv+.5)-.5))/max(fwidth(uv),vec2(.012)),0.,1.);
  float gloss=.058+.093*max(g.x,g.y)+.169*rim;
  c=vec3(.021,.018,.032)+vec3(.69,.78,1.)*gloss*(.73-.5*power);
  if(part<39.5)c*=.69;
  else if(part<42.5){
   vec3 art=texture2D(waterLabels,vec2(U.x,1.-U.y)).rgb;
   if(part>41.5)c=art*mix(1.179,1.01,power)+.034*rim;
   else c+=art*(.91+.19*power);
  }else c=vec3(.29,.283,.296)+.31*rim+.246*max(R.y,0.);
 }else ${grassColors} if(part>27.5){
  vec3 R=reflect(-V,n);
  float gloss=pow(sat(.5+.5*cos(13.*R.x+3.*R.z)),4.);
  c=mix(vec3(.648,.638,.625)+.238*gloss,vec3(.515,.356,.168)*(.29+gloss),power);
 }else if(part>26.5){
  vec4 bar=vec4(U,(U.x+U.y)*.7071,(U.x-U.y)*.7071);
  vec4 width=max(vec4(.001),fwidth(bar));
  vec4 value=clamp(.5+(.082-abs(fract(bar+.5)-.5))/width,0.,1.);
  if(max(max(value.x,value.y),max(value.z,value.w))<.43)discard;
  c=vec3(.453,.438,.401)+.3*rim;
 }else if(part>19.5){
  c=mix(vec3(.055,.058,.068),texture2D(drawings,vec2(U.x,1.-U.y)).rgb,printed);
  if(part>25.5){
   vec3 R=reflect(-V,n);
   float gloss=pow(sat(.5+.5*cos(13.*R.x+3.*R.z)),4.);
   c*=mix(vec3(.684,.674,.661)+.25*gloss,vec3(.54,.38,.17)*(.29+gloss),power);
  }else if(part<20.5)c*=.87+.08*light;
  else if(part<21.5)c*=.24+.76*smoothstep(.25,1.74,P.y);
  else if(part<22.5)c=mix(c,vec3(.747,.696,.681),.253)*(.72+.24*light)*(.79+.21*smoothstep(.4,3.6,P.y));
  else if(part<23.5)c*=light;
  else if(part<24.5)c*=1.26;
  else c*=.78+.22*light;
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`
const PI=Math.PI,tau=PI*2
const up=(p,h)=>[p[0],h,p[1]]
function face(g,c,a,b,lo,hi){
 g.face(c,[up(a,lo),up(b,lo),up(b,hi),up(a,hi)])
}
function picture(g,k,patch,points,s=0,t=1,h=0,b=1){
 const [x,y,w,d]=patch
 g.face(k,points,[[s,b],[t,b],[t,h],[s,h]].map(([i,j])=>[(x+w*i)/2048,1-(y+d*j)/1024]))
}
function print(g,k,patch,a,b,lo,hi,s=0,t=1){
 picture(g,k,patch,[up(a,lo),up(b,lo),up(b,hi),up(a,hi)],s,t)
}
function turn(g,k,p,n,lathe){
 const pos=(j,i)=>lathe((i/n)*tau,j)
 for(let j=0;j<p;j++){
  let a=pos(j,0),b=pos(j+1,0)
  for(let i=1;i<=n;i++){
   const c=pos(j+1,i),d=pos(j,i)
   g.face(k,[a,b,c,d]);a=d;b=c
  }
 }
}
export function lathe(g,k,x,y,z,profile,d=1,n=12){
 turn(g,k,profile.length-1,n,(t,j)=>[x+profile[j][1]*Math.cos(t),y+profile[j][0],z+d*profile[j][1]*Math.sin(t)])
}
function exhibits(g,art){
 for(const [j,[u,v]]of stands.entries()){
  const a=[u,v-.543],b=[u,v+.543],c=[u+.921,v]
  for(const [p,q]of [[a,b],[b,c],[c,a]]){
   const h=.984,H=1.594
   g.beam(12,up(p,pathHeight(p[0])),up(p,H),.027)
   g.beam(12,up(p,pathHeight(p[0])+.016),up(q,pathHeight(q[0])+.016),.024)
   g.beam(12,up(p,h),up(q,h),.025)
   g.beam(12,up(p,H),up(q,H),.025)
   print(g,20,[art.woods,art.deer,art.forest][j%3],p,q,h,H)
  }
 }
 // 水面側の水平表示。各台は像を向いて読む。
 for(const [i,[x,z]]of azFigures.entries()){
  const dir=i%2?-1:1
  const edge=[-4.626,-9.764,-4.626,-10.364,-5.176,-9.506,-5.95][i]
  const at=(l,v,h=.137)=>[x+l*dir,h,edge+v*dir]
  const a=i%2*1024+2,b=Math.floor(i/2)*256+2
  const mark=(k,rect,l,r,p,q,h)=>{
   const [u,v,w,d]=rect
   picture(g,k,[a+u,b+v,w,d],[at(l,p,h),at(r,p,h),at(r,q,h),at(l,q,h)])
  }
  g.box(39,x,.104,edge+.567*dir,1.977,.025,1.008)
  g.box(0,x,.129,edge+.399*dir,1.109,.01,.628)
  mark(42,[5,13,390,218],.546,-.546,.091,.703,.140)
  for(const [l,r,start]of [[.954,.571,407],[-.571,-.954,714]]){
   g.box(39,x+dir*(l+r)/2,.129,edge+.453*dir,.386,.007,.431)
   mark(41,[start,97,300,148],l-.015,r+.015,.321,.542,.137)
   for(const i of [l-.014,r+.014])for(const v of [.254,.647])lathe(g,43,x+i*dir,.136,edge+v*dir,[[0,.008],[.005,.006],[.005,0]],1,8)
  }
  for(let j=0;j<2;j++){
   const u=.742+.14*j
   g.box(39,x,.129,edge+(u+.065)*dir,1.104,.007,.126)
   mark(40,[406,j?4:45,609,39],.493,-.493,u+.019,u+.104,.137)
   for(const i of [-.532,.532])for(const v of [.017,.111])lathe(g,43,x+i*dir,.136,edge+(v+u)*dir,[[0,.008],[.005,.006],[.005,0]],1,8)
  }
 }
 // 列の左右に各1枚。会期映像45秒と点群で確認できた範囲。
 for(const v of [-5.90,-6.99,-8.13,-9.49]){
  const panel=v> -6||v< -9
  const y=pathHeight
  const xs=panel?[-3.122,-1.101,.385]:[-3.08,-1.296,.385]
  for(const x of xs)lathe(g,8,x,y(x),v,[[0,.135],[.023,.135],[.068,.024],[.846,.021],[.857,.044],[.911,.044],[.934,0]])
  for(let n=panel?1:0;n<2;n++){
   const rope=t=>[xs[n]+(xs[n+1]-xs[n])*t,.864-.367*Math.sin(t*PI),v]
   for(let j=0;j<12;j++)g.beam(10,rope(j/12),rope((j+1)/12),.021)
  }
  if(!panel)continue
  const [l,r]=xs,s=v> -6?-1:1
  for(const u of [l,r])lathe(g,8,u,.618,v,[[0,.04],[.824,.04],[.83,0]])
  g.box(8,(l+r)*.5,.627,v,r-l,.024,.041)
  g.box(28,(l+r)*.5,1.152,v,r-l,.267,.033)
  g.face(27,[[l,.644,v],[r,.644,v],[r,1.155,v],[l,1.155,v]],[[0,0],[32,0],[32,8],[0,8]])
  const x=(l+r)/2,z=v+s*.019
  print(g,44,[1030,774,757,244],[x-s*.948,z],[x-s*.184,z],1.164,1.401)
  print(g,44,[1796,778,244,156],[x+s*.326,z],[x+s*.952,z],1.192,1.389)
 }
}
// 客席は置かず、縦幕の開いた状態で往復できる。壁面の文字は入口側に向ける。
function theatre(g,art){
 g.box(15,25.492,.074,-6.89,10.616,.042,12.92)
 g.box(0,25.62,6.28,-6.89,10.86,.082,12.92)
 g.box(0,25.63,2.721,-1.12,10.84,3.69,1.37)
 g.box(0,25.63,2.721,-12.75,10.84,3.69,1.1)
 g.box(0,21.209,2.682,-7.416,2.127,.12,4.82)
 g.box(0,21.211,.111,-10.119,2.094,2.617,.17)
 g.box(0,21.211,.111,-5.10,2.094,2.617,.17)
 const intro=t=>[18.56+3.55*Math.cos(t),-7.63+3.55*Math.sin(t)]
 for(let i=0;i<28;i++){
  const a=intro(-.14+i*.04),b=intro(-.14+(i+1)*.04)
  face(g,0,a,b,.114,3.64)
  if(i<16)print(g,21,art.entry,[a[0]-.017,a[1]],[b[0]-.017,b[1]],1.271,2.026,i/16,(i+1)/16)
 }
 const [x,z,w,h,r]=room
 const pts=[]
 for(let j=0;j<4;j++){
  const dx=(j===0||j===3?1:-1)*(w-r),dz=(j<2?1:-1)*(h-r)
  for(let n=0;n<21;n++){
   const a=(j+n/20)*PI*.5
   pts.push([x+dx+r*Math.cos(a),z+dz+r*Math.sin(a)])
  }
 }
 const len=[0]
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length]
  len.push(len[i]+Math.hypot(a[0]-b[0],a[1]-b[1]))
 }
 const full=len.at(-1)
 function at(u,offset){
  const d=u*full,i=Math.min(pts.length-1,len.findIndex(t=>t>=d)-1)
  const a=pts[Math.max(i,0)],b=pts[(Math.max(i,0)+1)%pts.length]
  const l=len[Math.max(1,i+1)]-len[Math.max(i,0)],t=(d-len[Math.max(0,i)])/l
  const dx=b[0]-a[0],dz=b[1]-a[1]
  return [a[0]+dx*t+offset*dz/l,a[1]+dz*t-offset*dx/l]
 }
 const count=Math.round(full/.257)
 for(let i=0;i<count;i++){
  const mid=at((i+.5)/count,0),gate=opening(...mid)
  const left=(i+.04)/count,right=(i+.96)/count
  const a=at(left,0),b=at(right,0)
  if(!gate){
   face(g,0,at(i/count,.095),at((i+1)/count,.095),.112,6.3)
   const p=left*5%1,q=p+(right-left)*5
   if(q>1){
    const m=at(left+(1-p)/5,0)
    print(g,22,art.rug,a,m,.372,6.1,p,1)
    print(g,22,art.rug,m,b,.372,6.1,0,q-1)
   }else print(g,22,art.rug,a,b,.372,6.1,p,q)
   g.beam(1,up(a,.359),up(a,6.13),.012)
  }else{
   // 退場時に両側へ引かれる細い幕。足元には張らない。
   const k=mid[0]<x?-9.045:-7
   const side=Math.sign(mid[1]-k)
   const low=[mid[0],k+side*.89+(mid[1]-k)*.074]
   g.face(22,[[low[0]-.105,.364,low[1]],[low[0]+.105,.364,low[1]],up(b,6.13),up(a,6.13)],[[.517,.292],[.547,.292],[.547,.976],[.517,.976]])
  }
 }
 for(let j=0;j<3;j++){
  const r=1.13+j*.525
  const pos=(i,h)=>{
   const t=tau*i/72+j*1.77
   return [x+r*Math.cos(t),5.03+.23*j+.36*Math.sin(2*t+j)+h,z+r*Math.sin(t)]
  }
  for(let i=0;i<72;i++){
   const s=i%24
   picture(g,22,art.rug,[pos(i,0),pos(i+1,0),pos(i+1,.63),pos(i,.63)],s/24,(s+1)/24,.33,.57)
   if(i%12===0)g.beam(1,pos(i,.6),[pos(i,0)[0],6.3,pos(i,0)[2]],.008)
  }
 }
 for(let j=0;j<24;j++){
  const t=tau*j/24
  lathe(g,16,x+2.895*Math.cos(t),6.232,z+2.895*Math.sin(t),[[0,0],[.003,.038],[.029,.039]],1,8)
 }
}

function display(g,art){
 const x=33.622,z=-8.809
 // ガラスの奥にある明るいニッチ。中間部は室内点群が切れるので壁際だけ使う。
 g.box(1,32.62,.072,-9.48,3.76,.044,7.8)
 g.box(1,32.6625,2.89,-9.48,3.675,.06,7.8)
 g.box(1,30.779,.114,-10.508,.145,2.84,5.334)
 g.box(1,30.779,.114,-5.857,.145,2.84,.634)
 g.box(0,30.776,2.698,-7,.314,3.662,12.4)
 g.box(1,32.09,.115,-12.32,3.34,2.8,.14)
 g.box(0,34.322,.114,-11.04,.35,2.8,2.7)
 for(const [u,w]of [[31.172,.824],[33.58,1.84]])g.box(1,u,.114,-5.564,w,2.86,.123)
 g.box(0,32.123,2.447,-5.564,1.122,.51,.135)
 for(const u of [31.58,32.657])g.box(8,u,.116,-5.56,.045,2.47,.151)
 print(g,20,art.map,[33.59,-7.948],[33.59,-6.588],.637,2.496)
 print(g,20,art.future,[33.579,-6.572],[33.579,-5.585],1.16,1.663)
 g.box(0,34.001,.116,-6.797,.798,2.783,2.417)
 // 国旗を手前に張り出す。
 for(let j=0;j<16;j++){
  const at=t=>[33.375-.052*Math.sin(9*t),-5.608-.28*t]
  print(g,20,art.flag,at((j+1)/16),at(j/16),.661,2.31,j/16,(j+1)/16)
 }
 g.box(2,x+.48,.116,z-.777,.081,2.787,3.355)
 for(const k of [-8.027,-9.137,-10.247,-11.357]){
  g.box(2,x+.229,.116,k,.49,2.63,.062)
  g.box(16,x+.034,.282,k-.044,.036,2.29,.025)
 }
 for(const y of [.172,2.606]){
  g.box(2,x+.24,y,-9.694,.53,.107,3.363)
  g.box(16,x+.015,y+.067,-9.694,.04,.034,3.24)
 }
 g.box(2,x+.26,.873,-8.57,.43,.048,1.044)
 // 手太鼓。表皮、胴、外周の留め具。
 function front(k,y,z,r,depth){
  const at=t=>[x+depth,y+r*Math.cos(t),z+r*Math.sin(t)]
  for(let i=0;i<24;i++)g.face(k,[[x+depth,y,z],at(tau*i/24),at(tau*(i+1)/24)])
 }
 front(4,1.417,-8.308,.225,.139);front(3,1.417,-8.308,.204,.136)
 for(let i=0;i<24;i++)front(5,1.417+.198*Math.cos(i*tau/24),-8.308+.198*Math.sin(i*tau/24),.008,.13)
 // 二つの弦楽器。胴の膨らみ、糸巻と弦を独立させる。
 for(const [j,v]of [-8.697,-8.983].entries()){
  const y=1.074+j*.097
  lathe(g,4,x+.219,y,v,[[0,0],[.057,.112],[.148,.13],[.226,.074],[.29,.093],[.342,.041],[.367,.026]],.98)
  g.box(4,x+.19,y+.324,v,.056,.682,.045)
  for(let k=0;k<6;k++){
   const h=y+.867+.024*k
   g.box(4,x+.184,h,v+.029*(k%2?1:-1),.014,.012,.092)
   g.box(8,x+.184,h-.006,v+.079*(k%2?1:-1),.033,.024,.022)
  }
  for(let i=-1;i<=1;i++)g.beam(2,[x+.081,y+.095,v+.009*i],[x+.16,y+.882,v+.004*i],.0019)
  for(let i=0;i<11;i++)g.box(5,x+.16,y+.391+.04*i,v,.008,.004,.046)
 }
 print(g,20,art.rug,[x+.15,-8.967],[x+.15,-8.22],.311,.842)
 // 展示衣装は裾のひだと斜め掛けの織物を分ける。
 const dress=(j,t)=>{
  const r=[.334,.338,.231,.172,.224,.192,.094][j]+(j<3?.014*Math.cos(16*t):0)
  return [x+.278+r*.596*Math.cos(t),[.296,.379,.826,1.14,1.42,1.56,1.624][j],-9.642+r*Math.sin(t)]
 }
 turn(g,4,6,48,(t,j)=>dress(j,t))
 for(const [y,r]of [[.322,.356],[1.087,.205],[1.221,.206]])lathe(g,5,x+.278,y,-9.642,[[0,.6*r],[.041,.61*r]],1.67,32)
 lathe(g,2,x+.261,1.571,-9.642,[[0,.067],[.1,.104],[.233,.109],[.304,.072],[.327,0]],.94)
 for(const s of [-1,1]){
  g.beam(4,[x+.261,1.477,-9.642+s*.176],[x+.22,.945,-9.642+s*.277],.129)
  g.beam(5,[x+.22,.945,-9.642+s*.277],[x+.21,.875,-9.642+s*.282],.134)
 }
 for(let j=0;j<28;j++){
  const hood=(i,a)=>{
   const t=-2.22+4.44*i/28
   return [x+.262+.139*Math.cos(t),1.536+a+.084*Math.cos(t),-9.642+.155*Math.sin(t)]
  }
  g.face(11,[hood(j,0),hood(j+1,0),hood(j+1,.295),hood(j,.295)])
  g.beam(5,hood(j,.295),hood(j+1,.295),.019)
 }
 lathe(g,11,x+.252,1.784,-9.642,[[0,.142],[.079,.121],[.105,.02]],1,24)
 for(let j=0;j<20;j++){
  const at=(i,h)=>[x+.098-.046*Math.sin(PI*i/20),1.064+i*.028+h,-9.907+.024*i]
  picture(g,23,art.rug,[at(j,0),at(j+1,0),at(j+1,.163),at(j,.163)],j/20,(j+1)/20,.1,.282)
  g.beam(5,at(j,0),at(j+1,0),.026)
 }
 for(let j=0;j<14;j++){
  const y=.405+j*.043
  lathe(g,j%2?11:5,x+.278,y,-9.642,[[0,.204-.007*j],[.008,.204-.007*j]],1.716,24)
 }
 g.box(2,x+.24,1.103,-10.777,.441,.052,1.052)
 for(const s of [-1,1])g.face(9,[[x+.214,1.186,-10.775+s*.33],[x+.203,2.143,-10.775],[x+.176,1.58,-10.775+s*.037]])
 g.box(1,x+.232,1.144,-10.775,.217,.038,.764)
 for(let i=0;i<3;i++){
  const v=-8.18-1.11*i
  print(g,20,[art.woods,art.forest,art.deer][i],[30.876,v+.018],[30.876,v-.978],.893,2.18)
 }
 for(const a of [31.63,32.991])for(let j=0;j<4;j++)g.box(16,a,2.854,-6.531-j*1.424,.118,.048,.118)
}
function retail(g,art){
 g.box(3,34.086,.067,-2.993,6.576,.049,5.129)
 g.box(3,34.086,2.855,-2.993,6.61,.081,5.129)
 g.box(3,30.891,.116,-2.968,.156,2.766,5.164)
 const gate=landing.gate.map(x=>landing.u+x)
 for(const [a,b,y]of [[30.825,31.575,.116],[32.685,gate[0],.116],[gate[1]+.085,37.395,.116],[gate[0],gate[1]+.085,2.447]])g.box(3,(a+b)/2,y,-5.48,b-a,2.87-y,.056)
 // 店舗の棚。壁側の列と平置きの文様小物。
 for(let i=0;i<2;i++){
  const u=32.981+i*.995
  g.box(6,u,.178,-5.286,.994,2.191,.32)
  for(let j=0;j<5;j++){
   const y=.286+j*.41
   g.box(4,u,y,-5.171,.986,.038,.351)
   g.box(17,u,y+.381,-5.029,.907,.013,.017)
   for(let k=0;k<6;k++){
    const x=u-.39+.151*k
    if((j+k)%4===2)continue
    g.box([3,11,13,7,2][(i+j+k)%5],x,y+.042,-5.089,.126,.239,.125)
    print(g,23,art.rug,[x-.055,-5.024],[x+.055,-5.024],y+.074,y+.225)
   }
  }
 }
 openShelf(g,art,34.49,gate[0]-.02,false)
 openShelf(g,art,gate[1]+.105,37.25,true)
 for(let j=0;j<5;j++)g.box(3,37.087,.164+j*.434,-3.068,.44,.057,3.57)
 for(let j=0;j<4;j++)for(let i=0;i<11;i++){
  const z=-4.573+i*.31
  g.box((i+j)%3===1?3:13,37.052,.224+.434*j,z,.198,.18,.22)
  print(g,23,art.rug,[36.95,z-.091],[36.95,z+.091],.246+.434*j,.384+.434*j)
 }
 for(const [u,v,w,d]of [[33.402,-4.069,1.832,.641],[35.937,-3.2,.742,.85]]){
  g.box(3,u,.115,v,w,.837,d)
  g.box(2,u,.947,v,w+.054,.066,d+.036)
  for(let i=0;i<Math.floor(w/.197);i++)for(let j=0;j<2;j++){
   const x=u-w*.5+.155+i*.187,z=v-.104+j*.226
   g.box(4,x,1.012,z,.161,.015,.181)
   picture(g,23,art.rug,[[x-.08,1.03,z+.09],[x+.08,1.03,z+.09],[x+.08,1.03,z-.09],[x-.08,1.03,z-.09]],j*.16,.78+j*.16,i%3*.1,.72+i%3*.1)
  }
 }
 for(let j=0;j<3;j++){
  const z=-1.09-1.67*j
  g.box(4,34.085,2.783,z,6.04,.074,.044)
  for(let i=0;i<7;i++){
   const x=31.491+i*.864
   lathe(g,1,x,2.627,z,[[0,.053],[.196,.054]],1,8)
   lathe(g,17,x,2.62,z,[[0,0],[.002,.051]],1,8)
  }
 }
 for(let i=0;i<5;i++){
  const x=33.057+i*.779
  g.beam(1,[x,2.85,-4.716],[x,2.336,-4.716],.014)
  lathe(g,17,x,2.193,-4.716,[[0,.035],[.038,.069],[.095,.073],[.137,.038]],1,12)
 }
}
// 昇降口の両脇の棚。茶色の側板と腰、四角い孔の金属板、下面が光る棚板。段の高さは推定。
function openShelf(g,art,l,r,goods){
 const c=(l+r)/2,w=r-l-.08
 for(const x of [l+.02,r-.02])g.box(6,x,.116,-5.286,.04,2.253,.32)
 g.box(6,c,.116,-5.286,w,.72,.316)
 g.box(6,c,2.24,-5.286,w,.129,.316)
 g.face(68,[[l+.04,.836,-5.43],[r-.04,.836,-5.43],[r-.04,2.24,-5.43],[l+.04,2.24,-5.43]])
 for(let j=0;j<4;j++){
  const y=.836+j*.351
  g.box(63,c,y,-5.281,w,.019,.29)
  if(j)g.box(16,c,y-.009,-5.4,w-.02,.008,.012)
  if(!goods)continue
  for(let k=0;k<4;k++){
   const x=c-.264+.176*k
   if((j+k)%4===2)continue
   g.box([11,13,3,2,7][(j+2*k)%5],x,y+.019,-5.25,.119,.19,.11)
   print(g,23,art.rug,[x-.05,-5.192],[x+.05,-5.192],y+.05,y+.174)
  }
 }
}
// 1階の昇降口。会期映像の603・611秒と正面写真で、敷居、シート床、扉、額の並びが一致する。
// 右の壁の先に続く階段は、既設の妻壁までに納まる幅がないため作っていない。
function liftHall(g){
 const {u,v,w:W,d:D,h:H,door:C,gate:[L,R]}=landing,y=.116
 const p=(x,h,z)=>[u+x,y+h,v+z]
 const slab=(k,a,b,c,d,e,f)=>g.box(k,u+(a+b)/2,y+c,v+(e+f)/2,b-a,d-c,f-e)
 slab(61,-.1,2.79,-.04,.003,-.26,D)
 slab(3,-.1,2.79,-.04,0,D,D+.072)
 slab(60,-.1,2.79,H,H+.05,-.06,D+.12)
 // 扉のある壁、左の壁、額のある右の壁、敷居側の壁
 for(const [a,b,c]of [[-.1,C-.514,0],[C+.514,W+.108,0],[C-.514,C+.514,2.116]])slab(60,a,b,c,H,-.06,0)
 slab(60,-.1,0,0,H,0,D)
 slab(60,W,W+.108,0,H,0,2.88)
 slab(60,W+.108,2.79,0,H,2.79,2.83)
 slab(60,2.76,2.79,0,H,2.83,D)
 for(const [a,b,c]of [[-.1,L,0],[R+.085,2.79,0],[L,R+.085,2.331]])slab(60,a,b,c,H,D,D+.118)
 // 巾木
 for(const [a,b]of [[0,C-.514],[C+.514,W]])slab(62,a,b,0,.065,0,.008)
 slab(62,0,.008,0,.065,0,D)
 slab(62,W-.008,W,0,.065,0,2.888)
 slab(62,W,W+.108,0,.065,2.88,2.888)
 slab(62,2.752,2.76,0,.065,2.83,D)
 for(const [a,b]of [[0,L],[R+.085,2.76]])slab(62,a,b,0,.065,D-.008,D)
 cafeDoor(g,(x,h,z)=>p(C+x,h,z),{leaf:64,steel:63,dark:0,pane:65,blue:59,note:58,warn:57,white:56,green:55,lamp:66},1)
 // 天井の扉寄りに付く白い筒形の機器
 lathe(g,56,u+1.21,y+H-.085,v+.11,[[0,0],[0,.043],[.085,.05]],1,16)
 for(let i=0;i<14;i++){
  const at=i=>p(1.21+.034*Math.cos(i*tau/14),H-.072+.034*Math.sin(i*tau/14),.164)
  g.face(0,[p(1.21,H-.072,.164),at(i),at(i+1)])
 }
 // 左右の額。左は昼の高層街、右は夕暮れの湾と夜景。三枚目は原写真の図柄を写さず板だけ置く。
 const board=(x,a,b,c,d,key,crop)=>{
  const s=x?-1:1,f=x+s*.042
  slab(0,Math.min(x+s*.022,f),Math.max(x+s*.022,f),c,d,a,b)
  const [l,r]=x?[a,b]:[b,a]
  const pts=[p(f+s*.003,c,l),p(f+s*.003,c,r),p(f+s*.003,d,r),p(f+s*.003,d,l)]
  if(key)hangTea(g,key,pts,crop)
  else g.face(69,pts)
 }
 board(0,.59,1.71,1.236,1.983,'land0',[.05,.58])
 board(W,.33,1.48,1.19,1.922,'land1',[.368,.923])
 board(W,1.665,2.69,1.19,1.922)
 slab(56,W-.006,W,1.087,1.127,2.58,2.67)
 // 敷居の金物と、右へ引き込んだ戸の框・把手
 slab(63,L,R,-.01,.007,D-.02,D+.02)
 slab(67,R,R+.085,.003,2.331,D+.022,D+.088)
 const bar=[p(R+.052,.558,D+.135),p(R+.052,.967,D+.135)]
 g.beam(63,...bar,.023)
 for(const h of [.588,.937])g.beam(63,p(R+.052,h,D+.088),p(R+.052,h,D+.135),.018)
 slab(0,R-.014,R,.371,.542,D+.03,D+.066)
}
export function hall({Parts,material,light,curve,signal,xyz,ground}){
 const g=new Parts(),art=prints(signal)
 lawn(g,xyz,ground)
 exhibits(g,art)
 theatre(g,art)
 display(g,art)
 retail(g,art)
 liftHall(g)
 cafeMenu(g)
 mural(g,curve)
 const mat=material(light,surfaces,{uniforms:{...light.uniforms,drawings:{value:null},printed:{value:0},waterLabels:{value:null},teaPrint:{value:null}}})
 const labels=texture('az-water',false,signal)
 signal.addEventListener('abort',()=>releaseTexture('az-water',labels),{once:true})
 const ready=Promise.all([art.job.then(tex=>{
  if(signal.aborted)return
  mat.uniforms.drawings.value=tex;mat.uniforms.printed.value=1
 }),labels.then(tex=>{if(!signal.aborted)mat.uniforms.waterLabels.value=tex})]).catch(error=>{if(!signal.aborted)console.warn('C07 表示面',error)})
 return {mesh:g.mesh('映像台・劇場・展示室・店舗',mat),ready}
}
// 店の上の建築線画。会期の正対写真を両端の建具で較正。
// 3-4-1 から得た開口の折れ線で切るため、裏の窓と店舗入口には描かない。
function mural(g,curve){
 const X=u=>525+(u-31.148)*81.9,Y=y=>387-(y-2.861)*81.3
 const at=(x,y,z)=>[31.148+(x-525)/81.9,2.861+(387-y)/81.3,z]
 const points=curve.map(([u,y])=>[X(u),Y(y)])
 function top(x){
  const i=points.findIndex(a=>a[0]>=x)
  if(i<=0)return 694
  const [a,b]=points[i-1],[c,d]=points[i]
  return b+(x-a)*(d-b)/(c-a)
 }
 const xs=points.map(a=>a[0]).concat(525).sort((a,b)=>a-b)
 for(let i=1;i<xs.length;i++){
  const a=xs[i-1],b=xs[i],base=a>=525?386:602
  const p=points.find(q=>q[0]===a)?.[1]??top(a),q=top(b)
  if(p>base&&q>base)continue
  g.face(18,[at(a,Math.min(p,base),-.399),at(b,Math.min(q,base),-.399),at(b,base,-.399),at(a,base,-.399)])
 }
 function line(x,y,r,h,w=1.95){
  if(y<top(x)||h<top(r)||Math.max(y,h)>594)return
  const d=w*.5/Math.hypot(x-r,y-h)
  if(!Number.isFinite(d))return
  const u=(y-h)*d,v=(r-x)*d
  g.face(19,[at(x+u,y+v,-.385),at(x-u,y-v,-.385),at(r-u,h-v,-.385),at(r+u,h+v,-.385)])
 }
 function path(...p){for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1])}
 function draw(x,y,X,Y,u,v,a,b,n=12){
  for(let i=1,c=x,d=y;i<=n;i++){
   const t=i/n,z=1-t,p=z**3,q=3*t*z*z,r=3*t*t*z,s=t**3
   const e=p*x+q*X+r*u+s*a,f=p*y+q*Y+r*v+s*b
   line(c,d,e,f,1.68);c=e;d=f
  }
 }
 // 石造の門と階段
 for(const y of [563,571,579,587])line(92,y,501,y)
 path(185,526,190,375,339,332,415,382,420,527)
 path(190,418,341,389,416,419)
 path(186,524,340,544,417,523)
 path(340,333,340,542,340,563)
 path(189,390,221,380,222,372)
 path(263,352,266,344,307,322,324,338)
 path(325,335,325,315,343,309,355,317,357,341)
 path(226,516,226,453,231,436,246,423,257,420,269,429,277,449,278,523)
 path(244,518,244,456,249,441,258,429,266,427)
 path(373,518,373,437,378,427,386,426,395,435,398,519)
 for(const [x,y,w]of [[193,393,24],[302,371,34],[318,484,22],[345,430,20],[344,453,21],[291,525,44],[391,461,23]])line(x,y,x+w,y-2)
 for(let i=0;i<5;i++)path(197-6*i,522+7*i,230-5*i,520+8*i,280+5*i,523+8*i,312+5*i,531+8*i)
 for(const [a,b,y]of [[151,190,451],[422,514,448],[420,521,395],[422,514,435],[80,185,498]])for(let j=a;j+24<b;j+=24)draw(j,y,j+6,y-9,j+15,y-7,j+24,y,4)
 // 弧状の屋根とガラスの目地
 for(let j=0;j<6;j++){
  const start=347+9*j
  draw(start,310-j*3,381,240+j*20,399,457-j*24,506,310-j*9,17)
  draw(506,310-j*9,568,200-j*4,607,140-j*5,654,167-j*4,16)
 }
 draw(654,166,680,183,693,297,678,329)
 draw(678,329,664,351,638,342,488,344)
 for(let j=0;j<4;j++){
  draw(647+j*3,149,688+j*6,185,691+j*6,293,681+j*5,332)
  draw(681+j*5,332,660+j*8,358+j*4,644,348+3*j,485,349+3*j)
 }
 draw(394,374,488,419,505,265,565,220)
 for(let i=0;i<19;i++){
  const x=495+10*i,y=172+.0058*(x-650)**2+Math.max(0,555-x)*.45+Math.max(0,x-651)*3
  line(x,y,x,340,1.38)
  for(let h=337-(i%2)*10;h>y+5;h-=23)line(x,h,x+10,h,1.23)
 }
 for(let i=0;i<19;i++)line(498+10.2*i,356,498+10.2*i,383,1.21)
 for(let j=0;j<21;j++){
  const y=175+5.5*j
  path(391,y,426,y-5,452,y,489,y-20,509,y-15)
 }
 path(392,287,400,183,435,165,455,170,493,155,511,161,511,268)
 path(452,173,451,292)
 for(const [left,right,tip,py]of [[700,762,690,116],[768,822,807,169],[826,916,889,142]]){
  for(let j=0;j<=22;j++){
   const t=j/22,y=py+(315-py)*t
   const a=tip+(left-tip)*Math.sqrt(t),b=tip+(right-tip)*Math.sqrt(t)
   draw(a,y,a+4,y-3,b-6,y-4,b,y,4)
  }
 }
 for(let j=0;j<12;j++){
  const x=830+11*j
  draw(706,315+j*1.51,798,315,866+j*8,316,x,350,10)
  draw(x,350,x-15,377,x+1,378,x+20,378,6)
 }
 for(let j=0;j<20;j++)line(703+6.3*j,333,703+6.3*j,374,1.32)
 for(let j=0;j<5;j++)line(702,333+10*j,819,333+10*j,1.39)
}
