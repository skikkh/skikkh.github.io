// C21 館内の面・版面・回転体を一つの形状へまとめる道具。座標は hall-c21-plan.js の u,w と床からの高さ。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {atlas,paint} from './hall-c21-art.js'
import {world} from './hall-c21-plan.js'

// 版面の切出し。uの整数部で画像を選ぶ（0:版面A、2:版面B、負:無地）。
export function plate(key,[a,b,c,d]=[0,0,1,1]){
  const name=key in atlas.A?'A':'B',[x,y,w,h]=atlas[name][key],o=name==='B'?2:0
  return (s,t)=>[o+(x+1+(w-2)*(a+(c-a)*s))/2048,1-(y+1+(h-2)*(1-(b+(d-b)*t)))/2048]
}
export const measure=path=>{const l=[0];for(let i=1;i<path.length;i++)l.push(l[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));return l}
// 折れ線の一部を、見る側（左から右へ進む向きの右手前）へ off だけ離して取り出す。
export function slice(path,from,to,off=0){
  const l=measure(path),end=l.at(-1),at=s=>{let i=1;while(i<l.length-1&&s>l[i])i++;const t=(s-l[i-1])/(l[i]-l[i-1]||1);return [path[i-1][0]+(path[i][0]-path[i-1][0])*t,path[i-1][1]+(path[i][1]-path[i-1][1])*t]}
  const s=[from,...l.filter(v=>v>from+.001&&v<to-.001),to]
  return s.map(v=>{const p=at(v),a=at(Math.max(0,v-.06)),b=at(Math.min(end,v+.06)),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]+off*(b[1]-a[1])/d,p[1]-off*(b[0]-a[0])/d]})
}

