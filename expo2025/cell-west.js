// 68-2-225 いのちめぐる冒険。北西角を原点に u は南、d は芝地側へ正。
// 窓の外形は配信形状、立上りと張出しは06OC95981C、協会 Shinpo-27/25 と照合。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
const name='X06 西面と白枠際'
const nearFaces=[[5652,5654],[5670,5672],[5674,5678],[5702,5704],[5706,5708],[5716,5790]]
const farFaces=[[346,353]]
const rows=[
 [1.4158,2.5186,[[.9974,2.0228],[4.7553,5.7807],[7.1533,8.8144],[10.1407,11.802],[12.5387,14.1998]]],
 [4.4808,5.5835,[[.9974,2.6585],[4.7553,5.7807],[7.1533,8.8144],[10.1407,11.802],[12.5387,14.1998]]]
]
const screenStart=.46,screenEnd=20.441,screenDepth=1.425
export function cellWestBlocked(x,z){
  if(x< -106||x> -97||z<71||z>93)return false
  const a=x+97.47239,b=z-72.19451
  const u=-.2843515*a+.9587201*b,d=-.9587201*a-.2843515*b
  // 建物と目隠しの間だけを閉じる。角の竪管・傾斜板にも接触させない。
  return d>=0&&d<screenDepth+.235&&u>=-.04&&u<=screenEnd+.16&&
    (u>=screenStart-.21||d<1.29)
}

