// P26 触知図と施工者の映像を優先。膜片・膨張体・光の分布は会期写真の近似。
// 間口と入口は52-0の寸法。棟間の開口は面番号に依存しない。
import * as T from './lib/three.module.min.js'
import {coffeeFace,coffeeStart,coffeeEnd,coffeeLeft,coffeeRight,chairs} from './brazil-edge.js'
import {exhibitParts} from './exhibit-parts.js'
import {brazilPose,figures,baffles,cinema,guidance} from './exhibit-route.js'

function passage(base){
 const [x,z,c,s]=brazilPose,g=base.geometry,p=g.attributes.position,I=g.index.array
 const ids=[[],[],[],[]]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  let key=-1,y0=10,y1=0
  for(let j=0;j<3;j++){
   const k=I[i+j],a=p.getX(k)-x,b=p.getZ(k)-z,u=a*c-b*s,d=-s*a-c*b,y=p.getY(k)
   const col=u>2.24&&u<4.2?1:u> -6.7&&u< -4.78?0:-1,row=Math.abs(d-27.78)<.03?0:Math.abs(d-31.28)<.03?1:-1
   if(col<0||row<0||y<.08||y>3.25||j&&key!==row*2+col){key=-1;break}
   key=row*2+col;y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  if(key>=0&&y1-y0>3)ids[key].push(i)
 }
 if(ids.some(a=>a.length!==2))return false
 for(const i of ids.flat())I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 return true
}
// 額と文字の帯の色。面と文字を別の材質で描くので、下地の色を共有する。
const posterTones=[[.338,1.03,.624],[.943,.669,.465],[.288,.891,.941],[.52,.339,.895],[1.21,.43,.25]]
const trioTones=[[1.4,1.19,.18],[.94,1.04,1.21],[.25,.79,1.22]]
const bandTones=[[.539,.457,.923],[.025,.839,.899],[.77,.06,.045],[1.21,.84,.182],[.08,.66,.12],[1.14,.117,.227],[.05,.46,1.02],[1.09,.249,.562]]
export function brazilInterior(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 if(!base?.getObjectByName('外装066')||meshes.exhibitView||!passage(base))return
 const {batch,material,xyz,add}=exhibitParts(meshes,base,light,brazilPose,52)
 lettering(batch,material)
 runningBands(batch,material)
 rearLights(batch,material)
 coffeeStand(batch,material)
 const room=batch(),paper=batch(),screen=batch(),foil=batch(),casework=batch()
 const white=[.86,.87,.89],grey=[.34,.32,.38],black=[.033,.026,.044],gold=[.88,.54,.15],ivory=[.97,.935,.86]
 let seed=1241
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let grit=907
 const own=()=>(grit=(Math.imul(grit,1664525)+1013904223)>>>0)/4294967296
 // 触知図には第一室の隔壁二面と、奥のスクリーンを囲むハの字の壁。
 room.strip(white,[-10.22,12.62],[7.62,12.62],.063,25.24)
 room.face(white,[[-10.22,.063,25.24],[7.62,.063,25.24],[7.62,.166,27.75],[-10.22,.166,27.75]])
 for(const x of [3.2,-5.75])room.strip([.44,.44,.445],[x,27.75],[x,31.38],.166,1.86)
 room.panel(white,[-10.22,.28],[-10.22,27.71],.06,7.1)
 room.panel(white,[7.6,.28],[7.6,27.71],.06,7.75)
 // 触知図で細い横線の位置。写真で奥の映像が見えるため見通しを塞がない。
 // 低い見切りだけを残す。制作元の赤い場面では、柱の左右に腰高の横桟は無い。
 for(const [a,b] of baffles.slice(0,2))room.strip(white,a,b,.066,.053,.073)
 for(const path of baffles.slice(2))for(let i=1;i<path.length;i++)room.strip(path===baffles[3]&&i>2?black:white,path[i-1],path[i],.062,.115,5.95)
 // 紙片を敷いた帯と歩道の境。山形矢印は実写150秒で見える向き。
 for(const path of guidance)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,d]=path[i],len=Math.hypot(u-a,d-b),dx=(u-a)/len,dz=(d-b)/len
  if(Math.max(b,d)>25)continue
  for(const sign of [-1,1]){
   const X=a+sign*dz*1.08,Z=b-sign*dx*1.08
   room.strip([.74,.73,.77],[X,Z],[X+len*dx,Z+len*dz],.065,.115)
  }
 }
 for(let i=0;i<9;i++){
  const d=5.7+i*.37
  for(const side of [-1,1])room.strip(grey,[2.09,d+.48],[2.09+side*.96,d],.071,.145)
 }
 // 施工写真の白い角梁、白い柱と天井の垂れ下がり。
 for(const d of [9.32,18.4]){
  room.strip(white,[-10.18,d],[7.59,d],6.3,.23,.36)
  for(const u of [-4.36,-1.22])if((d<12)===(u< -3))room.strip(white,[u-.102,d],[u+.102,d],.062,.204,6.27)
 }
 // 入口左側の消火器、右奥の案内台。
 room.strip([.71,.046,.025],[6.08,.67],[6.22,.67],.065,.15,.44)
 room.strip(black,[6.08,.67],[6.25,.67],.505,.075,.057)
 for(const u of [5.93,6.94])room.strip(white,[u,1.06],[u,1.62],.065,.038,.79)
 room.face(white,[[5.86,.82,1.04],[7,.82,1.04],[7,1.02,1.67],[5.86,1.02,1.67]])
 // 入場口内と、金色の別棟へ抜ける扉の誘導灯。緑の枠と走る人の側は施工者75秒、扉側の取付けは5月31日の写真。
 const exit=[.012,.431,.262]
 for(const [u0,d0,s] of [[3.16,.33,1],[3.2,27.61,-1]]){
  const X=x=>u0+s*(x-3.16),D=d=>d0+s*(d-.33)
  room.strip(white,[X(2.89),d0],[X(3.43),d0],3.036,.143,.236)
  foil.panel([.029,.47,.305],[X(3.255),D(.407)],[X(3.065),D(.407)],3.066,3.244)
  foil.panel([1.28,1.4,1.38],[X(3.225),D(.41)],[X(3.09),D(.41)],3.075,3.227)
  for(const [x,y,u,v] of [[3.167,3.173,3.134,3.129],[3.167,3.17,3.196,3.159],[3.196,3.159,3.216,3.142],[3.167,3.177,3.123,3.171],[3.123,3.171,3.119,3.143],[3.135,3.136,3.172,3.128],[3.172,3.128,3.208,3.081],[3.135,3.134,3.105,3.102],[3.105,3.102,3.063,3.103]]){
   foil.face(exit,[[X(x-.008),y-.006,D(.413)],[X(x+.008),y+.006,D(.413)],[X(u+.008),v+.006,D(.413)],[X(u-.008),v-.006,D(.413)]])
  }
  for(let j=0;j<12;j++){
   const t=i=>[X(3.169+.015*Math.cos(i*.523599)),3.201+.015*Math.sin(i*.523599),D(.413)]
   foil.face(exit,[[X(3.169),3.201,D(.413)],t(j),t(j+1)])
  }
 }
 // 棟間の金色の額縁は触知図の二つの開口を避ける。
 // 白い展示室から見える面だけは白い。
 for(const [d,tone] of [[27.72,white],[27.85,gold],[31.19,gold],[31.36,gold]]){
  for(const [a,b] of [[-10.18,-6.69],[-4.77,2.24],[4.2,7.65]])room.panel(tone,[a,d],[b,d],.166,3.26)
  room.panel(tone,[-10.18,d],[7.65,d],3.26,5.13)
 }
 linkPassage(room,foil)
 room.strip(gold,[-1.24,35.94],[7.56,35.94],.166,9.2)
 room.strip(black,[-10.18,35.94],[-1.24,35.94],.166,9.2)
 room.panel(gold,[7.56,31.34],[7.56,40.56],.16,6.2)
 room.panel(black,[-10.18,31.34],[-10.18,40.56],.16,6.2)
 room.strip(black,[-10.18,35.94],[7.56,35.94],6.2,9.2)
 for(const [a,b] of cinema)room.strip(black,a,b,.166,.14,5.98)
 room.panel(black,[-10.18,40.38],[-8.21,40.38],.166,6.2)
 room.panel(gold,[-1.24,40.28],[7.56,40.28],.166,6.2)
 // 金色の長辺の五面は見学記録の同時撮影。三面の並びは別角度の記録を使用。
 for(const [i,tone]of posterTones.entries()){
  const l=31.79+(4-i)*1.665,r=l+1.48
  room.strip([.44,.229,.076],[7.52,r],[7.52,l],.46,.065,2.43)
  foil.panel(tone,[7.48,r],[7.48,l],.46,2.89)
  screen.panel([0,1,0],[7.473,r-.077],[7.473,l+.077],.718,2.64,posterUV(i))
  foil.panel([.315,.208,.163],[7.542,l-.032],[7.542,l-.156],1.41,1.594)
  for(let j=0;j<6;j++)foil.panel([.73,.624,.529],[7.538,l-.042],[7.538,l-.132+.014*(j%3)],1.55-j*.017,1.555-j*.017)
 }
 // 入口正面の黄色の額は廊下の向こうに見える。映像面の隣に三面の並び。
 for(const [i,tone]of trioTones.entries()){
  const l=1.44+i*1.941,r=l+1.51
  room.strip([.443,.225,.065],[l,40.235],[r,40.235],.45,.074,2.56)
  foil.panel(tone,[l,40.186],[r,40.186],.45,3.01)
  screen.panel([0,.25+i*.25,0],[l+.083,40.176],[r-.083,40.176],.677,2.77,[[0,0],[1,0],[1,1],[0,1]])
 }
 // 施工映像58秒と制作元の折れ曲がる帯。出口のガラス側だけ短く折り返す。
 room.panel(gold,[-10.132,31.39],[-10.132,40.36],.167,6.17)
 for(const [j,col]of bandTones.entries()){
  const y=.36+.31*(7-j)
  foil.panel(col,[-10.081,31.41],[-10.081,38.86],y,y+.309)
  foil.panel(col,[-6.79,31.41],[-10.081,31.41],y,y+.309)
 }
 // 文字帯の端の扉と多目的室の案内。通行域の外に寄せる。
 room.strip([.31,.242,.23],[-10.058,38.914],[-10.058,40.177],.17,.053,2.64)
 room.strip(ivory,[-10.044,38.928],[-9.983,38.928],1.03,.036,.033)
 for(const d of [38.89,40.2])room.strip(gold,[-10.081,d],[-9.99,d],.17,.048,2.72)
 room.strip(ivory,[-9.987,38.924],[-9.987,39.05],1.03,.033,.033)
 room.strip(gold,[-9.841,38.4],[-9.841,38.431],.17,.03,1.063)
 room.strip([.636,.572,.465],[-9.84,38.129],[-9.84,38.714],1.19,.042,.426)
 room.panel([.922,.884,.808],[-9.815,38.15],[-9.815,38.693],1.213,1.596)
 // 案内図の家具は二列三台。透明箱の中に金色の包み。
 for(let i=0;i<234;i++)rnd() // 前の版の箱が使った乱数の回数。天井の細片と手の並びを変えない。
 for(const x of [.4,5.42])for(const d of [33.42,35.46,37.5]){
  const stamp=x<1&&d>37
  // 同じ記事の写真では、床から高さ約.55mの透明な箱。中段の透明板の上に金色の包みを仕切りごとに詰め、下段は床まで見通せる。
  for(const e of [-.45,.45])for(const f of [-.41,.41])room.strip(ivory,[x+e-.008,d+f],[x+e+.008,d+f],.166,.016,.55)
  for(let k=0;k<384;k++){
   const a=x+(k%12-5.5)*.072+own()*.05-.025,b=d+(Math.floor(k/12)%8-3.5)*.098+own()*.06-.03,y=.395+.066*Math.floor(k/96)+.05*own(),t=own()*6.283,l=.058+.034*own(),q=.72+1.05*own()**2
   const e=[Math.cos(t)*l,Math.sin(t)*l],f=[-Math.sin(t)*l*.62,Math.cos(t)*l*.62],h=.045*own()
   if(stamp)continue
   foil.face([1.2*q,.8*q,.24*q],[[a-e[0],y,b-e[1]],[a+f[0],y+h,b+f[1]],[a-f[0],y+h*.4,b-f[1]]])
   foil.face([.92*q,.56*q,.13*q],[[a+e[0],y+h*.7,b+e[1]],[a+f[0],y+h,b+f[1]],[a-f[0],y+h*.4,b-f[1]]])
  }
  if(stamp){
   // 見学記録29・33と7月の来場記。角の穴あき板、中央の図解、外周の白い仕切り台。
   casework.panel(ivory,[x-.46,d-.42],[x+.46,d-.42],.166,.527)
   casework.panel(ivory,[x-.46,d+.42],[x+.46,d+.42],.166,.527)
   for(const side of [-1,1])casework.panel(ivory,[x+side*.46,d-.42],[x+side*.46,d+.42],.166,.527)
   room.strip(ivory,[x-.46,d],[x+.46,d],.528,.84,.025)
   for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*.345,b=d+j*.315
    room.strip(white,[a-.112,b],[a+.112,b],.551,.204,.164)
    for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){
     if(!m&&!n)continue
     const dot=v=>[a+m*.054+.016*Math.cos(v*.785398),.717,b+n*.05+.016*Math.sin(v*.785398)]
     for(let k=0;k<8;k++)room.face([.341,.307,.28],[[a+m*.054,.717,b+n*.05],dot(k),dot(k+1)])
    }
   }
   for(let j=-2;j<=2;j++){
    const a=x+j*.23,b=d+j*.21
    if(j!==0){
     room.strip(ivory,[a-.004,d-.42],[a+.004,d+.42],.55,.009,.163)
     room.strip(ivory,[x-.46,b],[x+.46,b],.55,.009,.163)
    }else{
     for(const sign of [-1,1]){
      room.strip(ivory,[x+.23*sign,d],[x+.455*sign,d],.55,.009,.163)
      room.strip(ivory,[x,d+.21*sign],[x,d+.418*sign],.55,.009,.163)
     }
    }
   }
   room.strip(gold,[x-.23,d],[x+.23,d],.549,.42,.166)
   screen.face([0,1,0],[[x-.227,.718,d-.207],[x+.227,.718,d-.207],[x+.227,.718,d+.207],[x-.227,.718,d+.207]],[[.703,.514],[.992,.514],[.992,.838],[.703,.838]])
   continue
  }
  for(const side of [-1,1]){
   casework.panel(ivory,[x-.46,d+.42*side],[x+.46,d+.42*side],.166,.716)
   casework.panel(ivory,[x+.46*side,d-.42],[x+.46*side,d+.42],.166,.716)
  }
  casework.strip(ivory,[x-.46,d],[x+.46,d],.716,.84);casework.strip(gold,[x-.45,d],[x+.45,d],.385,.82)
  casework.panel(ivory,[x,d-.42],[x,d+.42],.385,.716)
  for(const r of [-.21,0,.21])casework.panel(ivory,[x-.46,d+r],[x+.46,d+r],.385,.716)
  for(const r of [-.42,.42])room.strip(ivory,[x-.462,d+r],[x+.462,d+r],.714,.01,.008)
  for(const r of [-.46,.46])room.strip(ivory,[x+r-.005,d],[x+r+.005,d],.714,.85,.008)
 }
 // 柱の脇の、映像の方を向く白い折りたたみ椅子。制作元の赤い場面と白い場面の両方に写る。位置は概算。
 for(const [x,d] of chairs){
  const rod=(a,b,r=.011)=>{for(const [p,q] of [[r,0],[0,r]])room.face([.9,.9,.93],[[x+a[0]-p,a[1],d+a[2]-q],[x+a[0]+p,a[1],d+a[2]+q],[x+b[0]+p,b[1],d+b[2]+q],[x+b[0]-p,b[1],d+b[2]-q]])}
  for(const s of [-.27,.27]){
   rod([s,.07,-.27],[s,.64,.25]);rod([s,.07,.29],[s,.64,-.27]);rod([s,.4,-.2],[s,.9,-.4]);rod([s,.44,.24],[s,.4,-.2])
   room.strip(white,[x+s,d-.29],[x+s,d+.26],.64,.04,.02)
  }
  for(const [y,z] of [[.07,-.27],[.07,.29],[.9,-.4]])rod([-.27,y,z],[.27,y,z])
  room.face(white,[[x-.26,.44,d+.24],[x+.26,.44,d+.24],[x+.26,.4,d-.2],[x-.26,.4,d-.2]])
  room.face(white,[[x-.26,.43,d-.215],[x+.26,.43,d-.215],[x+.26,.89,d-.4],[x-.26,.89,d-.4]])
 }
 // 金色の細片と白の空気膜を別々の断面で作る。
 for(let i=0;i<1670;i++){
  const x=i%5?rnd()*8.7-1.2:rnd()*2.77-10.14,d=31.4+8.8*rnd(),y=3.117+.83*rnd(),k=.53+rnd()*.72
  const a=i*2.399,c=.058*Math.cos(a),b=.058*Math.sin(a)
  const lo=[[x-c,y,d-b],[x+c,y+.018,d+b]],mid=[[x-b*.73,4.01,d+c*.76],[x+b,4.03,d-c]]
  const hi=[[x-.047,6.2,d],[x+.047,6.2,d+.059]]
  const tone=[k,k*.66,k*.21],uv=[[0,0],[1,0],[1,1],[0,1]]
  paper.face(tone,[...lo,mid[1],mid[0]],uv)
  paper.face(tone,[...mid,hi[1],hi[0]],uv)
 }
 // 棟間の通路の上部。両側の壁の撮影面で高さ4.3〜5.1mに写る。
 for(let i=0;i<620;i++){
  const x=-10.1+17.6*own(),d=27.95+3.15*own(),y=4.27+.5*own(),t=own()*3.14,w=.035+.04*own(),k=.55+.75*own(),a=w*Math.cos(t),b=w*Math.sin(t)
  paper.face([k,k*.66,k*.21],[[x-a,y,d-b],[x+a,y+.02,d+b],[x+a*.6,5.13,d+b*.6],[x-a*.6,5.13,d-b*.6]],[[0,0],[1,0],[1,1],[0,1]])
 }
 const vitrine=material('tint*=.29+.69*pow(1.-abs(dot(n,eye)),2.);')
 vitrine.transparent=true;vitrine.depthWrite=false;vitrine.forceSinglePass=true
 vitrine.fragmentShader=vitrine.fragmentShader.replace('vec4(haze(tint,P),1.)','vec4(haze(tint,P),.24)')
 casework.mesh('金色の箱の透明な側面',vitrine,19)
 foil.mesh('別棟の額縁と帯状の発光面',material('tint=col;'),32)
 // 空気膜の一枚は四隅が尖る枕形。辺の中ほどが内へ寄り、表と裏の両方が膨らむ。
 const verts=[],faces=[],coords=[],steps=[-1,-.55,0,.55,1]
 for(const f of [1,-1])for(const [j,b] of steps.entries())for(const [i,a] of steps.entries()){
  const k=verts.length,full=Math.sqrt((1-a*a)*(1-b*b))
  verts.push([f*.16*full,.4*b*(1-.085*(1-a*a)*b*b),.4*a*(1-.085*(1-b*b)*a*a)]);coords.push([a,b])
  if(i&&j)faces.push(...f>0?[k-6,k,k-5,k-6,k-1,k]:[k-6,k-5,k,k-6,k,k-1])
 }
 const pocket=new T.BufferGeometry()
 pocket.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3))
 pocket.setAttribute('color',new T.Float32BufferAttribute(verts.flatMap(()=>[.945,.941,.99]),3))
 pocket.setAttribute('uv',new T.Float32BufferAttribute(coords.flat(),2))
 pocket.setIndex(faces);pocket.computeVertexNormals()
 for(const side of [-1,1]){
  const x=side<0?-10.13:7.52
  for(let j=0;j<37;j++){
   const d=.51+j*.605
   room.strip(white,[x-.014,d],[x+.014,d],.074,.024,5.84)
   if(j%9===4){
    room.strip([.79,.782,.84],[x-side*.066,d],[x-side*.478,d],.07,.55,.515)
    for(let k=0;k<9;k++)room.panel([.283,.259,.319],[x-side*.482,d-.17],[x-side*.482,d+.17],.132+k*.036,.142+k*.036)
   }
  }
 }
 // 5月31日の写真（床の表示・立体）では、白い歩道と文字の帯の外側が、黒い線を刷った白い膜片で一面に覆われる。
 const bed=batch(),off=(u,d)=>{
  let m=9
  for(const path of guidance)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[e,f]=path[i],x=e-a,z=f-b,t=Math.min(1,Math.max(0,((u-a)*x+(d-b)*z)/(x*x+z*z)))
   m=Math.min(m,Math.hypot(u-a-t*x,d-b-t*z))
  }
  return m
 }
 const cellU=.42,cellD=.4
 for(let d=1.95;d<24.75;d+=cellD)for(let u=-9.98;u<7.4;u+=cellU){
  const far=off(u+cellU/2,d+cellD/2)
  if(far<1.42)continue
  bed.face(white,[[u,.069,d],[u+cellU,.069,d],[u+cellU,.069,d+cellD],[u,.069,d+cellD]])
 }
 for(let i=0;i<5200;i++){
  const u=own()*17.2-9.9,d=1.7+own()*23,far=off(u,d),t=own()*6.283,l=.1+.11*own(),w=.045+.05*own(),y=.075+.05*own(),h=.012+.055*own(),k=.86+.2*own()
  if(far<1.24+.22*own()||u>5.6&&d<1.9)continue
  const e=[Math.cos(t),Math.sin(t)],P=(a,b,y)=>[u+a*l*e[0]-b*w*e[1],y,d+a*l*e[1]+b*w*e[0]]
  paper.face(white.map(v=>v*k),[P(-1,-1,y),P(0,-1.1,y+h),P(.1,1,y+h*.8),P(-1,.9,y+.01)])
  paper.face(white.map(v=>v*k*.93),[P(0,-1.1,y+h),P(1,-.8,y),P(.9,1,y+.004),P(.1,1,y+h*.8)])
 }
 for(const [u,d]of figures)for(let i=0;i<136;i++){
  const r=Math.sqrt(rnd()),a=rnd()*6.283,x=u+Math.cos(a)*r*1.36,z=d+Math.sin(a)*r*1.27
  const y=.09+.13*rnd()*(1.34-r)
  paper.face(white,[[x-.145,y,z],[x-.036,y+.087,z+.106],[x+.156,y,z+.051],[x+.065,y-.02,z-.105]])
 }
 // 床と壁の照明は青紫の場面と夕方に外から見えた赤色。公演の時間推移は未確定。
 const wash=`
  vec2 q=P.xz-vec2(109.868526,84.299022);
  float u=dot(q,vec2(.95455247,.29804293));
  float d=dot(q,vec2(.29804293,-.95455247));
  float low=1.-smoothstep(.1,3.6,P.y);
  vec3 hue=mix(vec3(.878,.844,.98),vec3(1.053,.502,.418),on);
  float edge=abs(u+1.32);
  float pool=exp(-.46*abs(8.-edge))+.65*exp(-.56*abs(d-18.4));
  hue+=vec3(.145,.063,.32)*pool+vec3(.36,.151,.036)*smoothstep(15.,23.,d);
  hue=mix(hue,vec3(.876,.91,.974),(.89-.8*on)*(1.-smoothstep(.6,6.,d)));
  float spot=sin(.72*u+.26*d)*cos(.51*d-.38*u);
  hue+=vec3(.142,.115,.197)*spot;
  hue+=vec3(.23,.165,.35)*pow(max(0.,sin(1.7*d+.69*u)),7.)*smoothstep(2.1,4.8,P.y);
  float lightness=.68+.23*abs(n.y)+.13*dot(n,normalize(vec3(.3,.7,-.5)))+.11*low;
  tint*=hue*lightness;
  if(d<24.){
   float v=exp(-.24*abs(d-16.7));
   tint+=vec3(.09,.02,.36)*v*pow(.5+.5*cos(u*2.7+P.y),4.);
   tint+=vec3(.045,.34,.086)*on*smoothstep(3.4,5.,P.y)*pow(.5+.5*sin(.9*u+d*.58),10.);
  }
  if(P.y<.36&&d<24.){
   float nearBody=min(length(vec2(u+.65,d-7.81)),length(vec2(u-3.48,d-9.27)));
   nearBody=min(nearBody,min(length(vec2(u-.19,d-13.91)),length(vec2(u+1.7,d-13.76))));
   nearBody=min(nearBody,min(length(vec2(u-.39,d-22.04)),length(vec2(u+4.79,d-19.54))));
   tint*=1.-.41*exp(-3.08*max(.0,nearBody-.16));
  }
  if(d<24.){
   float scatter=(.23-.121*on)*smoothstep(3.,18.,distance(cameraPosition,P));
   tint=mix(tint,mix(vec3(.711,.659,.938),vec3(.89,.309,.158),on),scatter);
   float ember=exp(-.37*length(vec2(d-22.,.74*(u+1.28))));
   tint=mix(tint,tint*vec3(1.18,.49,.22)+vec3(.141,.074,.028),ember*.783);
  }
  if(d<24.){
   float green=pow(.5+.5*cos(.96*d+.83*u+1.23*cos(.68*u-.43*d)),3.1)*smoothstep(2.6,4.56,P.y);
   float red=pow(.5+.5*sin(u*1.42-.91*d+P.y*.72),4.);
   tint*=1.-on*(.294-.131*green-.192*red);
   tint=mix(tint,tint*vec3(.409,.774,.653)+vec3(.032,.552,.058),on*green);
   tint+=on*vec3(.435,.009,.006)*red*smoothstep(1.9,4.7,P.y);
   tint+=vec3(.072,.068,.142)*(1.-on)*pow(.5+.5*cos(d*1.1-u),4.);
  }
  if(d>27.78){
   tint=col*(.68+.28*abs(n.y)+.14*abs(n.x))*(.94+.075*cos(d*2.));
   float edgeGlow=.5+.5*sin(u*1.91+sin(.68*d)+.41*P.y);
   if(P.y>.23&&col.r>.72&&col.g<.69)tint*=.82+.23*edgeGlow+.096*cos(.68*P.y);
  }
 `
 const pockets=add(pocket,material(wash+`
  // 溶着した縁と、四隅から中央へ伸びる張りの筋。向こうの光を通す薄い膜の明暗。
  vec2 st=abs(U);
  float far=max(st.x,st.y),near=min(st.x,st.y),soft=fwidth(U.x)+fwidth(U.y);
  float weld=1.-smoothstep(.012,.05+soft,1.-far);
  float ridge=(1.-smoothstep(.0,.045+soft,far-near))*smoothstep(.1,.8,far)*(1.-smoothstep(.2,.7,soft));
  float glow=pow(1.-abs(dot(n,eye)),2.);
  float fold=sin((far-near)*52.+3.*U.x)*smoothstep(.62,1.,far)*smoothstep(.3,.9,near)*(1.-smoothstep(.02,.12,soft));
  tint*=.76+.26*(1.-far*far)+.17*n.y+.05*fold;
  tint+=vec3(.27,.262,.318)*ridge+vec3(.214,.21,.262)*weld*(1.-smoothstep(.1,.5,soft))+vec3(.17,.155,.226)*glow;
 `),'側壁の空気膜',34,2*9*36+9*13)
 // 表と裏は縁で重なる。見えている側だけを描く。
 pockets.material.side=T.FrontSide
 const matrix=new T.Matrix4()
 let slot=0
 // 入口側の面が見える向きへ傾けた重なり。別棟へ向かうハの字の壁の両面にも、5月31日の写真で同じ膜がある。
 function pad(u,d,y,beta,lean,k){
  const h=i=>{const v=Math.sin(k*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)-.5}
  matrix.makeRotationFromEuler(new T.Euler(Math.PI/4+1.1*h(1),-.30256+beta+lean*(h(4)>.29?-.38:.62+.5*h(2)),.66*h(3),'YZX'))
  const scale=1.02+.2*h(5)
  matrix.scale(new T.Vector3(1+.3*h(6),scale,scale));matrix.setPosition(...xyz(u,y,d));pockets.setMatrixAt(slot++,matrix)
 }
 for(const side of [-1,1])for(let row=0;row<9;row++)for(let col=0;col<36;col++)
  pad(side<0?-9.97:7.35,.77+col*.605+(row%2)*.265,1.0+row*.567,side<0?0:Math.PI,side,slot)
 for(const [a,b,beta,lean,count] of [[[3.95,23.25],[1.91,26.69],.5353,-1,6],[[5.05,27.53],[7.63,23.3],-2.5943,1,7]]){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/len,(b[1]-a[1])/len]
  for(let row=0;row<9;row++)for(let col=0;col<count;col++){
   const t=.5+col*(len-1)/(count-.5)+(row%2)*.26
   pad(a[0]+e[0]*t+.17*Math.cos(beta),a[1]+e[1]*t+.17*Math.sin(beta),1.0+row*.567,beta,lean,slot)
  }
 }
 pockets.computeBoundingSphere()
 room.mesh('白い展示室・案内台・二棟の通路と映像室',material(wash+`
  // 膜の重なりの隙間に見える奥の暗がり。
  if(P.y>.93&&d<24.&&(u>7.49||u< -10.113))tint*=.48;
  if(P.y<.91&&P.y>.09&&d>1.2&&d<23.3&&(u>7.49||u< -10.113)){
   vec2 cell=abs(fract(vec2(d,P.y)*24.)-.5);
   float grid=1.-smoothstep(.006,.047+fwidth(d)*4.,min(cell.x,cell.y));
   tint*=1.-.22*grid*(1.-smoothstep(.005,.054,fwidth(d)));
  }
  if(P.y<.19&&d<25.){
   float fall=exp(-.18*max(0.,d))*smoothstep(5.,9.1,edge);
   tint*=1.-.24*fall;
   tint+=vec3(.33,.133,.096)*smoothstep(11.,21.5,d)*exp(-.52*edge);
   tint+=vec3(.084,.052,.16)*pow(.5+.5*sin(u*1.3+d),9.)*smoothstep(1.,6.,d);

   tint*=.948-.12*exp(-.27*abs(8.-edge))+.073*sin(d*.85)*cos(u*1.34);
  }
  if(P.y<.2&&d>31.4){
   float s=abs(fract(u*.83)-.5),t=abs(fract(d*.83)-.5);
   tint*=.84+.15*smoothstep(.0,.014,min(s,t));
   if(u> -1.2){
    float raw=abs(fract((d-33.42)*.49+.5)-.5)*2.04;
    float dist=length(vec2(abs(abs(u-2.91)-2.51),raw));
    tint*=1.-.46*exp(-3.*dist);
    tint+=vec3(.39,.215,.071)*exp(-1.6*dist)*(.75+.25*sin(d*48.));
   }
   if(u> -1.2)tint+=vec3(.48,.343,.126)*exp(-.79*abs(u-6.4))*pow(.5+.5*cos(3.36*(d-33.84)),5.);
   float gloss=.23+.63*pow(1.-abs(eye.y),2.);
   vec2 v=vec2(dot(eye.xz,vec2(.95455247,.29804293)),dot(eye.xz,vec2(.29804293,-.95455247)));
   float z=(40.22-d)/max(.01,-v.y);
   float x=u-v.x*z,h=z*eye.y;
   float catchLight=(1.-smoothstep(2.69,3.33,h))*smoothstep(.15,.7,x)*(1.-smoothstep(5.68,6.14,x));
   vec3 bands=mix(vec3(.772,.542,.131),vec3(.548,.752,.915),smoothstep(1.91,2.6,x));
   tint=mix(tint,bands+.15,catchLight*gloss*.81);
   if(u< -1.24){
    tint+=vec3(.029,.033,.089)*(.75+.22*cos(d*4.+u*3.));
    float t=(u+10.08)/max(.01,v.x);
    float e=t*eye.y;
    float z2=d-v.y*t;
    float lit=smoothstep(.18,.47,e)*(1.-smoothstep(2.74,3.32,e))*smoothstep(31.1,31.65,z2)*(1.-smoothstep(38.62,39.3,z2));
    tint+=gloss*lit*(vec3(.437,.401,.503)+.381*cos(vec3(3.1,2.3,2.8)*e*3.86+vec3(.141,1.4,3.41)));
    tint+=vec3(.292,.119,.03)*exp(-1.46*abs(u+10.141));
    float goldEnd=1.-smoothstep(31.54,33.32,d);
    tint=mix(tint,vec3(.719,.329,.048)+.184*bands,goldEnd*smoothstep(7.21,8.64,-u));
    float image=exp(-.483*abs(u+4.56))*(.57+.44*cos(1.33*u+.17*d));
    float reflected=exp(-1.24*abs(u+4.55+(40.26-d)*v.x/max(.011,-v.y)));
    image+=reflected*(1.-smoothstep(4.72,5.91,h));
    tint+=vec3(.152,.299,.648)*gloss*image;
    tint+=vec3(.182,.082,.041)*gloss*exp(-.86*abs(u+1.78));
   }else{
    float stripe=.68+.16*sin(3.*d)+.11*cos(3.71*d);
    tint+=vec3(.18,.12,.078)*gloss*stripe+.08*grain(floor(P.xz*91.));
    tint+=gloss*vec3(.23,.26,.29)*exp(-.42*abs(6.99-u))*smoothstep(.28,.47,abs(fract((d-31.79)/1.665)-.5));
   }
  }
 `),70)
 // 白い天井下地と吊り点。NUSSLI 23秒の面から吊元を外さない。
 roomCover(paper)
 function roomCover(sheet){
  sheet.strip(white,[-10.2,11.87],[7.59,11.87],6.89,23.2)
  // 天井から床の近くまで垂れる細い帯。制作元の赤い場面で下端が目の高さ付近まで届く。
  for(let i=0;i<26;i++){
   const x=-9.3+16.1*own(),d=2.2+20*own(),y=1.85+1.5*own()**2,t=own()*3.14,w=.017
   sheet.panel(white,[x-w*Math.cos(t),d-w*Math.sin(t)],[x+w*Math.cos(t),d+w*Math.sin(t)],y,6.6)
  }
  for(let i=0;i<2800;i++){
   const x=-10.07+17.47*own(),z=.71+22.35*own(),y=5.78+own()*.791-.38*Math.sin(z*1.8+x)
   const a=.052+own()*.063,b=(own()-.5)*.17
   sheet.face(white,[[x,y,z],[x+a,y+.041,z+b],[x+a+.024,6.87,z+b*.6],[x,6.87,z]])
  }
  for(let i=0;i<19;i++){
   const d=1.16+1.13*i
   sheet.strip(white,[-10,d],[7.54,d],6.67,.152,.22)
  }
 }
 // 垂下する白い大きな手。手掌、異なる長さの四指、親指、吊元を同一形状にまとめる。
 const form=new T.IcosahedronGeometry(1,1),source=form.attributes.position
 // 膨らんだ面では正二十面体の稜線を出さず、継ぎ目と印刷を残す。
 const normals=new Map()
 function smooth(target,g){
  const values=normals.get(target)
  if(values?.length===g.attributes.normal.array.length)g.attributes.normal.array.set(values)
  normals.delete(target)
  return g
 }
 function oval(target,tone,a,b,r,w=r){
  if(!normals.has(target))normals.set(target,[])
  const values=normals.get(target),c=brazilPose[2],s=brazilPose[3]
  const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
  const dir=end.sub(start),h=dir.length()/2
  const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  const vec=new T.Vector3()
  for(let i=0;i<source.count;i+=3){
   const pts=[]
   for(let j=0;j<3;j++){
    vec.fromBufferAttribute(source,i+j)
    const {x,y,z}=vec,Y=Math.sign(y)*Math.pow(Math.abs(y),.8)
    vec.set(x/r,y*Math.pow(Math.abs(y),.2)/(.8*h),z/w).applyQuaternion(rot).normalize()
    values.push(c*vec.x-s*vec.z,vec.y,-s*vec.x-c*vec.z)
    vec.set(x*r,Y*h,z*w).applyQuaternion(rot).add(mid)
    pts.push(vec.toArray())
   }
   target.face(tone,pts,target===sculpture?pts.map(([x,y,z])=>[x+.78*z,y-.213*z]):undefined)
  }
 }
 const sculpture=batch(),glow=[1.06,1.022,1.113]
 for(const [i,[x,d]] of figures.entries()){
  // 膨張と収縮で形の異なる時点。立っている姿、低くしぼんだ膜を区別。
  // 入口から見て中央に抱き合う像、横に手を取り合う像、手前に低い像。
  // 触知図には各造形の種類がないため、写真上の相対位置から割り当てる。
  if([8,11].includes(i)){
   for(let j=0;j<4;j++)oval(sculpture,white,[x-.58,.116,d+j*.105],[x+.58,.16+.038*j,d-.21],.094,.16)
   continue
  }
  const h=i===7?1.11:1
  const link=(a,b,r,w)=>oval(sculpture,glow,[x+a[0],.11+a[1]*h,d+a[2]],[x+b[0],.11+b[1]*h,d+b[2]],r,w)
  // 太陽の前で脚を投げ出した姿。座面を膜片に埋め、歩道に出ない長さにする。
  if(i===0){
   link([0,-.025,.01],[0,.71,.152],.268,.194)
   link([0,.54,.141],[-.041,.891,.112],.135,.133)
   for(const side of [-1,1]){
    link([side*.106,.115,.06],[side*.21,.144,-.425],.135)
    link([side*.191,.149,-.32],[side*.295,.04,-.739],.103)
    link([side*.293,.003,-.74],[side*.3,.215,-.71],.088,.119)
    link([side*.159,.633,.14],[side*.289,.242,.052],.103)
    link([side*.281,.34,.056],[side*.334,.056,-.145],.079)
   }
   continue
  }
  if(i===6){
   link([0,.43,.01],[0,.99,-.18],.204,.19)
   link([0,.87,-.17],[0,1.18,-.29],.145)
   for(const sign of [-1,1]){
    link([sign*.127,.55,0],[sign*.21,.046,-.19],.122)
    link([sign*.21,.086,-.19],[sign*.178,.048,.418],.09)
    link([sign*.168,.885,-.116],[sign*.23,.27,-.365],.086)
   }
   continue
  }
  // 入口から向かって左奥の二人は間を空け、片腕だけを伸ばして中央でつなぐ。
  if(i===1){
   for(const side of [-1,1]){
    const a=side*.478
    link([a,.662,0],[a,1.47,0],.213,.171)
    link([a,1.346,0],[a-side*.037,1.748,-.026],.138)
    link([a,1.367,0],[0,1.152,-.051],.081)
    link([a+side*.116,1.4,0],[a+side*.261,.798,-.067],.083)
    for(const sign of [-1,1]){
     link([a+sign*.085,.871,0],[a+sign*.126,.277,sign*.041],.112)
     link([a+sign*.125,.423,sign*.041],[a+sign*.122,.023,sign*.022],.086)
     link([a+sign*.118,.043,.085],[a+sign*.126,.028,-.2],.08)
    }
   }
   continue
  }
  if(i===7||i===3){
   const gap=i===7?.218:.394
   for(const side of [-1,1]){
    const a=side*gap,b=side*(gap-.044),v=side*.066,head=i===7?.112:.009
    link([a,.642,v],[b,1.483,v],.192,.163)
    link([b,1.36,v],[b,1.55,v],.089)
    link([b,1.467,v+head],[b-side*.06,1.768,v+head],.131,.124)
    for(const sign of [-1,1]){
     const z=v+sign*.113
     link([a,.82,z],[a+side*.025,.31,z],.099)
     link([a+side*.025,.43,z],[a+side*.061,.008,z+.014],.088)
     link([a+side*.104,.042,z],[a-side*.145,.037,z],.063)
     const across=i===7?-a-side*.134:sign<0?0:-side*.354
     const end=i===7?1.315:sign<0?.967:1.384
     link([b,1.39,z],[a*.46,end-.059,z+sign*.121],.072)
     link([a*.55,end-.054,z+sign*.126],[across,end,z+sign*.137],.064)
    }
   }
   continue
  }
  link([0,.61,0],[0,1.5,0],.236,.165)
  link([0,1.39,0],[.015,1.76,-.04],.144,.136)
  for(const sign of [-1,1]){
   link([sign*.09,.87,0],[sign*.138,.34,sign*.064],.117,.119)
   link([sign*.138,.45,sign*.064],[sign*.13,-.02,sign*.076],.092)
   link([sign*.13,.04,sign*.075],[sign*.13,.03,sign*.075-.2],.073)
   const front=[1,4,5,9].includes(i)
   link([sign*.16,1.39,0],[sign*.32,1.04,-.065],.086)
   link([sign*.32,1.09,-.06],[sign*(front?.17:.35),front?1.16:.765,front?-.382:-.127],.075)
   if(i===10){
    link([sign*.035,1.38,.11],[sign*.69,1.66,.27],.18,.124)
    link([sign*.15,1.42,.105],[sign*.735,1.12,.22],.108,.097)
   }
  }
 }
 const map=brazilMap(),print=clothPrint()
 const cloth=()=>{
  const mat=material(wash+`
  // 印刷は布に沿う長さで貼る。造形は膨らむ前の座標なので、膨張しても線が滑らない。
  tint*=1.-.8*texture2D(mapInk,U*.87).r*step(col.r,1.5);
  tint*=.823+.144*dot(n,eye)+.032*cos(38.*u+sin(P.y*31.));
  tint+=vec3(.105,.102,.144)*pow(abs(dot(n,normalize(vec3(.51,.29,.89)))),5.);
  tint+=vec3(.185,.165,.266)*pow(max(0.,sin(1.81*d+.79*u)),4.);
  tint*=.92+.11*grain(floor(vec2(u,d)*1.13));
  if(P.y<2.34)tint+=vec3(.114,.131,.482)*pow(.5+.5*sin(3.34*u+d),3.);
  tint+=vec3(.117,.112,.185)*pow(1.-abs(dot(n,eye)),2.);
  if(d>19.6)tint*=mix(vec3(1.),vec3(.864,.781,.723),smoothstep(19.6,21.7,d));
  tint*=.53+.47*smoothstep(.043,.44,P.y);
  if(col.r>1.5)tint=max(tint,vec3(1.05,1.03,1.12));
 `,{mapInk:{value:print}})
  mat.fragmentShader='uniform sampler2D mapInk;\n'+mat.fragmentShader
  return mat
 }
 // 公式にある膨張・収縮の小さい位相。足元と各展示位置を動かさず、映像の秒数とは同期させない。
 const figuresMesh=add(smooth(sculpture,sculpture.geometry()),cloth(),'案内図の膨張彫刻',34)
 const clothMat=figuresMesh.material
 clothMat.addEventListener('dispose',()=>print?.dispose())
 clothMat.vertexShader='uniform float time;\n'+clothMat.vertexShader.replace('vec4 world=vec4(position,1.);',`
  float travel=max(0.,position.y-.132);
  float breath=.5+.5*sin(.72*time+.384*position.x-.322*position.z);
  float swell=smoothstep(.038,.38,travel)*(.005+.017*breath);
  vec4 world=vec4(position+normal*swell-vec3(0.,.049*travel*(1.-breath),0.),1.);
 `)
 // 制作元の白い場面と赤い場面で見える、長い筒の腕と指先、折り返して垂れる一本。継ぎ目のない筒で作る。
 function solid(){
  const P=[],U=[],C=[],I=[]
  return {
   tube(path,sides,shift){
    let run=0
    for(const [i,[x,y,z,r]] of path.entries()){
     const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
     const u=new T.Vector3().crossVectors(t,new T.Vector3(0,0,1)).normalize(),v=new T.Vector3().crossVectors(t,u)
     if(i)run+=Math.hypot(x-path[i-1][0],y-path[i-1][1],z-path[i-1][2])
     for(let j=0;j<=sides;j++){
      const q=j/sides*Math.PI*2,c=r*Math.cos(q),s=r*Math.sin(q),k=P.length/3
      P.push(x+u.x*c+v.x*s,y+u.y*c+v.y*s,z+u.z*c+v.z*s);C.push(.97,.965,1);U.push(shift+j/sides*Math.max(.24,.72*path[1][3]/.12),run+shift*3.7)
      if(i&&j)I.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1)
     }
    }
   },
   geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setIndex(I);g.computeVertexNormals()
    return g
   },P,U,C,I
  }
 }
 const limb=solid()
 limb.tube([[-.2,.1,0,.06],[-.21,-.35,.02,.145],[-.17,-1,.03,.16],[-.2,-1.65,0,.125],[-.22,-1.95,-.01,.11],[-.22,-2.1,-.01,.04]],7,.1)
 limb.tube([[.18,.05,.08,.07],[.2,-.5,.1,.155],[.17,-1.1,.06,.145],[.2,-1.62,.1,.11],[.2,-1.75,.1,.04]],7,.47)
 limb.tube([[.02,0,-.22,.08],[.04,-.6,-.25,.105],[.1,-1.05,-.26,.1],[.25,-1.2,-.26,.095],[.39,-1,-.25,.09],[.42,-.45,-.22,.08],[.42,0,-.2,.07]],6,.83)
 for(const [x,y,z,s] of [[-.22,-1.97,-.01,1],[.2,-1.64,.1,-1]])for(let i=0;i<4;i++){
  const u=(i-1.5)*.058,l=[.3,.37,.35,.25][i]
  limb.tube([[x+u*s,y,z,.043],[x+u*1.35*s,y-l*.6,z-.02,.039],[x+u*1.6*s,y-l,z-.05,.011]],4,.21*i)
 }
 const geometry=limb.geometry(),count=9*11*3,hands=add(geometry,cloth(),'白い垂下物',39,count)
 const mat=new T.Matrix4()
 for(let i=0;i<count;i++){
  const j=Math.floor(i/3),angle=j*2.37+(i%3)*2.0944
  const x=-8.85+j%9*1.88+.37*Math.sin(j*9.13)+.361*Math.cos(angle)
  const d=1.77+Math.floor(j/9)*2.01+.341*Math.cos(j*6.82)+.378*Math.sin(angle)
  const scale=.69+.616*rnd(),top=5.63+.784*rnd()
  paper.strip(white,[x-.067,d],[x+.067,d],top-.025,.13,6.91-top)
  for(let m=0;m<4;m++){
   const az=angle+m*2.399,r=.243+.251*own(),y=top-.22-1.97*own()*scale
   const c=Math.cos(az),s=Math.sin(az),a=x+r*c,b=d+r*s,w=.085+.076*own()
   const low=[a+c*.134,y-.143,b+s*.134],high=[a-c*.095,y+.459,b-s*.095],mid=[a+c*.157,y+.129,b+s*.157]
   const left=[a-w*s,y+.106,b+w*c],right=[a+w*s,y+.147,b-w*c]
   paper.face(white,[low,left,high,mid],[[0,0],[-1,.5],[0,1],[0,.47]])
   paper.face(white,[low,mid,high,right],[[0,0],[0,.47],[0,1],[1,.5]])
  }
  mat.makeRotationFromEuler(new T.Euler((rnd()-.5)*.568,rnd()*6.28,(rnd()-.5)*.522,'YXZ'))
  mat.scale(new T.Vector3(scale,scale,scale));mat.setPosition(...xyz(x,top,d));hands.setMatrixAt(i,mat)
 }
 hands.computeBoundingSphere()
 // 天井近くの膨らんだ輪と、その中央の明るい円。位置は写真の密度に合わせた近似。
 const donut=new T.TorusGeometry(.27,.1,6,12),hoop=solid()
 donut.rotateX(Math.PI/2)
 hoop.P.push(...donut.attributes.position.array);hoop.I.push(...donut.index.array)
 for(let i=0;i<donut.attributes.uv.count;i++){hoop.U.push(donut.attributes.uv.getX(i)*1.7,donut.attributes.uv.getY(i)*.63);hoop.C.push(.97,.965,1)}
 const hub=hoop.P.length/3
 for(let i=0;i<=12;i++){hoop.P.push(...(i?[.2*Math.cos(i*.5236),.03,.2*Math.sin(i*.5236)]:[0,.01,0]));hoop.U.push(0,0);hoop.C.push(1.9,1.88,2);if(i)hoop.I.push(hub,hub+i,hub+i%12+1)}
 donut.dispose()
 const rings=add(hoop.geometry(),cloth(),'天井近くの光る輪',34,24)
 for(let i=0;i<24;i++){
  const x=-8.6+(i%6)*3+1.1*(own()-.5),d=3.1+Math.floor(i/6)*5.4+(i%2)*2.3+1.2*(own()-.5),y=4.15+1.05*own(),k=.95+.5*own()
  paper.panel(white,[x-.012,d],[x+.012,d],y,6.88)
  mat.makeRotationFromEuler(new T.Euler(.5*(own()-.5),own()*6.283,.5*(own()-.5)));mat.scale(new T.Vector3(k,k,k));mat.setPosition(...xyz(x,y,d));rings.setMatrixAt(i,mat)
 }
 rings.computeBoundingSphere()
 paper.mesh('側壁・床の布と垂下材・別棟の金色の吊り材',material(wash+`
  if(d>27.78){
   float facet=grain(floor(vec2(U.x*5.,U.y*14.)+floor(P.xz*9.)));
   float shine=.5+.5*sin(dot(n,eye)*11.+d*3.2+u*6.7+facet*.72);
   float ripple=.47+.53*cos(14.*U.x+d*9.+facet);
   tint*=.33+.56*shine+.31*facet;
   tint+=vec3(1.,.814,.566)*(pow(shine,13.)*.86+pow(max(0.,ripple),12.)*.192);
   tint+=vec3(.22,.193,.326)*smoothstep(.74,.93,U.y)*(.4+.5*facet);
  }else if(P.y>1.&&U.y>.002){
   float fold=1.-smoothstep(.02,.052+fwidth(U.x),abs(U.x));
   tint*=.91-.193*fold-.19*step(.42,grain(floor(U*vec2(4.,19.))));
  }else if(P.y<.35){
   float creases=abs(fract((P.x+.62*P.z+P.y)*6.17)-.5);
   tint*=1.-.36*(1.-smoothstep(.01,.029+fwidth(creases),creases))*(1.-smoothstep(.04,.24,fwidth(creases)));
  }
 `),39)
 // 敷き詰めた膜片の下層。片ごとの明るさ、縁の影、刷られた黒い線と点を近くだけに出す。
 bed.mesh('歩道の外側を覆う膜片の下層',material(`
  vec2 field=vec2(dot(P.xz,vec2(.95455247,.29804293)),dot(P.xz,vec2(.29804293,-.95455247)))*6.4;
  vec2 cellN=floor(field);float best=9.,next=9.,id=0.,turn=0.;vec2 local=vec2(0.);
  for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
   vec2 g=cellN+vec2(float(i),float(j)),o=g+.5+.8*vec2(grain(g),grain(g+31.7))-field;
   float a=6.283*grain(g+7.3);vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*o;
   float r=max(abs(q.x)*.72,abs(q.y)*1.25)+.35*(grain(g+3.1)+.5);
   if(r<best){next=best;best=r;id=grain(g+17.);turn=a;local=q;}else next=min(next,r);
  }
  float soft=clamp(length(fwidth(field))*1.6,.02,1.);
  tint*=.92+.23*id;
  tint*=1.-.17*(1.-smoothstep(0.,.05+soft,next-best));
  float print=step(.05,id)*(1.-smoothstep(.004,.004+soft*.5,abs(local.y-.18*sin(local.x*3.+turn*9.))));
  tint*=1.-.5*print*(1.-smoothstep(.15,.5,soft));
 `+wash),24)
 for(const m of [pockets,hands,rings])m.geometry.addEventListener('dispose',()=>m.dispose())
 form.dispose()
 // 映像は転載しない。奥の発光円と別室の地球の輪郭を色と明暗で示す。
 const uv=[[0,0],[1,0],[1,1],[0,1]]
 screen.panel([1,0,0],[-6.39,23.22],[3.84,23.15],.14,5.99,uv)
 for(const [a,b] of cinema.slice(0,2)){
  const t=(a[0]+b[0])*.5
  screen.panel([0,0,1],[a[0]+(t< -4?1:-1)*.14,a[1]+.15],[b[0]+(t< -4?1:-1)*.14,b[1]-.15],.33,5.57,uv)
 }
 screen.panel([0,0,1],[-8.19,40.29],[-1.34,40.29],.33,5.57,uv)
 const panel=screen.mesh('第一展示室奥の光と別室の映像面',material(`
  vec2 q=(U-.5)*vec2(col.r>.5?1.747:1.27,1.);
  if(col.r>.5)q.y+=.102;
  float r=length(q);
  if(col.r>.5){
   vec2 p=q+.007*vec2(sin(time*.24+q.y*6.),cos(time*.21+q.x*5.))+.022*vec2(sin(q.y*51.+sin(q.x*67.)),cos(q.x*38.+sin(q.y*72.)));
   float k=grain(floor(p*185.))*.34+grain(floor(p*70.))*.42+grain(floor(p*35.))*.56;
   k+=.23*sin(p.x*61.)*cos(p.y*45.);
   k+=.162*grain(floor(416.*p));
   float flare=.407+.011*k+.007*cos(47.*p.x+7.*p.y);
   tint=vec3(.067,.018,.027)+vec3(1.63,.692,.119)*(1.-smoothstep(flare-.003,flare+.005,r))*(.96+k);
   tint+=vec3(1.37,.411,.038)*exp(-28.*abs(r-flare));
   tint+=vec3(.894,.865,.644)*exp(-71.*abs(r-flare+.013));
   tint+=vec3(.581,.41,.234)*smoothstep(.09,.612,k)*(1.-smoothstep(.385,.4,r));
  }else if(col.g>.95){
   tint=texture2D(mapInk,U).rgb*1.085;
  }else if(col.g>.135){
   // 施工映像39秒と見学記録29の額で同じ場所に見えた色面。印刷原画は使用しない。
   vec2 p=U-.5;
   float h=grain(floor(U*65.));
   tint=vec3(1.18,1.13,1.06)+.063*h;
   if(col.g<.4){
    float edge=.23+.116*cos(5.*p.y)+.035*h;
    if(abs(p.x)<edge&&p.y<.089+edge*.53)tint=vec3(.127,.114,.16);
    if(abs(p.x)<.176&&abs(p.y+.224)<.139)tint=mix(vec3(.963,.124,.22),vec3(.072,.694,.61),step(.01,p.x));
    if(length(vec2(p.x,p.y*1.64-.442))<.172)tint=vec3(.633,.404,.119)+vec3(1.,.831,.376)*(.56+h);
   }else if(col.g<.6){
    tint=mix(vec3(1.06,.784,.788),vec3(.702,.892,1.06),smoothstep(-.168,.17,p.x));
    if(.18<abs(p.x)&&p.y<.26)tint*=vec3(.858,.724,.85);
    if(abs(p.x)<.12&&abs(p.y+.08)<.215)tint=vec3(.052,.104,.22);
    if(abs(p.x-.13)<.068&&abs(p.y+.32)<.081)tint=vec3(.987,.152,.12);
   }else{
    float trace=abs(p.y-.31*p.x-.018*h);
    tint-=vec3(.245,.198,.123)*exp(-93.*trace);
    if(length(vec2(p.x-.124,1.3*p.y-.192))<.12+.026*h)tint=vec3(.114,.102,.16);
   }
  }else{
   float arc=smoothstep(.3,.48,r);
   tint=vec3(.017,.017,.036)+vec3(.021,.18,.91)*(1.-smoothstep(.475,.48,r))*(.67+.45*arc);
   tint+=vec3(.32,.54,.95)*exp(-49.*abs(r-.475));
   float sea=1.-smoothstep(.463,.477,r);
   tint+=vec3(.09,.137,.18)*sea*(.5+.5*sin(9.*q.x+1.4*sin(q.y*8.)));
   tint+=vec3(.116,.204,.212)*sea*grain(floor(q*112.));
   vec4 contour=texture2D(mapInk,vec2(U.x,U.y*.488+.511));
   if(U.x>.683)contour.a=0.;
   float textureGrain=grain(floor(q*120.))*.22+grain(floor(q*47.))*.14;
   tint=mix(tint,contour.rgb*(.97+textureGrain),contour.a);

  }
 `,{mapInk:{value:map}}),36)
 panel.material.fragmentShader='uniform sampler2D mapInk;\n'+panel.material.fragmentShader
 panel.material.addEventListener('dispose',()=>map?.dispose())
}

