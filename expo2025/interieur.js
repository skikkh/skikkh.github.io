// P12 入場中にだけ読み込む。france.js と共通の右手座標 (u,y,v)、単位 m。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {treads,titles,readings} from './parcours.js'
import {drop,turn,tint,lower,zones} from './sillage.js'
import {bistroFloor,terrace,bistroTables,chairReach} from './france-walk.js'

const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1)
const O=V(212.86933,0,-12.182596),angle=Math.atan2(.8733853,-.4870299)
export const hall=(x,y,z)=>V(x,y,z).applyAxisAngle(Y,angle).add(O)
const pi=Math.PI,tau=2*pi,H=5.6642,F=.104
const limit=T.MathUtils.clamp
const at=(x,z,y=H)=>V(x,y,z)
const curve=(arr,y=H)=>new T.CatmullRomCurve3(arr.map(q=>at(q[0],q[1],q[2]??y)))
const link=(nodes,n=32,y=H)=>curve(nodes,y).getSpacedPoints(n)
const riserStart=5.8,riserEnd=-4.8
const track=-56.89
const decline=x=>F+(H-F)*limit((x-riserEnd)/(riserStart-riserEnd),0,1)
const trunkZ=-43.15
const sphere=V(-9.05,4.98,-47.48)
const island=V(-8.22,F,-70.42)
const crook=[[-7.63,-22],[-7.7,-24],[-8.43,-26.7],[-7.85,-28.35],[-4.16,-28.89],[-3.02,-29.8],[-2.99,-32.5],[-1.62,-34.73],[1.18,-35.35],[4.88,-33.21],[6.64,-33.02],[8.14,-34.44],[8.47,-37.77],[7.59,-41.55],[6.36,-43.06],[4.48,trunkZ]]
const bridge=link(crook,108)
const theatre=link([[-4.91,-50.35],[-4.1,-51.89],[-2.82,-52.02],[-.56,-51.17],[1.45,-50.72],[3.46,-50.88],[5.9,-51.96],[7.69,-53.57],[8.25,-55.08],[7.52,-56.48],[6.7,track]],58)
function path(){
  // 階段は二連目の踊り場まで。38本の段鼻を基準に目線だけを平滑化。
  const a=[at(-6.46,7.35,0),at(-4.12,7.94,0),...treads.slice(0,20).map(p=>V(...p))]
  const places=[]
  const mark=name=>places.push({name,i:a.length-1})
  const add=(p,n=16,y=H)=>a.push(...link([[a.at(-1).x,a.at(-1).z,a.at(-1).y],...p],n,y).slice(1))
  add([[4.86,6.8],[5.34,5.55],[5.12,4.16],[4.17,3.05],[3.24,2.69]],16,2.971)
  a.push(...treads.slice(20).map(p=>V(...p)))
  mark('二つ目の踊り場')
  add([[-5.12,2.6],[-5.81,1.89],[-5.89,.24]])
  mark('鼓動')
  add([[-5.71,-1.12],[-5.58,-3.14],[-6.31,-4.48],[-6.46,-5.72],[-6.2,-7.54]])
  mark('赤い糸')
  add([[-5.2,-9.49],[-2.57,-10.1],[-1.46,-11.04],[-1.38,-13.2],[-2.24,-14.11],[-4.82,-15.03],[-7.52,-16.98],[-7.64,-18.91]],36)
  mark('展示導入部')
  add([[-7.44,-20.32],crook[0]])
  a.push(...bridge.slice(1,24));mark('空中回廊')
  a.push(...bridge.slice(24,71));mark('光のカーテン')
  a.push(...bridge.slice(71))
  add([[3.32,trunkZ],[2.54,-42.98]])
  mark('ワードローブ')
  add([[1.06,-41.51],[-.77,-41.47],[-2.37,-42.81],[-3.7,trunkZ],[-5.7,-43.12]],26)
  mark('吹き抜け')
  add([[-6.95,-43.38],[-5.64,-44.59],[-4.87,-46.37],[-4.77,-48.33],[-4.91,-50.35]],23)
  a.push(...theatre.slice(1,20));mark('曲面シアター')
  a.push(...theatre.slice(20),at(riserStart,track));mark('下り乗り口')
  a.push(at(riserEnd,track,F));mark('降り口')
  add([[-6.21,track],[-7.79,-57.23],[-8.12,-58.63],[-8.12,-60.86]],17,F)
  mark('奇跡の庭')
  add([[-10.04,-60.99],[-12.48,-61.43],[-14.12,-63.81],[-15.34,-66.59],[-15.42,-68.03],[-13.6,-71.64],[-12.00,-73.52],[-9.97,-74.12]],43,F)
  mark('オリーブの木')
  add([[-6.45,-74.17],[-4.27,-73.56],[-1.3,-68.97],[-.93,-67.15],[-2.24,-64.53],[-4.18,-61.68],[-5.77,-60.98]],45,F)
  mark('庭の回廊')
  // 庭から地上階へ。旧経路の点・距離は変えず、既存の終端に接続する。
  add([[-8.31,-60.93],[-10.87,-61.14],[-11.99,-60.87],[-12.19,-59.97]],17,F)
  mark('庭から再入館')
  add([[-12.19,-57.16],[-12.05,-54.41],[-11.04,-53.9],[-8.75,-53.92]],23,F)
  mark('アルザスの地層')
  add([[-5.9,-53.92],[-2.09,-53.82],[-.91,-52.63],[-.85,-50.68]],24,F)
  mark('円形の展示室')
  add([[-1.83,-48.34],[-1.61,-46.42],[-.15,-45.69],[1.96,-46.44],[3.57,-47.14],[5.11,-47.16]],32,F)
  mark('ディオール入口')
  add([[7.49,-47.36],[8.50,-46.04],[8.19,-43.35],[7.42,-41.26],[6.31,-39.07]],32,F)
  mark('白い展示室')
  add([[5.54,-37.63],[4.05,-36.41],[2.72,-35.21],[.44,-34.46]],22,F)
  mark('光の幕の下')
  add([[-1.48,-35.01],[-3.29,-35.42],[-5.84,-34.23],[-6.41,-32.54],[-5.37,-31.07],[-3.12,-29.63]],34,F)
  mark('列島の展示空間')
  add([[-3.08,-28.17],[-4.24,-27.46],[-5.68,-26.42],[-5.76,-24.47]],20,F)
  mark('展示廊下')
  add([[-5.76,-20.65],[-5.41,-18.17],[-4.41,-16.20],[-5.09,-14.77],[-7.57,-14.54]],30,F)
  mark('退館通路')
  add([[-9.67,-14.54],[-11.72,-14.54,.083],[-12.84,-14.54,0]],16,F)
  mark('展示出口')
  add([[-13.36,-14.53],[-14.12,-14.02],[-14.26,-12.07],[-14.16,-9.18]],19,0)
  mark('売店脇')
  add([[-14.03,-6.07],[-14.5,-2.26],[-15.26,1.2],[-15.32,5.9],[-15.21,10.28],[-14.55,11.94],[-12.62,12.72]],54,0)
  mark('広場へ')
  const d=[0]
  for(let i=1;i<a.length;i++)d.push(d[i-1]+a[i].distanceTo(a[i-1]))
  places.unshift({name:'階段前',i:0})
  for(const q of places)q.s=d[q.i]
  const length=d.at(-1)
  function point(s){
    s=limit(s,0,length)
    let lo=0,hi=d.length-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(s<d[mid])hi=mid
      else lo=mid
    }
    return a[lo].clone().lerp(a[hi],(s-d[lo])/(d[hi]-d[lo]))
  }
  return {point,places,length}
}
const walk=path()
export const route=walk.places.map(({name,s})=>({name,s}))
export const length=walk.length
// 徐行時は隣の折り返しを先に向かず、壁越しに別の部屋を見ない。
// 注視点は展示物の会場内座標。見学カメラの動きだけを補間する。
const between=(x,a,b)=>{
  const k=limit((x-a)/(b-a),0,1)
  return k*k*(3-2*k)
}
export function viewpoint(s,eye=1.58){
  const foot=walk.point(s),p=foot.clone().addScaledVector(Y,eye)
  const v=walk.point(s+1.95).sub(walk.point(s-1.42)).normalize()
  v.y*=.58
  let yaw=Math.atan2(v.x,-v.z),pitch=Math.atan2(v.y,Math.hypot(v.x,v.z)),fov=65
  function face(a,b,c,d,tx,ty,tz,lens=65){
    if(s<=a||s>=d)return
    const k=between(s,a,b)*between(s,d,c)
    const x=tx-p.x,z=tz-p.z,delta=Math.atan2(x,-z)-yaw
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*k
    pitch+=(Math.atan2(ty-p.y,Math.hypot(x,z))-pitch)*k
    fov+=(lens-fov)*k
  }
  face(24.7,27.9,29.7,31.4,-5.89,H+1.38,-4.8)
  face(33,35,37,39.2,-4.58,H+1.39,-12.51,69)
  face(54,55.3,58,61.5,-7.72,H+1.45,-26)
  face(93,96,99.2,102,-1.5,H+1.8,trunkZ,76)
  face(106,110.3,115.2,119.1,sphere.x,sphere.y,sphere.z,92)
  face(120.5,123.7,127,130.3,3.4,H+1.45,-49.45,74)
  face(135,137.8,145,149,-4.8,2.1,track)
  face(151,152.4,155.4,159,-8.1,1.88,-61.8,74)
  // 六角水盤を回る。近くなると樹冠を見上げ、足元の水面も残す。
  const dist=Math.hypot(p.x-island.x,p.z-island.z)
  const far=between(dist,4,8.7)
  face(154.8,157,199,202,island.x,3.28+.66*far,island.z,94-20*far)
  // 下階では壁を抜けずに見える範囲で展示に視線を向ける。
  face(211.48,214.56,215.56,217.72,-7.12,1.672,-54.805,70)
  face(222,224.9,226,229,-.35,2.55,-47.92,73)
  // 入口から展示を順に見るときだけ、いまいる側を起点に視線を連続して移す。
  if(s>232&&s<268){
    const stops=[[232,75,1,71],[234.8,46,0,75],[236.3,32,-10,69],[237.94,43,-7,72],
      [240.22,97,-9,68],[242.66,131,8,79],[244.26,159,10,80],[246.34,218,-4,78],
      [247.18,232,-5,72],[249,194,1,69],[251.89,142,0,78],[252.64,141,-1,70],
      [255.2,181,4,87],[258.19,171,-2,86],[260.15,170,0,82],[261.1,192,0,82],
      [263.15,264,-2,85],[263.58,266,-3,81],[267.45,69,-1,74],[268,55,-2,73]]
    const j=stops.findIndex(a=>a[0]>=s)
    const a=stops[j-1],b=stops[j],f=between(s,a[0],b[0]),t=between(s,232,233.7)*between(s,268,266.67)
    const blend=i=>a[i]+(b[i]-a[i])*f
    const dest=blend(1)*pi/180-yaw
    yaw+=Math.atan2(Math.sin(dest),Math.cos(dest))*t
    pitch+=(blend(2)*pi/180-pitch)*t
    fov+=(blend(3)-fov)*t
  }
  face(269.4,272.3,273.5,275.8,-4.22,1.62,-23.89)
  face(285.7,288.32,289,291,-11.72,1.39,-14.54)
  face(295,298,299.05,302.2,-11.733,1.35,-10.36)
  face(316,322.8,330,334,-4,3.4,8,75)
  const h=3.3*Math.cos(pitch)
  const t=p.clone().add(V(Math.sin(yaw)*h,3.3*Math.sin(pitch),-Math.cos(yaw)*h))
  return {p:hall(...p.toArray()).toArray(),t:hall(...t.toArray()).toArray(),foot:foot.toArray(),fov}
}
export const views=[
  ['階段前',[-6.46,1.58,7.35],[1,4,6.88]],
  ['鼓動',[-5.89,H+1.58,.24],[-5.89,H+1.38,-4.8]],
  ['赤い糸',[-6.21,H+1.58,-7.19],[-4.58,H+1.39,-12.51]],
  ['展示導入部',[-7.44,H+1.58,-20.32],[-7.5,H+1.68,-25.18],79],
  ['空中回廊',[-8.38,H+1.58,-26.37],[-4.37,H+1.42,-29.26]],
  ['光のカーテン',[.94,H+1.58,-35.29],[5.31,H+2,-34.93]],
  ['ワードローブ',[2.87,H+1.64,trunkZ],[-1.5,H+2.03,trunkZ]],
  ['吹き抜け',[-4.96,H+1.58,-44.48],[-9.05,4.43,-47.48],90],
  ['曲面シアター',[.47,H+1.58,-50.89],[3.7,H+1.54,-50.32]],
  ['下り乗り口',[5.8,H+1.58,track],[-3.35,3.41,track]],
  ['降り口',[-7.83,F+1.58,-57.33],[-8.15,2.31,-64.12],71],
  ['奇跡の庭',[-8.1,1.68,-60.86],[-8.22,4.06,-70.42],72],
  ['オリーブの木',[-14.12,1.68,-63.81],[-8.22,4.31,-70.42],76],
  ['庭の回廊',[-1.3,1.68,-68.97],[-7.78,4.03,-69.86],86],
  ['庭から再入館',[-12.19,1.684,-59.97],[-12.11,1.593,-54.39]],
  ['アルザスの地層',[-8.75,1.684,-53.92],[-7.255,1.672,-54.786],69],
  ['円形の展示室',[-.85,1.684,-50.68],[-.35,2.35,-47.92],79],
  ['ディオール入口',[5.11,1.684,-47.16],[7.14,1.478,-49.075],74],
  ['白い展示室',[6.31,1.684,-39.07],[8.77,2.18,-44.72]],
  ['光の幕の下',[.44,1.684,-34.46],[-1.28,1.765,-32.165],76],
  ['列島の展示空間',[-3.12,1.684,-29.63],[-8.768,1.842,-32.115],75],
  ['展示廊下',[-5.76,1.684,-24.47],[-5.37,1.67,-20.28]],
  ['退館通路',[-7.57,1.684,-14.54],[-11.72,1.39,-14.54]],
  ['展示出口',[-12.84,1.58,-14.54],[-14.21,1.58,-11.27]],
  ['売店脇',[-14.16,1.58,-9.18],[-12.11,1.59,-10.61]],
  ['広場へ',[-12.62,1.58,12.72],[-6.25,2.5,10.42]]
].map(([name,eye,aim,fov=65])=>({name,p:hall(...eye).toArray(),t:hall(...aim).toArray(),fov,s:route.find(q=>q.name===name).s}))

