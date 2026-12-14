import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {studs,parts,axis,V,forward,attach,brushed,panes,sheet,meshBatch} from './join.js'

const ink=0x272936,steel=0xbcc0c5,charcoal=0x383842,white=0xeeeeeb
const rise=.532
// 夢洲での足元。国土交通省の原形は歩道から同じ高さのため、点群の折れ線で正面と側面を分ける。
export function mountainGround(x,z){
  if(x< -108||x> -69||z< -347||z> -324)return
  const u=.958868262*(x+98.782)-.283851470*(z+362.297)
  const v=.283851470*(x+98.782)+.958868262*(z+362.297)
  if(u< -11.16||u>16.441||v<21.68||v>34.41)return
  if(u< -7.34&&v>24.634){
    if(u< -9.24)return Math.min(rise,Math.max(0,(32.66-v)*rise/8.026))
    if(v<32.415)return rise
    return 0
  }
  if(v>32.166&&u> -4.085&&u<1.131)return Math.min(rise,Math.max(0,(33.553-v)*rise/1.385))
  if(v>33.541)return 0
  if(v<23.024&&u> -5.)return
  return rise
}
function material(S){
  const folds=brushed(S,[.936,.932,.949],`
    // 各段の重ね、角度で変化する金属パネルの艶
    vec3 q=localP;
    float seamX=abs(fract(q.x/3.885+floor(q.y/.604)*.347)-.5)*3.885;
    float px=max(.0005,fwidth(q.x));
    float cut=(1.-smoothstep(.002,.005+px,seamX))*min(1.,.007/px);
    float brush=texture2D(grain,q.xy*vec2(.047,3.122)).g;
    base=mix(base,vec3(.878,.884,.901),.57)*(.982+.059*brush-.391*cut);
    gloss=.328;
  `,`
    vec3 mirrorSky=atmosphere(reflect(-view,n));
    float tn=max(abs(n.y),pow(1.-sat(dot(view,n)),2.4));
    result+=mirrorSky*(.037+.139*tn)*(1.-after*.846);
    // 正面折板の内角に沿う白色光、左右の暖色の投光。板の前面と上面で配光を変える。
    if(q.z>8.5&&q.y<20.36){
      float t=clamp((q.y-1.77)/10.04,0.,1.);
      float z0=25.45-q.y;
      float fx=mix(-2.77,-1.84,t);
      float edgeL=q.x+7.53-.532*(q.y-1.8);
      float edgeR=5.318-.694*(q.y-1.8)-q.x;
      float g=1.-smoothstep(10.99,11.865,q.y);
      float cutAngle=dot(n.xz,vec2(.958868,-.283851));
      float facetL=smoothstep(.312,.376,cutAngle)*smoothstep(-9.3,-6.8,q.x);
      float facetR=smoothstep(.265,.348,-cutAngle)*(1.-smoothstep(3.97,5.18,q.x));
      float wedge=max(facetL,facetR)*(1.-smoothstep(4.611,7.529,q.x))*g*smoothstep(2.02,2.341,q.y);
      float band=smoothstep(.004,.862,q.z-z0+.431);
      float left=exp(-pow(abs(q.x+6.271)/4.123,2.)-pow(abs(q.y-6.278)/3.791,2.));
      float right=exp(-pow(abs(q.x-8.443)/5.273,2.)-pow(abs(q.y-6.28)/3.632,2.));
      float sky=exp(-pow(abs(q.x-6.29)/7.71,2.)-pow(abs(q.y-11.24)/5.431,2.));
      float inner=exp(-abs(q.x-fx)*.333);
      vec3 m=vec3(.899,.711,.529)*(left+right)*.839+vec3(.279,.291,.352)*sky;
      m+=vec3(1.022,1.315,1.718)*wedge*(.257+.43*inner+.047*band)*(.8+.23*facetL);
      float scatter=.66+.34*max(.12,dot(n,normalize(vec3(.12,.299,.753))));
      result+=(m+vec3(.063,.074,.089))*power*scatter*base*(.811+.392*max(n.y,0.));
    }
  `)
  const rock=brushed(S,[.152,.254,.212],`
    // 四方に連続する蛇紋石の細い方解石脈。模様を世界座標で共有する。
    vec3 mp=localP*1.726;
    vec2 mv=vec2(mp.x*.87+mp.z*.524+mp.y*.37,mp.y+mp.x*.74-mp.z*.763);
    float a0=texture2D(grain,.081*mv).g;
    float a1=texture2D(grain,.174*mv).r;
    float a2=texture2D(grain,.617*mv).g;
    float a3=texture2D(grain,mv*2.584).g;
    float veinPos=fract((a0+.623*a1+.098*a2+.021*a3)*3.34+.673*mv.x-.79*mv.y);
    float vein=(1.-smoothstep(.003,.027+min(.04,fwidth(mv.x)),min(veinPos,1.-veinPos)))*(1.-smoothstep(.032,.076,fwidth(mv.x)));
    base=base*(.219+.507*a2+.842*a0)+vec3(.819,.78,.691)*vein*(.08+.68*a2)+vec3(.072)*a3;
    gloss=.479;
  `,`result+=base*(.053+power*(.324+.811*smoothstep(32.,33.07,localP.z)*exp(-.74*pow(localP.y-1.694,2.))));result+=atmosphere(reflect(-view,n))*(.031+.191*pow(1.-sat(dot(view,n)),4.));`)
  return {folds,serpentine:rock,back:S.light.material(5,null,[.395,.427,.438])}
}
function leafInlay(S){
  // テラゾーの色石と葉形の平面象嵌。中心の幅と枝の向きは設計写真に合わせて調整。
  const deck=brushed(S,[.827,.812,.782],`
    vec2 loc=localP.xz;
    float grit=texture2D(grain,loc*1.71).r;
    float flecks=texture2D(grain,loc*6.77).r;
    vec2 off=fract(loc/2.615);
    float seam=min(min(off.x,1.-off.x),min(off.y,1.-off.y));
    float widthPx=max(.0001,length(fwidth(loc)));
    base*=(.82+.217*grit+.187*flecks)*(1.-.21*(1.-smoothstep(.0005,.0013+widthPx*.35,seam))*min(1.,.031/widthPx));
    gloss=.23;`)
  const points=[[-11.181,rise,24.634],[-11.838,rise,20.106],[-3.026,rise,18.333],[4.41,rise,17.87],[16.768,rise,19.61],[17.26,rise,21.594],[16.442,rise,33.541],[1.131,rise,33.541],[1.131,rise,32.166],[-4.085,rise,32.166],[-4.085,rise,33.541],[-7.34,rise,33.541],[-7.34,rise,24.634]]
  sheet(S,points,deck,.551,'前庭の研ぎ出しと段差')
  const xyz=[],c=[],idx=[]
  function motif(x,z,r,w,angle,col,lobes=0){
    const p=xyz.length/3
    const vertex=(u,v)=>{
      xyz.push(x+Math.cos(angle)*u-Math.sin(angle)*v,rise+.003,z+Math.sin(angle)*u+Math.cos(angle)*v)
      c.push(...col)
    }
    vertex(0,0)
    for(let i=0;i<=44;i++){
      const t=2*Math.PI*i/44
      const l=lobes?.74+.26*Math.cos(lobes*t):1
      vertex(r*l*Math.cos(t),l*w*Math.sin(t)*(lobes?1:.87+.13*Math.sin(t*3)))
      if(i)idx.push(p,p+i,p+i+1)
    }
  }
  const dark=[.31,.492,.441],pale=[.602,.771,.756],cloud=[.955,.971,.944]
  for(let [x,z,a,k=1]of [[-6.59,26.23,.44],[-6.13,29.43,-.5,.92],[-3.73,23.96,2,.72],[.233,24.56,1.06,.84],[2.41,26.45,4,.789],[5.81,26.52,.11,1.16],[8.75,25.94,2.5,.62],[12.31,25.626,.698,.967],[14.97,30.154,-.23,.914],[10.996,31.23,1.142,.7],[8.626,29.221,3,.91],[4.141,29.54,.232,.93],[-.916,29.041,-1,.69],[-3.621,28.923,1.9,.58]]){
    motif(x,z,.853*k,.348*k,a,dark)
    motif(x+.86*k*Math.sin(a),z-.86*k*Math.cos(a),.711*k,.591*k,a*.5,pale,5)
    motif(x-.838*k*Math.sin(a),z+.838*k*Math.cos(a),.512*k,.477*k,a,cloud,6)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx)
  attach(S,'葉と花の象嵌',g,S.light.material(5,null,[1,1,1],true))
}
function ramp(S,block){
  const {box,pipe,metal,lens,beam}=S
  const light=0xffdd95,nose=0x615f59
  const glowing=incandescent(S.light,[1,.832,.635],3.945,.82)
  const line=meshBatch(S,glowing)
  // 4段。蹴上げと踏面の別パーツに、両端壁の埋込足元灯を向ける。
  for(let i=0;i<4;i++){
    const h=(4-i)*rise/4,z=32.166+(i+.5)*.34375
    box(-1.477,h*.5-.001,z,5.215,h+.002,.34375,0xa79d91)
    box(-1.477,h-.011,z+.119,5.21,.024,.099,nose)
    for(let j=0;j<3;j++)metal(-1.477,h+.002,z+.103+.017*j,5.172,.004,.009,0x85807c)
    for(let side of [-1,1]){
      const x=-1.477+side*2.528
      if(i>0){
        box(x+.062*side,h+.063,z,.035,.088,.249,ink)
        line(x+.042*side,h+.063,z,.008,.054,.207,light)
        beam(x,h+.061,z,.041,[.401,.257,.142],1.72,.228,[-side,-.12,0])
      }
    }
  }
  for(const x of [-2.789,-.183]){
    studs(S,x,34.125,0,7,2)
    studs(S,x,31.712,rise,7,2)
  }
  const upright=(x,z,y,h,col)=>pipe(x,y+h*.5,z,.042,h,.042,col)
  const hand=(x,z,x2,z2,y,y2,c,d=.049)=>{
    pipe.bar(V(x,y,z),V(x2,y2,z2),d,c)
    block(x,z,x2,z2,.189)
  }
  for(let z of [31.987,33.615])upright(-1.477,z,z<32?rise:0,.808,ink)
  hand(-1.477,31.987,-1.477,33.615,1.34,.807,ink)
  for(const x of [-4.126,1.181]){
    for(const z of [32.105,33.369])upright(x,z,rise,.799,ink)
    hand(x,32.109,x,33.379,rise+.799,rise+.799,ink)
  }
  // 西端の折り返し通路と手すり。側壁と床面は折れ位置を共有。
  const A=24.634,B=32.664
  sheet(S,[[-11.166,rise,A],[-9.24,rise,A],[-9.24,0,B-.004],[-11.166,0,B-.004]],S.light.material(5,null,[.666,.68,.655]),.073,'バリアフリー通路')
  sheet(S,[[-11.164,rise-.049,A],[-11.164,-.01,A],[-11.164,-.01,B]],S.light.material(5,null,[.496,.488,.47]))
  box(-8.29,rise*.5,28.531,1.898,rise,7.804,0xa49e92)
  for(let [x,base,slope] of [[-11.131,.8,true],[-9.24,.81,true],[-9.224,1.354,false],[-7.38,1.354,false]]){
    const top=base+(slope?rise:0),bottom=base
    if(!slope&&x===-9.224)continue
    const end=slope?B:32.381
    for(let j=0;j<=6;j++){
      const h=(1-j/6)*top+j*bottom,z=A+(end-A)*j/6
      upright(x,z,h-.788,.788,steel)
      pipe(x,h-.771,z,.093,.059,.093,steel)
      if(slope&&j%2===1){
        const a=x< -10?1:-1
        box(x,h-.716,z,.049,.104,.261,steel)
        line(x+.027*a,h-.721,z,.009,.079,.224,light)
        beam(x+.061*a,h-.695,z,.028,[.486,.354,.204],1.151,.219,[a,-.277,0])
      }
    }
    for(const dy of [0,.229])hand(x,A,x,end-.015,top-dy,bottom-dy,steel)
  }
  for(let x of [-9.218,-8.331,-7.391])upright(x,32.381,rise,.813,steel)
  hand(-9.24,32.382,-7.38,32.382,rise+.82,rise+.82,steel)
  // 上端は歩廊へ折り返せるよう手すりを開ける。
  block(-11.162,A,-11.162,21.728,.169)
  block(-11.162,21.728,-5.126,21.728,.19)
  block(-5.126,21.732,-5.126,23.024,.19)
  block(-5.126,23.024,-2.777,23.024,.163)
  // 段差をまたいだ落下を避ける。正面階段と左端の勾配路だけを開く。
  block(-7.34,33.541,-4.101,33.541,.141)
  block(1.14,33.541,16.41,33.541,.151)
  block(16.411,33.54,17.144,22.436,.193)
  block(-8.94,32.451,-7.36,33.514,.19)
  // 写真右下の台に対応する脚元と、左スロープ際の4灯のポール
  const px=-6.33,pz=32.08
  pipe(px,rise+.092,pz,.23,.18,.23,ink)
  pipe(px,rise+2.029,pz,.071,4.058,.071,ink)
  for(let j=0;j<2;j++)for(const side of [-1,1]){
    const py=4.116+.299*j
    metal(px+.144*side,py,pz,.27,.035,.048,ink)
    pipe(px+.236*side,py,pz,.089,.211,.089,ink,0,1.014,0)
    S.unit(px+.236*side,py-.062,pz-.098,.072,.009,.072,white,0,1.014,0)
  }
  beam(px,4.049,pz-.187,.419,[3.747,3.104,2.498],8.21,1.145,[0,-.47,-.857])
  block(px,pz,px,pz,.202)
  line.add()
}
function cordon(S,block){
  const {pipe}=S
  const fix=0xbabcbd,bright=0xeeeeea,navy=0x252526
  function cord(points,dark=false){
    let old
    for(const [x,z,n=1]of points){
      const [u,v]=old||[x,z]
      if(old)block(x,z,u,v,.132)
      for(let i=1;i<=n;i++){
        const t=i/n,X=u+(x-u)*t,Z=v+(z-v)*t,foot=dark?navy:fix
        pipe(X,rise+.014,Z,.29,.024,.29,foot)
        pipe(X,rise+.484,Z,.032,.925,.032,foot)
        pipe(X,rise+.964,Z,.051,.068,.051,foot)
        if(old){
          const f=q=>V(X+(u-x)/n*(1-q),rise+.927-(dark?.027:.201)*(4*q*(1-q)),Z+(v-z)/n*(1-q))
          if(dark)S.box(X+(u-x)/n/2,rise+.93,Z+(v-z)/n/2,Math.hypot(u-x,v-z)/n,.056,.008,navy,-Math.atan2(v-z,u-x))
          else for(let j=0;j<7;j++)pipe.bar(f(j/7),f((j+1)/7),.016,bright)
        }
      }
      old=[x,z]
    }
  }
  for(let j=0;j<3;j++){
    const z=25.91+1.716*j
    cord([[-.19,z],[12.977,z,7],[12.977,z+.818],[1.774,z+.818,6]])
  }
  cord([[-4.493,24.89],[-4.36,29.651,3],[-2.26,29.651],[-2.484,24.89,3]])
  cord([[-6.089,29.148],[-6.118,24.814,3]])
  cord([[1.331,31.109],[9.269,31.109,4]],true)
}
function monument(S,block,rock){
  const {box,metal,pipe,print,beam}=S
  const z=32.961,y=1.004
  const baseLight=incandescent(S.light,[.851,.931,1.],3.543,1.446)
  // 山形の石の側面と裏側の細い鋼製脚。
  const panel=(cx,cy,cz)=>{
    const plate=new T.Shape()
    plate.moveTo(-.751,-.938);plate.lineTo(.78,-.938);plate.lineTo(1.011,.128);plate.lineTo(.09,.998);plate.lineTo(-1.018,.236);plate.closePath()
    const g=new T.ExtrudeGeometry(plate,{depth:.789,steps:1,bevelThickness:.014,bevelSize:.011,bevelSegments:1})
    g.translate(0,0,-.39)
    const m=attach(S,'蛇紋石の五角形',g,rock);m.position.set(cx,cy,cz);m.rotation.set(-.062,-.157,-.04)
  }
  sheet(S,[[1.136,y,31.885],[9.412,y,31.885],[9.412,y,33.546],[1.136,y,33.546]],S.light.material(5,null,[.777,.751,.712]),y-rise-.001,'石と行灯文字の台座')
  block(1.196,32.016,9.35,32.016,.21)
  for(let i=0;i<5;i++){
    const x=1.136+i*2.069
    metal(x,.507,33.546,.009,1.001,.005,0x646565)
    if(i===4)continue
    for(let dx of [.294,1.771])for(let h of [.232,.738])pipe(x+dx,h,33.551,.031,.006,.031,0x646468,0,Math.PI/2)
  }
  const x=2.437
  panel(x,y+1.406,32.678)
  pipe(x,y+.249,32.669,.329,.497,.329,0x312f2c)
  for(const dx of [-.464,.448])pipe(x+dx,y+.257,32.496,.046,.514,.046,0x9a9891)
  for(const dx of [-1.034,1.057]){
    const px=x+dx
    pipe(px,y+.027,33.288,.114,.054,.114,steel)
    metal(px,y+.09,33.288,.067,.124,.045,steel)
    const a=V(px+.066*dx,y+.071,33.368),b=V(px-.019*dx,y+.174,33.267)
    pipe.bar(a,b,.092,steel)
    S.unit.bar(b,b.clone().lerp(a,-.069),.071,white)
    beam(px,y+.245,33.353,.108,[2.54,2.361,1.873],2.704,.503,[-.784*dx,.896,-.32])
  }
  const types=[['T',.657,.823],['ECH',1.226,.594],['W',1.025,.836],['O',.748,.668],['RLD',1.491,.596]]
  let u=3.985
  for(const [label,w,h]of types){
    print(label,V(u+w*.5,y+.135,z),forward,w,h,.107,baseLight)
    for(let j=0;j<label.length;j++)pipe(u+w*(j+.5)/label.length,y+.104,z+.05,.038,.206,.038,steel)
    u+=w+.043
  }
  for(let i=0;i<2;i++)metal(6.634,y+.046+.029*i,z+.024,5.464,.028,.034,0x80848b)
  beam(6.586,y+.486,z+.195,4.287,[.693,.812,1.071],3.732,.532,[0,-.45,.77])
}
function entrances(S,block,rock){
  const {metal,box,beam,pipe,lens}=S
  const h=3.143+rise
  const glass=panes(S,[.117,.158,.218],.297)
  // 左・右の斜めのガラスと中央部の入口。細いボーダーの内側に天井と反射板が来る。
  const glassRow=(cx,cz,bx,bz,n,skip=-1)=>{
    const J=axis(S,cx,cz,bx,bz)
    const pitch=J.len/n,cy=(h+rise)*.5
    J.metal(J.len*.5,h-.099,0,J.len,.207,.172,ink)
    J.metal(J.len*.5,rise+.043,0,J.len,.074,.112,ink)
    for(let i=0;i<=n;i++){
      const u=i*pitch
      J.metal(u,cy,0,.077,h-rise,.127,ink)
      J.metal(u+.017,cy,.067,.012,h-rise,.009,steel)
      if(i===n)continue
      if(i===skip){
        J.metal(u+pitch*.5,rise+2.336,.073,pitch,.112,.21,0x454754)
        J.put(glass,u+pitch*.5,rise+2.667,.012,pitch-.077,.544,.022,white)
        for(const a of [-1,1]){
          const xu=u+pitch*(a===-1?.223:.777)
          J.metal(xu,rise+1.171,.071,.038,2.209,.061,steel)
          J.pipe(xu+.066*a,rise+1.16,.163,.032,.512,.032,0x929499)
          J.put(glass,xu+.101*a,rise+1.19,.022,pitch*.425,2.108,.022,white)
        }
      }else{
        J.put(glass,u+pitch*.5,cy-.066,0,pitch-.077,h-rise-.288,.022,white)
        J.metal(u+pitch*.5,rise+2.336,.004,pitch,.046,.087,ink)
      }
    }
    block(cx,cz,bx,bz,.168)
  }
  glassRow(-2.684,20.79,2.936,23.043,4,2)
  glassRow(2.936,23.043,3.817,23.043,1)
  glassRow(9.61,23.043,12.438,23.043,2,1)
  glassRow(12.438,23.043,17.163,20.329,4)
  glass.add()
  box(6.688,h-.037,19.453,19.789,.064,6.638,0x797e85)
  box(6.882,2.117,17.17,20.841,3.179,.086,0x1d202c)
  box(6.816,2.099,20.036,.201,3.153,6.08,ink)
  for(const s of [-1,1])box(6.785+10.224*s,2.062,18.381,.061,3.036,5.639,charcoal)
  // 階段状の開口の上に残る反射天井
  for(let x of [-.936,.882,2.691,4.957,7.02,9.486,11.246,13.048,14.728]){
    metal(x,h-.081,19.049,.021,.009,3.66,ink)
    const cold=x<4,z=(cold?19.211:19.948)
    box(x,h-.088,z,.917,.077,.13,ink)
    lens(x,h-.135,z,.847,.017,.081,cold?0xbedefe:0xffedc9)
    if(x<4||x>=9)beam(x,h-.281,z,.911,cold?[4.51,4.725,5.793]:[4.46,3.972,3.417],5.2,.645,[0,-.936,.244],.419)
  }
  for(let i=0;i<9;i++){
    const x=-1.87+i*1.154
    metal(x,2.025,18.139,.089,2.929,.117,ink)
    if(i<6)box(x+.561,2.023,18.064,1.066,2.831,.071,i%2?0x2f3741:0x435369)
  }
  metal(.746,rise+.531,19.331,3.226,1.04,.715,0x3d454a)
  metal(.746,rise+1.065,19.331,3.339,.043,.78,steel)
  for(let j=0;j<4;j++)lens(.741,rise+.173+j*.169,19.692,3.14,.012,.009,0x97cce8)
  for(let i=0;i<3;i++){
    const x=10.422+1.665*i
    box(x,1.893,18.836,1.579,2.615,.434,i===1?0x93472d:0xedd9bf)
    for(let j=0;j<4;j++){
      metal(x,.897+.586*j,19.272,1.588,.044,.481,0x4f4141)
      lens(x,1.419+.586*j,19.45,1.459,.019,.031,0xffcd99)
      for(let k=0;k<7;k++){
        const c=[0x839874,0xaf6964,0xc5cbdc,0xebce80,0xeddcb1][(i+j+Math.floor(k/3))%5]
        box(x+(k-3)*.209,1.061+.586*j,19.267,.188,.28,.124,c)
      }
    }
  }
  // 基準写真では廊下の奥まで照明が続く
  for(const x of [-1.397,.684,1.856,2.739]){
    const y=2.017
    metal(x,y,17.903,.043,2.775,.092,0xa0abae)
    lens(x-.258,y+.376,18.225,.014,1.412,.024,x<1?0x548be2:0xe1dcca)
    lens(x,3.35,19.536,1.044,.019,1.51,0xdee8f7)
  }
  beam(1.58,2.917,20.845,2.376,[2.59,3.425,4.887],5.093,.818,[0,-.628,-.397],.285)
  beam(11.049,2.417,21.072,2.775,[4.243,3.548,2.643],5.296,.799,[0,-.341,-.619],.355)
  beam(4.753,1.408,34.741,6.833,[1.55,1.315,1.048],5.371,.96,[0,-.66,-.731])
  beam(-1.376,2.57,32.012,5.16,[1.123,.968,.824],6.44,.983,[0,-.974,.279])
  // 金属を外装上部に差した窓庇
  for(let i=0;i<9;i++){
    const edge=[[-1.61,14.49,11.60],[-1.63,14.15,12.14],[-1.86,13.84,12.66],[-2.02,13.52,13.29],[-2.27,13.21,13.89],[-2.46,12.89,14.44],[-2.64,12.58,15.04],[-2.89,12.19,15.63],[-3.12,11.99,16.16]][i]
    const [u,z,level]=edge,w=7.646-.536*i
    const a=axis(S,u+.15,z+.103,u+w,z+.104-w*.105)
    const y=level+.619
    a.metal(a.len*.5,y,-.033,a.len,.142,.158,0x343642)
    a.metal(a.len*.5,y+.046,-.18,a.len,.011,.376,0xd3d3d6)
  }
  const little=incandescent(S.light,[.733,.844,.971],1.73,1.18)
  const lc=axis(S,-7.18,24.21,-2.921,22.04)
  lc.print('TECH WORLD',2.773,2.037,-.445,1.42,.196,.024,little)
  block(3.641,23.184,5.026,24.845,.189)
  block(4.96,24.844,10.642,24.853,.182)
  block(10.649,24.845,9.549,23.114,.166)
  for(const x of [-3.181,12.446])beam(x,h-.247,21.516,1.542,[1.581,1.594,1.627],5.47,.99,[0,-.79,.666],.48)
}
export function mountain(S,block){
  const finishes=material(S)
  parts(S,finishes)
  leafInlay(S)
  ramp(S,block)
  cordon(S,block)
  monument(S,block,finishes.serpentine)
  entrances(S,block,finishes.serpentine)
}