// 棟間の両側の壁の線状灯、開いた扉、床の誘導ブロック。
// 灯具の種類と並びは外壁の撮影面(3-52-0)を壁の座標へ直して読んだ。形は同じ記号の中で最も鮮明なものに寸法をそろえる。
// 白く飛んで読めない一か所（手前の壁、前庭から見て左の扉の外側）は何も足さない。
function linkPassage(room,foil){
 const lamp=[2.5,1.98,.96],rim=[1.02,.62,.2],each=(a,f)=>a.flatMap(f)
 const sign={
  key:[[-.27,.605,-.09,.427],[0,.616,0,.346],[.27,.605,.09,.427],[-.318,.232,.3,.232],[-.352,.06,-.352,-.22],[0,.14,0,-.14],[-.346,-.238,.364,-.238],[0,-.33,0,-.61],[.335,-.238,.335,-.52]],
  gate:[[0,.51,0,.08],[-.33,.33,-.13,.5],[.33,.33,.13,.5],[-.56,-.135,-.29,.016],[-.29,.016,.29,.016],[.29,.016,.56,-.135],[-.565,-.19,-.565,-.47],[.565,-.19,.565,-.47],[0,-.17,0,-.46],[-.6,-.519,.6,-.519]],
  grid:[[-.6,.238,.6,.238],[-.6,-.238,.6,-.238],...each([-.289,0,.289],x=>[[x,.616,x,.33],[x,.14,x,-.14],[x,-.33,x,-.616]])],
  slant:[[.02,.16,.22,0],[.08,.39,.42,.03],[.02,.73,.73,0],[.02,.92,.42,.58],[.28,.99,.99,.27],[.57,.42,.92,.08],[.57,.95,.94,.61],[.82,.97,.96,.82]].map(([a,b,c,d])=>[1.17*(a-.5),1.19*(.5-b),1.17*(c-.5),1.19*(.5-d)]),
  right:each([.575,.2,-.175],x=>[[x-.4,.47,x,.045],[x-.4,-.47,x,-.045]]),
  left:each([-.6,-.26,.08,.42],x=>[[x+.32,.45,x,.05],[x+.38,-.45,x,-.05]]),
  comb:each([0,1,2,3,4,5,6,7],i=>[[-.98+i*.235,.02,-.71+i*.235,.43],[-.98+i*.235,-.1,-.71+i*.235,-.52]]),
  posts:each([0,1,2,3,4,5],i=>[[-.56+i*.224,.616,-.56+i*.224,-.616]])
 }
 function wall(d,out,list){
  const draw=(x,y,u,v)=>{
   const l=Math.hypot(u-x,v-y),a=.023*(v-y)/l,b=.023*(u-x)/l,q=[[x-a,y+b],[x+a,y-b],[u+a,v-b],[u-a,v+b]]
   foil.face(lamp,q.map(([x,y])=>[x,y,d+out*.055]))
   for(let i=0;i<4;i+=2)foil.face(rim,[[...q[i],d+out*.055],[...q[i+1],d+out*.055],[...q[i+1],d],[...q[i],d]])
   for(const [i,j] of [[1,2],[3,0]])foil.face(rim,[[...q[i],d+out*.055],[...q[j],d+out*.055],[...q[j],d],[...q[i],d]])
  }
  for(const [kind,...v] of list){
   if(kind==='bars'){const [a,b,top,n]=v;for(let i=0;i<n;i++)draw(a,top-i*.2475,b,top-i*.2475)}
   else if(kind==='vee'){const [u,top,n,rise,w]=v;for(let i=0;i<n;i++)for(const k of [-1,1])draw(u+k*w,top-i*.284,u,top-i*.284+rise)}
   else if(kind==='rake'){const [a,top,n,x,y]=v;for(let i=0;i<n;i++)draw(a,top-i*.27,a+x,top-i*.27+y)}
   else for(const [a,b,e,f] of sign[kind])draw(v[0]-out*a,v[1]+b,v[0]-out*e,v[1]+f)
  }
 }
 // 前庭から入って正面に見える、金色の別棟側の壁。
 wall(31.17,-1,[['bars',-10.09,-9.29,4.06,4],['grid',-8.56,3.86],['gate',-7.24,3.81],['key',-6.17,3.95],['slant',-5.1,3.91],['grid',-3.87,3.86],['vee',-2.2,4.16,5,.44,.6],['slant',-.4,3.92],['key',1.32,3.97],['comb',3.03,3.98],['grid',4.64,3.98],['gate',6.1,3.87],['rake',6.95,4.56,4,.46,-.42],
  ['key',-9.64,2.42],['rake',-9.95,1.45,4,.5,-.41],['vee',-8.55,3.02,5,-.4,.53],['vee',-8.55,1.52,4,-.4,.53],
  ['gate',-3.96,2.34],['right',-4.02,.86],['key',-.2,2.46],['gate',-.2,.95],
  ['bars',5.4,6.75,3.11,6],['vee',6.08,1.62,4,-.42,.52],['key',7.18,2.48],['bars',6.87,7.54,1.63,6]])
 // 帰りに正面に見える、白い展示室側の壁。
 wall(27.88,1,[['vee',6.94,4.45,3,-.42,.49],['gate',5.69,3.76],['right',4.35,3.85],['bars',2.6,3.76,4.48,6],['grid',1.92,3.85],['key',.79,3.86],['right',-.3,3.85],['slant',-1.77,3.86],['key',-2.94,3.86],['gate',-4.17,3.78],['slant',-5.65,3.8],['key',-7.15,3.86],['grid',-8.26,3.87],['left',-9.45,3.88],
  ['slant',6.94,2.38],['grid',5.69,2.37],['key',6.94,.92],['posts',5.69,.92],['bars',-.04,1.23,2.99,4],['grid',-1.87,2.37],['bars',-3.28,-2.58,2.99,6],['rake',-2.58,1.11,4,-.54,.39],['vee',-8.15,2.62,9,.41,.52],['bars',-10.1,-8.75,1.74,7]])
 // 両開きの扉は外へ開き、灯具の無い無地の壁に沿う。棟の中から見える縦長の引手も写真の位置。
 const leaf=[.8,.49,.14]
 for(const [d,out] of [[31.1,-1],[27.95,1]])for(const [a,b] of [[-6.69,-4.77],[2.24,4.2]])for(const k of [-1,1]){
  const u=k<0?a:b,e=u+k*.02,f=u+k*.9
  room.strip(leaf,[e,d],[f,d],.19,.045,3.04)
  room.panel([.16,.09,.03],[f-k*.09,d+out*.026],[f-k*.19,d+out*.026],.33,1)
 }
 for(const u of [-6.69,-4.77,2.24,4.2])for(const [a,b] of [[27.7,27.86],[31.18,31.37]])room.panel(leaf,[u,a],[u,b],.166,3.26)
 for(const [a,b] of [[-6.69,-4.77],[2.24,4.2]])for(const [e,f] of [[27.7,27.86],[31.18,31.37]])room.face(leaf,[[a,3.26,e],[b,3.26,e],[b,3.26,f],[a,3.26,f]])
 // 入る側の扉どうしを結ぶ橙色の誘導ブロック。帰り側は写真が無いため置かない。
 const guide=[1.02,.45,.04]
 room.strip(guide,[3.2,28.32],[3.2,30.83],.168,.3)
 for(const d of [28.17,30.98])room.strip(guide,[2.75,d],[3.65,d],.168,.3)
}

