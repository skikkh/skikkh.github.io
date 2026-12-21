// E08 協会団体向け資料 p.30 の長軸を u、待機列側を v とする。平面と高さの推定は調査/接続.md。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {attachDetail,releaseChildren} from './detail-assets.js'

const X=369.945,Z=-31.466,S=.431,C=Math.sqrt(1-S*S),F=.074,H=4.574,pi=Math.PI
const world=(u,y,v)=>[X+S*u-C*v,y,Z+C*u+S*v]
const local=(x,z)=>[S*(x-X)+C*(z-Z),-C*(x-X)+S*(z-Z)]
const garden=(x,y,z)=>{const [u,v]=local(x,z);return [u,y,v]}
const rise=[17.22,18.88,-3.1,6.5],down=[-13.33,-10.87,3.65,11.55]
// 往路の壁芯。受け取り通路から待機室の広がり、前方のプレショーへ。
const arrival=[[3.83,18.6],[6.88,18.6],[6.88,13.1],[7.81,12.1],[7.81,2.3],[10.82,2.3],[10.82,5.4],[8.04,5.4],[8.04,13.9],[12,12.96],[15.68,11.43],[19.44,8.2],[19.44,6.5],[18.88,6.5],[17.22,6.5],[17.22,5.4],[14.25,5.4],[14.25,-1.54],[5.26,-1.54],[5.26,11.68],[3.83,13.06]]
const returning=[[-13.33,3.65],[-10.87,3.65],[-10.87,1.13],[-9.2,1.13],[-9.2,5.1],[-5.84,5.1],[-5.84,12.55],[-9.98,12.55],[-9.98,14.77],[-5.88,15.42],[-.06,15.42],[-.06,18.6],[3.04,18.6],[3.04,12.06],[4.7,12.06],[4.7,7.14],[-3.53,7.14],[-3.53,-2.37],[-13.33,-2.37]]
const gallery=[[18.88,-3.1],[17.22,-3.1],[17.22,6.51],[15.25,8.2],[12.55,9.8],[8.4,11.86],[4,12.75],[-3.22,13.18],[-3.22,9.8],[-7.94,9.8],[-7.94,1.81],[-7.94,-1.81],[-7.94,-9.64],[-3.3,-9.64],[-3.3,-13.17],[4.15,-12.32],[9.8,-10.65],[14.62,-8.3],[17.58,-6.35],[18.88,-4.85]]
const luminous=[[-7.94,-1.81],[-7.94,1.81],[-7.94,12.76],[-10.87,12.76],[-11.17,12.76],[-12.97,12.76],[-13.33,12.76],[-15.73,11.39],[-19.39,8.68],[-22.42,4.5],[-22.42,-4.44],[-19.41,-8.32],[-15.3,-11.1],[-8,-13.28]]
const portals=[ [0,13],[0,11],[0,10],[0] ]
const rooms=[arrival,returning,gallery,luminous]
const columns=[[351.166,7.763],[356.04,7.238],[359.35,6.84],[362.63,6.7],[351.07,4.02],[350.98,.08],[350.79,-4.07],[350.665,-9.04],[350.42,-14],[350.26,-20.22]]
for(let i=0;i<4;i++)columns.push([354.91+.35*i,[-9.04,-4.07,.08,4.02][i]])
const pillars=columns.map(q=>local(...q)),braces=[-.57,3.15,7.13]
const displays=[[5.57,-8.46,2.74],[5.98,9.08,2.08],[11.67,6.56,2.05],[13.61,-2.08,1.94]]
const fences=[]
const apron=[[350.24,-13.13],[356.36,-13.78],[359.21,-12.2],[365.08,-8.52],[362.96,6.74],[351.2,7.68]].map(q=>local(...q))
const distance=(x,z,[a,b],[c,d])=>{
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function inRoom(x,z,poly){
 let inside=false
 for(let j=0,i=poly.length-1;j<poly.length;i=j++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
function stair(u,v,[left,right,start,end],ascend){
 if(u<left||u>right||v<start||v>end)return
 if(u<left+.23||u>right-.23)return false
 return F+(H-F)*(ascend?end-v:v-start)/(end-start)
}
function level(u,v,y){
 const upper=y>(F+H)/2+1.67
 const slope=stair(u,v,rise,true)??stair(u,v,down,false)
 if(slope!==undefined)return slope
 if(!upper){
  if(pillars.some(([a,b])=>(a-u)**2+(b-v)**2<.107))return false
  if(signs.some(([x,z,m,n])=>{
   const [a,b]=local(x,z),r=S*m+C*n,t=-C*m+S*n
   return distance(u,v,[a-1.3*r,b-1.3*t],[a+1.27*r,b+1.27*t])<.137
  }))return false
  if(v>=16.5&&v<=21.9&&u>-.35&&u<9.92){
   if(v<18.95&&!(u>.16&&u<2.82||u>4.05&&u<6.66))return false
   if(braces.some(a=>distance(u,v,[a,19.51],[a+.77,18.965])<.22))return false
   return F*Math.min(1,(21.9-v)/3.2)
  }
  if(fences.some(([a,b])=>distance(u,v,a,b)<.063))return false
  if(inRoom(u,v,apron)&&v>16.95&&u>10.1)return 0
  if(v>18.78&&u>-.54&&u<11.13||v>17.44&&u>9.64&&u<12.27)return 0
  if(u> -1.2&&u<11.75&&v>16.5)return false
 }
 for(let i=upper?2:0;i<(upper?4:2);i++){
  const a=rooms[i]
  if(!inRoom(u,v,a))continue
  for(let j=0;j<a.length;j++)if(!portals[i].includes(j)&&distance(u,v,a[j],a[(j+1)%a.length])<.056)return false
  if(i===0&&u<8&&v>5.44&&v<11.6&&(u<5.9||u>7.46))return false
  if(i===0&&v>6.72&&v<12.18&&u>9.6&&u<14.4&&Math.abs((u-9)%2-1)<.35&&Math.abs(v-9.07)<.6)return false
  if(i===1){
   if(u> -5.15&&v<4.48||u> -8.96&&u< -6.4&&v>3.97&&v<5.6)return false
   if(v>11.97&&v<13.33&&u<-.25||v>13.8&&u< -1.3||v<8.14&&u> -3.52||u>3.74)return false
   if((u+.15)**2+(v-10.28)**2<1.23||u< -4.06&&v>8.24&&v<11.8)return false
  }
  if(i===2){
   if(u>.02&&u<8.44&&v< -10.73)return false
   if(displays.some(([x,z,r])=>(u-x)**2+(v-z)**2<(r+.38)**2))return false
   if(u>1.33&&u<4.58&&Math.abs(v)<5.24||u>5.9&&u<7.9&&v>2.34&&v<4.32)return false
   if(u>14.21&&v>-.17&&v<5.3||u> -7.55&&u< -3.5&&Math.abs(v)>6.2)return false
  }
  if(i===3&&u> -13.58&&u< -10.62&&v>=3.42&&v<11.55)return false
  return upper?H:F
 }
 if(u*u/26**2+v*v/18.8**2<1)return false
}
export function electricityFloor(x,z,y){
 if(x<347||x>391||z< -57||z>9)return
 if(z>=-6.1&&z<8.64&&x>371.5&&x<southWall(z)+.42)return false
 const [u,v]=local(x,z)
 return level(u,v,y)
}

const silver=[.375,.427,.483],steel=[.121,.142,.16],white=[.74,.755,.752],coal=[.009,.012,.021],dark=[.021,.024,.035],lit=[1.97,2.03,2.1],gold=[.94,.738,.091]
const palette=[[.088,1.26,.92],[1.61,.182,.314],[.308,.432,1.82],[1.56,1.11,.294],[1.14,.256,1.24]]
const mul=(rgb,t)=>rgb.map(c=>c*t)
// 同じ頂点形式で配光・刷り面・LEDの束をまとめる。写真や外部画像は配信しない。
function batch(parent,light,name,print){
 const pos=[],col=[],tex=[],idx=[]
 function face(c,v,uv){
  const n=pos.length/3
  v.forEach((p,i)=>{
   pos.push(...world(...p));col.push(...c);tex.push(...(uv?.[i]||[-1,0]))
   if(i>1)idx.push(n,n+i-1,n+i)
  })
 }
 function floor(c,poly,y){
  const ids=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tri of ids)face(c,tri.map(i=>[poly[i][0],y,poly[i][1]]))
 }
 function wall(c,[a,b],[x,z],y,h,rect){
  let uv
  if(rect){
   const [l,d,r,t]=rect
   uv=[[l,d],[r,d],[r,t],[l,t]]
  }
  face(c,[[a,y,b],[x,y,z],[x,h,z],[a,h,b]],uv)
 }
 function box(c,x,y,z,w,h,d){
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
  wall(c,[a,r],[b,r],y,y+h);wall(c,[b,l],[a,l],y,y+h)
  wall(c,[a,l],[a,r],y,y+h);wall(c,[b,r],[b,l],y,y+h)
  for(const top of [y,y+h])face(c,[[a,top,l],[a,top,r],[b,top,r],[b,top,l]])
 }
 function rod(c,a,b,r,r2=r,n=8){
  const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const q=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const f=new T.Vector3().crossVectors(d,q)
  function disk(point,size){
   return Array.from({length:n},(_,i)=>{
    const t=i*2*pi/n
    return [0,1,2].map(j=>point[j]+size*(Math.cos(t)*q.getComponent(j)+Math.sin(t)*f.getComponent(j)))
   })
  }
  const l=disk(a,r),h=disk(b,r2)
  for(let i=0;i<n;i++){const j=(i+1)%n;face(c,[l[i],l[j],h[j],h[i]])}
  face(c,l);face(c,h)
 }
 const tube=(c,u,y,v,r,h,r2=r,n=16)=>rod(c,[u,y,v],[u,y+h,v],r,r2,n)
 function orb(c,u,y,v,r,h=r,n=10){
  let ring
  const steps=n>=10?8:6,egg=Math.max(...c)>=1
  for(let i=0;i<=steps;i++){
   const a=(i/steps-.5)*pi,rad=r*Math.cos(a)*(1-.124*Math.sin(a))
   const top=Array.from({length:n},(_,j)=>[u+rad*Math.cos(j*2*pi/n),y+h*Math.sin(a),v+rad*Math.sin(j*2*pi/n)])
   if(i)for(let j=0;j<n;j++){
    const k=(j+1)%n
    const color=egg?c:mul(c,.53+.65*i/steps)
    const t=(i-1)/steps,b=i/steps
    face(color,[ring[j],ring[k],top[k],top[j]],egg?[[-4,t],[-4,t],[-4,b],[-4,b]]:null)
   }
   ring=top
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [key,buffer,size] of [['position',pos,3],['color',col,3],['uv',tex,2]])g.setAttribute(key,new T.Float32BufferAttribute(buffer,size))
  g.setIndex(idx);g.computeBoundingSphere()
  const mat=new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms,ePrint:{value:print},eExterior:{value:name==='前庭と芝生'?1:0}},side:T.DoubleSide,vertexColors:true,
   fragmentShader:varying+air+`
    uniform sampler2D ePrint,grass;
    uniform float captureFloor,eExterior;
    void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 eye=normalize(cameraPosition-P);
     vec2 q=P.xz-vec2(369.945,-31.466);
     vec2 local=vec2(dot(q,vec2(.431,.90235)),dot(q,vec2(-.90235,.431)));
     float exterior=eExterior;
     float lightDir=.56+.18*n.y+.105*n.x+.08*n.z;
     float sheen=pow(max(.0,dot(eye,reflect(normalize(vec3(.35,-1.,-.07)),n))),18.);
     vec3 c=col;
     if(U.x>=0.)c*=texture2D(ePrint,U).rgb;
     if(eExterior>.5&&P.y<.099&&col.g>1.1*col.r&&col.g>1.62*col.b){
       vec3 turf=texture2D(grass,P.xz*.49).rgb;
       float rim=smoothstep(.985,1.078,length(local/vec2(26.33,19.05)));
       vec2 signDelta=P.x>370.?P.xz-vec2(386.93,-54.92):P.xz-vec2(348.97,-28.83);
       vec2 along=normalize(P.x>370.?vec2(-.57,-.822):vec2(-.52,.854));
       vec2 normal=vec2(-along.y,along.x);
       float axis=dot(sun.xz,normal);
       float reach=-dot(signDelta,normal)/(axis<0.?min(axis,-.05):max(axis,.05));
       float shade=1.-smoothstep(.8,1.23,max(abs(dot(signDelta+sun.xz*reach,along)),abs(1.-reach*sun.y)));
       float pile=texture2D(grass,P.xz*3.27).g;
       c=col*(.68+.68*turf.g+.24*pile)*(.63+.37*rim);
       lightDir=mix((.84+.23*sun.y)*(1.-.55*shade),.098+.18*(1.-rim),max(after,night));
     }else if(eExterior>.5&&U.x>.315&&U.x<.64&&U.y<.415&&U.y>.062&&P.y<2.21){
       float ink=smoothstep(.605,.822,c.r);
       float substrate=smoothstep(.325,.516,c.r)*(1.-ink);
       float brushed=.82+.18*cos(32.*U.x+U.y*3.);
       vec3 panel=mix(c*.74*brushed,vec3(.504,.53,.56),substrate);
       c=mix(panel,vec3(.098,.112,.158)*substrate+c*(.024+1.87*ink),max(after,night));
       lightDir=P.x>370.?.87:.72;
     }else if(U.x< -3.5){
       float rim=pow(1.-abs(dot(eye,n)),3.);
       c=c*(1.06-.68*U.y+.041*rim+.083*sheen);
       c+=vec3(.152,.16,.156)*(1.-smoothstep(.24,.62,U.y));
       lightDir=.94;
     }else if(U.x< -1.5){
       float d=length(local-vec2(-15.3,0.));
       float wave=.5+.5*cos(3.23*d-1.08*P.y+local.x*.53);
       float led=.78+.22*smoothstep(.13,.23,fract(P.y*6.));
       c=mix(c,vec3(.88,.945,1.),.78*wave*wave)*led*(.092+wave*wave*1.69);
       lightDir=1.;
     }else if(max(max(c.r,c.g),c.b)>1.18){
       lightDir=.88+.2*abs(n.y);
     }else{
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       float zone=1.;
       if(eExterior>.5){
        float floorShadow=smoothstep(349.,353.,P.x)*(1.-smoothstep(7.5,8.3,P.z))*smoothstep(-22.,-9.,P.z)*(1.-smoothstep(361.,364.8,P.x));
        zone=1.27-.38*floorShadow+.11*n.y;
       }else if(P.y>=4.55&&local.x> -7.95&&local.y<15.){
        zone=1.18+.158*cos(1.72*local.x)*cos(1.67*local.y);
        lightDir=.76+lightDir*.49;
        if(abs(n.y)>.94&&P.y<4.62){
         zone*=.96+.064*cos(local.x*.67+local.y*.3);
         c+=.095*vec3(.91,.97,1.04)*pow(abs(dot(n,eye)),.72);
        }
       }else if(P.y<4.55&&local.x<4.85&&local.y>4.6&&local.y<17.9){
        zone=1.16+.109*cos(3.49*local.x)*cos(3.49*local.y);
        lightDir=.757+.41*lightDir;
       }else if(P.y<4.55&&local.x>3.6&&local.y<16.)zone=.91+.17*cos(3.7*local.y);
       else if(P.y<4.55&&local.x< -3.3&&local.y<4.6){
        zone=1.06+.24*exp(-abs(local.x+4.1));
        lightDir=.557+.64*lightDir;
       }else if(P.y>=4.55&&local.x< -7.95&&local.y<13.){
        vec2 d=local+vec2(15.34,0.);
        float falloff=1.-smoothstep(2.6,8.,length(d*vec2(1.,.78)));
        vec2 uv=(d-eye.xz*2.8/max(.47,eye.y))/.387;
        float gleam=pow(abs(cos(uv.x*3.1416)),23.)*pow(abs(cos(uv.y*3.1416)),3.);
        c+=vec3(.046,.172,.266)*falloff*(.33+.78*gleam*max(n.y,0.));
       }
       c*=zone*(.975+.05*grain);
       lightDir+=sheen*.24;
       if(exterior>.5)lightDir*=mix(1.06+.32*sat(dot(n,sun)),.21+.49*smoothstep(16.,19.,local.y),max(after,night));
     }
     gl_FragColor=vec4(haze(c*lightDir,P),1.);
    }`})
  const mesh=new T.Mesh(g,mat);mesh.name='E08 '+name;mesh.userData.group=46;attachDetail(parent,mesh)
  return mesh
 }
 return {face,floor,wall,box,tube,rod,orb,finish,get length(){return idx.length}}
}

