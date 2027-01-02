import {record,within} from './ext-l-ink.js'
import {ledPar,sx300,cabinetFinish} from './stage-rig.js'
// ポップアップステージ 東外。設計図・会期中の点群による軸の復元は分担/東外ステージを参照。
// u は客席から右、v は客席側。高さは舞台床から。世界座標への変換は親で一度だけ行う。
import * as T from './lib/three.module.min.js'
import {stageParts} from './east-stage.js'

const rad=Math.PI/180,tau=2*Math.PI,s=Math.sin,c=Math.cos
const X=387.67,Z=-95.07,angle=84.9*rad,C=c(angle),S=s(angle),floor=.70
const V=(...p)=>new T.Vector3(...p)
const world=(u,y,v)=>[X+C*u-S*v,y,Z+S*u+C*v]
const centre=V(0,1.8,0),radius=5.1
const bearing=(az,alt)=>{
  const a=(az-84.9)*rad,h=alt*rad
  return V(s(a)*c(h),s(h),-c(a)*c(h))
}
const front=bearing(264.9,-24),side=bearing(19.05,-27.66),sky=bearing(149.67,36.15)
const openings=[
  [front,24*rad+Math.asin(1.7/Math.hypot(4.95,.036))+Math.atan2(.036,4.95)], [side,30.5*rad], [sky,21.65*rad]
]
const limits=openings.map(([n,h])=>[n,c(h)])
limits.push([V(0,-1,0),centre.y/radius])
const paint=0xc5c4bf,steel=0x999b9b,black=0x24242a
const cover=0x1f6f3f0,cedar=0x2d7a875,lens=0x3ffefcf,earth=0x466533e
const circle=(a,y,r)=>V(r*s(a),y,r*c(a))

// 3開口と足元はすべて同じ切断面で切る。深度・影にも穴を残す。
function intersect(a,b,x,y){
  return a.clone().lerp(b,x/(x-y))
}
function clip(face){
  for(const [n,limit] of limits){
    if(!face.length)break
    let prev=face.at(-1),x=prev.dot(n)-limit,poly=[]
    for(const p of face){
      const y=p.dot(n)-limit
      if((x>0)!==(y>0))poly.push(intersect(prev,p,x,y))
      if(y<=0)poly.push(p)
      prev=p;x=y
    }
    face=poly
  }
  return face
}
const pole=bearing(149.62,38.21),e=bearing(239.62,0),f=bearing(329.62,51.79)
const sweep=12.73*rad,phase=11.74*rad,step=tau/16
function frame(start,layer){
  const u=f.clone().multiplyScalar(c(start)).addScaledVector(e,s(start))
  const v=pole.clone().multiplyScalar(c(sweep)).addScaledVector(e,c(start)*s(sweep)*layer)
    .addScaledVector(f,-s(start)*s(sweep)*layer)
  return [u,v]
}
function ribs(base,mobile){
  // 天窓に近い斜軸の周りに16枚の円を回す。内外の半円を管径と当て板の厚み分離す。
  const cols=mobile?7:10,rows=mobile?92:132
  const skin=(p,r)=>{
    let edge=1
    for(const [n,limit] of limits)edge=Math.min(edge,Math.max(0,(limit-p.dot(n))*9))
    const q=p.clone().normalize().multiplyScalar(radius-(radius-r)*edge).add(centre)
    // 杉板の厚さ分、外皮の下端を足元の地面まで下ろす。
    if(p.y<=-centre.y/radius+1e-7)q.y=-.045
    return q
  }
  for(let i=0;i<16;i++){
    const start=phase+i*step
    // 1枚の膜の両端は同じ向きにねじれた外側の半円。放物線で膜の張りを近似。
    const seen=new Map()
    const point=p=>{
      if(!seen.has(p))seen.set(p,base.point(skin(p,p.r??radius),cover))
      return seen.get(p)
    }
    let prev
    for(let j=0;j<=rows;j++){
      const lat=(-74+146*j/rows)*rad
      const shift=Math.asin(Math.tan(lat)*Math.tan(sweep))
      const row=[]
      for(let k=0;k<=cols;k++){
        const t=k/cols,theta=start+t*step+shift
        const p=pole.clone().multiplyScalar(s(lat))
          .addScaledVector(e,c(lat)*s(theta)).addScaledVector(f,c(lat)*c(theta))
        p.r=radius-.076*4*t*(1-t)*c(lat)**2
        row.push(p)
        if(!k||!j)continue
        const face=clip([prev[k-1],prev[k],row[k],row[k-1]]).map(point)
        for(let q=2;q<face.length;q++)base.ids.push(face[0],face[q-1],face[q])
      }
      prev=row
    }
    for(const layer of [1,-1]){
      const [a,b]=frame(start,layer)
      const normal=a.clone().cross(b),R=layer===1?5.057:4.977
      let line=[],prev
      function end(){
        if(line.length>1)base.pipe(line,.03815,paint,normal,false,mobile?6:9)
        line=[]
      }
      for(let k=0;k<=rows;k++){
        const u=Math.PI*(k/rows-.5)
        const p=a.clone().multiplyScalar(c(u)).addScaledVector(b,s(u))
        let from=prev,to=p
        if(prev)for(const [n,limit] of limits){
          const x=from.dot(n)-limit,y=to.dot(n)-limit
          if(x>0&&y>0){from=null;break}
          if(x>0)from=intersect(from,to,x,y)
          else if(y>0)to=intersect(from,to,x,y)
        }
        if(from){
          if(!line.length)line.push(from.clone().multiplyScalar(R).add(centre))
          line.push(to.clone().multiplyScalar(R).add(centre))
        }else end()
        prev=p
      }
      end()
    }
  }
  // 床際の水平リング。内外の管の中間に置き、2か所の出入口を除く。
  const foot=Math.sqrt(5.017**2-centre.y**2)
  const [main,back]=openings.slice(0,2).map(([n,h])=>{
    const mid=Math.atan2(n.x,n.z)
    const half=Math.acos((radius*c(h)+centre.y*n.y)/(Math.hypot(n.x,n.z)*Math.sqrt(radius**2-centre.y**2)))
    return [mid-half,mid+half]
  })
  for(const [a,b] of [[back[1],main[0]],[main[1],back[0]+tau]]){
    const count=Math.ceil((b-a)*42)
    base.pipe(Array.from({length:count+1},(_,i)=>circle(a+i*(b-a)/count,-.004,foot)),.03815,paint,V(0,1,0))
  }
  // 正面・演者口・天窓の平鋼 50×150。外端に雨樋。
  for(const [axis,h] of openings){
    const across=V(0,1,0).cross(axis).normalize(),up=axis.clone().cross(across)
    const extent=axis===sky?Math.PI:Math.acos((-centre.y/radius-axis.y*c(h))/(up.y*s(h)))
    const n=Math.ceil(extent*45)
    let prev
    const gutter=[]
    for(let j=0;j<=n;j++){
      const a=extent*(2*j/n-1),u=up.clone().multiplyScalar(c(a)).addScaledVector(across,s(a))
      const corner=(r,offset)=>centre.clone().addScaledVector(axis,r*c(h)-offset*s(h)).addScaledVector(u,r*s(h)+offset*c(h))
      const row=[corner(4.95,-.036),corner(5.1,-.036),corner(5.1,.014),corner(4.95,.014)]
      if(prev)for(let k=0;k<4;k++){
        const l=(k+1)%4
        base.quad(prev[k],prev[l],row[l],row[k],k===0?0xbbb9b0:0xe2e1dc)
      }
      gutter.push(corner(5.105,.015))
      prev=row
    }
    base.pipe(gutter,.012,steel,axis,false,6)
  }
}

