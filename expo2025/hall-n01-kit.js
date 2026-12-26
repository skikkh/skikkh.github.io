// 4店で使う立体の組立てと材質。形は店の座標で作り、店構えと同じ位置・向きのメッシュに載せる。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {X,Z,C,S,WEST,EAST,edges} from './hall-n01-plan.js'
const tau=Math.PI*2
export function batch(){
  const pos=[],ink=[],uv=[],index=[]
  function quad(a,b,c,d,tone,k=0,p=1,map){
    const n=pos.length/3
    for(const v of [a,b,c,d]){pos.push(v[0],v[1],v[2]);ink.push(tone>>16,tone>>8&255,tone&255);if(!map)uv.push(k,p)}
    if(map)uv.push(...map)
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  // 中心、幅（東西）、高さ、奥行（南北）。faces は 1北 2東 4南 8西 16上 32下。
  function box(u,y,v,w,h,d,color,k=0,p=1,angle=0,faces=63){
    const c=Math.cos(angle),s=Math.sin(angle)
    const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[u+a*w/2*c-b*d/2*s,v+a*w/2*s+b*d/2*c])
    const lo=q.map(([a,b])=>[a,y-h/2,b]),hi=q.map(([a,b])=>[a,y+h/2,b])
    for(let i=0;i<4;i++)if(faces>>i&1){const j=(i+1)%4;quad(lo[j],lo[i],hi[i],hi[j],color,k,p)}
    if(faces&16)quad(hi[3],hi[2],hi[1],hi[0],color,k,p)
    if(faces&32)quad(...lo,color,k,p)
  }
  // 端の座標で置く箱。
  const slab=(u0,u1,y0,y1,v0,v1,color,k=0,p=1,faces=63)=>box((u0+u1)/2,(y0+y1)/2,(v0+v1)/2,u1-u0,y1-y0,v1-v0,color,k,p,0,faces)
  function rod(a,b,r,color,k=0,p=1,n=8,r2=r,lid=0){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),t=B.clone().sub(A).normalize()
    const e=new T.Vector3().crossVectors(t,Math.abs(t.y)<.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize()
    const f=new T.Vector3().crossVectors(t,e),m=pos.length/3
    for(let i=0;i<n;i++){
      const g=tau*i/n,x=e.x*Math.cos(g)+f.x*Math.sin(g),y=e.y*Math.cos(g)+f.y*Math.sin(g),z=e.z*Math.cos(g)+f.z*Math.sin(g)
      pos.push(a[0]+x*r,a[1]+y*r,a[2]+z*r,b[0]+x*r2,b[1]+y*r2,b[2]+z*r2)
      for(let j=0;j<2;j++){ink.push(color>>16,color>>8&255,color&255);uv.push(k,p)}
      const j=m+2*i,l=m+2*((i+1)%n)
      index.push(j,j+1,l+1,j,l+1,l)
      if(i>0&&i<n-1){if(lid&1)index.push(m,j,l);if(lid&2)index.push(m+1,l+1,j+1)}
    }
  }
  const tub=(u,v,y0,y1,r,color,k=0,p=1,n=10,r2=r,lid=0)=>rod([u,y0,v],[u,y1,v],r,color,k,p,n,r2,lid)
  const count=()=>index.length/3
  function geometry(){
    const g=new T.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(ink,3,true))
    g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {quad,box,slab,rod,tub,geometry,count}
}
// 向きを持つ家具。a=0 で北（厨房側）を向き、z の正が背もたれ側。
export function turned(m,u,v,a){
  const c=Math.cos(a),s=Math.sin(a),to=(x,z)=>[u+x*c-z*s,v+x*s+z*c]
  return {
    box(x,y,z,w,h,d,color,k,p){const [i,j]=to(x,z);m.box(i,y,j,w,h,d,color,k,p,a)},
    rod(p,q,r,color,k,l,n){const [i,j]=to(p[0],p[2]),[e,f]=to(q[0],q[2]);m.rod([i,p[1],j],[e,q[1],f],r,color,k,l,n)},
  }
}
// 足元の接触影。床より数mm上の透明な面。
// 足元の影。店の境（間仕切り）を越える分は切る。
export function shadow(fx,u,v,w,d,a=96,y=.022){
  const k=edges.findIndex((e,i)=>u>=e&&u<edges[i+1]),l=u-w/2,p=Math.max(l,edges[k]+.02),q=Math.min(u+w/2,edges[k+1]-.02),s=(p-l)/w,t=(q-l)/w
  fx.quad([p,y,v-d/2],[q,y,v-d/2],[q,y,v+d/2],[p,y,v+d/2],a<<16,0,0,[s,0,t,0,t,1,s,1])
}