const black=0x10101a,wall=0x171829,iron=0x4c4e60,brass=0xc58b45,caseBrown=0x3e231a
const metal=1,lamp=2,glass=3,screen=4,led=5,tile=6,chamber=7,ivory=8,violet=9,leaf=10,bark=11,garden=12,rail=13,mirror=14
const dark=0x252539
function batch(){
  const p=[],c=[],uv=[],i=[]
  function vert(a,col,k=0,f=1){
    c.push(col>>16&255,col>>8&255,col&255)
    uv.push(k,f)
    return p.push(...a.toArray())/3-1
  }
  function face(a,b,c,d){i.push(a,b,c,a,c,d)}
  function quad(a,b,c,d,col,k,f){face(...[a,b,c,d].map(q=>vert(q,col,k,f)))}
  function block(o,x,y,z,col,k,f){
    const base=p.length/3
    for(let j=0;j<8;j++)vert(o.clone().addScaledVector(x,j&1?.5:-.5).addScaledVector(y,j&2?.5:-.5).addScaledVector(z,j&4?.5:-.5),col,k,f)
    for(const [a,b,c,d]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])face(base+a,base+b,base+c,base+d)
  }
  function box(x,y,z,w,h,d,col,k,f){block(V(x,y,z),V(w,0,0),V(0,h,0),V(0,0,d),col,k,f)}
  function rod(a,b,r,col,k,n=7,end=r,f=1){
    const h=b.clone().sub(a).normalize(),x=h.clone().cross(Math.abs(h.y)<.9?Y:X).normalize(),z=h.clone().cross(x)
    const s=p.length/3
    for(let j=0;j<n;j++){
      const t=tau*j/n
      const v=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(z,Math.sin(t))
      vert(a.clone().addScaledVector(v,r),col,k,f)
      vert(b.clone().addScaledVector(v,end),col,k,f)
      const u=s+2*j,w=s+2*((j+1)%n)
      face(u,w,w+1,u+1)
      if(j>0&&j<n-1)i.push(s,w,u,s+1,u+1,w+1)
    }
  }
  function panel(a,b,h,d,col,k,f){
    const w=b.clone().sub(a),v=w.clone().cross(Y).normalize().multiplyScalar(d)
    block(a.clone().lerp(b,.5).addScaledVector(Y,h*.5),w,V(0,h,0),v,col,k,f)
  }
  function finish(root,m,name,points=false){
    if(!p.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(!points)g.setIndex(i)
    g.computeBoundingSphere()
    const mesh=points?new T.Points(g,m):new T.Mesh(g,m)
    mesh.name=name
    root.add(mesh)
    return mesh
  }
  return {vert,face,quad,block,box,rod,panel,finish,i}
}
function up(p,y){return p.clone().addScaledVector(Y,y)}
function lateral(path,j){
  return path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).cross(Y).normalize()
}
function offset(path,d){return path.map((p,j)=>p.clone().addScaledVector(lateral(path,j),d))}
function deck(B,line,width,col=dark,k=0){
  const l=offset(line,width/2),r=offset(line,-width/2)
  for(let j=1;j<l.length;j++)B.quad(l[j-1],l[j],r[j],r[j-1],col,k)
}
function stroke(B,line,r,c,k,n=6){
  for(let j=1;j<line.length;j++)B.rod(line[j-1],line[j],r,c,k,n)
}
function outline(B,id,x,y,z,width,col){
  const [w,h,loops]=titles[id]
  for(const rings of loops){
    const vectors=rings.map(row=>row.map(([u,v])=>new T.Vector2(u,v)))
    const faces=T.ShapeUtils.triangulateShape(vectors[0],vectors.slice(1))
    const front=[],back=[]
    for(const points of vectors){
      const n=front.length
      for(const p of points){
        const pt=V(x+(p.x/w-.5)*width,y+(.5*h-p.y)/w*width,z)
        front.push(B.vert(pt,col,lamp,1.52))
        back.push(B.vert(pt.clone().addScaledVector(Z,-.031),0x883434,metal))
      }
      for(let i=0;i<points.length;i++){
        const a=n+i,b=n+(i+1)%points.length
        B.face(front[a],front[b],back[b],back[a])
      }
    }
    for(const [a,b,c] of faces)B.i.push(front[a],front[b],front[c])
  }
}
function group(root,name){
  const g=new T.Group()
  g.name=name
  root.add(g)
  return g
}
function room(root,mat,name,make){
  const g=group(root,name),B=batch(),G=batch()
  make(B,G,g)
  B.finish(g,mat.body,name)
  G.finish(g,mat.glass,name+' ガラス')
  return g
}
function materials(light){
  const u={orbTop:{value:V()},orbBottom:{value:V()},core:{value:0},orbTint:{value:V(1,1,1)},wallTint:{value:V()},returnGlow:{value:V()},advance:{value:0},pulse:{value:V(.76,.35,.56)},night:light.uniforms.night,after:light.uniforms.after,
    ink:{value:null},specularMap:{value:null},ready:{value:0},tablePlane:{value:-100},wineTime:{value:0},pixelHeight:{value:720}}
  const head=`
    varying vec3 P,W,C;
    varying vec2 K;
    varying vec4 projected;
    uniform vec3 pulse,orbTint,wallTint,returnGlow,orbTop,orbBottom;
    uniform float core,tablePlane;
    uniform float night,after;
  `
  const vertexShader=head+`
    uniform float pixelHeight,advance;
    void main(){
      P=position;C=color;K=uv;
      if(uv.x==15.){
        P.x-=advance*0.37857143;
        P.y-=(clamp(uv.y+advance+.5,0.,28.)-clamp(uv.y+.5,0.,28.))*.19857857;
      }
      vec4 w=modelMatrix*vec4(P,1.);
      W=w.xyz;
      projected=projectionMatrix*viewMatrix*w;
      gl_Position=projected;
      gl_PointSize=clamp(.051*pixelHeight*projectionMatrix[1][1]/max(.2,projected.w),1.5,24.);
    }`
  const fragmentShader=head+`
    uniform sampler2D ink;
    uniform sampler2D specularMap;
    uniform float ready,wineTime;
    float bell(vec3 p){return exp(-dot(p,p));}
    float joint(float u,float w){
      float a=abs(fract(u+.5)-.5),d=max(fwidth(u),.00001);
      return clamp((w-a)/d+.5,0.,1.)*min(1.,2.*w/d);
    }
    float h(vec3 p){return fract(dot(fract(p*.173),fract(p.zyx*.751)+33.3));}

// 岩の凹凸と吊り照明の周りで動く反射光を別々の縮尺で計算する。
      float pigment(vec3 p){
        vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
        vec3 x=vec3(1.,0.,0.),y=x.yxz,z=x.zyx;
        return mix(mix(mix(h(a),h(a+x),b.x),mix(h(a+y),h(a+y+x),b.x),b.y),
                   mix(mix(h(a+z),h(a+z+x),b.x),mix(h(a+z+y),h(a+z+y+x),b.x),b.y),b.z);
      }
      float ripples(vec3 p){
        vec3 t=vec3(.021,.029,-.012)*mod(wineTime,650.);
        float a=pigment(p*2.9+t),b=pigment(p*6.6-t.yzx+a*.86);
        float d=(a+.54*b)-.81;
        return .243+.284*a+.148*b+.224*exp(-d*d*53.)+.181*pigment(p*10.)+.092*pigment(p*27.);
      }
      // 円形の壁の光。灯具が当たる場所の間から、筋が左右の下へ扇状に広がる。
      float strand(vec2 q){
        float a=atan(q.x,1.5-q.y),l=length(vec2(q.x,q.y-1.5));
        vec3 t=vec3(.011,-.017,.013)*mod(wineTime,900.);
        vec3 c=vec3(a*6.2+.42*pigment(vec3(q*2.1,2.7)),l*1.5,q.x*.21);
        float w=pigment(c*vec3(1.35,1.2,1.)+t);
        return .42*pigment(c*vec3(1.9,1.8,1.)+w*.8+t)+.34*pigment(c*vec3(4.6,3.5,1.)-w*.7+t.yzx)+.24*pigment(c*vec3(10.3,7.1,1.)+w);
      }
      vec3 stratum(vec3 p){
        const float pitch=4.511;
        float s=atan(p.z+47.91,p.x+.25)*3.59/pitch,i=floor(s),x=(s-i)*pitch,y=p.y-3.72;
        float side=smoothstep(.39,.61,x/pitch),grain=mix(strand(vec2(x,y)),strand(vec2(x-pitch,y)),side);
        float reach=min(x,pitch-x);
        float pool=exp(-pow((reach-1.05)/.82,2.)-pow((p.y-3.3+.42*(reach-1.05))/.8,2.));
        pool=max(pool,.17*exp(-pow((reach-1.7)/1.25,2.)-pow((p.y-2.35)/1.1,2.)));
        float top=1.-smoothstep(3.95,4.6,p.y),foot=smoothstep(-.3,1.75,p.y);
        float level=(.32+.42*foot)*(.78+.4*grain)*(.22+.78*top);
        float flow=pool*(.3+.95*smoothstep(.22,.82,grain));
        return C*level+vec3(.60,.335,.23)*flow*(.45+.55*flow);
      }
      // 売店の床で、什器の足元に落ちる陰り。
      float under(vec2 c,vec2 r){return exp(-8.*length(max(abs(P.xz-c)-r,0.)));}
    void main(){
  if(P.y<tablePlane)discard;
#ifdef BULBS
  vec2 q=gl_PointCoord*2.-1.;
        float r=dot(q,q);
        if(r>1.)discard;
        gl_FragColor=vec4(C*pulse*(.58+1.86*exp(-8.*r))*(.83+.27*pigment(.9*P+wineTime*.24)),K.y*(1.-r)*1.19);
      #else
        vec3 v=normalize(cameraPosition-W);
        vec3 n=normalize(cross(dFdx(W),dFdy(W)));
        vec3 r=reflect(-v,n);
        float k=floor(K.x+.5);
        float rim=pow(1.-abs(dot(n,v)),3.);
        float sky=max(night,smoothstep(.18,.85,after));
        float soft=.42+.36*abs(n.y)+.25*abs(n.x-.34*n.z);
        vec3 light=C*soft;
        float alpha=1.;
        float band=pow(max(0.,1.-abs(r.y-.57)),13.);
        vec3 cool=vec3(.08,.12,.56);
        if(k<.5||k==6.){
          if(P.z> -22.){
            float l=bell((P-vec3(-6.,5.67,-3.7))*vec3(.76,.6,.62));
            l+=bell((P-vec3(-4.,5.67,-11.3))*vec3(.35,.65,.54));
            l+=bell((P-vec3(-5.22,7.26,-5.39))*vec3(.92,1.3,1.));
            l+=bell((P-vec3(-6.99,7.,-2.97))*vec3(1.,.5,1.))*.9;
            light+=cool*(.05+.46*l);
            light+=vec3(.24,.015,.066)*bell((P-vec3(-4.65,7.21,-5.53))*vec3(1.56,3.2,1.));
            light+=vec3(.39,.33,.28)*bell((P-vec3(-7.1,7.47,-2.93))*vec3(2.2,.93,2.));
            light+=vec3(.26,.23,.18)*bell((P-vec3(-5.95,5.65,-19.5))*vec3(1.,.62,.96));
          }else if(P.z> -42.&&P.x> -11.){
            light+=pulse*(.022+.043*rim);
          }
          if(P.z< -48.56&&P.z> -56.&&P.y>5.)light+=vec3(.014,.037,.122)*(.41+.59*soft);
          if(k==6.)light*=1.-.4*max(joint(P.x/.6,.004),joint(P.z/.6,.004));
        }else if(k==1.){
          light=C*(.53+.26*soft+.55*band+.24*rim);
        }else if(k==2.){
          light=C*K.y;
        }else if(k==3.){
          light=vec3(.46,.56,.72)*(.59+band+rim);
          alpha=.065+.37*rim+.093*band;
        }else if(k==4.){
          vec3 field=vec3(.035,.09,.84)+vec3(.0,.39,.36)*bell((P-vec3(-4.,7.33,-12.43))*vec3(.51,1.,.22));
          float line=max(joint((P.x+7.51)/1.18,.003),joint((P.y-6.33)/.65,.004));
          light=field*(1.-.82*line);
        }else if(k==7.){
          light=C*(.6+.32*soft+.19*rim+.19*band);
          if(P.y<5.675){
            float rr=length(vec2(P.x,P.z+43.15));
            light*=.58+.53*smoothstep(.42,3.77,rr)+.21*band;
            light+=vec3(.099,.072,.045)*smoothstep(.2,.86,rim);
          }
        }else if(k==8.){
          light=C*(.29+.32*abs(n.y)+.16*band+.17*abs(n.x)+.12*rim);
          vec3 received=mix(orbBottom,orbTop,smoothstep(-1.75,1.24,P.y));
          float inner=1.-smoothstep(2.76,2.93,length(P));
          light=(light+vec3(.038,.038,.054))*mix(orbTint,received,.85);
          light+=inner*vec3(.46,.45,.52)*core;
        }else if(k==22.){
          if(core<=0.)discard;
          light=vec3(1.12,1.12,1.26)*core;
        }else if(k==9.){
          float cone=smoothstep(.12,1.,.5+.5*cos(2.44*P.x));
          light=C*.34+vec3(.173,.022,.46)*cone*exp(-.61*abs(P.y-6.4-.525*P.x));
        }else if(k==10.||k==11.||k==12.){
          float w=abs(dot(n,normalize(vec3(.68,.64,.48))));
          vec3 day=C*(.61+.58*w);
          vec3 tree=vec3(-8.22,0.,-70.42);
          float u=length(P.xz-tree.xz);
          float trunk=exp(-.31*u);
          float glow=bell((P-vec3(-8.22,1.,-68.9))*vec3(.68,.27,.56));
          vec3 amber=vec3(1.,.58,.29);
          vec3 tint=vec3(.13,.107,.145)+amber*(.59+.58*w)*(trunk+glow+max(0.,.76-P.y*.116));
          if(k==10.||k==11.){
            tint+=vec3(.86,.646,.51)*(.45+w)*smoothstep(.1,.45,trunk);
            if(P.z> -60.3&&P.y>3.)tint+=vec3(.06,.09,2.24);
          }
          if(k==11.){
            float grooves=h(floor(P*vec3(52.,3.,49.)));
            day*=.66+.34*grooves;
            tint*=.34+.26*grooves;
          }else if(k==10.&&u<5.54){
            tint*=1.16;
          }else if(P.y<3.19){
            float q=length((P.xz-vec2(-8.22,-67.55))*vec2(.85,1.));
            float lobe=pow(max(0.,cos(18.*atan(P.x+8.22,P.z+67.55))),6.);
            tint*=.31+.48*lobe;
            tint+=smoothstep(6.34,7.44,q)*lobe*amber*1.62*exp(-P.y*1.05);
          }
          light=mix(day,C*tint,sky);
        }else if(k==13.){
          light=C*.21+mix(vec3(.91,.007,.25),pulse,.35)*K.y;
        }else if(k==17.){
          light=C*soft+wallTint*(.4+.29*soft);
        }else if(k==18.){
          float q=length((P.xz-vec2(-.25,-47.91)));
          float lit=bell(vec3((q-3.58)*1.27,(P.y-3.13)*.48,0.));
          float a=bell((P-vec3(-7.12,1.47,-54.88))*vec3(.64,.53,.82));
          float b=bell((P-vec3(-12.98,1.69,-56.7))*vec3(1.5,.57,1.24));
          light=C*(soft*.52+.31)+vec3(1.,.52,.22)*(.29*a+.37*b+.49*lit);
          if(P.x< -2.31&&P.z< -52.4){
            float nearCase=bell((P-vec3(-7.12,1.77,-52.59))*vec3(.58,.59,.72));
            light*=.62+.54*nearCase+.29*a;
            light+=vec3(.12,.06,.03)*nearCase;
          }
          light+=vec3(.21,.096,.038)*(1.-smoothstep(1.98,3.79,q));
        }else if(k==19.){
          float edge=length((P.xz-vec2(8.1,-44.4))*vec2(.21,.14));
          light=C*(.347+.244*soft+.022*rim+.12*band+.12*(1.-smoothstep(.4,1.27,edge)));
        float wash=bell((P-vec3(7.41,1.87,-50.69))*vec3(.41,.62,.93));
        light*=.82+.14*smoothstep(.22,1.3,P.y)-.275*wash+.172*smoothstep(9.7,11.39,P.x);
        light+=vec3(.33,.31,.29)*bell((P-vec3(5.42,2.23,-50.69))*vec3(3.,3.,4.));
    light+=vec3(.206,.197,.18)*bell((P-vec3(7.58,1.88,-50.69))*vec3(.53,.64,2.5));
    light*=1.-.262*bell((P-vec3(5.42,1.01,-50.69))*vec3(1.3,1.2,2.));
        }else if(k==20.){
          float halo=pigment(P*vec3(1.67,.66,2.22)+wineTime*.087);
        light=returnGlow*(.24+.59*halo+.12*band)*K.y;
        }else if(k==21.){
          float violet=bell((P-vec3(-4.62,1.,-21.65))*vec3(.7,.64,.33));
          float door=bell((P-vec3(-10.775,1.,-13.54))*vec3(.81,.66,.75));
          // 飾り窓と同じ面の壁には窓の光が当たらない(1782.43秒)。
          door*=1.-.86*step(-13.6,P.z)*smoothstep(.5,.9,abs(dot(n,vec3(.87339,0.,-.48703))));
          float spots=0.;
          if(P.z< -19.&&P.x> -5.) {
            float d=clamp(floor((P.z+24.51)/1.13+.5),0.,4.);
            spots=bell((P-vec3(-4.39,2.17,-24.51+d*1.13))*vec3(3.,1.39,2.94));
          }
          light=C*soft+vec3(.28,.17,.43)*violet+vec3(.66,.39,.21)*door+vec3(.61,.49,.69)*spots;
        }else if(k==16.){
          // 666.94秒の受光面上・中・下の帯で測った間接光。投影内容を含まない。
          float y=clamp((P.y-5.791)/2.83,0.,1.);
          light=mix(vec3(.051,.141,.671),vec3(.028,.264,.864),smoothstep(.14,.44,y));
          light=mix(light,vec3(.106,.616,.996),smoothstep(.67,.96,y));
          light*=.68+.24*soft;
        }else if(k==15.){
          light=C*vec3(.42,.34,1.12)*soft;
        }else if(k==24.){
          float g=max(0.,1.-abs(r.y-.51));
          float shell=.26*smoothstep(.49,.71,abs(n.y))+.16*abs(n.x);
    light=C*(K.y*(.88+.32*soft+.21*band)+shell)+vec3(1.,.83,.52)*(.43*pow(g,22.)+.24*rim);
        }else if(k==25.){
          float factor=.72+.26*abs(n.y)+.11*n.x+.19*n.z;
          light=C*factor*K.y*(.81+.17*band+.067*rim+.15*max(0.,n.y));
          light+=vec3(.093,.094,.12)*rim+.076*band;
        }else if(k==26.){
          vec3 glow=returnGlow*(.93+.22*sin(wineTime*.55+P.x*.7+P.z*.3));
          float level=smoothstep(1.06,1.48,P.y);
    vec3 lamp=vec3(.995,.686,.415)*level*smoothstep(4.5,5.87,P.x)*(1.-smoothstep(7.13,8.23,P.x));
    vec3 tide=mix(vec3(.133,.207,.85),glow,.51+.45*level);
    light=(tide*(.37+.68*soft)+vec3(.067,.051,.086)+.38*lamp)*C*(K.y+.092*band+.15*rim);
        }else if(k==27.){
          vec2 st=projected.xy/projected.w*.5+.5;
          light=mix(C,texture2D(specularMap,st).rgb*(.76+.16*rim),ready);
        }else if(k==28.){
          if(abs(n.y)>.7){
            // 天井の円は、粗い塗りの面へ縁の灯りが内向きに当たる。
            vec2 q=(P.xz-vec2(-.25,-47.91))/1.79;
            float coat=.5*pigment(P*23.)+.33*pigment(P*51.)+.17*pigment(P*9.);
            light=C*(.62+.46*coat+.13*dot(q,q));
          }else light=stratum(P);
        }else if(k==31.){
          // 葡萄の実。灯らない半透明の球で、下と内側の小さな電球の光だけを受ける。
          float edge=pow(1.-abs(dot(n,v)),2.);
          light=C*K.y*(.83+.17*soft)*(1.+.38*edge)+vec3(.95,.74,.31)*.05*pow(max(0.,1.-abs(r.y-.51)),9.);
         }else if(k==30.){
        float fleck=pigment(P*57.);
        vec3 s=vec3(.88,.91,.98)*(pow(max(0.,dot(r,normalize(vec3(.11,.74,-.49)))),38.)+.42*rim);
        float gleam=.73+.44*smoothstep(.07,.63,fleck)+.55*band;
        light=C*(.37+.58*soft+.28*n.y)*K.y*gleam+s+vec3(.19,.22,.24)*pow(max(0.,1.-abs(r.y-.54)),16.);
      }else if(k==29.){
          float a=length((P-vec3(5.417,1.119,-49.19))*vec3(1.6,1.5,1.5));
          light=C*(.125+.39*soft+.23*rim+band*.27+.51*exp(-a*a)+.25*max(0.,n.y))+.08*band;
        }else if(k==23.){
          vec4 letter=texture2D(ink,vec2((K.x-23.)*2.66666667,K.y));
          if(letter.a<.32)discard;
          light=mix(vec3(.28,.26,.27),vec3(.017,.014,.025),letter.a)+C-vec3(.0666667,.0666667,.1058824);
        }else if(k==32.||k==33.){
          // 売店。灯りは奥の低い天井に並ぶので、扉を向く手前の面と棚板の裏は暗い。
          float facing=max(0.,dot(n,vec3(.48703,0.,.87339)))*(1.-smoothstep(-10.,-7.2,P.x));
          light=C*K.y*(.97+.05*max(0.,n.y)-.17*max(0.,-n.y)-.33*facing);
          light*=1.-.2*exp(-7.*max(0.,P.y-.082))*(1.-abs(n.y));
          if(k==33.){
            float shade=under(vec2(-8.71,-13.13),vec2(1.15,.23))+under(vec2(-8.53,-11.58),vec2(1.31,.21))
              +under(vec2(-9.145,-9.93),vec2(1.355,.26))+under(vec2(-9.655,-8.6),vec2(1.215,.2))+under(vec2(-6.17,-11.),vec2(.12,1.6));
            light*=1.-.3*min(1.,shade);
            // 敷居の内側にある点状の突起。
            vec2 q=P.xz-vec2(-11.53,-10.96);
            if(q.x>0.&&q.x<.3&&q.y>0.&&q.y<.9){
              float w=fwidth(q.x)+fwidth(q.y),d=length((fract(q/.06)-.5)*.06);
              light*=1.-.3*(1.-smoothstep(.0115-.5*w,.0115+.5*w,d))*(1.-smoothstep(.02,.05,w));
            }
          }
        }else if(k>33.5&&k<41.5){
          // 4階のビストロとテラス。店内は球灯と窓の光、扉の外は屋根の下の外光で照らす。
          const vec3 east=vec3(-.48703,0.,-.87339),plaza=vec3(.87339,0.,-.48703);
          float y=P.y-9.734,day=1.-sky,veer=abs(dot(n,plaza)),near=exp(min(0.,P.z)*.33);
          vec3 bulb=vec3(1.,.86,.69)*(.56+.13*n.y+.1*exp(-1.7*(y-2.5)*(y-2.5)));
          vec3 lit=bulb+vec3(.94,.98,1.05)*day*(.23+.46*near*(.62+.38*veer+.12*n.y));
          if(P.z>0.)lit=mix(vec3(.88,.91,.96)*(.66+.24*max(0.,n.y)+.1*veer),vec3(.31,.28,.33)+vec3(.3,.22,.13)*exp(-.4*P.z),sky);
          vec3 q=vec3(dot(r,east),r.y,dot(r,plaza));
          if(k==34.){
            light=C*K.y*lit*(.84+.3*soft)+lit*(.09*rim+.045*band);
          }else if(k==35.){
            // 奥行き方向に張った幅15 cmの木の床。
            float row=floor(P.x/.15),along=P.z/1.21+h(vec3(row,3.,7.)),id=h(vec3(row,floor(along),5.));
            float vein=.62*pigment(vec3(P.x*29.,id*9.,P.z*2.1))+.38*pigment(vec3(P.x*83.,id*7.,P.z*4.6));
            light=C*lit*(.85+.15*id+.23*vein)*(1.-.33*max(joint(P.x/.15,.011),joint(along,.0016)));
            light+=vec3(.86,.93,1.)*day*.24*rim*smoothstep(.1,.8,q.z)*near;
          }else if(k==36.){
            float cloud=.6*pigment(P*vec3(1.9,1.,1.9))+.4*pigment(P*vec3(7.3,1.,7.3));
            light=C*lit*(.74+.5*cloud)*(1.-.2*max(joint(P.x/.98+.02,.003),joint(P.z/1.96,.0015)));
          }else if(k==37.){
            // 磨いた銅板。上向きの反射は白い幕と空、下向きは床と椅子の陰。
            float fold=pigment(vec3((P.x+P.z)*4.1+q.x*3.,y*.3,q.z*2.));
            vec3 curtain=mix(vec3(.98,.73,.64),vec3(.33,.17,.22),sky);
            light=C*lit*(.62+.36*fold)+curtain*smoothstep(-.16,.42,r.y)*(.1+.5*fold*fold)+C*.4*band;
            light*=1.-.62*joint((P.x+P.z)/1.24,.0035);
          }else if(k==38.){
            // 鏡。描画先を増やさず、店内を直方体とみなして反射先の壁・床・窓を求める。
            vec3 lo=vec3(-7.87,9.734,-14.6),hi=vec3(-1.93,14.13,0.);
            vec3 step3=(mix(lo,hi,step(vec3(0.),q))-P)/(q+vec3(.00001));
            float reach=min(step3.x,min(step3.y,step3.z));
            vec3 a=P+q*reach;
            float wood=1.-smoothstep(3.08,3.13,a.y-9.734);
            light=mix(vec3(.045,.047,.055),vec3(.60,.43,.27)*(.9+.1*pigment(vec3((a.x+a.z)*21.,a.y,1.))),wood);
            if(a.y<9.75)light=vec3(.58,.38,.23);
            light*=bulb+vec3(.94,.98,1.05)*day*(.23+.36*exp(a.z*.33));
            if(a.z>-.02&&a.x<-2.24&&a.y<13.12){
              float bar=max(joint((a.x+6.236)/1.734,.03),joint((a.x+7.098)/3.745,.012));
              vec3 view=mix(vec3(.86,.91,.95),vec3(.08,.08,.12),sky);
              view=mix(vec3(.36,.2,.15)*(.4+.6*day),view,smoothstep(11.1,11.25,a.y));
              light=mix(view,vec3(.12,.12,.135),bar);
            }
            light=light*.9+.03*rim;
          }else if(k==39.){
            // 外から見た窓。空、大屋根リング、広場の順に映る。
            float el=r.y/max(.05,length(r.xz));
            vec3 view=mix(vec3(.79,.85,.91),vec3(.05,.055,.09),sky);
            float beams=.72+.28*joint(q.x*17.,.22);
            view=mix(view,mix(vec3(.55,.42,.31),vec3(.2,.13,.08),sky)*beams,smoothstep(-.075,-.06,el)*(1.-smoothstep(.045,.06,el)));
            view=mix(mix(vec3(.6,.59,.57),vec3(.09,.085,.1),sky),view,smoothstep(-.11,-.075,el));
            float glance=pow(1.-abs(dot(n,v)),3.);
            if(K.y>1.5)light=mix(C*(.4+.6*day),view,.3+.5*glance);
            else if(dot(cameraPosition-W,plaza)>0.){light=view;alpha=mix(.27,.09,sky)+.5*glance;}
            else {light=mix(C,view,.5);alpha=.035+.2*glance;}
          }else if(k==40.){
            // 縦目の木の板。
            float t=P.x*.97+P.z,vein=.6*pigment(vec3(t*23.,y*.8,1.))+.4*pigment(vec3(t*69.,y*1.9,4.));
            light=C*K.y*lit*(.88+.23*vein)*(1.-.24*joint(t/.905,.0016));
          }else{
            // 卓の下の陰り。
            light=vec3(.055,.034,.022);alpha=.46*K.y;
          }
        }else if(k==14.){
          vec2 st=projected.xy/projected.w*.5+.5;
          if(P.y<1.)st.y+=.0018*sin(P.x*74.+P.z*111.);
          light=mix(C,texture2D(specularMap,st).rgb,ready*(P.y<1.?.52+.22*rim:.87));
        }
        gl_FragColor=vec4(light,alpha);
      #endif
    }`
  const shader=o=>new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexColors:true,vertexShader,fragmentShader,...o})
  const body=shader({}),pane=shader({transparent:true,depthWrite:false})
  pane.forceSinglePass=true
  const dots=shader({transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:{BULBS:1}})
  return {body,glass:pane,dots,u}
}

function entrance(B,G){
  // PLATEAU の 4.061 m × 2.80 m の開口を使用。扉と左右の固定ガラス。
  const door=-5.9
  for(const x of [-7.91,-6.96,-4.84,-3.9]){
    B.box(x,H+1.396,-.024,.045,2.795,.084,iron,metal)
    if(x===-6.96||x===-4.84)B.rod(V(x,H+.76,.035),V(x,H+1.51,.035),.016,0xe0c9ad,metal)
  }
  B.box(door,H+2.76,-.02,4.06,.068,.104,iron,metal)
  for(const x of [-7.42,-4.38])G.box(x,H+1.37,-.032,.91,2.72,.012,0x778abb,glass)
  B.box(-4.43,H-.08,-11.03,8.68,.16,22.1,dark)
  B.box(-4.43,H+2.93,-8.04,8.68,.16,16.1,black,tile)
  B.box(-5.32,H+3.96,-19.11,7.1,.15,6.3,black)
  const W=(x,z,a,b,h=3.1)=>B.panel(at(x,z),at(a,b),h,.092,wall)
  W(-7.944,0,-7.944,-14.2);W(-7.944,-14.2,-8.7,-16.64,4.06)
  W(-8.7,-16.64,-8.7,-22.17,4.06)
  W(-3.866,0,-3.866,-8.26);W(-3.866,-8.26,-.26,-8.26)
  W(-.26,-8.26,-.26,-14.13);W(-.26,-14.13,-4.69,-17.57,4.06)
  W(-4.69,-17.57,-4.69,-22.32,4.06)
  W(-7.92,-12.51,-2.46,-12.51);W(-2.46,-12.51,-4.97,-14.22)
  W(-4.97,-14.22,-5.2,-14.46)
  // 公式VR 1028b の縦目地、赤い横顔の線、背後の二段文字
  B.box(-7.044,H+1.42,-3.05,1.765,2.84,.15,0x585b6c)
  for(let i=0;i<=26;i++){
    const x=-7.891+i*.065
    for(const y of [.45,2.39])B.box(x,H+y,-2.967,.011,.89,.011,0x233359,metal)
  }
  const trace=[[0,2.83],[.01,2.07],[.035,1.94],[.116,1.8],[.23,1.67],[.088,1.681],[.04,1.48],[-.022,1.578],[-.066,1.405],[-.141,1.641],[-.195,1.364],[-.28,1.56],[-.296,1.321],[-.4,1.334],[-.458,1.275],[-.427,1.195],[-.245,.987],[-.162,.86],[-.151,.689],[-.151,.04]]
  const wire=trace.map(([x,y])=>V(-6.982+x,H+y,-2.925))
  stroke(B,wire,.029,0x381222,metal)
  stroke(B,wire.map(p=>p.clone().addScaledVector(Z,.022)),.0115,0xff4728,lamp,8)
  B.box(-4.75,H+1.42,-5.54,2.35,2.84,.13,black)
  outline(B,0,-4.856,H+1.489,-5.43,.78,0xfc4636)
  outline(B,1,-4.856,H+1.20,-5.43,.765,0xffedda)
  for(const [x,z]of [[-5.74,-2.47],[-6.51,-5.61],[-6.33,-8.44],[-3.13,-10.35],[-1.28,-12.46],[-4.13,-14.79]]){
    B.rod(V(x,H+2.68,z),V(x,H+2.85,z),.092,black,metal,12)
    B.rod(V(x,H+2.67,z),V(x,H+2.681,z),.072,0x3858ff,lamp,16)
  }
  // 映像を載せず、画面の継ぎ目と 1028c の赤い発光線だけを立体化。
  B.box(-5.15,H+1.64,-12.385,4.83,2.028,.14,black)
  B.box(-5.15,H+1.64,-12.3,4.72,1.95,.032,0x2545f4,screen)
  B.box(-5.15,H+1.64,-12.28,4.715,.018,.011,0xff3153,lamp,1.75)
  // 織物や人像の図像は使わず、投光器と台座のみ。
  B.box(-5.58,H+.052,-19.61,1.04,.104,1.08,0x777179,metal)
  for(const z of [-18.83,-20.43]){
    B.rod(at(-5.04,z),at(-5.13,z,H+.19),.083,black,metal)
    B.rod(at(-5.13,z,H+.19),at(-5.14,z,H+.205),.078,0xffebab,lamp)
  }
}

