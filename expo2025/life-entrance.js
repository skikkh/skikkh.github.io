// 検品069。西の二つのラッパ形と南の小口。膜の外周、水盤、縁材の順は変更しない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

const rails=[
  [-1.426,49.585,-1.575,51.021],[-1.355,47.912,-1.426,49.585],
  [4.708,47.047,4.75,48.484],[4.75,48.484,5.19,49.095],
  [5.19,49.095,7.39,49.32],[5.203,49.092,5.14,50.137],
  [5.969,52.081,6.11,50.592],[6.11,50.592,6.31,49.257],
  [6.03,54.018,7.465,54.149]
]
const slots=[[4.61,47.94,1.11],[4.58,52.57,1.287]]
function nearBar(x,z,r,a,b,c,d){
 const u=c-a,v=d-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return (x-a-t*u)**2+(z-b-t*v)**2<r*r
}
// 相対高さは巡回路の平面。鋲は西、渡りは南。呼出側で禁止した水面を開き直さない。
export function lifeWay(x,z){
 if(x< -2.1||x>14.7||z<44.35||z>71.86)return
 if(z>64.95&&x>9.1){
  const dx=x-12.35,dz=z-66.705
  const s=dx*.9726+dz*.2324,depth=dz*.9726-dx*.2324
  if(depth< -1.5||depth>4.89||Math.abs(s)>2.54)return
  if(depth< -.41)return false
  if(depth<1.01){
   const flare=Math.max(0,Math.min(1,depth/.84))
   return Math.abs(s+.173*flare)<.354+.006*flare
  }
  if(depth<3.95)return Math.abs(s+.175*depth)<1.39
  return
 }
 if(z<45.4||z>57||x>11.42)return
 if(x<-.83&&nearBar(x,z,.244,-1.418,49.754,-1.541,50.701))return false
 for(const bar of rails)if(nearBar(x,z,.142,...bar))return false
 if(x<1.91)return
 if(x<4.06){
  if(x<2.42)return
  const t=Math.max(0,Math.min(1,(3.77-x)/.92))
  for(const [,c,a]of slots){
   const centre=c+(c<50?.242*(1-t):.022*(1-t))
   if(Math.abs(z-centre)<a-.292+.47*t)return true
  }
  if(x>2.64&&z>45.54&&z<55.44)return false
  return
 }
 if(z<45.51||z>55.59)return
 if(nearBar(x,z,.166,6.131,52.381,6.061,52.81))return false
 if(nearBar(x,z,.22,9.48,46.32,8.56,50.08))return false
 if(x>8.38&&z>=49.5&&z<55.7)return false
 if(x>8.17||z<45.96||z>55.22)return false
 return true
}