export function kit(baseY,lamps){
  const pos=[],color=[],uv=[],index=[]
  // 灯は頂点へ焼き込む。壁は床から約2.2mが明るく、天井裏は暗い。lamps は床と什器を照らす下向きの灯。
  function shade(k,u,y,w,n){
    const up=Math.abs(n[1]),shop=w>10.95&&u<20.33
    let v=.6+.3*(1-up)*Math.exp(-(((y-2.25)/1.25)**2))+(shop?.1:0)
    if(up>.5)for(const [a,b,h,s] of lamps)if(y<h){const d=(u-a)**2+(w-b)**2;v+=s*Math.exp(-d/1.5)}
    if(y>5.95)v*=.62;else if(shop&&y>3.3&&w>11)v*=.45
    if(w<3.6&&y<3.1)for(const c of [17.02,19.72])v+=.22*Math.exp(-((u-c)**2)/1.3)*Math.max(0,1-(w-2)/1.6)
    return k.map(a=>Math.min(1.12,a*v*1.1))
  }
  function face(k,points,{map,glow,tone}={}){
    const [a,b,c]=points,e=b.map((v,i)=>v-a[i]),f=c.map((v,i)=>v-a[i])
    const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
    if(l<1e-10)return
    const j=pos.length/3
    points.forEach(([u,y,w],i)=>{
      const [x,z]=world(u,w)
      pos.push(x,y+baseY,z);color.push(...(glow?k.map(v=>v*glow):shade(tone?k.map(v=>v*tone[i]):k,u,y,w,n.map(v=>v/l))));uv.push(...(map?map[i]:[-1,0]))
    })
    for(let i=2;i<points.length;i++)index.push(j,j+i-1,j+i)
  }
  function wall(k,path,low,high,{rows=Math.max(1,Math.ceil((high-low)/.55)),map,glow}={}){
    const l=measure(path),end=l.at(-1)
    for(let i=1;i<path.length;i++)for(let j=0;j<rows;j++){
      const p=j/rows,q=(j+1)/rows,a=low+(high-low)*p,b=low+(high-low)*q,[u,w]=path[i-1],[x,z]=path[i],s=l[i-1]/end,t=l[i]/end
      face(k,[[u,a,w],[x,a,z],[x,b,z],[u,b,w]],{glow,map:map&&[map(s,p),map(t,p),map(t,q),map(s,q)]})
    }
  }
  // 壁に貼る版面。path は見る側から左→右。
  const print=(key,path,from,to,low,high,{off=.012,tint=[1,1,1],glow,crop,rows}={})=>wall(tint,slice(path,from,to,off),low,high,{map:plate(key,crop),glow,rows})
  // 浮き文字。抜き型の版面を重ね、奥の層を暗くして側面の厚みに見せる。
  function relief(key,path,from,to,low,high,{depth=.05,layers=6,off=.03,front=[1,1,1],side=[.5,.52,.55],crop}={}){
    for(let i=0;i<layers;i++)print(key,path,from,to,low,high,{off:off+depth*i/(layers-1),tint:i===layers-1?front:side,crop,rows:1})
  }
  const cap=(k,poly,y,opt)=>{for(const t of T.ShapeUtils.triangulateShape(poly.map(([u,w])=>new T.Vector2(u,w)),[]))face(k,t.map(i=>[poly[i][0],y,poly[i][1]]),opt)}
  const bridge=(k,a,b,y,{map}={})=>{for(let i=1;i<Math.min(a.length,b.length);i++){const s=(i-1)/(a.length-1),t=i/(a.length-1);face(k,[[a[i-1][0],y,a[i-1][1]],[a[i][0],y,a[i][1]],[b[i][0],y,b[i][1]],[b[i-1][0],y,b[i-1][1]]],{map:map&&[map(s,1),map(t,1),map(t,0),map(s,0)]})}}
  function box(k,u,w,y,a,h,d,turn=0,{map,top=k}={}){
    const c=Math.cos(turn),s=Math.sin(turn),q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+c*i*a/2-s*j*d/2,w+s*i*a/2+c*j*d/2])
    for(let i=0;i<4;i++)wall(k,[q[i],q[(i+1)%4]],y,y+h,{map})
    face(top,q.map(([p,r])=>[p,y+h,r]),{map:map&&[map(0,0),map(1,0),map(1,1),map(0,1)]});face(k,q.map(([p,r])=>[p,y,r]))
  }
  // 輪切りの半径と高さから回転体を作る。k は色または段ごとの色の関数。
  function lathe(k,u,w,y,profile,{n=14,map,tilt=0}={}){
    const at=(r,h,t)=>[u+r*Math.cos(t)+tilt*h,y+h,w+r*Math.sin(t)]
    for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
      const [r,h]=profile[j-1],[q,g]=profile[j],a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,c=typeof k==='function'?k(j-1,i):k
      const m=map&&[map(i/n,h/profile.at(-1)[1]),map((i+1)/n,h/profile.at(-1)[1]),map((i+1)/n,g/profile.at(-1)[1]),map(i/n,g/profile.at(-1)[1])]
      if(q<1e-4)face(c,[at(r,h,a),at(r,h,b),at(0,g,a)],{map:m&&[m[0],m[1],m[2]]})
      else if(r<1e-4)face(c,[at(0,h,a),at(q,g,b),at(q,g,a)],{map:m&&[m[0],m[2],m[3]]})
      else face(c,[at(r,h,a),at(r,h,b),at(q,g,b),at(q,g,a)],{map:m})
    }
  }
  // 二点を結ぶ丸棒。吊り材、配管、手すりに使う。
  function rod(k,[a,y,c],[p,q,r],radius,n=6){
    const d=[p-a,q-y,r-c],l=Math.hypot(...d),t=d.map(v=>v/l),s=Math.abs(t[1])>.9?[1,0,0]:[0,1,0]
    const x=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],m=Math.hypot(...x),e=x.map(v=>v/m),f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]]
    const at=(o,g)=>o.map((v,i)=>v+radius*(Math.cos(g)*e[i]+Math.sin(g)*f[i]))
    for(let i=0;i<n;i++){const g=i*2*Math.PI/n,h=(i+1)*2*Math.PI/n;face(typeof k==='function'?k(i/n):k,[at([a,y,c],g),at([a,y,c],h),at([p,q,r],h),at([p,q,r],g)])}
  }
  function mesh(material,name,group){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name=name;m.userData.group=group
    return m
  }
  return {face,wall,print,relief,cap,bridge,box,lathe,rod,mesh}
}

// 版面は館へ近づいて取付くときだけ描く。画像ファイルの取得はない。
export function sheets(mobile){
  return Object.fromEntries([['A',mobile?2048:3072],['B',mobile?1024:2048]].map(([name,size])=>{
    const cv=document.createElement('canvas');cv.width=cv.height=size
    const c=pen(cv.getContext('2d'),letters);c.scale(size/2048,size/2048);paint(name,c)
    const t=new T.CanvasTexture(cv);t.anisotropy=4
    return ['plate'+name,t]
  }))
}
export const finish=(light,maps)=>new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  uniforms:{...light.uniforms,plateA:{value:maps.plateA},plateB:{value:maps.plateB}},
  fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D plateA,plateB;
  void main(){
    if(P.y<captureFloor)discard;
    vec4 a=texture2D(plateA,U),b=texture2D(plateB,U-vec2(2.,0.));
    vec4 ink=U.x<-.5?vec4(1.):U.x>1.5?b:a;
    if(ink.a<.5)discard;
    vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
    vec3 tint=col*ink.rgb/ink.a*(.93+.07*abs(dot(n,eye)));
    gl_FragColor=vec4(haze(tint,P),1.);
  }`})