// 06OC95893Dの暗部12群（舞台を正面から見て左から）。支持管はその上を通る。
// 納入予定14灯のうち、床際の2灯は会期写真を優先。照準は姿勢からの推定。
const positions=[
 [-3.547,1.405,4.218,.47,-.19],[-3.182,2.056,4.19,.14,-.86],
 [-2.633,2.70,4.214,.48,-.35],[-2.138,3.208,4.178,.13,-.88],
 [-1.487,3.58,4.202,.24,-.42],[-.797,3.766,4.18,-.14,-.61],
 [.153,3.819,4.194,-.06,-.57],[.996,3.726,4.203,-.57,-.47],
 [1.985,3.285,4.185,.05,-.76],[2.647,2.73,4.191,-.61,-.33],
 [3.232,2.036,4.213,-.64,-.55],[3.589,1.221,4.216,-.77,-.29]
]
const edgeLight=[3.69,2.58],monitor=[3.37,1.87]
function fixtures(m,near){
  const elevation=4.468,extent=76.8*rad,R=3.891
  const bar=(t,dh=0)=>circle(t,elevation+dh,R)
  const arc=Array.from({length:85},(_,i)=>bar((i/42-1)*extent))
  const up=V(0,1,0)
  m.pipe(arc,.024,steel,up)
  near.pipe(arc.map(q=>q.clone().add(V(0,.027,0))),.006,0x656360,up,false,4)
  // 吊り元は外皮に穴を開けず内側の鋼管で止める。
  for(let j=0;j<16;j++){
    const [u,v]=frame(phase+j*step,-1)
    const h=(elevation-centre.y)/4.977
    if(Math.hypot(u.y,v.y)<h)continue
    for(const sign of [-1,1]){
      const t=Math.atan2(v.y,u.y)+sign*Math.acos(h/Math.hypot(u.y,v.y))
      if(c(t)<0)continue
      const p=centre.clone().addScaledVector(u,4.977*c(t)).addScaledVector(v,4.977*s(t))
      const a=Math.atan2(p.x,p.z)
      if(Math.abs(a)>extent+.025||limits.some(([axis,b])=>p.clone().sub(centre).dot(axis)>4.977*b))continue
      const end=bar(T.MathUtils.clamp(a,-extent,extent))
      m.tube(p,end,.015,steel)
      const tangent=v.clone().multiplyScalar(c(t)).addScaledVector(u,-s(t))
      near.tube(p.clone().addScaledVector(tangent,-.038),p.clone().addScaledVector(tangent,.038),.045,steel)
      near.tube(end.clone().add(V(0,-.039,0)),end.clone().add(V(0,.039,0)),.032,steel)
      near.tube(end.clone().add(V(0,-.046,0)),end.clone().add(V(0,-.039,0)),.016,black,6)
    }
  }
  for(const [x,z,y,dx,dz] of positions){
    const a=Math.atan2(x,z),barAxis=V(c(a),0,-s(a))
    const aim=V(dx,-1,dz).normalize()
    ledPar(m,near,V(x,y,z),aim,bar(a),barAxis,lens,true)
  }
  for(const sign of [-1,1]){
    const x=sign*5.18,z=3.84
    m.tube(V(x,-.71,z),V(x,1.118,z),.031,0x636365)
    m.box(V(x,-.686,z),.42,.032,.42,steel)
    sx300(m,near,V(x,1.385,z),V(-.09*sign,-.063,1),0)
    for(const [h,w]of [[.036,.052],[.8,.043],[1.097,.055]])
      near.tube(V(x,h-.05,z),V(x,h+.05,z),w,black,9)
    near.pipe([V(x,.04,z-.035),V(x,.876,z-.035),V(x,1.103,z-.057),V(x,1.186,z-.16),V(x,1.348,z-.152)],.008,black,V(1,0,0),false,5)
    const [mx,mz]=monitor,[ex,ez]=edgeLight
    // 側面の返しは床のくさび形の台。通路側へ照明をはみ出させない。
    m.box(V(sign*mx,.03,mz),.285,.058,.49,black,sign*.41)
    sx300(m,near,V(sign*mx,.191,mz),V(-.88*sign,.69,-.44),sign)
    const footing=V(sign*ex,.029,ez)
    m.box(footing,.285,.055,.247,black,sign*.46)
    ledPar(m,near,V(sign*ex,.216,ez),V(-sign*.87,.79,-.37),V(sign*ex,.065,ez),V(0,0,1),lens,true)
    const cord=[[ex,ez],[ex+.129,ez-.043],[ex+.259,ez-.17],[ex+.318,ez-.39],[mx+.27,mz+.105],[mx,mz]]
    near.pipe(cord.map(([u,v])=>V(u*sign,.013,v)),.009,black,up,false,6)
  }
}

