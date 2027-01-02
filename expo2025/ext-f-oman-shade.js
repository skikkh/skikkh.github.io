// オマーン館の中庭の上に張られた、ひだのある日よけの布。
// 根拠: 範囲とひだの向きは大阪市の2025年の空中写真（X -175.3〜-164.9、Z -0.4〜11.9、縦の筋が約0.65mごと）、
// たるみ、南の縁の張り綱と吊り金具は歩行動画 kShioC3FtKg の36〜42秒（会期中、くもりの昼）、2枚の間のすき間はHETGALLERYの中庭の写真。布の種類は未確認。
import * as T from './lib/three.module.min.js'
const west=-175.3,front=11.9,back=-.4,folds=16
// 東の端は、赤い壁の出入りに合わせて2段。
const edge=z=>z<6.2?-164.97:-166.08
// 高さは、HETGALLERYの春の正面の写真で、高さ6.51mの東の赤い壁との比から読み、西はすでにある黒い枠（上端5.6m）に合わせた（西5.4m、東5.9m。誤差は約0.3m）。
const line=(x,z)=>5.42+.5*(x-west)/(edge(z)-west)-.10*Math.sin(Math.PI*(z-back)/(front-back))
export function omanShade(scene,light){
 const root=new T.Group();root.name='オマーン館の中庭の日よけ';scene.add(root)
 const P=[],N=[],U=[],J=[]
 const pitch=(-164.97-west)/folds,sub=8
 // 布。ひだは奥行きの向きに走り、綱の間で放物線にたるむ。
 for(const [z0,z1]of[[back,6.08],[6.32,front]]){
  const right=edge((z0+z1)/2),nx=Math.round((right-west)/pitch*sub),nz=6,o=P.length/3
  for(let k=0;k<=nz;k++)for(let i=0;i<=nx;i++){
   const x=west+(right-west)*i/nx,z=z0+(z1-z0)*k/nz,t=((x-west)/pitch)%1,e=.17,zz=z
   P.push(x,line(x,zz)-e*4*t*(1-t),z)
   const s=-e*4*(1-2*t)/pitch,l=Math.hypot(s,1);N.push(-s/l,1/l,0);U.push((x-west)/pitch*.1,(z-z0)*.1)
   if(i&&k){const q=o+k*(nx+1)+i;J.push(q-nx-2,q-1,q-nx-1,q-nx-1,q-1,q)}
  }}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const cloth=light.material(5,null,[1,1,1]),spot='base*=.89+tile*.237;'
 if(!cloth.fragmentShader.includes(spot))throw Error('オマーン館の日よけの材質')
 cloth.side=T.DoubleSide
 // 上は空中写真の明るい灰色。下は写真館HETGALLERYのくもりの日の中庭の写真（空の近い側 170,158,160）と動画の灰色。赤い壁の照り返しは布の色に入れていない。
 // 共通の材質は、UVのxが8を超えると石の色へ替わる。UVは0.1倍にして渡す。
 cloth.fragmentShader=cloth.fragmentShader.replace(spot,`{
     vec2 q=U*10.;float below=step(cameraPosition.y,P.y),w=1.-smoothstep(5.,22.,dist);
     base=mix(vec3(.66,.68,.70),vec3(.60,.565,.57),below);
     // 日に焼けた縦の筋、細かなしわ、点の汚れ。
     float rib=texture2D(grain,vec2(q.x*.43,q.y*.013)).r-.5,crease=texture2D(grain,vec2(q.x*.09,q.y*.31)).r-.5;
     base*=1.+.16*rib+w*.14*crease;
     // ひだの山の縫い目と、布を継いだ濃い帯（1.63mごと）。
     float ax=max(fwidth(q.x),.002),hem=abs(fract(q.x+.5)-.5),join=abs(fract(q.x/2.53+.24)-.5)*2.53;
     base*=1.-.34*(1.-smoothstep(.018,.020+ax,hem))*min(1.,.04/ax);
     base*=1.-.62*(1.-smoothstep(.026,.028+ax,join))*min(1.,.055/ax);
     // 布に透けて見える、横に渡した綱と、山ごとの留め金具。
     float ay=max(fwidth(q.y),.002),k=q.y/1.62,cord=min(abs(fract(k)-.5),abs(fract(k+.035*sin(q.x*.4))-.47))*1.62;
     base*=1.-below*.30*(1.-smoothstep(.006,.008+ay,cord))*min(1.,.014/ay);
     base*=1.-below*.30*(1.-smoothstep(.035,.04+ay,max(cord,hem*.65)))*min(1.,.08/max(ax,ay));}`)
 const mesh=new T.Mesh(g,cloth);mesh.name='オマーン館の日よけの布';root.add(mesh)
 // 南北の縁の張り綱と、ひだの山ごとの吊り金具。
 const steel=light.material(5,null,[.50,.505,.51]),bars=[]
 const rod=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),h=d.length(),c=new T.CylinderGeometry(r,r,h,6,1,true);c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));c.translate(...A.add(B).multiplyScalar(.5).toArray());bars.push(c)}
 for(const z of[front,6.32,6.08,back]){
  const n=Math.floor((edge(z)-west)/pitch)
  rod([west,line(west,z)+.09,z+.03],[edge(z),line(edge(z),z)+.09,z+.03],.007)
  for(let i=0;i<=n;i++){const x=west+pitch*i,y=line(x,z);rod([x,y-.01,z],[x,y+.10,z+.03],.009)}
 }
 let count=0;for(const b of bars)count+=b.index.count
 const p=new Float32Array(count*3),nn=new Float32Array(count*3);let o=0
 for(const b of bars){const q=b.toNonIndexed();p.set(q.attributes.position.array,o);nn.set(q.attributes.normal.array,o);o+=q.attributes.position.array.length}
 const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(p,3));h.setAttribute('normal',new T.BufferAttribute(nn,3));h.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(count*2).fill(.3),2))
 const wires=new T.Mesh(h,steel);wires.name='オマーン館の日よけの綱';root.add(wires)
 courtLamps(root,light)
 return root
}

