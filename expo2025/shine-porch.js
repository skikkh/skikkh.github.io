import {record,follow} from './ext-l-ink.js'
import {plinth,wallFinish,jointCages,racks} from './shine-apron.js'
import {entrance,jambLight,glassLight} from './shine-entries.js'
import {phase,marks} from './shine-dots.js'
// 検品058、EXPOホール。座標は会場のX,Z。西を0°、南向きを正とする。
import * as T from './lib/three.module.min.js'
import {plazaShop,plazaMaterial,atPlazaShop} from './japan-plaza-shop.js'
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
// 庇の天端の輪。外壁と縁のほぼ中ほどに、壁を照らす黒い灯具と配線の樋が並ぶ（協会の360度実写 808-2・808-3）。
const ringLamp=a=>Math.min(36.2,mix(wall(soffit(a)),outer(a),.62))
function canopyLamps({quad,strut},y){
  const at=(a,r,h)=>polar(a,r,h)
  for(let a=-88;a<59;a+=.9){
    const r=ringLamp(a),R=ringLamp(a+.62),h=y(a)
    quad(at(a,r-.05,h+.07),at(a+.62,R-.05,h+.07),at(a+.62,R+.05,h+.07),at(a,r+.05,h+.07),0x4c4d52)
    for(const d of [-.05,.05])quad(at(a,r+d,h-.01),at(a+.62,R+d,h-.01),at(a+.62,R+d,h+.07),at(a,r+d,h+.07),0x3b3c41)
  }
  for(let a=-85.4;a<57;a+=3.175)for(const d of [-.42,.42]){
    const b=a+d,r=ringLamp(b)+.08,h=y(b)
    strut(at(b,r,h),at(b,r,h+.2),.025,0x2a2b2f)
    strut(at(b,r+.14,h+.17),at(b,r-.16,h+.33),.085,0x222327)
  }
}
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
    quad(aft(a,.34),aft(b,.34),top(b),top(a),0x9fabbb)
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
    strut(p(ringLamp(a),h+.385),p(wall(5.87)+.027,5.87),.022,0x655d5d)
    strut(p(wall(5.87)-.035,5.87),p(wall(5.87)+.096,5.87),.087,0x626366)
  }
  canopyLamps({quad,strut},a=>soffit(a)+.38)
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
    if(row===edgeB)plinth(quad,p,i,k)
    else for(const [y,Y,t,c] of [[-.027,.131,0xd3d0ce,1],[.131,.155,0x584f52,0],[.155,4,0xf4f1ed,1]]){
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
    entrance(main,letter,p,key,j,w,sign,h)
    const q=j===0?jambB:j===1?jambC:edgeA[0]
    const s1=[q[0],0,q[1]],s2=[q[0],h+.166,q[1]]
    quad(s1,p(-.345,0,.045),p(-.345,h+.165,.045),s2,0xe0d8d1,1)
  }
}
// 協会E11-06と主催者の10月8〜11日の告知。図は実物の紙面に合わせた略画。
function festival(g){
  const white='#fcfbf9',red='#bb1931',black='#14121a'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const fill=(c,s)=>{g.fillStyle=c;g.fill(new Path2D(s))}
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()}
  function stroke(c,w,s){
    g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(s))
  }
  function glow(x,y,r,color){
    const gradient=g.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(12,8,26,0)')
    rect(x-r,y-r,r*2,r*2,gradient)
  }
  function line(s,x,y,h,w,c=black,bold=700){
    g.font=bold+' '+h+'px Arial, "Hiragino Sans", "Noto Sans JP", sans-serif'
    g.textAlign='left';g.textBaseline='middle';g.fillStyle=c
    g.save();g.translate(x,y);g.scale(w/Math.max(.1,g.measureText(s).width),1);g.fillText(s,0,0);g.restore()
  }
  function art(x,w,draw){
    g.save();g.translate(x,197);g.scale(w/220,141/140)
    g.beginPath();g.rect(0,0,220,140);g.clip();draw();g.restore()
  }
  function kagura(){
    rect(0,0,220,140,'#0f0733')
    glow(36,6,137,'#3819a0');glow(95,44,55,'#4a2d8e')
    function strand(points,cols,r){
      for(let i=0;i<points.length-1;i++){
        const [x0,y0]=points[i],[x1,y1]=points[i+1]
        const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,y1-y0)/4))
        for(let j=0;j<n;j++){
          const x=x0+(x1-x0)*j/n,y=y0+(y1-y0)*j/n
          g.save();g.translate(x,y);g.rotate(Math.atan2(y1-y0,x1-x0));g.scale(.45,1)
          disk(0,0,r,'#281435');disk(.7,0,r-.6,cols[(i+j)%cols.length])
          fill('#ebcead','M-2 -7L1 -4L3 -8L0 -10Z M0 2L4 5L1 9L-1 5Z')
          stroke('#513359',.95,'M-4 -2L-1 -5L2 0L4 -3');g.restore()
        }
      }
    }
    const violet=['#8d3687','#482088','#4b58af','#a85d84'],scarlet=['#972334','#931953','#c3474f','#73365c']
    strand([[-4,108],[15,84],[35,82],[49,111],[32,130],[14,116],[10,102],[29,94],[44,104],[54,126]],scarlet,12)
    strand([[113,137],[123,112],[147,103],[159,119],[174,137],[212,125],[223,111]],violet,13)
    strand([[3,131],[36,140],[72,124],[92,126],[147,147]],['#2a886c','#693891','#dfb846','#338e9f','#c54f8a'],14)
    fill('#170d2a','M64 126L79 80L91 68L108 68L115 85L119 118Z')
    fill('#b92823','M68 122L82 82L98 78L108 87L117 116L94 114Z')
    fill('#f7b361','M73 111L83 87L104 112L81 100Z M92 85L102 82L110 95L102 89Z')
    fill('#311942','M85 66L89 57L98 54L107 59L105 68L112 91L99 83L91 97L90 77Z')
    fill('#faecd7','M87 63L92 57L103 57L106 63L102 70L96 74L89 68Z')
    stroke('#511830',1.7,'M89 62L94 65L97 63L101 64L105 61M94 68L100 69')
    fill('#176568','M63 126Q51 96 65 45L89 25L76 55L78 78Z')
    for(let i=0;i<22;i++){
      const a=3.65+i*.106
      stroke(i%3?'#eee3f9':'#bea1eb',1.1,'M77 47Q81 13 '+(87+Math.cos(a)*(28+i%7))+' '+(38+Math.sin(a)*(26+i%6)))
    }
    for(let i=0;i<8;i++)stroke(i%2?'#62c7d0':'#ca63a6',1.4,'M'+(62+i*1.6)+' 109L'+(68+i*1.3)+' '+(39+i*1.8))
  }
  function handles(){
    rect(0,0,220,140,'#0c0912')
    const bg=g.createLinearGradient(0,0,0,140)
    for(const [y,c]of [[0,'#312954'],[.24,'#605579'],[.71,'#c91b57'],[.76,'#0b0812'],[1,'#2a1643']])bg.addColorStop(y,c)
    rect(13,17,185,103,bg)
    for(const [x,c] of [[57,'#179f9244'],[84,'#2056c544'],[102,'#772ab833'],[129,'#2d65df44'],[149,'#08946444']]){
      fill(c,'M'+x+' -2l-22 72l26 -4l4 -68Z')
    }
    glow(109,91,71,'#f8c0a0')
    function jump(x,y,s,c){
      g.save();g.translate(x,y);g.scale(s,s)
      fill(c,'M-2 -5L3 -4L6 2L4 9L10 13L16 11L25 15L39 18L38 20L14 19L10 17L8 29L15 36L15 42L7 51L4 49L7 39L1 36L-8 40L-13 35L-8 29L-9 20L-14 19L-20 15L-33 9L-32 7L-12 11L-8 10L-5 11L-5 6L-8 3L-6 -2Z')
      if(c===black){
        fill('#e1a079','M-5 4L3 5L1 11L-4 12Z M-29 11L-37 6L-31 7Z M30 17L39 20L36 17Z')
        fill('#fbf6e4','M-24 10L-15 12L-8 9L-3 12L0 10L5 9L13 12L25 15L24 19L10 17L7 25L9 29L-3 35L-4 30L-10 29L-8 19L-17 16L-25 14Z M2 49L9 45L10 49L2 54L-2 53Z')
      }
      g.restore()
    }
    jump(108,16,1.42,'#1d133c88')
    jump(109,43,1,black)
    for(const [x,flip,n]of [[48,1,4],[172,-1,4]]){
      g.save();g.translate(x,67);g.scale(flip,1)
      for(let j=n-1;j>=0;j--){
        const u=-12*j,y=3*Math.cos(j*2)
        g.save();g.translate(u,y)
        disk(0,0,6,'#281326')
        disk(3,2,4,j===0?'#ce8067':'#61294f')
        stroke('#0e0b18',5,'M-2 23L-9 41L-15 49 M1 25L5 40L13 47')
        fill([white,'#c22a41','#1599bc','#462e52'][j],'M-8 7L3 5L8 18L9 28L-3 26L-8 24Z M1 9L10 13L18 7L21 10L9 19L0 15Z')
        g.restore()
      }
      g.restore()
    }
    glow(118,117,18,'#ec1491');glow(58,102,12,'#ff7052')
  }
  function disco(){
    rect(0,0,220,140,'#231527')
    glow(103,63,93,'#ffcfa4')
    glow(61,42,75,'#c021bf')
    glow(178,56,83,'#258534')
    disk(95,21,17,'#a8a083')
    for(let y=-14;y<16;y+=4)for(let x=-14;x<16;x+=4)if(x*x+y*y<216){
      rect(93+x,19+y,3.1,3.3,['#c6cbdb','#68627e','#a07886','#352b4a','#e8b56f'][(x+3*y+160)%5])
    }
    for(const [x,y,co] of [[71,63,'#f92484'],[188,48,'#49f9b5'],[100,51,'#1886f8'],[116,69,'#ffe989'],[46,64,'#7f28dc'],[122,77,'#ff561c']]){
      glow(x,y,26,co);disk(x,y,4,white)
      stroke(co,2,'M'+x+' '+y+'l-38 -26')
    }
    for(let i=0;i<62;i++){
      const x=(i*47)%220,y=62+Math.floor(i/11)*5+Math.sin(i*3.4)*4
      const c=['#e02344','#f9b75c','#fb7165','#37569a','#c6bfc1','#233655','#8e4767'][i%7]
      disk(x,y,4,'#421d23')
      rect(x-6,y+4,12,11,c)
      if(i%3===2)stroke(c,2.1,'M'+(x-5)+' '+(y+5)+'l-7 -14')
    }
    for(const [x,y,s,c]of [[12,90,1,'#edae62'],[48,97,1.33,'#602ba0'],[77,88,.95,'#e51f24'],[101,95,1.07,'#e3c87e'],[128,90,.82,'#da1917'],[159,96,1.41,'#df1f26'],[194,86,.93,'#8b6238']]){
      g.save();g.translate(x,y);g.scale(s,s)
      disk(0,0,11,'#2e1923')
      fill(c,'M-21 55L-21 20Q-20 10 -7 10L8 9Q23 13 22 23L24 55Z')
      if(x===77||x===159)stroke('#de976f',5.6,'M13 16L29 3L39 -15M-18 16L-22 -9')
      g.restore()
    }
  }
  function wool(){
    rect(0,0,220,140,'#f8f5ee')
    const yarn=['#eb7d0d','#3686bd','#cc171f','#9cba29','#595068','#f0c73f','#5eacac','#eddcd4','#976953','#ae1b57']
    for(let i=0;i<52;i++){
      const a=i*2.4,r=8*Math.sqrt(i),x=58+Math.cos(a)*r,y=71+Math.sin(a)*r*.9
      g.save();g.translate(x,y);g.rotate(a);g.scale(.76+Math.sin(i)*.21,.61)
      const c=yarn[i%10],c2=yarn[(2*i+1)%10]
      disk(0,0,14,c)
      for(let j=0;j<9;j++){
        const t=j*Math.PI*2/9
        disk(11*Math.cos(t),11*Math.sin(t),4.8,c)
      }
      disk(0,0,8,white);disk(0,0,5,c2);disk(-1.8,-2,1.9,black)
      g.restore()
    }
    g.save();g.translate(104,5);g.rotate(.16)
    line('アヴァン',0,12,20,89,'#cd1262')
    line('ギャルド',8,36,21,91,'#d6116a')
    line('ですが、',26,62,18,79,'#d6116a')
    line('なにか？',21,88,23,89,'#d6116a')
    g.restore()
    line('Avant-gardes?',97,118,11,88,'#388752')
    line('yes we are!',98,130,13,94,'#287443')
  }
  function guests(){
    rect(475,197,62,143,white)
    g.save();g.translate(479,205)
    fill('#161a21','M3 54L4 40Q8 30 20 29L32 30Q43 33 44 42L44 55Z')
    fill('#c98a69','M13 9L32 8L35 21L30 29L22 32Q16 28 15 23L10 20Z')
    fill('#291a16','M11 22Q5 0 25 0Q44 1 36 22L33 12L17 8L15 19Z')
    stroke('#635143',.9,'M16 17L20 17M27 17L31 16M22 26Q25 27 28 25')
    line('近藤良平',5,60,6.4,34)
    g.translate(0,72)
    fill('#35211c','M2 53Q1 31 5 19Q4 2 24 0Q44 2 42 24L46 52Z')
    fill('#e8ad8c','M10 21Q12 7 21 8L34 15L33 28L27 38L16 35Z')
    fill('#f4e4d8','M7 54Q13 31 25 35L32 33L40 54Z')
    stroke('#6c4937',1,'M13 20L18 20M26 20L31 20M19 29Q22 31 26 29')
    line('奥貫薫',8,60,6.4,28)
    g.restore()
  }
  rect(0,0,1024,489,white)
  line('ここに私が、（そして）あなたは…',26,30,18,281)
  line('障害者の文化芸術国際フェスティバル',24,64,35,599)
  line('EXPO Hall “Shining Hat”',26,111,22,259)
  line('Gallery WEST',791,111,22,147)
  line('JAPAN',895,34,15,64,red)
  line('CULTURAL',895,54,15,95,red)
  line('EXPO 2.0',895,74,15,79,red)
  disk(990,73,9,red)
  stroke(white,1,'M985 77L989 69L995 76Q993 79 986 75M984 70L995 71')
  rect(0,130,753,1.7,black);rect(791,130,232,1.7,black)
  art(28,214,kagura)
  art(261,212,handles)
  guests()
  art(542,211,disco)
  art(791,211,wool)
  const titleColor='#fff7e3'
  line('Japan Heritage “Iwami Kagura”',34,211,10,199,titleColor)
  line('石見神楽',161,236,18,72,titleColor)
  line('桑の木神楽会',161,255,8,73,titleColor)
  line('「大蛇」',158,276,16,66,titleColor)
  line('ハンドルズ × コンドルズ',268,209,10,143,titleColor)
  line('Walk This Way',342,320,16,121,titleColor)
  line('インクルーシブ・ディスコ',550,321,13,193,titleColor)
  for(const [x,date,day,en,open,start] of [
    [28,'10/8','Wed','Prologue Performance','18:00','18:30'],
    [261,'10/9','Thu','Handles × Condors Collaboration Performance','16:00','17:00'],
    [542,'10/10','Fri','DJ OSSHY Presents Inclusive Disco','14:30','15:30']
  ]){
    const dw=date.length===4?54:64
    line(date,x,159,25,dw)
    line(day,x+dw+5,164,11,day==='Fri'?14:26)
    line(en,x,182,10,x===28?134:x===261?261:211)
    line('OPEN '+open,x,355,12,74)
    line('START '+start,x+90,355,12,81)
  }
  line('10/9',791,159,25,54)
  line('Thu',850,164,11,26)
  line('– 10',881,159,24,41)
  line('Fri',928,164,11,14)
  line('アヴァンギャルドですが、なにか？',852,182,10,147)
  line('9–10 Thu, Fri   11:00–19:00',791,355,12,163)
  line('11 Sat   11:00–15:00',791,371,12,133)
  line('各日全ての公演は予約不要（入場無料）',29,424,19.5,351,red)
  line('どなたでもご入場いただけます。',384,424,19,263,black)
  line('定員になり次第入場受付は終了しますので予めご了承ください。',656,427,15,336,black)
  line('No reservations are required for all performances (admission is free) and anyone can enter. Please note that admission will close once capacity is reached.',29,451,10,706,black)
}

