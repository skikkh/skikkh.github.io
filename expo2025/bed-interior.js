import {westPaved} from './ext-d-plant-lines.js'
import {northWall} from './ext-h-ring-south.js'
import {fills,foots,specks,seams} from './bed-interior-data.js'

// 植え床の中で抜けていた升だけを補う。対象は判定台帳で「埋める」とした升の列挙で、実行時の自動の穴埋めはしない。
// 裏付けは公開点群06OC95ほか(令和7年4〜5月計測)の地際の色と高さ、および公式VRの実写。草丈は周囲の升の中央値。
// foots は、幹が舗装から出ていた所の根元（根拠は幹の位置だけで、床の輪郭は近似）と、森の10cmの植栽記録があるのに床の升が欠けていた所。
// どちらも園路・点字・敷石・設備の升は含まない。
const N=40
const done=new WeakSet()
export function fillInterior(cells,key){
  if(done.has(cells))return
  done.add(cells)
  const raw=atob(fills)+atob(foots),touched=[]
  let p=0
  const byte=()=>raw.charCodeAt(p++),word=()=>byte()|byte()<<8,short=()=>word()<<16>>16
  while(p<raw.length){
    const a=short(),b=short(),runs=word(),id=key(a,b)
    let t=cells.get(id)
    if(!t||t.shadowOnly){
      // 陰影だけの区画は空の配列を共有している。土を足す区画だけ専用の配列に分ける。
      const old=t
      t={x:a*8,z:b*8,data:new Uint8Array(4*N*N),contact:old?.contact??new Uint8Array(N*N),interior:old?.interior??new Uint8Array(N*N)}
      if(old?.banks)t.banks=old.banks
      if(old?.bank)t.bank=old.bank
      cells.set(id,t)
    }
    t.interior??=new Uint8Array(N*N)
    const list=[]
    for(let r=0;r<runs;r++){
      const head=word(),grass=byte(),mark=byte(),n=(head>>11)+1
      for(let k=0;k<n;k++){
        const i=(head&2047)+k,rise=mark&1?byte():0
        // 舗装と誤って外されていた升は、判定できた分だけ戻す。土留めの段の下になる升は床から外す。
        if(mark&2)t.interior[i]=0
        if(mark&8)t.interior[i]=2
        if(t.interior[i]===2||t.data[4*i]&&!(mark&6))continue
        if(!t.data[4*i]){
          t.data[4*i]=grass?168:4
          // 低層高は0のまま。従来の株の乱数列と配置は進めない。
          t.data[4*i+1]=0
          t.data[4*i+3]=20
        }
        if(rise)t.data[4*i+2]=rise
        if(grass)(t.grass??=new Uint8Array(N*N))[i]=grass
        list.push(i)
      }
    }
    touched.push([t,list])
  }
  // 北と北西。06OC95871Eの六灯柱に付いた仮の根元19升に限る。実測の下草・盛土は保持。
  for(const [v,a,b] of [
    [-984,-1641,-1641],[-983,-1642,-1640],[-982,-1642,-1639],[-981,-1642,-1639],[-980,-1642,-1639],
    [-979,-1642,-1640]
  ])for(let u=a;u<=b;u++){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=4*i
    if(t.data[j]===4&&!t.data[j+1]&&!t.data[j+2]&&t.data[j+3]===20&&!t.grass?.[i]&&t.interior?.[i]!==2){
      t.data.fill(0,j,j+4)
      t.interior[i]=0
    }
  }
  // 06OC95880D/E・81E/82E。モナコ館北側の低木と、アゼルバイジャン館南の木壁沿い。
  // 低層の反射が続く範囲で切れる土だけをつなぐ。舗装境界・歩行高・既存の形と抽選は動かさない。
  for(const [v,a,b] of [
    [-1386,148,151],[-1385,147,147],[-1385,152,153],[-1384,146,146],[-1384,153,153],
    [-1380,150,150],[-1380,152,152],[-1379,151,151],[-932,370,371],[-931,369,371],
    [-930,370,373],[-930,382,385],[-929,370,375],[-929,382,385],[-928,371,376],
    [-928,382,385],[-928,397,397],[-927,377,377],[-927,381,385],[-927,396,397],
    [-927,402,404],[-926,384,384],[-926,395,396],[-926,403,404],[-925,403,404],
    [-924,396,398],[-924,403,404]
  ])for(let u=a;u<=b;u++){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const i=u-t.x*5+N*(v-t.z*5),j=4*i
    if(!t.data[j]&&!t.data[j+1]&&!t.data[j+2]&&!t.grass?.[i]&&t.interior?.[i]!==2)t.data[j]=4
  }
  // 株4047の西の幹（184.836,-236.484）。06OC95891Aで地際の褐色が続く1升だけ。比高・株・草丈はそのまま。
  const root=cells.get(key(23,-30)),base=4+17*N // (184.8,-236.6)
  if(root&&!root.shadowOnly&&root.interior?.[base]!==2&&!root.data[4*base])root.data[4*base]=4
  // 森北の舗装（台帳103、06OC95882D）。同じ舗装の切抜の間に1升ずつ残り、平滑化で土が戻っていた。
  const walk=cells.get(key(-1,-22))
  if(walk?.interior)for(const i of [32+35*N,34+35*N]){ // (-1.6,-169), (-1.2,-169)
    if(walk.interior[i-1]===2&&walk.interior[i+1]===2&&!walk.data[4*i+2])walk.interior[i]=2
  }
  // 穴の縁にあって立体を止めていた升は、周囲8点中7点以上が床になった分だけ元の株を戻す。
  const at=(t,i,j)=>{
    let a=t.x/8,b=t.z/8
    if(i<0){i+=N;a--}else if(i>=N){i-=N;a++}
    if(j<0){j+=N;b--}else if(j>=N){j-=N;b++}
    const q=a===t.x/8&&b===t.z/8?t:cells.get(key(a,b))
    return q&&!q.shadowOnly?[q,i+j*N]:null
  }
  for(const [t,list] of touched)for(const c of list)for(let h=0;h<9;h++){
    const e=at(t,c%N+h%3-1,Math.floor(c/N)+Math.floor(h/3)-1)
    if(!e||!e[0].data[4*e[1]]||!e[0].interior||e[0].interior[e[1]])continue
    let n=0
    for(let k=0;k<9;k++)if(k!==4){
      const o=at(e[0],e[1]%N+k%3-1,Math.floor(e[1]/N)+Math.floor(k/3)-1)
      if(o&&o[0].data[4*o[1]]&&o[0].interior?.[o[1]]!==2)n++
    }
    if(n>=7)e[0].interior[e[1]]=1
  }
  // 06OC95994B。上段背面だけ [z×5, x×5始, 終, 比高cm]。草と除外印はそのまま。
  for(const [v,a,b,h=60] of [
    [1237,1207,1209],[1238,1194,1216],[1239,1188,1193],[1239,1208,1217],
    [1240,1186,1188],[1240,1213,1218],[1241,1178,1179,45],[1241,1180,1185],
    [1241,1216,1219],[1242,1177,1178,45],[1242,1179,1182],[1242,1219,1221],
    [1243,1177,1177,45],[1243,1178,1180],[1243,1221,1223],[1244,1177,1177,45],
    [1244,1178,1178],[1244,1223,1226],[1245,1225,1227],[1246,1227,1228],
    [1247,1228,1228],[1247,1229,1230,45],[1248,1230,1231,45],[1249,1231,1231,30]
  ])for(let u=a;u<=b;u++){
    const t=cells.get(key(Math.floor(u/N),Math.floor(v/N)))
    if(!t||t.shadowOnly)continue
    const j=4*(u%N+N*(v%N))+2
    if(!t.data[j])t.data[j]=h
  }
}

