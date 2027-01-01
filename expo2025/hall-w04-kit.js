// W04 館内の面・材質・版面。座標は hall-w04-plan.js の平面 [x,h,y]。画像の追加取得はない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {world,O,AX,AY,F,table,house} from './hall-w04-plan.js'
export const K={matte:0,carpet:1,wall:2,chrome:3,glow:4,land:5,window:6,wood:7,water:8,black:9,brick:10,plank:11,marble:12,strip:13,cloth:14,ceiling:15,lattice:16,tile:17,road:18,slat:19}
const tau=Math.PI*2
const dir=(x,h,y)=>[x*AX[0]+y*AY[0],h,x*AX[1]+y*AY[1]]
export function builder(){
  const P=[],N=[],C=[],U=[],J=[]
  function put(p,n,col,k,a){
    P.push(...world(...p));N.push(...n)
    C.push((col>>16&255)/255,(col>>8&255)/255,(col&255)/255);U.push(k,a)
  }
  function flat(a,b,c){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u,l=Math.hypot(i,j,k)||1
    return dir(i/l,j/l,k/l)
  }
  // 頂点は [x,h,y]。四辺形は a-b-c-d の順。
  function quad(a,b,c,d,col,k=0,p=0,normals){
    const s=P.length/3,n=normals?null:flat(a,b,c)
    ;[a,b,c,d].forEach((q,i)=>put(q,normals?dir(...normals[i]):n,col,k,p))
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  function poly(points,h,col,k=0,p=0,holes=[]){
    const s=P.length/3,v=l=>l.map(([x,y])=>new T.Vector2(x,y))
    for(const [x,y] of [points,...holes].flat())put([x,h,y],[0,1,0],col,k,p)
    for(const t of T.ShapeUtils.triangulateShape(v(points),holes.map(v)))J.push(...t.map(i=>i+s))
  }
  function box(x,y,l,h,w,d,col,k=0,p=0,a=0,faces=63){
    const c=Math.cos(a),s=Math.sin(a),q=(i,j,e)=>[x+i*w/2*c-j*d/2*s,e,y+i*w/2*s+j*d/2*c]
    const v=[[-1,-1],[1,-1],[1,1],[-1,1]],L=v.map(([i,j])=>q(i,j,l)),H=v.map(([i,j])=>q(i,j,h))
    for(let i=0;i<4;i++)if(faces>>i&1){const j=(i+1)%4;quad(L[i],L[j],H[j],H[i],col,k,p)}
    if(faces&16)quad(...H,col,k,p)
    if(faces&32)quad(...L,col,k,p)
  }
  function wall(a,b,l,h,t,col,k=0,p=0){
    box((a[0]+b[0])/2,(a[1]+b[1])/2,l,h,Math.hypot(b[0]-a[0],b[1]-a[1])+t*.9,t,col,k,p,Math.atan2(b[1]-a[1],b[0]-a[0]))
  }
  // 鉛直の筒。r は [下,上]。
  function cyl(x,y,l,h,r,s,col,k=0,p=0,n=12,cap=true,sx=1){
    const ring=(i)=>{const a=i/n*tau;return [Math.cos(a)*sx,Math.sin(a)]}
    for(let i=0;i<n;i++){
      const a=ring(i),b=ring(i+1),e=(r-s)/Math.max(.001,h-l)
      quad([x+a[0]*r,l,y+a[1]*r],[x+b[0]*r,l,y+b[1]*r],[x+b[0]*s,h,y+b[1]*s],[x+a[0]*s,h,y+a[1]*s],col,k,p,[[a[0],e,a[1]],[b[0],e,b[1]],[b[0],e,b[1]],[a[0],e,a[1]]])
    }
    if(cap)poly(Array.from({length:n},(_,i)=>{const a=ring(i);return [x+a[0]*s,y+a[1]*s]}),h,col,k,p)
  }
  // 丸棒。端点は [x,h,y]。
  function rod(a,b,r,col,k=0,p=0,n=6,t=r){
    const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=d.map(v=>v/l)
    const e=Math.abs(u[1])<.9?[0,1,0]:[1,0,0]
    let f=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];const m=Math.hypot(...f);f=f.map(v=>v/m)
    const g=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]]
    const at=i=>{const w=i/n*tau;return f.map((v,j)=>v*Math.cos(w)+g[j]*Math.sin(w))}
    for(let i=0;i<n;i++){const v=at(i),w=at(i+1);quad(a.map((c,j)=>c+v[j]*r),a.map((c,j)=>c+w[j]*r),b.map((c,j)=>c+w[j]*t),b.map((c,j)=>c+v[j]*t),col,k,p,[v,w,w,v])}
  }
  // 断面 section([外,上,色,種別,値]) を閉じた軌道に沿わせる。
  function sweep(path,section,close=true,smooth=true){
    const m=path.length,tan=path.map((p,i)=>{const a=path[close?(i+m-1)%m:Math.max(0,i-1)],b=path[close?(i+1)%m:Math.min(m-1,i+1)],x=b[0]-a[0],y=b[2]-a[2],l=Math.hypot(x,y)||1;return [y/l,-x/l]})
    const q=section.length,no=section.map((s,i)=>{const a=section[Math.max(0,i-1)],b=section[Math.min(q-1,i+1)],x=b[0]-a[0],h=b[1]-a[1],l=Math.hypot(x,h)||1;return [h/l,-x/l]})
    const at=(i,s)=>[path[i][0]+tan[i][0]*s[0],path[i][1]+s[1],path[i][2]+tan[i][1]*s[0]],nn=(i,j)=>[tan[i][0]*no[j][0],no[j][1],tan[i][1]*no[j][0]]
    for(let i=0;i<(close?m:m-1);i++)for(let j=0;j<q-1;j++){
      const e=(i+1)%m,s=section[j],t=section[j+1]
      quad(at(i,s),at(e,s),at(e,t),at(i,t),s[2],s[3]||0,s[4]||0,smooth?[nn(i,j),nn(e,j),nn(e,j+1),nn(i,j+1)]:undefined)
    }
  }
  function dome(x,y,h,rx,ry,rz,col,k=0,p=0,n=20,m=6,from=0,to=1,a=0){
    const c=Math.cos(a),s=Math.sin(a)
    const at=(i,j)=>{const u=(from+(to-from)*i/n)*tau,v=j/m*Math.PI/2,X=Math.cos(u)*Math.cos(v),Y=Math.sin(u)*Math.cos(v),H=Math.sin(v);return [[x+(X*rx*c-Y*ry*s),h+H*rz,y+(X*rx*s+Y*ry*c)],[X*c-Y*s,H,X*s+Y*c]]}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];quad(...q.map(v=>v[0]),col,k,p,q.map(v=>v[1]))}
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    g.setIndex(J);g.computeBoundingSphere()
    return g
  }
  return {quad,poly,box,wall,cyl,rod,sweep,dome,geometry,get size(){return P.length/3}}
}

