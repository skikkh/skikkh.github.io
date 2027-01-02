import {pen2d} from './ext-l-ink.js'
// 検品019。Hikari-25・26、06OC95892B/3B、Arup 構造図・写真、施工時と会期の昼夜を照合。
// 上のオークと下の青銅に金箔。断面は3度間隔。各行は中心半径と奥行、放射方向と奥行の半幅、傾きの係数。
import * as T from './lib/three.module.min.js'
import {printedPanel} from './panel-print.js'
const cr=.623277/Math.hypot(.623277,.782),sr=.782/Math.hypot(.623277,.782)
function local(u,y,d){return new T.Vector3(269.12+cr*u+sr*d,y,-115.48+cr*d-sr*u)}
const profiles=[[2.8636,-0.1594,0.1153,0.1269,0.0593],[2.8519,-0.1627,0.1201,0.132,0.0707],[2.841,-0.1639,0.1257,0.1367,0.0796],[2.8316,-0.1636,0.1322,0.1407,0.0815],[2.8243,-0.1622,0.139,0.1445,0.0771],[2.8191,-0.1593,0.1463,0.1483,0.0673],[2.8159,-0.1546,0.1541,0.1518,0.05],[2.8147,-0.1482,0.1624,0.1551,0.0299],[2.8149,-0.1399,0.1714,0.1582,0.0144],[2.8165,-0.1295,0.1814,0.1602,0.0038],[2.8191,-0.118,0.192,0.1613,-0.0032],[2.8222,-0.1062,0.2027,0.1624,-0.0055],[2.8252,-0.0942,0.2135,0.1637,-0.0019],[2.8278,-0.0821,0.2241,0.1651,0.0062],[2.83,-0.0697,0.2342,0.1663,0.0161],[2.8319,-0.0575,0.2447,0.167,0.0258],[2.8341,-0.0458,0.2554,0.168,0.0339],[2.8366,-0.0347,0.2654,0.1698,0.0394],[2.8395,-0.024,0.2746,0.1717,0.0439],[2.8429,-0.0138,0.2831,0.173,0.0506],[2.847,-0.0042,0.2913,0.1738,0.0595],[2.8521,0.0052,0.2993,0.1744,0.0704],[2.8577,0.0145,0.307,0.1749,0.0845],[2.8629,0.0241,0.314,0.1752,0.1002],[2.8672,0.0345,0.3196,0.1755,0.1158],[2.8708,0.0455,0.323,0.1767,0.1309],[2.8744,0.0567,0.3248,0.1788,0.1458],[2.878,0.0681,0.3257,0.1812,0.1595],[2.8813,0.0796,0.326,0.1835,0.1692],[2.8838,0.0911,0.325,0.1855,0.1708],[2.8849,0.1013,0.3221,0.1877,0.1644],[2.8842,0.1098,0.3173,0.1902,0.1516],[2.8815,0.1169,0.3101,0.1928,0.1349],[2.8766,0.1231,0.2997,0.1954,0.1195],[2.8697,0.1288,0.2872,0.1974,0.1119],[2.8625,0.1336,0.2753,0.1986,0.1108],[2.8564,0.1373,0.2653,0.1988,0.1088],[2.8503,0.1398,0.2568,0.1986,0.1021],[2.8435,0.1405,0.2493,0.1982,0.0923],[2.836,0.1389,0.242,0.1976,0.0806],[2.8283,0.1347,0.2345,0.1968,0.0697],[2.8205,0.1288,0.2269,0.1955,0.0608],[2.812,0.1223,0.2193,0.1942,0.0534],[2.8023,0.1154,0.2116,0.1934,0.0464],[2.7917,0.1079,0.2039,0.1929,0.0388],[2.7806,0.1001,0.1958,0.192,0.0307],[2.7688,0.0924,0.1874,0.1904,0.0253],[2.7561,0.0845,0.1787,0.1882,0.0249],[2.7418,0.0758,0.1701,0.1859,0.0296],[2.7258,0.0652,0.1625,0.183,0.0375],[2.7077,0.0519,0.1562,0.1801,0.0499],[2.6867,0.0364,0.1513,0.1778,0.0686],[2.6625,0.0196,0.1482,0.1763,0.0903],[2.6359,0.0006,0.1473,0.1758,0.1101],[2.6074,-0.0206,0.1468,0.1751,0.13],[2.577,-0.042,0.1443,0.1727,0.1533],[2.5441,-0.0619,0.1391,0.1691,0.1846],[2.509,-0.0794,0.1325,0.1651,0.2251],[2.4727,-0.0941,0.126,0.1607,0.2711],[2.436,-0.106,0.1208,0.156,0.3197],[2.3995,-0.1148,0.1173,0.1511,0.3698],[2.364,-0.1201,0.1153,0.1462,0.4215],[2.3296,-0.1217,0.114,0.141,0.4731],[2.2959,-0.1199,0.1132,0.1356,0.5237],[2.2628,-0.1151,0.1135,0.1305,0.5735],[2.231,-0.1076,0.1146,0.1256,0.6183],[2.2013,-0.0977,0.1165,0.1209,0.6564],[2.1739,-0.0851,0.119,0.1164,0.6893],[2.1494,-0.0696,0.1218,0.1113,0.7179],[2.1284,-0.0512,0.1244,0.1052,0.7411],[2.111,-0.0301,0.1269,0.0985,0.7561],[2.0974,-0.0066,0.1296,0.0913,0.765],[2.087,0.0192,0.1326,0.0841,0.7718],[2.0803,0.0477,0.1358,0.0773,0.7691],[2.0769,0.0791,0.1385,0.0715,0.7439],[2.0768,0.1147,0.1398,0.0663,0.6965],[2.0803,0.1564,0.1388,0.061,0.6366],[2.088,0.2033,0.1359,0.0565,0.5688],[2.1004,0.2539,0.1324,0.0538,0.4918],[2.1183,0.3071,0.1291,0.0524,0.4034],[2.1418,0.3615,0.1261,0.0505,0.2953],[2.171,0.4152,0.123,0.0475,0.1611],[2.2053,0.4653,0.1191,0.0451,0.0089],[2.2442,0.509,0.1141,0.0449,-0.1514],[2.2878,0.5449,0.1095,0.0461,-0.3098],[2.3365,0.5719,0.1055,0.0488,-0.4593],[2.3903,0.5885,0.1014,0.0542,-0.6008],[2.4485,0.5952,0.0969,0.0625,-0.725],[2.5095,0.5936,0.0918,0.0717,-0.8084],[2.5726,0.5854,0.0858,0.0801,-0.8464],[2.6374,0.5719,0.0788,0.0877,-0.8511],[2.7032,0.5529,0.0703,0.0949,-0.8266],[2.7667,0.5282,0.0596,0.1011,-0.7628],[2.8247,0.4977,0.0474,0.1055,-0.6428],[2.8761,0.4607,0.0362,0.1074,-0.4628],[2.9202,0.4171,0.0286,0.1071,-0.2486],[2.9562,0.368,0.0256,0.1048,-0.0278],[2.9845,0.3179,0.0262,0.1009,0.1778],[3.0052,0.2709,0.0292,0.0958,0.3526],[3.0185,0.2286,0.0328,0.0895,0.4795],[3.025,0.1905,0.0356,0.0833,0.5413],[3.0263,0.1562,0.037,0.0797,0.5293],[3.0241,0.1244,0.0379,0.0787,0.464],[3.0201,0.0942,0.0396,0.079,0.3737],[3.0154,0.065,0.0419,0.0797,0.2872],[3.0114,0.0366,0.0449,0.0808,0.2242],[3.0093,0.0093,0.0485,0.0822,0.1891],[3.0084,-0.0156,0.0524,0.084,0.1716],[3.0073,-0.0377,0.0565,0.0857,0.1612],[3.0047,-0.0571,0.0614,0.0874,0.1557],[2.9997,-0.074,0.0671,0.0891,0.1511],[2.9912,-0.0885,0.0734,0.0915,0.1413],[2.9791,-0.1006,0.0801,0.0945,0.1304],[2.9637,-0.1107,0.0869,0.0984,0.1181],[2.9462,-0.1198,0.0932,0.1033,0.102],[2.9283,-0.128,0.0989,0.1087,0.0847],[2.9121,-0.1352,0.1032,0.1134,0.0691],[2.8984,-0.1416,0.1061,0.1166,0.0569],[2.8867,-0.148,0.1083,0.1191,0.0503],[2.8753,-0.1543,0.1113,0.1225,0.0515]]
// 灯具は横に各1、手前と奥に各2。黒い柱・ベルトの点は別の列。砂利は banks.js の調整後の上端。
const projectors=[[-3.8291,0.5131,0.0958,0.4887,0.8722,-0.0188,0.055,0.111,0.1784,0.2003],[3.763,0.6994,0.134,-0.4764,0.8765,-0.0696,0.055,0.111,0.4364,0.4715],[-2.6921,0.4595,-1.3243,0.5104,0.8486,0.1393,0.055,0.111,0.2227,0.2419],[-2.748,0.4467,-1.2178,0.8827,0.3677,0.2927,0.044,0.092,0.2327,0.2492],[2.0274,0.4605,-1.1739,-0.5127,0.8309,0.2164,0.055,0.111,0.2239,0.2507],[2.096,0.4438,-1.0779,-0.7986,0.4956,0.3415,0.044,0.092,0.2503,0.2769],[-2.614,0.349,1.4823,0.3579,0.8018,-0.4785,0.055,0.111,0.046,0.0637],[-2.6476,0.3179,1.3693,0.9379,0.1799,-0.2967,0.044,0.092,0.0623,0.083],[2.1475,0.3169,1.8035,-0.4106,0.7852,-0.4636,0.055,0.111,0.0276,0.0513],[2.1509,0.3118,1.6754,-0.8097,0.2043,-0.5501,0.044,0.092,0.0529,0.0769]]
const [posts,ties]=[[[-6.801,-2.505,0.009],[-4.645,-2.482,0.033],[-2.407,-2.369,0.068],[-0.131,-2.341,0.067],[2.078,-2.709,0.056],[4.216,-3.194,0.022],[6.217,-4.157,0.009],[8.127,-5.263,0.009],[10.179,-6.152,0.009],[12.251,-5.52,0.0],[10.884,-3.784,0.0],[10.33,-2.705,0.0],[-5.298,-0.484,0.0099],[-6.871,-0.349,0.0],[-8.77,-1.536,0.0],[-10.599,-2.763,0.0]],[[0,1,0.014],[1,2,0.022],[2,3,0.024],[3,4,0.029],[4,5,0.016],[5,6,0.023],[6,7,0.02],[7,8,0.023],[8,9,0.02],[9,10,0.029],[10,11,0.009],[12,13,0.025],[13,14,0.047],[14,15,0.04]]]
const banks=[[-4.613,-0.892],[-4.782,-0.895],[-5.091,-0.686],[-5.274,-0.368],[-5.288,-0.064],[-5.178,0.188],[-4.794,0.583],[-4.611,0.602],[-4.196,0.914],[-3.244,1.397],[-3.017,1.474],[-2.095,1.525],[-1.751,1.437],[-1.514,1.283],[-1.265,1.022],[-1.05,0.561],[-0.514,-0.17],[-0.355,-0.259],[0.039,-0.316],[0.375,-0.254],[0.487,-0.183],[0.589,0.017],[0.886,0.992],[1.179,1.409],[1.449,1.59],[1.724,1.697],[1.989,1.757],[2.487,1.758],[3.066,1.702],[4.233,1.353],[4.744,1.102],[5.744,0.776],[6.869,0.153],[7.024,0.028],[7.218,-0.408],[7.202,-0.997],[7.282,-1.54],[7.187,-1.967],[7.035,-2.338],[6.782,-2.69],[6.536,-2.878],[5.998,-2.889],[4.968,-2.722],[2.545,-2.719],[1.929,-2.564],[1.545,-2.525],[0.562,-2.517],[0.034,-2.329],[-0.599,-2.419],[-1.012,-2.417],[-1.526,-2.332],[-2.062,-2.419],[-2.576,-2.409],[-2.903,-2.351],[-3.835,-1.897],[-3.987,-1.646],[-4.276,-1.522],[-4.467,-1.298]]
const footlights=[[-9.72,0.697,-5.866,0.02,1],[-3.229,0.565,-5.626,-0.511,0.859],[2.104,0.765,-4.557,0.175,0.985]]
const hook='if(any(isnan(result))'

