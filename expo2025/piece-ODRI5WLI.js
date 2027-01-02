import{buildVenueNormals}from"./piece-42O5ET72.js";var at=`
vec2 at60(vec3 p){vec2 q=p.xz-vec2(221.682404,157.840469);return vec2(dot(q,vec2(.666623,.745395)),dot(q,vec2(-.745395,.666623)));}
float line60(float x,float half_,float w){return (1.-smoothstep(half_-.5*w,half_+.5*w+1e-4,abs(x)))*min(1.,2.*half_/max(w,1e-4)+.35);}
float seam60(float x,float w){
  float a=min(min(abs(x+15.1),abs(x+10.2)),min(abs(x+3.7),min(abs(x-6.4),abs(x-11.2))));
  return line60(a,.012,w);
}
// 桟の間から空が見える割合。桟の下端の面から、見上げる向きに桟の高さぶん進めて、桟をまたいだら塞がる。
float gap60(float x,float slope,float s,float half_,float w){
  float run=abs(slope)*.18,open=max(0.,1.-(2.*half_+run)/s);
  float c=fract((x+(slope>0.?0.:slope*.18)-half_)/s)*s;
  float hit=smoothstep(-.5*w,.5*w,c)*(1.-smoothstep(-.5*w,.5*w,c-(s-2.*half_-run)));
  return mix(hit,open,smoothstep(.25*s,.8*s,w))*step(.001,open);
}
// 屋根の淡い板の範囲。空中写真を館の向きに起こして読んだ。
float v60(float d){return d-4.5;}
float in60(vec2 k,vec4 r){return step(r.x,k.x)*step(k.x,r.y)*step(r.z,k.y)*step(k.y,r.w);}
float pale60(vec2 k){return max(max(in60(k,vec4(-13.4,1.,4.5,21.7)),in60(k,vec4(2.,13.4,4.5,16.6))),max(in60(k,vec4(-18.,18.,.3,4.)),max(in60(k,vec4(-18.,-14.2,18.4,28.)),in60(k,vec4(-12.8,-2.,21.7,26.2)))));}
vec3 skin60(vec3 P,vec3 n,vec2 U,float dist){
  vec2 k=at60(P);float u=k.x,d=k.y,f=d+.075*u,w=clamp(dist*.0014,.002,.4);
  // 切り文字。正面と、リング側の2か所。
  if(P.y>8.75&&P.y<11.72&&(u>16.5&&u<22.7&&f>32.92&&f<33.08||d>1.7&&d<8.&&u-.1643*d>20.80&&u-.1643*d<21.05))return vec3(.93,.945,.955);
  if(U.x>10.){
    float turn=P.y*13.+atan(n.z,n.x)*.6366;
    float fade=1.-smoothstep(.16,.5,13.*w);
    float rib=mix(.90,.66+.40*abs(sin(3.14159*turn)),fade);
    return vec3(.580,.60,.581)*(.86+.26*U.y)*rib;
  }
  // 正面の右の窓のガラス。映り込みと奥の灯りは portugal-front.js の式が足す。
  if(u>4.9&&u<10.22&&abs(f-31.355)<.05&&P.y>.32&&P.y<3.17)return vec3(.055,.07,.08);
  if(P.y>11.5){
    if(n.y>.7){
      // 屋根の上。淡い板の範囲は3m間隔の桟、ほかは約1m間隔の細い格子。
      float grid=max(line60((fract(u/3.+.5)-.5)*3.,.05,w),line60((fract((v60(d))/3.+.5)-.5)*3.,.05,w));
      float bar=max(line60((fract(u+.5)-.5),.04,w),line60((fract(d/3.+.5)-.5)*3.,.06,w));
      float wide=max(line60(u+7.6,.28,w),line60(u-1.5,.35,w));
      vec3 mesh60=mix(vec3(.53,.54,.545),vec3(.60,.61,.615),bar);
      vec3 pane=mix(vec3(.645,.648,.648),vec3(.565,.57,.57),max(grid*.8,wide*.7));
      // 西の端の、設備の並ぶ一段低い溝。
      if(in60(k,vec4(-17.6,-14.5,4.2,18.2))>.5)return vec3(.47,.465,.445)*(.85+.22*step(.42,fract(d/2.3)));
      return mix(mesh60,pane,pale60(k));
    }
    if(n.y>-.7&&P.y>11.9)return vec3(.633,.635,.595)*(1.-.30*line60((fract((u+d)/.10)-.5)*.10,.018,w)*(1.-smoothstep(.04,.1,w)));
    if(n.y<-.7)return vec3(.115,.125,.135);
  }
  if(P.y<.12&&n.y>.7)return vec3(.353,.370,.384);
  if(n.y>.7)return vec3(.443,.435,.407)*(1.-.38*line60((fract(u/.145)-.5)*.145,.004,w));
  if(n.y<-.7)return vec3(.633,.625,.586);
  // 柱は綱の内側の角材で、空を背にして暗く見える。
  if(P.y>7.6)return vec3(.348,.35,.334);
  bool front=f>30.8&&u<16.5;
  vec3 wall=vec3(.554,.59,.595)*(1.+.012*sin(P.y*3.1+u*1.7)*sin(u*.63-d*.41));
  wall*=1.-.24*(front?seam60(u,w):line60((fract((abs(n.x)>abs(n.z)?d:u)/6.5)-.5)*6.5,.012,w));
  return wall*(1.-.16*exp(-9.*max(0.,P.y)));
}
// コロンビア館。乳白の半透明の板でできた箱の積み重ね。33-3、32-3。段の高さ0.95mは夜の式と同じ。
vec3 skin61(vec3 P,vec3 n,float dist){
  vec2 q=P.xz-vec2(178.717804,153.810165);
  float u=dot(q,vec2(.667382,.744715)),d=dot(q,vec2(-.744715,.667382)),w=clamp(dist*.0014,.002,.3);
  if(P.y<.12&&n.y>.7)return vec3(.353,.370,.384);
  if(n.y>.7)return vec3(.72,.745,.755);
  if(d<-.2||abs(u)>10.4)return vec3(.781,.765,.714)*(1.-.18*line60((fract((abs(n.x*.667382+n.z*.744715)>.7?d:u)/3.)-.5)*3.,.010,w))*(1.-.14*exp(-7.*max(0.,P.y)));
  if(P.y>8.86&&abs(d-1.193)<.06)return vec3(.70,.715,.73);
  float gate=min(abs(u+1.823),abs(u-5.463));
  if(gate<1.74&&P.y>.09&&P.y<3.6&&d<.06){
    float h=P.y-.077,frame=max(line60(h-2.80,.03,w),max(line60(abs(gate)-.03,.05,w),line60(gate-1.70,.05,w)));
    return mix(vec3(.07,.085,.095),vec3(.580,.57,.535),frame);
  }
  // 板の中ほどは奥の光を通して明るく、縁の折り返しは重なって濃い。
  float row=(P.y-.243)/.95,edge=abs(fract(row+.5)-.5)*.95;
  float id=fract(sin(floor(row)*17.13+floor(u*1.02+31.)*41.7)*4375.85);
  float glow=smoothstep(.02,.40,edge);
  vec3 milk=vec3(.85,.85,.845)*(.93+.09*glow+.045*id);
  milk*=1.-.30*line60(edge,.011,w);
  // 内側の胴縁が縦の薄い帯に透ける。
  milk*=1.-.05*smoothstep(.30,.45,abs(fract(u*2.04+d*2.04)-.5));
  return milk*(1.-.10*exp(-6.*max(0.,P.y)));
}
vec3 roof60(vec3 result,vec3 P,vec3 n,float power){
  if(P.y<11.5||n.y>-.7)return result;
  vec2 k=at60(P),v=at60(P+(P-cameraPosition))-k;
  float rise=max(P.y-cameraPosition.y,.05),dist=length(P-cameraPosition),w=clamp(dist*.0014,.003,.3)/max(.12,rise/dist);
  bool white=pale60(k)>.5;
  float s=white?1.95:1.5,open=gap60(k.x,v.x/rise,s,.04,w)*gap60(k.y,v.y/rise,white?1.95:2.25,.05,w);
  vec3 sky=(white?vec3(.80,.85,.90):vec3(.62,.72,.84))*mix(1.,.035,power);
  return mix(result,sky,open*.92);
}
`;var base="if(building==12.)base=ceramics(P,n,base,sampleGrit);";var end="  if(any(isnan(result))||any(isinf(result)))";function ropeHouse(mat){if(!mat?.defines?.FACADES||mat.fragmentShader.includes("skin60"))return;let s2=mat.fragmentShader;if(s2.split(base).length!==2||s2.split(end).length!==2||s2.split("void main(){").length!==2)throw Error("P20 外装の差し込み位置がありません");s2=s2.replace("void main(){",()=>at+"void main(){").replace(base,()=>base+"\n    if(mapped&&building==60.)base=skin60(P,n,U,dist);\n    if(mapped&&building==61.)base=skin61(P,n,dist);");mat.fragmentShader=s2.replace(end,()=>"  if(mapped&&building==60.)result=roof60(result,P,n,power);\n"+end)}function markRopes(mesh){const{index:{array:I},attributes:{position:p,uv,venue}}=mesh.geometry;let count=0;for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c2=I[i+2];if(a===b||venue.getX(a)!==60)continue;const xs=[p.getX(a),p.getX(b),p.getX(c2)],ys=[p.getY(a),p.getY(b),p.getY(c2)],zs=[p.getZ(a),p.getZ(b),p.getZ(c2)];const size=q=>Math.max(...q)-Math.min(...q);if(size(ys)<.5||Math.hypot(size(xs),size(zs))>.085)continue;const seed=Math.sin(Math.round(xs[0]*7)*12.9898+Math.round(zs[0]*7)*78.233)*43758.5453,v=seed-Math.floor(seed);for(const j of[a,b,c2])uv.setXY(j,10.5,v);count++}uv.needsUpdate=true;return count}function*innerRopes(step=.42){for(let row=0,d=22.6;d<30.6;d+=1.5,row++)for(let u=-17.2+row%2*step/2,i=0;u<21.8;u+=step,i++){const r=Math.sin((i+1)*12.9898+(row+1)*78.233)*43758.5453,h=r-Math.floor(r);if(h<.12||d+.075*u>30.7||(u-7.4)**2+(d-28.8)**2<3.4)continue;yield[u+(h-.5)*.2,d+(h*7%1-.5)*.3,7.25+.55*Math.sin(u*.33+row*.7)+.5*h+(30-d)*.03,h]}}import*as T from"./lib/three.module.min.js";var ox=221.682404;var oz=157.840469;var c=.666623;var s=.745395;var replaced=[26003,3,26009,199,26289,6,26298,78,26394,1142,27612,65,27871,20,27895,312,28780,10];var lines=[-3103,1855,179,7193,1,-3102,2035,209,7197,0,-2905,2255,1574,7132,1,-2807,2041,263,7090,0,-2807,1839,287,7084,0,-2779,2415,1691,7089,0,-2630,1751,141,7018,0,-2629,2165,811,7028,0,-2540,2351,1734,7001,1,-2513,2621,1858,6998,1,-2441,1842,233,6953,0,-2255,1864,162,6886,1,-2250,2564,1499,6903,2,-2248,2042,181,6888,0,-2241,2338,1495,6893,1,-2040,2649,1306,6831,2,-1991,2156,111,6799,2,-1969,1738,246,6780,0,-1960,2330,1355,6793,1,-1689,1878,211,6683,0,-1678,2045,248,6684,0,-1668,2527,953,6694,1,-1421,2311,829,6600,1,-1353,1647,638,6558,0,-1345,2071,119,6566,1,-1336,2633,396,6578,2,-1267,1867,112,6533,0,-1176,1644,697,6494,0,-1155,2296,384,6504,1,-1153,2620,199,6512,2,-969,2620,118,6446,1,-968,1726,149,6422,1,-967,2458,130,6441,2,-964,2025,137,6429,1,-807,1950,119,6371,1,-790,2144,135,6370,0,-777,2630,117,6379,2,-775,1549,1907,6348,0,-773,2468,158,6373,2,-706,1739,131,6329,0,-606,1571,1063,6289,0,-600,2514,252,6312,2,-514,1832,191,6333,0,-508,2164,126,6270,0,-413,2527,905,6245,2,-225,1764,120,6228,0,-219,1993,120,6162,1,-196,1538,1202,6141,0,-194,2147,124,6157,2,-116,2474,159,6138,2,36,1756,118,6066,0,40,1962,127,6070,1,50,2136,116,6070,1,53,2376,611,6076,2,158,2534,1808,6043,2,241,1554,191,5989,0,248,2346,729,6007,1,448,2517,2093,5942,1,630,2528,2132,5878,1,707,1832,2916,5833,0,912,2443,1962,5783,2,913,1869,2769,5769,0,1009,2055,2035,5744,0,1204,1861,1922,5678,0,1292,2107,2172,5656,0,1302,2429,2065,5661,0,1692,2039,2154,5533,1,1700,2325,2006,5537,1,1782,1974,2325,5507,1,1797,1758,2410,5499,0,1887,2427,1874,5559,1,1969,2225,2037,5463,1,1973,1936,2321,5456,0,1976,1487,2848,5446,1,1982,1651,2761,5448,1,2154,1849,2337,5406,1,2169,2030,2094,5406,1,2170,1664,2791,5398,0,2210,1461,3201,5383,2,2321,1419,3059,5353,1,2352,2147,1855,5125,1,2362,1749,2562,5349,0,2558,1822,2129,5301,1,2650,1573,2538,5276,0,2661,2327,3365,5286,0,2750,1750,2112,5256,2,2864,1462,2492,5226,0,2943,1758,129,5213,1,2950,1923,113,5215,0,3041,1575,138,5188,1,3146,1925,137,5170,1,3251,2211,3253,5152,1,3340,1672,146,5122,1,3344,1460,211,5118,0,3346,1256,265,5115,0,3434,2131,124,5111,1,3441,1733,146,5104,1,3521,1569,127,5088,0,3640,1832,131,5070,1,3732,1470,1231,5049,0,3747,2221,121,5056,2,3831,1627,191,5033,0,3929,1286,126,5011,1,3934,1920,166,5019,1,3941,2217,257,5022,2,4026,1670,195,4999,1,4129,2131,124,4987,2,4129,1444,240,4977,0,4207,1730,119,4968,0,4245,1254,1117,4955,0,4299,2047,147,4956,1,4312,2232,177,4956,1,4313,1542,132,4949,0,4585,1618,113,4916,0,4598,2031,136,4918,1,4679,1452,241,4903,0,4762,1225,499,4890,0,4796,1848,184,4891,1,4799,2107,118,4894,1,4990,1146,220,4861,1,4999,1315,166,4861,0,5083,1745,155,4855,2,5090,2126,130,4857,1,5180,1232,446,4840,0,5186,1432,2971,4841,0,5284,1721,215,4835,0,5292,2020,119,4836,1,5385,1131,1556,4824,0,5477,1563,1514,4820,1,5485,1733,145,4820,1,5490,2120,143,4822,0,5493,1332,123,4817,0,5677,2016,135,4808,1,5677,1231,243,4803,0,5685,1728,1371,4806,1,5788,1558,2800,4797,2,5866,2112,161,4794,1,5875,1723,827,4791,0,5972,1530,2974,4783,0,5988,1007,2939,4778,1,6083,1236,2986,4774,0,6181,2016,135,4772,1,6184,1563,2513,4771,1,6204,1723,846,4771,2,6277,1339,2997,4767,0,6286,1011,3012,4766,1,6368,1542,2966,4765,1,6378,1914,862,4765,1,6380,1726,2625,4765,1,6491,1031,3016,4759,0,6578,1717,2416,4758,1,6579,1566,2771,4757,1,6584,2009,781,4758,1,6585,1378,2902,4757,2,6754,1350,2959,4751,0,6865,2031,1798,4749,1,6871,1138,2970,4746,0,6874,1703,2609,4747,2,6877,1541,2765,4747,1,6978,1332,2996,4743,0,7067,1815,2480,4492,1,7079,1659,2701,4744,1,7100,1012,3069,4744,1,7152,1447,2778,4745,0,7166,2021,2440,4745,2,7253,1816,2633,4745,1,7255,1639,2706,4745,1,7264,1030,2984,4746,1,7559,1351,2885,4748,0,7629,1161,3056,4749,1,7647,951,3097,4749,0,7667,1660,2637,4749,2,7675,1851,2630,4749,2,7740,1944,2523,4749,1,7844,1636,2705,4751,1,7844,1038,3113,4751,0,8079,1837,2559,4759,1,8144,1545,2655,4763,0,8156,1151,3009,4766,0,8173,848,3043,4768,2,8251,1945,2554,4768,1,8357,1336,2847,4775,0,8363,1030,3148,4777,0,8385,843,3133,4779,1,8545,1469,2746,4784,0,8546,1827,2443,4783,1,8644,1257,2939,4791,0,8676,926,3157,4793,1,8751,1854,2190,4794,1,8832,1146,3062,4802,0,8851,1473,2764,4802,1,8949,843,3071,4813,0,8984,1750,2745,4811,1,9047,1172,3056,4819,0,9147,1740,2880,4824,1,9149,1348,2810,4826,1,9153,1537,2290,4825,0,9262,823,3088,4838,1,9340,1347,2709,4841,0,9361,1059,2983,4844,1,9468,1831,2940,4849,2,9550,937,3088,4860,0,9640,1845,3036,4862,1,9643,1442,2393,4864,0,9644,725,3117,4868,1,9645,1231,2751,4866,0,9747,1046,2916,4875,1,9847,1753,2978,4879,1,9939,1150,3115,4892,0,9940,828,3158,4894,0,10055,1735,3072,4899,1,10143,1363,2578,4909,2,10252,824,3063,4922,1,10554,1684,137,4944,1,10558,690,564,4951,1,10667,993,123,4959,1,10751,689,566,4969,1,10755,1393,117,4965,1,10765,1201,2395,4967,1,10855,1580,148,4973,1,10942,1390,139,4983,1,10943,699,116,4988,0,10944,1094,3066,4985,0,10945,905,113,4987,0,11043,1582,114,4992,1,11136,802,118,5006,0,11153,1096,2924,5005,1,11267,1290,183,5015,2,11346,732,242,5027,1,11357,1585,146,5022,1,11386,1325,135,5026,2,11533,1119,161,5042,2,11542,1323,193,5042,2,11542,1688,117,5039,1,11549,1493,196,5041,2,11577,822,171,5049,1,11673,906,160,5058,2,11727,1498,149,5059,1,11731,1131,214,5063,2,11738,1693,118,5059,1,11741,684,149,5067,0,11926,816,198,5085,0,11954,1039,492,5086,2,12033,1489,122,5091,1,12039,585,109,5099,0,12056,1107,119,5096,2,12127,1202,138,5103,0,12169,916,250,5109,2,12254,997,139,5117,1,12259,719,141,5120,0,12431,1285,158,5133,1,12435,1123,174,5135,2,12453,890,204,5139,1,12463,1499,182,5135,2,12473,698,203,5142,2,12530,1590,115,5141,1,12620,919,236,5156,1,12630,699,289,5159,0,12730,1208,258,5166,1,12756,1385,211,4886,2,12823,591,116,5181,0,12843,778,229,5181,0,12858,1486,227,5177,2,13027,1103,164,5198,0,13033,1584,116,5195,1,13114,929,734,5209,2,13180,634,267,5218,2,13218,1500,724,5215,1,13221,783,285,5221,0,13225,1096,1821,5219,1,13528,880,133,5254,1,13540,1456,121,5250,1,13622,676,892,5265,0,13695,1067,289,5270,2,13718,1454,501,5270,1,13813,976,222,5284,1,13840,753,237,5288,1,13913,670,390,5297,0,13913,1454,122,5291,1,14026,1064,118,5306,1,14047,881,305,5310,2,14116,1339,2073,5313,1,14207,567,335,5329,0,14252,988,378,5331,2,14313,1354,935,5335,1,14314,1151,323,5337,2,14393,688,210,5349,2,14415,866,943,5350,0,14505,1437,188,5355,1,14513,479,111,5364,0,14524,1083,118,5360,2,14572,661,237,5369,1,14584,859,199,5369,0,14618,1251,182,5084,2,14700,442,167,5385,0,14713,1437,213,5378,1,14808,857,178,5393,1,15014,1063,183,5414,1,15018,1355,284,5412,1,15022,894,447,5416,1,15038,662,1245,5420,2,15040,461,525,5422,2,15191,370,116,5439,0,15206,1090,254,5435,2,15206,576,121,5439,0,15222,1250,157,5436,2,15238,859,161,5440,2,15302,1341,123,5444,1,15388,706,136,5458,2,15441,853,245,5463,2,15501,1254,475,5466,0,15505,1082,180,5468,2,15588,369,129,5483,1,15623,960,135,5482,2];var upperDrop=[13706,68,13797,57,13920,71,14145,137,14348,36,14553,974,15537,451,16028,41,24439,11];var upperCord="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";var radii=[.03,.038,.045];var counter=[[-.64,26.125],[-.327,26.116],[-.194,26.097],[-.116,26.044],[-.071,25.919],[.039,25.603],[.174,25.302],[.273,25.141],[.454,24.965],[.657,24.764]];var stand=[[.756,25.62],[1.219,26.505],[1.669,26.396],[1.196,25.507]];var posts=[[.729,30.91],[1.93,30.86],[.622,27.245],[1.926,27.677],[-.392,26.39]];function edge(x,y,a,b,r){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2<=r*r}function portugalFrontBlocked(x,z){if(x<194.6||x>210.6||z<170.2||z>191.2)return false;const u=(x-ox)*c+(z-oz)*s,d=-(x-ox)*s+(z-oz)*c;if(d<24.15||d>33.43||u<-3.76||u>16.03)return false;if(d>29.78){for(let j=0;j<lines.length;j+=5){if(lines[j+2]>1800||Math.abs(lines[j]*.001-u)>.23)continue;if((lines[j]*.001-u)**2+(30+lines[j+1]*.001-d)**2<(.169+radii[lines[j+4]])**2)return true}}if(u>2.35||u<-1.16)return false;for(const a of posts)if((u-a[0])**2+(d-a[1])**2<.303**2)return true;if(edge(u,d,posts[0],posts[1],.18)||edge(u,d,posts[2],posts[3],.18)||edge(u,d,posts[2],posts[4],.18))return true;if(d>28.44)return false;if(u>.54&&u<1.89&&d<26.71&&d>25.3){if(edge(u,d,[.976,25.564],[1.444,26.45],.29))return true;for(let i=0;i<4;i++)if(edge(u,d,stand[i],stand[(i+1)%4],.153))return true}if(d<26.38){for(let i=1;i<counter.length;i++)if(edge(u,d,counter[i-1],counter[i],.188))return true;return edge(u,d,[-.475,25.827],[.299,24.639],.418)}return false}function portugalFront(meshes,light){const base2=meshes.find(m2=>m2.userData.label==="3-56-0"),name="P20 窓口と吊り綱、テラスの展示";if(!base2||meshes.some(m2=>m2.name===name))return;const{index,attributes:{position,venue}}=base2.geometry,I=index.array;const H=base2.position.y,P=[],C=[],U=[],J=[];const start=I[26905*3];if(!venue||venue.getX(start)!==60||Math.abs(position.getX(start)-(ox+c*1.918-s*32.45))>.09)return;function vertex(p,rgb,f,v=0){P.push(ox+p[0]*c-p[2]*s,p[1]+H,oz+p[0]*s+p[2]*c);C.push(...rgb);U.push(f,v);return P.length/3-1}function panel(a,b,e,d,color,f,v=0){const i=vertex(a,color,f,v);vertex(b,color,f,v);vertex(e,color,f,v);vertex(d,color,f,v);J.push(i,i+1,i+2,i,i+2,i+3)}function prism(path,bot,top2,color,f,v=0){const a=path.map(([x,z])=>[x,bot,z]),b=path.map(([x,z])=>[x,top2,z]);let turn=0;for(let i=0;i<path.length;i++){const n=(i+1)%path.length;turn+=path[n][0]*path[i][1]-path[n][1]*path[i][0]}if(turn<0){a.reverse();b.reverse()}const lo=a.map(p=>vertex(p,color,f,v)),hi=b.map(p=>vertex(p,color,f,v));for(let i=1;i+1<a.length;i++)J.push(hi[0],hi[i],hi[i+1],lo[0],lo[i+1],lo[i]);for(let i=0;i<a.length;i++){const n=(i+1)%a.length;panel(a[i],a[n],b[n],b[i],color,f,v)}}function bar(a,b,r,bot,top2,col,f){const k=r/Math.hypot(a[0]-b[0],a[1]-b[1]),x=(b[1]-a[1])*k,z=(a[0]-b[0])*k;prism([[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]],bot,top2,col,f)}function round(x,z,r,bot,top2,n,col,f){const k=2*Math.PI/n;prism(Array.from({length:n},(_,j)=>[x+Math.cos(k*j)*r,z+Math.sin(k*j)*r]),bot,top2,col,f)}const silver=[.39,.434,.475],black=[.017,.019,.026],cream=[.573,.529,.472],oak=[.415,.287,.197];const wood=[[.79,.956],[.497,.714],[.194,.42]];function trim(width){return counter.map(([x,z],i)=>{const a=counter[Math.max(i-1,0)],b=counter[Math.min(i+1,counter.length-1)];const k=width/Math.hypot(b[0]-a[0],b[1]-a[1]);return[x+(a[1]-b[1])*k,z+(b[0]-a[0])*k]})}function lip(back,face,y,h,col,f){const a=trim(back),b=trim(face);if(back<-.2){const[x,z]=a[0],[X,Z]=a[5],r=z-Z;for(let k=1;k<5;k++){const u=k*.2;a[k]=[x+(X-x)*u,z-r*u*u*u]}}const at2=([x,z],v)=>[x,v,z];for(let i=1;i<a.length;i++){const l=a[i-1],r=a[i],L=b[i-1],R=b[i];panel(at2(l,y),at2(r,y),at2(R,y),at2(L,y),col,f);panel(at2(L,h),at2(R,h),at2(r,h),at2(l,h),col,f);panel(at2(L,y),at2(R,y),at2(R,h),at2(L,h),col,f);panel(at2(r,y),at2(l,y),at2(l,h),at2(r,h),col,f);if(i===1)panel(at2(l,y),at2(L,y),at2(L,h),at2(l,h),col,f);if(i===a.length-1)panel(at2(R,y),at2(r,y),at2(r,h),at2(R,h),col,f)}}lip(-.296,-.066,.032,1.097,oak,2);lip(-.345,.04,1.089,1.139,oak,2);for(const[y,h]of wood){lip(-.057,.016,y,h,cream,2);lip(-.085,.034,h,h+.055,oak,2);lip(.012,.024,h-.033,h,[.99,.757,.477],3)}for(const[a,b]of[[.08,.194],[.412,.5],[.703,.791],[.99,1.099]])lip(-.07,-.032,a,b,oak,2);prism(stand,.032,1.37,[.619,.625,.686],4);const top=stand.map(([x,z])=>[1.215+(x-1.215)*.69,26.006+(z-26.006)*.46]);prism(top,1.37,1.392,[.043,.045,.065],4);round(1.228,26.018,.22,1.392,1.591,12,[.015,.027,.117],4);for(const[x,z]of posts){round(x,z,.177,.032,.049,18,[.094,.096,.11],5);round(x,z,.134,.049,.067,14,[.05,.056,.069],5);round(x,z,.024,.067,.91,9,silver,5);round(x,z,.036,.91,1.005,10,silver,5)}bar(posts[0],posts[1],.006,.926,.978,black,5);bar(posts[2],posts[3],.006,.938,.986,[.658,.67,.712],5);bar(posts[2],posts[4],.006,.939,.987,black,5);for(const z of[24.41,24.98,25.55]){for(const x of[2.204,2.578])round(x,z,.016,.04,3.259,6,silver,5)}for(const h of[.262,.816,1.371,1.922,2.476,3.031]){bar([2.386,24.39],[2.386,25.565],.201,h,h+.026,[.348,.297,.263],5)}const edge20=(u,o)=>[u,31.385-.075*u+o];bar(edge20(4.822,.009),edge20(10.301,.009),.009,.304,.332,[.474,.535,.616],5);bar(edge20(4.822,.007),edge20(10.301,.007),.007,.202,.227,[.326,.359,.402],5);bar(edge20(8.867,.006),edge20(9.851,.006),.006,.237,.304,[.532,.477,.421],5.25);for(const h of[.262,.816,1.371,1.922,2.476,3.031]){bar([2.182,25.573],[2.59,25.573],.008,h-.013,h+.028,[.58,.596,.595],5)}for(const z of[24.41,24.98,25.55])for(const x of[2.204,2.578]){round(x,z,.027,.031,.067,7,[.322,.354,.38],5)}for(const m2 of[base2,...meshes.filter(m3=>m3.name.startsWith("P20 吊り綱"))]){const mat2=m2.material;if(!mat2?.defines?.FACADES)continue;mat2.fragmentShader=mat2.fragmentShader.replace("if(any(isnan(result))",`
   if(building==60.){
     vec2 a20=P.xz-vec2(221.682404,157.840469);
     float u20=dot(a20,vec2(.666623,.745395)),d20=dot(a20,vec2(-.745395,.666623));
     float s20=d20+.075*u20;
     if(u20>4.9&&u20<10.22&&abs(s20-31.355)<.049&&P.y>.325&&P.y<3.165&&abs(u20-8.47)>.047){
       vec2 ax=vec2(u20,P.y);
       float m=min(min(length(ax-vec2(6.36,2.03)),length(ax-vec2(6.785,2.082))),min(length(ax-vec2(7.225,2.128)),length(ax-vec2(7.522,2.126))));
       float w=clamp(dist*.0013,.003,.05);
       float bulb=1.-smoothstep(.069-w,.081+w,m);
       float up=smoothstep(.54,2.,P.y);
       float frame=abs(u20-8.47);
       vec3 reflectT=vec3(.092,.126,.151)*(.41+.63*(1.-up)+.32*abs(n.x));
       result=mix(result,reflectT,.44*(1.-power));
       // 隣接する17-0と18-0で強さの異なる窓の下側の反射。物体や文字は焼き込まない。
       float band=(1.-smoothstep(.59,1.94,P.y))*(1.-smoothstep(.17,.58,power));
       result=mix(result,vec3(.125,.157,.183),.42*band);
       result*=.69+.31*smoothstep(.04,.093,frame);
       result+=vec3(1.,.472,.113)*(1.33*bulb+.487*exp(-7.6*m));
     }
     if(u20>4.82&&u20<10.3&&abs(s20-31.385)<.013&&P.y>.031&&P.y<.329){
       float s=smoothstep(.03,.21,P.y);
       result=result*.31+vec3(.24,.263,.307)*(.72+.5*s)*mix(1.,.204,power);
     }
     if(abs(u20-1.49)<2.83&&d20>18.1&&d20<27.27&&P.y<4.39){
       result*=.111+.889*power;
       result+=vec3(1.,.881,.747)*power*.276*smoothstep(18.3,20.21,d20)*(1.-smoothstep(21.85,25.46,d20))*(1.-smoothstep(1.73,4.4,P.y))*(1.-smoothstep(.78,2.44,abs(u20-.46)));
     }
     if(P.y<.052&&P.y>0.&&u20> -1.8&&u20<3.89&&d20>23.&&d20<32.86){
       float level=smoothstep(23.,25.,d20)*(1.-smoothstep(32.26,32.86,d20))*(1.-smoothstep(1.83,2.84,abs(u20-1.01)));
       vec3 ground20=mix(vec3(.133,.152,.192),vec3(.503,.601,.72),smoothstep(26.48,32.17,d20));
       result=mix(result,ground20+result*.089,.949*level*(1.-power));
       result+=vec3(1.,.686,.452)*exp(-1.25*length(vec2(u20-.18,d20-26.2)))*.27*level;
     }
   }
   if(any(isnan(result))`)}const netP=[],netUV=[],netJ=[];const drop=i=>{const p=3*i;I[p+1]=I[p+2]=I[p]};function loc(i){const j=I[i],x=position.getX(j)-ox,z=position.getZ(j)-oz;return[c*x+s*z,position.getY(j),-s*x+c*z]}for(const[begin,end2]of[[25140,25151],[25993,25994],[28277,28288]])for(let i=begin;i<=end2;i++){for(let j=0;j<3;j++){const k=I[i*3+j],p=loc(i*3+j);netJ.push(netP.length/3);netUV.push(p[0],p[1]);netP.push(position.getX(k),p[1]+H,position.getZ(k))}drop(i)}for(const i of[29045,29048,29049,29050,29051,29052,29054,29055,29056,29058,29059,29060,29062,29069,29070]){const v=[loc(3*i),loc(3*i+1),loc(3*i+2)],out=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];if(a[1]<=5.286)out.push(a);if(a[1]<=5.286!==b[1]<=5.286){const r=(5.286-a[1])/(b[1]-a[1]);out.push([a[0]+r*(b[0]-a[0]),5.286,a[2]+r*(b[2]-a[2])])}}const q=out.map(p=>vertex(p,silver,5));for(let j=2;j<q.length;j++)J.push(q[0],q[j-1],q[j]);drop(i)}for(const[u,y,h]of[[4.708,5.72,6.685],[6.028,5.405,6.11],[7.396,5.315,6.11],[8.768,5.301,6.11],[10.14,5.403,6.11],[11.51,5.5,6.11],[12.886,5.64,6.11],[14.257,5.84,6.11],[15.623,6.024,6.11]]){round(u,(31.318-.0748*u)/.9972,.017,y,h,7,silver,5)}const net=new T.BufferGeometry;net.setAttribute("position",new T.Float32BufferAttribute(netP,3));net.setAttribute("uv",new T.Float32BufferAttribute(netUV,2));net.setIndex(netJ);buildVenueNormals(net);const fence=light.material(5,null,[.44,.502,.575]);fence.transparent=true;fence.depthWrite=false;fence.forceSinglePass=true;fence.fragmentShader=fence.fragmentShader.replace("haze(result,P),0.,16.),1.)","haze(result,P),0.,16.),netAlpha)").replace("if(any(isnan(result))",`
  vec2 ropeK=vec2(U.x+U.y,U.x-U.y)*9.8;
  vec2 w=max(fwidth(ropeK),vec2(.003));
  vec2 cell=abs(fract(ropeK)-.5);
  vec2 mask=(1.-smoothstep(max(vec2(0.),vec2(.02)-.46*w),vec2(.02)+.46*w,cell))*min(vec2(1.),vec2(.085)/w);
  mask=mix(mask,vec2(.035),smoothstep(vec2(.28),vec2(.72),w));
  float netAlpha=min(.78,mask.x+mask.y);
  if(any(isnan(result))`);const bal=new T.Mesh(net,fence);bal.name="P20 テラスの金網";bal.userData.group=56;meshes.push(bal);const cx=7.37534,cz=28.7635,cy=6.5766;for(let i=0;i<=18;i++){const t=(i-9)*Math.PI/18,h=Math.sin(t),r=Math.cos(t);const k=P.length/3,w=Math.min(1,Math.max(0,(h+.68)*1.58));for(let j=0;j<32;j++){const a=j*Math.PI/16,bulge=1.36572*r*(1-.07*Math.pow(Math.cos(a),10)*r-.021*h);const z=cz+Math.cos(a)*bulge,x=cx+Math.sin(a)*bulge;const b=1-.06*Math.cos(6*a)*r*r;vertex([x,cy+1.2906*h,z],[.986*b,(.433-.406*w)*b,(.023+.207*w)*b],6,h);if(i>0){const p=k+j,q=k+(j+1)%32;if(i>1)J.push(p-32,q-32,p);if(i<18)J.push(p,q-32,q)}}}const tips={"3":[-4,-12,36],"4":[-9,-16,38],"10":[6,-15,40],"13":[3,-17,37],"16":[16,-25,32],"17":[9,-6,31],"20":[9,-15,35],"24":[2,-13,35],"26":[10,-23,28],"27":[11,8,27],"31":[-13,25,25],"35":[12,-5,36],"37":[-15,26,32],"39":[5,14,27],"42":[-3,20,27],"43":[7,-16,27],"47":[-17,-23,41],"48":[16,-6,58],"50":[16,4,29],"55":[5,11,29],"64":[14,-9,42],"69":[-15,-9,31],"87":[2,-14,31],"88":[5,20,34],"89":[-3,-29,26],"93":[-7,-15,28],"101":[16,0,37],"108":[12,-7,41],"116":[12,-2,39],"131":[-22,-6,30],"160":[-15,22,42],"196":[-5,27,39],"216":[5,-21,49],"218":[19,17,44],"225":[12,-9,36],"241":[20,-8,31],"249":[-12,-8,30],"250":[-11,-16,35],"257":[4,10,32],"261":[3,20,31],"289":[-10,-14,33],"301":[-14,-4,41],"306":[-25,-1,32]};const rings=[],ends=[];function strand(x,z,y,h,r,tip,shade=1){const value=(.493+.083*Math.cos(32*x+16*z))*shade;const col=[value*.926,value,value*1.087];const u=x+(tip?tip[0]*.001:0),v=z+(tip?tip[1]*.001:0),radius=tip?tip[2]*.001:r;const steps=tip?[[x,z,h+.027,r,0],[x,z,3.24,r,(h-3.24)/(h-y)],[u,v,y,radius,1]]:[[x,z,h+.027,r,0],[x,z,y,r,1]];for(let j=0;j<steps.length;j++){const[a,b,k2,w,f]=steps[j],o=P.length/3;rings.push(o);for(let i=0;i<=6;i++){const t=i*Math.PI/3;vertex([a+w*Math.cos(t),k2,b+w*Math.sin(t)],col,i/6,f);if(i&&j){const l=o+i;J.push(l-8,l-7,l-1,l-1,l-7,l)}}}const k=P.length/3;ends.push(k);for(let i=0;i<6;i++){const t=i*Math.PI/3;vertex([u+radius*Math.cos(t),y,v+radius*Math.sin(t)],col,1.25,1)}for(let i=1;i<5;i++)J.push(k,k+i,k+i+1)}for(let j=0;j<lines.length;j+=5)strand(lines[j]*.001,30+lines[j+1]*.001,lines[j+2]*.001,lines[j+3]*.001,radii[lines[j+4]],tips[j/5]);const packed=atob(upperCord);for(let j=0;j<packed.length;j+=4){const v=packed.charCodeAt(j)|packed.charCodeAt(j+1)<<8|packed.charCodeAt(j+2)<<16|packed.charCodeAt(j+3)<<24;strand((v&2047)*.01-4,(v>>>11&1023)*.01+23,(v>>>21&511)*.01+5.75,11.927,radii[v>>>30])}for(const[x,z,y,h]of innerRopes(light.mobile?.8:.42))strand(x,z,y,11.9,.036,null,.3+.16*h);const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(J);buildVenueNormals(g);g.computeBoundingBox();const normal=g.attributes.normal;for(const k of rings)for(let i=0;i<7;i++){const a=i*Math.PI/3;normal.setXYZ(k+i,c*Math.cos(a)-s*Math.sin(a),0,s*Math.cos(a)+c*Math.sin(a))}for(const k of ends)for(let i=0;i<6;i++)normal.setXYZ(k+i,0,-1,0);const mat=light.material(5,null,[1,1,1],true);mat.vertexShader="uniform float time;\n"+mat.vertexShader.replace("world=modelMatrix*world;",`
    if(uv.x<1.5){
      float phase=dot(world.xz,vec2(.653,.304));
      float fine=color.g*37.;
      vec2 tilt=vec2(sin(.941*time+phase)+.35*sin(1.28*time+fine),cos(.848*time+phase+fine)*.57);
      world.xz+=tilt*(uv.y*.0076);
    }
    world=modelMatrix*world;`);mat.fragmentShader=mat.fragmentShader.replace("if(any(isnan(result))",`
   if(U.x<1.5){
     float strand=P.y*20.5+U.x*3.;
     float freq=max(fwidth(strand),.0001);
     float rib=U.x>1.1?.87:1.+.213*sin(strand*6.2831853)*(1.-smoothstep(.12,.44,freq));
     vec3 cold=vec3(.915,.97,1.018);
     float high=smoothstep(1.,3.8,P.y);
     float rim=pow(1.-min(1.,abs(dot(n,view))),2.);
     vec2 q=P.xz-vec2(221.682404,157.840469);
     float u=dot(q,vec2(.666623,.745395));
     float glow=1.-smoothstep(.17,1.77,abs(u-1.32));
     float lamp=max(0.,.36-pow(abs(fract((u+.28)/4.18)-.5),.7));
     vec3 midday=col*cold*(.7+.56*rim+.16*high);
     vec3 duskLight=col*(vec3(.139,.142,.165)+vec3(1.,.879,.631)*(.54*glow+.382*lamp)*(1.-high*.65));
     float top=smoothstep(5.76,7.72,P.y);
     vec3 upper=vec3(.975,.911,.738)*col*(.45+.26*rim+.735*(1.-smoothstep(6.4,11.35,P.y)));
     duskLight=mix(duskLight,upper,top);
     float rosiness=1.-smoothstep(1.36,2.52,distance(P,vec3(205.159,6.577,182.512)));
     duskLight+=vec3(.135,.011,.037)*rosiness;
     result=rib*(result*cold*.48+mix(midday,duskLight,power));
   }else if(U.x<2.5){
     // 17-0。三段それぞれの上端から下へ落ちる光。天板と足元は同じ明るさにしない。
     float dy=min(abs(P.y-.42),min(abs(P.y-.714),abs(P.y-.956)));
     float halo=exp(-14.7*dy);
     float strip=P.y>.752?.956:(P.y>.46?.714:.42);
     float down=clamp(strip-P.y,0.,.31);
     float inset=smoothstep(.47,.54,col.g);
     float bounced=(.32+.222*halo)+inset*(.20+.33*exp(-8.4*down));
     result=result*.74+col*vec3(1.12,.821,.647)*bounced*(1.+.042*power);
   }else if(U.x<3.5){
     result=result*.348+vec3(1.039,.689,.412)*(1.+.026*power);
   }else if(U.x<4.5){
     result+=col*vec3(.456,.479,.504)*(.84+.18*max(n.z,0.));
   }else if(U.x<5.5){
     result+=col*(.42+.39*pow(1.-min(1.,abs(dot(view,n))),2.));
     if(U.x>5.15){
       // 右端下枠の淡い帯。17-0の画素606〜629から明暗を確認できる距離だけ。
       float u=dot(P.xz-vec2(221.682404,157.840469),vec2(.666623,.745395));
       float lam=(u-8.867)*11.18,aa=fwidth(lam);
       float bar=1.-smoothstep(.126,.242+.41*aa,abs(fract(lam)-.5));
       result*=1.-.72*bar*(1.-smoothstep(.22,.64,aa));
     }
   }else{
     // 会期後半。18-4の昼と9月の夜景。鏡面の映りは視線に応じて移す。
     vec3 halfRay=reflect(-view,n);
     float grazing=1.-abs(dot(n,view));
     float hilight=pow(max(0.,dot(halfRay,normalize(vec3(-.822,.519,.231)))),62.);
     float spot=pow(max(0.,dot(halfRay,normalize(vec3(-.237,.947,-.208)))),146.);
     vec3 rose=mix(vec3(.70,.66,.10),vec3(.86,.215,.40),smoothstep(-.86,-.70,U.y));
     // 33-3・33-4。頂の片側に紫、下の端に黄緑。
     rose=mix(rose,vec3(.40,.13,.52),smoothstep(.90,.93,U.y+.05*n.x));
     vec3 lampRose=mix(vec3(.945,.483,.264),vec3(.984,.431,.508),smoothstep(-.667,-.154,U.y));
     lampRose=mix(lampRose,vec3(.988,.460,.552),smoothstep(-.187,.491,U.y));
     result=mix(rose*(1.13-.48*grazing),lampRose*(1.-.217*grazing),power)
         +vec3(.936,.85,.802)*(hilight*.953+spot*1.1)+result*.066;
   }
   if(any(isnan(result))`);const m=new T.Mesh(g,mat);m.name=name;m.userData.group=56;for(const ids of[replaced,upperDrop])for(let j=0;j<ids.length;j+=2){for(let i=3*ids[j],e=i+ids[j+1]*3;i<e;i+=3)I[i+1]=I[i+2]=I[i]}index.needsUpdate=true;meshes.push(m);markRopes(base2);for(const o of meshes)ropeHouse(o.material)}export{ropeHouse,portugalFrontBlocked,portugalFront};
