// 048 S08 ハート。点群06OC95882A、06OC95883A、JMA竣工写真、BelExpo、Vitroplena、会期散策8941秒。
// 六角形の対辺方向は周囲の壁と入口窓から決定。座標は会場モデルに合わせた近似値。
import {belgiumLeaves} from './belgium-leaves.js'
import * as T from './lib/three.module.min.js'
import {record,within} from './ext-l-ink.js'
import {air,vert,varying} from './light.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const O=V(-257.44,0,-105.80),tau=Math.PI*2,theta=.291,c30=Math.cos(Math.PI/6)
const radial=(a,r,y)=>V(O.x+r*Math.cos(a),y,O.z+r*Math.sin(a))
const well=V(-257.3814,0,-105.541),delta=well.clone().sub(O)
const N=Array.from({length:6},(_,j)=>V(Math.cos(theta+j*tau/6),0,Math.sin(theta+j*tau/6)))
const edge=(i,u,y,d)=>V(O.x+N[i].x*d-N[i].z*u,y,O.z+N[i].z*d+N[i].x*u)
// 北の窓と屋根。周囲の外壁用の頂点属性とテクスチャ座標を保って天窓の内側だけを抜く。
function opening(g){
 const targets=[[1905,2299,2298,2183],[1906,2298,2181,2183],[1912,2869,2868,2875],[1921,2868,2894,2875],
  [1931,2894,2905,2875],[1949,2917,2905,2918],[1967,2875,2905,2917],[1975,2917,2918,2936]]
 const I=g.index.array,P=g.attributes.position
 if(I.length!==16289*3||P.count!==20306||targets.some(([j,a,b,c])=>I[3*j]!==a||I[3*j+1]!==b||I[3*j+2]!==c))return
 const extra=[],indices=[]
 const point=id=>({xyz:V().fromBufferAttribute(P,id),id})
 function mix(a,b,t){const p={xyz:a.xyz.clone().lerp(b.xyz,t),a,b,t,id:P.count+extra.length};extra.push(p);return p}
 function keep(poly){
  for(let k=2;k<poly.length;k++)indices.push(poly[0].id,poly[k-1].id,poly[k].id)
 }
 for(const [,a,b,c]of targets.slice(2)){
  let poly=[point(a),point(b),point(c)]
  for(const n of N){
   const inside=[],outside=[]
   const gap=p=>n.dot(p.xyz)-n.dot(O)-4.22
   for(let k=0;k<poly.length;k++){
    const u=poly[k],v=poly[(k+1)%poly.length],h=gap(u),j=gap(v)
    ;(h>0?outside:inside).push(u)
    if((h>0)!==(j>0)){const x=mix(u,v,h/(h-j));outside.push(x);inside.push(x)}
   }
   keep(outside);poly=inside
  }
 }
 if(!indices.length||P.count+extra.length>=65535)return
 const attrs={}
 for(const [name,attr] of Object.entries(g.attributes)){
  if(attr.count!==P.count||attr.isInterleavedBufferAttribute)return
  const m=attr.itemSize,values=new attr.array.constructor((P.count+extra.length)*m)
  values.set(attr.array)
  for(const {a,b,t,id} of extra)for(let k=0;k<m;k++){
   const x=values[a.id*m+k],y=values[b.id*m+k];values[id*m+k]=x===y?x:x+(y-x)*t
  }
  attrs[name]=new T.BufferAttribute(values,m,attr.normalized)
 }
 const next=new I.constructor(I.length+indices.length)
 next.set(I);next.set(indices,I.length)
 for(const [j]of targets)next[3*j+2]=next[3*j+1]=next[3*j]
 return ()=>{
  for(const [name,attr] of Object.entries(attrs))g.setAttribute(name,attr)
  g.setIndex(new T.BufferAttribute(next,1))
 }
}
function parts(){
 const pos=[],uv=[],col=[],idx=[]
 function plate(points,c,k=0){
  const base=pos.length/3
  for(const [i,p]of points.entries()){
   pos.push(p.x,p.y,p.z)
   col.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
   uv.push(k+(i===1||i===2 ? .95 : 0),i>=2?1:0)
   if(i>1)idx.push(base,base+i-1,base+i)
  }
 }
 function rod(a,b,r,c,k=0,count=6){
  const dir=b.clone().sub(a).normalize(),x=dir.clone().cross(Math.abs(dir.y)>.93?V(1,0,0):V(0,1,0)).normalize(),z=dir.clone().cross(x)
  const offset=i=>x.clone().multiplyScalar(r*Math.sin(tau*i/count)).addScaledVector(z,r*Math.cos(tau*i/count))
  for(let i=0;i<count;i++){
   const p=offset(i),q=offset(i+1)
   plate([p.clone().add(a),q.clone().add(a),q.add(b),p.add(b)],c,k)
  }
 }
 function disc(a,b,r,c,k,count=8){
  const d=b.clone().sub(a).normalize(),x=d.clone().cross(Math.abs(d.y)>.93?V(1,0,0):V(0,1,0)).normalize(),y=d.clone().cross(x)
  plate(Array.from({length:count},(_,j)=>b.clone().addScaledVector(x,r*Math.sin(j*tau/count)).addScaledVector(y,r*Math.cos(j*tau/count))),c,k)
 }
 function mesh(mat,name){
  const g=new T.BufferGeometry()
  for(const [key,a,n]of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,n))
  g.setIndex(idx);g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='S08 ハート '+name;m.userData.group=40
  return m
 }
 return {plate,rod,disc,mesh}
}
// 8934.23秒、8949.10秒。実際に読める二行と手の図のみ。注意書きの細字は補わない。
function lettering(){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=256
 const ctx=record(canvas)
 ctx.fillStyle='#e8e6d9';ctx.font='600 60px sans-serif'
 ctx.fillText('展示室',8,83)
 ctx.font='600 59px sans-serif'
 ctx.fillText('EXHIBITION',8,180,480)
 const texture=new T.CanvasTexture(canvas)
 return texture
}
export function belgiumHeart(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-40-0')
 if(!src||meshes.some(m=>m.name==='S08 ハート 吹抜'))return
 const commit=opening(src.geometry)
 if(!commit)return
 const solid=parts(),pane=parts(),flow=parts(),{plate,rod,disc}=solid
 const wall=0x24312b,metal=0xb4b7b3,edgeWhite=0xd7d4c7,trim=0x393c3d,door=0x747773
 const pad=wall40,w=pad/Math.sqrt(3),foot=-.028
 const face=(i,a,b,h,t,d,c,k=0,g=solid)=>g.plate([edge(i,a,h,d),edge(i,b,h,d),edge(i,b,t,d),edge(i,a,t,d)],c,k)
 const beam=(i,u,v,h,z,r,c)=>rod(edge(i,u,h,z),edge(i,v,h,z),r,c,0,5)
 const jamb=(i,x,l,h,d,r,c)=>rod(edge(i,x,l,d),edge(i,x,h,d),r,c,0,5)
 function frame(i,a,b,h,t,front,back,c){
  for(const x of [a,b])plate([edge(i,x,h,front),edge(i,x,h,back),edge(i,x,t,back),edge(i,x,t,front)],c)
  for(const y of [h,t])plate([edge(i,a,y,front),edge(i,b,y,front),edge(i,b,y,back),edge(i,a,y,back)],c)
 }
 // 壁面緑化の下地。植栽、床の仕上げ、床面灯は別担当。
 for(let i=0;i<6;i++){
  const window=i===4,landing=i===0,exit=i===3,staff=i===5
  if(window){
   // 3-40-0の既存の外周見込みを使う。前庭側から中を見通せるガラス。
   face(i,-2.225,2.13,.518,3.724,4.538,0xabc3c4,0,pane)
   jamb(i,-.04,.518,3.724,4.536,.031,0x7a7974)
   face(i,-w,w,foot,.518,pad,wall)
   face(i,-w,-2.225,.518,3.724,pad,wall)
   face(i,2.13,w,.518,3.724,pad,wall)
   face(i,-w,w,3.724,10.18,pad,wall)
  }else if(landing){
   face(i,-w,w,foot,5.79,pad,wall)
   face(i,-w,-1.87,5.79,7.63,pad,wall)
   face(i,1.87,w,5.79,7.63,pad,wall)
   face(i,-w,w,7.63,10.18,pad,wall)
   frame(i,-1.87,1.87,5.79,7.63,pad,pad+.46,0xb5b7b1)
   // 2階、窓を右手に進む区間。窓台と濃色の見付、両側の展示室の片側が開いた状態。
   const near=pad+.46,far=7.05,sill=5.79,ceiling=7.73,deck=4.91
   const point=(u,d,y)=>edge(i,u,y,d)
   const side=(u,d,e,y,t,c,k=0)=>plate([point(u,d,y),point(u,e,y),point(u,e,t),point(u,d,t)],c,k)
   const cap=(a,b,y,c)=>plate([point(a,near,y),point(b,near,y),point(b,far,y),point(a,far,y)],c)
   const gray=0x878784,pale=0xcecec9,leaf=0x83827e
   face(i,-2.41,2.41,deck,sill,near,gray)
   face(i,-2.41,-1.87,sill,7.63,near,pale)
   face(i,1.87,2.41,sill,7.63,near,pale)
   face(i,-2.41,2.41,7.63,ceiling,near,gray)
   face(i,-1.87,1.87,sill,sill+.084,near-.265,metal)
   face(i,-1.87,1.87,sill+.084,7.63,near-.269,0xb5c2c3,0,pane)
   beam(i,-1.87,1.87,sill+.084,near-.265,.016,metal)
   face(i,-2.41,2.41,deck,ceiling,far,0xb6b5af)
   cap(-2.41,2.41,deck,0x7b8082)
   cap(-2.41,2.41,ceiling,0xb3aea0)
   // B6-1 窓上の見込みの設備と二つの小さな点光。
   const underside=(u,v,r,q,y,c)=>plate([point(u,r,y),point(v,r,y),point(v,q,y),point(u,q,y)],c)
   underside(-1.87,1.87,4.496,4.937,7.62,0x494743)
   underside(-.225,.225,4.539,4.907,7.616,0xa6a6a0)
   underside(-.191,.191,4.564,4.876,7.608,0x383a3b)
   for(const x of [-1.22,1.22])disc(point(x,4.638,7.62),point(x,4.638,7.603),.044,0xfff1c9,2)
   for(const u of [-2.4,2.4]){
    const end=u<0?u-2.1:u+1.8
    const a=Math.min(end,u),b=Math.max(end,u)
    // 隣接する暗室の見込みだけ。映像の内容と奥の部屋の輪郭は未確定。
    const top=u<0?deck+4.08:ceiling
    face(i,a,b,deck,top,near,0x191b1e)
    if(u<0){
     // 公式1032の184.18秒、4Kの8934.23秒。出口右横の投影面の端のみ。
     side(u,near,far,ceiling,top,0x15171b)
     face(i,a,-2.63,deck+.034,top-.07,near+.043,0x242122,12)
     side(-2.63,near,near+.043,deck,top-.07,0x333236)
     face(i,a,-2.63,deck,deck+.034,near+.043,0x282629)
    }
    face(i,a,b,deck,top,far,u<0?0x686869:0x1d1a1b)
    side(end,near,far,deck,top,0x131216)
    cap(a,b,deck,0x232124);cap(a,b,top,0x18171a)
    side(u,near,5.08,deck,ceiling,trim)
    side(u,6.92,far,deck,ceiling,trim)
    side(u,5.08,6.92,7.38,ceiling,trim)
    for(const d of [5.067,6.933])rod(point(u,d,deck),point(u,d,7.419),.034,gray)
    rod(point(u,5.07,7.4),point(u,6.93,7.4),.033,metal)
    side(u,5.08,6,deck,7.37,leaf)
    face(i,u,u+.04,deck,7.37,6,gray)
    face(i,u,u+.915,deck,7.37,6.878,leaf)
    side(u+.915,6.878,6.923,deck,7.37,trim)
    for(const y of [5.56,6.19]){
     rod(point(u,5.846,y),point(u-.068,5.846,y),.013,trim)
     rod(point(u+.79,6.88,y),point(u+.79,6.82,y),.013,trim)
    }
    rod(point(u-.068,5.846,5.48),point(u-.068,5.846,6.26),.018,0x202125,0,4)
    rod(point(u+.79,6.82,5.48),point(u+.79,6.82,6.26),.016,metal,0,4)
    for(const y of [5.18,6.19,7.18])rod(point(u,6.876,y-.056),point(u,6.876,y+.056),.022,metal)
    side(u-.004,5.945,5.604,6.529,6.702,leaf,8)
    if(u>0){
     side(u-.005,5.61,5.386,6.117,6.437,0xd6d1c4,10)
     // 斜線のある手の図
     const stroke=(d,y,e,z)=>rod(point(u-.009,d,y),point(u-.009,e,z),.0021,0x50483c,0,4)
     for(let j=0;j<4;j++)stroke(5.517-j*.01,6.29,5.517-j*.01,6.315-j*.002)
     stroke(5.527,6.267,5.527,6.302);stroke(5.527,6.302,5.517,6.302)
     stroke(5.482,6.295,5.482,6.257);stroke(5.482,6.257,5.493,6.247)
     stroke(5.535,6.237,5.464,6.307);stroke(5.535,6.244,5.464,6.314)
    }
   }
  }else if(exit||staff){
   const h=2.68,a=-width40(i),b=-a
   face(i,-w,a,foot,h,pad,wall)
   face(i,b,w,foot,h,pad,wall)
   face(i,-w,w,h,10.18,pad,wall)
   frame(i,a,b,foot,h,pad,pad+.25,0x555653)
   for(const [lo,hi]of [[a,-.012],[.012,b]])face(i,lo,hi,foot,h-.014,pad+.238,door)
   face(i,-.012,.012,foot,h,pad+.25,0x18191c)
   for(const x of [-.075,.075])jamb(i,x,1.11,1.48,pad+.19,.017,0x232526)
   if(exit){
    // 8943.50秒の閉鎖時。左右に見える白い注意マークの輪郭。
    for(const x of [-.179,.179]){
     const line=(a,y,b,t)=>rod(edge(i,x+a,y,pad+.225),edge(i,x+b,t,pad+.225),.005,0xd8d7ca,0,4)
     line(-.042,1.649,.042,1.649)
     line(-.042,1.649,0,1.723)
     line(.042,1.649,0,1.723)
    }
    face(i,-.19,.19,2.78,2.97,4.18,0x167e5b,4)
    face(i,-.098,.098,2.787,2.962,4.174,0xe5eee8,4)
    const mark=(x,y,u,v,r=.009)=>rod(edge(i,x,y,4.158),edge(i,u,v,4.158),r,0x126b4b,4,5)
    mark(-.033,2.926,-.005,2.902,.015)
    mark(-.013,2.91,.019,2.869,.015)
    mark(.018,2.869,.049,2.866);mark(.049,2.866,.055,2.825)
    mark(.017,2.861,-.012,2.818);mark(-.012,2.818,-.046,2.806)
    mark(.012,2.895,-.038,2.893);mark(-.038,2.893,-.06,2.861)
    rod(edge(i,0,2.89,4.18),edge(i,0,2.89,pad),.034,trim)
   }else for(const z of [-.64,0,.64]){
    const a=edge(i,z,3.58,4.53),b=edge(i,z,3.58,4.22)
    rod(a,b,.15,0xacab9e,0,12);disc(a,b,.15,0xabaea5,0,12)
    disc(a,edge(i,z,3.58,4.214),.082,0x21252a,0,12)
   }
  }else face(i,-w,w,foot,10.18,pad,wall)
  for(const h of [4.1,5.35,8.26])beam(i,-w+.09,w-.09,h,4.33,.017,metal)
  const p=edge(i,0,8.61,4.37),t=edge(i,0,8.49,4.27)
  rod(p,t,.092,trim,0,8);disc(p,t,.082,0xffecc2,2)
  // 点群の柵上端1.35m。金属枠と中間の細い縦材。
  const r=rail40,u=r/Math.sqrt(3),post=(x,y)=>edge(i,x,y,r).add(delta)
  rod(post(-u,1.345),post(u,1.345),railPost40,edgeWhite,0,5)
  for(let j=0;j<4;j++){
   const x=u*(j/2-1)
   rod(post(x,foot),post(x,1.345),j===0 ? railPost40 : .009,edgeWhite,0,5)
  }
 }
 // 天窓。外側の軒は既存の折返しに納める。戸先や上階の袖壁を貫かない範囲に絞る。
 const corner=(i,r,h)=>radial(theta+tau*(i-.5)/6,r/c30,h)
 const crown=radial(0,0,10.75),mix=(a,b)=>a.clone().lerp(b,.5)
 for(let i=0;i<6;i++){
  const a=corner(i,4.22,10.32),b=corner(i+1,4.22,10.32),s=mix(a,b),l=mix(a,crown),r=mix(b,crown)
  for(const tri of [[a,s,l],[s,b,r],[l,r,crown],[s,r,l]])pane.plate(tri,0xb5d2de)
  for(const [p,q]of [[a,crown],[s,l],[s,r],[l,r]])rod(p,q,.041,metal,0,5)
  rod(a,b,.078,metal)
  plate([a,b,corner(i+1,4.49,10.15),corner(i,4.49,10.15)],edgeWhite)
  plate([corner(i,4.49,10.15),corner(i+1,4.49,10.15),corner(i+1,4.49,10.29),corner(i,4.49,10.29)],metal)
 }
 // 吊下げ円環。JMAの正面と反対側、BelExpoの下面の孔列から内周約90、灯具18。
 const low=8.54,high=8.89
 for(let i=0;i<90;i++){
  const p=(r,h,j=0)=>radial(theta+(i+j)*tau/90,r,h).add(delta)
  for(const r of [1.08,1.51])plate([p(r,low),p(r,low,1),p(r,high,1),p(r,high)],edgeWhite)
  for(const h of [low,high])plate([p(1.08,h),p(1.51,h),p(1.51,h,1),p(1.08,h,1)],edgeWhite)
  disc(p(1.201,low),p(1.201,low-.005),.021,0x292a2b,0,6)
  if(i%5===0){
   rod(p(1.421,low),p(1.421,low-.02),.055,trim,0,8)
   disc(p(1.421,low),p(1.421,low-.021),.041,0xfff3dc,2)
  }
  if(i%15===0){
   rod(p(1.38,high),radial(theta+(i+7.5)*tau/90,1.38,10.63),.007,metal,0,4)
  }
  flow.plate([p(1.201,foot),p(1.201,foot,1),p(1.201,low-.009,1),p(1.201,low-.009)],0xffffff,i*2)
 }
 rod(radial(theta+tau/4,1.5,8.685).add(delta),radial(theta+tau/4,4.49/c30,8.685),.063,metal,0,9)
 // 昼夜の既設の空・霧を共有。水糸は見かけの間隔が小さくなれば平均化する。
 const material=(program,translucent=false,extra='')=>{
  const m=new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms},vertexColors:true,
   side:T.DoubleSide,transparent:translucent,depthWrite:!translucent,fragmentShader:varying+air+extra+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 view=normalize(cameraPosition-P);
    float dark=max(after,night);
   `+program+'\n}'})
  m.forceSinglePass=true
  return m
 }
 const mat=material(`
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float height=smoothstep(.28,9.94,P.y);
    float facing=max(0.,dot(n,sun));
    vec3 natural=col*col*(.62+.25*height+.36*facing);
    vec3 artificial=col*col*vec3(.264,.253,.232)*(.43+.46*height+.3*max(0.,n.y));
    // JMAの夜景B6-1の水糸の周囲と手すり、B6-2の高窓からの光。
    vec2 r=P.xz+vec2(257.3814,105.541);
    float centre=1.-smoothstep(2.12,2.87,length(r));
    float passage=smoothstep(4.72,5.04,dot(r,vec2(.958,.287))+.13)*smoothstep(4.78,5.05,P.y)*(1.-smoothstep(7.74,8.02,P.y));
    artificial+=col*col*(centre*vec3(.44,.51,.68)*(.35+.65*(1.-height)) + passage*vec3(.43,.37,.28));
    vec3 outRGB=mix(natural,artificial,dark);
    if(U.x>11.5){
     vec3 rgb=mix(edgeLight[1],edgeLight[0],smoothstep(.4,.8,U.y));
     outRGB+=rgb*rgb;
    }else if(U.x>9.5)outRGB*=1.04;
    else if(U.x>7.5){
     vec4 label=texture2D(lettering,vec2((U.x-8.)/.95,U.y));
     if(label.a<.02)discard;
     outRGB=mix(outRGB,vec3(.94,.91,.845)*(.96-.58*dark),min(1.,1.38*label.a));
    }
    else if(U.x>3.5)outRGB+=col*vec3(.17,.52,.39);
    else if(U.x>1.5)outRGB+=col*vec3(1.9,1.76,1.48)*(.55+.6*dark);
    gl_FragColor=vec4(haze(outRGB,P),1.);
 `,false,'uniform sampler2D lettering;uniform vec3 edgeLight[2];\n')
 mat.uniforms.lettering={value:lettering()}
 within(mat,'lettering',mat.uniforms.lettering.value.image)
 const glass=material(`
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    vec3 ray=reflect(-view,n);
    float f=1.-sat(abs(dot(n,view)));
    float b=f*f*f;
    vec3 rgb=mix(col*.12,atmosphere(ray),smoothstep(-.16,.48,ray.y));
    gl_FragColor=vec4(haze(rgb,P),.095+.46*b);
 `,true)
 const water=material(`
    float index=floor(U.x*.5+.20);
    float dx=(U.x-index*2.)/.95;
    float df=max(.001,fwidth(U.x)/.95);
    float edge=min(dx,1.-dx);
    // 画面の1画素より狭い糸は重なり幅を積分。輪の継目も同じ位相。
    float lineWidth=.031+.006*dark;
    float thread=clamp((.5*df+lineWidth-edge)/df,0.,1.)-clamp((.5*df-lineWidth-edge)/df,0.,1.);
    float strand=mod(index+step(.5,dx),90.);
    float phase=fract(strand*.618034)*31.;
    // 糸を伝う方向は会期映像、速度は仮値。背景と水を分けきれず実測できない。
    float drift=P.y+time*.245;
    float glint=pow(max(0.,sin(33.*drift+phase+1.9*sin(8.03*drift+phase))),8.);
    glint*=1.-smoothstep(.027,.102,fwidth(P.y));
    float opacity=mix(thread,lineWidth*2.,smoothstep(.29,.84,df));
    vec3 rgb=mix(vec3(.94,.973,1.),vec3(1.25,1.22,1.36)*(.38+.85*smoothstep(.4,8.,P.y)),dark)+vec3(glint*.58);
    gl_FragColor=vec4(haze(rgb,P),opacity*(.71+.16*glint));
 `,true)
 const body=solid.mesh(mat,'吹抜'),glassPart=pane.mesh(glass,'天窓と窓'),threads=flow.mesh(water,'円環落水')
 // 公式360度 183.51685〜187.52085秒。上下二領域の平均色。映像と文字は複製しない。
 const samples=[[95.8,50.1,62.1,132.0,93.9,124.8],
  [95.6,48.5,59.5,133.5,92.8,122.1],
  [95.2,45.2,56.0,134.3,92.0,119.4],
  [93.3,42.2,53.2,133.8,90.5,117.9],
  [88.5,39.4,50.5,133.3,88.5,116.3],
  [83.9,37.3,48.1,133.2,87.2,114.3],
  [77.6,36.5,45.7,133.8,85.5,110.6],
  [69.8,34.8,42.6,131.5,81.8,104.2],
  [64.9,33.1,41.0,129.3,78.8,97.1],
  [61.9,32.0,39.1,128.0,77.1,90.6],
  [60.9,30.6,37.7,127.8,75.7,86.6],
  [60.2,29.6,35.6,129.8,73.9,85.2],
  [59.3,29.2,33.5,129.7,72.3,84.8]]
 const levels=[V(0,0,0),V(0,0,0)]
 mat.uniforms.edgeLight={value:levels}
 let phase,last
 body.onBeforeRender=(renderer,scene,camera)=>{
  const now=light.uniforms.time.value
  if(phase==null||now<phase)phase=now
  const f=Math.min(samples.length-1,(now-phase)/.333667)
  if(last===f)return
  last=f
  const i=Math.min(samples.length-2,Math.floor(f))
  for(let j=0;j<6;j++){
   const lo=samples[i][j],hi=samples[i+1][j]
   levels[j<3?0:1].setComponent(j%3,(lo+(hi-lo)*(f-i))/255)
  }
  mat.uniformsNeedUpdate=true
 }
 commit()
 meshes.push(body,glassPart,threads)
 meshes.push(belgiumLeaves(light))
}

// S08下階の周回路。壁と手すりは芯が異なる。戸の奥行きも判定し、上階には適用しない。
const wall40=4.49,rail40=2.103,railPost40=.022
const width40=i=>i===3 ? .96 : i===5 ? 1.03 : 0
export function belgiumBarrier(x,z){
  if(x< -263||x> -251.8||z< -111.4||z> -100.2)return false
  const dx=x-O.x,dz=z-O.z,wx=x-well.x,wz=z-well.z
  const clearance=.24,reach=clearance+railPost40,half=wall40/Math.sqrt(3)
  let inside=true
  for(let i=0;i<6;i++){
    const n=N[i]
    if(wx*n.x+wz*n.z>rail40+reach)inside=false
    const d=dx*n.x+dz*n.z-wall40
    if(d< -clearance||d>.25+clearance)continue
    const u=Math.abs(dz*n.x-dx*n.z)
    if(u>half+clearance)continue
    // 4面の下端の壁とガラスは48mmずれる。窓枠の中心柱の太さも含める。
    if(i===4){
      const s=dz*n.x-dx*n.z
      if((d-.048)**2+Math.max(0,-2.225-s,s-2.13)**2<=clearance*clearance)return true
      if((d-.046)**2+(s+.04)**2<=(clearance+.031)**2)return true
    }
    const door=width40(i)
    // 扉3と5は閉鎖時。袖壁と見込みの端でも移動の一歩が通り抜けないようにする。
    if(door){
      const r=Math.max(0,-d,d-.25)
      if((u-door)**2+r*r<=clearance*clearance)return true
      if(u<door){if(Math.abs(d-.238)<=clearance+.048)return true;continue}
    }
    if(d*d+Math.max(0,u-half)**2<=clearance*clearance)return true
  }
  return inside
}