export function rinnBlocked(x,z){
 const a=x-269.12,b=z+115.48
 if(a< -11.5||a>7.7||b< -14.4||b>7.8)return false
 const u=cr*a-sr*b,d=sr*a+cr*b
 if(u> -2.86&&u<2.66&&d>-.445&&d<.49)return true
 if(u> -5.4&&u<7.4&&d> -3&&d<2.12){
  for(const [x,,z] of projectors)if((x-u)**2+(z-d)**2<.055)return true
  let k=false
  for(let i=0,j=banks.length-1;i<banks.length;j=i++){
   const [l,r]=banks[j],[h,s]=banks[i]
   if((r>d)!==(s>d)&&u<l+(h-l)*(d-r)/(s-r))k=!k
  }
  if(k)return true
 }
 for(const [i,j] of ties){
  const [x0,z0]=posts[i],[x1,z1]=posts[j]
  const dx=x1-x0,dz=z1-z0
  const t=Math.max(0,Math.min(1,((u-x0)*dx+(d-z0)*dz)/(dx*dx+dz*dz)))
  if((u-x0-dx*t)**2+(d-z0-dz*t)**2<.0441)return true
 }
 return false
}

function make(light,P,J,C,paint,name){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(10,null,C?[1,1,1]:[.812,.515,.143],!!C)
 mat.fragmentShader=mat.fragmentShader.replace(hook,paint+hook)
 const mesh=new T.Mesh(g,mat);mesh.name=name
 return mesh
}
export function gold(light){
 const P=[],J=[],n=profiles.length,m=16
 for(let i=0;i<n;i++){
  const t=(2*i/n-1)*Math.PI
  const [r,d,a,b,k]=profiles[i]
  for(let j=0;j<m;j++){
   const ang=2*Math.PI*j/m,s=Math.sin(ang),c=Math.cos(ang)
   const u=(r+a*c)*Math.cos(t),z=d+b*(k*c+Math.sqrt(1-k*k)*s)
   let y=3.26+(r+a*c)*Math.sin(t)-.032297-.003903*u
   y-=.020*Math.max(0,Math.min(1,(.24-y)/.2))
   P.push(...local(u,y,z).toArray())
   const f=i*m,l=(i+1)%n*m,p=(j+1)%m
   J.push(f+j,l+j,l+p,f+j,l+p,f+p)
  }
 }
 return make(light,P,J,null,leaf,'Magnus RINN・金箔とねじれた断面')
}