function passage(B,G,root,mat,mobile){
  const bulbs=batch()
  let seed=731
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const width=2.24
  deck(B,bridge,width,0x29263a)
  deck(B,bridge.map(p=>up(p,4.51)),width+.24,black,tile)
  // 幕裏の暗い展示室を閉じる。上階の回廊と下階の間は吹き抜け。
  B.box(.46,10.73,-31.93,22.8,.17,19.9,black)
  B.box(3.72,8.075,-22.13,16.22,5.29,.081,black)
  B.box(-10.19,8.075,-22.13,2.7,5.29,.081,black)
  B.box(.51,5.4,-38.76,23,.58,6.14,black)
  B.box(10.56,8.09,-41.79,3.12,5.44,.065,black)
  B.box(.46,.008,-31.93,22.8,.13,19.9,black)
  for(const x of [-11,11.9])B.box(x,5.4,-31.81,.12,10.58,20.63,black)
  B.box(-3.56,8.03,-39.1,14.98,5.30,.08,black)
  for(const sign of [-1,1]){
    const border=offset(bridge,sign*width*.5)
    for(let i=1;i<border.length;i++){
      const a=border[i-1],b=border[i],high=i<11||i>94
      B.panel(up(a,-.19),up(b,-.19),high?4.71:1.31,.076,0x2c2332)
      if(high)continue
      B.rod(up(a,1.12),up(b,1.12),.047,0x85536f,metal)
      const d=lateral(bridge,i).multiplyScalar(-sign*.047)
      B.panel(up(a,.03).add(d),up(b,.03).add(d),.066,.021,0x9a0d67,rail,1.5)
      B.panel(up(a,.14).add(d),up(b,.14).add(d),.61,.004,0x6c2155,rail,.22)
    }
    // 光ファイバーを回廊に沿って複数列に分ける。発光粒は個別の3次元位置。
    for(let row=0;row<(mobile?2:3);row++){
      const cords=offset(bridge,sign*(1.42+row*.396)).slice(11,94)
      const density=mobile?.246:.174
      for(let j=1;j<cords.length;j++){
        const a=cords[j-1],b=cords[j],n=Math.ceil(a.distanceTo(b)/density)
        B.panel(up(a,4.49),up(b,4.49),.15,.21,black,metal)
        for(let k=0;k<n;k++){
          const p=a.clone().lerp(b,k/n)
          B.rod(up(p,-1.19),up(p,4.49),.0045,0x45405b,metal,3)
          const phase=random(),gain=.34+.45*random()
          for(let y=-1.188;y<4.48;y+=mobile?.173:.123){
            const brightness=(random()*.74+.35)*gain*(phase*.67+.68)
            bulbs.vert(up(p,y),0xf8f9ff,led,brightness)
          }
        }
      }
    }
  }
  const mesh=bulbs.finish(root,mat.dots,'吊り下げた光点',true)
  mesh.renderOrder=2
}
function wardrobe(B,G,g,mat){
  const c=at(0,trunkZ)
  const radial=t=>V(Math.cos(t),0,Math.sin(t))
  const point=(t,r,y)=>up(c,y).addScaledVector(radial(t),r)
  const pitch=tau/32,h=1.369
  B.box(0,H-.077,trunkZ,8.79,.148,8.59,0x8d5d43,chamber)
  // 84台。入口から出口へ開き角が浅くなる。段数・割付は近似。
  let count=0
  for(let j=0;j<32;j++){
    const t=j*pitch,x=radial(t),z=radial(t+pi*.5)
    const gap=Math.min(j,32-j,Math.abs(16-j))<2
    if(!gap)B.panel(point(t-pitch*.5,4.25,0),point(t+pitch*.5,4.25,0),h*3+.016,.12,caseBrown,chamber)
    for(let row=0;row<3;row++){
      if(row<2&&gap)continue
      count++
      const angle=.135+(1-Math.cos(t))*.329
      const root=point(t,4.021,row*h+.011)
      for(const sign of [-1,1]){
        const along=z.clone().multiplyScalar(sign*Math.cos(angle)).addScaledVector(x,-Math.sin(angle))
        const normal=x.clone().multiplyScalar(-Math.cos(angle)).addScaledVector(z,-sign*Math.sin(angle))
        const q=(u,y,d)=>up(root,y).addScaledVector(along,u).addScaledVector(normal,d)
        const part=(u,y,d,w,b,r,col,k,f)=>B.block(q(u,y,d),along.clone().multiplyScalar(w),V(0,b,0),normal.clone().multiplyScalar(r),col,k,f)
        const w=.375
        part(w/2,.667,-.113,w,1.334,.218,caseBrown,chamber)
        part(w/2,.667,.002,w-.047,1.273,.02,0xffdfad,lamp,1.08-.33*angle)
        for(const u of [.023,w-.023])part(u,.667,.012,.017,1.286,.011,0x62422e,chamber)
        for(const y of [.038,1.296]){
          part(w/2,y,.015,w,.019,.018,brass,metal)
          for(const u of [.03,w-.03])part(u,y,.027,.048,.064,.025,brass,metal)
        }
        for(const y of [.257,.694,1.121])part(.012,y,.025,.024,.063,.041,brass,metal)
        part(w,.667,-.031,.022,.064,.056,brass,metal)
        if(sign>0){
          for(let i=1;i<=4;i++){
            const y=i*.253
            part(w*.5,y,.018,w-.063,.017,.016,0xb78d63,chamber)
            part(w*.5,y-.105,.022,.105,.016,.021,0xb6916d,metal)
          }
        }
      }
    }
  }
  g.userData.trunks=count
  B.box(0,H+.246,trunkZ,1.16,.492,1.06,caseBrown,chamber)
  B.box(0,H+.519,trunkZ,1.18,.054,1.08,brass,metal)
  B.box(0,H+.552,trunkZ,1.105,.014,1.012,0xfff4cf,lamp,1.44)
  G.box(0,H+1.46,trunkZ,1.075,1.8,.984,0x7caaca,glass)
  for(const s of [-1,1])for(const t of [-1,1]){
    B.box(s*.54,H+1.46,trunkZ+t*.498,.014,1.817,.014,brass,metal)
  }
  B.box(0,H+2.39,trunkZ,1.115,.06,1.045,brass,metal)
  // 315～326秒 「合わさる手」。光の四角の中の暗い石台と二つの手。
  B.box(0,H+.661,trunkZ,.815,.194,.617,0x43382c,30,.56)
  for(const s of [-1,1]){
    const base=V(.055*s,H+.749,trunkZ+s*.193)
    castHand(B,base,-pi*.5*s-.75,1.259,s,2,0x635345,30)
  }
  for(const s of [-1,1]){
    B.box(4.89*s,H-.072,trunkZ,1.68,.14,2.32,dark)
    for(const t of [-1,1])B.box(4.69*s,H+1.41,trunkZ+t*1.147,1.34,2.82,.048,black)
    B.box(4.89*s,H+2.817,trunkZ,1.68,.107,2.34,black)
  }
  const mirrorBatch=batch()
  mirrorBatch.box(0,H+3*h+.04,trunkZ,8.24,.08,8.24,0x785633,mirror)
  g.panel=mirrorBatch.finish(g,mat.body,'鏡天井')
  g.plane=H+3*h
}
function orb(B){
  // 実写466.82秒では六角開口の縁に短辺が集まる。五角・六角の中心間を結ぶ90本。
  const geo=new T.IcosahedronGeometry(1,0),pts=geo.getAttribute('position')
  const edges=new Map()
  function edge(a,b){
    const key=[a,b].map(x=>x.toArray().map(v=>v.toFixed(3)).join()).sort().join('/')
    edges.set(key,[a,b])
  }
  const shared=new Map()
  for(let i=0;i<pts.count;i+=3){
    const face=[0,1,2].map(v=>V().fromBufferAttribute(pts,i+v))
    const mid=V().add(face[0]).add(face[1]).add(face[2]).normalize()
    for(let j=0;j<3;j++){
      const a=face[j],b=face[(j+1)%3]
      edge(a,mid)
      const key=a.clone().add(b).toArray().map(v=>v.toFixed(3)).join('/')
      if(shared.has(key))edge(shared.get(key),mid)
      else shared.set(key,mid)
    }
  }
  geo.dispose()
  for(const [a,b] of edges.values()){
    const n=a.clone().add(b).normalize(),u=b.clone().sub(a).normalize(),v=n.clone().cross(u)
    const o=n.clone().multiplyScalar(2.93)
    const part=(x,y,z,w,h,d,col,k=ivory)=>B.block(o.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,z),
      u.clone().multiplyScalar(w),v.clone().multiplyScalar(h),n.clone().multiplyScalar(d),col,k)
    part(0,0,0,1.047,.612,.523,0xe9e9f6)
    for(const t of [-1,1]){
      part(0,t*.303,.021,1.042,.02,.538,0xababbd,metal)
      part(t*.409,0,.27,.023,.616,.03,0xc4c4db,metal)
      for(const s of [-1,1])part(t*.494,s*.27,.262,.065,.078,.045,0xbabace,metal)
      part(t*.516,0,.017,.027,.624,.532,0xe2e3ee)
    }
    part(0,0,.278,1.033,.026,.045,0xa8a6b2,metal)
    part(0,.038,.311,.183,.029,.031,0xe0dfe6,metal)
  }
  // 中心に見える光点の発光域のみ。器具の外形は未確認。
  const p=(a,h)=>V(Math.cos(a)*.144*Math.cos(h),.144*Math.sin(h),Math.sin(a)*.144*Math.cos(h))
  for(let i=0;i<16;i++)for(let j=-4;j<4;j++){
    const a=tau*i/16,b=tau*(i+1)/16,h=j*pi/8,k=(j+1)*pi/8
    B.quad(p(a,h),p(b,h),p(b,k),p(a,k),0xffffff,22)
  }
  return edges.size
}
function read(frame,t,i=1){
  if(t<=frame[0][0])return frame[0][i]
  for(let j=1;j<frame.length;j++){
    const a=frame[j-1],b=frame[j]
    if(t<=b[0])return T.MathUtils.lerp(a[i],b[i],(t-a[0])/(b[0]-a[0]))
  }
  return frame.at(-1)[i]
}
// 半径で正規化した開口の変位を案内視点での角度に換算。実機のエンコーダ値ではない。
// 観測した六角開口に対応する面の初期方位。案内視点から見た中心と面法線 (1,1,1) の水平差。
const azimuth=Math.atan2(-5.22-sphere.x,-45.38-sphere.z)-pi/4
function travel(t){
  const k=3.3/sphere.distanceTo(V(-5.22,H+1.58,-45.38))
  return 2*Math.atan(Math.sqrt((1-k)/(1+k))*Math.tan(Math.asin(read(turn,t))*.5))
}
function moveOrb(g,t,u){
  const s=tint[0][0]+t
  g.ball.position.y=sphere.y-read(drop,s)
  g.ball.rotation.y=azimuth+travel(s)
  u.orbTop.value.set(read(zones,s),read(zones,s,2),read(zones,s,3)).multiplyScalar(1/118)
  u.orbBottom.value.set(read(zones,s,4),read(zones,s,5),read(zones,s,6)).multiplyScalar(1/118)
  u.core.value=s>=462.35-1e-8&&s<=478.46+1e-8?Math.min(1.82,Math.sqrt(read(zones,s,7)/115)):0
  u.orbTint.value.set(read(tint,s),read(tint,s,2),read(tint,s,3)).multiplyScalar(1/124)
  u.wallTint.value.set(read(tint,s,4),read(tint,s,5),read(tint,s,6)).multiplyScalar(1/255)
}
function atrium(B,G,g,mat){
  const cases=batch()
  g.userData.trunks=orb(cases)
  const ball=cases.finish(g,mat.body,'球体のトランク')
  const pos=ball.geometry.attributes.position
  let radius=0
  const q=V()
  for(let j=0;j<pos.count;j++)radius=Math.max(radius,q.fromBufferAttribute(pos,j).length())
  ball.scale.setScalar(3.3/radius)
  ball.position.copy(sphere)
  g.ball=ball
  const center=at(sphere.x,sphere.z)
  const arc=(t,r,y=H)=>V(center.x+r*Math.cos(t),y,center.z+r*Math.sin(t))
  const a=-.58,b=1.26
  for(let j=0;j<80;j++){
    const t=j*tau/80-pi,q=t+tau/80
    const open=q>-.72&&t<1.39
    B.panel(arc(t,4.61,.11),arc(q,4.61,.11),open?H-.12:10.42,.095,0x161624,17)
    if(t>-.27&&q<.62)B.panel(arc(t,5.69),arc(q,5.69),4.75,.08,black,17)
  }
  for(let j=0;j<48;j++){
    const t=T.MathUtils.lerp(a,b,j/48),q=T.MathUtils.lerp(a,b,(j+1)/48)
    const p=arc(t,3.71),r=arc(q,3.71)
    B.quad(p,r,arc(q,5.69),arc(t,5.69),dark)
    B.panel(p,r,.19,.06,black)
    G.panel(up(p,.19),up(r,.19),.84,.019,0x63788e,glass)
    B.rod(up(p,1.03),up(r,1.03),.038,iron,metal)
    if(j%6===0)B.rod(p,up(p,1.03),.018,iron,metal)
  }
  B.box(-6.499,H-.065,-43.01,2.48,.122,2.28,dark)
  B.box(-4.82,H-.064,-50.11,2.24,.122,1.91,dark)
  B.box(-9.05,.096,-47.48,9.32,.121,9.27,black)
  B.box(-6.08,H+3.14,-47.08,5.46,.11,9.91,black)
  B.box(-2.97,H+1.72,-47.95,.106,3.52,7.37,black)
  B.box(-4.364,H+3.102,-50.728,3.65,.061,2.698,black)
  B.box(-7.43,H+1.7,-42.03,.102,3.44,2.29,black)
  B.box(-5.83,H+1.7,-41.96,3.46,3.43,.1,black)
  B.box(-3.82,H-.088,-47.51,2.03,.172,6.93,black)
  B.box(-5.65,H-.088,-50.995,2.64,.16,2.11,dark)
  B.box(-6.19,H+1.67,-50.97,.12,3.36,3.27,black)
  B.box(-9.05,10.55,-47.48,9.32,.122,9.27,black)
}

function cinema(B,G){
  // スクリーンは筐体と受光面のみ。映像の人物を転写しない。
  deck(B,theatre,2.11,0x1d1d30)
  deck(B,theatre.map(p=>up(p,3.12)),2.21,0x191827,tile)
  for(const side of [-1,1]){
    const edge=offset(theatre,side*1.03)
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i]
      if(side>0&&i>7&&i<45){
        B.panel(a,b,3.14,.062,black)
        const shift=lateral(theatre,i).multiplyScalar(-.044)
        B.panel(up(a,.127).add(shift),up(b,.127).add(shift),2.83,.016,0xf8f8ff,16)
        if(i%9===1){
          const h=a.clone().lerp(theatre[i-1],.77)
          B.rod(up(h,3.04),up(h,3.117),.093,black,metal)
          B.rod(up(h,3.036),up(h,3.042),.061,0x445996,lamp,.81)
        }
        B.panel(up(a,2.966),up(b,2.966),.152,.282,0x18172a)
        B.panel(a,b,.12,.162,0x19192a)
        const t=a.clone().lerp(theatre[i-1],.2),r=b.clone().lerp(theatre[i],.2)
        B.rod(up(t,1.05),up(r,1.05),.044,iron,metal)
        B.rod(up(t,.91),up(r,.91),.013,0x6a7289,metal)
        if(i%5===1){
          B.rod(t,up(t,1.05),.023,iron,metal)
          B.rod(t,up(t,.034),.067,iron,metal)
        }
        G.panel(t,r,1.01,.014,0x6e77aa,glass)
      }else B.panel(a,b,3.15,.052,0x192553)
    }
  }
}
const treadCount=28,going=(riserStart-riserEnd)/treadCount,rise=(H-F)/treadCount
function descent(B,G,g){
  const axis=(x,h=0,z=0)=>V(x,decline(x)+h,track+z)
  const half=.526
  for(const [x,y,w] of [[6.5,H,1.4],[-6.66,F,3.72]]){
    B.box(x,y-.066,track,w,.132,2.223,iron,metal)
    for(let j=1;j<=19;j++)B.box(x,y+.002,track+.051*(j-10),w,.006,.012,0x17122d)
  }
  for(const r of [-1,1]){
    const line=[6.84,5.8,-4.8,-6.45].map(x=>axis(x,0,.578*r))
    const outer=[6.84,5.8,-4.8,r>0?-9.27:-6.74].map(x=>axis(x,0,1.287*r))
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j]
      G.panel(a,b,.92,.034,0x8893ad,glass)
      B.panel(up(a,-.34),up(b,-.34),.56,.106,iron,metal)
      B.panel(outer[j-1],outer[j],4.22,.09,black,violet)
    }
    stroke(B,line.map(p=>up(p,.93)),.052,0x211c36,metal,9)
    stroke(B,line.map(p=>up(p,.85)),.021,iron,metal)
    for(const [x,s] of [[6.84,1],[-6.45,-1]]){
      const rail=[]
      for(let i=0;i<=12;i++)rail.push(axis(x,.53+.4*Math.cos(i*pi/12),.578*r).addScaledVector(X,s*.4*Math.sin(i*pi/12)))
      stroke(B,rail,.052,0x211c36,metal,9)
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*2.574
      const p=axis(x,3.65,1.126*r),q=axis(x,3.16,.975*r)
      B.rod(p,q,.121,0x302741,metal,9)
      B.rod(p,axis(x,3.66,1.287*r),.039,iron,metal)
      const lens=q.clone().add(V(.053,-.039,-.052*r))
      B.rod(q,lens,.106,0xe930ff,lamp,12,.094,1.89)
      B.rod(axis(x,3.63,1.197*r),axis(x,3.,1.18*r),.012,black,metal,4)
      // 紫の投光の下に吊られた葉の輪郭
      const top=axis(x,3.01,1.18*r)
      for(let i=0;i<21;i++){
        const a=i*2.4,b=top.clone().add(V(.159*Math.cos(a),-.047*i,-r*(.138+.13*Math.sin(a))))
        B.rod(top,b,.009,0x441e53,0,3)
        B.quad(b,up(b,-.083).addScaledVector(X,.047),up(b,-.223),up(b,-.102).addScaledVector(X,-.048),0x652172,violet)
      }
    }
  }
  for(const [x,z]of [[6.84,5.8],[5.8,-4.8],[-4.8,-9.31]]){
    B.quad(axis(x,4.138,-1.31),axis(z,4.138,-1.31),axis(z,4.138,1.31),axis(x,4.138,1.31),black)
  }
  for(let i=-1;i<=treadCount;i++){
    const x=riserStart-going*(i+.5),p=V(x,decline(x),track)
    // uv.y は踏段番号。頂部と下部では踏段が水平に揃う。
    const piece=(z,y,w,h,col)=>B.box(p.x,p.y+y,p.z+z,going,w<1?h:.203,w,col,15,i)
    piece(0,-.1015,half*2,.203,0x474466)
    for(let k=-16;k<=16;k++)piece(k*.031,.003,.008,.006,0x0f0f27)
    B.box(p.x-going*.5+.011,p.y+.007,p.z,.022,.011,1.041,0xcb8555,15,i)
  }
  B.box(-8.07,F-.075,-58.45,2.58,.146,1.606,dark)
  B.box(-9.29,F+2.07,-57.32,.123,4.14,3.51,black,violet)
  B.box(-8.9,F-.07,track,.9,.14,2.512,dark)
  B.box(-8.04,F-.075,-57.96,2.61,.136,2.07,dark)
  B.box(-8.1,F-.124,-56.96,2.56,.23,2.741,dark)
  B.box(-8.06,F+4.151,-57.35,2.61,.104,3.422,black)
  for(const x of [-9.15,-7.08])B.box(x,F+1.27,-59.07,.062,2.54,.122,iron,metal)
  B.box(-8.11,F+2.59,-59.07,2.18,.152,.183,black)
  B.box(-8.11,F+2.73,-59.04,.334,.151,.074,0xb7f7e8,lamp)
  // PLATEAU背面の大三角形2枚を一時的に開ける。開口以外は同じ平面を内張りする。
  B.box(-12.19,7.39,-59.119,2.09,9.54,.067,0x4d3536,garden)
  for(const [a,b]of [[-14.92,-13.235],[-11.145,-9.16],[-7.07,11.08]])B.box((a+b)/2,6.08,-59.119,b-a,12.16,.067,0x4d3536,garden)
  B.box(-8.115,7.39,-59.119,2.09,9.54,.067,0x4d3536,garden)
}

function olive(B,mobile,random){
  const point=(x,y,z)=>island.clone().add(V(x,y,z))
  B.rod(point(0,.05,0),point(0,.54,0),1.87,0x4a2023,metal,64,1.965)
  B.rod(point(0,.536,0),point(0,.59,0),1.985,0x9e5857,metal,64)
  B.rod(point(0,.58,0),point(0,.62,0),1.789,0x372421,garden,64)
  for(let j=0;j<10;j++){
    const t=j*tau/10,x=Math.cos(t),z=Math.sin(t)
    B.rod(point(x*1.64,.62,z*1.64),point(x*1.64,.691,z*1.64),.082,0x363239,metal)
    B.rod(point(x*1.64,.691,z*1.64),point(x*1.636,.707,z*1.636),.063,0xffd591,lamp,8,.063,1.56)
    B.rod(point(x*1.58,.59,z*1.58),point(.535*x,1.365,.535*z),.082,0x947158,bark,8,.255)
  }
  // 根元の張り出しと幹。節ごとに断面を変えた曲がり幹を組む。
  const fork=[
    [0,.57,0,1.127],[-.05,.927,.07,.981],[.097,1.32,.129,.784],[.137,1.97,.142,.665],
    [.24,2.62,.037,.652],[.225,3.11,-.026,.704],[.341,3.75,-.122,.657],[.515,4.4,-.119,.469],[.617,5.42,-.17,.283]
  ]
  const n=44
  let ring=[]
  for(const [x,y,z,r]of fork){
    const prev=ring
    ring=[]
    for(let j=0;j<n;j++){
      const t=j*tau/n+.146*y,b=r*(.842+.133*Math.cos(6*t+y)+.105*random()+.06*Math.sin(13*t))
      ring.push(B.vert(point(x+Math.cos(t)*b,y,z+Math.sin(t)*b),[0x875d49,0x956e59,0xc39a78,0x725947][Math.floor(random()*4)],bark))
    }
    if(prev.length)for(let i=0;i<n;i++)B.face(prev[i],prev[(i+1)%n],ring[(i+1)%n],ring[i])
  }
  function branch(a,b,r,depth){
    B.rod(a,b,r,0x8d7056,bark,depth+4,r*.579)
    if(depth){
      const d=b.clone().sub(a)
      const phase=random()*tau
      for(let j=0;j<3;j++){
        const t=phase+j*tau/3+random(),u=.51+random()*.58
        const start=b.clone().lerp(a,j===0?0:random()*.48)
        const q=start.clone().addScaledVector(d,.41+random()*.29).add(V(Math.sin(t)*u,.035+.515*random(),Math.cos(t)*u))
        branch(start,q,r*(.32+.27*random()),depth-1)
      }
    }else{
      for(let j=0;j<8;j++){
        const p=b.clone().lerp(a,random()),t=random()*tau
        const q=p.clone().add(V(Math.cos(t)*.41,random()*.61-.15,Math.sin(t)*.41))
        B.rod(p,q,.009,0x635141,bark,3,.002)
        for(let i=0;i<8;i++){
          const a=p.clone().lerp(q,i/8)
          if(mobile&&i%2)continue
          const d=t+i*2.4
          const y=V(.176*Math.sin(d),random()*.216-.061,.227*Math.cos(d))
          const x=V(.04*Math.cos(d),.029,-.04*Math.sin(d))
          const mid=a.clone().addScaledVector(y,.48)
          B.quad(a,mid.clone().sub(x),a.clone().add(y),mid.clone().add(x),[0xb2b280,0x737e51,0xbcbf9c,0x9d9c68][(i+j)%4],leaf)
        }
      }
    }
  }
  for(const [a,x,y,z,r]of [[5,-1.34,4.58,.24,.32],[6,-.34,5.37,-1.04,.298],[7,1.82,5.44,.13,.261],[6,.13,5.,1.31,.259],[7,.88,5.97,-.27,.35],[5,-1.14,4.76,-.78,.266]]){
    branch(point(...fork[a].slice(0,3)),point(x,y,z),r,3)
  }
}
function yard(B,G,g,mat,mobile){
  let seed=10731
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pool=batch(),centre=at(-8.22,-67.55,F+.288)
  const edge=(j,r,h)=>V(-8.22+Math.cos(j*pi/3)*r,F+h,-67.55+Math.sin(j*pi/3)*r)
  const p=pool.vert(centre,0x151524,mirror)
  for(let j=0;j<6;j++){
    const a=edge(j,6.34,.288),b=edge(j+1,6.34,.288)
    pool.i.push(p,pool.vert(a,0x101522,mirror),pool.vert(b,0x101522,mirror))
    B.panel(edge(j,6.355,0),edge(j+1,6.355,0),.312,.169,0x52312e,garden)
    B.panel(edge(j,6.355,.31),edge(j+1,6.355,.31),.034,.204,0xa57262,metal)
    const l=edge(j,9.412,0),r=edge(j+1,9.412,0)
    B.quad(edge(j,6.29,0),edge(j+1,6.29,0),r,l,0x524241,garden)
    const x=edge(j,6.89,3.12),y=edge(j+1,6.89,3.12)
    B.quad(x,y,up(r,3.12),up(l,3.12),0x91574b,metal)
    B.panel(x,y,.118,.08,iron,metal)
    B.panel(up(l,3.12),up(r,3.12),.12,.084,black)
    if(j===1)continue
    B.panel(l,r,3.11,.089,0x302621,garden)
    for(let i=0;i<6;i++){
      const base=l.clone().lerp(r,i/6)
      B.rod(base,up(base,3.14),.036,0x59423a,metal)
      B.rod(up(base,2.801),up(base,3.1),.064,0x42251f,metal,8)
      const front=base.clone().lerp(centre,.042)
      B.rod(up(front,.036),up(front,.118),.074,0x4d2e21,metal)
      B.rod(up(front,.118),up(front,.126),.057,0xffb469,lamp,8,.057,1.45)
    }
    const horizontal=r.clone().sub(l).normalize()
    for(let i=0;i<85;i++){
      const foot=l.clone().lerp(r,random())
      const tip=up(foot.clone().lerp(centre,.014+.058*random()),.37+2.54*random())
      B.rod(foot,tip,.013,0x473d2a,garden,3,.003)
      for(let k=0;k<14;k++){
        const base=foot.clone().lerp(tip,k/14),s=k%2===0?1:-1
        const rotate=random()*2.3
        const d=horizontal.clone().multiplyScalar(s*(.09+.234*random())).add(V(.026,.235*Math.sin(rotate),.021))
        const mid=base.clone().addScaledVector(d,.48)
        const q=V(.021,.063,-.021).addScaledVector(horizontal,-s*.052)
        if(!mobile||k%3!==0)B.quad(base,mid.clone().sub(q),base.clone().add(d),mid.clone().add(q),[0x78854c,0x516136,0x6c7b39,0x959f60][(k+i)%4],leaf)
      }
    }
  }
  B.box(-8.22,F-.068,-59.88,9.57,.128,1.66,0x564337,garden)
  // 背面の棚状緑化。写真の段ごとの植栽と下からの投光。
  for(let j=0;j<5;j++){
    const h=3.35+1.519*j
    B.box(-7.75,h,-59.485,13.6,.076,.504,0x52464b,metal)
    for(let i=0;i<42;i++){
      const a=V(-14.27+.317*i,h,-59.58)
      const b=up(a,.77+.77*random())
      B.rod(a,b,.019,0x555341,bark,4)
      for(let k=0;k<(mobile?10:19);k++){
        const v=a.clone().lerp(b,random())
        const u=V(random()*.41-.205,.12+.175*random(),random()*-.129)
        B.quad(v,up(v,.105).addScaledVector(X,.075),v.clone().add(u),up(v,.104).addScaledVector(X,-.071),0x729355,leaf)
      }
    }
  }
  olive(B,mobile,random)
  g.panel=pool.finish(g,mat.body,'六角水盤')
  g.plane=centre.y
}


