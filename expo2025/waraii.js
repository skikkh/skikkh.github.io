// よしもと館の建築。路面と同じ位置を基準に、球面と二つの芝生の丘の下に通路を通す。
import * as T from './lib/three.module.min.js'
import {V,meshBatch,brushed,axis,attach} from './join.js'
import {ornament} from './ornament.js'
import {incandescent} from './fixtures.js'
import {farTwin} from './ext-b-far.js'
const tau=2*Math.PI,pi=Math.PI,steel=0x485552,iron=0x363b42,brace=0x92999c
const mix=(a,b,t)=>a+(b-a)*t
const clamp=k=>Math.min(1,Math.max(0,k))
const margin=z=>Math.max(1.843,.384*Math.abs(z)-.376)
let terrain
function shape(S){
  const [A,B,raw]=S.hill
  // 測点の低い裾を一律の高さで切ると斜面が階段状に欠ける。
  // 裾の2列分を平滑化して舗装へすり付け、上の傾斜と通路の線は実測を使う。
  const m=new Float32Array(raw)
  for(let l=0;l<2;l++)for(let j=1;j<B-1;j++)for(let i=1;i<A;i++){
    const k=(l*B+j)*A+i
    if(raw[k]>=380)continue
    let s=0,w=0
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      if(j+a<0||j+a>=B||i+b<0||i+b>=A)continue
      const f=(3-Math.abs(a))*(3-Math.abs(b))
      s+=f*raw[k+a*A+b];w+=f
    }
    m[k]=mix(s/w,raw[k],clamp((raw[k]-100)/280))
  }
  // 最外列は測点が路面から最大13cm浮く。外縁から2列だけを舗装に潜らせ、
  // 位置は実測のまま、描画面・側壁・歩行面に同じ補正高さを使う。
  for(let l=0;l<2;l++)for(let j=0;j<B;j++)for(let i=0;i<A;i++){
    const k=(l*B+j)*A+i,y=m[k]*.001
    const surface=y+.033*(1-clamp(y/.42))-.068*(1-clamp(y/.11))
    // 南肩は左右で白い帯の曲がりが違う。10cm地表断面から裾の折り返しを近似。
    let edge=Math.min(A-1-i,j,B-1-j)
    if(j>=B-8){
      const [u,,v]=point(i,j,l)
      const end=(l?15.4:15.7)+.5*Math.abs(Math.abs(u)-8.8)
      edge=Math.min(edge,(end-v)/.28)
    }
    m[k]=mix(Math.min(.023,surface),surface,clamp(edge*.5))
    // 手すりの下は両端とも白舗装まで下がる。地表断面から手すり脇の広がりを近似。
    const [u,,v]=point(i,j,l)
    const reach=13.9+.4*Math.max(0,Math.abs(u)-5)+Math.max(0,Math.abs(u)-7)
    const cap=Math.max(-.035,.031+.73*(reach-Math.abs(v)))
    m[k]=mix(m[k],Math.min(m[k],cap),clamp(Math.abs(v)-8.9))
  }
  function point(i,j,l){
    let v=33.6*j/(B-1)-16.8
    return [(2*l-1)*mix(margin(v),18.02,i/(A-1)),m[(l*B+j)*A+i],v]
  }
  function height(x,z){
    const dx=x-S.x,dz=z-S.z
    if(Math.abs(dx)>23||Math.abs(dz)>23)return
    const u=dx*S.n[1]-dz*S.n[0],v=dx*S.n[0]+dz*S.n[1]
    if(Math.abs(u)>18.02||Math.abs(v)>16.8)return
    const t=(v/33.6+.5)*(B-1),j=Math.min(B-2,Math.floor(t)),s=t-j
    const a=margin(33.6*j/(B-1)-16.8),b=margin(33.6*(j+1)/(B-1)-16.8)
    const w=mix(a,b,s),along=Math.abs(u)-w
    if(along<=0)return .031
    const span=(18.02-w)/(A-1),i=Math.min(A-2,Math.floor(along/span))
    const k=((u>0?B:0)+j)*A+i
    // 幅が変わる列を対角線で割る。描画する三角形の頂点から求める。
    const offset=along-span*i,lo=(18.02-a)/(A-1),hi=(18.02-b)/(A-1)
    const y=offset<=lo*(1-s)
      ?mix(m[k],m[k+A],s)+(m[k+1]-m[k])*offset/lo
      :mix(m[k+1],m[k+A],s)+(m[k+A+1]-m[k+A])*(offset-lo*(1-s))/hi
    return Math.max(.031,y)
  }
  terrain=height
  const lawn=brushed(S,[.205,.392,.327],`
    vec2 grassAt=localP.xz*.46+vec2(.051,.24)*P.y;
    vec3 meadow=texture2D(grass,grassAt).rgb;
    float pitchL=abs(fract(localP.x*.48+.492)-.5);
    float jointL=(1.-smoothstep(.0003,.0025+.7*fwidth(localP.x),pitchL))*(1.-smoothstep(13.,26.,dist));
    // 斜面は粒状の仕上げ。草地用の濃淡を弱め、近くの粒の明暗と列の目地を残す。
    float rubberL=texture2D(grain,localP.xz*1.39+P.yy*.57).r;
    base*=.853+meadow*.244+sampleGrit*.102+.154*(rubberL-.43)-.052*jointL;
    base*=.65+.35*smoothstep(8.84,11.03,length(localP.xz));
    n=normalize(n+vec3(meadow.gb-.37,meadow.g-.36)*.088);
    gloss=.008;
  `,`
    result+=base*mix(.071,.294*smoothstep(.031,.42,P.y),power)*(.48+.52*smoothstep(9.,15.,length(localP.xz)));
  `,10)
  const cliff=brushed(S,[.099,.233,.183],`
    float lineL=abs(fract(localP.z*.993)-.5);
    base*=.961+.139*sampleGrit.r-.235*(1.-smoothstep(.001,.004+fwidth(localP.z),lineL));
  `,'result+=power*base*vec3(.28,.35,.32);')
  for(let l=0;l<2;l++){
    let pos=[],idx=[],side=[],edges=[]
    for(let j=0;j<B;j++)for(let i=0;i<A;i++){
      let k=j*A+i,[x,y,z]=point(i,j,l)
      pos.push(x,y,z)
      if(i&&j)idx.push(k,k-1,k-A,k-A,k-1,k-A-1)
      if(i===0){
        side.push(x,-.06,z,x,y,z)
        if(j){let h=2*j;edges.push(h-2,h-1,h,h,h-1,h+1)}
      }
    }
    for(let [q,r,t]of [[pos,idx,lawn],[side,edges,cliff]]){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(q,3))
      g.setIndex(r)
      attach(S,t===lawn?'左右の丘':'客用通路の側壁',g,t)
    }
  }
}
export const laughterGround=(x,z)=>terrain?.(x,z)