// 型押しの粒を直接光・投光・稜線の反射へ。遠くの粒はミップマップと距離で平均化する。
const leaf=`
 vec2 offset=P.xz-vec2(269.12,-115.48);
 vec2 st=vec2(dot(offset,vec2(.623277,-.782)),dot(offset,vec2(.782,.623277)));
 vec2 rel=vec2(st.x+st.y*.55,P.y+st.y*.49);
 float change=smoothstep(2.69,2.74,P.y+st.x*.093);
 // 金箔の反射を入れる細かな凹凸。舗装の割れや目地を転用しない。
 vec2 field=rel*vec2(54.,58.);
 vec2 sharpness=max(fwidth(field),vec2(.0001));
 vec2 cell=floor(field);
 vec3 seed=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
 seed+=dot(seed,seed.yzx+33.33);
 float speckle=fract((seed.x+seed.y)*seed.z);
 vec2 plane=rel*vec2(11.17,10.19)+vec2(.22,.16);
 vec2 area=floor(plane);
 vec3 micro=fract(vec3(area.xyx)*vec3(.0931,.107,.1073));
 micro+=dot(micro,micro.yzx+41.71);
 float broad=fract((micro.x+micro.z)*micro.y);
 float uneven=.52*texture2D(grain,rel*.34).b+.48*texture2D(grain,vec2(.331*rel.y-.231*rel.x,.294*rel.x+.41*rel.y)).g;
 float fine=.973+.243*(uneven-.52)
    +.64*(speckle-.5)*(1.-smoothstep(.32,1.55,length(sharpness)))
    +.161*(broad-.5)*(1.-smoothstep(.37,1.,length(fwidth(plane))));
 float hammer=mix(fine,1.,change*.83);
 float grazing=pow(1.-sat(abs(dot(n,view))),2.);
 vec3 ref=reflect(-view,n);
 float gleam=pow(sat(dot(normalize(view+vec3(.47,-.72,.56)+.0001),n)),19.);
 float arc=pow(sat(abs(dot(n,normalize(vec3(.34,.69,-.52))))),4.);
 float below=exp(-.76*P.y);
 float rimLight=pow(sat(.55+ref.y*.51),3.);
 float cut=1.-.115*(1.-smoothstep(.005,.018,abs(P.y+st.x*.093-2.72)));
 vec3 hue=vec3(1.,.738,.384);
 vec3 gild=result*.37+hue*(.446+.092*n.y+.15*arc+.13*grazing)+vec3(.192,.176,.153)*rimLight;
 vec3 lit=hue*(.205+.613*below+.168*arc+.355*grazing+.70*gleam)+vec3(.136,.135,.098)*rimLight;
 float leafShade=.72+.28*abs(dot(n.xz,vec2(.782,.623)));
 float hotspot=exp(-2.3*abs(st.x-1.12)-1.7*P.y);
 lit=lit*leafShade+vec3(.575,.501,.333)*hotspot;
 result=mix(gild,lit,power)*hammer*cut;
`

