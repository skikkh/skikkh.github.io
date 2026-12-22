import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {fixedPrint} from './static-memory.js'
// 中庭の入口。24-10（152）、24-11（153）、24-8（026）のみ。
// 竣工時の屋根は残し、歩道に面する壁を点群の張り出しと扉の奥行きに合わせる。
import {along,at,buildPart,length,mix,rad,side,site,inside} from './wind-forms.js'
import {galleryPassage} from './gallery-front.js'
import {wallOnWalk} from './wind-street.js'
const shifted=new WeakSet()
function place(g,from,to,gate){
 const p=g.attributes.position,I=g.index.array,seen=new Uint8Array(p.count)
 for(let i=from*3;i<3*(to+1);i++){
  const k=I[i]
  if(seen[k])continue
  seen[k]=1
  const x=p.getX(k),z=p.getZ(k)
  if(gate){
   const u=-.332115*(x+616.288)+.943285*(z+626.227)
   const v=-.943285*(x+616.288)-.332115*(z+626.227)
   p.setX(k,-615.29812-.325918*u-.945444*v)
   p.setZ(k,-626.68567+.945444*u-.325918*v)
  }else{
   const [a,b]=along(x,z)
   // 街路側から中庭奥の既存屋根へ連続させ、奥側の接続は動かさない。
   const t=Math.max(0,Math.min(1,(10-a)/5,(b-38)/3,(85.7-b)/6))
   if(t>0)p.setXYZ(k,...site(a+.651*t,b-.952*t,p.getY(k)))
  }
 }
}
export function alignCourt(meshes,parent){
 const plain=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===4224)
 if(!plain||parent.geometry.index.count!==10536)return false
 for(const [g,gate,left,right] of [[plain.geometry,[94,163],[164,311],[314,544]],[parent.geometry,[306,423],[424,739],[1066,1520]]]){
  if(shifted.has(g))continue
  place(g,...gate,true)
  place(g,...left,false)
  place(g,...right,false)
  g.attributes.position.needsUpdate=true
  g.computeBoundingBox()
  g.computeBoundingSphere()
  shifted.add(g)
 }
 return true
}
const arc=(p,r,a,b,n)=>Array.from({length:n},(_,i)=>at(p,r,rad(a+(b-a)*i/(n-1))))
const leftDoor=[[-2.76,54.86],[.032,56.23]]
const rightDoor=[[-.47,73.167],[1.943,75.013]]
const frontLeft=[[-3.333,47.257],...arc([1.43,51.544],5.437,-139,-212,16),...leftDoor,[.41,56.57],[.897,56.637],[1.724,56.505],[1.912,56.07],[2.61,55.887],[3.436,56.12],[4.346,56.263],[5.15,56.937]]
const frontRight=[[-3.762,78.848],...arc([-.783,76.301],3.672,156,270,15),[-.55,72.669],...rightDoor,[2.32,74.942],[2.986,75.45]]
const behind=[[4.525,75.843],[4.21,74.17],[3.962,72.859],[3.986,71.732],[4.31,70.29],[4.902,69.35],[5.72,68.156]]
// 保持する側・裏面の裾を新しい正面と同じ変換で結ぶ。小さな入隅も保持。
const leftHull=[...frontLeft,
  [6.1082,55.7746],[6.5521,54.5588],[6.8126,53.2776],[6.9221,51.8192],[6.7119,50.6776],
  [7.1019,51.025],[7.6284,50.8311],[8.3353,50.3633],[8.885,49.6594],[9.2542,48.9248],
  [9.529,47.7893],[9.4829,46.6614],[9.1568,45.378],[8.6302,44.3588],[8.1404,43.4937],
  [7.5244,42.8622],[6.6473,42.2627],[5.7957,41.925],[4.8723,40.8837],[3.8707,40.2503],
  [2.6897,39.966],[1.3931,39.8779],[0.3638,40.082],[-0.9202,40.9186],[-1.7316,42.0062],
  [-2.2252,43.0606],[-2.4503,44.336],[-2.3578,45.4274],[-2.1677,46.0003]]