const stairAngle=-30*rad,along=s(stairAngle),across=c(stairAngle)
const stairs=(x,y,z)=>V(across*x+along*z,y,across*z-along*x)
const treeBed=(x,z)=>((.834*(x-3.02)+.552*(z+2.02))/1.05)**2+
  ((.552*(x-3.02)-.834*(z+2.02))/1.86)**2

// 会期中の地表断面。前端の木段をよけて盛土を閉じる。
const toes=[9.9,9.6,9.4,9.1,8.85,8.8,8.76,8.7,8.4,7.7,6.25,6.5,
  6.54,6.4,6.96,7.69,8.48,8.47,8.37,7.7,8.25,8.34,8.95,9.47]
function edge(a){
  const k=(a*24/tau+36)%24,j=Math.floor(k)
  return T.MathUtils.lerp(toes[j],toes[(j+1)%24],k-j)
}
function bank(a,r){
  const t=Math.max(0,Math.min(1,(r-4.89)/(edge(a)-4.89)))
  return -.041-.69*Math.pow(t,1.48)
}
// 舞台の前の土手の、会場の座標での位置。木の階段の上なら最後の値が偽（植え込みは ext-common-s-electric-beds.js）。
export function frontBank(a,r){const p=circle(a,bank(a,r),r);return [...world(p.x,floor+p.y,p.z),edge(a),Math.abs(across*p.x-along*p.z)>.95]}
// 演者口から背面へ続く通路。点群の手すり側の縁から各断面を取る。
// 各行は左端の u, v, 周辺舗装からの高さ、右端へのベクトル。
const route=[
  [-4.72,-1.97,.70,.88,-.26],[-4.57,-2.97,.69,.93,.04],[-4.55,-4.54,.639,.94,.01],
  [-4.48,-5.52,.576,.93,.17],[-4.18,-6.52,.507,.90,.27],[-3.82,-7.52,.449,.89,.29],
  [-3.51,-8.52,.391,.92,.22],[-3.34,-9.55,.341,.94,.08],[-3.30,-10.52,.294,.94,-.03],
  [-3.39,-11.56,.24,.93,-.16],[-3.65,-12.55,.18,.88,-.34],[-4.20,-13.51,.126,.78,-.55],
  [-4.97,-14.34,.073,.63,-.70],[-5.97,-14.98,.023,.42,-.84],[-6.19,-15.08,.005,.41,-.85]
]
function slope(m){
  const rows=route.map(([x,z,h,u,v])=>{
    const point=(k,y)=>V(x+u*k,h-floor+y,z+v*k)
    return [point(-1,-h-.01),point(0,0),point(1,0),point(2,-h-.01)]
  })
  const heights=[]
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    for(let j=0;j<3;j++)m.quad(a[j],b[j],b[j+1],a[j+1],j===1?0x7acaeaa:earth)
    for(const [p,q,r] of [[a[1],b[1],b[2]],[a[1],b[2],a[2]]]){
      const u=q.clone().sub(p),v=r.clone().sub(p),det=u.x*v.z-u.z*v.x
      heights.push([p,u,v,det,r===a[2]])
    }
    if(i>12)continue
    m.tube(a[1].clone().add(V(0,-.04,0)),a[1].clone().add(V(0,.82,0)),.018,0x474544)
    for(const h of [.58,.82]){
      const dy=V(0,h,0)
      m.tube(a[1].clone().add(dy),b[1].clone().add(dy),.021,steel)
    }
    if(i===12)m.tube(b[1],b[1].clone().add(V(0,.82,0)),.018,0x474544)
  }
  return heights
}
function platform(m){
  // 杉板 40×180。床の外径は10m、膜と接する部分は内周に沿って納める。
  const outline=[],bed=[]
  for(let i=0;i<160;i++){
    const t=i*tau/160
    const lip=1-T.MathUtils.smoothstep(Math.min(Math.min(t,tau-t)-.71,Math.abs(t-4.29)-.45),0,.074)
    const r=4.59+.41*lip
    outline.push(new T.Vector2(r*s(t),r*c(t)))
    const p=V(0.94*c(t),0,1.77*s(t))
    bed.push(new T.Vector2(2.96+.834*p.x+.552*p.z,-1.98+.552*p.x-.834*p.z))
  }
  // 中庭の長軸は円周の接線方向。
  const face=T.ShapeUtils.triangulateShape(outline,[bed])
  const ids=[...outline,...bed].map(p=>m.point(V(p.x,0,p.y),cedar))
  for(const [a,b,d] of face)m.ids.push(ids[a],ids[d],ids[b])
  for(const loop of [outline,bed])for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length]
    m.quad(V(a.x,0,a.y),V(a.x,-.04,a.y),V(b.x,-.04,b.y),V(b.x,0,b.y),cedar)
  }
  const origin=V(0,-.044,0)
  const divs=240
  for(let j=0;j<divs;j++){
    const a=j*tau/divs,b=(j+1)*tau/divs
    const q=(t,k)=>{
      const r=k?4.89+(edge(t)-4.89)*(k-1)/10:4.43
      const p=circle(t,bank(t,r),r)
      if(p.z< -2&&p.x< -2.2&&r>4.95){
        const routeX=-2.87-1.2*T.MathUtils.smoothstep(-9.5,-5,p.z)
        const room=T.MathUtils.smoothstep(.42,1.15,Math.abs(p.x-routeX))
        p.y=Math.min(p.y,(p.z+2)*.075-.056+.61*room)
      }
      const gap=Math.abs(across*p.x-along*p.z)
      if(p.z>2&&gap<.51&&r>4.95)p.y=Math.min(p.y,-.72+T.MathUtils.smoothstep(gap,.33,.51)*.69)
      return p
    }
    const i=m.point(origin,earth)
    m.point(q(a,0),earth);m.point(q(b,0),earth)
    m.ids.push(i,i+1,i+2)
    for(let k=0;k<=10;k++)m.quad(q(a,k),q(b,k),q(b,k+1),q(a,k+1),earth)
  }
  for(let k=1;k<=4;k++){
    const y=-.14*k,z=4.85+.3*k
    m.box(stairs(0,y-.023,z),.75,.046,.3,0x6d7aa7d,-stairAngle)
    m.box(stairs(0,y-.095,z+.125),.748,.098,.05,0x6a3724b,-stairAngle)
    if(k===1)m.box(stairs(0,-.09,4.989),.75,.11,.03,0x6ad7750,-stairAngle)
    m.box(stairs(0,y+.001,z+.11),.74,.002,.025,0xbfb8a9,-stairAngle)
  }
}