function artwork(){
 const c=document.createElement('canvas')
 c.width=c.height=1536
 const a=c.getContext('2d',{alpha:false}),rect={}
 function tile(key,x,y,w,h,bg,draw){
  a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip()
  a.fillStyle=bg;a.fillRect(0,0,w,h)
  const text=(s,x,y,size,color='#36373d',weight=400)=>{
   a.font=weight+' '+size+'px "Hiragino Sans",sans-serif';a.fillStyle=color;a.fillText(s,x,y)
  }
  draw(text,w,h);a.restore()
  rect[key]=[(x+1)/1536,1-(y+h-1)/1536,(x+w-1)/1536,1-(y+1)/1536]
 }
 tile('技術',0,0,1024,512,'#f5f4f0',(text,w,h)=>{
  const parts=[[0,0,338,184,'宇宙太陽光発電'],[0,184,338,173,'ペロブスカイト','太陽電池'],[0,357,338,155,'マイクロ水力発電'],[338,0,330,350,'風力発電'],[338,350,330,162,'マグマ発電']]
  for(const [x,y,w,h,title,s] of parts){
   a.strokeStyle='#939595';a.lineWidth=1;a.strokeRect(x,y,w,h)
   text(title,x+14,y+46,22,'#313235',700);if(s)text(s,x+14,y+76,23)
   if(title==='宇宙太陽光発電')text('太陽のエネルギーを直接キャッチだ！',x+14,y+19,10)
   if(title==='風力発電')text('陸で、海で、回せ！回せ！',x+14,y+19,10)
   if(title==='ペロブスカイト')text('日本発！ 印刷できる太陽電池！',x+14,y+19,10)
   if(title==='マイクロ水力発電')text('小さな流れが発電所に!?',x+14,y+19,10)
   for(let j=0;j<7;j++)for(let k=0;k<37;k++){
    a.fillStyle='#787878';a.fillRect(x+13+4*k,y+(s?90:62)+j*7,k%5===0?1:3,2.7)
   }
   a.save();a.translate(x+w-83,y+h*.56)
   if(title==='風力発電'){
    a.fillStyle='#b6cbd8';a.fillRect(-68,85,129,66)
    a.fillStyle='#e2a246';a.fillRect(-43,105,84,9)
    for(let j=-1;j<2;j++)a.fillRect(j*39-4,81-11*j,10,28+11*j)
    a.strokeStyle='#666';a.lineWidth=4;a.beginPath();a.moveTo(0,-73);a.lineTo(0,103);a.stroke();a.translate(0,-73)
    for(let i=0;i<3;i++){a.rotate(2*pi/3);a.beginPath();a.ellipse(0,-42,6,42,.16,0,2*pi);a.stroke()}
   }else if(title==='マグマ発電'){
    for(let j=0;j<6;j++){
     a.fillStyle=['#5c5854','#8f8276','#d7431c'][j%3];a.beginPath();a.moveTo(0,-31);a.lineTo(-112+18*j,67);a.lineTo(72-12*j,67);a.fill()
    }
   }else if(title==='マイクロ水力発電'){
    a.transform(1,-.43,.47,.87,0,0)
    a.fillStyle='#aeb8b2';a.fillRect(-88,-37,120,12)
    a.fillStyle='#656c72';a.fillRect(-88,-25,120,3)
    for(const x of [-79,-22]){
     a.fillStyle='#a1a29c';a.fillRect(x,15,46,32)
     a.fillStyle='#dbdfe2';a.fillRect(x+5,19,36,20)
     a.fillStyle='#696f71';a.fillRect(x+23,15,3,17)
    }
   }else{
    if(title==='宇宙太陽光発電'){
     a.fillStyle='#a3c4d6';a.beginPath();a.arc(-66,-36,37,0,pi*2);a.fill()
     a.fillStyle='#efd653';a.beginPath();a.moveTo(-55,-31);a.lineTo(-24,22);a.lineTo(-12,-42);a.fill()
    }
    a.transform(.83,-.16,-.14,.84,0,0);a.fillStyle='#818b9e';a.fillRect(-50,-30,96,61)
    for(let i=0;i<7;i++)a.fillStyle='#cad5df',a.fillRect(-50+i*15,-30,1,60)
   }
   a.restore()
  }
  text('キミのタマゴを光らせていたのは、',688,45,17);text('エネルギーの可能性',688,73,22)
  a.beginPath();a.ellipse(844,204,155,95,0,0,2*pi);a.stroke()
  text('タマゴの',719,186,31,'#111',700);text('なかみを大公開！',719,225,29,'#111',700)
  text("Showing you what’s inside your Egg!",719,248,13)
  a.beginPath();a.moveTo(762,285);a.lineTo(795,389);a.lineTo(788,292);a.stroke()
  for(let i=0;i<6;i++)for(let j=0;j<36;j++){
   a.fillStyle='#858684';a.fillRect(827+j*4,313+i*7,2.7,2.3)
  }
  for(let k=0;k<2;k++){
   a.fillStyle=k?'#aaa':'#80878a';a.beginPath();a.ellipse(766+k*138,420,48,62,k?.12:.9,0,pi*2);a.fill()
  }
 })
 tile('出口',1024,0,512,512,'#eeeee9',(text,w,h)=>{
  text('人工光合成・CO₂資源化',15,53,16,'#272725',700)
  text('水素細菌',15,207,19,'#272725',700)
  text('波力発電',15,367,18,'#272725',700)
  for(let j=0;j<3;j++){
   const y=12+j*159
   a.strokeStyle='#b2b3b2';a.lineWidth=1;a.strokeRect(0,y,327,157)
   for(let i=0;i<10;i++)for(let k=0;k<35;k++){
    a.fillStyle='#90928a';a.fillRect(16+k*4,y+54+i*6,k%4?3:2,2.7)
   }
   for(let i=0;i<14;i++){
    const x=238+(i%3-1)*41+(i%2)*8
    a.fillStyle=['#84b7c0','#afb266','#ebc751','#838c94'][i%4]
    a.beginPath();a.ellipse(x,y+21+24*Math.floor(i/3),j===1?13:8,6,i*.68,0,pi*2);a.fill()
   }
  }
  for(let k=0;k<5;k++){
   const x=421+11*(k-2),h=435-35*(k%3),s=k%2?1:-1
   a.strokeStyle='#58593c';a.lineWidth=3
   a.beginPath();a.moveTo(x,508);a.quadraticCurveTo(x+s*22,228,x+s*18,508-h);a.stroke()
   a.fillStyle='#938151'
   a.beginPath();a.ellipse(x+s*18,499-h,4,33,s*.36,0,pi*2);a.fill()
   for(let i=0;i<8;i++){
    const px=x+s*(17-i),py=165+39*i,t=i%2?1:-1
    a.fillStyle=i%2?'#484b32':'#686d47';a.beginPath();a.moveTo(px,py)
    a.quadraticCurveTo(px+t*32,py-109,px+t*49,py+2)
    a.quadraticCurveTo(px+t*38,py-60,px,py);a.fill()
   }
  }
 })
 tile('街',0,512,768,384,'#8cafd5',(text,w,h)=>{
  for(let j=0;j<22;j++){
   const x=j*37,h=66+(j*67%155)
   a.fillStyle=['#bed2e4','#e4d6c3','#acaab4'][j%3];a.fillRect(x,316-h,37,h)
   for(let r=0;r<h-10;r+=17)for(let k=0;k<3;k++){
    a.fillStyle=(r+k+j)%7<3?'#ffe4a1':'#708fbc';a.fillRect(x+3+k*11,320-h+r,6,9)
   }
  }
  a.fillStyle='#dfdfdf';a.fillRect(0,308,w,76)
  for(let i=0;i<5;i++)a.fillStyle='#f6f6f6',a.fillRect(0,315+i*14,w,5)
  a.fillStyle='#45475f';a.beginPath();a.ellipse(376,154,74,92,0,0,pi*2);a.fill()
  a.strokeStyle='#db6d6e';a.lineWidth=7;a.stroke()
 })
 tile('返却',768,512,512,384,'#fff',(text,w,h)=>{
  const grd=a.createLinearGradient(0,0,344,458)
  for(const [k,b] of [[0,'#c0f2ef'],[.4,'#d4b2e5'],[.83,'#ffe0aa'],[1,'#aee3bb']])grd.addColorStop(k,b)
  a.fillStyle=grd;a.fillRect(0,0,w,h)
  for(let j=0;j<2;j++){
   const x=j*256
   const g=a.createRadialGradient(x+120,53,3,x+135,70,43);g.addColorStop(0,'white');g.addColorStop(1,'#575e70')
   a.fillStyle=g;a.beginPath();a.ellipse(x+128,60,31,39,.1,0,pi*2);a.fill()
   text('「可能性」をさがし続ける',x+34,133,16);text('キミこそ',x+94,158,16)
   text('「可能性のタマゴ」',x+35,230,20);text('だから！',x+99,259,15)
  }
  for(let i=0;i<24;i++){a.fillStyle='#fff';a.fillRect(i*22,303+i*39%58,20,89)}
 })
 tile('くじ',1280,512,256,384,'#f3f1ec',text=>{
  text('可能性のタマゴくじ賞品',11,33,18,'#303030',700)
  text('Egg of Possibility Lottery prize',12,52,9)
  text('¥1,000',188,59,13)
  a.strokeStyle='#43413e';a.beginPath();a.arc(211,52,27,0,pi*2);a.stroke()
  ;['クッションブランケット','アクリルLEDライト','丸形マグカップ','','エコバッグ'].forEach((s,j)=>{
   const y=113+57*j
   a.fillStyle=['#e2c167','#cacaca','#e69198','#85b6d3','#c7c1ac'][j];a.beginPath();a.ellipse(29,y,13,17,0,0,pi*2);a.fill()
   text(s,52,y+3,11)
   a.fillStyle='#d0cac0';a.fillRect(180,y-19,59,42)
   a.fillStyle='#848589';a.beginPath();a.ellipse(209,y+1,13,15,.34,0,pi*2);a.fill()
   a.fillStyle='#aea9a1';a.fillRect(12,y-27,226,1)
  })
 })
 const labels=['ぎゅっと太陽','エネルギーの飛ぶ先は','水から、水へ。','土の中のひみつ','届いた！']
 for(let j=0;j<labels.length;j++)tile('縦'+j,j*96,900,96,628,'#ececeb',text=>{
  Array.from(labels[j]).forEach((s,i)=>text(s,14,64+i*60,58))
 })
 tile('館名',484,900,496,536,'#9598a1',text=>{
  a.translate(118,81);a.scale(.662,.795)
  for(const [x,y,w,h] of [[332,119,51,28],[425,210,41,38],[414,281,40,33],[372,368,23,20],[290,216,57,39],[270,277,57,42],[179,309,51,29],[58,371,43,34],[109,496,37,19]]){
   a.fillStyle='#47433e';a.beginPath();a.ellipse(x,y,w,h,.09,0,pi*2);a.fill()
  }
  ;['電力館','可能性の','タマゴたち'].forEach((line,j)=>Array.from(line).forEach((s,i)=>{
   const x=375-j*131,y=83+i*89+j*32
   a.fillStyle='#4b4642';a.beginPath();a.ellipse(x,y,53,58,.13,0,pi*2);a.fill()
   text(s,x-36,y+23,74,'#fff',500)
  }))
 })
 tile('球',984,900,552,625,'#ebedef',(text,w,h)=>{
  for(let j=1;j<=12;j++){
   const x=(j*179)%527,y=(j*89)%590,r=19+j*2
   const g=a.createRadialGradient(x-r*.42,y-r*.32,r*.1,x,y,r)
   g.addColorStop(0,'#fff');g.addColorStop(1,['#885cac','#e38573','#75b9ba','#3564af'][j%4])
   a.fillStyle=g;a.beginPath();a.arc(x,y,r,0,2*pi);a.fill()
  }
 })
 const map=new T.CanvasTexture(c);map.anisotropy=4
 return {map,rect}
}

