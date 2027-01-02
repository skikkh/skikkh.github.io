// 会場の木を、株ごとの幹と枝の節から描く。
// 遠景は節を最大42点に絞った骨格、近景は全ての節。幹と主枝の位置はどの距離でも同じで、近づくと細部だけが増える。
// 節の位置・太さは会期測量。実測のない株は従来の3種の枝組みを、8方向の張りと樹高に合わせて同じ節の形にする。
// 葉の量・向き・形は描画近似で、樹種の同定ではない。
import * as T from './lib/three.module.min.js'
import {commonForm,formOf,smoothTrunk} from './ext-common-s-forms.js'

export const JOINTS=42,TIPS=24,STEMS=JOINTS-TIPS,LINE=28
const tau=2*Math.PI,FAR_STEMS=7
export function random(i){return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))

// 1節7バイト。接続先、X・Z、Y、半径 (mm)、枝先の葉の相対量。
export function surveyedStem(row){
  const tall=row[6]===35,code=atob(row[2]),n=code.length/7|0
  const unit=tall?.025:.02,rise=tall?1/16:1/24,sx=tall?row[7]??0:0,sz=tall?row[8]??0:0
  const parent=new Int16Array(n),xyz=new Float32Array(n*3),r=new Float32Array(n),light=new Float32Array(n)
  for(let i=0,j=0;i<n;i++,j+=7){
    const p=code.charCodeAt(j)+256*code.charCodeAt(j+1)
    parent[i]=p===65535?-1:p
    xyz[3*i]=((code.charCodeAt(j+2)<<24>>24)+sx)*unit
    xyz[3*i+1]=code.charCodeAt(j+3)*rise
    xyz[3*i+2]=((code.charCodeAt(j+4)<<24>>24)+sz)*unit
    r[i]=code.charCodeAt(j+5)*.001
    light[i]=code.charCodeAt(j+6)/255
  }
  smoothTrunk(n,parent,xyz,r)
  return {n,parent,xyz,r,light,id:row[3]}
}

// 実測のない株。従来の近景と同じ乱数列で、幹・主枝・小枝の節を一度だけ作る。
const frames=[]
function frame(g){
  if(g>9)return commonForm(g-10) // 会期中に測った株の枝ぶり
  if(frames[g])return frames[g]
  const seed=77115+830911*g,rand=random(seed),axis=random(seed+22015)
  const parent=[],at=[],k=[],stem=[]
  function put(p,q,r,trunk=0){
    const e=Math.max(1,Math.hypot(q[0],q[2]))
    parent.push(p);at.push([q[0]/e,Math.min(1,q[1]),q[2]/e]);k.push(r);stem.push(trunk)
    return parent.length-1
  }
  const radial=(a,l,h)=>[l*Math.cos(a),h,l*Math.sin(a)],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
  const phase=tau*axis(),curve=.227-.164*axis()
  let last=put(-1,[0,-.018,0],.823)
  last=put(last,[0,0,0],.753);last=put(last,[0,.039,0],.565)
  const n=14,first=.043+.263*axis(),branches=[]
  for(let i=0;i<n;i++){
    const t=i/(n-1),y=first+(.82-first)*(t+.042*axis())
    const r=.5-.427*Math.pow(t,1.33)
    last=put(last,radial(phase+.76*Math.sin(8*y),curve*Math.sin(6*y)*Math.min(1,y*5.4),y),r,1)
    const a=phase+2.39996*i+.78*(axis()-.5),high=.937+.034*axis()
    const reach=(.69+.21*axis())*Math.sqrt(1-.77*t**4)
    const lift=Math.min(high-y,(i===0?.252:.089)+.173*axis())
    const elbow=radial(a+.54*(axis()-.5),.418*reach,y+.503*lift)
    const knee=radial(a+.29*(axis()-.5),.672*reach,y+.811*lift)
    const tip=radial(a,reach,y+lift)
    const thick=r*(i===0?.767:.29+.257*axis()),forks=[]
    for(let j=0;j<5;j++){
      const angle=a+(j%2?1:-1)*(.531+.788*axis()),start=[elbow,elbow,knee,knee,tip][j]
      const split=add(start,radial(angle,.108+.112*axis(),.019+.041*axis()))
      split[1]=Math.min(split[1],.965)
      axis();axis()
      forks.push([angle,start,split])
    }
    branches.push({base:last,elbow,knee,tip,thick,forks})
  }
  for(const {base,elbow,knee,tip,thick,forks}of branches){
    const e=put(base,elbow,.61*thick),q=put(e,knee,.353*thick),end=put(q,tip,.018)
    for(const [j,[angle,start,split]]of forks.entries()){
      const from=[e,e,q,q,end][j],fork=put(from,split,.018)
      for(let i=0;i<3;i++){
        const d=angle+(i===0?-.63:i===1?.75:-.24)+.58*(rand()-.5)
        const p=add(i===0?start:split,radial(d,.142+.173*rand(),.016+.043*rand()))
        p[1]=Math.min(.988,p[1])
        put(i===0?from:fork,p,.009)
        for(let v=0;v<61;v++)rand()
      }
    }
  }
  return frames[g]={n:parent.length,parent,at,k,stem}
}
// 8方向の樹冠と幹の傾きへの変換。values は canopy.js の1株20成分。
function place(v,q,out,o){
  const c=Math.cos(v[19]),s=Math.sin(v[19]),x=c*q[0]-s*q[2],z=s*q[0]+c*q[2]
  let t=Math.atan2(z,x+.000001)/tau+1
  t=(t-Math.floor(t))*8
  const i=Math.floor(t),w=t-i,crown=v[8+i%8]*(1-w)+v[8+(i+1)%8]*w
  let b=clamp((q[1]-.05)/.63,0,1);b=b*b*(3-2*b)
  out[o]=x*crown+v[4]*b;out[o+1]=q[1]*v[3];out[o+2]=z*crown+v[5]*b
}
function girth(v,f,i){
  if(f.light)return Math.max(.0025,.46*v[6]*f.k[i])
  if(!f.stem[i])return Math.max(.0025,v[6]*f.k[i])
  const chest=1.3/v[3],t=clamp((f.at[i][1]-chest)/Math.max(.12,.82-chest),0,1)
  return v[6]*(.5-.43*t*t)
}
export function genericStem(g,v){
  const f=frame(g),{n}=f,xyz=new Float32Array(n*3),r=new Float32Array(n)
  for(let i=0;i<n;i++){place(v,f.at[i],xyz,3*i);r[i]=girth(v,f,i)}
  return {n,parent:f.parent,xyz,r,light:f.light??null,id:-1}
}

