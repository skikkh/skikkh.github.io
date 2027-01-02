import{air,shade,varying,vert}from"./piece-BGZQROOH.js";import*as T from"./lib/three.module.min.js";function frame(ox,oz,degrees){const c=Math.cos(degrees*Math.PI/180),s=Math.sin(degrees*Math.PI/180);return{ox,oz,c,s,turn:(u,v,more)=>frame(ox+u*c-v*s,oz+u*s+v*c,degrees+more),at:(u,y,v)=>[ox+u*c-v*s,y,oz+u*s+v*c],inside:(x,z)=>[(x-ox)*c+(z-oz)*s,(z-oz)*c-(x-ox)*s]}}var site={F:frame(95.55,-257.62,9.2),A:frame(100.93,-256.05,9.03),B:frame(95.42,-246.68,9.44),R:frame(95.08,-234.85,18.7)};var M={paint:0,deck:1,turf:2,guide:3,carpet:4,metal:5,sheet:6,lamp:7,cloth:8,wall:9,sign:10,blind:11,mural:12,reed:13,film:14,gel:15};var Z={open:0,tent:1,lounge:2,studio:3,rest:4};function assembly(){const pos=[],nor=[],rgb=[],uv=[],idx=[];let F2=site.F,zone=0,kind=0;const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const unit=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};function vertex(p,n,k){pos.push(...F2.at(...p));nor.push(n[0]*F2.c-n[2]*F2.s,n[1],n[0]*F2.s+n[2]*F2.c);rgb.push(...k);uv.push(kind,zone);return pos.length/3-1}const me={use(f,z,k=0){F2=f;zone=z;kind=k;return me},kind(k){kind=k;return me},face(points,k,normal){const n=normal||unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));const a=points.map(p=>vertex(p,n,k));for(let i=2;i<a.length;i++)idx.push(a[0],a[i-1],a[i]);return me},box(u0,u1,y0,y1,v0,v1,k,skip=""){const f=(id,p,n)=>{if(!skip.includes(id))me.face(p,k,n)};f("u-",[[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0]],[-1,0,0]);f("u+",[[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],[u1,y0,v1]],[1,0,0]);f("y-",[[u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1]],[0,-1,0]);f("y+",[[u0,y1,v0],[u0,y1,v1],[u1,y1,v1],[u1,y1,v0]],[0,1,0]);f("v-",[[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],[u1,y0,v0]],[0,0,-1]);f("v+",[[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]],[0,0,1]);return me},bar(p,q,w,h,k,caps=true){const d=unit(sub(q,p));let side=Math.abs(d[1])>.999?[1,0,0]:unit(cross(d,[0,1,0]));const up=unit(cross(side,d));const c=(o,i,j)=>[0,1,2].map(t=>o[t]+side[t]*w*.5*i+up[t]*h*.5*j);const r=[[-1,-1],[1,-1],[1,1],[-1,1]],ns=[up.map(e=>-e),side,up,side.map(e=>-e)];for(let i=0;i<4;i++){const a=r[i],b=r[(i+1)%4];me.face([c(p,...a),c(p,...b),c(q,...b),c(q,...a)],k,ns[i])}if(caps){me.face(r.map(e=>c(p,...e)),k,d.map(e=>-e));me.face(r.map(e=>c(q,...e)),k,d)}return me},rod(p,q,r0,r1,k,sides=8,caps=true){const d=unit(sub(q,p)),side=Math.abs(d[1])>.999?[1,0,0]:unit(cross(d,[0,1,0])),up=cross(side,d);const a=[],b=[];for(let i=0;i<sides;i++){const t=i/sides*Math.PI*2,n=[0,1,2].map(j=>side[j]*Math.cos(t)+up[j]*Math.sin(t));a.push(vertex([0,1,2].map(j=>p[j]+n[j]*r0),n,k));b.push(vertex([0,1,2].map(j=>q[j]+n[j]*r1),n,k))}for(let i=0;i<sides;i++){const j=(i+1)%sides;idx.push(a[i],b[i],a[j],b[i],b[j],a[j])}if(caps){for(const[o,r,n]of[[p,r0,d.map(e=>-e)],[q,r1,d]])if(r>.004)me.face(Array.from({length:sides},(_,i)=>{const t=i/sides*Math.PI*2;return[0,1,2].map(j=>o[j]+(side[j]*Math.cos(t)+up[j]*Math.sin(t))*r)}),k,n)}return me},extrude(axis,profile,from,to,k,closed=true,caps=true){const P=(e,t)=>axis==="u"?[t,e[1],e[0]]:[e[0],e[1],t];const count=closed?profile.length:profile.length-1;for(let i=0;i<count;i++){const a=profile[i],b=profile[(i+1)%profile.length];me.face([P(a,from),P(b,from),P(b,to),P(a,to)],k)}if(caps&&closed){me.face(profile.map(e=>P(e,from)),k);me.face(profile.map(e=>P(e,to)),k)}return me},drape(from,to,y0,y1,folds,depth,k,shape=(t,h)=>t,rows=1,steps=6){const n=folds*steps,du=to[0]-from[0],dv=to[1]-from[1],l=Math.hypot(du,dv),nx=-dv/l,nz=du/l;const row=[];for(let j=0;j<=rows;j++){const h=j/rows,line=[];for(let i=0;i<=n;i++){const t=i/n,s=shape(t,h),w=Math.sin(t*folds*Math.PI*2)*depth,g=Math.cos(t*folds*Math.PI*2)*depth*folds*Math.PI*2/l;const nn=unit([nx-g*du/l,0,nz-g*dv/l]);const shadeFold=.8+.2*Math.sin(t*folds*Math.PI*2);line.push(vertex([from[0]+du*s+nx*w,y0+(y1-y0)*h,from[1]+dv*s+nz*w],nn,k.map(e=>e*shadeFold)))}row.push(line)}for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const[a,b]=[row[j],row[j+1]];idx.push(a[i],a[i+1],b[i],a[i+1],b[i+1],b[i])}return me},get triangles(){return idx.length/3},geometry(){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();g.computeBoundingBox();return g}};return me}var hallLight=`
uniform float captureFloor;
const vec2 siteO=vec2(95.55,-257.62),siteU=vec2(.987136,.159881);
const vec2 roomO=vec2(95.42,-246.68),roomU=vec2(.986458,.164015);
const vec2 restO=vec2(95.08,-234.85),restU=vec2(.947210,.320613);
vec2 local(vec2 p,vec2 o,vec2 e){vec2 d=p-o;return vec2(dot(d,e),dot(d,vec2(-e.y,e.x)));}
float grit(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
// 継ぎ目。遠くでは幅に応じて平均の濃さへ寄せる。
float seam(float x,float w){
  float f=fwidth(x),d=.5-abs(fract(x)-.5);
  return mix(1.-smoothstep(w-f*.5,w+f*.5,d),w*2.,smoothstep(.22,.7,f));
}
// ラウンジの窓と戸口から外へ出る夜の光。
vec3 windowGlow(vec3 n){
  vec2 q=local(P.xz,roomO,roomU);
  float away=max(0.,-q.x),run=max(max(-q.y,q.y-9.6),0.);
  float face3=.55+.45*dot(n,normalize(vec3(roomU.x,.35,roomU.y)));
  return step(q.x,.25)*vec3(.44,.435,.375)*exp(-away*.27-run*.55)*face3;
}
void daylight(vec3 n,int zone,float late,out vec3 noon,out vec3 dark){
  float beam=lightAt(P,n)*sat(dot(n,sun));
  if(zone==0){
    noon=vec3(.375,.425,.496)*(.89+.21*n.y)+vec3(.93,.835,.691)*beam;
    dark=vec3(.205,.185,.225)*(.82+.18*n.y)+windowGlow(n);
  }else if(zone==1){
    // 膜を透けた光が上から、開いた四周の光が横から回る。
    noon=vec3(.81,.79,.725)*(.83+.15*n.y)+vec3(.80,.72,.60)*beam;
    dark=vec3(.205,.185,.215)*(.86+.14*n.y)+windowGlow(n);
  }else if(zone==2){
    vec2 q=local(P.xz,roomO,roomU);
    float lamp=.74+.10*n.y;
    float side=sat(.5-.5*dot(n.xz,roomU))*exp(-max(0.,q.x)*.36);
    float corner=smoothstep(-.12,.62,P.y-.54)*.13+.87;
    noon=(vec3(.985,1.,1.)*lamp+vec3(.37,.345,.335)*side)*corner;
    dark=vec3(.83,.835,.80)*lamp*corner;
  }else if(zone==4){
    // 飲み物の小部屋。北のガラス戸から入る光が奥へ弱まる。夜の様子は未確認で控えめに保つ。
    vec2 q=local(P.xz,restO,restU);
    float day=exp(-max(0.,q.y-21.2)*.24),front=.5-.5*dot(n.xz,vec2(-restU.y,restU.x));
    noon=vec3(.50,.505,.495)*(.86+.12*n.y)+vec3(.40,.395,.375)*day*(.35+.65*front);
    dark=vec3(.30,.30,.295)*(.86+.14*n.y);
  }else{
    noon=vec3(.965,.975,1.)*(.80+.115*n.y)*(smoothstep(-.12,.62,P.y-.54)*.1+.9);
    dark=vec3(.27,.27,.285)*(.86+.14*n.y);
  }
}
`;function finish(light){return new T.ShaderMaterial({name:"C06 部材",uniforms:{...light.uniforms},vertexShader:floorVert,vertexColors:true,side:T.DoubleSide,fragmentShader:varying+air+shade+hallLight+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 face=normalize(toolNormal),v=normalize(cameraPosition-P),n=face;
  if(dot(n,v)<0.)n=-n;
  int kind=int(U.x+.5),zone=int(U.y+.5);
  float late=max(night,smoothstep(.05,.88,after));
  vec3 base=col,extra=vec3(0.);
  vec2 q=local(P.xz,siteO,siteU);
  float blur=length(fwidth(P));
  if(kind==1){
    // 溝の並ぶ樹脂木デッキ。板は南北に通る。
    float x=q.x/.145,id=floor(x),y=q.y/1.82+grit(vec2(id,3.))*.9;
    float tone=grit(vec2(id+41.,floor(y)+17.));
    base*=.93+.14*mix(.5,tone,1.-smoothstep(.04,.6,fwidth(x)));
    base*=1.-.09*seam(x*7.,.16)*(1.-smoothstep(.002,.012,blur));
    if(n.y>.5)base*=1.-.56*seam(x,.022)-.42*seam(y,.0016);
  }else if(kind==2){
    float close=1.-smoothstep(.003,.02,blur);
    base*=.90+.20*grit(floor(P.xz*61.))*(1.-smoothstep(.008,.05,blur))+.24*(grit(floor(P.xz*vec2(310.,190.)))-.4)*close;
    base*=1.-.05*seam(q.x/2.,.006);
  }else if(kind==3){
    // 30cm角の誘導用・警告用ブロック。色の濃淡ではなく突起の陰で見せる。
    vec2 t=q/.30,c=fract(t*5.)-.5;
    float r=length(c),w=max(fwidth(t.x),fwidth(t.y))*5.;
    float bump=(1.-smoothstep(.29,.29+w,r))*(1.-smoothstep(.3,.9,w));
    base*=1.+.07*bump-.16*(smoothstep(.25,.33,r)-smoothstep(.33,.43+w,r))*(1.-smoothstep(.2,.7,w));
    base*=1.-.25*max(seam(t.x,.012),seam(t.y,.012));
  }else if(kind==4){
    vec2 r=local(P.xz,roomO,roomU);
    vec2 w=floor(r*vec2(118.,150.));
    float close=1.-smoothstep(.002,.013,blur);
    base*=.92+.16*grit(floor(r*vec2(9.,47.)))*(1.-smoothstep(.01,.05,blur))+.36*(grit(w)-.42)*close;
    base*=1.-.13*max(seam(r.x*2.,.007),seam(r.y*2.,.007));
  }else if(kind==5){
    vec3 r=reflect(-v,n);
    extra=vec3(.13,.14,.15)*pow(1.-sat(dot(n,v)),3.)*(1.-.8*late)*(zone==0?1.5:1.);
    base*=.93+.14*sat(r.y);
  }else if(kind==8){
    base*=.97+.06*grit(floor(P.xy*vec2(260.,310.)+P.zz*210.))*(1.-smoothstep(.002,.012,blur));
    extra=base*.13*pow(1.-sat(dot(n,v)),2.)*(1.-.85*late);
  }else if(kind==9){
    vec2 r=local(P.xz,roomO,roomU);
    float x=(abs(dot(n.xz,roomU))>.5?r.y:r.x)/.021;
    float stripe=smoothstep(.12,.32,abs(fract(x)-.5));
    base*=1.-.055*mix(stripe,.5,smoothstep(.25,.8,fwidth(x)));
    base*=1.-.10*seam(x*.021/.92,.0018);
  }else if(kind==13){
    // すだれ。横に並ぶよしと縦の編み糸。近くでは隙間から奥が見える。
    float y=P.y/.0086,far=smoothstep(.22,.6,fwidth(y)),row=floor(y);
    float reed=abs(fract(y)-.5);
    if(far<.5&&reed>.40-.10*grit(vec2(row,floor(q.y*9.))))discard;
    base*=.80+.34*mix(grit(vec2(row,7.)),.5,far)-.26*(1.-far)*reed;
    base*=1.-.62*seam(q.y/.155,.014);
  }else if(kind==12){
    // 撮影室の西壁。上空の実写に残る帯と、正面・受付からの見えを通る円で描く。
    vec2 d=P.xz-vec2(100.93,-256.05);
    vec2 w=vec2(dot(d,vec2(-.156951,.987606)),P.y);
    float e=length(fwidth(w))*.6+.0008;
    vec3 white=vec3(.93,.93,.94),deep=vec3(.07,.305,.68),red=vec3(.86,.085,.13);
    base=mix(white,deep,1.-smoothstep(-e,e,length(w-vec2(-2.4,2.25))-3.53));
    base=mix(base,deep,1.-smoothstep(-e,e,length(w-vec2(10.35,2.5))-1.61));
    base=mix(base,red,1.-smoothstep(-e,e,min(length(w-vec2(5.12,2.95))-3.18,length(w-vec2(1.87,3.1))-.77)));
    base=mix(base,white,1.-smoothstep(-e,e,length(w-vec2(5.7,1.95))-1.));
    base=mix(base,deep,1.-smoothstep(-e,e,length(w-vec2(5.45,1.86))-.42));
    // 扉を含む北寄りの鋼板は一面の青。
    vec2 plate=abs(w-vec2(3.02,1.36))-vec2(1.40,1.36);
    base=mix(base,vec3(.095,.355,.71),1.-smoothstep(-e,e,max(plate.x,plate.y)));
    base*=1.-.22*seam((w.x-.90)/.91,.004);
  }
  else if(kind==14){
    // 太陽電池のフィルム。横に細い白線、縦に区切り線。裏からの光が少し抜ける。
    float line=max(seam(P.y/.030,.045),.8*seam((q.x+q.y)/.115,.018));
    base=mix(base,vec3(.72,.76,.76),.40*line);
    extra=(base*.16+vec3(.10,.12,.15)*pow(1.-sat(dot(n,v)),3.))*(1.-.9*late);
  }else if(kind==15){
    // 色を刷ったつやのある半透明の板。
    // 斜めに流れる色の筋。
    float run=P.y*13.+(q.x+q.y)*9.;
    base=mix(base,base.gbr,.34*smoothstep(.45,.95,grit(vec2(floor(run),3.))));
    base*=.84+.30*grit(vec2(floor(run*1.7),7.));
    extra=(base*.30+vec3(.14,.16,.19)*pow(1.-sat(dot(n,v)),3.))*(1.-.9*late);
  }
  vec3 noon,dark;
  daylight(n,zone,late,noon,dark);
  vec3 result=base*mix(noon,dark,late)+extra;
  if(kind==6){
    // テントの膜。法線は外向き。内側から見ると日を透かし、骨の近くだけ陰る。
    bool under=dot(face,v)<0.;
    float through=.655+.235*sat(dot(face,sun));
    vec3 inside=base*vec3(1.,.957,.835)*through;
    vec3 nightSheet=base*(under?vec3(.185,.162,.200):vec3(.255,.225,.282))+base*windowGlow(vec3(0.,-1.,0.))*.8;
    // 外からは空の光に、膜を抜けた淡い光が重なる。
    float sunlit=sat(dot(face,sun))*lightAt(P,face);
    vec3 outer=base*(vec3(.375,.425,.496)*(.89+.21*face.y)+vec3(.71,.64,.535)*sunlit+vec3(.20,.195,.18)*(1.-sunlit));
    result=mix(under?inside:outer,nightSheet,late);
  }else if(kind==7){
    result=base*mix(vec3(1.),zone==2?vec3(.97,.97,.94):vec3(.30,.30,.32),late);
  }else if(kind==10){
    result=base*mix(1.,.72,late);
  }else if(kind==11){
    // 日の当たるロール幕。室内側は淡く透け、外からは暗い。
    bool within=dot(n.xz,roomU)>0.;
    vec3 glow=base*vec3(.93,.90,.90)*(.79+.10*smoothstep(.6,2.5,P.y));
    result=mix(within?glow:base*vec3(.40,.375,.365),base*(within?vec3(.60,.585,.56):vec3(.60,.58,.50)),late);
  }
  gl_FragColor=vec4(haze(result,P),1.);
}`})}function pane(light){return new T.ShaderMaterial({name:"C06 透明板",uniforms:{...light.uniforms},vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fragmentShader:varying+air+shade+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float late=max(night,smoothstep(.05,.88,after)),f=.04+.8*pow(1.-sat(dot(n,v)),4.);
  // U.x が 1 の面は半透明の樹脂シート、0 は透明ガラス。
  vec3 sheet=col*mix(vec3(.80,.82,.83),vec3(.14,.13,.16),late);
  vec3 mirror=atmosphere(reflect(-v,n))*mix(.72,.5,late);
  vec3 result=mix(mix(col*mix(.42,.05,late),mirror,sat(f*2.2)),sheet,U.x);
  gl_FragColor=vec4(haze(result,P),mix(.085+f,.66,U.x));
}`})}var floorVert=vert.replace(/\}\s*$/,"  if(position.y<.06&&toolNormal.y>.9)gl_Position.z-=.007;\n}");function printed(light,sheet){return new T.ShaderMaterial({name:"C06 掲示",uniforms:{...light.uniforms,sheet:{value:sheet}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,fragmentShader:varying+air+shade+hallLight+`
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec4 ink=texture2D(sheet,U);
  if(ink.a<.42)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float late=max(night,smoothstep(.05,.88,after));
  vec3 noon,dark;
  daylight(n,int(col.r*8.+.5),late,noon,dark);
  vec3 base=ink.rgb/max(ink.a,.5)*col.b;
  vec3 result=base*mix(mix(noon,dark,late),vec3(mix(.94,int(col.r*8.+.5)==2?.84:.16,late)),col.g);
  gl_FragColor=vec4(haze(result,P),1.);
}`})}import*as T2 from"./lib/three.module.min.js";var lineSize=[901,1e3];var lineArt=[[398,861,388,859,378,861,369,866,361,877,356,894,357,901,362,914,367,918,376,921,389,921,396,916,407,905,411,891,410,877,407,869],[389,810,369,807,348,810,334,817,313,833,300,850,289,873,284,903,285,914,290,931,296,944,307,957,318,966,329,971,346,973,358,972,371,969,382,965,405,947,414,935,423,921,427,907,431,885,431,870,427,847,417,830,410,822,399,815],[383,821,393,826,403,833,411,842,418,857,421,866,422,875,421,892,417,908,405,931,396,942,382,952,362,960,345,960,333,958,319,950,310,941,305,934,299,923,296,898,300,874,307,860,315,848,325,837,335,829,356,821,373,819],[100,656,92,657,86,659,81,664,76,672,76,682,77,687,83,696,90,699,101,699,108,695,113,690,117,681,117,672,115,666,110,661],[113,622,95,618,83,620,72,623,62,628,51,636,43,647,38,656,32,676,33,692,35,701,45,719,52,726,65,734,75,737,96,737,108,733,116,729,129,719,141,701,145,691,147,679,147,661,144,652,134,636,126,629],[102,633,117,639,125,646,129,653,134,668,133,688,122,707,108,719,95,724,77,724,59,714,48,699,45,682,47,665,56,650,66,640,76,635,91,632],[822,429,810,432,797,441,781,465,775,485,773,497,773,511,779,535,783,544,791,552,800,558,812,560,819,560,831,557,846,547,858,532,866,513,869,502,869,473,864,458,860,451,845,436,835,431],[825,439,837,443,848,451,858,464,860,480,859,481,856,474,846,463,838,462,829,465,821,473,816,488,817,496,820,505,827,514,834,516,842,516,850,510,860,494,860,508,852,528,841,541,827,549,818,551,809,550,793,544,783,529,780,521,779,512,779,492,786,466,793,455,809,442],[598,394,593,395,581,405,541,425,519,433,496,438,469,441,440,441,415,440,375,434,372,435,386,476,408,528,419,549,432,566,441,577,454,587,467,594,478,597,488,598,499,595,513,588,526,580,543,561,562,529,578,490,590,449,598,399],[581,423,582,427,572,469,563,495,548,530,528,558,515,570,506,576,495,581,481,581,464,575,455,568,432,541,423,524,398,469,394,458,394,455,399,454,432,457,478,457,496,454,525,447,557,434,577,423],[680,291,656,302,645,305,629,306,618,304,606,299,585,285,577,308,571,322,556,340,544,348,531,355,521,358,508,358,496,357,483,352,474,347,463,338,447,315,440,292,437,289,413,321,387,338,369,345,358,348,341,350,311,347,304,367,290,386,278,398,255,415,241,422,218,429,179,435,179,437,191,455,197,469,200,481,202,496,201,508,196,529,181,563,183,565,196,567,211,573,232,584,251,601,260,612,271,630,278,649,283,676,283,703,286,703,312,685,332,679,350,676,364,676,380,678,401,686,421,697,435,709,444,719,460,744,473,713,487,691,513,666,527,657,544,649,567,644,585,644,597,647,619,657,618,624,620,592,625,572,633,554,645,542,654,539,665,539,686,549,688,549,691,510,703,476,712,459,724,444,762,412,725,405,714,399,701,385,687,360,681,344,679,320],[667,315,671,346,677,366,684,380,689,382,694,391,702,401,713,410,725,416,727,421,698,457,682,495,677,517,677,526,673,528,663,525,657,524,643,528,635,534,625,546,617,560,610,585,605,632,602,633,589,629,566,629,552,631,528,640,512,649,487,670,472,689,460,710,457,710,443,694,430,683,404,668,389,663,373,660,344,660,325,664,313,668,303,673,299,673,297,670,295,651,288,630,282,616,270,597,260,585,243,570,222,558,206,551,206,547,216,519,218,499,216,475,210,453,210,449,247,437,260,430,282,415,305,392,321,365,350,366,376,360,407,345,433,322,436,325,448,345,462,358,471,364,491,372,508,374,518,374,542,367,561,354,570,345,581,330,589,312,592,309,612,317,629,320,647,319,664,314],[357,229,346,230,339,235,332,245,330,255,331,264,335,275,341,281,351,284,362,283,372,276,376,271,380,259,379,248,374,237,367,232],[348,194,335,193,323,195,300,206,291,214,282,226,275,240,273,249,273,273,278,291,284,302,291,311,300,319,313,326,325,329,336,329,350,326,359,323,371,314,377,308,386,295,393,280,396,268,397,255,396,241,388,222,380,211,371,204,360,198],[335,206,347,206,355,209,370,218,378,228,382,238,386,250,385,268,382,282,371,299,362,306,353,312,336,317,318,314,300,304,288,287,283,266,285,245,292,231,303,218,318,210,326,206],[528,56,520,58,514,63,508,72,507,83,508,90,513,100,521,106,531,108,536,107,545,101,549,95,552,85,551,76,544,63,537,57],[511,25,495,29,478,39,466,57,462,65,460,78,460,95,463,108,469,122,474,128,485,138,501,146,519,148,537,143,556,127,564,110,566,101,568,87,562,63,557,52,548,40,538,32,526,27],[501,37,514,35,527,38,540,45,550,56,556,69,559,79,560,90,555,110,551,118,538,130,525,136,509,137,498,134,491,130,477,115,470,97,469,77,472,67,476,58,487,46],[526,0,505,0,485,5,469,13,456,22,443,36,430,56,422,78,417,105,415,108,392,96,368,88,352,85,335,85,314,89,291,98,274,108,260,120,246,134,237,147,225,170,219,188,215,209,214,232,216,252,222,273,222,278,197,287,173,300,145,320,134,330,121,347,113,361,108,378,106,396,79,405,64,413,48,424,32,440,17,465,10,484,8,494,6,520,8,535,12,549,25,576,47,599,46,601,33,616,18,640,6,675,1,697,0,724,3,747,11,774,24,798,37,815,59,833,86,847,110,854,133,856,154,855,173,851,188,846,207,838,210,838,215,877,221,898,229,918,246,946,258,960,277,977,303,992,323,997,349,1e3,371,997,387,992,410,981,431,965,455,937,467,916,478,892,486,859,487,856,490,855,504,861,526,866,555,864,576,858,595,849,617,832,633,814,648,792,650,792,653,794,671,823,680,834,695,846,704,850,715,851,727,846,736,840,746,829,756,809,762,783,764,730,759,677,761,676,797,675,811,671,832,660,851,644,864,630,881,602,890,582,897,560,901,533,901,504,894,472,881,441,867,421,854,409,844,402,831,396,824,391,829,382,830,376,843,352,849,327,851,311,850,293,845,266,838,243,826,222,816,212,805,206,775,199,754,199,738,203,731,207,726,206,724,203,721,182,717,167,705,149,692,134,677,124,657,119,639,118,622,121,619,104,610,74,600,56,585,36,572,22,562,15,539,3],[533,17,542,20,566,34,587,54,595,68,604,86,607,98,609,111,608,143,630,134,654,131,686,142,693,147,701,157,696,160,705,174,708,182,710,180,710,172,711,172,716,198,715,229,729,221,746,214,768,212,794,217,806,222,818,230,829,245,833,254,840,278,841,303,840,322,834,348,829,360,823,372,812,387,800,398,799,401,825,409,839,415,857,430,873,451,879,464,886,483,889,503,890,516,889,523,890,531,887,551,881,574,868,603,858,619,850,627,828,647,810,656,791,661,765,661,748,655,744,656,748,675,752,713,753,739,752,768,747,797,734,826,730,830,719,837,714,838,702,835,693,828,679,813,658,777,653,762,649,760,635,791,620,810,608,822,595,832,571,844,545,850,522,849,503,844,493,838,482,829,477,827,474,850,464,889,448,923,427,949,401,969,373,980,357,983,325,980,315,977,301,971,283,959,264,940,255,930,246,915,237,892,230,866,228,845,230,810,230,806,227,807,204,821,171,834,153,838,122,837,96,831,70,818,57,808,38,787,25,760,19,738,17,718,19,691,28,661,38,639,51,621,77,595,75,592,64,586,52,578,35,556,28,540,24,522,25,494,29,480,39,460,48,449,58,439,83,422,104,414,126,413,127,408,124,397,125,375,133,358,153,335,170,322,193,307,220,297,245,292,245,289,234,261,230,239,229,228,231,202,237,182,249,157,264,138,274,128,294,114,320,104,344,101,355,102,375,106,394,114,407,122,433,145,430,122,432,95,435,81,442,64,458,41,471,30,490,20,513,15]];var fence={west:[-6.35,-3.5,-6.35,13.5],front:[-3.44,-5.95,-.48,-5.95]};var film={u:-5.3,v0:.2,v1:10.7};var tree={u:-4.92,v:-4.72,r:1.78,half:1.24};var westLogos=[2.08,9.2];var white=[.93,.93,.925];var grey=[.6,.61,.63];var tube=[.98,.985,1];var black=[.05,.05,.055];var wine=[.481,.242,.279];var teal=[.245,.438,.493];var leaf=[.556,.602,.373];var rust=[.565,.399,.298];var deep=[.164,.265,.347];var moss=[.29,.391,.271];var blinds=[[wine,leaf,teal,wine,leaf,rust,leaf,teal,leaf],[teal,wine,leaf,teal,leaf,wine,teal,leaf,teal],[wine,leaf,rust,leaf,teal,wine,leaf,moss,wine],[teal,leaf,wine,teal,leaf,rust,wine,teal,leaf],[teal,wine,leaf,rust,leaf,teal,wine,leaf,teal],[moss,leaf,wine,moss,teal,deep,moss,leaf,moss],[teal,wine,leaf,teal,rust,leaf,teal,wine,teal],[moss,teal,moss,wine,leaf,moss,teal,deep,leaf]];function walletFront(kit){const{solid:g,sign,block,M:M2,Z:Z2,mobile}=kit,F2=site.F;floor();wall();fences();monument();boards();for(const[way,at,width]of[["v-",[.03,3.79,-.137],5.24],...westLogos.map(v=>["u-",[-6.371,.445,v],3.9])])art(way,at,width);function art(way,[cu,cy,cv],width){const h=width*176/1090,px=width/1090,k=134/1e3;const at=(x,y)=>{const a=((938+x*k)/1090-.5)*width,b=cy+h/2-(22+y*k)*px;return way==="v-"?[cu-a,b,cv-.0045]:[cu-.0045,b,cv+a]};const stops=[[216,57,75],[169,58,91],[122,60,116],[43,125,180],[31,151,196]].map(c=>c.map(v=>v/255)),tone=x=>{const t=Math.max(0,Math.min(3.999,x/lineSize[0]*4)),i=Math.floor(t);return stops[i].map((v,j)=>v+(stops[i+1][j]-v)*(t-i))};const loops=lineArt.map(a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(new T2.Vector2(a[i],a[i+1]));return r});const within=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if(a.y>p.y!==b.y>p.y&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};const depth=loops.map((l,i)=>loops.reduce((n,o,j)=>n+(j!==i&&within(l[0],o)?1:0),0));g.use(F2,Z2.open,M2.paint);loops.forEach((l,i)=>{if(depth[i]%2)return;const holes=loops.filter((o,j)=>depth[j]===depth[i]+1&&within(o[0],l)),all=[l,...holes].flat();for(const t of T2.ShapeUtils.triangulateShape(l.slice(),holes.map(o=>o.slice()))){const q=t.map(e=>all[e]);g.face(q.map(e=>at(e.x,e.y)),tone((q[0].x+q[1].x+q[2].x)/3),way==="v-"?[0,0,-1]:[-1,0,0])}})}function floor(){const a=-5.24,b=-4.8;g.use(F2,Z2.open,M2.paint).box(-6.2,5,0,.01,a,b,[.585,.58,.555],"y-").box(-6.2,5,0,.007,-5.7,a,[.085,.085,.09],"y-");for(const[l,r]of[[-1.78,-.69],[.42,1.55],[2.62,3.75]]){g.use(F2,Z2.open,M2.paint).box(l,r,.01,.0115,a+.05,b-.05,mobile?[.27,.275,.27]:[.2,.205,.2],"y-");const bars=mobile?6:11;for(let i=0;i<=bars;i++){const v=a+.05+(b-a-.1)*i/bars;g.box(l,r,.0115,.017,v-.006,v+.006,[.74,.75,.74],"y-")}for(let u=l;u<r+.01;u+=(r-l)/(mobile?6:12))g.box(u-.005,u+.005,.0115,.0165,a+.05,b-.05,[.7,.71,.7],"y-")}g.use(F2,Z2.open,M2.guide).box(1.8,2.1,.01,.02,a-.02,b,[.9,.68,.42],"y-").box(1.2,2.7,.007,.017,-5.56,a-.02,[.9,.68,.42],"y-")}function wall(){const u0=film.u-.05,u1=film.u+.05,n=4,w=(film.v1-film.v0)/n,rows=[[.33,1.3],[1.5,2.5]];g.use(F2,Z2.open,M2.paint);for(const[a,b]of[[.05,.33],[1.3,1.5],[2.5,2.7]])g.box(u0,u1,a,b,film.v0,film.v1,grey);for(let i=0;i<=n;i++){const c=film.v0+i*w,a=i?c-.16:c,b=i<n?c+.16:c;for(const[y0,y1]of rows)g.box(u0,u1,y0,y1,a,b+(i?0:.08),grey,"y-y+");if(i&&i<n)for(const u of[u0-.002,u1+.002])g.face([[u,.05,c-.004],[u,.05,c+.004],[u,2.7,c+.004],[u,2.7,c-.004]],[.3,.31,.33],[Math.sign(u-film.u),0,0])}for(const v of[0,5,10])for(const y of[.32,1.42,2.58])g.kind(M2.metal).box(film.u+.05,-5,y-.05,y+.05,v+(v?-.05:.2),v+(v?.05:.3),[.55,.56,.58]);g.kind(M2.paint);for(const v of[.42,5.2,5.7,10.5])g.rod([u0-.012,.17,v],[u0,.17,v],.055,.055,black,12);g.box(u0-.006,u0,1.02,1.5,film.v0+.03,film.v0+.2,[.09,.09,.1],"u+");for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=film.v0+i*w+.27,b=film.v0+(i+1)*w-.23,[y0,y1]=rows[j],lo=y0+.05,hi=y1-.06,k=blinds[(1-j)*4+i],m=k.length,f=9;const p=t=>[film.u+(t%2?.055:-.055),lo+(hi-lo)*t/f];for(let t=0;t<f;t++){const[ua,ya]=p(t),[ub,yb]=p(t+1);g.kind(M2.film);for(let c=0;c<m;c++){const s=a+(b-a)*c/m,e=a+(b-a)*(c+1)/m;g.face([[ua,ya,s],[ua,ya,e],[ub,yb,e],[ub,yb,s]],k[c].map(x=>x*(t%2?1.12:.88)))}g.kind(M2.paint);for(const v of[a,(a+b)/2,b])g.bar([ua,ya,v],[ub,yb,v],.008,.01,[.8,.8,.76],false)}for(const v of[a+.25,b-.25])g.kind(M2.metal).rod([film.u,y0,v],[film.u,lo,v],.004,.004,tube,4,false).rod([film.u,hi,v],[film.u,y1,v],.004,.004,tube,4,false)}block(F2,u0,-4.9,film.v0,film.v1)}function fences(){const step=mobile?.15:.075;const run=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/L,(q[1]-p[1])/L],at=(s,y,o=0)=>[p[0]+d[0]*s-d[1]*o,y,p[1]+d[1]*s+d[0]*o];g.use(F2,Z2.open,M2.paint);for(const y of[.12,.8,.9])g.bar(at(0,y),at(L,y),.006,.006,white,false);for(let s=0;s<=L+.001;s+=step){g.bar(at(s,.8),at(s,.925),.0045,.0045,white,false);g.bar(at(s,.925),at(s,.895,.05),.0045,.0045,white,false)}for(let s=0;s<=L+.001;s+=L/Math.round(L/2)){g.rod(at(s,.05),at(s,.93),.017,.017,white,8);g.box(...foot(at(s,0)),[.82,.82,.79])}g.face([at(0,.1,.018),at(L,.1,.018),at(L,.79,.018),at(0,.79,.018)],[.9,.905,.905]).face([at(0,.1,-.018),at(L,.1,-.018),at(L,.79,-.018),at(0,.79,-.018)],[.88,.885,.885]);for(let s=.06;s<L;s+=.42)for(const y of[.125,.765])for(const o of[.0195,-.0195])g.face([at(s-.009,y-.009,o),at(s+.009,y-.009,o),at(s+.009,y+.009,o),at(s-.009,y+.009,o)],[.3,.3,.31])};const foot=c=>[c[0]-.13,c[0]+.13,0,.055,c[2]-.13,c[2]+.13];run([fence.front[2],fence.front[3]],[fence.front[0],fence.front[1]]);run([fence.west[0],fence.west[1]],[fence.west[2],fence.west[3]]);sign(F2,"fenceName","v-",[-1.96,.445,-5.971],2.92,Z2.open,{shade:1.62});for(const v of westLogos)sign(F2,"front","u-",[-6.371,.445,v],3.9,Z2.open)}function monument(){const{u,v,r,half}=tree,P=(a,t,y,o=0)=>[u+Math.cos(a)*t-Math.sin(a)*o,y,v+Math.sin(a)*t+Math.cos(a)*o];for(const[y0,y1,R2,k]of[[.01,.045,1.4,.6],[.045,.165,1.34,.4],[.165,.2,1.4,.66]])g.use(F2,Z2.open,M2.metal).rod([u,y0,v],[u,y1,v],R2,R2,[k,k*1.012,k*1.025],8);g.kind(M2.metal).rod([u,.2,v],[u,.225,v],.27,.27,tube,20).rod([u,.225,v],[u,3.18,v],.145,.145,tube,20);for(let i=0;i<8;i++){const a=i*Math.PI/4;g.face([P(a,.14,.225),P(a,.25,.225),P(a,.14,.47)],tube)}for(const y of[1.05,1.95,2.72])g.rod([u,y,v],[u,y+.05,v],.158,.158,[.62,.63,.65],20);const levels=[.62,1.22,1.86,2.5],hue=[[[.12,.5,.62],[.08,.22,.52],[.2,.5,.16]],[[.8,.2,.16],[.86,.52,.16],[.42,.58,.14]],[[.62,.1,.36],[.74,.2,.46],[.4,.12,.42]],[[.2,.52,.2],[.52,.6,.14],[.76,.18,.14]]];const mix=(k,t)=>{const s=t*(k.length-1),i=Math.min(k.length-2,Math.floor(s));return k[i].map((e,j)=>e+(k[i+1][j]-e)*(s-i))};for(let q=0;q<4;q++){const a=Math.PI/4+q*Math.PI/2,lean=q%2?1:-1;g.kind(M2.metal).bar(P(a,r,.26),P(a,r,2.86),.045,.045,tube).bar(P(a,.8,.34),P(a,.8,2.8),.035,.035,tube);levels.forEach((y,l)=>{const n=mobile?5:8,o=t=>lean*(.17*Math.cos(t*Math.PI*.85)-.02),h=t=>y+.25-.5*t;g.kind(M2.metal).bar(P(a,.13,y+.02),P(a,r,y+.02),.032,.032,tube);g.kind(M2.film);for(let i=0;i<n;i++){const s=i/n,e=(i+1)/n,k=mix(q%2?[[.22,.52,.62],[.1,.33,.44],[.14,.2,.42]]:[[.34,.52,.66],[.14,.28,.52],[.4,.3,.5]],(s+e)/2);g.face([P(a,.84,h(s),o(s)),P(a,r-.03,h(s),o(s)),P(a,r-.03,h(e),o(e)),P(a,.84,h(e),o(e))],k)}g.kind(M2.metal);for(const t of[0,1])g.bar(P(a,.82,h(t),o(t)),P(a,r-.02,h(t),o(t)),.014,.014,tube);for(const x of[.9,r-.08])g.bar(P(a,x,y+.02),P(a,x,h(0),o(0)),.014,.014,tube);for(const side of[-1,1]){const W=.185,H=.292,c=.06,m=mobile?6:12,cx=.5,yaw=a+side*.62+(l%2?.18:-.1),B2=(x,yy)=>{const e=P(a,cx,y+yy+.02,side*.17);return[e[0]+Math.cos(yaw)*x,e[1],e[2]+Math.sin(yaw)*x]};const half2=yy=>{const d=Math.max(0,Math.abs(yy)-(H-c));return W-c+Math.sqrt(Math.max(0,c*c-d*d))};const k=hue[(q+l+(side>0?1:0))%4];const at=i=>{const j=Math.min(i,m-i),z=mobile?1:3,w=[0,.13,.5,1],p=j>=z?c+(j-z)*(2*H-2*c)/(m-2*z):c*w[j];return(i<=m-i?-1:1)*(H-p)};g.kind(M2.gel);for(let i=0;i<m;i++){const s=at(i),e=at(i+1);g.face([B2(-half2(s),s),B2(half2(s),s),B2(half2(e),e),B2(-half2(e),e)],mix(k,1-(i+.5)/m))}g.kind(M2.metal);for(const s of[-1,1])for(let i=0;i<m;i++){const p=at(i),e=at(i+1);g.bar(B2(s*half2(p),p),B2(s*half2(e),e),.016,.012,tube,false)}g.bar(P(a,.3,y-.02,0),B2(0,-.1),.02,.02,tube,false)}if(l<3)g.kind(M2.paint).box(...(c=>[c[0]-.05,c[0]+.05,c[1]-.05,c[1]+.05,c[2]-.05,c[2]+.05])(P(a,.27,y+.12)),black)})}block(F2,u-half,u+half,v-half,v+half)}function boards(){const c=-2.62,v=-4.55,w=.86,h=1.52,d=.42;g.use(F2,Z2.open,M2.paint).face([[c-w/2,.03,v-.02],[c+w/2,.03,v-.02],[c+w/2,h+.03,v+d/2-.01],[c-w/2,h+.03,v+d/2-.01]],[1.45,1.45,1.45]);g.face([[c-w/2,.03,v+d+.02],[c+w/2,.03,v+d+.02],[c+w/2,h+.03,v+d/2+.01],[c-w/2,h+.03,v+d/2+.01]],[.86,.86,.86]);const band=[[.1,.24,.52],[.08,.46,.4],[.16,.56,.18],[.72,.7,.14],[.86,.46,.1],[.82,.2,.1],[.76,.1,.1]],n=band.length;for(const s of[-1,1])for(let i=0;i<n;i++){const p=i/n,e=(i+1)/n,A2=t=>v+t*d/2,B2=t=>v+d-t*d/2,u=c+s*w/2,y=t=>.03+h*t;g.face([[u,y(p),A2(p)],[u,y(p),B2(p)],[u,y(e),B2(e)],[u,y(e),A2(e)]],band[i],[s,0,0])}sign(F2,"sunlight","v-",[c,.03+h/2,v+d/4-.024],w-.04,Z2.open,{tilt:Math.atan2(d/2,h),shade:1.62});block(F2,c-w/2,c+w/2,v,v+d)}}var walletPieces=({plain,words,logo,title,mark,rounded,small,latin})=>({fenceName:small(1760,410,.3,(c,w,h)=>{plain(c,w,h,"#e9ebea");rounded(c,48,42,122,82,38,"#2f93c8");words(c,"C06",109,84,50,"#ffffff",{align:"center",weight:500,font:latin,width:92});words(c,"EXPO 2025 デジタルウォレットパーク",184,68,60,"#26272b",{weight:500,width:940});words(c,"EXPO 2025 DIGITAL WALLET PARK",186,122,31,"#26272b",{weight:600,font:latin,width:484})}),sunlight:small(560,1010,.3,(c,w,h)=>{plain(c,w,h,"#f2f3f3");words(c,"Sunlight",36,74,82,"#2f7fb8",{weight:700,font:latin,width:316});words(c,"becomes",252,124,34,"#33343a",{weight:500,font:"Georgia,serif",width:122});words(c,"Art,",384,120,64,"#33343a",{weight:500,font:"Georgia,serif",width:110});words(c,"Becomes",36,182,44,"#33343a",{weight:700,font:latin,width:186});words(c,"Energy",236,178,74,"#c8323a",{weight:700,font:latin,width:270});words(c,"ミライを創る太陽光発電フィルム",30,452,35,"#2f7d4f",{weight:700,width:500});words(c,"Solar Power Generation Film Creating the Future",30,490,20,"#b8463c",{weight:600,font:latin,width:500})})});var deckLevel=.54;var turfLevel=.02;var riser=.135;var tread=.3;var{F,A,B,R}=site;var body=.17;var front={u:[2.29,4.88],edge:-.55};var back={u:[-2.44,2.1],edge:10};var studioDoor=[2.72,3.66];var loungeDoor=[.62,1.4];var west=v=>-5.1-.0138*(v-10);var westEnd=44.3;var rest={u:[-4.93,4.42],v:[21.1,24.8],door:[-2.86,-2.11],inner:[-4.81,.5,21.22,24.68]};var toF=(u,v)=>{const p=R.at(u,0,v);return F.inside(p[0],p[2])};var rails=[[2.23,-1.47,2.23,10.02],[4.94,-1.47,4.94,-.55],[4.94,-.55,5.6,-.55],[-5.1,10,-2.5,10],[-5.1,10,west(westEnd),westEnd],[-2.5,9.05,-2.5,10],[2.13,9.05,2.13,10],[8.98,20.4,8.12,23.4],[8.12,23.4,4.86,43.12],[...toF(4.95,20),...toF(4.42,21.1)]];function near(u,v,[a,b,c,d],r){const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)));return Math.hypot(u-a-x*t,v-b-y*t)<r}function ground(blocks){const inBlock=(x,z)=>blocks.some(([f,a,b,c,d])=>{const[u,v]=f.inside(x,z);return u>a-body&&u<b+body&&v>c-body&&v<d+body});return(x,z,eye)=>{const[u,v]=F.inside(x,z);if(eye<4.6&&[fence.west,fence.front].some(e=>near(u,v,e,.2)))return false;if(u<-5.95||u>11.3||v<-5.2||v>48.8||eye>4.6)return void 0;const[a,b]=A.inside(x,z);if(a>-.14&&a<5.02&&b>-.1&&b<9.72){if(a<.3)return b>studioDoor[0]+body&&b<studioDoor[1]-body?deckLevel:false;if(a>4.62||b<.3||b>8.02)return false;return inBlock(x,z)?false:deckLevel}const[c,d]=B.inside(x,z);if(c>-.14&&c<7.51&&d>-.1&&d<9.86){if(c<.34)return d>loungeDoor[0]+body&&d<loungeDoor[1]-body?deckLevel:false;if(c>7.02||d<.28||d>9.46)return false;return inBlock(x,z)?false:deckLevel}const[r,s]=R.inside(x,z);if(r>rest.u[0]-body&&r<rest.u[1]+body&&s>rest.v[0]-body&&s<rest.v[1]+body){const[a2,b2,c2,d2]=rest.inner;if(s<c2+body)return r>rest.door[0]+body&&r<rest.door[1]-body?deckLevel:false;if(r<a2+body||r>b2-body||s>d2-body)return false;return inBlock(x,z)?false:deckLevel}let height;const onDeck=v>=back.edge?u>west(v)&&(v<20.6?u<1.6||v<10.95&&u<5.6:(v>23.4||u<8.98-(v-20.6)*.31)&&s<rest.v[0]&&r<5):v>=front.edge&&u>=2.23&&u<5.6;if(onDeck)height=deckLevel;else if(u>=front.u[0]-.06&&u<=front.u[1]+.06&&v<front.edge&&v>front.edge-3*tread)height=deckLevel-riser*Math.ceil((front.edge-v)/tread);else if(u>=back.u[0]-.06&&u<=back.u[1]+.06&&v<back.edge&&v>back.edge-3*tread)height=deckLevel-riser*Math.ceil((back.edge-v)/tread);else if(v>-4.8&&(v<front.edge?u<4.94:u<2.23&&v<back.edge)&&u>-5.25)height=turfLevel;if(rails.some(e=>near(u,v,e,.2)))return false;if(height===void 0)return void 0;return inBlock(x,z)?false:height}}export{frame,site,M,Z,assembly,finish,pane,printed,lineSize,lineArt,walletFront,walletPieces,deckLevel,riser,tread,front,back,studioDoor,west,westEnd,rest,rails,ground};
