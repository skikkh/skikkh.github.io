// 大屋根リングの南東の外側の通路。リングとレイガーデンの間の洗い出しの床、縁石、植え込みの背の高い草、北の植え込みの土留め。
// 根拠: 協会の360度実写 669-0、670-0・1・4、671-0・2（地上、夕方）と、大阪市の2025年の空中写真（昼）。
// 側溝の中心は ring-drain-points.js の点群の実測で半径337.7m。縁石と土留めは同心で、西の土留め（bed-interior.js の実測）の線が半径340.8〜341.8m。
// 南西の端の床、柵、鎖、歩道の線は669の高精細から。別々の向きの3枚で測った柱の位置のずれは約3cm。歩道の凹凸の線の色は資料が1種類なので、床と同じ色にして立体だけを付けた。
// 推定: 縁石の1本の長さ0.6m、北の土留めの高さ（西の実測0.96mと671-0の見え方から0.8m）、骨材の粒の大きさ。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {longTuft} from './ext-common-s-turf.js'
import {toWorld,lawnSouth} from './south-stage-plan.js'
const rad=Math.PI/180,at=(d,R)=>[R*Math.sin(d*rad),R*Math.cos(d*rad)]
export const INNER=337.78,CURB=340.52,BED=341.02
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// 北の植え込みの土留めの高さ。広場の口（d=48.9）で0、奥で0.8m、車路の手前で0へ下がる。
export const northWall=d=>d<48.9||d>52.9?0:.8*ease((d-48.9)/1.5)*ease((52.9-d)/.9)
// 西の植え込み。空中写真の濃い緑の輪郭。段床の円（中心240.2,257.4）の外側だけ。
const west=[[231.6,251.3],[246.5,236.5],[247.1,239],[247.9,242],[245.6,245],[243.6,248.6],[242,249.4],[233.4,250.6]]
const within=(x,z)=>{let v=false;for(let i=0,j=west.length-1;i<west.length;j=i++){const [a,b]=west[i],[c,e]=west[j];if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)v=!v}return v}
// 黒い網の柵の柱。1本目から角まで、角からリングの下を内側へ。
const net=[[221.03,261.41],[219.77,262],[218.27,262.7],[216.74,263.42],[214.94,264.29],[213.1,265.12],[212.35,264.18],[211.52,263.27],[210.19,261.7],[208.95,260.15],[207.7,258.6],[206.45,257.04],[205.2,255.48],[203.95,253.93],[202.7,252.37],[201.45,250.8],[200.2,249.4],[198.9,247.9],[197.6,246.45],[196.3,245],[195,243.5],[193.65,242],[192.3,240.5],[190.7,240.5],[189.1,240.5],[187.5,240.5]]
// 車道の向こう側の網の柵。水辺の柵の端から、リングの下へ。同じ669の2枚から測った柱。最後の1本手前は木の柱に隠れて推定。
const beyond=[[207.73,272.21],[206.9,271.48],[206.16,270.48],[204.85,269.2],[204.3,268.5],[203.17,266.93],[201.63,265.42],[200.09,263.91]]
export function ringNetBlocked(x,z){
 if(x<187.2||x>222.3||z<240.2||z>272.5)return false
 for(const [row,from]of [[net,[221.8,261.4]],[beyond,[208.01,272.19]]])for(let i=0;i<row.length;i++){const [a,b]=i?row[i-1]:from,[c,d]=row[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(Math.hypot(x-a-u*t,z-b-v*t)<.25)return true}
 return false
}
export function ringSouth(scene,light,ground,mobile){
 const P=[],N=[],C=[],U=[],J=[],F=38.78,L=54.2
 const vert=(p,q,c,u,v)=>{P.push(...p);N.push(...q);C.push(...c);U.push(u,v);return P.length/3-1}
 const strip=(rows)=>{for(let i=1;i<rows.length;i++)for(let k=1;k<rows[i].length;k++){const a=rows[i-1][k-1],b=rows[i-1][k],c=rows[i][k-1],d=rows[i][k];J.push(a,b,c,b,d,c)}}
 const lay=(R0,R1,y,c,kind,A=F,B=L)=>{const rows=[],n=Math.max(1,Math.round((B-A)/.1));for(let i=0;i<=n;i++){const d=A+(B-A)*i/n;rows.push([R0,typeof R1==='function'?R1(d):R1].map(R=>{const [x,z]=at(d,R);return vert([x,Math.max(0,ground(x,z)||0)+y,z],[0,1,0],c,kind,d*rad*CURB)}))}strip(rows)}
 const wash=[.663,.598,.558],stone=[.77,.77,.775],walk=[.535,.526,.517]
 lay(INNER,d=>d<39.13?Math.min(CURB,340.18+(d-38.78)*1.37):CURB,.022,wash,11);lay(CURB,CURB+.15,.026,stone,21,40.05)
 // 側溝の内側は、溝の端（39.29度）まで車道の色が見えていた。
 lay(336.9,INNER,.02,wash,11,F,39.29);lay(336.9,337.6,.02,wash,11,39.29,40.4)
 const flat=(ring,y,c,kind)=>{const id=ring.map(([x,z])=>vert([x,Math.max(0,ground(x,z)||0)+y,z],[0,1,0],c,kind,0));for(const [a,b,d]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){const [p,q,r]=[ring[a],ring[b],ring[d]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0;J.push(id[a],id[up?b:d],id[up?d:b])}}
 // 縁石の角から柵までの三角は、車道と同じ色の粗い骨材の舗装。
 flat([[219.19,260.74],[220.35,260.96],[221.05,261.44],[219.77,262.03],[216.74,263.45],[214.94,264.32],at(39.13,CURB),at(39.4,CURB),at(39.7,CURB),at(40.05,CURB)],.018,[.353,.370,.384],11)
 // 歩道。植え込みの南の縁から車道の縁石まで。角の縁石は、東の縁石から斜めに回り込む。
 const kerbZ=x=>196.63+.2918*x,verge=lawnSouth.filter(([p])=>p>-17).map(([p,q])=>toWorld(p,q))
 flat([[219.45,260.62],[220.5,259.72],[221.35,258.98],[222.2,258.95],...verge,[248,268.4],[248,kerbZ(248)-.01],[235,kerbZ(235)-.01],[222,kerbZ(222)-.01],[220.5,260.85]],.012,walk,51)
 flat([[219.19,260.72],[219.42,260.55],[220.45,260.78],[221.2,261.2],[222,kerbZ(222)],[222,kerbZ(222)+.2],[221.1,261.42],[220.35,260.95]],.027,stone,46)
 // 視覚障害者用の凹凸の線。0.3m幅に4本の線。
 {const line=[[220.56,259.6],[220.88,260.02],[222.26,260.36],[224.74,261.06],[235.1,264.17],[246,267.42]]
  for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b),e=[-(d-b)/l,(c-a)/l],bar=(s,w,y,k)=>flat([[a+e[0]*(s-w),b+e[1]*(s-w)],[c+e[0]*(s-w),d+e[1]*(s-w)],[c+e[0]*(s+w),d+e[1]*(s+w)],[a+e[0]*(s+w),b+e[1]*(s+w)]],y,k,51)
   const ridge=s=>{const q=(o,h,t)=>[(t?c:a)+e[0]*(s+o),Math.max(0,ground(t?c:a,t?d:b)||0)+h,(t?d:b)+e[1]*(s+o)]
    // 山は床と同じ色の立体。高さ5mm、上の幅24mm、両脇は斜め。色は足さない。
    for(const [o,O,h,H,n1]of [[-.018,-.012,.016,.021,-1],[-.012,.012,.021,.021,0],[.012,.018,.021,.016,1]]){const N1=n1?[e[0]*n1*.64,.77,e[1]*n1*.64]:[0,1,0],v=[q(o,h,0),q(O,H,0),q(o,h,1),q(O,H,1)].map(p=>vert(p,N1,walk,51,0));J.push(v[0],v[2],v[1],v[1],v[2],v[3])}}
   bar(0,.15,.016,walk);for(const s of [-.1125,-.0375,.0375,.1125])ridge(s)}}
 // 北の土留め。突き固めた土のような茶の面を、上へ少し倒す。上端から奥へ土の面をつなぐ。
 const face=[],soil=[]
 for(let i=0;i<=80;i++){
  const d=48.9+4*i/80,h=northWall(d),[sx,sz]=[Math.sin(d*rad),Math.cos(d*rad)]
  face.push([0,.5,1].map(t=>{const R=BED+.3*h*t;return vert([R*sx,h*t-.01,R*sz],[-sx*.95,.31,-sz*.95],[.40,.315,.255],31,h*t)}))
  soil.push([0,.35,.7,1].map(t=>{const R=BED+.3*h+(344.6-BED-.3*h)*t,x=R*sx,z=R*sz;return vert([x,Math.max(h*(1-t)*(1-.4*t),Math.max(0,ground(x,z)||0)-.02*(t===1))+.004,z],[0,1,0],[.27,.235,.165],41,d)}))
 }
 strip(face);strip(soil)
 const g=new T.BufferGeometry()
 for(const [k,a,s]of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 g.setIndex(J)
 const m=accessMaterials(light).pavement;m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    vec2 turned=mat2(.906,.423,-.423,.906)*P.xz;
    #define HR(c) fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453)
    if(U.x<16.){
      // 洗い出し。約9mmと約17mmの粒を升ごとの乱数で作り、遠くでは平均へ戻す。
      vec2 a7=turned/.009,b7=P.xz/.017;
      float da=max(fwidth(a7.x),fwidth(a7.y)),db=max(fwidth(b7.x),fwidth(b7.y));
      base*=1.+.36*(HR(floor(a7))-.5)*(1.-smoothstep(.5,2.4,da))+.16*(HR(floor(b7)+7.)-.5)*(1.-smoothstep(.5,2.6,db));
      base*=1.+.05*sin(P.x*.41+1.7*sin(P.z*.23))*sin(P.z*.37+1.3*sin(P.x*.19));
    }else if(U.x<26.){
      float e7=abs(fract(U.y/.6)-.5)*.6,w7=max(fwidth(U.y),.004);
      base*=mix(.8,1.,smoothstep(.295,.295-w7,e7))*(.96+.08*HR(vec2(floor(U.y/.6),3.)));
    }else if(U.x<36.){
      // 型枠1段（約0.26m）ごとの筋と、雨だれの弱いむら。
      float s7=abs(fract(U.y/.262)-.5)*.262,w7=max(fwidth(U.y),.003);
      base*=mix(.66,1.,smoothstep(.129,.129-w7,s7))*(.92+.16*texture2D(grain,vec2(P.x-P.z,P.y)*.31).r);
    }else if(U.x<46.5)base*=U.x>43.?.94+.1*texture2D(grain,P.xz*.7).g:.7+.6*texture2D(grain,P.xz*.9).g;
    else{vec2 f7=turned/.011;float d7=max(fwidth(f7.x),fwidth(f7.y));base*=1.+.16*(HR(floor(f7))-.5)*(1.-smoothstep(.5,2.4,d7));base*=1.+.045*sin(P.x*.31+1.7*sin(P.z*.19))*sin(P.z*.27+1.3*sin(P.x*.23));}`)
 // リングの下の床（light.js の ringFine）と同じ敷材。木の架構から戻る光も同じ式で足し、柱の線で色が切れないようにする。
 m.fragmentShader=m.fragmentShader.replace('vec3 result=base*(light*occ+key*direct);',`if(U.x<16.&&length(P.xz)<340.6){
    float side7=.033+.69*max(.0,.657-light.r*occ);
    base*=1.17; // 粒の描き方が違うぶんの平均の明るさ。境をはさむ画素の比で決めた
    light+=vec3(1.,.823,.708)*(1.-after)*(1.-dusk*.7)*(1.-smoothstep(.09,.94,ambientLight))*(1.-direct)*side7/max(.45,occ);
  }
  vec3 result=base*(light*occ+key*direct);`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-14
 const floor=new T.Mesh(g,m);floor.name='リング南東の通路・縁石・北の土留め';scene.add(floor)
 // 黒い網の柵と、歩道の柵との間の鎖2本
 {
  const Q=[],K=[],V=new T.Vector3(),iron=[.12,.12,.126],h0=(x,z)=>Math.max(0,ground(x,z)||0)
  const beam=(a,b,w,h)=>{const [ax,ay,az]=a,[bx,by,bz]=b,l=Math.hypot(bx-ax,by-ay,bz-az),D=new T.Vector3((bx-ax)/l,(by-ay)/l,(bz-az)/l),S=Math.abs(D.y)>.9?new T.Vector3(1,0,0):new T.Vector3(-D.z,0,D.x).normalize(),U=S.clone().cross(D).normalize();S.crossVectors(D,U)
   const c=[a,b].flatMap(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[p[0]+S.x*s*w/2+U.x*t*h/2,p[1]+S.y*s*w/2+U.y*t*h/2,p[2]+S.z*s*w/2+U.z*t*h/2])),i=Q.length/3
   for(const p of c)Q.push(...p);for(let s=0;s<4;s++){const t=(s+1)%4;K.push(i+s,i+t,i+4+t,i+s,i+4+t,i+4+s)}K.push(i,i+2,i+1,i,i+3,i+2,i+4,i+5,i+6,i+4,i+6,i+7)}
  for(const row of [net,beyond])row.forEach(([x,z],i)=>{const y=h0(x,z);beam([x,y,z],[x,y+1.13,z],.036,.036)
   if(!i)return;const [a,b]=row[i-1],l=Math.hypot(x-a,z-b),u=[(x-a)/l,(z-b)/l],p=(s,h,o=0)=>[a+u[0]*s-u[1]*o,h0(a+u[0]*s,b+u[1]*s)+h,b+u[1]*s+u[0]*o]
   for(let s=.03;s<l;s+=.055){beam(p(s,.05,.03),p(s,1.14,.03),.004,.004);beam(p(s,1.14,.03),p(s,1.2,-.02),.004,.004)}
   for(const h of [.08,.2,.32,.44,.56,.68,.8,.92,1.04,1.14])beam(p(0,h,.034),p(l,h,.034),.005,.005)
   beam(p(0,1.2,-.02),p(l,1.2,-.02),.005,.005)})
  for(const h of [.42,.9])for(let k=0;k<16;k++){const q=t=>[221.8-.77*t,h0(221.4,261.4)+h-.5*t*(1-t),261.4+.01*t];beam(q(k/16),q((k+1.15)/16),k%2?.026:.008,k%2?.008:.026)}
  const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(Q,3));w.setAttribute('color',new T.Float32BufferAttribute(Q.map((_,i)=>iron[i%3]),3));w.setIndex(K)
  const o=new T.Mesh(w.toNonIndexed(),light.material(5,null,[1,1,1],true));o.geometry.computeVertexNormals();o.name='リング南東の黒い網の柵と鎖';scene.add(o)
 }
 // 草。手本はSの longTuft。6mの升ごとに、近くだけ細かい株へ替える。
 let s=90217;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const cells=new Map(),gap=mobile?.5:.34
 const sow=(x,z,y,k)=>{const h=(.5+.5*r())*k,key=Math.floor(x/6)+','+Math.floor(z/6);(cells.get(key)??cells.set(key,[]).get(key)).push([x,y-.03,z,h*(.38+.1*r()),h,r()*6.283,.8+.35*r()])}
 for(let x=231;x<248.5;x+=gap)for(let z=236;z<251.5;z+=gap){const u=x+(r()-.5)*gap,v=z+(r()-.5)*gap;if(within(u,v)&&Math.hypot(u-240.2,v-257.4)>10.25&&Math.hypot(u,v)>341.3)sow(u,v,Math.max(0,ground(u,v)||0),.9)}
 for(let d=49.05;d<52.85;d+=gap/341/rad)for(let R=BED+.32;R<345.2;R+=gap){
  const D=d+(r()-.5)*gap/341/rad,Q=R+(r()-.5)*gap,h=northWall(D),[x,z]=at(D,Q),t=Math.max(0,(Q-BED-.3*h)/(344.6-BED-.3*h))
  if(h>.02)sow(x,z,Math.max(h*(1-Math.min(1,t))*(1-.4*Math.min(1,t)),Math.max(0,ground(x,z)||0)),.8)
 }
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const forms=[longTuft(true),longTuft(false)],M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),tint=new T.Color(),root=new T.Group(),list=[]
 for(const items of cells.values()){
  const pair=forms.map((f,i)=>{const o=new T.InstancedMesh(f,leaf,items.length);items.forEach(([x,y,z,w,h,e,k],j)=>{o.setMatrixAt(j,M.compose(a.set(x,y,z),q.setFromAxisAngle(up,e),b.set(w,h,w)));o.setColorAt(j,tint.setRGB(k*.84,k*1.02,k*.98))});o.computeBoundingSphere();o.name='リング南東の植え込みの草'+(i?'・中景':'');root.add(o);return o})
  list.push([items[0][0],items[0][2],pair])
 }
 scene.add(root)
 return p=>{for(const [x,z,[near,mid]]of list){const d=Math.hypot(p.x-x,p.y,p.z-z);near.visible=!mobile&&d<13;mid.visible=!near.visible&&d<(mobile?70:190)}}
}