// 株立ちと下草。点群で判別できる幹・樹冠の広がりに収め、葉単位の姿勢は表示近似。
function greenery(m,mobile){
  let state=114
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const bark=0x564738
  const tones=[0x547682c,0x570872d,0x5537125,0x5385020,0x56b8038,0x58b9b44]
  function tuft(p,r,h,count){
    for(let i=0;i<count;i++){
      const a=tau*random(),k=r*Math.sqrt(random()),v=h*(.15+.85*random())*(1-.34*k/r)
      const end=p.clone().add(circle(a,v,k))
      const mid=p.clone().lerp(end,.55)
      m.tube(p,end,.004,bark,3,.001)
      for(let j=0;j<5;j++){
        const t=a+j*2.4,base=mid.clone().lerp(end,j/5)
        const tip=base.clone().add(circle(t,random()*.128-.048,.065+.088*random()))
        const shoulder=base.clone().lerp(tip,.42),width=V(.029*c(t),random()*.023,-.029*s(t))
        m.quad(base,shoulder.clone().add(width),tip,shoulder.sub(width),tones[Math.floor(random()*tones.length)])
      }
    }
  }
  for(const [x,z,h,w,offset] of [[2.96,-1.67,6.58,.61,.35],[2.63,-2.32,6.97,.59,-.59],[3.53,-1.6,5.74,.43,.64],[2.45,-2.24,5.62,.51,-.4]]){
    const root=V(3.02+.552*offset,-.05,-1.99+.834*offset)
    const top=V(x,h,z),mid=root.clone().lerp(top,.43)
    mid.x+=.08;mid.z-=.08
    m.tube(root,mid,.042,0x887565,8,.026)
    m.tube(mid,top,.027,0x918273,7,.008)
    for(let j=0;j<9;j++){
      const a=j*2.4+h
      const p=mid.clone().lerp(top,j/11)
      const q=p.clone().add(circle(a,.58+random()*.43,w*(.34+.66*random())))
      const b=q.clone().sub(centre)
      if(b.length()>4.36&&b.normalize().dot(sky)<.967)continue
      m.tube(p,q,.017,0x6e614d,6,.005)
      tuft(q,.34,.46,mobile?12:23)
    }
  }
  for(let j=0;j<45;j++){
    const a=tau*random(),l=.84*Math.sqrt(random()),u=.95*l*s(a),v=1.74*l*c(a)
    const p=V(3.02+.834*u+.552*v,-.044,-2.02+.552*u-.834*v)
    tuft(p,.28,.34+1.14*random(),mobile?9:17)
  }
}

