// P26 ブラジル館。52-0のガラス25面。左右の箱は既存のまま。
import {air,vert,varying} from './light.js'
import * as T from './lib/three.module.min.js'
import {wallKit,facade,panel} from './glazing.js'
const pose=[109.868526,84.299022,-.29804293,.95455247]
const edges=[-9.8921,-7.2562,-4.3376,-1.3169,1.7017,4.6203,7.2567]
const alloy=0xd3dcda,white=0xe6e1da,seal=0x38474b
function brazil(light){
  const {metal,glass,finish,pieces}=wallKit(light,'066',...pose)
  // 外側は点支持のガラス、背後に斜材。方立・各固定頭は透明面と分離する。
  const brace=pieces(10,new T.CylinderGeometry(.5,.5,1,7,1,true))
  const head=pieces(10,new T.CylinderGeometry(.5,.5,1,10))
  // 正面で輪郭が見える二台の胴と縁だけを16分割し、点支持のボルトと柵は10分割。
  const rim=pieces(10,new T.CylinderGeometry(.5,.5,1,16))
  const skin=pieces(0)
  const front=0x465761
  const rows=[.1233,1.846,3.5772,4.88,6.129]
  const rod=(a,b,y,t,d)=>{
    const p=new T.Vector3(a,y,d),q=new T.Vector3(b,t,d)
    brace.bar(p,q,.021,alloy)
    // 下段の交差材は端に一段太い継手を持ち、方立へ返す。
    for(const [u,v]of [[p,q],[q,p]]){
      brace.bar(u,u.clone().lerp(v,.037),.038,alloy)
      metal(u.x,u.y,d,.086,.072,.11,alloy)
    }
  }
  for(let i=0;i<6;i++){
    const a=edges[i],b=edges[i+1],x=(a+b)/2,w=b-a
    const door=i===1||i===4
    // 点支持ガラス。色の境目と支持材、背面の斜材を別の奥行きにする。
    for(let j=door?2:0;j<4;j++){
      const y=rows[j],h=rows[j+1]-y
      glass(x,y+h/2,-.345,w,h,.024,front)
      skin(x,y+h/2,-.052,w-.013,h-.011,.015,0xadc4ca)
      metal(x,y,-.317,w,.016,.034,seal)
    }
    if(!door){
      metal(x,.0487,-.172,w,.1494,.37,alloy)
      rod(a+.034,b-.034,.16,3.54,-.134)
      rod(a+.034,b-.034,3.54,.16,-.171)
    }else{
      // 角枠の奥に左右二枚の框。写真で閉扉を確認できる状態のみ。
      const clear=w-.582,l=a+.291,r=b-.291,h=3.075
      for(const dir of [-1,1]){
        metal(x+dir*(w-.291)/2,1.58,-.065,.291,3.212,.243,white)
        const u=x+dir*clear/4,v=clear/2
        glass(u,h/2+.056,-.185,v-.135,h-.128,.024,0x36424b)
        skin(u,h/2+.056,-.061,v-.14,h-.136,.019,0x91b2bc)
        for(const s of [-1,1])metal(u+s*(v/2-.077),h/2+.056,-.045,.012,h-.134,.029,seal)
        for(const y of [.132,3.054])metal(u,y,-.044,v-.142,.013,.028,seal)
        for(const s of [-1,1])metal(u+s*(v-.071)/2,h/2+.056,-.069,.071,h,.137,white)
        for(const y of [.09,3.097])metal(u,y,-.069,v-.142,.068,.137,white)
        metal(x+dir*.01,h/2+.056,.002,.017,h,.008,seal)
      }
      metal(x,.015,-.076,clear,.082,.224,alloy)
      metal(x,3.1585,-.071,r-l,.055,.202,seal)
      metal(x,3.3816,-.148,w,.3912,.416,white)
    }
    rod(a+w*.62,b-.034,4.889,3.61,-.134)
    rod(a+.034,a+w*.38,3.61,4.889,-.171)
    metal(x,4.88,-.166,w,.027,.234,alloy)
    metal(x,3.5772,-.208,w,.082,.255,alloy)
    metal(x,6.095,-.176,w,.068,.356,alloy)
  }
  for(let i=0;i<edges.length;i++){
    const end=i===0||i===6
    const x=edges[i]+(end?(i===0 ? .033 : -.033):0)
    metal(x,3.052,-.218,.076,6.156,.24,alloy)
    metal(x,3.126,-.066,.021,6.006,.067,seal)
    if(end)metal(x,3.05,-.168,.058,6.154,.343,alloy)
    if(!end)for(const y of rows){
      const k=y===rows.at(-1)?y-.065:y
      metal(x,k,-.075,.058,.156,.141,alloy)
      for(const s of [-1,1])for(const t of [-1,1]){
        metal(x+s*.072,k+t*.063,-.021,.133,.027,.049,alloy)
        head(x+s*.123,k+t*.063,.006,.057,.036,.057,white,0,Math.PI/2)
        head(x+s*.123,k+t*.063,.029,.026,.014,.026,alloy,0,Math.PI/2)
      }
    }
  }
  // PLATEAUで上下六字の色と断面が残る。背面まで貫通し、正面からBRASIL。
  const dark=0x20242b,tyre=0x171c21,base=0x45414b
  const u=-1.36,v=11.86
  const line=(y,w,h,ink,x=0)=>metal(u+x,y,v,w,h,.762,ink)
  const colors=[0xaf84ec,0xff8314,0xe6268a,0x007fce,0x179146,0xda2537]
  const lit=pieces(11)
  metal(u,.019,v,.781,.044,.786,base)
  lit(u,.088,v,.779,.098,.784,0xffe6ab)
  // 左右の縦材、上下の横材。協会外観5、NUSSLI施工写真2の開口を使用。
  for(let i=0;i<6;i++){
    const y=.137+.596*i,c=colors[i]
    if(i!==4&&i!==3)line(y+.033,.755,.066,c)
    if(i!==0)line(y+.563,.755,.066,c)
    if(i===0)line(y+.331,.073,.53,c,-.341)
    if(i===1)line(y+.298,.073,.464,c)
    if(i===2){
      line(y+.298,.755,.064,c)
      line(y+.430,.073,.20,c,-.341)
      line(y+.166,.073,.20,c,.341)
    }
    if(i===3||i===5){
      // 青いAは下端を開放し、桃色のSの天端まで両脚を伸ばす。
      for(const x of [-.341,.341])line(y+(i===3?.265:.298),.073,i===3?.530:.464,c,x)
      line(y+.298,.609,.064,c)
    }
    if(i===4){
      line(y+.265,.073,.53,c,-.341)
      line(y+.298,.682,.064,c,.0365)
      line(y+.430,.073,.20,c,.341)
      metal(u+.028,y+.138,v,.699,.063,.758,c,0,0,-.35)
    }
  }
  // 下三段の柱芯と高さ0.75〜0.9mに残る横帯が一致するもの。途中の欠測は橋渡ししない。
  const paths=[
    [[-3.15,1.68],[-1.17,1.59],[0.85,1.67],[2.86,1.72],[4.81,2.25],[5.47,3.96],[5.67,5.6],[5.69,6.86],[5.41,8.84],[3.83,8.94],[2.15,9.03],[0.28,9.1],[-1.74,9.01],[-3.44,9.0]],
    [[3.35,2.93],[1.34,2.89],[-0.77,2.85],[-2.7,2.71],[-4.22,2.56],[-4.87,3.82],[-4.71,5.39],[-4.69,7.42],[-4.67,9.05],[-4.57,10.65],[-2.55,10.43],[-0.44,10.5],[1.59,10.55],[3.7,10.58],[3.7,9.95],[3.83,8.94]],
    [[-3.59,3.83],[-1.69,3.86],[-0.69,3.96]],
    [[0.33,3.99],[2.15,4.1],[3.93,4.11],[5.47,3.96]],
    [[-4.71,5.39],[-2.67,5.11],[-0.6,5.11]],
    [[2.1,5.27],[4.08,5.2]],
    [[-3.43,6.35],[-1.69,6.34],[0.1,6.32],[2.06,6.44],[3.87,6.54],[5.69,6.86]],
    [[-4.69,7.42],[-2.63,7.71],[-0.6,7.65]],
    [[1.71,7.72],[3.22,7.8]]
  ]
  const visited=new Set()
  for(const path of paths)for(let i=0;i<path.length;i++){
    const [x,z]=path[i],key=x+','+z
    if(!visited.has(key)){
      visited.add(key)
      head(x,.017,z,.34,.043,.34,dark)
      brace(x,.44,z,.046,.808,.046,tyre)
      head(x,.848,z,.076,.112,.076,dark)
    }
    if(i){
      const [a,b]=path[i-1],dx=x-a,dz=z-b
      metal((a+x)/2,.829,(b+z)/2,Math.hypot(dx,dz)-.055,.055,.009,tyre,-Math.atan2(dz,dx))
    }
  }
  // 公式11-4の黒い送風機。ホイールの上に台座と筒、前後は格子の奥が暗い。
  for(const [x,z,a]of [[-7.95, 2.35, 0.88], [9.03, 3.83, -1.29]]){
    const c=Math.cos(a),s=Math.sin(a)
    const round=(q,y,r,diam,len,t,pitch=0)=>(diam>.50?rim:head)(x+c*q+s*r,y,z+c*r-s*q,diam,len,diam,t,a,pitch)
    for(const q of [-.224,.224])for(const r of [-.214,.214]){
      round(q,.065,r,.139,.053,tyre,Math.PI/2)
      round(q,.138,r,.052,.082,base)
    }
    metal(x,.216,z,.617,.102,.621,tyre,a)
    metal(x,.627,z,.545,.718,.547,dark,a)
    metal(x,1.013,z,.554,.056,.559,tyre,a)
    // 11-4、11-0の右側だけ。黒い台の側面の白い短冊は本文が読めない。
    if(x>0){
      metal(x+.276*s,.68,z+.276*c,.147,.194,.009,0xe5e7e9,a)
    }
    round(0,1.10,0,.176,.142,dark)
    for(const q of [-.315,.315])metal(x+c*q,1.371,z-s*q,.037,.497,.129,base,a)
    metal(x,1.195,z,.664,.067,.133,base,a)
    round(0,1.59,0,.602,.786,dark,Math.PI/2)
    for(const side of [-1,1]){
      round(0,1.59,side*.395,.627,.053,tyre,Math.PI/2)
      // 輪の中は暗く、軸受が中央だけに見える。格子の本数・回転数は読み取れない。
      round(0,1.59,side*.424,.552,.016,0x272d33,Math.PI/2)
      round(0,1.59,side*.433,.506,.012,0x11161b,Math.PI/2)
      round(0,1.59,side*.446,.165,.037,base,Math.PI/2)
    }
  }
  const root=finish()
  // 内側の24枚のガラス限定。NUSSLIの点灯写真3の赤みを帯びた光が透ける時点。
  // 上段と下段の間に見える暗い帯を残す。投影映像や未測定の周期は作らない。
  const back=root.children[1].material,finishLine='if(any(isnan(result))'
  back.fragmentShader=back.fragmentShader.replace(finishLine,`
    {
     vec2 rel=P.xz-vec2(109.868526,84.299022);
     float u=dot(rel,vec2(.95455247,.29804293));
     float edge=min(u+9.892,7.257-u);
     float mainPane=smoothstep(.0,.24,edge)*smoothstep(.12,.67,P.y);
     float column=min(abs(u+5.7969),abs(u-3.161));
     float door=(1.-smoothstep(.98,1.28,column))*(1.-smoothstep(3.07,3.24,P.y));
     float low=1.-smoothstep(2.49,3.96,P.y);
     float high=smoothstep(3.64,4.59,P.y)*(1.-smoothstep(5.33,6.23,P.y));
     float level=max(night,after);
     vec3 incident=vec3(.589,.784,1.035)*(.91+.082*smoothstep(.0,5.27,P.y));
     result=mix(result,incident,.937*(1.-level)*(1.-.87*door));
     result+=level*mix(vec3(1.05,.210,.266),vec3(.272,.239,.324),door)
                 *(.225+.775*mainPane)*(.064+.77*low+.59*high);
    }
  `+finishLine)
  const outer=root.children.at(-2).material
  outer.transparent=true
  outer.depthWrite=false
  outer.side=T.FrontSide
  outer.blending=T.CustomBlending
  outer.blendSrc=T.ConstantAlphaFactor
  outer.blendDst=T.OneMinusConstantAlphaFactor
  outer.blendAlpha=.172
  return root
}
const bay=facade('3-52-0',brazil,panel(...pose,-9.9,7.26,-.03,6.14,25))