// 共通の手本から株を1本取る。plant() の tree に渡す。spread は幹から枝先までの平均の張り(m)、d は幹の直径(m)。
export function commonTree(x,z,height,spread=height*.19,d=height*.022){
  const form=[x,0,z,height,0,0,d,spread]
  for(let i=0;i<8;i++)form.push(spread*(.88+.24*Math.abs(Math.sin(x*3.1+z*1.7+i*2.3))))
  form.push(.5,.5,0,Math.abs(x*7.3+z*3.9)%tau)
  return {...genericStem(10+formOf(x,z),form),id:Math.abs(Math.round(x*100)*31+Math.round(z*100))}
}

// 個別に測った株。canopy.js の準備より先に登録し、後から近づいた区画の株も同じ骨格の空き行へ加える。
const stands=new WeakMap()
export function standsOf(scene){
  if(!stands.has(scene))stands.set(scene,{rows:[],add:null})
  return stands.get(scene)
}
export function plant(scene,row){
  const s=standsOf(scene)
  s.rows.push(row)
  s.add?.(row)
}

// 枝先を24群に分け、群の中心の枝先と、そこへ至る幹・枝の曲がりを残す節を選ぶ。座標は作らず、元の節だけを使う。
export function reduce(tree){
  const {n,parent,xyz,r,low=.26}=tree,kids=new Uint16Array(n),root=new Int32Array(n)
  for(let i=0;i<n;i++)if(parent[i]>=0)kids[parent[i]]++
  const origin=i=>{while(parent[i]>=0)i=parent[i];return i}
  const tips=[]
  for(let i=0;i<n;i++)if(!kids[i]&&parent[i]>=0&&xyz[3*i+1]>low){root[i]=origin(i);tips.push(i)}
  const d2=(i,x,y,z)=>(xyz[3*i]-x)**2+(xyz[3*i+1]-y)**2+(xyz[3*i+2]-z)**2
  const gap=(i,j)=>d2(i,xyz[3*j],xyz[3*j+1],xyz[3*j+2])+(root[i]===root[j]?0:1)
  let heads=[]
  if(tips.length<=TIPS)heads=tips.slice()
  else{
    let far=tips.reduce((a,b)=>xyz[3*b+1]>xyz[3*a+1]?b:a)
    const near=tips.map(()=>Infinity)
    while(heads.length<TIPS){
      heads.push(far)
      let max=-1
      tips.forEach((t,i)=>{near[i]=Math.min(near[i],gap(t,far))})
      tips.forEach((t,i)=>{if(near[i]>max){max=near[i];far=t}})
    }
  }
  const owner=tips.map(()=>0)
  const assign=()=>tips.forEach((t,i)=>{let m=Infinity;for(let j=0;j<heads.length;j++){const d=gap(t,heads[j]);if(d<m){m=d;owner[i]=j}}})
  for(let turn=0;turn<7;turn++){
    assign()
    const sum=heads.map(()=>[0,0,0,0])
    tips.forEach((t,i)=>{const s=sum[owner[i]];s[0]+=xyz[3*t];s[1]+=xyz[3*t+1];s[2]+=xyz[3*t+2];s[3]++})
    const best=heads.map(()=>Infinity),next=heads.slice()
    tips.forEach((t,i)=>{const j=owner[i],s=sum[j],d=d2(t,s[0]/s[3],s[1]/s[3],s[2]/s[3]);if(d<best[j]){best[j]=d;next[j]=t}})
    if(next.every((t,j)=>t===heads[j]))break
    heads=next
  }
  assign()
  const flat=heads.map(()=>0),tall=heads.map(()=>0),count=heads.map(()=>0)
  tips.forEach((t,i)=>{const h=heads[owner[i]],j=owner[i];flat[j]+=(xyz[3*t]-xyz[3*h])**2+(xyz[3*t+2]-xyz[3*h+2])**2;tall[j]+=(xyz[3*t+1]-xyz[3*h+1])**2;count[j]++})
  const paths=heads.map(h=>{const a=[];for(let i=h;i>=0;i=parent[i])a.unshift(i);return a})
  const kept=new Set(paths.map(p=>p[0])),thick=Math.max(...paths.map(p=>r[p[0]]),.01)
  while(kept.size<STEMS){
    let best=-1,max=.003
    for(const path of paths){
      let a=0
      for(let b=1;b<path.length;b++){
        if(b<path.length-1&&!kept.has(path[b]))continue
        const A=3*path[a],B=3*path[b],x=xyz[B]-xyz[A],y=xyz[B+1]-xyz[A+1],z=xyz[B+2]-xyz[A+2],l=x*x+y*y+z*z||1
        for(let i=a+1;i<b;i++){
          const q=path[i],u=xyz[3*q]-xyz[A],v=xyz[3*q+1]-xyz[A+1],w=xyz[3*q+2]-xyz[A+2],t=clamp((u*x+v*y+w*z)/l,0,1)
          const e=Math.sqrt((u-x*t)**2+(v-y*t)**2+(w-z*t)**2)*(.08+2*(r[q]/thick)**1.4)
          if(e>max){max=e;best=q}
        }
        a=b
      }
    }
    if(best<0)break
    kept.add(best)
  }
  const above=i=>{for(i=parent[i];i>=0&&!kept.has(i);)i=parent[i];return i}
  const order=[],waiting=[...kept].map(i=>({i,p:above(i)}))
  while(waiting.length){
    let k=-1
    waiting.forEach((q,j)=>{if((q.p<0||order.includes(q.p))&&(k<0||r[q.i]>r[waiting[k].i]))k=j})
    order.push(waiting.splice(k,1)[0].i)
  }
  // 遠方の枠が根だけで埋まる株は、根を最初の子の直前へ移す。枝の順と枝先の枠は保つ。
  const first=order.findIndex(i=>parent[i]>=0)
  if(first>=FAR_STEMS){
    for(const root of order.splice(0,first)){
      const child=order.findIndex(i=>above(i)===root)
      order.splice(child<0?order.length:child,0,root)
    }
  }
  const nodes=new Int32Array(JOINTS).fill(order[0]),up=new Uint8Array(JOINTS)
  for(let j=0;j<STEMS;j++){
    if(j<order.length){nodes[j]=order[j];const p=above(order[j]);up[j]=p<0?j:order.indexOf(p)}else up[j]=j
  }
  const wide=new Float32Array(TIPS),high=new Float32Array(TIPS)
  for(let j=0;j<TIPS;j++){
    const k=STEMS+j
    if(j<heads.length){
      nodes[k]=heads[j];up[k]=order.indexOf(above(heads[j]))
      wide[j]=Math.sqrt(flat[j]/Math.max(1,count[j]));high[j]=Math.sqrt(tall[j]/Math.max(1,count[j]))
    }else up[k]=k
  }
  return {nodes,up,wide,high}
}

