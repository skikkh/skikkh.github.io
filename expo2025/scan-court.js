import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {air,shade,vert,varying} from './light.js'
import {jellyClock} from './jelly-clock.js'

const V=(...args)=>new T.Vector3(...args)
const tau=Math.PI*2
const scanRims=[
  [-30.8263,129.6499,-31.6776,129.4909],
  [-23.2332,125.9582,-23.7401,125.2037],
  [-33.3162,134.1458,-33.7035,134.9143],
  [-25.4075,121.3991,-24.7623,120.7855]
]
const high=[[-23.5055,119.1984],[-38.4814,140.8134]]
const signs=[[-27.1403,125.8555]]

// 曲げたステンレス管の断面に沿うハイライト。掲示紙に建具の夜間点灯を適用しない。
function satin(light){
  return new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,
    fragmentShader:varying+air+shade+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(toolNormal);
      vec3 view=normalize(cameraPosition-P);
      vec3 r=reflect(-view,n);
      float facet=max(0.,dot(sun,n));
      float direct=facet*lightAt(P,n);
      float fall=1.-smoothstep(20.,56.,distance(P,cameraPosition));
      float land=smoothstep(-.15,.07,r.y);
      float shine=pow(max(0.,dot(r,sun)),65.)*direct;
      float bevel=pow(1.-abs(dot(n,view)),3.);
      float skyStrip=exp(-abs(r.y-.132)*12.);
      float power=max(night,after);
      vec3 ground=mix(vec3(.17,.185,.225),vec3(.44,.384,.37),-min(0.,r.y));
      vec3 sheen=mix(ground,atmosphere(r),land);
      vec3 daylight=col*(vec3(.215,.223,.246)+vec3(.321,.25,.19)*direct+.615*sheen);
      daylight+=vec3(1.,.948,.89)*col*(.91*shine+.425*skyStrip+.12*bevel)*fall;
      vec3 dim=col*(vec3(.084,.103,.161)+sheen*.167+vec3(.382,.313,.252)*skyStrip);
      gl_FragColor=vec4(haze(mix(daylight,dim,power),P),1.);
    }`})
}

// 周辺設備を整えたあとの面番号は読み込み順で変わる。3頂点と面数で一基ずつ照合。
function clearSurvey(ring,group,parts){
  const geo=ring.find(o=>o.userData.group===group)?.geometry
  if(!geo?.index)return false
  const p=geo.attributes.position,t=geo.index.array
  const matches=parts.map(()=>[])
  const within=(i,x,z,r)=>Math.abs(p.getX(i)-x)<=r&&Math.abs(p.getZ(i)-z)<=r
    &&(p.getX(i)-x)**2+(p.getZ(i)-z)**2<=r*r
  for(let j=0;j<t.length;j+=3){
    const a=t[j],x=p.getX(a)
    if(x< -39||x> -21||p.getZ(a)<118||p.getZ(a)>141.2)continue
    for(let k=0;k<parts.length;k++){
      const [u,v,r]=parts[k]
      if(within(a,u,v,r)&&within(t[j+1],u,v,r)&&within(t[j+2],u,v,r))matches[k].push(j)
    }
  }
  if(!parts.every((part,k)=>part[3]===matches[k].length))return false
  for(const set of matches)for(const j of set)t[j+1]=t[j+2]=t[j]
  geo.index.needsUpdate=true
  return true
}

// 撮影する人が支柱を押して円台の周囲を回る。台は回さない。
// 画面をつかんだ位置の高さで水平面との交点を追い、水平近くは手の横の移動を使う。
function handle(stands,camera,pointer){
  const eye=camera.position
  if(eye.x< -38||eye.x> -19||eye.z<116||eye.z>139)return
  const ray=new T.Raycaster()
  ray.setFromCamera(pointer,camera)
  let chosen=null,nearest=2.95
  const a=V(),b=V(),hit=V(),grip=V()
  for(const {arm} of stands){
    const angle=-arm.rotation.y
    const {x,y,z}=arm.position
    a.set(x+.884*Math.cos(angle),y+.27,z+.884*Math.sin(angle))
    b.copy(a);b.y=y+2.86
    const d=ray.ray.distanceSqToSegment(a,b,hit,grip)
    const dist=eye.distanceTo(hit)
    if(d>.255**2||dist>=nearest||dist<.1)continue
    // 柵または円台の向こう側から奥の柱を動かさない。
    if((eye.x-x)*(a.x-x)+(eye.z-z)*(a.z-z)<.18)continue
    nearest=dist
    chosen={arm,h:grip.y}
  }
  if(!chosen)return
  const {arm,h}=chosen,plane=new T.Plane(V(0,1,0),-h),point=V()
  const angle=q=>{
    ray.setFromCamera(q,camera)
    if(!ray.ray.intersectPlane(plane,point)||Math.abs(ray.ray.direction.y)<.09)return
    point.sub(arm.position)
    if(point.x**2+point.z**2<.09)return
    return Math.atan2(point.z,point.x)
  }
  let before=angle(pointer),last=pointer.x
  return p=>{
    const now=angle(p),dx=p.x-last
    const d=before===undefined||now===undefined?
      -dx*nearest*Math.tan(camera.fov*Math.PI/360)*camera.aspect/.884:now-before
    arm.rotation.y=(arm.rotation.y-T.MathUtils.clamp(Math.atan2(Math.sin(d),Math.cos(d)),-.45,.45))%tau
    last=p.x;before=now
  }
}

export function scanCourt(scene,light,ring,ground,reflect){
  const yard=new T.Group()
  yard.name='null² 北西のスキャンタワーと柵'
  scene.add(yard)
  const silver=0xc4c7ce,edge=0xe1e3e5,iron=0x6a6e72,black=0x14161a,charcoal=0x292a2c
  const steel=satin(light),matte=light.material(5,null,[1,1,1])
  const tube=batch(yard,steel,new T.CylinderGeometry(.5,.5,1,18))
  const metal=batch(yard,steel),flat=batch(yard,matte)
  const disc=batch(yard,matte,new T.CylinderGeometry(.5,.5,1,52))
  const glass=batch(yard,reflect,new T.PlaneGeometry(1,1))
  const stands=[],segments=[],circles=[]
  const line=(x,z,u,v,r)=>{
    const a=u-x,b=v-z
    segments.push([x,z,a,b,1/(a*a+b*b),r*r])
  }
  const ok=clearSurvey(ring,205,[...scanRims.map(([x,z],i)=>[x,z,1.29,i%2?202:201]),...high.map(([x,z])=>[x,z,.14,11])])
  if(ok)for(const [x,z,x1,z1] of scanRims){
    const y=ground(x,z)
    disc(x,y+.001,z,2.205,.058,2.205,charcoal)
    disc(x,y+.071,z,1.097,.085,1.097,black)
    disc(x,y+.116,z,1.085,.012,1.085,0xf8f8f8)
    disc(x,y+.124,z,1.056,.007,1.056,0x484a4d)
    for(let i=0;i<4;i++){
      const t=tau*i/4+.27
      flat(x+.841*Math.cos(t),y+.032,z+.841*Math.sin(t),.169,.004,.122,0x1f2022,-t)
    }
    circles.push([x,z,1.22**2])
    const arm=new T.Group()
    arm.name='null² 撮影用の可動支柱'
    arm.position.set(x,y,z)
    arm.rotation.y=-Math.atan2(z1-z,x1-x)
    yard.add(arm)
    const box=batch(arm,steel)
    box(.792,.063,0,.49,.049,.47,black)
    box(.803,.178,0,.405,.217,.303,0x0e1011)
    box(.803,.295,0,.413,.017,.304,iron)
    for(const side of [-1,1]){
      const u=side*.189
      box(.881,1.481,u,.147,2.792,.08,silver)
      box(.805,1.476,u,.009,2.779,.073,edge)
      box(.879,1.481,u-side*.043,.14,2.77,.009,0x282a2c)
      box(.958,1.482,u,.009,2.78,.066,iron)
      for(const h of [.125,.229])box(.658,h,u-side*.036,.026,.026,.012,0x54565b)
    }
    for(const h of [1.79,2.07,2.854])box(.878,h,0,.081,.065,.309,black)
    box(.854,2.61,0,.075,.171,.314,0x7e8285)
    box(.8,2.61,0,.054,.113,.115,black)
    box(.854,2.899,0,.213,.039,.442,silver)
    // TASKO 屋外2。下面を台の中心へ傾け、縁の内側に受光面を収める。
    const tilt=-.384,c=Math.cos(tilt),s=Math.sin(tilt)
    const head=(u,v,w,l,h,d,color)=>box(.789+c*u-s*v,2.986+s*u+c*v,w,l,h,d,color,0,0,tilt)
    head(0,0,0,.211,.054,.242,silver)
    head(0,-.034,0,.171,.014,.202,black)
    head(0,-.043,0,.138,.005,.169,0x353637)
    for(const side of [-1,1]){
      head(side*.096,-.038,0,.019,.022,.242,edge)
      head(0,-.038,side*.111,.173,.022,.02,edge)
      box(.832,2.655,side*.136,.041,.344,.014,black)
      box(.858,1.44,side*.136,.032,2.044,.014,black)
      box(.78,2.61,side*.069,.027,.143,.021,silver)
    }
    // TASKO屋外写真。中段左下の淡い角枠と内部の明暗。印字か映り込みかは特定できない。
    box(.828,1.904,0,.012,.221,.166,0xe6e3dc)
    box(.820,1.844,-.039,.003,.063,.068,0xa39f98)
    box(.818,1.844,-.039,.002,.048,.052,0xd1cbc0)
    box(.816,1.844,-.046,.002,.032,.014,0xaaa9a1)
    box(.816,1.84,-.028,.002,.018,.013,0xb7b4ac)
    box.add()
    stands.push({arm})
  }
  if(clearSurvey(ring,103,[[...signs[0],.54,14]])){
    const [[x,z]]=signs,t=Math.atan2(-.323845,.872816),c=Math.cos(t),s=Math.sin(t)
    const local=(fn,u,h,v,w,b,d,k)=>fn(x+c*u-s*v,h,z+s*u+c*v,w,b,d,k,-t)
    local(metal,0,1.346,-.039,.931,2.386,.266,silver)
    for(const side of [-1,1]){
      local(metal,.421*side,1.301,-.039,.036,2.481,.304,edge)
      local(metal,.343*side,.106,0,.07,.182,.093,iron)
      local(metal,.343*side,.032,0,.12,.027,.682,iron)
      local(flat,0,1.716,-.039+.14*side,.663,1.435,.021,0x11171c)
      local(metal,0,.621,-.039+.14*side,.646,.559,.02,edge)
      // 公式224下方。縦型表示の脚元、柵から見える面の左肩に館名、右に細い数行。
      if(side<0){
        const print=(x,y,w,h,k=0x93959a)=>local(flat,-x,y,-.194,w,h,.004,k)
        for(const x of [-.286,-.254,-.241,-.209,-.193,-.177])print(x,.817,.006,x>-.2?.072:.05,0x646469)
        print(-.27,.837,.029,.006,0x646469)
        print(-.225,.795,.029,.006,0x646469)
        print(-.162,.857,.012,.016,0x69696e)
        for(const [i,w]of [.307,.361,.335,.36,.247].entries())print(-.091+w*.5,.831-.027*i,w,.006)
      }
      local(flat,0,.926,-.039+.154*side,.045,.032,.016,charcoal)
      local(glass,0,1.717,-.039+.153*side,.649,1.414,1,0xffffff)
      local(glass,side*.366,1.345,-.039+.143*side,.064,2.34,1,0xffffff)
    }
    line(x-.46*c,z-.46*s,x+.46*c,z+.46*s,.278)
  }

  // 公式224の黒いパネルと背後の架台。面の映像内容は撮影時には読み取れない。
  {
    const c=-.3671,s=.9302,x=-22.474,z=130.929,t=-Math.atan2(s,c)
    const panel=(fn,u,h,v,w,b,d,k)=>fn(x+c*u-s*v,h,z+s*u+c*v,w,b,d,k,t)
    panel(flat,0,2.219,0,2.175,2.129,.127,0x252830)
    for(const u of [-.91,0,.91]){
      panel(metal,u,.639,-.023,.046,1.225,.04,silver)
      panel(metal,u,.074,-.023,.095,.092,.67,iron)
    }
    for(const h of [.411,.72,1.11])panel(metal,0,h,-.093,2.035,.036,.05,iron)
    for(const sign of [-1,1]){
      tube.bar(V(x,.705,z),V(x+sign*.91*c,1.1,z+sign*.91*s),.027,iron)
    }
    line(x-c*1.08,z-s*1.08,x+c*1.08,z+s*1.08,.233)
  }
  // 開幕前の晴天の画角に沿ったステンレスの自立柵。隣の曇天の撮影で同じ辺に
  // 一部ベルトのある箇所は二重にしない。脚の張出しも通行判定に含める。
  const X=(u,v)=>-27.243-.52815*u+.84915*v,Z=(u,v)=>121.0023+.84915*u+.52815*v
  const railEdges=[[-1.008,-.239],[1.08,.131],[3.394,.102],[5.677,-.03],[5.973,.142],[8.229,.017],[10.54,-.018],[12.911,.041]]
  for(let i=1;i<railEdges.length;i++){
    const [[a,b],[c,d]]=[railEdges[i-1],railEdges[i]]
    const ox=X(a,b),oz=Z(a,b)
    const len=Math.hypot(c-a,d-b)
    if(len<1)continue
    const tx=(X(c,d)-ox)/len,tz=(Z(c,d)-oz)/len
    const point=(u,h,v=0)=>V(ox+tx*u+tz*v,h,oz+tz*u-tx*v)
    const rail=(u,h,v,s,w=.043,k=silver)=>tube.bar(point(u,h),point(v,s),w,k)
    const r=.177,f=.049,end=len-f,top=1.132
    rail(f+r,top,end-r,top)
    rail(f,.864,end,.864)
    rail(f,.196,end,.196)
    const count=Math.max(5,Math.round((end-f)/.235))
    for(let j=1;j<count;j++){
      const u=f+(end-f)*j/count
      rail(u,.207,u,.872,.021,edge)
    }
    line(ox,oz,ox+len*tx,oz+len*tz,.185)
    for(const [u,k] of [[f,1],[end,-1]]){
      rail(u,.036,u,top-r)
      for(let j=0;j<7;j++){
        const ang=j*Math.PI/14,q=ang+Math.PI/14
        rail(u+k*r*(1-Math.cos(ang)),top-r*(1-Math.sin(ang)),u+k*r*(1-Math.cos(q)),top-r*(1-Math.sin(q)))
      }
      const toe=point(u,.047,-.318),heel=point(u,.047,.383)
      tube.bar(toe,heel,.05,silver)
      // 224-4、224-1。脚先の黒い口金は既設の支持管の両端にかぶせる。
      for(const [v,q] of [[-.318,1],[.383,-1]]){
        tube.bar(point(u,.047,v),point(u,.047,v+.042*q),.055,black)
      }
      line(toe.x,toe.z,heel.x,heel.z,.156)
      for(const v of [-.277,.342]){
        const {x,z}=point(u,0,v)
        tube(x,.012,z,.068,.068,.068,iron)
      }
    }
    // 224の柵。2枚は縦横比も透けて見える版面も異なる。
    if(i===3||i===5){
      const l=i===3?len*.549:len*.44,t=-Math.atan2(tz,tx)
      const sheet=(u,h,v,w,b,k,rot=0)=>{
        const {x,z}=point(l+u,h,v)
        flat(x,h,z,w,b,v===0?.004:.0008,k,t,0,rot)
      }
      sheet(0,i===3?.999:.863,0,.56,i===3?.254:.45,0xede9ec)
      // 224-0。上桟の両端寄りで紙を保持する細い黒い輪。
      if(i===3)for(const offset of [-.17,.272]){
        const u=l+offset
        tube.bar(point(u-.003,top),point(u+.003,top),.047,black)
        tube.bar(point(u,top-.016,-.016),point(u,1.10,-.003),.005,black)
      }
      for(const v of [-.003,.003]){
        // 同じ紙の表と、裏から透ける向き。文字の横軸を表から右向きに取る。
        const ink=v>0?0x706b71:0xb3abba,red=v>0?0xb42331:0xd899a5
        const stroke=(x,y,u,z,w=.005,k=ink)=>{
          sheet(-(x+u)/2,(y+z)/2,v,Math.hypot(u-x,z-y)+.002,w,k,Math.atan2(z-y,x-u))
        }
        if(i===3){
          sheet(.042,.992,v,.262,.027,red)
          for(const sign of [-1,1])sheet(-.089,.992+sign*.012,v,.069,.014,red,sign*.47)
          sheet(-.081,.992,v,.038,.033,red)
          // 224-0。上段の中央を通る縦画・左右の払いとゲート、下段の括弧と3群の濃淡。
          stroke(-.15,1.076,-.092,1.076)
          for(const x of [-.142,-.1])stroke(x,1.066,x,1.044)
          for(const h of [1.066,1.055,1.044])stroke(-.142,h,-.1,h,.004)
          stroke(-.121,1.083,-.121,1.027)
          for(const x of [-.148,-.094])stroke(-.121,1.045,x,1.029)
          stroke(-.061,1.08,-.075,1.05)
          stroke(-.069,1.063,-.026,1.063)
          stroke(-.044,1.063,-.056,1.032)
          for(const x of [-.037,-.025])stroke(x,1.085,x+.006,1.076,.005)
          stroke(-.007,1.055,.041,1.055)
          stroke(.068,1.081,.068,1.034,.006)
          stroke(.068,1.063,.097,1.052,.006)
          for(const a of [-1,1]){
            stroke(.084*a,.893,.088*a,.906,.004)
            stroke(.088*a,.906,.084*a,.919,.004)
          }
          // 未読箇所は横画の見える範囲だけを残す。
          const faint=v>0?0x959199:0xbab2bf
          for(const [x,h] of [[-.061,.014],[-.045,.022],[-.035,.013],[.001,.022],[.036,.012],[.051,.021],[.062,.013]]){
            sheet(-x,.904,v,.004,h,faint)
          }
          for(const [x,y,w] of [[-.056,.9,.018],[-.042,.909,.024],[0,.916,.035],[.007,.906,.009],[.046,.9,.023],[.053,.912,.018]]){
            sheet(-x,y,v,w,.003,faint)
          }
        }else{
          // 224-1。2枚目は桟を挟んだ縦長の紙。上部の丸い輪郭と下の細い行を分ける。
          const tone=v>0?0xb1a3b2:0xd8cbd6
          for(let j=0;j<14;j++){
            const a=j*tau/14,b=(j+1)*tau/14
            stroke(.124*Math.cos(a),.99+.079*Math.sin(a),.124*Math.cos(b),.99+.079*Math.sin(b),.018,tone)
          }
          for(const x of [-.073,-.031,.026,.064])stroke(x*.58,.956,x,1.014,.017,tone)
          stroke(-.051,.959,.047,.959,.019,tone)
          sheet(0,.897,v,.244,.011,tone)
          for(const [x,w] of [[-.121,.069],[-.046,.053],[.022,.069],[.083,.034]])sheet(x,.791,v,w,.006,tone)
          // 柵の外側で左下にだけ赤い縦2段が見える。上の白帯より手前。
          if(v<0){
            for(const y of [.711,.768])sheet(-.242,y,-.0058,.005,.031,0xbb7784)
            sheet(-.222,.768,-.0058,.005,.03,0xbb7784)
            sheet(-.232,.768,-.0058,.035,.005,0xbb7784,-.89)
            for(const a of [-1,1])sheet(-.228,.711+.008*a,-.0058,.025,.005,0xbb7784,.68*a)
          }
        }
        for(const edge of [-1,1])sheet(.221*edge,i===3?.995:.866,1.48*v,.071,i===3?.239:.431,0xfffcfa)
      }
    }
  }
  const posts=new Set()
  function stand([x,z],white){
    const y=ground(x,z),key=x+','+z
    if(!posts.has(key)){
      posts.add(key)
      const k=white?edge:black,h=white?.485:.944
      tube(x,y+.026,z,.36,.036,.36,k)
      tube(x,y+h*.5,z,white?.024:.051,h,white?.024:.051,k)
      tube(x,y+h,z,white?.037:.093,white?.04:.168,white?.037:.093,k)
      circles.push([x,z,.209**2])
    }
    return V(x,y+(white?.484:.906),z)
  }
  function belt(points,white=false){
    let last
    for(const p of points){
      const a=stand(p,white)
      if(last){
        if(white)tube.bar(a,last,.018,edge)
        else flat.bar(a,last,.012,black,.055)
        line(last.x,last.z,a.x,a.z,.183)
      }
      last=a
    }
  }
  belt([[-19.11,121.44],[-21.18,120.93],[-22.91,120.08]],true)
  belt([[-24.8,117.91],[-25.48,120.16],[-26.765,120.081]])
  belt([[-14.684,121.742],[-16.086,122.937],[-14.891,124.86]])
  belt([[-34.067,131.996],[-35.203,133.82],[-36.349,135.648],[-37.487,137.467]])
  // 225-0・1。門前の円錐の白帯は二段。奥の一本は従来の一段を保つ。
  const shell=new T.CylinderGeometry(.026,.169,.627,18,5)
  const cone=shell.toNonIndexed(),pos=cone.attributes.position
  shell.dispose()
  const colors=new Float32Array(pos.count*3)
  const levels=[.674,.537,.451,.373,.284,.047]
  for(let j=0;j<pos.count;j++){
    const h=pos.getY(j)+.3135
    const y=levels[Math.round((.627-h)*5/.627)]
    const f=(.026+.143*(.674-y)/.627)/(.026+.143*(.627-h)/.627)
    pos.setXYZ(j,pos.getX(j)*f,y,pos.getZ(j)*f)
  }
  for(let j=0;j<pos.count;j+=3){
    const h=(pos.getY(j)+pos.getY(j+1)+pos.getY(j+2))/3
    const white=h>.451&&h<.537||h>.284&&h<.373
    for(let i=j;i<j+3;i++)colors.set(white?[.935,.934,.91]:[.91,.205,.139],3*i)
  }
  cone.setAttribute('color',new T.BufferAttribute(colors,3))
  const plastic=light.material(5,null,[1,1,1],true)
  for(const [x,z] of [[-15.164,123.877],[-14.56,128.024]]){
    const y=ground(x,z)
    flat(x,y+.025,z,.426,.045,.426,0xb73d34)
    if(x===-15.164){
      const marker=new T.Mesh(cone,plastic)
      marker.name='北西門前の二段白帯'
      marker.position.set(x,y,z)
      yard.add(marker)
    }else for(let j=0;j<3;j++){
      const w=.302-.081*j
      tube(x,y+.151+j*.209,z,w,.209,w,j===1?0xe8e9e6:0xd7382a)
    }
    circles.push([x,z,.267**2])
  }
  if(ok)for(const [i,[x,z]] of high.entries()){
    const a=i===0?-.29:2.824,c=Math.cos(a),s=Math.sin(a)
    const block=(u,y,v,w,h,d,k,roll=0)=>metal(x+u*c-v*s,y,z+u*s+v*c,w,h,d,k,-a,0,roll)
    tube(x,2.161,z,.154,4.322,.154,silver)
    for(const y of [.217,.513,2.731,3.37,4.072])tube(x,y,z,.183,.045,.183,iron)
    block(.124,2.601,0,.143,.493,.171,iron)
    block(.228,3.348,0,.265,.48,.271,charcoal,-.351)
    block(.31,3.302,0,.125,.342,.236,black,-.351)
    block(.101,3.434,0,.215,.133,.164,silver)
    block(.18,3.91,-.111,.135,.321,.191,black)
    block(-.153,4.022,.036,.145,.336,.217,iron)
    block(.142,4.285,0,.811,.057,.647,silver,-.254)
    block(.15,4.322,0,.749,.022,.596,0x343844,-.254)
    block(.181,1.651,.028,.136,.208,.182,black)
    circles.push([x,z,.254**2])
  }
  metal.add();flat.add();tube.add()
  if(ok)disc.add()
  glass.add()
  const dial=jellyClock(scene,light)
  function blocked(x,z){
    if(z<109||z>142||x< -40||x> -13)return false
    if(dial.blocked(x,z))return true
    if(z<117)return false
    for(const [u,v,r] of circles)if((u-x)**2+(v-z)**2<r)return true
    for(const [u,v,a,b,inv,r] of segments){
      const dx=x-u,dz=z-v,t=Math.min(1,Math.max(0,(a*dx+b*dz)*inv))
      if((dx-t*a)**2+(dz-t*b)**2<r)return true
    }
    return false
  }
  let turned=0
  function update(eye){
    if(turned&&performance.now()-turned>115){light.nearChanged();turned=0}
    const {x,y,z}=eye
    yard.visible=(x+26)**2+y*y+(z-130)**2<189**2
    dial.update(eye)
  }
  function grab(camera,pointer){
    const turn=handle(stands,camera,pointer)
    if(!turn)return
    return next=>{turn(next);turned=performance.now()}
  }
  return {blocked,update,grab}
}
