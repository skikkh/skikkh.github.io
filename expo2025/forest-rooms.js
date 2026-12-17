// F52　休憩所3。点群に合わせた弧状の女性棟と吹き抜けの男性棟。
// 共用個室は男性棟と一体。救護所棟の既存外壁は残す。
import {roomTool} from './bathhouse-kit.js'
const matrix=[45.7380494,-84.4090333,.0834163903,-.000470781]
function replaces(x,y,z){
 if(x<47||x>70||z< -70||z> -54)return false
 const [X,Z,a,b]=matrix,d=a*a+b*b,u=((x-X)*a+(z-Z)*b)/d,v=((z-Z)*a-(x-X)*b)/d
 return u>168&&u<284&&v>175&&v<257||u>25&&u<184&&v>282&&v<357
}
// 19-1。高い柱4本をつなぐ床組。19-0の救護所と20-0の個室は別。
const beamSet=new WeakMap()
const deckLight=`
    if(venueGroup==19&&abs(P.y-7.947)<.01&&P.x>68.32&&P.x<84.75&&P.z> -74.42&&P.z< -61.43&&abs(n.y)>.98){
      // 竣工写真の乳白色の照り返し。階段塔を照らさない。
      float pool=1.-smoothstep(.0,3.7,length(P.xz-vec2(73.5,-69.3)));
      base=mix(base,vec3(3.2,2.24,1.44)*(.89+.19*pool+.09*sampleGrit.r),duration());
    }`
