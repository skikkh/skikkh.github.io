import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'

// いのちパーク両脇の植樹列。会場の10cm点群、座面中心X,Zと脚の方向（rad、六分の一周期）。
// 先の15基の日傘のうち1、7、8、13は写真からの逆投影、2は台座の写る位置に合わせた。
// 10は点群の柱心から約12cmの範囲で描画枝との交差を回避。他は点群の柱心。14・15は協会の地上実写で開傘を確認。14は枝から約16cm調整。会期を通じた固定位置ではない。
const seats=[
  [-40.85,133.69,0.136],[-49.96,127.61,0.16],[-38.84,130.22,-0.478],
  [-53.15,125.24,0.371],[-39.9,126.89,-0.229],[-53.18,121.11,0.219],
  [-36.45,125.68,-0.299],[-30.37,117.84,-0.167],[-48.21,112.05,-0.382],
  [-34.21,116.01,-0.098],[-46.59,108.24,-0.11],[-51.62,106.12,0.074],
  [-28.52,112.77,-0.11],[-35.07,110.0,0.183],[-48.87,105.57,0.459],
  [-31.5,110.53,0.194],[-51.15,102.21,-0.318],[-31.87,104.19,0.068],
  [-27.45,105.08,0.349],[-29.17,101.75,0.453],[-47.21,93.69,-0.38],
  [-25.98,99.87,0.506],[-51.37,90.0,0.273],[-23.25,97.66,0.262],
  [-19.38,96.76,0.142],[-49.83,86.83,0.507],[-50.89,81.58,0.147],
  [-49.24,78.29,-0.207],[-10.69,82.26,0.331],[-4.82,83.11,0.164],
  [-57.53,64.94,-0.472],[-49.5,66.71,0.354],[-11.77,78.37,-0.487],
  [-8.22,79.33,-0.192],[-46.1,65.48,-0.017],[-2.17,79.14,-0.397],
  [-10.51,75.17,-0.442],[-60.16,59.16,0.314],[0.71,77.15,0.158],
  [-46.28,53.08,-0.245],[-5.2,63.83,0.031],[-7.24,60.98,0.121],
  [-5.25,58.12,0.371],[-39.68,45.35,-0.022],[-37.6,39.78,0.219],
  [-34.14,40.29,-0.438],[-32.72,37.43,-0.428],[-4.78,44.72,-0.016],
  [-54.597,139.889,-0.15],[-64.915,142.853,-0.416],[-71.4,148.001,0.134],
  [-45.232,148.339,-0.4],[-41.365,148.45,0.423],[-77.298,148.66,-0.036],
  [-93.14,151.167,-0.211],[-81.199,151.167,-0.037],[-38.983,151.29,0.177],
  [-87.316,152.429,0.238],[-99.905,153.679,0.063],[-92.357,154.631,-0.494],
  [-26.159,168.796,0.49],[-24.086,172.745,0.392],[-16.775,179.278,-0.392],
  [17.387,81.097,-0.414],[25.726,85.55,-0.192],[-84.216,52.585,0.417]
]
const umbrellas=[
  [-52.177,127.919],[-41.335,128.428],[-33.425,111.935],[-48.674,102.909],
  [-30.314,106.605],[-25.852,102.908],[-49.639,92.064],[-21.5,100.01],
  [-49.066,83.55],[-11.735,80.481],[-8.161,63.603],[-2.89,81.232],
  [-14.787,87.581],[-55.625,63.259],[-49.944,64.332],
  [-85.211,150.06],[-97.42,152.722],[14.903,80.686]
]
// 手前左右と中ほどに見える、腰掛けのない植樹穴。
const bare=[[-50.376,123.06],[-41.733,131.007],[-50.634,109.187],[-26.87,108.52],[-22.714,101.194],[-48.177,90.25]]
const tau=Math.PI*2,cs=Math.cos,sn=Math.sin
// 傘と座板を拾った座標及び一つの株の重複だけを除く。元の樹冠の乱数列は維持。
export function parkNonTree(x,z){
 // 南西の2基の傘と、座板で止まり幹の連続がない4点。元の生成順を変えない。
 if(x< -84&&x> -98&&z>149&&z<154&&(
   x===-85.213&&z===149.973||
   x===-93.81&&z===150.426||
   x===-93.6&&z===152.025||
   x===-88.399&&z===152.193||
   x===-97.496&&z===152.649||
   x===-88.193&&z===153.192))return true
 if(x===-61.22&&z===60.15||x===-48.707&&z===68.952||x===-9.585&&z===73.313)return true
 if(x< -52||x> -5||z<65||z>130)return false
 return x===-41.445&&z===128.905||x===-30.383&&z===106.441||
   x===-45.06&&z===109.331||x===-50.129&&z===65.461||
   x===-50.047&&z===78.861||x===-50.636&&z===80.664||
   x===-9.728&&z===82.514||x===-51.159&&z===109.568||
   x===-32.402&&z===103.253||x===-29.344&&z===112.735||
   x===-28.437&&z===113.929||x===-30.62&&z===116.743||
   x===-5.928&&z===82.591||x===-9.359&&z===77.512
}
export function alignParkTrees(trees){
 // 座面より上の高さ75〜105cmで確認した株の中心。樹高は維持。
 for(const [i,x,z,u,v] of [
   [5408,-92.502,151.718,-93.085,151.182],[5445,-41.329,148.005,-41.41,148.4],
   [5456,-17.337,179.259,-16.801,179.193],[6367,-84.7,53.11,-84.231,52.492],
   [5320,-28.549,111.93,-28.431,112.67],[5260,-50.566,108.365,-50.634,109.187],
   [5314,-31.994,104.651,-31.858,104.282],[5433,-36.066,125.473,-36.417,125.553]
 ]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v}
 }
 // 西端の一つの座面で株分かれ。低い断面の中心に寄せ、上部の重心位置は維持。
 for(const [i,x,z,u,v] of [
   [5207,-56.837,64.102,-57.39,64.68],[5208,-58.035,64.509,-57.69,64.83],
   [5209,-57.029,65.403,-57.59,65.03]
 ]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v;row[3]+=x-u;row[4]+=z-v}
 }
}
// 西側の樹冠の下にも座面と幹の連続断面。既存の木の生成順を動かさずに補う。
export function parkStock(trees){
 const x=-46.303,z=53.025
 if(!trees.some(([a,b])=>Math.abs(x-a)<.5&&Math.abs(z-b)<.5))
   trees.push([x,z,4.65,.171,.183,.148,1.573,1.205,1.125,1.229,1.257,1.392,1.106,1.435])
 // 西端奥の座面。もとの3要素の行を伸ばすと以降の全樹冠の乱数がずれる。
 if(!trees.some(([a,b])=>Math.abs(a+60.199)<.5&&Math.abs(b-59.214)<.5))
   trees.push([-60.199,59.214,7.05,-.028,-.15,.159,1.26,1.25,1.063,1.126,1.233,1.133,1.321,1.001])
}
const cells=new Map()
function cell(x,z){return Math.floor(x/4)+Math.floor(z/4)*512}
function register(x,z,r,foot=null){
 const p=[x,z,r,foot]
 for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
 for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){
   const k=i+j*512
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(p)
 }
}
for(const [x,z] of seats)register(x,z,1.245+.22)
// 台座の角も含めて歩行者の半径22cmを確保。東側の1基は表示と同じ回転・縮尺。
const east=9,eastAngle=.38,eastSize=.962
for(const [i,[x,z]] of umbrellas.entries()){
 const a=i===east?eastAngle:0,f=i===east?eastSize:1
 register(x,z,.66,[cs(a),sn(a),.301*f,.304*f])
}
const guides=[[-48.922,69.421,1.8262],[-9.599,72.854,1.8416]]
for(const [x,z,a] of guides)register(x,z,.91,[cs(a),sn(a),.6225,.261])
const mast=[-43.766,101.744]
register(...mast,.338)
export function parkSeatBlocked(x,z){
 if(x< -102||x>28||z<35||z>182)return false
 const group=cells.get(cell(x,z))
 if(group)for(const [u,v,r,foot] of group){
   const a=x-u,b=z-v
   if(a*a+b*b>=r*r)continue
   if(!foot)return true
   const [c,s,w,d]=foot
   const dx=Math.max(0,Math.abs(c*a+s*b)-w),dz=Math.max(0,Math.abs(c*b-s*a)-d)
   if(dx*dx+dz*dz<.22*.22)return true
 }
 return false
}