// stair.split 後のグループと材質を保ち、正面・背面・側面の該当面だけ訪問中に開く。
function openDoors(meshes){
  const mesh=meshes.find(o=>o.userData.label==='3-47-0')
  if(!mesh)throw Error('P12 の近景がありません')
  const old=mesh.geometry,xyz=old.attributes.position,idx=old.index.array
  const doors=[],p=V(),q=V()
  for(let j=0;j<idx.length;j+=3){
    const a=p.fromBufferAttribute(xyz,idx[j]).sub(O).applyAxisAngle(Y,-angle)
    const front=Math.abs(a.z-.008)<.014
    const side=Math.abs(a.x+11.733)<.014
    const shop=side&&a.z> -12.37&&a.z< -8.35
    const exit=shop||side&&a.z< -13.62&&a.z> -15.46
    if(!front&&!exit&&Math.abs(a.z+59.12)>.014)continue
    const v=exit?-11.733:front?.008:-59.12
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
    for(let i=0;i<3;i++){
      q.fromBufferAttribute(xyz,idx[j+i]).sub(O).applyAxisAngle(Y,-angle)
      if(Math.abs((exit?q.x:q.z)-v)>.014){x0=Infinity;break}
      x0=Math.min(x0,exit?q.z:q.x);x1=Math.max(x1,exit?q.z:q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)
    }
    // 4階の左の窓と扉。面は屋根の勾配で区切られた三角形なので、範囲で6枚を選ぶ。
    const high=front&&[[-7.93,-2.974,bistroFloor,12.534],[-2.974,.825,bistroFloor,12.534],[-9.368,-2.974,12.534,14.296],[-9.368,.825,12.534,14.296]]
      .some(q=>[x0,x1,y0,y1].every((v,i)=>Math.abs(v-q[i])<.018))
    if(high){doors.push(j);continue}
    const ref=shop?(x0< -12?[-12.35,-11.51,.082,2.37]:x0< -10?[-11.51,-9.211,.082,2.37]:[-9.211,-8.371,.082,2.37]):exit?[-15.444,-13.635,.082,2.236]:front?[-7.93,-3.869,H,H+2.8]:[-14.92,11.08,-.025,12.16]
    if([x0,x1,y0,y1].every((v,i)=>Math.abs(v-ref[i])<.018))doors.push(j)
  }
  if(doors.length!==18)throw Error('P12 扉位置を再照合してください')
  const copy=old.clone()
  for(const j of doors)copy.index.array.fill(idx[j],j,j+3)
  mesh.geometry=copy
  return ()=>{mesh.geometry=old;copy.dispose()}
}
function mirrorPass(renderer,mobile,u){
  let rt
  const alt=new T.PerspectiveCamera(),matrix=new T.Matrix4()
  const draw=(room,cam)=>{
    if(!rt)rt=new T.WebGLRenderTarget(mobile?576:960,mobile?324:540,{depthBuffer:true})
    const target=renderer.getRenderTarget(),before=room.panel.visible
    const side=mobile?688:1104
    const height=Math.max(1,Math.round(side/Math.max(1,cam.aspect)))
    const width=Math.max(1,Math.round(side*Math.min(1,cam.aspect)))
    if(height!==rt.height||width!==rt.width)rt.setSize(width,height)
    alt.matrixAutoUpdate=false
    alt.layers.mask=cam.layers.mask
    alt.projectionMatrix.copy(cam.projectionMatrix)
    alt.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
    matrix.makeScale(1,-1,1).setPosition(0,2*room.plane,0)
    alt.matrix.multiplyMatrices(matrix,cam.matrixWorld)
    alt.updateMatrixWorld(true)
    u.specularMap.value=null
    room.panel.visible=false
    try{
      renderer.setRenderTarget(rt)
      // 円卓の後ろの開口には、葡萄と天井に加えて隣の展示室も映る。
   if(room.reflect)u.tablePlane.value=room.plane
   renderer.render(room.reflect?room.parent:room,alt)
      u.specularMap.value=rt.texture
      u.ready.value=1
    }finally{
      u.tablePlane.value=-100
   renderer.setRenderTarget(target)
      room.panel.visible=before
    }
  }
  return {draw,dispose:()=>rt?.dispose()}
}
const layer=15
// signal が中断されたら、その場で入場の印と取り付けた物を外し、null を返す。
export async function openFrance(world,{mobile=false,signal}={}){
  const {scene,camera,renderer,light}=world
  const building=world.groups.find(g=>g.key==='47')
  if(signal?.aborted)return null
  if(!building||building.frVisit)throw Error('フランス館の入場状態を確認してください')
  // 入場ごとに別の印を置く。遅れて終わった前の入場が、次の入場の印を消さない。
  const ticket={}
  building.frVisit=ticket
  let restore,mat,surface,lit=false,closed=false
  const root=new T.Group()
  root.position.copy(O);root.rotation.y=angle;root.name='フランス館 常設展示・庭'
  const rooms=[],names=['鼓動','空中回廊','ワードローブ','吹き抜け','曲面シアター','エスカレーター','奇跡の庭','地層と円形室','白い展示室','光の幕の下','退館通路','売店','2階の窓際の席','ビストロの正面','ビストロのテラス','ビストロの店内']
  function leave(){
    if(closed)return
    closed=true
    signal?.removeEventListener('abort',leave)
    if(building.frVisit===ticket)delete building.frVisit
    // 待っている間に他の館が変えたレイヤーを保ち、ここで足した1枚だけを戻す。
    if(lit)camera.layers.disable(layer)
    restore?.()
    root.removeFromParent()
    root.traverse(o=>o.geometry?.dispose())
    if(mat){mat.u.ink.value?.dispose();mat.body.dispose();mat.glass.dispose();mat.dots.dispose()}
    surface?.dispose()
  }
  signal?.addEventListener('abort',leave,{once:true})
  try{
    const select=()=>world.detail(hall(-6,7.2,0))
    // 近景が残っていても選び直す。直前の離脱で保留された解放から、この区画を外す。
    const first=select()
    if(building.hi)first.catch(()=>{})
    for(let i=0;i<120&&!building.hi;i++){
      await (i?select():first)
      if(closed)return null
      if(!building.hi)await new Promise(done=>setTimeout(done,16))
      if(closed)return null
    }
    if(!building.hi)throw Error('フランス館の読込待ち')
    restore=openDoors(building.hi)
    lit=!camera.layers.isEnabled(layer)
    camera.layers.enable(layer)
    mat=materials(light)
    surface=mirrorPass(renderer,mobile,mat.u)
    scene.add(root)
  }catch(e){
    if(closed)return null
    leave();throw e
  }
  const makers=[entrance,passage,wardrobe,atrium,cinema,descent,yard,alsace,whiteHall,below,exitHall,boutique,lounge,bistroFront,bistroTerrace,bistro]
  const start=route.find(p=>p.name==='空中回廊').s-4
  let curtainTime,orbTime,returnTime
  function update(seconds=0,s=0){
    if(closed)return
    camera.updateMatrixWorld()
    const p=camera.position.clone().sub(O).applyAxisAngle(Y,-angle)
    const {x,y,z}=p
    const inside=x> -18.8&&x<13&&z> -77&&z<13.4&&y<15
    root.visible=inside
    if(!inside)return
    const lowerHall=y<=3.4&&z< -18&&z> -49
    // 4階にいる間は階下の展示室を作らず、既にある部屋も隠す。回廊の右側だけは階下の入口が見える。
    const upstairs=y>7.6&&z> -15.2&&x> -9.2,above=y>11.3&&(z<3.8||x< -2.4)
    const enabled=[
      z> -28.5&&(y>3.4||z> -1&&x> -11)||lowerHall&&z> -37,
      z< -12&&y>3.4&&z> -46||lowerHall,
      z< -34.2&&z> -49.8&&y>3.4,
      z< -39&&z> -55&&x<4.8&&y>3.4,
      z< -43.8&&z> -58.5&&y>4.8,
      z< -46,z< -54&&y<5.2,
      y<3.4&&z< -37&&z> -65&&(z> -55.55||x< -9.48),
      y<3.4&&z> -55&&z< -25,
      lowerHall||y>3.4&&z> -41&&z< -21,
      y<3.4&&z> -41&&(x< -11||z< -1),
      y<3.4&&z> -41&&(x< -11||z> -19&&z< -1),
      z> -1&&x> -11].map(v=>v&&!above).concat(z> -1||upstairs,upstairs,upstairs)
    for(let i=0;i<enabled.length;i++){
      if(enabled[i]&&!rooms[i]){
        const part=room(root,mat,names[i],(B,G,g)=>makers[i](B,G,g,mat,mobile))
        part.traverse(m=>m.layers.set(layer))
        rooms[i]=part
      }
      if(rooms[i])rooms[i].visible=enabled[i]
    }
    if(enabled[11])rooms[11].swing(x,z)
    // 窓の奥は、店内を作る前だけ暗い板でふさぐ。
    if(enabled[13])rooms[13].veil.visible=!upstairs
    const u=mat.u
    if(enabled[3]){
      if(orbTime===undefined&&x< -4.48)orbTime=seconds
      moveOrb(rooms[3],seconds-(orbTime??seconds),u)
    }
    root.updateMatrixWorld(true)
    u.wineTime.value=seconds
    u.pixelHeight.value=renderer.domElement.height
    if((s===null?y>5.5&&z< -24:s>=start)&&curtainTime===undefined)curtainTime=seconds
    const t=limit(seconds-(curtainTime??seconds),0,readings.at(-1)[0])
    let j=0
    while(j<readings.length-2&&readings[j+1][0]<t)j++
    const a=readings[j],b=readings[j+1]
    u.pulse.value.fromArray(a,1).lerp(V().fromArray(b,1),(t-a[0])/(b[0]-a[0])).multiplyScalar(1/255)
    if(enabled[9]){
      if(y<3.4&&returnTime===undefined&&z> -37.63)returnTime=seconds
      const sec=lower[0][0]+seconds-(returnTime??seconds)
      if(y<3.4)u.pulse.value.set(read(lower,sec),read(lower,sec,2),read(lower,sec,3)).multiplyScalar(1/255)
      u.returnGlow.value.set(read(lower,sec,4),read(lower,sec,5),read(lower,sec,6)).multiplyScalar(1/255)
    }
    // 乗員が段鼻の境界に乗り続けないよう、踏板の中央を足元に同期。
    u.advance.value=(limit((riserStart-x)/going,0,treadCount)+.5)%1
    u.ready.value=0
    if(enabled[7]&&x> -4.2&&z> -52.7&&z< -43.7)surface.draw(rooms[7],camera)
    else if(enabled[6]||enabled[2])surface.draw(rooms[enabled[6]?6:2],camera)
  }
  function look(s,seconds=0,pose=viewpoint(s)){
    world.aim(pose.p,pose.t,pose.fov)
    update(seconds,s)
    return pose
  }
  function reset(){curtainTime=orbTime=returnTime=undefined}
  return {root,viewpoint,views,route,length,look,update,leave,reset,orbHeight:()=>rooms[3]?.ball.position.y??sphere.y}
}

// 下階は後面と側面の開口、上階の吹き抜けを基準に案内経路を構成。
// 部屋の寸法・什器の座標は実測図がなく、映像上で特定できる部材のみを扱う。
function shell(B,x0,x1,z0,z1,h,c,k){
  const x=(x0+x1)*.5,z=(z0+z1)*.5
  B.box(x,F-.046,z,x1-x0,.092,z1-z0,c,k)
  B.box(x,h+.042,z,x1-x0,.084,z1-z0,c,k)
}
function partition(B,line,height,c,k,width=.075){
  for(let j=1;j<line.length;j++)B.panel(at(...line[j-1],F),at(...line[j],F),height-F,width,c,k)
}
function spot(B,p,q,c,gain=1.2){
  const end=q.clone().lerp(p,-.04)
  B.rod(p,q,.092,0x191721,metal,9)
  B.rod(q,end,.067,c,lamp,9,.067,gain)
}

// 実写 1134～1224秒。小球を芯に、乳白のガラス状の球と琥珀色の球が
// 斜めに入れ替わる。中心の反射面は庭・空中回廊と同じ描画先を共有する。
// 展示室の写真と歩行映像から外形を取った手の習作。下は塑像の精密計測ではない。
function castHand(B,base,yaw,height,s,pose,c,k){
  const lift=V(0,1,0),r=V(Math.cos(yaw),0,-Math.sin(yaw)),n=V(Math.sin(yaw),0,Math.cos(yaw))
  const point=(x,y,z)=>base.clone().addScaledVector(r,(x*s+(pose===1?.075*y:0))*height)
    .addScaledVector(lift,y*height).addScaledVector(n,z*height)
  const cu=pose===2?.16:pose===1?.10:.045
  let prev
  for(const [y,w,t,x,d] of [[.0,.128,.102,.047,.012],[.083,.157,.108,.037,0],[.16,.126,.102,.031,0],[.283,.098,.079,.004,.027],[.361,.124,.092,-.011,.045],[.47,.174,.104,0,.059],[.551,.185,.086,.005,.056],[.598,.171,.072,.016,.044],[.628,.126,.046,.032,.041],[.643,0,0,.027,.053]]){
    const v=[]
    for(let i=0;i<16;i++){
      const a=tau*i/16,u=Math.cos(a),h=Math.sin(a)
      v.push(B.vert(point(x+w*u,y+.015*u,d+t*h+.013*(u*u-.5)),c,k,1.05+.036*Math.cos(4*a)))
    }
    if(prev)for(let j=0;j<16;j++){const q=(j+1)%16;B.face(prev[j],prev[q],v[q],v[j])}
    prev=v
  }
  const finger=(points,radii)=>{
    let a
    for(let i=0;i<points.length;i++){
      const t=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize()
      const side=V().crossVectors(t,n).normalize(),rad=V().crossVectors(side,t)
      const b=[]
      for(let j=0;j<8;j++){
        const phi=j*tau/8,q=height*radii[i]
        b.push(B.vert(points[i].clone().addScaledVector(side,q*Math.cos(phi)).addScaledVector(rad,.93*q*Math.sin(phi)),c,k,1.054))
      }
      if(a)for(let j=0;j<8;j++){const q=(j+1)%8;B.face(a[j],a[q],b[q],b[j])}
      a=b
    }
  }
  for(let j=0;j<4;j++){
    const w=[.161,.081,-.009,-.098][j],d=[.071,.046,.005,-.034][j],b=[.792,.902,.981,.935][j]
    const h=pose===1?b-[.061,.086,.012,.124][j]:b
    const z=.057-.017*j
    const p=(u,y,a,f)=>point(w+d*u,.551+y*(h-.551),z-a*cu+f)
    finger([p(0,0,0,.005),p(.27,.197,.021,0),p(.653,.51,.17,0),p(.85,.735,.48,0),p(.99,.94,.96,.008),p(1,.982,1,.003),p(1,1,1,-.009)],[.041,.047,.038,.037,.028,.02,0])
  }
  finger([point(-.039,.361,.092),point(-.129,.442,.121),point(-.238,.533,.117),point(-.29,.589,.091),point(-.364,.628,.074),point(-.389,.627,.057)],[.077,.072,.061,.046,.032,0])
}
function stoneCase(B,mat){
  // 床から奥壁の前に台を立て、右の説明板に三言語の見出しを置く。
  const z=-54.964
  B.box(-7.325,1.006,z,.43,.523,.424,0x1a1116,metal)
  B.box(-7.325,.826,z,.448,.026,.45,0xffdfb5,lamp,1.4)
  B.box(-7.325,1.28,z,.397,.031,.39,0x2b2225,metal)
  castHand(B,V(-7.324,1.295,z),.22,.977,1,1,0xe9bd80,30)
  spot(B,V(-7.26,2.639,z+.217),V(-7.302,2.49,z+.197),0xfff5cf,1.46)
  for(const s of [-1,1])spot(B,V(-7.325+.731*s,.787,z+.208),V(-7.325+.668*s,.875,z+.173),0xfff4d9)
  B.box(-6.074,1.693,-54.6,.777,2.069,.12,0x191319,metal)
  B.box(-6.074,1.693,-54.523,.636,1.956,.012,0xfdc084,lamp,1.01)
  lettering(B,mat,V(-6.074,1.693,-54.512),X,.611,1.907,[1316,845,213,538])
}

function grapeLights(B,g,mat,mobile,arc){
  const berry=31,table=27
  const shade=group(g,'アルザス　円天井と吊り照明'),b=batch(),mirror=batch()
  const x=-.25,z=-47.91
  const point=(x0,y,z0)=>V(x+x0,y,z+z0)
  const ball=(o,r,c,f,k=berry)=>{
    const n=mobile?10:16,m=mobile?7:10
    const vertex=(i,j)=>{
      const a=i*tau/n,h=pi*(j/m-.5),l=r*Math.cos(h)
      return b.vert(o.clone().add(V(Math.cos(a)*l,r*Math.sin(h),Math.sin(a)*l)),c,k,f*(.8-.2*Math.sin(h)+.17*Math.sin(a+1.)*Math.cos(h)))
    }
    let last=[]
    for(let j=0;j<=m;j++){
      const ring=[]
      for(let i=0;i<n;i++)ring.push(vertex(i,j))
      if(j)for(let i=0;i<n;i++){const k=(i+1)%n;b.face(last[i],last[k],ring[k],ring[i])}
      last=ring
    }
  }
  const rings=[[1.934,1,0,.174],[2.222,4,.241,.168],[2.493,5,.296,.171],[2.815,4,.32,.212],[3.127,5,.285,.168],[3.416,4,.256,.17],[3.683,3,.195,.156],[3.939,3,.179,.132],[4.176,2,.133,.12],[4.392,1,0,.1]]
  for(let j=0;j<rings.length;j++){
    const [y,n,d,r]=rings[j]
    for(let i=0;i<n;i++){
      const a=i*tau/n+j*1.19,p=point(d*Math.cos(a),y+.039*Math.sin(i*4+j),d*Math.sin(a))
      // 実は黄緑、枯れ色、暗い茶緑の三色が混じる。上ほど暗く、下ほど淡い。
      const tone=Math.sin(i*2.37+j*2.73)+(3.05-y)*.42
      ball(p,r*(.98+.09*Math.cos(i*17+2*j)),tone<-.35?0x76602f:tone<.45?0xa39259:0xc3bd87,tone<-.35?.72:1)
      if(n>1){
        const v=p.clone().sub(point(0,p.y,0)).multiplyScalar(.45).add(point(0,p.y+.13,0))
        ball(v,.041,0xfff0b4,1.55,lamp)
      }
    }
  }
  b.rod(point(0,1.91,0),point(0,4.61,0),.027,brass,metal)
  for(let i=0;i<7;i++){
    const a=tau*i/7
    b.rod(arc(a,.126,4.61),arc(a,.126,3.51),.0035,caseBrown,metal,4)
  }
  b.rod(point(0,4.6,0),point(0,4.644,0),1.79,0xf09a80,28,56,1.79,.93)
  g.plane=.858;g.reflect=shade
  B.rod(point(0,F,0),point(0,.794,0),.62,0x271412,metal,40)
  mirror.rod(point(0,.796,0),point(0,g.plane,0),1.26,0x431910,table,64)
  for(let i=0;i<64;i++){
    const t=tau*i/64,a=t+tau/64
    B.rod(arc(t,1.26,.842),arc(a,1.26,.842),.012,0xc17f49,metal,5)
  }
  g.panel=mirror.finish(g,mat.body,'アルザス　円い鏡面')
  return b
}

function alsace(B,G,g,mat,mobile){
  const k=18,dusk=0x140e13
  shell(B,-13.31,-11.03,-59.12,-55.48,3.19,dusk,k)
  shell(B,-13.31,.73,-55.48,-52.41,3.19,dusk,k)
  shell(B,-4.36,3.87,-52.41,-43.87,4.65,dusk,k)
  partition(B,[[-13.27,-59.11],[-13.27,-54.51],[-12.91,-53.21],[-11.53,-52.54],[-2.24,-52.54],[-2.132,-50.961]],3.21,dusk,k)
  partition(B,[[-11.06,-59.11],[-11.06,-55.48],[-8.51,-55.48],[-8.51,-54.73]],3.21,dusk,k)
  partition(B,[[-5.83,-54.73],[-5.83,-55.48],[-1.84,-55.48],[.6,-54.71],[.588,-51.392]],3.21,dusk,k)
  for(const x of [-13.198,-11.182])B.box(x,1.39,-59.08,.077,2.56,.12,iron,metal)
  B.box(-12.19,2.58,-59.08,2.05,.09,.125,iron,metal)
  B.box(-12.19,2.89,-59.116,2.13,.58,.09,dusk,k)
  B.box(-.772,3.243,-51.594,3.29,.124,1.673,dusk,k)
  // 折れた光の縁と、岩の割れ目に収まった照明付きのガラスケース。
  for(const [y0,y1,z0,z1]of [[.14,1.64,-57.29,-56.66],[1.64,3.18,-56.66,-57.21]]){
    B.rod(V(-13.18,y0,z0),V(-13.18,y1,z1),.032,0xff8654,lamp,5,.032,1.38)
    B.quad(V(-13.17,y0,z0),V(-13.17,y1,z1),V(-13.1,y1,z1+.21),V(-13.1,y0,z0+.21),0x8c4437,k)
  }
  for(const x of [-8.51,-5.83])B.box(x,1.64,-55.019,.162,3.07,.91,0x18121b,k)
  for(const y of [.383,2.916])B.box(-7.17,y,-55.06,2.63,.525,.89,0x34211e,k)
  B.box(-7.17,1.67,-55.475,2.67,2.1,.053,0x805542,k)
  G.box(-7.17,1.655,-54.581,2.49,2.079,.012,iron,glass)
  B.box(-7.17,2.65,-54.74,2.24,.015,.07,0xffcc85,lamp,1.47)
  B.box(-7.17,.711,-55.02,1.86,.137,.51,0x261820,metal)
  B.box(-7.17,.71,-54.748,1.76,.025,.04,0xffb46a,lamp)
  stoneCase(B,mat)
  // 岩肌は粗い凹凸のある面で構成。投影や採取画像は使用しない。
  for(const [a,b,z,sign] of [[-11.47,-2.31,-52.59,-1],[-10.82,-8.61,-55.43,1],[-5.68,-1.86,-55.43,1]]){
    const n=Math.ceil((b-a)*(mobile?3:6)),m=mobile?9:16
    const pt=(i,j)=>V(a+(b-a)*(i+.12*Math.sin(7*j+3*i))/n,F+(3.19-F)*(j+.24*Math.sin(i*1.43+j))/m,z+sign*(.09+.063*Math.sin(12.3*i+5.3*j)))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)B.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),0x382526,k)
  }
  const arc=(t,r,y)=>V(-.25+r*Math.cos(t),y,-47.91+r*Math.sin(t))
  const vault=grapeLights(B,g,mat,mobile,arc)
  for(let i=0;i<80;i++){
    const t=tau*i/80,b=t+tau/80
    const gap=i>=53&&i<63||i>=79||i<7
    const h=gap?3.18:F
    vault.panel(arc(t,3.59,h),arc(b,3.59,h),4.65-h,.093,0xa0502f,28)
    vault.panel(arc(t,1.852,4.473),arc(b,1.852,4.473),.18,.133,0x181219,metal)
    if(i%4===0)spot(vault,arc(t,1.87,4.499),arc(t,2.056,4.28),0xffb275)
  }
  vault.finish(g.reflect,mat.body,'円形の壁と光の粒')
  partition(B,[[3.328,-48.19],[3.84,-48.14]],4.66,dusk,k)
  partition(B,[[2.807,-46.033],[3.84,-46.18]],4.66,dusk,k)
  B.box(3.813,3.99,-47.164,.104,1.836,2.26,dusk,k)

}


