// P38 の部材づくりと材質。色は頂点、U.x は材の種類、U.y は材ごとの補助値。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {CX,CZ,TURN,RAD} from './hall-p38-plan.js'

export const KIND={plain:0,floor:1,clt:2,metal:3,lamp:4,post:5,deck:6,wall:7,dark:8,uranium:9,ice:10,resin:11,corrugated:12,tread:13,dots:14}
export function batch(){
 const pos=[],nor=[],tint=[],uv=[],ix=[]
 const v3=new T.Vector3(),w3=new T.Vector3()
 function face(points,color,kind=0,aux=0,normal){
  const j=pos.length/3
  if(!normal){
   const [a,b,c]=points
   v3.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);w3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
   v3.cross(w3)
   if(v3.lengthSq()<1e-14&&points[3]){
    const d=points[3]
    v3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);w3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);v3.cross(w3)
   }
   if(v3.lengthSq()<1e-14)return
   v3.normalize();normal=[v3.x,v3.y,v3.z]
  }
  for(let i=0;i<points.length;i++){
   pos.push(...points[i]);nor.push(...(Array.isArray(normal[0])?normal[i]:normal))
   tint.push(...(Array.isArray(color[0])?color[i]:color))
   if(Array.isArray(aux))uv.push(...(Array.isArray(aux[0])?aux[i]:[kind,aux[i]]));else uv.push(kind,aux)
   if(i>=2)ix.push(j,j+i-1,j+i)
  }
 }
 // 三方向の半幅で置く直方体。
 function box(c,x,y,z,color,kind=0,aux=0,skip=''){
  const at=(i,j,k)=>[c[0]+x[0]*i+y[0]*j+z[0]*k,c[1]+x[1]*i+y[1]*j+z[1]*k,c[2]+x[2]*i+y[2]*j+z[2]*k]
  const f=(s,...p)=>{if(!skip.includes(s))face(p.map(q=>at(...q)),color,kind,aux)}
  f('x',[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);f('X',[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1])
  f('y',[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]);f('Y',[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1])
  f('z',[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);f('Z',[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1])
 }
 // 二点を結ぶ角材。w は横幅、h は上下幅。
 function beam(a,b,w,h,color,kind=0,aux=0,skip=''){
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=d.length()
  if(len<1e-4)return
  d.divideScalar(len)
  const s=new T.Vector3(-d.z,0,d.x)
  if(s.lengthSq()<1e-6)s.set(1,0,0)
  s.normalize()
  const u=new T.Vector3().crossVectors(s,d).normalize()
  box([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],d.clone().multiplyScalar(len/2).toArray(),u.multiplyScalar(h/2).toArray(),s.multiplyScalar(w/2).toArray(),color,kind,aux,skip)
 }
 // 折れ線に沿う管。半径は一定か、各点の配列。
 function tube(points,radius,sides,color,kind=0,aux=0,caps=true){
  const rings=[]
  let up=null
  for(let i=0;i<points.length;i++){
   const p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)]
   const d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
   if(!up){up=Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)}
   const s=new T.Vector3().crossVectors(d,up)
   if(s.lengthSq()<1e-6)s.crossVectors(d,new T.Vector3(0,0,1))
   s.normalize()
   const t=new T.Vector3().crossVectors(s,d).normalize()
   up=t.clone()
   const r=Array.isArray(radius)?radius[i]:radius,ring=[]
   for(let k=0;k<sides;k++){
    const a=2*Math.PI*k/sides,c=Math.cos(a),e=Math.sin(a)
    const n=[s.x*c+t.x*e,s.y*c+t.y*e,s.z*c+t.z*e]
    ring.push([[points[i][0]+n[0]*r,points[i][1]+n[1]*r,points[i][2]+n[2]*r],n])
   }
   rings.push(ring)
  }
  const shade=i=>Array.isArray(color[0])?color[i]:color
  for(let i=1;i<rings.length;i++)for(let k=0;k<sides;k++){
   const m=(k+1)%sides,p=[rings[i-1][k],rings[i-1][m],rings[i][m],rings[i][k]]
   face(p.map(q=>q[0]),Array.isArray(color[0])?[shade(i-1),shade(i-1),shade(i),shade(i)]:color,kind,aux,p.map(q=>q[1]))
  }
  if(caps)for(const i of [0,rings.length-1])if((Array.isArray(radius)?radius[i]:radius)>.004)face(rings[i].map(q=>q[0]),shade(i),kind,aux)
 }
 // 鉛直軸まわりの回転体。profile は [半径,高さ]。
 function lathe(x,y,z,profile,sides,color,kind=0,aux=0){
  for(let i=1;i<profile.length;i++){
   const [r,h]=profile[i-1],[R,H]=profile[i],dr=R-r,dh=H-h,l=Math.hypot(dr,dh)||1
   for(let k=0;k<sides;k++){
    const p=j=>{const a=2*Math.PI*j/sides;return [Math.cos(a),Math.sin(a)]},[c,s]=p(k),[C,S]=p(k+1)
    const nr=dh/l,ny=-dr/l
    face([[x+c*r,y+h,z+s*r],[x+C*r,y+h,z+S*r],[x+C*R,y+H,z+S*R],[x+c*R,y+H,z+s*R]],
     Array.isArray(color[0])?[color[i-1],color[i-1],color[i],color[i]]:color,kind,aux,[[c*nr,ny,s*nr],[C*nr,ny,S*nr],[C*nr,ny,S*nr],[c*nr,ny,s*nr]])
   }
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(nor,n=>Math.round(n*127)),3,true))
  g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(tint,c=>Math.round(Math.max(0,Math.min(1,c))*255)),3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
  g.computeBoundingSphere()
  return g
 }
 return {face,box,beam,tube,lathe,geometry,get triangles(){return ix.length/3}}
}

