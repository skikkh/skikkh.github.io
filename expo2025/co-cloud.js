// 065・49-0。天蓋の上下面は400mm、間の3面は800mm。実施設計の角材は22mm。
// 構造の重ね描きなし。実測板の座標を変えず、サブピクセルの細線だけを描画時に補償する。
import * as T from './lib/three.module.min.js'
// PLATEAU 49-0 の3中間段で共通する格点。軸は実測0.8m、真北から約0.4度。
const spans=[[[-6,2,5],[-5,0,7],[-4,-1,7],[-3,-2,7],[-2,-2,7],[-1,-2,8],[0,-2,8],[1,-2,8],[2,-14,-11],[2,-1,8],[3,-15,-10],[3,-1,7],[4,-16,-10],[4,-1,6],[5,-17,-9],[5,0,6],[6,-26,-24],[6,-17,-9],[6,-1,7],[7,-28,-23],[7,-17,-8],[7,-1,8],[8,-29,-23],[8,-17,-6],[8,-1,8],[9,-30,-22],[9,-18,-5],[9,-2,8],[10,-30,-21],[10,-18,8],[11,-30,7],[12,-29,6],[12,12,15],[13,-43,-40],[13,-29,3],[13,11,18],[14,-44,-38],[14,-28,2],[14,11,19],[15,-45,-36],[15,-27,0],[15,10,19],[16,-46,-34],[16,-26,-1],[16,10,19],[17,-46,-34],[17,-27,-1],[17,10,19],[17,23,27],[18,-47,-32],[18,-29,-1],[18,10,18],[18,22,28],[18,32,36],[19,-47,0],[19,10,18],[19,21,38],[20,-48,2],[20,10,18],[20,21,38],[21,-48,3],[21,11,17],[21,21,38],[22,-48,3],[22,11,17],[22,20,39],[23,-47,4],[23,11,17],[23,20,39],[24,-46,4],[24,11,39],[25,-46,-39],[25,-35,4],[25,12,39],[26,-44,-42],[26,-35,-13],[26,-9,3],[26,13,39],[27,-35,-15],[27,-7,2],[27,14,38],[28,-35,-16],[28,-5,1],[28,14,38],[29,-35,-16],[29,-5,1],[29,14,37],[30,-35,-17],[30,-3,2],[30,13,36],[31,-35,-17],[31,-3,2],[31,12,36],[32,-35,-17],[32,-4,2],[32,11,36],[33,-35,-17],[33,-5,3],[33,11,36],[34,-35,-18],[34,-5,6],[34,9,35],[35,-35,-28],[35,-26,-18],[35,-6,35],[36,-35,-29],[36,-26,-18],[36,-6,34],[37,-25,-18],[37,-6,33],[38,-25,-19],[38,-7,34],[39,-25,-19],[39,-7,35],[40,-23,-20],[40,-7,35],[41,-7,35],[42,-5,-3],[42,-1,6],[42,8,35],[43,-1,5],[43,10,35],[44,0,4],[44,9,35],[45,8,35],[46,8,35],[47,8,16],[47,19,34],[48,9,15],[48,19,30],[49,10,14],[49,22,29],[50,11,13],[50,24,28]],[[-48,20,22],[-47,18,23],[-46,16,25],[-45,15,25],[-44,14,26],[-43,13,26],[-42,13,26],[-41,13,25],[-40,13,25],[-39,14,25],[-38,14,24],[-37,15,24],[-36,15,24],[-35,16,36],[-34,16,36],[-33,18,36],[-32,18,36],[-31,19,36],[-30,9,11],[-30,19,36],[-29,8,13],[-29,18,36],[-28,7,14],[-28,18,35],[-27,7,15],[-27,17,34],[-26,6,36],[-25,6,39],[-24,6,39],[-23,7,40],[-22,9,40],[-21,10,40],[-20,11,40],[-19,11,39],[-18,9,37],[-17,5,33],[-16,4,29],[-15,3,27],[-14,2,26],[-13,2,26],[-12,2,25],[-11,2,25],[-10,3,25],[-9,5,26],[-8,7,26],[-7,8,27],[-7,38,41],[-6,8,27],[-6,35,41],[-5,9,29],[-5,33,42],[-4,10,29],[-4,32,42],[-3,10,42],[-2,-3,1],[-2,9,41],[-1,-4,4],[-1,6,43],[0,-5,15],[0,19,44],[1,-5,14],[1,20,44],[2,-6,14],[2,20,27],[2,30,44],[3,-6,13],[3,21,26],[3,33,44],[4,-6,12],[4,23,25],[4,34,44],[5,-6,12],[5,34,43],[6,-5,12],[6,34,42],[7,-5,3],[7,6,11],[7,35,41],[8,-1,2],[8,7,10],[8,35,42],[8,45,47],[9,34,42],[9,44,48],[10,15,20],[10,34,49],[11,13,24],[11,32,50],[12,12,25],[12,31,50],[13,12,26],[13,30,50],[14,12,49],[15,12,48],[16,13,47],[17,13,46],[18,13,20],[18,24,46],[19,14,17],[19,24,48],[20,22,48],[21,19,48],[22,18,49],[23,17,49],[24,17,50],[25,17,50],[26,17,50],[27,17,50],[28,18,50],[29,19,49],[30,19,48],[31,19,47],[32,18,47],[33,18,47],[34,18,36],[34,38,47],[35,18,35],[35,39,46],[36,18,33],[37,19,29],[38,19,28],[39,22,26]]]
const pillars=[[5.168,-14.369,0.075],[9.084,-26.398,0.074],[9.197,-10.398,0.075],[13.028,-34.427,0.074],[13.112,-22.426,0.075],[13.169,-14.426,0.075],[17.028,-34.455,0.074],[17.084,-26.454,0.075],[17.141,-18.454,0.075],[17.254,-2.453,0.075],[20.932,-48.084,0.074],[20.972,-42.483,0.074],[21.237,-4.882,0.075],[21.311,5.518,0.076],[25.0,-38.512,0.074],[25.028,-34.511,0.075],[25.056,-30.512,0.075],[25.085,-26.511,0.075],[25.141,-18.511,0.075],[25.17,-14.51,0.075],[25.283,1.49,0.076],[25.339,9.491,0.076],[25.368,13.491,0.076],[29.056,-30.539,0.075],[31.4,-38.557,0.075],[33.028,-34.568,0.075],[33.057,-30.568,0.075],[33.17,-14.567,0.075],[33.255,-2.566,0.076],[33.283,1.433,0.076],[33.34,9.434,0.076],[37.142,-18.595,0.075],[37.198,-10.595,0.076],[41.238,-5.023,0.076],[41.283,1.377,0.076],[41.34,9.378,0.076]]
const checkIn=[[7.496,-13.835,0.1],[6.438,-11.034,0.1],[10.843,-14.38,0.1],[11.026,-11.471,0.1],[15.253,-13.166,0.1],[14.196,-11.436,0.1],[5.21,-12.777,0.1],[6.969,-10.978,0.15]]
export function coEntryBlocked(x,z){
 if(x<4.7||x>15.67||z< -14.8||z> -10.55)return false
 for(const [u,v,w] of checkIn)if((x-u)**2+(z-v)**2<(.202+w*.5)**2)return true
 // 受付台の正面を通る園路と車椅子の回り込みは残す。
 return x>6.37&&x<8.58&&z> -13.46&&z< -12.39
}
function lattice(light,far){
 const f=light.material(0),{night,after,dusk,sun}=f.uniforms
 f.dispose()
 const m=new T.ShaderMaterial({
  uniforms:{night,after,dusk,sun},
  defines:far?{REMOTE:1}:{},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   varying vec3 cloudP;
   varying float weight;
   uniform float night,after;
   void main(){
    vec3 q=position;
    vec3 eye=(modelViewMatrix*vec4(q,1.)).xyz;
    float range=max(1.,-eye.z);
    #ifdef REMOTE
      weight=.59;
    #else
      // 上・下各段の角と十字を中心に、遠い細線に限って線幅と被覆率を反比例させる。
      vec3 d=q-vec3(5.17,7.775,-14.37);
      mat2 g=mat2(.999975,.00709,-.00709,.999975);
      d.xz=g*d.xz;
      vec3 e=d-floor(d*2.5+.5)*.4;
      float w=mix(.917,clamp(.294*range/max(1.03,projectionMatrix[1][1]),1.05,3.08),smoothstep(4.,10.,range));
      // 夜は背景との差が大きいため、白線の被覆を隣接画素へ少し広げて配る。
      float glow=max(night,after);
      w=mix(w,min(3.62,w*1.48),glow*smoothstep(4.,9.,range));
      e*=1.-step(vec3(.018),abs(e));
      e.xz=transpose(g)*e.xz;
      q+=e*(w-1.);
      weight=clamp(.934/w,.215,1.);
    #endif
    vec4 world=modelMatrix*vec4(q,1.);
    cloudP=world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   varying vec3 cloudP;
   varying float weight;
   uniform float night,after,dusk;
   uniform vec3 sun;
   void main(){
    vec3 p=cloudP;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float d=smoothstep(7.75,11.,p.y);
    float contact=abs(dot(n,sun));
    vec3 day=vec3(.665,.705,.733)+vec3(.181,.169,.157)*contact+vec3(.054,.045,.036)*d;
    vec2 delta=p.xz-vec2(17.,-30.);
    float drop=1./(1.+.013*dot(delta,delta));
    delta=p.xz-vec2(8.,-11.8);
    float signLight=1./(1.+.045*dot(delta,delta));
    delta=p.xz-vec2(31.,6.);
    float red=1./(1.+.041*dot(delta,delta));
    vec3 white=vec3(.235,.218,.206)+vec3(.487,.466,.546)*drop+vec3(.161,.14,.114)*signLight;
    white+=vec3(.48,.067,.046)*red;
    white*=mix(1.14,.85,d)+.105*abs(n.y);
    // pmVLKQvKWt8 3.43〜9.95秒。天蓋の白銀の反射は格子の向きと視点に従う。
    // 吊り物の発光や独立した点滅は作らない。
    vec3 eye=normalize(cameraPosition-p);
    vec3 bounce=reflect(-eye,n);
    vec3 under=normalize(vec3(17.,.4,-30.)-p);
    float lobe=pow(max(0.,dot(bounce,under)),18.);
    float side=pow(1.-clamp(abs(dot(eye,n)),0.,1.),3.);
    white+=drop*(vec3(.36,.311,.443)*lobe+vec3(.081,.076,.103)*side);
    white*=1.-.115*drop*(1.-side)*(1.-lobe);

    vec3 light=mix(day,vec3(.456,.374,.316),dusk*.64);
    light=mix(light,white,max(night,after));
    float alpha=weight;
    #ifndef REMOTE
      // 格子の軸からの距離を使い、縁の1画素に被覆率を配分。表裏の重なりも考慮。
      vec3 t=p-vec3(5.17,7.775,-14.37);
      t.xz=mat2(.999975,.00709,-.00709,.999975)*t.xz;
      vec3 offset=abs(t-floor(t*2.5+.5)*.4);
      float within=min(offset.x,min(offset.y,offset.z))*(weight/.0113);
      float profile=1.-smoothstep(.13,1.,within);
      alpha=mix(.89,weight*mix(.24+.61*profile,.19+.546*profile,max(night,after)),smoothstep(.0,.48,1.-weight));
    #endif
    gl_FragColor=vec4(light,alpha);
   }`
 })
 m.forceSinglePass=true
 return m
}
export function coCloudDistant(meshes,light,scene){
 const old=meshes.find(m=>m.userData.label==='2-2-0')
 if(old?.geometry.attributes.position.count!==982||old.geometry.index.count!==2892||meshes.some(m=>m.name==='添付 雲の遠景'))return
 const P=[],I=[]
 function bar(a,b,r,axis){
  const k=P.length/3
  for(const p of [a,b])for(const [u,v]of [[-1,-1],[-1,1],[1,1],[1,-1]]){
   const q=[...p];q[(axis+1)%3]+=r*u;q[(axis+2)%3]+=r*v
   P.push(...q)
  }
  for(let j=0;j<4;j++){
   const t=k+j,s=k+(j+1)%4
   I.push(t,s,t+4,t+4,s,s+4)
  }
 }
 function site(u,h,v){return [5.17+.79998*u+.005672*v,h,-14.37-.005672*u+.79998*v]}
 for(let i=0;i<2;i++)for(const [z,a,b]of spans[i]){
  for(let j=0;j<5;j++){
   if(j>0&&j<4&&((j+z)&1))continue
   const h=7.775+.8*j
   const at=x=>i?site(x,h,z):site(z,h,x)
   bar(at(a),at(b),.024,i?0:2)
  }
  if(i===0){
   for(let x=a;x<=b;x++){
    if(x>a&&x<b&&(z%2||x%2))continue
    bar(site(z,7.775,x),site(z,10.975,x),.022,1)
   }
  }
 }
 for(const [x,z]of pillars)bar([x,0,z],[x,7.775,z],.115,1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
 const cloud=new T.Mesh(g,lattice(light,true));cloud.name='添付 雲の遠景';cloud.userData.group=49
 // 消える距離で49番の単一の白い閉じた箱だけを置換。近景に移ったら同時に隠れる。
 old.geometry.setDrawRange(0,0);meshes.push(cloud);scene.add(cloud)
}
function separateGrid(m,light){
 const g=m.geometry,a=g.attributes.position,index=g.index.array
 const grid=new Uint32Array(523188*3),lower=new Uint32Array(24745*3)
 let k=0,t=0
 for(let i=0;i<index.length;i+=3){
  const j=index[i],l=index[i+1],r=index[i+2]
  if(a.getY(j)>7.7&&a.getY(l)>7.7&&a.getY(r)>7.7){
   grid[k++]=j;grid[k++]=l;grid[k++]=r
  }else{lower[t++]=j;lower[t++]=l;lower[t++]=r}
 }
 if(t!==lower.length||k!==grid.length)return false
 const rods=lattice(light,false),surface=m.material
 index.set(lower);index.set(grid,t);g.index.needsUpdate=true
 g.addGroup(0,t,0);g.addGroup(t,k,1)
 m.material=[surface,rods]
 surface.addEventListener('dispose',()=>rods.dispose())
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 surface.fragmentShader=surface.fragmentShader.replace(end,`
  {
   vec2 xz=P.xz;
   float roof=float(P.x>=4.62&&P.x<=16.13&&P.z>=-15.14&&P.z<=-9.98&&P.y<2.78);
   float pole=float(P.y>3.44&&P.y<7.8&&abs(n.y)<.15&&P.z<-.6);
   float hi=max(night,after);
   float silver=step(.34,min(min(base.r,base.g),base.b));
   float edge=pow(1.-clamp(dot(n,view),0.,1.),2.);
   vec2 dx=xz-vec2(8.,-12.);
   float wel=1./(1.+dot(dx,dx)*.036);
   vec2 dd=xz-vec2(16.,-31.);
   float deep=1./(1.+dot(dd,dd)*.026);
   float red=1.-smoothstep(3.,11.,length(xz-vec2(31.,6.)));
   vec3 metal=mix(result,vec3(.556,.596,.641)+.17*edge+.145*sat(dot(n,sun)),(.28+.24*edge)*silver);
   vec3 lit=vec3(.128,.124,.124)+vec3(.21,.207,.224)*wel+vec3(.192,.134,.315)*deep;
   lit+=vec3(.362,.047,.025)*red;
   vec3 col=lit*(.71+.39*edge+.13*abs(n.x));
   if(roof>.5){
    vec3 sign=vec3(.571,.565,.599)+vec3(.076,.082,.124)*edge;
    col=mix(sign,vec3(.79,.777,.73),sat(-n.y)*.86);
    metal=mix(result,vec3(.741,.756,.769),.28);
   }else if(pole<.5){
    // 保護する樹林・土・赤い糸などの色は原版から。白系の壁面の一様な紫を抑える。
    col=mix(result,base*lit,silver*.92);
    if(P.y>3.01&&base.r>base.b*1.33&&P.z>1.)col+=base*vec3(.58,.08,.045)*red;
   }
   result=mix(metal,col,hi);
  }
 `+end)
 surface.needsUpdate=true
 return true
}
const steps=[[15.699,0.24,-6.646,16.345,0.24,-8.294],[16.484,0.404,-6.315,17.252,0.404,-7.91],[17.199,0.569,-5.928,18.116,0.569,-7.442],[17.869,0.734,-5.476,18.933,0.734,-6.891],[18.477,0.898,-4.969,19.687,0.898,-6.261],[19.024,1.063,-4.394,20.366,1.063,-5.549],[19.523,1.227,-3.752,20.969,1.227,-4.772],[19.974,1.392,-3.042,21.485,1.392,-3.965],[20.412,1.557,-2.299,21.958,1.557,-3.162],[20.808,1.721,-1.559,22.38,1.721,-2.374],[21.161,1.886,-0.82,22.75,1.886,-1.6],[21.549,2.051,-0.127,23.07,2.051,-1.025],[21.99,2.215,0.517,23.434,2.215,-0.518],[22.449,2.38,1.156,23.892,2.38,0.12],[22.907,2.544,1.794,24.35,2.544,0.759],[23.365,2.709,2.433,24.808,2.709,1.398],[23.821,2.871,3.04,25.178,2.871,1.913]]
// 館名の文字輪郭のみ、単位mm。実写の写真や映像は使用しない。
const contours=[[[125,116,114,121,101,124,36,124,34,121,46,120,52,117,53,113,51,104,16,10,8,5,-4,3,-5,0,62,0,78,1,97,6,106,11,112,16,121,30,123,35,122,46,117,54,111,59,96,66,111,70,121,74,129,80,134,87,136,95,136,102,132,110],[89,58,96,51,99,43,98,30,91,19,80,12,68,8,58,6,35,8,54,62,73,63,82,61],[106,114,111,109,115,100,113,90,107,81,98,74,88,71,74,69,57,69,74,116,90,118,98,117]],[[234,80,222,83,209,83,197,80,179,71,164,58,153,43,149,27,152,14,155,9,162,3,168,0,178,-2,195,0,214,7,233,19,231,22,215,13,202,8,187,8,180,10,173,16,169,22,168,30,169,35,200,40,211,43,228,51,237,59,241,68,240,74],[222,76,225,72,225,66,219,57,213,52,193,43,170,39,178,57,184,65,193,71,208,78,216,79]],[[304,106,300,106,290,94,279,85,260,78,260,75,277,75,254,11,255,3,261,-1,270,-1,279,2,289,9,297,18,294,21,279,8,276,6,272,8,271,10,293,74,294,75,312,75,313,81,295,81]],[[369,106,364,106,354,94,344,85,324,78,324,75,341,75,319,11,319,3,325,-1,334,-1,343,2,353,9,361,18,358,21,344,8,340,6,336,8,335,10,357,74,358,75,376,75,377,81,360,81]],[[465,80,453,83,441,83,429,80,410,71,395,58,385,43,380,27,383,14,386,9,394,3,399,0,409,-2,427,0,445,7,464,19,462,22,446,13,433,8,418,8,411,10,404,16,400,22,399,30,401,35,431,40,442,43,459,51,468,59,472,68,472,74],[454,76,456,72,456,66,451,57,445,52,425,43,401,39,409,57,415,65,424,71,439,78,447,79]],[[566,82,558,83,545,76,529,61,511,39,527,83,488,78,489,75,500,76,503,75,505,70,481,0,498,0,503,17,513,36,531,57,543,68,550,69,552,63,557,61,564,62,569,72,569,79]],[[685,134,670,131,658,127,645,120,637,112,629,99,625,89,623,77,622,61,625,46,630,30,637,19,647,10,654,5,666,0,679,-2,695,-2,715,1,730,10,742,24,750,42,730,46,727,36,720,26,711,19,701,15,685,13,675,15,667,18,659,23,653,29,648,37,645,47,643,59,643,73,645,86,649,95,654,104,666,113,678,117,694,118,706,116,715,111,722,103,728,91,748,95,739,113,726,125,708,132]],[[808,98,797,96,787,92,779,87,773,81,769,73,765,63,764,51,764,39,769,21,773,15,780,8,786,4,796,0,808,-2,818,-2,828,-1,837,2,846,8,852,14,858,23,860,30,862,54,858,73,851,82,844,88,828,96],[810,83,823,82,830,78,836,73,841,62,843,53,842,37,837,24,828,15,816,12,804,13,796,17,789,24,785,31,783,40,783,56,787,69,796,79,803,82]],[[875,56,875,39,930,39,930,56]],[[950,132,950,0,1017,0,1036,4,1044,8,1053,18,1057,25,1059,34,1059,45,1054,55,1046,64,1034,70,1045,79,1049,85,1052,92,1052,104,1045,117,1035,126,1018,131],[970,60,1009,60,1021,59,1028,56,1034,51,1038,43,1038,35,1035,26,1028,20,1017,17,970,16],[970,115,1006,115,1019,114,1023,112,1029,107,1032,100,1032,92,1029,85,1024,80,1015,77,970,77]],[[1114,97,1104,94,1096,90,1089,85,1083,77,1079,68,1076,56,1076,42,1077,32,1080,24,1086,14,1093,7,1100,3,1118,-2,1139,-1,1152,3,1160,8,1168,18,1172,29,1153,31,1148,22,1140,15,1132,12,1120,12,1111,15,1102,23,1097,32,1095,43,1173,43,1171,64,1164,80,1156,88,1150,92,1143,95,1133,98],[1096,59,1100,70,1108,78,1118,83,1129,83,1140,80,1147,74,1150,69,1153,58,1097,57]],[[1193,96,1193,0,1212,0,1212,95]],[[1193,132,1193,112,1212,112,1212,131]],[[1311,92,1302,96,1295,98,1280,98,1268,94,1255,84,1255,96,1238,95,1238,0,1257,0,1257,57,1258,66,1261,72,1265,77,1272,81,1280,83,1289,82,1295,80,1300,76,1303,71,1305,61,1305,0,1323,0,1323,73,1319,84]],[[1435,96,1418,96,1417,86,1409,93,1398,97,1392,98,1376,97,1362,91,1351,79,1344,62,1342,43,1346,27,1355,13,1365,5,1373,1,1384,0,1401,1,1416,10,1416,-4,1414,-11,1406,-20,1400,-23,1392,-24,1377,-23,1372,-21,1367,-17,1364,-9,1346,-7,1346,-13,1349,-22,1352,-26,1360,-33,1367,-36,1378,-38,1401,-38,1418,-31,1426,-25,1430,-20,1433,-11,1435,2],[1386,83,1398,82,1409,75,1415,66,1418,52,1416,36,1411,25,1403,17,1393,14,1381,15,1369,23,1364,31,1362,43,1362,61,1367,72,1376,80]]]
export function coCloud(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-49-0')
 if(!src||src.geometry.attributes.position.count!==818243||src.geometry.index.count!==1643799||src.geometry.groups.length||Array.isArray(src.material))return
 const a=src.geometry.attributes.position,feet=[]
 for(let j=745911;j<=746342;j++){
  if(Math.abs(a.getY(j)-.19)<.002&&checkIn.some(([x,z,d])=>Math.abs(Math.hypot(a.getX(j)-x,a.getZ(j)-z)-d*.5)<.006))feet.push(j)
 }
 if(feet.length!==280||!separateGrid(src,light))return
 for(const i of feet)a.setY(i,-.009-src.position.y)
 a.needsUpdate=true
 const P=[],C=[],J=[],U=[]
 const V=(...p)=>new T.Vector3(...p)
 function face(t,c,u){
  const i=P.length/3
  for(let j=0;j<t.length;j++){
   const q=t[j]
   P.push(q.x,q.y,q.z);C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
   U.push(...(u?u[j]:[-1,0]))
  }
  J.push(i,i+1,i+2)
  if(t.length===4)J.push(i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,c){
  const front=[],back=[]
  for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   front.push(V(x+w*.5*i,y+.5*j*h,z+d*.5))
   back.push(V(x+w*.5*i,y+.5*j*h,z-d*.5))
  }
  face(front,c);face(back,c)
  for(let i=0;i<4;i++)face([front[i],front[(i+1)%4],back[(i+1)%4],back[i]],c)
 }
 function pipe(s,t,r,c,n=7){
  const d=t.clone().sub(s).normalize(),a=V(0,1,0)
  if(Math.abs(d.y)>.94)a.set(1,0,0)
  a.cross(d).normalize()
  const b=d.clone().cross(a)
  let p,q
  for(let j=0;j<=n;j++){
   const angle=j*Math.PI*2/n
   const o=a.clone().multiplyScalar(r*Math.cos(angle)).addScaledVector(b,r*Math.sin(angle))
   const e=s.clone().add(o),f=t.clone().add(o)
   if(j){face([p,q,f,e],c);face([s,p,e],c);face([t,q,f],c)}
   p=e;q=f
  }
 }
 // 西端の小円弧。GMLの折線に沿わせる。西側からの右手は+Z。
 const rib=[[5.3044,-13.3505],[5.1547,-13.3395],[5.013,-13.2891],[4.8867,-13.209],[4.7816,-13.1015],[4.7049,-12.9721],[4.6582,-12.8306],[4.6414,-12.6814],[4.656,-12.5311],[4.699,-12.3885],[4.7713,-12.2568],[4.8721,-12.1449],[4.994,-12.0583],[5.1313,-11.9969],[5.2752,-11.9541]]
 const at=(i,y,w)=>V(rib[i][0]+(rib[i][0]-5.334)*w,y,rib[i][1]+(rib[i][1]+12.66)*w)
 for(let i=0;i<14;i++){
  for(const h of [2.518,2.751])face([at(i,h-.007,.007),at(i+1,h-.007,.007),at(i+1,h+.007,.007),at(i,h+.007,.007)],0x8e9495)
 }
 // 4K散策15秒。入口西側から南側へ凹凸をまたぐ鏡面切文字と突出する円形。
 const curve=[...rib.slice(10),[5.4205,-11.919],[5.5636,-11.874],[5.6906,-11.7939],[5.7768,-11.6711],[5.798,-11.523],[5.7709,-11.3749],[5.7096,-11.2377],[5.6366,-11.1072],[5.5745,-10.9701],[5.5468,-10.8231],[5.5687,-10.675],[5.6308,-10.5379]]
 const atSign=(s,y,w)=>{
  const t=(s+.129)/.15,i=Math.max(0,Math.min(curve.length-2,Math.floor(t)))
  const [x,z]=curve[i],[x1,z1]=curve[i+1]
  const dx=x1-x,dz=z1-z,len=Math.hypot(dx,dz)
  return V(x+dx*(t-i)-dz*w/len,y,z+dz*(t-i)+dx*w/len)
 }
 const colFace=(points,c,k)=>face(points,c,points.map(()=>[k,0]))
 for(const glyph of contours){
  const paths=glyph.map(q=>{
   const v=[]
   for(let j=0;j<q.length;j+=2)v.push(new T.Vector2(q[j]*.001,q[j+1]*.001))
   return v
  })
  const idx=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))
  const pts=paths.flat(),s=(Math.min(...pts.map(q=>q.x))+Math.max(...pts.map(q=>q.x)))*.5
  const u=atSign(s,.0,.024)
  const v=atSign(s+.044,0,.024).sub(atSign(s-.044,0,.024)).normalize()
  const N=V(-v.z,0,v.x)
  // 各字は平板。裏面から庇外周へは別の支持軸。
  const letter=(p,w)=>u.clone().addScaledVector(v,p.x-s).add(V(0,2.584+p.y,0)).addScaledVector(N,w)
  for(const t of idx){
   colFace(t.map(i=>letter(pts[i],.008)),0x8f9396,1)
   face(t.map(i=>letter(pts[i],0)),0x50535a)
  }
  for(const loop of paths)for(let i=0;i<loop.length;i++){
   const p=loop[i],q=loop[(i+1)%loop.length]
   face([letter(p,0),letter(q,0),letter(q,.008),letter(p,.008)],0x595c60)
  }
  const m=paths[0][0].clone().lerp(new T.Vector2(s,.057),.07)
  pipe(letter(m,-.044),letter(m,.001),.0027,0x505154,5)
 }
 const center=atSign(1.562,2.678,.022),axis=atSign(1.594,0,.022).sub(atSign(1.53,0,.022)).normalize(),normal=V(-axis.z,0,axis.x)
 const logo=(q,h)=>center.clone().addScaledVector(axis,.076*Math.cos(q)).add(V(0,.076*Math.sin(q),0)).addScaledVector(normal,h)
 const mark=q=>[3+.45*Math.cos(q),.5+.45*Math.sin(q)]
 for(let j=0;j<30;j++){
  const t=j*Math.PI/15,u=t+Math.PI/15
  face([center.clone().addScaledVector(normal,.009),logo(t,.009),logo(u,.009)],0xffffff,[[3,.5],mark(t),mark(u)])
  face([logo(t,-.018),logo(t,.009),logo(u,.009),logo(u,-.018)],0x505254)
 }
 // 受付の台。現地写真、読売新聞6:31、点群のX6.75〜8.18・Z−12.68の側壁。
 const frame=0x999e9e,off=0xd2d2cb
 box(7.467,.492,-12.961,1.544,.978,.586,off)
 box(7.467,.052,-12.957,1.579,.089,.63,frame)
 box(7.467,1.003,-12.965,1.608,.066,.659,0xb0b5b3)
 for(const x of [6.73,7.53,8.197])box(x,.496,-12.662,.012,.845,.018,frame)
 box(6.788,1.131,-13.068,.118,.232,.283,0x575d63)
 box(6.741,1.146,-13.068,.032,.162,.232,0x262932)
 // 白い基部と黒い半球を二つに分ける。黒は光源にしない。
 for(const [x,z] of [[6.318,-10.985],[8.412,-11.732]]){
  pipe(V(x,2.52,z),V(x,2.443,z),.063,0xb1b1aa,14)
  pipe(V(x,2.449,z),V(x,2.432,z),.047,0x797b7c,12)
  const cap=(j,k)=>{
   const a=j*Math.PI/6,b=k*Math.PI/8
   return V(x+.037*Math.cos(a)*Math.cos(b),2.433-.041*Math.sin(b),z+.037*Math.sin(a)*Math.cos(b))
  }
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
   const set=[cap(j,k),cap(j+1,k),cap(j+1,k+1)]
   if(k<3)set.push(cap(j,k+1))
   face(set,0x1c1d1f)
  }
 }
 // 夜実景4に見える庇下面の点光。実測照度や回路構成は不明。
 for(const [x,z] of [[5.446,-12.354],[5.988,-12.812],[6.64,-12.13],[6.817,-11.442],[7.786,-12.426],[8.285,-11.971],[9.29,-12.512],[10.188,-11.867]]){
  pipe(V(x,2.518,z),V(x,2.497,z),.043,0x696966,10)
  const pt=i=>V(x+.034*Math.cos(i*Math.PI/5),2.495,z+.034*Math.sin(i*Math.PI/5))
  for(let j=0;j<10;j++)colFace([V(x,2.495,z),pt(j),pt(j+1)],0x85847b,4)
 }
 // 階段各段の両脇をたどる曲線の手摺。足元は各踏面から立ち上げる。
 for(const side of [0,3]){
  const rail=steps.map(q=>V(q[side],q[side+1]+.826,q[side+2]))
  for(let i=0;i<rail.length;i++){
   const n=rail[i]
   if(i%2===0||i===rail.length-1)pipe(n.clone().add(V(0,-.86,0)),n,.018,0xbfc4c4,6)
   if(i)pipe(rail[i-1],n,.024,0xc2c8c9)
  }
 }
 // dQMD55REkkk 15秒・24秒。下端の折返しを元の庇の輪郭から内側へ取る。
 // 3-49-0 面455305〜455768 の下端を一周する頂点番号差＋1。
 const rim=[747431]
 for(const n of '333332333333333335333333533333335333333533333333333333333333533333334253333340733333333425333334332333334073334253333333343332333333333333333342333340733353333333433263332623333343332632333333333333433333333233333333335333353333333')rim.push(rim[rim.length-1]+1-Number(n))
 const first=P.length/3
 for(let j=0;j<rim.length;j++){
  const i=rim[j],l=rim[(j+231)%232],r=rim[(j+1)%232]
  const x=a.getX(i),z=a.getZ(i),dx=a.getX(r)-a.getX(l),dz=a.getZ(r)-a.getZ(l)
  const f=.046/Math.hypot(dx,dz)
  P.push(x,2.505,z,x-dz*f,2.505,z+dx*f,x-dz*f,2.51,z+dx*f)
  C.push(.184,.18,.175,.15,.148,.142,.098,.096,.092)
  U.push(-1,0,-1,0,-1,0)
  const k=first+j*3,t=first+((j+1)%232)*3
  J.push(k,t,t+1,k,t+1,k+1,k+1,t+1,t+2,k+1,t+2,k+2)
 }
 const g=new T.BufferGeometry()
 for(const [name,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,n))
 g.setIndex(J)
 const m=light.material(0,null,[1,1,1],true)
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 m.fragmentShader=m.fragmentShader.replace(end,`
  float shadeTime=max(night,after);
  if(U.x>.5&&U.x<1.5){
   vec3 ray=reflect(-view,n);
   vec2 st=ray.xz*vec2(1.7,2.1)+ray.yy*.93;
   float soft=1.-smoothstep(2.6,7.8,dist);
   float foliage=texture2D(grain,st*.46).r;
   float shine=smoothstep(.36,.70,foliage+.32*ray.y);
   vec3 mirror=mix(vec3(.135,.144,.14),vec3(.94,.962,.98),shine);
   result=mix(vec3(.258,.26,.269),mirror,soft*.87+.06)*(1.-.34*shadeTime);
  }else if(U.x>2.45&&U.x<3.55){
   vec2 d=U-vec2(3.,.5);
   vec3 c=mix(vec3(.13,.33,.65),vec3(.75,.14,.43),smoothstep(-.16,.31,d.x));
   c=mix(c,vec3(.06,.69,.66),1.-smoothstep(.19,.49,length(d+vec2(-.07,.19))));
   c=mix(c,vec3(.90,.84,.32),1.-smoothstep(.0,.29,length(d-vec2(.41,-.05))));
   result=c*(1.-.33*shadeTime);
  }else if(U.x>3.8){
   result=mix(vec3(.372,.367,.361),vec3(1.92,1.89,1.82),shadeTime);
  }else {
   float desk=1.-smoothstep(8.45,15.,P.x);
   vec3 local=vec3(.24,.221,.216)+vec3(.578,.567,.554)*desk;
   result=mix(result,base*local*(.8+.25*max(0.,n.y)),shadeTime);
  }
 `+end)
 const out=new T.Mesh(g,m);out.name='添付 雲の下の受付と手摺';out.userData.group=49;meshes.push(out)
}
