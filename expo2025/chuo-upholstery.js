import * as T from './lib/three.module.min.js'

// 実車写真の縫い目、丸い前縁、背の山に沿った閉じた断面。座席の幅は470 mm。
function pad(back){
 const ring=back?
 [[-.061,.426],[-.078,.496],[-.088,.745],[-.103,.948],[-.099,1.017],[-.076,1.066],[-.033,1.083],[.008,1.068],[.035,1.036],[.044,.998],[.084,.646],[.078,.539],[.055,.474],[.018,.44]]:
 [[-.225,.341],[-.235,.409],[-.212,.455],[-.142,.466],[.021,.467],[.16,.477],[.217,.464],[.251,.444],[.265,.412],[.264,.37],[.248,.335],[.212,.319],[-.177,.319]]
 const slices=[-1,-.986,-.948,-.85,-.58,-.3,0,.3,.58,.85,.948,.986,1]
 const points=[],colors=[],uv=[],indices=[]
 for(const [j,t] of slices.entries()){
   const edge=Math.pow(t,12),sink=(1-Math.abs(t)**2),x=.2345*t
   for(const [i,[z,y]] of ring.entries()){
     const p=back?(y-.43)/.65:(z+.23)/.49
     const v=back?z-.021*sink-.008*edge:z*(1-edge*.047)
     const h=back?y+(.042*sink-.012*edge)*p:y-.012*sink-.014*edge
     points.push(x,h,v)
     const ao=back?.79+.21*Math.min(1,p*4):.75+.25*Math.min(1,Math.max(0,p)*3.2)
     const k=ao*(1-.15*edge)
     colors.push(k,k,k);uv.push(.5+t*.5,(back?p:1-p)*1.22)
     if(j){
       const a=(j-1)*ring.length+i,b=(j-1)*ring.length+(i+1)%ring.length
       indices.push(a,a+ring.length,b,b,a+ring.length,b+ring.length)
     }
   }
 }
 for(let k=1;k<ring.length-1;k++){
   const i=(slices.length-1)*ring.length
   indices.push(0,k,k+1,i,i+k+1,i+k)
 }
 const g=new T.BufferGeometry()
 for(const [name,arr,n] of [['position',points,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function weave(){
 const size=128,data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const k=4*(j*size+i)
   const bright=192+25*Math.sin(i*Math.PI/2)*Math.cos(j*Math.PI/2)+21*Math.cos((j+i*2)*Math.PI/4)+12*Math.sin(j*1.73+i*7.95)
   data[k]=data[k+1]=data[k+2]=bright;data[k+3]=255
 }
 const tex=new T.DataTexture(data,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function tubing(points,r,closed=false,n=14){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed)
 return new T.TubeGeometry(path,n,r,7,closed)
}
// 袖仕切りのドット印刷。板の上下で透過率が変わり、斜めから見ると縁の厚みが残る。
function etchedPanel(material){
 const w=256,h=512,rgba=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const row=Math.floor(j/5),x=(i+.5+row%2*2.5)%5-2.5,y=(j+.5)%5-2.5
   const r=2.04-1.5*j/h
   const a=Math.min(1,Math.max(0,r+.55-Math.hypot(x,y)))
   const k=(j*w+i)*4
   rgba[k+1]=39+Math.round(a*152);rgba[k+3]=255
 }
 const dots=new T.DataTexture(rgba,w,h)
 dots.generateMipmaps=true;dots.minFilter=T.LinearMipmapLinearFilter;dots.magFilter=T.LinearFilter;dots.needsUpdate=true
 const mat=material({alphaMap:dots,transparent:true,side:T.DoubleSide,depthWrite:false,metalness:.14,roughness:.17})
 mat.forceSinglePass=true;mat.name='袖仕切りのドット'
 const shape=new T.Shape()
 shape.moveTo(-.262,.224);shape.lineTo(.192,.224);shape.quadraticCurveTo(.33,.225,.331,.421)
 shape.lineTo(.331,1.009);shape.quadraticCurveTo(.33,1.105,.256,1.131);shape.lineTo(-.222,1.278);shape.closePath()
 const pane=new T.ShapeGeometry(shape),{uv,position}=pane.attributes
 for(let j=0;j<position.count;j++)uv.setXY(j,(position.getX(j)+.262)/.593,(position.getY(j)-.224)/1.054)
 pane.rotateY(-Math.PI/2)
 return {mat,pane}
}
// 上端で丸棒を抱き、下端で三角握りの頂部を抱く二重の帯。幅を保ったまま曲げる。
function strap(length){
 const g=new T.BufferGeometry(),p=[],indices=[]
 const bends=[[-.009,.101],[-.018,.121],[-.019,.139],[-.006,.165],[-.003,.184],[-.003,length-.05],[-.012,length-.021],[-.022,length-.004],[-.02,length+.012],[-.012,length+.02],[0,length+.023]]
 const points=bends.concat(bends.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
 for(const [j,[x,y]] of points.entries()){
   p.push(x,y,-.012,x,y,.012)
   if(j){const a=j*2;indices.push(a-2,a,a-1,a-1,a,a+1)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
function grille(material){
 const width=128,height=96,pixels=new Uint8Array(width*height*4)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const k=4*(j*width+i)
   const x=(i+Math.floor(j/6)%2*4)%8
   const opening=i>4&&i<124&&j>5&&j<90&&j%6<3&&x<6
   const c=opening?41:j%6===3?229:193
   pixels[k]=c;pixels[k+1]=c;pixels[k+2]=c-2;pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,width,height)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return material({map,metalness:.22,roughness:.49})
}
export function cabinKit(b){
 const {box,bar,detail,material}=b
 const silver=0xd2d3d1,black=0x36393e
 const fabric=weave(),mat=material({map:fabric,bumpMap:fabric,bumpScale:.0003,roughness:.92,vertexColors:true,side:T.DoubleSide})
 const lower=pad(false),upper=pad(true)
 const hoop=tubing([[-.038,0,0],[-.066,.008,0],[-.068,.031,0],[-.022,.117,0],[0,.127,0],[.022,.117,0],[.068,.031,0],[.066,.008,0],[.038,0,0]],.012,true,22)
 const arm=tubing([[0,.352,.22],[0,.568,.256],[0,.633,.233],[0,.663,.135],[0,.664,-.113]],.019)
 const handle=tubing([[-.21,.887,0],[-.217,1.081,0],[-.177,1.15,0],[.179,1.15,0],[.217,1.081,0],[.21,.887,0]],.014)
 const separator=tubing([[0,.216,-.274],[0,.223,.18],[0,.274,.287],[0,.43,.335],[0,1.01,.335],[0,1.127,.28],[0,1.285,-.224]],.016,false,22)
 const pole=tubing([[0,.863,.322],[0,1.15,.33],[0,1.54,.274],[0,1.837,.188],[0,1.995,.19]],.0165)
 const {pane,mat:mesh}=etchedPanel(material)
 const straps=[strap(2.043-1.714),strap(2.043-1.641)],keeper=material({side:T.DoubleSide,roughness:.5})
 const pin=new T.CircleGeometry(.0035,8),vent=grille(material)
 const grip=tubing([[0,.078,.198],[0,.238,.24],[0,.475,.31],[0,1.23,.328],[0,1.654,.262],[0,1.782,.19],[0,1.825,.137],[0,1.827,-.14]],.016,false,22)
 const support=tubing([[0,.285,.19],[0,.271,.29],[0,.22,.321],[0,.191,.291],[0,.182,.203]],.012,false,9)
 const count={regular:0,priority:0,cross:0}
 function chair(x,z,theta,c){
   const d=.199
   detail(lower,mat,x,0,z,c,theta)
   detail(upper,mat,x-d*Math.sin(theta),0,z-d*Math.cos(theta),c,theta)
 }
 function bench(x,side,n=5,priority=false){
   const z=side*1.006,theta=side>0?Math.PI:0,w=.47*n
   box(x,.261,z,w,.123,.351,0x45484b)
   box(x,.295,z-.216*side,w,.043,.045,silver,'金属')
   for(let j=0;j<n;j++){
     const px=x+(j-(n-1)/2)*.47
     chair(px,z,theta,priority?[0x2e4294,0x1573b7,0x2a3f8b][j]:[0xa8cd48,0x75bd67,0x23a578,0xabd34a,0x78be68][j])
     count[priority?'priority':'regular']++
   }
   for(const t of [-1,1]){
     const px=x+t*(w/2+.022)
     detail(separator,'金属',px,0,z,silver,theta)
     detail(pole,'金属',px,0,z,silver,theta)
     detail(pane,mesh,px,0,z,0xe3e9e3,theta)
     box(px,.741,z+side*.255,.037,1.047,.025,silver,'金属')
     box(px,.221,z-.022*side,.034,.026,.433,silver,'金属')
     box(px,.168,z+.06*side,.082,.119,.261,silver,'金属')
   }
   if(n===5){
     const u=x-side*.235
     detail(grip,'金属',u,0,z,silver,theta)
     box(u,.074,z-side*.195,.048,.027,.062,silver,'金属')
     for(const t of [-1,1])detail(support,'金属',x+t*(w/2-.05),0,z,silver,theta)
   }
   for(const t of [-1,1])bar([x+t*w*.48,1.217,z+side*.21],[x+t*w*.48,1.832,z+side*.21],.028,silver,'金属')
 }
 function cross(x,side){
   const theta=side*Math.PI/2,z=side*.978
   for(let j=-1;j<=1;j++){
     const px=x+j*.84
     chair(px,z,theta,0x68727e);count.cross++
     box(px,.161,z,.407,.307,.444,0xffffff,vent)
     box(px,.309,z,.449,.033,.471,0xdadbd8)
     box(px,.152,z-side*.223,.411,.055,.008,0xb6b7b4)
     for(const d of [-1,1])box(px+.203*d,.152,z,.012,.305,.465,0xffffff,vent)
     box(px,.024,z,.419,.027,.456,silver,'金属')
     detail(arm,'',px,0,z-side*.232,black,theta)
     detail(handle,'',px-side*.245,0,z,black,theta)
   }
   for(const t of [-1,1]){
     detail(separator,'金属',x+t*1.21,0,z,silver,side>0?Math.PI:0)
     detail(pane,mesh,x+t*1.21,0,z,0xe3e9e3,side>0?Math.PI:0)
   }
 }
 function rack(x,side,w,orange=false,shelf=true,qty=0){
   const z=side*.651,c=orange?0xe89423:0xf2efe9
   bar([x-w*.5,2.043,z],[x+w*.5,2.043,z],.036,silver,'金属')
   const num=qty||Math.max(3,Math.round(w/.367))
   for(let j=0;j<num;j++){
     const px=x+w*((j+.5)/num-.5),h=j%3===1?1.641:1.714
     detail(hoop,'',px,h,z,c,Math.PI/2)
     detail(straps[j%3===1?1:0],keeper,px,h,z,orange?0xf9a632:0x6c6868)
     for(const t of [-1,1]){
       for(const y of [h+.184,h+.209])detail(pin,'金属',px+t*.004,y,z,0xc9c8c0,t*Math.PI/2)
     }
     for(const t of [-1,1])bar([px+t*.012,2.043,z],[px+t*.016,2.043,z],.046,0xa5a5a3,'金属')
   }
   for(const t of [-1,1]){
     const u=x+t*w*.49
     box(u,2.078,z,.038,.113,.053,0xd4d3ce,'金属')
     bar([u-.026,2.043,z],[u+.026,2.043,z],.051,0xb2b2b2,'金属')
   }
   if(!shelf)return
   for(let k=0;k<Math.round(w/.133);k++){
     const u=x-w*.5+.07+k*.133
     box(u,1.914,side*1.182,.082,.042,.044,0x181a1b,'',0,side*.17)
   }
   for(let j=0;j<7;j++){
     const dz=side*(.832+j*.063)
     bar([x-w/2,1.824,dz],[x+w/2,1.824,dz],.023,silver,'金属')
   }
   for(const t of [-1,0,1]){
     const u=x+t*w*.496
     bar([u,1.82,side*.824],[u,1.82,side*1.28],.043,silver,'金属')
     box(u,1.89,side*1.012,.043,.129,.412,0xe3e1da,'',0,side*.173)
     box(u,1.922,side*1.178,.049,.207,.113,0xd7d4cf)
     for(const t of [-1,1])detail(pin,'金属',u+t*.025,1.91,side*1.133,0xe2dbde,t*Math.PI/2)
     bar([u,1.82,side*.824],[u,1.928,side*.83],.041,silver,'金属')
   }
 }
 function utility(x,side){
   const z=side*1.046
   box(x,.474,z,1.377,.946,.475,0xe2e2df)
   box(x,.963,z,1.398,.05,.494,silver,'金属')
   box(x,.996,z,1.368,.025,.474,0xf0efea)
   for(const dx of [-.67,0,.67])box(x+dx,.471,z-.242*side,.012,.866,.02,0x6e7273)
   for(let i=0;i<3;i++)box(x-.306,.29+.04*i,z-.241*side,.51,.012,.012,0x6d7071)
   bar([x-.68,1.071,z-side*.206],[x+.68,1.071,z-side*.206],.03,silver,'金属')
   box(x+.344,1.054,z+.136*side,.445,.085,.137,0xf4f1e9)
   for(let i=-1;i<=1;i++)box(x+.344+i*.134,1.054,z+.064*side,.057,.029,.013,black)
 }
 return {bench,cross,rack,utility,count}
}