function envelope(b){
 const {floor,wall,box,tube,rod,face}=b
 const roomCeil=[4.18,4.18,8.88,12.65]
 rooms.forEach((poly,i)=>{
  const y=i<2?F:H,h=roomCeil[i],c=[dark,[.62,.629,.621],[.77,.795,.794],[.011,.014,.026]][i]
  const fp=[coal,[.49,.495,.478],[.388,.426,.443],[.014,.026,.046]][i]
  if(i===3){
   // 降り口は開け、階段の両側と上下の踊り場だけを床にする。
   for(const outline of [
    [poly[0],poly[1],poly[2],poly[3],[-10.87,3.65],[-13.33,3.65],[-13.33,11.55],...poly.slice(6)],
    [[-13.33,11.55],[-10.87,11.55],[-10.87,12.76],[-13.33,12.76]]
   ])floor(fp,outline,y)
  }else floor(fp,poly,y)
  const cap=([x,z])=>{
   if(i===3)return Math.min(h,8.87+.026*(13-Math.abs(z)))
   if(i===2)return Math.min(h,7.46+Math.max(0,18.88-x)*.226)
   return z>16.75?2.98:h
  }
  if(i===3){
   for(let j=0;j<poly.length;j++){
    const a=poly[j],q=poly[(j+1)%poly.length]
    face(c,[[-14.16,h+.47,0],[a[0],cap(a),a[1]],[q[0],cap(q),q[1]]])
   }
  }else{
   for(const tri of T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]))
    face(i===1?white:c,tri.map(k=>[poly[k][0],cap(poly[k]),poly[k][1]]))
  }
  poly.forEach((p,j)=>{
   const q=poly[(j+1)%poly.length]
   const panel=(c,bottom)=>face(c,[[p[0],bottom,p[1]],[q[0],bottom,q[1]],[q[0],cap(q),q[1]],[p[0],cap(p),p[1]]])
   if(portals[i].includes(j)){
    if(j===10&&i===2||j===0&&i===3)panel(dark,y+3.51)
    else if(i<2)panel(c,y+2.75)
    return
   }

   if(i===2&&j===1)return
   const color=i===1&&Math.max(p[1],q[1])<=5.1?dark:c
   panel(color,y)
   rod(mul(color,.71),[p[0],y+.04,p[1]],[q[0],y+.04,q[1]],.043,.043,4)
  })
 })
 // 等ピッチの踏面と両袖。目線の上下動を抑えるため移動面だけを勾配にする。
 for(const [a,z,lo,hi] of [rise,down]){
  const up=a>0,n=up?23:27,w=z-a,d=(hi-lo)/n,h=(H-F)/n
  for(let i=0;i<n;i++){
   const y=F+h*(i+1),v=up?hi-d*(i+.5):lo+d*(i+.5)
   box(up?steel:[.196,.192,.18],(a+z)/2,y-h-.01,v,w,h+.01,d)
   box(up?[.71,.53,.059]:silver,(a+z)/2,y+.002,v+(up?1:-1)*(d*.5-.022),w,.009,.037)
   if(up)for(let j=1;j<14;j++)box(dark,a+w*j/14,y+.003,v,.019,.008,d-.05)
  }
  const bottom=up?hi:lo,top=up?lo:hi
  for(const u of [a,z]){
   face(up?[.052,.075,.102]:steel,[[u,F-.07,bottom],[u,H-.07,top],[u,H+.89,top],[u,F+.89,bottom]])
   for(const s of [.075,.93])rod(s>.7?dark:silver,[u,F+s,bottom],[u,H+s,top],.052)
   for(let j=0;j<=6;j++)rod(silver,[u,F+(H-F)*j/6,bottom+(top-bottom)*j/6],[u,F+(H-F)*j/6+.95,bottom+(top-bottom)*j/6],.028)
   if(!up||u>18)wall(dark,[u,lo],[u,hi],F-.01,H+.04)
   if(!up){
    rod(steel,[u,H+.94,lo],[u,H+.94,hi],.047)
    for(let j=0;j<=14;j++)tube(steel,u,H,lo+j*(hi-lo)/14,.021,.94,.021,5)
   }
  }
  if(!up){
   rod(steel,[a,H+.94,lo],[z,H+.94,lo],.047)
   for(let j=0;j<=7;j++)tube(steel,a+j*w/7,H,lo,.025,.94)
   wall(dark,[a,hi],[z,hi],F,H)
  }else{
   wall(dark,[a,lo],[z,lo],F,H-.04)
   wall(dark,[a,lo],[a,hi],F,H+.94)
   rod(silver,[a,H+.98,lo],[a,H+.98,hi],.043)
  }
 }
 // 立ち上がり天井、2階西側開口、引戸を引き込んだ状態の映像壁。
 for(const i of [-1,1]){
  box([.53,.58,.625],-7.852,H,4.01*i,.126,3.5,4.38)
  box(steel,-7.79,H,1.82*i,.04,3.5,.048)
 }
 box(dark,-7.88,H+3.5,0,.19,.84,12.2)
 // 低い位置の壁表示・誘導の光、白い展示室の天井スポット。
 for(const [poly,height,step] of [[gallery,8.88,2.7],[returning,4.18,1.8]]){
  for(let u=-11;u<=16;u+=step)for(let v=-10;v<15;v+=step){
   if(!inRoom(u,v,poly)||poly===gallery&&u>14.8||poly===returning&&(v<5||v>12))continue
   tube(steel,u,height-.061,v,.096,.062,.092,9)
   tube(lit,u,height-.067,v,.066,.01,.066,9)
  }
 }
}

