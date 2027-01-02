// いのち動的平衡館（88-10）の足元。丘の縁の段を地面へなだらかに落とし、入口の舗装、白い砂利の縁、排水の帯、低い照明を足す。
// 根拠: 協会の360度実写 222（X-54.3, Z114.6）と 230（X-91.1, Z147.7）。照明と排水の帯は足元の画素から位置を出した。
// 実物の入口の舗装は地面と同じ高さだが、3Dは館内の床に合わせて0.42m高い。歩ける斜路（hall-x05-plan.js の rampIn、rampOut）と同じ傾きの面を左右へ広げて納める。
import * as T from './lib/three.module.min.js'
// 縁の点 [X, Z, 縁の高さ, 種類]。種類 n=題字の丘（砂利の縁と舗装）、e=入口、s=地面へ落ちる丘、x=出口
const foot=[[-61.52,110.44,.59,'n'],[-60.78,110.55,.59,'n'],[-60.3,110.69,.59,'n'],[-59.97,111.06,.59,'n'],[-59.69,111.75,.59,'n'],[-59.5,112.98,.59,'n'],[-59.56,114.23,.59,'n'],[-59.73,114.96,.59,'n'],[-60.17,115.85,.59,'n'],
 [-60.12,115.99,.42,'e'],[-59.4,116.52,.42,'e'],[-58.28,117.36,.42,'e'],[-57.81,117.46,.41,'s'],[-57.69,117.94,.4,'s'],[-57.76,119.8,.37,'s'],[-57.83,121.69,.35,'s'],[-58.21,124.66,.31,'s'],[-58.26,125.91,.29,'s'],[-58.09,127.15,.25,'s'],[-58.03,128.14,.24,'s'],[-58.13,128.89,.24,'s'],[-58.31,129.62,.24,'s'],[-58.6,130.3,.25,'s'],[-58.9,130.7,.26,'s'],[-59.28,131.03,.26,'s'],[-59.72,131.26,.26,'s'],[-60.21,131.39,.26,'s'],[-60.7,131.41,.28,'s'],[-62.3,131.16,.31,'s'],
 [-62.62,131.2,.31,'x'],[-64.2,132.86,.2,'x'],[-63.77,133.05,.16,'s'],[-63.33,133.28,.16,'s'],[-62.95,133.61,.16,'s'],[-62.7,134.04,.16,'s'],[-62.57,134.52,.16,'s'],[-62.59,135.02,.16,'s'],[-62.83,135.46,.16,'s'],[-63.38,135.97,.16,'s'],[-63.82,136.19,.16,'s'],[-67.73,137.05,.16,'s'],[-70.2,137.42,.16,'s'],[-72.88,138.03,.16,'s'],[-76.18,139.19,.16,'s'],[-78.71,140.26,.16,'s'],[-80.61,140.9,.16,'s'],[-85.63,142.43,.16,'s'],[-90.73,143.68,.16,'s']]
// 丘の南西の角。コンクリートの斜面が、まっすぐな縁で黒い床と排水の帯に納まる。協会の実写 893 を真上へ直した図と、大阪市の空中写真の両方で位置を測った。
// skirt は丘の縁、rim はその外の縁（帯の内側と、黒い床との境）、west/south は排水の帯の [内, 外]、lids は蓋の [X, Z, 幅]。
const skirt=[[-90.73,143.68],[-97.38,144.52],[-98.88,144.46],[-99.61,144.31],[-100.77,143.84],[-101.63,143.33],[-102.22,142.87],[-102.86,142.1],[-103.21,141.44],[-103.68,140.02],[-103.87,138.79],[-104.14,135.62]]
const rim=[[-104.32,135.62],[-104.12,138.79],[-104.05,141.4],[-104,143.7],[-103.27,143.7],[-103.25,146],[-101,145.87],[-96.5,145.53],[-93,145.22],[-91.3,144.65],[-90.64,144.05]]
const west=[[[-103.27,143.7],[-103.8,143.7]],[[-103.25,146],[-103.78,146]]]
const south=[[[-90.64,144.05],[-90.52,144.52]],[[-91.3,144.65],[-91.46,145.10]],[[-93,145.22],[-93.05,145.72]],[[-96.5,145.53],[-96.46,146.03]],[[-101,145.87],[-100.96,146.37]],[[-103.25,146],[-103.25,146.52]]]
const lids=[[-102.8,145.47,.8],[-102.1,145.65,.4],[-100.9,142.85,.5]]
// 入口の舗装の両脇、丘の裾に沿う砂利 [X, Z]
const sides=[[[-60.3,116.05],[-61,116.75],[-61.9,117.35],[-62.8,117.75],[-63.9,118.02],[-65,118.1],[-66.6,118.05]],
 [[-58.75,117.9],[-59.25,118.75],[-59.75,119.55],[-60.45,120.6],[-61,121.05],[-61.9,121.25],[-63.2,121.08],[-64.8,120.6],[-66.9,119.72],[-69,118.95]]]
