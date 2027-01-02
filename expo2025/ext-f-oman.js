// オマーン館の前庭。砕石の植え床6か所と岩、大判の灰色の敷石、入口へ続く濃い灰色の誘導プレート。
// 範囲は大阪市の2025年の空中写真、株と岩と敷石の割りは協会の360度実写859（立ち位置は (-164.48,40.16) と解いた。2資料の差は0.5m以内）。
// 実写は閉幕後の秋なので、葉は会場の夏の緑にそろえる。穂の色と株の種類名は未確認。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {random} from './ext-f-plants.js'
import {pebbleEdge} from './ext-f-pebbles.js'
import {westRise,eastRise} from './hungary-posts.js'
import {bedSoil,bandRows} from './ext-f-hungary-bed.js'
// [西,北,東,南, 低木の割合, 草の丈]
export const omanBeds=[
 [-175.1,20.15,-170.9,23.75,.55,.75],[-174.9,27.35,-172.2,28.75,.7,.55],[-174.7,28.75,-173.75,33.05,.6,.5],
 [-174.5,33.05,-168.75,34.75,.6,.55],[-168.72,33.1,-168.1,36.1,.75,.5],[-174.3,35.75,-168.1,36.85,.75,.45],
 [-166.6,18.35,-165.15,28.9,.35,.8],[-162.1,24.0,-156.1,25.15,.3,.85],[-157.9,25.15,-154.7,31.2,.6,.7]]
// 敷石の外周。南は通りとの境。館、赤い斜面、植え床の内側には掛けない。
const paved=[[-168.05,36.45],[-166.9,35.72],[-164.5,35.33],[-161,34.84],[-157.5,34.33],[-154.75,33.8],[-154.75,31.25],[-157.95,31.25],[-157.95,25.2],[-162.05,25.2],[-162.05,29.0],[-165.1,29.0],[-166.65,29.0],[-166.65,18.3],[-170.85,18.3],[-170.85,23.8],[-172.15,27.3],[-172.15,33.0],[-168.05,33.05]]
const slim=[[-174.2,33.6,2.6],[-172.9,27.9,2.4],[-171.7,21.9,2.4]]
// 60×30cmの敷石。目地は細く、濃淡は1枚ごとにわずか。
const slabs=`
    {vec2 q=vec2(P.x/.60,P.z/.30);q.x+=.5*mod(floor(q.y),2.);
     vec2 aa=max(fwidth(q),vec2(.0005)),d=min(fract(q),1.-fract(q));
     float close=1.-smoothstep(.3,1.,max(aa.x,aa.y));
     float joint=max(1.-smoothstep(.004,.004+aa.x,d.x),1.-smoothstep(.008,.008+aa.y,d.y));
     float each=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5);
     vec3 chip=texture2D(grain,P.xz*2.3).rgb;
     base*=(.985+.03*tile.r)*(1.+(.03*each-.015)*close)*(1.-.045*joint*close)*(1.+.16*(chip.r-.4656)*close);}`