// 枝先の葉枝の長さ。樹冠の面積を枝先の数で割った間隔に合わせ、枝先の少ない株も空き過ぎないようにする。
export function sprigLength(tree){
  const {n,parent,xyz}=tree,kids=new Uint8Array(n)
  for(let i=0;i<n;i++)if(parent[i]>=0)kids[parent[i]]=1
  let m=0,x=0,z=0,low=Infinity,top=0
  for(let i=0;i<n;i++)if(!kids[i]){m++;x+=xyz[3*i];z+=xyz[3*i+2];low=Math.min(low,xyz[3*i+1]);top=Math.max(top,xyz[3*i+1])}
  if(!m)return .4
  x/=m;z/=m
  let s=0
  for(let i=0;i<n;i++)if(!kids[i])s+=(xyz[3*i]-x)**2+(xyz[3*i+2]-z)**2
  const area=(top-low+.4)*(3.1*Math.sqrt(s/(2*m))+.4)
  return clamp(1.36*Math.sqrt(area/m),.31,.52)
}
// 骨格の表に1バイト(5mm刻み)で入る大きさまで。
export const clusterSize=(wide,high,sprig)=>Math.min(1.275,Math.max(.88*sprig,1.32*Math.hypot(wide,high)+.42*sprig))

// 骨格1株を整数テクスチャの1行分へ。XYZは1mm、残る16ビットは接続先6・太さまたは房の大きさ9・幹の続き1。
export function writeJoints(out,o,up,xyz,value){
  const main=new Int16Array(STEMS).fill(-1)
  for(let j=0;j<STEMS;j++){const p=up[j];if(p!==j&&value[j]>.5*value[p]&&(main[p]<0||value[j]>value[main[p]]))main[p]=j}
  for(let j=0;j<JOINTS;j++){
    const k=o+4*j
    for(let i=0;i<3;i++)out[k+i]=clamp(Math.round((xyz[3*j+i]+32)*1000),0,65535)
    const size=clamp(Math.round(value[j]*(j<STEMS?2000:200)),0,511)
    out[k+3]=up[j]|size<<6|(j<STEMS&&main[up[j]]===j?32768:0)
  }
  // 根は地面の下へ差し込む。近景の根は venue-branches.js が斜面に合わせる。
  for(let j=0;j<STEMS;j++)if(up[j]===j)out[o+4*j+1]-=120
}
// 節を全て持つ株の骨格。葉の群を含む水平の広がりを返す。
export function ownJoints(tree,out,o){
  const {nodes,up,wide,high}=reduce(tree),sprig=sprigLength(tree),xyz=new Float32Array(3*JOINTS),value=new Float32Array(JOINTS)
  let reach=0
  for(let j=0;j<JOINTS;j++){
    for(let k=0;k<3;k++)xyz[3*j+k]=tree.xyz[3*nodes[j]+k]
    if(j<STEMS)value[j]=tree.r[nodes[j]]
    else{
      value[j]=clusterSize(wide[j-STEMS],high[j-STEMS],sprig)
      reach=Math.max(reach,Math.hypot(xyz[3*j],xyz[3*j+2])+1.5*value[j])
    }
  }
  writeJoints(out,o,up,xyz,value)
  return reach
}
const plans=[]
// 実測のない株の骨格。節の選び方は枝組みごとに一度決め、株ごとの張りと樹高で置き直す。
export function genericJoints(g,v,out,o){
  const f=frame(g)
  if(!plans[g]){
    const usual=[0,0,0,8,0,0,.17,2,2,2,2,2,2,2,2,2,.4,.4,0,0],tree=genericStem(g,usual)
    plans[g]={...reduce(tree),sprig:sprigLength(tree)}
  }
  const {nodes,up,wide,high}=plans[g],xyz=new Float32Array(3*JOINTS),value=new Float32Array(JOINTS)
  const sprig=clamp(plans[g].sprig*Math.sqrt(v[3]*v[7]/16),.31,.52)
  let reach=0
  for(let j=0;j<JOINTS;j++){
    place(v,f.at[nodes[j]],xyz,3*j)
    if(j<STEMS)value[j]=girth(v,f,nodes[j])
    else{
      value[j]=clusterSize(wide[j-STEMS]*v[7]/2,high[j-STEMS]*v[3]/8,sprig)
      reach=Math.max(reach,Math.hypot(xyz[3*j],xyz[3*j+2])+1.5*value[j])
    }
  }
  writeJoints(out,o,up,xyz,value)
  return reach
}
// 実測の骨格。measured-skeletons.js は 調査/抽出/樹形抽出.mjs で節の表から再作成する。
// 見出しは番号2・X2・Z2・樹高1・尺度1。続く節は種類ごとに列を分けて並ぶ。
export function savedJoints(code){
  const s=atob(code),n=s.length/(8+5*JOINTS),b=new Uint8Array(s.length)
  for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i)
  const rows=new Map(),col=(c,i,j)=>b[8*n+(c*JOINTS+j)*n+i]
  for(let i=0;i<n;i++){
    const k=8*i,tall=b[k+7]>0
    rows.set(b[k]+256*b[k+1],{x:(b[k+2]+256*b[k+3])/32-1000,z:(b[k+4]+256*b[k+5])/32-1000,height:b[k+6]*(tall?1/16:1/24),
      write(out,o){
        // 高木13株のうち張りの中心を移した株は、原表と同じ整数の移動量を戻す。
        const flag=b[k+7],unit=tall?.025:.02,rise=tall?1/16:1/24,sx=flag===2?11:0,sz=flag===3?-11:0
        const up=new Uint8Array(JOINTS),xyz=new Float32Array(3*JOINTS),value=new Float32Array(JOINTS)
        let reach=0
        for(let j=0;j<JOINTS;j++){
          up[j]=col(0,i,j)
          xyz[3*j]=((col(1,i,j)<<24>>24)+sx)*unit;xyz[3*j+1]=col(2,i,j)*rise;xyz[3*j+2]=((col(3,i,j)<<24>>24)+sz)*unit
          value[j]=col(4,i,j)*(j<STEMS?.001:.005)
          if(j>=STEMS)reach=Math.max(reach,Math.hypot(xyz[3*j],xyz[3*j+2])+1.5*value[j])
        }
        writeJoints(out,o,up,xyz,value)
        return reach
      }})
  }
  return rows
}

