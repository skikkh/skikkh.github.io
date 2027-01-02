// フェスティバル・ステーション。建物の2方向で青と赤の並びが入れ替わる。
// 仮設棟は点群の狭い方向を奥行きにし、角に回り込む部材も含めて組み直す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {incandescent} from './fixtures.js'

const pi=Math.PI,half=pi/2,V=(...args)=>new T.Vector3(...args)
const iron=0x17181b,steel=0xa9b5be,silver=0xbfc9d0,body=0xb4bfc9,grey=0x708190
import {stationRim,stationStep,stationStairs,stationRail} from './festival-steps.js'
function fascia(S,side){
  const {print,g,box,metal,light}=S
  const orientation=side?V(1,0,0):V(0,0,1)
  const angle=side?half:0
  const x=side?11.278:49.091
  const pt=(a,h,z)=>side?V(57.65+z,h,-x-a):V(x+a,h,1.678+z)
  const mesh=new T.Mesh(new T.PlaneGeometry(10.404,2.83),new T.ShaderMaterial({
    vertexShader:vert,uniforms:light.uniforms,
    fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      float f=`+(side?'U.x':'1.-U.x')+`;
      vec3 ink=mix(vec3(.130,.170,.375),vec3(.60,.105,.115),smoothstep(-.10,.92,f))*(1.-.42*max(after,night));
      float rib=.97+.03*sin(U.x*23.+1.3*sin(U.x*9.));
      float fold=mix(1.,rib,1.-smoothstep(.11,.82,fwidth(U.x)*128.));
      float glare=pow(1.-abs(dot(normalize(P-cameraPosition),normalize(toolNormal))),4.);
      float lit=.34+.672*pow(1.-U.y,3.)*(.67+.33*cos(U.x*18.85));
      vec3 color=ink*fold*mix(.86,lit,max(after,night))+glare*.158;
      // リング上の会期映像で確認できる、青が左の正面のみ。
      `+(side?`
      vec3 wash=mix(vec3(.679,.846,1.166),vec3(1.227,.456,.292),smoothstep(.03,.97,U.x));
      color+=wash*max(after,night)*fold*(.472+.342*(1.-U.y));
      `:'')+`
      gl_FragColor=vec4(haze(color,P),1.);
    }`
  }))
  mesh.position.copy(pt(0,5.241,.002));mesh.rotation.y=angle;g.add(mesh)
  const sides=side?[[-10.68,-8.64],[-8.01,-6.855],[-6.65,-5.47],[5.53,6.75],[6.93,8.09],[8.26,9.45],[9.61,10.81]]:
    [[-10.74,-9.47],[-9.372,-8.121],[-8.02,-6.791],[-6.69,-5.461],[5.671,6.902],[7.061,8.36]]
  for(const [a,b] of sides){
    const warm=side?a>0:a<0
    const u=(a+b)*.5
    const color=warm?0xc43a4b:0x3f70ba
    box(...pt(u,5.246,-.01).toArray(),b-a,2.838,.046,color,angle)
    const folds=Math.ceil((b-a)/.23)
    for(let i=0;i<folds;i++){
      const t=a+(b-a)*(i+.5+.32*Math.sin(i*2.7+a*5.3))/folds
      metal(...pt(t,5.246,.019).toArray(),.026+.018*Math.sin(i*4.1+a),2.827,.010,warm?0xa9303f:0x355fa0,angle)
    }
  }
  if(side)stationRim(S,pt,angle)
  const white=incandescent(light,[.944,.913,.861],side?2.249:.813,.923)
  for(let s of [-1,1]){
    const left=s<0
    print(left?'Festival':'Station',pt(side?(left?-2.52:2.386):2.448*s,5.124,.028),orientation,side?(left?4.014:3.802):(left?4.26:3.738),.792,.037,white)
    print(left?'フェスティバル・':'ステーション',pt(side?(left?-1.922:1.667):1.672*s,4.459,.029),orientation,side?(left?3.231:2.651):(left?3.412:2.913),.312,.032,white)
    box(...pt(side?(left?-4.104:3.69):s*3.925,4.617,.035).toArray(),.901,side?.024:.013,.011,silver,angle)
    for(let y of [3.939,6.487])metal(...pt(s*5.067,y,.022).toArray(),.038,.038,.033,grey,angle)
  }
  for(let u of [-5.55,-.001,5.555]){
    const v=pt(u,3.68,.132)
    metal(...v.toArray(),.23,.246,.22,iron,angle)
    S.lens(...pt(u,3.788,.146).toArray(),.171,.03,.119,0xffebd6,angle)
    const a=pt(u-.19,3.836,.264),b=pt(u+.19,3.836,.264)
    light.rig.line(S.world(...a.toArray()),S.world(...b.toArray()),[1.862,1.522,1.245],4.824,.591,0,[0,1,0])
  }
}
function portable(S,block,x,z,a){
  const {box,metal,pipe}=S
  const c=Math.cos(a),s=Math.sin(a)
  const p=(u,h,v)=>V(x+u*c+v*s,h,z+v*c-u*s)
  const place=fn=>(u,h,v,l,b,d,k,da=0,pitch=0,roll=0)=>fn(...p(u,h,v).toArray(),l,b,d,k,a+da,pitch,roll)
  const strut=place(metal),bar=place(pipe),panel=place(box)
  function wallPoint(t,v){
    const q=t*2.721
    return [q,3.254-.52*Math.pow(t,6)-.209*t*t,v]
  }
  // 光の広場。短辺の黒い曲面と、白い建具の押縁は異なる素材。
  const skin=0x34363c,fold=0x2c2e34
  const entry=x===59.612
  if(entry){
    // Hikari-05。正面中央は水平、端の曲げは角だけ。前後の高さは06OC95990B。
    strut(0,3.226,-.36,5.282,.085,1.866,skin)
    const a=Math.atan(.14/.834)
    strut(0,3.152,.92,5.283,.081,.852,skin,0,a)
    for(const [y,z,h,d,tint] of [[3.028,1.374,.163,.063,silver],[3.138,1.351,.047,.101,0xd7dce0],[2.949,1.385,.026,.034,grey]])
      strut(0,y,z,5.252,h,d,tint)
    // 正面側の柱頭の丸み。側面の稜線は低くして手前の笠木に納める。
    for(const sg of [-1,1]){
      const edge=t=>V(sg*(2.603+.512*Math.sin(t)),2.537+.512*Math.cos(t),1.344)
      for(let i=0;i<10;i++){
        const A=edge(i*pi/20),B=edge((i+1)*pi/20),C=A.clone().lerp(B,.5)
        const r=Math.atan2(B.y-A.y,B.x-A.x)
        strut(C.x,C.y,1.341,A.distanceTo(B)+.009,.173,.106,silver,0,0,r)
        strut(C.x,C.y,1.401,A.distanceTo(B)+.004,.038,.017,0xdce0e3,0,0,r)
      }
      strut(sg*3.115,1.542,1.34,.167,2.023,.106,silver)
      strut(sg*3.115,1.542,1.398,.041,2.028,.018,0xd6dadc)
      // 171-3。両端の縦枠下は正面の台輪に接続し、奥の円弧壁まで返す。
      strut(sg*2.877,.562,1.338,.634,.084,.128,grey)
      strut(sg*3.114,.562,1.019,.128,.084,.625,grey)
    }
  }
  // その他の仮設棟は従来のまま。
  if(!entry)for(let i=-12;i<12;i++){
    const point=t=>V(...wallPoint(t/12,0))
    const a=point(i),b=point(i+1),m=a.clone().lerp(b,.5)
    const slope=Math.atan2(b.y-a.y,b.x-a.x)
    const d=a.distanceTo(b)
    strut(m.x,m.y+.347,0,d+.023,.078,2.702,skin,0,0,slope)
    for(let sign of [-1,1])strut(m.x,m.y+.28,1.329*sign,d+.014,.12,.064,silver,0,0,slope)
  }
  if(entry)panel(0,1.533,0,5.296,3.066,2.622,body)
  else panel(0,1.592,0,5.346,3.183,2.622,body)
  for(let sg of [-1,1]){
    const dir=sg>0?1:-1
    // 短辺は張り出し約530 mm。平面では見えない縦溝を外周に設ける。
    for(let j=-9;j<9;j++){
      const fc=k=>new T.Vector2(sg*(2.654+.593*Math.cos(k*pi/18)),1.306*Math.sin(k*pi/18))
      const a=fc(j),b=fc(j+1),m=a.clone().lerp(b,.5)
      const angle=-Math.atan2(b.y-a.y,b.x-a.x)
      const h=entry?2.756+.186*Math.abs(Math.sin((j+.5)*pi/18)):3.051+.345*Math.cos((j+.5)*pi/18)
      strut(m.x,h*.5,m.y,a.distanceTo(b)+.008,h,.08,skin,angle)
      strut(m.x,h-.189,m.y,a.distanceTo(b)+.008,.143,.095,skin,angle)
      if(j%2===0)strut(a.x+.061*dir,a.y*.011+h*.51,a.y,.036,h*.881,.043,fold,angle)
    }
    if(entry){
      // 端の曲げを屋根の見込みへ返す。側面の曲がりに合わせて外端を絞る。
      for(let i=0;i<8;i++){
        const x=2.629+i*.077
        const depth=1.28*Math.sqrt(Math.max(.052,1-((x-2.65)/.61)**2))
        const ht=3.263-.495*((x-2.626)/.61)**1.46
        panel(sg*x,(ht+2.708)/2,0,.079,ht-2.708,2*depth,skin)
      }
    }
    for(const t of [-1,1]){
      bar(2.586*sg,entry?1.645:1.747,t*1.289,.112,entry?2.989:3.195,.112,silver)
      bar(2.586*sg,.134,t*1.289,.182,.266,.182,grey)
      strut(sg*2.116,entry?1.578:1.642,t*1.326,.993,entry?2.963:3.091,.023,0xa9b3bc)
      for(const v of [1.373,1.852,2.363]){
        strut(sg*v,entry?1.549:1.665,t*1.358,.032,entry?2.98:3.212,.054,silver)
        strut(sg*(v-.029),entry?1.549:1.665,t*1.346,.014,entry?2.952:3.166,.024,grey)
      }
    }
    strut(sg*.816,1.811,1.347,1.564,2.423,.069,0xaab9c4)
    strut(sg*1.594,1.815,1.402,.079,2.53,.138,grey)
    strut(sg*.025,1.794,1.403,.044,2.427,.069,steel)
    strut(sg*.111,1.507,1.408,.036,.457,.057,grey)
    strut(sg*2.474,entry?1.689:1.753,1.391,.13,entry?2.88:3.008,.117,steel)
    for(let y of [.739,1.772,2.664])bar(sg*1.55,y,1.446,.024,.143,.024,steel)
    strut(sg*.81,3.075,1.363,1.628,.078,.143,silver)
  }
  strut(0,.293,1.318,5.274,.58,.093,grey)
  for(let t of [.611,.693,2.956,entry?3.131:3.174])strut(0,t,1.386,5.264,.033,.081,steel)
  if(x===59.612){
    // 171-3、06OC95990B。上段の左右で固定面との境界が見える。入口の柱や可動部の制限は従来のまま。
    for(const side of [-1,1]){
      strut(side*1.053,1.593,1.389,.035,1.784,.016,0x424f5b)
      strut(side*1.082,1.593,1.391,.023,1.784,.023,0x95a1b0)
      strut(side*1.391,2.881,1.405,.049,.52,.058,silver)
      strut(side*2.096,1.757,1.369,.042,2.863,.034,0x434c5c)
      strut(side*2.594,1.807,1.402,.077,2.687,.058,0xd7d7d5)
    }
    // 戸の上を横断する部材の前縁は高さ2.55と2.70の点に集中。正面の縁と下面の暗部を分離する。
    panel(0,2.633,1.499,2.594,.248,.267,0xbac4cb)
    strut(0,2.74,1.639,2.625,.042,.033,silver)
    strut(0,2.539,1.634,2.633,.051,.039,0xc5c9cc)
    strut(0,2.635,1.634,2.411,.123,.019,0x89969d)
    panel(0,2.503,1.525,2.49,.017,.135,0x505963)
    for(const sg of [-1,1]){
      strut(sg*1.277,2.633,1.644,.066,.194,.016,0xb9babb)
      strut(sg*.664,2.629,1.646,.052,.129,.012,0xa5abb1)
    }
  }else{
    strut(0,2.882,1.481,2.819,.061,.254,steel)
    panel(0,2.842,1.483,2.771,.018,.227,0x616a73)
  }
  for(let t of [-1,1]){
    const A=p(-2.56,0,t*1.366),B=p(2.56,0,t*1.366)
    block(A.x,A.z,B.x,B.z,.248)
    for(let j=0;j<8;j++){
      const edge=i=>p(t*(2.664+.611*Math.cos((i-4)*pi/8)),0,1.331*Math.sin((i-4)*pi/8))
      const D=edge(j),E=edge(j+1)
      block(D.x,D.z,E.x,E.z,.244)
    }
  }
}
export function festival(S,block){
  S.solid.fragmentShader=S.solid.fragmentShader.replace(
    '  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
    // 光の広場側の館名帯。下縁からの青と赤の照り返しを隣の袖板までつなぐ。
    if(P.y>3.819&&P.y<6.673&&max(after,night)>0.){
      vec2 p=P.xz-vec2(187.00488,53.12753);
      float front=dot(p,vec2(.84179,-.5398052));
      float side=-dot(p,vec2(.5398052,.84179))-11.278;
      if(abs(front-57.65)<.044&&abs(side)>5.43&&abs(side)<10.85){
        float low=clamp((6.665-P.y)/2.84,0.,1.);
        vec3 paint=side<0.?vec3(.764,.901,1.147):vec3(1.332,.49,.358);
        result+=max(after,night)*paint*(.561+.579*low*low);
      }
    }
    $&`)
  fascia(S,true);fascia(S,false)
  portable(S,block,59.612,-11.237,half)
  portable(S,block,64.11,3.781,pi)
  const {metal,box,pipe}=S
  // 正面の外周梁と埋め込み灯
  for(let i=0;i<9;i++){
    const z=1.351-i*2.879
    box(57.1,3.507,z,.659,.117,.08,iron)
    box(57.327,3.449,z,.299,.074,.271,grey)
    S.lens(57.327,3.398,z,.242,.026,.202,0xffeddb)
    S.beam(57.378,3.331,z,.36,[1.493,1.374,1.285],5.323,.56,[.23,-.894,0])
  }
  S.beam(61.006,2.815,-11.258,.351,[1.649,1.862,2.117],4.887,.728,[.37,-.869,0])
  // 一方は測量メッシュに床と手摺がある。もう一方は背後のレーザー断面から勾配を合わせる。
  box(64.412,.259,1.396,6.684,.515,1.959,0x9d9c98)
  box(64.412,.531,1.396,6.708,.036,1.956,0xc4c1b7)
  box(69.504,.077,-9.104,.678,.052,1.577,0xb2afa6,0,0,-.299)
  // 北東の斜路。協会の360度実写 171-3 の元の細かさの画像では、明るい灰色のコンクリートの床の両脇に、幅約17cm、高さ約10cmの縁が立つ。
  // 途中に目地が1本。上り口の帯は点のない橙色の平たい帯で、階段の下にも細い帯がある。
  for(const [a,b,p,q] of [[63.05,69.16,.552,.202],[69.16,69.86,.202,.012]]){
    const tilt=-Math.atan2(p-q,b-a),l=Math.hypot(b-a,p-q)+.01,m=(a+b)/2,h=(p+q)/2
    box(m,h-.008,-9.104,l,.03,1.69,0xbeb9b0,0,0,tilt)
    for(const s of [-1,1])box(m,h+.10-.33,-9.104+s*.845,l,.66,.17,0xc4c1b7,0,0,tilt)
  }
  box(66.1,.383,-9.104,.012,.012,1.52,0x7c828b,0,0,-.057)
  box(70.01,.012,-9.104,.3,.012,1.69,0xe5b43a)
  box(63.95,.012,-11.249,.16,.012,2.5,0xe5b43a)
  const start=67.754,end=72.101
  const slope=Math.atan2(.515,end-start)
  const y=x=>.547-Math.max(0,(x-start)/(end-start))*.515
  box((start+end)/2,.261,1.29,Math.hypot(end-start,.515),.061,1.732,0xbeb9b0,0,0,-slope)
  for(let i=0;i<46;i++){
    const t=start+.053+(end-start-.1)*i/45
    metal(t,y(t)+.002,1.291,.017,.007,1.644,0x939594,0,0,-slope)
  }
  stationStairs(S)
  for(const [u,z,w,short] of [[start,1.29,1.624,false],[63.049,-9.104,1.689,true]]){
    const right=short?69.129:end
    const d=s=>short?.55-.35*(s-u)/(right-u):y(s)
    for(const a of [-1,1]){
      const v=z+a*w*.5
      if(short){
        stationRail(pipe,x=>d(Math.max(x,u)),v,iron)
        block(u,v,right,v,.172)
        continue
      }
      for(let i=0;i<=4;i++){
        const x=u+(right-u)*i/4
        pipe(x,d(x)+.383,v,.047,.771,.047,iron)
        pipe(x,d(x)+.136,v,.08,.071,.08,grey)
        pipe(x,d(x)+.768,v,.059,.061,.059,iron)
      }
      for(const b of [.566,.773])pipe.bar(V(u,d(u)+b,v),V(right,d(right)+b,v),.046,iron)
      block(u,v,right,v,.172)
    }
    if(!short)box(right-.224,d(right-.224)+.015,z,.295,.014,w-.113,0xe5b43a,0,0,short?-.056:-slope)
    if(!short)for(let i=-10;i<=10;i++)for(let j=-1;j<=1;j++)S.disk(right-.224+.083*j,d(right-.224+.083*j)+.024,z+.069*i,.025,.011,.025,0xfde46d)
  }
  for(const q of [[61.184,.414,67.679,.414],[61.02,-12.498,62.68,-12.498],[60.974,-8.23,63.052,-8.23]]){
    const [x,z,r,t]=q
    const y=z<0?.555:.536
    for(let k=0;k<=Math.ceil(Math.hypot(r-x,t-z)/1.525);k++){
      const b=k/Math.ceil(Math.hypot(r-x,t-z)/1.525)
      pipe(x+(r-x)*b,y+.372,z+(t-z)*b,.052,.756,.052,iron)
    }
    pipe.bar(V(x,y+.752,z),V(r,y+.752,t),.053,iron)
    block(...q,.211)
  }
}

// 仮設棟の支柱列の基準とそろえる。踊り場は H=550mm。
// 計測メッシュの歩道端にある約200mmの食い違いは、舗装との取合いでなじませる。
export function rampLevel(x,z){
  if(x<227||x>253||z<1||z>28)return
  const u=.84179*(x-187.00488)-.5398052*(z-53.12753)
  const v=.5398052*(x-187.00488)+.84179*(z-53.12753)
  const step=stationStep(u,v)
  if(step!==undefined)return step
  if(u>=61.067&&u<63.05&&v> -12.49&&v< -8.22)return .55
  if(u>=63.05&&u<69.83&&v> -9.938&&v< -8.22){
    return u<69.18?.55-.35*(u-63.05)/6.13:.20*(69.83-u)/.65
  }
  if(u>61.11&&u<72.11&&v>.448&&v<2.143)return .545*Math.min(1,(72.11-u)/4.36)
}
export function switchShed(ring){
  const old=ring.find(m=>m.userData.group===101)
  const attr=old.geometry.index
  // 旧棟は単独の連結成分。三角形の番号を保って退避する。
  const first=23151*3,until=23273*3
  const copy=attr.array.slice(first,until)
  if(copy.length!==366||attr.count!==138753)throw Error('仮設棟の接続番号が変更されました')
  let hide=false
  return visible=>{
    if(hide===visible)return
    hide=visible
    if(hide)attr.array.fill(copy[0],first,until)
    else attr.array.set(copy,first)
    attr.needsUpdate=true
  }
}