function introduction(b,r,stock){
 const {box,wall,orb,rod,tube}=b
 for(const s of [-1,1]){
  const u=s<0?5.45:7.87
  for(let k=0;k<3;k++){
   const v=6.42+1.84*k
   box([.031,.035,.044],u,.09,v,.21,2.72,1.73)
   box([.46,.77,1.12],u-.13*s,.18,v-.84,.043,2.48,.024)
   for(let i=0;i<4;i++){
    const y=.62+i*.395
    box(steel,u-.182*s,y-.045,v,.275,.047,1.45)
    for(let j=0;j<5;j++){
     const z=v+(j-2)*.283,a=u-.246*s
     tube(dark,a,y,z,.103,.052,.109,8)
     const start=b.length,color=palette[(k*7+i*3+j+1)%5]
     orb(color,a,y+.163,z,.097,.125,10)
     for(const side of [-1,1])rod(silver,[a,y+.11,z+side*.094],[a+.088*s,y+.321,z+side*.052],.006,.006,4)
     stock.push({start,end:b.length,color})
    }
   }
  }
 }
 for(const u of [5.34,8.25,11.17]){
  box(steel,u+.84,2,-1.49,1.61,.94,.1)
  wall(white,[u+.085,-1.43],[u+1.594,-1.43],2.048,2.894,r['球'])
 }
 for(const x of [10,12,14]){
  box(dark,x,.08,9.07,.585,3.9,.59)
  wall([.92,.96,.99],[x+.277,8.76],[x-.277,8.76],.45,3.24,r['球'])
  wall([.52,.58,.74],[x-.31,8.79],[x-.31,9.35],.45,3.24,r['球'])
  wall(white,[x-.277,9.38],[x+.277,9.38],.45,3.24,r['球'])
 }
 wall([.93,.95,.98],[15.55,11.44],[12.17,12.8],.42,3.39,r['球'])
}