// 近景の枝先。1本8成分: 付け根XYZ・枠番号と明暗、先端XYZ・捩れ。位置は株の原点から。
export function sprigs(tree,seed,trim=null){
  const {n,parent,xyz,r,light,low=.26}=tree,kids=new Uint16Array(n),rand=random(seed),size=sprigLength(tree)
  let tips=0
  for(let i=0;i<n;i++)if(parent[i]>=0)kids[parent[i]]++
  for(let i=0;i<n;i++)if(!kids[i])tips++
  // 枝先の多い株は隣の葉で埋まる。途中の細枝から出す葉枝は、枝先の少ない株だけに足す。
  const inner=clamp((330-tips)/160,0,1),beside=clamp((620-tips)/260,.35,1)
  let out=new Float32Array(8*512),m=0
  function add(x,y,z,dx,dy,dz,l){
    // 目の高さの近くは歩く場所へ張り出さないよう、推定で足す長さを短くする。
    if(y<2.15)l*=.6
    if(8*m+8>out.length){const a=new Float32Array(out.length*2);a.set(out);out=a}
    const k=8*m++
    out[k]=x;out[k+1]=y;out[k+2]=z;out[k+3]=.22+.66*rand()
    out[k+4]=x+dx*l;out[k+5]=Math.max(.12,y+dy*l);out[k+6]=z+dz*l;out[k+7]=tau*rand()
    if(trim?.(out,k)===false)m--
  }
  for(let i=0;i<n;i++){
    const p=parent[i]
    if(p<0||xyz[3*i+1]<low||kids[i]&&(r[i]>.0085||kids[i]>1))continue
    const x=xyz[3*p],y=xyz[3*p+1],z=xyz[3*p+2]
    let u=xyz[3*i]-x,v=xyz[3*i+1]-y,w=xyz[3*i+2]-z
    const l=Math.hypot(u,v,w)
    if(l<.02)continue
    u/=l;v/=l;w/=l
    const full=light?.8+.2*Math.min(1,light[i]*4):1
    // 枝に直交する二方向。葉は枝の周りへ順に開く。
    let a=v*v<.72?-w:0,b=v*v<.72?0:w,c=v*v<.72?u:-v
    const q=Math.hypot(a,b,c)||1
    a/=q;b/=q;c/=q
    const d=v*c-w*b,e=w*a-u*c,f=u*b-v*a
    const side=(t,open)=>{const s=Math.sin(open),g=Math.cos(open),k=Math.cos(t)*s,h=Math.sin(t)*s;return [u*g+a*k+d*h,v*g+b*k+e*h+.1,w*g+c*k+f*h]}
    const turn=tau*rand()
    if(!kids[i]){
      const back=Math.min(.42*l,.13),D=side(turn,.12+.3*rand())
      add(xyz[3*i]-u*back,xyz[3*i+1]-v*back,xyz[3*i+2]-w*back,...D,size*full*(.86+.28*rand()))
    }
    const lateral=side(turn+2.4,.78+.42*rand()),at=.3+.36*rand()
    if(l>.13&&(i*.618034)%1<(kids[i]?inner:beside))add(x+u*l*at,y+v*l*at,z+w*l*at,...lateral,size*full*(.7+.24*rand()))
  }
  return out.slice(0,8*m)
}