// 斜めの庇に付く既設の「ブラジル」。外壁全体の露出に影響させず、同じ168面を一度だけ使う。
export function install(meshes,light){
  bay(meshes,light)
  const mesh=meshes.find(m=>m.userData.label==='3-52-0')
  if(!mesh||!mesh.children.some(m=>m.name==='外装066')||mesh.children.some(m=>m.name==='P26 庇の館名'))return
  const geo=mesh.geometry,I=geo.index.array,p=geo.attributes.position
  // score.js で同じ区画の階段が先に抜かれる。元の番号ではなく位置と有効な面数で照合。
  const letter=new Uint8Array(p.count),ids=[],pts=[]
  for(let j=0;j<p.count;j++){
    const y=p.getY(j)
    if(y<6.88||y>7.37)continue
    const x=p.getX(j)-pose[0],z=p.getZ(j)-pose[1]
    const u=pose[3]*x-pose[2]*z,d=pose[2]*x+pose[3]*z
    if(u>4.39&&u<7.13&&d>.86&&d<1.39)letter[j]=1
  }
  for(let i=0;i<I.length;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2]
    if(a===b||b===c||c===a||!letter[a]||!letter[b]||!letter[c])continue
    ids.push(i)
    for(const j of [a,b,c])pts.push(p.getX(j),p.getY(j),p.getZ(j))
  }
  if(ids.length!==168)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.computeVertexNormals()
  const text=light.material(11,null,[1.,.74,.412])
  const mark='if(any(isnan(result))'
  text.fragmentShader=text.fragmentShader.replace(mark,
    'result+=max(night,after)*vec3(1.796,1.163,.54);'+mark)
  const m=new T.Mesh(g,text)
  m.name='P26 庇の館名'
  for(const i of ids)I[i+2]=I[i+1]=I[i]
  geo.index.needsUpdate=true
  mesh.add(m)
  whiteBay(mesh,light)
}