const rotated=v=>[C*v.x-S*v.z,v.y,S*v.x+C*v.z]
// 閉場時の投影。文字幅と送りは7月の正面映像45〜94秒を半円の縁に沿って計測。
// 線は実際の鋼管と吊り具の位置に残し、読めた範囲の案内を1枚のマップで組む。
function closingText(){
  const c=document.createElement('canvas')
  c.width=2048
  c.height=64
  const ctx=record(c)
  ctx.fillStyle='#000'
  ctx.fillRect(0,0,c.width,c.height)
  ctx.fillStyle='#fff'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='500 50px "Hiragino Sans","Yu Gothic",sans-serif'
  const jp='ご来場ありがとうございました。また来てね。'
  for(let i=0;i<jp.length;i++)ctx.fillText(jp[i],64+60*(i+(i>=15?.341:0)),33,55)
  ctx.font='bold 54px Arial,sans-serif'
  const en='Thank you for'
  for(const [i,u]of [23.72,24.4,25.05,25.68,26.29,0,27.29,27.96,28.65,0,29.57,30.09,30.68].entries()){
    if(u)ctx.fillText(en[i],64+60*u,33,41)
  }
  const tex=new T.CanvasTexture(c)
  tex.flipY=false
  tex.minFilter=T.LinearMipmapLinearFilter
  return tex
}