function plant(b,x,y,z,h,n,scale=1){
 const {face,rod,tube}=b
 if(y<H+1)tube([.094,.068,.034],x,y,z,.24*scale,.016,.259*scale)
 for(let i=0;i<n;i++){
  const az=i*2.39996,s=Math.sin(az),c=Math.cos(az)
  const reach=(.19+.36*(i%7)/6)*scale,peak=h*(.48+.55*(i%5)/4),f=i%2
  const p=j=>[x+s*reach*j*(.37+.55*j),y+peak*(1.58*j-.71*j*j-.24*j*j*j*f),z+c*reach*j*(.37+.55*j)]
  rod([.092,.183,.023],p(0),p(.44),.009,.006,4)
  let old
  for(let k=0;k<7;k++){
   const j=.26+.74*k/6,w=.062*scale*Math.sin(pi*k/6),m=p(j)
   const l=[m[0]-w*c,m[1]-.51*w,m[2]+w*s],r=[m[0]+w*c,m[1]-.67*w,m[2]-w*s]
   if(old){
    face([.076+.039*f,.241+.021*k,.024],[old[0],old[1],m,l])
    face([.021,.114+.014*k,.012],[old[1],old[2],r,m])
   }
   old=[l,m,r]
  }
 }
}
function possibility(b,r){
 const {tube,box,wall,face,rod,orb}=b
 for(const [index,[x,z,radius]] of displays.entries()){
  const d=radius-.34
  tube([.735,.727,.684],x,H+.009,z,radius,.018,radius,36)
  tube(white,x,H+.02,z,d*.38,.677,d*.41,22)
  tube(silver,x,H+.68,z,d*.58,.083,d*.58,28)
  tube([.92,.96,1.13],x,H+.761,z,d*.58,.016,d*.58,28)
  for(let i=0;i<8;i++){
   const t=i*pi/4,u=x+(d-.21)*Math.sin(t),v=z+(d-.21)*Math.cos(t)
   tube(steel,u,H+.034,v,.226,.066)
   tube([.393,.428,.473],u,H+.096,v,.25,.392)
   tube([.56,.595,.612],u,H+.488,v,.25,.025)
   const xx=x+d*.5*Math.sin(t),zz=z+d*.5*Math.cos(t)
   tube([.924,.802,.274],xx,H+.779,zz,.128,.008)
   if(i===2||i===4)orb(palette[(index+i)%5],xx,H+.912,zz,.088,.127)
  }
  // 吊り糸の切り上がりは円卓の上部から一側へ緩く下げる。
  tube(white,x,8.716,z,d,.154,d,40)
  for(let j=0;j<132;j++){
   const a=j*pi/66,u=x+d*Math.sin(a),v=z+d*Math.cos(a)
   const low=H+1.22+1.27*(.5+.5*Math.cos(a+index*1.7))
   face([.68,.692,.728],[[u,low,v],[u+.018,low,v+.02],[u+.018,8.78,v+.02],[u,8.78,v]])
  }
  const t=[-.42,-2.05,-2.34,-1.38][index]
  const [l,lo,rt,hi]=r['縦'+index]
  const sheet=f=>[x+(d+.039)*Math.sin(t+(f-.5)*.56/d),z+(d+.039)*Math.cos(t+(f-.5)*.56/d)]
  for(let k=0;k<9;k++)wall(white,sheet(k/9),sheet((k+1)/9),H+1.87,H+4.11,[l+(rt-l)*k/9,lo,l+(rt-l)*(k+1)/9,hi])
 }
 // 中央の対面式端末。角に丸みを持つ基壇と窪み、座面。
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const x=2.96+side*.63,z=-3.75+1.49*i
  box(white,x,H,z,1.26,1.04,1.48)
  box([.13,.211,.27],x+.64*side,H+.877,z,.036,.575,1.13)
  wall([.54,.93,1.04],[x+.667*side,z+.538*side],[x+.667*side,z-.538*side],H+.936,H+1.41,r['街'])
  tube(silver,x+.994*side,H,z,.232,.448)
  tube(white,x+.994*side,H+.442,z,.253,.052)
  tube(gold,x+.41*side,H+1.05,z,.133,.013)
 }
 // 植物の根と土に関わる発電展示。独立した白い角鉢と黄のタマゴ受け。
 for(const [x,z,h] of [[6.96,3.28,1.36],[-5.12,-7.82,1.86]]){
  box(white,x,H,z,1.2,.85,.94);box([.067,.049,.033],x,H+.85,z,1.088,.02,.841)
  for(const k of [-.57,.57])box(white,x+k,H+.83,z,.07,.134,.97)
  for(const k of [-.44,.44])box(white,x,H+.83,z,1.2,.134,.074)
  for(let i=0;i<5;i++)box(silver,x-.604,H+.184+i*.026,z-.19,.012,.014,.257)
  box(silver,x-.108,H+.51,z-.474,.296,.247,.014)
  box([.279,.294,.302],x-.111,H+.537,z-.487,.254,.204,.016)
  box([.694,.727,.744],x+.127,H+.528,z-.479,.142,.229,.015)
  for(let k=0;k<9;k++)box(steel,x+.12,H+.573+k*.016,z-.489,.113-.017*(k%3),.004,.004)
  if(x>0){
   plant(b,x+.19,H+.877,z+.083,h,20)
   plant(b,x-.228,H+.877,z-.053,h*.83,22,.92)
   plant(b,x+.034,H+.877,z-.264,h*.33,14,.66)
   for(let k=0;k<3;k++){
    const a=[x+.144+k*.043,H+1.17+k*.063,z-.113]
    rod([.152,.248,.064],[x+.153,H+.874,z-.087],a,.009)
    face([.318,.046,.058],[a,[a[0]+.16,a[1]+.031,a[2]-.15],[a[0]+.27,a[1]-.026,a[2]-.18],[a[0]+.161,a[1]+.024,a[2]-.017]])
   }
   tube(white,x-.727,H,z+.24,.167,.912,.169)
  }else{
   // 別の実写で確認した土の縁と背の高い細葉。
   tube(white,x,H+.886,z,.446,.065,.459,24)
   tube([.091,.062,.036],x,H+.949,z,.431,.021,.438,24)
   for(let j=0;j<6;j++){
    const u=x+.29*Math.cos(j*1.153),v=z+.29*Math.sin(j*1.153)
    rod([.28,.381,.093],[u,H+.951,v],[u+.045,H+2.8,v+.042],.018,.008,5)
    plant(b,u,H+1.16,v,h*.94,7,.62)
   }
   box(white,x-.727,H,z+.24,.311,.912,.382)
  }
  tube(gold,x-.727,H+.912,z+.24,.151,.014)
  tube([.83,.776,.304],x-.727,H+.925,z+.24,.108,.009)
 }
 // 振動力発電の床と街の投影面。
 wall([1.19,1.24,1.41],[17.026,5.14],[17.026,-.64],H+.146,H+3.32,r['街'])
 box([.49,.516,.54],15.71,H+.01,2.6,2.74,.071,5.268)
 for(let j=0;j<5;j++){
  const z=.53+j*1.02
  tube([.133,.15,.164],15.4,H+.081,z,.336,.012)
  tube(gold,15.4,H+.095,z,.22,.009)
 }
 for(const z of [0,5.21]){tube(steel,14.38,H,z,.024,.92);tube(steel,14.38,H,z,.138,.018)}
 rod(steel,[14.38,H+.884,0],[14.38,H+.884,5.21],.016)
 // 体験端末の奥の発電映像、風車と三枚の翼。
 for(const x of [1.4,4.18,6.96]){
  box(white,x,H,-11.21,2.51,2.84,.364)
  wall([.54,.74,.954],[x-1.14,-11],[x+1.14,-11],H+.916,H+2.65,r['街'])
  rod(white,[x,H+.944,-10.975],[x,H+1.92,-10.975],.048,.032)
  for(let k=0;k<3;k++)rod(white,[x,H+1.92,-10.93],[x+.64*Math.cos(k*2*pi/3),H+1.92+.64*Math.sin(k*2*pi/3),-10.94],.057,.012)
 }
}

