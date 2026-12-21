import {windPlot as innerBed} from './wind-inner.js'
import {southBed} from './wind-south.js'
import {windPlot} from './wind-bed.js'
// UAE 館の正面。協会 RL-in05・06、測量 06OC95992B・06OC95991C、SLA の施工資料。
// 中心 X,Z、短辺方向・長辺方向の両端（会場の+Xから+Zへ24.5°回した座標）。
// 中央は案内面の下の敷き材。樹木は南北のみ。縁は床と同じ高さ。
import {hallSurface,hallGrass} from './hall-planting.js'
const beds=[
 [270.65,131.5,-1.98,1.60,-3.60,4.0],
 [276.2,117.2,-2.70,2.43,-3.80,3.74],
 [283.12,99.18,-2.25,2.53,-1.96,1.92]
]
const c=Math.cos(24.5*Math.PI/180),s=Math.sin(24.5*Math.PI/180)
// 前2列は元の幹座標。上層の張り出しを独立な根と解釈せず、地際の反射の群へ接続。
// 南東の二股は同じ根の幅内。10cm格子以下の枝分かれの細部は描画近似。
const forks=[
 [271.04,127.995,271.033,128.634],[271.047,129.095,271.033,129.077],
 [269.557,130.704,269.423,130.805],[272.459,130.987,271.763,131.231],
 [270.867,132.296,271.50,131.52],[271.77,132.791,271.60,131.67],
 [269.676,133.804,269.731,133.623],[285.754,98.208,285.16,98.75],
 [281.46,99.335,281.66,99.36],[285.063,99.813,284.79,98.96]
]
// アイルランド館、06OC95892B・06OC95893B、協会 RL-in13〜15。
// 下端が枝・列整理帯で途切れた幹の上層を実測の株に戻す。冠の8方位ごとの半径は点群から再推定。
const irishCanopies=[
  [263.65,-115.75,0.868,0.807,1.878,1.851,1.802,1.848,1.735,1.409,1.538,2.106],
  [272.612,-122.001,0.342,0.134,2.688,2.771,3.041,3.146,2.68,2.599,3.043,3.129],
]
export function joinStems(trees){
 for(const t of trees){
   // 光の広場の遊具西。06OC95894Bの幹から連続する層だけで樹頂と8方向の張りを再集計。
   if(t[0]===259.402&&t[1]===-25.426&&t[2]===6.6&&t.length===16){
     t[2]=4.387;t[3]=.323;t[4]=-.095
     t.splice(6,8,.86,.814,.903,.997,.659,.711,.937,1.044)
   }
   // 東ゲート広場の案内機器横。G-4633の幹に隣の張り出しを戻す。06OC95893E、公式130-3。
   if(t[0]===472.885&&t[1]===-75.628){
     t[0]=472.87;t[1]=-75.49;t[3]=0.427;t[4]=0.347
     const spread=[1.767,2.0,2.455,2.166,1.243,1.951,1.981,2.22]
     for(let j=0;j<8;j++)t[6+j]=spread[j]
   }
   if(t[0]>263&&t[0]<273&&t[1]>-123&&t[1]<-115){
     for(const [x,z,a,b,...r] of irishCanopies)if(x===t[0]&&z===t[1]){
       t[3]=a;t[4]=b
       for(let i=0;i<8;i++)t[6+i]=r[i]
     }
   }
   if(t[0]<269||t[0]>286||t[1]<98||t[1]>134)continue
   for(const [a,b,x,z] of forks)if(t[0]===a&&t[1]===b){
     t[0]=x;t[1]=z;t[3]+=a-x;t[4]+=b-z
     break
   }
 }
}

