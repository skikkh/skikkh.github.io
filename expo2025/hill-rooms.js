// F42 休憩所4。鉄筋屋根の端に並ぶトイレ、祈祷室と授乳室の外側。
import {roomTool} from './bathhouse-kit.js'
import {bars} from './hill-vault.js'
import {LEVEL} from './ext-d-hill-level.js'
const matrix=[71.2760415,-112.202827,.00451563765,-.0505671531]
function expose(pos){
 let k=0
 const [X,Z,a,b]=matrix,d=a*a+b*b
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)-X,z=pos.getZ(i)-Z,y=pos.getY(i)
   if(x<9||x>26||z< -27||z>2)continue
   const u=(x*a+z*b)/d,v=(z*a-x*b)/d
   // 実物は壁の上端がそのまま屋根（410-1、411-3）。
   // 元の形は壁から張り出した板だけなので、丸ごと地下へ下げ、屋根は壁の外形どおりに作り直す。
   if(u>8&&u<512&&v>195&&v<470&&(y>2.594||u>20&&u<499&&v>205&&v<430)){pos.setY(i,-3);k++}
 }
 if(k)pos.needsUpdate=true
 return k
}
export const hillRooms={groups:[19],expose,build}
function build(scene,light,ground){
 const kit=roomTool(scene,light,(x,z)=>ground(x,z)-LEVEL,'休憩所4・鉄筋の丘のトイレ',[254,298],32,matrix)
 const {wall,plank,doors,deck,urinals,mix,from,pipe,pt,shift}=kit
 const earth=0xa89e96,navy=0x263143,dark=0x342927,inside=0x38312e,lime=0xcfc2b6
 const slab=(P,c=earth)=>wall(P,c,2.6,.146,0,true,c===earth?'土壁':'室内')
 const lit=(a,b,n)=>{
   for(let i=0;i<n;i++){
     const m=mix(a,b,(i+.5)/n)
     plank(m,kit.shift(m,b,0,.084),0xffecd2,.085,2.456,2.436,false,'灯')
   }
 }
 const opening=(p,q)=>plank(p,q,earth,.147,2.6,2.117,false,'土壁')
 const seq=(p,q,n)=>Array.from({length:n+1},(_,i)=>mix(p,q,i/n))
 const inner=(p,q,n)=>doors(seq(p,q,n),dark,inside,2.467,'室内',.74)
 function floor(p){
   deck(p,0,.015,lime,'室内')
   deck(p,2.46,2.584,dark,'室内')
 }
 // F42 の手洗い。図の矩形に合わせた天板・くぼみと、壁側から手前に向く水栓。
 function counter(a,b){
   const div=seq(a,b,3),depth=7*kit.k-.073
   plank(a,b,0xece6de,depth*2,.689,.678,false,'室内')
   for(let j=0;j<3;j++){
     const p=div[j],q=div[j+1],center=mix(p,q,.5)
     const w=Math.hypot(p[0]-q[0],p[1]-q[1])*kit.k*.5
     const at=(u,v,h)=>pt(shift(center,q,v,u),h)
     const ring=(x,z,y)=>[at(-x,-z,y),at(x,-z,y),at(x,z,y),at(-x,z,y)]
     const rings=[ring(w,depth,.689),ring(w,depth,.818),ring(.207,.176,.818),
                  ring(.194,.164,.804),ring(.164,.124,.726),ring(.016,.016,.717)]
     const faces=[]
     for(let k=0;k<rings.length-1;k++)for(let i=0;i<4;i++){
       if(!k&&(i===1&&j<2||i===3&&j>0))continue
       const l=k*4+i,r=k*4+(i+1)%4
       faces.push(l,l+4,r,r,l+4,r+4)
     }
     kit.surface(rings.flat(),faces,0xece6de)
     pipe(at(0,0,.016),at(0,0,.715),.027,0x96918b,'鋼板')
     pipe(at(0,0,.713),at(0,0,.72),.024,0x827c74,'鋼板')
     pipe(at(0,.219,.818),at(0,.219,.966),.016,0x95918c,'鋼板')
     pipe(at(0,.219,.966),at(0,.072,.966),.016,0x95918c,'鋼板')
     kit.collide(kit.to(p),kit.to(q),depth*2)
   }
 }
 // 西側の列。小便器七台と奥の四室。
 slab([[24,306],[24,266],[145,266],[145,302],[163,302]])
 slab([[24,324],[24,341],[61,341],[61,387]])
 opening([24,306],[24,324])
 floor([[24,266],[145,266],[145,341],[24,341]])
 slab([[145,302],[145,341],[61,341]],dark)
 slab([[76,341],[76,305]],dark)
 inner([76,305],[145,305],4)
 urinals([33,266],[138,266],7,.072)
 // 西側の男子室。入口側一台だけに床固定の手すり。上の光点は器具列の軸に合わせる。
 const rail=(x,y,z)=>pt([40.5+x/kit.k,266+z/kit.k],y)
 function tube(a,b,r=.016){pipe(rail(...a),rail(...b),r,0xb1aaa5,'鋼板',10)}
 for(const sign of [-1,1]){
   const x=.305*sign
   const footprint=z=>kit.to([40.5+x/kit.k,266+z/kit.k])
   kit.collide(footprint(.213),footprint(.561),.032)
   tube([x,.015,.213],[x,.042,.213],.045)
   tube([x,.042,.213],[x,1.076,.213])
   tube([x,1.076,.213],[x-sign*.038,1.114,.213])
   tube([x,.687,.213],[x,.687,.493])
   tube([x,.823,.213],[x,.823,.493])
   const arc=i=>[x,.755-.068*Math.cos(i*Math.PI/6),.493+.068*Math.sin(i*Math.PI/6)]
   for(let i=0;i<6;i++)tube(arc(i),arc(i+1))
 }
 tube([-.267,1.114,.213],[.267,1.114,.213])
 for(let i=0;i<7;i++){
   const p=z=>pt([40.5+15*i,266+z/kit.k],1.727)
   pipe(p(.071),p(.109),.059,0x443832,'鋼板',10)
   pipe(p(.108),p(.116),.042,0xffdfae,'灯',10)
 }
 counter([30,334],[71,334])
 lit([37,295],[141,295],4)
 // 共用・バリアフリー・カームダウン室の外扉。
 for(const [p,q]of [[61,81],[81,100],[100,149],[149,198],[198,225],[225,251]])doors([[p,387],[q,387]],earth,earth,2.6,'土壁',.865)
 slab([[251,387],[281,387],[281,381]])
 slab([[281,354],[281,341],[352,341]])
 doors([[281,354],[281,381]],earth,earth,2.6,'土壁',.885)
 // 祈祷・授乳とおむつ替えスペースの外形。入口2つの前室は、紺の壁とコンクリートの床（410番、来場者の写真）。その奥は未確認。
 opening([189,224.17],[189,245.83]);opening([163,302],[183.5,302])
 slab([[190.5,223],[215,223],[215,248],[190.5,248]],navy);floor([[190,223],[215,223],[215,248],[190,248]])
 slab([[164,303.5],[164,330],[184,330],[184,303.5]],navy);floor([[164,303],[164,330],[184,330],[184,303]])
 slab([[183.5,302],[191,302],[225,302],[225,341],[145,341]])
 slab([[225,302],[225,257],[189,257],[189,245.83]])
 slab([[189,224.17],[189,212],[490,212],[490,377],[406,377],[406,373]])
 slab([[352,341],[364,341],[364,305],[406,305],[406,352]])
 opening([406,352],[406,373])
 // 女性側。左奥の一室は図に矩形と円の記号。便器は残り4室と右列9室。
 floor([[382,212],[490,212],[490,377],[406,377],[406,304],[382,304]])
 slab([[382,305],[382,212]],dark)
 inner([420,214],[420,304],5)
 inner([456,214],[456,373],9)
 counter([413,307],[413,344])
 lit([439,217],[439,369],6)
 const o=kit.end();o.group.position.y=LEVEL;o.group.updateMatrixWorld(true)
 for(const m of o.group.children){
   const mat=m.material
   if(m.name==='土壁')mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
     vec2 facing=vec2(dot(P.xz,vec2(n.z,-n.x)),P.y);
     float spot=texture2D(grain,facing*.327).b;
     float dustWall=texture2D(grain,facing*3.11).r;
     base*=.70+.39*dustWall+.09*spot;
     gloss=.047;
     // 西室の壁灯が並ぶ内側だけ暗色。西側の外壁や鉄筋屋根には掛けない。
     vec2 tileOff=P.xz-vec2(71.2760415,-112.202827);
     vec2 westSide=vec2(dot(tileOff,vec2(.088946,-.996036)),dot(tileOff,vec2(.996036,.088946)));
     if(P.y<2.91 && westSide.x>1.282 && westSide.x<7.299 && westSide.y>13.566 && westSide.y<15.333){
       base=vec3(.192,.158,.146)*(.874+.22*dustWall);
       gloss=.143;
     }`).replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
       vec2 innerDelta=P.xz-vec2(71.2760415,-112.202827);
       vec2 westLight=vec2(dot(innerDelta,vec2(.088946,-.996036)),dot(innerDelta,vec2(.996036,.088946)));
       if(westLight.x>1.282 && westLight.x<7.299 && abs(westLight.y-13.577)<.012 && dist<20.){
         float along=westLight.x-2.0561;
         vec2 lightEdge=vec2(along-clamp(floor(along/.76153+.5),0.,6.)*.76153,(P.y-2.177)*1.35);
         result+=vec3(.31,.19,.10)*exp(-31.*dot(lightEdge,lightEdge))*(1.-smoothstep(11.,20.,dist));
       }
       gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
   else if(m.name!=='鋼板'){
     const lamp=m.name==='灯'?'vec3(2.17,1.89,1.32)':'base*vec3(.266,.218,.175)'
     mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result+='+lamp+'; if(any(isnan(result))')
   }
 }
 const canopy=bars(scene,light,ground)
 if(canopy){
   const tick=o.update,block=o.block
   o.update=p=>{tick(p);canopy.update(p.x,p.z,p.y)}
   o.block=(x,z)=>block(x,z)||canopy.low(x,z)
 }
 o.passage=(x,z)=>{
   if(x<81||x>96||z< -139||z> -108)return false
   const [u,v]=from(x,z)
   return u>2&&u<144&&v>266&&v<341||u>383&&u<491&&v>212&&v<378&&
    (u>406||v<305||v>347)||u>58&&u<281&&v>387&&v<421||u>281&&u<407&&v>344&&v<405||u>186&&u<214&&v>224&&v<246||u>165&&u<183&&v>299&&v<329
 }
 return o
}