// 一成分の印刷面。大きい画布はここで読み終えて手放す。
function mono(g,w,h){
 const src=g.getImageData(0,0,w,h).data,ink=new Uint8Array(w*h)
 for(let y=0,k=0;y<h;y++)for(let x=0,i=(h-1-y)*w*4+3;x<w;x++,i+=4)ink[k++]=src[i]
 const t=new T.DataTexture(ink,w,h,T.RedFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
function sheet(w,h){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 return cv.getContext('2d',{willReadFrequently:true})
}

// 吊り物と造形の布に刷られた、枝分かれする線と細かい縞の区画。1.15m四方の繰返し。
function clothPrint(){
 if(typeof document==='undefined')return null
 const n=512,g=sheet(n,n)
 let seed=53
 const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 const trees=Array.from({length:52},()=>[80+n*rnd(),80+n*rnd(),6.283*rnd(),26+30*rnd(),.7+.5*rnd(),.7+.5*rnd(),18+27*rnd(),14+25*rnd(),rnd()])
 const blocks=Array.from({length:17},()=>[80+n*rnd(),80+n*rnd(),6.283*rnd(),34+26*rnd(),24+18*rnd()])
 g.strokeStyle='#fff'
 for(const a of [0,-n])for(const b of [0,-n]){
  g.save();g.translate(a,b)
  g.lineWidth=3.7;g.globalAlpha=1;g.beginPath()
  for(const [x,y,t,l,p,q,r,m,k] of trees){
   const u=x+l*Math.cos(t),v=y+l*Math.sin(t)
   g.moveTo(x,y);g.lineTo(u,v);g.lineTo(u+r*Math.cos(t+p),v+r*Math.sin(t+p))
   g.moveTo(u,v);g.lineTo(u+m*Math.cos(t-q),v+m*Math.sin(t-q))
   if(k>.5){g.moveTo(x+.45*l*Math.cos(t),y+.45*l*Math.sin(t));g.lineTo(x+.45*l*Math.cos(t)+m*Math.cos(t+1.2),y+.45*l*Math.sin(t)+m*Math.sin(t+1.2))}
  }
  g.stroke();g.lineWidth=1.9;g.globalAlpha=.8
  for(const [x,y,t,w,h] of blocks){
   g.save();g.translate(x,y);g.rotate(t);g.beginPath()
   for(let j=0;j<h;j+=4.1){g.moveTo(0,j);g.lineTo(w*(.8+.2*Math.sin(j*3+x)),j)}
   g.stroke();g.restore()
  }
  g.restore()
 }
 return mono(g,n,n)
}

// 別棟の折れ曲がる文字の帯と、額の上下の館名。
// 会期の写真（制作元7）で二面の角をまたいで読める文だけを組む。歌詞と写真の外は文を作らず、一行の濃淡だけを残す。
function runningBands(batch,material){
 if(typeof document==='undefined')return
 const W=2048,H=512,corner=621,end=2032,g=sheet(W,H),font=' "Helvetica Neue","Hiragino Sans",sans-serif'
 g.fillStyle=g.strokeStyle='#fff'
 // 左の面の末尾、右の面の先頭、右の面で文が占める幅、字の大きさ。
 const rows=[
  ['ANTARURÉ, KAPINAWA, KARAJÁ DO NORT','E, KARAPANÃ, KARAPOTÓ, KARARAYANA, KARIPUNA DE',822,33],
  ['HUG! (GILBERTO GIL) ■ HINO DO CARNA','VAL BRASILEIRO [BRAZILIAN CARNIVAL ANTHEM]',711,33],
  ['DERADO UM DOS HOTSPOTS MUNDIAIS D','E BIODIVERSIDADE, APRESENTA EXTREMA ABUNDÂNCIA',818,33],
  ['なるでしょう。この生物多様性は、農業・林業・牧','畜業だけでなく、製薬、化粧品、化学、食品産業にも重要な資源を',812,28],
  ['・ハン・ハン・ハンエ (PATAXÓ HÃ-HÃ-HÃE), パ','ウマリ (PAUMARI), パヤヤ (PAYAYÁ), ピピパン (PIPIPÃ), ピラハ',812,30],
  ['AQUELE ABRAÇO! GILBERTO GIL ■ HINO ','DO CARNAVAL BRASILEIRO /',400,33],
  ['','',0,28],
  ['LOGED NATIVE PLANTS. (E','NVIRONMENT MINISTRY) ■ THE CERRADO HAS A CONSI',822,33]
 ]
 for(const [i,[left,right,width,size]] of rows.entries()){
  const y=48*i+(size<31?35:36),dense=i===3||i===6
  g.font=size+'px'+font
  const k=width?width/g.measureText(right).width:.9,l=left?g.measureText(left).width*k:0
  for(const [text,x] of [[left,corner-l],[right,corner]])if(text){g.save();g.translate(x,0);g.scale(k,1);g.fillText(text,0,y);g.restore()}
  for(const [a,b] of [[4,corner-l-9],[corner+width+(width?14:0),end]])for(let j=0,x=a;x<b-9;j++){
   const r=(j*j*73+i*41+j*27)%113
   if(r<(dense?9:17)){x+=dense?16:11;continue}
   const w=Math.min(b-x,dense?17+r%7:11+r%8)
   const top=y-(dense?23:24)+r%3,tall=(dense?21:23)-r%4
   g.globalAlpha=.2+r%5*.03;g.fillRect(x,top,w,tall)
   g.globalAlpha=.42
   if(r%3)g.fillRect(x+(r%4)*w*.12,top,3.2,tall)
   if(r%4)g.fillRect(x+w*(.45+r%5*.11),top+r%2*5,3.1,tall-r%2*7)
   if(r%5)g.fillRect(x,top+(r%6)*3.4,w*(.6+r%3*.2),2.9)
   g.globalAlpha=1;x+=w+(dense?5:4)
  }
 }
 // 額の館名は実写の縦長の字形。六字と四字が額幅いっぱいに並ぶ。
 const X=x=>12+x*1.243,Y=y=>397+y*1.72
 g.lineWidth=11.5;g.beginPath()
 for(const [x,y,a,b] of letteringBars){g.moveTo(X(x),Y(y));g.lineTo(X(a),Y(b))}
 g.stroke()
 for(const [x,y] of [[457,34],[464,41],[657,3],[664,9]]){g.beginPath();g.arc(X(x),Y(y),8.5,0,Math.PI*2);g.fill()}
 const words=mono(g,W,H),face=batch()
 const uv=(x0,x1,y0,y1,k=0)=>[[x0/W+k,1-y1/H],[x1/W+k,1-y1/H],[x1/W+k,1-y0/H],[x0/W+k,1-y0/H]]
 for(const [i,tone] of bandTones.entries()){
  const y=.36+.31*(7-i)+.028
  face.panel(tone,[-6.81,31.421],[-10.076,31.421],y,y+.2526,uv(0,corner,48*i,48*i+48))
  face.panel(tone,[-10.074,31.424],[-10.074,38.85],y,y+.2526,uv(corner,end,48*i,48*i+48))
 }
 const heading=(tone,a,b,low,high)=>{
  face.panel(tone,a,b,low,low+.187,uv(0,1000,384,512,1))
  face.panel(tone,b,a,high,high-.187,uv(0,1000,384,512,1))
 }
 for(let i=0;i<5;i++){const l=31.79+i*1.665;heading(posterTones[4-i],[7.456,l+1.457],[7.456,l+.021],.478,2.877)}
 for(let i=0;i<3;i++){const l=1.44+i*1.941;heading(trioTones[i],[l+.02,40.161],[l+1.49,40.161],.465,2.995)}
 const mat=material(`
  float ink=texture2D(words,U).r;
  tint=mix(col,U.x>1.?vec3(1.45,1.38,1.25):col*.14+vec3(.018,.012,.02),smoothstep(.12,.7,ink));
 `,{words:{value:words}})
 mat.fragmentShader='uniform sampler2D words;\n'+mat.fragmentShader
 mat.addEventListener('dispose',()=>words.dispose())
 face.mesh('折れ曲がる文字の帯と額の館名',mat,30)
}

// 縁の色、図柄の密度、明暗だけを参照して描く。印刷原画や写真は取り込まない。
function posterUV(i){
 const l=(i*160+2)/800,r=l+156/800
 return [[l,.004],[r,.004],[r,.496],[l,.496]]
}
function posterArt(g){
 let seed=137
 const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
 function leaf(x,y,a,h,w,c){
  g.save();g.translate(x,y);g.rotate(a)
  g.fillStyle=c;g.beginPath();g.moveTo(0,0)
  g.bezierCurveTo(-w,-h*.41,-w*.38,-h*.94,0,-h)
  g.quadraticCurveTo(w,-h*.42,0,0);g.fill()
  g.strokeStyle='#eee8ae88';g.lineWidth=.88;g.moveTo(0,0);g.lineTo(0,-h*.83);g.stroke();g.restore()
 }
 for(let i=0;i<5;i++){
  g.save();g.translate(160*i,320);g.scale(1,320/224);g.beginPath();g.rect(0,0,160,224);g.clip()
  g.fillStyle=['#160e21','#b9462c','#c7ebdc','#193651','#efebdb'][i];g.fillRect(0,0,160,224)
  if(i===0){
   for(let j=0;j<6;j++)for(let m=0;m<7;m++){
    const x=31*j,y=m*35+15*(j%2)
    g.fillStyle=['#fdbc96','#b32843','#70c7cd','#be536b','#eff5d1','#823c55'][(m+j)%6]
    g.beginPath();g.moveTo(x,y-23);g.lineTo(x+13,y);g.lineTo(x,y+24);g.lineTo(x-13,y);g.closePath();g.fill()
   }
  }else if(i===1){
   for(let n=0;n<73;n++){
    const x=rnd()*160,y=rnd()*240
    leaf(x,y,rnd()*6.28,18+35*rnd(),5+rnd()*13,'#fff6e2')
    g.strokeStyle='#bb4326';g.beginPath();g.arc(x,y,6,0,5.64);g.stroke()
   }
  }else if(i===2){
   for(let j=0;j<33;j++)leaf(80,89,.1*j-1.62,30+67*rnd(),9+19*rnd(),['#339780','#9dc662','#3d7a64','#e7a6c0'][j%4])
   for(const side of [-1,1])for(let j=0;j<18;j++){
    const a=side*(1.21+j*.082)
    leaf(80,99,a,40+32*Math.sin(1.2+j*.31)**2,11,'#172537')
    leaf(80,99,a,33+29*Math.sin(1.2+j*.31)**2,7,side>0?'#efafae':'#b6d838')
   }
   leaf(80,125,-.04,67,9,'#132735')
  }else if(i===3){
   for(let j=0;j<116;j++)leaf(80,107,j*.236,54+117*rnd(),3+13*rnd(),['#b89143','#163866','#63a794','#d4ca85','#515aa9'][j%5])
   for(let j=0;j<37;j++)leaf(80,95,j*.17,37+12*Math.sin(j*.68),13,j%2?'#353f4f':'#b97958')
  }else{
   for(let j=0;j<132;j++){
    const x=rnd()*160,y=j<63?rnd()*80:158+rnd()*91
    leaf(x,y,(rnd()-.5)*3,21+71*rnd(),7+16*rnd(),['#d5af5f','#334535','#795148','#829675','#993f35','#cb9668'][j%6])
   }
  }
  g.restore()
 }
}

// 見学記録43の海岸線・国境と左の三行。余白を体験台と膜の段落に使う。
function brazilMap(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=800;canvas.height=640
 const ctx=canvas.getContext('2d')
 posterArt(ctx)
 ctx.save()
 ctx.translate(562,104)
 ctx.fillStyle='#c68934';ctx.fillRect(-3,-3,238,216)
 ctx.strokeStyle='#553311';ctx.lineWidth=1.35
 const disc=(a,b,r,fill=true)=>{
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2)
  if(fill){ctx.fillStyle='#fff5df';ctx.fill()}else ctx.stroke()
 }
 const trace=line=>{ctx.beginPath();for(const [a,b]of line)ctx.lineTo(a,b);ctx.stroke()}
 for(const hand of [-1,1]){
  ctx.save();ctx.translate(171+hand*26,163);ctx.scale(hand,1)
  trace([[-12,35],[-12,15],[-22,-4],[-22,-14],[-17,-14],[-12,-3],[-12,-33],[-8,-36],[-6,-32],[-6,-10],[-5,-42],[-2,-43],[0,-40],[0,-12],[1,-37],[5,-37],[7,-12],[8,-28],[12,-27],[14,1],[11,35],[-12,35]])
  disc(0,5,9,false);disc(0,5,2.8)
  for(let i=-2;i<=2;i++)disc(i*5,-5+Math.abs(i)*1.7,1.61)
  for(let j=0;j<3;j++)trace([[-11,23+j*3],[0,16+j*3],[11,23+j*3]])
  ctx.restore()
 }
 for(const [a,b]of [[56,53],[174,51],[56,154]]){
  disc(a,b,31,false)
  for(const i of [-1,1]){
   trace([[a+i*7,b+5],[a+i*12,b+6],[a+i*16,b+4]])
   trace([[a+i*16,b-25],[a+i*18,b-35],[a+i*36,b-44]])
  }
  trace([[a-6,b-11],[a,b-12],[a+6,b-11]])
  for(let j=0;j<7;j++)disc(a-18+j*6,b+16,1.64)
 }
 ctx.restore()
 // 見える行の長さ、間隔、署名。本文の再録はしない。
 ctx.save();ctx.fillStyle='#fff'
 for(let k=0;k<7;k++){
  const len=[163,79,158,113,138,99,86][k]
  for(let j=0;j<len;j+=4)ctx.fillRect(566+j,4+10*k,2.3+(k*7+j)%7*.19,5.1+(k+j)%3)
 }
 ctx.font='bold 11px sans-serif'
 ctx.fillText('Nelson Cavaquinho / Juízo Final',566,89,215)
 ctx.restore()
 ctx.scale(800/512,320/384)
 const border=(point,fill,stroke)=>{
  ctx.beginPath()
  for(const [x,y]of point)ctx.lineTo(x,y)
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke()
 }
 const coast=[[113,99],[129,94],[134,82],[159,72],[177,79],[202,73],[211,84],[228,84],[240,95],[258,93],[266,105],[285,109],[307,124],[321,129],[316,140],[311,146],[302,159],[301,166],[294,177],[292,197],[279,216],[255,228],[242,234],[237,246],[224,261],[215,273],[210,284],[198,286],[200,294],[182,308],[175,323],[156,346],[148,349],[155,334],[151,333],[157,320],[153,306],[160,269],[150,238],[147,212],[143,203],[125,193],[112,174],[104,156],[105,147],[116,132]]
 const land=ctx.createLinearGradient(127,75,238,320)
 land.addColorStop(0,'#284e77');land.addColorStop(.63,'#423765');land.addColorStop(1,'#26294b')
 border(coast,land,'#7b8ebe')
 const tone=ctx.createLinearGradient(175,96,290,203)
 tone.addColorStop(0,'#466451');tone.addColorStop(.56,'#b27651');tone.addColorStop(1,'#e78a91')
 ctx.shadowColor='#ffc155';ctx.shadowBlur=5;ctx.lineWidth=2
 border([[142,168],[155,151],[149,148],[157,132],[154,123],[168,126],[183,114],[195,111],[191,100],[205,103],[210,96],[223,106],[238,107],...coast.slice(9,28),[203,269],[217,257],[217,246],[209,245],[207,227],[196,224],[196,207],[184,203],[184,191],[170,188],[163,175],[157,181],[155,174],[142,177]],tone,'#ffe88b')
 ctx.fillStyle='#fff9ae';ctx.font='italic 22px Georgia,serif'
 ctx.fillText('Brazil',216,167)
 ctx.font='italic 12px Georgia,serif'
 for(const [i,line]of ['5ᵗʰ largest country in the world by area','8,5 million km²','Over 210 million inhabitants'].entries())ctx.fillText(line,15,241+i*15,128)
 ctx.fillStyle='#f2f7ff';ctx.font='15px sans-serif';ctx.shadowColor='#4386bb'
 ctx.fillText('You could fit Japan inside it about',63,365,213)
 return new T.CanvasTexture(canvas)
}

// 見学記録12と入口触知図で読み取れる見出しのみ組版。写真・QR画像は使わない。
function lettering(batch,material){
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=768
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#fff';ctx.strokeStyle='#fff'
 function label(x,y,text,size,max=480){
  ctx.font=size+'px "Helvetica Neue","Hiragino Sans",sans-serif'
  ctx.fillText(text,x,y,max)
 }
 function line(a,b,y){ctx.fillRect(a,y,b-a,1.5)}
 label(16,24,'ループするパビリオン – 5つの幕で構成',19,340)
 label(16,48,'LOOPING PAVILION –',21)
 label(16,72,'CONSISTING OF 5 ACTS:',21)
 const acts=[['存在する','EXIST','EXISTIR'],['異なる','DIFFER','DIFERIR'],['合流する','CONFLUENCE','CONFLUIR'],['消え去る','EXTINGUISH','EXTINGUIR'],['再び存在する','RE-EXIST','REEXISTIR']]
 acts.forEach(([jp,en,pt],i)=>{
  const y=135+i*53
  line(16,351,y)
  label(16,y+24,'第'+(i+1)+'幕 ・ ACT '+(i+1)+' ・ ATO '+(i+1),19)
  label(16,y+48,jp+' ・ '+en+' ・ '+pt,18,335)
 })
 line(16,351,400)
 for(const [i,str] of ['展示は2つのパビリオンで体験頂けます','THE EXPERIENCE TAKES PLACE IN BOTH PAVILIONS','A EXPERIÊNCIA É REALIZADA NOS DOIS PAVILHÕES'].entries())
  label(16,414+11*i,str,10.8,318)
 for(const [i,str]of ['合計体験時間：約20分','DURATION OF THE ENTIRE EXPERIENCE:','APPROXIMATELY 20 MINUTES','TEMPO DA EXPERIÊNCIA COMPLETA:','APROXIMADAMENTE 20 MINUTOS'].entries())
  label(16,451+11*i,str,10.8,313)
 for(const [i,str]of ['クレジット','CREDITS','CRÉDITO'].entries())label(68,517+i*14,str,13)
 function marker(x,y,w){
  ctx.save();ctx.translate(x,y);ctx.scale(w/22,w/22)
  for(let a=0;a<22;a++)for(let b=0;b<22;b++){
   if((a<6||a>15)&&b<6||a<6&&b>15)continue
   if((a*13*b+41*a+3*b)%21<9)ctx.fillRect(a,b,1.06,1.06)
  }
  for(const [a,b]of [[0,0],[16,0],[0,16]]){
   ctx.lineWidth=1;ctx.strokeRect(a+.5,b+.5,5,5);ctx.fillRect(a+2,b+2,2,2)
  }
  ctx.restore()
 }
 marker(16,505,41)
 label(384,75,'ようこそ、お楽しみください！',15,237)
 for(const [i,[jp,en]]of [['禁煙','NO SMOKING'],['写真撮影可','PHOTOGRAPHY ALLOWED'],['飲食禁止','NO FOOD OR DRINK'],['ペット可','PETS ALLOWED'],['彫刻には触れないでください。','PLEASE DO NOT TOUCH']].entries()){
  const y=130+i*62
  // 画角でクリップされた末尾は補完せず、罫線と手前の記号を残す。
  for(const t of [0,21,41])line(384,616,y+t)
  label(414,y+16,jp,13,202)
  label(414,y+36,en,12,202)
  ctx.save();ctx.translate(393,y+10);ctx.lineWidth=1.28
  function icon(...path){
   ctx.beginPath();ctx.moveTo(...path[0])
   for(const v of path.slice(1))ctx.lineTo(...v)
   ctx.stroke()
  }
  if(i===0){ctx.strokeRect(-7,-1,14,2);icon([-7,-3],[-6,-5],[-7,-7])}
  if(i===1){ctx.strokeRect(-7,-5,14,10);ctx.beginPath();ctx.arc(0,0,2.7,0,Math.PI*2);ctx.stroke()}
  if(i===2){icon([-5,-7],[4,-7],[3,1],[-3,1],[-5,-7]);icon([0,1],[0,7]);icon([-4,7],[4,7])}
  if(i===3){icon([-5,-7],[0,-4],[5,-7],[5,4],[3,7],[-3,7],[-5,4],[-5,-7]);for(const n of [-2,2])icon([-8,n],[8,n])}
  if(i===4){icon([-5,-5],[-3,1],[5,-2],[5,0],[1,2],[3,6],[-2,7],[-6,3])}
  if(i%2===0)icon([-7,-8],[7,8])
  ctx.restore()
 }
 // 触知案内の二棟と誘導の折れを同じ座標から描く。
 label(659,23,'私たちが存在する目的は何でしょうか？',13,340)
 label(659,43,'EXISTING, WHAT IS THE PURPOSE?',13)
 label(659,62,'カエターノ・ヴェローゾ',12)
 marker(966,31,43)
 for(let i=0;i<4;i++){
  const x=659+72*i
  for(let j=0;j<4;j++)for(let k=0;k<16;k++){
   if((i*5+j+k)%9===0)continue
   ctx.fillRect(x+3*k,66+4*j,1+(k%2),1+(i+k)%3)
  }
 }
 ctx.fillRect(656,87,362,1.6)
 ctx.lineWidth=3
 ctx.strokeRect(660,99,66,122);ctx.strokeRect(745,99,189,122)
 const u=([x,d])=>[934-d*6.79,151-x*6.6]
 for(const lines of [baffles,guidance]){
  ctx.setLineDash(lines===baffles?[]:[2,2])
  for(const path of lines){
   ctx.beginPath();ctx.moveTo(...u(path[0]))
   for(const v of path.slice(1))ctx.lineTo(...u(v))
   ctx.stroke()
  }
 }
 for(const v of figures){
  const [x,y]=u(v)
  ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x-3,y+2);ctx.lineTo(x+3,y+2);ctx.fill()
 }
 for(const [i,text] of ['現在地','立体造形物','誘導用ブロック','壁','インテリア','出口'].entries())label(946,113+i*19,text,10,70)
 label(5,612,'ブラジル・我々の存在の真意とは。',42,1004)
 label(5,674,'EXISTING, WHAT IS THE PURPOSE?',42,1004)
 label(5,753,'A    I    R　　　空　気',73,1004)
 // 入口の案内に併記されたポルトガル語と細い罫線。
 label(16,93,'PAVILHÃO EM LOOPING –',15)
 label(16,111,'COMPOSTO POR 5 ATOS:',15)
 label(384,92,'WELCOME, ENJOY YOUR VISIT!',15,231)
 label(384,109,'BEM-VINDO, DIVIRTA-SE!',15,231)
 for(const [i,pt]of ['PROIBIDO FUMAR','PERMITIDO FOTOGRAFAR','PROIBIDO COMER E BEBER','PERMITIDO ANIMAIS DE','FAVOR NÃO TOCAR NA'].entries()){
  label(414,187+i*62,pt,11,202)
 }
 // 立札は写真で読めた見出し、矢印と二つの上映時間。文字の色は別に与える。
 ctx.save();ctx.textAlign='center'
 for(const [y,size,text]of [[267,17,'MULTIPURPOSE ROOM'],[322,13,'ブラジル紹介　モニカ・トイ「キッズ　ユニバース」'],[346,12,'MONICA TOY – KIDS UNIVERSE by Mauricio de Sousa'],[364,12,'Duration: 約６分間 / 6 minutes'],[406,13,'マットグロッソ州紹介'],[429,15,'MATO GROSSO STATE'],[452,13,'Duration: 約５分間 / 5 minutes']])label(834,y,text,size,335)
 ctx.fillRect(785,290,148,5);ctx.beginPath();ctx.moveTo(786,286);ctx.lineTo(741,292);ctx.lineTo(786,299);ctx.fill()
 for(let j=0;j<47;j++)ctx.fillRect(741+j*4,382,2,2)
 ctx.restore()
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=4
 const ink=batch(),uv=(x,y,w,h)=>[[x/1024,1-(y+h)/768],[(x+w)/1024,1-(y+h)/768],[(x+w)/1024,1-y/768],[x/1024,1-y/768]]
 ink.panel([1,1,1],[4.91,.023],[7.01,.023],.235,2.25,uv(0,0,631,552))
 const dark=[.154,.125,.169]
 ink.face(dark,[[5.89,.831,1.053],[6.97,.831,1.053],[6.97,1.023,1.651],[5.89,1.023,1.651]],uv(645,0,379,238))
 for(const [a,b,y] of [[3.16,2.64,560],[.98,3.38,622],[-6.89,2.83,560]]){
  ink.face(dark,[[a,.074,b],[a,.074,b+3.41],[a-.16,.074,b+3.41],[a-.16,.074,b]],uv(0,y,1024,58))
 }
 for(const sign of [-1,1])for(const d of [4.2,9.15,13.62,18.26]){
  const u=sign<0?-10.14:7.53
  ink.panel(dark,[u,d+sign*3.2],[u,d-sign*3.2],.172,.726,uv(0,681,1024,87))
 }
 ink.panel(dark,[-9.811,38.157],[-9.811,38.686],1.218,1.588,uv(649,241,372,235))
 // 太陽の手前で見える日本語の帯。
 ink.face(dark,[[-1.4,.079,21.112],[2.01,.079,21.112],[2.01,.079,21.27],[-1.4,.079,21.27]],uv(0,560,1024,58))
 // 別棟へ向かう斜路の両側。左は奥へ、右は手前へ読む。5月31日の写真から壁との間隔を取った。
 const rise=d=>.074+.103*Math.max(0,Math.min(1,(d-25.24)/2.51))
 for(const [a,b,near,far,s0,s1,y] of [[[3.95,23.25],[1.91,26.69],.78,.62,.35,3.76,622],[[5.05,27.53],[7.63,23.3],1.36,1.2,.45,3.86,560]]){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  const at=(t,o)=>{const u=a[0]+e[0]*t+e[1]*o,d=a[1]+e[1]*t-e[0]*o;return [u,rise(d),d]}
  for(let i=0;i<4;i++){
   const t=s0+(s1-s0)*i/4,v=s0+(s1-s0)*(i+1)/4
   ink.face(dark,[at(t,near),at(v,near),at(v,far),at(t,far)],uv(i*256,y,256,58))
  }
 }
 const mat=material('tint=col;', {ink:{value:tex}})
 mat.fragmentShader='uniform sampler2D ink;\n'+mat.fragmentShader.replace('if(P.y<captureFloor)discard;','if(P.y<captureFloor||texture2D(ink,U).a<.315)discard;')
 mat.addEventListener('dispose',()=>tex.dispose())
 ink.mesh('ガラスの各幕案内・触知図と床の文字',mat,19)
}