function notice(scale){
  const c=document.createElement('canvas')
  c.width=1024*scale;c.height=1024*scale
  const g=record(c)
  g.scale(scale,scale);g.fillStyle='#262428';g.fillRect(0,0,1024,1024)
  festival(g)
  g.fillStyle='#f6f2e8';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 233px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif'
  for(const [i,l] of [...'BCA'].entries())g.fillText(l,162.8+i*326.65,867,245)
  return c
}

function updateNotice(plate,mat,page){
  const compact=innerWidth<800||navigator.maxTouchPoints>1
  const c=Math.cos(2.2213),s=Math.sin(2.2213),eye=new T.Vector3()
  let last=0
  plate.onBeforeRender=(_r,_s,camera,_g,active)=>{
    if(active!==mat)return
    eye.setFromMatrixPosition(camera.matrixWorld)
    const x=eye.x-354.3504,z=eye.z-141.6849
    const d=Math.hypot(Math.max(0,Math.abs(x*c+z*s)-2.187),Math.max(0,.406-eye.y,eye.y-2.395),z*c-x*s-.043)
    const scale=d<(last>1?6.2:4.8)?(compact?2:2.5):1
    if(scale===last)return
    if(last)page.dispose()
    page.image=notice(scale)
    page.anisotropy=compact?4:8
    page.needsUpdate=true
    last=scale
  }
}