// 近景の幹と枝。同じ太さで続く枝を先に一本の管にして、分かれた枝は親の中から出す。
let store
export function woodGeometry(tree,slot,base,depth){
  const {n,parent,xyz,r}=tree,first=new Int32Array(n).fill(-1),next=new Int32Array(n).fill(-1),kids=new Uint16Array(n)
  for(let i=n-1;i>=0;i--){const p=parent[i];if(p>=0){next[i]=first[p];first[p]=i;kids[p]++}}
  // 測点の細かな折れだけを均す。分岐と両端は動かさない。
  // 比較株は、葉枝を付けた節を動かさずに補間済み。
  const at=tree.summer?xyz:xyz.slice()
  if(!tree.summer)for(let i=0;i<n;i++)if(kids[i]===1&&parent[i]>=0){
    // sprigs が葉枝を付ける線分の両端を守る。木の側だけを均すと葉柄が浮く。
    const c=first[i]
    if(r[i]<=.0085||r[c]<=.0085||!kids[c])continue
    for(let k=0;k<3;k++)at[3*i+k]=.7*xyz[3*i+k]+.15*(xyz[3*parent[i]+k]+xyz[3*c+k])
  }
  const chains=[],stack=[]
  for(let i=n-1;i>=0;i--)if(parent[i]<0)stack.push([-1,i])
  while(stack.length){
    const [from,start]=stack.pop(),ids=from<0?[start]:[from,start]
    for(let i=start;;){
      let main=-1
      for(let c=first[i];c>=0;c=next[c])if(main<0||r[c]>r[main])main=c
      if(main<0)break
      if(kids[i]>1){
        const p=ids[ids.length-2]??i
        let dot=1
        if(p!==i){
          const a=[0,1,2].map(k=>at[3*i+k]-at[3*p+k]),b=[0,1,2].map(k=>at[3*main+k]-at[3*i+k])
          dot=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(Math.hypot(...a)*Math.hypot(...b)||1)
        }
        if(dot<.25||r[main]<.5*r[i])main=-1
        for(let c=first[i];c>=0;c=next[c])if(c!==main)stack.push([i,c])
        if(main<0)break
      }
      ids.push(main);i=main
    }
    if(ids.length>1)chains.push(ids)
  }
  const sides=ids=>{const k=ids[0],a=parent[k]<0||kids[k]===1?r[k]:r[ids[1]];if(tree.summer)return parent[k]<0?20:a>.029?12:a>.013?7:a>.007?4:3
    return parent[k]<0?a>.05?10:8:a>.029?8:a>.013?6:a>.007?4:3}
  let verts=0,faces=0
  for(const ids of chains){const m=sides(ids);verts+=(m+1)*ids.length;faces+=6*m*(ids.length-1)}
  if(!store||store.length<verts*3)store=new Float32Array(Math.max(24576,verts*4))
  const pos=store,facing=new Int8Array(verts*4),seed=new Uint8Array(verts*4)
  const index=verts>65535?new Uint32Array(faces):new Uint16Array(faces)
  let v=0,f=0,span=.1
  for(const ids of chains){
    const m=sides(ids),k=ids[0],ground=parent[k]<0
    const start=ground||kids[k]===1?r[k]:Math.min(r[k],r[ids[1]]*1.22)
    const phase=tree.summer?tree.summer*.613+k*.39:0
    let ux=0,uy=0,uz=0
    for(let j=0;j<ids.length;j++){
      const i=3*ids[j],a=3*ids[Math.max(0,j-1)],b=3*ids[Math.min(ids.length-1,j+1)]
      let tx=at[b]-at[a],ty=at[b+1]-at[a+1],tz=at[b+2]-at[a+2]
      const l=Math.hypot(tx,ty,tz)||1
      tx/=l;ty/=l;tz/=l
      if(!j){
        // t×上。立った枝では t×東。
        if(Math.abs(ty)>.85){ux=0;uy=tz;uz=-ty}else{ux=-tz;uy=0;uz=tx}
      }else{const d=tx*ux+ty*uy+tz*uz;ux-=tx*d;uy-=ty*d;uz-=tz*d}
      const q=Math.hypot(ux,uy,uz)||1
      ux/=q;uy/=q;uz/=q
      const wx=ty*uz-tz*uy,wy=tz*ux-tx*uz,wz=tx*uy-ty*ux
      const radius=j?Math.min(start,r[ids[j]]):start,slide=j===0?-.34*radius:j===ids.length-1?.31*radius:0
      const cx=at[i]+tx*slide,cz=at[i+2]+tz*slide
      let cy=at[i+1]+ty*slide
      if(!j&&ground&&depth)cy-=(depth[tree.id*65536+k]||0)*.001
      for(let s=0;s<=m;s++,v++){
        const t=tau*s/m,c=Math.cos(t),e=Math.sin(t),nx=ux*c+wx*e,ny=uy*c+wy*e,nz=uz*c+wz*e
        // 樹皮の浅い起伏。継ぎ目の両端は同じ値になる。
        let g=radius*(1+.045*Math.sin(3*t+j*.7+k)+.03*Math.sin(5*t-j*.4))
        let relief=0,shade=.5
        if(tree.summer){
          // 根張りは根元の断面に連続する稜として作る。地上で滑らかに細め、半径の実測値へ戻す。
          const flare=ground?clamp(1-cy/(.28+1.4*start),0,1)**2:0
          const angle=5*t+phase+.73*Math.sin(3*t+phase)+cy*1.26
          const rib=(.5+.5*Math.cos(angle))**2
          const ridge=.03*Math.cos(3*t+phase-cy*2.18)+.017*Math.sin(7*t+phase+cy*2.01)
          g=radius*(1+ridge+flare*(.038+.36*rib))
          relief=flare*.4*Math.sin(angle)*(.5+.5*Math.cos(angle))+.09*Math.sin(3*t+phase-cy*2.18)
          shade=tree.shade[ids[j]]+flare*(.24*rib-.14)+1.22*ridge
        }
        const x=cx+nx*g,z=cz+nz*g
        let y=cy+ny*g
        if(ground&&!j&&base.park?.stemHeight){
          // 根元の円周だけを斜面へつなぐ。株と次の節は動かさない。
          const h=base.park.stemHeight(base.x+x,base.z+z)-base.y
          const cap=at[3*ids[1]+1]-Math.min(start,r[ids[1]])*Math.hypot(tx,tz)*1.06-.014
          if(y>h-.025)y=h-.029
          else if(y<h-.075)y=Math.max(y,Math.min(h-.048,cap))
        }
        pos[3*v]=x;pos[3*v+1]=y;pos[3*v+2]=z
        span=Math.max(span,Math.abs(x),Math.abs(y),Math.abs(z))
        facing[4*v]=Math.round(127*nx);facing[4*v+1]=Math.round(127*ny);facing[4*v+2]=Math.round(127*nz)
        if(tree.summer){
          facing[4*v]=Math.round(127*clamp(nx-nz*relief,-1,1))
          facing[4*v+2]=Math.round(127*clamp(nz+nx*relief,-1,1))
          seed[4*v]=12
        }
        seed[4*v+1]=Math.round(shade*255);seed[4*v+2]=Math.round(255*s/m);seed[4*v+3]=slot
        if(j&&s){const p=v-m-1;index[f]=p-1;index[f+1]=v-1;index[f+2]=p;index[f+3]=p;index[f+4]=v-1;index[f+5]=v;f+=6}
      }
    }
  }
  // 16ビットの丸めは樹高16mまで0.25mm。
  const scale=Math.max(16,span),packed=new Int16Array(verts*3)
  let low=Infinity,high=-Infinity,wide=0
  for(let i=0;i<packed.length;i+=3){
    for(let k=0;k<3;k++)packed[i+k]=Math.round(pos[i+k]/scale*32767)
    low=Math.min(low,pos[i+1]);high=Math.max(high,pos[i+1]);wide=Math.max(wide,Math.hypot(pos[i],pos[i+2]))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(packed,3,true))
  g.setAttribute('facing',new T.BufferAttribute(facing,4,true))
  g.setAttribute('seedData',new T.BufferAttribute(seed,4,true))
  g.setIndex(new T.BufferAttribute(index,1))
  g.boundingSphere=new T.Sphere(new T.Vector3(0,(low+high)/2/scale,0),(Math.hypot(wide,(high-low)/2)+.4)/scale)
  g.userData.scale=scale
  return g
}