// 8m区画の生成時のみ。座板の高さに届く株の水平な広がりを植樹穴に収める。
// 既存の本数・草丈・色・向き・生成順を保持。根元の高さは移動先の地表から再取得。
export function fitParkFoliage(t,rows,ground){
 if(t.x< -112||t.x>32||t.z<24||t.z>184)return rows
 for(let i=0;i<rows.length;i+=9){
   const x=rows[i],z=rows[i+2],w=rows[i+3]
   if(rows[i+1]+1.19*rows[i+4]<.366)continue
   const nearby=cells.get(cell(x,z))
   if(!nearby)continue
   for(const [a,b,r]of nearby){
     if(r<1.46)continue
     const dx=x-a,dz=z-b,d2=dx*dx+dz*dz
     if(d2>1.245*1.245)continue
     const reach=Math.sqrt(d2)+1.26*w
     if(reach>.827){
       const scale=.827/reach
       rows[i]=a+dx*scale
       rows[i+2]=b+dz*scale
       rows[i+1]=ground(rows[i],rows[i+2])-.009
       rows[i+3]=w*scale
     }
     break
   }
 }
 return rows
}

const pt=(r,y,a)=>[cs(a)*r,y,sn(a)*r]
const offset=(p,q)=>p.map((x,i)=>x+q[i])
function form(){
 const pos=[],tint=[],ids=[]
 function face(list,color){
   const i=pos.length/3
   for(const p of list){
     pos.push(...p)
     tint.push(color>>16,color>>8&255,color&255)
   }
   for(let k=2;k<list.length;k++)ids.push(i,i+k-1,i+k)
 }
 function bar(a,b,w,d,color){
   const A=new T.Vector3(...a),B=new T.Vector3(...b)
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
   const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>new T.Vector3(x/2,0,z/2).applyQuaternion(q).toArray())
   const r=ring.map(p=>offset(a,p)),s=ring.map(p=>offset(b,p))
   face(r,color);face(s,color)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([r[i],r[j],s[j],s[i]],color)
   }
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(tint,3,true))
   g.setIndex(ids);g.computeVertexNormals()
   return g
 }
 return {face,bar,finish}
}
function circle(){
 const f=form(),step=tau/6,iron=0x333337
 for(let j=0;j<6;j++){
   const a=j*step
   // 6枚の弧状の板。脚の上で小さな継ぎ目を設ける。
   for(let i=0;i<7;i++){
     const s=a+i*step/7+(i===0?.003:0),e=a+(i+1)*step/7-(i===6?.003:0)
     const edge=(r,h,d,y,col)=>f.face([pt(r,h,s),pt(r,h,e),pt(d,y,e),pt(d,y,s)],col)
     edge(.85,.428,1.237,.428,0x686e76)
     edge(1.237,.428,1.245,.42,0x5b5f68)
     edge(1.245,.42,1.245,.377,0x484951)
     edge(.85,.377,.85,.428,0x5f6064)
     edge(.85,.377,1.245,.377,0x4a4b50)
   }
   for(const b of [a+.003,a+step-.003])
     f.face([pt(.85,.377,b),pt(1.245,.377,b),pt(1.237,.428,b),pt(.85,.428,b)],0x535458)
   for(const h of [.012,.366])f.bar(pt(.881,h,a),pt(1.195,h,a),.024,.024,iron)
   for(const r of [.894,1.182])f.bar(pt(r,0,a),pt(r,.379,a),.044,.046,iron)
 }
 return f.finish()
}
function shade(){
 const f=form(),iron=0x25272b
 f.bar([0,0,0],[0,.094,0],.601,.597,iron)
 for(const z of [-.297,.297])f.bar([-.30,.077,z],[.30,.077,z],.017,.014,0xb3ba5f)
 for(let j=0;j<8;j++){
   const a=j*tau/8,b=(j+1)*tau/8
   const pipe=(r,h,y)=>f.face([pt(r,y,a),pt(r,y,b),pt(r,h,b),pt(r,h,a)],iron)
   pipe(.026,.085,2.519);pipe(.049,1.861,2.019);pipe(.044,.092,.243)
   const corner=pt(1.604,2.01,a)
   f.face([pt(.324,2.425,a),pt(.324,2.425,b),pt(1.604,2.01,b),corner],0x11382f)
   f.face([pt(.352,2.442,a),pt(.352,2.442,b),[0,2.534,0]],0x12382e)
   f.bar([0,2.532,0],corner,.018,.018,iron)
   f.bar([0,1.925,0],pt(.69,2.304,a),.015,.015,iron)
 }
 return f.finish()
}
// 写真中央左の黒い設備柱。支柱と点群で輪郭が取れる取付物のみ。用途や配光は未確定。
function fixture(){
 const f=form(),iron=0x333337
 for(let i=0;i<12;i++){
   const a=i*tau/12,b=(i+1)*tau/12
   f.face([pt(.087,0,a),pt(.087,0,b),pt(.078,4.22,b),pt(.078,4.22,a)],iron)
 }
 for(const [x,z] of [[-.204,-.112],[-.044,.281],[.29,.028]]){
   f.bar([0,3.16,0],[x,3.16,z],.056,.045,iron)
   f.bar([x,2.817,z],[x,3.18,z],.16,.158,0x2d2d31)
 }
 f.bar([0,3.78,0],[.325,3.78,0],.064,.061,iron)
 f.bar([.291,3.551,0],[.291,3.975,0],.173,.149,0x35363a)
 f.bar([0,4.058,0],[0,4.32,.091],.052,.048,iron)
 return f.finish()
}
// 西と東の樹木に見えていた案内板2基。西向き面は公式の周囲219・213から判読できる範囲。
// 小さな構内図・距離・反対側の印刷は判読できないため未収録。
function guide(){
 const f=form(),dark=0x222328
 const post=(u,v,y0,y1,w,d,c)=>f.bar([u,y0,v],[u,y1,v],w,d,c)
 post(0,0,0,.32,1.133,.419,0x28282e)
 post(0,0,.32,.353,1.245,.522,dark)
 post(0,0,.353,3.31,1.208,.482,0xc5c6c9)
 post(0,0,3.31,3.346,1.238,.509,dark)
 for(const u of [-.604,.604])for(const v of [-.24,.24])post(u,v,.353,3.31,.025,.024,dark)
 return f.finish()
}
function lettering(group,light){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1
 const pos=[],uv=[],ix=[]
 guides.forEach(([x,z,a],i)=>{
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const h=(u-.5)*1.185
     pos.push(x+cs(a)*h-sn(a)*.243,.355+v*2.954,z+sn(a)*h+cs(a)*.243)
     uv.push((u+i)*.5,v)
   }
   ix.push(...[0,1,2,0,2,3].map(j=>j+i*4))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 const m=new T.Mesh(geo,mat)
 m.name='広場案内・確認済みの文字'
 m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(material!==mat||tex.image)return
   const page=document.createElement('canvas')
   page.width=352;page.height=440
   const c=page.getContext('2d',{alpha:false}),dark='#191b20'
   c.fillStyle='#c5c6c9';c.fillRect(0,0,352,440)
   function text(t,x,y,w,h,color=dark,align='left'){
     c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
     c.font='bold '+h+'px "Hiragino Sans",sans-serif';c.fillText(t,x,y,w)
   }
   function mark(x,y,w,color,t){
     c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,30,15);c.fill()
     text(t,x+w/2,y+16,w-9,w>31?13:20,'white','center')
   }
   function arrow(x,y,a){
     c.save();c.translate(x,y);c.rotate(a)
     c.strokeStyle=dark;c.lineWidth=2.5;c.beginPath()
     c.moveTo(-13,0);c.lineTo(12,0)
     c.moveTo(1,-10);c.lineTo(12,0);c.lineTo(1,10);c.stroke();c.restore()
   }
   for(const east of [false,true]){
     c.fillStyle='#737477'
     for(const y of east?[111,179]:[94,164])c.fillRect(10,y,155,1)
     arrow(26,22,-Math.PI/2)
     mark(11,42,30,'#ad171e','E')
     mark(47,42,east?77:30,'#007854',east?'P 01-32':'P')
     if(east)text('トイレ',14,83,38,9)
     const h=east?128:111
     arrow(25,h,Math.PI)
     text('休憩所',31,h+18,62,9)
     c.fillStyle='#88a72e';c.beginPath();c.arc(18,h+34,6,0,tau);c.fill()
     text('静けさの森',31,h+34,70,9)
     arrow(148,east?199:183,0)
     if(east)mark(91,221,74,'#007854','P 34-38')
     const v=east?270:212
     text('トイレ',156,v,48,9,dark,'right')
     text('ウォータープラザ',156,v+21,93,9,dark,'right')
     text('Water Plaza',156,v+31,79,6,dark,'right')
     c.translate(176,0)
   }
   tex.image=page;tex.anisotropy=2;tex.needsUpdate=true
 }
 group.add(m)
 return m
}
function bed(){
 const f=form()
 for(let i=0;i<32;i++){
   const s=i*tau/32,t=(i+1)*tau/32
   f.face([[0,.018,0],pt(.91,.013,s),pt(.91,.013,t)],0x493b2a)
   f.face([pt(.91,.013,s),pt(.97,.002,s),pt(.97,.002,t),pt(.91,.013,t)],0x3d3526)
 }
 return f.finish()
}
export function parkSeats(scene,light){
 const group=new T.Group(),shadow=contacts(group)
 group.name='いのちパーク・円形座面と日傘'
 const metal=light.material(10,null,[1,1,1],true),matte=light.material(5,null,[1,1,1],true)
 function add(name,items,geo,mat){
   const m=new T.InstancedMesh(geo,mat,items.length),q=new T.Object3D()
   m.name=name
   items.forEach(([x,z,angle=0],i)=>{
     q.position.set(x,0,z);q.rotation.y=-angle
     // 東側の2株の間の1基。裾の点列は地上約2.1m。
     if(items===umbrellas&&i===east){
       q.rotation.y=-eastAngle
       q.scale.set(eastSize,1.043,eastSize)
     }else q.scale.setScalar(1)
     q.updateMatrix()
     m.setMatrixAt(i,q.matrix)
   })
   m.computeBoundingSphere();group.add(m)
 }
 add('円形ベンチ',seats,circle(),metal)
 add('緑の日傘',umbrellas,shade(),matte)
 add('広場案内・筐体',guides,guide(),metal)
 const faces=lettering(group,light)
 for(const [x,z,a] of guides)shadow(x,z,1.14,.42,.47,-a,.004,.23)
 add('中央左・設備柱',[mast],fixture(),metal)
 shadow(...mast,.18,.18,.48,0,.003,.15)
 // 既存の地表照明、陰影と粒材を共用。土と舗装の境界は円周の実形状で切る。
 const soil=light.material(5,null,[1,1,1],true)
 const anchor='float lambert=sat(dot(n,sun));'
 soil.fragmentShader=soil.fragmentShader.replace(anchor,`
    vec3 grit=texture2D(grain,P.xz*2.13).rgb;
    vec3 fines=texture2D(grain,P.zx*.94).rgb;
    vec2 v=P.xz*vec2(119.,148.);
    float noise=fract(52.982*fract(dot(floor(v),vec2(.06711,.00584))));
    float fade=1.-smoothstep(.004,.018,max(fwidth(P.x),fwidth(P.z)));
    base*=.22+.75*grit.g+.52*fines.r+.41*(noise-.5)*fade;
    base=mix(base,base*vec3(.47,.88,.33),smoothstep(.42,.7,fines.g)*.67);
    base+=vec3(.077,.057,.032)*smoothstep(.83,.94,noise)*fade;
    gloss=.02;
    n=normalize(n+vec3(grit.r-.5,0.,grit.g-.5)*.29);
 `+anchor)
 add('植樹穴',[...seats,...bare],bed(),soil)
 for(const [i,[x,z]] of umbrellas.entries())shadow(x,z,.6,.6,.56,i===east?-eastAngle:0,.003,.13)
 for(const [x,z,a] of seats)for(let j=0;j<6;j++){
   const t=a+tau*j/6
   shadow(x+1.048*cs(t),z+1.048*sn(t),.33,.075,.38,-t,.022,.21)
 }
 shadow.add()
 scene.add(group)
 return p=>{
   group.visible=p.y<175&&Math.abs(p.x+31)<165&&Math.abs(p.z-98)<187
   faces.visible=group.visible&&p.y<36&&Math.abs(p.x+29)<63&&Math.abs(p.z-71)<47
 }
}
