// 休憩所2「石のパーゴラ」の夜の光。共有の照明本体は変えず、この区画の材質だけに閉じる。
// 会期中の夜の写真3枚（2025年4〜6月）を、測量した柱で位置合わせして灯具を逆算した。
// A・B・C・Rは2枚の視線が1〜8cmで交わる。T・Zは1枚の視線と盛土面の交点。
// Uは1枚に写る照り上げられた樹木の方向と、平面図の植え込みの交点で、位置の確度が最も低い。
import * as T from './lib/three.module.min.js'
import {posts} from './measured-stone.js'
const C=Math.cos(.574),S=Math.sin(.574)
export const place=(i,j)=>[-238+C*i-S*j,-322+S*i+C*j]
// 局所 i,j（m）。lens は b6/b7 の発光点の三角測量高。単眼の rise は盛土からの高さ。
// aim は照射先の推定値。A・B は水際の斜めの吊り列、C は柱6下部。T は b5 の舗装の光だまり。
// 灯体の型番、照射角、光束は資料に記載がない。power と narrow は写真の明るさの比から合わせた値。
// wash は葉、土、舗装など共有材質へ届ける分。舗装を直接照らすTは写真でも足元が最も明るい。
export const spots=[
  {name:'A',at:[42.23,31.76],lens:.66,aim:[42.25,30.57,3.10],power:4.4,narrow:4,wash:.78,reach:5.2,views:2},
  {name:'B',at:[38.76,31.47],lens:.58,aim:[40.08,30.40,3.10],power:5.1,narrow:4,wash:.78,reach:5.2,views:2},
  {name:'C',at:[37.16,30.29],lens:.65,aim:[39.576,28.098,.19],power:5.8,narrow:26,wash:.5,reach:4.1,views:2},
  {name:'R',at:[40.14,20.65],lens:.94,aim:[36.2,16,3.7],power:13,narrow:4.5,wash:.8,reach:5.2,views:2},
  {name:'T',at:[12.2,19.4],rise:.23,aim:[13.4,19.74,.02],power:2.9,narrow:7,wash:.69,reach:3.6,views:1},
  {name:'Z',at:[47,31.2],rise:.33,aim:[48.9,31.2,3.6],power:12,narrow:4,wash:.7,reach:5.2,views:1},
  {name:'U',at:[30.6,16.4],rise:.25,aim:[30.3,17.1,3.4],power:8,narrow:3,wash:1.1,reach:5.2,views:1}
]
// 円形2室。案内所の6灯は夜の写真2枚に写る位置、休憩室は内観写真の3灯の間隔から割り付けた推定。
// fill は白い天井、壁、床の間の照り返し。写真では室内全体が外より数段明るい。
export const rooms=[
  {name:'案内所',centre:[44.3,17.56],radius:4.02,ceiling:2.381,glass:2.37,fill:1,
    lamps:[[45.2,20.7],[46.3,20.2],[47.2,19.4],[47.2,16.9],[44,19.8],[42.6,18.9]]},
  {name:'休憩室',centre:[23.94,25.42],radius:5.5,ceiling:2.847,glass:2.84,fill:1.25,
    lamps:Array.from({length:8},(_,k)=>[23.94+4.1*Math.cos((k+.5)*Math.PI/4),25.42+4.1*Math.sin((k+.5)*Math.PI/4)])}
]
const f=v=>{const s=v.toFixed(4);return s.includes('.')?s:s+'.'}
const v4=a=>`vec4(${a.map(f).join(',')})`
export function mounted(ground){
  return spots.map(s=>{
    const [x,z]=place(...s.at),[u,v]=place(s.aim[0],s.aim[1]),y=s.lens??(ground(x,z)+s.rise)
    const d=new T.Vector3(u-x,s.aim[2]-y,v-z).normalize(),face=[x,y,z]
    const p=new T.Vector3(...face).addScaledVector(d,-.0455).toArray(),soil=ground(p[0],p[2])
    return {...s,soil,rise:p[1]-soil,p,face,d:d.toArray()}
  })
}
// 隣の吊り石が隠す光を組立時に測量頂点ごとに見積もる。局所座標、単位 mm。
// 等体積球を帯の中心方向に投影し、光源の見かけの幅・高さでぼかす。
// 空はリングの反対側の斜め上を代表方向にする。遠い石や樹木の影は含まない。
export function stoneAccess(pos,stones){
  const access=new Float32Array(pos.length/3*2)
  const balls=stones.map(s=>[...s.centre,Math.cbrt(s.volume*.75/Math.PI)*1000])
  for(const s of stones){
    const [i,y,j]=s.centre,di=(238*C+322*S)*1000-i,dj=(322*C-238*S)*1000-j
    const radius=Math.hypot(di,dj),a=di/radius,b=dj/radius,d=Math.max(900,radius-337500)
    const slope=(9250-y)/d,spread=7250/d
    const near=balls.filter(([x,h,z],k)=>k!==s.id&&(x-i)**2+(h-y)**2+(z-j)**2<2500**2)
    for(const k of s.used){
      const x=pos[3*k],h=pos[3*k+1],z=pos[3*k+2]
      let ring=1,sky=1
      for(const other of near){
        const u=other[0]-x,v=other[1]-h,w=other[2]-z,r=other[3],r2=r*r
        const along=a*u+b*w,side=b*u-a*w
        if(along>0){
          const width=r2+.64*along*along,height=r2+(spread*along)**2
          const off=v-slope*along
          ring*=1-Math.min(1,along/r)*r2/Math.sqrt(width*height)*Math.exp(-side*side/width-off*off/height)
        }
        const up=(v-along)*Math.SQRT1_2
        if(up>0){
          const area=r2+.7*up*up
          sky*=1-Math.min(1,up/r)*r2/area*Math.exp(-(side*side+.5*(v+along)**2)/area)
        }
      }
      access[2*k]=ring
      access[2*k+1]=sky
    }
  }
  return access
}
// 石、柱、金物、網、床で共通に使う照度。1で素材の表示色になる単位。
export function glow(lamps){
  const n=lamps.length
  const [i,j,r]=posts[6],foot=place(.001*i,.001*j)
  return `
const vec4 pgLamp[${n}]=vec4[${n}](${lamps.map(l=>v4([...l.face,l.power])).join(',')});
const vec4 pgAim[${n}]=vec4[${n}](${lamps.map(l=>v4([...l.d,l.narrow])).join(',')});
const vec2 pgFoot=vec2(${foot.map(f).join(',')});
const float pgRadius=${f(.001*r)};
// 長い帯状の発光面。q=(発光面へ向く成分,上向き成分)。面から見える仰角だけを積分する。
float pgStrip(vec2 q,float d,float y,float low,float high,float side){
  float turn=atan(q.y,q.x+(abs(q.x)+abs(q.y)<1e-5?1e-5:0.)),size=length(q);
  float lo=atan(low-y,d),hi=atan(high-y,d);
  float a=max(lo,turn-1.5708),b=min(hi,turn+1.5708);
  float e=b>a?.5*size*(sin(b-turn)-sin(a-turn)):0.;
  // 帯に平行な面にも左右から光が届く。水平方向の余弦積分の差分を仰角の中点で近似。
  if(side>.0001){
    float m=abs(size*cos(.5*(lo+hi)-turn));
    e+=(hi-lo)*max(0.,side-m*atan(side,max(m,1e-6)))*.15915494;
  }
  return e;
}
float pgRoom(vec3 p,vec3 n,vec2 c,float r,float top){
  vec2 v=c-p.xz;
  float away=length(v),gap=max(.35,away-r);
  vec2 w=v/max(.01,away);
  return pgStrip(vec2(dot(n.xz,w),n.y),gap,p.y,.1,top,0.)*r/(r+gap)*smoothstep(r-.2,r+.5,away);
}
// 灯った大屋根リングの外側面。半径337.5m、高さ2〜16.5m。石と樹木の列を抜ける間に弱まる。
vec3 pgRing(vec3 p,vec3 n,float side){
  float r=max(1.,length(p.xz)),d=max(.9,r-337.5);
  float e=pgStrip(vec2(-dot(n.xz,p.xz)/r,n.y),d,p.y,2.,16.5,side);
  return vec3(.90,.420,.118)*e*exp(-.018*max(0.,d-5.));
}
vec3 pgWindows(vec3 p,vec3 n){
  return vec3(.62,.53,.38)*(${rooms.map(r=>{const [x,z]=place(...r.centre)
    return `pgRoom(p,n,vec2(${f(x)},${f(z)}),${f(r.radius)},${f(r.glass)})`}).join('+')});
}
vec3 pgSpots(vec3 p,vec3 n){
  float e=0.;
  for(int i=0;i<${n};i++){
    vec3 l=pgLamp[i].xyz-p;
    float q=dot(l,l)+.05;
    vec3 u=l*inversesqrt(q);
    float cone=pow(max(0.,-dot(u,pgAim[i].xyz)),pgAim[i].w)+.035;
    // 水際の光が柱6を貫かないよう、光源までの線分の最近点で遮蔽を判定。
    float visible=1.;
    if(i<3&&p.y<7.){
      vec2 toFoot=pgFoot-p.xz;
      float t=clamp(dot(l.xz,toFoot)/max(.0001,dot(l.xz,l.xz)),0.,1.);
      visible=smoothstep(pgRadius-.06,pgRadius,length(toFoot-l.xz*t));
    }
    e+=pgLamp[i].w*cone*max(0.,.1+.9*dot(n,u))*visible/q;
  }
  return vec3(1.,.67,.32)*e;
}
vec3 pgLight(vec3 p,vec3 n){
  return pgRing(p,n,0.)+pgWindows(p,n)+pgSpots(p,n)+vec3(.030,.017,.0075);
}
// b5 の外向きの割れ面は薄明の空側、b7 の東面はリング側。時刻と面の向きを分ける。
// b6 の水際ではリングに沿った割れ面も横から光を受ける。空の色と強さは近似。
vec3 pgStone(vec3 p,vec3 n,vec2 access,float twilight){
  vec2 radial=normalize(p.xz);
  float side=abs(dot(vec2(-radial.y,radial.x),n.xz));
  float outer=max(0.,dot(radial,n.xz));
  float sky=access.y*clamp(.84*outer+.64*n.y,0.,1.);
  vec3 skyColor=vec3(.024,.030,.044)+twilight*vec3(.090,.113,.155);
  // b5 で空に開いた外向きの割れ面。低い仰角から届く青い光は内側や真下には足さない。
  float horizon=access.y*max(0.,outer+.22*min(n.y,0.));
  vec3 spots=pgSpots(p,n);
  vec3 ring=pgRing(p,n,side)*mix(.30,1.,access.x);
  // ガラス面から舗装へ出た光の照り返し。2室の外周付近で下を向く石だけが受ける。
  float apron=0.;
  ${rooms.map(r=>{const [x,z]=place(...r.centre)
    return `apron+=1.-smoothstep(0.,8.,abs(length(p.xz-vec2(${f(x)},${f(z)}))-${f(r.radius)}));`}).join('\n  ')}
  vec3 bounce=vec3(.048,.038,.024)*apron*max(0.,-n.y)/(1.+.055*p.y*p.y);
  return ring+pgWindows(p,n)+spots+vec3(.030,.017,.0075)+skyColor*sky+vec3(.023,.033,.047)*horizon+bounce;
}
float pgTri(vec3 q,vec3 w){
  return texture2D(grain,q.zy).r*w.x+texture2D(grain,q.xz).r*w.y+texture2D(grain,q.xy).r*w.z;
}
float pgHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// 値と勾配を同時に返す格子雑音。割れ面の数cmの起伏を、向きの継ぎ目なしに与える。
vec4 pgNoise(vec3 x){
  vec3 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);
  float a=pgHash(i),b=pgHash(i+vec3(1.,0.,0.)),c=pgHash(i+vec3(0.,1.,0.)),e=pgHash(i+vec3(1.,1.,0.));
  float g=pgHash(i+vec3(0.,0.,1.)),h=pgHash(i+vec3(1.,0.,1.)),k=pgHash(i+vec3(0.,1.,1.)),l=pgHash(i+vec3(1.));
  float k1=b-a,k2=c-a,k3=g-a,k4=a-b-c+e,k5=a-c-g+k,k6=a-b-g+h,k7=-a+b+c-e+g-h-k+l;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
    d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));
}
float pgLobe(float x,float k){return pow(max(.0001,cos(min(abs(x)*k,1.57))),.55);}
`}
function swap(shader,from,to){
  if(!shader.includes(from))throw Error('石のパーゴラの材質の差し込み位置: '+from.slice(0,42))
  return shader.replace(from,()=>to)
}
// 会場の材質に、この区画だけの夜の光を足す。昼の式には触れない。
// leaf は葉の裏からの透け、surface は種別5の基色の差し替え、head は varying、open は隣の石による陰。
export function lit(mat,chunk,{leaf=false,surface='',head='',open='1.',gleam=0,stone=false}={}){
  let s=swap(mat.fragmentShader,'void main(){',head+chunk+'\nvoid main(){')
  if(surface)s=swap(s,'base*=.89+tile*.237;',surface)
  // 種別9の固定光は西ゲートの庇、種別5の固定光は足元灯のある歩道を想定した値。ここには灯具がない。
  s=swap(s,'*(.50+.35*rim+.33*row*focus)','*0.')
  s=swap(s,'*.139*peak((P.y-.57)*1.34)','*0.')
  // 登録した灯具は周囲の共有材質へ届ける分。この区画の材質は下の式で受けるので二重に数えない。
  s=swap(s,'nearFixtures(P,n,view,base,sat(gloss*3.13),inter)','vec3(0.)')
  s=swap(s,'if(any(isnan(result))',`{
    float pgLevel=power*(.848+.152*night);
    if(pgLevel>.001){
      pgLevel*=.74+.26*pgLevel;
      vec3 pgE=${stone?'pgStone(P,n,U,(1.-night)*(1.-smoothstep(.61,1.,after)))':'pgLight(P,n)'}${leaf?'*.8+pgLight(P,-n)*.55':''};
      vec3 pgAdd=base*base*pgE*${open};
      ${gleam?`pgAdd+=${f(gleam)}*col*col*pgLight(P,reflect(-view,n))*pow(1.-sat(dot(view,n)),2.);`:''}
      result=sqrt(max(vec3(0.),result*result)+pgAdd*pgLevel*pgLevel);
    }
  }
  if(any(isnan(result))`)
  mat.fragmentShader=s
  return mat
}
const dusk='float on=max(night,smoothstep(.023,.79,after));'
// 灯具。盛土に挿す杭、首振りの金具、筒、庇、前面の発光面。寸法は写真の見え幅から求めた概略。
function fixtures(lamps,light,chunk){
  const p=[],n=[],index=[],up=new T.Vector3(0,1,0)
  const add=(geo,m)=>{
    const off=p.length/3,pos=geo.attributes.position,nor=geo.attributes.normal,nm=new T.Matrix3().getNormalMatrix(m),a=new T.Vector3()
    for(let i=0;i<pos.count;i++){
      a.fromBufferAttribute(pos,i).applyMatrix4(m);p.push(a.x,a.y,a.z)
      a.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();n.push(a.x,a.y,a.z)
    }
    for(const i of geo.index.array)index.push(i+off)
  }
  const tube=new T.CylinderGeometry(1,1,1,20),shade=new T.CylinderGeometry(1,1,1,20,1,true),box=new T.BoxGeometry()
  const lens=new T.InstancedMesh(new T.CircleGeometry(1,24).rotateX(-Math.PI/2),new T.ShaderMaterial({
    side:T.FrontSide,uniforms:{night:light.uniforms.night,after:light.uniforms.after},
    vertexShader:`varying vec2 q;varying float facing;
      void main(){q=position.xz;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
        facing=max(0.,dot(normalize(mat3(instanceMatrix)*vec3(0.,1.,0.)),normalize(cameraPosition-w.xyz)));
        gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float night,after;varying vec2 q;varying float facing;
      void main(){${dusk}float r=length(q);
        vec3 off=vec3(.31,.32,.32)*(.7+.3*smoothstep(.2,.95,r));
        vec3 beam=mix(vec3(5.2,3.9,2.35),vec3(1.9,1.12,.5),smoothstep(.25,1.,r))*(.45+.55*facing);
        gl_FragColor=vec4(mix(off,beam,on),1.);}`
  }),lamps.length)
  lens.name='植栽の投光器・発光面'
  lamps.forEach((l,k)=>{
    const d=new T.Vector3().fromArray(l.d),at=new T.Vector3().fromArray(l.p),q=new T.Quaternion().setFromUnitVectors(up,d)
    const part=(geo,along,r,h)=>add(geo,new T.Matrix4().compose(at.clone().addScaledVector(d,along),q,new T.Vector3(r,h,r)))
    part(tube,-.012,.044,.112);part(tube,-.079,.034,.03)
    // b6・b7 では水際3灯の発光面が斜めから見える。中心を隠さない浅い縁を使う。
    if(l.name==='A'||l.name==='B'||l.name==='C')part(shade,.040,.0465,.022)
    else part(shade,.062,.0465,.048)
    lens.setMatrixAt(k,new T.Matrix4().compose(new T.Vector3(...l.face),q,new T.Vector3(.0415,1,.0415)))
    // 杭は盛土の下まで。金具は筒の両脇で軸を受ける。
    const stake=l.rise+.09,across=new T.Vector3().crossVectors(d,up).normalize(),turn=new T.Matrix4().makeBasis(across,up,new T.Vector3().crossVectors(across,up))
    add(tube,new T.Matrix4().makeScale(.011,stake,.011).setPosition(at.x,at.y-stake/2-.045,at.z))
    add(tube,new T.Matrix4().compose(at,new T.Quaternion().setFromUnitVectors(up,across),new T.Vector3(.007,.111,.007)))
    for(const s of [-1,1])add(box,turn.clone().multiply(new T.Matrix4().makeScale(.005,.066,.021)).setPosition(at.x+across.x*s*.05,at.y-.027,at.z+across.z*s*.05))
    add(box,turn.clone().multiply(new T.Matrix4().makeScale(.105,.005,.021)).setPosition(at.x,at.y-.059,at.z))
  })
  lens.computeBoundingSphere()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(index)
  const body=new T.Mesh(g,lit(light.material(9,null,[.115,.113,.108]),chunk,{gleam:.09}))
  body.name='植栽の投光器'
  return [body,lens]
}
function downlights(light){
  const list=rooms.flatMap(r=>r.lamps.map(([i,j])=>{const [x,z]=place(i,j);return [x,r.ceiling,z]}))
  const m=new T.InstancedMesh(new T.CircleGeometry(1,22).rotateX(Math.PI/2),new T.ShaderMaterial({
    uniforms:{night:light.uniforms.night,after:light.uniforms.after},side:T.DoubleSide,
    vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float night,after;varying vec2 q;
      void main(){${dusk}float r=length(q);
        vec3 rim=vec3(.83,.82,.79),cup=mix(vec3(.55,.55,.53),vec3(3.6,3.25,2.6),on);
        gl_FragColor=vec4(mix(cup,rim*mix(1.,1.25,on),smoothstep(.74,.8,r)),1.);}`
  }),list.length)
  m.name='円形2室の天井灯'
  list.forEach(([x,y,z],k)=>{
    m.setMatrixAt(k,new T.Matrix4().makeScale(.058,1,.058).setPosition(x,y-.006,z))
    light.rig.line([x,y-.03,z],[x+.05,y-.03,z],[2.3,2.02,1.5],6.8,.32,.86)
  })
  // 灯具は下向きなので、内装の相互反射を代用する広い光がないと天井と壁が黒く残る。
  for(const r of rooms){
    const [x,z]=place(...r.centre),l=r.radius*.42,c=[10.8,10.1,8.3].map(v=>v*r.fill)
    for(const [u,v] of [[l,0],[0,l]])light.rig.line([x-u,1.3,z-v],[x+u,1.3,z+v],c,r.radius+2.4,2)
  }
  m.computeBoundingSphere()
  return m
}
// 床へ落ちるリングと2室の光。舗装の材質は変えず、暗い床に加算する。
function floorLight(light,ground,chunk){
  const p=[],index=[],w=112,h=60,step=.5
  for(let b=0;b<=h;b++)for(let a=0;a<=w;a++){
    const [x,z]=place(4+a*step,8.4+b*step)
    p.push(x,ground(x,z)+.022,z)
    if(a&&b){const k=p.length/3-1;index.push(k-w-2,k-1,k,k,k-w-1,k-w-2)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-3,
    uniforms:{night:light.uniforms.night,after:light.uniforms.after,grain:light.uniforms.grain},
    vertexShader:'varying vec3 P;varying vec3 N;void main(){P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float night,after;uniform sampler2D grain;varying vec3 P;varying vec3 N;
      ${chunk}
      void main(){
        ${dusk}
        if(on<.002)discard;
        vec2 q=P.xz-vec2(-238.,-322.);
        vec2 l=vec2(dot(q,vec2(${f(C)},${f(S)})),dot(q,vec2(${f(-S)},${f(C)})));
        vec2 edge=smoothstep(vec2(4.,8.4),vec2(9.,11.4),l)*(1.-smoothstep(vec2(54.,33.),vec2(60.,38.4),l));
        vec3 n=normalize(N),e=1.5*pgRing(P,n,0.)+2.4*pgWindows(P,n);
        e*=smoothstep(pgRadius,pgRadius+.12,length(P.xz-pgFoot));
        vec3 b=vec3(.46,.46,.46)*(1.+.42*(texture2D(grain,P.xz*1.08).r-.4655))*sqrt(e);
        // 加算合成なので、既にある夜の床の明るさ（約.09）との二乗和になる分だけを足す。
        gl_FragColor=vec4((sqrt(b*b+.0081)-.09)*edge.x*edge.y*on,1.);
      }`
  }))
  m.material.allowOverride=false
  m.name='石のパーゴラ・床の光'
  m.renderOrder=-6
  return m
}
export function pergolaLamps(scene,light,ground,chunk,lamps){
  const g=new T.Group()
  g.name='休憩所2・石のパーゴラの照明'
  for(const l of lamps){
    const [x,y,z]=l.face,[u,v,w]=l.d
    // 共有の葉・舗装にも器具の向きを渡し、背後に丸い光だまりを作らない。
    light.rig.line(l.face,[x+u*.04,y+v*.04,z+w*.04],[2.4,1.42,.66].map(c=>c*l.wash),l.reach,.4,0,l.d)
  }
  const small=[...fixtures(lamps,light,chunk),downlights(light)],floor=floorLight(light,ground,chunk)
  g.add(floor,...small)
  scene.add(g)
  return {group:g,update(d){
    g.visible=d<360
    floor.visible=d<150&&(light.uniforms.night.value>.01||light.uniforms.after.value>.023)
    for(const m of small)m.visible=d<105
  }}
}
