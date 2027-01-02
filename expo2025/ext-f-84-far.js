// 84-0 ウォータープラザマーケットプレイス西の、離れて見る形。1階の壁と2階の窓に残っていた写真を、窓、戸、柱、角波の板に描き直す。
// 割り付けは元の壁の画像を正面へ戻して読んだ（20画素/m）。硝子の色は、近い形の店の部品を同じ向きから撮り、硝子1枚ごとに平均した値（写真は使わない）。
// 近い形は店の部品が受け持つので触らない。
import {skin,reskin} from './ext-common-u-skin.js'
const pt=color=>({kind:skin.paint,color}),R=(l,b,r,t,s)=>[l,b,r,t,s]
const rib={kind:skin.wave,color:[.31,.315,.34],a:.2},bar=pt([.52,.52,.51]),post=pt([.045,.05,.06]),white=pt([.66,.67,.66]),glass=pt([.085,.095,.10])
// [左, 右, 枚数, 段の高さ, 硝子1枚ずつの色（下から、左から。16進）]
const shops={e1:[[-5.25,-0.2,5,[0.07,1,2.42,2.94],'dbc5be9186926e6978907b76bca8a4bcaaa6baa59fc4b0a8ac999495837bc4aba2af9c96bfa8a0b8a59ebca9a1'],[3.8,17.6,14,[0.07,1,2.42,2.94],'fafa93cec29bfaeba6e2c38cbeb09efaefa8a38d7ea9a69bfafafaa58f83a19d95fafafafafaf1a7a19afadf9dfaf5e8d3c2b8fae6a4faead4e0d1befae4a4f7d8cad7cabffadda3faf2eaece0d8fad8a1887c6f938f83fafafa87806b969285fafafac3c3b3c6c9bafac187beb8a8caccc0fae2b4d1d4c4d7ded2d6d8cb']],
m1:[[178.6,198.75,21,[0.07,1,2.42,2.94],'858c7d919c8c99a49497bfa5a7dfbddae3bace936f5c797b728f866c69655258578f9181ed9f77747d90707672fab99296a8c4777973e3a782292d327a7671c67756416178757067e8caac908677a28e7bfaf0c47b6d616c6052968372bba591978a7cf9d1aa777b7a88796b91715b937d6b6e63593d46492c3337907d6c70706c4551548e7d6edab692979a8a97928295835bc19e80eedab9ad926dc3ae9ae1c8b0a1805eb28b6ff3d5b7a58a6fdbae8ef9d4b1a9958abb9f8dcaab95']],
n1:[[-225.2,-203.4,22,[0.07,1,2.42,2.94],'fafafafafafafafafaf0f1f7fafafafafafafaf0cdfad5d2fafafafa7d74faefe9fafafad16a71f5e9e0fafafaeccdb4fafaf8fafafacd9582fafafafafafafafacdfafafafafafafafafafafafaf7ebe5faceaed4c4b4f0e3d8fafafafafafaf4e6dbad978cf9ddc8e3d6cbfafafafafafad6c8bcfafaf2fafafac7b9adfafaf8fafafadbcbc4fafafafafafafafafafae8bffacab2fafafafafafafacbbffafafafafafafac7bffafafafafafafad9cbfafafafafafafae6bcfafafafafafafafafafafafa']],
s1:[[195.5,209.9,15,[0.07,1.05,2.52,2.89],'b69d92ecc3adc9ab9ab19280ebc3abab9989987e6a8b7f78e1c7aea68a759c8d86fadfbd937957797060c2ab927c6956867c6a7470647466585e615d6c665d766f5d6e72665b5750856e586e88717c766c73604c5a69655958516a5b4a3a4d555c5a526f5a49766e605c564c6c5b4444484952504c69503d786f626b63594c2f223f424333312e']],
s2:[[195.5,209.9,15,[4.32,5.5,6.72,7.39],'888e919093939ca0a4aeafb9898ca15150539898a5676b814c4c509699ad6160674141439799a82f303563606261514c303034696769695b545555566e6b6d625041474a4864616364564f363a366b68696d57453b3a3b5857588062481a1e244e4c4d7c63505b4a3e57555681614670574243484d7f68577c60483f41458e8e8e8c8a898e8e90']],
e2:[[-4.8,17.6,23,[4.27,5.35,6.5,7.14],'efd8c69989857b767c807fab7e7576827d8581798e736d6f7d7982a695948c81847f7983837d817d767c7f79847370797c767d7975819d90908a81857a768393857f7e75757d7a86a59c9aa29a9b938a8ca0afa69eb2c3a89ca6a3b5b19ab1c69e95a0a8b8b99db5c9817a80a7b8b89fb4c6e6d2c7abbfbfa3b7c9fae7d7adbcbda4b8cbf8e5d5acbdbba1b7cbf7e5d6acbbb5a2b3c7f8e3d5aab7b5a2afc3fae6d6aab6b2a5aebffae4d5aab6b0a5afbff4dfd1a0a79f9ea3b0ada3a8acb5a3a4adbc6a6369928e8d8c8890766e71']],
n2:[[-224.9,-203.4,22,[4.27,5.35,6.5,7.14],'4c69794b6a7c55636f516a7b516a7d56626d576d7b43657958626d566e7b46677a55636f4667783e6276515f6b4c677643657b54616d4a677949667c54616c4f64724b6576495662516c7b4a677a3c5465536e7c546f804b5c684766774a677a3e54634064793f637a4d5b684665793d637a48576645677b4c6b7b4157674464784c6b7a455965717e837380875c646a75828777828962686d727d837480865b64696f7c82717d8461686d707d82768086646c717380857883895f686e7581877a848b616b70']]}
// rects は先に書いた物が上になる。縦横の桟、硝子の順。
const glazed=([l,r,n,rows,hex])=>{
 const o=[],w=(r-l)/n,lo=rows[0]-.07,hi=rows.at(-1)+.06
 for(let i=0;i<=n;i++)o.push(R(l+i*w-.025,lo,l+i*w+.025,hi,bar))
 o.push(R(l,lo,r,rows[0],bar),R(l,rows.at(-1),r,hi,bar),R(l,rows.at(-2)-.03,r,rows.at(-2)+.03,bar))
 for(let i=0,k=0;i<n;i++)for(let j=1;j<rows.length;j++,k+=6)o.push(R(l+i*w,rows[j-1],l+i*w+w,rows[j],pt([0,2,4].map(q=>parseInt(hex.slice(k+q,k+q+2),16)/255))))
 return o}
