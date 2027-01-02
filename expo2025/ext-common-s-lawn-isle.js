// 低い芝を盛った小島2つ（コモンズBの前、オーストリア館の向かい）と、静けさの森の自然石の低い壁（S46）。
// 小島の根拠: 公式VR 64・69（コモンズBの前）と 12。どちらも低い芝の築山に株立ちの木が1〜3本で、丈のある草は所々にだけ立つ。大阪市の2025年の空中写真でも、12番は丸い樹冠が1つ。
// 木の位置は測量の幹（grove.json）のうち、写真の方位と合う物だけを残した。輪郭は会場の植え床のデータ（0.2m升）から機械的に拾った。
// 石の壁の根拠: 公式VR 344。立ち位置 (25.18,-65.88) は、写真を真上へ直した図を植え床の形に重ねて解いた。石1つずつの形と並びは近似。
// 色は新しく決めていない。芝・低木・草・玉石・木は会場共通の手本、石は同じ森の池の石積み（pond.js）の値。
import * as T from './lib/three.module.min.js'
import {pebbleEdge} from './ext-f-pebbles.js'
import {plant,commonTree} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
const N=40
export const isles=[[[-124.58,-118.62],[-123.89,-118.72],[-123.18,-118.72],[-122.45,-118.68],[-121.84,-118.26],[-121.44,-117.67],[-121.03,-117.12],[-120.56,-116.63],[-120.07,-116.15],[-119.49,-115.78],[-118.92,-115.38],[-118.4,-114.85],[-118.16,-114.14],[-118.65,-113.55],[-119.38,-113.43],[-120.06,-113.29],[-120.76,-113.28],[-121.43,-113.21],[-122.08,-112.96],[-122.79,-112.88],[-123.49,-112.88],[-124.19,-112.88],[-124.91,-112.92],[-125.55,-113.3],[-125.9,-113.96],[-125.88,-114.66],[-126.12,-115.25],[-126.53,-115.81],[-126.84,-116.47],[-126.87,-117.21],[-126.54,-117.88],[-125.96,-118.34],[-125.26,-118.47]],
 [[121.48,112.8],[122.2,112.68],[122.91,112.68],[123.62,112.8],[124.23,113.17],[124.83,113.53],[125.37,114],[125.53,114.65],[126.09,114.79],[126.79,115],[127.08,115.72],[126.7,116.36],[126.2,116.87],[125.65,117.31],[125.05,117.69],[124.39,117.9],[123.77,118.22],[123.03,118.28],[122.36,117.97],[121.85,117.44],[121.68,116.74],[121.56,116.09],[121.23,115.49],[121.07,114.8],[120.91,114.11],[121,113.38]]]
