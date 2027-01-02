// ポーランド館（69群、S20）の外壁の色と前庭、東隣の芝（S19の北）に置かれた大きな虹色の気球。
// 外壁: 協会の360度実写 877-0・1、878-1・2、879-3。赤みのある明るい木の箱を互い違いに積んだ壁。元の画像の黄土色は、日陰でくすんだ緑に沈んで見えた。
// 離れて見る形は暗い灰緑の無地に近かったので、同じ木の色と箱の並びにそろえる。
// 前庭: 878-1・2、877-0・1と大阪市の2025年の空中写真（1画素約0.4m）。板は館へ向かって放射状に張り、扇形ごとに向きを変える。
// 道との間は灰色の小さな敷石と縁石。長椅子の位置は元の形のまま、色だけ実写の淡い木に合わせる。
// 気球: 878-1、879-1・2、880-3・4と空中写真。長さ13.5m、幅6.5m、高さ約5m。虹色の膜の色の並び、しわの1本ずつは印象に合わせた近似。
import * as T from './lib/three.module.min.js'
import {curb,asphalt,pad,courtBlocks,polandNorthwest} from './ext-f-poland-court.js'
import {frontBlocks,polandFront} from './ext-f-poland-front.js'
import {workbench} from './facility-kit.js'
import {along,plantRows} from './ext-f-plants.js'

const read='if(mapped)base=texture2D(tex,U).rgb;'
const nearTone=read+`
    if(mapped&&P.x> -164.&&P.x< -122.&&P.z>56.&&P.z<91.){
      float polTone=dot(base,vec3(.3,.5,.2)),polWarm=base.r-base.b;
      // 木の箱と笠木。画像の窓、扉、映像の板、屋上は彩度の低さで外れる。
      float polWood=smoothstep(.20,.27,polWarm)*smoothstep(.45,.55,polTone);
      base=mix(base,mix(base,vec3(polTone),.35)*mix(vec3(2.20,1.74,1.42),vec3(1.25,1.13,1.2),duration()),polWood); // 夜の照明は元の明るさを保つ
    }`
const farTone=read+`
    if(mapped&&P.x> -164.&&P.x< -122.&&P.z>56.&&P.z<91.&&abs(n.y)<.5&&P.y>.35){
      float polTone=dot(base,vec3(.3,.5,.2));
      vec2 side=normalize(vec2(-n.z,n.x)+vec2(1e-5));
      // 箱の段は高さ約0.62m、1段ごとに半分ずれる。遠くでは平均の色へ戻す。
      float row=P.y/.62,col0=dot(P.xz-vec2(-143.,70.),side)/1.08+.5*mod(floor(row),2.);
      float pix=max(length(fwidth(P))/.62,.001);
      float notch=smoothstep(.40,.47,abs(fract(col0)-.5))*smoothstep(.25,.4,fract(row));
      float lip=smoothstep(.80,.95,fract(row));
      float box0=mix(1.-.62*notch-.24*lip,.86,smoothstep(.25,.8,pix));
      base=mix(base,vec3(.98,.702,.446)*box0,smoothstep(.10,.17,polTone));
    }`
export function polandTone(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('polTone'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,69)
   mat.vertexShader=old.vertexShader;for(const k in old.uniforms)mat.uniforms[k]??=old.uniforms[k]
   mat.fragmentShader=old.fragmentShader.replace(read,m.userData.label?.startsWith('3-69')?nearTone:farTone)
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===69)m.traverse(visit)
}

// 東の端は、878-1と879-3の縁石の線（どちらもZ58.6〜59.0）に合わせてほぼまっすぐにする。
const curbLine=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,curb(x)]})
// 灰色の小さな敷石。館の壁の足元までで、館内の床には掛けない。
const paved=[...curbLine(-155.5,-122.7,26),[-123.6,63.5],[-126.4,74],[-128.3,80.5],[-128.8,77.2],[-129.2,71],[-126.8,69.8],[-129.5,67.3],[-133.6,64.6],[-139.2,63.6],[-141,62.9],[-145.6,65.7],[-150,65.3],[-156.3,64.6],[-160.8,65.4],[-160.1,62.1],[-159.8,61.35],[-155.5,58.2]]
const decks=[
 [[-160.1,62.1],[-158.6,61],[-155.1,59.1],[-152.9,60.9],[-153.7,61.4],[-156.3,64.6],[-160.8,65.4]],
 [[-153.4,61.5],[-150.6,60.3],[-148,58.9],[-146.2,59.8],[-146.7,61.7],[-150,65.3],[-156.1,64.6]],
 [[-146.2,62.4],[-144,61.3],[-141.3,60.4],[-138.8,59.2],[-136.3,58.75],[-134.45,58.83],[-132.6,59.16],[-131.4,59.38],[-129,59.72],[-127.8,59.9],[-127.8,68.8],[-129.5,67.4],[-133,65.7],[-135.9,65],[-136.1,62.9],[-139.2,63.6],[-141,62.9],[-145.6,65.7]]]
