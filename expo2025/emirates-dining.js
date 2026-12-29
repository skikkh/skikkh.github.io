// P18・大屋根リング側から見て左。外の通路とレストランの引戸。
// 4月29日の角の案内、現地40・41の同じ2面、現地8・20・26・43の戸と庇。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {diningJambs,opening,diningLocal,waySigns,pathLights,sidePots,rightLights} from './emirates-dining-way.js'

const yaw=-Math.atan(.26919)
function point(t,y,n){
  const [u,v]=diningLocal(t,n)
  return new T.Vector3(u,y,v)
}
function along(put,t,y,n,length,height,depth,color){
  const [u,v]=diningLocal(t,n)
  put(u,y,v,length,height,depth,color,yaw)
}

// 向かって左の建具が右の固定ガラス側へ重なった開放時の姿。閉じた姿は現地20。
// 戸口には壁の三角形を張らず、ここで固定面と引戸を別々に立てる。
export function diningEntry(glass,metal,panes){
  const [a,b,c]=diningJambs,mid=(a+c)*.5,al=0xe6e7df,shade=0xb9bdb7
  const box=(t,y,n,w,h,d,color=al)=>along(glass,t,y,n,w,h,d,color)
  const strip=(t,y,n,w,h,d,color)=>along(metal,t,y,n,w,h,d,color)
  for(const t of [a,c])box(t,1.238,-.064,.093,2.45,.165)
  box(mid,2.411,-.069,c-a,.112,.182)
  box(mid,2.611,-.056,c-a+.10,.292,.148)
  box(mid,2.496,-.598,c-a+.18,.051,1.142)
  strip(mid,2.523,-1.157,c-a+.19,.021,.038,shade)
  strip(mid,2.367,-.133,c-a-.09,.015,.067,0x514f4b)
  box(opening,2.351,-.178,.274,.036,.095,0x252523)
  box(opening-.08,2.343,-.227,.014,.009,.005,0x78ba97)
  strip(mid,.021,-.049,c-a,.014,.175,0x807e77)
  strip(opening,.030,-.071,c-b-.08,.006,.024,0x393932)
  for(const [lo,hi,n]of [[a+.047,b,-.024],[a+.081,b+.038,-.10]]){
    for(const t of [lo,hi])box(t,1.188,n,.049,2.308,.047)
    box((lo+hi)*.5,.083,n,hi-lo,.098,.052)
    box((lo+hi)*.5,2.316,n,hi-lo,.065,.051)
    const end=(t,y)=>point(t,y,n).toArray()
    panes.push([end(lo+.02,.127),end(hi-.02,.127),end(hi-.02,2.29),end(lo+.02,2.29)])
  }
}

// カタール館側2面と背面1面。基準データで地面から立っている箱の外形は庇。
// 点群と施工写真で高さと張出しを分離。表示と開閉は不詳。いずれも閉じたまま。
export function sideEaves(glass,metal,depth){
  for(const [a,b,h,d]of [[25.073,29.720,2.32,.84],[36.502,38.62,2.414,.835]]){
    const u=(a+b)/2,v=depth(u)
    glass(u,h+.068,v+d/2,b-a,.104,d,0xe3e6e3)
    metal(u,h+.077,v+d,b-a,.036,.025,0xa7afaf)
    glass(u,h/2,v-.006,b-a-.04,h,.047,a<30?0x95a3a8:0xb8c3c6)
    if(a<30){
      // 縦の強い反射の5列。白い方の面に同じ割りは加えない。
      for(const x of [25.35,26.35,27.35,28.35,29.35])glass(x,h/2,v+.04,.069,h,.091,0xd0d7d7)
    }
  }
  const angle=Math.atan2(22.91,14.30),c=Math.cos(angle),s=Math.sin(angle)
  const back=(a,y,b,w,h,d,col)=>glass(46.42+c*a+s*b,y,-2.53-s*a+c*b,w,h,d,col,angle)
  back(0,2.333,.364,2.26,.112,.754,0xbfc5c5)
  back(0,1.13,-.028,2.255,2.282,.054,0x72797c)
  for(const x of [-1.096,1.096])back(x,1.137,.013,.068,2.28,.104,0x858c90)
}