const rightHull=[...frontRight,
  [2.9821,75.6449],[3.0264,75.6491],[3.9906,76.6016],[4.626,77.5974],[4.7284,77.883],
  [4.9058,77.4986],[5.2892,77.2447],[5.426,77.2129],[5.6767,77.324],[5.1812,76.8533],
  [4.5244,75.8432],
  ...behind,[6.1667,68.1526],[7.3184,67.6193],[8.5025,67.5055],[9.6277,68.1219],[10.7562,68.9149],
  [11.7535,69.9729],[12.3947,71.0039],[12.9141,72.2987],[13.1425,73.8613],[12.9882,75.0919],
  [12.5613,76.4583],[11.8821,77.6136],[10.9042,78.5706],[9.7063,79.2731],[8.5549,79.3142],
  [8.9221,79.5674],[9.3888,80.565],[9.484,81.369],[9.4877,82.3146],[9.2055,83.3475],
  [8.3977,84.1995],[7.3029,85.1266],[6.0587,85.5657],[5.3724,85.6629],[4.4365,85.204],
  [4.1251,84.7491],[4.1892,84.0897],[3.6321,84.9677],[2.6161,86.1504],[1.5904,86.8974],
  [0.3133,87.3753],[-1.0384,87.4971],[-2.605,87.2891],[-3.5666,86.4909],[-4.3646,85.2729],
  [-4.7157,83.9973],[-4.836,82.6473],[-4.6501,81.0562],[-4.1106,79.4931]]
