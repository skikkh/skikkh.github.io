// 長手の7区画に接する妻面と反対側の妻面。曲線状の上端は元の折点に合わせる。
import {edgeFrames} from './edge-frames.js'
const ends=[
 {pose:[-18.204243,-208.601303,-.008156865,.999966732],runs:[[346,370]],base:-.021,y:.165,door:2.522,
  top:[[0,9.002],[1,8.158],[2.032,7.355],[3.105,6.606],[4.227,5.934],[5.4,5.354],[6.61,4.856],[7.842,4.416],[9.094,4.039],[10.362,3.712],[11.413,3.502]],
  xs:[0,1.16,2.28,3.39,4.538,5.587,6.750,7.799,8.95,10.13,11.413],
  // 既存の奥まった二つの扉はそのまま残す。
  rows:[[2.522,3.98,5.425,6.94],[1.26,2.522,3.98,5.425],[2.522,3.98],[2.522,3.98,5.425],[2.522,3.98],[2.522,3.98],[2.522,3.98],[2.522,3.98],[1.26],[2.522]]},
 {pose:[-8.734381,-270.326599,.008296352,-.999965585],runs:[[290,291],[469,492]],base:-.025,y:.142,door:2.410,
  top:[[0,3.671],[.182,3.696],[1.473,3.994],[2.75,4.349],[4.011,4.758],[5.251,5.226],[6.465,5.755],[7.65,6.35],[8.798,7.012],[9.904,7.742],[10.965,8.536],[11.974,9.396],[12.929,10.314],[13.835,11.281],[14.698,12.287],[15.528,13.32]],
  xs:[0,1.16,2.35,3.54,4.69,5.79,6.92,8.04,9.11,10.2,11.21,12.229,13.29,14.351,15.528],
  rows:[[2.41],[.9],[2.41],[.9,3.94],[2.41],[.9,3.94],[2.41],[.9,3.94],[2.41],[.9,3.94,6.9],[2.41,5.41],[2.41,3.94,6.9,9.86],[2.41,3.94,6.9,9.86],[2.41,5.41,8.38,11.35]]}
]
export function thaiEnds(meshes,light){
 const frame=[.214,.220,.221],lightEdge=[.43,.42,.381],sill=[.292,.282,.256]
 const faces=ends.map(({pose,runs,base,y,door,top,xs,rows},side)=>{
  const width=xs.at(-1)
  const height=u=>{
   const i=top.findIndex(p=>p[0]>=u)
   if(!i)return top[0][1]
   const [a,b]=top[i-1],[c,d]=top[i]
   return b+(d-b)*(u-a)/(c-a)
  }
  return {pose,runs,range:[0,width,base,Math.max(top[0][1],top.at(-1)[1])],glass:[.092,.113,.135],ribs(strip){
   // C12。高い側の妻面だけ。3-7-0の軒裏端から内側約6cm、実写の連続光。
   if(side===1){
    const lip=[[-0.9714,3.3839],[0.2926,3.4621],[1.5504,3.6087],[2.7937,3.85],[4.0216,4.1597],[5.2323,4.531],[6.42,4.97],[7.5778,5.4834],[8.6966,6.077],[9.7654,6.7557],[10.7776,7.5169],[11.7323,8.3489],[12.6326,9.2397],[13.4819,10.1788],[14.2855,11.1575],[15.0517,12.1659],[15.7902,13.1944]]
    for(let i=1;i<lip.length;i++){
     const [l,a]=lip[i-1],[r,b]=lip[i]
     const line=u=>a+(u-l)*(b-a)/(r-l)
     strip(l,r,u=>line(u)-.070,u=>line(u)+.006,[.824,.748,.592],2.444,2.371)
    }
   }
   strip(0,width,base,y,sill,.012)
   let prev=0
   for(let j=0;j<xs.length;j++){
    const x=xs[j],l=Math.max(0,x-.031),r=Math.min(width,x+.031)
    const full=side===1&&j>=11&&j<=13
    if(full){
     strip(l,r,y,door,lightEdge,.038)
     strip(l,r,door,height,frame)
    }else strip(l,r,y,height,frame)
    if(j)for(const v of rows[j-1]){
     if(v+.03>Math.min(height(prev),height(l)))continue
     const pale=full&&j!==11&&v===door
     strip(prev,l,v-.028,v+.028,pale?lightEdge:frame,pale?.033:.019)
    }
    prev=r
   }
  }}
 })
 const size=meshes.length
 edgeFrames(meshes,light,'3-7-0','C12 両妻のガラス枠',7,faces)
 if(meshes.length===size)return
 const mat=meshes[size].material
 const end='if(any(isnan(result))'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
   if(col.r>.80&&U.x<.5){
     result=mix(result,vec3(2.12,1.84,1.34),power);
   }else if(U.x>.5&&P.z< -270.){
     // 夕暮れの正面に透ける暖色。既存の空の反射と枠は維持する。
     result+=power*vec3(.183,.129,.071)*(.42+.58*abs(dot(view,n)));
   }
   if(any(isnan(result))`)
}
// 区域D。鏡に映る景色と切文字の式。窓枠は元の面の番号を使うので先に付け、こちらは鏡の関数が足された後に呼ぶ。
export function thaiWall(meshes){
 // 会期散策230.58秒。妻側の三段の切文字。壁面は発光させない。
 const wall=meshes.find(m=>m.userData.label==='3-7-0')?.material
 const stop='if(any(isnan(result))'
 if(wall?.defines?.FACADES&&wall.fragmentShader.includes(stop)&&!wall.fragmentShader.includes('thaiDepth')){
  wall.fragmentShader=wall.fragmentShader.replace(stop,`
   // 公式486-1の妻の角から棟まで11列。夜は暖色の照り返しを抑え、銀色の見切りを残す。
   if(P.x< -24.22&&P.x> -25.85&&P.z< -272.90&&P.z> -285.91){
     vec2 faceThai=P.xz+vec2(8.734381,270.326599);
     float dThai=dot(faceThai,vec2(.008296352,-.999965585));
     float hThai=15.528+.10638*dThai+dot(faceThai,vec2(.999965585,.008296352));
     if(dThai>2.466&&dThai<15.423&&abs(hThai)<.002&&P.y>0.&&P.y<16.74){
       vec2 cellThai=vec2((15.421-dThai)*(11./12.955),(16.72-P.y)*(7./16.72));
       vec2 gapThai=abs(fract(cellThai+.5)-.5);
       vec2 aaThai=clamp(fwidth(cellThai),vec2(.0005),vec2(.5));
       vec2 lineThai=1.-smoothstep(vec2(0.),vec2(.013,.0065)+aaThai*.64,gapThai);
       lineThai*=min(vec2(1.),vec2(.022,.011)/aaThai);
       float railThai=max(lineThai.x,lineThai.y);
       // 昼は鏡の板。板ごとのわずかな傾きで空と向かいの棟（黒と赤の壁）と床が切れ切れに映る（歩行動画 UNreDSyWEkE の6〜28秒、660-1）。
       vec2 tiltThai=fract(sin(vec2(dot(floor(cellThai),vec2(127.1,311.7)),dot(floor(cellThai),vec2(269.5,183.3))))*43758.5)-.5;
       vec3 rayThai=normalize(reflect(-view,${wall.fragmentShader.includes('vec3 thaiWarp(')?'thaiWarp(n,cellThai,tiltThai)':'normalize(n+vec3(0.,tiltThai.y*.018,tiltThai.x*.022))'}));
       vec3 mirrorThai=${wall.fragmentShader.includes('vec3 thaiSeen(')?'thaiSeen(P,rayThai)':'atmosphere(vec3(rayThai.x,max(rayThai.y,.015),rayThai.z))*.80'};
       float reachThai=rayThai.x>.02?(5.6-P.x)/rayThai.x:1e4;
       vec3 hitThai=P+rayThai*reachThai;
       if(rayThai.x>.02&&hitThai.y<9.2&&hitThai.y>0.&&hitThai.z>-300.&&hitThai.z< -190.){
         // 向かいのトルコ館。赤い縦材は約0.3m間隔で、離れると一つの赤い面に溶ける。
         float finThai=fract(hitThai.z*3.3),softThai=clamp(fwidth(hitThai.z*3.3)*1.4,.02,1.);
         float bandThai=mix(smoothstep(.45-.2*softThai,.45+.2*softThai,finThai),.55,smoothstep(.35,.9,softThai));
         mirrorThai=mix(vec3(.050,.054,.062),vec3(.42,.040,.045),bandThai*step(1.1,hitThai.y))*(.75+.25*smoothstep(0.,6.,hitThai.y));
       }${wall.fragmentShader.includes('vec3 thaiSeen(')?'':`else if(rayThai.y<0.&&(rayThai.x<=.02||hitThai.y<=0.)){
         mirrorThai=vec3(.43,.42,.41);
       }`}
       mirrorThai=mix(mirrorThai,vec3(.33,.37,.42),.10);
       mirrorThai*=1.-.52*railThai;
       ${wall.fragmentShader.includes('vec3 thaiGable(')?`mirrorThai=thaiGable(P,rayThai,mirrorThai,power);
       mirrorThai=mix(mirrorThai,vec3(.50,.51,.50)*mix(1.,.035,power),.30*thaiLace(vec2(dThai,P.y)));
       result=mirrorThai;`:`result=mix(mirrorThai*mix(1.,.30,after),result,power);`}
       result=mix(result,vec3(.009,.015,.025)+${wall.fragmentShader.includes('vec3 thaiGable(')?'1.':'.065'}*result,power);
       result=mix(result,result*mix(.48,1.,power)+vec3(.122,.138,.156)*power,railThai);
     }
   }
   if(power>0.&&P.y>11.2&&P.y<14.30&&P.x< -24.9&&P.x> -25.7){
     vec2 deltaThai=P.xz+vec2(8.734381,270.326599);
     float thaiD=dot(deltaThai,vec2(.008296352,-.999965585));
     float thaiDepth=15.528+.10638*thaiD+dot(deltaThai,vec2(.999965585,.008296352));
     if(thaiD>8.45&&thaiD<13.06&&thaiDepth>.004&&thaiDepth<.104){
       result+=power*vec3(1.38,2.15,2.65)*(.14+.86*smoothstep(.091,.100,thaiDepth));
     }
   }
   if(any(isnan(result))`)
  wall.needsUpdate=true
 }
}

import * as T from './lib/three.module.min.js'
// タイ館入口の象形の外構装飾。元の3箱の基底長辺と天端を基準にする。
export function thaiCourt(scene,ring,light){
 const mesh=ring.find(m=>m.userData.group===205),g=mesh?.geometry
 if(g?.attributes.position.count!==51185||scene.getObjectByName('C12 入口の装飾'))return
 const p=g.attributes.position,I=g.index.array,drop=[],pts=[],rgb=[],uv=[]
 const shapes=[
  [-13.55,-275.74,-.744,-.668,4.32,1.62,.55630,2.73],
  [-20.355,-283.73,.261,-.965,3.38,1.38,.61686,2.11],
  [-20.395,-280.455,.630,-.777,2.05,.95,.61686,1.38]
 ]
 const nearby=[]
 for(let i=0;i<I.length;i+=3){
  const j=I[i],x=p.getX(j)
  if(x< -22||x> -11)continue
  const z=p.getZ(j)
  if(z> -273||z< -286)continue
  nearby.push(i)
 }
 for(const [x,z,c,s,l,b,y,top] of shapes){
  const before=drop.length
  const inside=i=>{
   const a=p.getX(i)-x,d=p.getZ(i)-z,h=p.getY(i)
   return Math.abs(a*c+d*s)<l*.5+.03&&Math.abs(d*c-a*s)<b*.5+.03&&(Math.abs(h-top)<.016||Math.abs(h+.01)<.024)
  }
  for(const i of nearby){
   const j=I[i],k=I[i+1],m=I[i+2]
   if(j!==k&&j!==m&&k!==m&&inside(j)&&inside(k)&&inside(m)&&Math.max(p.getY(j),p.getY(k),p.getY(m))>top-.02)drop.push(i)
  }
  if(drop.length-before!==10)return
  const v=(u,h,r)=>[x+l*u*c-b*r*s,y+(top-y)*h,z+l*u*s+b*r*c]
  function tri(a,b,c,t){
   pts.push(...a,...b,...c)
   for(const q of [a,b,c])uv.push((q[1]-y)/(top-y),t)
   for(let n=0;n<3;n++)rgb.push(.80*t,.543*t,.289*t)
  }
  // 横断面をつなぎ、打ち出しの稜を共有しない平面で仕上げる。
  function skin(rows,n,t,up=false){
   let prev
   for(const [u,h,r,w,d] of rows){
    const loop=[]
    for(let j=0;j<n;j++){
     const a=(j+.5)*Math.PI*2/n,f=Math.cos(a)*w
     loop.push(v(u+(up?f:0),h+(up?0:f),r+Math.sin(a)*d))
    }
    if(prev)for(let j=0;j<n;j++){
     const k=(j+1)%n,A=prev[j],B=prev[k],C=loop[k],D=loop[j]
     if(up&&rows[0][1]<rows.at(-1)[1]){tri(A,C,B,t);tri(A,D,C,t)}else{tri(A,B,C,t);tri(A,C,D,t)}
    }
    prev=loop
   }
   for(const row of [rows[0],rows.at(-1)]){
    const [u,h,r,w,d]=row
    const f=j=>{const a=(j+.5)*Math.PI*2/n;return v(u+(up?Math.cos(a)*w:0),h+(up?0:Math.cos(a)*w),r+Math.sin(a)*d)}
    const rev=(row===rows[0])!==(up&&rows[0][1]<rows.at(-1)[1])
    for(let i=1;i<n-1;i++)rev?tri(f(0),f(i+1),f(i),t):tri(f(0),f(i),f(i+1),t)
   }
  }
  skin([[-.49,.61,0,.13,.16],[-.416,.64,0,.29,.34],[-.272,.685,0,.337,.45],[-.068,.661,0,.327,.456],[.088,.65,0,.301,.383],[.18,.667,0,.184,.22]],10,.94)
  skin([[.071,.698,0,.17,.25],[.171,.736,0,.276,.357],[.265,.72,0,.249,.31],[.328,.665,0,.139,.167]],9,1.02)
  for(const j of [-1,1]){
   for(const i of [-.33,.056]){
    const a=i+.026*j
    skin([[a,.0,.232*j,.059,.146],[a,.09,.232*j,.051,.128],[i,.284,.216*j,.056,.14],[i,.556,.205*j,.098,.212]],7,.83,true)
   }
   skin([[.035,.693,.38*j,.068,.055],[.08,.712,.415*j,.245,.089],[.168,.743,.371*j,.221,.091],[.217,.77,.308*j,.075,.041]],7,.91)
  }
  skin([[.299,.73,0,.041,.129],[.332,.606,0,.052,.144],[.357,.413,0,.036,.099],[.386,.217,0,.029,.075],[.438,.097,0,.023,.057],[.489,.073,0,.019,.048]],7,.96,true)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,light.material(5,null,[1,1,1],true))
 const mat=m.material
 if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   float thaiUp=clamp(.55-.34*n.y+.21*n.x-.19*n.z,.04,1.);
   float thaiBase=clamp(U.x*6.,0.,1.);
   result*=.48+.52*thaiBase;
   result+=power*vec3(1.,.535,.193)*U.y*(.087+.58*thaiUp*thaiUp)*(.49+.51*thaiBase);
   if(any(isnan(result))`)
 m.name='C12 入口の装飾'
 for(const i of drop)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 scene.add(m)
}