// 木組みは札の奥にも続く。角の4本・戸口の3本、横木を縛る斜めの紐と後脚。
function lattice(box,round){
  for(const [i,[t,n,width,h,depth]]of waySigns.entries()){
    const count=i?3:4,step=(width-.116)/(count-1)
    const front=t-.044
    for(let j=0;j<count;j++){
      const z=n+(j-(count-1)/2)*step
      for(const d of [-.012,.012])
        round.bar(point(t,.055,z+d),point(t,h,z+d),.024,d<0?0xb88f6b:0x926644)
      if(j===0||j===count-1)box.bar(point(t,.438,z),point(t+depth-.045,.052,z),.017,0x745541)
    }
    const levels=i?[.207,.254,.302,.354,.474,.636,.794,.955,1.114,1.275,1.434,1.59]:
      [.218,.279,.341,.479,.621,.763,.905,1.047,1.189,1.331,1.473,1.615,1.741]
    for(const y of levels){
      for(const dy of [-.011,.011])
        round.bar(point(front,y+dy,n-width/2),point(front,y+dy,n+width/2),.024,dy<0?0xa77d55:0xc49a71)
      for(let j=0;j<count;j++){
        const z=n+(j-(count-1)/2)*step
        for(const s of [-1,1])
          round.bar(point(front-.013,y-.023,z-.022*s),point(front-.013,y+.023,z+.022*s),.007,0x654732)
      }
    }
    for(let j=0;j<6;j++){
      const y=.04+.022*j
      for(const x of [t-.045,t+depth-.05])along(box,x,y,n,.03,.021,width,0x977050)
      for(const z of [n-width*.5+.018,n+width*.5-.018])along(box,t+depth*.5-.045,y,z,depth,.021,.025,0x876141)
    }
  }
}
// 現地40・41は「ショップ」の箇所が隠された組。印字を読めない二次元コードは複製しない。
function boards(root,light,box){
  const entries=[[0,.07,1.48,.293,.412],[0,-.062,.934,.293,.412],[1,0,1.208,.235,.676]]
  for(const [i,d,y,w,h]of entries)along(box,waySigns[i][0]-.068,y,waySigns[i][1]+d,.014,h,w,0xe8e1d6)
  if(typeof document==='undefined')return
  const cv=document.createElement('canvas')
  cv.width=768;cv.height=704
  const c=cv.getContext('2d')
  c.fillStyle='#eee8de';c.fillRect(0,0,768,704)
  c.fillStyle='#242629';c.textAlign='right'
  const text=(x,y,l,sz,rtl=false)=>{
    c.direction=rtl?'rtl':'ltr'
    c.font='600 '+sz+'px Arial,sans-serif'
    c.fillText(l,x,y,214)
  }
  function arrow(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle)
    c.strokeStyle='#282931';c.lineWidth=6;c.lineCap='square'
    c.beginPath();c.moveTo(-26,0);c.lineTo(26,0);c.moveTo(6,-20);c.lineTo(26,0);c.lineTo(6,20);c.stroke();c.restore()
  }
  arrow(207,54,0)
  text(233,198,'مدخل الجناح',26,true);text(233,243,'パビリオン入口',25)
  text(233,294,'Pavilion',28);text(233,334,'Entrance',28)
  arrow(303,56,-Math.PI/2)
  c.fillStyle='#e4ded4'
  for(const y of [86,181,269])c.fillRect(388,y,101,35)
  c.fillStyle='#242629'
  text(489,172,'المطعم',27,true);text(489,254,'レストラン',26);text(489,338,'Restaurant',26)
  text(742,122,'المطعم',30,true);text(742,245,'レストラン',29);text(742,353,'Restaurant',29)
  // 小さな行は実写で位置のみ判別。読めない小字・コードの内容は追加しない。
  c.fillStyle='#8f8a82'
  for(const [x,y,w] of [[272,273,64],[650,462,74]]){
    c.fillStyle='#b7b1a8';c.fillRect(x,y,w,w)
    c.fillStyle='#7d786f'
    for(let j=0;j<8;j++)c.fillRect(x+3,y+5+j*(w-9)/8,w-6,1.3)
  }
  for(const [y,w] of [[569,82],[587,129],[603,103]])c.fillRect(732-w,y,w,3)
  const p=[],uv=[]
  for(const [j,[i,d,y,w,h]]of entries.entries()){
    const [t,n]=waySigns[i]
    const x=t-.077,z=n+d
    for(const [a,b]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      p.push(...point(x,y+(b-.5)*h,z+(a-.5)*w).toArray())
      uv.push((j*256+2+a*252)/768,1-(2+(1-b)*(j===2?700:356))/704)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  const tex=new T.CanvasTexture(cv);tex.anisotropy=4
  const m=light.material(0,tex,[1,1,1])
  m.side=T.FrontSide
  m.fragmentShader=clean(m).replace('if(any(isnan(result))',`
    result=mix(result,base*vec3(.84,.78,.68),.25+.28*night);
    if(any(isnan(result))`)
  m.addEventListener('dispose',()=>tex.dispose())
  const mesh=new T.Mesh(geo,m);mesh.name='P18 正面の分岐と引戸のレストラン案内';root.add(mesh)
}
function clean(m){
  return m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
}
// 昼の四月二十九日、現地1・41。角の円柱と通路側に首を出した短い照明。
// 照度と点灯時刻は不明。電球の色温度や配光器を新設せず、夜の近傍の床だけ明るくする。
function edge(box,round){
  const dark=0x54534c
  const post=(a,b,r,c)=>round.bar(point(-.31,a,-.03),point(-.31,b,-.03),r,c)
  post(.025,.635,.088,0x757673);post(.633,.67,.088,0x302e2b)
  post(.67,.80,.079,0xe3ded0);post(.796,.835,.088,0x34332e)
  for(const t of pathLights){
    along(box,t,.415,-1.985,.062,.78,.069,dark)
    along(box,t,.815,-1.925,.066,.038,.189,dark)
    along(box,t,.79,-1.89,.049,.015,.102,0xebe5d4)
  }
  for(const u of rightLights){
    box(u,.352,4.24,.056,.67,.058,dark)
    box(u,.697,4.166,.06,.035,.196,dark)
    box(u,.676,4.127,.049,.014,.099,0xece6d6)
  }
  // 木口の見える縁と隣棟の黒い路面との境。細長い木の上面は現地41。
  for(const [a,b]of [[-.78,3.9],[3.9,8.98],[8.98,15.31]]){
    const x=(a+b)/2,n=a>8?-2.53:-2.33
    along(box,x,.197,n,b-a-.012,.35,.128,0x977551)
    along(box,x,.383,n,b-a-.008,.046,.157,0xbd9c78)
  }
  along(box,8.98,.208,-2.43,.105,.377,.225,0xa5835f)
}
// 戸の先に写る浅い丸鉢。点群の二つの塊と現地27・41で位置を絞る。
// 葉の向き・本数は近似。草の穂は手前、奥に小枝が広がる。隣棟の黒い路地には置かない。
function planters(root,light,round){
  const pos=[],rgb=[]
  const face=(a,b,c,color)=>{pos.push(...a.toArray(),...b.toArray(),...c.toArray());rgb.push(...color,...color,...color)}
  for(const [i,[t,n,r]]of sidePots.entries()){
    const P=(a,y,R)=>point(t+R*Math.cos(a),y,n+R*Math.sin(a))
    const rim=i?.54:.39
    const profile=[[.022,.48],[rim*.32,.76],[rim*.67,.94],[rim,1],[rim+.016,.92],[rim-.033,.9]]
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10,b=a+Math.PI/10
      for(let z=1;z<profile.length;z++){
        const [h,R]=profile[z-1],[H,Q]=profile[z]
        const c=z===4?[.60,.55,.45]:[.435,.410,.358]
        const A=P(a,h,r*R),B=P(b,h,r*R),C=P(a,H,r*Q),D=P(b,H,r*Q)
        face(A,C,D,c);face(A,D,B,c)
      }
      face(P(a,rim-.033,r*.9),P(b,rim-.033,r*.9),P(0,rim-.033,0),[.23,.18,.105])
    }
    for(let j=0;j<72;j++){
      const a=j*2.39996,h=.34+.58*(.5+.5*Math.sin(j*21.73)),d=.05+r*(.14+.72*(.5+.5*Math.sin(j*163.4)))
      const A=P(a,rim-.038,d*.55),B=P(a-.045,rim+.55*h,d),C=P(a+.045,rim+.55*h,d),D=P(a,rim+h-d*.49,d+.115)
      const c=[[.30,.39,.20],[.40,.48,.235],[.49,.50,.27],[.32,.40,.25]][j%4]
      face(A,B,C,c);face(B,C,D,c)
    }
    if(!i){
      for(const a of [.4,1.7,2.1,3.8,4.2,5.2]){
        const y=1.51+.2*Math.sin(a*5.8)
        round.bar(P(a,rim,.08),P(a,y,.30),.009,0xb6a071)
        for(let j=0;j<9;j++){
          const s=j*2.4
          face(P(a,y-.09,.29),P(a+s*.02,y+.09,.31+.045*Math.sin(s)),P(a,y+.225,.362),[.81,.746,.594])
        }
      }
    }
    // 奥の枝葉は venue-stock.js の既存株5666を使い、ここでは重ねない。
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const m=light.material(0,null,[1,1,1],true);m.side=T.DoubleSide
  const mesh=new T.Mesh(g,m);mesh.name='P18 引戸奥の丸鉢と植栽';root.add(mesh)
}
// 角から引戸直後まで白い長方形の舗装。その先で敷き材が変わる（現地1・7・41）。
function paving(root,light){
  const p=[],uv=[]
  const quad=(a,b,c,d)=>{
    for(const q of [a,b,c,a,c,d]){
      p.push(q[0],.022,q[1])
      uv.push(q[0],q[1])
    }
  }
  const side=diningLocal
  // 斜辺の端で正面舗装に取り付く。同じ平面を二度張らない。
  // 施工1・9。水盤に接する通路は灰色で、前庭との境で目地の向きが変わる。
  quad([-8.43,.04],[-8.43,4.02],[43.06,4.02],[43.06,.04])
  const first=side(-6,0)
  quad(first,[-14.19,-28.40],[-8.62,-28.40],side(0,0))
  for(const [a,b,w]of [[-6,8.98,2.30],[8.98,15.35,2.52],[15.35,18.55,2.51]])
    quad(side(a,-w),side(a,0),side(b,0),side(b,-w))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const m=light.material(0,null,[1,1,1]);m.side=T.DoubleSide
  m.fragmentShader=clean(m).replace('vec3 base=tint*col;',`
    vec2 aisle18=mat2(1.,-.26919,.26919,1.)*(U+vec2(8.40,41.03))/length(vec2(1.,.26919));
    vec2 tile18=(aisle18.y<0.?aisle18:U)/vec2(.4,.2);
    vec2 w18=max(fwidth(tile18),vec2(.001)),f18=abs(fract(tile18+.5)-.5);
    vec2 edge18=1.-smoothstep(vec2(.003,.006),vec2(.003,.006)+w18,f18);
    float seam18=max(edge18.x,edge18.y)*(1.-smoothstep(.20,.64,max(w18.x,w18.y)));
    float fleck18=fract(sin(dot(floor(tile18),vec2(37.6,78.2)))*951.43);
    vec3 base=vec3(.808,.797,.763)*(.963+.052*fleck18)*(1.-.26*seam18);
    if(aisle18.y>0.&&U.x> -10.8&&U.y> -39.4){
      vec2 chip18=U*43.;
      float h18=fract(sin(dot(floor(chip18),vec2(1.613,7.421)))*358.15);
      base*=1.-.48*step(.81,h18)*(1.-smoothstep(.5,2.,length(fwidth(chip18))));
    }
    if(aisle18.x>15.35)base=vec3(.59,.53,.43);
    if(U.y>0.)base=vec3(.627,.608,.582)*(.977+.026*fleck18);
    if(dist>145.)discard;`).replace('if(any(isnan(result))',`
    float gap18=min(min(abs(aisle18.x-4.13),abs(aisle18.x-9.30)),abs(aisle18.x-14.52));
    float foot18=exp(-1.85*gap18*gap18-2.8*(aisle18.y+1.55)*(aisle18.y+1.55));
    float spill18=exp(-.61*abs(aisle18.y))*(1.-smoothstep(14.6,18.55,aisle18.x));
    if(U.y>0.){
      float near18=abs(mod(U.x-(U.x<20.?1.18:1.32)+2.5,5.)-2.5);
      foot18=(U.x>18.6&&U.x<23.8||U.x< -6.31)?0.:exp(-2.21*near18*near18-1.45*(U.y-3.63)*(U.y-3.63));
      spill18=0.;
    }
    result+=base*vec3(.16,.16,.15)*(1.-power);
    result+=base*vec3(.94,.713,.45)*night*(.09+.26*spill18+.43*foot18);
    if(any(isnan(result))`)
  const mesh=new T.Mesh(g,m);mesh.name='P18 正面左からレストランへの石張り';root.add(mesh)
}
export function diningPath(root,light){
  const m=light.material(0,null,[1,1,1])
  m.fragmentShader=clean(m).replace('if(any(isnan(result))',`
    result+=base*vec3(.34,.26,.16)*night;
    if(base.r>.79&&base.b>.70&&P.y>.64&&P.y<.81)result+=vec3(1.33,1.12,.76)*night;
    if(any(isnan(result))`)
  const box=batch(root,m),round=batch(root,m,new T.CylinderGeometry(.5,.5,1,8))
  lattice(box,round);boards(root,light,box);edge(box,round);planters(root,light,round)
  box.add().name='P18 案内の脚と通路の縁・足元灯'
  round.add().name='P18 札の木組みと結び・角灯・枝'
  box.close();round.close()
  paving(root,light)
}
