// よしもと館の屋外広場。屋根全体を支持する立体トラスと床の同心円。
// 舞台前縁と床の入口は高さ判定にも同じ座標を使用する。
import * as T from './lib/three.module.min.js'
import {V,axis,attach,brushed,meshBatch} from './join.js'
import {ornament} from './ornament.js'
import {incandescent} from './fixtures.js'
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
const dark=0x24252a,steel=0x707878,alloy=0x8b9496,frame=0x515955,white=0xeeeae2,green=0x157156,iron=0x35393e
const bound=(a,b,x)=>Math.max(a,Math.min(b,x))
const center=.28,cz=27.748
function apron(x){
  const base=37.604-.0502*x*x
  return x<=7?base:35.144-.36*(x-7)+.141*(x-7)**2
}
function round(x,z){return Math.hypot(x-center,z-cz)}
let level
export const stageGround=(x,z)=>level?.(x,z)
function setFloor(S){
  level=(x,z)=>{
    const dx=x-S.x,dz=z-S.z
    if(dx>18||dx< -34||dz<0||dz>54)return
    const u=dx*S.n[1]-dz*S.n[0],v=dx*S.n[0]+dz*S.n[1]
    if(v<6.11||v>45.62||u< -12.111||u>11.462)return
    if(v<16.32&&Math.abs(u)>Math.max(1.833,.384*v-.38))return
    const gap=v-apron(u),d=round(u,v)
    if(d<1.32)return .872
    if(d<2.887)return .441
    if(v>16.27&&gap>0)return .03+.154*Math.min(8,Math.ceil(gap/.318))
    return .029
  }
}
// 大成建設の平面図、会期中の938・716・717、10cm地表断面。
// 丘側の白い帯の内縁を通る片側の曲線。中央の通路で左右が滑らかにつながる。
// 頂点ごとに距離を持たせ、近づいても帯の輪郭が画像の解像度で崩れないようにする。
function waveGround(S,material){
  const curve=new T.CatmullRomCurve3([
    [-3,-12.21],[0,-11.68],[3,-12.21],[6.55,-13.96],[9.23,-15.22],
    [11.37,-15.61],[12.92,-14.83],[13.48,-12.84],[13.26,-9.04],
    [13.67,-6.44],[15.05,-4.22],[17.51,-2.02],[18.36,-.12],
    [17.66,1.84],[15.55,3.82],[13.95,6.09],[13.51,8.31],[13.92,11.28],
    [14.81,15.38],[14.54,17.07],[13.37,17.8],[11.55,17.64],
    [8.13,16.17],[5.65,15.18],[2.55,14.41],[0,14.23],[-2.55,14.41]
  ].map(([x,z])=>V(x,0,z)))
  const outline=curve.getPoints(130)
  function verge(u,v){
    let best=1e4,side=1
    const x=Math.abs(u+.18)
    for(let j=1;j<outline.length;j++){
      const a=outline[j-1],b=outline[j]
      const dx=b.x-a.x,dz=b.z-a.z,px=x-a.x,pz=v-a.z
      const k=bound(0,1,(dx*px+dz*pz)/(dx*dx+dz*dz))
      const d=(px-dx*k)**2+(pz-dz*k)**2
      if(d<best){
        best=d
        side=dz*px-dx*pz<0?-1:1
      }
    }
    return side*Math.sqrt(best)
  }
  const floor=ornament(S,'丘からアシタ広場へ続く緑白の舗装',material)
  // リング側は歩道に沿う弧。西はPASONAに接する直線。背後はステージの脇で曲がる。
  function strip(from,to,left,n,m){
    floor.grid(n,m,(i,j)=>{
      const z=from+(to-from)*j
      const right=361.77866-Math.sqrt(339.81**2-(z-17.32)**2)
      const x=left+(right-left)*i
      return [x,.031,z]
    },white)
  }
  strip(-18.08,21.4,-21.94,82,76)
  strip(21.4,33.18,-21.94,76,3)
  strip(33.18,40.16,-12.29,20,2)
  strip(40.16,48.64,6.93,12,2)
  const mesh=floor.end(),geo=mesh.geometry,p=geo.attributes.position
  const uv=new Float32Array(2*p.count)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    uv[2*i+1]=z>21.41?10:verge(x,z)
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
}
function plaza(S,block){
  setFloor(S)
  const material=brushed(S,[1,1,1],`
    vec2 dk=localP.xz-vec2(.28,27.748);
    // 波形と舞台の同心円の近い方。東の一番奥では白線がステージの袖と平行に伸びる。
    float ringW=(length(dk)-.036)*3.684;
    float hillW=(U.y-.625)*3.531;
    float lineW=ringW-50.265482;
    if(dk.x>4.5 && dk.y>2.){
      vec2 arcW=vec2(dk.x-6.88,max(0.,11.18-dk.y));
      float bendW=(length(arcW)-3.13)*3.58-12.566371;
      lineW=mix(lineW,bendW,smoothstep(4.4,8.6,dk.y)*smoothstep(6.2,8.1,dk.x));
    }
    // 同心円と波の折返しで角が立たないように合流部だけをつなぐ。
    float turnW=max(0.,1.-abs(lineW-hillW)/6.);
    float dW=mix(min(lineW,hillW)-1.5*turnW*turnW,lineW,smoothstep(20.,21.35,localP.z));
    float aaW=clamp(fwidth(dW)*.57,.014,1.68);
    float bladeX=smoothstep(-aaW,aaW,cos(dW));
    // 山裾を無地の帯で受ける。通り抜ける軒下は白線を続ける。
    float solidW=1.-smoothstep(-.49,-.13,U.y);
    float laneW=smoothstep(0.,.05,abs(localP.x)-max(1.837,.384*abs(localP.z)-.39));
    bladeX*=1.-solidW*laneW;
    float dirtX=smoothstep(.29,.76,texture2D(grain,localP.xz*.156).r);
    base=mix(vec3(.154,.427,.353),vec3(.865,.862,.827),bladeX);
    base*=.868+sampleGrit.r*.122+.102*dirtX;
    base*=.76+.24*smoothstep(.2,6.,abs(dk.x)+abs(dk.y));
    gloss=.025;
  `,`
    float poolSt=exp(-.029*pow(abs(localP.z-36.),2.))*(.571+.429*cos(localP.x*1.27));
    result+=base*vec3(.533,.488,.431)*(.14+power*(1.142+.341*poolSt));
    result*=.62+.38*smoothstep(6.3,13.2,length(localP.xz));
  `)
  waveGround(S,material)
  const o=ornament(S,'パネルを分割した同心円の小舞台')
  for(let [rad,y,prev,d,tint]of [[2.923,.427,.029,.041,green],[1.361,.868,.429,.037,white]]){
    o.grid(96,3,(u,v)=>[center+cos(u*tau)*rad,prev+v*(y-prev),cz+sin(u*tau)*rad],tint,true)
    o.grid(96,4,(u,v)=>[center+cos(u*tau)*v*rad,y,cz+sin(u*tau)*v*rad],white,true)
    for(let i=0;i<24;i++){
      const a=tau*i/24
      S.metal(center+rad*cos(a),.5*(y+prev),cz+rad*sin(a),.011,y-prev,.014,alloy,-a)
    }
    S.unit(center,y-.081,cz,2*rad+.012,d*.582,2*rad+.012,0xffd9dd)
  }
  o.end()
  // 段鼻の帯と蹴上げは曲率を一致させる。前縁は測点から奥行き方向にずらす。
  const risers=ornament(S,'八段の曲線舞台')
  for(let i=0;i<8;i++){
    const y=.028+(i+1)*.154
    const at=(u,v,l)=>[u*23.66-12.21,y+l,apron(u*23.66-12.21)+i*.318+v]
    risers.grid(90,1,(u,v)=>at(u,0,v*.155-.155),green)
    risers.grid(90,2,(u,v)=>at(u,.318*v,0),i===7?0xd6d0bc:0x30604a)
    risers.grid(90,1,(u,v)=>at(u,.038*v,.005),white)
    risers.grid(90,1,(u,v)=>at(u,-.005,v*.036-.032),white)
  }
  risers.grid(90,6,(u,v)=>{
    let x=u*23.66-12.21,z=apron(x)+8*.318
    return [x,1.26,z+(49.07-z)*v]
  },0xbcb296)
  risers.end()
  for(let [x,z]of [[.286,cz]]){
    block(x,z,x,z,.76)
  }
}
const spike=(x,z)=>12.705-(z-26.844)*.101-.001*x
function deck(S,block){
  const {box,metal,pipe}=S
  const warm=brushed(S,[.976,.962,.871],'','result=result*.891+vec3(.98,.866,.692)*(.243+power*.657);')
  const sheet=meshBatch(S,warm)
  sheet(.119,11.621,38.163,24.363,.123,22.751,0xffffee,.01,.10047)
  sheet(.126,6.208,49.103,24.17,8.421,.09,0xfffdeb,.01)
  sheet.add()
  // 上下弦材と、節点を半ピッチずらしてつなぐ斜材。
  const point=(i,j,l=0)=>{
    let x=center+i*2.012+.011*(j-5)*2.017,z=26.915+j*2.041-.011*i*2.012
    return V(x,spike(x,z)-.12-l*1.349,z)
  }
  const truss=meshBatch(S,S.machined,new T.CylinderGeometry(.5,.5,1,7))
  for(let i=-6;i<=6;i++)for(let j=0;j<=11;j++){
    let a=point(i,j),b=point(i+.5,j+.5,1)
    if(i<6)truss.bar(a,point(i+1,j),.076,steel)
    if(j<11)truss.bar(a,point(i,j+1),.073,steel)
    if(i===6||j===11)continue
    if(i<5)truss.bar(b,point(i+1.5,j+.5,1),.068,alloy)
    if(j<10)truss.bar(b,point(i+.5,j+1.5,1),.068,alloy)
    for(let k=0;k<2;k++)for(let n=0;n<2;n++)truss.bar(point(i+k,j+n),b,.051,steel)
    pipe(b.x,b.y,b.z,.187,.147,.187,steel)
  }
  for(let i=-6;i<=6;i++){
    let p=point(i,11);p.z-=.641
    const bottom=4.074
    const q=V(p.x,bottom,p.z)
    truss.bar(p,q,.08,frame)
    for(let j=0;j<3;j++){
      let y=bottom+j*2.107
      if(i!==6)truss.bar(V(p.x,y,p.z),V(p.x+2.012,y+2.107,p.z-.022),.053,steel)
      if(i!==-6)truss.bar(V(p.x,y,p.z),V(p.x-2.012,y+2.107,p.z+.022),.053,steel)
      if(i<6)truss.bar(V(p.x,y,p.z),V(p.x+2.012,y,p.z-.022),.076,steel)
    }
  }
  truss.add()
  for(let x0 of [-8.689,9.206]){
    for(let j=0;j<6;j++){
      const x=x0+.04*j,z=27.916+j*3.972-.009*x
      const h=spike(x,z)-.04
      pipe(x,h*.5,z,.53,h,.53,0xd0cbc7)
      pipe(x,.1,z,.65,.149,.65,steel)
      pipe(x,h-.323,z,.61,.263,.61,0xb9b9bb)
      block(x,z,x,z,.494)
    }
    const u=x0+.18
    metal(u,10.312,37.443,.27,.236,19.4,frame,0,.101)
    if(x0>0)continue
    block(-12.09,33.26,-12.09,48.71,.21)
  }
  const screen=brushed(S,[.094,.086,.118],`
    float maskA=texture2D(grain,localP.xy*.163).r;
    base*=.94+.181*maskA;
    gloss=.059;
  `,'result+=vec3(.016,.017,.021);',10)
  const panel=meshBatch(S,screen)
  box(.39,6.65,47.705,6.512,3.81,.412,dark,.009)
  panel(.39,6.65,47.473,6.357,3.574,.064,0xffffff,.009)
  panel.add()
  for(let i=-3;i<=3;i++)metal(.39+i*.967,8.928,47.787,.059,1.037,.082,iron)
  const wings=meshBatch(S,brushed(S,[1,1,1],'','result+=base*(.118+.613*power);',5,true))
  for(let i=0;i<21;i++)wings(.245+(i-10)*1.166,2.806,45.957,1.166,3.098,.182,i%2?green:white,.01)
  wings.add()
  for(let i=-4;i<=4;i++)S.beam(i*2.61,4.914,44.532,1.92,[1.193,1.03,.794],5.182,.96,[0,-.796,.616],.103)
  block(-12.119,46.02,12.333,45.839,.258)
  for(let s of [-1,1]){
    // 側面の吊り金具と縦のスピーカー列
    const x=s*8.381+.314
    for(let v of [8.48,7.43])metal(x,v,35.696,.066,v>8?2.191:.191,.073,steel)
    for(let j=0;j<6;j++){
      const z=35.708+j*.041-.003*j*j
      box(x,7.103-j*.347,z,.666,.342,.46,dark,0,(j-1)*.056)
      metal(x,7.103-j*.347,z-.235,.593,.302,.054,0x16181e,0,(j-1)*.056)
    }
    metal(x,7.379,35.696,1.361,.093,.07,alloy)
    for(let j=0;j<11;j++){
      let p=s*8.826+(j-5)*.42
      metal(p,12.826,26.779,.322,.19,.269,steel)
      S.lens(p,12.826,26.634,.251,.13,.04,0xffedd5)
    }
  }
}

