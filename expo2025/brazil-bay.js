// P26 ブラジル館。52-0のガラス25面。左右の箱は既存のまま。
import {air,vert,varying} from './light.js'
import * as T from './lib/three.module.min.js'
import {wallKit,facade,panel} from './glazing.js'
const pose=[109.868526,84.299022,-.29804293,.95455247]
const edges=[-9.8921,-7.2562,-4.3376,-1.3169,1.7017,4.6203,7.2567]
const alloy=0xb8c8d5,white=0x9ab3dc,seal=0x38474b
function brazil(light){
  const {metal,glass,finish,pieces}=wallKit(light,'066',...pose)
  // 外側は点支持のガラス、背後に斜材。方立・各固定頭は透明面と分離する。
  const brace=pieces(10,new T.CylinderGeometry(.5,.5,1,7,1,true))
  const head=pieces(10,new T.CylinderGeometry(.5,.5,1,10))
  // 正面で輪郭が見える二台の胴と縁だけを16分割し、点支持のボルトと柵は10分割。
  const rim=pieces(10,new T.CylinderGeometry(.5,.5,1,16))
  const skin=pieces(0)
  const lit=pieces(11)
  const front=0x465761
  const rows=[.1233,1.846,3.5772,4.88,6.129]
  const rod=(a,b,y,t,d)=>{
    const p=new T.Vector3(a,y,d),q=new T.Vector3(b,t,d)
    brace.bar(p,q,.012,alloy)
    // 下段の交差材は端に一段太い継手を持ち、方立へ返す。
    for(const [u,v]of [[p,q],[q,p]]){
      brace.bar(u,u.clone().lerp(v,.037),.031,alloy)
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
      skin(x,y+h/2,-.052,w-.013,h,.015,0xadc4ca)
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
        lit(x+dir*(w-.291)/2,1.58,-.065,.291,3.212,.243,white)
        const u=x+dir*clear/4,v=clear/2
        glass(u,h/2+.056,-.402,v-.135,h-.128,.024,0x283039)
        skin(u,h/2+.056,-.061,v-.14,h-.136,.019,0x91b2bc)
        for(const s of [-1,1])metal(u+s*(v/2-.077),h/2+.056,-.045,.012,h-.134,.029,seal)
        for(const y of [.132,3.054])metal(u,y,-.044,v-.142,.013,.028,seal)
        for(const s of [-1,1])lit(u+s*(v-.071)/2,h/2+.056,-.069,.071,h,.137,white)
        for(const y of [.09,3.097])lit(u,y,-.069,v-.142,.068,.137,white)
        metal(x+dir*.01,h/2+.056,.002,.017,h,.008,seal)
      }
      metal(x,.015,-.076,clear,.082,.224,alloy)
      // 4Kの11.54秒。角枠下の細い戸当たりと幕の受けを分ける。
      metal(x,3.137,-.071,r-l,.012,.202,seal)
      lit(x,3.1645,-.071,r-l,.043,.202,white)
      // 幕の上端の受け。ガラス戸の裏と芯に隙間を残す。
      metal(x,3.097,-.207,r-l,.071,.102,alloy)
      lit(x,3.3816,-.148,w,.3912,.416,white)
      // 映像で見える右の上枠の小さな銀点のみ。左側は画角の外。
      if(x>0)for(const q of [-.565,.565])head(x+q,3.47,.065,.019,.010,.019,alloy,0,Math.PI/2)
    }
    rod(a+w*.62,b-.034,4.889,3.61,-.134)
    rod(a+.034,a+w*.38,3.61,4.889,-.171)
    // 公式の正面と4K 11.54秒。上段にも細い斜材が続き、水平の目地は細い。
    brace.bar(new T.Vector3(a+w*.62,4.889,-.134),new T.Vector3(a+.035,6.066,-.134),.012,alloy)
    brace.bar(new T.Vector3(a+w*.38,4.889,-.171),new T.Vector3(b-.035,6.066,-.171),.012,alloy)
    metal(x,4.88,-.166,w,.014,.123,seal)
    metal(x,3.5772,-.208,w,.082,.255,alloy)
    metal(x,6.095,-.176,w,.068,.356,alloy)
  }
  for(let i=0;i<edges.length;i++){
    const end=i===0||i===6
    const x=edges[i]+(end?(i===0 ? .033 : -.033):0)
    metal(x,3.052,-.218,.076,6.156,.24,alloy)
    metal(x,3.126,-.066,.021,6.006,.067,seal)
    if(end)metal(x,3.05,-.168,.058,6.154,.343,alloy)
    // 端は片側、内部は二列。実写ガラスの十字から左右約10cm。上端の上側にボルトを置かない。
    for(const y of rows){
      const top=y>6,low=y<.2
      const dy=top?.09:low?.064:.104
      for(const dir of (top?[-1]:low?[1]:[-1,1])){
        const k=y+(y===3.5772&&dir<0?-.166:dy*dir)
        const a=end?(i===0?.069:-.069):0
        metal(x+a,k,-.072,end?.138:.273,.097,.071,alloy)
        for(const sign of (end?[i===0?1:-1]:[-1,1])){
          const u=x+(end?a:.105*sign)
          const jamb=(i===1||i===4)&&sign>0||(i===2||i===5)&&sign<0
          if(jamb&&k<3.58){
            // 縦枠の内部に隠れた金具を削り、見えている上枠左右の頭だけを面まで出す。
            if(k>3.3)head(u,k,.071,.059,.022,.059,alloy,0,Math.PI/2)
            continue
          }
          head(u,k,-.012,.047,.062,.047,seal,0,Math.PI/2)
          head(u,k,.022,.062,.024,.062,0xb4bec8,0,Math.PI/2)
        }
      }
    }
  }
  // 両側の袖に付く白い器具。外観4と11.54秒で黒い丸窓と傾斜を確認。用途や機種は未特定。
  for(const sign of [-1,1]){
    const shell=0xdee3ec,z=.244,x=sign<0?-9.892-.3911*z:7.257+.3903*z
    const a=-sign*1.199,n=Math.sin(a),c=Math.cos(a)
    const u=x+.076*n,d=z+.076*c
    metal(x+.046*n,4.278,z+.046*c,.114,.048,.096,shell,a)
    head(u,4.242,d,.101,.065,.101,shell)
    const b=-sign*.89,tilt=2.02
    for(const [l,w,hue,depth]of [[.026,.105,shell,.099],[.077,.074,0x111a22,.009]]){
      const r=l*Math.sin(tilt)
      head(u+r*Math.sin(b),4.192+l*Math.cos(tilt),d+r*Math.cos(b),w,depth,w,hue,b,tilt)
    }
  }
  // PLATEAUで上下六字の色と断面が残る。背面まで貫通し、正面からBRASIL。
  const dark=0x20242b,tyre=0x171c21,base=0x45414b
  const u=-1.36,v=11.86
  const line=(y,w,h,ink,x=0)=>lit(u+x,y,v,w,h,.762,ink)
  const colors=[0xac83e3,0xf08828,0xe5579e,0x1477d9,0x1f9c57,0xe7525d]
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
      lit(u+.0365,y+.133,v,.682,.266,.762,c)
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
  // 公式11-3・4・0の時点。立体文字の外を横切る二列と右の折れ。前後の会期写真では異なる配置もある。
  const outerRows=[[[-4.844,13.587],[-2.901,13.849],[-1.122,13.955],[0.86,14.081],[2.866,14.067],[4.599,13.928],[6.321,14.039],[8.202,13.8]],[[-5.32,12.26],[-3.588,12.348],[-2.114,12.345],[-0.057,12.383],[2.144,12.449],[4.283,12.45]],[[6.321,14.039],[6.36,11.95],[6.54,9.69],[6.56,7.5],[6.42,5.61],[6.55,3.33]]]
  for(const row of outerRows){
    for(let i=0;i<row.length;i++){
      const [x,z]=row[i],silver=x===4.599
      if(row===outerRows[2]&&!i)continue
      head(x,.017,z,.334,.043,.334,dark)
      brace(x,.455,z,.046,.84,.046,silver?0xb8b9bd:tyre)
      head(x,.859,z,.078,.111,.078,dark)
      if(silver){
        // 足元の重しは中央が抜け、円盤が見える。
        const a=-.39,c=Math.cos(a)*.197,b=Math.sin(a)*.197
        for(const k of [-1,1]){
          metal(x+k*c,.014,z-k*b,.048,.027,.442,dark,a)
          metal(x+k*b,.014,z+k*c,.346,.027,.048,dark,a)
        }
        head(x,.779,z,.058,.027,.058,tyre)
      }
      if(i){
        const [a,b]=row[i-1],dx=x-a,dz=z-b
        metal((a+x)/2,.86,(b+z)/2,Math.hypot(dx,dz)-.061,.051,.009,tyre,-Math.atan2(dz,dx))
      }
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
      metal(x+.276*s,.68,z+.276*c,.147,.194,.009,0xc6cbd4,a)
      // 11-0の台の横の明るい小片。見えない文字は入れない。
      metal(x-.276*c-.1*s,.916,z+.276*s-.1*c,.009,.106,.096,0x9da4aa,a)
    }
    round(0,1.10,0,.176,.142,dark)
    for(const q of [-.315,.315])metal(x+c*q,1.371,z-s*q,.037,.497,.129,base,a)
    metal(x,1.195,z,.664,.067,.133,base,a)
    round(0,1.59,0,.602,.786,dark,Math.PI/2)
    for(const dir of [-1,1])head(x+c*dir*.34,1.59,z-s*dir*.34,.084,.023,.084,0x49525e,a,0,Math.PI/2)
    for(const side of [-1,1]){
      round(0,1.59,side*.395,.627,.053,tyre,Math.PI/2)
      // 輪の中は暗く、軸受が中央だけに見える。格子の本数・回転数は読み取れない。
      round(0,1.59,side*.424,.552,.016,0x272d33,Math.PI/2)
      round(0,1.59,side*.433,.506,.012,0x11161b,Math.PI/2)
      // 二重の黒い縁、中ほどの明るい環、黒い芯。回転数や格子の本数は推定しない。
      round(0,1.59,side*.446,.186,.033,0x586471,Math.PI/2)
      round(0,1.59,side*.464,.091,.012,0x283038,Math.PI/2)
    }
  }
  const root=finish()
  // Rの斜めの板は上面・下面で接する。回転した直方体の角がAの上端に刺さるのを避ける。
  const glyph=root.children.at(-1),matrix=new T.Matrix4()
  for(let i=0;i<glyph.count;i++){
    glyph.getMatrixAt(i,matrix)
    if(Math.abs(matrix.elements[13]-(.137+.596*4+.133))>.0001)continue
    matrix.set(.615,.067,0,u+.0365,-.266,0,0,matrix.elements[13],0,0,.762,v,0,0,0,1)
    glyph.setMatrixAt(i,matrix)
    glyph.computeBoundingSphere()
    break
  }
  // 発光する下枠と、その上の六色の塗装。筐体の側面は回り込んだ光を受ける。
  // 文字と台は同じ既存の描画単位を使う。輪郭をなぞる画像や照明は追加しない。
  root.children.at(-1).material.fragmentShader=varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal);
    float on=max(night,after);
    float side=abs(dot(n,vec3(.95455247,0.,.29804293)));
    float up=sat(n.y);
    float lit=sat(dot(n,sun));
    vec3 paint=col*(.797+.092*side+.121*lit+.09*up);
    paint+=vec3(.106,.139,.172)*(.33+.48*side+.19*up);
    float base=exp(-2.6*max(.0,P.y-.12));
    vec3 bounce=col*(.456+.127*up+.082*lit+.167*base)+vec3(.082,.067,.072)*base;
    vec2 rel=P.xz-vec2(109.868526,84.299022);
    float d=dot(rel,vec2(-.29804293,.95455247));
    float w=abs(dot(rel,vec2(.95455247,.29804293))+1.36);
    // 凹部の奥は外面より暗い。下枠だけが発光し、白い框には館内からの反射のみ。
    float hole=(1.-smoothstep(.274,.366,w))*(1.-smoothstep(.23,.38,abs(d-11.86)));
    vec3 result=mix(paint,bounce,on)*(1.-.43*hole);
    if(d<.36)result=mix(vec3(.676,.756,.889)*(.90+.09*abs(dot(n,vec3(-.298,0.,.955)))),
                         vec3(.408,.375,.455)*(.78+.27*up+.08*abs(n.z)),on);
    else if(col.g>.81&&col.r>.89)result=mix(vec3(.879,.84,.784),vec3(2.54,2.063,1.425),on);
    gl_FragColor=vec4(haze(result,P),1.);
   }
  `
  // 内側の24枚のガラス限定。NUSSLIの点灯写真3の赤みを帯びた光が透ける時点。
  // 上段と下段の間に見える暗い帯を残す。投影映像や未測定の周期は作らない。
  const back=root.children[1].material,outer=root.children.at(-2).material
  // 表と裏は従来の24枚ずつ。表面の曇りと反射は方向で変え、暗い斜材を不透明な筋として残さない。
  const panes=varying+air+`
   uniform float captureFloor;
   uniform float frontPane;
   void main(){
    if(P.y<captureFloor)discard;
    vec2 r=P.xz-vec2(109.868526,84.299022);
    float u=dot(r,vec2(.95455247,.29804293)),y=P.y;
    float column=min(abs(u+5.7969),abs(u-3.161));
    float door=(1.-smoothstep(1.1,1.19,column))*(1.-smoothstep(3.08,3.135,y));
    float on=max(night,after);
    vec3 norm=vec3(-.29804293,0.,.95455247);
    vec3 eye=normalize(cameraPosition-P);
    float grazing=1.-abs(dot(eye,norm));
    float falloff=smoothstep(.03,.48,min(u+9.892,7.257-u))*(1.-smoothstep(5.78,6.21,y));
    float low=1.-smoothstep(2.52,3.98,y),hi=smoothstep(3.51,4.57,y)*(1.-smoothstep(5.38,6.34,y));
    float area=(.72+.28*falloff)*(.41+.64*low+.39*hi);
    vec3 dim=vec3(.162,.145,.207);
    vec3 inside=mix(vec3(.64,.775,.868),vec3(.155,.15,.205),door)*(.86+.12*falloff);
    // NUSSLIの赤い時点。上段は映像面より暗い。ガラス越しの透過と照射を分離。
    float upper=smoothstep(4.62,5.23,y);
    float pool=1.-smoothstep(.38,4.93,length(vec2(.82*(u+1.32),1.39*(y-1.57))));
    float veil=.5+.5*smoothstep(.01,.68,min(abs(y-3.577),abs(y-4.88)));
    vec3 projection=mix(vec3(1.,.449,.48)*(.19+.748*area)+pool*vec3(.29,.287,.175),
                        vec3(.362,.299,.362)*(.751+.23*falloff),upper);
    projection=mix(projection+vec3(.072,.055,.038)*veil,dim,door);
    vec3 result=mix(inside,projection,on);
    float alpha=1.;
    if(frontPane>.5){
     vec3 reflected=atmosphere(reflect(-eye,norm));
     float facing=smoothstep(.14,.57,grazing);
     // 横目地は背面の実材を保ち、表側は投影幅で平均する。4Kの2〜3画素に相当。
     float gap=min(abs(y-1.846),min(abs(y-3.5772),abs(y-4.88)));
     float dy=max(fwidth(y),.0001);
     float gasket=clamp(.5+(.0055-gap)/dy,0.,min(1.,.011/dy))*(1.-door);
     float joint=.031*(1.-smoothstep(.0,.046,gap));
     vec3 pale=mix(vec3(.536,.697,.975),vec3(.561,.726,.885),facing);
     pale*=.989+.031*smoothstep(.12,4.35,y)-joint;
     pale=mix(pale,reflected,.047+.129*facing);
     vec3 red=mix(projection*.827+vec3(.085,.023,.069),vec3(.294,.273,.371),door);
     result=mix(pale,red,on)*(1.-.579*gasket);
     alpha=mix(mix(.838,.185,on),.173+.18*facing,door);
    }
    gl_FragColor=vec4(haze(result,P),alpha);
   }
  `
  for(const mat of [back,outer]){
    mat.fragmentShader=panes
    mat.uniforms.frontPane={value:mat===outer?1:0}
  }
  outer.transparent=true
  outer.depthWrite=true
  // 半透明の上段表示が見込み角により窓の裏へ回らないよう、透過ガラスを先に描く。
  root.children.at(-2).renderOrder=-1
  outer.side=T.FrontSide
  outer.blending=T.NormalBlending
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
    'result=mix(vec3(.589,.416,.218)*(.68+.36*sat(dot(normalize(toolNormal),sun))),result+vec3(1.796,1.163,.54),max(night,after));'+mark)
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
 // 11-3/4の閉扉時。4Kの右戸が開いた瞬間から白い縦帯の幅と上端を読む。
 // 幕の両端を天井から吊り、下側で寄る帯の余長を手前と奥のたわみに逃がす。
 for(const x of [-5.7969,3.161]){
  const ends=x<0?[-1.115,-.846,-.833,-.602,-.596,-.397,-.049,.261,.302,.677,.74,1.115]:
                  [-1.115,-.75,-.736,-.414,-.406,-.017,.014,.321,.462,.716,.855,1.115]
  for(let i=0;i<6;i++){
   const l=-1.122+.374*i,r=l+.37
   const a=ends[2*i],b=ends[2*i+1]
   for(let j=0;j<=5;j++){
    const y=j/5,pull=y*y*(1.31-.31*y)
    const left=l+(a-l)*pull,right=r+(b-r)*pull
    const arc=Math.sqrt(Math.max(0,.37**2-(right-left)**2))*.427
    for(let k=0;k<=4;k++){
     const t=k*.25,f=Math.sin(Math.PI*t)
     const u=x+left+(right-left)*t
     const d=-.184-.016*Math.sin(y*3.14159+i*.41)-(.012+arc)*f
     pos.push(X+c*u+s*d,3.062-2.956*y+.013*pull*f,Z+c*d-s*u)
     uv.push(1+t,y)
     if(j&&k){const n=pos.length/3-1;idx.push(n-6,n-1,n,n-6,n,n-5)}
    }
   }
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
  vec3 paper=vec3(.695,.777,.905)*(.865+.057*outwards-.084*top+.025*abs(dot(n,sun)))+vec3(.031,.012,-.008)*top;
  vec3 lit=mix(vec3(.389,.354,.412),vec3(.315,.278,.307),top)*(.826+.285*outwards)+vec3(.124,.032,.069)*(1.-outwards);
  // NUSSLI 3・会期夜景1/2。投影の色が異なる時にも暖かい館名が隣の白い袖まで届く。
  // 右袖と天井の面だけに限定。元の幕の時刻・色と建具の発光は変えない。
  float u=dot(r,vec2(.95455247,.29804293));
  vec3 rd=vec3(u-5.753,(P.y-7.13)*1.6,(outwards-0.46)*2.4);
  float shine=exp(-1.29*length(rd*vec3(.59,1.,1.)));
  float right=exp(-.905*length(vec3(u-7.69,P.y-6.78,(outwards-.56)*2.)));
  lit+=vec3(.354,.274,.162)*(.766*shine+1.1*right);
  vec3 result=mix(paper,lit,on);
  if(U.x>.5){
   float edge=min(U.x-1.,2.-U.x);
   float fold=.827+.18*smoothstep(.0,.174,edge);
   fold*=.877+.123*abs(dot(n,vec3(-.298,0.,.955)));
   fold*=.794+.206*smoothstep(.0,.119,U.y);
   vec3 cloth=vec3(.686,.768,.922)*fold;
   vec3 reverse=mix(vec3(.386,.368,.445),vec3(.718,.529,.56),U.y)*fold;
   result=mix(cloth,reverse,on);
  }
  gl_FragColor=vec4(haze(result,P),1.);
 }`})
 const m=new T.Mesh(geo,mat)
 m.name='P26 正面の白い袖壁と庇・閉扉の内側'
 for(const i of remove)I[i+2]=I[i+1]=I[i]
 g.index.needsUpdate=true
 mesh.add(m)
}