export function cellWest(meshes,light,far=false){
  // 遠景の詳細外殻に残る西面86枚。近景と同じ壁芯に合わせ、窓枠の分割だけ遠景に保つ。
  const sky=far&&meshes.find(m=>m.userData.group===68&&m.userData.label==='2-sky-0'&&m.geometry?.index?.count===4824*3)
  const src=sky||meshes.find(m=>m.userData.group===68&&m.userData.label===(far?'2-3-0':'3-68-0'))
  if(!src||src.getObjectByName(name))return
  const {index,attributes:{position:p}}=src.geometry
  const spans=sky?[[4678,4680],[4696,4698],[4700,4704],[4728,4730],[4732,4734],[4742,4816]]:far?farFaces:nearFaces
  if(!index?.array||!p?.array||index.count<spans[spans.length-1][1]*3)return
  const I=index.array,plane=u=>(far&&!sky) ? .07366-.00095*u:0
  const [start,end,base,roof,A,B,top]=far&&!sky?[-.3498,20.1532,-.2097,6.9733,14.1134,16.6581,9.2432]:
      [0,20.441,.0524,7.612,14.4595,17.233,10.0335]
  // 北の積層セル・入口の開口処理と共存するため、元の面番号と面積を確認してから置換。
  let area=0
  for(const [a,b] of spans)for(let j=a*3;j<b*3;j+=3){
    let twice=0
    for(let k=0;k<3;k++){
      const i=I[j+k],h=I[j+(k+1)%3],u=-.2843515*(p.getX(i)+97.47239)+.9587201*(p.getZ(i)-72.19451)
      const y=p.getY(i),d=-.9587201*(p.getX(i)+97.47239)-.2843515*(p.getZ(i)-72.19451)
      if(!(Math.abs(d-plane(u))<.002&&u>start-.002&&u<end+.002&&y>base-.002&&y<top+.002))return
      twice+=u*p.getY(h)-y*(-.2843515*(p.getX(h)+97.47239)+.9587201*(p.getZ(h)-72.19451))
    }
    area+=Math.abs(twice)*.5
  }
  if(Math.abs(area-(end-start)*(roof-base)-(B-A)*(top-roof))>.04)return

  // 別プログラムや画像を増やさず会場共通の空の反射と照明を使う。
  const buffer=()=>({xyz:[],rgb:[],idx:[]})
  const body=buffer(),lamps=buffer()
  let target=body,north=null
  function pt([u,y,d],color){
    if(north!==null)[u,d]=[north-d,-u]
    d+=plane(u)
    const i=target.xyz.length/3
    target.xyz.push(-97.47239-.2843515*u-.9587201*d,y,72.19451+.9587201*u-.2843515*d)
    target.rgb.push(color>>16,(color>>8)&255,color&255)
    return i
  }
  function quad(a,b,c,d){target.idx.push(a,b,c,a,c,d)}
  function face(a,b,c,d,col){quad(pt(a,col),pt(b,col),pt(c,col),pt(d,col))}
  function rect(a,b,l,h,d,c){face([a,l,d],[b,l,d],[b,h,d],[a,h,d],c)}
  function strip(a,b,l,h,d,e,c){face([a,l,d],[b,l,e],[b,h,e],[a,h,d],c)}
  function box(a,b,l,h,d,e,col){
    const i=pt([a,l,d],col)
    pt([b,l,d],col);pt([b,h,d],col);pt([a,h,d],col)
    pt([a,l,e],col);pt([b,l,e],col);pt([b,h,e],col);pt([a,h,e],col)
    quad(i+3,i+2,i+1,i);quad(i+4,i+5,i+6,i+7)
    for(let k=0;k<4;k++){const m=i+(k+1)%4;quad(i+k,m,m+4,i+k+4)}
  }
  function pipe(u,y,d,h,e,r,col,n=10){
    // 同一鉛直面内の管。傾斜・横引きも管径を保つ。
    const L=Math.hypot(h-y,e-d),dy=(h-y)/L,dd=(e-d)/L
    const j=target.xyz.length/3
    for(let k=0;k<n;k++){
      const a=k*Math.PI*2/n,c=r*Math.cos(a),s=r*Math.sin(a)
      pt([u+c,y-dd*s,d+dy*s],col);pt([u+c,h-dd*s,e+dy*s],col)
    }
    for(let k=0;k<n;k++){
      const a=j+k*2,b=j+(k+1)%n*2
      quad(a,b,b+1,a+1)
      if(k>0&&k<n-1)target.idx.push(j,b,a,j+1,a+1,b+1)
    }
  }
  const metal=0xbfc3c4,rim=0xd5d8d7,shadow=0x424848,seal=0x242a2d
  // 折板の目地を溝にする。窓の高さでは袖壁だけを張って開口を残す。
  function panels(a,b,l,h,d=0,origin=0,pitch=.584){
    if(far){rect(a,b,l,h,d,0x999b9b);return}
    let left=a
    for(let k=Math.ceil((a-origin+.021)/pitch);;k++){
      const u=origin+pitch*k
      if(u>b-.021)break
      rect(left,u-.011,l,h,d,0x999b9b)
      strip(u-.011,u,l,h,d,d-.011,0x666969)
      strip(u,u+.011,l,h,d-.011,d,0xa9acac)
      left=u+.011
    }
    rect(left,b,l,h,d,0x999b9b)
  }
  function band(a,b,y,d=0){
    box(a,b,y-.034,y+.014,d-.015,d+.025,0x777b7c)
    if(!far)box(a,b,y+.007,y+.028,d+.006,d+.041,metal)
  }
  function cap(a,b,h,d=0){
    box(a,b,h-.118,h+.022,d-.13,d+.062,0xaaaeb0)
    if(!far)box(a,b,h-.119,h-.088,d+.056,d+.076,metal)
  }
  function windowBay(a,b,l,h,lit,high){
    const mid=(a+b)*.5,inset=far?-.046:-.086
    // 四方の見込みと影、二枚の引違い。左右の奥行きを一段ずらす。
    for(const u of [a,b])strip(u,u,l,h,0,inset,0x626869)
    for(const y of [l,h])face([a,y,0],[b,y,0],[b,y,inset],[a,y,inset],0x777d7f)
    const glass=high?0x547ca2:0x232e38
    if(lit)target=lamps
    if(far)rect(a,b,l,h,inset,glass)
    else{
      rect(a,mid,l,h,inset,glass)
      rect(mid,b,l,h,inset+.026,glass)
    }
    target=body
    if(far){
      rect(mid-.034,mid+.034,l,h,-.015,metal)
      for(const y of [l,h])rect(a,b,y-.032,y+.032,.019,metal)
      return
    }
    for(const u of [a,b])box(u-.029,u+.029,l,h,inset,.034,metal)
    for(const y of [l,h])box(a-.029,b+.029,y-.029,y+.029,inset,.034,metal)
    for(let i=0;i<2;i++){
      const x=i?mid:a+.029,z=i?b-.029:mid,d=inset+.026*i
      for(const u of [x,z]){
        const dir=u===x?1:-1
        rect(u-.014+dir*.035,u+.014+dir*.035,l+.028,h-.028,d+.005,seal)
        box(Math.min(u,u+dir*.038),Math.max(u,u+dir*.038),l+.029,h-.029,d,d+.042,metal)
      }
      for(const y of [l+.047,h-.047]){
        rect(x,z,y-.029,y+.029,d+.004,seal)
        box(x+.038,z-.038,y-.018,y+.018,d,d+.041,metal)
      }
    }
    // 窓下の水切りは外へ下げ、先端に折返しを付ける。
    face([a-.045,l-.011,.03],[b+.045,l-.011,.03],[b+.045,l-.027,.098],[a-.045,l-.027,.098],rim)
    box(a-.045,b+.045,l-.057,l-.027,.085,.099,metal)
    box(a-.04,b+.04,h+.018,h+.041,-.012,.071,rim)
  }
  let y=base
  for(const [l,h,openings] of rows){
    panels(start,end,y,l)
    let u=start
    for(const [a,b] of openings){
      panels(u,a,l,h)
      windowBay(a,b,l,h,l>4&&a>7,l>4)
      u=b
    }
    panels(u,end,l,h)
    y=h
  }
  panels(start,end,y,roof)
  panels(A,B,roof,top,0,A,(B-A)/5)
  band(start,end,3.437)
  cap(start,A,roof);cap(B,end,roof);cap(A,B,top)
  if(!far){
    box(0,end,base-.058,.234,-.019,.031,0x7c8080)
    band(0,end,.242)
    for(const u of [0,end])box(u-.028,u+.028,base,roof-.12,-.047,.029,metal)
  }
  // 下向きの丸形フード。半円の縁から壁の天端へ絞り、下面の開口を一段下げる。
  function hood(u,y,r=.178){
    const n=far?4:10,d=.036,k=far?1:3
    box(u-r,u+r,y-r*.76,y+r*.83,-.012,d,0x86898b)
    const start=target.xyz.length/3
    for(let j=0;j<=k;j++){
      const a=j/k*Math.PI*.5
      for(let i=0;i<=n;i++){
        const b=i/n*Math.PI
        pt([u+r*Math.cos(b),y-r*.71+r*1.53*Math.sin(a),d+r*1.32*Math.sin(b)*Math.cos(a)],0xa6a9a9)
      }
    }
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){
      const a=start+j*(n+1)+i
      quad(a,a+1,a+n+2,a+n+1)
    }
    const lip=target.xyz.length/3
    for(let i=0;i<=n;i++){
      const a=i/n*Math.PI
      for(const [s,t,c] of [[1,0,shadow],[1,-.031,0x797d7d],[.85,-.031,seal]])
        pt([u+s*r*Math.cos(a),y-r*.71+t,d+s*r*1.32*Math.sin(a)],c)
    }
    for(let i=0;i<n;i++){
      const a=lip+3*i
      quad(a,a+3,a+4,a+1);quad(a+1,a+4,a+5,a+2)
      if(i>0&&i<n-1)target.idx.push(lip+2,a+2,a+5)
    }
  }
  if(!far){
    for(const u of [2.35,3.64,5.4,6,8.39,10.2,10.8,13.38,17.98])hood(u,2.843)
    for(const u of [3.62,4.87,7.28,8.39,10.2,10.8,13.55])hood(u,6.02)
    // 屋上突出部の北側と周囲の笠木。背景に見える開放セルは既存形状を使う。
    north=A
    panels(0,4.654,roof,top,.026,0,4.654/8)
    cap(-.06,4.654,top)
    north=null
    box(B-.05,B+.05,top-.118,top+.022,-4.654,0,0xaaaeb0)
    box(A-.062,B+.05,top-.118,top+.022,-4.705,-4.654,0xaaaeb0)
    // 突出部の南面。配信面5692の短管と金具は西角側だけを立体にする。
    const drain= -.505
    pipe(B+.107,roof,drain,top-.208,drain,.058,rim)
    box(B-.012,B+.156,top-.36,top-.231,drain-.25,drain,metal)
    box(B-.008,B+.155,roof+.06,roof+.101,drain-.082,drain+.082,0x8a8c8d)
    // 西面の箱と屋上への細管。面上に浮かないよう背面の取付け座を残す。
    box(17.245,17.585,6.13,6.61,-.011,.203,0x929697)
    box(17.24,17.59,6.15,6.6,.201,.227,metal)
    pipe(17.51,6.6,.137,7.676,.137,.033,0x878b8c,8)
    pipe(17.51,7.676,.137,7.743,.04,.033,0x878b8c,8)
    pipe(17.51,7.743,.04,7.743,-.234,.033,0x878b8c,8)
    pipe(17.51,7.743,-.234,7.6,-.234,.033,0x878b8c,8)
    // 南端の縦管横。横桟は目隠しの上に見える範囲だけ。上の小孔は用途未確定。
    box(19.136,19.72,1.996,2.58,-.012,.037,metal)
    rect(19.172,19.688,2.006,2.534,.039,seal)
    for(const h of [2.13,2.30,2.47])face([19.2,h,.041],[19.68,h,.041],[19.68,h-.114,.1],[19.2,h-.114,.1],0x9da0a1)
    pipe(18.69,7.024,-.016,7.024,.032,.095,0x6c7071)
    pipe(18.69,7.024,.032,7.024,.035,.067,shadow)
    // 白枠のすぐ奥。北側の短い面のみ覆い、扉の元面と歩行判定は残す。
    north=0
    panels(0,4.365,base,2.1515,.043)
    panels(0,5.447,2.1515,roof,.043)
    rect(4.365,5.371,base,.1765,.043,0x868989)
    rect(5.371,5.447,base,2.1515,.043,0x939696)
    cap(0,5.447,roof,.043);band(0,5.447,3.437,.043)
    for(const u of [1.68,2.35,2.93])hood(u,6.02)
    hood(1.68,2.91)
    box(.51,.735,2.781,2.861,.026,.282,0x484e53)
    rect(4.365,5.371,.1765,2.1515,.012,seal)
    rect(4.425,5.311,.21,2.095,.022,0x9b9e9e)
    for(const u of [4.365,5.371])box(u-.041,u+.041,.1765,2.1515,.008,.072,metal)
    box(4.324,5.412,2.111,2.177,.008,.072,metal)
    box(4.322,5.414,.157,.191,-.014,.104,0x83898c)
    box(4.264,5.472,2.224,2.269,.028,.275,metal)
    box(4.264,5.472,2.191,2.229,.263,.28,0xa5a8aa)
    north=null
  }
  // 白色の竪樋は設計平面の両端の φ140。上部の曲りと受け金具は壁側へ戻す。
  for(const u of [.289,19.945]){
    const h=roof-.283
    pipe(u,.09,.21,h,.21,.07,rim,far?6:12)
    if(far)continue
    pipe(u,h-.036,.21,h+.114,.105,.07,rim)
    pipe(u,h+.114,.105,h+.114,-.01,.07,rim)
    pipe(u,.055,.21,.195,.21,.112,0x51555a)
    const tip=u<1?.794:19.164
    box(Math.min(u,tip),Math.max(u,tip),6.576,6.695,.156,.257,metal)
    box(tip-.063,tip+.063,6.554,6.728,-.012,.245,0x959898)
    for(const y of [.668,3.44,6.63]){
      pipe(u,y-.025,.21,y+.025,.21,.079,0x969b9c)
      box(u-.04,u+.04,y-.034,y+.034,-.012,.155,0x7c8080)
    }
  }
  // 配信画像に壁の一部として写り込んだ固定目隠しを実測位置へ分離する。
  // 同じ線が建物を越えた範囲はこの棟に含めない。
  const a=screenStart,b=screenEnd,d=screenDepth-(far?plane((a+b)*.5):0)
  box(a,b,.082,2.007,d-.055,d-.015,0x121113)
  box(a-.021,b+.022,1.974,2.036,d-.085,d+.038,0x201e1e)
  if(!far){
    const count=248,pitch=(b-a)/count
    for(let i=0;i<count;i++){
      const u=a+pitch*i
      strip(u,u+pitch*.27,.105,1.976,d-.014,d+.01,0x191719)
      strip(u+pitch*.27,u+pitch,.105,1.976,d+.01,d-.014,0x242020)
    }
    // 作品の昼景とShinpo-27で、上端の下にも横桟が通る。
    box(a,b,1.018,1.062,d+.003,d+.027,0x2e2928)
    box(a,b,.085,.122,d-.017,d+.022,0x191719)
    for(let j=0;j<=8;j++){
      const u=a+(b-a)*j/8
      box(u-.029,u+.029,.02,1.988,d-.08,d+.032,0x171619)
    }
    // 角の二脚の傾斜板。実写で字形は読めないため文字は入れない。
    for(const z of [.553,1.059])box(.256,.307,.047,.399,z-.022,z+.022,0x868b8c)
    const point=(t,z,s=0)=>[.259+.227*t+s,.377+.397*t,z]
    for(const s of [0,.025])face(point(0,.522,s),point(1,.522,s),point(1,1.095,s),point(0,1.095,s),0xb9bdbb)
    for(const z of [.522,1.095])face(point(0,z),point(1,z),point(1,z,.025),point(0,z,.025),0x898b89)
    for(const t of [0,1])face(point(t,.522),point(t,1.095),point(t,1.095,.025),point(t,.522,.025),0x898b89)
    for(const [t,a,b] of [[.316,.58,.949],[.661,.707,1.031]])
      face(point(t,a,-.004),point(t+.08,a,-.004),point(t+.08,b,-.004),point(t,b,-.004),0x939899)
  }
  function part(b,label){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(b.rgb,3,true))
    g.setIndex(b.idx)
    const m=new T.Mesh(g,light.material(0,null,[1,1,1],true))
    m.name=label
    return m
  }
  const surface=part(body,name),panes=part(lamps,name+' 上段奥三窓')
  // 奥中作品の夕景で明るい上段奥の三窓だけ。点灯の推移は会場の duration() と合わせる。
  panes.onBeforeRender=()=>{
    const {after,night,tint}=panes.material.uniforms
    const t=Math.max(night.value,T.MathUtils.smoothstep(after.value,.023,.79))
    tint.value.set(1+5.5*t,1+2.56*t,1+.67*t)
  }
  for(const [a,b] of spans)for(let j=a*3;j<b*3;j+=3)I[j+1]=I[j+2]=I[j]
  index.needsUpdate=true
  attachDetail(src,surface);attachDetail(src,panes)
}
