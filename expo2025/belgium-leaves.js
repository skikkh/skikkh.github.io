// S08 六角吹抜の植栽専用。公式VR1032の8.46秒、5月の散策8937.74〜8946.13秒、JMAのB6。
// 0は上階の開口、3と5は扉、4は地上の窓。中央の刈込みと細葉は末尾で組み、水糸と設備は変更しない。
// 色と草姿の境は目視で読んだ群落の近似。個体数・植物名・季節の変化は未特定。
import * as T from './lib/three.module.min.js'
import {air,varying} from './light.js'

const colors=[0x648c57,0x83ab55,0x685a69,0x50734a,0xa4ba74,0x784d58,0x699341,0x405c37]
function group(side,u,h){
 switch(side){
 case 0:
   if(Math.abs(h-2.32-.86*u)<.42&&u<.9)return 4
   if((u-1.72)**2*.93+(h-3.04-.24*u)**2*.62<1)return 2
   if(Math.abs(h-5.09-.35*u)<.59)return 1
   if(h<1.19&&u>-.53)return 1
   return h>8?6:3
 case 1:
   if((u-.57)**2*.67+(h-.89+.15*u)**2*.49<1)return 2
   if((h<2.12&&Math.abs(u-1.64+.21*Math.sin(3.3*h))<.39)||Math.abs(h-4.22-.61*u)<.58&&u<.9)return 4
   if(h>3.23&&h<5.86&&u<-.55)return 5
   if(h>4.42&&h<6.32&&u>.05)return 4
   return h>6.5||u>1.16&&h>3?1:0
 case 2:
   if((u+.72-.12*(h-6))**2*3+(h-6.41)**2*.28<1)return 5
   if(Math.abs(u+.21-.14*(h-5.2))<.33&&h>3.43&&h<7.72)return 4
   return u<-.96&&h>3?1:3
 case 3:
   if((u-1.62)**2*1.31+(h-2.81-.54*(u-1.65))**2*2.1<1)return 2
   if((u+.89)**2*.38+(h-6.75-.16*u)**2*1.81<1)return 5
   if(Math.abs(h-5.83-.47*u-.12*Math.sin(2.1*u))<.47)return 1
   return h>3.63?0:7
 case 4:
   if(h>3.77&&Math.abs(u+.3-.47*(h-5.8))<.33)return 4
   if((u+1.92)**2*1.26+(h-6.7)**2*.9<1)return 2
   return h>8.35?0:3
 case 5:
   if(Math.abs(h-4.33-.94*u)<.44&&h>3.43||u>1.74+.13*Math.sin(h*3.)&&h<2.2)return 4
   if((u+1.32)**2*1.05+(h-6.12-.17*u)**2*1.93<1)return 5
   if(u<-.82&&h<2.4)return 7
   return h>4.18?6:0
 }
}

// 壁の局所座標。開口の外枠から物理的に離す。横の細いパイプの背後へ葉を収める。
function limits(i,u,h,w){
 let x=Math.min(.265,w-Math.abs(u)-.004),up=Math.min(.272,9.74-h),down=Math.min(.364,h-.18)
 let depth=.284
 function stay(a,b,lo,hi){
   const du=Math.max(a-u,u-b),dv=Math.max(lo-h,h-hi)
   if(Math.max(du,dv)<.018){x=0;return}
   if(du>dv)x=Math.min(x,du-.009)
   else if(h<lo)up=Math.min(up,lo-h-.009)
   else down=Math.min(down,h-hi-.009)
 }
 if(i===0)stay(-1.87,1.87,5.79,7.63)
 if(i===3){stay(-.96,.96,.12,2.68);stay(-.19,.19,2.77,2.98)}
 if(i===4)stay(-2.225,2.13,.12,3.724)
 if(i===5){
   stay(-1.03,1.03,.12,2.68)
   for(const a of [-.64,0,.64])stay(a-.16,a+.16,3.42,3.74)
 }
 stay(-.123,.123,8.36,8.72)
 if(i===1||i===2)stay(i===1?w-.34:-w,i===1?w:-w+.34,8.6,8.77)
 for(const y of [4.1,5.35,8.26])if(h-down<y+.026&&h+up>y-.026)depth=.131
 if(Math.min(x,up,down)<.012)return
 return [x,up,down,depth]
}

