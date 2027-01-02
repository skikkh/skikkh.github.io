import{outline,record,sheet}from"./piece-BGZQROOH.js";var X0=486.6;var Z0=3.65;var CU=.02618;var CV=.99966;var toWorld=(u,v)=>[X0-CU*u-CV*v,Z0+CV*u-CU*v];var toPlan=(x,z)=>{const a=x-X0,b=z-Z0;return[CV*b-CU*a,-CV*a-CU*b]};var north=(a,d=0)=>toPlan(504-.851*a+.525*d,-8.69+.525*a+.851*d);var vestibule=[north(3.1,.3),[-7.52,-17.07],[-6.35,-15.44],[-9.139,-13.72],north(4.95,.3)];var pond=[[-9.139,-13.589],[-2.781,-17.43],[2.539,-9.087],[-3.819,-5.155]];var forest=[[-4.792,-21.154],[3.317,-26.214],[10.453,-26.214],[10.453,-23.684],[14.151,-23.684],[18.433,-19.402],[22.715,-19.402],[22.715,-11.811],[19.601,-11.811],[19.601,-10.449],[13.438,-10.449],[11.816,-12.85],[8.442,-12.85],[2.76,-9.35],[-2.56,-17.57]];var sky={u:31.706,v:-13.927,a:8.45,b:7.56,n:2.95};function skyPoint(t,inset=0){const c=Math.cos(t),s=Math.sin(t),e=2/sky.n;return[sky.u+Math.sign(c)*Math.abs(c)**e*(sky.a-inset),sky.v+Math.sign(s)*Math.abs(s)**e*(sky.b-inset)]}var link=[[30.175,-6.6],[33.224,-6.6],[33.224,-4.8],[30.175,-4.8]];var epilogue=[[23.947,-4.935],[39.712,-4.9],[36.9,-.76],[26.69,-.76],[22.95,-4.35]];var earth=[[.333,-7.55],[8.55,-12.61],[11.69,-12.61],[13.31,-10.21],[18.303,-10.21],[18.303,-5.83],[13.68,-5.83],[8.753,.1],[.333,.1]];var recess=[[10.898,-1.211],[14.26,-5.05],[22.03,-5.05],[25.255,-1.302]];var along=([a,b],[c,d],s,r=0)=>{const l=Math.hypot(c-a,d-b),x=(c-a)/l,y=(d-b)/l;return[a+x*s-y*r,b+y*s+x*r]};var door=(line,s0,s1,back,front)=>{const m=(s0+s1)/2;return{from:along(...line,m,-back),to:along(...line,m,front),half:(s1-s0)/2,line,s0,s1}};var doors={entry:{from:north(3.76,-1.2),to:north(3.76,1.35),half:.38},pond:door([pond[0],pond[1]],.9,2.4,.75,.75),forest:door([pond[1],pond[2]],6.95,8.4,.75,.85),sky:{from:[22.2,-15.607],to:[24.3,-15.607],half:1.005},exit:{from:[31.68,-7.3],to:[31.68,-5.2],half:.86},link:{from:[31.7,-5.4],to:[31.7,-4.1],half:1.3},leave:door([epilogue[4],epilogue[3]],.6,2.2,.95,.8),enter:{from:[16.52,-4.3],to:[16.52,-6.8],half:1},out:door([[13.68,-5.83],[8.753,.1]],1.79,3.8,1.4,.8)};var round=[];var boxes=[];var seen=new Set;function solid(key,list){if(seen.has(key))return;seen.add(key);for(const o of list)(o.length===3?round:boxes).push(o)}function inside(p,u,v){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>v!==d>v&&u<a+(v-b)*(c-a)/(d-b))hit=!hit}return hit}function edge(p,u,v){let best=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[j],x=p[i][0]-a,y=p[i][1]-b;const t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)));best=Math.min(best,Math.hypot(u-a-x*t,v-b-y*t))}return best}var body=.26;var rooms=[vestibule,pond,forest,epilogue,earth];var inSky=(u,v,r)=>Math.abs((u-sky.u)/(sky.a-r))**sky.n+Math.abs((v-sky.v)/(sky.b-r))**sky.n<1;function pass(d,u,v){const x=d.to[0]-d.from[0],y=d.to[1]-d.from[1],l=Math.hypot(x,y);const s=((u-d.from[0])*x+(v-d.from[1])*y)/l,t=((v-d.from[1])*x-(u-d.from[0])*y)/l;return s>=0&&s<=l&&Math.abs(t)<=d.half-body}function blockedByExhibit(u,v,r=body){for(const[a,b,c]of round)if((u-a)**2+(v-b)**2<(c+r)**2)return true;for(const[a,b,t,l,w]of boxes){const x=u-a,y=v-b,c=Math.cos(t),s=Math.sin(t);if(Math.abs(x*c+y*s)<l+r&&Math.abs(y*c-x*s)<w+r)return true}return false}var shell=[north(0,-.2),north(20.91,-.2),[9.387,.5],[14.26,-5.05],[22.03,-5.05],[26.74,.4],[36.47,.37],[41.3,-4.6],[41,-22.4],[19,-22.6],[18.2,-27.3],[3.1,-26.9]];var porch=[north(.3,-.05),north(20,-.05),north(16.6,-7.4),north(.6,-7.4)];var forecourt=[[10.898,-1.211],[14.26,-5.05],[22.03,-5.05],[25.255,-1.302],[25.9,.2],[10,.2]];function roomAt(u,v){if(u<-14||u>42||v<-28||v>3)return"";if(inside(earth,u,v))return"earth";if(inside(epilogue,u,v)||inside(link,u,v))return"epilogue";if(inSky(u,v,0))return"sky";if(inside(forest,u,v))return u>12?"valley":"forest";if(inside(pond,u,v))return"pond";if(inside(vestibule,u,v))return"vestibule";return""}function levelAt(u,v){if(u<-20||u>42||v<-28||v>3)return;let open=false;for(const p of rooms)if(inside(p,u,v)&&edge(p,u,v)>=body){open=true;break}if(!open&&inSky(u,v,body))open=true;if(!open&&inside(link,u,v)&&u>30.175+body&&u<33.224-body)open=true;if(!open){for(const k in doors)if(pass(doors[k],u,v)){open=true;break}}if(open)return blockedByExhibit(u,v)?false:0;if(inside(forecourt,u,v)&&edge(recess,u,v)>=0){for(let i=0;i<3;i++)if(edge([recess[i],recess[i+1]],u,v)<body)return false;return 0}if(inside(shell,u,v))return false;if(inside(porch,u,v))return 0}import*as T4 from"./lib/three.module.min.js";import*as T2 from"./lib/three.module.min.js";import*as T from"./lib/three.module.min.js";var SOFFIT=7.38;var ROOF=8.61;var PITCH=.3465;var downlights=[[5.47,4.41],[8.14,4.41],[3.94,3.45],[6.82,3],[9.68,2.75],[10.93,3.57],[8.37,1.49],[2.9,2.09],[6.09,1.78],[9.71,.75],[12.53,1.87],[1.36,2.61],[1.55,5.35],[4.35,5.95],[7.2,5.75],[10.2,5.35]];var northPoint=(a,h,d=0)=>[504-.851*a-.525*d,h,-8.69+.525*a-.851*d];var HIGH=14.55;var CORNER=21.03;var plan=(a,d=0)=>{const[x,,z]=northPoint(a,0,d);return[x,z]};var westWall=[plan(CORNER,.012),[485.84,13.02],[487.525,14.576]];var eastSheet=[[513.624,7.389],plan(-.05,.004)];var eave={A:[0,8.25],B:[13.65,6.7],C:[16.79,-.13],D:[-.05,0]};var mouth=[[2.94,-.03],[3.22,4.75],[4.54,2.07],[4.69,-.03]];var columns=[[499.32,-14.3],[492.34,-7.83]];var capturing={value:0};var columnCut=`
  if(nomoCapture>.5&&P.y<7.37&&(length(P.xz-vec2(499.32,-14.3))<.26||length(P.xz-vec2(492.34,-7.83))<.26))discard;`;var eaveCut=`
  {vec2 v=P.xz-vec2(504.,-8.69);float a=dot(v,vec2(-.851,.525)),d=dot(v,vec2(-.525,-.851));
  if(P.y>4.&&P.y<8.6&&a>-.05&&d>-.1&&d<8.23-.11355*a&&a<13.63+(6.7-d)*.4597)discard;}`;var RIB=.026;var RISE=.022;var PANE=0;var PLAIN=1;var CEILING=2;var PAINT=3;var DARK=4;var FOLD=5;var TRIM=6;var steel=[.55,.55,.55];var white=[.83,.815,.78];var black=[.012,.012,.014];var silver=[.675,.682,.71];function builder(){const P=[],N=[],L=[],F=[],C=[],U=[],J=[];function face(points,normal,leaves,kind,color=steel,size=[.17,0],fold=null){const j=P.length/3,[a,b,c]=points,e=[0,1,2].map(k=>b[k]-a[k]),f=[0,1,2].map(k=>c[k]-a[k]);if((e[1]*f[2]-e[2]*f[1])*normal[0]+(e[2]*f[0]-e[0]*f[2])*normal[1]+(e[0]*f[1]-e[1]*f[0])*normal[2]<0){points=[...points].reverse();leaves=leaves&&[...leaves].reverse()}points.forEach((p,i)=>{P.push(...p);N.push(...normal);C.push(...color);U.push(...size);const[s,t,id]=leaves?.[i]||[0,0,0];L.push(s,t,id,kind);F.push(...fold||[0,0,0])});J.push(j,j+1,j+2);if(points.length===4)J.push(j,j+2,j+3)}function wall(A,B,{h0=-.03,h1,start=0,id=0,holes=[],lift=0,base=true,ends=[true,true]}={}){const l=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/l,z=(B[1]-A[1])/l,n=[-z,0,x];const at=(s,h,d=0)=>[A[0]+x*s+n[0]*(d+lift),h,A[1]+z*s+n[2]*(d+lift)];const[t0,t1]=Array.isArray(h1)?h1:[h1,h1],top=s=>t0+(t1-t0)*s/l;const hole=s=>holes.find(q=>s>q.from&&s<q.to);const seams=[0];for(let s=start;s<l-.02;s+=PITCH)if(s>.02)seams.push(s);seams.push(l);const rib=(s,w=RIB)=>{const q=hole(s),low=q?q.top(s):h0,high=top(s);if(high-low<.05)return;const a=s-w/2,b=s+w/2,fold=n.map(v=>v*(RISE+.012));face([at(a,low,RISE),at(b,low,RISE),at(b,high,RISE),at(a,high,RISE)],n,null,PLAIN,steel,[.013,0],fold);face([at(a,low),at(a,low,RISE),at(a,high,RISE),at(a,high)],[-x,0,-z],null,PLAIN,steel,[.013,1],fold);face([at(b,low,RISE),at(b,low),at(b,high),at(b,high,RISE)],[x,0,z],null,PLAIN,steel,[.013,1],fold)};for(let k=1;k<seams.length;k++){const s0=seams[k-1],s1=seams[k],c=(s0+s1)/2,half=(s1-s0)/2;const cuts=[s0,s1];for(const q of holes)for(const s of q.breaks)if(s>s0+.001&&s<s1-.001)cuts.push(s);cuts.sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],q=hole((a+b)/2),la=q?q.top(a):h0,lb=q?q.top(b):h0;face([at(a,la),at(b,lb),at(b,top(b)),at(a,top(a))],n,[[a-c,la,id+k],[b-c,lb,id+k],[b-c,top(b),id+k],[a-c,top(a),id+k]],PANE,steel,[half,0])}if(k<seams.length-1)rib(s1)}if(ends[0])rib(RIB/2);if(ends[1])rib(l-RIB/2);if(base){let last=0;const runs=[];for(const q of[...holes].sort((a,b)=>a.from-b.from)){runs.push([last,q.from]);last=q.to}runs.push([last,l]);for(const[a,b]of runs)if(b-a>.02){face([at(a,h0,RISE+.006),at(b,h0,RISE+.006),at(b,.034,RISE+.006),at(a,.034,RISE+.006)],n,null,PLAIN,steel,[1,2]);face([at(a,.034,RISE+.006),at(b,.034,RISE+.006),at(b,.034),at(a,.034)],[0,1,0],null,PLAIN,steel,[1,2])}}return{l,n,at}}function strip(points,normal,kind,color,size=[1,2]){face(points,normal,null,kind,color,size)}return{face,wall,strip,data:{P,N,L,F,C,U,J}}}function finish(b,light,probe,name){const{P,N,L,F,C,U,J}=b.data,g=new T.BufferGeometry;for(const[key,list,n]of[["position",P,3],["normal",N,3],["leaf4",L,4],["fold3",F,3],["color",C,3],["uv",U,2]])g.setAttribute(key,new T.Float32BufferAttribute(list,n));g.setIndex(J);const mesh=new T.Mesh(g,mirrorMaterial(light,probe));mesh.name="ノモの国 "+name;mesh.userData.group=46;mesh.onBeforeRender=(renderer,scene2,camera)=>probe.touch(renderer,scene2,camera);return mesh}var dents=`
 vec4 nomoRand(vec2 c){
  vec4 q=fract(vec4(c.xyxy)*vec4(.1031,.1030,.0973,.1099));
  q+=dot(q,q.wzxy+33.33);
  return fract((q.xxyz+q.yzzw)*q.zywx);
 }
 vec2 nomoSlope(vec2 q,float id,float w,float roof,float px,out float bend){
  float x=clamp(q.x/w,-1.,1.),hold=1.-x*x;
  float row=roof>.5?.43:.352;
  // 隣同士の段は大きくうねりながらほぼそろう。
  float wave=.052*sin(id*.41+.6)+.043*sin(id*.173+2.1)+.02*sin(id*1.07);
  float j0=floor((q.y-wave)/row);
  vec4 own=nomoRand(vec2(id*1.7+3.,41.));
  vec2 g=vec2(.02*(own.x-.5),.018*(own.y-.5)+.013*sin(q.y*1.9+6.3*own.z));
  g.x+=x*(.021+.016*own.w);
  g.y+=hold*.038*sin(6.283185*(q.y-wave)/row);
  bend=.55;
  for(int k=-1;k<=1;k++){
   float j=j0+float(k);
   vec4 r=nomoRand(vec2(id+7.,j+61.)),s=nomoRand(vec2(j+131.,id+17.));
   float centre=(j+.5)*row+wave+(r.x-.5)*mix(.085,.19,roof);
   float tilt=(r.y-.5)*mix(.052,.19,roof)+(s.w>.86?(s.z-.5)*.17:0.);
   float bow=(r.z-.5)*mix(.045,.1,roof);
   float tall=mix(.079,.092,roof)+.047*r.w,deep=(mix(.0098,.0125,roof)+.0118*s.x)*step(.05,s.y);
   float y=q.y-centre-tilt*x-bow*(x*x-.35),L=tall*hold+.0035;
   float e=abs(y)/L;
   if(e<1.){
    float c=1.-e,side=y/sqrt(y*y+1.e-5+px*px*.2);
    g.y+=2.*deep*hold*c*side/L;
    float dc=side*(tilt+2.*bow*x)/L-abs(y)*2.*x*tall/(L*L);
    g.x-=deep*(-2.*x*c*c+2.*hold*c*dc)/w;
    bend=2.9;
   }
   // 右寄りの折れ筋の中間に、小さな当たりが残る。
   if(s.y>.31){
    vec2 v=(q-vec2(w*(.55+.12*s.z),centre+row*(.47+.08*(r.w-.5))))/vec2(.043,.027+.017*s.x);
    float f=dot(v,v);
    if(f<1.){g+=v*(1.-f)*vec2(.0042/.043,.0049/.032)*2.;bend=2.9;}
   }
  }
  if(roof>.5){
   // 軒天は長手に寄れた皺が重なる。
   float a=q.y*7.3+own.z*19.+2.1*sin(q.y*2.7+x*1.3+own.w*9.);
   g+=vec2(.052*cos(a)*hold,.043*sin(a*.71+x*2.3)*hold);
  }
  return g;
 }
`;var warm="vec3(.926,.646,.349)";var scene=`
 uniform samplerCube nomoScene;
 uniform float nomoReady,nomoLobby,nomoCapture;
 uniform vec3 nomoWash;
 uniform vec3 nomoEye;
 uniform vec4 nomoVault;
 uniform vec2 nomoAxis;
 varying vec4 leaf;
 const vec3 nomoWarm=${warm};
 bool nomoEave(vec2 p){
  vec2 v=p-vec2(504.,-8.69);
  float a=dot(v,vec2(-.851,.525)),d=dot(v,vec2(-.525,-.851));
  return a>-.05&&d>0.&&d<8.25-.11355*a&&a<13.65+(6.7-d)*.4597;
 }
 float nomoColumn(vec3 p,vec3 r,vec2 c,float spread,float far){
  vec2 o=p.xz-c;
  float A=max(dot(r.xz,r.xz),1.e-5),q=-dot(o,r.xz)/A,y=p.y+r.y*q;
  if(q<=0.||q>far||y<0.||y>7.39)return 0.;
  float w=max(.003,spread*q*.5);
  return (1.-smoothstep(.159-w,.159+w,length(o+r.xz*q)))*min(1.,.2/w);
 }
 // 反射した視線が当たる位置を地面・軒天・円弧の順に求め、写し取った位置とのずれを補正する。
 vec3 nomoMirror(vec3 p,vec3 r,float lod,float on){
  float t=70.;
  bool under=false;
  if(r.y<-.0006)t=min(t,(p.y+.004)/-r.y);
  else if(r.y>.0006&&p.y<7.3+.07*on*nomoLobby){
   float q=(7.38-p.y)/r.y;
   if(nomoEave(p.xz+r.xz*q)){t=min(t,q);under=true;}
  }
  vec3 axis=vec3(nomoAxis.x,0.,nomoAxis.y),o=vec3(p.x-nomoVault.x,p.y-nomoVault.z,p.z-nomoVault.y);
  vec3 a=r-axis*dot(r,axis),b=o-axis*dot(o,axis);
  float A=dot(a,a),B=dot(a,b),D=B*B-A*(dot(b,b)-nomoVault.w*nomoVault.w);
  if(A>.0001&&D>0.){float q=(-B+sqrt(D))/A;if(q>.06&&q<t){t=q;under=false;}}
  vec3 X=p+r*t;
  bool shade=nomoEave(X.xz);
  // 写し取った画像が無い方向だけに使う舗装と軒天の色。実際の舗装の日向と日陰、夜の灯に合わせる。
  vec2 at=X.xz-vec2(504.,-8.69),bay=vec2(dot(at,vec2(-.851,.525))-6.9,dot(at,vec2(-.525,-.851))-3.4);
  float pool=exp(-dot(bay*bay,vec2(.021,.052)));
  vec3 floorTone=mix(shade?vec3(.092,.108,.136):vec3(.235,.226,.244),vec3(.012,.014,.026)+nomoLobby*nomoWarm*pool,on);
  vec3 open=r.y>-.012?atmosphere(normalize(vec3(r.x,max(r.y,.004),r.z))):floorTone;
  if(under)open=mix(vec3(.075,.082,.098),vec3(.01,.011,.018)+nomoLobby*nomoWarm*pool*.42,on);
  vec4 c=vec4(0.);
  if(nomoReady>.5)c=textureLod(nomoScene,X-nomoEye,lod);
  vec3 seen=c.rgb+(1.-clamp(c.a,0.,1.))*open;
  // 写し取りでは別の鏡は反射を休む。実画面では壁と軒天を経て届く投光を
  // 反射方向ごとに補う。膜と同じ60秒の色を使い、暗い中段と暖色の床を分ける。
  float lit=on*nomoLobby*(1.-nomoCapture);
  if(lit>0.&&p.z<18.){
   vec2 local=p.xz-vec2(504.,-8.69);
   float along=dot(local,vec2(-.851,.525)),outward=dot(local,vec2(-.525,-.851));
   if(outward>-.12&&along<21.1){
    // b36の青い時はシアン寄りの明部。b15の赤い時にも鋼管の白い反射が残る。
    float blue=max(0.,nomoWash.b-max(nomoWash.r,nomoWash.g));
    vec3 tintLight=.81*nomoWash+vec3(.115,.122,.132)+blue*vec3(-.062,.264,.02);
    float arc=smoothstep(.7,5.4,along)*(1.-smoothstep(13.7,20.8,along));
    float facingWall=dot(r.xz,vec2(.525,.851));
    // 壁から軒天を映す方向と、軒天から壁を映す方向。継ぎ目では同じ光が続く。
    float bounce=under?1.-smoothstep(.3,7.4,bay.y+3.4):0.;
    if(p.y>7.35&&r.y<0.)bounce=smoothstep(.06,.54,facingWall)*(1.-smoothstep(.3,7.4,outward));
    float band=1.-smoothstep(.028,.18,abs(r.y+.012));
    float relief=.5+.5*abs(dot(r.xz,vec2(-.851,.525)));
    float glimmer=.42+min(.92,max(seen.r,max(seen.g,seen.b))*2.4);
    seen+=lit*tintLight*arc*(bounce*(.48+.75*abs(r.y))+band*glimmer*(.46+.44*relief));
    // 低い視線の先で舗装に当たる時だけ、明るい敷居と床の照り返しを補う。
    if(X.y<.02&&r.y<-.01)seen+=lit*nomoWarm*pool*.32;
   }else if(p.z>12.2&&p.x<490.){
    // b27。西の折り返しから凹みの北扉へ続く暖色の映り込み。
    // 器具の位置は未確定。上部と接地部まで一様に光らせない。
    float reach=smoothstep(12.2,13.7,p.z)*(1.-smoothstep(15.5,17.8,p.z));
    float shoulder=smoothstep(.12,1.08,p.y)*(1.-smoothstep(2.48,3.72,p.y));
    float shine=1.-smoothstep(.036,.35,abs(r.y-.025));
    seen+=lit*reach*shoulder*(vec3(.22,.16,.095)+shine*vec3(.94,.718,.546));
   }
  }
  float spread=exp2(lod)/(nomoEdge*.6366);
  vec3 post=mix(vec3(.205,.218,.238),vec3(.018,.019,.03)+nomoLobby*vec3(.266,.212,.163),on);
  seen=mix(seen,post,nomoColumn(p,r,vec2(499.32,-14.3),spread,t));
  seen=mix(seen,post,nomoColumn(p,r,vec2(492.34,-7.83),spread,t));
  return seen;
 }
`;function mirrorMaterial(light,probe){const mat=light.material(0,null,[1,1,1],true);Object.assign(mat.uniforms,probe.uniforms);mat.uniforms.nomoCapture=capturing;mat.uniforms.nomoLobby={get value(){return light.closing?0:1}};mat.defines={...mat.defines,NOMO_TAPS:small()?2:4};mat.vertexShader="attribute vec4 leaf4;attribute vec3 fold3;varying vec4 leaf;\n"+mat.vertexShader.replace("U=uv;","U=uv;leaf=leaf4;").replace("P=world.xyz;","world.xyz-=fold3*smoothstep(15.,23.,distance(cameraPosition,world.xyz));\n  P=world.xyz;");const end="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);",main="void main(){",hook="vec3 base=tint*col;";mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
  if(leaf.w>4.5&&leaf.w<5.5){
   float w=max(fwidth(leaf.x),.0003),d=abs(fract(leaf.x/.117+.5)-.5)*.117,j=abs(fract((leaf.x-.011)/.702+.5)-.5)*.702;
   float dark=(1.-smoothstep(.006-.5*w,.006+.5*w+.0004,d))*min(1.,.012/w);
   float lap=(1.-smoothstep(.005-.5*w,.005+.5*w+.0004,j))*min(1.,.01/w);
   base*=(1.-.68*dark)*(1.+.24*lap);
   n=normalize(n+vec3(n.z,0.,-n.x)*(1.-smoothstep(.008,.0125,d))*step(.0055,d)*(1.-smoothstep(.003,.009,w))*.55*(fract(leaf.x/.117+.5)-.5>0.?1.:-1.));
   gloss=.06;
  }`).replace(main,scene+dents+main).replace(end,`
  float nomoOn=max(night,after);
  if(leaf.w<2.5){
   vec3 n0=normalize(toolNormal);
   if(dot(n0,view)<0.)n0=-n0;
   bool roof=leaf.w>1.5,pane=leaf.w<.5||roof;
   vec3 tx=roof?vec3(-.851,0.,.525):vec3(n0.z,0.,-n0.x),ty=roof?vec3(-.525,0.,-.851):vec3(0.,1.,0.);
   vec2 gx=dFdx(leaf.xy),gy=dFdy(leaf.xy);
   float px=max(length(gx),length(gy)),angle=dist>0.?length(fwidth(P))/dist:0.;
   // 凹凸が画素より細かくなる距離では、折れ筋の上下を平均した広がりに置き換える。
   float fine=pane?1.-smoothstep(.055,.17,px):1.;
   float facing=clamp(dot(n0,view),0.,1.);
   vec3 sum=vec3(0.),glint=vec3(0.);
   for(int i=0;i<NOMO_TAPS;i++){
    float k=float(i);
    vec2 o=NOMO_TAPS==2?vec2(k-.5,.5-k)*.5:vec2(mod(k,2.)-.5,floor(k*.5)-.5)*.56+vec2(.13,-.13)*(mod(k,2.)*2.-1.)*(floor(k*.5)*2.-1.);
    vec2 g=vec2(0.);float bend=.2;
    if(pane){
     g=nomoSlope(leaf.xy+gx*o.x+gy*o.y,leaf.z,U.x,roof?1.:0.,px,bend)*fine;
     // 平均した面は上下へ広く散る。
     g.y+=(1.-fine)*(NOMO_TAPS==2?k-.5:k*.3333-.5)*.34;
    }
    vec3 m=normalize(n0-tx*g.x-ty*g.y),r=reflect(-view,m);
    float behind=dot(r,n0);
    if(behind<.03)r=normalize(r+n0*(.03-behind));
    float spread=angle+bend*2.*px/sqrt(float(NOMO_TAPS))*fine+(1.-fine)*.16;
    float lod=clamp(log2(max(1.,spread*nomoEdge*.6366)),0.,6.);
    vec3 seen=nomoMirror(P+n0*.01,r,lod,nomoOn);
    if(roof&&r.y<-.02){
     // 二階テラスの上だけは、下の明るい床と壁を映す。昼は金茶（GBRC写真-4）、夜は金色（b4）。
     vec2 q=P.xz+r.xz*(2.45/-r.y),v=q-vec2(504.,-8.69);
     float edge=489.8+.111*q.y,inside=(1.-smoothstep(-.25,.02,dot(v,vec2(-.525,-.851))))*smoothstep(486.1,486.5,q.x)*step(q.y,13.);
     float patchy=.62+.38*sin(q.x*1.9+q.y*.7)*sin(q.y*1.3-q.x*.6),near=exp(-.55*max(0.,edge-q.x));
     seen=mix(seen,mix(vec3(.225,.178,.138)*patchy,vec3(.52,.315,.112)*nomoLobby*patchy*(.35+.65*near)+vec3(.012,.013,.02),nomoOn),inside);
    }
    sum+=seen;
    float s=max(0.,dot(r,sun));
    glint+=vec3(1.,.93,.81)*(pow(s,620.)*8.+pow(s,60.)*.22);
   }
   sum/=float(NOMO_TAPS);glint/=float(NOMO_TAPS);
   float rim=pow(1.-facing,5.);
   vec3 metal=mix(vec3(.692,.684,.668),vec3(.93),rim);
   result=sum*metal+glint*vis*(1.-nomoOn)*(1.-.6*dusk);
   if(pane){
    // 立ちはぜの足元の陰と、遠くでの継ぎ目の線。
    float edge=U.x-abs(leaf.x),thin=fwidth(leaf.x);
    float line=(1.-smoothstep(.013-.5*thin,.013+.5*thin+.0004,edge))*min(1.,.026/max(.026,thin));
    float away=roof?1.:smoothstep(13.,21.,dist);
    result*=1.-.52*line*away;
    if(!roof)result*=1.-.34*(1.-away)*(1.-smoothstep(.013,.034,edge));
   }else if(U.y>.5&&U.y<1.5)result*=.52;
   else if(U.y<.5)result*=1.06;
   // 三角入口の細い見付。奥の開口・凹凸のある周囲の板とは別に光を拾う。
   else if(U.y>2.5)result+=nomoOn*nomoLobby*vec3(.57,.38,.187)*(.57+.43*facing);
  }else if(leaf.w<3.5){
   // 二階の縦格子。夜は軒天の照明を受けて生成りに見える（b4・b15・b27）。
   result+=nomoOn*nomoLobby*base*vec3(.15,.112,.066)*(.6+.4*abs(n.x));
  }else if(leaf.w<4.5){
   result=vec3(.0035,.0036,.0042)*(1.+3.*(1.-nomoOn));
   result+=nomoOn*nomoLobby*vec3(.091,.077,.054)*(.66+.34*(1.-smoothstep(0.,1.8,P.y)));
  }
  else{
   // 東の折板は、夜の東正面では足元ほど強い生成りの光を受ける。
   result+=nomoOn*nomoLobby*base*vec3(.473,.358,.231)*(.5+.5*exp(-.32*max(0.,P.y)));
  }
  `+end).replace("uniform samplerCube nomoScene;","uniform samplerCube nomoScene;uniform float nomoEdge;");mat.addEventListener("dispose",()=>probe.release());return mat}function drawable(renderer,material){for(const m of[material].flat())for(const u of Object.values(m.uniforms||{map:{value:m.map}}))for(const t of[u?.value].flat()){if(!t?.isTexture||t.isRenderTargetTexture||!t.version||renderer.properties.get(t).__version===t.version)continue;for(const i of[t.image].flat()){if(!i||i.complete===false||i.data===null)return false;if(!((i.videoWidth??i.naturalWidth??i.displayWidth??i.width)>0&&(i.videoHeight??i.naturalHeight??i.displayHeight??i.height)>0))return false}}return true}var placed=(o,root)=>{for(;o;o=o.parent){if(!o.visible)return false;if(o===root)return true}return false};var small=()=>typeof innerWidth==="number"&&(innerWidth<800||navigator?.maxTouchPoints>1);var probes=new Set;var busy=false;function makeProbe(light,{eye,vault,axis,edge:edge2,reach=36,cue}){const width=small()?Math.max(128,edge2/2):edge2;const uniforms={nomoScene:{value:null},nomoReady:{value:0},nomoEye:{value:new T.Vector3(...eye)},nomoVault:{value:new T.Vector4(...vault)},nomoAxis:{value:new T.Vector2(...axis)},nomoEdge:{value:width}};uniforms.nomoWash=cue??{value:new T.Vector3};const at=uniforms.nomoEye.value,stage=new T.Scene,ball=new T.Sphere,tone=new T.Color;stage.matrixAutoUpdate=stage.matrixWorldAutoUpdate=false;let target=null,rig=null,face=0,done=0,key="",tick=0,seen2=-1,list=[],users=0,previousTime;function gather(renderer,from){const out=[];from.traverseVisible(o=>{if(!(o.isMesh||o.isPoints)||!o.geometry||!o.material||!o.layers.test(rig.children[0].layers))return;if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender&&!o.name.startsWith("ノモの国"))return;const own=o.isInstancedMesh?o:o.geometry;if(!own.boundingSphere){if(!o.geometry.attributes.position?.array||o.isInstancedMesh&&!o.instanceMatrix.array)return;own.computeBoundingSphere()}if(!own.boundingSphere)return;ball.copy(own.boundingSphere);ball.applyMatrix4(o.matrixWorld);if(!(ball.radius<2500)||ball.center.distanceTo(at)-ball.radius>reach)return;if(!o.name.startsWith("ノモの国")&&(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1)>45e4)return;if(drawable(renderer,o.material))out.push(o)});return out}function capture(renderer,from,count){const back=renderer.getRenderTarget(),side=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel();const auto=renderer.autoClear,xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate,alpha=renderer.getClearAlpha();renderer.getClearColor(tone);probes.add(probe);const held=[...probes].map(p=>[p.uniforms,p.uniforms.nomoScene.value,p.uniforms.nomoReady.value]);busy=true;capturing.value=1;try{for(const[u]of held){u.nomoScene.value=null;u.nomoReady.value=0}if(!target){target=new T.WebGLCubeRenderTarget(width,{type:renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});rig=new T.CubeCamera(.07,120,target);rig.position.copy(at)}if(rig.coordinateSystem!==renderer.coordinateSystem){rig.coordinateSystem=renderer.coordinateSystem;rig.updateCoordinateSystem()}rig.updateMatrixWorld(true);renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;renderer.setClearColor(0,0);for(let i=0;i<count;i++){if(face&&!i)list=list.filter(o=>placed(o,from)&&drawable(renderer,o.material));if(!face||!list.length)list=gather(renderer,from);stage.children=list;renderer.setRenderTarget(target,face);renderer.render(stage,rig.children[face]);face=(face+1)%6;done=Math.min(6,done+1)}}finally{stage.children=[];for(const[u,map,ready]of held){u.nomoScene.value=map;u.nomoReady.value=ready}if(done===6){uniforms.nomoScene.value=target.texture;uniforms.nomoReady.value=1}renderer.setClearColor(tone,alpha);renderer.autoClear=auto;renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadow;renderer.setRenderTarget(back,side,level);busy=false;capturing.value=0}}const probe={uniforms,hold(){users++;probes.add(probe);return probe},touch(renderer,from,camera){if(busy||!renderer?.isWebGLRenderer||from.overrideMaterial||!camera.isPerspectiveCamera)return;if((light.uniforms.captureFloor?.value??-200)>-100)return;const far=camera.position.distanceTo(at);if(far>95||renderer.info.render.frame===seen2)return;const u=light.uniforms,v=k=>Math.round((u[k]?.value??0)*12);const now=[light.closing?1:0,v("night"),v("after"),v("dusk"),v("rain"),v("dream"),...["x","y","z"].map(k=>Math.round((u.sun?.value?.[k]??0)*9))].join();const time=u.time?.value;const jump=cue&&!light.closing&&Math.max(u.night.value,u.after.value)>0&&Math.abs(time-previousTime)>1.5;previousTime=time;if(now!==key||jump){key=now;done=face=tick=0;uniforms.nomoReady.value=0}if(done<6)capture(renderer,from,small()?1:2);else if(++tick>=(far>45?48:u.night?.value>.5?5:12)){tick=0;capture(renderer,from,1)}seen2=renderer.info.render.frame},release(){if(--users>0)return;target?.dispose();target=rig=null;list=[];done=face=0;key="";uniforms.nomoScene.value=null;uniforms.nomoReady.value=0;probes.delete(probe)}};return probe}var span=(w,q)=>{const[a,b]=w,[p,r]=[q.from,q.to],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,y=(b[1]-a[1])/l;const u=r[0]-p[0],v=r[1]-p[1],m=Math.hypot(u,v),k=((p[0]-a[0])*v-(p[1]-a[1])*u)/(x*v-y*u);const half=q.half/Math.max(.35,Math.abs(x*v-y*u)/m);return[k-half,k+half]};var box=(from,to,h)=>({from,to,breaks:[from,to],top:()=>h});function nomoLowerNorth(light,cue){const north2=makeProbe(light,{eye:northPoint(8.2,2.1,4.4),vault:[501.39,-11.52,.165,11.3],axis:[-.799,.602],edge:512,cue});const west=makeProbe(light,{eye:[484.2,2,12.4],vault:[489.9,12,.165,8.2],axis:[-.02618,.99966],edge:384,cue});const n=[-.525,0,-.851],down=[0,-1,0],up=[0,1,0];const start=.198+.05;const b=builder();const[q0,q1,q2,q3]=mouth;const door2={from:q0[0]+.05,to:q3[0]+.05,breaks:[q0,q1,q2,q3].map(q=>q[0]+.05),top(s){const a=s-.05,k=a<q1[0]?[q0,q1]:a<q2[0]?[q1,q2]:[q2,q3];return k[0][1]+(k[1][1]-k[0][1])*Math.min(1,Math.max(0,(a-k[0][0])/(k[1][0]-k[0][0])))}};b.wall(plan(-.05),plan(HIGH),{h1:SOFFIT-.03,start,holes:[door2]});const first=start+PITCH*Math.ceil((HIGH+.05-start)/PITCH)-(HIGH+.05);b.wall(plan(HIGH),plan(CORNER),{h1:4.87,start:first,id:43,ends:[false,true]});b.wall(plan(HIGH),plan(HIGH-.24,-.52),{h0:4.87,h1:SOFFIT-.03,id:71,base:false,ends:[false,false]});const at=northPoint;b.strip([at(-.05,SOFFIT-.03,.004),at(HIGH,SOFFIT-.03,.004),at(HIGH,SOFFIT,.034),at(-.05,SOFFIT,.034)],[-.371,-.707,-.602],PLAIN);const frame=.044;const ring=[q0,q1,q2,q3],outer=[[q0[0]-frame,q0[1]],[q1[0]-.012,q1[1]+.15],[q2[0]+frame*.96,q2[1]+.021],[q3[0]+frame,q3[1]]];for(let i=0;i<3;i++){const[a,c]=[ring[i],ring[i+1]],[e2,f]=[outer[i],outer[i+1]];b.strip([at(e2[0],e2[1],.027),at(a[0],a[1],.027),at(c[0],c[1],.027),at(f[0],f[1],.027)],n,PLAIN,steel,[1,3]);const l=Math.hypot(c[0]-a[0],c[1]-a[1]),g=[(c[1]-a[1])/l,-(c[0]-a[0])/l];const inner2=[-.851*g[0],g[1],.525*g[0]];b.strip([at(a[0],a[1],.027),at(a[0],a[1],-.09),at(c[0],c[1],-.09),at(c[0],c[1],.027)],inner2,PLAIN,steel,[1,1]);b.strip([at(a[0],a[1],-.09),at(a[0],a[1],-.272),at(c[0],c[1],-.272),at(c[0],c[1],-.09)],inner2,DARK,black)}const il=[3.45,-.04],it=[3.63,2.61],ir=[4.53,-.04],deep=q=>at(q[0],q[1],-.272);b.strip([deep(q0),deep(il),deep(it),deep(q1)],n,DARK,black);b.strip([deep(q1),deep(it),deep(ir),deep(q2)],n,DARK,black);b.strip([deep(q2),deep(ir),deep(q3)],n,DARK,black);cap(b,[plan(HIGH),westWall[0]],4.91,.27);const front=[b];const ceiling=builder(),{A,B,C}=eave;const far=a=>a<B[0]?A[1]+(B[1]-A[1])*a/B[0]:a<C[0]?B[1]+(C[1]-B[1])*(a-B[0])/(C[0]-B[0]):C[1]-2.097*(a-C[0]);const near=a=>a<HIGH?0:a<19.35?-.47-1.488*(a-14.27):-8.03+.6237*(a-19.35);const seams=[-.05];for(let s=start-.05;s<20.28;s+=PITCH)seams.push(s);seams.push(20.28);for(let k=1;k<seams.length;k++){const s0=seams[k-1],s1=seams[k],c=(s0+s1)/2,cuts=[s0,s1];for(const v of[B[0],HIGH,C[0],19.35])if(v>s0+.001&&v<s1-.001)cuts.push(v);cuts.sort((x,y)=>x-y);for(let i=1;i<cuts.length;i++){const x=cuts[i-1],y=cuts[i],m=1e-5,d=[near(x+m),near(y-m),far(y-m),far(x+m)];if(d[3]-d[0]<.01&&d[2]-d[1]<.01)continue;ceiling.face([at(x,SOFFIT,d[0]),at(y,SOFFIT,d[1]),at(y,SOFFIT,Math.max(d[1],d[2])),at(x,SOFFIT,Math.max(d[0],d[3]))],down,[[x-c,d[0],k],[y-c,d[1],k],[y-c,Math.max(d[1],d[2]),k],[x-c,Math.max(d[0],d[3]),k]],CEILING,steel,[(s1-s0)/2,1])}}const lip=[A,B,C,[20.28,-7.45]];for(let i=1;i<lip.length;i++){const[a,c]=[lip[i-1],lip[i]],l=Math.hypot(c[0]-a[0],c[1]-a[1]),g=[-(c[1]-a[1])/l*-1,(c[0]-a[0])/l*-1];const inset=q=>at(q[0]+g[0]*.055,SOFFIT-.012,q[1]+g[1]*.055),edge2=q=>at(q[0],SOFFIT-.012,q[1]);ceiling.strip([edge2(a),edge2(c),inset(c),inset(a)],down,PLAIN);const rise=q=>at(q[0]+g[0]*.055,SOFFIT,q[1]+g[1]*.055);ceiling.strip([inset(a),inset(c),rise(c),rise(a)],[-.851*g[0]-.525*g[1],0,.525*g[0]-.851*g[1]],PLAIN,steel,[1,1])}const side=builder(),[nw,e,corner]=westWall;side.wall(nw,e,{h1:4.87,start:.21,id:101});side.wall(e,corner,{h1:4.87,start:.19,id:141});cap(side,westWall,4.91,.27);const world=recess.map(q=>toWorld(...q)),[ra,rc,rd,re]=world;const lintel=3.3,lift=.03,rim=side.wall(ra,re,{h0:lintel,h1:4.87,start:.16,id:161,lift,base:false});cap(side,[ra,re],4.91,.2);side.strip([rim.at(0,lintel),rim.at(rim.l,lintel),rim.at(rim.l,lintel,-lift),rim.at(0,lintel,-lift)],down,PLAIN);const inner=(p,q,hole,h)=>{const s=span([p,q],hole);return[box(s[0],s[1],h)]};const[pa,pc,pd,pe]=recess;side.wall(ra,rc,{h1:lintel,start:.2,id:211,lift:.02,holes:inner(pa,pc,doors.out,2.35)});side.wall(rc,rd,{h1:lintel,start:.2,id:231,lift:.02,holes:[box(15.52-pc[0],17.52-pc[0],2.4)]});side.wall(rd,re,{h1:lintel,start:.2,id:261,lift:.02,holes:inner(pd,pe,doors.leave,2.35)});rail(side,[plan(HIGH+.05,-.13),plan(CORNER-.16,-.13),[486.31,2.42],[485.99,12.95],[487.56,14.4]],4.91);return[finish(b,light,north2.hold(),"鏡面外壁 北"),finish(ceiling,light,north2.hold(),"鏡面の軒天"),finish(side,light,west.hold(),"鏡面外壁 西と凹み"),eastWall(light,north2.hold()),lobbyGlow(light)]}function eastWall(light,probe){const b=builder(),[A,[bx,bz]]=eastSheet,l=Math.hypot(bx-A[0],bz-A[1]),x=(bx-A[0])/l,z=(bz-A[1])/l,n=[-z,0,x];const at=(s,h,d=0)=>[bx-x*s+n[0]*d,h,bz-z*s+n[2]*d];const sheet2=(s0,s1,h0,h1,d,kind=FOLD)=>b.face([at(s1,h0,d),at(s0,h0,d),at(s0,h1,d),at(s1,h1,d)],n,[[s1,h0,0],[s0,h0,0],[s0,h1,0],[s1,h1,0]],kind,silver,[1,0]);const block=(s0,s1,h0,h1,d0,d1,color=silver)=>{b.face([at(s1,h0,d1),at(s0,h0,d1),at(s0,h1,d1),at(s1,h1,d1)],n,null,TRIM,color,[1,0]);b.face([at(s1,h1,d1),at(s0,h1,d1),at(s0,h1,d0),at(s1,h1,d0)],[0,1,0],null,TRIM,color,[1,0]);b.face([at(s1,h0,d0),at(s0,h0,d0),at(s0,h0,d1),at(s1,h0,d1)],[0,-1,0],null,TRIM,color,[1,0]);b.face([at(s0,h0,d1),at(s0,h0,d0),at(s0,h1,d0),at(s0,h1,d1)],[x,0,z],null,TRIM,color,[1,0]);b.face([at(s1,h0,d0),at(s1,h0,d1),at(s1,h1,d1),at(s1,h1,d0)],[-x,0,-z],null,TRIM,color,[1,0])};const v=[1.33,2.28,3.1,3.7];sheet2(0,v[0],-.03,ROOF,0);sheet2(v[1],l,-.03,ROOF,0);sheet2(v[0],v[1],-.03,v[2],0);sheet2(v[0],v[1],v[3],ROOF,0);sheet2(v[0],v[1],v[2],v[3],-.012,TRIM);for(const q of[[v[0]-.03,v[1]+.03,v[3]-.005,v[3]+.035],[v[0]-.03,v[1]+.03,v[2]-.035,v[2]+.005],[v[0]-.03,v[0]+.01,v[2],v[3]],[v[1]-.01,v[1]+.03,v[2],v[3]]])block(...q,-.02,.024);block(1.52,1.75,3.24,3.49,-.02,.13);block(0,l,ROOF-.1,ROOF+.018,-.12,.034);block(0,.057,-.03,SOFFIT-.012,-.03,.03);return finish(b,light,probe,"東の折板壁")}function lobbyGlow(light){const P=[],L=[],J=[],h=SOFFIT+.03,step=.6,cols=41,rows=25;const cell=(i,j,stride,p,level)=>{P.push(...p);L.push(level);if(i&&j){const k=L.length-1,q=[k-stride-1,k-stride,k,k-1];if(Math.max(...q.map(v=>L[v]))>.004)J.push(q[0],q[1],q[2],q[0],q[2],q[3])}};for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a2=-4.8+i*step,d=.02+j*step;let sum=0;for(const[s,t]of downlights){const q=h*h/(h*h+(a2-s)**2+(d-t)**2);sum+=q**4.4}const level=Math.max(0,sum/7.6-.012);cell(i,j,rows,northPoint(a2,.012,d),level*(1+.63*Math.max(0,1-level)))}const[a,b]=recess,[left,right]=span([a,b],doors.out),[x,z]=toWorld(...a),[x1,z1]=toWorld(...b);const len=Math.hypot(x1-x,z1-z),dx=(x1-x)/len,dz=(z1-z)/len;for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){const s=-2.25+(len+2.25)*i/30,d=.045+j*.25,across=Math.max(0,left-s,s-right);const fall=Math.exp(-((across/(.71+.23*d))**2)-.067*d*d);const edge2=Math.min(1,i/3,(30-i)/3,(30-j)/4);cell(i,j,31,[x+dx*s-dz*d,.012,z+dz*s+dx*d],.85*fall*edge2)}const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("lux",new T.Float32BufferAttribute(L,1));g.setIndex(J);const u=light.uniforms,lobby={get value(){return light.closing?0:1}},full=J.length;const mat=new T.ShaderMaterial({uniforms:{night:u.night,after:u.after,nomoLobby:lobby,grain:u.grain??{value:null}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:"attribute float lux;varying float glow;varying vec2 groundUV;void main(){glow=lux;groundUV=position.xz*.39;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float night,after,nomoLobby;uniform sampler2D grain;varying float glow;varying vec2 groundUV;void main(){float textureGain=.91+.18*texture2D(grain,groundUV).r;gl_FragColor=vec4("+warm+"*max(night,after)*nomoLobby*glow*textureGain,0.);}"});const mesh=new T.Mesh(g,mat);mesh.name="ノモの国 軒下の床の光";mesh.userData.group=46;mesh.renderOrder=1;mesh.onBeforeRender=()=>g.setDrawRange(0,Math.max(u.night?.value??0,u.after?.value??0)>.01&&lobby.value?full:0);return mesh}function nomoLowerSouth(light,points){const south=makeProbe(light,{eye:[481.4,2,39.4],vault:[482,39,.165,24],axis:[-.02618,.99966],edge:256,reach:30});const b=builder();let id=301;for(let i=1;i<points.length;i++){const[x,z,t]=points[i-1],[u,v,s]=points[i],l=Math.hypot(u-x,v-z);b.wall([x,z],[u,v],{h1:[t-.03,s-.03],start:l>2?.21:l>.5?.17:l,id});id+=Math.ceil(l/PITCH)+3}for(let i=1;i<points.length;i++){const[x,z,t]=points[i-1],[u,v,s]=points[i],l=Math.hypot(u-x,v-z),n=[-(v-z)/l,0,(u-x)/l],o=.034;b.strip([[x+n[0]*o,t-.05,z+n[2]*o],[u+n[0]*o,s-.05,v+n[2]*o],[u+n[0]*o,s+.012,v+n[2]*o],[x+n[0]*o,t+.012,z+n[2]*o]],n,PLAIN);b.strip([[x+n[0]*o,t+.012,z+n[2]*o],[u+n[0]*o,s+.012,v+n[2]*o],[u-n[0]*.03,s+.012,v-n[2]*.03],[x-n[0]*.03,t+.012,z-n[2]*.03]],[0,1,0],PLAIN);b.strip([[x,t-.05,z],[u,s-.05,v],[u+n[0]*o,s-.05,v+n[2]*o],[x+n[0]*o,t-.05,z+n[2]*o]],[0,-1,0],PLAIN,steel,[1,1])}return finish(b,light,south.hold(),"鏡面外壁 南")}function cap(b,path,y,depth){for(let i=1;i<path.length;i++){const[x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z),n=[-(v-z)/l,0,(u-x)/l],o=.036;const p=(q,h,d)=>[q[0]+n[0]*d,h,q[1]+n[2]*d],a=path[i-1],c=path[i];b.strip([p(a,y-.052,o),p(c,y-.052,o),p(c,y+.008,o),p(a,y+.008,o)],n,PLAIN);b.strip([p(a,y+.008,o),p(c,y+.008,o),p(c,y+.008,-depth),p(a,y+.008,-depth)],[0,1,0],PLAIN);b.strip([p(a,y-.052,0),p(c,y-.052,0),p(c,y-.052,o),p(a,y-.052,o)],[0,-1,0],PLAIN,steel,[1,1])}}function rail(b,path,y){const bar=(p,w,x,z,h0,h1)=>{const c=[[-w[0],-w[1]],[w[0],-w[1]],[w[0],w[1]],[-w[0],w[1]]].map(([s,d])=>[p[0]+x*s-z*d,p[1]+z*s+x*d]);const g=[[z,0,-x],[x,0,z],[-z,0,x],[-x,0,-z]];for(let i=0;i<4;i++){const a=c[i],e=c[(i+1)%4];b.face([[a[0],h0,a[1]],[e[0],h0,e[1]],[e[0],h1,e[1]],[a[0],h1,a[1]]],g[i],null,PAINT,white,[1,0])}if(w[0]>.1)for(const[h,s]of[[h1,1],[h0,-1]])b.face(c.map(q=>[q[0],h,q[1]]),[0,s,0],null,PAINT,white,[1,0])};for(let i=1;i<path.length;i++){const[x0,z0]=path[i-1],[x1,z1]=path[i],l=Math.hypot(x1-x0,z1-z0),x=(x1-x0)/l,z=(z1-z0)/l,m=[(x0+x1)/2,(z0+z1)/2];bar(m,[l/2,.025],x,z,y+1.09,y+1.106);bar(m,[l/2,.02],x,z,y+.07,y+.084);const count=Math.max(2,Math.round(l/.138));for(let k=0;k<count;k++){const s=(k+.5)*l/count;bar([x0+x*s,z0+z*s],[k%12===0?.012:.006,.0225],x,z,y+(k%12===0?0:.075),y+1.092)}}}var prepared=new WeakMap;function nomoShell(meshes,light){const base=meshes.find(m=>m.userData.label==="3-46-0");if(!base||prepared.has(base)||meshes.some(m=>m.name==="ノモの国 風の膜"))return;const{position:p}=base.geometry.attributes,I=base.geometry.index.array;const cut=[],lo=new Map,hi=new Map,P=[],C=[],V=[],J=[];for(let j=0;j<I.length;j+=3){const tri=[];for(let k=j;k<j+3;k++){const i=I[k],u=p.getZ(i)+20,y=p.getY(i),d=478-p.getX(i);if(u<10.63||u>48.13||d<-7.42||d>.15||y<.89||y>12.35)break;tri.push([u,y,d])}if(tri.length!==3||Math.max(...tri.map(a=>a[1]))<8.3)continue;if(tri.some(a=>a[1]>1.03&&a[1]<8.3))continue;if(!tri.some(a=>a[1]<1.03)&&!tri.some(a=>Math.abs(a[0]-21.298)<.002))continue;cut.push(j);for(const a of tri)if(Math.abs(a[0]-21.298)>.002)(a[1]<1.03?lo:hi).set(a[0],a)}if(cut.length!==20||lo.size!==10||hi.size!==10)return;const back=meshes.find(m=>m.userData.group===46&&m.userData.label==="");if(!back)return;const rear=[],anchors=cut.map(j=>[I[j],I[j+1],I[j+2]]);for(const source of[back,base]){const g=source.geometry,a=g.attributes.position,indices=g.index.array;for(let j=0;j<indices.length;j+=3){const face=[];for(let k=0;k<3;k++){const i=indices[j+k],x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(x<477.84||x>485.43||z<-9.38||z>28.14||y<.38||y>11.86)break;face.push([x,y,z])}if(face.length===3&&anchors.some(tri=>face.every(([x,y,z])=>tri.some(v=>Math.abs(p.getX(v)-x)<.007&&Math.abs(p.getY(v)-y-.5)<.005&&Math.abs(p.getZ(v)-z)<.005))))rear.push([indices,j])}}if(rear.length!==20)return;const crown=[...rear,...cut.map(j=>[I,j])];let count=0;for(const m of[base,back]){const a=m.geometry.index.array;const test=m===base?i=>i>=29893&&i<=29922||i>=29985&&i<=29990||i===29992||i>=29996&&i<=29999||i===30047||i>=30049&&i<=30055:i=>i===4498||i>=4501&&i<=4503||i===4505||i===4508||i>=4517&&i<=4522||i>=4531&&i<=4536||i===4548;for(let j=0;j<a.length;j+=3){if(test(a[j])&&test(a[j+1])&&test(a[j+2])&&a[j]!==a[j+1]&&a[j]!==a[j+2]&&a[j+1]!==a[j+2]){crown.push([a,j]);count++}}}if(count!==66)return;const fanEdge=new Set([29859,30028,30029,30035,30044]),backEdge=new Set([4477,4483,4484,4489]);let ledge=0;for(const m of[base,back]){const a=m.geometry.index.array,q=m.geometry.attributes.position;const targets=m===base?fanEdge:backEdge;for(let j=0;j<a.length;j+=3){if(!targets.has(a[j])&&!targets.has(a[j+1])&&!targets.has(a[j+2]))continue;const ids=[a[j],a[j+1],a[j+2]];if(new Set(ids).size!==3||!ids.every(k=>q.getY(k)>9.9&&q.getX(k)>=492.02&&q.getX(k)<=504.45&&q.getZ(k)>-11.11&&q.getZ(k)<-.3))continue;if(!ids.every(k=>m===base?k>=30013&&k<=30082||k>=29855&&k<=29860:k>=4469&&k<=4497))continue;crown.push([a,j]);ledge++}}if(ledge===31)prepared.set(base,crown)}var arches=[[[-.31,1.87,4.35,7.15,9.95,12.12],[10.02,11.17,12.3,12.3,12.3],.108,20],[[-9.3,-4.57,-2.1,3.5,8.45,12.83,17.78,23.38,28.33],[7.96,9.19,10.53,9.19,7.96,9.19,10.53,9.19],.1235,17]];function nomoFoot(x,z){if(x<477.3||x>496.7||z<-22||z>28.9)return false;for(let f=0;f<2;f++){const u=f?z-.02618*(x-490):-.799*(x-495)+.602*(z+20);const d=f?490.16-x-.02618*z:10.61-.602*(x-495)-.799*(z+20);const[edges,radii]=arches[f];for(let i=0;i<radii.length;i++){if(u<edges[i]-.21||u>edges[i+1]+.21)continue;const width=(edges[i+1]-edges[i])/(f&&i!==1?4:2);if(Math.abs(d-radii[i]+.104)<width+.18)return true}}return false}var sheets=[[[".r.r.r....","....rrrrrr","rrr.......","..rs.s.rss",".sssrrsrs.","..s.rsssrs",".srsssssss","ss...sssr.","s.sssrsss.","sssssssss.","ssssssssss","ss..sssss.","ssssss.ss.","..s.s.....","s.sss.....","..........",".....s..--","........--","........--",".s......--"],[".r.rrrr...",".r.rrrrrr.","...s...r..","..rss.s...","..ssr.s.s.",".s.r.ssss.",".sss.rssr.","s.ssss.ss.","rsssssrsr.",".ssssssss.","sssssssss.","s...ssssss","sss....ss.","s.........","s.........","ss........","ss......--","s.......--","s.......--","s..sss..--"]],[["r.r....rrrr....r.r.rr..r.r...r",".......s.r.rrr.r.r.rr..r.rr...","....rs..ss..........r.rrs.r.r.",".......s.srs....rr.....s..s..r","r.s..s.r.ssss.....rssrrsss...s",".......rsss..r.r.s.rsrsr.s.s.s","ss.srrssssr.rrssssr.ssr.ssr.s.",".s.rs..s.rsss.ss.ss.s.ssrss.rr","s.s..srrsrsssssrsr.rsssr.s.rss","ssssss.ssss.r..r.rs.rs.s.r.ssr","ssss.rsssssssrr.r.sssrrsrss.rr",".s.ss..r.sssssss.ss.ssrsssr.ss","s.....ssssssss.....r..ssss.r.s","s......ssss...s..s..s..s.r.sss","......s.s..s.ss.s.ssssr.s.srss",".................ss.ssssssr.s.","....................ssss.sssss"],[".....r...r..rrr.....rr...rr...","......s.rr....r...rrr.sr.rr.r.","......rrrs...r.r.r...rr..r.r.r",".ss...s.rr.r.......r.rsrrs.r..","...sssssssssssr.r...ssrsr...s.",".s.sssrrss..sr....srsrssrs.srs","ssssssrssss.ss.....ss.rs.s.r.r","sss..srss..r.r..rr.rsrsrrr.rss","ss.sssrrrsrrss......s.ssrss.ss",".s.s.rs.rs.sssr...ssrrr.s.s.r.","s.s.s..ssrssss.s.ssss..s.s.s.s","..r..ss.s.ss.s.sr.sr.ssssrsr.r","......sss.s.ss...rs.s.srsss.r.","......ssss.sss..s.srssssss..ss",".........s.........ssssssss.ss","...................s.ssss..s..","......................ssssssss"]]];var vec=(...a)=>new T2.Vector3(...a);function unit(path){const p=[],n=[],j=[],far=[];const smooth=new T2.CatmullRomCurve3(path,true,"centripetal");path=smooth.getPoints(32);for(let i=0;i<32;i++){const t=path[(i+1)%32].clone().sub(path[(i+31)%32]).normalize();const a=t.clone().cross(vec(0,0,1)).normalize(),b=t.clone().cross(a);for(const v of[a,b,a.clone().negate(),b.clone().negate()]){n.push(...v.toArray());p.push(...path[i].clone().addScaledVector(v,.01765).toArray())}for(let k=0;k<4;k++){const s=i*4,e=(i+1)%32*4,m=(k+1)%4;j.push(s+k,e+k,s+m,s+m,e+k,e+m);if(!(i%2)){const b2=(i+2)%32*4;far.push(s+k,b2+k,s+m,s+m,b2+k,b2+m)}}}for(const d of[-.062,-.021,.021,.062]){const start=p.length/3;for(let i=0;i<4;i++){const a=Math.PI*.5*i,x=Math.cos(a),z=Math.sin(a);p.push(.009*x,.453,d+.009*z,.009*x,.547,d+.009*z);n.push(x,0,z,x,0,z);const l=start+2*i,b=start+2*((i+1)%4);j.push(l,l+1,b,b,l+1,b+1)}j.push(start+1,start+3,start+5,start+1,start+5,start+7)}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(p,3));g.setAttribute("normal",new T2.Float32BufferAttribute(n,3));g.setIndex([...j,...far]);g.userData.near=j.length;g.userData.far=far.length;g.setDrawRange(j.length,far.length);return g}function organza(path){const p=[],u=[],j=[],fixed=[],roll=[];const bend=[[0,0],[.548,1.049],[.559,1.088],[.547,1.098],[.54,1.1],[.55,1.101],[.577,1.093],[.496,1.15],[0,0]];for(let k=0;k<=8;k++){const f=path[(k+12)%16],b=path[(12-k+16)%16];const root=p.length/3;for(let i=0;i<=(k===0||k===8?0:5);i++){const v=i/5,a=f.clone().lerp(b,v);const d=Math.min(k,8-k);a.x-=b.x*v*[0,.177,.223,.13,0][d];a.z-=b.z*v*[0,.12,.25,0,0][d];roll.push(...bend[k],...bend[8-k]);fixed.push(.957*f.x,.956*f.y,.96*f.z);p.push(.957*a.x,.956*a.y,.96*a.z);u.push(k/8,v);if(k===0||k===8)break;if(i){const l=root+i;if(k===1)j.push(0,l-1,l);else j.push(l-7,l-1,l,l-7,l,l-6);if(k===7)j.push(l-1,43,l)}}}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(p,3));const values=new Float32Array(fixed.length+roll.length);for(let i=0;i<p.length/3;i++){for(let k=0;k<3;k++)values[i*7+k]=fixed[i*3+k];for(let k=0;k<4;k++)values[i*7+k+3]=roll[i*4+k]}const fold=new T2.InterleavedBuffer(values,7);g.setAttribute("fixedEnd",new T2.InterleavedBufferAttribute(fold,3,0));g.setAttribute("turn",new T2.InterleavedBufferAttribute(fold,4,3));g.setAttribute("uv",new T2.Float32BufferAttribute(u,2));g.setIndex(j);return g}function clothMaterial(light,cue){const mat=light.material(0,null,[1,1,1]);mat.uniforms.nomoLight=cue;mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;mat.vertexShader="uniform float time;attribute vec3 fixedEnd;attribute vec4 turn;varying float silkTone;varying vec2 ripple;\n"+mat.vertexShader.replace("mat3 frame=mat3(instanceMatrix);",`
  mat3 frame=mat3(instanceMatrix);
  silkTone=instanceColor.g;
  vec3 c=instanceMatrix[3].xyz;
  float u=uv.x,v=uv.y;
  float nearWind=1.-smoothstep(32.,85.,length(cameraPosition-c));
  float seed=6.283185*instanceColor.r;
  float side=sin(3.141593*u);
  vec3 delta=c-vec3(479.05,2.23,2.51);
  float t=time-8.91-dot(delta,vec3(-.141,.102,-.09));
  float strength=.83+.136*sin(seed+dot(delta,vec3(.48,.32,.688)));
  float offset=sin(seed+2.);
  t+=.29*offset+.11*(u-.5);
  float gust=.5+.5*cos(1.46*t+.27*sin(1.27*t+offset));
  float breeze=(.75+.25*cos(.96*t+.71*offset))*sqrt(.045+.955*gust);
  float flick=sin(t*5.42+seed+u*3.5)+.37*sin(t*8.74-seed-u*6.);
  // 強くあおられる場所では、縁が一度戻ってから大きくめくれる。
  float wake=smoothstep(.76,.935,strength);
  float eddy=.5+.5*cos(3.52*t+3.08+.25*offset);
  // 西面の銀の下縁は持ち上がる直前にいったん戻る。強い吹き返しの範囲を連続的に絞る。
  float localReturn=1.-smoothstep(.42,3.24,length(delta+vec3(-.072,0.,2.8)));
  // 6KWVFwTohpw 7.52〜9.36秒。銀276は8.4秒で戻り、9.36秒まで持ち上がる。
  // 同じ風の近傍だけ短周期の応答を遅らせる。遠景と固定側は従来のまま。
  float response=localReturn*wake;
  float recoil=response*(.18*eddy*eddy*eddy+.065*breeze);
  float lift=mix(.24,strength*breeze*(1.-.94*wake*eddy*eddy)+.011*flick-.041*sin(5.76*(t-.12*response)+seed)-recoil,nearWind);
  // 縦の5区間を円弧に沿わせる。実寸空間で積分し、軸に平行な長さは維持。
  vec3 axis=normalize(frame[0]+frame[2]);
  vec3 freeRay=frame*(position-fixedEnd);
  vec3 radial=freeRay-axis*dot(axis,freeRay);
  vec2 bend=dot(cross(frame[0],frame[1]),frame[2])>0.?turn.xy:turn.zw;
  float angle=bend.y*lift;
  float arc=angle*v;
  float halfAngle=bend.x*lift-arc+.013*side*flick*nearWind;
  float a2=arc*arc;
  float sinc=1.-a2*(.16666667-a2*(.00833333-.00019841*a2));
  sinc*=1.+.00666667*angle*angle;
  world.xyz+=radial*(sinc*cos(halfAngle)-1.)+cross(axis,radial)*(sinc*sin(halfAngle));
  ripple=vec2(sin(3.6*t-3.*v+seed+5.*u),flick)*nearWind;
 `);const end="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";mat.fragmentShader="uniform vec3 nomoLight;varying float silkTone;varying vec2 ripple;\n"+mat.fragmentShader.replace("void main(){","void main(){"+eaveCut).replace("vec3 base=tint*col;",`
   vec3 base=mix(vec3(.748,.746,.798),vec3(.905,.553,.624),silkTone);
   float across=sin(3.141593*U.x);
   float fade=1.-smoothstep(.035,.125,length(fwidth(U)));
   float crease=30.*U.x+1.48*sin(5.*U.y+4.7*U.x+ripple.x)+1.7*silkTone;
   crease+=fade*across*(.74*ripple.y+1.16*sin(10.*U.y+4.*U.x+ripple.x));
   float ribbon=cos(crease)*.118+.063*sin(2.52*crease);
   vec3 tangent=normalize(cross(n,vec3(.19,1.,.08))+vec3(.000001));
   n=normalize(n+tangent*ribbon*across*fade);
   gloss=.119;`).replace(end,`
   float on=max(after,night);
   float beam=abs(dot(n,normalize(vec3(.31,-.843,.471))));
   float acrossView=abs(dot(n,view));
   float edge=max(.0,1.-smoothstep(.004,.016+fwidth(U.y),min(U.y,1.-U.y)))*fade;
   float lightBand=.67+.33*cos(crease+1.15)*fade;
   // 位置と向きで折り目の反射が移る。細い部分は画素幅でなだらかに消す。
   float detail=1.-smoothstep(.006,.031,length(fwidth(U)));
   vec2 wrinkleUV=vec2(U.x,U.y+.065*sin(4.7*U.x+1.2*ripple.x)+.036*ripple.y);
   wrinkleUV=wrinkleUV*vec2(5.4,14.)+ripple*vec2(.31,.24)+silkTone*12.;
   float wave=noise2(wrinkleUV)+.21*noise2(wrinkleUV*3.97)+.12*sin(crease+2.*ripple.y);
   float slope=abs(wave+.093*dot(view,vec3(.7,-1.1,1.3)));
   float glitter=(1.-smoothstep(.004,.071+fwidth(slope)*.58,slope))*across*detail;
   glitter*=1.-smoothstep(.08,.24,fwidth(wave));
   lightBand+=glitter*.28;
   vec3 sheen=mix(vec3(1.,.905,.838),vec3(.827,.887,1.),.5+.5*n.y);
   float toe=1.-smoothstep(.65,2.36,P.y);
   float led=1.-smoothstep(.3,2.11,abs(P.y-5.15));
   result=result*.67+(1.-on)*(.185+.25*beam)*sheen*base;
   result+=nomoLight*on*(.329+.526*beam+.402*toe+.214*led)*(.66+.34*lightBand);
   result+=mix(sheen,nomoLight,on)*(.112+.39*edge)*lightBand;
   result+=mix(sheen,nomoLight,on)*glitter*(.44-.32*on);
   float alpha=.182+detail*(.104+.245*glitter)*(1.-.72*on)+.068*silkTone+.224*(1.-acrossView)+.275*edge+.093*lightBand;
   gl_FragColor=vec4(clamp(haze(result,P),0.,16.),clamp(alpha,.2,.78));`);return mat}function nomoCloth(base,back,light,cue){const cuts=prepared.get(base);if(!cuts||!cue)return;const half=[[0,.485,0],[.018,.441,.251],[.078,.351,.427],[.215,.2,.485],[.382,0,.382],[.485,-.2,.215],[.427,-.351,.078],[.251,-.441,.018],[0,-.485,0]];const path=Array.from({length:16},(_,i)=>{const[x,y,d]=half[i<=8?i:16-i],s=i<=8?1:-1;return vec(s*x,y,s*d)});const metal=light.material(12,null,[.365,.378,.402]);const end="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";metal.uniforms.nomoLight=cue;metal.fragmentShader="uniform vec3 nomoLight;\n"+metal.fragmentShader.replace("void main(){","void main(){"+eaveCut).replace(end,`
   result+=nomoLight*max(night,after)*(.091+.274*abs(n.y)+.112*pow(max(0.,1.-abs(dot(n,view))),3.));
   `+end);const rows=sheets.flat(2);const pipes=new T2.InstancedMesh(unit(path),metal,rows.join("").replaceAll("-","").length);const veil=new T2.InstancedMesh(organza(path),clothMaterial(light,cue),rows.join("").replace(/[.-]/g,"").length);const tube=pipes.geometry,range=tube.userData;pipes.onBeforeRender=(renderer,scene2,camera)=>{const{x,y,z}=camera.position;const dist=Math.hypot(Math.max(0,479-x,x-495),Math.max(0,-19-z,z-28),Math.max(0,y-12));if(!scene2.overrideMaterial&&dist<(renderer?.domElement?.width<560?3.8:8.6))tube.setDrawRange(0,range.near);else tube.setDrawRange(range.near,range.far)};const ties=[],M=new T2.Matrix4;let count=0,fabric=0;for(let f=0;f<2;f++){const[edges,radii,pitch,rows2]=arches[f];const u=f?vec(0,0,1):vec(-.799,0,.602);const inward=f?vec(1,0,.02618):vec(.602,0,.799);if(f)u.x=-.02618;let column=0;for(let i=0;i<radii.length;i++){const width=f&&i!==1?4:2;const h=(edges[i+1]-edges[i])/width,R=radii[i];for(let k=0;k<width;k++,column++){const side=f?vec(490.16,.165,0):vec(495,.165,-20).addScaledVector(inward,10.61);side.addScaledVector(u,edges[i]+h*(k+.5));for(let layer=0;layer<2;layer++){const r=R+(.5-layer)*h;const foot=side.clone().addScaledVector(inward,-r);ties.push([foot.clone().setY(-.035),foot.clone().setY(.21),.071]);for(let j=0;j<rows2;j++){if(sheets[f][layer][j][column]==="-")continue;const t=pitch*(j+.5),c=Math.cos(t),s=Math.sin(t),sign=(column+j+layer)%2===0?1:-1;const v=inward.clone().multiplyScalar(s);v.y=c;const w=inward.clone().multiplyScalar(-c);w.y=s;const center=side.clone().addScaledVector(w,r);M.makeBasis(u.clone().multiplyScalar(h),v.multiplyScalar(2*r*Math.tan(pitch/2)),w.multiplyScalar(sign*h));M.setPosition(center);pipes.setMatrixAt(count++,M);const tone=sheets[f][layer][j][column];if(tone==="."){continue}veil.setMatrixAt(fabric,M);veil.setColorAt(fabric,new T2.Color().setRGB(count*.618033989%1,tone==="r"?1:0,0));fabric++}}}}}for(const[mesh,label]of[[pipes,"曲げ鋼管"],[veil,"風の膜"]]){mesh.name="ノモの国 "+label;mesh.userData.group=46;mesh.geometry.addEventListener("dispose",()=>mesh.dispose());mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.55}for(const[a,j]of cuts)a[j+1]=a[j+2]=a[j];back.geometry.index.needsUpdate=base.geometry.index.needsUpdate=true;prepared.delete(base);function arch(f){const i=Math.max(0,Math.min(9,Math.floor(10*f)));const n=i<8?(i*2+1)*20+13:320+((i-8)*2+1)*16+13;pipes.getMatrixAt(n,M);return path[4].clone().applyMatrix4(M)}return{pipes,veil,arch,ties,mist:nomoMist(light,cue,ties)}}function nomoMist(light,cue,ties){const pts=[],params=[];const origins=[];for(let f=0;f<2;f++){const[edges,radii]=arches[f];for(let i=0;i<radii.length;i++){const n2=f&&i!==1?2:1;for(let k=0;k<n2;k++){const h=(edges[i+1]-edges[i])/(2*n2);const u2=edges[i]+(2*k+1)*h;const d=radii[i]+(f?-1:1)*(h+.098);const anchor=f?vec(490.16-.02618*u2-d,.13,u2-.02618*d):vec(495-.799*u2+.602*(10.61-d),.18,-20+.602*u2+.799*(10.61-d));origins.push(anchor);ties.push([anchor.clone().setY(-.025),anchor,.022]);ties.push([anchor.clone().add(vec(0,-.045,0)),anchor.clone().add(vec(0,.031,0)),.033])}}}let n=0;for(const a of origins)for(let i=0;i<48;i++){pts.push(...a.toArray());params.push((i+.5)/48,n*.618033989%1,n*.3141593%1);n++}const geo=new T2.BufferGeometry;geo.setAttribute("position",new T2.Float32BufferAttribute(pts,3));geo.setAttribute("plume",new T2.Float32BufferAttribute(params,3));geo.computeBoundingSphere();geo.boundingSphere.radius+=2.4;const height={value:600};const u=light.uniforms||{};const mat=new T2.ShaderMaterial({uniforms:{time:u.time,night:u.night,after:u.after,nomoLight:cue,height},transparent:true,depthWrite:false,vertexShader:`
   attribute vec3 plume;
   uniform float time,night,after,height;
   uniform vec3 nomoLight;
   varying vec4 mist;
   void main(){
    float seed=6.283185*plume.y;
    float phase=(position.x-490.)*.39+.58*position.z;
    // 一つの吹出口では霧の粒を等間隔に保ち、時間経過で白く固まるのを防ぐ。
    float age=fract(plume.x+time*(.52+.044*sin(phase*2.86)));
    float a=age*(1.78-.78*age);
    vec3 air=vec3(.36+.27*sin(time*1.71-phase),1.08+.48*plume.z,.21+.24*cos(time*1.03-phase));
    vec3 drift=vec3(cos(seed+.96*time),.17*sin(seed+age*6.),sin(seed-1.16*time));
    vec3 p=position+air*a+drift*a*(.112+.27*age);
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_Position=clip;
    float s=(.052+1.138*a)*.5*height*projectionMatrix[1][1]/max(.35,clip.w);
    gl_PointSize=clamp(s,1.,140.);
    float ramp=smoothstep(0.,.081,age)*(1.-smoothstep(.23,1.,age));
    float dist=smoothstep(.33,1.3,clip.w)*(1.-smoothstep(37.,72.,clip.w));
    float density=.74+.23*sin(phase+time*1.71);
    vec3 color=mix(vec3(1.03,1.054,1.082),.93*nomoLight+vec3(.082,.107,.138),max(night,after));
    mist=vec4(color,.149*ramp*dist*density);
   }`,fragmentShader:`
   varying vec4 mist;
   void main(){
    vec2 uv=2.*gl_PointCoord-1.;
    float f=max(0.,1.-dot(uv,uv));
    gl_FragColor=vec4(mist.rgb,mist.a*f*f);
   }`});const mist=new T2.Points(geo,mat);mist.name="ノモの国 膜の足元のミスト";mist.userData.group=46;const view=new T2.Vector4;mist.onBeforeRender=r=>{height.value=Math.max(1,r.getCurrentViewport(view).w)};return mist}import*as T3 from"./lib/three.module.min.js";var cs=.999657;var sn=.02619;var southSkirt=[[-5.51,-14.3,4.91],[-5.49,-4.56,4.91],[-2.33,-1.99,4.91],[-2.48,-1.81,4.91],[-2.76,-1.45,4.6],[-.25,.59,4.6],[.04,.24,4.6],[.23,0,4.91]].map(([u,d,h])=>[490.63824+cs*u-sn*d,44.80389+sn*u+cs*d,h]);function nomoSteps(meshes,light){const source=meshes.find(m=>m.userData.label==="3-46-0");if(!source||meshes.some(m=>m.name==="添付2 南壁と外階段"))return;const g=source.geometry,p=g.attributes.position,I=g.index.array;if(p.count!==34752||Math.abs(p.getX(29527)-490.638)>.01)return;const cut=[],face=new Set([29526,29527,29550,29551,29552,29553,29554,29555,29556,29557]);for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],l=Math.min(a,b,c),h=Math.max(a,b,c);if(l>=29289&&h<=29304||l>=29332&&h<=29475||face.has(a)&&face.has(b)&&face.has(c))cut.push(i)}if(cut.length!==120)return;const P=[],C=[],U=[],J=[];function v(a,color,tag=0,t=0){const[u,h,d]=a;P.push(490.63824+cs*u-sn*d,h,44.80389+sn*u+cs*d);C.push((color>>16)/255,(color>>8&255)/255,(color&255)/255);U.push(tag,t)}function quad(a,b,c,d,color,tag=0){const j=P.length/3;for(const f of[a,b,c,d])v(f,color,tag);J.push(j,j+1,j+2);if(d!==a)J.push(j,j+2,j+3)}const up=([x,y,z],h)=>[x,y+h,z];const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);function panel(a,b,h,color,tag){quad(a,b,up(b,h),up(a,h),color,tag)}function bar(a,b,w,h,color,tag=0){let x=b[2]-a[2],z=a[0]-b[0];if(!(x||z))x=1;const r=w*.5/Math.hypot(x,z);const side=([u,y,d],k)=>[u+k*x*r,y,d+k*z*r];const f=[side(a,1),side(a,-1),side(b,-1),side(b,1)];for(let i=0;i<4;i++)panel(f[i],f[(i+1)%4],h,color,tag);quad(...f,color,tag);quad(...f.map(q=>up(q,h)),color,tag)}function box2(l,r,b,h,d,e,c,tag=0){bar([l,b,(d+e)/2],[r,b,(d+e)/2],e-d,h-b,c,tag)}const white2=14606049,silver2=12238274,shade=6645361;const wall=(a,b,y,h,tag=1)=>panel([a,y,0],[b,y,0],h-y,white2,tag);wall(.23,2.93,-.026,4.91);wall(0,2.93,4.91,8.61);wall(2.93,5.1,3.72,8.61);wall(5.1,16.72,-.026,8.61);wall(2.93,5.1,-.026,.59);for(const x of[2.93,5.06])box2(x,x+.04,.59,3.72,-.07,.055,silver2);box2(2.92,5.11,3.653,3.73,-.07,.072,10987693);for(const x of[2.97,4.015])box2(x,x+1.045,.587,3.66,-.069,-.046,14408929);box2(4.006,4.024,.59,3.66,-.042,-.035,8947854);for(const x of[3.94,4.09])box2(x-.022,x+.022,1.53,1.72,-.05,.018,shade);box2(2.92,5.1,.565,.612,-.07,.052,shade);box2(.2,16.7,-.03,.555,0,.015,11974070);box2(-.02,32.04,8.55,8.638,-.087,.061,silver2);for(const x of[16.08,16.47])box2(x-.054,x+.054,.02,8.64,0,.14,13158344);for(const x of[14.29,14.87])box2(x-.032,x+.032,1.68,9.65,.21,.272,silver2);for(let i=0;i<=26;i++)box2(14.29,14.87,1.77+i*.293,1.803+i*.293,.228,.26,9211540);for(let j=0;j<5;j++)for(const x of[14.29,14.87])box2(x-.032,x+.032,1.86+j*1.56,1.92+j*1.56,0,.25,silver2);function cage(i,y){return[14.58+.366*Math.cos(i*Math.PI/10),y,.238+.66*Math.sin(i*Math.PI/10)]}for(const y of[5.91,6.83,7.74,8.66,9.57])for(let j=0;j<10;j++)bar(cage(j,y),cage(j+1,y),.02,.036,silver2);for(let j=0;j<=10;j+=2){const[x,y,d]=cage(j,5.91);box2(x-.014,x+.014,y,9.61,d-.014,d+.014,silver2)}const slots=[27.99,28.89,29.8,30.71];wall(16.72,32.034,-.03,6.215,2);wall(16.72,32.034,6.874,8.61,2);let prev=16.72;for(const l of slots){const r=l+.687;wall(prev,l,6.215,6.874,2);box2(l,r,6.215,6.874,-.11,-.095,4210759);for(const x of[l,r])box2(x-.014,x+.014,6.2,6.89,-.107,.019,9934491);for(const y of[6.215,6.874])box2(l,r,y-.014,y+.014,-.106,.019,10131868);prev=r}wall(prev,32.034,6.215,6.874,2);for(let j=0;j<=8;j++){const x=16.73+j*1.91;box2(x-.018,x+.018,-.025,8.55,0,.049,11644849)}const outer=[[-7.91,.51,-10.94],[-7.86,3.09,-5.65],[-7.87,3.09,-3.4],[-6.65,3.09,-2.39],[-4.02,4.95,-.21],[-1.25,4.95,2.09],[.17,4.95,.35]];const inner=[[-5.77,.51,-10.96],[-5.72,3.09,-5.67],[-5.72,3.09,-4.55],[-5.22,3.09,-4.15],[-2.62,4.95,-1.93]];const rail2=13093841;function balustrade(a,b){const l=Math.hypot(a[0]-b[0],a[2]-b[2]),count=Math.max(2,Math.round(l/.128)),nx=-(b[2]-a[2])/l,nz=(b[0]-a[0])/l;const off=([x,y,d],k,h)=>[x+nx*k,y+h,d+nz*k];bar(up(a,-.35),up(b,-.35),.05,.46,11383483);bar(off(a,.055,1.16),off(b,.055,1.16),.05,.03,silver2);bar(off(a,.032,-.03),off(b,.032,-.03),.012,.05,silver2);for(let j=0;j<count;j++){const p2=mix(a,b,j/count);bar(off(p2,.025,-.35),off(p2,.037,-.35),j?.02:.03,.46,rail2);bar(off(p2,.03,.11),off(p2,.08,.11),j?.014:.03,1.06,rail2);if(j%2)bar(off(p2,.028,-.05),off(p2,.092,-.05),.03,.09,silver2)}}function sheet2(a,b){bar(up(a,-.35),up(b,-.35),.03,1.5,11383483);bar(up(a,1.15),up(b,1.15),.05,.03,silver2)}for(const[path,make]of[[outer,balustrade],[inner,sheet2]]){for(let i=1;i<path.length;i++)make(path[i-1],path[i]);const[x,y,d]=path.at(-1);box2(x-.025,x+.025,y-.343,y+1.191,d-.025,d+.025,rail2)}for(let j=0;j<5;j++){const a=outer[j],b=inner[j],c=outer[j+1],d=inner[j+1];if(j===4){quad(a,b,[-2.33,4.95,-1.69],c,silver2);quad(c,[-2.33,4.95,-1.69],outer[6],outer[5],silver2);continue}const count=[15,1,1,11][j],rise=(c[1]-a[1])/count;for(let k=0;k<count;k++){const u=mix(a,c,k/count),w=mix(b,d,k/count);if(rise)panel(u,w,rise,9868956);quad(up(u,rise),up(w,rise),mix(b,d,(k+1)/count),mix(a,c,(k+1)/count),12370117)}}panel(outer[0],inner[0],-.35,shade);box2(-7.85,-5.83,-.03,.169,-11.52,-10.93,10396070);box2(-7.85,-5.83,.16,.341,-11.24,-10.93,11712446);box2(-7.64,-6.04,-.03,.16,-10.88,-10.41,10921122);const geo=new T3.BufferGeometry;for(const[key,list,n]of[["position",P,3],["color",C,3],["uv",U,2]])geo.setAttribute(key,new T3.Float32BufferAttribute(list,n));geo.setIndex(J);const mat=light.material(0,null,[1,1,1],true);const hook="vec3 base=tint*col;";mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
  if(U.x>.5 && U.x<2.5){
    vec2 q=vec2(dot(P.xz-vec2(490.63824,44.80389),vec2(.999657,.02619)),P.y);
    if(U.x<1.5){
      float t=q.x/.117;
      float amp=1.-smoothstep(.146,.48,fwidth(t));
      base*=1.-(.074+.071*cos(6.283185*t))*amp;
      n=normalize(n+.19*amp*sin(6.283185*t)*vec3(.999657,0.,.02619));
    }else{
      float dy=abs(fract((q.y-.61)/1.33+.5)-.5)*1.33;
      float fw=max(.004,fwidth(q.y));
      base*=1.-.225*(1.-smoothstep(.003,.006+fw,dy))*min(1.,.021/fw);
    }
    gloss=.053;
  }`);const part=new T3.Mesh(geo,mat);part.name="添付2 南壁と外階段";part.userData.group=46;for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true;meshes.push(part,nomoLowerSouth(light,southSkirt))}var forks=[[486.71,3.81],[486.47,12.89],[486.11,21.92]];function nearWall(x,z,points,r){for(let i=1;i<points.length;i++){const[a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b;const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return true}return false}function nomoFanBlocked(x,z){if(x>503&&x<514&&z>-9&&z<8&&nearWall(x,z,eastSheet,.26))return true;if(x>485&&x<488&&z>2&&z<15&&nearWall(x,z,westWall,.288))return true;if(x>484&&x<492&&z>30&&z<46&&nearWall(x,z,southSkirt,.288))return true;if(x>473.69&&x<476.94&&z>-15.8&&z<-12.16){const u=-.695*(x-475.26)+.719*(z+13.93),d=-.719*(x-475.26)-.695*(z+13.93);if(Math.abs(d)<.315&&Math.abs(u)<1.71)return true}for(const[u,v]of columns)if((x-u)**2+(z-v)**2<.262)return true;for(const[u,v]of forks)if((x-u)**2+(z-v)**2<.1225)return true;return nomoFoot(x,z)}function nomoFan(meshes,light){const m=meshes.find(o=>o.userData.label==="3-46-0"),b=meshes.find(o=>o.userData.group===46&&o.userData.label==="");if(!m||!b||meshes.some(o=>o.name==="添付1 北のアーチ"))return;const source=m.material.uniforms.nomoRGB;if(!source||m.geometry.attributes.position.count!==34752)return;const rgb=new T4.Vector3;const cue={get value(){const{x:r,y:g,z:b2}=source.value,hi=Math.max(1e-4,r,g,b2);const x=r/hi,y=g/hi,z=b2/hi;const yellow=x*Math.min(1,3.4*y)*(1-z);const green=y*(1-x)*(1-z);const violet=x*z*(1-y);return rgb.set(Math.pow(x,.74-.267*green),Math.pow(y,.76-.481*yellow-.268*z),Math.pow(z,.666+.181*green-.411*violet)).multiplyScalar(hi)}};const P=[],C=[],U=[],J=[],cuts=[];const V=(...a)=>new T4.Vector3(...a),mix=(a,b2,t)=>a.clone().lerp(b2,t);function emit(p,c,k,t=0){P.push(p.x,p.y,p.z);C.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);U.push(k,t);return U.length/2-1}function quad(a,b2,c,d,col,k=0){const i=emit(a,col,k);emit(b2,col,k);emit(c,col,k);J.push(i,i+1,i+2);if(d){emit(d,col,k);J.push(i,i+2,i+3)}}const seq=(a,b2)=>Array.from({length:b2-a+1},(_,i)=>i+a);function strip(mesh,indices,trim,expected){const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array,kill=new Set(indices),edges=new Set(trim);const fold=new Set((mesh===m?[[29985,30014,30046],[29985,30046,30047],[30046,30048,30049],[30046,30047,30049]]:[[4497,4498,4515],[4498,4515,4517],[4515,4517,4531],[4515,4530,4531]]).map(t=>t.join("/")));let full=0;for(let j=0;j<I.length;j+=3){const i=I[j],a=I[j+1],b2=I[j+2];if(i===a||a===b2||b2===i)continue;if((mesh===m?i>=29985:i>=4497)&&fold.has([i,a,b2].sort((u2,v)=>u2-v).join("/"))||mesh===m&&(i===29953&&a===29954&&b2===29955||i===30035&&a===30045&&b2===30046||i===30014&&a===30035&&b2===30046)||mesh!==m&&(i===4515&&a===4489&&b2===4497||i===4489&&a===4515&&b2===4516||i===4528&&a===4516&&b2===4515||i===4530&&a===4528&&b2===4515)){cuts.push([I,j]);full++;continue}if(kill.has(i)&&kill.has(a)&&kill.has(b2)){if(i===4529&&a===4528&&b2===4540)continue;cuts.push([I,j]);full++}else if(edges.has(i)&&edges.has(a)&&edges.has(b2)){const pts=[i,a,b2].map(i2=>V().fromBufferAttribute(p,i2));const dist=q=>.851*(q.z+8.69)+.525*(q.x-504);if(pts.every(q=>dist(q)>=-.002))continue;const kept=[];for(let k=0;k<3;k++){const u2=pts[k],v=pts[(k+1)%3],d=dist(u2),e=dist(v);if(d>=0)kept.push(u2);if(d<0!==e<0)kept.push(mix(u2,v,d/(d-e)))}if(kept.length>=3)quad(...kept.slice(0,3),kept[3],13092550,4);cuts.push([I,j])}}return full===expected}if(!strip(m,[29542,29545,29547,29548,29549,29855,29858,...seq(29860,29892),...seq(29935,29947),...seq(29956,29984),...seq(30020,30029),30035,30044,30045],[29533,29534,29535,29536,29537,...seq(29539,29547),29565,29566,29567,29570],70))return;if(!strip(b,[4477,4483,4484,4489,4511,4512,4513,4514,4516,...seq(4523,4529),4540,4541,4542],[4408,4420,4430,4449,4450,4451],28))return;const up=V(0,1,0);function tube(pts,r,col,k,num,closed=false){const origin=P.length/3,N=pts.length;for(let i=0;i<N;i++){const z=pts[closed?(i+1)%N:Math.min(i+1,N-1)].clone().sub(pts[closed?(i+N-1)%N:Math.max(i-1,0)]).normalize();const a=z.clone().cross(closed?V(-.6,0,-.8):V(1,0,0)).normalize(),b2=z.clone().cross(a);for(let n=0;n<num;n++){const t=2*Math.PI*n/num;emit(pts[i].clone().addScaledVector(a,r*Math.cos(t)).addScaledVector(b2,r*Math.sin(t)),col,k);if(!closed&&i===N-1)continue;const j=origin+i*num,l=origin+(i+1)%N*num,h=(n+1)%num;J.push(j+n,l+n,j+h,j+h,l+n,l+h)}}}const metal=8947601;const frame=nomoCloth(m,b,light,cue);if(!frame)return;const{arch,ties}=frame;shadeBetween(frame.veil,light);for(const[a,b2,r]of ties)tube([a,b2],r,metal,0,6);const heads=[[[483.839,7.368,3.934],[488.316,8.547,3.762]],[[484.379,5.539,12.671],[487.708,7.704,12.645]],[[483.269,7.854,21.917],[487.669,9.928,22.032]]];for(const[i,[x,z]]of forks.entries()){const joint=V(x,4.146,z);tube([V(x,-.032,z),joint],.147,11053485,0,12);for(const q of heads[i])tube([joint,V(...q)],.129,11514552,0,10);tube([V(x,4.06,z),V(x,4.19,z)],.171,7632771,0,12)}const u=(a,h,d=0)=>V(...northPoint(a,h,d));quad(u(3.45,-.04,-.28),u(4.53,-.04,-.28),u(3.63,2.61,-.28),null,1052438);const edge2=[eave.A,eave.B,eave.C,eave.D];for(const j of[0,1,3]){const[a,d]=edge2[j],[c,e]=edge2[(j+1)%4];quad(u(a,SOFFIT-.012,d),u(c,SOFFIT-.012,e),u(c,ROOF,e),u(a,ROOF,d),11316917,4)}quad(...edge2.map(([a,d])=>u(a,ROOF,d)),12368576,0);const tail=[eave.C,[20.28,-7.45],[19.35,-8.03]];for(let j=0;j<2;j++)quad(u(tail[j][0],SOFFIT-.012,tail[j][1]),u(tail[j+1][0],SOFFIT-.012,tail[j+1][1]),u(tail[j+1][0],8.08,tail[j+1][1]),u(tail[j][0],8.08,tail[j][1]),11316917,4);quad(u(14.55,8.08,0),u(eave.C[0],8.08,eave.C[1]),u(20.28,8.08,-7.45),u(19.35,8.08,-8.03),12368576,0);const down=downlights.map(q=>{const[x,,z]=northPoint(q[0],0,q[1]);return[x,z]});for(const[x,z]of down){const disc=(r,a,dy)=>V(x+r*Math.cos(a),SOFFIT-dy,z+r*Math.sin(a));for(let i=0;i<8;i++){const a=i*Math.PI/4,b2=(i+1)*Math.PI/4;quad(disc(.067,a,.002),disc(.067,b2,.002),disc(.046,b2,.016),disc(.046,a,.016),5919563);quad(disc(.046,a,.013),disc(.046,b2,.013),V(x,SOFFIT-.013,z),null,15658211,7)}}for(const[x,z]of columns){tube([V(x,-.04,z),V(x,SOFFIT+.01,z)],.15925,10526627,0,18);tube([V(x,-.04,z),V(x,.02,z)],.2,7435132,0,18)}for(const[x,z]of columns){const root=V(x,ROOF,z),joint=V(x,9.62,z);tube([root,joint],.103,8750224,1,8);for(const s of[-1,1])tube([joint,arch(x>495?s>0?0:.167:s>0?.7:.917,x>495?14:16,0)],.091,9013395,1,8)}for(const t of[.075,.285,.495,.705,.915]){const base=u(eave.B[0]*t,ROOF,eave.A[1]-(eave.A[1]-eave.B[1])*t-.3);const axis=V(-.484,.541,-.681),a=base.clone().addScaledVector(up,.143);tube([base,a],.047,2434350,0,6);for(const s of[-1,1]){const h=a.clone().add(V(.096*s,0,-.072*s)),tip=h.clone().addScaledVector(axis,.13);tube([h,tip],.088,2697268,0,8);tube([tip,tip.clone().addScaledVector(axis,.023)],.079,13682879,5,8);const dx=V(.062,0,-.044),dy=V().crossVectors(axis,dx);quad(tip.clone().sub(dx).sub(dy),tip.clone().add(dx).sub(dy),tip.clone().add(dx).add(dy),tip.clone().sub(dx).add(dy),14868432,5)}}function flood(x,y,z){const center2=V(x,y,z);const axis=V(-.834,.552,0),rise=V(.552,.834,0);function corners(depth,s){return[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b2])=>center2.clone().addScaledVector(axis,depth).addScaledVector(rise,a*s).add(V(0,0,b2*s)))}const root=corners(-.092,.123),lip2=corners(.117,.134),face=corners(.058,.115);tube([V(x,4.9,z),center2],.031,6842993,0,6);quad(...root,5658979);quad(...face,14737369,5);for(let i=0;i<4;i++){const j=(i+1)%4;quad(root[i],root[j],lip2[j],lip2[i],6842992)}}for(let i=0;i<11;i++){const z=3.04+i*2.27;flood(z<13?486.42-.024*z:487.98-.024*z,5.128,z)}const u0=(w,h,d)=>V(471.8-.695*w-.719*d,h,-17.15+.719*w-.695*d);const layer=document.createElement("canvas");layer.width=1024;layer.height=1024;const ctx=record(layer);ctx.fillStyle="#f9f8f7";ctx.fillRect(0,0,1024,1024);const word=(text,x,y,w,h,font,color)=>{ctx.font=font;ctx.fillStyle=color;ctx.textAlign="left";ctx.textBaseline="alphabetic";const q=ctx.measureText(text);ctx.save();ctx.translate(x,y);ctx.scale(w/(q.actualBoundingBoxLeft+q.actualBoundingBoxRight),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent));ctx.fillText(text,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);ctx.restore()};ctx.save();ctx.scale(1024/1600,512/760);ctx.translate(0,-238);word("Panasonic Group Pavilion",566,390,488,41,'400 60px "Helvetica Neue",Arial,sans-serif',"#2a469f");{const K={T:[.74,"M0 0H.74M.37 0V1"],h:[.58,"M0 0V1M0 .62Q.05 .32 .3 .32Q.58 .32 .58 .62V1"],e:[.64,"M.02 .66H.62Q.6 .32 .32 .32Q0 .34 0 .66Q0 1 .34 1Q.52 1 .6 .87"],L:[.54,"M0 0V1H.54"],a:[.54,"M.05 .42Q.14 .32 .3 .32Q.54 .32 .54 .56V1M.54 .62H.26Q0 .63 0 .81Q0 1 .24 1Q.46 1 .54 .82"],n:[.56,"M0 .32V1M0 .62Q.05 .32 .3 .32Q.56 .32 .56 .62V1"],d:[.64,"M.64 0V1M.64 .66A.32 .34 0 1 0 0 .66A.32 .34 0 1 0 .64 .66"],o:[.68,"M.68 .66A.34 .34 0 1 0 0 .66A.34 .34 0 1 0 .68 .66"],f:[.38,"M.38 0Q.16 -.04 .16 .24V1M0 .34H.36"],N:[.7,"M0 1V0L.7 1V0"],O:[.96,"M.96 .5A.48 .5 0 1 0 0 .5A.48 .5 0 1 0 .96 .5"],M:[.84,"M0 1V0L.42 .6L.84 0V1"]};const gap=.26,line=[..."The Land of NOMO"];let x=0;const put=[];for(const c of line){if(c===" "){x+=.26;continue}put.push([x,K[c][1]]);x+=K[c][0]+gap}const wide=685-5,k=wide/(x-gap);ctx.save();ctx.translate(471.5,855);ctx.strokeStyle="#2443a4";ctx.lineWidth=8.4;ctx.lineCap="round";ctx.lineJoin="round";for(const[at,path]of put)outline(ctx,path,"#2443a4",{wide:8.4,map:(x2,y)=>[k*.94*x2+at*k,52*y]});ctx.restore()}const wire="#5d5d66",ribbon=list=>{const P2=[];for(let i=0;i+1<list.length;i++){const[p0,p1,p2,p3]=[list[Math.max(0,i-1)],list[i],list[i+1],list[Math.min(list.length-1,i+2)]];for(let k=0;k<12;k++){const t=k/12;P2.push(p1.map((v,j)=>.5*(2*v+(p2[j]-p0[j])*t+(2*p0[j]-5*v+4*p2[j]-p3[j])*t*t+(3*v-p0[j]-3*p2[j]+p3[j])*t*t*t)))}}P2.push(list[list.length-1]);const E=P2.map(([x,y,w],i)=>{const a=P2[Math.max(0,i-1)],b2=P2[Math.min(P2.length-1,i+1)],l=Math.hypot(b2[0]-a[0],b2[1]-a[1])||1;return[x,y,-(b2[1]-a[1])/l*w,(b2[0]-a[0])/l*w]});for(let k=0;k<10;k++){const s=Math.cos(k*Math.PI/9);ctx.strokeStyle=wire;ctx.lineWidth=k%9?1.5:2;ctx.beginPath();for(const[x,y,u2,v]of E)ctx.lineTo(x+u2*s,y+v*s);ctx.stroke()}for(const[e,n]of[[E[0],E[1]],[E[E.length-1],E[E.length-2]]]){const r=Math.hypot(e[2],e[3]),g=Math.atan2(e[1]-n[1],e[0]-n[0]);if(r<4)continue;ctx.strokeStyle=wire;for(let k=0;k<5;k++){const q=Math.cos(k*Math.PI/9)*r;ctx.lineWidth=k?1.5:2;ctx.beginPath();ctx.ellipse(e[0],e[1],q*.8,q,g,-Math.PI/2,Math.PI/2);ctx.stroke()}}};ribbon([[464,538,34],[452,585,40],[432,640,38],[408,690,27],[384,722,9],[368,733,0],[345,741,-12],[318,746,-21],[290,749,-22]]);ribbon([[576,532,24],[612,531,25],[650,533,16],[692,535,0],[728,533,-11],[768,531,-15]]);ribbon([[622,568,37],[626,615,43],[638,665,38],[655,700,22],[674,716,5],[684,723,0],[704,735,-13],[730,744,-22],[760,748,-23]]);ribbon([[566,626,14],[596,626,14],[640,626,0],[680,625,-13],[722,623,-22],[758,622,-24]]);ribbon([[946,692,18],[954,655,22],[944,616,23],[920,592,17],[888,585,9],[862,599,3],[848,624,0],[845,650,-4],[856,672,-11],[874,679,-14],[896,672,-17]]);ribbon([[1079,572,20],[1063,615,28],[1059,660,29],[1070,700,18],[1090,727,4],[1099,735,0],[1120,750,-14],[1165,759,-21],[1226,756,-20]]);ribbon([[1132,518,19],[1172,511,19],[1212,514,16],[1242,526,8],[1266,542,0],[1284,570,-16],[1296,615,-29],[1296,660,-30],[1286,700,-22]]);const lens=(x,y,a,b2,t)=>{ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.strokeStyle=wire;for(let k=0;k<=4;k++){const q=a*(k?Math.cos(k*Math.PI/8):1);ctx.lineWidth=k?1.5:2;ctx.beginPath();ctx.ellipse(0,0,Math.max(.01,q),b2,0,0,Math.PI*2);ctx.stroke()}ctx.restore()};lens(1185,588,52,20,-.2);lens(1161,635,27,20,0);lens(1173,686,55,21,-.06);lens(1228,642,15,16,0);for(const[y,k]of[[611,1],[659,-1]]){ctx.strokeStyle=wire;ctx.lineWidth=1.5;for(let e=-3;e<4;e++){ctx.beginPath();ctx.moveTo(1165+e*7,y-7*k);ctx.lineTo(1164+e*1.5,y);ctx.lineTo(1163+e*6,y+7*k);ctx.stroke()}}ctx.restore();word("Panasonic Group",354,735,317,26,'400 60px "Helvetica Neue",Arial,sans-serif',"#2a469f");const letters=new T4.CanvasTexture(layer);letters.anisotropy=4;const lip=i=>{const a=i*Math.PI/40,k=v=>Math.sign(v)*Math.abs(v)**(2/2.8);return[1.47*k(Math.cos(a)),i%40?1.4*k(Math.sin(a)):0]};const rim=(i,s)=>{const[x,h]=lip(i);return emit(u0(x,h,.098*s),s>0?16777215:15395309,9.5+s*x/2.944,(s>0?.5:1)-h/2.8)};const center=emit(u0(0,0,.098),16777215,9.5,.5),back=emit(u0(0,0,-.098),15395309,9.5,1);for(let i=0;i<=40;i++){const[x,h]=lip(i),front=rim(i,1),rear=rim(i,-1);if(i>0){J.push(center,front-2,front,back,rear,rear-2);const a=V().fromArray(P,(front-2)*3),b2=V().fromArray(P,(rear-2)*3);quad(a,b2,u0(x,h,-.098),u0(x,h,.098),14210516);if(i!==40){rim(i,1);rim(i,-1)}}}const type=document.createElement("canvas");type.width=1024;type.height=152;const pen=record(type);pen.fillStyle="rgb(12,64,174)";pen.font='900 181px "Arial Black",Arial,sans-serif';pen.textAlign="center";pen.fillText("Panasonic",512,142,1e3);const eastText=new T4.CanvasTexture(type);eastText.anisotropy=4;function fascia(s,y){return V(504.06-.529*s+.027,y,-8.7-.849*s-.017)}const ix=emit(fascia(1.12,SOFFIT+.15),16777215,11,0);emit(fascia(6.95,SOFFIT+.15),16777215,12,0);emit(fascia(6.95,SOFFIT+1.01),16777215,12,1);emit(fascia(1.12,SOFFIT+1.01),16777215,11,1);J.push(ix,ix+1,ix+2,ix,ix+2,ix+3);const geo=new T4.BufferGeometry;for(const[key,list,n]of[["position",P,3],["color",C,3],["uv",U,2]])geo.setAttribute(key,new T4.Float32BufferAttribute(list,n));geo.setIndex(J);const mat=light.material(0,null,[1,1,1],true);mat.uniforms.nomoCapture=capturing;mat.uniforms.northRGB=cue;mat.uniforms.eastText={value:eastText};mat.uniforms.northSign={value:letters};const hook="vec3 base=tint*col;",end="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";mat.uniforms.northEntry={get value(){return light.closing?0:1}};mat.fragmentShader="uniform sampler2D eastText;uniform float northEntry,nomoCapture;uniform sampler2D northSign;uniform vec3 northRGB;\n"+mat.fragmentShader.replace("void main(){","void main(){"+columnCut).replace(hook,hook+`
   // 鼻隠しの折板。夜の東正面の自己相関で、平らな帯0.117mごとに細い溝が入る。
   if(U.x>3.5&&U.x<4.5&&P.y>7.3&&P.y<8.63&&abs(n.y)<.18){
    float t=dot(P.xz,vec2(n.z,-n.x)),w=max(fwidth(t),.0003),d=abs(fract(t/.117+.5)-.5)*.117;
    base=vec3(.675,.682,.71)*(1.-.68*(1.-smoothstep(.006-.5*w,.006+.5*w+.0004,d))*min(1.,.012/w));
    gloss=.06;
   }
   float northWord=0.;
   if(U.x>10.5){
    northWord=texture2D(eastText,vec2(U.x-11.,U.y)).a;
    if(northWord<.33)discard;
    base=vec3(.047,.251,.682);
   }else if(U.x>8.5){
    base=texture2D(northSign,vec2(U.x-9.,1.-U.y)).rgb;
    float line=smoothstep(.122,.1425,U.y)*(1.-smoothstep(.359,.377,U.y));
    northWord=line*clamp((.97255-base.g)*2.72,0.,1.);
   }else if(U.x>4.5&&U.x<8.5){
    base=vec3(.813);
   }else if(U.x>3.5&&U.x<4.5&&!(P.y>7.3&&P.y<8.63)){
    float q=dot(P.xz,vec2(-.851,.525))/.117;
    float amp=1.-smoothstep(.135,.48,fwidth(q));
    base*=.948-.054*cos(q*6.28318)*amp;
    gloss=.041;
   }else if(U.x>.5){
    float edge=pow(1.-abs(dot(n,view)),2.);
    base=mix(base,vec3(.93,.91,.94),.41*edge);
    gloss=.117;
   }`).replace(end,`
   float on=max(night,after);
   float entryOn=northEntry*on;
   float fixture=1.-smoothstep(.03,1.75,P.y);
   if(U.x>4.5&&U.x<5.5)result+=northRGB*on*9.46;
   float incidence=.35+.65*abs(dot(n,normalize(vec3(.39,-.81,.45))));
   if(U.x>6.5&&U.x<7.5){
    result+=entryOn*vec3(4.8,2.56,.973);
   }else if(U.x>10.5){
    // 夜は文字の面が白く、縁だけ青い（b15、b17）。
    result+=on*northWord*mix(vec3(.12,.5,2.2),vec3(1.75,2.02,2.45),smoothstep(.62,.97,northWord));
   }else if(U.x>8.5){
    result+=entryOn*northWord*vec3(.59,1.48,1.66);
   }else if(U.x>.5&&U.x<2.5){
    float film=step(1.5,U.x);
    float fold=.45+.55*abs(dot(n,view));
    float gain=mix(.47,.62,film)*(.6+.4*fold)*(.78+.22*U.y);
    result+=northRGB*on*(gain+.35*fixture)*incidence;
   }else if(U.x>3.5&&U.x<4.5&&P.y>7.3&&P.y<8.63){
    // b15・b17。文字の周囲は生成り、正面側は外皮の光を受ける。折板の溝は残す。
    float eastFace=abs(dot(n.xz,vec2(.851,-.525)));
    result+=entryOn*base*mix(vec3(.21,.224,.245)+.095*northRGB,vec3(.51,.41,.305),eastFace);
   }else if(U.x<.5&&P.y<7.38){
    // b15・b36・b37。柱は床側の暖色と外皮側の投光を分け、円周の明暗を残す。
    float nearPost=min(length(P.xz-vec2(499.32,-14.3)),length(P.xz-vec2(492.34,-7.83)));
    if(nearPost<.22){
     float inward=.5+.5*dot(n.xz,vec2(.525,.851));
     result+=entryOn*base*(vec3(.18,.17,.162)+vec3(.41,.264,.128)*inward
      +.27*northRGB*(1.-inward)+.17*pow(max(0.,1.-abs(dot(n,view))),3.));
    }
   }
  `+end);const part=new T4.Mesh(geo,mat);mat.addEventListener("dispose",()=>{letters.dispose();eastText.dispose()});part.name="添付1 北のアーチ";part.userData.group=46;sheet(part,type,light,{uv:(u2,v)=>u2>10.5?[u2-11,v]:null,tail:"result+=max(night,after)*vec3(1.75,2.02,2.45);",name:"添付1 東の庇のPanasonicの字"});sheet(part,layer,light,{uv:(u2,v)=>u2>8.4&&u2<10.5?[u2-9,1-v]:null,tail:"result+=max(night,after)*vec3(.3,.75,.84);",name:"添付1 館名板の字"});for(const src of[m,b]){const mat2=src.material,mark="fixtures=facadeLight(P,n,view,base,sampleGrit);";if(mat2.fragmentShader.includes(mark))mat2.fragmentShader=mat2.fragmentShader.replace(mark,mark+`
    if(P.x>479. && P.x<505. && P.z<29. && P.z> -20. && P.y>5.){
      float shield=(1.-smoothstep(27.5,29.,P.z))*smoothstep(5.,5.8,P.y);
      fixtures*=1.-.971*shield;
    }
    // 旧外皮の投影が西の扉脇に残るのを止める。鏡面と開口自体は残す。
    if(P.x>485.3&&P.x<491.8&&P.z>12.73&&P.z<29.&&P.y<=5.13)fixtures*=.072;
    // 東の折板壁の小庇。夜の東正面では色の付いた光を受けていない。
    if(P.x>503.&&P.x<509.&&P.z> -9.&&P.z< -1.&&P.y>2.8&&P.y<3.3)fixtures*=.03;`)}for(const[a,j]of cuts)a[j+1]=a[j+2]=a[j];b.geometry.index.needsUpdate=m.geometry.index.needsUpdate=true;meshes.push(frame.mist,part,...nomoLowerNorth(light,cue),frame.pipes,frame.veil)}function shadeBetween(veil,light){const geo=veil.geometry,mat=veil.material,M=veil.instanceMatrix.array;const mark="P=world.xyz;",band="result=result*.67+(1.-on)*(.185+.25*beam)*sheen*base;";if(!mat.vertexShader.includes(mark)||!mat.fragmentShader.includes(band))return;const n=veil.count;const upper=new Float32Array(4*n),lower=new Float32Array(4*n);const centres=[];for(let i=0;i<n;i++){const k=16*i,h=Math.hypot(M[k],M[k+1],M[k+2]);const v=Math.hypot(M[k+4],M[k+5],M[k+6]);centres.push([M[k+12],M[k+13],M[k+14],.469*Math.sqrt(h*v)])}for(let i=0;i<n;i++){const[x,y,z,r]=centres[i];let up=4.21*r,down=up;for(let k=0;k<n;k++){const centre=centres[k],dy=centre[1]-y;if(Math.abs(dy)<.41*r||Math.abs(dy)>3.4*r)continue;const dx=centre[0]-x,dz=centre[2]-z;const distance=(dx*dx+dz*dz)*1.4+dy*dy;if(distance>3.51*(r+centre[3])**2)continue;const score=distance/(r+centre[3]);if(dy>0&&score<up){upper.set(centre,4*i);up=score}if(dy<0&&score<down){lower.set(centre,4*i);down=score}}}geo.setAttribute("nomoAbove",new T4.InstancedBufferAttribute(upper,4));geo.setAttribute("nomoBelow",new T4.InstancedBufferAttribute(lower,4));mat.vertexShader=`
   attribute vec4 nomoAbove,nomoBelow;
   uniform vec3 sun;
   varying vec2 nomoShade;
   float nomoFilter(vec3 p,vec4 other,vec3 lightDir){
     if(other.w<=.02)return 0.;
     vec3 ray=other.xyz-p;
     float along=dot(ray,lightDir);
     float miss=length(ray-lightDir*along);
     float r=other.w;
     return (1.-smoothstep(.36*r,1.25*r,miss))*smoothstep(.02,r,along)
       *(1.-smoothstep(1.7*r,4.4*r,along));
   }
 `+mat.vertexShader.replace(mark,mark+`
   vec3 lamp=normalize(vec3(.31,-.843,.471));
   float local=1.-smoothstep(24.,55.,length(cameraPosition-P));
   nomoShade=local*vec2(nomoFilter(P,nomoAbove,sun),nomoFilter(P,nomoBelow,lamp));
 `);mat.uniforms.nomoOpen={get value(){return light.closing?0:1}};mat.fragmentShader="uniform float nomoOpen;varying vec2 nomoShade;\n"+mat.fragmentShader.replace(band,band+`
   result*=1.-.236*nomoShade.x*(1.-on);
   result+=on*nomoOpen*sheen*(1.-.274*nomoShade.y)
    *(.52*toe*(.38+.62*beam)+(.17+.46*toe)*edge+.41*glitter*lightBand);`).replace("result+=nomoLight*on*(.329+.526*beam+.402*toe+.214*led)","result+=nomoLight*on*(.329+(.526*beam+.402*toe+.214*led)*(1.-.274*nomoShade.y))")}export{X0,Z0,CU,CV,toWorld,toPlan,north,vestibule,pond,forest,sky,skyPoint,link,epilogue,earth,recess,along,doors,solid,roomAt,levelAt,SOFFIT,ROOF,PITCH,northPoint,HIGH,CORNER,westWall,eave,nomoShell,arches,sheets,nomoSteps,nomoFanBlocked,nomoFan};
