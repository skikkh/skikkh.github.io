import * as T from './lib/three.module.min.js'
import {axis,V,forward,attach,panes,meshBatch} from './join.js'
import {incandescent} from './fixtures.js'
import {marketGuide} from './ext-w-market-west.js'

const ferro=0x545358,dark=0x333234,zinc=0xb4b5b3,white=0xf6f2e8,alloy=0x8b8c92
// 外壁は幅約9.6cmの平らな面と細い溝の繰り返し。間隔は実写702番の折り目117本から12.2cm。
// seams: 上下の見切り。正面は折り目が地面から2階の床まで続き、間に明るい見切りが無い。origin: 折り目を数え始める角。
const PITCH=.1222
function panels(S,face,start,end,h0,h1,color=ferro,seams=[h0+.015,h1-.013],trim=alloy,origin=end){
  const width=end-start
  const h=h1-h0,y=(h1+h0)*.5
  face.metal((start+end)*.5,y,-.069,width,h,.136,0x414144)
  for(let j=Math.floor((origin-end)/PITCH);;j++){
    const a=Math.max(start,origin-(j+1)*PITCH+.013),b=Math.min(end,origin-j*PITCH-.013)
    if(origin-j*PITCH<=start)break
    if(b-a>.012)face.metal((a+b)*.5,y,.027,b-a,h-.004,.058,color)
  }
  for(let v of seams)face.metal((start+end)*.5,v,.038,width,.027,.069,trim)
}
// W01の正面入口。2階の床・手すり・軒天と灯具は西市場の外廊下に含まれる。
function canopy(S,face,w){
  face.box(w*.5,3.177,-1.874,w,.092,3.711,0xc8c9c7)
  const l=Math.ceil(w/2.614),h=3.101
  for(let j=0;j<l;j++){
    const u=(j+.5)*w/l
    face.put(S.disk,u,h,-1.251,.202,.042,.202,0x67676a)
    face.put(S.unit,u,h-.029,-1.251,.115,.023,.115,0xfff6db)
    face.beam(u,h-.097,-1.251,.147,[3.171,2.834,2.511],5.446,.482,[0,-1,0],.051)
  }
}
// posts を渡すと、方立を等間隔でなく実測の位置に立てる。
function doors(S,face,start,end,glass,h0=.027,h1=3.142,n=9,door=1,posts){
  const mid=(h0+h1)*.5,H=h1-h0
  for(let j=0;j<=n;j++){
    const u=posts?posts[j]:start+(end-start)/n*j,w=posts?(posts[j+1]??u)-u:(end-start)/n
    face.metal(u,mid,0,.056,H,.097,alloy)
    face.metal(u+.011,mid,.051,.009,H,.013,zinc)
    if(j===n)continue
    const active=door===j||door+1===j
    const p=u+w*.5
    face.metal(p,h1-.061,.028,w,.119,.154,zinc)
    face.metal(p,h0+.034,.012,w,.059,.105,alloy)
    face.metal(p,h1-.574,0,w,.055,.097,zinc)
    face.put(glass,p,mid,-.009,w-.055,H-.061,.018,white)
    for(let k=0;k<2;k++)face.put(S.disk,u+(.255+.49*k)*w,h0+1.119,.009,.041,.008,.041,white,0,Math.PI*.5)
    if(active){
      const x=j===door?u+w-.124:u+.124
      face.pipe(x,h0+.853,.132,.036,.879,.036,0x474748)
      for(const y of [h0+.443,h0+1.27])face.pipe(x,y,.088,.034,.101,.034,dark,0,Math.PI*.5)
      face.metal(p,h1-.564,.079,w,.101,.139,alloy)
      face.metal(p,h1-.598,.149,.127,.044,.014,dark)
    }
  }
}
function entrance(S,block,glass){
  const {box,metal,lens,print,beam}=S
  // 120号棟の南面（t=-27.01）は躯体を残す。1階はD101の戸、2階はD-203の
  // 外廊下に合わせて各々が開口を抜くので、W01の旧立面・背板をかぶせない。
  const label='3-3-0'
  S.cut={...S.cut,[label]:S.cut[label].filter(i=>i<404||i>409)}
  const F=axis(S,0,0,14.403,0)
  const E=axis(S,14.403,0,14.403,-8.11)
  const W=axis(S,-31.0552,-34.96736,0,0)
  // hall-n05-shell.js の折板下端（CUT-.02）で接続。斜面は西端から25mで
  // 外廊下の端（s=-65.75、t=-18.89）に当たる。そこより西は全高を維持。
  const base=4.60
  panels(S,W,0,25,0,11.324)
  panels(S,W,25,W.len,0,base)
  panels(S,F,0,2.83,.87,3.15,ferro,[.885],dark,14.403)
  // 左端の腰は灰色のコンクリート（実写702番、高さ約.87m）。
  F.box(1.415,.435,-.03,2.83,.87,.14,0xb9b8b4)
  // 硝子の右端と方立は、協会の360度実写702番で、右の角から外壁の折り目を数えて決めた。
  panels(S,F,10.518,14.403,0,3.15,ferro,[.015],dark)
  panels(S,F,0,14.403,3.151,base,ferro,[base-.013],dark)
  canopy(S,F,11.023)
  marketGuide(S,F)
  // 左の4本は館内の入口（hall-w01.js）が使う開口に合わせてあり、動かさない。
  doors(S,F,2.822,10.512,glass,.025,3.144,9,1,[2.822,3.73,4.638,5.547,6.106,6.989,7.871,8.747,9.626,10.512])
  // W01の案内板は動線に沿った2面。側面の角に入るアルミ止縁。
  const luminous=incandescent(S.light,[.82,.91,.95],1.81,1.29)
  const blue=S.light.material(5,null,[.068,.314,.573]),navy=S.light.material(5,null,[.045,.106,.173]),red=S.light.material(5,null,[.711,.143,.173])
  for(const [X,Z]of [[3.174,.123],[3.686,-2.141]]){
    box(X,1.531,Z,.502,3.041,.14,0xafaeb0)
    lens(X,1.538,Z+.075,.451,2.922,.014,0xdaf6ff)
    const label=(str,y,w,h,mat)=>print(str,V(X,y,Z+.109),forward,w,h,.006,mat)
    label('Theme',2.335,.339,.092,red)
    label('Weeks',2.237,.339,.092,blue)
    box(X,1.951,Z+.095,.267,.112,.019,0x1179ac)
    label('W01',1.923,.137,.053,luminous)
    label('テーマウィークスタジオ',1.762,.397,.047,navy)
    label('Theme Weeks Studio',1.681,.373,.037,navy)
    box(X,1.393,Z+.104,.19,.034,.019,0x2586bf)
    for(let a of [-1,1])box(X-.083,1.393+.027*a,Z+.104,.041,.102,.021,0x2586bf,0,0,a*.887)
  }
  box(7.424,.006,-1.813,9.377,.017,3.726,0x9f9a92)
  box(7.416,1.597,-3.612,9.301,3.193,.163,0xdcdad1)
  for(let x of [2.876,10.47])box(x,1.604,-1.692,.13,3.216,3.347,0xd5d3d1)
  box(4.508,1.212,-3.51,1.587,2.418,.072,0x34333b)
  box(4.505,1.718,-3.467,1.541,1.13,.011,0xd29d61)
  for(let i=0;i<3;i++)metal(4.497,1.287+.296*i,-3.421,1.56,.034,.061,0x373539)
  lens(4.244,1.504,-3.399,.371,.515,.012,0xefbd7b)
  box(7.832,1.753,-3.501,4.208,.896,.042,0x782a2e)
  box(7.832,1.753,-3.476,4.156,.837,.009,0xf9f4e9)
  for(const [t,x,y,w,h,c]of [['大阪を代表するグルメが集結',7.753,1.959,3.04,.159,navy],['1000',7.699,1.686,.676,.203,red],['席',8.226,1.679,.205,.194,navy],['フードコート',7.83,1.418,2.29,.211,navy]]){
    print(t,V(x,y,-3.461),forward,w,h,.008,c)
  }
  for(const x of [4.46,7.32,9.6]){
    lens(x,3.052,-1.543,1.288,.033,.282,0xfdfbf4)
    beam(x,2.926,-1.63,1.029,[6.311,6.014,5.339],4.211,.618,[0,-.91,-.24],.54)
  }
  beam(6.614,2.45,-1.56,3.16,[4.946,4.522,4.074],5.34,.975,[0,-.48,.94],.251)
  beam(7.45,2.663,-1.407,2.316,[4.816,4.832,4.141],4.815,.764,[0,-.259,-.962],.467)
  // 側壁の通行止めは avenue-fittings.js、段と手すりは event-walls.js に一組ある。
  panels(S,E,0,E.len,0,base)
  block(.006,.015,14.4,.015,.209)
}
// 前の卓、腰掛け、傘は avenue-fittings.js の northernDining が、ほかの店先と同じ部品で置く。
export function studio(S,block){
  const glass=panes(S,[.184,.241,.271],.319)
  entrance(S,block,glass)
  glass.add()
}
