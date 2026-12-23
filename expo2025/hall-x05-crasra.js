// X05 いのち動的平衡館 「クラスラ」。533本の柱×X形の4腕×17枚(6+6+5)×9球=326,196球の白色LED。
// 柱の平面は展示担当者の公開図、粒の間隔(約4.4cm)と継ぎの高さは公開写真から読んだ。
// 光は来場者の人影から生命の歩みまでを順に描く。
import * as T from './lib/three.module.min.js'
import {FL,CX,CZ,PLINTH} from './hall-x05-plan.js'
// 6列の密な輪と、外側の疎な3列。[半径,本数]
const rings=[[2.48,57],[2.77,63],[3.06,70],[3.35,77],[3.64,83],[3.93,90],[4.29,31],[4.62,31],[4.93,31]]
const BALLS=9,BOARD=.392,FOOT=.25,JOINT=3
function dice(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 演出。[場面,秒,全体の明るさ]。実際は約10〜13分。ここでは同じ順のまま約5分に縮めた。
const acts=[[0,40,.72],[1,22,.9],[2,24,.8],[3,36,.95],[4,28,.95],[5,26,.85],[6,34,.9],[7,34,.88],[8,30,.85],[9,24,.5]]
const total=acts.reduce((a,b)=>a+b[1],0),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function stage(t){
 t=((t%total)+total)%total
 for(let i=0;i<acts.length;i++){
  const [act,span,level]=acts[i]
  if(t<span){
   const before=acts[(i+acts.length-1)%acts.length][2],gather=smooth((t-1.5)/5)*(1-smooth((t-span+5.5)/5))
   const house=act===0?smooth(t/6):act===9?1-smooth((t-span+7)/6):1
   return {act,local:t,gather,house,show:(before+(level-before)*smooth(t/5))*house*(.93+.07*Math.sin(t*1.3)*Math.sin(t*.47))+.03}
  }
  t-=span
 }
}
const field=`
 uniform float beat,local,gather,house;uniform vec4 guest;uniform int act;
 const float TAU=6.2831853;
 float lobe(float d,float w){d/=w;return exp(-d*d);}
 float hash1(float n){return fract(sin(n*12.9898)*43758.5453);}
 float bar(vec3 p,vec3 a,vec3 b,float r){vec3 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
 // 流れ。正弦を重ねた場の等値線が、よじれた光の筋になる。
 float stream(vec3 p,float t){
  float a=sin(p.x*1.17+1.7*sin(p.z*.81+t*.31)+t*.43)+sin(p.z*1.35-1.4*sin(p.y*1.37-t*.27)-t*.35)+sin(p.y*2.3+1.2*sin(p.x*.72+t*.22)+t*.5);
  float b=sin(p.z*.99+1.3*sin(p.x*1.08-t*.29))+sin(p.y*1.7+p.x*.63+t*.38);
  return lobe(a,.36)*(.25+.75*smoothstep(-.5,1.3,b));
 }
 float swell(vec3 p){return sin(p.x*3.1+p.y*2.3)*sin(p.z*3.7-p.y*1.9)*sin(p.y*4.3+p.x*1.3);}
 // 円環に等間隔で並ぶものの局所座標。x=周方向、y=高さ、z=外向き。iに番号を返す。
 vec3 around(vec3 p,float n,float r,float turn,out float i){
  float a=atan(p.z,p.x)-turn,s=TAU/n;i=floor(a/s+.5);a-=i*s;i=mod(i,n);
  float l=length(p.xz);return vec3(l*sin(a),p.y,l*cos(a)-r);
 }
 float person(vec3 q,float raise,float sway){
  q.x-=sway*q.y;
  float d=length((q-vec3(0.,1.58,0.))/vec3(.9,1.12,1.))-.118;
  d=min(d,bar(q,vec3(0.,1.33,0.),vec3(0.,.95,0.),.17));
  d=min(d,bar(q,vec3(-.2,1.36,0.),vec3(-.27,1.06,.03),.055));
  d=min(d,bar(q,vec3(-.27,1.06,.03),vec3(-.23,.8,.08),.045));
  vec3 hand=mix(vec3(.25,.8,.08),vec3(.42,1.72,.05),raise),elbow=mix(vec3(.28,1.06,.03),vec3(.4,1.36,.03),raise);
  d=min(d,min(bar(q,vec3(.2,1.36,0.),elbow,.055),bar(q,elbow,hand,.045)));
  d=min(d,min(bar(q,vec3(-.09,.92,0.),vec3(-.12+sway,.05,0.),.078),bar(q,vec3(.09,.92,0.),vec3(.13-sway,.05,0.),.078)));
  return d;
 }
 float shape(vec3 p){
  float t=beat,i,b=0.;vec3 q;
  if(act==0){                                     // 来場者の人影
   q=around(p,11.,3.25,.21*sin(t*.03),i);float s=hash1(i+3.);q.x*=s>.5?1.:-1.;
   b=smoothstep(.07,-.05,person(q,smoothstep(.55,.9,sin(t*.33+s*17.)),.03*sin(t*.8+s*9.)));
   if(guest.y>.01){                               // 手すりの外にいる人の影が、正面の光に映る
    float a=atan(p.z,p.x)-guest.x,l=length(p.xz);
    b=max(b,guest.y*smoothstep(.07,-.05,person(vec3(l*sin(a),p.y,l*cos(a)-3.45),guest.w,guest.z)));
   }
  }else if(act==1){                               // 粒子の流れ
   b=stream(p*1.25,t*1.5)*.9;
  }else if(act==2){                               // 水面
   float y=1.15+.26*sin(p.x*.95+t*.8)+.17*sin(p.z*1.55-t*1.05)+.09*sin((p.x+p.z)*2.7+t*1.7);
   b=lobe(p.y-y,.085)+.3*step(p.y,y)*smoothstep(.1,.9,swell(p*1.3+vec3(0.,t*.35,0.))+.35);
  }else if(act==3){                               // 二重円の細胞が、ひとつずつ二つに分かれる
   q=around(p,6.,3.1,t*.012,i);q.y-=1.3+.16*sin(t*.4+i*2.);
   float part=.52*smoothstep(.22,.8,fract(local/17.+i*.04)),r=mix(.82,.63,part*1.9);
   q.x=abs(q.x);vec3 c=q-vec3(part,0.,0.);c.z*=.3;   // 奥行きを延ばし、正面から二重円に見せる
\x20\x20
   float d=length(c),waist=.12*lobe(q.x,.1)*step(.03,part)*(1.-smoothstep(.4,.52,part));
   b=lobe(d-r-waist,.07)*step(-.02,q.x)+.85*lobe(d-r*.4,.055)+.35*smoothstep(r*.32,0.,d);
  }else if(act==4){                               // 小さな細胞の群れ
   q=around(p,19.,3.2,-t*.03,i);float k=i;q.y-=t*.07;float row=floor(q.y/.62);q.y-=(row+.5)*.62;
   float s=hash1(k*3.1+row*7.7);q.xz-=vec2(.16*sin(s*40.+t*.4),.5*(s-.5));
   float r=.13+.13*hash1(s*91.);b=(lobe(length(q)-r,.045)+.5*smoothstep(.07,.0,length(q)))*step(.22,s);
  }else if(act==5){                               // 二重らせん
   q=around(p,4.,3.15,.1+t*.02,i);float a=q.y*3.1+t*.5+i,h=.56;vec2 u=vec2(cos(a),sin(a));
   float d=min(length(q.xz-h*u),length(q.xz+h*u)),rung=abs(fract(q.y/.264)-.5)*.264;
   b=1.1*lobe(d,.17)+.8*lobe(dot(q.xz,vec2(-u.y,u.x)),.13)*step(abs(dot(q.xz,u)),h)*lobe(rung,.034);
  }else if(act==6){                               // 泳ぐもの。大きな体が底の光の上を回る
   for(int j=0;j<2;j++){
    float f=float(j),n=j==0?3.:8.,size=j==0?1.75:.72;
    q=around(p,n,j==0?3.3:2.95,t*(j==0?.1:-.17)+f,i);q.x*=j==0?1.:-1.;
    q.y-=(j==0?1.25:.8)+(j==0?.4:1.3)*hash1(i*5.3+f*2.)+.16*sin(t*.6+i*3.);q/=size;
    q.y-=.09*sin(q.x*2.6-t*2.1+i);q.z-=.1*sin(q.x*4.-t*5.+i)*smoothstep(.5,-.8,q.x);
    float d=length(q/vec3(.68,.23,.26))-1.,tail=max(abs(q.y)-.4*smoothstep(-.48,-.98,q.x),max(q.x+.5,-.98-q.x));
    float fin=bar(q,vec3(.12,-.12,0.),vec3(-.16,-.42,0.),.05);
    b=max(b,max(smoothstep(.2,-.2,d)*(.62+.38*smoothstep(-.6,-.05,d)),smoothstep(.05,-.03,min(fin,max(tail,abs(q.z)-.13)))));
   }
  }else if(act==7){                               // 伸びる植物
   q=around(p,7.,3.2,.3,i);float s=hash1(i+11.),top=(1.6+.75*s)*smoothstep(0.,18.,local),lean=.13*sin(s*30.);
   q.x-=lean*q.y*q.y*.4+.03*sin(t*.7+i)*q.y;
   b=lobe(length(q.xz),.17-.05*q.y)*step(q.y,top);
   for(int j=0;j<5;j++){
    float f=float(j),y=.4+.32*f,a=f*3.1416+.5*sin(s*20.+f),len=.78*(1.-.12*f)*smoothstep(y,y+.5,top);
    vec3 e=vec3(cos(a)*len,y+len*.6,.4*sin(a)*len);
    if(len>.05)b=max(b,max(smoothstep(.05,-.03,bar(q,vec3(0.,y,0.),e,.06)),smoothstep(1.25,.7,length((q-e)/vec3(.33,.16,.3)))));
   }
  }else if(act==8){                               // 陸を歩くもの
   q=around(p,5.,3.2,t*.045,i);float s=1.3+.4*hash1(i+5.),g=t*1.9+i*2.;q/=s;
   float d=bar(q,vec3(-.36,.92,0.),vec3(.3,.96,0.),.2);
   d=min(d,bar(q,vec3(.36,1.05,0.),vec3(.58,1.36,0.),.1));d=min(d,bar(q,vec3(.58,1.38,0.),vec3(.8,1.28,0.),.09));
   for(int j=0;j<4;j++){float f=float(j),x=j<2?.28:-.36,z=mod(f,2.)*.2-.1,w=.19*sin(g+f*1.9);d=min(d,bar(q,vec3(x,.84,z),vec3(x+w,.02,z),.075));}
   d=min(d,bar(q,vec3(-.5,1.,0.),vec3(-.78,.72+.05*sin(g),0.),.05));
   b=smoothstep(.07,-.05,d);
  }
  // 生き物の場面では、海の底や地面にあたる足元にも粒が散る
  if(act>4)b=max(b,.62*smoothstep(.72,.16,p.y+.14*sin(p.x*1.7+t*.3)*sin(p.z*1.9-t*.24)));
  return b;
 }
 // seed.xで粒ごとに形へ集まる順を変える。集まる前と散った後は流れに溶ける。
 float glow(vec3 p,vec4 seed){
  float b=seed.x<gather?shape(p):.62*stream(p,beat)*step(.3,seed.y);
  if(act==9)b=stream(p*.8,beat*.7)*.55+.5*lobe(fract(seed.z+p.y*.31+beat*.07)-.5,.035);
  return b*house;
 }
`
// 視線の先にある柱が奥の光を少しずつ隠す。円柱を通る長さで弱める。
const veil=`
 float through(vec3 p,vec3 eye){
  vec3 d=eye-p;float far=length(d);d/=far;float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-17.;
  float q=b*b-a*c;return q>0.?min(far,max(0.,(-b+sqrt(q))/max(a,.001))):0.;
 }
`
export function buildCrasra(uniforms,mobile,extraWires){
 const roll=dice(167),led=[],seeds=[],from=[],to=[],form=[],boxes=[],y0=FL+PLINTH
 const wire=(a,b,w,tone)=>{from.push(...a);to.push(...b);form.push(w,tone)},ink=.03
 for(const [radius,count] of rings){
  const turn=roll()*6.28
  for(let i=0;i<count;i++){
   const t=turn+(i+(roll()-.5)*.2)/count*Math.PI*2,r=radius+(roll()-.5)*.04,x=Math.cos(t)*r,z=Math.sin(t)*r,face=t+(roll()-.5)*.16,feet=[],lift=(roll()-.5)*.04
   const spot=(u,v,a,y)=>[CX+x+Math.cos(a)*u-Math.sin(a)*v,y0+y,CZ+z+Math.sin(a)*u+Math.cos(a)*v]
   for(let k=0;k<4;k++){
    const a=face+Math.PI/4+k*Math.PI/2,short=Math.floor(roll()*3),ends=[]
    for(let m=0;m<3;m++){
     // 粒は基板の片面だけに載る。面の向きは腕に直角で、表裏は本ごとに変える。
     const front=Math.round((((a+(roll()<.5?1:-1)*Math.PI/2+(roll()-.5)*.5)/Math.PI/2%1+1)%1)*255)
     // 細長い基板を縦につなぎ、節ごとに腕の面の中でわずかに折れる
     const n=m===short?5:6,nodes=[],shiftY=lift+(roll()-.5)*.014
     for(let j=0;j<=n;j++){
      const calm=j===0||j===JOINT,u=(j===0?.02:.03)+(j===0?.028:.036)*m+(calm?.006:.08)*(roll()-.5)
      nodes.push(spot(Math.max(.006,u),(roll()-.5)*(calm?.006:.045),a,FOOT+j*BOARD+shiftY))
     }
     for(let j=0;j<n;j++){
      const p=nodes[j],q=nodes[j+1]
      for(let b=0;b<BALLS;b++){
       if(mobile&&(b+j+m+k)%2)continue
       const f=(b+.5)/BALLS
       led.push(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f);seeds.push(Math.floor(roll()*256),Math.floor(roll()*256),Math.floor(roll()*256),front)
      }
     }
     const step=mobile?3:1;for(let j=0;j<n;j+=step)wire(nodes[j],nodes[Math.min(n,j+step)],.0024,.12+.95*roll()**2)
     ends.push(nodes[n])
    }
    // 上端は隣り合う2本が山形の輪になり、残る1本は細く抜ける
    const long=ends.filter((_,m)=>m!==short),h=.1+.2*roll(),top=[(long[0][0]+long[1][0])/2,long[0][1]+h,(long[0][2]+long[1][2])/2],tip=spot(.03+.05*roll(),.02*(roll()-.5),a,FOOT+5*BOARD+.06+.2*roll())
    wire(long[0],top,.0021,.42);wire(long[1],top,.0021,.42);wire(ends[short],tip,.0021,.42)
    // 四脚の黒い架台
    const foot=spot(.1+.03*roll(),.02*(roll()-.5),a,.004);feet.push(foot)
    wire(spot(.03,0,a,FOOT+.03),foot,.0035,ink)
    if(!mobile)wire(spot(.105,-.028,a,.004),spot(.105,.028,a,.004),.004,ink)
   }
   for(const k of [0,1]){ // 中ほどの継ぎ材と、脚をつなぐ横材
    const a=face+Math.PI/4+k*Math.PI/2
    const h=FOOT+JOINT*BOARD+(roll()-.5)*.07;wire(spot(-.08,0,a,h),spot(.08,0,a,h),.0045,.02)
    if(!mobile)wire(feet[k*2].map((v,m)=>m===1?y0+.1:v*.4+(CX*(m===0)+CZ*(m===2)+(m===0?x:z))*.6),feet[k*2+1].map((v,m)=>m===1?y0+.1:v*.4+(CX*(m===0)+CZ*(m===2)+(m===0?x:z))*.6),.0035,ink)
   }
   const sag=spot(.05,.05,face,.05);wire(spot(.02,0,face,FOOT+.02),sag,.004,ink);wire(sag,spot(.03,-.03,face,.13),.004,ink)
   boxes.push([CX+x,y0+.13+.04*roll(),CZ+z,t+Math.PI/2+(roll()-.5)*1.4])
  }
 }
 for(const [a,b,w,tone] of extraWires)wire(a,b,w,tone)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(led,3));g.setAttribute('seed',new T.Uint8BufferAttribute(seeds,4,true));g.computeBoundingSphere()
 const lights=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,allowOverride:false,
  vertexShader:`attribute vec4 seed;uniform vec2 pixels;uniform float captureFloor;varying vec3 tint;
  ${field+veil}
  void main(){
   vec3 p=position-${`vec3(${CX.toFixed(2)},${y0.toFixed(2)},${CZ.toFixed(2)})`};
   vec4 view=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*view;
   float b=glow(p,seed),on=step(.05+.84*fract(seed.x*41.7+seed.y*17.3+seed.z*5.9),b*1.2);
   // 形の外でも、まばらな粒がゆっくり入れ替わりながら光る
   float idle=step(.945,fract(seed.y*9.7+floor(beat*.31+seed.z)*.381))*house;
   float pulse=.74+.26*sin(beat*(1.5+4.*seed.y)+seed.z*TAU),vary=.28+1.5*seed.x*seed.x*seed.x;
   float power=(on*(.35+.85*b)*vary+idle*.2)*pulse;
   vec3 eye=cameraPosition-(position-p);
   vec2 look=normalize(eye.xz-p.xz);
   power*=exp(-.14*through(p,eye))*smoothstep(-.12,.5,dot(look,vec2(cos(seed.w*TAU),sin(seed.w*TAU))));
   float size=pixels.y*projectionMatrix[1][1]*${mobile?'.024':'.0195'}/max(.05,gl_Position.w);
   gl_PointSize=clamp(size,2.,30.);
   tint=vec3(.8,.8,1.)*min(3.2,power*2.6*min(1.,size*size/4.));
   if(power<.02||position.y<captureFloor)gl_Position=vec4(2.,2.,2.,1.);
  }`,
  fragmentShader:`varying vec3 tint;
  void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint*(1.25*exp(-d*d*13.)+.4*exp(-d*3.)*smoothstep(1.,.3,d)),1.);}`})
 const points=new T.Points(g,lights);points.name='X05 クラスラの光';points.renderOrder=9
 const q=new T.InstancedBufferGeometry()
 q.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));q.setIndex([0,1,2,0,2,3])
 q.setAttribute('start',new T.InstancedBufferAttribute(new Float32Array(from),3));q.setAttribute('finish',new T.InstancedBufferAttribute(new Float32Array(to),3));q.setAttribute('form',new T.InstancedBufferAttribute(new Float32Array(form),2))
 q.instanceCount=form.length/2;q.boundingSphere=new T.Sphere(new T.Vector3(-83,3,124),22)
 const strands=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,allowOverride:false,
  vertexShader:`attribute vec3 start,finish;attribute vec2 form;uniform vec2 pixels;uniform float show;varying vec4 ink;
  ${field}
  void main(){
   vec4 a=viewMatrix*modelMatrix*vec4(start,1.),b=viewMatrix*modelMatrix*vec4(finish,1.);
   // 視点の後ろへ回る端は手前の面で止める
   if(a.z>-.06&&b.z<-.06)a=mix(b,a,(b.z+.06)/(b.z-a.z));if(b.z>-.06&&a.z<-.06)b=mix(a,b,(a.z+.06)/(a.z-b.z));
   vec4 u=projectionMatrix*a,v=projectionMatrix*b,c=mix(u,v,position.x);
   vec2 d=(v.xy/max(v.w,.02)-u.xy/max(u.w,.02))*pixels;d=length(d)>.0001?normalize(d):vec2(0.,1.);
   float half1=form.x*pixels.y*projectionMatrix[1][1]/max(c.w,.05),wide=max(half1,.62);
   c.xy+=vec2(-d.y,d.x)*wide*position.y/pixels*c.w;gl_Position=c;
   vec3 mid=mix(start,finish,.5)-${`vec3(${CX.toFixed(2)},${y0.toFixed(2)},${CZ.toFixed(2)})`};
   float near=${mobile?'.35':'length(mid.xz)<5.4?glow(mid,vec4(.5,.5,.5,.5)):0.'};
   ink=vec4(vec3(.55,.56,.92)*form.y*(.1+show*(.36+.95*min(1.,near))),min(1.,half1/wide)*.92);
   if(max(a.z,b.z)>-.05)gl_Position=vec4(2.,2.,2.,1.);
  }`,
  fragmentShader:`varying vec4 ink;void main(){gl_FragColor=ink;}`})
 const lines=new T.Mesh(q,strands);lines.name='X05 クラスラの線材';lines.renderOrder=8
 // 画面の大きさを描画の直前に読む。影の描画では描かない。
 for(const m of [points,lines]){
  const size=new T.Vector2(),full=m===points?led.length/3:6
  m.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
   geometry.setDrawRange(0,camera.isOrthographicCamera?0:full)
   const target=renderer.getRenderTarget?.();if(target)size.set(target.width,target.height);else renderer.getDrawingBufferSize?.(size)
   uniforms.pixels.value.copy(size);material.uniformsNeedUpdate=true
  }
 }
 return {points,lines,boxes,count:led.length/3,strands:form.length/2}
}