function lights(b){
 const {face,wall}=b
 // 会期 155～171秒のシアンと白の縦列。頂部から中心へ下がる吊り長と暗い床への映り込み。
 for(let j=-22;j<=22;j++)for(let k=-17;k<=17;k++){
  const x=-15.34+k*.387,z=j*.387,d=Math.hypot(x+15.34,z*.78)
  if(d>6.59||z>3.2&&x>-14.1)continue
  const h=H+2.67+.28*d+.24*Math.sin(2.81*d)
  const top=12.91-.53*d
  const t=(Math.cos(d*3.17+j*.21)+1)*.5,w=.015
  face([.072+.41*t,.634+.51*t,.887+.33*t],[[x-w,h,z-w],[x+w,h,z+w],[x+w,top,z+w],[x-w,top,z-w]],Array(4).fill([-2,0]))
  face([.123+.251*t,.632+.24*t,.732+.35*t],[[x-w,h,z+w],[x+w,h,z-w],[x+w,top,z-w],[x-w,top,z+w]],Array(4).fill([-2,0]))
  face([.019,.137,.183],[[x-w,H+.012,z],[x+w,H+.012,z],[x+w,H+.012,z+.285],[x-w,H+.012,z+.285]])
 }
 wall([.034,.042,.05],[-22.401,-4.4],[-22.401,4.4],H,8.12)
}

function shop(b,r){
 const {wall,box,tube,orb,rod,face}=b
 // 返却台は端末と回収部を分ける。会期記録の表示は一場面、獲得数は固定しない。
 box([.349,.362,.396],-4.24,F,1.16,1.06,.88,5.81)
 for(let k=0;k<4;k++){
  const z=-1.68+1.36*k
  wall([.885,.88,.908],[-4.114,z],[-4.114,z+1.36],.944,2.634,r['返却'])
  for(const d of [.34,1.02]){
   tube(gold,-4.474,.954,z+d,.137,.01)
   if(k===1&&d<.4)orb(palette[4],-4.474,1.076,z+d,.084,.114)
  }
 }
 box(white,-7.362,.08,4.674,2.52,.832,.53)
 for(let j=0;j<6;j++){
  const x=-8.39+j*.409
  tube(silver,x,.91,4.62,.13,.025);orb(white,x,1.051,4.62,.093,.116)
 }
 wall(white,[-3.59,4.61],[-3.59,6.87],.864,2.391,r['技術'])
 wall(white,[4.67,7.22],[4.67,11.91],.183,3.28,r['技術'])
 wall(white,[2.99,12.08],[2.99,15.91],.24,3.19,r['出口'])
 for(let i=0;i<3;i++){
  const x=-2.48+2.28*i
  box([.565,.55,.482],x,.08,7.45,2.26,.54,.59)
  for(const h of [.6,1.005,1.41,1.815,2.22]){
   box(silver,x,h,7.45,2.25,.036,.557)
   box([1.87,1.47,1.03],x,h-.018,7.72,2.193,.018,.021)
   for(let j=0;j<6;j++){
    const u=x-.936+j*.369
    if(h>2.2){
     orb([.68,.698,.76],u,h+.21,7.56,.164,.202)
     for(const s of [-1,1])orb(white,u+s*.14,h+.091,7.696,.052,.053,6)
    }else if(i===0){
     box(white,u,h+.04,7.5,.265,.322,.075)
     wall(white,[u-.122,7.54],[u+.122,7.54],h+.082,h+.309,r['館名'])
    }else if(i===1||h<1.2){
     for(let k=0;k<3;k++)box((i+j)%2?white:dark,u,h+.04+k*.064,7.512,.317,.055,.323)
     const top=h+.224,cloth=(i+j)%2?steel:white
     for(let row=0;row<3;row++){
      const x=u-.062+.057*row
      for(let t=0;t<4-row;t++)tube(cloth,x,top,7.542+.033*t,.018,.004,.016,6)
     }
    }else{
     tube(white,u,h+.036,7.55,.093,.178,.106)
     for(let k=0;k<7;k++){
      const pt=t=>[u+.081+.071*Math.sin(t*pi/7),h+.127+.057*Math.cos(t*pi/7),7.55]
      rod(white,pt(k),pt(k+1),.013,.013,5)
     }
    }
    box(white,u,h-.023,7.738,.14,.052,.015)
   }
  }
  box(white,x-1.125,.08,7.44,.035,2.58,.61)
 }
 // 会計、銀のタマゴ、透明球と下部のカプセル排出筒。
 box([.37,.36,.325],-4.91,.08,10.03,1.23,1.05,3)
 box(white,-4.9,1.13,10.03,1.31,.086,3.06)
 box(dark,-4.93,1.21,10.1,.15,.357,.474)
 const x=-.15,z=10.28
 tube(steel,x,.08,z,.794,.087)
 tube(white,x,.166,z,.729,.091)
 for(let j=0;j<6;j++){
  const a=j*pi/3,dx=Math.sin(a),dz=Math.cos(a)
  rod(white,[x+.69*dx,.226,z+.69*dz],[x+.24*dx,1.26,z+.24*dz],.059,.102)
  for(let k=0;k<15;k++){
   const distance=.474-.0095*k
   tube(k%2?steel:silver,x+distance*dx,.612+.042*k,z+distance*dz,.057,.042,.063,8)
  }
  const pivot=[x+.421*dx,.914,z+.421*dz]
  rod(steel,pivot,[x+.535*dx,.914,z+.535*dz],.113,.109)
  rod(silver,[x+.527*dx,.914,z+.527*dz],[x+.541*dx,.914,z+.541*dz],.089)
  rod(white,[x+.543*dx,.862,z+.543*dz],[x+.543*dx,.967,z+.543*dz],.013)
 }
 tube(silver,x,1.231,z,.542,.13,.58,28)
 for(let j=0;j<25;j++){
  const a=2.39996*j
  orb([.857,.84,.808],x+Math.sin(a)*.093*Math.sqrt(j),1.434+.021*(j%4),z+Math.cos(a)*.093*Math.sqrt(j),.069,.069,7)
 }
 for(let k=0;k<2;k++){
  const long=k===0
  const point=j=>{
   const a=pi*j/24
   return long?[x+.701*Math.sin(2*a),1.972+.122*Math.sin(2*a),z+.7*Math.cos(2*a)]:
    [x+.7*Math.cos(k*.25*pi)*Math.sin(a),1.959+.7*Math.cos(a),z+.7*Math.sin(k*.25*pi)*Math.sin(a)]
  }
  for(let j=0;j<24;j++)rod(silver,point(j),point(j+1),.009,.009,4)
 }
 const item=[x+.66,z+.382]
 box(steel,item[0],.091,item[1],.036,1.023,.036)
 wall(white,[x+.422,z+.414],[x+.9,z+.414],.706,1.399,r['くじ'])
 // 柱面の発電技術のパネルと出口脇の縦長の植物図。
 wall(white,[2.99,15.92],[2.99,16.92],.29,2.61,r['出口'].map((a,i)=>i===0?a+.214:a))
}

const queueLines=[[[355.08,-10.58],[356.41,5.98]],[[357.29,-9.03],[358.49,5.82]],[[359.53,-8.11],[360.62,5.41]],[[361.64,-7.9],[362.41,5.48]]]
for(const [a,b] of queueLines)fences.push([local(...a),local(...b)])
const signs=[[348.97,-28.83,-.52,.854],[386.93,-54.92,-.57,-.822]]
const lawns=[
 [[348.60,-25.65],[347.78,-50.26],[351.07,-53.98],[355.27,-56.68],[361.8,-58.07],[388.65,-58.53],[390.95,-43.03],[384.52,-40.39],[380,-47],[372,-53],[363,-55],[357,-52],[352,-46],[350.64,-39],[352.63,-28.25]],
 [[365.72,-9.06],[377.52,-7.26],[376.11,-5.31],[371.74,-5.32],[371.78,8.21],[362.98,8.21]]]

