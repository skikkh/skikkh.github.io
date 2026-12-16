// 169。一般施設担当の218・219は触らず、3-27-0の正面224〜237を置き換える。
// 印刷部分は現地の輪郭をベクトルで描画。画像・フォントを配信しない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const logo={"black":[[[94,84],[94,86],[93,87],[93,102],[92,103],[92,109],[93,110],[99,110],[100,109],[100,104],[101,103],[105,103],[110,110],[118,110],[114,103],[118,98],[118,96],[119,95],[119,91],[118,89],[114,85],[112,85],[111,84]],[[100,91],[102,89],[108,90],[111,94],[109,97],[102,98],[100,96]],[[133,83],[129,91],[127,98],[124,103],[122,110],[129,110],[130,109],[130,107],[132,105],[142,105],[144,107],[145,110],[153,110],[152,105],[149,100],[149,98],[147,95],[147,93],[143,84]],[[137,91],[138,91],[140,94],[140,96],[141,97],[141,99],[140,100],[135,100],[134,99],[135,94]],[[27,83],[27,109],[35,109],[35,98],[36,97],[41,101],[47,109],[56,109],[47,97],[48,93],[56,83],[46,83],[37,95],[35,94],[35,83]],[[87,82],[82,82],[81,83],[81,99],[78,102],[76,102],[75,103],[74,102],[71,102],[68,98],[68,83],[60,83],[60,99],[62,104],[65,107],[69,109],[80,109],[84,107],[87,99]],[[88,58],[91,64],[93,66],[98,67],[103,60],[108,56],[110,53],[115,51],[121,51],[122,50],[129,51],[131,53],[131,59],[127,62],[123,62],[119,64],[116,64],[114,67],[114,69],[120,74],[121,77],[126,77],[127,76],[131,76],[132,75],[138,74],[139,73],[139,65],[140,64],[139,60],[140,59],[140,56],[141,55],[153,55],[153,52],[151,47],[145,41],[142,39],[134,38],[133,37],[127,37],[126,38],[124,38],[110,46],[109,44],[111,40],[115,36],[114,34],[106,30],[97,30],[96,31],[94,31],[94,35],[93,36],[94,38],[94,43],[93,44],[94,51],[92,52],[91,50],[91,52],[88,55]],[[99,22],[101,26],[103,27],[114,27],[115,26],[117,26],[120,28],[125,29],[128,33],[133,32],[134,31],[136,31],[139,33],[141,32],[144,28],[144,22],[141,18],[139,18],[138,17],[134,17],[133,18],[128,17],[127,18],[125,18],[124,17],[118,17],[117,16],[111,16],[110,15],[104,15],[103,14],[101,14],[102,15],[102,17],[100,19],[100,21]],[[24,39],[23,41],[23,50],[26,55],[29,57],[40,59],[41,57],[45,57],[47,56],[51,61],[57,61],[60,63],[62,63],[65,67],[68,68],[70,70],[70,72],[76,76],[83,76],[86,74],[86,72],[87,71],[87,64],[86,63],[85,57],[83,55],[77,55],[76,54],[69,53],[65,51],[62,51],[59,49],[54,48],[52,46],[53,44],[56,43],[59,40],[63,38],[70,37],[81,31],[86,31],[88,26],[86,21],[83,18],[77,15],[72,15],[70,14],[66,18],[61,21],[61,23],[56,27],[46,32],[42,31],[33,35],[29,35]]]}
function paint(){
 const c=document.createElement('canvas');c.width=1024;c.height=1024
 const ctx=c.getContext('2d')
 ctx.fillStyle='#f3eee9';ctx.fillRect(0,0,1024,1024)
 function fill(color,path){
  ctx.fillStyle=color;ctx.fill(new Path2D(path))
 }
 function ellipse(x,y,a,b,col){
  ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);ctx.fillStyle=col;ctx.fill()
 }
 ctx.save()
 // 305-0の中央暖簾の四隅で透視補正した文字。
 ctx.scale(512/200,512/165);ctx.translate(12,25)
 function ink(polys,col){
  ctx.beginPath()
  for(const poly of polys){
   ctx.moveTo(...poly[0]);for(let j=1;j<poly.length;j++)ctx.lineTo(...poly[j]);ctx.closePath()
  }
  ctx.fillStyle=col;ctx.fill('evenodd')
 }
 ink(logo.black,'#15161c')
 // 赤印は305-0と305-1を照合。黒地に重なっても朱の細線と抜きが残る。
 ctx.translate(140,56)
 ctx.strokeStyle='#b32b36';ctx.lineWidth=.81;ctx.strokeRect(0,0,28,25)
 ctx.lineWidth=1.06
 ctx.stroke(new Path2D('M2 4H12M2 7H12M1 10H13 M8 2Q7 12 1.5 18 M5 14H14M11.5 11V21H8.5 M5 16L7 18 M14 3H24V22H20 M15 7H22 M15 11H20V17H15Z M15 17V19'))

 ctx.restore()
 // 305-0・306-0と店舗公式の左写真。壁画は平面の印刷。容器を建物から突出させない。
 ctx.save();ctx.translate(0,512)
 ctx.scale(2,512/360)
 const shade=ctx.createLinearGradient(0,0,460,0)
 for(const [t,col]of [[0,'#30363e'],[.38,'#494b51'],[.77,'#222732'],[1,'#373b43']])shade.addColorStop(t,col)
 fill(shade,'M39 238 Q34 289 93 320 Q181 375 351 335 Q461 302 452 219 L433 186 L61 199 Z')
 ellipse(248,215,208,76,'#a4a3a3')
 ellipse(247,203,201,76,'#eeebe7')
 ellipse(244,199,172,61,'#858989')
 ellipse(244,189,172,62,'#f4f0ee')
 ellipse(238,176,138,52,'#9b9b99')
 ellipse(238,172,138,51,'#f5f1e8')
 fill('#c4bdb0','M130 197 Q112 226 183 234 L252 237 Q292 229 290 204 L183 179Z')
 fill('#fcf5df','M125 186 Q130 223 187 220 L252 224 L270 197 L204 157Z')
 fill('#be3a46','M180 131 Q222 99 267 102 Q310 100 321 148 Q340 203 365 216 Q336 227 303 221 L229 193Z')
 fill('#ee6673','M178 122 Q282 73 306 138 L340 207 L281 184Z')
 fill('#c13c46','M106 189 Q167 101 226 115 Q263 113 292 202 L317 227 Q273 244 220 220 L139 193Z')
 fill('#ee7477','M123 172 Q173 110 225 117 Q265 119 282 182 Q219 150 123 172Z')
 fill('#f3a19f','M149 152 Q190 114 218 121 Q183 132 149 152M219 159 Q248 156 264 173 Q237 163 219 159')
 const dome=ctx.createRadialGradient(245,189,76,244,200,207)
 dome.addColorStop(0,'rgba(255,255,255,.04)');dome.addColorStop(.83,'rgba(198,210,218,.28)');dome.addColorStop(1,'rgba(110,118,128,.48)')
 fill(dome,'M38 211 Q43 7 239 6 Q421 6 448 185 Q446 241 322 272 Q123 310 38 211Z')
 ctx.strokeStyle='rgba(102,111,118,.42)';ctx.lineWidth=3
 ctx.stroke(new Path2D('M38 211 Q43 7 239 6 Q421 6 448 185 Q446 241 322 272 Q123 310 38 211Z'))
 fill('rgba(255,255,255,.52)','M73 178 Q72 82 168 48 Q97 94 73 178 M319 56 Q396 88 408 159 Q382 98 319 56')
 fill('#c9c3b8','M188 303 L273 299 L274 331 L190 335Z')
 ctx.restore()
 const tex=new T.CanvasTexture(c);tex.flipY=false
 return tex
}
// 遠景と近景で印刷を共用する。遠景は2-1-0の50〜63だけが同じ位置。
const prints=new WeakMap()
export function kuraFront(meshes,light,near=true){
 const first=near?224:50
 const src=meshes.find(m=>m.userData.group===27&&m.userData.label===(near?'3-27-0':'2-1-0'))
 if(!src||src.geometry.index.count!==(near?1740:1006)*3||meshes.some(m=>m.name==='K169 くら寿司正面'))return
 const g=src.geometry,a=g.index.array,p=g.attributes.position
 for(let i=first*3;i<(first+14)*3;i++){
  const x=p.getX(a[i])+728.809,z=p.getZ(a[i])+524.317
  const u=.55555464*x-.83148003*z,d=.83148003*x+.55555464*z
  if(Math.abs(u)>20.4||d<9.74||d>11.17)return
 }
 const P=[],UV=[],idx=[],F=9.7545,l=13.6185,r=17.6885
 function polygon(k,vs,map){
  const off=P.length/3
  for(const [j,q]of vs.entries()){
   P.push(...q);UV.push(2*k+(map?map[j][0]:0),map?map[j][1]:0)
   if(j>1)idx.push(off,off+j-1,off+j)
  }
 }
 const wall=(k,x0,x1,y0,y1,z,uv)=>polygon(k,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],uv)
 function box(k,x0,x1,y0,y1,z0,z1){
  wall(k,x0,x1,y0,y1,z1);wall(k,x0,x1,y0,y1,z0)
  for(const x of [x0,x1])polygon(k,[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]])
  for(const y of [y0,y1])polygon(k,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]])
 }
 // 31mで58周期。壁絵と被らないよう左右・上下の矩形に分割。
 const pitch=31/58
 for(const [left,right]of [[-20.383,l],[r,20.383]]){
  if(!near){
   // 遠景だけ同じ格子を解析的に描く。ピクセルの幅に応じて平均色へ近付ける。
   const a=left/42+.5,b=right/42+.5
   wall(7,left,right,-.024,1.503,F,[[a,-.024],[b,-.024],[b,1.503],[a,1.503]])
   continue
  }
  wall(0,left,right,-.024,1.503,F)
  for(let j=0;j<6;j++)for(let i=-39;i<40;i++){
   const x=(i+(j%2)*.5)*pitch,y=(j+.5)*.252
   let vs=[[x-.213,y],[x,y-.204],[x+.213,y],[x,y+.204]]
   if(x+.213<left||x-.213>right)continue
   for(const [axis,limit,side]of [[0,left,1],[0,right,-1],[1,.018,1],[1,1.472,-1]]){
    const clipped=[]
    for(let h=0;h<vs.length;h++){
     const q=vs[h],t=vs[(h+1)%vs.length],a=side*(q[axis]-limit)>=0,b=side*(t[axis]-limit)>=0
     if(a)clipped.push(q)
     if(a!==b)clipped.push(q.map((v,n)=>v+(t[n]-v)*(limit-q[axis])/(t[axis]-q[axis])))
    }
    vs=clipped
   }
   if(vs.length<3)continue
   polygon(1,vs.map(([a,b])=>[a,b,F+.012]))
   for(let h=0;h<vs.length;h++){
    const q=vs[h],t=vs[(h+1)%vs.length]
    polygon(1,[[...q,F],[...q,F+.012],[...t,F+.012],[...t,F]])
   }
  }
 }
 wall(0,-20.383,l,1.503,2.67,F)
 wall(0,-20.383,-2.34,2.67,6.48,F);wall(0,2.34,l,2.67,6.48,F)
 wall(6,-2.34,2.34,2.67,6.48,F,[[0,1],[1,1],[1,0],[0,0]])
 wall(0,-20.383,l,6.48,7.252,F)
 wall(0,r,20.383,1.503,7.252,F)
 wall(0,l,r,3.056,7.252,F)
 box(2,-20.384,20.384,7.212,7.276,F-.014,F+.051)
 // もとの一枚の張出しに代え、前のれん、庇、奥の建具を分ける。
 box(0,l-.185,r+.185,3.021,3.101,F-.003,11.178)
 for(let j=0;j<4;j++){
  const x=l+j*(r-l)/4
  wall(3,x+.024,x+(r-l)/4-.024,.055,2.915,F-.027+(j===1||j===2?.047:0))
 }
 for(let j=0;j<=4;j++){
  const x=l+j*(r-l)/4
  box(2,x-.028,x+.028,.02,2.98,F-.045,F+.067)
 }
 for(const [low,high]of [[-.018,.068],[2.902,3.017]])box(2,l,r,low,high,F-.041,F+.061)
 for(let j=0;j<3;j++){
  const left=l+j*(r-l)/3+.033,right=l+(j+1)*(r-l)/3-.033
  box(4,left,right,2.916,2.949,10.971,10.998)
  wall(j===1?5:0,left,right,1.425,2.935,11.001,[[0,1],[1,1],[1,0],[0,0]])
 }
 for(let i=0;i<=3;i++){
  const x=l+i*(r-l)/3
  box(4,x-.009,x+.009,2.918,3.022,10.96,10.991)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geo.setIndex(idx)
 let sheet=prints.get(light)
 if(!sheet){sheet={tex:paint(),users:0};prints.set(light,sheet)}
 sheet.users++
 const tex=sheet.tex
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,printMap:{value:tex}},vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D printMap;
 void main(){
  if(P.y<captureFloor)discard;
  float kind=floor((U.x+.1)*.5);
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  float on=max(night,smoothstep(.15,.8,after));
  vec3 c=vec3(.953,.933,.914);
  vec3 tile=vec3(.104,.122,.171);
  if(kind==1.)c=tile;
  if(kind==7.){
   vec2 q=vec2((U.x-14.5)*42.,U.y-.126);
   vec2 stepSize=vec2(31./58.,.504),radius=vec2(.213,.204);
   vec2 norm=q/stepSize;
   float d0=dot(abs(fract(norm+.5)-.5),stepSize/radius);
   float d1=dot(abs(fract(norm)-.5),stepSize/radius);
   float w=max(.001,dot(fwidth(q),.5/radius));
   float ink=1.-smoothstep(1.-w,1.+w,min(d0,d1));
   float block=mix(ink,.645,smoothstep(.43,1.36,w));
   c=mix(c,tile,block*step(.018,U.y)*step(U.y,1.472));
  }
  if(kind==2.)c=vec3(.115,.108,.10);
  if(kind==4.)c=vec3(.47,.441,.4);
  if(kind==5.)c=texture2D(printMap,vec2((U.x-10.)*.5,U.y*.5)).rgb;
  if(kind==6.)c=texture2D(printMap,vec2(U.x-12.,.5+U.y*.5)).rgb;
  c*=mix(.705+.339*max(0.,dot(n,sun)),.263,on);
  if(kind==3.)c=mix(vec3(.26,.235,.226),atmosphere(reflect(-v,n)),.14+.46*pow(1.-abs(dot(n,v)),3.));
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 function release(){
  mat.removeEventListener('dispose',release)
  if(!--sheet.users){tex.dispose();prints.delete(light)}
 }
 mat.addEventListener('dispose',release)
 const m=new T.Mesh(geo,mat)
 m.name='K169 くら寿司正面';m.userData.group=27
 m.position.set(-728.809,0,-524.317);m.rotation.y=Math.atan2(.83148003,.55555464)
 for(let j=first*3;j<(first+14)*3;j+=3)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true;meshes.push(m)
}

// 169は4面とも閉じた状態。歩行用の地図で抜ける箇所だけを補う。
// 横の通路は確保し、上方の庇は歩行者の衝突対象から除く。
export function kuraBlocked(x,z){
 const a=x+728.809,b=z+524.317
 if(Math.abs(a)>22||Math.abs(b)>24)return false
 const u=.55555464*a-.83148003*b,d=.83148003*a+.55555464*b
 if(Math.abs(u)>20.54||d< -11.315)return false
 if(d<9.98)return true
 return d<11.17&&u>13.48&&u<17.83
}
