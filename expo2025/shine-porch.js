import {phase,marks} from './shine-dots.js'
// 検品058、EXPOホール。座標は会場のX,Z。西を0°、南向きを正とする。
import * as T from './lib/three.module.min.js'
const X=380.78,Z=161.35,rad=Math.PI/180
const polar=(a,r,y)=>[X-r*Math.cos(a*rad),y,Z+r*Math.sin(a*rad)]
const wall=y=>31.493-.319*y
const axis=(x,z,th)=>(u,y,v=0)=>[x+u*Math.cos(th)-v*Math.sin(th),y,z+u*Math.sin(th)+v*Math.cos(th)]
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(a,l=0,r=1)=>Math.min(r,Math.max(l,a))
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const jambB=[343.749,155.892],jambC=[362.443,128.808]
// 公式92-2/3、89-4。看板と台車は国際フェスティバル掲示時の仮設物。
const sign=axis(354.3504,141.6849,2.2213)
const railSites=[
  [[357.34,137.29],[356.35,138.59],[355.8,139.34]],
  [[352.62,143.71],[351.83,145.25],[350.97,147.06],[350.25,148.78]]
]
function turn(a){
  const q=Math.cos(rad*a),s=Math.sin(rad*a)
  return (u,y,d=0)=>[X-u*q+d*s,y,Z+u*s+d*q]
}
function between(rows,a){
  let i=1
  while(i<rows.length-1&&a>rows[i][0])i++
  const [u,r]=rows[i-1],[v,s]=rows[i]
  return mix(r,s,clamp((a-u)/(v-u)))
}
const heights=[[-101,2.834],[-92,2.916],[-85,2.99],[-76.13,3.051],[-67,3.135],[-62,3.206],[-16.25,3.706],[23,3.286],[28,3.207],[37,3.105],[45,3.035],[51,2.974],[59,2.916],[66.5,2.821]]
const extent=[[-101,31.35],[-93,33.28],[-85,35.115],[-77,36.569],[-67,37.85],[-62,38.28],[-56,38.55],[-50,38.594],[-26,38.575],[-4,38.61],[17,38.6],[23,38.547],[30,38.34],[35,37.808],[41,37.074],[47,36.09],[55,34.47],[63,32.66],[66.5,31.684]]
const soffit=a=>between(heights,a)
const outer=a=>between(extent,a)
const roundedB=z=>366.4873-Math.sqrt(22.7315**2-(z-154.6897)**2)
const roundedC=x=>150.6033-Math.sqrt(22.8911**2-(x-369.3676)**2)
function coords(x,z){return [Math.atan2(z-Z,X-x)/rad,Math.hypot(X-x,z-Z)]}
function profile(start,end,n,fn){
  const points=[]
  for(let i=0;i<=n;i++)points.push(fn(mix(start,end,i/n)))
  return points
}
const edgeB=[jambB,...profile(156.14,172.778,36,z=>[roundedB(z),z])]
const edgeC=[jambC,...profile(362.67,381.72,44,x=>[x,roundedC(x)])]
const edgeA=[[347.627,178.639],...profile(347.82,363.72,40,x=>[x,164.21076+Math.sqrt(22.878435**2-(x-365.37858)**2)])]
const gates=[
  ['B',344.15,156.44,.1323,5.476,-1,3.57],
  ['C',362.892,128.612,1.07365,5.575,1,3.179],
  ['A',348.285,178.788,-.4887,5.54,-1,3.20]
]
// 建物103の上部の外周と西の庇だけを置換する。同じメッシュに格納された日本館には触れない。
const cuts=[
  [[918,1251]],
  [[3243,3648],[3765,4377],[4383,4521],[4527,4554],[4560,4587]]
]
function selected(meshes){
  const high=meshes.find(m=>m.userData.label==='3-46-0')?.geometry
  const bottom=meshes.find(m=>m.geometry?.index?.count===4028*3&&m.geometry.attributes.venue)?.geometry
  if(!bottom||high?.index?.count!==28256*3)return
  const both=[bottom,high]
  for(const [k,g] of both.entries()){
    const {venue,position:p}=g.attributes,ix=g.index.array
    for(const [a,b] of cuts[k])for(let l=a;l<=b+2;l++){
      const i=ix[l]
      if(venue.getX(i)!==103||p.getX(i)<340||p.getX(i)>416||p.getZ(i)<120||p.getZ(i)>196)return
    }
  }
  return ()=>{
    for(const [k,g] of both.entries()){
      const ix=g.index.array
      for(const [a,b] of cuts[k])for(let i=a;i<=b;i+=3)ix[i+2]=ix[i+1]=ix[i]
      g.index.needsUpdate=true
    }
  }
}
function parts(){
  const pos=[],rgb=[],uv=[],idx=[]
  function quad(a,b,c,d,t,code=0,v=0){
    const j=pos.length/3
    for(const p of [a,b,c,d]){
      pos.push(...p)
      rgb.push(t>>16&255,t>>8&255,t&255)
    }
    if(typeof code==='number')uv.push(code,v,code,v,code,v,code,v)
    else uv.push(code[0],code[1],code[2],code[1],code[2],code[3],code[0],code[3])
    idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  function face(f,l,r,y,Y,v,t,k=0,w=0){quad(f(l,y,v),f(r,y,v),f(r,Y,v),f(l,Y,v),t,k,w)}
  function block(f,l,r,y,Y,d,D,t,k=0,w=0){
    face(f,l,r,y,Y,D,t,k,w)
    face(f,r,l,y,Y,d,t,k,w)
    for(const v of [y,Y])quad(f(l,v,d),f(r,v,d),f(r,v,D),f(l,v,D),t,k,w)
    for(const u of [l,r])quad(f(u,y,d),f(u,y,D),f(u,Y,D),f(u,Y,d),t,k,w)
  }
  function strut(a,b,r,t,k=0){
    const along=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3().crossVectors(along,Math.abs(along.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r)
    const v=new T.Vector3().crossVectors(along,u)
    const side=(p,w,j)=>[p[0]+w.x*j,p[1]+w.y*j,p[2]+w.z*j]
    for(const sign of [-1,1]){
      quad(side(a,u,sign),side(b,u,sign),side(b,v,sign),side(a,v,sign),t,k)
      quad(side(a,v,sign),side(b,v,sign),side(b,u,-sign),side(a,u,-sign),t,k)
    }
  }
  function mesh(mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,mat)
    m.name=name
    return m
  }
  return {quad,face,block,strut,mesh}
}
function shell({quad,strut}){
  const n=240
  // 外周の点群で求めたすぼまり。東側の付属棟の天端は既存断面を残し、屋根の取り合いだけ塞ぐ。
  const rims=[[25.96,17.335],[28.08,17.978],[31.36,19.005],[33.626,19.793],[33.635,19.986],[33.56,20.048],[25.31,20.048]]
  for(let j=0;j<n;j++){
    const a=j*360/n-180,b=(j+1)*360/n-180
    const P=(ang,h)=>polar(ang,wall(h),h)
    const inside=a>=-102&&b<=67.5
    const c=(a+b)/2
    const edge=(a,d)=>polar(a,wall(soffit(a))+.005,soffit(a)+d)
    if(inside){
      const tint=clamp(Math.min(-c-5.55,c+63)*.43)
      quad(P(a,-.026),P(b,-.026),edge(b,.135),edge(a,.135),0xefede6,1,tint)
      quad(edge(a,.135),edge(b,.135),P(b,5.145),P(a,5.145),0xefede6,2)
      if(tint)quad(polar(a,31.508,.012),polar(b,31.508,.012),polar(b,31.485,.119),polar(a,31.485,.119),0xe6e2dd,5)
    }else{
      quad(P(a,-.026),P(b,-.026),P(b,5.145),P(a,5.145),0xe6e2df,1)
      if(c< -108||c>89){
        const skirt=(a,h)=>polar(a,30.96,h)
        const h=d=>d>88&&d<110?10.65:9.105+Math.abs(158-Math.abs(d))*.008
        quad(skirt(a,h(a)),skirt(b,h(b)),P(b,h(b)),P(a,h(a)),0xaeadab)
      }
    }
    quad(P(a,5.145),P(b,5.145),polar(b,...rims[0]),polar(a,...rims[0]),0xf1eee9,2)
    for(let i=1;i<rims.length;i++){
      quad(polar(a,...rims[i-1]),polar(b,...rims[i-1]),polar(b,...rims[i]),polar(a,...rims[i]),i<4?0xdab376:i===4?0xc7ae88:0xb4b4b0,i<4?6:0)
    }
  }
  const lip=(a,top)=>polar(a,outer(a),soffit(a)+(top?.411:0))
  const aft=(a,h)=>polar(a,wall(soffit(a))-.25,soffit(a)+h)
  // 92-2 天井は放射方向。見付け・側面を持たせ、遠くでは天井と格子の平均色へ近づける。
  const left=-101,right=66.5,inc=.2495
  const angles=[left,...profile(-100.5,66,244,a=>a),...heights.slice(1,-1).map(k=>k[0]),right].sort((a,b)=>a-b)
  for(let i=1;i<angles.length;i++){
    const a=angles[i-1],b=angles[i]
    if(b-a<.00001)continue
    const start=(u,h)=>polar(u,outer(u)-.083,soffit(u)+h)
    const ht=u=>.411+.017*clamp((Math.abs(u+16)-54)*.04)
    const top=u=>polar(u,outer(u),soffit(u)+ht(u))
    quad(lip(a),lip(b),top(b),top(a),0xf3f0ed,9)
    quad(start(a,0),start(b,0),lip(b),lip(a),0xc1bdbb,9)
    quad(start(a,0),start(b,0),start(b,.113),start(a,.113),0x363338,7)
    quad(start(a,.113),start(b,.113),aft(b,.113),aft(a,.113),0x171720,7)
    quad(aft(a,.34),aft(b,.34),top(b),top(a),0xc3c0bc)
  }
  for(const a of [left,right]){
    const h=soffit(a),r=outer(a)
    quad(lip(a),polar(a,r,h+.428),aft(a,.34),aft(a,0),0xe4e4e2,9)
  }
  for(let a=-100.7605;a<right-.05;a+=inc){
    const p=turn(a),lo=wall(soffit(a))-.09,hi=outer(a)-.09,h=soffit(a)
    quad(p(lo,h,.016),p(hi,h,.016),p(hi,h,-.016),p(lo,h,-.016),0x5b585a,7,1)
    for(const t of [-.016,.016])quad(p(lo,h,t),p(hi,h,t),p(hi,h+.117,t),p(lo,h+.117,t),0x252328,7,.33)
  }
  // 縁から立ち上がる控えと天井の小さな照明。配線や器具形式は未確定。
  for(let a=-79.95;a<52;a+=6.35){
    const p=turn(a),h=soffit(a)
    strut(p(outer(a)-.285,h+.323),p(wall(5.87)+.027,5.87),.022,0x655d5d)
    strut(p(wall(5.87)-.035,5.87),p(wall(5.87)+.096,5.87),.087,0x626366)
  }
  for(let a=-63.83;a<31;a+=3.493){
    const p=turn(a),h=soffit(a)-.015,l=a> -60&&a< -8.5
    const r=l?35.1:Math.min(37.66,outer(a)-.646)
    quad(p(r-.081,h,-.063),p(r+.081,h,-.063),p(r+.081,h,.063),p(r-.081,h,.063),0x6d6a69,8,l?1:.48)
  }
}
function outside({quad},row,closed=false){
  // 垂直の曲面と、奥の斜めの壁を別々に作る。
  const p=(j,h,d=0)=>{
    const [x,z]=row[j],[a,r]=coords(x,z)
    return polar(a,r-d,h<3?h:soffit(a)+.11)
  }
  for(let k=1;k<row.length;k++){
    const i=k-1
    for(const [y,Y,t,c] of [[-.027,.131,0xd3d0ce,1],[.131,.155,0x584f52,0],[.155,4,0xf4f1ed,1]]){
      quad(p(i,y),p(k,y),p(k,Y),p(i,Y),t,c)
    }
    if(closed)quad(p(i,0,.405),p(k,0,.405),p(k,4,.405),p(i,4,.405),0xdfdddb,1)
  }
  if(closed)for(const i of [0,row.length-1])quad(p(i,0),p(i,0,.405),p(i,4,.405),p(i,4),0xece9e5,1)
}
function doors(main,letter){
  const {face,block,quad}=main
  outside(main,edgeB,true);outside(main,edgeC,true)
  outside(main,edgeA,true)
  for(const [j,[key,x,z,th,w,sign,h]] of gates.entries()){
    const f=axis(x,z,th),p=(u,y,v=0)=>f(u,y,v*sign)
    const g=(u,y,v)=>p(sign>0?u:w-u,y,v)
    const front=j===0||j===1
    const dark=0x262429
    const lower=(u,U,y,Y,z,color,type=0)=>face(p,u,U,y,Y,z,color,type,front?1:0)
    // 風除室側の二重枠を奥に入れる。配置は06OC95992Cの方立中心で検算。
    lower(.13,w+.885,-.024,h+.229,-1.12,0x14161c)
    for(const u of [.126,w+.18]){
      quad(p(u,-.02,-1.13),p(u,-.02,.045),p(u,h+.24,.045),p(u,h+.24,-1.13),0x514d4a)
    }
    const at=x=>[0,.613,1.577,1.759,2.568,3.608,3.81,4.61,w][x]
    const doors=[0,1,3,4,6,7]
    for(const i of doors){
      const x=at(i),X=at(i+1)
      lower(x+.016,X-.016,.112,2.394,-.072,0x252732,4)
      lower(x+.019,X-.019,.102,2.41,-.311,0x41464b)
      lower(x,X,2.51,h-.06,-.05,0x242327,4)
      if(i===0||i===3||i===6)continue
      const c=x+.125
      block(p,c-.013,c+.013,.777,1.541,.055,.084,0xbeb8ad)
      for(const y of [.818,1.497])block(p,c-.013,c+.013,y-.016,y+.016,-.072,.082,0x797267)
    }
    for(let i=0;i<=8;i++){
      const u=at(i),width=(i===0||i===2||i===5||i===8)?.055:.024
      block(p,u-width,u+width,.015,h,-.155,.038,0x615e5d)
      if(i===2||i===5)block(p,u,u+.19,.019,h,-.036,.012,0x484546)
    }
    block(p,-.339,.003,-.02,h+.154,-.038,.05,0x605855)
    block(p,-.04,w+.33,.006,.119,-.095,.045,0x6d6863)
    block(p,-.035,w+.033,2.396,2.511,-.11,.045,0x514d4e)
    block(p,-.025,w+.82,h-.069,h+.184,-.176,.045,dark)
    block(p,w,w+.663,-.023,h+.119,-.47,.091,0x363335)
    const s=.015+j*.319
    letter.face(g,w*.5-.276,w*.5+.276,2.56,3.112,.061,0xffffff,[s,.022,s+.288,.31])
    const q=j===0?jambB:j===1?jambC:edgeA[0]
    const s1=[q[0],0,q[1]],s2=[q[0],h+.166,q[1]]
    quad(s1,p(-.345,0,.045),p(-.345,h+.165,.045),s2,0xe0d8d1,1)
  }
}
function notice(){
  const c=document.createElement('canvas')
  c.width=1024;c.height=1024
  const g=c.getContext('2d')
  const rect=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)}
  const font=' "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif'
  function line(t,x,y,h,w,col='#252124'){
    g.fillStyle=col;g.font='bold '+h+'px'+font;g.fillText(t,x,y,w)
  }
  const red='#ae2330'
  rect(0,0,1024,1024,'#262428')
  rect(0,0,1024,490,'#faf6ef')
  line('ここに私が、（そして）あなたは…',22,39,23,432)
  line('障害者の文化芸術国際フェスティバル',22,89,42,705)
  line('2025年10月8日～11日',22,123,21,390)
  line('大阪・関西万博',786,49,24,220)
  line('EXPO 2025',786,95,29,220)
  rect(20,141,985,3,'#403a40')
  // 文字は主催者の発表と写真で読める分。4欄の写真は色の分布のみで、出演者や読めない細字は描き起こさない。
  const cols=[
    ['10月8日　18時','石見神楽','#40202a','#bd524b'],
    ['10月9日　17時','ハンドルズ × コンドルズ','#402b2b','#856b67'],
    ['10月10日　15時30分','インクルーシブ・ディスコ','#602027','#ba3f3e'],
    ['10月8日　東外','じゆう劇場','#e4c9b7','#bd4348']
  ]
  for(const [j,[date,title,b,t]] of cols.entries()){
    const x=21+249*j
    line(date,x,176,19,228,red)
    line(title,x,206,17,228)
    rect(x,217,233,130,b)
    for(let k=0;k<45;k++){
      const u=Math.sin(39.54*k+16*j),v=Math.cos(k*21.03+j)
      g.globalAlpha=.53+.28*v
      rect(x+101+u*97,272+v*51,12+12*v,13-8*u,k%5?t:'#f6d194')
    }
    g.globalAlpha=1
    line(j===3?'ポップアップステージ東外':'EXPOホール',x,376,16,229)
  }
  rect(20,399,978,2,red)
  line('世界よ、心を踊らせろ！',21,439,24,488,red)
  line('障害者の文化芸術国際フェスティバル',21,469,17,468)
  g.textAlign='center';g.textBaseline='middle'
  for(const [i,l] of [...'BCA'].entries())line(l,162.8+i*326.65,867,233,245,'#f6f2e8')
  const tex=new T.CanvasTexture(c)
  tex.anisotropy=4
  return tex
}
function rig({strut,block,face},letter){
  const f=sign,metal=0xb4b3b3
  for(const s of [-1,1]){
    const x=s*2.35
    for(const y of [0,2.444])for(const u of [-.119,.119])
      block(f,x+u-.026,x+u+.026,y,y+.293,-.271,.045,metal)
    for(const v of [.055,-.23]){
      for(const u of [-.121,.121])
        block(f,x+u-.019,x+u+.019,.057,2.722,v-.018,v+.018,metal)
      for(const y of [.084,.351,2.453,2.687])
        block(f,x-.138,x+.138,y-.023,y+.023,v-.024,v+.024,metal)
      for(let i=0;i<5;i++)strut(f(x+(i%2?-.122:.122),.35+i*.418,v),f(x+(i%2?.122:-.122),.35+(i+1)*.418,v),.016,metal)
    }
    for(const y of [.087,.333,2.435,2.704]){
      block(f,-2.27,2.27,y-.018,y+.018,-.012,.024,metal)
      block(f,-2.27,2.27,y-.018,y+.018,-.232,-.194,metal)
    }
    block(f,x-.19,x+.19,.001,.047,-.658,.162,0x868588)
    for(let i=0;i<8;i++){
      const u=s*.28*i,v=s*.28*(i+1)
      strut(f(u,i%2?.333:.087,.008),f(v,i%2?.087:.333,.008),.016,metal)
      strut(f(u,i%2?2.435:2.704,.008),f(v,i%2?2.704:2.435,.008),.016,metal)
    }
  }
  face(f,2.194,-2.194,.436,2.398,-.047,0xe7ddd4)
  letter.face(f,-2.187,2.187,.441,2.395,.043,0xffffff,[.004,.526,.996,.999])
  const navy=0x182742
  function rail(a,b){
    const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z),p=axis(...a,Math.atan2(z,x))
    for(const y of [.318,.558,.791,1.026])block(p,0,l,y-.018,y+.018,-.022,.022,navy)
    for(const u of [0,l/2,l])block(p,u-.018,u+.018,.162,1.049,-.022,.022,navy)
    for(const u of [0,l]){
      block(p,u-.028,u+.028,.125,.176,-.166,.166,0x30323c)
      for(const v of [-.14,.14])block(p,u-.051,u+.051,.004,.126,v-.034,v+.034,0x212328)
    }
  }
  for(const row of railSites){
    for(let i=1;i<row.length;i++){
      const a=row[i-1],b=row[i]
      rail(a,b)
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
      const back=u=>[u[0]+dz*1.30/l,u[1]-dx*1.30/l]
      if(i===1)rail(a,back(a))
      rail(b,back(b))
      const p=axis(...a,Math.atan2(dz,dx))
      for(let j=0;j<6;j++)block(p,.023,l-.025,.154+j*.031,.174+j*.031,-1.23,-.08,navy)
    }
  }
  const p=axis(357.07,138.91,2.2213)
  for(let i=0;i<5;i++){
    const u=-.16+.11*i
    for(let j=0;j<12;j++){
      const point=k=>p(u+(k*.38-.22)*u,.28+.155*k,.024*Math.sin(3*i))
      strut(point(j),point(j+1),.046,j%2?0xd4d0c9:navy)
    }
  }
  for(const y of [.34,1.41])block(p,-.605,.46,y,y+.041,-.279,.241,0x25242b)
  for(const u of [-.571,-.028,.426])block(p,u-.019,u+.019,.089,1.43,.202,.242,navy)
}