export function belgiumLeaves(light){
 // 一株は中肋を折り上げた立体葉。基部、葉の両縁、先端まで別々の頂点で描く。
 const g=new T.InstancedBufferGeometry()
 const pos=[],uv=[],idx=[],pose=[],bounds=[],tone=[]
 let seed=10320846
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 for(let k=0;k<7;k++){
   const angle=2.399963*k+.19*rnd(),r=.83+.17*rnd()
   const x=r*Math.cos(angle),y=r*Math.sin(angle),d=.55+.44*rnd()
   const b=.213+.134*rnd(),start=pos.length/3
   pos.push(0,0,0,.53*x-y*b,.62*y+x*b+.06,.71*d,.49*x,.55*y+.09,.84*d,
            .53*x+y*b,.62*y-x*b+.06,.71*d,x,y,d)
   uv.push(0,0,-1,.56,0,.55,1,.56,0,1)
   idx.push(start,start+1,start+2,start+2,start+1,start+4,
            start+2,start+4,start+3,start+3,start,start+2)
 }
 const pad=4.49,w=pad/Math.sqrt(3)
 for(let i=0;i<6;i++){
   const a=.291+i*Math.PI/3
   for(let j=0;j<48;j++)for(let k=0;k<27;k++){
     const u=w*((k+.5+.59*(rnd()-.5))*2/27-1),h=.18+9.56*(j+.5+.58*(rnd()-.5))/48
     const range=limits(i,u,h,w)
     if(!range)continue
     const bend=.116*Math.sin(h*3.84+i+u)+.112*Math.sin(u*4.07-1.6*h)
     const kind=group(i,u+.47*(rnd()-.5)+bend,h+.52*(rnd()-.5)+bend)
     const m=rnd()<.23?(rnd()<.54?0:3):kind
     const c=colors[m],shade=.77+.421*rnd()
     const narrow=m===4,hang=m===6||m===1
     pose.push(u,h,Math.cos(a),Math.sin(a))
     bounds.push(range[0]*(.86+.14*rnd()),range[1]*(narrow ? .47:.85),range[2]*(hang||narrow ? 1 : .76),
                 range[3]*(.71+.29*rnd()))
     tone.push((c>>16)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255,(narrow?-1:1)*(.01+rnd()))
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 for(const [name,values]of [['baseWall',pose],['extent',bounds],['hue',tone]]){
   g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4))
 }
 g.instanceCount=pose.length/4
 g.boundingSphere=new T.Sphere(new T.Vector3(-257.44,4.96,-105.80),7.14)
 const mat=new T.ShaderMaterial({
   uniforms:{...light.uniforms},side:T.DoubleSide,
   vertexShader:varying+`
    attribute vec4 baseWall,extent,hue;
    void main(){
      float a=abs(hue.a)*6.2831853;
      vec2 track=baseWall.zw;
      vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;
      float fine=step(hue.a,0.);
      q.x*=1.-.59*fine;
      q.y=clamp(q.y-.13*uv.y*uv.y-.29*fine*uv.y,-1.,1.);
      float u=baseWall.x+q.x*extent.x;
      float y=baseWall.y+q.y*(q.y<0.?extent.z:extent.y);
      float d=4.4915-position.z*extent.w;
      float halfSide=d*.5773502692-.004;
      u=clamp(u,-halfSide,halfSide);
      vec2 xz=vec2(-257.44,-105.80)+track*d+vec2(-track.y,track.x)*u;
      P=vec3(xz.x,y,xz.y);
      U=uv;
      col=hue.rgb*(.77+.305*uv.y+.125*position.z);
      toolNormal=vec3(-track.x,0.,-track.y);
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }
   `,
   fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec3 view=normalize(cameraPosition-P);
      float dark=max(night,after);
      float direct=abs(dot(sun,n))*(.31+.31*max(0.,dot(toolNormal,sun)));
      float sky=smoothstep(.45,9.75,P.y);
      float thin=1.-smoothstep(0.,.073+fwidth(U.x),abs(U.x));
      float close=1.-smoothstep(1.7,6.1,distance(P,cameraPosition));
      float fork=cos(39.*U.y-10.*abs(U.x))*(1.-smoothstep(.016,.094,fwidth(U.y)));
      float rib=1.+close*(.23*thin+.062*fork)+.11*abs(U.x);
      vec3 color=col*col*rib*(.955+.364*sky+direct);
      // 天窓からの拡散光を加える。赤紫の葉は緑に寄せない。
      float green=max(0.,color.g-color.r);
      color.rb+=vec2(.41,.26)*green;
      float reflection=pow(max(0.,dot(n,normalize(view+sun))),13.)*.084;
      color+=vec3(.94,.95,.89)*reflection;
      color=mix(color,col*col*vec3(.225,.241,.20)*(.51+.53*sky),dark);
      gl_FragColor=vec4(haze(color,P),1.);
    }
   `
 })
 const m=new T.Mesh(g,mat)
 m.name='S08 ハート 壁面の植栽'
 m.userData.group=40
 m.onBeforeRender=(renderer,scene,camera)=>{
   const d=camera.position.distanceToSquared(g.boundingSphere.center)
   g.setDrawRange(0,d<69?84:d<153?60:d<390?48:d<1296?36:0)
 }
 m.add(wellPlanting(light))
 return m
}


// 協会1032の8.46秒、studio dodiciの中庭と06OC95882A・883A。
// 柵の内側の細葉と中央の刈込み。水糸、手すり、光源、歩行範囲は編集しない。
function wellPlanting(light){
 const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
 const v=(a,r,y)=>V(Math.cos(a)*r,y,Math.sin(a)*r)
 const apothem=a=>Math.cos(a-.291-Math.round((a-.291)*6/tau)*tau/6)
 // 一つの四辺形に4端点。葉と茎と土の頂点を共通化。肥大しないよう正規化座標。
 const corners=[[],[],[],[]],tones=[],ranges=[]
 let seed=1032846
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function patch(a,b,c,d,t,l){
  for(let i=0;i<4;i++){
   const p=i===0?a:i===1?b:i===2?c:d
   corners[i].push(Math.round(p.x*12288),Math.round(p.y*12288),Math.round(p.z*12288))
  }
  tones.push(Math.round(t[0]*l),Math.round(t[1]*l),Math.round(t[2]*l))
 }
 function stick(a,b,width){
  const dir=b.clone().sub(a).normalize()
  const right=dir.clone().cross(Math.abs(dir.y)>.8?V(1,0,0):V(0,1,0)).normalize().multiplyScalar(width)
  const side=dir.clone().cross(right)
  for(const w of [right,side])patch(a.clone().sub(w),b.clone().addScaledVector(w,-.66),b.clone().addScaledVector(w,.66),a.clone().add(w),[99,88,48],.87)
 }
 // 内外の植付け面の上から茎が出る。中央と外周の間の水と円形の縁は別担当。
 const sub=[61,44,28]
 for(let i=0;i<90;i++){
  const a=.291+tau*(i-7.5)/90,b=a+tau/90
  const ring=(ang,j)=>v(ang,[1.335,1.335,1.719,2.066/apothem(ang),2.066/apothem(ang)][j],[.147,.193,.219,.179,.147][j])
  const bulb=(ang,j)=>v(ang,[.009,.546,.546][j],[.224,.19,.147][j])
  for(let k=0;k<4;k++)patch(ring(a,k),ring(a,k+1),ring(b,k+1),ring(b,k),sub,.76+.32*rnd())
  for(let k=0;k<2;k++)patch(bulb(a,k),bulb(a,k+1),bulb(b,k+1),bulb(b,k),sub,.65+.11*rnd())
 }
 // 区画の面と落水の間。細長い複葉の軸と葉柄の曲がり。見える包絡だけを近似。
 function limit(p){
  const r=Math.hypot(p.x,p.z),t=r*apothem(Math.atan2(p.z,p.x))
  const f=Math.max(1.31/r,Math.min(2.066/t,1))
  p.x*=f;p.z*=f;return p
 }
 function leaf(p,ang,l,dy,w,c,brightness,outer){
  const q=p.clone().add(v(ang,l,dy))
  const u=p.clone().lerp(q,.42),side=v(ang+1.5708,w,w*(rnd()-.54))
  u.y+=l*.135
  const a=u.clone().add(side),b=u.clone().sub(side)
  if(outer){limit(a);limit(b);limit(q)}
  patch(p,a,q,b,c,brightness)
 }
 function fern(i,j){
  const a=i*2.399963+.26*j,outer=2.01/apothem(a)
  const r=1.418+(outer-1.418)*rnd()
  const root=v(a,r,.171),dir=tau*rnd(),x=.082+.158*rnd(),h=.185+.295*rnd(),z=.048+.068*rnd()
  const axis=[root]
  for(let k=1;k<=5;k++){
   const s=k/5
   const q=limit(root.clone().add(v(dir,s*x,h*s+z*4*s*(1-s))))
   stick(axis[k-1],q,.0027);axis.push(q)
  }
  const col=[68+41*rnd(),98+36*rnd(),46+32*rnd()]
  for(let t=0;t<9;t++){
   const f=1.06+t*.478,k=Math.floor(f),p=axis[k].clone().lerp(axis[k+1],f-k)
   const scale=.112*(.57+.49*Math.sin(.38*t))*(.88+.36*rnd())
   for(const side of [-1,1])leaf(p,dir+side*(1.16-.052*t),scale,.06-.098*(t/8)+.062*(rnd()-.56),scale*.102,col,.74+.46*rnd(),true)
  }
  leaf(axis[5],dir,.085,-.026,.011,col,1.09,true)
 }
 // 束の位置と上端は測点の外形に合わせる。枝のつながりと本数は描画近似。
 function hedge(i,j){
  const a=i*2.399963+j*.56,s=rnd()
  const h=.574+1.013*s,d=Math.min(.729,Math.sqrt(Math.max(.01,1-((h-.95)/.694)**2))*.798)*(.81+.173*rnd())
  const root=v(a,.10+.32*rnd(),.17)
  const middle=v(a+.085,.24+.15*rnd(),.394+.26*s)
  const p=v(a-.124,d*.81,h*.85)
  const q=v(a,d,h)
  stick(root,middle,.008);stick(middle,p,.0051);stick(p,q,.0033)
  const col=[96+29*rnd(),102+42*rnd(),24+25*rnd()]
  const strength=.58+.52*s+.25*rnd()
  for(let t=0;t<11;t++){
   const u=p.clone().lerp(q,.066+.093*t)
   const angle=a+2.4*t+.7*rnd()
   leaf(u,angle,.046+.044*rnd(),.019+.065*rnd(),.021,col,strength,false)
   leaf(u,angle+2.95,.05+.043*rnd(),.014+.05*rnd(),.018,col,strength+.081,false)
  }
 }
 for(let j=0;j<3;j++){
  for(let i=0;i<159;i++){fern(i,j);hedge(i,j)}
  ranges.push(tones.length/3)
 }
 const geom=new T.InstancedBufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3))
 geom.setIndex([0,1,2,0,2,3])
 for(let i=0;i<4;i++)geom.setAttribute('p'+i,new T.InstancedBufferAttribute(new Int16Array(corners[i]),3,true))
 geom.setAttribute('tint',new T.InstancedBufferAttribute(new Uint8Array(tones),3,true))
 geom.instanceCount=ranges[2]
 geom.boundingSphere=new T.Sphere(V(-257.3814,.86,-105.541),2.69)
 const mat=new T.ShaderMaterial({
  uniforms:{...light.uniforms},side:T.DoubleSide,
  vertexShader:varying+`
   attribute vec3 p0,p1,p2,p3,tint;
   void main(){
    vec2 w=position.xy;
    vec3 q=mix(mix(p0,p1,w.x),mix(p3,p2,w.x),w.y)*(32767./12288.);
    P=vec3(-257.3814,0.,-105.541)+q;
    U=w;
    col=tint*(.81+.17*w.x+.23*w.y);
    toolNormal=q;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }
  `,
  fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    float r=length(toolNormal.xz);
    float crown=1.-smoothstep(.93,1.21,r);
    float level=mix(smoothstep(.18,.82,P.y),smoothstep(.46,1.73,P.y),crown);
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float light=.64+.47*level+.24*abs(dot(n,sun));
    // 会場の色出力に合わせ、天窓の拡散光が当たる上葉と葉裏に明暗をつける。
    vec3 color=mix(col*col,col,.53+.20*level)*light;
    color+=crown*col*vec3(.126,.052,.013)*smoothstep(.43,1.10,P.y);
    float dark=max(night,after);
    float low=crown*(1.-smoothstep(.55,1.22,P.y))*smoothstep(.24,.49,P.y);
    color=color*mix(vec3(1.),vec3(.41,.45,.37),dark)+low*col*vec3(.146,.054,.012);
    gl_FragColor=vec4(haze(color,P),1.);
   }
  `
 })
 const m=new T.Mesh(geom,mat)
 m.userData.group=40;m.name='S08 ハート 中央の刈込みと内側の細葉'
 m.onBeforeRender=(_r,_s,c)=>{
  const d=c.position.distanceToSquared(geom.boundingSphere.center)
  geom.instanceCount=d<67?ranges[2]:d<149?ranges[1]:d<1296?ranges[0]:0
 }
 return m
}