// 白い展示室の入口、奥の三言語表記と期間展示の扉前。
// 1241.91、1244.23、1396.15、1741.15秒と「トワル」の正面写真を照合。
// 画像を転写せずに文字を組む。字間、書体、細かいキャプションは未確定。
function lettering(B,mat,center,right,width,height,area,ink=0x11111b){
  if(!mat.u.ink.value&&typeof document!=='undefined'){
    const paper=document.createElement('canvas')
    paper.width=1536;paper.height=1536
    const ctx=pen(paper.getContext('2d'),letters)
    ctx.fillStyle='#11111b'
    ctx.textAlign='right'
    function line(text,x,y,w,px,font='Arial, sans-serif'){
      ctx.font=(font.includes('cursive')?'italic ':'')+px+'px '+font
      const k=w/ctx.measureText(text).width
      ctx.save();ctx.translate(x,y);ctx.scale(k,1);ctx.fillText(text,0,0);ctx.restore()
    }
    const quote=[
      ['« SI LES TOILES LAISSENT LE CHAMP LIBRE À L’IMAGINATION,',1136],
      ['LES ROBES SONT DES RÉALITÉS »',601],['CHRISTIAN DIOR',319],
      ['「実際、トワルがいつまでも原案の魅力を保っていて、想像を自由にさせて',1292],
      ['くれているのに対して、ドレスは現実的です」',794],['クリスチャン・ディオール',439],
      ['“WHEREAS THE TOILES LEAVE THE IMAGINATION FREE TO CONCEIVE THE REST,',1413],
      ['DRESSES ARE THE REALITY”',481],['CHRISTIAN DIOR',316]
    ]
    quote.forEach(([str,w],j)=>line(str,1480,[68,117,216,350,402,501,634,684,780][j],w,37))
    ctx.textAlign='left'
    for(const [j,[s,w]] of [['LA MAIN',177],['QUI CRÉE',210],['創造する手',211],['THE HAND',221],['THAT CREATES',316]].entries())
      line(s,42,[908,955,1032,1103,1150][j],w,38)
    line('Auguste Rodin',42,1387,205,25,'Georgia, serif')
    line('オーギュスト・ロダン',42,1426,244,23)
    ctx.textAlign='center'
    for(const [j,[s,w]] of [['INSTALLATION TEMPORAIRE',375],['de Jean Jullien',203],['POUR LA FONDATION TARA.',361],['du 15 mai au 12 juin 2025',338],['musique de',155],['Nicolas Jullien',237]].entries())
      line(s,1024,[1105,1140,1179,1216,1277,1311][j],w,j===5?28:23,'Georgia, serif')
    // 1798.57、1800.88秒のガラス扉にある4枚。印字の明暗だけを採取。文言は未確定。
    const notices=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAQAHgAAAAAAAAAAAA8AAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABww/6CAAACQPCAAAAA3///xAAf4//0AAAAD//////////8AAAAD//////////8AEAAA/v///////+AAEAAAAA+P4EAQ8AAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAB////wfwAAAAAAAAD////////wf7gAACD////////5//wAAAD////////5/+gAAAAf8PwDaH/w/4AAAAAAAAAAAAfgAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEIAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/H8AH+AAAAAAAAf///////+AAAAAAAf///////+AAAAAAAPz//////+AAAAAAAAA//+H//8AAAAAAAAAAAAAPCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAMgAAAAAAAAAAAAAEADAAAAAAAAAAAAAEAAAAB/+AAAAAAAAEAAAAD//8AAAAAAAEHgAAH///+fgAAAEEPAAAf/////wAAAMAIAAAHj////wAAH8AIYAAAAAf//AAAP8AP+f+QAAIA0AAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAAAgAAAAAAAAAAEAB///////H/+AAAAAB///////////wAAAA///////////4AEAA///////////4AEAAAAAAAw/j///4AEAAAAAAAAAAAD/AAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAEAAB///+AAMAAAAAAAAD/////////wAAAAAB//////////AAAAAAP////////8AAAAAABgP//////gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZ//4D///AAAAAAAA////////AAAAAAAA////////gAAAAAAA////////gAAAAAAAH//////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABvwf//4AAAAAAAAAH////////gAAAAAAH////////gAAAAAAD////////gAAEAAAAAA//8//8AAAAAAAAAAA4AAAAAAAEAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4sAAAAAAAAAAAAAB///54cw+PAADf+AB/////////////+AB//////////////AA//////////////gA3f/78v////////AAAAAAAAAHjAAH/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAf/////wAAAAAAAAAf/////wAAAAAAAAAf/////gAAAAAAAAAf/////AAAAAAAAAAe8/z/kAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAABgAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/4AAAAAAAAAAAAAB//4AAAAAAAAAAAAA//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/+AAAAAAAAAAAAAf/////AAAAAAAAAAP/////gAAAAAAAAAAAAAB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//wAAAAAAAAAAAAB//x//78BgAfAB4AB//5////f/////+AAAAQgeD8H//////AAAAAAAAAAAAA///AAAAP/A4A4AAAAAEAAAAP//////9/wAAAAAAH////////+AAAAAAAAAAB5h5/+AAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwHAAAAAAAAAAAAAD//8D+AA8AAfgAAAD//+H/g//8D//AAAA//+D/gH/+D//wAAAAAAAAAAAAAf/wAAAAAAAAAAAAAACAAAAB/9/+P/4H8AAAAAAD//////////AAAAAB//////////gAAAAAAAAAAH4AQfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4BZ+RAAAAAAAAAA//////wAAAAAAAAAf/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAQAAAAAAACAAAAAgAQAAAAAAAAAAAAQAAAAAAAAAAAAAACH//wAAAAAAAAAAAAH//4AAAAAAAAAAAAH//wAAAAAAAAAAAQAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAA7wAACgAAAAAAAAAA//////AAAAAAAAAA//////AAAAAAAAAAb/CALwgAAAAAAAAAAAAAAAkAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAggAAAAAAAAAAAAACAAAAAAA/AH0QzDCyf/xExAB//////////////gB///////3+/////gB//////////////oAgAEAASAABEgAgRIAAAfvn4PwH//1AAAAAAf/3/f/////gAAAAAf////////8AAAAAAf////////9AAAAAAAAAFAAAAAAAAAAAACAAAAAAAAYAAAAAACAAAAAIAAYAAAAAAAAgAAAAAAgAAAAAAkAAAAAAAAgAAAAEAAAAAAAAAABgAAAHgYAH8AABgH/8gAAH/f8P/5//+P//8AAH//+//7v//H//8AAH////////////4AAD/3/r+gMARH+/gAAAABAACAAAADAAAAAADH////////9gAgAAP//////////wAQAAP//////////4AAAAH//////////4AAAADBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAADAAAAAAAAAAAAAkADgAAAAAAAAP///n//4AAAAAAAAP//////8AAAAAAAAH//////4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')
    for(let j=0;j<256;j++)for(let i=0;i<96;i++){
      if(notices.charCodeAt(j*12+(i>>3))&(128>>(i%8)))ctx.fillRect(452+i*3,852+j*2+Math.floor(j/64)*11,3,2)
    }
    line('La France est Amour',744,1491,521,48,'Snell Roundhand, Georgia, cursive')
    line('SAINT JAMES',1257,1468,309,41,'Georgia, serif')
    ctx.textAlign='left'
    line('ARTEUM',42,1512,250,64,'"Arial Black", Arial, sans-serif')
    for(const [i,t] of ['LA MAIN','QUI FAÇONNE','形づくる手','THE HAND','THAT SHAPES','Auguste Rodin','オーギュスト・ロダン'].entries()){
      line(t,1327,[886,914,966,1010,1039,1240,1262][i],[93,159,103,125,171,112,136][i],i>4?13:21)
    }
    const tx=new T.CanvasTexture(paper)
    tx.anisotropy=4;tx.flipY=false
    mat.u.ink.value=tx
  }
  const [x,y,w,h]=area
  const pt=(a,b)=>B.vert(up(center,(.5-b)*height).addScaledVector(right,(a-.5)*width),ink,23+(x+w*a)/4096,(y+h*b)/1536)
  B.face(pt(0,0),pt(1,0),pt(1,1),pt(0,1))
}

// 白い曲面の展示台、独立ガラスケース、壁付き棚。収蔵品や映像は含めない。
// 白い展示室の縫製見本。胴・裾・襟を別の断面から取り、折り目を裾へ広げる。
function atelier(B,G,mobile){
  const pale=0xfffafa,ink=0x160f19,cream=0xf2eae4
  function pose(x,y,z,a=0,scale=1){
    const s=Math.sin(a)*scale,c=Math.cos(a)*scale
    return (u,h,v)=>V(x+c*u+s*v,y+h*scale,z-s*u+c*v)
  }
  function rings(M,p,c,k,n,bands,pleat=0,gain=1){
    let prev
    for(const [y,w,d,fold=0,u=0,v=0]of bands){
      const row=[]
      for(let i=0;i<n;i++){
        const a=tau*i/n,b=1+fold*Math.cos(a*pleat)
        row.push(M.vert(p(u+b*w*Math.cos(a),y,v+b*d*Math.sin(a)),c,k,gain*(1-.038*fold*Math.cos(a*pleat))))
      }
      if(prev)for(let i=0;i<n;i++){const j=(i+1)%n;M.face(prev[i],row[i],row[j],prev[j])}
      prev=row
    }
  }
  function suit(p,c,h,style,model,trim){
    const gown=style>0,m=model?6:mobile?12:20
    const width=[.335,.371,.239,.182,.467][style],fall=gown?.15:.287
    const n=model?(style===4?12:8):mobile?24:48
    const skirt=gown?c:ink,stem=model?.021:.01
    B.rod(p(0,0,0),p(0,.77,0),stem,cream,metal,5)
    rings(B,p,skirt,25,n,[[fall+.023,.925*width,width*.716,.04],[fall,width,.73*width,.052],[fall+.088,width*.95,.7*width,.044],[.71,.165,.128,.024],[.88,.131,.103]],n/2,h)
    const full=style===0||style===4,collared=style===0||style===3
    const body=full?[[.795,.246,.145],[.855,.236,.14],[.954,.171,.11]]:[[.831,.149,.116]]
    body.push([1.02,.124,.092],[1.109,.146,.111,0,0,.009],[1.21,.168,.124,0,0,.019],[1.296,.167,.097],[1.38,collared?.193:.153,.073],[1.405,.073,.061],[1.402,0,0])
    rings(B,p,c,25,m,body,0,h)
    const neck=gown?0x9b7759:cream
    rings(B,p,neck,25,m,[[1.33,.075,.07],[1.46,.055,.051],[1.464,.045,.043],[1.464,0,0]],0,.95)
    if(model&&style!==3)return
    if(collared||full)for(const s of [1,-1]){
      const q=(x,y,d)=>p(s*x,y,d)
      rings(B,q,c,25,m,[[.82,.055,.049,0,.25,.046],[1.059,.046,.052,0,.22],[1.295,.059,.081,0,.185],[1.373,.035,.049,0,.17],[1.379,0,0,0,.17]],0,h*.973)
      if(model)continue
      B.quad(q(.012,1.23,.149),q(.155,1.355,.081),q(.067,1.411,.053),q(-.016,1.28,.124),c,25,1.13*h)
      B.quad(q(-.006,1.116,.126),q(.128,1.318,.104),q(.128,1.34,.098),q(.003,1.245,.15),c,25,.86*h)
      B.rod(q(.028,1.137,.123),q(.026,.988,.102),.0035,c,25,4,.002,.62)
      B.rod(q(.102,.916,.118),q(.186,.882,.087),.005,c,25,4)
    }
    if(trim)for(const [y,v] of [[.933,.123],[.982,.104],[1.033,.1],[1.079,.117],[1.131,.135]]){
      B.rod(p(.006,y,v-.008),p(.006,y,v+.006),.012,c,25,7,.01,.68)
    }
  }
  // 1276～1290秒。三色のスーツを弧に沿わせて、細い脚の上に香水瓶を置く。
  for(const [x,z,a,c]of [[6.47,-49.22,.07,0x174580],[7.54,-49.18,-.046,0xfffbf9],[8.63,-49.04,-.245,0xde1739]]){
    const p=pose(x,.58,z,a,1.11)
    suit(p,c,1.165,0,false,true)
    const v=pose(x-.442,.58,z+.19,a)
    B.rod(v(0,0,0),v(0,.982,0),.009,0xc6bdb0,metal,5)
    B.rod(v(0,.94,0),v(0,.96,0),.098,pale,25,14)
    rings(B,v,c,24,12,[[.96,.046,.046],[.971,.046,.046],[.99,.018,.018],[1.07,.047,.047],[1.124,.045,.045],[1.143,.017,.017],[1.16,.022,.022]],0,1.07)
    B.rod(v(0,1.154,0),v(0,1.18,0),.021,brass,24,7,.032)
    rings(G,v,pale,glass,12,[[.96,.092,.092],[1.207,.092,.092],[1.247,.074,.074],[1.257,0,0]])
  }
  // 1258秒。手の小彫刻の石台と、交差・離反する左右の手と指。
  const hand=pose(5.42,.794,-49.19,-.28)
  B.rod(hand(0,0,0),hand(0,.051,0),.166,cream,25,20)
  for(const s of [-1,1]){
    const h=(u,y,v)=>hand(s*(u-.081*Math.max(0,y-.18)/.25),y,s*(v+.023))
    rings(B,h,pale,29,14,[[.05,.074,.048,0,.055,.017],[.11,.055,.042,0,.051,.025],[.165,.064,.048,0,.055,.032],[.229,.071,.042,0,.069,.033],[.258,.062,.032,0,.076,.031]],0,.92)
    for(let i=0;i<5;i++){
      const x=.024+i*.031,d=(i-.53)*.018-.022,height=[.397,.421,.412,.372,.318][i]
      const base=h(i===4?.107:x,i===4?.18:.241,i===4?.006:.036)
      const mid=h(x+d*.56,(height+base.y-.794)*.5,i===4?-.016:.043)
      const end=h(x+d,height,i===4?-.018:.013)
      B.rod(base,mid,.014,pale,29,7,.014)
      B.rod(mid,end,.012,pale,29,7,.009)
      B.rod(end,up(end,.007),.009,pale,29,6,.004)
    }
  }
  // 1299～1307秒。透明な椅子の丸い背、白い服、菱形の意匠の手提げ。
  const seat=(p)=>{
    for(let i=0;i<22;i++){
      const a=tau*i/22,b=a+tau/22
      const q=d=>p(.21*Math.cos(d),.725+.237*Math.sin(d),-.221)
      B.rod(q(a),q(b),.012,0xf3edff,24,4,.012,.89)
      G.quad(q(a),q(b),p(0,.725,-.221),p(0,.725,-.221),pale,glass)
    }
    for(let i=-8;i<=8;i++){
      const x=i*.024,w=.24*Math.sqrt(1-(x/.212)**2)
      B.rod(p(x,.725-w,-.221),p(x,.725+w,-.221),.002,pale,24,3)
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=p(.196*i,.42,.183*j)
      G.rod(p(.2*i,0,.19*j),a,.022,pale,glass,6,.036)
      B.rod(p(.2*i,0,.19*j),a,.004,pale,24,4)
      if(j<0)B.rod(a,p(.129*i,.553,-.219),.012,pale,24,5)
    }
    G.box(...p(0,.433,0).toArray(),.42,.062,.419,pale,glass)
    B.rod(p(-.195,.443,.186),p(.195,.443,.186),.007,pale,24,4)
  }
  B.rod(V(10.67,.794,-46.51),V(10.67,.898,-46.51),.206,pale,25,20)
  const bag=pose(10.67,.898,-46.51,-1.5)
  B.block(bag(0,.103,0),V(.021,0,.237),V(0,.203,0),V(-.116,0,.011),0xf8f3ff,25,1.18)
  for(const s of [-1,1]){
    for(let j=0;j<14;j++){
      const u=i=>bag(.067*Math.cos(pi*i/14),.20+.094*Math.sin(pi*i/14),s*.027)
      B.rod(u(j),u(j+1),.009,pale,24,6)
    }
    for(let i=0;i<7;i++)for(let j=0;j<6;j++){
      const x=(i-3)*.033,y=.023+.032*j
      B.quad(bag(x-.013,y,.06*s),bag(x,y-.013,.06*s),bag(x+.013,y,.06*s),bag(x,y+.013,.065*s),0xc8c0cb,24,.95)
    }
  }
  for(const [x,z,a,d,j] of [[5.62,-44.66,2.48,.925,3],[6.16,-44.12,1.12,1.08,1],[5.57,-43.57,-1.03,.98,2],[5.41,-42.41,.86,1.04,3],[5.08,-41.59,.72,.99,1]]){
    const p=pose(x,.49,z,a,d)
    B.rod(p(0,-.026,0),p(0,.115,0),.295,cream,19,18)
    suit(p,pale,1.19,j,false,false)
  }
  seat(pose(6.062,.481,-43.061,1.48,.94))
  seat(pose(5.166,.481,-43.943,-1.87,.95))
  B.rod(V(5.646,.465,-43.137),V(5.646,4.88,-43.137),.151,0xd0c9ce,24,26)
  // 壁面では台と見本が一組。正面中央へ向かって縮尺を変える。個々の型と配置は推定。
  const bay=(x,y,z,width,height,style)=>{
    const r=height/1.49
    const p=pose(x,y,z,-pi/2+.23*Math.sin(23*y+z),r)
    B.box(11.416-width*.47,y-.003,z,width*.93,.006,.005,pale,lamp,1.19)
    const grey=style===2?0xd9cace:0xfffbff
    if(style===5){
      rings(B,p,0xe6e0e6,24,7,[[.05,.29,.29],[.22,.17,.17],[.55,.33,.33],[.885,.365,.365],[1.22,.119,.119],[1.38,.171,.171],[1.38,0,0]])
    }else if(height>.36)suit(p,grey,1.08,style,true,false)
    else{
      const skirt=[.3,.41,.235,.186,.463][style]
      rings(B,p,grey,25,6,[[.044,skirt,.73*skirt],[.53,skirt*.72,.5*skirt],[.998,.13,.092],[1.318,.201,.091],[1.39,.069,.057],[1.4,0,0]],0,1.18)
      B.rod(p(0,1.38,0),p(0,1.477,0),.064,0xc2ab98,25,4)
    }
  }
  // 映像1315～1359秒。小さい試作と香水の形状を、光る線棚に沿わせる。
  const sizes=[10,11,12,14,15,18,21,22,23,24,24,24,24,23,22,20,19,16,15,14,11,10,9]
  let z0=-45.65
  const ratio=6.75/sizes.reduce((s,n)=>s+3.84/n,0)
  for(const [i,n] of sizes.entries()){
    const d=3.84/n,w=d*ratio,z=z0+w*.5
    z0+=w
    for(let j=0;j<n;j++){
      const u=Math.sin(i*153.5+j*631.02)*.5+.5,h=d*(.671+.282*u)
      const y=.819+d*(j+.07+.119*Math.sin(9*i))
      const choice=(i+j*3+i*j+Math.floor(h*49))%21
      bay(11.42-.52*w,y,z,w*.89,h,choice===9?5:choice%5)
    }
  }
  for(let j=0;j<18;j++)for(let i=0;i<6;i++){
    const x=4.061+.402*j,z=-50.24+1.897*i
    B.rod(V(x,4.833,z),V(x,4.865,z),.014,pale,lamp,5,.014,1.43)
  }
}

function whiteHall(B,G,g,mat,mobile){
  const milk=0xfff8fc,k=19
  lettering(B,mat,V(4.467,1.802,-50.664),X,.72,1.147,[0,851,424,672])
  lettering(B,mat,V(3.845,1.826,-40.45),V(0,0,-1),3.04,1.646,[0,0,1536,830])
  shell(B,3.78,11.53,-50.78,-38.53,4.88,0x24212a,metal)
  shell(B,3.74,8.23,-38.53,-37.07,4.87,0x191824,metal)
  B.box(7.7,4.872,-44.65,7.66,.028,12.25,milk,k)
  partition(B,[[3.8,-48.14],[3.8,-50.71],[11.46,-50.71],[11.46,-39.49],[10.43,-38.59],[7.91,-38.59]],4.88,milk,k)
  partition(B,[[3.8,-46.18],[3.8,-38.59],[4.57,-38.59]],4.88,milk,k)
  for(const x of [3.785,7.99])partition(B,[[x,-38.59],[x,-37.01]],4.87,black,metal)
  B.box(5.96,4.031,-38.53,4.63,1.68,.11,milk,k)
  const stage=(nodes,width,height)=>{
    const l=link(nodes,36,F),r=offset(l,width)
    for(let i=0;i<36;i++){
      B.panel(l[i],l[i+1],height,.031,0xf6f1f5,k)
      B.panel(r[i],r[i+1],height,.031,milk,k)
      B.quad(up(l[i],height),up(l[i+1],height),up(r[i+1],height),up(r[i],height),milk,k)
      B.panel(up(l[i],.036),up(l[i+1],.036),.053,.04,0xbcb4c1,metal)
    }
    for(const i of [0,36])B.panel(l[i],r[i],height,.024,milk,k)
  }
  stage([[4.42,-48.55],[6.21,-48.72],[8.54,-48.59],[10,-47.46],[10.14,-45.25],[9.7,-43.65]],-1.12,.47)
  stage([[6.19,-45.41],[6.77,-44.16],[6.36,-42.13],[5.42,-40.55],[4.12,-40.3]],1.56,.36)
  // 透明カバーは円筒胴と肩をつなぎ、展示台から上に小型投光器を向ける。
  for(const [x,z] of [[5.42,-49.19],[10.67,-46.51]]){
    const y=F+.47
    const p=(a,d,h)=>V(x+Math.cos(a)*d,y+h,z+Math.sin(a)*d)
    B.rod(V(x,y,z),V(x,y+.08,z),.451,0xe5dce6,k,32)
    B.rod(V(x,y+.08,z),V(x,y+.22,z),.199,milk,k,24)
    const n=mobile?15:28
    const bands=[[.443,.081],[.443,1.15],[.436,1.187],[.4,1.214],[0,1.214]]
    for(let i=0;i<n;i++){
      const t=tau*i/n,b=tau*(i+1)/n
      for(let j=1;j<bands.length;j++){
        const a=bands[j-1],e=bands[j]
        G.quad(p(t,...a),p(b,...a),p(b,...e),p(t,...e),milk,glass)
      }
      B.rod(p(t,.443,1.176),p(b,.443,1.176),.004,0xdfdeee,metal,3)
    }
    for(let j=0;j<4;j++){
      const t=pi*(j*.5+.25)
      B.rod(p(t,.363,.074),p(t,.338,.156),.023,iron,metal)
      B.rod(p(t,.338,.156),p(t,.335,.161),.017,milk,lamp)
    }
  }
  atelier(B,G,mobile)
  for(let i=0;i<9;i++){
    const a=pi*i/8
    spot(B,V(7.51+2.371*Math.cos(a),4.87,-44.9-3.57*Math.sin(a)),V(7.51+2.439*Math.cos(a),4.653,-44.9-3.62*Math.sin(a)),milk)
  }
  B.box(11.18,.397,-41.49,.534,.573,4.77,milk,k)
  B.box(11.35,.691,-41.49,.12,.023,4.61,milk,lamp)
}