export function garden(light){
 const P=[],C=[],J=[]
 const steel=[.724,.711,.689],paint=[.078,.072,.07],dark=[.029,.032,.037],lens=[1,.98,.82],post=[.046,.041,.04]
 function tube(a,b,r,color,face=color,count=10){
  const dir=b.clone().sub(a).normalize()
  const x=new T.Vector3(1,0,0).cross(dir).normalize(),z=dir.clone().cross(x)
  function disc(origin,paint){
   const k=P.length/3
   for(let i=0;i<count;i++){
    const angle=i*Math.PI*2/count
    P.push(...origin.clone().addScaledVector(x,r*Math.cos(angle)).addScaledVector(z,r*Math.sin(angle)).toArray())
    C.push(...paint)
   }
   return k
  }
  const near=disc(a,color),far=disc(b,color),lid=face===color?far:disc(b,face)
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   J.push(near+i,near+j,far+j,near+i,far+j,far+i)
   if(i&&j)J.push(near,near+j,near+i,lid,lid+i,lid+j)
  }
 }
 for(const [u,y,d,l,t,k,r,h,lo,hi]of projectors){
  const center=local(u,y,d),axis=new T.Vector3(cr*l+sr*k,t,cr*k-sr*l).normalize()
  const on=s=>center.clone().addScaledVector(axis,s)
  tube(local(u,lo-.012,d),local(u,hi+.018,d),.050,dark,dark,12)
  tube(local(u,hi+.014,d),center,.018,steel)
  tube(local(u,y-r*.89,d),local(u,y-r*.56,d),.034,paint)
  tube(on(-h),on(h-.009),r,steel,paint,14)
  tube(on(h-.009),on(h),r+.0015,paint,paint,14)
  tube(on(h),on(h+.003),r-.007,lens,lens,14)
 }
 for(const [u,d,h] of posts){
  const at=y=>local(u,h+y,d)
  tube(at(-.033),at(.024),.155,dark,paint,14)
  tube(at(.018),at(.831),.027,post)
  tube(at(.810),at(.904),.039,paint,post)
 }
 for(const [i,j,sag] of ties){
  const [u,d,h]=posts[i],[v,z,k]=posts[j]
  const a=local(u,h+.842,d),b=local(v,k+.842,z)
  for(let f=0;f<=6;f++){
   const t=f/6,p=a.clone().lerp(b,t)
   p.y-=4*sag*t*(1-t)
   const n=P.length/3
   P.push(p.x,p.y-.023,p.z,p.x,p.y+.023,p.z);C.push(...post,...post)
   if(f)J.push(n-2,n-1,n,n,n-1,n+1)
  }
 }
 const cards=framedArrows(light,tube,post,P,C,J)
 // Arup夕景で格子間にある下部の3点。見える範囲に限定して、背面の取付と深さを推定。
 for(const [u,h,d,x,z] of footlights){
  const stem=l=>local(u+x*l,h-.051,d+z*l)
  tube(stem(-.137),stem(0),.015,dark,dark,8)
  tube(stem(0),local(u,h,d),.032,paint,paint,10)
  tube(local(u,h,d),local(u+x*.012,h+.012,d+z*.012),.029,lens,lens,10)
 }
 const hardware=make(light,P,J,C,`
   if(col.r>.94){
    float axis=sat(dot(toolNormal,view));
    result+=power*vec3(4.10,3.85,3.35)*axis;
   }else if(col.r>.63){result+=vec3(.066,.071,.075)*power;}else if(col.r<.14)result=mix(result,col*vec3(.41,.42,.47),.53+.20*power);
 `,'アイルランド館・照射器10筒と2列の仕切り')
 hardware.add(cards)
 return hardware
}