function rearBars(){
 return [
  [146,767,146,849],[155,765,238,765],[155,809,238,809],[155,854,238,854],[242,768,242,850],
  [276,768,276,850],[282,762,366,762],[370,768,370,805],[282,808,366,808],[284,822,364,850],
  [404,767,404,851],[410,761,494,761],[501,767,501,851],[411,808,495,808],
  [535,767,535,807],[542,762,626,762],[541,807,626,807],[630,811,630,850],[541,854,626,854],
  [671,763,756,763],[714,765,714,849],[674,852,756,852],[798,763,798,848],[805,853,890,853],
  [149,896,237,896],[231,904,188,978],[396,888,441,888],[395,923,487,923],[478,940,452,978],
  [525,889,560,918],[505,917,547,936],[519,981,599,935],[829,892,807,974],[843,892,843,977],[853,977,891,954]
 ]
}
const letteringBars=rearBars().map(([x,y,a,b],i)=>{
 const left=i<24,dy=left?-761:-888
 // 実物の背面の扉をまたぐ幅を除いて、額の一行の字間へ詰める。
 const offset=t=>left?(t-144)*.51:401+(t-149)*.75-(t>330?82:0)-(t>740?91:0)
 return [offset(x),(y+dy)*.6,offset(a),(b+dy)*.6]
})

