import * as T from './lib/three.module.min.js'
import {V,meshBatch,brushed,axis,forward,panes,sheet,studs,guiding} from './join.js'
import {ornament} from './ornament.js'
import {incandescent} from './fixtures.js'
import {surface} from './brocade.js'
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
const linen=0xf8f5eb,iron=0x5a5d5a,ink=0x3d3e43
const e0=-388.97,n0=-141.07
const clip=x=>Math.max(0,Math.min(1,x))
const ease=(a,b,t)=>{let q=clip((t-a)/(b-a));return q*q*(3-2*q)}
const mix=(a,b,t)=>a+(b-a)*t

// 入口左端から先端に向かうYZ断面。外周の上限はPLATEAU、下側と手前のふくらみは地上点群。
const ribs=[
  // x,下端,頂部,正面の奥行き,正面稜線の高さ,背面の位置,頂部の位置,下端の位置
  [-16.924,5.989,6.026,-10.315,6.02,-10.355,-10.34,-10.34],
  [-16.677,5.442,6.557,-9.851,6.03,-10.884,-10.35,-10.35],
  [-15.874,4.989,7.12,-9.31,6.11,-11.373,-10.26,-10.29],
  [-14.353,4.691,8.421,-7.96,6.25,-11.494,-9.739,-9.661],
  [-12.454,3.723,9.967,-5.931,6.74,-11.84,-9.104,-8.824],
  [-10.184,2.853,12.16,-3.242,6.793,-12.418,-8.315,-8.152],
  [-8.012,1.473,13.613,-1.09,6.442,-13.126,-7.614,-7.446],
  [-6.127,-.169,14.223,-.532,5.56,-13.963,-7.229,-6.784],
  [-4.143,-.929,14.589,-.37,5.983,-14.45,-6.692,-6.321],
  [-2.077,-1.31,14.73,-.485,6.54,-15.204,-6.102,-6.22],
  [.038,-.99,14.493,-.787,6.812,-15.823,-5.845,-6.8],
  [1.973,.024,14.326,-1.134,7.194,-16.08,-5.328,-7.912],
  [3.887,1.572,14.065,-1.226,8.362,-15.748,-5.048,-8.364],
  [6.122,3.996,13.524,-1.118,9.313,-14.148,-4.836,-8.62],
  [8.097,6.197,13.252,-1.217,10.358,-12.267,-4.638,-8.009],
  [9.958,8.389,13.206,-1.21,10.948,-9.473,-4.416,-6.159],
  [11.84,9.364,13.322,-1.247,11.404,-6.949,-3.656,-4.343],
  [13.925,10.126,13.458,-1.171,11.814,-5.351,-3.283,-3.194],
  [15.813,10.828,13.461,-1.03,12.064,-4.235,-2.91,-2.672],
  [16.762,11.165,13.363,-1.121,12.347,-3.331,-2.39,-2.328],
  [17.335,11.568,12.948,-1.638,12.341,-2.941,-2.231,-2.272],
  [17.619,12.301,12.314,-2.15,12.307,-2.17,-2.16,-2.16]
]
function sections(x){
  let i=1
  while(i<ribs.length-1&&ribs[i][0]<x)i++
  let a=ribs[Math.max(0,i-2)],b=ribs[i-1],c=ribs[i],d=ribs[Math.min(i+1,ribs.length-1)]
  const span=c[0]-b[0],q=clip((x-b[0])/span),l=1-q
  return b.map((v,k)=>mix(v,c[k],q*q*(3-2*q))+span*q*l*(l*(c[k]-a[k])/(c[0]-a[0])-q*(d[k]-b[k])/(d[0]-b[0])))
}
const lip=[-15.515,-13.659,-11.622,-9.426,-7.117,-4.641]
function radiusAt(x,t){
  const [,bottom,top,front,high,back,crown,sole]=sections(x)
  let s=sin(t),c=cos(t),p=c>0?front:back
  const h=mix((bottom+top)*.5,high,Math.max(0,c))
  const y=h+(s>0?top-h:h-bottom)*s
  const z=(crown+sole)*.5+(p-(crown+sole)*.5)*Math.pow(Math.abs(c),.877)+s*(crown-sole)*.5
  const dip=ease(-16.91,-13.27,x)*(1-ease(-5.8,1.247,x))
  const tilt=.182*dip*(y-6.222)
  let r=.0
  for(const v of lip){
    const a=x-v
    r+=.196*Math.exp(-Math.abs(a)*7.182)-.082*Math.exp(-Math.abs(a-.266)*3.217)
  }
  let power=ease(-15.732,-10.053,x)*(1-ease(15.2,17.351,x))
  r+=power*.042*sin(3.116*x+.338*y)
  return [x-tilt,y+s*r,z+c*r]
}
// 4分26秒付近で青から緑、約7秒保つ。以降の諸色は静止写真の別の状態を補間。
const shellLight=`
    float scTime=mod(time+3.031,51.);
    vec3 seaGreenC=vec3(.032,.907,.33);
    vec3 shadeC=mix(vec3(.066,.297,.879),seaGreenC,smoothstep(.12,2.289,scTime));
    shadeC=mix(shadeC,vec3(.01,.637,.967),smoothstep(9.253,15.644,scTime));
    shadeC=mix(shadeC,vec3(.47,.051,.788),smoothstep(18.122,22.117,scTime));
    shadeC=mix(shadeC,vec3(.949,.086,.031),smoothstep(26.845,30.75,scTime));
    shadeC=mix(shadeC,vec3(.973,.288,.074),smoothstep(34.44,37.827,scTime));
    shadeC=mix(shadeC,vec3(.066,.297,.879),smoothstep(42.331,49.012,scTime));
    float leafC=1.-smoothstep(.7,3.51,abs(scTime-6.151));
    float petalC=1.-smoothstep(5.,11.,abs(scTime-17.18));
    vec2 stemC=vec2((localP.x+12.381)*.914,localP.y-1.12);
    float spC=length(stemC);
    float turnC=atan(stemC.y,stemC.x+.0001);
    float palmC=smoothstep(.07,.39,sin(36.721*turnC+.227*sin(.869*spC+time)+.833*scTime));
    float swC=sin(turnC*6.+.7*time)*.258+cos(spC*1.136-.894*time)*.267;
    float twC=1.-smoothstep(3.334,7.371,abs(spC-3.793));
    float okC=1.-smoothstep(6.2,13.92,localP.y);
    float purpleC=1.-smoothstep(4.671,9.717,abs(25.751-scTime));
    float barC=sin(localP.z*1.746+localP.y*7.238-localP.x*3.043+time*1.228+swC*5.711+sampleGrit.r*3.828);
    float stemMaskC=petalC*(.5+.5*barC)*smoothstep(-1.,5.,localP.x);
    float spotC=exp(-.02*length(localP-vec3(1.,4.,-.44)));
    vec3 splashC=shadeC*(.854+.316*swC)*(1.-.337*purpleC);
    splashC+=vec3(.455,.99,.358)*palmC*twC*petalC*.396;
    splashC+=vec3(.195,.649,.917)*stemMaskC*.363;
    float colorW=exp(-.142*max(.0,localP.y-1.))*.953*okC;
    colorW+=.29*smoothstep(1.,10.,localP.x)*okC;
    colorW*=smoothstep(-15.,-8.,localP.z);
    vec3 washC=mix(vec3(.177,.128,.087),vec3(.048,.058,.106),smoothstep(8.,14.,localP.y));
    result=result*(1.-power*.393)+power*(washC+splashC*colorW*spotC+vec3(.298,.232,.171)*leafC*sat(n.y))*(.861+.137*sampleGrit.b);
`
function prow(S){
  const mat=brushed(S,[.926,.912,.865],`
    if(localP.y<5.373&&abs(localP.x)<3.166&&localP.z> -7.742)discard;
    vec3 foldC=localP;
    float txC=foldC.x;
    for(int j=0;j<2;j++)txC=foldC.x+.182*smoothstep(-16.91,-13.27,txC)*(1.-smoothstep(-5.8,1.247,txC))*(localP.y-6.222);
    float seamC=abs(fract(txC*.488+.027*localP.y)-.5);
    float cutC=abs(fract((localP.y-.236*txC)*.366)-.5);
    float weltC=smoothstep(.483,.499,seamC);
    float lagC=max(fwidth(txC),.001);
    float seamPowerC=(1.-smoothstep(.0015,.0032+lagC*.49,min(cutC,seamC)))*min(1.,.009/lagC);
    float rainC=texture2D(grain,vec2((txC+.076*localP.z)*.21,localP.y*.021)).r;
    base*=.913+.096*rainC+.035*sampleGrit.g-.091*seamPowerC;
    float rollC=sin(3.073*txC+.171*localP.y)*.083;
    n=normalize(n+vec3(rollC,.034*sin((localP.y-.236*txC)*2.25),0.));
    float slotC=min(min(min(abs(txC+15.515),abs(txC+13.659)),min(abs(txC+11.622),abs(txC+9.426))),min(abs(txC+7.117),abs(txC+4.641)));
    float slitC=1.-smoothstep(.033,.061+lagC*.58,slotC);
    float litC=exp(-slotC*6.326);
    gloss=.068;
  `,shellLight+`
    vec3 rimC=mix(shadeC,vec3(.953,.806,.631),.315);
    result+=power*rimC*(slitC*1.476+litC*.333);
    result+=base*.113*(.848+sat(n.y)*.25)*(1.-power);
  `,10)
  const O=ornament(S,'頭部の膜、片持ちの先端と隆起した六本の縁',mat)
  O.grid(80,281,(u,v)=>radiusAt(mix(-16.924,17.619,v),tau*u),linen,true)
  O.end()
}
function rear(S,block){
  const samara=brushed(S,[.887,.881,.854],`
    vec2 diskC=localP.xz-vec2(16.749,-24.724);
    float azC=atan(diskC.x+.001,diskC.y);
    float ringC=length(diskC);
    float thetaC=azC*4.46+.106*pow(max(0.,ringC-13.44),1.144);
    float stripeC=2.*abs(fract(thetaC+.5)-.5);
    float thetaB=1.-smoothstep(.0017,.003+fwidth(thetaC)*1.1,stripeC);
    float highC=smoothstep(4.3,6.3,localP.y);
    vec3 acrossC=normalize(vec3(diskC.y,0.,-diskC.x)+.0001);
    n=normalize(n+acrossC*(.113*sin(thetaC*6.283)+.042*sin(thetaC*12.566))*highC);
    base*=.963+.074*sampleGrit.g-.135*thetaB*highC;
    gloss=.062;
  `,`
    float portC=1.-smoothstep(4.,10.,localP.y);
    float annC=1.-smoothstep(21.,32.,abs(diskC.x));
    float breatheC=sin(.343*time+2.764*azC+localP.y*.66)*.4+.6;
    float glC=0.;
    for(int j=0;j<4;j++)glC+=exp(-1.177*abs(localP.x-(16.324+float(j)*3.76)));
    result+=vec3(.987,.827,.588)*portC*glC*power*.56;
    result+=vec3(.288,.277,.207)*portC*annC*power;
    result+=vec3(.122,.729,.572)*power*breatheC*portC*(1.-smoothstep(1.,6.58,abs(localP.x-10.3)))*smoothstep(-18.,-12.,localP.z);
    result+=base*(1.-power)*vec3(.092,.079,.058)*(.48+.662*highC);
  `,10)
  surface(S,samara,S.body,4,'貝の螺旋と四つの開口')
  const glass=panes(S,[.32,.272,.21],.169)
  const mat=brushed(S,[1,1,1],'','result=result*.624+vec3(.957,.813,.567)*base*(.447+.652*power);',5,true)
  const shop=meshBatch(S,mat)
  const frame=0xa4947b
  const strut=brushed(S,[1,1,1],'','result+=base*vec3(.631,.541,.318)*(.141+.541*power);',10,true)
  const rods=meshBatch(S,strut,new T.CylinderGeometry(.5,.5,1,9))
  const cast=meshBatch(S,incandescent(S.light,[1,.914,.781],1.362,.889))
  for(const [i,[x,z,b,d]] of S.windows.entries()){
    const J=axis(S,x,z,b,d),w=J.len
    const h=i===0?6.139:i===1?5.603:i===2?6.171:5.394
    J.put(glass,w/2,h*.49,-1.434,w+.107,h+.123,.039,0xb4a486)
    for(let j=0;j<=3;j++){
      let u=w*j/3
      J.metal(u,1.728,-1.39,.028,3.481,.048,0x9d845e)
      if(j>0&&j<3)J.metal(u,1.279,-1.351,.023,.531,.023,0xd2c093)
    }
    for(let y of [.085,2.317,3.027])J.metal(w*.5,y,-1.39,w,.038,.096,0x806e52)
    for(let n of [-1,1]){
      const p=(u,y,v)=>J.p((u*n+.5)*w,y,v)
      const bar=(a,b,r=.052,k=frame)=>rods.bar(p(...a),p(...b),r,k)
      bar([.29,.0,-.046],[.491,3.176,-.22],.074)
      bar([.488,3.17,-.22],[.083,h-.27,-.91],.074)
      bar([.488,3.17,-.22],[.392,.043,-2.012],.062)
      bar([.453,.043,-2.012],[.481,3.17,-.22],.044)
      bar([.413,2.361,-.11],[.496,1.003,-1.692],.045)
      bar([.353,h-.64,-.428],[.314,3.126,-1.35])
      for(let j=0;j<4;j++)bar([.382+j*.029,1.538+.4*j,-.177],[.471,1.643+j*.4,-1.871],.039,0x9a835f)
      for(let p0=0;p0<5;p0++){
        const a=p0/5*pi*.5,b=(p0+1)/5*pi*.5
        bar([.485*cos(a),2.781+(h-2.918)*sin(a),-.46],[.485*cos(b),2.781+(h-2.918)*sin(b),-.46])
      }
    }
    J.put(shop,w*.5,h*.519,-3.31,w+.657,h+.193,.18,0xe8d4b5)
    J.put(shop,w*.5,.012,-1.503,w+.513,.042,3.453,0xf0d9ae)
    for(let t of [-.085,w+.085])J.put(shop,t,2.967,-1.73,.141,6.107,3.448,0xebd5ac)
    J.put(cast,w*.5,h-.467,-1.912,1.94,.012,1.491,0xffe0a4)
    J.lens(w*.5,2.892,-2.798,w,.061,.163,0xffdfac)
    J.beam(w*.5,2.353,-.731,w*.786,[3.414,2.863,1.944],5.151,.841,[0,-.77,.712],.48)
    J.beam(w*.5,3.451,-1.47,w*.806,[2.817,2.466,1.718],4.316,.782,[0,-.511,.857],.37)
    block(x,z,b,d,.169)
  }
  glass.add();shop.add();rods.add();cast.add()
}
// 外側の二枚戸に実際に描かれていた遠景、雲、花畑、道を材質として描く。
// キャラクターや既存の図版を印刷せず、折れ目・額縁・照明器具は独立させる。
function exteriorDoor(S,block){
  const {box,metal,lens,pipe,beam}=S
  const frame=brushed(S,[.933,.872,.772],`
    float accentC=texture2D(grain,localP.xy*.218).r;
    base*=.932+.123*accentC;
    gloss=.108;
  `,`
    result+=base*vec3(.362,.249,.133)*(.321+power*.867);
  `,10)
  const q=ornament(S,'袖の入隅から曲面を回る化粧額縁',frame)
  for(let s of [-1,1]){
    q.grid(2,6,(u,v)=>[s*(2.636+.568*u),4.283*v,.189-.125*u*u],linen)
    q.grid(22,8,(u,v)=>{
      let a=u*pi*.5
      return [s*(2.489+(.147+v*.568)*cos(a)),4.283+(.147+v*.767)*sin(a),.189-.125*v*v]
    },linen)
    q.grid(16,4,(u,v)=>[s*2.489*u,4.43+.767*v+.183*(1.-u*u)*v,.189-.125*v*v],linen)
    q.grid(16,7,(u,v)=>[s*2.489*u,5.197+.183*(1-u*u),.064-v*2.438],linen)
    q.grid(24,3,(u,v)=>[s*(2.489+.715*cos(u*pi*.5)),4.283+.914*sin(u*pi*.5),.064-v*2.614],linen)
    q.grid(3,4,(u,v)=>[s*3.204,4.283*u,.064-v*7.24],linen)
    q.grid(4,2,(u,v)=>[s*2.636,u*4.283,.189-1.643*v],linen)
    q.grid(16,3,(u,v)=>[s*(2.489+.147*cos(u*pi*.5)),4.283+.147*sin(u*pi*.5),.189-v*1.643],linen)
    block(s*2.622,.14,s*2.622,-6.891,.21)
    metal(s*2.636,2.143,-1.357,.085,4.319,.155,0xb7a186)
    metal(s*2.641,.047,-.61,.033,.094,1.612,0x835f38)
  }
  q.end()
  const mat=brushed(S,[1,1,1],`
    vec2 garden=vec2(localP.x/5.284+.5,localP.y/4.451);
    float coolC=texture2D(grain,garden*vec2(1.785,1.172)).r;
    float mC=texture2D(grain,garden*.414).b;
    float pC=texture2D(grain,garden*vec2(3.86,5.21)).g;
    float dayC=texture2D(grain,garden*vec2(.756,1.42)).r;
    float cloudC=smoothstep(.514,.682,dayC*.602+coolC*.298+pC*.1);
    float distC=length((garden-vec2(.5,.393))*vec2(1.,.565));
    vec3 skyC=mix(vec3(.769,.877,.986),vec3(.036,.261,.608),smoothstep(.18,.9,garden.y));
    skyC=mix(skyC,vec3(.976,.936,.791),cloudC);
    skyC+=vec3(.226,.193,.104)*exp(-23.*distC*distC);
    float fieldC=.426+.133*(mC-.577)+.197*abs(garden.x-.5)+.211*(coolC-.57)+.059*pC;
    vec3 oliveC=mix(vec3(.184,.334,.18),vec3(.416,.703,.287),coolC);
    vec3 roseC=mix(vec3(.46,.19,.276),vec3(.868,.528,.691),pC);
    float hedgeC=smoothstep(.041,.393,abs(garden.x-.5));
    vec3 meadowC=mix(oliveC,roseC,hedgeC*(1.-smoothstep(.19,.397,garden.y)));
    float borderC=texture2D(grain,vec2(garden.x*1.94,garden.y*5.912)).r;
    meadowC*=.61+.717*borderC;
    skyC=mix(skyC,meadowC,1.-smoothstep(fieldC,fieldC+.022,garden.y));
    float pathC=abs(garden.x-.54+.03*sin(15.*garden.y));
    skyC=mix(skyC,vec3(.866,.693,.372)*(.839+.223*coolC),1.-smoothstep(.0,.018,pathC-.305*(.467-garden.y)));
    float leavesC=.232-(.123+.127*mC)*garden.y+.152*(pC-.55)+.157*(coolC-.66);
    skyC=mix(skyC,oliveC*.56,(1.-smoothstep(.0,.025,min(garden.x,1.-garden.x)-leavesC))*smoothstep(.22,.49,garden.y));
    base=skyC;
    gloss=.057;
  `,`
    float brightC=exp(-.984*pow(abs(abs(localP.x)-1.64),2.)-.461*pow(abs(localP.y-3.357),2.));
    result=result*.243+base*(.819+.351*brightC)*(.81+.189*power)+vec3(.058,.037,.015)*brightC;
  `)
  const skins=meshBatch(S,mat)
  for(let s of [-1,1]){
    skins(s*1.323,2.254,-1.388,2.636,4.447,.132,linen)
    metal(s*1.333,4.382,-1.227,2.638,.091,.254,0x362e2b)
    metal(s*1.333,.087,-1.281,2.634,.047,.084,0x736758)
    S.unit(s*1.712,4.371,-.719,.166,.018,.166,0xffeed2)
    pipe(s*1.712,4.392,-.719,.225,.041,.225,iron)
    beam(s*1.719,4.304,-.677,.136,[2.946,2.642,2.393],4.755,.922,[0,-.897,-.412],.387)
    beam(s*.985,2.049,-.86,1.982,[2.142,1.772,1.245],5.977,.792,[0,-.946,.727],.172)
  }
  skins.add()
  box(0,4.531,-.627,5.28,.19,1.637,0xb6a493)
  metal(0,4.373,-.208,.36,.063,.094,0x71675d)
  metal(0,2.161,-1.403,5.33,4.296,.083,ink)
  metal(0,.071,-1.238,5.27,.018,.052,0xc7ad8c)
  box(0,.028,-.636,5.398,.071,1.512,0x9e9485)
  block(-2.612,-1.211,2.612,-1.211,.253)
  const red=incandescent(S.light,[1.,.277,.061],1.601,.83)
  red.fragmentShader=red.fragmentShader.replace('vec3 offColor=','vec3 offColor=vec3(.826,.084,.03)*')
  S.print('P A S O N A',V(0,4.554,.224),forward,3.347,.57,.091,red)
  const bright=incandescent(S.light,[.919,.975,1.],1.73,1.048)
  const sign=S.print('PASONA NATUREVERSE',V(9.387,10.815,-.771),forward,11.339,.568,.139,bright)
  sign.rotation.set(0,.041,.193,'YXZ')
  for(let i=-7;i<=7;i++){
    const u=i*.763+9.387,y=10.852+i*.15,z=-.771-i*.031
    let disk=-1.34
    for(let a=-1.22;a<1.35;a+=.018){
      let q=radiusAt(u,a)
      if(q[1]>=y){disk=q[2];break}
    }
    let depth=Math.max(.116,z-disk+.062)
    metal(u,y,z-.5*depth,.064,.112,depth,0x96857a)
  }
}
// 色付き点群の舗装境界。湿潤時の反射も、骨材、砂利、淡青の敷石で変える。
function forecourt(S,block){
  const {box,metal,pipe,beam}=S
  function curve(poly,n=60){
    return new T.CatmullRomCurve3(poly.map(([x,z])=>V(x,0,z)),true,'centripetal').getPoints(n).slice(0,-1)
  }
  const rock=brushed(S,[.594,.485,.449],`
    vec2 sandAt=localP.xz;
    vec3 aggregateC=texture2D(grain,sandAt*.783).rgb;
    base*=.753+.28*aggregateC.g+.25*aggregateC.r;
    vec3 rockP=texture2D(stoneNormal,sandAt*.773).xyz;
    n=normalize(n+vec3(rockP.r-.5,0.,rockP.g-.5)*.571);
    gloss=.068;
  `,'result+=base*(.063+.051*power);')
  const blue=brushed(S,[.107,.486,.602],`
    vec3 seaStone=texture2D(grain,localP.xz*.547).rgb;
    base*=.879+.162*seaStone.b+.169*seaStone.r;
    float shadeD=1.-smoothstep(.1,6.,abs(localP.x+5.416));
    base*=1.-.33*shadeD;
    gloss=.087;
  `,'result+=vec3(.014,.116,.163)*(.267+.834*power);')
  const gravel=[
    [[-18.97,-13.084],[-16.28,-13.777],[-16.347,-16.098],[-7.988,-18.117],[-3.7,-9.74],[-3.167,-2.642],[-3.212,1.8],[-6.42,4.106],[-9.766,3.71],[-13.386,1.148],[-16.23,-1.939],[-18.031,-6.326]],
    [[2.91,-6.338],[4.447,-14.172],[5.872,-21.528],[11.251,-22.944],[15.016,-15.29],[19.23,-9.28],[18.115,-4.528],[15.028,-.65],[10.061,2.953],[6.535,3.471],[3.243,1.627]]
  ]
  const turquoise=[
    [[-19.16,-14.528],[-16.67,-15.56],[-14.655,-20.845],[-8.35,-21.183],[-1.446,-9.742],[-6.247,-5.964],[-5.824,-.277],[-6.582,1.213],[-8.88,.81],[-11.562,-.984],[-13.918,-3.661],[-15.244,-7.394],[-16.471,-13.31],[-18.788,-13.458]],
    [[-2.364,-22.159],[2.465,-23.041],[8.183,-15.457],[14.512,-9.336],[13.496,-5.096],[10.966,-1.686],[7.611,.207],[5.757,-.717],[3.683,-4.351],[3.328,-8.561],[.492,-13.621]]
  ]
  const pts=[]
  for(const p of gravel){
    const line=curve(p,140)
    sheet(S,line.map(v=>[v.x,.013,v.z]),rock,.024,'紅白の砂利')
    pts.push(line)
  }
  for(const p of turquoise){
    const line=curve(p,156)
    sheet(S,line.map(v=>[v.x,.023,v.z]),blue,.016,'青の外構')
  }
  let s=91323
  const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
  const pebbles=meshBatch(S,S.solid,new T.IcosahedronGeometry(1,0))
  const deposits=[0xcbbcb3,0xa69489,0xcdafa7,0x928782,0xad948c,0xe3d4ba]
  for(const line of pts){
    for(let i=0;i<line.length;i++){
      const p=line[i],q=line[(i+1)%line.length]
      if(p.z< -11.9||p.z< -6&&p.x<5&&p.x> -10)continue
      for(let j=0;j<16;j++){
        const t=random(),radius=.021+random()*.038
        const a=p.clone().lerp(q,t)
        const side=V(p.z-q.z,0,q.x-p.x).normalize()
        a.addScaledVector(side,.143+1.766*random())
        if(a.x> -3.21&&a.x<3.18)continue
        pebbles(a.x,.016,a.z,radius,radius*.726,radius*.921,deposits[Math.floor(random()*deposits.length)],random()*tau,0,random())
      }
    }
  }
  pebbles.add()
  // 実測にある境界の小型投光器。正面の通行幅は開けておく。
  for(let [x,z]of [[-16.53,-6.45],[-12.84,.31],[-11.32,.988],[-8.58,1.64],[-6.22,2.407],[-4.528,1.868],[4.372,.547],[6.358,1.676],[8.362,1.756],[11.44,.06],[13.83,-2.127],[16.519,-5.264]]){
    const a=Math.atan2(-x*.42,-6.5-z)
    const J=axis(S,x,z,x+cos(a),z-sin(a))
    J.metal(.0,.061,0,.352,.092,.344,0x99938b)
    J.pipe(0,.179,.0,.066,.223,.066,0xb8b7b1)
    J.metal(0,.317,.002,.405,.327,.164,0xc5c3b9,0,-.753)
    J.metal(0,.393,.064,.374,.303,.062,0x4b5050,0,-.753)
    for(let j=-2;j<=2;j++)J.lens(j*.064,.427,.112,.031,.212,.012,0xc7fed6,0,-.753)
    J.beam(0,.53,.118,.287,[.377,.967,.731],2.417,.92,[0,.736,.682],0)
    block(x,z,x,z,.328)
  }
  guiding(S,1.611,6.41,.016,39,0)
  for(let s of [-1,1])box(1.611+s*.195,.011,6.41,.083,.021,11.711,0x23272b)
  studs(S,1.608,.367,.012,2,2)
}

export function conchGround(x,z){
  const u=-.92165*(x-e0)+.388*(z-n0),v=-.388*(x-e0)-.92165*(z-n0)
  if(Math.abs(u)<2.693&&v<.621&&v>-1.253)return .063
}
export function conch(S,block){
  rear(S,block)
  prow(S)
  exteriorDoor(S,block)
  forecourt(S,block)
}
