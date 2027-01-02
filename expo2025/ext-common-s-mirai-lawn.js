// 三菱未来館の芝。南の道路側は膝下の草、広場側の4面はシロツメクサ（白い花）が切れ目なく茂る。
// 根拠: 南は wood.jp の昼の写真 P1211108（段の西の草の丈と茂り）と大阪市の2025年の空中写真（範囲）。
// 広場側は来場者の写真2枚（ウィキメディア・コモンズ「Expo2025 三菱未来館」2025-05-25、「Expo 2025 Mitsubishi Pavilion 01」2025-06-20）。
// 秋の公式VRでは広場側に土が出る。会場の植栽は夏の姿でそろえる。1株ごとの並びは描画近似。色は会場の草の手本の値のまま。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {leanTuft} from './ext-common-s-blade.js'
import {inside,lawns,walks} from './ext-common-s-southeast.js'
import {miraiFore} from './ext-i-mirai-fore.js'
// ext-i-grounds.js の「三菱未来館の南の砂地と芝」の芝の輪郭。南の縁だけは、写真のとおり土手の裾（床との境）まで下げた。
export const south=[[522.4,10.2],[523.6,5.8],[528.2,6.4],[540,12.3],[546.5,13.4],[552.6,16.8],[551.3,21.15],[527.2,20.75]]
const seeded=s=>()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
export const gap=(p,x,z)=>{let d=1/0;for(let i=0;i<p.length;i++){const [a,b]=p[i],[u,v]=p[(i+1)%p.length],k=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)));d=Math.min(d,Math.hypot(x-a-k*(u-a),z-b-k*(v-b)))}return d}
const lump=(x,z)=>{const at=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b}
// 行は [x,高さ,z,広がり,丈,向き,明るさ,色味]。
export function southRows(berm,mobile){
  const r=seeded(61403),out=[],step=mobile?.38:.25
  for(let z=5.6;z<21.3;z+=step)for(let x=522;x<553;x+=step){
    const u=x+(r()-.5)*step*.9,v=z+(r()-.5)*step*.9,a=r()*6.283,e=r(),k=r(),q=r(),c=lump(u*.7,v*.7)
    // 砂との境は約0.4mの出入りを付け、ほかの縁は床へ0.1mまで寄せる。
    if(!inside(south,u,v)||gap(south,u,v)<(u>538&&v<20.5?.1+.4*c:.1))continue
    const y=Math.max(0,berm?.(u,v)??0),row=(x,z,h)=>[x,Math.max(0,berm?.(x,z)??0)-.02,z,(.19+.10*e)*(mobile?1.35:1),h*(.78+.44*c),a,.86+.22*e,.96+.12*k]
    out.push(row(u,v,.22+.2*k))
    // 斜面は、道路から株の間の土が見えるので、もう1株ずつ足す（最後の1が印。4mより近くでは描かない）。
    const s=u+step*.5,t=v+step*.3;if(!mobile&&y>.03&&y<.88&&inside(south,s,t)&&gap(south,s,t)>.15&&(u<546||gap(south,s,t)>.5))out.push([...row(s,t,.20+.2*q),1])
  }
  return out
}
// [葉の株, 花, 抜きん出た草の葉]。
export function cloverRows(ground,blocked,berm,mobile){
  const r=seeded(20827),leaf=[],bloom=[],stalk=[],step=mobile?.36:.235
  for(let z=-37;z<5;z+=step)for(let x=502;x<587;x+=step){
    const u=x+(r()-.5)*step*.9,v=z+(r()-.5)*step*.9,a=r()*6.283,e=r(),k=r(),q=r(),bed=lawns.find(p=>inside(p,u,v))
    if(!bed)continue
    const d=gap(bed,u,v),c=lump(u*.55,v*.55),w=(.17+.07*e)*(mobile?1.5:1)
    if(d<.03+.08*k||walks.some(p=>inside(p,u,v)||gap(p,u,v)<.1)||berm?.(u,v)>.02||Math.abs(ground(u,v)-(miraiFore(u,v)??0))>.02||blocked?.(u,v))continue
    const lift=miraiFore(u,v)??0,row=[u,lift-.012,v,w,(.105+.05*k)*(.8+.45*c),a,.86+.2*e,.97+.08*q];leaf.push(row)
    if(q<.12+.5*c)bloom.push([u,lift,v,w,row[4]*1.28,a+1,.95+.1*e,1])
    if(e<(d<.7?.16:.035+.10*(1-c)))stalk.push([u,lift-.01,v,.10+.05*k,.24+.16*q,a,.9+.15*k,1])
  }
  return [leaf,bloom,stalk]
}
const build=(pos,normal,color,uv,index)=>{const g=new T.BufferGeometry();for(const [n,d,s] of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(d,s));g.setIndex(index);return g}
// シロツメクサの葉の株。広がり1、高さ1。3枚の小葉を茎の先に水平に開く。near は1葉3面、遠くは1葉1面。
export function cloverTuft(near){
  const r=seeded(7717),pos=[],normal=[],color=[],uv=[],index=[],n=near?30:20
  const put=(p,m,c,t)=>{pos.push(...p);normal.push(...m);color.push(...c);uv.push(...t);return pos.length/3-1}
  for(let i=0;i<n;i++){
    const q=.93*Math.sqrt((i+.5)/n),a=i*2.399963+.5*r(),x=q*Math.cos(a),z=q*Math.sin(a),y=.42+.58*r()-.20*q*q,turn=r()*6.283,s=(near?.175:.235)*(.8+.4*r()),pale=r(),tone=(.60+.30*r())*(.72+.40*y)
    const c=[(.285+.13*pale)*tone,(.445+.12*pale)*tone,(.150+.06*pale)*tone],in_=c.map(v=>v*.80),tilt=[(r()-.5)*.5,(r()-.5)*.5],m=(u,v)=>{const l=Math.hypot(tilt[0]+.3*u,1,tilt[1]+.3*v);return [(tilt[0]+.3*u)/l,1/l,(tilt[1]+.3*v)/l]}
    const at=(u,v,h,k,t)=>put([x+u*s,Math.max(.03,y+h-(tilt[0]*u+tilt[1]*v)*s*.9),z+v*s],m(u,v),k,t)
    if(near)for(let e=0;e<3;e++){
      const b=turn+e*2.0944,C=Math.cos(b),D=Math.sin(b),o=at(0,0,0,in_,[0,0]),l=at(.90*C-.52*D,.90*D+.52*C,.02,c,[-1,.8]),rr=at(.90*C+.52*D,.90*D-.52*C,.02,c,[1,.8])
      index.push(o,rr,l)
    }else{const v=[0,1,2].map(e=>at(Math.cos(turn+e*2.0944),Math.sin(turn+e*2.0944),0,e?c:in_,[e-1,.6]));index.push(v[0],v[2],v[1])}
  }
  return build(pos,normal,color,uv,index)
}
// 白い花。広がり1の中に5つ。花は直径約2cmの球で、株の広がりと丈で割って丸くする。
export function bloomTuft(){
  const r=seeded(3391),pos=[],normal=[],color=[],uv=[],index=[]
  for(let i=0;i<5;i++){
    const a=i*2.399+.8*r(),q=.2+.75*r(),x=q*Math.cos(a),z=q*Math.sin(a),y=.84+.22*r(),b=pos.length/3,R=.055,H=.075
    for(const [u,h,v] of [[0,1,0],[1.1,-.5,0],[0,-.5,1.1],[-1.1,-.5,0],[0,-.5,-1.1]]){pos.push(x+u*R,y+h*H,z+v*R);normal.push(u*.6,Math.max(.25,h),v*.6);const k=h>0?1:.72;color.push(.70*k,.70*k,.63*k);uv.push(0,-1)}
    for(let e=0;e<4;e++){const s=b+1+e,t=b+1+(e+1)%4;index.push(b,t,s)}
    const g=pos.length/3;for(const [u,h] of [[-.008,.1],[.008,.1],[0,y]]){pos.push(x+u,h,z);normal.push(0,1,0);color.push(.30,.44,.17);uv.push(0,-1)}index.push(g,g+1,g+2)
  }
  return build(pos,normal,color,uv,index)
}
export function miraiLawns(scene,material,skyView,ground,blocked,mobile,berm=null){
  const m4=new T.Matrix4(),tint=new T.Color(),reach=mobile?{near:1.6,mid:0,clover:1.6,bloom:6,all:34}:{near:2.2,mid:11,clover:3.2,bloom:11,all:72}
  const make=(shape,name,n)=>{const m=new T.InstancedMesh(skyView(shape),material,Math.max(1,n));m.name='未来館の芝・'+name;m.count=0;m.visible=false;m.matrixAutoUpdate=false;m.setColorAt(0,tint.setRGB(1,1,1));m.boundingSphere=new T.Sphere();scene.add(m);return m}
  const add=(m,q,k)=>{const w=q[3]*k,c=w*Math.cos(q[5]),s=w*Math.sin(q[5]),v=q[6];m.setMatrixAt(m.count,m4.set(c,0,-s,q[0],0,q[4],0,q[1],s,0,c,q[2],0,0,0,1));m.setColorAt(m.count++,tint.setRGB(v*q[7],v,v*(2-q[7])))}
  const done=m=>{m.visible=m.count>0;if(!m.visible)return;const e=m.instanceMatrix.array,lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];let w=0;for(let i=0;i<m.count;i++){for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],e[16*i+12+k]);hi[k]=Math.max(hi[k],e[16*i+12+k]+(k===1?1.2*e[16*i+5]:0))}w=Math.max(w,Math.hypot(e[16*i],e[16*i+2]))}
    m.boundingSphere.center.set(...lo.map((v,k)=>(v+hi[k])/2));m.boundingSphere.radius=Math.hypot(...lo.map((v,k)=>hi[k]-v))/2+2.1*w;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  let set=null,last=null
  return p=>{
    const d=Math.hypot(Math.max(502-p.x,0,p.x-587),Math.max(-37-p.z,0,p.z-21.3)),on=d<reach.all&&p.y<30
    if(on&&!set){
      const grass=southRows(berm,mobile),[leaf,bloom,stalk]=cloverRows(ground,blocked,berm,mobile),n=r=>r.length
      set={grass,leaf,bloom,stalk,m:{near:make(longTuft(true),'南の草 近景',n(grass)),mid:make(leanTuft(),'南の草 中景',mobile?0:n(grass)),far:make(longTuft(false),'南の草',n(grass)+n(stalk)),cloverNear:make(cloverTuft(true),'シロツメクサ 近景',n(leaf)),clover:make(cloverTuft(false),'シロツメクサ',n(leaf)),bloom:make(bloomTuft(),'シロツメクサの花',n(bloom))}};last=null
    }
    if(!set||last&&Math.hypot(p.x-last.x,p.y-last.y,p.z-last.z)<=.5&&on===last.on)return
    last={x:p.x,y:p.y,z:p.z,on};const {m}=set;for(const k in m)m[k].count=0
    if(on){
      // 遠い株ほど、株ごとに決まった順で抜く。残った株を広げて、覆う面積を保つ。
      const put=(rows,full,far,fn)=>{for(const q of rows){const e=Math.hypot(q[0]-p.x,q[1]-p.y+1.6,q[2]-p.z),t=q[5]/6.283;if(e>far*(.85+.15*t))continue;const share=Math.min(1,full/Math.max(full,e));if((q[5]*7.13)%1>share||q[8]&&e<4)continue;add(fn(e,t),q,share**-.5)}}
      put(set.grass,mobile?7.5:8.6,reach.all,(e,t)=>e<reach.near*(.85+.25*t)?m.near:e<reach.mid*(.85+.25*t)?m.mid:m.far)
      put(set.stalk,mobile?9:12,reach.all*.6,()=>m.far)
      put(set.leaf,mobile?5.5:7.5,reach.all,(e,t)=>e<reach.clover*(.85+.25*t)?m.cloverNear:m.clover)
      for(const q of set.bloom)if(Math.hypot(q[0]-p.x,q[1]-p.y+1.6,q[2]-p.z)<reach.bloom*(.6+.4*q[5]/7.283))add(m.bloom,q,1)
    }
    for(const k in m)done(m[k])
  }
}
