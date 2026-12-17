import {westStems,westSurface} from './hall-west.js'
// E52壁画の芝地。06OC95993C・06OC95992Cの幹下端と樹冠、協会E11-01、COOK壁画の正面・斜めの現地写真。
// 旧座標の対、残す幹の実測値（X,Z,高,冠の偏り、枝下径、8方位半径）、壁沿いの区間、幹のu/v、芝と土の遷移半径。
const row=[
 [[310.051,179.454],[308.649,179.263],[309.5265,179.5214,5.358,-0.2836,-0.3188,0.1104,1.4941,1.3238,1.4953,1.2672,1.4751,1.2174,1.2093,1.1889],7.0,15.35,10.8278,-1.5287,0.4,0.024,[2,3.316126]],
 [[318.068,182.205],[318.773,183.101],[318.1297,182.3137,6.46,-0.2234,-0.3619,0.1011,1.4288,1.5618,1.4504,1.346,1.218,1.1729,1.3755,1.3601],15.35,23.65,19.8699,-1.302,0.294,0.026,[2,2.094395]],
 [[328.285,185.043],[326.886,185.151],[327.774,185.0413,6.346,0.0005,-0.3144,0.1016,1.1469,1.0863,1.1623,1.1717,1.0147,0.9307,0.8701,0.8955],28.45,35.18,29.8917,-1.4338,0.346,0.016,[2,0.698132]],
 [[336.902,187.79],null,[336.9287,187.9134,5.617,-0.0587,-0.1971,0.1044,0.9707,1.269,1.2905,1.118,1.2801,0.8407,0.8906,0.9571],35.18,40.93,39.4852,-1.2876,0.258,0.012,[2,5.061455]],
 [[344.613,189.543],[346.02,190.734],[345.148,190.3059,5.435,0.3614,-0.1676,0.1258,1.2003,1.3397,1.5315,1.5526,1.5944,1.296,1.1103,1.1938],43.04,52.12,48.0455,-1.3348,0.335,0.012,[1,2.96706]]
]
export function hallStems(trees){
 westStems(trees)
 for(const [main,branch,shape,,,,,,,crown]of row){
  const id=([x,z])=>trees.findIndex(t=>t[0]===x&&t[1]===z)
  const i=id(main),j=branch?id(branch):-1
  if(i<0||(branch&&j<0))continue
  const t=trees[i].slice()
  for(let k=0;k<shape.length;k++)t[k]=shape[k]
  t.hallCrown=crown
  trees[i]=t
  // 分かれ枝を別株に数えた行。後続の樹木の乱数はそのまま消費する。
  if(j>=0){trees[j]=trees[j].slice();trees[j].hallFork=true}
 }
}
const C=.95859533,S=.28477183
export function hallSurface(cells,key){
 westSurface(cells,key)
 for(let i=38;i<=43;i++)for(let j=22;j<=24;j++){
  const t=cells.get(key(i,j))
  if(!t||t.shadowOnly)continue
  for(let k=0;k<1600;k++){
   const x=t.x+.2*(k%40)-298.7117,z=t.z+.2*Math.floor(k/40)-177.9034
   const u=C*x+S*z,v=C*z-S*x
   if(u<6.67||u>52.44||v< -2.74||v>.05)continue
   // 曖昧な島状の地被と枝の下側を低木にした格子を、実線に沿う芝地に差し替える。
   if(t.interior)t.interior[k]=2
   t.data[k*4+2]=0
  }
 }
}
export function hallGrass(T,scene,mat){
 const p=[],ix=[],uv=[],colors=[]
 // 床の絶対高さは会場の共通地面に合わせ、株元と周囲の芝の比高を残す。
 for(const [,,,a,b,u,v,r,dy]of row){
  const us=[a,u-1,u-.56,u-r,u-.14,u,u+.14,u+r,u+.56,u+1,b]
  const vs=[-2.67,v-.73,v-.52,v-r,v-.14,v,v+.14,v+r,v+.52,v+.73,0]
  const n=us.length
  for(let j=0;j<vs.length;j++)for(let i=0;i<n;i++){
   const l=us[i],h=vs[j],dx=l-u,dz=h-v,k=p.length/3
   const dist=Math.hypot(dx,dz),t=Math.min(1,Math.max(0,(dist-.12)/.41))
   const rim=Math.min(1,Math.max(0,Math.min(l-a,b-l,h+2.67,-h)/.49))
   const y=.002+rim*t*dy*(.82+.18*Math.cos(dx*10+dz*6))
   p.push(298.7117+C*l-S*h,y,177.9034+S*l+C*h)
   uv.push(dx*.32/r,dz*.32/r)
   colors.push(1,1,1)
   if(i&&j)ix.push(k-n-1,k-1,k,k-n-1,k,k-n)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix)
 geo.computeVertexNormals()
 // 既存の表土用プログラムとテクスチャを共有。入隅や影も既存の光源を参照。
 mat.fragmentShader=mat.fragmentShader.replace('if(P.z<0.){',`
   if(P.x>300.){
     vec2 ab=P.xz*mat2(.886,.463,-.463,.886);
     vec3 blades=texture2D(grass,ab*.498).rgb;
     vec3 crossed=texture2D(grass,P.xz*vec2(-.77,.623)).rgb;
     vec3 fleck=texture2D(grain,P.xz*1.71+.471*blades.yz).rgb;
     float detail=1.-smoothstep(3.8,12.,dist);
     vec2 grainUV=ab*vec2(.87,.51)+.2*blades.gb;
     vec3 stem=texture2D(grain,grainUV).rgb;
     float d=length(U)+.061*(fleck.b+blades.r-1.)+.04*(stem.r-.5);
     float edge=smoothstep(.17,.46,d);
     float occlusion=.56+.44*smoothstep(.04,.29,d);
     vec3 turf=(blades*.58+crossed*.42)*vec3(.97,1.036,.68);
     vec3 humus=vec3(.356,.259,.174)*(.54+.61*fleck.r+.34*stem.b);
     vec2 slope=vec2(blades.x+fleck.y-1.,blades.z+crossed.x-1.);
     vec2 fiber=ab*vec2(56.6,73.5)+1.7*blades.xy;
     float size=max(fwidth(fiber.x),fwidth(fiber.y));
     if(detail>0.){
       // 根際は露出した土の粒へ、芝は同じ細い方向が続かないように草目を振る。
       float fine=1.-smoothstep(.155,.935,size);
       float top=0.;
       for(int j=0;j<2;j++){
         vec2 cell=floor(fiber);
         vec3 rnd=fract(cell.xyx*vec3(.1031,.11369,.13787));
         rnd+=dot(rnd,rnd.yzx+19.19);
         rnd=fract((rnd.xxy+rnd.yzz)*rnd.zyx);
         vec2 dir=normalize(vec2(rnd.x-.64,rnd.y-.5)+.48*(blades.gb-.5));
         vec2 center=fract(fiber)-.5+.31*(rnd.yz-.5);
         vec2 q=vec2(dot(center,dir),dot(center,vec2(-dir.y,dir.x)));
         float edgeWidth=mix(.245,.096,edge)+size*.14;
         q/=vec2(.45,edgeWidth);
         float blade=1.-smoothstep(.29,1.,dot(q,q));
         top+=blade*(rnd.z-.21)+.18*(rnd.x-.5);
         slope+=.225*fine*(blade*dir+.66*(rnd.yz-.5));
         fiber=mat2(.71,-.89,.78,.65)*fiber;
       }
       turf*=1.+detail*(fine*(top-.05)*.51+.176*(stem.g-.5));
       humus*=1.+detail*fine*(top-.12)*.49;
     }
     base=mix(humus,turf,edge)*occlusion*(.855+.31*sampleGrit.g);
     n=normalize(n+vec3(slope.x,0.,slope.y)*.27);
     gloss=.043;
   }else if(P.z<0.){`)
 const mesh=new T.Mesh(geo,mat)
 mesh.name='E52壁画前の芝と株元'
 scene.add(mesh)
}