// 既存の20cm格子で推定した斑状の土が、直線の外に滲まないようにする。
// 元の高さ、草丈、乱数列には手を加えない。
// East-026の119-0。ベンチ奥で緑の反射が残る南角だけ。外の砂利は地面側で扱う。
function eastCorner(t){
 const samples=[1122,3,1123,0,1162,5,1163,0,1203,5,1243,9,1244,3,1245,0,1283,10,1284,4,1285,0,1286,0,1323,10,1324,7,1325,0,1326,0,1363,10,1364,7,1365,0,1366,0,1403,10,1404,7,1405,0,1406,0,1443,10,1444,5,1445,0,1483,8,1484,2,1485,0,1523,4,1524,0]
 const bank=Array.from(t.banks||[])
 for(let k=0;k<samples.length;k+=2){
   const id=samples[k],rise=samples[k+1]
   if(t.interior[id]===2)continue
   if(!t.data[id*4]&&!bank.some(v=>(v&2047)<=id&&id<=(v&2047)+((v>>11)&15)))bank.push(32768|id)
   if(rise&&!t.data[id*4+2])t.data[id*4+2]=rise
 }
 t.banks=new Uint16Array(bank)
 const row=[979,61,49,62,828,61,57,89,1079,62,46,62,928,62,50,89,777,62,73,81,1079,63,45,62,928,63,55,89,777,63,68,81,1079,64,46,62,928,64,55,89,777,64,74,81,1116,65,47,62,965,65,67,89,814,65,75,81,1121,66,50,62,970,66,61,89,819,66,66,81,1126,67,49,62,975,67,64,89,824,67,74,81,1131,68,50,62,980,68,68,89,829,68,72,81,1079,69,61,62,928,69,75,89,777,69,69,81,1140,70,53,62,989,70,65,89,838,70,83,81,1079,71,61,62,928,71,72,89,777,71,72,81,1079,72,54,62,928,72,66,89,777,72,69,81,1079,73,47,62,928,73,56,89,777,73,74,81,1052,74,47,62,901,74,56,89,750,74,63,81,967,75,45,62,816,75,57,89,879,76,55,62,728,76,64,89]
 // 06OC95893E。南端より内側に残る長い葉。外側2点は地被だけ。背後の腰掛けに重ならない。
 row.push(291,54,486,154,490,56,588,188,360,58,423,212,615,59,598,174)
 t.bank??=[]
 const y=id=>t.data[id*4+2]*.01||-.023
 for(let j=0;j<row.length;j+=4){
   const u=row[j]*.005,v=row[j+1]*.5
   const i=Math.floor(u),n=Math.floor(v),k=i+n*40
   const a=u-i,b=v-n,s=y(k),e=y(k+1),f=y(k+40),h=y(k+41)
   const rise=Math.max(0,a+b<=1?s+(e-s)*a+(f-s)*b:h+(f-h)*(1-a)+(e-h)*(1-b))
   t.bank.push(464+u/5,rise-.009,-80+v/5,row[j+3]*.001,.009+row[j+2]*.001,
     ((j+7)*2.399963)%(Math.PI*2),1.14+.27*(j%23)/22,1.18,0)
 }
}

export function fitGravel(cells,key){
 const eastTip=cells.get(key(58,-10))
 if(eastTip?.interior&&!eastTip.shadowOnly)eastCorner(eastTip)
 hallSurface(cells,key)
 southBed(cells,key)
 innerBed(cells,key)
 frontVerge(cells,key)
 windPlot(cells,key)
 for(const [x,z,left,right,top,bottom] of beds){
   for(let v=Math.floor(z*5)-28;v<=Math.ceil(z*5)+28;v++)
   for(let u=Math.floor(x*5)-28;u<=Math.ceil(x*5)+28;u++){
     const a=u/5-x,b=v/5-z,dx=c*a+s*b,dz=c*b-s*a
     if(dx<left-1||dx>right+1||dz<top-1||dz>bottom+1)continue
     const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
     if(!t)continue
     const j=u-t.x*5+40*(v-t.z*5)
     if(t.data[j*4+2]||(!t.data[j*4]&&!t.banks))continue
     if(!t.interior)t.interior=new Uint8Array(1600)
     t.interior[j]=2
   }
 }
}