function finish(light){
  const m=light.material(9,null,[1,1,1],true)
  m.uniforms.farewell={value:-1}
  m.uniforms.tex.value=closingText()
  m.fragmentShader='uniform float farewell;\n'+m.fragmentShader.replace('if(any(isnan(result))',`
    vec2 uvStage=mat2(${C},${-S},${S},${C})*(P.xz-vec2(${X},${Z}));
    float stageRadius=length(uvStage);
    vec3 shell=normalize(vec3(P.x-${X},P.y-2.5,P.z+${-Z}));
    if(U.x>.5&&U.x<1.5){
      // 内外2列の鋼管が白い膜に落とす影。斜軸上で管の中心線からの距離を求める。
      float lat=dot(shell,vec3(${rotated(pole)}));
      float phase=atan(dot(shell,vec3(${rotated(e)})),
                       dot(shell,vec3(${rotated(f)})))-${phase};
      float twist=asin(clamp(lat*${Math.tan(sweep)}/sqrt(max(.001,1.-lat*lat)),-1.,1.));
      vec2 gap=abs(fract((phase+vec2(-twist,twist))*(16./tau)+.5)-.5)*2.*sqrt(max(.0,1.-lat*lat));
      float aa=min(.15,.46*length(fwidth(P)));
      float outer=1.-smoothstep(.019,.057+aa,gap.x);
      float inner=1.-smoothstep(.009,.073+aa,gap.y);
      float seam=1.-smoothstep(.019,.125+aa,gap.x);
      float facing=step(0.,dot(view,shell));
      float glow=sat(.31+.69*dot(shell,sun));
      vec3 white=vec3(.93,.918,.93);
      float sunSide=dot(n,sun);
      float swell=sat(dot(n-shell,sun)*3.6+.5);
      vec3 skySide=vec3(.402,.425,.488)+white*(.12*shell.y+.292*sunSide+.105*swell)+.18*result;
      vec3 lining=white*(.60+.24*glow)+result*.165;
      vec3 fabric=mix(lining,skySide,facing);
      // 使用中の12灯を実測と同じ角度で投影し、照明のない位置に影を増やさない。
      float bars=exp(-abs(P.y-5.168)*14.)*smoothstep(.55,1.12,uvStage.y);
      float spot=exp(-abs(P.y-4.89)*7.)*smoothstep(.55,1.12,uvStage.y);
      float axisAngle=atan(uvStage.x,uvStage.y);
      vec4 distLamp=abs(vec4(axisAngle)-vec4(${positions.slice(0,4).map(([x,z])=>Math.atan2(x,z).toFixed(5)).join(',')}));
      distLamp=min(distLamp,abs(vec4(axisAngle)-vec4(${positions.slice(4,8).map(([x,z])=>Math.atan2(x,z).toFixed(5)).join(',')})));
      distLamp=min(distLamp,abs(vec4(axisAngle)-vec4(${positions.slice(8).map(([x,z])=>Math.atan2(x,z).toFixed(5)).join(',')})));
      float pitch=min(min(distLamp.x,distLamp.y),min(distLamp.z,distLamp.w))*3.83;
      float lamps=spot*(1.-smoothstep(.035,.147+aa,pitch));
      float shadow=.087*bars+.103*lamps;
      float sunlit=smoothstep(.59,.96,sunSide);
      fabric*=1.-.113*inner-.14*seam+outer*(.045+.15*sunlit)-shadow*facing*.69;
      vec3 warm=mix(vec3(.806,.724,.702),vec3(.751,.615,.619),facing);
      warm*=.839+.143*shell.y+.042*shell.z+.021*shell.x;
      warm*=1.-.58*outer-.32*inner*(1.-outer)-shadow*facing;
      warm+=vec3(.02,.025,.061)*outer;
      result=mix(fabric*(1.-after*.5),warm+result*.066,power);
      if(farewell>=0.&&facing<.5){
        result*=vec3(.588,.52,.443);
      }else if(farewell>=0.){
        // 球の開口軸は客席側に24度下向き。開口に正対した座標へ戻して測る。
        vec3 way=normalize(vec3(uvStage.x,P.y-2.5,uvStage.y));
        float toward=dot(way.yz,vec2(-.40673664,.91354546));
        float rise=dot(way.yz,vec2(.91354546,.40673664));
        float az=atan(way.x,rise);
        float edge=acos(clamp(toward,-1.,1.))-.77687;
        float cover=smoothstep(.12,.41,way.z)*smoothstep(-.02,.37,way.y+.15);
        float f=clamp(farewell,0.,94.);
        float running=step(44.5,f);
        float glowTime=1.-smoothstep(42.1,42.9,f)+smoothstep(44.1,44.9,f);
        float a=az-.038+.157*(f-45.);
        vec2 st=vec2((64.+60.*a/.27)/2048.,.50-(edge-.103)/.238);
        vec2 aaSign=max(fwidth(st),vec2(.00004));
        float ink=texture2D(tex,clamp(st,vec2(.0),vec2(1.))).r;
        ink*=1.-smoothstep(.46,.52+aaSign.y,abs(st.y-.5));
        // 色と境界の密度を膜上に近似。上側と下側は別々に遮光する。
        vec2 pat=way.xy+way.z*vec2(.2,-.12);
        float drift=sin(f*.74+pat.y*6.)*.4;
        vec2 h=pat*vec2(24.,29.)+vec2(1.4*sin(pat.y*33.+drift),1.34*cos(pat.x*29.6-drift));
        float den=sin(h.x)+.78*cos(h.y)+.48*sin(1.82*h.y+.68*h.x);
        float hue=sin(h.x*.52-h.y*.49+way.z*8.+.36*drift);
        vec3 paper=vec3(.718,.73,.704);
        vec3 color=mix(vec3(.249,.358,.652),vec3(.592,.251,.283),smoothstep(-.15,.08,hue));
        vec3 spots=mix(paper,color,smoothstep(-.353,-.042,den));
        vec2 washCoord=way.xy*vec2(7.2,8.8)+.17*vec2(sin(1.9*way.z+f*.5),drift);
        float wet=sin(1.4*washCoord.x+washCoord.y)*.42+cos(washCoord.y*1.6-washCoord.x+.66*drift);
        vec3 cool=mix(vec3(.232,.402,.419),vec3(.646,.694,.692),smoothstep(-.68,.1,way.x));
        vec3 frontLight=mix(cool,vec3(.77,.51,.166),smoothstep(.33,.67,way.x));
        vec3 first=mix(vec3(.102,.047,.074),mix(color,frontLight,smoothstep(-.233,.031,wet)),smoothstep(-1.15,-.85,wet));
        first*=.923+.047*sin(washCoord.x+3.*washCoord.y+drift*1.43);
        float strip=1.-smoothstep(.214,.242,edge);
        vec3 message=mix(spots,mix(paper,vec3(.39,.331,.274),ink),strip);
        vec3 lightSheet=mix(first,message,running);
        lightSheet*=1.-.74*outer-.48*inner*(1.-outer)-.13*seam;
        float support=1.-smoothstep(.008,.026+aa,abs(P.y-5.21));
        float fixture=1.-smoothstep(.085,.138+aa,length(vec2(pitch,P.y-4.89)));
        lightSheet*=1.-.68*max(support,fixture)*smoothstep(.10,.80,way.z);
        result=mix(result,lightSheet+result*.03,cover*glowTime);
      }
    }else if(U.x>1.5&&U.x<2.5){
      float plank=uvStage.y/.18;
      float pixel=max(.002,fwidth(plank));
      float groove=(1.-smoothstep(.006,.012+.48*pixel,abs(fract(plank+.5)-.5)))*min(1.,.044/pixel);
      float fiber=dot(texture2D(wood,vec2(uvStage.x*.13,uvStage.y*.62)).rgb,vec3(.24,.56,.20));
      float falloff=exp(-dot(uvStage-vec2(0.,.6),uvStage-vec2(0.,.6))*.12);
      float stepLight=1.-smoothstep(4.5,6.7,stageRadius);
      vec3 lit=base*vec3(1.25,1.07,.972)*(.56+.77*falloff)*(.32+.68*stepLight);
      result=mix(result*.70+base*vec3(.34,.37,.425),lit+result*.05,power);
      result*=(.666+.50*fiber)*(.958+.055*fract(sin(floor(plank+.5)*51.2)*1447.));
      result*=1.-.55*groove*(1.-smoothstep(.4,1.3,fwidth(plank)))*max(0.,n.y);
      if(farewell>=0.){
        float fore=uvStage.y+3.36;
        float core=exp(-abs(uvStage.x+.35)*(18./(1.+.45*abs(fore)))-1.64*abs(fore));
        result=result*vec3(.26,.221,.211)+max(n.y,0.)*smoothstep(.0,.18,fore)*core*vec3(.78,.83,.92);
      }
    }else if(U.x>9.5){
      ${cabinetFinish}
    }else if(U.x>7.5&&U.x<8.5){
      result=vec3(4.1,4.3,4.5)*(.06+.94*smoothstep(.38,.8,dot(n,view)));
    }else if(U.x>2.5&&U.x<3.5){
      if(farewell<0.)result+=vec3(3.5,3.08,2.72)*power*(.19+.81*pow(sat(dot(n,view)),3.));
    }else if(U.x>3.5&&U.x<4.5){
      float lawn=smoothstep(2.,5.,-uvStage.y);
      result*=mix(vec3(.89,.91,.95),vec3(.48,.86,.34),lawn)*(.35+1.12*sampleGrit.g);
      result+=base*power*vec3(.16,.095,.058)*exp(-1.35*abs(stageRadius-4.9));
    }else if(U.x>6.5){
      float joint=1.-smoothstep(.002,.007+fwidth(P.z)*.5,abs(fract(uvStage.y*5.)-.5)*.2);
      result*=(.79+.25*sampleGrit.g)*(1.-.22*joint);
    }else if(U.x>5.5){
      float grainStep=texture2D(wood,vec2(uvStage.x*.42,uvStage.y*1.6+P.y)).r;
      result=(result*.87+base*(.13+.23*power))*(.8+.31*grainStep);
    }else if(U.x>4.5){
      result+=base*mix(vec3(.28,.31,.26),vec3(.22,.145,.071),power)*(1.-smoothstep(4.,5.,stageRadius));
    }else{
      result*=.81+.17*abs(n.y);
      result+=base*(vec3(.115,.071,.05)*power+.058*(1.-power));
    }
    if(any(isnan(result))`)
  within(m,'tex',m.uniforms.tex.value.image,{flip:false})
  return m
}

