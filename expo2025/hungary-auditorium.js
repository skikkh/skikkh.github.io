// ハンガリー館。外周とドーム心は会場立体、内部は協会の360°映像と会期中の写真から復元した順路。
// 区間長、間仕切り、客席数は推定。壁・座面の描画と歩行制限には同じ平面を使う。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {vert,varying,air} from './light.js'

const X=-143.937,Z=-25.524,F=1.19,tau=2*Math.PI
const entry=(u,d)=>[-145.05+.592*u+.80594*d,5.77+.80594*u-.592*d]
const oval=(a,r=7.19,b=8.03)=>[X-r*Math.sin(a),Z+b*Math.cos(a)]
const rim=j=>oval(tau*j/80)
const alley=[
 entry(.562,6.603),entry(2.607,6.603),entry(2.607,8.106),entry(-2.154,8.106),entry(-2.154,10.63),
 entry(-4.879,10.63),[-140.408,-5.839],[-140.408,-11.28],[-143.805,-11.28],
 [-143.805,-9.917],[-145.493,-9.917],[-145.493,-15.716],rim(3),rim(6),
 [-148.926,-15.598],[-149.981,-12.513],[-148.698,-9.719],[-145.971,-8.015],[-143.805,-8.015],
 [-143.805,-5.352],entry(-4.879,8.152),entry(-4.879,6.69),entry(.562,6.69)
]
const home=[
 rim(-8),rim(-11),[-135.73,-17.666],[-135.409,-8.112],[-135.51,-1.79],[-135.771,4.39],
 entry(5.921,6.548),entry(4.316,6.548),entry(3.086,8.31),[-137.878,.318],[-138.24,-7.733],
 [-138.492,-15.399]
]
const dome=Array.from({length:80},(_,i)=>rim(i))
const openEdge=(route,i)=>route===dome?i>=3&&i<6||i>=69&&i<72:route===alley?i===0||i===12:i===0||i===6
const seats=[]
for(const [count,rx,rz,pad]of [[25,3.377,4.013,.263],[39,5.146,5.792,.19]]){
 for(let j=0;j<count;j++){
  const a=tau*(j+.5)/count
  if(Math.cos(a-4.5*tau/80)>Math.cos(pad)||Math.cos(a+9.5*tau/80)>Math.cos(pad))continue
  seats.push(oval(a,rx,rz))
 }
}
function zone(route,x,z){
 let inside=false,nearest=Infinity
 for(let i=0;i<route.length;i++){
  const [a,b]=route[i],[c,d]=route[(i+1)%route.length],u=c-a,v=d-b
  if((b>z)!==(d>z)&&x<a+(z-b)*u/v)inside=!inside
  if(openEdge(route,i))continue
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  nearest=Math.min(nearest,(x-a-u*t)**2+(z-b-v*t)**2)
 }
 return inside?nearest:-1
}
export function auditoriumFloor(x,z){
 if(z>6.742||z< -33.8||x< -151.4||x> -135.22)return
 const hall=z< -16.86?zone(dome,x,z):-1
 if(hall>=0){
  if(hall<.049||(x-X)**2+(z-Z)**2<2.74**2)return false
  for(const [u,v]of seats)if((x-u)**2+(z-v)**2<.41**2)return false
  return F
 }
 const d=Math.max(zone(home,x,z),zone(alley,x,z))
 if(d<0)return
 if(d<.062||x> -144&&x< -140.3&&z< -10.913&&z> -11.31)return false
 return F
}

