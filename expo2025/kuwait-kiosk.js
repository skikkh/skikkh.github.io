import {poleCloths} from './pavilion-cloth.js'
// 103 signsの売店。地上・台・軒・屋根の536面を分け、既存の49頂点の外周に沿わせる。
import {location27,parts27} from './kuwait-parts.js'
import {glass27} from './kuwait-service.js'
export function kiosk27(ring,light,src){
 const {index,attributes:{position:p}}=src.geometry
 const start=24898,end=25434
 if(index.count<end*3)return
 const rim=new Map(),panels=[]
 for(let j=start;j<end;j++){
  const tri=[]
  for(let i=0;i<3;i++){
   const k=index.getX(j*3+i),[x,z]=location27(p.getX(k),p.getZ(k)),y=p.getY(k)
   if(x<8.26||x>13.12||z<35.54||z>43.03||y<-.01||y>2.91)return
   if(y>2.9)rim.set(x+','+z,[x,z])
   tri.push([x,Math.abs(y-1.516)<.01?1.065:y,z])
  }
  panels.push(tri)
 }
 if(rim.size!==49)return
 const ivory=[.93,.929,.893],wood=[.684,.534,.377],steel=[.58,.59,.628],dark=[.134,.161,.189]
 const {face,ball,box,beam,grid,finish}=parts27(ring,light,src)
 // 軒と奥側の柱・壁は元の平面形を維持。カウンターは8月写真の腰高にする。
 for(const tri of panels){
  const min=Math.min(...tri.map(p=>p[1])),max=Math.max(...tri.map(p=>p[1]))
  if(min>2.68)face(min>2.8?[.63,.485,.345,4]:max>2.8?[.462,.473,.494]:[.516,.501,.484],...tri)
  else if(min>1&&max>2)face(tri[0][0]>11.5?[.892,.902,.908,1]:dark,...tri)
 }
 const angle=([x,z])=>Math.atan2(x-11.14,z-39.3)
 const edges=Array.from(rim.values()).sort((a,b)=>angle(a)-angle(b))
 for(let j=0;j<edges.length;j++){
  const a=edges[j],b=edges[(j+1)%edges.length]
  const at=([x,z],h,r)=>[x+(11.14-x)*r,h,z+(39.3-z)*r]
  // 階段上の写真。金属縁はカウンターの開口の上も一周する。
  face(steel,at(a,2.965,0),at(b,2.965,0),at(b,2.966,.022),at(a,2.966,.022))
  for(const r of [0,.022])face(steel,at(a,2.895,r),at(b,2.895,r),at(b,2.966,r),at(a,2.966,r))
  if(a[0]>9.91&&a[0]<10.49&&a[1]<36.5)continue
  for(const r of [0,.206]){
   face(ivory,at(a,.012,r),at(b,.012,r),at(b,1.013,r),at(a,1.013,r))
   face(steel,at(a,.019,r-.001),at(b,.019,r-.001),at(b,.081,r-.001),at(a,.081,r-.001))
  }
  // 金色の天板の小口、上端、白い腰の陰。床付近は同色の見切りを一周。
  face([.833,.811,.76],at(a,.043,-.002),at(b,.043,-.002),at(b,.086,-.002),at(a,.086,-.002))
  face([.332,.246,.153],at(a,1.003,-.002),at(b,1.003,-.002),at(b,1.014,-.002),at(a,1.014,-.002))
  beam([.892,.695,.398,2],at(a,1.061,0),at(b,1.061,0),.005,5)
  face(wood,at(a,1.013,0),at(b,1.013,0),at(b,1.065,0),at(a,1.065,0))
  face(wood,at(a,1.065,0),at(b,1.065,0),at(b,1.065,.206),at(a,1.065,.206))
  face(wood,at(a,1.013,.206),at(b,1.013,.206),at(b,1.065,.206),at(a,1.065,.206))
  for(const v of [a,b])if(v[1]<36.5&&v[0]>9.91&&v[0]<10.78)face(ivory,at(v,.012,0),at(v,.012,.206),at(v,1.065,.206),at(v,1.065,0))
 }
 // 屋根に載る土。階段上からの会期写真では乾いた黄土色で、折戸寄りの手前に小さな盛り土、
 // その奥に枯れ枝の散り、脇に草の株がある。後方の高木は屋根の外なので既存の木を残す。
 const mound=[11.5,38.25,.62,.66,.2]
 const soil=(x,z)=>2.904+mound[4]*Math.max(0,1-((x-mound[0])/mound[2])**2-((z-mound[1])/mound[3])**2)**1.4
 grid([.63,.485,.345,4],18,5,(t,r)=>{
  const x=mound[0]+mound[2]*r*Math.cos(6.283185*t)*(1+.09*Math.sin(18.85*t)),z=mound[1]+mound[3]*r*Math.sin(6.283185*t)
  return [x,soil(x,z),z]
 })
 for(let i=0;i<58;i++){
  const a=2.4*i,near=i>=40,t=near?.05+.3*Math.abs(Math.sin(i*1.93)):.58+.3*Math.abs(Math.sin(i*2.671))
  const x=near?12.1+t*Math.cos(a):11.06+2.35*t*Math.cos(a),z=near?38.5+t*Math.sin(a):39.39+3.3*t*Math.sin(a)
  const h=soil(x,z)
  for(let j=0;j<4;j++){
   const u=.11*Math.cos(a+j*1.58),d=.09*Math.sin(a+j*1.58)
   face([.294,.348,.138],[x-.019,h-.022,z],[x+.021,h-.022,z],[x+u,h+(near?.085:.05),z+d])
  }
 }
 for(let i=0;i<26;i++){
  const a=i*2.399,q=.1+.55*((i*.618)%1),x=11.12+q*Math.cos(a),z=38.95+.62*q*Math.sin(a),b=i*1.7,h=soil(x,z)+.012
  face([.2,.145,.105],[x-.004,h,z],[x+.13*Math.cos(b),h+.02*(i%3),z+.13*Math.sin(b)],[x+.006,h,z+.006])
 }
 // みよかの正面と8月末の反対面。階段が見通せる中央をあけ、右柱は白い折戸の陰。
 const nickel=[.657,.679,.694,2],glass=[.173,.203,.217,2],black=[.083,.092,.101],lamp=[1,.9,.69,3]
 box(dark,11.988,1.36,39.68,1.12,2.68,3.44)
 for(const [x,z]of [[10.07,41.77],[11.58,42.31],[10.728,37.424]]){
  beam(dark,[x,1.061,z],[x,2.725,z],.065,10)
 }
 for(let i=0;i<10;i++){
  const x=9.43+.266*i,z=i<5?37.12:41.815
  beam(dark,[x,2.654,z],[x,2.707,z],.062,8)
  grid(lamp,8,1,(t,f)=>[x+.046*f*Math.cos(6.283*t),2.653,z+.046*f*Math.sin(6.283*t)])
 }
 // 台の内側。奥の棚、カップと下の保冷機器。
 box(steel,11.162,.534,39.68,.506,1.066,3.168)
 for(let j=0;j<3;j++){
  const z=38.677+1.021*j
  box(nickel,10.899,.507,z,.029,.917,.991)
  box(dark,10.883,.907,z,.021,.043,.35)
  box(steel,11.17,1.105+.556*j,39.68,.588,.072,3.218)
  for(let m=0;m<5;m++){
   const d=z-.267+.128*m,h=1.14+.556*j
   beam(m%3?ivory:nickel,[11.103,h,d],[11.103,h+.173,d],.039,8,.053)
   beam(ivory,[11.103,h+.158,d],[11.103,h+.179,d],.055,8)
  }
 }
 // 反対側の角の機械。ガラス面・2段の枠・奥まった受け皿を個別に作る。
 box(nickel,9.352,1.557,37.194,.634,.983,.472)
 for(const s of [-1,1])box(steel,9.352+s*.291,1.561,36.906,.038,.974,.169)
 for(const h of [1.095,1.514,2.003])box(steel,9.352,h,36.911,.596,.055,.168)
 box(glass,9.352,1.733,36.949,.535,.36,.031)
 box(black,9.352,1.319,36.942,.535,.325,.036)
 for(const h of [1.721,1.863])box(nickel,9.352,h,36.922,.521,.01,.027)
 for(let j=0;j<6;j++)box(steel,9.146+j*.082,1.729,36.915,.009,.342,.013)
 for(let j=0;j<10;j++)box(nickel,9.12+j*.05,1.137,36.878,.021,.021,.114)
 // 給仕側の横板に見えるクリーム色の掲示と上の容器。
 box(ivory,9.673,1.702,37.18,.015,.487,.356)
 for(let j=0;j<5;j++){
  const x=9.146+j*.103
  beam(j%2?nickel:ivory,[x,2.045,37.199],[x,2.243,37.199],.043,8,.046)
  beam(dark,[x,2.218,37.199],[x,2.253,37.199],.047,8,.001)
 }
 // 階段側に並ぶ金属鉢と小旗。
 const smallFlags=[]
 function pot(x,z,flag){
  beam(nickel,[x,1.065,z],[x,1.199,z],.062,10,.083)
  ball([.128,.268,.126],x,1.267,z,.129,.124,.127,9,5)
  for(let j=0;j<21;j++){
   const a=j*2.399,r=.119+.035*Math.sin(a*7),u=x+Math.cos(a)*r,d=z+Math.sin(a)*r
   const y=1.243+.14*(j/21)
   face([.134,.304+.073*Math.sin(a*9),.123],[x,1.183,z],[u-.032,y,d+.014],[u+.019,y+.055,d+.012],[u+.028,y,d-.014])
  }
  if(!flag)return
  const at=(t,h)=>[x+.071-.156*t-.044*h,1.324-.119*h-.057*t,z-.131-.036*t+.019*Math.sin(3*t)]
  beam(steel,[x,1.066,z-.131],at(0,-.072),.005,4)
  smallFlags.push(['kw',...at(0,0),.119,-.156,-.036,.057,-.044,0])
 }
 for(const [x,z]of [[11.226,35.96],[11.499,35.872],[11.784,35.83],[12.062,35.841],[9.689,36.81]])pot(x,z,true)
 const cloth=poleCloths(light,'P27 売店の鉢に挿した旗',smallFlags)
 cloth.position.copy(src.position);cloth.position.x+=99.24571991;cloth.position.z+=26.77737045
 cloth.rotation.y=Math.atan2(-.30447328,.95252088)
 cloth.userData.group=52;ring.push(cloth)
 box(wood,10.963,1.163,36.132,.278,.196,.032)
 box(wood,10.42,1.258,42.368,.237,.386,.033)
 box(black,10.208,1.186,42.037,.298,.242,.156)
 box(glass,10.208,1.241,42.154,.296,.226,.075)
 // レジ前面の黒い縁と光沢の異なる面。読めない画面表示は加えない。
 box(black,10.208,1.241,42.192,.285,.217,.003)
 box([.093,.13,.145,7],10.208,1.241,42.195,.262,.184,.003)
 box(nickel,10.208,1.11,42.117,.292,.013,.121)
 // 5月31日、背後に階段が見える売り場。向かって左の小袋、右のクッキーと上の焼き菓子。
 // 奥の掲示は、棚板の手前から折戸に続く同じ背板に重ねる。
 box(dark,11.154,1.661,41.342,.557,1.182,.116)
 const cases=[[10.82,1.065,42.673],[11.115,1.065,42.673],[11.115,1.236,42.673]]
 const chocolate=[.215,.113,.076]
 const pearl=[.94,.954,.986,2],paper=[.89,.862,.782],biscuit=[.824,.522,.32,5]
 for(const [x,y,z]of cases){
  for(const h of [y+.003,y+.168]){
   for(const d of [z,z-.209])beam(nickel,[x-.137,h,d],[x+.137,h,d],.0032,4)
   for(const s of [-.137,.137])beam(pearl,[x+s,h,z-.209],[x+s,h,z],.0028,4)
  }
  for(const s of [-.137,.137])for(const d of [z,z-.209])beam(nickel,[x+s,y,d],[x+s,y+.17,d],.0031,4)
  box(paper,x,y+.005,z-.106,.264,.004,.199)
 }
 for(let i=0;i<7;i++){
  const pink=i>=4
  for(let j=0;j<(i===0||i===3?1:2);j++){
   const x=10.705+.038*i,z=42.64-.014*(i%2)-.005*j
   const h=1.086+.025*j
   ball(pink?[.98,.527,.59,6]:[.993,.832,.559,6],x,h,z,.019,.0144,.023,9,6)
   face(pearl,[x-.009,h+.008,z],[x-.013,h+.028,z-.003],[x+.004,h+.019,z])
   face(pearl,[x+.009,h+.01,z+.003],[x+.014,h+.022,z+.004],[x+.002,h+.026,z-.003])
   face(pearl,[x-.015,h+.004,z+.016],[x+.009,h+.012,z+.016],[x-.004,h+.014,z+.012])
  }
 }
 for(let i=0;i<3;i++){
  const z=42.615-.024*i
  for(let j=0;j<(i?8:7);j++){
   const x=11.027+.085*i+.0013*j*(i===1?2:-1)+.003*Math.cos(i*11+4*j),y=1.077+.012*j
   const c=j%2?biscuit:[.74,.48,.286,5]
   const r=.032+.0014*Math.sin(2.48*j)
   grid(c,10,3,(t,f,a,b)=>{
    const d=b===0||b===3?r-.003:r
    return [x+d*Math.cos(t*6.283),y+[-.006,-.004,.004,.006][b],z+d*Math.sin(t*6.283)]
   })
   grid(c,10,1,(t,f)=>[x+(r-.003)*f*Math.cos(t*6.283),y+.006,z+(r-.003)*f*Math.sin(t*6.283)])
   if(!j)continue
   for(const k of [-.019,.014]){
    const u=x+k+.004*Math.sin(j*3+i+k*85),v=z+Math.sqrt(r**2-(u-x)**2)
    face(chocolate,[u-.004,y-.003,v-.003],[u+.004,y-.002,v-.003],[u,y+.004,v+.001])
   }
  }
 }
 ball([.952,.728,.404,6],11.021,1.268,42.619,.038,.027,.028,9,5)
 ball([.956,.783,.472,6],11.067,1.259,42.577,.026,.017,.022,8,4)
 // 右のかご。中の袋は明るい折り返しと紙のラベル。小札の中の点と下の淡い一行を残す。
 const weave=[.292,.162,.12,5]
 box(weave,11.434,1.071,42.618,.302,.012,.262)
 for(const s of [-1,1]){
  box(weave,11.434+.15*s,1.095,42.618,.01,.059,.27)
  box(weave,11.434,1.095,42.618+.13*s,.292,.059,.01)
 }
 for(let i=0;i<5;i++){
  const x=11.328+.052*i,z=42.696-.099*(i%2),y=1.131+.055*(i%2)
  const bag=(d,h,offset=0)=>[x+d+.006*Math.sin(3*i)*h,1.077+(y-1.039)*h,z-.051*h+offset]
  face(i%2?nickel:paper,bag(-.041,0),bag(.041,0),bag(.045,1),bag(-.045,1))
  face(ivory,bag(-.041,.87,.001),bag(.041,.87,.001),bag(.045,1.01),bag(-.045,1.01))
  face(paper,bag(-.016,.34,.001),bag(.016,.34,.001),bag(.016,.66,.001),bag(-.016,.66,.001))
  if(i===3){
   face(steel,bag(-.001,.498,.002),bag(.001,.498,.002),bag(0,.532,.002))
   for(let j=0;j<6;j++){
    const u=-.007+.0023*j
    face(nickel,bag(u,.38,.002),bag(u+.0018,.38,.002),bag(u,.401,.002))
   }
  }
 }
 finish('カフェの曲面と受け渡し口',140,`
  vec3 fill27=mix(vec3(.846,.819,.802),vec3(.461,.392,.298),late);
  rgb=col*fill27*(.906+.19*diffuse+.084*N.y);
  if(y>1.08&&y<2.69)rgb*=.737+.188*glint;
  if(y<1.)rgb+=vec3(.056,.048,.036)*exp(-2.*abs(y-.71));
  vec3 refl27=reflect(-V,N);
  float strip27=exp(-20.*abs(refl27.y-.183+.042*sin(4.*refl27.x)));
  float gleam27=pow(sat(dot(refl27,normalize(vec3(.308,.413,.787)))),21.);
  if(y<1.013){
   float toe27=exp(-10.*abs(y-.08));
   float bevel27=exp(-28.*abs(y-1.007));
   rgb=mix(rgb,vec3(.924,.919,.893)*(.784+.198*diffuse),.596*(1.-late));
   rgb*=.989-.245*toe27-.263*bevel27;
  }
  if(y>1.012&&y<1.066&&k<.5){
   vec2 wood27=vec2(x*.415+z*.91,y+.058*x-.103*z);
   float knot27=sin(wood27.y*249.+1.28*sin(14.*wood27.x));
   rgb=vec3(.851,.633,.369)*(.845+.078*N.y+.029*knot27+.104*diffuse)*mix(1.,.626,late);
   rgb+=vec3(.264,.219,.151)*(.567*glint+.492*strip27+gleam27);
   float close27=max(0.,abs(x-11.115)-.421)+max(0.,abs(z-42.59)-.124);
   rgb*=1.-.416*exp(-22.*close27)*sat(N.y);
  }
  if(k>.5&&k<1.5){
   float fold27=abs(fract((z+.735*x)*9.61)-.5);
   rgb=col*fill27*(.795+.182*glint+.088*smoothstep(.02,.128,fold27));
  }
  if(k>1.5&&k<2.5)rgb+=vec3(.16,.179,.192)*(.233+.772*glint+.29*sin(5.3*x+2.34*z));
  if(k>.5&&k<2.5){
   float e27=1.-smoothstep(.0,.051,abs(fract(x*5.234+z*1.41)-.5));
   rgb+=vec3(.175,.181,.197)*(gleam27+strip27*.455+.335*glint);
   if(k<1.5)rgb*=.979-.132*e27;
  }
  if(k>2.5&&k<3.5)rgb=vec3(1.,.946,.836)*(.932+.341*late);
  if(k>3.5&&k<4.5&&y>2.8){
   // 枯れ枝の下の暗い土と、乾いた表面のむら。
   vec2 litter27=vec2(x-11.15,(z-38.95)*1.5);
   rgb*=1.-.42*exp(-3.6*dot(litter27,litter27))*(.55+.75*grain27(floor(vec2(x,z)*31.)));
   rgb*=(.93+.14*grain27(floor(vec2(x*2.3+z,z*2.7)*2.)))*max(.5,1.+.95*(dot(N,normalize(vec3(-.35,.62,.45)))-.735));
  }
  if(k>4.5)rgb=col*mix(vec3(1.18,1.145,1.084),vec3(.741,.609,.484),late)*(.82+.239*diffuse);
  if(k>3.5&&k<5.5)rgb*=.735+.391*grain27(floor(vec2(x,z)*85.))+.122*grain27(floor(vec2(x,z)*19.));
  if(k>4.5&&k<5.5&&x<11.262){
   vec2 crumbs27=vec2(2.17*x+z,y);
   float crust27=grain27(floor(crumbs27*512.));
   float rim27=abs(fract((y-1.077)/.012)-.5);
   rgb*=.746+.231*smoothstep(.024,.21,rim27)+.173*crust27;
  }
  if(k>5.5&&k<6.5)rgb+=vec3(.175,.181,.198)*(glint+.549*strip27);
  if(k>6.5)rgb=vec3(.045,.068,.081)+vec3(.14,.161,.198)*(.668*strip27+glint+.607*smoothstep(-.2,.86,refl27.y));
 `)
 ring[ring.length-1].userData.group=103
 // 透明面だけを近距離用に分け、上階の扉と同じ反射材を使う。
 for(const [x,y,z]of cases)box([.716,.75,.793],x,y+.0855,z-.1045,.274,.171,.209)
 finish('カフェの菓子ケース',24,glass27+`
  // 面に沿う薄い折返し、庇の下面と前庭の映り込み。
  float s27=abs(fract((x-10.82)/.295+.5)-.5);
  float cap27=abs(fract((y-1.065)/.171)-.5);
  float lip27=1.-smoothstep(.431,.492,max(s27,cap27));
  float sky27=smoothstep(-.31,.49,R27.y);
  float streak27=exp(-15.*abs(R27.y+.168*R27.x-.418));
  rgb=mix(rgb,vec3(.711,.712,.682)*mix(1.,.59,late),.447*sky27);
  rgb+=vec3(.41,.386,.342)*(streak27+.181*glint);
  opacity=.079+.16*(1.-lip27)+.438*glint+.135*streak27;
 `,true)
 ring[ring.length-1].userData.group=103
 for(let j=start;j<end;j++)index.array[j*3+1]=index.array[j*3+2]=index.array[j*3]
 index.needsUpdate=true
}