const n=v=>v.toFixed(4)
const head=varying+air+`
uniform float captureFloor,seatEye;
const vec2 origin=vec2(${X.toFixed(4)},${Z.toFixed(4)});
const vec2 east=vec2(${C},${S});
const vec2 front=vec2(-${S},${C});
float speck(vec2 v){
  vec3 w=fract(v.xyx*vec3(.1031,.0973,.1079));
  w+=dot(w,w.yzx+19.1);
  return fract((w.x+w.y)*w.z);
}
float cloudy(vec2 v){
  vec2 g=floor(v),a=fract(v);
  a=a*a*(3.-2.*a);
  return mix(mix(speck(g),speck(g+vec2(1.,0.)),a.x),mix(speck(g+vec2(0.,1.)),speck(g+1.),a.x),a.y)-.5;
}
// 壁を照らす器具の光だまり。器具からの落差で広がる。
float wash(float along,float pitch,float drop){
  float a=mod(along,pitch)-pitch*.5;
  float r=.13+.24*max(0.,drop);
  return exp(-a*a/(r*r))*exp(-max(0.,drop)*.62)*smoothstep(.02,.34,drop);
}
vec3 roomLight(vec2 q,float y,vec3 m){
  float a=1.-step(${n(edges[1])},q.x),b=(1.-a)*(1.-step(${n(edges[2])},q.x)),d=step(${n(edges[3])},q.x),c=1.-a-b-d;
  float glass=mix(${n(WEST)},${n(EAST)},c+d),deep=glass-q.y;
  float day=(1.-night)*(1.-.62*dusk)*(1.-.45*rain);
  float down=max(0.,m.y),under=max(0.,-m.y),facing=dot(m.xz,front);
  vec3 lamp=a*vec3(.93,.91,.87)+b*vec3(.90,.80,.66)+c*vec3(.74,.675,.59)+d*vec3(.95,.925,.885);
  vec3 light=lamp*(.80+.21*down-.25*under+.05*facing);
  float open=(1.-smoothstep(-.4,7.2,deep))*day;
  light+=vec3(.43,.50,.58)*open*(.34+.36*down+.30*max(0.,facing));
  // カレー店の北壁、ソウルの東壁、うどんの西壁に落ちる灯り。
  light+=b*vec3(.62,.54,.34)*wash(q.x+28.5,1.28,2.84-y)*(1.-smoothstep(.02,.34,abs(q.y+9.12)));
  light+=c*vec3(.60,.46,.27)*wash(q.y+13.,1.55,3.25-y)*smoothstep(-4.9,-4.2,q.x);
  light+=d*vec3(.22,.20,.15)*wash(q.y+13.,1.6,3.1-y)*(1.-smoothstep(-3.9,-3.3,q.x));
  // 看板の桃・水色が天井の機器と卓に薄く回る。
  vec3 tube=vec3(q.x+9.2,y-3.,q.y+.7);
  light+=c*vec3(.22,.075,.19)*exp(-dot(tube,tube)*.17);
  light+=c*vec3(.05,.10,.12)*exp(-dot(tube+vec3(.2,-.1,4.2),tube+vec3(.2,-.1,4.2))*.25);
  float corner=.74+.26*smoothstep(0.,.42,y);
  return light*mix(1.,corner,1.-.6*down)*(.74+.24*seatEye+.07*night);
}
void main(){
  if(P.y<captureFloor)discard;
  vec2 q=vec2(dot(P.xz-origin,east),dot(P.xz-origin,front));
  vec3 m=normalize(toolNormal),ray=normalize(cameraPosition-P);
  if(dot(m,ray)<0.)m=-m;
  float rim=pow(1.-clamp(dot(m,ray),0.,1.),3.);
`
const solid=`
  float kind=floor(U.x+.5),power=U.y;
  vec2 side=vec2(dot(m.xz,east),dot(m.xz,front));
  vec2 p=abs(m.y)>.6?q:vec2(dot(q,vec2(side.y,-side.x)),P.y);
  float wide=max(fwidth(p.x),fwidth(p.y)),fine=1.-smoothstep(.004,.05,wide);
  vec3 c=col;
  float gloss=0.;
  if(kind==1.){
    if(q.x<${n(edges[1])}){
      // 淡い木目の長尺材。板幅は写真の靴の幅との比較。
      float row=floor(q.y/.15),shift=speck(vec2(row,3.))*1.2;
      vec2 e=abs(vec2(fract((q.x+shift)/1.2)-.5,fract(q.y/.15)-.5));
      float seam=max(smoothstep(.4985-wide,.4998,e.x),smoothstep(.485-wide*4.,.498,e.y));
      c*=.95+.13*speck(vec2(floor((q.x+shift)/1.2),row))+.07*cloudy(vec2(q.x*3.,q.y*46.))*fine-.13*seam*fine;
    }else if(q.x<${n(edges[2])}){
      // 茶の濃淡が混じる小さな長方形を、目地をずらして敷く。
      float row=floor(q.y/.105),x=q.x/.31+.5*mod(row,2.);
      vec2 e=abs(vec2(fract(x)-.5,fract(q.y/.105)-.5));
      float seam=max(smoothstep(.482-wide,.497,e.x),smoothstep(.455-wide*4.,.49,e.y));
      float t=speck(vec2(floor(x),row));
      c=mix(c,mix(c*vec3(.70,.65,.60),c*vec3(1.22,1.20,1.16),t),.35+.65*fine)*(1.+.12*cloudy(vec2(q.x*9.,q.y*60.))*fine)*(1.-.24*seam*fine);
    }else if(q.x<${n(edges[3])}){
      c*=1.+.13*cloudy(q*.9)+.08*cloudy(q*4.3)+.045*fine*cloudy(q*71.);
      gloss=.10;
    }else{
      c*=1.+.20*cloudy(q*2.4)+.13*cloudy(q*vec2(13.,9.))*fine;
      gloss=.19;
    }
  }else if(kind==2.){
    c*=.97+.13*cloudy(vec2(p.x*2.6,p.y*47.))*fine+.09*cloudy(vec2(p.x*1.3,p.y*11.));
    gloss=.05;
  }else if(kind==3.){
    gloss=.40;
    c*=.77+.29*abs(m.y)+.12*side.x;
  }else if(kind==5.){
    // 角波の鋼板。山の向きに合わせて陰影だけを傾ける。
    float w=cos(p.x*6.28318/.0765);
    float keep=1.-smoothstep(.010,.040,fwidth(p.x));
    c*=.925+.115*w*keep;
    gloss=.06+.10*max(0.,w)*keep;
  }else if(kind==6.){
    c*=.98+.19*cloudy(p*1.7)+.13*cloudy(p*vec2(7.,2.1))+.07*fine*cloudy(p*43.);
    vec2 e=abs(fract(p/vec2(.9,1.8))-.5);
    c*=1.-.10*max(smoothstep(.494,.499,e.x),smoothstep(.496,.4995,e.y))*fine;
  }else if(kind==7.){
    gloss=.24;
  }else if(kind==8.){
    float e=abs(fract(p.x/.19)-.5);
    c*=1.-.15*smoothstep(.44,.5,e)*fine+.03*cloudy(p*62.)*fine;
  }else if(kind==9.){
    // 石目の小口を積んだ注文台。
    vec2 t=vec2(p.x/.40+.5*mod(floor(p.y/.2),2.),p.y/.2),e=abs(fract(t)-.5);
    c*=.90+.22*speck(floor(t))+.10*cloudy(p*9.)-.16*max(smoothstep(.48,.495,e.x),smoothstep(.46,.49,e.y))*fine;
  }
  vec3 lit=kind==4.?vec3(1.):roomLight(q,P.y,m);
  vec3 away=reflect(-ray,m);
  float shine=.06+.42*rim+.42*pow(max(0.,away.y),22.);
  vec3 value=c*lit*power+vec3(1.,.95,.86)*gloss*shine*(kind==4.?0.:1.);
  gl_FragColor=vec4(haze(max(value,vec3(0.)),P),1.);
}`
export function finishes(light){
  const near={value:0}
  const make=(body,extra='',uniforms={},options={})=>new T.ShaderMaterial({
    vertexShader:vert,fragmentShader:extra+head+body,side:T.DoubleSide,vertexColors:true,
    uniforms:{...light.uniforms,seatEye:near,...uniforms},...options})
  const over={transparent:true,depthWrite:false,forceSinglePass:true}
  return {
    near,room:()=>make(solid),
    // 赤の成分は自発光の割合。貼り紙の裏は別の白い面で受ける。
    print:map=>make(`
      vec4 ink=texture2D(shopSheet,U);
      if(ink.a<.4)discard;
      gl_FragColor=vec4(haze(ink.rgb*mix(roomLight(q,P.y,m),vec3(1.04),col.r),P),1.);
    }`,'uniform sampler2D shopSheet;\n',{shopSheet:{value:map}}),
    // ネオン文字。にじみは画像の透明度で持ち、昼夜とも点灯する。
    neon:map=>make(`
      vec4 ink=texture2D(shopSheet,U);
      if(ink.a<.01)discard;
      gl_FragColor=vec4(haze(ink.rgb*1.13,P),ink.a);
    }`,'uniform sampler2D shopSheet;\n',{shopSheet:{value:map}},over),
    shade:()=>make(`
      vec2 e=abs(2.*U-1.);
      float a=1.-smoothstep(.24,1.,dot(e,e)*.62);
      gl_FragColor=vec4(vec3(.085,.07,.06),a*col.r);
    }`,'',{},over),
    glass:()=>make(`
      vec3 away=reflect(-ray,m);away.y=abs(away.y);
      vec3 above=atmosphere(normalize(away+vec3(.01,.06,0.)));
      float mirror=(.055+.065*(1.-night)+.40*rim)*(1.-.45*seatEye);
      vec3 value=mix(vec3(.33,.40,.45)*(1.-.72*night),above,.46);
      gl_FragColor=vec4(haze(value,P),mirror*col.r);
    }`,'',{},over),
  }
}
