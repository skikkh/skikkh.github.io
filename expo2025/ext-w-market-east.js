// リングサイドマーケットプレイス東の化粧室（WC33）の表示。女子、男子、車いす用の扉2枚、男女の案内板。
// 形と位置は協会の実写641（正面、晴れ）と693（斜め、曇り）で測った。u は棟に沿って東、v は大屋根リング側（ext-ring-markets.js と同じ）。
// 女子の印の赤と札の字は、来場者の写真 mamamap 107346（昼）と実写641で確かめた。
// 実写で読めない物（男子の札の字と色、案内板の間取り図と一覧の字、扉の小さな図記号の中身）は描かず、白い角丸の地だけを置く。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'

const W=1400,H=1450,black='#2c2d32',cream='#fbfbf2',ink='#2b2a2c',red='#c5323f'
const woman='M56 159L65 98Q68 81 91 81H103Q125 81 130 99L137 159L127 161L114 120L113 130L130 184H111L106 255H87L81 184H63L81 127L80 115L68 161Z'
const man='M161 169L162 111Q162 83 191 83H216Q245 83 246 111V169H234L231 115L226 116L219 256H205L202 176L199 256H184L179 115L175 114L174 169Z'
function paint(p){
  const {c,box,round,shape,oval,text}=p
  box(0,0,W,H,black)
  // 男女の案内板 540×1450
  picto(p,'男女',97,100,350)
  text('トイレ',198,472,146,44,cream,600);text('Toilets',224,526,92,25,cream,500)
  for(const [x,n]of [[82,4],[298,3]])for(let i=0;i<n;i++)round(x,1008+i*55,40,40,5,cream)
  round(270,1210,180,130,8,cream)
  // 車いす用の扉の札 400×860。左の扉は小さな図記号が4つ、右の扉は2つ。
  for(const [x,n]of [[560,2],[980,1]]){
    picto(p,'車椅子',x+54,34,292)
    text('バリアフリートイレ',x+38,346,324,36,cream,600);text('Accessible Toilet',x+94,392,212,22,cream,500)
    for(let i=0;i<n;i++)for(const k of [36,227])round(x+k,443+i*196,138,144,14,cream)
  }
  // 女子と男子の札 400×400
  text('女性用トイレ',626,1227,268,34,cream,600);text('Women',704,1268,112,17,cream,500)
  for(const [x,d,mid]of [[560,woman,97],[980,man,203]]){
    round(x+66,948,268,268,16,cream)
    c.save();c.translate(x+200-mid,1080-151);const col=d===woman?red:ink;shape(col,d);oval(mid,61,15,15,col);c.restore()
  }
}
// [左u,右u,下y,上y,面のv,図の左,上,幅,高さ]。o=棟の原点と向き、v=外壁の面、back=女子の入口の奥の壁。
export function eastToiletSigns(light,o,v,back){
  const plates=[
    [-47.015,-46.415,.53,2.09,v+.046,0,0,540,1450],
    [-48.62,-48.22,.905,1.765,v-.264,560,0,400,860],[-45.37,-44.97,.905,1.765,v-.264,980,0,400,860],
    [-50.545,-50.115,2.10,2.53,v+.040,560,900,400,400],[-43.365,-42.935,2.10,2.53,v+.040,980,900,400,400],
    [-50.40,-49.94,1.55,2.01,back+.080,560,900,400,400]
  ]
  const P=[],C=[],U=[],J=[]
  for(const [l,r,b,t,q,x,y,w,h]of plates){
    const i=P.length/3
    for(const [u,Y,a,d]of [[l,b,0,1],[r,b,1,1],[r,t,1,0],[l,t,0,0]]){
      P.push(o.x+u*o.c-q*o.s,Y,o.z+u*o.s+q*o.c);C.push(.82,.82,.82)
      U.push((x+(a?w-1:1))/W,(y+(d?h-1:1))/H)
    }
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  const print=letterSheet({w:W,h:H,draw:paint,near:3,mid:14,fine:1.2,flipY:false})
  const mat=light.material(10,print.texture,[1,1,1],true)
  // 夜は後ろの外壁が会場の棟の灯りで明るくなるので、札にも同じ灯りを足す。
  const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!mat.fragmentShader.includes(last))throw Error('札の夜の灯りの式が見つかりません')
  mat.fragmentShader=mat.fragmentShader.replace(last,'result+=base*power*vec3(1.,.78,.50)*.45;'+last)
  const m=new T.Mesh(g,mat);m.name='リングサイド東 化粧室の札';m.userData.group=1
  print.attach(m)
  return m
}
