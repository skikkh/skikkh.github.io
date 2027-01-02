// サウジアラビア館の石張りの目地（離れた形）、前の棟と奥の棟の黒い格子の屋根、夜の壁の灯り。
// 目地: 協会の実写487番（朝）、TECTURE MAG（テクチャーマガジン、晴れの昼）、HETGALLERY（ヘットギャラリー）の昼1〜9・14枚目。どれも石より濃い細い線。
// 格子の屋根と角の灯りの腕: HETGALLERY 1・2・3・5・8・9枚目と空中写真。夜の壁は同11・15枚目。足元だけが暖かく、上は暗い。
import * as T from './lib/three.module.min.js'
import {saudiYaw,saudiStoneHere} from './ext-d-skins.js'
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);',at='float lambert=sat(dot(n,sun));'
const lit='vec3 result=base*(light*occ+key*direct);'
// 境目は通路の真ん中。東を向く館の壁が境目で2色に割れないよう、その面だけ3.4m広げる。北を向く裏の壁は東の角まで含める
const zone='P.z>-286.&&P.z<-183.1&&P.x<(n.z>.5&&P.z>-206.?-44.5:-63.5+.17*(P.z+275.)+3.4*step(.2,n.x))&&P.x>(P.z<-262.6?-107.:max(-101.,-96.+.42*(P.z+235.)))'
export function saudiStone(meshes,far=false){
 for(const root of meshes)root.traverse(o=>{
  const m=o.material;if(!m?.fragmentShader?.includes(at)||m.fragmentShader.includes('saudiNight')||!m.fragmentShader.includes('void main(){'))return
  if(far&&m.fragmentShader.includes('saudiPlaster'))m.fragmentShader=m.fragmentShader.replace('void main(){',`float stoneHash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453);}
  void main(){`).replace(at,`
  if(abs(n.y)<.7&&${zone}&&min(base.r,min(base.g,base.b))>.45){ // saudiJoints 近くの石張り（ext-d-skins.js の cobble）と同じ割り付け
   ${saudiYaw}float yawJ=radians(yawQ);
   vec3 flatJ=base;vec2 qJ=vec2(dot(P,vec3(cos(yawJ),0.,sin(yawJ))),P.y)/.50+vec2(17.3,41.7);float wJ=max(min(length(fwidth(qJ)),2.4*length(fwidth(P))),1e-4),keepJ=(1.-smoothstep(.22,.75,wJ))*${saudiStoneHere};
   if(keepJ>.01){
    vec2 iJ=floor(qJ),fJ=fract(qJ),rJ,bJ;float mJ=9.,eJ=1.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=vec2(stoneHash(iJ+g),stoneHash(iJ+g+37.2)),r=g+.08+.84*h-fJ;float d=dot(r,r);if(d<mJ){mJ=d;rJ=r;bJ=g;}}
    for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=bJ+vec2(x,y),h=vec2(stoneHash(iJ+g),stoneHash(iJ+g+37.2)),r=g+.08+.84*h-fJ,d=r-rJ;if(dot(d,d)>1e-4)eJ=min(eJ,dot(.5*(r+rJ),normalize(d)));}
    base*=(.967+.066*mix(.5,stoneHash(iJ+bJ+5.1),keepJ))*(1.-.70*(1.-smoothstep(.0085,.0085+wJ*.6,eJ))*.022/(.022+wJ)*keepJ);
   }
   {float zK=(P.x+42.77061)*-.1732015+(P.z+237.97895)*-.9848864,xK=(P.x+42.77061)*-.9848864-(P.z+237.97895)*-.1732015,aK=max(length(fwidth(P)),1e-4),dK=min(abs(zK-25.74),abs(zK-29.20));if(xK>18.&&xK<20.)base*=1.-.62*(1.-smoothstep(.014,.014+aK*.7,dK))*min(1.,.036/aK);if(P.y<3.79&&(xK-19.02)-.0835*(zK-29.22)>.035&&(xK-19.02)-.0835*(zK-29.22)<1.&&min(min(abs(zK-12.14),abs(zK-15.49)),abs(zK-20.84))<.66)base=flatJ;float sK=(xK-20.29)*.852+(zK-29.41)*.523,eK=abs((zK-29.41)*.852-(xK-20.29)*.523);if(eK<.07&&sK>-.02&&sK<1.82&&P.y>6.36&&P.y<9.15){float fK=1.-smoothstep(.0,aK,min(min(min(sK,1.80-sK)-.05,9.13-P.y-.05),abs(abs(sK-.90)-.045)-.030));base=mix(vec3(.028,.032,.036),vec3(.016,.015,.014),fK);}}
  }
  ${at}`)
  // 日陰の壁は青緑に沈まない。日の当たる明るい床と向かいの壁の照り返しを受ける
  if(m.fragmentShader.includes(lit))m.fragmentShader=m.fragmentShader.replace(lit,lit+`if(abs(n.y)<.7&&${zone})result+=base*vec3(.066,.030,.016)*(1.-.8*direct)*(1.-after); // saudiBounce
  `)
  if(m.fragmentShader.includes(wash))m.fragmentShader=m.fragmentShader.replace(wash,wash+`
   if(abs(n.y)<.7&&${zone}){ // saudiNight 壁の上まで届く黄色い灯りは無い。足元の灯りだけが壁を照らす
    float lowN=max(0.,P.y-.25),openN=smoothstep(-258.,-266.,P.z);
    // 壁の足元に途切れない1本の線の灯り。来場者の夜の写真（Beixepo、リングの上から）と HETGALLERY の夜の路地の写真で共通
    fixtures=base*vec3(.050,.047,.054)+base*vec3(1.30,.74,.33)*openN*(.95*exp(-lowN/.45)+.26*exp(-lowN/1.7));
    fixtures+=vec3(1.25,.80,.38)*openN*smoothstep(.015,.03,P.y)*(1.-smoothstep(.065,.08+.5*fwidth(P.y),P.y))*min(1.,.05/max(fwidth(P.y),.001)); // footLine
   }`)
  m.needsUpdate=true
 })
}
// 屋根 [天端の高さ, 外周, 角に灯りの腕を付けるか]
const tops=[
 [5.775,[[-76.42,-272.2],[-76.78,-276.03],[-78.78,-276.95],[-83.86,-274.56],[-82.76,-270.51]],true],
 [5.875,[[-90.64,-272.43],[-94.84,-274.65],[-95.3,-274.47],[-92.65,-267.94],[-88.23,-266.49]],true]]