// 20cm格子の誤った土の隆起・下草は芝張りの内部のみ抑える。葉を発生させる判定を最後に外し、
// 乱数列を保ったまま同じ格子区画の隣地の株を動かさない。樹木・床下の地形データは編集しない。
export function electricityTurf(cells,key){
 for(let z=-8;z<=1;z++)for(let x=43;x<=48;x++){
  const cell=cells.get(key(x,z))
  if(!cell?.interior)continue
  for(let i=0;i<1600;i++){
   if(!cell.data[4*i]&&!cell.data[4*i+2])continue
   const a=cell.x+i%40*.2,b=cell.z+Math.floor(i/40)*.2
   if(!lawns.some(poly=>inRoom(a,b,poly)))continue
   cell.interior[i]=0
   cell.data[i*4+2]=0
  }
 }
}
// 南の設備基壇は写真5と既存点群で輪郭が取れる部分。外周壁の頂部は点群で4.35m。
const southWall=z=>381.24-.041*(z-2.67)**2
function service(b){
 const {face,wall,floor,rod}=b
 const cement=[.441,.46,.464],metal=[.382,.435,.498],foot=[[371.8,-5.17],[377.57,-5.17]]
 for(let j=0;j<=24;j++){
  const z=-5.18+j*.56
  foot.push([southWall(z)-.18,z])
 }
 foot.push([371.8,8.26])
 const base=foot.map(q=>local(...q))
 floor(cement,base,.584)
 for(let j=0;j<base.length;j++)wall(mul(cement,.8),base[j],base[(j+1)%base.length],-.012,.584)
 const end=z=>garden(southWall(z),4.562,z)
 for(let j=0;j<28;j++){
  const z=-6.05+j*.511
  const v=end(z),u=end(z+.511)
  face(metal,[v,u,[u[0],0,u[2]],[v[0],0,v[2]]])
  rod(silver,v,u,.074,.074,5)
  for(let k=0;k<5;k++){
   const a=end(z+.102*k)
   rod([.294,.34,.382],a,[a[0],.041,a[2]],.021,.021,4)
  }
  if(!(j%2)){
   const post=(z,y)=>garden(southWall(z)-.45,y,z)
   rod(silver,post(z,.56),post(z,1.54),.031)
   for(const y of [1.081,1.54])rod(silver,post(z,y),post(z+1.022,y),.022)
  }
 }
 for(let j=0;j<7;j++){
  const a=garden(371.803,.581,-5.13+j*1.91)
  rod(steel,a,[a[0],-.002,a[2]],.009,.009,4)
 }
 // 点群の展開で暗部として連続する桁と斜材。躯体裏側の非公開範囲には通路を設けない。
 const section=(theta,y,f=0)=>{
  const angle=theta*pi/180,r=.988-(.023-.000192*(-theta-33))*y-.00067*y*y+f
  return [26.32*r*Math.cos(angle),y,18.78*r*Math.sin(angle)]
 }
 const iron=[.044,.057,.072],rib=[.086,.107,.142]
 for(const [a,d,l,h] of [[-84,-76,3.83,5.16],[-76,-68,4.03,5.48],[-68,-60,4.16,5.5],[-60,-52.6,3.54,5.59],[-52.6,-44.3,.028,5.03],[-44.3,-36.01,.028,4.68],[-36.01,-32.9,.028,4.39]]){
  const low=section(a,l),near=section(d,l),top=section(a,h),far=section(d,h)
  rod(iron,low,near,.087,.09,4);rod(iron,top,far,.087,.09,4)
  rod(rib,low,far,.107,.107,4);rod(iron,top,near,.133,.135,4)
  rod(iron,low,top,.094,.112,4)
  if(l<1){
   const leaf=z=>[z[0]*.972,z[1],z[2]*.972]
   rod(iron,section(a,2.69,-.02),section(d,2.69,-.02),.064,.064,4)
   for(let i=0;i<3;i++){
    const angle=a+(d-a)*i/3
    rod(iron,leaf(section(angle,.04)),leaf(section(angle,2.75)),.043,.043,4)
   }
   rod(iron,low,leaf(low),.108,.121,4)
  }
 }
 for(const t of [-93.76,-91.68,-89.63])rod(iron,section(t,.03),section(t,2.591),.048,.048,4)
 rod(iron,section(-93.76,2.58),section(-89.63,2.58),.061,.061,4)
}
function porch(b,r){
 service(b)
 const {face,box,tube,wall,rod,floor}=b
 const landing=(u,v)=>[u,F-(v-18.599)*.066/3.291,v]
 for(let j=0;j<13;j++){
  const a=-1.3+j*.75
  for(let k=0;k<5;k++){
   const v=18.599+.6582*k,h=v+.6568
   face(mul([.379,.375,.352],.99+.018*Math.cos(k*7+j*18)),[landing(a,v),landing(a+.747,v),landing(a+.747,h),landing(a,h)])
  }
 }
 for(let k=0;k<4;k++){
  const z=-17.99+k*.064
  for(let i=0;i<31;i++){
   const x=341.21+i*.385
   rod([.707,.523,.134],garden(x,.009,z),garden(x+.373,.009,z-.012),.011,.011,5)
  }
 }
 for(const [i,j] of [[-.06,3.04],[3.83,6.88]]){
  wall(steel,[i,18.623],[j,18.623],2.7,3.162)
  for(const x of [i,j]){
   box(silver,x,.026,18.597,.088,2.683,.133)
   box(dark,x,.026,18.53,.125,2.58,.074)
  }
  box(silver,(i+j)/2,2.61,18.714,j-i+.09,.126,.21)
  box(lit,(i+j)/2,2.597,18.711,j-i-.088,.017,.048)
 }
 for(const [i,j] of [[-1.5,-.06],[3.04,3.83],[6.88,10.91]]){
  wall([.034,.048,.059],[i,18.578],[j,18.578],.02,3.18)
  rod(silver,[i,.142,18.6],[j,.142,18.6],.035)
 }
 // 斜柱は屋内の通路側へ張り出さず、出入口の見切りより手前で桁を受ける。
 for(const x of braces){
  const a=[x,.057,19.51],d=[x+.77,3.192,18.965]
  rod([.562,.556,.533],a,d,.234,.228,16)
  tube(steel,x,.046,19.51,.29,.082,.266)
 }
 box(steel,4.61,3.097,18.336,11.82,.159,1.91)
 // 外皮の実測点から開口の見付けを折り下ろす。
 const lip=[[-1.77,.075,18.665],[-1.13,2.31,18.18],[1.829,3.184,18.147],[6.69,3.19,17.25],[10.444,2.41,17.06],[11.63,.24,17.08]]
 const jamb=[[-1.51,.056,18.66],[-1.51,3.18,18.66],[1.829,3.18,18.66],[6.69,3.18,18.66],[10.91,3.18,18.66],[10.91,.056,18.66]]
 for(let i=0;i<lip.length-1;i++){
  face(mul(silver,.8),[lip[i],lip[i+1],jamb[i+1],jamb[i]])
  rod(silver,lip[i],lip[i+1],.046,.046,5)
 }
 // 庇上端の実測勾配。梁・振れ止め・斜め照明は会期の写真から。
 const roof=(x,z,dy=0)=>garden(x,4.102-.059*(x-349.835)-.007*(z+22.97)+dy,z)
 const grid=[[-20.22,350.26,353.08],[-14,350.42,358.1],[-9.04,350.665,365.31],[-4.07,350.79,364.54],[.08,350.98,363.91],[4.02,351.07,363.39],[7.76,351.166,362.63]]
 for(let j=0;j<grid.length;j++){
  const [z,l,h]=grid[j]
  rod(white,roof(l,z,-.12),roof(h,z,-.12),.109,.109,4)
  if(j){
   const [d,x,w]=grid[j-1]
   rod(white,roof(x,d,-.1),roof(l,z,-.1),.096,.096,4)
   for(const s of [0,1]){
    const a=roof(s?x:w,d,-.217),q=roof(s?h:l,z,-.217)
    rod(white,a,q,.025,.025,4)
    rod([2.47,2.02,1.44],[a[0],a[1]-.033,a[2]],[q[0],q[1]-.033,q[2]],.017,.017,4)
   }
   for(let i=1;i<6;i++){
    const f=i/6
    rod(silver,roof(l+(h-l)*f,z,-.04),roof(x+(w-x)*f,d,-.04),.038,.038,4)
   }
  }
  if(j>=2&&j<6){
   rod(white,garden(354.91+.35*(j-2),0,z),roof(354.91+.35*(j-2),z,-.05),.083,.083,6)
   const u=local(354.91+.35*(j-2),z)
   // 庇下の案内モニターの裏と柱の送風機。外周リムと放射状のガードを分離。
   const [a,d]=u
   const fp=(angle,r,t=0)=>[a+.45*Math.cos(angle)*r-.89*(t+.23),2.98+r*Math.sin(angle),d+.89*Math.cos(angle)*r+.45*(t+.23)]
   rod(white,fp(0,0,-.21),fp(0,0,.048),.073,.061,10)
   for(let i=0;i<16;i++){
    const f=i*pi/8
    rod(silver,fp(f,.232),fp(f+pi/8,.232),.009,.009,4)
    rod(silver,fp(0,0,.058),fp(f,.232),.003,.003,3)
    if(i%4===0)face(white,[fp(f,.024),fp(f,.201),fp(f+.49,.213),fp(f+.67,.071)])
   }
   {
    const a=[u[0]-.44,u[1]+.217],d=[u[0]+.44,u[1]-.217]
    wall(coal,a,d,2.19,2.741)
    for(let i=0;i<5;i++)rod(steel,[a[0]+i*.17-.019,2.26,a[1]-i*.084-.036],[a[0]+i*.17-.019,2.67,a[1]-i*.084-.036],.008,.008,4)
    wall([.723,.83,.994],[a[0]+.014,a[1]+.024],[d[0]+.014,d[1]+.024],2.224,2.702,r['球'])
   }
  }
 }
 for(const [a,d] of fences){
  rod(dark,[a[0],.87,a[1]],[d[0],.87,d[1]],.024)
  for(let j=0;j<=6;j++){
   const u=a[0]+(d[0]-a[0])*j/6,v=a[1]+(d[1]-a[1])*j/6
   tube(silver,u,.004,v,.14,.033);tube(silver,u,.037,v,.021,.884)
  }
 }
 for(const [x,z,m,n] of signs){
  const [u,v]=local(x,z),a=S*m+C*n,d=-C*m+S*n
  const p=(t,y,r)=>[u+a*t-d*r,y,v+d*t+a*r]
  const shape=[[-1.48,.77],[-1.07,1.69],[.4,2.16],[1.37,1.85],[1.16,.018],[-.83,.018]]
  const f=shape.map(([t,h])=>p(t,h,.115))
  const [l,lo,rt,hi]=r['館名']
  face([1,1,1],f,shape.map(([t,h])=>[l+(rt-l)*(t+1.48)/2.85,lo+(hi-lo)*(h-.018)/2.142]))
  for(let j=0;j<f.length;j++){
   const k=(j+1)%f.length
   face(white,[f[j],f[k],p(...shape[k],-.115),p(...shape[j],-.115)])
  }
  face(white,shape.map(([t,h])=>p(t,h,-.115)))
 }
 // 点群で判別できる芝端・建物際をなぞり、列の足下は覆わない。
 for(const lawn of lawns){
  const rim=lawn.map(q=>local(...q))
  floor([.354,.422,.234],rim,.021)
  for(let i=0;i<rim.length;i++){
   const a=rim[i],d=rim[(i+1)%rim.length]
   wall([.087,.127,.026],a,d,-.015,.022)
   const count=Math.floor(Math.hypot(d[0]-a[0],d[1]-a[1])*9)
   for(let j=0;j<count;j++){
    const u=a[0]+(d[0]-a[0])*j/count,v=a[1]+(d[1]-a[1])*j/count
    face([.142,.283,.052],[[u,.02,v],[u+.055,.02,v+.03],[u+.017,.04+.016*Math.sin(j*17),v]])
   }
  }
 }
}

