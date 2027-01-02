// W77 トイレ3。会期中の空気膜を静止形で表現する。数値は m。
// 平面図の座標は「膜平面.jpg」を基準に点群の外面と柱芯に合わせた。
import {workbench} from './facility-kit.js'
import {washFittings} from './ext-w-fabric-wash.js'
import {eastPorch,hangFabric} from './ext-w-fabric-sign.js'
import {turfEdge} from './ext-w-fabric-far.js'
const cx=-356.722,cz=45.229,t=.2887,c=Math.cos(t),s=Math.sin(t)
const place=(x,z)=>[cx+c*x-s*z,cz+s*x+c*z]
const local=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const point=(x,y,z)=>{const [a,b]=place(x,z);return [a,y,b]}
const xy=([u,v])=>[-10.79+(u-27)*.03837,-6.355+(v-252)*.03827]
const outer=([x,z])=>x>=-10.79&&z>=-6.355&&z<=5.61&&x<=10.13+(z+6.355)*.309
const charcoal=0x454447,shadow=0x23242a,grey=0x56514c,lining=0x4c4641,panel=0xdcdfe2,oak=0xb6875e,pale=0xc29d82,round=0xc6a27e,white=0xe0dfdb
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ3・空気膜の下の通路',cx,cz,19,ground)
  const {strip,pipe,slab,box}=kit
  const rel=p=>place(...xy(p))
  const board=(x,y,z,w,h,d,color,da=0,kind='普通')=>{
    const [u,v]=place(x,z)
    box(u,y,v,w,h,d,t+da,color,kind)
  }
  const fit=washFittings(kit,place,xy)
  const wall=(a,b,width=.116,top=2.54,col=lining)=>{strip(rel(a),rel(b),null,top,width,col,'普通',true);fit.boards(a,b,width,top)}
  // ca・cb は隣の面と出合う角で奥の帯を止める長さ。角の外へ帯や柱の奥行きが出ると、隣の白い板を突き抜ける。
  function screen(p,q,n,ca=0,cb=0){
    const [x,z]=xy(p),[u,v]=xy(q)
    const L=Math.hypot(u-x,v-z),ux=(u-x)/L,uz=(v-z)/L
    const at=(l,d)=>[x+ux*l-uz*d,z+uz*l+ux*d]
    const pt=(l,y,d)=>{const [X,Z]=at(l,d);return point(X,y,Z)}
    const strut=(l,h,y,w,d,dx,color)=>{
      const [a,b]=at(l,dx)
      board(a,y,b,w,h,d,color,Math.atan2(uz,ux))
    }
    strip(place(...at(ca,.264)),place(...at(L-cb,.264)),null,3.48,.188,shadow)
    kit.collide(place(...at(0,.264)),place(...at(L,.264)),.188);kit.collide(place(x,z),place(u,v),.052)
    for(const [l,e]of [[.104,ca],[L-.104,cb]])strut(l,3.59,1.795,.215,e?.235:.526,e?-.0175:.128,shadow)
    for(let j=0;j<3;j++){
      const b=.129+j*.998
      for(let a=0;a<n;a++){
        const l=.219+(L-.438)/n*a,r=.215+(L-.438)/n*(a+1)
        const verts=[pt(l,b,-.042),pt(r,b,-.042),pt(r,b+.902,.109),pt(l,b+.902,.109)]
        kit.surface(verts,[0,2,1,0,3,2],panel)
        strip(place(...at(l,-.04)),place(...at(r,-.04)),b-.024,b,.023,0xaaa9a5,'鋼板')
      }
    }
    // 受け材は、板の端と真ん中ごとに1組。竣工の昼の写真と実写575番の両方で、板4枚に9組。
    for(let k=0;k<=2*n;k++){
      const l=.224+(L-.448)*k/(2*n),E=k===0?[.05]:k===2*n?[-.05]:[-.081,.081]
      // 上端の受け材。575と580のどちらでも淡い木の色で、下端に小さな受けが出る。
      for(const delta of E){strut(l+delta,.494,3.325,.044,.203,.086,pale);}
      // 下端は左右へ通した横木1本。その下に、白い板を受ける銀色の金具が見える。
      strut(l+(k===0?.05:k===2*n?-.05:0),.045,3.085,k===0||k===2*n?.15:.30,.215,.098,pale)
      strut(l,.030,3.045,.07,.06,.13,0x9a9da0)
      // 段の間の小さな受けと、いちばん下の短い足
      for(let j=1;j<3;j++)strut(l,.038,.129+j*.998-.046,.17,.1,.03,pale)
      strut(l,.1,.05,.06,.06,.05,pale)
    }
    strut(L/2,.079,3.54,L,.456,.183,shadow)
  }
  const A=[27,252],B=[571,252],C=[670,565],D=[27,565]
  const sides=[
    [A,[222,252],4,.18,0],[[375,252],B,4,0,.25],[B,[633,445],4,.25,0],[[652.8,512.6],C,1,0,.27],
    [C,[279,565],8,.27,0],[[221,565],D,4,0,.18],[D,A,6,.18,.18]
  ]
  for(const side of sides)screen(...side)
  turfEdge(kit,sides.map(([a,b,,e,f])=>[xy(a),xy(b),e>0,f>0]),place)
  // 東の入口の南側。白い板の端から、奥へ引いた黒い木の壁と案内板。
  const maps=(()=>{const [x,z]=xy([648,498]),[u,v]=xy([652.8,512.6]),L=Math.hypot(u-x,v-z),ux=(u-x)/L,uz=(v-z)/L;return eastPorch(kit,{at:(l,d)=>place(x+ux*l-uz*d,z+uz*l+ux*d)})})()
  // 主出入口、東側の共用個室前、南側の出口は柱間を空ける。
  for(const [a,b]of [[[222,252],[375,252]],[[633,445],[648,498]],[[279,565],[221,565]]]){
    strip(rel(a),rel(b),2.54,3.47,.242,shadow);strip(rel(a),rel(b),3.47,3.505,.42,shadow)
  }
  // 竣工写真で見えるグレーの床と木製ルーバーのある個室通路。
  const paving=[[27,252],[571,252],[670,565],[27,565]].map(rel)
  slab(paving,.001,.011,0x86807e)
  for(const [x0,x1,z0,z1]of [[-10.32,-4.62,-5.92,-.77],[5.34,10.27,-5.92,.92]]){
    board((x0+x1)*.5,2.588,(z0+z1)*.5,x1-x0,.073,z1-z0,shadow)
    const count=Math.round((z1-z0)/.104)
    for(let i=0;i<count;i++)board((x0+x1)*.5,2.515,z0+(i+.5)*(z1-z0)/count,x1-x0,.073,.038,oak)
  }
  const pillars=[[222,260],[270,260],[328,260],[375,260],[222,303],[270,303],[328,303],[375,303],[222,519],[270,519]]
  for(const p of pillars){
    const [x,z]=xy(p)
    pipe(point(x,0,z),point(x,3.04,z),.075,round,'普通',14)
    kit.collide(place(x-.026,z),place(x+.026,z),.151)
  }
  // 四方の平屋根と膜の端部。膜中央の上面は点群に欠測があるため、
  // 竣工写真と縁の測点で確認できた輪郭をつないだ静止断面に留める。
  for(const pts of [
   // 縁は外の面から19cm引く。面にそろえると、淡い小口が黒い帯の前に出る。
   [[-10.6,-6.16],[9.99,-6.16],[10.2,-5.47],[-10.6,-5.47]],
   [[-10.6,4.57],[13.3,4.57],[13.56,5.42],[-10.6,5.42]],
   [[-10.6,-5.47],[-8.1,-5.47],[-8.1,4.57],[-10.6,4.57]],
   [[7.61,-5.47],[10.2,-5.47],[13.3,4.57],[7.61,4.57]]
  ])slab(pts.map(p=>place(...p)),3.33,3.491,0x7b7d80)
  const top=[[-8.1,-5.47],[7.61,-5.47],[7.61,4.57],[-8.1,4.57]]
  const inner=[[-7.37,-4.76],[6.87,-4.76],[6.87,3.91],[-7.37,3.91]]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const a=top[i],b=top[j],p=inner[i],q=inner[j]
    const seam=(r,y)=>point(r[0],y,r[1])
    kit.surface([seam(a,3.43),seam(b,3.43),seam(q,4.77),seam(p,4.77)],[0,2,1,0,3,2],0xdbdcd9)
    kit.surface([seam(a,3.43),seam(b,3.43),point(.05,3.01,-.37)],[0,1,2],white)
  }
  slab(inner.map(p=>place(...p)),4.721,4.77,0xdfe0de)
  // 明るい下面の継ぎ目を面の折れに沿わせる。狭い両端の木天井とは分ける。
  function underside(x,z){
    return 3.01+.42*Math.max(x<.05?(.05-x)/8.15:(x-.05)/7.56,z<-.37?(-.37-z)/5.1:(z+.37)/4.94)
  }
  function joint(x,z,u,v){
    const k=[0,1]
    for(const [a,b]of top){
      const den=(u-x)*(b+.37)-(v-z)*(a-.05)
      if(Math.abs(den)<.0001)continue
      const f=((.05-x)*(b+.37)-(-.37-z)*(a-.05))/den
      if(f>0&&f<1)k.push(f)
    }
    k.sort((a,b)=>a-b)
    const p=f=>{const X=x+f*(u-x),Z=z+f*(v-z);return point(X,underside(X,Z)-.005,Z)}
    for(let i=1;i<k.length;i++)if(k[i]-k[i-1]>.001)pipe(p(k[i-1]),p(k[i]),.009,0x968b7f,'普通',5)
  }
  for(const x of [-4.58,-2.45,-.31,1.82,3.95])joint(x,-5.465,x,4.565)
  for(const z of [-3.46,-1.45,.56,2.57])joint(-8.095,z,7.605,z)
  // 竣工平面図にある間仕切り。確認できない個室内は閉扉。
  for(const chain of [
    [[188,301],[188,521]],[[111,343],[115,343]],[[145,343],[152,343]],[[182,343],[188,343]],[[111,480],[111,343]],[[111,400],[188,400]],[[149,343],[149,400]],
    [[387,301],[387,404],[415,404]],[[386,445],[633,445]],[[449,445],[449,403],[486,403]],
    [[449,349],[486,349]],[[487,345],[487,445]],[[546,363],[546,445]],
    [[290,498],[326,498]],[[309,499],[309,555]],[[380,498],[380,555]],[[449,498],[449,555]],
    [[519,498],[519,555]],[[589,498],[589,555]],[[627,516],[627,555]],[[589,516],[627,516]]
  ])for(let j=1;j<chain.length;j++)wall(chain[j-1],chain[j])
  // 扉と枠を分離。床上間隙と枠の見付を設ける。
  function doors(a,b,count,depth=0,open=false){
    const [x,z]=xy(a),[X,Z]=xy(b)
    const l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l,w=l/count
    const p=(d,q=0)=>place(x+u*d-v*q,z+v*d+u*q)
    for(let i=0;i<count;i++){
      const f=i*w
      strip(p(f),p(f+w),2.133,2.548,.117,charcoal)
      strip(p(f+.045),p(f+w-.045),.036,2.114,.056,grey,'普通',true)
      if(depth>0&&!(open&&!i))strip(p(f),p(f,depth),null,2.481,.046,shadow,'普通',true)
      const [a,b]=p(f+w-.154,.051)
      pipe([a,.931,b],[a,1.053,b],.012,0xb0aeaa,'鋼板',8)
    }
    for(let i=0;i<=count;i++)strip(p(i*w-.031),p(i*w+.031),null,2.163,.107,shadow,'普通',true)
    if(depth>0)strip(p(l),p(l,depth),null,2.481,.069,charcoal,'普通',true)
  }
  doors([152,305],[34,305],5,1.46)
  doors([34,518],[152,518],5,1.50)
  doors([71,343],[71,492],6,1.35)
  // 車いす用の2室の戸は、北の通路の側にある（納入事例の平面図）。
  doors([146,343],[114,343],1);doors([183,343],[151,343],1)
  // 東の端の個室は、斜めの外壁がそのまま仕切りになる。まっすぐな仕切りを立てると、外の白い板から突き出る。
  doors([579,305],[422,305],6,1.50,true)
  doors([449,350],[449,402],1)
  doors([589,498],[311,498],4)
  // 共用の個室2つ。戸の脇に、札を付ける壁がある（納入事例の入口の写真）。
  for(const [a,b]of [[648,641.5],[621.5,616],[596,589]])wall([a,498],[b,498])
  doors([641.5,498],[621.5,498],1);doors([616,498],[596,498],1)
  // 壁掛け小便器。図の列ごとに壁芯の向きと間隔を取る。
  function urinals(a,b,count,offset=.071,framed=-1){
    const [x,z]=xy(a),[X,Z]=xy(b),L=Math.hypot(X-x,Z-z)
    const u=(X-x)/L,v=(Z-z)/L
    const at=(d,y,r)=>point(x+d*u-(r+offset)*v,y,z+d*v+(r+offset)*u)
    for(let j=0;j<count;j++){
      const center=L*(j+.5)/count
      fit.urinal(at,center);if(framed===j)fit.frame(at,center)
      const p=at(center-.173,0,.205),q=at(center+.173,0,.205)
      kit.collide([p[0],p[2]],[q[0],q[2]],.41)
    }
  }
  urinals([487,445],[487,345],5,.071,4)
  urinals([546,363],[546,445],4)
  urinals([546,445],[546,363],4)
  urinals([587,305],[632,445],7,.449)
  // 手洗い。平面図の位置に合わせる。女性側は5つと、低い2つ。男性側は4つ。広間は3つ。
  fit.wall([111,480],[111,402],[469.6,450.4,436.5,423.5,409.6].map(v=>[111,v]),{bars:[[111,478.2],[111,459.6]],glass:[[111,470],[111,407]]})
  fit.wall([111,400],[187,400],[149.9,163.2].map(u=>[u,400]),{rim:.735})
  fit.ring([111,400],[187,400],[142.3,400],2.42)
  fit.wall([387,402],[387,338],[393,373.6,360,346.3].map(v=>[387,v]),{bars:[[387,401],[387,383.3]],glass:[[387,397],[387,343]]})
  fit.counter([309,498],[309,555],3)
  // 女性側の身支度の台。灰色の天板の下に、木の桟が見える。
  const back=xy([188,454.4])
  board(back[0]-.225,.862,back[1],.335,.024,1.94,0xaaa5a0)
  board(back[0]-.215,.825,back[1],.315,.05,1.90,0xa98a66)
  board(back[0]-.074,1.61,back[1],.03,.78,1.61,0x5e6466,0,'鋼板')
  // 実写にある白い壁タイル。器具の裏側の腰まで。
  for(const [a,b,d] of [[[111,480],[111,400],.065],[[111,400],[170.3,400],.065],[[387,403],[387,338],.065],[[632,445],[547.5,445],.065],[[544.5,445],[488.5,445],.065],[[398.5,404],[388.5,404],.065],[[487,445],[487,345],.065],[[546,363],[546,445],.065],[[546,445],[546,363],.065],[[587,305],[632,445],.443]]){
    const [x,z]=xy(a),[u,v]=xy(b),l=Math.hypot(u-x,v-z)
    const p=place(x-d*(v-z)/l,z+d*(u-x)/l),q=place(u-d*(v-z)/l,v+d*(u-x)/l)
    strip(p,q,.012,1.13,.009,0xd4d5d6);const e=fit.run(a,b);fit.joints(e,0,e.L,.012,1.13,d+.0050)
  }
  // 木天井に埋め込む小径のダウンライト。小便器列の両側を分ける。
  for(const x of [7.98,9.965])for(const z of [-2.435,-1.27,-.107]){
    pipe(point(x,2.481,z),point(x,2.465,z),.064,shadow,'普通',12)
    pipe(point(x,2.465,z),point(x,2.46,z),.046,0xfff0cf,'発光面',12)
  }
  // 洗面台の対面、既存の鋼板の上端に沿う長い線状灯。鏡の端を越えない。
  board(back[0]-.10,2.32,back[1],.05,.045,1.76,0x867e77)
  for(const d of [-.72,0,.72])board(back[0]-.068,2.32,back[1]+d,.03,.03,.03,0x3a3a3d)
  board(back[0]-.10,2.2945,back[1],.036,.006,1.74,0xfff6e4,0,'発光面')
  // 共用の個室の戸の脇の、白い図記号の札。
  const chips=[618.7,592.6].map(u=>{const [x,z]=xy([u,498]),y=1.62,q=(d,h)=>point(x+d,y+h,z-.0625);return [q(.06,-.06),q(-.06,-.06),q(-.06,.06),q(.06,.06)]})
  // 男性側の手洗いの脇の壁に埋めた、消火器の箱（映像68秒）
  const fire=fit.extinguisher([415,404],[387,404],[407.5,404])
  const item=kit.end();hangFabric(item.group,light,maps,chips,fire)
  const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  for(const m of item.group.children){
    const shader=m.material.fragmentShader
    if(m.name==='発光面')m.material.fragmentShader=shader.replace(last,`
      float localLamp=(1.-smoothstep(36.,61.,dist));
      result+=localLamp*(.15+power*1.57)*vec3(1.,.898,.765);
      ${last}`)
    // 膜の屋根は昼の光を通して、下から見ても白く明るい（納入事例の内部の写真と映像39秒）。
    if(m.name==='普通')m.material.fragmentShader=shader.replace(last,`
      {
        vec2 dv=P.xz-vec2(-356.722,45.229);
        vec2 q=vec2(dot(dv,vec2(.958614,.284706)),dot(dv,vec2(-.284706,.958614)));
        float glow=smoothstep(.45,.75,-n.y)*step(2.94,P.y)*step(-8.12,q.x)*step(q.x,7.63)*step(-5.49,q.y)*step(q.y,4.59);
        result*=mix(vec3(1.),vec3(1.5,1.7,1.95),glow*(1.-clamp(power,0.,1.)));
      }
      if(power>.001 && dist<58.){
        vec2 dv=P.xz-vec2(-356.722,45.229);
        vec2 q=vec2(dot(dv,vec2(.958614,.284706)),dot(dv,vec2(-.284706,.958614)));
        float table=(1.-smoothstep(.88,1.42,abs(q.y-.84)))*(1.-smoothstep(.17,1.8,abs(q.x+4.86)))*(1.-smoothstep(2.14,2.23,P.y));
        float spots=1.-smoothstep(.2,1.21,min(abs(q.x-7.98),abs(q.x-9.965)));
        spots*=1.-smoothstep(1.31,2.14,abs(q.y+1.27));
        result+=power*(1.-smoothstep(34.,58.,dist))*base*vec3(.37,.333,.26)*(.86*table+spots*(1.-smoothstep(2.38,2.52,P.y)));
      }
      ${last}`)
  }
  // 屋内の鏡面に屋外の青空が映り込まないよう、室内側の反射基調に限定する。
  for(const m of item.group.children)if(m.name==='鋼板'){
    m.material.fragmentShader=m.material.fragmentShader
      .replace('vec3 skyTone=atmosphere(steelView);','vec3 skyTone=vec3(.078,.083,.096);')
      .replace('vec3(.444,.421,.37)+.39*skyTone','vec3(.214,.211,.202)+.39*skyTone')
  }
  item.passage=(x,z)=>{
    if(Math.abs(x-cx)>18||Math.abs(z-cz)>13)return false
    const [a,b]=local(x,z)
    if(outer([a,b]))return true
    return b< -6.35&&b> -7.61&&a> -3.04&&a<2.39||b>5.6&&b<6.85&&a> -3.09&&a< -1.31
  }
  return item
}
export const fabric={
  groups:[86],build,
  replaces(x,y,z){
    const [a,b]=local(x,z)
    return a> -11.01&&a<14.16&&b> -6.55&&b<5.79&&y<5.16
  }
}