function flat(points,y,ground,step=1.2){
 const s=points.map(p=>new T.Vector2(p[0],p[1])),P=[],J=[]
 // 地面の起伏に沿うよう、三角形を細かく割る。
 const cut=(a,b,c)=>{const e=[[a,b,c],[b,c,a],[c,a,b]].sort((u,v)=>u[1].distanceTo(u[0])-v[1].distanceTo(v[0]))[2],[p,q,r]=e
  if(p.distanceTo(q)>step*1.8){const m=p.clone().add(q).multiplyScalar(.5);cut(p,m,r);cut(m,q,r);return}
  const o=P.length/3,up=(b.y-a.y)*(c.x-a.x)-(b.x-a.x)*(c.y-a.y)
  for(const v of[a,b,c])P.push(v.x,ground(v.x,v.y)+y,v.y)
  J.push(o,...(up>0?[o+1,o+2]:[o+2,o+1]))}
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(s,[]))cut(s[a],s[b],s[c])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((_,i)=>i%3?[]:[.3,.3]),2))
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(J);return g
}
// 同じ式、同じ色、同じ重ね順の床を1つの形にまとめ、描く回数を減らす。
function joinSame(root){
 const sets=new Map()
 for(const o of [...root.children]){
  const m=o.material;if(!o.isMesh||o.isInstancedMesh||!m?.polygonOffset||!o.geometry.index)continue
  const k=[m.fragmentShader,m.uniforms.tint.value.toArray(),m.polygonOffsetFactor,m.polygonOffsetUnits,m.side].join('|')
  sets.has(k)?sets.get(k).push(o):sets.set(k,[o])
 }
 for(const list of sets.values()){
  if(list.length<2)continue
  const P=[],N=[],U=[],J=[]
  for(const {geometry:g}of list){const n=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array);for(const i of g.index.array)J.push(i+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
  const one=new T.Mesh(g,list[0].material);one.name=list[0].name;for(const o of list){root.remove(o);o.geometry.dispose()}root.add(one)
 }
}
export function omanForecourt(scene,light,ground){
 const root=new T.Group();root.name='オマーン館の前庭';scene.add(root)
 // from は模様の始まる座標。式を場所ごとに分けないよう、UV の縦に入れて渡す。
 const lay=(points,y,tint,code,name,units,from)=>{
  if(typeof code==='object')[code,from]=code
  const m=light.material(5,null,tint),at='base*=.89+tile*.237;'
  if(!m.fragmentShader.includes(at))throw Error('オマーン館の前庭の材質')
  m.fragmentShader=m.fragmentShader.replace(at,code);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=units
  const g=flat(points,y,ground);if(from!==undefined){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,from)}
  const mesh=new T.Mesh(g,m);mesh.name=name;root.add(mesh)}
 // 色は隣の通り、敷石との画面の値の比で決めた。資料は協会の360度実写859・861・862（秋の夕方、晴れ）、歩行動画 kShioC3FtKg の4〜41秒（会期中の昼、くもり）、敷石は大阪市の空中写真も使った。
 lay(paved,.003,[.485,.467,.474],slabs,'オマーン館の前庭の敷石',-10)
 // 濃い灰色の誘導プレート。線状の列と、手前の点状の3枚。
 const bars=`
    {vec2 q=vec2(P.x,P.z);float aa=max(length(fwidth(q))/.075,.001),close=1.-smoothstep(.35,1.1,aa);
     float r=abs(fract((q.x-X0)/.075)-.5);base*=mix(1.,mix(.84,1.08,smoothstep(.22,.22+aa,.5-r)),close);
     float e=min(fract(q.y/.30),1.-fract(q.y/.30));base*=1.-.18*(1.-smoothstep(.006,.006+fwidth(q.y)/.3,e))*close;}`
 const dots=`
    {vec2 q=vec2(P.x-X0,P.z)/.06;float aa=max(length(fwidth(q)),.001),close=1.-smoothstep(.35,1.1,aa);
     float r=length(fract(q)-.5);base*=mix(1.,mix(1.08,.86,smoothstep(.27,.27+aa,r)),close);}`
 const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],along=(t,x)=>[t.replace('X0','U.y'),x],plate=[.425,.41,.42]
 // 線状の列。入口の通路の列と、通りから中庭へ折れて進む列。後者の道筋は大阪市の空中写真の暗い線、
 // 折れ方と点状の3枚の並びは写真館HETGALLERYの春の写真、2列の間隔3.5mは協会の360度実写859を真上へ直した図で読んだ。中庭の列は空中写真で見える区間(z=12〜18、-3〜0、-9〜-6、-28〜-23)を真っすぐ結ぶ。
 for(const [x,n,s]of[[-163.1,30.36,34.27],[-166.6,31.85,34.95],[-169.85,18.75,31.55]])lay(box(x-.15,n,x+.15,s),.006,plate,along(bars,x-.15),'オマーン館の線状の誘導プレート',-16)
 for(const [x,z]of[[-163.1,34.27],[-166.6,34.95]])lay(box(x-.45,z,x+.45,z+.30),.006,plate,along(dots,x-.45),'オマーン館の点状の誘導プレート',-16)
 const turn=bars.replace('(q.x-X0)','(q.y-X0)').replace('fract(q.y/.30),1.-fract(q.y/.30)','fract(q.x/.30),1.-fract(q.x/.30)').replace('fwidth(q.y)/.3','fwidth(q.x)/.3')
 lay(box(-170,31.55,-166.45,31.85),.006,plate,along(turn,31.55),'オマーン館の線状の誘導プレート',-16)
 {const yard=z=>-171.1-.008*(15-z),slant=bars.replace('q.x-X0','q.x+171.22-.008*q.y')
  // x = -171.1-.008*(15-z)-.15 を基準にする。
  lay([[yard(-28)-.15,-28],[yard(-28)+.15,-28],[yard(15.9)+.15,15.9],[yard(15.9)-.15,15.9]],.006,plate,slant.replace('171.22','171.37'),'オマーン館の線状の誘導プレート',-16)
  lay([[-171.24,15.9],[-170.94,15.9],[-170.6,16.5],[-170.9,16.5]],.006,plate,along(bars,-171.1),'オマーン館の線状の誘導プレート',-16)
  lay(box(-170.9,16.5,-170.6,18.0),.006,plate,along(bars,-170.9),'オマーン館の線状の誘導プレート',-16)
  lay([[-170.9,18.0],[-170.6,18.0],[-169.7,18.75],[-170,18.75]],.006,plate,along(bars,-170.9),'オマーン館の線状の誘導プレート',-16)}
 // 入口の通路。前庭と同じ敷石が、手すりの間を館の戸口まで続く。斜面の高さは元の形の値（z=29.05で0.21m、22.75で0.42m）。
 {const m=light.material(5,null,[.485,.467,.474]),g=new T.BufferGeometry(),P=[],J=[]
  const row=[[30.32,.0],[29.05,.21],[28.6,.21],[27.5,.25],[26.5,.29],[25.45,.33],[24.4,.365],[23.35,.4],[22.75,.42]]
  row.forEach(([z,y],i)=>{const e=i<2?.2:0;P.push(-164.44-e,y+.012,z,-162.62+e,y+.012,z);if(i)J.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)})
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((_,i)=>i%3?[]:[.3,.3]),2));g.setIndex(J);g.computeVertexNormals()
  m.fragmentShader=m.fragmentShader.replace('base*=.89+tile*.237;',slabs);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-10
  const mesh=new T.Mesh(g,m);mesh.name='オマーン館の入口の通路の敷石';root.add(mesh)}
 // 植え床は砂色の土。通り側と前庭側の縁に、濃い灰色の砕石の帯がある。
 const soil=`
    {vec3 c=texture2D(grain,P.xz*3.7).rgb,d=texture2D(grain,P.xz*.61).rgb;float k=1.-smoothstep(4.,14.,dist);
     base*=(1.+.34*(c.g-.548)*k)*(1.+.30*(d.r-.4656));}`
 for(const [a,b,c,d]of omanBeds){
  lay([[a,b],[c,b],[c,d],[a,d]],.003,[.51,.415,.32],soil,'オマーン館の植え床の土',-6)
  const wide=c-a>d-b,w=(wide?d-b:c-a)*.42,at=wide?d-w/2:c-w/2
  pebbleEdge(root,light,ground,[wide?[[a,at],[(a+c)/2,at],[c,at]]:[[at,b],[at,(b+d)/2],[at,d]]],'オマーン館の植え床の砕石',w,[.34,.335,.34],.6)
 }
 // 株。近くは葉の1枚ずつ、離れると粗い形、遠くは消す。
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const r=random(6067),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),shape={shrub:[shrubTuft(1),shrubTuft(0)],grass:[longTuft(true,true),longTuft(false,true)]}
 omanBeds.forEach(([a,b,c,d,mix,tall])=>{
  const cx=(a+c)/2,cz=(b+d)/2,cy=ground(cx,cz),rows={shrub:[],grass:[]}
  for(let x=a+.16;x<c-.08;x+=.31)for(let z=b+.16;z<d-.08;z+=.31){
   if(r()<.42)continue
   const X=Math.min(c-.12,x+(r()-.5)*.3),Z=Math.min(d-.12,z+(r()-.5)*.3),y=ground(X,Z)-cy+.02
   if(r()<mix){const w=.32+.18*r();rows.shrub.push(m.compose(new T.Vector3(X-cx,y-.05,Z-cz),q.setFromAxisAngle(up,r()*6.283),new T.Vector3(w,.30+.24*r(),w)).clone())}
   else{const h=tall*(.7+.5*r());rows.grass.push(m.compose(new T.Vector3(X-cx,y,Z-cz),q.setFromAxisAngle(up,r()*6.283),new T.Vector3(h*.42,h,h*.42)).clone())}
  }
  // 細く立つ若木（高さ約2.8m）。葉の束を段に重ねる。
  for(const [x,z,h]of slim)if(x>a&&x<c&&z>b&&z<d)for(let k=0;k<h/.42;k++){const w=.34-.028*k;rows.shrub.push(m.compose(new T.Vector3(x-cx+(r()-.5)*.12,ground(x,z)-cy+.1+k*.42,z-cz+(r()-.5)*.12),q.setFromAxisAngle(up,r()*6.283),new T.Vector3(w,.72,w)).clone())}
  const lod=new T.LOD();lod.position.set(cx,cy,cz);lod.name='オマーン館の植え床の株'
  ;[0,1].forEach(i=>{const g=new T.Group();for(const k of['shrub','grass']){if(!rows[k].length)continue
   const mesh=new T.InstancedMesh(shape[k][i],leaf,rows[k].length);rows[k].forEach((v,j)=>mesh.setMatrixAt(j,v));mesh.computeBoundingSphere();mesh.name='オマーン館の'+k;g.add(mesh)}
   lod.addLevel(g,i?13:0)})
  lod.addLevel(new T.Group(),120);root.add(lod)
 })
 // 岩。位置と大きさは859で見える7つ。
 const stone=light.material(5,null,[1,1,1],true),P=[],N=[],C=[]
 for(const [x,z,w,h,e,c]of[[-170.1,36.45,.30,.22,.3,[.40,.40,.42]],[-168.75,36.3,.32,.62,1.1,[.50,.42,.36]],[-168.45,36.05,.20,.34,2.,[.47,.40,.35]],[-172.6,28.4,.28,.28,.7,[.55,.50,.45]],[-171.4,21.2,.55,.50,.2,[.60,.53,.45]],[-171.3,22.5,.36,.30,1.4,[.52,.48,.44]],[-171.5,20.6,.30,.26,2.3,[.50,.46,.42]]]){
  const g=new T.IcosahedronGeometry(1,4),p=g.attributes.position,rr=(a,b,c)=>{const t=Math.sin(a*3.1+x)*Math.cos(b*2.7+z)+Math.sin(c*4.3+x*z);return .86+.12*t}
  const v=new T.Vector3(),y=ground(x,z)
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=rr(v.x,v.y,v.z);v.multiplyScalar(k);const X=v.x*w,Z=v.z*w*.72;p.setXYZ(i,x+X*Math.cos(e)-Z*Math.sin(e),y+h*.38+Math.max(-.45,Math.min(.62,v.y))*h,z+X*Math.sin(e)+Z*Math.cos(e))}
  g.computeVertexNormals();const n=g.attributes.normal
  for(let i=0;i<p.count;i++){const f=.8+.3*(p.getY(i)-y)/h+.12*Math.sin(p.getX(i)*31+p.getY(i)*47);P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c[0]*f,c[1]*f,c[2]*f)}
 }
 // 赤茶色の剣のような葉の株（高さ0.7〜0.9m）。葉は根元から反って先が垂れる。位置は859と動画の4〜9秒、36〜44秒。
 for(const [x,z,k]of[[-168.42,35.6,1],[-168.4,34.5,.8],[-171.2,36.35,.62],[-174.75,34.6,.8],[-166.2,28.3,.8],[-165.6,27.5,.95],[-166.25,26.7,.85],[-165.55,25.9,.8],[-166.2,25,.9],[-165.7,24.1,.75],[-174.3,29.4,.75],[-174.2,31.6,.8],[-160.8,24.6,.7],[-157.6,24.6,.7]]){
  const y=ground(x,z)+.02
  for(let i=0;i<54;i++){const a=i*2.4+r()*.5,t=.12+.95*r(),l=k*(.72+.36*r()),c=Math.cos(a),e=Math.sin(a),w=.021,f=.65+.7*r()
   const at=u=>{const b=t+.75*u*t;return [l*u*Math.sin(b),l*u*Math.cos(b)]}
   const L=[[0,.8],[.35,1.1],[.72,.85],[1,.05]].map(([u,v])=>{const [o,h]=at(u);return [[x+c*o-e*w*v,y+h,z+e*o+c*w*v],[x+c*o+e*w*v,y+h,z+e*o-c*w*v]]})
   for(let n=0;n<3;n++){const g=f*(1+.22*n);for(const v of[L[n][0],L[n][1],L[n+1][0],L[n][1],L[n+1][1],L[n+1][0]]){P.push(...v);N.push(c*.4,.9,e*.4);C.push(.32*g,.185*g,.135*g)}}}}
 stone.side=T.DoubleSide
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 const rocks=new T.Mesh(g,stone);rocks.name='オマーン館の植え床の岩';root.add(rocks)
 joinSame(root)
 return root
}