// 庇の投影範囲のうち、外壁と3枚の風除室より外だけを開く。
// 半径を単一の値にすると、BとCの間の通路がガラス建具ごと塞がる。
const accessEdge=[
  ...edgeC.slice().reverse(),[362.866,128.61],[365.64,133.794],
  ...profile(-60.43,-7.65,42,a=>{const [x,,z]=polar(a,31.494,0);return [x,z]}),
  [344.14,156.44],...edgeB.slice(0,32),
  ...profile(18.84,27.8,9,a=>{const [x,,z]=polar(a,31.495,0);return [x,z]}),
  [353.105,176.25],[348.285,178.788],[348.1,178.413],...edgeA,
  [368.53,168.725],[376.863,146.624]
]
function segment(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const u=x-a[0],v=z-a[1]
  const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz))
  return (u-t*dx)**2+(v-t*dz)**2
}
function inside(x,z,row){
  let crosses=false,prev=row[row.length-1]
  for(const p of row){
    if(segment(x,z,p,prev)<.113*.113)return true
    if((p[1]>z)!==(prev[1]>z)&&x<(prev[0]-p[0])*(z-p[1])/(prev[1]-p[1])+p[0])crosses=!crosses
    prev=p
  }
  return crosses
}
function device(x,z){
  const u=(x-354.3504)*-.60561+(z-141.6849)*.79576
  const v=(x-354.3504)*-.79576-(z-141.6849)*.60561
  if(Math.abs(u)<2.686&&v<.295&&v>-.815)return true
  for(const row of railSites){
    for(let i=1;i<row.length;i++){
      const [X,Z]=row[i-1],dx=row[i][0]-X,dz=row[i][1]-Z,L=Math.hypot(dx,dz)
      const u=(dx*(x-X)+dz*(z-Z))/L,v=(-dz*(x-X)+dx*(z-Z))/L
      if(u>-.192&&u<L+.192&&v> -1.48&&v<.291)return true
    }
  }
  return false
}
export function shinePass(x,z){
  if(x<341.5||x>382.0||z<126.6||z>187.46)return
  const [a,r]=coords(x,z)
  if(a< -92.12||a>56.9||r>39.07)return
  if(r<31.606||inside(x,z,accessEdge)||device(x,z))return false
  if(a> -74.89&&a<34.96&&r<38.96)return true
  if(a> -90.7&&a<55&&r<outer(a)-.09)return true
}
// 1 階と投影面を分ける。建物全体に共通の夜間演出を当てると開口や可動柵まで発光してしまう。
function shade(light){
  const mat=light.material(0,null,[1,1,1],true)
  mat.fragmentShader=mat.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('if(any(isnan(result))',`
    float e11Night=max(night,after);
    float e11Sun=(1.-e11Night)*(1.-.49*dusk);
    vec2 e11Local=P.xz-vec2(380.78,161.35);
    float e11A=atan(e11Local.y,-e11Local.x);
    float e11R=length(e11Local);
    vec3 e11Ray=reflect(-view,n);
    if(U.x>.5&&U.x<1.5){
      float rim=U.y;
      float up=smoothstep(.14,3.64,P.y);
      float wallDust=dot(sampleGrit-.5,vec3(.063,.056,.046));
      vec3 bounce=mix(vec3(.667,.665,.689),vec3(.503,.367,.307),rim);
      float gateShade=mix(1.,.295,up*up)*mix(1.,.95,1.-smoothstep(.0,.42,P.y));
      result=mix(result,base*(bounce+wallDust)*gateShade*(1.-rim*.54*smoothstep(16.,31.,dist)),e11Sun*.971);
      float downlight=(.094+.39*exp(-1.32*P.y))*rim;
      result=mix(result,base*(vec3(.287,.235,.186)+vec3(.858,.846,.856)*downlight),e11Night*.92);
    }else if(U.x>1.5&&U.x<2.5){
      float rough=dot(sampleGrit-.5,vec3(.085,.061,.059));
      float bounce=.62+.09*smoothstep(5.,13.,P.y);
      float groove=abs(fract(P.y*.36)-.5);
      float joint=(1.-smoothstep(.0,.006+fwidth(groove),groove))*(1.-smoothstep(.008,.18,fwidth(groove)));
      result=mix(result,(vec3(.95,.968,1.)*bounce+rough-.060*joint)*base,.59*e11Sun);
      vec2 uv11=vec2((e11A+1.21)/2.155,(P.y-3.99)/13.72);
      vec3 show11=texture2D(tex,clamp(uv11,.001,.999)).rgb;
      float slope11=abs(e11A+.16);
      float angleShade=1.-smoothstep(.95,1.17,slope11);
      vec3 wall11=mix(vec3(.079,.066,.074),vec3(.381,.307,.298),angleShade)+.035*rough;
      wall11+=show11*vec3(.829,.807,.792);
      result=mix(result,wall11,e11Night);
    }else if(U.x>3.5&&U.x<4.5){
      float reflectivity=1.-abs(dot(view,n));
      float sweep=smoothstep(.06,.12,e11Ray.y);
      float high=1.-smoothstep(.134,.22,e11Ray.y);
      vec3 pane=mix(vec3(.089,.091,.101),vec3(.34,.38,.438),reflectivity*reflectivity+.17*sweep+.18*high);
      float outside=smoothstep(-.07,.025,e11Ray.y)*(1.-smoothstep(.061,.185,e11Ray.y));
      float thinBar=abs(fract(e11Ray.x*8.8+e11Ray.z*4.35)-.5);
      float crossBar=abs(fract(e11Ray.y*15.1+.3)-.5);
      float rt=.26+.43*(1.-smoothstep(.036,.079+fwidth(thinBar),thinBar))+.28*(1.-smoothstep(.025,.088+fwidth(crossBar),crossBar));
      pane=pane*.42+vec3(.427,.393,.371)*rt*outside;
      pane*=.68+.31*smoothstep(.01,.167,P.y);
      result=mix(pane,mix(vec3(.693,.822,.956),vec3(.634,.784,.94),U.y)*(.72+.38*high)*(.76+.41*rt),e11Night);
    }else if(U.x>4.5&&U.x<5.5){
      result=mix(result,vec3(1.05,.947,.811),e11Night);
    }else if(U.x>5.5&&U.x<6.5){
      float band=abs(fract(e11A*22.93+.5)-.5);
      float gap=(1.-smoothstep(.003,.027+fwidth(band),band))*(1.-smoothstep(.028,.36,fwidth(band)));
      vec3 normal11=normalize(vec3(.316*e11Local.x/e11R,-1.,.316*e11Local.y/e11R));
      vec3 lightRay11=reflect(-view,normal11);
      float cone11=31.493-.319*P.y;
      float qhi11=dot(lightRay11.xz,lightRay11.xz)-.101761*lightRay11.y*lightRay11.y;
      float qmid11=dot(e11Local,lightRay11.xz)+.319*cone11*lightRay11.y;
      float qlo11=e11R*e11R-cone11*cone11;
      float disc11=qmid11*qmid11-qhi11*qlo11;
      float along11=qlo11/max(.001,-qmid11+sqrt(max(.0,disc11)));
      vec2 spot11=e11Local+lightRay11.xz*along11;
      float h11=P.y+along11*lightRay11.y;
      float valid11=step(0.,disc11)*smoothstep(4.,4.3,h11)*(1.-smoothstep(17.31,17.4,h11));
      vec2 uv11=vec2((atan(spot11.y,-spot11.x)+1.21)/2.155,(h11-3.99)/13.72);
      vec3 reflected11=texture2D(tex,clamp(uv11,.001,.999)).rgb;
      float axis=dot(-e11Local/e11R,lightRay11.xz);
      float edge=smoothstep(-.12,.41,axis);
      vec3 gilded=mix(vec3(.87,.647,.418),vec3(.998,.886,.646),edge);
      float flash=pow(max(0.,dot(e11Ray,normalize(vec3(-.86,-.16,-.39)))),12.);
      gilded=mix(gilded,vec3(.3,.25,.20),.81*(1.-smoothstep(-.41,.26,axis)));
      gilded+=vec3(.31,.229,.161)*flash;
      vec3 bronze=mix(vec3(.22,.17,.12),vec3(.422,.31,.125),edge);
      float edgeBright=smoothstep(-.241,-.083,axis)*(1.-smoothstep(.05,.23,axis));
      bronze=mix(vec3(.142,.108,.09)+vec3(.7,.545,.268)*edgeBright*(.525+.69*sampleGrit.r-.56*gap),vec3(.254,.177,.118)+reflected11*vec3(.787,.65,.49),valid11);
      bronze+=vec3(.24,.178,.079)*flash;
      result=mix(mix(result,gilded,.84),bronze,e11Night)*(1.-.235*gap+.045*(sampleGrit.x-.5));
    }else if(U.x>6.5&&U.x<7.5){
      float alpha=e11A/.004354596;
      float avg=smoothstep(.31,.92,fwidth(alpha));
      float lightLevel=mix(.035+.239*U.y,.062,avg);
      result=vec3(.973,.94,1.04)*lightLevel*(1.-.62*e11Night);
    }else if(U.x>7.5&&U.x<8.5){
      result=mix(result,vec3(1.09,1.024,.965)*(.92+1.25*U.y),e11Night);
    }else if(U.x>8.5){
      result=mix(result,vec3(.836,.888,.968),.648*e11Sun);
      result+=vec3(.214,.137,.089)*e11Night;
    }
    if(any(isnan(result))`)
  return mat
}
export function addShinePorch(meshes,light){
  if(meshes.some(m=>m.name==='一般施設058'))return
  const apply=selected(meshes)
  if(!apply)return
  const body=parts(),letter=parts()
  shell(body);doors(body,letter);rig(body,letter)
  const m=body.mesh(shade(light),'一般施設058')
  dotMap(m)
  const page=notice(),t=light.material(0,page,[1,1,1])
  t.addEventListener('dispose',()=>page.dispose())
  t.fragmentShader=t.fragmentShader.replace('if(any(isnan(result))',`
    if(U.y<.38)result=mix(result,base*(.78-max(after,night)*.45),.73);
    else result=mix(result,base*vec3(.64,.49,.416),.58*(1.-max(after,night)));
    if(any(isnan(result))`)
  const plate=letter.mesh(t,'E11 入口三面・催事掲示')
  apply()
  meshes.push(m,plate)
}
// 135標本の光点。ビデオは使わず、位置・大きさの変化だけを円すい面に展開する。
function dotMap(mesh){
  const m=mesh.material,U=m.uniforms
  const bytes=atob(marks),n=bytes.length,dots=[]
  let i=0
  const read=()=>bytes.charCodeAt(i++)
  while(i<n){
    const color=read(),count=read(),q=[]
    for(let j=0;j<count;j++){
      const k=read(),a=read(),h=read(),v=read(),r=read()
      q.push([phase[k],((a<<4)+(v>>4))/1650-1.4,((h<<4)+(v&15))/170,(r&63)/58,.52+.16*(r>>6)])
    }
    dots.push({color,q,prev:0})
  }
  const map=document.createElement('canvas')
  const width=map.width=640,height=map.height=152
  const g=map.getContext('2d',{alpha:false})
  const tex=new T.CanvasTexture(map)
  tex.minFilter=T.LinearFilter
  tex.generateMipmaps=false
  U.tex.value=tex
  const colors=['#1480fa','#09d1e7','#ffe989']
  let last=-1
  function draw(sec,weight=1,clear=true){
    if(clear){
      g.globalCompositeOperation='source-over'
      g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,width,height)
    }
    g.globalCompositeOperation='lighter'
    for(const d of dots){
      const list=d.q,end=list.length-1
      const strength=1.-clamp(Math.max(list[0][0]-sec,sec-list[end][0])/.135)
      if(strength===0)continue
      let j=d.prev
      if(list[j][0]>sec)j=0
      while(j<end&&list[j+1][0]<sec)j++
      d.prev=j
      const a=list[j],b=list[j<end?j+1:j],t=a===b?0:clamp((sec-a[0])/(b[0]-a[0]))
      const x=mix(a[1],b[1],t),y=mix(a[2],b[2],t)
      const r=mix(a[3],b[3],t),k=clamp(mix(a[4],b[4],t)*strength)
      const px=(x+1.21)*width/2.155,py=(17.71-y)*height/13.72
      const rw=r*width/(2.155*wall(y)),rh=r*height/13.72
      g.fillStyle=colors[d.color]
      for(let j=0;j<2;j++){
        const scale=j===0?1.52:1
        g.globalAlpha=k*weight*(j===0?.082:.918)
        g.beginPath()
        g.ellipse(px,py,Math.max(.58,rw*scale),Math.max(.58,rh*scale),0,0,Math.PI*2)
        g.fill()
      }
    }
  }
  // 散策中、夜にこの建物が実際に描かれるフレームだけ。映り込みも同じテクスチャを参照。
  mesh.onBeforeRender=()=>{
    if(Math.max(U.night.value,U.after.value)<.005)return
    const end=phase[phase.length-1],t=U.time.value%(end+.55),f=Math.floor(t*30)
    if(f===last)return
    last=f
    // 最初と最後をつなぐ0.55秒だけ補間。実景の収録範囲外。
    if(t<=end)draw(t)
    else{
      const t1=(t-end)/.55
      draw(end,1-t1)
      draw(0,t1,false)
    }
    tex.needsUpdate=true
  }
  m.addEventListener('dispose',()=>tex.dispose())
}