// 西の赤い壁の上に並ぶ黒い機器。映写機の箱2台（後ろの端に黄と黒の縞、横に通気の網）、四角い投光器4台、丸い投光器6台。
// 位置は歩行動画 kShioC3FtKg の40秒と42秒、写真館HETGALLERYの春の正面の写真を、3Dにある柱の間隔に当てはめて読んだ（誤差は約0.3m、南の壁は約1m）。
// 形は同じ写真館の中庭の写真と動画。丸い投光器の硝子は動画で橙に見えるが、資料が1つなので暗い硝子のままにした。
// あわせて、宙に浮いていた柱8本の下の端を、壁の裏と地面まで延ばす。
function courtLamps(root,light){
 const sets={black:[],pole:[],grey:[],yellow:[],vent:[],glass:[]}
 const box=(set,M,c,s,open)=>{const g=new T.BoxGeometry(...s).toNonIndexed();g.translate(...c);g.applyMatrix4(M);sets[set].push(g)}
 const at=(x,y,z,yaw,pitch)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),new T.Vector3(1,1,1))
 // 前は +z。高さは壁の上端から。
 const projector=(x,top,z,yaw)=>{
  const M=at(x,top+.42,z,yaw,.10)
  box('black',M,[0,0,0],[.62,.46,1.30]);box('black',M,[0,.245,-.02],[.68,.03,1.38])
  box('black',M,[0,.20,.74],[.66,.05,.24]);box('black',M,[.30,-.02,.74],[.04,.42,.22]);box('black',M,[-.30,-.02,.74],[.04,.42,.22])
  box('glass',M,[0,-.01,.652],[.34,.26,.01])
  for(const x of[-.312,.312])for(const z of[-.28,.16]){box('vent',M,[x,-.03,z],[.012,.20,.34])}
  // 後ろの端の縞。
  for(let i=0;i<5;i++)box(i%2?'black':'yellow',M,[0,-.184+i*.092,-.652],[.625,.092,.012])
  for(const x of[-.314,.314])for(let i=0;i<5;i++)box(i%2?'black':'yellow',M,[x,-.184+i*.092,-.61],[.012,.092,.075])
  box('black',at(x-.12,top+.09,z,yaw,0),[0,0,0],[.40,.20,.62])
 }
 const flood=(x,top,z,yaw)=>{
  const M=at(x,top+.27,z,yaw,.45)
  box('grey',M,[0,0,0],[.42,.30,.16]);box('black',M,[0,0,.084],[.44,.32,.02]);box('glass',M,[0,0,.096],[.37,.25,.006])
  for(let i=-3;i<=3;i++)box('black',M,[i*.05,0,-.105],[.010,.24,.06])
  const Y=at(x,top,z,yaw,0);for(const s of[-.20,.20])box('black',Y,[s,.16,0],[.012,.30,.05]);box('black',Y,[0,.02,0],[.41,.02,.06])
 }
 const spot=(x,top,z,yaw)=>{
  const M=at(x,top+.19,z,yaw,.30)
  for(const [r0,r1,l,o]of[[.075,.085,.20,0],[.10,.095,.05,.10]]){const g=new T.CylinderGeometry(r1,r0,l,12).toNonIndexed();g.rotateX(Math.PI/2);g.translate(0,0,o);g.applyMatrix4(M);sets.black.push(g)}
  const lens=new T.CircleGeometry(.08,12).toNonIndexed();lens.translate(0,0,.128);lens.applyMatrix4(M);sets.glass.push(lens)
  const Y=at(x,top,z,yaw,0);for(const s of[-.115,.115])box('black',Y,[s,.11,0],[.010,.20,.035]);box('black',Y,[0,.012,0],[.24,.016,.05])
 }
 projector(-175.45,4.29,3.15,2.45);projector(-175.45,3.79,11.7,2.45)
 for(const [x,top,z]of[[-175.4,3.73,19.3],[-175.4,3.73,18.85],[-175.4,3.73,14.2],[-175.55,3.79,10.2],[-175.55,3.79,9.85],[-175.55,3.79,9.5]])spot(x,top,z,1.9)
 for(const [x,top,z,yaw]of [[-175.4,3.73,15.6,1.9],[-175.55,3.79,8.35,1.9],[-175.65,4.29,.7,1.9],[-175.65,4.29,-3,1.7]])flood(x,top,z,yaw)
 for(const [x,y,z,low=2.7]of[[-175.76,2.78,4.535,-.02],[-175.38,2.78,5.205,-.02],[-175.735,4.66,-1.06],[-175.74,4.66,.535],[-175.75,4.66,2.135],[-175.405,4.17,7.615],[-175.43,4.17,9.21],[-175.455,4.17,10.805]]){
  const g=new T.CylinderGeometry(.078,.078,y-low,14,1,true).toNonIndexed();g.translate(x,(y+low)/2,z);sets.pole.push(g)}
 for(const [k,name,tint]of[['black','本体',[.050,.051,.055]],['pole','柱の下の端',[.082,.064,.071]],['grey','灰色の箱',[.33,.335,.34]],['yellow','縞',[.62,.40,.06]],['vent','通気の網',[.36,.345,.31]],['glass','硝子',[.10,.11,.13]]]){
  const L=sets[k],n=L.reduce((a,g)=>a+g.attributes.position.count,0),p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0
  for(const g of L){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2).fill(.3),2))
  const m=new T.Mesh(g,light.material(5,null,tint));m.name='オマーン館の壁の上の機器の'+name;root.add(m)
 }
}

// 前庭のミストの柱6本（高さ3.46m）。灰色だったが、実物はつや消しの黒（協会の360度実写859、写真館HETGALLERYの春の写真 20前後の無彩色）。
export function omanPosts(ring,light){
 const m=ring.find(o=>o.userData.group===207)
 if(!m||m.geometry.index.count!==15078)return
 const {index,attributes:{position:p}}=m.geometry,I=index.array,P=[],drop=[]
 for(let j=0;j<I.length;j+=3){
  let ok=true
  for(let k=j;k<j+3&&ok;k++){const x=p.getX(I[k]),z=p.getZ(I[k]);ok=z>25.2&&z<31.1&&(x>-162.1&&x<-161.9||x>-156.23&&x<-155.98)}
  if(!ok)continue
  drop.push(j);for(let k=j;k<j+3;k++)P.push(p.getX(I[k]),p.getY(I[k]),p.getZ(I[k]))
 }
 if(drop.length!==360)return
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2).fill(.3),2));g.computeVertexNormals()
 const post=new T.Mesh(g,light.material(5,null,[.055,.056,.06]));post.name='オマーン館の前庭の黒い柱';ring.push(post)
}
