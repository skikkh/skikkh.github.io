import {buildVenueNormals} from './normal-fast.js'
// P28 中国館。協会 Chowa-02〜05と06OC95981E。4基の上縁にある細い竹の列。
// 表示用の軸は地際と上層の点群を局所的に集約したもの。稈の実数・品種・葉の枚数は未確定。
// 植栽ます番号、103の開始面、中心、輪郭、中心からの X,Z・上層の偏り・高さ・幅（cm）。
import * as T from './lib/three.module.min.js'
const beds=[
[1,46518,[43.72203,64.28392],[[41.20552,64.95735],[45.60715,62.529],[46.16638,63.50998],[41.90907,66.13936]],[[-191,124,-7,-7,672,45],[-161,124,-7,-2,628,45],[-182,84,-6,-5,658,45],[-141,104,-8,-9,628,45],[-121,133,-8,-4,567,42],[-142,54,-4,-6,642,42],[-92,83,0,-9,612,45],[-82,33,-3,1,628,45],[-42,53,1,4,628,45],[-32,3,1,3,592,45],[18,23,-1,3,552,45],[18,-37,6,2,628,42],[38,-68,12,11,642,42],[68,-18,-4,-12,642,45],[68,-68,1,7,642,42],[108,-38,-7,-8,628,45],[107,-88,3,5,613,42],[138,-38,-6,-12,596,45],[147,-68,-4,-6,583,45],[147,-118,0,12,583,42]]],
[2,15580,[42.69829,69.00795],[[39.8255,70.2161],[44.66008,66.66202],[45.47186,67.67517],[40.83572,71.47852]],[[-186,202,12,-3,552,42],[-166,182,2,-4,642,45],[-186,152,6,-6,658,45],[-136,182,-6,-7,658,45],[-156,152,-4,-8,672,45],[-176,102,6,8,672,45],[-156,122,-3,-3,672,45],[-106,162,-10,-10,672,45],[-106,132,-12,-9,672,45],[-136,72,4,13,658,42],[-76,81,-4,-9,612,45],[-77,31,5,6,642,41],[-37,31,-1,0,642,41],[-17,51,-7,-9,642,45],[13,41,-9,-7,612,45],[3,11,-1,1,612,42],[-17,-19,5,11,612,42],[43,-9,1,1,642,41],[53,-59,14,16,628,42],[113,-50,-5,-6,612,41],[133,-70,-2,0,598,42],[113,-110,2,8,583,45],[163,-70,-5,0,552,45],[153,-100,-4,0,552,45],[193,-100,-9,-15,567,45],[172,-150,7,4,583,41],[212,-140,-5,-3,598,42],[242,-151,-5,9,583,45]]],
[3,25942,[42.52015,75.43264],[[40.1412,76.6247],[43.66791,73.09474],[44.79538,74.14006],[41.47612,77.87104]],[[-184,110,17,13,508,42],[-114,169,-5,-14,508,45],[-154,119,8,4,522,42],[-104,139,-2,-9,598,45],[-155,89,17,13,567,42],[-124,109,6,1,598,42],[-74,129,-4,-8,612,45],[-125,79,13,9,612,42],[-64,99,-2,-3,612,45],[-95,69,7,6,612,45],[-85,39,9,10,598,42],[-35,79,-2,0,612,45],[-35,49,-1,3,600,45],[-75,9,11,13,583,42],[15,68,-4,-2,612,45],[-45,9,4,6,567,45],[-65,-21,13,11,567,42],[-15,-1,-1,1,574,45],[15,18,-1,1,583,45],[-15,-41,0,-2,567,45],[45,8,-1,0,567,45],[15,-32,-2,-4,567,45],[45,-22,0,-2,567,45],[45,-52,-1,-1,567,45],[24,-82,1,6,583,45],[75,-42,-2,-2,598,45],[105,-42,1,-4,619,45],[94,-72,3,1,658,45],[54,-112,9,6,658,42],[145,-62,2,-1,658,45],[84,-132,7,4,658,42],[114,-132,2,1,672,45],[154,-112,1,1,672,45],[124,-162,4,8,658,42],[184,-113,0,1,672,45]]],
[4,30086,[64.4133,73.04047],[[63.97133,69.51654],[64.86429,69.52458],[65.0537,76.55234],[63.76388,76.56842]],[[36,334,-21,-19,387,45],[-4,304,12,-3,372,42],[26,304,-12,-4,372,42],[-24,284,25,2,387,45],[6,264,10,1,387,42],[36,264,-15,0,387,41],[-24,254,30,1,387,45],[5,234,10,4,387,42],[35,234,-17,5,387,42],[5,204,12,1,387,41],[-15,184,28,2,372,45],[25,184,-6,0,372,41],[5,164,14,1,372,42],[45,164,-22,3,372,42],[-25,144,33,-4,403,50],[5,134,13,-5,417,41],[35,124,-16,-6,417,42],[5,104,15,-1,417,42],[-15,74,30,2,403,45],[25,74,-1,3,403,41],[4,54,16,2,387,42],[-26,45,36,1,372,50],[34,44,-13,2,387,42],[4,24,16,0,373,42],[4,-6,16,1,372,42],[34,-6,-15,1,372,41],[4,-36,18,-3,403,42],[24,-56,2,-6,417,41],[-6,-76,24,-3,417,42],[24,-86,2,0,417,42],[3,-116,17,4,417,42],[33,-136,-5,1,417,42],[3,-146,19,-2,417,42],[23,-166,-1,-3,417,36],[-7,-186,25,-1,417,45],[23,-196,-6,1,417,36],[3,-216,15,5,403,41],[3,-246,13,0,387,40],[32,-256,-18,-3,387,42],[12,-276,1,-5,387,36],[12,-306,-2,11,387,36]]]
]
const replaced=[[44.848,62.88],[45.454,63.877],[41.957,64.398],[42.764,65.593],[41.767,65.999],[44.671,66.682],[44.283,68.684],[41.684,68.8],[45.785,68.975],[43.189,69.591],[41.198,71.103],[44.71,73.081],[45.415,73.877],[65.021,74.757],[40.132,76.609],[41.439,77.801]]
let installed=false
export function pavilionBamboo(x,z){
 return installed&&x>40&&x<66&&z>62&&z<78&&replaced.some(p=>x===p[0]&&z===p[1])
}
const mix=(a,b,t)=>a+(b-a)*t
const sin=Math.sin,cos=Math.cos,tau=Math.PI*2
const lip=1.393,soil=1.356
function block(side,material,ground){
 const ox=side?64.4:48,oz=side?73.04:72,y0=3.5,scale=side?4:11
 // 2群とも索引は16bit。頂点と色を順次詰め、中間の倍精度配列や配列の結合を避ける。
 const max=side?19000:65534,xyz=new Int16Array(max*3),rgb=new Uint8Array(max*3)
 let used=0
 function book(size){
  const a=new Uint16Array(size)
  return {a,length:0,push(x,y,z){const i=this.length;this.length+=3;a[i]=x;a[i+1]=y;a[i+2]=z}}
 }
 const idx=book(side?25300:83000),extra=book(side?6800:21700),near=book(side?14400:51500)
 let code=side?30086:15580
 function noise(){return (code=(Math.imul(1664525,code)+1013904223)>>>0)/4294967296}
 function point(x,y,z,c,m=1){
  const i=used++,j=i*3
  xyz[j]=Math.round((x-ox)*32767/scale)
  xyz[j+1]=Math.round((y-y0)*32767/scale)
  xyz[j+2]=Math.round((z-oz)*32767/scale)
  for(let k=0;k<3;k++)rgb[j+k]=Math.min(255,Math.round(c[k]*m))
  return i
 }
 function quad(a,b,c,d,faces=idx){faces.push(a,b,d);faces.push(d,b,c)}
 // 上面と下の明色の帯。手前で見えるパネル境は Chowa-03 の投影から。裏側の割付は未確定。
 function container(n,poly,cent){
  const base=[211,184,176],gray=[159,141,130],ring=[194,181,153],earth=[54,39,26]
  const inner=poly.map(([x,z],j)=>{
    const p=poly[(j+1)%4],q=poly[(j+3)%4],a=.04/Math.hypot(p[0]-x,p[1]-z),b=.04/Math.hypot(q[0]-x,q[1]-z)
    return [x+(p[0]-x)*a+(q[0]-x)*b,z+(p[1]-z)*a+(q[1]-z)*b]
  })
  const center=point(cent[0],soil,cent[1],earth,1.13)
  const level=(p,y,c,m)=>point(p[0],y,p[1],c,m)
  for(let j=0;j<4;j++){
   const k=(j+1)%4,a=poly[j],b=poly[k],A=inner[j],B=inner[k]
   const edge=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
   const cuts=n===3&&j===2?[0,.2,.4,.6,.8,1]:[0,1]
   const h=.516
   for(let l=1;l<cuts.length;l++){
    const left=edge(a,b,cuts[l-1]),right=edge(a,b,cuts[l])
    const g=.95+.06*noise()
    quad(level(left,-.007,base,.87),level(right,-.007,base,.87),level(right,h,base,.95),level(left,h,base,.95))
    quad(level(left,h,gray,.82),level(right,h,gray,.82),level(right,lip,gray,g),level(left,lip,gray,g))
    if(cuts.length>2){
     const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
     function bead(t,y,w,v,col){
      const [x,z]=edge(a,b,t)
      function pin(u,r,h){return point(x+dx*u+h*dz,r,z+dz*u-h*dx,col)}
      const p=pin(-w,y-v,.003),q=pin(w,y-v,.003),r=pin(w,y+v,.003),s=pin(-w,y+v,.003)
      const a0=pin(-w,y-v,-.001),b0=pin(w,y-v,-.001),c0=pin(w,y+v,-.001),d0=pin(-w,y+v,-.001)
      quad(p,q,r,s,near);quad(a0,b0,q,p,near);quad(b0,c0,r,q,near)
      quad(c0,d0,s,r,near);quad(d0,a0,p,s,near)
     }
     if(l<cuts.length-1)bead(cuts[l],.95,.009,.434,ring)
     for(const t of [cuts[l-1]+.015,cuts[l]-.015])for(const y of [.633,1.263])bead(t,y,.012,.012,[227,220,196])
    }
   }
   quad(level(a,lip,ring,1),level(b,lip,ring,1),level(B,lip,ring,.77),level(A,lip,ring,.77))
   quad(level(A,soil,gray,.27),level(B,soil,gray,.27),level(B,lip,gray,.74),level(A,lip,gray,.74))
   idx.push(center,level(A,soil,earth,.64),level(B,soil,earth,.64))
  }
 }
 // 各稈の断面を共有し、枝を節の中心から連続して伸ばす。葉は中央に折り筋のある細い立体。
 const stalk=[198,164,83],joint=[152,134,75],twig=[166,135,58]
 const palette=[[120,137,54],[166,163,73],[149,143,64],[181,169,76],[98,119,45]]
 function culm(center,q){
  const [ax,az,dx,dz,top,spread]=q
  const x=center[0]+.01*ax,z=center[1]+.01*az,h=top*.01-soil-.06-.57*noise()
  const a=noise()*tau,r=(.012+.012*noise())*(side?.84:1),bend=(.16+.46*noise())*(side?.41:1)
  const n=side?10:16
  const tint=.79+.21*noise(),base=.035+.19*noise()
  let last
  for(let j=0;j<=n;j++){
   const u=j/n,t=u+(j===n||!j?0:(noise()-.5)*.24/n)
   const push=bend*(1.19*t-.19*t*t)+sin(3*t)*.058
   const X=x+t*.022*dx+push*cos(a),Z=z+t*.022*dz+push*sin(a),Y=soil-.012+t*h
   const radius=r*(1.04-.88*t),bright=(.46+.54*Math.sqrt(t))*tint
   const section=used
   for(let k=0;k<5;k++){
    const b=a+k*tau/5
    point(X+cos(b)*radius,Y,Z+sin(b)*radius,stalk,bright*(1+.14*cos(b)))
   }
   if(j)for(let k=0;k<5;k++)quad(last+k,last+(k+1)%5,section+(k+1)%5,section+k)
   last=section
   if(j===n)for(let k=1;k<4;k++)idx.push(last,last+k,last+k+1)
   if(!j)continue
   if(t<.83){
    const d=used
    for(let k=0;k<5;k++){
     const b=a+k*tau/5
     point(X+cos(b)*1.21*radius,Y-.009,Z+sin(b)*1.21*radius,joint,bright)
    }
    for(let k=0;k<5;k++)quad(section+k,section+(k+1)%5,d+(k+1)%5,d+k,near)
   }
   if(t<base)continue
   const ph=a+j*2.66+(noise()-.5)*1.25,b=sin(ph),c=cos(ph)
   const length=(.64+.78*noise())*spread*.01*(.24+.76*sin(Math.PI*Math.min(1,t*.91)))
   const vx=length*c,vz=length*b,vy=Math.min(.075+.278*noise(),(1-t)*h*.72)
   const w=.0048+.005*noise()
   const i=point(X-b*w,Y,Z+c*w,twig,bright),l=point(X+b*w,Y,Z-c*w,twig,bright)
   const f=point(X,Y+w,Z,twig,bright),end=point(X+vx,Y+vy,Z+vz,twig,bright*1.08)
   idx.push(i,l,end);idx.push(l,f,end);idx.push(f,i,end)
   for(let k=0;k<9;k++){
    const along=k===0?1:(k%2?.32:.15)+.074*k
    const yaw=ph+(k===0?0:(k%2?-1:1)*(.46+.81*noise())),width=.015+.02*noise()
    const L=(.155+.125*noise())*(1.11-.22*t)
    const tx=L*cos(yaw),tz=L*sin(yaw),ty=L*(.61*noise()-.39+.25*t)
    const X0=X+along*vx,Z0=Z+along*vz,Y0=Y+along*vy
    const leaf=palette[Math.floor(noise()*palette.length)],lit=bright*(.77+.44*noise())
    const l0=point(X0,Y0,Z0,leaf,lit*.69)
    const X1=X0+.44*tx,Y1=Y0+.51*ty+.012,Z1=Z0+.44*tz
    const wl=cos(yaw)*width,wd=sin(yaw)*width,drop=(noise()-.5)*width*1.5
    const h1=point(X1-wd,Y1-drop,Z1+wl,leaf,lit*.88)
    const h2=point(X1+wd,Y1+drop,Z1-wl,leaf,lit)
    const tip=point(X0+tx,Y0+ty-.048,Z0+tz,leaf,lit*1.13)
    const faces=k<4?idx:k<7?extra:near
    faces.push(l0,h1,h2);faces.push(h2,h1,tip)
   }
  }
 }
 for(const [n,,c,poly,axes]of beds)if((n===4)===side){
  container(n,poly,c)
  for(const r of axes)culm(c,r)
 }

 // 協会8-2・9-2/3の文字手前と8-1の容器際。台座と旗竿の範囲を避け、緑の見える側に限定。
 function verge(row,dry){
  const grass=dry?[93,92,38]:[64,90,27],earth=dry?[89,65,41]:[69,66,33]
  const grd=(x,z)=>ground?ground(x,z):0
  const rim=(x,z,col,y)=>point(x,grd(x,z)+y,z,col,.72+.23*noise())
  for(let j=1;j<row.length;j++){
   const v=row[j-1],w=row[j]
   const h=.014
   const A=rim(v[0],v[1],grass,h),B=rim(w[0],w[1],grass,h)
   const C=rim(w[2],w[3],grass,h),D=rim(v[2],v[3],grass,h)
   quad(A,D,C,B)
   const a=rim(v[0],v[1],earth,-.008),b=rim(w[0],w[1],earth,-.008)
   const c=rim(w[2],w[3],earth,-.008),d=rim(v[2],v[3],earth,-.008)
   quad(A,B,b,a);quad(C,D,d,c)
   if(j===1)quad(A,a,d,D)
   if(j===row.length-1)quad(B,C,c,b)
   const width=Math.hypot(v[2]-v[0],v[3]-v[1])+Math.hypot(w[2]-w[0],w[3]-w[1])
   const n=Math.ceil(Math.hypot(v[0]-w[0],v[1]-w[1])*width*37)
   for(let k=0;k<n;k++){
    const t=.11+.78*noise(),s=.11+.78*noise()
    const x=mix(mix(v[0],v[2],s),mix(w[0],w[2],s),t)
    const z=mix(mix(v[1],v[3],s),mix(w[1],w[3],s),t),y=grd(x,z)
    const r=.009+noise()*.009,a=tau*noise()
    const tint=dry?.51+noise()*.59:.65+noise()*.49
    const top=point(x,y+.023+noise()*.028,z,grass,tint*1.09)
    for(let q=0;q<2;q++){
     const dx=r*cos(a+1.53*q),dz=r*sin(a+1.53*q)
     near.push(top,point(x+dx,y+.009,z+dz,grass,tint*.91),point(x-dx,y+.01,z-dz,grass,tint*.82))
    }
   }
  }
 }
 if(!side){
  const strips=[[[49.61,78.12,49.61,78.77],[50.5,78.44,50.5,79.24],[51.2,78.74,51.2,79.58],[51.89,79.04,51.89,79.87]],[[51.89,79.04,51.89,79.235],[52.13,79.14,52.13,79.235]],[[51.89,79.5,51.89,79.87],[52.13,79.5,52.13,79.98]],[[52.13,79.14,52.13,79.98],[52.74,79.34,52.74,80.28],[52.8229,79.5976,52.8229,80.34]],[[52.8229,79.5976,52.8229,80.34],[53.2018,79.7584,53.2018,80.49],[53.5896,79.9112,53.5896,80.64],[53.9775,80.0559,53.9775,80.78],[54.3743,80.2007,54.3743,80.92],[54.7622,80.3374,54.7622,81.04],[55.1591,80.466,55.1591,81.11],[55.5559,80.5866,55.5559,81.17],[55.9618,80.7072,55.9618,81.22],[56.3587,80.8198,56.3587,81.26],[56.7646,80.9243,56.7646,81.29],[56.96,80.95,56.96,81.23]],[[42.2311,77.05702,42.48213,77.28035],[42.72296,76.50414,42.99417,76.74542],[43.08853,76.09322,43.39336,76.36441],[43.59369,75.52541,43.93737,75.83116],[43.98585,75.0846,44.32729,75.38836],[44.16532,74.88288,44.46865,75.15274]]]
  for(let n=0;n<strips.length;n++)verge(strips[n],n===strips.length-1)
 }

 if(used>max||[idx,extra,near].some(t=>t.length>t.a.length))return null
 const g=new T.BufferGeometry(),far=idx.length,middle=far+extra.length
 const I=new Uint16Array(middle+near.length)
 I.set(idx.a.subarray(0,far));I.set(extra.a.subarray(0,extra.length),far);I.set(near.a.subarray(0,near.length),middle)
 g.setAttribute('position',new T.BufferAttribute(xyz.subarray(0,used*3),3,true))
 g.setAttribute('color',new T.BufferAttribute(rgb.subarray(0,used*3),3,true))
 g.setIndex(new T.BufferAttribute(I,1))
 buildVenueNormals(g)
 g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(g.attributes.normal.array,x=>Math.round(x*127)),3,true))
 g.computeBoundingSphere()
 const m=new T.Mesh(g,material)
 m.scale.setScalar(scale)
 m.position.set(ox,y0,oz)
 m.name=side?'P28 東の竹':'P28 西の竹'
 return range(m,g,side?ox:43,side?oz:70,far,middle)
}
function range(m,g,ox,oz,far,middle){
 let level=0
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  const p=camera.position,d=(ox-p.x)**2+(oz-p.z)**2+(p.y-2.7)**2
  level=d<(level===2?900:676)?2:d<(level?3364:2704)?1:0
  g.setDrawRange(0,level===2?g.index.count:level?middle:far)
 }
 return m
}
export function bambooBeds(scene,light,ring,ground){
 const g=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')?.geometry
 if(scene.getObjectByName('P28 竹の植栽'))return
 installed=false
 if(!g?.index)return
 const px=g.attributes.position,I=g.index.array
 // 当該の12面×4のみを置き換える。元の頂点座標、他設備の面番号は動かさない。
 const faces=beds.map(()=>[])
 function corner(i,poly){
  const x=px.getX(i),z=px.getZ(i),y=px.getY(i)
  return (Math.abs(y+.00695)<.002||Math.abs(y-lip)<.002)&&poly.some(([a,b])=>Math.abs(a-x)<.003&&Math.abs(b-z)<.003)
 }
 for(let i=0;i<I.length;i+=3){
  const j=I[i],x=px.getX(j),z=px.getZ(j)
  if(x<39.8||x>65.1||z<62.5||z>77.9)continue
  for(let t=0;t<beds.length;t++){
   const poly=beds[t][3]
   if(corner(j,poly)&&corner(I[i+1],poly)&&corner(I[i+2],poly))faces[t].push(i)
  }
 }
 if(faces.some(v=>v.length!==12))return
 const group=new T.Group(),material=light.material(5,null,[1,1,1],true)
 // 葉の逆光と散乱。日没後は透過分を抑え、会場側の照明の寄与だけを残す。
 material.fragmentShader=material.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','if(P.y>1.413)base=weathered(base,n,P,dist,sampleGrit);').replace('gloss=.14;',`
    gloss=P.y>1.409?.036:P.y<.514?.068:.157;
    vitrified=P.y>1.411?.08:.28;
    if(P.y<.062&&base.g>base.b*1.39){
     vec2 l=P.xz*vec2(5.7,5.1);
     vec3 grain0=texture2D(grain,l).rgb;
     base*=.44+grain0.g*.96+.44*texture2D(grain,l.yx*.307).r;
     n=normalize(n+vec3(grain0.g-.5,0.,grain0.b-.5)*.41);
     gloss=.018;
    }else if(abs(P.y-1.356)<.001&&abs(n.y)>.95){
     vec2 st=P.xz*mat2(1.17,.393,-.393,1.17);
     vec3 dust=texture2D(grain,st*2.75).rgb;
     vec3 speck=texture2D(grain,st.yx*6.54).rgb;
     base*=.27+.72*speck.g+.69*dust.r;
     n=normalize(n+vec3(speck.g-.5,0.,dust.b-.5)*.42);
     gloss=.016;
    }
 `).replace('if(any(isnan(result))',`
   float daylight=(1.-after)*(1.-.44*dusk);
   if(P.y>1.411){
    float thin=1.-smoothstep(.042,.131,col.r-col.g);
    float transmit=sat(-dot(n,sun))*vis;
    float soft=daylight*(.217+.141*ambientLight+.228*thin);
    result+=base*(soft*vec3(1.16,.938,.60)+key*(.102+.386*thin)*transmit);
   }else if(P.y<.062&&base.g>base.b*1.39&&abs(n.y)<.64){result+=base*.28*daylight;}else if(P.y>.064&&abs(n.y)<.27&&base.g>.16){
    float edge=pow(1.-sat(dot(view,n)),3.);
    float body=P.y<.514?.405:.362;
    result+=base*vec3(1.076,.907,.854)*(body+edge*.19)*daylight;
   }
   if(any(isnan(result))`)
 group.name='P28 竹の植栽'
 const west=block(false,material,ground),east=block(true,material,ground)
 if(!west||!east){
  west?.geometry.dispose();east?.geometry.dispose();material.dispose()
  return
 }
 group.add(west,east)
 for(const row of faces)for(const i of row)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 scene.add(group)
 installed=true
}