export function courtFront(x,z){
 // Kaze-01〜05。見学通路側だけを止め、柵内の地面や屋根の高さを変更しない。
 if(x< -581&&x> -640&&z< -668&&z> -720){
  const [a,d]=along(x,z),u=-a
  if(u>2.388&&u<68.36&&Math.abs(d-1.956-.00096*u)<.245)return false
  if(Math.abs(u-2.618)<.237&&d>1.76&&d<15.29)return false
  if(u>5.494&&u<9.699&&d>2.08&&d<2.572)return false
  if(u>29.1&&u<29.93&&d>2.059&&d<2.51)return false
 }
 if(wallOnWalk(x,z))return false
 const path=galleryPassage(x,z)
 if(path!==undefined)return path
 if(x< -635||x> -591||z< -654||z> -598)return
 const [a,b]=along(x,z)
 if(a< -5.55||a>13.6||b<39.5||b>87.9)return
 if(b<57.3&&inside(a,b,leftHull,.215)||b>67.1&&inside(a,b,rightHull,.247))return false
 // 古い壁が歩道を塞ぐ範囲に限って置き換え。中央と左右の他の棟は元の判定を維持。
 if(b<40.05||b>87.74)return
 if(b<61.37&&a<7.31||b>69.185&&a<6.98)return true
 if(a<5.9&&(a-.832)**2+(b-64.763)**2>14.91)return true
}
const iron=0x41414a,rock=0x393842,rim=0x777683,dark=0x181927
function buildRoofEdges(part,left,heights){
 const {bar,wall}=part
 function value(u){
  const i=Math.min(heights.length-2,Math.floor(u*(heights.length-1))),s=u*(heights.length-1)-i
  return heights[i]*(1-s)+heights[i+1]*s
 }
 function cage(p,q,y,h,j,offset){
  const n=length(p,q),r=side(p,q)
  const H=[h,j].map(z=>Math.min(y+.01,z-.104))
  const inward=left===frontLeft?-.127:.127
  const v=r(0,inward),w=r(n,inward)
  wall(p,q,-.019,H[0],rock,5,H[1],-.019,offset)
  wall(v,w,.001,H[0],0x20212b,0,H[1])
  bar(p,q,H[0]-.027,H[0]+.039,.056,rim,0,H[1]-H[0])
  bar(p,q,.004,.043,.043,iron)
  if(H[0]<h||H[1]<j){
   wall(v,w,H[0]-.01,h+.039,0x282936,0,j+.039,H[1]-.01)
   bar(p,q,h-.065,h-.008,.088,rim,0,j-h)
  }
  bar(r(0,-.029),r(0,.018),.015,H[0],.024,iron)
  return offset+n
 }
 let offset=0
 for(let i=1;i<left.length;i++){
  const p=left[i-1],q=left[i],h=value((i-1)/(left.length-1)),j=value(i/(left.length-1))
  const glass=p===leftDoor[0]||p===rightDoor[0]
  if(glass){glassDoor(part,p,q,h,j,p===leftDoor[0]);continue}
  const recessed=left===frontLeft&&i>=23
  if(recessed)wall(p,q,-.01,h,0x242534,1,j)
  else offset=cage(p,q,left===frontLeft?4.824:left===frontRight?3.672:4.17,h,j,offset)
 }
}
function glassDoor(part,p,q,h,j,street){
 const {wall,bar}=part,n=length(p,q),s=side(p,q)
 const v=(f,d=0)=>s(f*n,d)
 const H=street?2.263:2.61
 // 正面の四分割と上部の無地の垂れ壁。奥の扉は透過で見える範囲に合わせる。
 wall(p,q,H,h+.009,0x383844,1,j+.009,H)
 bar(v(0),v(1),H-.037,H+.05,.17,iron)
 bar(v(0),v(1),h-.074,h,.188,rim,0,j-h)
 for(const t of [0,1]){
  const u=v(t),w=v(t,-.183)
  wall(w,u,0,t?j:h,iron)
  bar(w,v(t,.031),.012,t?j:h,.083,rim)
 }
 for(let i=0;i<4;i++){
  const x=i/4,y=(i+1)/4
  wall(v(x,-.139),v(y,-.139),.015,H,i%2?0x444656:0x393e50,6)
  bar(v(x,-.089),v(x,-.179),.019,H,.058,0x151527)
  bar(v(x,-.092),v(y,-.092),.008,.064,.129,iron)
  if(street&&i===1)wall(v(x+.021,-.078),v(y-.038,-.078),.917,1.261,0xd8d5d3)
  if(street&&i===2)wall(v(x+.086,-.078),v(y-.03,-.078),1.069,1.281,0xdbd6cf)
  if(street&&i===0)wall(v(x+.005,-.124),v(y-.012,-.124),.016,.872,0x898f9b)
  if(street&&i===1)wall(v(x+.105,-.077),v(x+.212,-.077),1.344,1.471,0x5095ba)
 }
}