const frame=`
uniform float captureFloor,cityNight,cueTime;
uniform sampler2D sheet;
uniform vec3 stripTint;
const vec2 O=vec2(${O.map(v=>v.toFixed(4))}),AX=vec2(${AX.map(v=>v.toFixed(5))}),AY=vec2(${AY.map(v=>v.toFixed(5))});
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);}
float line(float x,float w){float a=abs(fract(x)-.5),e=max(.0005,fwidth(x));return smoothstep(.5-w-e,.5-w+e*.2,a)*min(1.,w*3./e+.15);}
`
const surface=`
  vec2 q=vec2(dot(P.xz-O,AX),dot(P.xz-O,AY));
  float h=P.y-${F.toFixed(4)};
  float kind=floor(U.x+.5),amt=U.y;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  vec2 nq=vec2(dot(n.xz,AX),dot(n.xz,AY));
  float run=q.x*-nq.y+q.y*nq.x;
  vec3 base=col,add=vec3(0.);
  float shine=0.;
  // 都市模型は舞台用スポットで楕円に切り取る。展示は3500K、模型は4000K。照明設計の記載。
  float oval=length(q/vec2(${table[0].toFixed(1)},${table[1].toFixed(1)}));
  float city=(1.-smoothstep(.985,1.06,oval))*step(.76,h)*step(h,4.6);
  vec3 white=vec3(1.,.95,.83),moon=vec3(.13,.17,1.02);
  float topLight=.60+.44*max(0.,n.y)+.14*nq.x;
  vec3 cityLight=mix(white*1.55,moon*.86+vec3(.16,.13,.14),cityNight)*topLight;
  // 展示室は暗い天井の下に、床の光だまりと壁の扇形の光がある。
  vec2 pool=q-vec2(0.,0.);
  float r1=length(pool/vec2(15.6,11.));
  float rd=(r1-1.02)*4.6,ring=exp(-rd*rd);
  float ang=atan(q.y/11.,q.x/15.6);
  float spots=.62+.38*sin(ang*30.+1.3);
  float room=.33+.07*max(0.,n.y)+.05*max(0.,-n.y);
  float upperRoom=step(4.4,h);
  vec3 lit=vec3(1.,.97,.915)*(room+ring*spots*.34*(.35+.65*max(0.,n.y))*(1.-upperRoom*.45));
  // 住宅の中は低い天井の埋込灯で一段明るい。
  vec2 hq=q-vec2(${house.o.map(v=>v.toFixed(3))});vec2 st=vec2(dot(hq,vec2(${house.a.map(v=>v.toFixed(5))})),dot(hq,vec2(${house.b.map(v=>v.toFixed(5))})));
  float home=step(.02,st.x)*step(st.x,12.38)*step(.05,st.y)*step(st.y,6.42)*step(h,2.63);
  lit+=home*vec3(1.,.965,.90)*(.34+.16*max(0.,n.y));
  // 足元の間接光と画面・模型の照り返し。
  float td=(oval-1.015)*34.,toe=exp(-td*td)*exp(-h*3.2)*max(0.,n.y+.35);
  lit+=vec3(.95,1.,.86)*toe*.9;
  lit+=mix(vec3(.10,.083,.055),vec3(.018,.024,.14),cityNight)*exp(-max(0.,oval-1.)*2.2)*.8;
  if(kind==1.){
    float f=soft(q*93.)*.5+grain(floor(q*330.))*.5;
    base*=.72+.52*f*mix(1.,.55,smoothstep(3.,14.,distance(P,cameraPosition)));
  }else if(kind==2.){
    float s=abs(fract(run/2.35)-.5)*2.35,t=max(0.,amt-h);
    float fan=exp(-s*s/((.16+.33*t)*(.16+.33*t)))*exp(-t*.42)*smoothstep(-.02,.22,t);
    lit+=vec3(1.,.955,.875)*(.15+.56*fan)*step(.1,amt)*(1.-.4*smoothstep(2.4,5.,t));
    lit+=vec3(1.,.98,.95)*.10;
    base*=.985+.03*soft(vec2(run,h)*41.);
  }else if(kind==0.){
    add=base*amt*vec3(1.75,1.68,1.56);
  }else if(kind==3.){
    vec3 ray=reflect(-eye,n);
    float u=ray.y;
    vec3 sky=mix(vec3(.93,.89,.79),vec3(.05,.12,.98),cityNight);
    float lamps=pow(max(0.,sin(atan(dot(ray.xz,AY),dot(ray.xz,AX))*9.+q.x*.8)),22.)*smoothstep(.12,.5,u);
    vec3 up=sky*(.12+.44*smoothstep(-.02,.55,u)),down=mix(vec3(.36,.37,.16),vec3(.07,.08,.38),cityNight)*(.42+.5*soft(q*3.4+ray.xz*4.));
    base=base*(.07+.86*mix(down,up,smoothstep(-.12,.08,u)))+sky*(lamps*.12+.34*smoothstep(.62,.86,u)*smoothstep(1.,.88,u));
    base+=vec3(.30,.29,.27)*pow(1.-sat(dot(n,eye)),3.);
    lit=vec3(1.);city=0.;
  }else if(kind==4.){
    lit=vec3(0.);city=0.;add=base*amt;
  }else if(kind==5.){
    base*=.74+.42*soft(q*61.)+.16*grain(floor(q*240.));
  }else if(kind==6.){
    add=base*mix(.12+.30*step(1.5,amt),1.35,cityNight)*(amt>1.5?amt-1.:amt);
    base*=.32;
  }else if(kind==7.){
    base*=.80+.27*soft(vec2(run*70.,h*6.));
  }else if(kind==8.){
    float w=soft(q*38.)*.6+soft(q*97.+7.)*.4;
    base*=.74+.46*w;shine=.10;
    add=mix(vec3(.05),vec3(.01,.02,.22),cityNight)*pow(w,5.)*city;
  }else if(kind==9.){
    lit*=.55;base*=.8+.4*smoothstep(.97,1.,sin((q.x+q.y)*1.7));
  }else if(kind==10.){
    vec2 b=vec2(run/.225,h/.072);b.x+=.5*mod(floor(b.y),2.);
    float joint=max(line(b.x+.5,.035),line(b.y+.5,.075));
    base=mix(base*(.62+.62*grain(floor(b))),vec3(.33,.31,.29),joint);
    lit+=.14;
  }else if(kind==11.){
    vec2 b=abs(n.y)>.5?vec2(q.x/.14,q.y/1.6):vec2(run/.16,h/2.4);
    base*=.82+.24*grain(vec2(floor(b.x),floor(b.y+grain(vec2(floor(b.x),3.)))))+.1*soft(vec2(b.x*9.,b.y*.7));
    base*=1.-.35*line(b.x+.5,.02);lit+=.20;
  }else if(kind==12.){
    vec2 b=abs(n.y)>.5?q:vec2(run,h);
    float v=soft(b*2.1+soft(b*4.3)*2.3),w=1.-smoothstep(.0,.07,abs(v-.5));
    base*=1.-.34*w*soft(b*6.);
    base*=1.-.25*max(line(b.x/.6+.5,.004),line(b.y/1.2+.5,.003));lit+=.34;shine=.05;
  }else if(kind==13.){
    lit=vec3(0.);city=0.;add=stripTint*amt;
  }else if(kind==14.){
    base*=.87+.13*sin(run*520.)*sin(h*610.)*(1.-smoothstep(1.,3.,distance(P,cameraPosition)));lit+=.34;
  }else if(kind==15.){
    float s=smoothstep(.71,.79,soft(q*46.))*(1.-smoothstep(2.5,9.,distance(P,cameraPosition)));
    base*=1.-.24*s;
    vec2 c=q*.55+vec2(soft(q*.8+cueTime*.03),soft(q*.8-cueTime*.026))*2.4;
    float ca=pow(1.-abs(soft(c)*2.-1.),7.);
    float o=1.-smoothstep(.45,1.15,oval);
    lit=mix(vec3(1.,.93,.79)*(.40+.10*o+.022*ca),vec3(.34,.36,.74)*(.42+.12*o+.02*ca),cityNight);
  }else if(kind==16.){
    vec2 d=vec2(run*7.6,h*5.8);
    vec2 g=abs(fract(vec2(d.x+d.y,d.x-d.y))-.5);
    float hole=(1.-smoothstep(.30,.34,max(g.x,g.y)))*step(amt,h);
    vec3 metal=base*(.55+.5*pow(1.-sat(dot(n,eye)),2.));
    base=mix(metal,vec3(.035,.045,.06),hole);
    add=mix(vec3(.0),vec3(.30,.36,.44),cityNight)*hole*.75;
  }else if(kind==17.){
    vec2 g=q/.309;
    base=mix(base*(.86+.2*grain(floor(g))),vec3(.80,.83,.86),max(line(g.x,.013),line(g.y,.013))*.7);
    lit+=.33;
  }else if(kind==18.){
    base*=.9+.2*soft(q*120.);
  }else if(kind==19.){
    float s=line(h/.052,.17);
    add=base*mix(.44,.94,cityNight)*(1.-.42*s)*amt;base*=.4;
  }
  vec3 light=mix(lit,cityLight,city);
  vec3 result=base*light+add;
  result+=light*shine*pow(1.-sat(dot(n,eye)),4.);
`
export function materials(light){
  const cue={cityNight:{value:0},cueTime:{value:0},stripTint:{value:new T.Vector3(1,.05,.9)}}
  const make=(body,extra={},options={})=>new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,...cue,...extra},fragmentShader:varying+air+frame+'void main(){\n  if(P.y<captureFloor)discard;\n'+body+'\n}',...options})
  return {cue,
    solid:()=>make(surface+'  gl_FragColor=vec4(haze(max(result,vec3(0.)),P),1.);',{}, {vertexColors:true}),
    // 手すりの合わせガラス、ケース、筒。縁は緑がかる。
    glass:()=>{const m=make(`
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  float f=pow(1.-abs(dot(n,eye)),3.);
  vec3 ray=reflect(-eye,n);
  float lamps=pow(max(0.,sin(atan(ray.z,ray.x)*11.+P.x)),24.)*smoothstep(.1,.6,ray.y);
  vec3 tint=col*(.16+.30*f)+vec3(1.,.92,.78)*lamps*.35;
  gl_FragColor=vec4(haze(tint,P),clamp(U.y+.42*f+lamps*.2,0.,.9));`,{}, {vertexColors:true,transparent:true,depthWrite:false});m.forceSinglePass=true;return m},
    print:(tex)=>make(`
  vec4 s=texture2D(sheet,U);
  if(s.a<.04)discard;
  vec2 q=vec2(dot(P.xz-O,AX),dot(P.xz-O,AY));
  gl_FragColor=vec4(haze(s.rgb*col,P),s.a);`,{sheet:{value:tex}},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    // LEDの画素は近距離だけ見える。映像は会期の場面を線画と図形で描き直した静止画の切替え。
    screen:(tex,pitch)=>make(`
  vec4 s=texture2D(sheet,U);
  vec2 d=vec2(dot(P.xz-O,AX)-dot(P.xz-O,AY),P.y)/${pitch.toFixed(5)};
  vec2 w=fwidth(d);
  vec2 g=vec2(1.)-smoothstep(vec2(.28),vec2(.5),abs(fract(d)-.5));
  float dots=mix(g.x*g.y*1.45,1.,smoothstep(.10,.55,max(w.x,w.y)));
  gl_FragColor=vec4(haze(s.rgb*dots*col*1.12,P),1.);`,{sheet:{value:tex}},{vertexColors:true})
  }
}