const V=(...v)=>new T.Vector3(...v)
const nearShell=[
 [11440,11935,1],[12338,12533,1],[12534,12929,1],
 [13016,13067,2],[13084,13106,0],[13135,13157,0],[13160,13182,0],[13503,13529,3]
]
// 元の面番号をクラゲ館の舗装分割より前に退避。入口の閉じ面だけ外し、既存のひさしを保つ。
export function lifeEntrance(meshes,light,hill){
 const old=meshes.find(m=>m.userData.label==='3-53-0')
 const g=old.geometry,orig=g.index.array
 hill.install(meshes)
 // 旧西口の平面に描いていた黄白色の光を除き、夜の光は実際に開いた内側と膜の下端に限る。
 const skin=Array.isArray(old.material)?old.material[0]:old.material
 const a=skin.fragmentShader.indexOf(' vec3 warm=',skin.fragmentShader.indexOf('vec3 wetGlass='))
 const b=skin.fragmentShader.indexOf(' if(h>11.72)',a)
 if(a<0||b<0||!skin.fragmentShader.includes('vec3 wetGlass='))throw Error('二重膜の光の境界を確認してください')
 skin.fragmentShader=skin.fragmentShader.slice(0,a)+`
  float band=1.-smoothstep(3.4,5.55,h);
  float strips=P.x<7.?P.z-.02594*P.x:P.x*.9726+P.z*.2324;
  float panel=abs(fract(strips*.735-.79)-.5);
  float line=1.-smoothstep(.009,.029+min(fwidth(panel)*.7,.07),panel);
  float wash=clamp(.075+.024*(sheet-.5)+.042*line+.023*(mesh-1.),.036,.16);
  vec3 low=mix(vec3(.84,.92,1.24)*wash,vec3(.075,.074,.104)+reading*(.086+.29*foot+.27*focus),power);
  float border=min(1.-smoothstep(3.52,3.76,h),smoothstep(3.41,3.67,h));
  // 南面の外膜。水筋の動きは保ち、斜めから見るほど膜の表で空が明るく返る。
  float south=smoothstep(62.,65.,P.z)*gradient*outdoor*(1.-power);
  float grazing=1.-smoothstep(.28,.82,abs(dot(view,n)));
  float gloss=(.055+.39*grazing)*(.84+.22*rivulet+.14*line);
  wetGlass=mix(wetGlass,wetGlass*.59+vec3(1.,.981,.94)*gloss,south);
  low+=south*vec3(.86,.81,.79)*gloss*.48;
  wetGlass=mix(wetGlass,low,band*.65+border*.076);
  wetGlass=mix(wetGlass,mix(vec3(.111,.122,.169),vec3(.086,.083,.113)+reading*.098,power),.28*(1.-smoothstep(4.,11.,h)));
 `+skin.fragmentShader.slice(b)
 skin.needsUpdate=true
 const current=g.index.array
 const sel=new Map()
 for(const [start,end,kind]of nearShell)for(let i=start;i<=end;i++){
  const a=orig[3*i],b=orig[3*i+1],c=orig[3*i+2]
  sel.set((a*65536+b)*65536+c,kind)
 }
 const remain=[],frames=[],surface=[]
 const pos=g.attributes.position
 let count=0
 for(let j=0;j<current.length;j+=3){
  const a=current[j],b=current[j+1],c=current[j+2]
  const type=sel.get((a*65536+b)*65536+c)
  if(type===undefined)remain.push(a,b,c)
  else if(!type)count++
  else if(type===1)frames.push(a,b,c)
  else surface.push(a,b,c)
 }
 if(count!==69||frames.length!==3264||surface.length!==237)throw Error('いのちの未来の膜と入口の面番号を再照合してください '+[count,frames.length,surface.length])
 g.setIndex(remain)
 const make=()=>{
  const p=[],col=[],uv=[],ix=[],tone=new T.Color()
  function node(q,c,t,u=0){
   p.push(q.x,q.y,q.z)
   tone.setHex(c);col.push(tone.r,tone.g,tone.b);uv.push(t,u)
  }
  function existing(list,key){
   const idx=new Map()
   for(const v of list){
    if(!idx.has(v)){
     idx.set(v,p.length/3)
     node(V().fromBufferAttribute(pos,v),0x111219,key)
    }
    ix.push(idx.get(v))
   }
  }
  function quad(a,b,c,d,tint,type=0){
   const k=p.length/3
   for(const q of [a,b,c,d])node(q,tint,type)
   ix.push(k,k+1,k+2,k,k+2,k+3)
  }
  function bar(a,b,width,depth,c,t=0){
   const dir=V().subVectors(b,a).normalize()
   const side=V().crossVectors(dir,Math.abs(dir.y)>.99?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(width/2)
   const up=V().crossVectors(dir,side).normalize().multiplyScalar(depth/2)
   const corners=v=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,u])=>v.clone().addScaledVector(side,s).addScaledVector(up,u))
   const A=corners(a),B=corners(b)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(A[i],A[j],B[j],B[i],c,t)
   }
   quad(A[3],A[2],A[1],A[0],c,t);quad(...B,c,t)
  }
  function post(x,z,r,y,h,c,t=0,num=10){
   const v=(j,k)=>V(x+Math.cos(j*2*Math.PI/num)*r,k,z+Math.sin(j*2*Math.PI/num)*r)
   for(let i=0;i<num;i++){
    quad(v(i,y),v(i,y+h),v(i+1,y+h),v(i+1,y),c,t)
    if(i>0&&i<num-1){
     const k=p.length/3
     for(const q of [v(0,y+h),v(i+1,y+h),v(i,y+h)])node(q,c,t)
     ix.push(k,k+1,k+2)
    }
   }
  }
  function mesh(mat,label){
   const geom=new T.BufferGeometry()
   for(const [k,a,b]of [['position',p,3],['color',col,3],['uv',uv,2]])geom.setAttribute(k,new T.Float32BufferAttribute(a,b))
   geom.setIndex(ix);geom.computeVertexNormals();geom.computeBoundingSphere()
   const obj=new T.Mesh(geom,mat);obj.name='いのちの未来・'+label
   meshes.push(obj);return obj
  }
  function skin(rows,type){
   const w=rows[0].length
   for(let j=0;j<rows.length;j++)for(let i=0;i<w;i++){
    const v=p.length/3
    node(rows[j][i],0x111219,type)
    if(i&&j)ix.push(v-w-1,v-w,v,v-w-1,v,v-1)
   }
  }
  return {quad,bar,post,existing,mesh,skin}
 }
 const fill=make(),veil=make()
 // 3つの閉じた殻の厚みを保つ。各断面の内外25点ずつを、測量面と同じ並びで取得。
 function arch(start,last,south){
  const unique=new Map()
  for(let j=3*start;j<3*(last+1);j++){
   const v=orig[j],point=V().fromBufferAttribute(pos,v)
   unique.set(point.toArray().join(','),point)
  }
  const deep=q=>south?.2324*q.x-.9726*q.z:.999664*q.x+.02592*q.z
  const list=[...unique.values()].sort((a,b)=>deep(a)-deep(b))
  if(list.length!==((last-start+5)/4)*2||list.length%50)return false
  const rows=[]
  for(let j=0;j<list.length;j+=50){
   const slice=list.slice(j,j+50)
   const u=q=>south?q.x:q.z
   const mid=slice.reduce((a,q)=>a+u(q),0)/50
   const angle=q=>Math.atan2(q.y+.03,u(q)-mid)
   const radius=q=>Math.hypot(q.y+.03,u(q)-mid)
   slice.sort((a,b)=>angle(a)-angle(b))
   const inner=[],outer=[]
   for(let i=0;i<50;i+=2){
    const [a,b]=slice.slice(i,i+2).sort((a,b)=>radius(a)-radius(b))
    if(a.distanceTo(b)>.09)return false
    inner.push(a);outer.push(b)
   }
   // 06OC95980D 西2口の断面。測点の入口床は約0.35m、受付床は0.019m。
   // 高さは各断面の床から測る。南口と足元は保ち、元の頂点配列に書き戻さない。
   if(!south){
    const big=start===11440
    const dx=j===0?(big?.108:.062):0
    const dy=j===0?(big?-.556:-.280):(big?-.278:-.301)
    for(const q of slice){
     const a=Math.min(1,Math.max(0,(q.y-1.32)/(j===0?(big?4.16:2.50):1.70)))
     const w=a*a*(3-2*a)
     q.x+=dx*w
     q.y+=dy*w
    }
   }else if(!j){
    // 南の前縁。測点の頂部2.886、渡り床0.292。壁側の取り合いを維持。
    for(const q of slice)q.y-=.103*Math.max(0,(q.y-1.35)/1.364)
   }
   rows.push([inner,outer])
  }
  return rows
 }
 const arches=[arch(11440,11935,false),arch(12338,12533,true),arch(12534,12929,false)]
 if(arches.every(Boolean)){
  for(const rows of arches){
   const smooth=curve=>{
    const line=[]
    for(let j=0;j<24;j++){
     const a=curve[j],b=curve[j+1]
     const m=b.clone().sub(curve[Math.max(0,j-1)]).multiplyScalar(j?.5:1)
     const n=curve[Math.min(24,j+2)].clone().sub(a).multiplyScalar(j===23?1:.5)
     for(const t of [0,.25,.5,.75]){
      line.push(a.clone().lerp(b,t*t*(3-2*t)).addScaledVector(m,t*(1-t)*(1-t)).addScaledVector(n,t*t*(t-1)))
     }
    }
    return line.concat(curve[24])
   }
   const rings=rows.map(row=>row.map(smooth))
   for(const k of [0,1])fill.skin(rings.map(pair=>pair[k]),1)
   // 小口は面を切り分けて黒い外面との境で光が回り込まないようにする。
   for(const rim of [rings[0],rings[rings.length-1]])fill.skin(rim,1)
   for(const end of [0,96])fill.skin(rings.map(row=>row.map(curve=>curve[end])),1)
  }
 }else fill.existing(frames,1)
 veil.existing(surface,7)
 const {bar,quad,post}=fill

 // 竣工時の天井折板と二方向の梁。入口写真の内側にある暖色灯は点列とし全面を光らせない。
 const steel=0x20222b,belt=0x10121a,pale=0xb8b5af
 const westEdge=z=>4.992-.025931*z
 const inner=(z,y=0,x=westEdge(z))=>V(x,y,z)
 const roof=(x,y,z)=>V(x,y,z)
 const side=(s,d,y)=>V(12.35+.9726*s-.2324*d,y,66.705+.2324*s+.9726*d)
 // 点群の内側で読める限界。南口の内装や順路の推測を避ける。
 quad(side(-1.26,-1.58,.002),side(1.26,-1.58,.002),side(1.26,-1.58,3.74),side(-1.26,-1.58,3.74),0x141622)
 for(const s of [-1.25,1.25]){
  quad(side(s,-1.58,0),side(s,.011,0),side(s,.011,3.76),side(s,-1.58,3.76),steel)
 }
 quad(side(-1.26,-1.58,3.72),side(1.26,-1.58,3.72),side(1.26,.01,3.72),side(-1.26,.01,3.72),steel)
 for(let i=-4;i<=6;i++){
  const x=12.35+i*.227
  if(x>11.53&&x<13.18)continue
  bar(side(i*.227,.003,.09),side(i*.227,.003,3.64),.022,.021,steel)
 }
 for(let j=0;j<17;j++){
  const u=j*1.384
  const p=V(7.4+.9726*u,0,65.523+.2324*u)
  if(Math.abs(p.x-12.35)<.92)continue
  bar(p,p.clone().setY(3.656),.026,.037,steel)
  const a=V(p.x+.2324*.917,0,p.z-.9726*.917)
  const b=a.clone().add(V(1.35,0,.323))
  if(j<16)quad(a,b,b.clone().setY(3.66),a.clone().setY(3.66),0x20232c)
 }
 // 受付の床。薄暗い内側で外部の明るいタイルや水面を露出させない。
 quad(inner(44.36,.019),inner(59.21,.019),inner(59.21,.019,13.48),inner(44.36,.019,13.48),0x292734,6)
 quad(side(-1.25,-1.58,.017),side(1.25,-1.58,.017),side(1.25,.012,.017),side(-1.25,.012,.017),0x232631,6)
 quad(inner(44.357,3.668),inner(59.22,3.668),inner(59.22,3.668,13.37),inner(44.357,3.668,13.37),0x15151a)
 for(const z of [44.351,59.213])quad(inner(z),inner(z,3.688),inner(z,3.688,13.46),inner(z,0,13.46),0x17181e)
 for(let j=0;j<=59;j++){
  const z=44.43+j*.248
  bar(inner(z,3.634),inner(z,3.634,12.34),.056,.066,0x363337)
 }
 for(let i=0;i<=6;i++){
  const x=4.08+.898*i
  bar(roof(x,3.51,44.4),roof(x-.35,3.51,59.17),.064,.109,steel)
 }
 for(const z of [45.235,47.61,50.11,52.61,55.11,57.61]){
  bar(V(4.022,3.49,z),V(10.04,3.485,z+.269),.082,.083,0x24232c)
  for(let i=0;i<5;i++){
   const x=4.89+i*1.028
   post(x,z+.046*i,.069,3.341,.118,belt)
   post(x,z+.046*i,.056,3.334,.009,0xffe9c4,4)
  }
 }
 for(let j=0;j<12;j++){
  const z=44.37+j*1.349
  if((z>46.42&&z<49.85)||(z>50.68&&z<54.42))continue
  bar(inner(z,0),inner(z,3.678),.045,.044,0x262735)
 }
 // 赤い曲面は西口の奥の測点に合わせて下端と上端をずらした。屋内全体の再現には及ばない。
 function redWall(z,y,offset=0){
  const a=z-52.72
  return V(11.17-.373*y+.0707*a*a+offset,y,z)
 }
 for(let j=0;j<49;j++){
  const z=44.35+j*.305,k=z+.305
  for(const [a,b,c,t]of [[.001,.144,0x4e261d,0],[.144,3.212,0xbd172a,2],[3.212,3.63,0x19161b,0]]){
   quad(redWall(z,a),redWall(k,a),redWall(k,b),redWall(z,b),c,t)
  }
  for(const y of [3.24,3.346,3.452])bar(redWall(z,y,-.087),redWall(k,y,-.087),.115,.042,0xbc1725,2)
 }
 // 6.96〜9.33秒で確認できる赤い受付と奥の縦置き2面。
 const counter=(z,h,d=0)=>V(8.736+.0384*(z-51.025)**2+d,h,z)
 // 西受付点群の高さ別中央値と EaQ2sVwx62U 6.96・9.33秒。巾木は既存高さ。
 const profile=[[.012,.052],[.17,.052],[.17,.003],[.59,.003],[.70,-.038],[.84,-.109],[1.03,-.109]]
 const lip=profile.length-1
 for(let i=0;i<18;i++){
  const z=49.86+.272*i,u=z+.272
  for(let j=1;j<=lip;j++){
   const A=profile[j-1],B=profile[j]
   quad(counter(z,...A),counter(u,...A),counter(u,...B),counter(z,...B),j===1?belt:j===lip?0xc03945:0xaa1b31,j===1?0:2)
  }
  quad(counter(z,...profile[lip]),counter(u,...profile[lip]),counter(u,1.03,.736),counter(z,1.03,.736),0xc03945,2)
 }
 for(const z of [49.86,54.756])for(let j=1;j<=lip;j++){
  const A=profile[j-1],B=profile[j]
  if(A[0]===B[0])continue
  quad(counter(z,...A),counter(z,...B),counter(z,B[0],.736),counter(z,A[0],.736),j===1?belt:0xb82c37,j===1?0:2)
 }
 // 6.96秒の表示筐体。内容の時系列を確定できるまでは赤色の背景と縁に限る。
 for(const [cx,z,slope] of [[9.524,51.591,.031],[9.703,53.42,.139]]){
  const at=(u,h,d=0)=>V(cx+slope*u+d,h,z+u)
  bar(at(0,.021,.113),at(0,2.421,.113),.099,.778,belt)
  quad(at(-.412,1.067,-.028),at(.412,1.067,-.028),at(.412,2.396,-.028),at(-.412,2.396,-.028),0xd64b54,8)
  for(const u of [-.424,.424])bar(at(u,1.049,-.027),at(u,2.417,-.027),.061,.036,belt)
  bar(at(-.458,2.45),at(.458,2.45),.056,.104,belt)
 }
 // 228-2。南の支柱は渡りの面から立てる。横ベルトは常設しない。
 for(const [s,d] of [[-.441,.409],[.373,.448]]){
  const {x,z}=side(s,d,0)
  post(x,z,.124,.017,.018,0x666972,3,14)
  post(x,z,.023,.035,.823,0xb7b5b5,3)
  post(x,z,.034,.858,.019,belt)
  post(x,z,.029,.877,.060,pale,3)
  post(x,z,.034,.937,.022,belt)
  post(x,z,.028,.959,.009,pale,3)
 }
 const made=new Set()
 for(const [x,z,u,v]of rails){
  for(const [a,b]of [[x,z],[u,v]])if(!made.has(a+':'+b)){
   made.add(a+':'+b)
   post(a,b,.155,.009,.032,0x6b6d72,3,16)
   post(a,b,.021,.036,.883,0xb7b5b5,3)
   post(a,b,.036,.866,.088,0x191c24)
   post(a,b,.028,.949,.009,pale,3)
  }
  bar(V(x,.905,z),V(u,.905,v),.009,.048,belt)
 }
 // 229-0の画面を地面に投影。掲示は時期依存のため固定の共通面だけを描く。
 const board=(u,y)=>V(-1.457-.104*u,y,50.204+u)
 for(const a of [-.352,.352]){
  bar(board(a,.012),board(a,.204),.07,.043,steel)
  bar(board(a,.02).add(V(-.123,0,0)),board(a,.02).add(V(.158,0,0)),.049,.032,steel)
 }
 const upper=u=>.081+1.731*Math.sqrt(Math.max(0,1-(u/.493)**2))
 for(let i=0;i<32;i++){
  const a=-.49+i*.98/32,b=a+.98/32
  const top=board(a,upper(a)),next=board(b,upper(b))
  quad(board(a,.086),board(b,.086),next,top,0x2a2a33)
  quad(top,next,next.clone().add(V(.052,0,0)),top.clone().add(V(.052,0,0)),0x373842)
 }
 // 229-0 右奥。青線の縦長表示と台足。鋲の列の側へ張り出さない。
 const postSign=(u,y,d=0)=>V(6.096-.16*u+d,y,52.54+u)
 for(const u of [-.144,.144]){
  bar(postSign(u,.023),postSign(u,.298),.014,.018,steel)
  bar(postSign(u,.027,-.108),postSign(u,.027,.108),.02,.028,steel)
 }
 for(const [a,b,c]of [[-.243,-.08,0xd6dfed],[-.08,.08,0x1964af],[.08,.243,0xd6dfed]]){
  quad(postSign(a,.119),postSign(b,.119),postSign(b,1.529),postSign(a,1.529),c,9)
 }
 // 229-0の白い掲示。
 // 229-0、06OC95980D西面の門。掲示の背後は高さ3.04mまで測点が続く。
 const backing=(z,y)=>{
  const u=z-48
  return V(8.946-.27648*u+.04874*u*u,y,z)
 }
 for(let j=0;j<16;j++){
  const z=46.456+j*.213,u=z+.213
  quad(backing(z,.039),backing(u,.039),backing(u,3.04),backing(z,3.04),0x241c24)
 }
 const poster=(u,y)=>V(8.914-.264*(u-48),y,u)
 for(const u of [46.57,49.59])bar(poster(u,.01),poster(u,.709),.063,.055,steel)
 const sheet=(z,y,d)=>poster(z,y).add(V(d,0,0))
 for(const z of [46.47,49.66])
  quad(sheet(z,.709,0),sheet(z,.709,.025),sheet(z,2.576,.025),sheet(z,2.576,0),steel)
 for(const y of [.709,2.576])
  quad(sheet(46.47,y,0),sheet(49.66,y,0),sheet(49.66,y,.025),sheet(46.47,y,.025),steel)
 quad(poster(46.47, .709),poster(49.66,.709),poster(49.66,2.576),poster(46.47,2.576),0xfff9df,5)
 for(let j=0;j<7;j++){
  const z=46.76+j*.396
  for(const y of [1.021,1.494,1.952]){
   const p=poster(z,y).add(V(-.042,0,0))
   bar(p,p.clone().add(V(-.073,0,.278)),.015,.215,j%2?0x7e8182:0x8e7f79,5)
   bar(p.clone().add(V(0,-.16,0)),p.clone().add(V(-.059,-.16,.21)),.015,.022,steel)
  }
 }
 fill.mesh(material(light,false),'X02 西の膜と待機空間・南の渡り口')
 veil.mesh(material(light,true),'X02 外周の二重膜')
 displays(meshes,light,board,g.attributes.position,orig)
}


