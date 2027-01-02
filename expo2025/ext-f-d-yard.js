// コモンズDの北西の裏庭の設備（受電盤の列と黒い柵、銀の配管が付いた盤、柵で囲った機械置き場）。3Dに無かった物。
// 平面の位置は大阪市の2025年の空中写真（1画素約0.33m）。形と高さは来場者の写真（Wikimedia Commons「シンガポール館2025.jpg」、2025-06-21 11:57、晴れ）と
// 協会のリング上の360度実写 RU-in53（朝）で確かめた。機械置き場の中の配管は、大きな物の位置と向きだけを合わせた近似。
import {workbench} from './facility-kit.js'
export function commonsDYard(scene,light,ground){
 const kit=workbench(scene,light,'コモンズDの北西の裏庭の設備',-240,-20,14,ground)
 const box=(x0,x1,y0,y1,z0,z1,c)=>kit.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,0,c)
 const pipe=(a,b,r,c,n=8)=>kit.pipe(a,b,r,c,'普通',n)
 const grey=0xa3a29d,roof=0xd9dad8,line=0x5a5a57,black=0x222326,silver=0xc3c8cc,pad=0xb4b2ac
 // 受電盤5面。西向きの戸、丸窓の付いた窓、取っ手、屋根の吊り金具。
 {const x0=-239.1,x1=-236.8,z0=-25,z1=-19.4,g=ground(-239.3,-22.2),b=g+.48,t=b+1.86,w=(z1-z0-.42)/5
  box(x0-.06,x1+.06,g-.05,b,z0-.06,z1+.06,pad);box(x0,x1,b,t,z0,z1,grey)
  box(x0-.13,x1+.1,t,t+.07,z0-.1,z1+.1,roof);box(x0+.12,x1-.15,t+.07,t+.15,z0+.05,z1-.05,roof)
  for(let i=0;i<=5;i++){const z=z0+.42+w*i
   box(x0-.012,x0+.01,b+.03,t-.03,z-.014,z+.014,line)
   box(x0-.15,x0+.2,t+.05,t+.17,z-.035,z+.035,0xe4e5e3);for(const d of[-.1,.1])box(x0+.02,x0+.07,t+.17,t+.24,z+d-.03,z+d+.03,silver)
   if(i===5)continue
   const m=z+w/2,low=i?0:-.42
   box(x0-.02,x0,b+1.29+low,b+1.59+low,m-.27,m+.27,0x8b8a86);box(x0-.03,x0,b+1.33+low,b+1.55+low,m-.23,m+.23,0x33383a)
   box(x0-.035,x0,b+1.0,b+1.16,z+.1,z+.19,0xc9cac7);box(x0-.012,x0,b+1.70,b+1.74,m-.2,m+.2,0xd5d5d2)}
 }
 // 盤を囲う黒い金網の柵。北、西、南の3辺。高さ約1.5m。
 {const run=[[-233.6,-26],[-240.1,-26],[-240.1,-18.5],[-236.6,-18.5]]
  for(let k=1;k<run.length;k++){const [a,b]=[run[k-1],run[k]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.85),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
   for(let i=0;i<=n;i++){const [x,z]=at(i/n),g=ground(x,z);if(i||k===1){kit.box(x,g+.77,z,.055,1.54,.055,0,black);kit.box(x,g+.03,z,.17,.06,.17,0,0xd9d9d6)}}
   for(const y of[.12,.42,.80,1.18,1.48]){const p=at(0),q=at(1);pipe([p[0],ground(...p)+y,p[1]],[q[0],ground(...q)+y,q[1]],y>.1&&y<.13||y>1.4?.016:.006,black,4)}
   for(let i=1,m=Math.round(l/.15);i<m;i++){const [x,z]=at(i/m),g=ground(x,z);kit.box(x,g+.8,z,.006,1.36,.006,0,black)}}
 }
 // 台の上の盤。両脇に銀の外装の太い配管が立ち上がる。
 {const g=ground(-236.6,-27.5),x0=-237,x1=-236.1,z0=-28.15,z1=-26.8
  box(-237.25,-235.4,g-.05,g+.16,-28.7,-26.4,pad);for(const z of[z0+.1,z1-.1])for(const x of[x0+.08,x1-.08])box(x-.04,x+.04,g+.16,g+.44,z-.04,z+.04,0x6c6e70)
  box(x0,x1,g+.42,g+1.92,z0,z1,grey);box(x0-.08,x1+.06,g+1.92,g+1.98,z0-.06,z1+.06,roof);box(x0-.012,x0,g+.46,g+1.88,(z0+z1)/2-.008,(z0+z1)/2+.008,line)
  for(const z of[z0+.36,z1-.36]){box(x0-.018,x0,g+1.16,g+1.50,z-.23,z+.23,0x77776f);box(x0-.028,x0,g+1.20,g+1.46,z-.18,z+.18,0x33383a)}
  for(const [z,xs]of[[z0-.22,[-236.95,-236.5]],[z1+.22,[-236.95,-236.5]]])for(const x of xs){
   pipe([x,g+.16,z],[x,g+1.42,z],.12,silver,10);pipe([x,g+1.36,z],[x+.16,g+1.62,z],.12,silver,10);pipe([x+.16,g+1.60,z],[x+.9,g+1.66,z],.12,silver,10)
   for(const y of[.2,.62,1.05])pipe([x,g+y,z],[x,g+y+.035,z],.135,0xa9aeb2,10)}
 }
 // 機械置き場。淡いコンクリートの台、亜鉛色の手すり、南側に盤と白い箱、中に銀の配管の架台。
 {const x0=-246.4,x1=-236.4,z0=-16.7,z1=-11.8,g=ground(-241.4,-14.2),y=g+.2,rail=0xb9bdbf
  box(x0,x1,g-.06,y,z0,z1,pad)
  const ring=[[x0+.08,z0+.08],[x1-.08,z0+.08],[x1-.08,z1-.08],[x0+.08,z1-.08],[x0+.08,z0+.08]]
  for(let k=1;k<5;k++){const [a,b]=[ring[k-1],ring[k]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.25)
   for(const [h,r]of[[1.5,.024],[.95,.014],[.12,.014]])pipe([a[0],y+h,a[1]],[b[0],y+h,b[1]],r,rail,6)
   for(let i=0;i<n;i++)kit.box(a[0]+(b[0]-a[0])*i/n,y+.75,a[1]+(b[1]-a[1])*i/n,.045,1.5,.045,0,rail)
   if(k===1||k===3)for(let i=1,m=Math.round(l/.25);i<m;i++)kit.box(a[0]+(b[0]-a[0])*i/m,y+.53,a[1]+(b[1]-a[1])*i/m,.014,.84,.014,0,rail)}
  // 南西の背の高い盤と、その東に続く白い箱
  box(-246,-244.5,y,y+1.55,-13.5,-12.1,0x9c9d98);box(-246.05,-244.45,y+1.55,y+1.6,-13.55,-12.05,0xe6e5da)
  box(-246.012,-246,y+.1,y+1.5,-12.81,-12.79,line);for(let i=0;i<6;i++)box(-246.014,-246,y+.12+i*.075,y+.155+i*.075,-13.35,-12.25,0x5f605d);box(-246.03,-246,y+.85,y+.98,-12.95,-12.9,0x4b4c4a)
  for(const [a,b,h]of[[-244.3,-243.1,1.35],[-243,-241.8,1.35],[-241.6,-239.9,1.62]]){box(a,b,y+.05,y+h,-13.2,-12.2,0xe4e5e1);box(a-.02,b+.02,y+h,y+h+.04,-13.24,-12.16,0xeeeeea);box(a+.12,b-.12,y+.2,y+h-.2,-13.215,-13.2,0x55585a)}
  // 西の手すりぎわの小さな盤2つ
  for(const [z,h]of[[-15.75,1.12],[-14.55,1.05]]){box(-245.95,-245.65,y+.28,y+.28+h,z-.36,z+.36,0xb5b6b1);for(const d of[-.3,.3])box(-245.84,-245.78,y,y+.28,z+d-.03,z+d+.03,0x707375)}
  // 配管の架台。灰の枠、上下2段の銀の横管、白い保温の立て管。
  {const a=-242.6,b=-238.6,c=-16.1,d=-14.5
   for(const x of[a,(a+b)/2,b])for(const z of[c,d])box(x-.04,x+.04,y,y+1.6,z-.04,z+.04,0x6d7275)
   for(const h of[.5,1.58])for(const z of[c,d])box(a,b,y+h-.04,y+h+.04,z-.04,z+.04,0x6d7275)
   for(const [h,z,r]of[[.85,-15.7,.13],[.85,-15.05,.13],[1.32,-15.55,.1],[1.32,-14.95,.1]])pipe([a+.1,y+h,z],[b-.1,y+h,z],r,silver,10)
   for(const x of[-242.2,-241.3,-239.9,-239.4]){pipe([x,y+.75,-14.75],[x,y+1.5,-14.75],.12,0xe9ebec,10);pipe([x,y+.85,-14.75],[x,y+.85,-15.1],.09,silver,8)}
   for(const x of[-241.8,-240.4]){pipe([x,y+.06,-15.3],[x,y+.62,-15.3],.24,0x54585b,12);box(x-.3,x+.3,y,y+.07,-15.6,-15,0x44474a)}
   // 黒い太い管が盤の方へ下りる
   for(const s of[0,.24]){pipe([-243.3-s,y+1.2,-14.6],[-243.3-s,y+.25,-14.0],.085,0x2a2c2f,8);pipe([-243.3-s,y+.25,-14.0],[-244.3,y+.2,-13.6],.085,0x2a2c2f,8)}
   pipe([-243.3,y+1.2,-14.6],[-242.5,y+1.32,-14.95],.085,0x2a2c2f,8)}
 }
 kit.end()
}
