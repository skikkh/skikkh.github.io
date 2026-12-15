// P12 入場中にだけ読み込む。france.js と共通の右手座標 (u,y,v)、単位 m。
import * as T from './lib/three.module.min.js'
import {treads,titles,readings} from './parcours.js'
import {drop,turn,tint,zones} from './sillage.js'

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
  const u={orbTop:{value:V()},orbBottom:{value:V()},core:{value:0},orbTint:{value:V(1,1,1)},wallTint:{value:V()},advance:{value:0},pulse:{value:V(.76,.35,.56)},night:light.uniforms.night,after:light.uniforms.after,
    specularMap:{value:null},ready:{value:0},pixelHeight:{value:720}}
  const head=`
    varying vec3 P,W,C;
    varying vec2 K;
    varying vec4 projected;
    uniform vec3 pulse,orbTint,wallTint,orbTop,orbBottom;
    uniform float core;
    uniform float night,after;
  `
  const vertexShader=head+`
    uniform float pixelHeight,advance;
    void main(){
      P=position;C=color;K=uv;
      if(uv.x==15.){
        P.x-=advance*0.37857143;
        P.y-=(clamp(uv.y+advance,0.,28.)-max(0.,uv.y))*.19857857;
      }
      vec4 w=modelMatrix*vec4(P,1.);
      W=w.xyz;
      projected=projectionMatrix*viewMatrix*w;
      gl_Position=projected;
      gl_PointSize=clamp(.039*pixelHeight*projectionMatrix[1][1]/max(.2,projected.w),1.5,24.);
    }`
  const fragmentShader=head+`
    uniform sampler2D specularMap;
    uniform float ready;
    float bell(vec3 p){return exp(-dot(p,p));}
    float joint(float u,float w){
      float a=abs(fract(u+.5)-.5),d=max(fwidth(u),.00001);
      return clamp((w-a)/d+.5,0.,1.)*min(1.,2.*w/d);
    }
    float h(vec3 p){return fract(dot(fract(p*.173),fract(p.zyx*.751)+33.3));}
    void main(){
      #ifdef BULBS
        vec2 q=gl_PointCoord*2.-1.;
        float r=dot(q,q);
        if(r>1.)discard;
        gl_FragColor=vec4(C*pulse*(.65+1.8*exp(-7.*r)),K.y*(1.-r));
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
            light+=pulse*(.073+.11*rim);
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
        }else if(k==16.){
          // 666.94秒の受光面上・中・下の帯で測った間接光。投影内容を含まない。
          float y=clamp((P.y-5.791)/2.83,0.,1.);
          light=mix(vec3(.051,.141,.671),vec3(.028,.264,.864),smoothstep(.14,.44,y));
          light=mix(light,vec3(.106,.616,.996),smoothstep(.67,.96,y));
          light*=.68+.24*soft;
        }else if(k==15.){
          light=C*vec3(.42,.34,1.12)*soft;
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
  // 展示ケースの周囲を回る。彫刻像や映像素材は含まない。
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
    const p=V(riserStart-going*(i+.5),H-rise*Math.max(0,i),track)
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


// stair.split 後のグループと材質はそのまま保ち、扉2か所の4面だけを訪問中に開く。
function openDoors(meshes){
  const mesh=meshes.find(o=>o.userData.label==='3-47-0')
  if(!mesh)throw Error('P12 の近景がありません')
  const old=mesh.geometry,xyz=old.attributes.position,idx=old.index.array
  const doors=[],p=V(),q=V()
  for(let j=0;j<idx.length;j+=3){
    const a=p.fromBufferAttribute(xyz,idx[j]).sub(O).applyAxisAngle(Y,-angle)
    const front=Math.abs(a.z-.008)<.014
    if(!front&&Math.abs(a.z+59.12)>.014)continue
    const v=front?.008:-59.12
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
    for(let i=0;i<3;i++){
      q.fromBufferAttribute(xyz,idx[j+i]).sub(O).applyAxisAngle(Y,-angle)
      if(Math.abs(q.z-v)>.014){x0=Infinity;break}
      x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)
    }
    const ref=front?[-7.93,-3.869,H,H+2.8]:[-14.92,11.08,-.025,12.16]
    if([x0,x1,y0,y1].every((v,i)=>Math.abs(v-ref[i])<.018))doors.push(j)
  }
  if(doors.length!==4)throw Error('P12 扉位置を再照合してください')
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
      renderer.render(room,alt)
      u.specularMap.value=rt.texture
      u.ready.value=1
    }finally{
      renderer.setRenderTarget(target)
      room.panel.visible=before
    }
  }
  return {draw,dispose:()=>rt?.dispose()}
}
const layer=15
export async function openFrance(world,{mobile=false}={}){
  const {scene,camera,renderer,light}=world
  const building=world.groups.find(g=>g.key==='47')
  if(!building||building.frVisit)throw Error('フランス館の入場状態を確認してください')
  building.frVisit=true
  const mask=camera.layers.mask
  let restore,mat,surface,closed=false
  const root=new T.Group()
  root.position.copy(O);root.rotation.y=angle;root.name='フランス館 常設展示・庭'
  const rooms=[],names=['鼓動','空中回廊','ワードローブ','吹き抜け','曲面シアター','エスカレーター','奇跡の庭']
  function leave(){
    if(closed)return
    closed=true
    delete building.frVisit
    camera.layers.mask=mask
    restore?.()
    root.removeFromParent()
    root.traverse(o=>o.geometry?.dispose())
    if(mat){mat.body.dispose();mat.glass.dispose();mat.dots.dispose()}
    surface?.dispose()
  }
  try{
    for(let i=0;i<120&&!building.hi;i++){
      await world.detail(hall(-6,7.2,0))
      if(!building.hi)await new Promise(done=>setTimeout(done,16))
    }
    if(!building.hi)throw Error('フランス館の読込待ち')
    restore=openDoors(building.hi)
    camera.layers.enable(layer)
    mat=materials(light)
    surface=mirrorPass(renderer,mobile,mat.u)
    scene.add(root)
  }catch(e){leave();throw e}
  const makers=[entrance,passage,wardrobe,atrium,cinema,descent,yard]
  const start=route.find(p=>p.name==='空中回廊').s-4
  let curtainTime,orbTime
  function update(seconds=0,s=0){
    if(closed)return
    camera.updateMatrixWorld()
    const p=camera.position.clone().sub(O).applyAxisAngle(Y,-angle)
    const {x,y,z}=p
    const inside=x> -18.8&&x<13&&z> -77&&z<13&&y<15
    root.visible=inside
    if(!inside)return
    const enabled=[
      z> -28.5&&(y>3.4||z> -1&&x> -11)||z> -37&&z< -13&&y<3.4,z< -12&&(y>3.4&&z> -46||y<=3.4&&z< -13&&z> -49),
      z< -34.2&&z> -49.8&&y>3.4,
      z< -39&&z> -55&&x<4.8&&y>3.4,
      z< -43.8&&z> -58.5&&y>4.8,
      z< -46,z< -54&&y<5.2]
    for(let i=0;i<enabled.length;i++){
      if(enabled[i]&&!rooms[i]){
        const part=room(root,mat,names[i],(B,G,g)=>makers[i](B,G,g,mat,mobile))
        part.traverse(m=>m.layers.set(layer))
        rooms[i]=part
      }
      if(rooms[i])rooms[i].visible=enabled[i]
    }
    const u=mat.u
    if(enabled[3]){
      if(orbTime===undefined&&x< -4.48)orbTime=seconds
      moveOrb(rooms[3],seconds-(orbTime??seconds),u)
    }
    root.updateMatrixWorld(true)
    u.pixelHeight.value=renderer.domElement.height
    if(s>=start&&curtainTime===undefined)curtainTime=seconds
    const t=limit(seconds-(curtainTime??seconds),0,readings.at(-1)[0])
    let j=0
    while(j<readings.length-2&&readings[j+1][0]<t)j++
    const a=readings[j],b=readings[j+1]
    u.pulse.value.fromArray(a,1).lerp(V().fromArray(b,1),(t-a[0])/(b[0]-a[0])).multiplyScalar(1/255)
    u.advance.value=limit((riserStart-x)/going,0,treadCount)%1
    u.ready.value=0
    if(enabled[6]||enabled[2])surface.draw(rooms[enabled[6]?6:2],camera)
  }
  function look(s,seconds=0,pose=viewpoint(s)){
    world.aim(pose.p,pose.t,pose.fov)
    update(seconds,s)
    return pose
  }
  return {root,viewpoint,views,route,length,look,update,leave,orbHeight:()=>rooms[3]?.ball.position.y??sphere.y}
}