// Zaranza の夜景で扉の両側と上部に見える独立した灯具。
// 52-0 の扉四端を基準に写真上の取り付け位置を移す。背面だけの面で外殻の材質は保持。
function rearLights(batch,material){
 const lamps=batch(),glow=batch()
 const depth=u=>59.141-.00182*u
 const at=(x,y,p)=>[7.861-(x-126)*.02332,(1041-y)*.02243,depth(7.861-(x-126)*.02332)+p]
 const bars=rearBars()
 function line(target,ink,a,b,w,y){
  const [x1,y1,x2,y2]=a,l=Math.hypot(x2-x1,y2-y1),dx=(y1-y2)/l*w,dy=(x2-x1)/l*w
  const points=[[x1+dx,y1+dy],[x2+dx,y2+dy],[x2-dx,y2-dy],[x1-dx,y1-dy]]
  target.face(ink,points.map(([x,z])=>at(x,z,b)),[[0,-1],[1,-1],[1,1],[0,1]])
  if(y)for(let j=0;j<4;j++){
   const m=points[j],n=points[(j+1)%4]
   target.face([.36,.31,.27],[at(...m,b),at(...n,b),at(...n,y),at(...m,y)])
  }
 }
 for(const a of bars){
  line(lamps,[1,1,1],a,.092,1.03,.027)
  line(glow,[1,1,1],a,.026,14.2)
 }
 for(const [x,y]of [[223,945],[232,956],[599,892],[609,903]]){
  const circle=i=>at(x+3.92*Math.cos(i*.524),y+3.92*Math.sin(i*.524),.097)
  for(let j=0;j<12;j++)lamps.face([1,1,1],[at(x,y,.097),circle(j),circle(j+1)])
 }
 // 元の壁には点灯前の上段の線が印刷されている。独立した灯具と二重にならないよう、
 // 52-0 と同じ端部・戸・天端に分け、施工写真に見える換気口とパネルを戻す。
 const facade=(a,b,l,h,y,code)=>lamps.panel([0,code,0],[a,depth(a)+y],[b,depth(b)+y],l,h)
 facade(-10.28,7.858,3.234,6.929,.009,0)
 for(const [a,b]of [[-10.28,-6.59],[-4.75,2.346],[4.184,7.858]])facade(a,b,.017,3.235,.009,0)
 // 制作元の夜景では、扉の下端が地面から約.4m上がり、前庭から見て右の扉に三段の踏み段と黒い側板、左の扉の下に黒い見切りがある。
 for(const [a,b,steps]of [[-6.59,-4.75,0],[2.346,4.184,1]]){
  facade(a,b,.41,3.236,.008,.1)
  facade(a-(steps?0:.05),b+(steps?0:.05),.017,.41,.012,steps?.4:1.1)
  lamps.strip([0,1.1,0],[a-.05,depth(a)+.055],[b+.05,depth(b)+.055],3.236,.1,.045)
  for(const u of [a,b])facade(u-.011,u+.011,.41,3.236,.013,.89)
  facade((a+b)*.5-.006,(a+b)*.5+.006,.41,3.236,.013,.3)
  if(!steps)continue
  for(let k=0;k<3;k++){
   const h=.41-.131*k,d=depth(a)+.15+.3*k
   lamps.strip([0,.55,0],[a-.08,d],[b+.03,d],.017,.3,h-.017)
   lamps.strip([0,.05,0],[a-.08,d+.13],[b+.03,d+.13],h+.001,.03)
  }
  for(const u of [a-.12,b+.06])lamps.strip([0,1.1,0],[u,depth(u)+.01],[u,depth(u)+1.02],.017,.035,1.4)
 }
 // 中央の「ラジ」の下地の別パネルと継ぎ目、地際の明るい見切り、右下の細長い輪の金物。
 facade(-3.62,1.8,.017,3.585,.018,.1)
 for(const u of [-3.62,1.8])facade(u-.009,u+.009,.017,3.585,.02,.55)
 facade(-3.62,1.8,3.576,3.592,.02,.45)
 for(const [a,b]of [[4.3,7.858],[-4.68,-3.62]])facade(a,b,.017,.1,.016,-.3)
 const loop=[[777,984],[867,990.6],[869.6,992.5],[869.6,998.5],[867,1000.3],[777,993.7],[774.4,992],[774.4,986]]
 for(let i=0;i<8;i++)line(lamps,[0,.72,0],[...loop[i],...loop[(i+1)%8]],.04,.42)
 for(const x of [6.117,3.231,-5.556,-8.492]){
  facade(x-.25,x+.25,5.571,6.063,.02,.41)
  facade(x-.213,x+.213,5.606,6.027,.024,.89)
  for(let i=0;i<7;i++)facade(x-.213,x+.213,5.631+i*.056,5.648+i*.056,.029,.71)
 }
 for(const x of [.369,-2.62])facade(x-.541,x+.541,5.324,6.143,.018,.32)
 lamps.mesh('背面二段の発光館名',material(`
  if(col.r>.6)tint=mix(vec3(.922,.897,.771),vec3(3.25,1.867,.868),on);
  else if(col.r>.28)tint*=1.+on;
  else{
   float u=dot(P.xz-vec2(109.868526,84.299022),vec2(.95455247,.29804293));
   float edge=abs(fract(P.y*1.576)-.5);
   float seam=1.-smoothstep(.001,.007+fwidth(P.y),edge);
   float soft=.862+.108*cos(1.173*u+.4)+.043*cos(4.562*u);
   float fade=.617+.338*smoothstep(.09,4.9,P.y);
   vec3 tanWall=vec3(.527,.466,.382)*(.84+.16*soft)*(.71+.24*smoothstep(.18,6.1,P.y));
   vec3 amber=mix(vec3(.5,.212,.036),vec3(.56,.306,.079),smoothstep(1.2,6.2,P.y))*soft*fade;
   tint=mix(tanWall,amber,on)*(1.-.051*seam-.851*col.g);
   tint*=1.-.298*smoothstep(6.63,6.928,P.y);
   tint*=.807+.193*smoothstep(.05,.79,P.y);
   tint+=.011*grain(floor(P.xy*126.));
  }
 `),78)
 const mat=material(`
  float halo=exp(-4.51*abs(U.y));
  tint=on*vec3(1.36,.485,.087)*halo;
 `)
 mat.transparent=true;mat.depthWrite=false;mat.blending=T.AdditiveBlending;mat.forceSinglePass=true
 mat.fragmentShader=mat.fragmentShader.replace('haze(tint,P)','tint')
 glow.mesh('背面の暖白光',mat,78)
}