function liftDeck(mesh){
  if(mesh.userData.group!==19||mesh.userData.label!=='3-19-0')return
  const g=mesh.geometry,p=g.attributes.position,idx=g.index.array,inside=new Set(),outside=new Set()
  const on=i=>Math.abs(p.getY(i)-7.478)<.01&&p.getX(i)>68.32&&p.getX(i)<84.75&&p.getZ(i)>-74.42&&p.getZ(i)<-61.43
  let faces=0
  for(let j=0;j<idx.length;j+=3){
    const i=idx[j],k=idx[j+1],l=idx[j+2],hit=on(i)&&on(k)&&on(l)
    if(hit)faces++
    const s=hit?inside:outside
    s.add(i);s.add(k);s.add(l)
  }
  // 外周壁・柱と頂点を共有していたら既存の高さを保つ。
  if(faces!==56||inside.size!==66)return
  for(const i of inside)if(outside.has(i))return
  // 元の下面は各柱頭に12角の穴がある。側面の同じ輪郭も床まで延ばす。
  const crown=new Set()
  for(const i of inside){
    if([[70.348,-71.975],[72.579,-66.044],[77.013,-68.659],[82.523,-70.87]].some(([x,z])=>Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.18)){
      crown.add(p.getX(i)+','+p.getZ(i))
    }
  }
  if(crown.size!==48)return
  for(const i of outside)if(on(i)&&crown.has(p.getX(i)+','+p.getZ(i)))inside.add(i)
  if(inside.size!==129)return
  for(const i of inside)p.setY(i,7.947)
  p.needsUpdate=true
  let frame
  mesh.addEventListener('added',()=>{
    frame=beamSet.get(mesh.parent)
    if(frame)frame.visible=true
  })
  mesh.addEventListener('removed',()=>{
    if(frame)frame.visible=false
    frame=null
  })
}
function underDeck(kit){
  // 点群の下面に通った交差梁・柱間梁と外縁へのつなぎ。幅は近似。
  const a=[70.348,-71.975],b=[72.579,-66.044],c=[77.013,-68.659],d=[82.523,-70.87]
  const lines=[[a,b],[a,c],[b,c],[c,d],[d,[82.66,-65.95]],[c,[79.427,-66.844]],[b,[69.97,-66.044]],[a,[68.401,-71.975]],[a,[70.154,-74.327]],[b,[72.703,-64.44]],[c,[76.925,-71.507]],[c,[77.174,-65.291]],[d,[82.541,-72.965]],[d,[84.66,-71.137]]]
  for(const [i,[p,q]]of lines.entries()){
    const depth=Math.hypot(q[0]-p[0],q[1]-p[1])
    const end=i<4?q:kit.mix(p,q,1-.134/depth)
    // 底を同一面で重ねない。低い方は柱頭に接続。
    const y=7.477-.0015*i,color=i<3?0x484b54:0x9999a4
    kit.strip(p,end,y+.054,7.952,.105,color,'上屋の梁')
    kit.strip(p,end,y,y+.057,.227,color,'上屋の梁')
  }
}
export const forestRooms={groups:[19,20],replaces,build,cut:liftDeck,finish:deckLight}
function build(scene,light,ground){
 const kit=roomTool(scene,light,ground,'休憩所3・森の中の三棟',[225,299],25,matrix)
 const {wall,plank,doors,deck,pt,to,from,pipe,basins,urinals,surface,shift,mix}=kit
 const pale=0xe0dede,pink=0xc68478,lilac=0xd3b8e3,black=0x282527,green=0x53836a,yellow=0xb99c35
 const xy=([x,z])=>[5.585+x*.4745,165.69+z*.4745]
 const pts=A=>A.map(xy)
 const blend=(p,q,n)=>Array.from({length:n+1},(_,i)=>mix(p,q,i/n))
 function figures(line,side,target,type){
   for(let i=1;i<line.length;i++){
     const p=line[i-1],q=line[i],c=mix(p,q,.5),w=type==='all'?.132:.145
     const at=(v,h)=>pt(shift(c,q,side,v),h)
     for(const s of type==='all'?[-1,1]:[0]){
       const a=s*(w+.014)
       const female=type==='women'||s===1
       const shape=L=>{const v=L.map(([x,y])=>at(a+x*w,.07+y*w));surface(v,v.slice(2).flatMap((_,j)=>[0,j+1,j+2]),target)}
       shape(Array.from({length:18},(_,i)=>[.6*Math.cos(i*Math.PI/9),6+.6*Math.sin(i*Math.PI/9)]))
       shape([[-.46,5.2],[.46,5.2],[female?1:.51,2],[female?-1:-.51,2]])
       for(const f of [-1,1]){
         shape([[.08*f,0],[.42*f,0],[.42*f,2.13],[.08*f,2.13]])
         shape([[.47*f,5.2],[.78*f,5.1],[(female?1.24:.89)*f,3],[(female?.93:.56)*f,3]])
       }
     }
   }
 }
 // 女性個室の扉12か所と弧状庇。平面図上の折れ点ごとに板を分ける。
 const front=pts([[61,328],[94,342],[117,347],[141,349],[164,349],[186,347],[209,339],[231,330],[253,319],[276,302],[292,290],[313,270],[341,256]])
 const back=pts([[37,374],[80,391],[108,397],[140,401],[173,401],[210,394],[239,383],[272,366],[299,347],[330,323],[362,304]])
 wall([front[0],...back,front.at(-1)],pale,2.55,.125,null,true)
 doors(front,0xccc9bc,0xd6d2cb,2.55)
 figures(front,-.033,lilac,'women')
 deck([...front,...back.slice().reverse()],2.55,2.688,pale)
 const canopy=pts([[103,312],[144,318],[182,315],[217,303],[249,283],[284,255],[317,245],[337,238]])
 for(let i=1;i<canopy.length;i++){
   const A=canopy[i-1],B=canopy[i]
   plank(A,B,pink,1.327,3.63,3.552)
 }
 for(const i of [0,3,6,7]){
   const a=canopy[i]
   pipe(pt(a,0),pt(a,3.56),.045,0xd4bfc0)
   kit.collide(to(a),to(mix(a,canopy[i===7?6:i+1],.014)),.087)
 }
 basins(pts([[357,256],[375,251],[392,247],[410,243]]))
 // 男性棟は白い内壁、上部の採光面と傾斜した枠をそれぞれ独立させる。
 const loc=(u,v)=>[200+(v+u)/.118,208+(v-u)/.118]
 const outline=A=>A.map(([x,z])=>loc(x,z))
 const arc=Array.from({length:33},(_,i)=>{
   const t=(135+i*180/32)*Math.PI/180
   return [200+29.62*Math.cos(t),208+29.62*Math.sin(t)]
 })
 const upper=p=>4.684+.0295*(p[1]-p[0]-8)
 const A=arc[0],B=arc.at(-1),C=xy([488,82]),D=xy([444,125]),E=xy([408,87]),F=xy([392,106])
 wall([F,...arc,C],pale,2.34,.133,null,true)
 wall([E,D,C],pale,2.34,.131,null,true)
 const face=(p,q,y1,y2,r1,r2,col,mat)=>surface([pt(p,y1),pt(q,y2),pt(q,r2),pt(p,r1)],[0,1,2,0,2,3],col,mat)
 for(let i=1;i<arc.length;i++){
   const p=arc[i-1],q=arc[i]
   const a=upper(p),b=upper(q)
   face(p,q,2.34,2.34,a,b,0xbfc5ca,'採光面')
   pipe(pt(p,a),pt(q,b),.047,pale)
   if(i%4===1)pipe(pt(p,2.33),pt(p,a),.04,pale)
 }
 // 現地断面。高い黒の端面から半透明の斜面が手前に下がる。
 const rib=(i)=>loc(-2.49+i*.637,1.17+(i*.095))
 for(let i=0;i<8;i++){
   const a=arc[i*4],L=mix(A,B,i/8),R=mix(A,B,(i+1)/8)
   const r=rib(i),s=rib(i+1)
   const y=p=>upper(p)-.61
   face(L,R,upper(L),upper(R),y(L),y(R),0xe2dddd,'採光面')
   surface([pt(L,upper(L)),pt(R,upper(R)),pt(s,y(R)),pt(r,y(L))],[0,1,2,0,2,3],0xbec5c7,'採光面')
   pipe(pt(r,y(L)),pt(s,y(R)),.034,pale)
   pipe(pt(L,upper(L)),pt(r,y(L)),.04,pale)
   if(i>0)pipe(pt(a,upper(a)-.07),pt(L,upper(L)-.07),.046,pale)
 }
 face(A,rib(0),2.2,2.2,upper(A),upper(A)-.61,black)
 face(A,F,.019,.019,upper(A),upper(F),0xc7b14b)
 face(B,C,2.339,2.339,upper(B),2.71,0xbcc8ce)
 pipe(pt(A,upper(A)),pt(B,upper(B)),.061,pale)
 pipe(pt(B,upper(B)),pt(C,2.71),.043,pale)
 for(let i=0;i<8;i++)urinals(arc[4*i],arc[4*i+4],1,.031)
 urinals(D,E,2,.078)
 deck([...arc,C,D,E,F],0,.022,0xdfdcda)
 // 共用個室5室。屋外洗面と二つの入口わきの仕切り。
 const line=blend(loc(.654,3.03),loc(4.85,3.03),5)
 wall(outline([[.654,4.62],[.654,3.03]]),black,2.68,.132,null,true)
 wall(outline([[4.9,1.98],[2.68,1.98]]),black,2.68,.131,null,true)
 wall([D,xy([430,112]),xy([406,136])],yellow,2.48,.131,null,true)
 wall(outline([[-.14,2.01],[1.68,2.01]]),green,2.68,.12,null,true)
 doors(line,0x313131,black,2.68)

 deck(outline([[-.13,2.01],[4.9,2.01],[4.9,4.62],[-.13,4.62]]),.011,.028,0xd4cbbe)
 deck(outline([[-.13,2.01],[4.9,2.01],[4.9,4.62],[-.13,4.62]]),2.68,2.729,0xcdcfce)
 // 地表の緑・黒の境界と高さ1.2mの反射から得た外壁・通路。
 const faceA=outline([[-.14,4.62],[1.96,4.62]])
 const faceB=outline([[1.96,4.62],[4.9,4.62],[4.9,1.98]])
 wall(faceA,green,2.77,.103,null,true)
 wall(faceB,black,2.77,.103,null,true)
 wall(outline([[-.14,3.96],[-.14,4.62]]),green,2.77,.11,null,true)
 wall(outline([[-.14,2.99],[-.14,1.34],[-1.27,1.34],[-1.27,3.27]]),green,2.77,.102,null,true)
 plank(loc(-.14,3),loc(-.14,3.96),green,.11,2.77,2.11)
 deck(outline([[-.14,1.93],[4.9,1.93],[4.9,4.62],[-.14,4.62]]),2.735,2.796,0xa8aaaa)
 figures(faceA,.06,0xe8eae7,'all')

 basins(pts([[439,179],[428,168],[417,157]]))
 wall(outline([[-2.49,1.17],[-2.49,2.08],[-1.27,2.08],[-1.27,1.17],[-2.49,1.17]]),yellow,2.48,.131,null,true)
 const passage=outline([[-2.49,2.08],[-1.27,2.08]])
 figures(passage,.084,0xf1eddb,'men')
 const yellowLine=0xebc578,ink=0xb4624b
 // 色と折れ点は森地表・森女地表の抽出結果から。
 deck(outline([[-5,-1.18],[-2.4,-1.18],[-2.4,.03],[4.96,.03],[4.96,4.7],[10,4.7],[10,6.62],[4.2,6.62],[.2,7.69],[-2.94,6.69],[-6.45,6.89],[-7.12,4.34],[-6.2,1.52],[-4.8,1.42]]),0,.013,0x38363c,'舗装')
 deck([[19,278],[44,290],[74,299],[108,297],[132,273],[163,245],[171,218],[187,218],[183,264],[155,285],...front.slice().reverse(),[20,312]],0,.014,0x38363c,'舗装')
 const guide=(p)=>wall(p,yellowLine,.023,.274,.015,false)
 guide(outline([[-5.11,-1.18],[-3.94,-1.18],[-3.94,2.75],[-2.57,2.75],[-2.57,5.22],[-.59,5.22],[-.59,3.7],[.04,3.7]]))
 guide([[103,304],[111,286],[122,265],[136,246],[157,229],[169,222]])
 guide(outline([[-6.9,6.06],[-2.57,5.22]]))
 const strokes={A:[[[0,1],[.5,0],[1,1]],[[.2,.65],[.8,.65]]],L:[[[0,0],[0,1],[1,1]]],M:[[[0,1],[0,0],[.5,.65],[1,0],[1,1]]],E:[[[1,1],[0,1],[0,0],[1,0]],[[0,.5],[.91,.5]]],N:[[[0,1],[0,0],[1,1],[1,0]]],W:[[[0,0],[.26,1],[.5,.41],[.74,1],[1,0]]],O:[[[.24,0],[.76,0],[1,.19],[1,.81],[.76,1],[.24,1],[0,.81],[0,.19],[.24,0]]],R:[[[0,1],[0,0],[.73,0],[1,.16],[1,.4],[.73,.53],[0,.53]],[[.57,.53],[1,1]]],S:[[[1,.14],[.76,0],[.23,0],[0,.18],[0,.37],[1,.64],[1,.82],[.79,1],[.21,1],[0,.9]]],T:[[[0,0],[1,0]],[[.5,0],[.5,1]]]}
 const text=(title,o,t,scale)=>{
   for(let i=0;i<title.length;i++)for(const seg of strokes[title[i]]||[]){
     const points=seg.map(([a,b])=>shift(o,t,b*scale,scale*(i*.852+.598*a)))
     wall(points,ink,.021,scale*.11,.016,false)
   }
 }
 text('REST ROOMS',loc(2.51,5),loc(7,5),.904)
 text('ALL',loc(-2.12,4.39),loc(0,4.39),.612)
 text('MEN',loc(-3.71,1.04),loc(-3.71,3.6),.536)
 text('WOMEN',[114,279],[126,262],.615)
 deck(outline([[.86,5.4],[1.7,4.88],[1.7,5.2],[2.23,5.2],[2.23,5.62],[1.7,5.62],[1.7,5.94]]),.016,.023,ink)

 // 救護所棟の南西角。黒い正面二枚を既存の壁面より外側に出す。
 const a=[372.1,360.5],b=[356.2,403.4]
 wall([a,b],black,2.473,.104,null,true)
 const access=blend(a,b,2)
 for(let j=1;j<access.length;j++){
   const p=access[j-1],q=access[j],x=shift(mix(p,q,.21),q,.066),z=shift(mix(p,q,.79),q,.066)
   plank(x,z,0x51484c,.036,2.175,.045)
   const m=mix(x,z,.5),g=(t,h)=>pt(shift(m,z,.025,t),h)
   const loop=Array.from({length:19},(_,j)=>g(.176*Math.cos(j*Math.PI/9),1.14+.176*Math.sin(j*Math.PI/9)))
   for(let i=1;i<loop.length;i++)pipe(loop[i-1],loop[i],.014,pale,'普通',5)
   const P=[[-.076,1.478],[-.042,1.213],[.151,1.213],[.237,1.062],[.292,1.088]]
   for(let i=1;i<P.length;i++)pipe(g(...P[i-1]),g(...P[i]),.024,pale,'普通',6)
   pipe(g(-.08,1.53),g(-.08,1.543),.047,pale,'普通',12)
 }
 // 19-2。TOTO 2590の男性入口、屋外手洗い、身繕いの鏡上。
 // 台座は壁側へ少し入れる。発光面の外へは出さない。
 const lip=(a,b,h,w,kind='鏡上灯')=>plank(loc(...a),loc(...b),0xfff6e5,w,h+.018,h-.018,false,kind)
 plank(loc(-.095,.171),loc(-.120,1.04),0xb8b4aa,.103,2.206,2.151)
 lip([-.161,.19],[-.185,1.021],2.164,.034)
 plank(loc(-1.352,2.256),loc(-1.352,3.11),0xb8b4aa,.093,2.426,2.371)
 lip([-1.412,2.274],[-1.412,3.092],2.384,.032)
 // 緑色の身繕いコーナー。壁面の灯具は昼の取材写真。夜の発光量は留保。
 plank(loc(-1.104,1.422),loc(-.305,1.422),0xaebbb0,.094,2.342,2.287)
 lip([-1.087,1.481],[-.322,1.481],2.3,.032,'普通')
 // 鏡上灯の直下。壁に接する円盤。鋼板の既存の反射を共有。
 const mirror=(a,b,h,r)=>pipe(pt(loc(...a),h),pt(loc(...b),h),r,0x929898,'鋼板',r>.22?24:16)
 mirror([-.045,.603],[-.104,.602],1.49,.286)
 for(const v of [2.39,3.014])mirror([-1.31,v],[-1.354,v],1.486,.149)
 for(const u of [-.962,-.444])mirror([u,1.375],[u,1.42],1.565,.142)
 underDeck(kit)
 const o=kit.end()
 const beams=o.group.children.find(m=>m.name==='上屋の梁')
 beamSet.set(scene,beams)
 beams.visible=false
 beams.material.fragmentShader=beams.material.fragmentShader.replace('if(any(isnan(result))',`
   result+=base*vec3(.91,.754,.65)*duration()*(.23+.75*max(0.,n.y+.58));
   if(any(isnan(result))`)
 for(const m of o.group.children){
   const source=m.name==='鏡上灯'
   if(!source&&m.name!=='普通')continue
   const mat=m.material
   // 外向きの二つの照明だけ。夜は近接する壁と器具に限定し、背面に抜けないようにする。
   const reflect=source?`
    result+=power*vec3(3.21,2.63,1.89)*(1.-smoothstep(22.,41.,dist));
   `:`
    if(power>.001&&P.y>.14&&P.y<2.684&&P.x>60.45&&P.x<64.09&&P.z> -67.25&&P.z< -63.31){
      vec2 offsetF=P.xz-vec2(62.51925,-67.15258);
      float uF=dot(offsetF,vec2(.70329,-.71128));
      float vF=dot(offsetF,vec2(.71128,.70329));
      float reachF=1.-smoothstep(21.,47.,dist);
      // 黄色の内壁と左右の袖。u軸が入口から奥へ、v軸が共用側へ。
      if(uF< -.041&&uF> -2.59&&vF> -.083&&vF<1.199&&P.y<2.42){
        vec3 rayF=vec3(max(.0,-.173-uF),max(.0,abs(vF-.605)-.413),P.y-2.164);
        float zoneF=(1.-smoothstep(1.92,2.56,-uF))*(1.-smoothstep(2.23,2.42,P.y));
        result+=vec3(.63,.386,.081)*(.58+.43*base)*power*zoneF*reachF/(1.+2.96*dot(rayF,rayF));
      }
      // 屋外手洗い2台。緑の仕切り裏には照射しない。
      if(uF< -1.298&&uF> -2.38&&vF>2.044&&vF<3.294){
        vec3 rayF=vec3(max(.0,-1.415-uF),max(.0,abs(vF-2.683)-.411),P.y-2.384);
        float sideF=1.-smoothstep(.76,1.,-1.298-uF);
        result+=vec3(.504,.445,.367)*(.811+.13*base)*power*sideF*reachF/(1.+3.87*dot(rayF,rayF));
      }
    }
   `
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',reflect+'if(any(isnan(result))')
 }
 const panels=o.group.children.find(m=>m.name==='採光面').material
 panels.fragmentShader=panels.fragmentShader.replace('if(any(isnan(result))','result+=vec3(.238,.239,.247)*(1.-after);if(any(isnan(result))')
 o.passage=(x,z)=>{
   if(x<47||x>70||z< -70||z> -54)return false
   const [u,v]=from(x,z)
   const a=(u-v+8)*.059,b=(u+v-408)*.059
   if(a>-.38&&a<5&&b>1.98&&b<3.024)return true
   return Math.hypot(u-200,v-208)<30.6||u>175&&u<240&&v>223&&v<261||u>230&&u<285&&v>197&&v<248
 }
 return o
}
