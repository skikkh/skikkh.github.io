// W77 トイレ3。会期中の空気膜を静止形で表現する。数値は m。
// 平面図の座標は「膜平面.jpg」を基準に点群の外面と柱芯に合わせた。
import {workbench} from './facility-kit.js'
const cx=-356.722,cz=45.229,t=.2887,c=Math.cos(t),s=Math.sin(t)
const place=(x,z)=>[cx+c*x-s*z,cz+s*x+c*z]
const local=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const point=(x,y,z)=>{const [a,b]=place(x,z);return [a,y,b]}
const xy=([u,v])=>[-10.79+(u-27)*.03837,-6.355+(v-252)*.03827]
const outer=([x,z])=>x>=-10.79&&z>=-6.355&&z<=5.61&&x<=10.13+(z+6.355)*.309
const charcoal=0x454447,shadow=0x23242a,grey=0x535256,panel=0xc8cace,oak=0xb6875e,white=0xe0dfdb
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ3・空気膜の下の通路',cx,cz,19,ground)
  const {strip,pipe,slab,box}=kit
  const rel=p=>place(...xy(p))
  const board=(x,y,z,w,h,d,color,da=0,kind='普通')=>{
    const [u,v]=place(x,z)
    box(u,y,v,w,h,d,t+da,color,kind)
  }
  const wall=(a,b,width=.116,top=2.54,col=charcoal)=>strip(rel(a),rel(b),null,top,width,col,'普通',true)
  function screen(p,q,n){
    const [x,z]=xy(p),[u,v]=xy(q)
    const L=Math.hypot(u-x,v-z),ux=(u-x)/L,uz=(v-z)/L
    const at=(l,d)=>[x+ux*l-uz*d,z+uz*l+ux*d]
    const pt=(l,y,d)=>{const [X,Z]=at(l,d);return point(X,y,Z)}
    const strut=(l,h,y,w,d,dx,color)=>{
      const [a,b]=at(l,dx)
      board(a,y,b,w,h,d,color,Math.atan2(uz,ux))
    }
    strip(place(...at(0,.264)),place(...at(L,.264)),null,3.48,.188,charcoal,'普通',true)
    kit.collide(place(x,z),place(u,v),.052)
    for(const l of [.104,L-.104])strut(l,3.59,1.795,.215,.526,.128,shadow)
    for(let j=0;j<3;j++){
      const b=.129+j*.998
      for(let a=0;a<n;a++){
        const l=.219+(L-.438)/n*a,r=.215+(L-.438)/n*(a+1)
        const verts=[pt(l,b,-.042),pt(r,b,-.042),pt(r,b+.902,.109),pt(l,b+.902,.109)]
        kit.surface(verts,[0,2,1,0,3,2],panel)
        strip(place(...at(l,-.04)),place(...at(r,-.04)),b-.024,b,.023,0xaaa9a5,'鋼板')
      }
    }
    for(let k=0;k<n;k++){
      const l=.224+(L-.448)*(k+.5)/n
      for(const delta of [-.081,.081])strut(l+delta,.494,3.325,.044,.203,.086,oak)
    }
    strut(L/2,.079,3.54,L,.456,.183,shadow)
  }
  const A=[27,252],B=[571,252],C=[670,565],D=[27,565]
  for(const [a,b,n]of [
    [A,[222,252],6],[[375,252],B,6],[B,[633,445],6],[[648,498],C,2],
    [C,[279,565],12],[[221,565],D,6],[D,A,10]
  ])screen(a,b,n)
  // 主出入口、東側の共用個室前、南側の出口は柱間を空ける。
  for(const [a,b]of [[[222,252],[375,252]],[[633,445],[648,498]],[[279,565],[221,565]]]){
    strip(rel(a),rel(b),2.54,3.47,.242,charcoal)
  }
  // 竣工写真で見えるグレーの床と木製ルーバーのある個室通路。
  const paving=[[27,252],[571,252],[670,565],[27,565]].map(rel)
  slab(paving,.001,.011,0x94918d)
  for(const [x0,x1,z0,z1]of [[-10.32,-4.62,-5.92,-.77],[5.34,10.27,-5.92,.92]]){
    board((x0+x1)*.5,2.588,(z0+z1)*.5,x1-x0,.073,z1-z0,shadow)
    const count=Math.round((z1-z0)/.104)
    for(let i=0;i<count;i++)board((x0+x1)*.5,2.515,z0+(i+.5)*(z1-z0)/count,x1-x0,.073,.038,oak)
  }
  const pillars=[[222,260],[270,260],[328,260],[375,260],[222,303],[270,303],[328,303],[375,303],[222,519],[270,519]]
  for(const p of pillars){
    const [x,z]=xy(p)
    pipe(point(x,0,z),point(x,3.04,z),.075,oak,'普通',14)
    kit.collide(place(x-.026,z),place(x+.026,z),.151)
  }
  // 四方の平屋根と膜の端部。膜中央の上面は点群に欠測があるため、
  // 竣工写真と縁の測点で確認できた輪郭をつないだ静止断面に留める。
  for(const pts of [
   [[-10.79,-6.35],[10.13,-6.35],[10.4,-5.47],[-10.79,-5.47]],
   [[-10.79,4.57],[13.5,4.57],[13.83,5.615],[-10.79,5.615]],
   [[-10.79,-5.47],[-8.1,-5.47],[-8.1,4.57],[-10.79,4.57]],
   [[7.61,-5.47],[10.4,-5.47],[13.5,4.57],[7.61,4.57]]
  ])slab(pts.map(p=>place(...p)),3.33,3.491,0x454443)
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
    [[188,301],[188,521]],[[111,343],[188,343]],[[111,480],[111,400],[149,400]],[[149,343],[149,400]],
    [[387,301],[387,404],[415,404]],[[386,445],[633,445]],[[449,445],[449,403],[486,403]],
    [[449,349],[486,349]],[[487,345],[487,445]],[[546,363],[546,445]],
    [[290,498],[326,498]],[[309,499],[309,555]],[[380,498],[380,555]],[[449,498],[449,555]],
    [[519,498],[519,555]],[[589,498],[589,555]],[[627,516],[627,555]],[[589,516],[627,516]]
  ])for(let j=1;j<chain.length;j++)wall(chain[j-1],chain[j])
  // 扉と枠を分離。床上間隙と枠の見付を設ける。
  function doors(a,b,count,depth=0){
    const [x,z]=xy(a),[X,Z]=xy(b)
    const l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l,w=l/count
    const p=(d,q=0)=>place(x+u*d-v*q,z+v*d+u*q)
    for(let i=0;i<count;i++){
      const f=i*w
      strip(p(f),p(f+w),2.133,2.548,.117,charcoal)
      strip(p(f+.045),p(f+w-.045),.036,2.114,.056,grey,'普通',true)
      if(depth>0)strip(p(f),p(f,depth),null,2.481,.046,shadow,'普通',true)
      const [a,b]=p(f+w-.154,.051)
      pipe([a,.931,b],[a,1.053,b],.012,0xb0aeaa,'鋼板',8)
    }
    for(let i=0;i<=count;i++)strip(p(i*w-.031),p(i*w+.031),null,2.163,.107,shadow,'普通',true)
    if(depth>0)strip(p(l),p(l,depth),null,2.481,.069,charcoal,'普通',true)
  }
  doors([152,305],[34,305],5,1.46)
  doors([34,518],[152,518],5,1.50)
  doors([71,343],[71,492],6,1.35)
  doors([111,343],[111,400],1)
  doors([149,400],[188,400],1)
  doors([579,305],[422,305],6,1.50)
  doors([449,350],[449,402],1)
  doors([589,498],[311,498],4)
  doors([648,498],[589,498],2)
  // 水平方向に連ねた輪郭から衛生陶器を生成。開口の向きを保つ。
  function pottery(rings,col=0xededec){
    const points=rings.flat(),faces=[],count=rings[0].length
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<count;k++){
      const a=j*count+k,b=j*count+(k+1)%count
      faces.push(a,a+count,b,b,a+count,b+count)
    }
    kit.surface(points,faces,col)
  }
  // 壁掛け小便器。図の列ごとに壁芯の向きと間隔を取る。
  function urinals(a,b,count,offset=.058){
    const [x,z]=xy(a),[X,Z]=xy(b),L=Math.hypot(X-x,Z-z)
    const u=(X-x)/L,v=(Z-z)/L
    const at=(d,y,r)=>point(x+d*u-(r+offset)*v,y,z+d*v+(r+offset)*u)
    for(let j=0;j<count;j++){
      const center=L*(j+.5)/count
      const rings=[]
      for(const [y,w,h,r0]of [[.10,.083,.186,.003],[.181,.143,.374,.001],[.324,.189,.42,0],[.351,.181,.405,.029],[.325,.16,.38,.045],[.21,.091,.277,.096],[.201,.021,.22,.178]]){
        const loop=[]
        for(let i=0;i<16;i++){
          const t=i*Math.PI/8
          loop.push(at(center+Math.cos(t)*w,y,(h+r0)*.5+(h-r0)*.5*Math.sin(t)))
        }
        rings.push(loop)
      }
      pottery(rings)
      const back=[]
      for(const [y,w,r]of [[.248,.113,.174],[.37,.186,.208],[.63,.19,.148],[.964,.19,.166],[1.018,.181,.16],[1.02,.003,.01]]){
        const loop=[]
        for(let i=0;i<18;i++){
          const d=i*Math.PI/9,f=Math.sin(d),l=Math.cos(d)
          loop.push(at(center+w*Math.sign(l)*Math.pow(Math.abs(l),.26),y,r*(.5+.5*Math.sign(f)*Math.pow(Math.abs(f),.39))-(f>0?.047*Math.pow(f,3):0)))
        }
        back.push(loop)
      }
      pottery(back)
      pipe(at(center,.945,.117),at(center,.945,.126),.016,shadow)
      const p=at(center-.173,0,.205),q=at(center+.173,0,.205)
      kit.collide([p[0],p[2]],[q[0],q[2]],.41)
    }
  }
  urinals([487,445],[487,345],5)
  urinals([546,363],[546,445],4)
  urinals([546,445],[546,363],4)
  urinals([587,305],[632,445],7,.434)
  // 洗面カウンターと水栓。図示の向きに合わせて各壁の片側に置く。
  function wash(a,b,n){
    const [x,z]=xy(a),[X,Z]=xy(b)
    const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L
    const p=(d,l)=>place(x+u*d-v*l,z+v*d+u*l)
    const f=(d,l,y)=>{const [a,b]=p(d,l);return [a,y,b]}
    strip(p(0,.079),p(L,.079),.988,2.208,.029,0x8d989b,'鋼板')
    for(let i=0;i<n;i++){
      const d=L*(i+.5)/n,w=L/n
      const h=n===2?.682:.798
      const r=Math.min(w*.385,.19)
      const sink=[]
      for(const [width,y]of [[.071,h-.199],[.16,h-.081],[r,h+.041],[r-.002,h+.052],[r-.017,h+.052],[r-.024,h+.034],[.134,h-.039],[.04,h-.068],[.011,h-.069]]){
        const ring=[]
        for(let k=0;k<20;k++){
          const t=k*Math.PI*.1,x=Math.cos(t),z=Math.sin(t)
          ring.push(f(d+width*Math.sign(x)*Math.abs(x)**.35,.337+width*Math.sign(z)*Math.abs(z)**.35,y))
        }
        sink.push(ring)
      }
      pottery(sink)
      const u=p(d-r,.337),v=p(d+r,.337)
      kit.collide(u,v,.391)
      pipe(f(d,.337,h-.069),f(d,.337,h-.06),.022,0x888785,'鋼板')
      pipe(f(d,.337,h-.182),f(d,.337,h-.377),.021,0xc7c8c8,'鋼板')
      pipe(f(d,.337,h-.377),f(d,.071,h-.377),.021,0xc7c8c8,'鋼板')
      pipe(f(d,.126,h-.032),f(d,.126,h+.214),.014,0xc7c8c8,'鋼板')
      pipe(f(d,.126,h+.214),f(d,.268,h+.214),.015,0xc7c8c8,'鋼板')
      strip(p(d-.211,.129),p(d+.211,.129),h-.065,h,.114,white)
    }
  }
  wash([111,480],[111,402],5)
  wash([146,400],[176,400],2)
  wash([387,402],[387,338],4)
  wash([309,499],[309,555],3)
  const back=xy([188,440])
  board(back[0]-.224,.875,back[1],.35,.065,1.92,0xbbb7b2)
  board(back[0]-.074,1.58,back[1],.03,1.07,2.04,0xa5a9ab,0,'鋼板')
  // 実写にある白い壁タイル。器具の裏側の腰まで。
  for(const [a,b,d] of [[[111,480],[111,400],.065],[[111,400],[187,400],.065],[[487,445],[487,345],.065],[[546,363],[546,445],.065],[[546,445],[546,363],.065],[[587,305],[632,445],.443]]){
    const [x,z]=xy(a),[u,v]=xy(b),l=Math.hypot(u-x,v-z)
    const p=place(x-d*(v-z)/l,z+d*(u-x)/l),q=place(u-d*(v-z)/l,v+d*(u-x)/l)
    strip(p,q,.012,1.13,.009,0xd4d1cb)
  }
  // 木天井に埋め込む小径のダウンライト。小便器列の両側を分ける。
  for(const x of [7.98,9.965])for(const z of [-2.435,-1.27,-.107]){
    pipe(point(x,2.481,z),point(x,2.465,z),.064,shadow,'普通',12)
    pipe(point(x,2.465,z),point(x,2.46,z),.046,0xfff0cf,'発光面',12)
  }
  // 洗面台の対面、既存の鋼板の上端に沿う長い線状灯。鏡の端を越えない。
  board(back[0]-.11,2.174,back[1],.096,.079,2.018,0x867e77)
  board(back[0]-.16,2.16,back[1],.011,.044,1.991,0xfff6e4,0,'発光面')
  const item=kit.end()
  const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  for(const m of item.group.children){
    const shader=m.material.fragmentShader
    if(m.name==='発光面')m.material.fragmentShader=shader.replace(last,`
      float localLamp=(1.-smoothstep(36.,61.,dist));
      result+=localLamp*(.15+power*1.57)*vec3(1.,.898,.765);
      ${last}`)
    if(m.name==='普通')m.material.fragmentShader=shader.replace(last,`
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