function membrane(S){
  // 点群の色境界は球面の経度で扱う。内外から透過する光に強い方向性がある。
  const mat=brushed(S,[.835,.245,.143],`
    vec3 locus=localP-vec3(.0,10.191,0.);
    float latitude=locus.y;
    float turnL=atan(abs(locus.x)+.000001,abs(locus.z)+.000002);
    float heightL=localP.y;
    float areaL=turnL*9.581;
    float wPanel=abs(fract(areaL/1.003)-.5);
    float grainL=texture2D(grain,vec2(areaL*.147,heightL*.827)).r;
    float seamL=(1.-smoothstep(.001,.006+fwidth(areaL),wPanel))*min(1.,.021/(.0001+fwidth(areaL)));
    float panelL=.038*cos(6.264*areaL+.094*sin(heightL*3.83));
    float creaseL=.102*sin(areaL*47.2+sin(heightL*.56)*2.3+sin(areaL*19.1))*exp(-abs(heightL-3.3)*1.42);
    float notchL=areaL-3.026;
    float qMouth=length(vec2(notchL*.874,heightL-9.204))-2.639;
    float lineL=heightL>9.204?heightL-(10.686+.427*areaL):5.34+.341*areaL-heightL;
    float joinL=heightL>9.204?1.829:4.071;
    float rimL=mix(lineL,qMouth,smoothstep(joinL-.179,joinL+.16,areaL));
    float browL=length(vec2(max(0.,abs(areaL-3.91)-1.638),heightL-15.584+.127*(areaL-3.666)*(areaL-3.666)))-.36;
    float dpL=max(fwidth(heightL),fwidth(areaL));
    float lightArea=1.-smoothstep(-dpL*.59,.01+dpL*.59,min(browL,rimL));
    base=mix(base,vec3(.747,.764,.774),lightArea);
    base*=.956+.082*grainL-.121*seamL-.056*panelL+.072*creaseL;
    vec3 axisL=normalize(vec3(locus.z,.001,-locus.x));
    n=normalize(n+axisL*(panelL+creaseL+grainL*.017));
    gloss=.083;
  `,`
    vec3 alight=vec3(1.,.402,.142);
    float whiteL=lightArea;
    float focusL=exp(-.227*pow(abs(areaL-1.61),2.)-.781*pow(abs(heightL-9.934),2.));
    float eastL=exp(-.172*pow(abs(areaL-7.58),2.)-.288*pow(abs(heightL-8.81),2.));
    float caveL=smoothstep(2.23,6.65,heightL);
    vec3 spreadL=mix(vec3(.607,.213,.103),vec3(.446,.437,.403),whiteL);
    float washL=exp(-.029*(heightL-9.491)*(heightL-9.491));
    vec3 lightL=spreadL*(.096+.142*caveL+.793*washL)*(.714+.372*cos(turnL*1.92));
    lightL+=alight*eastL*vec3(1.,1.087,.97)*.491+pow(eastL,6.1)*vec3(.39,.335,.275);
    lightL+=vec3(.853,.774,.67)*focusL*whiteL;
    lightL+=vec3(.079,.077,.077)*whiteL*washL;
    lightL*=.9+.122*grainL-.16*seamL+.082*creaseL;
    float poleL=pow(1.-sat(abs(dot(n,view))),3.);
    result+=vec3(.185,.168,.12)*(.13+focusL*.65+eastL*.582)*(.46+whiteL)*(1.-power);
    result=mix(result,result*.416+lightL*mix(.298,.927,caveL)+poleL*vec3(.049,.066,.117),power);
  `,10)
  const radius=S.radius
  const [xc,yc,zc]=S.center
  const G=ornament(S,'球面膜と裾の返し',mat)
  // 球の下側は通行できるアーチ。低い位置では室内天井につながるように膜の曲率を抑える。
  G.grid(152,88,(u,v)=>{
    const a=u*tau,b=mix(-.952,pi/2-.00003,v),r=radius*Math.cos(b)
    return [xc+r*Math.sin(a),yc+radius*Math.sin(b),zc+r*Math.cos(a)]
  },0xffffff,true)
  G.grid(152,16,(u,v)=>{
    const a=u*tau,r=radius*Math.cos(.952)*(1-v)
    return [xc+r*Math.sin(a),yc-radius*Math.sin(.952)+.194*v*v,zc+r*Math.cos(a)]
  },0xffffff,true)
  G.end()
}