// 7月の退場時だけ見える床置きの発光部と箱、脇の三脚。実写の足元幅から近似した。
function closingGear(group,material){
  const m=stageParts(),caseColor=0x202124,steel=0x2d292c
  const x=-.35,z=-3.66
  m.box(V(x,.14,z),1.01,.27,.55,caseColor)
  m.box(V(x,.388,z-.016),.63,.25,.414,steel)
  for(const dx of [-.416,.416])m.box(V(x+dx,.055,z+.018),.067,.11,.57,0x141117)
  m.tube(V(x,.301,z+.19),V(x,.304,z+.31),.161,0x181920,14)
  m.tube(V(x,.304,z+.311),V(x,.304,z+.319),.103,0x8fff7ee,14)
  const t=V(1.37,.74,-3.69)
  for(let i=0;i<3;i++){
    const b=(2*i+.56)*Math.PI/3
    m.tube(t,V(1.37+.36*s(b),.012,-3.69+.36*c(b)),.015,steel,6)
  }
  m.tube(t,V(1.37,1.026,-3.69),.024,steel)
  m.tube(V(1.435,1.03,-3.82),V(1.30,1.05,-3.55),.139,black,12)
  m.box(V(-1.78,.385,-3.19),.455,.77,.39,0x95918c)
  m.box(V(-1.78,.828,-3.19),.5,.126,.395,0x994725)
  const mesh=m.mesh(group,material,'東外・閉場案内の床置き機材')
  mesh.visible=false
  return mesh
}
function atGear(u,v){
  return Math.abs(u+.35)<.724&&Math.abs(v+3.66)<.513||Math.hypot(u-1.37,v+3.69)<.524||
    Math.abs(u+1.78)<.46&&Math.abs(v+3.19)<.433
}