export const within=(L,x,z)=>{let k=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,d]=L[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
// X, Z, 高さ, 幹の数, 梢の開き, 幹1本ごとの枝の張り, 足元の広がり
export const trees=[[-125.25,-117.77,6.45,3,.95,1,.2],[-123.14,-116.58,7.8,4,1.15,1.1,.24],[-122.53,-114.39,6.3,2,.5,.8,.1],[123.07,116.3,7.5,5,1.45,1.4,.28]]
// 株立ち。会場共通の広葉樹の手本を根元で寄せ、外へ開かせて1株にする。
export function stool(x,z,h,count,open,spread,foot){
  const parent=[],xyz=[],r=[],light=[]
  for(let i=0;i<count;i++){
    const a=i*2.39996+x,q=foot*Math.sqrt((i+.5)/count),tall=h*(i?.80+.17*Math.abs(Math.sin(i*2.7+z)):1),t=commonTree(x+i*3.7,z-i*2.3,tall,spread,h*.0125),from=parent.length,out=open*(i?.75+.4*Math.abs(Math.sin(i*1.9+x)):.25)
    for(let k=0;k<t.n;k++){
      const y=t.xyz[3*k+1],e=out*Math.max(0,y/tall)**1.15
      parent.push(t.parent[k]<0?-1:t.parent[k]+from);xyz.push(t.xyz[3*k]+Math.cos(a)*(q+e),y,t.xyz[3*k+2]+Math.sin(a)*(q+e));r.push(t.r[k]);light.push(t.light?t.light[k]:0)
    }
  }
  return {n:parent.length,parent:Int16Array.from(parent),xyz:Float32Array.from(xyz),r:Float32Array.from(r),light:light.some(v=>v)?Float32Array.from(light):null,id:Math.round(Math.abs(x)*100)}
}
// 一覧の木のうち消す物。小島の中の木（上の株立ちに替える）と、109番の写真で設備の箱の前に無い1本。
export const cleared=(x,z)=>Math.abs(x)<130&&isles.some(L=>within(L,x,z))||x===488.03&&z===-133.718
export function isleTrees(scene,ground){
  for(const [i,[x,z,...form]] of trees.entries()){
    let tree
    plant(scene,{x,y:ground(x,z)-.03,z,name:'小島の株立ち '+(i+1),seed:771000+i,tree:()=>tree??=stool(x,z,...form),trim:null,dry:.12,warm:.15})
  }
}
// 石の壁の足元の線 [X, Z, 高さ]。道の側から見て左から右。最後の約2mは大きな四角い石が1段。
export const wall=[[28.55,-70.45,.62],[29.25,-71.05,.70],[30.2,-71.75,.76],[31.05,-72.2,.76],[31.8,-72.42,.74],[32.7,-72.4,.72],[33.5,-72.2,.62],[34.25,-71.98,.46],[35.2,-71.45,.42]]
export const wallLength=(()=>{let s=0;return wall.map(([x,z],i)=>s+=i?Math.hypot(x-wall[i-1][0],z-wall[i-1][1]):0)})()
// 線の上の点 [x, z, 高さ, 進む向きx, z]。土の側は (z, -x) の向き。
export function along(s){
  let i=1;while(i<wall.length-1&&s>wallLength[i])i++
  const [a,b]=[wall[i-1],wall[i]],l=wallLength[i]-wallLength[i-1],t=Math.max(0,Math.min(1,(s-wallLength[i-1])/l))
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]
}
// 線までの距離（土の側が正）と、線に沿った長さ
export function behind(x,z){
  let best=[99,0]
  for(let i=1;i<wall.length;i++){
    const [a,b]=wall[i-1],u=wall[i][0]-a,v=wall[i][1]-b,q=u*u+v*v,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/q)),e=x-a-u*t,f=z-b-v*t,d=Math.hypot(e,f)
    if(d<Math.abs(best[0]))best=[(e*v-f*u)>=0?d:-d,wallLength[i-1]+t*Math.sqrt(q)]
  }
  return best
}
// 植え床の升。小島は低い芝にし、石の壁の裏は壁の高さまで土を盛って道の側の株を外す。
export function lowIsles(cells){
  for(const t of cells.values()){
    const hit=isles.filter(L=>L.some(([x,z])=>x>t.x-1&&x<t.x+9&&z>t.z-1&&z<t.z+9)),stone=t.x+8>27&&t.x<37&&t.z+8>-75&&t.z<-69
    if(t.shadowOnly||!hit.length&&!stone)continue
    const inner=t.interior??=new Uint8Array(N*N)
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i
      if(t.data[k]&&hit.some(L=>within(L,x,z))){
        const g=(Math.imul(Math.round(x*5),73856093)^Math.imul(Math.round(z*5),19349663))>>>0,f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
        if(t.grass)t.grass[i]=0
        t.data[k]=60<<2|3;t.data[k+1]=Math.round(9+9*f*(.55+.45*(g%97)/96));t.data[k+3]=20
        if(inner[i]!==2)inner[i]=1
      }else if(stone){
        const [d,s]=behind(x,z)
        if(d<-.7||d>1.9||s<=.02||s>=wallLength.at(-1)-.02)continue
        // 壁の手前と、壁の石の中には生やさない。
        if(d<.34){inner[i]=2;if(d<.12)t.data[k+2]=0;if(d<.12)continue}
        const h=100*along(s)[2]-12,fade=Math.max(0,Math.min(1,(1.9-d)/1.1))*Math.min(1,.15+Math.min(s,wallLength.at(-1)-s)/.9)
        if(!t.data[k]){t.data[k]=168;t.data[k+1]=45;t.data[k+3]=20}
        t.data[k+2]=Math.max(t.data[k+2],Math.round(h*fade))
        if(d>=.34)inner[i]=1
      }
    }
    if(t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!hit.some(L=>within(L,t.bank[i],t.bank[i+2]))&&!(stone&&Math.abs(behind(t.bank[i],t.bank[i+2])[0])<.34))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
// 丈のある株。[X, Z, 半径, 丈, 株の数, 種類]。位置は写真の方位と、植え床のデータで丈のある所。
export const clusters=[
 [-126.35,-116.95,.42,1.0,9,'grass'],[-125.55,-116.35,.3,.8,5,'grass'],[-124.45,-115.8,.55,1.2,9,'shrub'],[-124.1,-117.1,.5,.85,6,'shrub'],[-124.75,-114.3,.42,1.3,6,'shrub'],[-123.7,-115.2,.45,.8,6,'grass'],[-121.2,-114.4,.5,.55,5,'grass'],[-119.5,-114.3,.5,.45,5,'grass'],
 [125.95,115.15,.3,.85,5,'shrub'],[125.2,116.85,.4,.5,6,'grass'],[122.1,116.4,.35,.4,4,'grass'],[121.75,114.2,.4,.32,5,'grass'],
 // 石の壁の左の端。写真でも草がかぶって端が見えない。
 [28.35,-70.75,.42,.75,8,'grass'],[28.75,-71.35,.35,.8,6,'grass']]
export function clusterRows(ground){
  let s=46091;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,shrub=[],grass=[]
  for(const [x,z,w,h,n,kind] of clusters)for(let i=0;i<n;i++){
    const a=i*2.39996+r(),q=w*Math.sqrt((i+.4)/n),X=x+q*Math.cos(a),Z=z+q*Math.sin(a),tall=h*(.68+.36*r()),wide=kind==='shrub'?Math.min(.44,.2+.22*tall)*(.85+.3*r()):.24+.2*tall*r()
    ;(kind==='shrub'?shrub:grass).push([X,ground(X,Z)-.02,Z,wide,tall,r()*6.283,.86+.24*r(),.95+.12*r()])
  }
  return {shrub,grass}
}
// 石。角の立った割石の形を種ごとに変え、段ごとに少し奥へ積む。[x, y, z, 幅, 高さ, 奥行, 向き, 色, 種]
const tones=[0x8b796b,0xb7a89d,0xb1a798,0xa99c92,0x9d8270,0xb5a58f],grey=[0xa99c92,0xb1a798]
export function stones(){
  let s=34481;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[],end=wallLength.at(-1),big=end-2.35
  for(let c=0;c<3;c++){
    let q=c%2?-.02:.06
    while(q<big){
      const w=.21+.27*r(),m=Math.min(q+w/2,big),[x,z,h,u,v]=along(m),step=h/3,back=.13+.055*c+.04*r()
      out.push([x+v*back,step*(c+.5)+(r()-.5)*.07,z-u*back,w*1.2,step*(1.16+.34*r()),.36+.1*r(),-Math.atan2(v,u)+(r()-.5)*.5,tones[Math.floor(r()*6)],Math.floor(r()*9)])
      q+=w*.96
    }
  }
  for(let q=big;q<end-.1;){const w=Math.min(.62+.34*r(),end-q+.05),[x,z,h,u,v]=along(Math.min(end,q+w/2)),b=.2+.05*r();out.push([x+v*b,h*.47,z-u*b,w*1.05,h*(1.02+.1*r()),.5,-Math.atan2(v,u)+(r()-.5)*.12,grey[Math.floor(r()*2)],9+Math.floor(r()*3)]);q+=w}
  return out
}
// 1個の石。箱の6面と、向きの違う割れ面で囲んだ凸形。稜線は少しだけ丸める。
function block(seed,parts){
  const g=new T.BoxGeometry(1,1,1,parts,parts,parts),p=g.attributes.position,o=g.attributes.normal;let s=seed*7919+11;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
  const cut=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(q=>{const a=[q[0]+.22*(r()-.5),q[1]+.22*(r()-.5),q[2]+.22*(r()-.5)],l=Math.hypot(...a);return [a[0]/l,a[1]/l,a[2]/l,.47+.04*r()]})
  for(let i=0;i<(seed>8?5:8);i++){const a=6.283*r(),b=Math.acos(2*r()-1);cut.push([Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b),.53+.12*r()])}
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let sum=0,u=0,v=0,w=0
    for(const [a,b,c,d] of cut){const e=(a*x+b*y+c*z)/d;if(e<=0)continue;const k=e**25;sum+=k*e;u+=k*a/d;v+=k*b/d;w+=k*c/d}
    const t=sum**(-1/26)*(1+.012*Math.sin(x*19+seed)*Math.sin(y*17+z*13)),l=Math.hypot(u,v,w)
    p.setXYZ(i,x*t,y*t,z*t);o.setXYZ(i,u/l,v/l,w/l)
  }
  return g.toNonIndexed()
}
export function stoneWall(scene,light,ground,mobile){
  const forms=new Map(),P=[],Q=[],C=[],U=[],tint=new T.Color(),m4=new T.Matrix4(),e=new T.Euler(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),q=new T.Quaternion()
  for(const [x,y,z,w,h,d,a,c,f] of stones()){
    if(!forms.has(f))forms.set(f,block(f,mobile?4:7))
    const g=forms.get(f),p=g.attributes.position,o=g.attributes.normal;tint.set(c).convertLinearToSRGB()
    m4.compose(v.set(x,ground(wall[4][0],wall[4][1]+1)+y,z),q.setFromEuler(e.set(0,a,((f*5+Math.round(x*40))%7-3)*(f>8?.015:.055))),new T.Vector3(w,h,d));nm.getNormalMatrix(m4)
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m4);n.fromBufferAttribute(o,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);Q.push(n.x,n.y,n.z);C.push(tint.r,tint.g,tint.b);U.push(0,0)}
  }
  for(const g of forms.values())g.dispose()
  const g=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',Q,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.computeBoundingSphere()
  const o=new T.Mesh(g,light.material(5,null,[1,1,1],true));o.name='静けさの森の自然石の低い壁';o.castShadow=o.receiveShadow=true;scene.add(o);return o
}
export function lowBeds(scene,light,material,skyView,ground,mobile){
  // コモンズBの前の島の縁は、区域Cの砕石（ext-c-isle-gravel.js）が敷く。
  pebbleEdge(scene,light,ground,isles.slice(1).map(l=>[...l,l[0]]),'芝の小島の玉石の縁',.36)
  pebbleEdge(scene,light,ground,[wall.map(([x,z],i)=>{const [,,,u,v]=along(wallLength[i]);return [x-v*.1,z+u*.1]})],'自然石の壁の足元の玉石',.3)
  const rock=stoneWall(scene,light,ground,mobile);let beds=null
  return p=>{
    rock.visible=Math.hypot(p.x-32,p.y,p.z+72)<140
    if(!beds){
      if(p.y>60||[...isles.map(l=>l[0]),wall[0]].every(([x,z])=>Math.hypot(p.x-x,p.z-z)>130))return
      const {shrub,grass}=clusterRows(ground),spots=[q=>q[0]<0,q=>q[0]>=0&&q[0]<60,q=>q[0]>=60]
      beds=plantBeds(scene,material,skyView,spots.flatMap((on,i)=>[{name:'芝の小島'+(i+1)+'の低木',kind:'shrub',rows:shrub.filter(on)},{name:'芝の小島'+(i+1)+'の草',kind:'grass',rows:grass.filter(on)}]),mobile,mobile?60:120)
    }
    beds(p)
  }
}