// 下の展示室。映像1449〜1699秒の三つの島を、順路の手前から見える向きに置く。
// 石膏状の起伏、建物や鳥居の形、両側の台は別々の立体。実施設計にない寸法は見え方に基づく。
function archipelago(B,mobile){
  const salt=0xf4f1f7,edge=0xd6d3df,stone=0xb3adaf,white=0xfffcfb,k=26
  const box=(x,y,z,w,h,d,c=salt,g=1)=>B.box(x,y,z,w,h,d,c,k,g)
  const beam=(p,q,r=.009,c=white,l=r,n=5,g=1)=>B.rod(p,q,r,c,k,n,l,g)
  const post=(x,y,z,r,h,c,l=r)=>beam(V(x,y,z),V(x,y+h,z),r,c,l,8)
  function hill(x,z,w,d,h,seed,mesa){
    const rings=mobile?7:10,n=mobile?25:49
    let prev
    const ridge=a=>Math.sin(7*a+seed+.38*Math.cos(3*a))*.063+.087*Math.sin(4*a+seed)+.029*Math.sin(15*a-2*seed)
    for(let i=0;i<=rings;i++){
      const u=i/rings,row=[]
      for(let j=0;j<n;j++){
        const a=tau*j/n,q=a+.06*Math.sin(i*1.32+j*.38)
        const f=ridge(q)+.033*Math.sin(u*33+3*a)
        const r=1+(mesa-1)*u+f*(1.12-.64*u)
        const v=.841+h*(u+.72*f*Math.sin(u*pi))
        row.push(B.vert(V(x+w*r*Math.cos(q),v,z+d*r*Math.sin(q)),i>rings/2?salt:edge,k,.77+.28*u))
      }
      if(prev)for(let j=0;j<n;j++){
        const q=(j+1)%n
        B.face(prev[j],prev[q],row[q],row[j])
      }
      prev=row
    }
    const m=B.vert(V(x,.841+h,z),salt,k,1)
    for(let j=0;j<n;j++)B.face(prev[j],prev[(j+1)%n],m,m)
    for(let j=1;j<=28;j++){
      const a=tau*j/28,q=.79+.15*Math.cos(21*j),r=.062+.036*Math.sin(54*j)
      const l=x+w*q*Math.cos(a),t=z+d*q*Math.sin(a)
      beam(V(l,.842,t),V(l+.063*Math.sin(27*j),.916+h*.24*(1+Math.cos(j*19)),t+.045*Math.cos(7*j)),r,edge,r*.203,5,.85)
    }
  }
  // パリと首里。棟の高さを揃えず、双塔、バットレス、尖塔と二層の入母屋を区別する。
  hill(6.755,-32.26,2.18,.858,.423,1,.804)
  const a=5.99,z=-32.282
  box(a,1.49,z,1.539,.51,.507)
  box(a,1.587,z,.29,.654,.836)
  box(a,1.809,z,1.482,.07,.33,white)
  for(const s of [-1,1]){
    const p=(x,y,d)=>V(a+x,y,z+d*s)
    B.quad(p(-.741,1.846,.175),p(.722,1.846,.175),p(.722,1.983,0),p(-.741,1.983,0),edge,k,.984)
    box(a-.64,1.795,z+s*.18,.219,.69,.195)
    box(a-.64,2.149,z+s*.18,.254,.046,.219,white)
    for(let j=0;j<4;j++)box(a-.742,2.007,z+s*(.115+.046*j),.019,.213,.022,stone,.73)
    for(let j=0;j<11;j++){
      const x=-.537+.115*j
      box(a+x,1.575,z+s*.312,.028,.591,.036,edge)
      beam(p(x,1.591,.317),p(x,1.789,.157),.021,salt,.018,4)
      beam(p(x,1.84,.315),p(x,1.946,.315),.021,white,0,5)
      box(a+x+.057,1.683,z+s*.258,.038,.14,.01,stone,.65)
    }
  }
  post(a,1.914,z,.075,.561,white,.002)
  beam(V(5.21,1.624,z),V(5.181,1.624,z),.09,edge,.09,14)
  const t=7.784
  box(t,1.332,z,1.14,.187,.592,edge)
  box(t,1.522,z,.952,.23,.544)
  for(let i=-4;i<=4;i++)box(t+i*.102,1.502,z-.282,.027,.206,.023,edge)
  for(let i=0;i<2;i++){
    const w=.607-i*.109,d=.351-i*.06,h=1.596+.185*i
    if(i)box(t,h-.027,z,.754,.104,.364)
    for(const side of [-1,1])for(let j=-6;j<6;j++){
      const p=(j,s)=>V(t+(w-.168*s)*j/6,h+.124*s+.056*(1-s)*(j/6)**4,z+side*d*(1-s))
      B.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),white,k,.89+.11*i)
      beam(p(j,0),p(j+1,0),.009,edge,.009,4)
    }
    box(t,h+.129,z,2*w-.24,.036,.032)
  }
  for(let i=0;i<9;i++)box(t,1.263+.025*i,z-.55+.03*i,.278,.025,.035)
  hill(-2.42,-32.193,1.129,.743,.54,2,.402)
  const x=-2.4,d=-32.14
  for(let i=0;i<33;i++){
    const r=.927-i*.018,a=i*1.783
    const u=x+r*Math.sin(a),v=d+.713*r*Math.cos(a),h=1.092+i*.012
    box(u,(h+.927)/2,v,.198+.094*Math.sin(a*5),h-.927,.17)
    box(u,h,v,.209+.082*Math.sin(a*5),.048,.185,edge)
  }
  box(x,1.521,d,.724,.335,.36)
  box(x-.062,1.631,d,.252,.276,.673,salt)
  for(let i=-3;i<=3;i++)box(x+.092*i,1.614,d-.176,.034,.236,.033,edge)
  box(x,1.855,d,.159,.441,.15,white)
  post(x,2.075,d,.088,.381,white,.006)
  const gx=.752,gz=-32.271
  for(const s of [-1,1]){
    const a=gx+s*.435
    post(a,.844,gz,.071,1.19,white,.056)
    post(a,.842,gz,.102,.067,edge)
    for(const q of [-1,1]){
      post(a,.845,gz+q*.346,.034,.692,salt)
      box(a,1.433,gz+q*.18,.07,.071,.505)
    }
    box(a,1.539,gz,.098,.06,.993)
  }
  box(gx,1.748,gz,1.383,.071,.071,white)
  box(gx,1.953,gz,1.49,.094,.124)
  box(gx,1.87,gz,.087,.188,.08,edge)
  for(let i=-9;i<9;i++){
    const r=i=>V(gx+.092*i,2.018+.086*(i/9)**2,gz)
    B.panel(r(i),r(i+1),.071,.159,white,k)
  }
  // 二景の間の編み綱と房、紙垂。
  const rope=u=>V(x+.12+2.742*u,1.803-.34*Math.sin(u*pi),d-.13)
  for(let i=0;i<42;i++){
    const s=i/42,r=rope(s)
    beam(r,rope(s+1/42),.027,i%2?salt:edge,.025,5)
    const c=V(.027*Math.cos(22*tau*s),.013*Math.sin(22*tau*s),-.027)
    beam(r.clone().add(c),rope(s+1/42).sub(c),.009,white,.009,4)
    if(i===11||i===22||i===33)beam(r,up(r,-.224),.019,white,.055)
    if(i===6||i===16||i===27||i===37){
      for(let h=0;h<4;h++){
        const p=(n,u)=>r.clone().add(V((n%2)*.036+u,-.074*n,-.008*n))
        B.quad(p(h,0),p(h,.062),p(h+1,.062),p(h+1,0),white,k,1.32)
      }
    }
  }
  // 森と海の起伏、展望台に置かれた左右の彫刻。
  hill(-9.019,-32.308,.881,1.469,.926,4,.176)
  hill(-8.861,-32.99,.677,.693,.779,8,.133)
  for(const side of [-1,1]){
    const v=-32.3+2.072*side
    post(-8.98,.842,v,.018,1.074,white)
    box(-8.98,1.916,v,.262,.019,.558,salt)
    const o=(z,y,p=0)=>V(-8.98+p,y,v-z*side)
    beam(o(-.146,2.055),o(.11,2.074),.082,white,.056,10)
    for(const j of [-1,1])for(const q of [-1,1]){
      const p=o(.117*j,2.063,.035*q),a=o(.111*j,1.988,.053*q)
      beam(p,a,.029,salt,.022);beam(a,o(.128*j,1.925,.05*q),.022,white,.014)
    }
    beam(o(.09,2.074),o(.174,2.152),.052,edge,.067,8)
    beam(o(.175,2.152),o(.246,2.138),.05,salt,.023,7)
    for(const s of [-1,1])beam(o(.152,2.194,.03*s),o(.14,2.246,.037*s),.025,salt,.002)
    beam(o(-.134,2.054),o(-.24,2.079),.025,white,.022)
    beam(o(-.235,2.079),o(-.272,2.096+.103*side),.023,white,.008)
  }
}

function below(B,G,g,mat,mobile){
  archipelago(B,mobile)
  // 上階と同じ回廊を下から見る。幕の電飾と列島展示台の受光を別に時間制御する。
  B.box(.45,F-.021,-31.97,22.91,.042,10.2,0x191822,metal)
  B.box(-5.47,F-.021,-26.18,3.43,.042,1.38,0x191822,metal)
  partition(B,[[-11.03,-36.97],[3.8,-36.97]],5.4,black,metal)
  partition(B,[[7.99,-36.97],[11.93,-36.97]],5.4,black,metal)
  partition(B,[[-11.03,-26.9],[-7.11,-26.9],[-7.11,-25.49]],4.71,black,metal)
  partition(B,[[11.92,-26.9],[-4.2,-26.9],[-4.2,-25.49]],4.71,black,metal)
  B.box(.4,4.14,-26.91,23.1,2.42,.098,black,metal)
  B.box(3.72,7.97,-26.91,16.22,5.52,.082,black,metal)
  B.box(5.91,5.09,-36.97,4.31,.67,.061,black,metal)
  B.box(-5.66,3.021,-26.17,3.01,.088,1.49,black,metal)
  for(const [x,z,w,d]of [[-.85,-32.19,3.11,1.04],[6.72,-32.26,2.71,1.46],[-8.98,-32.32,1.24,3.02]]){
    const p=(t,y,r=1)=>V(x+r*w*Math.cos(t),y,z+r*d*Math.sin(t))
    const n=mobile?32:60
    for(let j=0;j<n;j++){
      const t=j*tau/n,q=(j+1)*tau/n
      B.panel(p(t,F,.96),p(q,F,.96),.691,.052,0x10101f,metal)
      B.panel(p(t,.779),p(q,.779),.068,.032,0x67657f,metal)
      B.quad(p(t,.842),p(q,.842),p(q,.842,.79),p(t,.842,.79),0xffffff,20,.87)
      B.quad(p(t,.842,.79),p(q,.842,.79),V(x,.842,z),V(x,.842,z),0xffffff,20,1.18)
    }
  }
}
function exitHall(B,G,g,mat){
  const k=21,c=0x1d1924
  shell(B,-7.14,-4.21,-25.49,-18.94,3.04,c,k)
  shell(B,-7.54,-1.95,-18.94,-12.62,4.29,c,k)
  partition(B,[[-7.093,-25.49],[-7.093,-18.94],[-7.49,-18.94],[-7.49,-15.59]],4.3,c,k)
  partition(B,[[-4.22,-25.49],[-4.22,-18.94],[-2.02,-18.94],[-2.02,-12.67],[-7.49,-12.67],[-7.49,-13.46]],4.3,c,k)
  B.box(-5.66,3.656,-18.938,2.96,1.303,.076,c,k)
  // 通し映像での企画展は2025年5月〜6月の大阪海獣。常設の作品と区別する。
  B.box(-7.03,1.596,-24.79,.051,1.71,.997,0x1f1924,metal)
  B.box(-6.998,1.596,-24.79,.017,1.64,.933,0xf4f3ff,lamp,.96)
  lettering(B,mat,V(-6.983,1.596,-24.79),Z,.91,1.61,[776,865,496,665])
  // 映像1747.92秒の壁画の支持枠と下枠、紫の投光器。原画は含めない。
  for(let i=0;i<5;i++){
    const z=-24.51+1.13*i
    B.box(-4.308,1.627,z,.11,1.65,1.04,iron,metal)
    B.box(-4.371,1.627,z,.022,1.57,.966,0x655782,k)
    spot(B,V(-4.91,3.038,z),V(-4.745,2.827,z),0xeac2ff,1.4)
  }
  for(const z of [-17.51,-14.73])spot(B,V(-4.18,4.291,z),V(-4.07,4.068,z),0xfff4e7)
  B.box(-7.488,3.46,-14.526,.09,1.71,2.26,c,k)
  shell(B,-11.73,-7.54,-15.63,-13.39,2.71,c,k)
  partition(B,[[-11.68,-15.572],[-7.54,-15.572]],2.72,c,k)
  // 飾り窓の幅は1782.43秒の画角から推定し、1777.82・1780.26秒でも確かめた。窓の中は boutique。
  partition(B,[[-11.68,-13.456],[-11.34,-13.456]],2.72,c,k)
  partition(B,[[-10.21,-13.456],[-7.54,-13.456]],2.72,c,k)
  B.box(-10.775,.224,-13.456,1.13,.24,.075,c,k)
  B.box(-10.775,2.6085,-13.456,1.13,.223,.075,c,k)
  B.box(-11.503,1.38,-13.507,.086,.139,.025,0xf0dbbe,k)
  // PLATEAU 側壁にある 1.809 × 2.154 m の開口。
  for(const z of [-15.443,-13.635])B.box(-11.692,1.169,z,.084,2.172,.054,iron,metal)
  B.box(-11.692,2.219,-14.539,.084,.045,1.862,iron,metal)
  B.box(-11.616,2.43,-14.539,.107,.229,.441,iron,metal)
  B.box(-11.553,2.43,-14.539,.023,.194,.396,0xb8fce2,lamp,1.28)
  for(const x of [-8.32,-9.83,-11.12])spot(B,V(x,2.719,-14.51),V(x,2.612,-14.51),0xf9efe3)
}

