// X05 いのち動的平衡館 解説スクリーン、触覚体験の端末、手すりの掲示。
// 文字は実写で読めた4場面と掲示だけを組み直した。福岡氏の映像は複製せず、簡略な人影にとどめる。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {FL,DESK,screenLine,bankFoot,curve,deskSets} from './hall-x05-plan.js'
import {KIND as K,solid,normals,shift} from './hall-x05-shape.js'
import {screenEdge} from './hall-x05-room.js'
import {noise} from './hall-x05-light.js'
const captions=[
 [['I am FUKUOKA Shin-Ichi, a biologist and the producer of','“DYNAMIC EQUILIBRIUM OF LIFE” pavilion'],'いのち動的平衡館プロデューサー、生物学者の福岡伸一'],
 [['Life, connected by altruism, not selfishness,','in an ever-changing ebb and flow.'],'絶えずうつろいゆく流れの中で、利己ではなく利他によってつながれてきたいのち。'],
 [['Death is also an act of altruism','that sustains life.'],'死もまた、いのちをつなぐ利他なのです。'],
 [['Life shines because it is finite.'],'いのちは有限であるからこそ輝きます。']]
const W=1024,H=1280,ROW=224
export function atlas(renderer){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas');c.width=W;c.height=H
 const g=pen(c.getContext('2d'),letters);if(!g)return null
 g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textBaseline='alphabetic'
 const fit=(text,font,size,max,x,y,align)=>{g.textAlign=align;for(let s=size;s>12;s--){g.font=font.replace('$',s);if(g.measureText(text).width<=max)break}g.fillText(text,x,y)}
 const latin='600 $px "Helvetica Neue","DIN Alternate",Arial,sans-serif',kana='600 $px "Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif'
 captions.forEach(([lines,ja],i)=>{const y=i*ROW;lines.forEach((t,j)=>fit(t,latin,46,W-24,W-12,y+(lines.length>1?56:84)+j*56,'right'));fit(ja,kana,34,W-24,W-12,y+176,'right')})
 // 手すりの掲示(白地に黒)
 const y=ROW*4+4;g.fillRect(4,y,384,268);g.fillStyle='#161616'
 fit('座らないでください',kana,38,350,196,y+118,'center');fit('Don’t sit on the fence',latin,32,350,196,y+178,'center')
 // 触覚体験の端末
 g.fillStyle='#0a0a0c';g.fillRect(400,y,512,368);g.fillStyle='#fff'
 fit('Where did we come from',latin,33,440,432,y+66,'left');fit('and where are we going?',latin,33,440,432,y+106,'left')
 g.strokeStyle='#fff';g.lineWidth=2.5;for(const x of [738,818]){g.beginPath();g.roundRect?.(x,y+308,68,28,14);g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 return t
}
const uvBox=(x,y,w,h)=>[[x/W,1-(y+h)/H],[(x+w)/W,1-(y+h)/H],[(x+w)/W,1-y/H],[x/W,1-y/H]]
// 台の上の一組: 端末と脚、ヘッドホンと受け台、コード付きの黒い球2個
export function furnish(s,mobile){
 const y=FL+DESK-.12,black=[.02,.02,.023],silver=[.44,.43,.41]
 for(const {p,n,u} of deskSets()){
  const at=(a,d,h)=>[p[0]+u[0]*a+n[0]*d,y+h,p[1]+u[1]*a+n[1]*d],turn=Math.atan2(u[1],u[0])
  s.box(at(0,.26,.012),[.2,.024,.16],turn,silver,K.metal);s.box(at(0,.22,.1),[.034,.2,.014],turn,silver,K.metal);s.lathe(at(.02,.3,.024),[[.03,0],[.03,.006],[.001,.006]],14,silver,K.metal)
  s.box(at(0,.235,.215),[.262,.194,.012],turn,black,K.metal,-.42)
  // ヘッドホンは白い受け台に立て掛ける
  s.box(at(-.3,.26,.012),[.13,.014,.13],turn,silver,K.metal);s.box(at(-.3,.26,.14),[.014,.26,.014],turn,silver,K.metal);s.box(at(-.3,.26,.272),[.085,.01,.05],turn,silver,K.metal)
  const arc=Array.from({length:mobile?8:14},(_,i)=>{const a=-.42+i/(mobile?7:13)*(Math.PI+.84);return at(-.3+Math.cos(a)*.083,.26,.2+Math.sin(a)*.092)})
  s.tube(arc,.0075,mobile?4:6,silver,K.metal)
  for(const e of [-.42,Math.PI+.42]){const o=at(-.3+Math.cos(e)*.083,.26,.2+Math.sin(e)*.092);s.box(o,[.03,.078,.064],turn,silver,K.matte)}
  for(const e of [-.075,.075]){ // 手のひらで包む球
   const o=at(e+.02,.44,0);s.lathe(o,[[.001,.004],[.022,.008],[.036,.024],[.04,.04],[.036,.056],[.022,.072],[.001,.077]],mobile?8:14,black,K.metal)
   s.tube([at(e+.02,.405,.02),at(e+.03,.35,.006),at(e*.6,.3,.006),at(0,.27,.01)],.0035,4,black,K.metal)
  }
 }
}
export function displays(uniforms,texture){
 const s=solid(),red=[0,0,0],sign=[.5,0,0],panel=[1,0,0]
 // 映像面。uvは左下からの長さ(m)
 const q=curve(screenLine,.16),h=screenEdge(q),len=[0];for(let i=1;i<q.length;i++)len.push(len[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
 const n=normals(q,1).map(v=>[-v[0],-v[1]]),face=shift(q,n,.004),J=s.index
 for(let i=0;i<q.length;i++)for(const e of [0,1])s.put([face[i][0],h[i][e],face[i][1]],[n[i][0],0,n[i][1]],red,len[i],e*2.02)
 for(let i=0;i<q.length-1;i++){const a=i*2;J.push(a,a+2,a+1,a+1,a+2,a+3)}
 const quad=(pts,c,box)=>{const o=s.size[0],a=pts[0],b=pts[1],d=pts[3],u=b.map((v,i)=>v-a[i]),v=d.map((w,i)=>w-a[i]),m=s.unit(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);pts.forEach((p,i)=>s.put(p,m,c,...box[i]));J.push(o,o+1,o+2,o,o+2,o+3)}
 // 端末の画面。使う人(北側)へ起こす
 for(const {p,n:m,u} of deskSets()){
  const y=FL+DESK-.12,at=(a,b)=>{const tilt=.42,c=Math.cos(tilt),k=Math.sin(tilt);return [p[0]-u[0]*a+m[0]*(.235+.0065*c-b*k),y+.215+b*c+.0065*k,p[1]-u[1]*a+m[1]*(.235+.0065*c-b*k)]}
  quad([at(-.12,-.086),at(.12,-.086),at(.12,.086),at(-.12,.086)],panel,uvBox(400,ROW*4+4,512,368))
 }
 // 手すりに下げた掲示2枚
 const foot=curve(bankFoot,.2),m=normals(foot,-1)
 for(const x of [-73.35,-71.05]){
  let i=0,best=1e9;foot.forEach((p,k)=>{const d=Math.abs(p[0]-x)+(p[1]<123.4?9:0);if(d<best){best=d;i=k}})
  const [px,pz]=foot[i],[nx,nz]=m[i],at=(a,b)=>[px-nx*.055-nz*a,FL+.33+b,pz-nz*.055+nx*a]
  quad([at(-.18,-.125),at(.18,-.125),at(.18,.125),at(-.18,.125)],sign,uvBox(4,ROW*4+4,384,268))
 }
 const g=s.geometry(),blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true
 const map=texture||blank
 const mat=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...uniforms,print:{value:map}},fragmentShader:varying+air+`
 uniform sampler2D print;uniform float film,reel,show,captureFloor;
 ${noise}
 float plaster(vec2 p){return soft(p*8.)*.2+soft(p*27.)*.42+soft(p*58.+4.)*.38;}
 float edge(float d){return smoothstep(.007,-.007,d);}
 float bone(vec2 p,vec2 a,vec2 b,float r){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
 // 説明する人の簡略な姿。顔や表情は描かない。
 vec3 speaker(vec2 p,vec3 c){
  float side=.78+.3*smoothstep(-.2,.2,p.x);vec2 m=vec2(abs(p.x),p.y);
  float suit=min(min(bone(p,vec2(0.,1.3),vec2(0.,.96),.15),bone(m,vec2(0.,1.365),vec2(.12,1.36),.066)),min(bone(m,vec2(.18,1.35),vec2(.235,1.1),.05),bone(m,vec2(.235,1.1),vec2(.06,1.03),.042)));
  suit=min(suit,bone(m,vec2(.075,.9),vec2(.088,.09),.066));
  c=mix(c,vec3(.012),edge(bone(m,vec2(.08,.045),vec2(.125,.035),.036)));
  c=mix(c,vec3(.34,.27,.23)*side,edge(bone(p,vec2(0.,1.45),vec2(0.,1.53),.042)));
  c=mix(c,vec3(.05,.075,.24)*side,edge(suit));
  c=mix(c,vec3(.55),edge(max(m.x-.17*(p.y-1.16),p.y-1.43)));
  c=mix(c,vec3(.3,.03,.045),edge(length((p-vec2(0.,1.425))/vec2(2.4,1.))-.018));
  c=mix(c,vec3(.36,.29,.25),edge(length((p-vec2(0.,1.03))/vec2(1.4,1.))-.04));
  float head=(length((p-vec2(0.,1.61))/vec2(.76,1.))-.105)*.8;
  return mix(c,mix(vec3(.36,.28,.24)*side,vec3(.02),smoothstep(1.655,1.665,p.y+.25*m.x)),edge(head));
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);if(dot(n,cameraPosition-P)<0.)n=-n;
  vec3 c;
  if(col.r<.25){
   vec2 q=U;
   // 灰色の地に、漆喰の質感をもつ二段の波
   float turn=reel/11.,page=mod(floor(turn),4.),local=fract(turn)*11.;
   c=vec3(.115,.117,.125)+vec3(.03)*smoothstep(4.4,1.2,length(q-vec2(1.1,1.3)));
   float a=1.12+.1*sin(q.x*.95+.4)+.2*smoothstep(2.8,6.2,q.x)-.42*smoothstep(1.2,.35,q.x),b=.86+.045*sin(q.x*1.15+1.9)+.05*smoothstep(3.,6.3,q.x)-.25*smoothstep(.8,.15,q.x);
   float r=plaster(q),rough=.45+.75*smoothstep(1.4,3.6,q.x),bump=(r-plaster(q+vec2(.011,-.011)))*rough;
   vec3 far=vec3(.34,.342,.35)*(.86+bump*1.2+.1*r)*(.5+.55*smoothstep(.5,2.4,q.x))*(1.-.3*smoothstep(3.6,6.4,q.x))*(.78+.3*smoothstep(-.35,0.,q.y-a));
   vec3 near=vec3(.62,.622,.64)*(.86+bump*1.5+.1*r)*(.62+.42*smoothstep(.3,1.9,q.x))*(1.-.42*smoothstep(2.6,6.4,q.x))*(.72+.34*smoothstep(-.6,0.,q.y-b));
   c=mix(c,far,smoothstep(.006,-.006,q.y-a));c+=vec3(.07)*exp(-abs(q.y-a)*90.);
   c=mix(c,near,smoothstep(.006,-.006,q.y-b));c+=vec3(.1)*exp(-abs(q.y-b)*90.);
   if(page<2.)c=speaker(q-vec2(1.+.006*sin(reel*.6),0.),c);
   // 光の粒。前半は説明する人のまわりをまばらに舞い、後半は開いた輪になって流れる。
   vec2 o=q-vec2(1.15,.98);float round=length(o),wave=.93+.06*sin(q.x*4.6-reel*.5);
   float ring=smoothstep(.15,.03,abs(round-.58))*smoothstep(-.46,-.02,o.x+.22*step(.35,abs(o.y)));
   float sparse=.17*smoothstep(.62,.0,abs(length((q-vec2(2.5,1.02))/vec2(1.25,.6))-.62));
   float dense=page<2.?sparse+.45*smoothstep(.16,.0,q.y)*smoothstep(2.1,.3,q.x):.95*ring+.6*smoothstep(.17,.02,q.y)*smoothstep(1.5,.2,q.x)+(page<3.?.5*smoothstep(.1,.02,abs(q.y-wave))*smoothstep(1.6,2.,q.x)*smoothstep(4.4,3.9,q.x):0.);
   for(int i=0;i<2;i++){
    float f=float(i),k=17.+12.*f,spin=page<2.?0.:reel*.05;
    vec2 g=page<2.?q*k+vec2(-reel*(.35+.2*f),.2*sin(reel*.4+q.x*2.)):vec2(atan(o.y,o.x)*.58+spin,round)*k;
    if(page>1.&&(round>.85||q.y<.18))g=q*k+vec2(-reel*.3,0.);
    vec2 id=floor(g);float s1=grain(id+f*17.);vec2 u=fract(g)-.5-.3*vec2(sin(s1*40.+reel),cos(s1*51.+reel*.8));
    c+=vec3(1.05)*smoothstep(.27,.08,length(u))*step(1.-dense,s1)*(.55+.45*sin(reel*2.+s1*90.));
   }
   vec2 t=(q-vec2(2.75,1.17))/vec2(3.48,.76);
   if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)c=mix(c,vec3(1.1),texture2D(print,vec2(t.x,1.-(page+1.-t.y)*${(ROW/H).toFixed(5)})).r*smoothstep(.2,1.4,local)*(1.-smoothstep(9.6,10.8,local)));
   c=c*film+vec3(.012,.012,.017)*(.6+show);
  }else if(col.r<.75){
   c=texture2D(print,U).rgb*(vec3(.075,.074,.085)+vec3(.3,.3,.33)*film);
  }else c=texture2D(print,U).rgb*.85+vec3(.012,.012,.015);
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 const mesh=new T.Mesh(g,mat);mesh.name='X05 解説スクリーンと端末'
 return {mesh,release(){blank.dispose();texture?.dispose()}}
}