// ガラス調の七つの展示と帰りの横長映像。別々に白線を描き、層間の視差を斜めから残す。
function dioramas(){
 const c=document.createElement('canvas')
 c.width=1536;c.height=1536
 const g=c.getContext('2d')
 let seed=63731
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const dot=(x,y,w=1,h=w)=>g.fillRect(x,y,w,h)
 const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const cloud=(x,y,r,count)=>{
  for(let j=0;j<count;j++){
   const a=tau*rand(),h=r*Math.sqrt(rand())
   dot(x+h*Math.cos(a),y+h*Math.sin(a),.55+rand()*1.9)
  }
 }
 g.fillStyle='#020205';g.fillRect(0,0,c.width,c.height)
 for(let i=0;i<8;i++){
  g.save();g.translate(384*(i%4),640*(i>>2));g.beginPath();g.rect(1,1,382,638);g.clip()
  g.strokeStyle=g.fillStyle='#fff8e9';g.lineWidth=.78
  if(i===0){
    for(let j=0;j<22;j++){
      const x=9+4.1*j
      g.globalAlpha=.36+.48*rand()
      g.strokeRect(x,8+j*3.22,384-2*x,624-6.44*j)
      line(x,8,192,395);line(384-x,8,192,395)
    }
    for(let j=0;j<88;j++){
      g.globalAlpha=.15+.17*rand()
      const r=41+j*1.35
      g.beginPath()
      for(let k=0;k<=128;k++){
        const a=tau*k/128,h=r+Math.sin(a*19+j*.19)*4+Math.sin(a*13)*5
        g.lineTo(192+h*Math.cos(a),363+h*.97*Math.sin(a))
      }
      g.stroke()
    }
    g.globalAlpha=.57;cloud(192,363,126,14800);circle(192,363,35)
    for(let k=0;k<3500;k++){
      const p=rand(),a=rand()*tau
      dot(220+p*159+rand()*30,382+p*155+41*Math.sin(a+p*18),1.07)
    }
    g.globalAlpha=.93;g.beginPath();g.moveTo(128,111);g.lineTo(192,132);g.lineTo(159,93);g.lineTo(204,71);g.lineTo(166,110);g.lineTo(200,142);g.fill()
  }else if(i===1){
    for(let j=0;j<3;j++)for(let k=0;k<8;k++){
     g.globalAlpha=.54
     const x=46+(j%2)*90+25*k,y=97+j*103+Math.sin(k*1.7)*26
     cloud(x,y,17+rand()*31,650)
    }
    for(let k=0;k<127;k++){
     g.globalAlpha=.23+.68*rand()
     const x=rand()*345,y=403+rand()*195
     line(x,y,x+26+rand()*86,y+rand()*4)
    }
  }else if(i===2){
    for(let j=0;j<138;j++){
      g.globalAlpha=.37+.37*rand()
      const dx=rand()*34,dy=rand()*44
      g.beginPath()
      g.moveTo(313-dx,616);g.bezierCurveTo(221,484-dy,429-dx,78,210-dx,152-dy)
      g.bezierCurveTo(21,158+dy,70+dx,343,171+dx,273+dy)
      g.bezierCurveTo(316,248,179-dx,126+dy,153,242-dy);g.stroke()
    }
    g.globalAlpha=.47;cloud(92,201,65,1660);cloud(255,147,42,1280)
    for(let j=0;j<68;j++){
      g.globalAlpha=.2+.68*rand()
      const x=360*rand(),y=354+rand()*165
      g.beginPath();g.moveTo(x-44,632);g.quadraticCurveTo(x-52,y+54,x+31,y);g.stroke()
      for(let k=0;k<19;k++){
       const t=k*5
       line(x+31-.75*t,y+t,x+24-.75*t-31*Math.cos(k*.074),y+t-24)
      }
    }
    for(let j=0;j<52;j++)line(6+j*5,46+6*Math.sin(j*.22),9+j*5,64+13*Math.cos(j*.15))
  }else if(i===6){
    const strip=g.createLinearGradient(0,300,0,620)
    strip.addColorStop(0,'#0e0d10');strip.addColorStop(1,'#a29381')
    g.fillStyle=strip;dot(4,348,376,290)
    g.fillStyle='#fff8eb';g.globalAlpha=.9
    for(let j=0;j<12500;j++)dot(7+rand()*368,352+rand()*278,.88+rand()*2)
    g.fillStyle='#262225';circle(192,431,68);g.strokeStyle=g.fillStyle='#fff8eb'
    for(let j=0;j<27;j++){
      g.globalAlpha=.33+rand()*.53
      g.beginPath();g.moveTo(186+rand()*18,427);g.bezierCurveTo(285-j,361,86+j,294,219+j*.8,98);g.stroke()
      g.beginPath();g.moveTo(202,412);g.bezierCurveTo(45+j*2,337,349-j*2,286,120+j,184);g.stroke()
    }
    for(const [x,y,r,q] of [[103,172,68,-.55],[218,95,84,.43],[247,202,64,.95],[280,254,47,1.06]]){
      g.save();g.translate(x,y);g.rotate(q)
      for(let j=0;j<80;j++){
        const a=j*tau/80,s=r*Math.sin(a),t=r*.38*Math.cos(a)
        g.globalAlpha=.43+.44*rand();g.beginPath();g.moveTo(1,158);g.quadraticCurveTo(s*.11,32,s,t);g.stroke()
        line(s,t,s*.74,t*.48+12)
      }
      g.restore()
    }
    g.fillStyle='#272123';g.save();g.translate(264,546);g.rotate(.38);dot(-9,-23,94,36);g.fillStyle='#fff8e2';g.font='bold 22px sans-serif';g.fillText('春の風',0,2);g.restore()
  }else{
   // 斜めの枝の間から光が漏れる幹。奥と手前に独立した輪郭。
   for(let k=0;k<5;k++){
    const u=-13+k*90+rand()*19,a=rand()*.112-.056
    for(let j=0;j<3270;j++){
     const y=rand()*660,x=u+a*(y-311)+Math.sin(y*.009)*7
     g.globalAlpha=.12+.8*rand()
     dot(x+rand()*48,y,.7+rand()*2,.82+rand()*3.46)
    }
    for(let n=0;n<7;n++){
      const v=rand()*577,s=rand()>.51?1:-1
      g.globalAlpha=.44
      for(let j=0;j<36;j++)line(u+21,v+rand()*12,u+s*(42+rand()*29),v-30-rand()*64)
    }
   }
   if(i===7){
     g.fillStyle='#090e13';dot(0,0,384,640);g.fillStyle='#caf7ff'
     for(let j=0;j<840;j++)dot(8+rand()*355,16+rand()*609,.4+rand()*1.9)
   }
  }
  g.restore()
 }
 // 出口の国会議事堂とドナウ川。遠景、ドーム、尖塔と水の映り込み。
 g.save();g.translate(0,1280)
 const sky=g.createLinearGradient(0,0,0,256)
 ;['#93c1d4','#ffe7ae','#f8b58c','#738caa','#374954'].forEach((v,i)=>sky.addColorStop(i*.25,v))
 g.fillStyle=sky;dot(0,0,1536,256)
 for(let i=0;i<440;i++){
   g.globalAlpha=.04+rand()*.18;g.fillStyle=i%2?'#fff9d7':'#615971'
   dot(rand()*1536,rand()*124,12+rand()*390,1+rand()*4)
 }
 const spire=(x,y,w,h,c)=>{
    g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.fill()
    dot(x-.82,y-h-7,1.38,18)
 }
 g.globalAlpha=1
 for(let row=0;row<3;row++){
  for(let i=0;i<127;i++){
   const w=12+rand()*26,x=i*13,y=95+13*row+rand()*31
   g.fillStyle=['#6f8190','#666977','#485361'][row]
   dot(x,y,w,205-y);spire(x+w*.5,y,w*.57,4+rand()*6,'#87544e')
   g.fillStyle='#c9b68b'
   for(let j=0;j<17;j++)dot(x+rand()*w,y+4+rand()*39,1.69,3.1)
  }
 }
 const stone='#b8b3a6',stone2='#d6d2bd',shade='#3c4350',shade2='#768087'
 g.fillStyle=stone;dot(292,139,936,61)
 for(let j=-1;j<=1;j+=2){
   g.fillStyle=shade;dot(760+j*249-238,117,476,19)
   g.fillStyle='#81544e';dot(760+j*249-236,120,472,16)
 }
 for(let j=-12;j<=12;j++){
   const x=760+j*38,front=j%4===0,base=front?119:139
   const w=front?23:18
   g.fillStyle=front?stone2:stone
   dot(x-w,base,2*w,199-base)
   spire(x,base,w,front?39:13,front?'#734c4c':'#6a4e49')
   for(const side of [-1,1]){
     const u=x+side*(w-3)
     g.fillStyle=stone2;dot(u-2.65,base-9,5.3,209-base)
     spire(u,base-8,2.8,front?29:18,shade)
     g.fillStyle=shade2;dot(u-3,base,1.4,194-base)
   }
   for(let t=1;t<=3;t++){
     if(t===1&&!front)continue
     g.fillStyle=shade
     const y=97+23*t
     for(let k=-1;k<=1;k++){
      const pos=x+k*9
      g.fillStyle=shade
      g.beginPath();g.arc(pos,y+6,3.85,Math.PI,tau);g.fill();dot(pos-3.85,y+6,7.7,14)
      g.fillStyle='#7a929a';dot(pos-.7,y+5,1.12,15)
      g.fillStyle=shade2;dot(pos-4.6,y+20,9.9,2)
     }
   }
 }
 g.fillStyle=stone;dot(686,103,148,95)
 g.fillStyle='#383341';g.beginPath();g.ellipse(760,93,49,64,0,Math.PI,tau);g.fill()
 for(let j=-6;j<7;j++){
  g.beginPath();g.moveTo(760+2*j,29);g.bezierCurveTo(760+8*j,43,760+8.5*j,68,760+8*j,95)
  g.strokeStyle=j<0?'#785b56':'#574451';g.lineWidth=3;g.stroke()
  g.fillStyle=shade;dot(760+8*j-2.6,96,5.2,23)
 }
 spire(760,38,7,29,'#483744')
 for(let j=-4;j<=4;j++){
   const x=760+j*16
   spire(x,125,7,19,stone2)
   g.fillStyle=shade;dot(x-4,130,8,24);dot(x-6,167,12,28)
   g.fillStyle=stone2;dot(x-8,154,16,4)
 }
 for(const x of [672,692,828,848]){
   g.fillStyle=stone2;dot(x-5,104,10,95);spire(x,105,7.5,41,shade)
 }
 g.fillStyle='#af9e87';dot(0,199,1536,17)
 for(let i=0;i<340;i++){
   const x=1536*rand()
   g.fillStyle=['#797270','#615b58','#f7f1df','#58626a','#b74d48'][i%5]
   dot(x,201+rand()*11,4+rand()*12,1+rand()*4)
 }
 const water=g.createLinearGradient(0,214,0,256)
 water.addColorStop(0,'#b6afb0');water.addColorStop(1,'#4c6471')
 g.fillStyle=water;dot(0,214,1536,42)
 for(let i=0;i<780;i++){
   const x=rand()*1536,y=214+rand()*39
   g.fillStyle=['#ffe8cc','#deb893','#637685','#334557'][i%4]
   g.globalAlpha=rand()*.72;dot(x,y,3+rand()*48,1.7)
 }
 g.restore()
 return c
}
function finishSurface(light){
 let ink
 const plate=new T.CanvasTexture(null)
 plate.anisotropy=4
 const mat=new T.ShaderMaterial({
  vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,exposureSheet:{value:plate}},
  fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D exposureSheet;
  float seedDot(vec2 p){
    vec3 j=fract(vec3(p.xyx)*vec3(.1699,.1093,.1786));
    j+=dot(j,j.yzx+25.39);
    return fract((j.x+j.y)*j.z);
  }
  // 二重の暗幕の奥で見える光点。奥行と上下の速さが異なる。
  float sparks(vec2 q,float layer){
    q*=vec2(.248,.414)*layer;
    float phase=floor(q.x);
    float r=seedDot(vec2(phase,layer));
    q.y+=sin(r*40.5+time*(.079+.096*r))*(1.31+1.18*r);
    vec2 n=floor(q);
    float b=seedDot(n);
    vec2 spot=fract(q)-vec2(.12+.76*seedDot(n+3.14),.12+.76*seedDot(n-5.34));
    float blur=max(.018,min(.6,length(fwidth(q))));
    float width=.018+.024*b;
    float dust=(1.-smoothstep(width*.38,width+blur,length(spot)))*min(1.,width/blur);
    return dust*smoothstep(.48,.91,b)*(.53+.38*cos(time*.53+53.*b));
  }
  void main(){
    if(P.y<captureFloor)discard;
    float t=U.x;
    vec3 loss=col;
    vec2 delta=P.xz-vec2(-143.937,-25.524);
    float h=P.y-1.19,dis=length(delta);
    vec3 V=normalize(cameraPosition-P),N=normalize(toolNormal);
    if(dot(V,N)<0.)N=-N;
    float theta=atan(delta.y,delta.x);
    float w=pow(sat(1.-dot(V,N)),3.);
    float act=cos(time*.073+.41),chorus=smoothstep(-.69,.73,act);
    float dotLight=max(0.,dot(N,normalize(vec3(.47,.82,-.13))));
    float foot=1.-smoothstep(.792,.874,dis);
    if(t<.5){
       // 柔らかい壁と足元の反射。灯具の真下では白く、ポケットでは暗くなる。
       float pos=mod(dot(P.xz,vec2(.82,-.68)),1.338);
       float a=exp(-12.*(pos-.719)*(pos-.719))*(.2+.8*sin(1.1*h+.82));
       float sunken=exp(-.35*pow(abs(P.x+142.),2.)-.091*pow(abs(P.z+8.),2.));
       float shop=smoothstep(-4.5,4.,P.z)*smoothstep(-139.,-136.,P.x)*sat(.7+.31*sin(P.z*2.59));
       float bells=(1.-smoothstep(-146.,-144.,P.x))*smoothstep(-18.2,-13.,P.z);
       loss=col*(.548+.183*a+.232*dotLight+.255*w+.642*sunken+1.38*bells+2.41*shop);
       float exitWall=exp(-2.31*pow(abs(P.x+137.024),2.)-1.02*pow(abs(P.z+18.56),2.))
        +exp(-1.93*pow(abs(P.x+138.5),2.)-.9*pow(abs(P.z+18.31),2.));
       float low=1.-smoothstep(.25,3.6,h);
       loss+=exitWall*vec3(.218,.166,.12)*low*(.24+.38*dotLight+.29*abs(N.y));
       float storeLight=smoothstep(-5.7,4.28,P.z)*smoothstep(-138.68,-136.8,P.x);
       loss+=vec3(.124,.079,.052)*storeLight*(.7+.3*cos(P.z*2.36))*(.449+.551*abs(N.y));
       loss+=vec3(.12,.108,.087)*exp(-.234*dot(P.xz-vec2(-138.,3.5),P.xz-vec2(-138.,3.5)))*(.42+.58*abs(N.y));
    }else if(t<1.5){
       vec2 n=vec2(theta*8.13,h);
       float beams=pow(max(0.,cos(theta*8.+time*.111)),14.)*(.041+.291*chorus);
       float fine=sparks(n,5.4)+.673*sparks(n+vec2(1.,2.17),9.61);
       float glow=pow(sat(h*.093),7.);
       loss=col*(.441+.52*glow+beams)+vec3(.549,.66,.87)*fine*(.57+.39*chorus);
       loss+=vec3(.034,.052,.113)*glow*chorus+vec3(.022,.018,.039)*glow;
    }else if(t<2.5){
       // 暗転時も客席と入口の足元の色をわずかに残す。
       float shadow=1.-.91*exp(-5.*dot(delta-vec2(.19,-.062),delta-vec2(.19,-.062)));
       float lamp=.514+.406*chorus;
       float edge=exp(-3.4*abs(dis-6.29));
       float seat=exp(-5.31*pow(abs(length(delta*vec2(1.,.889))-5.144),2.));
       loss=col*(.708+lamp*.99+.84*edge-.51*seat)+vec3(.863,.764,.525)*(.432*foot+.077*exp(-dis*.911))*shadow*lamp;
    }else if(t<3.5){
       loss=col*(.462+dotLight*.245+w*.326+.56*sat(N.y)+.71*chorus);
    }else if(t<4.5){
       vec3 beam=normalize(vec3(.244,.997,-.129));
       float cone=sat(.312+.748*dot(N,beam))+.184*pow(sat(1.-abs(dot(V,N))),2.2);
       float base=1.-.68*exp(-4.15*h);
       loss=col*mix(vec3(.68,.596,.427),vec3(1.03,1.001,.913),chorus)*cone*base;
       loss+=vec3(.282,.183,.089)*smoothstep(.742,.996,seedDot(floor(P.xy*106.)+floor(P.z*87.)))*cone*length(col);
    }else if(t<5.5){
       vec3 R=reflect(-V,N);
       float luster=pow(sat(.486-.572*R.y),6.);
       float pearls=sat(.475+.435*N.y+.095*N.z);
       loss=col*(.272+.41*pearls+.323*luster+w*.54);
    }else if(t<6.5){
       loss=col;
    }else if(t<7.5){
       float over=1.-smoothstep(.16,3.4,abs(P.y-2.79));
       loss=col*(.739+.58*over+.29*sat(N.y)+.46*w);
    }else if(t<9.5){
       // 通路側の風景映像
       vec2 st=vec2(fract(U.x),U.y);
       float horizontal=.023*sin(.07*time);
       vec2 pan=vec2(.053+.89*st.x+horizontal,.003+.16*st.y);
       pan.x+=.0047*sin(178.*st.y+2.07*time)*(1.-smoothstep(.144,.197,st.y));
       vec3 frame=texture2D(exposureSheet,pan).rgb;
       loss=frame*frame*.965+vec3(.012,.012,.023);
    }else{
       float j=floor(t)-10.;
       vec2 st=vec2(fract(U.x),U.y);
       float shine=smoothstep(.113,.781,cos(time*.53+j*1.467));
       vec2 stepUV=vec2(.25,-.416666667);
       vec2 anchor=vec2(.25*mod(j,4.),1.-.416666667*floor(j*.25));
       float sway=dot(V,normalize(cross(N,vec3(.0,1.,.0))+vec3(.0001)));
       vec2 tilt=vec2(-sway,V.y)*.078;
       vec2 a=vec2(st.x,1.-st.y);
       vec3 etch=texture2D(exposureSheet,anchor+a*stepUV).rgb;
       vec2 b=clamp((a-.5)*.878+.5+tilt,.006,.992);
       vec3 echo=texture2D(exposureSheet,anchor+b*stepUV).rgb;
       float mask=1.;
       if(j>5.5&&j<6.5){
          float bloom=smoothstep(-.92,.674,sin(time*.32));
          mask=1.-smoothstep(.378+bloom*.487,.483+bloom*.557,st.y);
       }
       float glare=pow(sat(1.-abs(dot(N,V))),6.);
       float growth=1.03-.25*shine*sat(1.-abs(st.y-.5)*1.6);
       vec3 bkg=vec3(.0098,.01,.013)+.015*vec3(.67,.89,1.)*w;
       vec3 tint=mix(vec3(.881,.94,1.),vec3(1.,.973,.912),.47+.27*cos(time*.21+.14*j));
       loss=bkg+(etch*(.853+.111*shine)+echo*.254)*growth*mask*tint;
       loss+=vec3(.108,.124,.133)*glare+.069*exp(-13.*(1.-st.y))*vec3(.978,.97,.95);
    }
    gl_FragColor=vec4(haze(loss,P),1.);
  }`
 })
 mat.onBeforeRender=()=>{
  if(!ink){ink=dioramas();plate.image=ink;plate.needsUpdate=true}
 }
 mat.addEventListener('dispose',()=>plate.dispose())
 return mat
}

function furniture(b){
 const {quad,box}=b
 const at=([x,z],h)=>[x,F+h,z]
 const vertical=(p,q,h,k,c,t)=>quad(at(p,h),at(q,h),at(q,k),at(p,k),c,t)
 const pipe=(p,q,r,c,type,n=7,rEnd=r)=>{
  const ray=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
  const e=new T.Vector3().crossVectors(ray,Math.abs(ray.y)>.99?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const f=new T.Vector3().crossVectors(ray,e)
  const end=(h,i,R)=>new T.Vector3(...h).addScaledVector(e,R*Math.cos(tau*i/n)).addScaledVector(f,R*Math.sin(tau*i/n)).toArray()
  for(let i=0;i<n;i++)quad(end(p,i,r),end(p,i+1,r),end(q,i+1,rEnd),end(q,i,rEnd),c,type)
 }
 function lathe(p,levels,col,t,div=16,fold=0){
  const xy=(i,l)=>{
   const a=tau*i/div,j=1+fold*Math.sin(9*a)
   return [p[0]+l[1]*j*Math.cos(a)+(l[3]||0),p[1]+l[0],p[2]+(l[2]??l[1])*j*Math.sin(a)+(l[4]||0)]
  }
  for(let i=0;i<div;i++)for(let j=1;j<levels.length;j++)
   quad(xy(i,levels[j-1]),xy(i+1,levels[j-1]),xy(i+1,levels[j]),xy(i,levels[j]),col,t)
 }
 const slab=(route,h,color,t)=>{
  const path=route.map(([x,z])=>new T.Vector2(x,z))
  for(const [i,j,k]of T.ShapeUtils.triangulateShape(path,[]))
   quad(at(route[i],h),at(route[j],h),at(route[k],h),at(route[i],h),color,t)
 }
 function guide(route,i){
   const [x,z]=route[i],[a,k]=route[(i+1)%route.length],d=Math.hypot(a-x,k-z),u=(a-x)/d,v=(k-z)/d,sign=route===alley?-1:1
   return {d,point:(s,y,n=0)=>[x+u*s-v*n*sign,y+F,z+v*s+u*n*sign]}
 }
 const panel=(route,i,pos,length,y,h,index,sep=.042)=>{
   const {point:p,d}=guide(route,i),x=pos*d-length*.5
   const uv=index+10,dark=[.016,.013,.014]
   box(p,x-.045,x+length+.045,y-.066,y+h+.065,.003,.031,dark,3)
   const a=x,r=x+length
   const l=uv+.005,b=uv+.995,q=.006,z=.994
   const m=route===alley?b:l,n=route===alley?l:b
   quad(p(a,y,sep),p(r,y,sep),p(r,y+h,sep),p(a,y+h,sep),dark,[m,q,n,q,n,z,m,z])
   if(index!==-2){
    for(let j=0;j<8;j++){
     const depth=sep-.003+.008*j
     for(const f of [x,r]){
      const b=f+(f===x?.004:-.004)
      box(p,b,b+.003,y,y+h,depth,depth+.003,[.126,.131,.12],6)
     }
    }
   }
 }
 return {lathe,vertical,pipe,slab,at,guide,panel}
}
function gallery(b){
 const {lathe,vertical,pipe,slab,guide,panel}=furniture(b)
 const silk=[.012,.012,.015],shadow=[.01,.008,.009],red=[.111,.032,.048]
 const lintel=[.062,.048,.043],glow=[.663,.802,.798],black=[.009,.009,.013]
 for(const path of [alley,home]){
  const first=path===alley
  slab(path,.0006,first?[.032,.031,.036]:[.045,.046,.049],0)
  slab(path,3.608,shadow,0)
  for(let i=0;i<path.length;i++){
   const pre=first&&i>=10&&i<=17
   const back=!first&&i>=4&&i<=8
   const {d,point:p}=guide(path,i)
   if(openEdge(path,i)){
     if(i!==0||!first)vertical(path[i],path[(i+1)%path.length],2.348,3.61,silk,0)
     continue
   }
   const color=pre?red:back?[.044,.042,.046]:silk
   vertical(path[i],path[(i+1)%path.length],-.006,3.61,color,0)
   if(pre){
    for(let t=.14;t<d-.061;t+=.347){
     const a=p(t,.006,.032),q=p(t+.061,3.49,.012)
     pipe(a,q,.035,lintel,3,5)
    }
   }else if(first&&i!==22&&i!==20){
    for(let t=.12;t<d-.029;t+=.316)b.box(p,t,t+.036,.01,3.473,.001,.019,black,3)
   }
   b.box(p,0,d,.001,.086,.001,.024,back?[.049,.041,.04]:shadow,0)
  }
 }
 // クリスタルのように見える太陽、波と雲、森の幹、芽吹き。入口から順に七面。
 panel(alley,20,.493,1.036,.211,2.202,0)
 panel(alley,3,.526,1.268,.215,2.217,2)
 panel(alley,4,.481,1.251,.209,2.187,1)
 panel(alley,19,.32,1.625,.132,2.406,3)
 panel(alley,6,.267,1.819,.154,2.36,4)
 panel(alley,18,.44,1.704,.128,2.442,5)
 panel(alley,7,.508,1.255,.212,2.251,6)
 // 出口の映像面。直後の物販通路は天井に線状灯が連続する。
 panel(home,10,.51,7.082,.447,1.932,-2)
 const level=(x,y,z)=>[x,F+y,z]
 for(let j=0;j<8;j++){
  const z=3.48-j*2.66
  const x=-136.5-.068*j
  b.box(level,x-.406,x+.406,2.607,2.661,z,z+.145,black,0)
  b.box(level,x-.36,x+.36,2.591,2.615,z+.036,z+.105,j<2?[1.1,.957,.785]:[.104,.116,.12],6)
 }
 // 終演後に曲がる暗幕と、足元から奥壁へ向かう二灯。
 for(const x of [-138.159,-136.912]){
   const p=[x,F+3.495,-18.297]
   lathe(p,[[-.239,.074],[0,.084]],black,3,12)
   lathe(p,[[-.243,.061],[-.24,0]],[1.35,1.21,.934],6,12)
 }
 const {point:curtain,d:length}=guide(home,1)
 for(let i=0;i<72;i++){
   const p=i/72*length,l=(i+1)/72*length
   const depth=x=>.019+.013*Math.cos(x*22)+.009*Math.cos(x*14)
   b.quad(curtain(p,0,depth(p)),curtain(l,0,depth(l)),curtain(l,3.584,depth(l)),curtain(p,3.584,depth(p)),[.074,.058,.048],0)
 }
 // 天井の白い釣鐘。下端は開き、多数の透明な小鈴が中から下がる。
 let step=591
 const r=()=>((step=(Math.imul(step,1664525)+1013904223)>>>0)/4294967296)
 const chalk=[.884,.864,.815],al=[.386,.403,.437]
 for(const [x,z,R,drop]of [[-146.93,-10.419,.883,1.09],[-148.468,-11.81,.794,1.18],[-146.681,-12.535,.957,1.33],[-148.46,-14.18,.977,1.26],[-146.545,-14.747,.747,1.101],[-146.696,-16.238,.643,1.047]]){
  const base=F+3.59-drop
  const body=[x,base,z]
  lathe(body,[[0,R],[.087*drop,.96*R],[.41*drop,.655*R],[.71*drop,.467*R],[.96*drop,.381*R],[drop,.38*R],[drop,0]],chalk,5,34)
  lathe(body,[[-.012,R],[.012,R+.004],[.042,R-.01]],al,5,38)
  for(let i=0;i<22;i++){
   const a=tau*i/22,radius=R*(.11+.354*r()),p=x+radius*Math.cos(a),q=z+radius*Math.sin(a)
   const h=base+(r()*.457-.088)*drop,head=base+drop*.821
   pipe([p,h+.082,q],[p,head,q],.0044,al,5,3)
   lathe([p,h,q],[[0,.047],[.039,.052],[.116,.035],[.137,.02],[.14,0]],[.94,.932,.902],6,8)
  }
 }
 // 入口と出口の短い曲がり。暗幕越しに客席へ。
 for(const [p,q]of [[rim(3),rim(6)],[rim(-8),rim(-11)]]){
  const a=(p[0]+q[0])*.5,c=(p[1]+q[1])*.5
  b.box(level,a-.115,a+.115,2.404,2.523,c-.094,c+.094,glow,6)
 }
}

function audience(b){
 const {lathe,at,slab,vertical}=furniture(b)
 const black=[.013,.012,.017],wall=[.0095,.011,.018],seat=[.019,.018,.022],cloth=[.014,.013,.018]
 slab(dome,0,[.056,.055,.061],2)
 const arc=(i,u,v,h)=>at(oval(tau*i/80,u,v),h)
 const rows=[[3.75,7.19,8.03],[6.83,7.09,7.61],[9.37,6.38,6.816],[11.21,4.7,5.1],[12.37,2.05,2.565],[12.48,.01,.01]]
 for(let i=0;i<80;i++){
   const start=openEdge(dome,i)?2.347:0
   vertical(dome[i],dome[(i+1)%80],start,3.75,wall,1)
   for(let j=1;j<rows.length;j++){
    const [h,r,s]=rows[j-1],[k,u,v]=rows[j]
    b.quad(arc(i,r,s,h),arc(i+1,r,s,h),arc(i+1,u,v,k),arc(i,u,v,k),wall,1)
   }
 }
 // 一人ずつの黒いスツール。前後の二重楕円に入退場の切れ目がある。
 for(const [x,z]of seats){
  const p=[x,F,z]
  lathe(p,[[.007,.221],[.357,.18],[.413,.184],[.437,.171],[.439,.002]],seat,3,12)
  lathe(p,[[.006,.225],[.033,.228]],black,3,12)
 }
 const axis=[X,F,Z]
 lathe(axis,[[.002,1.04],[.022,1.04],[.032,.957],[.032,.004]],[.23,.245,.24],2,56)
 for(const i of [4,12,19,31,41,58,66,70]){
  const lamp=arc(i,3.82,4.12,10.956)
  lathe(lamp,[[0,.096],[.305,.115]],cloth,3,9)
  lathe(lamp,[[-.001,.104],[0,0]],[.581,.69,.932],6,10)
 }
}
// 円い小舞台の衣装は特定の出演者の顔を使わず、会期資料に写る白い刺繍、エプロン、冠を立体化。
function dress(b){
 const {lathe,pipe}=furniture(b)
 const ivory=[.98,.91,.748],trim=[.716,.536,.31],shadow=[.157,.124,.088],linen=[.97,.873,.664],rose=[.59,.321,.21],gold=[.95,.742,.436]
 const foot=[0,0,0]
 for(const s of [-1,1])lathe([s*.08,0,.051],[[0,.06,.115],[.049,.058,.109],[.122,.038,.052]],shadow,4,10)
 lathe(foot,[[.062,.285,.243],[.157,.316,.279],[.366,.279,.231],[.722,.228,.169],[.918,.144,.131]],linen,4,42,.065)
 for(let k=0;k<4;k++){
  const h=.098+.017*k
  lathe(foot,[[h,.317,.277],[h+.008,.319,.278]],k%2?trim:gold,4,42,.065)
 }
 for(let i=-9;i<=9;i++){
  const a=i*.074
  pipe([.305*Math.sin(a),.169,.29*Math.cos(a)],[.151*Math.sin(a),.916,.134*Math.cos(a)],.013,i%3===0?trim:ivory,4,5,.0071)
 }
 lathe(foot,[[.876,.159,.119],[1.006,.136,.109],[1.157,.174,.147],[1.288,.177,.129],[1.337,.091,.08]],ivory,4,24,.027)
 lathe(foot,[[.891,.158,.13],[.961,.154,.126]],shadow,4,25)
 for(const q of [1.22,1.25,1.28]){
  lathe(foot,[[q,.18,.151],[q+.01,.18,.152]],trim,4,21,.046)
 }
 lathe(foot,[[1.31,.06],[1.42,.047]],rose,4,12)
 lathe(foot,[[1.384,.043,.064,0,.028],[1.453,.087,.103,0,.015],[1.523,.096,.107],[1.592,.081,.089],[1.631,.001]],rose,4,18)
 lathe(foot,[[1.42,.09,.087,0,-.048],[1.541,.103,.097,0,-.047],[1.625,.046,.069,0,-.041]],shadow,4,14)
 lathe(foot,[[1.573,.111,.114],[1.611,.101,.118],[1.649,.059,.076],[1.673,.001]],gold,4,24)
 for(let i=0;i<=42;i++){
  const a=i/42*3.58-.22,r=.23+.014*Math.cos(i*2.4)
  const x=Math.cos(a)*r,y=1.505+.238*Math.sin(a)
  pipe([.085*Math.cos(a),1.508+.093*Math.sin(a),-.009],[x,y,-.081],.014,i%4?linen:gold,4,4,.018)
  pipe([x,y,-.082],[x,y,-.046],.018,i%3?ivory:gold,4,5,.002)
 }
 for(let i=0;i<18;i++){
  const a=(i-8.5)*.0096
  pipe([a,1.549,-.103],[a*1.61,.972+.046*Math.sin(i*2.73),-.174],.005,i%3?ivory:trim,4,3)
 }
}
function sleeves(b,side){
 const {pipe}=furniture(b),silk=[.985,.943,.856],gilt=[.673,.53,.364],skin=[.615,.399,.288]
 const root=[0,0,0],elbow=[.126*side,-.233,.112],fore=[.107*side,-.192,.211]
 const mid=(a,b,t)=>a.map((n,j)=>n+(b[j]-n)*t)
 function sections(a,b,rs){
  for(let j=1;j<rs.length;j++){
    const [s,r]=rs[j-1],[t,q]=rs[j]
    pipe(mid(a,b,s),mid(a,b,t),r,j%4===0?gilt:silk,4,15,q)
  }
 }
 sections(root,elbow,[[-.142,.036],[.087,.096],[.564,.111],[.889,.072],[.93,.075],[1.035,.066]])
 sections(elbow,fore,[[-.021,.061],[.185,.066],[.494,.073],[.791,.049],[.814,.048],[.91,.035],[1,.031]])
 pipe(fore,[fore[0],-.177,.293],.032,skin,4,9,.04)
 for(let i=0;i<5;i++){
  const x=fore[0]+side*(i-2)*.013
  pipe([x,-.177,.278],[x+side*(i-2)*.006,-.148+.017*Math.sin(.64*i),.341+.016*Math.sin(i*.76)],.0089,skin,4,5,.005)
 }
}
function cones(b){
 const {pipe}=furniture(b)
 for(const [j,power]of [[4,1],[19,1],[41,1.15],[58,.934]]){
  const point=oval(j*tau/80,3.82,4.12)
  pipe([point[0],F+10.922,point[1]],[X,F+.049,Z],.043,[.092*power,.109*power,.148*power],1,18,1.276)
 }
 for(let i=0;i<19;i++){
  const [x,z]=oval(i*tau/19,6.82,7.59)
  const [x1,z1]=oval(i*tau/19+2.61+.23*Math.cos(i*13.91),6.47,6.8)
  pipe([x,F+5.23+.617*Math.sin(i),z],[x1,F+1.78+3.13*Math.abs(Math.cos(i*8.21)),z1],.011,[.218,.343,.746],i+3,4,.017)
 }
}
function lights(light){
 return new T.ShaderMaterial({
  vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:light.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true,
  fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 V=normalize(cameraPosition-P);
    float fall=pow(abs(dot(normalize(toolNormal),V)),1.34);
    float verse=smoothstep(-.15,.86,sin(time*.108));
    float beam=U.x<2.?.067+.649*pow(1.-U.y,2.44)+.17*(1.-verse):verse*pow(sat(.52+.48*sin(U.x*1.94+time*.93)),2.)*.73;
    gl_FragColor=vec4(col,beam*fall);
   }`
 })
}
export function buildAuditorium(meshes,base,light,parts){
 let passages,hall,figure,left,right,shafts,shared
 const show=(build,mat,name,...args)=>{
   const b=parts()
   build(b,...args)
   const object=b.finish(mat,'S16 '+name)
   object.userData.group=67
   attachDetail(base,object)
   return object
 }
 meshes.hungaryVisit=p=>{
   const local=p.x> -155&&p.x< -130&&p.z> -39&&p.z<9&&p.y<5.8
   const front=local&&p.z> -33.92&&p.z<8.35
   const back=local&&p.z< -6.87
   if(front&&!passages)passages=show(gallery,shared??=finishSurface(light),'ガラス調の七点、鈴の間、出口')
   if(passages)passages.visible=front
   if(back&&!hall){
    const mat=shared??=finishSurface(light)
    hall=show(audience,mat,'二重楕円の客席と小舞台')
    figure=show(dress,mat,'民謡の白い衣装')
    left=show(sleeves,mat,'袖・左',-1)
    right=show(sleeves,mat,'袖・右',1)
    shafts=show(cones,lights(light),'光柱と交差する光')
   }
   if(!hall)return
   hall.visible=figure.visible=left.visible=right.visible=shafts.visible=back
   if(!back)return
   const t=light.uniforms.time.value
   const a=.063*t+.16*Math.sin(.107*t)
   figure.position.set(X,F+.036,Z)
   figure.rotation.y=a
   const lifting=.5+.5*Math.sin(.343*t+.23*Math.sin(.55*t))
   for(const [side,part]of [[-1,left],[1,right]]){
    part.position.set(X+side*.157*Math.cos(a),F+1.292,Z-side*.157*Math.sin(a))
    part.rotation.order='YXZ'
    part.rotation.set(-.219-.359*lifting,a,side*(.069+.935*lifting+.084*Math.cos(.63*t+side)))
   }
 }
}