// 植え込み。壁の先から道へ伸びる帯（877-0・1、878-2）。東の1つは道ぞい（878。前は入口の前に置いていた）。
const beds=[[[-159.9,61.3],[-157.4,59.7],[-154.9,58.4],.9],[[-153,60.6],[-150.6,59.3],[-148.2,58.1],.9],[[-138.75,58.68],[-137.3,58.42],[-135.85,58.2],.95]]
// 気球の中心、向き、三つの半径
const B={x:-110.5,z:65.25,y:2.72,a:.242,r:[6.75,2.52,3.25]}
const cs=Math.cos(B.a),sn=Math.sin(B.a)
const onB=(u,v)=>[B.x+u*cs-v*sn,B.z+u*sn+v*cs]
const box=(at,l,w)=>[[-l,-w],[l,-w],[l,w],[-l,w],[-l,-w]].map(p=>at(...p))
const booth=[-93.2,67.2,.40]
export const polandBlocks=[
 {points:box(onB,5.6,2.75),h:4.6},
 ...beds.flatMap(b=>[{points:[b[0],b[1],b[2]],h:.5}]),...courtBlocks,...frontBlocks]
function bedStrip(b){
 const w=b[3]/2,P=b.slice(0,3),side=[1,-1].map(s=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(2,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]);return [p[0]-s*(c[1]-a[1])/l*w,p[1]+s*(c[0]-a[0])/l*w]}))
 return [...side[0],...side[1].reverse()]
}
export function polandCourt(scene,light,ground){
 const root=new T.Group();root.name='ポーランド館の前庭と虹色の気球';scene.add(root)
 const flat=(list,y,mat,name)=>{
  const P=[],J=[],U=[]
  for(const ring of list){
   const o=P.length/3,v=ring.map(p=>new T.Vector2(...p))
   for(const [x,z]of ring){P.push(x,ground(x,z)+y,z);U.push(0,0)}
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(v,[])){
    const up=(v[b].y-v[a].y)*(v[c].x-v[a].x)-(v[b].x-v[a].x)*(v[c].y-v[a].y)
    J.push(o+a,...(up>0?[o+b,o+c]:[o+c,o+b]))
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-12
  const m=new T.Mesh(g,mat);m.name=name;root.add(m);return m
 }
 const skin=(tint,code,gloss)=>{
  const m=light.material(5,null,tint)
  const at='base*=.89+tile*.237;'
  if(!m.fragmentShader.includes(at))throw Error('前庭の材質')
  m.fragmentShader=m.fragmentShader.replace(at,code);return m
 }
 flat([paved],.012,skin([.505,.483,.462],`
    {float run=P.x> -132.?P.z-58.02-.125*(P.x+132.):P.z-56.6-.0055*(P.x+148.)*(P.x+148.);
     float row=run/.105,u=P.x/.21+.5*mod(floor(row),2.);
     vec2 aa=vec2(fwidth(P.x)/.21,fwidth(run)/.105);
     vec2 d=min(fract(vec2(u,row)),1.-fract(vec2(u,row)));
     float joint=max(1.-smoothstep(.03,.03+aa.x,d.x),1.-smoothstep(.05,.05+aa.y,d.y));
     float each=fract(sin(dot(floor(vec2(u,row)),vec2(12.99,78.23)))*4375.5);
     float close=1.-smoothstep(.35,1.1,max(aa.x,aa.y));
     base*=(.95+.10*tile.r)*(1.+(.10*each-.05)*close)*(1.-mix(.03,.13*joint,close));}`),'灰色の小さな敷石')
 flat([asphalt],.012,skin([.412,.406,.412],'base*=.90+.20*tile.r;'),'北西の庭のアスファルト')
 flat([pad],.014,skin([.60,.575,.55],'base*=.95+.10*tile.r;'),'小屋の下の土間')
 flat(decks,.024,skin([.712,.569,.511],`
    {vec2 q=P.xz-vec2(-137.4,71.);
     float turn=.3491,sector=(floor(atan(q.y,q.x)/turn)+.5)*turn;
     vec2 along=vec2(cos(sector),sin(sector));
     float u=dot(q,vec2(-along.y,along.x))/.145,v=dot(q,along);
     float id=floor(u),pick=fract(sin(id*17.31+sector*7.7)*4631.7),end=(v+pick*2.4)/2.4;
     float aa=max(fwidth(u),.001),close=1.-smoothstep(.35,1.,aa);
     float gap=1.-smoothstep(.022,.022+aa,min(fract(u),1.-fract(u)));
     float butt=1.-smoothstep(.0015,.0015+fwidth(end),min(fract(end),1.-fract(end)));
     float mitre=abs(fract(atan(q.y,q.x)/turn)-.5);
     float tone=fract(sin(id*5.1+floor(end)*3.7+sector)*913.3);
     float streak=texture2D(grain,vec2(u*.9,v*.06+pick)).r;
     base*=(.96+.06*(tone-.5)*close)*(.94+.12*streak)*(1.-mix(.05,.16*max(gap,butt),close));}`),'板敷きの前庭')
 const kit=workbench(scene,light,'ポーランド館の前庭の縁と気球の台',-124,65,42,ground)
 // 縁石は約0.6mごとに継ぐ。
 const line=curbLine(-169.35,-122.7,77)
 for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];kit.strip(m(.007),m(.993),-.03,.022,.12,0xb3b0af);kit.strip(a,b,-.03,.012,.10,0x5c5d60)}
 for(const b of beds){
  const ring=bedStrip(b);kit.slab(ring,-.03,.06,0x5a4c3d)
  for(let i=0;i<ring.length;i++)kit.strip(ring[i],ring[(i+1)%ring.length],-.03,b===beds[2]?.03:.075,.05,0x8a8c8b)
 }
 // 気球の下の樹脂の台。1.1m角を並べ、端は不ぞろい。
 for(let i=-5;i<=4;i++)for(let j=-2;j<=2;j++){
  const wide=Math.sqrt(Math.max(0,1-((i+.5)*1.1/6.6)**2))*2.75
  if(Math.abs(j*1.1)>wide)continue
  const [x,z]=onB((i+.5)*1.1+(j&1?.25:0),j*1.1),y=ground(x,z)
  kit.box(x,y+.135,z,1.08,.03,1.08,B.a,0x4d4a4c)
  for(const s of[-.5,-.17,.17,.5]){const [p,q]=onB((i+.5)*1.1+(j&1?.25:0),j*1.1+s);kit.box(p,y+.07,q,1.08,.11,.07,B.a,0x24564c)}
  for(let k=-2;k<=2;k++){const [p,q]=onB((i+.5)*1.1+(j&1?.25:0)+k*.2,j*1.1);kit.box(p,y+.152,q,.028,.012,1.04,B.a,0x6a6668)}
 }
 // 芝の西の縁の白い柱と鎖（878-1）
 const post=[];for(let i=0;i<=5;i++){const t=i/5;post.push([-123.5-2.6*t,61.6+9.4*t])}
 post.forEach(([x,z],i)=>{
  const y=ground(x,z);kit.pipe([x,y,z],[x,y+.86,z],.03,0xeff1f2,'普通',8);kit.box(x,y+.03,z,.28,.06,.28,.28,0xdfe2e4);kit.box(x,y+.88,z,.075,.05,.075,.28,0xf4f5f5)
  const n=post[i+1];if(!n)return;let l=[x,y+.8,z]
  for(let j=1;j<=8;j++){const t=j/8,m=[x+(n[0]-x)*t,y+.8-1.25*t*(1-t),z+(n[1]-z)*t];kit.pipe(l,m,.011,0xe6e9ea,'普通',4);l=m}
 })
 // 気球の東の白い案内の枠（880-3）。文面は読めないため無地。
 {const at=(u,v)=>{const c=Math.cos(.62),s=Math.sin(.62);return [-102.2+u*c-v*s,64.6+u*s+v*c]}
  for(const u of[-.43,.43]){const [x,z]=at(u,0);kit.pipe([x,0,z],[x,1.12,z],.018,0xe9ebec,'普通',6);const a=at(u,-.2),b=at(u,.2);kit.pipe([a[0],.02,a[1]],[b[0],.02,b[1]],.018,0xe9ebec,'普通',6)}
  const [x,z]=at(0,0);kit.box(x,1.0,z,.92,.42,.03,.62,0xf3f5f6)}
 // 壁際の飾りと説明板（878-1・2、879-3）。黒い台の上に細い角材を10本並べ、上に短い板を斜めに重ねる。
 {const lattice=workbench(scene,light,'ポーランド館の入口脇の木の格子',-134.5,64.8,4,ground),o=[-133.91,65.10],e=[-.9636,-.2673],f=[.2673,-.9636],at=(u,d)=>[o[0]+e[0]*u+f[0]*d,o[1]+e[1]*u+f[1]*d],yaw=Math.atan2(e[1],e[0])
  const part=(u,d,y0,y1,w,t,c)=>{const [x,z]=at(u,d);lattice.box(x,(y0+y1)/2,z,w,y1-y0,t,yaw,c)}
  // 黒い台は映像の板の右端から次の胴の手前まで続く。
  part(.62,-.30,0,.33,3.15,.62,0x24262a);part(.74,.10,0,.03,1.75,.30,0x1c1e21)
  const wood=[0xf4c3aa,0xeabba2,0xf9cab2]
  for(let i=0;i<10;i++){const u=.02+i*.151;part(u,.04,.33,2.44-.03*(i%3),.043,.043,wood[i%3]);part(u,.04,.02,.34,.05,.05,0x15171a)}
  for(const y of[1.06,1.875])part(.70,.075,y-.018,y+.018,1.46,.028,0xf2c2aa)
  // 上の短い板。手前へ下がる向きに傾け、高さと奥行きを交互にずらす。
  const plate=(u,d,y,w,c)=>{
   const P=[],F=[],V=[]
   for(const q of[-.012,.012])for(const [i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const [x,z]=at(u+i*w/2,d+j*.115);V.push([x,y-j*.10+q,z])}
   for(const [a,b,c0,d0]of[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){const k=P.length;P.push(V[a],V[b],V[c0],V[d0]);F.push(k,k+2,k+1,k,k+3,k+2)}
   lattice.surface(P,F,c)
  }
  ;[[.02,-.02,2.52,.30],[.29,.20,2.60,.34],[.56,.06,2.53,.31],[.81,.22,2.63,.27],[1.03,.0,2.55,.33],[1.25,.19,2.62,.31],[1.42,.05,2.54,.30]].forEach(([u,d,y,w],i)=>{plate(u,d,y,w,i&1?0xeaba94:0xf4c49c);part(u,d-.04,y-.12,y-.02,.03,.24,0xd8aa8c)})
  // 説明板。文と図は読めないので描かず、白い札の位置だけを置く（文字は担当Lへ）。
  part(1.76,.02,.40,2.20,.40,.045,0xf6c8b2)
  part(1.86,.0445,1.10,1.19,.10,.004,0xe9e6e2)
  // 木の壁と同じ日陰で並ぶので、壁の板の明るさ（元の色の約2倍）にそろえる。黒い台はそのまま。
  lattice.end();scene.getObjectByName('ポーランド館の入口脇の木の格子').traverse(m=>{const c=m.geometry?.attributes.color;if(!c)return;for(let q=0;q<c.count;q++)if(c.getX(q)>.4)c.setXYZ(q,c.getX(q)*1.27,c.getY(q)*1.20,c.getZ(q)*1.13)})}
 // 映像の板の東の写真撮影用の白い枠（878-1、879-3）。
 {const o=[-126.53,66.92],e=[-.9809,-.1944],f=[.1944,-.9809],at=(u,d)=>[o[0]+e[0]*u+f[0]*d,o[1]+e[1]*u+f[1]*d],yaw=Math.atan2(e[1],e[0])
  const part=(u0,u1,y0,y1,d,t,c)=>{const [x,z]=at((u0+u1)/2,d);kit.box(x,(y0+y1)/2,z,u1-u0,y1-y0,t,yaw,c)}
  const white=0xe4e6ea
  part(0,2.17,0,.70,0,.06,white);part(0,2.17,2.29,2.84,0,.06,white);part(0,.36,.70,2.29,0,.06,white);part(1.84,2.17,.70,2.29,0,.06,white)
  // 開口の両脇の色の帯。878-1の元画像から、帯ごとの角の位置を読んだ。
  const red=0xb8353c,blue=0x2f66bd,green=0x43804f,tan=0xb0764f,U=x=>(x-312)/888*2.17,V=y=>2.84-(y-270)/1475*2.84
  const band=(c,...p)=>{const F=[];for(let k=2;k<p.length;k++)F.push(0,k,k-1);kit.surface(p.map(([a,b])=>{const [x,z]=at(U(a),.033);return [x,V(b),z]}),F,c)}
  band(tan,[316,585],[455,695],[455,705],[425,705],[316,640]);band(green,[352,575],[400,562],[455,570],[455,604],[400,603])
  band(red,[312,728],[455,712],[455,770],[312,792]);band(blue,[312,855],[455,806],[455,868],[312,895])
  band(red,[322,908],[408,892],[455,925],[455,1010],[440,1012]);band(green,[312,995],[380,980],[440,1008],[440,1014],[312,1040])
  band(blue,[372,1210],[440,1158],[440,1235]);band(tan,[312,1165],[446,1055],[446,1140],[370,1215],[312,1222]);band(green,[320,1325],[350,1275],[446,1240],[446,1292])
  band(green,[1068,608],[1120,588],[1172,592],[1150,618],[1068,632]);band(red,[1068,652],[1200,633],[1200,694],[1068,714])
  band(blue,[1068,776],[1200,750],[1200,800],[1068,832]);band(green,[1068,870],[1140,838],[1200,848],[1200,870],[1068,884])
  band(tan,[1060,882],[1200,882],[1200,934],[1060,944]);band(blue,[1068,1080],[1068,1140],[1105,1112]);band(tan,[1068,1004],[1160,1035],[1190,1080],[1172,1138],[1068,1084])
  band(green,[1068,1172],[1140,1144],[1185,1162],[1140,1190],[1068,1206]);band(red,[1068,1228],[1140,1278],[1172,1322],[1150,1354],[1110,1352],[1068,1300])
  // 上に出る2本の支柱の先。画面風の図柄と文は読めないので描かない（担当Lへ）。
  for(const u of[.13,2.08]){const [x,z]=at(u,-.05);kit.pipe([x,.02,z],[x,3.02,z],.016,0xe9eaec,'普通',8);kit.box(x,3.045,z,.05,.05,.05,yaw,0x4a4640)}}
 kit.end()
 // 前庭の長椅子は会場共通の木の部材（209番）にまとまっている。ここだけ淡い木へ。360度実写878-1は全体に青桃色へ寄るので、写真館HETGALLERYの春の昼の写真（天板 232,187,146）との中間ではなく、木の箱との比をそろえて決めた。
 const bench=scene.children.find(o=>o.userData.group===209&&o.material?.fragmentShader?.includes('base*=.89+tile*.237;'))
 if(bench)bench.material.fragmentShader=bench.material.fragmentShader.replace('base*=.89+tile*.237;','base*=.89+tile*.237;\n    if(P.x> -135.5&&P.x< -122.&&P.z>56.&&P.z<67.)base*=vec3(.97,1.07,1.26);')
 // 気球。長い軸の両端は丸く、下は台に載って少し平たい。
 const g=new T.SphereGeometry(1,64,32),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const e=Math.max(0,1-x*x),k=e>0?Math.pow(e,.44)/Math.sqrt(e):1
  // 胴の継ぎ目ごとに、わずかにくびれる。
  const rib=1-.014*Math.pow(Math.abs(Math.cos(x*Math.PI*3)),14)
  y*=k*rib;z*=k*rib
  if(y<0)y=-1.0*(1-Math.pow(Math.max(0,1+y),1.45))
  const [X,Z]=onB(x*B.r[0],z*B.r[2]);p.setXYZ(i,X,B.y+y*B.r[1],Z)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.count*2),2));g.computeVertexNormals()
 const film=light.material(5,null,[.9,.9,.92])
 film.fragmentShader=film.fragmentShader.replace('base*=.89+tile*.237;',`
    {vec2 q=mat2(${cs.toFixed(5)},${(-sn).toFixed(5)},${sn.toFixed(5)},${cs.toFixed(5)})*(P.xz-vec2(${B.x.toFixed(2)},${B.z.toFixed(2)}));
     vec3 o=vec3(q.x,P.y-2.7,q.y);
     // 球の升目が出ないように、丸みの向きは式で求める。
     {vec2 k=vec2(q.x/45.6,q.y/10.6);n=normalize(vec3(${cs.toFixed(5)}*k.x-(${sn.toFixed(5)})*k.y,(P.y-2.72)/6.35,${sn.toFixed(5)}*k.x+${cs.toFixed(5)}*k.y));}
     float along=q.x/6.75,near0=1.-smoothstep(18.,70.,dist);
     // しわは継ぎ目から胴を巻く向きに細く走る。長さ方向だけ細かい雑音。
     float w1=filmNoise(o*vec3(1.6,.45,.45)),w2=filmNoise(o*vec3(5.2,.8,.8)+w1*3.),w3=filmNoise(o*vec3(13.,2.2,2.2)+w2*2.);
     float crease=(w1-.5)*.9+(w2-.5)*.8+(w3-.5)*.55;
     n=normalize(n+near0*vec3(${cs.toFixed(5)},0.,${sn.toFixed(5)})*crease*.55+near0*vec3(0.,(w3-.5)*.25,0.));
     float look=max(dot(n,view),0.),cell=filmNoise(o*vec3(.42,.6,.6)+vec3(7.,0.,3.));
     // 膜の虹色は見る角度、しわ、場所で移る（桃、紫、水色、淡い黄緑）。
     float hue=.85*cell+.40*look+.16*crease-.29+.05*sin(along*9.);
     vec3 pink=vec3(.95,.46,.72),rose=vec3(.93,.66,.76),lilac=vec3(.76,.68,.89),aqua=vec3(.68,.80,.90),pale=vec3(.86,.86,.84);
     vec3 rainbow=mix(pink,rose,smoothstep(.12,.30,hue));
     rainbow=mix(rainbow,lilac,smoothstep(.32,.46,hue));
     rainbow=mix(rainbow,aqua,smoothstep(.48,.60,hue));rainbow=mix(rainbow,pale,smoothstep(.66,.80,hue));rainbow=mix(rainbow,rose,smoothstep(.84,.96,hue));
     float up=smoothstep(-.1,.95,n.y);
     base=mix(rainbow,vec3(.90,.86,.90),.22+.55*up);
     base=mix(base,pink,(1.-smoothstep(.5,2.3,P.y+(w2-.5)*1.4))*.55);
     // しわの山に細い光の筋。
     base+=near0*.09*smoothstep(.62,.80,w3)*smoothstep(.45,.7,w2);
     float seam=abs(fract(along*3.+.5)-.5)/3.*6.75,aa=max(fwidth(q.x),.004);
     base*=1.-.20*(1.-smoothstep(.02,.02+aa,seam))*near0;
     base*=1.-.13*(1.-smoothstep(.015,.015+max(fwidth(P.y),.004),abs(P.y-2.95)))*near0;
     gloss=.42;}`)
 film.fragmentShader=film.fragmentShader.replace('void main(',`
float filmHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float filmNoise(vec3 p){p+=40.;vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(filmHash(i),filmHash(i+vec3(1,0,0)),f.x),mix(filmHash(i+vec3(0,1,0)),filmHash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(filmHash(i+vec3(0,0,1)),filmHash(i+vec3(1,0,1)),f.x),mix(filmHash(i+vec3(0,1,1)),filmHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(`)
 film.side=T.FrontSide
 const air=new T.Mesh(g,film);air.name='虹色の気球';root.add(air)
 // 映像の板の足元と、枠の東の壁際の低木（878-1、879-3）。
 plantRows(root,light,ground,along([[-129,66.85],[-131,66.3],[-132.9,65.72]],.35,.34,[['shrub',.38,.55],['cover',.4,.4],['shrub',.36,.5]],5301),'映像の板の足元の植え込み')
 plantRows(root,light,ground,along([[-127.75,69.6],[-128.1,68.7],[-128.75,67.75]],.4,.36,[['shrub',.42,.62],['shrub',.4,.55]],5307),'写真の枠の東の植え込み')
 beds.slice(0,2).forEach((b,i)=>plantRows(root,light,ground,along(b.slice(0,3),b[3]-.2,.36,[['reed',.5,.85],['sage',.5,1.0],['shrub',.42,.55],['reed',.44,.7],['sage',.44,.8],['cover',.42,.34]],4201+i),'ポーランド館の植え込み'+(i+1)))
 polandNorthwest(scene,light,ground);polandFront(scene,light,ground)
 return root
}
