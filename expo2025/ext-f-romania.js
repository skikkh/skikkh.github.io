// ルーマニア館（70群、S21）の西と北の足元。協会の360度実写 886-0・1、867-0、887-0 と大阪市の2025年の空中写真（1画素約0.4m）。
// 灰色の小さな敷石の帯、道との境の細い黒い見切り、入場の列の破線、北の誘導ブロック、西の入口の「食堂」の文字、丸い防犯カメラ。
// 壁に沿った座標 u（北→南）、d（壁の外→道）で並べる。886-0の立ち位置は、入口と窓の角から逆算した。
import * as T from './lib/three.module.min.js'
import {record,within} from './ext-l-ink.js'
import {workbench} from './facility-kit.js'
import {planks70} from './ext-f-walls.js'

const O=[-207.2,75.2],E=[.38661,.92224],N=[-.92224,.38661]
const at=(u,d)=>[O[0]+E[0]*u+N[0]*d,O[1]+E[1]*u+N[1]*d]
// 北の帯の外側の線（空中写真）。[d,u]
const north=[[-.2,-2.75],[-4.9,-3.4],[-14.3,-4.2],[-23.3,-3.3],[-29.9,-2.5]]
const outer=d=>{for(let i=1;i<north.length;i++){const [a,u]=north[i-1],[b,v]=north[i];if(d>=b)return u+(v-u)*Math.max(0,(a-d)/(a-b))}return -2.5}
// 元の壁は高さ0.65mで切れ、下が浮いていた。壁の下端の線（u,d,u,d）、外向きの向き（u,d）、1は外壁の横板、0は奥の黒い面。
const feet=[[-0.56,-11.55,-0.56,-11.3,1,0,0],[-0.56,-13.77,-0.56,-14.02,1,0,0],[-0.56,-16.25,-0.56,-16.5,1,0,0],[-0.55,-9.07,-0.55,-8.82,1,0,0],[-0.57,-18.78,-0.57,-21.14,1,0,0],[-0.55,-6.35,-0.55,-6.6,1,0,0],[-1.59,-3.87,-0.69,-3.87,0,1,0],[-0.58,-1.58,-0.58,-0.68,1,0,0],[-1.59,-8.82,-0.55,-8.82,0,1,0],[-0.64,-4.12,-1.59,-4.12,0,-1,0],[17.53,-11.66,17.53,-11.02,1,0,1],[17.53,-12.57,17.52,-15.32,1,0,1],[17.52,-16.23,17.51,-29.69,1,0,1],[17.53,-10.11,17.54,-2.6,1,0,1],[17.54,-1.69,17.54,-0.7,1,0,1],[-0.69,-3.67,-0.69,-3.87,-1,0,0],[-1.62,-28.68,-1.07,-28.69,0,1,0],[-0.55,-6.6,-1.59,-6.59,0,-1,0],[-1.6,-11.3,-0.56,-11.3,0,1,0],[17.54,-1.69,17.54,-2.6,1,0,1],[-1.61,-18.78,-0.57,-18.78,0,1,0],[2.61,-0.68,17.54,-0.7,0,1,1],[-1.58,-0.68,-0.58,-0.68,0,1,1],[-1.07,-26.59,-1.07,-28.69,-1,0,0],[-0.56,-11.55,-1.6,-11.54,0,-1,0],[-0.57,-21.14,0.21,-21.14,0,1,0],[2.2,-21.13,2.95,-21.13,0,1,0],[-0.58,-1.58,-1.58,-1.58,0,-1,0],[2.95,-21.13,-0.64,-4.12,-1,0,0],[-1.6,-16.5,-1.6,-16.25,-1,0,1],[-1.6,-13.77,-1.6,-14.02,-1,0,1],[-1.61,-18.78,-1.62,-26.58,-1,0,1],[-1.6,-11.54,-1.6,-11.3,-1,0,1],[-1.59,-6.59,-1.59,-6.35,-1,0,1],[-1.59,-4.12,-1.59,-3.87,-1,0,1],[-1.59,-9.07,-1.59,-8.82,-1,0,1],[-1.62,-29.67,-1.62,-28.68,-1,0,1],[-1.58,-1.58,-1.58,-0.68,-1,0,1],[-1.6,-13.77,-0.56,-13.77,0,1,0],[0.21,-21.14,2.2,-21.13,0,1,0],[-0.56,-16.5,-1.6,-16.5,0,-1,0],[17.52,-15.32,17.52,-16.23,1,0,1],[-1.6,-16.25,-0.56,-16.25,0,1,0],[-0.56,-14.02,-1.6,-14.02,0,-1,0],[17.51,-29.69,-1.62,-29.67,0,-1,1],[-0.55,-9.07,-1.59,-9.07,0,-1,0],[-1.59,-6.35,-0.55,-6.35,0,1,0],[-1.07,-26.59,-1.62,-26.58,0,-1,0],[17.53,-11.66,17.53,-12.57,1,0,1],[17.53,-10.11,17.53,-11.02,1,0,1],[6.23,-0.69,6.23,-0.44,-1,0,0],[13.21,-0.7,6.23,-0.69,0,-1,1],[13.21,-0.45,13.21,-0.7,1,0,0]]
// 北東の角から続く木の塀。元は灰色の1枚板の箱だった。位置、高さ、柱3本は元のまま、横板6段と板の間のすき間に作り替える。
// 段の数、柱の見え方、継ぎ目の位置は協会の実写875（高精細）。色は館の壁の下の段の板と同じ。
function timberFence(scene,light,ground,ring){
 const inside=(p,i)=>p.getX(i)>-181&&p.getX(i)<-175&&p.getZ(i)>60&&p.getZ(i)<62.6&&p.getY(i)<1.4
 let I=null,hit=[],geom=null
 for(const m of ring||[]){
  if(m.userData.group!==204||!m.geometry?.index)continue
  const p=m.geometry.attributes.position,J=m.geometry.index.array,h=[]
  for(let t=0;t<J.length;t+=3)if([0,1,2].every(k=>inside(p,J[t+k])))h.push(t)
  if(h.length>hit.length){hit=h;I=J;geom=m.geometry}
 }
 if(hit.length!==112){console.warn('ルーマニア館の東の塀: 元の形の数が違う',hit.length);return}
 for(const t of hit)I[t+1]=I[t+2]=I[t]
 geom.index.needsUpdate=true
 const kit=workbench(scene,light,'ルーマニア館の東の木の塀',-177.75,61.5,5,ground)
 const line=[[-180.31,62.40],[-178.735,61.915],[-177.76,61.538],[-176.785,61.16],[-175.23,60.55]],tones=[0x5c5454,0x625958,0x564f4f,0x5f5656,0x595150]
 for(let j=1;j<line.length;j++){
  const [x,z]=line[j-1],[u,v]=line[j],l=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),n=[-(v-z)/l,(u-x)/l]
  for(let k=0;k<6;k++)for(const s of[-1,1])kit.box((x+u)/2+n[0]*.046*s,.415+k*.1685,(z+v)/2+n[1]*.046*s,l-.006,.156,.028,a,tones[(k*2+j*3+(s>0?1:0))%5])
 }
 for(const [x,z]of[[-179.665,62.20],[-177.735,61.53],[-175.79,60.77]])kit.box(x,.66,z,.10,1.33,.062,-.37,0x6f665f)
 kit.end()
}
// far: 離れて見る形の面の並び。近くの細かい形には文字、窓、戸、壁の下端がもうあるので、ここで足す物は離れて見る形の子にして一緒に消す。大窓の枠と映り込みの硝子は、近くの形の白く曇った硝子より実写に近いので、両方で使う。
export function romaniaCourt(scene,light,ground,far,ring){
 timberFence(scene,light,ground,ring)
 const root=new T.Group();root.name='ルーマニア館の足元の敷石';scene.add(root)
 const away=new T.Group();away.name='ルーマニア館の遠景の付属';scene.add(away)
 const P=[],U=[],J=[]
 // UVは8以上が別の材質の印なので、4分の1にして渡す。
 // 地面の起伏に沿わせるため、約0.7mの升に分ける。
 const sheet=(rows,point)=>{
  let last=null
  for(const r of rows){
   const o=P.length/3,list=point(r)
   for(const [u,d]of list){const [x,z]=at(u,d);P.push(x,ground(x,z)+.012,z);U.push(u/4,d/4)}
   if(last!==null)for(let j=1;j<list.length;j++)J.push(last+j-1,o+j-1,o+j,last+j-1,o+j,last+j)
   last=o
  }
 }
 const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
 sheet(steps(-2.9,17.8,30),u=>steps(-.9,4.5,8).map(d=>[u,d]))
 // 西の入口のくぼみの床。戸の前まで同じ敷石が続く（886-0）。
 sheet(steps(-.55,2.6,5),u=>steps(-3.5,-.9,4).map(d=>[u,d]))
 sheet(steps(-.9,-29.9,42),d=>steps(-1.5,outer(d),5).map(u=>[u,d]))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
 const m=light.material(5,null,[.523,.526,.538]);m.side=T.DoubleSide
 const spot='base*=.89+tile*.237;'
 if(!m.fragmentShader.includes(spot))throw Error('ルーマニア館の敷石の材質')
 m.fragmentShader=m.fragmentShader.replace(spot,`
    {vec2 W=U*4.;n=vec3(n.x,abs(n.y),n.z);
     float row=W.x/.105,u=W.y/.21+.5*mod(floor(row),2.);
     vec2 aa=vec2(fwidth(W.y)/.21,fwidth(W.x)/.105)+1e-4,q=vec2(u,row);
     vec2 d=min(fract(q),1.-fract(q));
     // 壁から道へ向く通しの目地は、砂が抜けて黒く開き、場所で濃さが違う。横の目地はほとんど見えない（875を真上へ直した図。目地の間隔は約11cm）。
     float open=.25+.75*smoothstep(.25,.75,noise2(vec2(floor(row+.5)*3.7,W.y*1.3)));
     float joint=max(.55*(1.-smoothstep(.028,.028+aa.x,d.x)),4.2*open*(1.-smoothstep(.045,.045+aa.y,d.y)));
     float each=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5),close=1.-smoothstep(.35,1.1,max(aa.x,aa.y));
     base*=(.96+.08*tile.r)*(1.+(.07*each-.035)*close)*(1.-mix(.035,.10*joint,close));
     // 入場の列を分ける黒と白の破線（幅4cm、黒と白で約24cmごと。886を真上へ直した図）と、道との境の見切り。
     float ae=max(fwidth(W.y),.001);
     if(W.y>-.5&&W.x>-2.6){
       float lane=min(abs(W.y-4.36),min(abs(W.y-3.42),min(abs(W.y-2.5),abs(W.y-1.58))));
       lane=min(lane,abs(W.y-.42)+9.*step(W.x,1.1));
       // 列の北の端は、白だけの破線と、つながった白い線に変わる。
       float from=W.y<1.2?1.1:W.y<2.?-2.24:W.y<3.?-1.3:-2.3,pale=W.y<1.2?-9.:W.y<2.?-.6:W.y<3.?.8:W.y<4.?1.2:-9.,solid=step(W.y,2.)*step(1.2,W.y)*step(W.x,-.6);
       float tape=(1.-smoothstep(.02,.02+ae,lane))*step(from,W.x)*(1.-step(4.,W.y)*step(-2.38,W.x)*step(W.x,-1.72)),run=W.x/.24,ar=max(fwidth(run),.001);
       float dash=smoothstep(.0,ar,fract(run))*(1.-smoothstep(.54,.54+ar,fract(run))),gap=1.-dash;
       base=mix(base,mix(vec3(.075),vec3(.70),step(W.x,pale)),tape*max(dash,solid));base=mix(base,vec3(.70),tape*gap*step(3.,W.y)*step(pale,W.x));
       base=mix(base,vec3(.10,.105,.11),smoothstep(4.44-ae,4.44,W.y));
     }}`)
 m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const floor=new T.Mesh(g,m);floor.name='ルーマニア館の小さな敷石';root.add(floor)
 // 入口へ導く破線、北の端の白い線、床の矢印（テープ）。協会の実写886を真上へ直した図で、位置と向きを1つずつ読んだ。
 {
  const V=[],K=[],I=[],strip=(u0,d0,u1,d1,w,c)=>{const l=Math.hypot(u1-u0,d1-d0),a=-(d1-d0)/l*w/2,b=(u1-u0)/l*w/2,o=V.length/3;for(const [u,d]of[[u0-a,d0-b],[u1-a,d1-b],[u1+a,d1+b],[u0+a,d0+b]]){const [x,z]=at(u,d);V.push(x,ground(x,z)+.016,z);K.push(...c)}I.push(o,o+1,o+2,o,o+2,o+3)}
  const ink=[.075,.075,.08],white=[.70,.70,.70]
  const dashed=(u0,d0,u1,d1,c,step=.24)=>{const l=Math.hypot(u1-u0,d1-d0),n=Math.round(l/step);for(let i=0;i<n;i++){const a=i/n,b=(i+.54)/n;strip(u0+(u1-u0)*a,d0+(d1-d0)*a,u0+(u1-u0)*b,d0+(d1-d0)*b,.04,c)}}
  dashed(.03,.45,-.1,-3.4,ink);dashed(1.08,.42,.97,-3.1,ink);dashed(-1.5,-.45,0,.48,ink)
  strip(-2.4,1.58,-2.54,-1.92,.04,white);dashed(-2.34,3.3,-2.35,2.2,white)
  // 矢印の中心と、進む向き（1は南、-1は北、0は入口の奥）
  for(const [u,d,s,c]of [[0.87,4.03,1,1],[-0.47,3.14,-1,0],[1.42,2.93,-1,1],[-0.42,2.11,1,1],[1.78,2.08,1,1],[-0.49,1.13,-1,1],[1.85,-0.13,0,1],[-2.63,4.19,1,0]]){
   // 1つの長さは約0.24m（白い1つだけ約0.34m）。黒と白の縞のテープを切って貼ってある。
   const h=c?.12:.17,b=h*.85,other=c?white:ink,p=s?(a,k)=>[u+a*s,d+k]:(a,k)=>[u+k,d-a],line=(a,k,A,K,t)=>strip(...p(a,k),...p(A,K),.045,t)
   line(-h,0,-h*.2,0,c?ink:white);line(-h*.2,0,h*.3,0,c?other:white);line(h*.3,0,h,0,c?ink:white)
   for(const k of[-1,1]){line(h,0,h-b*.4,k*b*.4,c?other:white);line(h-b*.4,k*b*.4,h-b*.9,k*b*.9,c?ink:white)}
  }
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(V,3));q.setAttribute('normal',new T.Float32BufferAttribute(V.map((v,i)=>i%3===1?1:0),3));q.setAttribute('color',new T.Float32BufferAttribute(K,3));q.setIndex(I)
  const t=light.material(5,null,[1,1,1],true);t.side=T.DoubleSide;t.polygonOffset=true;t.polygonOffsetFactor=-4;t.polygonOffsetUnits=-24
  const tape=new T.Mesh(q,t);tape.name='ルーマニア館の床のテープ';root.add(tape)
 }

 {
  const V=[],Q=[],I=[],C=[]
  for(const [u,d,v,e,nu,nd,plank]of feet){
   const o=V.length/3,nx=E[0]*nu+N[0]*nd,nz=E[1]*nu+N[1]*nd,l=Math.hypot(nx,nz)||1
   for(const [a,b]of[[u,d],[v,e]]){const [x,z]=at(a,b);for(const y of[ground(x,z)-.04,.66]){V.push(x,y,z);Q.push(nx/l,0,nz/l);C.push(plank,0)}}
   I.push(o,o+1,o+3,o,o+3,o+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setAttribute('uv',new T.Float32BufferAttribute(C,2));g.setIndex(I)
  const m=light.material(5,null,[.36,.328,.325]);m.side=T.DoubleSide
  m.fragmentShader=m.fragmentShader.replace(spot,`{vec3 timber=vec3(.41,.374,.37);${planks70}
     base=mix(vec3(.10,.092,.09),timber*.99,step(.5,U.x));}`)
  const foot=new T.Mesh(g,m);foot.name='ルーマニア館の壁の下端';away.add(foot)
 }
 const frame=workbench(scene,light,'ルーマニア館の大窓の枠',-200,72,34,ground),guide=workbench(scene,light,'ルーマニア館の誘導ブロック',-200,72,34,ground)
 const kit=workbench(away,light,'ルーマニア館の足元の付属',-194,74,34,ground)
 const yaw=Math.atan2(E[1],E[0])
 // 誘導ブロック（30cm角）。通りの側から北の入口へ。
 const tile=(x,z,a)=>{const y=ground(x,z);guide.box(x,y+.018,z,.297,.016,.297,a,0xb29372);for(const s of[-.105,-.035,.035,.105])guide.box(x-Math.sin(a)*s,y+.028,z+Math.cos(a)*s,.27,.006,.022,a,0xb99a78)}
 // 北の入口（874、大阪市の空中写真）。通りの側の点の板3枚から柱の間を通り、柱の奥で折れて硝子戸の側へ。色は会場共通の点字ブロックの値。奥の端は柱に隠れて見えないので、硝子の手前0.5mで止める。
 const dots=(x,z,a)=>{const y=ground(x,z),c=Math.cos(a),q=Math.sin(a);guide.box(x,y+.018,z,.297,.016,.297,a,0xb29372);for(const i of[-.1,-.033,.033,.1])for(const j of[-.1,-.033,.033,.1])guide.box(x+c*i-q*j,y+.028,z+q*i+c*j,.026,.006,.026,a,0xb99a78)}
 {const run=(p,q)=>{const a=at(...p),b=at(...q),l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.round(l/.3),r=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<k;i++){const t=(i+.5)/k;tile(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r)}}
  run([-3.75,-12.8],[-.55,-12.8]);run([-.19,-13.1],[1.33,-20.6])
  for(const j of[-.3,0,.3])dots(...at(-3.9,-12.8+j),yaw)
  for(const i of[-.15,.15])for(const j of[-.15,.15])dots(...at(-.25+i,-12.8+j),yaw)}
 for(const i of[-.15,.15])for(const j of[-.15,.15]){const [x,z]=at(-2.05+i,-27.65+j);tile(x,z,yaw)}
 // 西の戸の前の3枚（886-0）。
 for(const j of[-.3,0,.3]){const [x,z]=at(.96+j,-3.32);tile(x,z,yaw+Math.PI/2)}
 // 丸い防犯カメラ（886-0・1）。
 for(const [u,h]of[[3.09,6.32],[16.3,5.85]]){const [x,z]=at(u,-.60),[p,q]=at(u,-.52),y=ground(...at(u,1))+h;kit.box(x,y,z,.13,.13,.16,yaw,0xdfe2e4);kit.pipe([p,y-.10,q],[p,y-.03,q],.055,0xe6e8ea,'普通',10);kit.pipe([p,y-.13,q],[p,y-.10,q],.04,0x25282c,'普通',10)}
 // 西の大窓（886-0・1）。外枠は壁から張り出す濃い灰色の箱、縦は約1.14mごと、横は3段。硝子は向かいの空と棟を映す。
 const gy=ground(...at(0,1)),bar=(u0,u1,y0,y1,d0,d1,c)=>{const [x,z]=at((u0+u1)/2,(d0+d1)/2);into.box(x,gy+(y0+y1)/2,z,u1-u0,y1-y0,d1-d0,yaw,c)}
 let into=frame
 const steel=0x39434f,panes=[]
 bar(6.16,6.36,0,6.08,-.70,-.24,steel);bar(13.10,13.30,0,6.08,-.70,-.24,steel);bar(6.36,13.10,5.80,6.08,-.70,-.24,steel);bar(6.36,13.10,0,.10,-.70,-.24,steel)
 for(let i=1;i<6;i++){const u=6.36+i*6.74/6;bar(u-.028,u+.028,.10,5.80,-.42,-.30,0x46515d)}
 for(const y of[2.15,3.98])bar(6.36,13.10,y-.028,y+.028,-.42,-.315,0x46515d)
 panes.push([6.36,13.10,.10,5.80,-.372,1])
 // 西の入口の奥の硝子戸（886-0の元画像）。両開きの戸、右脇と上の嵌め殺し、小さな四角いつまみ。奥行き-3.5mの面。
 into=kit
 const dark=0x1b1e22,D=-3.50
 for(const [a,b]of[[.07,.15],[2.10,2.18],[2.48,2.66]])bar(a,b,0,4.70,D-.06,D+.04,dark)
 for(const [a,b]of[[0,.05],[2.12,2.41],[3.66,3.74],[4.62,4.70]])bar(.07,2.66,a,b,D-.06,D+.045,dark)
 for(const [a,b]of[[.15,.24],[1.05,1.135],[1.145,1.23],[2.02,2.10]])bar(a,b,.05,2.12,D-.04,D+.05,0x202327)
 for(const [a,b]of[[.24,1.05],[1.23,2.02]]){bar(a,b,.05,.36,D-.04,D+.05,0x202327);bar(a,b,1.93,2.12,D-.04,D+.05,0x202327)}
 for(const u of[1.09,1.19]){bar(u-.012,u+.012,1.23,1.265,D+.05,D+.085,0xc9ccd0)}
 panes.push([.15,2.48,.05,4.62,D,0])
 // 入口の左の袖は、奥まった濃い木の壁。
 bar(-.60,.07,0,4.70,D-.02,D+.02,0x2b2422)
 kit.end();frame.end();guide.end()
 // 敷石は下へ沈まないよう手前に寄せて描くので、その上の誘導ブロックはさらに手前に寄せる。
 for(const o of scene.children)if(o.name==='ルーマニア館の誘導ブロック')o.traverse(m=>{if(m.isMesh){m.material.polygonOffset=true;m.material.polygonOffsetFactor=-4;m.material.polygonOffsetUnits=-24}})
 for(const [u0,u1,y0,y1,d,open]of panes){
  const g=new T.PlaneGeometry(u1-u0,y1-y0),[x,z]=at((u0+u1)/2,d);g.rotateY(Math.atan2(N[0],N[1])).translate(x,gy+(y0+y1)/2,z)
  const m=light.material(5,null,[.12,.13,.15]),end='if(any(isnan(result))'
  if(!m.fragmentShader.includes(end))throw Error('ルーマニア館の硝子')
  m.fragmentShader=m.fragmentShader.replace(end,`
    {// 映り込み。地平の近くは向かいの大屋根リングと棟の暗い影、上は空。
     vec3 ray=reflect(-view,n);float side=dot(ray.xz,vec2(.38661,.92224))*9.;
     float skyline=.115+.018*sin(side*1.7)+.03*smoothstep(.2,.8,sin(side*.6+1.));
     float air=smoothstep(skyline-.006,skyline+.006,ray.y);
     vec3 sky=atmosphere(normalize(vec3(ray.x,max(ray.y,.05),ray.z)));
     float dusk=clamp(dot(sky,vec3(.33)),0.,1.);
     vec3 block=mix(vec3(.13,.115,.105),vec3(.21,.15,.12),smoothstep(.02,skyline,ray.y))*(.15+1.1*dusk);
     float facing=1.-max(dot(n,view),0.),mirror=${open?'.62':'.20'}+.35*pow(facing,3.);
     result=mix(result*.55,mix(block,sky*.92,air),mirror);}
   `+end)
  const p=new T.Mesh(g,m);p.name=open?'ルーマニア館の西の大窓':'ルーマニア館の西の硝子戸';(open?root:away).add(p)
 }

 // 「食堂」の切り文字。1字約46cm、縦組み。壁から2cm浮かせる。
 const c=document.createElement('canvas');c.width=128;c.height=256
 const x2=record(c);x2.fillStyle='#000';x2.fillRect(0,0,128,256);x2.fillStyle='#fff';x2.textAlign='center';x2.textBaseline='middle'
 x2.font='bold 112px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';x2.fillText('食',64,66);x2.fillText('堂',64,192)
 const tex=new T.CanvasTexture(c);tex.anisotropy=4
 const [sx,sz]=at(-1.005,-.675),base=ground(sx,sz),q=new T.PlaneGeometry(.50,1.0)
 q.rotateY(Math.atan2(N[0],N[1])).translate(sx,base+2.625,sz)
 const s=light.material(5,null,[.74,.76,.78]);s.uniforms.tex={value:tex}
 if(!/uniform sampler2D tex\b/.test(s.fragmentShader))s.fragmentShader=s.fragmentShader.replace('void main(','uniform sampler2D tex;\nvoid main(')
 s.fragmentShader=s.fragmentShader.replace(spot,'if(texture2D(tex,U).r<.5)discard;')
 within(s,'tex',c)
 const sign=new T.Mesh(q,s);sign.name='ルーマニア館の食堂の文字';away.add(sign)
 far[0].attach(away)
 return root
}