// 営業時の西側の売店。外観の庇と窓口の斜めの写真を合わせた概算。
function coffeeStand(batch,material){
 const stand=batch(),panel=[0,1,0],frame=[.275,.19,.148],oak=[.7,.585,.445],base=[.4,.252,.186],cream=[.917,.895,.854],steel=[.253,.233,.242],shade=[.47,.115,.292]
 const x=coffeeFace,lo=coffeeLeft,hi=coffeeRight
 const bar=(tone,a,b,l,h,u,w)=>stand.strip(tone,[u,a],[u,b],l,w,h-l)
 // 木の台座は同じ写真で左のメニューの端まで続き、窓の下の面より約25cm前へ出る。上面は黄土色の板。
 const toe=coffeeStart-.05,end=hi+.56
 bar(base,toe,end,.017,.533,x-.946,2.4)
 bar([.64,.405,.2],toe+.05,end-.04,.534,.541,x+.11,.25)
 bar(oak,lo-.09,hi+.09,.531,2.712,x-1.124,2.194)
 bar(steel,lo-.126,hi+.126,2.708,2.786,x-1.103,2.244)
 bar(steel,lo,hi,1.468,2.713,x,.076)
 bar(cream,toe,end,.514,.532,x+.263,.018)
 for(const d of [toe,-5.87,end])bar(cream,d-.009,d+.009,.018,.53,x+.264,.016)
 for(const d of [lo,lo+.99,lo+2.02,lo+3.03,hi])bar(frame,d-.036,d+.036,.526,2.744,x+.057,.078)
 for(const y of [.544,1.472,2.667])bar(frame,lo,hi,y,y+.058,x+.074,.074)
 // 奥の暗い窓の中にカップ、コーヒー機器の金属部と袋が見える。
 bar([.104,.112,.121],lo+.034,hi-.969,1.532,2.648,x+.044,.016)
 bar([.166,.146,.114],lo+.221,hi-1.108,2.153,2.197,x+.064,.024)
 for(const [a,b,y,h]of [[.15,.36,1.535,2.062],[1.08,1.27,2.189,2.38],[1.31,1.445,2.19,2.42],[2.177,2.333,1.534,1.722],[2.48,2.64,2.197,2.396],[2.697,2.89,2.199,2.41]]){
  const tone=a<1?[.39,.387,.36]:a<2?[.46,.45,.415]:[.316,.277,.243]
  bar(tone,lo+a,lo+b,y,h,x+.082,.031)
  if(a<1)bar([.661,.635,.547],lo+a+.06,lo+a+.088,y+.079,h-.064,x+.103,.01)
  if(a>1&&a<2)for(let n=0;n<6;n++)bar([.591,.577,.538],lo+a,lo+b,y+.025+n*.026,y+.031+n*.026,x+.106,.01)
 }
 bar([.348,.33,.317],lo+1.165,lo+1.387,1.536,1.586,x+.17,.09)
 bar([.817,.773,.721],lo+1.248,lo+1.316,1.581,1.634,x+.169,.06)
 bar([.772,.74,.698],hi-.932,hi-.036,1.532,2.648,x+.044,.016)

 // コーヒーの袋、窓内の機器、段違いの受け台。
 for(const [a,b,l,h,tone]of [[.109,.368,1.54,1.94,steel],[.462,.879,1.545,1.994,oak],[2.38,2.89,1.54,1.943,cream],[2.38,2.89,1.757,1.79,steel],[2.391,2.61,1.94,2.211,oak],[2.65,2.87,1.94,2.212,oak]]){
  bar(tone,lo+a,lo+b,l,h,x+.071,.047)
 }
 for(let i=0;i<2;i++){
  const a=i===0?lo-.032:lo+1.75,b=i===0?lo+1.775:hi+.023,y=i===0?1.239:1.021
  bar(frame,a,b,y,y+.042,x+.191,.283)
  for(const d of [a+.04,b-.04])bar(steel,d-.013,d+.013,y-.081,y,x+.136,.161)
 }
 for(const d of [lo+.26,lo+.51])bar([1.05,.778,.151],d,d+.129,1.282,1.392,x+.152,.074)
 // 商品前の白い小札。印字の濃淡だけを採り、隠れた価格は付けない。
 for(const d of [lo+.212,lo+.46,lo+.563]){
  bar(cream,d,d+.092,1.286,1.335,x+.302,.009)
  for(const y of [1.304,1.319])bar(steel,d+.009,d+.078,y,y+.004,x+.309,.004)
 }
 bar([.82,.78,.72],lo+1.061,lo+1.232,1.532,1.544,x+.176,.118)
 bar([.89,.872,.836],lo+1.122,lo+1.174,1.544,1.59,x+.169,.054)
 // 深い紅色の波形幕、端の白い縁と下向きの灯り。
 bar([.74,.55,.35],lo-.1,hi+.01,2.727,3.655,x-.221,.133)
 // 会期の昼の写真（売店・5月18日掲載）の左右端の縮尺から、出は約.9〜1.1m、先端の高さは約2.5〜2.7m。
 // 夕方の写真では巻き取り式の幕がさらに出ている。看板が読める昼の状態を採る。
 const lip=x+1
 stand.face(shade,[[x,2.768,lo],[x,2.768,hi],[lip,2.6,hi],[lip,2.6,lo]])
 bar(cream,lo-.026,hi+.026,2.58,2.622,lip,.042)
 for(let i=0;i<72;i++){
  const edge=(k,z)=>[lip,2.391+.021*Math.cos(k*Math.PI*.4)+z,lo+(hi-lo)*k/72]
  stand.face(shade,[edge(i,0),edge(i+1,0),[lip,2.585,edge(i+1,0)[2]],[lip,2.585,edge(i,0)[2]]])
  stand.face(cream,[edge(i,-.009),edge(i+1,-.009),edge(i+1,0),edge(i,0)])
 }
 for(const d of [lo+.154,hi-.126])stand.face(steel,[[x,2.652,d],[x,2.713,d],[lip,2.594,d],[lip,2.56,d]])
 for(let j=0;j<5;j++){
  const d=lo+.39+j*.735
  bar(steel,d-.042,d+.042,2.437,2.622,x+.301,.121)
  for(let i=0;i<10;i++){
   const point=j=>[x+.364,2.465+.039*Math.cos(j*.62831853),d+.039*Math.sin(j*.62831853)]
   stand.face([2.6,1.95,.854],[[x+.364,2.465,d],point(i),point(i+1)])
  }
 }
 // 看板の右の黄土色の波板と奥の暗い器具、右のメニューの下にある黒い二段の踏み台。
 bar([.77,.545,.25],hi+.04,hi+.62,2.72,3.03,x-.42,.5)
 for(let i=0;i<7;i++)bar([.56,.385,.16],hi+.09+i*.08,hi+.103+i*.08,2.73,3.02,x-.166,.01)
 bar(steel,hi+.63,hi+1.02,2.72,2.97,x-.5,.42)
 for(const [k,h] of [[0,.45],[.2,.235]]){
  bar([.06,.06,.066],hi+.72,hi+1.05,h-.035,h,x-.24+k,.2)
  for(const d of [hi+.735,hi+1.035])bar([.06,.06,.066],d-.014,d+.014,.02,h-.03,x-.24+k,.17)
 }
 const uv=(a,b,w,h)=>[[a/1024,1-(b+h)/512],[(a+w)/1024,1-(b+h)/512],[(a+w)/1024,1-b/512],[a/1024,1-b/512]]
 const board=(u,a,b,l,h,...tile)=>stand.panel(panel,[u,a],[u,b],l,h,uv(...tile))
 for(const [i,a,b]of [[0,coffeeStart,lo-.043],[1,hi+.042,coffeeEnd]]){
  bar(steel,a,b,.518,2.72,x+.074,.092)
  board(x+.122,a+.018,b-.018,.537,2.704,1+i*303,1,300,500)
  for(const d of [a,b])bar(cream,d-.009,d+.009,.531,2.713,x+.124,.012)
  const hinge=i?hi:lo
  for(const y of [.574,1.354,2.106,2.597]){
   bar(steel,hinge-.067,hinge+.067,y,y+.052,x+.108,.042)
   bar(cream,hinge-.018,hinge+.018,y-.019,y+.072,x+.128,.022)
  }
 }
 board(x-.149,lo-.095,hi+.005,3,3.65,610,1,412,66)
 board(x+.099,lo+.49,lo+.87,1.63,1.94,612,70,188,133)
 board(x+.023,hi-.429,hi-.089,1.215,1.412,610,210,201,115)
 board(x+.023,hi-.792,hi-.462,1.214,1.412,816,210,202,115)
 for(const [u,d,y]of [[x+.061,hi-.38,1.569],[x+.024,lo+2.645,1.195]])board(u,d,d+.309,y,y+.218,611,332,201,143)
 board(x+.026,lo+1.42,lo+1.691,.646,1.104,5,10,292,484)
 for(const d of [lo+2.405,lo+2.661])board(x+.099,d,d+.181,2.035,2.134,612,70,188,133)
 const menu=counterPrint()
 const mat=material(`
  vec2 rel=P.xz-vec2(109.868526,84.299022);
  float u=dot(rel,vec2(.95455247,.29804293));
  float d=dot(rel,vec2(.29804293,-.95455247));
  float v=1.-.32*smoothstep(.51,1.88,P.y)+.29*smoothstep(2.32,2.92,P.y);
  float pool=.45+.55*cos((d+7.47)*8.55);
  float lighting=.32+.47*pool*exp(-1.83*abs(P.y-2.38))+.35*smoothstep(1.,2.6,P.y);
  if(col.g>.99&&col.r<.01){
   tint=texture2D(counterMap,U).rgb*mix(.971,.636+.224*pool,on);
   // 制作元の夕方の写真では、看板の左が緑、中央が赤橙、右端が赤紫の投光で染まる。
   if(U.y>.866&&U.x>.59){
    float w=(U.x-.596)/.402;
    vec3 beam=mix(vec3(.62,.66,.1),vec3(.1,1.04,.13),exp(-90.*(w-.17)*(w-.17)));
    beam=mix(beam,vec3(.98,.47,.2),smoothstep(.22,.42,w));
    beam=mix(beam,vec3(1.18,.33,.36),smoothstep(.45,.66,w));
    beam=mix(beam,vec3(1.12,.29,.74),smoothstep(.72,.95,w));
    tint=mix(tint,texture2D(counterMap,U).r*1.18*beam,on);
   }
  }else if(col.r>1.5){
   tint=col*(.91+.86*on);
  }else{
   float grainX=grain(floor(vec2(P.y*213.+sin(11.*d),d*11.2)));
   float grainY=grain(floor(vec2(d*237.+cos(6.*P.y),P.y*4.)));
   if(col.r>.69&&col.r<.71){
    float groove=abs(fract(d*18.4)-.5);
    v+=.12*grainY-.15*(1.-smoothstep(.02,.09+fwidth(d)*18.4,groove))*(1.-smoothstep(.12,.5,fwidth(d)*18.4));
   }
   if(col.r>.39&&col.r<.41)v+=.36*grainX+.1*sin(P.y*71.+2.*sin(d*2.3));
   v*=.83+.16*abs(dot(n,vec3(.92,.72,.31)));
   if(col.r>.4&&col.g<.12)v+=.121*sin(6.*d+.73*u)+.082*sin(33.*d);
   tint*=mix(v,lighting,on);
   if(col.r<.14){
    float line=smoothstep(1.708,2.234,P.y);
    tint+=vec3(.073,.103,.151)*(.44*line+pow(1.-abs(dot(n,eye)),2.));
   }
   if(col.r>.76&&col.r<.78&&col.g>.73){
    vec2 cell=abs(fract(vec2(d*12.,P.y*17.))-.5);
    float hole=1.-smoothstep(.059,.104+fwidth(P.y)*12.,max(.43*cell.x,cell.y));
    tint*=.99-.5*hole*(1.-smoothstep(.009,.06,fwidth(d)));
    tint*=.89+.115*smoothstep(-4.17,-4.04,d+.159*P.y);
   }
   if(col.r<.14&&P.y>1.54&&P.y<2.635&&u> -10.01){
    float rail=1.-smoothstep(.014,.032,abs(P.y-2.086+.089*eye.y));
    float glass=smoothstep(2.04,2.15,P.y-1.23*eye.y);
    tint+=vec3(.147,.167,.19)*(.38+.62*glass)*(1.-.8*rail)*(1.-on*.73);
    tint=mix(tint,vec3(.79,.5,.22)*(.34+.72*smoothstep(1.6,2.55,P.y))*(.86+.2*cos(d*5.3)),on*.78);
   }
   if(col.r>.69&&col.r<.71&&P.y<1.48){
    float partial=smoothstep(1.252,1.383,P.y+.022*cos(d*17.13));
    float shadowEdge=1.369+.027*cos((d+7.86)*18.67);
    float shelf=d< -6.101?1.239:1.021;
    float shade=1.-smoothstep(.124,.151,abs(P.y-shelf+.115));
    tint*=(1.061+.088*cos(4.*d)+.092*partial-.272*shade-.194*smoothstep(shadowEdge,shadowEdge+.016,P.y));
   }
   tint+=on*vec3(.275,.167,.048)*pool*exp(-3.46*abs(P.y-2.39));
  }
 `,{counterMap:{value:menu}})
 mat.fragmentShader='uniform sampler2D counterMap;\n'+mat.fragmentShader
 mat.addEventListener('dispose',()=>menu?.dispose())
 stand.mesh('西側のコーヒー売店と両側のメニュー',mat,37)
}