// 06OC95674A を網面の接線と法線に分けて計測。板の幅と高さは約0.9m×0.45m。
// 網の中心から通りに沿って約20cm、印刷面は既設の弧に近づける。
const mapCenter=at(at(at([-.783,76.301],3.766,rad(244)),.20,rad(154)),-.0698,rad(244))
const mapAngle=rad(154)-Math.atan(.03869),mapHeight=1.215
const mapPoint=(x,v)=>at(at(mapCenter,x,mapAngle),v,mapAngle+Math.PI/2)
function mapMount(part){
 const {bar}=part
 bar(mapPoint(-.45,-.007),mapPoint(.45,-.007),mapHeight-.225,mapHeight+.225,.014,0x525b69)
 for(const x of [-.39,0,.39]){
  for(const sign of [-1,1]){
   const h=mapHeight+sign*.219
   bar(mapPoint(x,.004),mapPoint(x,-.096),h-.0025,h+.0025,.006,0x21232b,0,.029*sign)
   bar(mapPoint(x-.001,.0035),mapPoint(x+.014*sign,.0035),h-.003,h+.003,.004,0x21232b,0,.012*sign)
  }
 }
}
function villageMapFace(parent,light){
 const tex=new T.Texture(),mobile=innerWidth<800||navigator.maxTouchPoints>1
 tex.anisotropy=mobile?4:8
 const material=light.material(10,tex,[1,1,1])
 const face=new T.Mesh(new T.PlaneGeometry(.9,.45),material)
 face.name='ヴィレッジ・蛇籠に掛けた案内図'
 face.position.set(...site(...mapPoint(0,.0012),mapHeight))
 face.rotation.y=-mapAngle-Math.atan2(.55652887,.83082827)
 let quality=0
 const eye=new T.Vector3()
 function release(){
  if(quality){tex.dispose();tex.image=null;tex.onUpdate=null;quality=0}
 }
 material.addEventListener('dispose',release)
 face.onBeforeRender=(_renderer,_scene,camera,_geometry,m)=>{
  if(m!==material)return
  eye.setFromMatrixPosition(camera.matrixWorld)
  const r=face.position.distanceToSquared(eye)
  const next=r<45||(quality===1&&r<104)?1:.125
  if(quality===next)return
  release()
  tex.image=villageFloorPlan(next,mobile)
  fixedPrint(tex)
  tex.needsUpdate=true
  quality=next
 }
 attachDetail(parent,face)
}
// 左上の矩形内は和英二段の文字形。撮影画素だけで建物名を確定しない。
function smallOffice(p){
 p.save();p.translate(93,108.6);p.scale(.6,.6)
 p.fillStyle='#fcfcfe';p.globalAlpha=.27
 for(const s of ["M5 26 6 30 13 31 15 30 62 30 66 28 66 26 64 24 53 24 52 23 47 24 8 23ZM19 10 19 19 22 20 50 19 53 16 52 15 53 12 50 9 21 9Z", "M6 28 13 30 15 29 61 29 64 26 52 24 47 25 9 24ZM19 13 20 17 22 19 29 17 34 19 50 18 51 16 51 11 49 10 21 10Z", "M8 28 19 28 20 27 25 28 30 27 59 28 61 26 24 26 22 27 16 25 12 26 10 25ZM20 13 22 18 25 18 28 16 31 16 34 18 38 17 47 18 50 16 49 11 29 12 23 10Z", "M33 13 34 16 38 16 39 14 38 12ZM49 12 48 11 44 12 42 14 42 16 48 17ZM23 11 21 13 23 17 25 17 27 13 25 11Z", "M44 13 45 16 48 16 47 12ZM23 12 22 13 25 16 25 12Z"])p.fill(new Path2D(s),'evenodd')
 p.restore()
}
// フューチャーライフヴィレッジ入口。公式 Kaze-13 と来場者の2025/9/15撮影の横長板。
// 「現在地」はこの蛇籠の板に固有。入口を移すときは左右の区画記号を反転しない。
function villageFloorPlan(quality,mobile){
 const a=document.createElement('canvas')
 a.width=quality===1?(mobile?2048:3072):480
 a.height=Math.round(a.width*397/850)
 const p=a.getContext('2d',{alpha:false})
 p.scale(a.width/850,a.height/397)
 const white='#f8f9fc',dark='#23252b',board='#525b69',pale='#c7d0d9'
 const A='#95c6f8',D='#bbd9ed',FLE='#4c6099',TE='#e8beda',stage='#dc8ba8',BP='#91d096'
 function box(x,y,w,h,color,r=0){
  p.fillStyle=color
  if(r){p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
  else p.fillRect(x,y,w,h)
 }
 function circle(x,y,r,color){
  p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
 }
 function line(x,y,u,v,c,w=.38){
  p.strokeStyle=c;p.lineWidth=w
  p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
 }
 function path(s,color,stroke=null,w=3.2){
  const v=new Path2D(s)
  if(color){p.fillStyle=color;p.fill(v)}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=w;p.stroke(v)}
 }
 function text(s,x,y,w,h,weight=570,col=white){
  p.fillStyle=col;p.font=weight+' 90px "Clarimo UD PE","Helvetica Neue","Hiragino Sans","Yu Gothic",sans-serif'
  p.textBaseline='alphabetic';p.textAlign='left'
  const m=p.measureText(s)
  p.save();p.translate(x,y)
  p.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  p.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);p.restore()
 }
 function pin(x,y,h,red=false,a=0){
  p.save();p.translate(x,y);p.rotate(a)
  const u=h*.6,b=h*.5
  p.beginPath();p.moveTo(0,-b);p.lineTo(-u,b);p.lineTo(u,b);p.closePath()
  if(red){p.fillStyle='#c5252a';p.fill()}else{p.lineWidth=.095*h;p.strokeStyle=white;p.stroke()}
  p.restore()
 }
 function toilet(i,x,y,r){
  p.save();p.translate(x,y);p.scale(r,r)
  box(-9,-9,18,18,white,2)
  const color=i===0?'#30418b':i===1?'#b9202e':'#2d3038'
  if(i!==2){
   circle(0,-5.85,1.42,color)
   box(-1.74,-3.86,3.48,6.13,color,.54)
   for(const s of [-1,1]){
    line(s*1.06,-3.31,s*2.24,-2.93,color,1.3)
    line(s*2.24,-2.93,s*(i===1?3.62:2.6),1.25,color,1.06)
    line(s*.84,1.15,s*.84,7.15,color,1.37)
   }
   if(i===1)path('M-1.5 -2L-3.2 3.2H3.2L1.5 -2Z',color)
  }else{
   circle(-2,-5.8,1.42,color)
   p.strokeStyle=color;p.lineWidth=1.29;p.beginPath()
   p.arc(-2,2.43,4.28,.33,Math.PI*1.35);p.stroke()
   path('M-2 -4.1L-1 .41H3.05L5.45 5.42L7 4.7M-1.45 -1.92H2',null,color,1.35)
  }
  p.restore()
 }
 box(0,0,850,397,board)
 path('M23 25H689V371H310V337H23Z',pale)
 p.save()
 p.clip(new Path2D('M23 25H689V371H310V337H23Z'))
 for(const [x,y,r]of [[108,311,29],[208,291,23],[316,323,21],[329,343,13],[591,354,8],[652,333,17],[668,268,7]])circle(x,y,r,'#b2c3b0')
 // 左上の小棟と男女の入口
 path('M84 75H146V166H84Z','#afb8c5',dark,3.4)
 smallOffice(p)
 path('M119 255A32 32 0 1 1 132 251M113 255C95 274 117 289 133 280M132 251Q151 256 143 274',null,dark)
 path('M187 275A33 33 0 1 1 203 278M187 275Q173 292 186 302M213 274C231 295 205 318 186 303',null,dark)
 path('M121 302A15 15 0 1 0 121 319',white,dark,2.7)
 for(const [x,y,i]of [[119,224,0],[198,246,1],[109,309,2]])toilet(i,x,y,.86)
 circle(152,303,29,'#a0b2bb');circle(152,303,14,'#c2d0d6')
 for(const [x,y]of [[151,294],[143,306],[158,312],[162,304]])circle(x,y,3.2,'#d4dbde')
 // 左上の期間展示と左下のC
 path('M225 101Q209 92 208 71L239 35Q266 30 286 53M287 57A43 43 0 0 0 283 98M282 98A45 45 0 1 0 308 134M296 169Q337 200 365 158Q377 132 352 111M323 122A41 41 0 1 0 287 57',null,dark)
 path('M284 99A44 44 0 0 1 322 40A43 43 0 0 1 352 112Q379 137 365 160Q333 200 296 169A46 46 0 1 1 284 99Z',D)
 path('M284 99A44 44 0 0 1 322 40A43 43 0 0 1 324 123M352 112Q379 137 365 160Q333 200 296 169M284 99A46 46 0 1 0 308 134',null,dark)
 path('M271 251A40 40 0 1 0 313 309',null,dark)
 circle(301,249,30,A)
 path('M328 236A30 30 0 1 0 316 275',null,dark)
 // 上の青いB、右のA
 path('M400 117A38 38 0 0 1 454 60A42 42 0 1 1 505 116L482 124Z',A)
 path('M400 117A38 38 0 0 1 454 60M449 84A42 42 0 1 1 505 116M455 97L462 106',null,dark)
 path('M531 119Q537 98 558 95A48 46 0 1 1 637 114A43 41 0 1 1 577 165L552 165Z',A)
 path('M530 121Q537 98 558 95M570 115A48 45 0 1 1 583 121Q575 128 572 147M638 114A43 41 0 1 1 577 165L569 166',null,dark)
 path('M590 231Q623 195 659 232L655 272M584 278L609 240',null,dark)
 // 中央の広場と14の出入口
 circle(453,229,113,'#bbc4d0')
 for(const [x,y,r]of [[430,218,19],[465,227,6],[496,169,7],[468,266,10],[409,154,8],[424,282,4],[447,140,4],[471,236,3],[449,313,6],[395,230,4],[439,171,3],[419,241,5],[390,191,7],[373,217,5],[426,269,4],[485,193,8],[413,225,4],[506,254,5],[485,261,5],[462,203,4],[440,289,8],[486,219,3],[472,155,3],[448,179,5],[440,258,5],[400,255,4]])circle(x,y,r,'#c9d1db')
 p.beginPath();p.ellipse(454,227,119,108,0,0,Math.PI*2);p.strokeStyle='#97aab8';p.lineWidth=27;p.stroke()
 for(const [x,y,rot]of [[328,248,-1.8],[351,191,-1.1],[368,165,-.78],[391,147,-.9],[431,110,-.3],[483,110,.3],[503,135,.55],[558,158,.9],[565,183,1.01],[565,271,2.13],[555,296,2.24],[543,310,2.49],[481,324,2.76],[324,229,-1.32]])pin(x,y,5.9,false,rot)
 function room(x,y,r,col,ranges){
  circle(x,y,r,col)
  p.strokeStyle=dark;p.lineWidth=3.3
  for(const [a,b]of ranges){
   p.beginPath();p.arc(x,y,r,a*Math.PI/180,b*Math.PI/180);p.stroke()
  }
 }
 room(489,158,23.5,TE,[[161,251],[-23,82]])
 room(408,169,26,TE,[[102,192],[-86,10]])
 room(473,297,31,TE,[[105,208],[-63,29]])
 room(580,312,30,TE,[[119,187],[65,122]])
 room(548,230,44,stage,[[98,137],[230,269],[-37,44]])
 room(349,294,47,FLE,[[0,360]])
 room(625,301,41,BP,[[173,360],[0,143]])
 p.restore()
 // 展示の区画番号
 for(const [s,x,y]of [['A1',585,71],['A2',622,93],['A3',617,139],['A4',620,168],['A5',549,122],['B1',489,77],['B2',422,81],['C',301,247],['D1',305,70],['D2',342,86],['D3',240,133],['D4',278,152],['D5',322,163],['D6',350,127],['TE1',490,157],['TE2',407,168],['TE3',473,298],['TE4',580,313],['BP',625,301]]){
  const w=s.length===3?12.3:s.length===2?8.4:4.5
  text(s,x-w*.5,y-2.7,w,5.2,650)
 }
 for(const [x,y,s]of [[348,286,'FLE'],[546,224,'TE']]){
  text(s,x-(s==='TE'?4:6),y-2, s==='TE'?8:12,5,630);text('Stage',x-9,y+5,18,6.3)
 }
 pin(550,337,8,true,.43)
 text('現在地',533.5,343.8,15,3.6)
 text('You are here',530,349.4,22,2.9)
 // 右欄
 text('Future Life Village',714,34,117,13.1,610)
 line(711,50,834,50,white)
 text('Future Life Experience',712,68,79,7,560)
 text('"TEAM EXPO Pavilion"',712,160,77,6.6,570)
 for(const y of [68,160])text('No.',805,y,8,4.2,510)
 for(const [y,col,j,e,jw,ew,t,b]of [
  [81,A,'常設展示','Full Period Exhibitions',25,54,'A1~5,','B1, B2, C'],
  [103,D,'期間展示','Limited Period Exhibitions',25,61,'D1~6'],
  [126,FLE,'FLE ステージ','FLE Stage',36,22,'FLE','Stage'],
  [173,TE,'「TEAM EXPO 2025」','',53,0,'TE1~4'],
  [197,stage,'TE ステージ','TE Stage',32,20,'TE','Stage'],
  [221,BP,'ベストプラクティス','Best Practices',52,30,'BP']
 ]){
  box(711,y,18,18,col)
  text(j,736,y+(e?2.7:6.3),jw,5.9,570)
  if(e)text(e,736,y+10.8,ew,5.1,520)
  const w=t.length*(t.length===6?3.97:4.6)
  text(t,809-w*.5,y+(b?1.2:6.1),w,6.4,630)
  if(b)text(b,809-(b==='Stage'?10:16.5),y+10,b==='Stage'?20:33,7.2,610)
  line(709,y+19.7,832,y+19.7,'#b9c2d1')
 }
 for(const [i,j,e,w,u]of [
  [0,'男性用トイレ',"Men’s Toilet",37,27],
  [1,'女性用トイレ',"Women’s Toilet",37,35],
  [2,'バリアフリートイレ','Accessible Toilet',54,40],
  [3,'出入口','Entrance',19,22],
  [4,'現在地','You are here',19,29]
 ]){
  const y=260+i*22
  if(i<3)toilet(i,720,y+9,1)
  else pin(720,y+9,9,i===4)
  text(j,735,y+2.5,w,6.7,590);text(e,735,y+11.5,u,4.7,510)
 }
 return a
}
function signs(part){
 const {wall,bar}=part
 mapMount(part)
 // 隣の小さな白札を同じ平面に延ばすと壁から浮くため、円弧の次の網面に沿わせる。
 const id=14,r=side(frontRight[id],frontRight[id+1]),w=length(frontRight[id],frontRight[id+1])
 bar(r(w*.5-.136,-.02),r(w*.5+.136,-.02),1.226,1.379,.042,0xcecfd4)
 for(let i=0;i<3;i++)wall(r(w*.5-.096,-.042),r(w*.5+.071-i*.017,-.042),1.309-i*.024,1.318-i*.024,0x828896)
}
const name='風の広場から中庭へ・歩道の二つの蛇籠とガラス扉'
const cache=new WeakMap()
export function entranceEdges(parent,light,mat){
 if(parent.getObjectByName(name))return
 if(!cache.has(light)){
  const part=buildPart()
  buildRoofEdges(part,frontLeft,[6.439,5.87,5.5,5.17,4.75,4.43,4.19,4.06,4.1,4.31,4.84])
  buildRoofEdges(part,frontRight,[5.027,4.86,4.73,4.57,4.434,4.254,4.075,3.9,3.74,3.54,3.856])
  buildRoofEdges(part,behind,[4.952,4.67,4.40,4.364,4.401,4.547])
  signs(part)
  cache.set(light,part.mesh(mat,name))
 }
 const index=parent.geometry.index,I=index.array
 for(const [lo,hi]of [[527,548],[1165,1176],[1304,1331]])for(let k=3*lo;k<=hi*3;k+=3)I[k+1]=I[k+2]=I[k]
 index.needsUpdate=true
 parent.add(cache.get(light))
 villageMapFace(parent,light)
}
