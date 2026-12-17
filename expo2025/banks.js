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
export function fitGravel(cells,key){
 hallSurface(cells,key)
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
   [-119.8,267.95,273.35],
   [-118.4,266.98,272.98],
   [-117,265.52,272.48],
   [-116.53,264.25,272.22],
   [-116,263.25,271.94],
   [-115.7,263.09,271.8],
   [-115.3,262.81,271.54],
   [-114.9,262.56,271.22],
   [-114.2,262.26,270.6],
   [-113.5,261.82,269.87],
   [-112.7,261.5,268.9],
   [-112.0,261.1,267.68],
   [-111.35,260.65,266.33],
   [-110.7,260.32,264.91],
   [-110.3,260.21,263.62],
   [-110,260.15,262.4],
 ]
 const pos=[],color=[],uv=[],ix=[]
 const n=13
 for(let i=0;i<bands.length;i++){
   const [z,l,r]=bands[i]
   for(let j=0;j<=n;j++){
     const x=l+(r-l)*j/n,p=pos.length/3
     const gap=Math.min(x-l,r-x,z-bands[0][0],bands[bands.length-1][0]-z)
     let sun=1
     for(const [a,b] of irishCanopies)sun=Math.min(sun,1-.68*Math.exp(-13*((x-a)**2+(z-b)**2)))
     pos.push(x,.002+.007*Math.min(1,gap*5),z)
     uv.push(Math.min(x-l,r-x),gap)
     color.push(.669*sun,.601*sun,.535*sun)
     if(i&&j)ix.push(p-n-2,p-1,p,p-n-2,p,p-n-1)
   }
 }
 const g=new T.BufferGeometry()
 for(const [name,data,stride]of[['position',pos,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,stride))
 g.setIndex(ix)
 const m=new T.Mesh(g,mat)
 m.name='アイルランド館・植栽とつながる粒状の表土'
 scene.add(m)
}
