// タイ館の正面まわり。重なった瓦の屋根、木の箱を積んだ棚、舞台の飾り、離れて見た時の鏡の壁。
// 屋根の高さと棚の穴の位置は、会場の形状データに元からある面から読み取った値。瓦の段数（約17段）、のこぎり形の小口、色は協会の360度実写 756-3、486-1。
// 棚と舞台は 486-0、662-0。棚の板の厚さと奥の板の位置、飾り綱の本数、花の種類は写真からの近似。
import * as T from './lib/three.module.min.js'
// 段の下端の位置X、奥行きの位置Z、そこでの高さ(cm)。屋根の面から読み直し、折れる所に点を置いた
const edge=[-4.75,-6.05,-7.36,-8.65,-9.92,-11.18,-12.43,-13.66,-14.86,-16.03,-17.15,-18.24,-19.26,-20.25,-21.15,-22.05,-22.88,-23.6,-24.25]
const zs=[-272.6,-271.5,-270.6,-269.8,-268,-264,-256,-248,-240,-232,-224,-217,-213,-211,-209,-207.6,-206.4]
const high=[[396,403,409,412,413,413,410,410,410,410,410,410,410,410,410,410,410],[400,413,424,428,428,430,434,437,441,444,446,444,443,434,419,419,419],[419,432,444,447,448,450,455,461,467,473,479,485,488,472,448,434,425],[439,455,468,472,474,477,484,493,502,512,521,529,534,513,480,462,450],[462,481,497,502,504,509,519,529,541,553,566,576,583,557,517,496,480],[490,511,531,537,540,546,559,572,585,599,614,627,634,606,562,538,519],[522,547,571,578,582,589,604,620,635,650,666,681,690,660,614,588,570],[562,590,617,625,629,637,653,669,687,706,724,740,749,721,674,652,635],[608,641,669,678,682,691,709,728,747,766,785,802,812,786,747,726,712],[662,698,729,738,742,752,772,792,813,835,853,868,877,858,828,813,802],[725,763,794,803,809,820,843,863,881,905,929,941,948,935,915,908,903],[798,837,868,877,882,894,918,944,971,985,1009,1021,1025,1018,1006,995,988],[880,916,948,956,961,976,1006,1022,1052,1081,1088,1094,1098,1099,1101,1102,1103],[971,1006,1036,1044,1050,1063,1093,1127,1145,1171,1197,1220,1233,1239,1246,1250,1254],[1066,1099,1126,1133,1140,1156,1193,1212,1249,1286,1323,1355,1374,1383,1392,1399,1404],[1173,1202,1225,1232,1241,1254,1289,1326,1363,1400,1437,1469,1488,1497,1506,1513,1518],[1280,1305,1325,1331,1339,1356,1390,1424,1458,1492,1526,1556,1573,1581,1590,1596,1601],[1380,1400,1415,1421,1430,1449,1487,1525,1563,1601,1639,1672,1691,1701,1710,1717,1723],[1471,1487,1500,1507,1523,1559,1631,1703,1775,1847,1919,1982,2018,2036,2054,2067,2078]]
const z0=-272.6,z1=-206.4
// 棚の穴 [底の高さ,中心X,中心Z,幅,奥行きの向き(度)]。高さ.405、奥行き1.10。
const holes=[[0.04,-2.31,-278.35,0.41,35.4],[0.04,0.21,-292.67,0.42,20.9],[0.04,0.22,-293.21,0.4,21.2],[0.04,0.23,-293.76,0.41,21.2],[0.04,0.24,-294.31,0.42,20.7],[0.04,0.26,-294.85,0.41,21.2],[0.04,0.29,-295.39,0.4,21.2],[0.04,0.36,-295.92,0.42,20.7],[0.04,0.42,-296.45,0.41,20.9],[0.04,0.47,-296.98,0.42,21.2],[0.04,0.54,-297.5,0.43,20.7],[0.04,0.6,-298.03,0.41,20.7],[0.04,0.69,-298.55,0.42,20.6],[0.04,0.79,-299.06,0.42,20.7],[0.35,0.21,-292.11,0.41,21.2],[0.55,-2.31,-278.35,0.41,35.4],[0.55,-2.02,-278.76,0.42,35.0],[0.55,-1.72,-279.18,0.42,35.0],[0.55,-1.43,-279.6,0.42,35.1],[0.55,-1.13,-280.02,0.41,35.7],[0.55,0.21,-292.67,0.42,20.9],[0.55,0.22,-293.21,0.4,21.2],[0.55,0.23,-293.76,0.41,21.2],[0.55,0.24,-294.31,0.42,20.7],[0.55,0.26,-294.85,0.41,21.2],[0.55,0.29,-295.39,0.4,21.2],[0.55,0.36,-295.92,0.42,20.7],[0.55,0.42,-296.45,0.41,20.9],[0.55,0.47,-296.98,0.42,21.2],[0.55,0.54,-297.5,0.43,20.7],[0.55,0.6,-298.03,0.41,20.7],[0.55,0.69,-298.55,0.42,20.6],[0.55,0.79,-299.06,0.42,20.7],[0.85,0.21,-292.11,0.41,21.2],[1.05,-2.31,-278.35,0.41,35.4],[1.05,-2.02,-278.76,0.42,35.0],[1.05,-1.72,-279.18,0.42,35.0],[1.05,-1.43,-279.6,0.42,35.1],[1.05,-1.13,-280.02,0.41,35.7],[1.05,0.21,-292.67,0.42,20.9],[1.05,0.22,-293.21,0.4,21.2],[1.05,0.23,-293.76,0.41,21.2],[1.05,0.24,-294.31,0.42,20.7],[1.05,0.26,-294.85,0.41,21.2],[1.05,0.29,-295.39,0.4,21.2],[1.05,0.36,-295.92,0.42,20.7],[1.05,0.42,-296.45,0.41,20.9],[1.05,0.47,-296.98,0.42,21.2],[1.05,0.54,-297.5,0.43,20.7],[1.36,0.02,-291.63,0.4,21.4],[1.36,0.1,-291.05,0.43,20.9],[1.36,0.18,-290.48,0.41,20.7],[1.36,0.21,-292.11,0.41,21.2],[1.36,0.25,-289.89,0.4,20.9],[1.36,0.35,-289.3,0.41,20.9],[1.36,0.64,-288.64,0.41,20.7],[1.56,-1.72,-279.18,0.42,35.0],[1.56,-1.43,-279.6,0.42,35.1],[1.56,-1.13,-280.02,0.41,35.7],[1.56,0.21,-292.67,0.42,20.9],[1.56,0.22,-293.21,0.4,21.2],[1.56,0.23,-293.76,0.41,21.2],[1.56,0.24,-294.31,0.42,20.7],[1.56,0.26,-294.85,0.41,21.2],[1.56,0.29,-295.39,0.4,21.2],[1.56,0.36,-295.92,0.42,20.7],[1.56,0.42,-296.45,0.41,20.9],[1.56,0.47,-296.98,0.42,21.2],[1.56,0.54,-297.5,0.43,20.7],[1.86,0.02,-291.63,0.4,21.4],[1.86,0.1,-291.05,0.43,20.9],[1.86,0.18,-290.48,0.41,20.7],[1.86,0.21,-292.11,0.41,21.2],[1.86,0.25,-289.89,0.4,20.9],[1.86,0.35,-289.3,0.41,20.9],[1.86,0.64,-288.64,0.41,20.7],[2.06,-1.72,-279.18,0.42,35.0],[2.06,-1.43,-279.6,0.42,35.1],[2.06,-1.13,-280.02,0.41,35.7],[2.06,0.21,-292.67,0.42,20.9],[2.06,0.22,-293.21,0.4,21.2],[2.06,0.23,-293.76,0.41,21.2],[2.06,0.24,-294.31,0.42,20.7],[2.37,0.02,-291.63,0.4,21.4],[2.37,0.1,-291.05,0.43,20.9],[2.37,0.18,-290.48,0.41,20.7],[2.37,0.21,-292.11,0.41,21.2],[2.37,0.25,-289.89,0.4,20.9],[2.37,0.35,-289.3,0.41,20.9],[2.37,0.64,-288.64,0.41,20.7],[2.87,0.02,-291.63,0.4,21.4],[2.87,0.1,-291.05,0.43,20.9],[2.87,0.18,-290.48,0.41,20.7],[2.87,0.21,-292.11,0.41,21.2],[2.87,0.25,-289.89,0.4,20.9],[2.87,0.35,-289.3,0.41,20.9],[2.87,0.64,-288.64,0.41,20.7]]
const mixin=(m,at,add)=>{if(!m.fragmentShader.includes(at))return m;m.fragmentShader=m.fragmentShader.replace(at,add+at);return m}
function maker(){
 const P=[],C=[],I=[]
 const quad=(a,b,c,d,t,u=t)=>{const n=P.length/3;P.push(...a,...b,...c,...d);C.push(...t,...t,...u,...u);I.push(n,n+1,n+2,n,n+2,n+3)}
 const tri=(a,b,c,t)=>{const n=P.length/3;P.push(...a,...b,...c);C.push(...t,...t,...t);I.push(n,n+1,n+2)}
 const mesh=(name,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,mat);o.name=name;o.castShadow=o.receiveShadow=true;return o}
 return {quad,tri,mesh,P,C,I}
}
const level=(k,z)=>{let i=0;while(i<zs.length-2&&z>zs[i+1])i++;const t=Math.max(-.5,Math.min(1.2,(z-zs[i])/(zs[i+1]-zs[i])));return (high[k][i]*(1-t)+high[k][i+1]*t)*.01}
// 鏡の壁の面の位置X
const wallX=z=>-24.75+(z+272)*.0985
// 鏡の壁に突き当たる位置
const wallZ=x=>x>-18?z1:Math.min(z1,-272+(x+24.75)/.0985)
function tiles(root,light){
 const {quad,tri,mesh}=maker(),pitch=.215
 for(let k=0;k<edge.length-1;k++){
  const xa=edge[k],xb=edge[k+1],front=z0-.14+(k?0:3.225),end=wallZ(xa)-(k?0:2.4),n=Math.max(1,Math.floor((end-front)/pitch))
  const at=(z,t,lift)=>[xa+(xb-xa)*t,level(k,z)*(1-t)+level(k+1,z)*t+lift,z]
  for(let i=0;i<n;i++){
   const a=front+i*pitch,m=a+pitch/2,b=a+pitch,s=.90+.20*(((i*47+k*29)%17)/16),t=[.56*s,.365*s,.262*s],d=[.33*s,.185*s,.125*s]
   // 下端の小口は、逆三角形の歯が並ぶ。間は奥まった影（来場者3人の写真）
   const A=at(a,-.03,.175),B=at(b,-.03,.175),M=[at(m,-.03,0)[0]-.03,at(m,-.03,0)[1]-.075,m],ta=Math.min(1.02,(wallX(a)-xa)/(xb-xa)),tb=Math.min(1.02,(wallX(b)-xa)/(xb-xa)),U=at(a,ta,.035),V=at(b,tb,.035)
   if(tb<=0)continue
   quad(A,U,V,B,t);tri(A,B,M,d)
   const r0=at(a,.05,.15),r1=at(b,.05,.15);quad([r0[0],r0[1]-.27,a],r0,r1,[r1[0],r1[1]-.27,b],[.10,.060,.040])
  }
  // 妻側の小口。段の厚みが下端ほど厚い。  // 平らな蓋が付いた、厚みのある箱（奥行き0.34m）
  const z9=front-(k?.25:.02),z8=front+.20,p=at(z9,-.05,.200),q=at(z9,.98,.045),p8=at(z8,-.05,.200),q8=at(z8,.98,.045),lo=(e,h)=>[e[0],e[1]-h,e[2]],e1=[.49,.230,.125],e2=[.36,.165,.090]
  quad(lo(p,.07),lo(q,.07),q8,p8,[.58,.385,.280]);quad(lo(p,.62),lo(q,.40),lo(q,.07),lo(p,.07),e1);quad(lo(p8,.62),lo(p,.62),lo(p,.07),p8,e2);quad(lo(p,.62),lo(p8,.62),lo(q8,.40),lo(q,.40),e2)
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 mixin(m,'float lambert=sat(dot(n,sun));',`
   float awayTile=length(cameraPosition-P),cellTile=(P.z+272.74)/.215,lineTile=.5-abs(fract(cellTile)-.5),aaTile=clamp(fwidth(cellTile),.01,1.);
   // 色は来場者5人の写真と大阪市の空中写真の、赤・緑・青の比に合わせる
   base*=vec3(1.42,1.676,1.803)*mix(1.,mix(.50,1.,smoothstep(.09,.13+aaTile,lineTile)),(1.-smoothstep(.3,1.,aaTile))*step(-272.5,P.z))*mix(1.03,.93,smoothstep(.3,1.,aaTile))*(.90+.22*texture2D(grain,vec2(P.z*.9,P.x*.13)).g);
 `)
 root.add(mesh('タイ館・重なった瓦の屋根',m))
}
function shelves(root,light){
 const {quad,mesh}=maker(),board=.022,D=.55
 for(const [y,x,z,w,deg]of holes){
  const c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180),h=.405,W=w/2+.045,k=.92+.16*(((x*91+z*57+y*33)%1+1)%1)
  // uは奥行き、vは幅。表は-u側（前庭）と+u側（トルコ館側）の両方。
  const p=(u,v,q)=>[x+c*u-s*v,y+q,z+s*u+c*v],wood=[.56*k,.335*k,.215*k],dark=[.40*k,.235*k,.15*k],back=[.115,.108,.10],inside=[.30*k,.235*k,.19*k]
  const b=board,H=h+.052,o=W,i=o-b*1.05
  for(const e of [-1,1]){
   const f=e*(D+.012),g=e*.06,F=(v0,v1,q0,q1)=>quad(p(f,v0,q0),p(f,v1,q0),p(f,v1,q1),p(f,v0,q1),wood)
   F(-o,o,-.052,-.052+b*1.5);F(-o,o,H-b*1.5,H);F(-o,-i,-.052,H);F(i,o,-.052,H)
   const l=-.052+b*1.5,t=H-b*1.5
   quad(p(f,-i,l),p(f,i,l),p(g,i,l),p(g,-i,l),inside,back);quad(p(f,-i,t),p(f,i,t),p(g,i,t),p(g,-i,t),dark,back)
   quad(p(f,-i,l),p(f,-i,t),p(g,-i,t),p(g,-i,l),inside,back);quad(p(f,i,l),p(f,i,t),p(g,i,t),p(g,i,l),inside,back)
   quad(p(g,-i,l),p(g,i,l),p(g,i,t),p(g,-i,t),back)
  }
  for(const e of [-o,o])quad(p(-D-.012,e,-.052),p(D+.012,e,-.052),p(D+.012,e,H),p(-D-.012,e,H),wood)
  quad(p(-D-.012,-o,H),p(D+.012,-o,H),p(D+.012,o,H),p(-D-.012,o,H),wood)
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 mixin(m,'float lambert=sat(dot(n,sun));',`
   base*=.86+.28*texture2D(grain,vec2(dot(P.xz,vec2(.37,.93))*.35+P.y*.09,P.y*2.7+dot(P.xz,vec2(.93,-.37))*.6)).g;
 `)
 root.add(mesh('タイ館前・木の箱を積んだ棚',m))
}
// 舞台。床の高さ1.12の縁に、白い飾り綱、足元の花、照明の塔、画面と左右の幕。
const stage=[[-1.76,-293.29],[-5.84,-288.9],[-6.6,-286.32],[-6.47,-282.93],[-.33,-277.21]],DECK=1.12
function dressing(root,light,ground,tuft){
 const {quad,mesh}=maker(),cream=[.74,.72,.67],black=[.045,.047,.052]
 const bar=(a,b,r,t)=>{
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,u=Math.abs(d[1])/l>.9?[1,0,0]:[0,1,0]
  let e=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const m=Math.hypot(...e);e=e.map(v=>v/m*r)
  let f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]].map(v=>v/l)
  const p=(q,i)=>{const h=i*Math.PI/2+.785;return q.map((v,k)=>v+Math.cos(h)*e[k]+Math.sin(h)*f[k])}
  for(let i=0;i<4;i++)quad(p(a,i),p(b,i),p(b,i+1),p(a,i+1),t)
 }
 const box=(x0,x1,y0,y1,za,zb,t)=>{
  const c=[[x0,za],[x1,za],[x1,zb],[x0,zb]]
  for(let i=0;i<4;i++){const [a,b]=c[i],[d,e]=c[(i+1)%4];quad([a,y0,b],[d,y0,e],[d,y1,e],[a,y1,b],t)}
  quad(...c.map(([a,b])=>[a,y1,b]),t);quad(...c.map(([a,b])=>[a,y0,b]),t)
 }
 const leaves=[],blooms=[];let seed=73;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let j=1;j<stage.length;j++){
  const [a,b]=stage[j-1],[c,d]=stage[j],l=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(l/1.42)),u=[(c-a)/l,(d-b)/l]
  // 外向き
  let o=[u[1],-u[0]];if((a+c)/2*o[0]+((b+d)/2)*o[1]<-1.5*o[0]-285.5*o[1])o=[-o[0],-o[1]]
  const p=(s,y,q)=>[a+u[0]*s+o[0]*q,y,b+u[1]*s+o[1]*q]
  // 舞台の側面は赤みのある合板。約1.8mごとに継ぎ目。
  for(let i=0,k=Math.max(1,Math.round(l/1.8));i<k;i++){const t=.95+.10*((i*7+j*3)%5)/4,w=[.50*t,.295*t,.19*t];quad(p(l*i/k+.003,-.06,.018),p(l*(i+1)/k-.003,-.06,.018),p(l*(i+1)/k-.003,DECK+.006,.018),p(l*i/k+.003,DECK+.006,.018),w)}
  for(let i=0;i<n;i++){
   const s0=l*i/n,s1=l*(i+1)/n
   for(const [drop,rad,out]of [[.16,.011,.03],[.30,.021,.045],[.43,.011,.035]]){
    let q=p(s0,DECK-.06,out);for(let k=1;k<=10;k++){const t=k/10,e=p(s0+(s1-s0)*t,DECK-.06-drop*4*t*(1-t),out+.02*Math.sin(t*Math.PI));bar(q,e,rad,cream);q=e}
   }
   // 結び目の花飾りと房
   for(let k=0;k<8;k++){const h=k*Math.PI/4,e=[Math.cos(h)*.085,Math.sin(h)*.085];bar(p(s0,DECK-.07,.05),p(s0+e[0],DECK-.07+e[1],.045),.019,cream)}
   bar(p(s0,DECK-.12,.05),p(s0,DECK-.30,.05),.018,cream);bar(p(s0,DECK-.30,.05),p(s0,DECK-.42,.05),.034,[.66,.63,.57])
  }
  for(let s=.1;s<l;s+=.15){const q=p(s+(r()-.5)*.1,0,.10+.34*r()),big=Math.sin(s*1.9+j*2)>.35;if(r()<(big?.8:.34))leaves.push([q[0],q[2],(big?.30:.16)*(.8+.4*r()),r()*6.3]);for(let k=0;k<(big?3:2);k++){const e=p(s+(r()-.5)*.2,0,.06+.46*r());blooms.push([e[0],(big?.12+.36*r():.05+.07*r()),e[2],.026+.026*r()])}}
 }
 // 画面。元の板（高さ2.9m）を前から覆う。中央は消えた黒い画面、左右は淡い青紫の幕。
 const face=(t0,t1,y0,y1,off,t)=>{const A=[-1.44-off,-280.55],B=[-.64-off,-288.55],q=(k,y)=>[A[0]+(B[0]-A[0])*k,y,A[1]+(B[1]-A[1])*k];quad(q(t0,y0),q(t1,y0),q(t1,y1),q(t0,y1),t)}
 face(.13,.87,1.24,4.16,.02,[.052,.056,.064]);face(0,.13,1.14,4.20,.03,[.42,.47,.72]);face(.87,1,1.14,4.20,.03,[.42,.47,.72])
 for(let i=0;i<=6;i++)for(let j=0;j<=5;j++){const y=1.24+j*.584,t=.13+i*.1233;if(j<5)face(t-.0006,t+.0006,y,y+.584,.024,[.02,.02,.024]);if(i<6)face(t,t+.1233,y-.004,y+.004,.024,[.02,.02,.024])}
 // 裏の骨組み
 for(let i=0;i<=5;i++){const x=-1.36+.8*i/5,z=-280.55-8*i/5;bar([x,DECK,z],[x,4.2,z],.03,black);bar([x+1.05,DECK,z+.1],[x,3.9,z],.025,black)}
 // 照明の塔
 for(const [x,z,y0,y1]of [[-5.12,-290.55,ground(-5.12,-290.55),5.0],[-5.75,-282.45,DECK,5.0],[-1.2,-279.9,DECK,4.7]]){
  const w=.15,c=[[x-w,z-w],[x+w,z-w],[x+w,z+w],[x-w,z+w]]
  for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];bar([a[0],y0,a[1]],[a[0],y1,a[1]],.024,black);const n=Math.round((y1-y0)/.32);for(let k=0;k<n;k++){const p=y0+(y1-y0)*k/n,q=y0+(y1-y0)*(k+1)/n;bar(k%2?[a[0],p,a[1]]:[b[0],p,b[1]],k%2?[b[0],q,b[1]]:[a[0],q,a[1]],.010,black)}}
  box(x-.34,x+.34,y0,y0+.03,z-.34,z+.34,black)
  box(x-.24,x+.24,y1,y1+.05,z-.24,z+.24,black)
  // 首振りの灯体2台、箱形のスピーカー
  bar([x,y1+.05,z],[x,y1+.30,z],.085,black);bar([x-.10,y1+.42,z-.12],[x+.12,y1+.36,z+.20],.13,[.06,.062,.068])
  bar([x-.36,y1-.28,z],[x+.05,y1-.22,z],.10,[.06,.062,.068]);box(x+.18,x+.60,y1-1.02,y1-.38,z-.20,z+.22,[.075,.078,.085])
 }
 // 画面の横の音響の箱
 box(-1.3,-.8,DECK,DECK+.42,-289.7,-289.0,black);box(-.9,-.55,2.3,3.2,-289.6,-289.2,[.07,.072,.078]);bar([-.72,DECK,-289.4],[-.72,2.3,-289.4],.025,black)
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 root.add(mesh('タイ館前の舞台・飾り綱と照明の塔',m))
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 const green=new T.InstancedMesh(tuft(5521,34,.040,.8,[[.16,.30,.10],[.22,.38,.13],[.28,.42,.16]]),leaf,leaves.length)
 leaves.forEach(([x,z,s,a],i)=>green.setMatrixAt(i,M.compose(at.set(x,ground(x,z),z),Q.setFromAxisAngle(up,a),size.set(s,s*1.15,s))))
 const petal=new T.IcosahedronGeometry(1,0),white=new T.InstancedMesh(petal,light.material(9,null,[.86,.85,.82]),blooms.length)
 blooms.forEach(([x,y,z,s],i)=>white.setMatrixAt(i,M.compose(at.set(x,ground(x,z)+y,z),Q.setFromAxisAngle(up,i),size.set(s*1.5,s*.8,s*1.5))))
 for(const [o,n]of [[green,'舞台の足元の葉'],[white,'舞台の足元の白い花']]){o.computeBoundingSphere();o.name=n;root.add(o)}
}
// 元の形で棚を塞いでいた塊と、棚の穴の裏返しの箱を畳む。
function clearShelf(scene){
 const g=scene.children.find(m=>m.userData.group===205)?.geometry,p=g?.attributes.position,I=g?.index?.array
 if(!I||p.count!==51185)return false
 const hit=i=>{const x=p.getX(i),z=p.getZ(i);return (x>-.6&&x<1.41&&z>-299.52&&z<-288.18)||(x>-2.93&&x<-.52&&z>-280.57&&z<-277.8)}
 let n=0
 for(let t=0;t<I.length;t+=3)if(I[t]!==I[t+1]&&hit(I[t])&&hit(I[t+1])&&hit(I[t+2])&&Math.max(p.getY(I[t]),p.getY(I[t+1]),p.getY(I[t+2]))>.05){I[t+1]=I[t+2]=I[t];n++}
 g.index.needsUpdate=true
 return n>0
}
// 鏡の壁の続きと屋根の縁の色。近景にも、離れて見る軽い形にも同じ式を使う。
export function thaiSkin(meshes,far=false){
 for(const o of meshes){
  const m=o.material,gable=far||o.userData.label==='3-7-0';if(!m?.fragmentShader||m.fragmentShader.includes('thaiEaves')||!m.fragmentShader.includes('void main(){'))continue
  // 鏡に映る周り。手前は淡い敷石と植え込み、その先に木のリング、白い軒と屋上の草、空。TECTURE MAG（昼）、HETGALLERY（昼、2枚）、487-1と759-0で共通。
  m.fragmentShader=m.fragmentShader.replace('void main(){',`
  vec3 thaiSeen(vec3 p,vec3 r){
   vec3 c=atmosphere(vec3(r.x,max(r.y,.015),r.z))*.80;
   float qa=dot(r.xz,r.xz)+1e-6,qb=dot(p.xz,r.xz),qc=dot(p.xz,p.xz)-92416.,tR=qc<0.?(-qb+sqrt(qb*qb-qa*qc))/qa:1e5,yR=p.y+r.y*tR,tF=r.y<-.0005?(p.y-.03)/-r.y:1e5;
   if(tF<tR&&tF<400.){
    vec2 g=p.xz+r.xz*tF;c=vec3(.52,.50,.475)*(.86+.28*texture2D(grain,g*.09).g);
    if(g.x<-30.)c=mix(vec3(.40,.49,.52),vec3(.22,.30,.32),smoothstep(.62,.70,fract(g.y*.55)))*step(-291.,g.y)+c*step(g.y,-291.);
    vec2 e1=mat2(.96,-.28,.28,.96)*(g-vec2(-13.,-281.))/vec2(8.,1.9),e2=mat2(.86,-.51,.51,.86)*(g-vec2(-21.,-290.))/vec2(5.,1.7);float dE=min(length(e1),length(e2));
    if(dE<1.)c=dE>.84?vec3(.47,.31,.20):vec3(.15,.21,.08)*(.6+.9*texture2D(grain,g*.4).g);
    if(g.x>5.6&&g.x<22.)c=vec3(.63,.64,.65);else if(g.x>=22.)c=mix(vec3(.20,.205,.21),vec3(.60,.61,.62),step(.55,fract(g.x*.071+floor(g.y*.09)*.37)))*(.85+.3*texture2D(grain,g*.05).g);
    float bed=smoothstep(.0,.5,texture2D(grain,g*.045+.31).r-.47);
    c=mix(c,vec3(.14,.20,.08),.75*bed*step(-296.,g.y));c=mix(c,vec3(.27,.31,.27),smoothstep(60.,260.,tF));
   }else if(tR<400.&&yR<17.){
    vec2 hR=p.xz+r.xz*tR;float u=atan(hR.x,-hR.y)*84.4,wR=smoothstep(.05,.26,fwidth(u)),post=smoothstep(.70,.74,fract(u)),beam=smoothstep(.72,.76,fract(yR/3.05+.1));
    c=yR>14.6?vec3(.20,.29,.09):yR>12.6?vec3(.70,.70,.68):mix(vec3(.085,.055,.040),vec3(.40,.235,.135),mix(max(post,beam),.48,wR))*(.85+.3*texture2D(grain,vec2(u,yR*.2)).g);
   }else if(r.y<.05)c=mix(vec3(.16,.22,.10),c,smoothstep(-.01,.05,r.y));
   return c;
  }
  // 板の1枚ごとのわずかな傾きと、薄い板のゆるい波
  vec3 thaiWarp(vec3 n,vec2 cell,vec2 tilt){
   // 映り込みは板の継ぎ目でずれ、板の中のうねりは小さい（HETGALLERY 2・3・5枚目）。
   vec2 w=vec2(sin(cell.x*2.7+1.7*sin(cell.y*1.9)+tilt.x*9.),sin(cell.y*4.3+1.3*sin(cell.x*2.1)+tilt.y*9.));
   return normalize(n+vec3(-n.z,0.,n.x)*(tilt.x*.012+w.x*.0055)+vec3(0.,1.,0.)*(tilt.y*.009+w.y*.0065));
  }
${gable?`  // 鏡に映る妻面のガラス、軒、瓦の屋根、木彫りの象。HETGALLERY（昼 2・3・5・25枚目、夜 7・8・23枚目）と歩行動画 UNreDSyWEkE、487番で共通。
  float thaiTop(float u){return 3.662+u*(.21+u*(.01351+u*(.000447+u*.0000254)));}
  vec3 thaiGable(vec3 p,vec3 r,vec3 back,float power){
   float best=1e4;vec3 c=back*mix(1.,.30,after)*(1.-power);
   if(r.z>.002){
    float t1=max(0.,(-272.7-p.z)/r.z),t2=(-270.33-p.z)/r.z,t=t1;vec3 q=p+r*t1;float u=-8.73-q.x,h=thaiTop(u);
    if(p.z<-272.7&&u>-1.&&u<16.&&q.y>h-.55&&q.y<h+1.15){
     float led=1.-smoothstep(.03,.05+fwidth(q.y),abs(q.y-h+.50));
     c=mix(vec3(.50,.30,.195)*(1.-.35*smoothstep(h+.5,h+1.1,q.y)),vec3(.30,.18,.08)+vec3(2.,1.6,1.1)*led,power);best=t1;
    }else if(t2>0.&&q.y<=h-.55){
     vec3 g=p+r*t2;float v=-8.73-g.x,k=thaiTop(v);
     if(v>0.&&v<15.6&&g.y>k){c=mix(vec3(.50,.36,.21),vec3(.80,.52,.24),power);best=t2;}
     else if(v>0.&&v<15.6&&g.y>.02){
      vec2 aa=vec2(fwidth(g.x),fwidth(g.y))+.002;float row=min(min(abs(g.y-.9),abs(g.y-2.41)),min(abs(g.y-3.94),abs(g.y-6.9)));
      float bar=max(1.-smoothstep(.03,.03+aa.x,abs(fract(v/1.11+.5)-.5)*1.11),1.-smoothstep(.028,.028+aa.y,row));
      float slat=.80+.35*fract(sin(floor(v/.74)*12.99)*437.5);
      c=mix(mix(vec3(.055,.058,.062)+.16*vec3(.42,.40,.36)*smoothstep(3.5,.3,g.y),vec3(.24,.24,.235),bar),mix(vec3(.92,.58,.27)*slat*(.62+.38*smoothstep(0.,5.,g.y)),vec3(.10,.08,.06),bar),power);best=t2;
     }
    }else{
     for(int i=0;i<7;i++){q=p+r*(t+.4);u=-8.73-q.x;if(u>-1.&&u<16.&&q.y<thaiTop(u)+1.3){
       float line=abs(fract(u/1.13)-.5),ab=fwidth(u/1.13);c=mix(vec3(.513,.431,.348)*(1.-.45*smoothstep(.40-ab,.46+ab,line)),vec3(.085,.045,.026),power);best=t;break;}t+=2.6;}
    }
   }
   // 象の立つ花壇。れんが色の縁と草の面
   for(int i=0;i<2;i++){
    vec4 e=i==0?vec4(-13.55,-275.74,-.744,-.668):vec4(-20.4,-282.1,.05,-.9987);vec2 R=i==0?vec2(3.3,1.7):vec2(3.6,1.35);
    vec3 o=p-vec3(e.x,0.,e.y);vec2 a=vec2(o.x*e.z+o.z*e.w,-o.x*e.w+o.z*e.z)/R,b=vec2(r.x*e.z+r.z*e.w,-r.x*e.w+r.z*e.z)/R;
    float B=dot(a,b),A=dot(b,b),D=B*B-A*(dot(a,a)-1.),tT=(.56-p.y)/r.y;
    if(tT>.05&&tT<best&&dot(a+b*tT,a+b*tT)<1.){best=tT;c=mix(vec3(.13,.18,.075),vec3(.030,.028,.014),power);}
    else if(D>0.){float tS=(-B-sqrt(D))/A,yS=p.y+r.y*tS;if(tS>.05&&tS<best&&yS<.56&&yS>0.){best=tS;c=mix(vec3(.50,.33,.26),vec3(.075,.046,.032),power);}}
   }
   // 象。胴、頭、前後の脚を丸い塊で映す
   for(int i=0;i<3;i++){
    vec4 e=i==0?vec4(-13.55,-275.74,-.744,-.668):i==1?vec4(-20.355,-283.73,.261,-.965):vec4(-20.395,-280.455,.630,-.777);float s=i==0?1.:i==1?.78:.47;
    for(int j=0;j<5;j++){
     vec3 f=j==4?vec3(1.62,1.12,0.):j==0?vec3(-.42,1.58,0.):j==1?vec3(1.02,1.78,0.):j==2?vec3(-1.25,.72,0.):vec3(.22,.72,0.),w=j==4?vec3(.20,.74,.19):j==0?vec3(1.62,.68,.66):j==1?vec3(.62,.62,.60):vec3(.32,.92,.52);
     vec3 o=p-vec3(e.x+e.z*f.x*s,.56+f.y*s,e.y+e.w*f.x*s);
     vec3 a=vec3(o.x*e.z+o.z*e.w,o.y,-o.x*e.w+o.z*e.z)/(w*s),b=vec3(r.x*e.z+r.z*e.w,r.y,-r.x*e.w+r.z*e.z)/(w*s);
     float B=dot(a,b),A=dot(b,b),D=B*B-A*(dot(a,a)-1.);
     if(D>0.){float t=(-B-sqrt(D))/A;if(t>.05&&t<best+.5){best=t;float up=(a+b*t).y;c=mix(vec3(.62,.40,.21)*(.62+.42*up),vec3(.42,.21,.075)*(.75-.25*up),power);}}
    }
   }
   return c;
  }
  // 鏡の下の段に刷られた、花の形の細かい格子（HETGALLERY 2・23・25枚目）
  float thaiLace(vec2 q){
   vec2 g=vec2(q.x,q.y)/.205;g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float k=f.x+f.y,aa=clamp(fwidth(k),.01,1.);
   float ink=smoothstep(.13-aa,.13+aa,k)*(1.-smoothstep(.40-aa,.40+aa,k))*smoothstep(.03,.03+aa,min(f.x,f.y))*(.55+.45*step(.5,fract(k*7.)));
   return mix(ink,.30,smoothstep(.15,.6,aa))*(1.-smoothstep(9.54,9.56,q.y));
  }
  // D41 テラス席に面した鏡の壁。白い花の形の印刷（来場者2人の写真）。六角の並び、間隔約19cm
  float thaiBloom(vec2 q){
   vec2 s=vec2(1.,1.7320508),g=q/.19,a=mod(g,s)-s*.5,b=mod(g+s*.5,s)-s*.5,c=dot(a,a)<dot(b,b)?a:b;
   float t=mod(atan(c.y,c.x)+.5235988,1.0471976)-.5235988,r=length(c);vec2 w=vec2(r*cos(t),abs(r*sin(t)));
   float aa=clamp(length(fwidth(g))*.7,.004,1.),d=min(min(w.x-.16,.43-w.x),(w.x-.13)*.44-w.y);
   return mix(smoothstep(-aa,aa,d),.25,smoothstep(.22,.55,aa));
  }
  // 鏡に映るテラス席の側: 北の棟、木の柵、西の棟、日傘3張、アスファルト
  vec3 thaiYardSeen(vec3 p,vec3 r){
   vec3 c=thaiSeen(p,r);if(r.x<.02)return c;
   if(r.y<.10)c=mix(vec3(.17,.24,.10),c,smoothstep(.04,.10,r.y));
   float best=1e4,t=r.y<-.0005?-p.y/r.y:1e5;vec3 h;
   if(t<60.){h=p+r*t;c=h.z>-203.3?vec3(.20,.205,.215):vec3(.44,.43,.40);best=t;}
   t=(-6.66-p.x)/r.x;h=p+r*t;
   if(t>0.&&h.z>-203.2&&h.z<-187.&&h.y<3.9&&h.y>.9){
    float u=h.z+203.2-(h.z>-194.4?8.8:0.),k=fract(h.z/.12),a=clamp(fwidth(h.z/.12),.001,1.),v=3.9-h.y;
    c=mix(vec3(.60,.46,.36),vec3(.07,.06,.055),mix(smoothstep(.30,.36,abs(k-.5)),.35,smoothstep(.3,.9,a)));
    if(v>.86&&(abs(u-1.25)<.73||abs(u-3.4)<.77||abs(u-5.75)<.86))c=vec3(.055,.06,.065);
    else if(v>.2&&v<.72&&mod(floor(h.z/.12)+floor(v/.2),2.)<.5)c=vec3(.80,.79,.77);
    best=t;}
   t=(-8.10-p.x)/r.x;h=p+r*t;
   if(t>0.&&t<best&&h.z>-203.2&&h.z<-196.8&&h.y>0.&&h.y<1.76){
    float k=fract(h.z/.30);
    if(h.y<.96)c=vec3(.46,.33,.25)*(.65+.35*step(.35,fract(h.z/.105)));
    else if(k<.3||h.y>1.70)c=vec3(.42,.29,.25);
    else if(h.y>1.38&&abs(k-.65)<(h.y-1.38)*.9){float i=mod(floor(h.z/.30),5.);c=i<1.?vec3(.03,.18,.66):i<2.?vec3(.86,.20,.03):i<3.?vec3(.74,.76,.78):i<4.?vec3(.70,.03,.12):vec3(.86,.60,.02);}
   }
   t=(-12.7-p.x)/r.x;h=p+r*t;
   if(t>0.&&t<best&&h.z>-197.45&&h.z<-189.6&&h.y>.0&&h.y<3.9){c=h.y<.96?vec3(.10,.09,.08):vec3(.44,.33,.255);best=t;}
   for(int i=0;i<3;i++){
    vec2 o=i==0?vec2(-16.25,-201.7):i==1?vec2(-13.12,-200.9):vec2(-11.35,-199.4);
    // 布は浅い円錐。縁 2.17m、中心 2.62m
    vec3 a=p-vec3(o.x,2.62,o.y);float K=9.54,A=dot(r.xz,r.xz)-K*r.y*r.y,B=dot(a.xz,r.xz)-K*a.y*r.y,D=B*B-A*(dot(a.xz,a.xz)-K*a.y*a.y);
    if(D>0.&&abs(A)>1e-5)for(int j=0;j<2;j++){t=(-B+(j==0?-1.:1.)*sqrt(D))/A;float y=a.y+r.y*t;if(t>.02&&t<best&&y<0.&&y>-.45){bool low=p.y<2.62+y;c=vec3(.80,.775,.70)*(low?.66:.95);best=t;}}
   }
   return c;
  }
`:''}  void main(){`)
  mixin(m,'float lambert=sat(dot(n,sun));',`
${far?`   // D12 離れて見る形に残る写真を、近景と同じ素材（ext-d-skins.js の表）の色に直す。後の決まりが壁と鏡を上書きする
   if(P.x>-31.&&P.x<-2.4&&P.z>-288.&&P.z<-199.&&P.y>.05){
    float lumD=dot(base,vec3(.35,.5,.15)),aaD=clamp(fwidth(lumD),.01,.06);
    if(n.y>.25&&base.r>base.b*1.12){float qD=dot(P.xz,vec2(.9971,.0761))/.215,wD=clamp(fwidth(qD),.0005,1.);base=vec3(.513,.431,.348)*(1.-.35*smoothstep(.36,.46,abs(fract(qD)-.5))*min(1.,.18/wD));}
    else if(n.y>.7)base=vec3(.61,.62,.63);
    else base=mix(vec3(.16,.17,.18),abs(n.z)>.7?vec3(.50,.515,.53):vec3(.49,.505,.52),smoothstep(.20-aaD,.20+aaD,lumD));
    if(abs(n.z)>.5&&P.z<-271.3&&P.y>3.&&P.x>-24.9&&P.x<-3.)base=vec3(.60,.345,.235); // thaiFarEdge
    base*=.95+.10*texture2D(grain,vec2(P.x+P.z,P.y)*.17).g;gloss=.06;
   }`:''}
   // 西の長い壁と、その上の段の奥の壁は、縦に細い折り目のある無地の灰色の金属板。上の鉄骨は淡い灰色。
   // 487番（朝）とヘットギャラリーのスペイン館の昼の俯瞰（31・32枚目）で確認。折り目の間隔は近似。
   if(n.x<-.9&&P.z<-201.&&P.z>-284.2&&P.x<-17.&&P.x>-30.){
    float outW=abs(P.x+29.69-(P.z+276.67)*.09784),inW=abs(P.x+26.09-(P.z+283.98)*.0979);
    if(outW<${far?'.35':'.07'}||inW<${far?'.35':'.07'}){
     float ribW=P.z/.30,aaW=clamp(fwidth(ribW),.0005,1.),edgeW=abs(fract(ribW)-.5);
     base=(outW<${far?'.35':'.07'}&&P.y>11.80?vec3(.50,.505,.51):vec3(.415,.415,.418))*(.97+.06*texture2D(grain,vec2(P.z*.05,P.y*.03)).g);
     if(P.y<11.80||outW>${far?'.35':'.07'})base*=1.-.20*smoothstep(.40-aaW*.5,.46+aaW*.5,edgeW)*min(1.,.16/aaW);
     gloss=.10;
     // 横長の窓7か所。元の形の区切りに合わせ、暗いガラスと細い枠を描く
     if(outW<${far?'.35':'.07'}&&P.y<5.8&&P.y>.8){
      float upW=step(3.,P.y),winZ=9.,winT=0.;
      for(int i=0;i<4;i++){float zW=i==0?-267.755:i==1?(upW>.5?-242.70:-260.585):i==2?(upW>.5?-235.55:-256.995):(upW>.5?-228.35:-267.755);float dW=abs(P.z-zW);if(dW<winZ){winZ=dW;winT=P.z-zW;}}
      vec2 inQ=vec2(1.475-winZ,.56-abs(P.y-(upW>.5?5.085:1.48)));
      if(min(inQ.x,inQ.y)>0.){float barW=min(min(inQ.x,inQ.y),abs(abs(winT)-.49));base=mix(vec3(.24,.24,.245),vec3(.055,.07,.08),smoothstep(.03,.045+aaW*.3,barW));gloss=.5;}
     }
    }
   }
   if(P.z<-201.&&P.z>-277.&&P.y>11.83&&P.x<-17.){float inF=P.x+29.69-(P.z+276.67)*.09784;if(inF>-.12&&inF<.42)base=vec3(.60,.605,.61);} // 上の鉄骨は、どの面も淡い灰色
   // 東の長い壁は、縦に筋の入ったつや消しの金属板。TECTURE MAG（昼、淡い生成りに見える）とHETGALLERY（夜、下がり灯を縦にぼかして映す）
   if(n.x>.9&&P.x>-9.&&P.x<-3.&&P.y>.04&&P.y<4.6&&P.z>-263.&&P.z<-213.6){
    float brushE=texture2D(grain,vec2(P.z*.9,P.y*.018)).g,wideE=texture2D(grain,vec2(P.z*.11,P.y*.01)).b,seamE=(P.z+213.6)/1.18,aaS=clamp(fwidth(seamE),.0005,.5);
    base=vec3(.781,.70,.586)*(.86+.16*brushE+.14*wideE)*(1.-.36*(1.-smoothstep(.005,.005+aaS,abs(fract(seamE+.5)-.5)))*min(1.,.010/aaS));gloss=.16;
   }
   // thaiEaves 屋根の瓦は明るい茶。来場者5人の写真と空中写真の、赤・緑・青の比に合わせる
   if(P.x>-25.6&&P.x<-3.6&&P.z<-203.&&P.z>-287.&&P.y>3.55&&base.r>base.b*1.18&&n.y>=.12){float woodThai=dot(base,vec3(.35,.5,.15));base=vec3(1.18,.974,.806)*woodThai;}
   {
    // 軒裏は継ぎ目の細い黄土色の金属板（TECTURE MAG 昼、HETGALLERY 夜）。見付は赤みのある茶（来場者4人の昼の写真）
    bool eastE=P.x>-9.&&P.x<-2.6&&P.z>-271.&&P.z<-203.;
    if(P.x>-25.6&&P.z<-203.&&P.z>-287.&&P.y<16.&&((eastE&&P.y>3.0&&n.y<-.2)||(eastE&&P.x>-4.9&&P.y>3.3&&n.y<.3)||(P.x<-3.6&&P.y>3.55&&n.y<.12&&base.r>base.b*1.18))){float panE=(P.z+203.)/1.83,aaE=clamp(fwidth(panE),.0005,.5);base=mix(vec3(.633,.505,.366),vec3(.60,.345,.235),smoothstep(-.93,-.70,n.y))*(.96+.08*texture2D(grain,P.xz*.21).g);
     base*=1.-.34*(1.-smoothstep(.004,.004+aaE,abs(fract(panE+.5)-.5)))*min(1.,.008/aaE);gloss=.13;}
   }
  `)
  mixin(m,'if(any(isnan(result))',`
   {
    if(n.x>.9&&P.x>-9.&&P.x<-3.&&P.y>.04&&P.y<4.6&&P.z>-263.&&P.z<-213.6){
     vec3 rayE=reflect(-view,n);vec3 blurE=mix(vec3(.44,.42,.38),mix(vec3(.62,.60,.56),atmosphere(normalize(vec3(rayE.x,.35,rayE.z)))*.8,.45),smoothstep(-.30,.40,rayE.y));
     result=mix(mix(result,blurE,.42*(1.-after)),result,power);
    }
    vec2 wallQ=P.xz+vec2(8.734381,270.326599);
    float wallD=dot(wallQ,vec2(.008296352,-.999965585)),wallH=15.528+.10638*wallD+dot(wallQ,vec2(.999965585,.008296352));
    if(wallD>${far?'-66.':'-66.'}&&wallD<${far?'15.6':'2.40'}&&abs(wallH)<${far?'.35':'.02'}&&n.x>.55&&P.y>.0&&P.y<16.9){
     vec2 cellQ=vec2((15.421-wallD)*(11./12.955),(16.72-P.y)*(7./16.72)),gapQ=abs(fract(cellQ+.5)-.5),aaQ=clamp(fwidth(cellQ),vec2(.0005),vec2(.5));
     vec2 lineQ=(1.-smoothstep(vec2(0.),vec2(.013,.0065)+aaQ*.64,gapQ))*min(vec2(1.),vec2(.022,.011)/aaQ);
     vec2 tiltQ=fract(sin(vec2(dot(floor(cellQ),vec2(127.1,311.7)),dot(floor(cellQ),vec2(269.5,183.3))))*43758.5)-.5;
     vec3 rayQ=normalize(reflect(-view,thaiWarp(n,cellQ,tiltQ)));
     vec3 glassQ=thaiSeen(P,rayQ);
     vec3 hitQ=P+rayQ*(rayQ.x>.02?(5.6-P.x)/rayQ.x:1e4);
     if(rayQ.x>.02&&hitQ.y<9.2&&hitQ.y>0.&&hitQ.z>-300.&&hitQ.z<-255.)glassQ=mix(vec3(.050,.046,.052),vec3(.40,.050,.050),step(.42,fract(hitQ.z/2.9)));
     ${gable?'':'else if(rayQ.y<0.&&wallD<2.4)glassQ=mix(vec3(.075,.078,.082),vec3(.20,.20,.195),step(.86,fract((P.y+rayQ.y*3.)*.62)));'}
     glassQ=mix(glassQ,vec3(.33,.37,.42),.10)*(1.-.52*max(lineQ.x,lineQ.y));
     ${gable?`glassQ=thaiGable(P,rayQ,glassQ,power);
     float laceQ=thaiLace(vec2(wallD,P.y));glassQ=mix(glassQ,vec3(.50,.51,.50)*mix(1.,.035,power),.30*laceQ);glassQ+=power*vec3(.10,.115,.13)*max(lineQ.x,lineQ.y);
     result=mix(glassQ,glassQ+vec3(.009,.015,.025),power);`:'result=mix(glassQ*mix(1.,.30,after),vec3(.009,.015,.025)+glassQ*.02,power);'}
    }
${far?`    // thaiFarGlass 離れて見る形の正面のガラス。昼は濃いガラス、夜は木の内装が透ける（近景と同じ値）
    if(n.z<-.9&&P.z<-269.6&&P.z>-271.2&&P.x<-8.6&&P.x>-24.4&&P.y>.05&&P.y<thaiTop(-8.73-P.x)+.2){
     float vG=-8.73-P.x;vec2 aaG=vec2(fwidth(P.x),fwidth(P.y))+.002;float rowG=min(min(abs(P.y-.9),abs(P.y-2.41)),min(abs(P.y-3.94),abs(P.y-6.9)));
     vec2 barG=(1.-smoothstep(vec2(.03),vec2(.03)+aaG,vec2(abs(fract(vG/1.11+.5)-.5)*1.11,rowG)))*min(vec2(1.),vec2(.06)/aaG);
     vec3 rayG=reflect(-view,n),seenG=mix(vec3(.110,.104,.096),mix(vec3(.125,.088,.062),atmosphere(rayG)*.46,smoothstep(.14,.24,rayG.y)),smoothstep(-.05,.0,rayG.y));
     float slatG=.78+.40*fract(sin(floor(vG/.74)*12.99)*437.5);
     result=mix(mix(mix(seenG*.86,vec3(.060,.056,.050),.12),vec3(1.02,.66,.31)*slatG*(.60+.40*smoothstep(0.,5.,P.y)),power),mix(vec3(.235,.24,.24),vec3(.10,.08,.06),power),max(barG.x,barG.y));
    }
`:''}    // 北西の面（スペイン館側）。487-1、759-0。空の下にスペイン館の段とサウジアラビア館の壁が映る。
    if(n.x<-.55&&n.z<-.12&&P.x>-30.3&&P.x<-24.9&&P.z<-276.6&&P.z>-287.2&&P.y>.05){
     vec2 cellN=vec2(dot(P.xz-vec2(-25.9,-285.9),vec2(-.397,.918))/1.2,(16.72-P.y)*(7./16.72)),gapN=abs(fract(cellN+.5)-.5),aaN=clamp(fwidth(cellN),vec2(.0005),vec2(.5));
     vec2 lineN=(1.-smoothstep(vec2(0.),vec2(.012,.0065)+aaN*.64,gapN))*min(vec2(1.),vec2(.022,.011)/aaN);
     vec2 tiltN=fract(sin(vec2(dot(floor(cellN),vec2(127.1,311.7)),dot(floor(cellN),vec2(269.5,183.3))))*43758.5)-.5;
     vec3 rayN=normalize(reflect(-view,thaiWarp(n,cellN,tiltN)));
     vec3 glassN=thaiSeen(P,rayN);
     vec3 hitN=P+rayN*(rayN.x<-.05?(P.x+58.)/-rayN.x:1e4);
     if(rayN.x<-.05&&hitN.z>-286.&&hitN.y<9.&&hitN.y>4.5)glassN=vec3(.52,.47,.445);
     else if(rayN.x<-.05&&hitN.z>-286.&&hitN.y<=4.5)glassN=mix(vec3(.43,.56,.60),vec3(.30,.36,.30),.55*smoothstep(1.4,.4,hitN.y))*(.90+.16*texture2D(grain,vec2(hitN.z*.07,hitN.y*.9)).g);
     glassN=mix(glassN,vec3(.33,.37,.42),.10)*(1.-.45*max(lineN.x,lineN.y));
     result=mix(glassN*mix(1.,.30,after),vec3(.009,.015,.025)+glassN*.02,power);
    }
   }
${gable?`   // D41 テラス席に面した鏡の壁
   if(n.x>.9&&P.x<-17.2&&P.x>-18.45&&P.z>-208.7&&P.z<-200.1&&P.y>.03&&P.y<16.8){
    vec2 cellY=vec2((P.z+200.2)/1.178,(16.72-P.y)*(7./16.72)),gapY=abs(fract(cellY+.5)-.5),aaY=clamp(fwidth(cellY),vec2(.0005),vec2(.5));
    vec2 lineY=(1.-smoothstep(vec2(0.),vec2(.010,.005)+aaY*.64,gapY))*min(vec2(1.),vec2(.018,.009)/aaY);
    vec2 tiltY=fract(sin(vec2(dot(floor(cellY),vec2(127.1,311.7)),dot(floor(cellY),vec2(269.5,183.3))))*43758.5)-.5;
    vec3 rayY=normalize(reflect(-view,thaiWarp(n,cellY,tiltY*.6)));
    vec3 seenY=mix(thaiYardSeen(P,rayY),vec3(.33,.37,.42),.08)*(1.-.45*max(lineY.x,lineY.y));
    float bloomY=thaiBloom(vec2(P.z,P.y))*(1.-smoothstep(3.4,4.6,P.y));
    seenY=mix(seenY,vec3(.72,.73,.72),.55*bloomY);
    result=mix(seenY*mix(1.,.30,after),vec3(.009,.015,.025)+seenY*.03,power);
   }
`:''}   `)
  m.needsUpdate=true
 }
}
// サウジアラビア館の塗り壁。わずかに赤みのある淡い白（朝の487番と夕方の759番）。元の画像は青い灰色に寄っていた。
// 離れて見る軽い形。窓らしい濃い所だけを残し、壁の写真のむらは使わない。
export function saudiWalls(meshes){
 for(const o of meshes){
  const m=o.material;if(!m?.fragmentShader||m.fragmentShader.includes('saudiPlaster'))continue
  mixin(m,'float lambert=sat(dot(n,sun));',`
   // saudiPlaster
   if(abs(n.y)<.7&&P.z>-286.&&P.z<-183.1&&P.x<(n.z>.5&&P.z>-206.?-44.5:-63.5+.17*(P.z+275.)+3.4*step(.2,n.x))&&P.x>(P.z<-262.6?-107.:max(-101.,-96.+.42*(P.z+235.)))){
    float lumS=dot(base,vec3(.3,.5,.2)),satS=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
    float isWall=smoothstep(.06,.10,lumS)*(1.-smoothstep(.16,.24,satS));
    base=mix(base,vec3(.835,.785,.750)*(.95+.10*texture2D(grain,vec2(P.x+P.z,P.y)*.31).g),isWall);
   }
  `)
  m.needsUpdate=true
 }
}
export function thaiFront(scene,light,ground,tuft){
 const root=new T.Group();root.name='タイ館の正面まわり'
 tiles(root,light)
 if(clearShelf(scene))shelves(root,light)
 dressing(root,light,ground,tuft)
 scene.add(root)
}