// 版面。確認できた文言だけを置き、読めない本文は行の位置だけを薄い線で残す。
export function press(size,mobile){
  const canvas=document.createElement('canvas'),W=mobile?size/2:size,k=W/size
  canvas.width=canvas.height=W
  const g=pen(canvas.getContext('2d'),letters)
  g.scale(k,k)
  let x=4,y=4,row=0
  const P=[],N=[],C=[],U=[],J=[]
  function sheet(w,h,draw){
    if(x+w+4>size){x=4;y+=row+6;row=0}
    if(y+h+4>size)throw Error('W04 版面の領域不足 '+[w,h,y])
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore()
    const r=[x/size,1-(y+h)/size,(x+w)/size,1-y/size]
    x+=w+6;row=Math.max(row,h)
    return r
  }
  // a→b は見る側から左→右。l,h は下端と上端。off は面からの離れ。
  function hang(r,a,b,l,h,off=.012,level=1){
    const s=P.length/3,d=[b[0]-a[0],b[1]-a[1]],m=Math.hypot(...d),n=[-d[1]/m,d[0]/m]
    const e=(p,v)=>[p[0]+n[0]*off,v,p[1]+n[1]*off]
    for(const [p,u,v] of [[e(a,l),0,1],[e(b,l),2,1],[e(b,h),2,3],[e(a,h),0,3]]){P.push(...world(...p));N.push(...dir(n[0],0,n[1]));C.push(level,level,level);U.push(r[u],r[v])}
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  // 任意の四隅 [x,h,y]。左下・右下・右上・左上。
  function lay(r,q,level=1){
    const s=P.length/3
    q.forEach((p,i)=>{P.push(...world(...p));N.push(0,1,0);C.push(level,level,level);U.push(r[[0,2,2,0][i]],r[[1,1,3,3][i]])})
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  function finish(){
    const o=new T.BufferGeometry()
    o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    o.setIndex(J);o.computeBoundingSphere()
    const t=new T.CanvasTexture(canvas)
    t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
    return {geometry:o,texture:t}
  }
  return {sheet,hang,lay,finish,g}
}
