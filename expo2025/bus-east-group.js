// 夢洲障がい者用駐車場。団体受入マニュアル7頁、現地場内案内、51357381、大成ロテックの施工写真。
// x が負の側。中央島側が団体乗降、反対面は自家用車の車寄せ。
import * as T from './lib/three.module.min.js'
import {at,yaw,kit,pavement,tactile,lerp,dist} from './bus-east-parts.js'
import {fitFloor} from './bus-east-grade.js'
import {parkingPrint} from './bus-east-parking-print.js'
const iron=0x424243,steel=0x929499,paint=0xe0dfd7,cream=0xf0ede2
const busBays=[[-66.2,-79.12,267.74,271.4],[-89.71,-102.93,267.74,271.4]]
const carStops=[-60.13,-68.71,-77.31,-85.69]
function parkingGround(S,F,light){
 const base=pavement(S,light,'交通路・団体車室と入口',false,[],`
 vec2 lateral=P.xz-vec2(556.63,-147.41);
 vec2 road=vec2(dot(lateral,vec2(-.77591,-.63085)),dot(lateral,vec2(.63085,-.77591)));
 vec2 side=abs(road-vec2(-85.48,275.59))-vec2(32.98,4.67);
 vec2 south=abs(road-vec2(-83.26,221.28))-vec2(19.4,6.08);
 float blockedRoof=1.-smoothstep(-.21,1.38,min(max(side.x,side.y),max(south.x,south.y)));
 result*=1.-blockedRoof*.15;
 result+=blockedRoof*(1.-power)*base*vec3(.124,.101,.074);
 `)
 const border=pavement(S,light,'交通路・車寄せと車室標示',true)
 const {area,line}=border
 // 外部の地表へのすり付け。区画内の仕上げはこの上に重なる。
 base.area([[-140,199],[-28,199],[-28,298.1],[-140,298.1]],0x555659,.001)
 base.area([[-43.86,271],[-43.86,215.22],[-61,215.22],[-61,213.8],[-117.1,213.8],
  [-122.1,222.4],[-122.1,292.48],[-41,292.48],[-41,272.43]],0x3e4047)
 base.area([[-122.15,235.68],[-126.05,235.68],[-126.05,291.11],[-122.15,291.11]],0x8c835b)
 base.area([[-121.12,237.1],[-122.13,237.1],[-122.13,291.08],[-121.12,291.08]],0x9f9d93,.011)
 // 取付道路。観光外周道路本線の南側の既存舗装端とは緑地および擁壁で離れる。
 const north=[[-34,211.1],[-111.8,211.1],[-116.32,211.49],[-120.16,212.69],[-124.35,214.86],[-127.64,217.66],[-130.7,221.32],[-132.76,226.55],[-133.52,231.36],[-133.56,247.77]]
 const south=[[-34,204.64],[-111.51,204.64],[-117.3,204.4],[-122.95,203.09],[-128.39,200.22],[-131.11,197.94],[-133.48,195.19],[-136.87,195.19],[-136.88,247.77]]
 base.area([...north,...south.slice().reverse()],0x4b4c52)
 line(north,.158);line(south.slice(0,7),.158)
 line([[-34,207.87],[-126.45,207.87]],.146)
 line([[-126.45,207.87],[-129.4,208.37],[-132.97,210.17],[-136.88,214.11]],.141)
 line([[-126.45,207.87],[-129.4,207.26],[-133.92,205.06],[-136.88,201.93]],.141)
 for(let i=0;i<5;i++){
  const x=-129.59-i*1.384
  line([[x,207.21-.31*i],[x-1.633-i*.31,208.45+.801*i]],.298)
 }
 for(const x of [-123.54,-127.08])line([[x,204.51],[x,216.33]],.153)
 // 取付道路と入出庫の間。通り抜けを示す矢印は描かず、施工時の三方の端を合わせる。
 base.area([[-44.32,211.11],[-61.16,211.11],[-61.16,215.22],[-44.32,215.22]],0x56565a)
 for(const x of [-47.7,-58.24]){
  line([[x,214.53],[x,224.18]],.116)
  line([[x-1.33,215.52],[x+1.6,215.52]],.213)
 }
 // 施工写真の車載器側の矢印、車輪止めの手前の破線。
 for(const [x,q,d] of [[-46.73,223.86,1],[-50.44,223.86,-1],[-58.07,246.59,1],[-63.66,236.09,-1]]){
  line([[x,q-d*1.77],[x,q+d*.64]],.152)
  area([[x-.33,q+d*.63],[x+.33,q+d*.63],[x,q+d*1.94]],paint)
 }
 for(let k=0;k<10;k++)line([[-61.21,219.46+1.86*k],[-61.21,220.33+1.86*k]],.128)
 for(let k=0;k<4;k++)line([[-61.26+.1*k*k,249.54+1.62*k],[-61.24+.1*(k+.5)**2,250.29+1.62*k]],.13)
 // 中央の島、管理棟間の控えと大型車の白枠。端の白線は駐車台数の認定に使わない。
 const island=[[-69,240.95],[-92.55,240.95],[-96.52,242.12],[-99.23,245.12],[-100.45,248.2],
  [-100.45,256.64],[-99.37,259.37],[-96.81,262.05],[-93.5,263.24],[-69.22,263.24],
  [-66.23,262.51],[-64.13,260.7],[-64.13,244.26],[-66,241.82],[-69,240.95]]
 line(island,.188)
 for(const p of [...busBays,[-67,-80.23,233.05,229.53],[-90.6,-103.6,233.05,229.53]]){
  const [a,b,z,q]=p
  line([[a,q],[a,z],[b,z],[b,q]],.168)
 }
 line([[-54.19,229.51],[-103.69,229.51]],.17)
 line([[-67.03,229.51],[-67.03,240.96]],.265)
 line([[-54.11,263.2],[-94,263.2]],.163)
 for(const x of [-78.1,-85.08])line([[x,243.23],[x,256.16],[x-3.49,256.16],[x-3.49,243.23],[x,243.23]],.151)
 line([[-114,246.14],[-110.67,246.14],[-110.67,259.35],[-114,259.35]],.152)
 line([[-51.95,271.45],[-113.86,271.45],[-114.36,239]],.181)
 line([[-52.02,282.9],[-92,282.9],[-97.1,279.91],[-110,279.91]],.133)
 for(const x of [-92.05,-70.43]){
  const q=260.38
  line([[x-2.33,q-1.114],[x+2.33,q-1.114],[x+2.33,q+1.114],[x-2.33,q+1.114],[x-2.33,q-1.114]],.144)
  F.sheet('管理棟・業務用',[x,q,.019],-Math.PI/2,1.764,4.18,256,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   c.font='800 141px "Hiragino Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e8e8df'
   for(const [j,k] of [...'業務用'].entries())c.fillText(k,w/2,h*(j+.5)/3,w*.83)
  },true)
 }
 for(const x of carStops){
  line([[x-2.09,282.96],[x-2.09,284.97],[x+2.09,284.97],[x+2.09,282.96]],.1)
  // 4枠とも「車寄せ」。文字の向きは地面へ投影後に回転して確認。
  F.sheet('自家用車・車寄せ',[x,283.986,.019],Math.PI/2,1.7,3.83,256,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   c.font='800 140px "Hiragino Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ebebe6'
   for(const [j,k] of [...'車寄せ'].entries())c.fillText(k,w/2,h*(j+.5)/3,w*.77)
  },true)
 }
 for(let i=0;i<8;i++)line([[-91.09,282.97+i*.732],[-95.34,282.97+i*.732]],.424)
 for(let i=0;i<4;i++)line([[-46.9,263.2+i*1.146],[-53.78,263.2+i*1.146]],.53)
 for(let x=-60.41;x>=-89;x-=8.2)line([[x,286.11],[x-4.16,286.11]],.102)
 for(const x of [-67.2,-82.25]){
  line([[x-2.06,287.22],[x+.72,287.22]],.119)
  area([[x+.63,286.9],[x+.63,287.54],[x+2.57,287.22]],paint)
 }
 // 横断歩道から先の3つの島。施工写真に写る黄線を歩道の点字へつなぐ。
 // 自家用車列の奥は対象外。上屋の縁と駐車場側の2本の白線を混同しない。
 for(const x of [-63.24,-76.11,-88.95]){
  const edge=[[x+4.5,292.08],[x+4.44,291.08],[x+4.09,290.28],[x+3.29,289.54],[x+2.44,289.23],[x-2.51,289.23],[x-3.32,289.48],[x-4.11,290.26],[x-4.47,291.31],[x-4.47,292.08]]
  line(edge,.121)
  for(let k=1;k<edge.length;k++)F.along(edge[k-1],edge[k],.078,.143,.119,0x9a9990)
  for(const sign of [-1,1]){
   const t=x+sign*.44
   line([[t,290.4],[t,292.28]],.113)
   line([[t,290.4],[x+sign*4.24,290.4]],.112)
  }
  tactile(F,[x,289.15],[x,291.52],[.15])
 }
 // 島の端部と上屋右手の小棟の間を抜ける車路。
 line([[-95.62,283.09],[-97.41,283.49],[-99.51,284.36],[-101.23,285.98],[-102.47,287.91],[-102.58,291.04]],.14)
 line([[-95.81,289.11],[-95.81,285.6]],.27)
 line([[-96.52,282.89],[-102.88,282.89],[-105.99,282.31]],.151)
 for(const [x,q]of [[-103.24,285.37],[-101.47,284.08],[-99.28,283.62]])
  line([[x,q],[x-2.03,283.01]],.181)
 for(const x of [-62.54,-75.5,-88.12]){
  line([[x,290.75],[x+.14,289.33]],.097)
  line([[x+2.56,290.61],[x+2.35,292.29]],.09)
 }
 // 入庫と出庫の分離、導流帯、路面の矢印。
 line([[-48.48,214.33],[-48.48,247.18],[-48.01,251.36],[-46.36,254.56],[-43.97,256.65]],.145)
 const lane=[[-55.61,214.42],[-55.61,248.38],[-54.89,253.67],[-52,259.02],[-51.78,262.43]]
 line(lane,.149)
 line([[-51.63,214.38],[-51.63,248.64],[-50.35,253.43],[-47.91,258.18],[-46.84,261.56]],.111)
 for(let i=0;i<20;i++){
  const q=216+i*1.52
  line([[-55.52,q],[-51.73,q+2.77]],.275)
 }
 for(let i=0;i<7;i++){
  const x=-45.32-1.68*i
  line([[x,271.92],[x-3.42,268.28]],.284)
 }
 line([[-59.76,266.91],[-64.05,263.97]],.22)
 line([[-54.59,233.47],[-54.59,239.82]],.121)
 area([[-54.17,239.63],[-55.02,239.63],[-54.59,241.21]],paint)
 for(const x of [-47.58,-58.22]){
  for(const d of [-1,1])line([[x+d*.25,235.41],[x+d*.25,241.88]],.097)
 }
 base.add();border.add()
}
function truss(S,F,a,b,width,n,rise,h,options={}){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),u=Math.cos(angle),v=Math.sin(angle)
 const len=dist(a,b),w=width/2,pitch=Math.atan2(rise,w)
 const p=(x,q,y)=>at(a[0]+x*u-q*v,a[1]+x*v+q*u,y)
 function beam(fn,l,t,d,k){fn.bar(p(...l),p(...t),d,k)}
 for(const s of [-1,1]){
  const r=w*s
  const center=lerp(a,b,.5)
  F.box(center[0]-r*v/2,center[1]+r*u/2,h+rise/2,len,Math.hypot(w,rise),.041,cream,angle,s*pitch)
  F.box(center[0]-r*v,center[1]+r*u,h-.107,len,.066,.259,cream,angle)
  if(options.joints){
   // 内側で透けた膜は黄味が強い。屋外から見える白い表地と帯の小口は維持する。
   F.fine(center[0]-r*v/2,center[1]+r*u/2,h+rise/2-.026,len-.009,Math.hypot(w,rise)-.024,.013,0xf3c077,angle,s*pitch)
   F.fine(center[0]-.982*r*v,center[1]+.982*r*u,h-.252,len,.013,.356,0xc9ac82,angle)
   // 連絡上屋側から見て中央の棟と左右の縦桟。前後の梁間に管形の照明と受けを分ける。
   for(const f of [.327,.548,.792]){
    const y=h+rise*(1-f)-.048
    beam(S.wire,[0,r*f,y],[len,r*f,y],.039,iron)
   }
   const q=r*.548,y=h+rise*(1-.548)
   beam(S.bar,[0,q,y-.327],[len,q,y-.327],.05,iron)
   for(let j=0;j<n;j++){
    const mid=len*(j+.5)/n
    for(const k of [-1,1]){
     beam(S.wire,[mid+k*.53,q,y-.037],[mid+k*.53,q,y-.234],.024,iron)
     beam(S.wire,[mid+k*.603,q-.06,y-.253],[mid+k*.603,q+.06,y-.253],.03,steel)
    }
    beam(S.wire,[mid-.615,q,y-.227],[mid+.615,q,y-.227],.08,0x7d7a6f)
    // 確認できるのは昼の器具形状。発光量・点灯間隔は確定できない。
    beam(S.post,[mid-.58,q,y-.275],[mid+.58,q,y-.275],.057,0xe6e3d5)
   }
  }
  for(const z of [h-.173,h-.408])beam(S.bar,[0,r*.984,z],[len,r*.984,z],.051,iron)
  for(let j=0;j<=n;j++){
   const x=len*j/n,q=r*.979,t=a[0]+x*u-q*v,f=a[1]+x*v+q*u
   if(!options.skip?.(s,j)){
    F.box(t,f,h/2,.122,.137,h,iron,angle)
    F.box(t,f,.057,.312,.32,.114,steel,angle)
    F.fine(t,f,.132,.163,.184,.069,iron,angle)
    F.stop([t,f],[t,f],.103);F.shade(t,f,.34,.34)
    for(const z of [-1,1])for(const m of [-1,1])
     F.fine(t+.113*z,f+.114*m,.129,.032,.032,.036,0x53575c)
    beam(S.wire,[x,q,h-.84],[x,r*.79,h-.25],.043,iron)
   }
   if(options.joints){
    // 柱頭の添板、ボルト列。膜を上弦に留める紐と耳を片面ずつ。
    if(!options.skip?.(s,j)){
     beam(S.wire,[x,q,h-.41],[x,q,h-.03],.171,iron)
     for(let k=0;k<5;k++)for(const sign of [-1,1]){
      const height=h-.066-k*.069
      beam(S.wire,[x+.042*sign,q-s*.08,height],[x+.042*sign,q-s*.101,height],.026,0x968c83)
     }
     for(const side of [-1,1])if(j+side>=0&&j+side<=n)
      beam(S.wire,[x,q,h-.936],[x+.51*side,q,h-.414],.036,iron)
     // 柱に並走する白い管と上下バンド。すべての支柱に追加しない。
     if(j%4===2){
      const f=q+s*.183
      beam(S.post,[x,f,.085],[x,f,h-.119],.081,0xdedad0)
      beam(S.post,[x,f,.102],[x,f+s*.169,.081],.082,0xdedad0)
      for(const z of [.32,1.66,h-.23])beam(S.wire,[x,q,z],[x,f+s*.056,z],.039,steel)
     }
    }
    const count=Math.round(w/.326)
    for(let k=0;k<count;k++){
     const f=(k+.5)/count,top=h+rise*(1-f)
     beam(S.wire,[x-.03,r*f,top-.024],[x+.03,r*f,top-.024],.028,0xc8b395)
     beam(S.wire,[x-.019,r*f,top-.018],[x+.024,r*f,top-.131],.009,0x857361)
     beam(S.wire,[x+.024,r*f,top-.131],[x+.038,r*f-.024,top-.177],.009,0x857361)
    }
   }
   // 桁下の上下弦と斜材。左右のトラスを棟で合わせる。
   for(const z of [h-.096,h-.364])beam(S.bar,[x,q,z],[x,0,z+rise],.046,iron)
   for(let k=0;k<10;k++){
    const start=k/10,finish=(k+1)/10
    beam(S.wire,[x,q*start,h+rise*(1-start)-(k%2?.096:.364)],[x,q*finish,h+rise*(1-finish)-(k%2?.364:.096)],.027,iron)
   }
   if(j===n)break
   for(let k=0;k<8;k++){
    const l=x+len*k/n/8,r=x+len*(k+1)/n/8
    beam(S.wire,[l,q,h-(k%2?.173:.408)],[r,q,h-(k%2?.408:.173)],.024,iron)
   }
  }
 }
 // 実写で見える妻側の三角幕。奥の連絡路に通じる面は開けたまま。
 if(options.end){
  const end=new T.Shape()
  end.moveTo(-w,0);end.lineTo(0,rise);end.lineTo(w,0);end.closePath()
  const geo=new T.ExtrudeGeometry(end,{depth:.026,bevelEnabled:false})
  const cap=new T.Mesh(geo,options.end.material(10,null,[.941,.925,.87]))
  cap.position.copy(p(.013,0,h));cap.rotation.y=yaw-angle-Math.PI/2
  cap.name='団体乗降場・上屋の妻幕';S.plot.add(cap)
  beam(S.bar,[0,-w,h-.032],[0,w,h-.032],.054,iron)
  beam(S.bar,[0,0,h-.032],[0,0,h+rise],.044,iron)
 }
 F.box((a[0]+b[0])/2,(a[1]+b[1])/2,h+rise+.014,len,.105,.052,cream,angle)
 F.shade((a[0]+b[0])/2,(a[1]+b[1])/2,len,width,.238,angle,.92)
}
function seats(F,x,q,dir){
 // 金属の背もたれと腰板。前方の細い長椅子は現地撮影に写る区間のみ。
 for(const d of [-.82,.82]){
  F.box(x+d,q,.221,.178,.572,.416,0xb4b3ac)
  F.box(x+d,q+dir*.222,.658,.037,.063,.444,iron)
  F.shade(x+d,q,.241,.512)
 }
 for(let i=0;i<7;i++)F.fine(x,q-.204+i*.068,.441,2.38,.059,.04,0xb2aaa0)
 for(let j=0;j<5;j++)F.fine(x,q+dir*.244,.524+j*.072,2.38,.035,.065,0x827d76)
 F.stop([x-1.16,q],[x+1.16,q],.267)
}
// 連絡上屋に接する小棟。51357381と施工俯瞰で照合できた折板と出隅。
// 場内案内の絵記号だけでは館名を確定しない。室内は非公開面のまま。
function sideUnit(S,F){
 const x=-109.13,q=286.13,w=5.71,d=9.53,h=3.218
 F.box(x,q,h*.5,w,d,h,0xbbbdbb)
 F.box(x,q,.085,w+.172,d+.162,.16,0x797d80)
 F.box(x,q,h+.056,w+.626,d+.572,.149,0x737e8a)
 F.box(x-4.27,q,2.76,2.82,4.71,.122,0xc4c6c6)
 for(let j=0;j<25;j++)F.fine(x-4.27,q-2.28+j*.19,2.841,2.82,.054,.056,0xd9dada)
 for(let j=0;j<46;j++)F.fine(x,q-4.932+j*.218,h+.146,w+.626,.045,.06,0xa4aeb6)
 for(const s of [-1,1]){
  const l=x+s*w*.5
  F.stop([l,q-d/2],[l,q+d/2],.092)
  F.box(l,q,h*.5,.081,d+.035,h,0xc2c5c1)
  for(let j=0;j<=4;j++)F.fine(l+s*.057,q-d/2+j*d/4,h*.5,.047,.052,h,iron)
  const z=q+s*d/2
  F.stop([x-w/2,z],[x+w/2,z],.092)
  for(const u of [-1,0,1])F.fine(x+w*u*.47,z,h/2,.069,.08,h,iron)
  for(const dir of [-1,1])S.wire.bar(at(x+dir*w*.47,z+s*.063,.142),at(x-dir*w*.47,z+s*.063,h-.063),.016,steel)
 }
 for(let i=0;i<4;i++)F.stop([x-w/2+w*(i+.5)/4,q-d/2],[x-w/2+w*(i+.5)/4,q+d/2],w/8)
 F.shade(x,q,w+.155,d+.132,.4)
}
function buildings(F){
 for(const [x,q,w,d,h,body,roof] of [[-69.18,253.12,7.16,10.62,3.37,0x76787b,0x354259],[-93.17,253.38,6.87,9.98,3.08,0xcad0cd,0xb0b5b7]]){
  F.box(x,q,h/2,w,d,h,body)
  F.box(x,q,h,w+.29,d+.37,.196,roof)
  F.box(x,q,.124,w+.18,d+.21,.248,0x929295)
  for(const sign of [-1,1])F.stop([x-w/2,q+sign*d/2],[x+w/2,q+sign*d/2],.14)
  for(let i=0;i<4;i++)F.stop([x-w/2+w*(i+.5)/4,q-d/2],[x-w/2+w*(i+.5)/4,q+d/2],w/8)
  for(let i=-2;i<=2;i++){
   F.fine(x+i*w*.192,q+d/2+.036,h*.52,.049,.049,h*.9,0xe0ded6)
   F.fine(x+w/2+.029,q+i*d*.192,h*.52,.049,.046,h*.9,0xe0ded6)
  }
  if(x>-80){
   F.box(x,q+d/2+.039,h-.32,w+.13,.129,.426,0xae956c)
   F.box(x+w/2+.035,q,h-.32,.14,d+.23,.426,0xae956c)
   F.box(x+.91,q+d/2+.041,1.182,1.822,.11,2.35,0x262832)
   F.box(x+.91,q+d/2+.098,1.408,1.645,.016,1.771,0x526373)
   F.fine(x+.91,q+d/2+.121,1.348,.048,.016,2.01,iron)
  }else{
   F.box(x+.872,q+d/2+.057,1.729,1.702,.129,.864,0xeeeeea)
   F.box(x+.872,q+d/2+.13,1.729,1.58,.022,.741,0x545965)
   F.fine(x+.872,q+d/2+.148,1.729,.058,.014,.741,0xa7abae)
   F.box(x-1.604,q+d/2+.256,.439,.921,.449,.724,0xd1d1cc)
   for(let j=0;j<8;j++)F.fine(x-1.604,q+d/2+.49,.222+j*.057,.756,.019,.025,0x858887)
  }
 }
}
// 柵と枝分かれ。設置日は可動品に合わせて限定し、進入側を閉じない。
function platform(S,F){
 const branches=[-72.98,-96.47]
 tactile(F,[-53.94,275.55],[-117.53,275.55],[...branches,...carStops,-93.16,-117.4].map(x=>-53.94-x))
 for(const x of carStops)tactile(F,[x,275.71],[x,282.51],[.12,6.67])
 for(const x of branches)tactile(F,[x,275.39],[x,271.69],[.126,3.57])
 tactile(F,[-93.16,275.71],[-93.16,282.61],[.12,6.75])
 tactile(F,[-117.5,275.38],[-117.5,239.47],[.129,35.8])
 tactile(F,[-117.4,239.26],[-102.42,224.55],[.123,20.91])
 tactile(F,[-102.19,224.46],[-63.51,224.46],[.12,38.5])
 for(const [x,q,s] of [[-55.64,281.35,1],[-64.53,281.35,1],[-74.21,281.35,1],[-81.16,281.35,1],
  [-88.26,281.35,1],[-62.6,272.73,-1],[-69.68,272.73,-1],[-75.96,272.73,-1],[-87.29,272.73,-1],[-100.21,272.73,-1]])seats(F,x,q,s)
 const ends=[]
 for(const [q,xs] of [[271.59,[[-52.64,-65.89],[-79.42,-89.25],[-103.51,-113.71]]],
 [282.61,[[-53,-57.3],[-62.5,-66.22],[-71.05,-74.96],[-79.75,-83.3],[-88.01,-90.48]]]]){
  for(const [a,b] of xs){
   const n=Math.ceil((a-b)/2.37)
   for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n
    F.pole(x,q,.412,.037,.802,iron)
    F.box(x,q,.048,.172,.152,.067,steel)
   }
   for(const h of [.234,.521,.782])F.box((a+b)/2,q,h,a-b,.029,.03,iron)
   F.stop([a,q],[b,q],.035)
   ends.push(at(a,q+(q>275?.15:-.15)),at(b,q+(q>275?.15:-.15)))
  }
 }
 for(const p of ends){
  S.bar(p.x,.031,p.z,.366,.042,.366,0xf24120)
  S.cone(p.x,.01,p.z,1,1,1,0xffffff)
  S.contact(p.x,p.z,.365,.365,.49,0,.016,.212)
  S.stop(p,p,.18)
 }
 // 灯具の位置・高さは施工俯瞰と上屋下の消失点からの概算。夜の配光は保留。
 for(const [x,q] of [[-55.84,289.57],[-75.91,289.57],[-94.34,289.57],[-68.59,271.27],[-87.39,271.27],[-66.86,229.43],[-90.07,229.43]]){
  const s=q>250?-1:1
  F.pole(x,q,4.41,.158,8.82,0xbebdbb)
  F.pole(x,q,.315,.213,.63,0x969796)
  F.box(x,q,.068,.342,.342,.12,0x777c7c)
  F.box(x,q+.342*s,8.78,.134,.79,.108,steel)
  F.box(x,q+.648*s,8.769,.326,.736,.136,0x808287)
  F.fine(x,q+.648*s,8.692,.264,.618,.022,0xdddcd1)
  F.stop([x,q],[x,q],.14);F.shade(x,q,.361,.363)
 }
}
function guide(F){
 // 現在地は連絡上屋内。柱・掲示高は写真から概算。
 const x=-119.34,q=266.71,angle=-Math.PI/2
 for(const d of [-.581,.581]){
  F.box(x,q+d,.958,.053,.062,1.906,iron)
  F.box(x,q+d,.064,.312,.152,.095,0x797878)
  F.shade(x,q+d,.312,.148)
 }
 F.box(x+.045,q,1.41,1.424,.058,1.127,iron,angle)
 F.box(x+.076,q,1.41,1.407,.008,1.105,0xd1d1ca,angle)
 F.sheet('夢洲障がい者用駐車場・場内案内',[x+.084,q,1.41],angle,1.39,1.09,1792,parkingPrint)
 F.stop([x,q-.7],[x,q+.7],.072)
}
export function eastGroups(section,light){
 section('バス停・夢洲障がい者用駐車場の団体乗降',S=>{
  const F=kit(S,light)
  S.fitFloor=fitFloor
  parkingGround(S,F,light);buildings(F)
  truss(S,F,[-52.25,277.08],[-93.93,277.08],10.65,13,1.34,3.15,{end:light,joints:true})
  truss(S,F,[-93.93,275.54],[-114.34,275.54],7.56,6,.94,3.1,{joints:true,skip:(s,j)=>s===1&&j===0})
  truss(S,F,[-117.48,239.1],[-117.48,279.32],6.13,12,.86,3.06,{skip:(s,j)=>s===-1&&(j===10||j===12)})
  truss(S,F,[-102.36,224.4],[-117.48,239.1],6.08,6,.86,3.06,{skip:(_,j)=>j===0||j===6})
  truss(S,F,[-62.87,221.34],[-102.35,221.34],12.5,12,1.49,3.17)
  platform(S,F);guide(F);control(S,F);borderPlanting(S,F);sideUnit(S,F)
 })
}
// 入出庫の機器。現地にない案内文を付け足さず、窓・青い覆い・検知部・遮断棒を別々に組む。
function control(S,F){
 const x=-61.19
 F.box(x,245.51,.076,.952,10.16,.134,0xd6d5cc)
 F.shade(x,245.51,1.017,10.21)
 F.stop([x,240.43],[x,250.59],.486)
 for(const q of [241.72,246.99]){
  F.box(x,q,.975,.593,.717,1.661,0xdddedc)
  F.box(x,q-.377,1.253,.573,.055,.979,0x252a31)
  F.box(x,q-.415,1.206,.356,.028,.409,0x445054)
  F.fine(x,q-.43,1.683,.357,.04,.059,0x969997)
  F.box(x,q,1.831,.855,.969,.095,0xedece7)
  F.box(x,q,1.893,.723,.771,.044,0x398eb8)
  for(const d of [-1,1]){
   F.fine(x+d*.327,q,1.512,.045,.31,.417,0xf1f0eb)
   F.fine(x+d*.331,q+.051,1.367,.088,.248,.167,0x626468)
  }
  F.box(x,q+.762,.834,.471,.396,1.381,0x9c9d9d)
  F.fine(x,q+.762,1.552,.494,.416,.069,0xc9c9c6)
  F.box(x,q+1.61,.696,.369,.486,1.105,0xe1a232)
  F.box(x,q+1.61,1.231,.361,.408,.174,0x686c6c)
  F.box(x,q+1.824,.677,.267,.083,.786,0xb5b2ad)
  // 施工写真で降りている状態。高さ1m超、先端部に赤い垂下片。
  F.box(x+2.244,q+1.617,1.142,4.21,.081,.113,iron)
  for(let j=0;j<6;j++)F.fine(x+.617+.638*j,q+1.617,.935,.043,.024,.389,0xb13437)
  F.stop([x+.102,q+1.617],[x+4.34,q+1.617],.063)
  F.pole(x-.33,q-.37,1.857,.043,3.43,steel)
  F.fine(x-.33,q-.37,3.522,.17,.232,.154,0x45484a)
 }
 // 導流帯の白い防護柵。取付ボルト、裏縁と支柱の影。
 const a=-52.43
 for(const y of [.587,.715])for(const [p,q] of [[216.6,232.16],[232.16,245.74]])
  F.box(a,(p+q)/2,y,.108,q-p,.123,0xd9dcda)
 for(let j=0;j<=12;j++){
  const q=216.62+j*2.424
  F.pole(a+.102,q,.396,.128,.777,0xe1dfdb)
  F.box(a+.102,q,.063,.232,.224,.107,steel)
  for(const y of [.585,.714])F.fine(a-.061,q,y,.029,.037,.037,0x767a7b)
  F.shade(a,q,.268,.22)
 }
 F.stop([a,216.66],[a,245.74],.151)
 for(const [u,v,w,d] of [[-58.37,218.69,1.075,1.437],[-58.37,221.172,1.075,1.437],[-46.84,226.71,.342,3.16]]){
  F.box(u,v,.018,w,d,.013,0x2d3033)
  for(let i=1;i<d/.061;i++)F.fine(u,v-d/2+i*.061,.029,w-.028,.021,.012,0x7e8181)
  for(let j=0;j<3;j++)F.fine(u-w*.42+j*w*.42,v,.034,.029,d,.012,0x85888b)
 }
}
// 施工俯瞰の連絡屋根と道路の間。法面、拾える緑の部分、犬走り、金網の順。
function borderPlanting(S,F){
 const x=-125.58,z=238.7,len=52.24,green=0x277a64
 for(let i=0;i<=23;i++){
  const q=z+len*i/23
  F.pole(x,q,1.008,.066,2.016,green)
  F.box(x,q,.116,.219,.208,.226,0x979788)
  F.shade(x,q,.271,.211)
  if(i===23)continue
  const r=q+len/23
  for(const h of [.218,.982,1.947])F.along([x,q],[x,r],h,.03,.04,green)
  // 斜線の端を両方の柱で切る。
  for(let k=0;k<30;k++)for(const sign of [-1,1]){
   const a=(k+1)*.129-1.72
   const l=Math.max(0,a),t=Math.min(r-q,a+1.72)
   if(t<=l)continue
   const h=sign===1?.219:1.939
   S.wire.bar(at(x,q+l,h+(l-a)*sign),at(x,q+t,h+(t-a)*sign),.0056,green)
  }
 }
 F.stop([x,z],[x,z+len],.065)
 for(let i=0;i<26;i++){
  const a=239.02+i*1.988
  F.box(-122.34,a+.996,.072,.225,1.978,.135,0xb9b7a7)
 }
 // 写真に見える数群のみ。個体の種類や本数を示す配置ではない。
 for(const [t,q,width,d] of [[-123.5,240.71,.773,1.88],[-124.51,245.46,.449,2.62],[-123.91,253.61,.856,3.92],[-124.64,260.08,.412,2.18],[-124.36,272.74,.584,3.78],[-123.94,282.58,.736,2.42]]){
  for(let i=0;i<68;i++){
   const k=i*2.39996323,l=Math.sqrt(i/68)
   const u=t+Math.cos(k)*l*width,v=q+Math.sin(k)*l*d*.5
   const h=.072+.173*(.5+.5*Math.cos(k*3.1))
   const top=at(u+.074*Math.sin(k),v+.092*Math.cos(k),h)
   S.wire.bar(at(u,v,.006),top,.043,[0x535d34,0x778343,0x92824b,0x74754c][i%4],.023)
  }
 }
}
