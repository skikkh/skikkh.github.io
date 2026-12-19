import {attachDetail} from './detail-assets.js'
// カタール館 長辺の膜と木箱。原版の面とUVを一度だけ使い、既存の投光と重ねない。
import * as T from './lib/three.module.min.js'
const spans=[[263,267],[349,351],[357,361],[363,365],[367,371],[373,375],[377,379],[381,383],[415,417],[423,497],[509,510],[511,512],[513,514],[515,517],[518,523],[1337,1347],[1357,1367],[1381,1384],[1385,1386],[1390,1392],[1396,1398],[1403,1413],[1421,1423],[1518,1523],[1530,1541],[1549,1551],[1558,1563],[1570,1581],[1589,1591],[1598,1603],[1610,1621],[1629,1631],[1754,1755],[1759,1763],[1765,1768],[1773,1781],[1789,1791],[1835,1837],[1841,1842],[1843,1845],[1849,1852],[1857,1865],[1873,1875],[1975,1985],[1999,2003],[2005,2007],[2011,2025],[2037,2043],[2055,2063],[2069,2073],[2075,2081],[2129,2147],[2151,2152],[2154,2159],[2181,2187],[2199,2207],[2213,2215],[2217,2219],[2239,2245],[2257,2265],[2271,2273],[2275,2277],[2287,2293],[2315,2321],[2325,2327],[2329,2331],[2333,2335],[2343,2357],[2358,2364],[2375,2376],[2386,2389],[2391,2393],[2397,2399],[2401,2405],[2413,2417],[2425,2431],[2504,2507],[2508,2512],[2513,2514],[2548,2564],[2565,2570],[2591,2594],[2595,2599],[2600,2609],[2673,2697],[2717,2720],[2721,2726],[2779,2782],[2783,2787],[2788,2789],[2809,2812],[2813,2818],[2827,2830],[2831,2835],[2836,2837],[2847,2850],[2851,2856],[2875,2878],[2879,2883],[2884,2885],[2895,2898],[2899,2904],[2923,2952],[2953,2957],[2958,2959],[2979,2982],[2983,2988],[3024,3036],[3073,3100],[3200,3214],[3218,3230],[3298,3313],[3316,3324],[3345,3384],[3470,3560],[3634,3715],[3792,3830],[3872,3915],[3951,3988],[4033,4078],[4118,4160],[4206,4291],[4494,4495],[4548,4554],[4558,4564],[4580,4592],[4596,4607],[4618,4624],[4641,4646],[4649,4665],[4676,4690],[4698,4705],[4722,4739],[4755,4757],[4759,4762],[4768,4787],[4811,4824],[4830,4834],[4838,4842],[4846,4850],[4852,4861],[4872,4889],[4906,4908],[4910,4933],[4953,4955],[4962,4979],[5009,5026],[5028,5030],[5032,5040],[5041,5053],[5070,5076],[5082,5095],[5128,5157],[5170,5176],[5178,5185],[5187,5194],[5201,5212],[5223,5232],[5247,5259],[5277,5291],[5297,5308],[5319,5326],[5329,5334],[5335,5337],[5349,5350],[5372,5373],[5399,5402],[5404,5405],[5408,5409],[5422,5426],[5442,5443],[5444,5450],[5470,5471],[5474,5498],[5499,5520],[5559,5588],[5614,5617],[5651,5681],[5684,5692],[5701,5729],[5742,5749],[5780,5821],[5830,5857],[5869,5875],[5897,5908],[5911,5921],[5924,5929],[5933,5934],[5940,5953],[5970,5983],[5998,6005],[6028,6034],[6040,6049],[6050,6083],[6087,6094],[6121,6132],[6164,6184],[6191,6195],[6196,6200],[6206,6222],[6235,6259],[6278,6281],[6287,6288],[6312,6315],[6343,6359],[6365,6374],[6394,6400],[6402,6408],[6479,6525],[6571,6573],[6594,6639],[6641,6654],[6655,6668]]
const label='第18便063 カタール館 長辺の膜と木箱'
const coating=`

  // アーチの柱脚。照明設計LPAの竣工写真、会場3-47-0の脚の芯を基準とする。
  if(power>.0001){
    vec2 q=P.xz-vec2(253.43788,62.68449);
    float d=dot(q,vec2(.9324023,.3614221));
    float u=dot(q,vec2(.3614221,-.9324023));
    float foot=abs(fract((d-1.555)/3.641+.5)-.5)*3.641;
    float beam=exp(-foot*foot/(.039+.046*P.y*P.y));
    float side=smoothstep(6.31,7.4,u);
    float nearBase=exp(-.475*P.y);
    vec3 amber=vec3(1.,.813,.581);
    vec3 wash=amber*beam*(.038+1.93*nearBase*nearBase);
    vec3 timber=amber*(.06+.69*exp(-2.18*P.y))*(.24+.86*base.r);
    float inset=smoothstep(.228,.45,base.b)*smoothstep(.21,.46,base.g);
    timber=mix(timber,vec3(.84,.904,.94)*(.273+.557*base),inset);
    vec3 facade=mix(timber,result*(.459+.32*smoothstep(2.,11.,P.y))+wash+amber*(.046+.054*exp(-.49*P.y)),side);
    float bounds=smoothstep(-20.5,-16.7,d)*(1.-smoothstep(20.,24.8,d))*smoothstep(5.81,6.04,u);
    result=mix(result,facade,power*bounds);
  }

`
export function dhowBasin(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-47-0')
 if(!src||src.getObjectByName(label))return
 const {index,attributes:{position:p,uv}}=src.geometry,tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex||!p.array||index.count<spans[spans.length-1][1]*3)return
 const I=index.array,ids=new Map(),pos=[],U=[],J=[]
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j++){
  const i=I[j]
  if(!ids.has(i)){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(!(x>221.59&&x<284.11&&z>46.33&&z<83.05&&y>-.07&&y<14.34))return
   ids.set(i,pos.length/3);pos.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
  }
  J.push(ids.get(i))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const mat=light.material(0,tex)
 const end='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(end))return
 mat.fragmentShader=mat.fragmentShader.replace(end,coating+end)
 const m=new T.Mesh(g,mat);m.name=label
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;attachDetail(src,m);attachDetail(src,basin(light))
}