function material(light,thin){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms},vertexColors:true,side:T.DoubleSide,
  transparent:thin,depthWrite:!thin,vertexShader:vert,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   // 細線と目地の画素幅を先に得る。面の種類や切断面の分岐の内側では隣接画素の値が定まらない。
   float west=1.-smoothstep(60.,64.,P.z);
   float lower=max(.0,P.y);
   float u=west>.5?P.z-.02594*P.x:P.x*.9726+P.z*.2324;
   vec2 freq=vec2(u,lower)*vec2(27.2,30.8);
   vec2 sw=fwidth(freq);
   float stripe=u*(west>.5?.741:.7225);
   float wave=(lower+time*3.48);
   vec2 h=vec2(P.x+P.z,P.x-P.z)*8.66;
   vec2 width=fwidth(h);
   float waterPhase=wave*8.42+sin(u*33.23)*2.9+u*36.5;
   float stripeWidth=fwidth(stripe),motionWidth=fwidth(waterPhase)/6.283185;
   if(P.y<captureFloor)discard;
   vec3 view=normalize(cameraPosition-P);
   vec3 N=normalize(toolNormal);
   if(dot(N,view)<0.)N=-N;
   float e=max(night,after);
   float gap=west>.5?P.x-3.54:66.91-P.z;
   float inside=smoothstep(-.76,2.93,gap);
   float eye=smoothstep(.08,4.85,cameraPosition.x)*west;
   float entrance=exp(-.086*(P.z-50.42)*(P.z-50.42));
   float pale=1.-smoothstep(.66,3.35,abs(P.z-47.85));
   float ruby=1.-smoothstep(.74,3.67,abs(P.z-52.71));
   vec3 lamp=vec3(1.,.664,.369);
   vec3 base=col;
   vec3 ray=reflect(-view,N);
   float sheen=pow(1.-sat(dot(view,N)),3.);
   float key=pow(max(.0,dot(ray,sun)),38.);
   float spillway=pow(max(.0,dot(ray,normalize(vec3(.14,.79,.16)))),8.);
   float sky=.6+.4*N.y;
   vec3 day=base*(.48+.55*sky)*(1.-.941*inside);
   vec3 evening=base*(vec3(.074,.104,.17)+vec3(.726,.488,.335)*inside);
   float alpha=1.;
   if(U.x>8.5){
    day=base*.796;
    evening=base*(lamp*1.09+vec3(.007,.061,.087));
   }else if(U.x>7.5){
    day=base*(.151+.526*eye)+vec3(.093,.039,.043)*eye;
    evening=base*(.89+.274*sky)+lamp*.142;
   }else if(U.x>6.5){
    // 低い部分はメッシュ越しに内側が見える。格子と流水の細線は画素の幅で減衰。
    vec2 mesh=1.-smoothstep(vec2(.15),vec2(.64),sw);
    float weave=dot(mesh*cos(freq*6.283185),vec2(.09,.10));
    float seam=abs(fract(stripe-.79)-.5);
    float rib=1.-smoothstep(.009,.029+min(stripeWidth*.67,.07),seam);
    float water=smoothstep(.54,1.,sin(waterPhase));
    water*=1.-smoothstep(.18,.69,motionWidth);
    float damp=.915+weave+.045*water;
    day=vec3(.104,.105,.154)*damp*(.61+sky*.35)+vec3(.09,.127,.158)*sheen;
    day+=vec3(.34,.394,.456)*(.16*water+.12*rib)*(.14+.86*sheen);
    day+=(1.-west)*vec3(.152,.147,.138)*(.28+1.96*sheen)*damp;
    float d=abs(fract(u/1.403+.41)-.5);
    float fan=exp(-d*d/(.0027+.037*lower*lower));
    float glimmer=.565+.31*sin(u*.38+time*.714)+.125*cos(time*.38-u*.635);
    vec3 foot=mix(vec3(.194,.287,.678),lamp,glimmer);
    evening=(vec3(.157,.142,.187)+foot*(.37+.79*fan+water*.155)*exp(-lower*.33)+lamp*.199*entrance)*damp;
    alpha=clamp(.89+weave+rib*.16+sheen*.092+water*.036-.249*e,.34,.966);
   }else if(U.x>.5&&U.x<1.5){
    // 黒いラッパ形は表面に映る反射だけを取り出す。
    float side=pow(sat(.5+.5*ray.y),6.);
    float lightband=pow(max(.0,dot(ray,normalize(vec3(.85,-.15,.35)))),12.);
    float crown=smoothstep(1.7,4.32,lower);
    day=vec3(.025,.027,.039)*(.69+.87*sky)+vec3(.153,.169,.198)*(.65*sheen+.47*side+.31*key)*(.34+.66*crown);
    evening=vec3(.033,.029,.036)+lamp*(.27*sheen+.34*spillway+.26*lightband+.11*side);
    evening+=vec3(.086,.134,.282)*sheen*max(0.,1.-lower*.47);
    float crownRim=.043+.36*pow(sat(-N.y),4.)+.079*sheen;
    evening+=west*(lamp*pale+vec3(1.,.32,.116)*ruby)*(lightband*.36+crownRim);
    evening+=lamp*(.129*side+.126*spillway)*west+vec3(.185,.121,.052)*sky*west*entrance;
    day+=vec3(.137,.12,.116)*sheen*eye;
   }else if(U.x>1.5&&U.x<2.5){
    float centre=.5+.5*cos((P.z-52.74)*1.33);
    day=base*(.052+.028*centre+eye*(.615+.113*centre))+vec3(.018,.02,.03)+vec3(.135,.018,.041)*eye;
    if(lower<1.05)day+=vec3(.139,.034,.087)*eye;
    evening=base*vec3(1.411,1.088,.885)*(.593+.44*centre)+lamp*(.069+.132*key+.096*spillway);
   }else if(U.x>2.5&&U.x<3.5){
    float glint=pow(.5+.5*dot(ray,normalize(vec3(-.68,.08,.74))),12.);
    day=base*(.34+.23*sky+glint*.91+sheen*.57)*(1.-inside*.83);
    evening=base*(vec3(.13,.141,.179)+lamp*(glint*.89+.61*sheen)*(.12+.86*inside));
   }else if(U.x>3.5&&U.x<4.5){
    day=base*.27;
    evening=base*4.;
   }else if(U.x>4.5&&U.x<5.5){
    day=base*(.156+.418*eye);
    evening=base*vec3(1.19,1.02,.81);
   }else if(U.x>5.5){
    // 内側の暗赤色の小割。外側の馬踏みタイルとの継ぎ目で止める。
    float s=mod(floor(h.x)+floor(h.y),4.);
    vec2 block=abs(fract(h+.5)-.5);
    if(s==1.)block.x=abs(fract(h.x));
    if(s==3.)block.y=abs(fract(h.y));
    float seam=(1.-smoothstep(.009,.027+min(max(width.x,width.y)*.63,.17),min(block.x,block.y)))*(1.-smoothstep(.27,.81,max(width.x,width.y)));
    day=vec3(.099,.084,.125)*(.75+.78*eye)+vec3(.084,.087,.102)*seam;
    evening=vec3(.042,.038,.055)+west*(lamp*pale+vec3(.92,.158,.04)*ruby)*(.117+sheen*.24)+seam*.04;
   }
   // 229-0。西の開口枠、白い掲示、ベルト支柱を別々に照合。入口へ近づくと内観の露出へ戻す。
   float outside=west*(1.-eye);
   if(U.x>.5&&U.x<1.5){
    day*=1.-outside*.58*(1.-.57*sheen);
   }else if(U.x>4.5&&U.x<5.5){
    day+=outside*base*vec3(.118,.072,.061);
   }else if(U.x>2.5&&U.x<3.5){
    day+=outside*inside*base*vec3(.21,.204,.206);
   }
   gl_FragColor=vec4(haze(mix(day,evening,e),P),alpha);
  }`})
 m.forceSinglePass=true
 return m
}


// 木造リングと同じ図集にある既存の館名板。上端と天端は保ち、映像11.36秒と水面高から下枠を見直す。
export function lifePlinth(ring){
 const sign=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')
 const p=sign?.geometry.attributes.position
 if(!p)return
 const ids=[]
 for(let j=0;j<p.count;j++){
  if(p.getX(j)<-.49||p.getX(j)>-.09||p.getZ(j)<56.807||p.getZ(j)>60.66||Math.abs(p.getY(j)-.3352)>.002)continue
  ids.push(j)
 }
 for(const j of ids)p.setY(j,.169)
 if(ids.length)p.needsUpdate=true
}
function displays(meshes,light,board,wall,tri){
 const tex=new T.Texture()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,ink:{value:tex}},
  vertexShader:vert,side:T.FrontSide,fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D ink;
  void main(){
   if(P.y<captureFloor)discard;
   vec4 c=texture2D(ink,U);
   if(c.a<.42)discard;
   float e=max(night,after);
   vec3 b=pow(c.rgb,vec3(2.16));
   vec3 day=b*.883;
   vec3 dark=b*vec3(1.88,1.60,1.16);
   if(U.y<.49)dark=b*(U.x>.48?.67:.28);
   // 229-0 西の説明板の白い貼紙に合わせる。
   if(P.z<51.)day*=U.y<.64&&U.x<.36?1.08:.578;
   gl_FragColor=vec4(haze(mix(day,dark,e),P),1.);
  }`})
 const size=1024,p=[],uv=[],index=[]
 function face(a,b,c,d,x,y,w,h){
  const k=p.length/3
  for(const v of [a,b,c,d])p.push(v.x,v.y,v.z)
  for(const [i,j] of [[x,y+h],[x+w,y+h],[x+w,y],[x,y]])uv.push(i/size,1-j/size)
  index.push(k,k+1,k+2,k,k+2,k+3)
 }
 const sign=(z,y)=>V(-.31-.0274*(z-58.726),y,z)
 face(sign(56.921,.167),sign(60.531,.167),sign(60.531,1.437),sign(56.921,1.437),2,2,1020,359)
 // 水底の注意。文字の上を左右から読んでも鏡書きにならないよう、西側を手前にする。
 const front=(u,w)=>V(-.926+w-.0077*u,.043,58.704+u)
 face(front(-.482,0),front(.482,0),front(.482,.235),front(-.482,.235),510,580,500,117)
 const b=(u,y)=>board(u,y).add(V(-.009,0,0))
 face(b(-.49,.087),b(.49,.087),b(.49,1.813),b(-.49,1.813),8,375,360,639)
 // X03。正面の館名は3-53-0の面に沿わせる。既存の案内用画像の右下だけを使う。
 for(const id of [5018,5019,5020,3350,5038,5040,5047,5054,5056,5059,5071]){
  const k=p.length/3
  for(let j=0;j<3;j++){
   const v=V().fromBufferAttribute(wall,tri[id*3+j])
   const x=-.893*(v.x+1.6267)+.45*(v.z-90.9447)
   p.push(v.x-.002,v.y+.0015,v.z-.004)
   uv.push((651+x*310)/size,1-(875-(v.y-2.581+.171*x)*239)/size)
  }
  index.push(k,k+1,k+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,mat)
 m.name='いのちの未来・入口表示と水面注意'
 mat.addEventListener('dispose',()=>{tex.dispose();tex.image=null})
 m.onBeforeRender=(_r,_s,_c,_g,material)=>{
  if(material!==mat||tex.image)return
  const page=document.createElement('canvas')
  page.width=page.height=size
  const c=page.getContext('2d'),black='#20252c',white='#f2f2ef'
  function text(t,x,y,w,h,color=black,align='left',family='"Hiragino Sans",sans-serif'){
    c.textAlign=align;c.textBaseline='middle';c.font='bold '+h+'px '+family
    c.fillStyle=color;c.fillText(t,x,y,w)
  }
  function line(p,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...p[0])
    for(const xy of p.slice(1))c.lineTo(...xy)
    c.stroke()
  }
  c.fillStyle='#e5ebed';c.beginPath();c.roundRect(1,1,1022,362,[41,41,0,0]);c.fill()
  const pink='#bf516e'
  c.beginPath();c.lineWidth=4.8;c.strokeStyle=pink
  c.arc(111,150,57,Math.PI,Math.PI*2);c.stroke()
  line([[53,150],[73,150],[73,245],[125,201],[71,150],[168,150],[168,202],[123,202]],pink,4.8)
  line([[163,139],[174,139],[174,161],[169,161]],pink,4)
  for(const [x,y,r]of [[63,156,10],[64,156,2.3],[126,157,5]]){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
  }
  c.beginPath();c.moveTo(108,157);c.bezierCurveTo(120,145,132,146,144,157);c.bezierCurveTo(130,168,121,168,108,157);c.stroke()
  text('FUTURE OF LIFE',203,157,420,57,black,'left','Arial,sans-serif')
  text('いのちの未来',203,211,257,36)
  for(const [y,title]of [[42,'Platinum Partner'],[122,'Silver Partner'],[215,'Bronze Partner'],[275,'Partner'],[312,'Supplier']]){
   text(title,660,y,107,10)
   c.fillStyle='#878f99';c.fillRect(772,y-5,201,9)
  }
  text('HASEKO Group',709,82,205,33,black,'left','Georgia,serif')
  text('HASEKO',655,102,48,10)
  c.fillStyle='#257899';c.fillRect(661,61,10,32)
  c.fillStyle='#c64c60';c.beginPath();c.arc(678,75,7,0,Math.PI*2);c.fill()
  c.fillStyle='#68a27a';c.fillRect(686,61,10,32)
  for(const [title,x,y,w,col]of [
   ['KOKUYO',659,152,80,black],['SHIONOGI',762,152,80,'#86414c'],['Sysmex',868,152,74,'#208699'],
   ['介事連',657,183,66,'#277991'],['DENSO',741,183,72,'#ac374f'],['Hankyu Hanshin Holdings',821,183,148,'#6f737a'],
   ['KYOCERA',660,244,71,'#715554'],['HEART-S',745,244,65,'#237375'],['Fujikin',822,244,63,'#1376a9'],['HORIBA',895,244,74,'#197bad']
  ])text(title,x,y,w,16,col)
  // 下端の協賛名は原画で識別できないため文字化しない。
  for(const top of [294,332])for(let j=0;j<(top===294?3:4);j++){
   c.fillStyle=j%2?'#a6abb0':'#7b828a';c.fillRect(661+78*j,top,48+j,5)
  }
  c.save();c.translate(8,375)
  c.fillStyle='#2e303c';c.beginPath();c.ellipse(180,640,180,639,0,Math.PI,Math.PI*2);c.fill()
  const note=(str,y,w,h,ink=white)=>text(str,180,y,w,h,ink,'center')
  c.fillStyle='#656d83';c.fillRect(159,19,42,19)
  note('X02',29,35,14);note('シグネチャーパビリオン',46,107,11)
  note('「いのちの未来」',61,141,14)
  note('Signature Pavilion',75,112,9);note('Future of Life',84,110,10)
  // 公式229-0。時計と左右で確認できる数字。小さい説明・単位は省く。
  c.strokeStyle=white;c.lineWidth=1.7;c.beginPath()
  c.arc(146,101,7,0,Math.PI*2);c.stroke()
  line([[146,96],[146,101],[150,103]],white,1.5)
  for(const x of [171,205])text('60',x,101,16,12,white,'center')
  c.fillStyle='#b4b2b6';c.fillRect(187,95,1,12)
  // 229-0。横長の白い貼紙とカードの図。細字は描かない。
  c.save();c.translate(9,-21)
  c.fillStyle='#e4e5ed';c.fillRect(102,139,156,108)
  c.fillStyle='#b5979e';c.fillRect(125,166,110,3);c.fillRect(114,176,132,3)
  c.fillStyle='#ecd29b';c.fillRect(151,187,58,45)
  // 白い貼紙の中のカード。貼紙の文面は判読できない。
  c.save();c.translate(176,202);c.rotate(-.42);c.fillStyle='#697a8d'
  c.fillRect(-12,-6,24,12)
  c.fillStyle='#9da4ad';c.fillRect(-12,-4,24,2);c.restore()
  c.restore()
  c.strokeStyle=white;c.beginPath();c.arc(127,291,6,0,Math.PI*2);c.stroke()
  line([[126,288],[129,291],[126,294]],white,1.5)
  note('当 日 登 録',291,86,14);note('Same Day Registration',308,114,9)
  note('30',412,34,15,'#fbef87');note('30',439,34,15,'#fbef87')
  // 公式229-0では登録用の四角い図が見える。実際のコードの代用にはせず外形までとする。
  c.fillStyle='#d1d3d5';c.fillRect(225,381,64,64)
  c.fillStyle='#787b84';c.fillRect(230,386,54,54)
  for(const y of [237,245,256,266,325,339,372,457,465]){
   c.fillStyle='#b4b2b6';const r=57+(y%21);c.fillRect(180-r,y,2*r,2)
  }
  note('QRコードをお手元にご準備ください',510,268,15)
  note('Please have your QR code ready',536,267,12)
  c.restore()
  c.save();c.translate(516,592)
  c.beginPath();c.strokeStyle='#fff';c.lineWidth=5;c.arc(43,46,33,0,Math.PI*2);c.stroke()
  line([[21,22],[65,69]],'#fff',6)
  line([[23,54],[32,50],[42,55],[52,50],[61,54]],'#fff',3)
  text('水に入らないでください',110,31,372,33,'#fff')
  text('Please stay out of the water.',110,68,372,24,'#fff')
  c.restore()
  // 建築写真01、Iv_siMPuyEM 11.63・13.84秒。ロゴと下の細字は省略。
  for(const [j,t] of [...'EXPO2025'].entries()){
   c.save();c.translate(428+13*j,848-3.7*j+.27*j*j);c.rotate(-.31+.053*j)
   text(t,0,0,13,15,black,'center','Arial,sans-serif');c.restore()
  }
  for(const [j,t] of [...'いのちの遊び場'].entries())
   text(t,435+26*j,894-3*j,25,24,black,'center')
  text('Playground of Life : Jellyfish Pavilion',646,925,478,21,black,'center','Arial,sans-serif')
  tex.image=page;tex.anisotropy=2;tex.needsUpdate=true
 }
 meshes.push(m)
}