function rig(body,letter){
  const {strut,block,face}=body
  const f=sign,metal=0xb4b3b3
  for(const s of [-1,1]){
    const x=s*2.35
    for(const v of [.055,-.23]){
      for(const u of [-.121,.121])
        block(f,x+u-.019,x+u+.019,.057,2.722,v-.018,v+.018,metal)
      for(const y of [.084,.351,2.453,2.687])
        block(f,x-.138,x+.138,y-.023,y+.023,v-.024,v+.024,metal)
      for(let i=0;i<5;i++)strut(f(x+(i%2?-.122:.122),.35+i*.418,v),f(x+(i%2?.122:-.122),.35+(i+1)*.418,v),.016,metal)
    }
    if(s===1)for(const y of [.087,.333,2.435,2.704]){
      block(f,-2.27,2.27,y-.018,y+.018,-.012,.024,metal)
      block(f,-2.27,2.27,y-.018,y+.018,-.232,-.194,metal)
    }
    block(f,x-.178,x+.178,.001,.023,-.652,.163,0x868588)
    for(let i=0;i<8;i++){
      const u=s*.28*i,v=s*.28*(i+1)
      strut(f(u,i%2?.333:.087,.008),f(v,i%2?.087:.333,.008),.016,metal)
      strut(f(u,i%2?2.435:2.704,.008),f(v,i%2?2.704:2.435,.008),.016,metal)
    }
  }
  jointCages(body,f)
  face(f,2.194,-2.194,.402,2.398,-.047,0xe7ddd4)
  for(const u of [-2.19,2.19])block(f,u-.01,u+.01,.397,2.401,-.047,.046,0xbfb6af)
  letter.face(f,-2.187,2.187,.406,2.395,.043,0xffffff,[.004,.526,.996,.999])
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
  racks(body,p,navy)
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
  if(atPlazaShop(x,z))return false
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
    ${plazaMaterial}if(U.x>.5&&U.x<1.5){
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
      ${glassLight}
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
      float avg=smoothstep(.197,.643,fwidth(alpha));
      float lightLevel=mix(.029+.234*U.y,.064,avg);
      result=vec3(.973,.94,1.04)*lightLevel*(1.-.62*e11Night);
    }else if(U.x>7.5&&U.x<8.5){
      result=mix(result,vec3(1.09,1.024,.965)*(.92+1.25*U.y),e11Night);
    ${wallFinish}
    ${jambLight}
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
  const booth=parts()
  plazaShop(booth)
  m.add(booth.mesh(m.material,'日本館前の館外物販'))
  const page=new T.Texture(),t=follow(light.material(0,page,[1,1,1]),page)
  t.addEventListener('dispose',()=>page.dispose())
  t.fragmentShader=t.fragmentShader.replace('if(any(isnan(result))',`
    if(U.y<.38){
      float ink=smoothstep(.21,.83,base.r);
      if(ink<.06)discard;
      result=mix(vec3(.117,.097,.136),vec3(.594,.542,.547),ink)*mix(1.,.52,max(after,night));
    }
    else result=mix(result,base*vec3(.64,.49,.416),.58*(1.-max(after,night)));
    if(any(isnan(result))`)
  const plate=letter.mesh(t,'E11 入口三面・催事掲示')
  updateNotice(plate,t,page)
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
