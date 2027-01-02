// 南東と東の植え込み。三菱未来館の土手の草と、踏まれた芝の残り、フランス館の西の水盤の庭の木立。形と色は会場の共通の手本のまま。
// 根拠: 大阪市の2025年の空中写真（庭の木立の範囲）、公式VR 153-0・154-0・154-4（芝）、wood.jp の昼の写真2枚（土手の草の場所と丈）。
// 本数と1株ごとの並びは描画近似で、種類は未確認。ノモの国の根元の低い植え込みは ext-common-s-nomo.js。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {leanTuft} from './ext-common-s-blade.js'
import {shrubTuft} from './ext-common-s-shrub.js'
import {commonTree} from './measured-canopy.js'
export const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[u,v]=p[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const seeded=s=>()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
const gap=(p,x,z,open=false)=>{let d=1/0;for(let i=0;i<p.length-(open?1:0);i++){const [a,b]=p[i],[u,v]=p[(i+1)%p.length],k=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)));d=Math.min(d,Math.hypot(x-a-k*(u-a),z-b-k*(v-b)))}return d}
// ext-mirai-garden.js の芝4面と同じ輪郭。通路の床は同じファイルの paths。
export const lawns=[[[502.1,-31.5],[527.4,-34.5],[527.6,-28.8],[504.9,-25.7]],[[534.1,-35.5],[543.1,-36.6],[548.7,-31.6],[534.3,-30]],[[507.5,-21.9],[520.6,-24.1],[514.2,-11.4]],[[534.3,-25.7],[552.8,-27.75],[586.3,-1.6],[582.5,4],[578.8,4.6]]]
export const walks=[[[496.3,-30.5],[501.9,-31.2],[519.6,-2.1],[525.6,-4.8],[520.9,9.4]],[[503.3,-25.5],[548.7,-31.6],[553.4,-27.8],[506.4,-21.7]],[[527.4,-34.7],[534.1,-35.7],[534.4,-19],[527.6,-19]]]
// 館の道路側の外皮の線（ext-i-mirai-back.js の faces と同じ角の実測値）。out は外皮から外への距離、along は線に沿った距離。
const skins=[[[540.45,10.47],[578.04,5.43]],[[578.04,5.43],[551.89,-22.24]]].map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l];return {l,out:(x,z)=>-(x-a[0])*e[1]+(z-a[1])*e[0],along:(x,z)=>(x-a[0])*e[0]+(z-a[1])*e[1]}})
// すり鉢の楕円の縁石（ext-i-mirai-berm.js と同じ中心と径）。1より小さいと縁石の内側。
export const rimOf=(x,z)=>{const p=x-514.410461,q=z+17.280861,u=p*.94129+q*.33757-33.55,v=-p*.33757+q*.94129;return Math.hypot(u/33.55,v/17.15)}
const step3=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// 土手の草。根拠: wood.jp（ウッド・ジェーピー）の昼の写真 P1211108・P1211105。斜面は砂がむき出しで、草は3か所だけ。
// 1=館の南の外皮と縁石の間の帯（踊り場より東）、2=東の外皮に沿う枯れ草。返すのは [場所, 残す割合, 丈の下, 丈の幅]。
export function bankZone(x,z){
  const [S,E]=skins,s=S.out(x,z),e=E.out(x,z),a=S.along(x,z),b=E.along(x,z)
  if(x<548.5&&s>.45)return null // 段の西の芝は ext-common-s-mirai-lawn.js
  if(s>.45&&a>17.8&&a<S.l+.6&&e<.2&&rimOf(x,z)<.985)return [1,.95*step3((a-17.8)/2.5),.18,.18]
  if(e>.5&&b>0&&e<4.6&&rimOf(x,z)<1.12){
    // 約1〜2mの塊ごとに、丈と茂り方を変える。
    const near=1-step3((b-2)/9),lump=.5+.25*Math.sin(b*2.3+e*1.1)+.25*Math.sin(b*4.9-e*2.7+1.3)
    return [2,(.45+.5*lump)*step3((4.6-e+lump-.5)/1.6)*step3((b+1.6*lump-.4)/1.6),(.24+.32*near)*(.6+.5*lump),(.18+.3*near)*(.4+.6*lump)]
  }
  return null
}
// 行は [x,高さ,z,広がり,丈,向き,明るさ,色味]。berm(x,z) は土手の面の高さ。土手の外は0、null、負。
export function bankRows(berm,mobile){
  if(!berm)return []
  const r=seeded(52817),out=[],step=mobile?.40:.27
  for(let z=-17;z<23;z+=step)for(let x=524;x<586;x+=step){
    const u=x+(r()-.5)*step*.9,v=z+(r()-.5)*step*.9,a=r()*6.283,e=r(),k=r(),keep=r(),y=berm(u,v),q=bankZone(u,v)
    if(!q||!(y>.05)||keep>q[1])continue
    // 株の広がりの分まで土手に載る所だけに植える。
    const w=(.15+.09*e)*(q[0]===2?1.25:1)*(mobile?1.3:1);if(![[w,0],[-w,0],[0,w],[0,-w]].every(([i,j])=>berm(u+i,v+j)>.02))continue
    out.push([u,y-.02,v,w,q[2]+q[3]*e*(.4+.6*k),a,.88+.22*k,.96+.14*e])
  }
  return out
}
// フランス館の水盤の庭。輪郭は ext-h-courts.js の courtBeds と同じ。X, Z, 高さ。
export const beds=[[[145.3,22.8],[152.8,18.7],[153.3,20],[148.3,27]],[[155,18.8],[159.3,16.6],[160.9,20.1],[155.5,19.9]],[[153.2,35.3],[161.2,34.6],[166.5,29.8],[169,31.4],[155.8,40.7]]]
export const basin={x:155.4,z:28.4,r:1.85,y:.44}
export const trees=[[148.3,22.9,7.4],[150.4,21.1,7],[148.9,25,6.4],[152,19.8,5.6],[157.7,18.5,5.4],[159.5,19,4.8],[155.5,37.1,8],[157.7,37,8.3],[159.7,35.9,7.7],[162.4,34.6,6.7],[164.7,32.7,5.8],[166.7,31.1,5]]
// 樹冠が庭の壁や建物へ大きくはみ出さないよう、植え床の縁までの距離で張りを決める。枝先の張りは高さ1あたり約0.32、葉先まで入れて最大0.38。
export const spread=([x,z,t])=>Math.min(t,(gap(beds.find(b=>inside(b,x,z)),x,z)+1)/.32)
// 庭と同じ条件で出す（ext-h-courts.js の courts の戻り値と同じ式）。
export const seen=p=>p.y>8||p.x<128||p.x>250||p.z<-40||p.z>90
// 高さ1の木。共通の枝組みの枝先に葉を3枚ずつ付ける。離れて見る用。
export function crownShape(mobile){
  const t=commonTree(158,37,8,1.9),r=seeded(4471),pos=[],color=[],uv=[],normal=[],index=[],kids=new Uint8Array(t.n),at=i=>[t.xyz[3*i],t.xyz[3*i+1],t.xyz[3*i+2]]
  for(let i=0;i<t.n;i++)if(t.parent[i]>=0)kids[t.parent[i]]=1
  const put=(p,n,c,u,v)=>{pos.push(p[0]/8,Math.max(-.02,p[1]/8),p[2]/8);normal.push(...n);color.push(...c);uv.push(u,v);return pos.length/3-1}
  for(let i=0;i<t.n;i++){
    const j=t.parent[i];if(j<0||t.r[i]<.012)continue
    const a=at(j),b=at(i),k=[a,b].map((p,e)=>[0,1,2].map(s=>{const q=s*2.0944,w=t.r[e?i:j];return put([p[0]+w*Math.cos(q),p[1],p[2]+w*Math.sin(q)],[Math.cos(q)*.8,.6,Math.sin(q)*.8],[.34,.31,.27],0,-1)}))
    for(let s=0;s<3;s++){const n=(s+1)%3;index.push(k[0][s],k[1][s],k[1][n],k[0][s],k[1][n],k[0][n])}
  }
  for(let i=0;i<t.n;i++){
    if(kids[i]||t.parent[i]<0)continue
    const p=at(i),o=Math.hypot(p[0],p[2])||1
    for(let e=0;e<(mobile?2:3);e++){
      const a=r()*6.283,l=.40+.22*r(),w=.13+.06*r(),y=(r()-.45)*.3,c=Math.cos(a),d=Math.sin(a),q=[p[0]+(r()-.5)*.5,p[1]+(r()-.5)*.36,p[2]+(r()-.5)*.5],m=(.62+.42*r())*(.72+.28*p[1]/8),g=[.33*m,.50*m,.20*m],f=[.42*p[0]/o,.86,.42*p[2]/o],h=(r()-.5)*.2
      const A=put([q[0]-c*l/2,q[1],q[2]-d*l/2],f,g.map(v=>v*.86),0,0),B=put([q[0]-d*w,q[1]+y*.5+h,q[2]+c*w],f,g,-1,.45),C=put([q[0]+d*w,q[1]+y*.5-h,q[2]-c*w],f,g,1,.45),D=put([q[0]+c*l/2,q[1]+y,q[2]+d*l/2],f,g.map(v=>v*1.08),0,1)
      index.push(A,B,D,A,D,C)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2],['normal',normal,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index);return g
}
export function underRows(){
  const r=seeded(33391),out=[]
  for(const b of beds)for(let z=16;z<41.5;z+=.84)for(let x=145;x<169.5;x+=.84){
    const u=x+(r()-.5)*.6,v=z+(r()-.5)*.6,w=.5+.16*r(),a=r()*6.283,h=.55+.4*r()
    if(!inside(b,u,v)||gap(b,u,v)<w*.75)continue
    out.push([u,.02,v,w,h,a,.9+.16*r(),1])
  }
  return out
}
export function southeastPlants(scene,material,skyView,ground,blocked,mobile,berm=null){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?{near:4,mid:0,bank:34}:{near:7,mid:15,bank:72}
  const make=(shape,name,n)=>{const m=new T.InstancedMesh(skyView(shape),material,Math.max(1,n));m.name='南東・'+name;m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.setColorAt(0,tint.setRGB(1,1,1));m.boundingSphere=new T.Sphere();scene.add(m);return m}
  const add=(m,[x,y,z,w,h,a,v,hue])=>{const c=w*Math.cos(a),s=w*Math.sin(a);m.setMatrixAt(m.count,m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*hue,v,v*(2-hue)))}
  const done=m=>{m.visible=m.count>0;if(!m.visible)return;const e=m.instanceMatrix.array,lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];let w=0;for(let i=0;i<m.count;i++){for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],e[16*i+12+k]);hi[k]=Math.max(hi[k],e[16*i+12+k]+(k===1?e[16*i+5]:0))}w=Math.max(w,Math.hypot(e[16*i],e[16*i+2]))}
    m.boundingSphere.center.set(...lo.map((v,k)=>(v+hi[k])/2));m.boundingSphere.radius=Math.hypot(...lo.map((v,k)=>hi[k]-v))/2+2.1*w+.35;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  let grass,court,last=null
  return p=>{
    const d=Math.hypot(Math.max(500-p.x,0,p.x-588),Math.max(-38-p.z,0,p.z-24)),on=d<reach.bank&&p.y<30
    if(on&&!grass){const bank=bankRows(berm,mobile);grass={bank,near:make(longTuft(true),'土手の草 近景',bank.length),mid:make(leanTuft(),'土手の草 中景',mobile?1:bank.length),far:make(longTuft(false),'土手の草',bank.length)};last=null}
    if(grass&&(!last||Math.hypot(p.x-last.x,p.y-last.y,p.z-last.z)>.5||!on&&last.on)){
      last={x:p.x,y:p.y,z:p.z,on};const {bank,near,mid,far}=grass;near.count=mid.count=far.count=0
      if(on){
        // 遠い株ほど、株ごとに決まった順で抜く。残った株を広げて茂り方を保つ。
        for(const q of bank){const e=Math.hypot(q[0]-p.x,q[1]-p.y+1.6,q[2]-p.z);if(e>reach.bank*(.82+.18*(q[5]/6.283)))continue;const share=Math.min(1,(18/Math.max(18,e))**.8);if((q[5]*7.13)%1>share)continue;add(e<reach.near*(.85+.25*(q[5]/6.283))?near:e<reach.mid*(.85+.25*(q[5]/6.283))?mid:far,share<1?[...q.slice(0,3),q[3]*share**-.45,...q.slice(4)]:q)}
      }
      for(const m of [near,mid,far])done(m)
    }
    const c=Math.hypot(p.x-157,p.z-29),show=seen(p)&&c<(mobile?220:340),under=show&&c<(mobile?70:150)&&p.y>8
    if(show&&!court){
      const h=Math.max(0,ground(157,28)||0),list=underRows(),crown=make(crownShape(mobile),'水盤の庭の木',trees.length+1),low=make(shrubTuft(0),'水盤の庭の低木',list.length)
      trees.forEach(([x,z,t],i)=>add(crown,[x,h+.03,z,spread([x,z,t]),t,i*2.4,.94+.1*((i*.37)%1),1]))
      // 水盤の中の1本。樹冠の直径は約4m。
      add(crown,[basin.x,h+basin.y,basin.z,6.4,4.4,1.1,1,1])
      for(const q of list)add(low,[q[0],h+q[1],...q.slice(2)])
      crown.castShadow=true;done(crown);done(low);court={crown,low}
    }
    if(court){court.crown.visible=show;court.low.visible=under}
  }
}
