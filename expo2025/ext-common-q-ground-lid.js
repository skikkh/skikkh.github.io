// 地面の四角い蓋と、断続する細い溝（共通部品Q）。
// 寸法は、協会の360度実写の床を真上から見た図へ直して測った（339-3、296-4、291-2、317-4、339-1、182-4、63-2、414-2、178-0）。
// 蓋の中の敷石は、周りの舗装がそのまま続く所では描かず、縁と桟だけを置く。周りと違う割りの所だけ stones で敷く。
import * as T from './lib/three.module.min.js'
const iron=0x262626,lip=0x373737,slot=0x0d0e10,rib=0x4f4f4e,zinc=0x373737,zincDark=0x1c1d1c,deepIron=0x0d0d0d,deepSlot=0x050505
// 種類: cross=溝の線に載る4分割の化粧蓋、tray=縁だけの化粧蓋、run=敷石をはめた溝蓋の列、slit=舗装の中の1本の溝、
// seam=続いた溝、grate=格子の蓋、plate=鋳鉄の四角い蓋、round の名前=丸い蓋
// [種類, X, Z, 向き（u軸。溝や列の長手）, 設定]
import {expoLid} from './ext-common-q-expo-lid.js'
import {floorMark} from './ext-common-q-floor-mark.js'
import {hydrantLid} from './ext-common-q-hydrant-lid.js'
import {surveyed} from './ext-common-q-lid-spots.js'
import {lidWord} from './ext-l-lid-words.js'
export const lidSpots=[
  // 339。黒いトイレ棟の角から測った。
  ['cross',-710.44,-372.25,2.157,{stones:'brick'}],
  ['cross',-708.23,-375.6,2.16,{stones:'brick',turn:1}],
  ['tray',-709.97,-375.42,2.141,{s:.71,zinc:1,stones:'brick',gusset:[[-1,1],[-1,-1]],face:0x827d7a}],
  ['run',-715.04,-367.675,2.1505,{l:17.4,rows:2,stones:'brick'}],
  ['run',-716.51,-379.61,.5688,{l:14.6,rows:2,stones:'brick',turn:1}],
  ...surveyed
]
function builder(){
  const pos=[],col=[],nor=[],rank=[],c=new T.Color(),ex=new T.Vector3(),ez=new T.Vector3(),up=new T.Vector3(),o=new T.Vector3()
  const at=(x,z,t,ground)=>{
    // 舗装の勾配に沿わせる
    const y=ground(x,z)||0,e=.3,gx=((ground(x+e,z)||0)-(ground(x-e,z)||0))/(2*e),gz=((ground(x,z+e)||0)-(ground(x,z-e)||0))/(2*e)
    const kx=Math.abs(gx)<.12?gx:0,kz=Math.abs(gz)<.12?gz:0
    o.set(x,y,z);up.set(-kx,1,-kz).normalize()
    ex.set(Math.cos(t),kx*Math.cos(t)+kz*Math.sin(t),Math.sin(t)).normalize();ez.crossVectors(ex,up).normalize()
  }
  const put=(u,v,h)=>{pos.push(o.x+ex.x*u+ez.x*v+up.x*h,o.y+ex.y*u+ez.y*v+up.y*h,o.z+ex.z*u+ez.z*v+up.z*h);nor.push(up.x,up.y,up.z);col.push(c.r,c.g,c.b)}
  let mul=1   // 蓋ごとの濃さ
  const tone=(hex,k=1)=>{c.set(hex).convertLinearToSRGB();c.multiplyScalar(k*mul)}
  const poly=(p,h,hex,k)=>{
    tone(hex,k)
    let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}
    const q=s<0?p.slice().reverse():p
    for(let i=1;i<q.length-1;i++){rank.push(h);for(const [u,v]of[q[0],q[i],q[i+1]])put(u,v,h)}
  }
  const flat=(u0,u1,v0,v1,h,hex,k)=>poly([[u0,v0],[u1,v0],[u1,v1],[u0,v1]],h,hex,k)
  const done=()=>{
    // 奥行きを書き込まずに描くので、低い面から順に並べる。
    const g=new T.BufferGeometry(),order=rank.map((_,i)=>i).sort((a,b)=>rank[a]-rank[b]||a-b)
    const lay=a=>{const o=new Float32Array(a.length);order.forEach((f,i)=>{for(let k=0;k<9;k++)o[i*9+k]=a[f*9+k]});return new T.BufferAttribute(o,3)}
    g.setAttribute('position',lay(pos));g.setAttribute('normal',lay(nor));g.setAttribute('color',lay(col))
    g.computeBoundingSphere();return g
  }
  const frame=(m,k)=>m.makeBasis(ex.clone().multiplyScalar(k),up,ez.clone().multiplyScalar(k)).setPosition(o)
  return {at,poly,flat,done,frame,dark(k){mul=k},get size(){return pos.length/9}}
}
// 受枠と蓋の縁。2本の細い金属の間に、開け閉めのための暗い隙間がある。
function rim(b,a,d,w,face,gap){
  const g=.0035,k=(w-g)/2
  const ring=(m,n,h,hex)=>{
    b.flat(-a+m,a-m,-d+m,-d+n,h,hex);b.flat(-a+m,a-m,d-n,d-m,h,hex)
    b.flat(-a+m,-a+n,-d+n,d-n,h,hex);b.flat(a-n,a-m,-d+n,d-n,h,hex)
  }
  ring(0,k,.003,face);ring(k,k+g,.0015,gap);ring(k+g,w,.003,face)
}
// 溝。黒い樋の上に細い桟が4本通る。
function groove(b,u0,u1,w){
  b.flat(u0,u1,-w/2,w/2,.002,slot)
  b.flat(u0,u1,-w/2,-w/2+.006,.0032,iron);b.flat(u0,u1,w/2-.006,w/2,.0032,iron)
  for(const i of [-1.5,-.5,.5,1.5])b.flat(u0,u1,i*w*.19-.0035,i*w*.19+.0035,.0032,rib)
}
const seed=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
// 蓋の中の敷石。幅10cm×長さ20cmの馬目地。cuts は列の幅（切り物を含む）、v0側から並べる。
function bricks(b,u0,cuts,v0,v1,shift,key,face=0x7c7b7b,turn=false){
  const j=.0014,F=(p,q,r,s,h,c,k)=>turn?b.flat(r,s,p,q,h,c,k):b.flat(p,q,r,s,h,c,k)
  let u=u0;const end=u0+cuts.reduce((p,q)=>p+q,0)
  F(u0,end,v0,v1,.0008,0x4e4e4f)
  cuts.forEach((w,n)=>{
    for(let v=v0-.2+(shift+[0,.115,.03,.135][n%4])%.2;v<v1;v+=.2){
      const p=Math.max(v0,v),q=Math.min(v1,v+.2)
      if(q-p<.012)continue
      F(u+j,u+w-j,p+j,q-j,.0016,face,.96+.075*seed(key+n,Math.round(v*50)))
    }
    u+=w
  })
}
const fill=(l,first=.1)=>{const o=[];let r=l;if(first<r){o.push(first);r-=first}while(r>.1){o.push(.1);r-=.1}if(r>.004)o.push(r);return o}
function cross(b,o){
  const s=(o.s||.675)/2,w=.03,h=.043,m=.012
  if(o.stones==='brick'){
    const v=s-w-h,q=s-w-m
    if(o.turn)for(const i of [0,1])for(const k of [0,1])bricks(b,k?h:-h-v,fill(v,.09),i?m:-m-q,i?m+q:-m,.06+.05*i+.07*k,i*9+k*21,undefined,true)
    else{bricks(b,-s+w,fill(q,.045),h,h+v,.02,3);bricks(b,-s+w,fill(q,.045),-h-v,-h,.10,17)
    bricks(b,m,fill(q),h,h+v,.13,31);bricks(b,m,fill(q),-h-v,-h,.07,47)}
  }
  rim(b,s,s,w,lip,slot)
  // 蓋は2枚。間の細い桟は、それぞれの蓋の縁と合わせ目の隙間。
  for(const i of [-1,1])for(const k of [-1,1]){
    const v=i<0?[-s+w,-h]:[h,s-w]
    b.flat(k<0?-m:.002,k<0?-.002:m,v[0],v[1],.003,iron)
  }
  b.flat(-.002,.002,-s+w,s-w,.0036,slot)
  groove(b,-s+w,-.003,h*2);groove(b,.003,s-w,h*2)
  // 隅の、蓋を持ち上げる金具の座。縁より少し幅が広い。
  for(const i of [-1,1])for(const u of [-s+w,-m-.05,m,s-w-.05])b.flat(u,u+.05,i*(s-w)-(i>0?.007:0),i*(s-w)+(i<0?.007:0),.0032,iron)
}
function tray(b,o){
  const a=(o.s||.6)/2,d=(o.d||o.s||.6)/2,w=o.w||.03,face=o.dark?iron:lip
  if(o.stones==='brick'){const q=2*(d-w);bricks(b,-d+w,fill(q,.035),-a+w,a-w,.05,3,o.face,true)}
  rim(b,a,d,w,face,slot)
  if(o.bars)for(const k of [-1,1])b.flat(-a,a,k*(d-.011)-.011,k*(d-.011)+.011,.0036,slot)   // 向かい合う2辺だけ太い（西の催事場の前）
  // 隅の、蓋を持ち上げる金具。明るい縁の型は丸い座、黒い縁の型は三角の板に穴（公式VR 373番と415番）
  for(const [i,k]of o.pins||[]){
    const u=i*(a-w-.024),v=k*(d-w-.024)
    if(o.dark){const e=.075,p=i*(a-w),q=k*(d-w);b.poly([[p,q],[p-i*e,q],[p,q-k*e]],.0032,iron);spot(b,u,v,.011,.0036,slot,10)}
    else{spot(b,u,v,.026,.0026,slot,14);spot(b,u,v,.023,.0034,0x8b9092,14);spot(b,u,v,.006,.0038,slot,6)}
  }
  // 隅の三角の補強板。[u側, v側]
  for(const [i,k]of o.gusset||[]){
    const u=i*(a-w),v=k*(d-w),e=o.e||.11
    b.poly([[u,v],[u-i*(e+.008),v],[u,v-k*(e+.008)]],.0024,slot)
    b.poly([[u,v],[u-i*e,v],[u,v-k*e]],.0032,lip)
  }
}
// 溝蓋の列。長手の縁の金物と、1枚ごとの継ぎ目、継ぎ目の両端の留め金。rows=並ぶ列の数
function run(b,o){
  const l=o.l/2,w=o.w||.4,rows=o.rows||1,d=w*rows/2,step=o.step||.575,n=Math.ceil(o.l/step-1e-6)
  for(let r=0;r<rows;r++){
    const v0=-d+r*w
    for(let i=0;i<n;i++){
      const p=-l+i*step,q=Math.min(l,p+step)
      if(o.stones==='brick')o.turn?bricks(b,v0+.012,fill(w-.024,[.1,.075,.055][(i+r)%3]),p+.007,q-.007,.05+.07*((i*3+r)%4),i*5+r,0x7f7d7c,true):bricks(b,p+.007,fill(q-p-.014,[.1,.075,.055][(i+r)%3]),v0+.012,v0+w-.012,.05+.07*((i*3+r)%4),i*5+r,0x7f7d7c)
      for(const u of i?[p]:[p+.007]){
        b.flat(u-.0065,u-.0015,v0+.01,v0+w-.01,.0028,zinc);b.flat(u-.0015,u+.0015,v0+.01,v0+w-.01,.0022,slot);b.flat(u+.0015,u+.0065,v0+.01,v0+w-.01,.0028,zinc)
        for(const v of [v0+.012,v0+w-.067]){
          b.flat(u-.014,u+.014,v,v+.055,.0032,zincDark)
          for(const k of [-1,1])b.flat(u+k*.0095-.003,u+k*.0095+.003,v+.004,v+.051,.0037,0x9da299)
        }
      }
    }
  }
  for(let r=0;r<=rows;r++){
    const v=-d+r*w,e=r&&r<rows?.0125:.009
    b.flat(-l,l,v-e,v+e,.0034,zinc)
    b.flat(-l,l,v-.0015,v+.0015,.0038,r&&r<rows?0x6f7570:slot)
  }
  for(const u of [-l,l])b.flat(u-.006,u+.006,-d,d,.0034,zinc)
}
// 舗装の中の1本の溝の蓋。実写26地点を真上に直して比べると、型は2つ。
// 西ゲートから風の広場の側（X -450より西）は幅8.5cmの金物に細い溝が3本。ほかは幅4.6cmの黒い蓋で、23.5cmごとに横桟が入る。
function slit(b,o){
  const l=(o.l||1)/2
  if(o.wide&&!o.w){
    const w=.0425,c=o.deep?deepIron:zinc;b.flat(-l,l,-w,w,.0024,c)
    for(const v of [-.02,0,.02])b.flat(-l+.004,l-.004,v-.0045,v+.0045,.0032,o.deep?deepSlot:slot)
    // 細い溝は、約10cmごとに短い桟で区切られる（公式VR 967番と968番の足元）
    const n=Math.round(2*l/.0985);for(let i=1;i<n;i++){const u=-l+i*2*l/n;b.flat(u-.006,u+.006,-.0265,.0265,.0036,c)}
    return
  }
  const w=(o.w||.046)/2;b.flat(-l,l,-w,w,.0022,slot);b.dark(.42)
  for(const v of [-1,-.33,.33,1])b.flat(-l,l,v*(w-.002)-.002,v*(w-.002)+.002,.0032,rib)
  const n=Math.max(1,Math.round(2*l/.235));for(let i=0;i<=n;i++){const u=-l+.002+i*(2*l-.004)/n;b.flat(u-.002,u+.002,-w,w,.0032,rib)}
  b.dark(1)
}
// 店の壁の足元に続く幅の広い格子の溝。明るい縦の桟4本の間に、暗い細かな格子が3列。実写316・319・321・322番。
function gutter(b,o){
  const l=(o.l||2)/2,w=(o.w||.26)/2;b.flat(-l,l,-w,w,.0018,slot)
  const n=Math.max(1,Math.round(l*2/.05));for(let i=1;i<n;i++){const u=-l+i*2*l/n;b.flat(u-.011,u+.011,-w,w,.0024,iron,.8)}
  for(const v of [-1,-1/3,1/3,1]){const c=v*(w-.006);b.flat(-l,l,c-.006,c+.006,.0034,rib)}
  for(const u of [-l,l])b.flat(u-.003,u+.003,-w,w,.0034,slot)
}
// コンクリートの側溝。1mの格子の蓋（50cmが2枚）と1mのコンクリートの蓋が交互に並ぶ。格子は細い桟が幅の向き、太い棒が長手に4本
function culvert(b,o){
  const w=.235,g=.185,m=o.l/2;b.flat(-m,m,-w,w,.0014,0x7e7d7a)
  for(const u of [-m,m])b.flat(u-.002,u+.002,-w,w,.0018,slot)
  for(const c of [-.25,.25]){
    b.flat(c-.249,c+.249,-g,g,.0018,slot)
    for(let i=0;i<=20;i++){const u=c-.243+i*.0243;b.flat(u-.0035,u+.0035,-g,g,.0026,rib)}
    for(const v of [-g+.004,-.09,0,.09,g-.004])b.flat(c-.247,c+.247,v-.003,v+.003,.0032,rib)
  }
}
// 亜鉛めっきの格子の溝蓋。l=長手、w=幅、f=両側の受け枠の幅、n=長手の棒の数、c=内側（+v）に付く白いコンクリートの縁の幅、dark=黒い格子
// 細い桟は溝を横切る向きに12.5mmごと。実写702・703・705・708・709番の床の真上図で測った
const plated=0xadb3b8,bright=0xaab1b8,well=0x4c535b
function grating(b,o){
  const l=o.l/2,w=o.w/2,f=o.f||.043,g=w-f,n=o.n||4,A=o.dark?rib:plated,B=o.dark?iron:bright
  if(o.c)b.flat(-l,l,w,w+o.c,.0024,0x9b9a98)
  b.flat(-l,l,-w,w,.0016,o.dark?slot:well);b.flat(-l+.002,l-.002,-w,-g,.0030,A);b.flat(-l+.002,l-.002,g,w,.0030,A)
  const m=Math.round(2*l/.0125),p=2*l/m;for(let i=0;i<m;i++){const u=-l+(i+.5)*p;b.flat(u-.0031,u+.0031,-g,g,.0026,B)}
  for(let i=0;i<n;i++){const v=-g+(i+.5)*2*g/n;b.flat(-l+.004,l-.004,v-.003,v+.003,.0032,A)}
}
// 白いコンクリートの細い縁
function kerb(b,o){const l=o.l/2,w=o.w/2,n=Math.max(1,Math.round(o.l));for(let i=0;i<n;i++)b.flat(-l+i*o.l/n+.002,-l+(i+1)*o.l/n-.002,-w,w,.0024,0x9b9a98)}
// コンクリートの四角いふた。縁の隙間と、短い手掛けの溝が3つ
function slab(b,o){
  const l=o.l/2,w=o.w/2;b.flat(-l,l,-w,w,.0018,slot);b.flat(-l+.006,l-.006,-w+.006,w-.006,.0028,0x858481)
  for(const [u,v]of[[-.3,0],[.3,0],[0,-.33]])b.flat(u-.03,u+.03,v-.012,v+.012,.0034,0x3f3b37)
}
// 続いた細い溝（床の見切りの溝）。黒い隙間の両側に細い縁。
const seam=(b,o)=>{const l=o.l/2,w=(o.w||.05)/2;b.flat(-l,l,-w,w,.0024,slot);b.flat(-l,l,-w,-w+.007,.003,iron);b.flat(-l,l,w-.007,w,.003,iron)}
// コンクリートの道を区切る目地。幅8mmほどの浅い溝で、中は影になる。
const joint=(b,o)=>{const l=o.l/2;b.flat(-l,l,-.004,.004,.0022,0x3f3b37)}
// 格子の蓋。細い主の桟が並び、直交する太めの桟が数本。collar=周りのコンクリートの幅
function grate(b,o){
  const a=(o.s||.55)/2,d=(o.d||o.s||.55)/2,c=o.collar||0,f=o.frame||.014,face=lip
  if(c){
    const e=.03,A=a+c,D=d+c
    b.poly([[-A+e,-D],[A-e,-D],[A,-D+e],[A,D-e],[A-e,D],[-A+e,D],[-A,D-e],[-A,-D+e]],.0014,0x7e7d7a)
  }
  if(o.pale)rim(b,a+o.pale,d+o.pale,o.pale,0x9b9a98,0x7e7d7a)   // 白いコンクリートの縁（公式VR 964番）
  // 角を45度ずらした、ひとまわり大きいコンクリートの受け
  if(o.diamond)b.poly([[-o.diamond,-.16],[-.16,-o.diamond],[.16,-o.diamond],[o.diamond,-.16],[o.diamond,.16],[.16,o.diamond],[-.16,o.diamond],[-o.diamond,.16]],.0014,0x7e7d7a)
  b.flat(-a,a,-d,d,.0018,slot)
  b.flat(-a,a,-d,-d+f,.0032,face);b.flat(-a,a,d-f,d,.0032,face);b.flat(-a,-a+f,-d+f,d-f,.0032,face);b.flat(a-f,a,-d+f,d-f,.0032,face)
  const n=Math.round((2*a-2*f)/(o.pitch||.0145)),t=(2*a-2*f)/n
  for(let i=1;i<n;i++)b.flat(-a+f+i*t-(o.slat||.0036),-a+f+i*t+(o.slat||.0036),-d+f,d-f,.0028,face,.94)
  const m=Math.max(2,Math.round(2*d/(o.cross||.1)))
  for(let i=1;i<m;i++){const v=-d+i*2*d/m;b.flat(-a+f,a-f,v-(o.bar||.004),v+(o.bar||.004),.0034,face)}
}
// 黒い平らな板の蓋。表面の模様は写真で読めない。
function sheet(b,o){const a=o.s/2,d=o.d/2,e=o.rim||.004;b.flat(-a,a,-d,d,.0018,slot);b.flat(-a+e,a-e,-d+e,d-e,.003,o.face||(o.rim?lip:iron))
  if(o.pale)rim(b,a-.004,d-.004,e-.006,0x9b9a98,0x7e7d7a)   // 白いコンクリートの細い縁（公式VR 69番と228番）
}
// 舗装と同じ面のふたを、白いコンクリートの細い縁が囲む（公式VR 12番と292番）。中は舗装のまま
function edge(b,o){const a=o.s/2;rim(b,a,a,o.w,0x9b9a98,0x7e7d7a)}
// 溝が片側の縁に沿う、曲がり角の化粧蓋
function corner(b,o){
  const a=(o.s||.68)/2,d=(o.d||o.s||.68)/2,w=o.w||.026,h=.04
  rim(b,a,d,w,lip,slot)
  if(!o.single){b.flat(-.012,-.002,-d+2*h,d-w,.003,iron);b.flat(.002,.012,-d+2*h,d-w,.003,iron);b.flat(-.002,.002,-d+2*h,d-w,.0036,slot)}
  b.flat(-a,a,-d,-d+2*h,.0034,iron)
  for(const i of [0,1,2,3,4])b.flat(-a+.006,a-.006,-d+.008+i*.0138,-d+.017+i*.0138,.0038,i&1?rib:slot)
}
// 中央に短い溝が1本ある小さな化粧蓋
function mini(b,o){
  const a=(o.s||.43)/2;rim(b,a,a,.012,rib,slot);groove(b,-a+.02,a-.02,.042)
  for(const i of [-1,1])for(const k of [-1,1])b.flat(i*(a-.02)-.012,i*(a-.02)+.012,k*(a-.02)-.012,k*(a-.02)+.012,.0036,rib)
}
// 植え床の縁の水抜き。白い砂利の中に置いた、黒い樹脂の格子（344-1、368-0、420-1、342-0で確認）。
function cap(b,o){
  const a=(o.s||.17)/2,n=6,p=2*a/n;b.flat(-a,a,-a,a,.004,0x08090a)
  for(let i=0;i<=n;i++){const u=-a+i*p,e=i&&i<n?.0042:.006;b.flat(u-e,u+e,-a,a,.014,0x1c1d1c);b.flat(-a,a,u-e,u+e,.011,0x232424)}
}
// 升目模様のコンクリートの側溝の蓋。1枚50cm、幅43cm。p=手前の継ぎ目をまたぐめっきの鋼板（20×8cm）。公式VR 222番の足元
function waffle(b,o){
  const l=.25,w=.215,c=0x7e7d7a;b.flat(-l,l,-w,w,.0016,slot);b.flat(-l+.002,l-.002,-w,w,.0026,c)
  for(let i=0;i<=10;i++){const u=-l+.017+i*.0466;b.flat(u-.005,u+.005,-.145,.145,.0031,c,.72)}
  for(let i=0;i<=6;i++){const v=-.145+i*.0483;b.flat(-l+.012,l-.012,v-.005,v+.005,.0032,c,.72)}
  if(o.p){b.flat(-l-.041,-l+.041,-.101,.101,.0036,slot);b.flat(-l-.039,-l+.039,-.099,.099,.0042,plated,.72)
    for(const u of [-.02,.02])for(const v of [-.066,-.022,.022,.066])b.flat(-l+u-.008,-l+u+.008,v-.003,v+.003,.0046,plated,.9)}
}
// しま模様の鋼板の蓋。四隅に持ち上げる穴。
function steel(b,o){
  const a=o.s/2,d=(o.d||o.s)/2;b.flat(-a,a,-d,d,.0018,slot);b.flat(-a+.005,a-.005,-d+.005,d-.005,.0028,o.zn?plated:lip,o.zn?.72:1)
  for(let j=0;j*.042<2*d-.06;j++)for(let i=0;i*.042<2*a-.06;i++){
    const u=-a+.03+i*.042,v=-d+.03+j*.042,k=(i+j)&1?1:-1,c=.0095
    if(Math.abs(u)>a-.09&&Math.abs(v)>d-.09)continue
    b.poly([[u-c-.0025,v-k*c+k*.0025],[u-c+.0025,v-k*c-k*.0025],[u+c+.0025,v+k*c-k*.0025],[u+c-.0025,v+k*c+k*.0025]],.0034,o.zn?plated:0x4a4b49,o.zn?.86:1)
  }
  const q=o.zn?.085:.05;for(const i of [-1,1])for(const k of [-1,1])b.flat(i*(a-q)-.018,i*(a-q)+.018,k*(d-q)-.018,k*(d-q)+.018,.0036,slot)
}
// 鋳鉄の四角い蓋。外枠、四隅のボルト、内側の段、持ち上げ金具の穴。
function plate(b,o){
  const a=o.s/2,d=o.d/2,c=o.collar||0
  if(c)b.flat(-a-c,a+c,-d-c,d+c,.0012,0x7e7d7a)
  b.flat(-a,a,-d,d,.0018,0x111214);b.flat(-a+.012,a-.012,-d+.012,d-.012,.0032,0x282827)
  for(const [m,h,c]of[[.1,.0036,0x161618],[.108,.004,0x282827]])if(a>m&&d>m)b.flat(-a+m,a-m,-d+m,d-m,h,c)
  for(const i of [-1,1])for(const k of [-1,1])b.flat(i*(a-.045)-.011,i*(a-.045)+.011,k*(d-.045)-.011,k*(d-.045)+.011,.0044,slot)
  for(const i of [-1,0,1])b.flat(i*(a-.05)-(i?.004:.03),i*(a-.05)+(i?.004:.03),-(i?.03:.004),i?.03:.004,.0046,0x9ea09a)
}
// 丸い蓋。遠くは円盤と縁だけ、近くは bumps の細かい模様を上に重ねる。
// 色: 鋳鉄は、違うカメラ（歩行動画 m1eemoXK1sg の157秒ほか、360度動画 lytqDVEEk0o、大阪市の空中写真、公式VR）で合った、色みの無い暗い鉄の1色にそろえる。
const round={
  ring:{r:.32,body:0x1e1e1e,rim:0x272827,collar:.1},
  hex:{r:.305,body:0x1f1f1f,rim:0x272827,collar:0},
  rain:{r:.305,body:0x1f1f1f,rim:0x272827,collar:0},   // 蜂の巣の蓋で、帯の字が「雨水」と読めた物
  fine:{r:.37,body:0x1f1f1f,rim:0x272827,collar:0},
  small:{r:.14,body:0x1f1f1f,rim:0x272827,collar:0},
  brick:{r:.14,body:0x1f1f1f,rim:0x272827,collar:0,edge:.02},   // 森の道の小さい蓋。れんが積みの同心円（公式VR 386番と384番）
  tread:{r:.14,body:0x1f1f1f,rim:0x272827,collar:0,edge:.02},   // 同じ大きさで、突起が2周と中央の丸い紋（公式VR 386番と357番）
  orange:{r:.255,body:0xc0794a,rim:0x424241,collar:0,edge:.022},
  white:{r:.112,body:0x9b9a98,rim:0x868583,collar:0,edge:.006},   // 白い小さい蓋（公式VRとTOTOの納入事例の写真でどちらも白い）
  pale:{r:.29,body:0x1f1f1f,rim:0x272827,collar:0,edge:.07},
  dot:{r:.3,body:0x1f1f1f,rim:0x272827,collar:0},
  vent:{r:.15,body:0x1f1f1f,rim:0x272827,collar:0},
  blank:{r:.14,body:0x1f1f1f,rim:0x272827,collar:0},
  blue:{r:.125,body:0x1f1f1f,rim:0x272827,collar:0,edge:.03},
  sand:{r:.31,body:0x1f1f1f,rim:0x272827,collar:0},
  flush:{r:.27,body:0x1f1f1f,rim:0x272827,collar:0},
  plain:{r:.28,body:0x858481,rim:0x6f6e6b,collar:0},   // コンクリートの丸いふた。周りの敷石より少し明るい（公式VR 158番と159番）
  weave:{r:.32,body:0x1e1e1e,rim:0x272827,collar:.1},   // 短い角のくぼみが並ぶ蓋（公式VR 669番）
  net:{r:.1,body:0x1f1f1f,rim:0x272827,collar:0,edge:.02},   // つまみ付きの小さい蓋。碁盤の目のくぼみと、開閉の穴1つ（公式VR 468・471・478番）
  stripe:{r:.305,body:0x1f1f1f,rim:0x272827,collar:0},   // 平行な筋の蓋。中央に平らな円（公式VR 460・503・504番）
  twin:{r:.25,body:0x1f1f1f,rim:0x272827,collar:0},   // 二重の蓋。外の輪と内のふたに細かい粒（公式VR 462・503番）
  // 大屋根の下の蓋。向きは札の並ぶ方向（公式VRの真上図。札の字は無地）
  tele:{r:.325,body:0x272827,rim:0x1b1c1b,collar:0,edge:.02},   // 通信の蓋。輪で囲んだ丸い紋と、直径の上の六角の札2枚（707・539・668番ほか）
  weft:{r:.32,body:0x272827,rim:0x323332,collar:0,edge:.022},   // 細かい升目の蓋。中央に小さい四角（705番）
  trio:{r:.32,body:0x272827,rim:0x323332,collar:0,edge:.022},   // 同じ升目で、直径の上に札が3枚（519・586・598番ほか）
  quad:{r:.33,body:0x272827,rim:0x323332,collar:0,edge:.022},   // 同じ升目で、長い札2枚と短い札2枚が向かい合う（544・588・465番ほか）
  bars:{r:.26,body:0x101113,rim:0x272827,collar:.04}
}
const arc=(b,r0,r1,t0,t1,h,hex,k,n=1)=>{
  for(let i=0;i<n;i++){
    const p=t0+(t1-t0)*i/n,q=t0+(t1-t0)*(i+1)/n
    b.poly([[r1*Math.cos(p),r1*Math.sin(p)],[r1*Math.cos(q),r1*Math.sin(q)],[r0*Math.cos(q),r0*Math.sin(q)],[r0*Math.cos(p),r0*Math.sin(p)]].slice(0,r0?4:3),h,hex,k)
  }
}
const TAU=Math.PI*2
const spot=(b,u,v,r,h,hex,n=6,k)=>b.poly(Array.from({length:n},(_,i)=>[u+r*Math.cos(i*TAU/n),v+r*Math.sin(i*TAU/n)]),h,hex,k)
// 158-0の蓋の周りだけ、敷石を割って打ち直したコンクリートが不揃いに広がる。
const PATCH=[[-0.385,-0.438],[-0.263,-0.494],[0.018,-0.56],[0.21,-0.536],[0.368,-0.413],[0.525,-0.256],[0.483,0.06],[0.385,0.445],[0.105,0.515],[-0.158,0.672],[-0.263,0.602],[-0.385,0.445],[-0.455,0.182],[-0.508,0.06],[-0.455,-0.291]]
function disc(b,o,q){
  if(o.patch)for(let i=0;i<PATCH.length;i++)b.poly([[0,0],PATCH[i],PATCH[(i+1)%PATCH.length]],.0012,0x817f7e,.97+.05*(i%3))
  const r=o.r||q.r,c=o.collar??q.collar
  if(c)arc(b,r-.002,r+c,0,TAU,.0012,0x817f7e,1,32)
  b.dark(o.dark||1);spot(b,0,0,r,.002,0x101113,32);spot(b,0,0,r-.004,.0024,q.rim,32);spot(b,0,0,r-(q.edge||Math.min(.03,r*.16)),.0027,q.body,32);b.dark(1)
  if(o.ear)b.flat(r-.006,r+.02,-.012,.012,.0024,q.rim)   // 蝶番のつまみ。向きは u
}
// 四隅の座標の枠。札の縁どり
const frame=(b,u,v,l,w,e,h,hex)=>{b.flat(u-l,u+l,v-w,v-w+e,h,hex);b.flat(u-l,u+l,v+w-e,v+w,h,hex);b.flat(u-l,u-l+e,v-w,v+w,h,hex);b.flat(u+l-e,u+l,v-w,v+w,h,hex)}
// 升目のくぼみ（間隔は519番の真上図の周期 23.7mm×34.9mm）。札 tags=[中心u,中心v,半分の長さ,半分の幅] の所は平ら
function weft(b,tags){
  const P=.0237,V=.0349
  for(let i=-12;i<=12;i++)for(let j=-8;j<=8;j++){
    const u=i*P,v=j*V;if(Math.hypot(u,v)>.279||tags.some(t=>Math.abs(u-t[0])<t[2]+.008&&Math.abs(v-t[1])<t[3]+.011))continue
    b.poly([[u-.0085,v-.0125],[u+.0035,v-.0125],[u+.0085,v+.0095],[u-.0035,v+.0095]],.0034,0x111213);b.poly([[u-.0035,v+.0095],[u+.0085,v+.0095],[u+.009,v+.0125],[u-.003,v+.0125]],.0036,0x343534)
  }
  for(const [u,v,l,w]of tags){b.flat(u-l,u+l,v-w,v+w,.0034,0x333433);frame(b,u,v,l,w,.0035,.0038,0x101112)}
  // 縁の内側に向かい合う細長い枠2つ
  for(const m of [1,-1])if(tags.length===3)frame(b,0,m*.272,.077,.013,.003,.0037,0x101112)
}
const bumps={
  tele(b){
    const deep=0x101112,line=0x191a1a,P=.041,Q=.0449,tag=(u,v)=>Math.hypot(u,v)<.088||(Math.abs(v)<.032&&Math.abs(Math.abs(u)-.203)<.05)
    arc(b,.303,.3065,0,TAU,.0034,deep,1,36)
    for(let j=-7;j<=7;j++)for(let i=-8;i<=8;i++){
      const v=j*P,u=(i+(j&1)*.5)*Q,ok=(u,v)=>Math.hypot(u,v)<.288&&!tag(u,v)
      if(!ok(u,v))continue
      b.flat(u-.0055,u+.0055,v-.003,v+.003,.0036,deep);b.flat(u-.0015,u+.0015,v-.0065,v+.0065,.0036,deep)
      if(ok(u+Q,v))b.flat(u,u+Q,v-.0011,v+.0011,.0034,line)
      for(const m of [1,-1])if(ok(u+m*Q/2,v+P))b.poly([[u-.0011,v],[u+.0011,v],[u+m*Q/2+.0011,v+P],[u+m*Q/2-.0011,v+P]],.0034,line,1.12)
    }
    arc(b,.074,.081,0,TAU,.0036,deep,1,28);spot(b,0,0,.0735,.0036,0x232424,24)
    for(const m of [1,-1]){
      const h=(l,w)=>[[m*.203-l,0],[m*.203-l*.6,-w],[m*.203+l*.6,-w],[m*.203+l,0],[m*.203+l*.6,w],[m*.203-l*.6,w]]
      b.poly(h(.043,.026),.0036,deep);b.poly(h(.037,.021),.004,0x222323)
    }
    // 縁の内側の長い弧と、向かいの短い枠
    arc(b,.27,.274,-TAU/4-.62,-TAU/4+.62,.0036,deep,1,12);for(const t of [-.62,.62]){const a=-TAU/4+t;arc(b,.27,.303,a-.006,a+.006,.0036,deep)}
    arc(b,.273,.277,TAU/4-.2,TAU/4+.2,.0036,deep,1,5);for(const t of [-.2,.2]){const a=TAU/4+t;arc(b,.273,.303,a-.006,a+.006,.0036,deep)}
  },
  weft:b=>weft(b,[[0,0,.027,.027]]),
  trio:b=>weft(b,[[0,0,.102,.034],[.215,0,.037,.022],[-.215,0,.037,.022]]),
  quad:b=>weft(b,[[0,.184,.1,.033],[0,-.184,.1,.033],[.232,0,.042,.026],[-.232,0,.042,.026]]),
  // 同心の8段。段ごとに放射の溝で区切った長い突起が並ぶ。
  ring(b,q){
    const dark=q.body===0x1e1e1e,light=dark?0x373837:0x666763,dull=dark?0x222324:0x4e504d,glint=dark?0x6b6c68:0x8e908a
    for(let i=0;i<8;i++){
      const r0=.045+i*.0305,n=[6,12,12,24,24,24,24,24][i]
      for(let j=0;j<n;j++){
        const g=.0045/r0,a=j*TAU/n+g,e=(j+1)*TAU/n-g
        arc(b,r0,r0+.0215,a,e,.0034,dull,1,i<2?2:1);arc(b,r0+.0125,r0+.0185,a+g,e-g,.0038,glint,1,i<2?2:1)
      }
    }
    arc(b,.012,.034,0,TAU,.0034,light,1,12);spot(b,0,0,.007,.0036,light,6)
    for(let i=0;i<6;i++){const t=i*TAU/6+.3;spot(b,.222*Math.cos(t),.222*Math.sin(t),.006,.0042,slot)}
  },
  // 六角のくぼみ。向き（u）は、扇形の札と白い切り欠きの方向。寸法は公式VRの足元の写真（686・700・459・157番）から読んだ。
  hex(b,q){
    const p=.0365,deep=q.deep||0x101112,F=.65,holes=[[.8,.225],[1.57,.212],[2.32,.225]].flatMap(([t,r])=>[[t,r],[-t,r]]).map(([t,r])=>[r*.96*Math.cos(t),r*.96*Math.sin(t)])
    spot(b,0,0,.266,.0032,q.rim,32,.96)
    for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){
      const u=(i+(j&1)*.5)*p,v=j*p*.866,r=Math.hypot(u,v),t=Math.atan2(v,u)
      if(r<.092||r>.25||(r<.193&&r>.092&&Math.abs(t)<F+.08)||holes.some(h=>Math.hypot(u-h[0],v-h[1])<.019))continue
      spot(b,u,v,.0156,.0036,deep,6);spot(b,u+.0015,v+.0015,.0122,.0038,q.body,6,.9)
    }
    arc(b,.079,.081,0,TAU,.0036,deep,1,24);arc(b,.0635,.0652,0,TAU,.0036,deep,1,24)
    arc(b,.102,.181,-F,F,.0036,deep,1,8);arc(b,.1055,.1775,-F+.03,F-.03,.004,q.body,1,8)
    for(const [u,v]of holes){spot(b,u,v,.0125,.0042,q.rim,8);spot(b,u,v,.0088,.0045,slot,8)}
    b.flat(.258,.302,-.008,.008,.004,0x101112);b.flat(.262,.3,-.0055,.0055,.0043,0x6b6c68)   // 白く光る切り欠き
    for(const t of [2.094,-2.094])spot(b,.285*Math.cos(t),.285*Math.sin(t),.0095,.004,slot,8)
  },
  // 鉤形のくぼみが互い違いにかみ合う大きな蓋（304-2、158-0、182-2 を元の細かさで見た形）
  fine(b,q){
    const deep=0x101112,edge=0x3f403e,P=.054,V=.0305
    spot(b,0,0,.334,.0031,0x242524,40)
    for(let i=-7;i<=6;i++)for(let j=-11;j<=11;j++)for(const g of [0,1]){
      const m=g?-1:1,u=i*P+P/2+m*-.0125,v=j*V+(g?.5:0)*V+(i&1)*.006,r=Math.hypot(u,v)
      if(r>.316||r<.087||Math.hypot(u-.3,v+.02)<.045)continue
      const x=(p,q)=>[Math.min(u+m*p,u+m*q),Math.max(u+m*p,u+m*q)],[c,d]=x(-.0105,.0095),[e,f]=x(.0095,.0185)
      b.flat(c,d,v-.0095,v+.0095,.0035,deep);b.flat(e,f,m>0?v-.0095:v+.001,m>0?v-.001:v+.0095,.0035,deep)
      b.flat(c,d,v-.0095,v-.0072,.0037,edge)
    }
    arc(b,.052,.059,0,TAU,.0036,edge,1,28);spot(b,0,0,.05,.0036,0x2a2b2a,20)
    spot(b,.302,-.02,.031,.0036,deep,16);spot(b,.306,-.02,.011,.004,0xb5b7af,8)
    for(const [r,t]of[[.285,.12],[.28,1.95],[.285,3.1],[.18,1.0],[.185,4.1],[.283,5.05]])spot(b,r*Math.cos(t),r*Math.sin(t),.0085,.0042,slot,8)
    for(const t of [-1.6,.9,2.75])spot(b,.356*Math.cos(t),.356*Math.sin(t),.0095,.0038,slot,8)
  },
  // 小さな蓋。3本の帯に短い溝が並ぶ
  small(b,q){
    for(let j=-5;j<=5;j++)for(let i=-3;i<=3;i++){
      const v=j*.0205,u=i*.032+(Math.abs(i)>1?Math.sign(i)*.006:0)
      if(Math.hypot(u,v)>.105)continue
      b.flat(u-.0115,u+.0115,v-.0055,v+.0055,.0034,0x08090a)
    }
  },
  net(b,q){
    arc(b,.074,.077,0,TAU,.0032,slot,1,20)
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const u=i*.0255,v=j*.0255;if(Math.hypot(u,v)<.058)b.flat(u-.0095,u+.0095,v-.0095,v+.0095,.0034,0x08090a)}
    spot(b,-.052,0,.0085,.0038,slot,8)
  },
  stripe(b,q){
    for(let i=-7;i<=7;i++){
      const v=i*.034,h=Math.sqrt(.258**2-v*v),e=Math.abs(v)<.07?Math.sqrt(.0735**2-v*v):0
      if(e){b.flat(-h,-e,v-.008,v+.008,.0034,0x08090a);b.flat(e,h,v-.008,v+.008,.0034,0x08090a)}else b.flat(-h,h,v-.008,v+.008,.0034,0x08090a)
    }
    for(const t of [.35,2.55,4.6])spot(b,.282*Math.cos(t),.282*Math.sin(t),.009,.0036,slot,6)
  },
  // 内のふたの帯の文字は、読み取りを確かめるまで地だけにする
  twin(b,q){
    for(const [r,n]of[[.172,36],[.194,40],[.216,44]])for(let i=0;i<n;i++)spot(b,r*Math.cos(i*TAU/n),r*Math.sin(i*TAU/n),.0068,.0034,0x08090a,5)
    arc(b,.148,.155,0,TAU,.0034,slot,1,32)
    for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){const u=(i+(j&1)*.5)*.026,v=j*.0235;if(Math.hypot(u,v)<.136&&(Math.abs(v)>.045||Math.abs(u)>.105))spot(b,u,v,.0078,.0034,0x08090a,6)}
    b.flat(-.094,.094,-.036,.036,.0034,q.rim);b.flat(-.089,.089,-.031,.031,.0036,q.body)
    for(const t of [.9,2.9,5])spot(b,.234*Math.cos(t),.234*Math.sin(t),.0085,.0036,slot,6)
  },
  // 花びら8枚と、互い違いの平らな突起が3周。間の溝が黒い。
  brick(b,q){
    spot(b,0,0,.121,.0032,slot,32);spot(b,0,0,.011,.0036,0x373837,8)
    for(const [r0,r1,n,s]of[[.016,.032,8,0],[.0375,.0565,8,.5],[.062,.082,12,0],[.0875,.111,16,.5]])for(let j=0;j<n;j++){const g=.0022/r0,w=TAU/n,m=n>8?2:3;arc(b,r0,r1,(j+s)*w+g,(j+s+1)*w-g,.0036,0x373837,1,m)}
    for(const t of [2.2,2.42])spot(b,.099*Math.cos(t),.099*Math.sin(t),.007,.0042,slot,6)
  },
  // 外に16、内に12の突起。中央の紋は写真で読めないので、縁の輪だけを置く。開閉の穴が1つ。
  tread(b,q){
    arc(b,.1165,.12,0,TAU,.0032,slot,1,32)
    for(const [r0,r1,n,w]of[[.083,.108,16,.36],[.053,.071,12,.3]])for(let j=0;j<n;j++){const a=j*TAU/n,k=w*TAU/n;arc(b,r0-.002,r1+.002,a-k-.03,a+k+.03,.0033,slot,1,2);arc(b,r0,r1,a-k,a+k,.0036,0x373837,1,2)}
    arc(b,.039,.0415,0,TAU,.0036,0x373837,1,20);spot(b,.1*Math.cos(1.2),.1*Math.sin(1.2),.0095,.0042,slot,8)
  },
  // 同心の弧の長穴が3周
  vent(b,q){
    for(const [r,n,k]of[[.045,4,.1],[.075,6,.2],[.105,8,0]])for(let i=0;i<n;i++)arc(b,r,r+.012,(i+.12)*TAU/n+k,(i+.88)*TAU/n+k,.0034,0x060708,1,4)
  },
  // 橙に塗った蓋。滑り止めの粒と、開閉の穴2つ、両端の切り欠き。絵と文字は写真で読めないので描かない。
  orange(b,q){
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const u=(i+(j&1)*.5)*.036,v=j*.031;if(Math.hypot(u,v)>.218||(Math.abs(v)<.04&&Math.abs(u)>.075&&Math.abs(u)<.15))continue
      spot(b,u,v,.005,.0034,0x2c2c2b,5)
    }
    for(const i of [-1,1]){b.flat(i*.115-.013,i*.115+.013,-.034,.034,.0034,0x2c2c2b);b.flat(i*.115-.006,i*.115+.006,-.026,.026,.0038,0x6b6c68);spot(b,i*.238,0,.014,.004,slot,10)}
  },
  // 列ごとに半分ずらした短い角のくぼみ。中央の銘板の絵は読めないので地だけ。開閉の穴が2つ。
  weave(b,q){
    for(let j=-9;j<=9;j++)for(let i=-8;i<=8;i++){
      const u=(i+(j&1)*.5)*.038,v=j*.0305;if(Math.hypot(u,v)>.272||(Math.abs(u)<.05&&Math.abs(v)<.04)||Math.hypot(Math.abs(u)-.17,v)<.028)continue
      b.flat(u-.0125,u+.0125,v-.008,v+.008,.0034,0x0f1011);b.flat(u-.0125,u+.0125,v+.008,v+.0125,.0036,0x373837)
    }
    arc(b,.284,.288,0,TAU,.0034,0x0f1011,1,32);b.flat(-.043,.043,-.028,.028,.0036,0x2c2d2c)
    for(const i of [-1,1])spot(b,i*.17,0,.017,.0036,slot,10)
  },
  // 平行な桟の丸い格子の蓋（公式VR 872番と870番）。暗い溝が11本。
  bars(b,q){for(let i=-5;i<=6;i++){const u=(i-.5)*.0395,h=Math.sqrt(Math.max(0,.225**2-u*u));if(h>.03)b.flat(u-.0105,u+.0105,-h,h,.0034,0x868890)}},
  blank(b,q){spot(b,.088,0,.0085,.0034,slot,8)},
  flush(b,q){
    arc(b,.224,.231,0,TAU,.0034,q.rim,1,32)
    for(let i=0;i<4;i++){const t=i*TAU/4,c=Math.cos(t),s=Math.sin(t),e=i&1?.012:.022;b.poly([[.18*c-e*s,.18*s+e*c],[.18*c+e*s,.18*s-e*c],[.205*c+e*s,.205*s-e*c],[.205*c-e*s,.205*s+e*c]],.0034,q.rim)}
  }
}
// 中に敷石がそのまま続く丸い化粧蓋。金属の輪、縁の3つの留め具、中央の小さな銘板だけを置く。
function paved(b,o){
  const r=o.r||.348,m=o.metal||0x3d3d3c
  arc(b,r-.016,r,0,TAU,.003,m,1,40);arc(b,r-.019,r-.016,0,TAU,.0024,slot,1,40);arc(b,r,r+.003,0,TAU,.0024,slot,1,40)
  for(let i=0;i<(o.tabs?0:o.lugs||2);i++){const t=(o.lugs===4?[0,TAU/4,TAU/2,TAU*.75]:[0,Math.PI])[i],c=Math.cos(t)*(r-.036),d=Math.sin(t)*(r-.036);spot(b,c,d,.027,.0026,m,12);spot(b,c,d,.019,.0034,slot,10);spot(b,c,d,.009,.0038,m,6)}
  // 森の化粧蓋。輪の内側に、開閉の金具の座（四角）が向かい合わせに2つ。鍵付きの型は小さな丸が2つ加わる。
  if(o.tabs){
    for(const i of [-1,1]){b.flat(i*(r-.045)-.032,i*(r-.045)+.032,-.042,.042,.003,m);if(m===0x8b9092)spot(b,i*(r-.045),0,.011,.0036,0x5c6062,8);else b.flat(i*(r-.045)-.02,i*(r-.045)+.02,-.03,.03,.0036,slot)}   // 明るい輪の座は、面も明るい（391番と392番）
    if(o.tabs===4)for(const t of [1.01,-1.12]){spot(b,(r-.026)*Math.cos(t),(r-.026)*Math.sin(t),.019,.003,m,10);spot(b,(r-.026)*Math.cos(t),(r-.026)*Math.sin(t),.008,.0036,slot,6)}
  }
  if(o.plate!==0){const p=(u,v,h,c)=>o.along?b.flat(-v,v,-u,u,h,c):b.flat(-u,u,-v,v,h,c);p(.022,.04,.003,slot);p(.018,.036,.0034,0x363635);p(.012,.003,.0038,0x7a7b76)}   // along=金具の座と同じ向き（公式VR 67番）
}
// 細長い弁の蓋。鋳鉄の枠の中に、舗装と同じ色を詰めた長円のふた。
function valve(b,o){
  const a=(o.s||.3)/2,d=(o.d||.58)/2,oval=(r,k,h,hex)=>{const e=d*.36,p=[];for(let i=0;i<=10;i++){const t=i*Math.PI/10;p.push([r*Math.cos(t),e*k+r*Math.sin(t)])}for(let i=0;i<=10;i++){const t=Math.PI+i*Math.PI/10;p.push([r*Math.cos(t),-e*k+r*Math.sin(t)])}b.poly(p,h,hex)}
  b.flat(-a,a,-d,d,.002,0x181819);b.flat(-a+.008,a-.008,-d+.008,d-.008,.003,o.metal||0x3d3c3b)
  for(const i of [-1,1])b.flat(-.004,.004,i<0?-d+.01:d*.58,i<0?-d*.58:d-.01,.0034,slot)
  oval(a*.8,.72,.0034,slot);oval(a*.72,.72,.004,o.metal||0x575655);oval(a*.64,.72,.0044,o.dark?0x474645:0x9b9a96)
}
// 斜めの細い筋が並ぶ、小さい長方形の鋳鉄の蓋。筋は長手から約30度、間隔は約2.3cm（公式VR 529番と530番）。長手は v。
function ribbed(b,o){
  const a=(o.s||.17)/2,d=(o.d||.3)/2,p=a-.02,q=d-.02,k=1.74
  b.flat(-a,a,-d,d,.002,0x181819);b.flat(-a+.002,a-.002,-d+.002,d-.002,.0024,0x343534);b.flat(-p-.004,p+.004,-q-.004,q+.004,.0027,slot);b.flat(-p,p,-q,q,.003,0x1f1f1f)
  const edge=(u,w)=>{const v=(u-w)*k;return v>q?[w+q/k,q]:v<-q?[w-q/k,-q]:[u,v]}
  for(let i=-7;i<8;i++){
    const w=i*.0233,r=.0052,cut=[[-p,w-r],[p,w-r],[p,w+r],[-p,w+r]].map(([u,c])=>edge(u,c))
    if(Math.max(-p,w-q/k)+.006<Math.min(p,w+q/k))b.poly(cut.map(([u,v])=>[Math.max(-p,Math.min(p,u)),v]),.0034,0x4e504d)
  }
  b.flat(-.022,.022,-.011,.011,.0037,0x242524)
}
// 溝の端の四角い蓋。細い金属の線の中に舗装が続き、中央を溝が通る。長手は u。
function gate(b,o){
  const a=(o.s||.68)/2,d=(o.d||.57)/2;rim(b,a,d,.009,lip,slot);groove(b,-a+.01,a-.01,.062)
}
// 建物の前に続く、コンクリートの溝蓋の帯。1組ごとに細い鋼の枠の口があり、ふた2枚か、格子1枚とふた1枚が並ぶ（公式VR 928〜931番）。
// p=口の無い所。ふたの赤茶けた色は資料が1種類なので付けず、受けと同じコンクリートの色にする。
function ditch(b,o){
  const l=(o.l||1.98)/2,w=(o.w||.5)/2,con=0x7e7d7a
  b.flat(-l,l,-w,w,.0012,con);b.flat(l-.003,l,-w,w,.002,0x3a3a39)
  if(o.p)return
  b.flat(-.5,.5,-.205,.205,.0018,slot)
  for(const v of [-.2,.2])b.flat(-.5,.5,v-.005,v+.005,.0034,zinc)
  for(const u of [-.4975,.4975])b.flat(u-.0025,u+.0025,-.2,.2,.0034,zinc)
  if(o.g){
    b.flat(-.004,.004,-.195,.195,.0034,lip);b.flat(-.49,-.482,-.192,.192,.003,lip)
    for(let i=1;i<33;i++)b.flat(-.486+i*.0148-.0036,-.486+i*.0148+.0036,-.192,.192,.0028,lip,.94)
    for(const v of [-.19,-.095,0,.095,.19])b.flat(-.49,-.004,v-.004,v+.004,.0034,lip)
  }else b.flat(-.493,-.003,-.192,.192,.0026,con,o.b?1:.93)
  b.flat(.003,.493,-.192,.192,.0026,con,.93);b.flat(-.008,.012,-.03,.03,.0036,slot)
}
// 塗装の色は、6枚の写真（21、157、223、686、689、863）の舗装との明るさの比に合わせて一律に下げる。
const dim=c=>[16,8,0].reduce((q,k)=>q|Math.round((c>>k&255)*.82)<<k,0)
bumps.sand=bumps.hex
bumps.rain=(b,q)=>{bumps.hex(b,q);lidWord(b,'雨水',{mid:-.415,step:.64,r:.146,size:.043},[[.0012,.0012,.0043,0x101112],[0,0,.0046,0x474947]])}
const kinds={waffle,grating,kerb,slab,expo:(b,o)=>expoLid({...b,poly:(p,h,c)=>b.poly(p,h,dim(c))},o),hydrant:hydrantLid,paved,valve,ribbed,gate,cap,cross,corner,mini,tray,run,slit,seam,joint,edge,gutter,culvert,grate,plate,steel,sheet,ditch,wcMark:floorMark,
  // 床に貼ったテープの1本
  tape:(b,o)=>b.flat(-o.l/2,o.l/2,-o.w/2,o.w/2,0,o.hex||0xffffff)}