// 静けさの森の10cmの植栽記録に散っていた数点ずつの抜け。床の色は植栽値を掛けて出すため、そこだけ舗装色の点になっていた。
// 植え込みに四方を囲まれ、園路・石の床・遮断・設備を含まない所の列挙。灯りの強さと遮断の印を持つ4番目の値は変えない。
export function fillWoods(park){
  const map=park.texture
  if(!map?.image?.data||park.plan?.scale!==10)return
  const {data,width}=map.image,raw=atob(specks)
  for(let p=0;p<raw.length;p+=7){
    const at=raw.charCodeAt(p)+256*raw.charCodeAt(p+1)+width*(raw.charCodeAt(p+2)+256*raw.charCodeAt(p+3))
    for(let k=0;k<raw.charCodeAt(p+4);k++){
      const i=4*(at+k)
      if(data[i+1]||data[i+3]&7)continue
      data[i]=Math.max(data[i],raw.charCodeAt(p+5))
      data[i+2]=Math.max(data[i+2],raw.charCodeAt(p+6))
    }
  }
  map.needsUpdate=true
}

// 人工芝を敷いた休憩所の敷地。植床の測量値には縁の一部しかなく、内側が舗装のまま白く抜けていた。
// 四辺は会場点群06OC95981C・874E・884Aの芝の縁。一様な緑の敷材であることは公式VR 505-1・879-2。
const lawns=[
  [[-123.4,59.4],[-105,61.7],[-96.3,63.2],[-105.5,98.1],[-131.9,90.1]],
  [[-299.4,-44.3],[-282.2,-38.9],[-283.5,-17.2],[-301.9,-17.8]]
].map(p=>p.map(([x,z],i)=>{
  const [a,b]=p[(i+1)%p.length],l=Math.hypot(a-x,b-z),u=(z-b)/l,v=(a-x)/l
  return [u,v,u*x+v*z]
}))
export const onLawn=(x,z)=>lawns.some(p=>p.every(([u,v,k])=>u*x+v*z>=k))
export function turfLawns(plaza,cells){
  const tag='float lambert=sat(dot(n,sun));',source=plaza.fragmentShader
  if(source.includes('float turfLawnEdge=')||!source.includes(tag)||!source.includes('vec2 soilWidth='))return
  for(const t of cells.values()){
    if(!t.interior||t.x>-88||t.x< -312||t.z>100||t.z< -56)continue
    let any=false
    for(let i=0;i<N*N;i++)if(onLawn(t.x+i%N/5,t.z+Math.floor(i/N)/5)){any=true;if(t.data[4*i])t.interior[i]=2}
    if(!any)continue
    // 植え床として抽選済みの株のうち、芝の敷地に入る分を除く。
    const limit=t.bankLimit
    t.bankLimit=rows=>{
      if(limit)rows=limit(rows)
      const keep=[]
      for(let i=0;i<rows.length;i+=9)if(!onLawn(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
      return keep.length===rows.length?rows:new Float32Array(keep)
    }
  }
  const float=v=>v.toFixed(5),side=([u,v,k])=>`dot(P.xz,vec2(${float(u)},${float(v)}))-(${float(k)})`
  const area=p=>p.map(side).reduce((a,b)=>`min(${a},${b})`)
  plaza.fragmentShader=source.replace(tag,`
    if(P.x> -303.&&P.x< -95.&&P.z> -46.&&P.z<100.&&abs(P.y)<.004){
      float turfWidth=clamp(.54*length(soilWidth),.018,.21);
      float turfLawnEdge=smoothstep(-turfWidth,turfWidth,max(${lawns.map(area).join(',')}));
      float pile=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
      // 毛足の短い人工芝。色は同じ会期の団体休憩所の芝(公式862・880)に合わせ、起伏と土のむらを付けない。
      base=mix(base,vec3(.280,.330,.178)*(1.+.42*pile+.14*(sampleGrit.r-.466)),turfLawnEdge);
      vitrified*=1.-turfLawnEdge;
    }
    `+tag)
  plaza.needsUpdate=true
}

// 静けさの森の矩形の地形面は、森の植栽の区画の内側にだけ床の色を出す。
// 区画の外にも実在する植え床があり、盛土の低い所だけ舗装色が上に出ていた。園路の縁(1m以内)は従来どおり森の区画に任せる。
export function openBeds(field,key,park){
  // 20cmの床を40cmの地形頂点で二値化すると、斜めの縁が三角形ごとに尖る。
  // 床の内外をタイル越しに計測し、同じ座標なら細かい岸辺と粗い地形で同じ値を返す。
  const joint=new Set(seams)
  const kernel=[1,10,45,120,210,252,210,120,45,10,1]
  function present(u,v){
    const a=Math.floor(u/N),b=Math.floor(v/N),t=field.cells.get(key(a,b))
    if(!t||t.shadowOnly)return false
    const i=u-a*N+(v-b*N)*N
    return !!t.data[4*i]&&t.interior?.[i]!==2
  }
  function weight(u,v){
    let sum=0
    for(let i=-5;i<=5;i++){
      let row=0
      for(let j=-5;j<=5;j++)if(present(u+j,v+i))row+=kernel[j+5]
      sum+=row*kernel[i+5]
    }
    return sum/1048576
  }
  return (x,z)=>{
    const u=Math.round(x*5),v=Math.round(z*5),a=Math.floor(u/N),b=Math.floor(v/N),t=field.cells.get(key(a,b))
    if(!t||t.shadowOnly)return 0
    const i=u-a*N+(v-b*N)*N
    if(t.interior?.[i]===2)return 0
    // 森の北西の道。敷石の上に、株の足元の土と芝の色を出さない（協会374番）
    if(westPaved(x,z))return 0
    // 東水盤南東岸。石積みと水面の境で、旧植床の補助色だけを止める。
    if(x>47.75&&x<49.15&&z> -92.55&&z< -90.65&&
       park.block(x,z)&&park.planted(x,z)===0&&
       park.shore.sample(x,z,2)>=.8)return 0
    const inside=t.data[4*i]
    if(park.planted(x,z)>.65){
      // 10cmの植栽値が隣の頂点まで続かないと、両端に床があっても三角形の途中で両方の被覆が消える。
      // 接する6面がすべて既存の床の内側と確認した頂点だけ、外側と同じ被覆を補間する。岸の細分点は除く。
      if(!inside||!joint.has(u+16384*v)||Math.abs(x*5-u)>.0001||Math.abs(z*5-v)>.0001)return 0
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.abs(a+b)<=2&&!present(u+a,v+b))return 0
    }
    if(!inside&&!present(u-2,v)&&!present(u+2,v)&&!present(u,v-2)&&!present(u,v+2))return 0
    for(let q=-1;q<=1;q+=.5)for(let p=-1;p<=1;p+=.5)if(park.path(x+p,z+q))return 0
    // 被覆半分の位置を土の混合の中点 .33 に置く。空の頂点は粒状の揺らぎを含めても発色させない。
    const value=Math.round(255*(.33+1.34*(weight(u,v)-.5)))
    return inside?Math.max(91,value):Math.max(0,Math.min(40,value))
  }
}

// リング南東、公式VR 670の前の植え床。通路側に茶色い板の土留め、舞台側に弧の段が2段ある。
// 位置・高さ・勾配は公開点群06OC95993B・994B（縁に沿う1mごとの実測）。板の割り付けと色は実写からの近似。
// s=縁に沿う距離(北東が正)、t=縁からの奥行き(南東が正)。会場座標は x=241.5+(s+t)/√2、z=241.5+(t-s)/√2。
const crest=[-14.2,.03,-13,.2,-12,.3,-11,.35,-10,.42,-9,.5,-8,.56,-7,.62,-6,.67,-5,.72,-4,.78,-3,.86,-2,.93,-1,.96,0,.94,1,.93,2,.9,3,.78,4,.65,5,.5,6,.33,7,.19,7.8,.03]
const wall=s=>{
  for(let i=2;i<crest.length;i+=2)if(s<=crest[i]){const a=crest[i-2];return s<a?0:crest[i-1]+(crest[i+1]-crest[i-1])*(s-a)/(crest[i]-a)}
  return 0
}
const stair={x:240.2,z:257.4,x0:235.4,x1:246.4,tiers:[[9.9,9.3,.65],[9.3,8.7,.35]]}
const R=Math.SQRT1_2
function tier(x,z){
  if(x<stair.x0||x>stair.x1||z>252||z<245)return undefined
  const r=Math.hypot(x-stair.x,z-stair.z)
  for(const [a,b,h] of stair.tiers)if(r<=a&&r>b)return h
}
export function ringEdge(T,scene,light,nav){
  const flat=nav.park.ground,shut=nav.blocked
  const at=(s,t)=>[241.5+(s+t)*R,241.5+(t-s)*R]
  const xyz=[],ink=[]
  const quad=(a,b,c,d,k)=>{for(const p of [a,b,c,a,c,d]){xyz.push(...p);ink.push(...k)}}
  let seed=670
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  // 板の面。下端は縁から66cm手前、上端へ向けて約28度倒れる。
  const face=(s,h)=>{const [x,z]=at(s,-.66+.53*h);return [x,h-.02,z]}
  const step=.4,board=.262,tones=Array.from({length:5},()=>Array.from({length:9},()=>.84+.3*rand()))
  for(let s=-14.2;s<7.8;s+=step){
    const e=Math.min(7.8,s+step),p=wall(s),q=wall(e)
    for(let j=0;j*board<Math.max(p,q);j++){
      const lo=j*board,hi=lo+board,a=Math.min(p,lo),b=Math.min(q,lo),c=Math.min(q,hi),d=Math.min(p,hi)
      const n=Math.floor((s+20+(j%2)*1.3)/2.6),tone=tones[j%5][n%9],k=[118*tone,88*tone,61*tone]
      const g=.012
      quad(face(s,a),face(e,b),face(e,Math.min(c,b+g)),face(s,Math.min(d,a+g)),[34,25,17])
      quad(face(s,Math.min(d,a+g)),face(e,Math.min(c,b+g)),face(e,c),face(s,d),k)
    }
    // 上端から床の面まで、垂れた枯れ草と土の帯で閉じる。
    const [x,z]=at(s,.12),[u,v]=at(e,.12),m=.86+.28*rand()
    if(p>.02||q>.02)quad(face(s,p),face(e,q),[u,Math.max(flat(u,v),q-.02),v],[x,Math.max(flat(x,z),p-.02),z],[54*m,45*m,27*m])
  }
  // 縁から垂れる細い葉。緑と枯れ色が混ざる。
  for(let s=-12.6;s<6.6;s+=.045){
    const h=wall(s),a=s+(rand()-.5)*.05,g=rand(),l=.07+.2*rand()*rand(),e=a+(rand()-.5)*.16,w=.005+.006*rand()
    if(h<.14)continue
    const [x,z]=at(a-w,.1*rand()),[u,v]=at(a+w,.1*rand()),y=Math.max(flat(u,v),h)+.02+.05*rand()
    const m=face(a,h),f=face(e,Math.max(.03,h-l)),n=[(m[0]+x)/2,Math.max(m[1],y)+.03,(m[2]+z)/2],k=g<.55?[70+40*g,92+40*g,34]:[150,128,74]
    quad([x,y,z],[u,y,v],[n[0]+w*R,n[1],n[2]-w*R],[n[0]-w*R,n[1],n[2]+w*R],k)
    quad([n[0]-w*R,n[1],n[2]+w*R],[n[0]+w*R,n[1],n[2]-w*R],[f[0]-.03+w*.4,f[1],f[2]-.03],[f[0]-.03-w*.4,f[1],f[2]-.03],k)
  }
  // 舞台側の段。蹴上げ30cmと35cm、踏面60cm。
  const arc=(r,x)=>[x,stair.z-Math.sqrt(r*r-(x-stair.x)**2)],stone=[126,113,97]
  for(let i=0;i<44;i++){
    const x=stair.x0+(stair.x1-stair.x0)*i/44,u=stair.x0+(stair.x1-stair.x0)*(i+1)/44
    stair.tiers.forEach(([a,b,h],n)=>{
      const [,z]=arc(a,x),[,v]=arc(a,u),[,Z]=arc(b,x),[,V]=arc(b,u),low=stair.tiers[n+1]?.[2]??-.02,k=.95+.1*rand()
      quad([x,h,z],[x,h,Z],[u,h,V],[u,h,v],stone.map(q=>q*k))
      quad([x,h,Z],[x,low,Z],[u,low,V],[u,h,V],stone.map(q=>q*.82))
      if(!n)quad([x,h,z],[u,h,v],[u,-.02,v],[x,-.02,z],stone.map(q=>q*.82))
      if(i===0||i===43){const w=i?u:x,f=i?v:z,g=i?V:Z;quad([w,h,f],[w,-.02,f],[w,-.02,g],[w,h,g],stone.map(q=>q*.8))}
    })
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  shape.setAttribute('color',new T.Uint8BufferAttribute(ink.map(Math.round),3,true))
  shape.computeVertexNormals()
  shape.computeBoundingSphere()
  const material=light.material(9,null,[1,1,1],true)
  material.side=T.DoubleSide
  const mesh=new T.Mesh(shape,material)
  mesh.name='リング南東の植え床・土留めと段'
  scene.add(mesh)
  // 段の上は段の高さで歩く。土留めは通路側から越えられない。
  nav.ground=nav.park.ground=(x,z)=>{const h=tier(x,z);return h===undefined?flat(x,z):Math.max(h,flat(x,z))}
  const barred=(x,z)=>{
    if(x>255&&x<275&&z>202&&z<228){const R=Math.hypot(x,z);if(R>340.8&&R<341.6&&northWall(Math.atan2(x,z)*180/Math.PI)>.16)return true}
    if(x<229||x>249||z<233||z>253)return false
    const t=(x+z-483)*R,s=(x-z)*R
    return t>-.74&&t<.06&&wall(s)>.16
  }
  nav.blocked=(x,z)=>barred(x,z)||shut(x,z)
  return {mesh,barred}
}
