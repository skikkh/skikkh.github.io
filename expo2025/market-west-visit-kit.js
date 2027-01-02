// リングサイドマーケットプレイス西の館内。面・材質・版面。座標は market-west-visit-plan.js の [s,y,t]。
// 実写真は使わない。木目・波板・布・床は計算の模様、文字と図は描き直し。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {world} from './market-west-visit-plan.js'
import {west,patterns} from './market-west-visit-brew-light.js'
export const K={matte:0,concrete:1,wave:2,wood:3,glow:4,plank:5,metal:6,cloth:7,brick:8,grid:9,panel:10,roof:11,deck:12,leaf:13,gloss:14,rattan:15,drum:16,tile:17,spot:18,pack:19,nosing:20,weave:21,keg:22,rim:23,pennant:24,paper:25}
const tau=Math.PI*2,O=world(0,0,0),E=world(1,0,0),W=world(0,0,1)
const es=[E[0]-O[0],E[2]-O[2]],et=[W[0]-O[0],W[2]-O[2]]
// 正面は躯体の軸に対して斜め。内積では奥行が長手1mにつき約6mmずれる。
const det=es[0]*et[1]-es[1]*et[0],ds=[et[1]/det,-et[0]/det],dt=[-es[1]/det,es[0]/det]
const dir=(s,y,t)=>[s*es[0]+t*et[0],y,s*es[1]+t*et[1]]
// local=true は繰り返し置く家具用。会場の座標へ移さず、原点まわりの形のまま返す。
export function builder(local=false){
  const P=[],N=[],C=[],U=[],J=[],turn=local?(...v)=>v:dir
  function put(p,n,col,k,a){
    if(local)P.push(...p);else P.push(...world(...p))
    N.push(...n)
    C.push((col>>16&255)/255,(col>>8&255)/255,(col&255)/255);U.push(k,a)
  }
  function flat(a,b,c){
    const [x,y,z]=[0,1,2].map(i=>b[i]-a[i]),[u,v,w]=[0,1,2].map(i=>c[i]-a[i])
    const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u,l=Math.hypot(i,j,k)||1
    return turn(-i/l,-j/l,-k/l)
  }
  // 頂点は [s,y,t]。外から見て左下・右下・右上・左上の順。
  function quad(a,b,c,d,col,k=0,p=0,normals){
    const s=P.length/3,n=normals?null:flat(a,b,c)
    ;[a,b,c,d].forEach((q,i)=>put(q,normals?turn(...normals[i]):n,Array.isArray(col)?col[i]:col,k,Array.isArray(p)?p[i]:p))
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  function poly(points,y,col,k=0,p=0,up=1){
    const s=P.length/3
    for(const [a,b] of points)put([a,y,b],[0,up,0],col,k,p)
    for(const t of T.ShapeUtils.triangulateShape(points.map(([a,b])=>new T.Vector2(a,b)),[]))J.push(...t.map(i=>i+s))
  }
  // 中心 s,t、下端・上端、幅（s方向）、奥行（t方向）。faces: 1南 2東 4北 8西 16上 32下。
  function box(s,t,l,h,w,d,col,k=0,p=0,a=0,faces=63){
    const c=Math.cos(a),e=Math.sin(a),q=(i,j,y)=>[s+i*w/2*c-j*d/2*e,y,t+i*w/2*e+j*d/2*c]
    const v=[[-1,-1],[1,-1],[1,1],[-1,1]],L=v.map(([i,j])=>q(i,j,l)),H=v.map(([i,j])=>q(i,j,h))
    for(let i=0;i<4;i++)if(faces>>i&1){const j=(i+1)%4;quad(L[i],L[j],H[j],H[i],col,k,p)}
    if(faces&16)quad(...H,col,k,p)
    if(faces&32)quad(L[3],L[2],L[1],L[0],col,k,p)
  }
  function wall(a,b,l,h,d,col,k=0,p=0){box((a[0]+b[0])/2,(a[1]+b[1])/2,l,h,Math.hypot(b[0]-a[0],b[1]-a[1]),d,col,k,p,Math.atan2(b[1]-a[1],b[0]-a[0]))}
  function cyl(s,t,l,h,r,q,col,k=0,p=0,n=14,cap=3){
    const ring=i=>{const a=i/n*tau;return [Math.cos(a),Math.sin(a)]},e=(r-q)/Math.max(.001,h-l)
    for(let i=0;i<n;i++){
      const a=ring(i),b=ring(i+1)
      quad([s+a[0]*r,l,t+a[1]*r],[s+b[0]*r,l,t+b[1]*r],[s+b[0]*q,h,t+b[1]*q],[s+a[0]*q,h,t+a[1]*q],col,k,p,[[a[0],e,a[1]],[b[0],e,b[1]],[b[0],e,b[1]],[a[0],e,a[1]]])
    }
    const at=q=>Array.from({length:n},(_,i)=>{const a=ring(i);return [s+a[0]*q,t+a[1]*q]})
    if(cap&1)poly(at(q),h,col,k,p);if(cap&2)poly(at(r),l,col,k,p,-1)
  }
  function rod(a,b,r,col,k=6,p=0,n=6,q=r){
    const d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d);if(l<1e-5)return
    const u=d.map(v=>v/l),e=Math.abs(u[1])<.9?[0,1,0]:[1,0,0]
    let f=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];const m=Math.hypot(...f);f=f.map(v=>v/m)
    const g=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]],at=i=>{const w=i/n*tau;return f.map((v,j)=>v*Math.cos(w)+g[j]*Math.sin(w))}
    for(let i=0;i<n;i++){const v=at(i),w=at(i+1);quad(a.map((c,j)=>c+v[j]*r),a.map((c,j)=>c+w[j]*r),b.map((c,j)=>c+w[j]*q),b.map((c,j)=>c+v[j]*q),col,k,p,[v,w,w,v])}
  }
  function line(points,r,col,k=6,p=0,n=6){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,k,p,n)}
  // 楕円体。葉の塊・ぬいぐるみ・果物。
  function ball(s,y,t,a,b,c,col,k=0,p=0,n=10,m=6,r=0){
    const C=Math.cos(r),S=Math.sin(r),at=(i,j)=>{const u=i/n*tau,v=(j/m-.5)*Math.PI,x=Math.cos(u)*Math.cos(v),z=Math.sin(u)*Math.cos(v),h=Math.sin(v);return [[s+x*a*C-z*c*S,y+h*b,t+x*a*S+z*c*C],[x*C-z*S,h,x*S+z*C]]}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];quad(...q.map(v=>v[0]),col,k,p,q.map(v=>v[1]))}
  }
  // 折板の壁。a→b は外から見て左→右。pitch .125m・山 .013m・灰茶は既設の外壁（event-walls.js、ext-ring-markets.js）と同じ。
  function folded(a,b,l,h,col=0x5c5350,pitch=.125,rise=.013,k=0){
    const m=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(m/pitch)),d=[(b[0]-a[0])/m,(b[1]-a[1])/m],o=[d[1],-d[0]]
    const at=(u,v)=>[a[0]+d[0]*u+o[0]*v,a[1]+d[1]*u+o[1]*v]
    for(let i=0;i<n;i++){const x=at(m*i/n,0),y=at(m*(i+.5)/n,rise),z=at(m*(i+1)/n,0);quad([x[0],l,x[1]],[y[0],l,y[1]],[y[0],h,y[1]],[x[0],h,x[1]],col,k);quad([y[0],l,y[1]],[z[0],l,z[1]],[z[0],h,z[1]],[y[0],h,y[1]],col,k)}
  }
  function geometry(venue){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    if(venue===undefined)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    else g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1))
    g.setIndex(J);g.computeBoundingSphere()
    return g
  }
  return {quad,poly,box,wall,cyl,rod,line,ball,folded,geometry,get size(){return P.length/3},get faces(){return J.length/3}}
}