for(const k in round)kinds[k]=(b,o)=>disc(b,o,round[k])
const flatGround=()=>0
// 床と同じ、大屋根の下の照り返しと夜の明かりを足す。溝（ring-drain.js）と共用
export function underRoof(mat){
  // 大屋根の下と北の店先の床には、木架構や庇から戻る光が足してある（light.js の rimPower、underRing、northDining）。
  // 蓋だけがその光を受けず、実写より黒く沈んでいたので、同じ量を蓋にも足す（実写687・696・697番）。
  mat.fragmentShader=mat.fragmentShader.replace('vec3 result=base*(light*occ+key*direct);',`{float rr=length(P.xz),low=1.-smoothstep(.08,.3,abs(P.y)),day=(1.-after)*(1.-dusk);
    float roofed=low*smoothstep(304.,307.,rr)*(1.-smoothstep(340.,342.,rr));
    float along=340.4*P.x/max(rr,1.),north=P.z< -187.?low*smoothstep(-67.,-48.,along)*(1.-smoothstep(254.,275.,along))*smoothstep(329.,338.,rr)*(1.-smoothstep(349.,359.,rr)):0.;
    light+=roofed*mix(vec3(.316,.294,.297),vec3(.102,.073,.061),after)*(1.-ambientLight)*(1.-north*day);
    float side=.033+.69*max(.0,.657-light.r*occ);
    light+=vec3(1.,.823,.708)*roofed*(1.-after)*(1.-dusk*.7)*(1.-smoothstep(.09,.94,ambientLight))*(1.-direct)*side/max(.45,occ);
    light+=vec3(.775,.731,.71)*north*day*(1.-rain*.74)*(1.-.79*direct)*(.69+.31*ambientLight);}
  vec3 result=base*(light*occ+key*direct);`)
    // 夜は、木組みの照明が床と同じ範囲（半径348mまで）の蓋にも届く
    .replace('if(abs(r-322.48)<18.)fixtures=timberLight(P,n,view,base,r,kind);','if(abs(r-322.48)<26.)fixtures=timberLight(P,n,view,base,r,1);')
    // 東西のゲートの大屋根の灯りも、床（light.js の kind==1）と同じ範囲と量で蓋に足す。無いと夜だけ青黒く沈む（検査担当Tの指摘、東ゲート）
    .replace('else fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);','else{fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);if(eastRoof)fixtures+=gateGround(P,n,base,view,true);if(westRoof)fixtures+=gateGround(P,n,base,view,false);}')
    .replace('vec3 fixtures=vec3(0.);','bool eastRoof=P.x>423.&&P.z<31.,westRoof=P.z< -128.&&(P.x< -421.||P.x< -404.&&P.z> -321.&&P.z< -282.&&gateUV(P.xz,false).y<=121.64);vec3 fixtures=vec3(0.);')
}
export function groundLids(scene,light,ground,spots=lidSpots,name='地面の四角い蓋'){
  const group=new T.Group();group.name=name;scene.add(group)
  const mat=light.material(5,null,[1,1,1],true);mat.vertexColors=true
  // 鋳鉄と鋼は、真上から見ると暗く、斜めから見ると空を映して明るい（実写の88枚で、足元2m以内は舗装の約0.12倍、5m先は約0.5倍）。
  // 明るい色を塗って済ませず、見る角度で変える。舗装に近い明るい色の面には掛けない。
  mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`{float lum=dot(base,vec3(.3333)),hi=max(base.r,max(base.g,base.b)),iron=(1.-smoothstep(.10,.30,lum))*(1.-smoothstep(.45,.75,(hi-min(base.r,min(base.g,base.b)))/max(hi,.02)));   // 色の付いた塗装には掛けない
${String.fromCharCode(32).repeat(4)}
    vec3 lit=mix(light*occ+key*direct,vec3(.114,.146,.219)*(.3+.35*ambientLight),night);   // その場の明るさ。夜は床と同じ空の光だけにする（日中の光のまま残り、鉄が舗装の2.5倍に光っていた）。日陰では映り込みも弱くなる。照り返しを含む result からは求めない（黒い面ほど白く光ってしまう）
    // 大屋根の下では、鉄が映すのは空でなく、灯りの当たった木の天井
    if(night>0.&&P.y<1.){bool east=P.x>0.;if(east?(P.x>423.&&P.z<31.):(P.z< -128.&&P.x< -421.)){float d=length(max(vec2(0.),abs(gateUV(P.xz,east))-vec2(east?59.56:73.03,11.)));lit=mix(lit,incandescent*.3,night*peak(d*.143));}}
    result+=iron*base*light*occ*.75;   // 日陰の足元で、舗装の約0.12〜0.2倍（公式VRの真上図13枚は0.12〜0.47、3Dは0.06で黒過ぎた）
    result-=(1.-night)*iron*key*direct*min(1.13,spec*coat)*.8;   // ざらついた鋳鉄は、太陽を向いても白く飛ばない（公式VR 859番と876番）
    float far=smoothstep(9.,14.,distance(cameraPosition,P));   // 近くは出っ張りだけが光り、くぼみは黒い。遠くは平均した明るさ
    float pool=dot(lit,vec3(.3333));vec3 sky=mix(vec3(pool*.99),lit*.5,smoothstep(1.5,2.2,lit.b/max(lit.r,1e-4)));   // 夜の青い明かりの下では、鉄だけが白く浮かないようにする
    result+=iron*mix(mix(.16,1.1,smoothstep(.014,.034,lum)),mix(.35,1.,smoothstep(.005,.015,lum)),far)*sky*SHEEN*mix(.12,1.,smoothstep(.0044,.0072,lum))*min(.5,pow(1.-sat(dot(n,view)),2.));}   // 5mより先で増やさない。実写では9〜15m先も舗装の約0.2〜0.5倍のまま（公式VR 957・968番）
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`.replace('SHEEN','.36'))
  underRoof(mat)
  mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-12
  // 大きな地面の奥行きの誤差で、見る向きによって溝や蓋が床に沈むのを防ぐ。視線に沿って0.5〜1.7%手前へ出す（点字ブロックのT12と同じ方法。画面の位置は変わらない）。高い所から見るときは高さ2.5cm分までにして、上の物を透かさない。
  mat.vertexShader=mat.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*world;',
    `vec4 toEye=viewMatrix*world;toEye.xyz*=1.-min(.005+min(.0012*length(toEye.xyz),.012),.025/max(cameraPosition.y-world.y,.5));gl_Position=projectionMatrix*toEye;`)
  // 床と一緒の平らな面として扱う。奥行きを書くと、接地の影（post.js）が縁の段差を拾って、黒い点線と暗い溝になる。床の後に描く。
  mat.depthWrite=false
  // 48mの升ごとに1つの形へまとめ、近い升だけを描く。
  const cells=new Map(),near={},m4=new T.Matrix4()
  // 長い溝は、床の高さの差で途中が隠れないように2m以下に分けて敷く。
  const cut=spots.flatMap(s=>{const l=s[4]?.l;if(!/^(slit|gutter)$/.test(s[0])||!(l>2.4))return [s]
    const n=Math.ceil(l/2);return Array.from({length:n},(_,i)=>{const u=((i+.5)/n-.5)*l;return [s[0],s[1]+Math.cos(s[3])*u,s[2]+Math.sin(s[3])*u,s[3],{...s[4],l:l/n}]})})
  for(const [kind,x,z,t,o={}]of cut){
    const key=Math.floor(x/48)+','+Math.floor(z/48)
    if(!cells.has(key))cells.set(key,builder())
    const b=cells.get(key);b.at(x,z,t,o?.lift?(p,q)=>(ground(p,q)||0)+o.lift:ground);kinds[kind](b,kind==='slit'&&x<-450?{...o,wide:true}:o)
    if(bumps[kind]){const k=(o.r||round[kind].r)/round[kind].r;(near[kind]||=[]).push({x,z,m:b.frame(m4,k).clone()})}
  }
  const list=[...cells].map(([k,b])=>{const m=new T.Mesh(b.done(),mat);m.name=name+k;m.receiveShadow=false;m.renderOrder=1;group.add(m);return m})
  // 丸い蓋の細かい模様は、近くの数枚だけ。
  const fine=Object.keys(near).map(k=>{
    const b=builder();b.at(0,0,0,flatGround);bumps[k](b,round[k])
    const rows=near[k],cap=Math.min(24,rows.length),m=new T.InstancedMesh(b.done(),mat,cap);m.name='蓋の模様・'+k;m.renderOrder=2;m.count=0;m.visible=false;m.frustumCulled=false;group.add(m)
    return {m,rows,cap,state:''}
  })
  return p=>{
    for(const m of list){const s=m.geometry.boundingSphere;m.visible=Math.hypot(p.x-s.center.x,p.y-s.center.y,p.z-s.center.z)-s.radius<64}
    for(const e of fine){
      const on=[];if(p.y<30)e.rows.forEach((r,i)=>{if(on.length<e.cap&&(r.x-p.x)**2+(r.z-p.z)**2<196)on.push(i)})
      const key=on.join();if(key===e.state)continue
      e.state=key;on.forEach((i,k)=>e.m.setMatrixAt(k,e.rows[i].m));e.m.count=on.length;e.m.visible=on.length>0;e.m.instanceMatrix.needsUpdate=true
    }
  }
}
