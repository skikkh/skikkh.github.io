// 水辺西棟の資源回収箱。壁の3-88-0、06OC95982Cの断面と会期映像 xDMGTCfOWek 3139〜3145秒。
// 印刷面は会場の同系統の箱から読める区分。各箱の細字と扉の鍵位置は近似。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {contacts} from './contacts.js'

const labels=[
  ['燃やすごみ','Combustible waste'],
  ['燃やさないごみ','Non-combustible waste'],
  ['紙ごみ','Paper'],
  ['プラスチック','Plastic'],
  ['かん','Cans'],['びん','Bottles'],
  ['ペットボトルキャップ','Plastic bottle caps'],['ペットボトル','Plastic bottles'],
  ['飲み残し','Leftover drinks'],['生ごみ・食品廃棄物','Organic / Food waste']
]
function printSheet(map){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const a=c.getContext('2d')
  a.fillStyle='white'
  a.fillRect(0,0,1024,1024)
  const text=(s,x,y,size,w)=>{
    a.font='700 '+size+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
    a.textAlign='center'
    a.fillText(s,x,y,w)
  }
  const line=p=>a.stroke(new Path2D(p)),solid=p=>a.fill(new Path2D(p))
  const ring=(x,y,r)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
  for(let j=0;j<labels.length;j++){
    a.save()
    a.translate(j%4*256,(j>>2)*256)
    if(j===9){a.fillStyle='#181c24';a.fillRect(0,0,256,256)}
    a.lineWidth=7;a.lineCap='round';a.lineJoin='round'
    a.fillStyle=a.strokeStyle=j===9?'#fff':'#0e1115'
    if(j<2){
      solid('M127 30 C148 49 136 77 157 81 L162 64 C207 124 151 151 135 146 Q158 124 130 95 Q104 126 121 146 C84 139 64 105 98 69 L102 85 Q127 65 127 30')
      if(j===1){a.lineWidth=8;ring(129,90,67);line('M82 43L176 137')}
    }else if(j===2){
      line('M78 85L106 34H171L148 83L78 85V142H151L179 114V39L171 34M149 86V142M96 107H131M96 124H118M119 50H149M111 66H140')
    }else if(j===3){
      line('M79 61H174L162 137H92ZM100 61V41H131V61M115 75L151 88L136 124L103 112ZM99 139H155M152 60L165 45')
    }else if(j===4){
      solid('M97 48H159L154 59L160 67V135L155 146H102L96 135V67L102 59Z')
      a.fillStyle='white';a.fillRect(102,55,53,4);a.fillRect(101,130,55,4)
    }else if(j===5){
      solid('M116 33H140V45H116ZM117 49H139V69L154 86V140Q155 146 148 146H108Q102 146 102 140V86L117 69Z')
      a.fillStyle='white'
    }else if(j===7){
      // 3169.336秒。ボトルの輪郭と外れたキャップは左、右の順。
      a.fillRect(117,32,22,9)
      a.lineWidth=5
      line('M117 47H139L148 57V85L145 91L148 97V109L145 115L148 121V142H108V121L111 115L108 109V97L111 91L108 85V57Z')
    }else if(j===6){
      a.save();a.translate(146,52);a.rotate(.35)
      a.beginPath();a.ellipse(0,0,30,13,0,0,Math.PI*2);a.fill()
      for(let k=0;k<7;k++)a.fillRect(-28+k*8.5,13,5,17)
      a.restore()
      a.lineWidth=5;line('M88 143V132L103 116V106H127V116L142 132V143M101 112H129')
    }else if(j===8){
      line('M74 83L124 29L172 89L140 123ZM75 83L139 123M107 116H62')
      solid('M135 138Q109 130 83 138L66 140H145Z')
    }else{
      solid('M76 79Q80 56 118 62Q122 91 108 115Q106 129 90 137H165Q133 119 146 66Q167 62 178 79Q161 45 129 58Q102 48 76 79M128 54Q101 53 105 33Q123 32 128 54M128 54Q138 24 164 32Q157 52 128 54')
    }
    a.fillStyle=j===9?'#fff':'#0e1115'
    text(labels[j][0],128,190,25,224)
    text(labels[j][1],128,217,17,224)
    a.restore()
  }
  // 回収袋のある別筐体。赤と青の境、丸い表示と投入口。
  a.save();a.translate(512,512)
  // 協賛社の実機と会期の同型箱。金属環の中心は印刷した円の左下。
  a.fillStyle='#53a8c8';a.fillRect(0,0,256,256)
  a.fillStyle='#bd2936';solid('M128 0H256V256H128Z')
  // 上の二つの弧は山形の両辺から4画素以上内側に収める。
  a.translate(128,148);a.scale(.91,.91);a.translate(-128,-142)
  a.fillStyle='#0a3765';a.beginPath();a.arc(128,142,91,0,Math.PI*2);a.fill()
  a.save();a.clip()
  a.fillStyle='#f8f9f9';a.fillRect(32,118,192,118)
  a.fillStyle='#bd2936';a.fillRect(32,136,192,5)
  a.fillStyle='#fff';text('ペットボトルは',128,80,12,128)
  text('新しいペットボトルに',128,95,12,144)
  text('生まれ変わります',128,110,12,140)
  a.fillStyle='#121419';text('ペットボトル',153,133,15,112)
  text('Plastic',168,158,16,61);text('bottle',168,175,16,61);text('only',168,192,16,48)
  a.strokeStyle='#191b20';a.lineWidth=4
  line('M112 151H124V160L130 166V208H106V166L112 160Z')
  a.restore()
  a.strokeStyle='#bd2936';a.lineWidth=6;ring(128,142,88)
  a.strokeStyle='#102746';a.lineWidth=4;ring(128,142,93)
  a.strokeStyle='#fff';a.lineWidth=2;ring(128,142,96)
  for(const [legend,r,step,col] of [['BOTTLE TO BOTTLE',113,.108,'#fff'],['CLOSE THE LOOP',99,.102,'#111924']]){
    a.save();a.translate(128,142);a.fillStyle=col;a.font='900 14px sans-serif';a.textAlign='center'
    for(let j=0;j<legend.length;j++){
      a.save();a.rotate((j-(legend.length-1)*.5)*step);a.fillText(legend[j],0,-r,12);a.restore()
    }
    a.restore()
  }
  a.restore()
  // 893-2。第11区画を西側の両端で共用する。余白の白（右下）は単色面用。
  a.save();a.translate(768,512)
  const side=a.createLinearGradient(0,0,218,247)
  side.addColorStop(0,'#123476');side.addColorStop(.25,'#154995')
  side.addColorStop(.66,'#142c62');side.addColorStop(1,'#0e2349')
  a.fillStyle=side;a.fillRect(0,0,256,256)
  a.scale(1,.44);a.fillStyle='#eff8fb'
  a.font='bold 39px sans-serif';a.textAlign='center'
  a.fillText('SUNTORY',128,322,210)
  a.restore()
  map.image=c
  fixedPrint(map)
  map.needsUpdate=true
}