// 点群の低い路面と膜の間。判別できた側だけに絞る。水際の厚さは見付けの近似。
function basin(light){
 const pos=[],rgb=[],uv=[],idx=[]
 const point=(d,u,y)=>[253.43788+.9324023*d+.3614221*u,y,62.68449+.3614221*d-.9324023*u]
 function quad(a,b,c,d,tone){
  const i=pos.length/3
  for(const v of [a,b,c,d]){pos.push(...point(...v));rgb.push(...tone);uv.push(v[0],v[1])}
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const rim=[.174,.175,.171],iron=[.089,.096,.098],liquid=[.012,.021,.024]
 function edge(A,B,w,y,shade,baseY=-.02){
  const [a,b]=A,[c,d]=B,t=w*.5/Math.hypot(c-a,d-b),p=t*(d-b),q=t*(a-c)
  const top=[[a-p,b-q,y],[a+p,b+q,y],[c+p,d+q,y],[c-p,d-q,y]]
  quad(...top,shade)
  for(let j=0;j<4;j++){
   const h=top[j],r=top[(j+1)%4]
   quad(h,r,[r[0],r[1],baseY],[h[0],h[1],baseY],shade)
  }
 }
 const at=(d,f)=>[d,f?11.14+.067*d:8.66+.0487*d]
 const A=at(-18.4,0),B=at(-18.4,1),C=at(22.63,1),D=at(22.63,0)
 quad(...[A,B,C,D].map(x=>[...x,.027]),liquid)
 edge(A,D,.053,.073,rim);edge(B,C,.062,.075,rim)
 // 一辺だけ。水盤が続く端の外側には仮の縁を立てない。
 for(let j=-5;j<=5;j++){
  const d=1.555+3.641*j,u=9.68+.0487*d
  edge([d-.284,u],[d+.284,u],.507,.069,iron)
  // 隈研吾建築都市設計事務所 図4・5・7。白い脚の正面にある黒い立ち上がり。
  edge([d-.073,u+.226],[d+.073,u+.226],.043,.171,iron,.069)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  if(col.r<.03){
   float d=U.x;
   float du=dot(view.xz,vec2(.3614221,-.9324023));
   float dv=dot(view.xz,vec2(.9324023,.3614221));
   // 水面の両側から見た反射。柱列より奥へ投影される延長上の虚像を除く。
   float denom=du-.0487*dv;
   float t=(U.y-9.68-.0487*d)/(denom<0.?min(-.001,denom):max(.001,denom));
   float height=max(.0,t*abs(view.y));
   float depth=d-t*dv;
   float foot=abs(fract((depth-1.555)/3.641+.5)-.5)*3.641;
   float blob=texture2D(grain,U*vec2(.81,2.68)).r-.5;
   // 脚元は細く光が集まり、水面から遠いアーチほど輪郭が崩れる。
   float spread17=smoothstep(.02,1.62,height);
   float low=foot+(.018+.079*spread17)*blob-height*.18;
   float reflected=(1.-smoothstep(.135-.05*spread17,.177+.106*spread17,low))*smoothstep(-.03,.12,t)*(1.-smoothstep(18.46,19.2,abs(depth-1.555)));
   vec3 surface=mix(vec3(.048,.084,.102),vec3(.019,.023,.024),power);
   vec3 glow=mix(vec3(.266,.276,.269),(vec3(.638,.496,.346)+vec3(.39,.317,.226)*exp(-height*5.))*exp(-height*.68),power);
   // 背面の発光面5枚。3-47-0のu=6.04、下端0.19、上端2.52。映像は載せない。
   float tPanel=(U.y-6.04)/max(.08,du);
   float dp=d-tPanel*dv+.08*blob;
   float hPanel=tPanel*abs(view.y)+.064*blob;
   float within=abs(fract((dp-3.415)/7.277+.5)-.5)*7.277;
   float screen=(1.-smoothstep(1.07,1.23,within))*smoothstep(.1,.28,hPanel)*(1.-smoothstep(2.33,2.54,hPanel));
   screen*=smoothstep(-12.49,-12.25,dp)*(1.-smoothstep(19.06,19.29,dp))*smoothstep(.08,.21,du);
   vec3 panel=vec3(.234,.283,.292)*screen*(1.-reflected)*(.22+.78*power);
   result=surface+(glow*reflected+panel)*(.87+.33*blob)*(1.-smoothstep(16.,31.,dist));
  }
  if(any(isnan(result))`)
 const water=new T.Mesh(g,mat);water.name='第18便063 木箱脇の水盤・支柱の根元'
 return water
}

// 水盤の通過だけを除外。長辺の通路、両端にある渡り部は維持する。
export function dhowBasinBlocked(x,z){
 if(x<237||x>281||z<42||z>65)return false
 const dx=x-253.43788,dz=z-62.68449
 const u=.3614221*dx-.9324023*dz,d=.9324023*dx+.3614221*dz
 return d>=-18.49&&d<=22.72&&u>8.526+.0487*d&&u<11.28+.067*d
}