// ハンガリー館の前庭。赤茶の骨材の洗い出しの床と、植え床に茂る膝丈の草。
// 床の色は、隣の通りとの画面の値の比で決めた。協会の360度実写860（秋の夕方、赤1.25・緑1.00・青0.81倍）、歩行動画 2cUHe1rqIiI の36.5秒（会期中の昼、1.27・1.01・0.77倍）、大阪市の空中写真（0.96・0.86・0.78倍）の中間。目地は動画に無い。
const rims=[[[-152.07,31.43],[-152.12,31.4],[-152.15,31.36],[-152.16,31.3],[-152.13,31.13],[-152.09,31.01],[-152.03,30.9],[-151.93,30.82],[-151.46,30.53],[-150.4,29.95],[-149.28,29.07],[-148.95,28.84],[-148.87,28.8],[-148.78,28.77],[-148.69,28.77],[-148.63,28.78],[-148.54,28.8],[-148.47,28.84],[-148.41,28.91],[-148.27,29.11],[-147.94,30.04],[-147.62,31.11],[-147.6,31.19],[-147.61,31.26],[-147.65,31.33],[-147.67,31.37],[-147.72,31.43],[-147.79,31.46],[-147.86,31.48],[-148.2,31.51],[-148.7,31.47],[-151.84,31.47],[-151.91,31.47],[-151.97,31.46],[-152.04,31.44]],[[-143.48,23.45],[-143.15,24.05],[-142.52,25.04],[-141.85,26.03],[-141.73,26.31],[-141.69,26.44],[-141.67,26.59],[-141.68,26.73],[-141.73,27.05],[-142.03,27.87],[-142.22,28.46],[-142.28,28.61],[-142.37,28.74],[-142.47,28.86],[-142.86,29.22],[-143.67,29.65],[-143.91,29.7],[-143.99,29.71],[-144.07,29.7],[-144.14,29.67],[-144.18,29.65],[-144.25,29.6],[-144.3,29.55],[-144.34,29.48],[-144.69,28.72],[-145.54,26.9],[-146.45,25.01],[-147.2,23.45]],[[-135.1,18.65],[-134.95,18.85],[-134.87,18.94],[-134.77,18.99],[-134.66,19.02],[-134.48,19.04],[-134.35,19.07],[-134.27,19.16],[-134.25,19.3],[-134.5,26.34],[-134.76,29.56],[-135.05,31.12],[-135.23,31.6],[-135.31,31.72],[-135.42,31.81],[-135.56,31.85],[-136.26,31.93],[-137.26,31.84],[-137.39,31.8],[-137.47,31.73],[-137.52,31.61],[-137.54,31.52],[-137.56,31.38],[-137.56,31.24],[-137.53,31.1],[-137.33,30.13],[-137.04,28.82],[-136.86,28.05],[-136.47,26.43],[-136.31,25.66],[-136.28,25.5],[-136.28,25.34],[-136.29,25.18],[-136.36,24.67],[-136.57,24.11],[-136.64,23.97],[-136.72,23.83],[-136.8,23.7],[-137.29,23.05],[-138.42,22.04],[-139.4,21.2],[-139.51,21.09],[-139.61,20.96],[-139.7,20.83],[-139.93,20.43],[-139.99,20.31],[-140.02,20.19],[-140.04,20.07],[-140.04,19.99],[-140.04,19.87],[-140.02,19.74],[-139.99,19.61],[-139.91,19.32],[-139.86,19.18],[-139.79,19.04],[-139.72,18.91],[-139.55,18.65]]]
const inside=(x,z,p)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
export const frontTufts=[]
export function hungaryForecourt(scene,light,ground){
 const root=new T.Group();root.name='ハンガリー館の前庭';scene.add(root)
 // 床は、通りとの境に沿った20cmの升目。植え床の縁（幅5cm）の下で切る。黄色い誘導ブロックの列の所は画素を抜いて、下の列を見せる。
 const P=[],J=[]
 // 通りとの境（空中写真と860）。奥は園路の始まりまで。
 const line=(p,x)=>{let i=1;while(i<p.length-1&&x>p[i][0])i++;const [a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*(x-a)/(c-a)}
 const south=[[-154.55,33.35],[-147,33.55],[-141.2,33.65],[-134.1,33.85]],north=[[-154.55,28.4],[-153.55,28.15],[-151.4,28.9],[-148.02,29.86],[-144.73,28.58],[-141.98,28.45],[-137.1,29.0],[-134.75,29.6],[-134.1,31.9]]
 const cell=(x,d,w,deep)=>{
  const q=[[x,d],[x+w,d],[x+w,d+w],[x,d+w]].map(([u,k])=>[u,line(south,u)-k]),c=[x+w/2,line(south,x+w/2)-d-w/2]
  const m=[c,...q].map(([u,v])=>v<line(north,u)||rims.some(k=>inside(u,v,k)))
  if(!deep&&m.some(v=>v!==m[0])){for(let i=0;i<4;i++)for(let k=0;k<4;k++)cell(x+w*i/4,d+w*k/4,w/4,true);return}
  if(m[0])return
  const o=P.length/3;for(const [u,v]of q)P.push(u,ground(u,v)+.003,v)
  J.push(o,o+1,o+2,o,o+2,o+3)}
 for(let i=0;i<102;i++)for(let k=0;k<30;k++)cell(-154.55+.2005*i,.2005*k,.2005)
 const g=new T.BufferGeometry(),m=light.material(5,null,[.535,.461,.400]),at='base*=.89+tile*.237;'
 if(!m.fragmentShader.includes(at))throw Error('ハンガリー館の前庭の材質')
 m.fragmentShader=m.fragmentShader.replace(at,`
    {vec2 q=P.xz;float hit=9.;
     // 誘導ブロックの5列（tactile.js と同じ位置と幅）。
     vec2 A[5];vec2 B[5];
     A[0]=vec2(-153.411,28.153);B[0]=vec2(-152.405,30.981);
     A[1]=vec2(-148.900,32.463);B[1]=vec2(-148.000,32.445);
     A[2]=vec2(-147.332,31.635);B[2]=vec2(-144.602,30.391);
     A[3]=vec2(-144.548,30.626);B[3]=vec2(-142.984,32.447);
     A[4]=vec2(-142.984,32.447);B[4]=vec2(-137.886,32.564);
     for(int i=0;i<5;i++){vec2 d=B[i]-A[i];float t=dot(q-A[i],d)/dot(d,d);vec2 e=q-A[i]-d*clamp(t,0.,1.);hit=min(hit,length(e));}
     if(hit<.152)discard;
     vec2 h=q/.013;float px=max(length(fwidth(h)),.001),near0=1.-smoothstep(.5,1.6,px);
     vec3 chip=texture2D(grain,q*1.9).rgb,fine=texture2D(grain,mat2(.829,.559,-.559,.829)*q*4.3).rgb;
     float each=fract(sin(dot(floor(h+1.3*fine.rg),vec2(12.99,78.23)))*4375.5);
     vec3 stone=mix(vec3(1.10,.94,.84),mix(vec3(.80,.72,.70),vec3(1.30,1.30,1.28),step(.62,each)),step(.38,each));
     base*=mix(vec3(1.),stone,.42*near0);
     base*=1.+.30*(chip.r-.4656)*(1.-smoothstep(5.,18.,dist))+.26*(fine.g-.548)*(1.-smoothstep(2.,7.,dist));}`)
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((_,i)=>i%3?[]:[.3,.3]),2));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(J)
 m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-4
 const mesh=new T.Mesh(g,m);mesh.name='ハンガリー館の前庭の床';root.add(mesh)
 // 草。中央と東の帯は、館の形の法面と同じ三角形の上に立てる。
 const V=(a,b,c)=>[a,b,c],r=random(1789),sets=[[],[],[]]
 const w=westRise.map(([a,b,c,d,h])=>V(c,h+.088,d)),e=eastRise.map(([a,b,c,d,h])=>V(a,h+.087,b)),mid=[...w.slice(2,18),...e.slice(5).reverse()]
 const sow=(set,a,b,c,area0=mid.map(p=>[p[0],p[2]]))=>{
  const area=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2
  for(let i=0,n=Math.floor(area*13+r());i<n;i++){let j=r(),k=r();if(j+k>1){j=1-j;k=1-k}
   const y=q=>a[q]*(1-j-k)+b[q]*j+c[q]*k;if([[-.15,0],[.15,0],[0,-.15],[0,.15]].every(([a,b])=>inside(y(0)+a,y(2)+b,area0)))set.push([y(0),y(1)-.02,y(2)])}}
 for(const [i,j,k]of T.ShapeUtils.triangulateShape(mid.map(p=>new T.Vector2(p[0],p[2])),[]))sow(sets[1],mid[i],mid[j],mid[k])
 rims.forEach((p,n)=>{for(let x=-155;x<-134;x+=.27)for(let z=n===1?23.4:19;z<32;z+=.27){
  const X=x+(r()-.5)*.2,Z=z+(r()-.5)*.2
  if(![[-.13,0],[.13,0],[0,-.13],[0,.13]].every(([a,b])=>inside(X+a,Z+b,p)))continue
  const soil=n===2?bedSoil(X,Z):0
  if(soil===null||soil===undefined)continue
  const lift=n===2?soil:n===1?.09+.32*Math.max(0,Math.min(1,(28.4-Z)/4.4)):.06;sets[n].push([X,ground(X,Z)+lift-.02,Z])}})
 // 描くのは丘の草と同じ束（ext-f-hungary-hill.js）。会場共通の草の材質になり、丘と植え床の色がそろう。
 for(const list of sets)for(const [x,y,z]of list){const h=.38+.34*r();frontTufts.push([x,y,z,h*.42,h,r()*6.283,.84+.26*r(),.94+.15*r()])}
 // 東の植え床の壁の外の低い帯
 frontTufts.push(...bandRows(rims[2],inside,ground,r))
 // 小道の北の斜面。丘の草（ext-f-hungary-hill.js）の手前の端と小道の間。hungary-posts.js の法面と同じ三角形
 const slope=[[-153.415,.765,26.578],[-149.806,.536,25.398],[-148.86,.102,27.61],[-153.57,.127,28.07]],edge=slope.map(p=>[p[0],p[2]]),band=[]
 for(const k of[[0,1,2],[2,3,0]])sow(band,...k.map(i=>slope[i]),edge)
 for(const [x,y,z]of band){const h=.38+.34*r();frontTufts.push([x,y,z,h*.42,h,r()*6.283,.84+.26*r(),.94+.15*r()])}
 return root
}