const rim=[.80,.775,.755],slat=[.058,.046,.038],pit=[.018,.016,.015],arm=[.030,.031,.034]
// 奥の棟は ext-d-saudi-roof.js のくぼみの内側の線を使う。
// 2階の戸。協会の360度実写487番と来場者の写真（expo-keikei）で、閉じた黒いガラスの両開き戸。近づくと館内へ通れるように消える
function saudiDoor(scene,light){
 const a=[-67.848,-263.430],b=[-69.517,-264.091],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],o=[-u[1],u[0]],P=[],C=[]
 const put=(s,e,y,h,d,t)=>{const q=[[s,y],[e,y],[e,h],[s,h]].map(([m,v])=>[a[0]+u[0]*m+o[0]*d,v,a[1]+u[1]*m+o[1]*d]);for(const i of[0,1,2,0,2,3]){P.push(...q[i]);C.push(...t)}}
 const glass=[.028,.032,.036],frame=[.016,.015,.014]
 put(0,l,6.38,9.13,.10,glass);for(const [s,e]of[[0,.05],[l-.05,l],[.825,.885],[.915,.975]])put(s,e,6.38,9.13,.125,frame);put(0,l,9.06,9.13,.125,frame);put(0,l,6.38,6.46,.125,frame)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();g.computeBoundingSphere()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;m.fragmentShader=m.fragmentShader.replace(at,'if(dist<13.)discard; // saudiDoor\n  '+at)
 const mesh=new T.Mesh(g,m);mesh.name='サウジアラビア館・2階の黒いガラス戸';mesh.castShadow=false;mesh.updateMatrixWorld(true);mesh.matrixAutoUpdate=false;scene.add(mesh)
}
export function saudiLouvres(scene,light,cells){
 saudiDoor(scene,light)
 const P=[],C=[]
 const tri=(a,b,c,t)=>{P.push(...a,...b,...c);C.push(...t,...t,...t)},quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)}
 const inset=(p,w)=>{const n=p.length,A=p.reduce((s,q,i)=>s+q[0]*p[(i+1)%n][1]-p[(i+1)%n][0]*q[1],0),g=Math.sign(A)
  const line=p.map((q,i)=>{const r=p[(i+1)%n],dx=r[0]-q[0],dz=r[1]-q[1],l=Math.hypot(dx,dz);return [q[0]-g*dz/l*w,q[1]+g*dx/l*w,dx,dz]})
  return p.map((_,i)=>{const [x,z,a,b]=line[(i+n-1)%n],[X,Z,c,d]=line[i],D=a*d-b*c;const t=((X-x)*d-(Z-z)*c)/D;return [x+a*t,z+b*t]})}
 // 外周を直線の帯で切り、細い板を1枚ずつ置く
 const louvre=(q,y,pitch)=>{
  let best=0,ang=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>best){best=l;ang=Math.atan2(b[1]-a[1],b[0]-a[0])}})
  const c=Math.cos(ang),s=Math.sin(ang),r=q.map(([x,z])=>[x*c+z*s,z*c-x*s]),v=r.map(e=>e[1]),back=(u,w,h)=>[u*c-w*s,h,u*s+w*c]
  for(let w=Math.min(...v)+pitch/2;w<Math.max(...v);w+=pitch){
   const x=[];r.forEach((a,i)=>{const b=r[(i+1)%r.length];if((a[1]>w)!==(b[1]>w))x.push(a[0]+(b[0]-a[0])*(w-a[1])/(b[1]-a[1]))});x.sort((a,b)=>a-b)
   for(let i=0;i+1<x.length;i+=2){const [a,b]=[x[i],x[i+1]],e=.024;if(b-a<.05)continue
    quad(back(a,w+e,y),back(b,w+e,y),back(b,w-e,y),back(a,w-e,y),slat)
    for(const k of[-e,e])quad(back(a,w+k,y-.14),back(b,w+k,y-.14),back(b,w+k,y),back(a,w+k,y),slat.map(t=>t*.7))}
  }
 }
 const flatPoly=(q,y,t)=>{for(const f of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[]))tri(...f.map(i=>[q[i][0],y,q[i][1]]),t)}
 for(const [y,o,arms]of tops){
  const q=inset(o,.44),n=o.length
  for(let i=0;i<n;i++){const j=(i+1)%n;quad([o[i][0],y,o[i][1]],[o[j][0],y,o[j][1]],[q[j][0],y,q[j][1]],[q[i][0],y,q[i][1]],rim)
   quad([q[i][0],y,q[i][1]],[q[j][0],y,q[j][1]],[q[j][0],y-.5,q[j][1]],[q[i][0],y-.5,q[i][1]],rim.map(t=>t*.8))}
  flatPoly(q,y-.5,pit);louvre(q,y-.06,.155)
  const cx=o.reduce((s,p)=>s+p[0],0)/n,cz=o.reduce((s,p)=>s+p[1],0)/n
  if(arms)q.forEach(([x,z],i)=>{if(i===1)return
   const dx=x-cx,dz=z-cz,l=Math.hypot(dx,dz),a=dx/l,b=dz/l,e=.03,bx=(u,v,h0,h1,w=e)=>{const k=[[-w,u],[w,u],[w,v],[-w,v]].map(([s,t])=>[x+a*t-b*s,z+b*t+a*s]),p=(m,h)=>[k[m][0],h,k[m][1]];quad(p(0,h1),p(1,h1),p(2,h1),p(3,h1),arm);quad(p(0,h0),p(1,h0),p(2,h0),p(3,h0),arm);for(let m=0;m<4;m++){const d=(m+1)%4;quad(p(m,h0),p(d,h0),p(d,h1),p(m,h1),arm)}}
   bx(-.09,-.03,y-.3,y+.42);bx(-.09,.62,y+.36,y+.42);bx(.52,.74,y+.24,y+.37,.05)})
 }
 for(const [y,,q]of cells)if(y<13.6&&y!==12.53&&y!==12.79)louvre(q,y-.07,.155)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();g.computeBoundingSphere()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='サウジアラビア館・黒い格子の屋根';scene.add(o);return o
}