// デーツの種を敷いた表層。色と細粒は実写を基にした近似。形状の参照画像は使わない。
export function dateGravel(T,scene,light){
 const p=[],uv=[],ix=[],color=[]
 for(const [x,z,left,right,top,bottom] of beds){
   // 陰影の変化する幹の近くと端だけを分割。中央の案内面の下は4×4頂点。
   const us=[left,left+.12,right-.12,right],vs=[top,top+.12,bottom-.12,bottom]
   for(const [,,X,Z] of forks){
     const dx=X-x,dz=Z-z,u=dx*c+dz*s,v=dz*c-dx*s
     if(u<left||u>right||v<top||v>bottom)continue
     for(const d of [0,-.21,.21,-.49,.49]){
       if(u+d>left&&u+d<right&&us.every(p=>Math.abs(p-u-d)>.112))us.push(u+d)
       if(v+d>top&&v+d<bottom&&vs.every(p=>Math.abs(p-v-d)>.112))vs.push(v+d)
     }
   }
   const nu=us.length-1,nv=vs.length-1
   us.sort((a,b)=>a-b);vs.sort((a,b)=>a-b)
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=us[i],v=vs[j]
     const a=x+u*c-v*s,b=z+u*s+v*c
     let ao=1
     for(const [,,X,Z] of forks)ao=Math.min(ao,1-.66*Math.exp(-((X-a)**2+(Z-b)**2)*13))
     const k=p.length/3
     p.push(a,(i===0||j===0||i===nu||j===nv) ? .002 : .010,b)
     uv.push(Math.min(u-left,right-u),Math.min(v-top,bottom-v))
     color.push(.275*ao,.174*ao,.151*ao)
     if(i&&j)ix.push(k-nu-2,k-1,k,k-nu-2,k,k-nu-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(ix)
 const mat=light.material(5,null,[1,1,1],true)
 mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1
 mat.fragmentShader=mat.fragmentShader.replace('gloss=.14;',`
   if(P.z<0.){
     gloss=.042;
     vec2 ab=P.xz*mat2(2.281,1.311,-1.311,2.281);
     vec3 grit=texture2D(grain,ab).rgb;
     vec3 pebble=texture2D(grain,ab*mat2(-1.38,-.98,.98,-1.38)).rgb;
     vec2 slope=grit.rg+pebble.gb-1.;
     float nearby=1.-smoothstep(.085,.65,max(fwidth(ab.x),fwidth(ab.y))*11.);
     base*=(.47+.33*sampleGrit.g+.32*grit.g+.38*pebble.r);
     // 近くの粒は斜めから見ても等間隔の列にならないよう粒度と方向を変える。
     vec3 salt=texture2D(grain,ab*mat2(.81,1.91,-1.91,.81)+.022*slope).rgb;
     float size=smoothstep(.23,.74,.42*salt.b+.33*grit.r+.25*pebble.g);
     base*=.81+.24*size+.134*sampleGrit.b+nearby*(.45*(size-.5)+.174*slope.x+.134*slope.y);
     vec2 grains=ab*16.+1.23*slope;
     float edge=1.-smoothstep(.2,.86,max(fwidth(grains.x),fwidth(grains.y)));
     if(edge>0.){
       vec3 h=fract(floor(grains).xyx*vec3(.1271,.1031,.1337));
       h+=dot(h,h.yzx+23.31);
       h=fract((h.xxy+h.yzz)*h.zyx);
       vec2 off=fract(grains)-.5+.61*(h.xy-.5);
       float gritTop=1.-smoothstep(.01,.076+.125*h.z,dot(off,off));
       base*=1.+edge*(gritTop*(.14+.57*h.z)-.155);
       slope+=off*gritTop*edge;
     }
     slope+=nearby*(salt.gb-.5);
     n=normalize(n+vec3(slope.x,0.,slope.y)*(.16+.34*nearby));
   }else{
   gloss=.028;
   vec3 grit=texture2D(grain,P.xz*2.7).rgb;
   vec3 flake=texture2D(grain,P.xz*mat2(4.38,2.46,-2.46,4.38)).rgb;
   base*=(.28+.51*grit.r+.31*sampleGrit.b+.66*flake.g)*(.76+.24*smoothstep(0.,.043,min(U.x,U.y)));
   vec2 chip=(P.xz-vec2(277.,115.))*mat2(.923,.384,-.384,.923)*42.;
   float detail=1.-smoothstep(.125,.66,max(fwidth(chip.x),fwidth(chip.y)));
   float relief=0.;
   vec2 slope=(grit.rg+flake.gb-1.)*.35;
   if(detail>0.){
     chip+=.64*(grit.gb-.5);
     for(int j=0;j<2;j++){
       vec2 q=floor(chip);
       vec3 hash=fract(q.xyx*vec3(.1031,.11369,.13787));
       hash+=dot(hash,hash.yzx+19.19);
       hash=fract((hash.xxy+hash.yzz)*hash.zyx);
       vec2 dir=normalize(hash.xy-.4999);
       vec2 delta=fract(chip)-.5+.55*(hash.yz-.5);
       vec2 seed=vec2(dot(delta,dir),dot(delta,vec2(-dir.y,dir.x)))*vec2(2.28,4.);
       float raised=(1.-smoothstep(.24,1.,dot(seed,seed)))*(1.-smoothstep(.19,.25,dot(delta,delta)));
       relief+=raised*(.29+.33*hash.z-.37*(1.-smoothstep(.0,.17,abs(seed.y))));
       slope+=delta*raised*detail;
       chip=mat2(.812,.706,-.706,.812)*chip+vec2(.61,.71);
     }
   }
   base*=1.+detail*(relief-.134);
   n=normalize(n+vec3(slope.x,0.,slope.y));
   }
 `)
 const m=new T.Mesh(g,mat)
 m.name='UAE館前・デーツの種の敷き材'
 scene.add(m)
 irishGarden(T,scene,mat)
 entryRims(T,scene,light)
 hallGrass(T,scene,mat)
}

// アイルランド館の外構。明るい粒状の地表のうち測量色から読み取れる内側だけ。
// z、左右x。植生と高くなった地表は既存のものを残す。粒径と厚みは描画近似。
function irishGarden(T,scene,mat){
 const bands=[
   [-133.2,269.1,270.25],
   [-132.5,268.75,270.56],
   [-131.6,268.75,270.95],
   [-130.6,268.5,271.36],
   [-129,268.4,271.97],
   [-127.6,268.35,272.46],
   [-126.5,268.27,272.82],
   [-125,268.62,273.27],
   [-123.75,268.72,273.42],
   [-122.75,268.76,273.77],
   [-122.4,268.74,273.78],
   [-122.04,268.72,273.77],
   [-121.7,268.68,273.75],
   [-120.9,268.49,273.63],
   [-119.8,267.95,273.472],
   [-118.4,266.98,273.183],
   [-117,265.52,272.79],
   [-116.53,264.25,272.542],
   [-116,263.25,272.24],
   [-115.7,263.09,272.048],
   [-115.3,262.81,271.802],
   [-114.9,262.56,271.604],
   [-114.2,262.26,271.056],
   [-113.5,261.82,270.417],
   [-112.7,261.5,269.514],
   [-112.0,261.1,268.09],
   [-111.35,260.65,266.33],
   [-110.7,260.32,264.91],
   [-110.3,260.21,263.62],
   [-110,260.15,262.4],
 ]
 // 191-0・192-1。輪の軸で測った横断高（cm）。u=-5.5〜6.5、d=-2.5〜2.0を50cm刻み。
 // 石・金属面と脚を除いた砂利。曲がる外縁の地盤へ収め、輪の裏や木の奥は従来高に戻す。
 const field=[
   [3,3,4,4,5,6,6,6,6,6,6,6,7,7,7,7,8,8,8,8,8,8,9,10,10],
   [7,6,7,7,7,8,9,9,8,9,9,8,8,8,8,9,8,8,9,10,12,17,23,22,16],
   [6,6,5,7,8,16,25,23,11,10,9,9,9,10,11,17,22,23,28,32,36,35,36,30,22],
   [4,4,6,16,27,28,26,25,21,17,13,12,12,14,20,27,32,37,45,46,45,44,39,32,17],
   [3,4,9,21,29,29,27,26,21,14,9,8,9,13,21,28,37,44,51,50,49,45,37,30,19],
   [2,3,6,16,26,26,25,22,17,10,3,1,3,13,20,29,37,45,50,49,43,37,29,20,12],
   [1,1,8,16,18,21,19,17,12,5,1,1,2,9,16,25,31,36,37,32,26,24,14,7,2],
   [0,1,2,7,10,13,14,13,8,4,2,1,2,7,13,18,24,25,25,15,9,3,0,1,0],
   [0,0,0,1,2,5,5,6,4,1,0,1,1,4,7,10,10,9,5,2,0,0,0,0,0],
   [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0]
 ]
 const clip=x=>Math.max(0,Math.min(1,x))
 function grade(u,d){
   const a=Math.max(0,Math.min(23.999,11+u*2)),b=Math.max(0,Math.min(8.999,5+d*2))
   const i=Math.floor(a),j=Math.floor(b)
   const at=k=>field[k][i]*(i+1-a)+field[k][i+1]*(a-i)
   return .01*((1+j-b)*at(j)+(b-j)*at(j+1))*clip((d+3.45)*1.06)*clip(7.5-u)*clip(u+5.5)
 }
 const pos=[],color=[],uv=[],ix=[]
 const rows=[]
 for(let i=0;i<bands.length-1;i++){
   const a=bands[i],b=bands[i+1]
   const k=Math.ceil((b[0]-a[0])/(a[0]<-123?.78:.146))
   for(let j=0;j<k;j++)rows.push(a.map((x,l)=>x+(b[l]-x)*j/k))
 }
 rows.push(bands[bands.length-1])
 const n=46
 for(let i=0;i<rows.length;i++){
   const [z,l,r]=rows[i]
   for(let j=0;j<=n;j++){
     const x=l+(r-l)*j/n,p=pos.length/3
     const gap=Math.min(x-l,r-x,z-bands[0][0],bands[bands.length-1][0]-z)
     const u=.623277*(x-269.12)-.782*(z+115.48),d=.782*(x-269.12)+.623277*(z+115.48)
     const eg=clip(gap*4.5),h=grade(u,d)
     const rise=.002+eg*(.007+Math.max(0,h-.009))
     pos.push(x,rise,z)
     uv.push(gap,d)
     const weight=clip((d+3.43)*1.1)*clip(u+6.42)*clip(7.62-u)
     color.push(.652+.072*weight,.597+.006*weight,.538+.049*weight)
     if(i&&j)ix.push(p-n-2,p-1,p,p-n-2,p,p-n-1)
   }
 }
 // 輪に向かって左手の長い石と、右奥の短い石。下部は砂利の内側で閉じる。
 function stone(contour,low,center,height){
   const k=pos.length/3,m=contour.length
   function point(u,d,y,shade){
     pos.push(269.12+.623277*u+.782*d,y,-115.48+.623277*d-.782*u)
     uv.push(-1,d)
     color.push(.676*shade,.618*shade,.596*shade)
   }
   for(const [u,d,y,a,b]of contour)point(u,d,low,.68)
   for(const [u,d,y,a,b]of contour)point(u,d,y*.69+low*.31,.91)
   for(const [u,d,y,a,b]of contour)point(a,b,y,1)
   point(center[0],center[1],height,1)
   for(let i=0;i<m;i++){
     const a=k+i,b=k+(i+1)%m
     for(const s of [0,m])ix.push(a+s,b+s,b+s+m,a+s,b+s+m,a+s+m)
     ix.push(a+2*m,b+2*m,k+3*m)
     if(i&&i+1<m)ix.push(k,b,a)
   }
 }
 // 06OC95893B。左石の中央は縁より約65mm窪む。右の天端は左上がり。
 stone([[-5.169,-.312,.352,-5.031,-.291],[-5.024,-.587,.404,-4.966,-.494],[-4.715,-.796,.426,-4.696,-.634],[-4.405,-.714,.428,-4.409,-.561],[-4.037,-.623,.436,-4.128,-.491],[-3.924,-.362,.408,-4.02,-.32],[-3.927,.003,.383,-4.1,.01],[-4.167,.322,.415,-4.225,.226],[-4.501,.489,.436,-4.451,.313],[-4.744,.475,.448,-4.689,.282],[-5.071,.136,.458,-4.9,.048],[-5.169,-.064,.464,-4.95,-.101]],.001,[-4.481,-.179],.391)
 stone([[2.612,-1.311,.483,2.743,-1.324],[2.7,-1.622,.503,2.827,-1.566],[2.882,-1.828,.485,2.957,-1.71],[3.208,-1.881,.487,3.151,-1.706],[3.51,-1.736,.441,3.43,-1.613],[3.706,-1.467,.418,3.61,-1.44],[3.633,-1.247,.419,3.47,-1.323],[3.25,-1.112,.493,3.17,-1.208],[2.936,-1.071,.504,2.925,-1.156],[2.669,-1.124,.493,2.799,-1.225]],.042,[3.095,-1.4],.517)
 // 角のある砕石と庭石の割肌。色と粒度を距離に応じて平均化する。植樹床・ホール・UAEの分岐は変えない。
 const start=mat.fragmentShader.indexOf('gloss=.042;')
 const last=mat.fragmentShader.indexOf('}else{',start)
 if(start>=0&&last>start)mat.fragmentShader=mat.fragmentShader.slice(0,start)+`
   gloss=.041;
   if(U.x<0.){
     vec2 ab=vec2(P.x+.175*P.z,P.y-.683*P.z);
     vec3 flake=texture2D(grain,ab*.586).rgb;
     vec3 crystal=texture2D(grain,vec2(P.z+P.x*.23,P.y-P.x)*1.73).rgb;
     base*=(.341+.657*flake.g+.647*crystal.r)*(.936+.117*sampleGrit.b);
     n=normalize(n+(crystal-.5)*.148);
   }else{
     vec2 ab=P.xz*mat2(.865,.502,-.502,.865);
     vec3 bits=texture2D(grain,ab*.827).rgb;
     vec3 pebbles=texture2D(grain,ab*mat2(.832,-1.72,1.72,.832)).rgb;
     vec2 delta=bits.rg+pebbles.gb-1.;
     float widthPx=sqrt(length(dFdx(ab))*length(dFdy(ab)));
     float fade=1.-smoothstep(.014,.062,widthPx);
     base*=.644+.379*bits.r+.248*pebbles.b+.176*sampleGrit.g;
     if(fade>.0){
       vec2 wave=ab*vec2(31.1,39.7)+delta*.284;
       vec2 key=floor(wave);
       float nearest=9.,second=9.,tintRock=.5;
       vec2 slope=vec2(0.);
       for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
         vec2 cell=key+vec2(float(i),float(j));
         vec3 s=fract(cell.xyx*vec3(.1031,.11369,.13787));
         s+=dot(s,s.yzx+19.19);
         s=fract((s.xxy+s.yzz)*s.zyx);
         vec2 off=wave-cell-.5-.903*(s.xy-.5);
         float d=dot(off,off)+.168*abs(off.x*off.y);
         if(d<nearest){
           second=nearest;nearest=d;slope=off;tintRock=s.z;
         }else second=min(second,d);
       }
       float mark=smoothstep(.009,.119,second-nearest);
       base*=mix(vec3(1.),vec3(.831,.822,.812)+(tintRock-.5)*vec3(.38,.402,.491)+.235*mark,fade);
       delta+=slope*fade*.91;
     }
     n=normalize(n+vec3(delta.x,.0,delta.y)*(.115+.285*fade));
   }
 `+mat.fragmentShader.slice(last)
 const g=new T.BufferGeometry()
 for(const [name,data,stride]of[['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,stride))
 g.setIndex(ix)
 const m=new T.Mesh(g,mat)
 m.name='アイルランド館・植栽とつながる粒状の表土'
 scene.add(m)
}

// S16 正面のベンチ裏、園路の間の先端、コモンズE沿い。協会 Shinpo-07/08、06OC95980B。
// 20cm格子の連続区間を先頭位置と長さで記録。高さ・草丈・被覆・余白は点群から近似。
// 旧区画の乱数列には触れず、境界の不足分だけ既設と同じ距離別の草の生成に渡す。
function frontVerge(cells,key){
 const rows=atob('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')
 const added=new Map()
 let p=0
 const next=()=>rows.charCodeAt(p++)
 while(p<rows.length){
  let k=next()+(next()<<8)
  for(let count=next();count;count--,k++){
   const u=k%93-762,v=90+Math.floor(k/93)
   const a=Math.floor(u/40),b=Math.floor(v/40),id=key(a,b)
   let t=cells.get(id)
   if(!t||t.shadowOnly){
    t={x:a*8,z:b*8,data:new Uint8Array(6400),interior:new Uint8Array(1600),contact:t?.contact??new Uint8Array(1600)}
    cells.set(id,t)
   }
   const i=u-a*40+(v-b*40)*40,j=4*i
   const height=next(),tuft=next(),cover=next(),margin=next()
   if(t.data[j+2]||t.interior[i]===2)continue
   if(!t.data[j]&&!t.data[j+1]){
    let more=added.get(t)
    if(!more){
     const old={...t,data:t.data.slice()}
     more={x:t.x,z:t.z,contact:t.contact,data:new Uint8Array(6400),interior:t.interior}
     added.set(t,more)
     t.guide=(make,ground)=>{
      const kept=make(old,ground),extra=make(more,ground)
      if(!kept.length)return extra
      const result=new Float32Array(kept.length+extra.length)
      result.set(kept)
      result.set(extra,kept.length)
      return result
     }
    }
    t.data[j]=more.data[j]=cover
    t.data[j+1]=more.data[j+1]=tuft
    t.data[j+3]=more.data[j+3]=margin
    t.interior[i]=+(tuft>0&&margin>=14)
   }
   t.data[j+2]=height
  }
 }
}

// UENOA C01・C02、協会 Shinpo-07・08、4K散策 2cUHe1rqIiI の28〜37秒。
// 低い暗色の縁。西だけ閉じ、中央の奥は既存の斜面側、東の奥は館側に突っ切らない。
// 道からの高さと上端の幅は映像と10cm点群からの近似。外周、上端と内側を同じ断面でつなぐ。
function entryRims(T,scene,light){
 const p=[],rgb=[],indices=[]
 function strip(points,loop){
  const count=points.length/2
  const step=loop?count:count-1
  const face=(i,j)=>{
   for(let k=0;k<5;k++)indices.push(i+k,i+k+1,j+k, j+k,i+k+1,j+k+1)
  }
  const start=p.length/3
  for(let i=0;i<count;i++){
   const prev=(i+count-1)%count,next=(i+1)%count
   const x=points[2*i],z=points[2*i+1]
   const normal=j=>{
    const l=(j+1)%count,dx=points[l*2]-points[j*2],dz=points[l*2+1]-points[j*2+1]
    const d=Math.hypot(dx,dz)
    return [-dz/d,dx/d]
   }
   const n=normal(!loop&&i===0?i:prev),m=normal(!loop&&next===0?prev:i)
   const k=1/(1+n[0]*m[0]+n[1]*m[1])
   const nx=(m[0]+n[0])*k,nz=(m[1]+n[1])*k
   function edge(u,y,q){
    p.push(x+u*nx,y,z+u*nz)
    rgb.push(.046*q,.052*q,.046*q)
   }
   edge(0,-.014,.52)
   edge(0,.141,1)
   edge(.009,.15,1.31)
   edge(.061,.15,1.19)
   edge(.066,.14,.82)
   edge(.066,-.014,.55)
  }
  for(let i=0;i<step;i++)face(start+i*6,start+((i+1)%count)*6)
  if(!loop)for(const j of [start,start+step*6])indices.push(j,j+1,j+4,j,j+4,j+5,j+1,j+2,j+3,j+1,j+3,j+4)
 }
 strip([-152.073,31.429,-152.125,31.402,-152.153,31.358,-152.155,31.3,-152.129,31.127,-152.095,31.007,-152.027,30.904,-151.931,30.824,-151.46,30.53,-150.4,29.95,-149.28,29.07,-148.948,28.841,-148.867,28.798,-148.779,28.775,-148.687,28.773,-148.633,28.777,-148.545,28.797,-148.469,28.842,-148.409,28.908,-148.27,29.11,-147.94,30.04,-147.615,31.114,-147.603,31.189,-147.614,31.263,-147.647,31.331,-147.673,31.369,-147.723,31.426,-147.787,31.464,-147.861,31.48,-148.2,31.51,-148.7,31.47,-151.839,31.47,-151.905,31.467,-151.972,31.457,-152.037,31.441],true)
 strip([-143.48,23.45,-143.15,24.05,-142.52,25.04,-141.85,26.03,-141.734,26.308,-141.691,26.443,-141.674,26.585,-141.682,26.726,-141.73,27.05,-142.03,27.87,-142.225,28.462,-142.285,28.606,-142.37,28.739,-142.474,28.855,-142.86,29.22,-143.67,29.65,-143.909,29.703,-143.988,29.712,-144.066,29.701,-144.139,29.671,-144.181,29.649,-144.247,29.604,-144.301,29.546,-144.342,29.477,-144.69,28.72,-145.54,26.9,-146.45,25.01,-147.2,23.45],false)
 strip([-135.1,18.65,-134.949,18.853,-134.869,18.936,-134.77,18.992,-134.658,19.018,-134.479,19.036,-134.348,19.075,-134.27,19.165,-134.249,19.3,-134.5,26.34,-134.76,29.56,-135.05,31.12,-135.234,31.596,-135.307,31.723,-135.418,31.808,-135.558,31.848,-136.26,31.93,-137.263,31.84,-137.387,31.805,-137.475,31.726,-137.522,31.606,-137.538,31.524,-137.556,31.383,-137.555,31.237,-137.535,31.096,-137.33,30.13,-137.04,28.82,-136.86,28.05,-136.47,26.43,-136.309,25.655,-136.285,25.5,-136.28,25.339,-136.292,25.182,-136.36,24.67,-136.574,24.114,-136.637,23.97,-136.715,23.828,-136.804,23.698,-137.29,23.05,-138.42,22.04,-139.398,21.197,-139.511,21.088,-139.614,20.964,-139.7,20.832,-139.933,20.428,-139.988,20.314,-140.023,20.192,-140.038,20.067,-140.042,19.993,-140.04,19.867,-140.024,19.738,-139.994,19.615,-139.905,19.315,-139.856,19.176,-139.792,19.039,-139.718,18.911,-139.55,18.65],false)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 shape.setIndex(indices)
 const mesh=new T.Mesh(shape,light.material(5,null,[1,1,1],true))
 mesh.name='S16・入口の植込みの縁'
 scene.add(mesh)
}