// 二つの描画で共通の頂点処理。風は幹の測点と枝先で別々に求め、間を補間して枝と葉を離さない。
const shared=`
uniform float time;
uniform vec3 viewer;
uniform vec2 limits[3];
uniform vec4 plots[SLOTS];
varying vec3 P,N;
varying vec4 leaf,detail;
varying float overlap;
vec2 wind(vec3 at,float h,float dry){
 float breeze=.42*sin(1.18*time+at.z*.221+at.x*.168)+.38*cos(.87*time+at.z*.136);
 return vec2(1.,.355)*(breeze*(.079+.024*dry)+.013*sin(time*2.7+at.x*1.81+at.z*1.024))*h*h;
}
// 枝ごとに少しずつ移る。明暗の同じ枝は、消える側と現れる側で同じ値になる。
float staged(float tone,float x){
 float t=.57*fract(tone*23.117+.41);
 return smoothstep(t,t+.43,x);
}
// 区画到着後の夏の葉。房ごとの時間差は残し、短い区間だけで一斉に変わるのを抑える。
float unfurl(float tone,float x){return mix(x,staged(tone,x),.35);}
vec3 across(vec3 d){return normalize(cross(d,abs(d.y)>.85?vec3(1.,0.,0.):vec3(0.,1.,0.)));}
void gone(){gl_Position=vec4(2.,0.,0.,1.);}
void finish(vec3 at){P=at;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}
`
// 近景の枝先の向き。基準の軸は風で動く前の枝から選び、揺れる間に葉の面が裏返らないようにする。
const twig=`
attribute vec4 root,apex;
// 葉と房で同じ割合を使う。読込からの時間で葉を別の形に取り替えない。
float folded(vec3 at,float tone){
 float t=(distance(at,viewer)-limits[0].x)/(limits[0].y-limits[0].x);
 return smoothstep(0.,1.,t+.42*(tone-.5)*t*(1.-clamp(t,0.,1.)));
}`
const frameOf=`
 int slot=int(floor(root.w));
 float tone=fract(root.w);
 vec4 plot=plots[slot];
 float dry=fract(plot.z),warm=floor(plot.z)/255.;
 vec3 d=normalize(apex.xyz-root.xyz),u=across(d),w=cross(d,u);
 float c=cos(apex.w),s=sin(apex.w),size=distance(apex.xyz,root.xyz);
 vec3 side=u*c+w*s,up=w*c-u*s;
 vec3 from=root.xyz,to=apex.xyz;
 from.xz+=wind(root.xyz,(root.y-plot.x)*plot.y,dry);
 to.xz+=wind(apex.xyz,(apex.y-plot.x)*plot.y,dry);
`
// 遠景・中景の全株と、近景の枝先の房。
const crowns=shared+twig+`
attribute vec3 limb,facing;
attribute vec4 seedData;
attribute vec4 stand,stem,foliageSeed;
uniform highp usampler2D skeleton;
uvec4 joint(int j,int row){return texelFetch(skeleton,ivec2((row%${LINE})*${JOINTS}+j,row/${LINE}),0);}
vec3 spot(uvec4 q){return vec3(q.xyz)*.001-32.;}
void main(){
 if(seedData.x>2.1){
  ${frameOf}
  float seen=plot.w*folded(root.xyz,tone);
  if(seen<=0.){gone();return;}
  overlap=seen<1.?seen-1.:0.;
  vec3 at=mix(from,to,position.z)+(side*position.x+up*position.y)*size;
  N=side*limb.x+up*limb.y+d*limb.z;
  float above=at.y-plot.x;
  at.y-=size*.07*position.z*position.z;
  leaf=vec4(1.,warm,dry,tone);
  detail=vec4(seedData.zw,above*plot.y,above);
  finish(at);
  return;
 }
 int row=int(stem.x+.5),j=int(position.x+.5),slot=int(floor(stem.y+.5));
 uvec4 q=joint(j,row);
 int k=int(q.w&63u);
 if(k==j){gone();return;}
 uvec4 e=joint(k,row);
 bool wood=seedData.x<.5;
 bool ordinary=foliageSeed.w>.5;
 float tint=ordinary?.381966*limb.z+.23:seedData.y;
 float tone=wood?.5:.22+.66*fract(tint+.618034*float(row)+.381966*float(j));
 overlap=foliageSeed.z;
 if(slot>=0){
  // 根から枝先まで同じ割合。細密側の幹と同時に、画素ごとに補い合う。
  overlap=(ordinary||wood)?plots[slot].w:unfurl(tone,plots[slot].w);
  if(overlap>=1.){gone();return;}
 }else if(overlap!=0.){
  vec2 band=limits[int(abs(overlap))-1];
  float dist=length(vec3(stand.xz-viewer.xz,max(0.,viewer.y-stand.w-2.)));
  float f=staged(tone,(dist-band.x)/(band.y-band.x));
  overlap=overlap>0.?f:f-1.;
  if(abs(overlap)>=1.){gone();return;}
 }
 vec3 a=spot(e),b=spot(q);
 vec3 d=b-a;
 float span=length(d);
 d=span>.001?d/span:vec3(0.,1.,0.);
 vec3 u=across(d),w=cross(d,u);
 float ra=float((e.w>>6u)&511u)*.0005,size=float((q.w>>6u)&511u);
 float dry=foliageSeed.y;
 vec3 from=a,to=b;
 from.xz+=wind(stand.xyz+a,a.y/stand.w,dry);
 to.xz+=wind(stand.xyz+b,b.y/stand.w,dry);
 vec3 at;
 if(wood){
  bool last=j>=${STEMS};
  float rb=last?.004:size*.0005;
  ra=(q.w>>15u)>0u?ra:min(ra,last?.011:rb*1.45);
  N=u*limb.x+w*limb.z;
  at=mix(from-d*ra*.3,to+d*rb*.3,position.y)+N*mix(ra,rb,position.y);
 }else{
  size*=.005;
  float turn=6.2831853*fract(.618034*float(row)+.754878*float(j)),c=cos(turn),s=sin(turn);
  vec3 axis=facing;
  float twist=position.y,off=position.z,spanScale=limb.y,width=size*limb.x;
  if(ordinary){
   // 全段で同じ測点から同じ向きに出る主な2房。中景ではその間の細枝だけを追加。
   bool mainPair=limb.z<1.5;
   if(mainPair){
     float z=limb.z<.5?.76:-.095;
     axis=vec3(normalize(facing.xy)*sqrt(1.-z*z),z);
     width=size*.744;spanScale=1.39;off=.24;
   }else{
     width=size*.364;spanScale=.86;off=.28;
   }
   twist=6.2831853*fract(.723*float(j)+.381966*limb.z);
  }
  vec3 g=normalize(u*(axis.x*c-axis.y*s)+w*(axis.x*s+axis.y*c)+d*axis.z);
  vec3 p=across(g),v=cross(g,p);
  float r=twist+turn;
  vec3 side=p*cos(r)+v*sin(r),n=v*cos(r)-p*sin(r);
  float t=seedData.z,x=seedData.w;
  at=to+g*size*(off+spanScale*(t-.5))+side*x*width+n*width*(x==0.?.128:.047*x*(1.-2.*t));
  at.y=max(at.y,.1);
  N=n+side*.43*x+g*(t-.38)*.65;
 }
 leaf=vec4(ordinary&&!wood?1.25:seedData.x,foliageSeed.x,dry,tone);
 detail=vec4(seedData.z,seedData.w,at.y/stand.w,at.y);
 finish(stand.xyz+at);
}`
// 近景の幹・枝と、目の前の枝先の一枚ずつの葉。
const details=shared+twig+`
attribute vec3 limb;
attribute vec4 facing,seedData;
varying float arrived;
void main(){
 arrived=1.;
 if(seedData.x<.1){
  int slot=int(seedData.w*255.+.5);
  vec4 plot=plots[slot];
  float dry=fract(plot.z),warm=floor(plot.z)/255.;
  float seen=plot.w;
  if(seen<=0.){gone();return;}
  overlap=seen<1.?seen-1.:0.;
  vec3 at=(modelMatrix*vec4(position,1.)).xyz;
  float above=at.y-plot.x;
  at.xz+=wind(at,max(0.,above)*plot.y,dry);
  N=facing.xyz;
  leaf=seedData.x>.02?vec4(-1.,warm,dry,seedData.y):vec4(0.,warm,dry,.5);
  detail=vec4(seedData.z,0.,above*plot.y,above);
  finish(at);
  return;
 }
 ${frameOf}
 if(seedData.x>1.5){
  // 夏の葉枝。影も同じ頂点を使う。風は葉柄の付け根でゼロ、葉先に向かって強める。
  float seen=unfurl(tone,plot.w);
  if(seen<=0.){gone();return;}
  overlap=seen<1.?seen-1.:0.;
  vec3 at=mix(from,to,position.z)+(side*position.x+up*position.y)*size;
  float scale=clamp(.55+1.42*size,.79,1.16);
  at+=(side*limb.x+up*limb.y+d*limb.z)*scale;
  N=side*facing.x+up*facing.y+d*facing.z;
  bool blade=seedData.x>2.5;
  if(blade)at+=N*seedData.z*seedData.z*.007*sin(time*2.7+at.x*1.81+at.z*1.024+seedData.y*3.);
  float above=at.y-plot.x;
  leaf=vec4(blade?seedData.x:-1.,warm,dry,blade?tone+.31*(seedData.y-.5):.47);
  detail=vec4(seedData.zw,above*plot.y,above);
  finish(at);
  return;
 }
 // 画素を [房, 個葉, 遠方骨格] の順に隙間なく割り当てる。
 arrived=plot.w;
 overlap=arrived*folded(root.xyz,tone);
 if(overlap>=arrived){gone();return;}
 vec3 at=mix(from,to,position.z)+(side*position.x+up*position.y)*size;
 N=side*facing.x+up*facing.y+d*facing.z;
 bool blade=seedData.x>.5;
 at.y-=size*.07*position.z*position.z;
 if(blade)at.y-=size*.135*seedData.z*seedData.z;
 if(blade)at+=N*seedData.z*seedData.z*min(.006,.018*size)*sin(time*2.7+at.x*1.81+at.z*1.024+seedData.y*3.);
 float above=at.y-plot.x;
 leaf=vec4(blade?2.+seedData.x:-1.,warm,dry,blade?tone+.28*(seedData.y-.5):.47);
 detail=vec4(seedData.zw,above*plot.y,above);
 finish(at);
}`
export const vertexShaders={crowns,details}

