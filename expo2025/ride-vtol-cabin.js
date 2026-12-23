// JX0187。2025/7/31 の側面と充電中の正面、8/18 の左扉開放時を照合。
// 内装のうち実機で視認できない後席配置と計器覆いは実寸模型を参考にした仮想客室。
import {part} from './ride-vtol-parts.js'
const ink=0x101522,carbon=0x202635,pearl=0xeff2f6,blue=0x11294e,steel=0x9399a3
// z, 半幅, 底, 側面の白い部分の上端, 窓上端, 天端
const frames=[
 [-2.04,.049,.956,1.101,1.136,1.161],[-2.01,.209,.829,1.13,1.193,1.272],
 [-1.92,.364,.686,1.157,1.303,1.39],[-1.78,.493,.554,1.186,1.465,1.575],
 [-1.61,.585,.485,1.215,1.63,1.756],[-1.37,.66,.407,1.258,1.826,1.949],
 [-1.11,.701,.357,1.296,1.963,2.09],[-.96,.723,.333,1.282,2.025,2.146],
 [-.68,.75,.304,1.194,2.027,2.205],[-.29,.761,.284,1.154,2.025,2.229],
 [.09,.769,.27,1.192,2.015,2.234],[.32,.768,.28,1.224,2.011,2.23],
 [.57,.762,.297,1.304,2.009,2.224],[.78,.75,.334,1.488,2.005,2.207],
 [.96,.741,.357,1.716,2.001,2.184],[1.15,.718,.414,1.922,1.981,2.151],
 [1.29,.695,.46,1.932,1.97,2.123],[1.57,.625,.587,1.794,1.91,2.055],
 [1.83,.482,1.095,1.647,1.779,1.945],[2.01,.238,1.329,1.532,1.654,1.797],[2.07,.02,1.583,1.625,1.699,1.712]]