const frame=`
uniform float captureFloor,within;
uniform sampler2D sheet;
const vec2 DS=vec2(${ds.map(v=>v.toFixed(9))}),DT=vec2(${dt.map(v=>v.toFixed(9))});
const vec2 ORG=vec2(${O[0].toFixed(5)},${O[2].toFixed(5)}),ES=vec2(${es.map(v=>v.toFixed(7))}),ET=vec2(${et.map(v=>v.toFixed(7))});
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);}
float seam(float x,float w){float a=abs(fract(x)-.5),e=max(.0005,fwidth(x));return smoothstep(.5-w-e,.5-w+e*.2,a)*min(1.,w*3./e+.12);}
// 店内の明るさとガラスを調整する区間。隣の飲食店には適用しない。
bool shopFront(float s,float h){
  return h>=5.3?s>=46.35:(s>=64.8||(s>=31.25&&s<=40.2));
}
${west}
// 昼は南の窓から入る空の光が奥へ弱まり、白いLEDが重なる。夜はLEDだけ。
vec3 indoor(vec2 q,float h,vec3 n){
  if(q.x<26.3)return west(q,h,n);
  float ns=dot(n.xz,ES),nt=dot(n.xz,ET),up=step(5.3,h);
  // 建具の線。らーめん店は入口の壁より2.4m、隣棟の1階は5.4m前へ出る。
  float line=mix(mix(-.03,-5.40,step(q.x,53.2)),mix(-.03,-2.42,step(q.x,46.33)),up),porch=step(q.y,line),deep=max(0.,q.y-line);
  float day=(1.-night)*(1.-.62*dusk)*(1.-.75*after);
  float open=mix(exp(-deep*.30)*.62,exp(-deep*.155),up);
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk);
  float lamp=mix(.76,.82,up)+.05*night;
  vec3 lit=vec3(1.,.985,.95)*lamp*(.80+.22*max(0.,n.y)+.05*abs(ns)+.05*max(0.,-nt)-.03*max(0.,-n.y));
  lit+=sky*day*open*(.17+.22*max(0.,n.y)+.38*max(0.,-nt)+.12*abs(ns));
  if(porch*up>.5&&q.y>-5.6)lit=mix(vec3(1.,.95,.88)*(.42*night+.10)*(.75+.3*n.y),vec3(.90,.93,.98)*(.66+.16*max(0.,n.y)+.20*max(0.,-nt)+.12*max(0.,ns)+.10*max(0.,-n.y))*mix(vec3(1.),sky,.6),day);
  // デッキに面した戸口へ店内から漏れる光。軒下の奥ほど強く、昼は空の光を優先。
  if(up>.5&&q.x>=46.35&&q.x<53.2&&porch>.5){
    float spillIn=(1.-smoothstep(.1,3.2,-q.y))*(1.-smoothstep(1.,3.15,abs(q.x-50.25)));
    lit+=vec3(1.,.93,.80)*(.07+.18*night)*spillIn;
  }
  // 外から見た昼の売場。窓際の反射光を残し、奥へ連続して減衰させる。
  if(shopFront(q.x,h)){
    float exposure=mix(.69,.86,1.-smoothstep(.1,3.75,deep));
    float outside=mix(exposure,1.09,night);
    return lit*mix(outside,1.,max(within,1.-smoothstep(.1,.64,deep)));
  }
  return lit*mix(mix(.66,1.12,night),1.,max(within,step(q.y,line+.16)));
}
`
const start=`
  if(P.y<captureFloor)discard;
  vec2 d0=P.xz-ORG;vec2 q=vec2(dot(d0,ES),dot(d0,ET));
  vec2 localST=vec2(dot(d0,DS),dot(d0,DT));
  if(shopFront(localST.x,P.y))q=localST;
  float h=P.y,far=distance(P,cameraPosition);
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
`
const surface=start+`
  float kind=floor(U.x+.5),amt=U.y;
  vec2 nq=vec2(dot(n.xz,ES),dot(n.xz,ET));
  float run=q.x*-nq.y+q.y*nq.x;
  vec3 base=col,add=vec3(0.);
  float shine=0.;
  if(kind==1.){
    // 磨いたコンクリート。ゆるい斑と細いひび、目地。
    float f=soft(q*1.7)*.5+soft(q*6.1+3.)*.3+soft(q*31.)*.2;
    base*=.84+.26*f;
    base*=1.-.07*smoothstep(.62,.8,soft(q*.55+4.));
    base*=1.-.22*max(seam(q.x/3.64+.5,.0016),seam(q.y/3.2+.5,.0018));shine=.10;
  }else if(kind==2.){
    // 波板。amt は山の間隔。
    float w=run/max(.02,amt)*6.28318,a=1.-smoothstep(.25,.9,fwidth(w)*.32);
    n=normalize(n+vec3(ES.x*-nq.y+ET.x*nq.x,0.,ES.y*-nq.y+ET.y*nq.x)*cos(w)*.62*a);
    base*=.90+.13*sin(w)*a;shine=.16;
  }else if(kind==3.){
    vec2 b=abs(n.y)>.5?(amt>.5?q.yx:q):(amt>.5?vec2(h,run):vec2(run,h));
    float r=soft(vec2(b.x*2.1,b.y*34.))*.55+soft(vec2(b.x*7.,b.y*130.))*.45;
    base*=.82+.30*r;base*=1.-.08*soft(vec2(b.x*.8,b.y*9.));
  }else if(kind==4.){
    add=base*amt;base=vec3(0.);
  }else if(kind==5.){
    vec2 b=amt>.5?q.yx:q;b=vec2(b.x/1.25,b.y/.15);b.x+=.37*floor(b.y);
    float id=grain(floor(b)),g=soft(vec2(b.x*4.,b.y*9.)+id*17.);
    base*=.80+.22*id+.14*g;base*=1.-.34*max(seam(b.y+.5,.022),seam(b.x+.5,.004));shine=.05;
  }else if(kind==6.){
    vec3 ray=reflect(-eye,n);float u=ray.y;
    base*=.62+.42*smoothstep(-.3,.9,u)+.30*pow(sat(1.-abs(u-.35)*2.6),3.);shine=.12;
  }else if(kind==7.){
    float f=soft(vec2(run,h)*61.+q*17.);base*=.86+.22*f;
    base*=.90+.10*sin(run*420.)*sin((h+q.y)*420.)*(1.-smoothstep(.8,2.4,far));
  }else if(kind==8.){
    vec2 b=vec2(run/.21,h/.065);b.x+=.5*mod(floor(b.y),2.);
    float j=max(seam(b.x+.5,.03),seam(b.y+.5,.07));base*=.95+.06*grain(floor(b));base*=1.-.15*j;
  }else if(kind==9.){
    // 金網の陳列。線だけを残す。
    vec2 b=vec2(run,h)/max(.02,amt);float e=max(fwidth(b.x),fwidth(b.y));
    float w=max(seam(b.x+.5,.05),seam(b.y+.5,.05));if(w<.18&&e<.6)discard;
    if(e>=.6&&grain(floor(gl_FragCoord.xy))>.22)discard;
  }else if(kind==10.){
    // 塗装した壁板。amt は板の幅。
    base*=1.-.18*seam(run/max(.1,amt)+.5,.006);base*=.97+.05*soft(vec2(run*3.,h*1.4));shine=.05;
  }else if(kind==11.){
    // 屋根のデッキプレート。
    float w=q.x/.2,a=1.-smoothstep(.2,.8,fwidth(w));base*=1.-.42*a*(1.-smoothstep(0.,.12,abs(fract(w)-.5)-.26));base*=.9+.12*soft(q*2.);
  }else if(kind==12.){
    vec2 b=vec2(q.x/.9,q.y/.225);b.x+=.5*mod(floor(b.y),2.);
    float id=grain(floor(b)),g=soft(vec2(b.x*3.,b.y*14.)+id*9.);base*=.90+.10*id+.08*g;
    base*=1.-.38*max(seam(b.y+.5,.018),seam(b.x+.5,.0045));shine=.04;
  }else if(kind==13.){
    base*=.72+.5*soft(q*19.+h*23.);base*=.86+.24*abs(dot(n,eye));
  }else if(kind==14.){
    vec3 ray=reflect(-eye,n);shine=.20;add=vec3(1.,.99,.96)*.10*smoothstep(.55,.95,ray.y);
  }else if(kind==15.){
    // 籐。編み目を透かす。
    float w=max(max(seam(amt*26.+h*17.,.15),seam(amt*26.-h*17.,.15)),seam(h*30.,.12));if(w<.34&&far<11.)discard;
    base*=.72+.5*soft(vec2(amt*90.,h*70.));add=vec3(.55,.28,.08)*(.35+.4*night);
  }else if(kind==16.){
    // ドラム缶。上下の輪帯のあいだに二本の張り出し。
    float y=(h-amt)/.88;base*=1.-.35*(2.-smoothstep(0.,.02,abs(y-.34))-smoothstep(0.,.02,abs(y-.67)));
    vec3 ray=reflect(-eye,n);add=vec3(.9,1.,.95)*.13*smoothstep(.35,.9,-dot(ray.xz,ET))*(1.-.4*night);shine=.16;
  }else if(kind==17.){
    vec2 g=(abs(n.y)>.5?q:vec2(run,h))/max(.05,amt);base*=.95+.08*grain(floor(g));base*=1.-.20*max(seam(g.x+.5,.01),seam(g.y+.5,.01));shine=.06;
  }else if(kind==18.){
    // 天井から壁を洗う灯りの輪。amt は灯りの間隔。
    float u=(fract(run/max(.2,amt))-.5)*amt/(.17+.36*(1.-smoothstep(1.5,3.2,h)));
    base*=.90+.30*exp(-u*u*1.3)*(1.-smoothstep(3.05,3.45,h))*smoothstep(.7,2.7,h);base*=.985+.03*soft(vec2(run*2.,h*1.3));
  }else if(kind==19.){
    // 箱・袋の品物。amt は下端0・上端1。色ごとに帯の位置を変え、文字の行をかすかに入れる。
    float id=grain(floor(col.rg*173.+col.b*61.)),w=fwidth(amt)*1.2+.004,lo=.20+.22*id,hi=lo+.30+.14*id,lum=dot(col,vec3(.34));
    float band=smoothstep(lo-w,lo+w,amt)*(1.-smoothstep(hi-w,hi+w,amt));
    vec3 paper=lum>.64?col*vec3(.50,.40,.44)+vec3(.05,.0,.02):mix(vec3(.96,.94,.89),col,.18);
    base=mix(base,paper,band*.84);
    float line2=seam((amt-lo)*19.,.17)*step(.36,grain(floor(vec2(run*52.,(amt-lo)*19.+.5))));
    base=mix(base,lum>.64?vec3(.93):vec3(.24,.21,.21),line2*band*.6*(1.-smoothstep(2.,6.5,far)));
    base*=.95+.07*grain(floor(q*23.));shine=.10;
  }${patterns}  vec3 light=indoor(q,h,n);
  // 段鼻は全段とも屋外。屋内の上下階で明るさを切り替えない。
  if(kind==20.){
    vec3 ambient=mix(vec3(.63,.67,.71),vec3(.34,.28,.22),night);
    light=ambient*(.85+.24*n.y);
  }
  // 床際と什器の下のわずかな陰り。
  float f0=h>5.3?(q.x<26.3?5.34:5.54):.02;
  if(kind!=20.)light*=1.-.17*exp(-max(0.,h-f0)*7.)*(1.-abs(n.y));
  vec3 result=base*light+add*(kind==4.?mix(.86,1.,max(within,night)):1.);
  result+=light*shine*pow(1.-sat(dot(n,eye)),4.);
`
export function materials(light){
  const cue={within:{value:0}}
  const make=(body,extra={},options={})=>new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,...cue,...extra},fragmentShader:varying+air+frame+'void main(){\n'+body+'\n}',...options})
  return {cue,
    solid:()=>make(surface+'  gl_FragColor=vec4(haze(max(result,vec3(0.)),P),1.);',{},{vertexColors:true}),
    // 建具のガラス。外から見る昼は空を映し、館内と夜は透ける。
    glass:()=>{const m=make(start+`
  float f=pow(1.-abs(dot(n,eye)),4.);
  vec3 ray=reflect(-eye,n);ray.y=abs(ray.y);
  vec3 sky=atmosphere(normalize(ray+vec3(0.,.02,0.)));
  float day=(1.-night)*(1.-.5*dusk);
  float mirror=mix(mix(.04,.15,day),mix(.05,.028,day),within)+f*mix(.62,.40,within);
  // 店先の正対時は内部が透ける。斜めからの空の映り込みは残す。
  if(shopFront(q.x,h)||q.x<26.3&&h>5.3)
    mirror-=.045*day*(1.-within)*(1.-f);
  vec3 tint=mix(vec3(.60,.70,.72)*mix(.25,1.,day),sky,.72)*mix(1.,.55,within*day);
  gl_FragColor=vec4(haze(tint*col,P),clamp(mirror+U.y,0.,.92));`,{},{vertexColors:true,transparent:true,depthWrite:false});m.forceSinglePass=true;return m},
    // 版面。col.r は自発光の割合（0は室内の光、1は発光）、col.g は明るさ。
    print:tex=>make(start+`
  vec4 s=texture2D(sheet,U);
  if(s.a<.03||col.b>.5&&dot(toolNormal,cameraPosition-P)<0.)discard;
  vec3 light=indoor(q,h,n);
  vec3 c=s.rgb/max(s.a,.001)*mix(light*1.02,vec3(mix(.80,1.,max(within,night))),col.r)*(col.g*2.);
  gl_FragColor=vec4(haze(c,P),s.a);`,{sheet:{value:tex}},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    // 什器の足元の接地影。
    shade:()=>make(`
  if(P.y<captureFloor)discard;
  vec2 b=abs(U*2.-1.);float a=(1.-smoothstep(.45,1.,b.x))*(1.-smoothstep(.45,1.,b.y));
  gl_FragColor=vec4(vec3(.03,.03,.035),a*col.r);`,{},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  }
}

// 接地影の面。
export function shadows(){
  const P=[],N=[],C=[],U=[],J=[]
  return {
    under(s,y,t,w,d,a=.42,r=0){
      const i=P.length/3,c=Math.cos(r),e=Math.sin(r)
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){const x=(u-.5)*w,z=(v-.5)*d;P.push(...world(s+x*c-z*e,y+.006,t+x*e+z*c));N.push(0,1,0);C.push(a,a,a);U.push(u,v)}
      J.push(i,i+1,i+2,i,i+2,i+3)
    },
    geometry(){const g=new T.BufferGeometry();for(const [k,v,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(J);g.computeBoundingSphere();return g}
  }
}

// 版面。確認できた文言だけを置き、読めない本文は行の位置だけを薄い線で残す。
export function press(size,mobile){
  const canvas=document.createElement('canvas'),W=mobile?size/2:size,k=W/size
  canvas.width=canvas.height=W
  const g=pen(canvas.getContext('2d'),letters);g.scale(k,k)
  let x=4,y=4,row=0
  let P=[],N=[],C=[],U=[],J=[]
  function sheet(w,h,draw){
    if(x+w+4>size){x=4;y+=row+6;row=0}
    if(y+h+4>size)throw Error('西市場の版面の領域不足 '+[w,h,y])
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore()
    const r=[x/size,1-(y+h)/size,(x+w)/size,1-y/size]
    x+=w+6;row=Math.max(row,h)
    return r
  }
  function push(points,uvs,n,glow,level,single=0){
    const s=P.length/3
    points.forEach((p,i)=>{P.push(...world(...p));N.push(...dir(...n));C.push(glow,level/2,single);U.push(...uvs[i])})
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  // a→b は見る側から左→右。l,h は下端と上端。off は面からの離れ。
  function hang(r,a,b,l,h,off=.012,glow=0,level=1,single=0){
    const d=[b[0]-a[0],b[1]-a[1]],m=Math.hypot(...d),n=[d[1]/m,-d[0]/m],e=(p,v)=>[p[0]+n[0]*off,v,p[1]+n[1]*off]
    push([e(a,l),e(b,l),e(b,h),e(a,h)],[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],[n[0],0,n[1]],glow,level,single)
  }
  // 両面。掲示の裏からも正しい向きで読める。
  function both(r,a,b,l,h,off=.006,glow=0,level=1){hang(r,a,b,l,h,off,glow,level,1);hang(r,b,a,l,h,off,glow,level,1)}
  // 任意の四隅。左下・右下・右上・左上。
  function lay(r,q,n=[0,1,0],glow=0,level=1){push(q,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],n,glow,level)}
  // 円筒・波板など、横へ分けて貼る面。at(u)→[s,t,ns,nt]。
  function wrap(r,at,n,l,h,glow=0,level=1){
    for(let i=0;i<n;i++){const a=at(i/n),b=at((i+1)/n),u=r[0]+(r[2]-r[0])*i/n,v=r[0]+(r[2]-r[0])*(i+1)/n,s=P.length/3
      for(const [p,y,x,w] of [[a,l,u,1],[b,l,v,1],[b,h,v,3],[a,h,u,3]]){P.push(...world(p[0],y,p[1]));N.push(...dir(p[2],0,p[3]));C.push(glow,level/2,0);U.push(x,r[w])}
      J.push(s,s+1,s+2,s,s+2,s+3)}
  }
  // ここまでに貼った面を一つの形にまとめ、以後は新しい形へ貼る。画像は共有する。
  function cut(){
    const o=new T.BufferGeometry()
    for(const [k,v,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])o.setAttribute(k,new T.Float32BufferAttribute(v,n))
    o.setIndex(J);o.computeBoundingSphere();P=[];N=[];C=[];U=[];J=[]
    return o
  }
  function finish(){
    const o=cut(),t=new T.CanvasTexture(canvas);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.premultiplyAlpha=true
    return {geometry:o,texture:t}
  }
  return {sheet,hang,both,lay,wrap,cut,finish,g}
}