function rig(S){
  const {beam,metal,pipe}=S
  const led=meshBatch(S,incandescent(S.light,[1,.918,.782],3.127,.267),new T.CylinderGeometry(.5,.5,1,12))
  for(const [k,z] of [29.891,33.881,37.721,41.842,44.114].entries()){
    const h=spike(0,z)-1.59
    metal(.297,h,z,17.789,.15,.118,steel)
    for(let i=-4;i<=4;i++){
      const x=1.917*i+.285,a=(k-1)*.162-.25
      metal(x,h-.225,z,.174,.428,.097,frame)
      pipe(x,h-.638,z,.304,.543,.304,dark,.03,a)
      pipe(x,h-.861,z-Math.sin(a)*.21,.285,.113,.285,0x12141d,.03,a)
      led(x,h-.925,z-Math.sin(a)*.296,.213,.011,.213,k===1||k===3?0xffe7c4:0xcbdafa,.03,a)
      if(i%2===0){
        beam(x,h-1.043,z,.316,k===3?[12.91,10.582,8.805]:[5.501,5.637,6.697],11.369,.413,[i*-.043,-.976,.432-k*.15],.24)
      }
    }
  }
  led.add()
}
export function theatre(S,block){
  if(S.key==='W10-B'){
    S.box(-16.256,5.34,41.372,8.073,10.728,16.443,white,.011)
    S.metal(-16.256,10.816,41.372,8.153,.188,16.51,0xddd9cc,.011)
    const stripes=axis(S,-12.316,33.104,-12.128,49.649)
    for(let j=0;j<8;j++)stripes.box(.65+j*2.15,5.369,-.052,1.079,10.76,.068,green)
    const front=axis(S,-20.322,33.173,-12.26,33.082)
    for(let j=0;j<4;j++)front.box(1.16+j*2.08,5.359,-.075,1.021,10.735,.168,green)
    return
  }
  plaza(S,block)
  deck(S,block)
  rig(S)
}
