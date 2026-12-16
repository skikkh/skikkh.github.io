// UAE 館の正面。協会 RL-in05・06、測量 06OC95992B・06OC95991C、SLA の施工資料。
// 中心 X,Z、短辺方向・長辺方向の両端（会場の+Xから+Zへ24.5°回した座標）。
// 中央は案内面の下の敷き材。樹木は南北のみ。縁は床と同じ高さ。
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
export function joinStems(trees){
 for(const t of trees){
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
 `)
 const m=new T.Mesh(g,mat)
 m.name='UAE館前・デーツの種の敷き材'
 scene.add(m)
}