// 3-13-0 の格子952材。木口50〜80mm、見込約220mmの面を分離し、標章・館名・壁の色は保つ。
const slatMask='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/////////////////wMAAMD/////////////////////////////////////////////////////////////////////////////////////////AwAAAAAAwP////////////////////////8DAAAAAPz///////////////////8/AAAA/P//////AwAA/P///////////////////////////////////////////////z8AAAAAAAAAAAD8//8DAAAAAAAA/P///////////////////////////////////z8AAAAAAAAAAAAAAAAAAADA//////////8/AAD8//////8DwP//////////////////////////////PwD8//////////////////////////8DAAAAAAAAwP//////////PwAAAAAAAPz//////////wMAAAAAwP//////////////PwAAAAAAAAAAAAAAAADA//////////////////////////////////////////////////////8/AAD8//////////////////////////////////////////8DAMD//////z8AAAAAAAAAAAD8//////8DAAAAAAD8////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////PwAAAAAAAPz//////////wMAAAAAwP//////////////////////////////////////////////////////////////////////////////////PwAAAPz///8/AAAAAAAAAADA/////wMAAAAAAAD8////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////PwAAAAAAAMD/////AwAAAADA/////////wPA//////////////////////////////////////////8/AAAAAAAAAPz///////////////////////////////////////////////////////////8/AAD8//////////////////////8DAAAAAAAAwP//////////////PwAAAAAAAAAAwP//////////////////////////PwAAAAAAAAAAAAAAAAAAAAAA/P///////////////////////////////////////////////////////////////////////////////////////////////////////z8AAAAAAAD8////////PwAAAAAAAADA/////////////////////wMAAAAAAAAAAAAAwP//////////////////////////////////////////////////////////////////////////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA//////////////////////////////////////////////8/APz///////////////////////8/AAAAAAAAwP////////////////////////////////////////////////////////////////////////////////////8DAMD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/////////////////////////////////////////////////////////////////////////wMAAAAAAAAAAMD//z8A/P//////////////////////////////////////////////////////////PwAAAAAAAAAAAPz///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8/AAAAAAAAAAAAAAAAAPz///////////////////////////////////8/APz//////////////wMAAAAAAAAAAAAAAP////8PAAAAAAAAAAD///////8AAADw//////////////////////////////////////////////////////////////////8P'
export function finishOak(src){
 const g=src.geometry,m=src.material
 if(g.index.count!==15452*3||g.attributes.color||!m.fragmentShader.includes(hook))return
 const bits=atob(slatMask),data=new Uint8Array(g.attributes.position.count*3).fill(255)
 const ids=g.index.array
 for(let i=0;i<15452;i++){
  if(!(bits.charCodeAt(i>>3)&1<<(i&7)))continue
  const j=i*3
  data[ids[j]*3]=data[ids[j+1]*3]=data[ids[j+2]*3]=190
 }
 g.setAttribute('color',new T.BufferAttribute(data,3,true))
 m.vertexColors=true
 m.fragmentShader=m.fragmentShader.replace(hook,timber+hook)
 m.needsUpdate=true
}
const timber=`
 vec2 irOffset=P.xz-vec2(269.12,-115.48);
 vec2 room=vec2(dot(irOffset,vec2(.623277,-.782)),dot(irOffset,vec2(.782,.623277)));
 float entry=smoothstep(-14.,-10.,room.x)*(1.-smoothstep(6.6,9.,room.x))*smoothstep(-15.,-12.,room.y);
 float upper=smoothstep(3.70,4.08,P.y)*(1.-smoothstep(6.28,7.69,P.y));
 vec3 irLamps=vec3(0.);
 // 二階の奥の黒い建具。その内側の暖白色と、手前の縦材への照り返し。
 float gallery=(1.-smoothstep(.28,.52,abs(P.y-5.39)))*smoothstep(.6,1.35,room.x)*(1.-smoothstep(4.91,5.51,room.x))*(1.-smoothstep(-12.44,-11.61,room.y));
 float wash=exp(-.61*pow(abs(room.y+8.94),2.)-.29*pow(abs(room.x+2.1),2.)-.245*pow(abs(P.y-6.83),2.));
 float galleryGlow=exp(-.25*pow(abs(room.x-.68),2.)-pow(abs(room.y+4.55),2.)-3.7*pow(abs(P.y-4.83),2.));
 if(entry>.001){
  vec3 lightA=P-vec3(258.4745,0.6970,-111.5351);
  vec3 lightB=P-vec3(262.7079,0.5650,-116.4615);
  vec3 lightC=P-vec3(266.8678,0.7650,-119.9656);
  float widen=.013+.133*max(0.,P.y-.48);
  float poolA=dot(lightA.xz,lightA.xz),poolB=dot(lightB.xz,lightB.xz),poolC=dot(lightC.xz,lightC.xz);
  vec3 pools=vec3(poolA,poolB,poolC);
  vec3 level=vec3(lightA.y,lightB.y,lightC.y);
  vec3 shiftLight=exp(-pools/widen-abs(level)*1.83);
  vec3 shineLight=exp(-pools*32.-55.*level*level);
  irLamps=vec3(1.,.54,.183)*(dot(shiftLight,vec3(.645))+dot(shineLight,vec3(2.6)))+vec3(.82,.77,.585)*dot(shineLight,vec3(.6));
  irLamps+=vec3(.625,.296,.081)*upper*(.3+.8*exp(-.12*pow(abs(room.x+.94),2.)))*(1.-smoothstep(-8.,-6.,room.y));
 }
 irLamps+=wash*vec3(.495,.145,.059)+galleryGlow*vec3(.143,.067,.031);
 if(col.r<.83){
  float upright=texture2D(grain,vec2(.141*room.x+.105*room.y,.033*P.y)).r;
  float fibre=.77+.457*upright;
  vec3 honey=vec3(.431,.291,.189)*fibre;
  float narrow=abs(dot(n.xz,normalize(vec2(.732,.688))));
  float shade=.43+.57*abs(dot(view,n));
  float cap=smoothstep(4.66,5.27,P.y)*(1.-smoothstep(5.27,5.34,P.y));
  float edgewood=smoothstep(7.38,8.32,P.y);
  vec3 sunWood=result*.58+honey*(.365+.354*shade+.08*narrow+.37*cap+.29*edgewood)*(.72+.28*vis);
  vec3 amber=result*.42+honey*(.099+.068*shade+.076*edgewood+.109*cap);
  result=mix(sunWood,amber,power)+irLamps*power*.68+gallery*power*vec3(.354,.217,.089);
 }else if(entry>.001){
  result+=(irLamps+gallery*vec3(3.37,2.36,.996))*power;
 }
`