function section([z,w,b,s,e,h],side){
  const p=(f,y)=>[side*f*w,y,z+(z===-.96||z===-1.11?Math.min(.227,Math.max(0,(y-.697)*.175)):0)],top=z< -1.1?.79:.862
  const sill=z>.32?Math.max(b+.043,Math.min(s-.034,.694+(z-.32)*.319)):Math.max(b+.017,Math.min(.698,s-.08))
  return [p(0,b),p(.55,b+.019),p(.83,b+(sill-b)*.34),p(z>.32?.997:.956,sill),
    p(.99,s),p(1,s+(e-s)*.38),p(.958,s+(e-s)*.76),p(.897,e),
    p(top,e+.58*(h-e)),p(.67,e+.88*(h-e)),p(0,h)]
}
// 取付位置の断面を上下・前後に補間し、扉や胴体から印刷が浮くのを抑える。
export function skin(z,y){
  function width(row){
    const ring=section(row,1)
    let i=1
    while(i<ring.length-1&&y>ring[i][1])i++
    const [a,b]=ring[i-1],[c,d]=ring[i]
    return a+(c-a)*Math.max(0,Math.min(1,(y-b)/(d-b)))
  }
  let i=1
  while(i<frames.length-1&&z>frames[i][0])i++
  const a=frames[i-1],b=frames[i]
  return width(a)+(width(b)-width(a))*(z-a[0])/(b[0]-a[0])
}
const pane=0x516883
export function cabin(){
  const body=part(),glass=part(),door=part(),window=part(),seats=part(),mock=part()
  // 低い足元の窓の間にある中央の黒い桟。実機正面と開扉時の写真。
  body.beam([0,1.123,-2.037],[0,.746,-1.943],.08,ink,.113)
  body.beam([0,.746,-1.943],[0,.568,-1.795],.113,ink,.128)
  for(const s of [-1,1]){
    const shell=frames.map(row=>section(row,s))
    const strip=(p,a,b,u,v,c)=>p.loft(shell.slice(a,b+1).map(row=>row.slice(u,v+1)),c)
    strip(body,0,5,0,2,ink)
    strip(body,5,11,0,2,pearl)
    strip(body,11,20,0,2,ink)
    strip(body,0,5,2,3,ink)
    strip(body,5,11,2,3,pearl)
    strip(body,12,20,2,3,ink)
    body.face([shell[11][2],shell[11][3],shell[12][3]],pearl)
    body.face([shell[11][2],shell[12][2],shell[12][3]],ink)
    strip(glass,0,5,3,4,pane)
    strip(glass,5,6,3,4,pane)
    strip(body,6,7,3,4,ink)
    // 前方下の窓から扉の敷居へ回り込む斜めの継ぎ目。
    const toe=[s*.625,.503,-1.382],sill=shell[7][3]
    body.face([toe,[s*.692,.518,-1.093],sill,[s*.682,.768,-1.158]],ink)
    body.beam(toe,sill,.027,ink)
    body.beam(shell[6][3],shell[6][4],.032,ink)
    body.loft(shell.slice(7,12).map(r=>[[s*.585,.678,r[3][2]],r[3]]),carbon)
    strip(body,11,20,3,4,pearl)
    strip(glass,0,6,4,10,pane)
    strip(body,6,7,4,10,ink)
    strip(body,7,16,7,8,ink)
    strip(body,7,16,8,10,pearl)
    for(let j=11;j<16;j++){
      const a=shell[j][7],b=shell[j+1][7]
      body.beam([s*(Math.abs(a[0])+.003),a[1]-.078,a[2]],[s*(Math.abs(b[0])+.003),b[1]-.078,b[2]],.045,ink)
    }
    strip(body,16,20,4,10,pearl)
    // 小窓以外は濃色の外板。白い展示模型の内張りは別部材で覆う。
    strip(glass,11,16,4,7,pane)
    const dark=(start,end,lo,hi)=>{
      const rows=[]
      for(let j=0;j<=14;j++){
        const z=start+(end-start)*j/14,k=frames.findIndex(f=>f[0]>=z)
        const l=frames[k-1],r=frames[k],f=(z-l[0])/(r[0]-l[0])
        const bot=l[3]+f*(r[3]-l[3]),top=l[4]+f*(r[4]-l[4])
        const a=Math.max(bot,lo),b=Math.min(top,hi)
        rows.push(Array.from({length:9},(_,i)=>{
          const y=a+(b-a)*i/8
          return [s*(skin(z,y)-.002),y,z]
        }))
      }
      return rows
    }
    seats.loft(dark(.32,.481,1,2.02),ink)
    seats.loft(dark(.481,.739,1,1.535),ink)
    seats.loft(dark(.481,.739,1.831,2.02),ink)
    seats.loft(dark(.739,1.29,1,2.02),ink)
    const frame=s===-1?door:body
    strip(frame,7,11,3,4,pearl)
    strip(s===-1?window:glass,7,11,4,7,pane)
    const line=(p,a,b,i,r,c)=>{for(let j=a;j<b;j++)p.beam(shell[j][i],shell[j+1][i],r,c)}
    line(body,0,7,4,.037,ink)
    line(body,0,5,3,.025,ink)
    line(frame,7,8,4,.011,ink)
    line(body,7,16,7,.033,ink)
    line(body,11,16,4,.012,ink)
    line(body,7,11,3,.021,carbon)
    for(const j of [7,11])for(let i=3;i<7;i++)frame.beam(shell[j][i],shell[j][i+1],j===11?.006:i===3?.013:.035,ink)
    for(const j of [7,11]){
      body.beam([s*.66,.694,frames[j][0]],[s*.63,2.04,shell[j][7][2]],.022,carbon)
      body.beam([s*.661,2.023,shell[j][7][2]-.052],[s*.661,2.023,shell[j][7][2]+.052],.031,steel)
    }
    frame.beam([s*.718,.936,.126],[s*.718,.936,.238],.013,steel)
    frame.beam([s*.715,1.115,-.652],[s*.703,1.134,-.302],.02,ink)
    for(let i=0;i<13;i++){
      const z=-1.94+i*.067
      body.oval(s*(skin(z,1.14)+.006),1.123+(z+1.94)*.159,z,.006,.006,.006,steel)
    }
    // 前面中央の丸い黒い部分と左右のリベット列。
    if(s===1)body.beam([0,1.162,-2.012],[0,1.162,-2.062],.091,carbon,.084,24)
    if(s===1)body.beam([0,1.162,-2.06],[0,1.162,-2.067],.064,0x05070d,.064,24)
    body.beam([s*.653,.7,-.995],[s*.632,1.91,-.761],.03,ink)
    // 機首の縁と前方下の透明窓の縁。扉を開いた時も胴体側のシールは残る。
    body.beam([s*.656,.7,-.996],[s*.62,1.979,-.847],.031,carbon)
    body.beam([s*.62,1.979,-.847],[s*.537,2.12,-.78],.028,carbon)
    body.beam([s*.64,.699,-1.009],[s*.57,.717,-1.412],.029,ink)
    body.beam([s*.565,.685,-.994],[s*.62,.68,.316],.042,carbon)
    // 前後の端が反る左右のスキッド。
    const skid=[[-1.664,.178],[-1.594,.12],[-1.457,.051],[-1.317,.03],[1.258,.03],[1.46,.063],[1.616,.164]]
    for(let i=1;i<skid.length;i++){
      const pt=([z,y])=>[s*1.008,y,z]
      body.beam(pt(skid[i-1]),pt(skid[i]),.03,ink)
    }
    for(const z of [-.555,.809]){
      body.oval(s*.59,.53,z,.106,.118,.115,carbon)
      body.beam([s*.59,.53,z],[s*1.008,.034,z+.072],.044,ink,.033)
      body.beam([s*.46,.386,z+.135],[s*1.008,.036,z+.31],.021,carbon)
      body.beam([s*1.008,.04,z+.01],[s*1.008,.04,z+.15],.038,steel)
    }
  }
  for(const i of [0,20])body.face([...section(frames[i],1),...section(frames[i],-1).reverse()],ink)
  body.box(0,.663,.096,1.27,.043,2.54,carbon)
  body.box(0,.665,-1.337,.923,.03,.413,ink)
  body.box(0,1.302,1.246,1.26,1.328,.052,blue)
  body.box(0,2.158,.075,1.193,.056,2.048,0xadb3bc)
  // 8/18 の開扉写真。前席は青い表皮、黒い支持部と淡色の台座。
  function seat(x,z,w){
    const color=0x1a315b
    seats.box(x,.706,z,w-.053,.024,.457,steel)
    for(const s of [-1,1]){
      const rail=d=>[[x+s*d,.723,z-.183],[x+s*d,.761,z-.183],[x+s*d,.867,z+.221],[x+s*d,.723,z+.202]]
      seats.face(rail(.215),0xc5ac81);seats.loft([rail(.212),rail(.216)],0xd2be9b)
      seats.beam([x+s*.217,.798,z+.197],[x+s*.217,1.007,z+.238],.014,steel)
    }
    seats.box(x,.871,z,w-.033,.055,.443,ink)
    seats.oval(x,.927,z-.036,w*.484,.068,.258,color)
    const profile=[[.875,.91,.148],[1.053,1,.197],[1.276,.95,.238],[1.49,1,.268],[1.59,.814,.278],[1.68,.631,.288],[1.81,.589,.293],[1.852,.41,.295]]
    const ring=(y,b,d)=>Array.from({length:17},(_,j)=>{
      const a=j*Math.PI/8
      return [x+w*b*.5*Math.sin(a),y,z+d+.054*Math.cos(a)]
    })
    const rows=profile.map(row=>ring(...row))
    seats.loft(rows,color);seats.face(rows.at(-1),color)
    for(const s of [-1,1]){
      const edge=profile.map(([y,b,d])=>[x+s*w*b*.49,y,z+d-.012])
      for(let i=1;i<edge.length;i++)seats.beam(edge[i-1],edge[i],.014,ink)
      seats.beam([x+s*w*.45,.873,z+.05],[x+s*w*.41,1.492,z+.296],.017,carbon)
      seats.beam([x+s*w*.41,.83,z-.09],[x+s*w*.42,.98,z+.022],.017,steel)
      seats.box(x+s*w*.42,.98,z+.02,.054,.043,.08,ink)
    }
  }
  seat(0,-.521,.541)
  // 8/18 左扉の前方。足元を通る淡色の蛇腹、窓を横断する黒い帯、開口縁。
  const tube=t=>[-.303,.718+t*.53,-1.635-.108*Math.sin(t*2.24)]
  for(let i=0;i<25;i++){
    seats.beam(tube(i/25),tube((i+.54)/25),.046,pearl,.047,12)
    seats.beam(tube((i+.54)/25),tube((i+1)/25),.042,0x9a9b9d,.041,12)
  }
  for(const s of [-1,1]){
    let a=[0,1.152,-2.019]
    for(const [z,w,b,y] of frames.slice(1,7)){
      const v=[s*(w-.028),y-.024,z+.016]
      seats.beam(a,v,.045,ink);a=v
    }
    seats.beam([s*.623,.698,-.94],[s*.625,.698,.251],.022,ink)
    seats.beam([s*.623,2,-.706],[s*.625,2,.251],.039,ink)
    seats.beam([s*.618,.718,.251],[s*.617,1.994,.251],.032,ink)
    seats.beam([s*.618,.718,-.94],[s*.617,1.994,-.706],.032,ink)
    seats.box(s*.707,.497,.274,.056,.21,.159,ink)
  }
  seats.box(0,.791,-1.527,.69,.215,.102,0xbebbb5)
  seats.box(0,1.058,-1.456,.545,.215,.132,ink,-.12)
  seats.box(0,1.181,-1.443,.555,.066,.193,carbon,-.055)
  // 2026年東京の試験機で見える形のみ、比較用スイッチで追加。2025年の機器と断定しない。
  const instruments=part()
  instruments.box(0,1.143,-1.339,.482,.414,.064,ink,-.148)
  instruments.box(0,1.181,-1.299,.39,.261,.017,0x28313c,-.148)
  instruments.box(0,1.106,-1.275,.193,.029,.006,0xaaaeb1,-.148)
  instruments.box(-.143,.989,-1.263,.095,.053,.025,0x16446a,-.148)
  instruments.bend([[-.174,1.346,-1.344],[-.071,1.32,-1.297],[0,1.365,-1.304],[.004,1.432,-1.379]],.007,carbon)
  instruments.oval(0,1.433,-1.379,.025,.025,.017,steel)
  for(const s of [-1,1])instruments.beam([s*.218,1.055,-1.284],[s*.218,1.293,-1.318],.01,steel)
  for(const [x,y,r,c] of [[.168,.991,.022,steel],[.071,1.005,.01,0x538b53],[-.04,.99,.009,steel],[.02,.991,.009,steel]]){
    instruments.oval(x,y,-1.271,r,r,.009,c)
  }
  // ニッパツの2025/7/4資料ではシートは展示模型への提供。実機と分ける。
  function mockSeat(x,z,w){
    const ivory=0xe9e3d7,edge=0xcfc9bf
    mock.box(x,.812,z,w-.054,.19,.438,ink)
    for(const s of [-1,1]){
      const p=[x+s*(w*.5-.025),.901,z-.24],q=[x+s*(w*.5-.022),.821,z-.274],r=[x+s*(w*.5-.028),.744,z-.15]
      mock.beam(p,q,.023,steel);mock.beam(q,r,.023,steel)
    }
    const rows=[[.885,.95,.16],[.94,1,.21],[1.04,1,.24],[1.22,.84,.255],[1.42,.728,.282],[1.54,.681,.291],[1.659,.618,.312],[1.782,.595,.319],[1.846,.516,.322],[1.891,.329,.322]]
    const sections=rows.map(([y,b,d])=>Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/12
      return [x+Math.sin(a)*w*b*.5,y,z+d+Math.cos(a)*.053]
    }))
    mock.loft(sections,ivory);mock.face(sections.at(-1),ivory)
    mock.oval(x,.913,z-.05,w*.5,.055,.297,ivory)
    mock.oval(x,.949,z+.145,w*.45,.041,.067,edge)
    mock.box(x,.915,z-.303,.145,.025,.076,0x95a8ba)
    mock.box(x,.94,z+.117,w*.91,.025,.024,ink)
    for(const side of [-1,1]){
      const at=(u,y,d)=>[x+u*w*side,y,z+d]
      const handle=[at(.345,1.285,.256),at(.425,1.364,.24),at(.458,1.519,.232),at(.426,1.589,.252),at(.29,1.686,.301)]
      mock.bend(handle,.019,ivory)
      mock.beam(at(.394,.946,.095),at(.362,1.293,.27),.024,edge)
      mock.beam(at(.299,.936,-.08),at(.323,.97,.04),.016,ink)
      const top=at(.117,1.77,.375)
      mock.bend([at(.334,.884,.245),at(.18,1.693,.365),top,at(0,1.775,.376)],.033,ink,26)
      mock.beam(at(.33,.994,.181),at(.32,1.22,.214),.003,edge)
      mock.bend([at(.124,1.634,.255),at(.126,1.734,.265),at(.131,1.779,.269)],.002,edge,9)
    }
    mock.beam([x,1.293,z+.196],[x,1.526,z+.23],.012,steel)
    mock.beam([x,1.309,z+.193],[x,1.51,z+.221],.008,ink)
    for(let j=0;j<14;j++){
      const arc=t=>[x+.039*Math.cos(t),1.744+.039*Math.sin(t),z+.259]
      mock.beam(arc(j*.449),arc((j+1)*.449),.0024,blue)
    }
    mock.bend([[x+.018,1.71,z+.253],[x+.005,1.739,z+.253],[x-.018,1.777,z+.253]],.004,blue)
  }
  mockSeat(0,-.521,.548)
  for(const side of [-1,1])mockSeat(side*.324,.523,.548)
  mock.box(0,.701,.013,1.298,.028,2.244,0x143469)
  for(let j=-6;j<=6;j++)mock.box(j*.041,.718,-.878,.039,.009,.623,0x24252a)
  mock.box(0,1.427,1.158,1.236,1.42,.034,blue)
  for(const s of [-1,1]){
    mock.box(.645*s,.86,.623,.067,.36,.898,blue)
    mock.box(.636*s,.764,-.396,.032,.13,1.168,blue)
    mock.loft([[.252,.715,-1.416],[.372,.924,-1.454],[.46,1.041,-1.387],[.568,1.151,-1.295]]
      .map(([x,y,z])=>[[s*x,y,z],[s*(x+.049),y,z+.201],[s*(x+.094),y,z+.306]]),0xd9d6cf)
    mock.loft([[.25,.714,-1.423],[.314,.844,-1.442],[.43,1.029,-1.39]]
      .map(([x,y,z])=>[[s*x,y,z],[s*.581,y,z+.136],[s*.585,y,-1.056]]),0xeeeade)
    mock.beam([s*.308,.72,-1.444],[s*.301,.72,-.713],.06,ink)
    mock.beam([s*.604,1.004,.395],[s*.6,1.004,.781],.03,0xbbc1c4)
    mock.beam([s*.614,1.005,.402],[s*.648,.974,.253],.03,steel)
    const row=frames.map(f=>section(f,s))
    const inset=(a,d)=>[a[0]-s*d,a[1],a[2]]
    const rail=(start,end,k,r,color)=>{
      for(let j=start;j<end;j++)mock.beam(inset(row[j][k],.051),inset(row[j+1][k],.051),r,color)
    }
    rail(7,16,7,.062,0xe3dfd5);rail(7,16,4,.041,0xe3dfd5)
    rail(5,7,4,.053,0xe3dfd5)
    for(const j of [7,11])for(let i=4;i<7;i++)mock.beam(inset(row[j][i],.062),inset(row[j][i+1],.062),.057,0xe3dfd5)
    mock.loft(row.slice(7,17).map(p=>[inset(p[3],.066),inset(p[4],.066)]),blue)
    mock.loft(row.slice(7,17).map(p=>[inset(p[4],.079),inset([p[4][0],p[4][1]-.058,p[4][2]],.072)]),0xe3dfd5)
    mock.loft(row.slice(7,17).map(p=>[inset(p[7],.071),inset(p[8],.09),[0,p[10][1]-.084,p[10][2]]]),0xe3dfd5)
    mock.bend([[s*.21,1.076,-1.468],[s*.442,1.076,-1.444],[s*.576,1.162,-1.32],[s*.604,1.813,-.902],[s*.6,1.987,-.753]],.044,0xe3dfd5)
    mock.bend([[s*.24,.715,-1.241],[s*.361,.865,-1.412],[s*.484,1.067,-1.4]],.068,0xe3dfd5)
  }
  // 展示模型だけの案内画面。写真の水色と紺の曲線を略図にし、運航の計器値は描かない。
  mock.box(0,1.15,-1.432,.571,.294,.103,ink,-.13)
  mock.box(0,1.155,-1.376,.427,.224,.012,0xa1d4e6,-.13)
  const pixel=(x,h,d=0)=>[x,1.155+h,-1.367-h*.131+d]
  for(const [x,h,w,t] of [[-.147,-.056,.07,.047],[-.065,-.091,.059,.036],[-.044,.034,.054,.043],[.098,-.041,.085,.102],[.145,.025,.064,.055],[.161,.075,.048,.04],[-.11,.062,.082,.044]]){
    mock.face([pixel(x-w*.5,h-t*.5),pixel(x-w*.35,h+t*.28),pixel(x+w*.49,h+t*.5),pixel(x+w*.32,h-t*.37)],0xc8ddd3)
  }
  for(let j=0;j<18;j++){
    const route=t=>pixel(.007+t*t*.13,-.081+t*.162,.003)
    mock.beam(route(j/18),route((j+1)/18),.0039,0x086cac,.0038,6)
  }
  mock.oval(...pixel(.137,.081,.004),.009,.009,.002,blue)
  mock.face([pixel(-.074,.11,.003),pixel(-.052,.085,.003),pixel(.063,.085,.003),pixel(.082,.11,.003)],0x12669a)
  mock.face([pixel(-.209,.102,.004),pixel(-.168,.102,.004),pixel(-.17,-.047,.004),pixel(-.209,-.047,.004)],0xdce9ec)
  mock.box(0,1.311,-1.416,.624,.024,.191,carbon,-.075)
  for(const side of [-1,1]){
    mock.beam([.28*side,1.037,-1.397],[.446*side,.974,-1.585],.025,ink)
    mock.bend([[.288*side,1.052,-1.367],[.262*side,1.064,-1.363],[.258*side,1.229,-1.383],[.264*side,1.24,-1.385],[.292*side,1.25,-1.391]],.0033,0xf8e5d0)
    mock.beam([.29*side,1.021,-1.427],[.29*side,1.275,-1.46],.038,ink)
    mock.box(.284*side,1.036,-1.408,.031,.16,.083,carbon,-.12)
    for(let i=0;i<3;i++)mock.beam([.248*side,1.101+i*.048,-1.36-i*.006],[.265*side,1.101+i*.048,-1.36-i*.006],.004,steel)
  }
  mock.oval(.354,1.15,-.801,.029,.038,.051,ink)
  mock.beam([.314,.806,-.457],[.336,.931,-.761],.032,ink)
  mock.beam([.336,.931,-.761],[.346,1.048,-.817],.025,ink)
  mock.beam([.346,1.048,-.817],[.356,1.156,-.788],.035,carbon,.024)
  // 前席右側の曲がった支柱と細い握り、計器にかぶさる日よけ。
  mock.loft([[-.306,1.304],[-.294,1.347],[-.223,1.37],[-.136,1.374],[.136,1.374],[.223,1.37],[.294,1.347],[.306,1.304]]
    .map(([x,y])=>[[x,y-.038,-1.49],[x,y,-1.39],[x,y,-1.282],[x,y-.017,-1.282],[x,y-.017,-1.398],[x,y-.047,-1.49]]),ink)
  mock.face([[-.306,1.308,-1.335],[-.207,1.371,-1.43],[.214,1.37,-1.43],[.306,1.309,-1.335]],ink)
  return {instruments:instruments.finish(),mock:mock.finish(),body:body.finish(),glass:glass.finish(),door:door.finish(),window:window.finish(),seats:seats.finish()}
}
