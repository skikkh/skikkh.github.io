// 045 COMMONS-C、Daichi18/19、06OC95883B/C。外壁は金属調の窯業系サイディング。
import * as T from './lib/three.module.min.js'
export function commonsCorners(meshes,light,scene){
 const source=meshes.find(o=>o.userData.label===(scene?'2-1-0':'3-37-2'))
 if(!source||meshes.some(m=>m.name==='添付11 コモンズC側壁'))return
 const g=source.geometry,I=g.index.array,p=g.attributes.position
 if(scene?p.count!==204||I.length!==450:p.count!==6392||Math.abs(p.getX(12)+160)>4)return
 const P=[],C=[],U=[],J=[],cut=[]
 const V=(...a)=>new T.Vector3(...a)
 const W=[-157.363,-105.13,-.08285,.99656],E=[-102.862,-100.679,-.08285,.99656],B=[-160.204,-70.95,.99656,.08285]
 const iron=0x454549,gray=0x696868,stone=0x535962,steel=0xa6a5a5
 let ax=W
 function v(q,col,tag){
  const [x,z,u,r]=ax
  P.push(q.x,q.y,q.z);C.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255)
  U.push((q.x-x)*u+(q.z-z)*r,tag)
 }
 function face(t,col,k=0){
  const j=P.length/3
  for(const a of t)v(a,col,k)
  J.push(j,j+1,j+2)
  if(t.length===4)J.push(j,j+2,j+3)
 }
 const q=(u,y,d)=>V(ax[0]+u*ax[2]-(ax===E?-1:1)*d*ax[3],y,ax[1]+u*ax[3]+(ax===E?-1:1)*d*ax[2])
 function box(u,y,d,w,h,b,c,k=0){
  const t=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,l])=>q(u+w*.5*s,y+h*.5*l,d+b/2))
  const l=t.map(v=>v.clone().add(q(0,0,-b).sub(q(0,0,0))))
  face(t,c,k)
  for(let i=0;i<4;i++)face([t[i],l[i],l[(i+1)%4],t[(i+1)%4]],c)
 }
 // 原版の側壁だけを一対一で置換。小窓・開口は元の欠込みを残す。
 if(scene){
  // 携帯の遠景では側面が4枚一体になる。先に設置した正面の共有端を読んで継ぐ。
  for(let j=216;j<228;j+=3){
   const tri=[I[j],I[j+1],I[j+2]].map(i=>V().fromBufferAttribute(p,i))
   if(tri.some(t=>t.x> -157.1||t.x< -160.4))return
   for(const t of tri)if(t.y<.2)t.y=-.025
   cut.push(j);face(tri,stone,1)
  }
 }else for(let j=0;j<I.length;j+=3){
  const i=I[j],a=I[j+1],b=I[j+2],lo=Math.min(i,a,b),hi=Math.max(i,a,b)
  if(i===a||a===b||b===i)continue
  if(lo>=12&&hi<=27)ax=W
  else if(lo>=172&&hi<=187)ax=E
  else if(lo>=68&&hi<=83||lo>=4&&hi<=7)ax=B
  else if(lo>=28&&hi<=31||lo>=96&&hi<=99||lo>=132&&hi<=135||lo>=148&&hi<=151||lo>=8&&hi<=11||lo>=108&&hi<=111){
   // 開口部の元の面は室内側へ移す
   ax=lo===28||lo===96?W:lo===132||lo===148?E:B
   const offset=q(0,0,-.024).sub(q(0,0,0))
   face([i,a,b].map(h=>V().fromBufferAttribute(p,h).add(offset)),iron)
   cut.push(j);continue
  }else continue
  face([i,a,b].map(h=>V().fromBufferAttribute(p,h)),stone,1)
  cut.push(j)
 }
 if(cut.length!==(scene?4:58))return
 function opening(u,w,h0,h,window=false){
  const y=h0+h/2
  for(const x of [u,u+w])box(x,y,.021,.062,h+.045,.117,window?steel:iron)
  for(const a of [h0,h0+h])box(u+w/2,a,.034,w,.067,.125,window?steel:iron)
  for(let j=0;j<2;j++){
   const x=u+w*(.25+.5*j)
   box(x,y,.002,w*.5-.053,h-.064,.026,window?0x939eaa:gray,window?2:0)
   if(!window){
    for(const y1 of [.25,h-.29])box(x+(j-.5)*(w/2-.116),y1,.04,.032,.169,.042,steel)
    const a=u+w*.5+(j-.5)*.272
    box(a,1.08,.099,.028,.336,.033,steel)
    for(const b of [.923,1.233])box(a,b,.057,.031,.026,.093,iron)
   }
  }
  box(u+w/2,y,.037,.045,h,.092,window?steel:iron)
 }
 for(const side of scene?[W]:[W,E]){
  ax=side
  box(17.12,7.418,.032,34.96,.245,.079,gray)
  box(.023,3.671,.032,.068,7.264,.084,gray)
  const [a,b]=side===W?[24.07,27.38]:[24.145,27.29]
  box(a/2,.074,.019,a,.107,.06,iron)
  box((34.3+b)/2,.074,.019,34.3-b,.107,.06,iron)
  opening(side===W?11.22:7.57,1.835,5.405,1.199,true)
  opening(a,b-a,0,side===W?3.491:3.609)
 }
 if(!scene){
 ax=B
 for(const [x,y]of [[0,8],[12.722,28],[30,51.45],[53.2,54.7]])box((x+y)/2,.073,.045,y-x,.106,.069,iron)
 box(27.36,7.418,.046,54.71,.246,.073,gray)
 opening(8,4.71,0,3.501)
 opening(51.45,1.68,0,3.607)
 // 背面中央は点群で暗部と上端を確認。開閉機構は不確定。
 opening(27.60,1.68,0,3.59)
 }
 ax=W
 if(scene){
 box(1.134,2.18,.112,.077,3.789,.103,iron)
 box(4.238,.332,.112,6.28,.081,.098,iron)
 for(const y of [.42,1.64,2.85,3.78])box(1.134,y,.102,.137,.038,.168,steel)
 for(const x of [1.55,3.48,5.46,7.17])box(x,.332,.121,.039,.122,.129,steel)
 box(4.288,1.32,.03,.221,.215,.038,0xd1cfc9)
 }else{
  // 会期の西面。二本の管は別々に曲がる。面内の標本と遠景は既設を使う。
  for(const sign of [-1,1]){
   const x=1.134+.047*sign,h=.332+.044*sign,R=.051
   let last=-1
   function ring(u,y,a){
    const j=P.length/3
    for(let i=0;i<8;i++){
     const t=i*Math.PI/4,r=.023*Math.cos(t)
     v(q(u+r*Math.cos(a),y+r*Math.sin(a),.082+.023*Math.sin(t)),0x20252c,0)
     if(last>=0){
      const k=(i+1)%8
      J.push(last+i,last+k,j+k,last+i,j+k,j+i)
     }
    }
    last=j
   }
   ring(x,4.074,0)
   for(let i=0;i<=3;i++){
    const a=i*Math.PI/6
    ring(x+R*(1-Math.cos(a)),h+R*(1-Math.sin(a)),a)
   }
   ring(7.378,h,Math.PI/2)
  }
  for(const y of [.52,1.67,2.78,3.82])box(1.134,y,.056,.167,.023,.119,steel)
  for(const x of [1.302,2.38,3.454,4.528,5.482,7.17])box(x,.332,.056,.024,.155,.119,steel)
  // 作品脇の銘板。右端の白い板は正面70-0、70-1。判読できない文字は描かない。
  box(4.288,1.32,.023,.218,.218,.032,0x929599)
  box(4.288,1.32,.041,.207,.207,.006,0xeeeeef)
  ax=[-102.8622,-100.67944,-.9966841,-.0813677]
  box(54.272,1.584,.014,.46,.352,.035,0xaeb2b5)
  box(54.272,1.584,.033,.446,.338,.006,0xe4e6e6)
  ax=W
 }
 // 専用の絵は複製せず、壁面作品の範囲の測色標本だけを薄い面に集約。
 const zones=[[1.56,0.36,14520981],[1.8,0.36,14584720],[1.8,0.84,13668759],[1.8,1.32,4804447],[2.04,0.36,5517623],[2.04,0.6,9198690],[2.04,0.84,7752804],[2.28,0.84,3554122],[2.28,1.08,4541532],[2.28,1.56,7421766],[2.28,2.04,6311775],[2.28,2.28,4277334],[2.28,2.76,6569800],[2.52,1.8,6959420],[2.52,2.04,5652564],[2.52,2.76,6829635],[2.52,3.0,5911098],[2.76,1.32,4409945],[2.76,1.8,11432570],[2.76,2.04,11431032],[2.76,2.52,12481152],[2.76,2.76,10046561],[2.76,3.0,8604246],[3.0,1.08,4738912],[3.0,1.56,9860740],[3.0,2.04,6966102],[3.0,2.28,9918821],[3.0,2.52,9591142],[3.0,2.76,4539229],[3.0,3.0,4408409],[3.24,1.08,6055548],[3.24,2.76,5131621],[3.48,0.84,9463407]]
 const start=P.length/3
 for(let j=0;j<=36;j++)for(let i=0;i<=36;i++){
  const u=1.02+.09*i,h=.09*j+.14
  let r=0,g=0,b=0,s=0
  for(const [x,y,c]of zones){
   const a=Math.exp(-((u-x)**2+(h-y)**2)*67)
   r+=a*(c>>16);g+=a*((c>>8)&255);b+=a*(c&255);s+=a
  }
  const weight=.21
  const color=(Math.round((Math.min(r*1.36,248*s)+83*weight)/(s+weight))<<16)+(Math.round((Math.min(g*1.28,245*s)+89*weight)/(s+weight))<<8)+Math.round((Math.min(b*1.43,250*s)+91*weight)/(s+weight))
  const pos=q(u,h,.01)
  v(pos,color,0)
  if(i&&j&&s>.105){
   const k=start+j*37+i
   J.push(k-38,k-37,k,k,k-1,k-38)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(name,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 const hook='vec3 base=tint*col;'
 mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
   if(U.y>.5&&U.y<1.5){
    vec2 q=vec2(U.x,P.y);
    vec2 pitch=vec2(3.03,.455);
    vec2 px=max(fwidth(q),vec2(.001));
    vec2 seam=abs(fract((q-vec2(0.,.121))/pitch+.5)-.5)*pitch;
    vec2 grooves=(1.-smoothstep(vec2(.001),vec2(.005)+px,seam))*min(vec2(1.),vec2(.013,.005)/px);
    vec2 noiseQ=vec2(q.x*9.8,q.y*30.5);
    float mineral=(sin(noiseQ.x+sin(noiseQ.y))*cos(1.87*noiseQ.y+sin(2.57*noiseQ.x))+sin(noiseQ.y*2.51-.89*noiseQ.x))*.019;
    base*=.94+.006*sin(q.x*.87+q.y*11.2)+mineral*(1.-smoothstep(.012,.048,max(px.x,px.y)))-.37*max(grooves.x,grooves.y);
    gloss=.021;
   }else if(U.y>1.5){
    vec3 ray=reflect(-view,n);
    base=mix(vec3(.27,.306,.318),vec3(.61,.686,.747),smoothstep(-.16,.32,ray.y));
    gloss=.139;
   }`)
 // 奥の荒い影地図の格子が出る角度に限り、平板の直射項を面の向きから評価。
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(U.y>.5&&U.y<1.5){
   float farPanel=smoothstep(18.,41.,dist)*(1.-max(after,night));
   vec3 ambient=vec3(.49,.514,.558)-vec3(.04,.10,.05)*dusk;
   vec3 matte=base*(ambient+vec3(.482,.463,.422)*lambert)*( .77+.23*smoothstep(0.,1.3,P.y));
   result=mix(result,matte,farPanel);
  }
 `+end)
 const out=new T.Mesh(geo,mat);out.name='添付11 コモンズC側壁';out.userData.group=37
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true;meshes.push(out)
 if(scene)scene.add(out)
}
export function commonsSideBlocked(x,z){
 if(x< -160.75||x> -102.45||z< -105.6||z> -65.92)return false
 const d=(z+105.13)*.99656-(x+157.363)*.08285,u=(z+105.13)*.08285+(x+157.363)*.99656
 if(d>-.1&&d<34.38&&(Math.abs(u)<.286||Math.abs(u-54.697+.00249*d)<.264))return true
 return u>-.08&&u<54.73&&Math.abs(d-34.296)<.252
}