function access(heights,x,z,closing){
  const dx=x-X,dz=z-Z
  if(dx*dx+dz*dz>310)return
  const u=C*dx+S*dz,v=C*dz-S*dx,r=Math.hypot(u,v)
  const run=along*u+across*v,width=Math.abs(across*u-along*v)
  if(width<.345&&run>=5&&run<6.2)return floor-.14*(1+Math.floor((run-5)/.30))
  if(width<.345&&run>=6.2&&run<6.63)return 0
  if(closing&&atGear(u,v))return false
  if(r<4.49){
    if(treeBed(u,v)<1.32||Math.hypot(Math.abs(u)-monitor[0],v-monitor[1])<.526||Math.hypot(Math.abs(u)-edgeLight[0],v-edgeLight[1])<.429)return false
    return floor
  }
  if(width<.345&&run>4.4&&run<5)return floor
  if(v< -1.5&&v> -16&&u< -2&&u> -6.3){
    for(const [p,a,b,det,second] of heights){
      const x=u-p.x,z=v-p.z,i=(x*b.z-z*b.x)/det,j=(z*a.x-x*a.z)/det
      if(i< -1e-7||j< -1e-7||i+j>1.0000001)continue
      if(v>=-14.34&&(second?i+j:j)<.14)return false
      return p.y+floor+i*a.y+j*b.y
    }
    if(r<4.96&&u< -3.65&&v< -1.75&&v> -2.6)return floor
  }
  if(Math.hypot(Math.abs(u)-5.18,v-3.84)<.37||r<edge(Math.atan2(u,v)))return false
}

// B0-0 は PLATEAU の区画0のうち venue 114。共通のメッシュに同居する東ゲート等は残す。
export function clearOuterStage(meshes){
  for(const m of meshes){
    if(m.userData.group!==0)continue
    const g=m.geometry,venue=g.attributes.venue.array,ids=g.index.array,keep=[]
    for(let i=0;i<ids.length;i+=3)
      if(venue[ids[i]]!==114)keep.push(ids[i],ids[i+1],ids[i+2])
    if(keep.length!==ids.length)g.setIndex(keep)
  }
}

export function outerStage(scene,light,guide,mobile){
  const group=new T.Group()
  group.name='ポップアップステージ 東外'
  group.position.set(X,floor,Z)
  group.rotation.y=-angle
  const item=guide.find(o=>o.code==='B0-0')
  if(item)Object.assign(item,{
    door:[world(-6.58,1.67,17.45),world(mobile?.86:.46,1.67,0)],fov:mobile?48:41,rise:.13
  })
  const base=stageParts(),plants=stageParts(),material=finish(light)
  ribs(base,mobile)
  platform(base)
  const heights=slope(base)
  const trim=stageParts()
  fixtures(base,trim)
  base.mesh(group,material,'東外・リングと外皮膜、杉板、階段、照明と音響')
  greenery(plants,mobile)
  plants.mesh(group,material,'東外・中庭と前面の植栽')
  const detail=trim.mesh(group,material,'東外・半円の継手、吊具と舞台機器の背面')
  scene.add(group)
  const gear=closingGear(group,material)
  let started=-1
  function update(camera,seconds){
    const p=camera.position,dist=(p.x-X)**2+(p.z-Z)**2+(p.y-3.1)**2
    detail.visible=dist<(mobile?24:44)**2
    const cue=material.uniforms.farewell
    // 閉場案内は時刻バー最終枠の観察例。通常夜景と水上ショーの時間は分離する。
    if(!light.closing||dist>90**2){
      gear.visible=false
      started=-1
      cue.value=-1
      return
    }
    if(started<0||seconds<started){
      if(dist>42**2||p.y>24){cue.value=-1;return}
      started=seconds
    }
    // 時刻を切り替えた瞬間に歩行者の足元へ機材を置かない。
    if(!gear.visible){
      const dx=p.x-X,dz=p.z-Z
      gear.visible=!atGear(C*dx+S*dz,C*dz-S*dx)
    }
    cue.value=Math.min(94,seconds-started+1)
  }
  return {access:(x,z)=>access(heights,x,z,gear.visible),group,update}
}
