// バーレーン館。正面左上の水平位置を原点にした正面外周と膜面の頂点（mm）。正面の入口は切り欠いたまま。
// 水平材・縦材・斜材の合わせ位置は立面と実写、見込みは建築概要で最も多い120mm角を採用。
import * as T from './lib/three.module.min.js'
const cells=[[2250,45,1817,2764,3031,45],
 [3042,315,1779,3144,2858,3144],
 [3180,45,2997,2860,4207,45],
 [4238,276,3005,3144,4238,3144],
 [8425,45,9597,2834,9369,45],
 [8395,283,8395,3144,9598,3144],
 [9518,45,10805,2793,10367,45],
 [9511,313,9743,3144,10836,3144],
 [1737,3264,1372,5555,2806,3264],
 [2836,3441,1375,5777,2663,5777],
 [2970,3264,2797,5589,4192,3264],
 [4225,3442,2825,5777,4101,5777],
 [4355,3264,4228,5657,6184,3264],
 [6251,3372,4285,5777,6258,5777],
 [6438,3264,8394,5658,8278,3264],
 [6371,3373,6378,5777,8336,5777],
 [8440,3264,9804,5584,9632,3264],
 [8407,3444,8520,5777,9778,5777],
 [9797,3264,11245,5558,10880,3264],
 [9766,3439,9939,5777,11241,5777],
 [1318,5897,912,8445,2607,5897],
 [2642,6062,921,8648,2443,8648],
 [2775,5897,2579,8450,4054,5897],
 [4093,6069,2603,8648,4039,8648],
 [4217,5897,4162,8527,6196,5897],
 [6260,6010,4220,8648,6285,8648],
 [6441,5897,8487,8526,8405,5897],
 [6380,6014,6405,8648,8430,8648],
 [8568,5897,10066,8445,9828,5897],
 [8530,6070,8611,8648,10046,8648],
 [9995,5897,11705,8448,11299,5897],
 [9965,6067,10206,8648,11695,8648],
 [122,13404,2403,8768,860,8768],
 [2096,12857,2413,9018,249,13419],
 [176,13566,96,13728,2024,13728,2085,12986],
 [2404,12809,4010,8768,2554,8768,2218,12841],
 [2207,12964,2172,13392,2352,12939],
 [3970,12542,4032,9036,2542,12785],
 [2490,12916,2167,13728,3949,13728,3968,12664],
 [4532,12505,6252,8768,4157,8768,4090,12531],
 [4088,12651,4073,13503,4475,12629],
 [6312,12402,6288,8978,4668,12498],
 [4611,12621,4102,13728,6322,13728,6313,12522],
 [8614,12530,8495,8768,6440,8768,8182,12504],
 [8239,12628,8645,13497,8618,12650],
 [8046,12496,6408,8983,6432,12401],
 [6433,12521,6442,13728,8620,13728,8103,12620],
 [10414,12840,10096,8768,8641,8768,10227,12806],
 [10278,12938,10457,13392,10423,12964],
 [10088,12782,8624,9053,8734,12539],
 [8738,12661,8772,13728,10460,13728,10140,12913],
 [12494,13397,11757,8768,10247,8768],
 [12371,13419,10236,9020,10536,12858],
 [10546,12987,10603,13728,12521,13728,12443,13567]]
