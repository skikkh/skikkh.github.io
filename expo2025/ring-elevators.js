import {guideBase,guideRib,guideMaterial} from './roof-guide.js'
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {eastBank} from './ring-east.js'
import {sites,elevatorTrip,level} from './elevator-ride.js'

const iron=0x333638,black=0x171c20,silver=0xbcbdbb,metal=0x959897,white=0xe2e1da
const pane=0xb2d0d4,screen=0x151927,ivory=0xfffcf1
const half=.55,doorH=2.10,carW=1.083,front=-.66,back=-2.70
const V=(...a)=>new T.Vector3(...a)
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16)
const axis=V(0,1,0)
function batch(){
  const pos=[],norm=[],uv=[],colors=[],index=[]
  function part(geo,x,y,z,w,h,d,color,kind,rotation){
    const {position,normal}=geo.attributes,start=pos.length/3
    const p=V(),n=V(),t=new T.Color(color)
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i)
      n.fromBufferAttribute(normal,i)
      p.set(p.x*w,p.y*h,p.z*d)
      if(rotation){p.applyQuaternion(rotation);n.applyQuaternion(rotation)}
      pos.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z)
      colors.push(t.r,t.g,t.b);uv.push(kind,0)
    }
    for(const i of geo.index.array)index.push(start+i)
  }
  function box(x,y,z,w,h,d,c,k=0){part(cube,x,y,z,w,h,d,c,k)}
  function bar(a,b,r,c,k=1){
    const dir=b.clone().sub(a),m=a.clone().lerp(b,.5)
    part(round,m.x,m.y,m.z,r,dir.length(),r,c,k,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()))
  }
  function add(parent,mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(index)
    const m=new T.Mesh(g,mat)
    m.name=name
    parent.add(m)
    return m
  }
  function top(points,color,k,n=axis){
    const start=pos.length/3,t=new T.Color(color)
    for(const p of points){
      pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);uv.push(k,0)
      colors.push(t.r,t.g,t.b)
    }
    index.push(start,start+1,start+2)
    if(points.length===4)index.push(start,start+2,start+3)
  }
  return {box,bar,add,top}
}
// 仕上げ 0 塗装、1 金属、2 天井、3 有孔板、4 床、5 表示、6・7 階ボタン、8 木床
function material(light,glass,signals){
  const m=new T.ShaderMaterial({
    uniforms:{...light.uniforms,signals},vertexColors:true,side:T.DoubleSide,
    transparent:glass,depthWrite:!glass,
    vertexShader:'varying vec3 here;\n'+vert.replace('U=uv;','U=uv;here=position;'),
    fragmentShader:varying+air+shade+`
    varying vec3 here;
    uniform vec3 signals;
    uniform sampler2D wood;
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
      if(dot(n,v)<0.)n=-n;
      vec3 r=reflect(-v,n);
      float fres=pow(1.-sat(dot(v,n)),4.);
      float dark=max(night,after);
      vec3 env=atmosphere(r)*mix(.33,.84,smoothstep(-.3,.4,r.y));
      `+(glass?`
        gl_FragColor=vec4(haze(mix(col*mix(.61,.14,dark),env,.58+.41*fres),P),.105+.43*fres);
      `:`
        float k=U.x;
        float sunlit=lightAt(P,n)*sat(dot(n,sun));
        // 同じ天井とかご床の間にある仕上げだけに室内の間接光を残す。
        float cabin=1.-smoothstep(1.2,1.57,abs(P.y-signals.x-1.17));
        if(here.z>-.5)cabin*=.34;
        float lit=mix(.65,.20,dark)+sunlit*.42+.105*n.y+cabin*(.29+.48*dark);
        float strip=pow(sat(dot(r,sun)),76.)*sunlit;
        vec3 result=col*lit;
        if(k<.5){
          result+=env*(.022+.088*fres);
        }else if(k<1.5){
          float sharp=exp(-abs(r.y-.43)*8.);
          // 側窓・天井光の映り込み。鏡面の傾きに応じて幅と明度を変える。
          float band=smoothstep(-.39,-.22,r.y)*(1.-smoothstep(.12,.24,r.y));
          float edge=smoothstep(.42,.58,r.y);
          float side=abs(dot(r,vec3(.714,0.,-.700)));
          float skyBand=band*(.31+.69*side)*(1.-.74*dark);
          result+=vec3(.17,.19,.22)*skyBand+vec3(1.,.94,.84)*edge*.17*cabin;
          result*=.78+.41*smoothstep(-.55,-.43,r.y)+.12*side;
          float grain=(1.-smoothstep(.0006,.003,fwidth(P.y)))*.025*sin(3692.*P.y);
          result*=.76+grain+.24*smoothstep(-.48,.55,r.y);
          result+=env*(.15+.25*fres)+vec3(.98,.948,.855)*(.21*sharp*cabin+.52*strip+.023);
        }else if(k<2.5){
          result=col*1.25;
        }else if(k<3.5){
          vec2 q=here.xy/vec2(.052,.045);
          q.x+=.5*mod(floor(q.y),2.);
          vec2 f=abs(fract(q)-.5);
          float edge=max(f.x,.5*f.x+.75*f.y);
          if(edge<.397)discard;
        }else if(k<4.5){
          float grain=sin(here.x*31.+sin(here.z*8.))*sin(56.*here.z+5.*here.x);
          result*=.96+.027*grain;
          result+=env*.06+vec3(.06)*pow(sat(r.y),4.);
        }else if(k<5.5){
          result=col*.87;
        }else if(k>7.5){
          vec2 uv=vec2(here.z,here.x-.032*here.z);
          float grain=dot(texture2D(wood,uv*vec2(.195,.485)).rgb,vec3(.32,.51,.17));
          float seam=abs(fract(uv.y*6.3+.5)-.5);
          result=col*(.69+.45*grain)*(.84+.16*smoothstep(0.,.05+fwidth(uv.y)*4.,seam));
          result*=mix(.76,.21,dark)+sunlit*.39;
        }else{
          result=col*(abs((k-5.)-signals.z)<.2?1.55:.53);
        }
        gl_FragColor=vec4(haze(result,P),1.);
      `)+`
    }`
  })
  if(glass){m.forceSinglePass=true;m.allowOverride=false}
  return m
}
function group(parent,name){
  const g=new T.Group();g.name=name;parent.add(g);return g
}
// 乗場戸とかご戸は別のレールを走る。戸先を原点として左右別々に窓と縁を組む。
function leaf(parent,mat,glass,side,z,inside,half=.55){
  const g=group(parent,inside?'かご戸':'乗場戸'),s=batch(),p=batch()
  const tone=inside?white:silver,k=inside?0:1,x=side*half*.5
  g.position.z=z
  const edge=.108,low=half<.5?.31:.21,high=half<.5?1.81:1.90,mid=(low+high)/2
  for(const sign of [-1,1])s.box(x+sign*(half-edge)/2,doorH/2,0,edge,doorH,.036,tone,k)
  for(const [y,h] of [[low/2,low],[(doorH+high)/2,doorH-high]])s.box(x,y,0,half-2*edge,h,.036,tone,k)
  const w=half-2*edge,h=high-low
  for(const sign of [-1,1]){
    s.box(x+sign*(w-.009)/2,mid,0,.009,h,.038,metal,1)
    s.box(x,mid+sign*(h-.009)/2,0,w-.018,.009,.038,metal,1)
  }
  s.box(side*.004,doorH/2,inside?-.019:.019,.005,doorH,.002,iron)
  p.box(x,mid,0,w-.018,h-.018,.006,pane)
  s.add(g,mat,'扉の枠');p.add(g,glass,'縦窓')
  return g
}
function landing(root,b,y,mat,glass,s){
  const g=group(root,y>1?'2階乗場':'1階乗場')
  g.position.y=y
  const doors=[]
  for(const side of [-1,1]){
    doors.push(leaf(g,mat,glass,side,-.39,false))
    s.box(side*.768,y+1.10,-.14,.43,2.20,.28,silver,1)
    s.box(side*.553,y+1.05,-.315,.042,2.10,.07,metal,1)
    s.box(side*.989,y+1.1,-.145,.012,2.20,.29,iron)
  }
  s.box(0,y+2.15,-.175,1.106,.10,.35,metal,1)
  s.box(0,y+2.36,-.22,1.99,.32,.40,silver,1)
  s.box(.703,y+1.17,.005,.142,.91,.009,silver,1)
  for(const h of [.91,1.31]){
    s.bar(V(.703,y+h,.009),V(.703,y+h,.016),.032,iron)
    s.bar(V(.703,y+h,.016),V(.703,y+h,.02),.028,ivory,5)
    for(const side of [-1,1]){
      const t=y>1?-1:1
      s.bar(V(.703,y+h+.006*t,.021),V(.703+side*.013,y+h-.006*t,.021),.0025,black,0)
    }
  }
  const lip=y>1?0:.05
  if(y>1&&b.id!==6){
    // 4・5号機のデッキ側の短い返し。既存の長い柵は残す。
    for(const x of [-.78,1.22]){
      s.box(x,b.h+.575,.04,.055,1.15,.055,metal,1)
      for(const j of [.68,.84,1.15])s.bar(V(x,b.h+j,0),V(x,b.h+j,b.id===4?.765:.735),.019,silver)
    }
  }
  // かごの床端まで敷居を延ばす。4・5号機は r5020 の467〜468、83〜85面に沿う。
  const inner=front+.068
  s.box(0,y-.028,(lip+inner)/2,1.58,.056,lip-inner,silver,1)
  if(y>1&&b.id===6){
    // roof-links の木床端は扉に対して僅かに傾く。
    s.top([V(-.79,y,0),V(-.79,y,.41371),V(.79,y,.41694),V(.79,y,0)],silver,1)
  }else{
    const left=y>1?-.58:-.79,right=y>1?1.02:.79
    const d=y>1?.65:.25,h=y>1?b.h:0
    const normal=V(0,d-lip,y-h).normalize()
    s.top([V(left,y,lip),V(left,h,d),V(right,h,d),V(right,y,lip)],silver,1,normal)
    for(const x of [left,right])s.top([V(x,y,lip),V(x,h,d),V(x,h,lip)],metal,1,V(Math.sign(x),0,0))
  }
  for(const z of [-.425,-.36,-.3])s.box(0,y+.0015,z,1.11,.001,.01,iron)
  return doors
}
// 西と北西の乗場。既存の steps の上面を拾い、幅員や勾配、柱の切り欠きを保存する。
function deck(s,b,steps,tileBatch){
  const pos=steps.attributes.position,first=b.id===4?41549:3528
  const local=i=>{
    const p=V().fromBufferAttribute(pos,steps.index.getX(i))
    const x=p.x-b.x,z=p.z-b.z
    const d=-x*b.c-z*b.s,y=p.y+.006
    return V(z*b.c-x*b.s,d<4.2&&Math.abs(y-b.h)<.00025?b.h:y,d)
  }
  let area=0
  for(let j=3*first;j<3*(first+530);j+=3){
    const p=[local(j),local(j+1),local(j+2)]
    if(p.some(a=>a.y<b.h-.087||a.y>b.h+.002))continue
    const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]))
    if(Math.abs(n.y)<.99*n.length()||n.lengthSq()<1e-10)continue
    area+=Math.abs(n.y)*.5
    s.top(p,0xd8cfc1,8)
  }
  if(Math.abs(area-107.04)>.5)throw Error('西側の乗場形状を再照合してください')
  const at=(x,z,h=0)=>V(x,b.h+h-.0805*Math.min(1,Math.max(0,(z-4.06)/14.58)),z)
  // r2000 の金網を残し、支柱・笠木と中段の手すりを別材で立てる。
  const posts=new Set()
  const fence=(a,l,n)=>{
    const A=at(...a),B=at(...l)
    for(let j=0;j<=n;j++){
      const p=A.clone().lerp(B,j/n)
      const atPost=p.x.toFixed(3)+'/'+p.z.toFixed(3)
      if(posts.has(atPost))continue
      posts.add(atPost)
      s.box(p.x,p.y+.575,p.z,.052,1.15,.047,metal,1)
      s.box(p.x,p.y+.008,p.z,.115,.016,.095,silver,1)
    }
    for(const [h,r] of [[.68,.014],[.84,.019],[1.15,.016]]){
      s.bar(at(...a,h),at(...l,h),r,silver)
    }
  }
  const front=b.id===4?.765:.735
  fence([-.78,front],[-3.82,front],3)
  fence([1.22,front],[3.11,front],2)
  fence([3.11,front],[3.035,3.494],3)
  fence([3.035,3.494],[-3.86,3.494],6)
  fence([-3.86,3.494],[-3.366,18.95],13)
  fence([-6.50,3.59],[-6.005,19.03],13)
  fence([-6.615,.04],[-6.50,3.59],3)
  fence([-6.615,.04],[-7.22,.06],1)
  fence([-7.22,.06],[-7.315,-2.91],3)
  fence([-7.315,-2.91],[-3.945,-3.02],3)
  fence([-3.945,-3.02],[-3.82,front],3)
  // 黄色い点群の帯と実写に対応する区間。既設の内周路に達する手前まで。
  s=tileBatch
  const tile=(a,l,n)=>{
    const dx=(l[0]-a[0])/n,dz=(l[1]-a[1])/n,length=Math.hypot(dx,dz)
    const p=(j,k,h)=>at(a[0]+dx*j-dz*k/length,a[1]+dz*j+dx*k/length,h)
    for(let j=0;j<n;j++){
      const strip=(w,k,h,c)=>{
        const [x,y]=[j+.006,j+.994]
        s.top([p(x,k-w,h),p(y,k-w,h),p(y,k+w,h),p(x,k+w,h)],c,0)
      }
      strip(.148,0,.006,guideBase)
      for(const k of [-.108,-.036,.036,.108])strip(.009,k,.011,guideRib)
    }
  }
  const v=b.id===4?1.98:2.05,x=b.id===4?-4.85:-4.95
  tile([x,v+.15],[x+.54,18.73],55)
  // 4・5号機。操作盤寄りの横2枚と手前の曲がり角。敷居から木床へ下がる面に沿わせる。
  const center=.56
  const from=x-.14,length=(center-.45-from)/17
  for(let j=0;j<17;j++){
    const a=from+length*(j+.5)
    s.box(a,b.h+.003,v,length-.004,.006,.296,guideBase)
    for(const k of [-.108,-.036,.036,.108])s.box(a,b.h+.0085,v+k,length-.02,.005,.018,guideRib)
  }
  function dots(u,d){
    const normal=d<.65?V(0,.65,b.sill).normalize():axis
    const point=(a,l,h)=>V(a,level(b,b.h,l)+h,l)
    const ring=(a,l,r,h)=>Array.from({length:6},(_,i)=>point(a+r*Math.cos(i*Math.PI/3),l+r*Math.sin(i*Math.PI/3),h))
    const sides=(low,high,color)=>{
      for(let i=0;i<low.length;i++){
        const k=(i+1)%low.length
        s.top([low[i],low[k],high[k],high[i]],color,0,T.Triangle.getNormal(low[i],low[k],high[k],V()))
      }
    }
    const plate=h=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,l])=>point(u+a*.148,d+l*.148,h))
    const top=plate(.006)
    sides(plate(0),top,0xb78444)
    s.top(top,guideBase,0,normal)
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const a=u+i*.06,l=d+j*.06,hi=ring(a,l,.007,.011)
      sides(ring(a,l,.012,.006),hi,0xd8a957)
      s.top(hi.slice(0,4),guideRib,0,normal)
      s.top([hi[0],...hi.slice(3)],guideRib,0,normal)
    }
  }
  for(const u of [center-.15,center+.15])dots(u,.50)
  for(const u of [center,center-.30])for(const d of [v,v-.30])dots(u,d)
  const step=(v-.45-.65)/3
  for(let j=0;j<3;j++){
    const d=.65+step*(j+.5)
    s.box(center,b.h+.003,d,.296,.006,step-.004,guideBase)
    for(const k of [-.108,-.036,.036,.108])s.box(center+k,b.h+.0085,d,.018,.005,step-.02,guideRib)
  }
}
function shaft(parent,b,mat,glass,steps,light){
  const g=group(parent,'昇降路'),s=batch(),p=batch(),W=b.width*.5,D=b.depth,H=b.top-.15
  if(b.id!==6){
    const tiles=batch()
    deck(s,b,steps,tiles)
    tiles.add(g,guideMaterial(light),b.id+'号機の誘導面')
  }
  const lower=landing(g,b,.008,mat,glass,s),upper=landing(g,b,b.h+b.sill,mat,glass,s)
  const rail=H/2
  for(const side of [-1,1]){
    for(const z of [-.22,-D+.14])s.box(side*(W-.16),rail,z,.18,H,.19,iron,1)
    s.box(side*(W-.04),rail,-D/2,.065,H,.082,iron,1)
    p.box(side*(W-.01),rail,-D/2,.013,H,D-.02,pane)
    p.box(side*(W+1)/2,rail,-.20,W-1,H,.014,pane)
    for(const z of [-D+.012,-.20])s.box(side*.996,rail,z,.05,H,.04,iron,1)
    for(const x of [1.21,1.275,1.34])s.bar(V(side*x,0,-2.04),V(side*x,H,-2.04),.012,iron,1)
    s.box(side*1.37,rail,-1.62,.105,H,.111,metal,1)
    s.box(side*.69,rail,-D+.028,.05,H,.055,iron,1)
  }
  // 背面の横材は点群の地上から約3、6、9 mの密な帯に合わせる。
  for(const y of [.11,3,6,9,b.h-.16,b.h+2.51,H-.12]){
    for(const side of [-1,1])s.box(side*(W-.12),y,-D/2,.14,.15,D-.18,iron,1)
    s.box(0,y,-D+.13,b.width-.20,.15,.16,iron,1)
    if(y>.11)s.box(0,y,-.23,b.width-.2,.14,.12,iron,1)
  }
  p.box(0,rail,-D,b.width,H,.018,pane)
  p.box(0,(b.h+2.52)/2,-.20,1.95,b.h-2.52,.014,pane)
  p.box(0,(b.h+2.52+H)/2,-.20,1.95,H-b.h-2.52,.014,pane)
  s.box(0,(b.h+2.52)/2,-.56,1.28,b.h-2.52,.023,iron,3)
  s.box(0,H+.075,-D/2,b.id===6?5.26:b.width,.15,b.id===6?4.84:D,iron,1)
  s.add(g,mat,'鉄骨・乗場・有孔板');p.add(g,glass,'外周ガラス')
  return {lower,upper}
}
// 文字は読み取れた分だけ描画。案内板の写真・映像は一切読み込まない。
function label(parent,x,y,z,w,h,angle,W,H){
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map})
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.name='表示面'
  m.position.set(x,y,z);m.rotation.y=angle
  parent.add(m)
  const c=canvas.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  return {c,map,mesh:m}
}
// EV3 177.22〜178.98秒、EV5 写真9580。号機の異なる中央の帯だけ参照範囲を変える。
// 左の三つの区画、地上の右掲示、屋上の車いす図を全基で共用する。
function ringLandingPrint(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=1024
  const c=canvas.getContext('2d'),base='#302b2c',paper='#f6f4ed',ink='#262324'
  c.textAlign='center';c.textBaseline='middle'
  c.lineCap='round';c.lineJoin='round'
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  }
  function stroke(color,w,x,y,...points){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y)
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function text(value,x,y,font){
    c.fillStyle=paper;c.font=font+'px sans-serif';c.fillText(value,x,y)
  }
  function wheel(color){
    dot(-6,-21,4.6,color)
    stroke(color,4,-6,-13,-4,5,11,5,18,18,24,16)
    stroke(color,3.5,-5,-3,6,-3)
    c.strokeStyle=color;c.lineWidth=3.6;c.beginPath()
    c.arc(-7,8,15,.22,Math.PI*1.40);c.stroke()
  }
  rect(0,0,512,1024,base)
  // 下降が左、上昇が右。文字フォントの矢印や絵文字に依存しない。
  rect(58,20,140,136,paper)
  stroke(ink,5,107,30,107,65);stroke(ink,5,92,50,107,65,122,50)
  stroke(ink,5,149,30,149,65);stroke(ink,5,134,45,149,30,164,45)
  rect(81,73,94,74,ink);rect(86,78,84,64,paper)
  for(const x of [105,128,151]){
    dot(x,90,5.3,ink);rect(x-7,97,14,19,ink)
    for(const s of [-1,1])rect(x+4*s-3,115,6,21,ink)
  }
  text('エレベーター',128,181,'bold 25')
  text('Elevator',128,211,'18')
  for(let i=0;i<6;i++)text('EV'+(i+1),384,36+68*i,'bold 43')
  text('優先利用',128,279,'bold 25')
  text('Priority use',128,305,'18')
  rect(31,322,194,2,paper)
  for(let j=0;j<8;j++){
    c.save();c.translate(76+(j%2)*104,378+88*Math.floor(j/2))
    c.fillStyle=paper;c.beginPath();c.roundRect(-37,-37,74,74,4);c.fill()
    if(j===0)wheel(ink)
    else if(j===7){
      rect(-15,-25,30,50,'#c5323a')
      rect(-9,-14,18,6,paper);rect(-3,-20,6,18,paper)
      c.fillStyle=paper;c.beginPath();c.moveTo(0,19)
      c.bezierCurveTo(-17,7,-6,1,0,7);c.bezierCurveTo(6,1,17,7,0,19);c.fill()
    }else if(j===6){
      dot(13,-24,4,ink);dot(-18,6,4,ink)
      stroke(ink,5,13,-16,14,3,20,25);stroke(ink,5,14,3,7,25)
      stroke(ink,3.5,13,-13,0,1,-8,18,-27,18)
      stroke(ink,3,-13,12,-22,12,-25,7)
      for(const x of [-22,-10])dot(x,24,3.5,ink)
    }else{
      dot(j===1?2:0,-23,4.5,ink)
      rect(-8,-16,16,23,ink)
      for(const s of [-1,1])stroke(ink,5,s*4,5,s*(j===3?2.5:4),25)
      if(j===1||j===2){
        stroke(ink,3.5,6,-14,10,-9,10,1)
        stroke(ink,3.5,-6,-13,-10,-6,-14,-6)
        stroke(ink,2,-18,23,-18,-6,-13,-6)
        if(j===2)stroke(ink,2,-21,-13,-18,-4,-15,-13)
      }else if(j===3){
        dot(-8,-2,6,ink)
        c.fillStyle=ink;c.beginPath();c.moveTo(-7,-10);c.lineTo(-14,12);c.lineTo(14,12);c.lineTo(7,-10);c.fill()
      }else{
        for(const s of [-1,1])stroke(ink,3.5,s*7,-13,s*11,-7,s*11,2)
        if(j===4)dot(0,-7,5,paper)
        else{
          dot(-3,-11,3.5,paper)
          stroke(paper,3.5,-6,-6,0,-1,7,-6)
        }
      }
    }
    c.restore()
  }
  // EV3 178.98秒、EV5 写真9580、EV6 341.80秒。左上の赤みと白い縁。図柄・文字は補わない。
  const tint=c.createRadialGradient(65,718,5,65,718,32)
  tint.addColorStop(0,'#e5ada9');tint.addColorStop(1,'#f0dfd6')
  dot(76,731,37,paper);dot(76,731,32,tint)
  // 地上の暗い短冊。V659・542・575・515の明部の並び。未読の本文は描かない。
  const bands=['#c4bdaf','#a6a19b','#a39f99','#999493','#97918d','#b9b3ac','#aaa59e','#95908d','#a59f97','#a19b94']
  for(let j=0;j<bands.length;j++){
    const y=449+50*j
    // EV2 127.71、128.65、128.97秒。ガラスがのぞく丸端を地上の印刷部分だけで抜く。
    c.clearRect(264,y-23,240,46)
    c.fillStyle='#292627';c.beginPath();c.roundRect(272,y-16,224,32,16);c.fill()
    rect(288,y-3,192,6,bands[j])
  }
  // EV5・6の屋上。呼びボタンの間の白抜き図記号。
  rect(8,824,64,64,'#21212a');c.save();c.translate(40,856);wheel(paper);c.restore()
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map,alphaTest:.5})
}
function ringLandingSigns(root,b,print){
  // 局所 +Z が乗場向き。東側3基と西側等3基で違うガラスの前面から4mm。
  const east=b.id<=3,d=east?-.060:-.189
  for(const upper of [false,true]){
    const pos=[],uv=[],index=[],h=upper?b.h:0
    function face(x,y,z,w,height,s,t,sw,sh){
      const i=pos.length/3,l=x-w/2,r=x+w/2,lo=h+y-height/2,hi=lo+height
      pos.push(l,lo,z,r,lo,z,r,hi,z,l,hi,z)
      const u=s/512,v=1-t/1024,U=(s+sw)/512,V=1-(t+sh)/1024
      uv.push(u,V,U,V,U,v,u,v)
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
    // EV1 67.16秒・EV3 177.22秒。1〜3号機の屋上は左の細い戸枠に寄せる。
    const left=upper&&east?-1.12:-1.29
    // 印刷のない2か所はガラスを残す。中心高は既設と同じ。
    face(left,1.895,d,.44,.410,8,8,240,224)
    face(left,1.610,d,.44,.100,264,8+68*(b.id-1),240,54)
    face(left,1.003,d,.44,1.006,8,248,240,548)
    if(!upper){
      // 地上のみ。EV2 128.34秒と公式360°の扉右。閉鎖ベルトの札は含めない。
      for(let j=0;j<10;j++)face(east?1.08:1.26,1.586-.084*j,d,.40,.064,272,433+50*j,224,32)
    }else if(b.id===5||b.id===6){
      face(.703,b.sill+1.04,.012,.05,.05,8,824,64,64)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals()
    const m=new T.Mesh(g,print)
    m.name=upper?'屋上乗場の案内':'地上乗場の案内'
    root.add(m)
  }
}
function displays(g){
  const {c,map,mesh}=label(g,.66,1.797,-.718,.158,.34,Math.PI,112,240)
  const other=mesh.clone();other.position.x=-.66;g.add(other)
  for(const sign of [-1,1]){
    const replica=mesh.clone()
    replica.position.set(sign*(carW-.03),1.052,-1.65-sign*.24)
    replica.scale.set(.53,.56,1)
    replica.rotation.y=-sign*Math.PI/2
    g.add(replica)
  }
  let last
  return (floor,dir)=>{
    const state=floor*10+dir
    if(state===last)return
    last=state
    c.fillStyle='#10121b';c.fillRect(0,0,112,240)
    c.fillStyle='#f2f4ff';c.font='70px sans-serif';c.fillText(String(floor),56,86)
    if(dir)for(let j=-3;j<=3;j++){
      c.beginPath();c.arc(56+7*j,139+dir*(-12+Math.abs(j)*7),3.7,0,Math.PI*2);c.fill()
    }
    map.needsUpdate=true
  }
}
// かご内から扉を見たときの左右2枚の操作盤と、側壁の副操作盤。
function controls(s){
  function key(x,y,z,kind,side=0){
    const n=side?V(-side,0,0):V(0,0,-1)
    const along=side?V(0,0,side):V(-1,0,0)
    const p=V(x,y,z)
    const at=(u,h,d)=>p.clone().addScaledVector(n,d).addScaledVector(along,u).add(V(0,h,0))
    s.bar(p,at(0,0,.006),.026,metal)
    s.bar(at(0,0,.006),at(0,0,.009),.022,ivory,kind>0?kind+5:5)
    const stroke=(x,y,X,Y)=>s.bar(at(x,y,.010),at(X,Y,.010),.0017,black,0)
    if(kind===1){stroke(0,-.011,0,.011);stroke(-.005,.006,0,.011)}
    else if(kind===2){
      stroke(-.006,.008,0,.012);stroke(0,.012,.006,.008);stroke(.006,.008,-.007,-.01);stroke(-.007,-.01,.008,-.01)
    }else for(const j of [-1,1])for(const k of [-1,1])stroke(j*(kind===-1?.012:.002),0,j*(kind===-1?.002:.012),k*.007)
  }
  for(const side of [-1,1]){
    const x=side*.66
    s.box(x,1.09,-.697,.178,2.18,.033,silver,1)
    s.box(x,1.797,-.715,.164,.35,.004,screen)
    s.box(x,1.535,-.715,.073,.004,.003,iron)
    s.box(x,1.437,-.716,.061,.065,.004,ivory,1)
    s.box(x,1.437,-.722,.043,.045,.009,0xb73538)
    for(const f of [1,2])key(x,1.185+.09*(f-1),-.716,f)
    key(x+.038,.884,-.716,-1);key(x-.038,.884,-.716,-2)
    const a=side*(carW-.014),p=side*(carW-.028)
    s.box(a,1.052,-1.65,.028,.264,.645,silver,1)
    key(p,1.096,-1.65-.082*side,1,side);key(p,1.096,-1.65+.045*side,2,side)
    key(p,1.009,-1.65-.106*side,-1,side);key(p,1.009,-1.65-.017*side,-2,side)
    s.box(p,1.009,-1.65+.155*side,.02,.05,.046,0xb73538)
    s.box(p,1.142,-1.65+.19*side,.006,.004,.072,iron)
  }
}
function cabin(parent,mat,glass){
  const g=group(parent,'かご'),s=batch(),p=batch(),W=carW,D=front-back,M=(back+front)/2
  s.box(0,-.068,M+.034,2*W,.136,D+.068,0xd5d6d3,4)
  s.box(0,2.302,M,2*W,.07,D,iron,1)
  s.box(0,2.258,M,2*W-.065,.02,D-.045,ivory,2)
  s.box(0,2.174,front-.025,2*W,.148,.053,silver,1)
  // かご戸を手前の枠にのみ重ね、移動する戸先と段差を分ける。
  s.box(0,2.091,front-.008,1.10,.018,.044,iron)
  for(const side of [-1,1])s.box(side*.54,1.041,front-.008,.021,2.082,.044,iron)
  for(const side of [-1,1]){
    // 中央開き。扉は側壁より前の戸袋を通る。
    s.box(side*(W+half)/2,1.05,front-.014,W-half,2.10,.028,silver,1)
    const x=side*(W+.022)
    for(const z of [front-.039,back+.039])s.box(x,1.125,z,.044,2.25,.078,metal,1)
    s.box(x,.068,M,.044,.136,D-.156,metal,1)
    s.box(x,2.18,M,.044,.14,D-.156,silver,1)
    s.box(x,.867,M,.044,.10,D-.156,silver,1)
    s.box(x,.78,-1.65,.044,1.288,.86,0xc5c6c5)
    for(const j of [-1,1]){
      const end=j>0?front-.078:back+.078
      const z=-1.65+j*.43
      const length=Math.abs(end-z)
      p.box(x,.478,(z+end)/2,.01,.677,length,pane)
      p.box(x,1.514,(z+end)/2,.01,1.192,length,pane)
      s.box(x,1.125,z,.044,1.98,.044,silver,1)
    }
    p.box(x,1.765,-1.65,.01,.68,.82,pane)
    s.bar(V(side*1,.838,-2.614),V(side*1,.838,-.786),.022,silver)
    for(const z of [-2.53,-1.65,-.87])s.bar(V(side*W,.82,z),V(side*1,.83,z),.011,metal)
    p.box(side*(W-.03)/2,.472,back,W-.10,.62,.012,pane)
    p.box(side*(W-.03)/2,1.523,back,W-.10,1.205,.012,pane)
    s.box(side*(W-.037),1.124,back,.074,2.248,.05,metal,1)
  }
  for(const [y,h] of [[.08,.16],[.85,.14],[2.185,.125]])s.box(0,y,back,2*W-.148,h,.05,silver,1)
  for(const [y,h] of [[.47,.62],[1.52,1.20]])s.box(0,y,back,.073,h,.05,metal,1)
  s.bar(V(-1,.838,back+.095),V(1,.838,back+.095),.022,silver)
  for(const x of [-.89,0,.89])s.bar(V(x,.832,back),V(x,.838,back+.095),.011,metal)
  controls(s)
  const doors=[-1,1].map(sign=>leaf(g,mat,glass,sign,-.615,true))
  s.add(g,mat,'床・天井・手すり・操作盤');p.add(g,glass,'背面・側面窓')
  return {g,doors,display:displays(g)}
}
function bank(scene,light,b,steps,landingPrint){
  const root=group(scene,'大屋根リング EV'+b.id)
  root.position.set(b.x,0,b.z);root.rotation.y=-b.a-Math.PI/2
  const signals={value:V(0,1,0)},mat=material(light,false,signals),glass=material(light,true,signals)
  const east=b.id<=3?eastBank(root,b,mat,glass,steps,{batch,group,label,leaf,V},light):null
  const {lower,upper}=east??shaft(root,b,mat,glass,steps,light)
  ringLandingSigns(root,b,landingPrint)
  const car=east?.car??cabin(root,mat,glass)
  let ride,parked,offset=0
  function sample(now){return ride?ride.sample(now+offset):{y:parked??0,gap:0}}
  function start(choice,eye,time){
    const current=sample(time)
    if(parked===undefined&&!ride)current.y=choice.dir===1?0:b.h
    if(current.gap>0&&current.y!==(choice.dir===1?0:b.h))current.gap=0
    ride=elevatorTrip(choice,eye,time,current)
    offset=0
    return ride
  }
  function settle(trip,now,arrive){
    if(trip!==ride)return
    if(arrive){
      parked=ride.to
      offset=ride.done-now
    }else{
      parked=ride.from;ride=null;offset=0
    }
  }
  function update(p,now){
    const far=(p.x-b.x)**2+(p.z-b.z)**2
    if(parked===undefined&&!ride&&far<36)parked=p.y>b.h*.5?b.h:0
    const {y,gap}=sample(now)
    car.g.position.y=level(b,y,-1)
    for(const [pair,open] of [[lower,y===0],[upper,y===b.h],[car.doors,true]]){
      pair[1].position.x=open?gap*(b.half??half):0;pair[0].position.x=-pair[1].position.x
    }
    const t=now+offset
    const dir=ride&&t<ride.arrival?(t<ride.opening?-ride.dir:ride.dir):0
    const selected=ride&&t>=ride.ready+4&&t<ride.arrival?(ride.dir>0?2:1):0
    signals.value.set(y,y>b.h*.5?2:1,selected)
    car.display(signals.value.y,dir)
    if(ride&&t>ride.done+10){parked=ride.to;ride=null}
  }
  return {start,settle,update}
}
// 旧金網の2区間は roof-links の分岐柵に重なる。6号機の開口内の端面を含む16面。
function clearEntrance(ring,b){
  const net=ring.find(m=>m.userData.group===200)?.geometry
  if(net?.index.count!==199076*3)throw Error('屋上の柵を再照合してください')
  const v=net.attributes.position
  for(const f of [634,635,636,637,638,639,642,643,772,773,774,775,776,777,782,783]){
    for(let i=3*f;i<3*f+3;i++){
      const j=net.index.getX(i),x=v.getX(j)-b.x,z=v.getZ(j)-b.z
      if(Math.abs(x*b.c+z*b.s+.49)>.06||Math.abs(z*b.c-x*b.s)>3.84||Math.abs(v.getY(j)-13.10)>.60)
        throw Error('6号機の乗場の金網位置が変わりました')
    }
    net.index.array.fill(net.index.getX(3*f),3*f,3*f+3)
  }
  net.index.needsUpdate=true
}
export function ringElevators(scene,light,ring){
  const old=ring.find(m=>m.userData.group===203)?.geometry
  if(old?.index.count!==654*3)throw Error('昇降機の面構成が変わりました')
  const steps=ring.find(m=>m.userData.group===101)?.geometry
  if(steps?.index.count!==46251*3)throw Error('屋上の乗場を再照合してください')
  const banks=new Map(),landingPrint=ringLandingPrint()
  for(const b of sites){
    const {index,attributes:{position}}=old
    for(let i=b.first*3;i<(b.first+b.count)*3;i++){
      const j=index.getX(i)
      if(Math.hypot(position.getX(j)-b.x,position.getZ(j)-b.z)>5.4)throw Error('昇降機の位置を再照合してください')
    }
    // 同じメッシュのほかの号機や面番号を維持する。
    index.array.fill(index.getX(3*b.first),3*b.first,3*(b.first+b.count))
    index.needsUpdate=true
    if(b.id===6)clearEntrance(ring,b)
    banks.set(b,bank(scene,light,b,steps,landingPrint))
  }
  return {
    start:(choice,eye,now)=>banks.get(choice.b).start(choice,eye,now),
    settle:(trip,now,arrive)=>banks.get(trip.b).settle(trip,now,arrive),
    update:(p,t)=>{for(const station of banks.values())station.update(p,t)}
  }
}