const lamps=[[-57.83,117.06,.02],[-63.43,117.95,.5],[-57.45,122.24,.02],[-57.5,126.26,.02],[-94.07,144.75,.08],[-90.06,143.52,.02],[-85.77,142.54,.0],[-81.18,141.07,.07],[-75.98,139.12,.06],[-71.39,137.66,.13],[-68.7,136.98,.27]]
// 丘の裾の綱の柱と、膜を照らす上向きの灯（実写230の足元の画素を丘の面に当てて測った）
const posts=[[-92.41,.63,142.03],[-89.94,.59,141.89],[-87.43,.46,141.91],[-85.07,.27,141.95],[-82.6,.21,141.41],[-79.96,.36,140.32],[-76.19,.4,138.68]]
const spots=[[-91.6,.9,140.81],[-89.18,.77,141.06],[-85.4,.92,140.5],[-79.74,1.07,138.85],[-74.12,1.26,136.11]]
const mortar=[.73,.74,.738],apron=[.53,.52,.505],bed=[.52,.51,.50],drain=[.60,.59,.575],slot=[.23,.24,.26],stone=[.80,.815,.85],post=[.55,.545,.53],steelPlate=[.42,.43,.44]
export function equilibriumFoot(scene,light){
 const P=[],C=[],J=[],at=[]
 const face=(a,b,c,d,col)=>{const k=P.length/3;for(const p of[a,b,c,d]){P.push(...p);C.push(...col)}J.push(k,k+1,k+2,k,k+2,k+3)}
 // 種類ごとの断面: [縁からの距離, 高さ（縁の高さに対する割合、または負なら実の高さ）]。列は 丘、丘、砂利、舗装、帯
 const ring=foot.map(([x,z,h,k],i)=>{
  const a=foot[Math.max(0,i-1)],b=foot[Math.min(foot.length-1,i+1)];let nx=b[1]-a[1],nz=-(b[0]-a[0])
  if(k==='e'){nx=.785;nz=-.62;if(i===9){nx=.9;nz=-.43}}else if(k==='x'){nx=.785;nz=.62}
  const L=Math.hypot(nx,nz);nx/=L;nz/=L
  const w={n:[.32,.5,.95,Math.max(1.5,(-57.2-x)/Math.max(.45,nx))],e:[0,0,0,3.9],s:[h*1.2,h*2.4,h*2.4,h*2.4],x:[0,0,0,2.1]}[k]
  const y={n:[h*.42,.05,.045,.018],e:[h,h,h,.012],s:[h*.42,.02,.02,.02],x:[h,h,h,.012]}[k],band=k==='n'||k==='s'?.48:.02
  const p=(d,y)=>[x+nx*d,y+.004,z+nz*d]
  return [k==='e'||k==='x'?p(-.18,h+.004):p(0,h+.015),...w.map((d,j)=>p(d,y[j])),p(w[3]+band,.012)]
 })
 const cols=[mortar,mortar,bed,apron,drain]
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i],k=foot[i-1][3]+foot[i][3]
  for(let j=0;j<5;j++){
   // 長い舗装の面は細かく割り、傾きの変わり目を折らない
   const n=j===3?6:1
   for(let q=0;q<n;q++){const m=(s,t)=>[0,1,2].map(e=>s[e]+(t[e]-s[e])*q/n),o=(s,t)=>[0,1,2].map(e=>s[e]+(t[e]-s[e])*(q+1)/n);face(m(a[j],a[j+1]),m(b[j],b[j+1]),o(b[j],b[j+1]),o(a[j],a[j+1]),cols[j])}
  }
  if(k==='nn')at.push([a[2],b[2],b[3],a[3]])
  if(k==='ss'||k==='nn'){ // 排水の帯の継ぎ目と細い口
   const L=Math.hypot(b[4][0]-a[4][0],b[4][2]-a[4][2]),n=Math.max(1,Math.round(L/.6)),e=(s,t,u,v)=>[0,1,2].map(c=>{const l=s[c]+(t[c]-s[c])*u,r=a[5][c]+(b[5][c]-a[5][c])*u;return l+(r-l)*v+(c===1?.004:0)})
   for(let q=0;q<n;q++){const u=q/n,d=.012/L;face(e(a[4],b[4],u,.02),e(a[4],b[4],u+d,.02),e(a[4],b[4],u+d,.98),e(a[4],b[4],u,.98),slot)
    if(q%4===1){const v=(q+.5)/n,g=.05/L;face(e(a[4],b[4],v-g,.3),e(a[4],b[4],v+g,.3),e(a[4],b[4],v+g,.75),e(a[4],b[4],v-g,.75),slot)}}
  }
 }
 // 南西の角の斜面、排水の帯、角のます、蓋
 const line=(a,b,w,y)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2];face([a[0]-n[0],y(a),a[1]-n[1]],[a[0]+n[0],y(a),a[1]+n[1]],[b[0]+n[0],y(b),b[1]+n[1]],[b[0]-n[0],y(b),b[1]-n[1]],slot)}
 const edge=[...skirt.map(p=>[...p,.175]),...rim.map(p=>[...p,.018])]
 for(const f of T.ShapeUtils.triangulateShape(edge.map(p=>new T.Vector2(p[0],p[1])),[])){const [a,b,c]=f.map(i=>[edge[i][0],edge[i][2],edge[i][1]]);face(a,b,c,c,mortar)}
 for(const band of[west,south])for(let i=1;i<band.length;i++){
  const [a,d]=band[i-1],[b,c]=band[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.6)),at=(s,t,u)=>[s[0]+(t[0]-s[0])*u,s[1]+(t[1]-s[1])*u]
  face(...[a,b,c,d].map(p=>[p[0],.016,p[1]]),drain)
  for(let q=0;q<n;q++){line(at(a,b,q/n),at(d,c,q/n),.012,()=>.021);if(q%4===1){const v=(q+.5)/n,A=at(a,b,v),D=at(d,c,v);line(at(A,D,.3),at(A,D,.75),.1,()=>.021)}}
 }
 face(...[[-103.78,146],[-103.25,146],[-103.25,146.52],[-103.78,146.52]].map(p=>[p[0],.016,p[1]]),steelPlate)
 for(let i=0;i<=6;i++){const t=.03+i*.47/6;line([-103.75+t,146.03],[-103.75+t,146.49],.02,()=>.021);line([-103.75,146.03+t*.98],[-103.28,146.03+t*.98],.02,()=>.021)}
 for(const [i,[x,z,w]] of lids.entries()){
  // 蓋の高さ: 3つ目だけ丘の上（縁 .16 から上の段 .46 へ上がる面）
  const y=i===2?p=>.172+.128*(143.6-p[1]):()=>.023,h=w/2,q=[[x-h,z-h],[x+h,z-h],[x+h,z+h],[x-h,z+h]]
  q.forEach((p,k)=>line(p,q[(k+1)%4],.022,y))
 }
 // 入口の両脇の砂利の帯
 for(const [s,line] of sides.entries()){
  const y=x=>.42+Math.min(.115,Math.max(0,(-59.3-x)*.0185))
  const e=line.map(([x,z],i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=s?1:-1,n=[m*(b[1]-a[1])/L*-1,m*(b[0]-a[0])/L],w=.40;return [[x-n[0]*.12,y(x)+.05,z-n[1]*.12],[x+n[0]*w,y(x)+.012,z+n[1]*w]]})
  for(let i=1;i<e.length;i++){face(e[i-1][0],e[i][0],e[i][1],e[i-1][1],bed);at.push([e[i-1][0],e[i][0],e[i][1],e[i-1][1]])}
 }
 // 低い円柱の照明。頭は斜めに切れる
 for(const [x,z,y] of lamps)for(let i=0;i<14;i++){
  const a=i*Math.PI/7,b=a+Math.PI/7,r=.075,q=(t,h,s=1)=>[x+Math.cos(t)*r*s,y+h+(h>.5?.035*Math.cos(t):0),z+Math.sin(t)*r*s]
  face(q(a,0),q(b,0),q(b,.56),q(a,.56),post);face(q(a,.56,.86),q(b,.56,.86),q(b,.62,.86),q(a,.62,.86),slot);face(q(a,.62),q(b,.62),q(b,.76),q(a,.76),post);face(q(a,.76),q(b,.76),[x,y+.76,z],[x,y+.76,z],post)
 }
 // 角材1本。a,bは端の点、wは太さ
 const bar=(a,b,w,col)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A).normalize(),x=new T.Vector3(d.y>.9?1:-d.z,0,d.y>.9?0:d.x).normalize().multiplyScalar(w/2),y=x.clone().cross(d).normalize().multiplyScalar(w/2)
  const c=[a,b].map(e=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[e[0]+x.x*i+y.x*j,e[1]+x.y*i+y.y*j,e[2]+x.z*i+y.z*j]));for(let i=0;i<4;i++)face(c[0][i],c[0][(i+1)%4],c[1][(i+1)%4],c[1][i],col);face(...c[1],col)}
 const steel=[.56,.57,.59],cord=[.12,.12,.13]
 posts.forEach(([x,y,z],i)=>{bar([x,y-.05,z],[x,y+.52,z],.022,steel);if(!i)return
  const [a,b,c]=posts[i-1];for(const h of [.49,.27])for(let j=0;j<5;j++){const q=t=>[a+(x-a)*t,b+(y-b)*t+h-.10*t*(1-t),c+(z-c)*t];bar(q(j/5),q((j+1)/5),.010,cord)}})
 for(const [x,y,z] of spots){const L=Math.hypot(x+77,z-123),dx=-(x+77)/L,dz=-(z-123)/L;bar([x,y-.04,z],[x,y+.10,z],.03,slot);bar([x-dx*.07,y+.08,z-dz*.07],[x+dx*.09,y+.19,z+dz*.09],.10,steel)}
 let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(J);G=G.toNonIndexed();G.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1],true),stain='(kind==0||kind==2||kind==5)&&dist<162.';mat.side=T.DoubleSide
 // 汚れの式は面の向きごとに緑が乗り、継ぎはぎに見えるので使わない
 if(!mat.fragmentShader.includes(stain))throw Error('足元の材質の式を確認してください')
 mat.fragmentShader=mat.fragmentShader.replace(stain,'false')
 const m=new T.Mesh(G,mat);m.name='いのち動的平衡館の足元';m.receiveShadow=true;scene.add(m)
 // 砂利
 let s=8807;const r=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),L=[]
 for(const [a,b,c,d] of at){
  const w=(Math.hypot(b[0]-a[0],b[2]-a[2])+Math.hypot(c[0]-d[0],c[2]-d[2]))/2*Math.hypot(d[0]-a[0],d[2]-a[2])
  for(let i=0;i<w*330;i++){const u=r(),v=r(),p=[0,1,2].map(e=>(a[e]*(1-u)+b[e]*u)*(1-v)+(d[e]*(1-u)+c[e]*u)*v);L.push([...p,.024+.022*r(),r()*6.283,r(),.86+.2*r()])}
 }
 const g=new T.IcosahedronGeometry(1,0),ps=light.material(5,null,stone,false),R=new T.InstancedMesh(g,ps,L.length),M=new T.Matrix4(),q=new T.Quaternion(),E=new T.Euler()
 L.forEach(([x,y,z,k,a,t],i)=>R.setMatrixAt(i,M.compose(new T.Vector3(x,y+k*.35,z),q.setFromEuler(E.set(t*.6,a,t*.4)),new T.Vector3(k*(1+.5*t),k*.62,k))))
 R.name='いのち動的平衡館の白い砂利';R.computeBoundingSphere();scene.add(R)
 // 粒が1画素より小さくなる約60mより遠くでは粒を描かず、粒と下地と粒の間の陰を平均した色の面に替える
 const Q=[],K=[],white=[.655,.663,.685]
 for(const quad of at){const k=Q.length/3;for(const p of quad)Q.push(p[0],p[1]+.02,p[2]);K.push(k,k+1,k+2,k,k+2,k+3)}
 const F=new T.BufferGeometry();F.setAttribute('position',new T.Float32BufferAttribute(Q,3));F.setAttribute('color',new T.Float32BufferAttribute(Q.map((_,i)=>white[i%3]),3));F.setIndex(K);F.computeVertexNormals()
 const flat=new T.Mesh(F,mat);flat.name='いのち動的平衡館の白い砂利（離れた形）';flat.visible=false;scene.add(flat)
 return {update(p){const out=Math.hypot(p.x+72,p.z-126)>78;R.visible=!out;flat.visible=out}}
}