// 戸の白い框
const door=(l,r,t=2.45)=>[R(l,0,l+.1,t,white),R(r-.1,0,r,t,white),R(l,t-.1,r,t,white)]
const posts=(...x)=>x.map(v=>R(v-.08,0,v+.08,3.05,post))
const all=k=>shops[k].flatMap(glazed)
// [向き, 原点からの距離, 1階の壁, 2階の窓]
const walls=[
 // 東（店の入口の側）
 [.9263,-.3769,-263.9,{...rib,rects:[...posts(-.15,4.75,10.6,16.45),...door(-2.05,-.95),...all('e1'),R(-.05,0,.92,3.0,pt([.38,.50,.49]))]},{...glass,rects:all('e2')}],
 [.9585,.2850,-194.85,{...rib,rects:[...posts(179.8,185.6,191.5,197.35),...door(182.75,184.6),...door(192.7,194.5),...all('m1')]}],
 [.3216,-.9469,-168.77,{...rib,rects:[...posts(-225.3,-221.05,-215.25,-209.3,-203.35),...door(-220.05,-218.15),...door(-213.3,-211.3),...all('n1')]},{...glass,rects:all('n2')}],
 [-.4802,-.8771,52.06,{...rib,rects:[...Array.from({length:7},(_,i)=>R(-282.93+i*.976-.03,4.18,-282.93+i*.976+.03,7.74,bar)),R(-283,6.95,-277.1,7.01,bar),R(-283,7.66,-277.1,7.74,bar),R(-283,4.18,-277.1,4.26,bar),R(-283,4.18,-277.1,7.74,pt([.34,.35,.345]))]}],
 // 南。1階は黒い角波、その上は明るい灰色の平らな板
 [-.2819,.9594,197.99,{...rib,color:[.165,.167,.18],rects:[R(201.1,0,201.35,2.6,white),R(201.1,4.3,201.35,6.8,white),...all('s1'),...all('s2'),R(210.1,0,210.35,3.2,pt([.20,.205,.215])),R(210.85,2.75,212.7,3.15,white),R(213.85,2.75,215.75,3.15,white),R(150,3.2,260,20,pt([.555,.56,.56]))]}]
]
const pick=info=>{
 const {n,P}=info;if(Math.abs(n[1])>.3)return null
 for(const [x,z,d,s,upper]of walls){
  if(n[0]*x+n[2]*z<.985)continue
  const D=P.map(p=>p[0]*x+p[2]*z-d);if(Math.max(...D.map(Math.abs))>(x<-.4?2.1:.35))continue
  const uv=P.map(p=>[p[2]*x-p[0]*z,p[1]]),y=uv.map(q=>q[1]),low=Math.min(...y)
  // 2階の窓の面（高さ4.2〜7.2m）と、1階に掛かる面。上の壁は ext-f-walls.js の角波のまま
  if(upper&&low>4.1&&Math.max(...y)<7.35)return {...upper,uv}
  if(x!==-.2819&&low>2.9)return null
  return {...s,uv}}
 return null
}
// 離れて見る軽い形と、外形だけの近景に重ねる。店の部品が入る近い形には重ねない。
export function farMarket(meshes,light){
 for(const m of meshes)if(m.userData.group===84&&(m.userData.label?.startsWith('2-')||meshes.exteriorOnly))reskin(m,light,'84 離れて見る壁 '+m.userData.label+(meshes.exteriorOnly?'（外形だけ）':''),pick)
}
