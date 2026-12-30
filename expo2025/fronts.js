import {movingStreamers} from './pavilion-wind.js'
import {coast} from './capulana.js'
import {unitedFront,seatedQueue} from './un-counters.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {incandescent} from './fixtures.js'
import {batch} from './scenery.js'
const V=(...p)=>new T.Vector3(...p)
const pi=Math.PI,tau=pi*2,half=pi*.5,front=V(0,0,1)
const ink=0x222633,brass=0xc39757,alloy=0xb6bbc2,black=0x151923
function surface(S,src){
  return new T.ShaderMaterial({
    uniforms:S.light.uniforms,vertexShader:vert,side:T.DoubleSide,
    fragmentShader:varying+air+`
      uniform float captureFloor;
      vec3 paint();
      void main(){
        if(P.y<captureFloor)discard;
        gl_FragColor=vec4(haze(paint()*col,P),1.);
      }
    `+src
  })
}
function rect(S,x,y,z,w,h,mat){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.position.set(x,y,z);S.g.add(m)
  return m
}
function frame(S,x,y,z,w,h,depth=.1,edge=.054,c=ink){
  S.box(x,y,z-depth*.5-.015,w+.03,h+.03,depth,c)
  for(const a of [-1,1]){
    S.metal(x+a*(w+edge)*.5,y,z-depth*.5,edge,h+edge*2,depth+.044,c)
    S.metal(x,y+a*(h+edge)*.5,z-depth*.5,w,edge,depth+.044,c)
  }
}
function queue(S,block,points,color=0xb61130,bright=false){
  const {metal,box,pipe}=S
  const z0=.026
  let last
  for(const [x,z,n=1]of points){
    const [u,v]=last||[x,z]
    if(last)block(x,z,u,v,.167)
    for(let i=1;i<=n;i++){
      const b=i/n,t=u+(x-u)*b,r=v+(z-v)*b
      pipe(t,z0,r,.322,.029,.322,bright?alloy:0x575b62)
      pipe(t,.042,r,.213,.011,.213,0x969aa3)
      pipe(t,.462,r,.048,.834,.048,0xb6bbc5)
      pipe(t,.088,r,.062,.082,.062,0x717882)
      pipe(t,.901,r,.077,.122,.077,black)
      pipe(t,.965,r,.061,.011,.061,0x4e5156)
      if(last){
        const dx=(x-u)/n,dz=(z-v)/n
        const span=Math.hypot(dx,dz)
        const a=-Math.atan2(dz,dx)
        box(t-dx*.5,.902,r-dz*.5,span-.036,.057,.006,color,a)
        for(let d of [.041,span-.041])box(t-dx*d/span,.901,r-dz*d/span,.045,.078,.025,ink,a)
      }
    }
    last=[x,z]
  }
}
function folded(S,block,x,z){
  const {box,metal,pipe,disk}=S
  block(x-.19,z,x+.19,z,.431)
  box(x,.049,z,1.15,.076,.814,0x252733)
  for(let a of [-1,1])for(let b of [-1,1])box(x+a*.281,.111,z+b*.196,.538,.05,.354,0x181921)
  pipe(x,.261,z,.123,.358,.123,0x45474e)
  pipe(x,1.432,z,.051,2.534,.051,black)
  pipe(x,2.762,z,.104,.095,.104,0x262b32)
  const section=[[.036,2.738],[.161,2.431],[.121,2.399],[.136,2.337],[.156,1.403],[.087,1.238],[.246,.997]]
  for(let i=0;i<12;i++){
    const a=tau*i/12
    for(let j=1;j<section.length;j++){
      const [r,y]=section[j-1],[s,v]=section[j],d=(r+s)*.5
      const pitch=Math.atan2(r-s,y-v)
      box(x+d*Math.sin(a),(y+v)*.5,z+d*Math.cos(a),.014+d*.539,Math.hypot(y-v,s-r)+.003,.025,i%3?0xe1e0dc:0xcecfd2,a,pitch,j>3?.043:0)
    }
  }
  disk(x,1.258,z,.254,.051,.254,0xece7d9)
}
function mold(){
  // 花弁の中心は裏に引き、縁を前へ返す。花の径に応じて取り付けの深さも変更。
  const p=[],uv=[],indices=[]
  for(let petal=0;petal<5;petal++){
    const base=p.length/3,a=petal*tau/5
    for(let j=0;j<=6;j++){
      const t=j/6,r=.035+.464*t
      for(let i=0;i<3;i++){
        const e=i-1
        const x=e*(.012+.136*Math.pow(Math.sin(t*pi),.62)*(.58+t*.89))+.031*t
        const y=r-.027*e*e*t
        p.push(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),.055*t*t+.031*e*e*t+.014*e*t)
        uv.push(e,t)
        if(j>0&&i>0){
          const b=base+j*3+i
          indices.push(b-4,b-3,b,b-4,b,b-1)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}
function tunis(S,block,flowers){
  const {g,pipe,metal,box,lens,print,light,beam}=S
  const mat=surface(S,`
    vec3 paint(){
      vec3 n=normalize(toolNormal);
      float v=abs(dot(n,normalize(cameraPosition-P)));
      float u=sat(abs(U.x));
      float shine=pow(sat(dot(n,normalize(sun+normalize(cameraPosition-P)))),27.);
      float edge=1.-smoothstep(.004,.081,min(1.-u,1.-U.y));
      float v0=.5+.5*sin(dot(P.xz,vec2(.414,.327))+.42*time+P.y*.37);
      vec3 rgb=mix(vec3(1.,.726,.576),vec3(1.182,.295,.497),smoothstep(.16,.9,v0));
      rgb=mix(rgb,vec3(.617,.647,1.),smoothstep(.9,1.,.5+.5*cos(.17*time)));
      float k=.61+.32*abs(dot(n,sun))+.131*U.y-.126*u;
      vec3 day=vec3(.887,.919,.926)*(k+.42*shine);
      float fold=.754+.237*U.y-.187*u+.21*sin(U.y*3.9);
      float throw0=.26+.55*exp(-abs(P.y-3.26)*.75)+.78*exp(-abs(P.y-7.49)*1.23);
      vec3 value=mix(day,rgb*throw0*fold,max(night,after));
      return value+vec3(.16,.17,.18)*(edge+pow(1.-v,3.));
    }
  `)
  const flower=batch(g,mat,mold())
  const mx=18.294
  const z=1.781,top=7.596,bottom=3.159
  // 支柱は地面に届かず庇の鼻先で受ける。最上段は屋上より高い。
  for(const h of [bottom,6.675,top])metal(mx,h,z-.098,11.235,.045,.059,ink)
  for(let i=0;i<9;i++){
    const u=12.695+i*1.399
    metal(u,5.373,z-.166,.047,4.41,.078,ink)
    metal(u,6.668,(z-.105)*.5,.068,.064,z-.183,black)
    for(let a of [1,-1]){
      const h=a===1?bottom:top
      metal(u,h,z+.174,.053,.057,.549,black)
      metal(u,h-.032*a,z+.404,.307,.162,.087,0x36383d,0,a*.785)
      lens(u,h+.007*a,z+.365,.26,.127,.013,0xfff1ef,0,a*.785)
    }
  }
  for(const [j,[mm,seq]] of flowers.entries()){
    const x=12.694+mm*.001,v=z+.007*Math.sin(j*5.11)
    pipe(x,5.375,v-.04,.005,4.425,.005,0x85858a)
    for(let i=0;i<seq.length;i+=2){
      const y=top-seq[i]*.001,d=seq[i+1]*.001
      flower(x,y,v,d,d,d,0xffffff,0,0,Math.sin(i*85+j)*.526)
      pipe(x,y,v-.013,d*.142,.065,d*.142,0xced1d5,0,half)
    }
  }
  flower.add()
  for(const y of [4.13,5.931]){
    for(let i=0;i<44;i++){
      const p=j=>V(12.694+flowers[j][0]*.001,y-.094*Math.cos(j*.574),z-.092)
      pipe.bar(p(i),p(i+1),.007,steelGray)
    }
  }
  const sign=surface(S,'vec3 paint(){return mix(vec3(.481,.009,.023),vec3(.24,.006,.023),max(after,night));}')
  const pmma=new T.Mesh(new T.BoxGeometry(2.245,2.172,.024),new T.MeshBasicMaterial({color:0x929398,opacity:.38,transparent:true,depthWrite:false}))
  pmma.position.set(14.216,5.775,1.847);g.add(pmma)
  for(let x of [13.176,15.257])for(let y of [4.744,6.761])pipe(x,y,1.794,.034,.154,.034,alloy,0,half)
  print('تونس',V(14.212,5.903,1.861),front,2.078,.919,.043,sign)
  print('チュニジア',V(14.212,5.397,1.861),front,2.029,.397,.05,sign)
  print('TUNISIA',V(14.212,4.804,1.861),front,2.049,.478,.046,sign)
  box(mx,.012,1.93,11.264,.019,3.724,0x971733)
  for(const x of [14.37,18.294,22.183]){
    beam(x,3.144,1.448,2.139,[1.42,.804,.587],4.157,.628,[0,-.943,-.274])
    beam(x,4.386,1.208,2.339,[1.821,.089,.136],5.642,.761,[0,-.223,-.844])
    beam(x,3.419,1.879,2.395,[1.093,.419,.371],4.1,.436,[0,.947,-.324])
  }
  folded(S,block,14.762,3.292);folded(S,block,23.36,2.775)
}
const steelGray=0x626a74

const display=`
  float rand1(float t){return fract(4187.1*sin(t*17.482));}
  float noise1(float x){
    float f=fract(x);
    return mix(rand1(floor(x)),rand1(floor(x)+1.),smoothstep(.0,1.,f));
  }
  float ridge(float x){
    return noise1(x)*.58+noise1(x*3.91)*.24+noise1(x*9.)*.112+noise1(x*38.1)*.047+noise1(x*110.)*.021;
  }
  vec3 leds(vec3 c,vec2 grid){
    vec2 a=fwidth(grid);
    float fac=1.-smoothstep(.22,.8,max(a.x,a.y));
    float k=smoothstep(.41,.48,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
    c*=1.-.47*k*fac;
    return c*(1.28-.38*max(night,after))+.009;
  }
`
function chile(S,block,tick){
  const {box,metal,lens,beam,print,light}=S
  frame(S,5.24,5.638,.823,9.98,1.997,.13,.039)
  const mat=surface(S,display+`
    vec3 paint(){
      float u=U.x,v=U.y;
      float t=mod(time+3.,24.);
      // 都市の稜線とアンデスの山並み。切り替えとカメラの速度は推定。
      float x=u*5.+.015*t;
      float mountain=ridge(x*1.67)*.75+.212;
      float peak=ridge(x*2.21+12.4)*.452+.19;
      vec3 skyColor=mix(vec3(.97,.917,.819),vec3(.109,.32,.741),sat((v-.46)*1.88));
      vec3 distant=mix(vec3(.27,.296,.381),vec3(.825,.821,.86),smoothstep(.565,.69,mountain-.54*(mountain-v)+.09*noise1(x*99.)));
      vec3 result=mix(skyColor,distant,step(v,mountain));
      result=mix(result,mix(vec3(.17,.23,.191),vec3(.338,.413,.299),noise1(x*17.)),step(v,peak));
      float land=.118+ridge(x*.9)*.183;
      result=mix(result,vec3(.108,.181,.079)*(.65+.56*noise1(x*97.)),step(v,land));
      if(t<9.){
        result=mix(result,vec3(.216,.294,.413),.375);
        float q=u+.008*t;
        for(int i=0;i<4;i++){
          float sx=q*(145.-float(i)*26.);
          float fy=.139-float(i)*.051;
          float b=rand1(floor(sx));
          float h=fy+b*b*.307;
          if(q>.678&&q<.699&&i==1)h=.895-5.*abs(q-.688);
          if(v<h){
            float glass=smoothstep(.53,.65,fract(sx*4.))*smoothstep(.37,.58,fract(v*89.));
            result=mix(vec3(.134,.183,.241),vec3(.353,.383,.428),b*.8)*(.73+.12*glass)+vec3(.148,.097,.037)*step(.874,rand1(floor(sx)*68.+floor(v*89.)));
          }
        }
      }
      if(t>16.){
        result=vec3(.846,.854,.861);
        for(int i=0;i<7;i++){
          vec2 p=(U-vec2(.486+.074*float(i),.461+.144*sin(float(i)*1.8)))*vec2(5.,1.);
          float r=length(p);
          float hue=.5+.5*cos(6.*p.x+2.*p.y+.4*time+float(i));
          vec3 sea=mix(vec3(.212,.443,.519),vec3(.029,.079,.168),sat(hue+r));
          sea+=vec3(.22,.197,.158)*pow(1.-abs(sin(35.*p.y+14.*p.x+time)),6.);
          if(r<.409)result=sea;
        }
      }
      if(abs(u-.108)<.074&&abs(v-.5)<.328)result=vec3(.543,.018,.041);
      return leds(result,U*vec2(1344.,272.));
    }
  `)
  rect(S,5.24,5.638,.827,9.98,1.997,mat)
  const white=incandescent(light,[.953,.962,.972],1.14,1.214)
  const ruby=incandescent(light,[.49,.014,.031],.91,.9)
  // 文字と展示画の面外誤差を 1 mm 以内に抑える。
  const week=print('Sea Week',V(3.25,5.553,.8275),front,1.946,.328,.00043,ruby)
  const es=print('Chile',V(1.339,5.385,.8275),front,1.005,.379,.00042,white)
  const jp=print('チリ',V(1.32,5.395,.8275),front,.805,.403,.00042,white)
  tick.push(t=>{
    if(!S.g.visible)return
    const phase=(t+3)%24
    week.visible=phase>16;es.visible=phase>=9;jp.visible=!es.visible
  })
  for(let i=0;i<4;i++)metal(.429+3.2*i,5.567,.317,.084,2.19,.623,ink)
  // チリ館の壁付き表示板、隠しビスと幕板。受けの鉄骨を壁面に通す。
  box(1.751,1.239,.123,3.224,.525,.17,0xb11739)
  for(let u of [.193,3.311])for(let y of [1.058,1.417])S.pipe(u,y,.212,.021,.014,.021,alloy,0,half)
  print('MAKÜN',V(.857,1.111,.212),front,1.188,.212,.005,white)
  print('THE MANTLE OF CHILE',V(2.356,1.148,.212),front,1.46,.125,.005,white)
  box(11.32,2.552,.257,2.466,.921,.043,0xb30f32)
  print('チリ',V(10.628,2.446,.283),front,.755,.304,.017,white)
  print('Chile',V(11.814,2.542,.283),front,.759,.259,.017,white)
  for(let x of [1.879,5.271,8.39]){
    lens(x,4.626,.736,.699,.009,.073,0xc4c8fd)
    beam(x,4.457,.877,2.68,[1.073,1.144,1.376],4.51,.789,[0,-.753,.424])
  }
  queue(S,block,[[.547,1.611],[4.757,1.611,2],[4.757,3.338],[.547,3.338,2],[.547,4.653],[6.806,4.653,3]])
  queue(S,block,[[6.776,1.425],[9.958,1.425,2],[9.958,4.202,2]])
}

const dragon=`
  vec3 rainbow(float t){
    return mix(mix(vec3(.005,.331,.195),vec3(.818,.649,.232),smoothstep(.24,.29,t)),
      mix(vec3(.741,.021,.021),vec3(.887,.299,.006),smoothstep(.76,.935,t)),smoothstep(.36,.401,t));
  }
  vec3 hills(vec2 p,vec3 color){
    for(int i=0;i<6;i++){
      float j=float(i);
      vec2 b=p-vec2(.168+j*.231,.098+.072*sin(j*3.82));
      b.y=max(0.,b.y);
      float r=length(b);
      float radius=.159+.114*(.5+.5*sin(j*7.92));
      if(r<radius)color=rainbow(fract(r*13.22+.4*j));
    }
    return color;
  }
  float rays(vec2 p,float n){
    return (.5+.5*cos(n*atan(p.y,p.x)));
  }
  vec3 silk(vec2 p){
    vec2 d=p-.5;
    float r=length(d);
    float t=.035*sin(p.y*9.)+.055*cos(7.21*p.x);
    return mix(vec3(.813,.042,.051),vec3(.923,.785,.425),smoothstep(.37,.49,.51*cos(92.*r+24.*t)+.094)*.41);
  }
`
function vietnam(S,block,tick){
  const {g,light,lens,metal,disk,box,beam,print}=S
  const gold=incandescent(light,[1,.661,.134],.94,1.19)
  const paper=incandescent(light,[1,.859,.767],1.077,1.27)
  const left=12.386,w=7.41,mid=left+w*.5
  frame(S,18.292,4.972,.647,11.802,2.93,.114,.04)
  // 左はLED、中央は庇手前の切り文字と下地、右は固定の装飾。
  rect(S,mid,4.972,.65,w,2.93,surface(S,display+dragon+`
    vec3 paint(){
      vec2 p=U*vec2(2.53,1.);
      float t=mod(time+2.1,29.2);
      vec3 c=mix(vec3(.146,.68,.76),vec3(.931,.896,.783),smoothstep(.0,.627,U.y));
      if(t<8.||t>23.8){
        float h=ridge(5.*p.x+.025*t)*.39+.269;
        c=mix(c,vec3(.079,.566,.571),.67*step(U.y,h));
        c=mix(c,vec3(1.),.31*smoothstep(.655,.992,ridge(U.y*7.1+U.x-.073*t)));
        c=hills(p*vec2(.529,1.26),c);
      }else if(t<13.6){
        vec2 q=p-vec2(1.298,.542);
        float phi=atan(q.x,q.y);
        float a=mod(phi+3.141593/5.,6.283185/5.)-3.141593/5.;
        c=mix(c,vec3(.086,.373,.409),.432*step(U.y,ridge(p.x*5.+t*.133)*.94));
        float ribbon=U.y+.117*sin(5.2*p.x-t*.214)-.483;
        c=mix(c,vec3(.789,.037,.021)*(.7+.275*cos(14.*ribbon)),1.-smoothstep(.142,.218,abs(ribbon)));
        if(length(q)*cos(1.257-abs(a))<.141)c=mix(vec3(.776,.28,.034),vec3(1.,.901,.487),step(.0,a));
      }else if(t<23.8){
        c=silk(U+vec2(.012*t,0.))*.776;
      }
      return leds(c,U*vec2(1372.,544.));
    }
  `))
  const words=[
    print('VIETNAM',V(mid,4.999,.654),front,3.513,.595,.012,gold),
    print('WELCOME TO',V(mid,5.119,.654),front,4.336,.629,.009,paper),
    print('VIETNAM',V(mid,4.237,.654),front,3.53,.607,.009,paper)
  ]
  tick.push(t=>{
    if(!g.visible)return
    const v=(t+2.1)%29.2
    words[0].visible=v<8||v>23.8
    words[1].visible=words[2].visible=v>=13.6&&v<23.8
  })
  const band=surface(S,dragon+`
    vec3 paint(){
      vec2 p=U*vec2(3.,1.);
      float r=length(fract(p+vec2(.077,.518))-.5);
      float f=fract((p.y+.056*sin(7.*p.x)+.034*sin(10.*p.x+3.14*p.y))*5.41);
      vec3 c=rainbow(f);
      if(r<.211)c=mix(vec3(.824,.168,.037),vec3(.807,.792,.649),step(.07,r));
      c=mix(c,vec3(.371,.005,.011),step(.464,fract(p.x+.5))*(1.-step(.526,fract(p.x+.5))));
      return c*mix(.785,.469,max(night,after));
    }
  `)
  rect(S,23.393,4.976,.65,1.604,2.92,surface(S,dragon+`
    vec3 paint(){return silk(U)*mix(.572,.23,max(night,after));}
  `))
  rect(S,21.17,4.892,1.018,2.833,3.122,band)
  box(21.17,4.892,.826,2.83,3.119,.372,ink)
  print('VIETNAM',V(21.163,5.015,1.036),front,2.129,.328,.072,paper)
  print('ベトナム',V(21.163,4.574,1.036),front,1.296,.248,.052,paper)
  const panels=surface(S,display+dragon+`
    vec3 paint(){
      vec2 p=U*vec2(1.321,1.);
      vec3 c=mix(vec3(.036,.286,.125),vec3(.823,.746,.469),smoothstep(.163,.818,ridge(3.*p.x+2.32*p.y)));
      c=mix(c,vec3(.937,.837,.674),step(.293,p.y)*step(abs(p.y-.636-.071*cos(7.*p.x)),.039));
      for(int i=0;i<3;i++){
        vec2 d=p-vec2(.193+.458*float(i),.689+.114*sin(float(i)*5.66));
        if(length(d)<.084)c=rainbow(fract(length(d)*28.));
      }
      float rail=length((p-vec2(1.212,-.03))*vec2(.802,1.17));
      if(abs(rail-.64)<.055)c=vec3(.669,.812,.711)*(.517+4.*(rail-.564));
      c=hills(p,c);
      return c*(.532+.175*U.y-.221*max(night,after));
    }
  `)
  for(const [x,w] of [[13.717,4.139],[22.555,4.566]]){
    box(x,1.542,.157,w,3.039,.313,0x445344)
    rect(S,x,1.542,.316,w,3.039,panels)
  }
  // 金色の太陽文様の円盤
  disk(13.022,2.201,.357,1.06,.089,1.06,brass,0,half)
  disk(13.022,2.201,.41,.919,.019,.919,0x4d331a,0,half)
  disk(13.022,2.201,.438,.635,.044,.635,brass,0,half)
  for(let i=0;i<24;i++){
    const a=i*pi/12
    metal(13.022+.228*Math.sin(a),2.201+.228*Math.cos(a),.467,.019,.331,.019,0xedce89,0,0,-a)
  }
  // Hikari-01と02。外縁には上辺で吊った赤い四角、暗い軒内に一段低い列。
  const cloth=new T.PlaneGeometry(1,1,4,3)
  const pos=cloth.attributes.position
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),t=.5-pos.getY(i)
    pos.setZ(i,t*(.107*Math.sin(5.73*u)+.067*t))
  }
  cloth.computeVertexNormals()
  const flags=batch(g,surface(S,`
    vec3 paint(){
      vec2 q=U-.5;
      float a=abs(mod(atan(q.x,q.y+.00001)+.62831853,1.25663706)-.62831853);
      float edge=length(q)*cos(1.25663706-a)-.089;
      float aa=max(.004,.65*fwidth(edge));
      float star=1.-smoothstep(-aa,aa,edge);
      float face=.61+.39*abs(dot(normalize(toolNormal),normalize(vec3(.31,.44,.93))));
      vec3 c=mix(vec3(.759,.012,.029),vec3(1.,.749,.163),star);
      return c*face*mix(.89,.55,max(night,after));
    }
  `),cloth)
  for(let j=0;j<3;j++){
    const z=j===0?1.799:j===1?1.11:.61
    const y=j===0?3.284:2.948
    if(j)for(let i=0;i<8;i++)metal(12.691+i*1.557,3.025,z,.02,.174,.022,ink)
    metal(18.197,y,z,11.594,.018,.016,ink)
    for(let i=0;i<28;i++){
      const x=12.619+i*.413
      const pitch=.16*Math.sin(i*1.38+j*.98)-.045,roll=.085*Math.cos(i*1.11+.63*j)
      const h=j===0?.228:.319,r=h*.5
      flags(x+r*Math.sin(roll),y-r*Math.cos(pitch)*Math.cos(roll),z-r*Math.sin(pitch)*Math.cos(roll),.232,h,h,j===0?0xffffff:0xbdacac,0,pitch,roll)
    }
  }
  movingStreamers(flags.add().material,light)
  for(const x of [12.606,15.143,18.037,21.46,23.897])beam(x,2.693,1.242,2.313,[2.423,.969,.456],5.85,.84,[0,-.906,-.219])
  const blue=0x19559a
  queue(S,block,[[12.533,1.55],[15.477,1.55,2],[15.477,3.05],[12.533,3.05,2],[12.533,4.53],[17.744,4.53,3]],blue,true)
  queue(S,block,[[20.914,1.139],[23.835,1.139,2],[23.835,3.03],[19.711,3.03,2],[19.711,4.53],[23.835,4.53,2]],blue,true)
}

function jordan(S,block){
  const {metal,box,print,beam,lens,light}=S
  const x0=49.061,w=11.677,x1=x0+w,cx=x0+w*.5
  const linen=[0xc3b093,0xdfcbae,0xd29b60,0xd7b38b,0xb59069]
  // 薄い幕を取り去った範囲の水切り。四重の房の間には光を通す。
  metal(cx,3.472,1.728,w,.165,.121,0x3c4147)
  for(let j=0;j<4;j++){
    const z=1.756-.213*j
    metal(cx,3.239,z,w,.064,.059,0x535048)
    for(let i=0;i<454;i++){
      const x=x0+(i+.54)*w/454
      const n=Math.sin(571.345*i+j*201.41)
      const h=.793+.027*n+.013*Math.cos(3.65*x+5.1*j)
      box(x,3.209-h*.5,z+n*.003,.014,h,.011,linen[(i*23+j*6)%5],n*.514,0,Math.sin(i*3.73)*.013)
    }
  }
  for(const x of [51.008,54.781,58.472]){
    metal(x,3.363,1.893,.036,.121,.291,ink)
    box(x,3.275,2.028,.362,.112,.13,black,0,-.88)
    lens(x,3.218,1.981,.326,.096,.015,0xffeab3,0,-.88)
    beam(x,3.11,1.974,.359,[2.212,1.485,.799],5.617,.726,[0,-.752,-.66])
    beam(x,6.639,1.518,2.731,[1.577,.95,.595],4.892,.786,[0,-.839,-.531])
    beam(x,5.471,1.729,2.619,[1.97,1.202,.649],4.238,.893,[0,.692,-.636])
    beam(x,3.007,.527,.731,[1.86,1.115,.523],4.415,.677,[0,-.906,.177])
  }
  frame(S,cx,5.168,.864,w,3.146,.214,.034,0x25222b)
  const step=w/24
  const shades=[0xa1191d,0x631b20,0xcf2d23,0xe35030,0x6c1017,0x99211a]
  for(let i=0;i<=24;i++){
    const x=x0+i*step
    metal(x,5.169,.938,.021,3.144,.156,0x463731)
    if(i===24)continue
    const u=x+.5*step
    // 上段は赤と黒の折り面。看板のところで斜めに納める。
    for(let j=0;j<4;j++){
      const cy=6.535-j*.396
      if(i+j*1.009>19.537)continue
      for(const s of [-1,1]){
        const d=s*(((i+j)%2===0)?1:-1)
        const angle=pi*.251
        const k=shades[(j*27+i*137+s+2)%6]
        box(u+s*.101,cy,1.106,.249,.243,.016,d>0?k:0x35282a,-s*.591,0,angle)
        box(u+s*.104,cy+.018,1.049,.262,.235,.025,0x752829,-s*.323,0,angle)
      }
    }
    for(let j=0;j<3;j++)for(let s of [-1,1]){
      const angle=s*.952
      const x=u+s*.119
      const y=4.586-.367*j
      box(x,y,1.09,.436,.115,.033,shades[(i*7+15*j+1)%6],0,-.213,-angle)
      box(x,y-.089,1.116,.424,.079,.031,0x681612,0,.421,-angle)
    }
  }
  for(const y of [3.618,4.917,6.721])metal(cx,y,1.038,w,.058,.182,0x252b30)
  // 切り欠きのある右上の額。外形の斜辺に細い見切りを回す。
  const path=new T.Shape([new T.Vector2(57.93,6.722),new T.Vector2(x1,6.722),new T.Vector2(x1,4.96),new T.Vector2(59.525,4.96)])
  const f=new T.Mesh(new T.ExtrudeGeometry(path,{depth:.016,steps:1,bevelEnabled:false}),light.material(10,null,[.126,.113,.116]))
  f.position.z=1.197;S.g.add(f)
  metal.bar(V(57.927,6.722,1.22),V(59.525,4.96,1.22),.029,0x8f9294)
  print('ヨルダン',V(59.557,6.036,1.231),front,2.173,.452,.043)
  print('الأردن',V(59.988,5.353,1.231),front,1.261,.496,.049)
  // 大きな菱の象嵌、案内灯、正面の自立字
  box(50.612,1.482,.073,1.206,1.206,.144,0xe0c387,0,0,.785)
  for(let j of [-1,1]){
    box(50.612+.522*j,1.482+.522*j,.151,1.182,.051,.026,0x583923,0,0,-pi*.25)
    box(50.612-.522*j,1.482+.522*j,.151,1.182,.051,.026,0x583923,0,0,pi*.25)
  }
  for(let a of [0,pi*.25])box(50.612,1.482,.151,.24,.24,.038,0x33202a,0,0,a)
  const x=51.317,z=5.152
  box(x,.314,z,4.461,.608,.72,0x721826)
  metal(x,.033,z,4.449,.061,.707,ink)
  print('JORDAN',V(x,.621,z-.059),front,3.278,.625,.165,light.material(5,null,[.201,.17,.157]))
  block(x-1.989,z,x+1.989,z,.592)
  beam(x,.822,z+1.036,3.51,[.854,.657,.442],3.218,.921,[0,-.152,-.98])
  metal(58.064,.069,1.039,.771,.117,.517,ink)
  metal(58.064,.297,1.039,.046,.359,.046,black)
  frame(S,58.064,1.294,1.094,.688,1.576,.109,.037)
  lens(58.064,1.294,1.091,.687,1.574,.019,0xffe8ac)
  for(let i=0;i<3;i++)box(58.064,1.103+i*.149,1.106,.552,.039,.009,0xb62825,0,0,pi*.28)
  print('JORDAN',V(58.064,1.764,1.112),front,.589,.125,.006,light.material(5,null,[.203,.157,.121]))
  block(57.959,1.039,58.168,1.039,.479)
}
function station(S,block){
  const {metal,box,pipe,print,light}=S
  const cx=30.48
  frame(S,cx,5.038,.915,11.649,3.184,.165,.047)
  rect(S,cx,5.038,.918,11.649,3.184,surface(S,`
    vec3 paint(){
      vec2 p=U*vec2(3.65,1.);
      vec3 c=mix(vec3(.014,.143,.481),vec3(.031,.419,.874),.5+.478*cos(1.291*p.x+p.y));
      float r=length((p-vec2(.92,2.141))*vec2(.563,.87));
      float b=length(p-vec2(1.91,.48));
      float pattern=abs(fract(r*1.28+p.x*.11)-.5);
      pattern=min(pattern,abs(fract(b*1.332)-.5));
      pattern=min(pattern,abs(fract(length(p-vec2(-.23,-.294))*1.026)-.5));
      float rim=smoothstep(.823,1.991,b);
      c*=1.-(1.-smoothstep(.032,.061,pattern))*rim*.678;
      float spot=pow(.5+.5*cos(5.91*p.x),5.);
      c*=mix(.766,.162+spot*.576*(1.-.672*p.y),max(after,night));
      return c;
    }
  `))
  const text=incandescent(light,[.91,.96,1],.869,1.21)
  print('ROBOT & MOBILITY',V(31.486,5.135,.926),front,7.56,.624,.039,text)
  print('STATION',V(29.442,4.214,.926),front,3.472,.622,.039,text)
  // 腰がくびれた立体の線と縦横の曲線
  for(let j=0;j<5;j++)for(let i=0;i<20;i++){
    const f=u=>{
      const v=u*2-1,a=v*(.572+.246*v*v)
      return V(26.541+a,5.016+.746*Math.cos(pi*(u+j*.394)),.986+.019*Math.sin(pi*u+j))
    }
    S.unit.bar(f(i/20),f((i+1)/20),.027,0xffffff)
  }
  for(const s of [-1,1]){
    const f=t=>V(26.541+s*(.563+.225*t*t),5.005+t*.758,.966)
    for(let j=0;j<12;j++)S.unit.bar(f(j/6-1),f((j+1)/6-1),.045,0xffffff)
    S.unit.bar(V(25.75,5.005+s*.758,.966),V(27.324,5.005+s*.758,.966),.042,0xffffff)
  }
  // 青白のコーンと、二色の立入防止バー
  const cone=batch(S.g,surface(S,`
    vec3 paint(){
      float f=fract(U.y*2.515+U.x*1.999);
      vec3 c=mix(vec3(.013,.077,.353),vec3(.81,.823,.863),smoothstep(.625,.632,f));
      float diffuse=sat(dot(normalize(toolNormal),sun));
      return c*mix(.238+.818*diffuse,.144,max(after,night));
    }
  `),new T.CylinderGeometry(.034,.155,.688,20))
  const places=[[24.546,2.238],[26.46,2.238],[28.374,2.238],[28.374,4.152],[26.46,4.152],[24.546,4.152]]
  for(let j=0;j<places.length;j++){
    const [x,z]=places[j]
    box(x,.042,z,.405,.064,.405,0x23457d)
    cone(x,.409,z,1,1,1,0xffffff)
    pipe(x,.581,z,.147,.053,.147,ink)
    if(!j)continue
    const [u,v]=places[j-1]
    const a=V(x,.588,z),b=V(u,.588,v)
    for(let i=0;i<14;i++)pipe.bar(a.clone().lerp(b,i/14),a.clone().lerp(b,(i+1)/14),.036,i%2?0x1b469e:0xf1f4fa)
    block(x,z,u,v,.189)
  }
  cone.add()
}

function parasol(S,block,x,z,r=1.329,c=0xf1e6cf){
  const {box,metal,pipe}=S
  // 路上の置き基礎、分割錘、折り畳み骨と外縁。中心が高く、水切りへ向かって下がる。
  block(x,z,x,z,.455)
  box(x,.049,z,.626,.084,.626,0x363435)
  for(let a of [-1,1])for(let b of [-1,1])box(x+.157*a,.113,z+.157*b,.295,.051,.295,0x2c2e30)
  pipe(x,1.391,z,.049,2.686,.049,0x514941)
  pipe(x,.311,z,.091,.351,.091,0x4c5055)
  pipe(x,2.069,z,.091,.143,.091,0x363738)
  const p=(i,d,h)=>V(x+d*Math.sin(pi*i/4),h,z+d*Math.cos(pi*i/4))
  const cloth=(r0,r1,h0,h1)=>{
    const vertices=[],indices=[]
    for(let i=0;i<8;i++){
      for(let j=0;j<5;j++){
        const t=j/4
        const y=h1-.037*Math.sin(pi*t)*r1
        const pt=p(i,r1,y).lerp(p(i+1,r1,y),t)
        const a=p(i,r0,h0).lerp(p(i+1,r0,h0),t)
        const b=vertices.length/3
        vertices.push(...a.toArray(),...pt.toArray())
        if(j)indices.push(b-2,b,b-1,b,b+1,b-1)
      }
      pipe.bar(p(i,r0,h0-.021),p(i,r1,h1-.021),.014,0x8a8276)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    const col=new T.Color(c).convertLinearToSRGB()
    S.g.add(new T.Mesh(geo,S.light.material(5,null,col.toArray())))
  }
  cloth(r*.226,r,2.601,2.257)
  cloth(.011,r*.271,2.779,2.636)
  pipe(x,2.806,z,.072,.085,.072,0x5c4f3b)
  for(let i=0;i<8;i++){
    metal.bar(V(x,2.066,z),p(i,r*.529,2.426),.018,0x79716a)
    pipe.bar(p(i,.019,2.685),p(i,r*.354,2.502),.015,0x77716d)
  }
}
function peru(S,block){
  const {box,metal,lens,print,light,beam}=S
  const x=42.353
  frame(S,x,5.158,1.234,11.084,3.195,.208,.034,0x424d58)
  const white=incandescent(light,[.892,.889,.86],.968,1.052)
  // 下絵は実際に平面印刷された風景。輪郭ごとの薄い板を深さ3段に取り付ける。
  const ink=light.material(10,null,[1,1,1])
  S.attachAtlas=meshes=>{
    const tex=meshes.find(m=>m.userData.label==='3-19-0')?.material.uniforms.tex.value
    if(!tex)throw Error('ペルー館の印刷層を検出できません')
    ink.uniforms.tex.value=tex;ink.uniforms.mapped.value=true
  }
  const side=light.material(5,null,[.121,.161,.159])
  function panel(points,d,mat){
    const line=new T.Shape(points.map(([u,y])=>new T.Vector2(11.08*u/532,3.197*(153-y)/153)))
    const geo=new T.ExtrudeGeometry(line,{depth:.04,steps:1,bevelEnabled:false})
    const {uv,position}=geo.attributes
    for(let i=0;i<position.count;i++){
      const u=36.811+position.getX(i),y=3.559+position.getY(i)
      uv.setXY(i,.58961+.006382*u,.126272-.006382*y)
    }
    const layer=new T.Mesh(geo,[mat,side])
    layer.position.set(36.811,3.559,d)
    S.g.add(layer)
  }
  rect(S,x,5.158,1.242,11.08,3.197,surface(S,display+`
    vec3 paint(){
      float h=.991-.221*sin(3.14159265*U.x)+.064*ridge(U.x*12.);
      vec3 sky=mix(vec3(.023,.204,.402),vec3(.091,.476,.751),sat(U.y));
      vec3 a=mix(vec3(.035,.081,.139),vec3(.055,.158,.274),U.x);
      vec3 c=mix(a,sky,smoothstep(h-.011,h,U.y));
      if(U.y<.468+.253*ridge(10.*U.x))c*=.78;
      return c*mix(.941,.534+.418*pow(1.-U.y,2.),max(night,after));
    }
  `))
  panel([[81,153],[88,141],[108,141],[132,117],[131,102],[165,65],[203,78],[239,18],[272,31],[282,63],[309,65],[328,84],[346,84],[368,126],[388,123],[391,153]],1.441,ink)
  panel([[128,153],[156,118],[176,116],[182,93],[202,86],[229,95],[230,103],[257,106],[266,117],[284,117],[309,135],[318,153]],1.667,ink)
  panel([[399,153],[406,134],[432,129],[446,119],[465,110],[475,83],[486,83],[487,57],[523,55],[526,85],[532,85],[532,153]],1.384,ink)
  for(const u of [39.64,40.482,41.64,42.667,43.36]){
    metal(u,3.791,1.477,.028,.429,.409,inkSteel)
    metal(u,4.359,1.371,.035,.033,.293,inkSteel)
  }
  // 白い渦巻きの先は屋号の筆画に連続する。
  const spiral=t=>V(38.027+(.042+.058*t)*Math.cos(t*4.16),5.848+(.042+.058*t)*Math.sin(t*4.16),1.329)
  for(let i=0;i<48;i++)S.unit.bar(spiral(i*.129),spiral((i+1)*.129),.045,0xf7f3ee)
  S.unit.bar(V(37.695,5.202,1.329),V(37.659,5.858,1.329),.058,0xf7f3ee)
  print('Peru',V(39.027,5.766,1.316),front,1.407,.354,.054,white)
  print('ペルー',V(38.301,4.063,1.32),front,1.259,.339,.061,white)
  print('マチュピチュ',V(45.386,4.638,1.287),front,1.367,.218,.033,white)
  print('Machu Picchu',V(45.414,4.438,1.287),front,1.206,.149,.037,white)
  for(let i=0;i<3;i++){
    const q=46.086+i*.514
    box(q,6.332,1.344,.418,.066,.03,0xe0e8de)
    box(q-.171,6.274,1.344,.074,.16,.03,0xe0e8de)
    box(q+.164,6.271,1.344,.074,.181,.03,0xe0e8de,0,0,.25)
  }
  metal(42.346,3.335,1.832,11.418,.179,.071,0xb92821)
  box(38.986,2.098,.407,3.644,1.597,.083,0xba171c)
  for(const [label,xx,y,l,h] of [['無限の多様性を',38.86,2.553,2.291,.264],['秘めた国',38.425,2.21,1.403,.263],['Infinite',38.066,1.976,.656,.146],['possibilities',38.257,1.779,1.031,.144]]){
    print(label,V(xx,y,.454),front,l,h,.013,white)
  }
  for(let j=0;j<8;j++){
    const u=37.581+j*.407
    for(const a of [-1,1])for(const b of [-1,1])box(u+a*.067,.419+b*.067,.412,.032,.196,.025,0xf8daca,0,0,a*b*pi/4)
  }
  for(const u of [38.48,42.24,45.82]){
    lens(u,3.178,1.482,.598,.031,.134,0xffecdb)
    beam(u,3.082,1.426,1.173,[1.591,.647,.391],4.616,.638,[0,-.823,-.464])
  }
  parasol(S,block,39.936,2.272,1.302)
  parasol(S,block,43.221,2.237,1.341)
  parasol(S,block,46.207,5.447,1.194)
  parasol(S,block,36.684,5.407,1.292)
  queue(S,block,[[37.156,1.934],[38.906,1.934],[38.906,3.677],[34.652,3.677,2],[34.652,4.891],[42.019,4.891,4],[42.019,3.698],[40.978,3.698],[40.978,1.376]],0x972131)
  queue(S,block,[[45.002,1.245],[45.002,3.078],[47.412,3.078,2],[47.412,5.233]],0x99232c)
}
const inkSteel=0x384048
function airMobility(S,block){
  const {box,metal,print,light}=S
  // 点群の印刷面に重なる元の看板表面14面。袖や奥の壁は残す。
  S.cut['3-19-0'].push(12927,12928,12929,12930,12932,12934,12940,12941,12942,12943,12944,12946,12948,12949)
  const white=incandescent(light,[.871,.941,.981],.994,1.081)
  metal(17.952,6.607,.807,37.72,.208,.188,0x333a3f)
  frame(S,6.063,5.053,.485,12.114,2.961,.169,.022,0x413f3c)
  frame(S,18.46,5.033,.689,11.509,2.925,.169,.028,0x424040)
  // 57.96秒。帯の奥へ戻る対の金物。観測できた中央と英字側。
  // 51.09秒、53.31秒。日本語側の対も追加し、左端の上枠は空が透けるように返す。
  metal(-.872,6.607,.355,.072,.143,.716,0x333a3f)
  metal(-.451,6.607,.031,.77,.143,.068,0x333a3f)
  metal(-.030,6.607,.355,.072,.143,.716,0x333a3f)
  for(const x of [2.0965,5.733,9.377]){
    for(const dx of [-.06,.06])metal(x+dx,6.519,.604,.046,.084,.424,0x30333b)
  }
  coast(S,block,queue,folded)
  const coastName=incandescent(light,[.874,.979,1],1.956,1.32)
  print('モザンビーク',V(2.751,5.163,.497),front,3.121,.486,.022,coastName)
  print('どこまでも広がる水平線をその目で',V(3.055,4.714,.497),front,3.738,.213,.016,coastName)
  print('MOZAMBIQUE',V(9.258,5.167,.497),front,3.858,.451,.02,coastName)
  print('Expanding Horizons',V(9.821,4.758,.497),front,2.684,.259,.02,coastName)
  rect(S,18.46,5.033,.695,11.509,2.925,surface(S,display+`
    vec3 paint(){
      float x=U.x,y=U.y;
      float d=.641*ridge(5.376*x+1.42*U.y)+.359*ridge(3.268*y+2.91*x);
      vec3 c=mix(vec3(.017,.248,.652),vec3(.52,.742,.813),d*.644);
      c=mix(c,vec3(.631,.544,.449),sat(x*x+(.338+d*.394)*(1.-y)));
      c=mix(c,vec3(.036,.083,.19),1.-smoothstep(.134,.235,y));
      float lit=max(night,smoothstep(.35,1.,after));
      c=mix(c*.817,(c*vec3(1.15,.88,.63)+vec3(.767,.521,.235))*(.96+.195*cos((x-.239)*20.06)),lit);
      return c;
    }
  `))
  const shadow=light.material(5,null,[.16,.219,.422])
  for(const [label,y,w,h]of [['Advanced Air Mobility Station',5.212,10.158,.649],['空飛ぶクルマステーション',4.364,7.117,.566]]){
    print(label,V(18.497,y-.044,.700),front,w,h,.011,shadow)
    print(label,V(18.459,y,.716),front,w,h,.024,white)
  }
}

function united(S,block,orbs){
  const {box,metal,pipe,light,print,lens,g,beam}=S
  const white=0xf2efe7
  const x=30.253
  const shell=surface(S,`
    vec3 paint(){
      vec3 n=normalize(toolNormal);
      vec3 v=normalize(cameraPosition-P);
      vec3 r=reflect(-v,n);
      float soft=sat(dot(n,sun)*.48+.52);
      float edge=pow(1.-sat(dot(n,v)),3.);
      float high=pow(sat(dot(normalize(v+sun),n)),64.);
      float spec=pow(sat(dot(normalize(vec3(.58,.624,-.497)),r)),57.);
      float row=pow(sat(1.-abs(r.y+.32)),12.)*smoothstep(.15,.64,cos(r.x*41.));
      float reflection=pow(smoothstep(.081,.5,r.y),3.);
      vec3 day=col*(.724+soft*.345+.152*n.y);
      day+=vec3(.117,.163,.193)*(edge+.496*reflection)+vec3(.997,.985,.891)*(.31*spec+.661*high+.176*row);
      float foot=(1.-smoothstep(3.817,5.13,P.y));
      float shine=pow(sat(dot(r,normalize(vec3(.03,-.944,.331)))),8.);
      vec3 lit=col*(.432+foot*.46+.242*sat(-n.y)+.228*smoothstep(5.38,6.19,P.y))+.41*shine*vec3(.669,.84,1.)+.066*edge;
      return mix(day,lit,max(night,after))/max(col,vec3(.026));
    }
  `)
  const balls=batch(g,shell,new T.SphereGeometry(.5,18,12))
  const colors=[0x2496bd,0x2d95bf,0x4ba4d0,0x2b88b1,0x1678a5,0x2f94bf,0x74b4d1]
  for(const [i,[u,v,z,r]] of orbs.entries()){
    const d=r*.002
    balls(24.798+u*.001,6.204-v*.001,z*.001,d,d,d,colors[(i*53+i%11)%7])
  }
  balls.add()
  const glassMat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,
    fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 ray=normalize(P-cameraPosition),n=normalize(toolNormal);
      vec3 r=reflect(ray,n);
      float v=abs(dot(n,ray));
      float k=smoothstep(.42,.912,r.y)*.117;
      vec3 c=mix(vec3(.501,.676,.723),atmosphere(r),.74);
      gl_FragColor=vec4(haze(c,P),.094+.381*pow(1.-v,4.)+k);
    }`})
  // 中央の白色の枠。外壁の地球儀の経緯線と両脇の葉を個々に組み立てる。
  const mid=5.183,z=1.305
  const emblem=batch(g,incandescent(light,[1,.972,.926],1.148,1.622),new T.CylinderGeometry(.5,.5,1,6))
  for(let j=1;j<=4;j++){
    const r=j*.123
    const p=t=>V(x+r*Math.cos(t),mid+r*Math.sin(t),z)
    for(let i=0;i<56;i++)emblem.bar(p(i*tau/56),p((i+1)*tau/56),j===4?.025:.012,white)
  }
  for(let i=0;i<12;i++)emblem.bar(V(x,mid,z),V(x+.479*Math.cos(i*pi/6),mid+.479*Math.sin(i*pi/6),z),.013,white)
  for(let a of [-1,1]){
    const p=(t,r=.708)=>V(x+a*r*Math.cos(t),mid+r*Math.sin(t),z+.016)
    for(let i=0;i<24;i++)emblem.bar(p(-1.667+i*.106),p(-1.667+(i+1)*.106),.027,white)
    for(let i=0;i<9;i++){
      const t=-1.311+i*.232
      for(let e of [-1,1])emblem.bar(p(t,.697),p(t+.162,.694+e*.132),.052,white)
    }
  }
  emblem.add()
  for(const a of [25.842,34.66])beam(a,3.174,.604,.934,[1.641,1.567,1.346],5.22,.69,[0,-.855,-.512])
  const shades=[0xe5243b,0xdda63a,0x4c9f38,0xc5192d,0xff3a21,0x26bde2,0xfcc30b,0xa21942,0xfd6925,0xdd1367,0xfd9d24,0xbf8b2e,0x3f7e44,0x0a97d9,0x56c02b,0x00689d,0x19486a]
  unitedFront(S,glassMat,shades)
  queue(seatedQueue(S),block,[[31.411,.84],[31.411,3.418,2],[35.862,3.418,2],[35.862,2.261],[33.218,2.261]],0x273d7b)
}

function cambodia(S,block){
  const {light,g,box,metal,print}=S
  const mid=30.269,z=1.732
  frame(S,mid,5.126,z,11.021,3.423,.167,.032,0x553322)
  box(mid,5.128,z,11.018,3.419,.028,0xe9dbbf)
  const brow=light.material(5,null,[.511,.116,.16])
  // 柬1。円形館名の直下、梁上の小型照明2台。三行の表記は保持。
  for(const side of [-1,1]){
    const u=mid+.89*side
    metal(u,3.592,1.857,.343,.072,.245,0x302627)
    metal(u,3.652,1.909,.309,.084,.109,0x242022,0,-.28)
  }
  brow.fragmentShader=brow.fragmentShader.replace('if(any(isnan(result))',`
    float offK=dot(P.xz-vec2(-167.85186,-89.5786),vec2(-.9586442,-.2846072))-30.269;
    vec2 fallK=vec2((abs(offK)-.89)*1.86,(P.y-3.648)*1.64);
    result+=vec3(1.12,.439,.095)*exp(-dot(fallK,fallK))*max(night,after);
    if(any(isnan(result))`)
  // 五弁の小さな花と中央の破風。赤い外周と内側の白い帯を異なる見込みに載せる。
  const k=batch(g,light.material(10,null,[.841,.713,.451]),new T.SphereGeometry(.5,7,5))
  for(let i=0;i<44;i++)for(let j=0;j<13;j++){
    const u=-5.288+i*.246+(j%2)*.124,y=3.737+.241*j
    if(Math.abs(u)<1.879||Math.abs(u)>5.211||Math.sin(i*125.651+j*13.08)*.54+(Math.abs(u)-2.64)*.311+(y-5.127)*.284>.56)continue
    const r=.063+.035*Math.sin(i*17.19+j*222.515)
    for(let a=0;a<5;a++){
      const t=a*tau/5
      k(mid+u+r*.475*Math.cos(t),y+r*.475*Math.sin(t),z+.024,r*.621,r*.352,.027,0xf5eece,0,0,t)
    }
  }
  for(const [u,w] of [[24.94,1.476],[31.906,3.52]]){
    box(u+w*.5,1.695,.403,w,3.202,.126,0xe9dbbf)
    for(let j=0;j<10;j++)for(let i=0;i<Math.floor(w/.297);i++){
      const x=u+.19+i*.297,y=.313+j*.302
      if(j<3||Math.cos(j*41+i*12.54)>.695)continue
      const d=.063+.016*Math.cos(j*3.6+i*5.341)
      for(let m=0;m<5;m++){
        const t=m*tau/5
        k(x+.64*d*Math.cos(t),y+.64*d*Math.sin(t),.486,d,d*.535,.026,0xf9bb53,0,0,t)
      }
    }
  }
  k.add()
  for(const [s,t,col] of [[1,0,brow],[.872,.036,light.material(5,null,[.847,.731,.616])],[.758,.076,brow]]){
    const shape=new T.Shape()
    shape.moveTo(-1.814*s,0)
    shape.bezierCurveTo(-1.816*s,.383*s,-1.882*s,.825*s,-1.595*s,1.157*s)
    shape.bezierCurveTo(-1.492*s,1.726*s,-1.083*s,2.537*s,0,3.472*s)
    shape.bezierCurveTo(1.083*s,2.537*s,1.492*s,1.726*s,1.595*s,1.157*s)
    shape.bezierCurveTo(1.882*s,.825*s,1.816*s,.383*s,1.814*s,0)
    shape.closePath()
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.042,bevelEnabled:false,curveSegments:20}),col)
    mesh.position.set(mid,3.417,z+.014+t);g.add(mesh)
  }
  // 柬0・1の下段にある三行。読める文字のみ。装飾の代用になっていた放射状の棒は外す。
  const cream=incandescent(light,[1,.905,.717],1.17,1.05)
  print('CAMBODIA',V(mid,4.612,z+.153),front,1.396,.178,.026,cream)
  print('PAVILION',V(mid-.362,4.414,z+.153),front,.718,.107,.019,cream)
  print('カンボジア',V(mid+.293,4.414,z+.153),front,.542,.104,.019,cream)
  print('EXPO 2025',V(mid,4.175,z+.153),front,.596,.084,.017,cream)
  // 既存の「国際機関館」末尾の一字を、元輪郭の穴ごと再利用。
  const paths=[[532,118,528,111,516,99,508,94,512,80,516,83,517,82,517,19,515,17,509,17,512,4,536,10,549,15,551,13,553,6,564,11,554,32,549,39,540,35,545,25,530,20,529,21,529,41,530,42,556,42,558,41,558,85,545,84,543,86,544,95,533,95,532,84,520,84,519,85,539,106,546,97,556,88,561,97,562,96,562,82,567,81,567,2,579,2,580,8,606,8,607,2,620,2,619,6,619,42,620,44,580,44,579,53,580,54,615,54,615,81,623,82,623,108,622,107,598,107,597,108,598,118,584,118,585,116,584,107,562,107,561,100,549,111,544,118],[579,32,580,33,606,33,607,32,607,20,606,19,580,19,579,20],[529,58,530,59,545,59,546,52,545,51,530,51],[529,74,530,75,545,75,546,69,545,68,530,68],[579,75,580,76,602,76,603,65,602,64,580,64],[574,95,575,96,610,96,611,87,610,86,575,86]].map(path=>{
    const pts=[]
    for(let i=0;i<path.length;i+=2)pts.push(new T.Vector2((path[i]-508)*.00091,path[i+1]*.00086))
    return pts
  })
  const letter=new T.Shape(paths[0])
  letter.holes=paths.slice(1).map(p=>new T.Path(p))
  const glyph=new T.Mesh(new T.ExtrudeGeometry(letter,{depth:.019,bevelEnabled:false}),cream)
  glyph.position.set(mid+.582,4.414,z+.153);g.add(glyph)
  for(const [r,w]of [[.873,.026],[.917,.011]]){
    const rim=new T.Mesh(new T.RingGeometry(r-w,r,96,1,.742,2*pi-.98),cream)
    rim.position.set(mid,4.761,z+.158);g.add(rim)
  }
  for(let a of [-1,1])metal(mid+a*3.46,3.682,z+.026,3.396,.048,.038,0x8d2f34)
}
function european(S){
  const {g,box,print,beam,light,metal}=S
  const tint=[0xe9e5db,0xd7d5cb,0xe5e2d9,0xcececa]
  const discs=batch(g,light.material(5,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,24))
  function tiles(x,w,y,h,z,nx,ny){
    const pitch=w/nx,q=h/ny
    const mid=x+w*.5
    box(mid,y+h*.5,z-.023,w,h,.066,0xbbb8b0)
    for(let j=0;j<ny;j++){
      for(let i=0;i<nx;i++){
        const u=x+(i+.5)*pitch,b=y+(j+.5)*q
        const a=.039*Math.cos(i*1.349+j*4.6)
        discs(u,b,z+.066,.935*pitch,.089,.934*q,tint[(i*11+j*41)%4],a,half+.052*Math.sin(i*7.61-j))
      }
    }
    for(let i=0;i<=nx;i+=5)metal(x+i*pitch,y+h*.5,z+.071,.035,h,.138,0xb0b1ad)
    for(let h1 of [y+.008,y+h-.008])metal(mid,h1,z+.067,w,.032,.127,0xcfcdc4)
  }
  tiles(60.763,11.899,3.528,3.512,1.211,40,11)
  tiles(67.732,4.82,.111,3.167,.574,16,10)
  tiles(60.663,1.823,.111,3.167,.599,6,10)
  discs.add()
  const blue=light.material(5,null,[.035,.183,.421])
  print('EUROPEAN UNION',V(69.251,6.404,1.414),front,2.151,.194,.056,blue)
  print('未来を育む',V(70.404,5.318,1.414),front,4.117,.761,.114,blue)
  box(71.977,4.922,1.451,.663,.439,.119,0x16437e)
  for(let j=0;j<12;j++){
    const t=pi*j/6
    for(let k=0;k<5;k++){
      const a=k*tau/5
      box(71.977+.144*Math.sin(t)+.012*Math.sin(a),4.922+.144*Math.cos(t)+.012*Math.cos(a),1.517,.012,.028,.008,0xffcd54,0,0,-a)
    }
  }
  for(const x of [62.64,66.21,70.498])beam(x,3.784,1.778,1.394,[.618,.772,1.123],4.612,.949,[0,.74,-.58])
}
function corners(S){
  const {metal,box,light,print,beam}=S
  metal(48.858,3.489,1.662,25.134,.151,.116,0x3e4245)
  const ivory=[0xb9bec1,0xd0d2ca,0xd5dad4,0xdce0dd]
  const green=[0x40795b,0x709c76,0x396752,0x649276]
  const pattern=[
    '....................',
    '...........+........',
    '...........+...+..++',
    '.................+..',
    '................+..+',
    '.............++...++'
  ]
  function tiles(a,y,z,w,h,n,m,kind){
    const dx=w/n,dy=h/m
    box(a+w*.5,y+h*.5,z-.059,w,h,.123,0xedece4)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const l=kind===1?pattern[j][i]==='+':kind===2&&(j<3?(i+j)%2===0:(i===2||i===4||j===4))
      const color=(l?green:ivory)[(i*19+j*13+i*j)%4]
      const u=a+dx*(i+.5),v=y+h-(j+.5)*dy
      box(u,v,z+.021,dx-.017,dy-.018,.039,color)
    }
  }
  tiles(49.43,3.564,1.733,9.919,2.886,20,6,1)
  tiles(49.482,.079,.614,2.178,3.18,5,7,0)
  tiles(56.982,.079,.565,2.415,3.18,5,7,2)
  const black=light.material(5,null,[.082,.153,.129])
  box(52.023,5.286,1.829,4.712,1.415,.077,0xe7eae2)
  for(let a of [-1,1]){
    metal(50.867+a*.308,5.291,1.885,.131,.692,.043,0x306849)
    metal(50.867,5.291+a*.308,1.885,.692,.132,.043,0x306849)
  }
  for(const [line,h,w] of [['THE BALTICS',5.47,1.517],['LATVIA, LITHUANIA',5.189,2.481],['ARE AS ONE',4.928,1.456]]){
    print(line,V(51.651+w*.5,h,1.875),front,w,.174,.032,black)
  }
  for(let x of [50.853,55.025,58.596])beam(x,5.746,2.799,2.757,[1.021,1.014,1.044],4.112,1.631,[0,-.116,-.985])
}
function algeria(S,block){
  const {light,metal,print,box,g,beam}=S
  const center=43.166,bottom=3.564,r=2.851
  // 幾何学の金属スクリーン。偏光フィルムの見える方向を太陽と観察方向の双方から求める。
  const film=batch(g,surface(S,`
    vec3 paint(){
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      float incidence=abs(dot(sun,n));
      float angle=dot(v,vec3(-.95864,0.,-.28461));
      float shift=dot(v,n)*1.371+angle*.455+.456*incidence+.126*sun.y;
      float seed=dot(col,vec3(2.87,1.04,.67));
      float phase=11.367*shift+8.87*seed;
      vec3 spectrum=.5+.5*cos(phase+vec3(0.,2.095,4.189));
      float crossed=.28+.67*pow(cos(3.144*angle+sun.y*.85),2.);
      vec3 tint=mix(vec3(.285,.334,.358),vec3(.987,.839,.674)*spectrum,.779);
      vec3 photo=vec3(.049,.115,.158)+crossed*tint;
      vec3 dark=mix(vec3(.016,.061,.298),vec3(.02,.586,.527),spectrum.g);
      return mix(photo,dark*(.533+.591*crossed),max(night,after))/max(col,vec3(.019));
    }
  `))
  // 爾2・3、爾0。下段は白い連続板の中央の交差形と、隣の区画と共有する菱形を抜く。
  const edge=new T.Shape()
  edge.moveTo(-.5,-.5)
  const cross=new T.Path()
  cross.moveTo(-.142,-.32)
  for(let i=0;i<4;i++){
    const c=[1,0,-1,0][i],s=[0,1,0,-1][i]
    for(const [a,b]of [[-.19,-.5],[0,-.334],[.19,-.5],[.5,-.5]])edge.lineTo(a*c-b*s,a*s+b*c)
    for(const [a,b]of [[0,-.178],[.142,-.32],[.32,-.32],[.32,-.142]])cross.lineTo(a*c-b*s,a*s+b*c)
  }
  cross.closePath();edge.closePath();edge.holes.push(cross)
  const screen=new T.ExtrudeGeometry(edge,{depth:.037,bevelEnabled:false})
  screen.clearGroups()
  const fret=batch(g,surface(S,`
    vec3 paint(){
      vec3 n=normalize(toolNormal);
      float sky=.51+.17*n.y+.32*max(0.,dot(n,sun));
      vec3 day=vec3(.96,.974,.98)*sky;
      vec3 lit=vec3(.58,.537,.46)*(.65+.35*abs(n.z));
      return mix(day,lit,max(night,after));
    }
  `),screen)
  // 爾0・2・3。上段にも下段と同じ白い連続板。弧に触れる区画のみ元の部分格子を残す。
  function panel(x,y,z,w,h,n,m,arch){
    const dx=w/n,dy=h/m
    const full=(a,b)=>Math.hypot(Math.max(a-center,center-a-dx,0),b-bottom)>r+.055
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const a=x+i*dx,b=y+j*dy
      const c=0xf7f9f5
      if(arch){
        // 格子の中心線を半円の縁材まで延ばす。左右と上で交点を別々に取る。
        const cut=Math.sqrt(Math.max(0,r*r-(b-bottom)**2))
        if(i<n&&!full(a,b)){
          const l=Math.min(a+dx,center-cut),right=Math.max(a,center+cut)
          if(l>a+.0001)metal((a+l)/2,b,z,l-a,.018,.044,c)
          if(right<a+dx-.0001)metal((right+a+dx)/2,b,z,a+dx-right,.018,.044,c)
        }
        const low=Math.max(b,bottom+Math.sqrt(Math.max(0,r*r-(a-center)**2)))
        if(j<m&&!full(a,b)&&!full(a-dx,b)&&low<b+dy-.0001)metal(a,(low+b+dy)/2,z,.02,b+dy-low,.044,c)
      }
      if(i>=n||j>=m)continue
      const u=a+dx*.5,t=b+dy*.5
      if(arch&&Math.hypot(u-center,t-bottom)<r+.051)continue
      if(!arch||full(a,b))fret(u,t,z-.0185,dx,dy,1,c)
      else for(let s of [-1,1])for(let k of [-1,1]){
        const l=dx*.103
        metal(u+l*s,t+l*k,z,.024,dx*.292,.041,c,0,0,s*k*pi*.25)
        metal(u+l*3.974*s,t+l*3.974*k,z,.017,dx*.253,.037,c,0,0,s*k*pi*.25)
      }
      const k=(i*17+j*13+i*j)%13
      if(k<9){
        const color=[0xf3a443,0x60b2af,0xec6d63,0x70bbcf,0xd19845,0xe4dc9e][k%6]
        if(k>=4)film(u,t,z-.027,dx*.316,dy*.316,.009,color,0,0,pi*.25)
        else for(let a of [-1,1])film(u,t,z-.03,.088,.279,.012,color,0,0,pi*.25*a)
      }
    }
    for(let s of [-1,1]){
      metal(x+(s+1)*w*.5,y+h*.5,z,.073,h+.067,.135,0xc1c1b9)
      metal(x+w*.5,y+h*(s+1)*.5,z,w,.078,.136,0xd0d0c8)
    }
  }
  box(42.267,5.139,1.384,11.861,3.27,.596,0x32343a)
  box(38.784,1.681,.16,4.201,3.293,.302,0x303234)
  box(47.159,1.681,.165,2.049,3.304,.312,0x3b3e40)
  panel(36.375,3.591,1.744,11.782,3.143,28,8,true)
  panel(36.711,.086,.373,4.142,3.147,10,8,false)
  panel(46.19,.089,.378,1.938,3.144,5,8,false)
  fret.add()
  film.add()
  // 弧は上半分のみ。角度のついた袖と開口を一体化する。
  const shape=new T.Shape()
  shape.moveTo(-r,0);shape.absarc(0,0,r,pi,0,true);shape.lineTo(-r,0)
  const plate=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.04,curveSegments:46,bevelEnabled:false}),light.material(5,null,[.879,.873,.827]))
  plate.position.set(center,bottom,1.807);g.add(plate)
  for(let i=0;i<68;i++){
    const a=(i+.5)*pi/68
    metal(center+r*Math.cos(a),bottom+r*Math.sin(a),1.856,.11,r*pi/68+.003,.209,0xb1b6bd,0,0,a)
  }
  print('ALGERIA',V(38.884,5.792,1.91),front,3.612,.854,.063,surface(S,'vec3 paint(){return vec3(.009,.349,.279)*(.979-.357*night);}'))
  const milky=incandescent(light,[1,.982,.914],1.237,1.052)
  print('アルジェリアの光輝',V(center,3.951,1.934),front,2.978,.256,.02,milky)
  const petal=batch(g,surface(S,`
    vec3 paint(){
      float v=abs(dot(normalize(toolNormal),normalize(cameraPosition-P)));
      return mix(vec3(.764+.171*v),vec3(1.243,.969,.761)*(1.081-.166*v)/max(col,vec3(.007)),max(night,after));
    }
  `),new T.SphereGeometry(.5,14,9))
  for(let i=0;i<8;i++){
    const a=i*pi*.25+.39
    petal(center-.632*Math.sin(a),5.152+.632*Math.cos(a),1.96,.332,.582,.104,[0xfbbf1a,0xe84324,0xe1ded9,0x096451,0x0b9e9b,0x98c4a2,0x8dbcae,0xf7b22a][i],0,0,a)
  }
  petal.add()
  for(const x of [37.921,39.339,47.078])beam(x,5.206,2.727,1.331,[.652,.867,1.023],3.42,1.351,[0,0,-1])
  beam(center,5.346,2.212,1.237,[.391,.397,.418],3.918,.924,[0,-.017,-.914])
  queue(S,block,[[37.026,1.556],[39.954,1.556,2],[39.954,3.086],[37.026,3.086,2]],0x6f6760)
}
function egypt(S){
  bangladeshPanel(S)
  const {g,metal,print,light,beam,box}=S
  // 紙面の印刷領域は原図のUVを保つ。活字の部分にだけ上下の地色を延ばし、別部材の文字を載せる。
  const support=light.material(10,null,[.958,.947,.913])
  support.fragmentShader=support.fragmentShader.replace('vec4 printLayer=texture2D(tex,U);',`
      vec4 printLayer=texture2D(tex,U);
      vec2 local=vec2((U.x-.019627)/.23824,(.4030-U.y)/.06618);
      vec2 t=vec2(local.x,1.-local.y);
      float width=1.-smoothstep(.187,.213,abs(t.y-.495));
      if(t.x>.263&&t.x<.477&&width>0.){
        vec3 a=texture2D(tex,vec2(U.x,.3555)).rgb;
        vec3 b=texture2D(tex,vec2(U.x,.3886)).rgb;
        vec3 ink=mix(a,b,smoothstep(.22,.78,t.y));
        float fx=smoothstep(.263,.279,t.x)*(1.-smoothstep(.466,.477,t.x));
        printLayer.rgb=mix(printLayer.rgb,ink,width*fx);
      }
    `)
  S.attachAtlas=meshes=>{
    const tex=meshes.find(m=>m.userData.label==='3-36-0')?.material.uniforms.tex.value
    if(!tex)throw Error('エジプト館の印刷層を検出できません')
    support.uniforms.tex.value=tex;support.uniforms.mapped.value=true
  }
  const geom=new T.PlaneGeometry(11.701,3.251)
  const {uv,position}=geom.attributes
  for(let i=0;i<4;i++){
    const x=position.getX(i)+30.852,y=position.getY(i)+5.052
    uv.setXY(i,.02036098*x+.00000062*y-.48943488,.00000115*x-.02036238*y+.47273307)
  }
  // セネガル館。下端の折返しと両端。既存の歓迎文は国旗中央の星と時期が異なる可能性があり保持。
  const clothEnds=[12.718,16.485,20.252,24.019]
  const clothColors=[0x298159,0xeabf33,0xb73542]
  for(let i=0;i<3;i++){
    const a=clothEnds[i],b=clothEnds[i+1]
    box((a+b)*.5,2.631,1.475,b-a,.014,.019,clothColors[i])
    box((a+b)*.5,3.319,1.475,b-a,.014,.019,clothColors[i])
  }
  for(const i of [0,3])box(clothEnds[i],2.975,1.474,.012,.675,.018,clothColors[i?2:0])
  // エジプト区画だけ。既存の上下枠の奥行内で印刷面の両端を背面へ折り返す。
  for(const x of [25.0015,36.7025])metal(x,5.052,.896,.014,3.111,.028,0x817264)
  const mural=new T.Mesh(geom,support)
  mural.position.set(30.852,5.052,.91);g.add(mural)
  const warm=incandescent(light,[.987,.905,.792],.814,1.142)
  const amber=incandescent(light,[1.,.564,.121],.996,1.18)
  for(let y of [3.464,6.642])metal(30.84,y,.931,11.736,.067,.097,0x9c8568)
  for(const [word,y,w] of [['Legacy',5.32,1.27],['Empowering',4.885,2.251],['Future',4.521,1.182]]){
    print(word,V((word==='Future'?29.263:28.19)+w*.5,y,.926),front,w,.292,.019,word==='Future'?amber:warm)
  }
  for(const u of [25.448,28.355,31.142,33.614,36.19])beam(u,3.712,1.685,1.26,[1.719,1.348,.894],6.027,.987,[0,.935,-.639])
  beam(30.738,5.452,2.377,9.59,[4.519,3.452,2.563],6.21,1.609,[0,0,-1])
}
export function fronts(S,block,tick,flowers,orbs){
  if(S.key==='P29')united(S,block,orbs)
  if(S.key==='S02'){tunis(S,block,flowers);chile(S,block,tick);cambodia(S,block);european(S);corners(S);algeria(S,block)}
  if(S.key==='P04'){jordan(S,block);peru(S,block);airMobility(S,block)}
  if(S.key==='C20')egypt(S)
  if(S.key==='P14'){vietnam(S,block,tick);station(S,block)}
}

// 公式会場記録57。C20右の3-36-0面7016〜7018。既設の海岸、森、動物の写真を残す。
function bangladeshPanel({g,light,metal}){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 const text=(value,x,y,w,h,color='#182635',font='Arial')=>{
   ctx.save()
   ctx.translate(x,y)
   ctx.fillStyle=color
   ctx.font='bold '+h+'px '+font+',sans-serif'
   ctx.textBaseline='middle'
   ctx.scale(w/ctx.measureText(value).width,1)
   ctx.fillText(value,0,0)
   ctx.restore()
 }
 ctx.fillStyle='#ebedf2';ctx.fillRect(4,4,132,496)
 ctx.fillStyle='#008cd4';ctx.beginPath();ctx.roundRect(24,37,91,44,22);ctx.fill()
 text('C 20',35,60,69,30,'#ffffff')
 ctx.save();ctx.translate(51,99);ctx.rotate(Math.PI/2)
 text('BANGLADESH',0,0,151,23)
 ctx.restore()
 Array.from('バングラデシュ').forEach((a,i)=>text(a,71,116+i*32,31,31,'#172331','"Hiragino Sans"'))
 ctx.fillStyle='#ebedf2';ctx.fillRect(148,4,870,171)
 text('EXPLORE THE',186,40,236,39)
 text("WORLD'S LONGEST UNBROKEN SEA BEACH AND",186,89,805,39)
 text("WORLD'S LARGEST MANGROVE FOREST",186,139,676,39)
 // 地名は既存の文字だけを覆う。森の右下の微細な印章と小字には触れない。
 ctx.fillStyle='#686150';ctx.fillRect(150,194,208,36)
 text("COX'S BAZAR",155,213,197,32,'#fff')
 ctx.fillStyle='#19232c';ctx.fillRect(150,242,242,42)
 text('SUNDARBANS',155,264,232,36,'#fff')
 // 隣接するC21。59で位置と二言語、58で右端の既設印刷色、正面写真で割合を確認。
 ctx.fillStyle='#b6bed0';ctx.fillRect(400,188,608,316)
 ctx.fillStyle='#dce0ea';ctx.fillRect(400,219,608,71)
 ctx.fillStyle='#008ac9';ctx.beginPath();ctx.roundRect(441,238,94,38,19);ctx.fill()
 text('C 21',454,258,68,26,'#fff')
 text('セネガル館',550,248,154,29,'#252534','"Hiragino Sans"')
 text('Senegal Pavilion',551,273,151,19,'#353640')
 const palette=atob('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M4kziTuJQ6lLiVOJY+t8bJStpM6kroPLjLWMtYy1jLWU1ZTVlNWU1pTVlNWU1ZTVlNWU1ZTVlNaU1ZTWlNaU9pT2lPaU9pT2lPac9pz2nPadFp0XnRedF50XnRedF50XnTedN503nTedN503nTedN503nTedN6VXpXilWKVXpXeld6V3pXedd51XfJNbr0MsQ0s7izurM4ozijupQ6pLylvKbAuEbJStnKykrKRti6qU1ZTVnPac9pT2lPaU9pT2lPaU9pT2lPaU9pT2nPaU9pT2nPac9p0WnRadFp0WnRadF50WnRedF503nTedN503nRedN503nTedN6VXpVelWKU4pVilOKU4pVilOKVXpVelV6V4pXileKV3pXilmKV4pVedFnQyU21DTEOLO6s7qjuqO6lLyVPKbAqEbJzNpM2krKyMpGyTy5z2nPac9pz2nPaU9pT2lPac9pz2nRac9pz2nRadFp0WnRadFp0XnRedF50WnRedF50XnRedF503nTedN503nTelOKU4pTilOKVYpVilWKVYpVilWKVYpVilWKVYpVilWJ1YpXileKV4pXileJ14pVelOKV4jLRbr0uNQ6w7qzvLO8pDykvJW+l8S5SspMysrKyMrGysbJPLnRedF50XnRedF50XnRedF50XnRedF50XnRedF50XnRedF50XnRedF50XnRelN6U3pTedN503nTelN6U3pTilOKVYpVilWKVYpTilOKU4pTilOKVYpXileKV4pXileKV4pXileKV4pXileKV4pXileKV4pXiVNmwxS21DjDusO8s7ykPKS8lb6XyLnMyszKyMtGy0bKxsm+qdF50XnRedF50XnRedF50XnTelN6U3nTedN503nTedN50XnRelOKU4pTilOKU4pTilOKVXpVilWKVYpVilWKVYpVilWKVYpVilWKVYpVilWKV4rXmlea15rXmtea15rXmlmaWZpZmlmaWZpZmlmaWZpXmlmZ13hNRTz0ONO6w7y0PLQ8pLyVwKhKylDazNrIy0jLRsrGyb6qVYpVilWKVYpVilWKVYpTelOKU4pTilOKU4pTilOKU4pVilWKVYpVilWKVYpVilWKVYpVilWKVYpVilWKV4pXilWKVYpXileKV4pXileaV5rXmtea15rZmtma2ZpZmlma2ZrZmlmaWZpZmlmaWZpZmlmaW5pbiVVmQwQ2xDjEPLQ8tD6kupXAqMraUurM20jLSMtGysbJvqpVilWKVYpVilWKVYpVilWKVYpVilWKVYpVilWKV4pXitea15rXmtea15rXmtea15pXmleaV5pXileKV4pXileaV5pXmleaWZpZmlma2ZrZmtma2ZrZmtma2ZrZmtma2ZpZmtmaWZpZmlmaWZpZmlmaWZpbmluJ2XdJJLbEOLS6tD60vqS8lb6oytpQ60zbSMvGy8i7Rsm+qleKV4pXileKV4pXileKV4pXileKV4pXitea15rXmtea15rXmtea15rXmtea15pXmlmaWZpZmlmaWZpZmlmaWZpZmlmaWZrZmtma2ZrZmtma2ZrZmtua25rbmtua25rbmtua25rbmtua25rbmtuaW5pbqluaW5pZiNFFONS4xDi0PrTApLyVvpjMytDrTNvK28jLyMtIycC615rXmleKV4pXileKV4pXitea15rXmtea15rXmtea15rZmtma2ZrZmtma2ZrZmtmaWZpZmlmaWZpZmlmaWZrZmtma2ZrZmtma25rbmtua25rbqtuq26rbqtuq25rbmtua26rbqtuq26rbqtuq26rbql2qW5pdmluJ12ZA9La0OKQ+tMCkvpXAmMzK0OtM28rLyMvIy8rKQrrZmtma15pXmleaV5rZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rdqt2qW6pdqluaXZpbd8kUuMS8tD60wqS+lcCYzsrS20zLysxIzErLyspCutma2ZrZmtma25rbmtua25rZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtma2ZrZmtuq25rbmtua25rbmtuq26rbqtuq26rbqtuq26rdqt2q3ardqtuq26rdqt2q3ardqt2q3ardqt2q3ardqt2q3apdut+6W5rdmlt5VVU61Di0PqRApDyGQpjMytDb0NvKvEi8SsvMysTK2ZrZmtua25rbmtma2ZrZmtma2ZrZmtma2Zrbqtuq26rbqtuq26rbqtuq26rbqtuq3ardqtuq26rbqtuq26rbqtuq3ardqt2q3ardqt2q3ardqt2q3ardqt2q3ardqt263ardqt2q3ardqt2q3ardut263brbqt2a3YpddcDkurQ8pMCkOoXAiU7K0NvMzEq8SsxMy8zKRMrbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqt2q3ardqt2q3ardqt2q3ardqt2q3ardqt263brdut263brdut27Xbrdut263brdut263brdut263brdu1263arbil2GxwU+1L60wLQ4hb6JTtrS20zLzLxKzErLyspEutuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq26rbqtuq3ardqt2q3ardqtuq26rdqtuq3ardqt263brdut2637rdut263brdut263brdut263brdut263brdut2637rfut+637rfut+637rfut+637rfyt27Xbtfu1+a3YfLJb7lPsU8tDR1NnjIutDbTsvMzEzLysvM2kK7Xbtdu127Xbrdqt2q3ardqt2q3ardqt2q3ardqt2q3brdut263brdut263ardqt2q3brfut+637rfut+637rfut+637rfut+7X7rfut+637tfut+637rfut+7X7tfu1+637rfut+637rfut+637rfu1/K3brdq1+rX6tdmVFWvvU2xLCUKnQqZrSJRLtO287bzMvMy8zaRLtdu127Xbtdu127Xbtdu1263brdut263brdut27Xbtdu127Xbtdu127Xbtfu1+7X7rfut+637rfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1/LX8rfut+637tfy1/LX8rfut+637rfu1+7X7tfu1+637tjy1+rXavhq+GqU2c89S60JoOkY6JUpEe6ms7b0uvOy8zL0NpEy127Xbtdu127Xbtdu127Xbtdu127Xbtdu127Xbtdu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7Ycthy2HLYcthy2HLYcthy2HLYcthy2HLX8tfy1/LYcrfu2O748vfu92rWYlHRzb1rLQihKSEpGSkVzaaSttS687bztxQ6kTLX7tfu1+7X7tdu127Xbtdu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfu1+7X7tfy2HLYcthy2HLX8thy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2O63atdqlN5S1jDNzT3NPaw1SSVKJWohaqHuKnI2s7r0OvO29DqRMtfu1+7X7tfu1+7X7tfu1+7X7tfu1+7Ycthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLX7tfu1+7X7thy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy2HLYcthy1+625lPZ8E2tQYu5arVJLUipaSlpJWkhaiGKoawmL7KTPvO69D70PpG62G7Ybtfu1+7X7tfu2G7Ybthu2G7Ybthu2G7Ybthu2G7Ycthy2HLYcthy2HLYcthy2G7Y8thy2HLY8tjy2HLYcthy2HLYcthy2HLYcthy2HLYctj22PbYcthy2PbY9tjy2HLY8thy2HL48vhy1uq15hFRzsWMPWs1arVqtWoxaa1pKWklaaVppWmhaiHNKi+20z70PtRCcbrYbthu2G7Ybthu2G7Ybthu2G7Ybthu2G7Ybthu2G7Ybthy2HLYcthy2HLYcthy2HLY8tjy2HLYctjy2PLYctjy+HL4cvhy+PLYcthy2HK38thy2HLY9tj22PbY9tj2+Pb49thy1+74brZqU14Q0fBN78nPRc5FzsXuxe5BzT3MOasxqq2KKWklSB1InYolzCpPsrK+1EZxvthu2G7Ybthy2HLYcthy2HL4cvhy+HL4cvhy+PLY8tjy+PL48tjy2PLY8tjy2PL48vhy2HLYctjy2PLY8thy+PL4bvhu+G74bvhy+PL48vj22HLX7tfu1+7X7tfu1+7X7thuU1oyVhDRz0muQc7GEM4QyhBKD8YPxg/GL8Yvxi9GDb3tuey1y7GrLYopaiVpocumUDbUSpLG+HL4cvjy+PL48vjy+PL48thu2HLYcthy+HL4ctjy2PLYbthu2HLYcthy2HLYcthy+PL4ctjy+PL48tjy+PL48xly+O74bvfu12q26pXmlWJ0YnPec95z3nPeU95TXWs5azlLNUq1SjFJsUoxarVrNYw1rLnNPe5CDsIOwg7CD0IvRi9CDsIOPg257TWrsYopiaHMLnFCcka3ardqt2q3brdut263brdu1+7X7tfu1+7Ybthu2G7Ybthy2HLYcthy2HLYctjy+PL4cthy2HLYctfu2HL4cvhu+G73arXilFpS1hBNrkWMvWs5SrVKNUq1SjFKsWq1arVqtUoxSa0oqSipKKkoqSipSS1JKUipSSlprYqxrDXtPe4+DsIOwg7CDr4OPe457TnMMasuDrpQxnVmdWZ1ZpVmlWaVZpVmlWaVZpVmlWaV5pXmleaV5pXmlmaWZpZmlmaWapZqlmqWarbqtmq26rbqtmq26tbqteZz2jFR7sWsvYu5arVKNUoxarWLNYq1arFqsWqxarFqMUmtSS0oqSgpKCkoqUkpSSlIqUilSKlIqUipSSlprWoxirGrtcy57b3uPg6+Dr4OPg697bnuvg/CdWJ1YnVidWZ1ZnVmdWJ1YnVidWJ1ZnVmlWaVZnXmdeZ1ZnVmdWZ1ZnVmdWZ1ZnVmleZ05pVmlWZ1ZnTiU1nwTay9azUpLSgpKClprWmtaa1JLUktSSlIqUipKKkoKQelByTmoOYg5iDmoQclByEHIQahBqEGoQchByEHJQelKCUoJSipSSlqLYsxrDXNOe297b3uwe5Bzj51ZnVmdWZ1ZnVmdWZ1ZnVmdWJ1YnVmdWZ1ZnVmdeZ15nXmdeZ15nXmdeZ15nVmdWaV5nVmleaV5nTiU1nPSUq1KS1qsYqxizGLMYqtaa1JKSglJ6UnJQclByUHIOag5hzmHOYc5iDmoOahByUHoQehBqEGoOYg5iDmHOYcxhzGHMWcxhznIQelB6UoqWqxrDWsOay5rT2MunVidWJ1YnVidWJ1YnVidWJ1YnVidWJ1YnVidWJ15nXmdeZ15nXmdeZ15nXmdeZ15pXmdOJ1ZnTidOHvzQkxCClJrYu1rDWrsYqtaalJKUilByEHIQchByEHJQcg5qDlnMWc5qEHJQelKCUoJSglB6UnpQcg5iDmIOYg5qDGIMWcxhylnMYcxqDGoOag5yEHpSmtSjFrMWs2dWJ1YnVilWKVYpVilWJ1YpVilWKVYpVilWKVYnXmdeZ15nXmdeZ15nXmdeZ15nXmdWJ15nVidOKU4fBNKTEIKWoxq7WrsYsxii1pqUklJ6UGoQahBqEHIQclByUGoOWcxZzmoQelB6UHpQelB6UHpQelB6UHJOag5iDGHMYcxZzGHKWcpZzGHMYcxhzGHMag5qDnpQkpKi6VYpVilWKVYpXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleZ1YnXmdWZ1YpViEVFKtQgpazGrtYsxirGKLWmpaSknoSchJyEGoQahByEHIQag5iDFnOchB6UIKQgpKKkoqSkpCCkIKSgpB6TnJOag5qDGIMYcpZylnKWcpRilGKWcphymHMYg5yUJKpXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmdWJ15pXmlWJTWa5BKbFqsYu1q7WrsYqtaalJKSehBqEGoQahBqEGoQahBqDmoQclKKlJrUotSa0prSktKS0oqQgpCCUIKSipKSkIKOagxhylnKWcphylnKWcpZyFnKWchZymIOemleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmleZ1YnXideKVYpVeMtXOQWsxizGKsYsxiy2KLWmpKCUGoQYdBiEGoQag5hzmIQclSS1JrWqxSjFKLSmtKS0pKSktKSkoqSkpSa1qsUoxKKjmoMWcpZylnKYcphymIKWchZyFGIUcxyaV5pXmleaV5pXmleaV5pXmleaV5pXmleaV5pXmlmaWZpXmleaV5pXmleaV5pXmleaV5nVidWJ14pVileKVXlNV70GsuWqtaq2KrYqxirFpqUglJyEmoQahBiDlnOYhKCVqMWoxarFKMUoxSrFqsWqxSi1KLUoxSi1qMYs1azVKLQek5qDFoMWgpZylnKWgpZymHIUYhRzGopXmleaV5pXmleaV5pXmleaV5pZmleaV5pXmleaWZpZmlmaWZpZmlmaWZpZmlmaWZpZmlmaV5pXilWKVYpVelV6UVjDFrLVqrWmpaamLMaqtqq1oqUehJyEGHOUZBqFIqWsxazFrNWsxarFqsUoxSi1KLUmtSa1JrUotarFKLQgo5qDmoOck5yTGoKYgxqTHJKaghRyFHKamleaV5pXmlmaWZpZmlmaWZpXmlmKV5pXmleaWZpZmlmaWZpZmlmaWZpZmlmaV5pXmleaVZpXmleaVZpVilV6VXrXelNZSyhA9rLFppWklianLLcqtyq2KKScc5ZkGnUipazGMtay5i7VrNWs1arVKsUqxazFrMUotKa0IqOekxyTGIOgpCS0IKOek5yTnpOgoxqSloIScpiKV5pXmleaV5pZmlmaWZpZmlmaWYpZilmKV5pXmlmaWZpZmlmaWZpZmlmaWZpZmlmaV5pXmleaV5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pbqluqW6pbqluqW5rbmtuK3XtdW9ssWQ1Y7Vbd1s1W3NbsWQvZK1lK2WrZelVpU3jRiFOYU5fTl9OnUZdPp0+nT6fNiE2ITYhLeEloR1hFSEdYzXlPh0VVuTU5Nb9WQWZDZkV2x3ZFZkNmx2fNiE+IT3jNeEtnQTpbqluqWapZqlmqWapZqlmqW6pbmluq26rZqtmq26rbqtuqW6pbqluq26rbqtuq24rda11L2yxZDNj9WO1W7Nb8WRtZOllZ13lXiVWY05hRl9Gn06fTt9W3VbdVt1O307dPp9G4UahNmM2ISYhFZ8NYSWfJZ8lnRWZDZsd2y4ZJhceFx4XHdcV2R3bPl9Gn0ZhPiM+ITXdBSluqW6pbqluqW6pbqluqW6pbmlua26rZqtm62brbutuqW6pbqluqW6pbqtuq25rbi1tr3UvbLFsc2wzZDFsb2StbWdlp24jXiFeX05fRp9Gn0afVt9W31bfVx9fHVcdRt02oU7jXuNOoS4hHeEd4R3bBVbs1vUZFZkV1w3VFhUeFyZVFhMN1RXZLltGnUafRp82IS3hJZr9KW6pbqluqW6pbqluqW6pbqluqW6pbqtm62brZutu626pbqluqW6pbqluq26rbmtuLW2vdW9s8WyxbLFkr20tZadd5V4jbqFen1afTt9G30bfTt9W31cfVx9XH1cdTx0+3z7jXyVnI1ahNh8t3x2Y7Q6sDKwS3RcV1Q4VFlcmlR6VJpUeUw4TFhk2nUbfPt8+ny4hLd8lnQUpbqluqW6pbqluqW6pbqluqW6pbqluqW7pbqtuq26rbqt2q3arbqtuq26rbmtuLW3tba1tb20vbS1c600rTalN5UZjRqNe4VbfTt9G308hTyFXH1bfVx9XH1cdTx0+2zadNqFG407hRqEuHy3fJdj9DqQGe0y8lQXVDlUWlR6VJtUm0xZRDhUeGz6fRt823y5fJiEl3x2c/SluqW6pbqluqW6pbqluqW6pbqluqW6pbqluqW5rdmt2a3arbqtu626rbqtua3Ytde11r3VtbW1ta11pRWc95T5hLmE2o1chTx9PH0chTyFXIVchVx9XH08dTxs+2zbbNt9G4U7hRqE+YTZhLiEmHQ2QvEZzTLyVDhUWUxaTDpUm1SbTFlMeVzadRt9G3zbfJl8mHyXfHZz9KW6pbqluqW6pbqluqW6pbqluqW6pbql2qXZpdml2a3Zrdqtuq27rbqtua24rde11rXVtdW11bXWpXeVF5T5jPp8enybhRx9HH0bfRuFPIU8hVyFXH08fTxs+2S6bLps2308hVyFGoT6hNmE2YzZhLhsNiIvOxNUF0w4RBlEOUx7TJpMWVS6ZTt1O3T7fNp8mXyYfJd8d3P0pbqluqW6pbqluqW6pbqluqW6pbqluqW6pdml2aXZpdml2q26rbqtuq24rde11rXVtbW11a21rbadd40YhPmE2nR6dJqFHHz7hRuFO41chVyFXIU8fTx9G2zaZJpkunT7fRuFO4T6hNmE2YS5jPqNGnRXMtE7NFQ4TFlEGVSbVLxEWkRZVLptPHUbdPp8unyZfJh8mHx3dBSluqW6pbqluqW6pbqluqW6rbqtuq26pbql2qXZpdql2qXardmt2a24tbe11rXVtbW1lbW2rZelt514jTiFGXz6dLl8uoUbhRqFO4VbjVyFXIU8hTx9HHT7bNtsumzadPt9O4U7hPqE2YTahNmM2Y0abFcy0Tt1TBhMWTwZVJxUvEQ5TFlUmmUbdRt0+ny6fHl8mHyYfHd0FaW6pbqluqW6pbqluqXarbqtuq26rbqluqW6pdql2qXZrdmt2K3Xtba1tr21vbS9tb22tZetmKWahTmFWYU6fPp02XzZhRuFGoU7jVyNXIU8hTx9HH0cdPt022zadPt9G307hRp8uXzZjRqM+oz6jPpj9jKyS9ZMOExaRFpUvFScRBlMmlz7bRt1G3T6dLl8eXx4fHh8d3Q1pbqluqW6pbqluqXapdqt2q27rbutu63bpbul2qXardmt2K3WtbW91L20xbPFk8WUvZe1maWZnXp8uWyZdRt9Gnz6fPqE+oUbjTyNXYVdhT2FHH0bdPt02nTadPt1G31cfRt82Xy5hPmE+Yz6jRqM+lOVMrJMGFRZRDlMm1TcTHs7+VS7bTxtG3T6dLl0mXyZdFh8eHyYdDal26Xbpdql2qXapdqt2q3brdut263brdut263ardmt17XWtdS908XSxbLNss2TxZS1d7W6nVqNGmQXS5VkeXUchVyFG4UbhTyFPIU8hT2FPIU8fRt0umR5bLp9G307hVyFO3zZfLiE2YTZjPqNGoT6S1Qy81RZVHpMWkybXN1Me0xaXLtlHG0bdPp0uXSZdHl8mXR4fLh8VqXbpdulu6W7pbulu63ardul26Xbrdut2q3ardm1t7XWvdTF0sXRzdDNsc2yzZPFda13pXmVWoT6ZBdLlmR5fTyFXH08hTyFPIU8hRx9HH08fRx9G2yaZHl02oVchVuFW4U6fNl0mHzZhPmM+o0afLpDEztUXJpMWURaTHtUvEw6VJtc220cdRt02nS5dJl0eXR4dHh8mHxWpdul26W7pbulu6W7rdqt2qXardqt2q3Ztdi11721vbTFss2wza/Nr82wzbLFk711rXiVWY06fPpsmlw4ZJl9XIVcfTt9G30bhTx9HH0cfTx9G30bbJlkWHT7hVyFW4UbhPp82XyYfNmE+oUahRt0uTrzQ3ZcmkQ5RDlEOkxaTFpcu2TbbRt0+3TadJl0mXR4dHh8mHyYfFal26Xbpdul26W7pbut263ardqt2bXYtda1tr21xbPNsc2w1a/Vrs2vzdHNs710rVWdWI05fPlseWy6bLpkun1chXx9O30bfTx9PH0cdRt1G3UbdPtkeWRZdPuFXIU7hRt82Xy5fLl82YT6hRuFO3TaMvM7dlyaRDlEOTwZQ/hUWmTcbPt0+3T7dLp0mXR5dHh0eHyYfHd8VqXbpdul26Xbpdqt2q3ardqtubW4tba9tMWSzZDNsdWP1Y7VrdWtza/N0cXUrVWdFoT4hTpseEu2ZJps+3U7hXx9fH1cfTyFPX09dRx0+3UbdRx0+2y6bNt9HIVchTuFG3zZfNl8uXy5fNmFGoU7dNoy9DMUTFlEOTwZO9hEGVR6bPxs22zbdNpsuWyZdHl0eXR4dFd8d3xWpdul253apdql2qXardmtuLW3vbbFtM2S1XDdbt1t3UzVbdWN1Y3Nr8XStbSlNYS2fNiFfFw4MxRL+GSadRx9PH1cfVyFXIVdfT10/HT8dRx1PGzbbNt9HIVdhVyFG3zafLmEuXy5fLl82oT7fRtsmjL0GpJD2EQ5O/gzt0w5bPxs/GzbbLpsuXS5bJl0eXR5dHh8d4SXfFal253bpdul2q3Zrdit2LW2vbXFs82R1Y/dbeVs5UzlS91s1Y3NjsWwvdStlZT1fHZsmH08VBgiszNVXJp1PX09fT19PH1dhX19PHUbdPt0+2y6bNtsun0cfTyFHIT7fLp8uXy5fLl82nzafPt8+2RZKrMJ8DuXTFk7+DO3TDls/HUcdNtsuWyZbJlsmXR5dHl8eISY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')
 const stamp=document.createElement('canvas')
 stamp.width=76;stamp.height=102
 const brush=stamp.getContext('2d'),ink=brush.createImageData(76,102)
 for(let j=0;j<76*102;j++){
   const n=(palette.charCodeAt(j*2)<<8)|palette.charCodeAt(j*2+1)
   ink.data.set([((n>>11)*255/31),((n>>5&63)*255/63),((n&31)*255/31),255],4*j)
 }
 brush.putImageData(ink,0,0)
 ctx.save()
 ctx.beginPath()
 // 58の上端の緑、帽子のつば、黄帯の輪郭から地色を切り分ける。
 const border=[[54,0],[55,6],[59,13],[63,29],[51,34],[39,35],[31,38],[29,42],[31,46],[38,49],[33,51],[27,58],[24,67],[17,72],[4,79],[0,85],[0,102],[76,102],[76,0]]
 for(const [x,y] of border)ctx.lineTo(757+x*251/76,188+y*316/102)
 ctx.closePath();ctx.clip()
 ctx.drawImage(stamp,757,188,251,316)
 ctx.restore()
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.anisotropy=4
 const xyz=[],uv=[],ix=[]
 function card(a,b,r,t,l,y,w,h){
   const k=xyz.length/3
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     xyz.push(8.603+3.071*(a+(r-a)*u)/430,.097+2.851*(1-(t+(b-t)*v)/400),.005)
     uv.push((l+w*u)/1024,(y+h*(1-v))/512)
   }
   ix.push(k,k+1,k+2,k,k+2,k+3)
 }
 card(12,65,99,397,5,5,130,494)
 card(99,165,430,232,149,5,868,169)
 card(355,146,424,162,151,195,206,34)
 card(322,365,411,381,151,243,240,40)
 for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   xyz.push(21.13+2.92*u,.143+2.403*v,.016)
   uv.push((401+606*u)/1024,(189+314*(1-v))/512)
 }
 ix.push(16,17,18,16,18,19)
 for(const x of [21.13,24.05])metal(x,1.3445,.007,.016,2.42,.024,0x494a50)
 for(const y of [.143,2.546])metal(22.59,y,.007,2.92,.016,.024,0x47484d)
 const material=light.material(10,tex,[.954,.959,.964])
 // 入口の両側は距離があるので、見えている側だけを描く。印刷用の画像は共用。
 for(const [a,b,name] of [[0,16,'C20 海岸とマングローブの案内'],[16,20,'C21 セネガル館の案内']]){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(xyz.slice(3*a,3*b),3))
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv.slice(2*a,2*b),2))
   geom.setIndex(ix.slice(3*a/2,3*b/2).map(i=>i-a))
   geom.computeVertexNormals()
   const m=new T.Mesh(geom,material)
   m.name=name;g.add(m)
 }
 for(const x of [8.603,11.674])metal(x,1.522,.002,.012,2.85,.018,0x36373b)
}
