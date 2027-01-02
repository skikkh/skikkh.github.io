import {record,follow} from './ext-l-ink.js'
// 会期の場内外周バス。距離はm、uは長手、vはその直角方向。座標の根拠は第162回の確認台帳。
// 外周歩道と衝突・描画距離を共有。①の2標と柱脚1本、④⑤の標柱と建築は既設を使う。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {sunned,benchRows,benchShade} from './ext-common-p-bench.js'
import {fixedPrint} from './static-memory.js'
import {names,stopPrint,monitor,sideNotices} from './bus-stop-print.js'
const white=0xe5e5e0,grey=0xa5a5a1,iron=0x282930,ink=0x202127,blue=0x205bb0,red=0xbd2934
function local(S,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const at=(u,v,y=0)=>new T.Vector3(x+c*u-s*v,y,z+s*u+c*v)
 function put(fn,u,v,y,w,d,h,col,yaw=0,pitch=0){
  const p=at(u,v)
  fn(p.x,y,p.z,w,h,d,col,-a-yaw,pitch)
 }
 const box=(...args)=>put(S.bar,...args),small=(...args)=>put(S.wire,...args)
 const pipe=(u,v,y,d,h,k)=>put(S.post,u,v,y,d,d,h,k)
 const stop=(u,v,i,j,r)=>S.stop(at(u,v),at(i,j),r)
 function shadow(u,v,w,d,alpha=.48,spread=.28){
  const p=at(u,v)
  S.contact(p.x,p.z,w,d,alpha,-a,.006,spread)
 }
 function belt(u,v,i,j,col=red,divisions=1){
  const len=Math.hypot(i-u,j-v)
  for(let k=0;k<=divisions;k++){
   const t=k/divisions,b=u+t*(i-u),d=v+t*(j-v),id=b.toFixed(2)+','+d.toFixed(2)
   if(!feet.has(id)){
    feet.add(id);pipe(b,d,.016,.332,.032,iron);pipe(b,d,.45,.047,.85,ink)
    pipe(b,d,.876,.085,.126,iron);shadow(b,d,.29,.29,.36)
   }
   if(k)box(b-(i-u)/divisions/2,d-(j-v)/divisions/2,.88,len/divisions-.046,.012,.059,col,Math.atan2(j-v,i-u))
  }
  stop(u,v,i,j,.055)
 }
 const feet=new Set()
 function edge(start,end,v,side,mark=true){
  const n=Math.round(end-start)
  for(let i=0;i<n;i++)box(start+(end-start)*(i+.5)/n,v,.033,(end-start)/n-.009,.161,.067,0xbfbfba)
  if(mark)box((start+end)/2,v+.203*side,.006,end-start,.115,.011,0xe1e2de)
  shadow((start+end)/2,v,end-start,.16,.26,.14)
 }
 return {at,box,pipe,put,small,shadow,stop,belt,edge,a}
}
function poster(S,light,F,n,screen,side,shared){
 const {at,a}=F
 const tex=shared,mat=light.material(screen&&side>0?11:10,tex,[1,1,1])
 mat.side=T.FrontSide
 const geom=new T.PlaneGeometry(screen ? .936:n===2 ? .65:.965,screen?(side>0?1.89:.32):3.037)
 if(screen){
  const uv=geom.attributes.uv
  for(let i=0;i<4;i++)uv.setY(i,side>0 ? .18+.82*uv.getY(i):.18*uv.getY(i))
 }
 const mesh=new T.Mesh(geom,mat)
 mesh.position.copy(at(0,side*(screen ? .149:n===2 ? .34:.247),screen?(side>0?1.315:2.072):1.87))
 mesh.rotation.y=-a+(side<0?Math.PI:0)
 mesh.name=names[n-1]+(screen?'・運行案内':'・標柱')+(side<0?'裏':'表')
 mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
  if(m!==mat||tex.image)return
  const paper=document.createElement('canvas')
  paper.width=screen?600:400;paper.height=1200
  const ctx=record(paper,paper.getContext('2d',{alpha:false}))
  if(screen)monitor(ctx,n)
  else stopPrint(ctx,n)
  tex.image=paper;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
 }
 S.near.add(mesh)
}
function sign(S,light,n,x,z,a,screen=false){
 const F=local(S,x,z,a),{box,small,shadow,stop}=F
 if(screen){
  box(0,0,.027,.34,.27,.054,iron)
  box(0,0,.226,.132,.137,.384,0x515761)
  box(0,0,.356,.226,.196,.094,iron)
  box(0,0,1.314,.962,.29,1.914,0x1757a1)
  for(const s of [-1,1]){
   small(.477*s,0,1.32,.014,.298,1.91,0x29548a)
   small(.393*s,-.149,1.17,.015,.014,1.195,0x133f79)
   small(.442*s,-.158,1.704,.025,.021,.108,grey)
  }
  small(0,-.15,.547,.816,.014,.018,0x193f71)
  shadow(0,0,.45,.29);stop(-.4,0,.4,0,.146)
 }else{
  const w=n===2 ? .684:1.017,d=n===2 ? .67:.485
  box(0,0,.163,w-.05,d-.042,.326,0x545861)
  box(0,0,1.868,w,d,3.089,0xd9dadd)
  for(const s of [-1,1]){
   box(s*(w/2-.011),0,1.868,.026,d+.014,3.089,iron)
   box(0,0,1.868+1.538*s,w+.031,d+.035,.035,iron)
  }
  shadow(0,0,w,d);stop(-w*.4,0,w*.4,0,d/2)
 }
 if(!screen&&n===6){
  const texture=new T.Texture(),mat=follow(light.material(10,texture,[1,1,1]),texture)
  const m=new T.Mesh(new T.PlaneGeometry(.376,1.502),mat)
  m.name='リング西・小口の3掲示'
  m.position.copy(F.at(.514,0,1.802));m.rotation.y=Math.PI/2-a
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(material!==mat||texture.image)return
   const p=document.createElement('canvas')
   p.width=400;p.height=1600;sideNotices(record(p,p.getContext('2d',{alpha:false})))
   texture.image=p;texture.anisotropy=4;fixedPrint(texture);texture.needsUpdate=true
  }
  S.near.add(m)
 }
 const texture=new T.Texture()
 for(const s of [-1,1])poster(S,light,F,n,screen,s,texture)
}
// 膜と縁の断面を連続させる。裏面の天井を別の材で閉じる。
function skin(S,light,shade,label){
 const xyz=[],tri=[]
 function quad(a,b,c,d){
  const i=xyz.length/3
  for(const p of [a,b,c,d])xyz.push(p.x,p.y,p.z)
  tri.push(i,i+1,i+2,i,i+2,i+3)
 }
 function add(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(tri);g.computeVertexNormals()
  const mesh=new T.Mesh(g,light.material(10,null,shade))
  mesh.name=label;S.plot.add(mesh)
 }
 return {quad,add}
}
function guidance(S,F,u0,u1,v,rows,warning=false){
 const count=Math.round((u1-u0)/.3),length=(u1-u0)/count
 F.box((u1+u0)/2,v,.009,u1-u0+.064,.3*rows+.064,.014,0x353339)
 for(let i=0;i<count;i++){
  const u=u0+(i+.5)*length
  for(let j=0;j<rows;j++){
   const b=v+.3*(j-(rows-1)/2)
   F.box(u,b,.019,length-.006,.298,.009,0xeab139)
   if(warning){
    for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++)F.small(u+k*length/5,b+.057*l,.025,.022,.022,.005,0xffc84c)
   }else for(let l=-1.5;l<=1.5;l++)F.small(u,b+.067*l,.025,length-.047,.024,.005,0xffc84c)
  }
 }
}
// 製作会社の発表は3台×19列。大和ハウスの写真12・13で読める一場面。
// 透明な六角ケースの表、外枠、奥の支持具と発光文字を分ける。
function hydrogen(S,light,F,profile){
 const {at,small}=F
 const text=[...'水素発電の電気が会場に送電されています']
 const pos=[],uv=[],indices=[],glass=new T.Texture()
 const g=new T.BufferGeometry()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,letters:wrap(glass)},
  vertexShader:vert,side:T.DoubleSide,transparent:true,depthWrite:false,
  fragmentShader:varying+air+`
   uniform sampler2D letters;
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float facing=abs(dot(n,normalize(cameraPosition-P)));
    float on=max(night,smoothstep(.022,.792,after));
    float line=texture2D(letters,U).r;
    vec3 tint=mix(vec3(.19,.24,.31),vec3(.015,.76,.81),on);
    vec3 glyph=mix(vec3(.07,.75,1.15),vec3(1.65,2.15,2.26),on);
    vec3 hue=mix(tint,glyph,line);
    float opacity=mix(.17+.24*on+.34*pow(1.-facing,3.),1.,line);
    gl_FragColor=vec4(haze(hue,P),opacity);
   }`})
 mat.forceSinglePass=true;follow(mat,glass)
 const frame=batch(S.near,incandescent(light,[.058,.879,.93],.89,.41))
 for(let i=0;i<19;i++){
  const u=2.047-.9*i,h=profile(u)[3]
  small(u,.921,h-.074,.058,1.81,.076,iron)
  for(let k=0;k<3;k++){
   const v=.919+(k-1)*.531,cell=k===1?i:19+(i+(k===0?1:0))%2
   const n=pos.length/3
   const pin=j=>at(u+.284*Math.cos(j*Math.PI/3),v+.284*Math.sin(j*Math.PI/3),h-.191)
   for(let j=0;j<6;j++){
    const a=pin(j),b=pin(j+1)
    pos.push(a.x,a.y,a.z)
    uv.push((cell%7+.5-.284*Math.sin(j*Math.PI/3)/.6)/7,
     1-(Math.floor(cell/7)+.5-.284*Math.cos(j*Math.PI/3)/.6)/3)
    frame.bar(a,b,.008,0x74eafb,.009)
    const c=a.clone().setY(h-.126),d=b.clone().setY(h-.126)
    S.wire.bar(c,d,.011,grey)
    if(j%2===0)S.wire.bar(a,c,.009,grey)
   }
   for(let j=1;j<5;j++)indices.push(n,n+j,n+j+1)
   small(u,v,h-.128,.108,.091,.046,iron)
   for(const t of [-1,1]){
    small(u+.061*t,v,h-.138,.024,.027,.023,grey)
    S.wire.bar(at(u+.24*t,v,h-.109),at(u+.408*t,v+.246,h-.109),.024,iron)
    S.wire.bar(at(u+.24*t,v,h-.109),at(u+.408*t,v-.246,h-.109),.024,iron)
   }
  }
 }
 frame.add().name='西ゲート北・六角ケースの縁'
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const mesh=new T.Mesh(g,mat)
 mesh.name='西ゲート北・水素発電の案内57台'
 mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
  if(m!==mat||glass.image)return
  const paper=document.createElement('canvas'),w=192
  paper.width=w*7;paper.height=w*3
  const c=record(paper,paper.getContext('2d',{alpha:false}))
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
  for(const [i,lines] of [...text.map(t=>[t]),['Hydrogen power','has arrived!'],['水素の電気が','やってきた！']].entries()){
   c.font='bold '+(i<19?99:i===19?16:18)+'px "Hiragino Sans",sans-serif'
   lines.forEach((t,j)=>c.fillText(t,(i%7+.5)*w,(Math.floor(i/7)+.5)*w+(i<19?3:j*21-10),127))
  }
  glass.image=paper;glass.anisotropy=4;fixedPrint(glass);glass.needsUpdate=true
 }
 S.near.add(mesh)
}
// OPPU。06OC95771Bと大和ハウス写真01、04、07、10。左右非対称の片持ち。
function north(S,light){
 const F=local(S,-600.133,-501.829,.588),{at,box,small,pipe,shadow,stop,belt}=F
 const shell=skin(S,light,[.92,.929,.966],'西ゲート北・骨組膜')
 const lower=skin(S,light,[.107,.12,.14],'西ゲート北・天井裏')
 const edge=skin(S,light,[.91,.422,.196],'西ゲート北・橙の縁')
 const lamps=batch(S.plot,incandescent(light,[1,.62,.286],1.86,.78))
 // u、中心線、半幅、下面、頂部。測定格子10cm×15cmを滑らかにつなぐ。
 const keys=[[-15.73,.91,.025,2.14,2.26],[-15.49,.91,.76,2.18,2.7],[-14.8,.91,1.209,2.225,3.03],
  [-13,.91,1.264,2.29,3.51],[-11.2,.91,1.27,2.43,3.69],[-9.4,.91,1.267,2.62,3.86],
  [-7.6,.91,1.262,2.67,4],[-5.8,.91,1.26,2.63,4.13],[-4,.91,1.26,2.61,4.25],
  [-2.2,.91,1.264,2.69,4.38],[-.4,.91,1.26,2.85,4.43],[1.4,.91,1.27,2.99,4.28],
  [2.3,.91,1.154,3.047,3.94],[2.77,.91,.71,3.08,3.56],[2.94,.91,.025,3.1,3.22]]
 function profile(u){
  let i=1
  while(i<keys.length-1&&keys[i][0]<u)i++
  const a=keys[i-1],b=keys[i],t=T.MathUtils.clamp((u-a[0])/(b[0]-a[0]),0,1)
  return a.map((k,j)=>k+(b[j]-k)*t)
 }
 function curve(u,i){
  const [,v,r,y,h]=profile(u),t=(i/12-.5)*Math.PI
  return at(u,v+r*Math.sin(t),y+.092+(h-y-.092)*Math.cos(t)**.84)
 }
 for(let k=1;k<keys.length;k++){
  const l=keys[k-1][0],r=keys[k][0],n=Math.ceil((r-l)/.91)
  for(let j=0;j<n;j++){
   const a=l+(r-l)*j/n,b=l+(r-l)*(j+1)/n
   for(let i=0;i<12;i++)shell.quad(curve(a,i),curve(a,i+1),curve(b,i+1),curve(b,i))
   const bottom=(u,i)=>{const p=curve(u,i);p.y-=.093;return p}
   for(const i of [0,12]){
    edge.quad(bottom(a,i),bottom(b,i),curve(b,i),curve(a,i))
    lamps.bar(bottom(a,i),bottom(b,i),.021,0xffab61,.026)
   }
   lower.quad(bottom(a,0),bottom(b,0),bottom(b,12),bottom(a,12))
  }
 }
 for(const u of [-15.73,2.94])for(let i=0;i<12;i++){
  const p=curve(u,i),q=curve(u,i+1),b=profile(u)[3]
  shell.quad(p,q,q.clone().setY(b),p.clone().setY(b))
 }
 shell.add();lower.add();edge.add()
 for(let i=-8;i<=1;i++){
  const u=1.8*i,h=profile(u)[3]
  if(i===0){
   // avenue-fittingsの下部支柱の直上だけ。
   pipe(u,0,(h+2.282)/2,.222,h-2.282,iron)
  }else{
   pipe(u,0,h/2,.222,h,iron);pipe(u,0,.037,.279,.074,ink)
   box(u,0,.019,.307,.308,.038,iron);shadow(u,0,.3,.31);stop(u,0,u,0,.136)
  }
  pipe(u,0,h-.111,.233,.138,ink)
  small(u,.92,h-.038,.083,2.086,.093,iron)
  lamps.bar(at(u,.14,h-.154),at(u,.236,h-.179),.065,0xffdeae)
 }
 hydrogen(S,light,F,profile)
 lamps.add()
 // 01、03の膜の縦継ぎを、点群の長手断面に沿わせる。
 for(let i=-8;i<=1;i++){
  const u=1.8*i
  for(let j=0;j<12;j++){
   const p=curve(u,j),q=curve(u,j+1)
   S.wire.bar(p,q,.016,0xe1e2e8)
  }
 }
 // 脇道へ続く列は、会場の共通の型Kの長椅子を2台ずつ突き合わせた3組。西側の食事の建物の壁ぎわに並ぶ（320-3、320-4の脚の足元から）。
 const rows=[]
 for(const v of [7.20,12.51,17.27]){
  for(const k of [-.92,.92]){
   const p=at(-2.55,v+k),t=F.a+Math.PI/2
   rows.push([p.x,p.z,t,'K',sunned,0])
   benchShade((x,z,w,d,o,r,y,q)=>S.contact(x,z,w,d,o,r,y+.006,q),p.x,p.z,t)
  }
  stop(-2.55,v-1.63,-2.55,v+1.63,.234)
 }
 benchRows(S.plot,light,rows,{auto:true,open:true,name:'西ゲート北の停留所・木の長椅子'})
 // 柱の列の外に並ぶ柵。01、02の短辺と機器置場の手前。
 for(const [l,r,v] of [[-15.58,-3.06,2.818],[3.91,7.34,-.28]]){
  const count=Math.ceil((r-l)/2)
  for(let j=0;j<=count;j++)pipe(l+j*(r-l)/count,v,.586,.045,1.172,iron)
  for(const h of [.069,.582,1.123])small((l+r)/2,v,h,r-l,.024,.02,iron)
  const n=Math.ceil((r-l)/.084)
  for(let j=0;j<n;j++)small(l+(j+.5)*(r-l)/n,v,.594,.008,.009,1.068,iron)
  stop(l,v,r,v,.039)
 }
 // 北の乗降枠と破線は yumeshima-road.js の転回場に同じ高さで組み込む。
 shadow(-6.39,.92,18.2,2.41,.38,.77)
 F.edge(-16.55,3.92,-.93,-1,false)
 guidance(S,F,-15.51,2.87,-.535,2,true)
 for(const u of [-1.8,0,1.8])belt(u,.132,u+1.8,.132,red)
 belt(-14.42,.2,-5.42,.2,blue,5)
 belt(-13.6,1.196,-4.7,1.196,red,5)
 belt(-3.09,1.17,-3.09,3.08,blue)
}
function south(S,light){
 sign(S,light,2,-410.43,-141.59,.31)
 const F=local(S,-420,-110,2.10),{box,pipe,small,at,shadow,stop,belt}=F
 const roof=skin(S,light,[.941,.932,.895],'西ゲート南・白膜')
 const pt=(u,v,t=0)=>at(u,v,2.342-.176*v+t)
 for(let i=0;i<=6;i++){
  const u=-7.97+2.50*i
  pipe(u,.165,1.109,.118,2.218,white)
  pipe(u,.165,.029,.186,.058,grey)
  pipe(u,.165,2.164,.18,.108,white)
  small(u,.165,.018,.211,.219,.036,grey)
  stop(u,.165,u,.165,.084);shadow(u,.165,.243,.243)
  S.post.bar(pt(u,.28,-.115),pt(u,-2.19,-.115),.096,white)
  S.post.bar(at(u,.165,2.056),pt(u,-.206,-.146),.046,white)
  if(i===6)continue
  for(let j=0;j<6;j++){
   const k=u+j*2.5/6,l=k+2.5/6,h=-.042*Math.sin(j*Math.PI/6),g=-.042*Math.sin((j+1)*Math.PI/6)
   roof.quad(pt(k,-2.206,h),pt(k,.32,h),pt(l,.32,g),pt(l,-2.206,g))
   for(const v of [-2.186,.306]){
    small(k+.181,v,2.265-.176*v,.026,.067,.108,white)
    small(k+.181,v+.034,2.253-.176*v,.021,.012,.023,grey)
   }
  }
  for(const v of [.29,-2.171])S.post.bar(pt(u,v,-.101),pt(u+2.5,v,-.101),.09,white)
 }
 roof.add();shadow(-.46,-.95,15.08,2.46,.33,.47)
 F.edge(-8.27,7.3,.435,1)
 belt(-7.17,-.31,-4.72,-.31,red)
 belt(-4.72,-.31,-2.27,-.31,blue)
 belt(-2.27,-.31,.18,-.31,red)
 belt(2.08,-.31,6.67,-.31,blue,2)
 belt(-7.17,-1.54,-2.27,-1.54,blue,2)
 belt(-2.27,-1.54,2.08,-1.54,red,2)
 box(-7.07,.141,.49,.562,.436,.98,0xd3cfc1);stop(-7.21,.14,-6.9,.14,.225)
 sign(S,light,2,-417.419,-109.073,1.102,true)
}
// ③はレイガーデンの軒下。57-0の屋根の上に別棟を重ねない。
function ringEast(S,light){
 const F=local(S,271.49,268.92,-.414),{box,pipe,small,at,belt,shadow,stop}=F
 const lamps=batch(S.plot,incandescent(light,[1,.775,.51],1.74,.49))
 for(const u of [-.67,12.44]){
  pipe(u,-.15,2.191,.474,4.382,0xd5d3cc)
  pipe(u,-.15,.06,.51,.12,0xbebdb6)
  shadow(u,-.15,.574,.574);stop(u,-.15,u,-.15,.244)
 }
 for(const v of [-2.56,-.15,2.45]){
  box(3.49,v,4.49,21.28,.163,.38,white)
  for(const y of [4.298,4.684])box(3.49,v,y,21.28,.274,.037,white)
 }
 for(let k=0;k<=13;k++){
  const u=-7.22+1.638*k
  box(u,.014,4.658,.062,5.234,.351,white)
  for(const y of [4.484,4.822])box(u,.014,y,.152,5.234,.029,white)
  if(k===13)break
  for(let j=0;j<10;j++)small(u+.082+.1638*j,.014,4.91,.076,5.26,.075,0x8c8b85)
  if(!(k%2))continue
  for(const v of [-1.31,1.08]){
   pipe(u+.48,v,4.551,.145,.553,ink)
   F.put(lamps,u+.48,v,4.27,.117,.117,.022,0xffe6be)
  }
 }
 lamps.add()
 box(3.47,.014,4.989,21.42,5.283,.105,0xb5b5b2)
 box(3.47,2.645,4.833,21.42,.066,.405,iron)
 shadow(3.47,-.32,21.25,4.45,.29,.53)
 belt(-5.51,-1.957,3.24,-1.957,blue,4)
 belt(3.24,-1.957,8.56,-1.957,red,3)
 belt(8.56,-1.957,8.56,-1.19,blue)
 belt(-4.48,-.786,2.48,-.786,red,3)
 belt(2.48,-.786,6.42,-.786,blue,2)
 belt(2.48,-.786,2.48,.497,red)
 belt(-3.82,.455,1.32,.455,blue,3)
 belt(2.79,.561,6.39,.561,red,2)
 sign(S,light,3,271.93,268.99,2.728,true)
}
// ④木製の波形上屋と⑤Shellverはsurveyed-utilities。入口の仕切りと乗車端を加える。
function eastSouth(S,light){
 const F=local(S,481.875,52.378,-.327)
 // 149-0/4。手前の青・赤と奥の折返し。④の標柱と照明柱を避ける。
 F.belt(-3.66,1.122,1.705,1.122,blue,3)
 F.belt(1.705,1.122,5.83,1.122,red,2)
 F.belt(-3.66,1.122,-3.66,2.375,red)
 F.belt(-3.66,2.375,1.705,2.375,red,3)
 F.belt(1.705,2.375,5.83,2.375,blue,2)
 F.belt(5.83,2.375,5.83,3.62,red)
 F.belt(5.83,3.62,.68,3.62,blue,3)
 sign(S,light,4,489.45,52.397,-.006,true)
 const P=local(S,481.875,52.378,-.154)
 // ④ DSC06965 / 20250531_10。ドーム前で曲がる点字を横切らず、乗車列の端で折り返す。
 P.belt(10.77,6.497,13.54,6.41,blue,2)
 P.belt(13.54,6.41,18.52,6.24,red,3)
 P.edge(7.63,33.42,11.615,1)
 // 停車側と白線の間の細い金属手すり。すべての柱間を閉じない。
 for(const [l,r] of [[9.7,13.7],[18.31,22.14],[27.2,30.97]]){
  for(const u of [l,r]){
   P.pipe(u,11.38,.51,.042,1.02,grey)
   P.pipe(u,11.38,.031,.113,.062,iron)
  }
  P.box((l+r)/2,11.38,1.009,r-l,.043,.043,grey)
  P.stop(l,11.38,r,11.38,.038)
 }
}
function eastNorth(S,light){
 const F=local(S,467.789,-239.886,.24825)
 F.belt(-5.35,1.43,-2.556,4.292,blue,2)
 F.belt(-7.31,3.303,-4.524,6.121,red,2)
 F.belt(-6.93,3.303,-10.51,3.303,blue,2)
 F.belt(-10.51,3.303,-14.72,3.303,red,2)
 F.belt(-13.05,1.93,-8.842,1.93,blue,2)
 // 161-0、20250531_11、DSC07530。路面は既存の地表。
 sign(S,light,5,462.529,-235.727,1.10,true)
}
// ⑥ 石のパーゴラに面した細い膜。石の吊り材、隣の植栽を含めない。
function ringWest(S,light){
 const F=local(S,-259,-307,.588),{box,small,at,shadow,belt,stop}=F
 const lamps=batch(S.plot,incandescent(light,[1,.617,.313],1.9,.7))
 const cloth=skin(S,light,[.845,.858,.867],'リング西・日よけ膜')
 for(let j=0;j<9;j++){
  const v=-15.615+1.815*j
  box(10.68,v,1.387,.125,.129,2.774,white)
  box(10.68,v,.092,.148,.151,.184,0x999a95)
  box(10.68,v,.02,.232,.235,.04,grey)
  box(9.855,v,2.82,2.077,.13,.18,white)
  stop(10.68,v,10.68,v,.092);shadow(10.68,v,.305,.302)
  for(const s of [-1,1]){
   small(10.62,v+.069*s,2.789,.424,.012,.224,0xd7d6d2)
   for(const u of [10.48,10.67,10.76])for(const y of [2.732,2.843])
    small(u,v+.08*s,y,.021,.011,.021,grey)
  }
  if(j%2===1){
   box(10.44,v,2.689,.169,.155,.088,iron)
   F.put(lamps,10.44,v,2.639,.134,.123,.02,0xffdcc0)
  }
  if(j===8)break
  const corner=(u,i)=>at(u,v+1.815*i/8,2.924-.124*Math.sin(i*Math.PI/8))
  for(let i=0;i<8;i++)cloth.quad(corner(8.85,i),corner(8.85,i+1),corner(10.824,i+1),corner(10.824,i))
 }
 lamps.add();cloth.add()
 shadow(9.861,-8.32,1.965,14.53,.292,.46)
 box(8.57,-8.32,.006,.127,15.19,.012,white)
 for(const u of [8.16,8.32])box(u,-8.32,.005,.064,15.19,.009,0xb3b5b2)
 belt(10.683,-13.31,10.683,-8.01,red,3)
 belt(10.683,-8.01,10.683,-5.73,blue)
 belt(11.985,-12.036,11.985,-8.22,blue,2)
 belt(11.985,-8.22,11.985,-4.61,red,2)
 sign(S,light,6,-240.472,-313.132,.674)
 sign(S,light,6,-240.741,-300.465,.954,true)
}
export function busStops(section,light){
 const build=[north,south,ringEast,eastSouth,eastNorth,ringWest]
 for(const [i,make] of build.entries())section('バス停・'+names[i],S=>make(S,light))
}