const quad=[[0,-1],[0,1],[1,1],[1,-1],[.47,0]],sheet=[0,1,4,1,2,4,2,3,4,3,0,4]
function assemble(columns,index){
  const g=new T.InstancedBufferGeometry()
  for(const [name,size,data]of columns)g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index)
  g.instanceCount=0
  return g
}
// 段ごとの細かさ。枝の角数、描く幹の節、枝先の枝の有無、一群の房の [向きの開き, 中心のずれ, 長さ, 幅]。
const levels=[
  {sides:5,stems:STEMS,ends:3,fan:[[.35,.3,1.16,.57],[1.25,.36,1.1,.55],[1.35,.36,1.08,.55],[1.95,.26,1.02,.54],[.9,.42,.98,.5]]},
  {sides:3,stems:STEMS,ends:3,fan:[[.6,.24,1.5,.8],[1.6,.24,1.42,.78]]},
  {sides:3,stems:FAR_STEMS,ends:0,flat:true,fan:[[.75,.2,1.55,.8],[1.75,.16,1.5,.78]]}
]
export function crownShape(level){
  const {sides,stems,ends,fan,flat}=levels[level],position=[],limb=[],facing=[],seed=[],index=[]
  function tube(j,m){
    const k=position.length/3
    for(let e=0;e<2;e++)for(let i=0;i<=m;i++){
      const t=tau*i/m
      position.push(j,e,0);limb.push(Math.cos(t),0,Math.sin(t));facing.push(0,0,0);seed.push(0,.5,i/m,0)
    }
    for(let i=0;i<m;i++)index.push(k+i,k+i+1,k+m+1+i,k+m+1+i,k+i+1,k+m+2+i)
  }
  for(let j=1;j<stems;j++)tube(j,sides)
  if(ends)for(let j=STEMS;j<JOINTS;j++)tube(j,ends)
  const rand=random(5521+level)
  for(let j=STEMS;j<JOINTS;j++)fan.forEach(([open,off,long,wide],i)=>{
    const a=2.39996*i+j*1.7,k=position.length/3,tone=rand(),twist=tau*rand()
    for(const [along,x]of flat?quad.slice(0,4):quad){
      position.push(j,twist,off);limb.push(wide,long,i)
      facing.push(Math.sin(open)*Math.cos(a),Math.sin(open)*Math.sin(a),Math.cos(open));seed.push(2,tone,along,x)
    }
    for(const i of flat?[0,1,2,0,2,3]:sheet)index.push(k+i)
  })
  const g=assemble([['position',3,position],['limb',3,limb],['facing',3,facing],['seedData',4,seed]],index)
  // tree-view.js の視野判定。葉の房と風まで含めた球。
  g.userData.bounds=(a,k,s,i)=>{const h=a[k+3];s[i]=a[k];s[i+1]=a[k+1]+h*.5;s[i+2]=a[k+2];s[i+3]=Math.hypot(a[k+7],h*.5+.9)+.35}
  return g
}
// 共通の葉序。実測は節まで、節から出る小枝・葉は夏の広葉の近似。
// 座標は葉枝の長さを1とした局所系。中距離の輪郭と近距離の個葉で同じ葉柄を使う。
const breadth=.39,span=1.16
const blades=Array.from({length:9},(_,i)=>{
  const sign=i%2?-1:1
  const angle=sign*(1.15-.052*i+.12*Math.sin(i*3.8))
  return {foot:.058+.091*i+.014*Math.sin(i*4.4),u:Math.sin(angle),v:Math.cos(angle),
    length:.355+.041*Math.sin(i*2.57+.4)-.058*(i/8)**4,
    width:.087+.012*Math.cos(i*4.33),tone:.48+.31*Math.sin(1.81*i+.43)}
})
// 軸に沿った色・向き・被覆。1枚の葉の縁を閉じてから縮小する。外部画像は不要。
export function shootField(){
  const n=128,buf=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=((i+.5)/n*2-1)*breadth,y=(j+.5)/n*span,k=(j*n+i)*4
    if(y<=1&&Math.abs(x)<.011-.007*y)buf.set([255,18,128,128],k)
    for(const b of blades){
      const along=(x*b.u+(y-b.foot)*b.v)/b.length
      if(along<0||along>1)continue
      const side=(x*b.v-(y-b.foot)*b.u)/b.width,t=(along-.085)/.915
      const width=Math.max(.045,4.14*t*(1-t)*(1.12-.25*t))
      if(Math.abs(side)>width)continue
      buf[k]=255
      buf[k+1]=t<0?18:Math.round(255*(.21+.51*b.tone+.16*t))
      buf[k+2]=Math.round(128+89*b.u-26*side)
      buf[k+3]=Math.round(128+103*b.v)
    }
  }
  const tex=new T.DataTexture(buf,n,n)
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}
const vector=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// 主軸と2本の側軸。面の交差で十字を作らず、側軸は実際の分岐点で向きを変える。
const shoots=[[0,0,0,1,1],[.24,2.16,.94,.74,.95],[.52,4.59,1.08,.63,.86]].map(([start,angle,open,length,width])=>{
  const radial=vector(Math.cos(angle),Math.sin(angle),0)
  const stem=radial.clone().multiplyScalar(Math.sin(open));stem.z=Math.cos(open)
  const transverse=radial.clone().multiplyScalar(Math.cos(open));transverse.z=-Math.sin(open)
  if(start)transverse.applyAxisAngle(stem,.66)
  const normal=stem.clone().cross(transverse)
  const at=(x,t,lift=0)=>vector(0,0,start).addScaledVector(stem,t*length)
    .addScaledVector(transverse,x*width).addScaledVector(normal,lift*width)
  return {at,normal,transverse,stem,width,length}
})
function shootGeometry(position,limb,facing,seed,index){
  const cols=[['position',3,position],['limb',3,limb],['seedData',4,seed]]
  if(facing)cols.push(['facing',4,facing])
  const g=assemble(cols,index)
  // 房まで絞ると複製用と境界球用に携帯で約1MB増える。視野判定は従来どおり個葉だけ。
  if(!facing)return g
  let extent=0
  for(let i=0;i<position.length;i+=3)extent=Math.max(extent,Math.hypot(position[i],position[i+1],position[i+2]-.5))
  // 株の全ての向きと風を含む。
  g.userData.bounds=(a,k,s,i)=>{
    const x=a[k+4]-a[k],y=a[k+5]-a[k+1],z=a[k+6]-a[k+2]
    s[i]=a[k]+x*.5;s[i+1]=a[k+1]+y*.5;s[i+2]=a[k+2]+z*.5
    s[i+3]=extent*Math.hypot(x,y,z)+.34
  }
  return g
}
export function sprayShape(){
  const position=[],limb=[],seed=[],index=[]
  for(const [i,{at,normal,transverse,stem}]of shoots.entries()){
    const k=position.length/3,steps=i?1:2
    for(let j=0;j<=steps;j++)for(const side of [-1,1]){
      const t=j/steps
      const point=at(side*breadth,t*span)
      const n=normal.clone().addScaledVector(transverse,.35*side).addScaledVector(stem,.44*(t-.4))
      position.push(...point.toArray());limb.push(...n.toArray())
      seed.push(2.25,.5,t,side)
    }
    for(let j=k;j<k+2*steps;j+=2)index.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  return shootGeometry(position,limb,null,seed,index)
}
export function leafShape(){
  const position=[],limb=[],facing=[],seed=[],index=[]
  function put(p,n,kind,tone,t,x){
    const k=position.length/3
    position.push(...p.toArray());limb.push(0,0,0);facing.push(...n.toArray(),0)
    seed.push(kind,tone,t,x)
    return k
  }
  for(const [i,{at,normal,transverse,stem,width}]of shoots.entries()){
    const start=position.length/3
    for(let j=0;j<2;j++)for(let k=0;k<3;k++){
      const a=tau*k/3
      const n=normal.clone().multiplyScalar(Math.cos(a)).addScaledVector(transverse,Math.sin(a))
      put(at(0,j).addScaledVector(n,width*(j?.0028:.009)),n,.25,.5,k/3,0)
      if(j){
        const a=start+k,b=start+(k+1)%3
        index.push(a,b,a+3,a+3,b,b+3)
      }
    }
    for(const [j,b]of blades.entries()){
      const tilt=Math.sin(2.62*j+3.4*i),curl=.031+.014*Math.cos(j*3+i)
      const along=transverse.clone().multiplyScalar(b.u).addScaledVector(stem,b.v)
      const across=transverse.clone().multiplyScalar(b.v).addScaledVector(stem,-b.u)
      const base=b.length*.085
      const stemPoint=(x,t)=>at(b.u*t+b.v*x,b.foot+b.v*t-b.u*x)
      const foot=put(at(0,b.foot),normal,.25,.5,0,0)
      for(const x of [-.004,.004])put(stemPoint(x,base),normal,.25,.5,1,0)
      index.push(foot,foot+1,foot+2)
      const first=foot+3
      // 主脈の両側を反らせる。葉柄では変位をゼロにし、風で付け根が離れないようにする。
      for(const [t,x]of [[0,0],[.27,-.86],[.56,-1],[.79,-.66],[1,0],[.79,.63],[.56,.99],[.27,.85],[.48,0]]){
        const q=base+(b.length-base)*t,side=b.width*x
        const lift=.024*Math.abs(x)-curl*t*t+.035*tilt*x*t
        const p=at(b.u*q+b.v*side,b.foot+b.v*q-b.u*side,lift)
        const n=normal.clone().addScaledVector(across,-.29*x-.38*tilt*t).addScaledVector(along,6*curl*t).normalize()
        put(p,n,.96+.12*b.tone,b.tone,t,x)
      }
      for(let k=0;k<8;k++)index.push(first+k,first+(k+1)%8,first+8)
    }
  }
  return shootGeometry(position,limb,facing,seed,index)
}