// Hikari-25/26、7月29日14時18分の額の接写。7月2日と会期動画で右矢印と上下2行ずつを照合。
// クリップ留めの時期とは区別する。文中の施設名や時間は未判読で、正面の7月2日の行内と7月29日の配置から印刷の濃淡を採った。
function rinnPaper(){
 const a=document.createElement('canvas')
 a.width=768;a.height=543
 const ctx=pen2d(a,{alpha:false})
 ctx.scale(a.width/594,a.height/420)
 ctx.fillStyle='#fafaf6';ctx.fillRect(0,0,594,420)
 ctx.fillStyle='#65aa87'
 ctx.fill(new Path2D('M122 38H371V20L422 67 371 115V98H122Z'))
 return a
}

function framedArrows(light,tube,post,P,C,J){
 const pts=[],ids=[],uv=[]
 for(const [i,ang] of [[12,-.08],[14,-.47]]){
  const [u,d,h]=posts[i],sn=Math.sin(ang),cs=Math.cos(ang)
  const at=(x,y,z)=>local(u+x*cs+z*sn,h+1.043+y,d-x*sn+z*cs)
  tube(local(u,h+.9,d),local(u,h+.93,d),.013,post)
  tube(local(u,h+.913,d),local(u,h+.923,d),.022,post)
  // 厚みのある黒枠、裏板、16mmの縁、内縁の段差。正面は白板と重ねない。
  const layer=(w,v,z)=>[at(-w,-v,z),at(w,-v,z),at(w,v,z),at(-w,v,z)]
  const back=layer(.171,.123,-.010),front=layer(.171,.123,.011)
  const inner=layer(.155,.109,.011),lip=layer(.155,.109,.006)
  function quad(a,b,c,d,tone){
   const j=P.length/3
   for(const v of [a,b,c,d]){P.push(...v.toArray());C.push(...tone)}
   J.push(j,j+1,j+2,j,j+2,j+3)
  }
  quad(back[0],back[3],back[2],back[1],post)
  for(let k=0;k<4;k++){
   const n=(k+1)%4
   quad(back[k],back[n],front[n],front[k],post)
   quad(front[k],front[n],inner[n],inner[k],[.031,.03,.034])
   quad(inner[k],inner[n],lip[n],lip[k],post)
  }
  const j=pts.length/3
  for(const pt of lip)pts.push(...pt.toArray())
  ids.push(j,j+1,j+2,j,j+2,j+3)
  uv.push(0,0,1,0,1,1,0,1)
 }
 // この小札は二枚で同じ原稿と材質を使う。初めて手前側を描く時まで原版を作らない。
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ids);g.computeVertexNormals()
 const mat=printedPanel(light,10,rinnPaper)
 mat.side=T.FrontSide
 const face=new T.Mesh(g,mat)
 face.name='アイルランド館・砂利の庭の右矢印二枚'
 return face
}