function counterPrint(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const g=canvas.getContext('2d')
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const ink='#262320',paper='#f6f4e7',red='#902035'
 const title=(x,y,str,size,w,c=ink)=>{
  g.fillStyle=c;g.font='bold '+size+'px "Helvetica Neue","Hiragino Sans",sans-serif';g.fillText(str,x,y,w)
 }
 const oval=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
 for(const i of [0,1]){
  g.save();g.translate(303*i,0)
  rect('#5b5551',0,0,303,507)
  title(103,36,'-MENU-',26,134,paper)
  rect(paper,12,54,164,222);rect(paper,12,280,164,68);rect(paper,12,352,164,132)
  title(16,75,'coffee',17,77);title(82,72,i?'From MONTE ALEGRE':'ブラジル モンテアレグレ農園',8,88)
  for(const [j,x]of [36,92,145].entries())for(const [k,y]of [109,201].entries()){
   for(const [c,a,b,t,h] of [['#fff',18,13,-10,13],...(k?[]:[['#d5a366',17,14,-5,8]])]){
    g.fillStyle=c;g.beginPath();g.moveTo(x-a,y+t);g.lineTo(x+a,y+t);g.lineTo(x+b,y+h);g.lineTo(x-b,y+h);g.fill()
   }
   g.save();g.translate(x,y-10);g.scale(1,.43);oval(0,0,19,'#fff');oval(0,1,16,j?'#c69e7b':'#392b1f');g.restore()
   const jp=[['ホットコーヒー','ホットカフェラテ','ホットアーモンド'],['アイスコーヒー','アイスカフェラテ','アイスアーモンド']]
   const en=[['Hot coffee','Hot cafe latte','Hot almond'],['Iced coffee','Iced cafe latte','Iced almond']]
   title(x-21,y+32,(i?en:jp)[k][j],9,46)
   if(j===2)title(x-18,y+42,i?'milk latte':'ミルクラテ',9,38)
   title(x-17,y+56,'￥'+[[648,702,702],[702,756,756]][k][j],12,41)
  }
  title(16,298,'alcohol',15,77);title(17,327,i?'BRAHMA Beer':'BRAHMA ビール',11,79);title(95,327,'￥1,080',11,49)
  rect('#b9b4ac',141,291,14,49);rect(red,140,294,16,43);oval(148,312,5.4,'#f3e9da');rect('#e4ab35',159,301,14,37);rect('#fff',159,295,14,7);rect('#f2cf74',161,304,3,31)
  title(16,372,'for gifts',16,112)
  for(const [j,name]of (i?['Drip bag coffee 5P','Regular coffee beans (whole beans)','Regular coffee beans (ground)']:['ドリップバッグコーヒー','レギュラーコーヒー（豆）','レギュラーコーヒー（粉）']).entries()){
   title(15,392+j*31,name,10,107);title(75,405+j*31,j?'￥1,620':'￥1,080',11,54)
   rect(j?'#292829':'#f4c637',137,382+j*31,29,28)
   rect('#f6c02a',142,389+j*31,18,13)
  }
  rect(paper,181,54,110,75);rect(paper,181,134,110,350)
  title(184,73,'smoothie',14,94);if(!i){title(184,93,'アサイー',10,60);title(184,111,'￥972',12,60)}
  else for(let k=0;k<22;k++)rect('#5e5548',184+k*3,86+2*(k%2),2,7-k%4)
  rect('#e3dbcb',261,79,19,36);rect('#784160',264,92,13,18)
  title(184,155,'juice',16,74)
  for(let j=0;j<6;j++){
   rect(j<2?'#4c2a5c':'#da494e',186,174+51*j,17,36)
   rect('#e6b247',187,186+51*j,15,14)
   const name=['アサイー','アサイー','グアバ','マンゴー','カシュー','パッションフルーツ'][j]
   if(i){
    for(let k=0;k<21;k++){
     const v=(j*29+k*k+17*k)%23
     rect('#59554c',206+k*3,182+j*51+v%3,1.68,4+v%4)
     if(k<12)rect('#747065',206+k*3,197+j*51+v%4,1.53,4+v%5)
    }
   }else title(206,188+j*51,name,10,79)
   if(j&&!i)title(206,204+j*51,j===1?'￥864':'￥648',11,68)
  }
  if(!i){
   g.save();g.translate(226,79);g.rotate(.44);rect('#f3edea',-3,-1,77,21);title(0,15,'SOLD OUT',14,70,red);g.restore()
   g.save();g.translate(209,191);g.rotate(.4);rect(paper,-3,-1,66,18);title(0,13,'入荷待ち',13,61);g.restore()
  }
  g.restore()
 }
 rect('#cb9664',608,0,416,68);g.save();g.translate(618,18);g.scale(.5,.73);g.strokeStyle=ink;g.lineWidth=4
 for(const [x,y,u,d]of letteringBars){g.beginPath();g.moveTo(x,y);g.lineTo(u,d);g.stroke()}
 for(const [x,y]of [[457,34],[464,41],[657,3],[664,9]])oval(x,y,3.7,ink)
 g.restore()
 rect('#af7440',609,69,194,136);rect('#523424',621,82,168,112);rect('#bc864b',625,86,160,104)
 g.save();g.translate(705,151);g.scale(1,.34);oval(0,0,72,'#593b25');g.restore()
 title(646,159,'HAMAYA',25,126,'#f3d09d')
 for(const y of [111,186])rect('#79512f',651,y,107,1.3)
 rect(paper,609,208,204,119);rect(ink,609,286,204,42)
 title(632,238,'最後尾は',27,156,red);title(624,269,'あちらです',28,171,red)
 rect(red,616,276,191,4);g.fillStyle=red;g.beginPath();g.moveTo(615,278);g.lineTo(631,270);g.lineTo(631,285);g.fill();title(627,305,'The end of the line',15,175,paper);title(653,320,'is over there',15,122,paper)
 rect(ink,815,208,205,119);rect(paper,815,272,205,55)
 title(830,235,'万博内のゴミ箱を',18,178,paper);title(844,262,'ご利用ください',18,161,paper)
 title(858,293,'Please use',16,112);title(839,314,'the nearest trash can',15,164)
 rect(paper,609,330,204,147);rect(ink,609,417,204,60)
 title(619,359,'アルコール飲料の',18,185,red);title(623,384,'飲み歩きは禁止です',18,181,red)
 for(let i=0;i<37;i++)rect('#74696b',622+4.6*i,394+(i%3)*2,2,7+i%5)
 title(617,438,'Do not drink alcohol',15,186,paper);title(630,455,'while walking',15,161,paper)
 for(let i=0;i<41;i++)rect('#e1ded9',619+4.4*i,461+(i%3),2.1,4+i%4)
 const tex=new T.CanvasTexture(canvas);tex.anisotropy=4
 return tex
}