// 11-4。袖壁と庇の13面は原頂点を再使用。開口は閉扉の状態とし、白い幕はガラスの奥へ。
function whiteBay(mesh,light){
 const g=mesh.geometry,I=g.index.array,p=g.attributes.position
 const X=pose[0],Z=pose[1],s=pose[2],c=pose[3]
 const flags=new Uint8Array(p.count),remove=[],pos=[],uv=[],idx=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)-X,z=p.getZ(i)-Z,y=p.getY(i),u=x*c-z*s,d=x*s+z*c
  if(u< -10.824||u>8.251||d<-.008||d>2.534||y<-.034||y>8.374)continue
  if(Math.abs(u+9.892+.3911*d)<.009)flags[i]|=1
  if(Math.abs(u-7.257-.3903*d)<.009)flags[i]|=2
  if((Math.abs(y-6.129)<.007&&Math.abs(d)<.007)||(Math.abs(y-8.364)<.012&&d>2.34))flags[i]|=4
 }
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],j=I[i+2]
  if(a===b||a===j||b===j||!(flags[a]&flags[b]&flags[j]))continue
  remove.push(i)
  for(const k of [a,b,j]){
   idx.push(pos.length/3);pos.push(p.getX(k),p.getY(k),p.getZ(k));uv.push(0,0)
  }
 }
 if(remove.length!==13)return
 for(const x of [-5.7969,3.161])for(const dir of [-1,1]){
  const start=pos.length/3
  for(let j=0;j<=18;j++){
   const v=j/18,depth=-.133+Math.cos(j*2.698+.473)*.023
   for(const h of [0,1]){
    const u=x+dir*(.081+1.008*v+(1-h)*(.047+.096*(dir>0?1:0))*(1-v))
    const d=depth+.005*h
    pos.push(X+c*u+s*d,.153+h*2.881,Z+c*d-s*u)
    uv.push(1,.5+.5*Math.sin(j*2.698+.473))
   }
   if(j){const k=start+j*2;idx.push(k-2,k-1,k,k,k-1,k+1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeBoundingSphere()
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:light.uniforms,vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,after);
  vec2 r=P.xz-vec2(109.868526,84.299022);
  float outwards=clamp(dot(r,vec2(-.29804293,.95455247))*.41,0.,1.);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float top=step(.53,abs(n.y));
  vec3 paper=vec3(.738,.825,.962)*(.865+.057*outwards-.084*top+.025*abs(dot(n,sun)));
  vec3 lit=mix(vec3(.329,.317,.463),vec3(.236,.198,.285),top)*(.826+.285*outwards)+vec3(.124,.032,.069)*(1.-outwards);
  // NUSSLI 3・会期夜景1/2。投影の色が異なる時にも暖かい館名が隣の白い袖まで届く。
  // 右袖と天井の面だけに限定。元の幕の時刻・色と建具の発光は変えない。
  float u=dot(r,vec2(.95455247,.29804293));
  vec3 rd=vec3(u-5.753,(P.y-7.13)*1.6,(outwards-0.46)*2.4);
  float shine=exp(-1.29*length(rd*vec3(.59,1.,1.)));
  float right=exp(-.905*length(vec3(u-7.69,P.y-6.78,(outwards-.56)*2.)));
  lit+=vec3(.244,.181,.121)*(.47*shine+.827*right);
  float fold=mix(.742,1.,U.y);
  vec3 cloth=vec3(.795,.912,1.066)*fold*(.94+.06*smoothstep(.31,2.88,P.y));
  vec3 reverse=vec3(.428,.428,.545)*fold;
  gl_FragColor=vec4(haze(mix(mix(paper,lit,on),mix(cloth,reverse,on),U.x),P),1.);
 }`})
 const m=new T.Mesh(geo,mat)
 m.name='P26 正面の白い袖壁と庇・閉扉の内側'
 for(const i of remove)I[i+2]=I[i+1]=I[i]
 g.index.needsUpdate=true
 mesh.add(m)
}
