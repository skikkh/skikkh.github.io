import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {techNear} from './ext-c-tech-roof.js'
import {studs,parts,axis,V,forward,attach,brushed,panes,sheet,meshBatch} from './join.js'

const ink=0x272936,steel=0xbcc0c5,charcoal=0x383842,white=0xeeeeeb
const rise=.532
// 前庭の縁。360度実写523・665・667の足元の線を館の座標へ直し、来場者の写真（2025-06-20）と空中写真で確かめた。
// 階段、台、斜路の横の縁は、館の軸から少し右へ開く。
const mouth=34.35,head=24.634,stepTop=30.95,tread=.5
const lean=v=>.085*(v-head)
export const front={
  wall:v=>-3.75+.12*(v-stepTop),left:v=>1.08+.112*(v-32.2),right:v=>8.95+.153*(v-32.2),end:16.3
}
// 夢洲での足元。国土交通省の原形は歩道から同じ高さのため、実測の線で正面と側面を分ける。
export function mountainGround(x,z){
  if(x< -108||x> -69||z< -347||z> -323)return
  const u=.958868262*(x+98.782)-.283851470*(z+362.297)
  const v=.283851470*(x+98.782)+.958868262*(z+362.297)
  if(u< -11.16||u>16.441||v<21.68||v>35.1)return
  if(v>head&&u< -9.24+lean(v)){
    if(u< -11.16+lean(v))return 0
    return Math.min(rise,Math.max(0,(mouth-v)*rise/(mouth-head)))
  }
  if(v>mouth)return 0
  if(v>stepTop&&u>front.wall(v)&&(u<front.left(v)||u>front.right(v)))return Math.min(rise,Math.max(0,(stepTop+3*tread-v)*rise/(3*tread)))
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
    vec2 leaf=vec2(floor(q.x/3.885+floor(q.y/.604)*.347+.5),floor(q.y/.604));
    base*=.955+.09*fract(sin(dot(leaf,vec2(12.99,78.23)))*4375.5);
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
  const rock=brushed(S,[.092,.150,.122],`
    // 四方に連続する蛇紋石の細い方解石脈。模様を世界座標で共有する。
    vec3 mp=localP*1.726;
    vec2 mv=vec2(mp.x*.87+mp.z*.524+mp.y*.37,mp.y+mp.x*.74-mp.z*.763);
    float a0=texture2D(grain,.081*mv).g;
    float a1=texture2D(grain,.174*mv).r;
    float a2=texture2D(grain,.617*mv).g;
    float a3=texture2D(grain,mv*2.584).g;
    float veinPos=fract((a0+.623*a1+.098*a2+.021*a3)*3.34+.673*mv.x-.79*mv.y);
    float vein=(1.-smoothstep(.003,.027+min(.04,fwidth(mv.x)),min(veinPos,1.-veinPos)))*(1.-smoothstep(.032,.076,fwidth(mv.x)));
    base=base*(.219+.507*a2+.842*a0)+vec3(.62,.66,.65)*vein*(.08+.68*a2)+vec3(.072)*a3;
    // 箱に付く明るい板: 箱の面から45mm前へ出た所だけ、つや消しの金属
    vec2 plateD=vec2((localP.z-12.95+.15007*(localP.x+10.43))*.98893,(localP.z-9.68+.14577*(localP.x+8.09))*.98954);
    float plate=localP.y>11.55&&((localP.y<15.2&&abs(plateD.x-.045)<.008)||(localP.y>15.2&&abs(plateD.y-.045)<.008))?1.:0.;
    if(plate>.5)base=vec3(.80,.78,.74)*(.95+.08*texture2D(grain,localP.xy*vec2(3.1,.05)).g);
    gloss=.479;
  `,`result+=base*(1.-.9*plate)*(.053+power*(.324+.811*smoothstep(32.,33.07,localP.z)*exp(-.74*pow(localP.y-1.694,2.))));result+=atmosphere(reflect(-view,n))*(.062+.17*plate*(1.-after)+.191*pow(1.-sat(dot(view,n)),4.));`)
  return {folds,serpentine:rock,back:S.light.material(5,null,[.395,.427,.438])}
}
function leafInlay(S){
  // テラゾーの色石と葉形の平面象嵌。中心の幅と枝の向きは設計写真に合わせて調整。
  const deck=brushed(S,[.600,.640,.690],`
    vec2 loc=localP.xz;
    // 主な床は中くらいの灰色。西の斜路の脇だけ白い打ち放し（空中写真、来場者の写真、360度実写）。
    if(loc.x>-6.6+.281*(loc.y-25.))base=vec3(.372,.402,.418);
    float grit=texture2D(grain,loc*1.71).r;
    float flecks=texture2D(grain,loc*6.77).r;
    vec2 off=fract(loc/2.615);
    float seam=min(min(off.x,1.-off.x),min(off.y,1.-off.y));
    float widthPx=max(.0001,length(fwidth(loc)));
    base*=(.82+.217*grit+.187*flecks)*(1.-.21*(1.-smoothstep(.0005,.0013+widthPx*.35,seam))*min(1.,.031/widthPx));
    gloss=.23;`)
  const points=[[-11.181,rise,24.634],[-11.838,rise,20.106],[-3.026,rise,18.333],[4.41,rise,17.87],[16.768,rise,19.61],[17.26,rise,21.594],[front.end+.1,rise,stepTop],[front.right(stepTop),rise,stepTop],[front.right(32.3),rise,32.3],[front.left(32.3),rise,32.3],[front.left(stepTop),rise,stepTop],[front.wall(stepTop),rise,stepTop],[front.wall(33.95),rise,33.95],[-9.24+lean(33.95),rise,33.95],[-9.24,rise,24.634]]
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
  // 階段の前の灰色の床と、階段の下の淡い線
  for(const [a,b]of [[front.wall,front.left],[front.right,()=>front.end]]){
    sheet(S,[[a(32.4),.014,32.4],[b(32.4),.014,32.4],[b(34.72),.014,34.72],[a(34.72),.014,34.72]],deck,.02,'階段の前の床')
    sheet(S,[[a(34.72),.016,34.72],[b(34.72),.016,34.72],[b(34.78),.016,34.78],[a(34.78),.016,34.78]],S.light.material(5,null,[.600,.640,.690]),.02,'床の境の線')
  }
  const dark=[.455,.585,.625],pale=[.60,.69,.68],cloud=[.80,.815,.80]
  // 雲の形の淡い模様。位置と大きさは空中写真で読める物だけ、色は空中写真、来場者の写真、360度実写の3種類で決めた。
  const puff=(x,z,w,d,col,seed)=>{for(let i=0;i<5;i++){const t=(i-2)/2,q=Math.abs(Math.sin(seed*7.1+i*2.3));motif(x+t*w*.36,z+(q-.5)*d*.5,w*(.23+.06*q),d*(.30+.14*q),.1*(q-.5),col)}}
  for(const [x,z,w,d,c]of [[-4.3,24.6,2.5,1.9,pale],[-.1,23.9,4.6,1.4,cloud],[-1.4,30.0,3.6,1.0,dark],[1.6,28.2,2.4,.9,pale],[12.6,24.2,3.6,1.1,dark],[15.1,28.6,2.4,1.1,dark],[13.6,27.0,2.8,1.0,cloud],[14.6,30.1,2.6,.75,cloud],[10.8,29.4,2.2,.8,pale],[7.2,25.3,2.6,.9,cloud],[4.2,24.7,2.2,.8,dark],[9.6,24.0,2.0,.8,pale]])puff(x,z,w,d,c,x+z)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx)
  attach(S,'葉と花の象嵌',g,S.light.material(5,null,[1,1,1],true))
}
function ramp(S,block){
  const {box,pipe,metal,lens,beam}=S
  const light=0xffdd95,nose=0x615f59
  const glowing=incandescent(S.light,[1,.832,.635],3.945,.82)
  const line=meshBatch(S,glowing)
  const wall=S.light.material(5,null,[.600,.640,.690])
  // 4段。床の縁を最上段とし、下の3段を板の幅に合わせて置く。両端の壁の埋込足元灯を向ける。
  for(const [a,b]of [[front.wall,front.left],[front.right,()=>front.end]])for(let i=0;i<4;i++){
    const h=(4-i)*rise/4,v=stepTop+(i-.5)*tread,l=a(v)-.02,r=b(v)+.02,m=(l+r)*.5,w=r-l
    if(i)box(m,h*.5-.001,v,w,h+.002,tread,0x9ba1a8)
    box(m,h-.011,v+tread*.5-.049,w,.024,.099,nose)
    for(let j=0;j<3;j++)metal(m,h+.002,v+tread*.5-.065+.017*j,w-.04,.004,.009,0x85807c)
    for(const side of [-1,1]){
      if(!i||(side>0&&r>16))continue
      const x=side<0?l+.03:r-.03
      box(x+.01*side,h+.063,v,.035,.088,.249,ink)
      line(x-.01*side,h+.063,v,.008,.054,.207,light)
      beam(x-.05*side,h+.061,v,.041,[.401,.257,.142],1.72,.228,[-side,-.12,0])
    }
  }
  for(const x of [-2.5,-.25]){
    studs(S,x,32.85,.016,7,2)
    studs(S,x,30.45,rise,7,2)
  }
  const upright=(x,z,y,h,col)=>pipe(x,y+h*.5,z,.042,h,.042,col)
  const hand=(x,z,x2,z2,y,y2,c,d=.049)=>{
    pipe.bar(V(x,y,z),V(x2,y2,z2),d,c)
    block(x,z,x2,z2,.189)
  }
  // 東の階段の途中の手すり（665、667）
  upright(14.1,30.2,rise,.9,ink);upright(14.36,32.35,0,.9,ink);upright(14.45,33.1,0,.82,ink)
  hand(14.1,30.2,14.36,32.35,rise+.9,.9,ink);hand(14.36,32.35,14.45,33.1,.9,.82,ink)
  // 西の低い壁。前の面と、階段の西の縁へ折れる面。
  sheet(S,[[-9.24+lean(33.9)-.02,.78,33.9],[front.wall(33.9)-.30,.78,33.9],[front.wall(31)-.30,.78,31],[front.wall(31),.78,31],[front.wall(34.25),.78,34.25],[-9.24+lean(34.25)-.02,.78,34.25]],wall,.79,'西の低い壁')
  for(const x of [-7.0,-5.06])metal(x,.385,34.252,.009,.77,.005,0x646565)
  // 斜路の口の西に立つ積みブロックの柱
  for(let i=0;i<3;i++)box(-10.56,.155+i*.31,34.4,.37,.302,.42,0x9ba1a8)
  block(-10.56,34.3,-10.56,34.5,.22)
  // 黒い細い柵。支柱と上下の桟だけ。
  const guard=(p,q,y0,y1,step)=>{
    const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/step)),at=(t,y)=>V(p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t)
    for(let i=0;i<=n;i++){const a=at(i/n,0);box(a.x,(y0+y1)*.5,a.z,.038,y1-y0,.038,0x3a3e42,-Math.atan2(q[1]-p[1],q[0]-p[0]));box(a.x,y0+.006,a.z,.10,.012,.10,0x3a3e42)}
    pipe.bar(at(0,y1),at(1,y1),.034,0x3a3e42);pipe.bar(at(0,y0+.13),at(1,y0+.13),.022,0x3a3e42)
    block(p[0],p[1],q[0],q[1],.15)
  }
  guard([-9.24+lean(34.08)+.08,34.08],[front.wall(34.08)-.15,34.08],.78,1.98,1)
  guard([front.wall(34.08)-.15,34.08],[front.wall(31.1)-.15,31.1],.78,1.98,.75)
  guard([front.left(32.4)+.05,32.4],[front.right(32.4)-.1,32.4],.95,1.72,.92)
  // 西の斜路と手すり。側壁と床面は折れ位置を共有。
  const A=head,B=mouth
  sheet(S,[[-11.166,rise,A],[-9.24,rise,A],[-9.24+lean(B),0,B-.004],[-11.166+lean(B),0,B-.004]],S.light.material(5,null,[.560,.600,.650]),.073,'バリアフリー通路')
  sheet(S,[[-11.164,rise-.049,A],[-11.164,-.01,A],[-11.164+lean(B),-.01,B]],S.light.material(5,null,[.430,.455,.490]))
  for(let [x,base,slope] of [[-11.131,.8,true],[-9.24,.81,true],[-7.38,1.354,false]]){
    const top=base+(slope?rise:0),bottom=base,end=slope?B-.15:32.381,at=z=>x+(slope?lean(z):0)
    for(let j=0;j<=6;j++){
      const h=(1-j/6)*top+j/6*bottom,z=A+(end-A)*j/6,X=at(z)
      upright(X,z,h-.788,.788,steel)
      pipe(X,h-.771,z,.093,.059,.093,steel)
      if(slope&&j%2===1){
        const a=x< -10?1:-1
        box(X,h-.716,z,.049,.104,.261,steel)
        line(X+.027*a,h-.721,z,.009,.079,.224,light)
        beam(X+.061*a,h-.695,z,.028,[.486,.354,.204],1.151,.219,[a,-.277,0])
      }
    }
    for(const dy of [0,.229])hand(at(A),A,at(end-.015),end-.015,top-dy,bottom-dy,steel)
  }
  // 上端は歩廊へ折り返せるよう手すりを開ける。
  block(-11.162,A,-11.162,21.728,.169)
  block(-11.162,21.728,-5.126,21.728,.19)
  block(-5.126,21.732,-5.126,23.024,.19)
  block(-5.126,23.024,-2.777,23.024,.163)
  // 段差をまたいだ落下を避ける。正面階段と左端の勾配路だけを開く。
  for(const [a,b]of [[front.left,32.2],[front.right,32.2]])block(a(b),b,a(34.6),34.6,.15)
  block(front.left(34.5),34.5,front.right(34.5),34.5,.15)
  block(16.411,33.54,17.144,22.436,.193)
  // 低い壁の後ろの台と、4灯のポール（523と667の視線の交点）
  const px=-6.24,pz=31.9
  box(-6.25,.69,31.5,1.5,.32,2.,0x9ba1a8)
  block(-6.25,30.95,-6.25,32.05,.72)
  pipe(px,.94,pz,.23,.18,.23,ink)
  pipe(px,2.70,pz,.071,3.70,.071,ink)
  for(let j=0;j<2;j++)for(const side of [-1,1]){
    const py=4.116+.299*j
    metal(px+.144*side,py,pz,.27,.035,.048,ink)
    pipe(px+.236*side,py,pz,.089,.211,.089,ink,0,1.014,0)
    S.unit(px+.236*side,py-.062,pz-.098,.072,.009,.072,white,0,1.014,0)
  }
  beam(px,4.049,pz-.187,.419,[3.747,3.104,2.498],8.21,1.145,[0,-.47,-.857])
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
}
function monument(S,block,rock){
  const {box,metal,pipe,print,beam}=S
  const z=33.6,y=.95
  const baseLight=incandescent(S.light,[.851,.931,1.],3.543,1.446)
  // 石は前の五角形と、奥で上へずれた五角形を結んだ多面体（667、来場者の写真 2025-06-20）。
  {
    const near=[[2.80,2.93],[3.55,2.32],[3.42,1.36],[2.07,1.34],[1.94,2.08]],back=[[2.38,2.92],[3.42,2.62],[3.36,1.44],[2.12,1.42],[1.96,2.52]]
    const p=[],F=near.map(([a,b])=>[a,b,33.78]),R=back.map(([a,b])=>[a,b,32.98]),tri=(a,b,c)=>p.push(...a,...b,...c)
    for(let i=1;i<4;i++){tri(F[0],F[i+1],F[i]);tri(R[0],R[i],R[i+1])}
    for(let i=0;i<5;i++){const j=(i+1)%5;tri(F[i],F[j],R[i]);tri(F[j],R[j],R[i])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));attach(S,'蛇紋石の五角形',g,rock)
  }
  sheet(S,[[front.left(32.2),y,32.2],[front.right(32.2),y,32.2],[front.right(34.62),y,34.62],[front.left(34.62),y,34.62]],S.light.material(5,null,[.600,.640,.690]),y+.01,'石と行灯文字の台座')
  for(const x of [3.6,7.48]){
    metal(x,y*.5,34.622,.009,y-.01,.005,0x646565)
  }
  pipe(2.55,y+.19,33.45,.26,.42,.26,0x312f2c)
  for(const [px,dx]of [[1.6,-1],[3.43,1]]){
    const f=34.3
    pipe(px,y+.027,f,.114,.054,.114,steel)
    metal(px,y+.09,f,.067,.124,.045,steel)
    const a=V(px+.066*dx,y+.071,f+.08),b=V(px-.019*dx,y+.174,f-.021)
    pipe.bar(a,b,.092,steel)
    S.unit.bar(b,b.clone().lerp(a,-.069),.071,white)
    beam(px,y+.245,f+.065,.108,[2.54,2.361,1.873],2.704,.503,[-.784*dx,.896,-.32])
  }
  const types=[['T',.657,.823],['ECH',1.226,.594],['W',1.025,.836],['O',.748,.668],['RLD',1.491,.596]]
  let u=3.99
  const polished=S.light.material(5,null,[.80,.81,.82])
  for(const [label,w0,h0]of types){
    const w=w0*.915,h=h0*.83
    if(label==='O'){
      // Oは字でなく円い板。段と山の形のつや消しの金属が付く（来場者の写真）。
      const rad=h*.5,cx=u+w*.5,cy=y+.095+rad,plate=(pts,z0,d,mat)=>{const q=new T.Shape();pts.forEach(([a,b],i)=>q[i?'lineTo':'moveTo'](a*rad,b*rad));q.closePath();const g=new T.ExtrudeGeometry(q,{depth:d,steps:1,bevelEnabled:false});g.translate(cx,cy,z0);const m=attach(S,'館名のO',g,mat);return m}
      const arc=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[Math.cos(t),Math.sin(t)]})
      plate(arc(0,352.5,47),z-.05,.10,[baseLight,polished])
      const satin=incandescent(S.light,[.851,.931,1.],1.25,1.10)
      plate([...arc(156,178,3),[-.64,.02],[-.64,.25],[-.43,.25],[-.43,.12],[-.19,.12],[-.19,.39],[-.38,.39],[-.38,.69],[-.66,.69],[-.66,.41]],z+.05,.008,satin)
      plate([[-.05,.54],[.49,.30],[.46,-.09],...arc(-30,-70,6),[-.05,-.21],[-.06,-.14]],z+.05,.008,satin)
      plate([[-.66,-.10],[-.06,-.14],...arc(-120,-160,6)],z+.05,.008,satin)
      for(const t of [.27,.73])pipe(u+w*t,y+.08,z,.030,.18,.030,steel)
    }else{
      // 字の側面は磨いたステンレス。暗い共通の側面は使わない。
      const type=print(label,V(u+w*.5,y+.095,z),forward,w,h,.10,baseLight);type.material=[baseLight,polished]
      const widths={ECH:[.29,.36,.35],RLD:[.36,.28,.36]}[label]||[1];let a=0
      for(const q of widths){for(const t of label==='T'?[.4,.6]:[.24,.76])pipe(u+w*(a+q*t),y+.05,z,.030,.10,.030,steel);a+=q}
    }
    u+=w+.04
  }
  beam(6.45,y+.45,z+.195,3.9,[.693,.812,1.071],3.732,.532,[0,-.45,.77])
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
        // 開いた引戸は hall-w02.js。ここでは枠と上のガラスだけを残す。
      }else{
        J.put(glass,u+pitch*.5,cy-.066,0,pitch-.077,h-rise-.288,.022,white)
        J.metal(u+pitch*.5,rise+2.336,.004,pitch,.046,.087,ink)
      }
    }
    if(skip<0)block(cx,cz,bx,bz,.168)
    else{
      const at=t=>[cx+(bx-cx)*t/n,cz+(bz-cz)*t/n]
      block(cx,cz,...at(skip),.168)
      block(...at(skip+1),bx,bz,.168)
    }
  }
  glassRow(-2.684,20.79,2.936,23.043,4,2)
  glassRow(2.936,23.043,3.817,23.043,1)
  glassRow(9.61,23.043,12.438,23.043,2,1)
  glassRow(12.438,23.043,17.163,20.329,4)
  glass.add()
  box(6.688,h-.037,19.453,19.789,.064,6.638,0x1f2024)
  // 奥の壁・間仕切り・受付・棚は館内の実寸の部屋(hall-w02.js)が受け持つ。
  // 階段状の開口の上に残る反射天井
  for(let x of [-.936,.882,2.691,4.957,7.02,9.486,11.246,13.048,14.728]){
    metal(x,h-.081,19.049,.021,.009,3.66,ink)
    const cold=x<4,z=(cold?19.211:19.948)
    box(x,h-.088,z,.917,.077,.13,ink)
    lens(x,h-.135,z,.847,.017,.081,cold?0xbedefe:0xffedc9)
    if(x<4||x>=9)beam(x,h-.281,z,.911,cold?[4.51,4.725,5.793]:[4.46,3.972,3.417],5.2,.645,[0,-.936,.244],.419)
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
// 大理石の箱に付く、斜めの辺を持つ明るい板。2枚の写真（2025-06-20と360度実写667）で角の位置が約10cmで一致した。
function plates(S,rock){
  const pale=rock,edge=S.light.material(5,null,[.05,.055,.06])
  for(const [a,b,q]of [[[-10.43,12.95],[-3.3,11.88],[[-7.35,15.14],[-4.97,15.10],[-5.42,11.62],[-7.78,11.62]]],[[-8.09,9.68],[1.72,8.25],[[-6.42,19.50],[-4.68,19.50],[-4.88,15.26],[-6.60,15.26]]]]){
    const k=(b[1]-a[1])/(b[0]-a[0]),n=Math.hypot(1,k)
    for(const [mat,o,grow]of [[edge,.012,.05],[pale,.045,0]]){
      const c=q.map(([u,y])=>[u,y]),w=[[-1,1],[1,1],[1,-1],[-1,-1]],p=c.map(([u,y],i)=>{const U=u+w[i][0]*grow,Y=Math.min(y+w[i][1]*grow,q[0][1]+.03);return[U-k/n*o,Y,a[1]+(U-a[0])*k+o/n]})
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([p[0],p[3],p[2],p[0],p[2],p[1]].flat(),3));attach(S,'大理石の箱の明るい板',g,mat)
    }
  }
}
export function mountain(S,block){
  const finishes=techNear(material(S))
  parts(S,finishes)
  plates(S,finishes.serpentine)
  leafInlay(S)
  ramp(S,block)
  cordon(S,block)
  monument(S,block,finishes.serpentine)
  entrances(S,block,finishes.serpentine)
}