// くじの透明球は独立した曲面。奥の棚・白いカプセルを先に描き、照明の細い映り込みだけを重ねる。
function globe(shell,light){
 const geometry=new T.SphereGeometry(.7,32,18)
 geometry.translate(...world(-.15,1.959,10.28))
 const material=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal);
   vec3 eye=normalize(cameraPosition-P);
   vec3 reflected=reflect(-eye,n);
   float edge=pow(1.-sat(dot(eye,n)),2.77);
   float slots=smoothstep(.968,.998,cos(11.*reflected.z+5.*reflected.x));
   float lamp=pow(sat(dot(reflected,normalize(vec3(.5,.82,.15)))),72.);
   float highlight=slots*smoothstep(.73,.83,reflected.y);
   gl_FragColor=vec4(haze(vec3(.73,.796,.854)+lamp+.71*highlight,P),min(.92,.046+.58*edge+.73*lamp+.44*highlight));
  }`})
 const glass=new T.Mesh(geometry,material)
 glass.name='E08 くじの透明球';glass.userData.group=46
 attachDetail(shell,glass)
 return glass
}

// 受け渡し通路で棚の実体を指したときだけ1個を取り出す。壁越し・別フロアからの選択を防ぐ。
function handset(shell,light,shelf,stock){
 const b=batch(shell,light,'手元のタマゴ',null)
 b.orb([1,1,1],0,0,0,.073,.096,20)
 b.tube(steel,0,-.096,0,.039,.027,.063,20)
 for(const side of [-1,1])b.rod(silver,[side*.059,-.073,0],[side*.093,-.03,.058],.007)
 const hand=b.finish()
 hand.geometry.translate(-X,0,-Z);hand.visible=false
 const colors=hand.geometry.attributes.color,original=colors.array.slice(),index=shelf.geometry.index
 const ray=new T.Raycaster(),direction=new T.Vector3()
 let picked,copy,camera
 function giveBack(){
  if(!picked)return
  index.array.set(copy,picked.start);index.needsUpdate=true
  picked=copy=camera=null;hand.visible=false
 }
 function take(cam,pointer){
  const p=cam.position,[u,v]=local(p.x,p.z)
  if(p.y>2.23||u<5.82||u>7.54||v<5.35||v>11.77||picked||!shelf.visible)return false
  ray.setFromCamera(pointer,cam);ray.far=1.92
  const hit=ray.intersectObject(shelf,false)[0]
  if(!hit)return false
  const item=stock.find(o=>hit.faceIndex*3>=o.start&&hit.faceIndex*3<o.end)
  if(!item)return false
  picked=item;camera=cam
  copy=index.array.slice(item.start,item.end)
  index.array.fill(copy[0],item.start,item.end);index.needsUpdate=true
  for(let i=0;i<colors.count;i++){
   if(original[i*3]>.5)colors.setXYZ(i,...mul(item.color,original[i*3]))
  }
  colors.needsUpdate=true
  return true
 }
 function move(u,v,y){
  if(!picked)return
  if(y>7.01||y<1.34||u< -3&&y<2.3&&v>=4.8||v>13.72||!Number.isFinite(level(u,v,y))){
   giveBack();return
  }
  camera.getWorldDirection(direction)
  const length=Math.hypot(direction.x,direction.z)||1
  const dx=direction.x/length,dz=direction.z/length,p=camera.position
  const x=p.x+.358*dx-.128*dz,z=p.z+.358*dz+.128*dx
  hand.visible=Number.isFinite(electricityFloor(x,z,p.y))
  hand.position.set(x,y-.356,z)
  hand.rotation.y=Math.atan2(-dx,-dz)
 }
 return {take,move}
}

export function electricityVisit(meshes,light,shell,renderer){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 const bare=meshes.find(m=>m.userData.label===''&&m.userData.group===46&&m.geometry.index?.count>=8*3)
 if(!bare||!base)return
 const i=bare.geometry.index.count/3,j=base.geometry.index.count/3
 // 既存の柱と実測屋根は残し、待機列を塞ぐ仮の立ち上がりと低い天井だけを開放。
 const cut=[[bare,i-8,i-7],[bare,i-4,i-1],[base,j-609,j-599],[base,j-18,j-1]]
 for(const [m,a,b] of cut){
  const {index,attributes:{position:p}}=m.geometry
  for(let j=a*3;j<=b*3+2;j++){
   const i=index.getX(j),x=p.getX(i),z=p.getZ(i)
   if(m.geometry.attributes.venue.getX(i)!==100||x<351.4||x>365.4||z< -24.12||z>3.84||p.getY(i)>3.2)return
  }
 }
 for(const [m,a,b] of cut){
  const i=m.geometry.index
  for(let k=3*a;k<=3*b;k+=3)i.array[k+1]=i.array[k+2]=i.array[k]
  i.needsUpdate=true
 }
 let parts,device
 meshes.electricityView=p=>{
  const [u,v]=local(p.x,p.z),distance=Math.hypot(u,v,p.y-3)
  if(distance>(parts?63:56)){
   if(parts){releaseChildren(shell,renderer);parts=device=meshes.electricityTake=null}
   return
  }
  if(!parts){
   const {map,rect}=artwork(),stock=[]
   const build=(name,fn)=>{
    const b=batch(shell,light,name,map)
    fn(b,rect,stock)
    return b.finish()
   }
   parts=[build('前庭と芝生',porch),build('展示室と階段',envelope),build('受け取りとプレショー',introduction),build('可能性エリア',possibility),build('輝きエリア',lights),build('返却・技術展示・売店',shop),globe(shell,light)]
   device=handset(shell,light,parts[2],stock)
   meshes.electricityTake=device.take
   parts[0].material.addEventListener('dispose',()=>{map.dispose();map.image.width=map.image.height=1})
  }
  device.move(u,v,p.y)
  const inside=u*u/27.8**2+v*v/20.3**2<1&&p.y<15,front=v>9&&Math.abs(u)<25&&p.y<7
  parts[1].visible=inside||front||v>9
  parts[2].visible=parts[5].visible=(inside||front||v>9)&&p.y<5.12
  parts[6].visible=parts[5].visible
  parts[3].visible=parts[4].visible=inside&&(p.y>2.01||u>13||u< -9)
 }
}