// 展示出口の隣の売店。会期の通し映像 1782.43・1791.65・1796.27・1803.19秒の画角から
// 撮影位置と什器の寸法を同時に推定した。奥行きは2024年の計画図による。
// 商品は棚ごとの量と色だけを合わせ、銘柄・図柄は作らない。犬の置物と会計台の足元の袋は省く。
function boutique(B,G,g,mat,mobile){
  const k=32,D=.082,m=-10.36
  const paint=0xdac7ad,white=0xeee4d6,wood=0xc6955c,plank=0xd6b98f,red=0x98422f,dim=0x54271f,cherry=0xa8261c,ink=0x211a1d
  const slab=(x0,x1,y0,y1,z0,z1,c,s=k,f)=>B.box((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,x1-x0,y1-y0,z1-z0,c,s,f)
  let seed=1803
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  // 床は展示の退館ホールの角を避けて2面。左奥の折れは実物の柱型より.5 m手前。
  slab(-11.73,-7.56,-.004,D,-13.38,-8.4,0xb7986e,33)
  slab(-7.56,-6.06,-.004,D,-12.58,-8.4,0xb7986e,33)
  slab(-11.79,-11.69,.05,.092,-11.51,-9.211,iron,metal)
  slab(-11.72,-8.38,3.46,3.5,-13.38,-8.4,paint)
  slab(-8.36,-7.56,2.41,2.45,-13.38,-8.4,paint)
  slab(-7.56,-6.06,2.41,2.45,-12.58,-8.4,paint)
  slab(-8.42,-8.36,2.41,3.46,-13.38,-8.4,0xf6e7ce)
  slab(-11.72,-11.68,2.36,3.46,-13.38,-8.4,paint)
  slab(-11.72,-11.68,D,2.36,-13.38,-12.385,paint)
  slab(-10.21,-7.55,D,2.36,-13.385,-13.365,paint)
  slab(-11.72,-7.55,2.5,3.46,-13.385,-13.365,paint)
  slab(-10.21,-7.55,2.36,2.5,-13.385,-13.365,paint)
  slab(-11.72,-11.34,D,2.5,-13.41,-13.365,paint)
  slab(-7.565,-7.545,D,2.41,-13.365,-12.58,paint)
  slab(-7.565,-6.06,D,2.41,-12.61,-12.58,paint)
  slab(-6.08,-6.04,D,2.41,-12.58,-9.45,paint)
  slab(-6.08,-6.04,D,2.41,-9.45,-8.4,dim)
  slab(-11.72,-6.06,D,3.46,-8.4,-8.375,red)
  slab(-11.68,-8.42,2.49,2.505,-8.412,-8.4,dim)
  // 白い下がり壁の赤い縞と筆記体。左端と文字の間隔は二つの画角で一致。
  for(let z=-13.27;z< -8.5;z+=.225)slab(-8.426,-8.42,3.15,3.46,z,z+.105,0xc24b45)
  lettering(B,mat,V(-8.432,2.775,-10.66),Z,3.15,.56,[471,1426,546,97],0x7a302b)

  // 正面。固定窓と袖のガラス、中央だけが両開き。
  for(const [z,w]of [[-12.35,.071],[-11.51,.124],[-9.211,.124],[-8.371,.071],[m-.846,.07],[m+.846,.07]])
    B.box(-11.744,1.185,z,.088,2.206,w,0x5b4e49,metal)
  B.box(-11.744,2.329,m,.087,.082,3.97,0x44332f,metal)
  for(const [a,b]of [[-12.315,-11.572],[-11.448,m-.881],[m+.881,-9.273],[-9.149,-8.406]]){
    for(const [y,h]of [[.125,.086],[2.229,.118]])B.box(-11.744,y,(a+b)*.5,.075,h,b-a,0x44332f,metal)
    G.box(-11.738,1.169,(a+b)*.5,.014,2.002,b-a,0x997576,glass)
  }
  const papers=[[1.811,-10.534,.174],[1.618,-10.669,.258],[1.354,-10.669,.258],[1.556,-9.986,.272]]
  const leaves=[-1,1].map(s=>{
    // 蝶番を原点に置く。貼紙と取っ手は扉と一緒に動く。
    const leaf=group(g,'売店　扉'),b=batch(),pane=batch(),z=t=>-s*t,hinge=m+s*.809
    leaf.position.set(-11.738,0,hinge)
    for(const t of [.028,.765])b.box(-.004,1.192,z(t),.05,2.19,t<.1?.05:.071,0x5b4e49,metal)
    for(const [y,h]of [[.134,.074],[2.229,.116]])b.box(-.004,y,z(.391),.048,h,.676,0x44332f,metal)
    b.rod(V(-.125,.718,z(.725)),V(-.125,1.617,z(.725)),.021,0xb8afa3,metal,10)
    for(const y of [.765,1.572])b.rod(V(-.125,y,z(.725)),V(-.025,y,z(.725)),.016,iron,metal)
    pane.box(0,1.171,z(.391),.014,2.,.676,0x997576,glass)
    for(const [i,[y,at,w]]of papers.entries()){
      if((at>m)!==(s>0))continue
      const h=w*.761
      b.box(-.023,y,at-hinge,.009,h,w,0xffcdcb,19)
      lettering(b,mat,V(-.033,y,at-hinge),Z,w*.947,h*.976,[452,852+i*139,288,128])
    }
    b.finish(leaf,mat.body,leaf.name)
    pane.finish(leaf,mat.glass,leaf.name+' ガラス')
    return leaf
  })
  // 1803.19秒は右扉の開口に立ち、左扉の框が閉じて写る。正面に立った側だけ外へ開く。
  g.swing=(x,z)=>leaves.forEach((leaf,i)=>{
    const s=i?1:-1
    leaf.rotation.y=s*1.53*(1-between(Math.abs(x+11.738),1.05,1.75))*(1-between(Math.abs(z-m-s*.405),.5,.86))
  })

  // 白い細枠の棚。区画ごとに棚板の高さが違う。
  const post=(x,z,h,y=D)=>slab(x-.012,x+.012,y,h,z-.012,z+.012,white)
  function rack(xs,z0,z1,top,levels){
    for(const x of xs)for(const z of [z0,z1])post(x,z,top)
    for(const z of [z0,z1])for(const y of [D+.012,top-.012])slab(xs[0],xs.at(-1),y-.011,y+.011,z-.011,z+.011,white)
    for(const x of xs)slab(x-.011,x+.011,top-.023,top-.001,z0,z1,white)
    levels.forEach((ys,i)=>{for(const y of ys)slab(xs[i]+.012,xs[i+1]-.012,y-.028,y,z0+.006,z1-.006,plank)})
  }
  const chest=(x0,x1,y,z0,z1)=>slab(x0+.014,x1-.014,D+.02,y,z0+.01,z1-.012,wood)
  // 小物。棚の画素で読める色の順に、箱・円筒・畳んだ布を並べる。
  function goods(x0,x1,y,z0,z1,colors,h,kind=0){
    const n=Math.max(1,Math.round((x1-x0)/(kind===1?.085:.16)))
    for(let i=0;i<n;i++)for(let j=0;j<(mobile||kind===2?1:2);j++){
      const c=colors[Math.floor(random()*colors.length)],w=(x1-x0)/n
      const x=x0+(i+.5)*w,z=kind===2?(z0+z1)*.5:z0+(z1-z0)*(j?.74:.3),t=h*(.72+.42*random())
      if(kind===1)B.rod(V(x,y,z),V(x,y+t,z),.026,c,k,mobile?5:7,.017)
      else if(kind===2)for(let q=0;q<3;q++)B.box(x+.01*(random()-.5),y+t*(q+.5)/3,z,w*.82,t*.3,(z1-z0)*.72,q%2?c:colors[(i+q)%colors.length],k)
      else B.box(x,y+t*.5,z,w*(.5+.28*random()),t,(z1-z0)*.3,c,k)
    }
  }
  function souvenir(x,y,z,h){
    const q=(u,v,t)=>V(x+h*u,y+h*t,z+h*v)
    for(const a of [-1,1])for(const b of [-1,1]){
      const l=[q(.184*a,.184*b,0),q(.105*a,.105*b,.19),q(.053*a,.053*b,.38),q(.013*a,.013*b,.91)]
      stroke(B,l,.013*h,0x4b3630,metal,mobile?4:6)
      if(!mobile)for(let i=0;i<6;i++){
        const y=.38+i*.076,u=.053-i*.0056
        B.rod(q(u*a,u*b,y),q(-u*a,u*b,y+.076),.0039*h,0x573c33,metal,3)
      }
    }
    for(const [t,d] of [[.186,.28],[.382,.159],[.922,.07]])B.box(x,y+h*t,z,h*d,h*.028,h*d,0x5a392a,metal)
    B.rod(q(0,0,.92),q(0,0,1),h*.009,iron,metal,4)
  }
  // 楕円の断面を積む。背負い袋と陳列用の胴体に使う。
  function loft(p,bands,c,n=mobile?8:12){
    let last
    for(const [y,w,d,u=0,v=0]of bands){
      const row=[]
      for(let i=0;i<n;i++)row.push(B.vert(p(u+w*Math.cos(tau*i/n),y,v+d*Math.sin(tau*i/n)),c,k))
      if(last)for(let i=0;i<n;i++)B.face(last[i],last[(i+1)%n],row[(i+1)%n],row[i])
      last=row
    }
  }

  // 左の棚。手前の区画は四段、奥は三段。看板は2区画目の上の壁。
  rack([-9.86,-8.97,-8.09,-7.6],-13.35,-12.9,2.107,[[.63,.87,1.16,1.5],[.9,1.25],[.9,1.25,1.51]])
  for(const [a,b]of [[-9.86,-8.97],[-8.97,-8.09],[-8.09,-7.6]])chest(a,b,.5,-13.35,-12.9)
  lettering(B,mat,V(-8.52,1.91,-13.359),X,.72,.17,[36,1458,262,62])
  for(const [x,c]of [[-9.7,0x9a9590],[-9.45,0xcdbb9c],[-9.14,0xa62a2c]])
    loft((u,h,v)=>V(x+u,1.5+h,-13.13+v),[[0,.09,.06],[.025,.118,.085],[.24,.122,.088],[.35,.108,.074],[.42,.074,.05],[.455,.03,.02],[.46,0,0]],c)
  goods(-9.82,-9.02,1.16,-13.28,-12.98,[ink,0x3a2a26,0x55463d],.11,1)
  goods(-9.82,-9.4,.87,-13.28,-12.98,[0xd9c9b0,0xc7a77b,0xe8ddcf],.07)
  goods(-9.36,-9.04,.87,-13.28,-12.98,[0xb02a27,0xc23a30],.05,2)
  goods(-9.8,-9.05,.63,-13.28,-12.98,[0xe8e2da,0x5c6c97,0xd8cbb8,0xcfa24e],.09)
  goods(-8.93,-8.13,1.25,-13.28,-12.98,[0x7c93b8,0xd7b75c,0xe5dccd,0xbe5a43],.07)
  goods(-8.93,-8.13,.9,-13.28,-12.98,[0xe8e0d4,0xd9c7a8,0xb98f5e],.09)
  goods(-8.93,-8.13,.5,-13.28,-12.98,[0xe4d8c6,0xc9ad7e,0xb7ac9e],.08)
  goods(-8.05,-7.64,1.51,-13.28,-12.98,[0xb98f63,0xd9c4a0,0x8b6a4a],.24)
  goods(-8.05,-7.64,1.25,-13.28,-12.98,[0xb32b27,0xd9d0c2],.08,2)
  goods(-8.05,-7.64,.9,-13.28,-12.98,[0xd8cbb8,0xc4583f,0xe7dfd3],.09)

  // 中央の低い棚。天端と中段・下段、台車付きの筋入りの箱。
  rack([-9.84,-8.97,-8.09,-7.22],-11.79,-11.37,1.04,[[.75,.42],[.75,.42],[.75,.42]])
  slab(-9.84,-7.22,1.018,1.04,-11.79,-11.37,plank)
  for(const [a,b]of [[-9.84,-8.97],[-8.97,-8.09],[-8.09,-7.22]])chest(a,b,.39,-11.79,-11.37)
  slab(-9.45,-9.33,1.062,1.24,-11.62,-11.56,ink)
  slab(-9.62,-9.2,1.04,1.062,-11.7,-11.46,0x4c3b38)
  goods(-8.86,-8.4,1.04,-11.72,-11.44,[0xc05a4c,0xd88f7e,0xe4c9bb],.1,2)
  goods(-8.34,-7.3,1.04,-11.72,-11.44,[0xe6ddd0,0xc7a07c,0xb9483d,0xd8c4a6],.08)
  goods(-9.8,-8.86,.75,-11.75,-11.42,[ink,0x352826,0x47332d],.09,1)
  goods(-8.8,-8.13,.75,-11.75,-11.42,[0xb13630,0xd7c6b1,0x8b4b3d],.09)
  goods(-8.05,-7.26,.75,-11.75,-11.42,[0xe0d4c4,0xcfae84,0xb25445],.09)
  goods(-9.72,-9.02,.42,-11.75,-11.42,[ink,0x2f2930,0x59483f],.05,2)
  goods(-8.84,-8.14,.42,-11.75,-11.42,[0x8c2623,0xa93a31],.08,2)
  slab(-10.1,-9.87,.14,.83,-11.66,-11.47,0xa39080)
  for(let i=0;i<5;i++){
    if(i<4)slab(-10.108,-9.862,.17,.8,-11.647+i*.0465,-11.63+i*.0465,0xc2b09f)
    slab(-10.082+i*.045,-10.065+i*.045,.17,.8,-11.668,-11.462,0xc2b09f)
  }
  for(const x of [-10.06,-9.91])for(const z of [-11.63,-11.5])B.rod(V(x,.108,z-.012),V(x,.108,z+.012),.026,ink,metal,8)

  // 会計台。斜め格子は.87 mより下、左へ張り出す天板は一段低い。
  slab(-10.5,-9.97,D,1.05,-10.08,-9.67,0xe0cfbe)
  slab(-10.51,-9.96,1.05,1.07,-10.09,-9.66,white)
  slab(-9.97,-7.79,D,.905,-10.17,-9.67,0xe0cfbe)
  slab(-10.5,-7.77,.905,.93,-10.2,-10.08,white)
  slab(-9.97,-7.77,.905,.93,-10.08,-9.66,white)
  function lattice(o,r,w,y0,y1){
    // 斜め45度の線を長方形で切る。
    const h=y1-y0
    for(let q=.07-h;q<w;q+=.14){
      const a=Math.max(0,q),b=Math.min(w,q+h)
      if(b-a<.02)continue
      const p=(t,f)=>o.clone().addScaledVector(r,t).setY(y0+(f?t-q:h-t+q))
      for(const f of [0,1])B.rod(p(a,f),p(b,f),.0065,0x6b322d,k,4)
    }
  }
  lattice(V(-10.504,0,-10.075),Z,.4,.1,.87)
  lattice(V(-10.495,0,-10.084),X,.52,.1,.87)
  for(let i=0;i<(mobile?4:9);i++)B.box(-10.24+.21*random(),1.096+.006*i,-9.98+.16*random(),.13,.05,.1,i%3?ink:0x3a3032,k)
  B.rod(V(-9.95,1.07,-9.95),V(-9.95,1.72,-9.89),.005,plank,k,5)
  for(const [i,c]of [0x2c4a92,0xf1ece4,0xc23434].entries()){
    const q=(a,b)=>V(-9.95-.01*b,1.69-.058*a-.1*b,-9.892+.085*b-.004*a)
    B.quad(q(i,0),q(i+1,0),q(i+1,1),q(i,1),c,k)
  }

  // 右の赤い棚と白枠。
  slab(-10.87,-8.44,D+.05,.875,-8.8,-8.4,cherry)
  slab(-10.85,-8.46,D,D+.05,-8.77,-8.4,dim)
  slab(-10.88,-8.43,.862,.885,-8.81,-8.4,0xbf3327)
  for(const x of [-10.26,-9.655,-9.05])slab(x-.004,x+.004,D+.06,.86,-8.803,-8.79,dim)
  for(const [x0,x1,y]of [[-10.87,-9.67,1.475],[-9.64,-8.44,1.765]]){
    for(const x of [x0,x1])for(const z of [-8.8,-8.43])post(x,z,y)
    for(const z of [-8.8,-8.43])slab(x0,x1,y-.022,y,z-.011,z+.011,white)
    for(const x of [x0,x1])slab(x-.011,x+.011,y-.022,y,-8.8,-8.43,white)
  }
  slab(-10.86,-9.68,1.435,1.453,-8.79,-8.44,plank)
  goods(-10.8,-9.75,.885,-8.74,-8.48,[0xe9e1d6,0xc98b72,0xd8c7b2],.13)
  goods(-9.55,-8.5,.885,-8.74,-8.48,[0xe6ddd2,0x8d4a37,0xcdb494],.18,1)
  goods(-10.8,-9.75,1.476,-8.74,-8.48,[0xede6dc,0xe3d6c6,0xd2b8a0],.13)

  // 奥の壁。画面、吊るした服、木の低い台、赤い無地の掲示。
  slab(-6.13,-6.08,1.41,1.81,-12.56,-11.83,0x100d10,metal)
  slab(-6.41,-6.08,D+.04,.3,-12.55,-10.88,wood)
  slab(-6.42,-6.08,.3,.335,-12.56,-10.87,plank)
  for(const z of [-11.86,-11.02,-10.25])post(-6.4,z,2.05)
  for(const [z0,z1,y,shelf]of [[-12.54,-11.88,1.3,1.36],[-11.84,-11.04,1.3,1.39],[-11,-10.27,1.66,1.74]]){
    B.rod(V(-6.24,y,z0),V(-6.24,y,z1),.011,white,k,6)
    slab(-6.42,-6.08,shelf-.028,shelf,z0,z1,plank)
  }
  slab(-6.42,-6.08,.662,.69,-11,-10.27,plank)
  lettering(B,mat,V(-6.089,1.805,-11.46),Z,.62,.163,[1091,1411,342,90])
  function garment(z,y,h,c){
    // 肩から裾へ少し広がる、厚みのある一着。面は棚と同じ向き。
    const p=(x,t,d)=>V(-6.25+x,y-.05-t,z+d),n=[]
    for(const [w,t]of [[.035,-.012],[.15,.05],[.155,h*.5],[.165,h]])for(const d of [-.021,.021])for(const s of [-1,1])n.push(B.vert(p(s*w,t,d),c,k))
    for(let j=0;j<12;j+=4){
      B.face(n[j],n[j+1],n[j+5],n[j+4]);B.face(n[j+2],n[j+3],n[j+7],n[j+6])
      B.face(n[j],n[j+2],n[j+6],n[j+4]);B.face(n[j+1],n[j+3],n[j+7],n[j+5])
    }
    B.rod(V(-6.24,y+.012,z),V(-6.25,y-.045,z),.0035,iron,metal,3)
  }
  const cloth={k:0x1f1b22,w:0xded8d0,r:0xa82a35,g:0x918b8e,b:0x8e9aae,p:0xd9b3a4}
  for(const [z0,z1,y,h,list]of [[-12.47,-11.94,1.3,.68,'kkkwwkrgg'],[-11.77,-11.11,1.3,.72,'kwkkbbkkw'],[-10.93,-10.34,1.66,.72,'wwwkrrwpw']])
    [...list].forEach((c,i)=>{if(!mobile||i%2===0)garment(z0+(z1-z0)*i/(list.length-1),y,h*(.94+.1*random()),cloth[c])})
  rackBack()
  function rackBack(){
    for(const z of [-10.2,-9.52])for(const x of [-6.4,-6.1])post(x,z,2.05)
    for(const y of [.45,.9,1.32,1.72,2.04])slab(-6.41,-6.09,y-.018,y,-10.21,-9.51,white)
    for(const [y,h]of [[.45,.16],[.9,.15],[1.32,.18]])for(let i=0;i<4;i++)
      slab(-6.34,-6.2,y,y+h*(.7+.3*random()),-10.14+i*.155,-10.03+i*.155,[0xd9cbb9,0xb7a08a,0xe6ddd1,0x8f7a6a][i],k)
  }
  slab(-6.095,-6.08,1.38,1.76,-9.47,-9.17,0xb8303a)
  slab(-6.095,-6.08,1.39,1.61,-8.78,-8.47,0xe6dcd2)

  // 低い天井の可動灯。位置は1803.19秒の画素から天井面へ逆投影。
  slab(-8.13,-8.09,2.392,2.41,-12.3,-8.95,white)
  for(const [x,z]of [[-8.1,-12.04],[-8.1,-11.54],[-8.1,-11.26],[-8.1,-11.08],[-7.68,-10.62],[-8.1,-10.29],[-8.1,-9.76],[-8.1,-9.2],[-6.8,-11.37],[-6.8,-11.12],[-6.8,-10.76],[-7.54,-8.96]]){
    // 棚・壁のある側へ傾ける。
    const p=V(x,2.355,z),d=V(x> -7?.5:-.12,-1,z< -11.3?-.45:z> -9.5?.35:.1).normalize(),q=p.clone().addScaledVector(d,.15)
    B.rod(V(x,2.41,z),p,.012,white,k,5)
    B.rod(p.clone().addScaledVector(d,-.035),q,.045,white,k,mobile?7:10)
    B.rod(q,q.clone().addScaledVector(d,.004),.037,0xfff3da,lamp,mobile?7:10,.037,1.16)
  }

  // 正面左の窓台。中空の箱に塔の小物と冊子。
  slab(-11.6,-10.9,D,.45,-12.33,-11.65,white)
  function cube(x0,x1,y0,y1,z0,z1,c){
    // 前後が抜けた箱。
    const t=.018
    slab(x0,x1,y0,y0+t,z0,z1,c);slab(x0,x1,y1-t,y1,z0,z1,c)
    slab(x0,x0+t,y0+t,y1-t,z0,z1,c);slab(x1-t,x1,y0+t,y1-t,z0,z1,c)
  }
  slab(-11.52,-11.12,.45,.468,-12.16,-11.77,white);slab(-11.52,-11.12,.792,.81,-12.16,-11.77,white)
  slab(-11.52,-11.12,.468,.792,-12.16,-12.142,white);slab(-11.52,-11.12,.468,.792,-11.788,-11.77,white)
  souvenir(-11.4,.468,-12.01,.24)
  slab(-11.36,-11.34,.468,.72,-11.93,-11.8,0x8e6c6e)

  // 展示出口側の飾り窓。奥は店内へ抜け、間を塞ぐ板はない。
  G.box(-10.775,1.4335,-13.449,1.13,2.127,.015,iron,glass)
  slab(-11.34,-10.21,.343,.37,-13.475,-13.42,0x513a32,metal)
  slab(-10.752,-10.728,.36,2.497,-13.475,-13.45,0x513a32,metal)
  slab(-11.34,-10.21,D,.34,-13.41,-12.8,0xd9b98c)
  slab(-11.34,-10.21,2.44,2.497,-13.43,-13.37,0xffc885,lamp,1.05)
  cube(-10.745,-10.494,.34,.6,-13.115,-12.83,0xf2e2c4)
  slab(-10.7,-10.55,.358,.385,-13.06,-12.92,0x5a4038)
  slab(-11.2,-10.96,.34,.93,-13.23,-12.98,white)
  cube(-11.26,-11,.93,1.18,-13.23,-12.94,0xf2e2c4)
  souvenir(-11.13,.948,-13.09,.19)
  souvenir(-11.08,1.18,-13.08,.25)
  // 上着を着せた、顔のない陳列用の胴体。
  const bust=(u,h,v)=>V(-10.64+u,.56+h,-12.98+v)
  loft(bust,[[0,.15,.1],[.05,.17,.115],[.28,.16,.11],[.46,.2,.115],[.54,.19,.1],[.585,.085,.07],[.61,.075,.065]],0x1d1a24)
  loft(bust,[[.58,.05,.05],[.67,.047,.05],[.7,.062,.075,0,-.01],[.77,.078,.098,0,-.012],[.85,.076,.094,0,-.008],[.9,.045,.055],[.915,0,0]],0xdcbb98)
  for(const s of [-1,1]){
    const arm=[bust(s*.185,.5,0),bust(s*.24,.27,-.02),bust(s*.17,.07,-.12)]
    B.rod(arm[0],arm[1],.056,0x1d1a24,k,mobile?6:9,.048);B.rod(arm[1],arm[2],.048,0x1d1a24,k,mobile?6:9,.036)
    B.rod(arm[2],bust(s*.1,.045,-.17),.026,0xdcbb98,k,6,.014)
  }
}

// 2階の踊り場の窓際。73.65・75.97秒の窓の下端に見える卓と椅子の背だけを置く。
// 平面図ではラウンジにあたる別室で、一般客のビストロは4階。椅子の脚と座の形は写らず近似。
function lounge(B){
  const tone=0x3a2421,y=H+.01
  const leg=(x,z0,h)=>B.rod(V(x,y,z0),V(x,h,z0),.013,iron,metal,5)
  for(const [x,s,z]of [[1.06,1,-.9],[2.18,-1,-.88],[2.3,-1,-1.4]]){
    // s は座が背から伸びる向き。
    B.box(x+s*.2,y+.45,z,.4,.045,.42,tone,metal)
    for(const a of [0,.36])for(const b of [-.18,.18])leg(x+s*a,z+b,y+.44)
    let last
    for(let i=0;i<=8;i++){
      const t=(i/8-.5)*2.2,p=h=>V(x+s*(.23-.23*Math.cos(t)-.02*h),y+h,z+.235*Math.sin(t)/Math.sin(1.1))
      const top=.79-.05*Math.abs(t)**3
      const row=[p(.5),p(top)]
      if(last)B.quad(last[0],row[0],row[1],last[1],tone,metal)
      last=row
    }
  }
  B.box(1.62,y+.73,-1.12,.6,.035,.9,0x2b1c1b,metal)
  B.rod(V(1.62,y,-1.12),V(1.62,y+.72,-1.12),.034,iron,metal,8)
  B.rod(V(1.62,y,-1.12),V(1.62,y+.018,-1.12),.21,iron,metal,14)
}

// 4階の LE BISTRO。会期中の写真9枚の撮影位置と寸法を同時に推定した。
// 高さは4階の床から。床の縁と卓の位置は歩行判定（france-walk.js）と同じ値を使う。
const L4=bistroFloor,satin=34,parquet=35,vinyl=36,copper=37,silver=38,facade=39,timber=40,shade=41
const soot=0x1a1b20,frame4=0x3b3d44,oak=0xc99a68,cherry4=0xa8653f
function joinery(B,mobile){
  const slab=(x0,x1,y0,y1,z0,z1,c,s=satin,f)=>B.box((x0+x1)*.5,L4+(y0+y1)*.5,(z0+z1)*.5,x1-x0,y1-y0,z1-z0,c,s,f)
  const p4=(x,y,z)=>V(x,L4+y,z)
  // 節の頂点を隣の区間と共有する管。折れ線は一つの平面内に置く。
  function pipe(line,r,c,n=mobile?4:6,s=satin,f){
    const t=line.map((_,j)=>line[Math.min(j+1,line.length-1)].clone().sub(line[Math.max(0,j-1)]).normalize())
    const w=V()
    for(let j=1;j<line.length&&w.lengthSq()<.001;j++)w.crossVectors(t[0],line[j].clone().sub(line[0]))
    if(w.lengthSq()<.001)w.crossVectors(t[0],Math.abs(t[0].y)<.9?Y:X)
    w.normalize()
    let last
    line.forEach((p,j)=>{
      const q=w.clone().cross(t[j]),ring=[]
      for(let i=0;i<n;i++)ring.push(B.vert(p.clone().addScaledVector(w,r*Math.cos(tau*i/n)).addScaledVector(q,r*Math.sin(tau*i/n)),c,s,f))
      if(last)for(let i=0;i<n;i++)B.face(last[i],last[(i+1)%n],ring[(i+1)%n],ring[i])
      last=ring
    })
  }
  // 平面の折れ線に沿う帯板。d は進む向きの左側が正。y1 は節ごとに変えられる。
  function band(line,d0,d1,y0,y1,c,s=satin,f){
    let last
    line.forEach((p,j)=>{
      const e=lateral(line,j),top=y1[j]??y1,low=y0[j]??y0
      const row=[[d0,low],[d1,low],[d1,top],[d0,top]].map(([d,y])=>B.vert(p.clone().addScaledVector(e,d).setY(L4+y),c,s,f))
      if(last)for(let i=0;i<4;i++)B.face(last[i],last[(i+1)%4],row[(i+1)%4],row[i])
      if(!j||j===line.length-1)B.face(...row)
      last=row
    })
  }
  // 正面を向く切文字の一画。
  function cut(line,w,z,c,closed=false){
    const n=line.length,rows=line.map(([x,y],j)=>{
      const a=line[closed?(j+n-1)%n:Math.max(0,j-1)],b=line[closed?(j+1)%n:Math.min(n-1,j+1)]
      const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/l*w*.5,v=(b[0]-a[0])/l*w*.5
      return [[1,.016],[-1,.016],[-1,-.016],[1,-.016]].map(([k,d])=>B.vert(p4(x+k*u,y+k*v,z+d),c,satin,1.2))
    })
    for(let j=closed?0:1;j<n;j++){const a=rows[(j+n-1)%n],b=rows[j];for(let i=0;i<4;i++)B.face(a[i],a[(i+1)%4],b[(i+1)%4],b[i])}
    if(!closed){B.face(...rows[0]);B.face(...rows[n-1])}
  }
  return {slab,p4,pipe,band,cut}
}

// 窓と扉。閉館中の外観と同じ面に収め、地上から見上げても壁の穴を見せない。
function bistroFront(B,G,g,mat,mobile){
  const {slab,p4,cut}=joinery(B,mobile),top=3.419,tint=0x9aa6ad
  const skin=(q,c,k,f)=>{const v=q.map(([x,y])=>B.vert(V(x,y,.008),c,k,f));for(let j=2;j<v.length;j++)B.i.push(v[0],v[j-1],v[j])}
  // 屋根の勾配と窓の間の黒い壁。右の窓は別の区画なので、中を見せない暗い硝子にする。
  skin([[-7.93,13.153],[-2.745,13.153],[-7.93,14.0474]],0x23252c,satin)
  skin([[-7.93,12.534],[-7.93,14.0474],[-9.368,14.296]],0x23252c,satin)
  skin([[-2.24,L4],[.825,L4],[.825,12.534],[-2.24,13.0638]],0x1b1e25,facade,2)
  const bay=[-7.93,-7.098,-6.236,-4.501,-3.353,-2.241]
  for(const x of bay)slab(x-.03,x+.03,0,top,-.05,.055,frame4)
  slab(-1.062,-1.002,0,3.13,.01,.055,frame4)
  slab(-7.96,-2.21,top-.02,top+.09,-.05,.075,frame4)
  slab(-7.93,-6.24,0,.075,-.05,.05,frame4);slab(-4.5,-2.21,0,.075,-.05,.05,frame4);slab(-2.21,.82,0,.075,.01,.05,frame4)
  slab(-7.9,-6.27,.075,.09,-.2,-.05,oak,timber);slab(-4.47,-2.24,.075,.09,-.2,-.05,oak,timber)
  slab(-6.24,-4.5,2.144,2.27,-.05,.055,frame4)
  slab(-6.21,-4.53,0,.012,-.06,.05,0x9a9a97)
  for(const [a,b,y]of [[-7.9,-7.128,.075],[-7.068,-6.266,.075],[-6.206,-4.531,2.27],[-4.471,-3.383,.075],[-3.323,-2.271,.075]])
    G.quad(p4(a,y,.004),p4(b,y,.004),p4(b,top-.02,.004),p4(a,top-.02,.004),tint,facade)
  // 欄間の内側に付く避難灯。図柄は作らず緑の面だけ。
  slab(-5.53,-5.25,2.63,2.8,-.15,-.12,soot);slab(-5.52,-5.26,2.64,2.79,-.156,-.15,0x2c9a5f,lamp,.92)
  // 左の扉は閉じ、右の扉は外へ約160度開いて留めてある。内側の框だけ明るい灰色。
  function leaf(hinge,s,open){
    const w=.845,cs=Math.cos(open),sn=Math.sin(open)
    const at4=(t,y,d)=>p4(hinge+s*(t*cs-d*sn),y,.006+t*sn+d*cs)
    const bar=(t0,t1,y0,y1)=>{
      const r=at4(1,0,0).sub(at4(0,0,0)),n=at4(0,0,1).sub(at4(0,0,0))
      for(const [d,c]of [[.014,frame4],[-.014,open?0xb7b6b2:frame4]])
        B.block(at4((t0+t1)*.5,(y0+y1)*.5,d),r.clone().multiplyScalar(t1-t0),V(0,y1-y0,0),n.clone().multiplyScalar(.027),c,satin)
    }
    bar(0,.105,.01,2.13);bar(w-.105,w,.01,2.13);bar(.105,w-.105,.01,.17);bar(.105,w-.105,2.01,2.13)
    G.quad(at4(.105,.17,0),at4(w-.105,.17,0),at4(w-.105,2.01,0),at4(.105,2.01,0),tint,facade)
    for(const d of [-.06,.06]){
      B.rod(at4(w-.055,1.02,0),at4(w-.055,1.02,d),.011,0xb9b8b4,satin,6)
      B.rod(at4(w-.055,1.02,d),at4(w-.19,1.02,d),.011,0xb9b8b4,satin,6)
    }
  }
  leaf(-6.206,1,0);leaf(-4.531,-1,pi*160/180)
  // 縦に読む切文字。輪郭は正面写真（1200画素）から読み取った。単位は表記の画素。
  const m=.00226,at5=(x,y)=>[-6.285-(325-x)*m,2.44-(y-30)*m],glyph=(pts,w,closed)=>cut(pts.map(p=>at5(...p)),w*m,.052,0xf4f2f8,closed)
  const ring=(x,y,r,n=mobile?14:24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(tau*i/n),y+r*Math.sin(tau*i/n)])
  const turned=(x,y)=>([a,b])=>[x-b,y-a]
  glyph(ring(239,104,60),26,true)
  const r=turned(310,303);glyph([[14,0],[14,142]].map(r),28);glyph([[14,129],[46,129],[64,121],[71,102],[64,82],[46,73],[14,73]].map(r),25);glyph([[40,73],[92,4]].map(r),28)
  glyph([[184,350],[184,433]],28);glyph([[184,391],[313,391]],27)
  glyph([[78,118],[60,134],[40,136],[22,124],[17,106],[28,88],[45,76],[62,62],[71,42],[62,22],[44,13],[24,16],[9,32]].map(turned(320,552)),25)
  glyph([[178,608],[320,608]],29)
  const b=turned(325,858);glyph([[21,0],[21,285]].map(b),43)
  glyph([[21,270],[92,270],[121,256],[131,226],[121,194],[96,168],[40,150]].map(b),31);glyph([[96,168],[136,154],[166,128],[180,92],[179,56],[165,28],[140,14],[21,14]].map(b),31)
  glyph([[92,768],[92,803],[109,803]],9);glyph([[116,793],[133,793],[130,783],[122,781],[116,787],[116,797],[122,805],[132,803]],7)
  glyph([[79,858],[79,1070]],17);glyph([[320,858],[320,1070]],15);glyph([[70,866],[328,866]],14)
  // 店内を作る前に、暗い窓の奥だけを見せる板。
  const D=batch(),veil=group(g,'ビストロの窓の奥')
  D.quad(p4(-7.93,0,-.06),p4(-2.21,0,-.06),p4(-2.21,top,-.06),p4(-7.93,top,-.06),0x191a1f,satin)
  D.finish(veil,mat.body,veil.name)
  g.veil=veil
}

// 扉の前のテラス。銅の囲いに沿うカウンターと、背が交差した高い椅子。
function bistroTerrace(B,G,g,mat,mobile){
  const {slab,p4,pipe,band}=joinery(B,mobile)
  // 4階の回廊まで続く濃い灰色の床と、手すりの足元の明るい帯。
  const outline4=[]
  for(let j=0;j<terrace.length;j+=2)outline4.push(new T.Vector2(terrace[j]*.01,terrace[j+1]*.01))
  const floor=outline4.map(p=>B.vert(p4(p.x,.006,p.y),0x65666a,vinyl))
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(outline4,[]))B.i.push(floor[a],floor[b],floor[c])
  const rim=(a,b)=>band(outline4.slice(a,b).map(p=>p4(p.x,0,p.y)),-.075,0,.004,.011,0xb8b5ae)
  rim(0,36);rim(36,49);rim(49,outline4.length)
  slab(-5.83,-4.95,.006,.014,.45,.75,0xa6a5a2)
  // 囲い。直線部は1.46 mに立ち上がり、端で回廊の1.2 mに下がる。
  const left=[[-7.93,4.75],[-7.93,4.05],[-7.93,.06]].map(([x,z])=>p4(x,0,z)),lt=[1.2,1.46,1.46]
  const right=[[-2.97,.06],[-2.97,2.5],[-2.97,4.94],[-3.02,5.2],[-3.13,5.43],[-3.31,5.6],[-3.53,5.72],[-3.79,5.76],[-4.4,5.76],[-5,5.76]].map(([x,z])=>p4(x,0,z)),rt=right.map((_,j)=>j===9?1.2:1.46)
  for(const [line,tops]of [[left,lt],[right,rt]]){
    band(line,.006,.014,.03,tops,0x9c4a30,copper)
    band(line,-.2,.006,1.195,tops,0x9c4a30,copper)
    band(line,-.215,.03,tops,tops.map(y=>y+.03),0x222329)
  }
  // 天板と、その下で客席を区切る板。角と端は囲いの曲がりに合わせる。
  slab(-7.914,-7.43,1,1.05,.06,4.45,0x5a5962)
  band(right.slice(0,9).concat(p4(-4.85,0,5.76)),.016,.58,1,1.05,0x5a5962)
  for(const z of [.14,1.47,2.76,4.42])slab(-7.9,-7.47,.01,1,z-.02,z+.02,0x34353d)
  for(const z of [.14,1.47,2.76,4.05])slab(-3.5,-3,.01,1,z-.02,z+.02,0x34353d)
  slab(-4.85,-4.81,.01,1,5.2,5.74,0x34353d)
  function stool(x,z,a){
    const f=V(Math.cos(a),0,Math.sin(a)),r=V(-f.z,0,f.x),q=(s,h,d)=>p4(x,h,z).addScaledVector(r,s).addScaledVector(f,d),c=0x202127,n=mobile?4:6
    for(const s of [-1,1]){
      pipe([q(s*.215,.006,-.235),q(s*.19,.72,-.195),q(s*.195,1.08,-.245)],.0125,c,n)
      pipe([q(s*.215,.006,.205),q(s*.185,.72,.17)],.0125,c,n)
      pipe([q(s*.205,.3,-.215),q(s*.205,.3,.19)],.008,c,4)
      B.rod(q(s*.18,.85,-.21),q(-s*.185,1.045,-.24),.0085,c,satin,4)
      if(!mobile)B.rod(q(s*.2,.71,-.195),q(s*.2,.75,-.195),.019,c,satin,6)
    }
    for(const [d,h]of [[-.22,.42],[.195,.2],[.195,.42]])pipe([q(-.205,h,d),q(.205,h,d)],.008,c,4)
    pipe([q(-.195,1.075,-.245),q(-.1,1.082,-.275),q(.1,1.082,-.275),q(.195,1.075,-.245)],.0135,c,n)
    pipe([q(-.192,.845,-.21),q(-.1,.85,-.235),q(.1,.85,-.235),q(.192,.845,-.21)],.0085,c,4)
    B.rod(q(0,.948,-.218),q(0,.948,-.24),.026,c,satin,8)
    B.block(q(0,.765,-.01),r.clone().multiplyScalar(.41),V(0,.075,0),f.clone().multiplyScalar(.39),0x1b1c21,satin)
  }
  for(const z of [.5,1.15,1.8,2.42,3.05,3.7,4.3])stool(-7.33,z,pi)
  for(const z of [.62,1.2,1.75,2.35,2.95,3.57,4.18])stool(-3.62,z,0)
  stool(-3.78,4.98,pi/4);stool(-4.38,5.04,pi/2)
  // 卓上の角灯。
  for(const [x,z]of [[-7.74,1.05],[-7.72,1.3],[-7.75,3.62],[-3.2,2.1]]){
    B.rod(p4(x,1.05,z),p4(x,1.085,z),.042,0x2a2523,satin,8)
    G.rod(p4(x,1.085,z),p4(x,1.185,z),.031,0xb9b3aa,glass,8)
    B.rod(p4(x,1.09,z),p4(x,1.13,z),.012,0xffe0ae,lamp,6,.004,1.1)
    B.rod(p4(x,1.185,z),p4(x,1.225,z),.036,0x2a2523,satin,8,.014)
    if(!mobile)pipe([p4(x,1.19,z-.05),p4(x,1.25,z-.035),p4(x,1.268,z),p4(x,1.25,z+.035),p4(x,1.19,z+.05)],.0025,0x2a2523,3)
  }
}