const site=`
 uniform float captureFloor;
 const vec2 axis38=vec2(${CX},${CZ});
 float hash38(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float noise38(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash38(i),hash38(i+vec2(1.,0.)),f.x),mix(hash38(i+vec2(0.,1.)),hash38(i+1.),f.x),f.y);}
`
export function solidMaterial(light,offset=0){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  polygonOffset:offset!==0,polygonOffsetFactor:offset,polygonOffsetUnits:offset*2,
  fragmentShader:varying+air+site+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  int kind=int(floor(U.x+.5));
  float on=max(night,smoothstep(.16,.8,after));
  vec2 q=P.xz-axis38;
  float r=length(q),turn=atan(q.x,-q.y)-${(TURN*RAD).toFixed(7)};
  vec2 out38=q/max(r,.01);
  vec3 c=col;
  float px=max(length(dFdx(P)),length(dFdy(P)));
  float fine=1.-smoothstep(.004,.016,px);
  float shine=0.,open=1.;
  if(kind==1){
   // 灰白の床。写真の丸い小突起が千鳥に並ぶ。
   vec2 g=P.xz/.034;g.x+=.5*mod(floor(g.y),2.);
   vec2 e=fract(g)-.5;
   float stud=1.-smoothstep(.22,.34,length(e));
   c*=1.+fine*(.045*stud-.02)+.018*(noise38(P.xz*1.7)-.5);
   shine=.10;
  }else if(kind==2||kind==5){
   // CLT。板は中心から外へ通り、幅約0.2mごとに色と節を変える。
   float seg=(floor(turn/.1745329)+.5)*.1745329+${(TURN*RAD).toFixed(7)};
   vec2 along=vec2(sin(seg),-cos(seg)),side=vec2(-along.y,along.x);
   vec2 g=kind==2?vec2(dot(q,side),dot(q,along)):vec2(atan(q.y,q.x)*9.+P.x+P.z,P.y);
   float w=kind==2?.2:.6,board=floor(g.x/w),x=fract(g.x/w);
   float grain=noise38(vec2(g.x*62.,g.y*1.9+board*7.))*.6+noise38(vec2(g.x*150.,g.y*5.))*.4;
   c*=.955+.075*hash38(vec2(board,3.))+(grain-.5)*.13*(1.-smoothstep(.01,.05,px));
   vec2 cell=vec2(board,floor(g.y/.62));
   vec2 at=vec2(x-(.2+.6*hash38(cell)),fract(g.y/.62)-(.2+.6*hash38(cell+9.)));
   float knot=1.-smoothstep(.35,1.,length(at*vec2(w,.62)/vec2(.011,.017)));
   c=mix(c,c*vec3(.66,.52,.4),knot*step(.45,hash38(cell+21.))*(1.-smoothstep(.008,.03,px)));
   if(kind==2)c*=1.-.3*(1.-smoothstep(.004,.012+px,min(x,1.-x)*w))*(1.-smoothstep(.01,.04,px));
  }else if(kind==6){
   // 屋上の木床。10°の区画ごとに円周向きの板を敷く。
   float seg=(floor(turn/.1745329)+.5)*.1745329+${(TURN*RAD).toFixed(7)};
   float d=dot(q,vec2(sin(seg),-cos(seg)));
   float board=floor(d/.12),x=fract(d/.12);
   c*=.86+.2*hash38(vec2(board,floor(seg*9.)))+.07*(noise38(vec2(d*70.,seg*30.+dot(q,vec2(cos(seg),sin(seg)))*2.))-.5);
   c*=1.-.6*(1.-smoothstep(.003,.006+px,min(x,1.-x)*.12))*(1.-smoothstep(.01,.05,px));
  }else if(kind==11){
   // 案内スペースに立て掛けた、しわのある銅橙色の面。
   vec2 g=vec2(turn*8.3,P.y);
   float f=noise38(g*vec2(9.,24.)+3.*noise38(g*4.));
   c*=.72+.5*f+.18*fine*noise38(g*vec2(40.,90.));shine=.22;
  }else if(kind==12){
   float x=fract(turn*max(r,1.)/.16);
   c*=1.-.24*(1.-smoothstep(.0,.05+px*4.,min(x,1.-x)));shine=.1;
  }else if(kind==13){
   c*=.96+.05*noise38(P.xz*18.);
  }else if(kind==14){
   // 出口階段の外側の壁。小さな濃灰の点が、斜めの群れになって途切れながら続く。
   vec2 g=vec2(turn*r,P.y)/.058;g.x+=.5*mod(floor(g.y),2.);
   float flock=smoothstep(.42,.60,noise38(vec2(turn*r*.85+P.y*.7,P.y*.55-turn*r*.35)));
   float spot=1.-smoothstep(.20,.20+px*17.+.03,length((fract(g)-.5)*vec2(1.,.72)));
   c*=1.-.74*spot*flock*(1.-smoothstep(.012,.04,px));
   c*=1.-.09*flock*smoothstep(.012,.04,px);
  }else if(kind==3)shine=.3;
  // 昼は外周のガラスからの柔らかい光、夜は梁ごとの線灯。
  float toward=dot(n.xz,out38);
  float day38=.80+.10*max(0.,n.y)+.13*max(0.,toward)-.07*max(0.,-n.y)-.05*max(0.,-toward);
  float lamp38=.62+.20*max(0.,n.y)+.12*abs(toward)-.05*max(0.,-n.y);
  float beam38=.5+.5*cos(turn*36.);
  lamp38*=.93+.1*beam38;
  vec3 dayTone=mix(vec3(.965,.99,1.),vec3(1.03,.91,.78),dusk*.55);
  vec3 lit=mix(dayTone*day38,vec3(1.,.925,.80)*lamp38,on);
  if(kind==6||kind==12)lit=mix(dayTone*(.62+.5*max(0.,dot(n,sun))),vec3(.21,.23,.30)+vec3(.20,.15,.09)*max(0.,n.y),on);
  if(kind==1&&U.y>1.&&on<.98&&sun.y>.03){
   // ガラスの円周、縦枠、柱、下枠を通る日差し。床に縦枠と柱の影を落とす。
   vec2 s=normalize(sun.xz);float b=dot(q,s),e=b*b-r*r+U.y*U.y;
   if(e>0.){
    float t=sqrt(e)-b,h=t*sun.y/max(.05,length(sun.xz));
    vec2 hit=q+s*t;float a=(atan(hit.x,-hit.y)-${(TURN*RAD).toFixed(7)})/.0872665;
    float soft=.03+.012*t;
    float frame=smoothstep(.16,.16+soft,abs(fract(a+.5)-.5));
    vec2 hc=q+s*max(0.,t-.42/max(.2,dot(hit/U.y,s)));
    float ac=(atan(hc.x,-hc.y)-${(TURN*RAD).toFixed(7)})/.1745329;
    float pillar=smoothstep(.062,.062+soft*.5,abs(fract(ac+.5)-.5));
    float window38=smoothstep(.05,.05+soft*3.,h)*(1.-smoothstep(2.25-soft*3.,2.25,h));
    float ripple=.88+.24*noise38(hit*1.7+vec2(P.y,dot(P.xz,s)*3.4));
    lit+=vec3(.27,.25,.21)*frame*pillar*window38*ripple*(1.-on)*(1.-.7*rain);
   }
  }
  c*=lit;
  if(kind==4)c=col*mix(1.02,1.32,on);
  if(kind==8)c=col*mix(.55,.42,on);
  if(kind==9||kind==10){
   // 肉厚のガラス。縁に光が回り、薄い花弁ほど明るい。
   float edge=pow(1.-abs(dot(n,v)),1.7),up=.5+.5*n.y;
   vec3 body=kind==9?mix(vec3(.56,.74,.02),vec3(.80,.97,.10),up*.6+U.y*.45):mix(vec3(.79,.84,.87),vec3(.98,.99,1.),up*.7);
   vec3 dark38=kind==9?mix(vec3(.18,.55,.02),vec3(.45,.98,.10),up*.45+U.y*.5):vec3(.86,.88,.93);
   c=mix(body,dark38,on)*(.80+.13*noise38(vec2(turn*60.,P.y*9.)))+(kind==9?vec3(.20,.24,.04):vec3(.12,.13,.15))*edge;
   c*=mix(vec3(1.),col,.35);
   shine=.12;
  }
  if(shine>0.){
   float glance=pow(1.-max(0.,dot(n,v)),4.);
   c+=shine*glance*mix(vec3(.62,.68,.72),vec3(.44,.38,.3),on)*open;
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
// 透ける部材。U.x: 0 外周ガラス、1 展示ケース、2 ワイヤー網、3 雫のガラス、4 屋上の天窓。
export function clearMaterial(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:vert,
  fragmentShader:varying+air+site+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float kind=floor(U.x/100.+.001),x=U.x-kind*100.,on=max(night,smoothstep(.16,.8,after));
  float edge=pow(1.-abs(dot(n,v)),3.);
  vec4 c;
  if(kind<.5){
   // 熔着した細いガラス片の縦筋。見通しは残し、筋ごとに白さと濃さが変わる。
   float px=max(fwidth(x),.0004);
   float strip=noise38(vec2(x*54.,floor(U.y*1.3+hash38(vec2(floor(x*27.),4.))*4.)));
   float broad=noise38(vec2(x*9.,U.y*.45));
   strip=mix(strip,.5,smoothstep(.006,.03,px));
   vec3 tone=mix(vec3(.80,.90,.90),vec3(.18,.23,.31),on);
   c=vec4(tone,.10+.17*strip+.09*broad+.30*edge);
   c.rgb+=vec3(.16,.13,.08)*on*smoothstep(1.4,2.4,U.y);
  }else if(kind<1.5)c=vec4(mix(vec3(.90,.95,.96),vec3(.55,.53,.48),on),.07+.34*edge);
  else if(kind<2.5){
   // 斜めに編んだワイヤー。網目は横約8cm、縦約14cm。
   vec2 g=vec2(x/.08,U.y/.14);
   vec2 d=abs(fract(vec2(g.x+g.y,g.x-g.y)*.5+.25)-.5);
   vec2 w=fwidth(vec2(g.x+g.y,g.x-g.y)*.5);
   vec2 line=1.-smoothstep(vec2(.012),vec2(.012)+w*1.2,d);
   float a=max(line.x,line.y)*min(1.,.03/max(max(w.x,w.y),.01)+.25);
   c=vec4(col*mix(.8,.5,on),a);
  }else if(kind<3.5)c=vec4(mix(vec3(.95,.97,.98),vec3(.96,.88,.76),on),.20+.62*edge);
  // 天窓は、屋上から見ると緑がかった反射、ホールから見上げると空が透ける。
  else if(cameraPosition.y<P.y)c=vec4(mix(vec3(.80,.90,.90),vec3(.10,.13,.17),on),.16+.4*edge);
  else c=vec4(mix(vec3(.24,.44,.43),vec3(.12,.19,.20),on)+atmosphere(reflect(-v,n))*(.12+.4*edge),.80);
  gl_FragColor=vec4(haze(c.rgb,P),c.a);
 }`})
}
// 文字の面。読める語だけを canvas に描き直す。
export function printMaterial(light,map){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,print38:{value:map}},vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  fragmentShader:varying+air+`
 uniform float captureFloor;uniform sampler2D print38;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,smoothstep(.16,.8,after));
  vec3 c=texture2D(print38,U).rgb;
  // col.r が1なら紙や板、0に近ければ自ら光る表示。
  c*=mix(vec3(1.05),mix(vec3(.94,.95,.96),vec3(.84,.77,.66),on),col.r);
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
// 凸領域の内側にある既設面だけを抜く。境界で三角形を分け、残す側の画像座標を補間する。
export function carve(mesh,regions){
 const g=mesh.geometry,index=g.index,names=Object.keys(g.attributes),old={index}
 const src=names.map(name=>{const a=g.attributes[name];old[name]=a;return a})
 const added=src.map(()=>[]),out=[],base=src[0].count
 let extra=0
 const read=(i)=>src.map((a,k)=>{
  const o=[];for(let j=0;j<a.itemSize;j++)o.push(i<base?a.array[i*a.itemSize+j]:added[k][(i-base)*a.itemSize+j]);return o
 })
 const slot=names.indexOf('position')
 const put=v=>{v.forEach((o,k)=>added[k].push(...o));return base+extra++}
 const mix=(a,b,t)=>a.map((o,k)=>src[k].array instanceof Float32Array?o.map((x,j)=>x+(b[k][j]-x)*t):o)
 let removed=0
 for(let f=0;f<index.count;f+=3){
  const ids=[0,1,2].map(j=>index.array[f+j])
  if(ids[0]===ids[1]||ids[1]===ids[2]||ids[0]===ids[2]){out.push(...ids);continue}
  let keep=[{ids,poly:null}],touched=false
  for(const planes of regions){
   const next=[]
   for(const item of keep){
    let poly=item.poly??item.ids.map(read)
    // 領域外なら分けない。
    if(planes.some(p=>poly.every(v=>p(...v[slot])<=1e-5))){next.push(item);continue}
    const outside=[]
    let inside=poly
    for(const p of planes){
     const d=inside.map(v=>p(...v[slot])),pos=[],neg=[]
     for(let i=0;i<inside.length;i++){
      const j=(i+1)%inside.length
      if(d[i]>=0)pos.push(inside[i]);if(d[i]<=0)neg.push(inside[i])
      if(d[i]*d[j]<0){const m=mix(inside[i],inside[j],d[i]/(d[i]-d[j]));pos.push(m);neg.push(m)}
     }
     if(neg.length>=3)outside.push(neg)
     inside=pos
     if(inside.length<3)break
    }
    if(inside.length<3){next.push(item);continue}
    touched=true;removed++
    for(const o of outside)next.push({poly:o})
   }
   keep=next
  }
  if(!touched){out.push(...ids);continue}
  for(const item of keep){
   if(!item.poly){out.push(...item.ids);continue}
   const n=item.poly.map(put)
   for(let i=2;i<n.length;i++)out.push(n[0],n[i-1],n[i])
  }
 }
 if(!removed)return {removed,restore(){}}
 src.forEach((a,k)=>{
  const array=new a.array.constructor(a.array.length+added[k].length)
  array.set(a.array);array.set(added[k],a.array.length)
  g.setAttribute(names[k],new T.BufferAttribute(array,a.itemSize,a.normalized))
 })
 g.setIndex(base+extra>65535?new T.Uint32BufferAttribute(out,1):new T.Uint16BufferAttribute(out,1))
 return {removed,restore(){for(const name of names)g.setAttribute(name,old[name]);g.setIndex(old.index)}}
}