export function bahrainFrame(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-59-0'),name='P34 正面木枠と白い膜'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv,venue}}=base.geometry,I=index.array
 // steed.js が P35 の 4579 面を先に取り除く。未分離時の元位置も照合できるようにする。
 if(I.length!==43133*3&&I.length!==47712*3)return
 const start=(20186-(I.length===43133*3?4579:0))*3
 const x=110.2301178,z=178.87380981,s=.66705858,c=.74500527
 const outline=[],P=[],U=[],J=[],reveal=[],sheets=[]
 for(let j=start;j<start+18;j++){
  const i=I[j],X=p.getX(i)-x,Z=p.getZ(i)-z
  if(Math.abs(X*s+Z*c)>.002||X*c-Z*s<-.002||X*c-Z*s>12.619||I[j-j%3]===I[j-j%3+1])return
 }
 for(const k of [6,7,0,1,4,5,2,12]){
  const i=I[start+k]
  outline.push(new T.Vector2((p.getX(i)-x)*c-(p.getZ(i)-z)*s,p.getY(i)))
 }
 const origin=outline[7],u0=uv.getX(I[start+12]),v0=uv.getY(I[start+12])
 const du=(uv.getX(I[start+2])-u0)/(outline[6].x-origin.x)
 const dv=(uv.getY(I[start+6])-v0)/(outline[0].y-origin.y)
 function point({x:a,y:b},depth=0){
  const j=P.length/3
  P.push(x+c*a-s*depth,b+base.position.y,z-s*a-c*depth)
  U.push(u0+(a-origin.x)*du,v0+(b-origin.y)*dv)
  return j
 }
 const holes=cells.map(x=>{
  const v=[]
  for(let i=0;i<x.length;i+=2)v.push(new T.Vector2(x[i]/1000,x[i+1]/1000))
  return v
 })
 const faces=T.ShapeUtils.triangulateShape(outline,holes)
 for(const v of outline)point(v)
 for(const vs of holes)for(const v of vs)point(v)
 for(const [a,b,c]of faces)J.push(a,b,c)
 // 膜は厚い木材より内側にあり、木枠の見込みは斜めから見える。角で法線を共用しない。
 for(const panel of holes){
  const depth=.120
  const back=panel.map(a=>point(a,depth))
  sheets.push(...back)
  for(let i=2;i<back.length;i++)J.push(back[0],back[i],back[i-1])
  for(let i=0;i<panel.length;i++){
   const a=panel[i],b=panel[(i+1)%panel.length]
   // 木枠の見込みを面の長手と奥行きで割り付ける。膜のUVを側面へ伸ばさない。
   const j=point(a)
   point(a,depth);point(b,depth);point(b)
   const length=a.distanceTo(b)
   for(const [i,u,v] of [[0,0,0],[1,0,depth],[2,length,depth],[3,length,0]]){
    U[(j+i)*2]=u
    U[(j+i)*2+1]=v
   }
   reveal.push(j)
   J.push(j,j+1,j+2,j,j+2,j+3)
  }
 }
 const close=J.length
 for(let j=start;j<start+18;j++){
  const i=I[j]
  J.push(P.length/3)
  P.push(p.getX(i),p.getY(i)+base.position.y,p.getZ(i))
  U.push(uv.getX(i),uv.getY(i))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[start])),1))
 g.setIndex(J);g.computeVertexNormals();g.computeBoundingBox()
 const m=new T.Mesh(g,light.material(0,base.material.uniforms.tex.value,undefined,false,true,59))
 // 木枠の見込みは膜に接する側だけ暗くする。膜自体の明度は保つ。
 const tint=new Float32Array(P.length).fill(1)
 for(const j of reveal)tint.fill(.72,3*j,3*(j+4))
 for(const j of sheets)tint[3*j+2]=.9 // 膜の面だけを材質側で見分ける印
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 m.material.vertexColors=true
 m.material.fragmentShader=m.material.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;',`if(mapped){
  vec3 face34=texture2D(tex,U).rgb;
  vec2 fiber34=texture2D(grain,vec2(U.x*.206,U.y*9.3)).rg;
  float wood34=.855+.17*fiber34.r+.11*fiber34.g;
  float depth34=smoothstep(.0,.12,U.y);
  base=col.r<.85?vec3(.687,.498,.348)*wood34*(1.-.39*depth34):face34;
  if(col.r>.95&&col.b>.95)base=mix(face34,vec3(.60,.487,.40)*wood34,.62);
 }`)
 // 会期動画36.49秒と8月27日の写真では、日陰の正面の膜は空と室内の光を通す灰白色（日の当たる舗装164に対し114〜128、青みは弱い）。焼き込みの青緑を膜だけ戻す。
 const last34='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 m.material.fragmentShader=m.material.fragmentShader.replace(last34,`
  if(mapped&&col.r>.95&&col.b<.95){
   float weave34=dot(texture2D(tex,U).rgb,vec3(.3,.6,.1));
   vec3 sheet34=vec3(.54,.552,.582)*(.93+.05*smoothstep(1.,9.,P.y)+.1*(weave34-.45));
   result=mix(result,sheet34,.86*(1.-max(night,after)));
  }
  `+last34)
 const eye=new T.Vector3()
 m.name=name;m.userData.group=59;g.setDrawRange(0,close)
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  eye.setFromMatrixPosition(camera.matrixWorld)
  if(g.boundingBox.distanceToPoint(eye)<22)g.setDrawRange(0,close)
  else g.setDrawRange(close,18)
 }
 for(let j=start;j<start+18;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}