const nx=.9969988,nz=.077418,axis=-172.1,wall=-82.252108
const along=(x,z)=>x*nz-z*nx-axis
const depth=(x,z)=>x*nx+z*nz-wall
const at=(u,y,d)=>[nx*(wall+d)+nz*(axis+u),y,nz*(wall+d)-nx*(axis+u)]
const trim=[.07,.08,.095],black=[.018,.022,.029],inside=[.005,.006,.009],white=[1,1,1]
const powder=[.681,.692,.704],joint=[.27,.293,.313],coal=[.097,.107,.125]
function rounded(x,y,w,h,r=0,n=3){
  if(!r)return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]]
  const a=[]
  for(let j=0;j<4;j++){
    const u=x+((j===0||j===3)?1:-1)*(w/2-r)
    const v=y+(j<2?1:-1)*(h/2-r)
    for(let k=0;k<=n;k++){
      const theta=(j+k/n)*Math.PI*.5
      a.push([u+Math.cos(theta)*r,v+Math.sin(theta)*r])
    }
  }
  return a
}
const circle=(x,y,r,n=20)=>Array.from({length:n},(_,k)=>[x+r*Math.cos(k*Math.PI*2/n),y+r*Math.sin(k*Math.PI*2/n)])
const lift=(a,z)=>a.map(([x,y])=>[x,y,z])
function artwork(to,feet){
  const pos=[],rgb=[],uv=[]
  let space=to
  const point=(p,k,ab)=>{
    pos.push(...space(...p));rgb.push(...k)
    if(ab)uv.push(...ab);else uv.push(.875,.125)
  }
  function quad(k,a,b,c,d,tex){
    point(a,k,tex?.[0]);point(b,k,tex?.[1]);point(c,k,tex?.[2])
    point(a,k,tex?.[0]);point(c,k,tex?.[2]);point(d,k,tex?.[3])
  }
  function face(k,ring,holes=[],project){
    const path=points=>points.map(([x,y])=>new T.Vector2(x,y))
    const all=ring.concat(...holes)
    for(const ids of T.ShapeUtils.triangulateShape(path(ring),holes.map(path)))
      for(const id of ids)point(all[id],k,project?.(...all[id]))
  }
  function between(k,back,front){
    for(let i=0;i<back.length;i++){
      const j=(i+1)%back.length
      quad(k,back[i],back[j],front[j],front[i])
    }
  }
  function casework(x,y,z,w,h,d,k,r=0){
    const q=rounded(x,y,w,h,r)
    const a=lift(q,z-d/2),b=lift(q,z+d/2)
    between(k,a,b);face(k,b);face(k,a.reverse())
  }
  function label(i,x,y,z,w,h=w,k=white,holes=[]){
    const s=i%4*.25+.125,t=.875-(i>>2)*.25
    const image=(a,b)=>[s+.24*(a-x)/w,t+.24*(b-y)/h]
    face(k,lift(rounded(x,y,w,h),z),holes,image)
  }
  function recess(q,d,s=.143){
    const inner=q.map(([x,y,z])=>[x,y,z-s])
    between(d,q,inner)
    face(inside,inner)
  }
  function bin(x,width,z,category,split){
    // 胴の前面は中央が約4cm膨らみ、投入口の辺りから後へ傾く。
    const w=width-.018,half=w/2,back=z-.504,shoulder=.818,h=1.118
    const plane=z-.014
    const curve=(u,y)=>z-.044*((u-x)/half)**2
    const lower=(u,y)=>[u,y,curve(u,y)]
    const slope=(u,y,extra=0)=>[u,y,plane-.39*(y-shoulder)+extra]
    casework(x,.039,z-.268,w-.044,.078,.432,black)
    casework(x,.429,back+.205,w-.009,.798,.41,trim)
    // 表示を扉の曲面と同じ頂点で描く。傾いた視線でも扉と絵の間を空けない。
    const marks=(split?[x-.116,x+.116]:[x]).map((cx,j)=>({cx,id:category===6?7-j:category+j,hw:split?.079:.091}))
    const strip=[x-half,x-.213,x-.134,x,x+.134,x+.213,x+half,...marks.flatMap(k=>[k.cx-k.hw,k.cx+k.hw])].sort((a,b)=>a-b)
    const heights=[.049,.549,.737,shoulder]
    for(let j=1;j<strip.length;j++){
      const a=strip[j-1],b=strip[j]
      const m=marks.find(k=>Math.abs((a+b)/2-k.cx)<k.hw)
      for(let k=1;k<heights.length;k++){
        const y=heights[k-1],t=heights[k],decal=m&&k===2
        let coords
        if(decal){
          const u=x=>m.id%4*.25+.125+.12*(x-m.cx)/m.hw
          const mid=.875-(m.id>>2)*.25
          coords=[[u(a),mid-.12],[u(b),mid-.12],[u(b),mid+.12],[u(a),mid+.12]]
        }
        quad(powder,lower(a,y),lower(b,y),lower(b,t),lower(a,t),coords)
      }
      quad(joint,lower(a,.049),lower(b,.049),[b,.049,back],[a,.049,back])
      quad(joint,lower(a,shoulder),lower(b,shoulder),[b,shoulder,back],[a,shoulder,back])
    }
    for(const u of [x-half,x+half]){
      const s=u===x-half
      let side=[[u,.049,back],lower(u,.049),lower(u,shoulder),[u,shoulder,back]]
      quad(joint,...(s?side:side.reverse()))
      side=[[u,shoulder,back],slope(u,shoulder,-.035),slope(u,h,-.035),[u,h,back+.094]]
      quad(joint,...(s?side:side.reverse()))
    }
    quad(joint,[x-half,h,back+.094],[x+half,h,back+.094],slope(x+half,h,-.035),slope(x-half,h,-.035))
    quad(coal,[x-half,shoulder,back],[x+half,shoulder,back],[x+half,h,back+.094],[x-half,h,back+.094])
    const r=.035,mid=(h+shoulder)/2
    const incline=(points,extra=0)=>points.map(([a,b])=>slope(a,b,extra))
    const frame=incline(rounded(x,mid,w,h-shoulder,r))
    const surround=incline(rounded(x,mid,w-.056,h-shoulder-.04,.031))
    const lips=incline(rounded(x,mid,w-.082,h-shoulder-.067,.028),-.009)
    // 3164.318、3169.336秒。飲み残し右の2基は左が角穴で本体、右が丸穴でキャップ。
    const apertures=category===6?[incline(rounded(x-.118,mid,.156,.15,.019),-.009),incline(circle(x+.118,mid,.064),-.009)]:split?[x-.118,x+.118].map(a=>incline(circle(a,mid,.071),-.009)): [incline(rounded(x,mid,.357,.176,.036),-.009)]
    const backFrame=frame.map(([a,b,c])=>[a,b,c-.047])
    between(joint,backFrame,frame)
    face(powder,frame,[surround])
    between(joint,lips,surround)
    face([.198,.215,.237],lips,apertures)
    for(const opening of apertures)recess(opening,[.093,.101,.12])
    casework(x-half+.034,.413,curve(x-half+.034,.413)+.004,.022,.027,.013,trim,.006)
  }

  function liquid(x,z){
    // 飲み残し容器の細い水位窓と、左の引手は別のくぼみ。中央の黒線を外す。
    const skin=z-.0105
    const outline=lift(rounded(x,.406,.261,.792),skin)
    const level=lift(rounded(x+.006,.412,.026,.312,.007),skin)
    const hand=lift(rounded(x-.08,.495,.023,.121,.007),skin)
    between(joint,lift(rounded(x,.406,.261,.792),z-.4775),outline)
    face([.89,.884,.848],lift(rounded(x,.406,.261,.792).reverse(),z-.4775))
    face([.912,.915,.89],outline,[level,hand])
    recess(level,joint,.013);recess(hand,trim,.029)
    for(let i=0;i<4;i++){
      const y=.294+.077*i
      quad(joint,[x-.006,y,skin-.011],[x+.004,y,skin-.011],[x+.004,y+.004,skin-.011],[x-.006,y+.004,skin-.011])
    }
    const hole=circle(x,0,.091,24).map(([u,v])=>[u,v+z-.228,.812])
    const deck=lift(rounded(x,z-.238,.263,.479),.812)
    const swap=q=>q.map(([a,b,c])=>[a,c,b])
    const rings=hole.map(([a,b,c])=>[x+(a-x)*.84,z-.228+(b-z+.228)*.84,.807])
    const v=swap(hole),u=swap(rings)
    // 横向きの開口は奥行きの座標で三角形を切る。
    const poly=T.ShapeUtils.triangulateShape(deck.map(p=>new T.Vector2(...p)),[hole.map(p=>new T.Vector2(...p))])
    const pts=swap(deck).concat(v)
    for(const ids of poly)for(let j=2;j>=0;j--)point(pts[ids[j]],powder)
    between(joint,v,u)
    const base=u.map(([a,b,c])=>[a,.804,c])
    between(trim,u,base)
    for(let j=0;j<base.length;j++){
      point([x,.803,z-.228],black);point(base[(j+1)%base.length],black);point(base[j],black)
    }
    label(8,x,.673,z-.0098,.159)
  }
  function food(x,z){
    // 黒い蓋付き容器。角が下ほど狭まり、両側に車輪がある。
    const band=(w,d,y)=>rounded(x,z-.249,w,d,.043).map(([x,v])=>[x,y,v])
    between([.098,.111,.13],band(.35,.406,.032),band(.429,.495,.857))
    for(const a of [-.16,.16])casework(x+a,.083,z-.433,.042,.166,.166,black,.016)
    casework(x,.847,z-.24,.445,.042,.516,joint,.009)
    between([.47,.495,.55],band(.429,.50,.791),band(.448,.523,.861))
    // 黒い容器の口に掛かった淡い袋の折り返し。ふた自体は開閉させない。
    const fold=band(.452,.526,.777).map(([u,h,v],i)=>[u,h+.017*Math.sin(i*2.4),v])
    between([.391,.418,.453],fold,band(.454,.531,.865))
    casework(x,.884,z-.243,.451,.052,.527,coal,.015)
    casework(x,.923,z-.283,.345,.031,.31,coal,.012)
    label(9,x,.643,z-.010,.244,.161)
  }
  function collect(x,z){
    // 右端に独立した回収袋と片流れのない山形の頭部。
    const w=.443,f=z-.424
    const top=[[x-w/2,.602],[x+w/2,.602],[x+w/2,1.004],[x,1.153],[x-w/2,1.004]]
    const rim=(r,d)=>lift(circle(x-.085,.81,r,16),z+d)
    const port=rim(.056,0)
    const shell=lift(top,z)
    between(joint,lift(top,f),shell)
    face(joint,lift(top.slice().reverse(),f))
    face(white,shell,[port],(a,b)=>[.625+.236*(a-x)/w,.375+.232*(b-.872)/.57])
    const steel=[.454,.494,.536]
    const collar=rim(.054,.021),throat=rim(.047,.021)
    between(steel,port,collar)
    between([.72,.736,.751],collar,throat)
    recess(throat,trim,.178)
    // 鍵の背面機構は不明。見えている小さな丸座だけを表す。
    const key=d=>lift(circle(x-.183,.64,.016,10),z+d)
    between(steel,key(0),key(.009));face(black,key(.009))
    const panel=lift(rounded(x,.305,w,.594),z)
    // 上は小さな角丸、下は半円に近い切り欠き。回収袋は窓の奥。
    const mouth=lift(rounded(x,.345,.335,.412,.026,4).map(([a,b],i)=>{
      if(i<10)return [a,b-.016]
      const t=Math.PI*(1+(i-10)/9)
      return [x+.1675*Math.cos(t),.284+.155*Math.sin(t)]
    }),z)
    face([.434,.461,.483],panel,[mouth])
    between(joint,lift(rounded(x,.305,w,.594),f),panel)
    const rear=mouth.map(([a,b])=>[a,b,z-.247])
    between(trim,rear,mouth)
    face(black,rear)
    const sack=(r,y,t)=>circle(x,z-.151,1,12).map(([u,d],j)=>[x+(u-x)*r,y+.012*Math.cos(j*1.8+t),z-.143+(d-z+.151)*r*(.844+.117*Math.sin(j*2.7+t))])
    between([.48,.514,.544],sack(.084,.146,0),sack(.157,.235,1))
    between([.545,.567,.599],sack(.157,.235,1),sack(.12,.55,2))
    between([.59,.608,.637],sack(.12,.55,2),sack(.132,.597,3))
  }
  // 西側の独立した4台。上の壁面は既設のまま。窓の中は3列の見本と受け棚。
  function drinks(){
    space=westAt
    const blue=[.014,.068,.318],navy=[.011,.048,.203],glass=[.118,.194,.299]
    const chrome=[.29,.328,.393],rim=[.309,.364,.452],light=[.341,.372,.441]
    // 893-1、893-2。下地の機器の写り込みを角と脚の隙間で二重に見せない。
    quad([.012,.035,.116],[.001,.001,.008],[5.405,.001,.008],[5.405,2.01,.008],[.001,2.01,.008])
    // 角を挟んだ西と北の二つの額。読めない細字や図版は追加しない。
    function panel(x,y,w,h,d){
      casework(x,y,d+.016,w,h,.032,black)
      const a=x-w*.417,b=x+w*.417,z=d+.035
      const stripe=(v,t,col)=>quad(col,[a,v,z],[b,v,z],[b,t,z],[a,t,z])
      if(h<.5)stripe(y-h*.42,y+h*.42,rim)
      else{
        stripe(y-h*.426,y-.092,rim)
        stripe(y-.018,y+.04,rim)
        stripe(y+.04,y+h*.41,[.069,.096,.132])
        stripe(y-.092,y-.018,[.051,.21,.429])
      }
    }
    panel(.182,1.406,.284,.436,.009)
    space=(q,y,v)=>westAt(-v,y,q)
    panel(-.4,1.363,.495,.714,.001)
    space=westAt
    // 値札や品名・価格は読めない。実写で分かる段ごとの濃淡のみ。
    const tones=[[.205,.292,.354],[.54,.506,.442],[.559,.622,.686],[.165,.221,.209],[.275,.373,.516]]
    for(let n=0;n<4;n++){
      const x=1.075+1.24*n
      const box=(dx,y,z,w,h,d,c)=>casework(x+dx,y,z,w,h,d,c)
      const board=(dx,y,z,w,h,c)=>quad(c,[x+dx-w/2,y-h/2,z],[x+dx+w/2,y-h/2,z],[x+dx+w/2,y+h/2,z],[x+dx-w/2,y+h/2,z])
      box(0,.055,.413,1.2,.114,.838,chrome)
      for(const u of [-.496,.496])box(u,.147,.438,.089,.071,.658,black)
      box(0,1.077,.381,1.221,1.82,.696,n?blue:navy)
      box(0,.507,.733,1.212,.678,.056,blue)
      box(0,1.421,.773,1.213,1.143,.108,navy)
      // 商品窓の奥行きと仕切、下段の受取り口、右寄りの操作部分。
      board(0,1.434,.83,1.128,.989,glass)
      for(let j=0;j<3;j++){
        const y=1.014+j*.317
        box(0,y,.855,1.14,.047,.063,j===2?light:rim)
        board(0,y+.04,.866,1.122,.036,chrome)
        for(let i=0;i<11;i++){
          const a=-.506+.101*i
          const color=tones[(i*3+j*2+n)%tones.length]
          const t=y+.067,h=t+(i%3===0?.144:.169)
          quad(color,[x+a-.038,t,.847],[x+a+.038,t,.847],[x+a+.038,h,.847],[x+a-.038,h,.847])
          quad(rim,[x+a-.038,h,.847],[x+a+.038,h,.847],[x+a+.019,h+.035,.847],[x+a-.019,h+.035,.847])
        }
      }
      for(const u of [-.582,.582])box(u,1.425,.851,.045,1.066,.057,blue)
      box(0,1.95,.858,1.15,.041,.074,chrome)
      box(.281,.794,.81,.178,.255,.105,black)
      board(.281,.839,.864,.114,.092,glass)
      box(.416,.786,.804,.074,.284,.097,chrome)
      box(-.145,.508,.781,.721,.21,.041,navy)
      board(-.145,.506,.805,.642,.16,inside)
      quad([.283,.329,.406],[x-.468,.486,.846],[x+.177,.486,.846],[x+.177,.574,.81],[x-.468,.574,.81])
      box(-.145,.443,.824,.663,.032,.071,trim)
      // 893-2と239-2・3。右端は通路側から壁側へ読ませる。
      if(n===0||n===3){
        const l=x+(n ? .613 : -.613),a=n ? .77 : .042,b=n ? .042 : .77
        quad(white,[l,.17,a],[l,.17,b],[l,1.987,b],[l,1.987,a],
          [[.754,.254],[.996,.254],[.996,.496],[.754,.496]])
      }
      const [X,,Z]=westAt(x,0,.422)
      feet(X,Z,1.175,.802,.5,Math.atan2(-nx,-nz),.0027,.182)
    }
    space=to
  }
  function build(name,light,meshes){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    // 影の形状だけを使う時に表示面を作らず、本描画か反射で初めて必要になる時に一度だけ作る。
    const map=new T.CanvasTexture(null)
    map.anisotropy=innerWidth<800?4:8
    const mat=light.material(10,map,white,true)
    const previous=mat.onBeforeRender
    mat.onBeforeRender=function(...args){
      printSheet(map)
      mat.onBeforeRender=previous
      return previous.apply(this,args)
    }
    mat.addEventListener('dispose',()=>map.dispose())
    const obj=new T.Mesh(geo,mat)
    obj.name=name;meshes.push(obj)
    const contact=feet.add()
    contact.removeFromParent()
    contact.name=name+'の接地影'
    contact.material.addEventListener('dispose',()=>contact.dispose())
    meshes.push(contact)
  }
  return {bin,liquid,collect,food,casework,build,drinks}
}
// 西側の北隅から南へu、壁から外（西）へd。3-88-0の左端からの距離。
const westAt=(u,y,d)=>at(7.15834-u,y,-9.50073-d)
const start=1.668,end=6.982
export function waterReturnsBlocked(x,z){
  if(x< -104&&x> -106.6&&z>156.54&&z<163.04){
    const s=7.15834-along(x,z),v=-9.50073-depth(x,z)
    if(s>.311&&s<5.558&&v>-.045&&v<1.03)return true
  }
  if(x< -95.5||x> -93.7||z<157.8||z>163.92)return false
  const u=along(x,z),d=depth(x,z)
  if(u<start-.156||u>end+.16||d<-.1)return false
  return d<.77-.00625*(u-2.1)
}
export function waterReturns(meshes,light){
  const wall=meshes.find(m=>m.userData.group===88&&m.userData.label==='3-88-0')
  if(!wall)return
  // 端の2頂点はこの壁の4三角形だけが使っている。腰下の写真を上の同じ仕上げで覆い、上窓のUVは維持。
  const {position:p,uv}=wall.geometry.attributes
  for(const i of [20670,20674]){
    if(i>=p.count||Math.abs(along(p.getX(i),p.getZ(i))-(i===20670?-2.29258:7.15834))>.004||Math.abs(depth(p.getX(i),p.getZ(i)))>.006||Math.abs(p.getY(i)+.0256)>.002||Math.abs(uv.getY(i)-.484)>.0003)return
  }
  for(const i of [20670,20674])uv.setY(i,.4598)
  uv.needsUpdate=true
  const feet=contacts(new T.Group())
  const shape=artwork(at,feet)
  const row=[[2.12,2.72,0],[2.72,3.32,1],[3.32,3.92,2],[3.92,4.52,3],[4.52,5.075,4],[5.351,5.948,6],[5.948,6.529,6]]
  for(const [a,b,j] of row){
    const x=(a+b)*.5
    shape.bin(x,b-a,.591-.00625*(x-2.1),j,j>=4)
  }
  shape.drinks()
  shape.food(1.889,.593)
  shape.liquid(5.213,.561)
  shape.collect(6.756,.568)
  const [x,,z]=at((start+end)*.5,0,.315)
  feet(x,z,end-start,.514,.52,Math.atan2(nx,nz),.003,.23)
  shape.build('水辺西棟・資源回収箱の列',light,meshes)
}