// 店内。木の壁と縦長の鏡、黒い卓、露出した天井設備、額を並べた可動間仕切り。
function bistro(B,G,g,mat,mobile){
  const {slab,p4,pipe,band}=joinery(B,mobile),W1=-7.87,WB=-6.87,W2=-1.93,VS=-4.9,VC=-8.66,VB=-14.6,UP=.45,H4=4.36
  const board=(a,b,y0,y1,c,k=satin,f)=>B.quad(p4(a[0],y0,a[1]),p4(b[0],y0,b[1]),p4(b[0],y1,b[1]),p4(a[0],y1,a[1]),c,k,f)
  for(const [x0,x1,z0,z1]of [[W1,W2,VS,-.05],[WB,W2,VC,VS],[WB,UP,VB,VC]]){
    B.quad(p4(x0,.004,z0),p4(x1,.004,z0),p4(x1,.004,z1),p4(x0,.004,z1),0xd59a60,parquet)
    B.quad(p4(x0,H4,z0),p4(x1,H4,z0),p4(x1,H4,z1),p4(x0,H4,z1),0x202126,satin,.62)
  }
  // 下は木、上は黒。奥の間仕切りだけ色が濃く、天端が高い。
  for(const [a,b,h]of [[[W1,-.05],[W1,VS],3.05],[[W1,VS],[WB,VS],3.1],[[WB,VS],[WB,VB],3.1],[[WB,VB],[UP,VB],3.18],[[UP,VC],[W2,VC],3.1],[[W2,VC],[W2,-.05],3.1]]){
    board(a,b,0,h,oak,timber);board(a,b,h,H4,0x24262b)
  }
  board([UP,VB],[UP,VC],0,3.49,cherry4,timber);board([UP,VB],[UP,VC],3.49,H4,0x24262b)
  board([W1,-.062],[W2,-.062],3.42,H4,0x24262b);board([W2,-.062],[-2.21,-.062],0,3.42,oak,timber)
  slab(-7.87,-2.21,3.2,3.45,-.24,-.065,oak,timber)
  // 正面の窓の前に立つ黒い柱。
  slab(-3.17,-2.79,0,H4,-.56,-.2,0x1d1e23)

  // 扉。店員用・別室用はどれも閉じた面だけを置き、通り抜けられない。
  const door=(x,s,z0,z1,h,c,k=satin)=>{
    // s は壁から客席へ向く側。
    slab(Math.min(x,x+s*.045),Math.max(x,x+s*.045),0,h+.07,z0-.07,z1+.07,soot)
    slab(Math.min(x+s*.04,x+s*.052),Math.max(x+s*.04,x+s*.052),.01,h,z0,z1,c,k)
    B.rod(p4(x+s*.05,1.02,z1-.09),p4(x+s*.1,1.02,z1-.09),.011,0x8e8d8a,satin,6)
    B.rod(p4(x+s*.1,1.02,z1-.09),p4(x+s*.1,1.02,z1-.21),.011,0x8e8d8a,satin,6)
  }
  door(WB,1,-6.6,-5.7,2.18,0x1c1d22)
  B.rod(p4(WB+.052,1.55,-6.15),p4(WB+.06,1.55,-6.15),.115,0xb44c30,satin,mobile?14:24)
  door(W1,1,-3.88,-2.95,2.15,0x1c1d22);door(W1,1,-4.83,-3.92,2.15,0x1c1d22)
  door(W2,-1,-5.2,-4.14,2.11,0x8b5030,timber)
  door(WB,1,-14.33,-13.47,2.1,0x141519)
  slab(-6.8,-5.8,0,2.17,VB,VB+.045,soot);slab(-6.74,-5.86,.01,2.1,VB+.04,VB+.05,0x141519)
  slab(-1.72,.45,0,2.42,VC-.05,VC,soot);slab(-1.64,.42,.01,2.31,VC-.06,VC-.045,cherry4,timber)
  slab(.28,.32,.85,1.2,VC-.075,VC-.055,0x8e8d8a)

  // 角の丸い縦長の鏡。
  function mirror4(x,s,c){
    const line=[],r=.145,w=.4,y0=.84,y1=2.57,n=mobile?3:5
    for(const [a,b,t]of [[w-r,y0+r,-.25],[w-r,y1-r,0],[r-w,y1-r,.25],[r-w,y0+r,.5]])
      for(let i=0;i<=n;i++){const q=tau*(t+.25*i/n);line.push(p4(x+s*.034,b+r*Math.sin(q),c+a+r*Math.cos(q)))}
    const mid=B.vert(p4(x+s*.022,1.705,c),0xffffff,silver),v=line.map(p=>B.vert(p.clone().setX(x+s*.022),0xffffff,silver))
    for(let j=0;j<v.length;j++)B.i.push(mid,v[j],v[(j+1)%v.length])
    line.push(line[0].clone());pipe(line,.027,soot,mobile?4:6)
  }
  for(const z of [-1.05,-2.35])mirror4(W1,1,z)
  for(const z of [-7.5,-8.65,-10,-11.4,-12.8])mirror4(WB,1,z)
  for(const z of [-6.17,-7.75])mirror4(W2,-1,z)

  // 鏡張りの柱と、その裏の木の台。
  slab(-6.1,-5.6,0,H4,-8.75,-8.1,0xffffff,silver)
  for(const x of [-6.105,-5.595])for(const z of [-8.755,-8.095])slab(x-.006,x+.006,0,H4,z-.006,z+.006,0x5c5d62)
  slab(-6.08,-5.62,0,.93,-9.17,-8.76,oak,timber);slab(-6.1,-5.6,.93,.955,-9.19,-8.76,0xb98754,timber)

  // 画面は消えた状態。映像は再現しない。
  slab(W2-.07,W2-.01,1.51,2.53,-3.28,-1.47,0x101217);slab(W2-.074,W2-.069,1.53,2.51,-3.26,-1.49,0x1d2733,satin,1.1)
  slab(-3.58,-1.74,2,3.02,VB+.01,VB+.07,0x101217);slab(-3.56,-1.76,2.02,3,VB+.069,VB+.074,0x1d2733,satin,1.1)

  // 奥壁の硝子戸の冷蔵庫2台と、引き出しの付いた木の台。
  for(const x of [-3.4,-2.69]){
    slab(x,x+.68,.02,1.85,VB,VB+.58,0x141519)
    for(let i=0;i<7;i++)slab(x+.07,x+.61,.32+i*.2,.355+i*.2,VB+.583,VB+.6,0xc49a68)
    G.quad(p4(x+.05,.1,VB+.605),p4(x+.63,.1,VB+.605),p4(x+.63,1.8,VB+.605),p4(x+.05,1.8,VB+.605),0x9aa6ad,facade)
  }
  slab(-1.98,-.35,0,.92,VB,VB+.5,oak,timber);slab(-2,-.33,.92,.95,VB,VB+.52,0xb98754,timber)
  for(let i=0;i<3;i++){
    slab(-1.96+i*.54,-1.44+i*.54,.74,.9,VB+.5,VB+.508,0xd3a674,timber);slab(-1.96+i*.54,-1.44+i*.54,.06,.72,VB+.5,VB+.508,0xd3a674,timber)
  }
  for(let i=0;i<5;i++){
    const x=-1.8+i*.12,z=VB+.26+.05*(i%2)
    B.rod(p4(x,.95,z),p4(x,1.15,z),.037,[0x1c2420,0x2a1a1c,0x26301f][i%3],satin,mobile?6:9)
    B.rod(p4(x,1.15,z),p4(x,1.26,z),.036,[0x1c2420,0x2a1a1c,0x26301f][i%3],satin,mobile?6:9,.014)
  }
  B.rod(p4(-.62,.95,VB+.27),p4(-.62,1.14,VB+.27),.05,0x9b9c9e,satin,10,.042)

  // 客席の脇の黒い棚と配膳卓。
  slab(WB,-6.4,.03,.9,-7.65,-6.95,0x1c1d22);slab(-6.62,-6.44,.9,.98,-7.55,-7.35,0x3c3a3b)
  B.rod(p4(-6.6,.9,-7.08),p4(-6.6,1.02,-7.08),.055,0xd9d6cf,satin,8,.065)
  if(!mobile)for(let i=0;i<9;i++){
    const a=i*2.4,q=p4(-6.6+.08*Math.cos(a),1.1+.018*i,-7.08+.08*Math.sin(a))
    B.quad(p4(-6.6,1.02,-7.08),q.clone().add(V(.025,-.01,.02)),q.clone().add(V(.02*Math.cos(a),.04,.02*Math.sin(a))),q.clone().add(V(-.025,0,-.02)),i%3?0x55713f:0xe9e6dc,satin)
  }
  const black4=0x2a2b31
  function table4(x,z,w,d,k){
    // k=0 は長手が奥行き方向。短辺ごとに一本の管を曲げた脚が付く。
    const long=(k?w:d)*.5,wide=(k?d:w)*.5,q=(s,h,l)=>k?p4(x+l,h,z+s):p4(x+s,h,z+l)
    slab(x-w*.5,x+w*.5,.716,.74,z-d*.5,z+d*.5,black4)
    for(const e of [-1,1]){
      const l=e*(long-.012)
      pipe([q(-wide-.01,.006,l+e*.045),q(-wide,.66,l),q(-wide+.02,.7,l),q(-wide+.06,.713,l),q(wide-.06,.713,l),q(wide-.02,.7,l),q(wide,.66,l),q(wide+.01,.006,l+e*.045)],.0145,black4,mobile?4:7)
      pipe([q(-wide,.642,l),q(wide,.642,l)],.0095,black4,mobile?3:5)
    }
    const r=.62,a=x-w*.5-.1,b=x+w*.5+.1,c=z-d*.5-.1,e=z+d*.5+.1
    // 卓の下の陰りは、中央から縁へ消える面。
    const mid=G.vert(p4(x,.0075,z),0,shade,1),ring=[[a,c],[b,c],[b,e],[a,e]].map(([u,v])=>G.vert(p4(x+(u-x)*r,.0075,z+(v-z)*r),0,shade,.9)),far=[[a,c],[b,c],[b,e],[a,e]].map(([u,v])=>G.vert(p4(x+(u-x)*1.25,.0075,z+(v-z)*1.25),0,shade,0))
    for(let j=0;j<4;j++){const n=(j+1)%4;G.i.push(mid,ring[j],ring[n]);G.face(ring[j],ring[n],far[n],far[j])}
  }
  function chair4(x,z,a){
    // a は卓を向く角度。背は左右二つの逆U字の管と、その間の細い板。
    const f=V(Math.cos(a),0,Math.sin(a)),r=V(-f.z,0,f.x),q=(s,h,d)=>p4(x,h,z).addScaledVector(r,s).addScaledVector(f,d),n=mobile?3:5
    for(const s of [-1,1]){
      pipe([q(s*.212,.006,-.245),q(s*.202,.44,-.185),q(s*.198,.78,-.235),...(mobile?[]:[q(s*.188,.83,-.243)]),q(s*.15,.858,-.247),...(mobile?[]:[q(s*.112,.83,-.243)]),q(s*.102,.78,-.235),q(s*.1,.45,-.187)],.0105,black4,n)
      pipe([q(s*.212,.006,.205),q(s*.202,.44,.18),q(s*.202,.44,-.185)],.0105,black4,n)
    }
    B.quad(q(-.095,.5,-.192),q(.095,.5,-.192),q(.095,.79,-.236),q(-.095,.79,-.236),black4,satin)
    const wide=r.clone().multiplyScalar(.41)
    if(mobile)B.block(q(0,.452,0),wide,V(0,.02,0),f.clone().multiplyScalar(.39),black4,satin)
    else for(let i=0;i<4;i++)B.block(q(0,.452,-.15+i*.1),wide,V(0,.02,0),f.clone().multiplyScalar(.092),black4,satin)
  }
  function disc(o,r,c,n=mobile?7:12){B.rod(o,up(o,.012),r,c,satin,n,r*1.04)}
  function cover(x,z,a,sheet){
    // 一人分。黒い皿、折った布、木の柄の食器、水と葡萄酒の硝子。品書きは無地。
    const f=V(Math.cos(a),0,Math.sin(a)),r=V(-f.z,0,f.x),q=(s,h,d)=>p4(x,h,z).addScaledVector(r,s).addScaledVector(f,d)
    disc(q(-.17,.74,-.05),.072,0x2b2c31)
    if(sheet)B.block(q(.0,.7425,-.03),r.clone().multiplyScalar(.21),V(0,.003,0),f.clone().multiplyScalar(.15),0xe9e6df,satin)
    if(mobile)return
    B.block(q(.17,.744,-.07),r.clone().multiplyScalar(.1),V(0,.006,0),f.clone().multiplyScalar(.12),0x2e2f36,satin)
    for(const s of [.15,.18])B.block(q(s,.751,-.06),r.clone().multiplyScalar(.012),V(0,.008,0),f.clone().multiplyScalar(.17),0x8b5c3d,satin)
    const o=q(.19,.741,.1),e=q(.08,.741,.13)
    G.rod(o,up(o,.082),.028,0xaab4ba,glass,8,.036)
    G.rod(e,up(e,.004),.034,0xaab4ba,glass,8);G.rod(e,up(e,.1),.0035,0xaab4ba,glass,4)
    G.rod(up(e,.1),up(e,.14),.008,0xaab4ba,glass,8,.041);G.rod(up(e,.14),up(e,.212),.041,0xaab4ba,glass,8,.03)
  }
  for(const [x,z,w,d,k]of bistroTables){
    table4(x,z,w,d,k)
    const long=k?w:d,n=long>1?2:1
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const t=n>1?(i-.5)*long*.5:0,o=(k?d:w)*.5+chairReach-.25,a=k?-s*pi/2:s>0?pi:0
      chair4(k?x+t:x+s*o,k?z+s*o:z+t,a)
      const e=(k?d:w)*.5-.17
      cover(k?x+t:x+s*e,k?z+s*e:z+t,a,s>0)
    }
  }
  // 配膳卓。上には箱だけを置く。
  slab(-6.86,-6.4,.8,.825,-5.62,-4.95,black4)
  for(const z of [-5.59,-4.98])pipe([p4(-6.84,.006,z),p4(-6.84,.8,z),p4(-6.42,.8,z),p4(-6.42,.006,z)],.013,black4)
  slab(-6.78,-6.56,.825,.94,-5.22,-5.02,0x46454a)
  // 手荷物を入れる折りたたみの籠。
  for(const [x,z]of [[-3.3,-1.62],[-3.3,-4.42],[-3.3,-7.22],[-6.95,-2.45],[-3.45,-10.35]]){
    slab(x-.13,x+.13,.09,.4,z-.18,z+.18,0x202126)
    for(const s of [-1,1])for(const t of [-1,1])B.rod(p4(x-t*.15,.012,z+s*.19),p4(x+t*.15,.43,z+s*.19),.0065,0x33343a,satin,4)
  }

  // 可動間仕切り。白い縁、組み込みの扉、額8枚。写真の複製はせず、濃淡の色面だけにする。
  const trim=0xe4dfd6,u0=UP-.012
  for(const z of [-13.355,-12.199,-11.02,-9.86])slab(u0-.004,u0+.006,.02,3.47,z-.011,z+.011,trim)
  slab(u0-.006,u0+.006,3.46,3.5,VB+.02,VC-.02,trim)
  slab(u0-.008,u0+.006,2.0,2.025,-11.9,-10.135,trim)
  for(const z of [-11.9,-10.135])slab(u0-.008,u0+.006,.02,2.01,z-.011,z+.011,trim)
  B.rod(p4(UP,1.02,-10.95),p4(UP-.07,1.02,-10.95),.01,0xb9b8b4,satin,6);B.rod(p4(UP-.07,1.02,-10.95),p4(UP-.07,1.02,-10.83),.01,0xb9b8b4,satin,6)
  slab(u0-.004,u0,.93,1.1,-10.78,-10.54,0xd8d6d0)
  const tones=[[0x2a1d17,0x6b4a33],[0x3a2418,0xc98f63],[0xa9763e,0x4b2a17],[0xcf9a55,0x7c4a20],[0xc98a5e,0x35312f],[0xd99a5c,0x8a4c22],[0xcf8f77,0x2e2f27],[0xb0502a,0x71331c]]
  for(const [i,[y0,y1]]of [[2.11,2.9],[1.08,1.9]].entries())for(const [j,[a,b]]of [[-13.1,-12.45],[-11.75,-11.14],[-10.92,-10.33],[-9.56,-8.97]].entries()){
    const [hi,lo]=tones[i*4+j],x=UP-.032
    slab(x+.002,UP-.004,y0,y1,a,b,0x2a221e)
    const v=[[y0,a,lo],[y0,b,lo],[y1,b,hi],[y1,a,hi]].map(([y,z,c])=>B.vert(p4(x,y,z),c,satin,1.05))
    B.face(...v)
  }

  // 天井設備。配管は写真2枚を高さ3.6 mの面へ逆投影して一致した位置。
  const foil=0x5a564e,duct=0x2b2d33,black5=0x1b1c21,h=3.6
  for(const x of [-6.5,-3.95]){slab(x-.09,x+.09,3.76,3.78,VB+.02,-.3,duct);slab(x-.006,x+.006,3.78,4.1,VB+.02,-.3,duct);slab(x-.09,x+.09,4.1,4.12,VB+.02,-.3,duct)}
  for(const z of [-3.05,-6.3,-9.05,-12.75])slab(z<VC?WB:z>VS?W1:WB,z<VC?UP:W2,3.95,4.25,z-.08,z+.08,black5)
  pipe([p4(-3.8,h,-11),p4(-3.8,h,-4.55),p4(-3.88,h,-4.44),p4(-4,h,-4.4),p4(-7.84,h,-4.4)],.045,foil,mobile?5:8)
  pipe([p4(-4.05,3.72,-9.6),p4(-3.98,3.72,-5.75),p4(-3.88,3.72,-5.6),p4(-2.4,3.72,-5.55)],.075,foil,mobile?6:9)
  pipe([p4(-4.24,3.72,-9.7),p4(-4.17,3.72,-5.5),p4(-4.06,3.72,-5.36),p4(-2.4,3.72,-5.3)],.07,foil,mobile?6:9)
  for(const [z,r]of [[-11.32,.07],[-11.12,.06],[-10.96,.05]])pipe([p4(-3.7,h,z),p4(-.4,h,z)],r,foil,mobile?5:8)
  pipe([p4(-.9,h,-14.4),p4(-.72,h,-12.95),p4(-.5,h,-11.4)],.035,foil,mobile?4:6)
  // S字の太いダクトと、箱形の吹出し口。
  band([[-2.05,-9.6],[-3,-9.55],[-3.55,-9.35],[-4,-9.5],[-4.35,-9.95],[-4.75,-10.35],[-5.6,-10.45],[-6.85,-10.45]].map(([x,z])=>p4(x,0,z)),-.27,.27,3.86,4.2,0x3d3e42)
  slab(-2.92,-2.5,3.62,3.98,-9.6,-7.2,duct)
  const grille=(x0,x1,z0,z1,y,k)=>{
    slab(x0,x1,y,y+.36,z0,z1,duct)
    slab(x0+.06,x1-.06,y-.004,y,z0+.06,z1-.06,0x0e0f12)
    const n=mobile?5:11
    for(let i=0;i<n;i++)k?slab(x0+.06+(x1-x0-.12)*(i+.3)/n,x0+.06+(x1-x0-.12)*(i+.62)/n,y-.01,y-.003,z0+.06,z1-.06,0x44464c):slab(x0+.06,x1-.06,y-.01,y-.003,z0+.06+(z1-z0-.12)*(i+.3)/n,z0+.06+(z1-z0-.12)*(i+.62)/n,0x44464c)
  }
  grille(-5.62,-4.82,-9.8,-8.75,3.55,0);grille(-5.45,-4.85,-8.35,-6.05,3.62,1);grille(-2.85,-2.02,-4.25,-3.4,3.5,0)
  grille(-3.1,-1.1,-12.45,-12.02,3.6,0);grille(-3.1,-1.1,-10.72,-10.32,3.6,0);grille(-3.1,-1.1,-14.25,-13.75,3.6,0)
  slab(-7.8,-7.35,3.55,3.95,-4.7,-.5,duct)
  // 客席を照らす可動灯と音響の箱。
  for(const [x,z]of [[-3.12,-7.2],[-3.2,-.62],[-5.8,-.8],[-5.5,-2.4],[-2.35,-2.62],[.12,-10.35]]){
    B.rod(p4(x,H4,z),p4(x,3.72,z),.014,black5,satin,4);slab(x-.13,x+.13,3.62,3.72,z-.08,z+.08,black5)
    for(const s of [-1,1])slab(x+s*.12-.012,x+s*.12+.012,3.38,3.63,z-.05,z+.05,black5)
    B.rod(p4(x,3.52,z-.06),p4(x,3.24,z+.05),.095,black5,satin,mobile?7:12,.075)
    B.rod(p4(x,3.239,z+.051),p4(x,3.236,z+.052),.06,0x4a5058,satin,mobile?7:12)
  }
  for(const [x,z]of [[-.02,-14.25],[-6.62,-14.2]])slab(x-.16,x+.16,3.3,3.72,z-.12,z+.12,black5)

  // 乳白の球灯。上半分に黒い帽子、細い鎖で吊る。
  const bulbs=[[-3,-3.75],[-6.2,-4.3],[-5.2,-3.6],[-4.6,-5.6],[-5.1,-5.85],[-6.2,-5.65],[-4.4,-6.85],[-4.4,-6.45],[-5.3,-8],[-4.7,-9.7],[-3.4,-9.6],[-2.3,-9.1],[-1.1,-10.1],[-3.6,-12.1],[-1.5,-11.8],[-5,-12.4]]
  for(const [x,z]of bulbs){
    const n=mobile?8:14,m=mobile?5:8,o=p4(x,3.3,z);let last
    for(let j=0;j<=m;j++){
      const a=pi*(j/m-.5),row=[]
      for(let i=0;i<n;i++)row.push(B.vert(o.clone().add(V(.108*Math.cos(a)*Math.cos(tau*i/n),.108*Math.sin(a),.108*Math.cos(a)*Math.sin(tau*i/n))),0xfff0cf,lamp,1.12-.1*j/m))
      if(last)for(let i=0;i<n;i++)B.face(last[i],last[(i+1)%n],row[(i+1)%n],row[i])
      last=row
    }
    B.rod(up(o,.012),up(o,.024),.1125,soot,satin,n);B.rod(up(o,.082),up(o,.122),.078,soot,satin,n,.022)
    B.rod(up(o,.12),p4(x,H4,z),.004,soot,satin,3)
  }
}
