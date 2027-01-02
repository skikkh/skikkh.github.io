import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {rays} from './night-rays.js'
import {pulse,pulseGLSL} from './night-pulse.js'
import {golden} from './golden.js'
import {encore} from './encore.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const total=4000
// 位置と機体の対応は別々に読む。対応のない光は元の位置で消灯する。
function paths(raw){
  const v=new DataView(raw),offsets=new Uint32Array(2376)
  let count=0
  for(let p=0;p<v.byteLength;){
    const n=v.getUint16(p,true)
    if(n>2000||p+2+n*11>v.byteLength)throw Error('飛行データの長さ')
    offsets[count++]=p+2;p+=2+n*11
  }
  if(count!==offsets.length)throw Error('飛行データの時間')
  const seen=new Uint8Array(2000),power=Float64Array.from({length:256},(_,i)=>(i/255)**2)
  // 1組12成分（両端の位置と色）。補間前の値は倍精度のままにし、欠けた側は同じ位置で消灯。
  function point(out,k,o,n,j,lit){
    const f=o+j*2,p=o+n*8+j
    out[k]=v.getInt16(f+n*2,true)/32-150
    out[k+1]=v.getInt16(f+n*4,true)/32+150
    out[k+2]=v.getInt16(f+n*6,true)/32+500
    out[k+3]=lit?power[v.getUint8(p)]:0
    out[k+4]=lit?power[v.getUint8(p+n)]:0
    out[k+5]=lit?power[v.getUint8(p+2*n)]:0
  }
  return (i,out)=>{
    const a=offsets[i],b=offsets[Math.min(i+1,count-1)]
    const na=v.getUint16(a-2,true),nb=v.getUint16(b-2,true)
    seen.fill(0,0,na)
    let k=0
    for(let j=0;j<nb;j++){
      const prev=a===b?j:v.getUint16(b+2*j,true)
      if(prev===65535)point(out,k,b,nb,j,false)
      else if(prev<na){point(out,k,a,na,prev,true);seen[prev]=1}
      else continue
      point(out,k+6,b,nb,j,true)
      k+=12
    }
    for(let j=0;j<na;j++)if(!seen[j]){
      point(out,k,a,na,j,true)
      point(out,k+6,a,na,j,false)
      k+=12
    }
    return k/12
  }
}
// 終幕の隣り合う二標本を逆送りでも再利用。色の補正は読み出し時に一度だけ適用する。
function finale(end,apply){
  const cache=[null,null],indices=[-1,-1]
  function sample(i){
    const k=i&1
    if(indices[k]!==i){
      const points=end.sample(i)
      apply.tone(i,points)
      cache[k]=points;indices[k]=i
    }
    return cache[k]
  }
  // encore の座標は符号付き16ビットの1/64。探索する隣のセルまで含めてキーの絶対値は12900以下。
  const buckets=new Int16Array(25801),next=new Int16Array(3000),used=new Uint8Array(3000)
  const r=.324,key=p=>12900+(Math.floor(p[1]/r)>>4)*128+(Math.floor(p[0]/r)>>4)
  function point(out,k,p,lit){
    out[k]=p[0];out[k+1]=p[1];out[k+2]=p[5]
    out[k+3]=lit?p[2]:0;out[k+4]=lit?p[3]:0;out[k+5]=lit?p[4]:0
  }
  // 593.75秒で前半の最終点を静止させず、594秒の最初の標本まで同じ会場座標でつなぐ。
  // 両方にある25点は一対一。片側だけに写った光はその場で点灯・消灯する。
  function join(n,out){
    const b=sample(0)
    used.fill(0,0,n)
    let count=n
    for(const p of b){
      const [x,y,z]=end.absolute(p[0],p[1],p[5])
      let best=-1,d=3.5**2
      for(let j=0;j<n;j++){
        if(used[j])continue
        const k=j*12,dist=(x-out[k])**2+(y-out[k+1])**2+(z-out[k+2])**2
        if(dist<d){best=j;d=dist}
      }
      const k=(best<0?count++:best)*12
      if(best<0){
        out[k]=x;out[k+1]=y;out[k+2]=z
        out[k+3]=out[k+4]=out[k+5]=0
      }else used[best]=1
      out[k+6]=x;out[k+7]=y;out[k+8]=z
      out[k+9]=p[2];out[k+10]=p[3];out[k+11]=p[4]
    }
    for(let j=0;j<n;j++)if(!used[j])out.fill(0,j*12+9,j*12+12)
    return count
  }
  function read(i,out){
    const a=sample(i),b=sample(i+1)
    if(a.length===end.stable&&b.length===end.stable){
      for(let j=0;j<a.length;j++){
        point(out,12*j,a[j],true)
        point(out,12*j+6,b[j],true)
      }
      return a.length
    }
    // 後ろからつなぎ、等距離の候補は元の配列と同じ順に比較する。
    buckets.fill(-1);used.fill(0,0,b.length)
    for(let j=b.length-1;j>=0;j--){
      const cell=key(b[j])
      next[j]=buckets[cell]
      buckets[cell]=j
    }
    // 前半の誤対応除外と同じ0.25秒当たり3.5m。終幕は標本間隔が一定でなく、
    // 正面で重なっても奥行きが異なる点がある。追えない点を横切らせない。
    const limit=(14*end.interval(i))**2
    let at=0
    for(const p of a){
      const center=key(p)
      let best=-1,d=limit
      for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
        for(let m=buckets[center+128*k+j];m>=0;m=next[m]){
          if(used[m])continue
          const q=b[m],dist=(q[0]-p[0])**2+(q[1]-p[1])**2+(q[5]-p[5])**2
          if(dist<d){d=dist;best=m}
        }
      }
      point(out,at,p,true)
      point(out,at+6,best<0?p:b[best],best>=0)
      if(best>=0)used[best]=1
      at+=12
    }
    for(let j=0;j<b.length&&at<out.length;j++)if(!used[j]){
      point(out,at,b[j],false)
      point(out,at+6,b[j],true)
      at+=12
    }
    return at/12
  }
  function clear(){
    cache.fill(null);indices.fill(-1)
  }
  return {read,join,clear}
}
export async function droneSwarm(light,mobile){
  const [search,first,end,columns,apply]=await Promise.all([unpack('night-rays').then(rays),unpack('paths').then(paths),unpack('applause').then(encore),
    Promise.all([unpack('stageflight'),unpack('sky-flux')]).then(([a,b])=>golden(a,light,mobile,new Uint8Array(b))),
    unpack('night-pulse').then(pulse)])
  const geometry=new T.BufferGeometry()
  const xyz=new T.BufferAttribute(new Float32Array(total*3),3)
  const rgb=new T.BufferAttribute(new Float32Array(total*3),3)
  geometry.setAttribute('position',xyz);geometry.setAttribute('led',rgb)
  const pixel={value:1},screening={value:0},crown={value:0}
  const material=new T.ShaderMaterial({uniforms:{pixel,screening,crown,band:apply.band},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute vec3 led;varying vec3 tint;varying float coreScale;uniform float pixel;
    void main(){
      tint=led;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      float span=clamp(pixel*projectionMatrix[1][1]*3.62/gl_Position.w,7.,55.);
      gl_PointSize=span;
      // 1画素に満たない光の芯を点で拾うと、同じ光量でも画素の境で消える。
      // 画素幅の分散1/12を加えて面積積分を近似し、十分に大きい像は変えない。
      float area=span*span;
      coreScale=area/(area+(358./6.)*(1.-smoothstep(10.,16.,span)));
    }`,
   fragmentShader:`varying vec3 tint;varying float coreScale;uniform float screening; uniform float crown; uniform vec2 band;
    void main(){
      float d=length(gl_PointCoord-.5);
      // 高輝度の白は狭い発光部とその外の光芒に分ける。色付きの文字には白を混ぜない。
      float white=smoothstep(.33,.57,min(tint.r,min(tint.g,tint.b)));
      float core=coreScale*exp(-d*d*358.*coreScale);
      vec3 c=tint*((2.01-1.816*white-.315*screening)*core
                    +(.26+.228*screening)*exp(-d*d*38.)+(.043+.085*screening)*exp(-d*d*12.)
                    +white*(.32*exp(-d*d*105.)+.242*exp(-d*d*15.)));
      // 終幕は淡い点の高周波成分と、同色の光点が空間で重なる光芒を分離。
      float lum=max(tint.r,max(tint.g,tint.b));
      vec3 ratio=tint/max(.0001,lum);
      c+=screening*(.39*(lum-tint)*coreScale*exp(-d*d*332.*coreScale)+
              .142*lum*ratio*ratio*ratio*exp(-d*d*11.)*
              (1.-smoothstep(.32,.5,d))*(1.-smoothstep(.32,.88,min(ratio.x,min(ratio.y,ratio.z)))));
      ${pulseGLSL}
      // 閉幕日正面の球、木、終幕の点間の明るさに合わせる。赤い文字は青より散乱が残る。
      float redText=smoothstep(0.,.60,ratio.r-ratio.b)*(1.-smoothstep(.42,.70,lum));
      float neutral=white*smoothstep(.62,.78,min(ratio.r,min(ratio.g,ratio.b)));
      float falloff=max(max(.68*neutral,crown),max(.71*band.x,screening*(.75-.29*redText)));
      // 縦持ちの細かな文字では、1画素に収まる淡い点の裾まで削ると文字が沈む。
      float resolved=max(smoothstep(.37,.78,coreScale),smoothstep(.32,.58,lum));
      // 最小径7画素でも中心に最も近い画素を保つ。光点ごとに外周だけを同じRGB比で絞る。
      c*=1.-falloff*resolved*smoothstep(.05+.097*(1.-coreScale),.19,d);
      gl_FragColor=vec4(c,1.);
    }`})
  const swarm=new T.Group()
  const leds=new T.Points(geometry,material)
  leds.frustumCulled=false;leds.renderOrder=40
  swarm.add(leds,search.shafts,...end.objects,...columns.objects)
  swarm.frustumCulled=false
  const pairs=new Float64Array(total*12),tail=finale(end,apply)
  let index=-1,n=0,last=NaN
  function update(t,size){
    pixel.value=size
    screening.value=clamp(Math.min(t-610.,656.-t),0,1)
    // 樹冠の色補正が終わった後も開花まで点の隙間が見える。後半は徐々に戻す。
    crown.value=.52*clamp(Math.min((t-402.)/4.,(446.-t)/12.),0,1)
    end.animate(t,size)
    columns.update(t,size)
    // 共通の空・照明と画面サイズは停止中の再入場・向き変更でも更新する。
    if(t===last)return
    search.update(t)
    const frame=t<594?t*4:2376+end.clock(t)
    const i=Math.floor(frame)
    let u=frame-i
    // 協賛の表示の切替。位置が固定で片端が全消灯の標本だけ、実写の暗転まで待つ。
    if(t>=557.25&&t<557.5)u=Math.max(0,(t-557.345)/.155)
    if(t>=567&&t<567.5)u=t<567.25?Math.min(1,(t-567)/.119):Math.max(0,(t-567.434)/.066)
    if(i!==index){
      if(i<2376&&index>=2376)tail.clear()
      n=i<2376?first(i,pairs):tail.read(i-2376,pairs)
      if(i===2375)n=tail.join(n,pairs)
      index=i
      geometry.setDrawRange(0,n)
    }
    for(let j=0,k=0;j<n;j++,k+=12){
      const x=pairs[k]+u*(pairs[k+6]-pairs[k]),y=pairs[k+1]+u*(pairs[k+7]-pairs[k+1])
      const z=pairs[k+2]+u*(pairs[k+8]-pairs[k+2])
      if(i>=2376)xyz.setXYZ(j,-146-.96*x-.28*z,y,528-.28*x+.96*z)
      else xyz.setXYZ(j,x,y,z)
      rgb.setXYZ(j,pairs[k+3]+u*(pairs[k+9]-pairs[k+3]),
        pairs[k+4]+u*(pairs[k+10]-pairs[k+4]),pairs[k+5]+u*(pairs[k+11]-pairs[k+5]))
    }
    apply(t,n,rgb.array)
    last=t
    if(n){
      // drawRange に含まれない予約領域は転送しない。シークで増えた分も毎回含む。
      xyz.clearUpdateRanges()
      rgb.clearUpdateRanges()
      xyz.addUpdateRange(0,n*3)
      rgb.addUpdateRange(0,n*3)
      xyz.needsUpdate=rgb.needsUpdate=true
    }
  }
  return {swarm,update}
}