function railings(S,block){
  const {box,pipe,metal,beam,lens}=S
  const emerald=0x22614c,grail=0x386952
  for(const sign of [-1,1]){
    const x=side=>sign*side
    const arc=1.273
    for(let j=0;j<=12;j++){
      const a=-arc+2*arc*j/12
      const p=V(x(8.887*Math.cos(a)),3.726,8.887*Math.sin(a))
      pipe(p.x,4.474,p.z,.054,1.512,.054,steel)
      let line=V(x(8.337*Math.cos(a)),3.86,8.337*Math.sin(a))
      if(j){
        const b=a-2*arc/12
        let old=V(x(8.887*Math.cos(b)),3.726,8.887*Math.sin(b))
        for(let y of [3.89,4.971,5.168])metal.bar(old.clone().setY(y),p.clone().setY(y),.033,grail)
        for(let i=1;i<=9;i++){
          const q=p.clone().lerp(old,i/10)
          metal(q.x,4.463,q.z,.011,1.134,.011,grail)
        }
        block(old.x,old.z,p.x,p.z,.247)
      }
      if(j%2){
        const b=Math.atan2(line.x,line.z)
        metal(line.x,4.32,line.z,.361,.273,.312,iron,b)
        lens(line.x,4.359,line.z,.293,.144,.314,0xffdf9b,b)
      }
    }
    // 坂の端には連続する手すり、踊り場は小口に沿う。
    for(const side of [-1,1]){
      let prev=null
      for(let j=0;j<11;j++){
        const z=side*mix(5.91,13.9,j/10),u=sign*(margin(z)+.092)
        const h=terrain(S.x+u*S.n[1]+z*S.n[0],S.z-u*S.n[0]+z*S.n[1])
        const p=V(u,h+.983,z)
        pipe(u,h+.469,z,.055,1.048,.055,emerald)
        if(prev){
          for(let l of [0,.544])metal.bar(prev.clone().setY(prev.y-l),p.clone().setY(p.y-l),.049,grail)
          for(let i=1;i<=5;i++){
            const q=prev.clone().lerp(p,i/6)
            metal(q.x,q.y-.458,q.z,.012,.902,.012,emerald)
          }
          block(prev.x,prev.z,u,z,.178)
        }
        prev=p
      }
      const dz=side*6.23
      for(let i=0;i<3;i++){
        let z=dz+side*(1.23+i*.611)
        const u=x(margin(z)-.029)
        metal(u,3.452,z,.287,.185,.195,0x303c42,-side*sign*.326,-.424)
        lens(u-sign*.107,3.385,z,.088,.02,.142,0xffeda3,-side*sign*.326,-.424)
        beam(u-.166*sign,3.278,z,.183,[1.373,.997,.618],3.316,.412,[-sign*.41,-.886,0],.308)
      }
    }
    box(x(1.828),1.496,0,.058,3.004,11.4,0x393342)
    for(const side of [-1,1]){
      let z=side*5.56
      const q=axis(S,x(1.808),z,x(2.68),side*7.71)
      q.box(q.len*.5,1.549,0,q.len,3.143,.07,0x393342)
    }
    // 透過屋根の周縁支持部
    for(let j=-12;j<12;j++){
      let a=arc*j/12,b=arc*(j+1)/12,d=7.611
      const q=axis(S,x(d*Math.cos(a)),d*Math.sin(a),x(d*Math.cos(b)),d*Math.sin(b))
      q.box(q.len*.5,4.011,0,q.len+.012,1.045,.218,0x396851)
      q.metal(q.len*.5,4.549,0,q.len,.079,.248,steel)
    }
  }
  const red=brushed(S,[.872,.178,.077],'','result+=vec3(.132,.026,.011)*(.218+power);')
  const fill=ornament(S,'通路の赤い膜天井',red)
  for(let sign of [-1,1]){
    fill.grid(30,24,(u,v)=>{
      const z=sign*(2.63+v*5.04),x=(2*u-1)*(margin(z)+.153)
      const y=Math.max(2.313,S.center[1]-Math.sqrt(Math.max(0,S.radius**2-x*x-z*z))-.024)
      return [x,y,z]
    },0xffffff)
    const q=V(.06,2.315,sign*2.634)
    metal(q.x,q.y,q.z,3.705,.051,.105,0x642d31)
    box(0,2.466,sign*1.917,3.72,.21,1.449,0x262535)
    lens(0,2.298,sign*1.92,.524,.027,.092,0xffeace)
    beam(0,2.21,sign*1.92,.732,[1.52,1.288,1.018],4.297,.736,[0,-1.,0],.737)
  }
  fill.end()
  pipe(-.091,1.318,0,.576,2.652,.576,0xeae8df)
  S.disk(-.091,.052,0,.649,.093,.649,0x4e545a)
  block(-.091,0,-.091,0,.549)
}
export const plazaLights=[[-6.94,-16.58],[6.84,-16.72],[-20.8,-11.64],[-20.74,.35],[-20.54,12.19],[20.71,-.18],[20.29,11.49],[21.3,-12.64]]
function spots(S,block){
  const {metal,pipe}=S
  const positions=plazaLights
  const bulbs=meshBatch(S,incandescent(S.light,[1.,.828,.698],4.269,.491),new T.CylinderGeometry(.5,.5,1,16))
  positions.forEach(([x,z],i)=>{
    const y=6.768
    const q=axis(S,x,z,x-z,z+x)
    pipe(x,3.832,z,.123,7.683,.123,iron)
    // 根元は座板の無い太い管。約2.4mから上が細い（協会の360度実写 714、715、716番）
    pipe(x,1.2,z,.203,2.4,.203,iron)
    pipe(x,2.42,z,.176,.05,.176,iron)
    pipe(x,.08,z,.207,.16,.207,0x1d1f22)
    if(i===5){
      // リングの側に付く黒い箱
      const c=.548,s=.836,g=axis(S,x,z,x+S.n[1]*c-S.n[0]*s,z+S.n[0]*c+S.n[1]*s)
      g.metal(.12,.915,-.03,.07,.51,.165,0x1f2226);g.metal(.157,1.13,-.03,.006,.022,.022,0x9ba1a4);g.metal(.157,.7,-.03,.006,.022,.022,0x9ba1a4)
    }
    // 通れる所の判定は、位置を直す前のまま
    {const [u,v]=i===7?[21.59,-12.73]:[x,z];block(u,v,u,v,.3)}
    for(let j=0;j<5;j++){
      const yy=y+(j-2)*.429
      q.metal(0,yy-.09,0,.691,.065,.092,iron)
      for(let s of [-1,1]){
        const k=s*.244
        const angle=.282+(j-2)*.083
        q.metal(k,yy+.005,.019,.199,.172,.258,iron,0,-angle)
        q.put(pipe,k,yy+.038,.121,.221,.218,.221,0x232633,s*.082,pi/2-angle)
        q.put(bulbs,k,yy+.038+.111*Math.sin(angle),.121+.111*Math.cos(angle),.16,.012,.16,0xfff0cf,s*.082,pi/2-angle)
      }
    }
  })
  bulbs.add()
}
// 地図から通路に着いたとき、区画40を読んでいる間も丘と赤い天井を残す。
// 区画40の2メッシュで西側のよしもとは先頭に連続する。別棟との間は34m以上。
// 原本の並びが変わった場合は、片方だけを切り替えない。
function entryView(S,low){
  if(!low)return
  const spans=[]
  for(const [label,count,total] of [['',96,149],['2-1-0',978,4857]]){
    const g=low.find(m=>m.userData.group===+S.group&&m.userData.label===label)?.geometry
    if(g?.index?.count!==total*3||g.drawRange.start||g.drawRange.count!==Infinity)return
    const p=g.attributes.position,start=count*3
    for(let i=0;i<g.index.count;i++)
      if((p.getX(g.index.getX(i))< -310)!==(i<start))return
    spans.push([g,start])
  }
  let opened=false
  S.commonsNear=pos=>{
    const dx=pos.x-S.x,dz=pos.z-S.z
    const u=dx*S.n[1]-dz*S.n[0],v=dx*S.n[0]+dz*S.n[1]
    const near=pos.y<3.143&&Math.abs(v)<=16.8&&Math.abs(u)<=margin(v)
    if(opened!==near){
      for(const [g,start] of spans)g.setDrawRange(near?start:0,Infinity)
      farTwin(40,near)
      opened=near
    }
    return near
  }
}
export function waraii(S,block,low){
  entryView(S,low)
  shape(S)
  membrane(S)
  railings(S,block)
  spots(S,block)
}
